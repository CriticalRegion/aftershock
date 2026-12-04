// Shared contracts for Aftershock. Everyone codes against these; change them only
// with care, because the UI, agent tools, sim and
// allocation engine all read and write the same rows.
// Table names (Postgres, snake_case columns) match the type names in plural:
// buildings, households, residents, statuses, needs, providers, rooms,
// placements, briefings. Columns are the snake_case form of each field.

export type Lang =
  | 'en' | 'bn' | 'tr' | 'pl' | 'so' | 'es'
  | 'ar' | 'pt' | 'fr' | 'zh' | 'ja' | 'hi' | 'ur' | 'ne' | 'id' | 'fil'
  | 'vi' | 'th' | 'my' | 'ms' | 'ta' | 'fa' | 'ps' | 'sw' | 'am'

export interface Building {
  id: string // "b01".."b12"
  name: string
  lat: number
  lng: number
  polygon: [number, number][] // [lat, lng] corners for Leaflet
  languages: Lang[] // main languages spoken in the building, most common first
  damaged: boolean // set when the quake fires
}

export interface Household {
  id: string // "h001"
  buildingId: string
  flat: string // "Flat 4B"
  residentIds: string[]
  size: number
  language: Lang
  accessibility: 'none' | 'wheelchair' | 'limited_mobility'
  pets: number
  hasTransport: boolean
  displaced: boolean // true when the building is damaged and they cannot stay
}

export interface Resident {
  id: string // "r001"
  buildingId: string
  householdId: string
  flat: string
  name: string
  language: Lang
  phone: string // fake, never dialled
}

export type StatusState = 'unknown' | 'safe' | 'injured' | 'trapped' | 'unreachable'

// One row per report. The latest row per resident wins.
export interface Status {
  id?: string
  residentId: string
  state: StatusState
  withPeople: string[] // names or resident ids said to be with them
  trappedCount: number // people trapped with or near them
  note: string
  source: 'agent' | 'sim' | 'relative'
  at: string // ISO timestamp
}

export interface Need {
  id?: string
  residentId: string
  kind: 'water' | 'food' | 'medicine' | 'shelter' | 'mobility' | 'transport' | 'other'
  detail: string
  urgency: 1 | 2 | 3 // 3 = most urgent
  at: string
}

export interface Provider {
  id: string // "p1"
  name: string
  kind: 'hotel' | 'shelter' | 'temp_housing'
  lat: number
  lng: number
}

export type RoomStatus = 'free' | 'held' | 'booked' | 'withdrawn'

export interface Room {
  id: string // "p1-r1"
  providerId: string
  capacity: number
  accessible: boolean
  petsOk: boolean
  checkin: string // human text, e.g. "Front desk, ask for Aftershock"
  status: RoomStatus
  heldBy: string | null // householdId
  holdExpiresAt: string | null
}

export interface Placement {
  id?: string
  householdId: string
  roomId: string
  status: 'proposed' | 'approved' | 'invalidated' | 'superseded'
  transport: 'none' | 'provider_pickup' | 'volunteer_lift'
  approvedBy: string | null
  at: string
  acknowledgedAt?: string | null // set when the household confirms they understood and can get there
  ackNote?: string | null
}

export interface Briefing {
  id?: string
  placementId: string
  householdId: string
  language: Lang
  script: string
  audioUrl: string | null
  videoUrl: string | null
  status: 'queued' | 'rendering' | 'ready' | 'failed'
  veedJobId: string | null
  at: string
}

// ---- Agent client tools (ElevenLabs @elevenlabs/react clientTools) ----
// The roll-call agent calls these in the browser; the handler POSTs to the
// Edge Function of the same name. Parameters match what the agent collects.
export interface RecordStatusArgs {
  residentId: string
  state: Exclude<StatusState, 'unknown'>
  withPeople?: string[]
  trappedCount?: number
  note?: string
}
export interface RecordNeedsArgs {
  residentId: string
  needs: { kind: Need['kind']; detail: string; urgency: Need['urgency'] }[]
}
export interface RecordAckArgs {
  placementId: string
  understood: boolean
  canGetThere: boolean
  note?: string
}

// ---- Edge Functions (POST JSON, return JSON) ----
// record_status: RecordStatusArgs -> { ok: true, status: Status }
// record_needs:  RecordNeedsArgs  -> { ok: true, needs: Need[] }
// record_ack:    RecordAckArgs  -> { ok: true, placement: Placement }  (approved placements only)
// allocate:      { householdIds?: string[] } -> { placements: Placement[], unplaced: string[] }  (plans only these when given)
// approve:       { placementId: string, approvedBy: string } -> { placement: Placement, briefing: Briefing }
// withdraw_room: { roomId: string } -> { invalidated: Placement[], proposed: Placement[], unplaced: string[] }
// quake:         { damagedBuildingIds: string[], displacedHouseholdIds: string[] } -> { ok: true }  (ids from fixtures/scenario.json)
// reset_demo:    {} -> { ok: true }  (back to the pre-quake state)
// The UI reads every table through Supabase realtime; there is no read endpoint.

// ---- Simulated roll call (fixture: contracts/fixtures/sim.json) ----
// Replayed by the UI after the quake; each event is written as a Status with source 'sim'.
export interface SimEvent {
  t: number // seconds after the quake
  status: Omit<Status, 'at' | 'source'>
}

// ---- Reunion (t11) ----
// A resident leaves a message for family on the roll call; a relative calls in, find_person matches them
// to candidates, and the coordinator confirms or declines through confirm_reunion.
export interface FamilyMessage {
  id?: string
  residentId: string
  contactName: string
  relationship: string
  message: string
  language: Lang
  at: string
}
// One possible match for a relative's search. Shape is what the UI reads; find_person fills it.
export interface ReunionCandidate {
  residentId: string
  name: string
  flat?: string
  buildingName?: string
  score?: number // 0..1, higher is a better match
  reasons?: string[] // e.g. "same surname", "building matches", "message names them"
  latestStatus?: StatusState // from statuses, so the coordinator sees if they are known safe
}
export interface Reunion {
  id?: string
  residentId: string // the resident who left the message (or the best candidate when no message exists)
  relativeName: string
  relativeLanguage: Lang
  candidates: ReunionCandidate[]
  status: 'pending' | 'confirmed' | 'declined'
  at: string
}
// confirm_reunion: { reunionId: string, decision: 'confirm' | 'decline' } -> { ok: true, reunion: Reunion }

// record_family_message: RecordFamilyMessageArgs -> { ok: true, familyMessage: FamilyMessage }
export interface RecordFamilyMessageArgs {
  residentId: string // from the active call, never the model
  contactName: string
  relationship: string
  message: string
  language: Lang // the call's language
}
// find_person: FindPersonArgs -> FindPersonResult. The response never carries names, places or states.
export interface FindPersonArgs {
  name: string // the missing person, any spelling, Latin letters
  building?: string // building or street
  age?: number // collected but unused: residents have no age column
  relationship?: string
  relativeName?: string
  relativeLanguage: Lang // from the active call
}
export interface FindPersonResult {
  ok: true
  found: boolean
  reunionId: string | null // null when nothing matched (no row written)
}
export interface ConfirmReunionArgs {
  reunionId: string
  decision: 'confirm' | 'decline'
}
export interface ConfirmReunionResult {
  ok: true
  reunion: Reunion
  status: StatusState | null // the resident's latest state; null on decline
  destination: string | null // provider of the household's approved placement
  message: string | null // the resident's latest family message
  sentence: string | null // what the relative may be told; only when status is 'safe'
}
