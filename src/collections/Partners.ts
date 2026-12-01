import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrPublished } from '../access/isAdmin'
import { requireHttpUrl } from '../lib/validate-url'

export const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'country', 'order', 'published'],
    group: 'Content',
    description:
      'Each published partner appears on the Home page as a logo card, a light orb and a route on the globe.',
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
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'website', type: 'text', required: true, validate: requireHttpUrl },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text', required: true, localized: true },
        { name: 'city', type: 'text', localized: true },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'latitude',
          type: 'number',
          required: true,
          min: -90,
          max: 90,
          admin: { description: 'Headquarters latitude. Places the route on the globe.' },
        },
        {
          name: 'longitude',
          type: 'number',
          required: true,
          min: -180,
          max: 180,
          admin: { description: 'Headquarters longitude.' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      admin: { description: 'One neutral sentence on what the partner makes. No medical claims.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'order', type: 'number', defaultValue: 0 },
        { name: 'published', type: 'checkbox', defaultValue: true },
      ],
    },
  ],
}
