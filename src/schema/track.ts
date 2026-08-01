import {defineField, defineType} from 'sanity'

import {booleanField} from '../lib/fieldAccess'

/**
 * Creates the object type for a single track.
 *
 * @public
 */
export function createTrackType(name = 'releaseTrack') {
  return defineType({
    name,
    title: 'Track',
    type: 'object',
    fields: [
      defineField({
        name: 'unknown',
        title: 'Title not announced yet',
        description: 'Shows a placeholder instead of a title.',
        type: 'boolean',
        initialValue: false,
      }),
      defineField({
        name: 'title',
        title: 'Title',
        type: 'string',
        hidden: ({parent}) => parent?.unknown === true,
        validation: (rule) =>
          rule.custom((value, context) => {
            if (booleanField(context.parent, 'unknown')) return true
            return typeof value === 'string' && value.trim()
              ? true
              : 'Add a title, or mark the track as not announced yet'
          }),
      }),
      defineField({
        name: 'featuring',
        title: 'Featuring',
        description: 'Guest artists, kept apart from the title.',
        type: 'array',
        of: [{type: 'string'}],
        options: {layout: 'tags'},
        hidden: ({parent}) => parent?.unknown === true,
      }),
      defineField({
        name: 'duration',
        title: 'Duration',
        description: 'As you would write it, e.g. 3:42.',
        type: 'string',
        hidden: ({parent}) => parent?.unknown === true,
      }),
      defineField({
        name: 'isSingle',
        title: 'Already out as a single',
        type: 'boolean',
        initialValue: false,
        hidden: ({parent}) => parent?.unknown === true,
      }),
    ],
    preview: {
      select: {title: 'title', unknown: 'unknown', isSingle: 'isSingle', duration: 'duration'},
      prepare({title, unknown, isSingle, duration}) {
        return {
          title: unknown || !title ? 'Not announced yet' : title,
          subtitle: [isSingle ? 'Single' : undefined, duration].filter(Boolean).join(' · '),
        }
      },
    },
  })
}
