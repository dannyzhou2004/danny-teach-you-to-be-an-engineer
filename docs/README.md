# docs

仓库展示用到的截图与社交预览图（不含运行期依赖）；三语宣传片、海报、字幕轨、文字稿与脚本见 [promo/](promo/README.md)；新增课程接口说明见 [courses/](courses/README.md)。

| 文件 | 用途 |
|---|---|
| `images/hero-main-3d.jpg` | 中文 README 头图：《游戏模电》第 8 章 3D 分步讲解（当前界面，含 中·EN·DE 切换） |
| `images/main-pn.jpg` | 中文 README 截图：PN 结 · 二极管为什么单向导电 |
| `images/le-ea-lab.jpg` | 中文 README 截图：LE-EA 的 H 桥直流电机四象限驱动实验台 |
| `images/le-ea-home.jpg` | 中文 README 截图：LE-EA 首页的能量链 |
| `images/lab.jpg` | 中文 README 截图：模电图解实验室 · 共射放大电路实验台 |
| `images/en/`、`images/de/` | 英文 / 德文对应截图（同名 5 张：`hero-main-3d.jpg`、`main-pn.jpg`、`le-ea-lab.jpg`、`le-ea-home.jpg`、`lab.jpg`），`README.en.md`/`README.de.md` 与 `en|de/index.html` 已改指向这些本地化截图 |
| `images/landing.jpg` | 中文 landing（`zh/index.html`）全页预览（备用，2026-12-20 重抓） |
| `images/en/landing.jpg`、`images/de/landing.jpg` | EN / DE landing 全页预览（备用） |
| `images/social-preview.png` | GitHub 社交预览图（1280×640；2026-12-20 更新为三语选择页；仓库 Settings → Social preview 手动上传） |
| `courses/README.md` | 新增课程接口说明：`course-catalog.json`、渲染脚本 `assets/js/course-catalog.js`、校验器 `tools/check-course-catalog.mjs` 与新增课程步骤 |
| `i18n/glossary.md` | 中-英-德术语对照表（用词基准） |
| `i18n/README.md` | 多语言结构与进度说明 |

截图由本地静态服务器 + Headless Chrome 抓取，经 Pillow 压缩/缩放，内容为 2026-12-20 当下源码的真实渲染结果：
游戏模电页在 1728×1080 视口截取后缩放为 1280×800；LE-EA 与 lab 页在 1440×900 视口截取后缩放为 1280×800。中 / 英 / 德三套截图为各自语言版本的真实界面。
