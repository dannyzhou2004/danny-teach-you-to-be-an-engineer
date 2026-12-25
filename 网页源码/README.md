# 网页源码

四门课程，都是纯静态页面；中、英、德三种语言共用一份代码，译文在各课的 `lang/` 里。页面用相对路径加载脚本与样式，字体与 three.js 在仓库根目录的 [`assets/`](../assets/README.md)。

| 目录 | 说明 | 入口文件 |
|---|---|---|
| [`知识地图/`](知识地图/index.html) | **全城来电（首页）**：四门课的城市地图，三个修电路的关卡，一间可以自己搭电路的工坊 | [`index.html`](知识地图/index.html) |
| [`电子过山车/`](电子过山车/index.html) | **《游戏模电》**：19 章 3D 分步讲解，每章交互图、共射实验台、小测验与术语表 | [`index.html`](电子过山车/index.html) |
| [`电力电子与电气传动入门/`](电力电子与电气传动入门/index.html) | **LE-EA 入门**：11 章 + H 桥直流电机四象限驱动实验台 + 补充模块（PFC、变频器整机、驱动保护、编码器、V/f 与 FOC 等） | [`index.html`](电力电子与电气传动入门/index.html) |
| [`电路入门/`](电路入门/index.html) | **电路入门**：14 章分步讲解 + 电路实验台 + 每章分级习题 | [`index.html`](电路入门/index.html) |
| [`数电入门/`](数电入门/index.html) | **数电入门**：14 章分步讲解 + 数字实验台 + 每章分级习题 | [`index.html`](数电入门/index.html) |
| [`电子过山车/drill/`](电子过山车/drill/index.html) | **《游戏模电》习题册**：19 章分级习题与逐步解答 | [`index.html`](电子过山车/drill/index.html) |
| [`电子过山车/lab/`](电子过山车/lab/index.html) | 模电图解实验室：共射放大电路实验台与 10 章交互图，也是《游戏模电》「实验室」里打开的页面 | [`index.html`](电子过山车/lab/index.html) |

- `知识地图/`：每个街区一个文件 `districts/<id>.js`，加一门课就加一个文件，再在 `districts.js` 的清单里登记；`levels.js` 是关卡，`templates.js` 是工坊里的电路，`sim.js` 是求解器；搜索术语在 `lang/<语言>/terms.js`。
- `电子过山车/js/`：游戏模电的 3D 场景、仿真、故事脚本与界面逻辑。
- `电力电子与电气传动入门/js/`：LE-EA 的 3D 面板、交互图、讲义内容与实验台；`d*.js` 是各章的分级习题。
- `电路入门/`、`数电入门/`：用仓库根目录的公共框架 [`assets/kit/`](../assets/kit/) 搭成，写法见 [docs/courses/kit.md](../docs/courses/kit.md)。
- `模电图解实验室/`：旧地址，会自动跳到 `电子过山车/lab/`。
- 直接打开 HTML 文件时，浏览器可能因 `file://` 限制加载不了脚本；请用本地静态服务器（见根目录 [README](../README.md) 的“本地运行”），或使用[在线版](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/)。
- 本目录里不含图片或字体文件：所有图形由代码绘制；字体与 three.js 位于仓库根目录的 `assets/`。
