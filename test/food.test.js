import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dishFor } from '../public/food.js'

test('guesses a dish from the name, else from the country', () => {
  assert.equal(dishFor('Chinese Wok Rafael Nuñez', 'Argentina'), 'Dim sum')
  assert.ok(['Asado', 'Empanada', 'Milanesa'].includes(dishFor('Emir', 'Argentina')))
  assert.equal(dishFor('Emir', 'Argentina'), dishFor('Emir', 'Argentina'))
})
