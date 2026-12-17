# LeiBox · Liquid Glass 组件适配说明

本站使用了 [LeiBox](https://ui.byunie.com) 的 Liquid Glass 组件的**材质语言与交互**，并以零依赖的静态 CSS / JS 移植，保证官网双击 `index.html` 也能离线使用。页面主题转场使用浏览器原生 WebGL2 实现的墨汁效果，不引入外部运行时。

## 用到的组件

| LeiBox 组件 | 在站内的用途 |
| --- | --- |
| `liquid-glass-theme-toggle` / Glass Theme Toggle | 顶栏主题按钮的液态玻璃胶囊容器；实际开关由 PixelToggle 渲染（见 `assets/toggle/README.md`） |
| `glass-button-group` / Glass Button Group | 顶栏「主题 + 菜单」共用一个液态玻璃胶囊；旧站还用于导航组 |
| `glass-button` / Glass Button | 主按钮与弹层关闭键的指针高光、按压回弹、轻微跟手拖拽 |
| `glass-card` / Glass Card | 旧站的品牌速写 / 山场图 / 海报卡；新站喜见山到店信息、空间 facts 玻璃卡 |
| `glass-dialog` / Glass Dialog | 旧站产品详情弹层；新站产品详情 sheet 的玻璃边缘与关闭键 |
| `glass-toast` / Glass Toast | 复制微信 / 账号后的提示条 |

## 主题切换效果

- 主路径：`assets/js/ink-transition.js` 的原生 WebGL2 墨汁转场，约 1.9s。透明墨迹从开关处向外漫开，带不规则边缘、触须与飞溅，完全盖住页面后切换主题，再收回到开关处。
- 兜底：WebGL2 / 着色器不可用时，退回基于 LeiBox `THEME_PALETTE` 调色与节奏的湖面波涛。
- 尊重 `prefers-reduced-motion`：减少动效时直接切换。
- 日夜开关本身由 PixelToggle 渲染；主题状态仍由 `site.js`（旧站）/ `leibox.js`（新站）持有。
- 旧站默认夜间，可切瓷白日间；新站默认日间，可切墨绿夜间，选择写入本地存储。

## 来源与许可

- LeiBox 组件库：https://ui.byunie.com
- 原 Liquid Glass 引擎与主题光带：Bilal Abdullah Gürşen，https://github.com/bilalgursen/liquid-glass
- 墨汁转场视觉方向参考 Framer Marketplace 的 Ink Theme Toggle：https://marketplace.framer.com/marketplace/components/ink-theme-toggle/
- 许可：MIT。原始 LICENSE 见 `assets/leibox/LICENSE`；组件源码参考放在 `assets/leibox/source/`。
- 保留原设计者与 LeiBox 的署名；本目录中的 `assets/js/leibox.js`、`assets/css/leibox.css` 是针对静态站的移植实现，并未直接引入 React / Tailwind；墨汁转场只使用浏览器原生 WebGL2，不引入 Three.js。
