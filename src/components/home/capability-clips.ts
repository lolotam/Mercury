import type { LineIconKey } from '@/content/line-icons'

/**
 * Abstract clips generated for this site (see README), by the icon an editor gives a
 * capability. Keyed by icon rather than by position, so reordering the capabilities in the
 * CMS keeps each with its own clip. A capability with another icon, or none, has no clip.
 */
const capabilityClips: Partial<Record<LineIconKey, string>> = {
  regulatory: '/video/regulatory.mp4',
  distribution: '/video/distribution.mp4',
  science: '/video/science.mp4',
  coldchain: '/video/coldchain.mp4',
  access: '/video/access.mp4',
  licensing: '/video/licensing.mp4',
}

export function clipFor(icon: LineIconKey | ''): string | undefined {
  return icon === '' ? undefined : capabilityClips[icon]
}

/** "01", "02", … for a capability's position in the list. */
export function stepNumber(index: number): string {
  return String(index + 1).padStart(2, '0')
}
