import { describe, expect, it } from 'vitest';
import {
  addMadridDays,
  buildMwhPriceSnapshot,
  formatPriceEurKwh,
  formatPriceEurMwh,
  getMadridDateString,
  isValidMwhPriceSnapshot,
  parseOmieMarginalPdbc,
  parseReeMarketPricesResponse,
  resolveDisplayedDayContext,
} from '../../src/lib/mwh-prices';

function buildReeMockPayload(opts: {
  date: string;
  offset?: '+01:00' | '+02:00';
  pvpcValues?: readonly number[];
  spotValues?: readonly number[];
  pvpcDatetimes?: readonly string[];
  spotDatetimes?: readonly string[];
}) {
  const offset = opts.offset ?? '+01:00';
  const pvpcList = opts.pvpcValues ?? Array.from({ length: 24 }, (_, h) => 150 + h * 5);
  const spotList = opts.spotValues ?? Array.from({ length: 96 }, (_, q) => 120 + (q % 24) * 3);

  const pvpcDatetimes =
    opts.pvpcDatetimes ??
    pvpcList.map((_, h) => `${opts.date}T${String(h).padStart(2, '0')}:00:00.000${offset}`);

  const spotDatetimes =
    opts.spotDatetimes ??
    spotList.map((_, q) => {
      const hour = Math.floor(q / 4);
      const min = (q % 4) * 15;
      return `${opts.date}T${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}:00.000${offset}`;
    });

  return {
    data: {
      type: 'Precios mercado peninsular en tiempo real',
      id: 'mer13',
      attributes: {
        title: 'Precios mercado peninsular en tiempo real',
        'last-update': `${opts.date}T20:46:03.000${offset}`,
      },
    },
    included: [
      {
        type: 'PVPC',
        id: '1001',
        attributes: {
          title: 'PVPC',
          'last-update': `${opts.date}T20:46:03.000${offset}`,
          values: pvpcList.map((value, idx) => ({
            value,
            percentage: 0.5,
            datetime: pvpcDatetimes[idx],
          })),
        },
      },
      {
        type: 'Precio mercado spot',
        id: '600',
        attributes: {
          title: 'Precio mercado spot',
          'last-update': `${opts.date}T14:40:38.000${offset}`,
          values: spotList.map((value, idx) => ({
            value,
            percentage: 0.5,
            datetime: spotDatetimes[idx],
          })),
        },
      },
    ],
  };
}

function buildOmieCsv(opts: {
  date: string;
  esValues: readonly number[];
  ptValues?: readonly number[];
}): string {
  const [y, m, d] = opts.date.split('-');
  const lines = ['MARGINALPDBC;'];
  for (let i = 0; i < opts.esValues.length; i += 1) {
    const pt = opts.ptValues?.[i] ?? opts.esValues[i]!;
    const es = opts.esValues[i]!;
    lines.push(`${y};${Number(m)};${Number(d)};${i + 1};${pt};${es};`);
  }
  lines.push('*');
  return lines.join('\n');
}

describe('Madrid calendar helpers', () => {
  it('computes Europe/Madrid date correctly across UTC midnight boundary', () => {
    // 23:30 UTC on Dec 16 is already 00:30 CET on Dec 17 in Madrid
    const utcLateNight = new Date('2026-12-16T23:30:00Z');
    expect(getMadridDateString(utcLateNight)).toBe('2026-12-17');

    // 21:30 UTC on Jul 10 is 23:30 CEST on Jul 10 in Madrid
    const summerNight = new Date('2026-07-10T21:30:00Z');
    expect(getMadridDateString(summerNight)).toBe('2026-07-10');
  });

  it('shifts calendar dates cleanly across month, year, and DST boundaries', () => {
    expect(addMadridDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addMadridDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addMadridDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addMadridDays('2026-10-25', 1)).toBe('2026-10-26');
  });
});

describe('OMIE marginalpdbc parser', () => {
  it('parses 96 quarter-hour intervals and reads Spain (column 6) instead of Portugal (column 5)', () => {
    const esValues = Array.from({ length: 96 }, (_, i) => (i === 95 ? 178.87 : 200 + (i % 10)));
    const ptValues = Array.from({ length: 96 }, (_, i) => (i === 95 ? 211.14 : 250 + (i % 10)));
    const csv = buildOmieCsv({ date: '2026-12-16', esValues, ptValues });

    const parsed = parseOmieMarginalPdbc(csv);
    expect(parsed).not.toBeNull();
    expect(parsed!.date).toBe('2026-12-16');
    expect(parsed!.prices).toHaveLength(96);
    expect(parsed!.prices[95]).toBe(178.87);
  });

  it('rejects incomplete OMIE CSV feeds (< 92 quarter-hour periods when sub-hourly, or malformed header)', () => {
    const partialCsv = buildOmieCsv({
      date: '2026-12-16',
      esValues: Array.from({ length: 12 }, () => 180),
    });
    expect(parseOmieMarginalPdbc(partialCsv)).toBeNull();
    expect(parseOmieMarginalPdbc('NOT_OMIE;1;2;3')).toBeNull();
  });
});

describe('REE REData parser, cross-validation, and snapshot builder', () => {
  it('computes accurate mean, min, max, hourly aggregation, and tier classification from 96 spot + 24 PVPC intervals', () => {
    const spotValues = Array.from({ length: 96 }, (_, i) => {
      if (i === 13) return 150.25; // 03:15–03:30
      if (i === 80) return 260.75; // 20:00–20:15
      return 200;
    });
    const pvpcValues = Array.from({ length: 24 }, (_, h) => {
      if (h === 4) return 164.08;
      if (h === 20) return 341.99;
      return 230;
    });
    const ree = buildReeMockPayload({ date: '2026-12-16', spotValues, pvpcValues });
    const parsedRee = parseReeMarketPricesResponse(ree);
    expect(parsedRee.get('2026-12-16')?.omie?.prices).toHaveLength(96);
    expect(parsedRee.get('2026-12-16')?.pvpc?.prices).toHaveLength(24);

    const omieCsv = buildOmieCsv({ date: '2026-12-16', esValues: spotValues });
    const snapshot = buildMwhPriceSnapshot({
      reePayload: ree,
      omieCsvByDate: { '2026-12-16': omieCsv },
      generatedAt: '2026-12-16T21:15:00.000Z',
    });

    expect(isValidMwhPriceSnapshot(snapshot)).toBe(true);
    expect(snapshot.sourceStatus.crossCheckedDates).toEqual(['2026-12-16']);
    expect(snapshot.sourceStatus.maxOmieDeltaEurMwh).toBe(0);
    expect(snapshot.sourceStatus.secondary).toBe('omie-marginalpdbc');

    const day = snapshot.days[0]!;
    expect(day.omie?.resolution).toBe('15m');
    expect(day.omie?.intervalCount).toBe(96);
    expect(day.omie?.hourly).toHaveLength(24);
    expect(day.omie?.quarterHourly).toHaveLength(96);
    expect(day.omie?.min).toEqual({
      priceEurMwh: 150.25,
      rangeLabel: '03:15–03:30',
      slotIndex: 13,
    });
    expect(day.omie?.max).toEqual({
      priceEurMwh: 260.75,
      rangeLabel: '20:00–20:15',
      slotIndex: 80,
    });

    // Ensure hourly mean matches exact arithmetic mean across 96 values
    const expectedMean = Number(
      (spotValues.reduce((acc, v) => acc + v, 0) / spotValues.length).toFixed(2),
    );
    expect(day.omie?.averageEurMwh).toBe(expectedMean);

    expect(day.pvpc?.resolution).toBe('1h');
    expect(day.pvpc?.intervalCount).toBe(24);
    expect(day.pvpc?.min).toEqual({
      priceEurMwh: 164.08,
      rangeLabel: '04:00–05:00',
      slotIndex: 4,
    });
    expect(day.pvpc?.max).toEqual({
      priceEurMwh: 341.99,
      rangeLabel: '20:00–21:00',
      slotIndex: 20,
    });
    expect(day.pvpc?.hourly.some((s) => s.tier === 'low')).toBe(true);
    expect(day.pvpc?.hourly.some((s) => s.tier === 'high')).toBe(true);
  });

  it('handles 25-hour (100 quarter-hour) DST autumn clock-change days without collapsing the repeated 02:00 hour', () => {
    const pvpcDatetimes: string[] = [];
    for (let h = 0; h < 24; h += 1) {
      if (h === 2) {
        pvpcDatetimes.push('2026-10-25T02:00:00.000+02:00');
        pvpcDatetimes.push('2026-10-25T02:00:00.000+01:00');
      } else {
        const offset = h < 2 ? '+02:00' : '+01:00';
        pvpcDatetimes.push(`2026-10-25T${String(h).padStart(2, '0')}:00:00.000${offset}`);
      }
    }

    const spotDatetimes: string[] = [];
    for (let h = 0; h < 24; h += 1) {
      if (h === 2) {
        for (const offset of ['+02:00', '+01:00'] as const) {
          for (let q = 0; q < 4; q += 1) {
            spotDatetimes.push(`2026-10-25T02:${String(q * 15).padStart(2, '0')}:00.000${offset}`);
          }
        }
      } else {
        const offset = h < 2 ? '+02:00' : '+01:00';
        for (let q = 0; q < 4; q += 1) {
          spotDatetimes.push(
            `2026-10-25T${String(h).padStart(2, '0')}:${String(q * 15).padStart(2, '0')}:00.000${offset}`,
          );
        }
      }
    }

    const ree = buildReeMockPayload({
      date: '2026-10-25',
      pvpcValues: Array.from({ length: 25 }, (_, i) => 100 + i),
      pvpcDatetimes,
      spotValues: Array.from({ length: 100 }, (_, i) => 90 + i),
      spotDatetimes,
    });

    const snapshot = buildMwhPriceSnapshot({
      reePayload: ree,
      generatedAt: '2026-10-25T20:00:00.000Z',
    });

    const day = snapshot.days[0]!;
    expect(day.pvpc?.intervalCount).toBe(25);
    expect(day.pvpc?.hourly).toHaveLength(25);
    expect(day.omie?.intervalCount).toBe(100);
    expect(day.omie?.hourly).toHaveLength(25);
    expect(new Set(day.omie?.hourly.map((s) => s.label)).size).toBe(25);
  });

  it('prefers OMIE CSV if REE spot diverges beyond tolerance and builds OMIE day even when REE omits spot', () => {
    const omieValues = Array.from({ length: 96 }, () => 185.5);
    const corruptedReeSpot = Array.from({ length: 96 }, () => 999.9);
    const ree = buildReeMockPayload({
      date: '2026-12-16',
      spotValues: corruptedReeSpot,
    });

    const snapshot = buildMwhPriceSnapshot({
      reePayload: ree,
      omieCsvByDate: {
        '2026-12-16': buildOmieCsv({ date: '2026-12-16', esValues: omieValues }),
      },
      generatedAt: '2026-12-16T15:20:00.000Z',
    });

    expect(snapshot.sourceStatus.secondary).toBe('mismatch-fallback');
    expect(snapshot.days[0]?.omie?.averageEurMwh).toBe(185.5);
  });
});

describe('Displayed day rollover and formatting', () => {
  it('automatically rolls over D+1 into active today at Europe/Madrid midnight without rebuild', () => {
    const day1 = buildReeMockPayload({
      date: '2026-12-16',
      spotValues: Array.from({ length: 96 }, () => 200),
      pvpcValues: Array.from({ length: 24 }, () => 240),
    });
    const day2 = buildReeMockPayload({
      date: '2026-12-17',
      spotValues: Array.from({ length: 96 }, () => 180),
      pvpcValues: Array.from({ length: 24 }, () => 210),
    });
    const mergedRee = {
      ...day1,
      included: day1.included.map((series, idx) => ({
        ...series,
        attributes: {
          ...series.attributes,
          values: [...series.attributes.values, ...day2.included[idx]!.attributes.values],
        },
      })),
    };

    const snapshot = buildMwhPriceSnapshot({
      reePayload: mergedRee,
      generatedAt: '2026-12-16T21:15:00.000Z',
    });

    // At 23:30 on Dec 16 -> today is Dec 16, tomorrow is Dec 17
    const beforeMidnight = resolveDisplayedDayContext(snapshot, '2026-12-16');
    expect(beforeMidnight.isStale).toBe(false);
    expect(beforeMidnight.activeDay?.date).toBe('2026-12-16');
    expect(beforeMidnight.tomorrowDay?.date).toBe('2026-12-17');

    // At 00:05 on Dec 17 -> Dec 17 becomes today and Dec 16 becomes yesterday for delta calculation
    const afterMidnight = resolveDisplayedDayContext(snapshot, '2026-12-17');
    expect(afterMidnight.isStale).toBe(false);
    expect(afterMidnight.activeDay?.date).toBe('2026-12-17');
    expect(afterMidnight.tomorrowDay).toBeUndefined();
    expect(afterMidnight.yesterdayDay?.date).toBe('2026-12-16');
    expect(afterMidnight.omieDeltaVsYesterday).toBe(-20);
    expect(afterMidnight.pvpcDeltaVsYesterday).toBe(-30);

    // If snapshot lags multiple days -> isStale = true with latest valid day
    const staleContext = resolveDisplayedDayContext(snapshot, '2026-12-20');
    expect(staleContext.isStale).toBe(true);
    expect(staleContext.activeDay?.date).toBe('2026-12-17');
  });

  it('formats €/MWh and €/kWh deterministically using Spanish decimal comma', () => {
    expect(formatPriceEurMwh(207.5, 'es')).toBe('207,50');
    expect(formatPriceEurMwh(207.5, 'ca')).toBe('207,50');
    expect(formatPriceEurKwh(207.5, 'es')).toBe('0,208');
  });
});
