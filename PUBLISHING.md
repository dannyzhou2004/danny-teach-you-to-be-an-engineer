# 发布与部署说明

本仓库是纯静态站点：没有构建步骤，所有脚本与字体都在仓库内（`assets/`），运行时不访问任何外部 CDN。
根目录的 `index.html` 是总入口，三个站点在 `网页源码/` 下；`模电讲义/`、`模电答案/` 是 Markdown 原件。

> 当前状态（2026-12-19 已上线）：公开仓库 <https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer>（public，默认分支 `main`），
> GitHub Pages 由 Actions 自动发布：<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/> 。
> 已确认并生效：仓库名 `danny-teach-you-to-be-an-engineer`、**public**、GitHub Pages 开放访问与下载（public 仓库默认支持 Code → Download ZIP）；
> 许可证（自 2026-12-20 起）为**代码 Danny Source-Available License 1.0 + 教学内容/宣传片 Danny Educational Content License 1.0**（非商业学习与教学、免费原样转发、仓库内协作；修改版对外分发与商业使用须作者书面许可），版权归仓库所有者；内部过程文档不进入公开仓库。
> 下文“首次发布”步骤保留作为记录 / 重建参考；日常更新只需 `git push`（推送到 `main` 会自动重新发布 Pages）。

## 一、GitHub Pages 发布

### 方式 A：用 gh CLI（已登录账号 `dannyzhou2004`）

在仓库根目录执行：

```powershell
$repo = "danny-teach-you-to-be-an-engineer"

# 1) 在 GitHub 上建一个空仓库（不要初始化 README / .gitignore / LICENSE）
gh repo create "dannyzhou2004/$repo" --public

# 2) 先启用 Pages，发布来源指定为 GitHub Actions（只需一次）
gh api --method POST "repos/dannyzhou2004/$repo/pages" -f build_type=workflow

# 3) 关联远端并推送 main
git remote add origin "https://github.com/dannyzhou2004/$repo.git"
git push -u origin main
```

推送后 `.github/workflows/pages.yml` 会自动发布。地址：`https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/`，
在仓库首页右侧的 About（或 Settings → Pages）里也能看到链接。

查看部署结果：

```powershell
gh run list --repo "dannyzhou2004/danny-teach-you-to-be-an-engineer" --limit 5
gh run view <run-id> --repo "dannyzhou2004/danny-teach-you-to-be-an-engineer"
```

> 如果先推送、后启用 Pages：第一次 workflow 会在部署步骤失败；启用 Pages 后在 Actions 页点
> **Re-run all jobs**（或再 push 一次）即可。

### 方式 B：在网页上手动操作

1. 打开 https://github.com/new ，Repository name 填 `danny-teach-you-to-be-an-engineer`，**不要**勾选 Add a README / .gitignore / license；
2. 在本仓库根目录执行：
   ```powershell
   git remote add origin "https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer.git"
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment**，Source 选 **GitHub Actions**；
4. 打开 **Actions**，确认 “Deploy static site to GitHub Pages” 已运行成功。

> 可见性说明：GitHub 免费账号只能从 **public** 仓库发布 Pages。public 仓库默认开放 `git clone` 与
> Code → Download ZIP（没有单独的“允许下载”开关，公开后无法收回已复制的副本）。

## 二、私有服务器 / 本机 Docker 部署

站点是纯静态文件，没有任何后端或构建步骤；three.js 与字体已随仓库托管，断网也能运行。

### 方式 1：Docker Compose（推荐）

服务器上需要 Docker 与 Docker Compose 插件，把仓库内容拷过去后在仓库根目录执行：

```bash
docker compose up -d --build
```

然后打开 `http://<服务器地址>:8080/`。端口可用环境变量改，例如 `PORT=9000 docker compose up -d --build`。
镜像基于 `nginx:1.27-alpine`，站点文件在镜像的 `/usr/share/nginx/html`；配置见 `deploy/nginx.conf`。

不用 Compose 也可以：

```bash
docker build -t danny-ee-tutorial .
docker run -d --name danny-ee-tutorial -p 8080:80 --restart unless-stopped danny-ee-tutorial
```

`.dockerignore` 已排除 `.git`、`.github`、`_review`、`Dockerfile`、`compose.yaml` 等，镜像里只有站点文件与文档。
改代码后重新 `docker compose up -d --build` 即可更新；静态资源的缓存策略是 30 天，文件名没带 hash 时刷新页面即可。

### 方式 2：已有 nginx / 任意静态服务器

把仓库目录（不含 `_review/`、`.git/`）作为站点根目录；可参考 `deploy/nginx.conf` 里的 `server` 块（把 `root` 改成实际路径）。
也可以在服务器上直接：

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

然后访问 `http://<服务器地址>:8000/`。

> 注意：不要把 `.git/` 或 `_review/` 暴露到网站根目录（`_review/` 里有本地留档和私密文档）。
> 用 Docker 时 `.dockerignore` 已处理；手动拷贝时请排除它们。

## 三、本地预览

在仓库根目录：

```powershell
python -m http.server 8000
```

| 入口 | 本地地址 |
|---|---|
| 总入口（发布后的首页） | http://localhost:8000/ |
| 游戏模电（19 章） | http://localhost:8000/网页源码/电子过山车/index.html |
| 电力电子与电气传动入门（LE-EA，11 章） | http://localhost:8000/网页源码/电力电子与电气传动入门/index.html |
| 模电图解实验室（旧版入口） | http://localhost:8000/网页源码/模电图解实验室/index.html |

资源全部为站内相对路径：three.js 在 `assets/vendor/three.min.js`，字体在 `assets/fonts/`（`fonts.css` + woff2）。
页面不再加载 `cdn.jsdelivr.net`、`fonts.googleapis.com` 或 `fonts.gstatic.com` 的任何资源。

## 四、仓库结构

| 路径 | 内容 |
|---|---|
| `index.html` | GitHub Pages 总入口：三语选择页（`/` → `zh/` `en/` `de/`） |
| `zh/` | 中文 landing（原根目录 landing 已搬到 `zh/index.html`） |
| `网页源码/电子过山车/` | 《游戏模电》源码（19 章）；`lab/` 是内嵌的模电图解实验室 |
| `网页源码/电力电子与电气传动入门/` | LE-EA 源码（11 章 + 实验台 + 补充模块）；`softfix/` 是软核文字补丁 |
| `网页源码/模电图解实验室/` | 旧版实验室入口（与 `电子过山车/lab/` 内容相同） |
| `模电讲义/`、`模电答案/` | 20 篇讲义、11 篇答案（Markdown） |
| `course-catalog.json` | 新课程注册表（schemaVersion 1，初始 `courses: []`）；新增课程只在这里追加 entry |
| `assets/js/course-catalog.js` | 读取 `course-catalog.json`，把 live 新课程卡片追加到三语 landing 的 `#more-courses` 容器（无构建、无依赖） |
| `tools/check-course-catalog.mjs` | 新课程目录校验器（Node，无依赖）：schema、字段、链接目标；发版前运行 `node tools/check-course-catalog.mjs` |
| `docs/courses/README.md` | 新增课程接口说明、字段表与示例 entry |
| `assets/vendor/` | `three.min.js`（0.160.0）+ `THREE-LICENSE.txt`（MIT） |
| `assets/fonts/` | Libre Franklin、Archivo 的 woff2 子集 + `fonts.css` + OFL 许可文本 |
| `docs/images/` | README/landing 截图：中文 5 张（`hero-main-3d.jpg`、`main-pn.jpg`、`le-ea-lab.jpg`、`le-ea-home.jpg`、`lab.jpg`），`en/`、`de/` 各 5 张本地化同名截图，`landing.jpg`（中文 landing 全页）；`social-preview.png` 为三语选择页社交预览（1280×640，2026-12-20 更新） |
| `docs/promo/` | 三语宣传片：`promo-zh.mp4` / `promo-en.mp4` / `promo-de.mp4`（各约 91 s，1080p30，H.264/AAC），`poster-*.jpg`，`promo-*.vtt`，`transcript-*.md`，制作说明 `README.md` 与脚本 `script.md`；landing 的 `#film` 区块用原生 `<video controls>` 播放，README 用海报图链接过去 |
| `en/`、`de/` | 英文 / 德文 landing + `网页源码/电子过山车/` 同构副本（P1 已完成全部 19 章；全部 397 条术语已译；不再显示“翻译中”提示）。`lab/` 副本已完成 EN/DE 翻译 |
| `README.en.md`、`README.de.md` | 英文 / 德文 README（根 README 顶部有语言切换） |
| `docs/i18n/` | 中-英-德术语对照表 `glossary.md` 与多语言进度说明 |
| `deploy/nginx.conf`、`Dockerfile`、`compose.yaml`、`.dockerignore` | 私有服务器 Docker 部署 |
| `LICENSE`、`LICENSE-CONTENT`、`LICENSE-FAQ.md`、`LICENSE-HISTORY.md`、`licenses/`、`THIRD-PARTY-NOTICES.md` | 代码 Danny Source-Available License 1.0；教学内容/宣传片 Danny Educational Content License 1.0；旧许可存档与第三方声明 |
| `.github/workflows/pages.yml` | 推送到 `main` 后自动发布 GitHub Pages |
| `PUBLISHING.md`、`README.md` | 发布说明、项目说明与参考资料 |

## 五、已处理事项与注意事项

- **隐私处理**：原有的私有 artifact 链接（讲义 67 处、README 3 处、旧版实验室页面两处副本各 3 处）已全部改为站内相对链接；
  仓库里不再包含 artifact ID 或任何私有链接。旧版实验室页面的“打开《游戏模电》”改为按当前路径自动跳到本地《游戏模电》。
- **供应链自托管**：`three@0.160.0` 已下载到 `assets/vendor/three.min.js`（MIT 原文在旁：`assets/vendor/THREE-LICENSE.txt`）；
  字体子集与 OFL 文本在 `assets/fonts/`。页面运行时只请求本站资源，适合私有服务器/离线部署。
- **内部过程文档**：大纲、打磨清单、测试脚本等不在仓库里，Git 历史也不包含；请勿把原始 zip 或 `_review/` 提交到公开仓库。
- **许可**（自 2026-12-20 起）：原创代码适用 **Danny Source-Available License 1.0**；讲义、答案、讲解文字与宣传片适用 **Danny Educational Content License 1.0**。两份许可均允许非商业学习、非商业课堂教学与学术使用、未修改副本的免费原样转发（须署名并附链接），以及在本仓库内提交 PR/Issue 协作；修改版只能提交回本仓库，商业使用与对外发布修改版须取得作者书面许可。
  2026-12-20 之前发布的版本仍按 MIT（代码）与 CC BY-NC-SA 4.0（内容）处理，旧授权不撤回、原文存档于 `licenses/legacy/`。第三方 three.js（MIT）与字体（SIL OFL 1.1）不变。版权归 `dannyzhou2004` 所有，详见 [LICENSE](LICENSE)、[LICENSE-CONTENT](LICENSE-CONTENT)、[LICENSE-FAQ.md](LICENSE-FAQ.md)、[LICENSE-HISTORY.md](LICENSE-HISTORY.md)。
- **教材与原创性**：README 的“参考资料与原创声明”已写明只参考公开教材/课程的体系、术语与章节顺序，不是照抄；图形由代码绘制，
  仓库里没有教材图片或扫描件。各章末尾的“教材对照”是参考阅读索引。
- **重复代码**：`网页源码/电子过山车/lab/` 与 `网页源码/模电图解实验室/` 的 15 个文件仍逐字节相同（其中 `COASTER` 的路径表达式按
  `location.pathname` 自动区分两处位置）；以后改动需两边同步。
- **GitHub Pages 配置**：`.nojekyll` 存在，workflow 的 `upload-pages-artifact` 设了 `include-hidden-files: true`（默认会排除 `.nojekyll`）。
- **仓库展示**：README 已补横幅截图、状态徽章、在线入口表、2×2 截图、快速开始、目录树与各目录索引页（`网页源码/README.md`、`模电讲义/README.md`、`模电答案/README.md`、`assets/README.md`、`docs/README.md`）；首页加了 4 张截图与锚点（`#main` / `#leea` / `#lab`）。GitHub 的社交预览图需在仓库 **Settings → General → Social preview** 手动上传 `docs/images/social-preview.png`（API 不支持设置）；仓库 homepage、description、topics 已通过 CLI 设置。
- **多语言（2026-12-19 起）**：同仓库、`zh/` `en/` `de/` 三语 landing 并列，根 `/` 为三语选择页（三张等权卡片，不检测语言）；中文交互站与讲义留在根目录（原有深链接不变），共享 `assets/`、`docs/images/`。P0（README、landing、约 230 条中英德术语表）已上线。**P1 全部完成（第 1–19 章）**：`en/`、`de/` 的 `网页源码/电子过山车/` 副本——全站界面壳（19 章名、小节名、新手指南、UI 文案等）+ 19 章全部正文/3D 标签/总结/比喻/小测验/“算一算”练习/故障问答/共用电路图 UI；`glossary.js` 两个语言都覆盖注入了全部 397 条术语译文，并用中文章节引用提示做消歧。`trNote.hidden = true`（不再显示“翻译中”提示）。站内顶栏右侧有 中 · EN · DE 切换，保留当前章/步（`?step=N#chN`，N 为 1-based 显示步号）；中文/英文/德文页面均支持 `?step=`；切换章节会自动清掉旧的 `?step`。英文/德文 landing 的《游戏模电》与 LE-EA 按钮已指向对应本地化副本。德文用 du 口吻；术语按 `docs/i18n/glossary.md`。✅ P1 游戏模电 19 章已完成。✅ P2 LE-EA（11 章 + 实验台 + 补充模块 + softfix）已完成：en/、de/ 副本含全量 UI/3D/讲义/术语表，顶栏有 中·EN·DE（保留当前 hash 视图）与“返回语言选择”链接；en/de landing 与 README 的 LE-EA 入口已指向本地化副本。✅ P3 讲义 20 篇 + 答案 11 篇已完成：en/、de/ 的 `模电讲义/`、`模电答案/`（同文件名镜像）；en/de landing 的 Lecture notes & answers 与 README 已指向本地化版本。P2 的 LE-EA 与 P3 的讲义/答案均已完成；截图替换待后续。
- **上线验证（2026-12-19/20）**：GitHub Actions “Deploy static site to GitHub Pages” 已成功发布；此前 9 条中文路由 headless Chrome 检查 0 报错/0 404/0 外部主机请求；第 1–3 章批次后 live-check 扩到 15 条路由（新增 en/de 游戏模电第 1–3 章）同样 0 错误、0 外部主机；线上 `main.js`/`glossary.js` 与本地哈希一致。后续修复与“返回语言选择”链接见 git 提交记录。
- **仍未实测**：Docker 镜像构建与运行（本机未安装 Docker）、私有服务器真机部署；可在服务器上按上文 `docker compose up -d --build` 验收。
