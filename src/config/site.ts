/**
 * Single typed source of truth for Iluro Energía brand, contact, address, legal
 * status, and feature flags.
 */
export const SITE_CONFIG = {
  brandName: 'Iluro Energía',
  canonicalOrigin: 'https://www.iluroenergia.com',
  contact: {
    email: 'info@iluroenergia.com',
    whatsappE164: '+34665291075',
    whatsappDigits: '34665291075',
    whatsappDisplay: '+34 665 29 10 75',
    landline: '93 742 40 91',
    landlineHref: '+34937424091',
    hours: '08:00–14:00',
    address: {
      street: "Carrer d'Esteve Albert, 5",
      postalCode: '08304',
      city: 'Mataró',
      region: 'Barcelona',
      countryCode: 'ES',
    },
  },
  legal: {
    entityName: 'Iluro Energía S.L.',
    nifPending: true,
    nifValue: '[NIF/CIF PENDIENTE DE CONFIRMACIÓN]',
    registryPending: true,
    registryValue: '[DATOS REGISTRO MERCANTIL PENDIENTES]',
  },
  features: {
    testimonialsEnabled: false,
  },
} as const;

export type SiteConfig = typeof SITE_CONFIG;
