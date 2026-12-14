// Muelsyse as a stuffed bunny, drawn on the exposure timeline.
// Local origin at centre of head. Ear tips ~ -202, paws ~ 197, sitting toes ~ 179.
const { Path2D } = require('@napi-rs/canvas')
const { sin, cos, abs, max, min, PI } = Math
const ink = '#37292b',
  seam = '#a56749',
  fur = '#edb68b',
  shade = '#d89570',
  light = '#f9cc9e',
  cream = '#fffcf4',
  pink = '#ffe1da',
  leaf = '#c6d645',
  lemon = '#e4eb84',
  grey = '#858495',
  black = '#342f3b'
const sat = (x) => min(1, max(0, x))
module.exports = function bunnyRig(c) {
  function layer(x, y, r, sx, sy, fn) {
    c.save()
    c.translate(x, y)
    c.rotate(r)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  function shape(d, f, k = ink, w = 3) {
    const q = new Path2D(d)
    if (f) {
      c.fillStyle = f
      c.fill(q)
    }
    if (k) {
      c.strokeStyle = k
      c.lineWidth = w
      c.stroke(q)
    }
  }
  function oval(x, y, w, h, r, f, k = ink, l = 2.9) {
    c.beginPath()
    c.ellipse(x, y, w, h, r, 0, 2 * PI)
    if (f) {
      c.fillStyle = f
      c.fill()
    }
    if (k) {
      c.strokeStyle = k
      c.lineWidth = l
      c.stroke()
    }
  }
  function clip(d, fn) {
    c.save()
    c.clip(new Path2D(d))
    fn()
    c.restore()
  }
  function ear(k, yaw, C, S, wag, flop) {
    const dx = (38 - 4 * abs(S)) * k * (1 - 0.53 * abs(S)),
      y = -65 + (1 - k * S) * 3
    const tilt = k * (0.21 + 0.21 * flop + wag * (k === -1 ? 1.25 : 0.76)) - 0.17 * S
    layer(dx, y, tilt, k * (1 - 0.19 * abs(S)), 1 - 0.18 * flop, () => {
      shape('M-25 4C-34 -41 -43 -135 -2 -140C39 -145 41 -74 27 -18Q24 -4 18 10Z', fur)
      shape('M13 0Q27 -55 29 -103Q40 -70 23 -4Z', shade, null)
      if (C > 0.3) {
        layer(-8 * S * k, -4, 0, max(0.15, C), 1, () => {
          shape('M-11 -4C-16 -27 -33 -118 -2 -123C22 -128 22 -53 8 -13L1 2Z', pink, '#b06f59', 2)
          shape('M-4 -12Q-17 -82 -7 -100Q-10 -64 3 -9Z', '#edafa9', null)
        })
      } else shape('M-14 -109Q-20 -97 -20 -83', null, light, 4.2)
    })
  }
  function face(em, C, S, n) {
    const d = abs(S),
      dx = S * 78
    const blink = (n + 3) % 107 < 4 && em !== 'still'
    for (const k of [-1, 1]) {
      if (C < -0.05 || S * k > 0.87) continue
      let x = dx + k * 42 * (1 - 0.38 * d) - k * max(0, S * k) * 10,
        y = 8 + k * S * -3
      if (abs(x) > 95) continue
      layer(x, y, 0, 1 - 0.66 * max(0, k * S), 1, () => {
        oval(5 * k, 21, 13, 5, 0.05, '#f39b86', null)
        if (em === 'rain') {
          oval(0, -4, 6.5, 14, 0, ink, null)
          shape(k < 0 ? 'M-10 -24Q-5 -22 7 -29' : 'M-8 -29Q3 -22 9 -24', null, ink, 3)
        } else if (em === 'joy' || blink) {
          shape('M-11 2Q-1 -13 11 2', null, '#2b1e25', 5)
        } else if (k < 0 && em !== 'wide') {
          shape('M-12 -10L10 0L-11 11L2 0Z', '#30202a', '#30202a', 3.8)
        } else {
          shape('M-5 -26Q-1 -31 -2 -38Q2 -32 6 -25Z', '#2c2227', '#2c2227', 2)
          oval(0, 0, 11.2, 28, 0.015, '#2a2026', '#2a2026', 2.3)
          oval(0.15, 1, 7.15, 23, 0.012, '#ffd435', null)
          oval(-1, -12, 2.9, 5, 0, '#ffef9f', null)
        }
      })
    }
    if (C < -0.01 || abs(dx) > 91) return
    layer(dx, 26 + abs(S) * 2, 0, 1 - 0.44 * d, 1, () => {
      if (em === 'rain') shape('M-8 10Q0 2 9 10', null, ink, 3.1)
      else if (em === 'sleep') shape('M-7 4Q0 12 7 4', null, ink, 3)
      else {
        shape('M-11 0Q-4 4 1 0Q6 3 10 0Q12 17 2 18Q-7 19 -11 0Z', '#ffacbc', '#352129', 3.1)
        shape('M-5 10Q1 5 8 9Q5 18 0 16Q-4 15 -5 10', '#ffd3d6', null)
      }
    })
  }
  function head(C, S, em, n, flop, wag) {
    const d = abs(S)
    for (let i of S < 0 ? [-1, 1] : [1, -1]) ear(i, 0, C, S, wag, flop)
    layer(0, 0, 0, 1 - 0.04 * d, 1, () => {
      const out =
        'M-95 -5C-93 -52 -60 -82 -9 -83C45 -88 91 -60 96 -7L107 -12Q106 3 102 9L119 21L98 28Q102 34 106 36L88 42C71 68 41 77 0 78Q-63 81 -86 45L-107 39Q-102 33 -99 26L-117 19L-101 9Q-107 0 -108 -9L-95 -5Z'
      shape(out, fur)
      clip(out, () => {
        shape('M-107 21Q-55 79 25 64Q94 59 99 12L122 -6L137 98L-128 102Z', shade, null)
        shape('M-69 -46Q-54 -66 -31 -66Q-49 -61 -69 -46', light, null)
        face(em, C, S, n)
      })
      if (C > -0.3) {
        layer(S * 53, -75 + 14 * d, 0, 0.95 - 0.29 * d, 1, () => {
          shape('M-22 -1Q-23 -13 -11 -21Q-12 -16 -6 -11L3 -26Q15 -16 14 -6L22 -11L15 0', fur, ink, 2.65)
          shape('M-20 -1Q-11 9 -23 19Q-1 17 2 1', shade, seam, 1.8)
        })
      } else shape('M-2 -80Q-6 -74 -3 -71', null, seam, 1.7)
      for (let k of [-1, 1])
        layer(k * (61 - 20 * d), -65, k * (0.11 + 0.27 * flop), k, 1, () => {
          shape('M-6 2Q-10 -15 11 -26Q17 -7 4 3Q1 5 -6 2Z', leaf, ink, 2.4)
          shape('M-2 -2Q3 -10 5 -13', null, lemon, 2.7)
        })
    })
  }
  function sleeve(k, S, wave, run, theta) {
    layer(56 * k, 91, k * wave + run * 0.68 * sin(theta) * k, k, 1, () => {
      oval(36, 17, 15, 18, -0.27, fur)
      shape('M-5 -15 Q18 -22 40 -5Q31 8 31 37Q9 41 -12 23Z', cream)
      shape('M-7 20Q13 30 30 26L29 35Q8 38 -9 21', '#e0ddda', null)
      shape('M32 -8Q24 9 24 34', null, '#aaa6a5', 1.75)
    })
  }

  function body(C, S, n, pose, theta) {
    const step = pose === 'hop' ? 1 : 0,
      sit = pose === 'sit',
      d = abs(S),
      wave = pose === 'wave' ? -0.56 - 0.32 * sin(0.34 * n) : pose === 'hug' ? -0.09 : 0.08
    const near = S > 0 ? -1 : 1
    if (C > -0.25 && d > 0.37) oval(-65 * Math.sign(S), 147, 21, 20, 0, '#f6cfac')
    for (let k of [-near, near]) {
      const a = step * (0.35 + 0.76 * sin(theta) * k)
      layer(k * (33 - 11 * d), 152, a, 1, 1, () => {
        if (!sit) oval(0, 16, 23, 29, -k * 0.1, fur)
      })
    }
    const flap = 'M-46 58Q-67 91 -73 164L-52 170Q-36 136 -31 73Z'
    sleeve(-near, S, wave, step, theta)
    if (d < 0.35) sleeve(near, S, wave, step, theta)
    layer(0, 0, 0, 1 - 0.22 * d, 1, () => {
      const bodyOutline = 'M-57 60Q-72 103 -73 161L-45 170Q0 177 47 171L73 166Q75 92 48 58Z'
      shape(bodyOutline, cream)
      clip(bodyOutline, () => {
        shape('M-77 155Q-6 169 79 155L84 181H-81Z', '#9193a4', null)
        if (C > -0.2) {
          layer(72 * S, 0, 0, 0.45 + 0.55 * max(0, C), 1, () => {
            shape('M-45 58L-50 175L52 177L46 57Z', grey)
            shape('M-40 64L-1 100L39 66Z', '#f3b184', null)
            shape('M-47 74L42 128M44 77L-46 126', null, black, 14)
            shape('M-47 141Q3 151 49 141L49 170Q0 181 -48 167Z', '#6d6b7b', null)
            for (let k of [-1, 1])
              layer(0, 0, 0, k, 1, () => {
                shape('M37 61Q47 109 37 177L77 174L66 56Z', cream, ink, 2.2)
                shape('M40 90L39 175L47 173L63 85Z', lemon, null)
                shape('M58 86L45 170L54 172L65 89Z', '#868794', null)
                shape('M54 112L56 101', null, black, 3)
                shape('M32 68L73 59L55 84L64 86L39 117L43 90Z', leaf, ink, 2.2)
              })
          })
        } else {
          shape('M-67 76Q0 92 65 74L69 83Q3 105 -68 81Z', leaf, ink, 2.2)
          shape('M-53 143L-53 151M52 141V151', null, grey, 3)
          layer(-58 * S, 120, 0.03, 0.52, 0.52, () => {
            shape('M0 23L0 -1M0 4Q-30 5 -31 -17Q-10 -21 0 4Q10 -20 31 -19Q28 5 0 4Z', leaf, '#909a32', 3)
          })
        }
      })
    })
    if (C < -0.22) oval(-67 * S, 153, 20, 19, 0.1, '#ffdbbf', ink, 2.6)
    if (d >= 0.35) {
      layer(S * 51, -4, 0, 1, 1, () =>
        sleeve(near, S, 0.34 + 1.1 * d + step * 0.42 * cos(theta), step, theta),
      )
    }
    if (sit)
      for (let k of [-1, 1])
        layer(k * 37, 156, k * 0.34, k, 1, () => {
          oval(0, 0, 22, 26, 0, fur)
          oval(-1, 3, 12, 15, 0, pink, null)
        })
  }
  // Only the credit turntable uses a continuous yaw. Project each joint and
  // surface marking separately, with +z toward the viewer and +x to the right.
  function turntable(yaw) {
    // Cardinal views must sort identically on successive revolutions.
    const zero = (v) => (abs(v) < 1e-10 ? 0 : v)
    const S = zero(sin(yaw)),
      C = zero(cos(yaw)),
      near = S >= 0 ? -1 : 1,
      order = [-near, near]
    const ease = (v) => sat(v) ** 2 * (3 - 2 * sat(v))
    const proj = (x, z) => x * C + z * S
    const depth = (x, z) => z * C - x * S
    const wrap = (q) => Math.atan2(sin(q), cos(q))
    const rad = Math.hypot(73 * C, 56 * S)
    const foot = (k) => {
      const x = proj(k * 33, 9),
        z = depth(k * 33, 9)
      oval(x, 166 + 0.135 * z, 23 + 4 * S * S, 28, -k * C * 0.12, fur)
    }
    // At the side view the pompom touches the silhouette of the coat.
    const tail = () => oval(-S * (65 + 9 * S * S), 149 - 6 * C, 20, 19, 0, '#ffdbbf', ink, 2.7)
    // A sleeve is the tapered span between a shoulder cap and a cuff, not
    // a rotated front-view limb. Its mitten stays pinned to the wrist.
    function arm(k, tracing = false) {
      const x = proj(k * 55, 0),
        y = 86 - 0.08 * k * S
      const du = proj(k * 30, 20),
        dv = 27 - 5 * k * S
      const len = Math.hypot(du, dv)
      layer(x, y, Math.atan2(dv, du) - PI / 2, 1, 1, () => {
        const d =
          'M-17 1 Q-16 -13 0 -14 Q16 -13 17 1 Q21 ' +
          len * 0.53 +
          ' 21 ' +
          len +
          ' Q0 ' +
          (len + 5) +
          ' -21 ' +
          len +
          ' Q-21 ' +
          len * 0.53 +
          ' -17 1Z'
        if (tracing) {
          c.clip(new Path2D(d))
          c.rotate(PI / 2 - Math.atan2(dv, du))
          c.translate(-x, -y)
          shape(tracing, null, ink, 2.8)
          return
        }
        oval(0, len + 5, 15.6, 18, 0, fur)
        shape(d, cream)
        clip(d, () => {
          shape('M12 -5 Q13 ' + len * 0.66 + ' 5 ' + (len + 1) + ' H22 V-6Z', '#e4dedb', null)
          shape('M-22 ' + (len - 7) + ' q22 5 44 0', null, '#ada7a8', 1.9)
        })
      })
    }
    // Clip markings against the visible half of the coat cylinder.
    function coat() {
      const d = 'M-54 56 Q-72 93 -73 163 Q0 184 73 163 Q71 90 52 56Z'
      layer(0, 0, 0, rad / 73, 1, () => {
        shape(d, cream)
        clip(d, () => {
          const az = Math.atan2(56 * S, 73 * C)
          function patch(phase, poly, fill, stroke = null, lw = 2) {
            const a = wrap(az + phase)
            const p = poly.map(([x, y]) => {
              const u = max(-PI / 2, min(PI / 2, a + x))
              return [73 * sin(u), y + cos(u) * 4]
            })
            const xx = p.map((v) => v[0])
            if (max(...xx) - min(...xx) < 0.4) return
            shape('M' + p.map((t) => t.join(' ')).join('L') + 'Z', fill, stroke, lw)
          }
          shape('M-77 155Q-6 169 79 155L84 181H-81Z', '#9193a4', null)
          patch(
            0,
            [
              [-0.58, 54],
              [-0.69, 175],
              [0.69, 175],
              [0.58, 54],
            ],
            grey,
          )
          patch(
            0,
            [
              [-0.55, 62],
              [0, 96],
              [0.55, 62],
            ],
            '#f3b184',
          )
          patch(
            0,
            [
              [-0.66, 139],
              [0, 144],
              [0.66, 139],
              [0.69, 177],
              [-0.69, 177],
            ],
            '#6d6b7b',
          )
          patch(
            PI,
            [
              [-1.15, 72],
              [0, 80],
              [1.15, 72],
              [1.15, 82],
              [0, 90],
              [-1.15, 82],
            ],
            leaf,
            ink,
          )
          for (const k of [-1, 1]) {
            const front = (pts, f, l) =>
              patch(
                0,
                pts.map(([x, y]) => [x * k, y]),
                f,
                l,
              )
            front(
              [
                [-0.59, 67],
                [0.59, 117],
                [0.59, 133],
                [-0.59, 83],
              ],
              black,
            )
            front(
              [
                [0.58, 59],
                [0.52, 176],
                [0.88, 174],
                [1.06, 57],
              ],
              cream,
              ink,
            )
            front(
              [
                [0.59, 93],
                [0.56, 173],
                [0.73, 171],
                [0.88, 87],
              ],
              lemon,
            )
            front(
              [
                [0.79, 106],
                [0.69, 170],
                [0.82, 169],
                [0.95, 93],
              ],
              '#868794',
            )
            front(
              [
                [0.45, 60],
                [1.12, 56],
                [0.86, 80],
                [0.97, 83],
                [0.55, 114],
                [0.61, 88],
              ],
              leaf,
              ink,
            )
          }
          if (C < 0)
            layer(-71 * sin(az), 118, 0, -0.54 * C, 0.54, () => {
              shape(
                'M0 23L0 -1M0 4Q-30 5 -31 -17Q-10 -21 0 4Q10 -20 31 -19Q28 5 0 4Z',
                leaf,
                '#909a32',
                3,
              )
            })
        })
        shape(d, null)
      })
    }
    for (const k of order) foot(k)
    if (C >= 0) tail()
    for (const k of order) arm(k)
    coat()
    if (C < 0) tail()
    // The shoulder seam rolls inwards from the outline of the coat as
    // the nearer arm swings into view. Keep the entire sleeve opaque.
    const q = ease(abs(S) / 0.41)
    if (q >= 1) arm(near)
    else if (q > 0) {
      const side = near * Math.sign(C),
        X = (x) => side * ((x * rad) / 73 - 43 * q)
      const line = 'M' + X(54) + ' 56 Q' + X(72 - 32 * q) + ' 93 ' + X(73) + ' 163'
      clip(line + ' h' + side * 90 + ' V56Z', () => arm(near))
      arm(near, line)
    }
    // Ear roots, ear tilt and inner pink faces turn in perspective.
    for (const k of order) {
      const z = -k * S
      layer(
        proj(38 * k, -8),
        -64 + 5 * z,
        k * 0.21 * C - 0.14 * S + 0.055 * z,
        Math.hypot(C, 0.69 * S),
        1 + 0.023 * z,
        () => {
          const outside = 'M-25 4C-34 -41 -43 -135 -2 -140C39 -145 41 -74 27 -18Q24 -4 18 10Z'
          shape(outside, fur)
          clip(outside, () => {
            shape('M13 0Q27 -55 29 -103Q40 -70 23 -4Z', shade, null)
            shape('M-14 -109Q-20 -97 -20 -83', null, light, 4.2)
            if (C > 0)
              layer(25 * S, -4, 0, C, 1, () => {
                shape('M-11 -4C-16 -27 -33 -118 -2 -123C22 -128 22 -53 8 -13L1 2Z', pink, '#b06f59', 2)
                shape('M-4 -12Q-17 -82 -7 -100Q-10 -64 3 -9Z', '#edafa9', null)
              })
          })
        },
      )
    }
    // The eye nearer the viewer passes around the cheek after profile.
    layer(0, 0, 0, Math.hypot(C, 0.89 * S), 1, () => {
      const out =
        'M-95 -5C-93 -52 -60 -82 -9 -83C45 -88 91 -60 96 -7L107 -12Q106 3 102 9L119 21L98 28Q102 34 106 36L88 42C71 68 41 77 0 78Q-63 81 -86 45L-107 39Q-102 33 -99 26L-117 19L-101 9Q-107 0 -108 -9L-95 -5Z'
      shape(out, fur)
      clip(out, () => {
        shape('M-107 21Q-55 79 25 64Q94 59 99 12L122 -6L137 98L-128 102Z', shade, null)
        shape('M-69 -46Q-54 -66 -31 -66Q-49 -61 -69 -46', light, null)
        for (const k of order) {
          const u = yaw + k * 0.46,
            v = cos(u)
          if (v < 0.001) continue
          const ex = 94 * sin(u),
            ey = 8 + 2 * (v - 0.89)
          layer(ex, ey, 0, min(1, 1.14 * v), 1, () => {
            oval(5 * k, 21, 13, 5, 0.05, '#f39b86', null)
            if (k < 0) shape('M-12 -10L10 0L-11 11L2 0Z', '#30202a', '#30202a', 3.8)
            else {
              shape('M-5 -26Q-1 -31 -2 -38Q2 -32 6 -25Z', '#2c2227', '#2c2227', 2)
              oval(0, 0, 11.2, 28, 0.015, '#2a2026', '#2a2026', 2.3)
              oval(0.15, 1, 7.15, 23, 0.012, '#ffd435', null)
              oval(-1, -12, 2.9, 5, 0, '#ffef9f', null)
            }
          })
        }
        if (C > 0.001)
          layer(92 * S, 26 + 2 * S * S, 0, C, 1, () => {
            shape('M-11 0Q-4 4 1 0Q6 3 10 0Q12 17 2 18Q-7 19 -11 0Z', '#ffacbc', '#352129', 3.1)
            shape('M-5 10Q1 5 8 9Q5 18 0 16Q-4 15 -5 10', '#ffd3d6', null)
          })
      })
      shape(out, null)
      const tuft = ease(C / 0.63)
      if (tuft > 0.01)
        layer(61 * S, -76 + 18 * S * S, 0, 0.95 * tuft, tuft, () => {
          shape('M-22 -1Q-23 -13 -11 -21Q-12 -16 -6 -11L3 -26Q15 -16 14 -6L22 -11L15 0', fur, ink, 2.65)
          shape('M-20 -1Q-11 9 -23 19Q-1 17 2 1', shade, seam, 1.8)
        })
      for (const k of order) {
        const z = depth(61 * k, 13)
        layer(
          proj(61 * k, 13),
          -64 + z * 0.04,
          k * 0.11 * C - 0.11 * S,
          k * (0.66 + 0.34 * C * C),
          1,
          () => {
            shape('M-6 2Q-10 -15 11 -26Q17 -7 4 3Q1 5 -6 2Z', leaf, ink, 2.4)
            shape('M-2 -2Q3 -10 5 -13', null, lemon, 2.7)
          },
        )
      }
    })
  }
  function pet(x, y, h, r, n, yaw = 0, pose = 'stand', em = 'wink', flip = 1) {
    if (h < 1) return
    const C = cos(yaw),
      S = sin(yaw),
      theta = ((n + 1) * PI) / 12,
      run = pose === 'hop'
    let flop =
      pose === 'hug'
        ? 0.91
        : pose === 'box'
          ? 0.36
          : pose === 'sit'
            ? 0.45
            : run
              ? 0.54 + 0.27 * cos(2 * theta)
              : 0.05
    let wag = run ? 0.14 * sin(theta * 2 + 0.75) : 0.059 * sin(n * 0.21 - 0.77)
    let tilt =
      pose === 'hug'
        ? 0.016 * sin(n * 0.13)
        : pose === 'wave'
          ? 0.065 * sin(n * 0.18)
          : 0.03 * sin(n * 0.19)
    layer(x, y, r, (h / 400) * flip, h / 400, () => {
      c.lineJoin = 'round'
      c.lineCap = 'round'
      if (n >= 1739 && n < 1979) return turntable(yaw)
      body(C, S, n, pose, theta)
      layer(0, 0, tilt, 1, 1, () => head(C, S, em, n, flop, wag))
    })
  }
  return pet
}
