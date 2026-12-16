import { SITE_CONFIG } from '@/config/site';
import type { SiteDictionary } from './types';

export const es: SiteDictionary = {
  locale: 'es',
  htmlLang: 'es',
  hreflang: 'es-ES',
  languageName: 'Español',
  brandTagline: 'Consultoría energética independiente de principio a fin',
  switchLanguage: {
    label: 'Català',
    currentLabel: 'Español',
    ariaLabel: 'Cambiar el idioma a catalán',
  },
  common: {
    skipToContent: 'Saltar al contenido principal',
    mainNavLabel: 'Navegación principal',
    breadcrumbLabel: 'Ruta de navegación',
    homeBreadcrumbLabel: 'Inicio',
    menuOpenLabel: 'Abrir menú de navegación',
    menuCloseLabel: 'Cerrar menú de navegación',
    freeStudyBadge: 'Estudio gratuito y sin compromiso',
    simulationBadge: 'Ejemplo orientativo / Simulación tipo',
    simulationDisclaimer:
      'Los importes mostrados son una simulación ilustrativa basada en un supuesto habitual. Tu ahorro real depende de tu consumo, tarifa actual y condiciones del suministro.',
    simulationConceptHeader: 'Concepto revisado',
    simulationDetailHeader: 'Referencia orientativa',
    spainCoverageBadge: 'Operativa en toda España · Sede en Mataró',
    hoursPrefix: 'Horario de atención:',
    whatsappActionLabel: 'Escribir por WhatsApp',
    emailActionLabel: 'Enviar correo electrónico',
    phoneActionLabel: 'Llamar por teléfono',
    copyEmailLabel: 'Copiar correo',
    emailCopiedAnnouncement: 'Correo info@iluroenergia.com copiado al portapapeles.',
    copyEmailErrorAnnouncement: 'No se pudo copiar automáticamente; copia info@iluroenergia.com.',
  },
  nav: {
    home: 'Inicio',
    services: 'Servicios',
    analysis: 'Análisis de facturas',
    capacitors: 'Baterías de condensadores',
    solar: 'Fotovoltaica',
    prices: 'Precio Hoy',
    about: 'Nosotros',
    wiki: 'Wiki',
    partners: 'Colaboradores',
    contact: 'Contacto',
    primaryCta: 'Revisar factura',
  },
  footer: {
    summary:
      'Consultoría energética independiente para PYMES y particulares en toda España. Analizamos tus facturas de luz y gas y te acompañamos de principio a fin.',
    coverageNote: 'Atención directa desde Mataró para empresas y hogares de toda España.',
    servicesHeading: 'Servicios',
    companyHeading: 'Iluro Energía',
    contactHeading: 'Contacto directo',
    legalHeading: 'Información legal',
    hoursLabel: 'Horario',
    addressLabel: 'Dirección',
    legalLabels: {
      legal: 'Aviso legal',
      privacy: 'Privacidad',
      cookies: 'Cookies y almacenamiento',
      accessibility: 'Accesibilidad',
    },
    noCookiesStatement:
      'Este sitio no utiliza cookies de analítica ni publicidad. Solo guarda tu preferencia de idioma si la seleccionas manualmente.',
    copyrightSuffix: 'Todos los derechos reservados.',
  },
  pages: {
    home: {
      title: 'Iluro Energía | Consultoría energética para PYMES y particulares en España',
      description:
        'Análisis gratuito y sin compromiso de facturas de luz y gas como consultoría independiente multicomercializadora. Estudio de baterías de condensadores y fotovoltaica en toda España.',
    },
    analysis: {
      title: 'Análisis gratuito de facturas de luz y gas | Iluro Energía',
      description:
        'Revisamos tu factura de electricidad o gas sin coste ni compromiso. Consultoría independiente multicomercializadora para PYMES y particulares en España.',
    },
    capacitors: {
      title: 'Estudio de baterías de condensadores y energía reactiva | Iluro Energía',
      description:
        'Elimina penalizaciones por energía reactiva en tu PYME o negocio. Estudio inicial gratuito y dimensionamiento con colaboradores técnicos especializados.',
    },
    solar: {
      title: 'Estudio honesto de fotovoltaica para PYMES y hogares | Iluro Energía',
      description:
        'Estudio gratuito y sin compromiso de placas solares en toda España. Valoramos con claridad si te sale rentable o no y te acompañamos en todo el proceso.',
    },
    prices: {
      title: 'Precio del MWh hoy en España (OMIE y PVPC) | Iluro Energía',
      description:
        'Consulta el precio medio diario, mínimo y máximo del MWh en España hoy y mañana en el mercado mayorista (OMIE) y la tarifa regulada PVPC. Datos oficiales de REE y OMIE.',
    },
    about: {
      title: 'Nosotros y método de principio a fin | Iluro Energía',
      description:
        'Conoce cómo trabaja Iluro Energía desde Mataró para toda España: trato cercano, agilidad de respuesta, independencia multicomercializadora y acompañamiento continuo.',
    },
    partners: {
      title: 'Colaboradores comerciales independientes | Iluro Energía',
      description:
        'Colabora con Iluro Energía como comercial independiente con comisiones en luz, gas, baterías de condensadores y fotovoltaica. Único requisito: estar dado de alta como autónomo.',
    },
    wiki: {
      title: 'Wiki de Energía: guías claras sobre luz, gas, reactiva y solar | Iluro Energía',
      description:
        'Aprende sin jerga qué es el CUPS, la potencia contratada, la energía reactiva, el PVPC frente al mercado libre y cuándo compensa instalar placas solares.',
    },
    contact: {
      title: 'Contacto directo sin formularios | Iluro Energía',
      description: `Envíanos tu factura o consulta por WhatsApp, correo electrónico o teléfono (${SITE_CONFIG.contact.whatsappDisplay} · ${SITE_CONFIG.contact.email} · ${SITE_CONFIG.contact.hours}). Atención en toda España.`,
    },
    legal: {
      title: 'Aviso Legal | Iluro Energía',
      description:
        'Datos identificativos conforme al artículo 10 de la LSSI-CE, condiciones de uso y alcance informativo de los contenidos de Iluro Energía.',
    },
    privacy: {
      title: 'Política de Privacidad | Iluro Energía',
      description:
        'Información sobre el tratamiento de datos personales en consultas directas por WhatsApp, correo o teléfono conforme al RGPD y la LOPDGDD.',
    },
    cookies: {
      title: 'Política de Cookies y Almacenamiento Local | Iluro Energía',
      description:
        'Confirmación transparente de ausencia de cookies de analítica o publicidad y detalle del almacenamiento local estrictamente técnico para el idioma.',
    },
    accessibility: {
      title: 'Declaración de Accesibilidad WCAG 2.2 AA | Iluro Energía',
      description:
        'Compromiso de Iluro Energía con la accesibilidad digital WCAG 2.2 Nivel AA y canales directos para comunicar cualquier barrera.',
    },
  },
  hero: {
    eyebrow: 'Consultoría energética independiente · PYMES y particulares en toda España',
    title: 'Entiende tu factura, paga lo justo y olvídate del papeleo.',
    subtitle:
      'Revisamos gratis y sin compromiso tus suministros de luz y gas con total independencia multicomercializadora, y coordinamos estudios de baterías de condensadores y fotovoltaica con acompañamiento de principio a fin.',
    primaryCta: 'Enviar factura por canal directo',
    secondaryCta: 'Ver cómo trabajamos',
    trustHighlights: [
      'Estudios iniciales gratuitos y sin compromiso',
      'Trato cercano, respuesta ágil y un mismo interlocutor',
      'Consultoría independiente multicomercializadora',
    ],
  },
  audienceSplit: {
    heading: 'Soluciones claras para empresas y hogares',
    subheading:
      'No necesitas descifrar peajes ni siglas técnicas: nos envías tu factura y nosotros la traducimos a opciones reales y comprensibles.',
    pymes: {
      badge: 'PYMES, comercios e industria',
      title: 'Control de costes en luz, gas, reactiva y autoconsumo',
      description:
        'Optimizamos potencias contratadas, comparamos condiciones entre múltiples comercializadoras, detectamos recargos por energía reactiva y evaluamos si el autoconsumo solar aporta retorno a tu actividad.',
      bullets: [
        'Revisión integral de suministros eléctricos y de gas sin compromiso',
        'Detección de penalizaciones por reactiva y estudio de batería de condensadores',
        'Seguimiento continuo tras el cambio de tarifa o instalación',
      ],
      ctaLabel: 'Consultar como PYME',
    },
    particulares: {
      badge: 'Particulares y viviendas',
      title: 'Paga lo que corresponde en casa sin letra pequeña',
      description:
        'Comprobamos si tu tarifa actual de luz o gas se ajusta a tu horario real de consumo y te ayudamos a decidir con honestidad si instalar placas solares tiene sentido en tu vivienda.',
      bullets: [
        'Explicación en lenguaje llano de potencia, consumo e impuestos',
        'Comparativa independiente sin ataduras con una única compañía',
        'Estudio solar transparente: te decimos si te compensa o si es mejor esperar',
      ],
      ctaLabel: 'Consultar como particular',
    },
  },
  pillars: {
    heading: 'Tres áreas claras y un acompañamiento continuo',
    subheading:
      'Combinamos gestión propia e independiente en luz y gas con colaboradores técnicos especializados cuando hace falta ingeniería o instalación.',
    analysis: {
      badge: 'Gestión 100 % propia',
      title: 'Análisis de facturas de luz y gas',
      audienceTag: 'PYMES y particulares · Toda España',
      deliveryModelTag: 'Ejecución directa por Iluro Energía (multicomercializadora)',
      description:
        'Auditamos tu factura actual sin coste ni compromiso, detectamos sobrecostes en potencia, energía o servicios añadidos y comparamos alternativas reales entre múltiples comercializadoras.',
      highlights: [
        'Independencia multicomercializadora sin sesgo hacia una sola eléctrica',
        'Gestión integral de altas, cambios y seguimiento posterior',
        'Solo necesitamos fotos o PDF de tu factura por WhatsApp o email',
      ],
      ctaLabel: 'Ver análisis de facturas',
    },
    capacitors: {
      badge: 'Ahorro en recargos',
      title: 'Baterías de condensadores',
      audienceTag: 'Principalmente PYMES y negocios · Toda España',
      deliveryModelTag: 'Con colaboradores técnicos especializados + acompañamiento Iluro',
      description:
        'Si en tu factura aparece el concepto de energía reactiva, estás pagando una penalización evitable. Evaluamos tu caso gratis y coordinamos dimensionamiento e instalación con especialistas.',
      highlights: [
        'Revisión gratuita de tus términos de energía reactiva en factura',
        'Dimensionamiento e instalación mediante colaboradores técnicos cualificados',
        'Iluro Energía te acompaña desde el estudio inicial hasta la puesta en marcha',
      ],
      ctaLabel: 'Ver baterías de condensadores',
    },
    solar: {
      badge: 'Decisión con números claros',
      title: 'Estudio de fotovoltaica',
      audienceTag: 'PYMES y particulares · Toda España',
      deliveryModelTag: 'Con colaboradores técnicos especializados + acompañamiento Iluro',
      description:
        'Realizamos un estudio de rentabilidad gratuito y sin compromiso. Si los números no acompañan por orientación, sombras o bajo consumo, te lo decimos abiertamente antes de que inviertas.',
      highlights: [
        'Evaluación honesta de viabilidad: te decimos si te compensa o no',
        'Diseño técnico e instalación con colaboradores especializados de confianza',
        'Acompañamiento completo en trámites, compensación de excedentes y seguimiento',
      ],
      ctaLabel: 'Ver estudio fotovoltaico',
    },
  },
  method: {
    heading: 'Nuestro método de principio a fin',
    subheading:
      'Sin formularios largos ni centralitas impersonales: un proceso ágil en cuatro pasos donde siempre sabes en qué punto está tu gestión.',
    diagramAriaLabel: 'Proceso de trabajo de Iluro Energía en cuatro fases continuas',
    steps: [
      {
        number: '01',
        title: 'Nos envías tu factura',
        detail:
          'Mándanos una foto o PDF por WhatsApp o email, o llámanos directamente de lunes a viernes en horario de 08:00 a 14:00.',
      },
      {
        number: '02',
        title: 'Estudio gratuito real',
        detail:
          'Revisamos potencia, consumos, reactiva y condiciones con criterio independiente y sin compromiso.',
      },
      {
        number: '03',
        title: 'Propuesta y gestión',
        detail:
          'Gestionamos el cambio en luz/gas o coordinamos a los colaboradores técnicos si requieres equipo o solar.',
      },
      {
        number: '04',
        title: 'Acompañamiento continuo',
        detail:
          'Seguimos contigo tras el cambio o instalación para validar primeras facturas y resolver cualquier duda.',
      },
    ],
  },
  whyIluro: {
    heading: 'Por qué trabajar con Iluro Energía',
    subheading:
      'Nacimos en Mataró atendiendo por recomendación directa y mantenemos exactamente esa forma de trabajar en toda España.',
    reasons: [
      {
        title: 'Trato cercano y directo',
        description:
          'Hablas con personas que conocen tu caso por WhatsApp, correo o teléfono, sin respuestas automáticas ni guiones cerrados.',
      },
      {
        title: 'Agilidad en respuesta y trámite',
        description:
          'Revisamos tu documentación rápido y nos encargamos de las gestiones administrativas para que no pierdas horas al teléfono.',
      },
      {
        title: 'Independencia multicomercializadora',
        description:
          'En luz y gas comparamos opciones de distintas comercializadoras para buscar la estructura de precios que encaja con tu curva real.',
      },
      {
        title: 'Honestidad antes de contratar o instalar',
        description:
          'Si tu tarifa ya es competitiva o si una instalación fotovoltaica no te resulta rentable, te lo decimos con total claridad.',
      },
    ],
  },
  wikiPreview: {
    heading: 'Wiki de Energía en lenguaje sencillo',
    subheading:
      'Guías prácticas para entender tu factura, la energía reactiva y el autoconsumo sin perderte entre tecnicismos.',
    viewAllLabel: 'Explorar toda la Wiki',
    readArticleLabel: 'Leer guía',
    minuteReadSuffix: 'min de lectura',
  },
  homeFaq: {
    heading: 'Preguntas frecuentes',
    subheading: 'Resolvemos las dudas habituales antes de enviarnos tu primera factura.',
    items: [
      {
        id: 'faq-free',
        question: '¿El estudio inicial tiene algún coste o compromiso de contratación?',
        answer:
          'No. Todos nuestros estudios iniciales (análisis de facturas de luz y gas, revisión de energía reactiva y estudio previo de fotovoltaica) son gratuitos y sin compromiso. Si tras explicarte los números decides no hacer cambios, no tienes ningún coste.',
      },
      {
        id: 'faq-scope',
        question: '¿Trabajáis solo en Mataró o atendéis en toda España?',
        answer:
          'Nuestra sede está en Mataró (Barcelona), pero atendemos a PYMES y particulares de toda España. La revisión de facturas y los trámites de suministro se realizan de forma ágil a distancia, y coordinamos instalaciones técnicas en todo el territorio.',
      },
      {
        id: 'faq-model',
        question: '¿Realizáis directamente todos los servicios o contáis con colaboradores?',
        answer:
          'La consultoría y gestión de contratos de electricidad y gas la ejecuta íntegramente Iluro Energía de forma independiente y multicomercializadora. Para baterías de condensadores e instalaciones fotovoltaicas trabajamos junto a colaboradores técnicos especializados, manteniendo nosotros el acompañamiento contigo de principio a fin.',
      },
      {
        id: 'faq-send',
        question: '¿Qué necesito enviar para que reviséis mi factura?',
        answer:
          'Basta con una foto nítida o el PDF de tu última factura de luz o gas (donde se vean los datos de potencia, consumo, precios y código CUPS). No hace falta rellenar formularios: puedes enviarla por WhatsApp o por correo electrónico.',
      },
    ],
  },
  partnersTeaser: {
    eyebrow: 'Red de colaboradores comerciales',
    heading: '¿Trabajas como comercial independiente? Colabora con nosotros',
    description:
      'Ofrecemos un modelo transparente con comisiones en los cuatro ámbitos: luz, gas, baterías de condensadores y fotovoltaica, con respaldo técnico y agilidad administrativa desde Iluro Energía.',
    requirementHighlight: 'Único requisito: estar dado de alta como autónomo.',
    ctaLabel: 'Ver condiciones de colaboración',
  },
  directContactBanner: {
    heading: '¿Prefieres que revisemos tu factura o caso sin compromiso?',
    description:
      'Elige tu perfil y el motivo de consulta para abrir WhatsApp o correo con el mensaje preparado, o llámanos directamente de lunes a viernes en horario de 08:00 a 14:00.',
    privacyNote: 'Al contactarnos tratamos tus datos únicamente para atender tu consulta.',
    privacyLinkLabel: 'Consultar política de privacidad',
  },
  servicePages: {
    analysis: {
      eyebrow: 'Servicio propio · Consultoría multicomercializadora',
      title: 'Análisis gratuito de facturas de luz y gas',
      lead: 'Traducimos tu factura línea a línea, detectamos sobrecostes ocultos y comparamos ofertas reales para PYMES y particulares en toda España.',
      audienceBadge: 'Para PYMES y particulares · Toda España',
      deliveryModelTitle: 'Ejecución 100 % directa por Iluro Energía',
      deliveryModelDescription:
        'Este servicio lo realiza íntegramente nuestro equipo como consultoría energética independiente multicomercializadora. No dependemos de una sola compañía: comparamos condiciones reales de luz y gas y nos ocupamos de principio a fin.',
      whatWeCheckTitle: 'Qué revisamos en tu factura',
      whatWeCheckItems: [
        'Potencia contratada por periodos frente a tu demanda máxima real para evitar pagar fijo de más.',
        'Precio del kWh en energía, indexado o fijo, y si tu tarifa encaja con tus horarios de consumo.',
        'Servicios adicionales, mantenimientos no solicitados o cláusulas de permanencia vigentes.',
        'Descuentos caducados y oportunidades reales en suministros de gas natural para hogar o negocio.',
      ],
      whatToSendTitle: 'Qué enviarnos en 30 segundos',
      whatToSendItems: [
        'Última factura de electricidad y/o gas en PDF o fotos legibles de todas las páginas.',
        'Indícanos si buscas optimizar un negocio (PYME) o una vivienda particular.',
        'Si tienes horario preferente de contacto dentro de nuestra franja 08:00–14:00.',
      ],
      simulation: {
        title: 'Simulación ilustrativa de optimización en factura eléctrica',
        scenario:
          'Escenario tipo de pequeño comercio con potencia sobredimensionada y tarifa desactualizada',
        rows: [
          {
            label: 'Potencia contratada revisada',
            value: 'Ajuste de 17,3 kW a 13,8 kW según maxímetro',
          },
          {
            label: 'Servicios añadidos prescindibles',
            value: 'Detección de cuota mensual no utilizada',
          },
          {
            label: 'Estructura de precio energía',
            value: 'Comparativa multicomercializadora sin permanencia oculta',
          },
          { label: 'Coste del estudio inicial', value: '0 € (gratuito y sin compromiso)' },
        ],
        note: 'Ejemplo ilustrativo para explicar qué conceptos revisamos. No representa una garantía previa de ahorro.',
      },
      faqHeading: 'Dudas habituales sobre el análisis de facturas',
      faqs: [
        {
          id: 'analysis-faq-1',
          question: '¿Cambiáis el contador o hay cortes de suministro al cambiar de tarifa?',
          answer:
            'No. El suministro físico sigue llegando por la misma distribuidora sin cortes ni obras. Solo se optimizan los parámetros contractuales o la comercializadora que factura.',
        },
        {
          id: 'analysis-faq-2',
          question: '¿Revisáis tanto facturas de luz como de gas?',
          answer:
            'Sí. Analizamos contratos de electricidad (baja y alta tensión para PYMES, y tarifas domésticas para particulares) y de gas natural, estudiando cada suministro con detalle.',
        },
      ],
      ctaHeading: 'Envíanos tu factura para revisarla gratis',
      ctaDescription:
        'Selecciona si eres PYME o particular y mándanos tu factura por WhatsApp o correo electrónico.',
    },
    capacitors: {
      eyebrow: 'Eficiencia para negocios · Eliminación de reactiva',
      title: 'Baterías de condensadores',
      lead: 'Identificamos recargos por energía reactiva en tu factura eléctrica y coordinamos la solución técnica adecuada junto a colaboradores especializados.',
      audienceBadge: 'Enfocado principalmente a PYMES y negocios · Toda España',
      deliveryModelTitle: 'Estudio inicial gratuito + colaboradores técnicos especializados',
      deliveryModelDescription:
        'Iluro Energía revisa tus facturas sin coste para detectar penalizaciones por energía reactiva. El estudio técnico en detalle, dimensionamiento e instalación se realizan mediante colaboradores técnicos especializados, con nuestro acompañamiento de principio a fin.',
      whatWeCheckTitle: 'Cuándo conviene estudiar una batería de condensadores',
      whatWeCheckItems: [
        'Cuando aparece el concepto «energía reactiva» o «coseno de phi» con recargo mensual en factura.',
        'Talleres, naves industriales, cámaras frigoríficas, hostelería, comercios con motores o climatización intensiva.',
        'Necesidad de dimensionar la potencia reactiva (kVAr) correcta y evitar tanto infracompensación como problemas capacitivos.',
      ],
      whatToSendTitle: 'Qué necesitamos para valorar tu caso',
      whatToSendItems: [
        'Las últimas 2 o 3 facturas eléctricas donde figure el detalle de energía reactiva por periodos.',
        'Actividad aproximada del local o nave y localidad donde se encuentra el suministro.',
        'Teléfono o WhatsApp de contacto para coordinar la valoración técnica gratuita.',
      ],
      simulation: {
        title: 'Simulación ilustrativa de penalización por energía reactiva',
        scenario: 'Escenario tipo de taller o pyme con motores y maquinaria de climatización',
        rows: [
          {
            label: 'Recargo orientativo observado en factura',
            value: 'Penalización recurrente por factor de potencia < 0,95',
          },
          {
            label: 'Diagnóstico inicial en factura',
            value: 'Gratuito y sin compromiso por Iluro Energía',
          },
          {
            label: 'Dimensionamiento e instalación',
            value: 'Equipo ajustado a kVAr con colaborador técnico especializado',
          },
          {
            label: 'Resultado técnico buscado',
            value: 'Compensar la reactiva inductiva para eliminar recargos futuros',
          },
        ],
        note: 'Los importes y plazos de amortización dependen de cada curva de carga y deben confirmarse mediante estudio técnico sobre tus facturas reales.',
      },
      faqHeading: 'Dudas sobre energía reactiva y baterías',
      faqs: [
        {
          id: 'cap-faq-1',
          question: '¿Un particular suele necesitar batería de condensadores?',
          answer:
            'En la gran mayoría de viviendas particulares no se factura energía reactiva. Este servicio está orientado principalmente a PYMES, comercios, oficinas grandes y naves industriales con maquinaria inductiva.',
        },
        {
          id: 'cap-faq-2',
          question: '¿Quién realiza la instalación eléctrica?',
          answer:
            'El dimensionamiento e instalación física la ejecutan colaboradores técnicos especializados y autorizados, mientras Iluro Energía supervisa el proceso, verifica la eliminación del recargo en las facturas siguientes y te acompaña de principio a fin.',
        },
      ],
      ctaHeading: 'Comprueba gratis si pagas energía reactiva',
      ctaDescription:
        'Envíanos una factura reciente y revisaremos sin compromiso si existe margen de ahorro eliminando recargos.',
    },
    solar: {
      eyebrow: 'Autoconsumo con criterio honesto',
      title: 'Estudio fotovoltaico para PYMES y hogares',
      lead: 'Estudiamos gratis y sin compromiso la rentabilidad real de instalar placas solares. Si no te compensa, te lo decimos con total franqueza.',
      audienceBadge: 'Para PYMES y particulares · Toda España',
      deliveryModelTitle: 'Valoración honesta + colaboradores técnicos especializados',
      deliveryModelDescription:
        'Analizamos tu perfil de consumo horario y el potencial de tu cubierta sin compromiso. Cuando el proyecto es viable, el diseño técnico, dimensionamiento e instalación se apoyan en colaboradores técnicos especializados, manteniéndote acompañado por Iluro Energía de principio a fin.',
      whatWeCheckTitle: 'Qué analizamos para decirte si te compensa o no',
      whatWeCheckItems: [
        'Curva de consumo real frente a las horas de generación solar (no todos los consumos amortizan igual).',
        'Superficie útil disponible, orientación, inclinación y posibles sombras en cubierta.',
        'Comparativa entre el ahorro estimado con tu tarifa actual y alternativas optimizadas sin instalación.',
        'Trámites de legalización, compensación de excedentes y adaptación posterior de tu contrato eléctrico.',
      ],
      whatToSendTitle: 'Qué enviarnos para empezar el estudio',
      whatToSendItems: [
        'Tu última factura eléctrica (o el histórico anual de consumo si dispones de él).',
        'Dirección aproximada o referencia catastral para valorar orientación y superficie de tejado.',
        'Indicación de si eres empresa (PYME) o vivienda particular.',
      ],
      simulation: {
        title: 'Simulación ilustrativa de estudio fotovoltaico honesto',
        scenario: 'Comparativa orientativa para decidir con datos reales antes de invertir',
        rows: [
          { label: 'Estudio de viabilidad y consumo', value: '0 € (gratuito y sin compromiso)' },
          {
            label: 'Criterio de recomendación',
            value: 'Te indicamos claramente si el retorno compensa o si es mejor esperar',
          },
          {
            label: 'Ingeniería e instalación',
            value: 'Con colaboradores técnicos especializados y homologados',
          },
          {
            label: 'Ajuste posterior de tarifa',
            value: 'Revisión incluida de compensación de excedentes por Iluro Energía',
          },
        ],
        note: 'Cada cubierta y horario de uso es distinto: nunca prometemos retornos genéricos sin estudiar tu consumo real.',
      },
      faqHeading: 'Preguntas frecuentes sobre fotovoltaica',
      faqs: [
        {
          id: 'solar-faq-1',
          question: '¿De verdad me diréis si no me sale rentable instalar placas?',
          answer:
            'Sí. Nuestro negocio principal también incluye optimizar tu tarifa eléctrica sin obras: si por tu bajo consumo, sombras o uso nocturno la fotovoltaica no tiene sentido financiero, preferimos decírtelo claramente y ayudarte a pagar menos en tu factura actual.',
        },
        {
          id: 'solar-faq-2',
          question:
            '¿También revisáis la tarifa de compensación de excedentes después de instalar?',
          answer:
            'Sí. Ese es precisamente uno de los puntos clave de nuestro acompañamiento de principio a fin: ajustar potencias y elegir una comercializadora que valore bien tus excedentes.',
        },
      ],
      ctaHeading: 'Solicita tu estudio fotovoltaico gratuito',
      ctaDescription:
        'Mándanos tu factura y ubicación aproximada para valorar con claridad si el autoconsumo tiene sentido para ti.',
    },
  },
  aboutPage: {
    eyebrow: 'Quiénes somos y cómo trabajamos',
    title: 'Consultoría cercana, ágil y transparente de principio a fin',
    lead: 'Desde Mataró trabajamos para PYMES y particulares de toda España que buscan respuestas claras, seguimiento real y cero complicaciones en sus contratos de energía.',
    storyTitle: 'De la recomendación boca a boca a una consulta directa y honesta',
    storyParagraphs: [
      'Iluro Energía ha crecido históricamente gracias a clientes satisfechos que nos recomendaban a otros negocios, familiares y conocidos. Esa trayectoria marca nuestra forma de trabajar: no prometemos ahorros imposibles ni desaparecemos tras firmar un contrato.',
      'Creemos que nadie debería necesitar conocimientos técnicos para saber si paga un precio justo por la luz o el gas, ni si una batería de condensadores o una instalación solar realmente le va a resultar rentable.',
    ],
    modelTitle:
      'Un modelo claro: gestión propia donde aportamos valor e ingeniería aliada donde hace falta',
    modelIntro:
      'Explicamos con total transparencia qué ejecutamos internamente y en qué proyectos nos apoyamos en especialistas técnicos.',
    modelDirect: {
      title: 'Consultoría multicomercializadora de luz y gas',
      badge: '100 % ejecución propia',
      description:
        'Analizamos facturas, comparamos múltiples comercializadoras de forma independiente, gestionamos cambios o altas y supervisamos la facturación posterior directamente desde Iluro Energía.',
    },
    modelPartners: {
      title: 'Baterías de condensadores y fotovoltaica',
      badge: 'Colaboradores técnicos especializados',
      description:
        'Hacemos la valoración inicial gratuita y te acompañamos durante toda la operación, mientras el dimensionamiento e instalación física los ejecutan colaboradores técnicos cualificados.',
    },
    valuesTitle: 'Lo que nos define cada día',
    values: [
      {
        title: 'Trato cercano',
        description:
          'Comunicación directa por WhatsApp, correo y teléfono con personas que siguen tu caso personalmente.',
      },
      {
        title: 'Agilidad real',
        description:
          'Respuestas claras y rápidas para no bloquear tu empresa ni hacerte perder mañanas enteras al teléfono.',
      },
      {
        title: 'Acompañamiento continuo',
        description:
          'Estamos antes, durante y después de cada trámite o proyecto para comprobar que lo acordado se refleja en tu factura.',
      },
    ],
    ctaHeading: '¿Hablamos sobre tu suministro actual?',
    ctaDescription:
      'Envíanos tu factura o duda sin compromiso y te responderemos con claridad en nuestro horario de atención.',
  },
  partnersPage: {
    eyebrow: 'Colaboradores comerciales independientes',
    title: 'Genera comisiones con el respaldo técnico y administrativo de Iluro Energía',
    lead: 'Si tienes cartera o facilidad de trato con PYMES y particulares en España, colabora con nosotros en los cuatro ámbitos energéticos sin cargar con la gestión de back-office.',
    requirementBadge: 'Único requisito imprescindible: estar dado de alta como autónomo',
    requirementTitle: 'Condiciones claras desde el primer día',
    requirementBody:
      'No exigimos estructuras complejas ni cuotas de acceso. El único requisito formal para colaborar y facturar tus comisiones es estar dado de alta como autónomo en España.',
    scopesTitle: 'Comisiones en los 4 ámbitos de servicio',
    scopesIntro:
      'Cada contacto o cliente que aportes puede comisionar en cualquiera de nuestras cuatro líneas de negocio:',
    scopes: [
      {
        title: '1. Suministros de luz',
        description:
          'Contratos de electricidad para PYMES, comercios, comunidades y particulares en toda España.',
      },
      {
        title: '2. Suministros de gas',
        description: 'Optimización y contratación de gas natural para negocios y viviendas.',
      },
      {
        title: '3. Baterías de condensadores',
        description:
          'Detección de energía reactiva en empresas con estudio técnico y ejecución mediante nuestros colaboradores especializados.',
      },
      {
        title: '4. Instalaciones fotovoltaicas',
        description:
          'Estudios de autoconsumo solar viables para PYMES y particulares con acompañamiento integral.',
      },
    ],
    supportTitle: 'Cómo te respaldamos como colaborador',
    supportItems: [
      'Estudios rápidos y comparativas multicomercializadora para que presentes propuestas sólidas.',
      'Soporte administrativo completo en tramitación, seguimiento y resolución de incidencias.',
      'Coordinación técnica con especialistas cuando el cliente necesita una batería de condensadores o energía solar.',
    ],
    faqHeading: 'Preguntas frecuentes para futuros colaboradores',
    faqs: [
      {
        id: 'partner-faq-1',
        question: '¿Qué necesito exactamente para empezar a colaborar?',
        answer:
          'Estar dado de alta como autónomo para poder emitir factura por las comisiones devengadas y contar con actividad comercial ética y transparente orientada a PYMES o particulares.',
      },
      {
        id: 'partner-faq-2',
        question: '¿Puedo aportar operaciones en toda España?',
        answer:
          'Sí. Al igual que nuestro servicio al cliente final, la red de colaboradores puede operar con empresas y viviendas en cualquier punto de España.',
      },
    ],
    ctaHeading: 'Escríbenos y te explicamos el acuerdo de colaboración',
    ctaDescription:
      'Contacta directamente con el perfil de Colaborador preparado por WhatsApp o correo electrónico.',
  },
  wikiPage: {
    eyebrow: 'Educación energética práctica',
    title: 'Wiki de Energía: entiende tu factura sin tecnicismos',
    lead: 'Guías breves y directas sobre luz, gas, energía reactiva y fotovoltaica para tomar mejores decisiones en tu empresa o en tu hogar.',
    filter: {
      audienceLabel: 'Perfil',
      categoryLabel: 'Tema',
      allCategoriesLabel: 'Todos',
      audiences: {
        todos: 'Todos',
        pymes: 'PYMES',
        particulares: 'Particulares',
      },
      categories: {
        facturas: 'Facturas',
        reactiva: 'Reactiva',
        solar: 'Solar',
        mercado: 'Mercado',
      },
      resultsCountSingular: 'guía encontrada',
      resultsCountPlural: 'guías encontradas',
      emptyStateText: 'No hay guías que coincidan con esa combinación de filtros.',
      resetLabel: 'Ver todas las guías',
    },
    article: {
      summaryHeading: 'En resumen',
      readingTimeUnit: 'min de lectura',
      publishedLabel: 'Publicado:',
      updatedLabel: 'Actualizado:',
      backToWikiLabel: 'Volver a la Wiki',
      faqHeading: 'Preguntas frecuentes sobre esta guía',
      ctaHeading: '¿Prefieres que revisemos tu factura gratis por ti?',
      ctaDescription:
        'Si después de leer la guía prefieres que analicemos tus números reales sin compromiso, envíanos tu factura por canal directo.',
      ctaButtonLabel: 'Ir a contacto directo',
    },
  },
  contactRouter: {
    heading: 'Contacto directo al instante',
    subheading:
      'Elige quién eres y qué necesitas: preparamos el mensaje en WhatsApp o correo para que no tengas que pensar qué escribir.',
    profileLabel: '1. Tu perfil',
    profiles: {
      pyme: 'PYME / Negocio',
      particular: 'Particular / Hogar',
      colaborador: 'Colaborador (autónomo)',
    },
    topicLabel: '2. Tema principal',
    topics: {
      factura: 'Revisión factura luz / gas',
      reactiva: 'Batería de condensadores',
      fotovoltaica: 'Estudio fotovoltaico',
      colaboracion: 'Colaboración comercial',
      general: 'Consulta general',
    },
    whatsappLabel: 'Abrir WhatsApp con mensaje listo',
    emailLabel: 'Abrir correo electrónico',
    copyEmailLabel: 'Copiar dirección de correo',
    emailCopiedLabel: 'Correo copiado',
    phoneLabel: 'Llamar por teléfono',
    hoursLabel: 'Horario de atención',
    privacyNote:
      'Sin formularios ni subida de archivos en servidores externos. Al escribirnos aceptas nuestra',
    privacyLinkLabel: 'política de privacidad',
  },
  contactPage: {
    eyebrow: 'Canales directos · Cero fricción',
    title: 'Hablemos directamente sobre tu factura o proyecto',
    lead: 'Tal como atendemos a nuestros clientes de siempre: sin formularios largos, con respuesta cercana y ágil por WhatsApp, correo electrónico o teléfono.',
    channelsHeading: 'Datos de contacto verificados',
    emailFieldLabel: 'Correo electrónico',
    phoneFieldLabel: 'Teléfono',
    hoursLabel: 'Horario de atención al cliente',
    addressLabel: 'Oficina en Mataró (operativa en toda España)',
    checklistTitle: 'Qué mandarnos para empezar en 30 segundos',
    checklistLead:
      'No hace falta interpretar ningún concepto técnico antes de escribirnos. Si ya tienes a mano estos datos, agilizamos el estudio:',
    checklistItems: [
      'Foto clara o PDF de tu última factura de luz y/o gas.',
      'Indícanos si el suministro corresponde a una PYME o a una vivienda particular.',
      'Si nos escribes por fotovoltaica o reactiva, cuéntanos brevemente tu localidad o actividad.',
    ],
    noFormsNotice:
      'Por privacidad y agilidad, esta web no almacena formularios ni documentos en servidores propios: envías tu información directamente por el canal que elijas.',
  },
  legalPages: {
    lastUpdatedLabel: 'Última actualización:',
    pendingNotice:
      'Nota pre-producción: los campos fiscales y registrales marcados entre corchetes se completarán con los datos definitivos antes de publicar en el dominio final.',
    sidebarLandmarkLabel: 'Información legal y contacto',
    legal: {
      eyebrow: 'Cumplimiento LSSI-CE',
      title: 'Aviso Legal',
      lead: 'Información identificativa del titular del sitio web, condiciones de acceso y carácter informativo de la Wiki y ejemplos orientativos.',
    },
    privacy: {
      eyebrow: 'RGPD y LOPDGDD',
      title: 'Política de Privacidad',
      lead: 'Transparencia sobre cómo tratamos los datos que nos envías voluntariamente por WhatsApp, correo electrónico o teléfono para estudiar tu suministro.',
    },
    cookies: {
      eyebrow: 'Artículo 22.2 LSSI-CE · Cero rastreo',
      title: 'Política de Cookies y Almacenamiento Local',
      lead: 'Este sitio web no utiliza cookies analíticas, publicitarias ni de seguimiento de terceros.',
      zeroCookiesBadge: '0 cookies de analítica o publicidad',
      storageKeyLabel: 'Único dato técnico exento en almacenamiento local',
    },
    accessibility: {
      eyebrow: 'Compromiso WCAG 2.2 Nivel AA',
      title: 'Declaración de Accesibilidad',
      lead: 'Trabajamos para que cualquier persona pueda consultar la información de Iluro Energía con teclado, lectores de pantalla o zoom móvil sin barreras.',
      conformanceBadge: 'Objetivo verificado: WCAG 2.2 Nivel AA',
    },
  },
  notFound: {
    pageTitle: 'Página no encontrada | Iluro Energía',
    pageDescription:
      'Hemos renovado la web de Iluro Energía. Accede directamente a nuestros servicios, la Wiki o nuestros canales de contacto.',
    eyebrow: 'Error 404 · Web renovada',
    heading: 'No encontramos esa dirección, pero podemos ayudarte igualmente',
    description:
      'Si llegaste desde un enlace antiguo, acabamos de renovar por completo la web de Iluro Energía. Utiliza los accesos directos para ir al apartado que necesitas.',
    homeCta: 'Ir al inicio en español',
    servicesCta: 'Análisis de facturas',
    wikiCta: 'Explorar la Wiki',
    contactCta: 'Contacto directo',
  },
  rootFallback: {
    languageBarLabel: 'Idioma disponible',
    spanishLinkLabel: 'Continuar en Español',
    catalanLinkLabel: 'Canviar a Català',
  },
  homePricePreview: {
    eyebrow: 'Mercado eléctrico en España · Datos oficiales',
    heading: 'Precio medio del MWh hoy',
    subheading:
      'Referencia diaria verificada en Red Eléctrica de España (REData) y OMIE, antes de impuestos.',
    omieLabel: 'Mercado mayorista (OMIE · PYMES / indexado)',
    pvpcLabel: 'Tarifa regulada (PVPC 2.0TD · Particulares)',
    meanLabel: 'Media hoy',
    minLabel: 'Mínimo',
    maxLabel: 'Máximo',
    sourceBadge: 'REE + OMIE verificados',
    ctaLabel: 'Ver detalle horario en Precio Hoy',
  },
  priceTodayPage: {
    eyebrow: 'Observatorio diario de energía · España',
    title: 'Precio del MWh hoy en España',
    lead: 'Consulta de un vistazo el precio medio, mínimo y máximo del megavatio hora en el mercado mayorista (OMIE) y en la tarifa regulada (PVPC), explicado en lenguaje llano.',
    badges: {
      officialSources: 'Fuentes oficiales: Red Eléctrica (REData) y OMIE',
      timezone: 'Horario peninsular (Europe/Madrid)',
      beforeTaxes: 'Precios antes de impuestos',
    },
    tabsAriaLabel: 'Selecciona la referencia del mercado eléctrico',
    marketTabs: {
      omie: {
        label: 'Mercado mayorista (OMIE)',
        shortLabel: 'OMIE Spot',
        description:
          'Precio de generación casado en el mercado diario ibérico (pool). Es la cifra que aparece en los medios y la base de las tarifas indexadas para PYMES e industria antes de peajes, cargos, ajuste y margen.',
        audienceTag: 'Referencia para PYMES / indexado',
        resolutionNote: 'Subasta diaria publicada en 96 tramos cuartohorarios (15 min).',
      },
      pvpc: {
        label: 'Tarifa regulada (PVPC 2.0TD)',
        shortLabel: 'PVPC',
        description:
          'Precio Voluntario para el Pequeño Consumidor (potencias hasta 10 kW). Integra mercado diario, cesta de futuros, peajes de acceso, cargos y ajuste del sistema antes de impuestos (IEE e IVA).',
        audienceTag: 'Referencia para hogares / <= 10 kW',
        resolutionNote: 'Tarifa oficial publicada en 24 tramos horarios al día.',
      },
    },
    daySwitchAriaLabel: 'Selecciona la jornada publicada',
    days: {
      today: 'Hoy',
      tomorrow: 'Mañana',
      tomorrowUnavailable: 'Mañana aún no publicado (OMIE ~14:45 h · PVPC ~20:45 h)',
    },
    staleNoticePrefix: 'Mostrando la última jornada oficial completa disponible:',
    kpis: {
      averageLabel: 'Precio medio del día',
      minLabel: 'Tramo más barato (valle)',
      maxLabel: 'Tramo más caro (punta)',
      kwhSuffix: '€/kWh equiv.',
      mwhSuffix: '€/MWh',
      vsYesterdayPrefix: 'Respecto a ayer:',
      higherThanYesterday: 'más caro que ayer',
      lowerThanYesterday: 'más barato que ayer',
      equalToYesterday: 'sin variación frente a ayer',
      noYesterdayComparison: 'Sin comparativa previa disponible en este resumen',
      tierLabels: {
        low: 'Tramo bajo',
        mid: 'Tramo medio',
        high: 'Tramo alto',
      },
    },
    chart: {
      heading: 'Evolución por horas',
      captionPrefix: 'Detalle horario de precios de electricidad en España para el',
      averageLineLabel: 'Media del día',
      showTableLabel: 'Mostrar tabla detallada',
      hideTableLabel: 'Ocultar tabla detallada',
      showQuartersLabel: 'Ver los 96 tramos de 15 min',
      showHoursLabel: 'Ver resumen por 24 horas',
      tableHeaders: {
        interval: 'Franja horaria',
        level: 'Nivel',
        priceMwh: 'Precio (€/MWh)',
        priceKwh: 'Equiv. (€/kWh)',
        rangeNote: 'Rango en la hora',
      },
    },
    weekHistory: {
      heading: 'Contexto de los últimos 7 días',
      subheading: 'Comparativa rápida de las medias diarias recientes en España (€/MWh).',
      dateHeader: 'Fecha',
      omieAvgHeader: 'Media OMIE (€/MWh)',
      pvpcAvgHeader: 'Media PVPC (€/MWh)',
    },
    explain: {
      heading: '¿Cómo interpretar este precio respecto a tu factura?',
      subheading:
        'Ni PYMES ni hogares pagan únicamente el número del pool: te ayudamos a saber si tu tarifa actual está bien ajustada.',
      cards: [
        {
          title: '1. Mercado mayorista (OMIE) vs. tu factura',
          description:
            'El precio OMIE refleja solo la casación mayorista de la energía. A ese valor se le suman pérdidas de red, servicios de ajuste, peajes, cargos regulados y, en su caso, el margen de comercialización.',
        },
        {
          title: '2. Tarifa fija vs. tarifa indexada o PVPC',
          description:
            'Con una tarifa fija no cambias de precio cada hora, pero muchas renovaciones aplican márgenes altos sin aviso. Con indexado o PVPC trasladas la curva horaria directamente.',
        },
        {
          title: '3. Comprobación gratis con tus datos reales',
          description:
            'Si dudas de si te compensa fijo o indexado o si estás pagando de más en potencia o reactiva, envíanos tu factura por WhatsApp o correo y lo revisamos sin compromiso.',
        },
      ],
    },
    methodology: {
      heading: 'Fiabilidad y origen oficial de los datos',
      sourcesText:
        'Datos descargados automáticamente de la API oficial REData de Red Eléctrica de España (Redeia) y contrastados frente a los ficheros oficiales de OMIE (Operador del Mercado Ibérico de Energía).',
      updatedPrefix: 'Última captura verificada:',
      crossCheckVerifiedPrefix: 'Validación cruzada REE ↔ OMIE verificada en',
      crossCheckVerifiedSuffix: 'sesiones recientes (desviación máxima',
      fallbackNoticeSeed: 'Mostrando último snapshot oficial verificado en caché.',
    },
    ctaHeading: '¿Quieres saber cuánto pagarías con tu factura optimizada?',
    ctaDescription:
      'Mándanos una foto o PDF de tu factura actual por WhatsApp o correo electrónico. Comparamos múltiples comercializadoras de forma independiente y te respondemos con claridad.',
  },
};
