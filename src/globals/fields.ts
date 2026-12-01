import type { Field, GlobalConfig } from 'payload'

import { isAdmin, isPublic } from '../access/isAdmin'

/** Site content is public to read and editable by administrators only. */
export const contentGlobalAccess: GlobalConfig['access'] = {
  read: isPublic,
  update: isAdmin,
}

export const text = (name: string, label?: string): Field => ({
  name,
  type: 'text',
  localized: true,
  ...(label ? { label } : {}),
})

export const longText = (name: string, label?: string): Field => ({
  name,
  type: 'textarea',
  localized: true,
  ...(label ? { label } : {}),
})

export const group = (name: string, fields: Field[], label?: string): Field => ({
  name,
  type: 'group',
  fields,
  ...(label ? { label } : {}),
})

/** A repeatable list of title + body items, such as services or values, with any further fields each item needs. */
export const titledItems = (name: string, moreFields: Field[] = []): Field => ({
  name,
  type: 'array',
  fields: [text('title'), longText('body'), ...moreFields],
})
