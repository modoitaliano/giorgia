import { act } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LogoWidget } from './LogoWidget.js';
import { render } from '../scenes/testing/videoHelpers.js';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const widget = (container: HTMLElement) => container.querySelector('.giorgia-logo-widget') as HTMLElement;

it('shows the given logo image instead of the bug', async () => {
  const { container } = await render(<LogoWidget logoUrl='https://cdn.example.test/logo.png' position='top-right' />);
  expect(container.querySelector('.giorgia-logo-image')!.getAttribute('src')).toBe('https://cdn.example.test/logo.png');
  expect(container.querySelector('.giorgia-logo-svg')).toBeNull();
  expect(widget(container).classList.contains('giorgia-top-right')).toBe(true);
});

it('starts as the white bug, bottom-right, with the gradient off', async () => {
  const { container } = await render(<LogoWidget />);
  expect(widget(container).classList.contains('giorgia-bottom-right')).toBe(true);
  expect(widget(container).classList.contains('giorgia-variant-white')).toBe(true);
  expect(widget(container).classList.contains('giorgia-gradient-active')).toBe(false);
  // The retired ModoRadio bug marks are not drawn (giorgia#48): the plate stays empty without a logo.
  expect(container.querySelectorAll('img')).toHaveLength(0);
});

it('cycles gradient, then black, on the ten-second beat', async () => {
  const { container } = await render(<LogoWidget />);
  await act(async () => vi.advanceTimersByTime(10000));
  expect(widget(container).classList.contains('giorgia-gradient-active')).toBe(true);

  await act(async () => vi.advanceTimersByTime(10000));
  await act(async () => vi.advanceTimersByTime(100));
  expect(widget(container).classList.contains('giorgia-variant-black')).toBe(true);
  expect(widget(container).classList.contains('giorgia-gradient-active')).toBe(false);
});

it('grows to the big bug after the black phase, then turns red', async () => {
  // Each phase takes two beats: the gradient comes on, then the bug moves on.
  const { container } = await render(<LogoWidget />);
  const beat = () => act(async () => vi.advanceTimersByTime(10000));
  await beat(); // gradient on
  await beat(); // black, small
  await act(async () => vi.advanceTimersByTime(100));
  await beat(); // gradient on
  await beat(); // grows
  expect(widget(container).classList.contains('giorgia-resizing')).toBe(true);
  await act(async () => vi.advanceTimersByTime(800));
  expect(widget(container).classList.contains('giorgia-big-mode')).toBe(true);
  expect(widget(container).classList.contains('giorgia-resizing')).toBe(false);

  await beat(); // gradient on
  await beat(); // shrinks back to red, small
  expect(widget(container).classList.contains('giorgia-big-mode')).toBe(false);
  await act(async () => vi.advanceTimersByTime(800));
  expect(widget(container).classList.contains('giorgia-variant-red')).toBe(true);
});

it('stops the cycle when unmounted', async () => {
  const { container, unmount } = await render(<LogoWidget />);
  await unmount();
  expect(container.querySelector('.giorgia-logo-widget')).toBeNull();
  await act(async () => vi.advanceTimersByTime(30000));
});

it('completes the whole cycle back to white, and drops the gradient after it', async () => {
  const { container } = await render(<LogoWidget />);
  const beat = () => act(async () => vi.advanceTimersByTime(10000));
  // gradient, black, gradient, big, gradient, red, gradient, then white
  for (let i = 0; i < 7; i++) await beat();
  await beat();
  expect(widget(container).classList.contains('giorgia-variant-white')).toBe(true);
  expect(widget(container).classList.contains('giorgia-gradient-active')).toBe(true);
  await act(async () => vi.advanceTimersByTime(100));
  expect(widget(container).classList.contains('giorgia-gradient-active')).toBe(false);
});
