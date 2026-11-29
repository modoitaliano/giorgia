import { describe, expect, it } from 'vitest';
import { render } from './renderer.node.js';
import { searchCopyByLanguage } from './search-copy.js';
import type { CanonicalArticle } from './types/canonical-article.js';

// The search page reads its index from the CDN, another origin. A request header
// outside the CORS-safelisted ones makes the browser send a preflight, which that
// CDN refuses, and the search shows nothing.
const html = render({
  id: 'search-story',
  slug: '/search',
  layout: 'search-page',
  canonicalUrl: 'https://modoitaliano.fm/search',
  contentVersion: '2026-11-29T00:00:00.000Z',
  publishedAt: '2026-11-29T00:00:00.000Z',
  updatedAt: '2026-11-29T00:00:00.000Z',
  status: 'published',
  title: 'Buscar',
  excerpt: 'Buscar noticias.',
  language: 'es',
  featured: false,
  authors: [],
  categories: [],
  navigation: { categories: [] },
  articles: [],
  body: [],
  searchCopy: searchCopyByLanguage.es,
} as unknown as CanonicalArticle);
const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((code) => code.includes('search-manifest'))!;

function element() {
  return { textContent: '', innerHTML: '', value: '', addEventListener: () => undefined };
}

describe('search page index requests', () => {
  it('sends only simple requests to the CDN and shows the matches', async () => {
    const elements: Record<string, ReturnType<typeof element>> = {};
    const requests: Array<{ url: string; init?: RequestInit }> = [];
    const document = { getElementById: (id: string) => (elements[id] ??= element()) };
    const window = {
      location: { href: 'https://modoitaliano.fm/search?q=sanremo', pathname: '/search', origin: 'https://modoitaliano.fm' },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    const fetch = async (url: string, init?: RequestInit) => {
      requests.push({ url, init });
      const body = url.includes('search-manifest')
        ? { files: { currentMonth: 'search-index-month-es.json', yearly: [] } }
        : { articles: [{ title: 'Sanremo 2026', slug: '/noticias/sanremo', excerpt: '', photoUrl: '', publishedAt: '' }] };
      return { ok: true, status: 200, json: async () => body };
    };

    new Function('window', 'document', 'fetch', script)(window, document, fetch);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(requests.map((request) => new URL(request.url).pathname)).toEqual([
      '/content/search-manifest-es.json',
      '/content/search-index-month-es.json',
    ]);
    for (const { init } of requests) {
      // No method, header or body: nothing that needs a preflight.
      expect(init).toEqual({ cache: 'no-store' });
    }
    expect(elements['search-results-list'].innerHTML).toContain('Sanremo 2026');
  });
});
