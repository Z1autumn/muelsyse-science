const { spawnSync } = require('node:child_process')
const { check, audio, subtitles, names } = require('../assets.cjs')
const fs = require('node:fs')
async function main() {
  await check()
  const r = spawnSync(
    process.env.FFMPEG_EXE || 'ffmpeg',
    ['-hide_banner', '-nostdin', '-i', audio, '-map', '0:a:0', '-f', 'null', '-'],
    { encoding: 'utf8', windowsHide: true },
  )
  if (r.error) throw r.error
  if (r.status !== 0 || !/Audio: aac\b/i.test(r.stderr))
    throw Error('Expected a readable AAC track in music.m4a')
  const duration = r.stderr.match(/Duration: (\d+):(\d+):(\d+\.\d+)/)
  if (!duration || Math.abs(3600 * duration[1] + 60 * duration[2] + Number(duration[3]) - 188) > 1 / 24)
    throw Error('Expected 188 seconds of audio, within one frame')
  console.log(
    names.length +
      ' sprite sheets, 188 s AAC, subtitles ' +
      (fs.existsSync(subtitles) ? 'loaded' : 'off'),
  )
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
