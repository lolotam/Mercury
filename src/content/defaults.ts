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
 * The slogan, the Home hero, the mission, the vision and the core values are
 * the owner's own wording, supplied on 2026-12-01; so are the company name,
 * address, contact details, and partner and brand counts. Everything else is
 * a neutral draft for the owner to review, and makes no medical, regulatory
 * or historical claim of its own.
 */

export const defaultSiteSettings: SiteSettingsContent = {
  brandName: 'Mercury International Co.',
  legalName: 'Mercury International Co. for Import of Medicines and Medical Supplies W.L.L',
  tagline: 'One Partner. Every Gulf Market.',
  foundedYear: '',
  address: {
    line1: 'Sheikha Complex, Floor 5, Office 5',
    line2: 'Al Muthana St., Block 7, Hawally',
    poBox: 'P.O. Box 25789 Safat',
    postalCode: '30000',
    country: 'Kuwait',
  },
  contact: {
    phone: '+965 5666 6812',
    email: 'info@mercury-pharma.com',
    hours: '8:30 am to 4:00 pm',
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
    eyebrow: 'Your Exclusive Gateway to GCC Healthcare',
    title: 'One Partner. Every Gulf Market.',
    subtitle:
      'Mercury International Company partners with leading global pharmaceutical manufacturers to deliver compliant, life-enhancing therapies across all six Gulf Cooperation Council markets.',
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
    body: 'Each partner is an established manufacturer in its own field.',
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
    body: 'Our mission is to bridge world-class pharmaceutical manufacturers with healthcare providers and patients across the GCC. Through deep regulatory expertise, certified cold-chain infrastructure, and exclusive commercial partnerships, we ensure vital, life-enhancing therapies reach every Gulf market safely, efficiently, and without compromise.',
  },
  vision: {
    title: 'Our vision',
    body: 'To be the premier, most trusted pharmaceutical partner in the GCC—setting the regional benchmark for compliant market access, supply chain excellence, and seamless delivery of global healthcare innovation.',
  },
  values: {
    title: 'Core values',
    items: [
      {
        title: 'Uncompromising Compliance',
        body: 'We adhere strictly to international Good Distribution Practices (GDP) and local Ministry of Health regulations across every GCC border, safeguarding product integrity from manufacturer to patient.',
        icon: 'shield',
      },
      {
        title: 'Precision & Reliability',
        body: 'Through certified cold-chain infrastructure and agile logistics, we ensure critical therapies are stored, tracked, and delivered on time, every time—without fail.',
        icon: 'cold-chain',
      },
      {
        title: 'Trusted Partnership',
        body: 'As exclusive regional representatives, we act as a true extension of our global principals, protecting brand equity and driving sustainable commercial growth across all six Gulf markets.',
        icon: 'handshake',
      },
      {
        title: 'Patient-First Impact',
        body: 'Behind every shipment is a patient relying on life-enhancing care; this responsibility drives our speed, accuracy, and commitment to elevating regional healthcare standards.',
        icon: 'heart',
      },
    ],
  },
}
