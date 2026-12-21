// Single source of truth for page titles and meta descriptions.
export const SITE_NAME = 'House Japanese Curry';

export function buildTitle(part) {
  const clean = stripHtml(part);
  return clean ? `${clean} | ${SITE_NAME}` : SITE_NAME;
}

export function stripHtml(html) {
  if (!html) return '';
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&[lr]dquo;/g, '"')
    .replace(/&[lr]squo;/g, "'")
    .replace(/&#?\w+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Plain-text description trimmed to ~155 chars on a word boundary.
export function toDescription(html, fallback = '', max = 155) {
  const text = stripHtml(html) || fallback;
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : max).trim()}…`;
}

// ---------------------------------------------------------------------------
// Canonical / hreflang
// ---------------------------------------------------------------------------

// The one host every canonical points at. www., stg. and http:// variants
// are 301'd here (see next.config.js) or noindexed (staging).
export const SITE_URL = 'https://housejapanesecurry.com';

// Locales with their own indexable URLs. 'zh' is not here: the CMS has no
// Chinese content (it falls back to EN), so /zh/* is 301'd to the EN URL.
export const INDEXED_LOCALES = ['en', 'id'];
export const DEFAULT_LOCALE = 'en';

// router.asPath -> bare path: no query, no hash, no trailing slash ('/' for home).
export function cleanPath(asPath = '/') {
  const path = String(asPath).split(/[?#]/)[0].replace(/\/+$/, '');
  return path || '/';
}

// Absolute URL for `path` in `locale`. The default locale has no prefix.
export function localizedUrl(path, locale = DEFAULT_LOCALE) {
  const loc = INDEXED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
  const prefix = loc === DEFAULT_LOCALE ? '' : `/${loc}`;
  const p = path === '/' ? '' : path;
  return `${SITE_URL}${prefix}${p}` + (prefix || p ? '' : '/');
}
