import { CheckCircle2, Clock, Info, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SiteDictionary } from '@/i18n/locales/types';
import type { Locale } from '@/i18n/routes';
import {
  formatPriceEurKwh,
  formatPriceEurMwh,
  resolveDisplayedDayContext,
  type HourlySlot,
  type MarketDaySeries,
  type MarketSeriesId,
  type MwhPriceSnapshot,
  type PriceTier,
} from '@/lib/mwh-prices';
import { useMadridReferenceDate } from '@/lib/use-madrid-date';

export interface PriceTodayDashboardProps {
  lang: Locale;
  snapshot: MwhPriceSnapshot;
  initialReferenceDate: string;
  copy: SiteDictionary['priceTodayPage'];
}

const TIER_CHART_FILL: Record<PriceTier, string> = {
  low: '#14532d',
  mid: '#7d5200',
  high: '#991b1b',
};

const TIER_BADGE_CLASSES: Record<PriceTier, string> = {
  low: 'border-eco/30 bg-emerald-50 text-eco',
  mid: 'border-brand-ink/30 bg-brand-soft text-brand-ink',
  high: 'border-red-800/30 bg-red-50 text-red-800',
};

const TIER_SYMBOL: Record<PriceTier, string> = {
  low: '▼',
  mid: '●',
  high: '▲',
};

const DAY_BUTTON_ACTIVE =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border-b-2 border-brand-ink bg-brand px-4 py-2 text-sm font-semibold text-ink transition-colors not-focus-visible:shadow-xs motion-reduce:transition-none';
const DAY_BUTTON_INACTIVE =
  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle motion-reduce:transition-none';

function formatMadridDisplayDate(dateStr: string, lang: Locale): string {
  const safe = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(safe.getTime())) {
    return dateStr;
  }
  return new Intl.DateTimeFormat(lang === 'ca' ? 'ca-ES' : 'es-ES', {
    timeZone: 'Europe/Madrid',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(safe);
}

function formatIsoTimestampMadrid(iso: string, lang: Locale): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat(lang === 'ca' ? 'ca-ES' : 'es-ES', {
    timeZone: 'Europe/Madrid',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(parsed);
}

function TierBadge({
  tier,
  labels,
}: {
  tier: PriceTier;
  labels: SiteDictionary['priceTodayPage']['kpis']['tierLabels'];
}): React.JSX.Element {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TIER_BADGE_CLASSES[tier]}`}
    >
      <span aria-hidden="true">{TIER_SYMBOL[tier]}</span>
      <span>{labels[tier]}</span>
    </span>
  );
}

function HourlyBarChartSvg({
  slots,
  averageEurMwh,
  lang,
  ariaLabel,
  averageLineLabel,
}: {
  slots: readonly HourlySlot[];
  averageEurMwh: number;
  lang: Locale;
  ariaLabel: string;
  averageLineLabel: string;
}): React.JSX.Element {
  const width = 720;
  const height = 264;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const prices = slots.map((s) => s.priceEurMwh);
  const minRaw = Math.min(0, ...prices, averageEurMwh);
  const maxRaw = Math.max(...prices, averageEurMwh, 10);
  const paddingTop = Math.max((maxRaw - minRaw) * 0.1, 10);
  const yMin = minRaw < 0 ? minRaw - paddingTop * 0.5 : 0;
  const yMax = maxRaw + paddingTop;
  const span = Math.max(yMax - yMin, 1);

  const scaleY = (val: number): number => padTop + ((yMax - val) / span) * plotH;
  const baselineY = scaleY(0);
  const avgY = scaleY(averageEurMwh);
  const stepX = plotW / Math.max(slots.length, 1);
  const barW = Math.max(stepX - 4, 4);

  const tickValues = [yMin, yMin + span * 0.33, yMin + span * 0.66, yMax].map((v) => Math.round(v));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
      className="h-auto w-full select-none"
    >
      {tickValues.map((tick, idx) => {
        const y = scaleY(tick);
        return (
          <g key={`tick-${idx}`}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#dcdad0"
              strokeWidth={1}
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fill="#52524e"
              fontSize="11"
              fontWeight="600"
            >
              {tick}
            </text>
          </g>
        );
      })}

      <line
        x1={padLeft}
        y1={baselineY}
        x2={width - padRight}
        y2={baselineY}
        stroke="#75746e"
        strokeWidth={1.2}
      />

      {slots.map((slot, idx) => {
        const x = padLeft + idx * stepX + 2;
        const valY = scaleY(slot.priceEurMwh);
        const barTop = Math.min(valY, baselineY);
        const barH = Math.max(Math.abs(baselineY - valY), 2);
        const showTick = idx % 3 === 0 || idx === slots.length - 1;
        return (
          <g key={`${slot.slotIndex}-${slot.label}`}>
            <rect
              x={x}
              y={barTop}
              width={barW}
              height={barH}
              rx={barH >= 4 ? 2 : 0}
              fill={TIER_CHART_FILL[slot.tier]}
            />
            {showTick && (
              <text
                x={x + barW / 2}
                y={height - 12}
                textAnchor="middle"
                fill="#1c1d1b"
                fontSize="11"
                fontWeight="600"
              >
                {slot.label.slice(0, 2)}h
              </text>
            )}
          </g>
        );
      })}

      <line
        x1={padLeft}
        y1={avgY}
        x2={width - padRight}
        y2={avgY}
        stroke="#303030"
        strokeWidth={1.8}
        strokeDasharray="5 4"
      />
      <rect
        x={width - padRight - 154}
        y={Math.max(avgY - 22, 4)}
        width={150}
        height={18}
        rx={4}
        fill="#fafaf7"
        stroke="#303030"
        strokeWidth={1}
      />
      <text
        x={width - padRight - 79}
        y={Math.max(avgY - 9, 17)}
        textAnchor="middle"
        fill="#1c1d1b"
        fontSize="10.5"
        fontWeight="700"
      >
        {averageLineLabel}: {formatPriceEurMwh(averageEurMwh, lang)} €
      </text>
    </svg>
  );
}

function computeDeltaForMarket(opts: {
  market: MarketSeriesId;
  effectiveDayChoice: 'today' | 'tomorrow';
  displayedRecord: { omie?: MarketDaySeries; pvpc?: MarketDaySeries } | undefined;
  dayContext: ReturnType<typeof resolveDisplayedDayContext>;
}): number | null {
  const { market, effectiveDayChoice, displayedRecord, dayContext } = opts;
  if (effectiveDayChoice === 'tomorrow' && dayContext.activeDay) {
    const tomorrowSeries = market === 'omie' ? displayedRecord?.omie : displayedRecord?.pvpc;
    const todaySeries = market === 'omie' ? dayContext.activeDay.omie : dayContext.activeDay.pvpc;
    if (tomorrowSeries && todaySeries) {
      return Math.round((tomorrowSeries.averageEurMwh - todaySeries.averageEurMwh) * 100) / 100;
    }
    return null;
  }
  return market === 'omie' ? dayContext.omieDeltaVsYesterday : dayContext.pvpcDeltaVsYesterday;
}

function MarketTabPanel({
  market,
  isSelected,
  lang,
  activeSeries,
  activeDelta,
  formattedDisplayedDate,
  copy,
  showQuarterHours,
  onToggleQuarterHours,
}: {
  market: MarketSeriesId;
  isSelected: boolean;
  lang: Locale;
  activeSeries: MarketDaySeries | undefined;
  activeDelta: number | null;
  formattedDisplayedDate: string;
  copy: SiteDictionary['priceTodayPage'];
  showQuarterHours: boolean;
  onToggleQuarterHours: () => void;
}): React.JSX.Element {
  const chartHeadingId = React.useId();
  const tableHeadingId = React.useId();
  const activeMarketCopy = copy.marketTabs[market];

  return (
    <TabsContent
      value={market}
      forceMount
      hidden={!isSelected}
      className="space-y-8 outline-none data-[state=inactive]:hidden"
    >
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{activeMarketCopy.audienceTag}</Badge>
          <Badge variant="outline">{activeMarketCopy.resolutionNote}</Badge>
        </div>
        <p className="mt-2.5 mb-0 text-sm leading-relaxed text-ink-muted">
          {activeMarketCopy.description}
        </p>
      </div>

      {!activeSeries ? (
        <output
          aria-live="polite"
          className="block rounded-2xl border border-border bg-surface p-6 text-sm text-ink-muted shadow-xs"
        >
          <p className="m-0 font-semibold text-ink">{copy.days.tomorrowUnavailable}</p>
        </output>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-3">
            <Card className="min-w-0">
              <CardHeader>
                <CardDescription className="font-semibold text-ink-muted">
                  {copy.kpis.averageLabel}
                </CardDescription>
                <CardTitle className="text-3xl tabular-nums">
                  {formatPriceEurMwh(activeSeries.averageEurMwh, lang)}{' '}
                  <span className="text-base font-semibold text-ink-muted">
                    {copy.kpis.mwhSuffix}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-ink-muted">
                <p className="m-0 font-medium text-ink tabular-nums">
                  {formatPriceEurKwh(activeSeries.averageEurMwh, lang)} {copy.kpis.kwhSuffix}
                </p>
                {activeDelta !== null ? (
                  <p className="m-0 flex items-center gap-1.5 text-xs font-medium">
                    {activeDelta > 0 ? (
                      <>
                        <TrendingUp className="size-4 shrink-0 text-red-800" aria-hidden="true" />
                        <span className="text-red-800 tabular-nums">
                          +{formatPriceEurMwh(activeDelta, lang)} €/MWh (
                          {copy.kpis.higherThanYesterday})
                        </span>
                      </>
                    ) : activeDelta < 0 ? (
                      <>
                        <TrendingDown className="size-4 shrink-0 text-eco" aria-hidden="true" />
                        <span className="text-eco tabular-nums">
                          {formatPriceEurMwh(activeDelta, lang)} €/MWh (
                          {copy.kpis.lowerThanYesterday})
                        </span>
                      </>
                    ) : (
                      <>
                        <Minus className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>{copy.kpis.equalToYesterday}</span>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="m-0 text-xs">{copy.kpis.noYesterdayComparison}</p>
                )}
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader>
                <CardDescription className="font-semibold text-eco">
                  {copy.kpis.minLabel}
                </CardDescription>
                <CardTitle className="text-3xl text-eco tabular-nums">
                  {formatPriceEurMwh(activeSeries.min.priceEurMwh, lang)}{' '}
                  <span className="text-base font-semibold text-ink-muted">
                    {copy.kpis.mwhSuffix}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="m-0 font-semibold text-ink tabular-nums">
                  {activeSeries.min.rangeLabel}
                </p>
                <TierBadge tier="low" labels={copy.kpis.tierLabels} />
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader>
                <CardDescription className="font-semibold text-red-800">
                  {copy.kpis.maxLabel}
                </CardDescription>
                <CardTitle className="text-3xl text-red-800 tabular-nums">
                  {formatPriceEurMwh(activeSeries.max.priceEurMwh, lang)}{' '}
                  <span className="text-base font-semibold text-ink-muted">
                    {copy.kpis.mwhSuffix}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="m-0 font-semibold text-ink tabular-nums">
                  {activeSeries.max.rangeLabel}
                </p>
                <TierBadge tier="high" labels={copy.kpis.tierLabels} />
              </CardContent>
            </Card>
          </div>

          <section
            aria-labelledby={chartHeadingId}
            className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={chartHeadingId} className="m-0 font-display text-2xl font-bold text-ink">
                {copy.chart.heading} — {activeMarketCopy.shortLabel} ({formattedDisplayedDate})
              </h2>

              {activeSeries.resolution === '15m' && activeSeries.quarterHourly && (
                <button
                  type="button"
                  aria-expanded={showQuarterHours}
                  onClick={onToggleQuarterHours}
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle motion-reduce:transition-none"
                >
                  {showQuarterHours ? copy.chart.showHoursLabel : copy.chart.showQuartersLabel}
                </button>
              )}
            </div>

            <figure className="m-0 mt-5">
              <HourlyBarChartSvg
                slots={activeSeries.hourly}
                averageEurMwh={activeSeries.averageEurMwh}
                lang={lang}
                averageLineLabel={copy.chart.averageLineLabel}
                ariaLabel={`${copy.chart.captionPrefix} ${formattedDisplayedDate} (${activeMarketCopy.label}). ${copy.kpis.averageLabel}: ${formatPriceEurMwh(activeSeries.averageEurMwh, lang)} ${copy.kpis.mwhSuffix}. ${copy.kpis.minLabel}: ${formatPriceEurMwh(activeSeries.min.priceEurMwh, lang)} (${activeSeries.min.rangeLabel}). ${copy.kpis.maxLabel}: ${formatPriceEurMwh(activeSeries.max.priceEurMwh, lang)} (${activeSeries.max.rangeLabel}).`}
              />
              <figcaption className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3 text-xs text-ink-muted">
                <TierBadge tier="low" labels={copy.kpis.tierLabels} />
                <TierBadge tier="mid" labels={copy.kpis.tierLabels} />
                <TierBadge tier="high" labels={copy.kpis.tierLabels} />
                <span className="font-medium text-ink">
                  --- {copy.chart.averageLineLabel}:{' '}
                  {formatPriceEurMwh(activeSeries.averageEurMwh, lang)} €/MWh
                </span>
              </figcaption>
            </figure>

            <h3 id={tableHeadingId} className="sr-only">
              {copy.chart.captionPrefix} {formattedDisplayedDate}
            </h3>

            <section
              aria-labelledby={tableHeadingId}
              className="mt-5 rounded-xl border border-border bg-bg"
            >
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <caption className="sr-only">
                  {copy.chart.captionPrefix} {formattedDisplayedDate} — {activeMarketCopy.label}
                </caption>
                <thead className="border-b border-border bg-surface-subtle">
                  <tr>
                    <th scope="col" className="p-2.5 font-semibold text-ink sm:px-4 sm:py-3">
                      {copy.chart.tableHeaders.interval}
                    </th>
                    <th scope="col" className="p-2.5 font-semibold text-ink sm:px-4 sm:py-3">
                      {copy.chart.tableHeaders.level}
                    </th>
                    <th
                      scope="col"
                      className="p-2.5 text-right font-semibold text-ink sm:px-4 sm:py-3"
                    >
                      {copy.chart.tableHeaders.priceMwh}
                    </th>
                    <th
                      scope="col"
                      className="hidden px-4 py-3 text-right font-semibold text-ink sm:table-cell"
                    >
                      {copy.chart.tableHeaders.priceKwh}
                    </th>
                    {!showQuarterHours && activeSeries.resolution === '15m' && (
                      <th
                        scope="col"
                        className="hidden px-4 py-3 font-semibold text-ink md:table-cell"
                      >
                        {copy.chart.tableHeaders.rangeNote}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-surface">
                  {showQuarterHours && activeSeries.quarterHourly
                    ? activeSeries.quarterHourly.map((qPoint) => (
                        <tr key={`${qPoint.slotIndex}-${qPoint.rangeLabel}`}>
                          <th
                            scope="row"
                            className="px-2.5 py-2 font-semibold text-ink tabular-nums sm:px-4 sm:py-2.5"
                          >
                            {qPoint.rangeLabel}
                          </th>
                          <td className="px-2.5 py-2 sm:px-4 sm:py-2.5">
                            <TierBadge tier={qPoint.tier} labels={copy.kpis.tierLabels} />
                          </td>
                          <td className="px-2.5 py-2 text-right font-semibold text-ink tabular-nums sm:px-4 sm:py-2.5">
                            {formatPriceEurMwh(qPoint.priceEurMwh, lang)}
                          </td>
                          <td className="hidden px-4 py-2.5 text-right text-ink-muted tabular-nums sm:table-cell">
                            {formatPriceEurKwh(qPoint.priceEurMwh, lang)}
                          </td>
                        </tr>
                      ))
                    : activeSeries.hourly.map((slot) => (
                        <tr key={`${slot.slotIndex}-${slot.label}`}>
                          <th
                            scope="row"
                            className="px-2.5 py-2 font-semibold text-ink tabular-nums sm:px-4 sm:py-2.5"
                          >
                            {slot.rangeLabel}
                          </th>
                          <td className="px-2.5 py-2 sm:px-4 sm:py-2.5">
                            <TierBadge tier={slot.tier} labels={copy.kpis.tierLabels} />
                          </td>
                          <td className="px-2.5 py-2 text-right font-semibold text-ink tabular-nums sm:px-4 sm:py-2.5">
                            {formatPriceEurMwh(slot.priceEurMwh, lang)}
                          </td>
                          <td className="hidden px-4 py-2.5 text-right text-ink-muted tabular-nums sm:table-cell">
                            {formatPriceEurKwh(slot.priceEurMwh, lang)}
                          </td>
                          {activeSeries.resolution === '15m' && (
                            <td className="hidden px-4 py-2.5 text-xs text-ink-muted tabular-nums md:table-cell">
                              {slot.minEurMwh !== undefined && slot.maxEurMwh !== undefined
                                ? `${formatPriceEurMwh(slot.minEurMwh, lang)} – ${formatPriceEurMwh(slot.maxEurMwh, lang)} €/MWh`
                                : '—'}
                            </td>
                          )}
                        </tr>
                      ))}
                </tbody>
              </table>
            </section>
          </section>
        </>
      )}
    </TabsContent>
  );
}

/**
 * Interactive accessible MWh price dashboard with OMIE/PVPC tabs, Today/Tomorrow toggle, SVG chart, and data tables.
 */
export function PriceTodayDashboard({
  lang,
  snapshot,
  initialReferenceDate,
  copy,
}: PriceTodayDashboardProps): React.JSX.Element {
  const referenceDate = useMadridReferenceDate(initialReferenceDate);
  const [selectedMarket, setSelectedMarket] = React.useState<MarketSeriesId>('omie');
  const [selectedDayChoice, setSelectedDayChoice] = React.useState<'today' | 'tomorrow'>('today');
  const [showQuarterHours, setShowQuarterHours] = React.useState(false);

  const historyHeadingId = React.useId();

  const dayContext = resolveDisplayedDayContext(snapshot, referenceDate);
  const hasTomorrow = Boolean(dayContext.tomorrowDay?.omie || dayContext.tomorrowDay?.pvpc);
  const effectiveDayChoice = selectedDayChoice === 'tomorrow' && hasTomorrow ? 'tomorrow' : 'today';

  const displayedRecord =
    effectiveDayChoice === 'tomorrow' ? dayContext.tomorrowDay : dayContext.activeDay;

  const formattedDisplayedDate = displayedRecord
    ? formatMadridDisplayDate(displayedRecord.date, lang)
    : '—';

  const handleMarketChange = (value: string): void => {
    if (value === 'omie' || value === 'pvpc') {
      setSelectedMarket(value);
      setShowQuarterHours(false);
    }
  };

  return (
    <div className="space-y-8">
      {dayContext.isStale && dayContext.activeDay && (
        <output
          aria-live="polite"
          className="flex items-start gap-3 rounded-xl border border-brand-ink/30 bg-brand-soft p-4 text-sm text-ink"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden="true" />
          <p className="m-0">
            <strong>{copy.staleNoticePrefix}</strong> {formattedDisplayedDate} (
            {dayContext.activeDay.date}).
          </p>
        </output>
      )}

      <Tabs value={selectedMarket} onValueChange={handleMarketChange} className="space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TabsList
              aria-label={copy.tabsAriaLabel}
              className="flex w-full max-w-full flex-nowrap overflow-x-auto"
            >
              <TabsTrigger value="omie" className="shrink-0">
                {copy.marketTabs.omie.label}
              </TabsTrigger>
              <TabsTrigger value="pvpc" className="shrink-0">
                {copy.marketTabs.pvpc.label}
              </TabsTrigger>
            </TabsList>

            <fieldset className="m-0 border-0 p-0">
              <legend className="sr-only">{copy.daySwitchAriaLabel}</legend>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={effectiveDayChoice === 'today'}
                  onClick={() => setSelectedDayChoice('today')}
                  className={
                    effectiveDayChoice === 'today' ? DAY_BUTTON_ACTIVE : DAY_BUTTON_INACTIVE
                  }
                >
                  {copy.days.today}
                  {dayContext.activeDay
                    ? ` (${formatMadridDisplayDate(dayContext.activeDay.date, lang)})`
                    : ''}
                </button>

                {hasTomorrow && dayContext.tomorrowDay ? (
                  <button
                    type="button"
                    aria-pressed={effectiveDayChoice === 'tomorrow'}
                    onClick={() => setSelectedDayChoice('tomorrow')}
                    className={
                      effectiveDayChoice === 'tomorrow' ? DAY_BUTTON_ACTIVE : DAY_BUTTON_INACTIVE
                    }
                  >
                    {copy.days.tomorrow} (
                    {formatMadridDisplayDate(dayContext.tomorrowDay.date, lang)})
                  </button>
                ) : (
                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs font-medium text-ink-muted">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.days.tomorrowUnavailable}</span>
                  </span>
                )}
              </div>
            </fieldset>
          </div>
        </div>

        <MarketTabPanel
          market="omie"
          isSelected={selectedMarket === 'omie'}
          lang={lang}
          activeSeries={displayedRecord?.omie}
          activeDelta={computeDeltaForMarket({
            market: 'omie',
            effectiveDayChoice,
            displayedRecord,
            dayContext,
          })}
          formattedDisplayedDate={formattedDisplayedDate}
          copy={copy}
          showQuarterHours={showQuarterHours}
          onToggleQuarterHours={() => setShowQuarterHours((prev) => !prev)}
        />

        <MarketTabPanel
          market="pvpc"
          isSelected={selectedMarket === 'pvpc'}
          lang={lang}
          activeSeries={displayedRecord?.pvpc}
          activeDelta={computeDeltaForMarket({
            market: 'pvpc',
            effectiveDayChoice,
            displayedRecord,
            dayContext,
          })}
          formattedDisplayedDate={formattedDisplayedDate}
          copy={copy}
          showQuarterHours={false}
          onToggleQuarterHours={() => {}}
        />
      </Tabs>

      <div className="grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby={historyHeadingId}
          className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6 lg:col-span-7"
        >
          <h2 id={historyHeadingId} className="m-0 font-display text-xl font-bold text-ink">
            {copy.weekHistory.heading}
          </h2>
          <p className="mt-1.5 mb-0 text-sm text-ink-muted">{copy.weekHistory.subheading}</p>

          <div className="mt-4 rounded-xl border border-border bg-bg">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <caption className="sr-only">{copy.weekHistory.heading}</caption>
              <thead className="border-b border-border bg-surface-subtle">
                <tr>
                  <th scope="col" className="p-2.5 font-semibold text-ink sm:px-4 sm:py-3">
                    {copy.weekHistory.dateHeader}
                  </th>
                  <th
                    scope="col"
                    className="p-2.5 text-right font-semibold text-ink sm:px-4 sm:py-3"
                  >
                    {copy.weekHistory.omieAvgHeader}
                  </th>
                  <th
                    scope="col"
                    className="p-2.5 text-right font-semibold text-ink sm:px-4 sm:py-3"
                  >
                    {copy.weekHistory.pvpcAvgHeader}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {[...dayContext.recentDays].reverse().map((day) => (
                  <tr key={day.date}>
                    <th
                      scope="row"
                      className="p-2.5 font-semibold text-ink tabular-nums sm:px-4 sm:py-3"
                    >
                      {formatMadridDisplayDate(day.date, lang)}
                    </th>
                    <td className="p-2.5 text-right font-semibold text-ink tabular-nums sm:px-4 sm:py-3">
                      {day.omie ? `${formatPriceEurMwh(day.omie.averageEurMwh, lang)} €` : '—'}
                    </td>
                    <td className="p-2.5 text-right text-ink-muted tabular-nums sm:px-4 sm:py-3">
                      {day.pvpc ? `${formatPriceEurMwh(day.pvpc.averageEurMwh, lang)} €` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-5 shrink-0 text-eco" aria-hidden="true" />
            <h2 className="m-0 font-display text-xl font-bold text-ink">
              {copy.methodology.heading}
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {copy.methodology.sourcesText}
          </p>
          <ul className="mt-4 flex list-none flex-col gap-2.5 p-0 text-sm text-ink">
            <li className="rounded-xl border border-border bg-bg p-3">
              <strong className="font-semibold">{copy.methodology.updatedPrefix}</strong>{' '}
              <span className="tabular-nums">
                {formatIsoTimestampMadrid(snapshot.generatedAt, lang)}
              </span>
            </li>
            {snapshot.sourceStatus.crossCheckedDates.length > 0 && (
              <li className="rounded-xl border border-eco/25 bg-emerald-50 p-3 text-eco">
                {copy.methodology.crossCheckVerifiedPrefix}{' '}
                <strong>{snapshot.sourceStatus.crossCheckedDates.length}</strong>{' '}
                {copy.methodology.crossCheckVerifiedSuffix}:{' '}
                <strong className="tabular-nums">
                  {formatPriceEurMwh(snapshot.sourceStatus.maxOmieDeltaEurMwh, lang)} €/MWh
                </strong>
                ).
              </li>
            )}
            {snapshot.sourceStatus.fallbackUsed !== 'live' && (
              <li className="rounded-xl border border-brand-ink/25 bg-brand-soft p-3 text-brand-ink">
                {copy.methodology.fallbackNoticeSeed}
              </li>
            )}
          </ul>
        </aside>
      </div>
    </div>
  );
}
