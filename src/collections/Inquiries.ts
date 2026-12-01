import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access/isAdmin'
import { inquiryTypes } from '../lib/inquiry-schema'

const inquiryTypeLabels: Record<(typeof inquiryTypes)[number], string> = {
  partnership: 'Partnership (manufacturer)',
  supply: 'Supply (pharmacy, hospital, clinic)',
  general: 'General',
}

/**
 * Written only by the contact form's server action through the Local API.
 * No public create, read or list access exists over REST or GraphQL.
 */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'company', 'type', 'status', 'createdAt'],
    group: 'Inbox',
  },
  defaultSort: '-createdAt',
  access: {
    read: isAdmin,
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      required: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: inquiryTypes.map((value) => ({ label: inquiryTypeLabels[value], value })),
      admin: { position: 'sidebar' },
    },
    { name: 'name', type: 'text', required: true },
    { name: 'company', type: 'text' },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'country', type: 'text' },
    { name: 'message', type: 'textarea', required: true },
  ],
}
