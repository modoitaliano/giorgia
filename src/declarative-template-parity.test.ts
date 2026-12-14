import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Handlebars from 'handlebars';
import { describe, expect, it } from 'vitest';
import { cronkiteManifest } from './cronkite-manifest.js';
import { distributeHomepageArticles } from './homepage-distributor.js';
import { render } from './renderer.node.js';
import { searchCopyByLanguage } from './search-copy.js';
import type { CanonicalArticle } from './types/canonical-article.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rendering = cronkiteManifest.templateRendering;
type Renderable = (typeof rendering.renderables)[keyof typeof rendering.renderables];
type EmbedDefinition = (typeof rendering.embedRegistry)[keyof typeof rendering.embedRegistry];

function createDeclarativeEnvironment(undeclared: ReadonlySet<string> = new Set()) {
  const environment = Handlebars.create();
  environment.unregisterHelper('log');
  environment.registerHelper('eq', (left, right) => left === right);
  environment.registerHelper('add', (left, right) => Number(left) + Number(right));
  environment.registerHelper('slice', (value, start, end) => {
    if (typeof value !== 'string' && !Array.isArray(value)) throw new Error('slice requires a string or array');
    return value.slice(Number(start), typeof end === 'object' ? undefined : Number(end));
  });
  environment.registerHelper('uppercase', (value) => String(value).toLocaleUpperCase(rendering.helperConfig.dateLocale));
  environment.registerHelper('coalesce', (...values: unknown[]) => {
    values.pop();
    return values.find((value) => value !== null && value !== undefined) ?? null;
  });
  environment.registerHelper('jsonString', (value) => new environment.SafeString(JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`)));
  environment.registerHelper('embedUrl', (name: unknown, options: Handlebars.HelperOptions) => {
    if (typeof name !== 'string') throw new Error('embed provider must be a string');
    const definition = undeclared.has(name) ? undefined : (rendering.embedRegistry as Record<string, EmbedDefinition>)[name];
    // Cronkite yields '' for an undeclared provider (gaulatti/ariston#217).
    if (!definition) return '';
    return definition.urlTemplate.replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g, (_token: string, parameter: string) => {
      const parameters = definition.parameters as Record<string, { default?: string | number }>;
      const value = options.hash[parameter] ?? parameters[parameter]?.default;
      if (value === undefined) throw new Error(`missing ${name}.${parameter}`);
      return encodeURIComponent(String(value));
    });
  });
  environment.registerHelper('formatDate', (value) => new Intl.DateTimeFormat(rendering.helperConfig.dateLocale, {
    dateStyle: 'long',
    timeZone: rendering.helperConfig.timeZone,
  }).format(new Date(String(value))));
  const socialImage = (value: unknown) => {
    const image = (value as { seo?: { socialImage?: { url?: unknown; alt?: unknown } } })?.seo?.socialImage;
    return image && typeof image.url === 'string' && image.url.trim() ? image : null;
  };
  environment.registerHelper('socialImageUrl', (value) => socialImage(value)?.url ?? rendering.helperConfig.defaultSocialImageUrl);
  environment.registerHelper('socialImageAlt', (value) => {
    const document = value as { title?: unknown };
    const image = socialImage(value);
    return typeof image?.alt === 'string' && image.alt.trim() ? image.alt : String(document.title);
  });

  for (const [name, definition] of Object.entries(rendering.partials)) {
    environment.registerPartial(name, fs.readFileSync(path.join(projectRoot, definition.entry), 'utf8'));
  }
  return environment;
}

function declarativeRender(name: string, document: CanonicalArticle, undeclared?: ReadonlySet<string>): string {
  const definition = (rendering.renderables as Record<string, Renderable>)[name];
  if (!definition) throw new Error(`missing declarative renderable ${name}`);
  const environment = createDeclarativeEnvironment(undeclared);
  const source = fs.readFileSync(path.join(projectRoot, definition.template.entry), 'utf8');
  return environment.compile(source)(document);
}

const baseFixture: CanonicalArticle = {
  id: 'parity-fixture',
  slug: '/notizie/parity',
  canonicalUrl: 'https://modoitaliano.fm/notizie/parity',
  contentVersion: '2026-09-21T12:00:00.000Z',
  publishedAt: '2026-09-21T12:00:00.000Z',
  updatedAt: '2026-09-21T12:00:00.000Z',
  status: 'published',
  title: 'Parity fixture',
  excerpt: 'A deterministic rendering fixture.',
  language: 'es',
  featured: false,
  authors: [{ name: 'Redacción de ModoItaliano', slug: 'redaccion-modoitaliano' }],
  categories: [{ name: 'Noticias', slug: 'noticias' }],
  body: [],
  layout: 'article-page',
  navigation: { categories: [{ name: 'Noticias', slug: 'noticias' }] },
  articles: [],
  seo: {
    metaTitle: 'Parity fixture | ModoItaliano',
    metaDescription: 'A deterministic rendering fixture.',
    socialImage: { url: 'https://cdn.modoitaliano.fm/assets/default-og.jpg', alt: 'Parity fixture' },
  },
};

const articleFixture: CanonicalArticle = {
  ...baseFixture,
  body: [
    { type: 'richText', html: '<p>Declarative article body.</p>' },
    { type: 'x', url: 'https://x.com/modoitaliano/status/1234567890', tweetId: '1234567890' },
    { type: 'tiktok', url: 'https://www.tiktok.com/@modoitaliano/video/1234567890', videoId: '1234567890' },
  ],
};

// giorgia#91: the optional source-partner banner must match between the
// declarative template and the local renderer.
const sourcePartnerFixture: CanonicalArticle = {
  ...articleFixture,
  sourcePartner: {
    label: 'Partner outlet',
    name: 'Tom & Jerry <Pro>',
    url: 'https://www.diarioantofagasta.cl/',
    logo: { url: 'https://cdn.modoitaliano.fm/partners/diario-antofagasta.png', alt: 'Diario Antofagasta', width: 360, height: 80 },
  },
};

const homepageFixture: CanonicalArticle = {
  ...baseFixture,
  slug: '/',
  canonicalUrl: 'https://modoitaliano.fm/',
  layout: 'homepage',
  homepageSlots: distributeHomepageArticles([], new Date('2026-09-21T12:00:00.000Z'), false),
  showHero: false,
  showEditorialHero: false,
  showBreakingNews: false,
  showLanding: false,
  showMustRead: false,
  showMoreStories: false,
};

const categoryFixture: CanonicalArticle = {
  ...baseFixture,
  slug: '/notizie',
  canonicalUrl: 'https://modoitaliano.fm/notizie',
  layout: 'category-page',
};

const searchFixture: CanonicalArticle = {
  ...baseFixture,
  id: 'search-parity',
  slug: '/search',
  canonicalUrl: 'https://modoitaliano.fm/search',
  layout: 'search-page',
  language: 'es',
  title: 'Buscar',
  excerpt: 'Busca noticias de ModoItaliano.',
  body: [],
  searchCopy: searchCopyByLanguage.es,
  seo: { metaTitle: 'Buscar | ModoItaliano', metaDescription: 'Busca noticias de ModoItaliano.' },
};

const linkInBioFixture: CanonicalArticle = {
  ...baseFixture,
  slug: '/instagram',
  canonicalUrl: 'https://modoitaliano.fm/instagram',
  layout: 'link-in-bio',
};

describe('declarative template output parity', () => {
  it.each([
    ['article-page', articleFixture],
    ['article-page', sourcePartnerFixture],
    ['homepage', homepageFixture],
    ['category-page', categoryFixture],
    ['search-page', searchFixture],
    ['link-in-bio', linkInBioFixture],
  ] as const)('matches the legacy local renderer for %s', (renderable, fixture) => {
    expect(declarativeRender(renderable, fixture)).toBe(render(fixture));
  });

  // gaulatti/ariston#217: Cronkite renders these templates without Giorgia's
  // JS renderer, so the templates themselves must give the documented
  // fallback for values the contract accepts but this release does not know.
  it('gives unknown block types, heading levels, tones and hero layouts the same fallback as the renderer', () => {
    const unknownValues = {
      ...articleFixture,
      heroLayout: 'mosaic',
      body: [
        { type: 'poll', question: 'Unrendered question' },
        { type: 'infoBox', tone: 'critical', html: '<p>Box text</p>' },
        { type: 'heading', level: 6, text: 'Deep heading' },
        ...articleFixture.body,
      ],
    } as unknown as CanonicalArticle;
    const fallback = {
      ...articleFixture,
      body: [
        { type: 'infoBox', tone: 'neutral', html: '<p>Box text</p>' },
        { type: 'heading', level: 2, text: 'Deep heading' },
        ...articleFixture.body,
      ],
    } as CanonicalArticle;
    const html = declarativeRender('article-page', unknownValues);
    expect(html).toBe(declarativeRender('article-page', fallback));
    expect(html).toBe(render(unknownValues));
    expect(html).not.toContain('Unrendered question');
  });

  it('embeds a Spotify kind it does not list, as sent', () => {
    const audiobook = {
      ...articleFixture,
      body: [{ type: 'spotify', url: 'https://open.spotify.com/audiobook/abc123', embedKind: 'audiobook', embedId: 'abc123' }],
    } as unknown as CanonicalArticle;
    const html = declarativeRender('article-page', audiobook);
    expect(html).toContain("src='https://open.spotify.com/embed/audiobook/abc123'");
    expect(html).toBe(render(audiobook));
  });

  // When Cronkite's registry does not declare a provider its helper yields
  // '', and each guarded embed renders nothing.
  it.each([
    ['tiktok', { type: 'tiktok', url: 'https://www.tiktok.com/@modoitaliano/video/1', videoId: '1' }, 'Publicación de TikTok'],
    ['spotify', { type: 'spotify', url: 'https://open.spotify.com/track/abc', embedKind: 'track', embedId: 'abc' }, 'Reproductor de Spotify'],
  ] as const)('renders no iframe for a %s block whose provider is undeclared', (provider, block, frameTitle) => {
    const document = { ...articleFixture, body: [block] } as unknown as CanonicalArticle;
    expect(declarativeRender('article-page', document)).toContain(`title='${frameTitle}'`);
    const html = declarativeRender('article-page', document, new Set([provider]));
    expect(html).not.toContain(`title='${frameTitle}'`);
    expect(html).not.toContain("src=''");
  });
});
