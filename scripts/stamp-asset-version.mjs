// Stamps the package version into the stylesheet links of the page shells, so each
// release gives browsers a new URL for /content/styles/giorgia.css (served immutable).
// Runs from the npm `version` lifecycle; `--check` fails when a shell is out of date.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const { version } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const shells = ['src/templates/partials/shell/doc-start-standard.hbs', 'src/templates/partials/shell/doc-start-404.hbs'];
const link = /\/content\/styles\/giorgia\.css(\?v=[^']*)?'/g;
const check = process.argv.includes('--check');
let stale = [];
for (const shell of shells) {
  const url = new URL(shell, root);
  const before = readFileSync(url, 'utf8');
  if (!link.test(before)) throw new Error(`${shell} has no giorgia.css link`);
  const after = before.replace(link, `/content/styles/giorgia.css?v=${version}'`);
  if (after === before) continue;
  if (check) stale.push(shell);
  else writeFileSync(url, after);
}
if (stale.length) {
  console.error(`Stylesheet version is not ${version} in: ${stale.join(', ')}. Run: node scripts/stamp-asset-version.mjs`);
  process.exit(1);
}
