import crypto from 'crypto';
import { i18n } from '../../next-i18next.config';

// On-demand ISR. The CMS calls this after an RFQ product or RFQ Settings
// change, so the website shows the new data immediately instead of after the
// revalidate timer.
//
//   POST /api/revalidate
//   Header: x-revalidate-secret: <REVALIDATE_SECRET>
//   Body (optional): { "paths": ["/rfq"] }
//
// Only paths listed in ALLOWED_PATHS can be revalidated.
const ALLOWED_PATHS = ['/rfq'];

function secretMatches(given) {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!secretMatches(req.headers['x-revalidate-secret'])) {
    return res.status(401).json({ error: 'Invalid secret' });
  }

  const requested = Array.isArray(req.body?.paths) ? req.body.paths : ALLOWED_PATHS;
  const paths = requested.filter((p) => ALLOWED_PATHS.includes(p));
  if (!paths.length) return res.status(400).json({ error: 'No allowed paths given' });

  // With i18n on, each locale is a separate cached page, and res.revalidate
  // needs the locale prefix even for the default locale ('/en/rfq').
  // 'zh' is skipped: proxy.js redirects it to EN, so it has no page to refresh.
  const locales = i18n.locales.filter((l) => l !== 'zh');
  const targets = paths.flatMap((p) => locales.map((locale) => `/${locale}${p}`));
  const results = await Promise.allSettled(targets.map((t) => res.revalidate(t)));

  const failed = targets.filter((_, i) => results[i].status === 'rejected');
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error(`Revalidate ${targets[i]} failed:`, r.reason?.message);
  });

  return res.status(failed.length ? 500 : 200).json({
    revalidated: targets.filter((t) => !failed.includes(t)),
    failed,
  });
}
