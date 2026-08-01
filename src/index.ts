import {definePlugin} from 'sanity'

import {createReleaseType} from './schema/release'
import {createReleaseEmbedType} from './schema/releaseEmbed'
import {createTrackType} from './schema/track'

/**
 * Configuration for {@link releaseEmbed}.
 *
 * @public
 */
export interface ReleaseConfig {
  /** Document type name for a release. Defaults to `release`. */
  releaseType?: string
  /** Object type name for the block. Defaults to `releaseEmbed`. */
  blockType?: string
  /** Object type name for a track. Defaults to `releaseTrack`. */
  trackType?: string
  /**
   * Document type of your own artist records. When set, releases get a
   * reference field and the renderer reads the name from there.
   */
  artistType?: string
  /**
   * Register the release document type. Set to `false` if your Studio already
   * has one and you only want the block.
   */
  registerDocumentType?: boolean
  /** Offer the reference field on the block. Defaults to `true`. */
  allowReference?: boolean
  /** Offer the inline fields on the block. Defaults to `true`. */
  allowInline?: boolean
  /** Hide the upload UI on the cover, so only existing assets can be picked. */
  disableNew?: boolean
}

/**
 * Adds a release block to Sanity Studio: cover, title, artist, facts and the
 * track list, embedded anywhere in an article.
 *
 * Tracks that have not been announced yet are marked as such and render as a
 * placeholder, so a half-known tracklist can be published as it is. Whether a
 * release is out is derived from its date — nothing to switch over on release
 * day.
 *
 * ```ts
 * import {defineArrayMember, defineConfig, defineField} from 'sanity'
 * import {releaseEmbed} from 'sanity-plugin-sgntech-release'
 *
 * export default defineConfig({
 *   plugins: [releaseEmbed()],
 *   schema: {
 *     types: [
 *       {
 *         type: 'document',
 *         name: 'article',
 *         fields: [
 *           defineField({
 *             type: 'array',
 *             name: 'body',
 *             of: [defineArrayMember({type: 'block'}), defineArrayMember({type: 'releaseEmbed'})],
 *           }),
 *         ],
 *       },
 *     ],
 *   },
 * })
 * ```
 *
 * @public
 */
export const releaseEmbed = definePlugin<ReleaseConfig | void>((config) => {
  const {
    releaseType = 'release',
    blockType = 'releaseEmbed',
    trackType = 'releaseTrack',
    artistType,
    registerDocumentType = true,
    allowReference = true,
    allowInline = true,
    disableNew,
  } = config || {}

  const fieldOptions = {trackType, artistType, disableNew}

  return {
    name: 'sanity-plugin-sgntech-release',
    schema: {
      types: [
        createTrackType(trackType),
        ...(registerDocumentType ? [createReleaseType({name: releaseType, ...fieldOptions})] : []),
        createReleaseEmbedType({
          name: blockType,
          releaseType,
          allowReference,
          allowInline,
          ...fieldOptions,
        }),
      ],
    },
  }
})

export {createReleaseType, type ReleaseTypeOptions} from './schema/release'
export {createReleaseEmbedType, type ReleaseEmbedTypeOptions} from './schema/releaseEmbed'
export {createTrackType} from './schema/track'
export {
  prepareReleasePreview,
  releaseFields,
  releasePreviewSelection,
  type ReleaseFieldOptions,
} from './schema/fields'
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
