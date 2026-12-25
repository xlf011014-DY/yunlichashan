# 雲理茶山 · 品牌官网（框架版 0.1）

云南临沧冰岛产区 × 大理喜见山茶空间的品牌官网。零依赖静态站，双击 `index.html` 即可离线打开；Obsidian 墨绿玻璃质感、宣纸齿孔邮票卡、全屏预览菜单；白天瓷白 / 夜间墨绿两套主题。

在线版（GitHub Pages）：https://xlf011014-dy.github.io/yunlichashan/

GitHub 仓库只收录站点运行文件；`_tools/`、`_qa/` 与 `预览/` 属于本地制作资料，不随仓库发布。

## 先看这三件事

1. **打开**：双击 `index.html`，或在目录里跑 `python -m http.server 8090` 用手机访问。
2. **改信息**：到店地址、营业时间、电话、微信、抖音链接、合作联系方式、产品详情，全在 `assets/js/site-data.js` 一个文件里。空着的地方页面会显示「待确认」，填上自动生效。
3. **换图片**：产品图在 `assets/img/products/`（42 张，按产品 id 命名）；`assets/img/` 里的占位图按同名替换即可（尺寸见 `docs/网站框架说明.md`）。logo 原图放 `_tools/src/logo.jpg`，跑 `python _tools/process-logo.py` 会重新生成导航 / 页脚 / 图标三套 PNG。宣传片放到 `assets/video/`，再给首页 `.video` 加 `data-video-src`。

## 文件结构

```
雲理茶山官网/
├─ index.html                 首页
├─ story.html                 品牌故事
├─ tea.html                   茶山产品（含筛选与详情弹层）
├─ space.html                 喜见山茶空间（到店信息 / 地图 / 活动）
├─ journal.html               茶山手记（分类筛选）
├─ journal-bingdao-sweet.html 文章样例：冰岛为什么是甜的
├─ journal-shoucha.html       文章样例：收茶记
├─ about.html                 关于我们 / 合作联系
├─ assets/
│  ├─ css/site.css            全部样式（含日夜主题 tokens）
│  ├─ js/site-data.js         ★ 内容与链接配置
│  ├─ js/site.js              交互：等高线、主题、筛选、弹层、复制
│  ├─ js/home-tunnel.js       首页茶品隧道加载器（按需加载组件与封面）
│  ├─ js/tunnel-covers.js     首页茶品隧道用的 42 张内嵌封面
│  ├─ js/pixel-theme-toggle.js 导航里的像素日夜开关加载器
│  ├─ js/ink-transition.js    墨汁主题转场（WebGL2，透明墨迹覆盖层）
│  ├─ tunnel/                 AlbumCoverTunnel 组件打包与许可说明
│  ├─ toggle/                 PixelToggle 组件打包与说明
│  ├─ ink/                    墨汁转场的实现说明
│  ├─ fonts/                  Noto Serif/Sans SC 子集 woff2（约 615KB）
│  ├─ img/                    logo / 占位图 / 图标；home-hero-poster.webp 是首页背景片海报
│  ├─ img/space/              喜见山实拍（院子 / 茶室 / 檐下 / 门头 / 茶席 / 拱廊 / 山门）与视频封面
│  └─ video/                  茶山纪录（首屏与影像区共用）、夜色茶席短片（H.264 MP4）
├─ docs/                      框架说明 / 内容清单 / 公开资料核实
├─ _tools/                    字体子集、logo 处理、OG 图（含原图 src/）
└─ _qa/                       截图与自检脚本（需要本机 Playwright）
```

## 设计一句话

山用等高线画，院用拱门框；白天是白绿，夜里是黑绿。导航、卡片、弹层都是 iOS 风格的半透明玻璃，圆角胶囊，唯一的重色是茶汤与朱砂印。

## 首页背景与字重约定

- 首页 `<body class="page-home">` 使用一张连续的暖纸底（`--home-canvas`）：简介、产品、手记、影像共用纸底，不再给每个 section 单独铺底色或径向光斑，避免出现一条条矩形接缝。
- 章节只保留三处有意的色块：`茶山与原料` 在两种主题下都是深绿茶山章节（浅色主题内复用深色 token），`喜见山` 是暖砂纸章节，`动态 / 联系` 从纸底柔和落入暖雾色；`茶山与原料`、`喜见山` 的上下边缘用渐隐过渡，而不是硬切。新增/调整栏目时请沿用这套结构，不要再给单个栏目加独立背景。
- 首屏后的茶名滚动条统一为深绿，不再在深色主题里整条变成金色。
- 字重只用 300 / 400 / 500：300 仅首屏展示标题；400 正文、说明与主标题；500 小标题、标签、控件与强调。全站不再使用 600 / 700，并关闭合成加粗（`font-synthesis: none`），避免中文在不同设备上忽粗忽细。
- 页脚最底部右侧有一枚低透明度的「翎」字落款水印（全站页脚）；它是装饰元素，HTML 里保留「翎」字，供字体子集扫描。
- **新增文案 / 茶名后要重跑 `python _tools/subset-fonts.py` 重建字体子集。** 字体文件不是全字库；缺字会回退到系统字体，同一行里就会忽粗忽细、上下不齐。当前字库已覆盖站内 html / js / css 的全部汉字。

## 上线前必须处理

- 填 `site-data.js` 里剩余的空字段（预约微信、包间低消、合作邮箱等）。
- 替换所有「影像位 / 待替换」图片，上传宣传片。
- 确认产品批次、年份、树龄，以及「古树 / 头春 / 核心产区」的表述依据。
- 换域名后更新 `sitemap.xml`、`robots.txt`、各页 `og:image` 与 `og.jpg`。
- 大陆服务器需 ICP 备案；境外托管（GitHub Pages / Vercel）不需要备案，但访问速度与合规自行评估。

细节见 `docs/网站框架说明.md` 与 `docs/内容清单_待确认.md`。

## LeiBox Liquid Glass 组件

旧站已接入 LeiBox 的液态玻璃组件语言：玻璃按钮组、玻璃卡、玻璃弹层、玻璃 toast。主题默认夜间，可切日间；页面转场现在是墨汁：墨迹从导航开关处向外漫开，带波动边缘、触须和飞溅，盖住页面后切换主题，再退回收起。墨汁转场用原生 WebGL2 实现；WebGL2 不可用时退回湖面波涛。说明见 `assets/leibox/README.md` 与 `assets/ink/README.md`。

导航里的日夜切换已换成 PixelToggle 像素开关（太阳 / 月亮滑块）；页面切换时播放墨汁转场，主题在墨迹完全盖住页面时切换。组件打包、来源与接入说明见 `assets/toggle/README.md`。

## 首页茶品隧道

首页「茶山产品」区用 AlbumCoverTunnel 把 42 款茶排成可穿行的 3D 封面隧道：滚轮 / 上下拖动穿行，点击茶饼飞入中央，方向键切换，空格暂停。下方显示当前停在中央的茶名，点「看这款茶」打开详情；茶品页 `tea.html` 仍保持一张一张的产品卡片。

- 点击任意一张封面（包括停在中央的）直接打开对应茶品详情；方向键切换只更换中央茶品，不会弹窗。
- 组件与封面在滚到产品区附近才加载，不影响首屏；双击 `index.html` 离线打开也能显示。
- 更换产品图或调整产品顺序后，在站点根目录运行 `python _tools/gen-tunnel-covers.py` 重新生成 `assets/js/tunnel-covers.js`。
- 组件来源、改动与许可见 `assets/tunnel/README.md`。

## 首页手风琴

首页「茶山与原料」区展示五款代表茶的手风琴：桌面端悬停（或键盘聚焦）展开对应茶品，点击卡片打开详情，移动端横向滑动。原来的静态「冰岛五寨」示意图由手风琴替代，茶类标签与说明保留在下方。茶品顺序与短标签在 `assets/js/site.js` 的 `ORIGIN_FEATURED` 中，图片、名称和简介取自 `assets/js/site-data.js`。

## 喜见山影像

- 首页首屏背景：茶山纪录影像静音循环，桌面端用 `assets/video/home-hero-1080.mp4`（约 30.4MB），≤1024px 用 `home-hero-720.mp4`（约 14.3MB）；海报为 `assets/img/home-hero-poster.webp`。两个文件都带原声轨，首屏播放时强制静音；原始素材保留在本地 `_tools/src/home-hero-film-raw.mp4`（不发布）。首屏文字直接叠在视频上，视频不做模糊；只保留轻渐变遮罩，底部文案区透明底，标题与正文用文字阴影保证可读。右上角可暂停/播放；滚出首屏或切到后台自动暂停，回来续播；开启减少动态效果、省流模式或只有 2G 时只显示海报，不加载视频。编码参数见下方备注。
- 首页「影像与现场」：茶山纪录正片，2 分 11 秒，与首屏共用 `home-hero-1080.mp4` / `home-hero-720.mp4`；点击后原位播放并带原声，封面为 `assets/img/home-hero-poster.webp`。原 65 秒喜见山空间导览已归档到本地 `_tools/src/xijianshan-tour-65s.mp4`，不再发布。
- 喜见山页「空间短片」：夜色茶席短片，14 秒，`assets/video/xijianshan-night.mp4`；封面为 `assets/img/space/xijianshan-night-poster.webp`。
- 实拍图在 `assets/img/space/`：`yard-night.webp`（院子夜景）、`tea-room.webp`（茶室）、`eaves-rain.webp`（檐下听雨）、`entrance.webp`（门头）、`tea-courtyard.webp`（喜见山页首屏背景与茶席）、`arcade.webp`（拱廊）、`gate-detail.webp`（山门细部）；`courtyard-dusk.webp` 为旧版庭院首屏备用图。
- 喜见山页「空间」图集里的图片支持点击放大，可用左右方向键或两侧按钮切换。
- 夜色茶席为 1080p H.264，点击播放后才开始加载；茶山纪录正片带原声、点击播放后才开始加载；封面取自视频画面。

茶山纪录重新导出（降到 25fps、轻微降噪、保留原声 AAC 112k；720p 版把 scale 换成 `1280:720`、CRF 换成 37）：

```bash
ffmpeg -i _tools/src/home-hero-film-raw.mp4 \
  -map 0:v:0 -map 0:a:0 \
  -vf "hqdn3d=1.2:1.2:4:4,scale=1920:1080:flags=lanczos,fps=25,format=yuv420p" \
  -c:v libx264 -preset slow -crf 36 -profile:v high -level 4.0 \
  -c:a aac -b:a 112k -ac 2 -ar 44100 -shortest \
  -movflags +faststart assets/video/home-hero-1080.mp4
```
