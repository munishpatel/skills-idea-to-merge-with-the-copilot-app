const slugPattern = /^mona-[0-9A-Za-z]{4}$/;
const base62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Enter a URL to bookmark.');
  }

  const trimmed = value.trim();
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(trimmed);
  const hasPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed) && !hasPort) {
    throw new TypeError('Bookmark URLs must use HTTP or HTTPS.');
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const url = new URL(candidate);

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new TypeError('Bookmark URLs must use HTTP or HTTPS.');
  }

  return url.href;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  let value;
  try {
    value = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (
      entry === null ||
      typeof entry !== 'object' ||
      Array.isArray(entry) ||
      typeof entry.url !== 'string' ||
      typeof entry.slug !== 'string' ||
      !slugPattern.test(entry.slug)
    ) {
      return [];
    }

    try {
      return [{ url: normalizeUrl(entry.url), slug: entry.slug }];
    } catch {
      return [];
    }
  });
}

export function formatBookmark({ url, slug }) {
  return `${url} :: ${slug}`;
}

export function generateSlug(existingSlugs = [], random = Math.random) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    let suffix = '';
    for (let index = 0; index < 4; index += 1) {
      const sample = random();
      if (!(sample >= 0 && sample < 1)) {
        throw new RangeError('Random source must return a value between 0 and 1.');
      }
      suffix += base62[Math.floor(sample * base62.length)];
    }

    const slug = `mona-${suffix}`;
    if (!existingSlugs.includes(slug)) return slug;
  }

  throw new Error('Could not generate a unique bookmark slug.');
}
