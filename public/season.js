// Season and typical weather of a place in a month, from real measurements (Open-Meteo, free, no key).
const CLOCK = { Morning: '09:00', Lunch: '12:00', Afternoon: '14:00', Dinner: '18:30', Evening: '20:30' }
export const clock = (slot) => CLOCK[slot] ?? ''

export function describe(lat, month, high, low, rainDays) {
  const north = ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter']
  // The tropics have no four seasons: rain decides there.
  const season = Math.abs(lat) < 23.5 ? (rainDays >= 12 ? 'Rainy season' : 'Dry season') : north[lat >= 0 ? month : (month + 6) % 12]
  const tips = [rainDays >= 12 && 'bring an umbrella', high >= 32 && 'very hot, go out early', high <= 8 && 'cold, pack warm layers'].filter(Boolean)
  return `${season} · ${high}°/${low}°C · rain on ${rainDays} days${tips.length ? ` · ${tips.join(', ')}` : ''}`
}

const cache = new Map()

// month: 0 = January. Uses that month from the latest year that is already over.
export async function season(place, month, today = new Date()) {
  if (place?.lat === undefined) return ''
  const year = month < today.getMonth() ? today.getFullYear() : today.getFullYear() - 1
  const two = (n) => String(n).padStart(2, '0')
  const last = new Date(year, month + 1, 0).getDate()
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${place.lat}&longitude=${place.long}&start_date=${year}-${two(month + 1)}-01&end_date=${year}-${two(month + 1)}-${last}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`
  if (!cache.has(url)) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`weather ${res.status}`)
    const { daily } = await res.json()
    const average = (list) => Math.round(list.reduce((a, b) => a + b, 0) / list.length)
    cache.set(url, describe(place.lat, month, average(daily.temperature_2m_max), average(daily.temperature_2m_min), daily.precipitation_sum.filter((mm) => mm >= 1).length))
  }
  return cache.get(url)
}

// The season of every month at a place, from one request for the latest full year.
export async function year(place, today = new Date()) {
  if (place?.lat === undefined) return []
  const y = today.getFullYear() - 1
  const res = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${place.lat}&longitude=${place.long}&start_date=${y}-01-01&end_date=${y}-12-31&daily=precipitation_sum&timezone=auto`)
  if (!res.ok) throw new Error(`weather ${res.status}`)
  const { daily } = await res.json()
  return months(place.lat, daily.time, daily.precipitation_sum)
}

export const months = (lat, dates, rain) =>
  Array.from({ length: 12 }, (_, month) => {
    const rainDays = rain.filter((mm, i) => mm >= 1 && Number(dates[i].slice(5, 7)) === month + 1).length
    return describe(lat, month, 0, 0, rainDays).split(' · ')[0]
  })
