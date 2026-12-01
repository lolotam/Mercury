'use client'

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { wrapAngle } from './capsule-hit'
import type { GlassMode } from './quality'
import { BRAND, type LivePose, type StageAnchors } from './scene-shared'
import { stage } from './stage-store'

// Capsule proportions in model units. The capsule stands along the y axis.
// It is slimmer and longer than the capsule in the logo, at the owner's request.
const RADIUS = 0.43
const BODY_LENGTH = 1.25
const CAPSULE_LENGTH = BODY_LENGTH + RADIUS * 2
/** Height at which the cap's rim sits on the glass body. */
const CAP_RIM_Y = 0.08
const CAP_RADIUS = RADIUS * 1.045
// After the visitor lets go, the capsule glides on with the speed it was given and a soft
// spring brings it back to its pose: stiffness pulls it home, damping stops it swinging for long.
const RETURN_STIFFNESS = 5
const RETURN_DAMPING = 3
/** Shorter than this on screen, the capsule is too small to take hold of. */
const MIN_GRAB_LENGTH_PX = 150

/** The capsule is drawn this much longer than the poses ask for, which lengthens it in every chapter at once. */
const LENGTH_SCALE = 1.06

// The company wordmark is printed in white around the cap, once on each side.
const IMPRINT_TEXTURE = '/brand/mercury-wordmark-white.png'
/** Width divided by height of the wordmark artwork. */
const IMPRINT_ASPECT = 1227 / 214
const IMPRINT_HEIGHT = 0.16
const IMPRINT_RADIUS = CAP_RADIUS * 1.004
/** How much of the cap's circumference one imprint wraps, in radians. */
const IMPRINT_ARC = (IMPRINT_HEIGHT * IMPRINT_ASPECT) / IMPRINT_RADIUS
/** Halfway up the straight part of the cap. */
const IMPRINT_Y = (CAP_RIM_Y + BODY_LENGTH / 2) / 2

/** The liquid is a slightly smaller capsule inside the glass. */
const LIQUID_RADIUS = RADIUS * 0.88
const LIQUID_BODY_LENGTH = BODY_LENGTH * 0.96

const liquidVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

// The liquid stays level with the world, not with the capsule: everything above
// a tilting plane is discarded, and the inside faces left visible through the
// cut are painted as the liquid's surface.
const liquidFragmentShader = /* glsl */ `
  uniform vec3 uCenter;
  uniform float uSurfaceHeight;
  uniform float uBandDepth;
  uniform vec2 uSlosh;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uSurfaceColor;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  void main() {
    vec3 fromCenter = vWorldPosition - uCenter;
    float surface = uSurfaceHeight + uSlosh.x * fromCenter.x + uSlosh.y * fromCenter.z;
    if (fromCenter.y > surface) discard;

    vec3 color;
    if (gl_FrontFacing) {
      float depth = clamp((surface - fromCenter.y) / uBandDepth, 0.0, 1.0);
      color = mix(uShallowColor, uDeepColor, smoothstep(0.0, 1.0, depth));
      vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
      float rim = pow(1.0 - max(dot(normalize(vWorldNormal), viewDirection), 0.0), 2.5);
      color += rim * 0.22;
    } else {
      color = uSurfaceColor;
    }

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

// A soft steel-blue edge, like the outline of the capsule in the logo, so the
// clear glass still reads as a shape against a white page.
const rimVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`

const rimFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    float edge = pow(1.0 - facing, 2.6);
    gl_FragColor = vec4(uColor, edge * 0.7);
    #include <colorspace_fragment>
  }
`

function createCapGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(CAP_RADIUS, CAP_RIM_Y),
    new THREE.Vector2(CAP_RADIUS, BODY_LENGTH / 2),
  ]
  const domeSteps = 14
  for (let step = 1; step <= domeSteps; step += 1) {
    const angle = (step / domeSteps) * (Math.PI / 2)
    profile.push(
      new THREE.Vector2(
        Math.cos(angle) * CAP_RADIUS,
        BODY_LENGTH / 2 + Math.sin(angle) * CAP_RADIUS,
      ),
    )
  }
  return new THREE.LatheGeometry(profile, 56)
}

function GlassMaterial({ mode }: { mode: GlassMode }) {
  if (mode === 'simple') {
    return (
      <meshPhysicalMaterial
        color="#dcedf5"
        transparent
        opacity={0.22}
        roughness={0.05}
        clearcoat={1}
        depthWrite={false}
      />
    )
  }
  return (
    <meshPhysicalMaterial
      color="#f4fbff"
      transmission={1}
      thickness={mode === 'refractive' ? 0.5 : 0.3}
      dispersion={mode === 'refractive' ? 4 : 0}
      ior={1.28}
      roughness={0.03}
      clearcoat={1}
      clearcoatRoughness={0.05}
    />
  )
}

interface CapsuleProps {
  live: LivePose
  anchors: StageAnchors
  glass: GlassMode
  /** 0 to 1; scales the capsule in when the scene first appears. */
  intro: React.RefObject<number>
}

export function Capsule({ live, anchors, glass, intro }: CapsuleProps) {
  const rig = useRef<THREE.Group>(null)
  const cap = useRef<THREE.Group>(null)
  const { viewport, size } = useThree()

  const geometry = useMemo(
    () => ({
      glass: new THREE.CapsuleGeometry(RADIUS, BODY_LENGTH, 16, 56),
      liquid: new THREE.CapsuleGeometry(LIQUID_RADIUS, LIQUID_BODY_LENGTH, 12, 40),
      cap: createCapGeometry(),
      // An open strip of cylinder, centred on the side that faces the viewer at spin 0.
      imprint: new THREE.CylinderGeometry(
        IMPRINT_RADIUS,
        IMPRINT_RADIUS,
        IMPRINT_HEIGHT,
        48,
        1,
        true,
        -IMPRINT_ARC / 2,
        IMPRINT_ARC,
      ),
    }),
    [],
  )

  const liquidMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: liquidVertexShader,
        fragmentShader: liquidFragmentShader,
        side: THREE.DoubleSide,
        uniforms: {
          uCenter: { value: new THREE.Vector3() },
          uSurfaceHeight: { value: 0 },
          uBandDepth: { value: 0.3 },
          uSlosh: { value: new THREE.Vector2() },
          uDeepColor: { value: new THREE.Color(BRAND.crimson) },
          uShallowColor: { value: new THREE.Color('#D6452F') },
          uSurfaceColor: { value: new THREE.Color(BRAND.ember) },
        },
      }),
    [],
  )

  const rimMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: rimVertexShader,
        fragmentShader: rimFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: { uColor: { value: new THREE.Color(BRAND.steel) } },
      }),
    [],
  )

  useEffect(
    () => () => {
      geometry.glass.dispose()
      geometry.liquid.dispose()
      geometry.cap.dispose()
      geometry.imprint.dispose()
      liquidMaterial.dispose()
      rimMaterial.dispose()
    },
    [geometry, liquidMaterial, rimMaterial],
  )

  // A capsule that is no longer drawn (the scene is rebuilt when the quality tier changes)
  // must not leave a place on screen that still catches the pointer.
  useEffect(
    () => () => {
      stage.capsuleOnScreen.grabbable = false
    },
    [],
  )

  // The imprint appears once its artwork has loaded; the capsule does not wait for it.
  const [imprint, setImprint] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let loaded: THREE.Texture | undefined
    let cancelled = false
    new THREE.TextureLoader().load(IMPRINT_TEXTURE, (texture) => {
      if (cancelled) {
        texture.dispose()
        return
      }
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 8
      loaded = texture
      setImprint(texture)
    })
    return () => {
      cancelled = true
      loaded?.dispose()
    }
  }, [])

  // Slosh state: how hard the liquid is rocking, and what the capsule did last frame.
  // `idle` is how freely the capsule sways: fully at rest, less while the page scrolls.
  const slosh = useRef({ strength: 0, lastX: 0, lastRoll: 0, lastTilt: 0, idle: 1 })
  const axis = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ clock }, delta) => {
    const group = rig.current
    const capGroup = cap.current
    const pose = live.current
    if (!group || !capGroup || !pose) return

    const time = clock.elapsedTime
    const presence = pose.capsule * (intro.current ?? 1)
    const length = pose.scale * viewport.height * presence * LENGTH_SCALE

    group.visible = length > 0.002
    if (!group.visible) {
      stage.capsuleOnScreen.grabbable = false
      return
    }

    const scale = length / CAPSULE_LENGTH
    const idleFloat = Math.sin(time * 0.8) * 0.012 * viewport.height

    group.position.set(pose.x * viewport.width, pose.y * viewport.height + idleFloat, 0)
    group.scale.setScalar(scale)
    // Order ZXY: spin around the capsule's own axis first, then tilt, then lean in the screen plane.
    group.rotation.order = 'ZXY'
    // While the page is still the capsule rocks gently around its pose, so it never looks
    // frozen and its imprint swings into view; while scrolling it holds steadier.
    const sway = slosh.current
    const grab = stage.grab
    const resting = Math.abs(stage.scrollVelocity) < 0.5
    const swayTarget = grab.dragging ? 0 : resting ? 1 : 0.3
    sway.idle = THREE.MathUtils.damp(sway.idle, swayTarget, 2, delta)

    // Once let go, the capsule glides on, then swings back to its pose (see capsule-grab.ts).
    if (!grab.dragging) {
      const step = Math.min(delta, 0.05)
      grab.spinSpeed += (-RETURN_STIFFNESS * grab.spin - RETURN_DAMPING * grab.spinSpeed) * step
      grab.tiltSpeed += (-RETURN_STIFFNESS * grab.tilt - RETURN_DAMPING * grab.tiltSpeed) * step
      grab.spin += grab.spinSpeed * step
      grab.tilt += grab.tiltSpeed * step
    }

    group.rotation.set(
      pose.tilt + stage.pointer.y * 0.12 + Math.sin(time * 0.7 + 1) * 0.05 * sway.idle + grab.tilt,
      pose.spin + stage.pointer.x * 0.3 + Math.sin(time * 0.45) * 0.45 * sway.idle + grab.spin,
      pose.roll + Math.sin(time * 0.9) * 0.05 * sway.idle,
    )

    capGroup.position.set(pose.open * pose.open * 0.22, pose.open * 0.95, 0)
    capGroup.rotation.y = pose.open * 1.2

    // Rock the liquid when the capsule is moved, turned or scrolled, then let it settle.
    const state = slosh.current
    const disturbance =
      Math.abs(group.rotation.z - state.lastRoll) * 1.4 +
      // Wrapped: when a held capsule is let go its turns are folded back to under one, a
      // jump of a full circle on paper that is no movement at all on screen.
      Math.abs(wrapAngle(group.rotation.x - state.lastTilt)) * 0.8 +
      (Math.abs(group.position.x - state.lastX) / Math.max(viewport.width, 0.001)) * 2.2 +
      Math.abs(stage.scrollVelocity) * 0.0009
    state.strength = Math.min(state.strength * Math.exp(-delta * 2.4) + disturbance, 0.55)
    state.lastX = group.position.x
    state.lastRoll = group.rotation.z
    state.lastTilt = group.rotation.x

    // The liquid fills the capsule's vertical extent, which shrinks as the capsule lies down.
    axis.set(0, 1, 0).applyQuaternion(group.quaternion)
    const halfExtent = scale * (LIQUID_RADIUS + (LIQUID_BODY_LENGTH / 2) * Math.abs(axis.y))
    const uniforms = liquidMaterial.uniforms
    uniforms.uCenter?.value.copy(group.position)
    if (uniforms.uSurfaceHeight) uniforms.uSurfaceHeight.value = (pose.fill * 2 - 1) * halfExtent * 0.94
    if (uniforms.uBandDepth) uniforms.uBandDepth.value = Math.max(halfExtent * 0.55, 0.0001)
    uniforms.uSlosh?.value.set(
      Math.sin(time * 6.1) * state.strength,
      Math.cos(time * 4.7) * state.strength * 0.6,
    )

    anchors.center.copy(group.position)
    anchors.capsuleLength = length

    // Report where the capsule is on screen, so the pointer can take hold of it. It can be
    // held only while it is whole, upright enough and large: not when open, pouring, or over the globe.
    const onScreen = stage.capsuleOnScreen
    onScreen.x = (group.position.x / viewport.width + 0.5) * size.width
    onScreen.y = (0.5 - group.position.y / viewport.height) * size.height
    const fullLength = (length / viewport.height) * size.height
    onScreen.width = fullLength * ((CAP_RADIUS * 2) / CAPSULE_LENGTH)
    // Tipped towards the viewer the capsule looks shorter; seen end-on it is a circle.
    onScreen.length = onScreen.width + (fullLength - onScreen.width) * Math.abs(Math.cos(group.rotation.x))
    onScreen.roll = group.rotation.z
    onScreen.grabbable =
      presence > 0.8 &&
      fullLength >= MIN_GRAB_LENGTH_PX &&
      pose.open < 0.02 &&
      pose.globe < 0.1 &&
      Math.abs(pose.roll) < 1.2
    anchors.mouth.set(0, CAP_RIM_Y + 0.3, 0).applyMatrix4(group.matrixWorld)
  })

  return (
    <group ref={rig}>
      <mesh geometry={geometry.liquid} material={liquidMaterial} />
      <mesh geometry={geometry.glass} renderOrder={2}>
        <GlassMaterial mode={glass} />
      </mesh>
      <mesh geometry={geometry.glass} material={rimMaterial} scale={1.012} renderOrder={3} />
      <group ref={cap}>
        <mesh geometry={geometry.cap}>
          <meshPhysicalMaterial
            color={BRAND.steel}
            roughness={0.28}
            metalness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.12}
            side={THREE.DoubleSide}
          />
        </mesh>
        {imprint &&
          [0, Math.PI].map((turn) => (
            <mesh key={turn} geometry={geometry.imprint} position-y={IMPRINT_Y} rotation-y={turn} renderOrder={4}>
              <meshBasicMaterial map={imprint} transparent depthWrite={false} toneMapped={false} />
            </mesh>
          ))}
      </group>
    </group>
  )
}
