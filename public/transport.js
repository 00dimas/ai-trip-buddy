// How to move between two points. Times are rough, from straight-line distance; fares are checked on the linked site.
export const ORIGINS = {
  Jakarta: { lat: -6.13, long: 106.65 },
  Surabaya: { lat: -7.38, long: 112.79 },
  Denpasar: { lat: -8.75, long: 115.17 },
  Medan: { lat: 3.64, long: 98.88 },
  Singapore: { lat: 1.36, long: 103.99 },
  'Kuala Lumpur': { lat: 2.75, long: 101.71 },
}

// The starting city is guessed from the device's time zone (no location or IP is read).
const ZONES = { 'Asia/Jakarta': 'Jakarta', 'Asia/Pontianak': 'Jakarta', 'Asia/Jayapura': 'Jakarta', 'Asia/Makassar': 'Denpasar', 'Asia/Singapore': 'Singapore', 'Asia/Kuala_Lumpur': 'Kuala Lumpur', 'Asia/Kuching': 'Kuala Lumpur' }
export const homeCity = (zone = Intl.DateTimeFormat().resolvedOptions().timeZone) => ZONES[zone] ?? ''

// The city named in the time zone: "Europe/London" -> "London".
export const zoneCity = (zone) => (zone?.includes('/') && !zone.startsWith('Etc/') ? zone.split('/').at(-1).replaceAll('_', ' ') : '')

// The laptop's own city and country, from the time zone. Only that city name is sent, to Open-Meteo's place search.
export async function findHome(zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const name = zoneCity(zone)
  if (!name) return null
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=${encodeURIComponent(name)}`)
  if (!res.ok) throw new Error(`geocoding ${res.status}`)
  const found = (await res.json()).results?.[0]
  return found?.country ? { name: found.name, country: found.country, lat: found.latitude, long: found.longitude } : null
}

export const flightTime = (km) => `about ${Math.max(1, Math.round(km / 800 + 0.5))} h`

export function leg(from, to, km) {
  const fly = km === null || km > 300
  const q = encodeURIComponent
  return {
    mode: fly ? 'plane' : 'train',
    text: `${from} → ${to}: ${fly ? 'flight' : 'train or bus'}${km === null ? '' : `, ${km.toLocaleString('en-US')} km in a straight line`}${fly && km !== null ? `, ${flightTime(km)} direct` : ''}`,
    url: fly ? `https://www.google.com/travel/flights?q=${q(`Flights from ${from} to ${to}`)}` : `https://www.rome2rio.com/map/${q(from)}/${q(to)}`,
  }
}
