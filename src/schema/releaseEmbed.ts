import {defineField, defineType} from 'sanity'

import {ReleaseIcon} from '../components/ReleaseIcon'
import {stringField} from '../lib/fieldAccess'
import {prepareReleasePreview, releaseFields, type ReleaseFieldOptions} from './fields'

/**
 * Options for {@link createReleaseEmbedType}.
 *
 * @public
 */
export interface ReleaseEmbedTypeOptions extends ReleaseFieldOptions {
  /** Object type name. Defaults to `releaseEmbed`. */
  name?: string
  /** Label in the editor's insert menu. Defaults to `Release`. */
  title?: string
  /** Document type the block can reference. Defaults to `release`. */
  releaseType?: string
  /** Offer the reference field. Defaults to `true`. */
  allowReference?: boolean
  /** Offer the inline fields. Defaults to `true`. */
  allowInline?: boolean
}

/**
 * Creates the `releaseEmbed` block: either a reference to a release document or
 * the same fields typed straight into the article.
 *
 * @public
 */
export function createReleaseEmbedType(options: ReleaseEmbedTypeOptions = {}) {
  const {
    name = 'releaseEmbed',
    title = 'Release',
    releaseType = 'release',
    allowReference = true,
    allowInline = true,
    ...fieldOptions
  } = options

  const referenceField = allowReference
    ? [
        defineField({
          name: 'release',
          title: 'Release',
          description: allowInline
            ? 'Pick an existing release — or leave empty and fill in the fields below.'
            : 'Pick an existing release.',
          type: 'reference',
          to: [{type: releaseType}],
        }),
      ]
    : []

  // Inline fields step aside as soon as a reference is picked, so nobody
  // maintains the same album twice in one block.
  const hideWhenReferenced = ({parent}: {parent?: {release?: unknown}}) => Boolean(parent?.release)
  const inlineFields = allowInline
    ? releaseFields(fieldOptions).map((field) =>
        allowReference ? Object.assign({}, field, {hidden: hideWhenReferenced}) : field,
      )
    : []

  return defineType({
    name,
    title,
    type: 'object',
    icon: ReleaseIcon,
    fields: [
      ...referenceField,
      ...inlineFields,
      // Presentation, so it belongs to the embed and not to the release itself:
      // the same album may show its tracklist in one article and not in another.
      defineField({
        name: 'showTracklist',
        title: 'Show tracklist',
        type: 'boolean',
        initialValue: true,
      }),
    ],
    validation: (rule) =>
      rule.custom((value) => {
        if (!value) return true
        if (value.release) return true
        if (stringField(value, 'title') || stringField(value, 'artistName')) return true
        return allowReference ? 'Pick a release or fill in title and artist' : 'Pick a release'
      }),
    preview: {
      select: {
        title: 'title',
        artistName: 'artistName',
        artistRefName: 'artist.name',
        artistRefTitle: 'artist.title',
        type: 'type',
        media: 'cover',
        tracks: 'tracks',
        releaseDate: 'releaseDate',
        releaseDateText: 'releaseDateText',
        refTitle: 'release.title',
        refArtistName: 'release.artistName',
        refType: 'release.type',
        refMedia: 'release.cover',
        refTracks: 'release.tracks',
        refDate: 'release.releaseDate',
        refDateText: 'release.releaseDateText',
      },
      prepare(selection) {
        // A referenced release wins; inline values are the fallback.
        const media = selection.refMedia ?? selection.media
        const merged = {
          title: selection.refTitle ?? selection.title,
          artistName: selection.refArtistName ?? selection.artistName,
          artistRefName: selection.artistRefName,
          artistRefTitle: selection.artistRefTitle,
          type: selection.refType ?? selection.type,
          media,
          tracks: selection.refTracks ?? selection.tracks,
          releaseDate: selection.refDate ?? selection.releaseDate,
          releaseDateText: selection.refDateText ?? selection.releaseDateText,
        }
        const {title, subtitle, hasMedia} = prepareReleasePreview(merged)
        return {title, subtitle, media: hasMedia ? media : ReleaseIcon}
      },
    },
  })
}
