/**
 * Zentry Tick Tool — Extension Popup Controller (popup.js)
 * Muestra en tiempo real:
 * - "WhatsApp Web Conectado" / "WhatsApp Web Desconectado"
 * - "Campaña Activa"
 * - "Lote en Progreso (X/35)"
 * - Botón de Pausa de Emergencia y acciones de sincronización con Firestore
 */

document.addEventListener('DOMContentLoaded', () => {
  const browserBadge = document.getElementById('browserBadge');
  const browserLabelText = document.getElementById('browserLabelText');
  const expectedAccountLabel = document.getElementById('expectedAccountLabel');
  const gateAlertBox = document.getElementById('gateAlertBox');
  const waConnectionBadge = document.getElementById('waConnectionBadge');
  const waConnectionText = document.getElementById('waConnectionText');
  const activeCampaignLabel = document.getElementById('activeCampaignLabel');
  const batchProgressTitle = document.getElementById('batchProgressTitle');
  const batchPercentLabel = document.getElementById('batchPercentLabel');
  const batchProgressBar = document.getElementById('batchProgressBar');
  const lastJitterLabel = document.getElementById('lastJitterLabel');

  const countPending = document.getElementById('countPending');
  const countDispatched = document.getElementById('countDispatched');
  const countReplied = document.getElementById('countReplied');
  const countCancelled = document.getElementById('countCancelled');

  const emergencyPauseBtn = document.getElementById('emergencyPauseBtn');
  const emergencyPauseText = document.getElementById('emergencyPauseText');
  const syncFirestoreBtn = document.getElementById('syncFirestoreBtn');
  const dispatchNextBtn = document.getElementById('dispatchNextBtn');
  const openHubBtn = document.getElementById('openHubBtn');
  const footerStatusText = document.getElementById('footerStatusText');

  function renderState(state) {
    if (!state) return;

    // 1. Criterio 1 (Navegador) + Criterio 2 (Cuenta Asignada vs Detectada)
    const browserLabel = state.browserLabel || 'Navegador';
    if (browserLabelText) browserLabelText.textContent = browserLabel;
    if (browserBadge) {
      browserBadge.className =
        state.browserType === 'chrome' || state.browserType === 'edge'
          ? 'status-pill browser-pill'
          : 'status-pill blocked';
    }
    if (expectedAccountLabel) {
      expectedAccountLabel.textContent = state.expectedPhoneDisplay
        ? `${state.expectedPhoneDisplay}`
        : 'Sin cuenta asignada';
    }

    if (state.verificationStatus === 'verified') {
      waConnectionBadge.className = 'status-pill connected';
      waConnectionText.textContent = `✓ ${state.sessionPhoneDisplay || state.expectedPhoneDisplay}`;
      if (gateAlertBox) {
        gateAlertBox.className = 'gate-alert';
        gateAlertBox.textContent = '';
      }
    } else if (state.verificationStatus === 'mismatch' || state.verificationStatus === 'unsupported_browser') {
      waConnectionBadge.className = 'status-pill blocked';
      waConnectionText.textContent = state.sessionPhoneDisplay
        ? `🛑 ${state.sessionPhoneDisplay}`
        : '🛑 Cuenta Incorrecta';
      if (gateAlertBox) {
        gateAlertBox.className = 'gate-alert visible';
        gateAlertBox.textContent = `🛑 ${state.verificationReason || 'Bloqueo anti-cruce activo.'}`;
      }
    } else if (state.waConnected) {
      waConnectionBadge.className = 'status-pill disconnected';
      waConnectionText.textContent = '⏳ Detectando número...';
      if (gateAlertBox) {
        gateAlertBox.className = 'gate-alert';
        gateAlertBox.textContent = '';
      }
    } else {
      waConnectionBadge.className = 'status-pill disconnected';
      waConnectionText.textContent = 'WhatsApp Web No Abierto';
      if (gateAlertBox) {
        gateAlertBox.className = 'gate-alert';
        gateAlertBox.textContent = '';
      }
    }

    // 2. Campaña Activa
    activeCampaignLabel.textContent = state.activeCampaignName || 'Sin campaña activa';

    // 3. Lote en Progreso (X/35)
    const sentToday = Number(state.dailyDispatchedCount) || 0;
    const dailyLimit = Number(state.dailyLimit) || 35;
    const pct = Math.min(100, Math.round((sentToday / dailyLimit) * 100));

    batchProgressTitle.textContent = `Lote en Progreso (${sentToday}/${dailyLimit})`;
    batchPercentLabel.textContent = `${pct}%`;
    batchProgressBar.style.width = `${pct}%`;

    if (state.lastJitterMs) {
      lastJitterLabel.textContent = `Jitter: ${Math.round(state.lastJitterMs / 1000)}s`;
    } else {
      lastJitterLabel.textContent = 'Jitter: 45s-110s';
    }

    // 4. Conteo de estados en `whatsapp_outbox` (pendientes filtrados por este navegador)
    const queue = Array.isArray(state.outboxQueue) ? state.outboxQueue : [];
    const thisBrowserPending =
      typeof state.pendingForThisBrowserCount === 'number'
        ? state.pendingForThisBrowserCount
        : queue.filter(i => i.status === 'pending').length;
    countPending.textContent = thisBrowserPending;
    countDispatched.textContent = queue.filter(i => i.status === 'dispatched').length;
    countReplied.textContent = queue.filter(i => i.status === 'replied').length;
    countCancelled.textContent = queue.filter(i => i.status === 'cancelled').length;

    // 5. Botón de Pausa de Emergencia
    if (state.isPaused) {
      emergencyPauseBtn.className = 'btn-emergency resume';
      emergencyPauseText.textContent = 'REANUDAR DESPACHO (PAUSADO)';
      footerStatusText.textContent = '⏸ Cola en pausa de emergencia. Ningún mensaje saldrá.';
    } else {
      emergencyPauseBtn.className = 'btn-emergency pause';
      emergencyPauseText.textContent = 'PAUSA DE EMERGENCIA';
      if (state.nextDispatchAt) {
        const nextTime = new Date(state.nextDispatchAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        footerStatusText.textContent = `⏱ Próximo envío programado con jitter a las ${nextTime}`;
      } else {
        footerStatusText.textContent = 'Detector Inbound Activo: detiene follow-ups si el lead responde.';
      }
    }
  }

  function refreshStatus() {
    chrome.runtime.sendMessage({ type: 'TICKTOOL_GET_STATUS' }, response => {
      if (response && response.state) {
        renderState(response.state);
      }
    });
  }

  emergencyPauseBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'TICKTOOL_TOGGLE_PAUSE' }, response => {
      if (response && response.state) {
        renderState(response.state);
      }
    });
  });

  syncFirestoreBtn.addEventListener('click', () => {
    footerStatusText.textContent = 'Sincronizando cola...';
    chrome.runtime.sendMessage({ type: 'TICKTOOL_SYNC_NOW' }, response => {
      if (response && response.state) {
        renderState(response.state);
        if (response.source === 'web') {
          footerStatusText.textContent = `✅ Sincronizados ${response.count || 0} registros en vivo desde zentry-erp.web.app.`;
        } else if (response.firestoreError) {
          footerStatusText.textContent = `⚠️ Cuota diaria Firebase (${response.firestoreError}). Abre zentry-erp.web.app para sincronizar en vivo.`;
        } else {
          footerStatusText.textContent = `✅ Sincronizados ${response.count || 0} registros desde zentryos.`;
        }
      }
    });
  });

  dispatchNextBtn.addEventListener('click', () => {
    footerStatusText.textContent = 'Verificando navegador y cuenta antes de despachar...';
    chrome.runtime.sendMessage({ type: 'TICKTOOL_DISPATCH_NEXT_NOW' }, response => {
      if (response && response.state) {
        renderState(response.state);
      }
      if (response && response.blockedByAccountGate) {
        footerStatusText.textContent = `🛑 ${response.detail || 'Bloqueado por verificación de cuenta.'}`;
      } else if (response && !response.ok && response.reason === 'NO_READY_ITEMS') {
        footerStatusText.textContent = 'Sin mensajes pendientes listos para este navegador.';
      }
    });
  });

  openHubBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://zentry-erp.web.app/' });
  });

  refreshStatus();
});
