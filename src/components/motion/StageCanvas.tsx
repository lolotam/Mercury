'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'

import type { GeoPoint } from '@/stage/geo'
import { STAGE_READY_EVENT } from '@/stage/stage-store'

import { useMotion } from './MotionProvider'
import { StageErrorBoundary } from './StageErrorBoundary'

// The 3D bundle is large; load it in the browser only, after the page has painted.
const Scene = dynamic(() => import('@/stage/Scene'), { ssr: false })

/** Upper bound on brand particles, so an editor's typo cannot stall the scene. */
const MAX_BRAND_PARTICLES = 160

interface StageCanvasProps {
  /** Partner headquarters, in display order. */
  origins: GeoPoint[]
  brandCount: number
}

/** The fixed 3D layer behind every page. Renders nothing when motion is off. */
export function StageCanvas({ origins, brandCount }: StageCanvasProps) {
  const { tier, layout, lowerQuality, disableMotion } = useMotion()

  // Once the scene has drawn its first frame, the hero's drawn capsule hands over to the real one.
  useEffect(() => {
    const root = document.documentElement
    const markReady = () => root.setAttribute('data-stage-ready', '')
    window.addEventListener(STAGE_READY_EVENT, markReady)
    return () => {
      window.removeEventListener(STAGE_READY_EVENT, markReady)
      root.removeAttribute('data-stage-ready')
    }
  }, [])

  if (tier === null || tier === 'static') return null

  return (
    <div className="stage" data-stage aria-hidden="true">
      <StageErrorBoundary onFailure={disableMotion}>
        <Scene
          tier={tier}
          layout={layout}
          origins={origins}
          brandCount={Math.min(Math.max(Math.round(brandCount), 0), MAX_BRAND_PARTICLES)}
          onPerformanceDrop={lowerQuality}
        />
      </StageErrorBoundary>
    </div>
  )
}
