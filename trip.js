// Demo: Jogja itinerary, buttons only, no AI. Run with: npm run trip
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { plan, summary } from './plan.js'
import { AREAS } from './places.js'
import { CONTINENTS, popularCountries } from './countries.js'
import { highlights } from './highlights.js'
import { addPhotos, getIn, listings, schedule, suggest } from './itinerary.js'
import { INTERESTS, pick } from './pick.js'
import { antarcticListings, isAntarctic, mealsOnBoard } from './antarctica.js'

const font = readFileSync(new URL('public/inter.woff2', import.meta.url))
const PORT = Number(process.env.PORT) || 3000
const page = readFileSync(new URL('public/trip.html', import.meta.url))
const SCRIPTS = Object.fromEntries(['bg.js', 'season.js', 'icons.js', 'transport.js', 'scenes.js', 'continents.js', 'food.js'].map((f) => [`/${f}`, readFileSync(new URL(`public/${f}`, import.meta.url))]))

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type })
  res.end(type === 'application/json' ? JSON.stringify(body) : body)
}

// Never trust what the browser sends.
function clean(t) {
  const areas = Array.isArray(t?.areas) ? [...new Set(t.areas)].filter((a) => Object.hasOwn(AREAS, a)) : []
  if (!areas.length || !Number.isInteger(t.days) || t.days < 1 || t.days > areas.length) return null
  const strings = (list) => (Array.isArray(list) ? list.filter((x) => typeof x === 'string').slice(0, 50) : [])
  return { areas, days: t.days, budget: Number(t.budget) || null, tags: strings(t.tags), skip: strings(t.skip) }
}

createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') return send(res, 200, page, 'text/html; charset=utf-8')
  // Hot reload: the page keeps this open, and reloads once the restarted server answers again.
  if (req.method === 'GET' && req.url === '/live') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' })
    return res.write('retry: 500\n\n')
  }
  if (req.method === 'GET' && Object.hasOwn(SCRIPTS, req.url)) return send(res, 200, SCRIPTS[req.url], 'text/javascript; charset=utf-8')
  if (req.method === 'GET' && req.url === '/inter.woff2') return send(res, 200, font, 'font/woff2')
  if (req.method === 'GET' && req.url === '/areas') return send(res, 200, AREAS)
  if (req.method === 'GET' && req.url.startsWith('/countries?')) {
    const continent = new URL(req.url, 'http://x').searchParams.get('continent')
    if (!CONTINENTS.includes(continent)) return send(res, 400, { error: 'Unknown continent.' })
    return popularCountries(continent).then(
      (result) => send(res, 200, result),
      (e) => (console.error(e.message), send(res, 502, { error: 'Search failed.' })),
    )
  }
  if (req.method === 'GET' && req.url.startsWith('/highlights?')) {
    const country = new URL(req.url, 'http://x').searchParams.get('country') ?? ''
    if (!/^[\p{L} .'-]{2,60}$/u.test(country)) return send(res, 400, { error: 'Unknown country.' })
    return highlights(country).then(
      (result) => send(res, 200, result),
      (e) => (console.error(e.message), send(res, 502, { error: 'Search failed.' })),
    )
  }
  if (req.method === 'GET' && req.url.startsWith('/pick?')) {
    const params = new URL(req.url, 'http://x').searchParams
    const country = params.get('country') ?? ''
    const interest = params.get('interest')
    if (!/^[\p{L} .'-]{2,60}$/u.test(country) || !INTERESTS.includes(interest)) return send(res, 400, { error: 'Invalid choice.' })
    return highlights(country)
      .then((found) => pick(found, interest))
      .then(
        (picks) => send(res, 200, { picks }),
        (e) => (console.error(e.message), send(res, 502, { error: 'The AI is not available.' })),
      )
  }
  if (req.method === 'GET' && req.url.startsWith('/itinerary?')) {
    const params = new URL(req.url, 'http://x').searchParams
    const pages = [...new Set(params.getAll('place'))]
    const days = Number(params.get('days'))
    const valid = pages.length >= 1 && pages.length <= 5 && Number.isInteger(days) && days >= pages.length && days <= 10
    if (!valid || !pages.every((p) => /^[\p{L}\p{N} .,'()\/-]{2,80}$/u.test(p))) return send(res, 400, { error: 'Invalid choice.' })
    try {
      const stops = []
      // One after the other: the guide refuses many requests at once.
      for (const page of pages) stops.push({ name: page, page, listings: isAntarctic(page) ? antarcticListings() : await listings(page), arrive: await getIn(page).catch(() => []) })
      // Photos are a bonus: the plan still works without them.
      for (const s of stops) await addPhotos(s.listings).catch(() => {})
      const plan = mealsOnBoard(schedule(stops, days))
      // Up to 10 of each, so the traveller can swap and choose.
      const some = (s, kind) => suggest(s.listings, kind, new Set(), 10)
      const extras = stops.map((s) => ({ place: s.name, arrive: s.arrive, hotels: some(s, 'sleep'), restaurants: some(s, 'eat'), sights: [...some(s, 'see'), ...some(s, 'do')] }))
      return send(res, 200, { days: plan, extras })
    } catch (e) {
      console.error(e.message)
      return send(res, 502, { error: 'Search failed.' })
    }
  }
  if (req.method !== 'POST' || req.url !== '/plan') return send(res, 404, { error: 'Not found.' })
  let trip
  try {
    let raw = ''
    for await (const chunk of req) {
      raw += chunk
      if (raw.length > 10_000) return send(res, 413, { error: 'Too long.' })
    }
    trip = clean(JSON.parse(raw))
  } catch {}
  if (!trip) return send(res, 400, { error: 'Invalid choice.' })
  const result = plan(trip)
  send(res, 200, { answer: summary(result), plan: result })
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}  (AI Trip Buddy)`))
