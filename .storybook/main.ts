import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/html-vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageVersion = (JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { version: string }).version;
const VERSION_MODULE = '\0giorgia-version';

/**
 * src/version.ts reads package.json through node:module, which the browser
 * cannot load: Storybook gets the same constant inlined instead.
 */
const browserVersion = {
  name: 'giorgia-browser-version',
  enforce: 'pre' as const,
  resolveId(source: string, importer?: string) {
    if (!importer || !/^\.{1,2}\/.*version(\.js|\.ts)?$/.test(source)) return null;
    const target = resolve(dirname(importer), source).replace(/\.(js|ts)$/, '');
    if (target === resolve(root, 'src/version')) return VERSION_MODULE;
    return null;
  },
  load(id: string) {
    return id === VERSION_MODULE ? `export const version = ${JSON.stringify(packageVersion)};` : null;
  }
};

const config: StorybookConfig = {
  stories: [
    '../stories/ArticlePage.stories.ts',
    '../stories/Homepage.stories.ts',
    '../stories/CategoryPage.stories.ts',
    '../stories/SearchPage.stories.ts',
    '../stories/ComingSoonPage.stories.ts',
    '../stories/LiveStoryPage.stories.ts',
    '../stories/LinkInBioPage.stories.ts',
    '../stories/MediaPage.stories.ts',
    '../stories/partials/*.stories.ts',
    '../stories/react/**/*.stories.tsx'
  ],
  addons: ['@chromatic-com/storybook', '@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/html-vite',
  staticDirs: ['../.cache/storybook-public'],
  async viteFinal(config) {
    return {
      ...config,
      plugins: [browserVersion, ...(config.plugins ?? [])],
      assetsInclude: ['**/*.hbs']
    };
  }
};

export default config;
