import { act, cleanup, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ModoItalianoGiorgiaHeadlines } from './ModoItalianoGiorgiaHeadlines.js';
import { ModoItalianoGiorgiaMarquee } from './ModoItalianoGiorgiaMarquee.js';
import { headlineAt, MODOITALIANO_NEWS_URL, NEWS_COUNT, parseModoItalianoNews, useModoItalianoNews } from './modoItalianoNews.js';

const article = (n: number, extra: Record<string, unknown> = {}) => ({
  id: `id-${n}`,
  url: `/noticias/nota-${n}`,
  title: `Nota ${n}`,
  excerpt: `Bajada ${n}`,
  categories: [{ name: 'Lanzamientos' }],
  featuredImage: { url: `https://cdn.test/${n}.jpg` },
  ...extra
});
const homepage = (from: number, count = 10) => ({ articles: Array.from({ length: count }, (_, i) => article(from + i)) });
const answer = (body: unknown, ok = true) => ({ ok, json: async () => body }) as Response;
const HOUR = Date.parse('2026-12-26T05:00:00Z');
const step = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('reads the newest stories, decodes their entities and leaves out the ones it cannot show', () => {
  const items = parseModoItalianoNews({
    articles: [article(1, { title: 'No, però c&#8217;ho la maglietta' }), article(2, { featuredImage: null }), article(3, { title: '' }), article(4, { categories: [] }), ...homepage(5).articles]
  });
  expect(items).toHaveLength(NEWS_COUNT);
  expect(items[0]).toEqual({ id: 'id-1', title: 'No, però c’ho la maglietta', excerpt: 'Bajada 1', category: 'Lanzamientos', imageUrl: 'https://cdn.test/1.jpg', backdropUrl: 'https://cdn.test/1.jpg', url: 'https://modoitaliano.fm/noticias/nota-1' });
  expect(items[1]).toMatchObject({ id: 'id-4', category: '' });
  expect(parseModoItalianoNews(null)).toEqual([]);
});

it('takes the smallest copy of a picture that is large enough', () => {
  const variants = [2048, 1536, 300, 768].map((width) => ({ width, url: `https://cdn.test/${width}.jpg` }));
  const [large, small] = parseModoItalianoNews({
    articles: [article(1, { featuredImage: { url: 'https://cdn.test/large.jpg', variants } }), article(2, { featuredImage: { url: 'https://cdn.test/small.jpg', variants: variants.slice(2) } })]
  });
  expect(large).toMatchObject({ imageUrl: 'https://cdn.test/1536.jpg', backdropUrl: 'https://cdn.test/300.jpg' });
  expect(small).toMatchObject({ imageUrl: 'https://cdn.test/small.jpg', backdropUrl: 'https://cdn.test/300.jpg' });
});

it('gives each story its turn from the top of the hour, and nothing after the last', () => {
  expect(headlineAt(HOUR - 1, 8)).toBeNull();
  expect(headlineAt(HOUR, 8)).toBe(0);
  expect(headlineAt(HOUR + 63_999, 8)).toBe(7);
  expect(headlineAt(HOUR + 64_000, 8)).toBeNull();
  expect(headlineAt(HOUR, 0)).toBeNull();
});

it('opens the headlines on the hour, keeps their stories until the end, and keeps the last good answer', async () => {
  vi.setSystemTime(HOUR - 299_000);
  const fetchMock = vi.fn().mockResolvedValueOnce(answer(homepage(1))).mockResolvedValueOnce(answer(homepage(50))).mockRejectedValue(new Error('down'));
  vi.stubGlobal('fetch', fetchMock);
  const { result } = renderHook(() => useModoItalianoNews(true));
  await step(0);
  expect(fetchMock).toHaveBeenCalledWith(MODOITALIANO_NEWS_URL);
  expect(result.current).toMatchObject({ headline: null, items: { length: 8, 0: { id: 'id-1' } } });
  await step(299_000);
  expect(result.current.headline).toBe(0);
  // The second read lands one second into the headlines.
  await step(9_000);
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(result.current).toMatchObject({ headline: 1, items: { 0: { id: 'id-1' } } });
  await step(55_250);
  expect(result.current).toMatchObject({ headline: null, items: { 0: { id: 'id-50' } } });
  await step(300_000);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(result.current.items[0].id).toBe('id-50');
});

it('asks for nothing while it is off', async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  const { result } = renderHook(() => useModoItalianoNews(false));
  await step(600_000);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current).toEqual({ items: [], headline: null });
});

it('runs the marquee twice over, hides it on request and with no story', () => {
  const items = parseModoItalianoNews({ articles: [article(1), article(2, { categories: [{ name: 'Noticias' }] })] });
  const { container, rerender, getAllByText, queryAllByText } = render(<ModoItalianoGiorgiaMarquee items={items} />);
  const band = () => container.querySelector('[data-giorgia-marquee]')!.getAttribute('data-giorgia-marquee');
  expect(band()).toBe('on');
  expect(getAllByText('Nota 1')).toHaveLength(2);
  // The band is already labelled Noticias, so that category is not said again.
  expect(queryAllByText('Noticias')).toHaveLength(1);
  rerender(<ModoItalianoGiorgiaMarquee items={items} show={false} />);
  expect(band()).toBe('off');
  rerender(<ModoItalianoGiorgiaMarquee items={[]} />);
  expect(band()).toBe('off');
});

it('changes the marquee stories only when the run starts again', () => {
  const first = parseModoItalianoNews({ articles: [article(1)] });
  const second = parseModoItalianoNews({ articles: [article(2)] });
  const { container, rerender, queryAllByText } = render(<ModoItalianoGiorgiaMarquee items={first} />);
  rerender(<ModoItalianoGiorgiaMarquee items={second} />);
  expect(queryAllByText('Nota 2')).toHaveLength(0);
  act(() => {
    container.querySelector('[data-giorgia-marquee-run]')!.dispatchEvent(new Event('animationiteration', { bubbles: true }));
  });
  expect(queryAllByText('Nota 2')).toHaveLength(2);
});

it('names the site and each social account in turn beside the marquee', async () => {
  const { container } = render(<ModoItalianoGiorgiaMarquee items={parseModoItalianoNews(homepage(1))} />);
  const on = () => container.querySelector('[data-giorgia-marquee-account]')!;
  const seen: string[] = [];
  for (let turn = 0; turn < 6; turn += 1) {
    seen.push(`${on().getAttribute('data-giorgia-marquee-account')} ${on().getAttribute('aria-label')}`);
    await step(7000);
  }
  expect(seen).toEqual(['website modoitaliano.fm', 'instagram @modoitaliano.fm', 'tiktok @modoitaliano.fm', 'twitter @modoitaliano', 'youtube @modoitaliano', 'website modoitaliano.fm']);
  // Every account is the same word, so only the @ and the .fm come and go.
  expect(on().textContent).toContain('@modoitaliano.fm');
});

it('shows one headline with its QR and the song, hands over to the next, and leaves after the last', async () => {
  const items = parseModoItalianoNews(homepage(1));
  const props = { programId: 'p', items, song: { artist: 'Matia Bazar', title: 'Elettrochoc', coverUrl: '' } };
  const { container, rerender } = render(<ModoItalianoGiorgiaHeadlines {...props} index={null} />);
  expect(container.innerHTML).toBe('');
  rerender(<ModoItalianoGiorgiaHeadlines {...props} index={1} />);
  expect(container.textContent).toContain('Titulares 2/8');
  expect(container.textContent).toContain('Nota 2');
  expect(container.textContent).toContain('Matia Bazar · Elettrochoc');
  expect(container.querySelector('[data-giorgia-headlines-qr]')!.getAttribute('data-giorgia-headlines-qr')).toBe('https://modoitaliano.fm/noticias/nota-2');
  // The next story takes over from this one, each over its own picture.
  const backdrops = () => [...container.querySelectorAll('[data-giorgia-headlines-backdrop]')].map((picture) => picture.getAttribute('src'));
  rerender(<ModoItalianoGiorgiaHeadlines {...props} index={2} />);
  expect(backdrops()).toEqual(['https://cdn.test/2.jpg', 'https://cdn.test/3.jpg']);
  expect(container.querySelectorAll('[data-giorgia-headlines-qr]')).toHaveLength(1);
  await step(900);
  expect(backdrops()).toEqual(['https://cdn.test/3.jpg']);
  expect(container.textContent).not.toContain('Nota 2');
  rerender(<ModoItalianoGiorgiaHeadlines {...props} song={null} index={null} />);
  expect(container.innerHTML).toBe('');
});
