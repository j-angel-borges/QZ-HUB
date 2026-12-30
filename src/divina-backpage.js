// ============================================================================
// QZ-HUB — BACKPAGE /divina (VIDA DIVINA ERP)
// Puerta Full-Screen: Marrón Arquitectónico + Tiras Horizontales Plateadas
// Paleta Oficial ERP: #9B0809 (Carmesí) · #ECBE5C (Oro) · #FFFFFF (Blanco)
// Datos Maestros: Catálogo Oficial, Costos USD/PEN, Kits & Plan 50-50-50
// Datos Operativos: Zero Mock Data (Sin leads/ventas simuladas ni backend)
// ============================================================================

import {
  VIDA_DIVINA_CATEGORIES,
  VIDA_DIVINA_PRODUCTS,
  VIDA_DIVINA_STARTER_KITS,
  VIDA_DIVINA_RANKS,
  VIDA_DIVINA_WHATSAPP_TEMPLATES
} from './divina-catalog-data.js';

let _divinaActiveTimers = [];
let _divinaCurrentTab = 'dashboard';
let _divinaDoorOpened = false;
let _divinaCatalogCategory = 'all';
let _divinaCatalogSearch = '';
let _divinaCurrencyMode = 'dual'; // 'pen' | 'usd' | 'dual'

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
  { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: '✦', desc: 'Resumen del ecosistema Vida Divina ERP y datos maestros de referencia' },
  { id: 'crm', label: 'CRM & Embudo', icon: '◎', desc: 'Gestión de leads de pauta (Meta / TikTok) y seguimiento comercial' },
  { id: 'whatsapp', label: 'WhatsApp & Chatbots', icon: '⚡', desc: 'Plantillas reales de respuesta rápida, campañas personalizadas y flujos IA' },
  { id: 'catalogo', label: 'Catálogo & Sobres', icon: '🍃', desc: '24 productos oficiales con costos de afiliado, PVP (S/ y USD), margen y puntos PV' },
  { id: 'red', label: 'Red & Rangos', icon: '❖', desc: 'Plan 50-50-50, Paquetes de Inicio, tabla oficial de rangos y simulador de PV' },
  { id: 'conexiones', label: 'Base & Conexiones', icon: '⛁', desc: 'Estado de datos maestros vs. integraciones futuras (Firestore / WhatsApp API)' }
];

function buildSlattedDoorSvg(side) {
  const numSlats = 10;
  const slatHeight = 1000 / numSlats;
  let slatsMarkup = '';

  for (let i = 0; i < numSlats; i++) {
    const y = i * slatHeight;
    const toneId = `vdWood-${side}-${i % 3}`;
    slatsMarkup += `
      <rect x="0" y="${y}" width="800" height="${slatHeight}" fill="url(#${toneId})" />
      <rect x="0" y="${y + 4}" width="800" height="2" fill="#5A3B2A" opacity="0.35" />
      <rect x="0" y="${y + slatHeight - 5}" width="800" height="5" fill="#120A06" opacity="0.6" />
    `;
    if (i > 0) {
      slatsMarkup += `
        <rect x="0" y="${y - 4.5}" width="800" height="9" fill="#0F0805" opacity="0.85" />
        <rect x="0" y="${y - 3.2}" width="800" height="6.4" fill="url(#vdSilverStrip-${side})" />
        <rect x="0" y="${y - 1.2}" width="800" height="1.6" fill="#FFFFFF" opacity="0.72" />
      `;
    }
  }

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

function formatMoneyPair(pen, usd) {
  if (_divinaCurrencyMode === 'pen') {
    return { main: `S/ ${pen.toLocaleString('es-PE')}`, sub: '' };
  }
  if (_divinaCurrencyMode === 'usd') {
    return { main: `$${usd.toFixed(usd % 1 === 0 ? 0 : 2)}`, sub: 'USD' };
  }
  return {
    main: `S/ ${pen.toLocaleString('es-PE')}`,
    sub: `$${usd.toFixed(usd % 1 === 0 ? 0 : 2)} USD`
  };
}

function renderCatalogCardsMarkup() {
  const q = _divinaCatalogSearch.trim().toLowerCase();
  const filtered = VIDA_DIVINA_PRODUCTS.filter((p) => {
    const matchCat = _divinaCatalogCategory === 'all' || p.category === _divinaCatalogCategory;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q) ||
      p.ingredients.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    return `
      <div class="vd-empty-box">
        <h3>Sin coincidencias en el catálogo</h3>
        <p>Prueba con otro término de búsqueda (ej. Té Divina, Sculpt, Reishi, Chaga, Liquid Gold) o selecciona "Todos los Productos".</p>
      </div>
    `;
  }

  return `
    <div class="vd-product-grid">
      ${filtered.map((p) => {
        const marginPen = p.retailPen - p.costPen;
        const marginUsd = +(p.retailUsd - p.costUsd).toFixed(2);
        const marginPct = Math.round((marginPen / p.costPen) * 100);
        const costFmt = formatMoneyPair(p.costPen, p.costUsd);
        const retailFmt = formatMoneyPair(p.retailPen, p.retailUsd);
        const marginFmt = formatMoneyPair(marginPen, marginUsd);

        return `
          <article class="vd-product-card">
            <div class="vd-prod-head">
              <div>
                <span class="vd-prod-sku">${p.sku} · ${p.pv} PV</span>
                <h4 class="vd-prod-title">${p.name}</h4>
              </div>
              <span class="vd-prod-badge">${p.badge}</span>
            </div>
            <div class="vd-prod-format">Presentación: ${p.format}</div>
            <p class="vd-prod-desc">${p.summary}</p>
            <div class="vd-prod-ingredients"><strong>Activos:</strong> ${p.ingredients}</div>
            <div class="vd-price-strip">
              <div class="vd-price-cell">
                <span class="vd-price-lbl">Costo Afiliado</span>
                <span class="vd-price-val">${costFmt.main}</span>
                ${costFmt.sub ? `<span class="vd-price-sub">${costFmt.sub}</span>` : ''}
              </div>
              <div class="vd-price-cell">
                <span class="vd-price-lbl">PVP Público</span>
                <span class="vd-price-val">${retailFmt.main}</span>
                ${retailFmt.sub ? `<span class="vd-price-sub">${retailFmt.sub}</span>` : ''}
              </div>
              <div class="vd-price-cell is-margin">
                <span class="vd-price-lbl">Utilidad (+${marginPct}%)</span>
                <span class="vd-price-val">${marginFmt.main}</span>
                ${marginFmt.sub ? `<span class="vd-price-sub">${marginFmt.sub}</span>` : ''}
              </div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderTabContent(tabId) {
  if (tabId === 'dashboard') {
    return `
      <div class="vd-infusion-banner">
        <div class="vd-infusion-banner-copy">
          <h2>Portal ERP · Vida Divina</h2>
          <p>Catálogo oficial, costos de distribuidor (USD / PEN), paquetes de inicio, plan de compensación 50-50-50 y plantillas de WhatsApp integrados. Los registros operativos (leads y pedidos en vivo) se mantienen en cero hasta conectar el backend.</p>
        </div>
        <img src="/assets/aliados/vida_divina_logo_white_gold.png" alt="Vida Divina" class="vd-banner-logo-mark" />
        <svg class="vd-banner-wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,28 C220,62 420,-4 660,30 C890,62 1060,12 1200,26 L1200,60 L0,60 Z" fill="#FAF7F2" />
          <path d="M0,26 C220,60 420,-6 660,28 C890,60 1060,10 1200,24" fill="none" stroke="#ECBE5C" stroke-width="2.5" opacity="0.85" />
        </svg>
      </div>

      <div class="vd-kpi-grid">
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Catálogo Oficial</div>
          <div class="vd-kpi-value">${VIDA_DIVINA_PRODUCTS.length}</div>
          <div class="vd-kpi-meta">Productos en 5 líneas de marca</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Paquetes de Inicio</div>
          <div class="vd-kpi-value">${VIDA_DIVINA_STARTER_KITS.length}</div>
          <div class="vd-kpi-meta">Desde S/ 540 ($135 USD)</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Escalera de Rangos</div>
          <div class="vd-kpi-value">${VIDA_DIVINA_RANKS.length}</div>
          <div class="vd-kpi-meta">Plan 50-50-50 · Activo 120 PV</div>
        </div>
        <div class="vd-kpi-card">
          <div class="vd-kpi-label">Leads / Ventas en Vivo</div>
          <div class="vd-kpi-value">—</div>
          <div class="vd-kpi-meta">Sin backend ni CRM conectado aún</div>
        </div>
      </div>

      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Pilares del Modelo Comercial Vida Divina (Plan 50-50-50)</h3>
          <span class="vd-badge-base">Referencia Oficial</span>
        </div>
        <div class="vd-kits-grid">
          <div class="vd-kit-card">
            <div class="vd-kit-name">50% – 70% Venta Directa</div>
            <div class="vd-kit-price">S/ 30 → S/ 80</div>
            <div class="vd-kit-meta">Referencia Té Divina® individual (1 semana). Pack de 6 semanas: costo S/ 170 → venta S/ 300 (40 PV · S/ 130 utilidad).</div>
          </div>
          <div class="vd-kit-card">
            <div class="vd-kit-name">50% – 70% Inicio Rápido</div>
            <div class="vd-kit-price">$60 – $600 USD</div>
            <div class="vd-kit-meta">Bono en dólares a tarjeta Visa por cada afiliación directa según paquete (Basic $135 hasta Supreme $1,360).</div>
          </div>
          <div class="vd-kit-card">
            <div class="vd-kit-name">50% Cheque Igualador</div>
            <div class="vd-kit-price">Desde Plata (5,000 QV)</div>
            <div class="vd-kit-meta">Ganas el 50% adicional del cheque residual binario de tus socios directos sin descontarles nada.</div>
          </div>
        </div>
        <div style="margin-top:16px; display:flex; flex-wrap:wrap; gap:10px;">
          <button type="button" class="vd-btn-primary" data-vd-jump="catalogo">Explorar Catálogo y Costos →</button>
          <button type="button" class="vd-replay-door-btn" data-vd-jump="red">Ver Rangos & Simulador PV</button>
          <button type="button" class="vd-replay-door-btn" data-vd-jump="whatsapp">Ver Plantillas WhatsApp</button>
        </div>
      </div>
    `;
  }

  if (tabId === 'crm') {
    const stages = ['Nuevo Lead (Pauta)', 'Contactado', 'Seguimiento 48h', 'Cierre / Pedido', 'Reconsumo Mensual'];
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Embudo Comercial Vida Divina</h3>
          <span class="vd-badge-base">0 registros operativos · Sin backend</span>
        </div>
        <div class="vd-pipeline-grid">
          ${stages.map((stage) => `
            <div class="vd-stage-col">
              <div class="vd-stage-head">
                <span>${stage}</span>
                <span class="vd-stage-count">0</span>
              </div>
              <div class="vd-stage-empty">Sin leads conectados</div>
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
          <h3 class="vd-panel-title">Plantillas Base de Respuestas Rápidas & Campañas WhatsApp</h3>
          <span class="vd-badge-base">Motor en espera · ${VIDA_DIVINA_WHATSAPP_TEMPLATES.length} plantillas listas</span>
        </div>
        <p style="margin:0 0 16px; font-size:0.84rem; color:#6E5B5B;">
          Guiones de referencia configurados con los precios reales de Perú (Té Divina® S/ 80 / S/ 300, Café Sculpt Black S/ 260, Franquicia S/ 540) para copiar o conectar al chatbot IA en la siguiente fase.
        </p>
        <div class="vd-tpl-grid">
          ${VIDA_DIVINA_WHATSAPP_TEMPLATES.map((tpl) => `
            <div class="vd-tpl-card">
              <div class="vd-prod-head">
                <strong style="color:#9B0809; font-size:0.88rem;">${tpl.title}</strong>
                <span class="vd-prod-badge">${tpl.channel}</span>
              </div>
              <div style="font-size:0.74rem; color:#6E5B5B;"><strong>Disparador:</strong> ${tpl.trigger}</div>
              <div class="vd-tpl-body">${tpl.body}</div>
              <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="vd-replay-door-btn vd-copy-tpl-btn" data-copy-text="${tpl.body.replace(/"/g, '&quot;')}">Copiar texto</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (tabId === 'catalogo') {
    return `
      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Catálogo Oficial Vida Divina · Costos, PVP y Puntos PV</h3>
          <span class="vd-badge-base">${VIDA_DIVINA_PRODUCTS.length} productos · 5 líneas</span>
        </div>

        <div class="vd-toolbar-row">
          <input
            type="search"
            id="vd-catalog-search"
            class="vd-search-input"
            placeholder="Buscar producto, SKU o ingrediente (ej. Té Divina, Sculpt, Reishi, Chaga, 23K)..."
            value="${_divinaCatalogSearch.replace(/"/g, '&quot;')}"
          />
          <div class="vd-currency-toggle" role="group" aria-label="Moneda">
            <button type="button" class="vd-curr-btn ${_divinaCurrencyMode === 'dual' ? 'is-active' : ''}" data-vd-curr="dual">S/ + USD</button>
            <button type="button" class="vd-curr-btn ${_divinaCurrencyMode === 'pen' ? 'is-active' : ''}" data-vd-curr="pen">S/ PEN</button>
            <button type="button" class="vd-curr-btn ${_divinaCurrencyMode === 'usd' ? 'is-active' : ''}" data-vd-curr="usd">$ USD</button>
          </div>
        </div>

        <div class="vd-cat-pills" id="vd-cat-pills">
          ${VIDA_DIVINA_CATEGORIES.map((c) => `
            <button type="button" class="vd-cat-pill ${_divinaCatalogCategory === c.id ? 'is-active' : ''}" data-vd-cat="${c.id}">${c.label}</button>
          `).join('')}
        </div>

        <div id="vd-catalog-grid-host">
          ${renderCatalogCardsMarkup()}
        </div>
      </div>

      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Experiencia de Marca · Sobre de Infusión SVG (Té Divina®)</h3>
          <span class="vd-badge-base">Detalle Interactivo</span>
        </div>
        <div class="vd-sachet-demo">
          <div class="vd-sachet-wrap" id="vd-sachet-interactive" title="Toca para simular la apertura del sobre">
            <svg viewBox="0 0 180 230" width="170" height="218" aria-label="Sobre de infusión Vida Divina">
              <g class="vd-sachet-steam" stroke="#ECBE5C" stroke-width="2.5" fill="none" stroke-linecap="round">
                <path d="M65 38 Q58 22 68 10" />
                <path d="M90 34 Q83 18 93 6" />
                <path d="M115 38 Q108 22 118 10" />
              </g>
              <rect x="20" y="54" width="140" height="162" rx="14" fill="#9B0809" stroke="#ECBE5C" stroke-width="3" />
              <rect x="30" y="66" width="120" height="138" rx="8" fill="none" stroke="#ECBE5C" stroke-width="1.2" opacity="0.65" />
              <line x1="20" y1="54" x2="160" y2="54" stroke="#ECBE5C" stroke-width="2" stroke-dasharray="6 4" />
              <circle cx="90" cy="126" r="36" fill="#FFFFFF" stroke="#ECBE5C" stroke-width="2.5" />
              <image href="/assets/aliados/vida_divina_logo_brand.png" x="59" y="96" width="62" height="60" preserveAspectRatio="xMidYMid meet" />
              <text x="90" y="185" text-anchor="middle" fill="#F7E3B5" font-size="8.2" letter-spacing="1.4" font-family="sans-serif">INFUSIÓN BOTÁNICA</text>
              <g class="vd-sachet-top">
                <path d="M20 40 C20 34 25 30 32 30 L148 30 C155 30 160 34 160 40 L160 54 L20 54 Z" fill="#6E0506" stroke="#ECBE5C" stroke-width="2.5" />
                <polygon points="18,48 26,52 18,56" fill="#ECBE5C" />
                <polygon points="162,48 154,52 162,56" fill="#ECBE5C" />
              </g>
            </svg>
          </div>
          <div style="flex:1; min-width:240px;">
            <h3 style="margin:0 0 8px; color:#9B0809; font-size:1.05rem;">Sobre Oficial Té Divina® (1 Semana · S/ 80)</h3>
            <p style="margin:0 0 14px; color:#6E5B5B; font-size:0.86rem; line-height:1.55;">
              Toca el sobre SVG para abrir la tira superior dorada. Referencia de negocio Perú: costo mayorista S/ 30 por sobre, PVP S/ 80 (S/ 50 de utilidad) o paquete de 6 sobres a S/ 300 (40 PV).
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
          <h3 class="vd-panel-title">Paquetes de Inicio / Franquicia (Starter Packs)</h3>
          <span class="vd-badge-base">Activación de Código + Tienda Virtual</span>
        </div>
        <div class="vd-kits-grid">
          ${VIDA_DIVINA_STARTER_KITS.map((k) => `
            <div class="vd-kit-card">
              <div class="vd-kit-name">${k.name}</div>
              <div class="vd-kit-price">S/ ${k.pricePen.toLocaleString('es-PE')} <span style="font-size:0.8rem; color:#6E5B5B;">($${k.priceUsd} USD)</span></div>
              <div class="vd-kit-meta">
                <strong>Inventario:</strong> ${k.inventoryNote}<br />
                <strong>Volumen base:</strong> ${k.pv} PV<br />
                <strong>Venta pública est.:</strong> S/ ${k.projectedRetailPen.toLocaleString('es-PE')}
              </div>
              <div class="vd-kit-profit">
                Utilidad venta directa: S/ ${k.projectedProfitPen.toLocaleString('es-PE')} · Bono Inicio Rápido patrocinador: $${k.sponsorFastStartUsd} USD
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Calculadora Rápida de Margen & Puntos PV</h3>
          <span class="vd-badge-base">Simulación en vivo (sin guardar data)</span>
        </div>
        <div class="vd-calc-box">
          <div class="vd-calc-field">
            <label for="vd-calc-prod">Producto del Catálogo</label>
            <select id="vd-calc-prod">
              ${VIDA_DIVINA_PRODUCTS.map((p) => `<option value="${p.id}">${p.name} (${p.pv} PV)</option>`).join('')}
            </select>
          </div>
          <div class="vd-calc-field">
            <label for="vd-calc-qty">Unidades / Mes</label>
            <input type="number" id="vd-calc-qty" min="1" max="1000" value="30" />
          </div>
          <div class="vd-calc-result" id="vd-calc-output"></div>
        </div>
      </div>

      <div class="vd-panel">
        <div class="vd-panel-header">
          <h3 class="vd-panel-title">Tabla Oficial de Rangos · Plan de Compensación Vida Divina</h3>
          <span class="vd-badge-base">Activación Mensual: 120 PV</span>
        </div>
        <div class="vd-table-wrap">
          <table class="vd-table">
            <thead>
              <tr>
                <th>Rango</th>
                <th>Volumen Mínimo (QV)</th>
                <th>Binario Base</th>
                <th>Inicio Rápido</th>
                <th>Cheque Igualador</th>
                <th>Referencia Operativa</th>
              </tr>
            </thead>
            <tbody>
              ${VIDA_DIVINA_RANKS.map((r) => {
                const isKey = r.rank.includes('Plata') || r.rank.includes('Oro (Gold)') || r.rank.includes('Diamante');
                return `
                  <tr class="${isKey ? 'is-highlight' : ''}">
                    <td><strong>${r.rank}</strong></td>
                    <td style="font-family:'Space Mono', monospace;">${r.qv.toLocaleString('en-US')} QV</td>
                    <td>${r.binaryPct}</td>
                    <td>${r.fastTrackPct}</td>
                    <td>${r.checkMatch}</td>
                    <td>${r.note}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `
    <div class="vd-panel">
      <div class="vd-panel-header">
        <h3 class="vd-panel-title">Base de Datos, APIs & Integraciones</h3>
        <span class="vd-badge-base">Catálogo Maestro Activo · Backend Offline</span>
      </div>
      <div class="vd-kits-grid" style="margin-bottom:18px;">
        <div class="vd-kit-card">
          <div class="vd-kit-name">Catálogo Maestro & Plan 50-50-50</div>
          <div class="vd-kit-price" style="font-size:1rem; color:#15803d;">● Cargado (Local)</div>
          <div class="vd-kit-meta">${VIDA_DIVINA_PRODUCTS.length} productos, ${VIDA_DIVINA_STARTER_KITS.length} kits, ${VIDA_DIVINA_RANKS.length} rangos y ${VIDA_DIVINA_WHATSAPP_TEMPLATES.length} plantillas WhatsApp.</div>
        </div>
        <div class="vd-kit-card">
          <div class="vd-kit-name">Firestore / CRM Operativo</div>
          <div class="vd-kit-price" style="font-size:1rem; color:#9B0809;">○ Desconectado</div>
          <div class="vd-kit-meta">Sin colecciones creadas ni datos de clientes/ventas cruzados con otros ERPs del Holding.</div>
        </div>
        <div class="vd-kit-card">
          <div class="vd-kit-name">WhatsApp Business / Bot IA</div>
          <div class="vd-kit-price" style="font-size:1rem; color:#9B0809;">○ Desconectado</div>
          <div class="vd-kit-meta">Listo para conectar webhooks de Meta Ads, TikTok y automatizador de mensajes en Fase 2.</div>
        </div>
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
            <span>Catálogo listo · Sin backend</span>
          </div>
          <button type="button" class="vd-exit-btn" id="vd-exit-btn">← Volver a QZ-Hub</button>
        </div>
      </aside>

      <section class="vd-main">
        <header class="vd-topbar">
          <div class="vd-topbar-left">
            <h1 id="vd-topbar-title">Dashboard Ejecutivo</h1>
            <p id="vd-topbar-desc">Resumen del ecosistema Vida Divina ERP</p>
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

  function updateCalculator() {
    const prodSel = root.querySelector('#vd-calc-prod');
    const qtyInput = root.querySelector('#vd-calc-qty');
    const outEl = root.querySelector('#vd-calc-output');
    if (!prodSel || !qtyInput || !outEl) return;

    const prod = VIDA_DIVINA_PRODUCTS.find((p) => p.id === prodSel.value) || VIDA_DIVINA_PRODUCTS[0];
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const totalCostPen = prod.costPen * qty;
    const totalRetailPen = prod.retailPen * qty;
    const totalProfitPen = totalRetailPen - totalCostPen;
    const totalPv = prod.pv * qty;

    outEl.innerHTML = `
      <div><strong>Inversión (Costo):</strong> S/ ${totalCostPen.toLocaleString('es-PE')} ($${(prod.costUsd * qty).toFixed(0)} USD)</div>
      <div><strong>Venta Pública:</strong> S/ ${totalRetailPen.toLocaleString('es-PE')} · <strong>Utilidad:</strong> S/ ${totalProfitPen.toLocaleString('es-PE')}</div>
      <div style="color:#ECBE5C; font-weight:800; margin-top:3px;">Volumen Generado: ${totalPv.toLocaleString('en-US')} PV</div>
    `;
  }

  function bindDynamicTabInteractions() {
    // Sachet tear-open
    const sachetWrap = root.querySelector('#vd-sachet-interactive');
    const toggleBtn = root.querySelector('#vd-toggle-sachet-btn');
    const toggleSachet = () => {
      if (sachetWrap) sachetWrap.classList.toggle('is-torn');
    };
    if (sachetWrap) sachetWrap.addEventListener('click', toggleSachet);
    if (toggleBtn) toggleBtn.addEventListener('click', toggleSachet);

    // Quick jump buttons from dashboard
    root.querySelectorAll('[data-vd-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dest = btn.getAttribute('data-vd-jump');
        if (dest) selectTab(dest);
      });
    });

    // Catalog search, category & currency controls
    const searchInput = root.querySelector('#vd-catalog-search');
    const gridHost = root.querySelector('#vd-catalog-grid-host');
    if (searchInput && gridHost) {
      searchInput.addEventListener('input', (e) => {
        _divinaCatalogSearch = e.target.value || '';
        gridHost.innerHTML = renderCatalogCardsMarkup();
      });
    }

    root.querySelectorAll('[data-vd-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        _divinaCatalogCategory = btn.getAttribute('data-vd-cat') || 'all';
        root.querySelectorAll('[data-vd-cat]').forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-vd-cat') === _divinaCatalogCategory)
        );
        if (gridHost) gridHost.innerHTML = renderCatalogCardsMarkup();
      });
    });

    root.querySelectorAll('[data-vd-curr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        _divinaCurrencyMode = btn.getAttribute('data-vd-curr') || 'dual';
        root.querySelectorAll('[data-vd-curr]').forEach((b) =>
          b.classList.toggle('is-active', b.getAttribute('data-vd-curr') === _divinaCurrencyMode)
        );
        if (gridHost) gridHost.innerHTML = renderCatalogCardsMarkup();
      });
    });

    // Copy WhatsApp templates
    root.querySelectorAll('.vd-copy-tpl-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const txt = btn.getAttribute('data-copy-text') || '';
        try {
          await navigator.clipboard.writeText(txt);
          btn.textContent = '✓ Copiado';
          addDivinaTimer(() => { btn.textContent = 'Copiar texto'; }, 1600);
        } catch (_) {
          btn.textContent = 'Copia manual';
        }
      });
    });

    // PV & Margin Calculator
    const prodSel = root.querySelector('#vd-calc-prod');
    const qtyInput = root.querySelector('#vd-calc-qty');
    if (prodSel && qtyInput) {
      prodSel.addEventListener('change', updateCalculator);
      qtyInput.addEventListener('input', updateCalculator);
      updateCalculator();
    }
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
