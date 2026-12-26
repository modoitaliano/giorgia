import React, { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { GIORGIA, GiorgiaRule, giorgiaLabelStyle } from './giorgiaBroadcast.js';
import type { GlobalTimeOverride } from './broadcastTime.js';
import { ModoItalianoGiorgiaClock } from './ModoItalianoGiorgiaClock.js';
import { HEADLINE_MS, type ModoItalianoNewsItem } from './modoItalianoNews.js';

const FADE_MS = 450;
const QR_PX = 188;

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

/** The top-of-the-hour headlines: one story at a time over the whole picture, each with its QR code. */
export const ModoItalianoGiorgiaHeadlines: React.FC<ModoItalianoGiorgiaHeadlinesProps> = ({ programId, items, index, song = null, timeOverride = null }) => {
  const current = index === null ? null : (items[index] ?? null);
  // While it fades out, the last story stays on.
  const [last, setLast] = useState<{ item: ModoItalianoNewsItem; index: number } | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (current && index !== null) {
      setLast({ item: current, index });
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setLast(null), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [current, index]);

  const shown = current && index !== null ? { item: current, index } : last;
  const url = shown?.item.url ?? '';
  const qrUrl = useMemo(() => (url ? qrCodeUrl(url) : ''), [url]);
  if (!shown) return null;
  const { item } = shown;
  const songLine = [song?.artist, song?.title].filter(Boolean);

  return (
    <div
      data-giorgia-headlines={shown.index}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        color: '#ffffff',
        background: `linear-gradient(100deg, ${GIORGIA.plate} 0%, ${GIORGIA.navy} 60%, #1a1440 100%)`,
        opacity: visible ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease`
      }}
    >
      <style>{`
        @keyframes giorgia-headline-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
        @keyframes giorgia-headline-picture { from { transform: scale(1); } to { transform: scale(1.07); } }
        @keyframes giorgia-headline-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>
      <ModoItalianoGiorgiaClock programId={programId} timeOverride={timeOverride} part='header' />
      <div style={{ ...giorgiaLabelStyle, position: 'absolute', right: `${GIORGIA.safeX}px`, top: '83px' }}>
        Titulares <span style={{ color: GIORGIA.signal }}>{shown.index + 1}/{items.length}</span>
      </div>

      <div key={`text-${item.id}`} style={{ position: 'absolute', left: `${GIORGIA.safeX}px`, width: '690px', top: '186px', height: '620px', display: 'flex', flexDirection: 'column', justifyContent: 'center', animation: 'giorgia-headline-in 600ms ease-out both' }}>
        <div style={{ position: 'relative', paddingLeft: `${GIORGIA.ruleWidth + 28}px` }}>
          <GiorgiaRule />
          {item.category ? <div style={{ ...giorgiaLabelStyle, color: GIORGIA.signal, marginBottom: '20px' }}>{item.category}</div> : null}
          <div style={{ fontFamily: GIORGIA.display, fontSize: `${titleSize(item.title)}px`, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.015em', textWrap: 'balance', overflowWrap: 'break-word' }}>{item.title}</div>
          {item.excerpt ? (
            <div style={{ marginTop: '26px', fontFamily: GIORGIA.text, fontSize: '29px', fontWeight: 500, lineHeight: 1.36, color: 'rgba(255,255,255,0.82)', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {item.excerpt}
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ position: 'absolute', left: '830px', top: '196px', width: '1008px', height: '600px', overflow: 'hidden', background: GIORGIA.navy }}>
        <img key={item.id} src={item.imageUrl} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', display: 'block', animation: `giorgia-headline-picture ${HEADLINE_MS + FADE_MS}ms linear both` }} />
      </div>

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

      <div style={{ position: 'absolute', right: `${GIORGIA.safeX}px`, bottom: '62px', display: 'flex', alignItems: 'flex-end', gap: '32px' }}>
        <div style={{ ...giorgiaLabelStyle, fontSize: '30px', letterSpacing: '0.06em', lineHeight: 1.25, textAlign: 'right', textTransform: 'none' }}>
          Lee la nota en
          <br />
          modoitaliano.fm
        </div>
        <img src={qrUrl} alt='' data-giorgia-headlines-qr={url} style={{ boxSizing: 'border-box', width: `${QR_PX}px`, height: `${QR_PX}px`, padding: '14px', background: '#ffffff', display: 'block' }} />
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
