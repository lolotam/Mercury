type PlainObject = Record<string, unknown>

function isPlainObject(value: unknown): value is PlainObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A copy of `template` with every string emptied and every number zeroed. */
function blankOf<T>(template: T): T {
  if (Array.isArray(template)) return [] as T
  if (isPlainObject(template)) {
    return Object.fromEntries(
      Object.entries(template).map(([key, value]) => [key, blankOf(value)]),
    ) as T
  }
  if (typeof template === 'string') return '' as T
  if (typeof template === 'number') return 0 as T
  return template
}

/**
 * Returns an object shaped exactly like `defaults`, taking each value from
 * `source` when it is present and falling back to the default otherwise.
 *
 * - Blank or non-string values fall back for string fields.
 * - A missing or empty array falls back to the default array as a whole;
 *   a non-empty array is kept, with each item shaped like the first default
 *   item (its missing strings become empty, never another item's text).
 * - Keys that exist only in `source` are dropped.
 */
export function fillDefaults<T>(defaults: T, source: unknown): T {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(source) || source.length === 0) return defaults
    const template: unknown = defaults[0]
    if (template === undefined) return source as T
    const blank = blankOf(template)
    return source.map((item) => fillDefaults(blank, item)) as T
  }

  if (isPlainObject(defaults)) {
    const record = isPlainObject(source) ? source : {}
    return Object.fromEntries(
      Object.entries(defaults).map(([key, value]) => [key, fillDefaults(value, record[key])]),
    ) as T
  }

  if (typeof defaults === 'string') {
    return typeof source === 'string' && source.trim().length > 0 ? (source as T) : defaults
  }

  if (typeof defaults === 'number') {
    return typeof source === 'number' && Number.isFinite(source) ? (source as T) : defaults
  }

  return defaults
}
