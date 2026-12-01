import type { RefObject } from 'react'
import * as THREE from 'three'

import { BRAND } from './brand'
import type { StagePose } from './pose'

export { BRAND }

/** Points in space that one scene object publishes and others follow. */
export interface StageAnchors {
  /** Centre of the capsule. */
  center: THREE.Vector3
  /** The capsule's opening, where partner orbs emerge. */
  mouth: THREE.Vector3
  /** The capsule's current length in world units. */
  capsuleLength: number
}

export function createAnchors(): StageAnchors {
  return { center: new THREE.Vector3(), mouth: new THREE.Vector3(), capsuleLength: 1 }
}

/** The eased pose the scene draws this frame. */
export type LivePose = RefObject<StagePose>

const gradientStops = [BRAND.ember, BRAND.crimson, BRAND.steel].map((hex) => new THREE.Color(hex))

/** A colour along the brand gradient: 0 = orange, 0.5 = red, 1 = steel blue. */
export function brandGradient(amount: number, target = new THREE.Color()): THREE.Color {
  const clamped = THREE.MathUtils.clamp(amount, 0, 1)
  const [ember, crimson, steel] = gradientStops as [THREE.Color, THREE.Color, THREE.Color]
  return clamped < 0.5
    ? target.copy(ember).lerp(crimson, clamped * 2)
    : target.copy(crimson).lerp(steel, (clamped - 0.5) * 2)
}

export const easeOutCubic = (amount: number) => 1 - Math.pow(1 - amount, 3)

export const clamp01 = (value: number) => THREE.MathUtils.clamp(value, 0, 1)

/** Deterministic pseudo-random number in [0, 1) for an index, so layouts never jump between renders. */
export function seeded(index: number, salt = 0): number {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return value - Math.floor(value)
}
