// ==============================================================================
// QZ-HUB — RHIZOMATIC MIND-MAP (FULLSCREEN HOME + 80% TRANSLUCENT POPUP MODE)
// Dual-Brand Identity: QUARZ Architectural vs Zentry Liquid Glass
// ==============================================================================

let _expandedBranch = null; // null | 'quarz' | 'zentry'
let _expandedZentryGroup = null; // null | 'recursos' | 'gestion' | 'mesa'
let _rhizomeResizeObserver = null;
let _rhizomeIntroPlayed = false;

const RHIZOME_DATA = {
  quarz: {
    id: 'quarz',
    title: 'QUARZ',
    logo: '/assets/quarz/QUARZ_3D_Cuarzo_Vertical_QZ-removebg-preview.png',
    items: [
      {
        id: 'backlog',
        href: '#backlog',
        icon: '⏱️',
        title: 'Backlog',
        desc: 'Timeblocking, Bio-Tracker, Tableros & Keep'
      },
      {
        id: 'construcciones',
        href: '#construcciones',
        icon: '🧱',
        title: 'Construcciones',
        desc: 'Muro de avance continuo y entregables'
      },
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
      },
      {
        id: 'merry',
        href: '#merry',
        icon: '🎁',
        title: 'Merry',
        desc: 'Backpage navideña interactiva 3D (/merry)'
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
          },
          {
            id: 'prospeccion',
            href: '#prospeccion',
            icon: '🎯',
            title: 'Gestión comercial',
            desc: 'CRM ERP & Tick Tool WhatsApp'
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
  }
};

export function renderRhizomeHome(container, options = {}) {
  if (!container) return;
  const isPopup = Boolean(options.isPopup);
  const onClosePopup = typeof options.onClose === 'function' ? options.onClose : null;

  const isFocused = _expandedBranch !== null;
  const isQuarzOpen = _expandedBranch === 'quarz';
  const isZentryOpen = _expandedBranch === 'zentry';
  const shouldPlayIntro = !isPopup && !isFocused && !_rhizomeIntroPlayed;
  if (shouldPlayIntro) {
    _rhizomeIntroPlayed = true;
  }

  container.innerHTML = `
    <section class="rhizome-stage ${isPopup ? 'is-popup-mode' : ''} ${shouldPlayIntro ? 'is-intro-boot' : ''} ${isFocused ? 'has-focus' : ''} ${isQuarzOpen ? 'focus-quarz' : ''} ${isZentryOpen ? 'focus-zentry' : ''}" id="rhizome-stage">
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
        <div class="rhizome-branch rhizome-branch-quarz ${isQuarzOpen ? 'is-expanded' : ''} ${isZentryOpen ? 'is-dimmed' : ''}" id="rhizome-branch-quarz">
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

          <!-- QUARZ Child Nodes -->
          <div class="rhizome-children children-quarz ${isQuarzOpen ? 'is-open' : ''}" id="rhizome-children-quarz">
            ${RHIZOME_DATA.quarz.items.map((item, idx) => `
              <a href="${item.href}" class="rhizome-leaf-node leaf-quarz" style="--leaf-i: ${idx}" data-parent="node-brand-quarz">
                <span class="leaf-icon icon-quarz">${item.icon}</span>
                <div class="leaf-info">
                  <strong>${item.title}</strong>
                </div>
                <span class="leaf-arrow">↗</span>
              </a>
            `).join('')}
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
        <div class="rhizome-branch rhizome-branch-zentry ${isZentryOpen ? 'is-expanded' : ''} ${isQuarzOpen ? 'is-dimmed' : ''}" id="rhizome-branch-zentry">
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
              `;
            }).join('')}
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
  requestAnimationFrame(() => drawRhizomeConnections(container));
  if (shouldPlayIntro) {
    window.setTimeout(() => {
      const stageEl = container.querySelector('#rhizome-stage');
      if (stageEl) stageEl.classList.remove('is-intro-boot');
      drawRhizomeConnections(container);
    }, 1850);
  }
  if (_expandedBranch !== null) {
    setTimeout(() => drawRhizomeConnections(container), 520);
  }
}

function attachRhizomeEvents(container, options, onClosePopup) {
  const quarzBtn = container.querySelector('#node-brand-quarz');
  const zentryBtn = container.querySelector('#node-brand-zentry');
  const rootBtn = container.querySelector('#node-root-qzhub');
  const backdrop = container.querySelector('#rhizome-focus-backdrop');
  const closePopupBtn = container.querySelector('#rhizome-popup-close-btn');

  const collapseExpandedBranch = () => {
    const stageEl = container.querySelector('#rhizome-stage');
    if (_expandedBranch === null) return;
    if (!stageEl || stageEl.classList.contains('is-closing')) return;

    stageEl.classList.add('is-closing');
    window.setTimeout(() => {
      _expandedBranch = null;
      _expandedZentryGroup = null;
      renderRhizomeHome(container, options);
    }, 500);
  };

  if (quarzBtn) {
    quarzBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (_expandedBranch === 'quarz') {
        collapseExpandedBranch();
      } else {
        _expandedBranch = 'quarz';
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
        '.rhizome-brand-node, .rhizome-leaf-node, .zentry-group-pill, .rhizome-popup-close-btn'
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

  container.querySelectorAll('.zentry-group-pill[data-zentry-group]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const grpId = btn.dataset.zentryGroup;
      _expandedZentryGroup = _expandedZentryGroup === grpId ? null : grpId;
      renderRhizomeHome(container, options);
    });
  });

  if (_rhizomeResizeObserver) {
    _rhizomeResizeObserver.disconnect();
  }
  const stage = container.querySelector('#rhizome-stage');
  if (stage && typeof ResizeObserver !== 'undefined') {
    _rhizomeResizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => drawRhizomeConnections(container));
    });
    _rhizomeResizeObserver.observe(stage);
  }
}

function drawRhizomeConnections(scopeEl) {
  const root = scopeEl || document;
  const stage = root.querySelector('#rhizome-stage');
  const svg = root.querySelector('#rhizome-svg-layer');
  const group = root.querySelector('#rhizome-paths-group');
  const dotsSvg = root.querySelector('#rhizome-dots-layer');
  const dotsGroup = root.querySelector('#rhizome-dots-group');
  const rootEl = root.querySelector('#node-root-qzhub');
  const quarzEl = root.querySelector('#node-brand-quarz');
  const zentryEl = root.querySelector('#node-brand-zentry');

  if (!stage || !svg || !group || !rootEl || !quarzEl || !zentryEl) return;

  const sRect = stage.getBoundingClientRect();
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

  const rootPt = centerOf(rootEl);
  const quarzPt = centerOf(quarzEl);
  const zentryPt = centerOf(zentryEl);

  let html = '';
  let dotsHtml = '';

  if (_expandedBranch === null) {
    html = `
      <path d="${makeCurve(rootPt, quarzPt)}" pathLength="1" class="rhizome-vein vein-quarz is-intro-vein" />
      <path d="${makeCurve(rootPt, quarzPt)}" class="rhizome-vein-pulse pulse-quarz is-intro-pulse" />
      <path d="${makeCurve(rootPt, zentryPt)}" pathLength="1" class="rhizome-vein vein-zentry is-intro-vein" />
      <path d="${makeCurve(rootPt, zentryPt)}" class="rhizome-vein-pulse pulse-zentry is-intro-pulse" />
    `;
  } else if (_expandedBranch === 'quarz') {
    const startPt = bottomCenterOf(quarzEl);
    stage.querySelectorAll('#rhizome-children-quarz .rhizome-leaf-node').forEach(leaf => {
      const pt = topCenterOf(leaf);
      const dy = Math.max(24, (pt.y - startPt.y) * 0.52);
      html += `<path d="M ${startPt.x} ${startPt.y} C ${startPt.x} ${startPt.y + dy}, ${pt.x} ${pt.y - dy}, ${pt.x} ${pt.y}" pathLength="1" class="rhizome-vein vein-quarz-sub is-highlighted is-animated-vein" />`;
      dotsHtml += `
        <circle cx="${pt.x}" cy="${pt.y}" r="6.5" class="rhizome-endpoint-halo halo-quarz is-animated-dot" />
        <circle cx="${pt.x}" cy="${pt.y}" r="3.6" class="rhizome-endpoint-dot dot-quarz is-animated-dot" />
      `;
    });
  } else if (_expandedBranch === 'zentry') {
    const startPt = bottomCenterOf(zentryEl);
    stage.querySelectorAll('#rhizome-children-zentry .zentry-group-pill').forEach(pill => {
      const pt = topCenterOf(pill);
      const dy = Math.max(24, (pt.y - startPt.y) * 0.52);
      html += `<path d="M ${startPt.x} ${startPt.y} C ${startPt.x} ${startPt.y + dy}, ${pt.x} ${pt.y - dy}, ${pt.x} ${pt.y}" pathLength="1" class="rhizome-vein vein-zentry-sub is-highlighted is-animated-vein" />`;
      dotsHtml += `
        <circle cx="${pt.x}" cy="${pt.y}" r="6.5" class="rhizome-endpoint-halo halo-zentry is-animated-dot" />
        <circle cx="${pt.x}" cy="${pt.y}" r="3.6" class="rhizome-endpoint-dot dot-zentry is-animated-dot" />
      `;
    });
  }

  group.innerHTML = html;
  if (dotsGroup) dotsGroup.innerHTML = dotsHtml;
}

export function resetRhizomeState() {
  _expandedBranch = null;
  _expandedZentryGroup = null;
}

// ==============================================================================
// 80% TRANSLUCENT POPUP CONTROLLER (USED FROM ANY INNER PAGE / BACKPAGE)
// ==============================================================================
export function openRhizomePopup() {
  const overlay = document.getElementById('rhizome-popup-overlay');
  const mount = document.getElementById('rhizome-popup-mount');
  if (!overlay || !mount) return;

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
  if (!overlay) return;
  overlay.classList.remove('is-open');
  resetRhizomeState();
}
