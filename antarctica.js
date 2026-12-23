// Antarctica: the travel guide has no listings there, so the usual days of an expedition cruise are written by hand.
export const PLACES = [
  ['Antarctic Peninsula', 'The most visited part: ice mountains, penguins and whales.'],
  ['South Shetland Islands', 'Islands off the peninsula, a usual first landing.'],
  ['Deception Island', 'A flooded volcano crater that ships can sail into.'],
  ['Ross Sea', 'Remote coast with the huts of the early explorers.'],
  ['South Pole', 'The bottom of the world, reached by special flights.'],
].map(([name, note]) => ({ name, page: name, note }))

const ACTIVITIES = [
  'Zodiac boat ride among icebergs', 'Visit a penguin colony', 'Whale watching from the deck', 'Walk on the ice with a guide', 'Sea kayaking',
  'Talk on polar wildlife', 'Seal spotting on the ice', 'Talk on polar history', 'Photo walk on shore', 'Visit a research station',
  'Glacier viewpoint hike', 'Seabird watching', 'Sail through an ice channel', 'Snowshoe walk', 'Evening light on deck',
]

export const isAntarctic = (place) => PLACES.some((p) => p.name === place)

export const antarcticListings = () => [
  // Mornings look for sights, evenings for activities: give both.
  ...ACTIVITIES.map((name, n) => ({ kind: n % 3 === 2 ? 'do' : 'see', name, hours: 'Depends on weather and ice', price: 'Ask your cruise line' })),
  { kind: 'sleep', name: 'Cabin on the expedition ship', price: 'Part of the cruise fare' },
]

export function mealsOnBoard(days) {
  for (const day of days) {
    if (!isAntarctic(day.place)) continue
    day.items = day.items.map((i) => (i.name === 'Free time' && (i.time === 'Lunch' || i.time === 'Dinner') ? { ...i, kind: 'eat', name: `${i.time} on board`, price: 'Part of the cruise fare' } : i))
  }
  return days
}
