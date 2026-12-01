/**
 * Shapes of the content the public site renders. Payload globals mirror these
 * keys one-to-one, so a stored document can be merged over the defaults.
 * An empty string means "not supplied yet".
 */

import type { ValueIconKey } from './value-icons'

export interface SiteSettingsContent {
  brandName: string
  legalName: string
  tagline: string
  foundedYear: string
  address: {
    line1: string
    line2: string
    poBox: string
    postalCode: string
    country: string
  }
  contact: {
    phone: string
    email: string
    hours: string
  }
  socials: {
    linkedin: string
    instagram: string
    facebook: string
    x: string
  }
  stats: {
    partnersCount: number
    brandsCount: number
  }
}

export interface TitledText {
  title: string
  body: string
}

export interface HomeContent {
  hero: {
    eyebrow: string
    title: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
  }
  about: { label: string; title: string; body: string; cta: string }
  reach: { label: string; title: string; body: string }
  partners: { label: string; title: string; body: string }
  numbers: {
    label: string
    title: string
    partnersLabel: string
    brandsLabel: string
    countriesLabel: string
  }
  purpose: { label: string; title: string; cta: string }
  contact: { label: string; title: string; body: string }
}

export interface AboutContent {
  hero: { label: string; title: string; intro: string }
  story: { title: string; paragraphs: { text: string }[] }
  services: { title: string; items: TitledText[] }
  location: TitledText
  cta: { title: string; body: string; button: string }
}

export interface ValueContent extends TitledText {
  /** Empty: the value shows its number instead. */
  icon: ValueIconKey | ''
}

export interface MissionVisionContent {
  hero: { label: string; title: string; intro: string }
  mission: TitledText
  vision: TitledText
  values: { title: string; items: ValueContent[] }
}

export interface PartnerContent {
  id: string
  name: string
  country: string
  city: string
  latitude: number
  longitude: number
  description: string
  logoUrl: string
}
