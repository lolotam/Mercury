import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-sqlite'

import { createPartner } from '../seed'
import { partnerSeeds } from '../seed/partners'

const PARTNER_NAME = 'Alinter Group'

/*
 * Alinter Group joined the verified partners after the first databases were seeded, and
 * partners are only seeded into a database that has none. This adds it, once, to a
 * database that already has partners. An empty database is left for the seed, which
 * creates the whole list in order; adding one here first would make the seed skip the rest.
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const seed = partnerSeeds.find((partner) => partner.name === PARTNER_NAME)
  if (!seed) return

  const partners = await payload.count({ collection: 'partners' })
  if (partners.totalDocs === 0) return

  const already = await payload.count({ collection: 'partners', where: { name: { equals: PARTNER_NAME } } })
  if (already.totalDocs > 0) return

  await createPartner(payload, seed, partners.totalDocs + 1)
}

// The partner is content an editor may have changed since; rolling back leaves it in place.
export async function down(_args: MigrateDownArgs): Promise<void> {}
