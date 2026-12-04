import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, TileLayer, Polygon, CircleMarker, Marker, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { buildings, residents, type Shown } from '@/lib/rollcall'
import { STATE } from '@/lib/states'

// One dot per building flat, offset inside the polygon (FAKE: positions are derived, not surveyed).
const flats = (() => {
  const seen = new Map<string, number>()
  return residents.filter(r => { const k = r.buildingId + r.flat; if (seen.has(k)) return false; seen.set(k, 1); return true })
})()

const byBuilding = new Map<string, typeof residents>()
residents.forEach(r => byBuilding.set(r.buildingId, [...(byBuilding.get(r.buildingId) ?? []), r]))

// Per-building summary: the fill follows the worst known state, so a red building is a building to look at.
function summary(id: string, status: Record<string, Shown>) {
  const rs = byBuilding.get(id) ?? []
  const c = { safe: 0, injured: 0, trapped: 0, unreachable: 0, unknown: 0 }
  rs.forEach(r => { c[status[r.id] ?? 'unknown']++ })
  const fill = c.trapped ? '#FF6B6B' : c.injured ? '#F2A33A' : c.unknown ? '#5C6B7A' : '#4CC38A'
  return { fill, unaccounted: c.unknown, opacity: c.unknown && !c.trapped && !c.injured ? 0.3 : 0.45 }
}

// Count chip at the building's north-west corner: unaccounted residents, or a tick when everyone is accounted for.
const chip = (n: number) => L.divIcon({
  className: 'bldg-chip', iconSize: [0, 0],
  html: `<span class="bldg-chip-in${n === 0 ? ' done' : ''}">${n === 0 ? '✓' : n}</span>`,
})

// Leaflet makes every building and dot a keyboard stop (about 150). The map is a picture of the Register,
// which is where the same numbers live, so take them out of the tab order.
function NoTabStops() {
  const map = useMap()
  useEffect(() => {
    const root = map.getContainer()
    const fix = () => root.querySelectorAll('.leaflet-interactive, .leaflet-marker-icon').forEach(e => e.setAttribute('tabindex', '-1'))
    fix()
    const o = new MutationObserver(fix)
    o.observe(root, { childList: true, subtree: true })
    return () => o.disconnect()
  }, [map])
  return null
}

// A stable point inside a (non-rectangular) building outline: sample the bounding box with a
// fixed sequence and keep the first point that falls inside the polygon.
function inside([y, x]: [number, number], poly: [number, number][]) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i], [yj, xj] = poly[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
function dotIn(poly: [number, number][], i: number): [number, number] {
  const ys = poly.map(p => p[0]), xs = poly.map(p => p[1])
  const [y0, y1, x0, x1] = [Math.min(...ys), Math.max(...ys), Math.min(...xs), Math.max(...xs)]
  for (let k = 0; k < 40; k++) {
    const f = (((i + k * 7) * 37) % 100) / 100, g = (((i + k * 11) * 53) % 100) / 100
    const p: [number, number] = [y0 + (y1 - y0) * (0.08 + 0.84 * f), x0 + (x1 - x0) * (0.08 + 0.84 * g)]
    if (inside(p, poly)) return p
  }
  return [ys.reduce((a, b) => a + b) / ys.length, xs.reduce((a, b) => a + b) / xs.length]
}

export function RosterMap({ status, damaged }: { status: Record<string, Shown>; damaged: Set<string> }) {
  return (
    <MapContainer center={[51.5264, -0.0753]} zoom={17} scrollWheelZoom={false} className="h-full w-full">
      <NoTabStops />
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {buildings.map(b => {
        const sm = summary(b.id, status)
        const hit = damaged.has(b.id)
        return (
          <Polygon key={b.id + (hit ? 'd' : '')} positions={b.polygon}
            className={hit ? 'as-quake-flash' : ''}
            pathOptions={{ color: hit ? '#FF6B6B' : '#14968B', weight: hit ? 3 : 2, dashArray: hit ? '4 3' : undefined, fillColor: sm.fill, fillOpacity: sm.opacity }}>
            <Tooltip sticky>{b.name}{hit ? ', damaged' : ''}: {sm.unaccounted} unaccounted</Tooltip>
          </Polygon>
        )
      })}
      {buildings.filter(b => summary(b.id, status).unaccounted > 0).map(b => (
        <Marker key={`chip-${b.id}`} position={b.polygon[1] ?? b.polygon[0]} icon={chip(summary(b.id, status).unaccounted)} interactive={false} keyboard={false} />
      ))}
      {flats.map((r, i) => {
        const b = buildings.find(x => x.id === r.buildingId)!
        const center = dotIn(b.polygon, i)
        const s = status[r.id] ?? 'unknown'
        return (
          <CircleMarker key={r.id} center={center}
            radius={s === 'trapped' ? 7 : 4}
            pathOptions={{ color: s === 'trapped' ? '#0D141C' : STATE[s].hex, weight: s === 'trapped' ? 2 : 1, fillColor: STATE[s].hex, fillOpacity: 1 }}>
            <Tooltip>{r.flat}, {b.name}: {STATE[s].word}</Tooltip>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
