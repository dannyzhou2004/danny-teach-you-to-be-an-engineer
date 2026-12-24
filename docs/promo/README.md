# Promo film · 项目宣传片

三语宣传片《一辆打不着的车》（*The car that won’t start* / *Das Auto, das nicht anspringt*）— 中文 98.6 秒、English 102.1 秒、Deutsch 105.4 秒。开场问题：**「电瓶还有 12 V，车怎么就是打不着？」** 万用表读数 12.0 V 却没有带负载；内阻涨到 50 mΩ，起动瞬间电压掉到 6.0 V。故事顺着这辆车串起四门课：电瓶/内阻 →《电路入门》；起动机大电流 → LE-EA H 桥实验台；车门报警灯 →《数电入门》的搭门游戏；继电器 1000 V 尖峰 → 续流二极管 →《游戏模电》钻进二极管里。随后四门课汇合、软/硬核、分级习题、三语切换、留一题，结尾卡回到电瓶图：**「内阻多大时，仪表刚好掉电？」**

## 成片 / Files

| 版本 | 时长 | 视频 | 字幕轨 | 文字稿 | 海报 |
|:--|--:|:--|:--|:--|:--|
| 中文 | 98.6 s | [promo-zh.mp4](promo-zh.mp4) | [promo-zh.vtt](promo-zh.vtt) | [transcript-zh.md](transcript-zh.md) | [poster-zh.jpg](poster-zh.jpg) |
| English | 102.1 s | [promo-en.mp4](promo-en.mp4) | [promo-en.vtt](promo-en.vtt) | [transcript-en.md](transcript-en.md) | [poster-en.jpg](poster-en.jpg) |
| Deutsch | 105.4 s | [promo-de.mp4](promo-de.mp4) | [promo-de.vtt](promo-de.vtt) | [transcript-de.md](transcript-de.md) | [poster-de.jpg](poster-de.jpg) |

- **规格**：MP4 · H.264 High · yuv420p · bt709 · 1920×1080 · 30 fps · AAC 48 kHz 立体声 · faststart · 每语约 46–51 MB · 综合响度约 −16 LUFS（真峰值 −1.5 dBFS）。
- **无障碍**：旁白语言与画面字幕一致；字幕已烧录，同时提供 WebVTT 字轨与 Markdown 文字稿。网页内 `<video controls preload="metadata" playsinline>`，**不自动播放**，保留播放、暂停、静音/音量与全屏控制。
- **播放位置**：中文 landing <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film>，English `…/en/#film`，Deutsch `…/de/#film`。README 的海报图点击后跳转到对应 landing 的 `#film` 区块。
- **脚本**：[script.md](script.md)。中文首版逐句按实测语音重排；English / Deutsch 沿用同一 13 镜 / 24 句结构，台词按目标语言重写。三语旁白与字幕均由同一份 cue 表生成。
- **音乐与声音**：背景音乐和界面提示音为本项目用 `numpy` 原创合成的器乐/音效，无歌词、无第三方采样；旁白由 `edge-tts` 合成语音（zh-CN-YunxiNeural、en-US-GuyNeural、de-DE-ChristophNeural）。
- **画面**：13 个镜头全部基于当前版本的真实界面抓帧（1920×1080，zh/en/de 三套）与《游戏模电》第 1 章第 3/29 步的逐格实机画面，再用确定性时间线做推拉、聚焦、高亮、标注、光标与前后状态切换。没有实拍、第三方镜头或无法实现的转场。滑块、搭门接线等互动以真实前后状态、光标位置和结果呈现，不伪称逐帧录屏；没有展示或声称更新版打磨清单里尚未完成的内容。
- **内容取舍**：旧版 v2 已经讲过许可、离线运行与自托管；v3 不再重复，改为用一辆车把四门课串成一条线。旧版文件在 git 历史中；本版不加入用户数、成绩、就业、奖项或未经核实的数据。

## 内容核对

- 电瓶/内阻（《电路入门》第 3 章）：空载 12.0 V；内阻 50 mΩ → 启动电流 120 A、端电压 6.0 V、内部发热 720 W；内阻 5 mΩ → 218 A、10.9 V、238 W；20 mΩ 预览 → 8.6 V。页面文案说明“端电压掉到 8 V 以下”是示意门槛；片中不把 25 mΩ 当精确答案给出，只留问题。
- 起动机电流（LE-EA H 桥实验台）：点「不限流直接起动」，峰值电流 124 A，额定 15 A，约 8 倍；实验台位于约 3 kW 直流电机示例上，片中明确标注“约 3 kW 直流电机”，不把它说成汽车起动机。
- 车门报警（《数电入门》第 2 章）：三扇门，关好 = 1，Y = A·B·C（报警）；搭门闯关第 7 关车门报警用 2 个门过关，第 11 关全加器全部通关。
- 继电器（《电路入门》第 6 章）：线圈 120 Ω、12 V；不接续流二极管峰值 1000 V，并上一只后 12.7 V。
- 二极管（《游戏模电》第 1 章第 3/29 步）：从电路符号到硅晶格，P 区 / N 区 / PN 结；画面使用当前语言版本的真实第 3 步帧。
- 分级习题（《电路入门》第 3 章「从掉压算内阻」）：空载 12 V、接 5 Ω 负载后 10 V → I = 2 A、Rᵢ = 1 Ω；填 −1 时提示「大小对了，正负号反了：检查参考方向。」；点击「换一组数字」后数字变为 1.5 V / 4 Ω / 1.2 V（页面实时生成）。
- 三语切换：同一章节页 `?lang=zh|en|de` 切换后保持章节与滚动位置；片中对比同一滑块的三种语言界面。

## 许可

宣传片（成片、海报、字幕、文字稿与脚本）作为项目教学内容的一部分，适用 **Danny Educational Content License 1.0**（`LICENSE-CONTENT`）；代码适用 **Danny Source-Available License 1.0**（`LICENSE`）。许可边界见 `LICENSE`、`LICENSE-CONTENT`、`LICENSE-FAQ.md`；旧版本授权存档见 `licenses/legacy/` 与 `LICENSE-HISTORY.md`；第三方 three.js（MIT）与字体（SIL OFL 1.1）不变。音乐与音效为本项目原创合成；配音为合成语音，不代表任何真人出镜或背书。
