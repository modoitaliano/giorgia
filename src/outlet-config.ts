const supportedLanguages = ['es', 'en', 'it'] as const;

export const outletConfig = {
  siteName: 'ModoItaliano',
  defaultDescription: 'ModoItaliano: noticias, música y radio de Italia en español.',
  publicSiteUrl: 'https://modoitaliano.fm',
  cdnUrl: 'https://cdn.modoitaliano.fm',
  contentPath: '/content',
  inventoryFilename: 'cronkite-inventory.json',
  defaultLanguage: 'es',
  supportedLanguages,
  prefixDefaultLocale: false,
  defaultAuthor: {
    name: 'Redacción de ModoItaliano',
    slug: 'redaccion-modoitaliano'
  },
  defaultCategory: {
    name: 'Noticias destacadas',
    slug: 'noticias-destacadas'
  },
  linkInBioRoute: '/instagram',
  searchDescriptions: {
    es: 'Busca noticias de ModoItaliano.',
    en: 'Search ModoItaliano news.',
    it: 'Cerca le notizie di ModoItaliano.',
  },
  socialLanguages: ['es'],
  socialUserAgent: 'Cronkite/1.0',
  socialImageExport: 'buildInstagramImageHtml'
} as const;
