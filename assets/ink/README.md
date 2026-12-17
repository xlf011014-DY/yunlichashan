# Ink 墨汁主题转场

页面主题（日间 / 夜间）切换时播放的墨汁效果，实现文件为 `../js/ink-transition.js`。

- 原生 WebGL2 片元着色器 + 透明画布，不引入 Three.js 或其他运行时库。
- 时长约 1.9 秒：墨迹从导航里的 PixelToggle 位置向外漫开，带不规则波动边缘、触须和小飞溅；墨迹完全盖住页面时切换主题，随后收回到开关处，露出新主题。
- 视觉方向参考 Framer Marketplace 的 Ink Theme Toggle 组件；着色器、时间线与接入均为本站原创实现，未引入该组件源码。
- 触发时固定从开关位置生长；开关本身仍是 PixelToggle。
- WebGL2 或着色器不可用时，`leibox.js` 会退回湖面波涛。
- `prefers-reduced-motion: reduce` 时直接切换主题。
- 在 `leibox.js` 中通过 `window.LeiBoxTheme.turn()` / `window.LeiBoxInk.play()` 调用；`site.js`（旧站）或 `leibox.js`（新站）仍负责读写 `data-theme`。

参考：https://marketplace.framer.com/marketplace/components/ink-theme-toggle/