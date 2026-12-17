/**
 * Zentry Tick Tool — MAIN World Bridge (CSP-compliant via Manifest V3 world: "MAIN")
 * 1. Evita ventanas de explorador de archivos nativas al inyectar adjuntos en WhatsApp Web.
 * 2. Detecta la identidad real de la cuenta WhatsApp Web activa (número PN incluso en sesiones @lid)
 *    para el blindaje dual Navegador (Chrome/Edge) + Número antes de despachar campañas.
 */
(function () {
  if (window.__zentryMainWorldBridgeReady) {
    if (typeof window.__zentryProbeWaIdentity === 'function') {
      try {
        window.__zentryProbeWaIdentity();
      } catch (_) {}
    }
    return;
  }
  window.__zentryMainWorldBridgeReady = true;

  const origInputClick = HTMLInputElement.prototype.click;
  window.__zentryCapturedFileInput = null;
  window.__zentrySuppressNativeFilePicker = false;

  HTMLInputElement.prototype.click = function () {
    if (window.__zentrySuppressNativeFilePicker && this.type === 'file' && this.id !== 'ztt-modal-files') {
      window.__zentryCapturedFileInput = this;
      return;
    }
    return origInputClick.apply(this, arguments);
  };

  window.addEventListener('zentry-ticktool-assign-input-files', function () {
    try {
      const inp = window.__zentryCapturedFileInput;
      if (inp) {
        inp.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
        inp.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
      }
    } catch (e) {}
  });

  // ── DETECTOR DE IDENTIDAD DE CUENTA WHATSAPP WEB (PN REAL + LID SAFE) ──────
  function parseWidEntry(rawVal) {
    if (!rawVal) return { phone: '', rawWid: '', isLid: false };
    let str = '';
    if (typeof rawVal === 'string') {
      str = rawVal.replace(/^["']|["']$/g, '').trim();
    } else if (typeof rawVal === 'object') {
      if (rawVal._serialized) {
        str = String(rawVal._serialized).trim();
      } else if (rawVal.user) {
        str = `${rawVal.user}@${rawVal.server || 'c.us'}`;
      }
    }
    if (!str) return { phone: '', rawWid: '', isLid: false };

    const isLid = /@lid\b/i.test(str);
    const beforeAt = str.split('@')[0] || '';
    const basePart = beforeAt.split(':')[0] || '';
    const digits = basePart.replace(/\D/g, '');

    if (isLid) {
      return { phone: '', rawWid: str, isLid: true };
    }
    if (digits.length >= 8 && digits.length <= 15) {
      return { phone: digits, rawWid: str, isLid: false };
    }
    return { phone: '', rawWid: str, isLid: false };
  }

  function resolveWhatsAppIdentity() {
    let fallbackLid = { phone: '', rawWid: '', isLid: false, source: '' };

    const accept = (entry, source) => {
      if (entry && entry.phone) {
        return { ...entry, source };
      }
      if (entry && entry.isLid && !fallbackLid.rawWid) {
        fallbackLid = { ...entry, source };
      }
      return null;
    };

    // 1. Meta Comet / WhatsApp Web module loader (resuelve PN real incluso si last-wid-md es @lid)
    if (typeof window.require === 'function') {
      const moduleCandidates = [
        'WAWebUserPrefsMeUser',
        'WAWebConnModel',
        'WAWebUserPrefsGeneral'
      ];
      for (const modName of moduleCandidates) {
        try {
          const mod = window.require(modName);
          if (!mod) continue;

          if (typeof mod.getMaybeMePnUser === 'function') {
            const found = accept(parseWidEntry(mod.getMaybeMePnUser()), `${modName}.getMaybeMePnUser`);
            if (found) return found;
          }
          if (typeof mod.getMePNandLIDWids === 'function') {
            const pair = mod.getMePNandLIDWids();
            if (pair) {
              const found = accept(parseWidEntry(pair.pn || pair.phone || pair.me), `${modName}.getMePNandLIDWids`);
              if (found) return found;
            }
          }
          if (typeof mod.getMaybeMeUser === 'function') {
            const found = accept(parseWidEntry(mod.getMaybeMeUser()), `${modName}.getMaybeMeUser`);
            if (found) return found;
          }
          if (mod.Conn && mod.Conn.wid) {
            const found = accept(parseWidEntry(mod.Conn.wid), `${modName}.Conn.wid`);
            if (found) return found;
          }
          if (mod.default) {
            if (typeof mod.default.getMaybeMePnUser === 'function') {
              const found = accept(parseWidEntry(mod.default.getMaybeMePnUser()), `${modName}.default.getMaybeMePnUser`);
              if (found) return found;
            }
            if (mod.default.wid) {
              const found = accept(parseWidEntry(mod.default.wid), `${modName}.default.wid`);
              if (found) return found;
            }
          }
        } catch (_) {}
      }
    }

    // 2. window.Store (si está expuesto en el cliente)
    try {
      if (window.Store) {
        if (window.Store.User && typeof window.Store.User.getMaybeMePnUser === 'function') {
          const found = accept(parseWidEntry(window.Store.User.getMaybeMePnUser()), 'Store.User.getMaybeMePnUser');
          if (found) return found;
        }
        if (window.Store.Conn && window.Store.Conn.wid) {
          const found = accept(parseWidEntry(window.Store.Conn.wid), 'Store.Conn.wid');
          if (found) return found;
        }
        if (window.Store.User && typeof window.Store.User.getMaybeMeUser === 'function') {
          const found = accept(parseWidEntry(window.Store.User.getMaybeMeUser()), 'Store.User.getMaybeMeUser');
          if (found) return found;
        }
      }
    } catch (_) {}

    // 3. localStorage estándar de WhatsApp Web (last-wid-md / last-wid)
    try {
      const lsKeys = ['last-wid-md', 'last-wid'];
      for (const k of lsKeys) {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const found = accept(parseWidEntry(raw), `localStorage.${k}`);
        if (found) return found;
      }
    } catch (_) {}

    return fallbackLid;
  }

  function broadcastWaIdentity() {
    try {
      const info = resolveWhatsAppIdentity();
      if (info && (info.phone || info.rawWid)) {
        if (info.phone) {
          document.documentElement.setAttribute('data-zentry-wa-phone', info.phone);
        } else {
          document.documentElement.removeAttribute('data-zentry-wa-phone');
        }
        if (info.rawWid) {
          document.documentElement.setAttribute('data-zentry-wa-wid', info.rawWid);
        }
        document.documentElement.setAttribute('data-zentry-wa-islid', info.isLid ? '1' : '0');
        document.documentElement.setAttribute('data-zentry-wa-source', info.source || '');

        window.postMessage(
          {
            type: 'ZENTRY_WA_IDENTITY_REPORT',
            phone: info.phone || '',
            rawWid: info.rawWid || '',
            isLid: Boolean(info.isLid),
            source: info.source || '',
            timestamp: Date.now()
          },
          '*'
        );
      }
    } catch (_) {}
  }

  window.__zentryProbeWaIdentity = broadcastWaIdentity;

  window.addEventListener('message', function (event) {
    if (event.source === window && event.data && event.data.type === 'ZENTRY_WA_IDENTITY_PROBE_REQUEST') {
      broadcastWaIdentity();
    }
  });

  broadcastWaIdentity();
  setInterval(broadcastWaIdentity, 3000);
})();
