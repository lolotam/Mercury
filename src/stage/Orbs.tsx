'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

import { orbFlight } from './orb-flight'
import { brandGradient, easeOutCubic, type LivePose, type StageAnchors } from './scene-shared'
import { stage } from './stage-store'

/** Orb radius as a fraction of the viewport height. */
const ORB_SIZE = 0.016

interface OrbsProps {
  live: LivePose
  anchors: StageAnchors
  /** One orb per partner. */
  count: number
}

export function Orbs({ live, anchors, count }: OrbsProps) {
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const { viewport } = useThree()

  const colors = useMemo(
    () => Array.from({ length: count }, (_, index) => brandGradient(count > 1 ? index / (count - 1) : 0)),
    [count],
  )

  const scratch = useMemo(
    () => ({ target: new THREE.Vector3(), control: new THREE.Vector3(), position: new THREE.Vector3() }),
    [],
  )

  useFrame(() => {
    const pose = live.current
    if (!pose) return

    const radius = ORB_SIZE * viewport.height

    meshes.current.forEach((mesh, index) => {
      if (!mesh) return

      const flight = orbFlight(pose.orbs, index, count)
      const landing = stage.orbTargets[index]
      mesh.visible = flight > 0.001 && flight < 0.999 && landing !== undefined
      if (!mesh.visible || !landing) return

      const eased = easeOutCubic(flight)
      const { target, control, position } = scratch
      target.set(landing.x * viewport.width, landing.y * viewport.height, 0.4)

      // Bow the path outward, alternating sides, so the orbs fan out instead of overlapping.
      const side = index % 2 === 0 ? 1 : -1
      control
        .copy(anchors.mouth)
        .lerp(target, 0.5)
        .add(position.set(side * 0.12 * viewport.width, 0.1 * viewport.height, 0.6))

      // Quadratic Bezier from the capsule's mouth to the card.
      const inverse = 1 - eased
      position
        .copy(anchors.mouth)
        .multiplyScalar(inverse * inverse)
        .addScaledVector(control, 2 * inverse * eased)
        .addScaledVector(target, eased * eased)

      mesh.position.copy(position)
      // Swell on leaving the capsule, shrink to nothing on reaching the card.
      mesh.scale.setScalar(radius * Math.pow(Math.sin(Math.PI * flight), 0.6))
    })
  })

  return (
    <>
      {colors.map((color, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            meshes.current[index] = mesh
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.55}
            roughness={0.25}
            toneMapped={false}
          />
        </mesh>
      ))}
    </>
  )
}
