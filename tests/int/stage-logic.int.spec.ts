import { describe, expect, it } from 'vitest'

import { isOverCapsule, wrapAngle, type CapsuleOnScreen } from '@/stage/capsule-hit'
import { isOverGlobe, type GlobeOnScreen } from '@/stage/globe-hit'
import { restingGrab, settleGrab } from '@/stage/grab'
import { angularDistance, buildRouteArc, countryPlaces, distinct, geoToVector, KUWAIT } from '@/stage/geo'
import { orbFlight } from '@/stage/orb-flight'
import { mixPose, pose } from '@/stage/pose'
import {
  chooseQualityTier,
  layoutRangeFor,
  lowerTier,
  type DeviceSignals,
} from '@/stage/quality'

const desktop: DeviceSignals = {
  viewportWidth: 1440,
  coarsePointer: false,
  cpuCores: 8,
  memoryGb: 8,
  reducedMotion: false,
  webglAvailable: true,
}

describe('chooseQualityTier', () => {
  it('turns the stage off for visitors who ask for reduced motion', () => {
    expect(chooseQualityTier({ ...desktop, reducedMotion: true })).toBe('static')
  })

  it('turns the stage off when WebGL is unavailable', () => {
    expect(chooseQualityTier({ ...desktop, webglAvailable: false })).toBe('static')
  })

  it('gives a capable desktop the high tier', () => {
    expect(chooseQualityTier(desktop)).toBe('high')
  })

  it('drops a desktop with a weak CPU or little memory to medium', () => {
    expect(chooseQualityTier({ ...desktop, cpuCores: 4 })).toBe('medium')
    expect(chooseQualityTier({ ...desktop, memoryGb: 4 })).toBe('medium')
  })

  it('gives tablets medium, and low only when both CPU and memory are weak', () => {
    const tablet = { ...desktop, viewportWidth: 820, coarsePointer: true }

    expect(chooseQualityTier(tablet)).toBe('medium')
    expect(chooseQualityTier({ ...tablet, cpuCores: 4 })).toBe('medium')
    expect(chooseQualityTier({ ...tablet, memoryGb: 2 })).toBe('medium')
    expect(chooseQualityTier({ ...tablet, cpuCores: 4, memoryGb: 2 })).toBe('low')
  })

  it('treats a wide touch screen as a tablet, not a desktop', () => {
    expect(chooseQualityTier({ ...desktop, viewportWidth: 1366, coarsePointer: true })).toBe('medium')
  })

  it('gives phones the low tier however powerful they report to be', () => {
    expect(chooseQualityTier({ ...desktop, viewportWidth: 390, coarsePointer: true })).toBe('low')
  })

  it('still picks a tier when the browser reports no CPU or memory figures', () => {
    expect(chooseQualityTier({ ...desktop, cpuCores: undefined, memoryGb: undefined })).toBe('high')
  })
})

describe('layoutRangeFor', () => {
  it('switches from phone to tablet at 768 and from tablet to desktop at 1200', () => {
    expect(layoutRangeFor(767)).toBe('phone')
    expect(layoutRangeFor(768)).toBe('tablet')
    expect(layoutRangeFor(1199)).toBe('tablet')
    expect(layoutRangeFor(1200)).toBe('desktop')
  })
})

describe('lowerTier', () => {
  it('steps down one tier and stops at low', () => {
    expect(lowerTier('high')).toBe('medium')
    expect(lowerTier('medium')).toBe('low')
    expect(lowerTier('low')).toBe('low')
  })
})

describe('geoToVector', () => {
  it('puts longitude 0 on the equator at the front of the globe', () => {
    const [x, y, z] = geoToVector({ latitude: 0, longitude: 0 })
    expect([x, y, z].map((value) => Math.round(value * 1000) / 1000)).toEqual([0, 0, 1])
  })

  it('puts the north pole at the top and 90° east on the right', () => {
    expect(geoToVector({ latitude: 90, longitude: 0 })[1]).toBeCloseTo(1)
    expect(geoToVector({ latitude: 0, longitude: 90 })[0]).toBeCloseTo(1)
  })

  it('scales with the radius', () => {
    expect(Math.hypot(...geoToVector(KUWAIT, 2.5))).toBeCloseTo(2.5)
  })
})

describe('buildRouteArc', () => {
  const milan = { latitude: 45.46, longitude: 9.19 }
  const arc = buildRouteArc(milan, KUWAIT, 1, 32)

  it('starts on the surface at the origin and ends on the surface at the destination', () => {
    expect(arc).toHaveLength(33)
    geoToVector(milan).forEach((value, axis) => expect(arc[0]?.[axis]).toBeCloseTo(value))
    geoToVector(KUWAIT).forEach((value, axis) => expect(arc.at(-1)?.[axis]).toBeCloseTo(value))
  })

  it('rises above the surface in between, highest at the middle', () => {
    const heights = arc.map((point) => Math.hypot(...point))
    const peak = Math.max(...heights)

    expect(peak).toBeGreaterThan(1.05)
    expect(heights.indexOf(peak)).toBe(16)
  })

  it('arcs higher for a longer route', () => {
    const indianapolis = { latitude: 39.77, longitude: -86.16 }
    const peakOf = (points: number[][]) => Math.max(...points.map((point) => Math.hypot(...point)))

    expect(peakOf(buildRouteArc(indianapolis, KUWAIT, 1, 32))).toBeGreaterThan(peakOf(arc))
  })

  it('stays put, without dividing by zero, when both ends are the same place', () => {
    const still = buildRouteArc(KUWAIT, KUWAIT, 1, 4)

    expect(still.flat().every(Number.isFinite)).toBe(true)
    // Every point stays directly above Kuwait, whatever its height.
    const [x, y, z] = geoToVector(KUWAIT)
    for (const point of still) {
      const height = Math.hypot(...point)
      expect(point.map((value) => value / height)).toEqual([
        expect.closeTo(x),
        expect.closeTo(y),
        expect.closeTo(z),
      ])
    }
  })
})

describe('angularDistance', () => {
  it('is a quarter turn from the equator to the pole', () => {
    expect(
      angularDistance({ latitude: 0, longitude: 0 }, { latitude: 90, longitude: 0 }),
    ).toBeCloseTo(Math.PI / 2)
  })
})

describe('distinct', () => {
  it('keeps first-seen order and drops repeats and blanks', () => {
    expect(distinct(['Italy', 'India', ' Italy ', '', 'Spain'])).toEqual(['Italy', 'India', 'Spain'])
  })
})

describe('countryPlaces', () => {
  it('gives one place per country, in first-seen order, at the middle of its partners', () => {
    const places = countryPlaces([
      { country: 'Italy', latitude: 44, longitude: 10 },
      { country: 'India', latitude: 20, longitude: 78 },
      { country: ' Italy ', latitude: 42, longitude: 14 },
    ])

    expect(places).toEqual([
      { country: 'Italy', routeIndex: 0, point: { latitude: 43, longitude: 12 } },
      { country: 'India', routeIndex: 1, point: { latitude: 20, longitude: 78 } },
    ])
  })

  it('points each place at the route of its first partner, not its own position in the list', () => {
    const places = countryPlaces([
      { country: 'Spain', latitude: 40, longitude: -4 },
      { country: 'Spain', latitude: 41, longitude: 2 },
      { country: 'Türkiye', latitude: 41, longitude: 29 },
    ])

    expect(places.map(({ country, routeIndex }) => [country, routeIndex])).toEqual([
      ['Spain', 0],
      ['Türkiye', 2],
    ])
  })

  it('leaves out partners with no country', () => {
    expect(countryPlaces([{ country: '  ', latitude: 0, longitude: 0 }])).toEqual([])
  })
})

describe('orbFlight', () => {
  it('keeps every orb in the capsule at 0 and lands every orb at 1', () => {
    for (const index of [0, 4, 8]) {
      expect(orbFlight(0, index, 9)).toBe(0)
      expect(orbFlight(1, index, 9)).toBe(1)
    }
  })

  it('launches orbs one after another', () => {
    const flights = [0, 1, 2, 3].map((index) => orbFlight(0.3, index, 9))

    expect(flights).toEqual([...flights].sort((a, b) => b - a))
    expect(new Set(flights).size).toBe(flights.length)
  })

  it('flies a single orb in step with the overall progress', () => {
    expect(orbFlight(0.4, 0, 1)).toBeCloseTo(0.4)
  })
})

describe('isOverCapsule', () => {
  // An upright capsule 300 px long and 100 px wide, centred at (500, 400).
  const upright: CapsuleOnScreen = { x: 500, y: 400, length: 300, width: 100, roll: 0, grabbable: true }

  it('is true at the centre and near each tip', () => {
    expect(isOverCapsule(500, 400, upright)).toBe(true)
    expect(isOverCapsule(500, 260, upright)).toBe(true)
    expect(isOverCapsule(500, 540, upright)).toBe(true)
  })

  it('is false beyond a tip and beside the body', () => {
    expect(isOverCapsule(500, 230, upright)).toBe(false)
    expect(isOverCapsule(580, 400, upright)).toBe(false)
  })

  it('follows the rounded ends: the corner of the bounding box is outside', () => {
    expect(isOverCapsule(545, 255, upright)).toBe(false)
  })

  it('turns with the capsule when it lies on its side', () => {
    const lying = { ...upright, roll: Math.PI / 2 }

    expect(isOverCapsule(630, 400, lying)).toBe(true)
    expect(isOverCapsule(500, 520, lying)).toBe(false)
  })

  it('leans the way the capsule leans on screen: counter-clockwise puts the top to the left', () => {
    const leaning = { ...upright, roll: Math.PI / 4 }

    // Up and to the left of the centre is on the capsule; up and to the right is not.
    expect(isOverCapsule(410, 310, leaning)).toBe(true)
    expect(isOverCapsule(590, 310, leaning)).toBe(false)
  })

  it('is never true while the capsule cannot be held', () => {
    expect(isOverCapsule(500, 400, { ...upright, grabbable: false })).toBe(false)
  })
})

describe('isOverGlobe', () => {
  const globe: GlobeOnScreen = { x: 300, y: 300, radius: 100, grabbable: true }

  it('is true on the disc, up to its edge, and false beyond it', () => {
    expect(isOverGlobe(300, 300, globe)).toBe(true)
    expect(isOverGlobe(400, 300, globe)).toBe(true)
    expect(isOverGlobe(372, 372, globe)).toBe(false)
  })

  it('is never true while the globe cannot be held', () => {
    expect(isOverGlobe(300, 300, { ...globe, grabbable: false })).toBe(false)
  })
})

describe('settleGrab', () => {
  const spring = { stiffness: 2, damping: 2.2 }

  it('glides on with the speed of the throw before the spring wins', () => {
    const grab = { ...restingGrab(), spinSpeed: 3 }
    settleGrab(grab, 1 / 60, spring)

    expect(grab.spin).toBeGreaterThan(0)
  })

  it('brings a let-go object back to rest', () => {
    const grab = { ...restingGrab(), spin: 1.5, tilt: -0.8 }
    for (let frame = 0; frame < 60 * 10; frame += 1) settleGrab(grab, 1 / 60, spring)

    expect(grab.spin).toBeCloseTo(0, 2)
    expect(grab.tilt).toBeCloseTo(0, 2)
  })

  it('leaves a held object where the hand put it', () => {
    const grab = { ...restingGrab(), dragging: true, spin: 1.5, spinSpeed: 2 }
    settleGrab(grab, 1 / 60, spring)

    expect(grab.spin).toBe(1.5)
  })
})

describe('wrapAngle', () => {
  it('leaves a small angle as it is', () => {
    expect(wrapAngle(0.5)).toBeCloseTo(0.5)
    expect(wrapAngle(-2)).toBeCloseTo(-2)
  })

  it('drops whole turns, in either direction', () => {
    expect(wrapAngle(Math.PI * 2 + 0.3)).toBeCloseTo(0.3)
    expect(wrapAngle(-Math.PI * 6 - 0.3)).toBeCloseTo(-0.3)
  })

  it('takes the short way round for more than half a turn', () => {
    expect(wrapAngle(Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2)
  })
})

describe('mixPose', () => {
  it('returns the start at 0, the end at 1 and the midpoint at one half', () => {
    const from = pose({ x: -0.2, dark: 0 })
    const to = pose({ x: 0.4, dark: 1 })

    expect(mixPose(from, to, 0)).toEqual(from)
    expect(mixPose(from, to, 1)).toEqual(to)
    expect(mixPose(from, to, 0.5)).toMatchObject({ x: expect.closeTo(0.1), dark: 0.5 })
  })
})
