import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Rules from issue #90: ./broadway is browser-safe. Static images use package-relative URLs.
const RULES: Record<string, RegExp> = {
  'node: import': /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*)['"]node:/,
  'bare node builtin import': /\bfrom\s*['"](?:fs|path|url|crypto|child_process|os|stream)['"]/,
  '?raw import': /\?raw\b/,
  'top-level await': /^(?:await\s|(?:const|let|var)\s+[\w{}\s,]+=\s*await\s)/m,
  'root-relative asset path': /['"`]\/(?!\/)[^'"`\s]*\.(?:svg|jpe?g|png|webp|woff2?|css|js)['"`?#]/,
  'Tailwind-style class attribute': /\bclassName\s*[:=]|\bclass\s*=\s*["'`]/,
};

function scan(text: string): string[] {
  return Object.entries(RULES)
    .filter(([, pattern]) => pattern.test(text))
    .map(([name]) => name);
}

function walk(dir: string, extension: string): string[] {
  // describe.skipIf still evaluates its body during collection, so a missing dist/ yields no files here.
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, extension);
    return extension.split('|').some((ext) => entry.name.endsWith(ext)) && !entry.name.endsWith('.test.ts') ? [path] : [];
  });
}

const SRC_DIR = fileURLToPath(new URL('.', import.meta.url));
const DIST_DIR = fileURLToPath(new URL('../../dist/broadway/', import.meta.url));
const DIST_READY = existsSync(join(DIST_DIR, 'index.js'));

describe('browser-safety scanner', () => {
  // The scanner must flag every rule, otherwise the passing scans below prove nothing.
  it('flags each forbidden construct in a known-bad sample', () => {
    const bad = [
      `import { readFileSync } from 'node:fs';`,
      `const m = await import("node:path");`,
      `import svg from './logo.svg?raw';`,
      `const data = await fetch(url);\nconst x = 1;\nawait load();`,
      `const src = "/mi.svg";`,
      `React.createElement('div', { className: 'flex p-4' });`,
    ].join('\n');
    const found = scan(bad);
    expect(found).toEqual(expect.arrayContaining(['node: import', '?raw import', 'top-level await', 'root-relative asset path', 'Tailwind-style class attribute']));
  });

  it('accepts package-relative asset URLs and inline styles', () => {
    const good = [
      `export const miMark = new URL('./assets/mi.svg', import.meta.url).href;`,
      `export const font = new URL('../fonts/outfit-latin-400-normal.woff2', import.meta.url).href;`,
      `React.createElement('div', { style: { color: '#fff' } });`,
    ].join('\n');
    expect(scan(good)).toEqual([]);
  });
});

describe('browser-safety of ./broadway sources', () => {
  const sources = walk(SRC_DIR, '.ts|.tsx');

  it('finds the broadway source files to scan', () => {
    expect(sources.length).toBeGreaterThan(0);
  });

  it.each(sources.map((file) => [file.slice(SRC_DIR.length), file] as const))('%s has no browser-unsafe constructs', (_name, file) => {
    expect(scan(readFileSync(file, 'utf8'))).toEqual([]);
  });
});

describe.skipIf(!DIST_READY)('browser-safety of dist/broadway (requires npm run build)', () => {
  const built = walk(DIST_DIR, '.js');

  it('the built output contains JavaScript to scan', () => {
    expect(built).toContain(join(DIST_DIR, 'index.js'));
  });

  it('no built file under dist/broadway has a browser-unsafe construct', () => {
    const violations = built.flatMap((file) => scan(readFileSync(file, 'utf8')).map((rule) => `${file}: ${rule}`));
    expect(violations).toEqual([]);
  });
});
