const { shots, cut, dance } = require('./scenes.cjs')
const F = 4512
const starts = new Set([0, F])
for (const { start, end } of require('./timing.json')) {
  starts.add(start)
  starts.add(end)
}
for (const s of [
  ...shots,
  ...dance,
  ...require('./lab.json'),
  ...require('./swing.json'),
  ...require('./tumble.json'),
]) {
  starts.add(s.start)
  for (const m of s.marks || []) starts.add(typeof m === 'number' ? m : m[0])
}
for (const m of [
  593, 605, 609, 617, 621, 625, 629, 724, 1615, 1686, 2008, 2014, 2249, 2250, 2349, 2741, 2746, 2796,
  2801, 2845, 2851, 2911, 2917, 2958, 3135, 3148, 3203, 3571, 3598, 3680, 3683, 3692, 4128, 4190, 4291,
  4399, 4401, 4412, 4424,
])
  starts.add(m)
for (let a of [3934, 4190]) for (let k = a + 3; k < (a === 3934 ? 4056 : 4399); k += 4) starts.add(k)
let ref = 0
for (let n = 0; n < F; n++) {
  let k = cut(n).key
  let hold = {
    blank: 8,
    intro: 1,
    back: 60,
    door: 2,
    step: 1,
    bouquet: 4,
    heart: 2,
    hug: 3,
    topple: 4,
    line: 3,
    flash: 3,
    leap: 2,
    solo: 4,
    swing: 3,
    swingClose: 3,
    dollClose: 3,
    sky: 3,
    science: 1,
    title: 3,
    spin: 4,
    umbrellaNear: 3,
    umbrellaFar: 3,
    puddle: 3,
    phone: 3,
    canopy: 3,
    chibi: 2,
    moon: 2,
    eight: 3,
    profile: 5,
    profileBig: 5,
    petal: n > 3134 ? 1 : 3,
    paper: 70,
    lab: 3,
    roof: 3,
    bubble: 2,
    quartet: 3,
    trio: n < 3712 ? 1 : 4,
    walkLeft: 3,
    comic: 3,
    walkMiddle: 3,
    end: n >= 4424 ? 120 : 1,
  }[k]
  // Keep the first profile movement at the same cadence even with a still mouth.
  if (require('./song.cjs').active(n) || (n >= 2717 && n < 2774) || k === 'spin' || k === 'lab') hold = 1
  if (starts.has(n) || n - ref >= hold) {
    starts.add(n)
    ref = n
  }
}
const cells = Array.from(starts)
  .sort((a, b) => a - b)
  .filter((v, i, a) => v >= 0 && v <= F)

module.exports = { cells, F }
