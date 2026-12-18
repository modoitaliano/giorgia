import { act } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { WebrtcGuestSource } from './WebrtcGuestSource.js';
import { PROGRAM_AUDIO_OUTPUT_PORT } from './index.js';
import type { ProgramAudioOutputPort } from './audioOutputPort.js';
import { eventually, render } from '../scenes/testing/videoHelpers.js';

const { rooms, pannedTracks } = vi.hoisted(() => ({
  rooms: [] as Array<{ handlers: Record<string, (...args: any[]) => void>; connect: ReturnType<typeof vi.fn> }>,
  pannedTracks: [] as Array<MediaStreamTrack | null>,
}));

vi.mock('livekit-client', () => {
  class Room {
    handlers: Record<string, (...args: any[]) => void> = {};
    remoteParticipants = new Map();
    connect = vi.fn(() => Promise.resolve());
    disconnect = vi.fn();
    constructor() { rooms.push(this); }
    on(event: string, handler: (...args: any[]) => void) { this.handlers[event] = handler; return this; }
  }
  return {
    Room,
    ConnectionState: { Connected: 'connected', Disconnected: 'disconnected' },
    RoomEvent: { ConnectionStateChanged: 'connectionStateChanged', TrackSubscribed: 'trackSubscribed', TrackUnsubscribed: 'trackUnsubscribed', ParticipantConnected: 'participantConnected', ParticipantDisconnected: 'participantDisconnected', TrackMuted: 'trackMuted', TrackUnmuted: 'trackUnmuted' },
    Track: { Kind: { Video: 'video', Audio: 'audio' } },
  };
});

vi.mock('./pannedAudio.js', () => ({
  usePannedAudio: (track: MediaStreamTrack | null) => {
    pannedTracks.push(track);
    return false;
  },
}));

afterEach(() => { rooms.length = 0; pannedTracks.length = 0; vi.restoreAllMocks(); });
const credentials = () => Promise.resolve({ serverUrl: 'wss://rtc.example.test', token: 'token-1' });
const guest = { identity: 'guest-a', metadata: '{"slotNumber":1}', trackPublications: new Map() };

it('publishes the program audio output capability marker', () => {
  expect(PROGRAM_AUDIO_OUTPUT_PORT).toBe(1);
});

async function withTrack(audioOutput: ProgramAudioOutputPort | undefined, props: { pan?: number; channelGain?: number; suppressAudio?: boolean } = {}) {
  const track = { kind: 'audio', mediaStreamTrack: { id: 'received' }, attach: vi.fn(), detach: vi.fn() };
  const view = await render(<WebrtcGuestSource getCredentials={credentials} audioOutput={audioOutput} {...props} />);
  await eventually(() => expect(rooms[0].connect).toHaveBeenCalled());
  await act(async () => rooms[0].handlers.trackSubscribed(track, {}, guest));
  return { ...view, track, audio: () => view.container.querySelector('audio')! };
}

it('attaches to the host port, updates controls, and detaches on track loss and unmount', async () => {
  const attachment = { setGain: vi.fn(), setPan: vi.fn(), detach: vi.fn() };
  const audioOutput: ProgramAudioOutputPort = { attachTrack: vi.fn(() => attachment) };
  const view = await withTrack(audioOutput, { pan: 0.25, channelGain: 0.6 });
  expect(audioOutput.attachTrack).toHaveBeenCalledWith('stream', view.track.mediaStreamTrack, { gain: 0.6, pan: 0.25, mono: true });
  expect(view.audio().muted).toBe(true);
  expect(pannedTracks).not.toContain(view.track.mediaStreamTrack);
  await view.rerender(<WebrtcGuestSource getCredentials={credentials} audioOutput={audioOutput} pan={-0.5} channelGain={0.4} />);
  expect(attachment.setPan).toHaveBeenLastCalledWith(-0.5);
  expect(attachment.setGain).toHaveBeenLastCalledWith(0.4);
  expect(pannedTracks).not.toContain(view.track.mediaStreamTrack);
  await act(async () => rooms[0].handlers.trackUnsubscribed(view.track, {}, guest));
  expect(attachment.detach).toHaveBeenCalledTimes(1);
  await view.unmount();
  expect(attachment.detach).toHaveBeenCalledTimes(1);
});

it('does not attach while suppressed and preserves element playback when attachment is unavailable', async () => {
  const output: ProgramAudioOutputPort = { attachTrack: vi.fn(() => null) };
  const fallback = await withTrack(output, { pan: 0 });
  expect(output.attachTrack).toHaveBeenCalledTimes(1);
  expect(fallback.audio().muted).toBe(false);
  await fallback.unmount();

  const suppressedOutput: ProgramAudioOutputPort = { attachTrack: vi.fn(() => null) };
  const suppressed = await withTrack(suppressedOutput, { suppressAudio: true });
  expect(suppressedOutput.attachTrack).not.toHaveBeenCalled();
  expect(suppressed.audio().muted).toBe(true);
});

it('waits for host reattachment after suppression before starting fallback panning', async () => {
  const attachment = { setGain: vi.fn(), setPan: vi.fn(), detach: vi.fn() };
  const output: ProgramAudioOutputPort = { attachTrack: vi.fn(() => attachment) };
  const view = await withTrack(output, { pan: 0.5 });
  expect(view.audio().muted).toBe(true);
  expect(pannedTracks).not.toContain(view.track.mediaStreamTrack);

  await view.rerender(<WebrtcGuestSource getCredentials={credentials} audioOutput={output} pan={0.5} suppressAudio />);
  expect(attachment.detach).toHaveBeenCalledTimes(1);
  expect(view.audio().muted).toBe(true);

  await view.rerender(<WebrtcGuestSource getCredentials={credentials} audioOutput={output} pan={0.5} />);
  expect(output.attachTrack).toHaveBeenCalledTimes(2);
  expect(view.audio().muted).toBe(true);
  expect(pannedTracks).not.toContain(view.track.mediaStreamTrack);
  await view.unmount();
  expect(attachment.detach).toHaveBeenCalledTimes(2);
});
