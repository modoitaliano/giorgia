import { ConnectionState, Room, RoomEvent, Track, type RemoteParticipant, type RemoteTrack, type RemoteTrackPublication } from 'livekit-client';
import { useEffect, useRef, useState } from 'react';
import { useHeldFrame } from '../scenes/heldFrame.js';
import type { ProgramAudioAttachment, ProgramAudioOutputPort } from './audioOutputPort.js';
import { usePannedAudio } from './pannedAudio.js';

export interface WebrtcCredentials {
  serverUrl: string;
  token: string;
}

export interface WebrtcGuestSourceProps {
  /**
   * Returns the room to join. The host owns authorization: it fetches the token and decides where
   * the credentials come from. A rejected promise shows the source as disconnected. Pass a stable
   * reference (for example from useCallback): a new function reconnects the room.
   */
  getCredentials: () => Promise<WebrtcCredentials>;
  /** The guest slot to show, 1 to 6. Other values fall back to slot 1. */
  slotNumber?: unknown;
  /** Shows the participant with exactly this identity (an external source) instead of a guest slot. */
  participantIdentity?: string;
  objectFit?: unknown;
  /** Channel gain from 0 to 1. Zero mutes the audio. */
  channelGain?: unknown;
  /**
   * Stereo position of the audio, from -1 (left) to 1 (right). Zero, the default, or anything outside that range
   * leaves the audio as it is. A guest slot is placed as one voice; a source named by `participantIdentity` keeps
   * its stereo image.
   */
  pan?: unknown;
  showStatus?: unknown;
  suppressAudio?: boolean;
  /** Optional host-owned output bus for the received guest audio. */
  audioOutput?: ProgramAudioOutputPort;
}

/**
 * Shows the guest in one slot of a WebRTC room, with its audio and a connection status card.
 * Participants are matched by an identity prefix of `guest-` and a `slotNumber` in their metadata, or by
 * `participantIdentity` when it is given.
 * When the guest's video is lost (gone, muted or the room is lost) the last frame stays on screen,
 * with no status card over it, until live video returns; audio is left as it is.
 */
export function WebrtcGuestSource({
  getCredentials,
  slotNumber,
  objectFit = 'cover',
  channelGain = 1,
  pan = 0,
  showStatus = true,
  suppressAudio = false,
  audioOutput,
  participantIdentity,
}: WebrtcGuestSourceProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [connectionState, setConnectionState] = useState(ConnectionState.Disconnected);
  const [hasGuest, setHasGuest] = useState(false);
  const [audioTrack, setAudioTrack] = useState<MediaStreamTrack | null>(null);
  const attachmentRef = useRef<ProgramAudioAttachment | null>(null);
  const [attached, setAttached] = useState(false);
  const [attachmentAttempt, setAttachmentAttempt] = useState<{ track: MediaStreamTrack; output: ProgramAudioOutputPort } | null>(null);
  const { canvasRef, held, hold, release, forget } = useHeldFrame(videoRef);
  const normalizedSlot = typeof slotNumber === 'number' && slotNumber >= 1 && slotNumber <= 6 ? slotNumber : 1;
  const gain = typeof channelGain === 'number' && Number.isFinite(channelGain) ? Math.max(0, Math.min(1, channelGain)) : 1;

  const position = typeof pan === 'number' && pan >= -1 && pan <= 1 ? pan : 0;
  // Do not start fallback Web Audio before the host has had a chance to accept this track.
  const attachmentPending = Boolean(
    audioOutput && audioTrack && !suppressAudio &&
    (attachmentAttempt?.track !== audioTrack || attachmentAttempt.output !== audioOutput),
  );
  // A guest is one voice; a source shown by identity may carry stereo, which is kept.
  const panned = usePannedAudio(suppressAudio || attached || attachmentPending ? null : audioTrack, position, gain, !participantIdentity);

  useEffect(() => {
    if (!audioOutput || !audioTrack || suppressAudio) {
      attachmentRef.current = null;
      if (suppressAudio) setAttachmentAttempt(null);
      setAttached(false);
      return;
    }
    const attachment = audioOutput.attachTrack('stream', audioTrack, {
      gain,
      pan: position,
      mono: !participantIdentity,
    });
    setAttachmentAttempt({ track: audioTrack, output: audioOutput });
    attachmentRef.current = attachment;
    setAttached(Boolean(attachment));
    if (!attachment) return;
    return () => {
      attachment.detach();
      attachmentRef.current = null;
      setAttachmentAttempt(null);
      setAttached(false);
    };
  }, [audioOutput, audioTrack, suppressAudio, participantIdentity]);

  useEffect(() => {
    attachmentRef.current?.setPan(position);
    attachmentRef.current?.setGain(gain);
  }, [position, gain]);

  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current as HTMLVideoElement;
    // A room being left still reports its tracks going; that is not this source losing its video.
    const lost = () => {
      if (!cancelled) hold();
    };
    const room = new Room({ adaptiveStream: true, dynacast: false });
    const isTarget = (participant: RemoteParticipant) => {
      if (participantIdentity) return participant.identity === participantIdentity;
      if (!participant.identity.startsWith('guest-')) return false;
      try {
        const metadata = JSON.parse(participant.metadata || '{}') as { slotNumber?: number };
        return metadata.slotNumber === normalizedSlot;
      } catch {
        return false;
      }
    };
    const hasLiveVideo = (participant: RemoteParticipant) =>
      Array.from(participant.trackPublications.values()).some((publication) => publication.track?.kind === Track.Kind.Video && !publication.isMuted);
    const attach = (track: RemoteTrack, _publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      if (!isTarget(participant)) return;
      setHasGuest(true);
      if (track.kind === Track.Kind.Video && videoRef.current) {
        track.attach(videoRef.current);
        // A muted video track brings no picture yet; the held frame stays until it is unmuted.
        if (!_publication?.isMuted) release();
      }
      if (track.kind === Track.Kind.Audio && audioRef.current) {
        // Attached even when Web Audio plays it: the element is what keeps the track flowing.
        track.attach(audioRef.current);
        setAudioTrack(track.mediaStreamTrack ?? null);
      }
    };
    const refresh = () => {
      const target = Array.from(room.remoteParticipants.values()).find(isTarget);
      setHasGuest(Boolean(target));
      target?.trackPublications.forEach((publication) => {
        if (publication.track) attach(publication.track, publication, target);
      });
    };
    room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
      if (state !== ConnectionState.Connected) lost();
      // A resumed connection keeps its tracks, so nothing is attached again.
      else if (Array.from(room.remoteParticipants.values()).some((participant) => isTarget(participant) && hasLiveVideo(participant))) release();
      setConnectionState(state);
    });
    room.on(RoomEvent.TrackMuted, (publication, participant) => {
      if (publication.kind === Track.Kind.Video && isTarget(participant as RemoteParticipant)) lost();
    });
    room.on(RoomEvent.TrackUnmuted, (publication, participant) => {
      if (publication.kind === Track.Kind.Video && isTarget(participant as RemoteParticipant)) release();
    });
    room.on(RoomEvent.TrackSubscribed, attach);
    room.on(RoomEvent.TrackUnsubscribed, (track, _publication, participant) => {
      if (isTarget(participant)) {
        if (track.kind === Track.Kind.Video) lost();
        else setAudioTrack(null);
        track.detach();
        refresh();
      }
    });
    room.on(RoomEvent.ParticipantConnected, refresh);
    room.on(RoomEvent.ParticipantDisconnected, refresh);

    const connect = async () => {
      const credentials = await getCredentials();
      if (cancelled) return;
      await room.connect(credentials.serverUrl, credentials.token, { autoSubscribe: true });
      if (!cancelled) refresh();
    };
    void connect().catch((error) => {
      console.error('WebRTC guest slot failed:', error);
      if (!cancelled) setConnectionState(ConnectionState.Disconnected);
    });
    return () => {
      cancelled = true;
      room.disconnect();
      // The element is reused for the next source, which must not show, or hold, this one's picture.
      video.srcObject = null;
      setAudioTrack(null);
      forget();
    };
  }, [getCredentials, normalizedSlot, participantIdentity, hold, release, forget]);

  useEffect(() => {
    // The audio element is always rendered while this effect runs, so it is read directly.
    const audio = audioRef.current as HTMLAudioElement;
    audio.volume = suppressAudio ? 0 : gain;
    audio.muted = suppressAudio || attached || attachmentPending || panned || gain <= 0.0001;
  }, [gain, suppressAudio, panned, attached, attachmentPending]);

  return (
    <div className='absolute inset-0 overflow-hidden bg-black' data-video-held={held || undefined}>
      <video ref={videoRef} autoPlay playsInline className='h-full w-full bg-black' style={{ objectFit: objectFit === 'contain' ? 'contain' : 'cover' }} />
      <canvas
        ref={canvasRef}
        aria-hidden
        className='absolute inset-0 h-full w-full'
        style={{ display: held ? 'block' : 'none', objectFit: objectFit === 'contain' ? 'contain' : 'cover' }}
      />
      <audio ref={audioRef} autoPlay playsInline muted={suppressAudio || attached || attachmentPending || panned || gain <= 0.0001} />
      {showStatus !== false && !held && (connectionState !== ConnectionState.Connected || !hasGuest) ? (
        <div className='absolute inset-0 flex items-center justify-center bg-zinc-950 text-center text-white'>
          <div>
            <div className={`mx-auto mb-3 h-3 w-3 rounded-full ${connectionState === ConnectionState.Connected ? 'bg-amber-400' : 'animate-pulse bg-sky-400'}`} />
            <p className='text-2xl font-semibold'>{connectionState === ConnectionState.Connected ? (participantIdentity ? 'Source offline' : `Guest slot ${normalizedSlot} offline`) : participantIdentity ? 'Connecting source' : 'Connecting guest source'}</p>
            {participantIdentity ? null : <p className='mt-2 text-sm text-white/50'>Assignment is retained for the 60-second reconnect window.</p>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
