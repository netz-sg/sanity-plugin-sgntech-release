import type {
  ReleaseData,
  ReleaseEmbedValue,
  ReleaseImage,
  ReleaseStatus,
  ReleaseTrack,
} from './types'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Merges the two ways a block can carry its data: a referenced release document
 * wins, inline fields are the fallback. Fields the reference leaves empty are
 * filled in from the block, so an editor can override a single value locally.
 *
 * @public
 */
export function resolveRelease(value: ReleaseEmbedValue | undefined): ReleaseData {
  if (!value) return {}
  const referenced = value.release
  if (!referenced) return value

  return {
    ...value,
    ...Object.fromEntries(
      Object.entries(referenced).filter(([, entry]) => entry !== undefined && entry !== null),
    ),
  }
}

/**
 * The artist's name, taken from the referenced artist document when there is
 * one and from the plain text field otherwise.
 *
 * @public
 */
export function artistNameOf(release: ReleaseData | undefined): string {
  const referenced = release?.artist
  const fromReference = referenced?.name ?? referenced?.title ?? ''
  return (fromReference || release?.artistName || '').trim()
}

/**
 * Derives whether a release is out, coming or merely announced. Nothing is
 * stored — the moment the date passes, every article says "released" without
 * anyone touching the document.
 *
 * @public
 */
export function releaseStatus(release: ReleaseData | undefined, now: Date): ReleaseStatus {
  const raw = (release?.releaseDate ?? '').trim()
  const text = (release?.releaseDateText ?? '').trim()

  if (ISO_DATE.test(raw)) {
    const date = new Date(`${raw}T00:00:00Z`)
    if (!Number.isNaN(date.getTime())) {
      // Compare by day: a release that comes out today counts as released.
      const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
      return {
        state: date.getTime() <= today.getTime() ? 'released' : 'upcoming',
        date,
        text: text || undefined,
      }
    }
  }

  if (text) return {state: 'announced', text}
  if (raw) return {state: 'announced', text: raw}
  return {state: 'unknown'}
}

/**
 * Fills in the track numbers and drops entries that hold nothing at all.
 *
 * @public
 */
export function usableTracks(tracks: ReleaseTrack[] | undefined): ReleaseTrack[] {
  if (!Array.isArray(tracks)) return []
  return tracks.filter((track) => Boolean(track?.title?.trim()) || track?.unknown === true)
}

/**
 * True when a track's title is still under wraps.
 *
 * @public
 */
export function isUnknownTrack(track: ReleaseTrack | undefined): boolean {
  if (!track) return true
  return track.unknown === true || !track.title?.trim()
}

/**
 * Width of the placeholder bar for an unknown track, in percent.
 *
 * Derived from the track's position so server and browser render the same bar —
 * a random width would differ between the two and break hydration.
 *
 * @public
 */
export function placeholderWidth(position: number, seed = 0): number {
  const mixed = Math.abs(Math.round(position) * 2654435761 + seed * 40503) % 1000
  return 45 + (mixed % 45)
}

/**
 * How many tracks are already known, and how many there are in total.
 *
 * @public
 */
export function trackProgress(tracks: ReleaseTrack[] | undefined): {known: number; total: number} {
  const usable = usableTracks(tracks)
  return {
    known: usable.filter((track) => !isUnknownTrack(track)).length,
    total: usable.length,
  }
}

/**
 * The cover URL. Prefers a Sanity image — pass `resolveImageUrl` to build it
 * with your own image pipeline — and falls back to an external URL.
 *
 * @public
 */
export function coverUrlOf(
  release: ReleaseData | undefined,
  resolveImageUrl?: (image: ReleaseImage) => string | undefined,
): string | undefined {
  const cover = release?.cover
  if (cover) {
    const resolved = resolveImageUrl?.(cover)
    if (resolved) return resolved
    if (cover.asset?.url) return cover.asset.url
  }
  return (release?.coverUrl ?? '').trim() || undefined
}

/**
 * The slug of a release, whether it comes as a plain string or as Sanity's
 * `{current}` object.
 *
 * @public
 */
export function slugOf(release: ReleaseData | undefined): string {
  const slug = release?.slug
  if (typeof slug === 'string') return slug.trim()
  if (slug && typeof slug === 'object' && typeof slug.current === 'string') {
    return slug.current.trim()
  }
  return ''
}

/**
 * Where the release block links to. An explicit URL wins; otherwise
 * `resolveHref` builds one — that is where a Studio maps its own routing, since
 * a plugin cannot know how a site is organized.
 *
 * @public
 */
export function releaseHref(
  release: ReleaseData | undefined,
  resolveHref?: (release: ReleaseData) => string | undefined,
): string | undefined {
  const explicit = (release?.url ?? '').trim()
  if (explicit) return explicit
  if (!release) return undefined
  return resolveHref?.(release)?.trim() || undefined
}

/**
 * Alt text of the cover, falling back to the asset's own alt text and finally to
 * a description built from title and artist.
 *
 * @public
 */
export function coverAltOf(release: ReleaseData | undefined): string {
  const own = (release?.cover?.alt ?? '').trim()
  if (own) return own

  const fromAsset = (release?.cover?.asset?.altText ?? '').trim()
  if (fromAsset) return fromAsset

  const title = (release?.title ?? '').trim()
  const artist = artistNameOf(release)
  if (title && artist) return `${title} by ${artist}`
  return title || ''
}
