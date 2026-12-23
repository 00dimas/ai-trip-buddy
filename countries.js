// Popular countries per continent, read from the internet: Wikipedia's "World Tourism rankings" (most foreign visitors).
const PAGE = 'https://en.wikipedia.org/wiki/World_Tourism_rankings'
const API = 'https://en.wikipedia.org/w/api.php?action=parse&page=World_Tourism_rankings&prop=wikitext&format=json&redirects=1'
export const CONTINENTS = ['Asia', 'Europe', 'Africa', 'North America', 'South America', 'Oceania', 'Antarctica']

// Wikipedia ranks North and South America together: these are the southern ones.
const SOUTH = new Set(['Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Guyana', 'Paraguay', 'Peru', 'Suriname', 'Uruguay', 'Venezuela'])
// No ranking table for these two on that page, so they are picked by hand.
const BY_HAND = { Oceania: ['Australia', 'New Zealand', 'Fiji', 'French Polynesia', 'New Caledonia', 'Vanuatu', 'Samoa'], Antarctica: ['Antarctica'] }

// Wikipedia's spelling, except where the travel guide uses another page name.
const country = (name) => ({ name, page: name === 'UAE' ? 'United Arab Emirates' : name })

export function parseRanking(wikitext, region) {
  const section = wikitext.split(/^===(?!=)/m).find((s) => s.trim().startsWith(region)) ?? ''
  const table = section.split(/^==(?!=)/m)[0]
  return [...new Map([...table.matchAll(/\{\{flag\+link\|Tourism in(?: the)?\|([^}|]+)/gi)].map((m) => country(m[1].trim())).map((c) => [c.page, c])).values()]
}

export function ofContinent(wikitext, continent) {
  if (!continent.endsWith('America')) return parseRanking(wikitext, continent)
  return parseRanking(wikitext, 'Americas').filter((c) => SOUTH.has(c.page) === (continent === 'South America'))
}

let page // kept after the first success, so Wikipedia is not asked again for every visitor
export async function popularCountries(continent) {
  if (BY_HAND[continent]) return { countries: BY_HAND[continent].map(country), source: PAGE }
  if (!page) {
    const res = await fetch(API, { headers: { 'User-Agent': 'ai-trip-buddy/0.1' }, signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error(`Wikipedia ${res.status}`)
    page = (await res.json()).parse.wikitext['*']
  }
  const countries = ofContinent(page, continent)
  if (!countries.length) throw new Error(`no countries found for ${continent}`)
  return { countries, source: PAGE }
}
