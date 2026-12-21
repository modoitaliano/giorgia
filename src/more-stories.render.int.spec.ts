import { describe, expect, it } from 'vitest';
import { distributeHomepageArticles } from './homepage-distributor.js';
import { render } from './renderer.node.js';
import type { CanonicalArticle } from './types/canonical-article.js';

// Promotion check for modoitaliano/giorgia#93-5 (renderer coverage). It reads templates and compiled.css from disk,
// so it is named *.int.spec.ts: no workflow invokes it, and it runs only in promotion checks.
const base = {
  id: 'more-stories-int-fixture',
  slug: '/',
  canonicalUrl: 'https://modoitaliano.fm/',
  layout: 'homepage',
  contentVersion: '2026-11-22T12:00:00.000Z',
  publishedAt: '2026-11-22T12:00:00.000Z',
  updatedAt: '2026-11-22T12:00:00.000Z',
  status: 'published',
  title: 'More stories fixture',
  language: 'es',
  featured: false,
  authors: [{ name: 'Redacción', slug: 'redaccion' }],
  categories: [{ name: 'Noticias', slug: 'noticias' }],
  navigation: { categories: [{ name: 'Noticias', slug: 'noticias' }] },
  articles: [],
  body: [],
  showHero: false,
  showEditorialHero: false,
  showBreakingNews: false,
  showLanding: false,
  showMustRead: false,
  showMoreStories: true
};

const story = (id: string, withImage: boolean) => ({
  id,
  url: `https://modoitaliano.fm/${id}`,
  title: `Noticia ${id}`,
  updatedAt: '2026-11-22T12:00:00.000Z',
  categories: [{ name: 'Noticias', slug: 'noticias' }],
  ...(withImage
    ? { featuredImage: { url: `https://cdn.modoitaliano.fm/uploads/${id}.jpg`, alt: `Foto ${id}` } }
    : {})
});

describe('more-stories rows (promotion check)', () => {
  it('renders headline, time and optional thumbnail in divided rows, with no grid-cols', () => {
    const homepageSlots = {
      ...distributeHomepageArticles([], new Date('2026-11-22T12:00:00.000Z'), false),
      moreStories: [story('a', true), story('b', false)]
    };
    const html = render({ ...base, homepageSlots } as unknown as CanonicalArticle);

    const start = html.indexOf('Más noticias');
    const end = html.indexOf('</ul>', start);
    const section = html.slice(start, end);

    expect(start).toBeGreaterThan(-1);
    expect(section).not.toContain('grid-cols');
    expect(section).toContain('divide-y');
    expect(section.match(/<li /g)).toHaveLength(2);
    expect(section).toContain('Noticia a');
    expect(section).toContain('22 de noviembre de 2026');
    expect(section).toContain('https://cdn.modoitaliano.fm/uploads/a.jpg');
    expect(section).not.toContain('https://cdn.modoitaliano.fm/uploads/b.jpg');
  });
});
