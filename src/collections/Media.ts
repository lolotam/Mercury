import path from 'path'
import type { CollectionConfig } from 'payload'

import { isAdmin, isPublic } from '../access/isAdmin'

const mediaDirectory = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'media')

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
  },
  access: {
    read: isPublic,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
    },
  ],
  upload: {
    staticDir: mediaDirectory,
    mimeTypes: ['image/*'],
  },
}
