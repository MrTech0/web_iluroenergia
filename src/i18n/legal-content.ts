import { SITE_CONFIG } from '@/config/site';
import { LANG_STORAGE_KEY } from '@/i18n/detect-language';
import type { Locale } from '@/i18n/routes';

export type LegalPageKey = 'legal' | 'privacy' | 'cookies' | 'accessibility';

export interface LegalFactItem {
  term: string;
  value: string;
  pending?: boolean;
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export interface LegalDocumentContent {
  lastUpdatedIso: string;
  lastUpdatedDisplay: string;
  summaryTitle: string;
  facts: readonly LegalFactItem[];
  sections: readonly LegalSection[];
  sidebarLinksTitle: string;
  sidebarContactTitle: string;
  sidebarContactDescription: string;
}

const FULL_ADDRESS = `${SITE_CONFIG.contact.address.street}, ${SITE_CONFIG.contact.address.postalCode} ${SITE_CONFIG.contact.address.city} (${SITE_CONFIG.contact.address.region}, España)`;
const FULL_ADDRESS_CA = `${SITE_CONFIG.contact.address.street}, ${SITE_CONFIG.contact.address.postalCode} ${SITE_CONFIG.contact.address.city} (${SITE_CONFIG.contact.address.region}, Espanya)`;

const LEGAL_DOCUMENTS: Record<Locale, Record<LegalPageKey, LegalDocumentContent>> = {
  es: {
    legal: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de diciembre de 2026',
      summaryTitle: 'Datos identificativos (Art. 10 LSSI-CE)',
      facts: [
        { term: 'Denominación social', value: SITE_CONFIG.legal.entityName },
        {
          term: 'NIF / CIF',
          value: SITE_CONFIG.legal.nifValue,
          pending: SITE_CONFIG.legal.nifPending,
        },
        {
          term: 'Datos registrales',
          value: SITE_CONFIG.legal.registryDisplay.es,
          pending: SITE_CONFIG.legal.registryPending,
        },
        { term: 'Domicilio social', value: FULL_ADDRESS },
        { term: 'Correo electrónico', value: SITE_CONFIG.contact.email },
        {
          term: 'Teléfono de contacto',
          value: `${SITE_CONFIG.contact.landline} (llamada telefónica) · ${SITE_CONFIG.contact.whatsappDisplay} (WhatsApp)`,
        },
        { term: 'Horario de atención', value: SITE_CONFIG.contact.hoursDisplay.es },
        { term: 'Sitio web oficial', value: SITE_CONFIG.canonicalOrigin },
      ],
      sections: [
        {
          id: 'objeto-uso',
          title: '1. Objeto y condiciones de acceso y uso',
          paragraphs: [
            `En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), ${SITE_CONFIG.legal.entityName} pone a disposición de las personas usuarias la información identificativa anterior.`,
            'El acceso a este sitio web es gratuito, no exige registro previo y no incorpora formularios web ni pasarelas de pago. La persona usuaria se compromete a utilizar los contenidos y enlaces de contacto directo de forma lícita, conforme a la buena fe, el orden público y la normativa vigente.',
          ],
        },
        {
          id: 'alcance-wiki-simulaciones',
          title: '2. Carácter informativo de la Wiki, guías y ejemplos orientativos',
          paragraphs: [
            'Las guías de la Wiki energética, preguntas frecuentes, tablas comparativas y simulaciones tipo publicadas en este sitio tienen carácter estrictamente divulgativo e informativo. No constituyen oferta contractual vinculante ni sustituyen un análisis gratuito y personalizado de tu factura de luz o gas ni un estudio técnico de viabilidad.',
            'En los servicios de baterías de condensadores e instalaciones fotovoltaicas, Iluro Energía realiza la valoración inicial sin coste y coordina el seguimiento del proyecto, mientras que el dimensionamiento técnico y la instalación física son ejecutados por colaboradores técnicos especializados.',
          ],
        },
        {
          id: 'propiedad-intelectual',
          title: '3. Propiedad intelectual e industrial',
          paragraphs: [
            `Los textos, guías de la Wiki, estructura editorial, identidad visual, marca ${SITE_CONFIG.brandName} y código fuente del sitio son titularidad de ${SITE_CONFIG.legal.entityName} o se utilizan bajo licencia legítima.`,
            'Se permite la consulta, descarga o cita para uso informativo propio siempre que se respete la integridad del contenido y se atribuya la fuente; queda prohibida su reproducción comercial o alteración sin autorización expresa.',
          ],
        },
        {
          id: 'enlaces-legislacion',
          title: '4. Enlaces externos, responsabilidad y legislación aplicable',
          paragraphs: [
            'Este sitio ofrece enlaces directos de contacto hacia aplicaciones externas elegidas por la persona usuaria (como WhatsApp o su gestor de correo) y referencias informativas. Iluro Energía no responde de la disponibilidad técnica de plataformas ajenas ni de decisiones adoptadas sin un estudio previo de suministro.',
            'Las presentes condiciones se rigen por la legislación española. En caso de controversia, las partes se someterán a los juzgados y tribunales competentes conforme a derecho, respetando en todo caso el fuero imperativo aplicable a consumidores y usuarios.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentación legal y técnica',
      sidebarContactTitle: 'Consultas legales o identificativas',
      sidebarContactDescription:
        'Para cualquier aclaración sobre este Aviso Legal o la titularidad del sitio, escríbenos o llámanos directamente.',
    },
    privacy: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de diciembre de 2026',
      summaryTitle: 'Responsable del tratamiento (RGPD / LOPDGDD)',
      facts: [
        { term: 'Responsable', value: SITE_CONFIG.legal.entityName },
        {
          term: 'NIF / CIF',
          value: SITE_CONFIG.legal.nifValue,
          pending: SITE_CONFIG.legal.nifPending,
        },
        { term: 'Dirección postal', value: FULL_ADDRESS },
        { term: 'Contacto de privacidad', value: SITE_CONFIG.contact.email },
        {
          term: 'Canales directos',
          value: `Correo, WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) y teléfono (${SITE_CONFIG.contact.landline})`,
        },
        { term: 'Autoridad de control', value: 'Agencia Española de Protección de Datos (AEPD)' },
      ],
      sections: [
        {
          id: 'arquitectura-sin-formularios',
          title: '1. Contacto directo sin formularios ni subida de archivos en la web',
          paragraphs: [
            'De acuerdo con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), te informamos de que esta página web es estática y no incluye formularios web ni servidores propios de carga de documentos. Tú decides cuándo enviarnos una consulta o factura mediante tu correo electrónico, WhatsApp o llamada telefónica.',
          ],
        },
        {
          id: 'datos-tratados',
          title: '2. Categorías de datos que nos facilitas, incluidos datos de factura',
          paragraphs: [
            'Cuando solicitas un análisis de suministro, un estudio técnico o información de colaboración, tratamos únicamente los datos que nos remites de forma voluntaria:',
          ],
          bullets: [
            'Datos identificativos y de contacto: nombre, empresa o razón social, correo electrónico y número de teléfono.',
            'Datos sensibles de factura y punto de suministro: código CUPS, dirección del punto de suministro, potencias contratadas, historial de consumo, tarifas vigentes y, cuando aparezcan en la factura o sean necesarios para tramitar cambios, datos contractuales, NIF/CIF o IBAN.',
            'Datos profesionales de colaboradores comerciales independientes: acreditación de alta como autónomo en España y datos de facturación de comisiones.',
          ],
        },
        {
          id: 'finalidades-base-juridica',
          title: '3. Finalidades y base jurídica del tratamiento',
          paragraphs: [
            'Tratamos tus datos con las siguientes finalidades y bases legitimadoras (Art. 6 RGPD):',
          ],
          bullets: [
            'Analizar gratuitamente facturas de luz y gas y elaborar comparativas independientes multicomercializadora (aplicación de medidas precontractuales a petición del interesado, Art. 6.1.b RGPD, y consentimiento, Art. 6.1.a).',
            'Evaluar la viabilidad inicial y coordinar estudios de baterías de condensadores (energía reactiva) o instalaciones fotovoltaicas (medidas precontractuales o ejecución de encargo, Art. 6.1.b RGPD).',
            'Gestionar consultas generales y acuerdos de colaboración comercial con profesionales dados de alta como autónomo (Art. 6.1.b e interés legítimo profesional, Art. 6.1.f RGPD).',
            'Cumplir obligaciones legales fiscales, mercantiles y de atención de derechos (Art. 6.1.c RGPD).',
          ],
        },
        {
          id: 'destinatarios-whatsapp',
          title: '4. Destinatarios: colaboradores técnicos especializados y uso de WhatsApp',
          paragraphs: [
            'No cedemos ni vendemos tus datos a terceros con fines comerciales. Únicamente comunicamos los datos estrictamente necesarios en los siguientes supuestos:',
          ],
          bullets: [
            'Colaboradores técnicos especializados: si solicitas un estudio o ejecución de batería de condensadores o fotovoltaica, compartimos los datos técnicos de tu suministro (consumo, CUPS, ubicación y contacto) con nuestros colaboradores técnicos especializados encargados del dimensionamiento e instalación.',
            'Comercializadoras de luz o gas: únicamente cuando nos confirmas de forma expresa la contratación o cambio de tarifa con la compañía elegida.',
            'Aviso sobre el canal WhatsApp: si decides iniciar el contacto a través de WhatsApp (WhatsApp Ireland Limited / Meta), la transmisión de mensajes y archivos adjuntos por dicha aplicación se rige adicionalmente por las condiciones y política de privacidad de WhatsApp, lo que puede implicar transferencias internacionales gestionadas por esa plataforma. Si prefieres evitar aplicaciones de mensajería externa, puedes contactarnos por correo electrónico directo o llamada telefónica.',
          ],
        },
        {
          id: 'conservacion-derechos-arsopl',
          title: '5. Plazos de conservación, derechos ARSOPL y reclamación ante la AEPD',
          paragraphs: [
            'Conservaremos tus datos durante el tiempo necesario para responder a tu consulta, realizar el seguimiento del suministro contratado o mantener vigente la relación de colaboración, y posteriormente bloqueados durante los plazos de prescripción exigidos por la normativa fiscal, civil y mercantil.',
            `Puedes ejercer gratuitamente tus derechos ARSOPL —acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad— así como retirar tu consentimiento en cualquier momento escribiendo a ${SITE_CONFIG.contact.email} o por correo postal a ${FULL_ADDRESS}. Asimismo, tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD, www.aepd.es).`,
          ],
        },
      ],
      sidebarLinksTitle: 'Documentación legal y técnica',
      sidebarContactTitle: 'Ejercer derechos ARSOPL',
      sidebarContactDescription:
        'Atendemos directamente cualquier solicitud de acceso, rectificación, supresión o duda de privacidad.',
    },
    cookies: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de diciembre de 2026',
      summaryTitle: 'Ficha técnica de almacenamiento local (Art. 22.2 LSSI-CE)',
      facts: [
        { term: 'Cookies de analítica', value: 'Ninguna (0 cookies)' },
        { term: 'Cookies publicitarias o de terceros', value: 'Ninguna (0 cookies)' },
        { term: 'Clave técnica única', value: `${LANG_STORAGE_KEY} (localStorage)` },
        {
          term: 'Finalidad estricta',
          value: 'Recordar el idioma elegido manualmente (español o catalán)',
        },
        {
          term: 'Cuándo se escribe',
          value: 'Solo al pulsar manualmente el selector de idioma; nunca de forma pasiva',
        },
        {
          term: 'Encaje legal',
          value: 'Exenta de consentimiento y banner (Art. 22.2 LSSI-CE y guía AEPD)',
        },
      ],
      sections: [
        {
          id: 'cero-cookies-rastreo',
          title: '1. Cero cookies de analítica, publicidad o seguimiento',
          paragraphs: [
            'En Iluro Energía aplicamos un diseño de privacidad por defecto. Este sitio web no instala cookies propias ni de terceros con fines estadísticos, publicitarios, de perfilado o seguimiento entre sitios.',
            'Tampoco cargamos tipografías externas desde CDN de terceros (todas las fuentes se sirven en local junto con el sitio) ni incrustamos widgets, mapas interactivos o reproductores externos que depositen rastreadores.',
          ],
        },
        {
          id: 'almacenamiento-tecnico-exento',
          title: `2. Almacenamiento local estrictamente técnico (${LANG_STORAGE_KEY})`,
          paragraphs: [
            `La única información persistente que puede almacenar tu navegador al visitar esta web es la clave técnica "${LANG_STORAGE_KEY}" en localStorage. No se trata de una cookie HTTP, por lo que no se envía automáticamente a ningún servidor en cada petición.`,
            `Esta clave solo se guarda cuando pulsas de forma expresa y manual el selector de idioma (Español / Català) para recordar tu preferencia lingüística en futuras visitas a la ruta raíz. Conforme al artículo 22.2 de la LSSI-CE y los criterios de la AEPD sobre almacenamiento estrictamente necesario para prestar un servicio expresamente solicitado por el usuario, este mecanismo está exento de banner de consentimiento.`,
          ],
        },
        {
          id: 'control-usuario-externos',
          title: '3. Cómo borrar esta preferencia y enlaces a plataformas externas',
          paragraphs: [
            `Puedes revisar o eliminar en cualquier momento la clave "${LANG_STORAGE_KEY}" desde las herramientas de privacidad o almacenamiento del navegador. Si la borras, la web seguirá funcionando con normalidad y detectará el idioma preferido configurado en tu navegador al entrar en la página raíz.`,
            'Ten en cuenta que al pulsar un enlace externo para abrir WhatsApp o consultar organismos oficiales (como la AEPD), abandonas nuestro dominio y pasas a regirte por la política de cookies de ese servicio externo.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentación legal y técnica',
      sidebarContactTitle: 'Consultas sobre privacidad técnica',
      sidebarContactDescription:
        'Si tienes cualquier duda sobre el funcionamiento sin cookies de este sitio, puedes consultarnos directamente.',
    },
    accessibility: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de diciembre de 2026',
      summaryTitle: 'Resumen de conformidad y contacto de accesibilidad',
      facts: [
        { term: 'Estándar objetivo', value: 'WCAG 2.2 Nivel AA (W3C)' },
        { term: 'Idiomas etiquetados', value: 'Español (lang="es") y Catalán (lang="ca")' },
        { term: 'Verificación técnica', value: 'Vitest + Playwright + @axe-core/playwright' },
        { term: 'Correo de incidencias', value: SITE_CONFIG.contact.email },
        {
          term: 'Teléfono y WhatsApp',
          value: `${SITE_CONFIG.contact.landline} · ${SITE_CONFIG.contact.whatsappDisplay}`,
        },
        { term: 'Horario de atención', value: SITE_CONFIG.contact.hoursDisplay.es },
      ],
      sections: [
        {
          id: 'compromiso-wcag',
          title: '1. Compromiso con la accesibilidad WCAG 2.2 Nivel AA',
          paragraphs: [
            `${SITE_CONFIG.legal.entityName} trabaja para garantizar el acceso universal a su web en español y catalán para todas las personas, independientemente de sus capacidades técnicas, visuales, auditivas, motoras o cognitivas, tomando como referencia las Pautas de Accesibilidad para el Contenido Web WCAG 2.2 Nivel AA.`,
          ],
        },
        {
          id: 'medidas-implementadas',
          title: '2. Medidas técnicas implementadas en este sitio',
          paragraphs: [
            'La arquitectura de Iluro Energía se ha diseñado desde el inicio incorporando prácticas verificables de accesibilidad:',
          ],
          bullets: [
            'HTML5 semántico con regiones claras (header, nav, main, aside, footer), un único encabezado H1 por página, jerarquía estricta de encabezados y listas de definición (<dl>) para fichas técnicas.',
            'Paleta de alto contraste verificada para WCAG 2.2 AA: el amarillo corporativo se reserva a fondos y elementos de marca con texto oscuro, utilizando tonos de contraste AA para enlaces sobre superficies claras.',
            'Navegación completa por teclado con enlace "Saltar al contenido principal", anillos de foco visibles de doble trazo y margen de desplazamiento (scroll-padding-top) para que la cabecera fija no oculte el foco.',
            'Áreas táctiles e interactivas de al menos 44 × 44 px en navegación y controles clave, superando el requisito mínimo de 24 × 24 px de WCAG 2.2.',
            'Respeto automático a prefers-reduced-motion, reflujo limpio hasta 320 px de ancho sin desbordamiento horizontal y tablas de la Wiki desplazables por teclado.',
            'Pruebas automatizadas continuas en Vitest y auditorías de accesibilidad en navegador real con @axe-core/playwright.',
          ],
        },
        {
          id: 'contacto-barreras',
          title: '3. Comunicación de barreras y solicitud de información accesible',
          paragraphs: [
            `Si encuentras cualquier dificultad para acceder a una guía, factura orientativa o canal de contacto, o prefieres que te facilitemos cualquier información en formato alternativo, contáctanos directamente en ${SITE_CONFIG.contact.email}, en el teléfono ${SITE_CONFIG.contact.landline} o por WhatsApp en ${SITE_CONFIG.contact.whatsappDisplay} (${SITE_CONFIG.contact.hoursDisplay.es}).`,
            'Cada aviso recibido se revisa de forma prioritaria para corregir la barrera y ofrecerte asistencia directa sin esperas.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentación legal y técnica',
      sidebarContactTitle: 'Canal directo de accesibilidad',
      sidebarContactDescription:
        '¿Has detectado alguna barrera o necesitas ayuda con la web? Escríbenos o llámanos y lo revisamos contigo.',
    },
  },
  ca: {
    legal: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de desembre de 2026',
      summaryTitle: 'Dades identificatives (Art. 10 LSSI-CE)',
      facts: [
        { term: 'Denominació social', value: SITE_CONFIG.legal.entityName },
        {
          term: 'NIF / CIF',
          value: SITE_CONFIG.legal.nifValue,
          pending: SITE_CONFIG.legal.nifPending,
        },
        {
          term: 'Dades registrals',
          value: SITE_CONFIG.legal.registryDisplay.ca,
          pending: SITE_CONFIG.legal.registryPending,
        },
        { term: 'Domicili social', value: FULL_ADDRESS_CA },
        { term: 'Correu electrònic', value: SITE_CONFIG.contact.email },
        {
          term: 'Telèfon de contacte',
          value: `${SITE_CONFIG.contact.landline} (trucada telefònica) · ${SITE_CONFIG.contact.whatsappDisplay} (WhatsApp)`,
        },
        { term: 'Horari d’atenció', value: SITE_CONFIG.contact.hoursDisplay.ca },
        { term: 'Lloc web oficial', value: SITE_CONFIG.canonicalOrigin },
      ],
      sections: [
        {
          id: 'objecte-us',
          title: '1. Objecte i condicions d’accés i ús',
          paragraphs: [
            `En compliment de l’article 10 de la Llei 34/2002, d’11 de juliol, de Serveis de la Societat de la Informació i de Comerç Electrònic (LSSI-CE), ${SITE_CONFIG.legal.entityName} posa a disposició de les persones usuàries la informació identificativa anterior.`,
            'L’accés a aquest lloc web és gratuït, no exigeix registre previ i no incorpora formularis web ni passarel·les de pagament. La persona usuària es compromet a utilitzar els continguts i enllaços de contacte directe de manera lícita, d’acord amb la bona fe, l’ordre públic i la normativa vigent.',
          ],
        },
        {
          id: 'abast-wiki-simulacions',
          title: '2. Caràcter informatiu de la Wiki, guies i exemples orientatius',
          paragraphs: [
            'Les guies de la Wiki energètica, preguntes freqüents, taules comparatives i simulacions tipus publicades en aquest lloc tenen caràcter estrictament divulgatiu i informatiu. No constitueixen oferta contractual vinculant ni substitueixen una anàlisi gratuïta i personalitzada de la teva factura de llum o gas ni un estudi tècnic de viabilitat.',
            'En els serveis de bateries de condensadors i instal·lacions fotovoltaiques, Iluro Energía realitza la valoració inicial sense cost i coordina el seguiment del projecte, mentre que el dimensionament tècnic i la instal·lació física són executats per col·laboradors tècnics especialitzats.',
          ],
        },
        {
          id: 'propietat-intel-lectual',
          title: '3. Propietat intel·lectual i industrial',
          paragraphs: [
            `Els textos, guies de la Wiki, estructura editorial, identitat visual, marca ${SITE_CONFIG.brandName} i codi font del lloc són titularitat d’${SITE_CONFIG.legal.entityName} o s’utilitzen sota llicència legítima.`,
            'Es permet la consulta, descàrrega o citació per a ús informatiu propi sempre que es respecti la integritat del contingut i s’atribueixi la font; en queda prohibida la reproducció comercial o alteració sense autorització expressa.',
          ],
        },
        {
          id: 'enllacos-legislacio',
          title: '4. Enllaços externs, responsabilitat i legislació aplicable',
          paragraphs: [
            'Aquest lloc ofereix enllaços directes de contacte cap a aplicacions externes triades per la persona usuària (com WhatsApp o el seu gestor de correu) i referències informatives. Iluro Energía no respon de la disponibilitat tècnica de plataformes alienes ni de decisions adoptades sense un estudi previ de subministrament.',
            'Les presents condicions es regeixen per la legislació espanyola. En cas de controvèrsia, les parts se sotmetran als jutjats i tribunals competents d’acord amb dret, respectant en tot cas el fur imperatiu aplicable a consumidors i usuaris.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentació legal i tècnica',
      sidebarContactTitle: 'Consultes legals o identificatives',
      sidebarContactDescription:
        'Per a qualsevol aclariment sobre aquest Avís Legal o la titularitat del lloc, escriu-nos o truca’ns directament.',
    },
    privacy: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de desembre de 2026',
      summaryTitle: 'Responsable del tractament (RGPD / LOPDGDD)',
      facts: [
        { term: 'Responsable', value: SITE_CONFIG.legal.entityName },
        {
          term: 'NIF / CIF',
          value: SITE_CONFIG.legal.nifValue,
          pending: SITE_CONFIG.legal.nifPending,
        },
        { term: 'Adreça postal', value: FULL_ADDRESS_CA },
        { term: 'Contacte de privacitat', value: SITE_CONFIG.contact.email },
        {
          term: 'Canals directes',
          value: `Correu, WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) i telèfon (${SITE_CONFIG.contact.landline})`,
        },
        { term: 'Autoritat de control', value: 'Agència Espanyola de Protecció de Dades (AEPD)' },
      ],
      sections: [
        {
          id: 'arquitectura-sense-formularis',
          title: '1. Contacte directe sense formularis ni pujada de fitxers al web',
          paragraphs: [
            'D’acord amb el Reglament (UE) 2016/679 (RGPD) i la Llei Orgànica 3/2018 (LOPDGDD), t’informem que aquest lloc web és estàtic i no inclou formularis web ni servidors propis de càrrega de documents. Tu decideixes quan ens envies una consulta o factura mitjançant el teu correu electrònic, WhatsApp o trucada telefònica.',
          ],
        },
        {
          id: 'dades-tractades',
          title: '2. Categories de dades que ens facilites, incloses dades de factura',
          paragraphs: [
            'Quan sol·licites una anàlisi de subministrament, un estudi tècnic o informació de col·laboració, tractem únicament les dades que ens remets de manera voluntària:',
          ],
          bullets: [
            'Dades identificatives i de contacte: nom, empresa o raó social, correu electrònic i número de telèfon.',
            'Dades sensibles de factura i punt de subministrament: codi CUPS, adreça del punt de subministrament, potències contractades, historial de consum, tarifes vigents i, quan figurin a la factura o calguin per tramitar canvis, dades contractuals, NIF/CIF o IBAN.',
            'Dades professionals de col·laboradors comercials independents: acreditació d’alta com a autònom a Espanya i dades de facturació de comissions.',
          ],
        },
        {
          id: 'finalitats-base-juridica',
          title: '3. Finalitats i base jurídica del tractament',
          paragraphs: [
            'Tractem les teves dades amb les finalitats i bases legitimadores següents (Art. 6 RGPD):',
          ],
          bullets: [
            'Analitzar gratuïtament factures de llum i gas i elaborar comparatives independents multicomercialitzadora (aplicació de mesures precontractuals a petició de l’interessat, Art. 6.1.b RGPD, i consentiment, Art. 6.1.a).',
            'Avaluar la viabilitat inicial i coordinar estudis de bateries de condensadors (energia reactiva) o instal·lacions fotovoltaiques (mesures precontractuals o execució d’encàrrec, Art. 6.1.b RGPD).',
            'Gestionar consultes generals i acords de col·laboració comercial amb professionals donats d’alta com a autònom (Art. 6.1.b i interès legítim professional, Art. 6.1.f RGPD).',
            'Complir obligacions legals fiscals, mercantils i d’atenció de drets (Art. 6.1.c RGPD).',
          ],
        },
        {
          id: 'destinataris-whatsapp',
          title: '4. Destinataris: col·laboradors tècnics especialitzats i ús de WhatsApp',
          paragraphs: [
            'No cedim ni venem les teves dades a tercers amb finalitats comercials. Únicament comuniquem les dades estrictament necessàries en els supòsits següents:',
          ],
          bullets: [
            'Col·laboradors tècnics especialitzats: si sol·licites un estudi o execució de bateria de condensadors o fotovoltaica, compartim les dades tècniques del teu subministrament (consum, CUPS, ubicació i contacte) amb els nostres col·laboradors tècnics especialitzats encarregats del dimensionament i la instal·lació.',
            'Comercialitzadores de llum o gas: únicament quan ens confirmes de manera expressa la contractació o canvi de tarifa amb la companyia escollida.',
            'Avís sobre el canal WhatsApp: si decideixes iniciar el contacte a través de WhatsApp (WhatsApp Ireland Limited / Meta), la transmissió de missatges i fitxers adjunts per aquesta aplicació es regeix addicionalment per les condicions i política de privacitat de WhatsApp, fet que pot implicar transferències internacionals gestionades per aquesta plataforma. Si prefereixes evitar aplicacions de missatgeria externa, pots contactar-nos per correu electrònic directe o trucada telefònica.',
          ],
        },
        {
          id: 'conservacio-drets-arsopl',
          title: '5. Terminis de conservació, drets ARSOPL i reclamació davant l’AEPD',
          paragraphs: [
            'Conservarem les teves dades durant el temps necessari per respondre a la teva consulta, fer el seguiment del subministrament contractat o mantenir vigent la relació de col·laboració, i posteriorment bloquejades durant els terminis de prescripció exigits per la normativa fiscal, civil i mercantil.',
            `Pots exercir gratuïtament els teus drets ARSOPL —accés, rectificació, supressió, oposició, limitació del tractament i portabilitat— així com retirar el teu consentiment en qualsevol moment escrivint a ${SITE_CONFIG.contact.email} o per correu postal a ${FULL_ADDRESS_CA}. Així mateix, tens dret a presentar una reclamació davant l’Agència Espanyola de Protecció de Dades (AEPD, www.aepd.es).`,
          ],
        },
      ],
      sidebarLinksTitle: 'Documentació legal i tècnica',
      sidebarContactTitle: 'Exercir drets ARSOPL',
      sidebarContactDescription:
        'Atenem directament qualsevol sol·licitud d’accés, rectificació, supressió o dubte de privacitat.',
    },
    cookies: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de desembre de 2026',
      summaryTitle: 'Fitxa tècnica d’emmagatzematge local (Art. 22.2 LSSI-CE)',
      facts: [
        { term: 'Galetes d’analítica', value: 'Cap (0 galetes)' },
        { term: 'Galetes publicitàries o de tercers', value: 'Cap (0 galetes)' },
        { term: 'Clau tècnica única', value: `${LANG_STORAGE_KEY} (localStorage)` },
        {
          term: 'Finalitat estricta',
          value: 'Recordar l’idioma triat manualment (català o espanyol)',
        },
        {
          term: 'Quan s’escriu',
          value: 'Només en prémer manualment el selector d’idioma; mai de manera passiva',
        },
        {
          term: 'Encaix legal',
          value: 'Exempta de consentiment i bàner (Art. 22.2 LSSI-CE i guia AEPD)',
        },
      ],
      sections: [
        {
          id: 'zero-galetes-seguiment',
          title: '1. Zero galetes d’analítica, publicitat o seguiment',
          paragraphs: [
            'A Iluro Energía apliquem un disseny de privacitat per defecte. Aquest lloc web no instal·la galetes pròpies ni de tercers amb finalitats estadístiques, publicitàries, de perfilat o seguiment entre llocs.',
            'Tampoc carreguem tipografies externes des de CDN de tercers (totes les fonts se serveixen en local juntament amb el lloc) ni incrustem ginys, mapes interactius o reproductors externs que dipositin rastrejadors.',
          ],
        },
        {
          id: 'emmagatzematge-tecnic-exempt',
          title: `2. Emmagatzematge local estrictament tècnic (${LANG_STORAGE_KEY})`,
          paragraphs: [
            `L’única informació persistent que pot emmagatzemar el teu navegador en visitar aquest web és la clau tècnica "${LANG_STORAGE_KEY}" a localStorage. No es tracta d’una galeta HTTP, per la qual cosa no s’envia automàticament a cap servidor en cada petició.`,
            `Aquesta clau només es desa quan prems de manera expressa i manual el selector d’idioma (Español / Català) per recordar la teva preferència lingüística en futures visites a la ruta arrel. D’acord amb l’article 22.2 de la LSSI-CE i els criteris de l’AEPD sobre emmagatzematge estrictament necessari per prestar un servei expressament sol·licitat per l’usuari, aquest mecanisme està exempt de bàner de consentiment.`,
          ],
        },
        {
          id: 'control-usuari-externs',
          title: '3. Com esborrar aquesta preferència i enllaços a plataformes externes',
          paragraphs: [
            `Pots revisar o eliminar en qualsevol moment la clau "${LANG_STORAGE_KEY}" des de les eines de privacitat o emmagatzematge del navegador. Si l’esborres, el web continuarà funcionant amb normalitat i detectarà l’idioma preferit configurat al teu navegador en entrar a la pàgina arrel.`,
            'Tingues en compte que en prémer un enllaç extern per obrir WhatsApp o consultar organismes oficials (com l’AEPD), abandones el nostre domini i passes a regir-te per la política de galetes d’aquest servei extern.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentació legal i tècnica',
      sidebarContactTitle: 'Consultes sobre privacitat tècnica',
      sidebarContactDescription:
        'Si tens qualsevol dubte sobre el funcionament sense galetes d’aquest lloc, pots consultar-nos directament.',
    },
    accessibility: {
      lastUpdatedIso: '2026-12-15',
      lastUpdatedDisplay: '15 de desembre de 2026',
      summaryTitle: 'Resum de conformitat i contacte d’accessibilitat',
      facts: [
        { term: 'Estàndard objectiu', value: 'WCAG 2.2 Nivell AA (W3C)' },
        { term: 'Idiomes etiquetats', value: 'Espanyol (lang="es") i Català (lang="ca")' },
        { term: 'Verificació tècnica', value: 'Vitest + Playwright + @axe-core/playwright' },
        { term: 'Correu d’incidències', value: SITE_CONFIG.contact.email },
        {
          term: 'Telèfon i WhatsApp',
          value: `${SITE_CONFIG.contact.landline} · ${SITE_CONFIG.contact.whatsappDisplay}`,
        },
        { term: 'Horari d’atenció', value: SITE_CONFIG.contact.hoursDisplay.ca },
      ],
      sections: [
        {
          id: 'compromis-wcag',
          title: '1. Compromís amb l’accessibilitat WCAG 2.2 Nivell AA',
          paragraphs: [
            `${SITE_CONFIG.legal.entityName} treballa per garantir l’accés universal al seu web en espanyol i català per a totes les persones, independentment de les seves capacitats tècniques, visuals, auditives, motores o cognitives, prenent com a referència les Pautes d’Accessibilitat per al Contingut Web WCAG 2.2 Nivell AA.`,
          ],
        },
        {
          id: 'mesures-implementades',
          title: '2. Mesures tècniques implementades en aquest lloc',
          paragraphs: [
            'L’arquitectura d’Iluro Energía s’ha dissenyat des de l’inici incorporant pràctiques verificables d’accessibilitat:',
          ],
          bullets: [
            'HTML5 semàntic amb regions clares (header, nav, main, aside, footer), un únic encapçalament H1 per pàgina, jerarquia estricta d’encapçalaments i llistes de definició (<dl>) per a fitxes tècniques.',
            'Paleta d’alt contrast verificada per a WCAG 2.2 AA: el groc corporatiu es reserva a fons i elements de marca amb text fosc, utilitzant tons de contrast AA per a enllaços sobre superfícies clares.',
            'Navegació completa per teclat amb enllaç «Saltar al contingut principal», anells de focus visibles de doble traç i marge de desplaçament (scroll-padding-top) perquè la capçalera fixa no oculti el focus.',
            'Àrees tàctils i interactives d’almenys 44 × 44 px en navegació i controls clau, superant el requisit mínim de 24 × 24 px de WCAG 2.2.',
            'Respecte automàtic a prefers-reduced-motion, reflux net fins a 320 px d’amplada sense desbordament horitzontal i taules de la Wiki desplaçables per teclat.',
            'Proves automatitzades contínues en Vitest i auditories d’accessibilitat en navegador real amb @axe-core/playwright.',
          ],
        },
        {
          id: 'contacte-barreres',
          title: '3. Comunicació de barreres i sol·licitud d’informació accessible',
          paragraphs: [
            `Si trobes qualsevol dificultat per accedir a una guia, factura orientativa o canal de contacte, o prefereixes que et facilitem qualsevol informació en format alternatiu, contacta’ns directament a ${SITE_CONFIG.contact.email}, al telèfon ${SITE_CONFIG.contact.landline} o per WhatsApp al ${SITE_CONFIG.contact.whatsappDisplay} (${SITE_CONFIG.contact.hoursDisplay.ca}).`,
            'Cada avís rebut es revisa de manera prioritària per corregir la barrera i oferir-te assistència directa sense esperes.',
          ],
        },
      ],
      sidebarLinksTitle: 'Documentació legal i tècnica',
      sidebarContactTitle: 'Canal directe d’accessibilitat',
      sidebarContactDescription:
        'Has detectat alguna barrera o necessites ajuda amb el web? Escriu-nos o truca’ns i ho revisem plegats.',
    },
  },
};

/**
 * Retrieve structured bilingual compliance copy for a given legal or accessibility page.
 */
export function getLegalDocumentContent(lang: Locale, pageKey: LegalPageKey): LegalDocumentContent {
  return LEGAL_DOCUMENTS[lang][pageKey];
}
