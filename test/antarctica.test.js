import { test } from 'node:test'
import assert from 'node:assert/strict'
import { antarcticListings, mealsOnBoard } from '../antarctica.js'
import { schedule } from '../itinerary.js'

test('three days in Antarctica have something to do all day', () => {
  const days = mealsOnBoard(schedule([{ name: 'Antarctic Peninsula', page: 'Antarctic Peninsula', listings: antarcticListings() }], 3))
  assert.ok(days.every((d) => d.items.every((i) => i.name !== 'Free time')))
})
