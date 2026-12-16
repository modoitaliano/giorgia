import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { SNAPSHOT_INTERVAL_MS, useHeldFrame } from "./heldFrame.js";
import { fakeFrames } from "./testing/heldFrameFakes.js";
import { render } from "./testing/videoHelpers.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

let frame: ReturnType<typeof useHeldFrame>;
function Holder() {
  const video = { current: document.createElement("video") };
  frame = useHeldFrame(video);
  return <canvas ref={frame.canvasRef} data-held={frame.held || undefined} />;
}

it("keeps copying into a canvas already of the picture size, and holds only once", async () => {
  vi.useFakeTimers();
  const { drawImage } = fakeFrames();
  const { container } = await render(<Holder />);
  await act(async () => vi.advanceTimersByTime(SNAPSHOT_INTERVAL_MS * 2));
  const canvas = container.querySelector("canvas") as HTMLCanvasElement;
  expect([canvas.width, canvas.height]).toEqual([1280, 720]);
  const copies = drawImage.mock.calls.length;
  expect(copies).toBeGreaterThanOrEqual(2);

  await act(async () => frame.hold());
  await act(async () => frame.hold());
  expect(drawImage.mock.calls.length).toBe(copies + 1);
  expect(canvas.dataset.held).toBe("true");
});

it("holds nothing where the canvas cannot be drawn on", async () => {
  fakeFrames();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const { container } = await render(<Holder />);
  await act(async () => frame.hold());
  expect(container.querySelector("canvas")!.dataset.held).toBeUndefined();
});
