// Background photo of the chosen destination: found on Wikivoyage, kept in the browser's localStorage.
const API = 'https://en.wikivoyage.org/w/api.php?format=json&origin=*&redirects=1&action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=1280&titles='
let wanted = 0

const stored = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is full (about 5 MB): drop the older photos and try once more.
    Object.keys(localStorage).filter((k) => k.startsWith('bg:')).forEach((k) => localStorage.removeItem(k))
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }
}

async function photo(title) {
  const saved = stored(`bg:${title}`)
  if (saved) return saved
  const res = await fetch(API + encodeURIComponent(title))
  if (!res.ok) throw new Error(`Wikivoyage ${res.status}`)
  const page = Object.values((await res.json()).query.pages)[0]
  // Only real photos: maps and flags are usually svg or png files.
  if (!page.thumbnail || !/\.jpe?g$/i.test(page.pageimage)) return null
  const blob = await (await fetch(page.thumbnail.source)).blob()
  const data = await new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  })
  const found = { title, data, credit: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(page.pageimage)}` }
  store(`bg:${title}`, found)
  return found
}

function paint({ data }) {
  document.documentElement.style.setProperty('--photo', `url("${data}")`)
}

// Random order, with the photo shown last time moved to the back, so each visit looks different.
export function shuffle(titles, last, random = Math.random) {
  const list = [...new Set(titles)]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return [...list.filter((t) => t !== last), ...list.filter((t) => t === last)]
}

// Tries each title in turn until one has a photo. A newer choice wins over a slower, older one.
export async function setBackground(titles) {
  const mine = ++wanted
  for (const title of shuffle(titles, stored('bg-last')).slice(0, 4)) {
    try {
      const found = await photo(title)
      if (mine !== wanted) return
      if (found) {
        store('bg-last', title)
        return paint(found)
      }
    } catch {
      return // search refused or offline: keep the current background
    }
  }
}

// Back to the plain page.
export function clearBackground() {
  wanted++
  document.documentElement.style.removeProperty('--photo')
}
