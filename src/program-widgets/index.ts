// Program-output widgets moved from @gaulatti/bleecker v0.1.66 (src/components), so ModoItaliano's
// on-air output depends on Giorgia alone. Same names and props as Bleecker's; their custom CSS classes
// and keyframes carry the `giorgia-` prefix and live in `@modoitaliano/giorgia/program-widgets/program-widgets.css`.

// Generic program widgets.
export { PROGRAM_AUDIO_OUTPUT_PORT } from './audioOutputPort.js';
export type { ProgramAudioAttachment, ProgramAudioOutputPort } from './audioOutputPort.js';
export { Ticker } from "./Ticker.js";
export { ChyronHolder } from "./ChyronHolder.js";
export { BroadcastHeader } from "./BroadcastHeader.js";
export type { BroadcastHeaderProps } from "./BroadcastHeader.js";
export { ClockWidget } from "./ClockWidget.js";
export type { ClockWidgetProps } from "./ClockWidget.js";
export { QRCodeWidget } from "./QRCodeWidget.js";
export { LiveIndicator } from "./LiveIndicator.js";
export { LogoWidget } from "./LogoWidget.js";
export { Slideshow } from "./Slideshow.js";
export { StreamWall } from "./StreamWall.js";
export { WebrtcGuestSource } from "./WebrtcGuestSource.js";
export type { WebrtcCredentials, WebrtcGuestSourceProps } from "./WebrtcGuestSource.js";
export { GUEST_MOVE_MS, GUESTS_TOGETHER_MAX, WebrtcGuestsTogether, guestCells, guestGrid, screenCells } from "./WebrtcGuestsTogether.js";
export type { GuestCell, WebrtcGuestsTogetherProps } from "./WebrtcGuestsTogether.js";
export { Scoreboard } from "./Scoreboard.js";
export type { ScoreboardProps } from "./Scoreboard.js";
export { CornerBug } from "./CornerBug.js";
export type { CornerBugProps } from "./CornerBug.js";
export { SceneTransitionOverlay } from "./SceneTransitionOverlay.js";
export type { SceneTransitionOverlayProps, SceneTransitionPreset } from "./SceneTransitionOverlay.js";
export { FadeToBlack } from "./FadeToBlack.js";
export type { FadeToBlackProps } from "./FadeToBlack.js";
export { FullScreen } from "./FullScreen.js";
export type { FullScreenProps } from "./FullScreen.js";
export { LowerThird } from "./LowerThird.js";
export type { LowerThirdProps } from "./LowerThird.js";
export { SceneNotice } from "./SceneNotice.js";
export type { SceneNoticeProps } from "./SceneNotice.js";
export { BroadcastLayout } from "./BroadcastLayout.js";
export type { BroadcastLayoutProps } from "./BroadcastLayout.js";

// ModoItaliano only: Crónica, Earone and Reloj.
export { CronicaBackground } from "./CronicaBackground.js";
export { CronicaChyron } from "./CronicaChyron.js";
export type { CronicaChyronProps } from "./CronicaChyron.js";
export { CronicaReiteramos } from "./CronicaReiteramos.js";
export type { CronicaReiteramosProps } from "./CronicaReiteramos.js";
export { Earone } from "./Earone.js";
export type { EaroneProps } from "./Earone.js";
export { RelojClone } from "./RelojClone.js";
export type { RelojCloneProps } from "./RelojClone.js";
export { RelojLoopClock } from "./RelojLoopClock.js";
export type { RelojLoopClockProps } from "./RelojLoopClock.js";
export { RelojDigitalLoopClock } from "./RelojDigitalLoopClock.js";
export type { RelojDigitalLoopClockProps } from "./RelojDigitalLoopClock.js";
