import type { CollectionConfig } from 'payload'

const servedOverHttps = (process.env.NEXT_PUBLIC_SITE_URL || '').startsWith('https://')

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
  },
  auth: {
    // Once the site is served over HTTPS, the admin session cookie is sent over HTTPS only.
    cookies: { secure: servedOverHttps, sameSite: 'Lax' },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
  ],
}
