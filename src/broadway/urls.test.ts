import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { broadwayAssets, broadwayFontFaces } from './urls.js';

const SOURCE_FONTS_DIR = fileURLToPath(new URL('../styles/fonts/', import.meta.url));
const SOURCE_BROADWAY_ASSETS_DIR = fileURLToPath(new URL('./assets/', import.meta.url));
const DIST_BROADWAY_DIR = fileURLToPath(new URL('../../dist/broadway/', import.meta.url));
const DIST_READY = existsSync(join(DIST_BROADWAY_DIR, 'urls.js'));

const faces = Object.values(broadwayFontFaces);

describe('broadway font and asset sources', () => {
  it.each(faces.map((face) => [face.id, face] as const))('%s is a package-relative WOFF2 that the build copies', (_id, face) => {
    expect(face.url.endsWith('.woff2')).toBe(true);
    expect(face.url).not.toContain('/content/');
    const file = basename(new URL(face.url).pathname);
    expect(existsSync(join(SOURCE_FONTS_DIR, file)), `${file} missing from src/styles/fonts`).toBe(true);
  });

  it('font face ids are unique', () => {
    expect(new Set(faces.map((face) => face.id)).size).toBe(faces.length);
  });

  it('packaged mi mark is referenced relative to the module and exists in the source tree', () => {
    expect(broadwayAssets.miMark.endsWith('/assets/mi.svg')).toBe(true);
    expect(existsSync(join(SOURCE_BROADWAY_ASSETS_DIR, 'mi.svg'))).toBe(true);
  });

  it('packaged Sanremo logo and promo image exist in the source tree', () => {
    expect(broadwayAssets.logoSanremo.endsWith('/assets/logo-sanremo.svg')).toBe(true);
    expect(broadwayAssets.youtubePromo.endsWith('/assets/modoitaliano-youtube-promo.jpg')).toBe(true);
    expect(existsSync(join(SOURCE_BROADWAY_ASSETS_DIR, 'logo-sanremo.svg'))).toBe(true);
    expect(existsSync(join(SOURCE_BROADWAY_ASSETS_DIR, 'modoitaliano-youtube-promo.jpg'))).toBe(true);
  });

  it('the copied mi mark is byte-identical to the shared template asset', () => {
    const shared = readFileSync(fileURLToPath(new URL('../templates/assets/mi.svg', import.meta.url)));
    const copied = readFileSync(join(SOURCE_BROADWAY_ASSETS_DIR, 'mi.svg'));
    expect(copied.equals(shared)).toBe(true);
  });
});

describe.skipIf(!DIST_READY)('broadway font and asset URLs inside dist (requires npm run build)', () => {
  it('every font URL resolves to a file inside dist/fonts', async () => {
    const dist = await import(/* @vite-ignore */ pathToFileURL(join(DIST_BROADWAY_DIR, 'urls.js')).href);
    for (const face of Object.values(dist.broadwayFontFaces) as { url: string }[]) {
      const path = fileURLToPath(face.url);
      expect(path.startsWith(join(fileURLToPath(new URL('../../dist/', import.meta.url)), 'fonts'))).toBe(true);
      expect(existsSync(path), `${path} missing from dist`).toBe(true);
    }
  });

  it('every static asset URL resolves to a file inside dist/broadway/assets', async () => {
    const dist = await import(/* @vite-ignore */ pathToFileURL(join(DIST_BROADWAY_DIR, 'urls.js')).href);
    for (const url of Object.values(dist.broadwayAssets) as string[]) {
      const path = fileURLToPath(url);
      expect(path.startsWith(join(DIST_BROADWAY_DIR, 'assets'))).toBe(true);
      expect(existsSync(path), `${path} missing from dist`).toBe(true);
    }
  });
});
