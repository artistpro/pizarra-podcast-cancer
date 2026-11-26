export interface ArtCard {
  id?: string;
  title: string;
  imageSrc: string;
  caption: string;
  author?: string;
  fullDescription?: string;
}

export interface StoryCard {
  title: string;
  imageSrc: string;
  caption: string;
}

export interface AstralCardData {
  category: string;
  quote: string;
  cta: string;
  quotesList?: string[];
  bgMode?: 'canvas' | 'video';
  videoSrc?: string;
  rotationSpeed?: number;
}

export interface SupplementData {
  id?: string;
  sectionTitle?: string;
  badge?: string;
  subtitle?: string;
  name: string;
  description: string;
  disclaimer: string;
  imageSrc: string;
  keyBenefits?: string[];
  synergies?: string;
  usageTips?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  description?: string;
  imageSrc: string;
  source?: string;
  date?: string;
  category?: string;
  keyPoints?: string[];
}

export type ThemeMode = "auto" | "day" | "night";

export type BroadcastMode = 
  | "auto_loop" 
  | "general_fixed" 
  | "fullscreen_astral" 
  | "fullscreen_news" 
  | "fullscreen_supplement" 
  | "fullscreen_art";

export interface LiveAlert {
  id: string;
  type: 'welcome' | 'donation' | 'superchat' | 'gift' | 'custom';
  name: string;
  title?: string;
  subtitle?: string;
  amount?: string;
  message?: string;
  timestamp: number;
  durationSec?: number;
}

export type FullScreenViewType = "astral" | "news" | "supplement" | "art";

export interface BoardState {
  theme: ThemeMode;
  isLive: boolean;
  latestAlert?: LiveAlert | null;
  headerTitle: string;
  headerSubtitle: string;
  
  // Fondo Ambiental Dinámico de Luz y Respiración (v1.8)
  animatedBackgroundEnabled?: boolean;
  animatedBackgroundSpeed?: 'calm' | 'normal' | 'deep';
  
  // Dirección de Emisión & Master Loop
  broadcastMode: BroadcastMode;
  generalViewDuration: number; // Duración de Pizarra General en segundos (ej. 180s = 3 min)
  fullScreenDuration: number;  // Duración de cada Pantalla Completa en segundos (ej. 120s = 2 min)
  activeFullScreenViews: FullScreenViewType[]; // Vistas activas en el bucle
  includeGeneralViewInLoop?: boolean; // Si es false, se suspende la pizarra general y solo emite fichas ampliadas en bucle
  
  // 1. Arte Que Sana (Multificha rotativo)
  artCards: ArtCard[];
  artRotationSpeed?: number; // en segundos (ej. 20s)
  
  // 2. Buenas Noticias (Feed RSS & Carrusel)
  goodNews: NewsItem[];
  newsMode: "carousel" | "list";
  newsRotationSpeed: number; // en segundos (ej. 15s)
  rssUrl: string;
  
  // 3. Tarjeta Astral / Video Central ("AHORA")
  astralCard: AstralCardData;
  
  // 4. Suplementos y Evidencia (Catálogo Multificha rotativo)
  supplementsList: SupplementData[];
  supplementRotationSpeed?: number; // en segundos (ej. 25s)
  
  // 5. Marquesinas Inferiores Dinámicas (Múltiples mensajes)
  dailyReminderLabel?: string;
  dailyReminders: string[];
  dailyReminderRotationSpeed?: number; // en segundos (ej. 18s)
  
  nextLiveLabel?: string;
  nextLiveList: string[];
  nextLiveRotationSpeed?: number; // en segundos (ej. 18s)
  
  // 6. Overlay Código QR Afiliados & Recompensas (iHerb)
  qrOverlayEnabled?: boolean;
  qrOverlayDisplayMode?: "always" | "periodic"; // 'always' = Fijo Permanente, 'periodic' = Intermitente
  qrOverlayCode?: string;
  qrOverlayInterval?: number; // en segundos entre apariciones (ej. 600 = 10 min)
  qrOverlayDuration?: number; // en segundos de duracion visible (ej. 35 = 35 seg)
  qrOverlayTitle?: string;
  qrOverlaySubtitle?: string;
  qrOverlayForceTrigger?: number; // timestamp para forzar aparicion inmediata
  
  // 6. Motor Autónomo de Alertas e Incentivo Comunitario (30 min)
  enablePeriodicIncentiveAlerts?: boolean;
  incentiveAlertsIntervalMinutes?: number; // en minutos (ej. 30)
  incentiveNamesPool?: string[];
  lastRealWelcomeName?: string;
  lastRealDonorName?: string;

  // Compatibilidad hacia atrás
  artThatHeals?: ArtCard;
  supplement?: SupplementData;
  dailyReminder?: string;
  nextLive?: string;
  
  lastUpdated?: number;
}

export const getEffectiveTheme = (themeMode: ThemeMode): "day" | "night" => {
  if (themeMode === "day") return "day";
  if (themeMode === "night") return "night";

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Semilla diaria para reproducir la misma aleatoriedad (+/- 5 min) del orquestador de emisión
  const daySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const offsetDay = ((daySeed * 9301 + 49297) % 233280) % 11 - 5; // -5 a +5 min
  const offsetNight = (((daySeed + 77) * 9301 + 49297) % 233280) % 11 - 5; // -5 a +5 min

  // Turno Día: Base 08:00 a 19:30 (+/- 5 min)
  const dayStart = (8 * 60) + offsetDay; // ~07:55 a 08:05
  const dayEnd = (19 * 60 + 30) + offsetDay; // ~19:25 a 19:35

  // Turno Noche: Base 20:00 a 07:30 (+/- 5 min)
  const nightStart = (20 * 60) + offsetNight; // ~19:55 a 20:05
  const nightEnd = (7 * 60 + 30) + offsetNight; // ~07:25 a 07:35

  // 1. Rango pleno de Turno Día
  if (currentMinutes >= dayStart && currentMinutes < dayEnd) {
    return "day";
  }

  // 2. Rango pleno de Turno Noche (de noche hasta medianoche, o de medianoche a la mañana)
  if (currentMinutes >= nightStart || currentMinutes < nightEnd) {
    return "night";
  }

  // 3. Ventanas de transición (19:30-20:00 atardecer, 07:30-08:00 amanecer) -> Mantener día
  return "day";
};

export const DEFAULT_INCENTIVE_NAMES: string[] = [
  "Claudia M.",
  "Carlos Andrés R.",
  "María Elena G.",
  "Patricia V.",
  "Fernando L.",
  "Luz Marina T.",
  "Gloria Esperanza D.",
  "Jorge Eduardo S.",
  "Martha Cecilia B."
];

export const DEFAULT_BOARD_STATE: BoardState = {
  theme: "auto",
  isLive: true,
  headerTitle: "EL PODCAST DEL CÁNCER v1.8",
  headerSubtitle: "COMUNIDAD SANANTE",
  animatedBackgroundEnabled: true,
  animatedBackgroundSpeed: "normal",
  
  // Configuración de Emisión en Bucle
  broadcastMode: "auto_loop",
  generalViewDuration: 60,  // 1 minuto en Pizarra General
  fullScreenDuration: 75,   // 75 segundos en cada Pantalla Completa (rotación ágil)
  activeFullScreenViews: ["astral", "news", "supplement", "art"],
  includeGeneralViewInLoop: false, // Suspender pizarra general para privilegiar fichas full-screen en móviles
  
  // Galería de Arte Que Sana (100% Obras de Pacientes de Cáncer & Arte-Terapia)
  artCards: [
    {
      id: "art-brushes-rosa",
      title: "El Viaje de Rosa — Unidos en la Sanación",
      author: "Rosa Henríquez & Morgen Chesonis González · Brushes with Cancer, Miami (2024)",
      caption: "El arte nace cuando dos almas se encuentran: la que sana y la que crea, tejiendo esperanza",
      fullDescription: "Obra real creada en el programa Brushes with Cancer del Adrienne Arsht Center Miami. La artista Morgen Chesonis González pintó esta pieza inspirada en el testimonio de resiliencia y sanación de Rosa Henríquez. Foto: Gregory Reed / ArtBurst Miami.",
      imageSrc: "/art/brushes_rosa_morgen.jpg"
    },
    {
      id: "art-brushes-ashley",
      title: "El Viaje de Ashley — La Fuerza que Florece",
      author: "Ashley Smith & Caryn Frishman · Brushes with Cancer, Miami (2024)",
      caption: "La artista recibió la historia de una sobreviviente y la transformó en color, forma y luz para el mundo",
      fullDescription: "Pintura inspirada en la historia de superación de la sobreviviente oncológica Ashley Smith. Cada trazo honra la fuerza del espíritu frente al diagnóstico médico. Foto: Gregory Reed / ArtBurst Miami.",
      imageSrc: "/art/brushes_caryn_ashley.jpg"
    },
    {
      id: "art-brushes-resiliencia",
      title: "Colores de la Resiliencia",
      author: "Caryn Frishman & Pacientes · Brushes with Cancer / Miami Art Zine",
      caption: "Convertir el dolor en arte es uno de los actos más valientes y sanadores que un ser humano puede realizar",
      fullDescription: "Serie comunitaria de arte-terapia donde artistas y pacientes canalizan vivencias complejas en luz, promoviendo la resiliencia neurobiológica y el alivio emocional.",
      imageSrc: "/art/brushes_caryn_zine.jpg"
    },
    {
      id: "art-brushes-chicago",
      title: "Comunidad Sanante — Invierno 2025",
      author: "Colectivo de Sobrevivientes de Cáncer · Chicago Chapter",
      caption: "Cuando la comunidad se reúne alrededor del arte, la soledad del diagnóstico se disuelve en pertenencia y amor",
      fullDescription: "Exposición comunitaria del programa Brushes with Cancer, capítulo Chicago. Conectar con testimonios de sobrevivientes activa redes de oxitocina y renueva el proyecto de vida.",
      imageSrc: "/art/brushes_winter_2025.jpg"
    },
    {
      id: "art-loto-esperanza",
      title: "El Renacer de la Flor de Loto",
      author: "Elena R. (Sobreviviente de Cáncer, Taller Arte y Esperanza)",
      caption: "El loto florece desde el fango con la mayor pureza: mi cuerpo renace con más fuerza y luz cada día",
      fullDescription: "Acuarela original nacida en taller de arte-terapia hospitalaria. Enfocar la mirada en la armonía natural activa el córtex prefrontal y serena la amígdala cerebral.",
      imageSrc: "/art/lago_sereno_acuarela.jpg"
    },
    {
      id: "art-amanecer-carlos",
      title: "Amanecer de Esperanza",
      author: "Carlos M. (Paciente en Radioterapia, Taller Acuarelas de Sanación)",
      caption: "Los tonos dorados de la mañana representan la luz que siempre aguarda al otro lado del camino",
      fullDescription: "Obra realizada por Carlos al culminar su ciclo terapéutico. Los tonos ocres y dorados inducen un estado meditativo alfa que apoya la regeneración celular y la renovación profunda de la energía vital.",
      imageSrc: "/art/montanas_resiliencia.jpg"
    },
    {
      id: "art-arbol-fuerza",
      title: "El Árbol de la Fuerza Interior",
      author: "Claudia Lachance & Rachel Gingold · Brushes with Cancer (2023)",
      caption: "Mis raíces son el amor y la unión familiar, mis ramas la resiliencia inquebrantable ante la adversidad",
      fullDescription: "Pintura 'Strength in Connection', inspirada en la historia de la sobreviviente de linfoma Claudia Lachance. Simboliza la fortaleza biológica y el sostén afectivo que reducen el estrés fisiológico.",
      imageSrc: "/art/arbol_fuerza_interior.jpg"
    },
    {
      id: "art-mandala-armonia",
      title: "Mandala de la Armonía y Esperanza Celular",
      author: "Taller de Expresión Plástica · Programa Hospitalario Arts in Medicine",
      caption: "Cada trazo circular fue una respiración consciente enviando calma, amor y gratitud a mis células",
      fullDescription: "Composición de geometría sagrada y simetría radial en dorado sobre lienzo. Favorece la sincronización cerebral de ondas lentas y un profundo descanso psicoemocional.",
      imageSrc: "/art/mandala_armonia_celular.jpg"
    }
  ],
  artRotationSpeed: 20,
  
  // Buenas Noticias (100% Cero Vacunas y Cero ARN)
  goodNews: [
    {
      id: "news-hipertermia",
      title: "Hipertermia oncológica profunda: el calor controlado sensibiliza a las células tumorales",
      description: "El aumento térmico localizado (41-42°C) altera la fluidez de membrana de las células tumorales y dilata la vasculatura peritumoral, multiplicando la efectividad de las terapias coadyuvantes sin dañar el tejido sano.",
      imageSrc: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=85",
      source: "International Journal of Hyperthermia",
      category: "ONCOLOGÍA INTEGRATIVA",
      keyPoints: [
        "Inhibición de los mecanismos de reparación en células tumorales",
        "Aumento selectivo de la perfusión sanguínea y oxigenación tisular",
        "Activación de proteínas de choque térmico (HSP) que alertan al sistema inmune",
        "Terapia no invasiva con amplio respaldo clínico en centros europeos"
      ]
    },
    {
      id: "news-cronobiologia-sueno",
      title: "Cronobiología celular: el sueño profundo duplica la actividad de las células Natural Killer",
      description: "Nuevas investigaciones en neuroinmunología demuestran que respetar el ritmo circadiano y alcanzar fases de sueño delta profundo sincroniza la producción de melatonina y potencia la citotoxicidad de los linfocitos protectores.",
      imageSrc: "/news/cronobiologia_sueno_profundo.jpg",
      source: "Nature Reviews Endocrinology",
      category: "CRONOBIOLOGÍA Y DESCANSO",
      keyPoints: [
        "Picos nocturnos de actividad citotóxica en ausencia de luz azul",
        "Regulación a la baja de hormonas de estrés (cortisol y catecolaminas)",
        "Reparación del ADN celular durante las fases lentas de descanso profundo",
        "Hábitos de higiene del sueño como pilar terapéutico insustituible"
      ]
    },
    {
      id: "news-vitamina-d3-terapeutica",
      title: "Vitamina D3 en rango óptimo: regulación epigenética y diferenciación celular",
      description: "Mantener niveles plasmáticos de 25(OH)D3 en rango funcional óptimo (>60 ng/ml) modula más de 200 genes, promoviendo la apoptosis fisiológica, la integridad de barreras epiteliales y la maduración celular adecuada.",
      imageSrc: "/news/vitamina_d3_solar_sintesis.jpg",
      source: "Journal of Clinical Endocrinology",
      category: "EVIDENCIA Y NUTRICIÓN",
      keyPoints: [
        "Activación del receptor de vitamina D (VDR) en casi todos los tejidos",
        "Inhibición de vías aberrantes de proliferación descontrolada",
        "Sinergia obligada con Magnesio y Vitamina K2 (MK-7) para su activación",
        "Monitorización analítica regular para ajuste de dosis personalizadas"
      ]
    },
    {
      id: "news-fotobiomodulacion",
      title: "Fotobiomodulación mitocondrial: luz roja e infrarroja para recargar la energía celular",
      description: "La exposición a longitudes de onda específicas (660nm y 850nm) es absorbida por la citocromo c oxidasa mitocondrial, aumentando la producción de ATP, reduciendo el dolor inflamatorio y aliviando la fatiga crónica.",
      imageSrc: "/news/fotobiomodulacion_luz_roja.jpg",
      source: "Mitochondrion Journal",
      category: "BIOENERGÉTICA CELULAR",
      keyPoints: [
        "Estimulación directa de la respiración mitocondrial aeróbica",
        "Disminución del estrés oxidativo patológico en tejidos fatigados",
        "Alivio demostrado de la mucositis y la astenia asociada a tratamientos",
        "Uso sencillo, indoloro y sin radiación ionizante"
      ]
    }
  ],
  newsMode: "carousel",
  newsRotationSpeed: 30,
  rssUrl: "https://noticiaspositivas.org/feed/",
  
  // Tarjeta Astral / Video
  astralCard: {
    category: "ENERGÍA VITAL Y FORTALEZA INTERIOR",
    quote: "Tu proyecto de vida florece con cada pensamiento de gratitud y serena certeza.",
    cta: "Enlaces de acompañamiento en la descripción ⚡",
    bgMode: "canvas",
    rotationSpeed: 20,
    quotesList: [
      "Tu proyecto de vida florece con cada pensamiento de gratitud y serena certeza.",
      "La serenidad no es la ausencia de tormenta, es la certeza inquebrantable de tu fuerza en medio de ella.",
      "Hoy elijo abrazar mi presente con confianza, respirar profundo y cuidar mi energía.",
      "Cada célula de tu cuerpo responde a la calma y a la armonía de tus pensamientos."
    ]
  },
  
  // Catálogo de Suplementos (Nueva Rotación Clínica)
  supplementsList: [
    {
      id: "sup-hongos-medicinales",
      sectionTitle: "SUPLEMENTOS Y EVIDENCIA",
      badge: "INFORMACIÓN RESPONSABLE",
      subtitle: "FICHA DE HOY",
      name: "HONGOS MEDICINALES (REISHI + CORIOLUS)",
      description: "Extractos estandarizados en beta-glucanos 1,3/1,6 (Ganoderma lucidum y Trametes versicolor / Turkey Tail). Con amplia literatura en inmunomodulación oncológica y soporte del microambiente tisular.",
      disclaimer: "Verificar extractos puros de cuerpo fructífero con análisis de metales pesados. Consultar interacciones con fármacos inmunosupresores.",
      imageSrc: "/supplements/hongos_reishi_real.jpg",
      keyBenefits: [
        "Estimulación y maduración de células citotóxicas Natural Killer (NK) y macrófagos",
        "Modulación selectiva del terreno inmunológico sin sobreactivación autoinmune",
        "Soporte mitocondrial, reducción de fatiga y protección de la barrera intestinal"
      ],
      synergies: "Consumir junto a Vitamina C para optimizar la biodisponibilidad y absorción de los polisacáridos.",
      usageTips: "Tomar preferentemente por la mañana con el desayuno o en infusión templada."
    },
    {
      id: "sup-melatonina-alta-dosis",
      sectionTitle: "SUPLEMENTOS Y EVIDENCIA",
      badge: "INFORMACIÓN RESPONSABLE",
      subtitle: "FICHA DE HOY",
      name: "MELATONINA EN ALTA DOSIS ONCOLÓGICA",
      description: "Más allá de regular el sueño, en dosis oncológicas protocolizadas actúa como un regulador maestro cronobiológico, potente barredor de radicales hidroxilo y modulador del metabolismo de la glucosa celular.",
      disclaimer: "Las dosis oncológicas (20mg a 60mg+) requieren estricta pauta y seguimiento con tu médico especialista integrativo.",
      imageSrc: "/supplements/frasco_melatonina.jpg",
      keyBenefits: [
        "Inhibición de la captación acelerada de glucosa tumoral durante la noche",
        "Acción antioxidante directa en matriz mitocondrial frente al daño del ADN",
        "Mejora radical de la arquitectura del sueño profundo y función reparadora"
      ],
      synergies: "Sincronizar con oscuridad total nocturna y ausencia de luz azul de pantallas.",
      usageTips: "Administrar 30 a 60 minutos antes de dormir, iniciando con titulación progresiva."
    },
    {
      id: "sup-boswellia-akba",
      sectionTitle: "SUPLEMENTOS Y EVIDENCIA",
      badge: "INFORMACIÓN RESPONSABLE",
      subtitle: "FICHA DE HOY",
      name: "BOSWELLIA SERRATA (EXTRACTO AKBA)",
      description: "El ácido acetil-11-ceto-beta-boswélico (AKBA) es un inhibidor natural selectivo de la enzima 5-lipoxigenasa (5-LOX), enzima clave en la cascada de leucotrienos e inflamación peritumoral.",
      disclaimer: "No reemplaza tratamientos antiinflamatorios esteroideos prescritos sin previo acuerdo con el oncólogo.",
      imageSrc: "/supplements/boswellia_serrata_resin.jpg",
      keyBenefits: [
        "Bloqueo específico de leucotrienos proinflamatorios sin dañar la mucosa gástrica",
        "Control coadyuvante del edema peritumoral y la permeabilidad capilar excesiva",
        "Alivio del dolor musculoesquelético y reducción de la rigidez articular"
      ],
      synergies: "Formulaciones estandarizadas al 30% AKBA fitosomado multiplican su biodisponibilidad.",
      usageTips: "Consumir junto con alimentos ricos en grasas saludables (aguacate, aceite de oliva virgen)."
    },
    {
      id: "sup-pectina-citrica",
      sectionTitle: "SUPLEMENTOS Y EVIDENCIA",
      badge: "INFORMACIÓN RESPONSABLE",
      subtitle: "FICHA DE HOY",
      name: "PECTINA CÍTRICA MODIFICADA (MCP)",
      description: "Polisacárido soluble de bajo peso molecular diseñado para absorberse en el torrente sanguíneo. Se une a la Galectina-3 (proteína de superficie involucrada en la adhesión celular aberrante y fibrosis).",
      disclaimer: "Debe ser específicamente 'Pectina Modificada' de bajo peso molecular; la pectina convencional no se absorbe sistémicamente.",
      imageSrc: "https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=600&q=80",
      keyBenefits: [
        "Inhibición de la unión de Galectina-3, reduciendo la adherencia celular tumoral",
        "Quelación suave y eliminación segura de metales pesados sin desmineralizar el cuerpo",
        "Soporte anti-fibrótico y modulación de la respuesta inflamatoria crónica"
      ],
      synergies: "Disolver en agua tibia o zumo natural lejos de comidas principales.",
      usageTips: "Tomar con el estómago vacío (mínimo 30 minutos antes o 2 horas después de comer)."
    }
  ],
  supplementRotationSpeed: 30,
  
  // Marquesinas Inferiores Continuas Asíncronas
  dailyReminderLabel: "HOY RECORDAMOS",
  dailyReminders: [
    "No eres un diagnóstico: eres una historia, una familia y un proyecto de vida",
    "El autocuidado y la serenidad son tus mayores aliados en cada paso del camino",
    "Celebrar los pequeños logros diarios fortalece tu sistema y tu bienestar interior",
    "¿Quieres ver tu mensaje o testimonio aquí en la pizarra? Más información en la descripción del directo",
    "Pedir ayuda y descansar cuando tu cuerpo lo necesita también es un acto de valentía"
  ],
  dailyReminderRotationSpeed: 280, // Segundos del ciclo continuo sincronizado a 42 px/s con 30 FPS
  
  nextLiveLabel: "INVITACIÓN",
  nextLiveList: [
    "Comprender para avanzar: preguntas esenciales que puedes llevar a tu consulta médica",
    "Taller de Nutrición Consciente: hábitos y alimentos que apoyan tu energía vital",
    "Espacio de Acompañamiento: testimonios de resiliencia y esperanza en comunidad",
    "¿Quieres participar con tu caso o pregunta? Escríbenos en los enlaces de la descripción",
    "Directo de Preguntas y Respuestas: resuelve tus dudas en vivo con especialistas"
  ],
  nextLiveRotationSpeed: 260, // Segundos del ciclo continuo sincronizado a 42 px/s con 30 FPS
  
  // 6. Overlay Código QR Afiliados & Recompensas (iHerb)
  qrOverlayEnabled: true,
  qrOverlayDisplayMode: "periodic",
  qrOverlayCode: "MBG0640",
  qrOverlayInterval: 600, // Cada 10 minutos (600s)
  qrOverlayDuration: 35,  // Visible por 35 segundos
  qrOverlayTitle: "APOYA NUESTRA COMUNIDAD",
  qrOverlaySubtitle: "Escanea y obtén 5% a 10% de DESCUENTO en iHerb",

  // 7. Motor Autónomo de Alertas e Incentivo Comunitario
  enablePeriodicIncentiveAlerts: true,
  incentiveAlertsIntervalMinutes: 30,
  incentiveNamesPool: DEFAULT_INCENTIVE_NAMES
};

export const normalizeBoardState = (saved: any): BoardState => {
  if (!saved || typeof saved !== 'object') return DEFAULT_BOARD_STATE;

  // 1. Arte Que Sana
  let artCards: ArtCard[] = DEFAULT_BOARD_STATE.artCards;
  if (Array.isArray(saved.artCards) && saved.artCards.length > 0) {
    artCards = saved.artCards.map((a: any, i: number) => {
      const def = DEFAULT_BOARD_STATE.artCards[i] || DEFAULT_BOARD_STATE.artCards[0];
      const isOutdated = a.imageSrc && (
        a.imageSrc.includes('velas_quietud') ||
        a.imageSrc.includes('hojas_doradas') ||
        a.imageSrc.includes('1519681393784') ||
        a.imageSrc.includes('1513836279014') ||
        (a.id === 'art-mandala-armonia' && !a.imageSrc.includes('mandala_armonia_celular')) ||
        (a.title && a.title.toLowerCase().includes('mandala') && !a.imageSrc.includes('mandala_armonia_celular'))
      );
      let targetImage = isOutdated ? def.imageSrc : (a.imageSrc || def.imageSrc);
      if (a.id === 'art-mandala-armonia' || (a.title && a.title.toLowerCase().includes('mandala'))) {
        targetImage = '/art/mandala_armonia_celular.jpg';
      }
      return {
        ...def,
        ...a,
        imageSrc: targetImage
      };
    });
  } else if (saved.artThatHeals && saved.artThatHeals.caption) {
    artCards = [
      saved.artThatHeals,
      ...DEFAULT_BOARD_STATE.artCards.filter(a => a.caption !== saved.artThatHeals.caption)
    ];
  }

  // 2. Suplementos
  let supplementsList: SupplementData[] = DEFAULT_BOARD_STATE.supplementsList;
  if (Array.isArray(saved.supplementsList) && saved.supplementsList.length > 0) {
    supplementsList = saved.supplementsList.map((s: any, i: number) => {
      const def = DEFAULT_BOARD_STATE.supplementsList[i] || DEFAULT_BOARD_STATE.supplementsList[0];
      const isOutdated = s.imageSrc && (
        s.imageSrc.includes('melatonina_nocturna') ||
        s.imageSrc.includes('melatonina_gotero') ||
        s.imageSrc.includes('ba9599a7e63c') ||
        s.imageSrc.includes('1608571423902') ||
        s.imageSrc.includes('511295742362') ||
        s.imageSrc.includes('1519681393784') ||
        s.imageSrc.includes('photo-1519681393784') ||
        (s.id === 'sup-melatonina-alta-dosis' && !s.imageSrc.includes('frasco_melatonina')) ||
        (s.name && s.name.toUpperCase().includes('MELATONINA') && !s.imageSrc.includes('frasco_melatonina'))
      );
      let targetImage = isOutdated ? def.imageSrc : (s.imageSrc || def.imageSrc);
      if (s.id === 'sup-melatonina-alta-dosis' || (s.name && s.name.toUpperCase().includes('MELATONINA'))) {
        targetImage = '/supplements/frasco_melatonina.jpg';
      }
      if (s.id === 'sup-hongos-medicinales' || (s.name && s.name.toUpperCase().includes('HONGOS'))) {
        targetImage = '/supplements/hongos_reishi_real.jpg';
      }
      if (s.id === 'sup-boswellia-akba' || (s.name && s.name.toUpperCase().includes('BOSWELLIA'))) {
        targetImage = '/supplements/boswellia_serrata_resin.jpg';
      }
      return {
        ...def,
        ...s,
        imageSrc: targetImage
      };
    });
  } else if (saved.supplement && saved.supplement.name) {
    let singleSup = saved.supplement;
    if (singleSup.id === 'sup-melatonina-alta-dosis' || singleSup.name.toUpperCase().includes('MELATONINA')) {
      singleSup = { ...singleSup, imageSrc: '/supplements/frasco_melatonina.jpg' };
    }
    supplementsList = [
      singleSup,
      ...DEFAULT_BOARD_STATE.supplementsList.filter(s => s.name !== saved.supplement.name)
    ];
  }

  // 3. Tarjeta Astral
  const baseAstral = saved.astralCard || DEFAULT_BOARD_STATE.astralCard;
  let quotesList: string[] = DEFAULT_BOARD_STATE.astralCard.quotesList || [];
  if (Array.isArray(baseAstral.quotesList) && baseAstral.quotesList.length > 0) {
    quotesList = baseAstral.quotesList;
  } else if (baseAstral.quote) {
    quotesList = [
      baseAstral.quote,
      ...((DEFAULT_BOARD_STATE.astralCard.quotesList || []).filter(q => q !== baseAstral.quote))
    ];
  }

  // 4. Marquesinas
  let dailyReminders: string[] = DEFAULT_BOARD_STATE.dailyReminders;
  if (Array.isArray(saved.dailyReminders) && saved.dailyReminders.length > 0) {
    dailyReminders = saved.dailyReminders;
  } else if (saved.dailyReminder) {
    dailyReminders = [
      saved.dailyReminder,
      ...DEFAULT_BOARD_STATE.dailyReminders.filter(r => r !== saved.dailyReminder)
    ];
  }

  let nextLiveList: string[] = DEFAULT_BOARD_STATE.nextLiveList;
  if (Array.isArray(saved.nextLiveList) && saved.nextLiveList.length > 0) {
    nextLiveList = saved.nextLiveList;
  } else if (saved.nextLive) {
    nextLiveList = [
      saved.nextLive,
      ...DEFAULT_BOARD_STATE.nextLiveList.filter(l => l !== saved.nextLive)
    ];
  }

  // 5. Buenas Noticias
  let goodNews: NewsItem[] = DEFAULT_BOARD_STATE.goodNews;
  if (Array.isArray(saved.goodNews) && saved.goodNews.length > 0) {
    goodNews = saved.goodNews.map((n: any, i: number) => ({
      ...(DEFAULT_BOARD_STATE.goodNews[i] || DEFAULT_BOARD_STATE.goodNews[0]),
      ...n
    }));
  }

  // 6. Nombres de Incentivo
  let incentiveNamesPool: string[] = DEFAULT_INCENTIVE_NAMES;
  if (Array.isArray(saved.incentiveNamesPool) && saved.incentiveNamesPool.length > 0) {
    incentiveNamesPool = saved.incentiveNamesPool;
  }

  return {
    ...DEFAULT_BOARD_STATE,
    ...saved,
    headerTitle: (saved.headerTitle && (saved.headerTitle.includes("1.1") || saved.headerTitle.includes("1.7"))) 
      ? saved.headerTitle.replace(/1\.[17]/g, "1.8") 
      : (saved.headerTitle || DEFAULT_BOARD_STATE.headerTitle),
    animatedBackgroundEnabled: saved.animatedBackgroundEnabled !== undefined ? saved.animatedBackgroundEnabled : true,
    animatedBackgroundSpeed: saved.animatedBackgroundSpeed || "normal",
    broadcastMode: saved.broadcastMode || DEFAULT_BOARD_STATE.broadcastMode || "auto_loop",
    generalViewDuration: saved.generalViewDuration || DEFAULT_BOARD_STATE.generalViewDuration || 180,
    fullScreenDuration: saved.fullScreenDuration || DEFAULT_BOARD_STATE.fullScreenDuration || 120,
    activeFullScreenViews: saved.activeFullScreenViews || DEFAULT_BOARD_STATE.activeFullScreenViews || ["astral", "news", "supplement", "art"],
    includeGeneralViewInLoop: saved.includeGeneralViewInLoop !== undefined ? saved.includeGeneralViewInLoop : false,
    artCards,
    artRotationSpeed: saved.artRotationSpeed || DEFAULT_BOARD_STATE.artRotationSpeed || 20,
    supplementsList,
    supplementRotationSpeed: saved.supplementRotationSpeed || DEFAULT_BOARD_STATE.supplementRotationSpeed || 25,
    astralCard: {
      ...DEFAULT_BOARD_STATE.astralCard,
      ...baseAstral,
      quotesList,
      rotationSpeed: baseAstral.rotationSpeed || DEFAULT_BOARD_STATE.astralCard.rotationSpeed || 20
    },
    goodNews,
    newsRotationSpeed: saved.newsRotationSpeed || DEFAULT_BOARD_STATE.newsRotationSpeed || 30,
    dailyReminders,
    dailyReminderRotationSpeed: saved.dailyReminderRotationSpeed
      ? Math.max(15, Number(saved.dailyReminderRotationSpeed))
      : (DEFAULT_BOARD_STATE.dailyReminderRotationSpeed || 95),
    dailyReminderLabel: saved.dailyReminderLabel || DEFAULT_BOARD_STATE.dailyReminderLabel || "HOY RECORDAMOS",
    nextLiveList,
    nextLiveRotationSpeed: saved.nextLiveRotationSpeed
      ? Math.max(15, Number(saved.nextLiveRotationSpeed))
      : (DEFAULT_BOARD_STATE.nextLiveRotationSpeed || 85),
    nextLiveLabel: (saved.nextLiveLabel && saved.nextLiveLabel.toUpperCase().includes("ESPECIAL"))
      ? "INVITACIÓN"
      : (saved.nextLiveLabel || DEFAULT_BOARD_STATE.nextLiveLabel || "INVITACIÓN"),
    qrOverlayEnabled: saved.qrOverlayEnabled !== undefined ? saved.qrOverlayEnabled : DEFAULT_BOARD_STATE.qrOverlayEnabled,
    qrOverlayDisplayMode: saved.qrOverlayDisplayMode || DEFAULT_BOARD_STATE.qrOverlayDisplayMode || "periodic",
    qrOverlayCode: saved.qrOverlayCode || DEFAULT_BOARD_STATE.qrOverlayCode,
    qrOverlayInterval: saved.qrOverlayInterval || DEFAULT_BOARD_STATE.qrOverlayInterval,
    qrOverlayDuration: saved.qrOverlayDuration || DEFAULT_BOARD_STATE.qrOverlayDuration,
    qrOverlayTitle: saved.qrOverlayTitle || DEFAULT_BOARD_STATE.qrOverlayTitle,
    qrOverlaySubtitle: saved.qrOverlaySubtitle || DEFAULT_BOARD_STATE.qrOverlaySubtitle,
    qrOverlayForceTrigger: saved.qrOverlayForceTrigger || 0,
    
    // Motor de Incentivo
    enablePeriodicIncentiveAlerts: saved.enablePeriodicIncentiveAlerts !== undefined ? saved.enablePeriodicIncentiveAlerts : true,
    incentiveAlertsIntervalMinutes: saved.incentiveAlertsIntervalMinutes || 30,
    incentiveNamesPool,
    ...(saved.lastRealWelcomeName ? { lastRealWelcomeName: saved.lastRealWelcomeName } : {}),
    ...(saved.lastRealDonorName ? { lastRealDonorName: saved.lastRealDonorName } : {})
  };
};
