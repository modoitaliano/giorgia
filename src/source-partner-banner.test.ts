import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { render } from './renderer.node.js';
import type { CanonicalArticle } from './types/canonical-article.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Golden captured from the unmodified article-page template at base 3045667
// (package.json version 0.1.132), before the source-partner banner was added.
// The fixture below must stay identical to the one used for the capture.
// The stylesheet version query (giorgia.css?v=X.Y.Z) is normalized to the
// captured 0.1.132 before comparing, so release version bumps do not break the golden.
// Re-captured at base a5c1cb7 for modoitaliano/giorgia#93-3 (brand hex literals replaced by theme token utilities).
// Against the prior golden (73480 bytes), the only differences are those class and inline-style substitutions.
const GOLDEN_BYTES = 73437;
const GOLDEN_SHA256 = 'ff1dcf53affc1c843d4d9b7029e6735e3b27d2c99bb0f97f961e90f9fc69e42c';

const goldenFixture = {
  id: 'source-partner-golden',
  slug: '/notizie/golden',
  canonicalUrl: 'https://modoitaliano.fm/notizie/golden',
  contentVersion: '2026-09-21T12:00:00.000Z',
  publishedAt: '2026-09-21T12:00:00.000Z',
  updatedAt: '2026-09-21T12:00:00.000Z',
  status: 'published',
  title: 'Golden article',
  excerpt: 'A deterministic golden fixture.',
  language: 'es',
  featured: false,
  authors: [{ name: 'Redacción de ModoItaliano', slug: 'redaccion-modoitaliano' }],
  categories: [{ name: 'Noticias', slug: 'noticias' }],
  body: [
    { type: 'richText', html: '<p>Declarative article body.</p>' },
    { type: 'x', url: 'https://x.com/modoitaliano/status/1234567890', tweetId: '1234567890' },
  ],
  layout: 'article-page',
  navigation: { categories: [{ name: 'Noticias', slug: 'noticias' }] },
  articles: [],
  seo: {
    metaTitle: 'Golden article | ModoItaliano',
    metaDescription: 'A deterministic golden fixture.',
    socialImage: { url: 'https://cdn.modoitaliano.fm/assets/default-og.jpg', alt: 'Golden article' },
  },
} as unknown as CanonicalArticle;

const partner = {
  label: 'Partner outlet',
  name: 'El Diario de Antofagasta',
  url: 'https://www.diarioantofagasta.cl/',
  logo: { url: 'https://cdn.modoitaliano.fm/partners/diario-antofagasta.png', alt: 'El Diario de Antofagasta', width: 360, height: 80 },
};

function withPartner(sourcePartner: unknown): CanonicalArticle {
  return { ...goldenFixture, sourcePartner } as unknown as CanonicalArticle;
}

// Rewrites the package version embedded in the stylesheet link to the golden's 0.1.132.
function normalizeStylesheetVersion(html: string): string {
  return html.replace(/giorgia\.css\?v=\d+\.\d+\.\d+/, 'giorgia.css?v=0.1.132');
}

function bannerOf(html: string): string {
  const start = html.indexOf('<aside');
  if (start === -1) return '';
  return html.slice(start, html.indexOf('</aside>', start) + '</aside>'.length);
}

describe('source-partner banner', () => {
  it('renders an article without sourcePartner byte-identically to the base golden', () => {
    const html = normalizeStylesheetVersion(render(goldenFixture));
    expect(Buffer.byteLength(html, 'utf8')).toBe(GOLDEN_BYTES);
    expect(createHash('sha256').update(html).digest('hex')).toBe(GOLDEN_SHA256);
    expect(html).not.toContain('data-source-partner');
  });

  it('keeps the partial file free of a trailing newline, so an absent member adds no bytes', () => {
    const source = fs.readFileSync(path.join(projectRoot, 'src/templates/partials/components/source-partner-banner.hbs'), 'utf8');
    expect(source.endsWith('{{/with}}')).toBe(true);
    expect(source.endsWith('\n')).toBe(false);
  });

  it('renders label, name, logo, and a _blank noopener link with light and dark accents', () => {
    const html = render(withPartner(partner));
    const banner = bannerOf(html);
    expect(banner).toContain("<aside class='not-prose mb-8' data-source-partner>");
    expect(banner).toMatch(/<a href='https:\/\/www\.diarioantofagasta\.cl\/' target='_blank' rel='noopener'/);
    expect(banner).toContain('Partner outlet El Diario de Antofagasta');
    expect(banner).toContain("<img src='https://cdn.modoitaliano.fm/partners/diario-antofagasta.png' alt='El Diario de Antofagasta'");
    expect(banner).toContain("width='360' height='80'");
    expect(banner).toContain('border-l-accent');
    expect(banner).toContain('dark:border-l-primary');
    expect(banner).toContain('dark:bg-white');
  });

  it('places the banner before the first body block', () => {
    const html = render(withPartner(partner));
    expect(html.indexOf('data-source-partner')).toBeGreaterThan(-1);
    expect(html.indexOf('data-source-partner')).toBeLessThan(html.indexOf('Declarative article body.'));
  });

  it('renders text-only when the logo is absent', () => {
    const banner = bannerOf(render(withPartner({ label: partner.label, name: partner.name, url: partner.url })));
    expect(banner).toContain('El Diario de Antofagasta');
    expect(banner).not.toContain('<img');
  });

  it('renders text-only when the logo has no url', () => {
    const banner = bannerOf(render(withPartner({ ...partner, logo: { alt: 'Logo', width: 360, height: 80 } })));
    expect(banner).toContain('El Diario de Antofagasta');
    expect(banner).not.toContain('<img');
  });

  it('renders nothing when name or url is missing', () => {
    const { name: _name, ...withoutName } = partner;
    const { url: _url, ...withoutUrl } = partner;
    for (const sourcePartner of [withoutName, withoutUrl]) {
      const html = render(withPartner(sourcePartner));
      expect(html).not.toContain('data-source-partner');
      expect(html).toBe(render(goldenFixture));
    }
  });

  it('escapes & and < in name and label', () => {
    const html = render(withPartner({ ...partner, label: 'Medio & <Red>', name: 'Tom & Jerry <Pro>' }));
    const banner = bannerOf(html);
    expect(banner).toContain('Medio &amp; &lt;Red&gt;');
    expect(banner).toContain('Tom &amp; Jerry &lt;Pro&gt;');
    expect(banner).not.toContain('<Pro>');
    expect(banner).not.toContain('<Red>');
  });

  it('omits the label prefix when label is absent, showing the name alone', () => {
    const { label: _label, ...withoutLabel } = partner;
    const banner = bannerOf(render(withPartner(withoutLabel)));
    expect(banner).toContain("<span class='text-base font-semibold text-slate-900 dark:text-slate-100 font-sans'>El Diario de Antofagasta</span>");
  });
});
