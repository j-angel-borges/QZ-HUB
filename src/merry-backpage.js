// ============================================================================
// QZ-HUB — BACKPAGE /merry
// 1. Fondo blanco -> 2s -> cae SVG Regalo 3D (2 rebotes) -> salta cada 1.5s
// 2. Clic regalo -> giro 3D + tiras caen + caja se abre y desarma (piezas salen y desaparecen) -> fondo blanco
// 3. Página en blanco -> 1.5s -> textura de pared + 3 cuadros SVG caen a la vez
//    con rebote (Ricfel, Samira y José Antonio) con capa de cristal encima
// 4. Clic en un cuadro -> rompe cristal -> 1.5s -> expande imagen centrada
//    con fondo borroso -> tocar fuera vuelve a los 3 cuadros
// ============================================================================

const MERRY_CARDS_CONFIG = [
  {
    id: 'ricfel',
    displayName: 'Ricfel',
    signature: 'Ricfel Olaizola',
    brand: 'Vitality Core',
    frameImg: '/assets/merry/ricfel-cuadro.jpg',
    toolUrl: 'https://vitality-erp.web.app/crm/'
  },
  {
    id: 'samira',
    displayName: 'Samira',
    signature: 'Samira Borges',
    brand: 'Vitality Core',
    frameImg: '/assets/merry/samira-cuadro.jpg',
    toolUrl: 'https://vitality-erp.web.app/crm/'
  },
  {
    id: 'jose_antonio',
    displayName: 'José Antonio',
    signature: 'José Antonio',
    brand: 'Papi Ranking',
    frameImg: '/assets/merry/jose_antonio-cuadro.png',
    toolUrl: 'https://papi-ranking.web.app/'
  }
];

// 18 esquirlas poligonales para el efecto de cristal rompiéndose
const GLASS_SHARDS = [
  { poly: '0% 0%, 34% 0%, 22% 28%, 0% 18%', bx: '-16px', by: '-18px', tx: '-72px', ty: '290px', r1: '-22deg', r2: '-145deg', dur: '1.12s', delay: '0.02s' },
  { poly: '34% 0%, 68% 0%, 54% 26%, 22% 28%', bx: '4px', by: '-22px', tx: '-18px', ty: '310px', r1: '16deg', r2: '118deg', dur: '1.18s', delay: '0.04s' },
  { poly: '68% 0%, 100% 0%, 100% 24%, 76% 30%, 54% 26%', bx: '22px', by: '-16px', tx: '88px', ty: '280px', r1: '26deg', r2: '160deg', dur: '1.08s', delay: '0.03s' },
  { poly: '0% 18%, 22% 28%, 30% 52%, 0% 48%', bx: '-24px', by: '-6px', tx: '-96px', ty: '330px', r1: '-30deg', r2: '-175deg', dur: '1.15s', delay: '0.05s' },
  { poly: '22% 28%, 54% 26%, 48% 52%, 30% 52%', bx: '-6px', by: '-12px', tx: '-34px', ty: '360px', r1: '-14deg', r2: '-110deg', dur: '1.22s', delay: '0.01s' },
  { poly: '54% 26%, 76% 30%, 72% 54%, 48% 52%', bx: '12px', by: '-10px', tx: '42px', ty: '355px', r1: '18deg', r2: '132deg', dur: '1.20s', delay: '0.02s' },
  { poly: '76% 30%, 100% 24%, 100% 52%, 72% 54%', bx: '28px', by: '-6px', tx: '105px', ty: '320px', r1: '32deg', r2: '185deg', dur: '1.10s', delay: '0.06s' },
  { poly: '0% 48%, 30% 52%, 24% 76%, 0% 78%', bx: '-22px', by: '6px', tx: '-82px', ty: '340px', r1: '-26deg', r2: '-150deg', dur: '1.14s', delay: '0.07s' },
  { poly: '30% 52%, 48% 52%, 52% 76%, 24% 76%', bx: '-8px', by: '8px', tx: '-26px', ty: '380px', r1: '-18deg', r2: '-128deg', dur: '1.24s', delay: '0.03s' },
  { poly: '48% 52%, 72% 54%, 76% 78%, 52% 76%', bx: '10px', by: '8px', tx: '38px', ty: '375px', r1: '20deg', r2: '140deg', dur: '1.21s', delay: '0.04s' },
  { poly: '72% 54%, 100% 52%, 100% 78%, 76% 78%', bx: '24px', by: '6px', tx: '92px', ty: '335px', r1: '28deg', r2: '165deg', dur: '1.12s', delay: '0.08s' },
  { poly: '0% 78%, 24% 76%, 32% 100%, 0% 100%', bx: '-16px', by: '14px', tx: '-64px', ty: '310px', r1: '-20deg', r2: '-135deg', dur: '1.06s', delay: '0.09s' },
  { poly: '24% 76%, 52% 76%, 56% 100%, 32% 100%', bx: '-4px', by: '16px', tx: '-14px', ty: '345px', r1: '-12deg', r2: '-95deg', dur: '1.16s', delay: '0.06s' },
  { poly: '52% 76%, 76% 78%, 74% 100%, 56% 100%', bx: '8px', by: '16px', tx: '28px', ty: '340px', r1: '15deg', r2: '115deg', dur: '1.14s', delay: '0.05s' },
  { poly: '76% 78%, 100% 78%, 100% 100%, 74% 100%', bx: '18px', by: '14px', tx: '72px', ty: '305px', r1: '24deg', r2: '152deg', dur: '1.08s', delay: '0.09s' }
];

let _merryActiveTimers = [];
let _merryCleanupFns = [];
const _renderedPostalCache = new Map();

function addMerryTimer(fn, ms) {
  const id = window.setTimeout(fn, ms);
  _merryActiveTimers.push(id);
  return id;
}

export function unmountMerryBackpage() {
  _merryActiveTimers.forEach((id) => clearTimeout(id));
  _merryActiveTimers = [];
  _merryCleanupFns.forEach((fn) => {
    try { fn(); } catch (_) {}
  });
  _merryCleanupFns = [];

  const existing = document.getElementById('merry-backpage-root');
  if (existing) existing.remove();
  document.body.classList.remove('merry-backpage-active');
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function ensureMontserratReady() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('400 28px Montserrat'),
      document.fonts.load('500 32px Montserrat'),
      document.fonts.load('600 28px Montserrat'),
      document.fonts.load('700 40px Montserrat'),
      document.fonts.load('800 80px Montserrat')
    ]);
    await document.fonts.ready;
  } catch (_) {}
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines - 1) {
        // Agregar el resto en la última línea
        const idx = words.indexOf(w);
        current = words.slice(idx).join(' ');
        break;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

async function renderComposedPostalDataUrl(card) {
  if (_renderedPostalCache.has(card.id)) {
    return _renderedPostalCache.get(card.id);
  }

  await ensureMontserratReady();

  const S = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // 1. Imagen Base (cover 1:1)
  const baseImg = await loadImage(card.baseImg);
  const scale = Math.max(S / baseImg.width, S / baseImg.height);
  const dw = baseImg.width * scale;
  const dh = baseImg.height * scale;
  ctx.drawImage(baseImg, (S - dw) / 2, (S - dh) / 2, dw, dh);

  // 2. Overlay / Scrim calibrado por Brand Guideline
  if (card.scrimType === 'vitality_ricfel') {
    const g = ctx.createLinearGradient(S, 0, S * 0.30, 0);
    g.addColorStop(0, 'rgba(0, 43, 73, 0.56)');
    g.addColorStop(0.55, 'rgba(0, 43, 73, 0.22)');
    g.addColorStop(1, 'rgba(0, 43, 73, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  } else if (card.scrimType === 'vitality_samira') {
    const g = ctx.createLinearGradient(S, 0, S * 0.28, 0);
    g.addColorStop(0, 'rgba(0, 43, 73, 0.76)');
    g.addColorStop(0.55, 'rgba(0, 43, 73, 0.36)');
    g.addColorStop(1, 'rgba(0, 43, 73, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    // Refuerzo radial superior derecho (compensa L112 superior)
    const rg = ctx.createRadialGradient(S * 0.84, S * 0.14, 30, S * 0.84, S * 0.14, S * 0.48);
    rg.addColorStop(0, 'rgba(0, 43, 73, 0.42)');
    rg.addColorStop(1, 'rgba(0, 43, 73, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, S, S);
  } else if (card.scrimType === 'papi_ranking') {
    const g = ctx.createLinearGradient(S, 0, S * 0.28, 0);
    g.addColorStop(0, 'rgba(15, 15, 15, 0.84)');
    g.addColorStop(0.52, 'rgba(9, 56, 30, 0.48)');
    g.addColorStop(1, 'rgba(15, 15, 15, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }

  // Coordenadas columna derecha segura (x: 47%..95%, centro ~71%)
  const colCenterX = S * 0.715;
  const maxTextWidth = S * 0.44;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const applyShadow = (blur = 14, alpha = 0.55) => {
    ctx.shadowColor = `rgba(0, 0, 0, ${alpha})`;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 3;
  };

  // 3. Saludo Estático ("¡Feliz\nNavidad!")
  applyShadow(18, 0.55);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 78px "Montserrat", sans-serif';
  const greetingLines = card.greeting.split('\n');
  const startY = card.logoImg ? S * 0.105 : S * 0.14;
  greetingLines.forEach((line, idx) => {
    ctx.fillText(line, colCenterX, startY + idx * 82, maxTextWidth + 24);
  });

  // 4. PH 1 — Nombre
  applyShadow(12, 0.52);
  ctx.fillStyle = card.accentColor;
  ctx.font = '700 35px "Montserrat", sans-serif';
  const nombreY = card.logoImg ? S * 0.345 : S * 0.385;
  ctx.fillText(card.nombre, colCenterX, nombreY, maxTextWidth);

  // 5. PH 2 — Texto recuerdo (multilínea con word-wrap)
  applyShadow(10, 0.52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 28px "Montserrat", sans-serif';
  const recuerdoLines = wrapTextLines(ctx, card.recuerdo, maxTextWidth, 4);
  const recuerdoStartY = card.logoImg ? S * 0.425 : S * 0.47;
  recuerdoLines.forEach((line, idx) => {
    ctx.fillText(line, colCenterX, recuerdoStartY + idx * 38, maxTextWidth);
  });

  // 6. Estático: "Con aprecio," + Firma
  const firmaBaseY = card.logoImg ? S * 0.61 : S * 0.675;
  applyShadow(10, 0.5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '400 24px "Montserrat", sans-serif';
  ctx.fillText('Con aprecio,', colCenterX, firmaBaseY, maxTextWidth);

  ctx.fillStyle = card.accentColor;
  ctx.font = '700 34px "Montserrat", sans-serif';
  ctx.fillText(card.signature, colCenterX, firmaBaseY + 34, maxTextWidth);

  // 7. PH 3 — Extra
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '600 22px "Montserrat", sans-serif';
  ctx.fillText(card.extra, colCenterX, firmaBaseY + 80, maxTextWidth);

  // 8. Logo Oficial (SOLO en Vitality — Papi Ranking sin logo)
  if (card.logoImg) {
    try {
      const logo = await loadImage(card.logoImg);
      const maxLogoH = S * 0.115; // ~124px
      const maxLogoW = S * 0.28;  // ~302px
      const ratio = Math.min(maxLogoW / logo.width, maxLogoH / logo.height);
      const lw = Math.round(logo.width * ratio);
      const lh = Math.round(logo.height * ratio);
      const lx = Math.round(colCenterX - lw / 2);
      const ly = Math.round(S * 0.785);

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 6;
      drawRoundedRectPath(ctx, lx - 6, ly - 6, lw + 12, lh + 12, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundedRectPath(ctx, lx, ly, lw, lh, 12);
      ctx.clip();
      ctx.drawImage(logo, lx, ly, lw, lh);
      ctx.restore();

      ctx.save();
      drawRoundedRectPath(ctx, lx - 6, ly - 6, lw + 12, lh + 12, 16);
      ctx.strokeStyle = 'rgba(255, 214, 0, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } catch (err) {
      console.warn('[Merry] No se pudo dibujar logo:', err);
    }
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  _renderedPostalCache.set(card.id, dataUrl);
  return dataUrl;
}

function buildRoomFireplaceSvg() {
  return `
    <svg class="merry-room-svg merry-fireplace-svg" viewBox="0 0 320 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="fpSilverFront" x1="40" y1="70" x2="260" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F8FAFC" />
          <stop offset="55%" stop-color="#E2E8F0" />
          <stop offset="100%" stop-color="#CBD5E1" />
        </linearGradient>
        <linearGradient id="fpSilverSide" x1="250" y1="80" x2="305" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#CBD5E1" />
          <stop offset="100%" stop-color="#94A3B8" />
        </linearGradient>
        <linearGradient id="fpMantelTop" x1="30" y1="84" x2="295" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#DCE4EE" />
        </linearGradient>
        <linearGradient id="fpGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF5C0" />
          <stop offset="50%" stop-color="#F5C84B" />
          <stop offset="100%" stop-color="#C58B12" />
        </linearGradient>
        <linearGradient id="fpRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EF4444" />
          <stop offset="100%" stop-color="#B91C1C" />
        </linearGradient>
        <radialGradient id="fpFlameGlow" cx="50%" cy="68%" r="52%">
          <stop offset="0%" stop-color="#FFF3B0" stop-opacity="0.95" />
          <stop offset="50%" stop-color="#F5C84B" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#EF4444" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Sombra arquitectónica de maqueta en el suelo -->
      <ellipse cx="164" cy="336" rx="122" ry="14" fill="rgba(15, 23, 42, 0.1)" />

      <!-- Conducto superior minimalista en perspectiva -->
      <polygon points="82,16 226,16 226,102 82,102" fill="url(#fpSilverFront)" stroke="#CBD5E1" stroke-width="1" />
      <polygon points="226,16 258,30 258,108 226,102" fill="url(#fpSilverSide)" />
      <line x1="94" y1="16" x2="94" y2="96" stroke="url(#fpRed)" stroke-width="1.1" opacity="0.6" />
      <line x1="214" y1="16" x2="214" y2="96" stroke="url(#fpGold)" stroke-width="1.2" opacity="0.8" />

      <!-- Cuerpo principal de la chimenea (perspectiva maqueta 3D) -->
      <polygon points="44,114 252,114 252,328 44,328" fill="url(#fpSilverFront)" stroke="#CBD5E1" stroke-width="1.2" />
      <polygon points="252,114 286,128 286,320 252,328" fill="url(#fpSilverSide)" />

      <!-- Repisa superior (Mantel) -->
      <polygon points="30,98 264,98 298,112 64,112" fill="url(#fpMantelTop)" stroke="rgba(255,255,255,0.9)" stroke-width="1" />
      <polygon points="30,98 264,98 264,116 30,116" fill="#E2E8F0" />
      <polygon points="264,98 298,112 298,128 264,116" fill="#94A3B8" />
      <!-- Ribete dorado + línea delgada roja en la repisa -->
      <line x1="34" y1="113" x2="260" y2="113" stroke="url(#fpGold)" stroke-width="2" />
      <line x1="34" y1="108" x2="260" y2="108" stroke="url(#fpRed)" stroke-width="1.1" opacity="0.85" />

      <!-- Marco interior y boca de la chimenea -->
      <rect x="86" y="166" width="124" height="162" rx="4" fill="#1E293B" />
      <rect x="94" y="174" width="108" height="154" rx="2" fill="#0F172A" />
      <rect x="82" y="162" width="132" height="166" rx="5" fill="none" stroke="url(#fpGold)" stroke-width="1.6" />
      <rect x="76" y="156" width="144" height="172" rx="6" fill="none" stroke="url(#fpRed)" stroke-width="1" opacity="0.72" />

      <!-- Fuego geométrico minimalista dorado/rojo -->
      <circle cx="148" cy="272" r="46" fill="url(#fpFlameGlow)" />
      <path class="merry-fp-flame" d="M148 232 C164 252, 174 268, 168 292 C164 306, 132 306, 128 292 C122 268, 132 252, 148 232 Z" fill="url(#fpGold)" />
      <path class="merry-fp-flame-inner" d="M148 252 C158 266, 162 278, 158 294 C154 302, 142 302, 138 294 C134 278, 138 266, 148 252 Z" fill="url(#fpRed)" opacity="0.82" />
      <!-- Base de leños geométricos -->
      <rect x="116" y="298" width="64" height="8" rx="4" fill="#64748B" />
      <rect x="124" y="293" width="48" height="6" rx="3" fill="#94A3B8" />

      <!-- Base/Zócalo inferior -->
      <polygon points="34,324 262,324 294,316 286,326 262,336 34,336" fill="#CBD5E1" />
      <line x1="36" y1="326" x2="260" y2="326" stroke="url(#fpGold)" stroke-width="1.3" />
    </svg>
  `;
}

function buildRoomTreeSvg() {
  return `
    <svg class="merry-room-svg merry-tree-svg" viewBox="0 0 300 380" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="treeSilverLeft" x1="50" y1="60" x2="150" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F8FAFC" />
          <stop offset="55%" stop-color="#DCE4EE" />
          <stop offset="100%" stop-color="#B0BECE" />
        </linearGradient>
        <linearGradient id="treeSilverRight" x1="150" y1="60" x2="255" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E2E8F0" />
          <stop offset="55%" stop-color="#B8C4D4" />
          <stop offset="100%" stop-color="#8896A8" />
        </linearGradient>
        <linearGradient id="treeGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF7CC" />
          <stop offset="48%" stop-color="#F5C84B" />
          <stop offset="100%" stop-color="#C58B12" />
        </linearGradient>
        <linearGradient id="treeRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EF4444" />
          <stop offset="100%" stop-color="#B91C1C" />
        </linearGradient>
      </defs>

      <!-- Sombra de maqueta -->
      <ellipse cx="150" cy="354" rx="102" ry="13" fill="rgba(15, 23, 42, 0.1)" />

      <!-- Base / Tronco arquitectónico dorado-plateado -->
      <polygon points="134,308 150,314 150,352 134,346" fill="#94A3B8" />
      <polygon points="166,308 150,314 150,352 166,346" fill="#64748B" />
      <ellipse cx="150" cy="350" rx="34" ry="8" fill="#E2E8F0" stroke="url(#treeGold)" stroke-width="1.4" />

      <!-- Nivel 3 (Base del árbol - facetado 3D plateado) -->
      <polygon points="150,188 46,310 150,326" fill="url(#treeSilverLeft)" />
      <polygon points="150,188 254,310 150,326" fill="url(#treeSilverRight)" />
      <polyline points="52,306 150,322 248,306" fill="none" stroke="url(#treeGold)" stroke-width="1.8" />
      <polyline points="58,300 150,315 242,300" fill="none" stroke="url(#treeRed)" stroke-width="1.15" opacity="0.85" />

      <!-- Nivel 2 (Medio) -->
      <polygon points="150,118 68,232 150,248" fill="url(#treeSilverLeft)" />
      <polygon points="150,118 232,232 150,248" fill="url(#treeSilverRight)" />
      <polyline points="74,228 150,244 226,228" fill="none" stroke="url(#treeGold)" stroke-width="1.7" />
      <polyline points="80,222 150,237 220,222" fill="none" stroke="url(#treeRed)" stroke-width="1.15" opacity="0.85" />

      <!-- Nivel 1 (Superior) -->
      <polygon points="150,54 92,158 150,172" fill="url(#treeSilverLeft)" />
      <polygon points="150,54 208,158 150,172" fill="url(#treeSilverRight)" />
      <polyline points="98,154 150,168 202,154" fill="none" stroke="url(#treeGold)" stroke-width="1.6" />
      <polyline points="103,148 150,161 197,148" fill="none" stroke="url(#treeRed)" stroke-width="1.1" opacity="0.85" />

      <!-- Arista central brillante -->
      <line x1="150" y1="54" x2="150" y2="326" stroke="rgba(255,255,255,0.72)" stroke-width="1.4" />

      <!-- Esferas minimalistas doradas y rojas -->
      <circle cx="122" cy="142" r="4.5" fill="url(#treeGold)" />
      <circle cx="176" cy="134" r="3.8" fill="url(#treeRed)" />
      <circle cx="110" cy="216" r="5" fill="url(#treeRed)" />
      <circle cx="186" cy="206" r="5.5" fill="url(#treeGold)" />
      <circle cx="136" cy="202" r="4" fill="url(#treeGold)" />
      <circle cx="96" cy="288" r="5.5" fill="url(#treeGold)" />
      <circle cx="168" cy="278" r="4.8" fill="url(#treeRed)" />
      <circle cx="204" cy="292" r="5.2" fill="url(#treeGold)" />

      <!-- Estrella dorada en la punta -->
      <polygon
        points="150,18 155,34 172,34 158,44 163,60 150,50 137,60 142,44 128,34 145,34"
        fill="url(#treeGold)"
        stroke="#C58B12"
        stroke-width="1"
      />
      <circle cx="150" cy="40" r="3" fill="#FFFFFF" opacity="0.8" />
    </svg>
  `;
}

function buildGift3DSvg() {
  return `
    <svg class="merry-gift-svg" viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Regalo 3D interactivo">
      <defs>
        <!-- Empaque Plateado Metálico 3D (caras con volumen y brillo satinado) -->
        <linearGradient id="giftSilverLeft" x1="50" y1="125" x2="160" y2="275" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E2E8F0" />
          <stop offset="48%" stop-color="#CBD5E1" />
          <stop offset="82%" stop-color="#94A3B8" />
          <stop offset="100%" stop-color="#7B8798" />
        </linearGradient>
        <linearGradient id="giftSilverRight" x1="160" y1="125" x2="270" y2="275" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F8FAFC" />
          <stop offset="42%" stop-color="#E2E8F0" />
          <stop offset="80%" stop-color="#B8C4D4" />
          <stop offset="100%" stop-color="#94A3B8" />
        </linearGradient>
        <linearGradient id="giftSilverTop" x1="160" y1="64" x2="160" y2="166" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="52%" stop-color="#EEF2F7" />
          <stop offset="100%" stop-color="#CBD5E1" />
        </linearGradient>
        <linearGradient id="giftSilverRimLeft" x1="46" y1="114" x2="160" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#CBD5E1" />
          <stop offset="100%" stop-color="#8B98AA" />
        </linearGradient>
        <linearGradient id="giftSilverRimRight" x1="160" y1="114" x2="274" y2="184" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F1F5F9" />
          <stop offset="100%" stop-color="#AAB6C6" />
        </linearGradient>
        <linearGradient id="giftMetallicSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.65" />
          <stop offset="35%" stop-color="#FFFFFF" stop-opacity="0.08" />
          <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.32" />
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
        </linearGradient>

        <!-- Detalles Dorados de Lujo -->
        <linearGradient id="giftGoldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF7CC" />
          <stop offset="30%" stop-color="#F5C84B" />
          <stop offset="68%" stop-color="#D49B1A" />
          <stop offset="100%" stop-color="#FFE893" />
        </linearGradient>
        <linearGradient id="giftGoldDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E6B432" />
          <stop offset="55%" stop-color="#B9820B" />
          <stop offset="100%" stop-color="#8F6104" />
        </linearGradient>
        <linearGradient id="giftRedPinstripe" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EF4444" />
          <stop offset="50%" stop-color="#C81E2E" />
          <stop offset="100%" stop-color="#991B1B" />
        </linearGradient>
        <radialGradient id="giftInnerBurst" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1" />
          <stop offset="45%" stop-color="#FFEBA3" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#F5C84B" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Destello dorado interior (emerge al abrirse en 3D) -->
      <circle class="merry-gift-inner-glow" cx="160" cy="152" r="84" fill="url(#giftInnerBurst)" />

      <!-- Interior oscuro profundo visible al abrirse (sale y desaparece al desarmarse) -->
      <g class="gift-inner-base">
        <polygon points="160,108 256,148 160,190 64,148" fill="#1E293B" />
        <polygon points="160,114 246,148 160,183 74,148" fill="#0F172A" />
        <polygon points="160,108 256,148 160,190 64,148" fill="none" stroke="url(#giftGoldRibbon)" stroke-width="1.2" opacity="0.65" />
      </g>

      <!-- Pared Izquierda 3D de la caja (Plateado + líneas delgadas rojas y doradas) -->
      <g class="gift-wall-left">
        <polygon points="58,140 160,184 160,274 58,228" fill="url(#giftSilverLeft)" />
        <!-- Reflejo satinado diagonal -->
        <polygon points="58,140 160,184 160,274 58,228" fill="url(#giftMetallicSheen)" opacity="0.55" />
        <!-- Sombra de contacto bajo la tapa -->
        <polygon points="58,140 160,184 160,196 58,151" fill="rgba(15, 23, 42, 0.16)" />
        <!-- Brillo de arista izquierda -->
        <polygon points="58,140 64,143 64,231 58,228" fill="rgba(255,255,255,0.45)" />
        <!-- Filos finos decorativos (línea delgada roja + ribete dorado) -->
        <line x1="65" y1="147" x2="65" y2="225" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.88" />
        <line x1="62" y1="224" x2="156" y2="266" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.85" />
        <line x1="62" y1="221" x2="156" y2="263" stroke="url(#giftGoldRibbon)" stroke-width="0.9" opacity="0.75" />
      </g>

      <!-- Pared Derecha 3D de la caja (Plateado + líneas delgadas rojas y doradas) -->
      <g class="gift-wall-right">
        <polygon points="262,140 160,184 160,274 262,228" fill="url(#giftSilverRight)" />
        <!-- Reflejo satinado -->
        <polygon points="262,140 160,184 160,274 262,228" fill="url(#giftMetallicSheen)" opacity="0.45" />
        <!-- Sombra de contacto bajo la tapa -->
        <polygon points="262,140 160,184 160,196 262,151" fill="rgba(15, 23, 42, 0.12)" />
        <!-- Línea de vértice frontal brillante -->
        <line x1="160" y1="184" x2="160" y2="274" stroke="rgba(255,255,255,0.75)" stroke-width="1.8" />
        <!-- Filos finos decorativos (línea delgada roja + ribete dorado) -->
        <line x1="255" y1="147" x2="255" y2="225" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.88" />
        <line x1="258" y1="224" x2="164" y2="266" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.85" />
        <line x1="258" y1="221" x2="164" y2="263" stroke="url(#giftGoldRibbon)" stroke-width="0.9" opacity="0.75" />
      </g>

      <!-- Tira / Cinta lateral izquierda (Dorada con líneas delgadas rojas en los bordes) -->
      <g class="gift-ribbon-strip-left">
        <polygon points="97,157 121,167 121,256 97,245" fill="url(#giftGoldDark)" />
        <polygon points="102,159 110,162 110,251 102,247" fill="rgba(255,255,255,0.34)" />
        <line x1="99" y1="158" x2="99" y2="246" stroke="url(#giftRedPinstripe)" stroke-width="1.4" />
        <line x1="119" y1="166" x2="119" y2="255" stroke="url(#giftRedPinstripe)" stroke-width="1.4" />
      </g>

      <!-- Tira / Cinta lateral derecha (Dorada con líneas delgadas rojas en los bordes) -->
      <g class="gift-ribbon-strip-right">
        <polygon points="199,167 223,157 223,245 199,256" fill="url(#giftGoldRibbon)" />
        <polygon points="210,162 218,159 218,247 210,251" fill="rgba(255,255,255,0.4)" />
        <line x1="201" y1="166" x2="201" y2="255" stroke="url(#giftRedPinstripe)" stroke-width="1.4" />
        <line x1="221" y1="158" x2="221" y2="246" stroke="url(#giftRedPinstripe)" stroke-width="1.4" />
      </g>

      <!-- Tapa 3D de la caja (Plateado metálico + cinta cruzada dorada + pinstripes rojos) -->
      <g class="gift-lid-group">
        <!-- Borde izquierdo de la tapa -->
        <polygon points="48,116 160,164 160,188 48,140" fill="url(#giftSilverRimLeft)" />
        <!-- Borde derecho de la tapa -->
        <polygon points="272,116 160,164 160,188 272,140" fill="url(#giftSilverRimRight)" />
        <!-- Cara superior plateada de la tapa -->
        <polygon points="160,68 272,116 160,164 48,116" fill="url(#giftSilverTop)" />
        <polygon points="160,68 272,116 160,164 48,116" fill="url(#giftMetallicSheen)" opacity="0.6" />
        <!-- Filo rojo fino perimetral en la tapa -->
        <polygon points="160,74 261,116 160,158 59,116" fill="none" stroke="url(#giftRedPinstripe)" stroke-width="1.15" opacity="0.78" />
        <!-- Cinta cruzada dorada sobre la tapa -->
        <polygon points="92,97 116,87 228,135 204,145" fill="url(#giftGoldRibbon)" />
        <polygon points="204,87 228,97 116,145 92,135" fill="url(#giftGoldRibbon)" />
        <!-- Líneas delgadas rojas sobre las cintas de la tapa -->
        <line x1="96" y1="96" x2="208" y2="144" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <line x1="112" y1="89" x2="224" y2="137" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <line x1="208" y1="89" x2="96" y2="137" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <line x1="224" y1="96" x2="112" y2="144" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <!-- Extensiones de cinta en los bordes de la tapa -->
        <polygon points="92,135 116,145 116,169 92,159" fill="url(#giftGoldDark)" />
        <line x1="94" y1="136" x2="94" y2="160" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <line x1="114" y1="144" x2="114" y2="168" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <polygon points="204,145 228,135 228,159 204,169" fill="url(#giftGoldRibbon)" />
        <line x1="206" y1="144" x2="206" y2="168" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <line x1="226" y1="136" x2="226" y2="160" stroke="url(#giftRedPinstripe)" stroke-width="1.25" />
        <!-- Brillo especular superior -->
        <polygon points="160,68 272,116 160,164 48,116" fill="none" stroke="rgba(255,255,255,0.8)" stroke-width="1.5" />
        <line x1="48" y1="140" x2="160" y2="188" stroke="rgba(15,23,42,0.14)" stroke-width="1" />
        <line x1="272" y1="140" x2="160" y2="188" stroke="rgba(15,23,42,0.1)" stroke-width="1" />
      </g>

      <!-- Moño 3D superior articulado (se desamarra pieza por pieza al abrir) -->
      <g class="gift-bow-top">
        <!-- Cola izquierda del moño (corte golondrina + hilo rojo) -->
        <g class="gift-bow-tail-left">
          <path d="M152 108 C126 116, 98 131, 80 147 L93 146 L98 153 C114 139, 134 125, 155 116 Z" fill="url(#giftGoldDark)" stroke="#9A6906" stroke-width="1" />
          <path d="M150 111 C126 119, 102 133, 88 145" stroke="url(#giftRedPinstripe)" stroke-width="1.25" stroke-linecap="round" />
        </g>

        <!-- Cola derecha del moño (corte golondrina + hilo rojo) -->
        <g class="gift-bow-tail-right">
          <path d="M168 108 C194 116, 222 131, 240 147 L227 146 L222 153 C206 139, 186 125, 165 116 Z" fill="url(#giftGoldRibbon)" stroke="#A97409" stroke-width="1" />
          <path d="M170 111 C194 119, 218 133, 232 145" stroke="url(#giftRedPinstripe)" stroke-width="1.25" stroke-linecap="round" />
        </g>

        <!-- Lazo izquierdo 3D con pliegue y borde rojo fino -->
        <g class="gift-bow-loop-left">
          <path d="M158 106 C128 62, 78 65, 86 101 C91 122, 130 120, 158 111 Z" fill="url(#giftGoldRibbon)" stroke="#B67F0C" stroke-width="1.4" />
          <path d="M151 106 C128 77, 98 82, 103 99 C106 110, 130 111, 151 108 Z" fill="#A56F07" opacity="0.46" />
          <path d="M154 104 C128 69, 88 73, 93 100 C97 115, 128 115, 154 109" fill="none" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.9" />
        </g>

        <!-- Lazo derecho 3D con pliegue y borde rojo fino -->
        <g class="gift-bow-loop-right">
          <path d="M162 106 C192 62, 242 65, 234 101 C229 122, 190 120, 162 111 Z" fill="url(#giftGoldRibbon)" stroke="#B67F0C" stroke-width="1.4" />
          <path d="M169 106 C192 77, 222 82, 217 99 C214 110, 190 111, 169 108 Z" fill="#9E6A06" opacity="0.42" />
          <path d="M166 104 C192 69, 232 73, 227 100 C223 115, 192 115, 166 109" fill="none" stroke="url(#giftRedPinstripe)" stroke-width="1.2" opacity="0.9" />
        </g>

        <!-- Nudo central volumétrico -->
        <g class="gift-bow-knot">
          <ellipse cx="160" cy="107" rx="15" ry="12.5" fill="url(#giftGoldRibbon)" stroke="#A97409" stroke-width="1.4" />
          <ellipse cx="160" cy="107" rx="11.5" ry="9" fill="none" stroke="url(#giftRedPinstripe)" stroke-width="1" opacity="0.85" />
          <ellipse cx="156" cy="102" rx="5.5" ry="3.5" fill="rgba(255,255,255,0.72)" />
        </g>
      </g>
    </svg>
  `;
}

function buildFrameBowSvg(safeId) {
  return `
    <svg class="merry-frame-bow-svg" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="fbGold_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF7CC" />
          <stop offset="35%" stop-color="#F5C84B" />
          <stop offset="72%" stop-color="#D49B1A" />
          <stop offset="100%" stop-color="#FFE893" />
        </linearGradient>
        <linearGradient id="fbGoldDark_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E6B432" />
          <stop offset="100%" stop-color="#9A6906" />
        </linearGradient>
        <linearGradient id="fbRed_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EF4444" />
          <stop offset="100%" stop-color="#B91C1C" />
        </linearGradient>
      </defs>

      <!-- Cinta horizontal envolviendo el cuadro de lado a lado -->
      <g class="frame-wrap-ribbon-h">
        <rect x="0" y="185" width="400" height="30" fill="url(#fbGold_${safeId})" />
        <rect x="0" y="185" width="400" height="5" fill="rgba(255,255,255,0.38)" />
        <rect x="0" y="211" width="400" height="4" fill="rgba(120,75,0,0.28)" />
        <line x1="0" y1="189" x2="400" y2="189" stroke="url(#fbRed_${safeId})" stroke-width="1.6" />
        <line x1="0" y1="211" x2="400" y2="211" stroke="url(#fbRed_${safeId})" stroke-width="1.6" />
      </g>

      <!-- Cinta vertical envolviendo el cuadro de arriba a abajo -->
      <g class="frame-wrap-ribbon-v">
        <rect x="185" y="0" width="30" height="400" fill="url(#fbGoldDark_${safeId})" />
        <rect x="188" y="0" width="8" height="400" fill="rgba(255,255,255,0.28)" />
        <line x1="189" y1="0" x2="189" y2="400" stroke="url(#fbRed_${safeId})" stroke-width="1.6" />
        <line x1="211" y1="0" x2="211" y2="400" stroke="url(#fbRed_${safeId})" stroke-width="1.6" />
      </g>

      <!-- Gran moño central tapando el medio del cuadro -->
      <g class="frame-bow-center-group">
        <!-- Cola izquierda -->
        <g class="frame-bow-tail-left">
          <path d="M192 204 C162 216, 130 238, 110 264 L126 261 L133 272 C152 248, 174 228, 198 214 Z" fill="url(#fbGoldDark_${safeId})" stroke="#9A6906" stroke-width="1.2" />
          <path d="M188 208 C162 220, 136 240, 121 260" stroke="url(#fbRed_${safeId})" stroke-width="1.5" stroke-linecap="round" />
        </g>

        <!-- Cola derecha -->
        <g class="frame-bow-tail-right">
          <path d="M208 204 C238 216, 270 238, 290 264 L274 261 L267 272 C248 248, 226 228, 202 214 Z" fill="url(#fbGold_${safeId})" stroke="#A97409" stroke-width="1.2" />
          <path d="M212 208 C238 220, 264 240, 279 260" stroke="url(#fbRed_${safeId})" stroke-width="1.5" stroke-linecap="round" />
        </g>

        <!-- Lazo izquierdo -->
        <g class="frame-bow-loop-left">
          <path d="M196 198 C160 144, 98 150, 108 196 C115 224, 164 220, 196 206 Z" fill="url(#fbGold_${safeId})" stroke="#B67F0C" stroke-width="1.5" />
          <path d="M188 198 C160 164, 124 170, 129 193 C133 206, 162 208, 188 202 Z" fill="#A56F07" opacity="0.46" />
          <path d="M191 195 C160 154, 111 160, 117 194 C122 212, 160 212, 191 203" fill="none" stroke="url(#fbRed_${safeId})" stroke-width="1.4" opacity="0.92" />
        </g>

        <!-- Lazo derecho -->
        <g class="frame-bow-loop-right">
          <path d="M204 198 C240 144, 302 150, 292 196 C285 224, 236 220, 204 206 Z" fill="url(#fbGold_${safeId})" stroke="#B67F0C" stroke-width="1.5" />
          <path d="M212 198 C240 164, 276 170, 271 193 C267 206, 238 208, 212 202 Z" fill="#9E6A06" opacity="0.42" />
          <path d="M209 195 C240 154, 289 160, 283 194 C278 212, 240 212, 209 203" fill="none" stroke="url(#fbRed_${safeId})" stroke-width="1.4" opacity="0.92" />
        </g>

        <!-- Nudo central -->
        <g class="frame-bow-knot">
          <ellipse cx="200" cy="200" rx="18" ry="15" fill="url(#fbGold_${safeId})" stroke="#A97409" stroke-width="1.5" />
          <ellipse cx="200" cy="200" rx="13.5" ry="10.5" fill="none" stroke="url(#fbRed_${safeId})" stroke-width="1.2" opacity="0.88" />
          <ellipse cx="195" cy="194" rx="6.5" ry="4" fill="rgba(255,255,255,0.74)" />
        </g>
      </g>
    </svg>
  `;
}

function buildFrameCardHtml(card, imgDataUrl) {
  const safeId = card.id;
  const shardsHtml = GLASS_SHARDS.map(
    (s) => `
      <div
        class="merry-glass-shard"
        style="clip-path: polygon(${s.poly}); --bx:${s.bx}; --by:${s.by}; --tx:${s.tx}; --ty:${s.ty}; --r1:${s.r1}; --r2:${s.r2}; --dur:${s.dur}; --delay:${s.delay};"
      ></div>
    `
  ).join('');

  return `
    <div class="merry-frame-column">
      <div class="merry-frame-item" data-card-id="${safeId}" role="button" tabindex="0" aria-label="Abrir cuadro de ${card.displayName}">
        <div class="merry-frame-wall-shadow" aria-hidden="true"></div>
        ${buildFrameBowSvg(safeId)}

        <svg class="merry-frame-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <!-- Moldura de marco de galería (madera ébano + bisel dorado) -->
            <linearGradient id="frameOuter_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#332A22" />
              <stop offset="45%" stop-color="#1E1813" />
              <stop offset="100%" stop-color="#0E0B09" />
            </linearGradient>
            <linearGradient id="frameGold_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F6DC8C" />
              <stop offset="50%" stop-color="#B99037" />
              <stop offset="100%" stop-color="#E7C86E" />
            </linearGradient>
            <!-- Brillo diagonal del cristal intacto -->
            <linearGradient id="glassSheen_${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34" />
              <stop offset="28%" stop-color="#FFFFFF" stop-opacity="0.08" />
              <stop offset="46%" stop-color="#FFFFFF" stop-opacity="0.24" />
              <stop offset="56%" stop-color="#FFFFFF" stop-opacity="0.03" />
              <stop offset="100%" stop-color="#D8EEFF" stop-opacity="0.16" />
            </linearGradient>
            <clipPath id="artClip_${safeId}">
              <rect x="28" y="28" width="344" height="344" rx="2" />
            </clipPath>
          </defs>

          <!-- Marco Exterior 3D -->
          <rect x="0" y="0" width="400" height="400" rx="6" fill="url(#frameOuter_${safeId})" />
          <!-- Biseles de luz en las esquinas -->
          <polygon points="0,0 400,0 382,18 18,18" fill="rgba(255,255,255,0.09)" />
          <polygon points="0,0 18,18 18,382 0,400" fill="rgba(255,255,255,0.05)" />
          <polygon points="400,0 400,400 382,382 382,18" fill="rgba(0,0,0,0.28)" />
          <polygon points="0,400 400,400 382,382 18,382" fill="rgba(0,0,0,0.38)" />

          <!-- Filete Dorado Interior -->
          <rect x="20" y="20" width="360" height="360" rx="3" fill="none" stroke="url(#frameGold_${safeId})" stroke-width="3.2" />

          <!-- Passe-partout oscuro fino -->
          <rect x="24" y="24" width="352" height="352" fill="#12100E" />

          <!-- Imagen Postal Renderizada (Base + Overlay + Montserrat + Placeholders + Logo) -->
          <image
            href="${imgDataUrl}"
            x="28"
            y="28"
            width="344"
            height="344"
            preserveAspectRatio="xMidYMid slice"
            clip-path="url(#artClip_${safeId})"
          />

          <!-- Capa de Cristal Intacto encima de la imagen -->
          <g class="merry-glass-intact" clip-path="url(#artClip_${safeId})">
            <rect x="28" y="28" width="344" height="344" fill="url(#glassSheen_${safeId})" />
            <!-- Reflejo especular diagonal nítido -->
            <polygon points="28,28 195,28 28,215" fill="rgba(255,255,255,0.16)" />
            <polygon points="240,28 292,28 28,312 28,262" fill="rgba(255,255,255,0.13)" />
            <rect x="28" y="28" width="344" height="344" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.5" />
          </g>
        </svg>

        <!-- Fragmentos de cristal que estallan y caen -->
        <div class="merry-glass-shards-layer" aria-hidden="true">
          ${shardsHtml}
        </div>
      </div>
    </div>
  `;
}

export async function mountMerryBackpage({ onExit } = {}) {
  unmountMerryBackpage();
  document.body.classList.add('merry-backpage-active');

  const root = document.createElement('div');
  root.id = 'merry-backpage-root';
  root.className = 'merry-backpage-root';

  root.innerHTML = `
    <button type="button" class="merry-exit-btn" id="merry-exit-btn" title="Volver a QZ-Hub" aria-label="Volver a QZ-Hub">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 12H5" />
        <path d="M12 19l-7-7 7-7" />
      </svg>
    </button>

    <!-- ESCENA 1: SALA MINIMALISTA EN PERSPECTIVA + REGALO 3D -->
    <section class="merry-stage-gift" id="merry-stage-gift" aria-label="Regalo interactivo">
      <div class="merry-room-backdrop" aria-hidden="true">
        <svg class="merry-room-corridor-svg" viewBox="0 0 1200 700" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="corridorBackLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.15" />
              <stop offset="50%" stop-color="#D49B1A" stop-opacity="0.34" />
              <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.15" />
            </linearGradient>
            <linearGradient id="corridorSideLeft" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.34" />
              <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.02" />
            </linearGradient>
            <linearGradient id="corridorSideRight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.34" />
              <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.02" />
            </linearGradient>
          </defs>
          <!-- Zócalo pared del fondo -->
          <line x1="250" y1="292" x2="950" y2="292" stroke="url(#corridorBackLine)" stroke-width="1.3" />
          <!-- Líneas de fuga izquierda y derecha (efecto pasillo en profundidad) -->
          <line x1="250" y1="292" x2="0" y2="565" stroke="url(#corridorSideLeft)" stroke-width="1.35" />
          <line x1="950" y1="292" x2="1200" y2="565" stroke="url(#corridorSideRight)" stroke-width="1.35" />
          <!-- Aristas verticales muy sutiles de las esquinas del fondo -->
          <line x1="250" y1="0" x2="250" y2="292" stroke="rgba(148, 163, 184, 0.14)" stroke-width="1" />
          <line x1="950" y1="0" x2="950" y2="292" stroke="rgba(148, 163, 184, 0.14)" stroke-width="1" />
        </svg>
        <div class="merry-room-prop merry-room-fireplace">
          ${buildRoomFireplaceSvg()}
        </div>
        <div class="merry-room-prop merry-room-tree">
          ${buildRoomTreeSvg()}
        </div>
      </div>

      <div class="merry-gift-floor-shadow" aria-hidden="true"></div>
      <div class="merry-gift-scene" id="merry-gift-trigger" role="button" tabindex="0" aria-label="Abrir regalo navideño">
        ${buildGift3DSvg()}
      </div>
    </section>

    <!-- ESCENA 2: PARED + 3 CUADROS -->
    <section class="merry-stage-gallery" id="merry-stage-gallery" aria-label="Galería de cuadros navideños">
      <div class="merry-wall-texture" aria-hidden="true">
        <svg class="merry-wall-noise-svg" xmlns="http://www.w3.org/2000/svg">
          <filter id="merryPlasterNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0.15" />
          </filter>
          <rect width="100%" height="100%" filter="url(#merryPlasterNoise)" />
        </svg>
      </div>

      <div class="merry-frames-grid" id="merry-frames-grid"></div>
    </section>

    <!-- LIGHTBOX EXPANDIDO CON FONDO BORROSO -->
    <div class="merry-lightbox-overlay" id="merry-lightbox-overlay" role="dialog" aria-modal="true" aria-label="Postal ampliada">
      <div class="merry-lightbox-card" id="merry-lightbox-card">
        <img class="merry-lightbox-img" id="merry-lightbox-img" src="" alt="Postal navideña" />
      </div>
    </div>
  `;

  document.body.appendChild(root);

  const exitBtn = root.querySelector('#merry-exit-btn');
  const stageGift = root.querySelector('#merry-stage-gift');
  const giftTrigger = root.querySelector('#merry-gift-trigger');
  const stageGallery = root.querySelector('#merry-stage-gallery');
  const framesGrid = root.querySelector('#merry-frames-grid');
  const lightboxOverlay = root.querySelector('#merry-lightbox-overlay');
  const lightboxCard = root.querySelector('#merry-lightbox-card');
  const lightboxImg = root.querySelector('#merry-lightbox-img');

  // Precargar las 3 imágenes oficiales de los cuadros mientras ocurre la Escena 1
  const postalsReadyPromise = Promise.all(
    MERRY_CARDS_CONFIG.map(async (card) => {
      try {
        await loadImage(card.frameImg);
      } catch (err) {
        console.warn('[Merry] No se pudo precargar', card.frameImg, err);
      }
      return { card, dataUrl: card.frameImg };
    })
  );

  // Botón salir
  if (exitBtn) {
    exitBtn.addEventListener('click', () => {
      unmountMerryBackpage();
      if (typeof onExit === 'function') {
        onExit();
      } else {
        if (window.location.pathname.toLowerCase().includes('/merry')) {
          window.history.replaceState({}, '', '/');
        }
        window.location.hash = '#home';
      }
    });
  }

  // ── SECUENCIA ESCENA 1 ────────────────────────────────────────────────────
  // 0.0s -> 2.0s: fondo blanco puro
  // 2.0s: cae rápido con 2 rebotes
  addMerryTimer(() => {
    stageGift.classList.add('is-dropped');
  }, 2000);

  // 2.0s + 1.05s = 3.05s: queda en el centro dando 1 salto cada 1.5s
  addMerryTimer(() => {
    if (!stageGift.classList.contains('is-opening')) {
      stageGift.classList.remove('is-dropped');
      stageGift.classList.add('is-idle');

      // 0.5s después de situarse el regalo en el centro: entran chimenea y árbol en perspectiva
      addMerryTimer(() => {
        if (!stageGift.classList.contains('is-opening')) {
          stageGift.classList.add('is-room-entered');
        }
      }, 500);
    }
  }, 3060);

  let giftClicked = false;
  const triggerGiftOpen = async () => {
    if (giftClicked) return;
    // Permitir clic apenas haya caído o esté saltando
    if (!stageGift.classList.contains('is-dropped') && !stageGift.classList.contains('is-idle')) return;
    giftClicked = true;

    stageGift.classList.remove('is-dropped', 'is-idle');
    stageGift.classList.add('is-opening');

    // Al completar giro (0.85s) + apertura + desarmado y salida/desaparición de cada pieza (~2.0s),
    // ya queda el fondo blanco puro naturalmente sin zoom ni whiteout.
    addMerryTimer(async () => {
      const renderedCards = await postalsReadyPromise;
      framesGrid.innerHTML = renderedCards
        .map(({ card, dataUrl }) => buildFrameCardHtml(card, dataUrl))
        .join('');

      stageGift.classList.add('is-hidden');
      stageGallery.classList.add('is-active');

      bindFramesInteractions(renderedCards);

      // 1.5s en blanco puro -> transiciona a textura de pared
      addMerryTimer(() => {
        stageGallery.classList.add('is-wall-revealed');

        // 1.0s después de que la pared coge textura: caen los 3 cuadros secuencialmente (0s, 0.4s, 0.8s)
        addMerryTimer(() => {
          stageGallery.classList.add('is-frames-dropping');

          // Tras terminar la caída+rebote+balanceo del 3er cuadro (0.8s delay + 0.98s dur = 1.78s), marcar settled
          addMerryTimer(() => {
            framesGrid.querySelectorAll('.merry-frame-item').forEach((el) => {
              el.classList.add('is-settled');
            });
          }, 1850);
        }, 1000);
      }, 1500);
    }, 2050);
  };

  giftTrigger.addEventListener('click', triggerGiftOpen);
  giftTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerGiftOpen();
    }
  });

  // ── INTERACCIÓN DE LOS 3 CUADROS (CRISTAL ROTO -> 1.5s -> EXPANDE) ───────
  let busyCardId = null;
  let activeLightboxCard = null;

  function openLightbox(entry) {
    activeLightboxCard = entry.card;
    lightboxImg.src = entry.dataUrl;
    lightboxImg.alt = `Postal de ${entry.card.displayName}`;
    lightboxOverlay.classList.add('is-open');
  }

  function closeLightbox() {
    lightboxOverlay.classList.remove('is-open');
    activeLightboxCard = null;
    busyCardId = null;
  }

  function navigateToCardTool(card) {
    const target = (card && card.toolUrl) ? card.toolUrl : '#herramientas';
    unmountMerryBackpage();
    if (/^https?:\/\//i.test(target)) {
      window.location.href = target;
      return;
    }
    if (window.location.pathname.toLowerCase().includes('/merry')) {
      window.history.replaceState({}, '', '/');
    }
    window.location.hash = target;
  }

  lightboxOverlay.addEventListener('click', (e) => {
    // Tocar fuera de la imagen vuelve a los cuadros
    if (e.target === lightboxOverlay) {
      closeLightbox();
    }
  });

  lightboxCard.addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeLightboxCard) {
      navigateToCardTool(activeLightboxCard);
    }
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && lightboxOverlay.classList.contains('is-open')) {
      closeLightbox();
    }
  };
  window.addEventListener('keydown', onKeyDown);
  _merryCleanupFns.push(() => window.removeEventListener('keydown', onKeyDown));

  function bindFramesInteractions(renderedCards) {
    const dataById = new Map(renderedCards.map((r) => [r.card.id, r]));

    framesGrid.querySelectorAll('.merry-frame-item').forEach((frameEl) => {
      const cardId = frameEl.getAttribute('data-card-id');
      const entry = dataById.get(cardId);
      if (!entry) return;

      const handleFrameClick = () => {
        if (busyCardId) return;

        // Si el cristal ya fue roto antes, vuelve a expandir directamente
        if (frameEl.classList.contains('is-shattered')) {
          openLightbox(entry);
          return;
        }

        busyCardId = cardId;
        // 1. Al instante del clic: impacto + se rompe el cristal y caen fragmentos
        frameEl.classList.add('is-impact', 'is-shattering');

        addMerryTimer(() => {
          frameEl.classList.remove('is-impact');
        }, 380);

        addMerryTimer(() => {
          frameEl.classList.remove('is-shattering');
          frameEl.classList.add('is-shattered');
        }, 1420);

        // 2. Exactamente 1.5s después de romperse el cristal: se expande la imagen al centro con fondo borroso
        addMerryTimer(() => {
          openLightbox(entry);
        }, 1500);
      };

      frameEl.addEventListener('click', handleFrameClick);
      frameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleFrameClick();
        }
      });
    });
  }
}
