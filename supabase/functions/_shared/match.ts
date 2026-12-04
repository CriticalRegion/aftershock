// Pure name matching for the reunion line (node tests load it too).

export interface MatchPerson {
  id: string
  name: string
  buildingName: string
  contacts?: string[] // contact names on the person's family messages
}
export interface MatchQuery { name: string; building?: string; relativeName?: string }
export interface Match { id: string; score: number; reasons: string[] } // score 0..1

const MIN_NAME = 0.7 // below this it is a different name; boosts never rescue it
// Words that say nothing about which building it is.
const GENERIC = new Set(['house', 'court', 'building', 'block', 'tower', 'flats', 'flat', 'street', 'road', 'the'])

// Lowercase, strip Latin accents, keep letters and digits.
export function normalise(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i').replace(/ł/g, 'l').replace(/ø/g, 'o').normalize('NFC')
    .replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()
}

function levenshtein(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    row = next
  }
  return row[b.length]
}
const similarity = (a: string, b: string) => 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1)
const tokens = (s: string) => normalise(s).split(' ').filter(Boolean)
const best = (t: string, among: string[]) => Math.max(0, ...among.map((x) => similarity(t, x)))

function nameScore(query: string[], name: string[]): number {
  if (!query.length || !name.length) return 0
  // One name only ("Amina"): a partial match, never as strong as first plus last.
  if (query.length === 1) return best(query[0], name) * 0.8
  const firstLast = (similarity(query[0], name[0]) + similarity(query.at(-1)!, name.at(-1)!)) / 2
  // Token overlap in any order: swapped or middle names.
  const overlap = query.reduce((sum, t) => sum + best(t, name), 0) / query.length
  return Math.max(firstLast, overlap)
}

function sameBuilding(said: string, buildingName: string): boolean {
  const words = tokens(said)
  return tokens(buildingName).filter((t) => !GENERIC.has(t)).some((t) => best(t, words) >= 0.75)
}

export function matchPeople(q: MatchQuery, people: MatchPerson[], limit = 3): Match[] {
  const query = tokens(q.name)
  const relative = tokens(q.relativeName ?? '')
  const out: Match[] = []
  for (const p of people) {
    const n = nameScore(query, tokens(p.name))
    if (n < MIN_NAME) continue
    const reasons = [n === 1 ? 'name matches' : 'similar name']
    const building = Boolean(q.building) && sameBuilding(q.building!, p.buildingName)
    if (building) reasons.push('building matches')
    const named = relative.length > 0 && (p.contacts ?? []).some((c) => nameScore(relative, tokens(c)) >= MIN_NAME)
    if (named) reasons.push('message names them')
    const score = 0.8 * n + (building ? 0.1 : 0) + (named ? 0.1 : 0)
    out.push({ id: p.id, score: Math.round(score * 100) / 100, reasons })
  }
  return out.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, limit)
}

// The only thing a relative is told about a person, and only once they are known safe.
export function reunionSentence(name: string, status: string | null, message: string | null): string | null {
  if (status !== 'safe') return null
  const said = message?.trim()
  return said ? `${name} is safe. They asked me to tell you: ${said}` : `${name} is safe.`
}
