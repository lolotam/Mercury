export interface PartnerSeed {
  name: string
  /** File name inside `seed-assets/partners`. */
  logoFile: string
  website: string
  country: string
  city: string
  latitude: number
  longitude: number
  description: string
}

/**
 * Partners verified from their own websites on 2026-12-01. Coordinates are
 * the headquarters city. Descriptions are neutral summaries of each partner's
 * own product pages, for the owner to review.
 */
export const partnerSeeds: PartnerSeed[] = [
  {
    name: 'Buona',
    logoFile: 'buona.svg',
    website: 'https://www.buona.it/en/',
    country: 'Italy',
    city: 'Sesto Fiorentino',
    latitude: 43.83,
    longitude: 11.2,
    description: 'Infant formula, food supplements, medical devices and baby care products.',
  },
  {
    name: 'Nabiqasim Industries',
    logoFile: 'nabiqasim.png',
    website: 'https://www.nabiqasim.com/',
    country: 'Pakistan',
    city: 'Karachi',
    latitude: 24.86,
    longitude: 67.0,
    description: 'Branded generic medicines in tablet, capsule, syrup, cream and drop forms.',
  },
  {
    name: 'ZIM Laboratories',
    logoFile: 'zim-laboratories.svg',
    website: 'https://www.zimlab.in/',
    country: 'India',
    city: 'Nagpur',
    latitude: 21.15,
    longitude: 79.09,
    description: 'Oral solid dosage generics, oral thin films and nutraceuticals.',
  },
  {
    name: 'NTC',
    logoFile: 'ntc.png',
    website: 'https://ntcpharma.com/',
    country: 'Italy',
    city: 'Milan',
    latitude: 45.46,
    longitude: 9.19,
    description:
      'Medicines, medical devices and food supplements for ophthalmology, gastro-metabolism, paediatrics and gynaecology.',
  },
  {
    name: 'Aesculapius Farmaceutici',
    logoFile: 'aesculapius.svg',
    website: 'https://www.aesculapius.it/en/',
    country: 'Italy',
    city: 'Brescia',
    latitude: 45.54,
    longitude: 10.21,
    description: 'Medicines, medical devices, food supplements and cosmetics.',
  },
  {
    name: 'Humarian',
    logoFile: 'humarian.png',
    website: 'https://humarian.com/',
    country: 'United States',
    city: 'Indianapolis',
    latitude: 39.77,
    longitude: -86.16,
    description: 'Liquid probiotic supplements.',
  },
  {
    name: 'Neutec',
    logoFile: 'neutec.png',
    website: 'https://www.neutec.com.tr/en',
    country: 'Türkiye',
    city: 'Sakarya',
    latitude: 40.72,
    longitude: 30.36,
    description: 'Generic prescription medicines, including inhalers.',
  },
  {
    name: 'Otosan',
    logoFile: 'otosan.png',
    website: 'https://www.otosan.com/en/',
    country: 'Italy',
    city: 'Forlì',
    latitude: 44.22,
    longitude: 12.04,
    description:
      'Plant-based ear, nose and throat hygiene products, medical devices and food supplements.',
  },
  {
    name: 'Arafarma Group',
    logoFile: 'arafarma.svg',
    website: 'https://arafarma.com/en/',
    country: 'Spain',
    city: 'Marchamalo',
    latitude: 40.67,
    longitude: -3.2,
    description: 'Medicines, food supplements and other health products.',
  },
  {
    name: 'Alinter Group',
    logoFile: 'alinter.png',
    website: 'https://www.alinter.co.uk/',
    country: 'United Kingdom',
    city: 'Abingdon',
    latitude: 51.67,
    longitude: -1.28,
    description: 'Licensed medicines, consumer healthcare products and nutritional supplements.',
  },
]
