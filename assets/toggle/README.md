# PixelToggle · 像素日夜开关

来源：用户提供的 `leibox-pixel-toggle-react.zip`。导航里的日夜开关使用这个组件的原生引擎渲染：拖动或点击滑块在太阳和月亮之间切换，像素散开重组，光带绕滑块转动。

## 文件

| 文件 | 作用 |
| --- | --- |
| `pixel-toggle.bundle.js` | 把原 `PixelToggleEngine.js` 与 `motion-runtime.ts` 用 esbuild 打成的单文件（IIFE，全局 `LeiBoxPixelToggle.mountPixelToggle`）。 |
| `source/` | 原压缩包里的 React 外壳、引擎、类型、运行时与 README，供对照。 |
| `../js/pixel-theme-toggle.js` | 站点挂载器：创建裁切容器、挂载引擎、同步 `html[data-theme]`、更新无障碍文案与焦点样式。 |
| `../css/leibox.css` | `.pixel-theme`：把组件自带的 720×540 场景裁成导航里的紧凑开关（桌面 96×48，1180px 以下 84×48）。 |

## 站内接入

- 原引擎默认开启点击音效；本站传入 `sound: false`，不发出声音。
- 开关本身的 `aria-checked` 由引擎维护；站点只同步 `aria-label` / `title`，并在键盘聚焦时显示外框焦点环。
- 主题仍由页面原有逻辑作为唯一状态源：`site.js`（旧站）/ `leibox.js`（新站）读写 `data-theme`、存储和 meta；页面切换走 `LeiBoxTheme.turn` 的墨汁转场（WebGL2 不可用时退回湖面波涛）。开关通过 `MutationObserver` 跟随最终主题。
- 原压缩包未附独立 LICENSE 文件，原 README 与源码原样保留在 `source/`。

## 重建组件

```sh
npm install esbuild
npx esbuild PixelToggleEngine.js --bundle --format=iife --global-name=LeiBoxPixelToggle \
  --minify --target=es2020 --legal-comments=inline --outfile=pixel-toggle.bundle.js
```
