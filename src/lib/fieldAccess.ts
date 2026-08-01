function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * Trimmed string value of a field on an unknown object — anything else counts as
 * empty. Used where Sanity hands over loosely typed preview and validation data.
 *
 * @public
 */
export function stringField(source: unknown, key: string): string {
  if (!isRecord(source)) return ''
  const value = source[key]
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Boolean value of a field on an unknown object.
 *
 * @public
 */
export function booleanField(source: unknown, key: string): boolean {
  if (!isRecord(source)) return false
  return source[key] === true
}

/**
 * Array value of a field on an unknown object, empty when there is none.
 *
 * @public
 */
export function arrayField(source: unknown, key: string): unknown[] {
  if (!isRecord(source)) return []
  const value = source[key]
  return Array.isArray(value) ? value : []
}
