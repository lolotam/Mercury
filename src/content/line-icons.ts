/** Line icons an editor can put on a home page card ("Why partner with us" and "Core capabilities"). */
export const lineIconOptions = [
  { value: 'regulatory', label: 'Document with a seal (regulatory)' },
  { value: 'importation', label: 'Ship on the water (importation)' },
  { value: 'distribution', label: 'Delivery truck (distribution)' },
  { value: 'promotion', label: 'Megaphone (promotion)' },
  { value: 'science', label: 'Laboratory flask (science)' },
  { value: 'marketing', label: 'Rising chart (marketing)' },
  { value: 'affairs', label: 'Briefcase (affairs)' },
  { value: 'coldchain', label: 'Warehouse with a snowflake (cold chain)' },
  { value: 'access', label: 'Arrow through a gateway (market access)' },
  { value: 'licensing', label: 'Handshake (business development)' },
] as const

export type LineIconKey = (typeof lineIconOptions)[number]['value']

export function isLineIconKey(key: string): key is LineIconKey {
  return lineIconOptions.some((option) => option.value === key)
}
