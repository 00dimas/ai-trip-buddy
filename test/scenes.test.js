import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COUNT, sceneSvg } from '../public/scenes.js'

test('ten small scenes', () => {
  assert.equal(COUNT, 10)
  for (let i = 0; i < COUNT; i++) assert.ok(sceneSvg(i).length < 8000 && !/undefined|NaN/.test(sceneSvg(i)), `scene ${i}`)
})
