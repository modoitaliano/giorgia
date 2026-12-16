import { vi } from "vitest";

/** An element that has a 1280x720 picture, and a canvas that records what is drawn on it. */
export function fakeFrames() {
  // happy-dom has no picture size on a video element: give the prototype one to spy on.
  for (const key of ["videoWidth", "videoHeight"] as const) {
    if (!Object.getOwnPropertyDescriptor(HTMLVideoElement.prototype, key))
      Object.defineProperty(HTMLVideoElement.prototype, key, {
        configurable: true,
        get: () => 0,
      });
  }
  const drawImage = vi.fn();
  const readyState = vi
    .spyOn(HTMLMediaElement.prototype, "readyState", "get")
    .mockReturnValue(4);
  vi.spyOn(HTMLVideoElement.prototype, "videoWidth", "get").mockReturnValue(
    1280,
  );
  vi.spyOn(HTMLVideoElement.prototype, "videoHeight", "get").mockReturnValue(
    720,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  return { drawImage, readyState };
}
