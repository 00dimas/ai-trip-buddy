// Everything that reads the internet, with made-up answers: these tests run offline.
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { popularCountries } from '../countries.js'
import { highlights } from '../highlights.js'
import { addPhotos, getIn, listings } from '../itinerary.js'
import { season, year } from '../public/season.js'
import { findHome } from '../public/transport.js'

const real = globalThis.fetch
afterEach(() => (globalThis.fetch = real))

// Answers every request with `reply(url)`, and remembers the addresses asked for.
function fake(reply, ok = true) {
  const asked = []
  globalThis.fetch = async (url) => {
    asked.push(String(url))
    return { ok, status: ok ? 200 : 429, json: async () => reply(String(url)) }
  }
  return asked
}
const wiki = (text) => () => ({ parse: { wikitext: { '*': text } } })

test('countries: reads the ranking once, and reports a refusal', async () => {
  fake(wiki(''), false)
  await assert.rejects(popularCountries('Asia'), /429/)
  const asked = fake(wiki('===Asia===\n{{flag+link|Tourism in|Japan}}'))
  assert.deepEqual((await popularCountries('Asia')).countries, [{ name: 'Japan', page: 'Japan' }])
  await popularCountries('Asia')
  assert.equal(asked.length, 1)
})

test('highlights: cities of a country, kept for the next visitor', async () => {
  const asked = fake((url) => (url.includes('action=parse') ? wiki('==Cities==\n* [[Testville]] — a town\n')() : { query: { pages: {} } }))
  const found = await highlights('Testland')
  assert.equal(found.cities[0].name, 'Testville')
  const requests = asked.length
  await highlights('Testland')
  assert.equal(asked.length, requests)
})

test('highlights: a page without places is an error, Antarctica is written by hand', async () => {
  fake(wiki('==Understand==\nNothing'))
  await assert.rejects(highlights('Emptyland'), /nothing found/)
  fake(() => ({ query: { pages: {} } }))
  assert.equal((await highlights('Antarctica')).places.length, 5)
})

test('listings and travel notes come from one page', async () => {
  const see = ['A', 'B', 'C', 'D', 'E', 'F'].map((n) => `* {{see|name=Sight ${n}|price=1}}\n* {{eat|name=Food ${n}}}`).join('\n')
  const asked = fake(wiki(`==Get in==\n===By train===\nTrains run daily.\n==See==\n${see}`))
  assert.equal((await listings('Listtown')).filter((x) => x.kind === 'see').length, 6)
  assert.deepEqual(await getIn('Listtown'), [{ mode: 'train', note: 'Trains run daily.' }])
  assert.equal(asked.length, 1)
})

test('photos: only sights are looked up by name, and only real photos are used', async () => {
  const asked = fake(() => ({ query: { normalized: [{ from: 'tower', to: 'Tower' }], pages: { 1: { title: 'Tower', pageimage: 'T.jpg', thumbnail: { source: 'https://x/t.jpg' } }, 2: { title: 'Map', pageimage: 'M.svg', thumbnail: { source: 'https://x/m.png' } } } } }))
  const list = [{ kind: 'see', name: 'tower' }, { kind: 'see', name: 'Map' }, { kind: 'eat', name: 'Apollo' }]
  await addPhotos(list)
  assert.deepEqual(list.map((x) => x.thumb), ['https://x/t.jpg', undefined, undefined])
  assert.ok(!asked[0].includes('Apollo'))
})

test('weather: one month and a whole year', async () => {
  fake(() => ({ daily: { time: ['2025-07-01', '2025-07-02'], temperature_2m_max: [20, 22], temperature_2m_min: [10, 12], precipitation_sum: [5, 0] } }))
  assert.match(await season({ lat: 51, long: 0 }, 6, new Date('2026-01-01')), /Summer · 21°\/11°C · rain on 1 day/)
  assert.equal((await year({ lat: 51, long: 0 })).length, 12)
  assert.equal(await season({}, 6), '')
  fake(() => ({}), false)
  await assert.rejects(year({ lat: 51, long: 0 }), /429/)
})

test('home city: asks for the city of the time zone only', async () => {
  const asked = fake(() => ({ results: [{ name: 'London', country: 'United Kingdom', latitude: 51.5, longitude: -0.1 }] }))
  assert.deepEqual(await findHome('Europe/London'), { name: 'London', country: 'United Kingdom', lat: 51.5, long: -0.1 })
  assert.ok(asked[0].endsWith('name=London'))
  assert.equal(await findHome('UTC'), null)
  fake(() => ({}))
  assert.equal(await findHome('Europe/Nowhere'), null)
})
