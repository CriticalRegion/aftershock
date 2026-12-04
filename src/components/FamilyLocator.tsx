import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Tooltip, Polygon } from 'react-leaflet'
import L from 'leaflet'
import { Search, MapPin } from 'lucide-react'
import residentsJson from '@contracts/fixtures/residents.json'
import buildingsJson from '@contracts/fixtures/buildings.json'
import providersJson from '@contracts/fixtures/providers.json'
import roomsJson from '@contracts/fixtures/rooms.json'
import { supabase } from '@/lib/supabase'
import { STATE } from '@/lib/states'

// Family tab: type a family member's resident ID (e.g. r010) to see where they are on a map:
// their home building, their latest roll-call status and, once placed, where they are staying.
// shortcut: DEMO ONLY. Real use needs the family member's consent and a verified link between
// the two people before any location is shown; here any ID works and the data is fictional.
type R = { id: string; name: string; flat: string; buildingId: string; householdId: string }
type B = { id: string; name: string; lat: number; lng: number; polygon: [number, number][] }
type P = { id: string; name: string; lat: number; lng: number }
type Found = { r: R; b: B; state: keyof typeof STATE; place: P | null }

const pin = (bg: string, glyph: string) => L.divIcon({
  className: '', iconSize: [30, 30], iconAnchor: [15, 30],
  html: `<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${bg};display:grid;place-items:center;box-shadow:0 2px 6px rgb(0 0 0/.3)"><span style="transform:rotate(45deg);color:#fff;font:700 14px system-ui">${glyph}</span></div>`,
})

// Pins sit on the building's real outline (its centroid), not the demo centre point.
const mid = (b: B): [number, number] => [b.polygon.reduce((s, p) => s + p[0], 0) / b.polygon.length, b.polygon.reduce((s, p) => s + p[1], 0) / b.polygon.length]

export function FamilyLocator({ me }: { me: R }) {
  const [id, setId] = useState('')
  const [found, setFound] = useState<Found | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const buildings = buildingsJson as unknown as B[]
  const mine = buildings.find(b => b.id === me.buildingId)!

  const find = async () => {
    setErr(null); setFound(null)
    const key = id.trim().toLowerCase()
    const r = (residentsJson as R[]).find(x => x.id === key)
    if (!r) { setErr('No one found with that ID. IDs look like r010.'); return }
    if (r.id === me.id) { setErr('That is your own ID.'); return }
    const b = buildings.find(x => x.id === r.buildingId)!
    let state: keyof typeof STATE = 'unknown'
    let place: P | null = null
    setBusy(true)
    try {
      if (supabase) {
        const [st, pl] = await Promise.all([
          supabase.from('latest_statuses').select('state').eq('resident_id', r.id).maybeSingle(),
          supabase.from('placements').select('room_id').eq('household_id', r.householdId).eq('status', 'approved').limit(1).maybeSingle(),
        ])
        if (st.data?.state && st.data.state in STATE) state = st.data.state as keyof typeof STATE
        const room = pl.data && (roomsJson as { id: string; providerId: string }[]).find(x => x.id === pl.data!.room_id)
        place = room ? (providersJson as P[]).find(p => p.id === room.providerId) ?? null : null
      }
    } finally { setBusy(false) }
    setFound({ r, b, state, place })
  }

  const pts: [number, number][] = found
    ? [mid(mine), mid(found.b), ...(found.place ? [[found.place.lat, found.place.lng] as [number, number]] : [])]
    : []
  return (
    <section className="card grid gap-3" aria-label="Find your family">
      <div className="flex items-center gap-3"><MapPin size={28} className="text-[#0F766E]" aria-hidden />
        <div><h2 className="text-rail font-semibold leading-tight">Find your family</h2>
          <p className="text-meta text-ink-muted">Enter their resident ID to see where they are.</p></div></div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); find() }}>
        <input value={id} onChange={e => setId(e.target.value)} placeholder="Resident ID, e.g. r010" aria-label="Family member's resident ID"
          className="h-12 flex-1 min-w-0 rounded-[10px] border border-rule bg-surface px-3 text-body" autoCapitalize="none" />
        <button type="submit" disabled={busy || !id.trim()} className="btn btn-primary h-12 px-4 rounded-[10px]!"><Search size={18} aria-hidden className="me-1" />Find</button>
      </form>
      {err && <p className="text-row text-trapped" role="alert">{err}</p>}
      {found && <>
        <div className="rounded-[12px] bg-wash p-3">
          <p className="text-body font-semibold">{found.r.name}</p>
          <p className="text-row text-ink-muted">{found.r.flat}, {found.b.name}</p>
          <p className="text-row mt-1 font-semibold flex items-center gap-1">
            <span style={{ color: STATE[found.state].hex }} aria-hidden>{STATE[found.state].shape}</span>{STATE[found.state].word}
            {found.place && <span className="font-normal text-ink-muted"> · staying at {found.place.name}</span>}
          </p>
        </div>
        <div className="h-56 rounded-[12px] overflow-hidden relative z-0">
          <MapContainer key={found.r.id} bounds={L.latLngBounds(pts).pad(0.35)} scrollWheelZoom={false} zoomControl={false} className="h-full w-full">
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polygon positions={found.b.polygon} pathOptions={{ color: '#EA580C', weight: 3, fillOpacity: 0.3 }} />
            <Marker position={mid(found.b)} icon={pin('#EA580C', '♥')}><Tooltip permanent direction="top" offset={[0, -28]}>{found.r.name.split(' ')[0]}'s home</Tooltip></Marker>
            {found.place && <Marker position={[found.place.lat, found.place.lng]} icon={pin('#0F766E', '⌂')}><Tooltip permanent direction="top" offset={[0, -28]}>Staying here</Tooltip></Marker>}
            <Marker position={mid(mine)} icon={pin('#2563EB', '•')}><Tooltip direction="top" offset={[0, -28]}>You</Tooltip></Marker>
          </MapContainer>
        </div>
        <p className="text-meta text-ink-muted">Demo only. In real use a location is shown only with your family member's consent.</p>
      </>}
    </section>
  )
}
