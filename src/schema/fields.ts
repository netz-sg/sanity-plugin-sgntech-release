import {defineArrayMember, defineField} from 'sanity'

import {arrayField, booleanField, stringField} from '../lib/fieldAccess'

/**
 * Shared options for the release fields.
 *
 * @public
 */
export interface ReleaseFieldOptions {
  /** Object type name for a track. Defaults to `releaseTrack`. */
  trackType?: string
  /** Document type of your own artist records. Adds a reference field when set. */
  artistType?: string
  /** Hide the upload UI on the cover, so only existing assets can be picked. */
  disableNew?: boolean
}

export const RELEASE_TYPES = [
  {title: 'Album', value: 'album'},
  {title: 'EP', value: 'ep'},
  {title: 'Single', value: 'single'},
  {title: 'Compilation', value: 'compilation'},
  {title: 'Live album', value: 'live'},
]

/**
 * The fields describing a release. Used by both the document type and the
 * inline half of the block, so the two never drift apart.
 *
 * @public
 */
export function releaseFields(options: ReleaseFieldOptions = {}) {
  const {trackType = 'releaseTrack', artistType, disableNew} = options

  const coverOptions: Record<string, unknown> = {hotspot: true}
  if (disableNew) coverOptions.disableNew = true

  return [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),

    ...(artistType
      ? [
          defineField({
            name: 'artist',
            title: 'Artist',
            type: 'reference',
            to: [{type: artistType}],
          }),
        ]
      : []),

    defineField({
      name: 'artistName',
      title: artistType ? 'Artist name (if not referenced)' : 'Artist',
      type: 'string',
    }),

    defineField({
      name: 'cover',
      title: 'Cover',
      type: 'image',
      options: coverOptions,
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          description: 'Describes the cover for screen readers.',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
    }),

    defineField({
      name: 'coverUrl',
      title: 'Cover URL',
      description: 'Use when the artwork is hosted elsewhere, e.g. a press image.',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['http', 'https']}),
    }),

    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {list: RELEASE_TYPES},
      initialValue: 'album',
    }),

    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
    }),

    defineField({
      name: 'releaseDate',
      title: 'Release date',
      description: 'Leave empty while only a rough date is known.',
      type: 'date',
      options: {dateFormat: 'YYYY-MM-DD'},
    }),

    defineField({
      name: 'releaseDateText',
      title: 'Rough release date',
      description: 'For announcements without a fixed day, e.g. "Spring 2027".',
      type: 'string',
    }),

    defineField({
      name: 'url',
      title: 'Link to the release page',
      description:
        'Optional. Leave empty to let the frontend build the link from the release itself.',
      type: 'url',
      validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https']}),
    }),

    defineField({
      name: 'tracks',
      title: 'Tracklist',
      description:
        'Add every position. Tracks that have not been announced are shown as a placeholder.',
      type: 'array',
      of: [defineArrayMember({type: trackType})],
    }),
  ]
}

/**
 * Field paths a release preview reads.
 *
 * @public
 */
export const releasePreviewSelection = {
  title: 'title',
  artistName: 'artistName',
  artistRefName: 'artist.name',
  artistRefTitle: 'artist.title',
  type: 'type',
  media: 'cover',
  tracks: 'tracks',
  releaseDate: 'releaseDate',
  releaseDateText: 'releaseDateText',
}

/**
 * Title, subtitle and media for a release preview: artist, kind of release, how
 * much of the tracklist is public and the release date.
 *
 * @public
 */
export function prepareReleasePreview(selection: unknown): {
  title: string
  subtitle: string
  hasMedia: boolean
} {
  const tracks = arrayField(selection, 'tracks')
  const known = tracks.filter(
    (track) => stringField(track, 'title') !== '' && !booleanField(track, 'unknown'),
  ).length

  const artist =
    stringField(selection, 'artistRefName') ||
    stringField(selection, 'artistRefTitle') ||
    stringField(selection, 'artistName')

  const date = stringField(selection, 'releaseDate') || stringField(selection, 'releaseDateText')

  const facts = [
    stringField(selection, 'type') || undefined,
    tracks.length ? `${known}/${tracks.length} tracks` : undefined,
    date || undefined,
  ].filter(Boolean)

  return {
    title: stringField(selection, 'title') || 'Release without a title',
    subtitle: [artist, facts.join(' · ')].filter(Boolean).join(' — '),
    hasMedia: Boolean(isRecordLike(selection) && selection.media),
  }
}

function isRecordLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
