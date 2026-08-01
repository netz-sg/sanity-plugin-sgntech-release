/**
 * Structural CSS for the release block: the two-column frame, the track list and
 * the placeholder bars.
 *
 * No colours, no fonts, no borders — everything inherits from the page, and
 * every value worth changing is a custom property. All selectors are single
 * classes, so your own stylesheet overrides them without `!important`.
 *
 * @public
 */
export const releaseStyles = `
.sgn-release {
  --sgn-release-cover-width: 12rem;
  --sgn-release-gap: 1.25rem;
  --sgn-release-radius: 0;
  --sgn-release-breakpoint: 30rem;
  --sgn-release-meta-gap: 0.35rem;
  --sgn-release-track-gap: 0.35rem;
  --sgn-release-meta-size: 0.875em;
  --sgn-release-meta-opacity: 0.75;
  --sgn-release-placeholder: color-mix(in srgb, currentColor 18%, transparent);
  --sgn-release-placeholder-height: 0.7em;

  margin: 0;
  color: inherit;
  font: inherit;
}

.sgn-release__head {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sgn-release-gap);
  align-items: flex-start;
}

.sgn-release__cover {
  flex: 0 0 var(--sgn-release-cover-width);
  max-width: 100%;
}

.sgn-release__cover img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: var(--sgn-release-radius);
  background-color: color-mix(in srgb, currentColor 8%, transparent);
}

.sgn-release__meta {
  flex: 1 1 var(--sgn-release-breakpoint);
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--sgn-release-meta-gap);
}

.sgn-release__title {
  margin: 0;
  font-size: inherit;
  font-weight: inherit;
}

.sgn-release__artist {
  margin: 0;
}

.sgn-release__link {
  color: inherit;
  text-decoration: none;
}

.sgn-release__link:hover,
.sgn-release__link:focus-visible {
  text-decoration: underline;
}

.sgn-release__cover .sgn-release__link {
  display: block;
}

.sgn-release__facts {
  margin: 0;
  font-size: var(--sgn-release-meta-size);
  opacity: var(--sgn-release-meta-opacity);
}

.sgn-release__fact + .sgn-release__fact::before {
  content: ' · ';
}

.sgn-release__status {
  margin: 0;
  font-size: var(--sgn-release-meta-size);
}

.sgn-release__tracks {
  margin: var(--sgn-release-gap) 0 0;
  padding-inline-start: 2.2em;
  display: flex;
  flex-direction: column;
  gap: var(--sgn-release-track-gap);
}

.sgn-release__track {
  min-width: 0;
}

.sgn-release__track-title {
  overflow-wrap: anywhere;
}

.sgn-release__featuring,
.sgn-release__duration,
.sgn-release__single {
  font-size: var(--sgn-release-meta-size);
  opacity: var(--sgn-release-meta-opacity);
  margin-inline-start: 0.5em;
}

/* Screen readers get the words a sighted reader gets from the bar. */
.sgn-release__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* Unknown track: a bar instead of a title. The width comes from the position,
   so server and browser agree. */
.sgn-release__placeholder {
  display: inline-block;
  vertical-align: middle;
  height: var(--sgn-release-placeholder-height);
  border-radius: 0.15em;
  background: var(--sgn-release-placeholder);
}
`

const STYLE_ELEMENT_ID = 'sgn-release-styles'

/**
 * Adds {@link releaseStyles} to the document once. Called automatically unless
 * you pass `injectStyles={false}` and ship the CSS yourself.
 *
 * @public
 */
export function ensureReleaseStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ELEMENT_ID)) return

  const style = document.createElement('style')
  style.id = STYLE_ELEMENT_ID
  style.textContent = releaseStyles
  document.head.appendChild(style)
}
