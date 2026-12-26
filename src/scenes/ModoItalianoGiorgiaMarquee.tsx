import React, { useEffect, useState } from 'react';
import { GIORGIA, GiorgiaMark, giorgiaLabelStyle, useElementWidth } from './giorgiaBroadcast.js';
import type { ModoItalianoNewsItem } from './modoItalianoNews.js';

export const MARQUEE_HEIGHT_PX = 96;
const LABEL = 'Noticias';
const PIXELS_PER_SECOND = 150;

export interface ModoItalianoGiorgiaMarqueeProps {
  items: readonly ModoItalianoNewsItem[];
  /** Off, the band slides out below the picture. */
  show?: boolean;
}

/** The band of headlines along the bottom edge, running without a gap from the last story to the first. */
export const ModoItalianoGiorgiaMarquee: React.FC<ModoItalianoGiorgiaMarqueeProps> = ({ items, show = true }) => {
  // New stories come in when the run starts again, never in the middle of a headline.
  const [running, setRunning] = useState(items);
  const [runRef, runWidth] = useElementWidth<HTMLDivElement>();
  const visible = show && items.length > 0;
  useEffect(() => {
    if (!running.length || !visible) setRunning(items);
  }, [items, running, visible]);

  const run = (copy: number) => (
    <div key={copy} ref={copy === 0 ? runRef : undefined} aria-hidden={copy === 0 ? undefined : true} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
      {running.map((item) => (
        <React.Fragment key={item.id}>
          {item.category && item.category.toLowerCase() !== LABEL.toLowerCase() ? (
            <span style={{ marginRight: '20px', fontSize: '34px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#ff4fa3' }}>{item.category}</span>
          ) : null}
          <span>{item.title}</span>
          <span style={{ margin: '0 46px', opacity: 0.55 }}>
            <GiorgiaMark width={60} keySafe />
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      data-giorgia-marquee={visible ? 'on' : 'off'}
      aria-hidden={visible ? undefined : true}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: `${MARQUEE_HEIGHT_PX}px`,
        overflow: 'hidden',
        background: GIORGIA.plate,
        color: '#ffffff',
        transform: visible ? 'translateY(0)' : 'translateY(100%)',
        visibility: visible ? 'visible' : 'hidden',
        transition: `transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s linear ${visible ? '0ms' : '450ms'}`
      }}
    >
      <style>{'@keyframes giorgia-marquee-run { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }'}</style>
      <div
        data-giorgia-marquee-run
        onAnimationIteration={() => setRunning(items)}
        style={{
          position: 'absolute',
          left: '330px',
          top: 0,
          height: '100%',
          display: 'flex',
          width: 'max-content',
          fontFamily: GIORGIA.display,
          fontSize: '44px',
          fontWeight: 600,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          willChange: 'transform',
          animation: runWidth ? `giorgia-marquee-run ${runWidth / PIXELS_PER_SECOND}s linear infinite` : undefined
        }}
      >
        {run(0)}
        {run(1)}
      </div>
      <div style={{ ...plateStyle, left: 0, padding: `0 34px 0 ${GIORGIA.safeX}px`, background: GIORGIA.signal }}>
        <span style={{ ...giorgiaLabelStyle, fontSize: '36px', textShadow: 'none' }}>{LABEL}</span>
      </div>
      <div style={{ ...plateStyle, right: 0, padding: `0 ${GIORGIA.safeX}px 0 34px`, background: GIORGIA.plate, boxShadow: `-30px 0 30px ${GIORGIA.plate}` }}>
        <span style={{ ...giorgiaLabelStyle, fontSize: '36px', letterSpacing: '0.06em', textTransform: 'none', textShadow: 'none' }}>modoitaliano.fm</span>
      </div>
    </div>
  );
};

const plateStyle: React.CSSProperties = { position: 'absolute', top: 0, bottom: 0, display: 'flex', alignItems: 'center' };
