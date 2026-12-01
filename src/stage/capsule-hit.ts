/**
 * Where the capsule is on screen, in CSS pixels from the viewport's top-left
 * corner (y pointing down, as pointer events report it).
 */
export interface CapsuleOnScreen {
  /** Centre of the capsule. */
  x: number
  y: number
  /** Tip to tip. */
  length: number
  width: number
  /** Lean in radians, counter-clockwise as seen on screen; 0 is upright. */
  roll: number
  /** False while the capsule is too small, absent or busy to be taken hold of. */
  grabbable: boolean
}

/** Extra reach around the capsule's outline, so its edge is easy to catch. */
const EDGE_ALLOWANCE = 6

/** Whether a point on screen lies on the capsule: a rectangle with a half-circle at each end, leaning by `roll`. */
export function isOverCapsule(pointX: number, pointY: number, capsule: CapsuleOnScreen): boolean {
  if (!capsule.grabbable) return false

  const dx = pointX - capsule.x
  const dy = pointY - capsule.y

  // Measure the point along and across the capsule. Screen y points down, so the
  // capsule's "up" direction on screen is (-sin roll, -cos roll).
  const along = -dx * Math.sin(capsule.roll) - dy * Math.cos(capsule.roll)
  const across = dx * Math.cos(capsule.roll) - dy * Math.sin(capsule.roll)

  const halfWidth = capsule.width / 2 + EDGE_ALLOWANCE
  const straightHalf = Math.max(capsule.length / 2 - capsule.width / 2, 0)

  const pastStraightPart = Math.max(Math.abs(along) - straightHalf, 0)
  return Math.hypot(across, pastStraightPart) <= halfWidth
}

/** The same angle expressed between -π and π, so a return to zero takes the short way round. */
export function wrapAngle(angle: number): number {
  const turn = Math.PI * 2
  const wrapped = ((((angle + Math.PI) % turn) + turn) % turn) - Math.PI
  // The modulo above maps +π to -π; keep +π as it was given.
  return wrapped === -Math.PI && angle > 0 ? Math.PI : wrapped
}
