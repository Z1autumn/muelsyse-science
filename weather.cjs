const { Path2D } = require('@napi-rs/canvas')
const K = '#36323a',
  skin = '#ffe7d9',
  warm = '#f6c5b1',
  white = '#fffaf1',
  seam = '#5f5b60'
const clamp = (x) => Math.max(0, Math.min(1, x))
module.exports = function weather(c, n, pet) {
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const f = n - 2236,
    t = f / 24,
    touch = clamp((f - 6) / 8) * clamp((28 - f) / 8),
    p = clamp((f - 14) / 12)
  const draw = (d, fill, line = K, w = 4.5) => {
    const p = typeof d === 'string' ? new Path2D(d) : d
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (line) {
      c.strokeStyle = line
      c.lineWidth = w
      c.stroke(p)
    }
  }
  const rect = (x, y, w, h, r, fill, stroke = K, lw = 3) => {
    const path = new Path2D()
    path.roundRect(x, y, w, h, r)
    draw(path, fill, stroke, lw)
  }
  const dot = (x, y, r, color, stroke = null, w = 3) => {
    const path = new Path2D()
    path.arc(x, y, r, 0, 2 * Math.PI)
    draw(path, color, stroke, w)
  }
  function sun(x, y, s) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    dot(0, 0, 33, '#ffcc54', K, 3)
    draw('M-23 0 Q-20 -16 -6 -21', null, '#fff3ae', 6)
    c.rotate(t * 0.5)
    for (let i = 0; i < 8; i++) {
      draw('M0 -45 L0 -55', null, '#e79336', 6)
      c.rotate(Math.PI / 4)
    }
    c.restore()
  }
  function cloud(x, y, s, rain) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    draw('M-27 18C-62 17 -56 -25 -30 -21C-23 -62 36 -50 35 -19C69 -15 55 19 34 18Z', '#fffdf7', K, 3.8)
    if (rain)
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(i * 25 - 24, 23 + ((Math.floor(f / 2) * 3 + i * 8 + 64) % 18))
        draw('M0 0L-5 11', null, '#398caa', 5)
        c.restore()
      }
    c.restore()
  }
  // Palm and fingers mostly hidden behind the handset.
  draw('M439 1100 Q796 454 1929 232 L1932 1100Z', '#bce6e0', null)
  c.translate(0, 3 * Math.sin(t * 3.8) + touch * 5)
  draw(
    'M1129 952 C1103 866 1040 710 1065 604 Q1070 568 1092 543 L1269 477 L1470 369 Q1496 358 1509 381 Q1523 417 1484 437 Q1538 420 1543 456 Q1550 493 1512 514 Q1558 504 1560 535 Q1562 569 1528 587 L1450 788 Q1428 881 1377 909 L1388 1008Z',
    skin,
  )
  draw('M1104 736Q1149 836 1292 868L1384 879L1359 984L1218 973Z', warm, null)
  draw('M1100 1015L1092 930 Q1225 886 1399 965 L1385 1090Z', '#45414a')
  draw('M1096 945Q1175 917 1278 940', null, '#66616a', 5)
  draw('M978 1127L1001 1032Q1007 1009 1045 1001Q1155 953 1325 998Q1382 1016 1485 1132Z', white)
  draw('M1004 1086L1016 1036 Q1089 990 1229 994Q1097 1020 1072 1106Z', '#e8e5dd', null)
  draw('M1008 1030 Q1067 990 1163 986M1303 1001Q1354 1039 1361 1087', null, seam, 3)
  // The stuffed bunny gives the forecast.
  c.save()
  c.translate(1327, 552)
  c.rotate(-0.277)
  rect(-226, -330, 434, 704, 47, '#81bda9', K, 5)
  rect(-231, -197, 8, 63, 3, '#f9da72', K, 3)
  rect(-231, -108, 8, 63, 3, '#f9da72', K, 3)
  rect(-212, -346, 426, 701, 42, '#363840', K, 5)
  rect(-194, -328, 390, 665, 31, '#fffcf2', K, 3)
  rect(-74, -336, 148, 35, 17, '#363840', null)
  rect(-34, -321, 66, 5, 2, '#898894', null)
  dot(49, -318, 6, '#515560')
  for (let i = 0; i < 4; i++) rect(-164 + i * 12, -287 - i * 4, 7, 8 + 4 * i, 2, K, null)
  rect(121, -304, 43, 19, 4, null, K, 2.8)
  rect(125, -300, 30, 11, 2, '#72b9a2', null)
  rect(165, -298, 4, 7, 1, K, null)
  rect(-171, -263, 343, 267, 24, f < 14 ? '#c4ebe9' : '#d6f3eb', K, 3)
  if (f < 14) {
    cloud(92, -182, 0.98, true)
  } else {
    sun(88, -180, 1.01 + 0.13 * Math.sin(p * Math.PI))
    cloud(111, -144, 0.66, false)
  }
  pet(
    -51,
    -120 + 3 * Math.sin(5 * t),
    245,
    f < 14 ? -0.1 : 0.087,
    n,
    0,
    f < 14 ? 'stand' : 'wave',
    f < 14 ? 'rain' : 'wink',
  )
  dot(-132, -206, 8, '#f7fffa')
  dot(-106, -185, 5, '#f7fffa')
  dot(121, -61, 9, '#fffef7')
  // Three weather symbols, plus the day's temperature curve.
  if (f < 14) rect(-167, 24, 99, 144, 17, '#d8f3f1', null)
  else rect(67, 24, 99, 144, 17, '#ffebbc', null)
  cloud(-117, 75, 0.67, true)
  cloud(0, 83, 0.69, false)
  sun(117, 77, 0.63)
  c.font = 'bold 29px Arial, sans-serif'
  c.fillStyle = K
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, label] of ['16°', '18°', '23°'].entries()) c.fillText(label, (i - 1) * 117, 137)
  rect(-168, 189, 335, 98, 19, '#e3f5ee', K, 2.5)
  draw('M-143 258Q-100 243 -64 248T15 233Q55 209 93 218L143 205', null, '#4fa9a9', 4)
  for (const [x, y] of [
    [-141, 258],
    [-64, 248],
    [15, 233],
    [93, 218],
    [142, 205],
  ])
    dot(x, y, 6, white, '#3d7779', 2.5)
  rect(-57, 309, 114, 6, 3, K, null)
  if (p > 0 && p < 1) {
    c.globalAlpha = 1 - p
    dot(117, 77, 22 + 55 * p, null, '#fca051', 6)
  }
  c.restore()
  draw(
    'M1093 816 Q1076 758 1093 682 Q1102 639 1099 576C1097 545 1125 535 1144 569 Q1184 630 1168 711 Q1160 741 1174 786 Q1185 818 1173 847',
    skin,
  )
  draw('M1164 702Q1150 724 1160 786Q1169 831 1152 837L1171 844Q1182 811 1163 758Z', warm, null)
  draw('M1101 589C1096 551 1128 547 1136 588 Q1121 600 1101 589Z', '#ffdfd0', '#cb9790', 2.5)
  draw('M1143 755Q1132 736 1133 716M1125 681 Q1140 676 1147 672', null, '#d8afa1', 3)
  // Index approaches the rightmost cell. Other fingertips form a relaxed curl.
  c.save()
  c.translate(1461 + 48 * (1 - touch), 593 + 52 * (1 - touch))
  draw(
    'M264 406 Q218 355 186 349 Q147 343 86 273Q62 239 42 238Q19 231 21 216Q30 195 66 205L110 222 L37 101 Q20 73 -7 23Q-26 -10 -3 -25Q17 -40 40 -10L131 103Q151 83 178 98L213 125Q227 108 253 124L277 142Q302 137 316 155Q359 201 369 243L398 277Z',
    skin,
  )
  draw('M37 221Q53 210 100 232L120 242L107 224Q67 208 56 208Z', warm, null)
  draw('M129 103Q157 131 171 151M212 125Q221 133 233 148M275 142L289 159', null, K, 4)
  draw('M-3 1Q-9 -16 5 -16Q16 -17 26 1L33 13Q25 26 10 25Z', '#ffdecd', '#ce9b90', 2.5)
  draw('M51 78Q65 78 75 67 M97 137L114 127M108 221L125 241', null, '#d5ab9d', 3)
  draw('M229 391Q284 313 399 248 L452 303L293 462Z', '#45414a')
  draw('M240 392Q287 325 394 264', null, '#625f69', 5)
  draw('M227 455 Q329 336 451 295 L617 576L302 605Z', white)
  draw('M281 459Q349 363 460 322', null, '#ebe7de', 16)
  c.restore()
  c.restore()
}
