# 第三方资源与许可

版本及完整依赖树以 [package-lock.json](package-lock.json) 为准。构建时由 Vite 将实际打包依赖的许可信息汇总到 `dist/licenses/dependencies.md`。Fiber 安装包仅声明 MIT，汇总中没有其单独许可全文，公开发布前需复核。

| 资源 | 来源及许可 | P2 用途 |
| --- | --- | --- |
| React、React DOM、Scheduler | [React](https://github.com/facebook/react)，[MIT 全文](public/licenses/React-MIT.txt) | 页面运行库，三者的许可文件逐字节相同 |
| Alpha Lyrae Medium | [Fontfabric / Vega Protocol](https://github.com/vegaprotocol/alpha-lyrae/tree/d7d51ca6945aebeca57077320535362a959b2ca8)，[版权声明与 SIL OFL 1.1](public/licenses/AlphaLyrae-OFL.txt) | 本地字标和标题字体，原始 WOFF2 |
| Vite / create-vite | [Vite](https://github.com/vitejs/vite)，MIT | React TypeScript 模板与构建工具 |
| Three.js、React Three Fiber、Drei | [Three.js](https://github.com/mrdoob/three.js)、[Fiber](https://github.com/pmndrs/react-three-fiber)、[Drei](https://github.com/pmndrs/drei)，MIT | 延迟加载局部摄影棚、GLB 解析、光照与按需渲染 |
| GSAP、@gsap/react | [GSAP Standard License](https://gsap.com/standard-license/) | gsap 3.15.1（含 ScrollTrigger）及 @gsap/react 2.1.2，用于滚动、倾斜和 React 生命周期管理 |

随构建分发 React 及 Alpha Lyrae 的许可。GSAP 与 React 适配器的许可链接依照本地包的 package.json 和源文件头记录。ScrollTrigger 为 Copyright 2008–2026, GreenSock，@gsap/react 为 Copyright 2025, GreenSock。公开发布前复核授权条款。

参考 [Codrops On-Scroll Shape Morph](https://tympanus.net/Development/OnScrollShapeMorph/) 的 [滚动示例](https://github.com/codrops/OnScrollShapeMorph/blob/feec0a5/js/index.js) 和 [鼠标倾斜示例](https://github.com/codrops/OnScrollShapeMorph/blob/feec0a5/js/interactive-tilt.js)，版本 feec0a5，[MIT](https://github.com/codrops/OnScrollShapeMorph/blob/feec0a5/LICENSE)，Copyright (c) 2009–2022 Codrops。P1 独立编写滚动时间轴和倾斜逻辑，未复制示例代码、图片或字体。

站点作者应在公开展示前补充各自模型、品牌与海报的来源和许可。
