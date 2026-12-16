import { isValidMwhPriceSnapshot, type MwhPriceSnapshot } from './mwh-prices';

const snapshotModules = import.meta.glob<MwhPriceSnapshot>('../data/mwh-prices.*.json', {
  eager: true,
  import: 'default',
});

function latestSnapshotTimestamp(snapshot: MwhPriceSnapshot): string {
  const latestDay = snapshot.days[snapshot.days.length - 1]?.date ?? '';
  return `${latestDay}|${snapshot.generatedAt}`;
}

/**
 * Load the freshest valid MWh price snapshot from build-time generated data or checked-in seed data.
 */
export function loadMwhPriceSnapshot(): MwhPriceSnapshot {
  const generated = snapshotModules['../data/mwh-prices.generated.json'];
  const seed = snapshotModules['../data/mwh-prices.seed.json'];

  const validGenerated = isValidMwhPriceSnapshot(generated) ? generated : null;
  const validSeed = isValidMwhPriceSnapshot(seed) ? seed : null;

  if (validGenerated && validSeed) {
    return latestSnapshotTimestamp(validGenerated) >= latestSnapshotTimestamp(validSeed)
      ? validGenerated
      : validSeed;
  }

  if (validGenerated) {
    return validGenerated;
  }

  if (validSeed) {
    return validSeed;
  }

  throw new Error('No valid MWh price snapshot found under src/data/mwh-prices.*.json.');
}
