import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/** A scene shows up to this many guests together. */
export const GUESTS_TOGETHER_MAX = 6;
/** How long a guest takes to glide to a new place, fade in, or fade out. */
export const GUEST_MOVE_MS = 450;
const EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

export interface GuestCell {
  /** Percent of the component: where this guest's picture sits. */
  left: number;
  top: number;
  width: number;
  height: number;
}

const cell = (left: number, top: number, width: number, height: number): GuestCell => ({ left, top, width, height });
const row = (count: number, top: number, height: number): GuestCell[] =>
  Array.from({ length: count }, (_, index) => cell((index * 100) / count, top, 100 / count, height));

/** How an equal picture is shared: up to three side by side, then two rows. `columns` is the fullest row, the last one. */
export function guestGrid(count: number): { columns: number; rows: number } {
  if (count <= 3) return { columns: Math.max(1, count), rows: 1 };
  return { columns: Math.ceil(count / 2), rows: 2 };
}

/** Everyone the same weight. An odd count never leaves a gap: three are columns, five are two over three. */
function equalCells(count: number): GuestCell[] {
  const { columns, rows } = guestGrid(count);
  if (rows === 1) return row(count, 0, 100);
  return [...row(count - columns, 0, 50), ...row(columns, 50, 50)];
}

/**
 * Where each of `count` guests sits, in order, as percentages of the component; together they always fill it. With
 * three or five on, `featured` (an index) gives that guest the left half at full height and stacks the others beside
 * them; with any other count there is no featured layout and everyone is the same size. Positions are absolute so
 * that a change of count can be animated: a grid track cannot.
 */
export function guestCells(count: number, featured: number | null = null): GuestCell[] {
  if (featured === null || featured < 0 || featured >= count || (count !== 3 && count !== 5)) return equalCells(count);
  const others = count === 3 ? [cell(50, 0, 50, 50), cell(50, 50, 50, 50)] : [cell(50, 0, 25, 50), cell(75, 0, 25, 50), cell(50, 50, 25, 50), cell(75, 50, 25, 50)];
  others.splice(featured, 0, cell(0, 0, 50, 100));
  return others;
}

/** How much of the width a shared screen takes; the guests are a column in the rest. */
const SCREEN_WIDTH = 76;

/**
 * Where things sit while a guest's screen is shown: the screen large on the left, never cropped, and every guest the
 * same size in a column on the right, centred when they do not fill it. What is left over is the brand's background.
 */
export function screenCells(count: number): { screen: GuestCell; guests: GuestCell[] } {
  const height = Math.min(50, 100 / Math.max(1, count));
  const top = (100 - height * count) / 2;
  return {
    screen: cell(0, 0, SCREEN_WIDTH, 100),
    guests: Array.from({ length: count }, (_, index) => cell(SCREEN_WIDTH, top + index * height, 100 - SCREEN_WIDTH, height)),
  };
}

/** Behind a shared screen: ModoItaliano's navy, never black. */
const SCREEN_BACKGROUND = 'radial-gradient(120% 120% at 20% 10%, #24357f 0%, #131f57 45%, #070d2b 100%)';

export interface WebrtcGuestsTogetherProps {
  /** The guest slots on the picture, in the order they share it. */
  slots: number[];
  /** The slot of the guest given the large place when three or five are on; none, or a slot not on, is all equal. */
  featured?: number | null;
  /** The picture of one slot: the host passes a WebrtcGuestSource with its credentials and audio. */
  renderGuest: (slot: number) => ReactNode;
  /** The guest's screen share to show beside them, by a key that changes with every share; none is guests alone. */
  screen?: string | null;
  /**
   * The picture of that screen: a WebrtcGuestSource with `screenTrack` and the `onLive` given here. The layout makes
   * room for it only while it is live, so a share that has not arrived, or has ended, leaves the guests as they were.
   */
  renderScreen?: (onLive: (live: boolean) => void) => ReactNode;
  /** A guest kept connected but not shown (their Program picture is routed off). */
  hidden?: (slot: number) => boolean;
}

/**
 * The guests a scene shows together, and every change of who is on: a guest who stays glides to their new place,
 * one who joins fades in where they belong, one who leaves fades out while the others close up. Each guest is
 * keyed by slot, so those who stay keep their connection: nothing reconnects when the count changes.
 */
export function WebrtcGuestsTogether({ slots, featured = null, screen = null, renderScreen, renderGuest, hidden }: WebrtcGuestsTogetherProps) {
  const [live, setLive] = useState<string | null>(null);
  const onLive = useCallback((now: boolean) => setLive((current) => (now ? screen : current === screen ? null : current)), [screen]);
  const screenOn = screen !== null && renderScreen !== undefined && live === screen;
  const cells = screenOn ? screenCells(slots.length).guests : guestCells(slots.length, featured === null ? null : slots.indexOf(featured));
  const key = slots.join(',');
  const layout = `${key}|${featured}|${screenOn}`;
  // Guests who just left stay mounted, fading, for one move. They are found while rendering, not after it, so a
  // guest who leaves is never unmounted and mounted again: their picture fades, it does not go black first.
  const [shown, setShown] = useState({ layout, slots, cells });
  const [leaving, setLeaving] = useState<Array<{ slot: number; cell: GuestCell }>>([]);
  if (shown.layout !== layout) {
    const gone = shown.slots.map((slot, index) => ({ slot, cell: shown.cells[index] })).filter(({ slot }) => !slots.includes(slot));
    setShown({ layout, slots, cells });
    setLeaving((current) => [...current.filter(({ slot }) => !slots.includes(slot) && !gone.some((guest) => guest.slot === slot)), ...gone]);
  }
  // A guest who joins starts transparent and is faded in on the next frame.
  const [entered, setEntered] = useState<ReadonlySet<number>>(() => new Set(slots));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const now = key ? key.split(',').map(Number) : [];
    const frame = requestAnimationFrame(() => setEntered(new Set(now)));
    return () => cancelAnimationFrame(frame);
  }, [key]);

  useEffect(() => {
    if (!leaving.length) return;
    timer.current = setTimeout(() => setLeaving([]), GUEST_MOVE_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [leaving]);

  const transition = ['left', 'top', 'width', 'height', 'opacity', 'transform'].map((property) => `${property} ${GUEST_MOVE_MS}ms ${EASE}`).join(', ');
  const fading = leaving.filter(({ slot }) => !slots.includes(slot));
  const shared = slots.length + fading.length > 1;
  const box = (slot: number, cell: GuestCell, visible: boolean, isLeaving: boolean) => (
    <div
      key={slot}
      data-guest-slot={slot}
      data-guest-leaving={isLeaving ? 'true' : undefined}
      data-route-hidden={hidden?.(slot) ? 'true' : undefined}
      style={{
        position: 'absolute',
        left: `${cell.left}%`,
        top: `${cell.top}%`,
        width: `${cell.width}%`,
        height: `${cell.height}%`,
        // A thin black line between guests, none around a guest alone.
        padding: screenOn ? '0.3vw' : shared ? '0.12vw' : 0,
        boxSizing: 'border-box',
        overflow: 'hidden',
        opacity: visible ? 1 : 0,
        transform: visible ? 'scale(1)' : 'scale(0.94)',
        transition,
        zIndex: isLeaving ? 0 : 1,
        visibility: hidden?.(slot) ? 'hidden' : undefined,
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>{renderGuest(slot)}</div>
    </div>
  );

  return (
    <div data-guest-count={slots.length} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: screenOn ? SCREEN_BACKGROUND : shared ? '#000' : undefined }}>
      {screen !== null && renderScreen ? (
        <div
          key={`screen-${screen}`}
          data-guest-screen={screenOn ? 'live' : 'waiting'}
          style={{ position: 'absolute', left: 0, top: 0, width: `${SCREEN_WIDTH}%`, height: '100%', padding: '1vw', boxSizing: 'border-box', opacity: screenOn ? 1 : 0, transition: `opacity ${GUEST_MOVE_MS}ms ${EASE}` }}
        >
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>{renderScreen(onLive)}</div>
        </div>
      ) : null}
      {/* One keyed list: a guest who starts to leave moves within it and is not remounted, so they fade with their picture. */}
      {[...fading.map(({ slot, cell }) => box(slot, cell, false, true)), ...slots.map((slot, index) => box(slot, cells[index], entered.has(slot), false))]}
    </div>
  );
}
