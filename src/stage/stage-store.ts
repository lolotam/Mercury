import type { CapsuleOnScreen } from './capsule-hit'
import type { GlobeOnScreen } from './globe-hit'
import { restingGrab } from './grab'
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
  /** Where the globe is on screen; written by the scene every frame, read by the grab handler. */
  globeOnScreen: { x: 0, y: 0, radius: 0, grabbable: false } as GlobeOnScreen,
  /** The turn the visitor has given each object by hand (see grab.ts). */
  capsuleGrab: restingGrab(),
  globeGrab: restingGrab(),
}

export const STAGE_READY_EVENT = 'mercury:stage-ready'
