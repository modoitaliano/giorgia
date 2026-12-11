import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root.js";

registerRoot(RemotionRoot);

export { getDurationInFrames, ShortVideo } from "./ShortVideo.js";
export {
  ARTIST_BUMPER_DURATION_IN_FRAMES,
  ARTIST_BUMPER_FPS,
  ARTIST_BUMPER_HEADER_MARKS,
  ARTIST_BUMPER_HEIGHT,
  ARTIST_BUMPER_TIMELINE,
  ARTIST_BUMPER_WIDTH,
  ARTIST_MINI_BUMPER_DEFAULT_CONTENT_TYPE,
  ARTIST_MINI_BUMPER_DURATION_IN_FRAMES,
  ArtistBumper,
  ArtistBumperFrame,
  ArtistMiniBumper,
  ArtistMiniBumperFrame,
  getArtistBumperImageIndex,
  getArtistBumperSegment,
  resolveArtistBumperHeaderMark,
  getHandoffAtmosphere,
  robArtistBumperProps,
  robArtistMiniBumperProps,
  validateArtistBumperImages,
} from "./ArtistBumper.js";
export type {
  ArticleSlide,
  ArtistBumperImages,
  ArtistBumperProps,
  ArtistMiniBumperProps,
  HookSlide,
  OutroSlide,
  ShortVideoBrand,
  ShortVideoProps,
  ShortVideoSlide,
} from "./types.js";
