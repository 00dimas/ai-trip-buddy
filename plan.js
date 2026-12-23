// The schedule and the budget are worked out by code, not by the AI, so the numbers always add up.
import { AREAS, FOODS, PLACES } from './places.js'

const SLOTS = [['08:00', 'pagi'], ['12:00', 'makan', 'siang'], ['13:30', 'siang'], ['16:00', 'sore'], ['19:00', 'makan', 'malam']]
const BREAKFAST = 20000
const TRANSPORT = 100000 // per day, rented motorbike and fuel

export const rupiah = (n) => `Rp${n.toLocaleString('en-US')}`

export function plan(trip) {
  const used = new Set(trip.skip)
  const fit = (p, tags) => p.tags.filter((t) => tags.includes(t)).length
  // One area per day, the best match for the chosen interests first.
  const value = (area) => PLACES.filter((p) => p.area === area).map((p) => fit(p, trip.tags)).sort((x, y) => y - x).slice(0, 3).reduce((x, y) => x + y, 0)
  const areas = [...trip.areas].sort((x, y) => value(y) - value(x))
  const days = []
  for (const [n, area] of areas.slice(0, trip.days).entries()) {
    const tags = trip.tags
    const items = []
    for (const [time, kind, meal] of SLOTS) {
      const list = kind === 'makan' ? FOODS.filter((p) => p.when.includes(meal)) : PLACES.filter((p) => p.when.includes(kind))
      const place = list.filter((p) => p.area === area && !used.has(p.name)).sort((a, b) => fit(b, tags) - fit(a, tags))[0]
      if (!place) continue
      used.add(place.name)
      items.push({ time, kind, ...place })
    }
    days.push({ day: n + 1, area, areaName: AREAS[area], items })
  }

  const total = () => days.reduce((sum, d) => sum + BREAKFAST + TRANSPORT + d.items.reduce((s, i) => s + i.price, 0), 0)
  // Over budget: swap the most expensive visits for the cheapest unused ones in the same area and time.
  while (trip.budget && total() > trip.budget) {
    let best = null
    for (const d of days)
      d.items.forEach((item, i) => {
        if (item.kind === 'makan') return
        const cheap = PLACES.filter((p) => p.area === d.area && p.when.includes(item.kind) && !used.has(p.name) && p.price < item.price).sort((a, b) => a.price - b.price)[0]
        if (cheap && (!best || item.price - cheap.price > best.saving)) best = { d, i, cheap, saving: item.price - cheap.price }
      })
    if (!best) break
    used.add(best.cheap.name)
    const { time, kind } = best.d.items[best.i]
    best.d.items[best.i] = { time, kind, ...best.cheap }
  }
  // "Swap" is only offered when there really is another place for that area and time.
  for (const d of days)
    for (const item of d.items) {
      const [, , meal] = SLOTS.find(([time]) => time === item.time)
      const list = meal ? FOODS.filter((p) => p.when.includes(meal)) : PLACES.filter((p) => p.when.includes(item.kind))
      item.swappable = list.some((p) => p.area === d.area && !used.has(p.name))
    }
  return { days, total: total(), budget: trip.budget }
}

export function summary({ days, total, budget }) {
  const money = !budget ? '' : total <= budget ? ` ${rupiah(budget - total)} left over.` : ` ${rupiah(total - budget)} over budget, try fewer days.`
  return `Here is your ${days.length}-day Jogja plan, about ${rupiah(total)} per person.${money}\nLodging and travel to Jogja are not included.`
}
