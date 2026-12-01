import { z } from 'zod'

export const inquiryTypes = ['partnership', 'supply', 'general'] as const

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value.length > 0 ? value : undefined))
    .optional()

export const inquirySchema = z.object({
  type: z.enum(inquiryTypes),
  name: z.string().trim().min(2).max(120),
  company: optionalText(160),
  email: z.string().trim().pipe(z.email().max(254)),
  phone: optionalText(40),
  country: optionalText(80),
  message: z.string().trim().min(10).max(4000),
})

export type InquiryInput = z.infer<typeof inquirySchema>

export type InquiryField = keyof InquiryInput

/**
 * Name of the hidden form field that real visitors never fill in. It is deliberately
 * not a name browsers or password managers autofill, which would discard a real inquiry.
 */
export const honeypotFieldName = 'contact_reference'
