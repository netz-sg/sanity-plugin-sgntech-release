import type {ReleaseEmbedValue} from '../lib/types'
import {Release, type ReleaseProps} from './Release'

type ReleaseRenderOptions = Omit<ReleaseProps, 'value'>

/**
 * Portable Text block renderer for the `releaseEmbed` object type.
 *
 * @public
 */
export function ReleaseBlock(props: {
  value: ReleaseEmbedValue
  options?: ReleaseRenderOptions
}): React.JSX.Element | null {
  const {value, options} = props
  return <Release value={value} {...options} />
}

/**
 * Drop-in `components` fragment for `@portabletext/react`.
 *
 * @example
 * ```tsx
 * import {PortableText} from '@portabletext/react'
 * import {releasePortableTextComponents} from 'sanity-plugin-sgntech-release/render'
 *
 * <PortableText value={article.body} components={releasePortableTextComponents} />
 * ```
 *
 * @public
 */
export const releasePortableTextComponents = {
  types: {
    releaseEmbed: ({value}: {value: ReleaseEmbedValue}) => <ReleaseBlock value={value} />,
  },
}

/**
 * Same as {@link releasePortableTextComponents}, but for a custom schema type
 * name or with fixed rendering options — for instance a `resolveImageUrl` built
 * on `@sanity/image-url`.
 *
 * @public
 */
export function createReleasePortableTextComponents(
  options?: ReleaseRenderOptions & {typeName?: string},
): {types: Record<string, (props: {value: ReleaseEmbedValue}) => React.JSX.Element | null>} {
  const {typeName = 'releaseEmbed', ...rest} = options || {}
  return {
    types: {
      [typeName]: ({value}: {value: ReleaseEmbedValue}) => (
        <ReleaseBlock value={value} options={rest} />
      ),
    },
  }
}
