import { afterEach, describe, expect, it } from 'vitest';
import * as chyronStories from './CronicaChyron.stories';

// Browser check for the Crónica faces (#94-1). Promotion-only: named *.int.spec.ts, so no workflow
// runs it. Run it with Chromium limited to the Noto fonts (the Alana condition), e.g.:
//   FONTCONFIG_FILE=<fontconfig listing only Noto font dirs> npx vitest run --project storybook stories/react/live-program/tv/cronica-fonts.int.spec.ts

type Renderable = { render: () => HTMLElement };

function mount(story: unknown): HTMLElement {
  const el = (story as Renderable).render();
  document.body.append(el);
  return el;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('Crónica chyron (program widgets)', () => {
  it('renders the owner case in the Giorgia Cronica Display face on 3 lines', async () => {
    mount(chyronStories.OwnerCase);
    await document.fonts.load("900 225px 'Giorgia Cronica Display'");
    await document.fonts.ready;

    expect(document.fonts.check("900 225px 'Giorgia Cronica Display'")).toBe(true);

    const line = document.querySelector<HTMLElement>('.giorgia-cronica-chyron-line');
    expect(line?.textContent).toBe('GAULATTI VA POR UN CIGARRO');
    const lineHeight = parseFloat(getComputedStyle(line as HTMLElement).lineHeight);
    const lineBoxes = Math.round((line as HTMLElement).getBoundingClientRect().height / lineHeight);
    expect(lineBoxes).toBe(3);
  });
});

describe('Crónica reiteramos (program widgets)', () => {
  it('resolves to Giorgia Cronica Italic 900 italic, covering the Spanish marks', async () => {
    mount(chyronStories.ProgramWidgetReiteramos);
    await document.fonts.load("900 italic 88px 'Giorgia Cronica Italic'");
    await document.fonts.ready;

    const el = document.querySelector<HTMLElement>('.giorgia-cronica-reiteramos');
    const style = getComputedStyle(el as HTMLElement);
    expect(style.fontFamily.startsWith('"Giorgia Cronica Italic"')).toBe(true);
    expect(style.fontStyle).toBe('italic');
    expect(style.fontWeight).toBe('900');
    expect(document.fonts.check("900 italic 88px 'Giorgia Cronica Italic'")).toBe(true);

    const face = [...document.fonts].find((f) => f.family.includes('Giorgia Cronica Italic'));
    expect(face?.status).toBe('loaded');
    const ranges = (face?.unicodeRange ?? '').split(',').map((part) => {
      const [low, high = low] = part.trim().replace(/^U\+/i, '').split('-').map((hex) => parseInt(hex, 16));
      return [low, high] as const;
    });
    for (const char of ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ñ', '¿', '¡']) {
      const cp = char.codePointAt(0) ?? -1;
      expect(ranges.some(([low, high]) => cp >= low && cp <= high)).toBe(true);
    }
  });
});
