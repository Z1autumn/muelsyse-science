// Show the actual lip renderer on a blank colour swatch, without a portrait.
const { createCanvas } = require('@napi-rs/canvas')
const fs = require('node:fs'),
  path = require('node:path')
const song = require('../song.cjs')
const [x, y, , , angle, skin] = require('../lips.json').look
const flat = createCanvas(512, 512),
  base = flat.getContext('2d')
base.fillStyle = skin
base.fillRect(0, 0, 512, 512)
const samples = [758, 1158, 904, 2581, 895, 997, 2715, 919]
const card = createCanvas(1040, 356),
  g = card.getContext('2d')
g.fillStyle = '#fffaf1'
g.fillRect(0, 0, card.width, card.height)
g.textAlign = 'center'
g.textBaseline = 'middle'
for (const [i, n] of samples.entries()) {
  const cx = (i % 4) * 260 + 130,
    cy = Math.floor(i / 4) * 178 + 67
  g.fillStyle = skin
  g.beginPath()
  g.roundRect(cx - 121, cy - 58, 242, 116, 12)
  g.fill()
  g.save()
  g.translate(cx, cy)
  g.scale(3.15, 3.15)
  g.rotate(-angle)
  g.translate(-x, -y)
  song.mouth(g, 'look', n, flat)
  g.restore()
  const cue = song.keys.find(([at]) => at === n)
  g.fillStyle = '#214046'
  g.font = 'bold 23px monospace'
  g.fillText(cue[1] + '  /  f' + n, cx, cy + 81)
}
const out = path.join(__dirname, '../out')
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'mouths.png'), card.toBuffer('image/png'))
console.log('out/mouths.png')
