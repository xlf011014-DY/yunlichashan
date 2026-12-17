# 首页茶品隧道（AlbumCoverTunnel）

首页「茶山产品」区使用的 3D 封面隧道来自用户提供的 `leibox-album-cover-tunnel-react.zip`。
交互与视觉沿用原组件：滚轮 / 上下拖动穿行，悬停吸起，点击飞入中央，方向键切换，空格暂停。
站内加载器额外把「点击任意封面」接到茶品详情：点中央或周围的封面都会打开对应茶品；方向键切换只更换中央茶品，不弹窗。

## 文件

| 文件 | 作用 |
| --- | --- |
| `album-tunnel.bundle.js` | 把原 `AlbumCoverTunnelEngine.js` 与 three.js r185.1 用 esbuild 打成的单文件（IIFE，全局 `LeiBoxAlbumTunnel.mountAlbumCoverTunnel`）。 |
| `../js/home-tunnel.js` | 首页加载器：滚到产品区附近再按需加载组件与封面；同步站点日夜主题和容器高度。 |
| `../js/tunnel-covers.js` | 42 款茶品图（512×512 WebP，data URL）及 id / 茶名，顺序与首页“当前茶品”对应。 |
| `source/` | 原压缩包的 React 外壳、类型、运行时与引擎源码（引擎已去掉约 4.5 MB 演示封面），供对照。 |
| `LICENSE-three.txt` | three.js 的 MIT 许可。 |

## 相对原包的改动

- 去掉原包内嵌的演示用专辑封面（约 4.5 MB base64），改用站内 42 款产品图；`images` 始终由站点传入。
- 把无障碍与提示文案里的“专辑封面”改为“茶品 / 茶品封面”，渲染和交互代码未改。
- React 外壳在静态站里由 `home-tunnel.js` 代替挂载，页面不需要 React 运行时。
- 交互声明与 three.js 许可注释保留在 `album-tunnel.bundle.js` 顶部。

## 更新封面

产品数据里的 `image` 或产品顺序变动后，在站点根目录运行：

```sh
python _tools/gen-tunnel-covers.py
```

会重新生成 `assets/js/tunnel-covers.js`（需要 Python 与 Pillow）。首页标题旁的款数、`data-tunnel-current` 的初始茶名按需同步修改。
