import { Globe, Menu } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { LANG_STORAGE_KEY } from '@/i18n/detect-language';
import type { Locale } from '@/i18n/routes';
import { cn } from '@/lib/utils';

export interface MobileNavLink {
  label: string;
  href: string;
  current?: boolean;
}

export interface MobileNavSheetProps {
  lang: Locale;
  navLinks: readonly MobileNavLink[];
  alternateHref: string;
  alternateLabel: string;
  alternateLang: Locale;
  ctaLabel: string;
  ctaHref: string;
  menuButtonLabel: string;
  closeLabel: string;
  dialogTitle?: string;
  className?: string;
}

/**
 * Responsive accessible navigation drawer with keyboard focus management and Escape dismissal.
 */
export function MobileNavSheet({
  lang,
  navLinks,
  alternateHref,
  alternateLabel,
  alternateLang,
  ctaLabel,
  ctaHref,
  menuButtonLabel,
  closeLabel,
  dialogTitle,
  className,
}: MobileNavSheetProps): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const contentId = React.useId();
  const navLabelId = React.useId();

  const resolvedTitle = dialogTitle ?? (lang === 'ca' ? 'Navegació' : 'Navegación');

  function handleLanguageClick(): void {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, alternateLang);
    } catch {
      // Ignore storage errors when private mode or strict browser settings block localStorage.
    }
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={menuButtonLabel}
          aria-expanded={open}
          aria-controls={contentId}
          className={cn('min-h-11 min-w-11', className)}
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent id={contentId} side="right" closeLabel={closeLabel}>
        <SheetHeader>
          <SheetTitle id={navLabelId}>{resolvedTitle}</SheetTitle>
          <SheetDescription className="sr-only">{menuButtonLabel}</SheetDescription>
        </SheetHeader>

        <nav aria-labelledby={navLabelId} className="flex-1">
          <ul className="flex list-none flex-col gap-1.5 p-0">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.current ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex min-h-11 items-center rounded-lg px-4 py-2.5 text-base font-medium transition-colors motion-reduce:transition-none',
                    link.current
                      ? 'border-l-4 border-l-brand-ink bg-brand-soft font-semibold text-ink'
                      : 'text-ink hover:bg-surface-subtle',
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <SheetFooter>
          <Button asChild className="w-full">
            <a href={ctaHref} onClick={() => setOpen(false)}>
              {ctaLabel}
            </a>
          </Button>
          <a
            href={alternateHref}
            hrefLang={alternateLang === 'es' ? 'es-ES' : 'ca'}
            lang={alternateLang}
            onClick={handleLanguageClick}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle motion-reduce:transition-none"
          >
            <Globe aria-hidden="true" className="size-4 shrink-0" />
            <span>{alternateLabel}</span>
          </a>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
