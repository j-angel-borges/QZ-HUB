// ==============================================================================
// QUARZ REMOTE v1.1 — Fullscreen Split Cockpit (Teclado Propio Izq + Trackpad Der)
// Cero teclado nativo de Android/iPad: teclado táctil propio integrado
// ==============================================================================
import './styles/quarz-remote.css';

let _ws = null;
let _mode = 'pc'; // 'pc' | 'tv'
let _shift = false;
let _symbols = false;
let _sensitivity = parseFloat(localStorage.getItem('qz_remote_sens') || '1.8');

const STORAGE_PC_HOST = 'qz_remote_pc_host';
const STORAGE_PC_PORT = 'qz_remote_pc_port';
const STORAGE_TV_IP = 'qz_remote_tv_ip';

const ROWS_ALPHA = [
  ['ESC_Q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'BACKSPACE'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ', 'ENTER'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', 'SYM'],
  ['CTRL', 'WIN', 'ALT', 'SPACE', 'F2', 'F4', 'F5', 'F11', 'F12']
];

const ROWS_SYM = [
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', 'BACKSPACE'],
  ['-', '_', '=', '+', '[', ']', '{', '}', '/', '\\', 'ENTER'],
  ['SHIFT', ':', ';', '"', "'", '<', '>', '?', '¿', '¡', 'SYM'],
  ['ESC', 'CTRL', 'WIN', 'ALT', 'SPACE', 'F2', 'F4', 'F11', 'F12']
];

function sendPayload(obj) {
  if (_ws && _ws.readyState === WebSocket.OPEN) {
    _ws.send(JSON.stringify(obj));
    return true;
  }
  return false;
}

function tryEnterFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) {
    el.requestFullscreen().catch(() => {});
  } else if (!document.webkitFullscreenElement && el.webkitRequestFullscreen) {
    try { el.webkitRequestFullscreen(); } catch (_) {}
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.().catch(() => {});
  } else {
    tryEnterFullscreen();
  }
}

function renderKeyboardRowsHTML() {
  if (_symbols) {
    const topRow = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'BACKSPACE']
      .map((k) => k === 'BACKSPACE' ? '<button type="button" class="qz-rem-key wide" data-kbd-special="BACKSPACE">⌫</button>' : `<button type="button" class="qz-rem-key" data-kbd-char="${k}">${k}</button>`).join('');
    const midKeys = [
      { c: '!', cls: 'hub-tl' }, { c: '@', cls: 'hub-tr' }, { c: '#' }, { c: '$' }, { c: '%' }, { c: '&' }, { c: '/' }, { s: 'ENTER', lbl: '↵', cls: 'enter' },
      { s: 'SHIFT', lbl: '⇧', cls: `wide hub-bl ${_shift ? 'active-mod' : ''}` }, { c: '-', cls: 'hub-br' }, { c: '_' }, { c: '+' }, { c: '*' }, { c: ':' }, { c: '?' }, { c: '.' }
    ].map((x) => x.s ? `<button type="button" class="qz-rem-key ${x.cls || ''}" data-kbd-special="${x.s}">${x.lbl}</button>` : `<button type="button" class="qz-rem-key ${x.cls || ''}" data-kbd-char="${x.c}">${x.c}</button>`).join('');
    const botRow = [
      '<button type="button" class="qz-rem-key win-key" data-kbd-special="CTRL">Ctrl</button>',
      '<button type="button" class="qz-rem-key win-key" data-kbd-special="WIN">⊞ Win</button>',
      '<button type="button" class="qz-rem-key win-key" data-kbd-special="ALT">Alt</button>',
      '<button type="button" class="qz-rem-key space" data-kbd-special="SPACE">ESPACIO</button>',
      '<button type="button" class="qz-rem-key" data-kbd-char="(">(</button>',
      '<button type="button" class="qz-rem-key" data-kbd-char=")">)</button>',
      '<button type="button" class="qz-rem-key" data-kbd-char="=">=</button>',
      '<button type="button" class="qz-rem-key wide active-mod" data-kbd-special="SYM">ABC</button>'
    ].join('');
    return `<div class="qz-rem-sym-grid"><div class="qz-rem-kbd-row">${topRow}</div><div class="qz-rem-sym-mid">${midKeys}<div class="qz-rem-sym-hub"><div class="qz-rem-arrow-wheel"><div></div><button type="button" class="qz-rem-aw-btn" data-pc-key="ArrowUp">▲</button><div></div><button type="button" class="qz-rem-aw-btn" data-pc-key="ArrowLeft">◀</button><button type="button" class="qz-rem-aw-center" data-kbd-special="ENTER">↵</button><button type="button" class="qz-rem-aw-btn" data-pc-key="ArrowRight">▶</button><div></div><button type="button" class="qz-rem-aw-btn" data-pc-key="ArrowDown">▼</button><div></div></div></div></div><div class="qz-rem-kbd-row">${botRow}</div></div>`;
  }
  return ROWS_ALPHA.map((row) => {
    const keysHtml = row.map((k) => {
      if (k === 'SHIFT') return `<button type="button" class="qz-rem-key wide ${_shift ? 'active-mod' : ''}" data-kbd-special="SHIFT">⇧</button>`;
      if (k === 'BACKSPACE') return '<div class="qz-rem-bs-wrap"><button type="button" class="qz-rem-key wide" data-kbd-special="BACKSPACE">⌫</button><button type="button" class="qz-rem-mic-corner" title="Dictar por voz"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/></svg></button></div>';
      if (k === 'SYM') return `<button type="button" class="qz-rem-key wide" data-kbd-special="SYM">123</button>`;
      if (k === 'SPACE') return `<button type="button" class="qz-rem-key space" data-kbd-special="SPACE">ESPACIO</button>`;
      if (k === 'ENTER') return `<button type="button" class="qz-rem-key enter" data-kbd-special="ENTER">↵</button>`;
      if (k === 'ESC_Q') {
        const qChar = _shift ? 'Q' : 'q';
        return `<div class="qz-rem-k-stack"><button type="button" class="qz-rem-key k-top" data-kbd-special="ESC">Esc</button><button type="button" class="qz-rem-key k-bot" data-kbd-char="${qChar}">${qChar}</button></div>`;
      }
      if (k === 'CTRL') return `<button type="button" class="qz-rem-key win-key" data-kbd-special="CTRL">Ctrl</button>`;
      if (k === 'WIN') return `<button type="button" class="qz-rem-key win-key" data-kbd-special="WIN">⊞ Win</button>`;
      if (k === 'ALT') return `<button type="button" class="qz-rem-key win-key" data-kbd-special="ALT">Alt</button>`;
      if (k === 'F12') return '<div class="qz-rem-f12-wrap"><button type="button" class="qz-rem-key fn-key" data-kbd-special="F12">F12</button><button type="button" class="qz-rem-emoji-corner" title="Emojis"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.3 2 3.5 2 3.5-2 3.5-2"/><line x1="9" y1="9.5" x2="9.01" y2="9.5"/><line x1="15" y1="9.5" x2="15.01" y2="9.5"/></svg></button></div>';
      if (k === 'F2' || k === 'F4' || k === 'F5' || k === 'F11') return `<button type="button" class="qz-rem-key fn-key" data-kbd-special="${k}">${k}</button>`;
      const display = _shift ? k.toUpperCase() : k;
      return `<button type="button" class="qz-rem-key" data-kbd-char="${display.replace(/"/g, '&quot;')}">${display}</button>`;
    }).join('');
    return `<div class="qz-rem-kbd-row">${keysHtml}</div>`;
  }).join('');
}

export function renderQuarzRemote() {
  // Remove any previous cockpit overlay
  document.getElementById('qz-remote-cockpit')?.remove();

  const savedHost = localStorage.getItem(STORAGE_PC_HOST) || '192.168.1.45';
  const savedPort = localStorage.getItem(STORAGE_PC_PORT) || '8765';
  const savedTvIp = localStorage.getItem(STORAGE_TV_IP) || '';

  const cockpit = document.createElement('div');
  cockpit.id = 'qz-remote-cockpit';
  cockpit.className = 'qz-remote-cockpit';

  cockpit.innerHTML = `
    <!-- Top Compact Toolbar -->
    <div class="qz-rem-toolbar">
      <div class="qz-rem-toolbar-group">
        <span class="qz-rem-brand">QUARZ REMOTE</span>
        <button type="button" id="qz-rem-open-cfg" class="qz-rem-status-pill" title="Configurar IP Wi-Fi de PC y TV">
          <span id="qz-rem-dot" class="qz-rem-dot"></span>
          <span id="qz-rem-status">${savedHost}</span>
        </button>
        <span id="qz-rem-feedback" class="qz-rem-feedback-bar"></span>
      </div>

      <div class="qz-rem-toolbar-group">
        <div class="qz-rem-tabs">
          <button type="button" class="qz-rem-tab ${_mode === 'pc' ? 'active' : ''}" data-mode="pc">💻 PC</button>
          <button type="button" class="qz-rem-tab ${_mode === 'tv' ? 'active' : ''}" data-mode="tv">📺 TV</button>
        </div>
        <a href="/downloads/Quarz-Remote-PC.zip" download="Quarz-Remote-PC.zip" class="qz-rem-tool-btn gold" title="Descargar servidor puente para PC Windows">⬇️ PC</a>
        <button type="button" id="qz-rem-fs" class="qz-rem-tool-btn" title="Pantalla completa">⛶</button>
        <button type="button" id="qz-rem-exit" class="qz-rem-tool-btn" title="Salir a QZ-Hub">✕</button>
      </div>
    </div>

    <!-- Split Workspace: Fluid Draggable Split Lines -->
    <div id="qz-rem-split" class="qz-rem-split">
      <!-- LEFT: Tactile Keyboard -->
      <div id="qz-rem-kbd-col" class="qz-rem-kbd-panel">
        <div id="qz-rem-kbd-rows" class="qz-rem-kbd-rows">
          ${renderKeyboardRowsHTML()}
        </div>
      </div>

      <div id="qz-rem-resizer-v" class="qz-rem-resizer-v" title="Desliza para redimensionar"></div>

      <!-- RIGHT: Numpad/Utils (Top) + Trackpad (Bottom) or TV D-Pad -->
      <div id="qz-rem-right-col" class="qz-rem-pad-panel">
        <div id="qz-rem-pc-right" style="display:${_mode === 'pc' ? 'flex' : 'none'}; flex-direction:column; flex:1; min-height:0;">
          <div id="qz-rem-top-block" class="qz-rem-top-block">
            <button type="button" id="qz-rem-tog-num" class="qz-rem-fab qz-rem-fab-num" title="Alternar Números / Utilidades">▶</button>
            <div class="qz-rem-numpad">
              <button type="button" class="qz-rem-num-key" data-num-char="1">1</button>
              <button type="button" class="qz-rem-num-key" data-num-char="2">2</button>
              <button type="button" class="qz-rem-num-key" data-num-char="3">3</button>
              <button type="button" class="qz-rem-num-key" data-num-char="4">4</button>
              <button type="button" class="qz-rem-num-key" data-num-char="5">5</button>
              <button type="button" class="qz-rem-num-key" data-num-char="6">6</button>
              <button type="button" class="qz-rem-num-key" data-num-char="7">7</button>
              <button type="button" class="qz-rem-num-key" data-num-char="8">8</button>
              <button type="button" class="qz-rem-num-key" data-num-char="9">9</button>
              <button type="button" class="qz-rem-num-key sym" data-num-char="#">#</button>
              <button type="button" class="qz-rem-num-key" data-num-char="0">0</button>
              <button type="button" class="qz-rem-num-key sym" data-num-char="*">*</button>
            </div>
            <div class="qz-rem-utilpad">
              <div class="qz-rem-util-row-4">
                <button type="button" class="qz-rem-util-key gold-tint" data-pc-combo="Win,D">🖥 Desk</button>
                <button type="button" class="qz-rem-util-key" data-pc-key="Tab">⇥ Tab</button>
                <button type="button" class="qz-rem-util-key" data-pc-key="Delete">Supr</button>
                <button type="button" class="qz-rem-util-key" data-pc-key="MediaPlayPause">⏯</button>
              </div>
              <div class="qz-rem-util-row-4">
                <button type="button" class="qz-rem-util-key" data-pc-zoom="-120">🔍-</button>
                <button type="button" class="qz-rem-util-key" data-pc-combo="Control,0">100%</button>
                <button type="button" class="qz-rem-util-key" data-pc-zoom="120">🔍+</button>
                <button type="button" class="qz-rem-util-key" data-pc-key="VolumeMute">🔇</button>
              </div>
              <div class="qz-rem-util-row-5">
                <button type="button" class="qz-rem-util-key" data-pc-key="VolumeDown">🔉</button>
                <button type="button" class="qz-rem-util-key" data-pc-key="VolumeUp">🔊</button>
                <button type="button" id="qz-rem-tog-scr" class="qz-rem-util-key gold-tint preview-btn" title="Ver pantalla PC en preview">🖥 Vista Previa</button>
              </div>
            </div>
            <div class="qz-rem-screenpad" id="qz-rem-screenpad">
              <img id="qz-rem-scr-img" alt="PC Screen Preview" />
              <button type="button" id="qz-rem-scr-close" class="qz-rem-scr-close">✕ Cerrar</button>
            </div>
          </div>
          <div id="qz-rem-resizer-h" class="qz-rem-resizer-h" title="Desliza para redimensionar"></div>
          <div id="qz-rem-pad-section" class="qz-rem-pad-section">
            <div class="qz-rem-pad-wrap">
              <div id="qz-rem-trackpad" class="qz-rem-trackpad">
                <div class="qz-rem-trackpad-hint">
                  <strong>PRECISION TRACKPAD</strong>
                  <span>1 dedo: mover/tap • 2 dedos: zoom/clic der • Barra der: scroll</span>
                </div>
              </div>
              <div id="qz-rem-scroller" style="width:34px;flex-shrink:0;border-radius:14px;border:1.5px solid rgba(184,156,80,.5);background:linear-gradient(180deg,#fdfaf0 0%,#f1f5f9 50%,#fdfaf0 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;touch-action:none;">
                <span style="width:14px;height:2px;border-radius:2px;background:rgba(184,156,80,.65);pointer-events:none"></span>
                <span style="width:14px;height:2px;border-radius:2px;background:rgba(184,156,80,.65);pointer-events:none"></span>
                <span style="width:14px;height:2px;border-radius:2px;background:rgba(184,156,80,.65);pointer-events:none"></span>
                <span style="width:14px;height:2px;border-radius:2px;background:rgba(184,156,80,.65);pointer-events:none"></span>
              </div>
            </div>
            <div class="qz-rem-click-row">
              <button type="button" id="qz-rem-left-click" class="qz-rem-click-btn">CLIC IZQ</button>
              <button type="button" id="qz-rem-drag-lock" class="qz-rem-click-btn drag-svg" title="Arrastrar (Drag)" aria-label="Arrastrar"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V7a2 2 0 0 0-4 0v4"/><path d="M14 10V6a2 2 0 0 0-4 0v5"/><path d="M10 10.5V7a2 2 0 0 0-4 0v7"/><path d="M18 11a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-1a2 2 0 0 1 2-2h2"/></svg></button>
              <button type="button" id="qz-rem-right-click" class="qz-rem-click-btn">CLIC DER</button>
            </div>
          </div>
        </div>

        <div id="qz-rem-tv-right" class="qz-rem-tv-box" style="display:${_mode === 'tv' ? 'flex' : 'none'};">
          <div class="qz-rem-dpad">
            <div></div>
            <button type="button" class="qz-rem-dpad-btn" data-tv-key="up">▲</button>
            <div></div>
            <button type="button" class="qz-rem-dpad-btn" data-tv-key="left">◀</button>
            <button type="button" class="qz-rem-dpad-btn ok" data-tv-key="ok">OK</button>
            <button type="button" class="qz-rem-dpad-btn" data-tv-key="right">▶</button>
            <div></div>
            <button type="button" class="qz-rem-dpad-btn" data-tv-key="down">▼</button>
            <div></div>
          </div>
          <div class="qz-rem-tv-actions">
            <button type="button" class="qz-rem-tool-btn" data-tv-key="back">↩ Atrás</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="home">🏠 Home</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="vol_down">🔉</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="vol_up">🔊</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="mute">🔇</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="play_pause">⏯</button>
            <button type="button" class="qz-rem-tool-btn" data-tv-key="power">⏻</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Network Config Modal -->
    <div id="qz-rem-modal" class="qz-rem-modal-backdrop">
      <div class="qz-rem-modal">
        <h3>⚙️ Conexión Wi-Fi (PC & TV)</h3>
        <label class="qz-rem-field">
          IP local Wi-Fi de tu PC (la que muestra Quarz-Remote.bat)
          <div class="qz-rem-modal-row">
            <input id="qz-rem-host" class="qz-rem-input" style="flex:1" type="text" value="${savedHost}" placeholder="192.168.1.15" />
            <input id="qz-rem-port" class="qz-rem-input" style="width:82px" type="text" value="${savedPort}" placeholder="8765" />
          </div>
        </label>
        <label class="qz-rem-field">
          IP de Android TV (opcional, vía ADB)
          <input id="qz-rem-tv-ip" class="qz-rem-input" type="text" value="${savedTvIp}" placeholder="192.168.1.50" />
        </label>
        <label class="qz-rem-field">
          Sensibilidad del Trackpad: <span id="qz-rem-sens-val">${_sensitivity}</span>x
          <input id="qz-rem-sens" type="range" min="0.8" max="4.0" step="0.2" value="${_sensitivity}" />
        </label>
        <div class="qz-rem-modal-row" style="justify-content:flex-end; margin-top:4px; flex-wrap:wrap;">
          <button type="button" id="qz-rem-close-cfg" class="qz-rem-tool-btn">Cerrar</button>
          <button type="button" id="qz-rem-open-local" class="qz-rem-tool-btn" title="Abre http://IP:8765 directo para evitar bloqueo HTTPS">⚡ Modo Local Wi-Fi</button>
          <button type="button" id="qz-rem-connect" class="qz-rem-tool-btn gold">🔌 Conectar</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(cockpit);

  const syncVh = () => {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (h > 100) cockpit.style.height = `${h}px`;
  };
  syncVh();
  window.addEventListener('resize', syncVh);
  window.visualViewport?.addEventListener('resize', syncVh);
  cockpit.addEventListener('touchmove', (e) => {
    if (!e.target.closest('.qz-rem-modal')) e.preventDefault();
  }, { passive: false });

  // Attempt automatic fullscreen immediately, and also on first touch/pointer gesture
  tryEnterFullscreen();
  const onceFs = () => {
    tryEnterFullscreen();
    cockpit.removeEventListener('pointerdown', onceFs);
  };
  cockpit.addEventListener('pointerdown', onceFs, { passive: true });

  setupQuarzRemoteEvents(cockpit);

  // Sync latest IP/port published by /tabrem (works online & falls back to SW cache offline)
  fetch('/remote-config.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => {
      if (cfg && cfg.host) {
        const nextHost = String(cfg.host).trim();
        const nextPort = String(cfg.port || '8765').trim();
        localStorage.setItem(STORAGE_PC_HOST, nextHost);
        localStorage.setItem(STORAGE_PC_PORT, nextPort);
        const hEl = document.getElementById('qz-rem-host');
        const pEl = document.getElementById('qz-rem-port');
        if (hEl) hEl.value = nextHost;
        if (pEl) pEl.value = nextPort;
        if (window.location.protocol === 'https:') {
          setStatus('disconnected', `${nextHost} (Toca Conectar)`);
        }
      }
    })
    .catch(() => {});

  // Auto-connect if a host is already saved
  if (localStorage.getItem(STORAGE_PC_HOST)) {
    connectBridge();
  }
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

function connectBridge(isManual = false) {
  const host = (document.getElementById('qz-rem-host')?.value || localStorage.getItem(STORAGE_PC_HOST) || '').trim();
  const port = (document.getElementById('qz-rem-port')?.value || localStorage.getItem(STORAGE_PC_PORT) || '8765').trim();
  const tvIp = (document.getElementById('qz-rem-tv-ip')?.value || localStorage.getItem(STORAGE_TV_IP) || '').trim();
  if (!host) {
    setFeedback('Configura la IP de tu PC');
    return;
  }

  localStorage.setItem(STORAGE_PC_HOST, host);
  localStorage.setItem(STORAGE_PC_PORT, port);
  if (tvIp) localStorage.setItem(STORAGE_TV_IP, tvIp);

  if (_ws) {
    try { _ws.close(); } catch (_) {}
    _ws = null;
  }

  if (window.location.protocol === 'https:') {
    if (isManual) {
      setStatus('connecting', 'Abriendo modo local...');
      window.location.href = `http://${host}:${port}/`;
    } else {
      setStatus('disconnected', `${host} (Toca Conectar)`);
    }
    return;
  }

  setStatus('connecting', 'Conectando...');
  setFeedback(`ws://${host}:${port}`);

  try {
    _ws = new WebSocket(`ws://${host}:${port}`);
  } catch (_) {
    setStatus('disconnected', 'Bloqueado');
    setFeedback('Permite contenido no seguro para ws://');
    return;
  }

  _ws.onopen = () => {
    setStatus('connected', host);
    setFeedback('Conectado');
    if (tvIp) {
      sendPayload({ target: 'tv', action: 'connect', ip: tvIp });
    }
  };

  _ws.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);
      if (data.type === 'tv_status') {
        setFeedback(data.ok ? `TV OK: ${data.tv_ip}` : data.message);
      } else if (data.type === 'tv_error') {
        setFeedback(`TV: ${data.message}`);
      }
    } catch (_) {}
  };

  _ws.onerror = () => {
    setStatus('disconnected', 'Sin conexión');
    setFeedback('Abre Quarz-Remote.bat en tu PC');
  };

  _ws.onclose = () => {
    setStatus('disconnected', 'Desconectado');
  };
}

function bindKeyboardEvents() {
  const rowsContainer = document.getElementById('qz-rem-kbd-rows');
  if (!rowsContainer) return;

  rowsContainer.querySelectorAll('.qz-rem-key').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 110);

      const special = btn.dataset.kbdSpecial;
      const ch = btn.dataset.kbdChar;

      if (special === 'SHIFT') {
        _shift = !_shift;
        rowsContainer.innerHTML = renderKeyboardRowsHTML();
        bindKeyboardEvents();
        return;
      }
      if (special === 'SYM') {
        _symbols = !_symbols;
        rowsContainer.innerHTML = renderKeyboardRowsHTML();
        bindKeyboardEvents();
        return;
      }
      if (special === 'BACKSPACE') {
        sendPayload({ target: 'pc', action: 'key', key: 'Backspace' });
        return;
      }
      if (special === 'ENTER') {
        if (_mode === 'tv') {
          sendPayload({ target: 'tv', action: 'key', key: 'ok' });
        } else {
          sendPayload({ target: 'pc', action: 'key', key: 'Enter' });
        }
        return;
      }
      if (special === 'SPACE') {
        if (_mode === 'tv') {
          sendPayload({ target: 'tv', action: 'text', text: ' ' });
        } else {
          sendPayload({ target: 'pc', action: 'key', key: 'Space' });
        }
        return;
      }
      if (special === 'TAB') {
        sendPayload({ target: 'pc', action: 'key', key: 'Tab' });
        return;
      }
      const winKeyMap = {
        ESC: 'Escape',
        CTRL: 'Control',
        WIN: 'Win',
        ALT: 'Alt',
        F2: 'F2',
        F4: 'F4',
        F11: 'F11',
        F12: 'F12'
      };
      if (special && winKeyMap[special]) {
        sendPayload({ target: 'pc', action: 'key', key: winKeyMap[special] });
        return;
      }

      if (ch) {
        sendPayload({ target: _mode, action: 'text', text: ch });
        if (_shift && !_symbols) {
          _shift = false;
          rowsContainer.innerHTML = renderKeyboardRowsHTML();
          bindKeyboardEvents();
        }
      }
    });
  });
}

function setupQuarzRemoteEvents(cockpit) {
  const modal = document.getElementById('qz-rem-modal');

  document.getElementById('qz-rem-open-cfg')?.addEventListener('click', () => {
    modal?.classList.add('open');
  });
  document.getElementById('qz-rem-close-cfg')?.addEventListener('click', () => {
    modal?.classList.remove('open');
  });
  document.getElementById('qz-rem-connect')?.addEventListener('click', () => {
    connectBridge(true);
    modal?.classList.remove('open');
  });
  document.getElementById('qz-rem-open-local')?.addEventListener('click', () => {
    const h = (document.getElementById('qz-rem-host')?.value || localStorage.getItem(STORAGE_PC_HOST) || '').trim();
    const p = (document.getElementById('qz-rem-port')?.value || localStorage.getItem(STORAGE_PC_PORT) || '8765').trim();
    if (h) {
      localStorage.setItem(STORAGE_PC_HOST, h);
      localStorage.setItem(STORAGE_PC_PORT, p);
      window.location.href = `http://${h}:${p}/`;
    }
  });

  document.getElementById('qz-rem-fs')?.addEventListener('click', toggleFullscreen);
  document.getElementById('qz-rem-exit')?.addEventListener('click', () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    cockpit.remove();
    window.location.hash = '#home';
  });

  document.getElementById('qz-rem-sens')?.addEventListener('input', (e) => {
    _sensitivity = parseFloat(e.target.value);
    localStorage.setItem('qz_remote_sens', String(_sensitivity));
    const val = document.getElementById('qz-rem-sens-val');
    if (val) val.textContent = String(_sensitivity);
  });

  // Mode switcher (PC / TV)
  cockpit.querySelectorAll('.qz-rem-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      _mode = btn.dataset.mode;
      cockpit.querySelectorAll('.qz-rem-tab').forEach((b) => b.classList.toggle('active', b === btn));
      const pcRight = document.getElementById('qz-rem-pc-right');
      const tvRight = document.getElementById('qz-rem-tv-right');
      if (pcRight) pcRight.style.display = _mode === 'pc' ? 'flex' : 'none';
      if (tvRight) tvRight.style.display = _mode === 'tv' ? 'flex' : 'none';
    });
  });

  // Fluid Draggable Split Lines + Numpad/Utils Toggle
  const splitEl = document.getElementById('qz-rem-split');
  const kbdCol = document.getElementById('qz-rem-kbd-col');
  const rightCol = document.getElementById('qz-rem-right-col');
  const pcRight = document.getElementById('qz-rem-pc-right');
  const topBlock = document.getElementById('qz-rem-top-block');
  const padSection = document.getElementById('qz-rem-pad-section');
  const togNum = document.getElementById('qz-rem-tog-num');
  const resV = document.getElementById('qz-rem-resizer-v');
  const resH = document.getElementById('qz-rem-resizer-h');

  togNum?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isUtils = topBlock?.classList.toggle('utils');
    togNum.classList.toggle('active', !!isUtils);
    togNum.textContent = isUtils ? '◀' : '▶';
  });

  let splitX = parseFloat(localStorage.getItem('qz_split_x') || '0.67');
  let splitY = parseFloat(localStorage.getItem('qz_split_y') || '0.44');

  const applySplitX = (r) => {
    splitX = Math.max(0, Math.min(1, r));
    if (splitX > 0.90) {
      kbdCol?.classList.remove('collapsed');
      if (kbdCol) kbdCol.style.flex = '1 1 100%';
      rightCol?.classList.add('collapsed');
    } else if (splitX < 0.10) {
      kbdCol?.classList.add('collapsed');
      rightCol?.classList.remove('collapsed');
      if (rightCol) rightCol.style.flex = '1 1 100%';
    } else {
      kbdCol?.classList.remove('collapsed');
      rightCol?.classList.remove('collapsed');
      if (kbdCol) kbdCol.style.flex = `0 0 calc(${(splitX * 100).toFixed(2)}% - 8px)`;
      if (rightCol) rightCol.style.flex = '1 1 0%';
    }
    localStorage.setItem('qz_split_x', splitX.toFixed(3));
  };

  const applySplitY = (r) => {
    splitY = Math.max(0, Math.min(1, r));
    if (splitY < 0.10) {
      topBlock?.classList.add('collapsed');
      padSection?.classList.remove('collapsed');
      if (padSection) padSection.style.flex = '1 1 100%';
    } else if (splitY > 0.90) {
      topBlock?.classList.remove('collapsed');
      if (topBlock) topBlock.style.flex = '1 1 100%';
      padSection?.classList.add('collapsed');
    } else {
      topBlock?.classList.remove('collapsed');
      padSection?.classList.remove('collapsed');
      if (topBlock) topBlock.style.flex = `0 0 calc(${(splitY * 100).toFixed(2)}% - 8px)`;
      if (padSection) padSection.style.flex = '1 1 0%';
    }
    localStorage.setItem('qz_split_y', splitY.toFixed(3));
  };

  applySplitX(splitX);
  applySplitY(splitY);

  let lastTapV = 0;
  resV?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastTapV < 300) { applySplitX(0.67); lastTapV = 0; return; }
    lastTapV = now;
    resV.classList.add('dragging');
    resV.setPointerCapture(e.pointerId);
  });
  resV?.addEventListener('pointermove', (e) => {
    if (!resV.classList.contains('dragging') || !splitEl) return;
    const rect = splitEl.getBoundingClientRect();
    applySplitX((e.clientX - rect.left) / rect.width);
  });
  resV?.addEventListener('pointerup', () => resV.classList.remove('dragging'));
  resV?.addEventListener('pointercancel', () => resV.classList.remove('dragging'));

  let lastTapH = 0;
  resH?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastTapH < 300) { applySplitY(0.44); lastTapH = 0; return; }
    lastTapH = now;
    resH.classList.add('dragging');
    resH.setPointerCapture(e.pointerId);
  });
  resH?.addEventListener('pointermove', (e) => {
    if (!resH.classList.contains('dragging') || !pcRight) return;
    const rect = pcRight.getBoundingClientRect();
    applySplitY((e.clientY - rect.top) / rect.height);
  });
  resH?.addEventListener('pointerup', () => resH.classList.remove('dragging'));
  resH?.addEventListener('pointercancel', () => resH.classList.remove('dragging'));

  // Bind tactile keyboard
  bindKeyboardEvents();

  // Bind right-side Numpad
  cockpit.querySelectorAll('[data-num-char]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sendPayload({ target: _mode, action: 'text', text: btn.dataset.numChar });
    });
  });

  // Macro & quick keys
  cockpit.querySelectorAll('[data-pc-key]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sendPayload({ target: 'pc', action: 'key', key: btn.dataset.pcKey });
    });
  });
  cockpit.querySelectorAll('[data-pc-combo]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sendPayload({ target: 'pc', action: 'combo', keys: btn.dataset.pcCombo.split(',') });
    });
  });
  cockpit.querySelectorAll('[data-tv-key]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sendPayload({ target: 'tv', action: 'key', key: btn.dataset.tvKey });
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
  document.getElementById('qz-rem-left-click')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sendPayload({ target: 'pc', action: 'click', button: 'left' });
  });
  document.getElementById('qz-rem-right-click')?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sendPayload({ target: 'pc', action: 'click', button: 'right' });
  });

  // PC Screen Preview toggle (uses Numpad top-block space with exact PC aspect ratio)
  const topBlockEl = document.getElementById('qz-rem-top-block');
  const rightColEl = document.getElementById('qz-rem-right-col');
  const togScrEl = document.getElementById('qz-rem-tog-scr');
  const scrImgEl = document.getElementById('qz-rem-scr-img');
  const scrCloseEl = document.getElementById('qz-rem-scr-close');
  let scrActive = false;

  const setRemoteScreenPreview = (on) => {
    if (!topBlockEl || !scrImgEl) return;
    scrActive = Boolean(on);
    if (scrActive) {
      rightColEl?.classList.remove('pad-full');
      topBlockEl.classList.remove('utils');
      topBlockEl.classList.add('screen');
      togScrEl?.classList.add('active');
      const host = (document.getElementById('qz-rem-host')?.value || localStorage.getItem(STORAGE_PC_HOST) || '192.168.1.45').trim();
      const port = (document.getElementById('qz-rem-port')?.value || localStorage.getItem(STORAGE_PC_PORT) || '8765').trim();
      scrImgEl.src = `http://${host}:${port}/screen.mjpeg?w=960&q=55&fps=6&t=${Date.now()}`;
      setFeedback('🖥 Preview PC activo');
    } else {
      topBlockEl.classList.remove('screen');
      togScrEl?.classList.remove('active');
      scrImgEl.removeAttribute('src');
      scrImgEl.src = '';
    }
  };

  togScrEl?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setRemoteScreenPreview(!scrActive);
  });

  scrCloseEl?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    setRemoteScreenPreview(false);
  });

  document.getElementById('qz-rem-tog-num')?.addEventListener('pointerdown', () => {
    if (scrActive) setRemoteScreenPreview(false);
  }, true);
}
