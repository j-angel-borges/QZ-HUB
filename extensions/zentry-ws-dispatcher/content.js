/**
 * Zentry Tick Tool — WhatsApp Web Silent Dispatcher, Agenda Contact Scraper,
 * Inbound Reply Detector & Blueticks-Style Overlay
 * Content Script (content.js v1.2.0)
 *
 * Opera en dos contextos:
 * A) En `https://web.whatsapp.com/*`:
 *    - Inyecta las herramientas superpuestas estilo Blueticks (`Captura 141430.png`):
 *      1. Barra Superior (`#zentry-wa-topbar`): Filtros rápidos (`Todos`, `Bandeja De Entrada`,
 *         `Resolver Después`, `Necesita Atención`, `No Leídos`), contador de envíos y buscador de Agenda.
 *      2. Botón Reloj/Destello en el Compositor Inferior (`#zentry-wa-schedule-btn`): Junto a la caja
 *         de texto `"Escribe un mensaje"`, abre el Modal de Envío Individual / Programación Rápida
 *         con selector de Agenda de Contactos de WhatsApp Web y CERO marcas de agua.
 *    - Captura automáticamente la Agenda de Contactos y Chats de WhatsApp Web (`#pane-side`)
 *      y la sincroniza con QZ-Hub para que el usuario pueda buscar cualquier contacto de su
 *      WhatsApp Web y mandarle un mensaje individual automático o programado.
 *    - Ejecuta el despacho automático sin marcas de agua (tanto por número `+51...` vía URL
 *      como por Nombre de Contacto buscando en la barra lateral de WhatsApp Web).
 *    - Monitorea mensajes entrantes (`message-in` / `data-id^="false_"`) mediante `MutationObserver`
 *      para disparar la parada automática de follow-ups (`replied` / `cancelled` en Firestore).
 * B) En `https://hub.quarz.online/*`, `https://qz-hub-app.web.app/*`, `https://quarz-group.web.app/*`
 *    y `https://zentry-prospecc.web.app/*`:
 *    - Actúa como puente bidireccional en tiempo real entre Tick Tool y el Service Worker
 *      local de esa sesión de Chrome.
 */

(function initZentryTickToolContentScript() {
  // Si había una instancia previa de content.js corriendo en esta pestaña (antes de recargar la extensión),
  // limpiar todos sus timers y observadores inmediatamente para evitar 'Extension context invalidated'.
  if (typeof window.__zentryTickToolCleanup === 'function') {
    try {
      window.__zentryTickToolCleanup();
    } catch (_) {}
  }

  function isExtensionContextValid() {
    try {
      return Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
    } catch (_) {
      return false;
    }
  }

  function safeRuntimeSendMessage(payload, callback) {
    if (!isExtensionContextValid()) {
      if (typeof window.__zentryTickToolCleanup === 'function') {
        try {
          window.__zentryTickToolCleanup();
        } catch (_) {}
      }
      return;
    }
    try {
      chrome.runtime.sendMessage(payload, response => {
        // Consumir chrome.runtime.lastError silenciosamente si existe
        const _err = chrome.runtime?.lastError;
        if (typeof callback === 'function' && !_err) {
          callback(response);
        }
      });
    } catch (_) {
      if (typeof window.__zentryTickToolCleanup === 'function') {
        try {
          window.__zentryTickToolCleanup();
        } catch (_) {}
      }
    }
  }

  const isWhatsAppWeb = window.location.hostname.includes('web.whatsapp.com');

  // ── CONTEXTO B: PUENTE CON QZ-HUB Y ZENTRY CRM ──────────────────────────────
  if (!isWhatsAppWeb) {
    window.document.documentElement.setAttribute('data-zentry-ticktool-ext', 'active');

    const hubMessageListener = event => {
      if (!isExtensionContextValid()) {
        window.removeEventListener('message', hubMessageListener);
        return;
      }
      if (event.source !== window || !event.data || typeof event.data !== 'object') return;
      const { type, payload } = event.data;

      if (type === 'ZENTRY_TICKTOOL_PING') {
        const leadsIndex = Array.isArray(payload?.leadsIndex)
          ? payload.leadsIndex
          : Array.isArray(event.data.leadsIndex)
            ? event.data.leadsIndex
            : null;
        safeRuntimeSendMessage({ type: 'TICKTOOL_GET_STATUS', leadsIndex }, response => {
          window.postMessage(
            {
              type: 'ZENTRY_TICKTOOL_PONG',
              extensionInstalled: true,
              state: response?.state || null
            },
            '*'
          );
        });
      } else if (type === 'ZENTRY_TICKTOOL_SYNC_INDEX') {
        const leadsIndex = Array.isArray(payload?.leadsIndex)
          ? payload.leadsIndex
          : Array.isArray(event.data.leadsIndex)
            ? event.data.leadsIndex
            : [];
        safeRuntimeSendMessage({ type: 'TICKTOOL_SYNC_LEADS_INDEX', leadsIndex }, response => {
          window.postMessage(
            {
              type: 'ZENTRY_TICKTOOL_INDEX_SYNCED',
              ok: Boolean(response?.ok),
              count: response?.count || 0
            },
            '*'
          );
        });
      } else if (type === 'ZENTRY_SYNC_SENDER_CONFIG' || type === 'ZENTRY_SYNC_OPERATOR_CONFIG') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_SYNC_SENDER_CONFIG',
            payload: payload || event.data
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_SCRAPE_CONTACTS') {
        safeRuntimeSendMessage({ type: 'TICKTOOL_SCRAPE_CONTACTS_NOW' }, response => {
          window.postMessage(
            {
              type: 'ZENTRY_TICKTOOL_CONTACTS_SYNC',
              ok: response?.ok || false,
              contacts: response?.contacts || [],
              state: response?.state || null
            },
            '*'
          );
        });
      } else if (type === 'ZENTRY_TICKTOOL_PUSH_QUEUE') {
        const queueItems = payload?.items || event.data.items || [];
        const cName = payload?.campaignName || event.data.campaignName || '';
        const cId = payload?.campaignId || event.data.campaignId || '';
        const opId = payload?.operatorId || event.data.operatorId || '';
        const sAccId = payload?.senderAccountId || event.data.senderAccountId || '';
        const sPhone = payload?.senderPhone || event.data.senderPhone || '';
        const sBrowser = payload?.senderBrowser || event.data.senderBrowser || '';
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_PUSH_CAMPAIGN_QUEUE',
            items: queueItems,
            campaignName: cName,
            campaignId: cId,
            operatorId: opId,
            senderAccountId: sAccId,
            senderPhone: sPhone,
            senderBrowser: sBrowser,
            isPaused: typeof event.data.isPaused === 'boolean' ? event.data.isPaused : payload?.isPaused,
            dispatchImmediately: Boolean(event.data.dispatchImmediately || payload?.dispatchImmediately),
            replaceQueue: Boolean(event.data.replaceQueue || payload?.replaceQueue)
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_QUEUE_SYNCED',
                ok: response?.ok || false,
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_CANCEL_ALL' || type === 'ZENTRY_TICKTOOL_CANCEL_ALL_CAMPAIGNS') {
        safeRuntimeSendMessage({ type: 'TICKTOOL_CANCEL_ALL_CAMPAIGNS' }, response => {
          window.postMessage(
            {
              type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
              state: response?.state || null
            },
            '*'
          );
        });
      } else if (type === 'ZENTRY_TICKTOOL_CANCEL_CAMPAIGN') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_CANCEL_CAMPAIGN',
            campaignId: payload?.campaignId || event.data.campaignId,
            removeFromQueue: Boolean(payload?.removeFromQueue || event.data.removeFromQueue)
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_TOGGLE_PAUSE') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_TOGGLE_PAUSE',
            isPaused: typeof payload?.isPaused === 'boolean' ? payload.isPaused : event.data.isPaused
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_RESET_DAILY_COUNT') {
        safeRuntimeSendMessage({ type: 'TICKTOOL_RESET_DAILY_COUNT' }, response => {
          window.postMessage(
            {
              type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
              state: response?.state || null
            },
            '*'
          );
        });
      } else if (type === 'ZENTRY_TICKTOOL_SET_DAILY_LIMIT') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_SET_DAILY_LIMIT',
            limit: payload?.limit || event.data.limit || 100
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_DISPATCH_NOW') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_DISPATCH_NEXT_NOW',
            authorizedPhone: payload?.authorizedPhone || event.data.authorizedPhone || '',
            authorizedBrowser: payload?.authorizedBrowser || event.data.authorizedBrowser || '',
            senderAccountId: payload?.senderAccountId || event.data.senderAccountId || ''
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      } else if (type === 'ZENTRY_TICKTOOL_TEST_SEND') {
        safeRuntimeSendMessage(
          {
            type: 'TICKTOOL_TEST_SEND_NOW',
            id: payload?.id || '',
            campaignId: payload?.campaignId || '',
            campaignName: payload?.campaignName || '',
            phone: payload?.phone || '',
            leadName: payload?.leadName || 'Envío Individual',
            message: payload?.message || '',
            attachments: Array.isArray(payload?.attachments) ? payload.attachments : [],
            operatorId: payload?.operatorId || '',
            scheduledFor: payload?.scheduledFor || Date.now()
          },
          response => {
            window.postMessage(
              {
                type: 'ZENTRY_TICKTOOL_STATUS_UPDATED',
                state: response?.state || null
              },
              '*'
            );
          }
        );
      }
    };

    window.addEventListener('message', hubMessageListener);

    const runtimeSyncListener = (msg, _sender, sendResponse) => {
      if (msg && msg.type === 'TICKTOOL_REQUEST_LIVE_OUTBOX') {
        window.postMessage({ type: 'ZENTRY_TICKTOOL_REQUEST_SYNC' }, '*');
        sendResponse({ ok: true });
        return true;
      }
      return false;
    };
    try {
      chrome.runtime.onMessage.addListener(runtimeSyncListener);
    } catch (_) {}

    window.__zentryTickToolCleanup = () => {
      window.removeEventListener('message', hubMessageListener);
      try {
        chrome.runtime.onMessage.removeListener(runtimeSyncListener);
      } catch (_) {}
    };

    // Emitir un PONG automático apenas carga el content script para que QZ-Hub detecte la extensión al instante
    setTimeout(() => {
      safeRuntimeSendMessage({ type: 'TICKTOOL_GET_STATUS' }, response => {
        window.postMessage(
          {
            type: 'ZENTRY_TICKTOOL_PONG',
            extensionInstalled: true,
            state: response?.state || null
          },
          '*'
        );
      });
    }, 300);

    return;
  }

  // ── CONTEXTO A: WHATSAPP WEB (`https://web.whatsapp.com/*`) ─────────────────
  console.log('[Zentry Tick Tool v1.5.0] Content script + Multi-Browser Account Gate + Agenda Scraper activo en WhatsApp Web.');

  // ── DETECTOR DE NAVEGADOR E IDENTIDAD REAL DE CUENTA WHATSAPP WEB ───────────
  function detectCurrentBrowser() {
    try {
      const brands = Array.isArray(navigator?.userAgentData?.brands)
        ? navigator.userAgentData.brands
        : [];
      const ua = String(navigator?.userAgent || '');
      const isEdge =
        brands.some(b => /edge/i.test(String(b?.brand || ''))) ||
        /\bEdg(?:A|iOS)?\//i.test(ua);
      if (isEdge) return { browser: 'edge', label: 'Microsoft Edge' };
      const isChrome =
        brands.some(b => /google chrome|chromium/i.test(String(b?.brand || ''))) ||
        (/\bChrome\//i.test(ua) && !/\bOPR\/|\bOpera\//i.test(ua));
      if (isChrome) return { browser: 'chrome', label: 'Google Chrome' };
    } catch (_) {}
    return { browser: 'other', label: 'Navegador Desconocido' };
  }

  let detectedWaIdentity = { phone: '', rawWid: '', isLid: false, source: '' };

  function parseLocalStorageWid(rawVal) {
    if (!rawVal) return { phone: '', rawWid: '', isLid: false };
    const clean = String(rawVal).replace(/^["']|["']$/g, '').trim();
    const isLid = /@lid\b/i.test(clean);
    const beforeAt = clean.split('@')[0] || '';
    const basePart = beforeAt.split(':')[0] || '';
    const digits = basePart.replace(/\D/g, '');
    if (isLid) return { phone: '', rawWid: clean, isLid: true };
    if (digits.length >= 8 && digits.length <= 15) {
      return { phone: digits, rawWid: clean, isLid: false };
    }
    return { phone: '', rawWid: clean, isLid: false };
  }

  function getDetectedWhatsAppIdentity() {
    // 1. Memoria actualizada por main-world-bridge.js
    if (detectedWaIdentity && detectedWaIdentity.phone) {
      return detectedWaIdentity;
    }
    // 2. Atributo DOM publicado por main-world-bridge.js
    const domPhone = (document.documentElement.getAttribute('data-zentry-wa-phone') || '').replace(/\D/g, '');
    const domWid = document.documentElement.getAttribute('data-zentry-wa-wid') || '';
    const domIsLid = document.documentElement.getAttribute('data-zentry-wa-islid') === '1';
    if (domPhone) {
      detectedWaIdentity = {
        phone: domPhone,
        rawWid: domWid,
        isLid: false,
        source: document.documentElement.getAttribute('data-zentry-wa-source') || 'dom'
      };
      return detectedWaIdentity;
    }
    // 3. Fallback directo a localStorage de WhatsApp Web
    try {
      let lidFallback = null;
      for (const k of ['last-wid-md', 'last-wid']) {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = parseLocalStorageWid(raw);
        if (parsed.phone) {
          detectedWaIdentity = { ...parsed, source: `localStorage.${k}` };
          return detectedWaIdentity;
        }
        if (parsed.isLid && !lidFallback) {
          lidFallback = { ...parsed, source: `localStorage.${k}` };
        }
      }
      if (lidFallback) return lidFallback;
    } catch (_) {}
    if (domWid) {
      return { phone: '', rawWid: domWid, isLid: domIsLid, source: 'dom-lid' };
    }
    return { phone: '', rawWid: '', isLid: false, source: '' };
  }

  function verifyDispatchAccountGate(expectedBrowser, expectedPhone) {
    const curBrowser = detectCurrentBrowser();
    const normExpPhone = String(expectedPhone || '').replace(/\D/g, '');
    const expPhone9 = normExpPhone.length >= 9 ? normExpPhone.slice(-9) : normExpPhone;

    // Multi-navegador habilitado: el candado real es el número de WhatsApp Web conectado,
    // sin restringir por tipo de navegador (Edge/Chrome/Brave/Opera/etc.).
    if (expPhone9) {
      const identity = getDetectedWhatsAppIdentity();
      const activeDigits = String(identity?.phone || '').replace(/\D/g, '');
      if (!activeDigits) {
        return {
          ok: false,
          reason: 'WA_ACCOUNT_UNIDENTIFIED',
          detail: `Bloqueo Preventivo: No se pudo confirmar el número de WhatsApp Web en ${curBrowser.label} (se requiere +51 ${expPhone9}).`
        };
      }
      if (!activeDigits.endsWith(expPhone9)) {
        return {
          ok: false,
          reason: 'ACCOUNT_PHONE_MISMATCH',
          detail: `Bloqueo Anti-Cruce: WhatsApp Web conectado es +${activeDigits}, pero la campaña exige +51 ${expPhone9}.`
        };
      }
    }
    return { ok: true, reason: 'VERIFIED', detail: 'OK' };
  }

  const waIdentityReportListener = event => {
    if (event.source !== window || !event.data || event.data.type !== 'ZENTRY_WA_IDENTITY_REPORT') return;
    const nextPhone = String(event.data.phone || '').replace(/\D/g, '');
    const prevPhone = detectedWaIdentity?.phone || '';
    if (nextPhone || !detectedWaIdentity.phone) {
      detectedWaIdentity = {
        phone: nextPhone || detectedWaIdentity.phone || '',
        rawWid: String(event.data.rawWid || detectedWaIdentity.rawWid || ''),
        isLid: Boolean(event.data.isLid && !nextPhone),
        source: String(event.data.source || 'bridge')
      };
    }
    if (nextPhone && nextPhone !== prevPhone) {
      sendHeartbeatWithContacts();
    }
  };
  window.addEventListener('message', waIdentityReportListener);
  window.postMessage({ type: 'ZENTRY_WA_IDENTITY_PROBE_REQUEST' }, '*');

  const SEND_BUTTON_SELECTORS = [
    '#main footer button[data-testid="compose-btn-send"]',
    '#main footer [data-testid="compose-btn-send"]',
    '#main footer [data-testid="send"]',
    '#main footer button[aria-label="Enviar"]',
    '#main footer button[aria-label="Send"]',
    '#main footer button[aria-label*="Enviar"]',
    '#main footer button[aria-label*="Send"]',
    '#main footer button:has(span[data-icon*="send"])',
    '#main footer button:has(svg[data-icon*="send"])',
    '#main footer div[role="button"][aria-label="Enviar"]',
    '#main footer div[role="button"][aria-label="Send"]',
    '#main footer span[data-icon="wds-ic-send-filled"]',
    '#main footer span[data-icon="send"]',
    '#main footer span[data-icon="send-filled"]',
    '#main footer span[data-icon*="send"]',
    '#main footer button[data-tab="11"]',
    'button[data-testid="compose-btn-send"]',
    'button[aria-label="Enviar"]',
    'button[aria-label="Send"]',
    'button[aria-label*="Enviar"]',
    'button[aria-label*="Send"]',
    'div[role="button"][aria-label="Enviar"]',
    'div[role="button"][aria-label="Send"]',
    'span[data-icon="wds-ic-send-filled"]',
    'span[data-icon="send"]',
    'span[data-icon="send-filled"]'
  ];

  function findSendButton() {
    for (const selector of SEND_BUTTON_SELECTORS) {
      try {
        const el = document.querySelector(selector);
        if (el) {
          const btn = (
            el.tagName === 'BUTTON'
              ? el
              : el.closest('button') || el.closest('div[role="button"]') || el
          );
          if (btn && btn.getAttribute('aria-disabled') !== 'true' && !btn.disabled) {
            const rect = btn.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) return btn;
          }
        }
      } catch (_) {}
    }

    // Búsqueda posicional: el botón a la derecha del composer en footer
    const footer = document.querySelector('#main footer');
    if (footer) {
      const composer = findActiveComposer();
      if (composer) {
        const compRect = composer.getBoundingClientRect();
        const allButtons = Array.from(footer.querySelectorAll('button, div[role="button"]'));
        const rightButtons = allButtons.filter(b => {
          if (b.getAttribute('aria-disabled') === 'true' || b.disabled) return false;
          const r = b.getBoundingClientRect();
          return r.left >= compRect.right - 15 && r.width > 0 && r.height > 0;
        });
        if (rightButtons.length > 0) {
          return rightButtons[rightButtons.length - 1];
        }
      }
    }

    return null;
  }

  // Busca EXCLUSIVAMENTE el botón Enviar del Modal de Vista Previa de Archivos/Imágenes/Videos
  // (Ignora por completo #main footer y #side para no confundirse nunca con el botón del chat normal)
  function findMediaModalSendButton() {
    const selectors = [
      'div[role="button"][aria-label="Enviar"]',
      'div[role="button"][aria-label="Send"]',
      'button[aria-label="Enviar"]',
      'button[aria-label="Send"]',
      'div[role="button"][aria-label*="Enviar"]',
      'div[role="button"][aria-label*="Send"]',
      'button[aria-label*="Enviar"]',
      'button[aria-label*="Send"]',
      '[data-testid="send"]',
      'span[data-icon="wds-ic-send-filled"]',
      'span[data-icon="send"]',
      'span[data-icon="send-filled"]',
      'span[data-icon*="send"]',
      'svg[data-icon*="send"]'
    ];
    for (const sel of selectors) {
      const nodes = Array.from(document.querySelectorAll(sel));
      for (const n of nodes) {
        // CRÍTICO: Si está dentro de #main footer o #side, es el botón del chat de fondo, NO el del modal de adjuntos
        if (n.closest('#main footer') || n.closest('#side') || n.closest('#zentry-wa-modal-backdrop')) continue;
        const clickable = n.closest('button') || n.closest('div[role="button"]') || n;
        if (clickable.getAttribute('aria-disabled') === 'true' || clickable.disabled) continue;
        const rect = clickable.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          return clickable;
        }
      }
    }
    return null;
  }

  // Busca la caja de texto de comentario ("Añade un comentario" / caption) dentro del modal de vista previa de archivos/videos
  function findMediaModalCaptionBox() {
    const editables = Array.from(document.querySelectorAll('div[contenteditable="true"]'));
    for (const el of editables) {
      if (el.closest('#main footer') || el.closest('#side') || el.closest('#zentry-wa-modal-backdrop')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
    return null;
  }

  function findActiveComposer() {
    return (
      document.querySelector('#main footer div[contenteditable="true"][role="textbox"]') ||
      document.querySelector('#main footer div[contenteditable="true"][data-tab="10"]') ||
      document.querySelector('#main footer div[contenteditable="true"]')
    );
  }

  function findSearchInputBox() {
    return (
      document.querySelector('#side div[contenteditable="true"][role="textbox"]') ||
      document.querySelector('#side div[contenteditable="true"][data-tab="3"]') ||
      document.querySelector('#side div[contenteditable="true"]') ||
      document.querySelector('#side [role="textbox"]')
    );
  }

  // Abre una fila de chat en #pane-side disparando eventos reales en toda la jerarquía de la celda de React
  function clickChatRowReliably(rowEl) {
    if (!rowEl) return false;
    const rowRoot = rowEl.closest('[role="listitem"], [role="row"]') || rowEl;
    const targets = [
      rowRoot.querySelector('div[role="gridcell"]'),
      rowRoot.querySelector('div[tabindex="-1"]'),
      rowRoot.querySelector('div._ak8l, div._ak8o, div._ak72'),
      rowRoot.querySelector('span[dir="auto"][title], [title]'),
      rowRoot
    ].filter(Boolean);

    const uniqueTargets = Array.from(new Set(targets));
    uniqueTargets.forEach(t => {
      try {
        t.scrollIntoView?.({ block: 'nearest' });
      } catch (_) {}
      simulateSafeUserClick(t);
    });
    return true;
  }

  function extractActiveChatHeaderName() {
    const headerSpan =
      document.querySelector('#main header span[dir="auto"]') ||
      document.querySelector('#main header [title]');
    return headerSpan ? (headerSpan.textContent || headerSpan.getAttribute('title') || '').trim() : '';
  }

  function normalizeIdentityText(raw) {
    return String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isTargetChatCurrentlyActive(targetPhone, targetLeadName, expectedText = '', navContext = null) {
    const mainPane = document.querySelector('#main');
    if (!mainPane) return false;

    const normTargetPhone = String(targetPhone || '').replace(/\D/g, '');
    const targetLast9 = normTargetPhone.length >= 9 ? normTargetPhone.slice(-9) : normTargetPhone;
    const activePhone = extractActiveChatPhone();
    const activeHeaderRaw = extractActiveChatHeaderName().trim();
    const activeHeaderLower = activeHeaderRaw.toLowerCase();
    const activeHeaderDigits = activeHeaderRaw.replace(/\D/g, '');

    if (!activeHeaderRaw && !activePhone) return false;

    // 0. CANDADO ANTI-CONFLICTO DE TELÉFONO REAL:
    // Si #main ya muestra un número telefónico real distinto al destinatario, JAMÁS autorizar el envío.
    if (targetLast9 && activePhone && activePhone.length >= 9 && !activePhone.endsWith(targetLast9)) {
      return false;
    }

    // 1. CANDADO ANTI-CHAT-ANTERIOR:
    // Si venimos de navegar desde OTRO chat y el encabezado de #main sigue siendo exactamente el mismo
    // (WhatsApp Web aún no terminó de cambiar de chat), bloquear inmediatamente.
    if (navContext && navContext.startedFromDifferentChat) {
      const prevHeaderLower = String(navContext.previousHeader || '').trim().toLowerCase();
      if (prevHeaderLower && activeHeaderLower === prevHeaderLower) {
        // Solo permitir si explícitamente el activePhone del DOM coincide con targetLast9
        if (!(targetLast9 && activePhone && activePhone.endsWith(targetLast9))) {
          return false;
        }
      }
    }

    // 2. Coincidencia telefónica directa en el DOM de #main (la más segura e infalible)
    if (targetLast9 && activePhone && activePhone.endsWith(targetLast9)) {
      return true;
    }

    // 3. Coincidencia por encabezado si los 9 dígitos están directamente en #main header
    if (targetLast9 && activeHeaderDigits.length >= 9 && activeHeaderDigits.endsWith(targetLast9)) {
      return true;
    }

    // 4. Detección de chat con uno mismo ("(Tú)" / "(You)") SOLO si el teléfono objetivo ES nuestra propia cuenta
    if (
      targetLast9 &&
      (activeHeaderLower.includes('(tú)') ||
        activeHeaderLower.includes('(tu)') ||
        activeHeaderLower.includes('(you)') ||
        activeHeaderLower === 'tú' ||
        activeHeaderLower === 'you')
    ) {
      const ownPhone = String(getDetectedWhatsAppIdentity()?.phone || '').replace(/\D/g, '');
      if (ownPhone && ownPhone.endsWith(targetLast9)) {
        return true;
      }
      return false;
    }

    const normHeader = normalizeIdentityText(activeHeaderRaw);

    // 5. Coincidencia con contactos de WhatsApp cacheados en agenda (por teléfono exacto -> nombre en agenda)
    if (targetLast9 && normHeader && typeof cachedWaContacts !== 'undefined' && cachedWaContacts instanceof Map) {
      for (const c of cachedWaContacts.values()) {
        const cNorm = String(c.phone || '').replace(/\D/g, '');
        if (cNorm && cNorm.endsWith(targetLast9) && c.name) {
          const normContactName = normalizeIdentityText(c.name);
          if (
            normContactName.length >= 3 &&
            (normHeader === normContactName ||
              normHeader.startsWith(`${normContactName} `) ||
              (normContactName.length >= 5 && normHeader.includes(normContactName)))
          ) {
            return true;
          }
        }
      }
    }

    // 6. Coincidencia estricta por nombre del lead (soporta sufijos de agenda como "Nombre Apellido - Zentry")
    if (targetLeadName && normHeader) {
      const normTarget = normalizeIdentityText(targetLeadName);
      if (
        normTarget.length >= 4 &&
        (normHeader === normTarget ||
          normHeader.startsWith(`${normTarget} `) ||
          normHeader.includes(normTarget))
      ) {
        return true;
      }
      const targetTokens = normTarget.split(' ').filter(w => w.length >= 3);
      const headerTokens = new Set(normHeader.split(' ').filter(w => w.length >= 2));
      if (targetTokens.length >= 2) {
        const matchedTokens = targetTokens.filter(t => headerTokens.has(t));
        if (matchedTokens.length >= 2) {
          return true;
        }
      } else if (targetTokens.length === 1 && targetTokens[0].length >= 4) {
        if (headerTokens.has(targetTokens[0])) {
          // Para un solo nombre, exigir además que no estemos en un chat previo sin cambiar
          if (!navContext?.startedFromDifferentChat || activeHeaderLower !== String(navContext.previousHeader || '').trim().toLowerCase()) {
            return true;
          }
        }
      }
    }

    // 7. Respaldo seguro para contactos agendados con apodo distinto al CRM o chats nuevos sin @c.us previo:
    // SOLO si venimos de navegar explícitamente a /send?phone=targetLast9 hace >= 2600ms,
    // el encabezado de #main EFECTIVAMENTE cambió respecto al chat anterior (o antes no había chat abierto),
    // y el DOM no reporta un teléfono de otro contacto.
    if (
      targetLast9 &&
      navContext &&
      navContext.navigatedAtMs &&
      Date.now() - navContext.navigatedAtMs >= 2600 &&
      (!activePhone || activePhone.endsWith(targetLast9))
    ) {
      const navPhone = String(navContext.targetPhone || '').replace(/\D/g, '');
      const prevHeaderLower = String(navContext.previousHeader || '').trim().toLowerCase();
      const headerChangedFromPrev = !prevHeaderLower || activeHeaderLower !== prevHeaderLower;
      if (navPhone.endsWith(targetLast9) && headerChangedFromPrev && activeHeaderRaw && findActiveComposer()) {
        return true;
      }
    }

    return false;
  }

  function extractActiveChatPhone() {
    const mainPane = document.querySelector('#main');
    if (!mainPane) return '';

    const headerTitle = extractActiveChatHeaderName();
    const digits = headerTitle.replace(/\D/g, '');
    if (digits.length >= 9 && digits.length <= 15) return digits;

    // Priorizar siempre @c.us real del DOM de #main (NUNCA leer window.location.search aquí,
    // porque la URL cambia antes de que WhatsApp Web desmonte el chat previo).
    const cusNodes = mainPane.querySelectorAll('[data-id*="@c.us"]');
    for (const msgNode of cusNodes) {
      const dataId = msgNode.getAttribute('data-id') || '';
      const match = dataId.match(/(?:true|false)_(\d{8,15})@c\.us/);
      if (match) return match[1];
    }

    // Buscar en agenda cacheada por coincidencia exacta de encabezado activo
    const normHeader = normalizeIdentityText(headerTitle);
    if (normHeader && typeof cachedWaContacts !== 'undefined' && cachedWaContacts instanceof Map) {
      for (const c of cachedWaContacts.values()) {
        const cNameNorm = normalizeIdentityText(c.name || '');
        const cPhone = String(c.phone || '').replace(/\D/g, '');
        if (cNameNorm && cNameNorm === normHeader && cPhone.length >= 9) {
          return cPhone;
        }
      }
    }

    return '';
  }

  // ── CAPTURADOR DE AGENDA DE CONTACTOS DE WHATSAPP WEB (`#pane-side`) ────────
  let cachedWaContacts = new Map();

  function scrapeWhatsAppAgendaContacts() {
    const rows = document.querySelectorAll('#pane-side [role="listitem"], #pane-side [role="row"]');
    rows.forEach(row => {
      try {
        // Extraer el título del contacto o chat
        const titleEl =
          row.querySelector('span[dir="auto"][title]') ||
          row.querySelector('[title]') ||
          row.querySelector('span[dir="auto"]');
        const rawName = titleEl
          ? (titleEl.getAttribute('title') || titleEl.textContent || '').trim()
          : '';
        if (!rawName || rawName.length < 2) return;

        // Intentar extraer número si el nombre contiene dígitos o si algún nodo interno tiene @c.us
        let phone = '';
        const dataIdEl = row.querySelector('[data-id*="@c.us"]');
        if (dataIdEl) {
          const did = dataIdEl.getAttribute('data-id') || '';
          const m = did.match(/(\d{8,15})@c\.us/);
          if (m) phone = m[1];
        }
        if (!phone) {
          const digitsInName = rawName.replace(/\D/g, '');
          if (digitsInName.length >= 9 && digitsInName.length <= 15) {
            phone = digitsInName;
          }
        }

        // Extraer subtítulo / último mensaje o etiqueta si existe
        const spans = Array.from(row.querySelectorAll('span[dir="ltr"], span[dir="auto"]'));
        let lastPreview = '';
        if (spans.length > 1) {
          lastPreview = (spans[spans.length - 1].textContent || '').trim().slice(0, 60);
        }

        const key = (phone || rawName).toLowerCase();
        cachedWaContacts.set(key, {
          id: `wa-${key.replace(/[^a-z0-9]/g, '')}`,
          name: rawName,
          phone: phone || '',
          source: 'WhatsApp Web',
          preview: lastPreview
        });
      } catch (_) {}
    });

    // También incluir el chat activo si está abierto
    const activeName = extractActiveChatHeaderName();
    const activePhone = extractActiveChatPhone();
    if (activeName) {
      const key = (activePhone || activeName).toLowerCase();
      cachedWaContacts.set(key, {
        id: `wa-${key.replace(/[^a-z0-9]/g, '')}`,
        name: activeName,
        phone: activePhone || '',
        source: 'Chat Activo WS',
        preview: 'Abierto actualmente'
      });
    }

    return Array.from(cachedWaContacts.values());
  }

  function simulateSafeUserClick(element) {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    const clientX = rect.left + rect.width / 2;
    const clientY = rect.top + rect.height / 2;

    const eventInit = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX,
      clientY,
      button: 0,
      buttons: 1
    };

    element.dispatchEvent(new PointerEvent('pointerdown', eventInit));
    element.dispatchEvent(new MouseEvent('mousedown', eventInit));
    element.dispatchEvent(new PointerEvent('pointerup', eventInit));
    element.dispatchEvent(new MouseEvent('mouseup', eventInit));
    if (typeof element.click === 'function') {
      element.click();
    } else {
      element.dispatchEvent(new MouseEvent('click', eventInit));
    }
    return true;
  }

  function triggerEnterOnComposer(composer) {
    if (!composer) return false;
    composer.focus();
    const enterEventInit = {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      which: 13,
      bubbles: true,
      cancelable: true,
      composed: true
    };
    composer.dispatchEvent(new KeyboardEvent('keydown', enterEventInit));
    composer.dispatchEvent(new KeyboardEvent('keypress', enterEventInit));
    composer.dispatchEvent(new KeyboardEvent('keyup', enterEventInit));
    return true;
  }

  function sanitizeWatermarkText(rawText) {
    if (!rawText) return '';
    return String(rawText)
      .replace(/Powered by blueticks\.co/gi, '')
      .replace(/Sent via Blueticks/gi, '')
      .trim();
  }

  function sanitizeComposerIfNeeded() {
    const composer = findActiveComposer();
    if (!composer) return;
    const rawText = composer.innerText || '';
    if (/blueticks\.co/i.test(rawText)) {
      const cleaned = sanitizeWatermarkText(rawText);
      composer.focus();
      document.execCommand('selectAll', false, null);
      document.execCommand('insertText', false, cleaned);
    }
  }

  // ── PUENTE INVISIBLE EN MAIN WORLD ──
  // Inyectado de forma nativa vía manifest.json (main-world-bridge.js con "world": "MAIN")
  // para cumplir 100% con el CSP estricto de WhatsApp Web sin <script> inline.
  function ensureMainWorldBridgeInjected() {
    // No-op: gestionado por Manifest V3 ("world": "MAIN")
  }

  ensureMainWorldBridgeInjected();

  // Normaliza el MIME type de un archivo según su extensión para que WhatsApp Web lo reconozca como Video/Imagen de galería y NUNCA como Documento genérico
  function inferMediaMimeType(fileName, currentType) {
    const cleanType = String(currentType || '').trim().toLowerCase();
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    if (ext === 'mp4' || ext === 'm4v') return 'video/mp4';
    if (ext === 'mov') return 'video/quicktime';
    if (ext === 'webm') return 'video/webm';
    if (ext === '3gp') return 'video/3gpp';
    if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    if (ext === 'gif') return 'image/gif';
    if (ext === 'pdf') return 'application/pdf';
    if (cleanType && cleanType !== 'application/octet-stream') return cleanType;
    return 'application/octet-stream';
  }

  // Asegura que un objeto File nativo tenga su MIME type explícito (ej. video/mp4) para que el reproductor multimedia de WhatsApp Web lo procese como video y no como documento
  function ensureNormalizedFileMime(fileObj) {
    if (!(fileObj instanceof File)) return null;
    const expectedMime = inferMediaMimeType(fileObj.name, fileObj.type);
    if (fileObj.type === expectedMime) return fileObj;
    try {
      return new File([fileObj], fileObj.name || `media-${Date.now()}.mp4`, {
        type: expectedMime,
        lastModified: fileObj.lastModified || Date.now()
      });
    } catch (_) {
      return fileObj;
    }
  }

  // Convierte un dataUrl base64 a un objeto File nativo del navegador
  function dataUrlToFile(dataUrl, fileName, mimeType) {
    try {
      const arr = String(dataUrl || '').split(',');
      if (arr.length < 2) return null;
      const mimeMatch = arr[0].match(/:(.*?);/);
      const rawMime = mimeType || (mimeMatch ? mimeMatch[1] : '');
      const mime = inferMediaMimeType(fileName, rawMime);
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], fileName || `adjunto-${Date.now()}`, { type: mime });
    } catch (err) {
      console.warn('[TickTool] Error convirtiendo adjunto base64 a File:', err);
      return null;
    }
  }

  // Asigna un DataTransfer.files a un <input type="file"> invocando el setter nativo del prototipo HTMLInputElement
  // para que el tracker interno de React 18 en WhatsApp Web detecte el cambio al 100%
  function assignFilesToInputWithReactSetter(targetInput, dt) {
    if (!targetInput || !dt) return false;
    try {
      const nativeFilesSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'files')?.set;
      if (nativeFilesSetter) {
        nativeFilesSetter.call(targetInput, dt.files);
      } else {
        targetInput.files = dt.files;
      }
      targetInput.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
      targetInput.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
      return true;
    } catch (err) {
      console.warn('[TickTool] Error en assignFilesToInputWithReactSetter:', err);
      return false;
    }
  }

  // Inyecta archivos en el <input type="file"> nativo de WhatsApp Web en segundo plano:
  // - Para videos/imágenes selecciona "Fotos y videos" (accept="image/*,video/mp4,video/3gpp,video/quicktime")
  // - Para documentos selecciona "Documento" (accept="*")
  // - NUNCA abre el diálogo de archivos del sistema operativo ni deja el menú '+' colgado
  let isOpeningAttachMenu = false;
  function injectFilesViaNativeFileInput(validFiles) {
    try {
      ensureMainWorldBridgeInjected();
      const dt = new DataTransfer();
      validFiles.forEach(f => dt.items.add(f));

      const hasVideoOrImage = validFiles.some(f => {
        const mime = inferMediaMimeType(f.name, f.type);
        return mime.startsWith('video/') || mime.startsWith('image/');
      });

      const findWaFileInputs = () =>
        Array.from(document.querySelectorAll('input[type="file"]')).filter(
          inp => inp.id !== 'ztt-modal-files' && !inp.closest('#zentry-wa-modal-backdrop')
        );

      const findMediaGalleryInput = inputs =>
        inputs.find(inp => {
          const acc = (inp.getAttribute('accept') || '').toLowerCase();
          return acc.includes('video/mp4') || acc.includes('video/*') || (acc.includes('video') && acc.includes('image'));
        });

      const findDocumentInput = inputs =>
        inputs.find(inp => {
          const acc = (inp.getAttribute('accept') || '').toLowerCase();
          return acc === '*' || (!acc.includes('video') && !acc.includes('image'));
        }) || inputs[0];

      // 1. Revisar si los <input type="file"> ya están en el DOM
      const existingInputs = findWaFileInputs();
      if (hasVideoOrImage) {
        const mediaInput = findMediaGalleryInput(existingInputs);
        if (mediaInput) {
          return assignFilesToInputWithReactSetter(mediaInput, dt);
        }
      } else if (existingInputs.length > 0) {
        return assignFilesToInputWithReactSetter(findDocumentInput(existingInputs), dt);
      }

      // 2. Si el menú aún no está abierto, evitar darle clic una segunda vez si ya lo estamos abriendo (evita que un 2do clic lo cierre)
      if (isOpeningAttachMenu) return false;

      const attachBtn =
        document.querySelector('#main footer button[aria-label*="Adjuntar"]') ||
        document.querySelector('#main footer button[aria-label*="Attach"]') ||
        document.querySelector('#main footer div[role="button"][aria-label*="Adjuntar"]') ||
        document.querySelector('#main footer div[role="button"][aria-label*="Attach"]') ||
        document.querySelector('#main footer span[data-icon="plus"]')?.closest('button, div[role="button"]') ||
        document.querySelector('#main footer span[data-icon="plus-rounded"]')?.closest('button, div[role="button"]') ||
        document.querySelector('#main footer span[data-icon="clip"]')?.closest('button, div[role="button"]');

      if (attachBtn) {
        isOpeningAttachMenu = true;
        // Solo abrir el botón '+' si el menú no está ya desplegado en pantalla
        const menuAlreadyVisible = Boolean(
          document.querySelector('[role="application"] li, [data-animate-dropdown-item="true"]') &&
            Array.from(document.querySelectorAll('li, [role="button"], [role="listitem"]')).some(el => {
              const t = (el.innerText || '').toLowerCase();
              return t.includes('fotos y videos') || t.includes('photos & videos') || t.includes('documento');
            })
        );
        if (!menuAlreadyVisible) {
          simulateSafeUserClick(attachBtn);
        }

        let menuPolls = 0;
        const pollMenuTimer = setInterval(() => {
          menuPolls++;
          const menuInputs = findWaFileInputs();
          if (hasVideoOrImage) {
            const mediaInp = findMediaGalleryInput(menuInputs);
            if (mediaInp) {
              clearInterval(pollMenuTimer);
              isOpeningAttachMenu = false;
              assignFilesToInputWithReactSetter(mediaInp, dt);
              return;
            }
          } else if (menuInputs.length > 0) {
            clearInterval(pollMenuTimer);
            isOpeningAttachMenu = false;
            assignFilesToInputWithReactSetter(findDocumentInput(menuInputs), dt);
            return;
          }

          // Si en esta versión de WhatsApp Web el <input type="file"> se crea al pulsar la opción "Fotos y videos" / "Documento":
          if (menuPolls >= 2) {
            const candidates = Array.from(
              document.querySelectorAll('li, [role="listitem"], [role="menuitem"], [data-animate-dropdown-item="true"], div[role="button"]')
            );
            const targetMenuItem = candidates.find(el => {
              if (el.closest('#main footer') || el.closest('#side') || el.closest('#zentry-wa-modal-backdrop')) return false;
              const txt = (el.innerText || el.getAttribute('aria-label') || '').trim().toLowerCase();
              if (hasVideoOrImage) {
                return (
                  txt === 'fotos y videos' ||
                  txt === 'fotos y vídeos' ||
                  txt === 'photos & videos' ||
                  txt === 'photos and videos' ||
                  txt.includes('fotos y video') ||
                  txt.includes('photos & video') ||
                  Boolean(el.querySelector('span[data-icon*="media"], span[data-icon*="image"], span[data-icon*="photo"], svg path[d*="M19 3H5"]'))
                );
              }
              return txt === 'documento' || txt === 'document' || txt.includes('documento');
            });

            if (targetMenuItem) {
              const nestedInp = targetMenuItem.querySelector('input[type="file"]');
              if (nestedInp) {
                clearInterval(pollMenuTimer);
                isOpeningAttachMenu = false;
                assignFilesToInputWithReactSetter(nestedInp, dt);
                return;
              }
            }
          }

          if (menuPolls >= 8) {
            clearInterval(pollMenuTimer);
            isOpeningAttachMenu = false;
          }
        }, 120);

        return true;
      }
    } catch (err) {
      isOpeningAttachMenu = false;
      console.warn('[TickTool] Fallback input[type=file] warning:', err);
    }
    return false;
  }

  function clearEditableContent(el) {
    if (!el) return;
    if ((el.innerText || '').trim().length === 0) return;
    try {
      el.focus();
      document.execCommand('selectAll', false, null);
      document.execCommand('delete', false, null);
      el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));
    } catch (_) {}
  }

  // Inyecta archivos adjuntos (Imágenes, PDF, Video, Documentos) y texto en el chat activo de WhatsApp Web SIN abrir menús si Paste funciona, y los envía con pausas cautelosas y clic único
  function dispatchAttachmentsAndTextInActiveChat(attachments, text, onComplete, options = {}) {
    const isCaptionless = Boolean(options?.captionless || !String(text || '').trim());
    const verifyTargetStillActive = typeof options?.verifyTargetStillActive === 'function' ? options.verifyTargetStillActive : null;
    const cleanText = isCaptionless ? '' : sanitizeWatermarkText(text);
    const validFiles = (Array.isArray(attachments) ? attachments : [])
      .map(att => {
        if (!att) return null;
        if (att instanceof File) return ensureNormalizedFileMime(att);
        if (att.file instanceof File) return ensureNormalizedFileMime(att.file);
        return dataUrlToFile(att.dataUrl, att.name, att.type || att.mimeType);
      })
      .filter(Boolean);

    if (validFiles.length === 0) {
      if (isCaptionless || !cleanText) {
        if (onComplete) onComplete(false, 'MEDIA_MODAL_NOT_OPENED');
        return false;
      }
      return typeAndSendInActiveChat(cleanText, [], onComplete, options);
    }

    if (verifyTargetStillActive && !verifyTargetStillActive()) {
      showOverlayToast('🛑 Envío detenido: el chat activo no coincide con el destinatario.');
      if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
      return false;
    }

    const hasVideoFile = validFiles.some(
      f => inferMediaMimeType(f.name, f.type).startsWith('video/') || /\.(mp4|mov|webm|m4v|3gp)$/i.test(f.name || '')
    );
    const composer = findActiveComposer();
    const mainChatPane = document.querySelector('#main') || document.body;

    // 1. Modo captionless estricto: limpiar cualquier borrador residual del compositor antes de pegar la imagen;
    //    en modo normal con texto, escribir cleanText para que WhatsApp Web lo transfiera al caption del modal.
    if (composer) {
      if (isCaptionless) {
        clearEditableContent(composer);
      } else if (cleanText) {
        composer.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, cleanText);
        composer.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));
      }
    }

    // Pausa cautelosa (900ms) para asegurar estabilidad del chat y limpieza del compositor antes de pegar
    setTimeout(() => {
      try {
        if (verifyTargetStillActive && !verifyTargetStillActive()) {
          showOverlayToast('🛑 Envío detenido antes de adjuntar: el chat cambió.');
          if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
          return;
        }

        const dt = new DataTransfer();
        validFiles.forEach(file => dt.items.add(file));

        const targetEl = findActiveComposer() || mainChatPane;
        if (isCaptionless && targetEl) {
          clearEditableContent(targetEl);
        }
        targetEl.focus?.();

        // PASO 1 SILENCIOSO ("Behind the Scenes"):
        // Disparar ClipboardEvent('paste') directamente sobre la caja de texto con MIME normalizado.
        const pasteEvt = new ClipboardEvent('paste', {
          bubbles: true,
          cancelable: true,
          composed: true,
          clipboardData: dt
        });
        targetEl.dispatchEvent(pasteEvt);
        if (composer && targetEl !== composer) {
          composer.dispatchEvent(pasteEvt);
        }

        // PASO 2 (Respaldo cauteloso a los 1800ms SOLO si Paste no abrió el modal de vista previa):
        // Evita doble inyección si WhatsApp Web demora ~1s en renderizar la vista previa del paste.
        let fallbackInputInjected = false;
        setTimeout(() => {
          if (fallbackInputInjected) return;
          if (!findMediaModalSendButton() && !findMediaModalCaptionBox()) {
            if (verifyTargetStillActive && !verifyTargetStillActive()) return;
            fallbackInputInjected = true;
            injectFilesViaNativeFileInput(validFiles);
          }
        }, 1800);

        showOverlayToast(
          hasVideoFile
            ? `🎬 Procesando video adjunto (${validFiles.length}) con verificación de destinatario...`
            : isCaptionless
              ? `🖼️ Adjuntando tarjeta (${validFiles.length}) sin texto con pausa segura...`
              : `📎 Adjuntando ${validFiles.length} archivo(s) con pausa segura...`
        );

        // 2. Esperar con calma a que aparezca el Modal de Vista Previa Multimedia (fuera de #main footer)
        let attempts = 0;
        let modalWasOpened = false;
        let ticksWithModalOpen = 0;
        let firstSendClickAtMs = 0;
        let singleRetryDone = false;
        const maxAttempts = hasVideoFile ? 55 : 35; // 600ms * 35 = 21s / 33s para video

        const waitMediaModal = setInterval(() => {
          if (!isExtensionContextValid()) {
            clearInterval(waitMediaModal);
            return;
          }
          attempts++;
          const modalSendBtn = findMediaModalSendButton();
          const modalCaption = findMediaModalCaptionBox();

          if (modalSendBtn) {
            modalWasOpened = true;
            ticksWithModalOpen++;

            if (isCaptionless) {
              if (modalCaption && (modalCaption.innerText || '').trim()) {
                clearEditableContent(modalCaption);
              }
            } else if (cleanText && modalCaption && !(modalCaption.innerText || '').trim()) {
              modalCaption.focus();
              document.execCommand('selectAll', false, null);
              document.execCommand('insertText', false, cleanText);
              modalCaption.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));
            }

            // Warmup prudente: esperar ~1.8s (3 ticks de 600ms) en imagen o ~2.4s en video antes de pulsar Enviar
            const warmupTicks = hasVideoFile ? 4 : 3;
            if (ticksWithModalOpen < warmupTicks) {
              return;
            }

            // Verificar destinatario justo antes de pulsar el botón verde de envío
            if (verifyTargetStillActive && !verifyTargetStillActive()) {
              clearInterval(waitMediaModal);
              try {
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
              } catch (_) {}
              showOverlayToast('🛑 Modal cancelado: el chat dejó de coincidir con el destinatario.');
              if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
              return;
            }

            // CANDADO DE CLIC ÚNICO: pulsar Enviar UNA sola vez y esperar tranquilamente que cierre el modal
            if (!firstSendClickAtMs) {
              firstSendClickAtMs = Date.now();
              simulateSafeUserClick(modalSendBtn);
              return;
            }

            // Solo si pasaron >= 4000ms y el modal sigue abierto, hacer UN único reintento suave
            if (!singleRetryDone && Date.now() - firstSendClickAtMs >= 4000) {
              singleRetryDone = true;
              simulateSafeUserClick(modalSendBtn);
            }
          } else if (modalWasOpened && !modalSendBtn) {
            // ¡El modal de vista previa ya se cerró! Confirmación real de envío.
            clearInterval(waitMediaModal);
            showOverlayToast(
              isCaptionless
                ? `✅ Tarjeta (${validFiles.length}) enviada con verificación segura`
                : `✅ Mensaje + ${validFiles.length} adjunto(s) enviados con verificación segura`
            );
            if (onComplete) onComplete(true);
          } else if (attempts >= maxAttempts) {
            clearInterval(waitMediaModal);
            if (!modalWasOpened) {
              showOverlayToast('⚠️ El visor multimedia de WhatsApp nunca abrió (no enviado)');
              if (onComplete) onComplete(false, 'MEDIA_MODAL_NOT_OPENED');
              return;
            }
            const fallbackModalBtn = findMediaModalSendButton();
            if (fallbackModalBtn) {
              if (!firstSendClickAtMs) simulateSafeUserClick(fallbackModalBtn);
              setTimeout(() => {
                if (findMediaModalSendButton()) {
                  showOverlayToast('⚠️ No se pudo confirmar el envío del adjunto (visor siguió abierto)');
                  if (onComplete) onComplete(false, 'MEDIA_MODAL_SEND_TIMEOUT');
                } else {
                  showOverlayToast(`✅ ${validFiles.length} adjunto(s) enviados automáticamente`);
                  if (onComplete) onComplete(true);
                }
              }, 1200);
            } else {
              if (onComplete) onComplete(true);
            }
          }
        }, 600);
      } catch (err) {
        console.warn('[TickTool] Error despachando adjuntos:', err);
        if (isCaptionless || !cleanText) {
          if (onComplete) onComplete(false, 'MEDIA_MODAL_NOT_OPENED');
        } else {
          typeAndSendInActiveChat(cleanText, [], onComplete, options);
        }
      }
    }, 900);

    return true;
  }

  // Escribe directamente en la caja de mensaje del chat abierto y presiona Enviar con pausas cautelosas
  function typeAndSendInActiveChat(text, attachments = [], onComplete, options = {}) {
    if ( typeof attachments === 'function' ) {
      onComplete = attachments;
      attachments = [];
    }
    if (Array.isArray(attachments) && attachments.length > 0) {
      return dispatchAttachmentsAndTextInActiveChat(attachments, text, onComplete, options);
    }

    const verifyTargetStillActive = typeof options?.verifyTargetStillActive === 'function' ? options.verifyTargetStillActive : null;
    const cleanText = sanitizeWatermarkText(text);
    const composer = findActiveComposer();
    if (!composer || !cleanText) {
      if (onComplete) onComplete(false);
      return false;
    }

    if (verifyTargetStillActive && !verifyTargetStillActive()) {
      showOverlayToast('🛑 Envío cancelado: el chat activo no coincide con el destinatario.');
      if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
      return false;
    }

    composer.focus();
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, cleanText);
    composer.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));

    // Pausa cautelosa (850ms) antes de pulsar Enviar
    setTimeout(() => {
      if (verifyTargetStillActive && !verifyTargetStillActive()) {
        clearEditableContent(findActiveComposer() || composer);
        showOverlayToast('🛑 Envío cancelado antes de clic: el chat cambió.');
        if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
        return;
      }

      const sendBtn = findSendButton();
      if (sendBtn) {
        simulateSafeUserClick(sendBtn);
      } else {
        triggerEnterOnComposer(composer);
      }

      // Verificación de respaldo a los 950ms + confirmación real de que el compositor quedó vacío
      setTimeout(() => {
        const compAfter = findActiveComposer() || composer;
        const remainingText = (compAfter?.innerText || '').trim();
        if (remainingText.length > 0) {
          if (verifyTargetStillActive && !verifyTargetStillActive()) {
            if (onComplete) onComplete(false, 'CHAT_CHANGED_BEFORE_SEND');
            return;
          }
          const retryBtn = findSendButton();
          if (retryBtn) {
            simulateSafeUserClick(retryBtn);
          } else {
            triggerEnterOnComposer(compAfter);
          }
          setTimeout(() => {
            const compFinal = findActiveComposer() || compAfter;
            const stillThere = (compFinal?.innerText || '').trim().length > 0;
            if (stillThere) {
              showOverlayToast('⚠️ No se pudo confirmar el envío (mensaje quedó en borrador)');
              if (onComplete) onComplete(false);
            } else {
              showOverlayToast('✅ Mensaje enviado automáticamente por Zentry Tick Tool');
              if (onComplete) onComplete(true);
            }
          }, 1100);
          return;
        }
        showOverlayToast('✅ Mensaje enviado automáticamente por Zentry Tick Tool');
        if (onComplete) onComplete(true);
      }, 950);
    }, 850);

    return true;
  }

  // Busca un contacto por su Nombre o Teléfono en la lista o buscador de WhatsApp Web SIN recargar la página, abre su chat y le envía el mensaje + adjuntos
  function searchAndOpenContactByNameAndSend(contactQuery, messageText, outboxId, attachments = [], onComplete, options = {}) {
    if (typeof attachments === 'function') {
      onComplete = attachments;
      attachments = [];
    }
    const cleanName = String(contactQuery || '').trim();
    const isCaptionless = Boolean(options?.captionless || !String(messageText || '').trim());
    const cleanText = isCaptionless ? '' : sanitizeWatermarkText(messageText);
    const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
    if (!cleanName || (!cleanText && !hasAttachments)) {
      if (onComplete) onComplete(false);
      return;
    }

    showOverlayToast(`🔍 Abriendo chat de "${cleanName}" al instante...`);

    const digitsOnly = cleanName.replace(/\D/g, '');
    const last9Digits = digitsOnly.length >= 9 ? digitsOnly.slice(-9) : '';

    const finishOnceChatIsOpen = () => {
      typeAndSendInActiveChat(cleanText, attachments, (ok, reason) => {
        if (onComplete) onComplete(ok, reason);
      }, { captionless: isCaptionless });
    };

    // 1. Revisar si está visible en #pane-side
    const findVisibleRowByQuery = () => {
      const rows = document.querySelectorAll('#pane-side [role="listitem"], #pane-side [role="row"]');
      const needle = cleanName.toLowerCase();
      for (const row of rows) {
        const titleEl = row.querySelector('span[dir="auto"][title]') || row.querySelector('[title]');
        const title = titleEl ? (titleEl.getAttribute('title') || titleEl.textContent || '').trim() : '';
        const rowDigits = title.replace(/\D/g, '');
        const dataIdEl = row.querySelector('[data-id*="@c.us"]');
        const dataId = dataIdEl ? dataIdEl.getAttribute('data-id') || '' : '';

        if (
          (title && (title.toLowerCase() === needle || title.toLowerCase().includes(needle))) ||
          (last9Digits && (rowDigits.endsWith(last9Digits) || dataId.includes(last9Digits)))
        ) {
          return row;
        }
      }
      return null;
    };

    // Función auxiliar que usa la barra de búsqueda superior de WhatsApp Web (#side) y presiona Enter / clic en resultado
    const openViaSearchBoxFallback = () => {
      let searchInput = findSearchInputBox();
      if (!searchInput) {
        const searchBtn =
          document.querySelector('#side button[aria-label*="Buscar"]') ||
          document.querySelector('#side button[aria-label*="Search"]') ||
          document.querySelector('#side span[data-icon="search"]')?.closest('button, div[role="button"]');
        if (searchBtn) simulateSafeUserClick(searchBtn);
      }

      setTimeout(() => {
        searchInput = findSearchInputBox();
        if (!searchInput) {
          if (onComplete) onComplete(false);
          return;
        }

        simulateSafeUserClick(searchInput);
        searchInput.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, last9Digits || cleanName);
        searchInput.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true }));

        setTimeout(() => {
          const foundRow = findVisibleRowByQuery();
          if (foundRow) {
            clickChatRowReliably(foundRow);
          }
          // También enviar Enter en el buscador por si el clic virtual en la lista virtualizada requiere Enter
          triggerEnterOnComposer(searchInput);

          let attempts = 0;
          const waitComp = setInterval(() => {
            attempts++;
            const comp = findActiveComposer();
            // CRÍTICO: Verificar que el chat activo sea realmente el del contacto buscado y no el chat residual anterior
            const isCorrectChat = isTargetChatCurrentlyActive(last9Digits, cleanName, cleanText);
            if (comp && isCorrectChat) {
              clearInterval(waitComp);
              finishOnceChatIsOpen();
            } else if (attempts === 4) {
              const retryRow = findVisibleRowByQuery();
              if (retryRow) clickChatRowReliably(retryRow);
              triggerEnterOnComposer(searchInput);
            } else if (attempts > 16) {
              clearInterval(waitComp);
              console.warn('[Zentry TickTool] Timeout o destinatario incorrecto en búsqueda:', cleanName);
              if (onComplete) onComplete(false);
            }
          }, 250);
        }, 650);
      }, 120);
    };

    const directRow = findVisibleRowByQuery();
    if (directRow) {
      clickChatRowReliably(directRow);
      let attempts = 0;
      const waitComp = setInterval(() => {
        attempts++;
        const comp = findActiveComposer();
        const isCorrectChat = isTargetChatCurrentlyActive(last9Digits, cleanName, cleanText);
        if (comp && isCorrectChat) {
          clearInterval(waitComp);
          finishOnceChatIsOpen();
        } else if (attempts === 3) {
          // Re-intentar clic en la fila
          clickChatRowReliably(directRow);
        } else if (attempts >= 6) {
          // Si tras ~1.5s el clic directo en #pane-side no montó el chat, usar el buscador (#side) + Enter automáticamente
          clearInterval(waitComp);
          openViaSearchBoxFallback();
        }
      }, 250);
      return;
    }

    openViaSearchBoxFallback();
  }

  // Espera a que el chat del destinatario se estabilice en el DOM y dispara el envío con pausas seguras
  let activeDispatchInterval = null;
  let isDispatchingInTab = false;
  let dispatchStartedAtMs = 0;
  const completedOutboxIds = new Set();
  const recentDispatchedPhones = new Map(); // last9 -> timestampMs (candado anti-doble-envío al mismo número)
  const PHONE_COOLDOWN_MS = 10000;

  function isPhoneInRecentCooldown(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D/g, '');
    const last9 = digits.length >= 9 ? digits.slice(-9) : digits;
    if (!last9) return false;
    const prevTs = recentDispatchedPhones.get(last9);
    if (!prevTs) return false;
    if (Date.now() - prevTs < PHONE_COOLDOWN_MS) return true;
    recentDispatchedPhones.delete(last9);
    return false;
  }

  function recordPhoneDispatched(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D/g, '');
    const last9 = digits.length >= 9 ? digits.slice(-9) : digits;
    if (last9) recentDispatchedPhones.set(last9, Date.now());
  }

  function isTabCurrentlyDispatching() {
    if (!isDispatchingInTab) return false;
    // Auto-liberar si por alguna razón quedó colgado > 55s
    if (dispatchStartedAtMs && Date.now() - dispatchStartedAtMs > 55000) {
      isDispatchingInTab = false;
      dispatchStartedAtMs = 0;
      if (activeDispatchInterval) {
        clearInterval(activeDispatchInterval);
        activeDispatchInterval = null;
      }
      return false;
    }
    return true;
  }

  function cleanWhatsAppSendUrlParams() {
    try {
      if (window.location.pathname.includes('/send') || window.location.search.includes('phone=')) {
        window.history.replaceState({}, document.title, 'https://web.whatsapp.com/');
      }
    } catch (_) {}
  }

  function markOutboxCompletedInTab(outboxId, targetPhone = '') {
    if (outboxId) completedOutboxIds.add(outboxId);
    if (targetPhone) recordPhoneDispatched(targetPhone);
    isDispatchingInTab = false;
    dispatchStartedAtMs = 0;
    cleanWhatsAppSendUrlParams();
    safeRuntimeSendMessage({
      type: 'TICKTOOL_INFLIGHT_COMPLETED',
      outboxId
    });
  }

  function markOutboxFailedInTab(outboxId, reason = 'SEND_NOT_CONFIRMED') {
    isDispatchingInTab = false;
    dispatchStartedAtMs = 0;
    cleanWhatsAppSendUrlParams();
    if (outboxId) {
      safeRuntimeSendMessage({
        type: 'TICKTOOL_DISPATCH_FAILED',
        outboxId,
        reason
      });
    }
  }

  function verifySentAndComplete(outboxId, fallbackComposer, toastMsg, targetPhone = '') {
    setTimeout(() => {
      const compAfter = findActiveComposer() || fallbackComposer;
      const textRemaining = (compAfter?.innerText || '').trim();
      if (textRemaining.length > 0) {
        const retryBtn = findSendButton();
        if (retryBtn) {
          simulateSafeUserClick(retryBtn);
        } else if (compAfter) {
          triggerEnterOnComposer(compAfter);
        }
        setTimeout(() => {
          const compFinal = findActiveComposer() || compAfter;
          const stillRemaining = (compFinal?.innerText || '').trim();
          if (stillRemaining.length > 0) {
            showOverlayToast('⚠️ Mensaje quedó en borrador: NO se marcó como enviado');
            markOutboxFailedInTab(outboxId, 'COMPOSER_NOT_CLEARED');
          } else {
            showOverlayToast(toastMsg);
            markOutboxCompletedInTab(outboxId, targetPhone);
          }
        }, 1050);
        return;
      }
      showOverlayToast(toastMsg);
      markOutboxCompletedInTab(outboxId, targetPhone);
    }, 900);
  }

  function waitForSendButtonAndDispatch(
    outboxId,
    expectedText = '',
    attachments = [],
    targetPhone = '',
    targetLeadName = '',
    maxWaitMs = 35000,
    captionless = false,
    navContext = null
  ) {
    if (outboxId && completedOutboxIds.has(outboxId)) return;
    if (isTabCurrentlyDispatching()) return;

    if (activeDispatchInterval) clearInterval(activeDispatchInterval);
    isDispatchingInTab = true;
    dispatchStartedAtMs = Date.now();
    const startTime = Date.now();
    let dispatched = false;
    let consecutiveMatchTicks = 0;
    const REQUIRED_STABLE_TICKS = 2; // 2 ticks x 650ms = >= 1.3s de estabilidad confirmada en #main
    const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
    const isCaptionless = Boolean(captionless || !String(expectedText || '').trim());
    const safeExpectedText = isCaptionless ? '' : String(expectedText || '');
    const effectiveNavContext = navContext || {
      previousHeader: '',
      previousPhone: '',
      startedFromDifferentChat: false,
      navigatedAtMs: Date.now(),
      targetPhone: String(targetPhone || '').replace(/\D/g, '')
    };

    const verifyTargetStillActive = () =>
      isTargetChatCurrentlyActive(targetPhone, targetLeadName, safeExpectedText, effectiveNavContext);

    activeDispatchInterval = setInterval(() => {
      if (dispatched || Date.now() - startTime > maxWaitMs || !isExtensionContextValid()) {
        clearInterval(activeDispatchInterval);
        activeDispatchInterval = null;
        if (!dispatched) {
          showOverlayToast('⚠️ Tiempo agotado verificando el chat destino en WhatsApp Web (no enviado)');
          markOutboxFailedInTab(outboxId, 'WAIT_TIMEOUT');
        }
        return;
      }

      // 1. Detección y descarte si WhatsApp Web muestra diálogo de número no válido
      const modalDialog = document.querySelector('div[data-animate-modal-popup="true"], div[role="dialog"]');
      if (modalDialog) {
        const dialogText = (modalDialog.textContent || '').toLowerCase();
        if (
          dialogText.includes('no es válido') ||
          dialogText.includes('no es valido') ||
          dialogText.includes('invalid') ||
          dialogText.includes('no se pudo encontrar')
        ) {
          clearInterval(activeDispatchInterval);
          activeDispatchInterval = null;
          const okBtn = modalDialog.querySelector('button');
          if (okBtn) simulateSafeUserClick(okBtn);
          showOverlayToast('⚠️ Número de teléfono no válido en WhatsApp Web.');
          markOutboxFailedInTab(outboxId, 'INVALID_PHONE_NUMBER');
          return;
        }
      }

      // 2. CANDADO ESTRICTO ANTI-DESVÍO:
      // Confirmar que #main realmente pertenece al destinatario durante 2 ticks consecutivos (~1.3s)
      if (targetPhone || targetLeadName) {
        if (!verifyTargetStillActive()) {
          consecutiveMatchTicks = 0;
          return;
        }
      }

      const composer = findActiveComposer();
      if (!composer) {
        consecutiveMatchTicks = 0;
        return;
      }

      consecutiveMatchTicks++;
      if (consecutiveMatchTicks < REQUIRED_STABLE_TICKS) {
        return;
      }

      // Chat destino confirmado de forma estable. Detener sondeo y aplicar pausa de asentamiento humano (750ms)
      dispatched = true;
      clearInterval(activeDispatchInterval);
      activeDispatchInterval = null;

      setTimeout(() => {
        if (!isExtensionContextValid()) return;
        // Re-verificación final justo antes de tocar el compositor o adjuntar
        if ((targetPhone || targetLeadName) && !verifyTargetStillActive()) {
          showOverlayToast('🛑 Envío cancelado: el chat cambió antes de enviar.');
          markOutboxFailedInTab(outboxId, 'CHAT_CHANGED_BEFORE_SEND');
          return;
        }

        const compNow = findActiveComposer();
        if (!compNow) {
          markOutboxFailedInTab(outboxId, 'COMPOSER_UNAVAILABLE');
          return;
        }

        // Caso A: Adjuntos (imágenes Temporadas / archivos / video)
        if (hasAttachments) {
          if (isCaptionless) {
            clearEditableContent(compNow);
          }
          dispatchAttachmentsAndTextInActiveChat(
            attachments,
            isCaptionless ? '' : safeExpectedText,
            (ok, reason) => {
              if (ok) markOutboxCompletedInTab(outboxId, targetPhone);
              else markOutboxFailedInTab(outboxId, reason || 'MEDIA_MODAL_NOT_OPENED');
            },
            { captionless: isCaptionless, verifyTargetStillActive }
          );
          return;
        }

        if (isCaptionless) {
          markOutboxFailedInTab(outboxId, 'EMPTY_PAYLOAD');
          return;
        }

        // Caso B: Solo texto
        const sendBtnNow = findSendButton();
        const composerTextNow = (compNow.innerText || '').trim();

        if (sendBtnNow && composerTextNow.length > 0) {
          sanitizeComposerIfNeeded();
          setTimeout(() => {
            if ((targetPhone || targetLeadName) && !verifyTargetStillActive()) {
              showOverlayToast('🛑 Envío cancelado antes de clic: el chat cambió.');
              markOutboxFailedInTab(outboxId, 'CHAT_CHANGED_BEFORE_SEND');
              return;
            }
            const btnFinal = findSendButton();
            if (btnFinal) {
              simulateSafeUserClick(btnFinal);
            } else {
              triggerEnterOnComposer(compNow);
            }
            verifySentAndComplete(
              outboxId,
              compNow,
              '🚀 Mensaje enviado con verificación segura por Zentry Tick Tool',
              targetPhone
            );
          }, 550);
        } else if (safeExpectedText) {
          typeAndSendInActiveChat(
            safeExpectedText,
            [],
            (ok, reason) => {
              if (ok) markOutboxCompletedInTab(outboxId, targetPhone);
              else markOutboxFailedInTab(outboxId, reason || 'COMPOSER_NOT_CLEARED');
            },
            { verifyTargetStillActive }
          );
        } else {
          markOutboxFailedInTab(outboxId, 'EMPTY_TEXT');
        }
      }, 750);
    }, 650);
  }

  function sendHeartbeatWithContacts() {
    if (!isExtensionContextValid()) {
      if (typeof window.__zentryTickToolCleanup === 'function') {
        window.__zentryTickToolCleanup();
      }
      return;
    }
    const contacts = scrapeWhatsAppAgendaContacts();
    const identity = getDetectedWhatsAppIdentity();
    const browserInfo = detectCurrentBrowser();
    if (!identity.phone) {
      window.postMessage({ type: 'ZENTRY_WA_IDENTITY_PROBE_REQUEST' }, '*');
    }
    safeRuntimeSendMessage(
      {
        type: 'TICKTOOL_WA_HEARTBEAT',
        contacts,
        identity,
        sessionPhone: identity.phone || '',
        browserType: browserInfo.browser,
        browserLabel: browserInfo.label
      },
      response => {
        // Si ya hay un despacho activo en esta pestaña, NO volver a disparar desde el heartbeat
        if (isTabCurrentlyDispatching()) return;

        const inFlight = response?.inFlightDispatch;
        const hasUrlSendParams =
          window.location.pathname.includes('/send') || window.location.search.includes('phone=');

        if (inFlight && inFlight.outboxId && completedOutboxIds.has(inFlight.outboxId)) {
          cleanWhatsAppSendUrlParams();
          return;
        }

        // Solo actuar en el heartbeat si realmente venimos de una recarga por URL (`/send?phone=...`)
        if (hasUrlSendParams && inFlight) {
          const gate = verifyDispatchAccountGate(
            inFlight.expectedSenderBrowser,
            inFlight.expectedSenderPhone
          );
          if (!gate.ok) {
            showOverlayToast(`🛑 ${gate.detail}`);
            safeRuntimeSendMessage({
              type: 'TICKTOOL_DISPATCH_BLOCKED_ACCOUNT_GATE',
              outboxId: inFlight.outboxId,
              reason: gate.reason,
              detail: gate.detail
            });
            cleanWhatsAppSendUrlParams();
            return;
          }
          const normPhone = String(inFlight?.phone || '').replace(/\D/g, '');
          if (normPhone) {
            window.__zentryLastNavigated = {
              phone: normPhone,
              timestamp: Date.now()
            };
          }
          const inFlightCaptionless = Boolean(inFlight?.captionless || !String(inFlight?.message || '').trim());
          let urlText = inFlightCaptionless ? '' : (inFlight?.message || '');
          const inFlightAttachments = Array.isArray(inFlight?.attachments) ? inFlight.attachments : [];
          if (!inFlightCaptionless) {
            try {
              const params = new URLSearchParams(window.location.search);
              if (params.get('text')) urlText = params.get('text');
            } catch (_) {}
          }

          waitForSendButtonAndDispatch(
            inFlight.outboxId || 'url-dispatch',
            urlText,
            inFlightAttachments,
            inFlight?.phone || '',
            inFlight?.leadName || '',
            35000,
            inFlightCaptionless,
            {
              previousHeader: '',
              previousPhone: '',
              startedFromDifferentChat: false,
              navigatedAtMs: Date.now(),
              targetPhone: normPhone
            }
          );
        }
      }
    );
  }

  sendHeartbeatWithContacts();
  const heartbeatIntervalId = setInterval(sendHeartbeatWithContacts, 12000);

  // Escuchar órdenes desde background.js
  if (isExtensionContextValid()) {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (!isExtensionContextValid()) return false;
      if (message?.type === 'TICKTOOL_GET_WA_IDENTITY') {
        window.postMessage({ type: 'ZENTRY_WA_IDENTITY_PROBE_REQUEST' }, '*');
        const identity = getDetectedWhatsAppIdentity();
        const browserInfo = detectCurrentBrowser();
        sendResponse({ ok: true, identity, browser: browserInfo });
        return true;
      }

      if (
        message?.type === 'TICKTOOL_COLLECT_WA_CONTACTS' ||
        message?.type === 'TICKTOOL_SCRAPE_CONTACTS_NOW'
      ) {
        const contacts = scrapeWhatsAppAgendaContacts();
        const identity = getDetectedWhatsAppIdentity();
        sendResponse({ contacts, identity });
        return true;
      }

      if (message?.type === 'TICKTOOL_DISPATCH_MESSAGE') {
        const payloadData = message.payload || {};
        if (payloadData.status === 'cancelled' || payloadData.campaignStatus === 'paused') {
          sendResponse({ accepted: false, reason: 'CANCELLED_OR_PAUSED' });
          return true;
        }
        // Candado final en la pestaña de WhatsApp Web: validar Criterio 1 (Navegador) + Criterio 2 (Número de Cuenta)
        const gateCheck = verifyDispatchAccountGate(
          payloadData.expectedSenderBrowser,
          payloadData.expectedSenderPhone
        );
        if (!gateCheck.ok) {
          showOverlayToast(`🛑 ${gateCheck.detail}`);
          safeRuntimeSendMessage({
            type: 'TICKTOOL_DISPATCH_BLOCKED_ACCOUNT_GATE',
            outboxId: payloadData.outboxId,
            reason: gateCheck.reason,
            detail: gateCheck.detail
          });
          sendResponse({ accepted: false, blockedByAccountGate: true, reason: gateCheck.reason, detail: gateCheck.detail });
          return true;
        }
        const {
          outboxId,
          phone,
          leadName,
          message: rawText,
          attachments = [],
          mode,
          captionless: rawCaptionless
        } = message.payload || {};

        // Candado anti-duplicado: solo deduplicar si ESTE mismo outboxId ya se completó
        if (outboxId && completedOutboxIds.has(outboxId)) {
          sendResponse({ accepted: true, deduplicated: true });
          return true;
        }
        // Si la pestaña está ocupada enviando OTRO mensaje, responder busy:true (NUNCA descartar silenciosamente)
        if (isTabCurrentlyDispatching()) {
          sendResponse({ accepted: false, busy: true, reason: 'TAB_BUSY' });
          return true;
        }

        const sanitizedText = sanitizeWatermarkText(rawText);
        const isCaptionless = Boolean(rawCaptionless || !sanitizedText);
        const cleanText = isCaptionless ? '' : sanitizedText;
        const hasAttachments = Array.isArray(attachments) && attachments.length > 0;
        if (!cleanText && !hasAttachments) {
          sendResponse({ accepted: false });
          return false;
        }

        const normalizedTarget = String(phone || '').replace(/\D/g, '');

        // Candado anti-doble-envío al mismo teléfono en ráfagas accidentales (<10s)
        if (normalizedTarget && isPhoneInRecentCooldown(normalizedTarget)) {
          sendResponse({ accepted: false, busy: true, reason: 'PHONE_COOLDOWN' });
          return true;
        }

        isDispatchingInTab = true;
        dispatchStartedAtMs = Date.now();
        const prevPhone = extractActiveChatPhone();
        const prevHeader = extractActiveChatHeaderName();

        const isSameActiveChat =
          mode === 'ACTIVE_CHAT' ||
          isTargetChatCurrentlyActive(normalizedTarget, leadName, cleanText, {
            previousHeader: '',
            previousPhone: '',
            startedFromDifferentChat: false,
            navigatedAtMs: 0,
            targetPhone: normalizedTarget
          });

        // Caso 1: Ya estamos verificadamente en el chat de ese contacto -> pausa de 800ms + re-verificación estricta
        if (isSameActiveChat && findActiveComposer()) {
          const verifyStillSame = () =>
            mode === 'ACTIVE_CHAT' ||
            isTargetChatCurrentlyActive(normalizedTarget, leadName, cleanText, {
              previousHeader: '',
              previousPhone: '',
              startedFromDifferentChat: false,
              navigatedAtMs: 0,
              targetPhone: normalizedTarget
            });

          setTimeout(() => {
            if (!verifyStillSame()) {
              showOverlayToast('🛑 Envío cancelado: el chat activo cambió antes de escribir.');
              markOutboxFailedInTab(outboxId, 'CHAT_CHANGED_BEFORE_SEND');
              return;
            }
            typeAndSendInActiveChat(
              cleanText,
              attachments,
              (ok, reason) => {
                if (ok) markOutboxCompletedInTab(outboxId, normalizedTarget);
                else markOutboxFailedInTab(outboxId, reason || (hasAttachments ? 'MEDIA_MODAL_NOT_OPENED' : 'COMPOSER_NOT_CLEARED'));
              },
              { captionless: isCaptionless, verifyTargetStillActive: verifyStillSame }
            );
          }, 800);
          sendResponse({ accepted: true, directComposer: true });
          return true;
        }

        // Caso 2: El contacto proviene de la Agenda de WhatsApp Web por nombre (sin número visible)
        if (!normalizedTarget && leadName) {
          searchAndOpenContactByNameAndSend(leadName, cleanText, outboxId, attachments, (ok, reason) => {
            if (ok) markOutboxCompletedInTab(outboxId, normalizedTarget);
            else markOutboxFailedInTab(outboxId, reason || 'CONTACT_NOT_FOUND');
          }, { captionless: isCaptionless });
          sendResponse({ accepted: true, byContactName: true });
          return true;
        }

        if (!normalizedTarget) {
          isDispatchingInTab = false;
          dispatchStartedAtMs = 0;
          sendResponse({ accepted: false });
          return false;
        }

        // Caso 3: Tenemos el teléfono (+51...) -> Navegar por enlace SPA `/send?phone=...`
        // Guardando el encabezado del chat previo para asegurar que JAMÁS se envíe al chat anterior
        const navContext = {
          previousHeader: prevHeader,
          previousPhone: prevPhone,
          startedFromDifferentChat: true,
          navigatedAtMs: Date.now(),
          targetPhone: normalizedTarget
        };
        window.__zentryLastNavigated = {
          phone: normalizedTarget,
          timestamp: navContext.navigatedAtMs
        };

        const tempLink = document.createElement('a');
        tempLink.href = isCaptionless
          ? `https://web.whatsapp.com/send?phone=${encodeURIComponent(normalizedTarget)}`
          : `https://web.whatsapp.com/send?phone=${encodeURIComponent(normalizedTarget)}&text=${encodeURIComponent(cleanText)}`;
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);

        // Esperar 600ms antes de iniciar el sondeo de estabilidad para dar tiempo a WhatsApp Web a iniciar el cambio de chat
        setTimeout(() => {
          isDispatchingInTab = false;
          dispatchStartedAtMs = 0;
          waitForSendButtonAndDispatch(
            outboxId,
            cleanText,
            attachments,
            normalizedTarget,
            leadName,
            35000,
            isCaptionless,
            navContext
          );
        }, 600);

        sendResponse({ accepted: true, directPhoneUrlSpa: true });
        return true;
      }
      return false;
    });
  }

  // ── DETECTOR DE INTERRUPCIÓN POR RESPUESTA ENTRANTE (INBOUND TRIGGER) ───────
  const processedInboundIds = new Set();

  function extractPhoneFromDataId(dataId) {
    if (!dataId || !dataId.startsWith('false_')) return null;
    const match = dataId.match(/^false_(\d{8,15})@/);
    return match ? match[1] : null;
  }

  function parsePrePlainTextTimestamp(rawAttr) {
    if (!rawAttr || typeof rawAttr !== 'string') return 0;
    const match = rawAttr.match(/\[(\d{1,2}):(\d{2})(?:\s*(a\.?\s*m\.?|p\.?\s*m\.?|AM|PM))?,\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\]/i);
    if (!match) return 0;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = (match[3] || '').toLowerCase().replace(/[\s.]/g, '');
    const p1 = Number(match[4]);
    const p2 = Number(match[5]);
    let year = Number(match[6]);
    if (year < 100) year += 2000;
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    const day = p2 > 12 ? p2 : p1;
    const month = p2 > 12 ? p1 : p2;
    const dt = new Date(year, month - 1, day, hours, minutes, 0, 0);
    return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
  }

  function extractInboundMessageText(node) {
    if (!node) return '';
    const textEl =
      node.querySelector('span.selectable-text.copyable-text') ||
      node.querySelector('span.selectable-text') ||
      node.querySelector('div.copyable-text span[dir="ltr"], div.copyable-text span[dir="auto"]');
    return String(textEl?.innerText || textEl?.textContent || '').trim();
  }

  function inspectInboundMessages() {
    if (!isExtensionContextValid()) return;
    const inboundNodes = document.querySelectorAll('div.message-in, div[data-id^="false_"]');
    inboundNodes.forEach(node => {
      const dataId =
        node.getAttribute('data-id') ||
        node.closest('[data-id]')?.getAttribute('data-id') ||
        '';

      if (!dataId || processedInboundIds.has(dataId)) return;
      processedInboundIds.add(dataId);

      const senderPhone = extractPhoneFromDataId(dataId);
      const chatTitle = extractActiveChatHeaderName();
      const copyable = node.querySelector('[data-pre-plain-text]') || node.closest('[data-pre-plain-text]');
      const prePlainText = copyable?.getAttribute('data-pre-plain-text') || '';
      const parsedTs = parsePrePlainTextTimestamp(prePlainText);
      const replyText = extractInboundMessageText(node);

      if (senderPhone || chatTitle) {
        safeRuntimeSendMessage({
          type: 'TICKTOOL_INBOUND_REPLY',
          phone: senderPhone || chatTitle,
          leadName: chatTitle,
          text: replyText,
          messageId: dataId,
          timestamp: parsedTs || Date.now()
        });
      }
    });
  }

  // ── AUTO-SNAPSHOT EN VIVO AL ABRIR CHATS (#main ESTRICTO, SIN #pane-side) ──
  let lastChatSnapshotHash = '';
  let chatSnapshotDebounceTimer = null;

  function detectDisappearingMessagesInMain(mainEl) {
    if (!mainEl) return 'unknown';
    const headerIcon = mainEl.querySelector(
      'header span[data-icon*="disappearing"], header svg[data-icon*="disappearing"], header span[data-icon*="ephemeral"], header svg[data-icon*="ephemeral"], header [data-testid*="disappearing"], header [data-testid*="ephemeral"]'
    );
    if (headerIcon) return true;

    const systemNodes = mainEl.querySelectorAll(
      '[data-testid="system-message"], div.focusable-list-item, span.selectable-text'
    );
    let status = 'unknown';
    systemNodes.forEach(el => {
      if (el.closest('div.message-in, div.message-out')) return;
      const txt = String(el.innerText || el.textContent || '').trim().toLowerCase();
      if (!txt) return;
      if (
        /desactivaste los mensajes temporales|turned off disappearing messages|mensajes temporales desactivados|se desactivaron los mensajes temporales/i.test(
          txt
        )
      ) {
        status = false;
      } else if (
        /activaste los mensajes temporales|turned on disappearing messages|los mensajes nuevos desaparecerán|new messages will disappear|mensajes temporales están activados|disappearing messages are on/i.test(
          txt
        )
      ) {
        status = true;
      }
    });

    if (status === 'unknown') {
      const mainIcon = mainEl.querySelector(
        'span[data-icon*="disappearing"], svg[data-icon*="disappearing"], span[data-icon*="ephemeral"], svg[data-icon*="ephemeral"]'
      );
      if (mainIcon && !mainIcon.closest('div.message-in, div.message-out')) {
        return true;
      }
    }
    return status;
  }

  function extractMessageHasMedia(node) {
    if (!node) return false;
    return Boolean(
      node.querySelector(
        'img[src^="blob:"], img[src^="data:"], video, audio, [data-testid*="media"], [data-testid*="image"], [data-testid*="video"], [data-testid*="audio"], [data-testid*="ptt"], [data-testid*="document"], span[data-icon*="audio"], span[data-icon*="ptt"], span[data-icon*="document"], span[data-icon*="video"]'
      )
    );
  }

  function extractJidPhoneFromMain(mainEl) {
    if (!mainEl) return '';
    const dataIdNodes = mainEl.querySelectorAll('div[data-id]');
    for (const node of dataIdNodes) {
      const dataId = node.getAttribute('data-id') || '';
      const match = dataId.match(/(?:true|false)_(\d{8,15})@c\.us/);
      if (match) {
        const digits = match[1];
        if (digits.startsWith('519') && digits.length === 11) return digits;
        if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
        if (digits.length >= 11 && digits.slice(-9).startsWith('9') && digits.startsWith('51')) {
          return digits.slice(-11);
        }
      }
    }
    return '';
  }

  function captureActiveChatSnapshot() {
    if (!isExtensionContextValid()) return;
    const mainEl = document.querySelector('#main');
    if (!mainEl) return;

    const headerEl =
      mainEl.querySelector('header span[dir="auto"]') ||
      mainEl.querySelector('header [title]');
    const headerName = headerEl
      ? String(headerEl.textContent || headerEl.getAttribute('title') || '').trim()
      : '';
    const jidPhone = extractJidPhoneFromMain(mainEl);
    if (!headerName && !jidPhone) return;

    const disappearingMessages = detectDisappearingMessagesInMain(mainEl);
    let msgNodes = Array.from(mainEl.querySelectorAll('div.message-in, div.message-out'));
    if (msgNodes.length === 0) {
      msgNodes = Array.from(mainEl.querySelectorAll('[role="row"]')).filter(r =>
        Boolean(r.querySelector('[data-pre-plain-text]') || r.getAttribute('data-id') || r.querySelector('[data-id]'))
      );
    }
    msgNodes = msgNodes.slice(-30);

    const cleanNormHeader = headerName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

    const messages = msgNodes.map(node => {
      const copyable = node.querySelector('[data-pre-plain-text]') || node.closest('[data-pre-plain-text]');
      const prePlainText = copyable?.getAttribute('data-pre-plain-text') || '';
      let direction = 'inbound';
      if (
        node.classList.contains('message-out') ||
        node.querySelector('.message-out, [data-icon="tail-out"], [data-icon="msg-check"], [data-icon="msg-dblcheck"], [data-icon="msg-time"]')
      ) {
        direction = 'outbound';
      } else if (
        node.classList.contains('message-in') ||
        node.querySelector('.message-in, [data-icon="tail-in"]')
      ) {
        direction = 'inbound';
      } else if (prePlainText && cleanNormHeader) {
        const senderMatch = prePlainText.match(/\]\s*(.+?):\s*$/);
        if (senderMatch) {
          const senderClean = senderMatch[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
          direction = senderClean === cleanNormHeader ? 'inbound' : 'outbound';
        }
      }
      const dataId =
        node.getAttribute('data-id') ||
        node.closest('[data-id]')?.getAttribute('data-id') ||
        '';

      const timestamp = parsePrePlainTextTimestamp(prePlainText);
      const text = extractInboundMessageText(node);
      const hasMedia = extractMessageHasMedia(node);
      return {
        direction,
        text,
        timestamp,
        dataId,
        hasMedia
      };
    });

    const hashPayload = JSON.stringify({
      headerName,
      jidPhone,
      disappearingMessages,
      messages: messages.map(m => `${m.direction}|${m.dataId}|${m.timestamp}|${m.text}|${m.hasMedia ? 1 : 0}`)
    });

    if (hashPayload === lastChatSnapshotHash) return;
    lastChatSnapshotHash = hashPayload;

    safeRuntimeSendMessage({
      type: 'TICKTOOL_CHAT_SNAPSHOT',
      snapshot: {
        headerName,
        jidPhone,
        disappearingMessages,
        messages,
        capturedAt: Date.now()
      }
    });
  }

  function scheduleCaptureActiveChatSnapshot() {
    if (!isExtensionContextValid()) return;
    if (chatSnapshotDebounceTimer) {
      clearTimeout(chatSnapshotDebounceTimer);
    }
    chatSnapshotDebounceTimer = setTimeout(() => {
      chatSnapshotDebounceTimer = null;
      captureActiveChatSnapshot();
    }, 800);
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // HERRAMIENTAS SUPERPUESTAS EN WHATSAPP WEB (ESTILO BLUETICKS — CAPTURA 141430)
  // 1. Barra Superior (`#zentry-wa-topbar`) con pestañas de filtro y botón Agenda/Programar
  // 2. Botón Reloj/Destello (`#zentry-wa-schedule-btn`) junto al cuadro de mensaje
  // 3. Modal de Envío Individual & Programación con Buscador de Agenda de WhatsApp Web
  // ══════════════════════════════════════════════════════════════════════════════

  let activeTopFilter = 'todos';
  let localScheduledTimers = [];

  function injectOverlayStyles() {
    if (document.getElementById('zentry-ticktool-wa-styles')) return;
    const style = document.createElement('style');
    style.id = 'zentry-ticktool-wa-styles';
    style.textContent = `
      #zentry-wa-topbar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 40px;
        background: linear-gradient(90deg, #0b141a 0%, #111b21 55%, #0f172a 100%);
        border-bottom: 1px solid rgba(16, 185, 129, 0.32);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 14px;
        z-index: 99990;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        color: #e9edef;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      }
      body.zentry-wa-has-topbar #app > div {
        padding-top: 40px !important;
        box-sizing: border-box !important;
      }
      .ztt-wa-tabs {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
      }
      .ztt-wa-brand {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.4);
        color: #34d399;
        font-size: 11.5px;
        font-weight: 700;
        margin-right: 6px;
        white-space: nowrap;
      }
      .ztt-wa-tab {
        background: transparent;
        border: 1px solid transparent;
        color: #aebac1;
        font-size: 12px;
        font-weight: 600;
        padding: 5px 11px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.15s ease;
        white-space: nowrap;
      }
      .ztt-wa-tab:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.06);
      }
      .ztt-wa-tab.active {
        color: #00a884;
        background: rgba(0, 168, 132, 0.12);
        border-bottom: 2px solid #00a884;
        border-radius: 6px 6px 0 0;
      }
      .ztt-wa-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ztt-wa-action-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 7px;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: rgba(30, 41, 59, 0.75);
        color: #e2e8f0;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .ztt-wa-action-btn:hover {
        border-color: #10b981;
        color: #6ee7b7;
      }
      .ztt-wa-action-btn.primary {
        background: linear-gradient(135deg, #00a884, #059669);
        border-color: rgba(16, 185, 129, 0.5);
        color: #ffffff;
      }
      #zentry-wa-schedule-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 36px;
        padding: 0 11px;
        margin: 0 6px;
        border-radius: 999px;
        border: 1.5px solid rgba(0, 168, 132, 0.65);
        background: linear-gradient(135deg, rgba(0, 168, 132, 0.22), rgba(16, 185, 129, 0.12));
        color: #00a884;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.18s ease;
        box-shadow: 0 0 12px rgba(0, 168, 132, 0.25);
        flex-shrink: 0;
        z-index: 50;
      }
      #zentry-wa-schedule-btn:hover {
        background: linear-gradient(135deg, #00a884, #059669);
        color: #ffffff;
        transform: translateY(-1px);
        box-shadow: 0 4px 14px rgba(0, 168, 132, 0.45);
      }
      #zentry-wa-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(6, 11, 19, 0.68);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 99998;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      }
      .ztt-wa-modal {
        width: 480px;
        max-width: 94vw;
        background: #111b21;
        border: 1px solid rgba(0, 168, 132, 0.45);
        border-radius: 16px;
        padding: 20px;
        color: #e9edef;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
      }
      .ztt-wa-modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(134, 150, 160, 0.18);
        margin-bottom: 14px;
      }
      .ztt-wa-modal-title {
        font-size: 15px;
        font-weight: 800;
        color: #ffffff;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ztt-wa-modal-close {
        background: transparent;
        border: none;
        color: #8696a0;
        font-size: 18px;
        cursor: pointer;
      }
      .ztt-wa-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin: 8px 0 12px;
      }
      .ztt-wa-delay-chip {
        padding: 6px 11px;
        border-radius: 8px;
        border: 1px solid rgba(134, 150, 160, 0.3);
        background: #202c33;
        color: #d1d7db;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .ztt-wa-delay-chip.active {
        border-color: #00a884;
        background: rgba(0, 168, 132, 0.22);
        color: #34d399;
      }
      .ztt-wa-textarea {
        width: 100%;
        min-height: 88px;
        border-radius: 10px;
        border: 1px solid rgba(134, 150, 160, 0.3);
        background: #202c33;
        color: #e9edef;
        padding: 10px 12px;
        font-size: 13px;
        resize: vertical;
        box-sizing: border-box;
      }
      .ztt-wa-textarea:focus {
        outline: none;
        border-color: #00a884;
      }
      .ztt-wa-input {
        width: 100%;
        border-radius: 8px;
        border: 1px solid rgba(134, 150, 160, 0.3);
        background: #202c33;
        color: #e9edef;
        padding: 8px 10px;
        font-size: 12.5px;
        box-sizing: border-box;
      }
      #zentry-wa-toast {
        position: fixed;
        bottom: 78px;
        right: 24px;
        background: linear-gradient(135deg, #064e3b, #0f172a);
        border: 1px solid #10b981;
        color: #ecfdf5;
        padding: 10px 16px;
        border-radius: 12px;
        font-size: 12.5px;
        font-weight: 600;
        z-index: 99999;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
        transition: opacity 0.25s ease;
      }
    `;
    document.head.appendChild(style);
  }

  function showOverlayToast(text, durationMs = 4200) {
    let toast = document.getElementById('zentry-wa-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'zentry-wa-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.opacity = '1';
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      if (toast) toast.style.opacity = '0';
    }, durationMs);
  }

  function applyChatListFilter(filterId) {
    activeTopFilter = filterId;
    const topbar = document.getElementById('zentry-wa-topbar');
    if (topbar) {
      topbar.querySelectorAll('.ztt-wa-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-filter') === filterId);
      });
    }

    const rows = document.querySelectorAll('#pane-side [role="listitem"], #pane-side [role="row"]');
    rows.forEach(row => {
      const text = (row.innerText || '').toLowerCase();
      const hasUnreadBadge = Boolean(
        row.querySelector('[aria-label*="no leído"], [aria-label*="unread"], span[data-icon="unread-count"]')
      );

      let visible = true;
      if (filterId === 'no-leidos') {
        visible = hasUnreadBadge;
      } else if (filterId === 'necesita-atencion') {
        visible = hasUnreadBadge || text.includes('?') || text.includes('precio') || text.includes('info');
      } else if (filterId === 'resolver-despues') {
        visible = !hasUnreadBadge;
      }
      row.style.display = visible ? '' : 'none';
    });
  }

  function injectTopFilterBar() {
    if (document.getElementById('zentry-wa-topbar')) return;
    injectOverlayStyles();

    const bar = document.createElement('div');
    bar.id = 'zentry-wa-topbar';
    bar.innerHTML = `
      <div class="ztt-wa-tabs">
        <span class="ztt-wa-brand" title="Conectado a QZ-Hub & Zentry CRM sin marcas de agua">
          🟢 Tick Tool WS v1.3
        </span>
        <button type="button" class="ztt-wa-tab active" data-filter="todos">Todos</button>
        <button type="button" class="ztt-wa-tab" data-filter="bandeja">Bandeja De Entrada</button>
        <button type="button" class="ztt-wa-tab" data-filter="resolver-despues">Resolver Después</button>
        <button type="button" class="ztt-wa-tab" data-filter="necesita-atencion">Necesita Atención</button>
        <button type="button" class="ztt-wa-tab" data-filter="no-leidos">No Leídos</button>
      </div>
      <div class="ztt-wa-actions">
        <span id="ztt-wa-countdown-pill" style="display:none;font-size:11.5px;font-weight:700;color:#fde68a;background:rgba(245,158,11,0.16);border:1px solid rgba(245,158,11,0.4);padding:3px 9px;border-radius:999px;"></span>
        <button type="button" class="ztt-wa-action-btn primary" id="ztt-wa-open-scheduler-top">
          👤 Envío Individual / Programar
        </button>
        <button type="button" class="ztt-wa-action-btn" id="ztt-wa-open-qzhub" title="Abrir panel de campañas en QZ-Hub">
          🚀 QZ-Hub
        </button>
      </div>
    `;

    document.body.appendChild(bar);
    document.body.classList.add('zentry-wa-has-topbar');

    bar.querySelectorAll('.ztt-wa-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.getAttribute('data-filter') || 'todos';
        applyChatListFilter(f);
      });
    });

    const topSchedBtn = bar.querySelector('#ztt-wa-open-scheduler-top');
    if (topSchedBtn) {
      topSchedBtn.addEventListener('click', () => openInChatSchedulerModal());
    }

    const openHubBtn = bar.querySelector('#ztt-wa-open-qzhub');
    if (openHubBtn) {
      openHubBtn.addEventListener('click', () => {
        window.open('https://qzhub.web.app/#prospeccion', '_blank');
      });
    }
  }

  function injectComposerScheduleButton() {
    const footer = document.querySelector('#main footer');
    if (!footer) return;
    if (document.getElementById('zentry-wa-schedule-btn')) return;

    const composer = findActiveComposer();
    if (!composer) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'zentry-wa-schedule-btn';
    btn.title = 'Enviar o programar mensaje individual con Agenda de WhatsApp y Adjuntos (Zentry Tick Tool · Sin marca de agua)';
    btn.innerHTML = `<span>⏰✨</span><span style="font-size:11px;">Programar</span>`;

    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openInChatSchedulerModal();
    });

    const targetRow = composer.closest('div._ak1r') || composer.parentElement?.parentElement || footer;
    if (targetRow && targetRow.parentElement) {
      targetRow.parentElement.insertBefore(btn, targetRow.nextSibling);
    } else {
      footer.appendChild(btn);
    }
  }

  // Modal superpuesto en WhatsApp Web con Selector de Agenda de Contactos + Adjuntos + Envío Inmediato o Programado
  function openInChatSchedulerModal() {
    injectOverlayStyles();
    const existing = document.getElementById('zentry-wa-modal-backdrop');
    if (existing) existing.remove();

    const contacts = scrapeWhatsAppAgendaContacts();
    const activeChatName = extractActiveChatHeaderName() || '';
    const activePhone = extractActiveChatPhone();
    const composer = findActiveComposer();
    const currentDraft = composer ? (composer.innerText || '').trim() : '';

    const defaultTargetName = activeChatName || (contacts[0] ? contacts[0].name : 'Contacto');
    const defaultMsg =
      currentDraft ||
      `Hola ${defaultTargetName.split(' ')[0] || ''} 👋, te escribo desde Zentry para confirmar tu información. ¿Cómo estás?`;

    let modalAttachments = [];

    const backdrop = document.createElement('div');
    backdrop.id = 'zentry-wa-modal-backdrop';
    backdrop.innerHTML = `
      <div class="ztt-wa-modal">
        <div class="ztt-wa-modal-header">
          <div class="ztt-wa-modal-title">
            <span>👤 Envío Individual & Agenda WhatsApp</span>
            <span style="font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(16,185,129,0.2);color:#34d399;">Auto-Send + Adjuntos</span>
          </div>
          <button type="button" class="ztt-wa-modal-close" id="ztt-modal-close">✕</button>
        </div>

        <label style="display:block;font-size:11.5px;font-weight:700;color:#cbd5e1;margin-bottom:5px;">
          1. Selecciona un contacto de tu Agenda de WhatsApp Web o escribe su nombre/número:
        </label>
        <div style="display:flex;gap:6px;margin-bottom:10px;">
          <input
            type="text"
            id="ztt-contact-search-input"
            class="ztt-wa-input"
            list="ztt-wa-contacts-datalist"
            value="${activeChatName || activePhone || ''}"
            placeholder="🔍 Buscar contacto en tu agenda (ej. Yixy Linares, Karen, +51989...)"
          />
          <datalist id="ztt-wa-contacts-datalist">
            ${contacts
              .map(
                c =>
                  `<option value="${c.name.replace(/"/g, '&quot;')}">${
                    c.phone ? `+${c.phone}` : 'Agenda WhatsApp'
                  }</option>`
              )
              .join('')}
          </datalist>
        </div>

        <label style="display:block;font-size:11.5px;font-weight:700;color:#cbd5e1;margin-bottom:5px;">
          2. ¿Cuándo deseas que se envíe automáticamente?
        </label>
        <div class="ztt-wa-chip-row" id="ztt-delay-chips">
          <button type="button" class="ztt-wa-delay-chip active" data-delay-sec="0">⚡ Enviar Ahora Mismo (0s)</button>
          <button type="button" class="ztt-wa-delay-chip" data-delay-sec="10">⏱️ Prueba en 10 seg</button>
          <button type="button" class="ztt-wa-delay-chip" data-delay-sec="60">⏱️ En 1 min</button>
          <button type="button" class="ztt-wa-delay-chip" data-delay-sec="300">⏱️ En 5 min</button>
          <button type="button" class="ztt-wa-delay-chip" data-delay-sec="custom">📅 Fecha/Hora exacta</button>
        </div>

        <div id="ztt-custom-datetime-wrap" style="display:none;margin-bottom:12px;">
          <input type="datetime-local" class="ztt-wa-input" id="ztt-custom-datetime" />
        </div>

        <label style="display:block;font-size:11.5px;font-weight:700;color:#cbd5e1;margin-bottom:6px;">
          3. Mensaje a enviar (Limpio · Sin marca de agua):
        </label>
        <textarea class="ztt-wa-textarea" id="ztt-modal-message">${defaultMsg}</textarea>

        <div style="margin-top:10px;padding:9px 11px;border-radius:10px;border:1px dashed rgba(56,189,248,0.45);background:rgba(15,23,42,0.65);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:11.5px;font-weight:700;color:#7dd3fc;">📎 Adjuntar Archivos (Imágenes, PDF, Brochure, Video)</span>
            <label style="cursor:pointer;padding:4px 10px;border-radius:7px;background:rgba(14,165,233,0.2);border:1px solid rgba(56,189,248,0.45);color:#bae6fd;font-size:11px;font-weight:700;">
              + Seleccionar Archivo
              <input type="file" id="ztt-modal-files" multiple accept="image/*,application/pdf,video/*,.doc,.docx,.xls,.xlsx" style="display:none;" />
            </label>
          </div>
          <div id="ztt-modal-attachments-list" style="margin-top:6px;font-size:11px;color:#94a3b8;">
            Sin archivos adjuntos.
          </div>
        </div>

        <div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);font-size:11.5px;color:#a7f3d0;">
          💡 <strong>Agenda conectada (${contacts.length} chats detectados):</strong> Puedes elegir cualquier contacto de tu WhatsApp Web. La extensión buscará su chat, adjuntará los archivos y presionará Enviar automáticamente.
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <button type="button" class="ztt-wa-action-btn" id="ztt-modal-cancel">Cancelar</button>
          <button type="button" class="ztt-wa-action-btn primary" id="ztt-modal-confirm" style="padding:7px 14px;font-size:12.5px;">
            🚀 Ejecutar Envío Automático
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const fileInput = backdrop.querySelector('#ztt-modal-files');
    const attListEl = backdrop.querySelector('#ztt-modal-attachments-list');
    const renderAttList = () => {
      if (!attListEl) return;
      if (modalAttachments.length === 0) {
        attListEl.innerHTML = 'Sin archivos adjuntos.';
        return;
      }
      attListEl.innerHTML = modalAttachments
        .map(
          (a, idx) =>
            `<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px;margin:2px 4px 2px 0;border-radius:6px;background:rgba(30,41,59,0.9);border:1px solid rgba(56,189,248,0.35);color:#e2e8f0;">
              📎 ${a.name} <button type="button" data-rm-att="${idx}" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-weight:700;">✕</button>
            </span>`
        )
        .join('');
      attListEl.querySelectorAll('[data-rm-att]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-rm-att'));
          modalAttachments.splice(i, 1);
          renderAttList();
        });
      });
    };

    if (fileInput) {
      fileInput.addEventListener('change', e => {
        const files = Array.from(e.target.files || []);
        files.forEach(file => {
          const item = {
            name: file.name,
            type: file.type || 'application/octet-stream',
            size: file.size,
            file, // Objeto File nativo disponible al instante sin esperar FileReader
            dataUrl: ''
          };
          modalAttachments.push(item);
          renderAttList();

          // Para archivos <= 12MB generamos también dataUrl por si el envío ocurre desde otra pestaña
          if (file.size <= 12 * 1024 * 1024) {
            const reader = new FileReader();
            reader.onload = () => {
              item.dataUrl = String(reader.result || '');
            };
            reader.readAsDataURL(file);
          }
        });
        e.target.value = '';
      });
    }

    let selectedDelaySec = 0;
    const chips = backdrop.querySelectorAll('.ztt-wa-delay-chip');
    const customWrap = backdrop.querySelector('#ztt-custom-datetime-wrap');
    const customInput = backdrop.querySelector('#ztt-custom-datetime');

    if (customInput) {
      const in15m = new Date(Date.now() + 15 * 60000);
      customInput.value = new Date(in15m.getTime() - in15m.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
    }

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const val = chip.getAttribute('data-delay-sec');
        if (val === 'custom') {
          selectedDelaySec = 'custom';
          if (customWrap) customWrap.style.display = 'block';
        } else {
          selectedDelaySec = Number(val) || 0;
          if (customWrap) customWrap.style.display = 'none';
        }
      });
    });

    const closeModal = () => backdrop.remove();
    backdrop.querySelector('#ztt-modal-close')?.addEventListener('click', closeModal);
    backdrop.querySelector('#ztt-modal-cancel')?.addEventListener('click', closeModal);

    backdrop.querySelector('#ztt-modal-confirm')?.addEventListener('click', () => {
      const targetQuery = (backdrop.querySelector('#ztt-contact-search-input')?.value || '').trim();
      const rawText = backdrop.querySelector('#ztt-modal-message')?.value || '';
      const cleanText = sanitizeWatermarkText(rawText);
      if (!cleanText && modalAttachments.length === 0) {
        showOverlayToast('⚠️ Escribe un mensaje o adjunta un archivo antes de enviar.');
        return;
      }

      let delayMs = 0;
      if (selectedDelaySec === 'custom') {
        const dtVal = customInput?.value;
        const targetMs = dtVal ? new Date(dtVal).getTime() : Date.now() + 60000;
        delayMs = Math.max(0, targetMs - Date.now());
      } else {
        delayMs = Number(selectedDelaySec) * 1000;
      }

      const matchedContact = contacts.find(
        c => c.name.toLowerCase() === targetQuery.toLowerCase() || (c.phone && c.phone === targetQuery.replace(/\D/g, ''))
      );
      const targetName = matchedContact ? matchedContact.name : targetQuery || activeChatName || 'Chat Activo';
      const targetPhone = matchedContact?.phone || (targetQuery.replace(/\D/g, '').length >= 9 ? targetQuery.replace(/\D/g, '') : activePhone);

      closeModal();
      scheduleInChatCountdownAndSend(cleanText, delayMs, targetName, targetPhone, modalAttachments);
    });
  }

  function scheduleInChatCountdownAndSend(cleanText, delayMs, chatName, phone, attachments = []) {
    const outboxId = `inchat_${Date.now()}`;
    const targetTime = Date.now() + Math.max(0, delayMs);
    const isImmediate = delayMs <= 500;

    // Registrar SIEMPRE en la cola de la extensión y en Firestore (incluso si es envío inmediato 0s)
    // Enviar metadatos ligeros por IPC para que videos grandes de >15MB nunca bloqueen chrome.runtime.sendMessage
    const ipcAttachments = (Array.isArray(attachments) ? attachments : []).map(a => ({
      name: a.name || 'adjunto',
      type: a.type || 'application/octet-stream',
      size: a.size || 0,
      dataUrl: !isImmediate && a.dataUrl && a.dataUrl.length < 4 * 1024 * 1024 ? a.dataUrl : ''
    }));

    safeRuntimeSendMessage({
      type: 'TICKTOOL_SCHEDULE_INCHAT_MESSAGE',
      id: outboxId,
      phone: phone || '',
      leadName: chatName || 'Chat Activo',
      message: cleanText,
      attachments: ipcAttachments,
      scheduledFor: targetTime,
      dispatchedDirectly: isImmediate
    });

    const executeNow = () => {
      completedOutboxIds.add(outboxId);
      const notifyDone = () => {
        safeRuntimeSendMessage({ type: 'TICKTOOL_INFLIGHT_COMPLETED', outboxId });
      };

      const currentActiveHeader = extractActiveChatHeaderName();
      if (
        findActiveComposer() &&
        (!chatName || currentActiveHeader.toLowerCase() === chatName.toLowerCase())
      ) {
        typeAndSendInActiveChat(cleanText, attachments, () => notifyDone());
      } else if (chatName && !phone) {
        searchAndOpenContactByNameAndSend(chatName, cleanText, outboxId, attachments, () => notifyDone());
      } else if (phone) {
        searchAndOpenContactByNameAndSend(chatName || phone, cleanText, outboxId, attachments, ok => {
          if (!ok) {
            const tempLink = document.createElement('a');
            const isInChatCaptionless = !String(cleanText || '').trim();
            tempLink.href = isInChatCaptionless
              ? `https://web.whatsapp.com/send?phone=${encodeURIComponent(phone)}`
              : `https://web.whatsapp.com/send?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(cleanText)}`;
            tempLink.style.display = 'none';
            document.body.appendChild(tempLink);
            tempLink.click();
            document.body.removeChild(tempLink);
            waitForSendButtonAndDispatch(outboxId, cleanText, attachments, phone, chatName, 28000, isInChatCaptionless);
          } else {
            notifyDone();
          }
        });
      } else if (findActiveComposer()) {
        typeAndSendInActiveChat(cleanText, attachments, () => notifyDone());
      }
    };

    if (isImmediate) {
      executeNow();
      return;
    }

    const pill = document.getElementById('ztt-wa-countdown-pill');

    showOverlayToast(
      `⏰ Mensaje programado para "${chatName}" en ${Math.round(delayMs / 1000)} seg.`
    );

    const timerId = setInterval(() => {
      if (!isExtensionContextValid()) {
        clearInterval(timerId);
        return;
      }
      const remainingSec = Math.max(0, Math.ceil((targetTime - Date.now()) / 1000));
      if (pill) {
        pill.style.display = 'inline-flex';
        pill.textContent = `⏳ Enviando a ${chatName.slice(0, 16)} en ${remainingSec}s...`;
      }

      if (remainingSec <= 0) {
        clearInterval(timerId);
        if (pill) {
          pill.textContent = '🚀 ¡Enviando ahora!';
          setTimeout(() => {
            pill.style.display = 'none';
          }, 3000);
        }
        executeNow();
      }
    }, 500);

    localScheduledTimers.push(timerId);
  }

  function ensureWhatsAppOverlayMounted() {
    if (!isExtensionContextValid()) {
      if (typeof window.__zentryTickToolCleanup === 'function') {
        window.__zentryTickToolCleanup();
      }
      return;
    }
    injectTopFilterBar();
    injectComposerScheduleButton();
  }

  ensureWhatsAppOverlayMounted();
  scheduleCaptureActiveChatSnapshot();
  const overlayIntervalId = setInterval(ensureWhatsAppOverlayMounted, 1800);

  const observer = new MutationObserver(mutations => {
    if (!isExtensionContextValid()) {
      observer.disconnect();
      return;
    }
    let hasAddedNodes = false;
    let hasMainMutation = false;
    for (const m of mutations) {
      if (m.addedNodes && m.addedNodes.length > 0) {
        hasAddedNodes = true;
      }
      const targetEl = m.target && m.target.nodeType === 1 ? m.target : m.target?.parentElement;
      if (targetEl && (targetEl.id === 'main' || targetEl.closest?.('#main'))) {
        hasMainMutation = true;
      } else if (m.addedNodes) {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && (n.id === 'main' || n.querySelector?.('#main'))) {
            hasMainMutation = true;
            break;
          }
        }
      }
    }
    if (hasAddedNodes) {
      inspectInboundMessages();
      injectComposerScheduleButton();
    }
    if (hasMainMutation) {
      scheduleCaptureActiveChatSnapshot();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // Registrar limpiador global de esta instancia para que si la extensión se recarga en caliente,
  // se detengan todos los timers/observers antiguos sin lanzar 'Extension context invalidated'.
  window.__zentryTickToolCleanup = () => {
    try {
      window.removeEventListener('message', waIdentityReportListener);
      clearInterval(heartbeatIntervalId);
      clearInterval(overlayIntervalId);
      if (chatSnapshotDebounceTimer) clearTimeout(chatSnapshotDebounceTimer);
      if (activeDispatchInterval) clearInterval(activeDispatchInterval);
      localScheduledTimers.forEach(t => clearInterval(t));
      localScheduledTimers = [];
      observer.disconnect();
    } catch (_) {}
  };
})();

