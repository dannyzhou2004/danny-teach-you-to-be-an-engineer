# Promo film · 项目宣传片

三语宣传片《把电路立起来看》— 约 91 秒。开场问题：**「电机刹车时，能量去哪了？」** 从 LE-EA 的 H 桥四象限实验台出发，先猜、再点、看数据与真实波形；随后看到 3D「电压 = 高度」、软核/硬核、三语切换、离线与自托管，以及两份新许可。结尾回到那台电机：**「没有制动电阻，会怎样？」**

## 成片 / Files

| 版本 | 时长 | 视频 | 字幕轨 | 文字稿 | 海报 |
|:--|--:|:--|:--|:--|:--|
| 中文 | 91.8 s | [promo-zh.mp4](promo-zh.mp4) | [promo-zh.vtt](promo-zh.vtt) | [transcript-zh.md](transcript-zh.md) | [poster-zh.jpg](poster-zh.jpg) |
| English | 91.9 s | [promo-en.mp4](promo-en.mp4) | [promo-en.vtt](promo-en.vtt) | [transcript-en.md](transcript-en.md) | [poster-en.jpg](poster-en.jpg) |
| Deutsch | 90.8 s | [promo-de.mp4](promo-de.mp4) | [promo-de.vtt](promo-de.vtt) | [transcript-de.md](transcript-de.md) | [poster-de.jpg](poster-de.jpg) |

- **规格**：MP4 · H.264 High · yuv420p · bt709 · 1920×1080 · 30 fps · AAC 48 kHz 立体声 · faststart · 每语约 48.5–50.5 MB · 综合响度约 −16 LUFS（真峰值 −1.5 dBFS）。
- **无障碍**：旁白语言与画面字幕一致；字幕已烧录，同时提供 WebVTT 字轨和 Markdown 文字稿。网页内 `<video controls preload="metadata" playsinline>`，**不自动播放**，提供播放、暂停、静音/音量与全屏控制。
- **播放位置**：中文 landing <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film>，English `…/en/#film`，Deutsch `…/de/#film`。README 里的海报图点击后跳转到对应 landing 的 `#film` 区块（GitHub 的 Markdown 不直接嵌入仓库内的 mp4）。
- **脚本**：[script.md](script.md)。首版 PROMO-S-01 由 S 档（codex/gpt-6.3-astra high）按调研和项目事实撰写，原以「灯泡会吃掉电流吗？」开场；用户否决该开场并选定新例子后，由 S 档重写为 **PROMO-S-02**：保持 11 镜、三语各 21 句与 cue→镜头映射，开场改为「电机刹车时，能量去哪了？」，结尾回扣与唯一 CTA 也随之改为这台电机。成片按真实合成语音时长重排为约 91 秒（普通句间停顿 0.4 s；三处思考/阅读留白 1.6 s；尾卡留 1.8 s）。
- **音乐与声音**：背景音乐和界面提示音为本项目用 `numpy` 原创合成的器乐/音效，无歌词、无第三方采样；旁白由 `edge-tts` 神经语音合成（zh-CN-Yunxi、en-US-Andrew、de-DE-Christoph）。
- **画面**：全部来自项目当前界面的真实抓帧（1920×1080；LE-EA 首页/顶部、H 桥实验台额定电动 → D 0.78 → 拖动负载转矩 → 回馈制动减速 → n–M 平面；游戏模电第 8 章硬核/软核/公式；三语选择页），再以确定性时间线做推拉、聚焦、高亮、标注与光标演示。没有实拍、第三方镜头或无法实现的转场。回馈制动演示明确能量回到**直流母线**；制动电阻的保护机理以真实电路 + `U_d > 275 V` 条件标注呈现，未伪称某张截图中制动电阻已真实接通。**不使用**旧版第 1 章灯泡画面或灯泡例子。

## 调研与创作取舍

做宣传片前先查了公开资料，主要结论（来源见下）：

- **前 30 秒必须兑现承诺**：YouTube 帮助把「前 30 秒后仍观看的比例」作为 intro 留存；YouTube 官方博客对 Shorts 创作者的访谈强调 hook 要在第一秒发生；Google Ads 的 ABCD 原则要求 Attention → Branding → Connection → Direction。
- **Show, don't tell**：主体是真实产品在工作。每个镜头只讲一件事，旁白只补意义。因此成片直接进入 LE-EA 的真实 H 桥电机实验台，用一个具体的工程问题开场，再用先猜后点、真实读数与波形兑现答案。
- **短，但信息要在前半段交付**：Wistia 的 State of Video 报告指出视频越长、engagement 通常越低；TechSmith 建议视频「需要多长就多长，但尽可能短，别让屏幕静止太久」。本项目硬下限是 60 秒，成片约 91 秒；前 30 秒已包含钩子、入门定位、预测—点击、回馈制动的真实状态、正/负电流与转矩标注，以及「能量回到直流母线」的答案。
- **可访问性与控制权**：NN/g《Video Usability》建议提供字幕与文字稿，并给用户播放/暂停/静音控制；W3C WCAG 2.2 SC 1.2.2 要求预录同步媒体提供字幕。我们因此同时做烧录字幕、外挂 VTT 和文字稿，页面不自动播放。
- **落地格式**：GitHub 文档《Attaching files》建议 H.264 以获得最大兼容性；GitHub Markdown 不支持用 `<video>` 或相对路径嵌入仓库里的 mp4。因此视频托管在 GitHub Pages 的 landing 上，README 用海报图链接过去。

来源：

- YouTube Help · Measure key moments for audience retention — <https://support.google.com/youtube/answer/9314415>
- YouTube Blog · YouTube Shorts deep dive (hook within the first second) — <https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/>
- Google Ads Help · About the ABCDs of effective video ads — <https://support.google.com/google-ads/answer/14783551>
- Wistia · State of Video Report / video marketing statistics — <https://wistia.com/learn/marketing/video-marketing-statistics>
- TechSmith · How long should a video be — <https://www.techsmith.com/blog/ideal-training-video-length/>
- Nielsen Norman Group · Video Usability — <https://www.nngroup.com/articles/video-usability/>
- W3C WAI · Understanding SC 1.2.2 Captions (Prerecorded) — <https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html>
- GitHub Docs · Attaching files — <https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/attaching-files>

## 内容核对

片中出现的事实都能在仓库里找到出处：19 章《游戏模电》、11 章 LE-EA（0–10）+ H 桥四象限实验台、20 篇讲义、11 篇答案、中/EN/DE 三语、无外部 CDN、`python -m http.server 8000` 本地运行、`docker compose up -d --build` 自托管、`assets/vendor/three.min.js`（0.160.0）、本地字体。开场的真实界面读数来自当前三语 `bench-rated`、`bench-d78`、`bench-adj`、`bench-regen`、`nm-adj` 截图（2026-12-20 抓取）；镜 7 的接通阈值 `275 V` 来自 `js/lab.js`（低于 265 V 关闭）；「没有制动电阻」是实验台真实预设 `nobrake`（点击会触发过压保护，成片只悬停、不点击、不提前揭晓）。没有使用用户数、Star 数、成绩提升、就业、奖项或任何未核实的数据。

## 许可

宣传片（成片、海报、字幕、文字稿与脚本）作为项目教学内容的一部分，适用 **Danny Educational Content License 1.0**（`LICENSE-CONTENT`）；代码适用 **Danny Source-Available License 1.0**（`LICENSE`）。自 2026-12-20 起，本项目不再使用 MIT / CC BY-NC-SA 4.0。边界：个人非商业学习、非商业课堂教学与学术使用；未修改的完整副本可免费原样转发（须署名并附项目与许可链接）；修改版只能提交回本仓库；商业使用与对外发布修改版须取得作者书面许可；欢迎 Issue / PR，合并与发布由作者负责。旧版本的 MIT / CC 授权不撤回，存档见 `licenses/legacy/` 与 `LICENSE-HISTORY.md`；通俗说明见 `LICENSE-FAQ.md`；第三方 three.js（MIT）与字体（SIL OFL 1.1）不变。音乐与音效为本项目原创合成；配音为合成语音，不代表任何真人出镜或背书。
