import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { matchPeople, reunionSentence, type MatchPerson } from '../supabase/functions/_shared/match.ts'

const P = (id: string, name: string, buildingName = 'Arnold House', contacts: string[] = []): MatchPerson => ({ id, name, buildingName, contacts })

test('misspelt and accented names match; a shared first name alone does not', () => {
  const people = [P('a', 'Mohamed Farah'), P('b', 'Mohamed Ali'), P('c', 'Emma Hughes')]
  assert.deepEqual(matchPeople({ name: 'Mohammed Fárah' }, people).map((m) => m.id), ['a'])
  assert.deepEqual(matchPeople({ name: 'Farah, Mohamed' }, people).map((m) => m.id), ['a'])
  assert.deepEqual(matchPeople({ name: 'John Smith', building: 'Arnold House' }, people), [])
})

test('building and a message naming the relative rank namesakes; top 3 only', () => {
  const people = [P('a', 'Hodan Ali', 'Benthal House'), P('b', 'Hodan Ali', 'Cookham House'), P('c', 'Hodan Ali', 'Culham House', ['Amira Ali']), P('d', 'Hodan Ali', 'Hurley House')]
  const got = matchPeople({ name: 'hodan ali', building: 'cookham', relativeName: 'Amira' }, people)
  assert.equal(got.length, 3)
  assert.deepEqual(got.slice(0, 2).map((m) => m.id).sort(), ['b', 'c'])
  assert.ok(got.every((m) => m.score <= 1))
  assert.ok(got.find((m) => m.id === 'b')!.reasons.includes('building matches'))
  // "House" alone says nothing about which building.
  assert.ok(matchPeople({ name: 'hodan ali', building: 'some house' }, people).every((m) => !m.reasons.includes('building matches')))
  const residents = JSON.parse(readFileSync(new URL('../contracts/fixtures/residents.json', import.meta.url), 'utf8')) as { id: string; name: string }[]
  const [top] = matchPeople({ name: 'Ema Hughs' }, residents.map((r) => P(r.id, r.name)))
  assert.equal(residents.find((r) => r.id === top.id)!.name, 'Emma Hughes')
})

test('the relative hears a sentence only about a safe person', () => {
  assert.equal(reunionSentence('Emma Hughes', 'safe', 'I am at the hall.'), 'Emma Hughes is safe. They asked me to tell you: I am at the hall.')
  assert.equal(reunionSentence('Emma Hughes', 'safe', null), 'Emma Hughes is safe.')
  for (const s of ['injured', 'trapped', 'unreachable', 'unknown', null]) assert.equal(reunionSentence('Emma Hughes', s, 'hi'), null)
})
