// Replaces each building's rectangle in contracts/fixtures/buildings.json with a
// building-like outline (L, U, T or notched bar), turned to face Arnold Circus like the
// real Boundary Estate's radial blocks. Stylised, not surveyed (OSM was unreachable).
// Run: node scripts/footprints.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const f = 'contracts/fixtures/buildings.json'
const bs = JSON.parse(readFileSync(f, 'utf8'))
const CIRCUS = { lat: 51.5265, lng: -0.0752 }
const M_LAT = 1 / 111320, M_LNG = 1 / (111320 * Math.cos(CIRCUS.lat * Math.PI / 180))
const SHAPES = [
  [[-26, -9], [26, -9], [26, 1], [-14, 1], [-14, 11], [-26, 11]], // L
  [[-26, -9], [26, -9], [26, 11], [15, 11], [15, 1], [-15, 1], [-15, 11], [-26, 11]], // U
  [[-26, -9], [26, -9], [26, 1], [6, 1], [6, 12], [-6, 12], [-6, 1], [-26, 1]], // T
  [[-28, -7], [10, -7], [10, -10], [28, -10], [28, 6], [-28, 6]], // notched bar
]
for (const [i, b] of bs.entries()) {
  const shape = SHAPES[i % SHAPES.length]
  // Long side faces the circus (tangential), as on the estate.
  const a = Math.atan2((b.lat - CIRCUS.lat) / M_LAT, (b.lng - CIRCUS.lng) / M_LNG) + Math.PI / 2
  const S = 1.7 // scale: big enough to read as an area at the demo zoom
  b.polygon = shape.map(([x0, y0]) => {
    const x = x0 * S, y = y0 * S
    const rx = x * Math.cos(a) - y * Math.sin(a), ry = x * Math.sin(a) + y * Math.cos(a)
    return [Math.round((b.lat + ry * M_LAT) * 1e7) / 1e7, Math.round((b.lng + rx * M_LNG) * 1e7) / 1e7]
  })
}
writeFileSync(f, JSON.stringify(bs, null, 2) + '\n')
console.log('outlines:', bs.map((b) => `${b.id}:${b.polygon.length}`).join(' '))
