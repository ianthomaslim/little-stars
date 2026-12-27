// Draws the app icons (the star mascot on a night sky) into public/.
// Usage: npm run icons
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
mkdirSync(out, { recursive: true })

const STAR = 'M50 9 L61.8 35.5 L90.5 38.3 L68.9 57.4 L75.3 85.6 L50 70.9 L24.7 85.6 L31.1 57.4 L9.5 38.3 L38.2 35.5 Z'

/** The mascot, drawn in a 100 × 96 box. */
const mascot = `
  <path d="${STAR}" fill="#FFC531" stroke="#FFC531" stroke-width="9" stroke-linejoin="round"/>
  <ellipse cx="33" cy="56" rx="5.5" ry="3.6" fill="#FF8FA3" opacity="0.8"/>
  <ellipse cx="67" cy="56" rx="5.5" ry="3.6" fill="#FF8FA3" opacity="0.8"/>
  <ellipse cx="40" cy="47" rx="3.6" ry="4.4" fill="#2B2A4C"/>
  <ellipse cx="60" cy="47" rx="3.6" ry="4.4" fill="#2B2A4C"/>
  <circle cx="41.3" cy="45.4" r="1.2" fill="#fff"/>
  <circle cx="61.3" cy="45.4" r="1.2" fill="#fff"/>
  <path d="M41 56 q9 12 18 0 z" fill="#2B2A4C"/>`

const twinkle = (x, y, r) =>
  `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="#fff" opacity="0.85"/>`

/**
 * @param corner rounded-corner radius of the background (0 for a full-bleed square)
 * @param scale how much of the tile the mascot fills (smaller for maskable icons, which get cropped)
 */
function icon(corner, scale) {
  const size = 512
  const w = size * scale
  const h = (w * 96) / 100
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3B3A78"/>
      <stop offset="1" stop-color="#6B56C8"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${corner}" fill="url(#sky)"/>
  ${twinkle(size * 0.2, size * 0.2, 16)}${twinkle(size * 0.82, size * 0.26, 11)}${twinkle(size * 0.8, size * 0.8, 14)}${twinkle(size * 0.17, size * 0.76, 9)}
  <g transform="translate(${(size - w) / 2} ${(size - h) / 2 + size * 0.01}) scale(${w / 100})">${mascot}</g>
</svg>`
}

const rounded = icon(112, 0.7)
const fullBleed = icon(0, 0.56)

writeFileSync(join(out, 'favicon.svg'), rounded)
await sharp(Buffer.from(rounded)).resize(192, 192).png().toFile(join(out, 'icon-192.png'))
await sharp(Buffer.from(rounded)).resize(512, 512).png().toFile(join(out, 'icon-512.png'))
await sharp(Buffer.from(fullBleed)).resize(512, 512).png().toFile(join(out, 'icon-maskable-512.png'))
// iOS rounds the corners itself and does not want transparency.
await sharp(Buffer.from(icon(0, 0.7)))
  .resize(180, 180)
  .png()
  .toFile(join(out, 'apple-touch-icon.png'))
console.log('icons written to public/')
