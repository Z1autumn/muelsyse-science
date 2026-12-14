const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { pipeline } = require('node:stream/promises')
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const { frame, ready } = require('./scenes.cjs')
const { cells, F } = require('./timeline.cjs')
const assets = require('./assets.cjs')
const out = path.join(__dirname, 'out'),
  cache = path.join(out, 'frames')
const png = (n) => path.join(cache, 'f' + n + '.png')
const ff = process.env.FFMPEG_EXE || 'ffmpeg'
const [action, lo, hi] = process.argv.slice(2)
const W = 1920,
  H = 1080
sharp.concurrency(2)
sharp.cache(false)

async function init(sound) {
  await assets.check({ sound })
  await ready()
}

function raster(n, width = W) {
  const pixels = Buffer.from(frame(n).data())
  let image = sharp(pixels, { raw: { width: W, height: H, channels: 4 } }).removeAlpha()
  if (width !== W) image = image.resize(width)
  return image.png({ compressionLevel: 1, adaptiveFiltering: false }).toBuffer()
}

// A held drawing is rendered once, then written once per displayed frame.
// The generator waits for FFmpeg via pipeline. No frame directory in stream mode.
async function* images(mode) {
  if (mode === 'demo') {
    for (let n = 1739; n < 1979; n++) yield await raster(n, 960)
    return
  }
  for (let i = 0; i < cells.length - 1; i++) {
    const n = cells[i]
    const image = mode === 'encode' ? await fs.promises.readFile(png(n)) : await raster(n)
    if (mode === 'cache') await fs.promises.writeFile(png(n), image)
    for (let t = n; t < cells[i + 1]; t++) yield image
    if (i % 250 === 0) console.log('drawing ' + (i + 1) + ' / ' + (cells.length - 1))
  }
}

async function encode(mode) {
  const demo = mode === 'demo'
  if (!demo) {
    if (mode === 'encode') {
      const missing = cells.slice(0, -1).find((n) => !fs.existsSync(png(n)))
      if (missing != null)
        throw Error('Missing cached drawing f' + missing + '.png. Run npm run film:cache first.')
      if (!fs.existsSync(assets.audio)) throw Error('Missing music.m4a')
    } else await init(true)
  }
  if (mode === 'cache') fs.mkdirSync(cache, { recursive: true })
  const target = path.join(out, demo ? 'demo.mp4' : 'science.mp4')
  const audio = demo
    ? ['-an']
    : ['-i', assets.audio, '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'copy', '-t', '188']
  const options = [
    '-nostdin',
    '-hide_banner',
    '-loglevel',
    'error',
    '-xerror',
    '-y',
    '-f',
    'image2pipe',
    '-framerate',
    '24',
    '-vcodec',
    'png',
    '-i',
    'pipe:0',
    ...audio,
    '-map_metadata',
    '-1',
    '-vf',
    'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v',
    'libx264',
    '-threads',
    '6',
    '-crf',
    '15',
    '-g',
    '72',
    '-preset',
    'veryfast',
    '-colorspace',
    'bt709',
    '-color_trc',
    'bt709',
    '-color_primaries',
    'bt709',
    '-video_track_timescale',
    '24000',
    '-movie_timescale',
    '48000',
    '-movflags',
    '+faststart',
    target,
  ]
  const proc = spawn(ff, options, { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true })
  const end = once(proc, 'close').catch((err) => err)
  let streamError
  try {
    await pipeline(images(mode), proc.stdin)
  } catch (err) {
    streamError = err
  }
  const status = await end
  if (status instanceof Error) throw status
  if (streamError) throw streamError
  if (status[0] !== 0) throw Error('FFmpeg failed ' + status)
  console.log(target)
}

async function main() {
  fs.mkdirSync(out, { recursive: true })
  if (['film', 'cache', 'encode', 'demo'].includes(action)) return encode(action)
  if (action === 'still') {
    const n = Number(lo ?? 1740)
    if (!Number.isInteger(n) || n < 0 || n >= F) throw Error('Supply a frame number from 0 to 4511')
    if (n < 1739 || n >= 1979) await init(false)
    const file = path.join(out, 'still-' + n + '.png')
    await fs.promises.writeFile(file, await raster(n))
    return console.log(file)
  }
  if (action === 'range') {
    const a = Number(lo),
      b = Number(hi)
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a >= b || b > F)
      throw Error('Usage: node render.cjs range START END')
    await init(false)
    fs.mkdirSync(cache, { recursive: true })
    for (let i = 0; i < cells.length - 1; i++) {
      const n = cells[i]
      if (n < b && cells[i + 1] > a) await fs.promises.writeFile(png(n), await raster(n))
    }
    return
  }
  if (action === 'proof') {
    await init(false)
    const pick = [
      48, 148, 198, 409, 550, 764, 955, 1345, 1536, 1740, 1891, 2245, 2444, 2717, 2913, 2976, 3221, 3399,
      3564, 3668, 3781, 3953, 4174, 4455,
    ]
    const layers = []
    for (let i = 0; i < pick.length; i++)
      layers.push({
        input: await raster(pick[i], 384),
        left: (i % 4) * 384,
        top: Math.floor(i / 4) * 216,
      })
    const file = path.join(out, 'proof.png')
    await sharp({ create: { width: 1536, height: 1296, channels: 3, background: 'white' } })
      .composite(layers)
      .png()
      .toFile(file)
    return console.log(file)
  }
  throw Error('Choose demo, still, proof, film, cache, range or encode')
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
