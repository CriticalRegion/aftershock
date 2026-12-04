// Run: npm test   (node:test, Node strips the TypeScript types)
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { allocate, feasible, type AHousehold, type ARoom } from '../supabase/functions/_shared/allocate.ts'

const H = (id: string, o: Partial<AHousehold> = {}): AHousehold => ({
  id, size: 2, accessibility: 'none', pets: 0, hasTransport: false, lat: 51.5262, lng: -0.0762, ...o,
})
const R = (id: string, o: Partial<ARoom> = {}): ARoom => ({
  id, providerId: 'p1', capacity: 2, accessible: false, petsOk: false, lat: 51.5246, lng: -0.0797, providerKind: 'hotel', ...o,
})

test('hard constraints: capacity, accessibility, pets', () => {
  assert.equal(feasible(H('a', { size: 3 }), R('r', { capacity: 2 })), false)
  assert.equal(feasible(H('a', { accessibility: 'wheelchair' }), R('r')), false)
  assert.equal(feasible(H('a', { needsMobility: true }), R('r')), false)
  assert.equal(feasible(H('a', { pets: 1 }), R('r')), false)
  assert.equal(feasible(H('a', { accessibility: 'wheelchair', pets: 1 }), R('r', { accessible: true, petsOk: true })), true)
})

test('most constrained household gets the scarce room, even when listed last', () => {
  const rooms = [R('acc', { accessible: true }), R('plain')]
  const { assignments, unplaced } = allocate([H('easy'), H('chair', { accessibility: 'wheelchair' })], rooms)
  assert.deepEqual(unplaced, [])
  assert.equal(assignments.find((a) => a.householdId === 'chair')!.roomId, 'acc')
  assert.equal(assignments.find((a) => a.householdId === 'easy')!.roomId, 'plain')
})

test('never assigns one room twice; extra households are unplaced', () => {
  const { assignments, unplaced } = allocate([H('a'), H('b'), H('c')], [R('r1'), R('r2')])
  assert.equal(new Set(assignments.map((a) => a.roomId)).size, assignments.length)
  assert.equal(assignments.length, 2)
  assert.equal(unplaced.length, 1)
})

test('transport: own car none, far hotel pickup, far shelter volunteer lift', () => {
  const far = { lat: 51.54, lng: -0.1 }
  assert.equal(allocate([H('a', { hasTransport: true })], [R('r', far)]).assignments[0].transport, 'none')
  assert.equal(allocate([H('a')], [R('r', far)]).assignments[0].transport, 'provider_pickup')
  assert.equal(allocate([H('a')], [R('r', { ...far, providerKind: 'shelter' })]).assignments[0].transport, 'volunteer_lift')
})

test('demo fixtures: all 10 displaced households placed, no double booking', () => {
  const read = (f: string) => JSON.parse(readFileSync(new URL(`../contracts/fixtures/${f}.json`, import.meta.url), 'utf8'))
  const [buildings, households, providers, rooms, scenario] = ['buildings', 'households', 'providers', 'rooms', 'scenario'].map(read)
  const b = new Map(buildings.map((x: { id: string }) => [x.id, x]))
  const p = new Map(providers.map((x: { id: string }) => [x.id, x]))
  const hs: AHousehold[] = households
    .filter((h: { id: string }) => scenario.displacedHouseholdIds.includes(h.id))
    .map((h: AHousehold & { buildingId: string }) => ({ ...h, lat: (b.get(h.buildingId) as ARoom).lat, lng: (b.get(h.buildingId) as ARoom).lng }))
  // The judge's household logs "needs wheelchair access" on the live call.
  const judge = hs.find((h) => h.id === scenario.judgeHouseholdId)!
  judge.needsMobility = true
  const rs: ARoom[] = rooms.map((r: ARoom) => {
    const pr = p.get(r.providerId) as { lat: number; lng: number; kind: ARoom['providerKind'] }
    return { ...r, lat: pr.lat, lng: pr.lng, providerKind: pr.kind }
  })
  const first = allocate(hs, rs)
  assert.deepEqual(first.unplaced, [])
  assert.equal(new Set(first.assignments.map((a) => a.roomId)).size, hs.length)
  const judgeRoom = rs.find((r) => r.id === first.assignments.find((a) => a.householdId === judge.id)!.roomId)!
  assert.equal(judgeRoom.accessible, true)

  // Re-plan: the judge's room is withdrawn. Only the judge is re-planned, over the rooms
  // nobody else holds; everyone else keeps their room.
  const held = new Set(first.assignments.filter((a) => a.householdId !== judge.id).map((a) => a.roomId))
  const remaining = rs.filter((r) => r.id !== judgeRoom.id && !held.has(r.id))
  const replan = allocate([judge], remaining)
  assert.deepEqual(replan.unplaced, [], 'the fixture must leave a spare accessible room for the re-plan beat')
  assert.notEqual(replan.assignments[0].roomId, judgeRoom.id)
  assert.equal(rs.find((r) => r.id === replan.assignments[0].roomId)!.accessible, true)
})

test('arrival script: every language fills the slots; unknown language falls back to English', async () => {
  const { arrivalScript, SCRIPT_LANGS } = await import('../supabase/functions/_shared/script.ts')
  for (const language of SCRIPT_LANGS) {
    const s = arrivalScript({ name: 'Emma', destination: 'Curtain Road Hotel', transport: 'provider_pickup', checkin: 'Front desk, ask for Aftershock', language })
    assert.ok(s.includes('Emma') && s.includes('Curtain Road Hotel'), language)
    if (language !== 'en') assert.ok(!s.includes('Front desk'), `${language} translates the check-in`)
  }
  assert.ok(arrivalScript({ name: 'A', destination: 'B', transport: 'none', checkin: 'C', language: 'xx' }).startsWith('Hello A.'))
})
