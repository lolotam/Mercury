import config from '@payload-config'
import { getPayload, type GlobalSlug } from 'payload'
import { cache } from 'react'

import { defaultLocale, type LocaleCode } from '../i18n/config'
import { fillDefaults } from '../lib/fill-defaults'
import {
  defaultAboutContent,
  defaultHomeContent,
  defaultMissionVisionContent,
  defaultSiteSettings,
} from './defaults'
import type {
  AboutContent,
  HomeContent,
  ImageContent,
  MissionVisionContent,
  PartnerContent,
  SiteSettingsContent,
} from './types'

const getPayloadClient = cache(() => getPayload({ config }))

/**
 * Reads a global, or returns undefined when the database is unreachable so
 * the page can still render from the built-in defaults.
 */
async function readGlobal(slug: GlobalSlug, locale: LocaleCode): Promise<unknown> {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug, locale, fallbackLocale: defaultLocale, depth: 0 })
  } catch (error) {
    console.error(`Content: could not read global "${slug}"; using defaults.`, error)
    return undefined
  }
}

export const getSiteSettings = cache(
  async (locale: LocaleCode): Promise<SiteSettingsContent> =>
    fillDefaults(defaultSiteSettings, await readGlobal('site-settings', locale)),
)

export const getHomeContent = cache(
  async (locale: LocaleCode): Promise<HomeContent> =>
    fillDefaults(defaultHomeContent, await readGlobal('home-page', locale)),
)

/** Shown under "Who we are" until an editor uploads a picture of their own. */
const defaultAboutImage: ImageContent = {
  url: '/images/who-we-are.webp',
  alt: 'Aisles of shelving stacked with boxed medical supplies in a warehouse',
  width: 928,
  height: 1152,
}

/**
 * The picture beside "Who we are". Read on its own because the upload needs
 * depth 1, while the rest of the home page is merged over defaults at depth 0.
 */
export const getHomeAboutImage = cache(async (locale: LocaleCode): Promise<ImageContent> => {
  try {
    const payload = await getPayloadClient()
    const home = await payload.findGlobal({
      slug: 'home-page',
      locale,
      fallbackLocale: defaultLocale,
      depth: 1,
    })
    const image = home.about?.image
    if (typeof image !== 'object' || !image?.url) return defaultAboutImage
    return {
      url: image.url,
      alt: image.alt || defaultAboutImage.alt,
      width: image.width ?? defaultAboutImage.width,
      height: image.height ?? defaultAboutImage.height,
    }
  } catch (error) {
    console.error('Content: could not read the "Who we are" picture; using the built-in one.', error)
    return defaultAboutImage
  }
})

export const getAboutContent = cache(
  async (locale: LocaleCode): Promise<AboutContent> =>
    fillDefaults(defaultAboutContent, await readGlobal('about-page', locale)),
)

export const getMissionVisionContent = cache(
  async (locale: LocaleCode): Promise<MissionVisionContent> =>
    fillDefaults(defaultMissionVisionContent, await readGlobal('mission-vision-page', locale)),
)

export const getPartners = cache(async (locale: LocaleCode): Promise<PartnerContent[]> => {
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'partners',
      where: { published: { equals: true } },
      sort: 'order',
      limit: 100,
      depth: 1,
      locale,
      fallbackLocale: defaultLocale,
    })

    return result.docs.map((partner) => ({
      id: String(partner.id),
      name: partner.name,
      country: partner.country,
      city: partner.city ?? '',
      latitude: partner.latitude,
      longitude: partner.longitude,
      description: partner.description ?? '',
      logoUrl: typeof partner.logo === 'object' && partner.logo?.url ? partner.logo.url : '',
    }))
  } catch (error) {
    console.error('Content: could not read partners; rendering without them.', error)
    return []
  }
})
