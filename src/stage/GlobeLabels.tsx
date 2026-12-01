'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import * as THREE from 'three'

import { buildRouteArc, geoToVector, KUWAIT, type CountryPlace } from './geo'
import type { LabelElements } from './GlobeLabelLayer'
import { staggeredProgress } from './orb-flight'
import { clamp01, type LivePose } from './scene-shared'

/** Points checked along each route when looking for the first one in view. */
const ARC_SAMPLES = 48
/** Slightly inside the ocean sphere, so points on the surface do not hide themselves. */
const OCCLUDER_RADIUS = 0.985
/** How quickly a label fades in once its route reaches it, as a share of the route. */
const REVEAL_SPAN = 0.12

const ray = new THREE.Ray()
const nearest = new THREE.Vector3()

/** True when no part of the sphere (`centre`, `radius`) lies between the eye and `point`. */
function isUnobstructed(eye: THREE.Vector3, point: THREE.Vector3, centre: THREE.Vector3, radius: number): boolean {
  ray.origin.copy(eye)
  ray.direction.copy(point).sub(eye).normalize()
  const missSquared = ray.closestPointToPoint(centre, nearest).distanceToSquared(centre)
  const radiusSquared = radius * radius
  if (missSquared >= radiusSquared) return true
  const entry = eye.distanceTo(nearest) - Math.sqrt(radiusSquared - missSquared)
  return entry > eye.distanceTo(point) - 1e-4
}

interface GlobeLabelsProps {
  live: LivePose
  globe: RefObject<THREE.Group | null>
  places: CountryPlace[]
  /** The label elements drawn over the canvas; the destination's comes after the places'. */
  elements: LabelElements
  routeCount: number
  /** How much of one route is drawn before the next one starts. */
  routeStagger: number
}

/**
 * Moves the country labels drawn over the canvas so each sits where its route
 * leaves the surface; a country on the far side is shown where its route comes
 * over the edge, and each appears as its route is drawn to that point. The
 * labels are plain page elements rather than part of the 3D scene.
 */
export function GlobeLabels({ live, globe, places, elements, routeCount, routeStagger }: GlobeLabelsProps) {
  const { camera, size } = useThree()

  const arcs = useMemo(
    () =>
      places.map(({ point }) =>
        buildRouteArc(point, KUWAIT, 1, ARC_SAMPLES).map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      ),
    [places],
  )
  const destination = useMemo(() => new THREE.Vector3(...geoToVector(KUWAIT, 1.006)), [])

  const scratch = useMemo(() => ({ point: new THREE.Vector3(), centre: new THREE.Vector3() }), [])

  useFrame(() => {
    const sphere = globe.current
    const pose = live.current
    if (!sphere || !pose) return

    sphere.updateWorldMatrix(true, false)
    const presence = sphere.visible ? clamp01(pose.globe) : 0
    sphere.getWorldPosition(scratch.centre)
    const radius = sphere.scale.x * OCCLUDER_RADIUS

    const inView = (local: THREE.Vector3) =>
      isUnobstructed(camera.position, scratch.point.copy(local).applyMatrix4(sphere.matrixWorld), scratch.centre, radius)

    /** Puts a label over a point given in the globe's own space. */
    const place = (element: HTMLElement, local: THREE.Vector3, opacity: number) => {
      element.style.opacity = String(opacity)
      if (opacity <= 0) return
      const ndc = scratch.point.copy(local).applyMatrix4(sphere.matrixWorld).project(camera)
      const x = ((ndc.x + 1) / 2) * size.width
      const y = ((1 - ndc.y) / 2) * size.height
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }

    arcs.forEach((arc, index) => {
      const element = elements.current[index]
      if (!element) return

      const firstInView = presence > 0 ? arc.findIndex(inView) : -1
      if (firstInView < 0) {
        element.style.opacity = '0'
        return
      }

      const progress = staggeredProgress(pose.routes, places[index]!.routeIndex, routeCount, routeStagger)
      const reveal = clamp01((progress - firstInView / ARC_SAMPLES) / REVEAL_SPAN)
      place(element, arc[firstInView]!, presence * reveal)
    })

    const destinationElement = elements.current[places.length]
    if (destinationElement) {
      place(destinationElement, destination, presence * clamp01(pose.routes * 2 - 0.6))
    }
  })

  return null
}
