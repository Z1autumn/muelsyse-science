const { createCanvas, Path2D, loadImage } = require('@napi-rs/canvas')
const { sheet } = require('./assets.cjs')
const { city, rail, foam, table } = require('./lab.cjs'),
  bubble = foam.bubble
const musicType = require('./type.cjs'),
  weather = require('./weather.cjs')
const atlas = require('./atlas.json'),
  shots = require('./shots.json'),
  dance = require('./dance.json'),
  swing = require('./swing.json'),
  roll = require('./tumble.json'),
  lab = require('./lab.json')
const W = 1920,
  H = 1080,
  PI = Math.PI,
  T = 2 * PI,
  { sin, cos, floor, min, max, abs, round } = Math
const clamp = (x) => min(1, max(0, x)),
  ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  lerp = (a, b, t) => a + (b - a) * t
const bg = '#d6f4ec',
  blush = '#ffd4d7',
  cream = '#fff7e7',
  ink = '#283543',
  gold = '#ffd152',
  sea = '#32b6aa'
const last = (arr, n) => arr.findLast((a) => a.start <= n)
const cut = (n) => last(shots, n),
  startAt = (seq, n) => seq.findLast((a) => a <= n)
const imgs = {}
const lip = require('./lips.json')
const page = createCanvas(W, H),
  g = page.getContext('2d')
const pet = require('./rabbit.cjs')(g),
  song = require('./song.cjs'),
  stir = require('./stir.cjs')
const {
  path: line,
  at,
  oval,
  bag,
  star,
  ripple,
  flecks,
  title,
  english,
  sprout,
} = require('./props.cjs')(g)
let n, shot, t, f
async function ready() {
  for (let k of new Set(Object.values(atlas).map((q) => q[0]))) imgs[k] = await loadImage(sheet(k))
}
function fill(c) {
  g.fillStyle = c
  g.fillRect(-2, -2, W + 4, H + 4)
}
function clip(x, y, w, h, doit) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  doit()
  g.restore()
}
function draw(id, x, y, h, r = 0, ax = 0.5, ay = 0.5, flip = 1, voice = false) {
  const [im, l, u, w, a] = atlas[id],
    s = h / a
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(s * flip, s)
  g.translate(-w * ax - l, -a * ay - u)
  if (id === 'squat' || id === 'pivot') {
    const p = id === 'squat' ? 'M646 190H1051V310H1091V880H646Z' : 'M1062 8H1769V880H1098V320H1062Z'
    g.clip(new Path2D(p))
  }
  const art = () => g.drawImage(imgs[im], l, u, w, a, l, u, w, a)
  if (id === 'crate' || id === 'hold' || id === 'smile') carry(id, flip, art)
  else art()
  if (song.active(n) && song.size[id]) song.mouth(g, id, n, imgs[im])
  else if (voice && lip[id] && !['plane', 'squat', 'pivot', 'heart', 'side'].includes(id))
    talk(id, voice)
  g.restore()
}
function carry(id, flip, art) {
  const box = id === 'crate',
    happy = id === 'smile'
  const mask = (d, fn) => {
    g.save()
    g.clip(new Path2D(d))
    fn()
    g.restore()
  }
  if (box) {
    // Mask the gap between the notebook and her hair on the sliding artwork.
    g.save()
    let remove = new Path2D('M1392 317L1530 315L1521 379L1494 377L1474 416L1390 439Z')
    remove.rect(0, 0, 2000, 1400)
    g.clip(remove, 'evenodd')
    art()
    g.restore()
    // Animate behind the rim. The notebook and the bottle stay in the box.
    mask('M1246 185L1629 184V474L1521 472L1510 534L1497 561L1473 564L1321 521L1240 480Z', () => {
      line('M1335 479L1371 438L1498 401L1522 483L1511 537L1496 563L1470 567L1335 531Z', '#6e4b36', null)
      line(
        'M1469 431L1485 386Q1486 377 1504 380L1604 389Q1618 390 1615 406L1614 416L1509 404L1496 435Z',
        '#f7e2c3',
        '#342934',
        2.1,
      )
      line('M1504 385L1603 394Q1614 395 1612 406', null, '#966e58', 2.5)
      line('M1504 402Q1512 400 1616 414L1613 430L1511 422L1503 458L1482 450Z', '#515c52', null)
      line('M1495 435Q1503 399 1514 402L1615 414', null, '#242527', 2.4)
      line('M1334 487L1391 441L1358 533L1335 528Z', '#c68b42', '#7b512e', 2)
      line('M1346 512L1381 472L1372 531Z', '#725137', '#3a2926', 2)
      pet(1435, 452, 349, 0.153 + sin(n * 0.12) * 0.017, n, 0, 'box', 'still')
    })
    line('M1355 531L1474 564L1430 625L1352 576Z', '#f9c567', null)
    line('M1321 520L1473 564L1498 561', null, '#241d21', 2.3)
    oval(1384, 532, 18, 14, '#edb68b', '#37292b', 2.6, 0.35)
    oval(1459, 549, 18.5, 14.5, '#edb68b', '#37292b', 2.6, 0.21)
    return
  }
  art()
  // Gloves, fingertips and sleeve edges are in front of the bunny.
  const edge = happy
    ? 'M994 810Q1008 771 1044 775Q1070 777 1086 800Q1109 799 1145 822Q1174 799 1206 805Q1223 784 1240 778Q1272 769 1293 819'
    : 'M237 791Q266 734 316 798Q353 784 393 807Q415 786 456 794Q505 739 546 799'
  const fore = edge + 'V376H150Z'
  mask(fore, () => {
    if (happy) {
      line('M1097 548Q1165 559 1226 551L1248 667L1290 811L1027 830L1071 659Z', '#383537', null)
      line('M1092 545L1230 552L1234 574L1088 572Z', '#ffcf57', '#35242a', 2)
      line('M1074 648Q1021 670 1009 725L1007 790L1080 795L1083 696Z', '#fff7ed', '#37292b', 2.3)
      line('M1221 667L1246 682Q1270 703 1273 761L1277 786L1214 803Z', '#fff7ed', '#37292b', 2.3)
    } else {
      line('M306 563L468 559L478 683L494 795L269 823L299 680Z', '#393538', null)
      line('M302 546L463 546L467 579L300 579Z', '#ffcf57', '#35242a', 2)
      oval(386, 562, 9.5, 8.5, 0, '#ffdf7c', '#35242a', 2)
      line('M301 668Q250 688 257 757L264 792L314 802Z', '#fff7ec', '#37292b', 2.2)
      line('M476 682Q513 710 510 764L506 790L451 800Z', '#fff7ec', '#37292b', 2.2)
    }
    if (happy)
      line(
        'M1013 729Q1025 755 1061 757L1102 790L1217 796L1260 751L1275 752L1261 825L1016 829Z',
        '#fff6ed',
        null,
      )
    else line('M261 728L305 722L456 735L504 728L508 766L457 818L310 819L260 777Z', '#fff6ed', null)
    pet(
      happy ? 1146 : 384,
      happy ? 670 : 660,
      happy ? 462 : 451,
      happy ? 0.085 : -0.018,
      n,
      0,
      'hug',
      'wink',
      flip,
    )
  })
  if (happy) {
    line('M994 813Q1015 758 1054 775Q1076 782 1088 801Q1064 796 1043 824L1012 833Z', '#3b3737', null)
    line('M1205 805Q1223 775 1251 774Q1287 771 1298 836L1241 847Q1224 806 1205 805Z', '#3b3737', null)
    line(
      'M1078 804Q1104 792 1145 822Q1174 799 1206 805L1216 811L1190 822L1146 825L1114 815L1084 810Z',
      '#ffe4d3',
      null,
    )
    line(
      'M994 813Q1015 758 1054 775Q1076 782 1088 801Q1107 798 1145 822Q1174 799 1206 805Q1223 775 1251 774Q1287 771 1301 844M1088 801Q1062 795 1046 825M1206 805Q1220 806 1233 826',
      null,
      '#251d20',
      2.5,
    )
  } else {
    line('M237 791Q266 734 316 798L295 799L268 835Z', '#3b3737', null)
    line('M456 794Q505 739 546 799L501 832L478 806Z', '#3b3737', null)
    line(edge, null, '#251d20', 2.4)
    line('M316 798Q292 790 281 812M456 794Q474 793 483 812', null, '#251d20', 2.4)
  }
}
function bust(id, x, y, h, r = 0, flip = 1, v = false) {
  draw(id, x, y, h, r, 0.5, 1, flip, v)
}
// Vowel exposures for the two hooks and the end of the song. A dash holds the drawing.
function talk(id, v) {
  const [x, y, rx, ry, r, color] = lip[id]
  if (v === 'A' || v === '-' || !v) return
  const z = { look: 26, hold: 25, up: 12, wow: 29 }[id] || rx
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.beginPath()
  g.roundRect(-rx - 1.15, -ry - 1.15, rx * 2 + 2.3, ry * 2 + 2.3, 2)
  g.fillStyle = color
  g.fill()
  g.scale(z / 30, z / 30)
  if (v === 's') line('M-22 -3Q0 9 22 -3', null, '#402a29', 3)
  else if (v === 'i') line('M-29 -5Q-2 0 29 -6Q15 13 -5 9Q-25 7 -29 -5Z', '#fffdf6', '#39252b', 2.9)
  else if (v === 'e') line('M-25 -6Q-2 -13 25 -8Q13 12 0 11Q-19 11 -25 -6Z', '#ffb7a6', '#39252b', 2.9)
  else if (v === 'a') line('M-26 -12Q0 -20 26 -12Q19 19 1 20Q-17 20 -26 -12Z', '#ffa99b', '#39252b', 2.9)
  else oval(0, 0, v === 'u' ? 8 : 12, v === 'u' ? 11 : 17, '#f9a69a', '#362025', 3.2)
  g.restore()
}
function chant(base, span, str) {
  return str[min(str.length - 1, floor(clamp((n - base) / span) * str.length))]
}
// Japanese vowels in phrase order. s is a rest, nasal or stop. The original drawing can be held with A.
const singing = [
  [387, 442, 'ai,a,oo,oo,i,a,oo,e,u,a'],
  [442, 461, 'e,i,a,e,e,so'],
  [461, 521, 'a,i,s,i,so,o,a,e,a,s,a,i,a,a,s'],
  [521, 564, 'o,u,a,a,o,o,a,s,e'],
  [564, 625, 'o,s,o,su,i,i,e,a,a,s,e,si,e,e'],
  [625, 698, 'sa,a,sa,s,e,u,i,i,u,i,si,o,a,a'],
  [2958, 3021, 'u,o,i,o,o,s,o,a,o,u,i,sa,s,e'],
  [3021, 3084, 'o,a,o,a,e,sa,e,o,o,i,e,o,i,u,e'],
  [3084, 3146, 'i,o,o,o,o,o,o,o,a,s,so,a,i,sa,a'],
  [3683, 3702, 'o,o,so'],
  [3702, 3758, 'o,o,so,a,a,u,o,a,i,e,s,u,si,a,i,i'],
  [3758, 3811, 'a,s,a,i,a,a,a,a,a,s,a,s,a'],
  [3811, 3877, 'sa,i,i,i,a,o,o,o,u,a,u,o,o,a,s,o,o'],
  [3877, 3934, 'o,s,a,i,o,o,se,i,si,u,e,a,i'],
]
function sing() {
  let [a, b, v] = singing.findLast(([a]) => n >= a) || [0, 0, '']
  return n >= b ? 'A' : chant(a, b - a, v.replaceAll(',', ''))
}
function opening() {
  if (n < 17) return
  if (n < 23) {
    star(960, 536, 110 * sin(((n - 16) * PI) / 7), '#fefdf1')
    return
  }
  if (n < 136) {
    let phase = shot.marks.findLast((e) => e[0] <= n)[1]
    bust('back', 960 + [0, 4, 10][phase], 1108, 735 - phase * 12, [0, 0.012, 0.02][phase])
    return
  }
  if (n < 179) {
    let d = { 136: 1, 141: 1.24, 149: 1.48, 157: 1.9, 163: 2.35, 167: 3.9, 174: 12 }[
      startAt([136, 141, 149, 157, 163, 167, 174], n)
    ]
    at(960, 491, 0, d, () => {
      let a = clamp((n - 145) / 20),
        x = 125 - 242 * a
      line('M-1160 265L-141 265M141 265L1160 265', null, '#588d90', 2)
      line('M-141 264L-141 -234H138V265L900 1380H-160Z', '#f5faff', null)
      line('M-141 265V-234H138V265', null, '#426068', 3)
      line(
        'M-142 -234L' + x + ' ' + (-234 - 68 * a) + 'V' + (265 + 75 * a) + 'L-142 265Z',
        '#b6e7df',
        ink,
        3,
      )
      if (a < 0.9) {
        oval(x - 28 + 19 * a, 18, 11 - 8 * a, 11, gold, ink, 2)
        sprout(-141 + (x + 141) * 0.5, -62, (1 - a) * 0.49)
      }
    })
    return
  }
  if (n < 197) {
    fill('#f5faff')
    let k = clamp((n - 179) / 16)
    line('M' + (360 + k * 1300) + ' 1080L1920 ' + (60 + k * 870) + 'V1080Z', bg, null)
    if (n < 195) {
      let a = k < 0.24 ? ease(k / 0.24) : 1 - ease((k - 0.48) / 0.48)
      clip(226, 0, 1694, H, () =>
        draw('stride1', 620 + 470 * k, -26 + 569 * a, 3370, -0.21 + k * 0.33, 0.26, 1, -1),
      )
    }
    return
  }
  if (n < 260) {
    let w = ease((n - 255) / 5)
    line('M0 0H' + (1010 - 1050 * w) + 'L' + (2160 - 1820 * w) + ' 1080H0Z', '#f5faff', null)
    let ph = (floor(t / 4) * PI) / 4
    bust('crate', 1300 + 11 * sin(ph) + 1350 * w, 1136 + 18 * cos(ph), 1085, 0.024 * sin(ph))
    return
  }
  let a = ease((n - 261) / 13),
    theta = ((n - 277) * T) / 48
  let scaleX = n < 277 ? 1 : 0.19 + 0.81 * Math.abs(cos(theta))
  if (n < 281) {
    let v = -200 + a * 755
    line('M888 -560C877 -100 941 ' + v + ' 960 ' + v + 'S1020 -200 1019 -560Z', sea, null)
    if (n > 270) oval(958, 538 + abs(n - 274) * 17, 14, 20, sea)
  }
  at(960, 590, 0, 1, () => {
    g.scale(scaleX, 1)
    line('M0 53C-138 -23 -42 -89 0 -44C47 -89 139 -23 0 53Z', n < 273 ? '#fffdf8' : '#21bdb2', ink, 3.5)
    if (n >= 275) {
      line('M-36 -35Q-47 -32 -49 -19', null, '#fff', 9)
      oval(44, 3, 5, 5, '#9bfff7')
    }
  })
  ripple(960, 662, 200, (n - 273) / 20)
}
function hug() {
  if (n >= 631) {
    const end = n >= 3683
    for (let i = 0; i < 4; i++) {
      const a = end ? 3683 : [631, 648, 665, 681][i]
      if (n < a) continue
      let v = clamp((n - a) / 7),
        w = (end ? 0 : 65) * (1 - v) ** 2
      let x = 342 + i * 411,
        open = end ? (i % 2 === 0 ? n < 3692 : n >= 3692) : n < a + 12 || i % 2 === 0
      bust(
        open ? 'hold' : 'smile',
        x,
        1113 + w + sin(0.25 * n + i) * 6,
        end ? 718 : 925,
        0,
        i % 2 ? -1 : 1,
        sing(),
      )
      if (!end) ripple(x, 1020, 304, v)
    }
    return
  }
  if ((n >= 574 && n < 593) || n >= 617) {
    const d = n - (n < 593 ? 574 : 617)
    if (d < 12) {
      const i = d < 4 ? 0 : d < 8 ? 1 : 2
      bust('smile', [957, 906, 924][i], [1185, 1369, 1580][i], 993, [0.239, 0.692, 1.03][i])
    }
    if (d >= 4)
      for (const j of [0, 1, 2])
        star(
          1301 + j * 112,
          423 + 69 * j + (d - 4) * 25,
          42 * (1 - clamp((d - 4) / 12)),
          j % 2 ? '#ffce56' : '#fff',
          0.47 * j,
        )

    return
  }
  let ph = floor(n / 4) * 0.53
  let h = n >= 461 && n < 521 ? 890 : 1042
  const smiling = (n >= 546 && n < 593) || n >= 605
  bust(smiling ? 'smile' : 'hold', 960 + 6 * sin(ph), 1115 + 6 * cos(ph), h, 0.02 * sin(ph), 1, sing())
}
function flash() {
  if (n < 704) bust('look', 357, 1150, 1004, 0.17)
  else if (n < 712) pet(1394, 621, 1080, -0.4, n, 0, 'wave')
  else if (n < 716) bust('cheek', 1560, 1190, 1093, -0.36)
  else if (n < 720) draw('wow', 430, -102, 1039, PI + 0.2, 0.5, 1)
  else pet(1234, 226, 1039, PI + 0.31, n, 0, 'wave')
}
function rainLines(from, to, how = 69) {
  for (let i = 0; i < how; i++) {
    let x = (i * 1433.71 + 64) % 1970,
      y = (i * 753.15 + floor(n / 3) * 164) % (to - from)
    line(
      'M' + x + ' ' + (from + y) + 'l-5 ' + (22 + (i % 5) * 10),
      null,
      i % 4 ? '#67a9bd88' : '#ffffff',
      (i % 3) + 2,
    )
  }
}
function pools(y) {
  line('M-4 ' + y + 'q106 -55 268 0t412 -9t455 8t375 -22t465 13v360H-4Z', '#afdeed', ink, 2)
  for (let i = 0; i < 12; i++) {
    let v = ((n + i * 32) % 31) / 31
    ripple((i * 751) % 1920, y + 22 + ((i * 37) % 148), 74, v)
  }
}
function rain() {
  if (n < 2038) {
    rainLines(-40, 1080, 51)
    draw('umbrella', 1490, 421 + 6 * sin(n * 0.21), 2580, 0.016 * sin(n * 0.12), 0.5, 0.24)
  } else if (n < 2104) {
    pools(930)
    rainLines(-40, 1080, 77)
    draw('umbrella', 1410, 976, 935, cos(n * 0.13) * 0.012, 0.5, 1)
    ripple(1350, 977, 158, (t % 32) / 32)
  } else if (n < 2236) {
    fill('#fff5eb')
    clip(118, 90, 1684, 579, () => {
      fill('#ccece9')
      pools(495)
      rainLines(-20, 630, 53)
      draw('umbrella', 1472, 526, 2420, -0.026, 0.5, 1)
      ripple(1410, 542, 249, (t % 25) / 25)
    })
    line('M118 90L1802 90L1802 669L118 669Z', null, ink, 5)
  } else if (n < 2272) weather(g, n, pet)
  else if (n < 2350) {
    rainLines(-40, 1080, 54)
    bust('phone', 961, 1137, 1051, 0.013 * cos(n * 0.18))
  }
}
function spinIn() {
  for (let [i, a] of [2350, 2365, 2378, 2390].entries()) {
    if (n < a) continue
    const x = [465, 461, 1459, 1459][i],
      y = [822, 270, 270, 822][i],
      p = n - a
    if (p < 4) {
      star(x, y, 124, gold, 0.1)
      continue
    }
    let d = n % 12 < 6 ? -0.16 : 0.19
    const k = ['open', 'up', 'salute', 'blush'][(i + floor(t / 12)) % 4]
    draw(k, x, y + (p < 9 ? 12 : 0), 414, d + (i === 1 || i === 2 ? PI : 0))
    star(x + 139, y - 110, 27, '#fffef8')
  }
}
function leap() {
  let noon = n >= 2437
  if (noon) {
    at(1517, 460, -0.39, 1, () => {
      line('M-99 -215C80 -193 106 118 -127 189C87 300 247 116 213 -50Q136 -288 -99 -215Z', gold, ink, 5)
      star(-86, -1, 59, '#fffdf3')
    })
  }
  let a = t / (shot.end - shot.start)
  let x = noon ? 640 : 945
  draw('jump', x, 622 - 156 * sin(a * PI), 804, 0.06 - 0.18 * a)
  for (let i of [-1, 1])
    star(x + i * 490, 692 - 265 * a, 60 * sin(a * PI), i === 1 ? '#ffcc4f' : '#fff', a)
}

const route = {
  openLow: 'open',
  open: 'open',
  T: 'plane',
  offer: 'shrug',
  reach: 'turn',
  center: 'heart',
  paw: 'blush',
  cheeks: 'blush',
  peek: 'open',
  pawsDown: 'heart',
  ears: 'up',
  sweepLeft: 'turn',
  sweepDown: 'open',
  offerLeft: 'turn',
  dropLeft: 'heart',
  shrug: 'shrug',
  openHigh: 'plane',
  indexUp: 'up',
  indexDown: 'shrug',
  turnLeft45: 'turn',
  turnLeft90: 'pivot',
  back: 'spin',
  turnRight90: 'pivot',
  turnRight45: 'turn',
  crouch: 'squat',
  jump: 'jump',
  jumpOpen: 'jump',
  jumpDown: 'plane',
  land: 'squat',
  pointLeft: 'point',
  pointUpLeft: 'point',
  pointRight: 'point',
  landSalute: 'salute',
  salute: 'salute',
}
// Interpolate the tracking marks, keeping the cut to the next drawing
// on its original beat. Register the mouth in screen space so the size
// and crop of each individual cel cannot introduce extra camera pops.
function track(arr, k, field, now) {
  const i = arr.findLastIndex((o) => o.start <= now)
  const a = arr[i],
    b = arr[i + 1]
  if (!b || b.start - a.start > 14 || !isFinite(b[field])) return a[field] ?? k
  const s = (now - a.start) / (b.start - a.start)
  return lerp(a[field] ?? k, b[field], 0.54 * s + 0.46 * ease(s))
}
function anchored(id, X, Y, h, r, mid, ay, flip) {
  const [, l, u, w, a] = atlas[id],
    s = h / a
  const [mx, my] = lip[id] || [994, 202]
  const dx = (mx - l - mid * w) * s * flip,
    dy = (my - u - ay * a) * s
  draw(id, X - dx * cos(r) + dy * sin(r), Y - dx * sin(r) - dy * cos(r), h, r, mid, ay, flip)
}
function danceShot() {
  let trio = n >= 3702
  let k = last(dance, n),
    { start, pose, headX, headY } = k,
    id = route[pose]
  let flip = /Right(45|90)$|pointLeft|pointUpLeft/.test(pose) ? -1 : 1
  let x = 960 + (headX - 960) * (trio ? 0.47 : 0.8)
  let r =
    id === 'shrug'
      ? (headX - 950) * 0.0016
      : pose === 'jumpOpen'
        ? 0.1
        : id === 'point'
          ? sin(t / 5) * 0.078
          : 0.016 * sin(t / 3)
  if (trio && id === 'shrug' && headX < 948) flip = -1
  let voice = trio ? sing() : false
  let h = trio ? 806 : 1470
  if (id === 'jump') h *= 0.805
  if (id === 'squat') h *= 0.793
  let mid = id === 'spin' ? 0.67 : id === 'turn' ? 0.49 : id === 'point' ? 0.52 : 0.5
  if (trio) {
    const enter = ease((n - 3702) / 10)
    let floor = 951 - (id === 'jump' ? max(72, 215 - headY) : 0)
    let diff = clamp((headY - 208) / 100)
    if (id !== 'squat' && id !== 'jump') h -= 52 * diff
    for (let j of [-1, 1, 0]) {
      let cx = x + 615 * j * enter,
        cy = floor + (j === 0 ? 0 : 10)
      if (j) {
        ripple(cx, 936, 290, ((n - 3702) % 31) / 31)
        if (enter < 1) {
          const bounce = sin(enter * PI)
          if (enter > 0.25)
            draw(
              id,
              cx,
              cy - 114 * bounce,
              h * ease((enter - 0.25) / 0.67),
              r + 0.18 * bounce * j,
              mid,
              1,
              flip,
              voice,
            )
          pet(cx + j * (203 - 167 * enter), 808 - 626 * enter, 224 * (1 - enter), j * 0.27, n, 0, 'wave')
          flecks(cx, 745 - 284 * enter, 433, enter)
          continue
        }
      }
      draw(id, cx, cy, h, r, mid, 1, flip, voice)
    }
  } else {
    let tx = 960 + 0.79 * (track(dance, 960, 'headX', n) - 960)
    let ty = 539 + 0.84 * (track(dance, 407, 'headY', n) - 407)
    // A turn has parallax. Her nose crosses the cheek before disappearing.
    if (id === 'pivot') tx -= 112 * flip
    if (id === 'turn') tx -= 48 * flip
    if (id === 'shrug') r = 0.00093 * (tx - 960)
    if (id === 'squat') ty += 15
    if (id === 'jump') ty += 3
    anchored(id, tx, ty, h, r, mid, 0, flip)
    if (id === 'jump') for (let j of [-1, 1]) star(x + j * 603, 227, 58, gold, 0.3)
  }
}
function swingShot() {
  let phi = (T * t) / 31
  if (n < 1116) {
    const a = (1650 - track(swing, 1650, 'headX', n)) / 410
    const b = (track(swing, 360, 'headY', n) - 360) / 132
    const wink = t % 62 > 42,
      who = wink ? 'wink' : 'look'
    const tilt = (wink ? -0.105 : 0.126) - 0.154 * a + 0.046 * sin(phi)
    anchored(who, 1640 - 246 * a, 541 + 45 * b, 1172, tilt, 0.5, 1, 1)
    const px = track(swing, 235, 'patchX', n)
    pet(368 + (px - 260) * 0.72, 689 + 36 * sin(phi), 975, 0.245 * cos(phi), n, 0, 'wave')
  } else if (n < 1182) {
    const wink = t >= 43
    anchored(
      wink ? 'wink' : 'look',
      1436 + 204 * cos(phi),
      400 + 17 * sin(phi),
      1626,
      0.124 * cos(phi) + (wink ? -0.13 : 0.12),
      0.5,
      1,
      1,
    )
  } else pet(468 + 99 * sin(phi), 728, 1584, 0.16 * cos(phi), n, 0, 'wave')
}
function skyline() {
  city(g, n)
  let s = sin(t * 0.102)
  pet(1256, 879 + 7 * s, 426, 0.09 + 0.026 * s, n, PI)
  bust('back', 947, 1190, 855, 0.012 * s)
}
function letters() {
  let k = [1489, 1524, 1554, 1584, 1613, 1646, 1676, 1708]
  let a = k.findLastIndex((x) => x <= n),
    idx = a % 4,
    dt = n - k[a],
    bounce = dt < 3 ? 9 : dt < 6 ? -5 : 0
  if (idx === 2) draw('rest', 1043, 578 + bounce, 639, -0.01, 0.5, 0.43)
  title(n)
  bag(175, 925, 229)
  if (idx === 0) draw('perch', 227, 396 + bounce, 565, 0, 0.42, 0.61)
  if (idx === 1) draw('lean', 804, 537 + bounce, 533, 0, 0.485, 0.991)
  if (idx === 2) {
    // The letter is in front of her legs. Her forearms hook over its top edge.
    g.save()
    g.translate(0, bounce)
    g.clip(
      new Path2D(
        'M942 518L1148 517L1146 563Q1136 573 1100 581L1081 574L1054 573L1031 576L1008 575L989 581L961 575L940 567Z',
      ),
    )
    draw('rest', 1043, 578, 639, -0.01, 0.5, 0.43)
    g.restore()
  }
  if (idx === 3) draw('salute', 1652, 934, 847, 0.046, 0.5, 1)
  if (dt < 9) star([364, 652, 919, 1416][idx], 289, 55 * sin((PI * dt) / 9), '#fff', 0.22 * dt)
  if (n >= 1615) {
    let q = last(roll, n),
      v = min(1, (n - 1615) / 72)
    pet(q.x + 62 * v, q.y - 3, 261, 4 * PI * (1 - v) - 0.22, n, 0, 'stand')
  }
}
function credit() {
  const r = (t * PI) / 24
  pet(503, 551 + 9 * sin(r), 452, 0.02, n, r)
  bag(1417, 570 + 9 * cos(r), 315, -r)
  function txt(str, y, s) {
    g.font = 'bold ' + s + 'px "Yu Gothic","Microsoft YaHei",sans-serif'
    g.fillStyle = ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(str, 960, y)
  }
  if (n < 1858) {
    txt('音楽', 404, 41)
    txt('MIMI', 478, 58)
    txt('歌', 616, 41)
    txt('重音テト SV', 685, 49)
  } else {
    txt('ミュルジス', 303, 50)
    txt('MUELSYSE', 363, 33)
    txt('映像参考', 490, 36)
    txt('MIMI「サイエンス」本家 MV', 552, 34)
    txt('形象参考', 680, 36)
    txt('SadSan', 744, 45)
  }
}
function cutins() {
  let [a, k] = shot.marks.findLast((l) => l[0] <= n)
  let dt = n - a,
    mix = 18 * Math.exp(-dt * 0.42) * cos(dt * 0.53)
  const place = [
    ['salute', 1065, 153, 1930, 0.22, 1],
    ['reach', 929, 32, 1420, -0.17, 1],
    ['look', 922, 102, 1492, -0.2, -1],
    ['point', 1001, 170, 1973, 0.3, -1],
    ['cheek', 727, 41, 1373, -0.06, 1],
    ['turn', 1118, 87, 1835, -0.28, 1],
    ['wink', 1033, 166, 1300, -0.26, 1],
    ['reach', 1467, 995, 1634, PI - 0.15, -1],
  ][k]
  let [id, x, y, h, r, flip] = place
  draw(id, x, y + mix, h, r, 0.5, 0, flip)
}
function side() {
  const big = n >= 2834
  let v = sin((n < 2774 ? t / 5.5 : floor(t / 5.5)) * 0.69)
  let h = big ? 1920 : 1070
  let x = big ? 776 : 635,
    y = big ? 1552 : 1121
  // Keep the small oval mouth painted on the original profile throughout both shots.
  bust('side', x, y + v * 7, h, 0.016 * v)
  if (
    (n >= 2741 && n < 2746) ||
    (n >= 2845 && n < 2851) ||
    (n >= 2796 && n < 2801) ||
    (n >= 2911 && n < 2917)
  ) {
    at(x, y, 0.016 * v, h / 701, () => {
      g.translate(-359 - 244, -701 - 14 + (v * 7 * 701) / h)
      line('M396 235L411 224Q447 217 494 265L492 313Q452 321 406 315Z', '#fde1d0', null)
      line('M397 284Q436 314 469 287L488 286L478 296Q440 327 397 291Z', '#211d24', null)
    })
  }
}
function leaves() {
  let a = (n - 2958) / 24
  for (let k = 0; k < 26; k++) {
    let b = ((117 * k + a * 144) % 1460) - 175,
      c = ((667 * k + a * 226 + cos(k + a) * 40) % 2400) - 210
    if (k % 2 === 0 && abs(c - 960) < 340) continue
    let r = ((k % 5) + 1) * 0.48
    at(c, b, k * 5 + a * (k % 2 ? 0.99 : 0.42), r, () => {
      line('M-47 1Q-22 -27 47 -8Q32 19 -47 1', k % 4 === 0 ? '#cee8ac' : '#fff9ec', null)
    })
  }
}
function petals() {
  let f = floor(t / 8)
  const id = f % 10 === 3 || f % 10 === 4 || f % 10 === 5 || n > 3122 ? 'fly' : 'air'
  let ang = 0.064 * sin(t * 0.077)
  let h = 805 + 11 * sin(t * 0.22)
  draw(id, 960 + 18 * sin(f * 0.54), 530 + 11 * cos(t * 0.16), h, ang, 0.323, 0.5, 1, sing())
  leaves()
  if (n >= 3135) {
    let v = ease((n - 3135) / 14)
    for (let i = 0; i < 18; i++)
      at(
        960 + 1060 * (1 - v) * cos((i * T) / 18),
        540 + 780 * (1 - v) * sin((i * T) / 18),
        (i * T) / 18 + 0.5,
        1,
        () => oval(0, 0, 1270 * v + 36, 286 * v + 29, cream),
      )
  }
}

function experiment() {
  const { prop, phase: p } = last(lab, n),
    mix = prop === 'mix',
    dir = prop === 'light' ? -1 : 1
  if (mix) stir({ g, imgs, draw, pet, table, ripple, bubble, line, oval, clip, n, t, p })
  else {
    let id = p === 2 || p === 3 ? 'pour' : 'cup'
    const x = 960 + dir * (id === 'pour' ? 14 : -33),
      y = 860,
      h = 675
    draw(id, x, y, h, 0, 0.5, 1, dir)
    const [name, a, b, w, v] = atlas[id]
    pet(x + 20 * dir, 126, 216, sin(t * 0.22) * 0.115, n, 0, 'sit')
    table(g, n)
    if (id === 'pour') {
      const u = x + (((1277 - a - w * 0.5) * h) / v) * dir,
        y1 = y - ((v + b - 608) * h) / v
      const d = 'M' + u + ' ' + y1 + 'q' + dir * 24 + ' 21 ' + dir * 27 + ' ' + (758 - y1)
      line(d, null, '#317381', 11)
      line(d, null, '#8cddf4', 8)
      ripple(u + dir * 27, 762, 48, (n % 7) / 7)
    }
  }
  if (t > 60)
    for (let i = 0; i < 7; i++) {
      const d = (i * 51 + t) % 64
      bubble(
        g,
        947 + sin(t * 0.06 + i) * 82 + d * (i % 2 ? 2 : -2),
        755 - d * (1.5 + t / 39),
        6 + i * 1.9,
      )
    }
}
function roof() {
  rail(g, n)
  const b = sin(floor(t / 5) * 0.56)
  table.bucket(g, 1292, 728, n)
  draw('sit', 961, 917, 705, 0.009 * b, 0.5, 1)
  pet(553, 795, 294, -0.03 + 0.047 * b, n, -0.05, 'sit')
  for (let j = 0; j < 7; j++) {
    let f = t - j * 19 + 6
    if (f < 0) continue
    let r = min(64, 5 + f * 4)
    bubble(g, 792 - r - f * 3.9 + 12 * sin(0.15 * f), 411 - 4 * f - 2.2 * Math.max(0, f - 30), r)
  }
}
function blowing() {
  let dt = ease((t - 25) / 22),
    x = 1540 + 1230 * dt,
    y = 1184 + 335 * dt
  bust('blow', x, y, 1205)
  let r = 42 + ease(t / 27) * 218
  let f = max(0, t - 27)
  let cx = 956 - r - 5.1 * f,
    cy = 551 - 23 * ease(t / 28) - 5.45 * f
  if (t < 72) bubble(g, cx, cy, r)
  else {
    let a = (t - 72) / 34
    for (let j = 0; j < 12; j++)
      star(
        cx + (221 + 295 * a) * cos((j * PI) / 6),
        cy + (221 + 295 * a) * sin((j * PI) / 6),
        39 * (1 - clamp(a)),
        j % 3 ? '#fff' : '#ffd152',
        0.4 * a,
      )
  }
  for (let j = 0; j < 7; j++) {
    const u = t - 21 - j * 4
    if (u < 0) continue
    let s = [19, 58, 31, 23, 33, 38, 14][j]
    let x = 936 - 7 * u + sin(j * 41 + u / 13) * 105
    let y = 580 - 7.5 * u + cos(j * 18 + u / 18) * 87
    if (u < 73) bubble(g, x, y, s * clamp(u / 9))
    else star(x, y, s * clamp((84 - u) / 11) * 0.8)
  }
}
function walk() {
  const center = n >= 4190
  const i = floor((t + 1) / 4) % 6
  let id = (
    center && n < 4291
      ? ['to1', 'to1', 'to2', 'to3', 'to3', 'to2']
      : ['stride1', 'stride1', 'pass', 'stride2', 'stride2', 'pass']
  )[i]
  let x = (center ? 1005 : 375) + [3, -13, -10, 10, -7, -6][i]
  let y = center ? 927 : 977,
    h = (center ? 822 : 876) + [3, -12, 12, 2, -14, 13][i]
  let ax = id === 'pass' || id === 'to2' ? 0.42 : 0.51
  let px = x + ((0.3 - ax) * atlas[id][3] * h) / atlas[id][4]
  let py = y - h * 0.76
  let drift = n >= 4291 ? n - 4291 : t
  let a = (t % 24) / 24
  ripple(x - 20, y - 2, 248, a)
  draw(id, x, y, h, [0.02, 0.008, -0.014, -0.008, 0.012, -0.019][i], ax, 1)
  if (n >= 4291 || !center)
    for (let k = 0; k < 3; k++) {
      let b = (drift + 23 * k) % 68
      if (b > drift) continue
      let r = clamp(b / 13) * (k === 1 ? 61 : 36) + 8
      bubble(g, px - r - b * 5.9, py - b * 2.7 - 43 * sin(b / 19), r)
    }
  let x1 = (center ? 1463 : 1434) + (center ? 0 : 94 * sin(t / 22)),
    y1 = y - (center ? 84 : 96) - 116 * abs(sin((t * PI) / 24))
  if (n >= 4291) {
    const run = ease((n - 4291) / 86)
    x1 = 1463 - 972 * run
    y1 += 32 * sin(PI * run)
  }
  pet(x1, y1 - 31, center ? 239 : 268, -0.09 + 0.114 * sin((t * PI) / 12), n, -1.31, 'hop')
  ripple(x1, y, 115, a)
}
function comic() {
  let box = (x, y, w, h, ang, color, cb) =>
    at(x, y, ang, 1, () => {
      clip(0, 0, w, h, () => {
        g.fillStyle = color
        g.fillRect(0, 0, w, h)
        cb()
      })
      g.strokeStyle = ink
      g.lineWidth = 5
      g.strokeRect(0, 0, w, h)
    })
  box(183, 79, 841, 478, -0.013, '#fff4d9', () => {
    bust('blow', 653, 719, 831, 0.016 * sin(0.13 * t))
    let a = (t % 62) / 62,
      r = 56 + 120 * ease(a * 3)
    bubble(g, 235 - r - 250 * ease((a - 0.5) * 2), 288 - 184 * ease(a), r)
    bubble(g, 168, 92, 23)
  })
  if (n >= 4128)
    box(1096, 407, 648, 450, 0.013, '#bbebe8', () => {
      let a = (t % 36) / 36
      ripple(315, 399, 245, a)
      pet(
        323 + 85 * cos(PI * a),
        251 - 56 * sin(PI * a),
        333,
        -0.1 + 0.13 * cos(PI * a),
        n,
        -1.27,
        'hop',
      )
      for (let j of [-1, 1]) bubble(g, 321 + 209 * j, 175 + j * 73 - 60 * a, 36)
    })
}
function closer() {
  const a = n - 4399
  let name = a < 3 ? 'side' : a < 6 ? 'look' : a < 10 ? 'wow' : a < 14 ? 'wink' : 'final'
  const q = 1 - ease(a / 26)
  bust(
    name,
    960 + 33 * q,
    1360 + 58 * q,
    1397,
    0.08 * q,
    1,
    a < 14 ? false : a < 19 ? 'i' : a < 24 ? 'u' : 'A',
  )
  if (a >= 13)
    for (let i of [-1, 1]) {
      star(947 + i * 686, 259, 46 + 17 * q, gold, -0.14)
      star(946 + i * 774, 323, 21, 'white')
    }
  english(n, 4401)
}
function frame(no) {
  n = no
  shot = cut(n)
  t = n - shot.start
  g.save()
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.imageSmoothingQuality = 'high'
  fill(n >= 2437 && n < 2958 ? blush : n >= 3152 && n < 3203 ? cream : bg)
  if (n < 387) opening()
  else if (n < 698) hug()
  else if (n < 724) flash()
  else if (n < 750) leap()
  else if (n < 993) danceShot()
  else if (n < 1243) swingShot()
  else if (n < 1469) skyline()
  else if (n < 1489) {
    if (n < 1475) draw('up', 960, 99, 1890, 0, 0.5, 0)
    else bust('wow', 960, 1222, 1200, -0.04)
    english(n, 1470)
  } else if (n < 1739) letters()
  else if (n < 1979) credit()
  else if (n < 2350) rain()
  else if (n < 2437) spinIn()
  else if (n < 2466) leap()
  else if (n < 2717) cutins()
  else if (n < 2958) side()
  else if (n < 3152) petals()
  else if (n < 3203) {
  } else if (n < 3448) experiment()
  else if (n < 3571) roof()
  else if (n < 3683) blowing()
  else if (n < 3702) hug()
  else if (n < 3934) danceShot()
  else if (n < 4056) walk()
  else if (n < 4190) comic()
  else if (n < 4399) walk()
  else closer()
  musicType(g, n)
  g.restore()
  return page
}
module.exports = { frame, ready, shots, cut, dance }
