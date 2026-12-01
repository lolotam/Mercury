import type { CapsuleOnScreen } from './capsule-hit'
import { restPose, type StagePose } from './pose'

export interface ViewportFraction {
  x: number
  y: number
}

/**
 * The single shared stage. The scroll timeline writes `target`; the 3D scene
 * reads it every frame and eases toward it. Both sides are plain mutable
 * objects on purpose: they change every frame and must never trigger a React render.
 */
export const stage = {
  /** The pose the scroll position asks for. */
  target: { ...restPose } as StagePose,
  /** Pointer position, -1 to 1 on each axis, origin at the viewport centre, y down as on screen. */
  pointer: { x: 0, y: 0 },
  /** Scroll speed in pixels per frame; makes the liquid slosh. */
  scrollVelocity: 0,
  /** Where each partner orb lands: the centre of that partner's logo card. */
  orbTargets: [] as ViewportFraction[],
  /** Globe centre and radius (fraction of the viewport height) for the current layout. */
  globe: { x: 0.2, y: 0, radius: 0.36 },
  /** Where the capsule is on screen; written by the scene every frame, read by the grab handler. */
  capsuleOnScreen: { x: 0, y: 0, length: 0, width: 0, roll: 0, grabbable: false } as CapsuleOnScreen,
  /**
   * The extra turn the visitor has given the capsule by hand, in radians, and how fast
   * it is still turning. Written by the grab handler while held and by the scene after release.
   */
  grab: { dragging: false, spin: 0, tilt: 0, spinSpeed: 0, tiltSpeed: 0 },
}

export const STAGE_READY_EVENT = 'mercury:stage-ready'
