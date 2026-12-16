import { useEffect, useMemo, useRef, useState } from "react";
import { useHeldFrame } from "./heldFrame.js";

export interface VideoStreamProps {
  sourceUrl?: unknown;
  posterUrl?: unknown;
  showControls?: unknown;
  loop?: unknown;
  autoPlay?: unknown;
  objectFit?: unknown;
  channelGain?: unknown;
  /**
   * Cued: the video loads and holds its first frame without playing; when cued turns off it plays from
   * there with no reload. A staged file is cued so it starts the moment it goes on air, with no black
   * while it loads. A live stream is not cued: it keeps playing so its picture is live at the take.
   */
  cued?: unknown;
}

function toBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    return value !== 0;
  }
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) return true;
    if (["false", "0", "no", "off", ""].includes(normalized)) return false;
  }
  return fallback;
}

function normalizeUrl(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim();
}

/** How far an element's volume may differ from the channel gain (hosts round it) before it is set again. */
const VOLUME_TOLERANCE = 0.01;

function normalizeGain(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.min(1, value));
}

function isLikelyHlsSource(url: string): boolean {
  return url.trim().toLowerCase().includes(".m3u8");
}

function isNonFatalPlayError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const maybeName = (error as { name?: unknown }).name;
  return maybeName === "NotAllowedError" || maybeName === "AbortError";
}

/**
 * Plays a program's HLS or file source. When playback is lost after a picture was shown, the last frame
 * stays on screen, with no error text over it, until the source plays again.
 */
export function VideoStream({
  sourceUrl,
  posterUrl,
  showControls = false,
  loop = false,
  autoPlay = true,
  objectFit = "cover",
  channelGain = 1,
  cued = false,
}: VideoStreamProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isCued = toBoolean(cued, false);
  // Read when playback would start, so cueing does not reload the source.
  const cuedRef = useRef(isCued);
  cuedRef.current = isCued;
  const [hasPlaybackError, setHasPlaybackError] = useState(false);
  const { canvasRef, held, hold, release, forget } = useHeldFrame(videoRef);
  const resolvedSourceUrl = normalizeUrl(sourceUrl);
  const resolvedPosterUrl = normalizeUrl(posterUrl);
  const shouldShowControls = toBoolean(showControls, false);
  const shouldLoop = toBoolean(loop, false);
  const shouldAutoPlay = toBoolean(autoPlay, true);
  const resolvedObjectFit = objectFit === "contain" ? "contain" : "cover";
  const resolvedChannelGain = normalizeGain(channelGain, 1);
  const resolvedMuted = resolvedChannelGain <= 0.0001;
  const videoKey = useMemo(
    () => `${resolvedSourceUrl}|${resolvedPosterUrl}|${resolvedObjectFit}`,
    [resolvedSourceUrl, resolvedPosterUrl, resolvedObjectFit],
  );

  useEffect(() => {
    setHasPlaybackError(false);
    forget();
  }, [videoKey, forget]);

  useEffect(() => {
    if (hasPlaybackError) hold();
  }, [hasPlaybackError, hold]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSourceUrl) {
      return;
    }
    let didCancel = false;
    let hlsInstance: { destroy: () => void } | null = null;
    // A failure from a source that has since been replaced, or from an element that has closed, is not shown.
    const reportPlaybackFailure = () => {
      if (!didCancel) setHasPlaybackError(true);
    };

    const startPlayback = () => {
      if (!shouldAutoPlay || cuedRef.current) {
        return;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((error: unknown) => {
          if (!didCancel && !isNonFatalPlayError(error)) {
            setHasPlaybackError(true);
          }
        });
      }
    };

    const useNativePlayback = () => {
      video.src = resolvedSourceUrl;
      video.load();
      startPlayback();
    };

    const nativeHlsSupport =
      video.canPlayType("application/vnd.apple.mpegurl") !== "" ||
      video.canPlayType("application/x-mpegURL") !== "";

    if (!isLikelyHlsSource(resolvedSourceUrl) || nativeHlsSupport) {
      useNativePlayback();
      return () => {
        didCancel = true;
      };
    }

    const setupHls = async () => {
      try {
        const { default: Hls } = await import("hls.js");
        if (didCancel) {
          return;
        }
        if (!Hls.isSupported()) {
          useNativePlayback();
          return;
        }

        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hlsInstance = hls;
        hls.attachMedia(video);
        hls.loadSource(resolvedSourceUrl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          startPlayback();
        });
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data?.fatal) reportPlaybackFailure();
        });
      } catch (error) {
        console.error("Failed to initialize HLS playback:", error);
        reportPlaybackFailure();
      }
    };

    setupHls();

    return () => {
      didCancel = true;
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [resolvedSourceUrl, shouldAutoPlay, videoKey]);

  // Cue and release with the element as it is: a release plays on from the held frame. Only a change
  // acts here; the load above starts an uncued video itself.
  const wasCuedRef = useRef(isCued);
  useEffect(() => {
    const video = videoRef.current;
    const wasCued = wasCuedRef.current;
    wasCuedRef.current = isCued;
    if (!video || !resolvedSourceUrl || wasCued === isCued) {
      return;
    }
    if (isCued) {
      video.pause();
      return;
    }
    if (!shouldAutoPlay) {
      return;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((error: unknown) => {
        if (!isNonFatalPlayError(error)) setHasPlaybackError(true);
      });
    }
  }, [isCued, shouldAutoPlay, resolvedSourceUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    // The scene's channel gain decides the program's level, on every new element too. Some hosts
    // move the element's volume on their own once it plays: WebKitGTK under PipeWire reflects the
    // level the system restored for the app's last stream (0 after a muted, staged scene), which
    // left a video scene silent after a take. So the gain is applied again when the element plays
    // and whenever its volume changes away from it.
    const applyGain = () => {
      if (Math.abs(video.volume - resolvedChannelGain) > VOLUME_TOLERANCE) {
        video.volume = resolvedChannelGain;
      }
      if (video.muted !== resolvedMuted) {
        video.muted = resolvedMuted;
      }
    };
    applyGain();
    video.addEventListener("playing", applyGain);
    video.addEventListener("volumechange", applyGain);
    return () => {
      video.removeEventListener("playing", applyGain);
      video.removeEventListener("volumechange", applyGain);
    };
  }, [resolvedChannelGain, resolvedMuted, videoKey]);

  if (!resolvedSourceUrl) {
    return null;
  }

  return (
    <div
      data-video-held={held || undefined}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "#000",
        overflow: "hidden",
      }}
    >
      <video
        key={videoKey}
        ref={videoRef}
        poster={resolvedPosterUrl || undefined}
        muted={resolvedMuted}
        loop={shouldLoop}
        controls={shouldShowControls}
        autoPlay={shouldAutoPlay && !isCued}
        playsInline
        preload="auto"
        style={{
          width: "100%",
          height: "100%",
          objectFit: resolvedObjectFit,
          backgroundColor: "#000",
        }}
        onPlaying={() => {
          setHasPlaybackError(false);
          release();
        }}
        onEmptied={hold}
        onError={() => {
          setHasPlaybackError(true);
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: resolvedObjectFit,
          display: held ? "block" : "none",
          // The player's own controls stay usable under the held picture.
          pointerEvents: "none",
        }}
      />
      {hasPlaybackError && !held ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.5)",
            color: "#fff",
            fontSize: "22px",
            fontWeight: 600,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
          }}
        >
          Video stream unavailable
        </div>
      ) : null}
    </div>
  );
}
