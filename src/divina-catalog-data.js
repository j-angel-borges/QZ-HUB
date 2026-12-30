// ============================================================================
// VIDA DIVINA — CATÁLOGO MAESTRO, COSTOS, PAQUETES DE INICIO & PLAN DE COMPENSACIÓN
// Fuentes: vidadivina.com, catálogos oficiales de distribuidores USD/PEN y
// hoja de ruta comercial Perú (reunión Distribuidor Oro).
// NOTA: Datos maestros de referencia de producto/plan. Ningún registro operativo
// (leads, ventas, pedidos o miembros de red) es simulado.
// ============================================================================

export const VIDA_DIVINA_CATEGORIES = [
  { id: 'all', label: 'Todos los Productos' },
  { id: 'infusiones', label: 'Infusiones & Detox' },
  { id: 'cafe', label: 'Café Divina®' },
  { id: 'suplementos', label: 'Suplementos & Hongos' },
  { id: 'nutricion', label: 'Nutrición & Kits' },
  { id: 'belleza', label: 'Belleza & Piel' }
];

export const VIDA_DIVINA_PRODUCTS = [
  // 1. INFUSIONES & DETOX
  {
    id: 'tedivina-sobre-1s',
    sku: 'VD-TEA-01',
    name: 'Té Divina® — Sobre Individual (1 Semana)',
    category: 'infusiones',
    badge: 'Más Vendido',
    format: '1 sobre (rinde 1 galón / 7 días)',
    pv: 7,
    costUsd: 8.0,
    retailUsd: 20.0,
    costPen: 30,
    retailPen: 80,
    ingredients: '12 ingredientes orgánicos: Hojas de Caqui, Cardo Santo, Malva, Malvavisco, Cardo Bendito, Papaya, Mirra, Manzanilla, Jengibre, Arándano, Chaga Siberiano y Ganoderma Reishi.',
    summary: 'Infusión detox insignia. Desinflama, limpia toxinas y apoya el control de peso natural sin efecto rebote.'
  },
  {
    id: 'tedivina-pack-6s',
    sku: 'VD-TEA-06',
    name: 'Té Divina® — Paquete 6 Sobres (6 Semanas)',
    category: 'infusiones',
    badge: 'Top Rotación Perú',
    format: '6 sobres sellados (tratamiento completo)',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 75.0,
    costPen: 170,
    retailPen: 300,
    ingredients: 'Fórmula original TeDivina® con Ganoderma Lucidum (Reishi) y Chaga Siberiano.',
    summary: 'Presentación estándar de 40 PV. Mayor volumen de cierre en campañas de Meta Ads y TikTok.'
  },
  {
    id: 'black-tea-divina',
    sku: 'VD-TEA-BLK',
    name: 'Black Tea Divina®',
    category: 'infusiones',
    badge: 'Infusión Gourmet',
    format: 'Caja 20 sobres',
    pv: 40,
    costUsd: 26.0,
    retailUsd: 40.0,
    costPen: 100,
    retailPen: 155,
    ingredients: 'Té negro orgánico premium enriquecido con extracto de hongo Reishi.',
    summary: 'Infusión energizante suave rica en polifenoles y adaptógenos.'
  },
  {
    id: 'factor-divina',
    sku: 'VD-INF-FAC',
    name: 'Factor Divina®',
    category: 'infusiones',
    badge: 'Bebida Funcional',
    format: 'Envase polvo nutricional',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 75.0,
    costPen: 170,
    retailPen: 285,
    ingredients: 'Mezcla concentrada de frutas, vegetales, fitonutrientes y extracto de Reishi.',
    summary: 'Bebida diaria de soporte antioxidante y defensas inmunológicas.'
  },
  {
    id: 'orange-genius',
    sku: 'VD-INF-ORG',
    name: 'Orange Genius®',
    category: 'infusiones',
    badge: 'Energía & Foco',
    format: 'Caja sobres solubles',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 75.0,
    costPen: 170,
    retailPen: 285,
    ingredients: 'Complejo antioxidante cítrico, nootrópicos naturales y adaptógenos.',
    summary: 'Bebida funcional para claridad mental, concentración y vitalidad diaria.'
  },

  // 2. CAFÉ DIVINA
  {
    id: 'cafe-sculpt-black',
    sku: 'VD-CAF-SB',
    name: 'Café Divina® Sculpt Black',
    category: 'cafe',
    badge: 'Oxida Grasa',
    format: 'Caja 30 sobres (1 mes)',
    pv: 40,
    costUsd: 32.0,
    retailUsd: 45.0,
    costPen: 125,
    retailPen: 260,
    ingredients: 'Café Arábica premium, Reishi orgánico y Garcinia Cambogia.',
    summary: 'Café funcional termogénico diseñado para control de peso, definición y energía sostenida.'
  },
  {
    id: 'cafe-sculpt-latte',
    sku: 'VD-CAF-SL',
    name: 'Café Divina® Sculpt Latte',
    category: 'cafe',
    badge: 'Control Apetito',
    format: 'Caja 20 sobres',
    pv: 40,
    costUsd: 32.0,
    retailUsd: 45.0,
    costPen: 125,
    retailPen: 260,
    ingredients: 'Café Arábica cremoso, Reishi orgánico y Garcinia Cambogia.',
    summary: 'Versión latte suave de la línea Sculpt para saciedad y control de peso.'
  },
  {
    id: 'cafe-sculpt-tongkat',
    sku: 'VD-CAF-ST',
    name: 'Café Divina® Sculpt Tongkat Ali',
    category: 'cafe',
    badge: 'Vitalidad',
    format: 'Caja 20 sobres',
    pv: 40,
    costUsd: 35.0,
    retailUsd: 48.0,
    costPen: 135,
    retailPen: 270,
    ingredients: 'Café Arábica, extracto de Tongkat Ali, Garcinia Cambogia y Reishi.',
    summary: 'Fórmula funcional de soporte energético, rendimiento físico y bienestar.'
  },
  {
    id: 'cafe-divina-black',
    sku: 'VD-CAF-BLK',
    name: 'Café Divina® Black Clásico',
    category: 'cafe',
    badge: 'Gourmet Reishi',
    format: 'Caja 30 sobres',
    pv: 40,
    costUsd: 25.0,
    retailUsd: 38.0,
    costPen: 95,
    retailPen: 150,
    ingredients: '100% Café Arábica gourmet infusionado con Reishi certificado orgánico.',
    summary: 'Café negro clásico sin acidez agresiva, enriquecido con antioxidantes.'
  },
  {
    id: 'cafe-divina-latte-mocha',
    sku: 'VD-CAF-GOU',
    name: 'Café Divina® Latte / Mocha / Cappuccino / Hazelnut',
    category: 'cafe',
    badge: 'Línea Gourmet',
    format: 'Caja 20 sobres (por sabor)',
    pv: 40,
    costUsd: 27.0,
    retailUsd: 40.0,
    costPen: 105,
    retailPen: 165,
    ingredients: 'Café Arábica gourmet, crema no láctea y Ganoderma Reishi orgánico.',
    summary: 'Variedades gourmet instantáneas listas para consumo diario y reconsumo recurrente.'
  },
  {
    id: 'cafe-latte-dorado',
    sku: 'VD-CAF-GLD',
    name: 'Café Divina® Latte Dorado',
    category: 'cafe',
    badge: 'Cúrcuma + Reishi',
    format: 'Caja 20 sobres',
    pv: 40,
    costUsd: 28.0,
    retailUsd: 42.0,
    costPen: 110,
    retailPen: 175,
    ingredients: 'Cúrcuma dorada, especias botánicas y extracto orgánico de Reishi.',
    summary: 'Infusión cálida antiinflamatoria con perfil aromático especiado.'
  },
  {
    id: 'hot-chocolate-divina',
    sku: 'VD-CAF-CHC',
    name: 'Hot Chocolate Divina®',
    category: 'cafe',
    badge: 'Familiar',
    format: 'Caja 15 sobres',
    pv: 40,
    costUsd: 25.0,
    retailUsd: 38.0,
    costPen: 95,
    retailPen: 150,
    ingredients: 'Cacao gourmet de alta calidad infusionado con Reishi orgánico.',
    summary: 'Bebida de chocolate caliente apta para toda la familia con soporte adaptógeno.'
  },

  // 3. SUPLEMENTOS & HONGOS ADAPTÓGENOS
  {
    id: 'atom-capsules',
    sku: 'VD-SUP-ATM',
    name: 'Atom® Capsules',
    category: 'suplementos',
    badge: 'Control de Peso',
    format: 'Frasco 30 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 84.99,
    costPen: 170,
    retailPen: 310,
    ingredients: 'Complejo termogénico botánico y extractos energéticos naturales.',
    summary: 'Cápsulas de alta energía y apoyo metabólico para programas de definición.'
  },
  {
    id: 'life-capsules',
    sku: 'VD-SUP-LIF',
    name: 'Life® Capsules',
    category: 'suplementos',
    badge: 'Metabolismo',
    format: 'Frasco 30 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Mezcla herbal metabólica con adaptógenos y vitaminas.',
    summary: 'Apoyo diario al metabolismo activo y control del apetito.'
  },
  {
    id: 'ignite-enzymes',
    sku: 'VD-SUP-IGN',
    name: 'Ignite® (Enzimas Digestivas)',
    category: 'suplementos',
    badge: 'Digestión',
    format: 'Frasco 90 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Complejo multi-enzimático digestivo de origen vegetal.',
    summary: 'Mejora la asimilación de nutrientes y reduce la pesadez post-comida.'
  },
  {
    id: 'cheat-capsules',
    sku: 'VD-SUP-CHT',
    name: 'Cheat® (Control Calórico)',
    category: 'suplementos',
    badge: 'Bloqueador',
    format: 'Frasco 60 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Fibras funcionales y extractos inhibidores de absorción de carbohidratos.',
    summary: 'Aliado para comidas altas en carbohidratos sin romper el plan nutricional.'
  },
  {
    id: 'chaga-siberian',
    sku: 'VD-SUP-CHG',
    name: 'Siberian Chaga®',
    category: 'suplementos',
    badge: 'Hongo Adaptógeno',
    format: 'Frasco 90 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: '100% extracto puro de hongo Chaga Siberiano (Inonotus obliquus).',
    summary: 'Potente concentrado antioxidante para sistema inmunológico y vitalidad celular.'
  },
  {
    id: 'cordyceps-cs4',
    sku: 'VD-SUP-CRD',
    name: 'Cordyceps (Cordy CS-4®)',
    category: 'suplementos',
    badge: 'Rendimiento',
    format: 'Frasco 90 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Extracto estandarizado de hongo Cordyceps CS-4.',
    summary: 'Incrementa resistencia física, oxigenación y recuperación deportiva.'
  },
  {
    id: 'nad-plus',
    sku: 'VD-SUP-NAD',
    name: 'NAD+ Cellular Support',
    category: 'suplementos',
    badge: 'Longevidad',
    format: 'Frasco 60 cápsulas',
    pv: 40,
    costUsd: 50.0,
    retailUsd: 84.99,
    costPen: 190,
    retailPen: 315,
    ingredients: 'Precursores NAD+ y cofactores de energía mitocondrial.',
    summary: 'Soporte avanzado al metabolismo celular y envejecimiento saludable.'
  },
  {
    id: 'flora-women',
    sku: 'VD-SUP-FLR',
    name: 'Flora® Daily Wellness',
    category: 'suplementos',
    badge: 'Salud Femenina',
    format: 'Envase polvo diario',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Extracto de arándano rojo, prebióticos y postbióticos.',
    summary: 'Fórmula diaria para equilibrio de microbiota y bienestar femenino.'
  },
  {
    id: 'time-capsules',
    sku: 'VD-SUP-TIM',
    name: 'Time® Wellness Blend',
    category: 'suplementos',
    badge: 'Anti-Edad',
    format: 'Frasco 60 cápsulas',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 79.99,
    costPen: 170,
    retailPen: 295,
    ingredients: 'Mezcla botánica de fitonutrientes y soporte antioxidante.',
    summary: 'Bienestar integral orientado a vitalidad diaria y protección oxidativa.'
  },

  // 4. NUTRICIÓN & KITS
  {
    id: 'vida-lean-shake',
    sku: 'VD-NUT-LEN',
    name: 'Vida Lean® Protein Shake',
    category: 'nutricion',
    badge: 'Proteína + Reishi',
    format: 'Bolsa / Bote (Whey o Plant-Based)',
    pv: 40,
    costUsd: 50.0,
    retailUsd: 85.0,
    costPen: 190,
    retailPen: 315,
    ingredients: 'Proteína de alta biodisponibilidad, fibra, vitaminas y Reishi orgánico.',
    summary: 'Batido sustituto de comida o post-entrenamiento para masa magra y saciedad.'
  },
  {
    id: 'hcg-weight-kit',
    sku: 'VD-KIT-HCG',
    name: 'HCG Weight Loss Kit',
    category: 'nutricion',
    badge: 'Programa Integral',
    format: 'Kit completo multi-producto',
    pv: 160,
    costUsd: 185.0,
    retailUsd: 339.0,
    costPen: 700,
    retailPen: 1280,
    ingredients: 'Protocolo combinado de gotas, detox TeDivina y soporte metabólico.',
    summary: 'Programa high-ticket estructurado para transformación acelerada de peso.'
  },

  // 5. BELLEZA & PIEL
  {
    id: 'liquid-gold-23k',
    sku: 'VD-BEL-GLD',
    name: 'Liquid Gold® 23K',
    category: 'belleza',
    badge: 'Lujo 23K',
    format: 'Frasco gotero con oro 23k',
    pv: 40,
    costUsd: 45.0,
    retailUsd: 84.99,
    costPen: 170,
    retailPen: 310,
    ingredients: 'Aceites orgánicos prensados en frío con láminas de oro puro de 23 quilates.',
    summary: 'Elixir hidratante y luminoso para rostro, piel y cabello.'
  },
  {
    id: 'radien-skincare',
    sku: 'VD-BEL-RAD',
    name: 'Radien® Skin Care',
    category: 'belleza',
    badge: 'Cuidado Facial',
    format: 'Fórmula clínica botánica',
    pv: 40,
    costUsd: 55.0,
    retailUsd: 95.0,
    costPen: 210,
    retailPen: 355,
    ingredients: 'Activos dermatológicos hidratantes y extractos botánicos suavizantes.',
    summary: 'Línea facial diseñada para hidratar, unificar textura y devolver luminosidad.'
  }
];

export const VIDA_DIVINA_STARTER_KITS = [
  {
    id: 'kit-basic',
    name: 'Paquete Básico (Basic Starter)',
    priceUsd: 135,
    pricePen: 540,
    pv: 120,
    inventoryNote: '18 sobres de Té Divina®',
    projectedRetailPen: 1440,
    projectedProfitPen: 900,
    sponsorFastStartUsd: 60
  },
  {
    id: 'kit-popular',
    name: 'Paquete Plus (Popular Starter)',
    priceUsd: 340,
    pricePen: 1290,
    pv: 300,
    inventoryNote: '48 sobres de Té Divina® (aprox.)',
    projectedRetailPen: 3840,
    projectedProfitPen: 2550,
    sponsorFastStartUsd: 150
  },
  {
    id: 'kit-premium',
    name: 'Paquete Empresarial (Premium)',
    priceUsd: 680,
    pricePen: 2580,
    pv: 600,
    inventoryNote: '96 sobres de Té Divina® (aprox.)',
    projectedRetailPen: 7680,
    projectedProfitPen: 5100,
    sponsorFastStartUsd: 300
  },
  {
    id: 'kit-supreme',
    name: 'Paquete Empresario Global (Supreme)',
    priceUsd: 1360,
    pricePen: 5150,
    pv: 1200,
    inventoryNote: '192 sobres / stock mayorista',
    projectedRetailPen: 15360,
    projectedProfitPen: 10210,
    sponsorFastStartUsd: 600
  }
];

export const VIDA_DIVINA_RANKS = [
  { rank: 'Afiliado Activo', qv: 120, binaryPct: '5% – 10%', fastTrackPct: '50%', checkMatch: '—', note: 'Activación mensual mínima (3 packs de 40 PV)' },
  { rank: 'Aprendiz', qv: 300, binaryPct: '10%', fastTrackPct: '50%', checkMatch: '—', note: 'Primer escalón de liderazgo' },
  { rank: 'Supervisor', qv: 600, binaryPct: '10%', fastTrackPct: '50%', checkMatch: '—', note: '15 productos equivalentes de 40 PV' },
  { rank: 'Bronce', qv: 1200, binaryPct: '10%', fastTrackPct: '50%', checkMatch: '—', note: '30 productos equivalentes de 40 PV' },
  { rank: 'Plata (Silver)', qv: 5000, binaryPct: '11% – 16%', fastTrackPct: '50%', checkMatch: '50% Gen 1', note: 'Desbloquea Cheque Igualador (125 productos de 40 PV)' },
  { rank: 'Oro (Gold)', qv: 10000, binaryPct: '12% – 17%', fastTrackPct: '50%', checkMatch: '50% + Gen 2', note: '250 productos de 40 PV · Rango de liderazgo en eventos' },
  { rank: 'Oro Rosa', qv: 15000, binaryPct: '12%', fastTrackPct: '50%', checkMatch: 'Multi-Gen', note: 'Escalón intermedio de expansión binaria' },
  { rank: 'Platino (Platinum)', qv: 20000, binaryPct: '13%', fastTrackPct: '55%', checkMatch: 'Multi-Gen', note: 'Incremento de Bono Inicio Rápido a 55%' },
  { rank: 'Jade', qv: 30000, binaryPct: '13%', fastTrackPct: '55%', checkMatch: 'Multi-Gen', note: 'Consolidación regional' },
  { rank: 'Zafiro (Sapphire)', qv: 40000, binaryPct: '14%', fastTrackPct: '60%', checkMatch: 'Multi-Gen', note: 'Inicio Rápido escala a 60%' },
  { rank: 'Perla (Pearl)', qv: 50000, binaryPct: '14%', fastTrackPct: '60%', checkMatch: 'Multi-Gen', note: '1,250 productos mensuales en línea de pago' },
  { rank: 'Rubí (Ruby)', qv: 60000, binaryPct: '15%', fastTrackPct: '62%', checkMatch: 'Multi-Gen', note: 'Inicio Rápido escala a 62%' },
  { rank: 'Esmeralda (Emerald)', qv: 80000, binaryPct: '16%', fastTrackPct: '64%', checkMatch: 'Multi-Gen', note: 'Liderazgo ejecutivo previo a Diamante' },
  { rank: 'Diamante (Diamond)', qv: 100000, binaryPct: '17% – 22%', fastTrackPct: '66%', checkMatch: 'Hasta 7 Gen', note: 'Nivel ejecutivo top ($100k QV mensual)' },
  { rank: 'Doble Diamante', qv: 250000, binaryPct: '18%+', fastTrackPct: '68% – 70%', checkMatch: 'Hasta 7 Gen', note: 'Rango más alto activo en Perú (250k QV)' }
];

export const VIDA_DIVINA_WHATSAPP_TEMPLATES = [
  {
    id: 'tpl-detox-inbound',
    title: 'Respuesta Rápida · Lead Pauta Té Divina (Meta / TikTok)',
    channel: 'Inbound Ads',
    trigger: 'Hola, quiero info del Té Divina',
    body: '¡Hola {{nombre}}! Qué gusto saludarte. El Té Divina® es una infusión 100% orgánica con 12 hierbas y hongo Reishi que desinflama y limpia el organismo de forma natural. Tenemos el sobre de 1 semana en S/ 80 y el paquete completo de 6 semanas en S/ 300 (el más pedido). ¿Buscas empezar con 1 semana para probar o ir directo por el tratamiento de 6 semanas?'
  },
  {
    id: 'tpl-sculpt-coffee',
    title: 'Respuesta Rápida · Café Sculpt Black (Control de Peso)',
    channel: 'Inbound Ads / Retargeting',
    trigger: 'Info del café para quemar grasa',
    body: '¡Hola {{nombre}}! Café Divina® Sculpt Black combina café Arábica gourmet con Reishi orgánico y Garcinia Cambogia para apoyar la oxidación de grasa sin efecto rebote. La caja rinde para 1 mes completo (30 sobres, S/ 260). ¿Te gustaría combinarlo con el detox de Té Divina o empezar solo con el café?'
  },
  {
    id: 'tpl-retargeting-warm',
    title: 'Campaña Retargeting · Leads Tibios sin Compra',
    channel: 'Broadcast Personalizado',
    trigger: 'Seguimiento 48–72h',
    body: 'Hola {{nombre}}, te escribo para comentarte que esta semana estamos cerrando envíos del paquete de Té Divina® (6 semanas · S/ 300) con guía de consumo personalizada incluida. ¿Te separo un paquete para esta entrega?'
  },
  {
    id: 'tpl-distributor-code',
    title: 'Afiliación & Código Distribuidor (Plan 50-50-50)',
    channel: 'Emprendedores / Clientes Recurrentes',
    trigger: 'Quiero vender / emprender con Vida Divina',
    body: '¡Excelente decisión, {{nombre}}! Con el Paquete Básico de S/ 540 ($135 USD) activas tu código de distribuidor, tu tienda virtual global (vidadivina.com) y recibes 18 sobres de Té Divina® valorizados en S/ 1,440 al público (S/ 900 de utilidad líquida desde tu primera ronda), además del Plan 50-50-50. ¿Coordinamos 10 minutos para mostrarte cómo arrancarlo?'
  }
];
