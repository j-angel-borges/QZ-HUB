// ==============================================================================
// QZ-HUB — RHIZOMATIC MIND-MAP (FULLSCREEN HOME + 80% TRANSLUCENT POPUP MODE)
// Dual-Brand Identity: QUARZ Architectural vs Zentry Liquid Glass
// ==============================================================================

let _expandedBranch = null; // null | 'quarz' | 'zentry' | 'aliados'
let _expandedQuarzGroup = null; // null | 'gestion' | 'herramientas'
let _expandedZentryGroup = null; // null | 'recursos' | 'gestion' | 'mesa'
let _rhizomeResizeObserver = null;
let _rhizomeIntroPlayed = false;
let _rhizomeTrackRaf = null;
let _rhizomeIntroTimer = null;
let _rhizomeCollapseTimer = null;
let _rhizomePopupCloseTimer = null;
let _popupSessionId = 0;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clearRhizomeSchedulers() {
  if (_rhizomeTrackRaf) {
    cancelAnimationFrame(_rhizomeTrackRaf);
    _rhizomeTrackRaf = null;
  }
  if (_rhizomeIntroTimer) {
    clearTimeout(_rhizomeIntroTimer);
    _rhizomeIntroTimer = null;
  }
  if (_rhizomeCollapseTimer) {
    clearTimeout(_rhizomeCollapseTimer);
    _rhizomeCollapseTimer = null;
  }
}

const RHIZOME_DATA = {
  quarz: {
    id: 'quarz',
    title: 'QUARZ',
    logo: '/assets/quarz/QUARZ_3D_Cuarzo_Vertical_QZ-removebg-preview.png',
    groups: [
      {
        id: 'gestion',
        title: 'Gestión',
        icon: '⏱️',
        items: [
          {
            id: 'backlog',
            href: '#backlog',
            icon: '⏱️',
            title: 'Backlog',
            desc: 'Timeblocking, Bio-Tracker, Tableros, Keep, TypeDown & Construcciones'
          }
        ]
      },
      {
        id: 'herramientas',
        title: 'Herramientas',
        icon: '💻',
        items: [
          {
            id: 'herramientas',
            href: '#herramientas',
            icon: '💻',
            title: 'Terminal AGY',
            desc: 'Cockpit remoto, artefactos y automatización'
          },
          {
            id: 'remote',
            href: '#remote',
            icon: '🖱️',
            title: 'Quarz Remote',
            desc: 'Trackpad Wi-Fi para PC & TV + Descarga'
          }
        ]
      }
    ]
  },
  zentry: {
    id: 'zentry',
    title: 'Zentry',
    logo: '/assets/zentry/zentry_logo_192.png',
    groups: [
      {
        id: 'recursos',
        title: 'Recursos',
        icon: '✨',
        items: [
          {
            id: 'prospeccion',
            href: '#prospeccion',
            icon: '🎯',
            title: 'Zentry ERP',
            desc: 'CRM ERP & Gestión Comercial'
          },
          {
            id: 'demobook',
            href: '#demobook',
            icon: '💼',
            title: 'Recursos comerciales',
            desc: 'Bienestar, Slides, Features, Repertorio & Pre-Cierres'
          },
          {
            id: 'accesos',
            href: '#accesos',
            icon: '🔗',
            title: 'Accesos',
            desc: 'Portales y web apps en producción'
          }
        ]
      },
      {
        id: 'gestion',
        title: 'Gestión',
        icon: 'logo',
        items: [
          {
            id: 'backlog-zentry',
            href: '#backlog/zentry',
            icon: 'logo',
            title: 'Tablero Zentry',
            desc: 'Roadmap de producto, sprints y pendientes'
          }
        ]
      },
      {
        id: 'mesa',
        title: 'Mesa de Trabajo',
        icon: '🎨',
        items: [
          {
            id: 'branding',
            href: '#branding',
            icon: '🎨',
            title: 'Brand Guide',
            desc: 'Identidad visual y activos oficiales'
          },
          {
            id: 'iacontext',
            href: '#iacontext',
            icon: '🤖',
            title: 'Contextos de IA',
            desc: 'Directivas SSOT y prompts maestros'
          }
        ]
      }
    ]
  },
  aliados: {
    id: 'aliados',
    title: 'Holding',
    items: [
      {
        id: 'vitality-core',
        href: '#vitality-core',
        logo: '/assets/aliados/vitality_core_logo.png',
        logoAlt: 'Vitality Core',
        brandClass: 'aliado-vitality',
        title: 'Vitality Core',
        desc: 'ERP & Gestión Comercial Vitality'
      },
      {
        id: 'papi-ranking',
        href: '#papi-ranking',
        logo: '/assets/aliados/papi_ranking_logo.png',
        logoAlt: 'Papi Ranking',
        brandClass: 'aliado-papi',
        title: 'Papi Ranking',
        desc: 'Plataforma Oficial papi-ranking.web.app'
      },
      {
        id: 'divina',
        href: '#divina',
        logo: '/assets/aliados/vida_divina_logo.png',
        logoAlt: 'Vida Divina',
        brandClass: 'aliado-divina',
        title: 'Vida Divina',
        desc: 'ERP Comercial & Infusiones · /divina'
      },
      {
        id: 'workademy',
        href: '#wk',
        logo: '/assets/aliados/workademy_logo.png',
        logoAlt: 'Workademy',
        brandClass: 'aliado-workademy',
        title: 'Workademy',
        desc: 'BarrioFit AI · Entrenamiento · /wk'
      }
    ]
  }
};

export function renderRhizomeHome(container, options = {}) {
  if (!container) return;
  clearRhizomeSchedulers();

  const isPopup = Boolean(options.isPopup);
  const onClosePopup = typeof options.onClose === 'function' ? options.onClose : null;

  const isFocused = _expandedBranch !== null;
  const isQuarzOpen = _expandedBranch === 'quarz';
  const isZentryOpen = _expandedBranch === 'zentry';
  const isAliadosOpen = _expandedBranch === 'aliados';
  const reducedMotion = prefersReducedMotion();
  const shouldPlayIntro = !isPopup && !isFocused && !_rhizomeIntroPlayed && !reducedMotion;
  if (shouldPlayIntro) {
    _rhizomeIntroPlayed = true;
  }

  container.innerHTML = `
    <section class="rhizome-stage ${isPopup ? 'is-popup-mode' : ''} ${shouldPlayIntro ? 'is-intro-boot' : ''} ${isFocused ? 'has-focus' : ''} ${isQuarzOpen ? 'focus-quarz' : ''} ${isZentryOpen ? 'focus-zentry' : ''} ${isAliadosOpen ? 'focus-aliados' : ''}" id="rhizome-stage">
      <!-- Ambient Dual-Brand Background Aura -->
      <div class="rhizome-ambient-bg" aria-hidden="true">
        <div class="rhizome-aura-quarz"></div>
        <div class="rhizome-aura-zentry"></div>
        <div class="rhizome-grid-overlay"></div>
      </div>

      ${isPopup ? `
        <button type="button" class="rhizome-popup-close-btn" id="rhizome-popup-close-btn" title="Cerrar mapa" aria-label="Cerrar">✕</button>
      ` : ''}

      <!-- Focus Blur Backdrop (click anywhere outside to reset focus) -->
      <div class="rhizome-focus-backdrop ${isFocused ? 'active' : ''}" id="rhizome-focus-backdrop"></div>

      <!-- Dynamic SVG Rhizome Connectors -->
      <svg class="rhizome-svg-layer" id="rhizome-svg-layer" aria-hidden="true">
        <defs>
          <linearGradient id="qzVeinGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#c2be9f" stop-opacity="0.95" />
            <stop offset="60%" stop-color="#111111" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#a6ff00" stop-opacity="0.7" />
          </linearGradient>
          <linearGradient id="zentryVeinGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#533B87" stop-opacity="0.9" />
            <stop offset="55%" stop-color="#7A59BF" stop-opacity="0.8" />
            <stop offset="100%" stop-color="#00F2FE" stop-opacity="0.9" />
          </linearGradient>
          <linearGradient id="aliadosVeinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#c2be9f" stop-opacity="0.95" />
            <stop offset="60%" stop-color="#111111" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#a6ff00" stop-opacity="0.7" />
          </linearGradient>
          <filter id="rhizomeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g id="rhizome-paths-group"></g>
      </svg>

      <!-- Rhizome Canvas Grid -->
      <div class="rhizome-canvas" id="rhizome-canvas">

        <!-- LEFT CONSTELLATION: QUARZ (Architectural / Editorial Gold) -->
        <div class="rhizome-branch rhizome-branch-quarz ${isQuarzOpen ? 'is-expanded' : ''} ${(isFocused && !isQuarzOpen) ? 'is-dimmed' : ''}" id="rhizome-branch-quarz">
          <button type="button" class="rhizome-brand-node node-quarz ${isQuarzOpen ? 'is-active' : ''}" id="node-brand-quarz" aria-expanded="${isQuarzOpen}">
            <svg class="brand-card-trace-svg trace-quarz" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <rect x="1.5" y="1.5" width="97" height="97" rx="14" ry="14" pathLength="1" class="brand-card-trace-rect" />
            </svg>
            <div class="node-quarz-corner-tl"></div>
            <div class="node-quarz-corner-br"></div>
            <div class="brand-node-minimal-row">
              <div class="brand-logo-frame frame-quarz">
                <img src="${RHIZOME_DATA.quarz.logo}" alt="QUARZ" />
              </div>
              <h2 class="brand-node-title title-quarz">${RHIZOME_DATA.quarz.title}</h2>
              <span class="node-chevron chevron-quarz">${isQuarzOpen ? '✕' : '→'}</span>
            </div>
          </button>

          <!-- QUARZ Sub-branches (Groups + Leaves) -->
          <div class="rhizome-children children-quarz ${isQuarzOpen ? 'is-open' : ''}" id="rhizome-children-quarz">
            ${RHIZOME_DATA.quarz.groups.map((grp, gIdx) => {
              const isGrpOpen = _expandedQuarzGroup === grp.id || _expandedQuarzGroup === null;
              return `
                <div class="quarz-subbranch ${isGrpOpen ? 'is-open' : ''}" style="--leaf-i: ${gIdx}">
                  <button type="button" class="quarz-group-pill" data-quarz-group="${grp.id}">
                    <span class="quarz-group-icon">${grp.icon}</span>
                    <span class="quarz-group-label">${grp.title}</span>
                    <span class="quarz-group-count">${grp.items.length}</span>
                  </button>
                  <div class="quarz-group-leaves">
                    <div class="quarz-group-leaves-inner">
                      ${grp.items.map((item, iIdx) => `
                        <a href="${item.href}" class="rhizome-leaf-node leaf-quarz" style="--leaf-i: ${gIdx + iIdx}" data-parent="node-brand-quarz">
                          <span class="leaf-icon icon-quarz">${item.icon}</span>
                          <div class="leaf-info">
                            <strong>${item.title}</strong>
                          </div>
                          <span class="leaf-arrow">↗</span>
                        </a>
                      `).join('')}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- CENTER ROOT NUCLEUS: QZ-HUB -->
        <div class="rhizome-nucleus-wrap ${isFocused ? 'is-receded' : ''}">
          <button type="button" class="rhizome-nucleus-node" id="node-root-qzhub" title="Restablecer mapa">
            <span class="nucleus-ring ring-outer"></span>
            <span class="nucleus-ring ring-inner"></span>
            <img src="/assets/quarz/QUARZ_3D_Cuarzo_Vertical_QZ-removebg-preview.png" alt="QZ-Hub" class="nucleus-logo" />
            <span class="nucleus-title">QZ-HUB</span>
          </button>
        </div>

        <!-- RIGHT CONSTELLATION: ZENTRY (Organic Liquid Glass) -->
        <div class="rhizome-branch rhizome-branch-zentry ${isZentryOpen ? 'is-expanded' : ''} ${(isFocused && !isZentryOpen) ? 'is-dimmed' : ''}" id="rhizome-branch-zentry">
          <button type="button" class="rhizome-brand-node node-zentry ${isZentryOpen ? 'is-active' : ''}" id="node-brand-zentry" aria-expanded="${isZentryOpen}">
            <svg class="brand-card-trace-svg trace-zentry" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <rect x="1.5" y="1.5" width="97" height="97" rx="14" ry="14" pathLength="1" class="brand-card-trace-rect" />
            </svg>
            <div class="node-zentry-aurora-glow" aria-hidden="true"></div>
            <div class="brand-node-minimal-row">
              <div class="brand-logo-frame frame-zentry">
                <img src="${RHIZOME_DATA.zentry.logo}" alt="Zentry" />
              </div>
              <h2 class="brand-node-title title-zentry">${RHIZOME_DATA.zentry.title}</h2>
              <span class="node-chevron chevron-zentry">${isZentryOpen ? '✕' : '✦'}</span>
            </div>
          </button>

          <!-- ZENTRY Sub-branches (Groups + Leaves) -->
          <div class="rhizome-children children-zentry ${isZentryOpen ? 'is-open' : ''}" id="rhizome-children-zentry">
            ${RHIZOME_DATA.zentry.groups.map((grp, gIdx) => {
              const isGrpOpen = _expandedZentryGroup === grp.id || _expandedZentryGroup === null;
              return `
                <div class="zentry-subbranch ${isGrpOpen ? 'is-open' : ''}" style="--leaf-i: ${gIdx}">
                  <button type="button" class="zentry-group-pill" data-zentry-group="${grp.id}">
                    <span class="zentry-group-icon">
                      ${grp.icon === 'logo'
                        ? `<img src="/assets/zentry/zentry_logo_192.png" alt="Zentry" class="zentry-mini-logo" />`
                        : grp.icon}
                    </span>
                    <span class="zentry-group-label">${grp.title}</span>
                    <span class="zentry-group-count">${grp.items.length}</span>
                  </button>
                  <div class="zentry-group-leaves">
                    <div class="zentry-group-leaves-inner">
                      ${grp.items.map((item, iIdx) => `
                        <a href="${item.href}" class="rhizome-leaf-node leaf-zentry" style="--leaf-i: ${gIdx + iIdx}">
                          <span class="leaf-icon icon-zentry">
                            ${item.icon === 'logo'
                              ? `<img src="/assets/zentry/zentry_logo_192.png" alt="Zentry" class="zentry-mini-logo" />`
                              : item.icon}
                          </span>
                          <div class="leaf-info">
                            <strong>${item.title}</strong>
                          </div>
                          <span class="leaf-arrow">→</span>
                        </a>
                      `).join('')}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- BOTTOM-CENTER CONSTELLATION: HOLDING (Vitality Core & Papi Ranking) -->
        <div class="rhizome-branch rhizome-branch-aliados ${isAliadosOpen ? 'is-expanded' : ''} ${(isFocused && !isAliadosOpen) ? 'is-dimmed' : ''}" id="rhizome-branch-aliados">
          <button type="button" class="rhizome-brand-node node-aliados ${isAliadosOpen ? 'is-active' : ''}" id="node-brand-aliados" aria-expanded="${isAliadosOpen}">
            <svg class="brand-card-trace-svg trace-aliados" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <rect x="1.5" y="1.5" width="97" height="97" rx="14" ry="14" pathLength="1" class="brand-card-trace-rect" />
            </svg>
            <div class="node-quarz-corner-tl"></div>
            <div class="node-quarz-corner-br"></div>
            <div class="brand-node-minimal-row">
              <div class="brand-logo-frame frame-aliados" aria-hidden="true">
                <img src="/assets/aliados/vitality_core_logo.png" alt="Vitality Core" class="aliados-mini-emblem emblem-vitality" />
                <img src="/assets/aliados/papi_ranking_logo.png" alt="Papi Ranking" class="aliados-mini-emblem emblem-papi" />
              </div>
              <h2 class="brand-node-title title-aliados">${RHIZOME_DATA.aliados.title}</h2>
              <span class="node-chevron chevron-aliados">${isAliadosOpen ? '✕' : '↓'}</span>
            </div>
          </button>

          <!-- EMPRESAS ALIADAS Child Nodes -->
          <div class="rhizome-children children-aliados ${isAliadosOpen ? 'is-open' : ''}" id="rhizome-children-aliados">
            ${RHIZOME_DATA.aliados.items.map((item, idx) => `
              <a href="${item.href}" class="rhizome-leaf-node leaf-aliados ${item.brandClass}" style="--leaf-i: ${idx}" data-parent="node-brand-aliados">
                <span class="leaf-icon icon-aliados icon-${item.id}">
                  <img src="${item.logo}" alt="${item.logoAlt}" class="aliado-leaf-logo" />
                </span>
                <div class="leaf-info">
                  <strong>${item.title}</strong>
                  <small>${item.desc}</small>
                </div>
                <span class="leaf-arrow">↗</span>
              </a>
            `).join('')}
          </div>
        </div>

      </div>

      <!-- Terminal Endpoint Dots Overlay (marks exact line termination on expanded cards) -->
      <svg class="rhizome-dots-layer" id="rhizome-dots-layer" aria-hidden="true">
        <g id="rhizome-dots-group"></g>
      </svg>
    </section>
  `;

  attachRhizomeEvents(container, options, onClosePopup);

  // Initial SVG build + live frame-locked tracking during CSS motion
  // (updates d/cx/cy in-place so CSS stroke-draw animations NEVER replay or jump!)
  requestAnimationFrame(() => {
    drawRhizomeConnections(container, { forceRebuild: true });
    if (shouldPlayIntro) {
      trackRhizomeConnections(container, 1750);
    } else if (_expandedBranch !== null) {
      trackRhizomeConnections(container, 460);
    } else if (isPopup) {
      trackRhizomeConnections(container, 360);
    }
  });

  if (shouldPlayIntro) {
    _rhizomeIntroTimer = window.setTimeout(() => {
      _rhizomeIntroTimer = null;
      const stageEl = container.querySelector('#rhizome-stage');
      if (stageEl) stageEl.classList.remove('is-intro-boot');
      // Sync in-place without destroying existing SVG nodes
      drawRhizomeConnections(container, { forceRebuild: false });
    }, 1820);
  }
}

function attachRhizomeEvents(container, options, onClosePopup) {
  const quarzBtn = container.querySelector('#node-brand-quarz');
  const zentryBtn = container.querySelector('#node-brand-zentry');
  const aliadosBtn = container.querySelector('#node-brand-aliados');
  const rootBtn = container.querySelector('#node-root-qzhub');
  const backdrop = container.querySelector('#rhizome-focus-backdrop');
  const closePopupBtn = container.querySelector('#rhizome-popup-close-btn');

  const collapseExpandedBranch = () => {
    const stageEl = container.querySelector('#rhizome-stage');
    if (_expandedBranch === null) return;
    if (!stageEl || stageEl.classList.contains('is-closing')) return;

    if (prefersReducedMotion()) {
      _expandedBranch = null;
      _expandedQuarzGroup = null;
      _expandedZentryGroup = null;
      renderRhizomeHome(container, options);
      return;
    }

    stageEl.classList.add('is-closing');
    trackRhizomeConnections(container, 280);
    _rhizomeCollapseTimer = window.setTimeout(() => {
      _rhizomeCollapseTimer = null;
      _expandedBranch = null;
      _expandedQuarzGroup = null;
      _expandedZentryGroup = null;
      renderRhizomeHome(container, options);
    }, 285);
  };

  if (quarzBtn) {
    quarzBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (_expandedBranch === 'quarz') {
        collapseExpandedBranch();
      } else {
        _expandedBranch = 'quarz';
        _expandedQuarzGroup = null;
        _expandedZentryGroup = null;
        renderRhizomeHome(container, options);
      }
    });
  }

  if (zentryBtn) {
    zentryBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (_expandedBranch === 'zentry') {
        collapseExpandedBranch();
      } else {
        _expandedBranch = 'zentry';
        _expandedQuarzGroup = null;
        _expandedZentryGroup = null;
        renderRhizomeHome(container, options);
      }
    });
  }

  if (aliadosBtn) {
    aliadosBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (_expandedBranch === 'aliados') {
        collapseExpandedBranch();
      } else {
        _expandedBranch = 'aliados';
        _expandedQuarzGroup = null;
        _expandedZentryGroup = null;
        renderRhizomeHome(container, options);
      }
    });
  }

  if (rootBtn) {
    rootBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (_expandedBranch !== null) {
        collapseExpandedBranch();
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      collapseExpandedBranch();
    });
  }

  // Clicking anywhere on the empty stage outside cards/buttons smoothly collapses & returns
  const stageEl = container.querySelector('#rhizome-stage');
  if (stageEl) {
    stageEl.addEventListener('click', (e) => {
      if (_expandedBranch === null) return;
      const clickedInteractive = e.target.closest(
        '.rhizome-brand-node, .rhizome-leaf-node, .quarz-group-pill, .zentry-group-pill, .rhizome-popup-close-btn'
      );
      if (!clickedInteractive) {
        collapseExpandedBranch();
      }
    });
  }

  if (closePopupBtn && onClosePopup) {
    closePopupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClosePopup();
    });
  }

  // Close popup automatically when clicking any leaf link
  if (onClosePopup) {
    container.querySelectorAll('.rhizome-leaf-node').forEach(link => {
      link.addEventListener('click', () => {
        onClosePopup();
      });
    });
  }

  // In-place QUARZ sub-branch toggle (zero DOM wipe, smooth grid-row glide + live SVG sync)
  container.querySelectorAll('.quarz-group-pill[data-quarz-group]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const grpId = btn.dataset.quarzGroup;
      _expandedQuarzGroup = _expandedQuarzGroup === grpId ? null : grpId;

      container.querySelectorAll('.quarz-subbranch').forEach((sub) => {
        const pill = sub.querySelector('.quarz-group-pill[data-quarz-group]');
        const subId = pill ? pill.dataset.quarzGroup : null;
        const shouldBeOpen = _expandedQuarzGroup === null || _expandedQuarzGroup === subId;
        sub.classList.toggle('is-open', shouldBeOpen);
      });

      trackRhizomeConnections(container, 320);
    });
  });

  // In-place Zentry sub-branch toggle (zero DOM wipe, smooth grid-row glide + live SVG sync)
  container.querySelectorAll('.zentry-group-pill[data-zentry-group]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const grpId = btn.dataset.zentryGroup;
      _expandedZentryGroup = _expandedZentryGroup === grpId ? null : grpId;

      container.querySelectorAll('.zentry-subbranch').forEach((sub) => {
        const pill = sub.querySelector('.zentry-group-pill[data-zentry-group]');
        const subId = pill ? pill.dataset.zentryGroup : null;
        const shouldBeOpen = _expandedZentryGroup === null || _expandedZentryGroup === subId;
        sub.classList.toggle('is-open', shouldBeOpen);
      });

      trackRhizomeConnections(container, 320);
    });
  });

  if (_rhizomeResizeObserver) {
    _rhizomeResizeObserver.disconnect();
  }
  const stage = container.querySelector('#rhizome-stage');
  if (stage && typeof ResizeObserver !== 'undefined') {
    _rhizomeResizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => drawRhizomeConnections(container, { forceRebuild: false }));
    });
    _rhizomeResizeObserver.observe(stage);
  }
}

function trackRhizomeConnections(scopeEl, durationMs = 420) {
  if (_rhizomeTrackRaf) {
    cancelAnimationFrame(_rhizomeTrackRaf);
    _rhizomeTrackRaf = null;
  }
  if (prefersReducedMotion()) {
    drawRhizomeConnections(scopeEl, { forceRebuild: false });
    return;
  }
  const startTime = performance.now();
  const tick = (now) => {
    drawRhizomeConnections(scopeEl, { forceRebuild: false });
    if (now - startTime < durationMs) {
      _rhizomeTrackRaf = requestAnimationFrame(tick);
    } else {
      _rhizomeTrackRaf = null;
      drawRhizomeConnections(scopeEl, { forceRebuild: false });
    }
  };
  _rhizomeTrackRaf = requestAnimationFrame(tick);
}

function drawRhizomeConnections(scopeEl, opts = {}) {
  const root = scopeEl || document;
  const stage = root.querySelector('#rhizome-stage');
  const svg = root.querySelector('#rhizome-svg-layer');
  const group = root.querySelector('#rhizome-paths-group');
  const dotsSvg = root.querySelector('#rhizome-dots-layer');
  const dotsGroup = root.querySelector('#rhizome-dots-group');
  const rootEl = root.querySelector('#node-root-qzhub');
  const quarzEl = root.querySelector('#node-brand-quarz');
  const zentryEl = root.querySelector('#node-brand-zentry');
  const aliadosEl = root.querySelector('#node-brand-aliados');

  if (!stage || !svg || !group || !rootEl || !quarzEl || !zentryEl) return;

  const sRect = stage.getBoundingClientRect();
  if (sRect.width < 2 || sRect.height < 2) return;

  const vb = `0 0 ${Math.max(1, sRect.width)} ${Math.max(1, sRect.height)}`;
  svg.setAttribute('viewBox', vb);
  if (dotsSvg) dotsSvg.setAttribute('viewBox', vb);

  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - sRect.left + r.width / 2,
      y: r.top - sRect.top + r.height / 2
    };
  };

  const bottomCenterOf = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - sRect.left + r.width / 2,
      y: r.bottom - sRect.top
    };
  };

  const topCenterOf = (el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - sRect.left + r.width / 2,
      y: r.top - sRect.top
    };
  };

  const isPortraitLayout = sRect.height > sRect.width || sRect.width <= 900;

  const makeCurve = (a, b) => {
    if (isPortraitLayout) {
      const dy = (b.y - a.y) * 0.52;
      const dx = (b.x - a.x) * 0.15;
      return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y + dy}, ${b.x - dx} ${b.y - dy}, ${b.x} ${b.y}`;
    }
    const dx = (b.x - a.x) * 0.52;
    const dy = (b.y - a.y) * 0.15;
    return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y + dy}, ${b.x - dx} ${b.y - dy}, ${b.x} ${b.y}`;
  };

  const modeKey = _expandedBranch || 'root';
  const existingMode = group.dataset.rhizomeMode || '';
  const mustRebuild = Boolean(opts.forceRebuild) || existingMode !== modeKey || group.childElementCount === 0;

  if (_expandedBranch === null) {
    const rootPt = centerOf(rootEl);
    const quarzPt = centerOf(quarzEl);
    const zentryPt = centerOf(zentryEl);
    const dQuarz = makeCurve(rootPt, quarzPt);
    const dZentry = makeCurve(rootPt, zentryPt);

    let dAliados = '';
    if (aliadosEl) {
      const aliadosStart = bottomCenterOf(rootEl);
      const aliadosEnd = topCenterOf(aliadosEl);
      const dy = Math.max(20, (aliadosEnd.y - aliadosStart.y) * 0.52);
      const dx = (aliadosEnd.x - aliadosStart.x) * 0.15;
      dAliados = `M ${aliadosStart.x} ${aliadosStart.y} C ${aliadosStart.x + dx} ${aliadosStart.y + dy}, ${aliadosEnd.x - dx} ${aliadosEnd.y - dy}, ${aliadosEnd.x} ${aliadosEnd.y}`;
    }

    if (mustRebuild) {
      group.dataset.rhizomeMode = modeKey;
      group.innerHTML = `
        <path data-vein="quarz" d="${dQuarz}" pathLength="1" class="rhizome-vein vein-quarz is-intro-vein" />
        <path data-vein="quarz-pulse" d="${dQuarz}" class="rhizome-vein-pulse pulse-quarz is-intro-pulse" />
        <path data-vein="zentry" d="${dZentry}" pathLength="1" class="rhizome-vein vein-zentry is-intro-vein" />
        <path data-vein="zentry-pulse" d="${dZentry}" class="rhizome-vein-pulse pulse-zentry is-intro-pulse" />
        ${dAliados ? `
          <path data-vein="aliados" d="${dAliados}" pathLength="1" class="rhizome-vein vein-aliados is-intro-vein" />
          <path data-vein="aliados-pulse" d="${dAliados}" class="rhizome-vein-pulse pulse-aliados is-intro-pulse" />
        ` : ''}
      `;
      if (dotsGroup) dotsGroup.innerHTML = '';
    } else {
      group.querySelector('[data-vein="quarz"]')?.setAttribute('d', dQuarz);
      group.querySelector('[data-vein="quarz-pulse"]')?.setAttribute('d', dQuarz);
      group.querySelector('[data-vein="zentry"]')?.setAttribute('d', dZentry);
      group.querySelector('[data-vein="zentry-pulse"]')?.setAttribute('d', dZentry);
      if (dAliados) {
        group.querySelector('[data-vein="aliados"]')?.setAttribute('d', dAliados);
        group.querySelector('[data-vein="aliados-pulse"]')?.setAttribute('d', dAliados);
      }
    }
    return;
  }

  const isQuarz = _expandedBranch === 'quarz';
  const isAliados = _expandedBranch === 'aliados';
  const sourceEl = isQuarz ? quarzEl : (isAliados ? aliadosEl : zentryEl);
  if (!sourceEl) return;
  const startPt = bottomCenterOf(sourceEl);
  const targets = stage.querySelectorAll(
    isQuarz
      ? '#rhizome-children-quarz .quarz-group-pill'
      : isAliados
        ? '#rhizome-children-aliados .rhizome-leaf-node'
        : '#rhizome-children-zentry .zentry-group-pill'
  );

  const veinClass = isQuarz ? 'vein-quarz-sub' : (isAliados ? 'vein-aliados-sub' : 'vein-zentry-sub');
  const haloClass = isQuarz ? 'halo-quarz' : (isAliados ? 'halo-aliados' : 'halo-zentry');
  const dotClass = isQuarz ? 'dot-quarz' : (isAliados ? 'dot-aliados' : 'dot-zentry');

  const existingPaths = group.querySelectorAll('path[data-vein-idx]');
  if (mustRebuild || existingPaths.length !== targets.length) {
    group.dataset.rhizomeMode = modeKey;
    let html = '';
    let dotsHtml = '';
    targets.forEach((el, idx) => {
      const pt = topCenterOf(el);
      const dy = Math.max(24, (pt.y - startPt.y) * 0.52);
      const d = `M ${startPt.x} ${startPt.y} C ${startPt.x} ${startPt.y + dy}, ${pt.x} ${pt.y - dy}, ${pt.x} ${pt.y}`;
      html += `<path data-vein-idx="${idx}" d="${d}" pathLength="1" class="rhizome-vein ${veinClass} is-highlighted is-animated-vein" />`;
      dotsHtml += `
        <circle data-halo-idx="${idx}" cx="${pt.x}" cy="${pt.y}" r="6.5" class="rhizome-endpoint-halo ${haloClass} is-animated-dot" />
        <circle data-dot-idx="${idx}" cx="${pt.x}" cy="${pt.y}" r="3.6" class="rhizome-endpoint-dot ${dotClass} is-animated-dot" />
      `;
    });
    group.innerHTML = html;
    if (dotsGroup) dotsGroup.innerHTML = dotsHtml;
  } else {
    targets.forEach((el, idx) => {
      const pt = topCenterOf(el);
      const dy = Math.max(24, (pt.y - startPt.y) * 0.52);
      const d = `M ${startPt.x} ${startPt.y} C ${startPt.x} ${startPt.y + dy}, ${pt.x} ${pt.y - dy}, ${pt.x} ${pt.y}`;
      group.querySelector(`path[data-vein-idx="${idx}"]`)?.setAttribute('d', d);
      if (dotsGroup) {
        const halo = dotsGroup.querySelector(`circle[data-halo-idx="${idx}"]`);
        const dot = dotsGroup.querySelector(`circle[data-dot-idx="${idx}"]`);
        if (halo) {
          halo.setAttribute('cx', String(pt.x));
          halo.setAttribute('cy', String(pt.y));
        }
        if (dot) {
          dot.setAttribute('cx', String(pt.x));
          dot.setAttribute('cy', String(pt.y));
        }
      }
    });
  }
}

export function resetRhizomeState() {
  clearRhizomeSchedulers();
  _expandedBranch = null;
  _expandedQuarzGroup = null;
  _expandedZentryGroup = null;
}

// ==============================================================================
// 80% TRANSLUCENT POPUP CONTROLLER (USED FROM ANY INNER PAGE / BACKPAGE)
// ==============================================================================
export function openRhizomePopup() {
  const overlay = document.getElementById('rhizome-popup-overlay');
  const mount = document.getElementById('rhizome-popup-mount');
  if (!overlay || !mount) return;

  if (_rhizomePopupCloseTimer) {
    clearTimeout(_rhizomePopupCloseTimer);
    _rhizomePopupCloseTimer = null;
  }
  _popupSessionId += 1;

  resetRhizomeState();
  document.body.classList.add('rhizome-popup-open');
  overlay.classList.add('is-open');
  renderRhizomeHome(mount, {
    isPopup: true,
    onClose: closeRhizomePopup
  });
}

export function closeRhizomePopup() {
  const overlay = document.getElementById('rhizome-popup-overlay');
  document.body.classList.remove('rhizome-popup-open');
  if (!overlay || !overlay.classList.contains('is-open')) return;

  const session = ++_popupSessionId;
  overlay.classList.remove('is-open');
  clearRhizomeSchedulers();

  // Defer state reset until fade-out finishes so popup content never snaps mid-exit
  _rhizomePopupCloseTimer = window.setTimeout(() => {
    _rhizomePopupCloseTimer = null;
    if (session !== _popupSessionId) return;
    _expandedBranch = null;
    _expandedQuarzGroup = null;
    _expandedZentryGroup = null;
  }, prefersReducedMotion() ? 0 : 260);
}
