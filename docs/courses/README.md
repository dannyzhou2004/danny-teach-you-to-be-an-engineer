# 新增课程接口（course catalog）

**状态**：已预留（2026-12-20）。入口是仓库根的 [`course-catalog.json`](../../course-catalog.json)，渲染脚本是 [`assets/js/course-catalog.js`](../../assets/js/course-catalog.js)，校验器是 [`tools/check-course-catalog.mjs`](../../tools/check-course-catalog.mjs)。

网站是纯静态 GitHub Pages，没有打包步骤。三张语言首页（`zh/index.html`、`en/index.html`、`de/index.html`）在原有课程卡片之后各预留了一个空容器：

```html
<section class="cards" id="more-courses" aria-label="More courses" style="display:none"></section>
```

页面加载时 `assets/js/course-catalog.js` 读取 `course-catalog.json`，把 `status: "live"` 的课程作为新卡片（复用现有 `.card` / `.tags` / `.grow` / `.go` 样式）追加到该容器。**目录为空时容器保持隐藏，现有页面零变化。**

## 当前占位卡片（2026-12-20，设计预览）

三语 landing 现在在原有「游戏模电 / LE-EA」两张卡片下面、旧实验室卡片上面，各放了两张静态灰色占位卡：

- `#wip-circuits`：**电路**（en: Circuit Analysis，de: Schaltungen）；`#wip-digital`：**数电**（en: Digital Electronics，de: Digitale Elektronik）。
- 视觉：`.card.wip` 灰色卡片 + 灰色顶条/标签/禁用按钮 `.go.wip-go`；右上角斜条用黄黑警示条纹写 `正在施工` / `UNDER CONSTRUCTION` / `IM BAU`；右侧是渣土车施工标志 `assets/img/wip-truck.svg`（黄色菱形牌 + 倾倒的渣土车 + 锥桶 + 斜纹围栏），三语共用。
- 这两张是**静态 HTML 占位**（不是 `course-catalog.json` 的条目，也不可点击）；将来课程上线时：删除相应 `.card.wip` 占位块（以及该页 `<style>` 里的 `.card.wip` / `.wip-ribbon` 规则，如果已没有别的占位卡），把课程作为 `status: "live"` 的 entry 加入 `course-catalog.json`，按本文步骤校验即可。`assets/img/wip-truck.svg` 可在新课程需要施工标志时继续复用。

## 现在能自动做什么

- 在三语 landing 的原有卡片之后追加任意数量的新课程卡片（按 `order` 升序）。
- 卡片内容来自 JSON：标签数组、标题、描述、要点数组、按钮文案、链接。
- 卡片链接以**仓库根为基准**书写，脚本在 landing 页前加 `../`；仓库改名或放在子路径下仍然有效。
- 每张卡片默认蓝色顶条；`tone` 可选 `blue`（默认）/ `red` / `gold` / `ink`。

## 仍需要手动做的事（接口不管这些）

- 课程页面本体与三语翻译；每一份都要有返回语言选择页/语言切换，并遵守仓库许可。
- 三份 README 的课程表、目录树、统计数字；`en/README`/`de/README` 的相应说明。
- 各 landing 的 hero 文案、`<meta name="description">`、`docs` 区等仍写死了“两门互动教程 + 旧实验室”之类的固定表述，加课后要手动改。
- 截图（`docs/images/{,en,de}/`）、宣传片、术语表、许可/第三方声明等。
- `course-catalog.json` 不会生成 README 表格，也不会改语言选择页（根 `index.html` 只列语言，不列课程）。

## 新增一门课程：步骤

1. **放课程文件**（建议用 ASCII 目录名，翻译/中文目录名也可，只要 URL 编码后能访问）：
   - 中文：`网页源码/<目录>/index.html`
   - 英文：`en/网页源码/<目录>/index.html`
   - 德文：`de/网页源码/<目录>/index.html`

   三份都从 landing 的同级相对路径被链接；共用资源放在 `assets/`。如果某语言尚未翻译，先不要把该语言填成 live（见 `status`）。

2. **在 `course-catalog.json` 追加一条 entry**（示例；请替换 id、路径与文案）：

```json
{
  "schemaVersion": 1,
  "courses": [
    {
      "id": "signals-and-systems",
      "status": "live",
      "order": 10,
      "tone": "red",
      "links": {
        "zh": "网页源码/信号与系统/index.html",
        "en": "en/网页源码/信号与系统/index.html",
        "de": "de/网页源码/信号与系统/index.html"
      },
      "text": {
        "zh": {
          "tags": ["信号与系统", "12 章 · 3D"],
          "title": "信号与系统：看图理解",
          "desc": "从正弦波、复数和傅里叶级数一路走到滤波与采样。",
          "bullets": ["12 章分步 3D 讲解", "每章一张可拖动的互动图"],
          "cta": "进入信号与系统"
        },
        "en": {
          "tags": ["Signals & systems", "12 chapters · 3D"],
          "title": "Signals & Systems, Visually",
          "desc": "From sine waves, complex numbers and Fourier series to filters and sampling.",
          "bullets": ["12 chapters of step-by-step 3D explanations", "One draggable interactive figure per chapter"],
          "cta": "Open Signals & Systems"
        },
        "de": {
          "tags": ["Signale & Systeme", "12 Kapitel · 3D"],
          "title": "Signale & Systeme, anschaulich",
          "desc": "Von Sinuswellen, komplexen Zahlen und Fourier-Reihen bis zu Filtern und Abtastung.",
          "bullets": ["12 Kapitel Schritt-für-Schritt in 3D", "Ein ziehbares interaktives Bild pro Kapitel"],
          "cta": "Signale & Systeme öffnen"
        }
      }
    }
  ]
}
```

3. **跑校验**（在仓库根）：

   ```powershell
   node tools/check-course-catalog.mjs
   ```

   校验 schema、id 唯一性、`status`/`tone`/`order` 取值、每语言必填字段，以及 live 课程的每个 `links.<lang>` 是否指向仓库内真实存在的 HTML 文件。也可以传另一个 JSON 路径（相对仓库根；放在仓库根的临时文件、不提交）做预检，例如 `node tools/check-course-catalog.mjs draft-catalog.json`。

4. **本地预览**：

   ```powershell
   python -m http.server 8000
   ```

   分别打开 `/zh/`、`/en/`、`/de/`：新卡片应出现在原有卡片后面、“界面截图”之前；三语卡片的按钮分别能打开三个语言页面。改完 `course-catalog.json` 后如果浏览器缓存，硬刷新一次（脚本请求用 `no-cache`，Pages 侧更新通常需要等部署）。

5. **同步手动文案**（见上）：README / landing hero 与 meta / 截图 / 术语表 / 许可；然后按现有流程检查链接与截图，再提交。

## 字段说明

| 字段 | 必填 | 说明 |
|---|---|---|
| `schemaVersion` | 是 | 当前固定为 `1`；脚本只认 `1`，未知版本会拒绝渲染并在控制台警告。 |
| `courses` | 是 | 数组；初始为空 `[]`。 |
| `courses[].id` | 是 | 小写 kebab-case（`a-z0-9` + 单连字符），全表唯一；卡片 DOM id 为 `course-<id>`。 |
| `courses[].status` | 是 | `live`（渲染且校验链接文件存在）或 `planned`（仅登记，landing 不显示；可先占位）。 |
| `courses[].order` | 否 | 数字，升序；缺省 100；同值按 id 排序。原有 3 张卡片不受影响，新卡片永远排在它们之后。 |
| `courses[].tone` | 否 | `blue` / `red` / `gold` / `ink`；缺省蓝色。 |
| `courses[].links.zh/.en/.de` | live 必填 | 仓库根相对的网页路径，不带前导 `/`、`..`、`?`、`#`；须是实际存在的 HTML 文件。 |
| `courses[].text.<lang>.title` | 是 | 标题；所有 status 都要三语标题。 |
| `courses[].text.<lang>.desc` | live 必填 | 简介。 |
| `courses[].text.<lang>.bullets` | live 必填 | 非空字符串数组。 |
| `courses[].text.<lang>.tags` | live 必填 | 非空字符串数组，渲染为标签小药丸。 |
| `courses[].text.<lang>.cta` | live 必填 | 按钮文字；缺省回退到 title（校验器会报缺失）。 |

当前支持的界面语言是 `zh` / `en` / `de`（从 landing 的 `<html lang>` 取主语言子标签）。若以后增加第四种语言：需要新增该语言 landing（并引用 `../assets/js/course-catalog.js`、加 `#more-courses` 容器），在脚本里扩展语言规范化，并在各 entry 的 `links`/`text` 增加该语言；校验器里的 `langs` 也要同步。

## 可行性与边界（为什么这样做）

- **可行**：现站无构建系统，新增课程原本要同时改三份 landing 的静态 HTML；把“追加卡片”做成 JSON + 小脚本后，新增一门 live 课程只剩“放文件 + 加一条 JSON + 跑校验”。已有三张名片（游戏模电、LE-EA、旧实验室）保持原来的静态 HTML、样式与位置，零迁移风险。
- **无外部依赖**：脚本只用 `fetch` + DOM API，文本全部用 `textContent` 写入（不拼接 HTML），路径拒绝协议、前导斜杠与 `..`。JSON 读取失败或字段不全时只在控制台 `console.warn`，不影响现有页面；为空时容器保持 `display:none`。
- **降级**：新卡片依赖 JavaScript；禁用 JS 时看不到目录里新增的卡片（原有三张卡片仍是静态 HTML，照常显示）。课程入口也会出现在 README 与别人分享的链接里，不依赖 landing 卡片才能到达。
- **不是构建期生成**：没有改造成全站生成器。如果以后希望 landing 的 hero/统计、三份 README 表格也由同一份数据自动生成，可以在现有 `tools/check-course-catalog.mjs` 旁边加一个生成脚本；目前为降低改动面，只预留“追加卡片”这一个接口。
- **没有自动翻译/自动截图**：新课程的翻译质量、截图与宣传素材仍需人工完成；`status: "planned"` 可以在素材未齐时先登记 id 与标题，等三语内容与链接齐全后改 `live` 再跑校验。

## 改动位置速查

| 位置 | 作用 |
|---|---|
| `course-catalog.json` | 新课程注册表（初始 `courses: []`）。 |
| `assets/js/course-catalog.js` | 读取 JSON、渲染 `#more-courses` 卡片。 |
| `zh/index.html`、`en/index.html`、`de/index.html` | 各加一个隐藏的 `#more-courses` 容器和 `defer` 脚本引用。 |
| `tools/check-course-catalog.mjs` | Node 校验器（发版前跑）。 |
| `docs/courses/README.md` | 本说明。 |
