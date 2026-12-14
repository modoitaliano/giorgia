import type { BroadwayFontFace } from './contract.js';

// Package-relative URLs. In dist/broadway/urls.js, '../fonts' resolves to dist/fonts
// (copied from src/styles/fonts by package.json build) and './assets' to dist/broadway/assets.
// Do not reuse the site stylesheet font paths (src/styles/fonts.css), which are root-relative.
// Only faces used by the issue #90 template table are listed; each face is WOFF2 and shipped in the package.
export const broadwayFontFaces = {
  outfit400: {
    id: 'outfit-400',
    family: 'Outfit',
    weight: 400,
    style: 'normal',
    url: new URL('../fonts/outfit-latin-400-normal.woff2', import.meta.url).href,
  },
  outfit600: {
    id: 'outfit-600',
    family: 'Outfit',
    weight: 600,
    style: 'normal',
    url: new URL('../fonts/outfit-latin-600-normal.woff2', import.meta.url).href,
  },
  barlow400: {
    id: 'barlow-400',
    family: 'Barlow',
    weight: 400,
    style: 'normal',
    url: new URL('../fonts/barlow-latin-400-normal.woff2', import.meta.url).href,
  },
  barlowCondensed500: {
    id: 'barlow-condensed-500',
    family: 'Barlow Condensed',
    weight: 500,
    style: 'normal',
    url: new URL('../fonts/barlow-condensed-latin-500-normal.woff2', import.meta.url).href,
  },
  barlowCondensed600: {
    id: 'barlow-condensed-600',
    family: 'Barlow Condensed',
    weight: 600,
    style: 'normal',
    url: new URL('../fonts/barlow-condensed-latin-600-normal.woff2', import.meta.url).href,
  },
  barlowCondensed700: {
    id: 'barlow-condensed-700',
    family: 'Barlow Condensed',
    weight: 700,
    style: 'normal',
    url: new URL('../fonts/barlow-condensed-latin-700-normal.woff2', import.meta.url).href,
  },
} as const satisfies Record<string, BroadwayFontFace>;

export const broadwayAssets = {
  logoSanremo: new URL('./assets/logo-sanremo.svg', import.meta.url).href,
  youtubePromo: new URL('./assets/modoitaliano-youtube-promo.jpg', import.meta.url).href,
  // Modo Italiano mark, packaged at src/broadway/assets/mi.svg (copied from src/templates/assets/mi.svg).
  miMark: new URL('./assets/mi.svg', import.meta.url).href,
} as const;
