// Builds public/data/globe-dots.json: the land points drawn as the dotted globe.
// Run with `pnpm generate:globe` after changing DOT_SPACING_DEGREES.
//
// Source: Natural Earth 1:110m land polygons via the `world-atlas` package (public domain).

import { geoContains } from 'd3-geo'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { createRequire } from 'module'
import path from 'path'
import { feature } from 'topojson-client'
import { fileURLToPath } from 'url'

const DOT_SPACING_DEGREES = 1.7
const SOUTHERN_LIMIT = -58 // Antarctica adds dots nobody looks at.
const NORTHERN_LIMIT = 84

const require = createRequire(import.meta.url)
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputFile = path.join(projectRoot, 'public', 'data', 'globe-dots.json')

const topology = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'))
const land = feature(topology, topology.objects.land)

const round1 = (value) => Math.round(value * 10) / 10

/** Flat list: latitude, longitude, latitude, longitude, ... */
const points = []

for (let latitude = SOUTHERN_LIMIT; latitude <= NORTHERN_LIMIT; latitude += DOT_SPACING_DEGREES) {
  // Widen the longitude step toward the poles so dots keep an even density on the sphere.
  const longitudeStep = DOT_SPACING_DEGREES / Math.cos((latitude * Math.PI) / 180)
  for (let longitude = -180; longitude < 180; longitude += longitudeStep) {
    if (geoContains(land, [longitude, latitude])) {
      points.push(round1(latitude), round1(longitude))
    }
  }
}

mkdirSync(path.dirname(outputFile), { recursive: true })
writeFileSync(outputFile, JSON.stringify({ points }))

console.log(`Wrote ${points.length / 2} land dots to ${path.relative(projectRoot, outputFile)}`)
