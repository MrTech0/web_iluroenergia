import { ArrowRight, CheckCircle2, TrendingDown, TrendingUp } from 'lucide-react';
import * as React from 'react';
import type { SiteDictionary } from '@/i18n/locales/types';
import type { Locale } from '@/i18n/routes';
import {
  formatPriceEurKwh,
  formatPriceEurMwh,
  resolveDisplayedDayContext,
  type MarketDaySeries,
  type MwhPriceSnapshot,
} from '@/lib/mwh-prices';
import { useMadridReferenceDate } from '@/lib/use-madrid-date';

export interface HomePriceBannerIslandProps {
  lang: Locale;
  snapshot: MwhPriceSnapshot;
  initialReferenceDate: string;
  detailsHref: string;
  copy: SiteDictionary['homePricePreview'];
}

function MarketMiniCard(opts: {
  lang: Locale;
  title: string;
  series: MarketDaySeries;
  meanLabel: string;
  minLabel: string;
  maxLabel: string;
}): React.JSX.Element {
  return (
    <div className="max-w-full min-w-0 rounded-xl border border-border bg-surface p-3.5 sm:p-5">
      <p className="m-0 text-xs font-semibold tracking-wide text-ink-muted uppercase">
        {opts.title}
      </p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="m-0 font-display text-2xl font-bold text-ink tabular-nums sm:text-3xl">
          {formatPriceEurMwh(opts.series.averageEurMwh, opts.lang)}{' '}
          <span className="text-base font-semibold text-ink-muted">€/MWh</span>
        </p>
        <p className="m-0 text-xs font-medium text-ink-muted tabular-nums">
          {opts.meanLabel} · ({formatPriceEurKwh(opts.series.averageEurMwh, opts.lang)} €/kWh)
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-border pt-3 text-xs font-medium">
        <span className="inline-flex items-center gap-1 text-eco tabular-nums">
          <TrendingDown className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            {opts.minLabel}: {formatPriceEurMwh(opts.series.min.priceEurMwh, opts.lang)} €/MWh (
            {opts.series.min.rangeLabel})
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-red-800 tabular-nums">
          <TrendingUp className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            {opts.maxLabel}: {formatPriceEurMwh(opts.series.max.priceEurMwh, opts.lang)} €/MWh (
            {opts.series.max.rangeLabel})
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * Bilingual home preview card showing verified OMIE & PVPC MWh daily prices with midnight rollover.
 */
export function HomePriceBannerIsland({
  lang,
  snapshot,
  initialReferenceDate,
  detailsHref,
  copy,
}: HomePriceBannerIslandProps): React.JSX.Element | null {
  const referenceDate = useMadridReferenceDate(initialReferenceDate);

  const context = resolveDisplayedDayContext(snapshot, referenceDate);
  const activeDay = context.activeDay;

  if (!activeDay || (!activeDay.omie && !activeDay.pvpc)) {
    return null;
  }

  return (
    <div className="max-w-full min-w-0 rounded-2xl border border-border bg-bg p-4 shadow-xs sm:p-6 lg:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-eco/25 bg-surface px-3 py-1 text-xs font-semibold text-eco">
              <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.sourceBadge}</span>
            </span>
            <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-ink tabular-nums">
              {activeDay.date}
            </span>
          </div>
          <h2 className="mt-3 font-display text-xl leading-tight font-bold text-ink sm:text-2xl">
            {copy.heading}
          </h2>
          <p className="mt-1 mb-0 text-sm text-ink-muted">{copy.subheading}</p>
        </div>

        <a
          href={detailsHref}
          className="inline-flex min-h-11 max-w-full min-w-11 items-center justify-center gap-2 rounded-lg border border-brand-ink/25 bg-brand px-3.5 py-2 text-center text-sm font-semibold text-ink transition-colors not-focus-visible:shadow-xs hover:bg-brand/90 motion-reduce:transition-none sm:px-4"
        >
          <span>{copy.ctaLabel}</span>
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {activeDay.omie && (
          <MarketMiniCard
            lang={lang}
            title={copy.omieLabel}
            series={activeDay.omie}
            meanLabel={copy.meanLabel}
            minLabel={copy.minLabel}
            maxLabel={copy.maxLabel}
          />
        )}
        {activeDay.pvpc && (
          <MarketMiniCard
            lang={lang}
            title={copy.pvpcLabel}
            series={activeDay.pvpc}
            meanLabel={copy.meanLabel}
            minLabel={copy.minLabel}
            maxLabel={copy.maxLabel}
          />
        )}
      </div>
    </div>
  );
}
