// ==============================================================================
// QUARZ REMOTE v1.0 — Trackpad Wi-Fi para PC & Control Puente Android TV
// ==============================================================================
import './styles/quarz-remote.css';

let _ws = null;
let _mode = 'pc'; // 'pc' | 'tv'
let _sensitivity = parseFloat(localStorage.getItem('qz_remote_sens') || '1.8');

const STORAGE_PC_HOST = 'qz_remote_pc_host';
const STORAGE_PC_PORT = 'qz_remote_pc_port';
const STORAGE_TV_IP = 'qz_remote_tv_ip';

function sendPayload(obj) {
  if (_ws && _ws.readyState === WebSocket.OPEN) {
    _ws.send(JSON.stringify(obj));
    return true;
  }
  return false;
}

export function renderQuarzRemote() {
  const workspace = document.querySelector('.workspace');
  if (workspace) workspace.classList.add('full-width-view');

  const banner = document.getElementById('page-banner');
  if (banner) banner.style.background = 'linear-gradient(135deg, #0f172a 0%, #111111 55%, #1e293b 100%)';
  const icon = document.getElementById('page-icon');
  if (icon) icon.textContent = '🖱️';
  const title = document.getElementById('page-title');
  if (title) title.textContent = 'QUARZ REMOTE — PC & TV';
  const props = document.getElementById('properties-block');
  if (props) props.style.display = 'none';

  const container = document.getElementById('workspace-content');
  if (!container) return;

  const savedHost = localStorage.getItem(STORAGE_PC_HOST) || '192.168.1.10';
  const savedPort = localStorage.getItem(STORAGE_PC_PORT) || '8765';
  const savedTvIp = localStorage.getItem(STORAGE_TV_IP) || '';

  container.innerHTML = `
    <div class="qz-remote-shell">
      <!-- Downloadable PC Bridge Banner -->
      <div class="qz-remote-download-card">
        <div class="qz-remote-download-info">
          <h4>QUARZ REMOTE BRIDGE v1.0 (PC Windows)</h4>
          <p>Descarga el paquete ligero para tu computadora, descomprímelo y ejecuta <strong>Quarz-Remote.bat</strong> para enlazar tu tablet por Wi-Fi.</p>
        </div>
        <a href="/downloads/Quarz-Remote-PC.zip" download="Quarz-Remote-PC.zip" class="qz-remote-btn gold">
          ⬇️ Descargar Quarz Remote (PC)
        </a>
      </div>

      <!-- Connection Topbar -->
      <div class="qz-remote-topbar">
        <div class="qz-remote-conn-group">
          <span class="qz-remote-status">
            <span id="qz-rem-dot" class="qz-remote-dot"></span>
            <span id="qz-rem-status">Desconectado</span>
          </span>
          <input id="qz-rem-host" class="qz-remote-input" type="text" value="${savedHost}" placeholder="IP Wi-Fi PC (ej. 192.168.1.15)" />
          <input id="qz-rem-port" class="qz-remote-input port" type="text" value="${savedPort}" placeholder="8765" />
          <button type="button" id="qz-rem-connect" class="qz-remote-btn gold">🔌 Conectar</button>
        </div>

        <div class="qz-remote-mode-bar">
          <div class="qz-remote-tabs">
            <button type="button" class="qz-remote-tab ${_mode === 'pc' ? 'active' : ''}" data-mode="pc">💻 PC</button>
            <button type="button" class="qz-remote-tab ${_mode === 'tv' ? 'active' : ''}" data-mode="tv">📺 TV</button>
          </div>
          <label class="qz-remote-sens">
            Sens:
            <input id="qz-rem-sens" type="range" min="0.8" max="4.0" step="0.2" value="${_sensitivity}" />
          </label>
        </div>
      </div>

      <div id="qz-rem-feedback" class="qz-remote-feedback"></div>

      <!-- PC Panel -->
      <div id="qz-rem-pc-panel" style="display:${_mode === 'pc' ? 'flex' : 'none'}; flex-direction:column; gap:12px;">
        <div id="qz-rem-trackpad" class="qz-remote-trackpad">
          <div class="qz-remote-trackpad-hint">
            <strong>QUARZ TRACKPAD</strong>
            <span>1 dedo: mover / tap clic izq • 2 dedos: scroll / tap clic der</span>
          </div>
        </div>

        <div class="qz-remote-click-row">
          <button type="button" id="qz-rem-left-click" class="qz-remote-click-btn">CLIC IZQUIERDO</button>
          <button type="button" id="qz-rem-right-click" class="qz-remote-click-btn">CLIC DERECHO</button>
        </div>

        <div class="qz-remote-keyboard-bar">
          <input id="qz-rem-text-pc" class="qz-remote-input" type="text" placeholder="Escribe texto para enviar a la PC..." />
          <button type="button" id="qz-rem-send-pc" class="qz-remote-btn gold">Enviar</button>
        </div>

        <div class="qz-remote-quick-grid">
          <button type="button" class="qz-remote-btn" data-pc-key="Enter">↵ Enter</button>
          <button type="button" class="qz-remote-btn" data-pc-key="Backspace">⌫ Borrar</button>
          <button type="button" class="qz-remote-btn" data-pc-key="Escape">Esc</button>
          <button type="button" class="qz-remote-btn" data-pc-key="VolumeDown">🔉 Vol -</button>
          <button type="button" class="qz-remote-btn" data-pc-key="VolumeUp">🔊 Vol +</button>
          <button type="button" class="qz-remote-btn" data-pc-key="VolumeMute">🔇 Mute</button>
          <button type="button" class="qz-remote-btn" data-pc-key="MediaPlayPause">⏯ Play/Pausa</button>
          <button type="button" class="qz-remote-btn" data-pc-combo="Alt,Tab">⧉ Alt+Tab</button>
          <button type="button" class="qz-remote-btn" data-pc-key="Win">⊞ Inicio</button>
        </div>
      </div>

      <!-- TV Panel -->
      <div id="qz-rem-tv-panel" class="qz-remote-tv-panel" style="display:${_mode === 'tv' ? 'flex' : 'none'};">
        <div class="qz-remote-keyboard-bar">
          <input id="qz-rem-tv-ip" class="qz-remote-input" type="text" value="${savedTvIp}" placeholder="IP de Android TV (ej. 192.168.1.50)" />
          <button type="button" id="qz-rem-tv-connect" class="qz-remote-btn gold">📡 Vincular TV</button>
        </div>

        <div class="qz-remote-dpad">
          <div></div>
          <button type="button" class="qz-remote-dpad-btn" data-tv-key="up">▲</button>
          <div></div>
          <button type="button" class="qz-remote-dpad-btn" data-tv-key="left">◀</button>
          <button type="button" class="qz-remote-dpad-btn ok" data-tv-key="ok">OK</button>
          <button type="button" class="qz-remote-dpad-btn" data-tv-key="right">▶</button>
          <div></div>
          <button type="button" class="qz-remote-dpad-btn" data-tv-key="down">▼</button>
          <div></div>
        </div>

        <div class="qz-remote-quick-grid">
          <button type="button" class="qz-remote-btn" data-tv-key="back">↩ Atrás</button>
          <button type="button" class="qz-remote-btn" data-tv-key="home">🏠 Home</button>
          <button type="button" class="qz-remote-btn" data-tv-key="vol_down">🔉 Vol -</button>
          <button type="button" class="qz-remote-btn" data-tv-key="vol_up">🔊 Vol +</button>
          <button type="button" class="qz-remote-btn" data-tv-key="mute">🔇 Mute</button>
          <button type="button" class="qz-remote-btn" data-tv-key="play_pause">⏯ Play/Pausa</button>
          <button type="button" class="qz-remote-btn" data-tv-key="power">⏻ Power</button>
        </div>

        <div class="qz-remote-keyboard-bar">
          <input id="qz-rem-text-tv" class="qz-remote-input" type="text" placeholder="Escribe búsqueda para enviar a la TV..." />
          <button type="button" id="qz-rem-send-tv" class="qz-remote-btn gold">Enviar a TV</button>
        </div>
      </div>
    </div>
  `;

  setupQuarzRemoteEvents();
}

function setStatus(state, text) {
  const dot = document.getElementById('qz-rem-dot');
  const label = document.getElementById('qz-rem-status');
  if (dot) {
    dot.classList.remove('connected', 'connecting');
    if (state === 'connected') dot.classList.add('connected');
    if (state === 'connecting') dot.classList.add('connecting');
  }
  if (label) label.textContent = text;
}

function setFeedback(msg) {
  const el = document.getElementById('qz-rem-feedback');
  if (el) el.textContent = msg;
}

function connectBridge() {
  const hostEl = document.getElementById('qz-rem-host');
  const portEl = document.getElementById('qz-rem-port');
  const host = (hostEl?.value || '').trim();
  const port = (portEl?.value || '8765').trim();
  if (!host) {
    setFeedback('Ingresa la IP local Wi-Fi de tu PC.');
    return;
  }

  localStorage.setItem(STORAGE_PC_HOST, host);
  localStorage.setItem(STORAGE_PC_PORT, port);

  if (_ws) {
    try { _ws.close(); } catch (_) {}
    _ws = null;
  }

  setStatus('connecting', 'Conectando...');
  setFeedback(`Conectando a ws://${host}:${port} ...`);

  try {
    _ws = new WebSocket(`ws://${host}:${port}`);
  } catch (err) {
    setStatus('disconnected', 'Bloqueado (HTTPS)');
    setFeedback('El navegador bloqueó ws:// desde HTTPS. Permite "Contenido no seguro" en los ajustes del sitio para qzhub.web.app.');
    return;
  }

  _ws.onopen = () => {
    setStatus('connected', `Conectado (${host})`);
    setFeedback('Puente Quarz Remote activo.');
  };

  _ws.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);
      if (data.type === 'tv_status') {
        setFeedback(data.ok ? `TV vinculada: ${data.tv_ip}` : `TV: ${data.message}`);
      } else if (data.type === 'tv_error') {
        setFeedback(`Error TV: ${data.message}`);
      }
    } catch (_) {}
  };

  _ws.onerror = () => {
    setStatus('disconnected', 'Error de conexión');
    setFeedback('No se pudo conectar. Verifica que Quarz-Remote.bat esté abierto en tu PC y en la misma red Wi-Fi.');
  };

  _ws.onclose = () => {
    setStatus('disconnected', 'Desconectado');
  };
}

function setupQuarzRemoteEvents() {
  document.getElementById('qz-rem-connect')?.addEventListener('click', connectBridge);

  document.getElementById('qz-rem-sens')?.addEventListener('input', (e) => {
    _sensitivity = parseFloat(e.target.value);
    localStorage.setItem('qz_remote_sens', String(_sensitivity));
  });

  // Mode switcher
  document.querySelectorAll('.qz-remote-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      _mode = btn.dataset.mode;
      document.querySelectorAll('.qz-remote-tab').forEach((b) => b.classList.toggle('active', b === btn));
      const pcPanel = document.getElementById('qz-rem-pc-panel');
      const tvPanel = document.getElementById('qz-rem-tv-panel');
      if (pcPanel) pcPanel.style.display = _mode === 'pc' ? 'flex' : 'none';
      if (tvPanel) tvPanel.style.display = _mode === 'tv' ? 'flex' : 'none';
    });
  });

  // Trackpad touch gestures
  const pad = document.getElementById('qz-rem-trackpad');
  if (pad) {
    let lastX = 0;
    let lastY = 0;
    let touchStartTime = 0;
    let moved = false;
    let maxTouches = 0;
    let lastTapTime = 0;

    pad.addEventListener('touchstart', (e) => {
      e.preventDefault();
      touchStartTime = Date.now();
      moved = false;
      maxTouches = Math.max(maxTouches, e.touches.length);
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
    }, { passive: false });

    pad.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const t = e.touches[0];
      const dx = t.clientX - lastX;
      const dy = t.clientY - lastY;
      lastX = t.clientX;
      lastY = t.clientY;

      if (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5) moved = true;

      if (e.touches.length === 1) {
        sendPayload({
          target: 'pc',
          action: 'move',
          dx: Math.round(dx * _sensitivity),
          dy: Math.round(dy * _sensitivity)
        });
      } else if (e.touches.length >= 2) {
        sendPayload({
          target: 'pc',
          action: 'scroll',
          dy: Math.round(-dy * 4)
        });
      }
    }, { passive: false });

    pad.addEventListener('touchend', (e) => {
      e.preventDefault();
      if (e.touches.length === 0) {
        const dt = Date.now() - touchStartTime;
        if (!moved && dt < 240) {
          if (maxTouches >= 2) {
            sendPayload({ target: 'pc', action: 'click', button: 'right' });
          } else {
            const now = Date.now();
            const isDouble = now - lastTapTime < 280;
            lastTapTime = now;
            sendPayload({ target: 'pc', action: 'click', button: 'left', double: isDouble });
          }
        }
        maxTouches = 0;
      }
    }, { passive: false });
  }

  // Click buttons
  document.getElementById('qz-rem-left-click')?.addEventListener('click', () => {
    sendPayload({ target: 'pc', action: 'click', button: 'left' });
  });
  document.getElementById('qz-rem-right-click')?.addEventListener('click', () => {
    sendPayload({ target: 'pc', action: 'click', button: 'right' });
  });

  // PC Keyboard & Quick keys
  const sendPcText = () => {
    const inp = document.getElementById('qz-rem-text-pc');
    if (inp && inp.value) {
      sendPayload({ target: 'pc', action: 'text', text: inp.value });
      inp.value = '';
    }
  };
  document.getElementById('qz-rem-send-pc')?.addEventListener('click', sendPcText);
  document.getElementById('qz-rem-text-pc')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendPcText();
      sendPayload({ target: 'pc', action: 'key', key: 'Enter' });
    }
  });

  document.querySelectorAll('[data-pc-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendPayload({ target: 'pc', action: 'key', key: btn.dataset.pcKey });
    });
  });

  document.querySelectorAll('[data-pc-combo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendPayload({ target: 'pc', action: 'combo', keys: btn.dataset.pcCombo.split(',') });
    });
  });

  // TV Controls
  document.getElementById('qz-rem-tv-connect')?.addEventListener('click', () => {
    const ip = (document.getElementById('qz-rem-tv-ip')?.value || '').trim();
    if (!ip) return;
    localStorage.setItem(STORAGE_TV_IP, ip);
    if (!sendPayload({ target: 'tv', action: 'connect', ip })) {
      setFeedback('Primero conecta la tablet a tu PC arriba.');
    } else {
      setFeedback(`Vinculando TV en ${ip}...`);
    }
  });

  document.querySelectorAll('[data-tv-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendPayload({ target: 'tv', action: 'key', key: btn.dataset.tvKey });
    });
  });

  const sendTvText = () => {
    const inp = document.getElementById('qz-rem-text-tv');
    if (inp && inp.value) {
      sendPayload({ target: 'tv', action: 'text', text: inp.value });
      inp.value = '';
    }
  };
  document.getElementById('qz-rem-send-tv')?.addEventListener('click', sendTvText);
  document.getElementById('qz-rem-text-tv')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendTvText();
  });
}
