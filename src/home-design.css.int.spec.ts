import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Stylesheet assertions for modoitaliano/giorgia#93 (#93-1 .kicker removal, #93-3 tokens, #93-4 Spritz). They read the
// real src/styles/global.css with node:fs, so the file is named *.int.spec.ts: no workflow invokes it, and it runs only
// in promotion checks.
const globalCss = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'styles', 'global.css'),
  'utf8'
);

// The declarations of a top-level block in global.css, such as `:root` or `.dark`.
function declarationsOf(selector: string): string {
  const start = globalCss.indexOf(`  ${selector} {`);
  expect(start, `${selector} block exists`).toBeGreaterThan(-1);
  return globalCss.slice(start, globalCss.indexOf('\n  }', start));
}

describe('#93-1 .kicker CSS', () => {
  it('is removed because no template consumes it', () => {
    expect(globalCss).not.toMatch(/\.kicker\b/);
  });
});

describe('#93-3 theme tokens (stylesheet)', () => {
  it('sets the light palette on :root', () => {
    const root = declarationsOf(':root');
    expect(root).toMatch(/--primary: #ed0076;/);
    expect(root).toMatch(/--primary-foreground: #ffffff;/);
    expect(root).toMatch(/--accent: #b00058;/);
    expect(root).toMatch(/--background: #ffffff;/);
    expect(root).toMatch(/--foreground: #0f172a;/);
    expect(root).toMatch(/--card: #ffffff;/);
    expect(root).toMatch(/--muted: #f1f5f9;/);
    expect(root).toMatch(/--muted-foreground: #64748b;/);
    expect(root).toMatch(/--border: #e2e8f0;/);
  });

  it('sets the dark palette on .dark', () => {
    const dark = declarationsOf('.dark');
    expect(dark).toMatch(/--primary: #ff3c9d;/);
    expect(dark).toMatch(/--primary-foreground: #ffffff;/);
    expect(dark).toMatch(/--accent: #b00058;/);
    expect(dark).toMatch(/--background: #020617;/);
    expect(dark).toMatch(/--foreground: #f1f5f9;/);
    expect(dark).toMatch(/--card: #0f172a;/);
    expect(dark).toMatch(/--muted: #1e293b;/);
    expect(dark).toMatch(/--muted-foreground: #94a3b8;/);
    expect(dark).toMatch(/--border: #1e293b;/);
  });

  it('exposes the tokens through Tailwind @theme as var() references', () => {
    expect(globalCss).toContain('@theme inline {');
    for (const token of [
      'background',
      'foreground',
      'card',
      'primary',
      'primary-foreground',
      'accent',
      'accent-foreground',
      'muted',
      'muted-foreground',
      'border'
    ]) {
      expect(globalCss).toContain(`--color-${token}: var(--${token});`);
    }
  });

  it('removes the unreferenced --sidebar-* and --chart-* variables', () => {
    expect(globalCss).not.toMatch(/--(sidebar|chart)-/);
  });
});

describe('#93-4 Spritz animation (unchanged)', () => {
  it('keeps the Spritz highlight and its reduced-motion rule', () => {
    expect(globalCss).toContain('html.spritz-highlights-pending mark.spritz-highlight {');
    expect(globalCss).toContain('@media (prefers-reduced-motion: reduce) {');
  });
});
