// Anchored torso with an articulated forearm. Coordinates for the drawing
// below are in the right-hand cel of mix.png, except for the water surface.
const { Path2D } = require('@napi-rs/canvas')
const { sin, cos, PI } = Math,
  K = '#211e20',
  coat = '#f5eadf',
  lime = '#bfbe32'
const cache = new Map()
function shape(d) {
  if (!cache.has(d)) cache.set(d, new Path2D(d))
  return cache.get(d)
}
function mask(g, d, fn) {
  g.save()
  g.clip(shape(d))
  fn()
  g.restore()
}
function art(g, img) {
  g.drawImage(img, 871, 21, 785, 910, 871, 21, 785, 910)
}
function body(g, img, line, n) {
  // Leave the moving elbow clear of the rear hair. The stationary hair,
  // free hand, jacket and eye line use the same registration throughout.
  g.save()
  const hole = new Path2D(
    'M1014 546L1072 546L1100 534L1240 540L1307 649L1359 873L1430 936H1306L1236 788L1201 769L1100 782L1015 708Z',
  )
  hole.rect(840, 0, 840, 946)
  g.clip(hole, 'evenodd')
  art(g, img)
  g.restore()
  // Hair behind her right sleeve, lapel under the moving grip, coat pocket.
  line(
    'M1002 549L1090 479L1120 477L1185 560L1172 701L1088 800Q1030 772 1013 703L1001 615Z',
    '#9a9395',
    null,
  )
  line('M1093 476Q1025 582 1027 683Q1028 771 1082 805', null, K, 2.1)
  line('M1119 581Q1072 684 1094 750', null, '#423a40', 1.85)
  line(
    'M1174 528L1198 548L1265 601L1269 732L1243 822Q1145 847 1078 791Q1100 718 1167 621Z',
    coat,
    K,
    2.4,
  )
  line('M1205 566L1224 593L1219 664L1212 670L1199 664Z', '#342e2f', K, 2.4)
  line(
    'M1259 569L1297 597L1336 591L1337 709L1369 862L1228 862L1241 814L1258 705L1250 648Z',
    '#393536',
    null,
  )
  line('M1250 554L1264 671L1242 826L1230 863', null, K, 2.3)
  line('M1261 562L1297 590L1324 568L1333 642L1309 667L1264 659Z', '#393536', null)
  line('M1247 557L1272 557L1276 619L1259 655Z', '#383336', null)
  line('M1254 561L1299 590L1338 562Z', '#ffdfcd', K, 2.1)
  line('M1176 535L1226 493L1245 505L1264 680Z', lime, null)
  line('M1215 503L1176 535L1264 680 M1246 510L1264 680', null, K, 2.4)
  line('M1186 509Q1190 532 1180 547Q1198 539 1200 510', '#999194', K, 2.2)
  line('M1253 554L1281 554L1281 559L1254 559Z', '#ffc959', null)
  line('M1262 680L1308 679Q1322 680 1322 691L1320 707Q1320 718 1312 718L1260 718Z', '#383534', K, 2.2)
  line('M1281 677L1316 677Q1323 677 1323 685V709Q1322 715 1317 715L1281 715Z', '#ffc758', K, 2)
  line('M1286 685L1314 685L1314 707L1286 707Z', '#3c3737', K, 2)
  line('M1283 696H1294', null, '#e4a53e', 4)
  // Free end of the jacket.
  line(
    'M1134 706Q1142 696 1156 700L1222 714Q1236 717 1232 736L1210 820Q1207 835 1191 833L1134 823Q1122 821 1128 799Z',
    lime,
    K,
    2.6,
  )
  line('M1137 715Q1127 743 1142 744L1200 757Q1212 759 1217 734', null, K, 2.4)
  line('M1171 722Q1185 714 1187 729Q1183 744 1167 733Z', '#372e2e', K, 1.9)
  // Cover the original spoon where it leaves the lower seam.
  line('M1316 719L1343 719L1366 862L1283 862Z', '#3a3636', null)
  line('M1318 719L1352 719L1378 861L1341 861Z', '#c7c535', K, 2)
  // Single relaxed blink, unrelated to the stirring period.
  const blink = [0.39, 0.86, 1, 1, 0.79, 0.48, 0.23][n - 3396] || 0
  {
    mask(
      g,
      'M1159 309L1178 305L1186 282L1216 282L1230 298L1246 319L1248 361L1204 363L1180 349Z M1301 321L1328 286L1358 283L1373 300L1386 312L1362 351L1331 362L1308 357Z',
      () => {
        g.drawImage(img, 292, 206, 265, 174, 1140, 211, 265, 174)
      },
    )
    line('M1161 308Q1176 308 1186 302L1178 312L1171 322Z', '#1e181b', null)
  }
  // Track both upper lids on the same open-eye drawing.
  if (blink) {
    for (const side of [1, -1]) {
      g.save()
      g.translate(side > 0 ? 1161 : 1384, 0)
      g.scale(side, 1)
      const a = 308 + blink * 27,
        b = 288 + blink * 71,
        d = 286 + blink * 69,
        e = 326 + blink * 14
      const lid = 'M9 ' + a + ' C22 ' + b + ' 55 ' + d + ' 83 ' + e
      const skin = '#ffdfce'
      line(lid + ' L89 328L79 316L68 302L62 287L30 284L16 286L7 303L-3 308L9 331L24 343Z', skin, null)
      if (blink === 1) line('M6 314L85 329L84 361L25 361L10 346Z', skin, null)
      line('M-6 302Q-4 324 16 345L6 342L-8 323Z', '#989194', null)
      line('M-3 299Q-3 319 15 344', null, '#211c23', 2)
      line(
        lid +
          ' C58 ' +
          (d + 8.5) +
          ' 26 ' +
          (b + 8.5) +
          ' 13 ' +
          (a + 7) +
          'L4 ' +
          (a - 3) +
          'Q9 ' +
          (a + 1) +
          ' 15 ' +
          (a + 1) +
          'Z',
        '#19161b',
        null,
      )
      g.restore()
    }
  }
}
function sleeve(g, line, hx, hy, r) {
  const transformed = (x, y) => [
    hx + (x - 1244) * cos(r) - (y - 646) * sin(r),
    hy + (x - 1244) * sin(r) + (y - 646) * cos(r),
  ]
  const [ax, ay] = transformed(1156, 615),
    [bx, by] = transformed(1108, 733)
  const ex = 938 + (hx - 1120) * 0.51,
    ey = 621 + (hy - 600) * 0.64
  const upper =
    'M1097 528 Q1081 558 ' +
    (ex + 34) +
    ' ' +
    (ey - 63) +
    ' Q' +
    (ex - 11) +
    ' ' +
    (ey - 35) +
    ' ' +
    (ex - 3) +
    ' ' +
    (ey + 19) +
    ' Q' +
    (ex + 2) +
    ' ' +
    (ey + 74) +
    ' ' +
    (ex + 72) +
    ' ' +
    (ey + 100) +
    ' Q' +
    (ex + 126) +
    ' ' +
    (ey + 128) +
    ' 1168 600 Q1177 582 1173 557'
  line(upper + 'L1166 515L1144 483L1122 482L1097 528Z', coat, null)
  line('M1125 479Q1106 502 1097 528' + upper.slice(9), null, K, 2.5)
  line('M1144 542Q1156 569 1161 598', null, K, 1.8)
  const fold =
    'M' +
    (ex + 13) +
    ' ' +
    (ey - 25) +
    ' Q' +
    (ex + 28) +
    ' ' +
    (ey - 61) +
    ' ' +
    ax +
    ' ' +
    ay +
    ' L' +
    (ax + 23) +
    ' ' +
    (ay + 29) +
    ' L' +
    bx +
    ' ' +
    by +
    ' Q' +
    (ex + 5) +
    ' ' +
    (ey + 96) +
    ' ' +
    (ex - 3) +
    ' ' +
    (ey + 19)
  line(fold, coat, K, 2.3)
}
function hand(g, line) {
  const dark = '#373335'
  line('M1090 637L1102 617L1135 628L1121 651Z', dark, K, 2.4)
  line('M1087 653L1112 613L1128 619L1103 659Z', '#423f40', K, 2.3)
  line(
    'M1096 735C1088 688 1115 618 1151 606Q1167 602 1206 619L1214 633Q1206 718 1166 733Q1158 749 1145 750Z',
    dark,
    K,
    2.6,
  )
  line(
    'M1204 621Q1183 626 1164 665Q1134 725 1150 747Q1184 761 1214 698Q1235 659 1211 626Z',
    '#302c2e',
    K,
    2.35,
  )
  line('M1230 612 L1210 560Q1207 550 1215 549Q1220 548 1223 557L1245 614Z', '#c3c52d', K, 2.6)
  line(
    'M1151 686Q1158 663 1172 648L1184 648Q1202 613 1216 605Q1225 598 1254 601Q1265 602 1267 610Q1277 612 1278 629Q1285 637 1275 644Q1277 652 1271 657Q1274 671 1263 675Q1261 684 1252 685L1232 685Q1210 705 1182 694Q1171 689 1151 686Z',
    '#ffe5d5',
    K,
    2.7,
  )
  line('M1172 686Q1202 696 1229 685Q1212 703 1172 686Z', '#f4cdb9', null)
  line(
    'M1179 654L1185 646M1267 610Q1272 617 1271 633M1276 645Q1277 630 1229 623M1247 625L1253 623M1271 658L1232 645M1263 675L1231 666',
    null,
    K,
    2.2,
  )
}
module.exports = function stir({ g, imgs, pet, table, line, oval, n, t }) {
  const start = n >= 3352 ? 3352 : n >= 3299 ? 3299 : 3247
  const f = n - start,
    u = f / (start === 3352 ? 22 : 19)
  const a = PI * 2 * (u + 0.05 * Math.sin(u * 2.3) + Math.max(0, f - 60) ** 2 * 0.00012) + PI
  const px = 960 + 58 * cos(a),
    py = 760 + 8.4 * sin(a)
  const hx = px - 34 + 11 * cos(a - 0.42),
    hy = py - 153 + 10 * sin(a - 0.35)
  const r = Math.atan(0.321) - Math.atan2(px - hx, py - hy)
  const S = 675 / 910,
    x0 = 960 - 1263.5 * S,
    y0 = 860 - 931 * S
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.save()
  g.translate(x0, y0)
  g.scale(S, S)
  body(g, imgs.mix, line, n)
  sleeve(g, line, (hx - x0) / S, (hy - y0) / S, r)
  g.restore()
  pet(977, 126, 216, sin(t * 0.17) * 0.071, n, 0, 'sit')
  table(g, n)
  // Water follows the spoon. Limit surface highlights to the inside lip.
  g.save()
  g.beginPath()
  g.ellipse(960, 760, 94.5, 14, 0, 0, 2 * PI)
  g.clip()
  oval(960, 760, 96, 15, '#82d9d4')
  for (let i = 0; i < 3; i++) {
    const q = a - (i * 2 * PI) / 3,
      b = 53 + i * 13
    g.beginPath()
    g.ellipse(960, 760, b, b * 0.148, 0, q - 0.96, q - 0.16)
    g.lineWidth = 2.5
    g.strokeStyle = i === 1 ? '#59bfc3' : '#eafff9'
    g.stroke()
    oval(960 + 80 * cos(q - 0.31), 760 + 11 * sin(q - 0.31), 3.5, 1.7, '#f3fff9')
  }
  oval(px, py + 1, 18, 3.6, null, '#46b0b7', 2)
  const rod = 'M' + hx + ' ' + hy + 'L' + px + ' ' + py
  line('M' + px + ' ' + py + 'l' + (px - hx) * 0.05 + ' 6', null, '#84c6a4', 8)
  g.restore()
  line(rod, null, K, 12)
  line(rod, null, '#c0c627', 8.4)
  // Fist, cuff and top of rod remain registered as one unit.
  g.save()
  g.translate(hx, hy)
  g.rotate(r)
  g.scale(S, S)
  g.translate(-1244, -646)
  hand(g, line)
  g.restore()
  oval(px, py + 2, 8, 1.9, '#eefff8')
  g.restore()
}
