import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ofContinent, parseRanking, popularCountries } from '../countries.js'

test('reads the countries of one continent only, by name', () => {
  const text = '==Rankings==\n===Africa===\n{{flag+link|Tourism in|Egypt}}\n===Asia (incl. West Asia)===\n{{flag+link|Tourism in|Japan}} {{flag+link|Tourism in|Turkey}} {{flag+link|Tourism in the|United States}}\n==Receipts==\n{{flag+link|Tourism in|France}}'
  assert.deepEqual(parseRanking(text, 'Asia').map((c) => c.name), ['Japan', 'Turkey', 'United States'])
  assert.deepEqual(parseRanking(text, 'Europe'), [])
})

test('splits the Americas, and lists Oceania by hand', async () => {
  const text = '===Americas===\n{{flag+link|Tourism in|Peru}} {{flag+link|Tourism in|Mexico}}'
  assert.deepEqual(ofContinent(text, 'South America').map((c) => c.name), ['Peru'])
  assert.deepEqual(ofContinent(text, 'North America').map((c) => c.name), ['Mexico'])
  assert.ok((await popularCountries('Oceania')).countries.some((c) => c.name === 'Australia'))
})
