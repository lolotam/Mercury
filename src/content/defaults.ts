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
 * the owner's own wording, supplied on 2026-12-01, as are the hero statement,
 * the founding year in its eyebrow and the capability titles; so are the company name,
 * address, contact details, and partner and brand counts. Everything else is
 * a neutral draft for the owner to review, and makes no medical, regulatory
 * or historical claim of its own. On the owner's instruction the draft speaks
 * of the Gulf as the market, with Kuwait as the company's base.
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
    hours: 'Sunday to Thursday, 8:30 am to 4:00 pm',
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
    eyebrow: 'Established 2012 · Kuwait',
    title: 'Connecting Global Pharmaceutical Innovation with the',
    titleHighlight: 'Kuwaiti & GCC Healthcare Markets',
    subtitle:
      'Mercury International Company partners with leading global pharmaceutical manufacturers to deliver compliant, life-enhancing therapies across all six Gulf Cooperation Council markets.',
    primaryCta: 'Become a partner',
    secondaryCta: 'Meet our partners',
  },
  about: {
    label: 'Who we are',
    title: 'The link between global manufacturers and the Gulf’s healthcare providers.',
    body: 'From our base in Kuwait, we work with international manufacturers as their partner across the Gulf: bringing in their products, and supplying them to the healthcare providers that rely on them.',
    cta: 'More about us',
  },
  reach: {
    label: 'Global reach',
    title: 'Every route leads to the Gulf.',
    body: 'Our partners are based across several countries. Their products travel one way: to the Gulf.',
  },
  partners: {
    label: 'Our partners',
    title: 'The manufacturers we work with.',
    body: 'Each partner is an established manufacturer in its own field.',
  },
  numbers: {
    partnersLabel: 'International partners',
    brandsLabel: 'Brands',
    countriesLabel: 'Partner countries',
  },
  whyPartner: {
    label: 'Why partner with us',
    title: 'What we take on for our partners.',
    intro:
      'From the paperwork to the pharmacy shelf, we handle the work of bringing a manufacturer’s products into the Gulf.',
    items: [
      {
        title: 'Regulatory',
        body: 'We prepare product registrations and follow them up with the health authorities in each market we cover.',
        icon: 'regulatory',
      },
      {
        title: 'Importation',
        body: 'We arrange the shipping, customs clearance and paperwork that bring products into the region.',
        icon: 'importation',
      },
      {
        title: 'Distribution',
        body: 'We deliver products from our warehouse to the hospitals, clinics and pharmacies that order them.',
        icon: 'distribution',
      },
      {
        title: 'Promotion',
        body: 'Our team introduces partner products to the healthcare professionals who prescribe and use them.',
        icon: 'promotion',
      },
      {
        title: 'Marketing',
        body: 'We plan local marketing for each brand, shaped to the markets it is sold in.',
        icon: 'marketing',
      },
      {
        title: 'Affairs',
        body: 'We look after the day-to-day relationship with authorities, customers and the manufacturer itself.',
        icon: 'affairs',
      },
    ],
  },
  capabilities: {
    label: 'Core capabilities',
    title: 'What we bring to every partnership.',
    intro:
      'The work of bringing a product to the Kuwaiti and GCC markets, handled by one partner from start to finish.',
    items: [
      {
        title: 'Regulatory Affairs',
        body: 'Preparing registration files and following them through with the health authorities in each market.',
        icon: 'regulatory',
      },
      {
        title: 'Distribution',
        body: 'Delivering products to hospitals, clinics and pharmacies on the schedule they order them.',
        icon: 'distribution',
      },
      {
        title: 'Scientific Promotion',
        body: 'Presenting partner products to healthcare professionals with accurate, approved scientific information.',
        icon: 'science',
      },
      {
        title: 'Warehousing & Cold Chain',
        body: 'Storing products under the conditions their labels call for, including refrigerated storage and transport.',
        icon: 'coldchain',
      },
      {
        title: 'Market Access',
        body: 'Planning how each product reaches its market, from listings and tenders to the right sales channels.',
        icon: 'access',
      },
      {
        title: 'Business Development & Licensing',
        body: 'Finding new products and partners for the region, and agreeing the licences that bring them here.',
        icon: 'licensing',
      },
    ],
  },
  purpose: {
    label: 'Mission and vision',
    title: 'Why we do this work.',
    cta: 'Read our mission and vision',
  },
  contact: {
    label: 'Contact',
    title: 'Let’s talk about the Gulf.',
    body: 'Manufacturers looking for a partner in the Gulf, and healthcare providers looking for our products, are both welcome. Tell us what you need and we will reply.',
  },
}

export const defaultAboutContent: AboutContent = {
  hero: {
    label: 'About us',
    title: 'Based in Kuwait, working across the Gulf.',
    intro:
      'Mercury International Co. connects international manufacturers with healthcare providers across the Gulf.',
  },
  story: {
    title: 'Who we are',
    paragraphs: [
      {
        text: 'Mercury International Co. for Import of Medicines and Medical Supplies W.L.L is based in Hawally, Kuwait.',
      },
      {
        text: 'We partner with pharmaceutical manufacturers abroad and bring their medicines and medical supplies to healthcare providers across the six markets of the Gulf Cooperation Council.',
      },
      {
        text: 'For the manufacturers we work with, we are the regional partner: the people on the ground who know these markets and look after their brands here.',
      },
    ],
  },
  services: {
    title: 'What we do',
    items: [
      {
        title: 'Import',
        body: 'We bring medicines and medical supplies from our international partners into the Gulf.',
      },
      {
        title: 'Distribution',
        body: 'We supply healthcare providers across the Gulf with the brands we carry.',
      },
      {
        title: 'Partnership',
        body: 'We act as the regional partner in the Gulf for the manufacturers we represent.',
      },
    ],
  },
  location: {
    title: 'Where to find us',
    body: 'Our office is in Hawally, Kuwait.',
  },
  cta: {
    title: 'Looking for a partner in the Gulf?',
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
