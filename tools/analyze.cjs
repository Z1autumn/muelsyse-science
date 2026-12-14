// Adjacent-frame measurements for a 24 fps exposure sheet.
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const { once } = require('node:events')
const path = require('node:path')
const { pipeline } = require('node:stream/promises')

const fps = 24,
  width = 320,
  height = 180,
  pixels = width * height
const header =
  'frame,seconds,mean_abs_diff,changed20,changed60,changed100,dark130,dark175,light222,corner,candidate\n'
const usage = 'node tools/analyze.cjs input.mp4 [new-file.csv]'

function measure(n, prev, cur) {
  let total = 0,
    d20 = 0,
    d60 = 0,
    d100 = 0,
    dark = 0,
    mid = 0,
    light = 0
  for (let i = 0; i < pixels; i++) {
    const value = cur[i],
      delta = Math.abs(value - prev[i])
    total += delta
    if (delta > 20) d20++
    if (delta > 60) d60++
    if (delta > 100) d100++
    if (value < 130) dark++
    if (value < 175) mid++
    if (value > 222) light++
  }
  return (
    [
      n,
      (n / fps).toFixed(6),
      (total / pixels).toFixed(4),
      d20,
      d60,
      d100,
      dark,
      mid,
      light,
      cur[width + 1],
      Number(d20 > 2600),
    ].join(',') + '\n'
  )
}

async function* rows(input) {
  const ff = spawn(
    process.env.FFMPEG_EXE || 'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-xerror',
      '-i',
      path.resolve(input),
      '-map',
      '0:v:0',
      '-vf',
      `setpts=PTS-STARTPTS,fps=${fps},scale=${width}:${height}:flags=area,format=gray`,
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true },
  )
  const closed = once(ff, 'close').catch((error) => error)
  let prev = Buffer.allocUnsafe(pixels),
    cur = Buffer.allocUnsafe(pixels)
  let n = 0,
    filled = 0
  try {
    // One stdout chunk may contain a partial frame or several frames.
    for await (const chunk of ff.stdout) {
      let offset = 0
      while (offset < chunk.length) {
        const copied = chunk.copy(cur, filled, offset, offset + pixels - filled)
        filled += copied
        offset += copied
        if (filled !== pixels) continue
        if (!n) yield header
        yield measure(n, n ? prev : cur, cur)
        const spare = prev
        prev = cur
        cur = spare
        filled = 0
        n++
      }
    }
    const result = await closed
    if (result instanceof Error) throw result
    if (result[0] !== 0) throw Error('FFmpeg exited with ' + (result[0] ?? result[1]))
    if (filled || !n) throw Error('No complete video stream at 24 fps')
  } finally {
    if (ff.exitCode === null && ff.signalCode === null) ff.kill()
  }
}

async function main(args) {
  if (args[0] === '--help') return console.log(usage)
  if (args.length < 1 || args.length > 2) throw Error(usage)
  const [input, output] = args
  if (!fs.statSync(input).isFile()) throw Error('Expected a local video file')
  // Refuse existing paths before starting the decoder.
  const dest = output ? fs.createWriteStream(output, { fd: fs.openSync(output, 'wx') }) : process.stdout
  await pipeline(rows(input), dest)
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
