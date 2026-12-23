import { test } from 'node:test'
import assert from 'node:assert/strict'
import { homeCity, leg, zoneCity } from '../public/transport.js'
import { parseGetIn } from '../itinerary.js'

test('near places go by land, far ones by air', () => {
  assert.equal(leg('Bristol', 'Cardiff', 42).mode, 'train')
  assert.match(leg('Jakarta', 'London', 11700).text, /flight, 11,700 km .*about 15 h/)
})

test('reads the plane and train notes of a page', () => {
  const text = "==Get in==\n===By plane===\n[[File:a.jpg|thumb|x]]\n[[Cardiff Airport]] is 19 km away. Buses run often. A third sentence.\n===By train===\n{{station|x}}\nTrains run from London.\n==Get around==\n===By bus===\nLocal."
  assert.deepEqual(parseGetIn(text), [{ mode: 'plane', note: 'Cardiff Airport is 19 km away. Buses run often.' }, { mode: 'train', note: 'Trains run from London.' }])
})

test('the starting city follows the time zone', () => {
  assert.equal(homeCity('Asia/Singapore'), 'Singapore')
  assert.equal(homeCity('Asia/Makassar'), 'Denpasar')
  assert.equal(homeCity('Europe/London'), '')
})

test('reads the city from a time zone', () => {
  assert.equal(zoneCity('Europe/London'), 'London')
  assert.equal(zoneCity('America/Argentina/Buenos_Aires'), 'Buenos Aires')
  assert.equal(zoneCity('UTC'), '')
})
