export type ShortVideoBrand = {
  name: string;
  siteUrl: string;
  logoUrl?: string;
  backgroundImageUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
};

export type HookSlide = {
  type: "HOOK";
  title: string;
  byline: string;
  durationInFrames: number;
};

export type ArticleSlide = {
  type: "ARTICLE";
  title: string;
  excerpt: string;
  imageUrl?: string;
  url?: string;
  slug?: string;
  durationInFrames: number;
  articleId?: string | number;
};

export type OutroSlide = {
  type: "OUTRO";
  text?: string;
  durationInFrames: number;
};

export type ShortVideoSlide = HookSlide | ArticleSlide | OutroSlide;

export type ShortVideoProps = Record<string, unknown> & {
  title: string;
  byline: string;
  slides: ShortVideoSlide[];
  audioUrl?: string | null;
  brand: ShortVideoBrand;
};

export type ArtistBumperImages = readonly [string, string, string, string];

export type ArtistBumperProps = Record<string, unknown> & {
  artist: string;
  songTitle: string;
  images: ArtistBumperImages;
  audioUrl?: string | null;
  eyebrow?: string;
  contentType?: string;
  creditLines?: readonly [string, string];
  siteUrl?: string;
  /** An event wordmark shown at the right end of the header, by name (see `ARTIST_BUMPER_HEADER_MARKS`). */
  headerMark?: string | null;
};

/** The mini bumper's props: the full bumper's, without the song (`songTitle` is ignored when given). */
export type ArtistMiniBumperProps = Record<string, unknown> & {
  artist: string;
  songTitle?: string;
  images: ArtistBumperImages;
  audioUrl?: string | null;
  eyebrow?: string;
  contentType?: string;
  creditLines?: readonly [string, string];
  siteUrl?: string;
  /** An event wordmark shown at the right end of the header, by name (see `ARTIST_BUMPER_HEADER_MARKS`). */
  headerMark?: string | null;
};
