// ============================================================================
// QZ-HUB — BACKPAGE /divina (VIDA DIVINA ERP)
// Puerta Full-Screen: Marrón Arquitectónico + Tiras Horizontales Plateadas
// Paleta Oficial ERP: #9B0809 (Carmesí) · #ECBE5C (Oro) · #FFFFFF (Blanco)
// Regla de Fase 1: Zero Mock Data · Sin backend ni base de datos conectada aún
// ============================================================================

let _divinaActiveTimers = [];
let _divinaCurrentTab = 'dashboard';
let _divinaDoorOpened = false;

function addDivinaTimer(fn, ms) {
  const id = window.setTimeout(fn, ms);
  _divinaActiveTimers.push(id);
  return id;
}

export function unmountDivinaBackpage() {
  _divinaActiveTimers.forEach((id) => clearTimeout(id));
  _divinaActiveTimers = [];
  const existing = document.getElementById('divina-backpage-root');
  if (existing) existing.remove();
  document.body.classList.remove('divina-backpage-active');
}

const DIVINA_MODULES = [
  { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: '✦', desc: 'Vista general del ecosistema Vida Divina ERP' },
  { id: 'crm', label: 'CRM & Embudo', icon: '◎', desc: 'Gestión de leads de pauta (Meta / TikTok) y seguimiento' },
  { id: 'whatsapp', label: 'WhatsApp & Chatbots', icon: '⚡', desc: 'Campañas personalizadas, respuestas rápidas y flujos IA' },
  { id: 'catalogo', label: 'Catálogo & Sobres', icon: '🍃', desc: 'Infusiones, Té Divina, Café Divina y suplementos Reishi' },
  { id: 'red', label: 'Red & Rangos', icon: '❖', desc: 'Estructura de equipo, puntos PV y plan de compensación' },
  { id: 'conexiones', label: 'Base & Conexiones', icon: '⛁', desc: 'Preparación de integraciones, Firestore y Webhooks' }
];

function buildSlattedDoorSvg(side) {
  const numSlats = 10;
  const slatHeight = 1000 / numSlats;
  let slatsMarkup = '';

  for (let i = 0; i < numSlats; i++) {
    const y = i * slatHeight;
    const toneId = `vdWood-${side}-${i % 3}`;
    slatsMarkup += `
      <!-- Listón horizontal marrón arquitectónico ${i + 1} -->
      <rect x="0" y="${y}" width="800" height="${slatHeight}" fill="url(#${toneId})" />
      <!-- Sutil bisel cálido superior del listón -->
      <rect x="0" y="${y + 4}" width="800" height="2" fill="#5A3B2A" opacity="0.35" />
      <!-- Sombra inferior del listón -->
      <rect x="0" y="${y + slatHeight - 5}" width="800" height="5" fill="#120A06" opacity="0.6" />
    `;

    // Tira horizontal plateada metálica entre listones
    if (i > 0) {
      slatsMarkup += `
        <rect x="0" y="${y - 4.5}" width="800" height="9" fill="#0F0805" opacity="0.85" />
        <rect x="0" y="${y - 3.2}" width="800" height="6.4" fill="url(#vdSilverStrip-${side})" />
        <rect x="0" y="${y - 1.2}" width="800" height="1.6" fill="#FFFFFF" opacity="0.72" />
      `;
    }
  }

  // Dirección de iluminación sutil desde el centro hacia afuera
  const x1 = side === 'left' ? '0%' : '100%';
  const x2 = side === 'left' ? '100%' : '0%';

  return `
    <svg class="vd-door-svg" viewBox="0 0 800 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="vdWood-${side}-0" x1="${x1}" y1="0%" x2="${x2}" y2="0%">
          <stop offset="0%" stop-color="#1E120C" />
          <stop offset="45%" stop-color="#321F16" />
          <stop offset="100%" stop-color="#3D261B" />
        </linearGradient>
        <linearGradient id="vdWood-${side}-1" x1="${x1}" y1="0%" x2="${x2}" y2="0%">
          <stop offset="0%" stop-color="#22140E" />
          <stop offset="50%" stop-color="#382319" />
          <stop offset="100%" stop-color="#432A1E" />
        </linearGradient>
        <linearGradient id="vdWood-${side}-2" x1="${x1}" y1="0%" x2="${x2}" y2="0%">
          <stop offset="0%" stop-color="#1B100A" />
          <stop offset="48%" stop-color="#2E1C14" />
          <stop offset="100%" stop-color="#392319" />
        </linearGradient>
        <linearGradient id="vdSilverStrip-${side}" x1="${x1}" y1="0%" x2="${x2}" y2="0%">
          <stop offset="0%" stop-color="#6E7780" />
          <stop offset="28%" stop-color="#B9C3CC" />
          <stop offset="62%" stop-color="#ECEFF3" />
          <stop offset="86%" stop-color="#CFD7DF" />
          <stop offset="100%" stop-color="#F7FAFC" />
        </linearGradient>
      </defs>
      ${slatsMarkup}
    </svg>
  `;
}

function renderTabContent(tabId) {
  if (tabId === 'dashboard') {
    return `
      <div class="vd-infusion-banner">
        <div class="vd-infusion-banner-copy">
          <h2>Bienvenido al Portal ERP · Vida Divina</h2>
          <p>Interfaz estructural preparada para gestión comercial, automatización de WhatsApp, chatbots IA y control de red. Actualmente en modo base sin datos simulados ni backend conectado.</p>
        </div>
        <img src="/assets/aliados/vida_divina_logo_white_gold.png" alt="Vida Divina" class="vd-banner-logo-mark" />
        <svg class="vd-banner-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,28 C220,62 420,-4 660,30 C890,62 1060,12 1200,26 L1200,60 L0,60 Z" fill="#FAF7F2" />
          <path d="M0,26 C220,60 420,-6 660,28 C890,60 1060,10 1200,24" fill="none" stroke="#ECBE5C" stroke-width="2.5" opacity="0.85" />
        </svg>
      </div>

      <div class="vd-kpi-grid">
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Leads Activos</div>
          <div class="vd-kpi-value">—</div>
          <div class="vd-kpi-meta">Sin fuente de datos conectada</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Campañas WhatsApp</div>
          <div class="vd-kpi-value">—</div>
          <div class="vd-kpi-meta">Motor en espera de vinculación</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Pedidos / Sobres</div>
          <div class="vd-kpi-value">—</div>
          <div class="vd-kpi-meta">Catálogo pendiente de carga real</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Puntos de Red (PV)</div>
          <div class="vd-kpi-value">—</div>
          <div class="vd-kpi-meta">Sin sincronización de backoffice</div>
        </div>
      </div>

      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Estado de la Plataforma</h3>
          <span class="vd-badge-base">Fase 1 · Solo Interfaz</span>
        </div>
        <div class="vd-empty-box">
          <h3>Base ERP Lista para Conectar</h3>
          <p>No se ha cargado data ficticia ni se han cruzado registros de otros ERPs del Holding. Cuando definas la base de datos y las credenciales de WhatsApp/Chatbot, los módulos se activarán sobre esta arquitectura.</p>
        </div>
      </div>
    `;
  }

  if (tabId === 'crm') {
    const stages = ['Nuevo Lead', 'Contactado', 'Seguimiento', 'Cierre / Pedido', 'Reconsumo'];
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Embudo Comercial Vida Divina</h3>
          <span class="vd-badge-base">0 registros · Sin backend</span>
        </div>
        <div class="vd-pipeline-grid">
          ${stages.map((stage) => `
            <div class="vd-stage-col">
              <div class="vd-stage-head">
                <span>${stage}</span>
                <span class="vd-stage-count">0</span>
              </div>
              <div class="vd-stage-empty">Sin leads cargados</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (tabId === 'whatsapp') {
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Automatización de Campañas & Chatbots WhatsApp</h3>
          <span class="vd-badge-base">Desconectado</span>
        </div>
        <div class="vd-empty-box">
          <h3>Módulo de Mensajería & Agente IA en Espera</h3>
          <p>Espacio preparado para importar las respuestas rápidas del líder, plantillas personalizadas con variables dinámicas y flujos de retargeting para leads de Meta Ads y TikTok.</p>
        </div>
      </div>
    `;
  }

  if (tabId === 'catalogo') {
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Catálogo de Infusiones & Experiencia de Sobre (SVG)</h3>
          <span class="vd-badge-base">Sin inventario cargado</span>
        </div>

        <div class="vd-sachet-demo">
          <div class="vd-sachet-wrap" id="vd-sachet-interactive" title="Toca para simular la apertura del sobre">
            <svg viewBox="0 0 180 230" width="170" height="218" aria-label="Sobre de infusión Vida Divina">
              <!-- Vapor botánico al abrir -->
              <g class="vd-sachet-steam" stroke="#ECBE5C" stroke-width="2.5" fill="none" stroke-linecap="round">
                <path d="M65 38 Q58 22 68 10" />
                <path d="M90 34 Q83 18 93 6" />
                <path d="M115 38 Q108 22 118 10" />
              </g>
              <!-- Cuerpo del sobre -->
              <rect x="20" y="54" width="140" height="162" rx="14" fill="#9B0809" stroke="#ECBE5C" stroke-width="3" />
              <rect x="30" y="66" width="120" height="138" rx="8" fill="none" stroke="#ECBE5C" stroke-width="1.2" opacity="0.65" />
              <!-- Línea de rasgado -->
              <line x1="20" y1="54" x2="160" y2="54" stroke="#ECBE5C" stroke-width="2" stroke-dasharray="6 4" />
              <!-- Sello interior con logo oficial -->
              <circle cx="90" cy="126" r="36" fill="#FFFFFF" stroke="#ECBE5C" stroke-width="2.5" />
              <image href="/assets/aliados/vida_divina_logo_brand.png" x="59" y="96" width="62" height="60" preserveAspectRatio="xMidYMid meet" />
              <text x="90" y="185" text-anchor="middle" fill="#F7E3B5" font-size="8.2" letter-spacing="1.4" font-family="sans-serif">INFUSIÓN BOTÁNICA</text>
              <!-- Tira superior desprendible -->
              <g class="vd-sachet-top">
                <path d="M20 40 C20 34 25 30 32 30 L148 30 C155 30 160 34 160 40 L160 54 L20 54 Z" fill="#6E0506" stroke="#ECBE5C" stroke-width="2.5" />
                <polygon points="18,48 26,52 18,56" fill="#ECBE5C" />
                <polygon points="162,48 154,52 162,56" fill="#ECBE5C" />
              </g>
            </svg>
          </div>

          <div style="flex:1; min-width:240px;">
            <h3 style="margin:0 0 8px; color:#9B0809; font-size:1.05rem;">Micro-interacción de Apertura de Sobre</h3>
            <p style="margin:0 0 14px; color:#6E5B5B; font-size:0.86rem; line-height:1.55;">
              Toca el sobre SVG para previsualizar el detalle de marca pensado para los productos de infusión (Té Divina, Café Divina y líneas funcionales). El catálogo real se conectará en la siguiente fase sin precios ni stock simulados.
            </p>
            <button type="button" class="vd-btn-primary" id="vd-toggle-sachet-btn">Abrir / Cerrar Sobre SVG</button>
          </div>
        </div>
      </div>
    `;
  }

  if (tabId === 'red') {
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Red Binaria, Puntos (PV) & Plan de Compensación</h3>
          <span class="vd-badge-base">Sin sincronización</span>
        </div>
        <div class="vd-empty-box">
          <h3>Estructura de Red Vacía</h3>
          <p>Espacio reservado para seguimiento de rangos (Plata, Oro, Diamante), volumen mensual en puntos (PV) y bonos cuando se conecte la fuente de datos oficial.</p>
        </div>
      </div>
    `;
  }

  return `
    <div class="vd-panel">
      <div class="vd-panel-header">
        <h3 class="vd-panel-title">Base de Datos, APIs & Integraciones</h3>
        <span class="vd-badge-base">Modo Offline / Base Lista</span>
      </div>
      <div class="vd-empty-box">
        <h3>Sin Backend Conectado</h3>
        <p>Siguiendo las instrucciones de Fase 1, no existe ninguna base de datos, webhook ni servidor conectado todavía. Esta pantalla servirá como centro de configuración cuando iniciemos la integración técnica.</p>
      </div>
    </div>
  `;
}

export function mountDivinaBackpage({ onExit } = {}) {
  unmountDivinaBackpage();
  document.body.classList.add('divina-backpage-active');

  const root = document.createElement('div');
  root.id = 'divina-backpage-root';

  root.innerHTML = `
    <!-- 1. Puerta Arquitectónica Full-Screen: Marrón con Tiras Plateadas -->
    <div class="vd-door-stage ${_divinaDoorOpened ? 'is-hidden' : ''}" id="vd-door-stage" role="button" tabindex="0" aria-label="Abrir Puerta Vida Divina">
      <div class="vd-door-glow"></div>
      <button type="button" class="vd-door-skip" id="vd-door-skip">Omitir entrada →</button>

      <div class="vd-door-leaf vd-door-leaf-left">
        ${buildSlattedDoorSvg('left')}
        <div class="vd-door-handle" aria-hidden="true"></div>
      </div>

      <div class="vd-door-leaf vd-door-leaf-right">
        ${buildSlattedDoorSvg('right')}
        <div class="vd-door-handle" aria-hidden="true"></div>
      </div>

      <div class="vd-door-center-overlay">
        <div class="vd-door-logo-plate">
          <img src="/assets/aliados/vida_divina_logo_silver.png" alt="Vida Divina Oficial" />
        </div>
        <div class="vd-door-cta-wrap">
          <button type="button" class="vd-door-btn" id="vd-door-open-btn">Abrir Portal</button>
          <span class="vd-door-hint">Vida Divina · ERP Holding</span>
        </div>
      </div>
    </div>

    <!-- Transición de infusión líquida SVG -->
    <div class="vd-liquid-veil" id="vd-liquid-veil" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" width="100%" height="100%">
        <path d="M0,120 C320,240 620,0 960,130 C1180,210 1340,90 1440,120 L1440,900 L0,900 Z" fill="#9B0809" />
        <path d="M0,120 C320,240 620,0 960,130 C1180,210 1340,90 1440,120" fill="none" stroke="#ECBE5C" stroke-width="8" />
      </svg>
    </div>

    <!-- 2. Interfaz Principal ERP -->
    <div class="vd-erp-shell ${_divinaDoorOpened ? 'is-visible' : ''}" id="vd-erp-shell">
      <aside class="vd-sidebar">
        <div class="vd-brand-box">
          <img src="/assets/aliados/vida_divina_logo_white_gold.png" alt="Vida Divina" class="vd-brand-logo-official" />
          <div class="vd-brand-meta">
            <span class="vd-brand-name">VIDA DIVINA</span>
            <span class="vd-brand-sub">ERP · Holding</span>
          </div>
        </div>

        <nav class="vd-nav" id="vd-nav">
          <div class="vd-nav-label">Módulos ERP</div>
          ${DIVINA_MODULES.map((m) => `
            <button type="button" class="vd-nav-btn ${m.id === _divinaCurrentTab ? 'is-active' : ''}" data-vd-tab="${m.id}">
              <span class="vd-nav-icon">${m.icon}</span>
              <span>${m.label}</span>
            </button>
          `).join('')}
        </nav>

        <div class="vd-sidebar-footer">
          <div class="vd-status-pill">
            <span class="vd-status-dot"></span>
            <span>Base lista · Sin backend</span>
          </div>
          <button type="button" class="vd-exit-btn" id="vd-exit-btn">← Volver a QZ-Hub</button>
        </div>
      </aside>

      <section class="vd-main">
        <header class="vd-topbar">
          <div class="vd-topbar-left">
            <h1 id="vd-topbar-title">Dashboard Ejecutivo</h1>
            <p id="vd-topbar-desc">Vista general del ecosistema Vida Divina ERP</p>
          </div>
          <div class="vd-topbar-right">
            <span class="vd-badge-base">● Ruta /divina</span>
            <button type="button" class="vd-replay-door-btn" id="vd-replay-door-btn">Ver Puerta</button>
          </div>
        </header>

        <div class="vd-content" id="vd-content"></div>
      </section>
    </div>
  `;

  document.body.appendChild(root);

  const doorStage = root.querySelector('#vd-door-stage');
  const doorSkip = root.querySelector('#vd-door-skip');
  const liquidVeil = root.querySelector('#vd-liquid-veil');
  const erpShell = root.querySelector('#vd-erp-shell');
  const contentEl = root.querySelector('#vd-content');
  const titleEl = root.querySelector('#vd-topbar-title');
  const descEl = root.querySelector('#vd-topbar-desc');
  const exitBtn = root.querySelector('#vd-exit-btn');
  const replayDoorBtn = root.querySelector('#vd-replay-door-btn');

  function bindDynamicTabInteractions() {
    const sachetWrap = root.querySelector('#vd-sachet-interactive');
    const toggleBtn = root.querySelector('#vd-toggle-sachet-btn');
    const toggleSachet = () => {
      if (sachetWrap) sachetWrap.classList.toggle('is-torn');
    };
    if (sachetWrap) sachetWrap.addEventListener('click', toggleSachet);
    if (toggleBtn) toggleBtn.addEventListener('click', toggleSachet);
  }

  function selectTab(tabId) {
    _divinaCurrentTab = tabId;
    const mod = DIVINA_MODULES.find((m) => m.id === tabId) || DIVINA_MODULES[0];
    if (titleEl) titleEl.textContent = mod.label;
    if (descEl) descEl.textContent = mod.desc;
    root.querySelectorAll('.vd-nav-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-vd-tab') === tabId);
    });
    if (contentEl) {
      contentEl.innerHTML = renderTabContent(tabId);
      bindDynamicTabInteractions();
    }
  }

  function triggerOpenDoor() {
    if (!doorStage || doorStage.classList.contains('is-opening')) return;
    doorStage.classList.add('is-opening');
    // Hacer visible el ERP detrás para que se vea revelarse mientras se abren las hojas
    if (erpShell) erpShell.classList.add('is-visible');
    addDivinaTimer(() => {
      if (liquidVeil) liquidVeil.classList.add('is-sweeping');
    }, 480);
    addDivinaTimer(() => {
      _divinaDoorOpened = true;
      doorStage.classList.add('is-hidden');
    }, 1150);
    addDivinaTimer(() => {
      if (liquidVeil) liquidVeil.classList.remove('is-sweeping');
    }, 1650);
  }

  if (doorStage) {
    doorStage.addEventListener('click', triggerOpenDoor);
    doorStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerOpenDoor();
      }
    });
  }

  if (doorSkip) {
    doorSkip.addEventListener('click', (e) => {
      e.stopPropagation();
      _divinaDoorOpened = true;
      if (doorStage) doorStage.classList.add('is-hidden');
      if (erpShell) erpShell.classList.add('is-visible');
    });
  }

  if (replayDoorBtn) {
    replayDoorBtn.addEventListener('click', () => {
      _divinaDoorOpened = false;
      if (erpShell) erpShell.classList.remove('is-visible');
      if (doorStage) {
        doorStage.classList.remove('is-opening', 'is-hidden');
      }
    });
  }

  root.querySelectorAll('.vd-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-vd-tab');
      if (tabId) selectTab(tabId);
    });
  });

  if (exitBtn) {
    exitBtn.addEventListener('click', () => {
      unmountDivinaBackpage();
      if (typeof onExit === 'function') onExit();
    });
  }

  selectTab(_divinaCurrentTab);
}
