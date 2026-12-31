import {useEffect, useState} from 'react'

import {
  artistNameOf,
  coverAltOf,
  coverUrlOf,
  isUnknownTrack,
  placeholderWidth,
  releaseHref,
  releaseStatus,
  resolveRelease,
  usableTracks,
} from '../lib/release'
import type {
  ReleaseData,
  ReleaseEmbedValue,
  ReleaseImage,
  ReleaseStatus,
  ReleaseType,
} from '../lib/types'
import {ensureReleaseStyles} from './styles'

/**
 * Texts the block renders. Defaults are English; pass your own for any language.
 *
 * @public
 */
export interface ReleaseLabels {
  types?: Partial<Record<ReleaseType, string>>
  released?: (date: string) => string
  upcoming?: (date: string) => string
  announced?: (text: string) => string
  unknown?: string
  featuring?: (artists: string[]) => string
  single?: string
  unknownTrack?: string
  tracklist?: string
}

const DEFAULT_LABELS: Required<Omit<ReleaseLabels, 'types'>> & {
  types: Record<ReleaseType, string>
} = {
  types: {
    album: 'Album',
    ep: 'EP',
    single: 'Single',
    compilation: 'Compilation',
    live: 'Live album',
  },
  released: (date) => `Released ${date}`,
  upcoming: (date) => `Out ${date}`,
  announced: (text) => `Announced for ${text}`,
  unknown: 'Release date to be announced',
  featuring: (artists) => `feat. ${artists.join(', ')}`,
  single: 'Single',
  unknownTrack: 'Title not announced yet',
  tracklist: 'Tracklist',
}

/**
 * Props for {@link Release}.
 *
 * @public
 */
export interface ReleaseProps {
  /** The `releaseEmbed` value from Sanity. */
  value: ReleaseEmbedValue
  className?: string
  /** Adds the structural stylesheet to the document. Defaults to `true`. */
  injectStyles?: boolean
  /** Build the cover URL yourself, for example with `@sanity/image-url`. */
  resolveImageUrl?: (image: ReleaseImage) => string | undefined
  /** Replace the `<img>` element, for example with `next/image`. */
  renderCover?: (context: {src?: string; alt: string}) => React.ReactNode
  /** Show the track list. Defaults to what the editor chose on the block. */
  showTracklist?: boolean
  /** Link target for cover and title. Beats the value's own `url` field. */
  href?: string
  /**
   * Builds the link from the release when no URL was entered — this is where a
   * site maps its own routing, e.g. `(release) => `/releases/${slugOf(release)}``.
   */
  resolveHref?: (release: ReleaseData) => string | undefined
  /** Link the cover as well as the title. Defaults to `true`. */
  linkCover?: boolean
  /** Replace the `<a>` element, for example with `next/link`. */
  renderLink?: (context: {
    href: string
    className: string
    children: React.ReactNode
  }) => React.ReactNode
  /** Formats the exact release date. Defaults to the ISO date. */
  formatDate?: (date: Date) => string
  /** Reference point for "released" vs "out on". Defaults to the current date. */
  now?: Date
  /** Heading level for the release title. Defaults to `p` — no heading. */
  titleAs?: 'h2' | 'h3' | 'h4' | 'p'
  labels?: ReleaseLabels
}

function statusText(
  status: ReleaseStatus,
  labels: typeof DEFAULT_LABELS,
  formatDate?: (date: Date) => string,
): string {
  const formatted = status.date
    ? (formatDate?.(status.date) ?? status.date.toISOString().slice(0, 10))
    : ''

  if (status.state === 'released') return labels.released(formatted)
  if (status.state === 'upcoming') return labels.upcoming(formatted)
  if (status.state === 'announced') return labels.announced(status.text ?? '')
  return labels.unknown
}

/**
 * Renders a release: cover on one side, title, artist and facts on the other,
 * track list underneath. Tracks that have not been announced yet show a bar
 * instead of a title.
 *
 * The stylesheet only handles structure — colours, fonts and spacing come from
 * your design via CSS custom properties.
 *
 * @public
 */
export function Release(props: ReleaseProps): React.JSX.Element | null {
  const {
    value,
    className,
    injectStyles = true,
    resolveImageUrl,
    renderCover,
    formatDate,
    now,
    titleAs: Title = 'p',
    resolveHref,
    linkCover = true,
    renderLink,
  } = props

  useEffect(() => {
    if (injectStyles) ensureReleaseStyles()
  }, [injectStyles])

  const [mountedAt] = useState(() => new Date())

  const labels = {
    ...DEFAULT_LABELS,
    ...props.labels,
    types: {...DEFAULT_LABELS.types, ...props.labels?.types},
  }

  const release = resolveRelease(value)
  const title = (release.title ?? '').trim()
  const artist = artistNameOf(release)
  if (!title && !artist) return null

  const src = coverUrlOf(release, resolveImageUrl)
  const alt = coverAltOf(release)
  const tracks = usableTracks(release.tracks)
  const showTracklist = props.showTracklist ?? value.showTracklist ?? true
  const href = props.href ?? releaseHref(release, resolveHref)

  const link = (children: React.ReactNode, className: string): React.ReactNode => {
    if (!href) return children
    if (renderLink) return renderLink({href, className, children})

    // Only absolute http(s) links leave the site; relative ones stay in the tab.
    const external = /^https?:\/\//i.test(href)
    return (
      <a
        className={className}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
      >
        {children}
      </a>
    )
  }
  const status = releaseStatus(release, now ?? mountedAt)
  const typeLabel = release.type ? labels.types[release.type] : undefined
  const facts = [typeLabel, (release.label ?? '').trim() || undefined].filter(Boolean)

  return (
    <article
      className={className ? `sgn-release ${className}` : 'sgn-release'}
      data-state={status.state}
      data-type={release.type}
    >
      <div className="sgn-release__head">
        {(src || renderCover) && (
          <div className="sgn-release__cover">
            {(() => {
              const picture = renderCover ? (
                renderCover({src, alt})
              ) : (
                <img src={src} alt={alt} loading="lazy" decoding="async" />
              )
              return linkCover ? link(picture, 'sgn-release__link') : picture
            })()}
          </div>
        )}

        <div className="sgn-release__meta">
          {title && (
            <Title className="sgn-release__title">{link(title, 'sgn-release__link')}</Title>
          )}
          {artist && <p className="sgn-release__artist">{artist}</p>}

          {facts.length > 0 && (
            <p className="sgn-release__facts">
              {facts.map((fact) => (
                <span className="sgn-release__fact" key={fact}>
                  {fact}
                </span>
              ))}
            </p>
          )}

          <p className="sgn-release__status">{statusText(status, labels, formatDate)}</p>
        </div>
      </div>

      {showTracklist && tracks.length > 0 && (
        <ol className="sgn-release__tracks" aria-label={labels.tracklist}>
          {tracks.map((track, index) => {
            const position = index + 1
            const unknown = isUnknownTrack(track)
            const featuring = (track.featuring ?? []).filter((name) => name?.trim())
            const duration = (track.duration ?? '').trim()

            return (
              <li
                className="sgn-release__track"
                key={track._key ?? position}
                data-unknown={unknown}
              >
                {unknown ? (
                  <>
                    <span
                      className="sgn-release__placeholder"
                      style={{width: `${placeholderWidth(position)}%`}}
                      aria-hidden="true"
                    />
                    <span className="sgn-release__sr-only">{labels.unknownTrack}</span>
                  </>
                ) : (
                  <>
                    <span className="sgn-release__track-title">{track.title}</span>
                    {featuring.length > 0 && (
                      <span className="sgn-release__featuring">{labels.featuring(featuring)}</span>
                    )}
                    {track.isSingle && <span className="sgn-release__single">{labels.single}</span>}
                    {duration && <span className="sgn-release__duration">{duration}</span>}
                  </>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </article>
  )
}
