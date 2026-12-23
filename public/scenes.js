// Ten small travel illustrations, drawn here: shown at random until a country photo takes over.
// The chat sits in the middle, so the interesting parts are on the left and right.
const rect = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`
const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`
const cloud = (x, y) => `<g fill="#fff" opacity=".9">${dot(x, y, 38, '#fff')}${dot(x + 45, y - 18, 50, '#fff')}${dot(x + 95, y, 36, '#fff')}${rect(x, y - 4, 95, 40, '#fff', 20)}</g>`
const palm = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${line('M0 0Q18 -120 8 -230', '#8a5a36', 22)}${['q-90 -50 -150 30', 'q-70 -110 -140 -60', 'q10 -110 -50 -130', 'q60 -110 140 -70', 'q90 -50 140 40'].map((d) => line(`M8 -230${d}`, '#2e8b57', 22)).join('')}</g>`
const plane = (x, y, s, fill) =>
  `<g transform="translate(${x} ${y}) rotate(-12) scale(${s})">${shape('M-110 0Q-110 -18 -80 -18H20L-30 -100H0L75 -18H105Q135 -10 135 0Q135 10 105 18H75L0 100H-30L20 18H-80Q-110 18 -110 0Z', fill)}${shape('M-100 -10L-135 -55H-112L-70 -15Z', fill)}</g>`
const balloon = (x, y, a, b) =>
  `${shape(`M${x} ${y - 110}c70 0 100 55 100 100c0 55-55 95-80 130h-40c-25-35-80-75-80-130c0-45 30-100 100-100z`, a)}${shape(`M${x} ${y - 110}c30 0 45 55 45 100c0 55-22 95-30 130h-30c-8-35-30-75-30-130c0-45 15-100 45-100z`, b)}${rect(x - 22, y + 140, 44, 34, '#7a4b2a', 6)}${line(`M${x - 18} ${y + 120}v22M${x + 18} ${y + 120}v22`, '#555', 3)}`
const sea = (y, a, b) => `${rect(0, y, 1600, 900 - y, a)}${line(`M60 ${y + 60}h120M300 ${y + 140}h90M1250 ${y + 80}h140M1100 ${y + 190}h100`, b, 8)}`

const SCENES = [
  // Tropical beach
  ['#8fd3f4', '#dff4fb', dot(1360, 170, 80, '#ffd45c') + cloud(170, 160) + sea(560, '#2aa7c9', '#bfeaf5') + shape('M0 720Q380 640 700 900H0Z', '#f4d79a') + shape('M1600 700Q1250 660 1000 900H1600Z', '#f4d79a') + palm(190, 790, 1.4) + palm(1430, 780, 1.1)],
  // Snowy volcano and blossoms
  ['#b9d8f7', '#fde7ee', dot(250, 180, 70, '#ff8f70') + shape('M900 720L1290 250L1600 620V720Z', '#5c6f9e') + shape('M1210 346L1290 250L1372 348L1335 332L1300 362L1262 330Z', '#fff') + rect(0, 700, 1600, 200, '#7fb069') + [[80, 560], [200, 600], [330, 640], [1480, 640]].map(([x, y]) => rect(x - 8, y, 16, 120, '#7a4b2a') + dot(x, y, 70, '#f7a8c0') + dot(x + 40, y + 20, 45, '#f9bfd1')).join('')],
  // Desert and pyramids
  ['#ffd9a0', '#fff2d8', dot(1330, 190, 90, '#ff9f45') + shape('M40 680L290 350L540 680Z', '#d69a4c') + shape('M290 350L540 680H360Z', '#b57b34') + shape('M1120 680L1300 450L1480 680Z', '#d69a4c') + shape('M0 660Q400 610 800 680T1600 650V900H0Z', '#efc57a') + shape('M0 780Q500 720 900 800T1600 770V900H0Z', '#e3b063') + palm(1520, 760, 0.8)],
  // Paris evening
  ['#4b4f8c', '#f3a683', dot(1400, 170, 55, '#ffe9b0') + shape('M270 150L290 150L305 400Q330 560 440 760H370Q340 640 280 640Q220 640 190 760H120Q230 560 255 400Z', '#2b2b45') + rect(215, 470, 130, 18, '#2b2b45') + rect(240, 330, 80, 14, '#2b2b45') + [1100, 1200, 1300, 1400, 1500].map((x, i) => rect(x, 620 - (i % 2) * 70, 90, 300, '#35355a') + rect(x + 20, 660, 18, 24, '#ffd97a') + rect(x + 55, 710, 18, 24, '#ffd97a')).join('') + rect(0, 750, 1600, 150, '#26263f')],
  // Hot air balloons over valleys
  ['#a6dcef', '#fff1d6', balloon(250, 250, '#e4574c', '#ffd166') + balloon(1380, 190, '#3d7edb', '#f7f7f7') + balloon(1170, 420, '#8e5bd1', '#ff9f68') + shape('M0 700Q200 560 420 700T900 690T1600 640V900H0Z', '#d9a066') + shape('M0 780Q350 690 700 800T1600 760V900H0Z', '#b9804d')],
  // Airplane above the clouds
  ['#2f80ed', '#bfe3ff', plane(300, 260, 1.5, '#fff') + line('M20 345L165 305', '#e8f4ff', 10) + plane(1370, 160, 0.8, '#fff') + cloud(80, 640) + cloud(330, 760) + cloud(1180, 650) + cloud(1420, 760) + cloud(700, 830) + dot(1420, 420, 60, '#ffe27a')],
  // Mountain lake
  ['#c9e9f6', '#f4fbff', cloud(1150, 150) + shape('M0 600L260 220L520 600Z', '#4f6d8f') + shape('M188 325L260 220L335 330L295 310L260 345L225 308Z', '#fff') + shape('M1080 600L1350 260L1600 560V600Z', '#5f7fa3') + rect(0, 590, 1600, 310, '#3e9fbd') + [40, 120, 200, 1420, 1500].map((x) => shape(`M${x} 640L${x + 40} 520L${x + 80} 640Z`, '#24604a') + rect(x + 34, 640, 12, 30, '#6b442a')).join('') + shape('M1180 760h200l-35 45h-130z', '#b5523b') + line('M1280 760v-90', '#6b442a', 8) + shape('M1284 672l70 70h-70z', '#fff')],
  // Temples at sunrise
  ['#ffb38a', '#ffe8c2', dot(800, 560, 190, '#ff8a5c') + [[260, 1.2], [1360, 1]].map(([x, s]) => `<g transform="translate(${x} 720) scale(${s})">${rect(-170, -60, 340, 60, '#6d4c5b')}${rect(-120, -130, 240, 70, '#6d4c5b')}${rect(-75, -200, 150, 70, '#6d4c5b')}${shape('M-55 -200Q0 -360 55 -200Z', '#6d4c5b')}${dot(0, -310, 14, '#6d4c5b')}</g>`).join('') + rect(0, 710, 1600, 190, '#8a5f4d') + palm(560, 760, 0.7) + palm(1100, 760, 0.6)],
  // Night city with a bridge
  ['#141b3c', '#3a4a8a', dot(230, 160, 55, '#f5f1d0') + [80, 180, 420, 620, 900, 1150].map((x, i) => dot(x, 80 + (i % 3) * 60, 4, '#fff')).join('') + [[40, 420], [150, 320], [270, 470], [1190, 360], [1310, 260], [1440, 430]].map(([x, y]) => rect(x, y, 90, 720 - y, '#232c55') + [0, 1, 2, 3].map((r) => rect(x + 18, y + 30 + r * 60, 16, 24, '#ffd97a') + rect(x + 56, y + 50 + r * 60, 16, 24, '#ffd97a')).join('')).join('') + line('M0 640Q400 780 800 640T1600 640', '#e4574c', 14) + rect(0, 720, 1600, 180, '#0d1330') + line('M80 790h150M1280 800h180M620 850h120', '#5b6bb5', 8)],
  // Road trip with a camper van
  ['#9ed8f0', '#fdf6e3', cloud(230, 170) + dot(1380, 180, 75, '#ffd45c') + shape('M0 620Q250 470 560 620T1100 600T1600 560V900H0Z', '#8cc084') + shape('M0 700Q400 620 800 720T1600 690V900H0Z', '#5fa463') + rect(0, 780, 1600, 90, '#59606b') + line('M20 825h90M220 825h90M420 825h90M1100 825h90M1300 825h90M1500 825h90', '#fff', 8) + rect(150, 650, 300, 130, '#f26b5b', 40) + rect(175, 672, 70, 52, '#dff4fb', 10) + rect(265, 672, 70, 52, '#dff4fb', 10) + rect(355, 672, 70, 52, '#dff4fb', 10) + rect(190, 625, 180, 22, '#7a4b2a', 8) + dot(220, 785, 34, '#222') + dot(385, 785, 34, '#222') + palm(1450, 780, 1)],
]

export const COUNT = SCENES.length

export function sceneSvg(n) {
  const [top, bottom, art] = SCENES[n]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>${rect(0, 0, 1600, 900, 'url(#s)')}${art}</svg>`
}

let last = -1

// A different scene from the one shown before, also after a reload.
export function paintScene() {
  try {
    if (last < 0) last = Number(localStorage.getItem('scene') ?? -1)
  } catch {}
  let n = Math.floor(Math.random() * (COUNT - (last >= 0 ? 1 : 0)))
  if (last >= 0 && n >= last) n++
  last = n
  try {
    localStorage.setItem('scene', n)
  } catch {}
  document.documentElement.style.setProperty('--photo', `url("data:image/svg+xml,${encodeURIComponent(sceneSvg(n))}")`)
}
