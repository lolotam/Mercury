'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import type { LayoutRange } from './quality'
import { BRAND, clamp01, type LivePose } from './scene-shared'

/** Where the ribbon runs for each layout: vertical centre and thickness, as fractions of the viewport height. */
const ribbonPlacement: Record<LayoutRange, { y: number; thickness: number }> = {
  desktop: { y: -0.36, thickness: 0.085 },
  tablet: { y: -0.43, thickness: 0.06 },
  phone: { y: 0.07, thickness: 0.04 },
}

const RIBBON_DEPTH = -1.2

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 point = position;

    // Twist the band around its long axis, then let it rise and fall.
    float twist = point.x * 3.2 + uTime * 0.25;
    vec3 shaped = vec3(point.x, point.y * cos(twist), point.y * sin(twist));
    shaped.y += sin(point.x * 7.0 + uTime * 0.6) * 0.45 + sin(point.x * 13.0 - uTime * 0.4) * 0.18;
    shaped.z += cos(point.x * 5.0 + uTime * 0.5) * 0.6;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(shaped, 1.0);
  }
`

// The logo's band: orange on the left, red in the middle, steel blue on the right.
const fragmentShader = /* glsl */ `
  uniform float uPresence;
  uniform vec3 uEmber;
  uniform vec3 uCrimson;
  uniform vec3 uSteel;
  varying vec2 vUv;

  void main() {
    vec3 color = mix(uEmber, uCrimson, smoothstep(0.05, 0.5, vUv.x));
    color = mix(color, uSteel, smoothstep(0.5, 0.95, vUv.x));
    if (!gl_FrontFacing) color *= 0.84;

    float softEdge = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    // The ribbon unrolls from the left as its presence grows.
    float unrolled = 1.0 - smoothstep(uPresence * 1.25 - 0.25, uPresence * 1.25, vUv.x);

    gl_FragColor = vec4(color, softEdge * unrolled * min(uPresence * 1.5, 1.0));
    #include <colorspace_fragment>
  }
`

interface RibbonProps {
  live: LivePose
  layout: LayoutRange
}

export function Ribbon({ live, layout }: RibbonProps) {
  const mesh = useRef<THREE.Mesh>(null)
  const { camera, viewport } = useThree()

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uPresence: { value: 0 },
          uEmber: { value: new THREE.Color(BRAND.ember) },
          uCrimson: { value: new THREE.Color(BRAND.crimson) },
          uSteel: { value: new THREE.Color(BRAND.steel) },
        },
      }),
    [],
  )

  useEffect(() => () => material.dispose(), [material])

  useFrame(({ clock }) => {
    const ribbon = mesh.current
    const pose = live.current
    if (!ribbon || !pose) return

    const presence = clamp01(pose.ribbon)
    ribbon.visible = presence > 0.01
    if (!ribbon.visible) return

    const view = viewport.getCurrentViewport(camera, [0, 0, RIBBON_DEPTH])
    const { y, thickness } = ribbonPlacement[layout]
    const band = thickness * view.height

    ribbon.position.set(0, y * view.height, RIBBON_DEPTH)
    ribbon.scale.set(view.width * 1.25, band, band)

    if (material.uniforms.uTime) material.uniforms.uTime.value = clock.elapsedTime
    if (material.uniforms.uPresence) material.uniforms.uPresence.value = presence
  })

  return (
    <mesh ref={mesh} material={material} visible={false} frustumCulled={false}>
      <planeGeometry args={[1, 1, 200, 10]} />
    </mesh>
  )
}
