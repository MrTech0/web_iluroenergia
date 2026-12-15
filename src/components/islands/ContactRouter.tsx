import { Check, Clock, Copy, Mail, MessageCircle, Phone } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { SITE_CONFIG } from '@/config/site';
import type { SiteDictionary } from '@/i18n/locales/types';
import type { Locale } from '@/i18n/routes';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  type ContactProfile,
  type ContactTopic,
} from '@/lib/contact-links';
import { cn } from '@/lib/utils';

const PROFILE_KEYS: readonly ContactProfile[] = ['pyme', 'particular', 'colaborador'];
const TOPIC_KEYS: readonly ContactTopic[] = [
  'factura',
  'reactiva',
  'fotovoltaica',
  'colaboracion',
  'general',
];

export interface ContactRouterProps {
  lang: Locale;
  defaultProfile?: ContactProfile;
  defaultTopic?: ContactTopic;
  copy: SiteDictionary['contactRouter'];
  privacyHref: string;
  headingLevel?: 'h2' | 'h3';
  copyErrorAnnouncement?: string;
  className?: string;
}

/**
 * Progressive-enhancement direct contact router pre-rendering valid WhatsApp, mailto, and tel
 * anchors immediately while dynamically tailoring messages by profile and topic.
 */
export function ContactRouter({
  lang,
  defaultProfile = 'pyme',
  defaultTopic = 'factura',
  copy,
  privacyHref,
  headingLevel = 'h2',
  copyErrorAnnouncement,
  className,
}: ContactRouterProps): React.JSX.Element {
  const HeadingTag = headingLevel;
  const [profile, setProfile] = React.useState<ContactProfile>(defaultProfile);
  const [topic, setTopic] = React.useState<ContactTopic>(defaultTopic);
  const [copyStatus, setCopyStatus] = React.useState<string>('');

  const headingId = React.useId();
  const profileLegendId = React.useId();
  const topicLegendId = React.useId();
  const statusId = React.useId();

  const whatsappHref = buildWhatsAppHref({ lang, profile, topic });
  const mailtoHref = buildMailtoHref({ lang, profile, topic });
  const telHref = buildTelHref();

  async function handleCopyEmail(): Promise<void> {
    const email = SITE_CONFIG.contact.email;
    const fallbackError =
      copyErrorAnnouncement ??
      (lang === 'ca'
        ? `No s’ha pogut copiar automàticament; copia ${email}.`
        : `No se pudo copiar automáticamente; copia ${email}.`);

    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopyStatus(fallbackError);
      return;
    }

    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus(`${copy.emailCopiedLabel}: ${email}`);
    } catch {
      setCopyStatus(fallbackError);
    }
  }

  return (
    <section aria-labelledby={headingId} className={cn('w-full', className)}>
      <Card>
        <CardHeader>
          <HeadingTag
            id={headingId}
            className="m-0 font-display text-2xl leading-tight font-bold text-ink"
          >
            {copy.heading}
          </HeadingTag>
          <CardDescription>{copy.subheading}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <fieldset className="m-0 border-0 p-0" aria-labelledby={profileLegendId}>
            <legend id={profileLegendId} className="mb-2.5 text-sm font-semibold text-ink">
              {copy.profileLabel}
            </legend>
            <div className="flex flex-wrap gap-2">
              {PROFILE_KEYS.map((key) => {
                const isSelected = profile === key;
                return (
                  <Button
                    key={key}
                    type="button"
                    size="sm"
                    variant={isSelected ? 'default' : 'outline'}
                    aria-pressed={isSelected}
                    onClick={() => setProfile(key)}
                  >
                    {isSelected && <Check aria-hidden="true" className="size-4" />}
                    <span>{copy.profiles[key]}</span>
                  </Button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="m-0 border-0 p-0" aria-labelledby={topicLegendId}>
            <legend id={topicLegendId} className="mb-2.5 text-sm font-semibold text-ink">
              {copy.topicLabel}
            </legend>
            <div className="flex flex-wrap gap-2">
              {TOPIC_KEYS.map((key) => {
                const isSelected = topic === key;
                return (
                  <Button
                    key={key}
                    type="button"
                    size="sm"
                    variant={isSelected ? 'default' : 'outline'}
                    aria-pressed={isSelected}
                    onClick={() => setTopic(key)}
                  >
                    {isSelected && <Check aria-hidden="true" className="size-4" />}
                    <span>{copy.topics[key]}</span>
                  </Button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button asChild size="lg" className="w-full justify-start">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" className="size-5" />
                <span>{copy.whatsappLabel}</span>
              </a>
            </Button>

            <Button asChild variant="secondary" size="lg" className="w-full justify-start">
              <a href={mailtoHref}>
                <Mail aria-hidden="true" className="size-5" />
                <span>{copy.emailLabel}</span>
              </a>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleCopyEmail}
              className="w-full justify-start"
            >
              <Copy aria-hidden="true" className="size-5" />
              <span>{copy.copyEmailLabel}</span>
            </Button>

            <Button asChild variant="outline" size="lg" className="w-full justify-start">
              <a href={telHref}>
                <Phone aria-hidden="true" className="size-5" />
                <span>
                  {copy.phoneLabel} ({SITE_CONFIG.contact.landline})
                </span>
              </a>
            </Button>
          </div>

          <output
            id={statusId}
            aria-live="polite"
            aria-atomic="true"
            className="block min-h-6 text-sm font-medium text-ink"
          >
            {copyStatus}
          </output>

          <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm text-ink-muted">
            <p className="m-0 flex flex-wrap items-center gap-2">
              <Clock aria-hidden="true" className="size-4 shrink-0 text-ink" />
              <span>
                <strong className="font-semibold text-ink">{copy.hoursLabel}:</strong>{' '}
                {SITE_CONFIG.contact.hoursDisplay[lang]} · {SITE_CONFIG.contact.email} ·{' '}
                {SITE_CONFIG.contact.whatsappDisplay}
              </span>
            </p>
            <p className="m-0">
              {copy.privacyNote}{' '}
              <a
                href={privacyHref}
                className="font-semibold text-brand-ink underline underline-offset-4 hover:text-ink"
              >
                {copy.privacyLinkLabel}
              </a>
              .
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
