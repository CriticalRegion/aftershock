// Haven allocation engine: pure logic, no I/O, so it runs in Deno (Edge Functions),
// Node (tests) and the browser alike. The Edge Functions load rows, call allocate(),
// then hold the chosen rooms atomically with hold_room().

export interface AHousehold {
  id: string
  size: number
  accessibility: 'none' | 'wheelchair' | 'limited_mobility'
  pets: number
  hasTransport: boolean
  lat: number // the household's building
  lng: number
  needsMobility?: boolean // a 'mobility' need was logged on a call
}

export interface ARoom {
  id: string
  providerId: string
  capacity: number
  accessible: boolean
  petsOk: boolean
  lat: number // the room's provider
  lng: number
  providerKind: 'hotel' | 'shelter' | 'temp_housing'
}

export type Transport = 'none' | 'provider_pickup' | 'volunteer_lift'

export interface Assignment {
  householdId: string
  roomId: string
  transport: Transport
  cost: number
}

export interface AllocationResult {
  assignments: Assignment[]
  unplaced: string[] // household ids with no feasible room left
}

const WALKABLE_KM = 0.6

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180
  const dLat = (bLat - aLat) * rad
  const dLng = (bLng - aLng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

export function needsAccessible(h: AHousehold): boolean {
  return h.accessibility !== 'none' || h.needsMobility === true
}

export function feasible(h: AHousehold, r: ARoom): boolean {
  return r.capacity >= h.size && (!needsAccessible(h) || r.accessible) && (h.pets === 0 || r.petsOk)
}

export function transportFor(h: AHousehold, r: ARoom): Transport {
  if (h.hasTransport) return 'none'
  const far = distanceKm(h.lat, h.lng, r.lat, r.lng) > WALKABLE_KM
  if (!far && !needsAccessible(h)) return 'none'
  return r.providerKind === 'hotel' ? 'provider_pickup' : 'volunteer_lift'
}

// Lower is better: distance, wasted beds, and needing a volunteer lift.
export function cost(h: AHousehold, r: ARoom): number {
  const km = distanceKm(h.lat, h.lng, r.lat, r.lng)
  const wasted = r.capacity - h.size
  const lift = transportFor(h, r) === 'volunteer_lift' ? 0.5 : 0
  return Math.round((km + wasted * 0.3 + lift) * 1000) / 1000
}

// Most constrained households first (fewest feasible rooms), each takes its cheapest
// feasible free room, then pairwise swaps that lower the total cost. Fine for the
// demo's 5-20 households; not an optimal solver.
export function allocate(households: AHousehold[], rooms: ARoom[]): AllocationResult {
  const options = new Map(households.map((h) => [h.id, rooms.filter((r) => feasible(h, r))]))
  const order = [...households].sort(
    (a, b) => options.get(a.id)!.length - options.get(b.id)!.length || b.size - a.size || a.id.localeCompare(b.id),
  )
  const taken = new Set<string>()
  const byId = new Map(households.map((h) => [h.id, h]))
  const roomById = new Map(rooms.map((r) => [r.id, r]))
  const assignments: Assignment[] = []
  const unplaced: string[] = []

  for (const h of order) {
    const best = options
      .get(h.id)!
      .filter((r) => !taken.has(r.id))
      .sort((a, b) => cost(h, a) - cost(h, b) || a.id.localeCompare(b.id))[0]
    if (!best) {
      unplaced.push(h.id)
      continue
    }
    taken.add(best.id)
    assignments.push({ householdId: h.id, roomId: best.id, transport: transportFor(h, best), cost: cost(h, best) })
  }

  // Swap pass: try exchanging rooms between every pair while it lowers the total.
  let improved = true
  for (let pass = 0; improved && pass < 5; pass++) {
    improved = false
    for (let i = 0; i < assignments.length; i++) {
      for (let j = i + 1; j < assignments.length; j++) {
        const a = assignments[i], b = assignments[j]
        const ha = byId.get(a.householdId)!, hb = byId.get(b.householdId)!
        const ra = roomById.get(a.roomId)!, rb = roomById.get(b.roomId)!
        if (!feasible(ha, rb) || !feasible(hb, ra)) continue
        const before = a.cost + b.cost
        const after = cost(ha, rb) + cost(hb, ra)
        if (after < before - 1e-9) {
          assignments[i] = { householdId: ha.id, roomId: rb.id, transport: transportFor(ha, rb), cost: cost(ha, rb) }
          assignments[j] = { householdId: hb.id, roomId: ra.id, transport: transportFor(hb, ra), cost: cost(hb, ra) }
          improved = true
        }
      }
    }
  }

  return { assignments, unplaced }
}
