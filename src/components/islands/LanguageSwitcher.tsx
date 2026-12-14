import { Globe } from 'lucide-react';
import * as React from 'react';
import { LANG_STORAGE_KEY } from '@/i18n/detect-language';
import type { Locale } from '@/i18n/routes';
import { cn } from '@/lib/utils';

export interface LanguageSwitcherProps {
  currentLang: Locale;
  alternateLang: Locale;
  alternateHref: string;
  labelEs: string;
  labelCa: string;
  ariaLabel?: string;
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Bilingual language switcher writing `iluro_lang` safely and tagging the alternate
 * language link with `lang` per WCAG 3.1.2.
 */
export function LanguageSwitcher({
  currentLang,
  alternateLang,
  alternateHref,
  labelEs,
  labelCa,
  ariaLabel,
  variant = 'light',
  className,
}: LanguageSwitcherProps): React.JSX.Element {
  const isDark = variant === 'dark';

  function handleSwitchClick(): void {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, alternateLang);
    } catch {
      // Ignore storage errors when private mode or strict browser settings block localStorage.
    }
  }

  const options: readonly { lang: Locale; label: string }[] = [
    { lang: 'es', label: labelEs },
    { lang: 'ca', label: labelCa },
  ];

  return (
    <nav
      aria-label={ariaLabel ?? 'Idioma'}
      data-surface={isDark ? 'dark' : undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border p-1',
        isDark ? 'border-white/25 bg-ink/60' : 'border-border bg-surface-subtle',
        className,
      )}
    >
      {options.map((option) => {
        const isCurrent = option.lang === currentLang;
        if (isCurrent) {
          return (
            <span
              key={option.lang}
              lang={option.lang}
              aria-current="page"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md bg-brand px-3 py-2 text-sm font-semibold text-ink"
            >
              {option.label}
            </span>
          );
        }

        return (
          <a
            key={option.lang}
            href={alternateHref}
            hrefLang={alternateLang === 'es' ? 'es-ES' : 'ca'}
            lang={alternateLang}
            onClick={handleSwitchClick}
            className={cn(
              'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none',
              isDark ? 'text-white hover:bg-white/10' : 'text-ink hover:bg-surface',
            )}
          >
            <Globe aria-hidden="true" className="size-4 shrink-0" />
            <span>{option.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
