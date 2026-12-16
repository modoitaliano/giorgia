// ModoItaliano scene renderers (gaulatti/alcantara#382). The components keep the props the
// program scenes store; Alcántara places them and supplies any runtime state as props.
export { ModoItalianoGiorgiaChyron } from "./ModoItalianoGiorgiaChyron.js";
export type { ModoItalianoGiorgiaChyronProps } from "./ModoItalianoGiorgiaChyron.js";
export {
  GIORGIA,
  GiorgiaGrade,
  GiorgiaMark,
  GiorgiaRule,
  fitGiorgiaText,
  giorgiaLabelStyle,
  useElementHeight,
  useElementWidth,
} from "./giorgiaBroadcast.js";
export { ModoItalianoGiorgiaBracket } from "./ModoItalianoGiorgiaBracket.js";
export type {
  ModoItalianoBracketProps,
  SongCatalogItem,
} from "./ModoItalianoGiorgiaBracket.js";
export * from "./bracketModel.js";
export { ModoItalianoGiorgiaPodcastPlayer } from "./ModoItalianoGiorgiaPodcastPlayer.js";
export type {
  ModoItalianoPodcastPlayerProps,
  PodcastPlayerProgress,
} from "./ModoItalianoGiorgiaPodcastPlayer.js";
export { ModoItalianoGiorgiaClock } from "./ModoItalianoGiorgiaClock.js";
export type { ModoItalianoGiorgiaClockProps } from "./ModoItalianoGiorgiaClock.js";
export { ModoItalianoGiorgiaProgramRow } from "./ModoItalianoGiorgiaProgramRow.js";
export type {
  ModoItalianoGiorgiaProgramRowProps,
  ModoItalianoGiorgiaProgramRowClockProps,
  ModoItalianoGiorgiaProgramRowChyronProps,
} from "./ModoItalianoGiorgiaProgramRow.js";
export { resolveProgramRow } from "./programRow.js";
export type {
  ProgramRowPlan,
  ProgramRowClockType,
  ProgramRowChyronType,
} from "./programRow.js";
export {
  EMPTY_AUDIO_BUS_SNAPSHOT,
  type ProgramAudioBusSignal,
  type ProgramAudioBusSnapshot,
  type ProgramAudioBusSource,
  type ProgramAudioBusTrack,
} from "./audioBus.js";
export {
  getOverrideClockParts,
  formatClockParts,
  type GlobalTimeOverride,
} from "./broadcastTime.js";
export * from "./programSequence.js";

// The program output's video player: a file or an HLS stream, cued on its first frame while staged.
export { VideoStream } from "./VideoStream.js";
export type { VideoStreamProps } from "./VideoStream.js";
// The legacy `modoitaliano-podcast-player` scene, moved here from @gaulatti/bleecker.
export { ModoItalianoPodcastPlayer, formatPodcastTime } from "./ModoItalianoPodcastPlayer.js";
export type { ModoItalianoPodcastPlayerSceneProps } from "./ModoItalianoPodcastPlayer.js";
