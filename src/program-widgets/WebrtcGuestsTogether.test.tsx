import { act, useEffect } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GUEST_MOVE_MS, WebrtcGuestsTogether, guestCells, screenCells } from './WebrtcGuestsTogether.js';
import { render } from '../scenes/testing/videoHelpers.js';

const mounts = vi.fn();
function Guest({ slot }: { slot: number }) {
  useEffect(() => {
    mounts(slot);
  }, [slot]);
  return <span>guest {slot}</span>;
}
const view = (slots: number[]) => <WebrtcGuestsTogether slots={slots} renderGuest={(slot) => <Guest slot={slot} />} />;
const boxes = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('[data-guest-slot]')];
const box = (container: HTMLElement, slot: number) => boxes(container).find((found) => found.dataset.guestSlot === String(slot))!;

beforeEach(() => {
  vi.useFakeTimers();
  mounts.mockClear();
});
afterEach(() => {
  vi.useRealTimers();
});

const places = (count: number, featured?: number | null) => guestCells(count, featured).map(({ left, top, width, height }) => [left, top, width, height].map(Math.round));

it('gives everyone the same weight: columns up to three, then two rows', () => {
  expect(places(1)).toEqual([[0, 0, 100, 100]]);
  expect(places(2)).toEqual([[0, 0, 50, 100], [50, 0, 50, 100]]);
  expect(places(3)).toEqual([[0, 0, 33, 100], [33, 0, 33, 100], [67, 0, 33, 100]]);
  expect(places(4)).toEqual([[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]]);
  expect(places(5)).toEqual([[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 33, 50], [33, 50, 33, 50], [67, 50, 33, 50]]);
  expect(places(6)).toHaveLength(6);
});

it('gives a featured guest the left half, whichever they are, with three or five on', () => {
  expect(places(3, 0)).toEqual([[0, 0, 50, 100], [50, 0, 50, 50], [50, 50, 50, 50]]);
  expect(places(3, 1)).toEqual([[50, 0, 50, 50], [0, 0, 50, 100], [50, 50, 50, 50]]);
  expect(places(5, 4)[4]).toEqual([0, 0, 50, 100]);
  for (const count of [1, 2, 4, 6]) expect(guestCells(count, 0)).toEqual(guestCells(count));
  expect(guestCells(3, -1)).toEqual(guestCells(3));
});

it('leaves no gap in any layout', () => {
  for (let count = 1; count <= 6; count += 1) {
    for (const featured of [null, 0, count - 1]) {
      const area = guestCells(count, featured).reduce((sum, { width, height }) => sum + width * height, 0);
      expect(area).toBeCloseTo(10_000);
    }
  }
});

it('moves guests when another is featured, without remounting anyone', async () => {
  const featuring = (featured: number | null) => <WebrtcGuestsTogether slots={[1, 2, 3]} featured={featured} renderGuest={(slot) => <Guest slot={slot} />} />;
  const { container, rerender } = await render(featuring(null));
  await rerender(featuring(2));
  expect([box(container, 2).style.left, box(container, 2).style.width, box(container, 2).style.height]).toEqual(['0%', '50%', '100%']);
  await rerender(featuring(6));
  expect(parseFloat(box(container, 2).style.width)).toBeCloseTo(100 / 3);
  expect(mounts).toHaveBeenCalledTimes(3);
});

it('fills the picture with one guest and shares it between several', async () => {
  const { container, rerender } = await render(view([2]));
  expect(box(container, 2).style.width).toBe('100%');
  await rerender(view([2, 5]));
  expect([box(container, 2).style.left, box(container, 2).style.width, box(container, 5).style.left]).toEqual(['0%', '50%', '50%']);
  expect(box(container, 2).style.transition).toContain(`left ${GUEST_MOVE_MS}ms`);
});

it('keeps a guest who stays mounted when another joins or leaves', async () => {
  const { rerender } = await render(view([2]));
  await rerender(view([2, 5]));
  await rerender(view([5]));
  expect(mounts.mock.calls.map(([slot]) => slot)).toEqual([2, 5]);
});

it('fades a joining guest in and a leaving guest out, then drops them', async () => {
  const { container, rerender } = await render(view([1]));
  await rerender(view([1, 3]));
  expect(box(container, 3).style.opacity).toBe('0');
  await act(async () => {
    vi.advanceTimersByTime(40);
  });
  expect(box(container, 3).style.opacity).toBe('1');
  await rerender(view([3]));
  expect(box(container, 1).dataset.guestLeaving).toBe('true');
  expect(box(container, 1).style.opacity).toBe('0');
  await act(async () => {
    vi.advanceTimersByTime(GUEST_MOVE_MS + 40);
  });
  expect(boxes(container).map((found) => found.dataset.guestSlot)).toEqual(['3']);
});

it('keeps a routed-off guest connected but out of sight', async () => {
  const { container } = await render(<WebrtcGuestsTogether slots={[1, 2]} hidden={(slot) => slot === 2} renderGuest={(slot) => <Guest slot={slot} />} />);
  expect(box(container, 2).style.visibility).toBe('hidden');
  expect(box(container, 2).dataset.routeHidden).toBe('true');
  expect(box(container, 1).style.visibility).toBe('');
});

it('puts a shared screen large on the left with every guest in a column beside it', () => {
  for (let count = 1; count <= 6; count += 1) {
    const { screen, guests } = screenCells(count);
    expect(guests).toHaveLength(count);
    for (const { left, width, top, height } of guests) {
      expect(left).toBe(screen.width);
      expect(left + width).toBe(100);
      expect(top).toBeGreaterThanOrEqual(-0.001);
      expect(top + height).toBeLessThanOrEqual(100.001);
    }
  }
  expect(screenCells(1).guests[0]).toMatchObject({ top: 25, height: 50 });
});

it('makes room for a screen only while it is there, and never for a share it was not given', async () => {
  let live: (now: boolean) => void = () => undefined;
  const sharing = (screen: string | null) => (
    <WebrtcGuestsTogether
      slots={[1, 2, 3]}
      featured={1}
      screen={screen}
      renderScreen={(onLive) => {
        live = onLive;
        return <span>screen</span>;
      }}
      renderGuest={(slot) => <Guest slot={slot} />}
    />
  );
  const { container, rerender } = await render(sharing('TR_a'));
  const state = () => container.querySelector<HTMLElement>('[data-guest-screen]')?.dataset.guestScreen;
  expect([state(), box(container, 1).style.width]).toEqual(['waiting', '50%']);
  await act(async () => live(true));
  expect([state(), box(container, 1).style.left, box(container, 1).style.width]).toEqual(['live', '76%', '24%']);
  await act(async () => live(false));
  expect([state(), box(container, 1).style.width]).toEqual(['waiting', '50%']);
  await act(async () => live(true));
  await rerender(sharing('TR_b'));
  expect([state(), box(container, 1).style.width]).toEqual(['waiting', '50%']);
  await rerender(sharing(null));
  expect(state()).toBeUndefined();
  expect(mounts).toHaveBeenCalledTimes(3);
});
