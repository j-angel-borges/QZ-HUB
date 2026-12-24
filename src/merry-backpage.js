// ============================================================================
// QZ-HUB — BACKPAGE /merry
// 1. Fondo blanco -> 2s -> cae SVG Regalo 3D (2 rebotes) -> salta cada 1.5s
// 2. Clic regalo -> giro 3D + tiras caen + caja abre 3D + zoom hacia adentro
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
    baseImg: '/assets/merry/ricfel.jpg',
    logoImg: '/assets/merry/logo_vitality.jpg', // Logo oficial Vitality
    side: 'right',
    scrimType: 'vitality_ricfel',
    accentColor: '#FFD600',
    greeting: '¡Feliz\nNavidad!',
    nombre: 'Querida Familia,',
    recuerdo: 'Que esta Navidad esté llena de salud, amor y momentos inolvidables junto a tu familia.',
    extra: 'Vitality Core'
  },
  {
    id: 'samira',
    displayName: 'Samira',
    signature: 'Samira Borges',
    brand: 'Vitality Core',
    baseImg: '/assets/merry/samira.jpg',
    logoImg: '/assets/merry/logo_vitality.jpg', // Logo oficial Vitality
    side: 'right',
    scrimType: 'vitality_samira',
    accentColor: '#FFD600',
    greeting: '¡Feliz\nNavidad!',
    nombre: 'Querida Familia,',
    recuerdo: 'Que esta Navidad esté llena de salud, amor y momentos inolvidables junto a tu familia.',
    extra: 'Vitality Core'
  },
  {
    id: 'jose_antonio',
    displayName: 'José Antonio',
    signature: 'José Antonio',
    brand: 'Papi Ranking',
    baseImg: '/assets/merry/jose_antonio.jpg',
    logoImg: null, // Sin logo en Papi Ranking (regla explícita)
    side: 'right',
    scrimType: 'papi_ranking',
    accentColor: '#4ADE80',
    greeting: '¡Feliz\nNavidad!',
    nombre: 'Querido Amigo,',
    recuerdo: 'Que esta Navidad esté llena de salud, amor y momentos inolvidables junto a tu familia.',
    extra: 'Papi Ranking'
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

function buildGift3DSvg() {
  return `
    <svg class="merry-gift-svg" viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Regalo 3D interactivo">
      <defs>
        <!-- Caras volumétricas 3D de la caja (carmesí navideño editorial + reflejo satinado) -->
        <linearGradient id="giftLeftFace" x1="48" y1="120" x2="150" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#D72638" />
          <stop offset="55%" stop-color="#AE1629" />
          <stop offset="100%" stop-color="#830D1C" />
        </linearGradient>
        <linearGradient id="giftRightFace" x1="150" y1="120" x2="252" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F23B4E" />
          <stop offset="60%" stop-color="#C91D30" />
          <stop offset="100%" stop-color="#9A1223" />
        </linearGradient>
        <linearGradient id="giftTopFace" x1="150" y1="68" x2="150" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF5A6B" />
          <stop offset="100%" stop-color="#D92338" />
        </linearGradient>
        <linearGradient id="giftGoldRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF2B2" />
          <stop offset="35%" stop-color="#F5C84B" />
          <stop offset="70%" stop-color="#D49B1A" />
          <stop offset="100%" stop-color="#FFE68A" />
        </linearGradient>
        <linearGradient id="giftGoldDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E2AE2B" />
          <stop offset="100%" stop-color="#9F6C07" />
        </linearGradient>
        <radialGradient id="giftInnerBurst" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1" />
          <stop offset="45%" stop-color="#FFEBA3" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#F5C84B" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Destello dorado interior (emerge al abrirse en 3D) -->
      <circle class="merry-gift-inner-glow" cx="150" cy="145" r="78" fill="url(#giftInnerBurst)" />

      <!-- Interior oscuro profundo visible al abrirse -->
      <polygon points="150,104 240,142 150,182 60,142" fill="#3D0910" />

      <!-- Pared Izquierda 3D de la caja -->
      <g class="gift-wall-left">
        <polygon points="56,134 150,174 150,256 56,214" fill="url(#giftLeftFace)" />
        <!-- Brillo de arista -->
        <polygon points="56,134 62,137 62,217 56,214" fill="rgba(255,255,255,0.16)" />
      </g>

      <!-- Pared Derecha 3D de la caja -->
      <g class="gift-wall-right">
        <polygon points="244,134 150,174 150,256 244,214" fill="url(#giftRightFace)" />
        <!-- Línea de vértice frontal -->
        <line x1="150" y1="174" x2="150" y2="256" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" />
      </g>

      <!-- Tira / Cinta lateral izquierda (se suelta y cae al abrir) -->
      <g class="gift-ribbon-strip-left">
        <polygon points="92,149 114,158 114,240 92,230" fill="url(#giftGoldDark)" />
        <polygon points="96,151 104,154 104,235 96,232" fill="rgba(255,255,255,0.28)" />
      </g>

      <!-- Tira / Cinta lateral derecha (se suelta y cae al abrir) -->
      <g class="gift-ribbon-strip-right">
        <polygon points="186,158 208,149 208,230 186,240" fill="url(#giftGoldRibbon)" />
        <polygon points="196,154 203,151 203,232 196,235" fill="rgba(255,255,255,0.34)" />
      </g>

      <!-- Tapa 3D de la caja (se levanta y abre en 3D) -->
      <g class="gift-lid-group">
        <!-- Borde izquierdo de la tapa -->
        <polygon points="48,112 150,156 150,178 48,134" fill="#9E1222" />
        <!-- Borde derecho de la tapa -->
        <polygon points="252,112 150,156 150,178 252,134" fill="#C81E32" />
        <!-- Cara superior de la tapa -->
        <polygon points="150,68 252,112 150,156 48,112" fill="url(#giftTopFace)" />
        <!-- Cinta cruzada sobre la tapa (diagonal izq-der) -->
        <polygon points="88,95 110,85 212,129 190,139" fill="url(#giftGoldRibbon)" />
        <polygon points="190,85 212,95 110,139 88,129" fill="url(#giftGoldRibbon)" />
        <!-- Extensiones de cinta en los bordes de la tapa -->
        <polygon points="88,129 110,139 110,161 88,151" fill="url(#giftGoldDark)" />
        <polygon points="190,139 212,129 212,151 190,161" fill="url(#giftGoldRibbon)" />
        <!-- Brillo especular superior -->
        <polygon points="150,68 252,112 150,156 48,112" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5" />
      </g>

      <!-- Moño 3D superior -->
      <g class="gift-bow-top">
        <!-- Cola izquierda del moño -->
        <path d="M142 104 C118 112, 92 126, 78 140 L94 142 C108 130, 128 118, 145 111 Z" fill="url(#giftGoldDark)" />
        <!-- Cola derecha del moño -->
        <path d="M158 104 C182 112, 208 126, 222 140 L206 142 C192 130, 172 118, 155 111 Z" fill="url(#giftGoldRibbon)" />
        <!-- Lazo izquierdo 3D -->
        <path d="M148 102 C122 66, 80 68, 86 98 C90 116, 124 114, 148 106 Z" fill="url(#giftGoldRibbon)" stroke="#B67F0C" stroke-width="1.5" />
        <path d="M142 102 C122 78, 96 82, 100 96 C103 105, 124 106, 142 104 Z" fill="#B57E09" opacity="0.45" />
        <!-- Lazo derecho 3D -->
        <path d="M152 102 C178 66, 220 68, 214 98 C210 116, 176 114, 152 106 Z" fill="url(#giftGoldRibbon)" stroke="#B67F0C" stroke-width="1.5" />
        <path d="M158 102 C178 78, 204 82, 200 96 C197 105, 176 106, 158 104 Z" fill="#9E6A06" opacity="0.4" />
        <!-- Nudo central volumétrico -->
        <ellipse cx="150" cy="103" rx="13" ry="11" fill="url(#giftGoldRibbon)" stroke="#A97409" stroke-width="1.5" />
        <ellipse cx="147" cy="99" rx="5" ry="3.5" fill="rgba(255,255,255,0.65)" />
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

          <!-- Red de Grietas SVG al romperse el cristal -->
          <g class="merry-glass-cracks" clip-path="url(#artClip_${safeId})" stroke="rgba(255,255,255,0.92)" stroke-linecap="round" fill="none">
            <circle cx="200" cy="196" r="10" fill="rgba(255,255,255,0.55)" stroke="none" />
            <path d="M200 196 L112 96 L48 40" stroke-width="2.2" />
            <path d="M200 196 L216 94 L250 28" stroke-width="2" />
            <path d="M200 196 L310 112 L372 78" stroke-width="2.3" />
            <path d="M200 196 L332 214 L372 246" stroke-width="1.9" />
            <path d="M200 196 L282 308 L344 372" stroke-width="2.2" />
            <path d="M200 196 L186 312 L162 372" stroke-width="2" />
            <path d="M200 196 L94 282 L28 336" stroke-width="2.1" />
            <path d="M200 196 L78 188 L28 164" stroke-width="1.8" />
            <!-- Anillos concéntricos de fractura -->
            <path d="M155 144 L208 134 L258 152 L272 204 L244 252 L192 260 L144 236 L136 190 Z" stroke-width="1.4" opacity="0.85" />
            <path d="M112 96 L216 94 L310 112 L332 214 L282 308 L186 312 L94 282 L78 188 Z" stroke-width="1.15" opacity="0.7" />
          </g>
        </svg>

        <!-- Fragmentos de cristal que estallan y caen -->
        <div class="merry-glass-shards-layer" aria-hidden="true">
          ${shardsHtml}
        </div>
      </div>

      <div class="merry-frame-plaque">
        <span class="merry-plaque-name">${card.displayName}</span>
        <span class="merry-plaque-brand">${card.brand}</span>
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
    <button type="button" class="merry-exit-btn" id="merry-exit-btn" title="Volver a QZ-Hub">
      ← QZ-Hub
    </button>

    <!-- ESCENA 1: REGALO 3D -->
    <section class="merry-stage-gift" id="merry-stage-gift" aria-label="Regalo interactivo">
      <div class="merry-gift-floor-shadow" aria-hidden="true"></div>
      <div class="merry-gift-scene" id="merry-gift-trigger" role="button" tabindex="0" aria-label="Abrir regalo navideño">
        ${buildGift3DSvg()}
      </div>
    </section>

    <!-- Flash blanco del zoom hacia adentro -->
    <div class="merry-zoom-whiteout" id="merry-zoom-whiteout" aria-hidden="true"></div>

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
  const whiteout = root.querySelector('#merry-zoom-whiteout');
  const stageGallery = root.querySelector('#merry-stage-gallery');
  const framesGrid = root.querySelector('#merry-frames-grid');
  const lightboxOverlay = root.querySelector('#merry-lightbox-overlay');
  const lightboxCard = root.querySelector('#merry-lightbox-card');
  const lightboxImg = root.querySelector('#merry-lightbox-img');

  // Pre-renderizar en segundo plano las 3 postales con Montserrat mientras ocurre la Escena 1
  const postalsReadyPromise = Promise.all(
    MERRY_CARDS_CONFIG.map(async (card) => {
      try {
        const dataUrl = await renderComposedPostalDataUrl(card);
        return { card, dataUrl };
      } catch (err) {
        console.warn('[Merry] Fallback a imagen base para', card.id, err);
        return { card, dataUrl: card.baseImg };
      }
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

    // Al completar giro (0.85s) + apertura tiras/caja + zoom hacia adentro (~2.05s): flash a blanco puro
    addMerryTimer(() => {
      whiteout.classList.add('is-active');
    }, 1820);

    // Transición limpia a la siguiente página (en blanco)
    addMerryTimer(async () => {
      const renderedCards = await postalsReadyPromise;
      framesGrid.innerHTML = renderedCards
        .map(({ card, dataUrl }) => buildFrameCardHtml(card, dataUrl))
        .join('');

      stageGift.classList.add('is-hidden');
      stageGallery.classList.add('is-active');

      // Quitar el whiteout dejando la página en blanco puro durante 1.5s exactos
      requestAnimationFrame(() => {
        whiteout.classList.remove('is-active');
      });

      bindFramesInteractions(renderedCards);

      // 1.5s después: transiciona de blanco a textura de pared Y caen los 3 cuadros al mismo tiempo con rebote
      addMerryTimer(() => {
        stageGallery.classList.add('is-wall-revealed');

        // Tras terminar la animación de caída+rebote (1.1s), marcar como settled para hover suave
        addMerryTimer(() => {
          framesGrid.querySelectorAll('.merry-frame-item').forEach((el) => {
            el.classList.add('is-settled');
          });
        }, 1150);
      }, 1500);
    }, 2220);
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

  function openLightbox(dataUrl, altText) {
    lightboxImg.src = dataUrl;
    lightboxImg.alt = altText;
    lightboxOverlay.classList.add('is-open');
  }

  function closeLightbox() {
    lightboxOverlay.classList.remove('is-open');
    busyCardId = null;
  }

  lightboxOverlay.addEventListener('click', (e) => {
    // Tocar fuera de la imagen vuelve a los cuadros
    if (e.target === lightboxOverlay) {
      closeLightbox();
    }
  });

  lightboxCard.addEventListener('click', (e) => {
    e.stopPropagation();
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

        // Si el cristal ya fue roto antes, vuelve a expandir directamente (o si quieres ver el crack la primera vez)
        if (frameEl.classList.contains('is-shattered')) {
          openLightbox(entry.dataUrl, `Postal de ${entry.card.displayName}`);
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
        }, 1250);

        // 2. Exactamente 1.5s después de romperse el cristal: se expande la imagen al centro con fondo borroso
        addMerryTimer(() => {
          openLightbox(entry.dataUrl, `Postal de ${entry.card.displayName}`);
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
