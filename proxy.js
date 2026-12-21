import { NextResponse } from 'next/server';

// Duplicate-URL cleanup. Every page has ONE indexable URL:
//   https://housejapanesecurry.com/<path>      (EN, default locale)
//   https://housejapanesecurry.com/id/<path>   (ID)
//
// This can't live in next.config.js redirects(): with i18n on, those see the
// path with the default locale already added ('/en/:path*' also matches
// '/contact' and loops; host redirects leak '/en/' into the destination).
//
// /en/* can't be redirected here either — Next strips the default-locale
// prefix before this runs, so /en/contact and /contact look identical. Those
// duplicates are handled by the rel=canonical tag (components/header.js).
const CANONICAL_HOST = 'housejapanesecurry.com';

export function proxy(req) {
  const host = (req.headers.get('host') || '').toLowerCase();
  const isWww = host === `www.${CANONICAL_HOST}`;
  const isZh = req.nextUrl.locale === 'zh';

  // www -> apex, and /zh/* -> EN URL (there is no Chinese content: the CMS
  // falls back to EN and the language switcher hides it). One hop for both.
  if (isWww || isZh) {
    const url = req.nextUrl.clone();
    if (isWww) {
      url.protocol = 'https:';
      url.host = CANONICAL_HOST;
      url.port = '';
    }
    if (isZh) url.locale = 'en';
    return NextResponse.redirect(url, 301);
  }

  // Staging must never be indexed.
  if (host.startsWith('stg.')) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/((?!api|_next/static|_next/image|images|media|locales|favicon|.*\\.(?:png|jpe?g|webp|svg|ico|gif|mp3|txt|xml)$).*)',
  ],
};
