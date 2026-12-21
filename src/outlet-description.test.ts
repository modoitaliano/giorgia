/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import { layoutFiles, type LayoutName } from './layouts.js';
import { distributeHomepageArticles } from './homepage-distributor.js';
import { outletConfig } from './outlet-config.js';
import { renderWithAssets, type RendererAssets } from './renderer.core.js';
import type { CanonicalDocument } from './types/canonical-article.js';

// modoitaliano/giorgia#93-6: every share preview carries a description. Templates are bundled at build time and the
// renderer is given its assets directly, so nothing is read from disk or the network at run time.
const files = import.meta.glob('./templates/**/*.hbs', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;
const partialsPrefix = './templates/partials/';
const assets: RendererAssets = {
  layouts: Object.fromEntries(
    Object.entries(layoutFiles).map(([name, file]) => [name, files[`./templates/layouts/${file}`]])
  ) as Record<LayoutName, string>,
  partials: Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => path.startsWith(partialsPrefix))
      .map(([path, source]) => [path.slice(partialsPrefix.length).replace(/\.hbs$/, ''), source])
  ),
  styles: ''
};

const base = {
  id: 'share-preview-fixture',
  slug: '/',
  canonicalUrl: 'https://modoitaliano.fm/',
  layout: 'homepage',
  contentVersion: '2026-11-22T12:00:00.000Z',
  publishedAt: '2026-11-22T12:00:00.000Z',
  updatedAt: '2026-11-22T12:00:00.000Z',
  status: 'published',
  title: 'Share preview fixture',
  excerpt: 'A fixture excerpt.',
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
};

const render = (extra: Record<string, unknown>) =>
  renderWithAssets({ ...base, ...extra } as unknown as CanonicalDocument, assets);

const metaContent = (html: string, tag: string): string | undefined =>
  html.match(new RegExp(`${tag} content='([^']*)'`))?.[1];
const descriptions = (html: string) => ({
  description: metaContent(html, "<meta name='description'"),
  ogDescription: metaContent(html, "<meta property='og:description'"),
  twitterDescription: metaContent(html, "<meta name='twitter:description'")
});

const outletDefault = outletConfig.defaultDescription;

describe('outlet default description', () => {
  it('is a Spanish default for the outlet', () => {
    expect(outletDefault).toBe('ModoItaliano: noticias, música y radio de Italia en español.');
  });

  it('fills all three fields on the homepage when there is no excerpt or SEO description', () => {
    const fields = descriptions(render({ layout: 'homepage', excerpt: undefined }));
    expect(fields).toEqual({
      description: outletDefault,
      ogDescription: outletDefault,
      twitterDescription: outletDefault
    });
  });

  it('uses "{category} — {outlet default}" on a category page without an excerpt', () => {
    const expected = `Política — ${outletDefault}`;
    const fields = descriptions(
      render({
        layout: 'category-page',
        title: 'Política',
        categories: [{ name: 'Política', slug: 'politica' }],
        excerpt: undefined
      })
    );
    expect(fields).toEqual({ description: expected, ogDescription: expected, twitterDescription: expected });
  });

  it('falls back to the category page title when the category has no name', () => {
    const fields = descriptions(render({ layout: 'category-page', title: 'Cultura', categories: [], excerpt: undefined }));
    expect(fields.description).toBe(`Cultura — ${outletDefault}`);
  });

  it('uses the article excerpt, and the SEO description ahead of it', () => {
    expect(descriptions(render({ layout: 'article-page', excerpt: 'Resumen del artículo' })).description).toBe(
      'Resumen del artículo'
    );
    const withSeo = descriptions(
      render({ layout: 'article-page', excerpt: 'Resumen', seo: { metaDescription: 'Descripción SEO' } })
    );
    expect(withSeo).toEqual({
      description: 'Descripción SEO',
      ogDescription: 'Descripción SEO',
      twitterDescription: 'Descripción SEO'
    });
  });

  it('uses the outlet default on an article without an excerpt', () => {
    const fields = descriptions(render({ layout: 'article-page', excerpt: undefined }));
    expect(fields.ogDescription).toBe(outletDefault);
    expect(fields.twitterDescription).toBe(outletDefault);
  });

  it.each(['homepage', 'category-page', 'article-page'] as const)(
    'never renders an empty description on %s, even with an empty excerpt',
    (layout) => {
      const fields = descriptions(render({ layout, excerpt: '', categories: [{ name: 'Noticias', slug: 'noticias' }] }));
      for (const value of Object.values(fields)) {
        expect(value).toBeTruthy();
      }
    }
  );
});
