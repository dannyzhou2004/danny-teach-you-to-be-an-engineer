# 多语言（翻译）说明 · i18n

本目录是英文 / 德文翻译试点的公共资料；翻译以**中文原文为准**，英文与德文为演绎作品，沿用 CC BY-NC-SA 4.0（代码 MIT）。

## 当前进度：P0 试点已完成

| 内容 | 中文 | English | Deutsch | 状态 |
|---|---|---|---|---|
| 仓库 README | `README.md` | `README.en.md` | `README.de.md` | ✅ P0 |
| 总入口 landing | `index.html` | `en/index.html` | `de/index.html` | ✅ P0 |
| 术语对照表（中-英-德） | — | [glossary.md](glossary.md) | — | ✅ P0 |
| 《游戏模电》19 章正文 / UI | `网页源码/电子过山车/` | 待做 | 待做 | ⏳ P1 |
| 《LE-EA 入门》11 章 + 实验台 | `网页源码/电力电子与电气传动入门/` | 待做 | 待做 | ⏳ P2 |
| 讲义 20 篇 + 答案 11 篇 | `模电讲义/`、`模电答案/` | 待做 | 待做 | ⏳ P3 |

- 试点阶段，`en/index.html`、`de/index.html` 的入口按钮暂时指向中文版交互站点（页面上有说明）。
- 翻译风格：英文保持原文教学口吻；**德文用 du**；公式、数值、单位、代码标识符、路径不翻译。
- 术语以 [glossary.md](glossary.md) 为准（第 3 部分直接沿用 LE-EA `js/gloss.js` 的现成英/德术语列，117 条；第 1、2 部分为 P0 新增）。
- 结构：中文留根目录；`en/`、`de/` 与中文同构镜像；`assets/`、`docs/images/` 共享。见 `_review/多语言方案评估-2026-12-19.md`。
