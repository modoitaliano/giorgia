import { describe, expect, it } from 'vitest';
import { distributeHomepageArticles } from './homepage-distributor.js';
import { render } from './renderer.node.js';
import type { CanonicalArticle } from './types/canonical-article.js';

// Promotion check for modoitaliano/giorgia#93-6 (renderer coverage). It reads templates and compiled.css from disk,
// so it is named *.int.spec.ts: no workflow invokes it, and it runs only in promotion checks.
const outletDefault = 'ModoItaliano: noticias, música y radio de Italia en español.';
const base = {
  id: 'share-preview-int-fixture',
  slug: '/',
  canonicalUrl: 'https://modoitaliano.fm/',
  layout: 'homepage',
  contentVersion: '2026-11-22T12:00:00.000Z',
  publishedAt: '2026-11-22T12:00:00.000Z',
  updatedAt: '2026-11-22T12:00:00.000Z',
  status: 'published',
  title: 'Share preview fixture',
  language: 'es',
  featured: false,
  authors: [{ name: 'Redacción', slug: 'redaccion' }],
  categories: [{ name: 'Noticias', slug: 'noticias' }],
  navigation: { categories: [{ name: 'Noticias', slug: 'noticias' }] },
  articles: [],
  body: [],
  homepageSlots: distributeHomepageArticles([], new Date('2026-11-22T12:00:00.000Z'), false),
  showHero: false,
  showEditorialHero: false,
  showBreakingNews: false,
  showLanding: false,
  showMustRead: false,
  showMoreStories: false
} as unknown as CanonicalArticle;

const meta = (html: string, tag: string) => html.match(new RegExp(`${tag} content='([^']*)'`))?.[1] ?? '';

describe('share previews (promotion check)', () => {
  it('renders a non-empty description on the homepage', () => {
    const html = render({ ...base, excerpt: undefined } as CanonicalArticle);
    expect(meta(html, "<meta name='description'")).toBe(outletDefault);
    expect(meta(html, "<meta property='og:description'")).toBe(outletDefault);
    expect(meta(html, "<meta name='twitter:description'")).toBe(outletDefault);
  });

  it('renders "{category} — {outlet default}" on a category page without an excerpt', () => {
    const html = render({ ...base, layout: 'category-page', title: 'Política', excerpt: undefined } as CanonicalArticle);
    expect(meta(html, "<meta name='description'")).toBe(`Noticias — ${outletDefault}`);
    expect(meta(html, "<meta name='twitter:description'")).toBe(`Noticias — ${outletDefault}`);
  });

  it('renders the article excerpt on an article page', () => {
    const html = render({ ...base, layout: 'article-page', excerpt: 'Resumen del artículo' } as CanonicalArticle);
    expect(meta(html, "<meta name='description'")).toBe('Resumen del artículo');
    expect(meta(html, "<meta property='og:description'")).toBe('Resumen del artículo');
    expect(meta(html, "<meta name='twitter:description'")).toBe('Resumen del artículo');
  });
});
