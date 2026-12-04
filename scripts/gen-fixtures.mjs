// Generates the demo fixtures (deterministic, same output every run):
//   contracts/fixtures/*.json  - for the UI and the sim replay
//   supabase/seed.sql          - same rows for the database
// Run: node scripts/gen-fixtures.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

let seed = 42
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const weighted = (pairs) => {
  let r = rand() * pairs.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of pairs) if ((r -= w) <= 0) return v
  return pairs[0][0]
}

// Boundary Estate area, Shoreditch: 12 blocks on a loose 4x3 grid.
const ORIGIN = { lat: 51.5262, lng: -0.0762 }
const DLAT = 0.0007, DLNG = 0.0011
const BLOCK_NAMES = ['Arnold', 'Benthal', 'Cookham', 'Culham', 'Hurley', 'Iffley', 'Marlow', 'Molesey', 'Sandford', 'Shiplake', 'Sonning', 'Taplow']
const DAMAGED = new Set(['b03', 'b05', 'b08', 'b11'])
const LANGS = [['bn', 35], ['en', 25], ['tr', 12], ['pl', 12], ['so', 10], ['es', 6]]
const NAMES = {
  bn: ['Rahima Begum', 'Abdul Karim', 'Nazma Khatun', 'Shahid Miah', 'Farida Ahmed', 'Jamal Uddin', 'Ruksana Ali', 'Mizanur Rahman'],
  en: ['Sarah Collins', 'James Reid', 'Emma Hughes', 'Daniel Price', 'Grace Turner', 'Tom Baker', 'Lucy Ward', 'Ben Carter'],
  tr: ['Ayşe Yılmaz', 'Mehmet Demir', 'Elif Kaya', 'Mustafa Şahin', 'Zeynep Çelik', 'Emre Aydın'],
  pl: ['Anna Kowalska', 'Piotr Nowak', 'Katarzyna Wiśniewska', 'Tomasz Wójcik', 'Magda Lewandowska', 'Marek Zieliński'],
  so: ['Amina Hassan', 'Abdi Warsame', 'Hodan Ali', 'Mohamed Farah', 'Faduma Osman'],
  es: ['Lucía García', 'Carlos Martínez', 'Sofía López', 'Javier Sánchez'],
}

const buildings = BLOCK_NAMES.map((n, i) => {
  const lat = ORIGIN.lat + Math.floor(i / 4) * DLAT
  const lng = ORIGIN.lng + (i % 4) * DLNG
  const h = 0.00022, w = 0.00045
  return {
    id: `b${String(i + 1).padStart(2, '0')}`,
    name: `${n} House`,
    lat, lng,
    polygon: [[lat - h, lng - w], [lat - h, lng + w], [lat + h, lng + w], [lat + h, lng - w]],
    languages: [],
    damaged: false, // flips to true for DAMAGED ids when the quake fires
  }
})

const TOTAL = 340
const households = [], residents = []
let r = 0, h = 0
while (r < TOTAL) {
  const b = buildings[h % buildings.length]
  const lang = weighted(LANGS)
  const size = Math.min(TOTAL - r, weighted([[1, 3], [2, 4], [3, 3], [4, 2], [5, 1]]))
  const id = `h${String(++h).padStart(3, '0')}`
  const flat = `Flat ${1 + Math.floor((h - 1) / buildings.length)}${pick(['A', 'B', 'C', 'D'])}`
  const ids = []
  for (let k = 0; k < size; k++) {
    const rid = `r${String(++r).padStart(3, '0')}`
    ids.push(rid)
    residents.push({ id: rid, buildingId: b.id, householdId: id, flat, name: pick(NAMES[lang]), language: lang, phone: `+44 7700 9${String(r).padStart(5, '0')}` })
  }
  households.push({
    id, buildingId: b.id, flat, residentIds: ids, size, language: lang,
    accessibility: rand() < 0.1 ? 'wheelchair' : rand() < 0.1 ? 'limited_mobility' : 'none',
    pets: rand() < 0.15 ? 1 : 0, hasTransport: rand() < 0.3, displaced: false,
  })
}
// Building languages: most common first.
for (const b of buildings) {
  const counts = {}
  for (const x of residents.filter((x) => x.buildingId === b.id)) counts[x.language] = (counts[x.language] ?? 0) + 1
  b.languages = Object.entries(counts).sort((a, z) => z[1] - a[1]).map(([l]) => l)
}

// Displaced: the first 10 households in damaged buildings (keeps Haven small for the demo).
const displacedIds = households.filter((x) => DAMAGED.has(x.buildingId)).slice(0, 10).map((x) => x.id)
// The judge plays this household's first resident in the live call (stays 'unknown' in the sim).
const judgeHousehold = households.find((x) => displacedIds.includes(x.id) && x.size === 2 && x.accessibility === 'none' && x.pets === 0) ?? households.find((x) => displacedIds.includes(x.id))
const JUDGE_RESIDENT = judgeHousehold.residentIds[0]

const providers = [
  { id: 'p1', name: 'Curtain Road Hotel', kind: 'hotel', lat: 51.5246, lng: -0.0797 },
  { id: 'p2', name: "St Leonard's Community Hall", kind: 'shelter', lat: 51.5279, lng: -0.0772 },
  { id: 'p3', name: 'Hoxton Temporary Housing', kind: 'temp_housing', lat: 51.5296, lng: -0.0808 },
]
const room = (id, providerId, capacity, accessible, petsOk, checkin) => ({ id, providerId, capacity, accessible, petsOk, checkin, status: 'free', heldBy: null, holdExpiresAt: null })
const rooms = [
  room('p1-r1', 'p1', 2, true, false, 'Front desk, ask for Aftershock'),
  room('p1-r2', 'p1', 2, false, false, 'Front desk, ask for Aftershock'),
  room('p1-r3', 'p1', 3, false, true, 'Front desk, ask for Aftershock'),
  room('p1-r4', 'p1', 4, true, false, 'Front desk, ask for Aftershock'),
  room('p2-r1', 'p2', 6, true, true, 'Main hall entrance, Shoreditch High St'),
  room('p2-r2', 'p2', 4, false, true, 'Main hall entrance, Shoreditch High St'),
  room('p2-r3', 'p2', 3, true, false, 'Main hall entrance, Shoreditch High St'),
  room('p3-r1', 'p3', 5, false, false, 'Reception, show your text message'),
  room('p3-r2', 'p3', 2, true, true, 'Reception, show your text message'),
  room('p3-r3', 'p3', 3, false, false, 'Reception, show your text message'),
  room('p3-r4', 'p3', 4, true, true, 'Reception, show your text message'),
  room('p3-r5', 'p3', 2, false, false, 'Reception, show your text message'),
]

// Sim: everyone except the judge resident gets a status over ~60 s.
// End state: 6 trapped flats (in damaged buildings), Molesey House (b08) has 8 unreachable
// residents (it gets the VEED block broadcast), a few injured, the rest safe.
const inDamaged = residents.filter((x) => DAMAGED.has(x.buildingId) && x.id !== JUDGE_RESIDENT)
const trappedHouseholds = [...new Set(inDamaged.filter((x) => x.buildingId !== 'b08').map((x) => x.householdId))].slice(0, 6)
const unreachable = new Set(residents.filter((x) => x.buildingId === 'b08' && x.id !== JUDGE_RESIDENT).slice(0, 8).map((x) => x.id))
const sim = []
for (const x of residents) {
  if (x.id === JUDGE_RESIDENT) continue
  const hh = households.find((y) => y.id === x.householdId)
  const others = hh.residentIds.filter((id) => id !== x.id)
  let state = 'safe', trappedCount = 0, note = ''
  if (unreachable.has(x.id)) { state = 'unreachable'; note = 'No answer after 3 attempts' }
  else if (trappedHouseholds.includes(x.householdId) && x.id === hh.residentIds[0]) { state = 'trapped'; trappedCount = hh.size; note = 'Stairwell blocked, cannot get out' }
  else if (trappedHouseholds.includes(x.householdId)) continue // reported by the household's first resident
  else if (DAMAGED.has(x.buildingId) && rand() < 0.12) { state = 'injured'; note = pick(['Cut on arm', 'Twisted ankle', 'Hit by falling plaster']) }
  const t = Math.round((state === 'trapped' ? 25 + rand() * 30 : rand() * 55) * 10) / 10
  sim.push({ t, status: { residentId: x.id, state, withPeople: others, trappedCount, note } })
}
sim.sort((a, z) => a.t - z.t)

const scenario = { judgeResidentId: JUDGE_RESIDENT, judgeHouseholdId: judgeHousehold.id, damagedBuildingIds: [...DAMAGED], displacedHouseholdIds: displacedIds, broadcastBuildingId: 'b08' }

mkdirSync('contracts/fixtures', { recursive: true })
const out = { buildings, households, residents, providers, rooms, sim, scenario }
for (const [k, v] of Object.entries(out)) writeFileSync(`contracts/fixtures/${k}.json`, JSON.stringify(v, null, 2) + '\n')

// seed.sql: base rows only (statuses come from the sim at runtime).
const q = (v) => v === null ? 'null' : typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : typeof v === 'object' ? `'${JSON.stringify(v).replaceAll("'", "''")}'` : String(v)
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`
const lines = ['-- Generated by scripts/gen-fixtures.mjs. Do not edit by hand.', 'truncate briefings, placements, needs, statuses, rooms, providers, residents, households, buildings cascade;']
for (const b of buildings) lines.push(`insert into buildings (id,name,lat,lng,polygon,languages,damaged) values (${q(b.id)},${q(b.name)},${b.lat},${b.lng},${q(b.polygon)}::jsonb,${arr(b.languages)},false);`)
for (const x of households) lines.push(`insert into households (id,building_id,flat,resident_ids,size,language,accessibility,pets,has_transport,displaced) values (${q(x.id)},${q(x.buildingId)},${q(x.flat)},${arr(x.residentIds)},${x.size},${q(x.language)},${q(x.accessibility)},${x.pets},${x.hasTransport},false);`)
for (const x of residents) lines.push(`insert into residents (id,building_id,household_id,flat,name,language,phone) values (${q(x.id)},${q(x.buildingId)},${q(x.householdId)},${q(x.flat)},${q(x.name)},${q(x.language)},${q(x.phone)});`)
for (const p of providers) lines.push(`insert into providers (id,name,kind,lat,lng) values (${q(p.id)},${q(p.name)},${q(p.kind)},${p.lat},${p.lng});`)
for (const x of rooms) lines.push(`insert into rooms (id,provider_id,capacity,accessible,pets_ok,checkin,status) values (${q(x.id)},${q(x.providerId)},${x.capacity},${x.accessible},${x.petsOk},${q(x.checkin)},'free');`)
mkdirSync('supabase', { recursive: true })
writeFileSync('supabase/seed.sql', lines.join('\n') + '\n')

const counts = sim.reduce((c, e) => ((c[e.status.state] = (c[e.status.state] ?? 0) + 1), c), {})
console.log(`buildings ${buildings.length}, households ${households.length}, residents ${residents.length}, rooms ${rooms.length}, sim events ${sim.length}`, counts)
console.log('scenario', scenario)
