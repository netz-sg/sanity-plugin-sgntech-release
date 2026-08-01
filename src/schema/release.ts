import {defineType} from 'sanity'

import {ReleaseIcon} from '../components/ReleaseIcon'
import {
  prepareReleasePreview,
  releaseFields,
  releasePreviewSelection,
  type ReleaseFieldOptions,
} from './fields'

/**
 * Options for {@link createReleaseType}.
 *
 * @public
 */
export interface ReleaseTypeOptions extends ReleaseFieldOptions {
  /** Document type name. Defaults to `release`. */
  name?: string
  /** Label in the Studio. Defaults to `Release`. */
  title?: string
}

/**
 * Creates the `release` document type: one record per album, EP or single, kept
 * in one place so every article embedding it stays up to date.
 *
 * @public
 */
export function createReleaseType(options: ReleaseTypeOptions = {}) {
  const {name = 'release', title = 'Release', ...fieldOptions} = options

  return defineType({
    name,
    title,
    type: 'document',
    icon: ReleaseIcon,
    fields: releaseFields(fieldOptions),
    preview: {
      select: releasePreviewSelection,
      prepare(selection) {
        const {title, subtitle, hasMedia} = prepareReleasePreview(selection)
        return {title, subtitle, media: hasMedia ? selection.media : ReleaseIcon}
      },
    },
  })
}
