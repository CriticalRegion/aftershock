import { MapContainer, TileLayer, Marker, Tooltip, Polyline } from 'react-leaflet'
import L from 'leaflet'
import { AlertTriangle, Home, Navigation } from 'lucide-react'
import buildingsJson from '@contracts/fixtures/buildings.json'
import providersJson from '@contracts/fixtures/providers.json'
import { distanceKm } from '../../supabase/functions/_shared/allocate'

// "Nearby support" card for the phone pages: the resident's building, the shelters and hotel
// from the fixtures, plus two demo support points. FAKE: demo data, not a live authority feed.
type Place = { name: string; kind: string; lat: number; lng: number }
const EXTRA: Place[] = [
  { name: 'First aid point, Arnold Circus', kind: 'first_aid', lat: 51.5265, lng: -0.0752 },
  { name: 'Water point, Boundary Street', kind: 'water', lat: 51.5254, lng: -0.0736 },
]
const LABEL: Record<string, string> = { hotel: 'Hotel', shelter: 'Shelter', temp_housing: 'Temporary housing', first_aid: 'First aid', water: 'Water' }

const pin = (bg: string, glyph: string) => L.divIcon({
  className: '', iconSize: [30, 30], iconAnchor: [15, 30],
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${bg};display:grid;place-items:center;box-shadow:0 2px 6px rgb(0 0 0/.3)"><span style="transform:rotate(45deg);color:#fff;font:700 14px system-ui">${glyph}</span></div>`,
})
const HOME = pin('#0F766E', '⌂')
const AID = pin('#2563EB', '+')
const YOU = pin('#EA580C', '!')

export function NearbySupport({ buildingId }: { buildingId: string }) {
  const b = (buildingsJson as { id: string; lat: number; lng: number }[]).find(x => x.id === buildingId)
  if (!b) return null
  const places: Place[] = [...(providersJson as Place[]), ...EXTRA]
    .map(p => ({ ...p, km: distanceKm(b.lat, b.lng, p.lat, p.lng) }))
    .sort((x, y) => x.km - y.km)
  const shelters = places.filter(p => ['shelter', 'hotel', 'temp_housing'].includes(p.kind))
  const nearest = shelters[0] as Place & { km: number }
  const m = (km: number) => (km < 1 ? `${Math.round(km * 1000 / 10) * 10} m` : `${km.toFixed(1)} km`) + ' away'
  return (
    <section className="card p-0! overflow-hidden min-w-0 w-full md:col-span-2 lg:col-span-1" aria-label="Nearby support">
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-2">
        <h2 className="text-rail font-semibold leading-tight">Nearby support</h2>
        <span className="text-meta text-ink-muted border border-rule rounded-full px-2 py-0.5">Demo map</span>
      </div>
      <div className="h-52 relative z-0">
        <MapContainer bounds={L.latLngBounds([[b.lat, b.lng], ...places.map(p => [p.lat, p.lng] as [number, number])]).pad(0.15)} scrollWheelZoom={false} zoomControl={false} className="h-full w-full">
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Polyline positions={[[b.lat, b.lng], [nearest.lat, nearest.lng]]} pathOptions={{ color: '#0F766E', weight: 5, dashArray: '8 8', lineCap: 'round' }} />
          <Marker position={[b.lat, b.lng]} icon={YOU}><Tooltip permanent direction="top" offset={[0, -28]}>You</Tooltip></Marker>
          {places.map(p => (
            <Marker key={p.name} position={[p.lat, p.lng]} icon={p.kind === 'first_aid' || p.kind === 'water' ? AID : HOME}>
              <Tooltip>{p.name}</Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <div className="px-5 pt-3 flex flex-wrap gap-x-4 gap-y-1 text-meta text-ink-muted" aria-hidden>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#EA580C]" />You</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#0F766E]" />Shelter</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[#2563EB]" />First aid, water</span>
        <span className="flex items-center gap-1"><span className="w-4 border-t-2 border-dashed border-[#0F766E]" />Route to nearest</span>
      </div>
      <div className="p-5 pt-3 grid gap-3 min-w-0">
        <div className="flex items-start gap-3">
          <span className="w-12 h-12 shrink-0 rounded-[12px] bg-[#0F766E] text-white grid place-items-center"><Home size={24} aria-hidden /></span>
          <div className="min-w-0">
            <p className="text-body font-semibold leading-tight">{nearest.name}</p>
            <p className="text-row text-ink-muted">{LABEL[nearest.kind]}, {m(nearest.km)}</p>
          </div>
        </div>
        <ul className="grid gap-1 text-row">
          {places.filter(p => p !== nearest).slice(0, 4).map(p => (
            <li key={p.name} className="flex justify-between gap-3 min-w-0"><span className="truncate min-w-0">{p.name}</span><span className="text-ink-muted shrink-0">{m((p as Place & { km: number }).km)}</span></li>
          ))}
        </ul>
        <p className="flex items-center gap-2 text-row rounded-[10px] bg-[#FEF3C7] text-[#78350F] px-3 py-2"><AlertTriangle size={16} aria-hidden />Road conditions unverified</p>
        <a className="btn btn-primary w-full rounded-[12px]!" target="_blank" rel="noreferrer"
          href={`https://www.google.com/maps/dir/?api=1&destination=${nearest.lat},${nearest.lng}&travelmode=walking`}>
          <Navigation size={18} aria-hidden className="me-2 shrink-0" /><span className="truncate">Directions</span>
        </a>
      </div>
    </section>
  )
}
