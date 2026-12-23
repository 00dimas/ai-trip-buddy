import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describe, months } from '../public/season.js'

test('seasons follow the hemisphere, and rain in the tropics', () => {
  assert.match(describe(51, 0, 7, 2, 10), /^Winter .*pack warm layers/)
  assert.match(describe(-34, 0, 25, 18, 3), /^Summer/)
  assert.match(describe(-7, 0, 30, 24, 25), /^Rainy season .*umbrella/)
  assert.match(describe(13, 0, 33, 22, 1), /^Dry season .*very hot/)
})

test('labels every month of a year', () => {
  assert.equal(months(51, [], [])[0], 'Winter')
  assert.equal(months(51, [], [])[6], 'Summer')
  const dates = Array.from({ length: 20 }, (_, i) => `2025-09-${String(i + 1).padStart(2, '0')}`)
  assert.equal(months(13, dates, dates.map(() => 5))[8], 'Rainy season')
})
