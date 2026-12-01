import { describe, expect, it } from 'vitest'

import { fillDefaults } from '@/lib/fill-defaults'
import { inquirySchema } from '@/lib/inquiry-schema'
import { createRateLimiter } from '@/lib/rate-limit'

describe('fillDefaults', () => {
  const defaults = {
    title: 'Default title',
    count: 10,
    hero: { label: 'Default label', body: 'Default body' },
    items: [{ title: 'First', body: 'First body' }],
  }

  it('returns the defaults when there is no stored document', () => {
    expect(fillDefaults(defaults, undefined)).toEqual(defaults)
    expect(fillDefaults(defaults, null)).toEqual(defaults)
  })

  it('takes stored values and falls back per field for blank ones', () => {
    const merged = fillDefaults(defaults, {
      title: 'Edited title',
      count: 12,
      hero: { label: '   ', body: 'Edited body' },
    })

    expect(merged).toEqual({
      title: 'Edited title',
      count: 12,
      hero: { label: 'Default label', body: 'Edited body' },
      items: defaults.items,
    })
  })

  it('accepts a stored 0 as a real number rather than a blank', () => {
    expect(fillDefaults(defaults, { count: 0 }).count).toBe(0)
  })

  it('ignores stored values of the wrong type', () => {
    expect(fillDefaults(defaults, { title: 42, count: 'many', hero: 'nope' })).toEqual(defaults)
  })

  it('keeps a stored list as the editor wrote it, without borrowing text from the defaults', () => {
    const merged = fillDefaults(defaults, { items: [{ title: 'Only a title' }, { body: 'Only a body' }] })

    expect(merged.items).toEqual([
      { title: 'Only a title', body: '' },
      { title: '', body: 'Only a body' },
    ])
  })

  it('falls back to the default list when the stored list is empty', () => {
    expect(fillDefaults(defaults, { items: [] }).items).toEqual(defaults.items)
  })

  it('drops keys the site does not know about, such as database ids', () => {
    const merged = fillDefaults(defaults, { id: 7, items: [{ id: 'abc', title: 'T', body: 'B' }] })

    expect(merged).not.toHaveProperty('id')
    expect(merged.items[0]).toEqual({ title: 'T', body: 'B' })
  })
})

describe('inquirySchema', () => {
  const valid = {
    type: 'partnership',
    name: 'Amira Haddad',
    email: 'amira@example.com',
    message: 'We would like to discuss distribution in Kuwait.',
  }

  it('accepts the required fields alone', () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true)
  })

  it('trims text and turns blank optional fields into undefined', () => {
    const parsed = inquirySchema.parse({ ...valid, name: '  Amira Haddad  ', company: '   ', phone: '' })

    expect(parsed.name).toBe('Amira Haddad')
    expect(parsed.company).toBeUndefined()
    expect(parsed.phone).toBeUndefined()
  })

  it.each([
    ['an unknown inquiry type', { type: 'spam' }, 'type'],
    ['a one-letter name', { name: 'A' }, 'name'],
    ['a malformed email', { email: 'not-an-email' }, 'email'],
    ['a message under 10 characters', { message: 'Hi' }, 'message'],
    ['a message over 4000 characters', { message: 'x'.repeat(4001) }, 'message'],
    ['a company name over 160 characters', { company: 'x'.repeat(161) }, 'company'],
  ])('rejects %s and names the field', (_case, change, field) => {
    const result = inquirySchema.safeParse({ ...valid, ...change })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path[0])).toContain(field)
  })

  it('accepts values exactly at each length limit', () => {
    const atLimits = {
      ...valid,
      name: 'x'.repeat(120),
      company: 'x'.repeat(160),
      phone: '1'.repeat(40),
      country: 'x'.repeat(80),
      message: 'x'.repeat(4000),
    }

    expect(inquirySchema.safeParse(atLimits).success).toBe(true)
  })

  it('accepts an email with stray spaces around it, as phone keyboards add, and trims them', () => {
    expect(inquirySchema.parse({ ...valid, email: ' amira@example.com ' }).email).toBe('amira@example.com')
  })

  it('rejects a message that is only spaces', () => {
    const result = inquirySchema.safeParse({ ...valid, message: ' '.repeat(30) })

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['message'])
  })

  it('rejects a submission with missing required fields', () => {
    const result = inquirySchema.safeParse({ type: 'general' })

    expect(result.error?.issues.map((issue) => issue.path[0]).sort()).toEqual(['email', 'message', 'name'])
  })
})

describe('createRateLimiter', () => {
  const WINDOW = 60_000

  it('allows hits up to the limit and blocks the next one', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: WINDOW })

    expect(limiter.tryConsume('a', 0)).toBe(true)
    expect(limiter.tryConsume('a', 1)).toBe(true)
    expect(limiter.tryConsume('a', 2)).toBe(false)
  })

  it('counts each key separately', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: WINDOW })

    expect(limiter.tryConsume('a', 0)).toBe(true)
    expect(limiter.tryConsume('b', 0)).toBe(true)
  })

  it('refuses new keys once its table is full, and takes them again when old ones expire', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: WINDOW, maxKeys: 2 })

    expect(limiter.tryConsume('a', 0)).toBe(true)
    expect(limiter.tryConsume('b', 0)).toBe(true)
    expect(limiter.tryConsume('c', 1)).toBe(false)
    expect(limiter.tryConsume('a', 2)).toBe(true)
    expect(limiter.tryConsume('c', WINDOW)).toBe(true)
  })

  it('allows a blocked key again once its window has passed', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: WINDOW })

    limiter.tryConsume('a', 0)
    expect(limiter.tryConsume('a', WINDOW - 1)).toBe(false)
    expect(limiter.tryConsume('a', WINDOW)).toBe(true)
  })
})
