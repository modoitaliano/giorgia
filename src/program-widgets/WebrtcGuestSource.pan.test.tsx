import { act } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WebrtcGuestSource } from './WebrtcGuestSource.js';
import { eventually, render } from '../scenes/testing/videoHelpers.js';

const rooms = vi.hoisted(() => [] as Array<{ handlers: Record<string, (...args: unknown[]) => void>; connect: unknown }>);

vi.mock('livekit-client', () => {
  class Room {
    handlers: Record<string, (...args: unknown[]) => void> = {};
    remoteParticipants = new Map<string, unknown>();
    connect = vi.fn(() => Promise.resolve());
    disconnect = vi.fn();
    constructor() {
      rooms.push(this);
    }
    on(event: string, handler: (...args: unknown[]) => void) {
      this.handlers[event] = handler;
      return this;
    }
  }
  return {
    Room,
    ConnectionState: { Connected: 'connected', Disconnected: 'disconnected' },
    RoomEvent: {
      ConnectionStateChanged: 'connectionStateChanged',
      TrackSubscribed: 'trackSubscribed',
      TrackUnsubscribed: 'trackUnsubscribed',
      ParticipantConnected: 'participantConnected',
      ParticipantDisconnected: 'participantDisconnected',
      TrackMuted: 'trackMuted',
      TrackUnmuted: 'trackUnmuted',
    },
    Track: { Kind: { Video: 'video', Audio: 'audio' } },
  };
});

class FakeContext {
  static all: FakeContext[] = [];
  static startsAs = 'running';
  state = FakeContext.startsAs;
  destination = {};
  panner = { pan: { value: 0 }, channelCount: 2, channelCountMode: 'clamped-max', connect: <T,>(next: T) => next };
  level = { gain: { value: 1 }, connect: <T,>(next: T) => next };
  heard: unknown[] = [];
  closed = false;
  private listeners: Array<() => void> = [];
  constructor() {
    FakeContext.all.push(this);
  }
  createMediaStreamSource(stream: { tracks: unknown[] }) {
    this.heard.push(...stream.tracks);
    return { connect: <T,>(next: T) => next };
  }
  createStereoPanner() {
    return this.panner;
  }
  createGain() {
    return this.level;
  }
  addEventListener(_type: string, listener: () => void) {
    this.listeners.push(listener);
  }
  removeEventListener() {}
  resume() {
    return Promise.reject(new Error('NotAllowedError'));
  }
  allow() {
    this.state = 'running';
    this.listeners.forEach((listener) => listener());
  }
  close() {
    this.closed = true;
    return Promise.resolve();
  }
}

beforeEach(() => {
  FakeContext.all = [];
  FakeContext.startsAs = 'running';
  vi.stubGlobal('AudioContext', FakeContext);
  vi.stubGlobal(
    'MediaStream',
    class {
      constructor(public tracks: unknown[]) {}
    },
  );
});

afterEach(() => {
  rooms.length = 0;
  vi.unstubAllGlobals();
});

const credentials = () => Promise.resolve({ serverUrl: 'wss://rtc.example.test', token: 'token-1' });
const mediaStreamTrack = { id: 'guest-audio' };
const audioTrack = { kind: 'audio', mediaStreamTrack, attach: vi.fn(), detach: vi.fn() };
const guest = { identity: 'guest-a', metadata: JSON.stringify({ slotNumber: 1 }), trackPublications: new Map() };

async function withGuestAudio(props: Partial<Parameters<typeof WebrtcGuestSource>[0]>) {
  const view = await render(<WebrtcGuestSource getCredentials={credentials} {...props} />);
  await eventually(() => expect(rooms[0].connect).toHaveBeenCalled());
  await act(async () => rooms[0].handlers.trackSubscribed(audioTrack, {}, guest));
  const element = () => view.container.querySelector('audio') as HTMLAudioElement;
  return { ...view, element };
}

it('leaves centred audio to the element and builds nothing', async () => {
  const { element } = await withGuestAudio({});
  expect(FakeContext.all).toHaveLength(0);
  expect(element().muted).toBe(false);
});

it.each([[1.5], [Number.NaN], ['0.5']])('treats %s as no pan', async (pan) => {
  const { element } = await withGuestAudio({ pan });
  expect(FakeContext.all).toHaveLength(0);
  expect(element().muted).toBe(false);
});

it('plays a panned guest through Web Audio at its position and level, with the element muted', async () => {
  const { element } = await withGuestAudio({ pan: -1, channelGain: 0.5 });
  const [context] = FakeContext.all;
  expect(context.heard).toEqual([mediaStreamTrack]);
  expect(context.panner.pan.value).toBe(-1);
  expect(context.level.gain.value).toBe(0.5);
  expect(element().muted).toBe(true);
  expect(context.panner).toMatchObject({ channelCount: 1, channelCountMode: 'explicit' });
});

it('keeps the stereo image of a source named by identity', async () => {
  const view = await render(<WebrtcGuestSource getCredentials={credentials} participantIdentity='guest-a' pan={0.5} />);
  await eventually(() => expect(rooms[0].connect).toHaveBeenCalled());
  await act(async () => rooms[0].handlers.trackSubscribed(audioTrack, {}, guest));
  expect(FakeContext.all[0].panner).toMatchObject({ channelCount: 2, channelCountMode: 'clamped-max' });
  await view.unmount();
});

it('moves the position without rebuilding, and gives the audio back to the element at centre', async () => {
  const { rerender, element } = await withGuestAudio({ pan: 0.4 });
  await rerender(<WebrtcGuestSource getCredentials={credentials} pan={0.8} channelGain={0} />);
  expect(FakeContext.all).toHaveLength(1);
  expect(FakeContext.all[0].panner.pan.value).toBe(0.8);
  expect(FakeContext.all[0].level.gain.value).toBe(0);
  await rerender(<WebrtcGuestSource getCredentials={credentials} pan={0} />);
  expect(FakeContext.all[0].closed).toBe(true);
  expect(element().muted).toBe(false);
});

it('keeps the element playing until the browser lets Web Audio run', async () => {
  FakeContext.startsAs = 'suspended';
  const { element } = await withGuestAudio({ pan: 1 });
  expect(element().muted).toBe(false);
  await act(async () => FakeContext.all[0].allow());
  expect(element().muted).toBe(true);
});

it('keeps the element playing where there is no Web Audio', async () => {
  vi.stubGlobal('AudioContext', undefined);
  const { element } = await withGuestAudio({ pan: 1 });
  expect(element().muted).toBe(false);
});

it('closes the audio graph when the guest audio goes, and plays nothing while audio is suppressed', async () => {
  await withGuestAudio({ pan: 1 });
  await act(async () => rooms[0].handlers.trackUnsubscribed(audioTrack, {}, guest));
  expect(FakeContext.all[0].closed).toBe(true);

  FakeContext.all = [];
  rooms.length = 0;
  const { element } = await withGuestAudio({ pan: 1, suppressAudio: true });
  expect(FakeContext.all).toHaveLength(0);
  expect(element().muted).toBe(true);
});

it('attaches nothing for a track that is neither picture nor sound', async () => {
  await withGuestAudio({ pan: 1 });
  const other = { kind: 'data', attach: vi.fn(), detach: vi.fn() };
  await act(async () => rooms[0].handlers.trackSubscribed(other, {}, guest));
  expect(other.attach).not.toHaveBeenCalled();
});

it('leaves the picture alone when only the sound is unmuted, and survives a context that will not close', async () => {
  vi.spyOn(FakeContext.prototype, 'close').mockImplementation(() => Promise.reject(new Error('closed')));
  const { element, unmount } = await withGuestAudio({ pan: 1 });
  await act(async () => rooms[0].handlers.trackUnmuted({ kind: 'audio' }, guest));
  expect(element().muted).toBe(true);
  await unmount();
  vi.restoreAllMocks();
});
