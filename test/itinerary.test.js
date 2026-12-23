import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseListings, schedule, share, suggest } from '../itinerary.js'

test('reads listings with nested links and templates', () => {
  const text = "{{see|name=[[A|The A]]|hours=9-5|price={{EUR|3}}|lat=1|long=2|content=x|y}} {{listing|type=eat|name=B}} {{buy|name=C}} {{do | name=D }}"
  assert.deepEqual(parseListings(text).map((x) => [x.kind, x.name, x.hours]), [['see', 'The A', '9-5'], ['eat', 'B', ''], ['do', 'D', '']])
})

test('days are shared and no stop repeats', () => {
  assert.deepEqual(share(['a', 'b'], 3), [2, 1])
  const list = [...'abcdefgh'].map((name, i) => ({ kind: i % 3 === 0 ? 'eat' : 'see', name, hours: '', price: '' }))
  const days = schedule([{ name: 'X', page: 'X', listings: list }], 2)
  const names = days.flatMap((d) => d.items.map((i) => i.name)).filter((n) => n !== 'Free time')
  assert.equal(days.length, 2)
  assert.equal(new Set(names).size, names.length)
})

test('suggests hotels with a price first', () => {
  const list = parseListings('{{sleep|name=A}} {{sleep|name=B|price=£50|url=https://b.example}} {{eat|name=C}}')
  assert.deepEqual(suggest(list, 'sleep'), [{ kind: 'sleep', name: 'B', hours: '', price: '£50', url: 'https://b.example' }, { kind: 'sleep', name: 'A', hours: '', price: '', url: '' }])
})
