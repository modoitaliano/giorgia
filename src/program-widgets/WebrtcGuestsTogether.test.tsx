import { act, useEffect } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { GUEST_MOVE_MS, WebrtcGuestsTogether, guestCells } from './WebrtcGuestsTogether.js';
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

it('places each guest, centring a last row that is not full', () => {
  expect(guestCells(1)).toEqual([{ left: 0, top: 0, width: 100, height: 100 }]);
  expect(guestCells(2).map((cell) => [cell.left, cell.width, cell.height])).toEqual([
    [0, 50, 100],
    [50, 50, 100],
  ]);
  expect(guestCells(3)[2]).toEqual({ left: 25, top: 50, width: 50, height: 50 });
  expect(guestCells(4)[3]).toEqual({ left: 50, top: 50, width: 50, height: 50 });
  expect(guestCells(5)[4].left).toBeCloseTo(50);
  expect(guestCells(6)).toHaveLength(6);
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
