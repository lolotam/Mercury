import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrPublished } from '../access/isAdmin'

/** Structure only in version 1: there is no public news page yet. */
export const News: CollectionConfig = {
  slug: 'news',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'published'],
    group: 'Content',
  },
  defaultSort: '-publishedAt',
  access: {
    read: isAdminOrPublished,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'publishedAt', type: 'date', required: true },
    { name: 'summary', type: 'textarea', localized: true },
    { name: 'body', type: 'richText', localized: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'published', type: 'checkbox', defaultValue: false },
  ],
}
