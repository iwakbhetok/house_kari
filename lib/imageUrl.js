// Helpers for serving CMS images through Next's image optimizer
// (/_next/image → resized WebP/AVIF) while keeping plain <img> markup.

// Must stay in sync with images.remotePatterns in next.config.js.
const OPTIMIZABLE_HOSTS = ['newcms.housejapanesecurry.com', 'cms.housejapanesecurry.co.id'];

// Subset of Next's default deviceSizes/imageSizes — other widths are rejected.
const WIDTHS = [384, 640, 828, 1080];

export function canOptimize(src) {
  if (!src || typeof src !== 'string') return false;
  if (src.startsWith('/') && !src.startsWith('//')) return !src.startsWith('/_next/');
  try {
    const { protocol, hostname } = new URL(src);
    return protocol === 'https:' && OPTIMIZABLE_HOSTS.includes(hostname);
  } catch {
    return false;
  }
}

const optimized = (src, w, q) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;

/**
 * Props for an <img> that loads a right-sized optimized variant.
 * Falls back to the original URL when the host isn't allow-listed.
 */
export function responsiveImg(src, sizes, quality = 75) {
  if (!canOptimize(src)) return { src };
  return {
    src: optimized(src, 640, quality),
    srcSet: WIDTHS.map((w) => `${optimized(src, w, quality)} ${w}w`).join(', '),
    sizes,
  };
}
