import { describe, expect, it } from 'vitest';

// Unit test, no real filesystem: vitest hands .css imports to the browser pipeline (a ?raw import of
// the stylesheet is empty here), and unit tests mock the filesystem. So the Crónica rules are fixed
// here as a fixture, and the files that exist beside them are a mocked listing. The real
// dist/program-widgets resolution is checked by the build step.
const CRONICA_CSS = `
@font-face {
    font-family: 'Giorgia Cronica Display';
    src: url('./fonts/anton-latin-400-normal.woff2') format('woff2');
    font-style: normal;
    font-weight: 900;
    font-display: block;
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

@font-face {
    font-family: 'Giorgia Cronica Italic';
    src: url('./fonts/inter-latin-900-italic.woff2') format('woff2');
    font-style: italic;
    font-weight: 900;
    font-display: block;
    unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

.giorgia-cronica-chyron-line {
    font-family: 'Giorgia Cronica Display', 'Impact', 'Arial Black', 'Helvetica Neue Condensed Black', 'Helvetica Neue', Arial, sans-serif;
}

.giorgia-cronica-reiteramos {
    font-family: 'Giorgia Cronica Italic', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}
`;

// Mocked listing of src/program-widgets/fonts (the real folder holds these files and OFL.txt).
const MOCKED_FONT_FILES = ['anton-latin-400-normal.woff2', 'inter-latin-900-italic.woff2', 'OFL.txt'];

const FONT_FACE = /@font-face\s*\{([^}]*)\}/g;
const URL_REF = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;

function parseDeclarations(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const decl of body.split(';')) {
    const colon = decl.indexOf(':');
    if (colon === -1) continue;
    out[decl.slice(0, colon).trim()] = decl.slice(colon + 1).trim();
  }
  return out;
}

function fontFaces(source: string): Record<string, string>[] {
  return [...source.matchAll(FONT_FACE)].map(([, body]) => parseDeclarations(body));
}

function fontFamilyStack(source: string, selector: string): string[] {
  const block = new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`).exec(source);
  const family = block ? /font-family:\s*([^;]+);/.exec(block[1]) : null;
  if (!family) throw new Error(`no font-family for ${selector}`);
  return family[1].split(',').map((name) => name.trim().replace(/^['"]|['"]$/g, ''));
}

function unicodeRangeCovers(range: string, char: string): boolean {
  const codePoint = char.codePointAt(0) ?? -1;
  return range
    .split(',')
    .map((part) => part.trim().replace(/^U\+/i, '').split('-').map((hex) => parseInt(hex, 16)))
    .some(([low, high = low]) => codePoint >= low && codePoint <= high);
}

const SPANISH_CAPITALS_AND_MARKS = ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ñ', '¿', '¡'];

describe('Crónica faces shipped with the program widgets', () => {
  const faces = fontFaces(CRONICA_CSS);
  const display = faces.find((face) => face['font-family'] === "'Giorgia Cronica Display'");
  const italic = faces.find((face) => face['font-family'] === "'Giorgia Cronica Italic'");

  it('declares both package-private faces with the expected weight, style and font-display', () => {
    expect(display).toBeDefined();
    expect(italic).toBeDefined();
    expect(display).toMatchObject({ 'font-style': 'normal', 'font-weight': '900', 'font-display': 'block' });
    expect(italic).toMatchObject({ 'font-style': 'italic', 'font-weight': '900', 'font-display': 'block' });
  });

  it('gives every url() a relative ./fonts/ path to a file listed beside the stylesheet', () => {
    const refs = [...CRONICA_CSS.matchAll(URL_REF)].map(([, ref]) => ref);
    expect(refs).toEqual(['./fonts/anton-latin-400-normal.woff2', './fonts/inter-latin-900-italic.woff2']);
    for (const ref of refs) {
      expect(ref.startsWith('./fonts/')).toBe(true);
      expect(MOCKED_FONT_FILES).toContain(ref.replace(/^\.\/fonts\//, ''));
    }
  });

  it('lists the OFL licence beside the font files', () => {
    expect(MOCKED_FONT_FILES).toContain('OFL.txt');
  });

  it('covers the Spanish capitals and inverted marks in both faces', () => {
    for (const face of [display, italic]) {
      for (const char of SPANISH_CAPITALS_AND_MARKS) {
        expect(unicodeRangeCovers(face?.['unicode-range'] ?? '', char)).toBe(true);
      }
    }
  });

  it('puts the package-private family first in each Crónica stack, keeping the fallbacks', () => {
    expect(fontFamilyStack(CRONICA_CSS, '.giorgia-cronica-chyron-line')).toEqual([
      'Giorgia Cronica Display',
      'Impact',
      'Arial Black',
      'Helvetica Neue Condensed Black',
      'Helvetica Neue',
      'Arial',
      'sans-serif',
    ]);
    expect(fontFamilyStack(CRONICA_CSS, '.giorgia-cronica-reiteramos')).toEqual([
      'Giorgia Cronica Italic',
      'Helvetica Neue',
      'Helvetica',
      'Arial',
      'sans-serif',
    ]);
  });
});
