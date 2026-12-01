'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { buildRouteArc, geoToVector, KUWAIT, type CountryPlace, type GeoPoint } from './geo'
import type { LabelElements } from './GlobeLabelLayer'
import { GlobeLabels } from './GlobeLabels'
import { settleGrab, type ReturnSpring } from './grab'
import { staggeredProgress } from './orb-flight'
import type { QualitySettings } from './quality'
import { BRAND, brandGradient, clamp01, type LivePose } from './scene-shared'
import { stage } from './stage-store'

/** The globe sits behind the capsule so the two never intersect. */
const GLOBE_DEPTH = -3
const ROUTE_RADIAL_SEGMENTS = 6
const ROUTE_THICKNESS = 0.0045
/** Each route starts drawing this fraction of one route's drawing after the previous one. */
const ROUTE_STAGGER = 0.08
const DOT_SIZE = 0.017

const KUWAIT_LONGITUDE = THREE.MathUtils.degToRad(KUWAIT.longitude)
// Tilt a little less than Kuwait's latitude so Kuwait rests just above the centre.
const GLOBE_TILT = THREE.MathUtils.degToRad(KUWAIT.latitude) * 0.6

/** Softer than the capsule's: a turned globe drifts on a while before it brings Kuwait back to the front. */
const RETURN_SPRING: ReturnSpring = { stiffness: 2, damping: 2.2 }
/** Smaller than this on screen, or fainter, the globe cannot be taken hold of. */
const MIN_GRAB_RADIUS_PX = 80
const MIN_GRAB_PRESENCE = 0.9

const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  void main() {
    float glow = pow(0.74 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
    gl_FragColor = vec4(uColor, 1.0) * glow * uOpacity;
  }
`

function createDotTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    context.beginPath()
    context.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
    context.fillStyle = '#ffffff'
    context.fill()
  }
  return new THREE.CanvasTexture(canvas)
}

/** Land dots as xyz positions on the unit sphere, or null until loaded. */
function useLandDots(stride: number): Float32Array | null {
  const [positions, setPositions] = useState<Float32Array | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch('/data/globe-dots.json', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<{ points: number[] }>
      })
      .then(({ points }) => {
        const dots: number[] = []
        for (let index = 0; index + 1 < points.length; index += 2 * stride) {
          dots.push(...geoToVector({ latitude: points[index]!, longitude: points[index + 1]! }))
        }
        setPositions(new Float32Array(dots))
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // The globe still shows its sphere, routes and markers without the land dots.
        console.error('Globe: land dots failed to load.', error)
      })

    return () => controller.abort()
  }, [stride])

  return positions
}

function createRouteGeometry(from: GeoPoint, segments: number): THREE.TubeGeometry {
  const points = buildRouteArc(from, KUWAIT, 1, segments).map(
    ([x, y, z]) => new THREE.Vector3(x, y, z),
  )
  const geometry = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points),
    segments,
    ROUTE_THICKNESS,
    ROUTE_RADIAL_SEGMENTS,
    false,
  )

  // Colour each route along its length with the brand gradient.
  const uv = geometry.getAttribute('uv')
  const colors = new Float32Array(uv.count * 3)
  const color = new THREE.Color()
  for (let index = 0; index < uv.count; index += 1) {
    brandGradient(uv.getX(index), color).toArray(colors, index * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setDrawRange(0, 0)
  return geometry
}

interface GlobeProps {
  live: LivePose
  /** Partner headquarters; each gets a marker and a route to Kuwait. */
  origins: GeoPoint[]
  /** One per partner country, for the labels over the globe. */
  places: CountryPlace[]
  labels: LabelElements
  settings: QualitySettings
}

export function Globe({ live, origins, places, labels, settings }: GlobeProps) {
  const group = useRef<THREE.Group>(null)
  const beacon = useRef<THREE.Mesh>(null)
  const { camera, viewport, size } = useThree()

  const landDots = useLandDots(settings.globeDotStride)
  const dotTexture = useMemo(() => createDotTexture(), [])

  const materials = useMemo(
    () => ({
      ocean: new THREE.MeshBasicMaterial({ color: '#0B2634', transparent: true }),
      dots: new THREE.PointsMaterial({
        color: '#9CCFE6',
        map: dotTexture,
        alphaTest: 0.4,
        transparent: true,
        depthWrite: false,
        sizeAttenuation: true,
      }),
      routes: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, toneMapped: false }),
      marker: new THREE.MeshBasicMaterial({ color: BRAND.ember, transparent: true, toneMapped: false }),
      beacon: new THREE.MeshBasicMaterial({
        color: '#FFD2A8',
        transparent: true,
        toneMapped: false,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      atmosphere: new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        uniforms: { uColor: { value: new THREE.Color(BRAND.steel) }, uOpacity: { value: 0 } },
      }),
    }),
    [dotTexture],
  )

  const routes = useMemo(
    () => origins.map((origin) => createRouteGeometry(origin, settings.routeSegments)),
    [origins, settings.routeSegments],
  )

  const markerPositions = useMemo(() => origins.map((origin) => geoToVector(origin, 1.004)), [origins])
  const kuwaitPosition = useMemo(() => new THREE.Vector3(...geoToVector(KUWAIT, 1.006)), [])

  useEffect(() => () => routes.forEach((geometry) => geometry.dispose()), [routes])
  useEffect(
    () => () => {
      Object.values(materials).forEach((material) => material.dispose())
      dotTexture.dispose()
    },
    [materials, dotTexture],
  )

  // A globe that is no longer drawn must not leave a place on screen that still catches the pointer.
  useEffect(
    () => () => {
      stage.globeOnScreen.grabbable = false
    },
    [],
  )

  // Face the beacon ring outward from the globe's surface.
  useEffect(() => {
    beacon.current?.lookAt(kuwaitPosition.clone().multiplyScalar(2))
  }, [kuwaitPosition])

  useFrame(({ clock }, delta) => {
    const globe = group.current
    const pose = live.current
    if (!globe || !pose) return

    // Once let go, the globe glides on, then turns back to Kuwait (see stage-grab.ts).
    const grab = stage.globeGrab
    settleGrab(grab, delta, RETURN_SPRING)

    const presence = clamp01(pose.globe)
    globe.visible = presence > 0.01
    if (!globe.visible) {
      stage.globeOnScreen.grabbable = false
      return
    }

    const view = viewport.getCurrentViewport(camera, [0, 0, GLOBE_DEPTH])
    const radius = Math.min(stage.globe.radius * view.height, view.width * 0.46)
    const drawnRadius = radius * (0.8 + 0.2 * presence)

    globe.position.set(stage.globe.x * view.width, stage.globe.y * view.height, GLOBE_DEPTH)
    globe.scale.setScalar(drawnRadius)
    globe.rotation.set(GLOBE_TILT + grab.tilt, -KUWAIT_LONGITUDE + pose.globeTurn + grab.spin, 0)

    const onScreen = stage.globeOnScreen
    onScreen.x = (stage.globe.x + 0.5) * size.width
    onScreen.y = (0.5 - stage.globe.y) * size.height
    onScreen.radius = (drawnRadius / view.height) * size.height
    onScreen.grabbable = presence > MIN_GRAB_PRESENCE && onScreen.radius >= MIN_GRAB_RADIUS_PX

    materials.ocean.opacity = presence
    materials.dots.opacity = presence * 0.95
    materials.dots.size = DOT_SIZE * radius
    materials.routes.opacity = presence
    materials.marker.opacity = presence
    if (materials.atmosphere.uniforms.uOpacity) materials.atmosphere.uniforms.uOpacity.value = presence

    // Draw the routes one after another as `routes` goes from 0 to 1.
    routes.forEach((geometry, index) => {
      const progress = staggeredProgress(pose.routes, index, routes.length, ROUTE_STAGGER)
      const segments = Math.floor(progress * settings.routeSegments)
      geometry.setDrawRange(0, segments * ROUTE_RADIAL_SEGMENTS * 6)
    })

    if (beacon.current) {
      const pulse = (clock.elapsedTime * 0.6) % 1
      beacon.current.scale.setScalar(1 + pulse * 2.2)
      materials.beacon.opacity = presence * (1 - pulse) * clamp01(pose.routes * 2)
    }
    // Runs before the default callbacks, so the labels read this frame's pose of the globe.
  }, -1)

  return (
    <group ref={group} visible={false}>
      <mesh material={materials.ocean}>
        <sphereGeometry args={[0.992, 48, 32]} />
      </mesh>
      <mesh material={materials.atmosphere} scale={1.14}>
        <sphereGeometry args={[1, 48, 32]} />
      </mesh>

      {landDots && (
        <points material={materials.dots} renderOrder={1}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[landDots, 3]} />
          </bufferGeometry>
        </points>
      )}

      {routes.map((geometry, index) => (
        <mesh key={index} geometry={geometry} material={materials.routes} renderOrder={2} />
      ))}

      {markerPositions.map((position, index) => (
        <mesh key={index} position={position} material={materials.marker}>
          <sphereGeometry args={[0.011, 12, 12]} />
        </mesh>
      ))}

      <mesh position={kuwaitPosition} material={materials.marker}>
        <sphereGeometry args={[0.018, 16, 16]} />
      </mesh>
      <mesh ref={beacon} position={kuwaitPosition} material={materials.beacon} renderOrder={3}>
        <ringGeometry args={[0.024, 0.03, 40]} />
      </mesh>

      <GlobeLabels
        live={live}
        globe={group}
        places={places}
        elements={labels}
        routeCount={origins.length}
        routeStagger={ROUTE_STAGGER}
      />
    </group>
  )
}
