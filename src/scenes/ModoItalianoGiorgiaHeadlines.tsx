import React, { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { GIORGIA, GiorgiaRule, giorgiaLabelStyle } from './giorgiaBroadcast.js';
import type { GlobalTimeOverride } from './broadcastTime.js';
import { ModoItalianoGiorgiaClock } from './ModoItalianoGiorgiaClock.js';
import { HEADLINE_MS, type ModoItalianoNewsItem } from './modoItalianoNews.js';

const CHANGE_MS = 900;
const QR_PX = 188;
const EASE = 'cubic-bezier(0.65, 0, 0.15, 1)';

export interface ModoItalianoGiorgiaHeadlinesProps {
  programId: string;
  items: readonly ModoItalianoNewsItem[];
  /** The story on, or null when the headlines are off. */
  index: number | null;
  /** The song that goes on playing under the headlines. */
  song?: { artist: string; title: string; coverUrl: string } | null;
  timeOverride?: GlobalTimeOverride | null;
}

/** Black on white with a quiet margin: phones miss a light code on a dark plate. */
function qrCodeUrl(value: string): string {
  const qr = qrcode(0, 'M');
  qr.addData(value);
  qr.make();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }))}`;
}

const titleSize = (title: string) => (title.length < 75 ? 76 : title.length < 100 ? 68 : 62);

const KEYFRAMES = `
@keyframes giorgia-headline-fade { from { opacity: 0; } }
@keyframes giorgia-headline-rise { from { opacity: 0; transform: translateY(26px); } }
@keyframes giorgia-headline-leave { to { opacity: 0; transform: translateY(-14px); } }
@keyframes giorgia-headline-rule { from { transform: scaleY(0); } }
@keyframes giorgia-headline-picture { from { transform: scale(1); } to { transform: scale(1.07); } }
@keyframes giorgia-headline-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
`;

interface Shown {
  item: ModoItalianoNewsItem;
  index: number;
}

/** One story: its text, its picture and its QR code. It dissolves over the one before, whose text has left by then. */
const Story: React.FC<{ item: ModoItalianoNewsItem; leaving: boolean; first: boolean }> = ({ item, leaving, first }) => {
  const qrUrl = useMemo(() => qrCodeUrl(item.url), [item.url]);
  const start = first ? 420 : 260;
  const rise = (step: number) => `giorgia-headline-rise 700ms cubic-bezier(0.2, 0.8, 0.2, 1) ${start + step * 90}ms both`;
  return (
    <>
      <div style={{ position: 'absolute', left: `${GIORGIA.safeX}px`, width: '690px', top: '186px', height: '620px', display: 'flex', flexDirection: 'column', justifyContent: 'center', animation: leaving ? 'giorgia-headline-leave 260ms ease-in both' : undefined }}>
        <div style={{ position: 'relative', paddingLeft: `${GIORGIA.ruleWidth + 28}px` }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: 'center top', animation: `giorgia-headline-rule 700ms ${EASE} ${start}ms both` }}>
            <GiorgiaRule />
          </div>
          {item.category ? <div style={{ ...giorgiaLabelStyle, color: GIORGIA.signal, marginBottom: '20px', animation: rise(0) }}>{item.category}</div> : null}
          <div style={{ fontFamily: GIORGIA.display, fontSize: `${titleSize(item.title)}px`, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.015em', textWrap: 'balance', overflowWrap: 'break-word', animation: rise(1) }}>{item.title}</div>
          {item.excerpt ? (
            <div style={{ marginTop: '26px', animation: rise(2) }}>
              <div style={{ fontFamily: GIORGIA.text, fontSize: '29px', fontWeight: 500, lineHeight: 1.36, color: 'rgba(255,255,255,0.86)', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.excerpt}</div>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ position: 'absolute', left: '830px', top: '196px', width: '1008px', height: '600px', overflow: 'hidden', animation: first ? undefined : `giorgia-headline-fade ${CHANGE_MS}ms ease-in-out both` }}>
        <img src={item.imageUrl} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', display: 'block', animation: `giorgia-headline-picture ${HEADLINE_MS + CHANGE_MS}ms linear both` }} />
      </div>
      <img
        src={qrUrl}
        alt=''
        data-giorgia-headlines-qr={leaving ? undefined : item.url}
        style={{ position: 'absolute', right: `${GIORGIA.safeX}px`, bottom: '62px', boxSizing: 'border-box', width: `${QR_PX}px`, height: `${QR_PX}px`, padding: '14px', background: '#ffffff', display: 'block', animation: first ? undefined : 'giorgia-headline-fade 400ms ease 250ms both' }}
      />
    </>
  );
};

/**
 * The top-of-the-hour headlines: one story at a time over its own picture, blurred, each with its QR code. They come
 * on and go off at once: the host covers both with the program's scene transition.
 */
export const ModoItalianoGiorgiaHeadlines: React.FC<ModoItalianoGiorgiaHeadlinesProps> = ({ programId, items, index, song = null, timeOverride = null }) => {
  const current = index === null ? null : (items[index] ?? null);
  // The story on, the one it takes over from until it has, and the one the headlines opened with.
  const [{ shown, before, first }, setStories] = useState<{ shown: Shown | null; before: Shown | null; first: string | null }>({ shown: null, before: null, first: null });
  if (!current && shown) setStories({ shown: null, before: null, first: null });
  if (current && index !== null && shown?.item !== current) setStories({ shown: { item: current, index }, before: shown, first: first ?? current.id });
  useEffect(() => {
    if (!before) return;
    const timer = window.setTimeout(() => setStories((stories) => ({ ...stories, before: null })), CHANGE_MS);
    return () => window.clearTimeout(timer);
  }, [before]);

  if (!shown) return null;
  const songLine = [song?.artist, song?.title].filter(Boolean);
  const stories = before ? [before, shown] : [shown];

  return (
    <div data-giorgia-headlines={shown.index} style={{ position: 'absolute', inset: 0, overflow: 'hidden', color: '#ffffff', background: GIORGIA.navy }}>
      <style>{KEYFRAMES}</style>
      {stories.map(({ item }) => (
        <img
          key={item.id}
          data-giorgia-headlines-backdrop
          src={item.backdropUrl}
          alt=''
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(36px) saturate(1.25)', transform: 'scale(1.15)', animation: item.id === first ? undefined : `giorgia-headline-fade ${CHANGE_MS}ms ease-in-out both` }}
        />
      ))}
      {/* Darker behind the text and along the bottom, clearer behind the picture. */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(100deg, rgba(7,13,43,0.86) 0%, rgba(7,13,43,0.74) 40%, rgba(7,13,43,0.3) 100%), linear-gradient(0deg, rgba(7,13,43,0.6) 0%, rgba(7,13,43,0) 34%)' }} />

      <ModoItalianoGiorgiaClock programId={programId} timeOverride={timeOverride} part='header' />
      <div style={{ ...giorgiaLabelStyle, position: 'absolute', right: `${GIORGIA.safeX}px`, top: '83px' }}>
        Titulares <span style={{ color: '#ff4fa3' }}>{shown.index + 1}/{items.length}</span>
      </div>

      {stories.map(({ item }) => (
        <Story key={item.id} item={item} leaving={item !== shown.item} first={item.id === first} />
      ))}

      {songLine.length ? (
        <div data-giorgia-headlines-song style={{ position: 'absolute', left: `${GIORGIA.safeX}px`, bottom: '62px', maxWidth: '1180px', display: 'flex', alignItems: 'center' }}>
          {song?.coverUrl ? <img src={song.coverUrl} alt='' style={{ width: '96px', height: '96px', objectFit: 'cover', flexShrink: 0 }} /> : null}
          <div style={{ position: 'relative', minWidth: 0, height: '96px', paddingLeft: `${GIORGIA.ruleWidth + 24}px`, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <GiorgiaRule />
            <div style={{ ...giorgiaLabelStyle, fontSize: '24px', color: GIORGIA.signal }}>Estás escuchando</div>
            <div style={{ marginTop: '10px', fontFamily: GIORGIA.display, fontSize: '42px', fontWeight: 700, lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{songLine.join(' · ')}</div>
          </div>
        </div>
      ) : null}

      <div style={{ ...giorgiaLabelStyle, position: 'absolute', right: `${GIORGIA.safeX + QR_PX + 32}px`, bottom: '62px', fontSize: '30px', letterSpacing: '0.06em', lineHeight: 1.25, textAlign: 'right', textTransform: 'none' }}>
        Lee la nota en
        <br />
        modoitaliano.fm
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', gap: '6px' }}>
        {items.map((entry, position) => (
          <div key={entry.id} style={{ flex: 1, height: '10px', background: 'rgba(255,255,255,0.25)' }}>
            {position <= shown.index ? (
              <div style={{ height: '100%', background: GIORGIA.signal, transformOrigin: 'left center', animation: position === shown.index ? `giorgia-headline-progress ${HEADLINE_MS}ms linear both` : undefined }} />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};
