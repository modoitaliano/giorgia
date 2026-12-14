import { describe, expect, it } from 'vitest';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { BROADWAY_TEMPLATE_CONTRACT, broadwayTemplates } from './index.js';

// Issue #90 template table: ids, canvas sizes, in issue order.
const ISSUE_TABLE: readonly { id: string; width: number; height: number }[] = [
  { id: 'modoitaliano_post', width: 1080, height: 1350 },
  { id: 'modoitaliano_giorgia_post', width: 1080, height: 1350 },
  { id: 'modoitaliano_giorgia_story', width: 1080, height: 1920 },
  { id: 'modoitaliano_giorgia_youtube_thumbnail', width: 1280, height: 720 },
  { id: 'modoitaliano_giorgia_youtube_promo_post', width: 1080, height: 1350 },
  { id: 'modoitaliano_giorgia_youtube_promo_story', width: 1080, height: 1920 },
  { id: 'sanremo_post_16x9_giorgia', width: 1080, height: 1080 },
  { id: 'sanremo_story_16x9_giorgia', width: 1080, height: 1920 },
];

// Validation uses strict: false so the x-broadway-* keywords are accepted as annotations.
const ajv = new Ajv2020({ allErrors: true, strict: false });

describe('broadway-template/1 contract', () => {
  it('pins the contract identifier', () => {
    expect(BROADWAY_TEMPLATE_CONTRACT).toBe('broadway-template/1');
  });

  it('every entry declares the pinned contract', () => {
    for (const template of broadwayTemplates) {
      expect(template.contract).toBe(BROADWAY_TEMPLATE_CONTRACT);
    }
  });

  it('entry ids are unique and appear in issue table order', () => {
    const ids = broadwayTemplates.map((template) => template.id);
    expect(new Set(ids).size).toBe(ids.length);
    const positions = ids.map((id) => ISSUE_TABLE.findIndex((row) => row.id === id));
    for (const position of positions) expect(position).toBeGreaterThanOrEqual(0);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('entry sizes match the issue table', () => {
    for (const template of broadwayTemplates) {
      const row = ISSUE_TABLE.find((candidate) => candidate.id === template.id);
      expect(row, `unknown template id ${template.id}`).toBeDefined();
      expect({ width: template.width, height: template.height }).toEqual({ width: row!.width, height: row!.height });
    }
  });

  it('ids and order equal the eight-template issue table', () => {
    expect(broadwayTemplates.map((template) => template.id)).toEqual(ISSUE_TABLE.map((row) => row.id));
  });

  it('form field keys match the issue table', () => {
    const keys = Object.fromEntries(broadwayTemplates.map((template) => [template.id, Object.keys(template.inputSchema.properties)]));
    expect(keys['modoitaliano_giorgia_post']).toEqual(['bottomText', 'backgroundImageUrl']);
    expect(keys['modoitaliano_giorgia_youtube_thumbnail']).toEqual(['subheader', 'bottomText', 'backgroundImageUrl']);
    expect(keys['modoitaliano_giorgia_youtube_promo_post']).toEqual(['kicker', 'title', 'premiereDate', 'premiereTimes', 'backgroundImageUrl']);
    expect(keys['sanremo_post_16x9_giorgia']).toEqual(['artistName', 'artistImageUrl', 'bio', 'category', 'song']);
  });
});

describe('broadway template defaultProps', () => {
  it('every entry defaultProps validate against its inputSchema', () => {
    for (const template of broadwayTemplates) {
      const validate = ajv.compile(template.inputSchema);
      const valid = validate(template.defaultProps);
      expect(validate.errors ?? [], template.id).toEqual([]);
      expect(valid, template.id).toBe(true);
    }
  });

  it('every entry has a form field for each defaultProps key and each required key', () => {
    for (const template of broadwayTemplates) {
      const keys = Object.keys(template.defaultProps as Record<string, unknown>);
      for (const key of keys) expect(template.inputSchema.properties, template.id).toHaveProperty([key]);
      for (const key of template.inputSchema.required) expect(keys, template.id).toContain(key);
      expect(template.inputSchema.additionalProperties, template.id).toBe(false);
    }
  });
});

describe('broadway template font faces', () => {
  it('every entry declares WOFF2 faces with unique ids and integer weights 100-900', () => {
    for (const template of broadwayTemplates) {
      expect(template.fonts.length, template.id).toBeGreaterThan(0);
      expect(new Set(template.fonts.map((face) => face.id)).size, template.id).toBe(template.fonts.length);
      for (const face of template.fonts) {
        expect(Number.isInteger(face.weight), `${template.id} ${face.id}`).toBe(true);
        expect(face.weight, `${template.id} ${face.id}`).toBeGreaterThanOrEqual(100);
        expect(face.weight, `${template.id} ${face.id}`).toBeLessThanOrEqual(900);
        expect(face.url.endsWith('.woff2'), `${template.id} ${face.id}`).toBe(true);
      }
    }
  });
});
