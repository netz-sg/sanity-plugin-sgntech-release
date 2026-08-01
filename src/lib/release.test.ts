import {describe, expect, it} from 'vitest'

import {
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
} from './release'

const NOW = new Date('2026-08-01T10:00:00Z')

describe('releaseStatus', () => {
  it('calls a past date released', () => {
    const status = releaseStatus({releaseDate: '2022-04-29'}, NOW)
    expect(status.state).toBe('released')
    expect(status.date?.toISOString().slice(0, 10)).toBe('2022-04-29')
  })

  it('counts release day itself as released', () => {
    expect(releaseStatus({releaseDate: '2026-08-01'}, NOW).state).toBe('released')
  })

  it('calls a future date upcoming', () => {
    expect(releaseStatus({releaseDate: '2027-03-05'}, NOW).state).toBe('upcoming')
  })

  it('falls back to the rough date when there is no exact one', () => {
    expect(releaseStatus({releaseDateText: 'Spring 2027'}, NOW)).toEqual({
      state: 'announced',
      text: 'Spring 2027',
    })
  })

  it('keeps the rough date next to an exact one', () => {
    expect(releaseStatus({releaseDate: '2027-03-05', releaseDateText: 'Spring 2027'}, NOW)).toEqual(
      {
        state: 'upcoming',
        date: new Date('2027-03-05T00:00:00Z'),
        text: 'Spring 2027',
      },
    )
  })

  it('treats an unparseable date as a rough one instead of dropping it', () => {
    expect(releaseStatus({releaseDate: 'summer 2027'}, NOW)).toEqual({
      state: 'announced',
      text: 'summer 2027',
    })
  })

  it('reports nothing known', () => {
    expect(releaseStatus({}, NOW)).toEqual({state: 'unknown'})
    expect(releaseStatus(undefined, NOW)).toEqual({state: 'unknown'})
  })
})

describe('resolveRelease', () => {
  it('prefers the referenced document', () => {
    const merged = resolveRelease({
      title: 'Inline title',
      release: {title: 'Referenced title', artistName: 'Band'},
    })
    expect(merged.title).toBe('Referenced title')
    expect(merged.artistName).toBe('Band')
  })

  it('keeps inline values the reference does not provide', () => {
    const merged = resolveRelease({label: 'Inline label', release: {title: 'Referenced'}})
    expect(merged.label).toBe('Inline label')
  })

  it('uses the inline fields when nothing is referenced', () => {
    expect(resolveRelease({title: 'Inline'}).title).toBe('Inline')
    expect(resolveRelease(undefined)).toEqual({})
  })
})

describe('artistNameOf', () => {
  it('prefers the referenced artist document', () => {
    expect(artistNameOf({artist: {name: 'Referenced'}, artistName: 'Typed'})).toBe('Referenced')
  })

  it('accepts documents that call it title instead of name', () => {
    expect(artistNameOf({artist: {title: 'Referenced'}})).toBe('Referenced')
  })

  it('falls back to the plain text field', () => {
    expect(artistNameOf({artist: null, artistName: ' Typed '})).toBe('Typed')
    expect(artistNameOf({})).toBe('')
  })
})

describe('tracks', () => {
  const tracks = [
    {_key: 'a', title: 'Known one'},
    {_key: 'b', unknown: true},
    {_key: 'c', title: '   '},
    {_key: 'd', title: 'Known two', isSingle: true},
    {_key: 'e'},
  ]

  it('keeps titled and explicitly unknown tracks, drops empty rows', () => {
    expect(usableTracks(tracks).map((track) => track._key)).toEqual(['a', 'b', 'd'])
    expect(usableTracks(undefined)).toEqual([])
  })

  it('recognizes tracks without a title as unknown', () => {
    expect(isUnknownTrack({unknown: true})).toBe(true)
    expect(isUnknownTrack({title: '  '})).toBe(true)
    expect(isUnknownTrack({title: 'Song'})).toBe(false)
    expect(isUnknownTrack(undefined)).toBe(true)
  })

  it('counts how much of the tracklist is public', () => {
    expect(trackProgress(tracks)).toEqual({known: 2, total: 3})
  })
})

describe('placeholderWidth', () => {
  it('stays inside a sensible range', () => {
    for (let position = 1; position <= 30; position++) {
      const width = placeholderWidth(position)
      expect(width).toBeGreaterThanOrEqual(45)
      expect(width).toBeLessThan(90)
    }
  })

  it('is stable for the same position — server and browser must agree', () => {
    expect(placeholderWidth(7)).toBe(placeholderWidth(7))
  })

  it('varies between positions, so the bars do not look printed', () => {
    const widths = new Set([1, 2, 3, 4, 5, 6].map((position) => placeholderWidth(position)))
    expect(widths.size).toBeGreaterThan(1)
  })
})

describe('cover', () => {
  it('prefers a resolver over the asset url', () => {
    expect(
      coverUrlOf({cover: {asset: {url: 'https://cdn/a.jpg'}}}, () => 'https://cdn/custom.jpg'),
    ).toBe('https://cdn/custom.jpg')
  })

  it('falls back to the asset url, then to the external one', () => {
    expect(coverUrlOf({cover: {asset: {url: 'https://cdn/a.jpg'}}})).toBe('https://cdn/a.jpg')
    expect(coverUrlOf({coverUrl: 'https://press/cover.jpg'})).toBe('https://press/cover.jpg')
    expect(coverUrlOf({})).toBeUndefined()
  })

  it('builds alt text from title and artist when none was entered', () => {
    expect(coverAltOf({title: 'Zeit', artistName: 'Rammstein'})).toBe('Zeit by Rammstein')
    expect(coverAltOf({cover: {alt: 'Own text'}, title: 'Zeit'})).toBe('Own text')
    expect(coverAltOf({cover: {asset: {altText: 'From the library'}}})).toBe('From the library')
    expect(coverAltOf({})).toBe('')
  })
})

describe('slugOf', () => {
  it('reads both slug shapes', () => {
    expect(slugOf({slug: {current: 'zeit'}})).toBe('zeit')
    expect(slugOf({slug: 'zeit'})).toBe('zeit')
    expect(slugOf({})).toBe('')
  })
})

describe('releaseHref', () => {
  it('prefers the url entered in the Studio', () => {
    expect(
      releaseHref({url: 'https://example.com/a', slug: {current: 'zeit'}}, () => '/releases/zeit'),
    ).toBe('https://example.com/a')
  })

  it('falls back to the resolver, which knows the site routing', () => {
    expect(releaseHref({slug: {current: 'zeit'}}, (r) => `/releases/${slugOf(r)}`)).toBe(
      '/releases/zeit',
    )
  })

  it('stays undefined when neither is available', () => {
    expect(releaseHref({slug: {current: 'zeit'}})).toBeUndefined()
    expect(releaseHref({}, () => '')).toBeUndefined()
    expect(releaseHref(undefined, () => '/x')).toBeUndefined()
  })
})
