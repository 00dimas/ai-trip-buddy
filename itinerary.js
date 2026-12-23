// Day-by-day plan for the chosen places. The listings come from each place's Wikivoyage page; code does the scheduling.
import { plain } from './highlights.js'

const cache = new Map()
const NOT_A_STOP = /school|scuola|institute|istituto|centro|cent(er|re) for|language|course|information|supermar|rental|agency/i
const SLOTS = [['Morning', 'see'], ['Lunch', 'eat'], ['Afternoon', 'see', 'do'], ['Dinner', 'eat'], ['Evening', 'do', 'see']]

// A small copy of a Wikimedia Commons file.
const fileUrl = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/^(File|Image):/i, ''))}?width=120`

// Photos the listing itself did not name: the lead photo of its Wikipedia article, up to 50 in one request.
export async function addPhotos(list) {
  // Only sights are looked up by name: a restaurant called "Apollo" would get the wrong picture.
  const missing = list.filter((x) => !x.thumb && (x.article || x.kind === 'see')).slice(0, 50)
  if (!missing.length) return
  const titles = missing.map((x) => (x.article ?? x.name).replaceAll('|', ' ')).join('|')
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&pilimit=max&piprop=thumbnail|name&pithumbsize=120&redirects=1&format=json&titles=${encodeURIComponent(titles)}`
  const res = await fetch(url, { headers: { 'User-Agent': 'ai-trip-buddy/0.1' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) return
  const { query } = await res.json()
  const renamed = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]))
  const pages = new Map(Object.values(query.pages).map((p) => [p.title, p]))
  for (const item of missing) {
    let title = item.article ?? item.name
    while (renamed.has(title) && !pages.has(title)) title = renamed.get(title)
    const page = pages.get(title)
    if (page?.thumbnail && /\.jpe?g$/i.test(page.pageimage)) item.thumb = page.thumbnail.source
  }
}

// Splits "{{see|name=x|price=y}}" into fields, keeping nested [[links|x]] and {{templates|x}} whole.
export function parseListings(wikitext) {
  const text = wikitext.replace(/<!--[\s\S]*?-->/g, '')
  const out = []
  for (const start of text.matchAll(/\{\{\s*(see|do|eat|sleep|listing)\s*(?=\|)/gi)) {
    let depth = 0
    let field = ''
    const fields = []
    for (let i = start.index; i < text.length; i++) {
      const pair = text.slice(i, i + 2)
      if (pair === '{{' || pair === '[[') depth++
      if (pair === '}}' || pair === ']]') depth--
      if (pair === '{{' || pair === '[[' || pair === '}}' || pair === ']]') {
        if (depth === 0) break
        if (i > start.index) field += pair
        i++
      } else if (text[i] === '|' && depth === 1) {
        fields.push(field)
        field = ''
      } else field += text[i]
    }
    fields.push(field)
    const data = Object.fromEntries(fields.slice(1).map((f) => [f.slice(0, f.indexOf('=')).trim(), f.slice(f.indexOf('=') + 1).trim()]))
    const kind = start[1].toLowerCase() === 'listing' ? data.type?.toLowerCase() : start[1].toLowerCase()
    const name = plain(data.name ?? '')
    if (name && ['see', 'do', 'eat', 'sleep'].includes(kind) && (kind === 'sleep' || !NOT_A_STOP.test(name)))
      out.push({ kind, name, ...(data.image && { thumb: fileUrl(data.image) }), ...(data.wikipedia && { article: plain(data.wikipedia) }), url: /^https?:\/\/\S+$/.test(data.url ?? '') ? data.url : '', hours: plain(data.hours ?? ''), price: plain(data.price ?? ''), lat: Number(data.lat) || null, long: Number(data.long) || null })
  }
  return out
}

const districts = (title, text) =>
  [...new Set([...text.matchAll(/\[\[([^\]|#]+\/[^\]|#]+)/g)].map((m) => m[1]).filter((x) => x.startsWith(`${title}/`)))]

// The "Get in" notes: the first two sentences about planes, trains and buses.
export function parseGetIn(wikitext) {
  const start = wikitext.match(/^==\s*Get in\s*==/m)
  if (!start) return []
  const section = wikitext.slice(start.index + start[0].length).split(/^==(?!=)/m)[0]
  return [['plane', 'plane|air'], ['train', 'train|rail'], ['bus', 'bus|coach']].flatMap(([mode, words]) => {
    const part = section.split(/^===(?!=)/m).find((p) => new RegExp(`^\\s*By\\s+(${words})`, 'i').test(p))
    const body = (part ?? '').split('\n').slice(1).filter((l) => !/^\s*(\[\[(File|Image):|\{\{|\||=)/i.test(l)).map((l) => plain(l).replace(/\{\{[^}]*\}*|\}\}/g, '').replace(/^[\s*:;#]+/, '')).join(' ')
    const note = body.replace(/\s\*\s/g, ' ').replace(/\s+/g, ' ').trim().match(/^(.*?[.!?](\s|$)){1,2}/)?.[0].trim() ?? ''
    return note ? [{ mode, note: note.slice(0, 260) }] : []
  })
}

const pages = new Map()
export const getIn = async (title) => parseGetIn(pages.get(title) ?? (await read(title)))

async function read(title) {
  const url = `https://en.wikivoyage.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&format=json&redirects=1`
  const res = await fetch(url, { headers: { 'User-Agent': 'ai-trip-buddy/0.1' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`Wikivoyage ${res.status}`)
  return (await res.json()).parse?.wikitext['*'] ?? ''
}

export async function listings(title) {
  if (!cache.has(title)) {
    const text = await read(title)
    pages.set(title, text)
    let found = parseListings(text)
    // Big cities keep their sights on district pages: read a few of those too.
    if (found.filter((x) => x.kind === 'see' || x.kind === 'do').length < 6 || found.filter((x) => x.kind === 'eat').length < 6)
      for (const page of districts(title, text).slice(0, 3)) found = found.concat(parseListings(await read(page).catch(() => '')))
    cache.set(title, [...new Map(found.map((x) => [x.name, x])).values()])
  }
  return cache.get(title)
}

// A few hotels or restaurants, those with a price first; ones already in the schedule are skipped.
export const suggest = (list, kind, used = new Set(), limit = 3) =>
  list
    .filter((x) => x.kind === kind && !used.has(x.name) && !/closed/i.test(x.hours))
    .sort((a, b) => !!b.price - !!a.price)
    .slice(0, limit)
    .map(({ kind, name, hours, price, url, thumb }) => ({ kind, name, hours, price, url, ...(thumb && { thumb }) }))

// Days are shared out evenly, in the order the places were picked.
export const share = (places, days) => places.map((_, i) => Math.floor(days / places.length) + (i < days % places.length ? 1 : 0))

const distance = (a, b) => (a.lat && b.lat ? Math.hypot(a.lat - b.lat, a.long - b.long) : 99)

export function schedule(stops, days) {
  const nights = share(stops, days)
  const out = []
  stops.forEach((stop, n) => {
    const left = [...stop.listings]
    for (let d = 0; d < nights[n]; d++) {
      let previous = null
      const items = SLOTS.map(([time, ...kinds]) => {
        for (const kind of kinds) {
          const options = left.filter((x) => x.kind === kind)
          if (!options.length) continue
          // Nearest to the previous stop; without coordinates, the guide's own order.
          const next = previous ? options.reduce((a, b) => (distance(previous, b) < distance(previous, a) ? b : a)) : options[0]
          left.splice(left.indexOf(next), 1)
          if (next.lat) previous = next
          return { time, kind: next.kind, name: next.name, hours: next.hours, price: next.price, ...(next.thumb && { thumb: next.thumb }) }
        }
        return { time, kind: 'free', name: 'Free time', hours: '', price: '' }
      })
      out.push({ day: out.length + 1, place: stop.name, source: `https://en.wikivoyage.org/wiki/${encodeURIComponent(stop.page.replaceAll(' ', '_'))}`, items })
    }
  })
  return out
}
