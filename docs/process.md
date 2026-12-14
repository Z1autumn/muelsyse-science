# 从原画到成片

[返回首页](../README.md) · [拆镜](analysis.md) · [原画分组与提示词](poses.md)

全片长 188 秒，画幅 1920 × 1080，时间基准为 24 fps。第 0 帧从 0 秒开始，镜头区间包含起点、不含终点。比如 `[2717, 2834)` 对应第一个侧脸景别，2834 已经切到第二个景别。

## 从一个镜头学起

```sh
npm ci
npm run still -- 1739
npm run still -- 1751
npm run still -- 1763
npm run still -- 1775
```

打开 `out/` 里的四张图，依次观察正面、侧面、背面、另一侧。第 1,787 帧回到初始角度。这个镜头不依赖人物贴图，适合试改。

1. [shots.json](../shots.json) 的 `spin` 从第 1,739 帧开始。进入 [scenes.cjs](../scenes.cjs) 的 `credit`，局部时间 `t = n - 1739`，角度 `r = t × π / 24`。兔子用 `r`，箱子用 `-r`。
2. [rabbit.cjs](../rabbit.cjs) 的 `turntable` 把身体、两条袖子、前爪、耳朵和尾巴分开画。根据朝向改变投影宽度和绘制次序。在背面检查后背有没有被前爪盖住，在侧面检查两只手是否黏在一起。
3. [props.cjs](../props.cjs) 的 `bag` 独立处理箱体和提手。改动转速时，先检查一圈后能否回到同一幅画面，再看循环边界有没有停顿。
4. `npm test` 对比第一帧、转过半圈的帧和完整一圈后的像素。若刻意修改周期，也要更新对应的测试。

## 画分镜、制作原画表

先用[帧差工具](analysis.md)标出候选位置，再人工确认切镜和单个姿势的持续时间。`shots.json` 管镜头边界，`dance.json` 管舞姿和头部锚点，`swing.json`、`tumble.json` 和 `lab.json` 分别记录摇摆、翻滚和实验桌的局部动作。部分场景边界也写在 `scenes.cjs` 的 `frame` 里。改变曲长时须一起更新分派逻辑、`timeline.cjs`、`type.cjs`、编码时长和测试。

制作人物时，先固定一套头身比、描边、服装色和发饰，再批量画动作。18 张透明 PNG 总计切出 43 个姿势。[原画记录](poses.md) 按原始文件名列出当时的动作要求。换成自己的角色时，建议把动作分组保留下来，先画一张再试对齐。

例如 `atlas.json` 里 `"look": ["solo", 23, 10, 791, 917]` 表示从 `art/solo.png` 的左上角坐标 (23, 10) 开始，裁出宽 791、高 917 像素的区域。`lips.json` 里的 `look` 则用**整张原画表**的坐标，依次存放嘴心 x、y，旧嘴形覆盖半宽、半高，转角（弧度）和肤色。不要再减一次裁切偏移。

舞步的位置先根据头顶和头部中心估计。`scenes.cjs` 的 `route` 把舞姿名称映射到图集，`danceShot` 再决定镜像、旋转和缩放。多人镜头中，越靠前的人越晚绘制。检查舞步时，连看几个切换点的头顶和脚底位置，避免只在单张画面里对齐。

## 口型与遮挡

```sh
npm run mouths
```

`out/mouths.png` 在纯色底上展示 8 个发音点，无需人物图。打开 [song.cjs](../song.cjs) 的 `keys`。例如 `758m` 让第 758 帧闭唇，`1158i` 让第 1,158 帧接近窄口。`shape` 的五项是半宽、开口高度、圆润度、嘴角弧度、上齿带宽度。元音之间插值，鼻音和停顿保留收口。修改 `i` 的第二个值，重跑示例就能看到开口大小的变化。

精修唱段用 332 个手工控制点，在 `[724,1182)` 和 `[2437,2717)` 内逐帧计算。其他唱段由 `scenes.cjs` 的短口型序列控制。重点回看三个位置。

| 位置 | 处理方法 |
| --- | --- |
| 1:53.208 | `side` 停止对嘴，两个侧脸景别保留原画嘴形。头部轻摆、眨眼和字幕仍独立运行。 |
| 2:03.250 | 第 2,958 帧切到落叶，保留这个镜头自己的唱段动作。 |
| 2:21 左右 | [stir.cjs](../stir.cjs) 把躯干固定，拆出袖子、前臂、手和勺子。检查勺尖在水面上的椭圆轨迹，并在 3,396–3,402 帧检查眼睑。 |

换图时还要重画按旧图坐标制作的局部蒙版。`carry` 管纸箱、指尖和兔子，`draw` 特别裁切 `squat` 和 `pivot`，`stir.cjs` 直接使用 `mix.png` 的右半张原画。`npm run check` 能发现素材缺失和裁切越界，无法判断袖口是否穿过手掌。

## 全片导出

把自己有权使用的素材放在被 Git 忽略的 `local/` 中，或把环境变量 `MV_ASSETS` 指向包含以下内容的目录。已有配套工程时可直接指向解压后的 `Muelsyse`，不用复制进仓库。

```text
local/
  art/
    air.png  arc.png  box.png  danceA.png  danceB.png  hug.png
    mix.png  pour.png  profile.png  rain.png  reach.png  sit.png
    solo.png  step.png  sun.png  title.png  turn.png  walk.png
  music.m4a
  subs.json
```

- 音轨使用与画面零点对齐的 188 秒 AAC，输出时直接复制。注意音频文件前的留白。歌曲或角色变更后请同步修改 `credit` 中的署名。
- 字幕正文可省略。[timing.json](../timing.json) 只保留 65 条时码。`subs.json` 可用等长字符串数组，也可用 `start`、`end`、`text` 三个字段组成的对象数组。按行号填写，同起点的两列不能合并。留空用 `""`。两行 `vector` 由片名字样动画绘制，保留其位置即可。
- [type.cjs](../type.cjs) 按首帧查排版。横排字体间距和竖排列高随字数变化，请检查长行是否被截断。不同系统的字体会影响最终字形。
- 需要空字幕模板时，在项目根目录运行下面一行。已有同名文件会被保护。

```sh
node -e "const fs=require('node:fs');fs.mkdirSync('local',{recursive:true});fs.writeFileSync('local/subs.json',JSON.stringify(require('./timing.json').map(()=>''),null,2),{flag:'wx'})"
```

```sh
npm run check
npm run preview
npm run film
```

`preview` 会输出含 24 个镜头采样的 `out/proof.png`，仅需原画。`film` 直接将 PNG 数据送到 FFmpeg，输出 `out/science.mp4`，不创建中间帧目录。再次执行会覆盖同名输出。计时表里相邻两个时间点为 a 和 b 时，渲染器只画一次，从 a 到 b 前一帧重复使用该图。

### 经常返工时

```sh
npm run film:cache
node render.cjs range 3203 3448
node render.cjs encode
```

第一行完整输出并保留约 2.1 GiB PNG，具体大小取决于画面。第二行重画实验桌区间，第三行基于整个缓存编码。`encode` 只检查所需文件是否存在。若改了全局字体、图集或时间表，应重算全片。缓存可以舍弃，原画、音轨、字幕和修改过的源码需要另行备份。

### 怎样检查同步

一次完整渲染应得到 4,512 帧。48 kHz 音频在 24 fps 下，每帧对应 2,000 个采样。先检查镜头切点，再对照开头、中段和结尾的收口。核对使用原音轨的输出时，可以用以下两条命令比较音频流的哈希。

```sh
ffmpeg -v error -i local/music.m4a -map 0:a:0 -c copy -f hash -hash sha256 -
ffmpeg -v error -i out/science.mp4 -map 0:a:0 -c copy -f hash -hash sha256 -
```

本片在同一台机器上，以原唱定稿素材验证过 2,503 张画面。流式导出与原定稿的音视频流分别相同。更换操作系统、字体、编码器版本或素材后，哈希可能变化。
