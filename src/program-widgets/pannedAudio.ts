import { useEffect, useRef, useState, type RefObject } from 'react';

interface Graph {
  context: AudioContext;
  panner: StereoPannerNode;
  level: GainNode;
}

/**
 * Places one received audio track in the stereo field with Web Audio, at `pan` from -1 (left) to 1 (right) and at
 * `gain`. Returns true while Web Audio is the one playing, so the caller mutes its media element; until the audio
 * context runs, or where it cannot be made, it returns false and the element goes on playing, centred. At pan 0
 * nothing is built.
 *
 * A browser hands a mono track to Web Audio as two equal channels, which a panner would treat as a stereo programme
 * and play louder to one side. With `mono`, the track is mixed to one channel first, so its power stays the same
 * wherever it is placed.
 */
export function usePannedAudio(track: MediaStreamTrack | null, pan: number, gain: number, mono: boolean): boolean {
  const [playing, setPlaying] = useState(false);
  const graph: RefObject<Graph | null> = useRef<Graph | null>(null);
  const wanted = Boolean(track) && pan !== 0;
  const values = useRef({ pan, gain });
  values.current = { pan, gain };

  useEffect(() => {
    if (!wanted) return;
    let context: AudioContext | null = null;
    const follow = () => setPlaying(context?.state === 'running');
    try {
      context = new AudioContext();
      const source = context.createMediaStreamSource(new MediaStream([track as MediaStreamTrack]));
      const panner = context.createStereoPanner();
      const level = context.createGain();
      if (mono) {
        panner.channelCount = 1;
        panner.channelCountMode = 'explicit';
      }
      panner.pan.value = values.current.pan;
      level.gain.value = values.current.gain;
      source.connect(panner).connect(level).connect(context.destination);
      graph.current = { context, panner, level };
      context.addEventListener('statechange', follow);
      if (context.state !== 'running') void context.resume().then(follow, () => {});
      follow();
    } catch {
      // No Web Audio here: the element plays the track, centred.
    }
    return () => {
      graph.current = null;
      setPlaying(false);
      context?.removeEventListener('statechange', follow);
      void context?.close().catch(() => {});
    };
  }, [track, wanted, mono]);

  useEffect(() => {
    if (!graph.current) return;
    graph.current.panner.pan.value = pan;
    graph.current.level.gain.value = gain;
  }, [pan, gain]);

  return playing;
}
