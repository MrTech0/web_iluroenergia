import { SITE_CONFIG } from '@/config/site';
import type { Locale } from '@/i18n/routes';

export type ContactProfile = 'pyme' | 'particular' | 'colaborador';

export type ContactTopic = 'factura' | 'reactiva' | 'fotovoltaica' | 'colaboracion' | 'general';

export interface ContactIntent {
  lang: Locale;
  profile: ContactProfile;
  topic: ContactTopic;
}

interface LocaleContactTemplates {
  greeting: string;
  profileLabels: Record<ContactProfile, string>;
  profileIntros: Record<ContactProfile, string>;
  topicSubjects: Record<ContactTopic, string>;
  topicRequests: Record<ContactTopic, string>;
  closing: string;
}

const CONTACT_TEMPLATES: Record<Locale, LocaleContactTemplates> = {
  es: {
    greeting: `Hola, equipo de ${SITE_CONFIG.brandName}.`,
    profileLabels: {
      pyme: 'Pyme / Empresa',
      particular: 'Particular',
      colaborador: 'Colaborador autónomo',
    },
    profileIntros: {
      pyme: 'Os escribo desde una pyme o negocio.',
      particular: 'Os escribo como particular.',
      colaborador: 'Os escribo como comercial autónomo.',
    },
    topicSubjects: {
      factura: 'Solicitud de análisis de factura',
      reactiva: 'Consulta sobre energía reactiva y baterías de condensadores',
      fotovoltaica: 'Solicitud de estudio de fotovoltaica',
      colaboracion: 'Propuesta de colaboración comercial',
      general: 'Consulta general de consultoría energética',
    },
    topicRequests: {
      factura:
        'Me gustaría solicitar un análisis gratuito y sin compromiso de una factura de luz o gas.',
      reactiva:
        'Me gustaría pedir un estudio inicial de energía reactiva y baterías de condensadores.',
      fotovoltaica: 'Me gustaría solicitar un estudio honesto y sin compromiso de fotovoltaica.',
      colaboracion:
        'Quiero información sobre las condiciones de colaboración en luz, gas, baterías de condensadores y fotovoltaica.',
      general: 'Tengo una consulta general sobre vuestros servicios de consultoría energética.',
    },
    closing: 'Gracias, quedo a la espera de vuestra respuesta.',
  },
  ca: {
    greeting: `Hola, equip d’${SITE_CONFIG.brandName}.`,
    profileLabels: {
      pyme: 'Pime / Empresa',
      particular: 'Particular',
      colaborador: 'Col·laborador autònom',
    },
    profileIntros: {
      pyme: 'Us escric des d’una pime o negoci.',
      particular: 'Us escric com a particular.',
      colaborador: 'Us escric com a comercial autònom.',
    },
    topicSubjects: {
      factura: 'Sol·licitud d’anàlisi de factura',
      reactiva: 'Consulta sobre energia reactiva i bateries de condensadors',
      fotovoltaica: 'Sol·licitud d’estudi de fotovoltaica',
      colaboracion: 'Proposta de col·laboració comercial',
      general: 'Consulta general de consultoria energètica',
    },
    topicRequests: {
      factura:
        'M’agradaria sol·licitar una anàlisi gratuïta i sense compromís d’una factura de llum o gas.',
      reactiva:
        'M’agradaria demanar un estudi inicial d’energia reactiva i bateries de condensadors.',
      fotovoltaica: 'M’agradaria sol·licitar un estudi honest i sense compromís de fotovoltaica.',
      colaboracion:
        'Vull informació sobre les condicions de col·laboració en llum, gas, bateries de condensadors i fotovoltaica.',
      general: 'Tinc una consulta general sobre els vostres serveis de consultoria energètica.',
    },
    closing: 'Gràcies, resto a l’espera de la vostra resposta.',
  },
};

function composeMessageParts(intent: ContactIntent): {
  subject: string;
  body: string;
  whatsappText: string;
} {
  const templates = CONTACT_TEMPLATES[intent.lang];
  const profileLabel = templates.profileLabels[intent.profile];
  const profileIntro = templates.profileIntros[intent.profile];
  const topicSubject = templates.topicSubjects[intent.topic];
  const topicRequest = templates.topicRequests[intent.topic];

  return {
    subject: `${topicSubject} (${profileLabel}) — ${SITE_CONFIG.brandName}`,
    body: `${templates.greeting}\n\n${profileIntro} ${topicRequest}\n\n${templates.closing}`,
    whatsappText: `${templates.greeting} ${profileIntro} ${topicRequest}`,
  };
}

/**
 * Build a WhatsApp (`wa.me`) link with a pre-filled localized message for the given contact intent.
 */
export function buildWhatsAppHref(intent: ContactIntent): string {
  const { whatsappText } = composeMessageParts(intent);
  return `https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=${encodeURIComponent(whatsappText)}`;
}

/**
 * Build a `mailto:` link using `encodeURIComponent` (no `+` spaces) for subject and body.
 */
export function buildMailtoHref(intent: ContactIntent): string {
  const { subject, body } = composeMessageParts(intent);
  return `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Build the canonical `tel:` link from `SITE_CONFIG`.
 */
export function buildTelHref(): string {
  return `tel:${SITE_CONFIG.contact.landlineHref}`;
}
