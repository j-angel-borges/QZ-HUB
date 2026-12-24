/**
 * Zentry Tick Tool — WhatsApp Web Campaign Dispatcher (Manifest V3)
 * Service Worker (background.js) — v1.2.0
 *
 * Responsabilidades:
 * 1. Sincronizar la cola `whatsapp_outbox` y `whatsapp_campaigns` desde Firestore (zentryos / quarz-group)
 *    o recibir órdenes directas desde QZ-Hub (`qz-hub-app.web.app`, `quarz-group.web.app`, `hub.quarz.online`) y Zentry CRM.
 * 2. Despachar el PRIMER mensaje de una campaña nueva o envío individual de inmediato (2 seg),
 *    y aplicar el Jitter Anti-Baneo (45s a 110s) a partir del 2do contacto en adelante.
 * 3. Sincronizar la Agenda de Contactos / Chats de WhatsApp Web (`waContacts`) extraída por `content.js`
 *    para que QZ-Hub permita buscar cualquier contacto del WhatsApp y hacer envíos individuales.
 * 4. Garantizar CERO marcas de agua en cada mensaje despachado.
 * 5. Detectar respuestas entrantes (Inbound) desde `content.js`, marcar el prospecto como `replied`
 *    en Firestore y abortar (`cancelled`) cualquier follow-up pendiente para ese número.
 */

const FIRESTORE_PROJECTS = ['zentryos'];
const DEFAULT_DAILY_LIMIT = 100;
const ALARM_POLL_OUTBOX = 'zentry_ticktool_poll_outbox';
const ALARM_NEXT_DISPATCH = 'zentry_ticktool_next_dispatch';
// Horarios fijos diarios de comprobación en Firestore (hora local): 10am, 11am, 2pm, 4pm, 6pm, 11pm
const SCHEDULED_POLL_HOURS = [10, 11, 14, 16, 18, 23];

function getNextScheduledPollTimeMs(nowMs = Date.now()) {
  const now = new Date(nowMs);
  for (const hour of SCHEDULED_POLL_HOURS) {
    const candidate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hour,
      0,
      0,
      0
    );
    if (candidate.getTime() > nowMs + 5000) {
      return candidate.getTime();
    }
  }
  const tomorrowFirst = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    SCHEDULED_POLL_HOURS[0],
    0,
    0,
    0
  );
  return tomorrowFirst.getTime();
}

async function scheduleNextFixedPollAlarm() {
  const nextWhen = getNextScheduledPollTimeMs();
  await chrome.alarms.clear(ALARM_POLL_OUTBOX);
  await chrome.alarms.create(ALARM_POLL_OUTBOX, { when: nextWhen });
  return nextWhen;
}

// ─── Blindaje Dual Multi-Navegador (Criterio 1: Navegador + Criterio 2: Número) ──
const AUTHORIZED_SENDER_ACCOUNTS = [
  {
    id: 'zentry-chrome-corp',
    label: 'Corporativo Zentry',
    phone: '51933709385',
    phone9: '933709385',
    phoneDisplay: '+51 933 709 385',
    browser: 'chrome',
    browserLabel: 'Google Chrome'
  },
  {
    id: 'zentry-edge-alt',
    label: 'WhatsApp Alterno Zentry',
    phone: '51934093702',
    phone9: '934093702',
    phoneDisplay: '+51 934 093 702',
    browser: 'edge',
    browserLabel: 'Microsoft Edge'
  }
];

function detectBrowserEnvironment() {
  try {
    const brands = Array.isArray(self.navigator?.userAgentData?.brands)
      ? self.navigator.userAgentData.brands
      : [];
    const ua = String(self.navigator?.userAgent || '');

    const isEdge =
      brands.some(b => /edge/i.test(String(b?.brand || ''))) ||
      /\bEdg(?:A|iOS)?\//i.test(ua);
    if (isEdge) {
      return { browser: 'edge', label: 'Microsoft Edge' };
    }

    const isChrome =
      brands.some(b => /google chrome|chromium/i.test(String(b?.brand || ''))) ||
      (/\bChrome\//i.test(ua) && !/\bOPR\/|\bOpera\//i.test(ua));
    if (isChrome) {
      return { browser: 'chrome', label: 'Google Chrome' };
    }
  } catch (_) {}
  return { browser: 'other', label: 'Navegador Desconocido' };
}

function getExpectedAccountForBrowser(browserType) {
  const norm = String(browserType || '').toLowerCase();
  return AUTHORIZED_SENDER_ACCOUNTS.find(a => a.browser === norm) || null;
}

function getSenderAccountByPhoneOrId(senderAccountId, senderPhone, senderBrowser) {
  if (senderAccountId) {
    const byId = AUTHORIZED_SENDER_ACCOUNTS.find(a => a.id === senderAccountId);
    if (byId) return byId;
  }
  const cleanDigits = String(senderPhone || '').replace(/\D/g, '');
  if (cleanDigits) {
    const byPhone = AUTHORIZED_SENDER_ACCOUNTS.find(
      a => cleanDigits === a.phone || cleanDigits === a.phone9 || cleanDigits.endsWith(a.phone9)
    );
    if (byPhone) return byPhone;
    // Escalabilidad Multi-Account (3+ números): construir descriptor dinámico desde senderPhone/senderAccountId
    const phone9 = cleanDigits.length >= 9 ? cleanDigits.slice(-9) : cleanDigits;
    const normPhone = cleanDigits.length === 9 && cleanDigits.startsWith('9') ? `51${cleanDigits}` : cleanDigits;
    const normBrowser = String(senderBrowser || '').toLowerCase();
    return {
      id: senderAccountId || `zentry-dyn-${phone9}`,
      label: `Cuenta Zentry ${formatPeruPhoneDisplay(normPhone)}`,
      phone: normPhone,
      phone9,
      phoneDisplay: formatPeruPhoneDisplay(normPhone),
      browser: normBrowser === 'edge' ? 'edge' : normBrowser === 'chrome' ? 'chrome' : 'any',
      browserLabel: normBrowser === 'edge' ? 'Microsoft Edge' : normBrowser === 'chrome' ? 'Google Chrome' : 'Navegador Dinámico'
    };
  }
  if (senderBrowser) {
    const byBrowser = getExpectedAccountForBrowser(senderBrowser);
    if (byBrowser) return byBrowser;
  }
  // GUARDARRAÍL ESTRICTO (FAIL-CLOSED): Nunca asumir Chrome por defecto si falta cuenta/navegador explícito
  return null;
}

function resolveItemSenderAccount(item) {
  if (!item) return null;
  return getSenderAccountByPhoneOrId(
    item.senderAccountId,
    item.senderPhone,
    item.senderBrowser
  );
}

function formatPeruPhoneDisplay(rawDigits) {
  const digits = String(rawDigits || '').replace(/\D/g, '');
  if (!digits) return '';
  const nine = digits.length >= 9 ? digits.slice(-9) : digits;
  if (/^9\d{8}$/.test(nine)) {
    return `+51 ${nine.slice(0, 3)} ${nine.slice(3, 6)} ${nine.slice(6)}`;
  }
  return `+${digits}`;
}

function isItemEligibleForThisBrowser(item, state = null) {
  const env = detectBrowserEnvironment();
  const itemSender = resolveItemSenderAccount(item);
  // Fail-closed: si el ítem no tiene cuenta/navegador explícito válido, bloquear envío en cualquier navegador
  if (!itemSender) return false;
  // Si hay número esperado dinámico sincronizado desde Zentry Web (soporte 3+ números), validar por número
  const expectedDynPhone = String(state?.expectedSenderPhone || '').replace(/\D/g, '');
  if (expectedDynPhone && itemSender.phone9) {
    return expectedDynPhone.endsWith(itemSender.phone9);
  }
  if (itemSender.browser === 'any') {
    const sessPhone = String(state?.sessionPhone || '').replace(/\D/g, '');
    return Boolean(sessPhone && itemSender.phone9 && sessPhone.endsWith(itemSender.phone9));
  }
  if (env.browser !== 'chrome' && env.browser !== 'edge') return false;
  return itemSender.browser === env.browser;
}

function computeAccountVerification(rawState) {
  const env = detectBrowserEnvironment();
  const dynPhone = String(rawState?.expectedSenderPhone || '').replace(/\D/g, '');
  const dynAccount = dynPhone
    ? {
        id: String(rawState?.expectedSenderAccountId || `zentry-dyn-${dynPhone.slice(-9)}`),
        label: String(rawState?.expectedSenderLabel || `Cuenta Zentry ${formatPeruPhoneDisplay(dynPhone)}`),
        phone: dynPhone.length === 9 && dynPhone.startsWith('9') ? `51${dynPhone}` : dynPhone,
        phone9: dynPhone.length >= 9 ? dynPhone.slice(-9) : dynPhone,
        phoneDisplay: formatPeruPhoneDisplay(dynPhone),
        browser: env.browser,
        browserLabel: env.label
      }
    : null;
  const expected = dynAccount || getExpectedAccountForBrowser(env.browser);
  const sessionPhone = String(rawState?.sessionPhone || '').replace(/\D/g, '');
  const sessionPhoneDisplay = formatPeruPhoneDisplay(sessionPhone);
  const waConnected = Boolean(rawState?.waConnected);

  if (!expected) {
    return {
      browserType: env.browser,
      browserLabel: env.label,
      expectedAccountId: '',
      expectedPhone: '',
      expectedPhoneDisplay: '',
      expectedLabel: '',
      sessionPhone,
      sessionPhoneDisplay,
      sessionWidRaw: rawState?.sessionWidRaw || '',
      sessionIsLid: Boolean(rawState?.sessionIsLid),
      accountVerified: false,
      verificationStatus: 'unsupported_browser',
      verificationReason: `Navegador no autorizado (${env.label}). Usa Google Chrome o Microsoft Edge.`
    };
  }

  if (!waConnected) {
    return {
      browserType: env.browser,
      browserLabel: env.label,
      expectedAccountId: expected.id,
      expectedPhone: expected.phone,
      expectedPhoneDisplay: expected.phoneDisplay,
      expectedLabel: expected.label,
      sessionPhone: '',
      sessionPhoneDisplay: '',
      sessionWidRaw: '',
      sessionIsLid: false,
      accountVerified: false,
      verificationStatus: 'disconnected',
      verificationReason: `Abre WhatsApp Web en ${env.label} con ${expected.phoneDisplay}.`
    };
  }

  if (!sessionPhone) {
    return {
      browserType: env.browser,
      browserLabel: env.label,
      expectedAccountId: expected.id,
      expectedPhone: expected.phone,
      expectedPhoneDisplay: expected.phoneDisplay,
      expectedLabel: expected.label,
      sessionPhone: '',
      sessionPhoneDisplay: '',
      sessionWidRaw: rawState?.sessionWidRaw || '',
      sessionIsLid: Boolean(rawState?.sessionIsLid),
      accountVerified: false,
      verificationStatus: 'unidentified',
      verificationReason: `Esperando identificar cuenta WhatsApp Web (${expected.phoneDisplay}) en ${env.label}.`
    };
  }

  if (!sessionPhone.endsWith(expected.phone9)) {
    return {
      browserType: env.browser,
      browserLabel: env.label,
      expectedAccountId: expected.id,
      expectedPhone: expected.phone,
      expectedPhoneDisplay: expected.phoneDisplay,
      expectedLabel: expected.label,
      sessionPhone,
      sessionPhoneDisplay,
      sessionWidRaw: rawState?.sessionWidRaw || '',
      sessionIsLid: Boolean(rawState?.sessionIsLid),
      accountVerified: false,
      verificationStatus: 'mismatch',
      verificationReason: `BLOQUEO ANTI-CRUCE: En ${env.label} se esperaba ${expected.phoneDisplay}, pero está abierto ${sessionPhoneDisplay}.`
    };
  }

  return {
    browserType: env.browser,
    browserLabel: env.label,
    expectedAccountId: expected.id,
    expectedPhone: expected.phone,
    expectedPhoneDisplay: expected.phoneDisplay,
    expectedLabel: expected.label,
    sessionPhone,
    sessionPhoneDisplay,
    sessionWidRaw: rawState?.sessionWidRaw || '',
    sessionIsLid: Boolean(rawState?.sessionIsLid),
    accountVerified: true,
    verificationStatus: 'verified',
    verificationReason: `Verificado: ${env.label} ↔ ${expected.phoneDisplay}`
  };
}

function evaluateItemAccountGate(item, state) {
  const verification = computeAccountVerification(state);
  const itemSender = resolveItemSenderAccount(item);

  // Guardarraíl Fail-Closed: bloquear si el mensaje no trae cuenta/navegador emisor explícito
  if (!itemSender) {
    return {
      eligibleForThisBrowser: false,
      allowed: false,
      reason: 'MISSING_SENDER_ASSIGNMENT',
      detail: 'BLOQUEO ANTI-CRUCE: El mensaje no tiene cuenta/navegador emisor asignado explícitamente.',
      itemSender: null,
      verification
    };
  }

  // Criterio 1: Navegador (solo restringir si el ítem exige un navegador fijo y no hay match dinámico por número)
  if (itemSender.browser !== 'any' && verification.browserType !== itemSender.browser) {
    return {
      eligibleForThisBrowser: false,
      allowed: false,
      reason: 'OTHER_BROWSER_TARGET',
      detail: `Ítem asignado a ${itemSender.browserLabel} (${itemSender.phoneDisplay}); este navegador es ${verification.browserLabel}.`,
      itemSender,
      verification
    };
  }

  // Verificar coherencia navegador ↔ número asignado
  if (!verification.expectedPhone || !verification.expectedPhone.endsWith(itemSender.phone9)) {
    return {
      eligibleForThisBrowser: true,
      allowed: false,
      reason: 'BROWSER_ACCOUNT_CONFIG_MISMATCH',
      detail: `Configuración cruzada: ${verification.browserLabel} no corresponde a ${itemSender.phoneDisplay}.`,
      itemSender,
      verification
    };
  }

  // Criterio 2: WhatsApp Web conectado y cuenta identificada + coincidente
  if (!state?.waConnected) {
    return {
      eligibleForThisBrowser: true,
      allowed: false,
      reason: 'WA_NOT_CONNECTED',
      detail: `Abre WhatsApp Web en ${verification.browserLabel} con la cuenta ${itemSender.phoneDisplay}.`,
      itemSender,
      verification
    };
  }

  if (!verification.sessionPhone) {
    return {
      eligibleForThisBrowser: true,
      allowed: false,
      reason: 'WA_ACCOUNT_UNIDENTIFIED',
      detail: `Aún no se pudo confirmar el número de WhatsApp Web en ${verification.browserLabel}. Esperando verificación de ${itemSender.phoneDisplay}.`,
      itemSender,
      verification
    };
  }

  if (!verification.sessionPhone.endsWith(itemSender.phone9)) {
    return {
      eligibleForThisBrowser: true,
      allowed: false,
      reason: 'ACCOUNT_PHONE_MISMATCH',
      detail: `BLOQUEO ANTI-CRUCE: Se esperaba ${itemSender.phoneDisplay} en ${verification.browserLabel}, pero está conectado ${verification.sessionPhoneDisplay}.`,
      itemSender,
      verification
    };
  }

  return {
    eligibleForThisBrowser: true,
    allowed: true,
    reason: 'VERIFIED',
    detail: `Aprobado: ${verification.browserLabel} + ${itemSender.phoneDisplay}`,
    itemSender,
    verification
  };
}

// Identifica si un ítem es un envío directo/manual o prueba 1-a-1 (no penalizado por límite masivo)
function isDirectOrManualItem(item) {
  if (!item) return false;
  const tab = String(item.sheetTab || item.origin || '').toLowerCase();
  const cName = String(item.campaignName || '').toLowerCase();
  const cId = String(item.campaignId || '').toLowerCase();
  return (
    tab.includes('directo') ||
    tab.includes('manual') ||
    tab.includes('overlay') ||
    cId.startsWith('inchat_') ||
    cId.startsWith('indiv-') ||
    cName.includes('individual') ||
    cName.includes('directo') ||
    cName.includes('prueba')
  );
}

// ─── Función Crítica de Jitter Obligatorio (45s a 110s) ──────────────────────
function computeMandatoryJitterDelay(minSec = 45, maxSec = 110) {
  const jitterDelay = Math.floor(Math.random() * (110000 - 45000 + 1)) + 45000; // Entre 45s y 110s
  if (minSec === 45 && maxSec === 110) {
    return jitterDelay;
  }
  const customMin = Math.max(10000, minSec * 1000);
  const customMax = Math.max(customMin + 5000, maxSec * 1000);
  return Math.floor(Math.random() * (customMax - customMin + 1)) + customMin;
}

// Sanitizador estricto anti-marca de agua
function stripAnyWatermark(text) {
  if (!text) return '';
  return String(text)
    .replace(/Powered by blueticks\.co/gi, '')
    .replace(/Sent via Blueticks/gi, '')
    .trim();
}

function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

// Normaliza cualquier fecha (`number` ms o `string` ISO) a milisegundos epoch
function parseScheduledTimeMs(val) {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  const asNum = Number(val);
  if (!Number.isNaN(asNum) && asNum > 1000000000000) return asNum;
  const parsed = Date.parse(String(val));
  return Number.isNaN(parsed) ? 0 : parsed;
}

// ─── Estado Inicial en chrome.storage.local ──────────────────────────────────
async function getDispatcherState() {
  const data = await chrome.storage.local.get([
    'isPaused',
    'waConnected',
    'sessionPhone',
    'sessionWidRaw',
    'sessionIsLid',
    'lastGateBlockReason',
    'activeCampaignName',
    'activeCampaignId',
    'dailyDispatchedCount',
    'dailyDateKey',
    'dailyLimit',
    'outboxQueue',
    'waContacts',
    'lastJitterMs',
    'nextDispatchAt',
    'lastDispatchedPhone',
    'lastDispatchedAt',
    'firestoreProject',
    'expectedSenderPhone',
    'expectedSenderAccountId',
    'expectedSenderLabel'
  ]);

  const today = getTodayDateKey();
  let dailyDispatchedCount = data.dailyDispatchedCount || 0;
  if (data.dailyDateKey !== today) {
    dailyDispatchedCount = 0;
    await chrome.storage.local.set({
      dailyDispatchedCount: 0,
      dailyDateKey: today
    });
  }

  const outboxQueue = Array.isArray(data.outboxQueue) ? data.outboxQueue : [];
  const verification = computeAccountVerification({
    waConnected: Boolean(data.waConnected),
    sessionPhone: data.sessionPhone || '',
    sessionWidRaw: data.sessionWidRaw || '',
    sessionIsLid: Boolean(data.sessionIsLid),
    expectedSenderPhone: data.expectedSenderPhone || '',
    expectedSenderAccountId: data.expectedSenderAccountId || '',
    expectedSenderLabel: data.expectedSenderLabel || ''
  });
  const pendingForThisBrowserCount = outboxQueue.filter(
    i => i && i.status === 'pending' && isItemEligibleForThisBrowser(i, {
      expectedSenderPhone: data.expectedSenderPhone || '',
      sessionPhone: data.sessionPhone || ''
    })
  ).length;

  return {
    isPaused: Boolean(data.isPaused),
    waConnected: Boolean(data.waConnected),
    ...verification,
    expectedSenderPhone: data.expectedSenderPhone || '',
    expectedSenderAccountId: data.expectedSenderAccountId || '',
    expectedSenderLabel: data.expectedSenderLabel || '',
    connectedPhone: verification.sessionPhone,
    lastGateBlockReason: data.lastGateBlockReason || null,
    pendingForThisBrowserCount,
    activeCampaignName: data.activeCampaignName || 'Campaña Expo Maternidad / QZ-Hub',
    activeCampaignId: data.activeCampaignId || '',
    dailyDispatchedCount,
    dailyDateKey: today,
    dailyLimit: Number(data.dailyLimit) || DEFAULT_DAILY_LIMIT,
    outboxQueue,
    waContacts: Array.isArray(data.waContacts) ? data.waContacts : [],
    lastJitterMs: Number(data.lastJitterMs) || 0,
    nextDispatchAt: data.nextDispatchAt || null,
    lastDispatchedPhone: data.lastDispatchedPhone || null,
    lastDispatchedAt: data.lastDispatchedAt || null,
    firestoreProject: data.firestoreProject || 'zentryos'
  };
}

// ─── Helpers de Firestore REST API ───────────────────────────────────────────
function parseFirestoreValue(fieldVal) {
  if (!fieldVal || typeof fieldVal !== 'object') return null;
  if ('stringValue' in fieldVal) return fieldVal.stringValue;
  if ('integerValue' in fieldVal) return Number(fieldVal.integerValue);
  if ('doubleValue' in fieldVal) return Number(fieldVal.doubleValue);
  if ('booleanValue' in fieldVal) return Boolean(fieldVal.booleanValue);
  if ('nullValue' in fieldVal) return null;
  if ('arrayValue' in fieldVal) {
    return (fieldVal.arrayValue.values || []).map(parseFirestoreValue);
  }
  if ('mapValue' in fieldVal) {
    const out = {};
    const fields = fieldVal.mapValue.fields || {};
    for (const k of Object.keys(fields)) {
      out[k] = parseFirestoreValue(fields[k]);
    }
    return out;
  }
  return null;
}

function parseFirestoreDoc(docObj) {
  if (!docObj || !docObj.fields) return null;
  const parsed = {};
  for (const [k, v] of Object.entries(docObj.fields)) {
    parsed[k] = parseFirestoreValue(v);
  }
  if (!parsed.id && docObj.name) {
    const parts = docObj.name.split('/');
    parsed.id = parts[parts.length - 1];
  }
  return parsed;
}

let lastFirestoreSyncError = null;

async function fetchPendingOutboxFromFirestore() {
  const allItems = [];
  const succeededProjects = new Set();
  lastFirestoreSyncError = null;

  for (const projectId of FIRESTORE_PROJECTS) {
    try {
      // Consulta estructurada SOLO para ítems con status == 'pending':
      // 1) Evita el truncamiento de pageSize=200 cuando hay cientos de mensajes históricos enviados/cancelados.
      // 2) Reduce drásticamente las lecturas de cuota en Firebase Spark.
      const runQueryUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`;
      const res = await fetch(runQueryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'whatsapp_outbox' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'status' },
                op: 'EQUAL',
                value: { stringValue: 'pending' }
              }
            },
            limit: 500
          }
        })
      });
      if (!res.ok) {
        lastFirestoreSyncError = `HTTP ${res.status} (${projectId})`;
        console.warn(`[TickTool SW] Firestore runQuery respondió ${res.status} en ${projectId}`);
        continue;
      }
      succeededProjects.add(projectId);
      const rows = await res.json();
      if (!Array.isArray(rows)) continue;

      for (const row of rows) {
        if (!row || !row.document) continue;
        const item = parseFirestoreDoc(row.document);
        if (item && item.id) {
          item._projectId = projectId;
          allItems.push(item);
        }
      }
    } catch (err) {
      console.warn(`[TickTool SW] No se pudo consultar Firestore (${projectId}):`, err);
    }
  }

  // Ordenar por scheduledFor ascendente (numérico o ISO)
  allItems.sort((a, b) => parseScheduledTimeMs(a.scheduledFor) - parseScheduledTimeMs(b.scheduledFor));

  const state = await getDispatcherState();
  const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
  const inFlightId = inFlightDispatch?.outboxId || null;
  // Preservar estado local ('dispatched' / 'cancelled' / 'replied' / 'not_finished') y attachments en base64
  // para que un poll de Firestore jamás revierta un mensaje recién enviado a 'pending'
  const localMap = new Map((state.outboxQueue || []).map(i => [i.id, i]));
  const mergedItems = allItems.map(cloudItem => {
    const local = localMap.get(cloudItem.id);
    if (!local) return cloudItem;
    const cloudUpdatedMs = parseScheduledTimeMs(cloudItem.updatedAt);
    const localCancelledMs = parseScheduledTimeMs(local.cancelledAt);
    const keepLocalCancelled =
      local.status === 'cancelled' &&
      !(cloudItem.status === 'pending' && cloudUpdatedMs > localCancelledMs);
    const finalStatus =
      local.status === 'dispatched' ||
      local.status === 'replied' ||
      local.status === 'not_finished' ||
      keepLocalCancelled
        ? local.status
        : cloudItem.status;
    return {
      ...cloudItem,
      status: finalStatus,
      dispatchedAt: local.dispatchedAt || cloudItem.dispatchedAt || null,
      attachments:
        Array.isArray(local.attachments) && local.attachments.length > 0
          ? local.attachments
          : cloudItem.attachments || []
    };
  });

  // Purga sin zombis: NO resucitar ítems 'pending' eliminados en Firestore (salvo inFlightDispatch activo).
  for (const [id, localItem] of localMap.entries()) {
    if (mergedItems.some(m => m.id === id)) continue;
    if (id === inFlightId) {
      mergedItems.push(localItem);
      continue;
    }
    const isFromOtherProject =
      Boolean(localItem._projectId) && !FIRESTORE_PROJECTS.includes(localItem._projectId);
    const wasDeletedFromCloud =
      (localItem._projectId && succeededProjects.has(localItem._projectId)) ||
      (succeededProjects.size > 0 && !isDirectOrManualItem(localItem));
    if (!isFromOtherProject && !wasDeletedFromCloud && localItem.status !== 'pending') {
      mergedItems.push(localItem);
    }
  }

  const eligiblePendingItems = mergedItems.filter(
    i => i.status === 'pending' && isItemEligibleForThisBrowser(i)
  );
  const pendingCount = eligiblePendingItems.length;
  const firstPending = eligiblePendingItems[0];
  const sanitizedMergedItems = sanitizeQueueAttachmentsForStorage(mergedItems);

  await chrome.storage.local.set({
    outboxQueue: sanitizedMergedItems,
    activeCampaignName: firstPending?.campaignName || 'Sin campaña activa para este navegador',
    activeCampaignId: firstPending?.campaignId || ''
  });

  if (pendingCount > 0 && !state.isPaused) {
    await scheduleNextDispatchIfIdle();
  }

  return sanitizedMergedItems;
}

// ─── Bóveda en Memoria para Adjuntos Pesados + On-Demand Pull (Temporadas) ──
// Evita superar la cuota de 10 MB de chrome.storage.local cuando hay 100-500+ tarjetas únicas (~140 KB c/u)
// o videos pesados, y recupera cada adjunto bajo demanda desde Firestore si el SW MV3 durmió.
const attachmentVaultMemory = new Map();
const MAX_INLINE_STORAGE_ATT_ITEMS = 5;
const MAX_INLINE_STORAGE_TOTAL_BYTES = Math.floor(1.5 * 1024 * 1024); // 1.5 MB acumulados

function stripHeavyAttachmentsForQueue(attachments = [], itemId = '', options = {}) {
  if (!Array.isArray(attachments) || attachments.length === 0) return [];
  const forceMetadataOnly = Boolean(options.forceMetadataOnly);
  const cacheInMemory = options.cacheInMemory !== false;
  const fullWithData = attachments.filter(a => a && typeof a.dataUrl === 'string' && a.dataUrl.length > 20);
  if (fullWithData.length > 0 && itemId && cacheInMemory) {
    attachmentVaultMemory.set(itemId, attachments);
  }
  return attachments
    .map(a => {
      if (!a) return null;
      const rawDataUrl = typeof a.dataUrl === 'string' ? a.dataUrl : '';
      const hasData = rawDataUrl.length > 20;
      const hasCloud = Boolean(a.hasCloudDataUrl || hasData);
      const keepInline =
        !forceMetadataOnly &&
        hasData &&
        rawDataUrl.length < MAX_INLINE_STORAGE_TOTAL_BYTES;
      const meta = {
        id: a.id || `att-${Date.now()}`,
        name: a.name || 'archivo',
        type: a.type || a.mimeType || 'application/octet-stream',
        mimeType: a.mimeType || a.type || 'application/octet-stream',
        size: Number(a.size) || (hasData ? rawDataUrl.length : 0),
        hasCloudDataUrl: hasCloud
      };
      if (keepInline) {
        meta.dataUrl = rawDataUrl;
      }
      return meta;
    })
    .filter(Boolean);
}

function sanitizeQueueAttachmentsForStorage(queue = []) {
  if (!Array.isArray(queue) || queue.length === 0) return [];
  let itemsWithAttachments = 0;
  let totalInlineBytes = 0;

  for (const item of queue) {
    if (!item) continue;
    const atts = Array.isArray(item.attachments) ? item.attachments : [];
    if (atts.length > 0 || item.hasCloudDataUrl) {
      itemsWithAttachments += 1;
      for (const a of atts) {
        if (a && typeof a.dataUrl === 'string') {
          totalInlineBytes += a.dataUrl.length;
        }
      }
    }
  }

  const forceMetadataOnly =
    itemsWithAttachments > MAX_INLINE_STORAGE_ATT_ITEMS ||
    totalInlineBytes > MAX_INLINE_STORAGE_TOTAL_BYTES;

  return queue.map(item => {
    if (!item) return item;
    const atts = Array.isArray(item.attachments) ? item.attachments : [];
    if (atts.length === 0) return item;
    const stripped = stripHeavyAttachmentsForQueue(atts, item.id, { forceMetadataOnly });
    const hasCloud = Boolean(item.hasCloudDataUrl || stripped.some(a => a && a.hasCloudDataUrl));
    return {
      ...item,
      attachments: stripped,
      ...(hasCloud ? { hasCloudDataUrl: true } : {})
    };
  });
}

function getFullAttachmentsForItem(item) {
  if (!item) return [];
  const fromVault = attachmentVaultMemory.get(item.id);
  if (Array.isArray(fromVault) && fromVault.length > 0) return fromVault;
  return Array.isArray(item.attachments) ? item.attachments : [];
}

async function fetchSingleOutboxAttachmentsFromFirestore(itemId, projectId = 'zentryos') {
  if (!itemId) return [];
  const projectsToTry = projectId
    ? [projectId, ...FIRESTORE_PROJECTS.filter(p => p !== projectId)]
    : FIRESTORE_PROJECTS;

  for (const proj of projectsToTry) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/whatsapp_outbox/${encodeURIComponent(itemId)}`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const docJson = await res.json();
      const parsed = parseFirestoreDoc(docJson);
      if (!parsed) continue;
      const rawAtts = Array.isArray(parsed.attachments) ? parsed.attachments : [];
      const validAtts = rawAtts.filter(
        a => a && typeof a.dataUrl === 'string' && a.dataUrl.length > 20
      );
      if (validAtts.length > 0) {
        attachmentVaultMemory.set(itemId, validAtts);
        return validAtts;
      }
      if (typeof parsed.imageDataUrl === 'string' && parsed.imageDataUrl.length > 20) {
        const single = [
          {
            id: `cloud-${itemId}`,
            name: parsed.imageName || 'tarjeta-temporada.jpg',
            type: 'image/jpeg',
            mimeType: 'image/jpeg',
            size: parsed.imageDataUrl.length,
            dataUrl: parsed.imageDataUrl,
            hasCloudDataUrl: true
          }
        ];
        attachmentVaultMemory.set(itemId, single);
        return single;
      }
    } catch (err) {
      console.warn(`[TickTool SW] Error descargando adjunto on-demand (${proj}) para ${itemId}:`, err);
    }
  }
  return [];
}

async function createFirestoreOutboxDoc(item, projectId = 'zentryos') {
  if (!item || !item.id) return;
  const projectsToTry = projectId
    ? [projectId, ...FIRESTORE_PROJECTS.filter(p => p !== projectId)]
    : FIRESTORE_PROJECTS;

  const cleanPhone = String(item.phoneE164 || item.phoneDisplay || item.phone || '').replace(/\D/g, '');
  const displayPhone = cleanPhone
    ? cleanPhone.startsWith('+')
      ? cleanPhone
      : `+${cleanPhone}`
    : item.leadName || 'Chat WhatsApp';

  const env = detectBrowserEnvironment();
  const senderAcc = resolveItemSenderAccount({
    senderAccountId: item.senderAccountId,
    senderPhone: item.senderPhone,
    senderBrowser: item.senderBrowser || (env.browser === 'edge' ? 'edge' : 'chrome')
  });

  const fieldsPayload = {
    id: { stringValue: String(item.id) },
    campaignId: { stringValue: String(item.campaignId || 'inchat_overlay') },
    campaignName: { stringValue: String(item.campaignName || 'Envío Individual WhatsApp Web') },
    senderAccountId: { stringValue: String(senderAcc.id) },
    senderPhone: { stringValue: String(senderAcc.phone) },
    senderPhoneDisplay: { stringValue: String(senderAcc.phoneDisplay) },
    senderLabel: { stringValue: String(senderAcc.label) },
    senderBrowser: { stringValue: String(senderAcc.browser) },
    senderBrowserLabel: { stringValue: String(senderAcc.browserLabel) },
    leadId: { stringValue: String(item.leadId || item.id) },
    leadName: { stringValue: String(item.leadName || 'Contacto WhatsApp') },
    displayName: { stringValue: String(item.leadName || 'Contacto WhatsApp') },
    firstName: { stringValue: String((item.leadName || 'Contacto').split(' ')[0]) },
    phone: { stringValue: displayPhone },
    phoneDisplay: { stringValue: displayPhone },
    phoneE164: { stringValue: cleanPhone },
    normalizedPhone: { stringValue: cleanPhone || String(item.leadName || 'Chat') },
    origin: { stringValue: String(item.origin || 'WhatsApp Web Overlay') },
    district: { stringValue: String(item.district || 'Lima') },
    stepNumber: { integerValue: String(Number(item.stepOrder || 0)) },
    stepOrder: { integerValue: String(Number(item.stepOrder || 0)) },
    stepLabel: { stringValue: String(item.stepLabel || 'Inicial (Paso 0)') },
    renderedMessage: { stringValue: String(item.renderedMessage || item.messageBody || '') },
    messageBody: { stringValue: String(item.messageBody || item.renderedMessage || '') },
    status: { stringValue: String(item.status || 'pending') },
    jitterSec: { integerValue: '0' },
    jitterDelayMs: { integerValue: '0' },
    scheduledAt: { stringValue: new Date(parseScheduledTimeMs(item.scheduledFor) || Date.now()).toISOString() },
    scheduledFor: { stringValue: new Date(parseScheduledTimeMs(item.scheduledFor) || Date.now()).toISOString() },
    stopOnReply: { booleanValue: true },
    watermarkFree: { booleanValue: true },
    createdAt: { integerValue: String(Date.now()) },
    createdAtIso: { stringValue: new Date().toISOString() }
  };

  if (item.dispatchedAt) {
    fieldsPayload.dispatchedAt = { stringValue: String(item.dispatchedAt) };
  }

  for (const proj of projectsToTry) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/whatsapp_outbox/${encodeURIComponent(item.id)}`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: fieldsPayload })
      });
    } catch (err) {
      console.warn(`[TickTool SW] Error creando doc Firestore (${proj}) para ${item.id}:`, err);
    }
  }
}

async function patchFirestoreOutboxStatus(itemId, status, extraFields = {}, projectId = 'zentryos') {
  const projectsToTry = projectId ? [projectId, ...FIRESTORE_PROJECTS.filter(p => p !== projectId)] : FIRESTORE_PROJECTS;

  const fieldsPayload = {
    status: { stringValue: status }
  };

  for (const [k, v] of Object.entries(extraFields)) {
    if (typeof v === 'boolean') {
      fieldsPayload[k] = { booleanValue: v };
    } else if (typeof v === 'number') {
      fieldsPayload[k] = { integerValue: String(v) };
    } else if (v !== null && v !== undefined) {
      fieldsPayload[k] = { stringValue: String(v) };
    }
  }

  const updateMaskParams = Object.keys(fieldsPayload)
    .map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');

  for (const proj of projectsToTry) {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/whatsapp_outbox/${encodeURIComponent(itemId)}?${updateMaskParams}`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: fieldsPayload })
      });
    } catch (err) {
      console.warn(`[TickTool SW] Error actualizando Firestore (${proj}) para ${itemId}:`, err);
    }
  }
}

// ─── Verificación de Pestañas Abiertas de WhatsApp Web + Identidad de Cuenta ──
async function checkWhatsAppWebConnection(probeIdentity = true) {
  try {
    const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
    const connected = Boolean(tabs && tabs.length > 0);
    const activeTab = connected ? tabs[0] : null;
    const updates = { waConnected: connected };

    if (!connected) {
      updates.sessionPhone = '';
      updates.sessionWidRaw = '';
      updates.sessionIsLid = false;
    } else if (probeIdentity && activeTab?.id) {
      try {
        const res = await chrome.tabs.sendMessage(activeTab.id, { type: 'TICKTOOL_GET_WA_IDENTITY' });
        if (res && res.identity) {
          const cleanPhone = String(res.identity.phone || '').replace(/\D/g, '');
          if (cleanPhone) {
            updates.sessionPhone = cleanPhone;
          }
          if (res.identity.rawWid) {
            updates.sessionWidRaw = String(res.identity.rawWid);
          }
          updates.sessionIsLid = Boolean(res.identity.isLid);
        }
      } catch (_) {}
    }

    await chrome.storage.local.set(updates);
    return { connected, tab: activeTab };
  } catch (e) {
    return { connected: false, tab: null };
  }
}

// ─── Programador con Jitter Aleatorio (o Inmediato para el 1er mensaje) ──────
async function scheduleNextDispatchIfIdle(forceImmediate = false) {
  const state = await getDispatcherState();
  if (state.isPaused) {
    await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
    await chrome.storage.local.set({ nextDispatchAt: null });
    return;
  }

  const nowMs = Date.now();
  // Criterio 1 (Navegador): solo programar ítems destinados a ESTE navegador (Chrome vs Edge)
  const pendingItems = state.outboxQueue
    .filter(item => {
      if (!item || item.status !== 'pending') return false;
      if (dispatchedOutboxIdsMemory.has(item.id)) return false;
      if (inFlightOutboxIdsMemory.has(item.id)) return false;
      const cStatus = String(item.campaignStatus || '').toLowerCase();
      if (cStatus === 'paused' || cStatus === 'cancelled') return false;
      return isItemEligibleForThisBrowser(item);
    })
    .sort((a, b) => parseScheduledTimeMs(a.scheduledFor) - parseScheduledTimeMs(b.scheduledFor));

  if (pendingItems.length === 0) {
    await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
    await chrome.storage.local.set({ nextDispatchAt: null });
    return;
  }

  // Si se alcanzó el límite diario, verificar si hay envíos directos o manuales prioritarios
  if (state.dailyDispatchedCount >= state.dailyLimit && !forceImmediate) {
    const nextIsDirect = isDirectOrManualItem(pendingItems[0]);
    if (!nextIsDirect) {
      console.log(`[TickTool SW] Límite de lote diario alcanzado (${state.dailyDispatchedCount}/${state.dailyLimit}). Cola masiva en espera.`);
      await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
      return;
    }
  }

  const nextItem = pendingItems[0];
  const itemSchedMs = parseScheduledTimeMs(nextItem.scheduledFor);

  // Si es forzado inmediato o su hora programada ya llegó (o está a menos de 3s), despachar en 400ms
  let delayMs;
  if (forceImmediate && itemSchedMs <= nowMs + 5000) {
    delayMs = 400;
  } else if (itemSchedMs > nowMs + 1500) {
    delayMs = itemSchedMs - nowMs;
  } else {
    // Si ya está vencido, despachar con espaciado humano y seguro (4.5 a 7.5s) para que WhatsApp Web asiente el chat
    delayMs = 4500 + Math.floor(Math.random() * 3000);
  }

  const nextRunTime = nowMs + delayMs;

  await chrome.storage.local.set({
    lastJitterMs: delayMs,
    nextDispatchAt: new Date(nextRunTime).toISOString(),
    activeCampaignName: nextItem.campaignName || state.activeCampaignName,
    activeCampaignId: nextItem.campaignId || state.activeCampaignId
  });

  await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
  await chrome.alarms.create(ALARM_NEXT_DISPATCH, {
    when: nextRunTime
  });

  // Respaldo de precisión sub-minuto para esperas cortas (ej. 1 min o 5 min) mientras el SW esté activo
  if (preciseFollowUpTimerId) {
    clearTimeout(preciseFollowUpTimerId);
    preciseFollowUpTimerId = null;
  }
  if (delayMs <= 6 * 60 * 1000) {
    preciseFollowUpTimerId = setTimeout(() => {
      preciseFollowUpTimerId = null;
      processNextOutboxItem(false);
    }, Math.max(400, delayMs));
  }
}

let preciseFollowUpTimerId = null;

// ─── Candado Anti-Duplicados en Memoria del Service Worker ───────────────────
let isProcessingDispatchLock = false;
const dispatchedOutboxIdsMemory = new Set();
const inFlightOutboxIdsMemory = new Set();

// ─── Ejecución Silenciosa de Envío en WhatsApp Web ───────────────────────────
async function processNextOutboxItem(forceAnyPending = false) {
  if (isProcessingDispatchLock) {
    return { ok: false, reason: 'ALREADY_PROCESSING' };
  }
  isProcessingDispatchLock = true;

  try {
    const state = await getDispatcherState();
    // Candado absoluto: si el despachador está pausado, abortar inmediatamente sin excepción
    if (state.isPaused) {
      await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
      return { ok: false, reason: 'PAUSED' };
    }

    const nowMs = Date.now();

    // Candado de seguridad: si hay un mensaje en vuelo activo en la pestaña (y no han pasado más de 75s),
    // no enviar otro en paralelo; esperar a que el actual culmine y re-programar en 6s.
    const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
    if (inFlightDispatch && inFlightDispatch.startedAt && nowMs - new Date(inFlightDispatch.startedAt).getTime() < 75000) {
      await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
      await chrome.alarms.create(ALARM_NEXT_DISPATCH, { when: nowMs + 6000 });
      if (preciseFollowUpTimerId) clearTimeout(preciseFollowUpTimerId);
      preciseFollowUpTimerId = setTimeout(() => {
        preciseFollowUpTimerId = null;
        processNextOutboxItem(false);
      }, 6000);
      return { ok: false, reason: 'IN_FLIGHT_BUSY' };
    } else if (inFlightDispatch && inFlightDispatch.outboxId) {
      // El envío anterior expiró sin confirmación; liberar candado en memoria
      inFlightOutboxIdsMemory.delete(inFlightDispatch.outboxId);
      await chrome.storage.local.remove(['inFlightDispatch']);
    }

    const pendingSorted = state.outboxQueue
      .filter(item => {
        if (!item || item.status !== 'pending') return false;
        if (dispatchedOutboxIdsMemory.has(item.id)) return false;
        if (inFlightOutboxIdsMemory.has(item.id)) return false;
        const cStatus = String(item.campaignStatus || '').toLowerCase();
        if (cStatus === 'paused' || cStatus === 'cancelled') return false;
        // Criterio 1: Filtrar estrictamente por el navegador asignado a la campaña (Chrome vs Edge)
        if (!isItemEligibleForThisBrowser(item)) return false;
        return true;
      })
      .sort((a, b) => parseScheduledTimeMs(a.scheduledFor) - parseScheduledTimeMs(b.scheduledFor));

    // NUNCA enviar por adelantado un Follow-up (stepOrder/stepIndex > 0) ni un mensaje programado a futuro (> 5s)
    // aunque forceAnyPending sea true: solo el paso 0 listo para salir ahora debe despacharse de inmediato.
    const readyItems = pendingSorted.filter(item => {
      const schedMs = parseScheduledTimeMs(item.scheduledFor);
      const stepNum = Number(item.stepOrder ?? item.stepIndex ?? 0);
      if (stepNum > 0 && schedMs > nowMs + 3000) return false;
      return schedMs <= nowMs + 5000;
    });

    const nextItem =
      readyItems[0] ||
      (forceAnyPending
        ? pendingSorted.find(i => Number(i.stepOrder ?? i.stepIndex ?? 0) === 0 && parseScheduledTimeMs(i.scheduledFor) <= nowMs + 15000)
        : null);

    if (!nextItem) {
      await scheduleNextDispatchIfIdle(false);
      return { ok: false, reason: 'NO_READY_ITEMS' };
    }

    // Si alcanzó límite diario, solo permitir si es forzado o si es ítem directo/manual
    const isDirect = isDirectOrManualItem(nextItem);
    if (state.dailyDispatchedCount >= state.dailyLimit && !forceAnyPending && !isDirect) {
      return { ok: false, reason: 'DAILY_LIMIT_REACHED' };
    }

    // Asegurar texto 100% libre de marca de agua (permitiendo renderedMessage === '' si hay adjunto o hasCloudDataUrl)
    const rawCleanMessage = stripAnyWatermark(nextItem.messageBody || nextItem.renderedMessage);
    const isCaptionless = Boolean(nextItem.captionless || !rawCleanMessage);
    const cleanMessage = isCaptionless ? '' : rawCleanMessage;
    const cleanPhone = String(nextItem.phoneE164 || nextItem.phoneDisplay || nextItem.phone || '').replace(/\D/g, '');
    const contactName = nextItem.leadName || nextItem.contactName || '';
    let attachments = getFullAttachmentsForItem(nextItem);
    const hasAttachmentRef = Boolean(
      nextItem.hasCloudDataUrl ||
      (Array.isArray(attachments) && attachments.length > 0)
    );

    if ((!cleanPhone && !contactName) || (!cleanMessage && !hasAttachmentRef)) {
      await markLocalAndCloudStatus(nextItem.id, 'cancelled', {
        cancelReason: 'Teléfono/contacto o mensaje inválido'
      }, nextItem._projectId);
      await scheduleNextDispatchIfIdle(false);
      return { ok: false, reason: 'INVALID_ITEM' };
    }

    // On-Demand Pull: si el ítem requiere adjunto pero no trae dataUrl en memoria/storage, descargar SOLO este doc
    const needsCloudPull =
      Boolean(nextItem.hasCloudDataUrl) ||
      (Array.isArray(attachments) &&
        attachments.length > 0 &&
        attachments.some(att => att && (att.hasCloudDataUrl === true || !att.dataUrl)));

    if (needsCloudPull) {
      const alreadyHydrated =
        Array.isArray(attachments) &&
        attachments.length > 0 &&
        attachments.every(att => att && typeof att.dataUrl === 'string' && att.dataUrl.length > 20);
      if (!alreadyHydrated) {
        const pulledAttachments = await fetchSingleOutboxAttachmentsFromFirestore(
          nextItem.id,
          nextItem._projectId || FIRESTORE_PROJECTS[0]
        );
        if (Array.isArray(pulledAttachments) && pulledAttachments.length > 0) {
          attachments = pulledAttachments;
        }
      }
    }

    const hydratedAttachments = (Array.isArray(attachments) ? attachments : []).filter(
      att => att && typeof att.dataUrl === 'string' && att.dataUrl.length > 20
    );

    if (hasAttachmentRef && hydratedAttachments.length === 0 && !cleanMessage) {
      await markLocalAndCloudStatus(
        nextItem.id,
        'not_finished',
        {
          failedAt: new Date().toISOString(),
          errorReason: 'CLOUD_ATTACHMENT_FETCH_FAILED',
          failureReason: 'No se pudo descargar el adjunto desde Firestore para envío sin texto'
        },
        nextItem._projectId
      );
      attachmentVaultMemory.delete(nextItem.id);
      await scheduleNextDispatchIfIdle(false);
      return { ok: false, reason: 'CLOUD_ATTACHMENT_FETCH_FAILED' };
    }

    attachments = hydratedAttachments;

    // ─── COMPUERTA DUAL ESTRICTA (CRITERIO 1: NAVEGADOR + CRITERIO 2: NÚMERO WHATSAPP WEB) ───
    // Refrescar conexión e identidad real de WhatsApp Web antes de enviar cualquier mensaje.
    const { connected, tab } = await checkWhatsAppWebConnection(true);
    const refreshedState = await getDispatcherState();
    const accountGate = evaluateItemAccountGate(nextItem, refreshedState);

    if (!accountGate.allowed) {
      console.warn(`[TickTool SW] Despacho bloqueado por compuerta dual (${accountGate.reason}): ${accountGate.detail}`);
      await chrome.storage.local.set({ lastGateBlockReason: accountGate.detail });
      // Si WhatsApp Web no está abierto aún pero el navegador sí es el correcto, solo abrir la pestaña
      // para que se identifique la cuenta SIN despachar todavía (nunca abrir /send?phone= sin verificar cuenta).
      if (accountGate.reason === 'WA_NOT_CONNECTED' && accountGate.eligibleForThisBrowser && forceAnyPending) {
        try {
          await chrome.tabs.create({ url: 'https://web.whatsapp.com/', active: true });
        } catch (_) {}
      }
      return {
        ok: false,
        blockedByAccountGate: true,
        reason: accountGate.reason,
        detail: accountGate.detail
      };
    }

    await chrome.storage.local.set({ lastGateBlockReason: null });

    // IMPORTANTE: NO marcar como 'dispatched' aquí. Solo marcar en vuelo (inFlight)
    // hasta que content.js confirme que WhatsApp Web envió el mensaje realmente (TICKTOOL_INFLIGHT_COMPLETED).
    inFlightOutboxIdsMemory.add(nextItem.id);
    const startedAtIso = new Date().toISOString();

    let targetTab = tab;
    const itemSender = accountGate.itemSender;

    const inFlightPayload = {
      outboxId: nextItem.id,
      phone: cleanPhone,
      leadName: contactName,
      message: cleanMessage,
      captionless: isCaptionless,
      attachments,
      mode: nextItem.mode || (cleanPhone ? 'PHONE_URL' : 'SEARCH_CONTACT_NAME'),
      projectId: nextItem._projectId || 'zentryos',
      expectedSenderAccountId: itemSender.id,
      expectedSenderPhone: itemSender.phone,
      expectedSenderPhoneDisplay: itemSender.phoneDisplay,
      expectedSenderBrowser: itemSender.browser,
      expectedSenderBrowserLabel: itemSender.browserLabel,
      startedAt: startedAtIso
    };

    // Guardar solo versión ligera en storage para no saturar cuota de 10 MB
    await chrome.storage.local.set({
      inFlightDispatch: {
        ...inFlightPayload,
        attachments: stripHeavyAttachmentsForQueue(attachments, nextItem.id)
      }
    });

    const sendUrl = cleanPhone
      ? isCaptionless
        ? `https://web.whatsapp.com/send?phone=${cleanPhone}`
        : `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(cleanMessage)}`
      : `https://web.whatsapp.com/`;

    if (!connected || !targetTab) {
      targetTab = await chrome.tabs.create({ url: sendUrl, active: true });
    } else {
      // Activar la pestaña de WhatsApp Web para evitar el Intensive Wake Up Throttling de Chrome (1 tick/min en background)
      try {
        await chrome.tabs.update(targetTab.id, { active: true });
      } catch (_) {}

      try {
        const response = await chrome.tabs.sendMessage(targetTab.id, {
          type: 'TICKTOOL_DISPATCH_MESSAGE',
          payload: inFlightPayload
        });

        if (response && response.blockedByAccountGate) {
          // Bloqueado por compuerta dual en content.js: NO navegar ni descartar el ítem.
          inFlightOutboxIdsMemory.delete(nextItem.id);
          await chrome.storage.local.remove(['inFlightDispatch']);
          await chrome.storage.local.set({ lastGateBlockReason: response.detail || response.reason });
          return {
            ok: false,
            blockedByAccountGate: true,
            reason: response.reason || 'ACCOUNT_GATE_BLOCKED',
            detail: response.detail || 'Cuenta de WhatsApp o navegador no coincide.'
          };
        }

        if (response && response.busy) {
          // La pestaña todavía está terminando el envío anterior: NO descartar este ítem ni marcarlo enviado.
          // Liberar su marca inFlight y reintentar en 6 segundos.
          inFlightOutboxIdsMemory.delete(nextItem.id);
          await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
          await chrome.alarms.create(ALARM_NEXT_DISPATCH, { when: Date.now() + 6000 });
          if (preciseFollowUpTimerId) clearTimeout(preciseFollowUpTimerId);
          preciseFollowUpTimerId = setTimeout(() => {
            preciseFollowUpTimerId = null;
            processNextOutboxItem(false);
          }, 6000);
          return { ok: false, reason: 'TAB_BUSY_RETRYING' };
        }

        if (!response || !response.accepted) {
          await chrome.tabs.update(targetTab.id, { url: sendUrl, active: true });
        }
      } catch (err) {
        await chrome.tabs.update(targetTab.id, { url: sendUrl, active: true });
      }
    }

    // Programar verificación de seguimiento por si la pestaña necesita reintentar el siguiente ítem
    await scheduleNextDispatchIfIdle(false);

    return { ok: true, inFlightItem: nextItem };
  } finally {
    isProcessingDispatchLock = false;
  }
}

async function markLocalAndCloudStatus(itemId, newStatus, extraFields = {}, projectId = 'zentryos') {
  const state = await getDispatcherState();
  const updatedQueue = state.outboxQueue.map(item =>
    item.id === itemId ? { ...item, status: newStatus, ...extraFields } : item
  );
  await chrome.storage.local.set({ outboxQueue: updatedQueue });
  await patchFirestoreOutboxStatus(itemId, newStatus, extraFields, projectId);
}

// ─── Hash determinista idempotente + Registro en `whatsapp_conversations` (zentryos) ─
function hashEntryId(rawSeed) {
  const str = String(rawSeed || '');
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

async function logConversationEntryToFirestore(item, direction = 'outbound', extraText = '', meta = {}) {
  if (!item) return;
  const cleanPhone = String(item.phoneE164 || item.normalizedPhone || item.phoneDisplay || item.phone || '').replace(/\D/g, '');
  if (!cleanPhone) return;
  const tsMs = Number(meta.timestamp) > 0 ? Number(meta.timestamp) : Date.now();
  const hasMedia = Boolean(
    meta.hasMedia ||
    item.hasCloudDataUrl ||
    (Array.isArray(item.attachments) && item.attachments.length > 0)
  );
  const rawBodyText = String(extraText || item.renderedMessage || item.messageBody || '').trim();
  const bodyText = rawBodyText || (hasMedia ? '[Imagen Temporada]' : '');
  const dedupKey = meta.messageId
    ? `${cleanPhone}|${direction}|${meta.messageId}`
    : `${cleanPhone}|${direction}|${item.id || ''}|${bodyText.slice(0, 120)}|${Math.floor(tsMs / 60000)}`;
  const docId = `conv-${cleanPhone}-${hashEntryId(dedupKey)}`;
  const proj = item._projectId || FIRESTORE_PROJECTS[0] || 'zentryos';
  const fields = {
    id: { stringValue: docId },
    phoneNormalized: { stringValue: cleanPhone },
    leadId: { stringValue: String(item.leadId || '') },
    leadName: { stringValue: String(item.leadName || item.displayName || '') },
    direction: { stringValue: direction },
    timestamp: { integerValue: String(tsMs) },
    channel: { stringValue: 'whatsapp_extension' },
    text: { stringValue: bodyText },
    campaignId: { stringValue: String(item.campaignId || '') },
    campaignName: { stringValue: String(item.campaignName || '') },
    senderAccountId: { stringValue: String(item.senderAccountId || '') },
    senderPhone: { stringValue: String(item.senderPhone || '') },
    hasMedia: { booleanValue: hasMedia }
  };
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/whatsapp_conversations/${encodeURIComponent(docId)}`;
    await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields })
    });
  } catch (_) {}
}

// ─── Detector de Interrupción (Trigger de Parada por Respuesta Entrante) ─────
async function handleInboundReplyDetected(rawPhone, leadName = '', replyText = '', messageId = '', messageTimestamp = 0) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits && !leadName) return { cancelledFollowUps: 0 };

  const normalizedPhone = digits.length === 9 && digits.startsWith('9') ? `51${digits}` : digits;
  const state = await getDispatcherState();
  const inboundTs = Number(messageTimestamp) > 0 ? Number(messageTimestamp) : Date.now();
  const nowIso = new Date(inboundTs).toISOString();
  let cancelledCount = 0;
  let primaryMatchedItem = null;

  // Validar estrictamente que exista al menos un envío previo con dispatchedAt < inboundTs
  const matchingItems = state.outboxQueue.filter(item => {
    const itemPhone = String(item.phoneE164 || item.phoneDisplay || item.phone || '').replace(/\D/g, '');
    const matchByPhone =
      normalizedPhone &&
      (itemPhone === normalizedPhone || itemPhone.endsWith(normalizedPhone.slice(-9)));
    const matchByName =
      !normalizedPhone &&
      leadName &&
      item.leadName &&
      item.leadName.toLowerCase().includes(leadName.toLowerCase());
    return Boolean(matchByPhone || matchByName);
  });

  const earliestDispatchedMs = matchingItems.reduce((minMs, item) => {
    const dMs = item.dispatchedAt ? parseScheduledTimeMs(item.dispatchedAt) : 0;
    if (dMs > 0 && (minMs === 0 || dMs < minMs)) return dMs;
    return minMs;
  }, 0);

  if (!earliestDispatchedMs || inboundTs <= earliestDispatchedMs) {
    return { cancelledFollowUps: 0, ignoredStaleInbound: true };
  }

  const updatedQueue = [];
  for (const item of state.outboxQueue) {
    const itemPhone = String(item.phoneE164 || item.phoneDisplay || item.phone || '').replace(/\D/g, '');
    const matchByPhone =
      normalizedPhone &&
      (itemPhone === normalizedPhone || itemPhone.endsWith(normalizedPhone.slice(-9)));
    const matchByName =
      !normalizedPhone &&
      leadName &&
      item.leadName &&
      item.leadName.toLowerCase().includes(leadName.toLowerCase());

    if (matchByPhone || matchByName) {
      // Respetar aislamiento multi-cuenta: no cancelar follow-ups que pertenecen al otro navegador/número
      if (item.senderBrowser && !isItemEligibleForThisBrowser(item, state)) {
        updatedQueue.push(item);
        continue;
      }
      if (!primaryMatchedItem) primaryMatchedItem = item;
      const stepNum = Number(item.stepIndex ?? item.stepOrder ?? 0);

      if (item.status === 'pending' && stepNum > 0 && item.stopOnReply !== false) {
        cancelledCount += 1;
        const updatedItem = {
          ...item,
          status: 'cancelled',
          repliedAt: nowIso,
          cancelReason: 'Detenido automáticamente: el prospecto respondió por WhatsApp'
        };
        updatedQueue.push(updatedItem);
        patchFirestoreOutboxStatus(
          item.id,
          'cancelled',
          {
            repliedAt: nowIso,
            cancelReason: 'Detenido automáticamente: el prospecto respondió por WhatsApp'
          },
          item._projectId
        );
        continue;
      }

      if (item.status === 'dispatched' || stepNum === 0) {
        const updatedItem = {
          ...item,
          status: 'replied',
          repliedAt: nowIso
        };
        updatedQueue.push(updatedItem);
        patchFirestoreOutboxStatus(item.id, 'replied', { repliedAt: nowIso }, item._projectId);
        continue;
      }
    }

    updatedQueue.push(item);
  }

  await chrome.storage.local.set({ outboxQueue: updatedQueue });

  if (primaryMatchedItem) {
    await logConversationEntryToFirestore(primaryMatchedItem, 'inbound', replyText || '(Respuesta recibida)', {
      messageId,
      timestamp: inboundTs
    });
  }

  return { cancelledFollowUps: cancelledCount };
}

// ─── Auto-Snapshot en Vivo al Abrir Chats (`leadsIndex` + `whatsapp_conversations` + `leads_expo_maternidad`) ─
let cachedLeadsIndex = [];
const syncedSnapshotDocIds = new Set();

async function getLeadsIndex() {
  if (Array.isArray(cachedLeadsIndex) && cachedLeadsIndex.length > 0) {
    return cachedLeadsIndex;
  }
  try {
    const data = await chrome.storage.local.get(['leadsIndex']);
    if (Array.isArray(data.leadsIndex)) {
      cachedLeadsIndex = data.leadsIndex;
      return cachedLeadsIndex;
    }
  } catch (_) {}
  return [];
}

async function saveLeadsIndex(rawList) {
  if (!Array.isArray(rawList)) return 0;
  const cleaned = rawList
    .filter(item => item && item.id)
    .map(item => ({
      id: String(item.id),
      name: String(item.name || '').trim(),
      normalizedPhone: String(item.normalizedPhone || '').replace(/\D/g, '')
    }));
  cachedLeadsIndex = cleaned;
  try {
    await chrome.storage.local.set({ leadsIndex: cleaned });
  } catch (_) {}
  return cleaned.length;
}

function normalizeContactNameForMatch(raw) {
  if (!raw) return '';
  let s = String(raw);
  try {
    s = s.replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu, ' ');
  } catch (_) {}
  s = s
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\|.*$/g, ' ')
    .replace(/\bDBB\s*IGMA\b/gi, ' ')
    .replace(/-\s*(?:zentry|vitality|pr)\b/gi, ' ')
    .replace(/\b(?:zentry|vitality)\s*-/gi, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function normalizePeruDigitsForHash(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 9 && digits.startsWith('9')) return `51${digits}`;
  if (digits.startsWith('51') && digits.length === 11) return digits;
  if (digits.length > 9 && digits.slice(-9).startsWith('9')) return `51${digits.slice(-9)}`;
  return digits;
}

function computeCanonicalConvDocId({ phoneNormalized, leadId, direction, timestamp, text, dataId }) {
  const normPhone = normalizePeruDigitsForHash(phoneNormalized) || String(leadId || 'unknown');
  const normDir = String(direction || 'note').toLowerCase().trim();
  const tsSec = timestamp > 0 ? Math.floor(timestamp / 1000) : 0;
  const normText = String(text || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const payload = tsSec > 0
    ? `${normPhone}|${normDir}|${tsSec}|${normText}`
    : `${normPhone}|${normDir}|${String(dataId || '')}|${normText}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `conv-${part1}${part2}`;
}

function resolveLeadFromSnapshot(snapshot, leadsIndex) {
  if (!snapshot || !Array.isArray(leadsIndex) || leadsIndex.length === 0) return null;

  const jidDigits = String(snapshot.jidPhone || '').replace(/\D/g, '');
  if (jidDigits.length >= 9) {
    const last9 = jidDigits.slice(-9);
    const phoneMatches = leadsIndex.filter(
      l => l.normalizedPhone && l.normalizedPhone.endsWith(last9)
    );
    if (phoneMatches.length === 1) return phoneMatches[0];
    if (phoneMatches.length > 1 && snapshot.headerName) {
      const cleanedHeader = normalizeContactNameForMatch(snapshot.headerName);
      const exactSub = phoneMatches.filter(l => normalizeContactNameForMatch(l.name) === cleanedHeader);
      if (exactSub.length === 1) return exactSub[0];
    }
  }

  const headerDigits = String(snapshot.headerName || '').replace(/\D/g, '');
  if (headerDigits.length >= 9) {
    const last9 = headerDigits.slice(-9);
    const phoneMatches = leadsIndex.filter(
      l => l.normalizedPhone && l.normalizedPhone.endsWith(last9)
    );
    if (phoneMatches.length === 1) return phoneMatches[0];
  }

  const cleanedHeader = normalizeContactNameForMatch(snapshot.headerName || '');
  if (cleanedHeader.length < 3) return null;

  const nameMatches = leadsIndex.filter(
    l => normalizeContactNameForMatch(l.name) === cleanedHeader
  );
  if (nameMatches.length === 1) return nameMatches[0];

  return null;
}

function parseFirestoreNumberField(fieldObj) {
  if (!fieldObj || typeof fieldObj !== 'object') return 0;
  if (fieldObj.integerValue !== undefined) return Number(fieldObj.integerValue) || 0;
  if (fieldObj.doubleValue !== undefined) return Number(fieldObj.doubleValue) || 0;
  return 0;
}

async function handleChatSnapshot(snapshot) {
  if (!snapshot || (!snapshot.headerName && !snapshot.jidPhone)) {
    return { ok: false, ignored: true, reason: 'empty_snapshot' };
  }
  const leadsIndex = await getLeadsIndex();
  const lead = resolveLeadFromSnapshot(snapshot, leadsIndex);
  if (!lead) {
    return { ok: true, ignored: true, reason: 'no_unique_lead_match' };
  }

  const proj = FIRESTORE_PROJECTS[0] || 'zentryos';
  const phoneNormalized = normalizePeruDigitsForHash(lead.normalizedPhone || snapshot.jidPhone || '');
  const messages = Array.isArray(snapshot.messages) ? snapshot.messages : [];

  let maxOutboundTs = 0;
  let maxInboundTs = 0;
  let latestInboundMsg = null;
  let writtenCount = 0;

  for (const msg of messages) {
    const direction = msg.direction === 'outbound' ? 'outbound' : 'inbound';
    const text = String(msg.text || '').trim();
    const hasMedia = Boolean(msg.hasMedia);
    if (!text && !hasMedia) continue;

    const ts = Number(msg.timestamp) > 0 ? Number(msg.timestamp) : 0;
    if (direction === 'outbound' && ts > maxOutboundTs) maxOutboundTs = ts;
    if (direction === 'inbound' && ts > maxInboundTs) {
      maxInboundTs = ts;
      latestInboundMsg = msg;
    }

    const docId = computeCanonicalConvDocId({
      phoneNormalized,
      leadId: lead.id,
      direction,
      timestamp: ts,
      text: text || (hasMedia ? '[Adjunto]' : ''),
      dataId: msg.dataId || ''
    });

    if (syncedSnapshotDocIds.has(docId)) continue;

    const effectiveTs = ts > 0 ? ts : Number(snapshot.capturedAt) || Date.now();
    const fields = {
      id: { stringValue: docId },
      phoneNormalized: { stringValue: phoneNormalized },
      leadId: { stringValue: String(lead.id) },
      leadName: { stringValue: String(lead.name || snapshot.headerName || '') },
      direction: { stringValue: direction },
      channel: { stringValue: 'whatsapp_live_snapshot' },
      text: { stringValue: text || (hasMedia ? '[Archivo multimedia]' : '') },
      hasMedia: { booleanValue: hasMedia },
      timestamp: { integerValue: String(effectiveTs) },
      createdAt: { integerValue: String(Date.now()) }
    };
    if (msg.dataId) {
      fields.dataId = { stringValue: String(msg.dataId) };
    }

    try {
      const url = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/whatsapp_conversations/${encodeURIComponent(docId)}`;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields })
      });
      if (res.ok) {
        syncedSnapshotDocIds.add(docId);
        writtenCount += 1;
      }
    } catch (_) {}
  }

  // Leer documento actual del lead para actualización monótona
  let existingContactedAt = 0;
  let existingRepliedAt = 0;
  let existingReplyStatus = '';
  const leadUrl = `https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/leads_expo_maternidad/${encodeURIComponent(lead.id)}`;
  try {
    const getRes = await fetch(leadUrl);
    if (getRes.ok) {
      const docJson = await getRes.json();
      const f = docJson?.fields || {};
      existingContactedAt = parseFirestoreNumberField(f.whatsappContactedAt);
      existingRepliedAt = parseFirestoreNumberField(f.whatsappRepliedAt);
      existingReplyStatus = String(f.whatsappReplyStatus?.stringValue || '');
    }
  } catch (_) {}

  const nextContactedAt = Math.max(existingContactedAt, maxOutboundTs);
  const nextRepliedAt = Math.max(existingRepliedAt, maxInboundTs);
  const patchFields = {};

  if (nextContactedAt > 0 && nextContactedAt >= existingContactedAt) {
    patchFields.whatsappContactedAt = { integerValue: String(nextContactedAt) };
  }
  if (nextRepliedAt > 0 && nextRepliedAt >= existingRepliedAt) {
    patchFields.whatsappRepliedAt = { integerValue: String(nextRepliedAt) };
  }
  if (
    maxInboundTs > 0 &&
    (maxInboundTs > existingContactedAt || maxInboundTs >= maxOutboundTs || existingReplyStatus === 'replied')
  ) {
    patchFields.whatsappReplyStatus = { stringValue: 'replied' };
  }

  const disStatus = snapshot.disappearingMessages;
  if (disStatus === true || disStatus === false) {
    patchFields.disappearingMessages = { booleanValue: disStatus };
  } else {
    patchFields.disappearingMessages = { stringValue: 'unknown' };
  }
  patchFields.disappearingUpdatedAt = { integerValue: String(Date.now()) };

  const maskParams = Object.keys(patchFields)
    .map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');
  if (maskParams) {
    try {
      await fetch(`${leadUrl}?${maskParams}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: patchFields })
      });
    } catch (_) {}
  }

  if (maxInboundTs > 0) {
    await handleInboundReplyDetected(
      phoneNormalized,
      lead.name,
      latestInboundMsg?.text || '',
      latestInboundMsg?.dataId || '',
      maxInboundTs
    );
  }

  return {
    ok: true,
    matchedLeadId: lead.id,
    writtenCount,
    disappearingMessages: disStatus
  };
}

// Reinyecta automáticamente content.js en todas las pestañas abiertas de WhatsApp Web, QZ-Hub y Zentry CRM
// cuando el usuario recarga la extensión en chrome://extensions, sin obligarlo a pulsar F5.
async function reinjectContentScriptIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({
      url: [
        'https://web.whatsapp.com/*',
        'https://hub.quarz.online/*',
        'https://qzhub.web.app/*',
        'https://qzhub.firebaseapp.com/*',
        'https://quarz-group.web.app/*',
        'https://quarz-group.firebaseapp.com/*',
        'https://zentry-erp.web.app/*',
        'https://zentry-erp.firebaseapp.com/*',
        'https://zentry-prospect.web.app/*',
        'https://zentry-prospect.firebaseapp.com/*',
        'https://zentryos.web.app/*',
        'https://zentryos.firebaseapp.com/*',
        'http://localhost:*/*'
      ]
    });
    for (const tab of tabs) {
      if (tab.id) {
        try {
          if (tab.url && tab.url.startsWith('https://web.whatsapp.com')) {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              world: 'MAIN',
              files: ['main-world-bridge.js']
            });
          }
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          });
        } catch (_) {}
      }
    }
  } catch (_) {}
}

// Pide a una pestaña abierta de zentry-erp.web.app que empuje su cola en vivo (0 lecturas extra a Firestore)
async function requestSyncFromOpenCrmTab() {
  try {
    const tabs = await chrome.tabs.query({
      url: [
        'https://zentry-erp.web.app/*',
        'https://zentry-erp.firebaseapp.com/*',
        'http://localhost:*/*'
      ]
    });
    for (const tab of tabs) {
      if (!tab.id) continue;
      const ack = await new Promise(resolve => {
        try {
          chrome.tabs.sendMessage(tab.id, { type: 'TICKTOOL_REQUEST_LIVE_OUTBOX' }, res => {
            if (chrome.runtime.lastError || !res || !res.ok) return resolve(false);
            resolve(true);
          });
        } catch (_) {
          resolve(false);
        }
      });
      if (ack) {
        await new Promise(r => setTimeout(r, 350));
        return true;
      }
    }
  } catch (_) {}
  return false;
}

// ─── Listeners de Eventos y Alarmas ──────────────────────────────────────────
chrome.runtime.onInstalled.addListener(async () => {
  await reinjectContentScriptIntoOpenTabs();
  await getDispatcherState();
  await checkWhatsAppWebConnection();
  const syncedFromWeb = await requestSyncFromOpenCrmTab();
  if (!syncedFromWeb) {
    await fetchPendingOutboxFromFirestore();
  }
  await scheduleNextFixedPollAlarm();
});

chrome.runtime.onStartup.addListener(async () => {
  await reinjectContentScriptIntoOpenTabs();
  await checkWhatsAppWebConnection();
  const syncedFromWeb = await requestSyncFromOpenCrmTab();
  if (!syncedFromWeb) {
    await fetchPendingOutboxFromFirestore();
  }
  await scheduleNextFixedPollAlarm();
});

// Respaldo de Alarma Top-Level con horarios fijos diarios: 10am | 11am | 2pm | 4pm | 6pm | 11pm
try {
  chrome.alarms.get(ALARM_POLL_OUTBOX, alarm => {
    if (!alarm || alarm.periodInMinutes) {
      scheduleNextFixedPollAlarm().catch(() => {});
    }
  });
} catch (_) {}

chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name === ALARM_POLL_OUTBOX) {
    await checkWhatsAppWebConnection();
    const syncedFromWeb = await requestSyncFromOpenCrmTab();
    if (!syncedFromWeb) {
      await fetchPendingOutboxFromFirestore();
    }
    await scheduleNextFixedPollAlarm();
  } else if (alarm.name === ALARM_NEXT_DISPATCH) {
    await processNextOutboxItem(false);
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (tab.url && tab.url.startsWith('https://web.whatsapp.com')) {
    await chrome.storage.local.set({ waConnected: true });
  }
});

chrome.tabs.onRemoved.addListener(async () => {
  await checkWhatsAppWebConnection();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      switch (message?.type) {
        case 'TICKTOOL_GET_STATUS':
        case 'TICKTOOL_SCRAPE_CONTACTS_NOW': {
          if (Array.isArray(message.leadsIndex) && message.leadsIndex.length > 0) {
            await saveLeadsIndex(message.leadsIndex);
          }
          const { connected, tab } = await checkWhatsAppWebConnection();
          let freshContacts = [];
          if (connected && tab?.id) {
            try {
              const res = await chrome.tabs.sendMessage(tab.id, { type: 'TICKTOOL_COLLECT_WA_CONTACTS' });
              if (res && Array.isArray(res.contacts) && res.contacts.length > 0) {
                freshContacts = res.contacts;
                await chrome.storage.local.set({ waContacts: res.contacts });
              }
            } catch (_) {}
          }
          const state = await getDispatcherState();
          sendResponse({
            ok: true,
            contacts: freshContacts.length > 0 ? freshContacts : state.waContacts,
            state
          });
          break;
        }

        case 'TICKTOOL_SYNC_NOW': {
          const syncedFromWeb = await requestSyncFromOpenCrmTab();
          if (syncedFromWeb) {
            const state = await getDispatcherState();
            sendResponse({
              ok: true,
              source: 'web',
              count: (state.outboxQueue || []).length,
              firestoreError: null,
              state
            });
            break;
          }
          const items = await fetchPendingOutboxFromFirestore();
          const state = await getDispatcherState();
          sendResponse({
            ok: !lastFirestoreSyncError,
            source: 'firestore',
            count: items.length,
            firestoreError: lastFirestoreSyncError,
            state
          });
          break;
        }

        case 'TICKTOOL_TOGGLE_PAUSE': {
          const current = await getDispatcherState();
          const nextPaused = typeof message.isPaused === 'boolean' ? message.isPaused : !current.isPaused;
          await chrome.storage.local.set({ isPaused: nextPaused });
          if (nextPaused) {
            await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
            await chrome.storage.local.set({ nextDispatchAt: null });
            if (preciseFollowUpTimerId) {
              clearTimeout(preciseFollowUpTimerId);
              preciseFollowUpTimerId = null;
            }
          } else {
            await fetchPendingOutboxFromFirestore();
            await scheduleNextDispatchIfIdle(true);
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, state: updatedState });
          break;
        }

        case 'TICKTOOL_CANCEL_ALL_CAMPAIGNS': {
          const current = await getDispatcherState();
          const queue = Array.isArray(current.outboxQueue) ? current.outboxQueue : [];
          const nowIso = new Date().toISOString();
          const purged = queue.map(item => {
            if (item && item.status === 'pending') {
              return {
                ...item,
                status: 'cancelled',
                cancelledAt: nowIso,
                cancelReason: 'Todas las campañas anuladas por el usuario'
              };
            }
            return item;
          });
          await chrome.storage.local.set({
            isPaused: true,
            nextDispatchAt: null,
            outboxQueue: purged
          });
          await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
          if (preciseFollowUpTimerId) {
            clearTimeout(preciseFollowUpTimerId);
            preciseFollowUpTimerId = null;
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, state: updatedState, cancelledCount: queue.length - purged.filter(i => i.status === 'pending').length });
          break;
        }

        case 'TICKTOOL_CANCEL_CAMPAIGN': {
          const targetCampaignId = String(message.campaignId || '');
          const removeFromQueue = Boolean(message.removeFromQueue);
          const current = await getDispatcherState();
          const queue = Array.isArray(current.outboxQueue) ? current.outboxQueue : [];
          const nowIso = new Date().toISOString();
          const purged = removeFromQueue
            ? queue.filter(item => !(item && (!targetCampaignId || item.campaignId === targetCampaignId)))
            : queue.map(item => {
                if (item && item.status === 'pending' && (!targetCampaignId || item.campaignId === targetCampaignId)) {
                  return {
                    ...item,
                    status: 'cancelled',
                    cancelledAt: nowIso,
                    cancelReason: `Campaña ${targetCampaignId} anulada por el usuario`
                  };
                }
                return item;
              });
          await chrome.storage.local.set({
            outboxQueue: purged
          });
          const remainingPending = purged.filter(i => i.status === 'pending').length;
          if (remainingPending === 0) {
            await chrome.alarms.clear(ALARM_NEXT_DISPATCH);
            await chrome.storage.local.set({ nextDispatchAt: null });
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, state: updatedState });
          break;
        }

        case 'TICKTOOL_DISPATCH_NEXT_NOW': {
          const result = await processNextOutboxItem(true);
          const state = await getDispatcherState();
          sendResponse({ ...result, state });
          break;
        }

        case 'TICKTOOL_RESET_DAILY_COUNT': {
          await chrome.storage.local.set({ dailyDispatchedCount: 0 });
          await scheduleNextDispatchIfIdle(true);
          const state = await getDispatcherState();
          sendResponse({ ok: true, state });
          break;
        }

        case 'TICKTOOL_SET_DAILY_LIMIT': {
          const newLimit = Math.max(1, Number(message.limit) || 100);
          await chrome.storage.local.set({ dailyLimit: newLimit });
          await scheduleNextDispatchIfIdle(true);
          const state = await getDispatcherState();
          sendResponse({ ok: true, state });
          break;
        }

        case 'TICKTOOL_SYNC_SENDER_CONFIG': {
          const cfg = message.payload || message;
          const expectedPhone = String(cfg.expectedSenderPhone || cfg.senderPhone || '').replace(/\D/g, '');
          const updates = {};
          if (expectedPhone) updates.expectedSenderPhone = expectedPhone;
          if (cfg.senderAccountId !== undefined) updates.expectedSenderAccountId = String(cfg.senderAccountId || '');
          if (cfg.senderLabel !== undefined) updates.expectedSenderLabel = String(cfg.senderLabel || '');
          await chrome.storage.local.set(updates);
          const state = await getDispatcherState();
          sendResponse({ ok: true, state });
          break;
        }

        case 'TICKTOOL_PUSH_CAMPAIGN_QUEUE': {
          // Recibe cola directamente desde QZ-Hub o Zentry CRM (incluyendo attachments en base64)
          const incomingItems = Array.isArray(message.items) ? message.items : [];
          const replaceQueue = Boolean(message.replaceQueue);
          const current = await getDispatcherState();
          const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
          const inFlightId = inFlightDispatch?.outboxId || null;
          const existingById = new Map(current.outboxQueue.map(i => [i.id, i]));
          const mapById = replaceQueue ? new Map() : new Map(existingById);

          if (replaceQueue && inFlightId && existingById.has(inFlightId)) {
            mapById.set(inFlightId, existingById.get(inFlightId));
          }

          let incomingAttItemsCount = 0;
          let incomingAttTotalBytes = 0;
          for (const item of incomingItems) {
            if (!item) continue;
            const atts = Array.isArray(item.attachments) ? item.attachments : [];
            if (atts.length > 0 || item.hasCloudDataUrl) {
              incomingAttItemsCount += 1;
              for (const a of atts) {
                if (a && typeof a.dataUrl === 'string') incomingAttTotalBytes += a.dataUrl.length;
              }
            }
          }
          const forceMetaOnlyPush =
            incomingAttItemsCount > MAX_INLINE_STORAGE_ATT_ITEMS ||
            incomingAttTotalBytes > MAX_INLINE_STORAGE_TOTAL_BYTES;

          for (const item of incomingItems) {
            if (item && item.id) {
              const existing = existingById.get(item.id) || {};
              const rawAtts =
                Array.isArray(item.attachments) && item.attachments.length > 0
                  ? item.attachments
                  : existing.attachments || [];
              const lightAtts = stripHeavyAttachmentsForQueue(rawAtts, item.id, {
                forceMetadataOnly: forceMetaOnlyPush
              });
              const cleanBody = stripAnyWatermark(item.messageBody || item.renderedMessage);
              const itemHasCloud = Boolean(
                item.hasCloudDataUrl || lightAtts.some(a => a && a.hasCloudDataUrl)
              );
              const itemCaptionless = Boolean(item.captionless || (!cleanBody && (lightAtts.length > 0 || itemHasCloud)));
              // Preservar estado 'dispatched'/'replied' si la extensión ya lo envió localmente
              const resolvedStatus =
                existing.status === 'dispatched' || existing.status === 'replied'
                  ? existing.status
                  : item.status;
              mapById.set(item.id, {
                ...existing,
                ...item,
                status: resolvedStatus,
                dispatchedAt: existing.dispatchedAt || item.dispatchedAt || null,
                _projectId: item._projectId || 'zentryos',
                attachments: lightAtts,
                ...(itemHasCloud ? { hasCloudDataUrl: true } : {}),
                ...(itemCaptionless ? { captionless: true } : {}),
                messageBody: cleanBody,
                renderedMessage: cleanBody
              });
            }
          }
          const merged = sanitizeQueueAttachmentsForStorage(Array.from(mapById.values()));
          const firstPending = merged.find(i => i.status === 'pending' && isItemEligibleForThisBrowser(i));
          const hasEligibleInIncoming = incomingItems.some(
            i => i && i.status === 'pending' && isItemEligibleForThisBrowser(i)
          );
          const targetPaused =
            typeof message.isPaused === 'boolean'
              ? message.isPaused
              : (message.dispatchImmediately && hasEligibleInIncoming ? false : current.isPaused);
          await chrome.storage.local.set({
            outboxQueue: merged,
            isPaused: targetPaused,
            activeCampaignName:
              firstPending?.campaignName ||
              (firstPending ? message.campaignName : '') ||
              (replaceQueue ? 'Sin campaña activa para este navegador' : current.activeCampaignName),
            activeCampaignId:
              firstPending?.campaignId ||
              (firstPending ? message.campaignId : '') ||
              (replaceQueue ? '' : current.activeCampaignId)
          });

          // Solo si NO está pausado y hay mensajes pendientes DESTINADOS A ESTE NAVEGADOR
          if (!targetPaused) {
            const nowMs = Date.now();
            const hasImmediateForThisBrowser = incomingItems.some(
              i =>
                i.status === 'pending' &&
                isItemEligibleForThisBrowser(i) &&
                parseScheduledTimeMs(i.scheduledFor) <= nowMs + 5000
            );
            if (hasImmediateForThisBrowser) {
              await processNextOutboxItem(true);
            } else {
              await scheduleNextDispatchIfIdle(false);
            }
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, state: updatedState });
          break;
        }

        case 'TICKTOOL_INBOUND_REPLY': {
          const res = await handleInboundReplyDetected(
            message.phone,
            message.leadName,
            message.text || '',
            message.messageId || '',
            message.timestamp || 0
          );
          const state = await getDispatcherState();
          sendResponse({ ok: true, ...res, state });
          break;
        }

        case 'TICKTOOL_SYNC_LEADS_INDEX': {
          const count = await saveLeadsIndex(message.leadsIndex || []);
          sendResponse({ ok: true, count });
          break;
        }

        case 'TICKTOOL_CHAT_SNAPSHOT': {
          const res = await handleChatSnapshot(message.snapshot);
          sendResponse(res);
          break;
        }

        case 'TICKTOOL_WA_HEARTBEAT': {
          const incomingContacts = Array.isArray(message.contacts) ? message.contacts : null;
          const updates = { waConnected: true };
          if (incomingContacts && incomingContacts.length > 0) {
            updates.waContacts = incomingContacts;
          }
          if (message.identity && typeof message.identity === 'object') {
            const cleanPhone = String(message.identity.phone || '').replace(/\D/g, '');
            if (cleanPhone) updates.sessionPhone = cleanPhone;
            if (message.identity.rawWid) updates.sessionWidRaw = String(message.identity.rawWid);
            updates.sessionIsLid = Boolean(message.identity.isLid);
          } else if (message.sessionPhone) {
            const cleanPhone = String(message.sessionPhone).replace(/\D/g, '');
            if (cleanPhone) updates.sessionPhone = cleanPhone;
          }
          await chrome.storage.local.set(updates);
          const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
          let hydratedInFlight = inFlightDispatch || null;
          if (hydratedInFlight && hydratedInFlight.outboxId) {
            const vaultAtts = attachmentVaultMemory.get(hydratedInFlight.outboxId);
            if (Array.isArray(vaultAtts) && vaultAtts.length > 0) {
              hydratedInFlight = { ...hydratedInFlight, attachments: vaultAtts };
            }
          }
          const state = await getDispatcherState();
          sendResponse({ ok: true, inFlightDispatch: hydratedInFlight, state });
          break;
        }

        case 'TICKTOOL_DISPATCH_BLOCKED_ACCOUNT_GATE': {
          const blockedId = message.outboxId;
          const reason = message.reason || 'ACCOUNT_GATE_BLOCKED';
          const detail = message.detail || 'Cuenta de WhatsApp Web o navegador no coincide con la campaña.';
          await chrome.storage.local.remove(['inFlightDispatch']);
          if (blockedId) {
            inFlightOutboxIdsMemory.delete(blockedId);
          }
          await chrome.storage.local.set({ lastGateBlockReason: detail });
          const state = await getDispatcherState();
          sendResponse({ ok: true, blocked: true, reason, detail, state });
          break;
        }

        case 'TICKTOOL_INFLIGHT_COMPLETED': {
          const completedId = message.outboxId;
          const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
          await chrome.storage.local.remove(['inFlightDispatch']);
          if (completedId) {
            inFlightOutboxIdsMemory.delete(completedId);
            attachmentVaultMemory.delete(completedId);
            dispatchedOutboxIdsMemory.add(completedId);
            const nowIso = new Date().toISOString();
            const current = await getDispatcherState();
            const matchedItem = current.outboxQueue.find(i => i.id === completedId);
            const projectId = matchedItem?._projectId || inFlightDispatch?.projectId || 'zentryos';
            const cleanPhone = String(
              matchedItem?.phoneE164 || matchedItem?.phoneDisplay || matchedItem?.phone || inFlightDispatch?.phone || ''
            ).replace(/\D/g, '');
            const contactName = matchedItem?.leadName || inFlightDispatch?.leadName || '';

            await markLocalAndCloudStatus(
              completedId,
              'dispatched',
              {
                dispatchedAt: nowIso,
                watermarkFree: true
              },
              projectId
            );

            await chrome.storage.local.set({
              dailyDispatchedCount: current.dailyDispatchedCount + 1,
              lastDispatchedPhone: cleanPhone ? `+${cleanPhone}` : contactName,
              lastDispatchedAt: nowIso,
              nextDispatchAt: null
            });

            if (matchedItem) {
              const itemHasMedia = Boolean(
                matchedItem.hasCloudDataUrl ||
                (Array.isArray(matchedItem.attachments) && matchedItem.attachments.length > 0) ||
                (Array.isArray(inFlightDispatch?.attachments) && inFlightDispatch.attachments.length > 0)
              );
              logConversationEntryToFirestore(matchedItem, 'outbound', '', { hasMedia: itemHasMedia }).catch(() => {});
            }
          }
          // Programar el siguiente mensaje pendiente ahora que la pestaña quedó libre
          await scheduleNextDispatchIfIdle(false);
          const state = await getDispatcherState();
          sendResponse({ ok: true, state });
          break;
        }

        case 'TICKTOOL_DISPATCH_FAILED': {
          const failedId = message.outboxId;
          const reason = message.reason || 'DISPATCH_ABORTED';
          const { inFlightDispatch } = await chrome.storage.local.get(['inFlightDispatch']);
          await chrome.storage.local.remove(['inFlightDispatch']);
          if (failedId) {
            inFlightOutboxIdsMemory.delete(failedId);
            const nowIso = new Date().toISOString();
            const current = await getDispatcherState();
            const matchedItem = current.outboxQueue.find(i => i.id === failedId);
            const projectId = matchedItem?._projectId || inFlightDispatch?.projectId || 'zentryos';

            if (
              reason === 'INVALID_PHONE_NUMBER' ||
              reason === 'MEDIA_MODAL_NOT_OPENED' ||
              reason === 'CLOUD_ATTACHMENT_FETCH_FAILED'
            ) {
              attachmentVaultMemory.delete(failedId);
              const failureMessages = {
                INVALID_PHONE_NUMBER: 'Número de teléfono no válido en WhatsApp Web',
                MEDIA_MODAL_NOT_OPENED: 'El visor multimedia de WhatsApp Web nunca abrió para enviar el adjunto',
                CLOUD_ATTACHMENT_FETCH_FAILED: 'No se pudo descargar el adjunto desde Firestore'
              };
              await markLocalAndCloudStatus(
                failedId,
                'not_finished',
                {
                  failedAt: nowIso,
                  errorReason: String(reason),
                  failureReason: failureMessages[reason] || String(reason)
                },
                projectId
              );
            } else {
              // Error transitorio (timeout / botón no confirmó): mantener en 'pending' con registro de error
              // o marcar 'not_finished' tras 2 intentos para no bloquear el resto de la campaña
              const retryCount = Number(matchedItem?.retryCount || 0) + 1;
              if (retryCount >= 2) {
                attachmentVaultMemory.delete(failedId);
                await markLocalAndCloudStatus(
                  failedId,
                  'not_finished',
                  {
                    failedAt: nowIso,
                    retryCount,
                    errorReason: String(reason),
                    failureReason: `No se pudo confirmar envío en WhatsApp Web (${reason})`
                  },
                  projectId
                );
              } else {
                const retryAt = Date.now() + 15000;
                const updatedQueue = current.outboxQueue.map(item =>
                  item.id === failedId
                    ? { ...item, retryCount, lastError: reason, scheduledFor: retryAt }
                    : item
                );
                await chrome.storage.local.set({ outboxQueue: updatedQueue });
              }
            }
          }
          await scheduleNextDispatchIfIdle(false);
          const state = await getDispatcherState();
          sendResponse({ ok: true, state });
          break;
        }

        case 'TICKTOOL_TEST_SEND_NOW': {
          const cleanPhone = String(message.phone || '').replace(/\D/g, '');
          const contactName = String(message.leadName || message.contactName || 'Prueba Tick Tool').trim();
          const rawAttachments = Array.isArray(message.attachments) ? message.attachments : [];
          const hasRawAttachments = rawAttachments.length > 0 || Boolean(message.hasCloudDataUrl);
          const cleanMessage = stripAnyWatermark(
            message.captionless
              ? ''
              : message.message !== undefined && message.message !== null
                ? message.message
                : hasRawAttachments
                  ? ''
                  : 'Hola 👋, prueba de conexión automática desde Zentry Tick Tool (Sin marca de agua).'
          );
          const itemId = message.id || `direct_${Date.now()}`;
          const lightAttachments = stripHeavyAttachmentsForQueue(rawAttachments, itemId);
          const envTest = detectBrowserEnvironment();
          const senderAccTest = resolveItemSenderAccount({
            senderAccountId: message.senderAccountId,
            senderPhone: message.senderPhone,
            senderBrowser: message.senderBrowser || (envTest.browser === 'edge' ? 'edge' : 'chrome')
          });
          const testItem = {
            id: itemId,
            campaignId: message.campaignId || 'direct_individual',
            campaignName: message.campaignName || 'Envío Individual Directo',
            senderAccountId: senderAccTest.id,
            senderPhone: senderAccTest.phone,
            senderPhoneDisplay: senderAccTest.phoneDisplay,
            senderLabel: senderAccTest.label,
            senderBrowser: senderAccTest.browser,
            senderBrowserLabel: senderAccTest.browserLabel,
            leadName: contactName,
            phoneDisplay: cleanPhone || contactName,
            phoneE164: cleanPhone.length === 9 && cleanPhone.startsWith('9') ? `51${cleanPhone}` : cleanPhone,
            mode: message.mode || (cleanPhone ? 'PHONE_URL' : 'SEARCH_CONTACT_NAME'),
            stepOrder: 0,
            stepLabel: 'Envío Individual',
            messageBody: cleanMessage,
            renderedMessage: cleanMessage,
            captionless: Boolean(message.captionless || (!cleanMessage && hasRawAttachments)),
            hasCloudDataUrl: Boolean(message.hasCloudDataUrl || lightAttachments.some(a => a && a.hasCloudDataUrl)),
            attachments: lightAttachments,
            scheduledFor: message.scheduledFor || new Date().toISOString(),
            status: 'pending',
            stopOnReply: true,
            watermarkFree: true,
            operatorId: message.operatorId || ''
          };
          const current = await getDispatcherState();
          // Evitar duplicar si el mismo ID ya existe en la cola
          const filteredQueue = current.outboxQueue.filter(i => i.id !== testItem.id);
          await chrome.storage.local.set({
            outboxQueue: sanitizeQueueAttachmentsForStorage([testItem, ...filteredQueue]),
            isPaused: false
          });
          // Registrar también en Firestore whatsapp_outbox para que aparezca en todas las vistas de Cola Outbox
          createFirestoreOutboxDoc(testItem).catch(() => {});

          const schedMs = parseScheduledTimeMs(testItem.scheduledFor);
          let result = { ok: true, scheduled: true };
          if (schedMs <= Date.now() + 3000) {
            result = await processNextOutboxItem(true);
          } else {
            await scheduleNextDispatchIfIdle(false);
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, ...result, state: updatedState });
          break;
        }

        case 'TICKTOOL_SCHEDULE_INCHAT_MESSAGE': {
          const cleanPhone = String(message.phone || '').replace(/\D/g, '');
          const cleanMessage = stripAnyWatermark(message.message || '');
          const itemId = message.id || `inchat_${Date.now()}`;
          const rawAttachments = Array.isArray(message.attachments) ? message.attachments : [];
          const lightAttachments = stripHeavyAttachmentsForQueue(rawAttachments, itemId);
          const isImmediateInChat = Boolean(message.dispatchedDirectly);
          const nowIso = new Date().toISOString();
          const envInChat = detectBrowserEnvironment();
          const senderAccInChat = resolveItemSenderAccount({
            senderAccountId: message.senderAccountId,
            senderPhone: message.senderPhone,
            senderBrowser: message.senderBrowser || (envInChat.browser === 'edge' ? 'edge' : 'chrome')
          });
          const schedItem = {
            id: itemId,
            campaignId: 'inchat_overlay',
            campaignName: 'Envío desde WhatsApp Web Overlay',
            senderAccountId: senderAccInChat.id,
            senderPhone: senderAccInChat.phone,
            senderPhoneDisplay: senderAccInChat.phoneDisplay,
            senderLabel: senderAccInChat.label,
            senderBrowser: senderAccInChat.browser,
            senderBrowserLabel: senderAccInChat.browserLabel,
            leadName: message.leadName || 'Chat Activo',
            phoneDisplay: cleanPhone || message.leadName || 'Chat Activo',
            phoneE164: cleanPhone.length === 9 && cleanPhone.startsWith('9') ? `51${cleanPhone}` : cleanPhone,
            mode: message.mode || (cleanPhone ? 'PHONE_URL' : 'SEARCH_CONTACT_NAME'),
            stepOrder: 0,
            stepLabel: 'Overlay WS Web',
            messageBody: cleanMessage,
            renderedMessage: cleanMessage,
            attachments: lightAttachments,
            scheduledFor: message.scheduledFor
              ? new Date(parseScheduledTimeMs(message.scheduledFor)).toISOString()
              : nowIso,
            status: isImmediateInChat ? 'dispatched' : 'pending',
            dispatchedAt: isImmediateInChat ? nowIso : null,
            stopOnReply: true,
            watermarkFree: true
          };
          if (isImmediateInChat) {
            dispatchedOutboxIdsMemory.add(itemId);
          }
          const current = await getDispatcherState();
          const filteredQueue = current.outboxQueue.filter(i => i.id !== schedItem.id);
          await chrome.storage.local.set({
            outboxQueue: [schedItem, ...filteredQueue],
            isPaused: false,
            dailyDispatchedCount: isImmediateInChat
              ? current.dailyDispatchedCount + 1
              : current.dailyDispatchedCount,
            lastDispatchedPhone: isImmediateInChat
              ? cleanPhone ? `+${cleanPhone}` : schedItem.leadName
              : current.lastDispatchedPhone,
            lastDispatchedAt: isImmediateInChat ? nowIso : current.lastDispatchedAt
          });
          // Registrar inmediatamente en Firestore whatsapp_outbox para que aparezca en la Cola Outbox de QZ-Hub y Zentry CRM
          await createFirestoreOutboxDoc(schedItem);

          if (!isImmediateInChat) {
            await scheduleNextDispatchIfIdle(false);
          }
          const updatedState = await getDispatcherState();
          sendResponse({ ok: true, id: itemId, state: updatedState });
          break;
        }

        default:
          sendResponse({ ok: false, error: 'Unknown message type' });
      }
    } catch (err) {
      sendResponse({ ok: false, error: String(err) });
    }
  })();
  return true; // Respuesta asíncrona
});
