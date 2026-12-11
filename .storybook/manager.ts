import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'ModoItaliano · Giorgia',
    brandUrl: 'https://modoitaliano.fm',
    brandImage: 'https://cdn.modoitaliano.fm/assets/mi.svg',
    brandTarget: '_blank',
    colorPrimary: '#ed0076',
    colorSecondary: '#ed0076',
    appBg: '#070d2b',
    appContentBg: '#0a1234',
    appPreviewBg: '#000000',
    appBorderColor: 'rgba(255, 255, 255, 0.12)',
    barBg: '#0a1234',
    barSelectedColor: '#ed0076',
    barHoverColor: '#ff3c9d',
    textColor: '#ffffff',
    textMutedColor: 'rgba(255, 255, 255, 0.6)',
    fontBase: '"Barlow", system-ui, sans-serif'
  })
});
