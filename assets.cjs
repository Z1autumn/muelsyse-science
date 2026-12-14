// Private media live outside the code tree, or under the ignored local/ folder.
const fs = require('node:fs')
const path = require('node:path')
const atlas = require('./atlas.json')
const timing = require('./timing.json')
const base = path.resolve(process.env.MV_ASSETS || path.join(__dirname, 'local'))
const sheet = (name) => path.join(base, 'art', name + '.png')
const audio = path.join(base, 'music.m4a')
const subtitles = path.join(base, 'subs.json')
const names = [...new Set(Object.values(atlas).map((row) => row[0]))]

function captions() {
  if (!fs.existsSync(subtitles)) return timing.map((c) => ({ ...c, text: '' }))
  const data = JSON.parse(fs.readFileSync(subtitles, 'utf8').replace(/^\uFEFF/, ''))
  if (!Array.isArray(data) || data.length !== timing.length)
    throw Error('Expected one line for each row in timing.json')
  return timing.map((c, i) => {
    const input = data[i]
    if (typeof input === 'string') return { ...c, text: input }
    if (!input || c.start !== input.start || c.end !== input.end || typeof input.text !== 'string')
      throw Error('Subtitle timing mismatch at row ' + (i + 1))
    return { ...c, text: input.text }
  })
}

async function check({ sound = true } = {}) {
  const sharp = require('sharp')
  const missing = names.filter((k) => !fs.existsSync(sheet(k))).map((k) => 'art/' + k + '.png')
  if (sound && !fs.existsSync(audio)) missing.push('music.m4a')
  if (missing.length)
    throw Error(
      'Missing in ' +
        base +
        ': ' +
        missing.join(', ') +
        '\nUse npm run demo without media. See docs/process.md for a full build.',
    )
  for (const k of names) {
    const info = await sharp(sheet(k)).metadata()
    if (info.format !== 'png' || !info.hasAlpha) throw Error(k + '.png needs a transparent channel')
    for (const [id, [key, x, y, w, h]] of Object.entries(atlas)) {
      if (key === k && (x < 0 || y < 0 || w <= 0 || h <= 0 || x + w > info.width || y + h > info.height))
        throw Error('Crop exceeds ' + k + '.png: ' + id)
    }
  }
  captions()
}
module.exports = { base, sheet, audio, subtitles, names, captions, check }
