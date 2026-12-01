import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrPublished } from '../access/isAdmin'

/**
 * Structure only in version 1: the public site shows the brand count from
 * Site Settings, not a catalog.
 */
export const Brands: CollectionConfig = {
  slug: 'brands',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'partner', 'published'],
    group: 'Content',
  },
  defaultSort: 'order',
  access: {
    read: isAdminOrPublished,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'partner', type: 'relationship', relationTo: 'partners', required: true },
    {
      type: 'row',
      fields: [
        { name: 'order', type: 'number', defaultValue: 0 },
        { name: 'published', type: 'checkbox', defaultValue: true },
      ],
    },
  ],
}
