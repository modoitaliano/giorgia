import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/** How often the last picture is copied while video is live, so a frame survives an element that has already dropped it. */
export const SNAPSHOT_INTERVAL_MS = 1000;

/**
 * Keeps the last picture of a video element on a canvas, so a program source that loses video holds
 * its last frame instead of going black. Draw `canvasRef` over the video and show it while `held`.
 */
export function useHeldFrame(videoRef: RefObject<HTMLVideoElement | null>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasFrame = useRef(false);
  const holding = useRef(false);
  const [held, setHeld] = useState(false);

  const snapshot = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (
      !video ||
      !canvas ||
      video.readyState < 2 ||
      !video.videoWidth ||
      !video.videoHeight
    )
      return;
    if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth;
    if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    hasFrame.current = true;
  }, [videoRef]);

  /** Video is lost: show the last picture, if there ever was one. */
  const hold = useCallback(() => {
    // Once holding, the element may be black or empty: its picture must not replace the held one.
    if (holding.current) return;
    snapshot();
    if (!hasFrame.current) return;
    holding.current = true;
    setHeld(true);
  }, [snapshot]);

  /** Live video is back. */
  const release = useCallback(() => {
    holding.current = false;
    setHeld(false);
  }, []);

  /** The source changed: its picture must never be shown for another. */
  const forget = useCallback(() => {
    hasFrame.current = false;
    release();
    const canvas = canvasRef.current;
    if (canvas) canvas.width = 0;
  }, [release]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!holding.current) snapshot();
    }, SNAPSHOT_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [snapshot]);

  return { canvasRef, held, hold, release, forget };
}
