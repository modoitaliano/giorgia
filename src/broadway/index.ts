import type { BroadwayInputProperty, BroadwayInputSchema, BroadwayTemplate } from './contract.js';
import { BROADWAY_TEMPLATE_CONTRACT } from './contract.js';
import { TemplateModoItalianoGiorgiaPost, type ModoItalianoGiorgiaPostProps } from './TemplateModoItalianoGiorgiaPost.js';
import { TemplateModoItalianoGiorgiaStory, type ModoItalianoGiorgiaStoryProps } from './TemplateModoItalianoGiorgiaStory.js';
import {
  TemplateModoItalianoGiorgiaYouTubePromoPost,
  type ModoItalianoGiorgiaYouTubePromoProps,
} from './TemplateModoItalianoGiorgiaYouTubePromoPost.js';
import {
  TemplateModoItalianoGiorgiaYouTubePromoStory,
  type ModoItalianoGiorgiaYouTubePromoStoryProps,
} from './TemplateModoItalianoGiorgiaYouTubePromoStory.js';
import {
  TemplateModoItalianoGiorgiaYouTubeThumbnail,
  type ModoItalianoGiorgiaYouTubeThumbnailProps,
} from './TemplateModoItalianoGiorgiaYouTubeThumbnail.js';
import { TemplateModoItalianoPost, type ModoItalianoPostProps } from './TemplateModoItalianoPost.js';
import { TemplateSanremoPost16x9Giorgia, type SanremoPost16x9GiorgiaProps } from './TemplateSanremoPost16x9Giorgia.js';
import { TemplateSanremoStory16x9Giorgia, type SanremoStory16x9GiorgiaProps } from './TemplateSanremoStory16x9Giorgia.js';
import { broadwayAssets, broadwayFontFaces } from './urls.js';

export { BROADWAY_TEMPLATE_CONTRACT } from './contract.js';
export type { BroadwayFontFace, BroadwayInputProperty, BroadwayInputSchema, BroadwayTemplate } from './contract.js';
export { broadwayAssets, broadwayFontFaces } from './urls.js';

const text = (title: string, placeholder: string): BroadwayInputProperty => ({
  type: 'string',
  title,
  'x-broadway-field': 'text',
  'x-broadway-placeholder': placeholder,
});
const textarea = (title: string, rows: number, placeholder: string): BroadwayInputProperty => ({
  type: 'string',
  title,
  'x-broadway-field': 'textarea',
  'x-broadway-rows': rows,
  'x-broadway-placeholder': placeholder,
});
const image = (title: string): BroadwayInputProperty => ({
  type: 'string',
  title,
  'x-broadway-field': 'image',
  'x-broadway-placeholder': 'https://...',
});
const schema = (properties: Record<string, BroadwayInputProperty>, required: string[]): BroadwayInputSchema => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

const HEADLINE = 'Elettra Lamborghini pide poner fin a las fiestas nocturnas cerca de los hoteles del festival de Sanremo';
const HEADLINE_IMAGE =
  'https://cdn.fifthbell.com/media/2026/02/26/elettra-lamborghini-calls-for-end-to-late-night-parties-near-sanremo-festival-hotels-Hvsjli7JKP.avif';
const SANREMO_IMAGE = 'https://cdn-images.dzcdn.net/images/cover/53992fc379156c33299fee1870060c14/0x1900-000000-80-0-0.jpg';
const SANREMO_BIO =
  'Cantautora italiana nacida en Roma. Su proyecto se inscribe dentro del pop italiano contemporáneo con un enfoque autoral e íntimo.';

const postSchema = schema(
  { bottomText: text('Bottom Text', HEADLINE), backgroundImageUrl: image('Background Image URL') },
  ['bottomText', 'backgroundImageUrl'],
);
const postDefaults: ModoItalianoGiorgiaPostProps = { bottomText: HEADLINE, backgroundImageUrl: HEADLINE_IMAGE };

const promoSchema = schema(
  {
    kicker: text('Kicker', 'Estrenos'),
    title: textarea('Show Title', 2, 'TIM Summer Hits 2026, Lo Mejor'),
    premiereDate: text('Premiere Date', 'Miércoles 11'),
    premiereTimes: textarea('Premiere Times', 2, '20:00 CHI / NY · 21:00 URU · 02:00 ITA / ESP'),
    backgroundImageUrl: image('Background Image URL'),
  },
  ['kicker', 'title', 'premiereDate', 'premiereTimes', 'backgroundImageUrl'],
);
const promoDefaults: ModoItalianoGiorgiaYouTubePromoProps = {
  kicker: 'Estrenos',
  title: 'TIM Summer Hits 2026, Lo Mejor',
  premiereDate: 'Miércoles 11',
  premiereTimes: '20:00 CHI / NY · 21:00 URU · 02:00 ITA / ESP',
  backgroundImageUrl: broadwayAssets.youtubePromo,
};

const giorgiaFonts = [broadwayFontFaces.barlowCondensed500, broadwayFontFaces.barlowCondensed600];
const promoFonts = [...giorgiaFonts, broadwayFontFaces.barlowCondensed700];
const sanremoFonts = [broadwayFontFaces.barlow400, broadwayFontFaces.barlowCondensed600, broadwayFontFaces.barlowCondensed700];

const modoItalianoPost: BroadwayTemplate<ModoItalianoPostProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_post',
  name: 'ModoItaliano Post',
  width: 1080,
  height: 1350,
  inputSchema: postSchema,
  defaultProps: { ...postDefaults },
  fonts: [broadwayFontFaces.outfit400, broadwayFontFaces.outfit600],
  Component: TemplateModoItalianoPost,
};

const giorgiaPost: BroadwayTemplate<ModoItalianoGiorgiaPostProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_giorgia_post',
  name: 'ModoItaliano Giorgia Post',
  width: 1080,
  height: 1350,
  inputSchema: postSchema,
  defaultProps: postDefaults,
  fonts: giorgiaFonts,
  Component: TemplateModoItalianoGiorgiaPost,
};

const giorgiaStory: BroadwayTemplate<ModoItalianoGiorgiaStoryProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_giorgia_story',
  name: 'ModoItaliano Giorgia Story',
  width: 1080,
  height: 1920,
  inputSchema: postSchema,
  defaultProps: postDefaults,
  fonts: giorgiaFonts,
  Component: TemplateModoItalianoGiorgiaStory,
};

const giorgiaThumbnail: BroadwayTemplate<ModoItalianoGiorgiaYouTubeThumbnailProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_giorgia_youtube_thumbnail',
  name: 'ModoItaliano Giorgia YouTube Thumbnail',
  width: 1280,
  height: 720,
  inputSchema: schema(
    {
      subheader: text('Subheader', 'T7–E23 · Domingo 30 de agosto'),
      bottomText: text('Bottom Text', HEADLINE),
      backgroundImageUrl: image('Background Image URL'),
    },
    ['bottomText', 'backgroundImageUrl'],
  ),
  defaultProps: { ...postDefaults, subheader: 'T7–E23 · Domingo 30 de agosto' },
  fonts: giorgiaFonts,
  Component: TemplateModoItalianoGiorgiaYouTubeThumbnail,
};

const promoPost: BroadwayTemplate<ModoItalianoGiorgiaYouTubePromoProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_giorgia_youtube_promo_post',
  name: 'ModoItaliano Giorgia YouTube Promo Post',
  width: 1080,
  height: 1350,
  inputSchema: promoSchema,
  defaultProps: promoDefaults,
  fonts: promoFonts,
  Component: TemplateModoItalianoGiorgiaYouTubePromoPost,
};

const promoStory: BroadwayTemplate<ModoItalianoGiorgiaYouTubePromoStoryProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'modoitaliano_giorgia_youtube_promo_story',
  name: 'ModoItaliano Giorgia YouTube Promo Story',
  width: 1080,
  height: 1920,
  inputSchema: promoSchema,
  defaultProps: promoDefaults,
  fonts: promoFonts,
  Component: TemplateModoItalianoGiorgiaYouTubePromoStory,
};

const sanremoPost: BroadwayTemplate<SanremoPost16x9GiorgiaProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'sanremo_post_16x9_giorgia',
  name: 'Sanremo Post 16x9 Giorgia',
  width: 1080,
  height: 1080,
  inputSchema: schema(
    {
      artistName: text('Artist Name', 'Angelica Bove'),
      artistImageUrl: image('Artist Image URL'),
      bio: textarea('Biography', 4, 'Artist biography...'),
      category: text('Category', 'Nuove Proposte'),
      song: text('Song Title', 'Mattone'),
    },
    ['artistName', 'artistImageUrl', 'bio', 'category', 'song'],
  ),
  defaultProps: {
    artistName: 'Angelica Bove',
    artistImageUrl: SANREMO_IMAGE,
    bio: SANREMO_BIO,
    category: 'Nuove Proposte',
    song: 'Mattone',
  },
  fonts: sanremoFonts,
  Component: TemplateSanremoPost16x9Giorgia,
};

const sanremoStory: BroadwayTemplate<SanremoStory16x9GiorgiaProps> = {
  contract: BROADWAY_TEMPLATE_CONTRACT,
  kind: 'react',
  id: 'sanremo_story_16x9_giorgia',
  name: 'Sanremo Story 16x9 Giorgia',
  width: 1080,
  height: 1920,
  inputSchema: schema(
    {
      artistName: text('Artist Name', 'Angelica Bove'),
      artistImageUrl: image('Artist Image URL'),
      bio1: textarea('Biography Paragraph 1', 3, 'First paragraph of artist bio...'),
      bio2: textarea('Biography Paragraph 2', 3, 'Second paragraph of artist bio...'),
      category: text('Category', 'Nuove Proposte'),
      song: text('Song Title', 'Mattone'),
    },
    ['artistName', 'artistImageUrl', 'bio1', 'bio2', 'category', 'song'],
  ),
  defaultProps: {
    artistName: 'Angelica Bove',
    artistImageUrl: SANREMO_IMAGE,
    bio1: SANREMO_BIO,
    bio2: 'Hace su debut en el Ariston como parte de las Nuove Proposte tras participaciones previas en Sanremo Giovani.',
    category: 'Nuove Proposte',
    song: 'Mattone',
  },
  fonts: sanremoFonts,
  Component: TemplateSanremoStory16x9Giorgia,
};

export const broadwayTemplates = [
  modoItalianoPost,
  giorgiaPost,
  giorgiaStory,
  giorgiaThumbnail,
  promoPost,
  promoStory,
  sanremoPost,
  sanremoStory,
] as unknown as readonly BroadwayTemplate[];
