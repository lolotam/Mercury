// @vitest-environment node
import { mkdirSync, rmSync } from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { defaultSiteSettings } from '@/content/defaults'
import { honeypotFieldName } from '@/lib/inquiry-schema'
import { partnerSeeds } from '@/seed/partners'

// These tests run against their own throwaway database and media folder,
// never the development or production data.
const testDirectory = path.resolve(process.cwd(), 'test-data')

const FORBIDDEN = /not allowed/i

// The contact form identifies a visitor by request headers; each test sets its own.
const request = vi.hoisted(() => ({ headers: { 'x-forwarded-for': '203.0.113.1' } as Record<string, string> }))
vi.mock('next/headers', () => ({
  headers: async () => new Headers(request.headers),
}))

const asVisitor = (address: string) => {
  request.headers = { 'x-forwarded-for': address }
}

const publicInquiry = {
  type: 'general' as const,
  name: 'Public Visitor',
  email: 'visitor@example.com',
  message: 'Trying to write straight to the API.',
  status: 'new' as const,
}

const draftPartner = {
  name: 'Draft Partner',
  website: 'https://example.com',
  country: 'Nowhere',
  latitude: 0,
  longitude: 0,
}

function inquiryForm(fields: Record<string, string>): FormData {
  const form = new FormData()
  for (const [name, value] of Object.entries(fields)) form.set(name, value)
  return form
}

const validForm = {
  type: 'partnership',
  name: 'Amira Haddad',
  email: 'amira@example.com',
  message: 'We would like to discuss distribution in Kuwait.',
}

/** The contact form accepts this many inquiries from one visitor, and this many in all, per ten minutes. */
const VISITOR_LIMIT = 5
const SITE_LIMIT = 60

describe('CMS with a fresh database', () => {
  let payload: Payload
  let submitInquiry: typeof import('@/actions/submit-inquiry').submitInquiry

  const idle = { status: 'idle' as const, invalidFields: [], values: {} }
  const countInquiries = async () => (await payload.count({ collection: 'inquiries' })).totalDocs

  /**
   * How much of the site-wide limit this file has used. The limiters live for as long as the
   * module does, so every test that sends a real inquiry goes through `submit` to keep count.
   */
  let siteLimitUsed = 0
  const submit = async (fields: Record<string, string>) => {
    const result = await submitInquiry(idle, inquiryForm(fields))
    // An inquiry that got past both limits used one place, whether or not storing it then worked.
    if (result.status === 'success' || result.status === 'error') siteLimitUsed += 1
    return result
  }

  beforeAll(async () => {
    rmSync(testDirectory, { recursive: true, force: true })
    mkdirSync(testDirectory, { recursive: true })
    process.env.DATABASE_URL = `file:${path.join(testDirectory, 'integration.db')}`
    process.env.MEDIA_DIR = path.join(testDirectory, 'media')
    process.env.PAYLOAD_SECRET = 'integration-test-secret'
    // No mail server here: a developer's own SMTP settings must not make these tests send email.
    delete process.env.SMTP_HOST

    // Imported only now, so the config reads the test locations set above.
    const { default: config } = await import('@/payload.config')
    payload = await getPayload({ config })
    ;({ submitInquiry } = await import('@/actions/submit-inquiry'))
  }, 180_000)

  describe('first start', () => {
    it('seeds every verified partner, each with its logo', async () => {
      const partners = await payload.find({ collection: 'partners', limit: 100, depth: 1 })

      expect(partners.docs.map((partner) => partner.name)).toEqual(partnerSeeds.map((seed) => seed.name))
      for (const partner of partners.docs) {
        expect(partner.logo, `${partner.name} logo`).toMatchObject({
          url: expect.stringContaining('/api/media/file/'),
        })
      }
    })

    it('adds a partner verified later to a database seeded before it, once', async () => {
      const { up } = await import('@/migrations/20261201_135500_add_alinter_partner')
      const args = { payload } as Parameters<typeof up>[0]
      await payload.delete({ collection: 'partners', where: { name: { equals: 'Alinter Group' } } })

      await up(args)
      await up(args)

      const added = await payload.find({ collection: 'partners', where: { name: { equals: 'Alinter Group' } }, depth: 1 })
      expect(added.docs).toHaveLength(1)
      expect(added.docs[0]).toMatchObject({ country: 'United Kingdom', published: true })
      expect(added.docs[0]?.logo).toMatchObject({ url: expect.stringContaining('/api/media/file/') })
    })

    it('seeds the company facts from the built-in defaults', async () => {
      const settings = await payload.findGlobal({ slug: 'site-settings' })

      expect(settings.brandName).toBe(defaultSiteSettings.brandName)
      expect(settings.address).toMatchObject(defaultSiteSettings.address)
      expect(settings.contact).toMatchObject(defaultSiteSettings.contact)
      expect(settings.stats).toMatchObject(defaultSiteSettings.stats)
    })

    it('seeds each core value with the icon chosen for it', async () => {
      const page = await payload.findGlobal({ slug: 'mission-vision-page' })

      expect(page.values?.items?.map((item) => item.icon)).toEqual(['shield', 'cold-chain', 'handshake', 'heart'])
    })

    it('does not seed again, or overwrite an edit, when the server restarts', async () => {
      const { seedIfEmpty } = await import('@/seed')
      const before = await payload.count({ collection: 'partners' })
      await payload.updateGlobal({ slug: 'home-page', data: { hero: { title: 'Edited by the owner' } } })

      await seedIfEmpty(payload)

      const after = await payload.count({ collection: 'partners' })
      const home = await payload.findGlobal({ slug: 'home-page' })
      expect(after.totalDocs).toBe(before.totalDocs)
      expect(home.hero?.title).toBe('Edited by the owner')
    })
  })

  describe('access rules', () => {
    it('refuses to let the public create or read inquiries through the API', async () => {
      await expect(
        payload.create({ collection: 'inquiries', data: publicInquiry, overrideAccess: false }),
      ).rejects.toThrow(FORBIDDEN)
      await expect(payload.find({ collection: 'inquiries', overrideAccess: false })).rejects.toThrow(FORBIDDEN)
    })

    it('lets a signed-in administrator read inquiries', async () => {
      const admin = await payload.create({
        collection: 'users',
        data: { email: 'admin@example.com', password: 'a-long-test-only-password' },
      })
      const inquiry = await payload.create({ collection: 'inquiries', data: publicInquiry })

      const inbox = await payload.find({
        collection: 'inquiries',
        overrideAccess: false,
        user: { ...admin, collection: 'users' },
      })

      expect(inbox.docs.map((doc) => doc.id)).toContain(inquiry.id)
    })

    it('refuses to let the public add a partner', async () => {
      await expect(
        payload.create({ collection: 'partners', data: draftPartner, overrideAccess: false }),
      ).rejects.toThrow(FORBIDDEN)
    })

    it('shows the public only published partners', async () => {
      const draft = await payload.create({
        collection: 'partners',
        data: { ...draftPartner, published: false },
      })

      try {
        const visible = await payload.find({ collection: 'partners', limit: 100, overrideAccess: false })
        const everything = await payload.find({ collection: 'partners', limit: 100 })

        expect(visible.docs.map((partner) => partner.name)).not.toContain(draftPartner.name)
        expect(everything.docs.map((partner) => partner.name)).toContain(draftPartner.name)
      } finally {
        await payload.delete({ collection: 'partners', id: draft.id })
      }
    })

    it('rejects a partner website that is not an http or https address', async () => {
      await expect(
        payload.create({
          collection: 'partners',
          data: { ...draftPartner, name: 'Bad Link', website: 'javascript:alert(1)' },
        }),
      ).rejects.toThrow(/website/i)
    })

    it('keeps the inquiry recipient address out of public reads of the site settings', async () => {
      await payload.updateGlobal({ slug: 'site-settings', data: { inquiryRecipient: 'owner@example.com' } })

      const publicSettings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
      const adminSettings = await payload.findGlobal({ slug: 'site-settings' })

      expect(publicSettings.inquiryRecipient).toBeUndefined()
      expect(adminSettings.inquiryRecipient).toBe('owner@example.com')
    })
  })

  describe('contact form', () => {
    it('stores a valid inquiry as new', async () => {
      asVisitor('203.0.113.10')
      const email = 'stored-as-new@example.com'

      const result = await submit({ ...validForm, email })

      const stored = await payload.find({ collection: 'inquiries', where: { email: { equals: email } } })
      expect(result.status).toBe('success')
      expect(stored.docs).toHaveLength(1)
      expect(stored.docs[0]).toMatchObject({ status: 'new', type: 'partnership', name: validForm.name })
    })

    it('neither stores nor counts a bot post, while answering as if it worked', async () => {
      asVisitor('203.0.113.11')
      const before = await countInquiries()
      // Not through `submit`: these use none of the site-wide limit.
      const fromBot = () =>
        submitInquiry(idle, inquiryForm({ ...validForm, [honeypotFieldName]: 'filled by a bot' }))

      // One more than a visitor is allowed, all from the same address.
      for (let attempt = 0; attempt <= VISITOR_LIMIT; attempt += 1) {
        expect((await fromBot()).status).toBe('success')
      }
      const fromAPersonAtThatAddress = await submit(validForm)

      expect(fromAPersonAtThatAddress.status).toBe('success')
      expect(await countInquiries()).toBe(before + 1)
    })

    it('refuses an invalid inquiry, names the bad field and hands back what was typed', async () => {
      asVisitor('203.0.113.12')
      const before = await countInquiries()

      const result = await submit({ ...validForm, email: 'not-an-email' })

      expect(result).toMatchObject({
        status: 'invalid',
        invalidFields: ['email'],
        values: { name: validForm.name, email: 'not-an-email' },
      })
      expect(await countInquiries()).toBe(before)
    })

    it('limits one visitor to five inquiries, then refuses without storing', async () => {
      asVisitor('203.0.113.13')
      const before = await countInquiries()

      for (let attempt = 0; attempt < VISITOR_LIMIT; attempt += 1) {
        expect((await submit(validForm)).status).toBe('success')
      }
      const oneTooMany = await submit(validForm)

      expect(oneTooMany).toMatchObject({ status: 'rate-limited', values: { name: validForm.name } })
      expect(await countInquiries()).toBe(before + VISITOR_LIMIT)
    })

    it('does not count mistyped submissions against the visitor', async () => {
      asVisitor('203.0.113.14')

      for (let attempt = 0; attempt <= VISITOR_LIMIT; attempt += 1) {
        expect((await submit({ ...validForm, message: 'short' })).status).toBe('invalid')
      }
      const corrected = await submit(validForm)

      expect(corrected.status).toBe('success')
    })

    it('recognises a visitor by the address Cloudflare reports, whatever the forwarded list says', async () => {
      const fromCloudflareVisitor = (forwarded: string) => {
        request.headers = { 'cf-connecting-ip': '198.51.100.7', 'x-forwarded-for': forwarded }
        return submit(validForm)
      }

      for (let attempt = 0; attempt < VISITOR_LIMIT; attempt += 1) {
        expect((await fromCloudflareVisitor(`192.0.2.${attempt}`)).status).toBe('success')
      }

      expect((await fromCloudflareVisitor('192.0.2.200')).status).toBe('rate-limited')
    })

    it('recognises a visitor by the first address of a forwarded list', async () => {
      const throughProxy = (proxy: string) => {
        asVisitor(`198.51.100.8, ${proxy}`)
        return submit(validForm)
      }

      for (let attempt = 0; attempt < VISITOR_LIMIT; attempt += 1) {
        expect((await throughProxy(`10.0.0.${attempt}`)).status).toBe('success')
      }

      expect((await throughProxy('10.0.0.200')).status).toBe('rate-limited')
    })

    it('caps the whole site at sixty inquiries, however many addresses they come from', async () => {
      let visitors = 0
      const fromNewVisitor = () => {
        visitors += 1
        asVisitor(`198.18.0.${visitors}`)
        return submit(validForm)
      }

      while (siteLimitUsed < SITE_LIMIT) {
        expect((await fromNewVisitor()).status).toBe('success')
      }
      const before = await countInquiries()
      const oneTooMany = await fromNewVisitor()

      expect(oneTooMany.status).toBe('rate-limited')
      expect(await countInquiries()).toBe(before)
    }, 120_000)
  })
})
