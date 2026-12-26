import React, { useEffect, useState } from 'react';
import { MODOITALIANO_ACCOUNTS, ModoItalianoAccountIcon } from '../broadway/ModoItalianoGiorgiaSocials.js';
import { GIORGIA, giorgiaLabelStyle } from './giorgiaBroadcast.js';

const ACCOUNT_MS = 7000;
const MORPH_MS = 1400;
const ICON_PX = 36;
/** Every account is this word, some with an @ before it and some with .fm after it. */
const WORD = 'modoitaliano';

type Point = readonly [number, number];

/**
 * A shape as 24 points, one every 15 degrees around the centre of its box. Every shape has the same number of points in
 * the same order, which is what lets CSS turn one into another; 15 degrees also lands on every corner.
 */
function outline(corners: readonly Point[] | null): string {
  const points = Array.from({ length: 24 }, (_, step) => {
    const angle = (step * Math.PI) / 12;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    let reach = 50;
    if (corners) {
      reach = Infinity;
      corners.forEach(([ax, ay], index) => {
        const [bx, by] = corners[(index + 1) % corners.length];
        const [ex, ey] = [bx - ax, by - ay];
        const cross = dx * ey - dy * ex;
        if (Math.abs(cross) < 1e-9) return;
        const distance = ((ax - 50) * ey - (ay - 50) * ex) / cross;
        const along = ((ax - 50) * dy - (ay - 50) * dx) / cross;
        if (distance > 0 && along > -1e-6 && along < 1 + 1e-6) reach = Math.min(reach, distance);
      });
    }
    return `${(50 + dx * reach).toFixed(2)}% ${(50 + dy * reach).toFixed(2)}%`;
  });
  return `polygon(${points.join(', ')})`;
}

// The ModoItaliano mark: circle, square, triangle.
const CIRCLE = outline(null);
const SQUARE = outline([[0, 0], [100, 0], [100, 100], [0, 100]]);
const TRIANGLE = outline([[50, 0], [100, 100], [0, 100]]);

const KEYFRAMES = `
@keyframes giorgia-account-out { to { opacity: 0; transform: scale(0.3) rotate(-90deg); } }
@keyframes giorgia-account-in { from { opacity: 0; transform: scale(0.3) rotate(90deg); } 70% { opacity: 1; transform: scale(1.14); } to { opacity: 1; transform: none; } }
@keyframes giorgia-account-shape {
  0% { clip-path: ${CIRCLE}; transform: scale(0); }
  16%, 28% { clip-path: ${CIRCLE}; transform: scale(1); }
  42%, 52% { clip-path: ${SQUARE}; transform: scale(0.94) rotate(90deg); }
  66%, 78% { clip-path: ${TRIANGLE}; transform: scale(1) rotate(360deg); }
  100% { clip-path: ${TRIANGLE}; transform: scale(0) rotate(360deg); }
}
@keyframes giorgia-account-letter { 40% { transform: translateY(-9px); color: #ff4fa3; } }
`;

/**
 * An end of the name that folds away to nothing and back, moving the rest along with it. It is never cut: it leaves
 * whole before its place closes, and comes back once the place is open.
 */
const Fold: React.FC<{ open: boolean; children: string }> = ({ open, children }) => (
  <span
    style={{
      display: 'inline-grid',
      gridTemplateColumns: open ? '1fr' : '0fr',
      transition: `grid-template-columns 450ms cubic-bezier(0.3, 0, 0.1, 1) ${open ? 300 : 500}ms`
    }}
  >
    <span
      style={{
        minWidth: 0,
        opacity: open ? 1 : 0,
        transform: open ? 'none' : 'translateY(80%) rotate(20deg)',
        transition: open ? 'opacity 200ms ease 650ms, transform 450ms cubic-bezier(0.3, 1.6, 0.5, 1) 650ms' : 'opacity 220ms ease 280ms, transform 300ms ease-in 280ms'
      }}
    >
      {children}
    </span>
  </span>
);

/**
 * The site and the social accounts, one at a time. One becomes the next: the icon turns into the shapes of the mark and
 * out of them into the next icon, a wave runs along the word, and only what differs in the name folds in or out.
 */
export const ModoItalianoAccounts: React.FC = () => {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTurn((current) => current + 1), ACCOUNT_MS);
    return () => window.clearInterval(timer);
  }, []);
  const account = MODOITALIANO_ACCOUNTS[turn % MODOITALIANO_ACCOUNTS.length];
  const previous = turn ? MODOITALIANO_ACCOUNTS[(turn - 1) % MODOITALIANO_ACCOUNTS.length] : null;
  const layer: React.CSSProperties = { position: 'absolute', inset: 0 };

  return (
    <div
      data-giorgia-marquee-account={account.network}
      aria-label={account.name}
      style={{ ...giorgiaLabelStyle, display: 'flex', alignItems: 'center', fontSize: '36px', letterSpacing: '0.06em', textTransform: 'none', textShadow: 'none', whiteSpace: 'nowrap' }}
    >
      <style>{KEYFRAMES}</style>
      <span key={`icon-${turn}`} style={{ position: 'relative', flexShrink: 0, width: `${ICON_PX}px`, height: `${ICON_PX}px`, marginRight: '16px' }}>
        {previous ? (
          <>
            <span style={{ ...layer, animation: 'giorgia-account-out 260ms ease-in both' }}>
              <ModoItalianoAccountIcon network={previous.network} size={ICON_PX} />
            </span>
            <span style={{ ...layer, background: GIORGIA.signal, animation: `giorgia-account-shape ${MORPH_MS}ms ease-in-out both` }} />
          </>
        ) : null}
        <span style={{ ...layer, animation: previous ? `giorgia-account-in 420ms ease-out ${MORPH_MS - 260}ms both` : undefined }}>
          <ModoItalianoAccountIcon network={account.network} size={ICON_PX} />
        </span>
      </span>
      <span aria-hidden style={{ display: 'flex', alignItems: 'center' }}>
        <Fold open={account.name.startsWith('@')}>@</Fold>
        <span key={`word-${turn}`}>
          {[...WORD].map((letter, index) => (
            <span key={index} style={{ display: 'inline-block', animation: previous ? `giorgia-account-letter 420ms ease-in-out ${300 + index * 60}ms` : undefined }}>
              {letter}
            </span>
          ))}
        </span>
        <Fold open={account.name.endsWith('.fm')}>.fm</Fold>
      </span>
    </div>
  );
};
