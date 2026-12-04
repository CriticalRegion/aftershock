// Replaces the 12 demo buildings' outlines with REAL footprints from OpenStreetMap around
// Arnold Circus, so the map highlights buildings that actually exist. OSM has no block names
// here, so the 12 largest residential buildings within 150 m keep our demo names (b01..b12,
// assigned clockwise from north). Data (c) OpenStreetMap contributors, ODbL.
// Run: node scripts/osm-footprints.mjs <overpass-result.json>
//   query: [out:json];way["building"](around:170,51.5265,-0.0752);out tags geom;
import { readFileSync, writeFileSync } from 'node:fs'
const C = { lat: 51.5265, lng: -0.0752 }
const f = 'contracts/fixtures/buildings.json'
const bs = JSON.parse(readFileSync(f, 'utf8'))
const osm = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const M_LNG = 111320 * Math.cos(C.lat * Math.PI / 180)
const area = (g) => { let a = 0; for (let i = 0, k = g.length - 1; i < g.length; k = i++) a += (g[k].lon + g[i].lon) * (g[k].lat - g[i].lat); return Math.abs(a / 2) * 111320 * M_LNG }
const centre = (g) => ({ lat: g.reduce((s, p) => s + p.lat, 0) / g.length, lng: g.reduce((s, p) => s + p.lon, 0) / g.length })
const dist = (p) => Math.hypot((p.lat - C.lat) * 111320, (p.lng - C.lng) * M_LNG)
const picked = osm.elements
  .filter((e) => e.geometry?.length > 3 && ['residential', 'apartments', 'yes'].includes(e.tags.building) && (!e.tags.name || e.tags.building === 'apartments'))
  .map((e) => ({ g: e.geometry, a: area(e.geometry), c: centre(e.geometry) }))
  .filter((x) => dist(x.c) < 150 && x.a > 250)
  .sort((x, y) => y.a - x.a).slice(0, bs.length)
  .sort((x, y) => Math.atan2(x.c.lng - C.lng, x.c.lat - C.lat) - Math.atan2(y.c.lng - C.lng, y.c.lat - C.lat))
if (picked.length < bs.length) throw new Error(`only ${picked.length} buildings found`)
bs.forEach((b, i) => {
  const p = picked[i]
  const ring = p.g.map((q) => [Math.round(q.lat * 1e7) / 1e7, Math.round(q.lon * 1e7) / 1e7])
  if (ring.length > 1 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1]) ring.pop()
  b.polygon = ring // lat/lng stay as they are: the allocation engine and the database use them
})
writeFileSync(f, JSON.stringify(bs, null, 2) + '\n')
console.log(bs.map((b) => `${b.id}:${b.polygon.length}pts`).join(' '))
