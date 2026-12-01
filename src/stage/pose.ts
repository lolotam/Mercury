/**
 * A pose is the complete state of the 3D stage at one moment of the story.
 * Scroll moves the stage from pose to pose; the scene only ever reads poses.
 *
 * Positions and sizes are fractions of the viewport, so one pose works at any
 * screen size: x and y run from -0.5 to 0.5 with the origin at the centre and
 * y pointing up; `scale` is the capsule's length as a fraction of the viewport height.
 */
export interface StagePose {
  x: number
  y: number
  scale: number
  /** Capsule rotation in radians: tilt = toward the viewer, spin = around its own axis, roll = lean. */
  tilt: number
  spin: number
  roll: number
  /** 0 = cap closed, 1 = cap lifted off. */
  open: number
  /** 0 = empty, 1 = full. */
  fill: number
  /** 0 = capsule absent, 1 = fully present. */
  capsule: number
  globe: number
  /** Extra globe rotation in radians; 0 puts Kuwait at the front. */
  globeTurn: number
  /** 0 = no routes drawn, 1 = every route reaches Kuwait. */
  routes: number
  /** 0 = partner orbs still inside the capsule, 1 = every orb has reached its card. */
  orbs: number
  /** 0 = brand particles collapsed into the capsule, 1 = orbiting at full radius. */
  particles: number
  ribbon: number
  /** 0 = light page, 1 = dark page. */
  dark: number
}

export const restPose: StagePose = {
  x: 0,
  y: 0,
  scale: 0.5,
  tilt: 0,
  spin: 0,
  roll: 0,
  open: 0,
  fill: 0.45,
  capsule: 1,
  globe: 0,
  globeTurn: 0,
  routes: 0,
  orbs: 0,
  particles: 0,
  ribbon: 0,
  dark: 0,
}

export const poseKeys = Object.keys(restPose) as (keyof StagePose)[]

/** A full pose from the resting pose plus the given changes. */
export function pose(changes: Partial<StagePose> = {}): StagePose {
  return { ...restPose, ...changes }
}

/** Linear blend between two poses; `amount` 0 returns `from`, 1 returns `to`. */
export function mixPose(from: StagePose, to: StagePose, amount: number): StagePose {
  const mixed = { ...from }
  for (const key of poseKeys) {
    // Weighted sum, not from + (to - from) * amount: it returns exactly `to` at 1.
    mixed[key] = from[key] * (1 - amount) + to[key] * amount
  }
  return mixed
}
