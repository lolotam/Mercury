export type Vector3Tuple = [x: number, y: number, z: number]

export interface GeoPoint {
  latitude: number
  longitude: number
}

/** Kuwait City: where every route ends. */
export const KUWAIT: GeoPoint = { latitude: 29.38, longitude: 47.98 }

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/**
 * A point on a sphere centred at the origin. Longitude 0 faces +z (the
 * viewer), east is +x and north is +y, so rotating the globe by minus a
 * longitude around the y axis brings that longitude to the front.
 */
export function geoToVector({ latitude, longitude }: GeoPoint, radius = 1): Vector3Tuple {
  const lat = toRadians(latitude)
  const lng = toRadians(longitude)
  return [
    radius * Math.cos(lat) * Math.sin(lng),
    radius * Math.sin(lat),
    radius * Math.cos(lat) * Math.cos(lng),
  ]
}

function normalize([x, y, z]: Vector3Tuple): Vector3Tuple {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

/** Angle in radians between two points as seen from the centre of the globe. */
export function angularDistance(from: GeoPoint, to: GeoPoint): number {
  const [ax, ay, az] = geoToVector(from)
  const [bx, by, bz] = geoToVector(to)
  return Math.acos(Math.min(Math.max(ax * bx + ay * by + az * bz, -1), 1))
}

/**
 * Points along the great-circle route between two places, lifted off the
 * surface in an arc that is highest midway. Longer routes arc higher.
 *
 * Returns `segments + 1` points, starting exactly on the surface at `from`
 * and ending exactly on the surface at `to`.
 */
export function buildRouteArc(
  from: GeoPoint,
  to: GeoPoint,
  radius: number,
  segments: number,
): Vector3Tuple[] {
  const start = geoToVector(from)
  const end = geoToVector(to)
  const angle = angularDistance(from, to)
  const peakLift = 0.08 + 0.22 * (angle / Math.PI)
  const sinAngle = Math.sin(angle)

  return Array.from({ length: segments + 1 }, (_, index) => {
    const amount = index / segments

    // Spherical interpolation keeps the path on the great circle; two
    // coincident places have no circle to follow, so stay at the start.
    const direction: Vector3Tuple =
      sinAngle < 1e-6
        ? start
        : normalize([
            (Math.sin((1 - amount) * angle) * start[0] + Math.sin(amount * angle) * end[0]) / sinAngle,
            (Math.sin((1 - amount) * angle) * start[1] + Math.sin(amount * angle) * end[1]) / sinAngle,
            (Math.sin((1 - amount) * angle) * start[2] + Math.sin(amount * angle) * end[2]) / sinAngle,
          ])

    const altitude = radius * (1 + peakLift * Math.sin(Math.PI * amount))
    return [direction[0] * altitude, direction[1] * altitude, direction[2] * altitude]
  })
}

/** A partner's headquarters and the country it is in. */
export interface PartnerOrigin extends GeoPoint {
  country: string
}

/** One label on the globe: a country, where to put it, and the first route that starts there. */
export interface CountryPlace {
  country: string
  point: GeoPoint
  /** Index, among all routes, of this country's first partner. */
  routeIndex: number
}

/**
 * One place per country, in first-seen order, at the middle of that
 * country's partners. Partners with no country get no label.
 */
export function countryPlaces(origins: PartnerOrigin[]): CountryPlace[] {
  const groups = new Map<string, { points: GeoPoint[]; routeIndex: number }>()
  origins.forEach(({ country, latitude, longitude }, index) => {
    const name = country.trim()
    if (!name) return
    const group = groups.get(name) ?? { points: [], routeIndex: index }
    group.points.push({ latitude, longitude })
    groups.set(name, group)
  })

  return [...groups].map(([country, { points, routeIndex }]) => ({
    country,
    routeIndex,
    point: {
      latitude: points.reduce((sum, point) => sum + point.latitude, 0) / points.length,
      longitude: points.reduce((sum, point) => sum + point.longitude, 0) / points.length,
    },
  }))
}

/** Distinct values in first-seen order, ignoring blanks. */
export function distinct(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))]
}
