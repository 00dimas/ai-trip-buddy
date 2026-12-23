import { PLACES } from './antarctica.js'
// What is worth visiting in a country, read from the internet: the Wikivoyage travel guide.
const cache = new Map()

// Wiki markup to plain text.
export const plain = (text) => {
  let out = text.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '')
  while (/\{\{[^{}]*\}\}/.test(out)) out = out.replace(/\{\{[^{}]*\}\}/g, '')
  return out
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\[https?:\S+ ?([^\]]*)\]/g, '$1')
    .replace(/'{2,}/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\(\s*[,;:]?\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parsePlaces(wikitext, heading) {
  const start = wikitext.match(new RegExp(`^==\\s*${heading}\\s*==`, 'm'))
  if (!start) return []
  const section = wikitext.slice(start.index + start[0].length).split(/^==(?!=)/m)[0]
  return section.split('\n').flatMap((line) => {
    const marker = line.match(/^\s*[*#].*?\{\{\s*(?:marker|listing|see|do)\b[^{}]*?\|\s*name\s*=\s*(\[\[[^\]]*\]\]|[^|}]*)[^{}]*\}\}(.*)$/i)
    // Some pages use a plain link instead of a marker.
    const link = marker ?? line.match(/^\s*[*#]\s*'*(\[\[[^\]]*\]\])'*(.*)$/)
    if (!link) return []
    const name = plain(link[1])
    const note = plain(link[2]).replace(/^\s*\([^)]*:[^)]*\)/, '').replace(/^[\s—–:,-]+/, '')
    const page = link[1].match(/^\[\[([^\]|#]+)/)?.[1].trim()
    const at = ['lat', 'long'].map((key) => line.match(new RegExp(`\\|\\s*${key}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)`))?.[1])
    const position = at[0] && at[1] ? { lat: Number(at[0]), long: Number(at[1]) } : {}
    return name ? [{ name, note, ...(page && page !== name && { page }), ...position }] : []
  })
}

// Thumbnail photo, plus coordinates when the list had none: from each place's own page, all in one request.
async function addDetails(places) {
  if (!places.length) return
  const titles = places.map((p) => p.page ?? p.name).join('|')
  const url = `https://en.wikivoyage.org/w/api.php?action=query&prop=coordinates|pageimages&colimit=max&pilimit=max&piprop=thumbnail|name&pithumbsize=160&redirects=1&format=json&titles=${encodeURIComponent(titles)}`
  const res = await fetch(url, { headers: { 'User-Agent': 'ai-trip-buddy/0.1' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) return
  const { query } = await res.json()
  const renamed = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]))
  const pages = new Map(Object.values(query.pages).map((p) => [p.title, p]))
  for (const place of places) {
    let title = place.page ?? place.name
    while (renamed.has(title) && !pages.has(title)) title = renamed.get(title)
    const page = pages.get(title)
    const at = page?.coordinates?.[0]
    if (at && place.lat === undefined) Object.assign(place, { lat: at.lat, long: at.lon })
    // Only real photos: maps and flags are usually svg or png files.
    if (page?.thumbnail && /\.jpe?g$/i.test(page.pageimage)) place.thumb = page.thumbnail.source
  }
}

export async function highlights(country) {
  if (country === 'Antarctica' && !cache.has(country)) {
    const places = PLACES.map((p) => ({ ...p }))
    await addDetails(places).catch(() => {})
    cache.set(country, { cities: [], places, source: 'https://en.wikivoyage.org/wiki/Antarctica' })
  }
  if (!cache.has(country)) {
    const url = `https://en.wikivoyage.org/w/api.php?action=parse&page=${encodeURIComponent(country)}&prop=wikitext&format=json&redirects=1`
    const res = await fetch(url, { headers: { 'User-Agent': 'ai-trip-buddy/0.1' }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`Wikivoyage ${res.status}`)
    const text = (await res.json()).parse?.wikitext['*'] ?? ''
    const found = { cities: parsePlaces(text, 'Cities'), places: parsePlaces(text, 'Other destinations') }
    if (!found.cities.length && !found.places.length) throw new Error(`nothing found for ${country}`)
    await addDetails([...found.cities, ...found.places]).catch(() => {})
    cache.set(country, { ...found, source: `https://en.wikivoyage.org/wiki/${encodeURIComponent(country.replaceAll(' ', '_'))}` })
  }
  return cache.get(country)
}
