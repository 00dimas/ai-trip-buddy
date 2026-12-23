// A landmark photo for each continent and country card. A drawn scene stands in until it arrives, or when offline.
import { sceneSvg } from './scenes.js'

export const CARDS = {
  Asia: ['Mount Fuji', 1], Europe: ['Eiffel Tower', 3], Africa: ['Giza pyramid complex', 2], 'North America': ['Grand Canyon', 6],
  'South America': ['Machu Picchu', 6], Oceania: ['Sydney Opera House', 0], Antarctica: ['Emperor penguin', 5],
}

// Picked by hand: the lead picture of a country's own article is usually a flag or a map.
export const LANDMARKS = {
  China: 'Great Wall of China', 'Hong Kong': 'Victoria Peak', Japan: 'Fushimi Inari-taisha', Thailand: 'Wat Arun', Macau: "Ruins of Saint Paul's",
  'Saudi Arabia': 'AlUla', Malaysia: 'Batu Caves', UAE: 'Burj Khalifa', Vietnam: 'Hạ Long Bay', 'South Korea': 'Gyeongbokgung', Indonesia: 'Borobudur',
  France: 'Mont-Saint-Michel', Spain: 'Sagrada Família', Turkey: 'Cappadocia', Italy: 'Colosseum', 'United Kingdom': 'Tower Bridge', Greece: 'Parthenon',
  Germany: 'Neuschwanstein Castle', Austria: 'Hallstatt', Portugal: 'Belém Tower', Netherlands: 'Kinderdijk',
  'United States': 'Grand Canyon', Mexico: 'Chichen Itza', Canada: 'Moraine Lake', Brazil: 'Christ the Redeemer (statue)', 'Dominican Republic': 'Punta Cana',
  Colombia: 'Tayrona National Natural Park', 'Puerto Rico': 'Castillo San Felipe del Morro', Chile: 'Torres del Paine National Park', Argentina: 'Iguazu Falls', Peru: 'Machu Picchu',
  Morocco: 'Chefchaouen', Egypt: 'Giza pyramid complex', Tunisia: 'Sidi Bou Said', 'South Africa': 'Table Mountain', Algeria: 'Timgad', Zambia: 'Victoria Falls',
  Australia: 'Uluru', 'New Zealand': 'Milford Sound', Fiji: 'Mamanuca Islands', 'French Polynesia': 'Bora Bora', 'New Caledonia': 'Isle of Pines (New Caledonia)',
  Vanuatu: 'Mount Yasur', Samoa: 'To Sua Ocean Trench', Antarctica: 'Antarctic Peninsula',
  Tanzania: 'Mount Kilimanjaro', Zimbabwe: 'Great Zimbabwe', Mauritius: 'Le Morne Brabant', Uganda: 'Bwindi Impenetrable National Park',
}

const shade = (url) => `linear-gradient(rgb(8 11 19 / .3), rgb(8 11 19 / .6)), url("${url}")`
const known = new Map() // article title -> photo address

// One request for every title not seen yet (the API takes up to 50).
async function load(titles) {
  const missing = titles.filter((t) => !known.has(t))
  if (!missing.length) return
  const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pilimit=max&pithumbsize=500&titles=${encodeURIComponent(missing.join('|'))}`)
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`)
  const { query } = await res.json()
  const renamed = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]))
  const pages = new Map(Object.values(query.pages).map((p) => [p.title, p.thumbnail?.source]))
  for (const title of missing) {
    let at = title
    while (renamed.has(at) && !pages.has(at)) at = renamed.get(at)
    if (pages.get(at)) known.set(title, pages.get(at))
  }
}

// cards: [button, article title, number of the drawn scene]
function paint(cards) {
  for (const [node, title, scene] of cards) {
    node.classList.add('photo')
    node.style.backgroundImage = shade(known.get(title) ?? `data:image/svg+xml,${encodeURIComponent(sceneSvg(scene))}`)
  }
  load(cards.map(([, title]) => title)).then(
    () => cards.forEach(([node, title]) => known.has(title) && (node.style.backgroundImage = shade(known.get(title)))),
    () => {}, // offline: the drawings stay
  )
}

export const paintCards = (buttons) => paint(buttons.map((node, n) => [node, ...Object.values(CARDS)[n]]))
export const paintCountries = (buttons, names, continent) => paint(buttons.map((node, n) => [node, LANDMARKS[names[n]] ?? names[n], CARDS[continent]?.[1] ?? 0]))

let queue = []
export function photoOf(title) {
  return new Promise((resolve) => {
    if (!queue.length) setTimeout(() => {
      const batch = queue
      queue = []
      load([...new Set(batch.map(([t]) => t))]).catch(() => {}).then(() => batch.forEach(([t, done]) => done(known.get(t))))
    })
    queue.push([title, resolve])
  })
}
