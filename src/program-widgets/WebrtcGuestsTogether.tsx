import { useEffect, useRef, useState, type ReactNode } from 'react';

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

/** How the picture is shared: one fills it, two stand side by side, three or four make a 2 x 2, five or six a 3 x 2. */
export function guestGrid(count: number): { columns: number; rows: number } {
  if (count <= 1) return { columns: 1, rows: 1 };
  if (count === 2) return { columns: 2, rows: 1 };
  if (count <= 4) return { columns: 2, rows: 2 };
  return { columns: 3, rows: 2 };
}

/**
 * Where each of `count` guests sits, in order, as percentages of the component. A last row that is not full is
 * centred (the third of three, the fifth of five). Positions are absolute so that a change of count can be
 * animated: a grid track cannot.
 */
export function guestCells(count: number): GuestCell[] {
  const { columns, rows } = guestGrid(count);
  const width = 100 / columns;
  const height = 100 / rows;
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    const inRow = row === rows - 1 ? count - row * columns : columns;
    const offset = ((columns - inRow) * width) / 2;
    return { left: offset + (index % columns) * width, top: row * height, width, height };
  });
}

export interface WebrtcGuestsTogetherProps {
  /** The guest slots on the picture, in the order they share it. */
  slots: number[];
  /** The picture of one slot: the host passes a WebrtcGuestSource with its credentials and audio. */
  renderGuest: (slot: number) => ReactNode;
  /** A guest kept connected but not shown (their Program picture is routed off). */
  hidden?: (slot: number) => boolean;
}

/**
 * The guests a scene shows together, and every change of who is on: a guest who stays glides to their new place,
 * one who joins fades in where they belong, one who leaves fades out while the others close up. Each guest is
 * keyed by slot, so those who stay keep their connection: nothing reconnects when the count changes.
 */
export function WebrtcGuestsTogether({ slots, renderGuest, hidden }: WebrtcGuestsTogetherProps) {
  const cells = guestCells(slots.length);
  const key = slots.join(',');
  // Guests who just left stay mounted, fading, for one move. They are found while rendering, not after it, so a
  // guest who leaves is never unmounted and mounted again: their picture fades, it does not go black first.
  const [shown, setShown] = useState({ key, slots, cells });
  const [leaving, setLeaving] = useState<Array<{ slot: number; cell: GuestCell }>>([]);
  if (shown.key !== key) {
    const gone = shown.slots.map((slot, index) => ({ slot, cell: shown.cells[index] })).filter(({ slot }) => !slots.includes(slot));
    setShown({ key, slots, cells });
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
        padding: shared ? '0.12vw' : 0,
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
    <div data-guest-count={slots.length} style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: shared ? '#000' : undefined }}>
      {/* One keyed list: a guest who starts to leave moves within it and is not remounted, so they fade with their picture. */}
      {[...fading.map(({ slot, cell }) => box(slot, cell, false, true)), ...slots.map((slot, index) => box(slot, cells[index], entered.has(slot), false))]}
    </div>
  );
}
