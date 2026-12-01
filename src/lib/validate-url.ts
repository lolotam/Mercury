type ValidationResult = true | string

/** Payload field validator: a full http or https address is required. */
export function requireHttpUrl(value: unknown): ValidationResult {
  if (typeof value !== 'string' || value.length === 0) return 'A web address is required.'
  // The slashes are checked by hand: `new URL('https:example.com')` is accepted by the parser.
  if (!/^https?:\/\//i.test(value)) return 'Use an address that starts with http:// or https://'
  try {
    new URL(value)
    return true
  } catch {
    return 'Enter a full address, for example https://example.com'
  }
}

/** Payload field validator: empty is fine; anything entered must be an http or https address. */
export function optionalHttpUrl(value: unknown): ValidationResult {
  return value === undefined || value === null || value === '' ? true : requireHttpUrl(value)
}
