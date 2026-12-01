/** Icons an editor can put beside a value on the Mission and vision page. */
export const valueIconOptions = [
  { value: 'shield', label: 'Shield with a tick (compliance)' },
  { value: 'cold-chain', label: 'Thermometer and snowflake (cold chain)' },
  { value: 'handshake', label: 'Handshake (partnership)' },
  { value: 'heart', label: 'Heart with a pulse (patients)' },
] as const

export type ValueIconKey = (typeof valueIconOptions)[number]['value']

export function isValueIconKey(key: string): key is ValueIconKey {
  return valueIconOptions.some((option) => option.value === key)
}
