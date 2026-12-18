/** An active track attached to the host's program audio output. */
export interface ProgramAudioAttachment {
  setGain(gain: number): void;
  setPan(pan: number): void;
  detach(): void;
}

/** Optional host-owned output for audio received by program widgets. */
export interface ProgramAudioOutputPort {
  attachTrack(
    channel: string,
    track: MediaStreamTrack,
    options: { gain: number; pan: number; mono: boolean },
  ): ProgramAudioAttachment | null;
}

/** Capability marker for hosts that support the program audio output port. */
export const PROGRAM_AUDIO_OUTPUT_PORT = 1;
