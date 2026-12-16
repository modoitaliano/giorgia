import { expect, it } from "vitest";
import * as programWidgets from "./index.js";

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
      "Scoreboard",
      "CornerBug",
      "SceneTransitionOverlay",
      "FadeToBlack",
      "FullScreen",
      "LowerThird",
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
});
