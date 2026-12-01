/**
 * The extra turn a visitor has given a 3D object by hand, in radians, and how fast it is
 * still turning. Written by the grab handler while the object is held and by the scene after.
 */
export interface GrabState {
  dragging: boolean
  /** Around the object's own upright axis: what a sideways drag does. */
  spin: number
  /** Tipping toward or away from the viewer: what an up-or-down drag does. */
  tilt: number
  spinSpeed: number
  tiltSpeed: number
}

/** How a let-go object finds its way home: stiffness pulls it back, damping stops it swinging for long. */
export interface ReturnSpring {
  stiffness: number
  damping: number
}

export const restingGrab = (): GrabState => ({ dragging: false, spin: 0, tilt: 0, spinSpeed: 0, tiltSpeed: 0 })

/** One frame of a let-go object gliding on with the speed it was given while a spring brings it back. */
export function settleGrab(grab: GrabState, delta: number, spring: ReturnSpring): void {
  if (grab.dragging) return
  // A long frame (a tab coming back to the front) would overshoot the spring; take it in one short step.
  const step = Math.min(delta, 0.05)
  grab.spinSpeed += (-spring.stiffness * grab.spin - spring.damping * grab.spinSpeed) * step
  grab.tiltSpeed += (-spring.stiffness * grab.tilt - spring.damping * grab.tiltSpeed) * step
  grab.spin += grab.spinSpeed * step
  grab.tilt += grab.tiltSpeed * step
}
