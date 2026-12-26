import { expect, it } from "vitest";
import * as programWidgets from "./index.js";
import type { ProgramAudioAttachment, ProgramAudioOutputPort } from "./index.js";

// Keep the exported port types in the package subpath's public contract.
const audioPortTypes: [ProgramAudioAttachment, ProgramAudioOutputPort] | null = null;

// The subpath's contract: the same names as Bleecker's program widgets, plus ModoItaliano's own.
it("exports every program widget under its Bleecker name", () => {
  expect(Object.keys(programWidgets).sort()).toEqual(
    [
      "Ticker",
      "ChyronHolder",
      "BroadcastHeader",
      "ClockWidget",
      "QRCodeWidget",
      "LiveIndicator",
      "LogoWidget",
      "Slideshow",
      "StreamWall",
      "WebrtcGuestSource",
      "WebrtcGuestsTogether",
      "GUEST_MOVE_MS",
      "GUESTS_TOGETHER_MAX",
      "guestCells",
      "guestGrid",
    "screenCells",
      "Scoreboard",
      "CornerBug",
      "SceneTransitionOverlay",
      "FadeToBlack",
      "FullScreen",
      "LowerThird",
      "PROGRAM_AUDIO_OUTPUT_PORT",
      "SceneNotice",
      "BroadcastLayout",
      "CronicaBackground",
      "CronicaChyron",
      "CronicaReiteramos",
      "Earone",
      "RelojClone",
      "RelojLoopClock",
      "RelojDigitalLoopClock",
    ].sort(),
  );
  expect(audioPortTypes).toBeNull();
});
