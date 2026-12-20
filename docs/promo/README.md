# Promo film · 项目宣传片

三语宣传片《把电路立起来看》— 80 秒，从「灯泡会吃掉电流吗？」开始，先猜、再看、动手拖，最后回到那盏灯。

## 成片 / Files

| 版本 | 时长 | 视频 | 字幕轨 | 文字稿 | 海报 |
|:--|--:|:--|:--|:--|:--|
| 中文 | 80.8 s | [promo-zh.mp4](promo-zh.mp4) | [promo-zh.vtt](promo-zh.vtt) | [transcript-zh.md](transcript-zh.md) | [poster-zh.jpg](poster-zh.jpg) |
| English | 80.0 s | [promo-en.mp4](promo-en.mp4) | [promo-en.vtt](promo-en.vtt) | [transcript-en.md](transcript-en.md) | [poster-en.jpg](poster-en.jpg) |
| Deutsch | 81.7 s | [promo-de.mp4](promo-de.mp4) | [promo-de.vtt](promo-de.vtt) | [transcript-de.md](transcript-de.md) | [poster-de.jpg](poster-de.jpg) |

- **规格**：MP4 · H.264 High · yuv420p · 1920×1080 · 30 fps · AAC 48 kHz 立体声 · faststart · 综合响度约 −16 LUFS（真峰值 ≤ −1.4 dBFS）。
- **无障碍**：旁白语言与画面字幕一致；字幕已烧录，同时提供 WebVTT 字轨和 Markdown 文字稿。网页内 `<video controls preload="metadata" playsinline>`，**不自动播放**，提供播放、暂停、静音/音量与全屏控制。
- **播放位置**：中文 landing <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film>，English `…/en/#film`，Deutsch `…/de/#film`。README 里的海报图点击后跳转到对应 landing 的 `#film` 区块（GitHub 的 Markdown 不直接嵌入仓库内的 mp4）。
- **脚本**：[script.md](script.md)。初稿由 S 档模型按调研和项目事实撰写（91 秒、11 镜、三语各 21 句）；制作时按真实合成语音时长定为 80–82 秒，保留全部镜头顺序、三语 21 句结构与唯一 CTA。
- **音乐与声音**：背景音乐和界面提示音为本项目用 `numpy` 原创合成的器乐/音效，无歌词、无第三方采样；旁白由 `edge-tts` 神经语音合成（zh-CN-Yunxi、en-US-Andrew、de-DE-Christoph）。
- **画面**：全部来自 2026-12-20 的当前线上界面真实抓帧（1920×1080；游戏模电第 1 / 8 章、LE-EA 首页与 H 桥实验台的四象限/回馈制动状态、三语选择页），再以确定性时间线做推拉、聚焦、高亮与光标演示；没有使用实拍、第三方镜头或无法实现的转场。H 桥演示止于直流母线回馈，不宣称能量回到电网。

## 调研与创作取舍

做宣传片前先查了公开资料，主要结论（来源见下）：

- **前 30 秒必须兑现承诺**：YouTube 帮助把「前 30 秒后仍观看的比例」作为 intro 留存；YouTube 官方博客对 Shorts 创作者的访谈强调 hook 要在第一秒发生；Google Ads 的 ABCD 原则要求 Attention → Branding → Connection → Direction。
- **Show, don't tell**：主体是真实产品在工作。每个镜头只讲一件事，旁白只补意义。因此成片里没有公司介绍式的开场、没有功能清单念稿，而是直接进入第 1 章的真实亮灯电路。
- **短，但信息要在前半段交付**：Wistia 的 State of Video 报告指出视频越长、engagement 通常越低；TechSmith 建议视频「需要多长就多长，但尽可能短，别让屏幕静止太久」。本项目硬下限是 60 秒，成片落在约 80 秒，前 30 秒已包含钩子、定位、先猜再看与真实 3D 演示。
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

片中出现的事实都能在仓库里找到出处：19 章《游戏模电》、11 章 LE-EA（0–10）+ H 桥四象限实验台、20 篇讲义、11 篇答案、中/EN/DE 三语、无外部 CDN、`python -m http.server 8000` 本地运行、`docker compose up -d --build` 自托管、代码 MIT / 教学内容 CC BY-NC-SA 4.0、`assets/vendor/three.min.js`（0.160.0）、本地字体。没有使用用户数、Star 数、成绩提升、就业、奖项或任何未核实的数据。

## 许可

宣传片作为项目教学内容的一部分，随本仓库按 **CC BY-NC-SA 4.0** 提供（代码仍为 MIT）；音乐与音效为本项目原创合成。配音为合成语音，不代表任何真人出镜或背书。
