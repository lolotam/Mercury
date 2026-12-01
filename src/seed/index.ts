import { existsSync } from 'fs'
import path from 'path'
import type { GlobalSlug, Payload } from 'payload'

import {
  defaultAboutContent,
  defaultHomeContent,
  defaultMissionVisionContent,
  defaultSiteSettings,
} from '../content/defaults'
import { defaultLocale } from '../i18n/config'
import { partnerSeeds, type PartnerSeed } from './partners'

const seedAssetsDirectory =
  process.env.SEED_ASSETS_DIR || path.resolve(process.cwd(), 'seed-assets')

async function uploadPartnerLogo(payload: Payload, seed: PartnerSeed): Promise<number | undefined> {
  const filePath = path.join(seedAssetsDirectory, 'partners', seed.logoFile)
  if (!existsSync(filePath)) {
    payload.logger.warn(`Seed: logo file missing for ${seed.name} (${filePath}); seeding without it.`)
    return undefined
  }

  try {
    const media = await payload.create({
      collection: 'media',
      locale: defaultLocale,
      data: { alt: `${seed.name} logo` },
      filePath,
    })
    return media.id
  } catch (error) {
    // One unreadable logo must not cost the site its partner list.
    payload.logger.warn({ err: error, msg: `Seed: logo upload failed for ${seed.name}; seeding without it.` })
    return undefined
  }
}

/** Adds one verified partner, published, at the given place in the list. */
export async function createPartner(payload: Payload, seed: PartnerSeed, order: number): Promise<void> {
  const logo = await uploadPartnerLogo(payload, seed)
  await payload.create({
    collection: 'partners',
    locale: defaultLocale,
    data: {
      name: seed.name,
      logo,
      website: seed.website,
      country: seed.country,
      city: seed.city,
      latitude: seed.latitude,
      longitude: seed.longitude,
      description: seed.description,
      order,
      published: true,
    },
  })
}

async function seedPartners(payload: Payload): Promise<void> {
  const existing = await payload.count({ collection: 'partners' })
  if (existing.totalDocs > 0) return

  for (const [index, seed] of partnerSeeds.entries()) {
    await createPartner(payload, seed, index + 1)
  }
  payload.logger.info(`Seed: created ${partnerSeeds.length} partners.`)
}

/**
 * Writes the default copy into a global that has never been saved.
 * A global that an editor has saved, even once, is left alone.
 */
async function seedGlobal(payload: Payload, slug: GlobalSlug, data: object): Promise<void> {
  const current = await payload.findGlobal({ slug, locale: defaultLocale, depth: 0 })
  const neverSaved = !('createdAt' in current) || !current.createdAt
  if (!neverSaved) return

  await payload.updateGlobal({ slug, locale: defaultLocale, data })
  payload.logger.info(`Seed: wrote default content for "${slug}".`)
}

/**
 * Fills an empty database so a first deploy shows a complete site. It runs on every start
 * and does nothing once any partner exists and each page has been saved; a partner seed
 * that was interrupted halfway is therefore not resumed.
 */
export async function seedIfEmpty(payload: Payload): Promise<void> {
  try {
    await seedPartners(payload)
    await seedGlobal(payload, 'site-settings', defaultSiteSettings)
    await seedGlobal(payload, 'home-page', defaultHomeContent)
    await seedGlobal(payload, 'about-page', defaultAboutContent)
    await seedGlobal(payload, 'mission-vision-page', defaultMissionVisionContent)
  } catch (error) {
    // A failed seed must not stop the server: the site falls back to the built-in defaults.
    payload.logger.error({ err: error, msg: 'Seed: failed; continuing with built-in defaults.' })
  }
}
