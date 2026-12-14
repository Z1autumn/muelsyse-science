const test = require('node:test')
const assert = require('node:assert/strict')
const { F, cells } = require('../timeline.cjs')
const { shots, cut, frame } = require('../scenes.cjs')
const { names, captions } = require('../assets.cjs')
const song = require('../song.cjs')

test('41 cuts cover exactly 188 s, with both profiles at their original positions', () => {
  assert.equal(shots.length, 41)
  assert.equal(F, 24 * 188)
  for (const [i, s] of shots.entries()) {
    assert.equal(s.start, i === 0 ? 0 : shots[i - 1].end)
    assert.ok(s.start < s.end && cells.includes(s.start))
  }
  assert.equal(shots.at(-1).end, F)
  assert.deepEqual(
    [2716, 2717, 2834, 2958].map((n) => cut(n).key),
    ['eight', 'profile', 'profileBig', 'petal'],
  )
})

test('held drawings never skip a timed subtitle or precise mouth cue', () => {
  assert.equal(cells[0], 0)
  assert.equal(cells.at(-1), F)
  assert.equal(cells.length - 1, 2503)
  for (let i = 1; i < cells.length; i++) assert.ok(cells[i] > cells[i - 1])
  for (let n = 0; n < F; n++) if (song.active(n)) assert.ok(cells.includes(n))
  for (const c of captions()) assert.ok(cells.includes(c.start) && cells.includes(c.end))
  assert.equal(names.length, 18)
  assert.equal(Object.keys(require('../atlas.json')).length, 43)
})

test('hold the profile and preserve labial closures', () => {
  assert.equal(song.keys.length, 332)
  for (let n = 2717; n < 2958; n++) assert.equal(song.active(n), false)
  for (const [i, [n, k]] of song.keys.entries()) {
    if (i) assert.ok(n > song.keys[i - 1][0])
    const v = song.voice(n)
    assert.ok(v.length === 5 && v.every(Number.isFinite))
    if (k === 'm' || k === 'q') assert.equal(v[1], 0)
  }
})

test('turntable runs without art, changes sides, returns after 48 frames', () => {
  const sample = (n) => Buffer.from(frame(n).data())
  const a = sample(1739),
    b = sample(1763)
  assert.equal(a.length, 1920 * 1080 * 4)
  assert.ok(!a.equals(b))
  assert.ok(a.equals(sample(1787)))
})
