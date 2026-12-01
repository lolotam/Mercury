/** Where the globe is on screen, in CSS pixels from the viewport's top-left corner (y pointing down). */
export interface GlobeOnScreen {
  x: number
  y: number
  radius: number
  /** False while the globe is too small, fading or absent to be taken hold of. */
  grabbable: boolean
}

/** Whether a point on screen lies on the globe's disc. */
export function isOverGlobe(pointX: number, pointY: number, globe: GlobeOnScreen): boolean {
  return globe.grabbable && Math.hypot(pointX - globe.x, pointY - globe.y) <= globe.radius
}
