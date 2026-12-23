import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plan } from '../plan.js'

const trip = { areas: ['kota', 'utara', 'selatan', 'timur'], days: 3, budget: 2e6, tags: ['nature'], skip: [] }
const names = (t) => plan(t).days.flatMap((d) => d.items.map((i) => i.name))

test('builds days without repeats and stays within budget', () => {
  assert.equal(plan(trip).days.length, 3)
  assert.equal(new Set(names(trip)).size, names(trip).length)
  assert.ok(plan(trip).total <= 2e6)
})

test('only the chosen areas are used', () => {
  assert.deepEqual(plan({ ...trip, areas: ['kota'], days: 1 }).days.map((d) => d.area), ['kota'])
})

test('cheaper places are used when money is tight', () => {
  assert.ok(plan({ ...trip, budget: 5e5 }).total < plan({ ...trip, budget: null }).total)
})

test('a swapped place does not come back', () => {
  const first = names(trip)[0]
  assert.ok(!names({ ...trip, skip: [first] }).includes(first))
})

test('every offered swap keeps the same number of stops', () => {
  const count = names(trip).length
  for (const item of plan(trip).days.flatMap((d) => d.items).filter((i) => i.swappable))
    assert.equal(names({ ...trip, budget: null, skip: [item.name] }).length, count, item.name)
})
