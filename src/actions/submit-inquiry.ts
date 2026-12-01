'use server'

import config from '@payload-config'
import { headers } from 'next/headers'
import { getPayload, type Payload } from 'payload'

import {
  honeypotFieldName,
  inquirySchema,
  type InquiryField,
  type InquiryInput,
} from '../lib/inquiry-schema'
import { createRateLimiter } from '../lib/rate-limit'

export type InquiryFormStatus = 'idle' | 'success' | 'invalid' | 'rate-limited' | 'error'

export interface InquiryFormState {
  status: InquiryFormStatus
  /** Fields that failed validation, when status is `invalid`. */
  invalidFields: InquiryField[]
  /** What the visitor typed, returned on failure so the form is not emptied. */
  values: InquiryFormValues
}

export type InquiryFormValues = Partial<Record<InquiryField, string>>

const TEN_MINUTES = 10 * 60 * 1000

/** Per visitor, identified by the address the proxy reports. */
const visitorLimiter = createRateLimiter({ limit: 5, windowMs: TEN_MINUTES })

/**
 * For the whole site. The visitor address comes from request headers, which only a
 * trusted proxy (Cloudflare, Traefik) makes reliable; this cap holds even when someone
 * reaches the server directly and makes addresses up.
 */
const siteLimiter = createRateLimiter({ limit: 60, windowMs: TEN_MINUTES })

const formFields: InquiryField[] = [
  'type',
  'name',
  'company',
  'email',
  'phone',
  'country',
  'message',
]

async function getClientKey(): Promise<string> {
  const requestHeaders = await headers()
  const forwarded = requestHeaders.get('cf-connecting-ip') ?? requestHeaders.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || 'unknown'
}

function readFormValues(formData: FormData): InquiryFormValues {
  const values: InquiryFormValues = {}
  for (const field of formFields) {
    const value = formData.get(field)
    if (typeof value === 'string') values[field] = value
  }
  return values
}

function formatInquiryEmail(inquiry: InquiryInput): string {
  return [
    `Type: ${inquiry.type}`,
    `Name: ${inquiry.name}`,
    `Company: ${inquiry.company ?? '-'}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone ?? '-'}`,
    `Country: ${inquiry.country ?? '-'}`,
    '',
    inquiry.message,
  ].join('\n')
}

/** Emails the inquiry when SMTP and a recipient are configured. Never throws. */
async function notifyByEmail(payload: Payload, inquiry: InquiryInput): Promise<void> {
  if (!process.env.SMTP_HOST) return

  try {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    if (!settings.inquiryRecipient) return

    await payload.sendEmail({
      to: settings.inquiryRecipient,
      replyTo: inquiry.email,
      subject: `Website inquiry (${inquiry.type}) from ${inquiry.name}`,
      text: formatInquiryEmail(inquiry),
    })
  } catch (error) {
    // The inquiry is already stored; a mail failure must not fail the submission.
    payload.logger.error({ err: error, msg: 'Inquiry: stored, but the notification email failed.' })
  }
}

export async function submitInquiry(
  _previous: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  // Bots fill every field; real visitors never see this one. Answer as if it worked.
  if (formData.get(honeypotFieldName)) return { status: 'success', invalidFields: [], values: {} }

  const values = readFormValues(formData)

  // Checked before the limits: correcting a mistyped field must not use up the visitor's tries.
  const parsed = inquirySchema.safeParse(values)
  if (!parsed.success) {
    const invalidFields = [
      ...new Set(parsed.error.issues.map((issue) => issue.path[0] as InquiryField)),
    ]
    return { status: 'invalid', invalidFields, values }
  }

  if (!visitorLimiter.tryConsume(await getClientKey()) || !siteLimiter.tryConsume('site')) {
    return { status: 'rate-limited', invalidFields: [], values }
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({ collection: 'inquiries', data: { ...parsed.data, status: 'new' } })
    await notifyByEmail(payload, parsed.data)
    return { status: 'success', invalidFields: [], values: {} }
  } catch (error) {
    console.error('Inquiry: could not be stored.', error)
    return { status: 'error', invalidFields: [], values }
  }
}
