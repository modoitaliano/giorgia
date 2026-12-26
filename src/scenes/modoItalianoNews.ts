import { useEffect, useRef, useState } from 'react';

/** A story of the site's homepage, as the program output shows it. */
export interface ModoItalianoNewsItem {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  imageUrl: string;
  /** The same picture, small, for the blurred background. */
  backdropUrl: string;
  /** The story's public address, for its QR code. */
  url: string;
}

const SITE_URL = 'https://modoitaliano.fm';
/** The homepage document Spritz publishes with every story; the CDN serves it to any origin, uncached. */
export const MODOITALIANO_NEWS_URL = 'https://cdn.modoitaliano.fm/content/homepage-current-es.json';
/** How many of the newest stories the marquee and the headlines carry. */
export const NEWS_COUNT = 8;
export const HEADLINE_MS = 8000;
/** The widths the pictures need: 1008 px on screen, a little more as it moves in; next to nothing under the blur. */
const PICTURE_PX = 1080;
const BACKDROP_PX = 300;
const REFRESH_MS = 5 * 60_000;
const HOUR_MS = 3_600_000;
const CLOCK_MS = 250;

/** WordPress titles carry HTML entities (`c&#8217;ho`). */
function plainText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return (new DOMParser().parseFromString(value, 'text/html').body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/** The smallest copy of a picture at least that wide; the original when no copy is. Large originals stall the output as they decode. */
function pictureUrl(image: Record<string, unknown>, original: string, width: number): string {
  const copies = (Array.isArray(image.variants) ? image.variants : [])
    .map(record)
    .filter((copy): copy is { url: string; width: number } => typeof copy.url === 'string' && !!copy.url && typeof copy.width === 'number' && copy.width >= width)
    .sort((a, b) => a.width - b.width);
  return copies[0]?.url ?? original;
}

/** The newest stories of a homepage document; one without a title, a picture or an address is left out. */
export function parseModoItalianoNews(document: unknown): ModoItalianoNewsItem[] {
  const { articles } = record(document);
  if (!Array.isArray(articles)) return [];
  const items: ModoItalianoNewsItem[] = [];
  for (const value of articles) {
    const article = record(value);
    const title = plainText(article.title);
    const image = record(article.featuredImage);
    const imageUrl = image.url;
    if (!title || typeof imageUrl !== 'string' || !imageUrl || typeof article.url !== 'string' || !article.url) continue;
    const category = Array.isArray(article.categories) ? plainText(record(article.categories[0]).name) : '';
    items.push({
      id: typeof article.id === 'string' ? article.id : article.url,
      title,
      excerpt: plainText(article.excerpt),
      category,
      imageUrl: pictureUrl(image, imageUrl, PICTURE_PX),
      backdropUrl: pictureUrl(image, imageUrl, BACKDROP_PX),
      url: new URL(article.url, SITE_URL).href
    });
    if (items.length === NEWS_COUNT) break;
  }
  return items;
}

/** The headline on at `now`: from each top of the hour, every story in turn; null for the rest of the hour. */
export function headlineAt(now: number, count: number): number | null {
  const index = Math.floor((now % HOUR_MS) / HEADLINE_MS);
  return index < count ? index : null;
}

/**
 * The site's newest stories and, from the top of the hour, the one on full screen. The last good answer stands when the
 * site does not answer, and new stories wait for the headlines to end, so none is skipped or shown twice.
 */
export function useModoItalianoNews(enabled: boolean): { items: ModoItalianoNewsItem[]; headline: number | null } {
  const [items, setItems] = useState<ModoItalianoNewsItem[]>([]);
  const [headline, setHeadline] = useState<number | null>(null);
  const shown = useRef<ModoItalianoNewsItem[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let closed = false;
    let latest: ModoItalianoNewsItem[] | null = null;
    const step = () => {
      const current = headlineAt(Date.now(), shown.current.length);
      if (latest && (current === null || !shown.current.length)) {
        if (JSON.stringify(latest) !== JSON.stringify(shown.current)) {
          shown.current = latest;
          setItems(latest);
          // Loaded ahead, so no headline opens on an empty picture.
          for (const url of latest.flatMap(({ imageUrl, backdropUrl }) => [imageUrl, backdropUrl])) new Image().src = url;
        }
        latest = null;
      }
      setHeadline(headlineAt(Date.now(), shown.current.length));
    };
    const read = async () => {
      try {
        const response = await fetch(MODOITALIANO_NEWS_URL);
        if (!response.ok) return;
        const next = parseModoItalianoNews(await response.json());
        if (closed || !next.length) return;
        latest = next;
        step();
      } catch {
        // The stories already on stay on.
      }
    };
    step();
    void read();
    const refresh = window.setInterval(() => void read(), REFRESH_MS);
    const clock = window.setInterval(step, CLOCK_MS);
    return () => {
      closed = true;
      window.clearInterval(refresh);
      window.clearInterval(clock);
    };
  }, [enabled]);

  return enabled ? { items, headline } : { items: [], headline: null };
}
