const { Path2D } = require('@napi-rs/canvas')
const PI = Math.PI,
  T = PI * 2,
  { sin, cos } = Math
const ink = '#263440',
  blue = '#36bdae',
  yellow = '#ffcd51',
  white = '#fffdf4',
  leaf = '#b4cd39'
module.exports = (g) => {
  function path(d, f = null, c = ink, w = 4) {
    const p = typeof d === 'string' ? new Path2D(d) : d
    if (f) {
      g.fillStyle = f
      g.fill(p)
    }
    if (c && w > 0) {
      g.strokeStyle = c
      g.lineWidth = w
      g.stroke(p)
    }
  }
  function oval(x, y, a, b, f, c = null, w = 3, r = 0) {
    g.beginPath()
    g.ellipse(x, y, a, b, r, 0, T)
    if (f) {
      g.fillStyle = f
      g.fill()
    }
    if (c) {
      g.lineWidth = w
      g.strokeStyle = c
      g.stroke()
    }
  }
  function at(x, y, r, z, fn) {
    g.save()
    g.translate(x, y)
    g.rotate(r)
    g.scale(z, z)
    fn()
    g.restore()
  }
  function sprout(x, y, z, r = 0) {
    at(x, y, r, z, () => {
      path(
        'M-4 32Q-4 11 -10 4C-64 10 -92 -56 -49 -51Q-13 -48 0 -13Q9 -48 49 -51C90 -56 66 11 10 5Q6 17 5 32Z',
        leaf,
        ink,
        3,
      )
      path('M-42 -33Q-28 -30 -22 -20', null, '#eff686', 5)
    })
  }
  function bag(x, y, h, a = 0) {
    at(x, y, 0, h / 250, () => {
      let s = sin(a),
        c = cos(a)
      g.scale(0.43 + 0.57 * Math.abs(c), 1)
      path('M-53 -60Q-66 -125 -15 -122L19 -122Q64 -121 53 -60', '#424550', ink, 6)
      path('M-34 -66L-34 -92Q-35 -105 -21 -105L20 -105Q36 -104 35 -92L34 -66', '#d6f4ec', ink, 4)
      path(
        'M-132 -72Q-130 -86 -110 -85L108 -85Q131 -85 132 -68L133 97Q133 117 115 118L-108 121Q-132 119 -132 104Z',
        '#434650',
        ink,
        5,
      )
      g.translate(20 * s, 0)
      g.scale(1 - 0.23 * Math.abs(s), 1)
      path('M-108 -78L109 -78L108 95L-109 99Z', '#fff9ed', ink, 4)
      path('M-108 -17L108 -17', null, ink, 3)
      if (c > 0) {
        for (let j of [-77, 77]) at(j, -20, 0, 1, () => path('M-12 -20L12 -20V25H-12Z', yellow, ink, 3))
        sprout(0, 57, 0.55)
      } else path('M-50 17L49 16L47 45L-50 49Z', '#dfe4db', ink, 2)
    })
  }
  function spark(x, y, r, col = white, rot = 0) {
    if (r <= 0) return
    at(x, y, rot, r / 30, () => path('M0 -37Q5 -4 30 0Q3 4 0 37Q-5 4 -30 0Q-6 -3 0 -37Z', col, null))
  }
  function ripple(x, y, w, t) {
    if (t < 0 || t >= 1) return
    g.save()
    g.globalAlpha *= 1 - t
    oval(x, y, w * (0.26 + t * 0.74), w * (0.26 + t * 0.74) * 0.14, null, '#ffffff', 5)
    oval(x, y + 3, w * (0.17 + t * 0.65), w * (0.17 + t * 0.65) * 0.13, null, '#439cae', 2)
    g.restore()
  }
  function flecks(x, y, h, t) {
    for (let i = 0; i < 8; i++) {
      let a = i * 0.7854 + 0.3,
        rad = h * (0.45 + t * 0.33)
      at(x + cos(a) * rad, y + sin(a) * rad, a, h / 500, () => {
        if (t >= 0 && t < 1) oval(0, 0, 38 * (1 - t), 9 * (1 - t), i % 2 ? '#fffff6' : yellow)
      })
    }
  }
  // Original chunky katakana. Anchor points on the glyph contour also serve as footholds.
  const chars = [
    'M163 537L156 392L279 382L289 527L376 522L369 385L496 393L502 521L581 518L586 657L497 657Q493 864 321 955L234 848Q355 797 371 661L293 665L293 763L166 764L167 669L73 675L67 541Z',
    'M532 726Q692 654 807 503L917 604Q837 684 797 719L807 975L674 968L671 796L597 843Z',
    'M889 690L899 568L1188 566L1184 694L1112 694L1118 840L1227 845L1222 963L866 955L862 840L990 839L988 690Z',
    'M1258 548L1412 604L1376 711L1222 652ZM1226 838Q1385 803 1459 653L1543 733Q1488 916 1285 974Z',
    'M1510 545L1800 521Q1828 637 1759 767Q1820 799 1884 884L1793 970Q1730 875 1689 850Q1635 919 1553 959L1489 849Q1648 784 1666 665L1523 674Z',
  ].map((d) => new Path2D(d))
  function title(n) {
    const beat = [1489, 1524, 1554, 1584, 1613, 1646, 1676, 1708].findLastIndex((i) => n >= i)
    const t = n - [1489, 1524, 1554, 1584, 1613, 1646, 1676, 1708][beat]
    for (let i = 0; i < 5; i++) {
      let p = chars[i]
      g.save()
      const k = [0, 1, 2, 4][beat % 4] === i ? (t < 3 ? 9 : t < 6 ? -5 : 0) : 0
      g.translate(0, k)
      path(p, '#28baa9', ink, 6)
      g.save()
      g.clip(p)
      for (let j = 0; j < 14; j++) {
        let a = n * 0.04 + j * 1.4,
          b = j * 146
        oval(b, 911 + sin(a) * 42, 130, 97, '#169b9e')
        oval(b + 15, 751 + sin(a) * 103, 5 + (j % 3) * 5, 5 + (j % 3) * 5, '#ffffff66')
      }
      g.restore()
      path(p, null, ink, 5)
      g.restore()
    }
    for (let [x, y] of [
      [180, 432],
      [407, 420],
      [813, 562],
      [981, 594],
      [1272, 578],
      [1564, 567],
    ])
      oval(x, y, 23, 8, '#ccf9e9', null, 0, x === 813 ? -0.81 : -0.17)
  }
  function english(n, base) {
    const t = n - base
    const str = 'science!'
    const width = base === 1470 ? 163 : 190
    const s = n >= 4424 ? 0 : Math.sin(t / 3.5) * 0.12
    g.save()
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 224px "Comic Sans MS",Arial'
    for (let [j, c] of [...str].entries()) {
      const tt = t - j * 0.78
      if (tt < 0) continue
      const a = Math.min(1, tt / 3)
      const off = n >= 4424 ? 0 : Math.sin(0.45 * tt) * 22
      at(
        960 + (j - 3.5) * width,
        800 + off + 90 * (1 - a),
        [-0.18, 0.12, -0.18, 0.03, -0.1, 0.13, -0.04, 0.15][j] + s,
        Math.min(1, a) * (1 + Math.max(0, 1 - tt / 10) * 0.16),
        () => {
          g.lineWidth = 11
          g.strokeStyle = ink
          g.strokeText(c, 0, 0)
          g.fillStyle = j === 7 ? yellow : j % 2 ? '#ebffed' : '#f8fffc'
          g.fillText(c, 0, 0)
        },
      )
    }
    g.restore()
  }
  return { path, at, oval, bag, star: spark, ripple, flecks, title, english, sprout }
}
