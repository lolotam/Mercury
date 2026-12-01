import type { Access } from 'payload'

/** Every authenticated user of the admin panel is an administrator. */
export const isAdmin: Access = ({ req }) => Boolean(req.user)

export const isPublic: Access = () => true

/** Visitors see published documents only; administrators see everything. */
export const isAdminOrPublished: Access = ({ req }) => {
  if (req.user) return true
  return { published: { equals: true } }
}
