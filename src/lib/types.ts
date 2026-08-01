/**
 * Kind of release.
 *
 * @public
 */
export type ReleaseType = 'album' | 'ep' | 'single' | 'compilation' | 'live'

/**
 * One track of a release. A track is either known — then it has a title — or
 * still unannounced, in which case it only holds its position.
 *
 * @public
 */
export interface ReleaseTrack {
  _key?: string
  _type?: string
  /** Title of the track. Empty while the track is still unknown. */
  title?: string
  /** Guest artists, kept apart from the title so they can be styled and queried. */
  featuring?: string[]
  /** Running time as written by the editor, e.g. `3:42`. */
  duration?: string
  /** Marks a track that has already been released as a single. */
  isSingle?: boolean
  /** The title is not public yet. */
  unknown?: boolean
}

/**
 * A Sanity image asset reference as it comes back from GROQ.
 *
 * @public
 */
export interface ReleaseImage {
  _type?: string
  asset?: {_id?: string; _ref?: string; url?: string; altText?: string | null}
  alt?: string
  hotspot?: {x: number; y: number; height: number; width: number}
  crop?: {top: number; bottom: number; left: number; right: number}
}

/**
 * Everything the renderer needs about a release, no matter whether it came from
 * a referenced document or was typed into the block.
 *
 * @public
 */
export interface ReleaseData {
  _id?: string
  _type?: string
  title?: string
  /** Artist as plain text. */
  artistName?: string
  /** Dereferenced artist document, when the Studio is configured for one. */
  artist?: {name?: string; title?: string} | null
  cover?: ReleaseImage
  /** Cover hosted elsewhere, e.g. a press image. */
  coverUrl?: string
  type?: ReleaseType
  label?: string
  /** Exact release date, `YYYY-MM-DD`. */
  releaseDate?: string
  /** Imprecise date, e.g. `Spring 2027` — used when no exact date exists yet. */
  releaseDateText?: string
  tracks?: ReleaseTrack[]
  /** Link to the release's own page. Beats whatever `resolveHref` returns. */
  url?: string
  /** Slug of the release document, for building the link with `resolveHref`. */
  slug?: {current?: string} | string
}

/**
 * The value stored by this plugin's `releaseEmbed` block: either a reference to
 * a release document or the same fields typed inline.
 *
 * @public
 */
export interface ReleaseEmbedValue extends ReleaseData {
  _key?: string
  /** Dereferenced release document. */
  release?: ReleaseData | null
  /** Show the tracklist in this particular embed. Defaults to `true`. */
  showTracklist?: boolean
}

/**
 * Publication state, derived from the date rather than stored.
 *
 * - `released` — the date has passed.
 * - `upcoming` — an exact date in the future.
 * - `announced` — only an imprecise date is known.
 * - `unknown` — no date at all.
 *
 * @public
 */
export type ReleaseState = 'released' | 'upcoming' | 'announced' | 'unknown'

/**
 * Result of {@link releaseStatus}.
 *
 * @public
 */
export interface ReleaseStatus {
  state: ReleaseState
  /** The exact date, when there is one. */
  date?: Date
  /** The imprecise date as written by the editor. */
  text?: string
}
