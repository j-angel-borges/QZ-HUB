/**
 * REPERTORIO - Catálogo Magazine & Presentación de Oferta ZentryOS
 * SSOT Oficial de Productos, Planes de Implementación, Beneficios y Economía de Referencias
 */

import {
  CATALOG_CATEGORIES,
  PRODUCTS_CATALOG,
  getAllCatalogProducts,
  getProductsByCategory,
  getProductBySku,
  getProductsByFamilyCode
} from './products-catalog.js';

import {
  getActiveFicha,
  setActiveFicha,
  loadFichaRecommendations,
  saveFichaRecommendationsLocal,
  syncFichaToCrmTabs,
  saveLeadToCrmProspecc
} from './zentry-prospecc-service.js';

export const REPERTORIO_DATA = {
  exchangeRate: 3.40, // 1 USD = 3.40 PEN

  // Catálogo de Productos Físicos Oficial
  products: {
    st: {
      code: 'st',
      name: 'Smart Tab',
      shortName: 'Smart Tab',
      tagline: 'Pantalla de alta resolución calibrada para estudio, foco y creatividad.',
      priceUSD: 1300,
      pricePEN: 4420,
      image: '/assets/repertorio/prod_smarttab.png',
      icon: '📱',
      badge: 'Hardware Central'
    },
    sb: {
      code: 'sb',
      name: 'Smart Band',
      shortName: 'Smart Band',
      tagline: 'Monitoreo discreto de actividad física, sueño y biorritmo infantil y juvenil.',
      priceUSD: 350,
      pricePEN: 1190,
      image: '/assets/repertorio/prod_smartband.png',
      icon: '⌚',
      badge: 'Hábito & Sueño'
    },
    sr: {
      code: 'sr',
      name: 'Smart Ring',
      shortName: 'Smart Ring',
      tagline: 'Anillo biométrico de titanio para monitoreo no intrusivo de salud y temperatura.',
      priceUSD: 450,
      pricePEN: 1530,
      image: '/assets/repertorio/prod_smartring.png',
      icon: '💍',
      badge: 'Biometría Invisible'
    },
    ss: {
      code: 'ss',
      name: 'Smart Sound',
      shortName: 'Smart Sound',
      tagline: 'Audio espacial multiroom sin pantalla para rutinas matutinas, estudio y meditación.',
      priceUSD: 650,
      pricePEN: 2210,
      image: '/assets/repertorio/prod_smartsound.png',
      icon: '🔊',
      badge: 'Acústica & Foco'
    },
    sw: {
      code: 'sw',
      name: 'Smart Watch',
      shortName: 'Smart Watch',
      tagline: 'Reloj inteligente de pulso con enlace prioritario y notificaciones parentales seguras.',
      priceUSD: 650,
      pricePEN: 2210,
      image: '/assets/repertorio/prod_smartwatch.png',
      icon: '🧭',
      badge: 'Conectividad Directa'
    },
    sp: {
      code: 'sp',
      name: 'Smart Phone',
      shortName: 'Smart Phone',
      tagline: 'Terminal móvil con núcleo ZentryOS blindado contra algoritmos adictivos.',
      priceUSD: 1200,
      pricePEN: 4080,
      image: '/assets/repertorio/prod_smartphone.png',
      icon: '📲',
      badge: 'Ecosistema Total'
    }
  },

  // Planes de Implementación de Software en dispositivos propios del usuario
  implementations: {
    individual: {
      id: 'individual',
      name: 'Implementación Individual',
      target: '1 Hijo (2 dispositivos asignados)',
      devicesIncluded: 2,
      usersIncluded: 1,
      dashboardViews: '2 vistas (Padre y Madre)',
      dashboardDevices: 'Celular, tablet, PC o laptop',
      priceUSD: 1145,
      pricePEN: 3893,
      description: 'Despliegue e instalación de ZentryOS en 2 dispositivos del hijo (ej. tablet y teléfono/laptop) más Parental Dashboard multidispositivo para ambos padres.'
    },
    dual: {
      id: 'dual',
      name: 'Implementación Dual',
      target: '2 Hijos (4 dispositivos asignados)',
      devicesIncluded: 4,
      usersIncluded: 2,
      dashboardViews: '2 vistas (Padre y Madre)',
      dashboardDevices: 'Celular, tablet, PC o laptop',
      priceUSD: 1690, // Estrategia escalonada con 30% desc. en el 2do hijo
      pricePEN: 5740,
      discountNote: 'Ahorro del 30% en el segundo hijo ya aplicado',
      description: 'Despliegue para 2 hijos con hasta 4 dispositivos en total, calibrando rutinas y perfiles pedagógicos independientes con Parental Dashboard consolidado.'
    },
    custom: {
      id: 'custom',
      name: 'Hijo Adicional (Custom)',
      target: 'A partir del 3er hijo',
      devicesPerUser: 2,
      priceUSDPerChild: 500,
      pricePENPerChild: 1700,
      description: 'Agrega un hijo adicional con 2 dispositivos implementados y sincronizados al Parental Dashboard familiar.'
    }
  },

  // Beneficios y Regalos Incluidos con la Implementación
  benefits: [
    {
      id: 'ai_classes',
      title: '3 Clases de Inteligencia Artificial para Padres',
      tag: 'Formación Parental',
      valuePEN: 385,
      valueUSD: 113.24,
      description: 'Sesiones personalizadas 1 a 1 para dominar IA, automatización y supervisión parental ética.',
      icon: '🧠'
    },
    {
      id: 'studio_credits',
      title: '100 Créditos de Generación Studio',
      tag: 'Lanzamiento 15 Nov',
      valuePEN: 200,
      valueUSD: 58.82,
      description: 'Creación asistida de microapps educativas, imágenes y contenido multimedia para los hijos.',
      icon: '✨'
    },
    {
      id: 'zentry_experience',
      title: 'Pase Familiar "Zentry Experience"',
      tag: 'Evento Presencial / Virtual',
      valuePEN: 200,
      valueUSD: 58.82,
      description: 'Jornada inmersiva para padres e hijos con mentores en vivo y dinámicas lúdicas de enfoque.',
      conversionNote: 'Convertible automáticamente en 100 créditos adicionales si no asistes al evento.',
      icon: '🎟️'
    }
  ],

  // Dinámica de Economía de Créditos y Programa de Referencias (Citas Concretadas)
  referralsProgram: [
    {
      citas: 7,
      credits: 500,
      rewardCode: 'sb',
      rewardName: 'Smart Band',
      rewardIcon: '⌚',
      commercialValuePEN: 1190,
      commercialValueUSD: 350
    },
    {
      citas: 10,
      credits: 650,
      rewardCode: 'sr',
      rewardName: 'Smart Ring',
      rewardIcon: '💍',
      commercialValuePEN: 1530,
      commercialValueUSD: 450
    },
    {
      citas: 20,
      credits: 1000,
      rewardCode: 'ss_or_sw',
      rewardName: 'Smart Sound Ó Smart Watch',
      rewardIcon: '🔊 / 🧭',
      commercialValuePEN: 2210,
      commercialValueUSD: 650
    },
    {
      citas: 30,
      credits: 2000,
      rewardCode: 'sp',
      rewardName: 'Smart Phone',
      rewardIcon: '📲',
      commercialValuePEN: 4080,
      commercialValueUSD: 1200
    }
  ],

  // Arquetipos de Familias
  families: {
    nuclear_1h: {
      id: 'nuclear_1h',
      name: 'Familia Nuclear',
      fullName: 'Familia Nuclear Unigénita',
      scriptTitle: 'Unigénita',
      cardDescription: 'Las familias nuclear unigénita suelen estar conformadas por un solo hijo y dos padres.',
      devicesMinText: 'Desde 2 dispositivos',
      dashboardText: 'Parental Dashboard (2 vistas)',
      membersLabel: '2 Padres + 1 Hijo',
      membersSubtitle: '2 Padres • 1 Hijo',
      badge: 'Estructura Nuclear',
      description: 'Enfocada en proteger y potenciar al único hijo en el hogar, con sincronización total entre ambos padres.',
      defaultImpl: 'individual',
      childrenCount: 1,
      parentsCount: 2,
      grandparentsCount: 0,
      totalMembers: 3,
      familyPhotoImg: '/assets/repertorio/family_nuclear_1h.png',
      coverImg: '/assets/repertorio/portada_nuclear_1h.png',
      lifestyleImg: '/assets/repertorio/lifestyle_lounge.png',
      story: 'El hijo centraliza la atención formativa del hogar. Sus dos dispositivos de uso cotidiano se integran de forma simbiótica, mientras que papá y mamá monitorean hábitos desde sus teléfonos y computadoras.'
    },
    nuclear_2h: {
      id: 'nuclear_2h',
      name: 'Familia Nuclear',
      fullName: 'Familia Nuclear Dual',
      scriptTitle: 'Dual',
      cardDescription: 'Las familias nuclear dual suelen estar conformadas por dos hijos y dos padres.',
      devicesMinText: 'Desde 4 dispositivos',
      dashboardText: 'Parental Dashboard (2 vistas)',
      membersLabel: '2 Padres + 2 Hijos',
      membersSubtitle: '2 Padres • 2 Hijos',
      badge: 'Hermanos & Rutinas',
      description: 'Equilibrio de pantallas entre hermanos con límites y cronogramas pedagógicos personalizados para cada uno.',
      defaultImpl: 'dual',
      childrenCount: 2,
      parentsCount: 2,
      grandparentsCount: 0,
      totalMembers: 4,
      familyPhotoImg: '/assets/repertorio/family_nuclear_2h.png',
      coverImg: '/assets/repertorio/portada_nuclear_2h.png',
      lifestyleImg: '/assets/repertorio/lifestyle_lounge.png',
      story: 'Dos hijos representan mundos cognitivos diferentes. Cada uno dispone de su tablet y wearable calibrados individualmente, evitando disputas y garantizando que el tiempo de ocio no canibalice el estudio.'
    },
    extensa_1h: {
      id: 'extensa_1h',
      name: 'Familia Extensa',
      fullName: 'Familia Extensa Estándar',
      scriptTitle: 'Estándar',
      cardDescription: 'Las familias extensa estándar suelen estar conformadas por un hijo, dos padres y abuelos.',
      devicesMinText: 'Desde 2 dispositivos',
      dashboardText: 'Parental Dashboard (2 vistas)',
      membersLabel: '2 Padres + 1 Hijo + 3 Abuelos',
      membersSubtitle: '2 Padres • 1 Hijo • 3 Abuelos',
      badge: 'Multigeneracional',
      description: 'Cuidado integral que une el desarrollo pedagógico del niño con el monitoreo de bienestar y salud de los abuelos.',
      defaultImpl: 'individual',
      childrenCount: 1,
      parentsCount: 2,
      grandparentsCount: 3,
      totalMembers: 6,
      familyPhotoImg: '/assets/repertorio/family_extensa_1h.png',
      coverImg: '/assets/repertorio/portada_extensa_1h.png',
      lifestyleImg: '/assets/repertorio/lifestyle_lounge.png',
      story: 'La coexistencia de tres generaciones en el hogar exige armonía acústica y cuidado médico silencioso. Los anillos y pulseras inteligentes velan por el descanso de los abuelos y la concentración del menor.'
    },
    extensa_2h: {
      id: 'extensa_2h',
      name: 'Familia Extensa',
      fullName: 'Familia Extensa Ampliada',
      scriptTitle: 'Ampliada',
      cardDescription: 'Las familias extensa ampliada suelen estar conformadas por dos hijos, dos padres y tres abuelos.',
      devicesMinText: 'Desde 4 dispositivos',
      dashboardText: 'Parental Dashboard (2 vistas)',
      membersLabel: '2 Padres + 2 Hijos + 3 Abuelos',
      membersSubtitle: '2 Padres • 2 Hijos • 3 Abuelos',
      badge: 'Dinastía Integral',
      description: 'Máxima cobertura tecnológica y biométrica para una casa viva y activa con múltiples generaciones.',
      defaultImpl: 'dual',
      childrenCount: 2,
      parentsCount: 2,
      grandparentsCount: 3,
      totalMembers: 7,
      familyPhotoImg: '/assets/repertorio/family_extensa_2h.png',
      coverImg: '/assets/repertorio/portada_extensa_2h.png',
      lifestyleImg: '/assets/repertorio/lifestyle_lounge.png',
      story: 'El hogar en su máxima expresión. Múltiples zonas acústicas, monitoreo biométrico preventivo para los adultos mayores y un ecosistema pedagógico robusto para ambos hermanos.'
    }
  },

  // Matriz de Sets por Familia (Exacta de la imagen de sets)
  setsMatrix: {
    nuclear_1h: {
      essential: {
        id: 'essential',
        name: 'Essential Set',
        tierName: 'Esencial',
        tagline: 'El umbral de autonomía y protección digital para el hijo.',
        items: [{ code: 'sb', qty: 1 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 1 }],
        image: '/assets/repertorio/set_nuclear_1h_essential.png',
        highlight: '1 Tab + 1 Band + 1 Ring',
        experience: 'El hijo cuenta con su Smart Tab para estudio activo y su Smart Band para el biorritmo del sueño. Se añade un Smart Ring para uno de los padres o monitoreo biométrico fino.'
      },
      omni: {
        id: 'omni',
        name: 'OMNI Set',
        tierName: 'Omnipresente',
        tagline: 'Sincronización biométrica para padre, madre e hijo.',
        items: [{ code: 'sb', qty: 1 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_nuclear_1h_omni.png',
        highlight: '1 Tab + 1 Band + 2 Rings',
        experience: 'Ambos padres portan el Smart Ring para supervisar salud y estrés en tiempo real, mientras el hijo mantiene su entorno de estudio y monitoreo activo.'
      },
      integral: {
        id: 'integral',
        name: 'Integral Set',
        tierName: 'Integral',
        tagline: 'Ambiente acústico sin pantallas y foco auditivo compartido.',
        inheritedFrom: 'omni',
        addedItems: [{ code: 'ss', qty: 1 }],
        items: [{ code: 'sb', qty: 1 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 1 }],
        image: '/assets/repertorio/set_nuclear_1h_integral.png',
        highlight: 'OMNI + 1 Smart Sound',
        experience: 'La integración de Smart Sound en la sala o estudio transforma los hábitos: alarmas circadianas, música de alta fidelidad para el foco y rutinas habladas sin pantallas que distraigan.'
      },
      fullhouse: {
        id: 'fullhouse',
        name: 'Full House Set',
        tierName: 'Ecosistema Total',
        tagline: 'El estándar definitivo de interconexión familiar Zentry.',
        inheritedFrom: 'integral',
        addedItems: [{ code: 'sw', qty: 1 }, { code: 'sp', qty: 1 }],
        items: [{ code: 'sb', qty: 1 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 1 }, { code: 'sw', qty: 1 }, { code: 'sp', qty: 1 }],
        image: '/assets/repertorio/set_nuclear_1h_fullhouse.png',
        highlight: 'Integral + 1 Smart Watch + 1 Smart Phone',
        experience: 'Control absoluto dentro y fuera de casa. El teléfono seguro con ZentryOS y el Smart Watch permiten comunicación directa protegida ante cualquier estímulo adictivo exterior.'
      }
    },

    extensa_1h: {
      essential: {
        id: 'essential',
        name: 'Essential Set',
        tierName: 'Esencial',
        tagline: 'Protección infantil y cuidado biométrico para abuelos.',
        items: [{ code: 'sb', qty: 1 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_extensa_1h_essential.png',
        highlight: '1 Tab + 1 Band + 2 Rings',
        experience: 'El Smart Tab y Smart Band atienden al niño, mientras dos Smart Rings salvaguardan los signos vitales clave de los abuelos.'
      },
      omni: {
        id: 'omni',
        name: 'OMNI Set',
        tierName: 'Omnipresente',
        tagline: 'Doble pantalla y doble anillo para el hogar extendido.',
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_extensa_1h_omni.png',
        highlight: '2 Tabs + 2 Bands + 2 Rings',
        experience: 'Dos estaciones de tablet para lectura de adultos mayores y deberes escolares, con anillos y bandas repartidas entre la familia.'
      },
      integral: {
        id: 'integral',
        name: 'Integral Set',
        tierName: 'Integral',
        tagline: 'Acústica relajante para toda la casa.',
        inheritedFrom: 'omni',
        addedItems: [{ code: 'ss', qty: 1 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 1 }],
        image: null,
        highlight: 'OMNI + 1 Smart Sound',
        experience: 'Smart Sound centralizado para ambientar el living familiar con sonido sin estridencias, ideal para la convivencia intergeneracional.'
      },
      fullhouse: {
        id: 'fullhouse',
        name: 'Full House Set',
        tierName: 'Ecosistema Total',
        tagline: 'Blindaje digital absoluto para la casa grande.',
        inheritedFrom: 'integral',
        addedItems: [{ code: 'sw', qty: 1 }, { code: 'sp', qty: 1 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 1 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 1 }, { code: 'sw', qty: 1 }, { code: 'sp', qty: 1 }],
        image: '/assets/repertorio/set_extensa_1h_fullhouse.png',
        highlight: 'Integral + 1 Smart Watch + 1 Smart Phone',
        experience: 'Máxima capacidad: un Smart Phone seguro para el joven o tutor y Smart Watch con monitoreo inmediato en cualquier rincón del hogar.'
      }
    },

    nuclear_2h: {
      essential: {
        id: 'essential',
        name: 'Essential Set',
        tierName: 'Esencial',
        tagline: 'Paridad pedagógica para 2 hermanos.',
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_nuclear_2h_essential.png',
        highlight: '2 Tabs + 2 Bands + 2 Rings',
        experience: 'Cada hijo recibe su Smart Tab y su Smart Band para erradicar comparaciones y disputas, respaldados por los Smart Rings para ambos padres.'
      },
      omni: {
        id: 'omni',
        name: 'OMNI Set',
        tierName: 'Omnipresente',
        tagline: 'Doble pantalla y doble pulsera de hábitos consolidados.',
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_nuclear_2h_omni.png',
        highlight: '2 Tabs + 2 Bands + 2 Rings',
        experience: 'Configuración equilibrada para dos hijos con supervisión parental activa y dashboards segmentados por edad escolar.'
      },
      integral: {
        id: 'integral',
        name: 'Integral Set',
        tierName: 'Integral',
        tagline: 'Doble zona acústica: estudio y sala.',
        inheritedFrom: 'omni',
        addedItems: [{ code: 'ss', qty: 2 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 2 }],
        image: '/assets/repertorio/set_nuclear_2h_integral.png',
        highlight: 'OMNI + 2 Smart Sounds',
        experience: 'Dos altavoces Smart Sound para dos dormitorios o zonas de estudio independientes: cada hermano tiene su propio ecosistema de audio para concentrarse.'
      },
      fullhouse: {
        id: 'fullhouse',
        name: 'Full House Set',
        tierName: 'Ecosistema Total',
        tagline: 'Doble reloj, doble teléfono, sin dependencias.',
        inheritedFrom: 'integral',
        addedItems: [{ code: 'sw', qty: 2 }, { code: 'sp', qty: 2 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 2 }, { code: 'sw', qty: 2 }, { code: 'sp', qty: 2 }],
        image: '/assets/repertorio/set_nuclear_2h_fullhouse.png',
        highlight: 'Integral + 2 Smart Watches + 2 Smart Phones',
        experience: 'El pináculo del catálogo Zentry: ambos hijos disponen de su smartwatch de seguridad y su smartphone ZentryOS para salidas, escuela y deportes.'
      }
    },

    extensa_2h: {
      essential: {
        id: 'essential',
        name: 'Essential Set',
        tierName: 'Esencial',
        tagline: 'Equipamiento dual escolar y biométrico.',
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_extensa_2h_essential.png',
        highlight: '2 Tabs + 2 Bands + 2 Rings',
        experience: 'Herramientas equitativas para ambos hermanos en edad escolar, con anillos para el monitoreo de los adultos mayores.'
      },
      omni: {
        id: 'omni',
        name: 'OMNI Set',
        tierName: 'Omnipresente',
        tagline: 'Armonía y paridad para todo el clan.',
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }],
        image: '/assets/repertorio/set_extensa_2h_omni.png',
        highlight: '2 Tabs + 2 Bands + 2 Rings',
        experience: 'Doble terminal de trabajo con sincronización cloud instantánea hacia el Parental Dashboard.'
      },
      integral: {
        id: 'integral',
        name: 'Integral Set',
        tierName: 'Integral',
        tagline: 'Doble altavoz ambiental para la casa compartida.',
        inheritedFrom: 'omni',
        addedItems: [{ code: 'ss', qty: 2 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 2 }],
        image: '/assets/repertorio/set_extensa_2h_integral.png',
        highlight: 'OMNI + 2 Smart Sounds',
        experience: 'Dos Smart Sound estratégicamente colocados (área social y área de dormitorios) para guiar los ritmos circadianos de toda la familia.'
      },
      fullhouse: {
        id: 'fullhouse',
        name: 'Full House Set',
        tierName: 'Ecosistema Total',
        tagline: 'La cumbre de hardware Zentry para la dinastía.',
        inheritedFrom: 'integral',
        addedItems: [{ code: 'sw', qty: 2 }, { code: 'sp', qty: 2 }],
        items: [{ code: 'sb', qty: 2 }, { code: 'st', qty: 2 }, { code: 'sr', qty: 2 }, { code: 'ss', qty: 2 }, { code: 'sw', qty: 2 }, { code: 'sp', qty: 2 }],
        image: '/assets/repertorio/set_extensa_2h_fullhouse.png',
        highlight: 'Integral + 2 Smart Watches + 2 Smart Phones',
        experience: 'Ningún miembro queda desatendido. Sincronización absoluta de software y hardware con cobertura total.'
      }
    }
  }
};

/**
 * Estado reactivo del Repertorio
 */

export const repertorioState = {
  selectedFamily: 'nuclear_1h', // 'nuclear_1h', 'extensa_1h', 'nuclear_2h', 'extensa_2h'
  currency: localStorage.getItem('qz_repertorio_currency') || 'USD',
  revealedPriceBlocks: new Set(), // Comienza vacío: todos los bloques inician ocultos individualmente
  hideAmounts: false,
  currentSpread: 1, // Spread 1: Portada
  selectedSetTier: 'essential', // 'essential', 'omni', 'integral', 'fullhouse'
  additionalChildren: 0,
  includeImplementation: true,
  viewMode: 'family-picker', // Inicia en la primera pestaña: Estructura de tu Hogar

  // Estado del Personalizador de Sets a Medida (Matriz de Productos y SKUs)
  customBuilderCategory: 'all',
  customSetItems: [
    { sku: 'ZT-TAB11-BLK', qty: 1 },
    { sku: 'ZT-RING-WHT', qty: 1 },
    { sku: 'ZT-PHN-BLK', qty: 1 }
  ],
  productAngles: {}, // Mapa de sku -> 'front' | 'back'

  // Estado Sorteo y Regalos & Conexión CRM Zentry Prospecc
  sorteoActiveFicha: typeof getActiveFicha === 'function' ? getActiveFicha() : 'Familia Presentación',
  sorteoRecommendations: typeof loadFichaRecommendations === 'function' ? loadFichaRecommendations('Familia Presentación') : null,
  sorteoExpandedRow: null // Índice 1..30 de la fila desplegada
};

/**
 * Formateo numérico puro sin máscara
 */
export function formatRawMoney(usdAmount, penAmount = null, currency = repertorioState.currency) {
  if (currency === 'PEN') {
    const val = penAmount !== null ? penAmount : Math.round(usdAmount * REPERTORIO_DATA.exchangeRate);
    return `S/ ${val.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return `$${Math.round(usdAmount).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} USD`;
}

/**
 * Renderiza el monto con su botón individual pequeño y gris de revelar/ocultar (empieza oculto)
 */
export function renderPriceBadge(blockId, usdAmount, penAmount = null, extraClasses = '') {
  const isRevealed = Boolean(repertorioState.revealedPriceBlocks && repertorioState.revealedPriceBlocks.has(blockId));
  const formattedAmount = isRevealed 
    ? formatRawMoney(usdAmount, penAmount, repertorioState.currency) 
    : '••••••';

  return `
    <span class="price-toggle-badge ${extraClasses}" data-price-block-id="${blockId}" data-usd="${usdAmount}" data-pen="${penAmount !== null ? penAmount : ''}">
      <span class="price-val-display ${!isRevealed ? 'is-masked' : ''}">${formattedAmount}</span>
      <button 
        type="button" 
        class="btn-price-eye-inline ${isRevealed ? 'is-revealed' : 'is-hidden'}" 
        data-action="toggle-price-reveal" 
        data-block-id="${blockId}" 
        title="${isRevealed ? 'Ocultar monto' : 'Mostrar monto'}"
        aria-label="${isRevealed ? 'Ocultar monto' : 'Mostrar monto'}"
      >
        ${isRevealed ? `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        ` : `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
            <line x1="2" y1="2" x2="22" y2="22"></line>
          </svg>
        `}
      </button>
    </span>
  `;
}

/**
 * Helper para formatear montos según la moneda activa
 */
export function formatMoney(usdAmount, penAmount = null, currency = repertorioState.currency) {
  return formatRawMoney(usdAmount, penAmount, currency);
}

export function calculateSetTotals(familyId, setKey, additionalChildren = repertorioState.additionalChildren, includeImpl = repertorioState.includeImplementation) {
  const family = REPERTORIO_DATA.families[familyId];
  const set = REPERTORIO_DATA.setsMatrix[familyId][setKey];
  
  let hardwareUSD = 0;
  let hardwarePEN = 0;
  let totalItemsCount = 0;

  set.items.forEach(item => {
    const prod = REPERTORIO_DATA.products[item.code];
    if (prod) {
      hardwareUSD += prod.priceUSD * item.qty;
      hardwarePEN += prod.pricePEN * item.qty;
      totalItemsCount += item.qty;
    }
  });

  const implData = REPERTORIO_DATA.implementations[family.defaultImpl];
  // Los sets prearmados ya incluyen ZentryOS preinstalado sin costo adicional
  let implementationUSD = 0;
  let implementationPEN = 0;

  // Beneficios de regalo valorizados
  const benefitsValuePEN = REPERTORIO_DATA.benefits.reduce((acc, b) => acc + b.valuePEN, 0);
  const benefitsValueUSD = Math.round(benefitsValuePEN / REPERTORIO_DATA.exchangeRate);

  const totalUSD = hardwareUSD;
  const totalPEN = hardwarePEN;

  return {
    hardwareUSD,
    hardwarePEN,
    implementationUSD,
    implementationPEN,
    benefitsValueUSD,
    benefitsValuePEN,
    totalUSD,
    totalPEN,
    totalItemsCount,
    set,
    family,
    implData
  };
}

/**
 * Calcula los totales para el Set a Medida (Custom Set)
 */
export function calculateCustomSetTotals() {
  const family = REPERTORIO_DATA.families[repertorioState.selectedFamily] || REPERTORIO_DATA.families['nuclear_1h'];
  const items = repertorioState.customSetItems.map(item => {
    const product = getProductBySku(item.sku);
    return {
      sku: item.sku,
      qty: item.qty,
      product: product
    };
  }).filter(i => i.product);

  let hardwareUSD = 0;
  let hardwarePEN = 0;
  let hardwareCount = 0;
  let softwareUSD = 0;
  let softwarePEN = 0;
  let softwareCount = 0;
  let totalItemsCount = 0;

  items.forEach(item => {
    const isSoftware = item.product.category === 'implementations';
    const subUSD = item.product.priceUSD * item.qty;
    const subPEN = item.product.pricePEN * item.qty;
    if (isSoftware) {
      softwareUSD += subUSD;
      softwarePEN += subPEN;
      softwareCount += item.qty;
    } else {
      hardwareUSD += subUSD;
      hardwarePEN += subPEN;
      hardwareCount += item.qty;
    }
    totalItemsCount += item.qty;
  });

  const totalUSD = hardwareUSD + softwareUSD;
  const totalPEN = hardwarePEN + softwarePEN;

  return {
    family,
    items,
    totalItemsCount,
    hardwareCount,
    softwareCount,
    hardwareUSD,
    hardwarePEN,
    softwareUSD,
    softwarePEN,
    totalUSD,
    totalPEN
  };
}

/**
 * Renderizador Principal de la Vista Repertorio
 */
const REPERTORIO_SUBPAGES = [
  { id: 'family-picker', title: 'Repertorio de Familias' },
  { id: 'magazine', title: 'Presentación Slides' },
  { id: 'custom-builder', title: 'Sets Personalizados' },
  { id: 'sorteo-regalos', title: 'Sorteo y Regalos' }
];
let _repertorioTransitionDir = 'enter'; // 'enter' | 'next' | 'prev'
let _familyTabletPage = 0; // 0 (cards 0-1) | 1 (cards 2-3)
let _familyPageAnimDir = 'none'; // 'none' | 'next' | 'prev'

export function renderRepertorioView() {
  const workspace = document.querySelector('.workspace');
  const isScrollable = repertorioState.viewMode !== 'magazine';

  if (workspace) {
    workspace.classList.add('minimal-view');
    workspace.classList.add('full-width-view');
    workspace.classList.add('repertorio-view-active');
    
    if (isScrollable) {
      workspace.classList.add('scrollable-repertorio');
    } else {
      workspace.classList.remove('scrollable-repertorio');
    }
  }

  document.getElementById('page-title').textContent = 'Repertorio & Presentación de Oferta';
  document.getElementById('page-icon').textContent = '🎭';
  const propBlock = document.getElementById('properties-block');
  if (propBlock) propBlock.style.display = 'none';
  const wsHeader = document.querySelector('.workspace-header');
  if (wsHeader) wsHeader.style.display = 'none';
  const wsBanner = document.querySelector('.workspace-banner');
  if (wsBanner) wsBanner.style.display = 'none';

  const container = document.getElementById('workspace-content');
  if (!container) return;

  const currentIdx = Math.max(0, REPERTORIO_SUBPAGES.findIndex(p => p.id === repertorioState.viewMode));
  const currentMeta = REPERTORIO_SUBPAGES[currentIdx] || REPERTORIO_SUBPAGES[0];
  const stageAnimClass =
    _repertorioTransitionDir === 'next'
      ? 'rep-stage-next'
      : _repertorioTransitionDir === 'prev'
      ? 'rep-stage-prev'
      : 'rep-stage-enter';

  container.innerHTML = `
    <div class="repertorio-app-wrapper ${isScrollable ? 'is-scrollable' : ''}" id="repertorio-app-root">
      <!-- ÚNICA BARRA SUPERIOR FLOTANTE DE REPERTORIO -->
      ${renderTopNavBar(currentIdx)}

      <!-- CONTENIDO DE LA SUBPÁGINA -->
      <div class="repertorio-subpage-stage ${stageAnimClass}" id="repertorio-subpage-stage">
        ${repertorioState.viewMode === 'family-picker' 
          ? renderFamilySelectorScreen() 
          : (repertorioState.viewMode === 'custom-builder' 
              ? renderCustomBuilderScreen() 
              : (repertorioState.viewMode === 'sorteo-regalos'
                  ? renderSorteoRegalosScreen()
                  : renderMagazineExperience()))}
      </div>
    </div>
  `;

  _repertorioTransitionDir = 'enter';
  attachRepertorioEvents();
}

/**
 * Retorna el sufijo abreviado oficial para las slides de cada familia (FN, FE, FNx2, FEx2)
 */
function getFamilySlideSuffix(famId) {
  switch (famId) {
    case 'nuclear_1h':
      return 'FN';
    case 'extensa_1h':
      return 'FE';
    case 'nuclear_2h':
      return 'FNx2';
    case 'extensa_2h':
      return 'FEx2';
    default:
      return 'FN';
  }
}

/**
 * Barra superior de navegación y controles de presentación
 * Estructura de directorio: Recursos Comerciales / Repertorio / Slides [SUFIJO]
 */
function renderTopNavBar(currentIdx = 0) {
  const isFamilyPicker = repertorioState.viewMode === 'family-picker';
  const isCustomBuilder = repertorioState.viewMode === 'custom-builder';
  const slideSuffix = getFamilySlideSuffix(repertorioState.selectedFamily);
  const customCount = repertorioState.customSetItems.reduce((acc, item) => acc + item.qty, 0);

  return `
    <header class="repertorio-header-bar">
      <div class="repertorio-header-left">
        <nav class="repertorio-breadcrumbs" aria-label="Ruta de navegación">
          <!-- 1. Retroceder a Recursos Comerciales (Flecha SVG elegante) -->
          <a href="#demobook" class="crumb-back-btn" title="Volver a Recursos Comerciales" aria-label="Volver a Recursos Comerciales">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </a>
          <span class="crumb-separator">/</span>

          <!-- 2. Repertorio (Redirección a selección de familias) -->
          <button 
            type="button" 
            class="crumb-nav-btn ${isFamilyPicker ? 'crumb-active-pill' : 'crumb-nav-link'}" 
            id="crumb-nav-repertorio" 
            title="Selector de Familias y Repertorio"
          >
            Repertorio
          </button>
          <span class="crumb-separator">/</span>

          ${isCustomBuilder ? `
            <span class="crumb-active-pill">
              Sets Personalizados
            </span>
            <span class="crumb-separator">/</span>
          ` : ''}

          <!-- 3. Sorteo y Regalos -->
          <button 
            type="button" 
            class="crumb-nav-btn ${repertorioState.viewMode === 'sorteo-regalos' ? 'crumb-active-pill' : 'crumb-nav-link'}" 
            id="crumb-link-sorteo" 
            title="Programa de Recomendaciones, Sorteo y Beneficios"
          >
            <span>Sorteo y Regalos</span>
            ${repertorioState.viewMode === 'sorteo-regalos' ? '<span class="crumb-arrow-down" style="font-size: 10px; margin-left: 2px;">▾</span>' : ''}
          </button>
        </nav>

        <!-- Segmented Mode Switcher: Sets Prearmados vs Armar Set a Medida -->
        <div class="repertorio-mode-tabs" role="tablist">
          <button 
            type="button" 
            class="mode-tab-pill ${!isCustomBuilder ? 'active' : ''}" 
            id="tab-mode-magazine"
            title="Ver Sets Oficiales y Catálogo Magazine"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            <span>Sets Prearmados</span>
          </button>
          <button 
            type="button" 
            class="mode-tab-pill ${isCustomBuilder ? 'active' : ''}" 
            id="tab-mode-custom"
            title="Personalizar Sets con Matriz de SKUs e Imágenes"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            <span>Sets Personalizados</span>
            ${customCount > 0 ? `<span class="custom-badge-pill">${customCount}</span>` : ''}
          </button>
        </div>
      </div>

      <div class="repertorio-header-controls">
        <!-- Switch de Moneda USD / PEN -->
        <div class="currency-toggle-group" title="Tipo de cambio oficial: 1 USD = 3.40 PEN">
          <button type="button" class="currency-btn ${repertorioState.currency === 'USD' ? 'active' : ''}" data-currency="USD">
            USD ($)
          </button>
          <button type="button" class="currency-btn ${repertorioState.currency === 'PEN' ? 'active' : ''}" data-currency="PEN">
            PEN (S/)
          </button>
        </div>
      </div>
    </header>
  `;
}

/**
 * Retorna el icono SVG vectorial para cada estructura familiar (Zero Emojis)
 */
function getFamilyIconSvg(famId) {
  switch (famId) {
    case 'nuclear_1h':
      // Icono Usuarios / Núcleo Familiar
      return `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      `;
    case 'extensa_1h':
      // Icono Hogar Multigeneracional
      return `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      `;
    case 'nuclear_2h':
      // Icono Múltiples Usuarios / Hermanos
      return `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 21a8 8 0 0 0-16 0"></path>
          <circle cx="10" cy="8" r="5"></circle>
          <path d="M22 20c0-3.37-2-6.5-5-7.5"></path>
          <circle cx="19" cy="8" r="3"></circle>
        </svg>
      `;
    case 'extensa_2h':
      // Icono Corona / Gran Dinastía Integral
      return `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"></path>
        </svg>
      `;
    default:
      return `
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
        </svg>
      `;
  }
}

/**
 * Pantalla 1: Selector Visual de Estructura Familiar (Onboarding)
 */
function renderFamilySelectorScreen() {
  const familiesArr = Object.values(REPERTORIO_DATA.families);
  const totalPages = Math.max(1, Math.ceil(familiesArr.length / 2));
  if (_familyTabletPage >= totalPages) _familyTabletPage = 0;
  const startIdx = _familyTabletPage * 2;
  const endIdx = startIdx + 2;
  const gridAnimClass =
    _familyPageAnimDir === 'next'
      ? 'rep-stage-next'
      : _familyPageAnimDir === 'prev'
      ? 'rep-stage-prev'
      : '';

  return `
    <div class="repertorio-family-screen animate-fade-in">
      <div class="family-screen-hero">
        <h1 class="hero-headline">Estructura de tu Hogar</h1>
        <div class="family-tablet-pagination-dots" aria-label="Página actual">
          ${Array.from({ length: totalPages }).map((_, pIdx) => `
            <button type="button" class="family-page-dot ${pIdx === _familyTabletPage ? 'active' : ''}" data-family-page="${pIdx}" aria-label="Página ${pIdx + 1}"></button>
          `).join('')}
        </div>
      </div>

      <div class="family-tablet-stage-wrap">
        <button type="button" class="family-side-arrow-btn family-side-arrow-left" id="btn-family-page-prev" title="Ver anteriores 2 opciones" aria-label="Anterior" ${_familyTabletPage === 0 ? 'disabled' : ''}>‹</button>

        <div class="family-cards-grid ${gridAnimClass}">
        ${familiesArr.map((fam, idx) => {
          const totals = calculateSetTotals(fam.id, 'essential');
          const isVisibleOnTablet = idx >= startIdx && idx < endIdx;

          return `
            <div class="family-select-card ${isVisibleOnTablet ? 'tablet-page-active' : 'tablet-page-hidden'}" data-family-id="${fam.id}" role="button" tabindex="0" aria-label="Abrir catálogo editorial de ${fam.name}">
              <div class="family-card-header">
                <div class="family-card-icon-badge">
                  ${getFamilyIconSvg(fam.id)}
                </div>
                <h3 class="family-card-name">${fam.name}</h3>
              </div>

              <!-- Descripción breve que inicia con el nombre completo de la familia -->
              <p class="family-card-brief-desc">${fam.cardDescription || fam.description}</p>

              <!-- Una sola línea separada con especificaciones mínimas -->
              <div class="family-card-specs-single-row">
                <span class="spec-single-cell spec-devices">${fam.devicesMinText || (fam.childrenCount === 1 ? 'Desde 2 dispositivos' : 'Desde 4 dispositivos')}</span>
                <span class="spec-single-divider"></span>
                <span class="spec-single-cell spec-dashboard">${fam.dashboardText || 'Parental Dashboard (2 vistas)'}</span>
              </div>

              <!-- Placeholder / Fotografía Familiar de la cantidad de integrantes -->
              <div class="family-card-photo-box" title="Retrato Familiar: ${fam.name} (${fam.totalMembers} Integrantes)">
                <img 
                  src="${fam.familyPhotoImg}?v=20261029" 
                  alt="Retrato Familiar ${fam.name} (${fam.totalMembers} Integrantes)" 
                  class="family-card-photo-img" 
                  loading="lazy"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
                />
                <div class="family-card-photo-placeholder-frame" style="display: none;">
                  <div class="placeholder-cam-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                      <circle cx="8.5" cy="8.5" r="1.5"></circle>
                      <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                  </div>
                  <span class="placeholder-label">Retrato Familiar</span>
                </div>
                <!-- Tipografía Cursiva Negrita 3D Gel Iridiscente en el Centro -->
                <div class="family-3d-title-wrapper" aria-hidden="true">
                  <span class="family-3d-title-text">${fam.scriptTitle || fam.name.replace('Familia ', '')}</span>
                </div>
                <div class="family-photo-members-pill">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                  <span>${fam.totalMembers} Integrantes</span>
                </div>
              </div>

              <div class="family-card-price-row">
                <span class="price-kicker">DESDE:</span>
                <span class="price-amount">${renderPriceBadge(`fam_${fam.id}`, totals.totalUSD, totals.totalPEN)}</span>
              </div>
            </div>
          `;
        }).join('')}
        </div>

        <button type="button" class="family-side-arrow-btn family-side-arrow-right" id="btn-family-page-next" title="Ver siguientes 2 opciones" aria-label="Siguiente" ${_familyTabletPage >= totalPages - 1 ? 'disabled' : ''}>›</button>
      </div>
    </div>
  `;
}

/**
 * Pantalla 2: Experiencia Magazine / Catálogo Editorial de Lujo (Flipbook Spreads)
 */
function renderMagazineExperience() {
  const currentFam = REPERTORIO_DATA.families[repertorioState.selectedFamily];
  const activeSpread = repertorioState.currentSpread;

  return `
    <div class="repertorio-magazine-container animate-fade-in">
      
      <!-- Contenedor del Libro Magazine (Doble Página) -->
      <div class="magazine-viewport" id="magazine-viewport">
        <!-- El Spread Activo (Fijo y aislado) -->
        <div class="magazine-spread" id="magazine-active-spread">
          ${renderSpreadContent(activeSpread, currentFam)}
        </div>
      </div>

      <!-- Barra Inferior de Navegación & Thumbnails del Magazine -->
      <div class="magazine-footer-controls">
        <div class="magazine-page-counter">
          <span class="counter-label">SPREAD EDITORIAL</span>
          <span class="counter-numbers"><strong>0${activeSpread}</strong> / 05</span>
        </div>

        <div class="magazine-thumbnails-strip">
          ${[
            { num: 1, title: 'Portada', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>' },
            { num: 2, title: 'Essential Set', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>' },
            { num: 3, title: 'OMNI Set', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>' },
            { num: 4, title: 'Integral Set', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>' },
            { num: 5, title: 'Full House Set', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>' }
          ].map(thumb => `
            <button type="button" class="magazine-thumb-btn ${thumb.num === activeSpread ? 'active' : ''}" data-spread-num="${thumb.num}">
              <span class="thumb-icon">${thumb.icon}</span>
              <span class="thumb-text">${thumb.num}. ${thumb.title}</span>
            </button>
          `).join('')}
        </div>

        <div class="magazine-footer-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-quick-overview" style="display:inline-flex; align-items:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
            Mapa General
          </button>
        </div>
      </div>

    </div>
  `;
}

/**
 * Pantalla 3: Personalizador de Sets a Medida (Custom Set Builder)
 * Reducción del 85% de texto: enfoque minimalista, visual y directo
 */
function renderCustomBuilderScreen() {
  return `
    <div class="repertorio-magazine-container animate-fade-in custom-builder-magazine-container">
      
      <!-- Contenedor con borde circular / redondo idéntico al Magazine Spread -->
      <div class="magazine-viewport custom-builder-viewport">
        <div class="magazine-spread custom-builder-spread" id="custom-builder-active-spread">
          
          <!-- Columna Izquierda (50%): Catálogo Oficial de Hardware -->
          <div class="spread-page spread-page-left custom-builder-page-left">
            <div class="custom-builder-left-header">
              <div class="page-number-top">PÁG. 03 // CATÁLOGO OFICIAL DE HARDWARE</div>
              
              <div class="custom-builder-subbar">
                <span class="custom-builder-eyebrow">SELECCIONA COMPONENTES</span>
                ${repertorioState.customSetItems.length > 0 ? `
                  <button type="button" class="btn-clear-custom-inline" id="btn-clear-custom-set" title="Vaciar set actual">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    <span>Vaciar Set</span>
                  </button>
                ` : ''}
              </div>

              <!-- Filtro de Categorías de Productos (Sin selector de familias) -->
              <div class="catalog-category-tabs">
                ${CATALOG_CATEGORIES.map(cat => `
                  <button 
                    type="button" 
                    class="category-tab-btn ${repertorioState.customBuilderCategory === cat.id ? 'active' : ''}" 
                    data-cat-id="${cat.id}"
                  >
                    <span class="cat-icon">${cat.icon}</span>
                    <span class="cat-name">${cat.name}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Grid de Catálogo Scrolleable Limpio -->
            <div class="custom-builder-catalog-scroll-area">
              <div class="custom-catalog-grid" id="custom-catalog-grid-container">
                ${renderProductCatalogGrid()}
              </div>
            </div>
          </div>

          <!-- Columna Derecha (50%): Configuración y Cotizador de Set a Medida -->
          <div class="spread-page spread-page-right custom-builder-page-right">
            <div class="custom-builder-right-header">
              <div class="page-number-top">PÁG. 04 // CONFIGURACIÓN PERSONALIZADA</div>
              <h2 class="magazine-main-title" style="margin-top: 4px; margin-bottom: 2px;">SET A MEDIDA</h2>
              <p class="custom-builder-description">Ecosistema modular seleccionado específicamente para los requerimientos del hogar.</p>
            </div>

            <!-- Resumen Scrolleable Limpio -->
            <div class="custom-builder-summary-scroll-area">
              <div class="custom-summary-card" id="custom-summary-panel">
                ${renderCustomSummaryCardContent()}
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  `;
}

/**
 * Grid de productos del catálogo a medida
 */
function renderProductCatalogGrid() {
  const filteredProducts = getProductsByCategory(repertorioState.customBuilderCategory);

  if (!filteredProducts || filteredProducts.length === 0) {
    return `<div style="padding: 30px; text-align: center; color: #64748b;">No hay productos en esta categoría.</div>`;
  }

  return filteredProducts.map(prod => {
    const activeAngle = repertorioState.productAngles[prod.sku] || 'front';
    const activeImgSrc = prod.angles[activeAngle] || prod.angles.front;
    const existingItem = repertorioState.customSetItems.find(i => i.sku === prod.sku);
    const inSetQty = existingItem ? existingItem.qty : 0;
    const isInSet = inSetQty > 0;

    // Buscar variantes en la misma familia/modelo
    const familyVariants = PRODUCTS_CATALOG.filter(p => p.familyCode === prod.familyCode && p.modelName === prod.modelName);

    return `
      <div class="custom-product-card ${isInSet ? 'is-in-set' : ''}" data-card-sku="${prod.sku}">
        
        <!-- Visor de Imagen con Ángulos Compactos -->
        <div class="product-card-preview-box">
          <img 
            src="${activeImgSrc}" 
            alt="${prod.fullName}" 
            class="product-card-preview-img" 
            id="img-preview-${prod.sku}"
            loading="lazy"
            onerror="this.src='/assets/repertorio/prod_${prod.familyCode}.png'"
          />
          <div class="product-angle-overlay">
            <button 
              type="button" 
              class="angle-mini-btn ${activeAngle === 'front' ? 'active' : ''}" 
              data-angle-sku="${prod.sku}" 
              data-angle="front"
              title="Frontal"
            >
              Front
            </button>
            ${prod.angles.back ? `
              <button 
                type="button" 
                class="angle-mini-btn ${activeAngle === 'back' ? 'active' : ''}" 
                data-angle-sku="${prod.sku}" 
                data-angle="back"
                title="Trasera"
              >
                Back
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Info Limpia: Nombre, SKU, Color y Precio Directo -->
        <div class="product-card-info">
          <div class="product-card-header-row">
            <h3 class="product-card-title">${prod.shortName}</h3>
            ${familyVariants.length > 1 ? `
              <div class="product-swatches-row">
                ${familyVariants.map(v => `
                  <span 
                    class="color-dot variant-switch-dot" 
                    style="background-color: ${v.color.hex}; transform: ${v.sku === prod.sku ? 'scale(1.25)' : 'scale(0.95)'}; border: ${v.sku === prod.sku ? '2px solid #533b87' : '1px solid rgba(0,0,0,0.18)'};" 
                    data-switch-to-sku="${v.sku}"
                    title="${v.color.name}"
                  ></span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="product-card-sub-row">
            <span class="product-color-label">${prod.color.name}</span>
            <span class="product-sku-code">${prod.sku}</span>
          </div>

          <!-- Precio y Botón de Acción Directo -->
          <div class="product-card-bottom-row">
            <span class="pricing-number">${formatMoney(prod.priceUSD, prod.pricePEN)}</span>
            
            <div class="product-card-action-box">
              ${isInSet ? `
                <div class="custom-item-stepper">
                  <button type="button" class="stepper-btn danger" data-stepper-action="dec" data-sku="${prod.sku}">−</button>
                  <span class="stepper-qty">${inSetQty}</span>
                  <button type="button" class="stepper-btn" data-stepper-action="inc" data-sku="${prod.sku}">+</button>
                </div>
              ` : `
                <button type="button" class="btn-add-to-custom-mini" data-add-sku="${prod.sku}">
                  + Agregar
                </button>
              `}
            </div>
          </div>

        </div>
      </div>
    `;
  }).join('');
}

/**
 * Renderiza el contenido del panel lateral de resumen del Set Personalizado
 */
function renderCustomSummaryCardContent() {
  const customTotals = calculateCustomSetTotals();
  const isEmpty = customTotals.items.length === 0;

  return `
    <div class="custom-summary-header">
      <h3 class="custom-summary-title">Tu Set</h3>
      <span class="custom-badge-pill">${customTotals.totalItemsCount}</span>
    </div>

    <div class="custom-summary-body">
      ${isEmpty ? `
        <div class="summary-empty-state">
          <p class="summary-empty-text">Elige dispositivos para cotizar.</p>
        </div>
      ` : `
        <!-- Lista de Items en el Set -->
        <div class="summary-items-list">
          ${customTotals.items.map(item => `
            <div class="summary-item-row" data-summary-sku="${item.sku}">
              <img 
                src="${item.product.angles.front}" 
                alt="${item.product.shortName}" 
                class="summary-item-thumb"
                onerror="this.src='/assets/repertorio/prod_${item.product.familyCode}.png'"
              />
              <div class="summary-item-details">
                <div class="summary-item-name">${item.product.shortName}</div>
                <div class="summary-item-subtotal">${formatMoney(item.product.priceUSD * item.qty, item.product.pricePEN * item.qty)}</div>
              </div>
              <div class="summary-item-actions">
                <button type="button" class="summary-qty-btn" data-stepper-action="dec" data-sku="${item.sku}">−</button>
                <span class="summary-qty-num">${item.qty}</span>
                <button type="button" class="summary-qty-btn" data-stepper-action="inc" data-sku="${item.sku}">+</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}

      <!-- Cuadro de Totales Financieros -->
      <div class="summary-breakdown-box">
        <div class="summary-breakdown-line">
          <span>Hardware (${customTotals.hardwareCount}):</span>
          <strong>${renderPriceBadge("custom_hw", customTotals.hardwareUSD, customTotals.hardwarePEN)}</strong>
        </div>
        ${customTotals.softwareCount > 0 ? `
          <div class="summary-breakdown-line">
            <span>Software ZentryOS (${customTotals.softwareCount}):</span>
            <strong>${renderPriceBadge("custom_sw", customTotals.softwareUSD, customTotals.softwarePEN)}</strong>
          </div>
        ` : ''}
        <div class="summary-grand-total">
          <span class="grand-total-label">Total:</span>
          <span class="grand-total-amount">${renderPriceBadge("custom_total", customTotals.totalUSD, customTotals.totalPEN)}</span>
        </div>
      </div>
    </div>
    </div>
  `;
}

/**
 * Genera el guion formateado para WhatsApp del Set Personalizado
 */
export function copyCustomQuoteToWhatsApp(customTotals) {
  const currency = repertorioState.currency;
  const hardwareItems = customTotals.items.filter(i => i.product.category !== 'implementations');
  const softwareItems = customTotals.items.filter(i => i.product.category === 'implementations');

  const hwText = hardwareItems.length > 0 
    ? hardwareItems.map(i => `  • x${i.qty} ${i.product.fullName} [SKU: ${i.sku}] (${formatMoney(i.product.priceUSD * i.qty, i.product.pricePEN * i.qty, currency)})`).join('\n')
    : '  • Ningún dispositivo de hardware agregado';

  const swText = softwareItems.length > 0
    ? softwareItems.map(i => `  • x${i.qty} ${i.product.fullName} [SKU: ${i.sku}] (${formatMoney(i.product.priceUSD * i.qty, i.product.pricePEN * i.qty, currency)})`).join('\n')
    : (hardwareItems.length > 0 ? '  • Hardware con sistema ZentryOS pre-instalado de fábrica' : '  • Ninguna implementación seleccionada');

  const text = `*PROPUESTA DE SET PERSONALIZADO ZENTRYOS*\n` +
    `👨‍👩‍👧 *Estructura:* ${customTotals.family.name} (${customTotals.family.membersLabel})\n` +
    `📦 *Configuración:* Set a Medida (${customTotals.totalItemsCount} ítems seleccionados)\n\n` +
    `*1. Hardware Físico (${customTotals.hardwareCount} equipos):*\n${hwText}\n` +
    `  ↳ Subtotal Hardware: ${formatMoney(customTotals.hardwareUSD, customTotals.hardwarePEN, currency)}\n\n` +
    `*2. Implementación de Software & Parental Dashboard:*\n${swText}\n` +
    (customTotals.softwareCount > 0 ? `  ↳ Subtotal Software: ${formatMoney(customTotals.softwareUSD, customTotals.softwarePEN, currency)}\n\n` : '\n') +
    `💰 *INVERSIÓN TOTAL DE LA OFERTA:* ${formatMoney(customTotals.totalUSD, customTotals.totalPEN, currency)}\n\n` +
    `_Generado desde el Personalizador de Sets en QZ-Hub Operativo_`;

  navigator.clipboard.writeText(text).then(() => {
    alert('✅ Propuesta de Set Personalizado copiada al portapapeles en formato WhatsApp.');
  }).catch(() => {
    prompt('Copia el texto manualmente:', text);
  });
}

/**
 * Renderiza el contenido de cada spread (doble página)
 */
function renderSpreadContent(spreadNum, family) {
  switch (spreadNum) {
    case 1:
      return renderSpread01Cover(family);
    case 2:
      return renderSpreadSet(family, 'essential', 3, 4);
    case 3:
      return renderSpreadSet(family, 'omni', 5, 6);
    case 4:
      return renderSpreadSet(family, 'integral', 7, 8);
    case 5:
      return renderSpreadSet(family, 'fullhouse', 9, 10);
    default:
      return renderSpread01Cover(family);
  }
}

/**
 * Spread 1: Portada & Diagnóstico de Implementación (Págs 01-02)
 */
function renderSpread01Cover(family) {
  return `
    <div class="spread-page spread-page-left cover-page-left">
      <div class="editorial-image-container">
        <img src="${(family.coverImg || '/assets/portadas/portada_03_lounge_connected.png') + '?v=20261029'}" alt="Zentry Product Architecture" class="editorial-img" onerror="this.src='/assets/portadas/portada_03_lounge_connected.png'"/>
        <div class="editorial-image-overlay">
          <div class="overlay-caption">
            <span class="caption-tag">EDICIÓN EJECUTIVA</span>
            <h4>ZENTRY HABITATS</h4>
            <p>Ecosistema tecnológico y parental para el hogar moderno.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="spread-page spread-page-right cover-page-right">
      <div class="magazine-content-col">
        <div class="page-number-top">PÁG. 02 // CONFIGURACIÓN: ${family.name.toUpperCase()}</div>
        
        <h1 class="magazine-main-title">ARQUITECTURA DE ECOSISTEMA EN EL HOGAR</h1>

        <div class="family-diagnosis-box">
          <div class="diagnosis-header">
            <span class="diagnosis-icon-svg" style="color: #533b87; display: flex; align-items: center;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </span>
            <div>
              <h4 style="margin: 0; color: #0f172a; font-size: 15px;">Diagnóstico de Implementación</h4>
              <span style="font-size: 12px; color: #533b87; font-weight: 700;">${family.name}</span>
            </div>
          </div>
          <div class="diagnosis-stats-row">
            <div class="stat-item">
              <span class="stat-num">${family.childrenCount === 1 ? '1' : '2'}</span>
              <span class="stat-lbl">Usuario(s) Principal(es)</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">${family.childrenCount * 2}</span>
              <span class="stat-lbl">Dispositivos a Implementar</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">2</span>
              <span class="stat-lbl">Vistas Parental Dashboard</span>
            </div>
            <div class="stat-item">
              <span class="stat-num">100%</span>
              <span class="stat-lbl">Multidispositivo (Móvil/PC/Tab)</span>
            </div>
          </div>
        </div>

        <div class="magazine-cta-row">
          <button type="button" class="btn btn-primary btn-next-spread-action" data-target-spread="2">
            Explorar Sets de Hardware & Implementación ➔
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Spreads 2 a 5: Sets de Productos (Essential, OMNI, Integral, Full House)
 */
function renderSpreadSet(family, setKey, pageLeftNum, pageRightNum) {
  const totals = calculateSetTotals(family.id, setKey);
  const set = totals.set;
  const isSelectedTier = repertorioState.selectedSetTier === setKey;

  return `
    <div class="spread-page spread-page-left set-page-left">
      <!-- Paginación superior exacta -->
      <div class="page-number-top">PÁG. 0${pageLeftNum} // CATÁLOGO OFICIAL DE HARDWARE</div>

      <!-- Badge de Set -->
      <div class="set-badge-header">
        <span class="set-badge-tag">${set.tierName.toUpperCase()}</span>
      </div>

      <!-- Imagen Panorámica del Workspace / Setup de Hardware -->
      <div class="set-visual-showcase ${!set.image ? 'set-visual-pending' : ''}">
        ${set.image ? `
          <img src="${set.image}?v=20261028b" alt="${set.name}" class="set-main-image" />
        ` : `
          <div class="set-pending-placeholder" style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding: 28px 16px; color: #64748b; width:100%; height:100%; box-sizing:border-box;">
            <div style="font-size: 34px; margin-bottom: 8px; opacity: 0.85;">📸</div>
            <div style="font-size: 12.5px; font-weight: 700; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px;">
              Fotografía de Set en Homologación
            </div>
            <div style="font-size: 11.5px; color: #475569; max-width: 320px; margin: 0 auto 6px; line-height: 1.4;">
              Composición oficial: <strong style="color: #0f172a;">${set.highlight}</strong>
            </div>
            <div style="font-size: 10px; color: #94a3b8; font-style: italic;">
              Sin imagen asignada para evitar inconsistencias con los ${totals.totalItemsCount} dispositivos exactos.
            </div>
          </div>
        `}
      </div>

      <!-- Desglose de Componentes Físicos -->
      <div class="set-items-breakdown">
        <div class="breakdown-header-row">
          <h4 class="breakdown-title">
            <span class="bullet-dot">●</span>
            Hardware Incluido en ${set.name}
          </h4>
          <span class="breakdown-devices-count">${totals.totalItemsCount} dispositivos</span>
        </div>

        <div class="product-cards-row items-count-${set.items.length}">
          ${set.items.map(item => {
            const prod = REPERTORIO_DATA.products[item.code];
            if (!prod) return '';
            const isCompact = set.items.length > 4;
            return `
              <div class="product-item-card ${isCompact ? 'compact-item' : ''}">
                <div class="prod-card-thumb-box">
                  <img src="${prod.image}" alt="${prod.name}" class="prod-card-img" onerror="this.src='/assets/repertorio/prod_smarttab.png'"/>
                  <span class="prod-qty-badge">x${item.qty}</span>
                </div>
                <div class="prod-card-details">
                  <span class="prod-card-name">${prod.name}</span>
                  <span class="prod-card-price">${formatMoney(prod.priceUSD * item.qty, prod.pricePEN * item.qty)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

      </div>
    </div>

    <div class="spread-page spread-page-right set-page-right">
      <div class="page-number-top">PÁG. 0${pageRightNum} // PROPUESTA DE VALOR A CLIENTES</div>

      <!-- Encabezado Editorial -->
      <div class="set-header-editorial">
        <span class="set-eyebrow">SET PARA ${family.name.toUpperCase()}</span>
        <h2 class="set-title-headline">${set.name}</h2>
        <p class="set-tagline-text">${set.tagline}</p>
      </div>

      <!-- Bloque Editorial de Valor Arquitectónico -->
      <div class="set-value-card">
        <div class="value-card-badge-row">
          <span class="value-card-badge">✨ PROPUESTA DE VALOR</span>
          <span class="value-card-highlight">${set.highlight}</span>
        </div>
        <p class="value-card-experience">${set.experience}</p>
      </div>

      <!-- Desglose de Costes Directo y Elegante -->
      <div class="costs-summary-card">
        <div class="cost-summary-item">
          <span class="cost-label">Hardware Físico:</span>
          <span class="cost-value">${renderPriceBadge(`spread_${family.id}_${setKey}_hw`, totals.hardwareUSD, totals.hardwarePEN)}</span>
        </div>
      </div>

      <!-- Tarjeta Prominente de Precio Total -->
      <div class="hero-total-price-card">
        <div class="total-caption-group">
          <span class="total-label-kicker">VALOR TOTAL DE LA OFERTA</span>
        </div>
        <div class="total-price-large">
          <span class="price-big-number">${renderPriceBadge(`spread_${family.id}_${setKey}_total`, totals.totalUSD, totals.totalPEN)}</span>
        </div>
      </div>
    </div>
  `;
}


/**
 * Modal de Cotización y Cierre Comercial
 */
export function openQuoteModal(forceCustom = false) {
  const isCustom = forceCustom || repertorioState.viewMode === 'custom-builder';
  
  if (isCustom) {
    const customTotals = calculateCustomSetTotals();
    const family = customTotals.family;

    let modal = document.getElementById('repertorio-quote-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'repertorio-quote-modal';
      modal.className = 'modal-backdrop animate-fade-in';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-dialog-content quote-modal-card glass-panel animate-scale-up">
        <div class="quote-modal-header">
          <div>
            <span class="badge-pill">PROPUESTA COMERCIAL PERSONALIZADA</span>
            <h2 style="font-family: var(--font-family-title); font-size: 20px; color: #0f172a; margin: 4px 0 0 0;">
              Set a la Medida — ${family.name}
            </h2>
            <small style="color: #64748b;">${family.membersLabel} • ${customTotals.totalItemsCount} Dispositivos Físicos</small>
          </div>
          <button type="button" class="btn-close-modal" id="btn-close-quote-modal">✕</button>
        </div>

        <div class="quote-modal-body">
          
          <!-- Desglose de Hardware Configurado -->
          <div class="quote-section">
            <h4 class="quote-section-title">1. Dispositivos Físicos Seleccionados</h4>
            <div class="quote-items-grid">
              ${customTotals.items.map(item => `
                <div class="quote-item-chip">
                  <span class="item-chip-qty">x${item.qty}</span>
                  <span class="item-chip-name">${item.product.shortName}</span>
                  <span class="item-chip-subtotal">${formatMoney(item.product.priceUSD * item.qty, item.product.pricePEN * item.qty)}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Desglose de Software & Implementación -->
          <div class="quote-section">
            <h4 class="quote-section-title">2. Implementación de Software & Parental Dashboard</h4>
            <div class="quote-impl-card">
              <div class="impl-title-row">
                <strong>${customTotals.includeImplementation ? customTotals.implData.name : 'Implementación ZentryOS'}</strong>
                <span class="impl-price">${customTotals.includeImplementation ? formatMoney(customTotals.implementationUSD, customTotals.implementationPEN) : '$0 USD'}</span>
              </div>
              <p style="font-size: 12px; color: #475569; margin: 4px 0;">
                ${customTotals.includeImplementation 
                  ? customTotals.implData.description 
                  : 'Cotización en modalidad solo adquisición de hardware físico sin implementación de software ni Parental Dashboard.'}
              </p>
              ${customTotals.includeImplementation ? `
                <div class="impl-tags-row">
                  <span class="spec-tag">${customTotals.implData.devicesIncluded} dispositivos implementados</span>
                  <span class="spec-tag">${customTotals.implData.dashboardViews}</span>
                  <span class="spec-tag">Celular, Tablet, PC y Laptop</span>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Totalización -->
          <div class="quote-summary-box">
            <div class="summary-line">
              <span>Subtotal Hardware Físico:</span>
              <span>${formatMoney(customTotals.hardwareUSD, customTotals.hardwarePEN)}</span>
            </div>
            <div class="summary-line">
              <span>Software ZentryOS:</span>
              <span>${formatMoney(customTotals.softwareUSD, customTotals.softwarePEN)}</span>
            </div>
            <div class="summary-total-final">
              <div>
                <strong style="font-size: 16px; color: #0f172a;">INVERSIÓN TOTAL DE LA OFERTA</strong>
                <small style="display: block; color: #64748b; font-size: 11px;">Tipo de cambio referencial: 1 USD = S/ 3.40</small>
              </div>
              <div style="text-align: right;">
                <span class="quote-big-price">${formatMoney(customTotals.totalUSD, customTotals.totalPEN)}</span>
              </div>
            </div>
          </div>

        </div>

        <div class="quote-modal-footer">
          <button type="button" class="btn btn-secondary" id="btn-copy-quote-whatsapp" style="display:inline-flex; align-items:center; gap:6px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            Copiar Formato WhatsApp
          </button>
          <button type="button" class="btn btn-primary" id="btn-confirm-quote-action" style="display:inline-flex; align-items:center; gap:6px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Agendar Cita de Implementación
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-close-quote-modal')?.addEventListener('click', () => {
      modal.remove();
    });

    document.getElementById('btn-copy-quote-whatsapp')?.addEventListener('click', () => {
      copyCustomQuoteToWhatsApp(customTotals);
    });

    document.getElementById('btn-confirm-quote-action')?.addEventListener('click', () => {
      modal.remove();
      window.location.hash = '#gestion-comercial';
    });
    return;
  }

  const currentFam = REPERTORIO_DATA.families[repertorioState.selectedFamily];
  const setKey = repertorioState.selectedSetTier;
  const totals = calculateSetTotals(currentFam.id, setKey);
  const set = totals.set;

  let modal = document.getElementById('repertorio-quote-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'repertorio-quote-modal';
    modal.className = 'modal-backdrop animate-fade-in';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-dialog-content quote-modal-card glass-panel animate-scale-up">
      <div class="quote-modal-header">
        <div>
          <span class="badge-pill">PROPUESTA COMERCIAL PERSONALIZADA</span>
          <h2 style="font-family: var(--font-family-title); font-size: 20px; color: #0f172a; margin: 4px 0 0 0;">
            ${set.name} — ${currentFam.name}
          </h2>
          <small style="color: #64748b;">${currentFam.membersLabel} • ${totals.totalItemsCount} Equipos Físicos</small>
        </div>
        <button type="button" class="btn-close-modal" id="btn-close-quote-modal">✕</button>
      </div>

      <div class="quote-modal-body">
        
        <!-- Desglose de Hardware -->
        <div class="quote-section">
          <h4 class="quote-section-title">1. Dispositivos Físicos Incluidos</h4>
          <div class="quote-items-grid">
            ${set.items.map(item => {
              const prod = REPERTORIO_DATA.products[item.code];
              return `
                <div class="quote-item-chip">
                  <span class="item-chip-qty">x${item.qty}</span>
                  <span class="item-chip-name">${prod.name}</span>
                  <span class="item-chip-subtotal">${formatMoney(prod.priceUSD * item.qty, prod.pricePEN * item.qty)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Desglose de Software & Implementación -->
        <div class="quote-section">
          <h4 class="quote-section-title">2. Implementación de Software & Parental Dashboard</h4>
          <div class="quote-impl-card">
            <div class="impl-title-row">
              <strong>${totals.implData.name}</strong>
              <span class="impl-price">${formatMoney(totals.implementationUSD, totals.implementationPEN)}</span>
            </div>
            <p style="font-size: 12px; color: #475569; margin: 4px 0;">
              ${totals.implData.description}
            </p>
            <div class="impl-tags-row">
              <span class="spec-tag">${totals.implData.devicesIncluded} dispositivos implementados</span>
              <span class="spec-tag">${totals.implData.dashboardViews}</span>
              <span class="spec-tag">Celular, Tablet, PC y Laptop</span>
            </div>
          </div>
        </div>

        <!-- Totalización -->
        <div class="quote-summary-box">
          <div class="summary-line">
            <span>Subtotal Hardware Físico:</span>
            <span>${formatMoney(totals.hardwareUSD, totals.hardwarePEN)}</span>
          </div>
          <div class="summary-line">
            <span>Implementación ZentryOS:</span>
            <span>${formatMoney(totals.implementationUSD, totals.implementationPEN)}</span>
          </div>
          <div class="summary-total-final">
            <div>
              <strong style="font-size: 16px; color: #0f172a;">INVERSIÓN TOTAL DE LA OFERTA</strong>
              <small style="display: block; color: #64748b; font-size: 11px;">Tipo de cambio referencial: 1 USD = S/ 3.40</small>
            </div>
            <div style="text-align: right;">
              <span class="quote-big-price">${formatMoney(totals.totalUSD, totals.totalPEN)}</span>
            </div>
          </div>
        </div>

      </div>

      <div class="quote-modal-footer">
        <button type="button" class="btn btn-secondary" id="btn-copy-quote-whatsapp" style="display:inline-flex; align-items:center; gap:6px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
          Copiar Formato WhatsApp
        </button>
        <button type="button" class="btn btn-primary" id="btn-confirm-quote-action" style="display:inline-flex; align-items:center; gap:6px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          Agendar Cita de Implementación
        </button>
      </div>
    </div>
  `;

  document.getElementById('btn-close-quote-modal')?.addEventListener('click', () => {
    modal.remove();
  });

  document.getElementById('btn-copy-quote-whatsapp')?.addEventListener('click', () => {
    copyQuoteToWhatsApp(totals);
  });

  document.getElementById('btn-confirm-quote-action')?.addEventListener('click', () => {
    modal.remove();
    window.location.hash = '#gestion-comercial';
  });
}

/**
 * Genera el guion formateado para copiar al portapapeles
 */
function copyQuoteToWhatsApp(totals) {
  const currency = repertorioState.currency;
  const itemsText = totals.set.items.map(i => `  • x${i.qty} ${REPERTORIO_DATA.products[i.code]?.name}`).join('\n');
  
  const text = `*PROPUESTA OFICIAL ZENTRYOS*\n` +
    `👨‍👩‍👧 *Familia:* ${totals.family.name} (${totals.family.membersLabel})\n` +
    `📦 *Set Seleccionado:* ${totals.set.name}\n\n` +
    `*1. Hardware Incluido (${totals.totalItemsCount} equipos):*\n${itemsText}\n\n` +
    `*2. Implementación de Software:*\n` +
    `  • ${totals.implData.name} (${totals.implData.devicesIncluded} dispositivos)\n` +
    `  • Parental Dashboard Multidispositivo (2 vistas: Padre y Madre en celular, tablet y PC)\n\n` +
    `💰 *Inversión Total:* ${formatMoney(totals.totalUSD, totals.totalPEN, currency)}\n` +
    `*(Hardware completo + Despliegue de software ZentryOS)*\n\n` +
    `_Generado desde QZ-Hub Operativo_`;

  navigator.clipboard.writeText(text).then(() => {
    alert('✅ Propuesta copiada al portapapeles en formato WhatsApp.');
  }).catch(() => {
    prompt('Copia el texto manualmente:', text);
  });
}

/**
 * Vinculación de Eventos Interactivas
 */

/**
 * PANTALLA: SORTEO Y REGALOS / PROGRAMA DE RECOMENDACIONES & ADDONS
 * Vinculación directa con Zentry Prospecc CRM (zentryos)
 */

/**
 * Sanitiza texto contra XSS en templates HTML
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Función que asegura que siempre existan exactamente 30 filas
 */
function getEnsureSorteoRecommendations() {
  const currentFicha = repertorioState.sorteoActiveFicha || 'Familia Presentación';
  if (!repertorioState.sorteoRecommendations || !Array.isArray(repertorioState.sorteoRecommendations) || repertorioState.sorteoRecommendations.length !== 30) {
    if (typeof loadFichaRecommendations === 'function') {
      repertorioState.sorteoRecommendations = loadFichaRecommendations(currentFicha);
    }
  }
  if (!repertorioState.sorteoRecommendations || repertorioState.sorteoRecommendations.length !== 30) {
    const arr = [];
    for (let i = 1; i <= 30; i++) {
      arr.push({
        index: i,
        id: `rec_${currentFicha}_${i}`,
        nombreCompleto: '',
        celular: '',
        distrito: '',
        observaciones: '',
        completed: false
      });
    }
    repertorioState.sorteoRecommendations = arr;
  }
  return repertorioState.sorteoRecommendations;
}

/**
 * PANTALLA VISUAL: SORTEO, RECOMENDACIONES & ADDONS (Keynote / Pitch Deck Support)
 * Sin retailas de texto • Diagramas, SVGs, Palabras Clave y Tabla de 30 Filas
 */
function renderSorteoRegalosScreen() {
  const ficha = repertorioState.sorteoActiveFicha || 'Familia Presentación';
  const recs = getEnsureSorteoRecommendations();
  const completedCount = recs.filter(r => r.completed).length;
  const expandedIdx = repertorioState.sorteoExpandedRow;
  const currency = repertorioState.currency;

  return `
    <div class="sorteo-screen-wrapper">
      
      <!-- 1. BARRA SUPERIOR: FICHA CRM & METRICA DE TICKETS -->
      <div class="sorteo-cockpit-bar">
        <div class="cockpit-left">
          <div class="crm-chip">
            <span class="status-dot-pulse"></span>
            <strong>Zentry Prospecc CRM</strong>
            <span class="chip-divider">|</span>
            <span class="chip-sub">Hoja Sincronizada</span>
          </div>

          <div class="ficha-input-container">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            <input 
              type="text" 
              id="input-sorteo-ficha" 
              class="ficha-quick-input" 
              value="${escapeHtml(ficha)}" 
              placeholder="Nombre de la Ficha / Familia"
            />
            <button type="button" class="btn-save-ficha-pill" id="btn-sync-ficha-crm" title="Guardar hoja en CRM">
              <span>Guardar</span>
            </button>
          </div>
        </div>

        <div class="cockpit-right">
          <!-- Contador Visual de Tickets -->
          <div class="ticket-meter-card">
            <div class="meter-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"></path>
                <path d="M13 5v2"></path><path d="M13 17v2"></path><path d="M13 11v2"></path>
              </svg>
            </div>
            <div class="meter-data">
              <div class="meter-val"><strong>${completedCount}</strong> <span class="meter-total">/ 30</span></div>
              <div class="meter-label">Tickets para el Sorteo</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. TABLA EJECUTIVA DE 30 FILAS (Acordeón Exclusivo de Rebote) -->
      <section class="sorteo-table-module">
        <div class="table-module-header">
          <div class="table-module-titles">
            <h2 class="module-title">Ficha de Recomendaciones (30 Registros)</h2>
            <div class="module-chips-row">
              <span class="micro-badge">1 Registro = 1 Ticket Sorteo</span>
              <span class="micro-badge">Clic en fila para desplegar</span>
              <span class="micro-badge-success">${completedCount} Completados</span>
            </div>
          </div>
        </div>

        <!-- Tabla Estructurada de 30 Filas -->
        <div class="sorteo-table-wrapper">
          <div class="table-grid-header">
            <div class="th-col col-idx">#</div>
            <div class="th-col col-name">Nombre Completo</div>
            <div class="th-col col-phone">Celular</div>
            <div class="th-col col-dist">Distrito</div>
            <div class="th-col col-ticket">Ticket</div>
            <div class="th-col col-action">Acción</div>
          </div>

          <div class="table-grid-body">
            ${recs.map(row => {
              const isExpanded = expandedIdx === row.index;
              const isDone = row.completed;
              const rowNum = row.index < 10 ? `0${row.index}` : `${row.index}`;

              return `
                <div 
                  class="table-row-item ${isExpanded ? 'is-expanded' : ''} ${isDone ? 'is-done' : ''}" 
                  id="sorteo-row-${row.index}" 
                  data-row-index="${row.index}"
                >
                  <!-- Barra Resumen de la Fila -->
                  <div class="row-summary-bar" data-action="toggle-row" data-row-index="${row.index}">
                    <div class="td-col col-idx">
                      <span class="row-num-pill">#${rowNum}</span>
                    </div>

                    <div class="td-col col-name">
                      ${isDone ? `<strong class="td-name-text">${escapeHtml(row.nombreCompleto)}</strong>` : `<span class="td-empty-text">Sin registrar</span>`}
                    </div>

                    <div class="td-col col-phone">
                      ${isDone ? `<span class="td-phone-text">${escapeHtml(row.celular)}</span>` : `<span class="td-dash">—</span>`}
                    </div>

                    <div class="td-col col-dist">
                      ${isDone ? `<span class="td-dist-text">${escapeHtml(row.distrito || 'No especificado')}</span>` : `<span class="td-dash">—</span>`}
                    </div>

                    <div class="td-col col-ticket">
                      ${isDone ? `
                        <span class="coupon-badge" title="1 Ticket Confirmado">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2">
                            <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"></path>
                            <path d="M13 5v2"></path><path d="M13 17v2"></path>
                          </svg>
                          <span class="coupon-x1">x1</span>
                        </span>
                      ` : `<span class="coupon-placeholder">x0</span>`}
                    </div>

                    <div class="td-col col-action">
                      <button type="button" class="btn-table-pencil" data-action="toggle-row" data-row-index="${row.index}" title="Editar registro">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <!-- Formulario Desplegable con Rebote -->
                  ${isExpanded ? `
                    <div class="row-form-collapse" id="accordion-body-${row.index}">
                      <div class="form-inputs-layout">
                        <div class="input-cell">
                          <label>Nombre Completo *</label>
                          <input 
                            type="text" 
                            id="input-name-${row.index}" 
                            class="table-field-input" 
                            placeholder="Ej. Rodrigo Santillán" 
                            value="${escapeHtml(row.nombreCompleto)}"
                            autocomplete="off"
                          />
                        </div>

                        <div class="input-cell">
                          <label>Número de Celular *</label>
                          <input 
                            type="tel" 
                            id="input-phone-${row.index}" 
                            class="table-field-input" 
                            placeholder="Ej. 994 881 223" 
                            value="${escapeHtml(row.celular)}"
                            autocomplete="off"
                          />
                        </div>

                        <div class="input-cell">
                          <label>Distrito</label>
                          <input 
                            type="text" 
                            id="input-dist-${row.index}" 
                            class="table-field-input" 
                            placeholder="Ej. Surco, Miraflores..." 
                            value="${escapeHtml(row.distrito)}"
                            autocomplete="off"
                          />
                        </div>

                        <div class="input-cell input-cell-full">
                          <label>Observaciones (Hijos, colegio, perfil)</label>
                          <input 
                            type="text" 
                            id="input-obs-${row.index}" 
                            class="table-field-input" 
                            placeholder="Ej. 2 hijos en primaria, amigos del colegio de Lucas" 
                            value="${escapeHtml(row.observaciones)}"
                            autocomplete="off"
                          />
                        </div>
                      </div>

                      <div class="form-actions-layout">
                        <button type="button" class="btn-save-ticket" data-action="save-row" data-row-index="${row.index}">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                          <span>Guardar (+1 Ticket)</span>
                        </button>
                        <button type="button" class="btn-close-row" data-action="cancel-row" data-row-index="${row.index}">
                          Cerrar
                        </button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- 3. DIAGRAMA VISUAL: CÓMO FUNCIONA EL PROGRAMA (Soporte de Explicación) -->
      <section class="sorteo-diagram-module">
        <div class="section-title-bar">
          <span class="section-num-tag">01</span>
          <div>
            <h3 class="section-heading">Mecánica del Programa de Recomendaciones</h3>
            <span class="section-sub-tag">Dinámica de 3 Pasos</span>
          </div>
        </div>

        <!-- Diagrama de Flujo Visual -->
        <div class="flow-diagram-container">
          <div class="flow-step-node">
            <div class="node-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            </div>
            <div class="node-body">
              <div class="node-badge">PASO 1</div>
              <h4 class="node-title">Familia Anfitriona</h4>
              <div class="node-keys">
                <span class="key-pill">Presentación en Casa</span>
                <span class="key-pill">Enfoque Integral</span>
              </div>
            </div>
          </div>

          <div class="flow-arrow-node">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>

          <div class="flow-step-node">
            <div class="node-circle">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            </div>
            <div class="node-body">
              <div class="node-badge">PASO 2</div>
              <h4 class="node-title">Familias Afines</h4>
              <div class="node-keys">
                <span class="key-pill">Padres con Hijos</span>
                <span class="key-pill">Salud Mental & Pantallas</span>
              </div>
            </div>
          </div>

          <div class="flow-arrow-node">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </div>

          <div class="flow-step-node node-highlight">
            <div class="node-circle circle-gold">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
            <div class="node-body">
              <div class="node-badge badge-gold">PASO 3</div>
              <h4 class="node-title">1 Contacto = 1 Ticket</h4>
              <div class="node-keys">
                <span class="key-pill">Sorteo 15 Dic</span>
                <span class="key-pill">Hardware Oficial</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 4 Viñetas Geométricas "¿A quién recomendar?" -->
        <div class="whoto-matrix-grid">
          <div class="matrix-card">
            <div class="matrix-icon-wrap icon-blue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
            </div>
            <div class="matrix-content">
              <h5 class="matrix-title">Amigos del Colegio</h5>
              <div class="matrix-keywords">
                <span>Padres de aula</span> • <span>Comité escolar</span> • <span>Grupo de tareas</span>
              </div>
            </div>
          </div>

          <div class="matrix-card">
            <div class="matrix-icon-wrap icon-pink">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            </div>
            <div class="matrix-content">
              <h5 class="matrix-title">Familiares Cercanos</h5>
              <div class="matrix-keywords">
                <span>Hermanos</span> • <span>Primos</span> • <span>Tíos con hijos</span>
              </div>
            </div>
          </div>

          <div class="matrix-card">
            <div class="matrix-icon-wrap icon-green">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
            </div>
            <div class="matrix-content">
              <h5 class="matrix-title">Amigos del Trabajo</h5>
              <div class="matrix-keywords">
                <span>Colegas de oficina</span> • <span>Socios</span> • <span>Padres profesionales</span>
              </div>
            </div>
          </div>

          <div class="matrix-card">
            <div class="matrix-icon-wrap icon-amber">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
            </div>
            <div class="matrix-content">
              <h5 class="matrix-title">Comunidad & Club</h5>
              <div class="matrix-keywords">
                <span>Vecinos condominio</span> • <span>Academias</span> • <span>Talleres deportivos</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. DIAGRAMA VISUAL: EL GRAN SORTEO (15 Dic 2026) -->
      <section class="sorteo-prizes-module">
        <div class="section-title-bar">
          <span class="section-num-tag">02</span>
          <div>
            <h3 class="section-heading">Gran Sorteo Anual: 15 de Diciembre de 2026</h3>
            <span class="section-sub-tag">Evento Virtual en Vivo • Grabación Permanente • 3 Premios de Hardware</span>
          </div>
        </div>

        <div class="prizes-trio-grid">
          <!-- Premio 1 -->
          <div class="prize-spotlight-card">
            <div class="spotlight-badge">Premio 01</div>
            <div class="spotlight-img-box">
              <img src="/assets/repertorio/prod_smartband.png" alt="Smart Band" class="spotlight-img" onerror="this.style.display='none'">
            </div>
            <h4 class="spotlight-title">Smart Band</h4>
            <div class="spotlight-chips">
              <span class="tag-chip">Biorritmo Infantil</span>
              <span class="tag-chip">Monitoreo Sueño</span>
            </div>
            <div class="spotlight-price">${formatMoney(350, 1190, currency)}</div>
          </div>

          <!-- Premio 2 -->
          <div class="prize-spotlight-card featured-gold">
            <div class="spotlight-badge badge-gold">Premio 02</div>
            <div class="spotlight-img-box">
              <img src="/assets/repertorio/prod_smartring.png" alt="Smart Ring" class="spotlight-img" onerror="this.style.display='none'">
            </div>
            <h4 class="spotlight-title">Smart Ring</h4>
            <div class="spotlight-chips">
              <span class="tag-chip">Titanio Invisible</span>
              <span class="tag-chip">Salud 24/7</span>
            </div>
            <div class="spotlight-price">${formatMoney(450, 1530, currency)}</div>
          </div>

          <!-- Premio 3 -->
          <div class="prize-spotlight-card">
            <div class="spotlight-badge">Premio 03</div>
            <div class="spotlight-img-box">
              <img src="/assets/repertorio/prod_smarttab.png" alt="Smart Tab" class="spotlight-img" onerror="this.style.display='none'">
            </div>
            <h4 class="spotlight-title">Smart Tab</h4>
            <div class="spotlight-chips">
              <span class="tag-chip">Pantalla ZentryOS</span>
              <span class="tag-chip">Estudio & Foco</span>
            </div>
            <div class="spotlight-price">${formatMoney(1300, 4420, currency)}</div>
          </div>
        </div>
      </section>

      <!-- 5. TIMELINE VISUAL: REGALO POR COMPRA HOY (5 Clases de IA) -->
      <section class="sorteo-gift-timeline-module">
        <div class="section-title-bar">
          <span class="section-num-tag">03</span>
          <div>
            <h3 class="section-heading">Regalo Exclusivo por Decisión de Compra Hoy</h3>
            <span class="section-sub-tag">5 Clases Magistrales de IA (Padres e Hijos) • Diciembre a Marzo</span>
          </div>
        </div>

        <div class="horizontal-timeline-roadmap">
          <!-- Hito 1: Diciembre -->
          <div class="roadmap-milestone">
            <div class="milestone-dot">
              <span>1</span>
            </div>
            <div class="milestone-card">
              <span class="milestone-time">20 Dic</span>
              <div class="milestone-badge">1 Clase</div>
              <h5 class="milestone-title">Fundamentos e IA en Familia</h5>
              <div class="milestone-tags">
                <span class="tag-chip">Reglas del Hogar</span>
                <span class="tag-chip">Prompts Seguros</span>
              </div>
            </div>
          </div>

          <div class="roadmap-connector"></div>

          <!-- Hito 2: Enero -->
          <div class="roadmap-milestone">
            <div class="milestone-dot">
              <span>2</span>
            </div>
            <div class="milestone-card">
              <span class="milestone-time">Enero 2027</span>
              <div class="milestone-badge">2 Clases</div>
              <h5 class="milestone-title">Tutor Socrático & Estudio</h5>
              <div class="milestone-tags">
                <span class="tag-chip">Técnicas de Estudio</span>
                <span class="tag-chip">Creación Asistida</span>
              </div>
            </div>
          </div>

          <div class="roadmap-connector"></div>

          <!-- Hito 3: Febrero -->
          <div class="roadmap-milestone">
            <div class="milestone-dot">
              <span>3</span>
            </div>
            <div class="milestone-card">
              <span class="milestone-time">Febrero 2027</span>
              <div class="milestone-badge">2 Clases</div>
              <h5 class="milestone-title">Proyectos & Seguridad</h5>
              <div class="milestone-tags">
                <span class="tag-chip">Automatización</span>
                <span class="tag-chip">Pensamiento Crítico</span>
              </div>
            </div>
          </div>
        </div>

        <div class="roadmap-summary-strip">
          <div class="strip-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> 100% Virtuales en Vivo</div>
          <div class="strip-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Grabación Vitalicia</div>
          <div class="strip-item"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Padres + Hijos</div>
        </div>
      </section>

      <!-- 6. ADDONS: PRODUCTOS EXPERIMENTALES (Visual Key Cards) -->
      <section class="sorteo-addons-module">
        <div class="section-title-bar">
          <span class="section-num-tag">04</span>
          <div>
            <h3 class="section-heading">Addons</h3>
            <span class="section-sub-tag">Módulos de Expansión para el Ecosistema Zentry</span>
          </div>
        </div>

        <div class="addons-visual-grid">
          <!-- Addon 1: Z-TV -->
          <div class="addon-visual-card">
            <div class="addon-card-top">
              <div class="addon-icon-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect><polyline points="17 2 12 7 7 2"></polyline></svg>
              </div>
              <div>
                <span class="addon-meta-tag">Televisión & Sala</span>
                <h4 class="addon-title-bold">Z-TV</h4>
              </div>
              <div class="addon-price-badge">${formatMoney(1145, 3893, currency)}</div>
            </div>

            <div class="addon-keyword-cloud">
              <span class="cloud-pill">YouTube Sin Anuncios</span>
              <span class="cloud-pill">Streaming Protegido</span>
              <span class="cloud-pill">Voz Parental</span>
              <span class="cloud-pill">Audio Espacial</span>
            </div>

            <button type="button" class="btn-addon-toggle-sheet" data-addon-id="ztv">
              <span>Detalles técnicos</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>

            <div class="addon-sheet-detail" id="addon-detail-ztv" style="display: none;">
              <ul class="mini-bullets">
                <li>Instalación en Android TV o Smart TV compatible</li>
                <li>Zero distracciones ni anuncios invasivos</li>
                <li>Mismo valor de implementación Zentry</li>
              </ul>
            </div>
          </div>

          <!-- Addon 2: AI Club -->
          <div class="addon-visual-card">
            <div class="addon-card-top">
              <div class="addon-icon-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
              </div>
              <div>
                <span class="addon-meta-tag">Jóvenes 15+ & Universitarios</span>
                <h4 class="addon-title-bold">AI Club (Z-Campus)</h4>
              </div>
              <div class="addon-price-badge badge-exclusive">Verano 2027</div>
            </div>

            <div class="addon-keyword-cloud">
              <span class="cloud-pill">10 Clases Intensivas</span>
              <span class="cloud-pill">Créditos de Cómputo IA</span>
              <span class="cloud-pill">Proyectos Avanzados</span>
              <span class="cloud-pill">Mentoría 1 a 1</span>
            </div>

            <button type="button" class="btn-addon-toggle-sheet" data-addon-id="aiclub">
              <span>Detalles del programa</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>

            <div class="addon-sheet-detail" id="addon-detail-aiclub" style="display: none;">
              <ul class="mini-bullets">
                <li>Para hijos mayores de 15 años y universitarios</li>
                <li>10 clases de verano con herramientas de vanguardia</li>
                <li>Bolsa de créditos y APIs oficiales de IA</li>
              </ul>
            </div>
          </div>

          <!-- Addon 3: Z-Bot -->
          <div class="addon-visual-card">
            <div class="addon-card-top">
              <div class="addon-icon-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"></rect><circle cx="12" cy="5" r="2"></circle><path d="M12 7v4"></path></svg>
              </div>
              <div>
                <span class="addon-meta-tag">Asistencia Ejecutiva</span>
                <h4 class="addon-title-bold">Z-Bot</h4>
              </div>
              <div class="addon-price-badge badge-bot">Tipo Grok</div>
            </div>

            <div class="addon-keyword-cloud">
              <span class="cloud-pill">Agente Autónomo</span>
              <span class="cloud-pill">Gestión de Horarios</span>
              <span class="cloud-pill">Supervisión Hábitos</span>
              <span class="cloud-pill">Soporte Parental 24/7</span>
            </div>

            <button type="button" class="btn-addon-toggle-sheet" data-addon-id="zbot">
              <span>Capacidades de asistencia</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>

            <div class="addon-sheet-detail" id="addon-detail-zbot" style="display: none;">
              <ul class="mini-bullets">
                <li>Bot inteligente integrado para padres de familia</li>
                <li>Sincronización de agendas, exámenes y rutinas</li>
                <li>Asistente en tiempo real para decisiones pedagógicas</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- Toast Flotante -->
      <div id="sorteo-toast-container" class="sorteo-toast-container"></div>
    </div>
  `;
}

function attachRepertorioEvents() {
  const root = document.getElementById('repertorio-app-root');
  if (!root) return;

  // Navegación por flechas entre subpáginas (ideal para tablets sin scroll)
  const prevSubBtn = root.querySelector('#repertorio-prev-subpage');
  const nextSubBtn = root.querySelector('#repertorio-next-subpage');
  if (prevSubBtn) {
    prevSubBtn.addEventListener('click', () => {
      const idx = REPERTORIO_SUBPAGES.findIndex(p => p.id === repertorioState.viewMode);
      if (idx > 0) {
        _repertorioTransitionDir = 'prev';
        repertorioState.viewMode = REPERTORIO_SUBPAGES[idx - 1].id;
        renderRepertorioView();
      }
    });
  }
  if (nextSubBtn) {
    nextSubBtn.addEventListener('click', () => {
      const idx = REPERTORIO_SUBPAGES.findIndex(p => p.id === repertorioState.viewMode);
      if (idx >= 0 && idx < REPERTORIO_SUBPAGES.length - 1) {
        _repertorioTransitionDir = 'next';
        repertorioState.viewMode = REPERTORIO_SUBPAGES[idx + 1].id;
        renderRepertorioView();
      }
    });
  }

  // Paginación de 2 en 2 para Selector de Familias en Tablet/iPad
  _familyPageAnimDir = 'none';
  const famPrevBtn = root.querySelector('#btn-family-page-prev');
  const famNextBtn = root.querySelector('#btn-family-page-next');
  const totalFamPages = Math.max(1, Math.ceil(Object.values(REPERTORIO_DATA.families).length / 2));

  if (famPrevBtn) {
    famPrevBtn.addEventListener('click', () => {
      if (_familyTabletPage > 0) {
        _familyTabletPage -= 1;
        _familyPageAnimDir = 'prev';
        renderRepertorioView();
      }
    });
  }
  if (famNextBtn) {
    famNextBtn.addEventListener('click', () => {
      if (_familyTabletPage < totalFamPages - 1) {
        _familyTabletPage += 1;
        _familyPageAnimDir = 'next';
        renderRepertorioView();
      }
    });
  }
  root.querySelectorAll('.family-page-dot[data-family-page]').forEach(dot => {
    dot.addEventListener('click', () => {
      const targetPage = Number(dot.dataset.familyPage);
      if (!isNaN(targetPage) && targetPage !== _familyTabletPage) {
        _familyPageAnimDir = targetPage > _familyTabletPage ? 'next' : 'prev';
        _familyTabletPage = targetPage;
        renderRepertorioView();
      }
    });
  });

  // Switch de Moneda
  root.querySelectorAll('.currency-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      repertorioState.currency = e.currentTarget.dataset.currency;
      renderRepertorioView();
    });
  });

  // Toggle Individual de Ocultar / Mostrar Monto por Bloque
  root.addEventListener('click', (e) => {
    const eyeBtn = e.target.closest('[data-action="toggle-price-reveal"]');
    if (!eyeBtn) return;
    e.stopPropagation();
    e.preventDefault();

    const blockId = eyeBtn.getAttribute('data-block-id');
    if (!blockId) return;

    if (!repertorioState.revealedPriceBlocks) {
      repertorioState.revealedPriceBlocks = new Set();
    }

    const isCurrentlyRevealed = repertorioState.revealedPriceBlocks.has(blockId);
    if (isCurrentlyRevealed) {
      repertorioState.revealedPriceBlocks.delete(blockId);
    } else {
      repertorioState.revealedPriceBlocks.add(blockId);
    }

    // Actualización quirúrgica in-place sin recargar la pantalla
    const containers = root.querySelectorAll(`[data-price-block-id="${blockId}"]`);
    containers.forEach(container => {
      const usd = parseFloat(container.getAttribute('data-usd') || 0);
      const penAttr = container.getAttribute('data-pen');
      const pen = penAttr ? parseFloat(penAttr) : null;
      const isRev = repertorioState.revealedPriceBlocks.has(blockId);

      const valDisplay = container.querySelector('.price-val-display');
      if (valDisplay) {
        valDisplay.textContent = isRev ? formatRawMoney(usd, pen, repertorioState.currency) : '••••••';
        valDisplay.classList.toggle('is-masked', !isRev);
      }

      const btn = container.querySelector('.btn-price-eye-inline');
      if (btn) {
        btn.className = `btn-price-eye-inline ${isRev ? 'is-revealed' : 'is-hidden'}`;
        btn.title = isRev ? 'Ocultar monto' : 'Mostrar monto';
        btn.setAttribute('aria-label', isRev ? 'Ocultar monto' : 'Mostrar monto');
        btn.innerHTML = isRev ? `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        ` : `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
            <line x1="2" y1="2" x2="22" y2="22"></line>
          </svg>
        `;
      }
    });
  });


  // Switch de Modos Principales: Sets Prearmados vs Set a Medida
  document.getElementById('tab-mode-magazine')?.addEventListener('click', () => {
    repertorioState.viewMode = 'magazine';
    renderRepertorioView();
  });

  document.getElementById('tab-mode-custom')?.addEventListener('click', () => {
    repertorioState.viewMode = 'custom-builder';
    renderRepertorioView();
  });

  // Breadcrumb: Navegación a Repertorio (Redirección al selector de familias)
  document.getElementById('crumb-nav-repertorio')?.addEventListener('click', (e) => {
    e.preventDefault();
    repertorioState.viewMode = 'family-picker';
    renderRepertorioView();
  });

  
  // ── BREADCRUMB: Sorteo y Regalos ──────────────────────────────────────────
  document.getElementById('crumb-link-sorteo')?.addEventListener('click', (e) => {
    e.preventDefault();
    repertorioState.viewMode = 'sorteo-regalos';
    renderRepertorioView();
  });

  // ── SORTEO: Sincronizar Ficha CRM ─────────────────────────────────────────
  document.getElementById('btn-sync-ficha-crm')?.addEventListener('click', async (e) => {
    e.preventDefault();
    const input = document.getElementById('input-sorteo-ficha');
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;
    repertorioState.sorteoActiveFicha = val;
    setActiveFicha(val);
    repertorioState.sorteoRecommendations = loadFichaRecommendations(val);
    showSorteoToast(`Sincronizando hoja "${val}" con Zentry Prospecc CRM...`);
    await syncFichaToCrmTabs(val);
    showSorteoToast(`Hoja "${val}" vinculada correctamente al CRM.`);
    renderRepertorioView();
  });

  // ── SORTEO: Input de Ficha enter key ──────────────────────────────────────
  document.getElementById('input-sorteo-ficha')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('btn-sync-ficha-crm')?.click();
    }
  });

  // ── SORTEO: Toggle / Acordeón Exclusivo de Filas (Rebote) ─────────────────
  root.querySelectorAll('[data-action="toggle-row"]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const rowIdx = parseInt(el.getAttribute('data-row-index'), 10);
      if (isNaN(rowIdx)) return;
      repertorioState.sorteoExpandedRow = (repertorioState.sorteoExpandedRow === rowIdx) ? null : rowIdx;
      renderRepertorioView();
    });
  });

  // ── SORTEO: Cancelar / Cerrar Fila Expandida ──────────────────────────────
  root.querySelectorAll('[data-action="cancel-row"]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      repertorioState.sorteoExpandedRow = null;
      renderRepertorioView();
    });
  });

  // ── SORTEO: Guardar Recomendación (+1 Ticket) ─────────────────────────────
  root.querySelectorAll('[data-action="save-row"]').forEach(el => {
    el.addEventListener('click', async (e) => {
      e.stopPropagation();
      const rowIdx = parseInt(el.getAttribute('data-row-index'), 10);
      if (isNaN(rowIdx)) return;

      const nameIn = document.getElementById(`input-name-${rowIdx}`);
      const phoneIn = document.getElementById(`input-phone-${rowIdx}`);
      const distIn = document.getElementById(`input-dist-${rowIdx}`);
      const obsIn = document.getElementById(`input-obs-${rowIdx}`);

      const name = (nameIn?.value || '').trim();
      const phone = (phoneIn?.value || '').trim();
      const dist = (distIn?.value || '').trim();
      const obs = (obsIn?.value || '').trim();

      if (!name || !phone) {
        alert('Por favor ingresa al menos el Nombre Completo y el Número de Celular.');
        return;
      }

      const recs = repertorioState.sorteoRecommendations || [];
      const recIdx = recs.findIndex(r => r.index === rowIdx);
      if (recIdx !== -1) {
        const updated = {
          ...recs[recIdx],
          nombreCompleto: name,
          celular: phone,
          distrito: dist,
          observaciones: obs,
          completed: true,
          savedAt: new Date().toISOString()
        };
        recs[recIdx] = updated;
        repertorioState.sorteoRecommendations = recs;

        // Guardado local inmediato
        saveFichaRecommendationsLocal(repertorioState.sorteoActiveFicha, recs);

        // Guardado asíncrono en CRM Zentry Prospecc
        saveLeadToCrmProspecc(repertorioState.sorteoActiveFicha, updated).then(leadId => {
          updated.leadDocId = leadId;
          saveFichaRecommendationsLocal(repertorioState.sorteoActiveFicha, recs);
        }).catch(err => console.warn('Error guardando en Prospecc CRM:', err));

        // Cerrar acordeón y re-renderizar
        repertorioState.sorteoExpandedRow = null;
        renderRepertorioView();

        // Disparar animación de confeti en la fila recién completada
        triggerRowConfetti(rowIdx);
        showSorteoToast(`¡Recomendación guardada! Cupón x1 sumado al sorteo.`);
      }
    });
  });

  // ── SORTEO: Expandir / Colapsar Addons ────────────────────────────────────
  root.querySelectorAll('.btn-addon-expand, .btn-addon-toggle-sheet').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const addonId = btn.getAttribute('data-addon-id');
      const detail = document.getElementById(`addon-detail-${addonId}`);
      if (detail) {
        const isHidden = detail.style.display === 'none';
        detail.style.display = isHidden ? 'block' : 'none';
        btn.classList.toggle('is-open', isHidden);
        const span = btn.querySelector('span');
        if (span) {
          span.textContent = isHidden ? 'Ocultar detalles' : 'Ver detalles';
        }
      }
    });
  });


  // Breadcrumb: Navegación a Slides [SUFIJO]
  document.getElementById('crumb-link-slides')?.addEventListener('click', () => {
    if (repertorioState.viewMode === 'family-picker') {
      repertorioState.viewMode = 'magazine';
      repertorioState.currentSpread = 1;
      renderRepertorioView();
    } else {
      repertorioState.viewMode = 'family-picker';
      renderRepertorioView();
    }
  });

  // Toggle Selector de Familia / Catálogo
  document.getElementById('btn-toggle-family-picker')?.addEventListener('click', () => {
    repertorioState.viewMode = repertorioState.viewMode === 'family-picker' ? 'magazine' : 'family-picker';
    renderRepertorioView();
  });

  document.getElementById('btn-switch-family-modal')?.addEventListener('click', () => {
    repertorioState.viewMode = 'family-picker';
    renderRepertorioView();
  });

  // Selección de Familia en la tarjeta de onboarding (con animación premium de apertura)
  root.querySelectorAll('.family-select-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="toggle-price-reveal"]')) return;
      const famId = card.dataset.familyId;
      if (!famId || card.classList.contains('is-opening')) return;

      const button = card.querySelector('.btn-select-family-action');

      // Feedback táctil e interactivo inmediato
      card.classList.add('is-opening');
      if (button) {
        button.classList.add('is-opening');
        const label = button.querySelector('.btn-open-label');
        if (label) label.textContent = 'Abriendo...';
      }

      // Transición ultra-fluida al magazine spread
      setTimeout(() => {
        repertorioState.selectedFamily = famId;
        repertorioState.viewMode = 'magazine';
        repertorioState.currentSpread = 1;
        renderRepertorioView();
      }, 230);
    });
  });

  // Quicktabs de familia dentro del magazine
  root.querySelectorAll('.quicktab-pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
      repertorioState.selectedFamily = e.currentTarget.dataset.familyId;
      renderRepertorioView();
    });
  });

  // ==========================================
  // EVENTOS DEL PERSONALIZADOR DE SETS A MEDIDA
  // ==========================================
  if (repertorioState.viewMode === 'custom-builder') {
    // Cambio de Familia en el Builder
    root.querySelectorAll('[data-custom-family]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        repertorioState.selectedFamily = e.currentTarget.dataset.customFamily;
        renderRepertorioView();
      });
    });

    // Cargar Presets de Templates
    root.querySelectorAll('[data-load-template]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const templateKey = e.currentTarget.dataset.loadTemplate;
        const currentFam = REPERTORIO_DATA.families[repertorioState.selectedFamily] || REPERTORIO_DATA.families['nuclear_1h'];
        const setConfig = REPERTORIO_DATA.setsMatrix[currentFam.id]?.[templateKey];
        if (setConfig && setConfig.items) {
          const defaultSkuMap = {
            st: 'ZT-TAB11-BLK',
            sb: 'ZT-BAND-SIL-BLK',
            sr: 'ZT-RING-WHT',
            ss: 'ZT-SND-WHT',
            sw: 'ZT-WATCH-SIL-BLK',
            sp: 'ZT-PHN-BLK'
          };
          repertorioState.customSetItems = setConfig.items.map(i => ({
            sku: defaultSkuMap[i.code] || 'ZT-TAB11-BLK',
            qty: i.qty
          }));
          renderRepertorioView();
        }
      });
    });

    // Vaciar Set Personalizado
    document.getElementById('btn-clear-custom-set')?.addEventListener('click', () => {
      if (confirm('¿Deseas vaciar todos los dispositivos de tu set personalizado?')) {
        repertorioState.customSetItems = [];
        renderRepertorioView();
      }
    });

    // Filtro de Categorías
    root.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        repertorioState.customBuilderCategory = e.currentTarget.dataset.catId;
        const gridEl = document.getElementById('custom-catalog-grid-container');
        if (gridEl) {
          root.querySelectorAll('.category-tab-btn').forEach(b => b.classList.remove('active'));
          e.currentTarget.classList.add('active');
          gridEl.innerHTML = renderProductCatalogGrid();
          attachCustomCardEvents(gridEl);
        }
      });
    });

    // Vincular eventos de tarjetas y resumen
    attachCustomCardEvents(root);
    attachCustomSummaryEvents();
  }

  function attachCustomCardEvents(container) {
    if (!container) return;

    // Selector de Ángulos
    container.querySelectorAll('[data-angle-sku]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sku = e.currentTarget.dataset.angleSku;
        const angle = e.currentTarget.dataset.angle;
        repertorioState.productAngles[sku] = angle;
        
        const card = e.currentTarget.closest('.custom-product-card');
        if (card) {
          card.querySelectorAll('[data-angle-sku]').forEach(b => b.classList.remove('active'));
          e.currentTarget.classList.add('active');

          const prod = getProductBySku(sku);
          if (prod) {
            const imgEl = card.querySelector(`#img-preview-${sku}`);
            if (imgEl) {
              imgEl.style.opacity = '0.3';
              setTimeout(() => {
                imgEl.src = prod.angles[angle] || prod.angles.front;
                imgEl.style.opacity = '1';
              }, 80);
            }
          }
        }
      });
    });

    // Cambiar de Variante de Color mediante los puntos de color
    container.querySelectorAll('[data-switch-to-sku]').forEach(dot => {
      dot.addEventListener('click', (e) => {
        const targetSku = e.currentTarget.dataset.switchToSku;
        if (targetSku) {
          // Cambiar categoría si fuera necesario o re-renderizar la tarjeta
          renderRepertorioView();
        }
      });
    });

    // Botón Agregar al Set
    container.querySelectorAll('[data-add-sku]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const sku = e.currentTarget.dataset.addSku;
        const existing = repertorioState.customSetItems.find(i => i.sku === sku);
        if (existing) {
          existing.qty += 1;
        } else {
          repertorioState.customSetItems.push({ sku, qty: 1 });
        }
        renderRepertorioView();
      });
    });

    // Steppers de Cantidad en la Tarjeta
    container.querySelectorAll('.custom-item-stepper [data-stepper-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.currentTarget.dataset.stepperAction;
        const sku = e.currentTarget.dataset.sku;
        handleCustomItemQty(sku, action);
      });
    });
  }

  function attachCustomSummaryEvents() {
    const summaryPanel = document.getElementById('custom-summary-panel');
    if (!summaryPanel) return;

    // Steppers en el resumen
    summaryPanel.querySelectorAll('.summary-item-actions [data-stepper-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.currentTarget.dataset.stepperAction;
        const sku = e.currentTarget.dataset.sku;
        handleCustomItemQty(sku, action);
      });
    });

    // Copiar WhatsApp
    document.getElementById('btn-copy-custom-whatsapp')?.addEventListener('click', () => {
      copyCustomQuoteToWhatsApp(calculateCustomSetTotals());
    });

    // Ver Propuesta Formal
    document.getElementById('btn-view-custom-quote')?.addEventListener('click', () => {
      openQuoteModal(true);
    });
  }

  function handleCustomItemQty(sku, action) {
    const itemIndex = repertorioState.customSetItems.findIndex(i => i.sku === sku);
    if (itemIndex > -1) {
      if (action === 'inc') {
        repertorioState.customSetItems[itemIndex].qty += 1;
      } else if (action === 'dec') {
        repertorioState.customSetItems[itemIndex].qty -= 1;
        if (repertorioState.customSetItems[itemIndex].qty <= 0) {
          repertorioState.customSetItems.splice(itemIndex, 1);
        }
      }
      renderRepertorioView();
    }
  }

  // ==========================================
  // EVENTOS DEL MAGAZINE / FLIPBOOK
  // ==========================================
  function navigateToSpread(targetSpread) {
    if (targetSpread < 1 || targetSpread > 5) return;
    repertorioState.currentSpread = targetSpread;

    const currentFam = REPERTORIO_DATA.families[repertorioState.selectedFamily];
    const activeSpreadEl = document.getElementById('magazine-active-spread');
    if (activeSpreadEl) {
      activeSpreadEl.style.opacity = '0';
      activeSpreadEl.style.transform = 'translateY(4px)';
      setTimeout(() => {
        activeSpreadEl.innerHTML = renderSpreadContent(targetSpread, currentFam);
        activeSpreadEl.style.opacity = '1';
        activeSpreadEl.style.transform = 'translateY(0)';
        attachSpreadInnerEvents(activeSpreadEl);
      }, 90);
    } else {
      renderRepertorioView();
      return;
    }

    // Actualizar indicador de página en el footer
    const counterNumbersEl = root.querySelector('.magazine-page-counter .counter-numbers');
    if (counterNumbersEl) {
      counterNumbersEl.innerHTML = `<strong>0${targetSpread}</strong> / 05`;
    }

    // Actualizar thumbnails activos en el footer
    root.querySelectorAll('.magazine-thumb-btn').forEach(btn => {
      const num = parseInt(btn.dataset.spreadNum, 10);
      if (num === targetSpread) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  function attachSpreadInnerEvents(container) {
    if (!container) return;

    // Botones de acción directa para avanzar de spread (ej. en la portada)
    container.querySelectorAll('.btn-next-spread-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = parseInt(e.currentTarget.dataset.targetSpread, 10);
        if (target) navigateToSpread(target);
      });
    });

    // Elegir Set para Cotización
    container.querySelectorAll('.btn-choose-set').forEach(btn => {
      btn.addEventListener('click', (e) => {
        repertorioState.selectedSetTier = e.currentTarget.dataset.setKey;
        openQuoteModal();
      });
    });

    // Compartir Propuesta rápida
    container.querySelectorAll('.btn-share-quote').forEach(btn => {
      btn.addEventListener('click', (e) => {
        repertorioState.selectedSetTier = e.currentTarget.dataset.setKey;
        const totals = calculateSetTotals(repertorioState.selectedFamily, repertorioState.selectedSetTier);
        copyQuoteToWhatsApp(totals);
      });
    });
  }

  // Vincular eventos internos del spread inicial
  const activeSpreadEl = document.getElementById('magazine-active-spread');
  if (activeSpreadEl) {
    attachSpreadInnerEvents(activeSpreadEl);
  }

  // Thumbnails de spreads usan navigateToSpread
  root.querySelectorAll('.magazine-thumb-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = parseInt(e.currentTarget.dataset.spreadNum, 10);
      if (target) navigateToSpread(target);
    });
  });

  // Navegación por teclado en PC (Flechas Izquierda / Derecha / Arriba / Abajo)
  if (!window._repertorioKeyHandlerAttached) {
    window.addEventListener('keydown', (e) => {
      if (repertorioState.viewMode !== 'magazine') return;
      if (document.getElementById('repertorio-quote-modal')) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        navigateToSpread(repertorioState.currentSpread + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        navigateToSpread(repertorioState.currentSpread - 1);
      }
    });
    window._repertorioKeyHandlerAttached = true;
  }

  // Gestos de Deslizar (Swipe) para Tablets y Smartphones
  const viewport = document.getElementById('magazine-viewport');
  if (viewport) {
    let touchStartX = 0;
    let touchStartY = 0;

    viewport.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (!touchStartX || !e.changedTouches || e.changedTouches.length === 0) return;
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      // Umbral mínimo de 40px y predominancia horizontal
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) {
          // Deslizar hacia la izquierda -> avanzar spread siguiente
          navigateToSpread(repertorioState.currentSpread + 1);
        } else {
          // Deslizar hacia la derecha -> volver al spread anterior
          navigateToSpread(repertorioState.currentSpread - 1);
        }
      }
      touchStartX = 0;
      touchStartY = 0;
    }, { passive: true });
  }

  // Botón Abrir Modal Cotización
  document.getElementById('btn-open-quote-modal')?.addEventListener('click', () => {
    openQuoteModal();
  });

  // Mapa general
  document.getElementById('btn-quick-overview')?.addEventListener('click', () => {
    repertorioState.viewMode = 'family-picker';
    renderRepertorioView();
  });
}


// ── Helpers Visuales Sorteo & Regalos ─────────────────────────────────────────
function triggerRowConfetti(rowIdx) {
  const rowEl = document.getElementById(`sorteo-row-${rowIdx}`);
  if (!rowEl) return;
  rowEl.classList.add('sorteo-confetti-pop');
  setTimeout(() => {
    rowEl.classList.remove('sorteo-confetti-pop');
  }, 2200);
}

function showSorteoToast(msg) {
  const container = document.getElementById('sorteo-toast-container');
  if (!container) return;
  container.innerHTML = `<div class="sorteo-toast">${msg}</div>`;
  container.classList.add('visible');
  setTimeout(() => {
    container.classList.remove('visible');
  }, 3200);
}
