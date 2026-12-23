import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shuffle } from '../public/bg.js'

test('the last photo is tried last', () => {
  const list = shuffle(['a', 'b', 'c', 'a'], 'b')
  assert.deepEqual([...list].sort(), ['a', 'b', 'c'])
  assert.equal(list.at(-1), 'b')
})
