import type { Locale } from '../routes';
import { ca } from './ca';
import { es } from './es';
import type { SiteDictionary } from './types';

export { ca, es };
export type {
  FaqItemCopy,
  PageSeoMeta,
  ServiceDetailCopy,
  ServicePillarCopy,
  SimulationCopy,
  SiteDictionary,
} from './types';

/**
 * Return the strictly typed UI dictionary for the requested locale.
 */
export function getDictionary(lang: Locale): SiteDictionary {
  return lang === 'ca' ? ca : es;
}
