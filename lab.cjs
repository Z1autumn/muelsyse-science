// Muelsyse / Science. Stage coordinates at 1920 x 1080, 24 frames per second.
const { Path2D } = require('@napi-rs/canvas')
const TAU = Math.PI * 2,
  ink = '#343438'
const paths = new Map()
function shape(d) {
  if (typeof d !== 'string') return d
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}
function style(c) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
}
function paint(c, d, fill, stroke = ink, w = 3) {
  const p = shape(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke && w) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke(p)
  }
}
function oval(c, x, y, w, h, fill, stroke = null, weight = 3, tilt = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, tilt, 0, TAU)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = weight
    c.stroke()
  }
}
function seg(c, x1, y1, x2, y2, color, width) {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function colors(g, stops) {
  for (const [i, col] of stops) g.addColorStop(i, col)
  return g
}
function sky(c, stops, y = 1080) {
  c.fillStyle = colors(c.createLinearGradient(0, 0, 0, y), stops)
  c.fillRect(0, 0, 1920, 1080)
}
function random(seed) {
  let k = seed >>> 0
  return () => (k = (Math.imul(k, 1664525) + 1013904223) >>> 0) / 4294967296
}
// Distance is conveyed with silhouettes and colours rather than black contour lines.
function skyline(c, seed, baseline, scale, body, windows, shine) {
  const r = random(seed)
  let x = -40
  while (x < 1920) {
    const w = Math.floor(scale * (60 + r() * 117))
    const h = Math.floor(scale * (32 + r() * (48 + Math.abs(x - 920) * 0.195)))
    const y = baseline - h
    const slope = Math.round((r() - 0.5) * 11 * scale)
    c.fillStyle = body
    c.beginPath()
    c.moveTo(x, baseline + 110)
    c.lineTo(x + 3, y)
    c.lineTo(x + w, y + slope)
    c.lineTo(x + w + 1, baseline + 110)
    c.fill()
    if (r() < 0.42) {
      c.fillRect(x + w * 0.58, y - 14 * scale, w * 0.26, 29 * scale)
      if (r() < 0.5) seg(c, x + w * 0.72, y, x + w * 0.72, y - 40 * scale, body, 4 * scale)
    }
    if (windows) {
      for (let i = x + 14 * scale; i < x + w - 15 * scale; i += 23 * scale)
        for (let j = y + 17 * scale; j < baseline - 7 * scale; j += 33 * scale) {
          const p = r()
          if (p < 0.57) continue
          c.fillStyle = p > 0.91 ? shine : windows
          c.fillRect(i, j + (slope * (i - x)) / w, 10 * scale, 18 * scale)
        }
    }
    x += w - 2
  }
}
const halos = [
  [102, 714, 76, 1],
  [235, 118, 18, 1],
  [400, 355, 57, 1],
  [438, 644, 19, 0],
  [581, 791, 37, 1],
  [824, 104, 15, 0],
  [1224, 127, 23, 1],
  [1366, 272, 32, 0],
  [1533, 452, 52, 1],
  [1739, 674, 80, 1],
  [1906, 195, 25, 0],
  [1108, 677, 21, 1],
]
function city(c, n) {
  style(c)
  const t = (n - 1200) / 24
  sky(c, [
    [0, '#a4c8df'],
    [0.43, '#c8e3ed'],
    [0.68, '#d6f4ec'],
    [0.95, '#ffe8ce'],
  ])
  skyline(c, 37, 992, 1.28, '#b6d7df')
  skyline(c, 2029, 1014, 1.03, '#96bdd2', '#edf9f6', '#fff6cd')
  skyline(c, 923, 1060, 0.55, '#87aec6', '#c1dbe9', '#fffbe3')
  for (let i = 0; i < halos.length; i++) {
    const [u, v, size, warm] = halos[i]
    const x = u + 12 * Math.sin(i + t * 0.6),
      y = v + 20 * Math.cos(i * 1.43 + t * 0.46) - t * 3.3
    const a = 0.93 + 0.07 * Math.sin(i + t * 1.6),
      r = size * a * 1.69
    const glow = colors(c.createRadialGradient(x, y, 0, x, y, r), [
      [0, '#fffffe'],
      [0.29, warm ? '#fffef2fa' : '#ecfffff6'],
      [0.46, warm ? '#fffbdcd4' : '#e4ffffab'],
      [0.66, warm ? '#fff6c969' : '#c8feff61'],
      [1, warm ? '#ffecd600' : '#e2ffff00'],
    ])
    oval(c, x, y, r, r, glow)
  }
  const rand = random(8214)
  for (let i = 0; i < 47; i++) {
    const speed = 12 + rand() * 26
    const x = ((rand() * 2080 + t * 6 + 14 * Math.sin(i + 0.74 * t)) % 2080) - 80
    const y = ((rand() * 1220 + speed * t + 1220) % 1220) - 60
    const r = rand() * 4 + 1.7
    oval(c, x, y, r, r, i % 3 ? '#fffcf0b9' : '#ffffff86')
  }
  c.restore()
}
function rail(c, n) {
  style(c)
  sky(
    c,
    [
      [0, '#c0e9e9'],
      [0.54, '#d6f4ec'],
      [0.98, '#f5f7e7'],
    ],
    790,
  )
  const t = (n - 3440) / 24
  c.save()
  c.translate(-5 * t, 0)
  paint(
    c,
    'M-54 201 Q-32 180 100 178 Q119 161 188 166 Q241 111 338 157 Q404 154 441 184 L529 195 Q418 202 -54 201Z',
    '#fffff478',
    null,
  )
  paint(
    c,
    'M1225 274 Q1264 260 1390 262 Q1418 237 1477 251 Q1552 191 1640 245 Q1725 222 1769 252 L1979 270 Q1743 276 1225 274Z',
    '#fffff482',
    null,
  )
  paint(c, 'M1418 112 L1570 101 Q1635 95 1724 107 L1813 113 Q1620 117 1418 112Z', '#fffff48a', null)
  c.restore()
  skyline(c, 663, 740, 0.52, '#c4e2df')
  const edges = '#576970',
    scuff = '#a0b6bd'
  c.fillStyle = '#d4e2e6'
  c.fillRect(0, 726, 1920, 354)
  c.fillStyle = '#e7eeec'
  c.fillRect(0, 727, 1920, 62)
  seg(c, -6, 727, 1925, 726, edges, 2.85)
  seg(c, -6, 789, 1926, 788, edges, 2.7)
  seg(c, -6, 791, 1926, 790, '#fbffff', 3)
  for (let i = -6; i <= 6; i++) {
    const a = i * 184 + 1020
    seg(c, a, 790, 960 + (a - 960) * 1.48, 1090, scuff, 2.5)
  }
  for (let y of [845, 934, 1060]) {
    seg(c, 0, y + 1, 1920, y - 2, scuff, 2.8)
    seg(c, 0, y + 4, 1920, y + 1, '#eaf5f6', 2)
  }
  // A broken shadow strip under the bottom rail.
  paint(c, 'M0 791L1920 790V809L0 811Z', '#7da2ba33', null)
  for (let i = 0; i <= 3; i++) {
    const x = i * 472 + 214
    seg(c, x, 775, x + 57, 825, '#5e899341', 14)
  }
  function bar(x1, y1, x2, y2, w) {
    seg(c, x1, y1, x2, y2, edges, w + 5)
    seg(c, x1, y1, x2, y2, '#bbd2d3', w)
    const dx = x1 === x2 ? w * 0.16 : 0,
      dy = y1 === y2 ? w * 0.16 : 0
    seg(c, x1 - dx, y1 - dy, x2 - dx, y2 - dy, '#fffcf3', w * 0.62)
  }
  for (let i = -3; i <= 22; i++) bar(214 + i * 78.66, 343, 214 + i * 78.66, 658, 8)
  bar(-8, 659, 1932, 659, 15)
  for (let i = 0; i <= 3; i++) {
    const x = i * 472 + 214
    bar(x, 345, x, 768, 18)
    oval(c, x, 772, 19, 5, '#cadcdb', edges, 2.4)
  }
  bar(-16, 340, 1932, 340, 21)
  c.restore()
}
function bottle(c, x, y, angle = 0, side = 'left') {
  style(c)
  c.translate(x, y)
  c.rotate(angle)
  const mint = side === 'left'
  const fill = mint ? '#96ded2' : '#ffc5b3',
    shade = mint ? '#56b7b3' : '#f09694'
  paint(
    c,
    'M-17 0L16 0L16 21C34 24 42 30 43 51L43 71Q43 78 37 84Q45 94 45 115L46 207C44 228 -44 227 -45 208L-45 112Q-45 95 -39 84Q-44 78 -44 68L-43 48Q-43 30 -16 21Z',
    fill,
  )
  paint(
    c,
    'M31 33 Q41 35 40 69Q38 83 17 84Q43 84 41 123L42 208Q32 221 -11 218Q26 211 27 206L26 112Q25 94 19 85Q35 74 31 33Z',
    shade,
    null,
  )
  paint(c, 'M-44 106 Q-11 118 44 106L44 183Q4 197 -44 184Z', '#fffbe9', ink, 2.7)
  oval(c, 0, 0, 17, 5, shade, ink, 3)
  oval(c, 0, 0, 11, 2.5, ink)
  paint(c, 'M-18 17Q0 22 18 17 M-39 84 Q-23 91 16 88 M-41 47Q-2 54 41 47', null, ink, 2.4)
  if (mint) {
    paint(c, 'M1 125C-8 139 -21 148 -14 160C-6 174 19 168 16 152Q14 145 1 125Z', shade, ink, 2.6)
    oval(c, -7, 152, 3.4, 5, '#fffef6', null, 0, 0.25)
  } else {
    oval(c, -3, 149, 16, 16, '#ffaf9c', ink, 2.4)
    paint(c, 'M-2 133Q3 119 18 121Q13 133 -2 133Z', '#b4ca61', ink, 2.2)
    oval(c, -11, 142, 2.4, 4.7, '#fffaf0', null, 0, 0.65)
  }
  seg(c, -32, 55, -32, 69, '#fffaf0cc', 6)
  seg(c, -31, 98, -31, 198, '#ffffff7f', 6)
  c.restore()
}
function bucket(c, x, y, n) {
  c.save()
  c.translate(x, y)
  paint(c, 'M-107 0L-89 140 C-85 176 82 173 89 140 L107 0Z', '#ecf0e9')
  paint(c, 'M58 9 L52 132Q51 158 13 164Q86 160 87 139L104 2Z', '#bbd5d7', null)
  paint(c, 'M-79 42L-68 138Q-63 144 -56 144L-63 47Z', '#fffdf4', null)
  oval(c, 0, 0, 107, 24, '#c7d9d8', ink, 3.6)
  oval(c, 0, -0.5, 99, 18, '#719499', ink, 2.4)
  oval(c, 0, 4, 95, 14, '#86d9d5', null)
  for (let j = 0; j < 5; j++) {
    const a = n * 0.13 + (TAU * j) / 5
    oval(c, 74 * Math.cos(a), 4 + 9 * Math.sin(a), 4 + (j % 3) * 1.3, 2.3, '#f9fff6')
  }
  paint(c, 'M-101 27Q-14 111 86 62L102 31', null, ink, 3.5)
  oval(c, -100, 28, 6, 7, '#abc0c1', ink, 2.8)
  oval(c, 101, 30, 6, 7, '#acc6c5', ink, 2.8)
  paint(
    c,
    'M-8 75 Q-9 67 0 67 L41 65Q52 65 52 75 L51 81Q50 88 39 88L2 90Q-8 90 -8 82Z',
    '#ffb193',
    ink,
    3,
  )
  seg(c, -2, 73, 28, 71, '#ffe8cd', 3)
  c.restore()
}
function beaker(c, x, y) {
  c.save()
  c.translate(x, y)
  paint(c, 'M-49 11C-91 -7 -90 74 -43 66L-44 53C-69 66 -77 12 -50 24Z', '#f8fffa', ink, 2.6)
  paint(c, 'M-55 0L-46 99C-44 114 41 115 45 100L53 7L66 -4L37 -8L-47 -7Z', '#fffdf3')
  paint(c, 'M-47 53Q5 72 46 52L42 97C28 110 -27 110 -42 98Z', '#acf2e6', null)
  oval(c, 0, 53, 47, 10, '#ccf9f3', '#88c0be', 1.5)
  paint(c, 'M-55 0C-56 -17 27 -18 46 -8L66 -5Q43 16 -1 14Q-55 13 -55 0Z', '#ecfaf7', ink, 2.8)
  for (let i = 0; i < 5; i++) seg(c, -24, 30 + i * 14, i % 2 ? -12 : -4, 32 + i * 14, ink, 2.3)
  seg(c, 30, 22, 26, 94, '#ffffffd9', 7)
  c.restore()
}
function phone(c) {
  paint(
    c,
    'M1259 879Q1252 875 1260 868L1315 828Q1321 823 1331 828L1456 877Q1466 884 1459 893L1398 938Q1392 942 1380 938Z',
    '#536277',
  )
  paint(
    c,
    'M1264 873L1317 830Q1320 827 1328 829L1451 878Q1458 882 1452 886L1395 927Q1389 930 1380 927Z',
    '#343538',
  )
  paint(c, 'M1280 874L1328 837L1435 881L1388 918Z', '#fefae9', null)
  paint(c, 'M1305 877L1328 858L1407 886L1384 905Z', '#bcefe5', null)
  paint(c, 'M1332 875L1347 881L1358 874L1353 888L1364 881L1380 888', null, '#319797', 3)
  oval(c, 1314, 859, 6, 3.5, '#fe8a78')
  c.save()
  c.translate(1418, 904)
  c.rotate(-0.6)
  seg(c, -8, 0, 8, 0, '#f3e9dc', 3)
  c.restore()
}
function table(c, n, opt = {}) {
  style(c)
  paint(c, 'M412 941 L417 1100L1504 1096L1508 929Z', '#e4ac64')
  paint(c, 'M417 993L1507 991L1505 1005L419 1014Z', '#cb9251', null)
  paint(c, 'M396 945L1523 939L1524 980Q1524 989 1513 989L405 996Q395 996 395 985Z', '#ffd889')
  paint(
    c,
    'M394 948Q392 943 405 934L527 815Q535 807 551 807L1389 805Q1404 805 1412 815L1518 931Q1525 938 1524 943Q1145 948 1025 946 Q715 944 394 948Z',
    '#ffe29c',
  )
  seg(c, 435, 955, 680, 954, '#ffefbe', 4)
  seg(c, 1066, 952, 1301, 951, '#ffefbe', 4)
  for (let [x, y, w, h] of [
    [578, 876, 64, 15],
    [773, 893, 66, 13],
    [978, 908, 109, 19],
    [1208, 871, 64, 15],
    [1358, 899, 93, 21],
  ]) {
    if ((opt.hide === 'left' && x === 578) || (opt.hide === 'right' && x === 1208)) continue
    oval(c, x, y, w, h, '#bd884848')
  }
  if (opt.hide !== 'left') bottle(c, 566, 650, 0, 'left')
  if (opt.hide !== 'right') bottle(c, 1191, 645, 0, 'right')
  for (let [x, y, col] of [
    [632, 898, '#78c9c6'],
    [1214, 900, '#ffac99'],
  ]) {
    c.save()
    c.translate(x, y)
    oval(c, 4, 16, 21, 6, '#bc784839')
    paint(c, 'M-17 -1L-16 14Q-2 22 17 15L17 -1Z', col, ink, 2.6)
    oval(c, 0, -1, 17, 6, '#fff4d9', ink, 2.6)
    seg(c, -12, 6, -12, 11, '#fff6e9', 2.4)
    c.restore()
  }
  beaker(c, 760, 788)
  bucket(c, 960, 756, n)
  phone(c)
  c.restore()
}
table.bottle = bottle
table.bucket = bucket
function bubble(c, x, y, r) {
  c.save()
  c.translate(x, y)
  c.scale(r / 80, r / 80)
  const g = colors(c.createRadialGradient(-9, -5, 0, 0, 0, 80), [
    [0, '#ffffff09'],
    [0.55, '#ffffff23'],
    [0.8, '#edfffa4d'],
    [1, '#fffef3ab'],
  ])
  oval(c, 0, 0, 80, 80, g, '#fafff7', 3)
  paint(c, 'M-76 10Q-69 42 -43 51Q-2 66 29 44Q13 68 -25 63Q-64 57 -76 10Z', '#8bd8dacc', null)
  paint(c, 'M-56 51Q-1 91 52 44Q16 96 -37 67Z', '#ffcfbba5', null)
  paint(c, 'M13 -72Q69 -56 74 -5Q56 -51 13 -53Z', '#fff3b3ba', null)
  paint(c, 'M-60 -26Q-41 -67 -6 -67', null, '#ffffff', 9)
  oval(c, -65, -9, 5, 7, '#fff')
  oval(c, 57, 30, 4.5, 12, '#fff', null, 0, 0.4)
  c.restore()
}
function foam(c, n) {
  style(c)
  const t = n / 24
  for (const [x, y, r, v] of [
    [235, 320, 59, 82],
    [469, 104, 22, 66],
    [382, 860, 13, 62],
    [1530, 500, 43, 87],
    [1738, 879, 80, 70],
    [1634, 646, 17, 101],
  ]) {
    bubble(
      c,
      x + 44 * Math.sin(t * 1.1 + x),
      ((y + 1360 * 100 - t * v) % 1360) - 140,
      r * (1 + 0.035 * Math.sin(t * 3 + y)),
    )
  }
  c.restore()
}
foam.bubble = bubble
module.exports = { city, table, rail, foam }
