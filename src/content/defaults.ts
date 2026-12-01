import type {
  AboutContent,
  HomeContent,
  MissionVisionContent,
  SiteSettingsContent,
} from './types'

/**
 * Default English copy. It seeds an empty database and backs up any field an
 * editor leaves blank.
 *
 * The copy is a neutral draft for the owner to review. It states only what
 * the owner supplied (company name, address, partner and brand counts) and
 * makes no medical, regulatory or historical claim.
 */

export const defaultSiteSettings: SiteSettingsContent = {
  brandName: 'Mercury International Co.',
  legalName: 'Mercury International Co. for Import of Medicines and Medical Supplies W.L.L',
  tagline: 'Import and distribution of medicines and medical supplies in Kuwait.',
  foundedYear: '',
  address: {
    line1: 'Sheikha Complex, Floor 5, Office 5',
    line2: 'Al Muthana St., Block 7, Hawally',
    poBox: 'P.O. Box 25789 Safat',
    postalCode: '30000',
    country: 'Kuwait',
  },
  contact: {
    phone: '',
    email: '',
    hours: '',
  },
  socials: {
    linkedin: '',
    instagram: '',
    facebook: '',
    x: '',
  },
  stats: {
    partnersCount: 10,
    brandsCount: 60,
  },
}

export const defaultHomeContent: HomeContent = {
  hero: {
    eyebrow: 'Medicines and medical supplies · Kuwait',
    title: 'International healthcare brands, delivered to Kuwait.',
    subtitle:
      'Mercury International Co. imports medicines and medical supplies from manufacturers around the world and brings them to pharmacies, hospitals and clinics in Kuwait.',
    primaryCta: 'Become a partner',
    secondaryCta: 'Meet our partners',
  },
  about: {
    label: 'About Mercury',
    title: 'The link between manufacturers and Kuwait’s healthcare providers.',
    body: 'We work with international manufacturers as their partner in Kuwait: importing their products, and supplying them to the pharmacies, hospitals and clinics that rely on them.',
    cta: 'More about us',
  },
  reach: {
    label: 'Global reach',
    title: 'Every route leads to Kuwait.',
    body: 'Our partners are based across several countries. Their products travel one way: to Kuwait.',
  },
  partners: {
    label: 'Our partners',
    title: 'The manufacturers we work with.',
    body: 'Each partner is an established manufacturer in its own field. Select a logo to visit the partner’s website.',
  },
  numbers: {
    label: 'In numbers',
    title: 'A growing portfolio.',
    partnersLabel: 'International partners',
    brandsLabel: 'Brands',
    countriesLabel: 'Partner countries',
  },
  purpose: {
    label: 'Mission and vision',
    title: 'Why we do this work.',
    cta: 'Read our mission and vision',
  },
  contact: {
    label: 'Contact',
    title: 'Let’s talk about Kuwait.',
    body: 'Manufacturers looking for a partner in Kuwait, and healthcare providers looking for our products, are both welcome. Tell us what you need and we will reply.',
  },
}

export const defaultAboutContent: AboutContent = {
  hero: {
    label: 'About us',
    title: 'A Kuwaiti importer of medicines and medical supplies.',
    intro:
      'Mercury International Co. connects international manufacturers with healthcare providers in Kuwait.',
  },
  story: {
    title: 'Who we are',
    paragraphs: [
      {
        text: 'Mercury International Co. for Import of Medicines and Medical Supplies W.L.L is based in Hawally, Kuwait.',
      },
      {
        text: 'We import medicines and medical supplies from manufacturers abroad and supply them to pharmacies, hospitals and clinics in Kuwait.',
      },
      {
        text: 'For the manufacturers we work with, we are the local partner: the people on the ground who know the market and look after their brands here.',
      },
    ],
  },
  services: {
    title: 'What we do',
    items: [
      {
        title: 'Import',
        body: 'We bring medicines and medical supplies into Kuwait from our international partners.',
      },
      {
        title: 'Distribution',
        body: 'We supply pharmacies, hospitals and clinics in Kuwait with the brands we carry.',
      },
      {
        title: 'Partnership',
        body: 'We act as the local partner in Kuwait for the manufacturers we represent.',
      },
    ],
  },
  location: {
    title: 'Where to find us',
    body: 'Our office is in Hawally, Kuwait.',
  },
  cta: {
    title: 'Looking for a partner in Kuwait?',
    body: 'Tell us about your company and your products.',
    button: 'Contact us',
  },
}

export const defaultMissionVisionContent: MissionVisionContent = {
  hero: {
    label: 'Mission and vision',
    title: 'What guides us.',
    intro: 'The purpose behind our work, and where we want it to lead.',
  },
  mission: {
    title: 'Our mission',
    body: 'To make quality medicines and medical supplies from international manufacturers reliably available to healthcare providers and patients in Kuwait.',
  },
  vision: {
    title: 'Our vision',
    body: 'To be a preferred partner in Kuwait for international healthcare manufacturers, and for the providers who rely on their products.',
  },
  values: {
    title: 'Our values',
    items: [
      {
        title: 'Integrity',
        body: 'We deal openly and fairly with our partners, our customers and the authorities.',
      },
      {
        title: 'Reliability',
        body: 'We aim to deliver what we promise, when we promise it.',
      },
      {
        title: 'Partnership',
        body: 'We build long-term relationships with the companies we represent.',
      },
      {
        title: 'Care',
        body: 'The people who use these products are at the centre of our decisions.',
      },
    ],
  },
}
