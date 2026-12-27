// ==============================================================================
// QZ-HUB — NAV EXPLORER (Estilo Explorador de Windows: ← → [Rizoma] ↑)
// ==============================================================================

const historyStack = [];
let currentIndex = -1;
let isInternalNavigation = false;

function normalizeHash(rawHash) {
  if (!rawHash || rawHash === '#' || rawHash === '#/') {
    return '#home';
  }
  return rawHash.trim();
}

/**
 * Determina el nivel jerárquico padre para el botón ↑ (Subir nivel).
 * Devuelve null si ya se encuentra en la raíz (#home).
 */
export function getParentHash(currentHash) {
  const hash = normalizeHash(currentHash);

  if (hash === '#home') {
    return null;
  }

  // Nivel 2 -> #demobook
  if (
    hash === '#repertorio' ||
    hash.startsWith('#repertorio/') ||
    hash === '#demofeatures' ||
    hash.startsWith('#demofeatures/') ||
    hash === '#precierres' ||
    hash.startsWith('#precierres/')
  ) {
    return '#demobook';
  }

  // Nivel 2 -> #backlog
  if (
    hash.startsWith('#backlog/') ||
    hash === '#ideas' ||
    hash === '#typedown' ||
    hash === '#construcciones'
  ) {
    return '#backlog';
  }

  // Nivel 3 -> #construcciones (muro ZentryOS o subruta)
  if (hash === '#zentryos' || hash.startsWith('#construcciones/')) {
    return '#construcciones';
  }

  // Cualquier vista raíz o documento -> #home
  return '#home';
}

function updateButtonsState() {
  const currentHash = normalizeHash(window.location.hash);
  const canGoBack = currentIndex > 0;
  const canGoForward = currentIndex >= 0 && currentIndex < historyStack.length - 1;
  const parentHash = getParentHash(currentHash);
  const canGoUp = parentHash !== null;

  document.querySelectorAll('[data-nav-action="back"]').forEach((btn) => {
    btn.disabled = !canGoBack;
    btn.setAttribute('aria-disabled', String(!canGoBack));
  });

  document.querySelectorAll('[data-nav-action="forward"]').forEach((btn) => {
    btn.disabled = !canGoForward;
    btn.setAttribute('aria-disabled', String(!canGoForward));
  });

  document.querySelectorAll('[data-nav-action="up"]').forEach((btn) => {
    btn.disabled = !canGoUp;
    btn.setAttribute('aria-disabled', String(!canGoUp));
    if (canGoUp) {
      btn.title = `Subir nivel (${parentHash})`;
    } else {
      btn.title = 'Ya estás en Inicio';
    }
  });
}

function recordCurrentHash() {
  const hash = normalizeHash(window.location.hash);

  if (isInternalNavigation) {
    isInternalNavigation = false;
    updateButtonsState();
    return;
  }

  if (currentIndex >= 0 && historyStack[currentIndex] === hash) {
    updateButtonsState();
    return;
  }

  // Truncar historial futuro si el usuario navegó hacia atrás y tomó otra ruta
  if (currentIndex < historyStack.length - 1) {
    historyStack.splice(currentIndex + 1);
  }

  historyStack.push(hash);
  currentIndex = historyStack.length - 1;
  updateButtonsState();
}

export function navGoBack() {
  if (currentIndex <= 0) return;
  currentIndex -= 1;
  isInternalNavigation = true;
  window.location.hash = historyStack[currentIndex];
  updateButtonsState();
}

export function navGoForward() {
  if (currentIndex < 0 || currentIndex >= historyStack.length - 1) return;
  currentIndex += 1;
  isInternalNavigation = true;
  window.location.hash = historyStack[currentIndex];
  updateButtonsState();
}

export function navGoUp() {
  const parentHash = getParentHash(window.location.hash);
  if (!parentHash) return;
  window.location.hash = parentHash;
}

export function initNavExplorer() {
  // Registrar hash inicial
  recordCurrentHash();

  // Escuchar cambios de ruta
  window.addEventListener('hashchange', recordCurrentHash);

  // Delegación de eventos para botones de navegación (Desktop, Tablet y Mobile Dock)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav-action]');
    if (!btn || btn.disabled) return;

    const action = btn.getAttribute('data-nav-action');
    if (action === 'back') {
      navGoBack();
    } else if (action === 'forward') {
      navGoForward();
    } else if (action === 'up') {
      navGoUp();
    }
  });
}
