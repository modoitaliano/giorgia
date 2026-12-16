import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ModoItalianoGiorgiaPodcastPlayer } from './ModoItalianoGiorgiaPodcastPlayer.js';
import { EMPTY_AUDIO_BUS_SNAPSHOT, type ProgramAudioBusSnapshot, type ProgramAudioBusSource } from './audioBus.js';

let frames: FrameRequestCallback[] = [];
const ctx = { clearRect: vi.fn(), fillRect: vi.fn(), fillStyle: '', globalAlpha: 1 };

beforeEach(() => {
  frames = [];
  ctx.fillRect.mockClear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function fakeBus(signal?: { rms: number; peak: number }) {
  let listener: ((s: ProgramAudioBusSnapshot) => void) | null = null;
  const bus: ProgramAudioBusSource & { push(s: Partial<ProgramAudioBusSnapshot>): void } = {
    getSnapshot: vi.fn(() => ({ ...EMPTY_AUDIO_BUS_SNAPSHOT, currentTimeMs: 5000, durationMs: 60000 })),
    subscribe: vi.fn((_id: string, l: (s: ProgramAudioBusSnapshot) => void) => { listener = l; return () => { listener = null; }; }),
    push: (s) => listener?.({ ...EMPTY_AUDIO_BUS_SNAPSHOT, ...s }),
    ...(signal ? { getSignal: vi.fn(() => signal) } : {}),
  };
  return bus;
}

it('meter hides the progress bar and times and keeps the spectrum', () => {
  const { container } = render(<ModoItalianoGiorgiaPodcastPlayer audioUrl='/a.mp3' progress='meter' />);
  expect(screen.queryByRole('slider', { name: 'Episode progress' })).toBeNull();
  expect(container.textContent).not.toContain('0:00');
  expect(container.querySelector('canvas')).not.toBeNull();
});

it('shows the program bus with no audio of its own: times from the bus, no seeking', () => {
  const bus = fakeBus();
  const { container } = render(<ModoItalianoGiorgiaPodcastPlayer programId='modoitaliano.tv' audioBus={bus} />);
  expect(container.querySelector('audio')!.getAttribute('src')).toBeNull();
  expect(bus.subscribe).toHaveBeenCalledWith('modoitaliano.tv', expect.any(Function));
  expect(container.textContent).toContain('0:05');
  expect(container.textContent).toContain('1:00');
  expect(screen.getByRole('slider', { name: 'Episode progress' })).toBeDisabled();
  act(() => bus.push({ currentTimeMs: 61000, durationMs: null }));
  expect(container.textContent).toContain('1:01');
});

it('a file of its own wins over the bus', () => {
  const bus = fakeBus();
  const { container } = render(<ModoItalianoGiorgiaPodcastPlayer audioUrl='/own.mp3' programId='p' audioBus={bus} />);
  expect(container.querySelector('audio')!.getAttribute('src')).toBe('/own.mp3');
  expect(bus.subscribe).not.toHaveBeenCalled();
});

it('draws the bus level from the centre out to the peak, and a flat line in silence', () => {
  const signal = { rms: 0.2, peak: 0.5 };
  const bus = fakeBus(signal);
  render(<ModoItalianoGiorgiaPodcastPlayer programId='p' audioBus={bus} progress='meter' />);
  // 20 of 40 steps lit, each drawn on both sides of the centre.
  expect(ctx.fillRect).toHaveBeenCalledTimes(40);
  ctx.fillRect.mockClear();
  signal.peak = 0;
  act(() => frames.at(-1)!(0));
  expect(ctx.fillRect).toHaveBeenCalledTimes(1);
});

it('a bus with no level draws the flat line', () => {
  render(<ModoItalianoGiorgiaPodcastPlayer programId='p' audioBus={fakeBus()} />);
  expect(ctx.fillRect).toHaveBeenCalledTimes(1);
});
