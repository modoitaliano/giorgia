import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// giorgia.css is published immutable: each release must give it a new URL, or returning
// visitors keep the previous release's styles for a year.
describe('stylesheet URL carries the release version', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  it.each(['doc-start-standard', 'doc-start-404'])('%s links giorgia.css?v=<package version>', (shell) => {
    const html = readFileSync(new URL(`templates/partials/shell/${shell}.hbs`, import.meta.url), 'utf8');
    expect(html).toContain(`/content/styles/giorgia.css?v=${version}'`);
  });
  it('the stamp script finds nothing stale', () => {
    expect(() => execFileSync('node', ['scripts/stamp-asset-version.mjs', '--check'], { stdio: 'pipe' })).not.toThrow();
  });
});
