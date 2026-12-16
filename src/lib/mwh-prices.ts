export const MADRID_TIMEZONE = 'Europe/Madrid';
export const MIN_VALID_PRICE_EUR_MWH = -500;
export const MAX_VALID_PRICE_EUR_MWH = 4000;
export const CROSS_CHECK_TOLERANCE_EUR_MWH = 0.02;

export type MarketSeriesId = 'omie' | 'pvpc';
export type PriceTier = 'low' | 'mid' | 'high';
export type SourceFallbackMode = 'live' | 'published-pages' | 'seed';

export interface HourlySlot {
  slotIndex: number;
  hour: number;
  label: string;
  rangeLabel: string;
  priceEurMwh: number;
  minEurMwh?: number;
  maxEurMwh?: number;
  tier: PriceTier;
}

export interface QuarterHourPoint {
  slotIndex: number;
  timeLabel: string;
  rangeLabel: string;
  priceEurMwh: number;
  tier: PriceTier;
}

export interface MarketExtreme {
  priceEurMwh: number;
  rangeLabel: string;
  slotIndex: number;
}

export interface MarketDaySeries {
  resolution: '15m' | '1h';
  intervalCount: number;
  averageEurMwh: number;
  min: MarketExtreme;
  max: MarketExtreme;
  hourly: readonly HourlySlot[];
  quarterHourly?: readonly QuarterHourPoint[];
  lastUpdate: string | null;
}

export interface DailyPriceRecord {
  date: string;
  omie?: MarketDaySeries;
  pvpc?: MarketDaySeries;
}

export interface MwhSourceStatus {
  primary: 'ree-redata';
  secondary: 'omie-marginalpdbc' | 'none' | 'mismatch-fallback';
  crossCheckedDates: readonly string[];
  maxOmieDeltaEurMwh: number;
  fallbackUsed: SourceFallbackMode;
}

export interface MwhPriceSnapshot {
  version: 1;
  timezone: 'Europe/Madrid';
  generatedAt: string;
  sourceStatus: MwhSourceStatus;
  days: readonly DailyPriceRecord[];
}

export interface DisplayedDayContext {
  referenceDate: string;
  activeDay: DailyPriceRecord | undefined;
  tomorrowDay: DailyPriceRecord | undefined;
  yesterdayDay: DailyPriceRecord | undefined;
  isStale: boolean;
  omieDeltaVsYesterday: number | null;
  pvpcDeltaVsYesterday: number | null;
  recentDays: readonly DailyPriceRecord[];
}

interface RawPoint {
  datetime: string;
  date: string;
  timeLabel: string;
  hour: number;
  minute: number;
  priceEurMwh: number;
}

interface RawDateSeries {
  points: RawPoint[];
  lastUpdate: string | null;
}

export interface ParsedOmieDay {
  date: string;
  prices: readonly number[];
  resolution: '15m' | '1h';
}

const VALID_HOURLY_COUNTS = new Set([23, 24, 25]);
const VALID_QUARTER_COUNTS = new Set([92, 96, 100]);

const madridPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: MADRID_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function roundPrice(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isValidPrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= MIN_VALID_PRICE_EUR_MWH &&
    value <= MAX_VALID_PRICE_EUR_MWH
  );
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Format any instant as `YYYY-MM-DD` in `Europe/Madrid`.
 */
export function getMadridDateString(date = new Date()): string {
  const parts = madridPartsFormatter.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Shift a `YYYY-MM-DD` calendar date cleanly across months, years, and DST transitions.
 */
export function addMadridDays(dateStr: string, deltaDays: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date string: ${dateStr}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const shifted = new Date(Date.UTC(year, month - 1, day + deltaDays, 12, 0, 0));
  return `${shifted.getUTCFullYear()}-${padTwo(shifted.getUTCMonth() + 1)}-${padTwo(shifted.getUTCDate())}`;
}

function extractMadridPointMeta(
  isoDatetime: unknown,
): { date: string; timeLabel: string; hour: number; minute: number } | null {
  if (typeof isoDatetime !== 'string') {
    return null;
  }
  const parsed = new Date(isoDatetime);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  const parts = madridPartsFormatter.formatToParts(parsed);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  const hourStr = parts.find((p) => p.type === 'hour')?.value;
  const minuteStr = parts.find((p) => p.type === 'minute')?.value;

  if (!year || !month || !day || !hourStr || !minuteStr) {
    return null;
  }

  return {
    date: `${year}-${month}-${day}`,
    timeLabel: `${hourStr}:${minuteStr}`,
    hour: Number(hourStr),
    minute: Number(minuteStr),
  };
}

function computeTercileCutoffs(
  values: readonly number[],
): { lowMax: number; highMin: number } | null {
  if (values.length < 3) {
    return null;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const minVal = sorted[0]!;
  const maxVal = sorted[sorted.length - 1]!;
  if (Math.abs(maxVal - minVal) < 0.01) {
    return null;
  }
  const lowIdx = Math.floor((sorted.length - 1) / 3);
  const highIdx = Math.floor(((sorted.length - 1) * 2) / 3);
  return {
    lowMax: sorted[lowIdx]!,
    highMin: sorted[highIdx]!,
  };
}

function classifyTier(
  price: number,
  cutoffs: { lowMax: number; highMin: number } | null,
): PriceTier {
  if (!cutoffs) {
    return 'mid';
  }
  if (price <= cutoffs.lowMax) {
    return 'low';
  }
  if (price >= cutoffs.highMin) {
    return 'high';
  }
  return 'mid';
}

function formatMinuteRange(hour: number, minute: number, durationMinutes: 15 | 60): string {
  const start = `${padTwo(hour)}:${padTwo(minute)}`;
  const totalEnd = hour * 60 + minute + durationMinutes;
  const endHour = Math.floor(totalEnd / 60) % 24;
  const endMin = totalEnd % 60;
  return `${start}–${padTwo(endHour)}:${padTwo(endMin)}`;
}

function formatHourRangeWithSuffix(
  hour: number,
  duplicateCount: number,
): {
  label: string;
  rangeLabel: string;
} {
  const baseLabel = `${padTwo(hour)}:00`;
  const nextHour = (hour + 1) % 24;
  const baseRange = `${baseLabel}–${padTwo(nextHour)}:00`;
  if (duplicateCount <= 1) {
    return { label: baseLabel, rangeLabel: baseRange };
  }
  return { label: `${baseLabel}*`, rangeLabel: `${baseRange}*` };
}

function isExpectedIntervalCount(count: number, resolution: '15m' | '1h'): boolean {
  return resolution === '15m' ? VALID_QUARTER_COUNTS.has(count) : VALID_HOURLY_COUNTS.has(count);
}

function buildDaySeriesFromPoints(
  points: readonly RawPoint[],
  lastUpdate: string | null,
): MarketDaySeries | null {
  if (points.length === 0) {
    return null;
  }

  const isQuarterHourly = points.length >= 92;
  const resolution: '15m' | '1h' = isQuarterHourly ? '15m' : '1h';
  if (!isExpectedIntervalCount(points.length, resolution)) {
    return null;
  }

  const rawPrices = points.map((p) => roundPrice(p.priceEurMwh));
  const averageEurMwh = roundPrice(rawPrices.reduce((sum, val) => sum + val, 0) / rawPrices.length);

  let minSlot = 0;
  let maxSlot = 0;
  for (let i = 1; i < rawPrices.length; i += 1) {
    if (rawPrices[i]! < rawPrices[minSlot]!) {
      minSlot = i;
    }
    if (rawPrices[i]! > rawPrices[maxSlot]!) {
      maxSlot = i;
    }
  }

  const rawCutoffs = computeTercileCutoffs(rawPrices);
  const durationMinutes: 15 | 60 = resolution === '15m' ? 15 : 60;

  const minPoint = points[minSlot]!;
  const maxPoint = points[maxSlot]!;

  const min: MarketExtreme = {
    priceEurMwh: rawPrices[minSlot]!,
    rangeLabel: formatMinuteRange(minPoint.hour, minPoint.minute, durationMinutes),
    slotIndex: minSlot,
  };
  const max: MarketExtreme = {
    priceEurMwh: rawPrices[maxSlot]!,
    rangeLabel: formatMinuteRange(maxPoint.hour, maxPoint.minute, durationMinutes),
    slotIndex: maxSlot,
  };

  if (resolution === '1h') {
    const seenHours = new Map<number, number>();
    const hourly: HourlySlot[] = points.map((point, idx) => {
      const seen = (seenHours.get(point.hour) ?? 0) + 1;
      seenHours.set(point.hour, seen);
      const { label, rangeLabel } = formatHourRangeWithSuffix(point.hour, seen);
      const priceEurMwh = rawPrices[idx]!;
      return {
        slotIndex: idx,
        hour: point.hour,
        label,
        rangeLabel,
        priceEurMwh,
        tier: classifyTier(priceEurMwh, rawCutoffs),
      };
    });

    return {
      resolution,
      intervalCount: points.length,
      averageEurMwh,
      min,
      max,
      hourly,
      lastUpdate,
    };
  }

  // Group 15-minute intervals into sequential clock hours (handling repeated DST 02:00 cleanly)
  const quarterHourly: QuarterHourPoint[] = points.map((point, idx) => ({
    slotIndex: idx,
    timeLabel: point.timeLabel,
    rangeLabel: formatMinuteRange(point.hour, point.minute, 15),
    priceEurMwh: rawPrices[idx]!,
    tier: classifyTier(rawPrices[idx]!, rawCutoffs),
  }));

  const hourBuckets: Array<{ hour: number; prices: number[] }> = [];
  for (let i = 0; i < points.length; i += 1) {
    const point = points[i]!;
    const lastBucket = hourBuckets[hourBuckets.length - 1];
    if (!lastBucket || lastBucket.hour !== point.hour || lastBucket.prices.length >= 4) {
      hourBuckets.push({ hour: point.hour, prices: [rawPrices[i]!] });
    } else {
      lastBucket.prices.push(rawPrices[i]!);
    }
  }

  const hourlyMeans = hourBuckets.map((bucket) =>
    roundPrice(bucket.prices.reduce((sum, v) => sum + v, 0) / bucket.prices.length),
  );
  const hourlyCutoffs = computeTercileCutoffs(hourlyMeans);
  const seenHours = new Map<number, number>();

  const hourly: HourlySlot[] = hourBuckets.map((bucket, idx) => {
    const seen = (seenHours.get(bucket.hour) ?? 0) + 1;
    seenHours.set(bucket.hour, seen);
    const { label, rangeLabel } = formatHourRangeWithSuffix(bucket.hour, seen);
    const priceEurMwh = hourlyMeans[idx]!;
    return {
      slotIndex: idx,
      hour: bucket.hour,
      label,
      rangeLabel,
      priceEurMwh,
      minEurMwh: Math.min(...bucket.prices),
      maxEurMwh: Math.max(...bucket.prices),
      tier: classifyTier(priceEurMwh, hourlyCutoffs),
    };
  });

  return {
    resolution,
    intervalCount: points.length,
    averageEurMwh,
    min,
    max,
    hourly,
    quarterHourly,
    lastUpdate,
  };
}

function buildPointsFromFlatPrices(date: string, prices: readonly number[]): RawPoint[] {
  const isQuarterHourly = prices.length >= 92;
  const stepMinutes = isQuarterHourly ? 15 : 60;
  const points: RawPoint[] = [];

  for (let idx = 0; idx < prices.length; idx += 1) {
    const totalMinutes = idx * stepMinutes;
    const rawHour = Math.floor(totalMinutes / 60);
    // Map extra 25th hour (autumn DST) or 92/100 intervals deterministically into wall-clock labels
    const hour = rawHour >= 24 ? 2 : rawHour;
    const minute = totalMinutes % 60;
    points.push({
      datetime: `${date}T${padTwo(hour)}:${padTwo(minute)}:00+01:00`,
      date,
      timeLabel: `${padTwo(hour)}:${padTwo(minute)}`,
      hour,
      minute,
      priceEurMwh: prices[idx]!,
    });
  }

  return points;
}

/**
 * Parse `apidatos.ree.es` `/datos/mercados/precios-mercados-tiempo-real` response into
 * per-date raw series keyed by `YYYY-MM-DD` in `Europe/Madrid`.
 */
export function parseReeMarketPricesResponse(payload: unknown): Map<
  string,
  {
    omie?: { prices: readonly number[]; points: RawPoint[]; lastUpdate: string | null };
    pvpc?: { prices: readonly number[]; points: RawPoint[]; lastUpdate: string | null };
  }
> {
  const byDate = new Map<
    string,
    {
      omie?: { prices: readonly number[]; points: RawPoint[]; lastUpdate: string | null };
      pvpc?: { prices: readonly number[]; points: RawPoint[]; lastUpdate: string | null };
    }
  >();

  if (!payload || typeof payload !== 'object') {
    return byDate;
  }

  const included = (payload as { included?: unknown }).included;
  if (!Array.isArray(included)) {
    return byDate;
  }

  for (const item of included) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const entry = item as {
      id?: unknown;
      type?: unknown;
      attributes?: {
        'last-update'?: unknown;
        values?: unknown;
      };
    };

    const idStr = typeof entry.id === 'string' ? entry.id : String(entry.id ?? '');
    const seriesKey: MarketSeriesId | null =
      idStr === '1001' || entry.type === 'PVPC'
        ? 'pvpc'
        : idStr === '600' || entry.type === 'Precio mercado spot'
          ? 'omie'
          : null;

    if (!seriesKey || !Array.isArray(entry.attributes?.values)) {
      continue;
    }

    const lastUpdate =
      typeof entry.attributes['last-update'] === 'string' ? entry.attributes['last-update'] : null;

    const grouped = new Map<string, RawDateSeries>();
    for (const rawValue of entry.attributes.values) {
      if (!rawValue || typeof rawValue !== 'object') {
        continue;
      }
      const pointObj = rawValue as { value?: unknown; datetime?: unknown };
      if (!isValidPrice(pointObj.value)) {
        continue;
      }
      const meta = extractMadridPointMeta(pointObj.datetime);
      if (!meta) {
        continue;
      }

      const bucket = grouped.get(meta.date) ?? { points: [], lastUpdate };
      bucket.points.push({
        datetime: String(pointObj.datetime),
        date: meta.date,
        timeLabel: meta.timeLabel,
        hour: meta.hour,
        minute: meta.minute,
        priceEurMwh: pointObj.value,
      });
      grouped.set(meta.date, bucket);
    }

    for (const [date, series] of grouped.entries()) {
      const existing = byDate.get(date) ?? {};
      existing[seriesKey] = {
        prices: series.points.map((p) => roundPrice(p.priceEurMwh)),
        points: series.points,
        lastUpdate: series.lastUpdate,
      };
      byDate.set(date, existing);
    }
  }

  return byDate;
}

/**
 * Parse OMIE `marginalpdbc_YYYYMMDD.1` public CSV using column 6 (`ES` marginal price).
 */
export function parseOmieMarginalPdbc(csvText: string): ParsedOmieDay | null {
  if (typeof csvText !== 'string' || !csvText.trimStart().startsWith('MARGINALPDBC')) {
    return null;
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('MARGINALPDBC') && line !== '*');

  if (lines.length === 0) {
    return null;
  }

  let detectedDate: string | null = null;
  const rows: Array<{ period: number; priceEs: number }> = [];

  for (const line of lines) {
    const parts = line.split(';');
    if (parts.length < 6) {
      return null;
    }

    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    const period = Number(parts[3]);
    const priceEsRaw = (parts[5] ?? '').replace(',', '.').trim();
    const priceEs = Number(priceEsRaw);

    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      !Number.isInteger(day) ||
      !Number.isInteger(period) ||
      period < 1 ||
      period > 100 ||
      priceEsRaw.length === 0 ||
      !isValidPrice(priceEs)
    ) {
      return null;
    }

    const rowDate = `${year}-${padTwo(month)}-${padTwo(day)}`;
    if (detectedDate === null) {
      detectedDate = rowDate;
    } else if (detectedDate !== rowDate) {
      return null;
    }

    rows.push({ period, priceEs: roundPrice(priceEs) });
  }

  rows.sort((a, b) => a.period - b.period);
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i]!.period !== i + 1) {
      return null;
    }
  }

  const resolution: '15m' | '1h' = rows.length >= 92 ? '15m' : '1h';
  if (!isExpectedIntervalCount(rows.length, resolution) || !detectedDate) {
    return null;
  }

  return {
    date: detectedDate,
    prices: rows.map((row) => row.priceEs),
    resolution,
  };
}

/**
 * Assemble a validated, cross-checked `MwhPriceSnapshot` from REE REData JSON and optional OMIE CSVs.
 */
export function buildMwhPriceSnapshot(opts: {
  reePayload: unknown;
  omieCsvByDate?: Record<string, string>;
  generatedAt?: string;
  fallbackUsed?: SourceFallbackMode;
}): MwhPriceSnapshot {
  const reeByDate = parseReeMarketPricesResponse(opts.reePayload);
  const omieParsedByDate = new Map<string, ParsedOmieDay>();

  if (opts.omieCsvByDate) {
    for (const csv of Object.values(opts.omieCsvByDate)) {
      const parsed = parseOmieMarginalPdbc(csv);
      if (parsed) {
        omieParsedByDate.set(parsed.date, parsed);
      }
    }
  }

  const allDates = new Set<string>([...reeByDate.keys(), ...omieParsedByDate.keys()]);
  const sortedDates = [...allDates].sort();

  const crossCheckedDates: string[] = [];
  let maxOmieDeltaEurMwh = 0;
  let hadMismatch = false;
  let usedOmieSecondary = false;

  const days: DailyPriceRecord[] = [];

  for (const date of sortedDates) {
    const reeEntry = reeByDate.get(date);
    const omieParsed = omieParsedByDate.get(date);

    let pvpcSeries: MarketDaySeries | undefined;
    if (reeEntry?.pvpc) {
      pvpcSeries =
        buildDaySeriesFromPoints(reeEntry.pvpc.points, reeEntry.pvpc.lastUpdate) ?? undefined;
    }

    let omieSeries: MarketDaySeries | undefined;
    const reeOmie = reeEntry?.omie;

    if (reeOmie && omieParsed) {
      usedOmieSecondary = true;
      if (reeOmie.prices.length === omieParsed.prices.length) {
        let localMaxDelta = 0;
        for (let i = 0; i < reeOmie.prices.length; i += 1) {
          const delta = Math.abs(reeOmie.prices[i]! - omieParsed.prices[i]!);
          if (delta > localMaxDelta) {
            localMaxDelta = delta;
          }
        }
        localMaxDelta = roundPrice(localMaxDelta);
        if (localMaxDelta <= CROSS_CHECK_TOLERANCE_EUR_MWH) {
          crossCheckedDates.push(date);
          if (localMaxDelta > maxOmieDeltaEurMwh) {
            maxOmieDeltaEurMwh = localMaxDelta;
          }
          omieSeries = buildDaySeriesFromPoints(reeOmie.points, reeOmie.lastUpdate) ?? undefined;
        } else {
          hadMismatch = true;
          omieSeries =
            buildDaySeriesFromPoints(
              buildPointsFromFlatPrices(date, omieParsed.prices),
              reeOmie.lastUpdate,
            ) ?? undefined;
        }
      } else {
        hadMismatch = true;
        omieSeries =
          buildDaySeriesFromPoints(
            buildPointsFromFlatPrices(date, omieParsed.prices),
            reeOmie.lastUpdate,
          ) ?? undefined;
      }
    } else if (reeOmie) {
      omieSeries = buildDaySeriesFromPoints(reeOmie.points, reeOmie.lastUpdate) ?? undefined;
    } else if (omieParsed) {
      usedOmieSecondary = true;
      omieSeries =
        buildDaySeriesFromPoints(buildPointsFromFlatPrices(date, omieParsed.prices), null) ??
        undefined;
    }

    if (omieSeries || pvpcSeries) {
      days.push({
        date,
        ...(omieSeries ? { omie: omieSeries } : {}),
        ...(pvpcSeries ? { pvpc: pvpcSeries } : {}),
      });
    }
  }

  const secondary: MwhSourceStatus['secondary'] = hadMismatch
    ? 'mismatch-fallback'
    : usedOmieSecondary
      ? 'omie-marginalpdbc'
      : 'none';

  return {
    version: 1,
    timezone: MADRID_TIMEZONE,
    generatedAt: opts.generatedAt ?? new Date().toISOString(),
    sourceStatus: {
      primary: 'ree-redata',
      secondary,
      crossCheckedDates,
      maxOmieDeltaEurMwh,
      fallbackUsed: opts.fallbackUsed ?? 'live',
    },
    days,
  };
}

function isValidMarketExtreme(val: unknown): val is MarketExtreme {
  if (!val || typeof val !== 'object') {
    return false;
  }
  const obj = val as Record<string, unknown>;
  return (
    isValidPrice(obj.priceEurMwh) &&
    typeof obj.rangeLabel === 'string' &&
    obj.rangeLabel.length > 0 &&
    typeof obj.slotIndex === 'number' &&
    Number.isInteger(obj.slotIndex) &&
    obj.slotIndex >= 0
  );
}

function isValidMarketDaySeries(val: unknown): val is MarketDaySeries {
  if (!val || typeof val !== 'object') {
    return false;
  }
  const obj = val as Record<string, unknown>;
  if (
    (obj.resolution !== '15m' && obj.resolution !== '1h') ||
    typeof obj.intervalCount !== 'number' ||
    !isExpectedIntervalCount(obj.intervalCount, obj.resolution) ||
    !isValidPrice(obj.averageEurMwh) ||
    !isValidMarketExtreme(obj.min) ||
    !isValidMarketExtreme(obj.max) ||
    !Array.isArray(obj.hourly) ||
    !VALID_HOURLY_COUNTS.has(obj.hourly.length)
  ) {
    return false;
  }

  for (const slot of obj.hourly) {
    if (!slot || typeof slot !== 'object') {
      return false;
    }
    const s = slot as Record<string, unknown>;
    if (
      typeof s.slotIndex !== 'number' ||
      typeof s.label !== 'string' ||
      typeof s.rangeLabel !== 'string' ||
      !isValidPrice(s.priceEurMwh) ||
      (s.tier !== 'low' && s.tier !== 'mid' && s.tier !== 'high')
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Runtime type-guard validating any loaded `MwhPriceSnapshot` JSON object before rendering.
 */
export function isValidMwhPriceSnapshot(value: unknown): value is MwhPriceSnapshot {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Record<string, unknown>;
  if (
    obj.version !== 1 ||
    obj.timezone !== MADRID_TIMEZONE ||
    typeof obj.generatedAt !== 'string' ||
    !obj.sourceStatus ||
    typeof obj.sourceStatus !== 'object' ||
    !Array.isArray(obj.days) ||
    obj.days.length === 0
  ) {
    return false;
  }

  for (const day of obj.days) {
    if (!day || typeof day !== 'object') {
      return false;
    }
    const d = day as Record<string, unknown>;
    if (typeof d.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
      return false;
    }
    if (!d.omie && !d.pvpc) {
      return false;
    }
    if (d.omie && !isValidMarketDaySeries(d.omie)) {
      return false;
    }
    if (d.pvpc && !isValidMarketDaySeries(d.pvpc)) {
      return false;
    }
  }

  return true;
}

/**
 * Merge newly fetched snapshot days over an existing valid snapshot, keeping up to `maxDays`.
 */
export function mergeMwhSnapshots(
  incoming: MwhPriceSnapshot,
  existing?: MwhPriceSnapshot | null,
  maxDays = 8,
): MwhPriceSnapshot {
  const byDate = new Map<string, DailyPriceRecord>();

  if (existing) {
    for (const day of existing.days) {
      byDate.set(day.date, day);
    }
  }

  for (const day of incoming.days) {
    const prev = byDate.get(day.date);
    byDate.set(day.date, {
      date: day.date,
      omie: day.omie ?? prev?.omie,
      pvpc: day.pvpc ?? prev?.pvpc,
    });
  }

  const sorted = [...byDate.values()]
    .filter((d) => Boolean(d.omie || d.pvpc))
    .sort((a, b) => a.date.localeCompare(b.date));

  const trimmed = sorted.length > maxDays ? sorted.slice(sorted.length - maxDays) : sorted;

  return {
    ...incoming,
    days: trimmed,
  };
}

/**
 * Resolve active Today / Tomorrow / Yesterday context for a given `Europe/Madrid` calendar date.
 * Automatically promotes `D+1` to active at Madrid midnight without requiring a CI rebuild.
 */
export function resolveDisplayedDayContext(
  snapshot: MwhPriceSnapshot,
  referenceDate = getMadridDateString(),
): DisplayedDayContext {
  const sorted = [...snapshot.days].sort((a, b) => a.date.localeCompare(b.date));
  const exactToday = sorted.find((d) => d.date === referenceDate);
  const tomorrowStr = addMadridDays(referenceDate, 1);
  const tomorrowDay = sorted.find((d) => d.date === tomorrowStr);

  // If today's date isn't present in the snapshot yet/anymore, display the latest available day < referenceDate (or latest overall)
  const latestNotFuture = [...sorted].reverse().find((d) => d.date <= referenceDate);
  const activeDay = exactToday ?? latestNotFuture ?? sorted[sorted.length - 1];
  const isStale = !exactToday;

  const activeReferenceDate = activeDay?.date ?? referenceDate;
  const yesterdayStr = addMadridDays(activeReferenceDate, -1);
  const yesterdayDay = sorted.find((d) => d.date === yesterdayStr);

  const omieDeltaVsYesterday =
    activeDay?.omie && yesterdayDay?.omie
      ? roundPrice(activeDay.omie.averageEurMwh - yesterdayDay.omie.averageEurMwh)
      : null;

  const pvpcDeltaVsYesterday =
    activeDay?.pvpc && yesterdayDay?.pvpc
      ? roundPrice(activeDay.pvpc.averageEurMwh - yesterdayDay.pvpc.averageEurMwh)
      : null;

  const recentDays = sorted.filter((d) => d.date <= activeReferenceDate).slice(-7);

  return {
    referenceDate,
    activeDay,
    tomorrowDay: exactToday ? tomorrowDay : undefined,
    yesterdayDay,
    isStale,
    omieDeltaVsYesterday,
    pvpcDeltaVsYesterday,
    recentDays,
  };
}

/**
 * Format an `€/MWh` price with Spanish/Catalan decimal comma and two decimal places.
 */
export function formatPriceEurMwh(priceEurMwh: number, locale: 'es' | 'ca' = 'es'): string {
  return new Intl.NumberFormat(locale === 'ca' ? 'ca-ES' : 'es-ES', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(priceEurMwh);
}

/**
 * Convert `€/MWh` into `€/kWh` and format deterministically to 3 decimal places.
 */
export function formatPriceEurKwh(priceEurMwh: number, locale: 'es' | 'ca' = 'es'): string {
  return new Intl.NumberFormat(locale === 'ca' ? 'ca-ES' : 'es-ES', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(priceEurMwh / 1000);
}
