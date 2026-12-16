import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addMadridDays,
  buildMwhPriceSnapshot,
  getMadridDateString,
  isValidMwhPriceSnapshot,
  mergeMwhSnapshots,
} from '../src/lib/mwh-prices.ts';

const ROOT_DIR = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const DATA_DIR = path.join(ROOT_DIR, 'src', 'data');
const SEED_PATH = path.join(DATA_DIR, 'mwh-prices.seed.json');
const GENERATED_PATH = path.join(DATA_DIR, 'mwh-prices.generated.json');

const REQUEST_TIMEOUT_MS = 12_000;
const USER_AGENT = 'IluroEnergia-PriceUpdater/1.0 (+https://www.iluroenergia.com)';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, init = {}, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (response.status === 404) {
        return response;
      }
      if (response.ok) {
        return response;
      }
      if (response.status !== 429 && response.status < 500) {
        throw new Error(`HTTP ${response.status} from ${url}`);
      }
      lastError = new Error(`Retryable HTTP ${response.status} from ${url}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
    if (attempt < maxAttempts) {
      await sleep(attempt * 800);
    }
  }
  throw lastError ?? new Error(`Failed to fetch ${url}`);
}

function readJsonSnapshotIfValid(filePath) {
  if (!existsSync(filePath)) {
    return null;
  }
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
    return isValidMwhPriceSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function resolvePublishedSnapshotUrl() {
  const explicit = process.env.PUBLISHED_SNAPSHOT_URL?.trim();
  const siteUrl = process.env.SITE_URL?.trim();
  const basePath = process.env.BASE_PATH?.trim() || '/';
  const rawCandidate =
    explicit ||
    (siteUrl
      ? `${siteUrl.replace(/\/+$/g, '')}/${basePath.replace(/^\/+|\/+$/g, '')}/datos/precios-mwh.json`.replace(
          /\/{2,}datos\//,
          '/datos/',
        )
      : '');

  if (!rawCandidate) {
    return null;
  }

  try {
    const parsed = new URL(rawCandidate);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

async function fetchPublishedSnapshotFallback() {
  const url = resolvePublishedSnapshotUrl();
  if (!url) {
    return null;
  }
  try {
    const res = await fetchWithRetry(
      url,
      { headers: { Accept: 'application/json', 'User-Agent': USER_AGENT } },
      2,
    );
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    return isValidMwhPriceSnapshot(data) ? data : null;
  } catch {
    return null;
  }
}

async function fetchReePayload(startDate, endDate) {
  const url =
    `https://apidatos.ree.es/es/datos/mercados/precios-mercados-tiempo-real` +
    `?start_date=${startDate}T00:00&end_date=${endDate}T23:59&time_trunc=hour`;
  const res = await fetchWithRetry(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': USER_AGENT,
    },
  });
  if (!res.ok) {
    throw new Error(`REE REData returned HTTP ${res.status}`);
  }
  return res.json();
}

async function fetchOmieCsv(dateStr) {
  const compact = dateStr.replace(/-/g, '');
  const url = `https://www.omie.es/es/file-download?parents=marginalpdbc&filename=marginalpdbc_${compact}.1`;
  const res = await fetchWithRetry(url, { headers: { 'User-Agent': USER_AGENT } }, 2);
  if (res.status === 404 || !res.ok) {
    return null;
  }
  return res.text();
}

async function run() {
  const args = new Set(process.argv.slice(2));
  const writeSeed = args.has('--write-seed');
  const strict = args.has('--strict');

  const today = getMadridDateString();
  const startDate = addMadridDays(today, -7);
  const tomorrow = addMadridDays(today, 1);

  const seedSnapshot = readJsonSnapshotIfValid(SEED_PATH);
  const existingGenerated = readJsonSnapshotIfValid(GENERATED_PATH);

  let reePayload = null;
  let reeError = null;
  try {
    reePayload = await fetchReePayload(startDate, tomorrow);
  } catch (error) {
    reeError = error instanceof Error ? error.message : String(error);
    console.warn(`[mwh-prices] REE fetch failed: ${reeError}`);
  }

  const omieCsvByDate = {};
  const omieDatesToFetch = [addMadridDays(today, -1), today, tomorrow];
  await Promise.all(
    omieDatesToFetch.map(async (dateStr) => {
      try {
        const csv = await fetchOmieCsv(dateStr);
        if (csv) {
          omieCsvByDate[dateStr] = csv;
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        console.warn(`[mwh-prices] OMIE CSV fetch failed for ${dateStr}: ${msg}`);
      }
    }),
  );

  let finalSnapshot = null;

  if (reePayload || Object.keys(omieCsvByDate).length > 0) {
    const candidate = buildMwhPriceSnapshot({
      reePayload: reePayload ?? {},
      omieCsvByDate,
      generatedAt: new Date().toISOString(),
      fallbackUsed: 'live',
    });

    if (isValidMwhPriceSnapshot(candidate)) {
      const prior = existingGenerated ?? seedSnapshot;
      finalSnapshot = mergeMwhSnapshots(candidate, prior, 9);
    }
  }

  if (!finalSnapshot) {
    if (strict) {
      throw new Error(
        `Strict mode failed without valid live MWh data (REE error: ${reeError ?? 'none'})`,
      );
    }

    const publishedFallback = await fetchPublishedSnapshotFallback();
    if (publishedFallback) {
      finalSnapshot = {
        ...publishedFallback,
        sourceStatus: {
          ...publishedFallback.sourceStatus,
          fallbackUsed: 'published-pages',
        },
      };
      console.warn('[mwh-prices] Using last-known-good snapshot from published Pages endpoint.');
    } else if (seedSnapshot) {
      finalSnapshot = {
        ...seedSnapshot,
        sourceStatus: {
          ...seedSnapshot.sourceStatus,
          fallbackUsed: 'seed',
        },
      };
      console.warn('[mwh-prices] Using repository seed snapshot fallback.');
    } else {
      throw new Error('No live, published, or seed MWh snapshot available.');
    }
  }

  mkdirSync(DATA_DIR, { recursive: true });
  const targetPath = writeSeed ? SEED_PATH : GENERATED_PATH;
  writeFileSync(targetPath, `${JSON.stringify(finalSnapshot, null, 2)}\n`, 'utf8');

  const latestDay = finalSnapshot.days[finalSnapshot.days.length - 1];
  console.log(
    `[mwh-prices] Wrote ${finalSnapshot.days.length} days (${finalSnapshot.days[0]?.date}..${latestDay?.date}) ` +
      `[fallback=${finalSnapshot.sourceStatus.fallbackUsed}, crossChecked=${finalSnapshot.sourceStatus.crossCheckedDates.join(',') || 'none'}, ` +
      `maxDelta=${finalSnapshot.sourceStatus.maxOmieDeltaEurMwh}] -> ${path.relative(ROOT_DIR, targetPath)}`,
  );
}

await run();
