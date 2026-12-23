import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parsePlaces } from '../highlights.js'

test('reads names and notes from one section', () => {
  const text = "==Cities==\n*{{marker|type=city|name=[[Tokyo]]|lat=1}} — the [[Japan|capital]]\n* [[Kyoto]] - old temples\n[[File:x.jpg|thumb|y]]\n==Other destinations==\n*{{marker|name=[[Memphis (Egypt)|Memphis]]}} (Arabic: {{lang|ar|x}}) – ruins\n==Understand==\n* [[Other]]"
  assert.deepEqual(parsePlaces(text, 'Cities'), [{ name: 'Tokyo', note: 'the capital' }, { name: 'Kyoto', note: 'old temples' }])
  assert.deepEqual(parsePlaces(text, 'Other destinations'), [{ name: 'Memphis', note: 'ruins', page: 'Memphis (Egypt)' }])
})

test('keeps the coordinates when both are given', () => {
  const [place] = parsePlaces('==Cities==\n*{{marker|name=[[Bangkok]]|lat=13.75|long=100.5}} — capital', 'Cities')
  assert.deepEqual([place.lat, place.long], [13.75, 100.5])
})
