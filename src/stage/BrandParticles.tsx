'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import {
  brandGradient,
  clamp01,
  easeOutCubic,
  seeded,
  type LivePose,
  type StageAnchors,
} from './scene-shared'

/** Particle radius as a fraction of the viewport height. */
const PARTICLE_SIZE = 0.006
/** The ring the particles orbit in leans back from the viewer by this angle. */
const RING_LEAN = 0.5

interface Orbit {
  /** Orbit radius, in capsule lengths. */
  radius: number
  startAngle: number
  /** Radians per second. */
  speed: number
  /** Height above the ring plane, in capsule lengths. */
  lift: number
  size: number
}

interface BrandParticlesProps {
  live: LivePose
  anchors: StageAnchors
  /** One particle per brand. */
  count: number
}

/** A halo of small spheres, one per brand, orbiting the capsule. */
export function BrandParticles({ live, anchors, count }: BrandParticlesProps) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const { viewport } = useThree()

  const orbits = useMemo<Orbit[]>(
    () =>
      Array.from({ length: count }, (_, index) => ({
        radius: 0.62 + seeded(index, 1) * 0.5,
        startAngle: seeded(index, 2) * Math.PI * 2,
        speed: 0.18 + seeded(index, 3) * 0.3,
        lift: (seeded(index, 4) - 0.5) * 0.16,
        size: 0.6 + seeded(index, 5) * 0.8,
      })),
    [count],
  )

  useEffect(() => {
    const instances = mesh.current
    if (!instances) return
    const color = new THREE.Color()
    orbits.forEach((_, index) => {
      instances.setColorAt(index, brandGradient(seeded(index, 6), color))
    })
    if (instances.instanceColor) instances.instanceColor.needsUpdate = true
  }, [orbits])

  const transform = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ clock }) => {
    const instances = mesh.current
    const pose = live.current
    if (!instances || !pose) return

    const spread = easeOutCubic(clamp01(pose.particles))
    instances.visible = spread > 0.004
    if (!instances.visible) return

    const time = clock.elapsedTime
    const unit = anchors.capsuleLength
    const baseSize = PARTICLE_SIZE * viewport.height * spread
    const cosLean = Math.cos(RING_LEAN)
    const sinLean = Math.sin(RING_LEAN)

    orbits.forEach((orbit, index) => {
      // Particles spiral out of the capsule as the spread grows.
      const angle = orbit.startAngle + time * orbit.speed + spread * 2.4
      const radius = orbit.radius * unit * spread
      const x = Math.cos(angle) * radius
      const depth = Math.sin(angle) * radius
      const lift = orbit.lift * unit * spread

      transform.position.set(
        anchors.center.x + x,
        anchors.center.y + lift * cosLean + depth * sinLean * 0.5,
        anchors.center.z + depth * cosLean,
      )
      transform.scale.setScalar(baseSize * orbit.size)
      transform.updateMatrix()
      instances.setMatrixAt(index, transform.matrix)
    })

    instances.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} visible={false} frustumCulled={false}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshStandardMaterial roughness={0.3} toneMapped={false} />
    </instancedMesh>
  )
}
