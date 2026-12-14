// サイエンス / lyric lettering. Positions are in a 1920 × 1080 field at 24 fps.
// Each line is typeset once. Concurrent lines keep their original timing.
const { createCanvas } = require('@napi-rs/canvas')
const captions = require('./assets.cjs').captions()
const frames = Array.from({ length: 4512 }, () => [])
const family =
  '"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP","Noto Serif JP","Noto Serif SC","Yu Gothic","MS Gothic"'
const navy = '#172839'
const cream = 'rgba(255,253,240,.97)'

// Positions indicate the centre of a line except for columns with a top coordinate.
// A panel is [padding along the line, padding across the line, opacity].
const h = (x, y, size, width, edge = 0, panel) => ({ x, y, size, width, edge, panel })
const v = (x, y, size, pitch, edge = 0, panel) => ({ x, y, size, pitch, edge, panel, vertical: true })
const top = (x, t, size, pitch, edge = 0, panel) => ({ ...v(x, 0, size, pitch, edge, panel), t })
const lyricStrip = (size, width) => h(960, 540, size, width, 0, [14, 13, 0.84])
const layouts = {
  8: v(960, 540, 51, 59, 0, [90, 96, 0.86]),
  23: [h(471, 540, 49, 313, 3), h(1449, 540, 49, 263, 3)],
  68: [h(471, 540, 49, 367, 3), h(1449, 540, 49, 209, 3)],
  136: v(125, 535, 47, 51, 3.6),
  196: v(125, 495, 47, 51, 3.6),
  268: [h(535, 594, 47, 562), h(1400, 594, 47, 614)],
  387: top(1512, 278, 47, 51, 3.7),
  442: top(408, 278, 47, 51, 3.7),
  461: h(960, 125, 75, 1360, 5.7),
  521: top(1704, 129, 48, 52, 0, [55, 53, 0.8]),
  564: top(216, 241, 48, 52, 0, [55, 53, 0.8]),
  625: lyricStrip(56, 1007),
  724: h(960, 540, 213, 1544, 9),
  750: [top(1809, 69, 59, 63, 3.5), top(111, 69, 59, 63, 3.5)],
  873: [top(1809, 69, 59, 63, 3.5), top(111, 69, 59, 63, 3.5)],
  993: h(960, 540, 342, 719, 9),
  1001: v(960, 540, 52, 56, 4.2),
  1057: v(960, 540, 52, 56, 4.2),
  1116: lyricStrip(109, 1740),
  1182: lyricStrip(109, 1740),
  1243: top(1795, 95, 46, 51, 3.6),
  1296: top(1679, 95, 46, 51, 3.6),
  1353: top(241, 95, 46, 51, 3.6),
  1413: top(125, 95, 46, 51, 3.6),
  1979: v(265, 540, 48, 52, 3.6),
  2038: v(265, 540, 48, 52, 3.6),
  2104: h(960, 889, 49, 630),
  2155: h(960, 889, 49, 880),
  2236: top(234, 158, 54, 60),
  2272: top(1750, 108, 53, 59, 3.7),
  2307: top(170, 108, 53, 59, 3.7),
  2350: v(960, 540, 45, 49, 0, [34, 42, 0.85]),
  2437: h(960, 526, 206, 1556, 9),
  2466: h(960, 896, 104, 1738, 7.4),
  2530: h(960, 896, 109, 1738, 7.4),
  2590: h(960, 896, 104, 1738, 7.4),
  2656: h(960, 896, 109, 1738, 7.4),
  2709: v(382, 540, 343, 379, 9),
  2717: top(1796, 111, 50, 55, 3.6),
  2774: top(1796, 111, 50, 55, 3.6),
  2834: lyricStrip(109, 1727),
  2897: lyricStrip(109, 1727),
  2957: top(1795, 77, 50, 55, 3.8),
  3021: top(1795, 77, 50, 55, 3.8),
  3084: top(1795, 77, 50, 55, 3.8),
  3146: v(960, 540, 55, 59, 4.1),
  3683: h(960, 220, 121, 480, 7.2),
  3702: h(960, 1020, 53, 825, 3.4),
  3758: h(960, 1020, 53, 615, 3.4),
  3811: h(960, 1020, 53, 729, 3.4),
  3877: h(960, 1020, 53, 541, 3.4),
  3934: top(1794, 65, 47, 52, 4.1),
  4004: top(1794, 65, 47, 52, 4.1),
  4056: h(960, 1013, 50, 742, 3.6),
  4128: h(960, 1013, 50, 531, 3.6),
  4190: h(960, 1013, 50, 422, 3.6),
  4228: h(960, 1013, 50, 682, 3.6),
  4296: h(960, 1013, 50, 1155, 3.6),
}

function setLine(text, style) {
  const { vertical, size, pitch, width, edge, panel } = style
  const glyphs = Array.from(text)
  const advance = glyphs.map((ch) => (ch === ' ' ? 0.51 : ch === '　' ? 0.84 : 1))
  const units = advance.reduce((a, b) => a + b, 0)
  const step = vertical ? pitch : units <= 1 ? 0 : (width - size) / (units - 1)
  const length = (units - 1) * step + size
  const along = length + (panel ? panel[0] * 2 : 0),
    across = size + (panel ? panel[1] * 2 : 0)
  const over = Math.ceil(size * 0.24 + edge)
  const w = Math.ceil((vertical ? across : along) + 2 * over)
  const h = Math.ceil((vertical ? along : across) + 2 * over)
  const canvas = createCanvas(w, h),
    g = canvas.getContext('2d')
  g.translate(w / 2, h / 2)
  if (panel) {
    const pw = vertical ? across : along,
      ph = vertical ? along : across
    g.fillStyle = 'rgba(255,254,249,' + panel[2] + ')'
    g.fillRect(-pw / 2, -ph / 2, pw, ph)
  }
  g.font = '600 ' + size + 'px ' + family
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = navy
  g.strokeStyle = cream
  g.lineWidth = edge || 1
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const m = g.measureText('日'),
    baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  let cursor = -units / 2
  for (let i = 0; i < glyphs.length; i++) {
    const ch = glyphs[i],
      u = advance[i],
      d = (cursor + u / 2) * step
    cursor += u
    if (/\s/u.test(ch)) continue
    const mark = /[？！]/u.test(ch),
      small = vertical && /[ゃゅょぁぃぅぇぉっャュョァィゥェォッ]/u.test(ch)
    let x = vertical ? 0 : d,
      y = (vertical ? d : 0) + baseline
    if (mark || small) {
      const gm = g.measureText(ch)
      x += (gm.actualBoundingBoxLeft - gm.actualBoundingBoxRight) / 2
      y += (gm.actualBoundingBoxAscent - gm.actualBoundingBoxDescent) / 2 - baseline
      if (small) {
        x += size * 0.085
        y -= size * 0.068
      }
    }
    // A fixed, very light hand-set cadence. Never jitter between video frames.
    const ph = i * 4.33 + ch.codePointAt(0) * 0.075
    g.save()
    g.translate(x + size * 0.011 * Math.sin(ph), y + size * 0.012 * Math.cos(ph))
    g.rotate((size > 85 ? 0.021 : 0.015) * Math.sin(ph + 0.8))
    if (edge) g.strokeText(ch, 0, 0)
    g.fillText(ch, 0, 0)
    g.restore()
  }
  const cy = style.t == null ? style.y : style.t + length / 2
  return { canvas, x: Math.round(style.x - w / 2), y: Math.round(cy - h / 2) }
}

const indices = new Map()
for (const { start, end, text, vector } of captions) {
  if (vector) continue
  const count = indices.get(start) || 0,
    rule = layouts[start]
  indices.set(start, count + 1)
  if (!text.trim()) continue
  const style = Array.isArray(rule) ? rule[count] : rule
  if (!style) throw Error('Missing lyric layout at frame ' + start)
  const line = setLine(text, style)
  // The source has a one-frame double exposure where the two layouts cross.
  // Start the new column at the cut so that it clears the previous horizontal line.
  for (let n = start === 2957 ? 2958 : start; n < end; n++) frames[n].push(line)
}
module.exports = function (ctx, n) {
  const active = frames[n]
  if (!active?.length) return
  ctx.save()
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
  ctx.shadowColor = 'transparent'
  for (const { canvas, x, y } of active) ctx.drawImage(canvas, x, y)
  ctx.restore()
}
