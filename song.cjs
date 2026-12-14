// Performance cues in absolute frames, 24 fps. Each value is placed on
// a vowel, consonant or release, not on the subtitle boundary. Repeated
// targets hold a long note. m = lip seal, n = nasal, q = stop, s = hiss,
// r = breath, w = approach, j = light palatal, A = stressed open vowel.
const lips = require('./lips.json'),
  { createCanvas, Path2D } = require('@napi-rs/canvas')
const keys = [
  '723r 725a 729a 731n 732j 734u 737u 739s 741i 743j 745e 747e 749r',
  '750j 752o 756o 758m 760o 763o 765s 768a 770w 772a 775s 776u 779o 782o',
  '784s 786A 789i 792e 795e 798n 800s 801u 802m 803.5i 805a 807i 809i',
  '810s 812A 815a 817.5q 819m 822a 824a 826j 828i 830s 832a 834w 836a 838a 840s 842a 844w 846a',
  '848s 850a 853n 855s 857a 860n 862w 864a 868A 870a 872r',
  '873m 875a 877i 880j 882i 884s 886i 888j 890a 892a 895o 898o 900q 902o 904u 906a 908a 910s 911u 913o 915w 917o 919r 921A 924n 926o 931o 933r',
  '934s 936o 938o 940n 942s 944a 946a 948i 950s 952o 955o 957m 959e 962e 965i 966m 968i 970s 972u 974q 976e 978w 980a 983a 986i 990i 993r',
  '995r 997a 999A 1002a 1004q 1006a 1008i 1010w 1012a 1015w 1017a 1020i 1023a 1026n 1029j 1031e 1033i 1035w 1037a 1039w 1041a 1043i 1045e 1047u 1049e 1051e 1053o 1056o',
  '1058r 1060i 1063i 1065q 1068s 1070i 1072j 1074i 1076i 1078j 1080i 1082j 1084e 1086u 1088w 1090o 1092w 1094o 1096s 1098e 1100e 1102w 1104A 1107a 1110i 1114i',
  '1116i 1118m 1120a 1122w 1124a 1127e 1129m 1131o 1133s 1135i 1138w 1140a 1143w 1145a 1147i 1149j 1151e 1154i 1156j 1158i 1160o 1163o 1165m 1167i 1169s 1170u 1172q 1174e 1177j 1179e 1182e',
  '2435r 2438j 2440o 2443o 2445m 2447o 2450w 2452a 2455n 2457j 2459u 2463u 2465s',
  '2467u 2470u 2472q 2474q 2476o 2480o 2482s 2484a 2486w 2488a 2490s 2491u 2494o 2497o',
  '2499s 2502A 2505i 2508e 2511e 2514n 2516s 2517u 2518m 2520i 2522a 2524i 2526j 2528i',
  '2530j 2532i 2534i 2536q 2538a 2541a 2543j 2545i 2548j 2550i 2553j 2555i 2558j 2560i 2562j 2564i 2567i 2569w 2571a 2573m 2575u 2577q 2579e 2581e 2583o 2586o 2588r',
  '2590i 2592s 2594u 2596q 2598a 2601a 2603q 2605o 2608o 2611s 2613u 2615a 2617s 2619a 2621w 2623a 2625q 2627a 2630e 2632j 2634i 2636w 2638a 2641u 2643q 2645a 2648w 2650a 2653a',
  '2655s 2657o 2661o 2664m 2667e 2670i 2672s 2674i 2676q 2679a 2681i 2683w 2685a 2687a 2689s 2691o 2694o 2696w 2698a 2700i 2703o 2707o 2710r 2712a 2715A',
  // Last interpolation target for the outgoing cut. The profile never sings.
  '2718a',
]
  .join(' ')
  .split(' ')
  .map((e) => [+e.slice(0, -1), e.at(-1)])
// Units in the local 60 x 40 mouth field: half-width, aperture, roundness,
// smile curvature, upper tooth band. Blend geometry, never crossfade cels.
const shape = {
  A: [26, 34, 0.23, 3, 4],
  a: [23, 29, 0.28, 3, 3.5],
  e: [25, 18, 0.17, 3.4, 4],
  i: [24, 8, 0.12, 5, 5.6],
  o: [13.5, 27, 0.92, 0.5, 0.6],
  u: [9.5, 15, 0.94, 0, 0.2],
  m: [17, 0, 0, 3, 0],
  q: [14, 0, 0.1, 2, 0],
  n: [15, 3, 0.17, 3, 0],
  s: [16, 5, 0.24, 2, 3],
  j: [18, 9, 0.36, 2.7, 3.5],
  w: [14, 12, 0.58, 1.6, 1],
  r: [11.5, 9, 0.75, 0.5, 0],
}
const gauss = [0.055, 0.22, 0.45, 0.22, 0.055]
function vowel(n) {
  let j = keys.findLastIndex((q) => q[0] <= n)
  const [t, a] = keys[Math.max(0, j)],
    [end, b] = keys[j + 1] || [t + 4, a]
  let f = Math.max(0, Math.min(1, (n - t) / (end - t)))
  if (a === b || n <= t) return shape[a]
  f = f * f * (3 - 2 * f)
  return shape[a].map((v, i) => v + (shape[b][i] - v) * f)
}
function voice(n) {
  let q = [0, 0, 0, 0, 0]
  for (let i = 0; i < 5; i++) {
    let u = vowel(n + (i - 2) * 0.68 + 0.32)
    u.forEach((v, j) => (q[j] += gauss[i] * v))
  }
  // On a labial or a hard stop, keep a readable contact frame.
  const k = keys.findLastIndex((a) => a[0] <= n + 0.35)
  for (let i = k; i <= k + 1; i++) {
    if (!keys[i] || !['q', 'm'].includes(keys[i][1])) continue
    const dist = Math.abs(n - keys[i][0])
    if (dist <= 1.5) {
      const t = dist === 0 ? 1 : 0.22
      q = q.map((v, j) => v + (shape[keys[i][1]][j] - v) * t)
    }
  }
  return q
}
const size = {
  look: 29,
  wink: 29,
  reach: 30,
  cheek: 30,
  plane: 15,
  open: 15,
  turn: 14,
  point: 15.5,
  salute: 15.5,
  up: 15,
  blush: 15,
  heart: 14.5,
  shrug: 14.5,
  squat: 14,
  jump: 17,
  pivot: 11.5,
}
function active(n) {
  return (n >= 724 && n < 1182) || (n >= 2437 && n < 2717)
}
// Fit the local peach tone on a thin rim around each pre-drawn mouth.
// Cache one soft-edged fill per pose. Reuse it for every orientation.
const brushes = new Map()
function ground(id, img) {
  if (brushes.has(id)) return brushes.get(id)
  const [x, y, rx, ry, ang, hex] = lips[id],
    a = Math.ceil(rx + 7),
    b = Math.ceil(ry + 7)
  const p = createCanvas(2 * a, 2 * b),
    k = p.getContext('2d')
  k.translate(a, b)
  k.rotate(-ang)
  k.drawImage(img, -x, -y)
  const pix = k.getImageData(0, 0, 2 * a, 2 * b)
  const center = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const samples = []
  for (let j = 0; j < 2 * b; j++)
    for (let i = 0; i < 2 * a; i++) {
      let u = i + 0.5 - a,
        v = j + 0.5 - b,
        edge = Math.max(Math.abs(u) - rx, Math.abs(v) - ry)
      if (edge < 1 || edge > 4) continue
      const rgb = center.map((_, z) => pix.data[4 * (j * 2 * a + i) + z])
      if (rgb.every((c, z) => Math.abs(c - center[z]) < 12)) samples.push([u, v, rgb])
    }
  const avg = (arr) => arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length)
  const fit = center.map((c, z) => {
    let O = samples.length > 12 ? avg(samples.map((r) => r[2][z])) : c
    const slope = (d) =>
      avg(samples.map((r) => r[d] * (r[2][z] - O))) / Math.max(1, avg(samples.map((r) => r[d] ** 2)))
    return [O, slope(0), slope(1)]
  })
  for (let j = 0; j < 2 * b; j++)
    for (let i = 0; i < 2 * a; i++) {
      const u = i + 0.5 - a,
        v = j + 0.5 - b,
        t = 4 * (j * 2 * a + i)
      const edge =
        id !== 'turn'
          ? Math.max(Math.abs(u) - rx, Math.abs(v) - ry)
          : (Math.pow((u / rx) ** 4 + (v / ry) ** 4, 0.25) - 1) * Math.min(rx, ry)
      for (let [z, [o, du, dv]] of fit.entries()) pix.data[t + z] = o + du * u + dv * v
      pix.data[t + 3] = 255 * Math.max(0, Math.min(1, (3.5 - edge) / 2.45))
    }
  k.resetTransform()
  k.putImageData(pix, 0, 0)
  brushes.set(id, p)
  return p
}
function mouth(g, id, n, img) {
  const [x, y, rx, ry, angle, skin] = lips[id],
    profile = id === 'pivot'
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  let tr = g.getTransform()
  module.exports.center = { x: tr.e, y: tr.f, n, id }
  // Erase the old lip only. The profile has very little cheek space at
  // the chin so it uses a separate contour following the outline.
  g.fillStyle = skin
  g.beginPath()
  if (id === 'pivot') {
    g.moveTo(-11, -10)
    g.lineTo(-11, -14)
    g.lineTo(11, -14)
    g.lineTo(11, 13)
    g.lineTo(-4, 13)
    g.closePath()
    g.fill()
  } else {
    const plate = ground(id, img)
    g.drawImage(plate, -plate.width * 0.5, -plate.height * 0.5)
  }
  const z = size[id] / 30
  g.scale(z * (profile ? 0.73 : 1), z)
  let [w, h, o, c, d] = voice(n)
  let y0 = -0.4 * h,
    y1 = 0.6 * h,
    edge = -c - h * (0.22 - 0.32 * o)
  let line = 2.55
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.strokeStyle = '#362227'
  g.lineWidth = line
  g.beginPath()
  if (h <= 2.25) {
    g.moveTo(-w, -c * 0.7)
    g.quadraticCurveTo(0, 1.16 * c, w, -c * 0.7)
    g.stroke()
  } else {
    // Two connected Beziers per lip, slightly lifted corners for a/e/i.
    const k = 0.14 + 0.41 * o,
      top = (edge - y0) * (0.21 + 0.345 * o),
      low = (y1 - edge) * (0.49 + 0.062 * o)
    const outline = new Path2D()
    outline.moveTo(-w, edge)
    outline.bezierCurveTo(-w, edge - top, -k * w, y0, 0, y0)
    outline.bezierCurveTo(k * w, y0, w, edge - top, w, edge)
    outline.bezierCurveTo(w * (0.8 + 0.2 * o), edge + low, w * 0.55, y1, 0, y1)
    outline.bezierCurveTo(-w * 0.55, y1, -w * (0.8 + 0.2 * o), edge + low, -w, edge)
    outline.closePath()
    g.fillStyle = '#c96e6b'
    g.fill(outline)
    g.save()
    g.clip(outline)
    g.beginPath()
    g.ellipse(1, y1 + 0.08 * h, w * 0.99, 0.73 * h, 0, 0, Math.PI * 2)
    g.fillStyle = '#ffa99c'
    g.fill()
    if (d > 0.8) {
      g.beginPath()
      g.moveTo(-w, y0 - 6)
      g.lineTo(w, y0 - 6)
      g.lineTo(w, y0 + d * 0.48)
      g.quadraticCurveTo(0, y0 + d * 1.47, -w, y0 + d * 0.48)
      g.closePath()
      g.fillStyle = '#fffaf2'
      g.fill()
    }
    g.restore()
    g.stroke(outline)
  }
  g.restore()
}
module.exports = { active, mouth, size, voice, keys }
