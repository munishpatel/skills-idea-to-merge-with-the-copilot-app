import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  generateSlug,
  loadBookmarks,
  normalizeUrl,
} from '../src/components/bookmark-helpers.mjs';

test('normalizes URLs with and without https to the same saved value', () => {
  assert.equal(
    normalizeUrl('https://www.example.com'),
    normalizeUrl('www.example.com'),
  );
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of ['', null, '{not json', '{"url":"https://example.com"}', '"legacy"']) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed stored entries and returns validated bookmark objects', () => {
  const stored = JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-bad1' },
    { url: 'https://example.org', slug: 'invalid' },
    null,
  ]);

  assert.deepEqual(loadBookmarks(stored), [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});

test('generates a four-character base62 slug and avoids existing slugs', () => {
  const values = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
  let index = 0;
  const slug = generateSlug(['mona-06CI'], () => values[index++]);

  assert.match(slug, /^mona-[0-9A-Za-z]{4}$/);
  assert.equal(slug, 'mona-OVbh');
});
