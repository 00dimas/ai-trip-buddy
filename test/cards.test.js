import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, LANDMARKS, paintCards, photoOf } from '../public/continents.js'
import { COUNT } from '../public/scenes.js'
import { CONTINENTS } from '../countries.js'

test('every continent has a card with a drawing to fall back on', () => {
  assert.deepEqual(Object.keys(CARDS).sort(), [...CONTINENTS].sort())
  for (const [title, scene] of Object.values(CARDS)) assert.ok(title && scene >= 0 && scene < COUNT)
  for (const name of ['Japan', 'Indonesia', 'Australia']) assert.ok(LANDMARKS[name])
})

test('a card shows a drawing at once, then the photo', async () => {
  const real = globalThis.fetch
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ query: { pages: { 1: { title: 'Mount Fuji', thumbnail: { source: 'https://x/fuji.jpg' } } } } }) })
  const card = { classList: { add() {} }, style: {} }
  paintCards([card])
  assert.ok(card.style.backgroundImage.includes('data:image/svg+xml'))
  assert.equal(await photoOf('Mount Fuji'), 'https://x/fuji.jpg')
  assert.ok(card.style.backgroundImage.includes('https://x/fuji.jpg'))
  globalThis.fetch = real
})
