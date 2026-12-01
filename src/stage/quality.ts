/** How much the 3D stage renders. `static` means no canvas at all. */
export type QualityTier = 'high' | 'medium' | 'low' | 'static'

export type RenderTier = Exclude<QualityTier, 'static'>

/** The three layout ranges the story is choreographed for. */
export type LayoutRange = 'phone' | 'tablet' | 'desktop'

export const TABLET_MIN_WIDTH = 768
export const DESKTOP_MIN_WIDTH = 1200

export interface DeviceSignals {
  viewportWidth: number
  /** True for touch-first devices. */
  coarsePointer: boolean
  /** `navigator.hardwareConcurrency`, when the browser reports it. */
  cpuCores?: number
  /** `navigator.deviceMemory` in gigabytes, when the browser reports it. */
  memoryGb?: number
  reducedMotion: boolean
  webglAvailable: boolean
}

export function layoutRangeFor(viewportWidth: number): LayoutRange {
  if (viewportWidth < TABLET_MIN_WIDTH) return 'phone'
  if (viewportWidth < DESKTOP_MIN_WIDTH) return 'tablet'
  return 'desktop'
}

/**
 * Picks the starting quality tier for a device. The stage may still step down
 * at run time if the frame rate drops (see `lowerTier`).
 */
export function chooseQualityTier(signals: DeviceSignals): QualityTier {
  if (signals.reducedMotion || !signals.webglAvailable) return 'static'

  const weakCpu = signals.cpuCores !== undefined && signals.cpuCores <= 4
  const lowMemory = signals.memoryGb !== undefined && signals.memoryGb <= 4
  const layout = layoutRangeFor(signals.viewportWidth)

  if (layout === 'phone') return 'low'
  if (layout === 'tablet' || signals.coarsePointer) return weakCpu && lowMemory ? 'low' : 'medium'
  return weakCpu || lowMemory ? 'medium' : 'high'
}

/** The next cheaper render tier; `low` is the floor. */
export function lowerTier(tier: RenderTier): RenderTier {
  return tier === 'high' ? 'medium' : 'low'
}

export type GlassMode = 'refractive' | 'physical' | 'simple'

export interface QualitySettings {
  maxPixelRatio: number
  glass: GlassMode
  antialias: boolean
  /** Draw every n-th land dot of the globe. */
  globeDotStride: number
  /** Segments along each route tube. */
  routeSegments: number
}

export const qualitySettings: Record<RenderTier, QualitySettings> = {
  high: { maxPixelRatio: 2, glass: 'refractive', antialias: true, globeDotStride: 1, routeSegments: 64 },
  medium: { maxPixelRatio: 1.5, glass: 'physical', antialias: true, globeDotStride: 1, routeSegments: 48 },
  low: { maxPixelRatio: 1.5, glass: 'simple', antialias: false, globeDotStride: 2, routeSegments: 32 },
}
