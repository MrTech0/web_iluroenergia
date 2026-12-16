import { SITE_CONFIG } from '@/config/site';
import type { SiteDictionary } from './types';

export const ca: SiteDictionary = {
  locale: 'ca',
  htmlLang: 'ca',
  hreflang: 'ca',
  languageName: 'Català',
  brandTagline: 'Consultoria energètica independent de principi a fi',
  switchLanguage: {
    label: 'Español',
    currentLabel: 'Català',
    ariaLabel: 'Canviar l’idioma a espanyol',
  },
  common: {
    skipToContent: 'Salta al contingut principal',
    mainNavLabel: 'Navegació principal',
    breadcrumbLabel: 'Ruta de navegació',
    homeBreadcrumbLabel: 'Inici',
    menuOpenLabel: 'Obre el menú de navegació',
    menuCloseLabel: 'Tanca el menú de navegació',
    freeStudyBadge: 'Estudi gratuït i sense compromís',
    simulationBadge: 'Exemple orientatiu / Simulació tipus',
    simulationDisclaimer:
      'Els imports mostrats són una simulació il·lustrativa basada en un supòsit habitual. El teu estalvi real depèn del consum, la tarifa actual i les condicions del subministrament.',
    simulationConceptHeader: 'Concepte revisat',
    simulationDetailHeader: 'Referència orientativa',
    spainCoverageBadge: 'Operativa a tota Espanya · Seu a Mataró',
    hoursPrefix: 'Horari d’atenció:',
    whatsappActionLabel: 'Escriure per WhatsApp',
    emailActionLabel: 'Enviar correu electrònic',
    phoneActionLabel: 'Trucar per telèfon',
    copyEmailLabel: 'Copia el correu',
    emailCopiedAnnouncement: 'Correu info@iluroenergia.com copiat al porta-retalls.',
    copyEmailErrorAnnouncement: 'No s’ha pogut copiar automàticament; copia info@iluroenergia.com.',
  },
  nav: {
    home: 'Inici',
    services: 'Serveis',
    analysis: 'Anàlisi de factures',
    capacitors: 'Bateries de condensadors',
    solar: 'Fotovoltaica',
    prices: 'Preu Avui',
    about: 'Nosaltres',
    wiki: 'Wiki',
    partners: 'Col·laboradors',
    contact: 'Contacte',
    primaryCta: 'Revisar factura',
  },
  footer: {
    summary:
      'Consultoria energètica independent per a pimes i particulars a tota Espanya. Analitzem les teves factures de llum i gas i t’acompanyem de principi a fi.',
    coverageNote: 'Atenció directa des de Mataró per a empreses i llars de tota Espanya.',
    servicesHeading: 'Serveis',
    companyHeading: 'Iluro Energía',
    contactHeading: 'Contacte directe',
    legalHeading: 'Informació legal',
    hoursLabel: 'Horari',
    addressLabel: 'Adreça',
    legalLabels: {
      legal: 'Avís legal',
      privacy: 'Privacitat',
      cookies: 'Galetes i emmagatzematge',
      accessibility: 'Accessibilitat',
    },
    noCookiesStatement:
      'Aquest lloc no utilitza galetes d’analítica ni publicitat. Només desa la teva preferència d’idioma si la selecciones manualment.',
    copyrightSuffix: 'Tots els drets reservats.',
  },
  pages: {
    home: {
      title: 'Iluro Energía | Consultoria energètica per a pimes i particulars a Espanya',
      description:
        'Anàlisi gratuïta i sense compromís de factures de llum i gas com a consultoria independent multicomercialitzadora. Estudi de bateries de condensadors i fotovoltaica a tota Espanya.',
    },
    analysis: {
      title: 'Anàlisi gratuïta de factures de llum i gas | Iluro Energía',
      description:
        'Revisem la teva factura d’electricitat o gas sense cost ni compromís. Consultoria independent multicomercialitzadora per a pimes i particulars a Espanya.',
    },
    capacitors: {
      title: 'Estudi de bateries de condensadors i energia reactiva | Iluro Energía',
      description:
        'Elimina penalitzacions per energia reactiva a la teva pime o negoci. Estudi inicial gratuït i dimensionament amb col·laboradors tècnics especialitzats.',
    },
    solar: {
      title: 'Estudi honest de fotovoltaica per a pimes i llars | Iluro Energía',
      description:
        'Estudi gratuït i sense compromís de plaques solars a tota Espanya. Valorem amb claredat si et surt rendible o no i t’acompanyem en tot el procés.',
    },
    prices: {
      title: 'Preu del MWh avui a Espanya (OMIE i PVPC) | Iluro Energía',
      description:
        'Consulta el preu mitjà diari, mínim i màxim del MWh a Espanya avui i demà al mercat majorista (OMIE) i la tarifa regulada PVPC. Dades oficials de REE i OMIE.',
    },
    about: {
      title: 'Nosaltres i mètode de principi a fi | Iluro Energía',
      description:
        'Coneix com treballa Iluro Energía des de Mataró per a tota Espanya: tracte proper, agilitat de resposta, independència multicomercialitzadora i acompanyament continu.',
    },
    partners: {
      title: 'Col·laboradors comercials independents | Iluro Energía',
      description:
        'Col·labora amb Iluro Energía com a comercial independent amb comissions en llum, gas, bateries de condensadors i fotovoltaica. Únic requisit: estar donat d’alta com a autònom.',
    },
    wiki: {
      title: 'Wiki d’Energia: guies clares sobre llum, gas, reactiva i solar | Iluro Energía',
      description:
        'Aprèn sense argot què és el CUPS, la potència contractada, l’energia reactiva, el PVPC enfront del mercat lliure i quan compensa instal·lar plaques solars.',
    },
    contact: {
      title: 'Contacte directe sense formularis | Iluro Energía',
      description: `Envia’ns la teva factura o consulta per WhatsApp, correu electrònic o telèfon (${SITE_CONFIG.contact.whatsappDisplay} · ${SITE_CONFIG.contact.email} · ${SITE_CONFIG.contact.hours}). Atenció a tota Espanya.`,
    },
    legal: {
      title: 'Avís Legal | Iluro Energía',
      description:
        'Dades identificatives d’acord amb l’article 10 de la LSSI-CE, condicions d’ús i abast informatiu dels continguts d’Iluro Energía.',
    },
    privacy: {
      title: 'Política de Privacitat | Iluro Energía',
      description:
        'Informació sobre el tractament de dades personals en consultes directes per WhatsApp, correu o telèfon d’acord amb l’RGPD i la LOPDGDD.',
    },
    cookies: {
      title: 'Política de Galetes i Emmagatzematge Local | Iluro Energía',
      description:
        'Confirmació transparent d’absència de galetes d’analítica o publicitat i detall de l’emmagatzematge local estrictament tècnic per a l’idioma.',
    },
    accessibility: {
      title: 'Declaració d’Accessibilitat WCAG 2.2 AA | Iluro Energía',
      description:
        'Compromís d’Iluro Energía amb l’accessibilitat digital WCAG 2.2 Nivell AA i canals directes per comunicar qualsevol barrera.',
    },
  },
  hero: {
    eyebrow: 'Consultoria energètica independent · Pimes i particulars a tota Espanya',
    title: 'Entén la teva factura, paga el preu just i oblida’t de la paperassa.',
    subtitle:
      'Revisem gratuïtament i sense compromís els teus subministraments de llum i gas amb total independència multicomercialitzadora, i coordinem estudis de bateries de condensadors i fotovoltaica amb acompanyament de principi a fi.',
    primaryCta: 'Enviar factura per canal directe',
    secondaryCta: 'Veure com treballem',
    trustHighlights: [
      'Estudis inicials gratuïts i sense compromís',
      'Tracte proper, resposta àgil i un mateix interlocutor',
      'Consultoria independent multicomercialitzadora',
    ],
  },
  audienceSplit: {
    heading: 'Solucions clares per a empreses i llars',
    subheading:
      'No cal que desxifris peatges ni sigles tècniques: ens envies la teva factura i nosaltres la traduïm en opcions reals i entenedores.',
    pymes: {
      badge: 'Pimes, comerços i indústria',
      title: 'Control de costos en llum, gas, reactiva i autoconsum',
      description:
        'Optimitzem potències contractades, comparem condicions entre múltiples comercialitzadores, detectem recàrrecs per energia reactiva i avaluem si l’autoconsum solar aporta retorn a la teva activitat.',
      bullets: [
        'Revisió integral de subministraments elèctrics i de gas sense compromís',
        'Detecció de penalitzacions per reactiva i estudi de bateria de condensadors',
        'Seguiment continu després del canvi de tarifa o instal·lació',
      ],
      ctaLabel: 'Consultar com a pime',
    },
    particulares: {
      badge: 'Particulars i habitatges',
      title: 'Paga el que correspon a casa sense lletra petita',
      description:
        'Comprovem si la teva tarifa actual de llum o gas s’ajusta al teu horari real de consum i t’ajudem a decidir amb honestedat si instal·lar plaques solars té sentit al teu habitatge.',
      bullets: [
        'Explicació en llenguatge planer de potència, consum i impostos',
        'Comparativa independent sense lligams amb una única companyia',
        'Estudi solar transparent: et diem si et compensa o si val més esperar',
      ],
      ctaLabel: 'Consultar com a particular',
    },
  },
  pillars: {
    heading: 'Tres àrees clares i un acompanyament continu',
    subheading:
      'Combinem gestió pròpia i independent en llum i gas amb col·laboradors tècnics especialitzats quan cal enginyeria o instal·lació.',
    analysis: {
      badge: 'Gestió 100 % pròpia',
      title: 'Anàlisi de factures de llum i gas',
      audienceTag: 'Pimes i particulars · Tota Espanya',
      deliveryModelTag: 'Execució directa per Iluro Energía (multicomercialitzadora)',
      description:
        'Auditem la teva factura actual sense cost ni compromís, detectem sobrecostos en potència, energia o serveis afegits i comparem alternatives reals entre múltiples comercialitzadores.',
      highlights: [
        'Independència multicomercialitzadora sense biaix cap a una sola elèctrica',
        'Gestió integral d’altes, canvis i seguiment posterior',
        'Només ens calen fotos o PDF de la teva factura per WhatsApp o correu',
      ],
      ctaLabel: 'Veure anàlisi de factures',
    },
    capacitors: {
      badge: 'Estalvi en recàrrecs',
      title: 'Bateries de condensadors',
      audienceTag: 'Principalment pimes i negocis · Tota Espanya',
      deliveryModelTag: 'Amb col·laboradors tècnics especialitzats + acompanyament Iluro',
      description:
        'Si a la teva factura apareix el concepte d’energia reactiva, estàs pagant una penalització evitable. Avaluem el teu cas gratuïtament i coordinem dimensionament i instal·lació amb especialistes.',
      highlights: [
        'Revisió gratuïta dels termes d’energia reactiva a la factura',
        'Dimensionament i instal·lació mitjançant col·laboradors tècnics qualificats',
        'Iluro Energía t’acompanya des de l’estudi inicial fins a la posada en marxa',
      ],
      ctaLabel: 'Veure bateries de condensadors',
    },
    solar: {
      badge: 'Decisió amb xifres clares',
      title: 'Estudi de fotovoltaica',
      audienceTag: 'Pimes i particulars · Tota Espanya',
      deliveryModelTag: 'Amb col·laboradors tècnics especialitzats + acompanyament Iluro',
      description:
        'Fem un estudi de rendibilitat gratuït i sense compromís. Si els números no acompanyen per orientació, ombres o baix consum, t’ho diem obertament abans que inverteixis.',
      highlights: [
        'Avaluació honesta de viabilitat: et diem si et compensa o no',
        'Disseny tècnic i instal·lació amb col·laboradors especialitzats de confiança',
        'Acompanyament complet en tràmits, compensació d’excedents i seguiment',
      ],
      ctaLabel: 'Veure estudi fotovoltaic',
    },
  },
  method: {
    heading: 'El nostre mètode de principi a fi',
    subheading:
      'Sense formularis llargs ni centraletes impersonals: un procés àgil en quatre passos on sempre saps en quin punt es troba la teva gestió.',
    diagramAriaLabel: 'Procés de treball d’Iluro Energía en quatre fases contínues',
    steps: [
      {
        number: '01',
        title: 'Ens envies la factura',
        detail:
          'Envia’ns una foto o PDF per WhatsApp o correu electrònic, o truca’ns directament de dilluns a divendres en horari de 08:00 a 14:00.',
      },
      {
        number: '02',
        title: 'Estudi gratuït real',
        detail:
          'Revisem potència, consums, reactiva i condicions amb criteri independent i sense compromís.',
      },
      {
        number: '03',
        title: 'Proposta i gestió',
        detail:
          'Gestionem el canvi en llum/gas o coordinem els col·laboradors tècnics si necessites equip o solar.',
      },
      {
        number: '04',
        title: 'Acompanyament continu',
        detail:
          'Seguim amb tu després del canvi o instal·lació per validar les primeres factures i resoldre qualsevol dubte.',
      },
    ],
  },
  whyIluro: {
    heading: 'Per què treballar amb Iluro Energía',
    subheading:
      'Vam néixer a Mataró atenent per recomanació directa i mantenim exactament aquesta manera de treballar a tota Espanya.',
    reasons: [
      {
        title: 'Tracte proper i directe',
        description:
          'Parles amb persones que coneixen el teu cas per WhatsApp, correu o telèfon, sense respostes automàtiques ni guions tancats.',
      },
      {
        title: 'Agilitat en resposta i tràmit',
        description:
          'Revisem la teva documentació ràpidament i ens encarreguem de les gestions administratives perquè no perdis hores al telèfon.',
      },
      {
        title: 'Independència multicomercialitzadora',
        description:
          'En llum i gas comparem opcions de diferents comercialitzadores per cercar l’estructura de preus que encaixa amb la teva corba real.',
      },
      {
        title: 'Honestedat abans de contractar o instal·lar',
        description:
          'Si la teva tarifa ja és competitiva o si una instal·lació fotovoltaica no et resulta rendible, t’ho diem amb total claredat.',
      },
    ],
  },
  wikiPreview: {
    heading: 'Wiki d’Energia en llenguatge senzill',
    subheading:
      'Guies pràctiques per entendre la teva factura, l’energia reactiva i l’autoconsum sense perdre’t entre tecnicismes.',
    viewAllLabel: 'Explorar tota la Wiki',
    readArticleLabel: 'Llegir guia',
    minuteReadSuffix: 'min de lectura',
  },
  homeFaq: {
    heading: 'Preguntes freqüents',
    subheading: 'Resolem els dubtes habituals abans d’enviar-nos la primera factura.',
    items: [
      {
        id: 'faq-free',
        question: 'L’estudi inicial té cap cost o compromís de contractació?',
        answer:
          'No. Tots els nostres estudis inicials (anàlisi de factures de llum i gas, revisió d’energia reactiva i estudi previ de fotovoltaica) són gratuïts i sense compromís. Si després d’explicar-te les xifres decideixes no fer canvis, no tens cap cost.',
      },
      {
        id: 'faq-scope',
        question: 'Treballeu només a Mataró o ateneu a tota Espanya?',
        answer:
          'La nostra seu és a Mataró (Barcelona), però atenem pimes i particulars de tota Espanya. La revisió de factures i els tràmits de subministrament es fan de manera àgil a distància, i coordinem instal·lacions tècniques a tot el territori.',
      },
      {
        id: 'faq-model',
        question: 'Feu directament tots els serveis o compteu amb col·laboradors?',
        answer:
          'La consultoria i gestió de contractes d’electricitat i gas l’executa íntegrament Iluro Energía de manera independent i multicomercialitzadora. Per a bateries de condensadors i instal·lacions fotovoltaiques treballem amb col·laboradors tècnics especialitzats, mantenint nosaltres l’acompanyament amb tu de principi a fi.',
      },
      {
        id: 'faq-send',
        question: 'Què necessito enviar perquè reviseu la meva factura?',
        answer:
          'N’hi ha prou amb una foto nítida o el PDF de la teva última factura de llum o gas (on es vegin les dades de potència, consum, preus i codi CUPS). No cal omplir formularis: la pots enviar per WhatsApp o per correu electrònic.',
      },
    ],
  },
  partnersTeaser: {
    eyebrow: 'Xarxa de col·laboradors comercials',
    heading: 'Treballes com a comercial independent? Col·labora amb nosaltres',
    description:
      'Oferim un model transparent amb comissions en tots quatre àmbits: llum, gas, bateries de condensadors i fotovoltaica, amb suport tècnic i agilitat administrativa des d’Iluro Energía.',
    requirementHighlight: 'Únic requisit: estar donat d’alta com a autònom.',
    ctaLabel: 'Veure condicions de col·laboració',
  },
  directContactBanner: {
    heading: 'Prefereixes que revisem la teva factura o cas sense compromís?',
    description:
      'Tria el teu perfil i el motiu de consulta per obrir WhatsApp o correu amb el missatge preparat, o truca’ns directament de dilluns a divendres en horari de 08:00 a 14:00.',
    privacyNote: 'En contactar-nos tractem les teves dades únicament per atendre la teva consulta.',
    privacyLinkLabel: 'Consultar política de privacitat',
  },
  servicePages: {
    analysis: {
      eyebrow: 'Servei propi · Consultoria multicomercialitzadora',
      title: 'Anàlisi gratuïta de factures de llum i gas',
      lead: 'Traduïm la teva factura línia a línia, detectem sobrecostos ocults i comparem ofertes reals per a pimes i particulars a tota Espanya.',
      audienceBadge: 'Per a pimes i particulars · Tota Espanya',
      deliveryModelTitle: 'Execució 100 % directa per Iluro Energía',
      deliveryModelDescription:
        'Aquest servei el fa íntegrament el nostre equip com a consultoria energètica independent multicomercialitzadora. No depenem d’una sola companyia: comparem condicions reals de llum i gas i ens ocupem de principi a fi.',
      whatWeCheckTitle: 'Què revisem a la teva factura',
      whatWeCheckItems: [
        'Potència contractada per períodes enfront de la teva demanda màxima real per evitar pagar fix de més.',
        'Preu del kWh d’energia, indexat o fix, i si la tarifa encaixa amb els teus horaris de consum.',
        'Serveis addicionals, manteniments no sol·licitats o clàusules de permanència vigents.',
        'Descomptes caducats i oportunitats reals en subministraments de gas natural per a llar o negoci.',
      ],
      whatToSendTitle: 'Què enviar-nos en 30 segons',
      whatToSendItems: [
        'Última factura d’electricitat i/o gas en PDF o fotos llegibles de totes les pàgines.',
        'Indica’ns si busques optimitzar un negoci (pime) o un habitatge particular.',
        'Si tens horari preferent de contacte dins la nostra franja 08:00–14:00.',
      ],
      simulation: {
        title: 'Simulació il·lustrativa d’optimització en factura elèctrica',
        scenario:
          'Escenari tipus de petit comerç amb potència sobredimensionada i tarifa desactualitzada',
        rows: [
          {
            label: 'Potència contractada revisada',
            value: 'Ajust de 17,3 kW a 13,8 kW segons maxímetre',
          },
          {
            label: 'Serveis afegits prescindibles',
            value: 'Detecció de quota mensual no utilitzada',
          },
          {
            label: 'Estructura de preu energia',
            value: 'Comparativa multicomercialitzadora sense permanència oculta',
          },
          { label: 'Cost de l’estudi inicial', value: '0 € (gratuït i sense compromís)' },
        ],
        note: 'Exemple il·lustratiu per explicar quins conceptes revisem. No representa una garantia prèvia d’estalvi.',
      },
      faqHeading: 'Dubtes habituals sobre l’anàlisi de factures',
      faqs: [
        {
          id: 'analysis-faq-1',
          question: 'Canvieu el comptador o hi ha talls de subministrament en canviar de tarifa?',
          answer:
            'No. El subministrament físic continua arribant per la mateixa distribuïdora sense talls ni obres. Només s’optimitzen els paràmetres contractuals o la comercialitzadora que factura.',
        },
        {
          id: 'analysis-faq-2',
          question: 'Reviseu tant factures de llum com de gas?',
          answer:
            'Sí. Analitzem contractes d’electricitat (baixa i alta tensió per a pimes, i tarifes domèstiques per a particulars) i de gas natural, estudiant cada subministrament amb detall.',
        },
      ],
      ctaHeading: 'Envia’ns la teva factura per revisar-la gratis',
      ctaDescription:
        'Selecciona si ets pime o particular i envia’ns la factura per WhatsApp o correu electrònic.',
    },
    capacitors: {
      eyebrow: 'Eficiència per a negocis · Eliminació de reactiva',
      title: 'Bateries de condensadors',
      lead: 'Identifiquem recàrrecs per energia reactiva a la teva factura elèctrica i coordinem la solució tècnica adequada amb col·laboradors especialitzats.',
      audienceBadge: 'Enfocat principalment a pimes i negocis · Tota Espanya',
      deliveryModelTitle: 'Estudi inicial gratuït + col·laboradors tècnics especialitzats',
      deliveryModelDescription:
        'Iluro Energía revisa les teves factures sense cost per detectar penalitzacions per energia reactiva. L’estudi tècnic en detall, dimensionament i instal·lació es fan mitjançant col·laboradors tècnics especialitzats, amb el nostre acompanyament de principi a fi.',
      whatWeCheckTitle: 'Quan convé estudiar una bateria de condensadors',
      whatWeCheckItems: [
        'Quan apareix el concepte «energia reactiva» o «cosinus de phi» amb recàrrec mensual a la factura.',
        'Tallers, naus industrials, cambres frigorífiques, hostaleria, comerços amb motors o climatització intensiva.',
        'Necessitat de dimensionar la potència reactiva (kVAr) correcta i evitar tant infracompensació com problemes capacitius.',
      ],
      whatToSendTitle: 'Què necessitem per valorar el teu cas',
      whatToSendItems: [
        'Les últimes 2 o 3 factures elèctriques on figuri el detall d’energia reactiva per períodes.',
        'Activitat aproximada del local o nau i localitat on es troba el subministrament.',
        'Telèfon o WhatsApp de contacte per coordinar la valoració tècnica gratuïta.',
      ],
      simulation: {
        title: 'Simulació il·lustrativa de penalització per energia reactiva',
        scenario: 'Escenari tipus de taller o pime amb motors i maquinària de climatització',
        rows: [
          {
            label: 'Recàrrec orientatiu observat a factura',
            value: 'Penalització recurrent per factor de potència < 0,95',
          },
          {
            label: 'Diagnòstic inicial en factura',
            value: 'Gratuït i sense compromís per Iluro Energía',
          },
          {
            label: 'Dimensionament i instal·lació',
            value: 'Equip ajustat a kVAr amb col·laborador tècnic especialitzat',
          },
          {
            label: 'Resultat tècnic cercat',
            value: 'Compensar la reactiva inductiva per eliminar recàrrecs futurs',
          },
        ],
        note: 'Els imports i terminis d’amortització depenen de cada corba de càrrega i s’han de confirmar mitjançant estudi tècnic sobre les teves factures reals.',
      },
      faqHeading: 'Dubtes sobre energia reactiva i bateries',
      faqs: [
        {
          id: 'cap-faq-1',
          question: 'Un particular acostuma a necessitar bateria de condensadors?',
          answer:
            'En la gran majoria d’habitatges particulars no es factura energia reactiva. Aquest servei s’orienta principalment a pimes, comerços, oficines grans i naus industrials amb maquinària inductiva.',
        },
        {
          id: 'cap-faq-2',
          question: 'Qui fa la instal·lació elèctrica?',
          answer:
            'El dimensionament i la instal·lació física els executen col·laboradors tècnics especialitzats i autoritzats, mentre Iluro Energía supervisa el procés, verifica l’eliminació del recàrrec en les factures següents i t’acompanya de principi a fi.',
        },
      ],
      ctaHeading: 'Comprova gratis si pagues energia reactiva',
      ctaDescription:
        'Envia’ns una factura recent i revisarem sense compromís si hi ha marge d’estalvi eliminant recàrrecs.',
    },
    solar: {
      eyebrow: 'Autoconsum amb criteri honest',
      title: 'Estudi fotovoltaic per a pimes i llars',
      lead: 'Estudiem gratuïtament i sense compromís la rendibilitat real d’instal·lar plaques solars. Si no et compensa, t’ho diem amb total franquesa.',
      audienceBadge: 'Per a pimes i particulars · Tota Espanya',
      deliveryModelTitle: 'Valoració honesta + col·laboradors tècnics especialitzats',
      deliveryModelDescription:
        'Analitzem el teu perfil de consum horari i el potencial de la teva coberta sense compromís. Quan el projecte és viable, el disseny tècnic, dimensionament i instal·lació es recolzen en col·laboradors tècnics especialitzats, mantenint-te acompanyat per Iluro Energía de principi a fi.',
      whatWeCheckTitle: 'Què analitzem per dir-te si et compensa o no',
      whatWeCheckItems: [
        'Corba de consum real enfront de les hores de generació solar (no tots els consums amortitzen igual).',
        'Superfície útil disponible, orientació, inclinació i possibles ombres a la coberta.',
        'Comparativa entre l’estalvi estimat amb la tarifa actual i alternatives optimitzades sense instal·lació.',
        'Tràmits de legalització, compensació d’excedents i adaptació posterior del contracte elèctric.',
      ],
      whatToSendTitle: 'Què enviar-nos per començar l’estudi',
      whatToSendItems: [
        'La teva última factura elèctrica (o l’històric anual de consum si en disposes).',
        'Adreça aproximada o referència cadastral per valorar orientació i superfície de teulada.',
        'Indicació de si ets empresa (pime) o habitatge particular.',
      ],
      simulation: {
        title: 'Simulació il·lustrativa d’estudi fotovoltaic honest',
        scenario: 'Comparativa orientativa per decidir amb dades reals abans d’invertir',
        rows: [
          { label: 'Estudi de viabilitat i consum', value: '0 € (gratuït i sense compromís)' },
          {
            label: 'Criteri de recomanació',
            value: 'T’indiquem clarament si el retorn compensa o si val més esperar',
          },
          {
            label: 'Enginyeria i instal·lació',
            value: 'Amb col·laboradors tècnics especialitzats i homologats',
          },
          {
            label: 'Ajust posterior de tarifa',
            value: 'Revisió inclosa de compensació d’excedents per Iluro Energía',
          },
        ],
        note: 'Cada coberta i horari d’ús és diferent: mai prometem retorns genèrics sense estudiar el teu consum real.',
      },
      faqHeading: 'Preguntes freqüents sobre fotovoltaica',
      faqs: [
        {
          id: 'solar-faq-1',
          question: 'De debò em direu si no em surt rendible instal·lar plaques?',
          answer:
            'Sí. El nostre negoci principal també inclou optimitzar la teva tarifa elèctrica sense obres: si pel teu baix consum, ombres o ús nocturn la fotovoltaica no té sentit financer, preferim dir-t’ho clarament i ajudar-te a pagar menys a la factura actual.',
        },
        {
          id: 'solar-faq-2',
          question: 'També reviseu la tarifa de compensació d’excedents després d’instal·lar?',
          answer:
            'Sí. Aquest és precisament un dels punts clau del nostre acompanyament de principi a fi: ajustar potències i triar una comercialitzadora que valori bé els teus excedents.',
        },
      ],
      ctaHeading: 'Sol·licita el teu estudi fotovoltaic gratuït',
      ctaDescription:
        'Envia’ns la teva factura i ubicació aproximada per valorar amb claredat si l’autoconsum té sentit per a tu.',
    },
  },
  aboutPage: {
    eyebrow: 'Qui som i com treballem',
    title: 'Consultoria propera, àgil i transparent de principi a fi',
    lead: 'Des de Mataró treballem per a pimes i particulars de tota Espanya que busquen respostes clares, seguiment real i zero complicacions als seus contractes d’energia.',
    storyTitle: 'De la recomanació boca-orella a una consulta directa i honesta',
    storyParagraphs: [
      'Iluro Energía ha crescut històricament gràcies a clients satisfets que ens recomanaven a altres negocis, familiars i coneguts. Aquesta trajectòria marca la nostra manera de treballar: no prometem estalvis impossibles ni desapareixem després de signar un contracte.',
      'Creiem que ningú hauria de necessitar coneixements tècnics per saber si paga un preu just per la llum o el gas, ni si una bateria de condensadors o una instal·lació solar realment li resultarà rendible.',
    ],
    modelTitle: 'Un model clar: gestió pròpia on aportem valor i enginyeria aliada on cal',
    modelIntro:
      'Expliquem amb total transparència què executem internament i en quins projectes ens recolzem en especialistes tècnics.',
    modelDirect: {
      title: 'Consultoria multicomercialitzadora de llum i gas',
      badge: '100 % execució pròpia',
      description:
        'Analitzem factures, comparem múltiples comercialitzadores de manera independent, gestionem canvis o altes i supervisem la facturació posterior directament des d’Iluro Energía.',
    },
    modelPartners: {
      title: 'Bateries de condensadors i fotovoltaica',
      badge: 'Col·laboradors tècnics especialitzats',
      description:
        'Fem la valoració inicial gratuïta i t’acompanyem durant tota l’operació, mentre el dimensionament i la instal·lació física els executen col·laboradors tècnics qualificats.',
    },
    valuesTitle: 'Allò que ens defineix cada dia',
    values: [
      {
        title: 'Tracte proper',
        description:
          'Comunicació directa per WhatsApp, correu i telèfon amb persones que segueixen el teu cas personalment.',
      },
      {
        title: 'Agilitat real',
        description:
          'Respostes clares i ràpides per no bloquejar la teva empresa ni fer-te perdre matins sencers al telèfon.',
      },
      {
        title: 'Acompanyament continu',
        description:
          'T’acompanyem abans, durant i després de cada tràmit o projecte per comprovar que allò acordat es reflecteix a la teva factura.',
      },
    ],
    ctaHeading: 'Parlem sobre el teu subministrament actual?',
    ctaDescription:
      'Envia’ns la teva factura o dubte sense compromís i et respondrem amb claredat dins el nostre horari d’atenció.',
  },
  partnersPage: {
    eyebrow: 'Col·laboradors comercials independents',
    title: 'Genera comissions amb el suport tècnic i administratiu d’Iluro Energía',
    lead: 'Si tens cartera o facilitat de tracte amb pimes i particulars a Espanya, col·labora amb nosaltres en tots quatre àmbits energètics sense carregar amb la gestió de back-office.',
    requirementBadge: 'Únic requisit imprescindible: estar donat d’alta com a autònom',
    requirementTitle: 'Condicions clares des del primer dia',
    requirementBody:
      'No exigim estructures complexes ni quotes d’accés. L’únic requisit formal per col·laborar i facturar les teves comissions és estar donat d’alta com a autònom a Espanya.',
    scopesTitle: 'Comissions en els 4 àmbits de servei',
    scopesIntro:
      'Cada contacte o client que aportis pot comissionar en qualsevol de les nostres quatre línies de negoci:',
    scopes: [
      {
        title: '1. Subministraments de llum',
        description:
          'Contractes d’electricitat per a pimes, comerços, comunitats i particulars a tota Espanya.',
      },
      {
        title: '2. Subministraments de gas',
        description: 'Optimització i contractació de gas natural per a negocis i habitatges.',
      },
      {
        title: '3. Bateries de condensadors',
        description:
          'Detecció d’energia reactiva en empreses amb estudi tècnic i execució mitjançant els nostres col·laboradors especialitzats.',
      },
      {
        title: '4. Instal·lacions fotovoltaiques',
        description:
          'Estudis d’autoconsum solar viables per a pimes i particulars amb acompanyament integral.',
      },
    ],
    supportTitle: 'Com et donem suport com a col·laborador',
    supportItems: [
      'Estudis ràpids i comparatives multicomercialitzadora perquè presentis propostes sòlides.',
      'Suport administratiu complet en tramitació, seguiment i resolució d’incidències.',
      'Coordinació tècnica amb especialistes quan el client necessita una bateria de condensadors o energia solar.',
    ],
    faqHeading: 'Preguntes freqüents per a futurs col·laboradors',
    faqs: [
      {
        id: 'partner-faq-1',
        question: 'Què necessito exactament per començar a col·laborar?',
        answer:
          'Estar donat d’alta com a autònom per poder emetre factura per les comissions meritades i comptar amb activitat comercial ètica i transparent orientada a pimes o particulars.',
      },
      {
        id: 'partner-faq-2',
        question: 'Puc aportar operacions a tota Espanya?',
        answer:
          'Sí. Igual que el nostre servei al client final, la xarxa de col·laboradors pot operar amb empreses i habitatges a qualsevol punt d’Espanya.',
      },
    ],
    ctaHeading: 'Escriu-nos i t’expliquem l’acord de col·laboració',
    ctaDescription:
      'Contacta directament amb el perfil de Col·laborador preparat per WhatsApp o correu electrònic.',
  },
  wikiPage: {
    eyebrow: 'Educació energètica pràctica',
    title: 'Wiki d’Energia: entén la teva factura sense tecnicismes',
    lead: 'Guies breus i directes sobre llum, gas, energia reactiva i fotovoltaica per prendre millors decisions a la teva empresa o a casa.',
    filter: {
      audienceLabel: 'Perfil',
      categoryLabel: 'Tema',
      allCategoriesLabel: 'Tots',
      audiences: {
        todos: 'Tots',
        pymes: 'Pimes',
        particulares: 'Particulars',
      },
      categories: {
        facturas: 'Factures',
        reactiva: 'Reactiva',
        solar: 'Solar',
        mercado: 'Mercat',
      },
      resultsCountSingular: 'guia trobada',
      resultsCountPlural: 'guies trobades',
      emptyStateText: 'No hi ha guies que coincideixin amb aquesta combinació de filtres.',
      resetLabel: 'Veure totes les guies',
    },
    article: {
      summaryHeading: 'En resum',
      readingTimeUnit: 'min de lectura',
      publishedLabel: 'Publicat:',
      updatedLabel: 'Actualitzat:',
      backToWikiLabel: 'Tornar a la Wiki',
      faqHeading: 'Preguntes freqüents sobre aquesta guia',
      ctaHeading: 'Prefereixes que revisem la teva factura gratis per tu?',
      ctaDescription:
        'Si després de llegir la guia prefereixes que analitzem les teves xifres reals sense compromís, envia’ns la factura per canal directe.',
      ctaButtonLabel: 'Anar a contacte directe',
    },
  },
  contactRouter: {
    heading: 'Contacte directe a l’instant',
    subheading:
      'Tria qui ets i què necessites: preparem el missatge a WhatsApp o correu perquè no hagis de pensar què escriure.',
    profileLabel: '1. El teu perfil',
    profiles: {
      pyme: 'Pime / Negoci',
      particular: 'Particular / Llar',
      colaborador: 'Col·laborador (autònom)',
    },
    topicLabel: '2. Tema principal',
    topics: {
      factura: 'Revisió factura llum / gas',
      reactiva: 'Bateria de condensadors',
      fotovoltaica: 'Estudi fotovoltaic',
      colaboracion: 'Col·laboració comercial',
      general: 'Consulta general',
    },
    whatsappLabel: 'Obrir WhatsApp amb missatge llest',
    emailLabel: 'Obrir correu electrònic',
    copyEmailLabel: 'Copiar adreça de correu',
    emailCopiedLabel: 'Correu copiat',
    phoneLabel: 'Trucar per telèfon',
    hoursLabel: 'Horari d’atenció',
    privacyNote:
      'Sense formularis ni pujada de fitxers a servidors externs. En escriure’ns acceptes la nostra',
    privacyLinkLabel: 'política de privacitat',
  },
  contactPage: {
    eyebrow: 'Canals directes · Zero fricció',
    title: 'Parlem directament sobre la teva factura o projecte',
    lead: 'Tal com atenem els nostres clients de sempre: sense formularis llargs, amb resposta propera i àgil per WhatsApp, correu electrònic o telèfon.',
    channelsHeading: 'Dades de contacte verificades',
    emailFieldLabel: 'Correu electrònic',
    phoneFieldLabel: 'Telèfon',
    hoursLabel: 'Horari d’atenció al client',
    addressLabel: 'Oficina a Mataró (operativa a tota Espanya)',
    checklistTitle: 'Què enviar-nos per començar en 30 segons',
    checklistLead:
      'No cal interpretar cap concepte tècnic abans d’escriure’ns. Si ja tens a mà aquestes dades, agilitzem l’estudi:',
    checklistItems: [
      'Foto clara o PDF de la teva última factura de llum i/o gas.',
      'Indica’ns si el subministrament correspon a una pime o a un habitatge particular.',
      'Si ens escrius per fotovoltaica o reactiva, explica’ns breument la teva localitat o activitat.',
    ],
    noFormsNotice:
      'Per privacitat i agilitat, aquest web no emmagatzema formularis ni documents en servidors propis: envies la teva informació directament pel canal que triïs.',
  },
  legalPages: {
    lastUpdatedLabel: 'Última actualització:',
    pendingNotice:
      'Nota preproducció: els camps fiscals i registrals marcats entre claudàtors es completaran amb les dades definitives abans de publicar al domini final.',
    sidebarLandmarkLabel: 'Informació legal i contacte',
    legal: {
      eyebrow: 'Compliment LSSI-CE',
      title: 'Avís Legal',
      lead: 'Informació identificativa del titular del lloc web, condicions d’accés i caràcter informatiu de la Wiki i exemples orientatius.',
    },
    privacy: {
      eyebrow: 'RGPD i LOPDGDD',
      title: 'Política de Privacitat',
      lead: 'Transparència sobre com tractem les dades que ens envies voluntàriament per WhatsApp, correu electrònic o telèfon per estudiar el teu subministrament.',
    },
    cookies: {
      eyebrow: 'Article 22.2 LSSI-CE · Zero seguiment',
      title: 'Política de Galetes i Emmagatzematge Local',
      lead: 'Aquest lloc web no utilitza galetes analítiques, publicitàries ni de seguiment de tercers.',
      zeroCookiesBadge: '0 galetes d’analítica o publicitat',
      storageKeyLabel: 'Única dada tècnica exempta en emmagatzematge local',
    },
    accessibility: {
      eyebrow: 'Compromís WCAG 2.2 Nivell AA',
      title: 'Declaració d’Accessibilitat',
      lead: 'Treballem perquè qualsevol persona pugui consultar la informació d’Iluro Energía amb teclat, lectors de pantalla o zoom mòbil sense barreres.',
      conformanceBadge: 'Objectiu verificat: WCAG 2.2 Nivell AA',
    },
  },
  notFound: {
    pageTitle: 'Pàgina no trobada | Iluro Energía',
    pageDescription:
      'Hem renovat el web d’Iluro Energía. Accedeix directament als nostres serveis, la Wiki o els nostres canals de contacte.',
    eyebrow: 'Error 404 · Web renovat',
    heading: 'No trobem aquesta adreça, però podem ajudar-te igualment',
    description:
      'Si has arribat des d’un enllaç antic, acabem de renovar completament el web d’Iluro Energía. Utilitza els accessos directes per anar a l’apartat que necessites.',
    homeCta: 'Anar a l’inici en català',
    servicesCta: 'Anàlisi de factures',
    wikiCta: 'Explorar la Wiki',
    contactCta: 'Contacte directe',
  },
  rootFallback: {
    languageBarLabel: 'Idioma disponible',
    spanishLinkLabel: 'Continuar en Español',
    catalanLinkLabel: 'Canviar a Català',
  },
  homePricePreview: {
    eyebrow: 'Mercat elèctric a Espanya · Dades oficials',
    heading: 'Preu mitjà del MWh avui',
    subheading:
      'Referència diària verificada a Red Eléctrica de España (REData) i OMIE, abans d’impostos.',
    omieLabel: 'Mercat majorista (OMIE · Pimes / indexat)',
    pvpcLabel: 'Tarifa regulada (PVPC 2.0TD · Particulars)',
    meanLabel: 'Mitjana avui',
    minLabel: 'Mínim',
    maxLabel: 'Màxim',
    sourceBadge: 'REE + OMIE verificats',
    ctaLabel: 'Veure detall horari a Preu Avui',
  },
  priceTodayPage: {
    eyebrow: 'Observatori diari d’energia · Espanya',
    title: 'Preu del MWh avui a Espanya',
    lead: 'Consulta d’un cop d’ull el preu mitjà, mínim i màxim del megawatt hora al mercat majorista (OMIE) i a la tarifa regulada (PVPC), explicat en llenguatge planer.',
    badges: {
      officialSources: 'Fonts oficials: Red Eléctrica (REData) i OMIE',
      timezone: 'Horari peninsular (Europe/Madrid)',
      beforeTaxes: 'Preus abans d’impostos',
    },
    tabsAriaLabel: 'Selecciona la referència del mercat elèctric',
    marketTabs: {
      omie: {
        label: 'Mercat majorista (OMIE)',
        shortLabel: 'OMIE Spot',
        description:
          'Preu de generació casat al mercat diari ibèric (pool). És la xifra que surt als mitjans i la base de les tarifes indexades per a pimes i indústria abans de peatges, càrrecs, ajust i marge.',
        audienceTag: 'Referència per a pimes / indexat',
        resolutionNote: 'Subhasta diària publicada en 96 trams de 15 minuts.',
      },
      pvpc: {
        label: 'Tarifa regulada (PVPC 2.0TD)',
        shortLabel: 'PVPC',
        description:
          'Preu Voluntari per al Petit Consumidor (potències fins a 10 kW). Integra mercat diari, cistella de futurs, peatges d’accés, càrrecs i ajust del sistema abans d’impostos (IEE i IVA).',
        audienceTag: 'Referència per a llars / <= 10 kW',
        resolutionNote: 'Tarifa oficial publicada en 24 trams horaris al dia.',
      },
    },
    daySwitchAriaLabel: 'Selecciona la jornada publicada',
    days: {
      today: 'Avui',
      tomorrow: 'Demà',
      tomorrowUnavailable: 'Demà encara no publicat (OMIE ~14:45 h · PVPC ~20:45 h)',
    },
    staleNoticePrefix: 'Mostrant l’última jornada oficial completa disponible:',
    kpis: {
      averageLabel: 'Preu mitjà del dia',
      minLabel: 'Tram més barat (vall)',
      maxLabel: 'Tram més car (punta)',
      kwhSuffix: '€/kWh equiv.',
      mwhSuffix: '€/MWh',
      vsYesterdayPrefix: 'Respecte d’ahir:',
      higherThanYesterday: 'més car que ahir',
      lowerThanYesterday: 'més barat que ahir',
      equalToYesterday: 'sense variació respecte d’ahir',
      noYesterdayComparison: 'Sense comparativa prèvia disponible en aquest resum',
      tierLabels: {
        low: 'Tram baix',
        mid: 'Tram mitjà',
        high: 'Tram alt',
      },
    },
    chart: {
      heading: 'Evolució per hores',
      captionPrefix: 'Detall horari de preus d’electricitat a Espanya per al',
      averageLineLabel: 'Mitjana del dia',
      showTableLabel: 'Mostra la taula detallada',
      hideTableLabel: 'Amaga la taula detallada',
      showQuartersLabel: 'Veure els 96 trams de 15 min',
      showHoursLabel: 'Veure resum per 24 hores',
      tableHeaders: {
        interval: 'Franja horària',
        level: 'Nivell',
        priceMwh: 'Preu (€/MWh)',
        priceKwh: 'Equiv. (€/kWh)',
        rangeNote: 'Rang dins l’hora',
      },
    },
    weekHistory: {
      heading: 'Context dels últims 7 dies',
      subheading: 'Comparativa ràpida de les mitjanes diàries recents a Espanya (€/MWh).',
      dateHeader: 'Data',
      omieAvgHeader: 'Mitjana OMIE (€/MWh)',
      pvpcAvgHeader: 'Mitjana PVPC (€/MWh)',
    },
    explain: {
      heading: 'Com interpretar aquest preu respecte de la teva factura?',
      subheading:
        'Ni pimes ni llars paguen únicament el número del pool: t’ajudem a saber si la teva tarifa actual està ben ajustada.',
      cards: [
        {
          title: '1. Mercat majorista (OMIE) vs. la teva factura',
          description:
            'El preu OMIE reflecteix només la casació majorista de l’energia. A aquest valor s’hi sumen pèrdues de xarxa, serveis d’ajust, peatges, càrrecs regulats i, si escau, el marge de comercialització.',
        },
        {
          title: '2. Tarifa fixa vs. tarifa indexada o PVPC',
          description:
            'Amb una tarifa fixa no canvies de preu cada hora, però moltes renovacions apliquen marges alts sense avís. Amb indexat o PVPC trasllades la corba horària directament.',
        },
        {
          title: '3. Comprovació gratuïta amb les teves dades reals',
          description:
            'Si dubtes de si et compensa fix o indexat o si pagues de més en potència o reactiva, envia’ns la factura per WhatsApp o correu i ho revisem sense compromís.',
        },
      ],
    },
    methodology: {
      heading: 'Fiabilitat i origen oficial de les dades',
      sourcesText:
        'Dades descarregades automàticament de l’API oficial REData de Red Eléctrica de España (Redeia) i contrastades amb els fitxers oficials d’OMIE (Operador del Mercat Ibèric d’Energia).',
      updatedPrefix: 'Última captura verificada:',
      crossCheckVerifiedPrefix: 'Validació creuada REE ↔ OMIE verificada en',
      crossCheckVerifiedSuffix: 'sessions recents (desviació màxima',
      fallbackNoticeSeed: 'Mostrant l’últim snapshot oficial verificat en memòria cau.',
    },
    ctaHeading: 'Vols saber quant pagaries amb la teva factura optimitzada?',
    ctaDescription:
      'Envia’ns una foto o PDF de la teva factura actual per WhatsApp o correu electrònic. Comparem múltiples comercialitzadores de manera independent i et responem amb claredat.',
  },
};
