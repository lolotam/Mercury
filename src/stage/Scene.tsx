'use client'

import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

import { BrandParticles } from './BrandParticles'
import { Capsule } from './Capsule'
import type { CountryPlace, GeoPoint } from './geo'
import { Globe } from './Globe'
import type { LabelElements } from './GlobeLabelLayer'
import { Orbs } from './Orbs'
import { poseKeys, type StagePose } from './pose'
import { qualitySettings, type LayoutRange, type RenderTier } from './quality'
import { Ribbon } from './Ribbon'
import { createAnchors } from './scene-shared'
import { stage, STAGE_READY_EVENT } from './stage-store'

/** How quickly the drawn pose catches up with the scroll position; higher is snappier. */
const POSE_FOLLOW_RATE = 7
/** Seconds the capsule waits before scaling in, so the first frames are not spent on the entrance. */
const INTRO_DELAY = 0.25
const INTRO_RATE = 2.6

export interface SceneProps {
  tier: RenderTier
  layout: LayoutRange
  /** Partner headquarters, in display order. */
  origins: GeoPoint[]
  /** One per partner country, for the labels over the globe. */
  places: CountryPlace[]
  /** The label elements laid over the canvas, which the globe moves into place. */
  labels: LabelElements
  /** Number of brand particles. */
  brandCount: number
  /** Called when the frame rate stays low, so the page can drop a quality tier. */
  onPerformanceDrop: () => void
}

function StageContents({ tier, layout, origins, places, labels, brandCount }: Omit<SceneProps, 'onPerformanceDrop'>) {
  const settings = qualitySettings[tier]
  const live = useRef<StagePose>({ ...stage.target })
  const intro = useRef(0)
  const announced = useRef(false)
  const anchors = useMemo(() => createAnchors(), [])

  useFrame(({ clock }, delta) => {
    // Ease every pose value toward the scroll target, which also smooths page changes.
    for (const key of poseKeys) {
      live.current[key] = THREE.MathUtils.damp(live.current[key], stage.target[key], POSE_FOLLOW_RATE, delta)
    }

    // Scroll speed is only reported while the page moves; let it die away once it stops.
    stage.scrollVelocity *= Math.exp(-delta * 5)

    if (clock.elapsedTime > INTRO_DELAY) {
      intro.current = THREE.MathUtils.damp(intro.current, 1, INTRO_RATE, delta)
    }

    if (!announced.current) {
      announced.current = true
      window.dispatchEvent(new Event(STAGE_READY_EVENT))
    }
  })

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 6]} intensity={1.6} />
      <directionalLight position={[-5, -2, 3]} intensity={0.5} color="#cfe8f5" />

      {/* Reflections come from a small generated studio, so no image is downloaded. */}
      <Environment resolution={256}>
        <color attach="background" args={['#dfeaf0']} />
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} />
        <Lightformer
          form="rect"
          intensity={2}
          position={[-5, 1, 1]}
          rotation-y={Math.PI / 2}
          scale={[6, 3, 1]}
          color="#cfe8f5"
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[5, -1, 2]}
          rotation-y={-Math.PI / 2}
          scale={[6, 2, 1]}
          color="#ffe2cc"
        />
        <Lightformer form="rect" intensity={1.2} position={[0, -4, 3]} scale={[8, 2, 1]} />
      </Environment>

      <Ribbon live={live} layout={layout} />
      <Globe live={live} origins={origins} places={places} labels={labels} settings={settings} />
      <BrandParticles live={live} anchors={anchors} count={brandCount} />
      <Orbs live={live} anchors={anchors} count={origins.length} />
      <Capsule live={live} anchors={anchors} glass={settings.glass} intro={intro} />
    </>
  )
}

export default function Scene({ onPerformanceDrop, ...contents }: SceneProps) {
  const settings = qualitySettings[contents.tier]

  return (
    <Canvas
      // Remount when the tier changes: antialiasing is fixed when the WebGL context is created.
      key={contents.tier}
      dpr={[1, settings.maxPixelRatio]}
      gl={{ antialias: settings.antialias, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 35, position: [0, 0, 10], near: 0.1, far: 60 }}
    >
      <PerformanceMonitor onDecline={onPerformanceDrop} flipflops={2} />
      <StageContents {...contents} />
    </Canvas>
  )
}
