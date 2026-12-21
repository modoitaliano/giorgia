/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import categoryHeader from './templates/partials/components/category/header.hbs?raw';
import categoryMoreGrid from './templates/partials/components/category/more-grid.hbs?raw';
import editorialHero from './templates/partials/components/editorial-hero.hbs?raw';
import landing from './templates/partials/components/home/landing.hbs?raw';
import moreStories from './templates/partials/components/home/more-stories.hbs?raw';
import mustRead from './templates/partials/components/home/must-read.hbs?raw';
import pullQuote from './templates/partials/blocks/pull-quote.hbs?raw';

// Template source assertions for modoitaliano/giorgia#93. Templates are bundled at build time (?raw and
// import.meta.glob), so the test reads no files at run time. The global.css assertions live in
// home-design.css.int.spec.ts, because Vitest blanks CSS imports in unit runs.
const templates = import.meta.glob('./templates/**/*.hbs', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

describe('#93-1 headings stand alone', () => {
  it('uses the specified heading treatment for the landing title', () => {
    expect(landing).toContain("<h3 class='text-2xl font-bold font-encode'>Noticias destacadas</h3>");
    expect(landing).not.toContain('kicker');
  });

  it('has no category label above the editorial headline; the category stays in the byline below it', () => {
    expect(editorialHero).not.toContain('kicker');
    expect(editorialHero).not.toContain('Noticia principal');
    const headline = editorialHero.indexOf('<h1');
    const byline = editorialHero.indexOf('{{#with (lookup categories 0)}}{{name}}{{else}}Noticias destacadas{{/with}}');
    expect(headline).toBeGreaterThan(-1);
    expect(byline).toBeGreaterThan(headline);
  });

  it('no template consumes the .kicker class any more', () => {
    for (const source of Object.values(templates)) {
      expect(source).not.toContain('kicker');
    }
  });
});

describe('#93-2 section emphasis by type', () => {
  it.each([
    ['more-stories', moreStories],
    ['must-read', mustRead],
    ['category header', categoryHeader],
    ['category more-grid', categoryMoreGrid]
  ])('removes the stripe from the %s section header', (_name, source) => {
    expect(source).not.toContain('border-l-4');
    expect(source).not.toContain('pl-4');
  });

  it('moves the section emphasis onto the heading size', () => {
    expect(mustRead).toContain("<h2 class='text-3xl font-bold tracking-tight font-encode'>Imprescindibles</h2>");
    expect(moreStories).toContain("<h2 class='text-3xl font-bold tracking-tight font-encode'>Más noticias</h2>");
    expect(categoryMoreGrid).toContain('text-3xl font-bold tracking-tight font-encode');
  });

  it('keeps the article callout stripes', () => {
    expect(pullQuote).toMatch(/border-l-4/);
  });
});

describe('#93-3 theme tokens', () => {
  it('leaves no brand hex literal in src/templates', () => {
    const offenders = Object.entries(templates)
      .filter(([, source]) => /#(ed0076|ff3c9d|b00058)/i.test(source))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });

  it('keeps the slate utilities unchanged', () => {
    expect(editorialHero).toContain('text-slate-900 dark:text-slate-100');
    expect(landing).toContain('text-slate-500 dark:text-slate-400');
  });
});

describe('#93-5 more-stories as divided rows', () => {
  it('renders a list of divided rows with no grid-cols utility', () => {
    expect(moreStories).not.toMatch(/grid-cols/);
    expect(moreStories).toContain('divide-y');
    expect(moreStories).toContain('<li');
  });

  it('renders the headline, the time and an optional right-hand thumbnail', () => {
    expect(moreStories).toContain('title=title');
    expect(moreStories).toContain('readTime=(formatDate updatedAt)');
    expect(moreStories).toContain('{{> components/snack');
    expect(moreStories).toMatch(/\{\{#if featuredImage\.url\}\}[\s\S]*<img src='\{\{featuredImage\.url\}\}'[\s\S]*\{\{\/if\}\}/);
  });

  it('keeps the homepageSlots input and the must-read grid unchanged', () => {
    expect(moreStories).toContain('{{#each homepageSlots.moreStories}}');
    expect(mustRead).toContain("<div class='grid grid-cols-2 gap-6'>");
  });
});
