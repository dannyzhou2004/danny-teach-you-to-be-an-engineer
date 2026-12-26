# Promo film · 项目宣传片

三语宣传片《一辆打不着的车》（*The car that won’t start* / *Das Auto, das nicht anspringt*）— 中文 104.7 秒、English 115.2 秒、Deutsch 117.1 秒。开场问题：**「电瓶还有 12 V，车怎么就是打不着？」** 万用表读数 12.0 V 却没有带负载；内阻涨到 50 mΩ，起动瞬间电压掉到 6.0 V。故事顺着这辆车串起四门课：电瓶/内阻 →《电路入门》；起动机大电流 → LE-EA H 桥实验台；车门报警灯 →《数电入门》的搭门游戏；继电器 1000 V 尖峰 → 续流二极管 →《游戏模电》钻进二极管里。随后四门课汇合、软/硬核、分级习题、三语切换、留一题，结尾卡回到电瓶图：**「内阻多大时，仪表刚好掉电？」**

## 成片 / Files

| 版本 | 时长 | 视频 | 字幕轨 | 文字稿 | 海报 |
|:--|--:|:--|:--|:--|:--|
| 中文 | 104.7 s | [promo-zh.mp4](promo-zh.mp4) | [promo-zh.vtt](promo-zh.vtt) | [transcript-zh.md](transcript-zh.md) | [poster-zh.jpg](poster-zh.jpg) |
| English | 115.2 s | [promo-en.mp4](promo-en.mp4) | [promo-en.vtt](promo-en.vtt) | [transcript-en.md](transcript-en.md) | [poster-en.jpg](poster-en.jpg) |
| Deutsch | 117.1 s | [promo-de.mp4](promo-de.mp4) | [promo-de.vtt](promo-de.vtt) | [transcript-de.md](transcript-de.md) | [poster-de.jpg](poster-de.jpg) |

- **规格**：MP4 · H.264 High · yuv420p · bt709 · 1920×1080 · 30 fps · AAC 48 kHz 立体声 · faststart。
- **字幕与文字稿**：成片内嵌字幕；同时提供 WebVTT 字轨与 Markdown 文字稿。网页内 `<video controls preload="metadata" playsinline>`，**不自动播放**，保留播放、暂停、静音/音量与全屏控制。
- **播放位置**：中文 landing <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film>，English `…/en/#film`，Deutsch `…/de/#film`。README 的海报图点击后跳转到对应 landing 的 `#film` 区块。
- **脚本**：[script.md](script.md)。

## 内容核对

- 电瓶/内阻（《电路入门》第 3 章）：空载 12.0 V；内阻 50 mΩ → 启动电流 120 A、端电压 6.0 V、内部发热 720 W；内阻 5 mΩ → 218 A、10.9 V、238 W；20 mΩ 预览 → 8.6 V。页面文案说明“端电压掉到 8 V 以下”是示意门槛；片中不把 25 mΩ 当精确答案给出，只留问题。
- 起动机电流（LE-EA H 桥实验台）：点「不限流直接起动」，峰值 124 A，额定 15 A，约 8 倍；实验台位于约 3 kW 直流电机示例上，片中明确标注“约 3 kW 直流电机”，不把它说成汽车起动机。
- 车门报警（《数电入门》第 2 章）：三扇门，关好 = 1，Y = A·B·C（报警）；搭门闯关第 7 关车门报警用 2 个门过关，第 11 关全加器全部通关。
- 继电器（《电路入门》第 6 章）：线圈 120 Ω、12 V；不接续流二极管峰值 1000 V，并上一只后 12.7 V。
- 二极管（《游戏模电》第 1 章第 3/29 步）：从电路符号到硅晶格，P 区 / N 区 / PN 结。
- 分级习题（《电路入门》第 3 章「从掉压算内阻」）：空载 12 V、接 5 Ω 负载后 10 V → I = 2 A、Rᵢ = 1 Ω；填 −1 时提示「大小对了，正负号反了：检查参考方向。」；点击「换一组数字」后数字变为 1.5 V / 4 Ω / 1.2 V（页面实时生成）。
- 三语切换：同一章节页 `?lang=zh|en|de` 切换后保持章节与滚动位置。

## 许可

宣传片（成片、海报、字幕、文字稿与脚本）作为项目教学内容的一部分，适用 **Danny Educational Content License 1.0**（`LICENSE-CONTENT`）；代码适用 **Danny Source-Available License 1.0**（`LICENSE`）。许可边界见 `LICENSE`、`LICENSE-CONTENT`、`LICENSE-FAQ.md`；旧版本授权存档见 `licenses/legacy/` 与 `LICENSE-HISTORY.md`；第三方 three.js（MIT）与字体（SIL OFL 1.1）不变。
