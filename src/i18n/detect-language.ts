import { isLocale, withBase, type Locale } from './routes';

export const LANG_STORAGE_KEY = 'iluro_lang';

function matchLocaleTag(tag: string): Locale | null {
  const normalized = tag.trim().toLowerCase();
  if (normalized === 'ca' || normalized.startsWith('ca-') || normalized.startsWith('ca_')) {
    return 'ca';
  }
  if (normalized === 'es' || normalized.startsWith('es-') || normalized.startsWith('es_')) {
    return 'es';
  }
  return null;
}

/**
 * Detect preferred supported locale (`ca` or `es`) from browser language preferences.
 */
export function detectDeviceLocale(
  languages: readonly string[] | undefined,
  fallback: Locale = 'es',
): Locale {
  if (!languages || languages.length === 0) {
    return fallback;
  }

  for (const tag of languages) {
    const matched = matchLocaleTag(tag);
    if (matched) {
      return matched;
    }
  }

  return fallback;
}

export interface ResolveLocaleOptions {
  storedLang?: string | null;
  navigatorLanguages?: readonly string[];
}

/**
 * Resolve preferred locale honoring an explicit valid `localStorage` override before device detection.
 */
export function resolvePreferredLocale(opts: ResolveLocaleOptions): Locale {
  if (isLocale(opts.storedLang)) {
    return opts.storedLang;
  }
  return detectDeviceLocale(opts.navigatorLanguages, 'es');
}

function serializeJsString(value: string): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/**
 * Build the synchronous `<head>` redirect script for `/` that checks `iluro_lang` safely and
 * falls back to device language preferences without breaking when `localStorage` is blocked.
 */
export function buildInlineRedirectScript(basePath: string): string {
  const caTarget = withBase('/ca/', basePath);
  const esTarget = withBase('/es/', basePath);

  return [
    '(function(){',
    `var key=${serializeJsString(LANG_STORAGE_KEY)};`,
    `var caUrl=${serializeJsString(caTarget)};`,
    `var esUrl=${serializeJsString(esTarget)};`,
    'var stored=null;',
    'try{stored=window.localStorage.getItem(key);}catch(e){}',
    'if(stored==="ca"){window.location.replace(caUrl);return;}',
    'if(stored==="es"){window.location.replace(esUrl);return;}',
    'var langs=Array.isArray(navigator.languages)&&navigator.languages.length>0?navigator.languages:(navigator.language?[navigator.language]:[]);',
    'for(var i=0;i<langs.length;i++){',
    'var tag=String(langs[i]||"").trim().toLowerCase();',
    'if(tag==="ca"||tag.indexOf("ca-")===0||tag.indexOf("ca_")===0){window.location.replace(caUrl);return;}',
    'if(tag==="es"||tag.indexOf("es-")===0||tag.indexOf("es_")===0){window.location.replace(esUrl);return;}',
    '}',
    'window.location.replace(esUrl);',
    '})();',
  ].join('');
}
