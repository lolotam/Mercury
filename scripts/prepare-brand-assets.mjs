// Cuts the web brand assets out of the supplied logo artwork (logos/mercury-logo.png).
// Run with `node scripts/prepare-brand-assets.mjs` when the source logo changes.
//
// The source is flat artwork on white. The logo files are cut out to a transparent
// background, so they sit cleanly on any surface; the icon keeps a white tile.

import { mkdirSync } from 'fs'
import path from 'path'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(projectRoot, 'logos', 'mercury-logo.png')
const outputDirectory = path.join(projectRoot, 'public', 'brand')

// Pixel regions of the 1440 x 728 source artwork.
const REGIONS = {
  /** Capsule, wordmark, "INTERNATIONAL CO." and the legal line. */
  lockupFull: { left: 28, top: 219, width: 1382, height: 277 },
  /** Wordmark and "INTERNATIONAL CO." without the capsule: paired with the mark in the header. */
  wordmark: { left: 183, top: 219, width: 1227, height: 214 },
  /** The capsule mark alone. */
  mark: { left: 28, top: 219, width: 152, height: 246 },
}

const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }

// How far a pixel is from white, 0 to 255, measured on its darkest channel.
// Anything closer than EDGE_START is background; anything beyond EDGE_END is solid
// artwork. In between are the soft edges of the shapes, which become part-transparent.
const EDGE_START = 6
const EDGE_END = 96

/**
 * A region of the source with its white background made transparent. Edge pixels,
 * which the source blended with white, get their true colour back so the logo has
 * no pale fringe on dark surfaces.
 */
async function cutOut(region, width) {
  const { data, info } = await sharp(source)
    .extract(region)
    .resize({ width })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  for (let offset = 0; offset < data.length; offset += 4) {
    const distanceFromWhite = 255 - Math.min(data[offset], data[offset + 1], data[offset + 2])
    const alpha = Math.min(Math.max((distanceFromWhite - EDGE_START) / (EDGE_END - EDGE_START), 0), 1)

    if (alpha > 0 && alpha < 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        const unblended = (data[offset + channel] - (1 - alpha) * 255) / alpha
        data[offset + channel] = Math.round(Math.min(Math.max(unblended, 0), 255))
      }
    }
    data[offset + 3] = Math.round(alpha * 255)
  }

  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({
    compressionLevel: 9,
  })
}

/** The same cut-out with every visible pixel turned white: the imprint printed on the 3D capsule's blue cap. */
async function whiteImprint(region, width) {
  const { data, info } = await (await cutOut(region, width)).raw().toBuffer({ resolveWithObject: true })
  for (let offset = 0; offset < data.length; offset += 4) {
    data[offset] = 255
    data[offset + 1] = 255
    data[offset + 2] = 255
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({
    compressionLevel: 9,
  })
}

mkdirSync(outputDirectory, { recursive: true })

await (await cutOut(REGIONS.lockupFull, 920)).toFile(path.join(outputDirectory, 'mercury-lockup-full.png'))
await (await cutOut(REGIONS.wordmark, 820)).toFile(path.join(outputDirectory, 'mercury-wordmark.png'))
await (await cutOut(REGIONS.mark, REGIONS.mark.width)).toFile(path.join(outputDirectory, 'mercury-mark.png'))
await (await whiteImprint(REGIONS.wordmark, 1024)).toFile(
  path.join(outputDirectory, 'mercury-wordmark-white.png'),
)

// Square, padded icon for the browser tab and touch icons.
await sharp(source)
  .extract(REGIONS.mark)
  .resize({ width: 400, height: 400, fit: 'contain', background: WHITE })
  .extend({ top: 56, bottom: 56, left: 56, right: 56, background: WHITE })
  .png({ compressionLevel: 9 })
  .toFile(path.join(outputDirectory, 'mercury-icon.png'))

console.log(`Brand assets written to ${path.relative(projectRoot, outputDirectory)}`)
