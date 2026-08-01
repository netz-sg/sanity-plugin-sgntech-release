/**
 * Framework-side entry point: the React renderer for release blocks. This entry
 * does not import `sanity`, so it can be used in a Next.js, Remix or Astro app
 * without pulling the Studio into the bundle.
 *
 * ```ts
 * import {Release} from 'sanity-plugin-sgntech-release/render'
 * ```
 *
 * @packageDocumentation
 */

export {Release, type ReleaseLabels, type ReleaseProps} from './render/Release'
export {
  createReleasePortableTextComponents,
  ReleaseBlock,
  releasePortableTextComponents,
} from './render/portableText'
export {ensureReleaseStyles, releaseStyles} from './render/styles'
export {
  artistNameOf,
  coverAltOf,
  coverUrlOf,
  isUnknownTrack,
  placeholderWidth,
  releaseHref,
  releaseStatus,
  resolveRelease,
  slugOf,
  trackProgress,
  usableTracks,
} from './lib/release'
export type {
  ReleaseData,
  ReleaseEmbedValue,
  ReleaseImage,
  ReleaseState,
  ReleaseStatus,
  ReleaseTrack,
  ReleaseType,
} from './lib/types'
