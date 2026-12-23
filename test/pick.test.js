import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pick } from '../pick.js'
import { findModel } from '../model.js'

const found = { cities: [{ name: 'Kuta', note: 'Beaches' }, { name: 'Ubud', note: 'Temples' }], places: [{ name: 'Lombok', note: 'Island' }] }

test('the AI may only answer with listed names, shown with the guide text', async () => {
  let asked
  const out = await pick(found, 'beaches', async (prompt, schema) => ((asked = { prompt, schema }), ['Kuta', 'Lombok', 'Kuta']))
  assert.deepEqual(asked.schema.items.enum, ['Kuta', 'Ubud', 'Lombok'])
  assert.deepEqual(out.map((p) => p.note), ['Beaches', 'Island'])
})

test('a failed question does not block the next one', async () => {
  await assert.rejects(pick(found, 'food', async () => { throw new Error('busy') }))
  assert.equal((await pick(found, 'food', async () => ['Ubud'])).length, 1)
})

test('MODEL_PATH wins', () => assert.equal(findModel({ MODEL_PATH: '/x.gguf' }), '/x.gguf'))
