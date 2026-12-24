# 宣传片脚本 v3｜一辆打不着的车

**Danny teach you to be an engineer · 三语宣传片脚本 v3**

三语版本共用 13 个镜头、24 句旁白与同一数据/字幕结构。中文首版约 98.6 s，English 约 102.1 s，Deutsch 约 105.4 s（按各语言合成语音实测重排）。

> 引号中的 `↵` 表示画面字幕换行；旁白与字幕文字一致。

## 一句话概念

**电瓶还有 12 V，车却打不着：顺着这辆车的电瓶、起动机、车门灯和继电器，走进四门可以动手的电气工程课。**

开场约 20 秒内揭晓：万用表量到 12.0 V，是因为几乎不带负载；电瓶内阻涨到 50 mΩ，启动电流 120 A，端电压跌到 6.0 V。中间的选答题（“电瓶没电 / 起动机坏了 / 短路了”）让观众先猜再看。

## 镜头一览

| 镜 | 中文内容 |
|:--|:--|
| 1 | 开场钩子。电瓶电路特写：U₀、内阻 Rᵢ、起动机 M；画面定格在空载 12.0 V，问题同时出现在顶部横幅与底部字幕。 |
| 2 | 第 3 章开篇问题卡。光标依次经过三个真实选项，不点击；保留“先猜”这一悬念。 |
| 3 | 答案揭晓：内阻 50 mΩ 时，启动端电压跌到 6.0 V，启动电流 120 A；高亮 6.0 V 与“低于 8 V 仪表黑屏”的结论。 |
| 4 | 《电路入门》首页 → 点「好电瓶 5 mΩ」：端电压 6.0 V → 10.9 V，电流 120 A → 218 A。 |
| 5 | LE-EA H 桥实验台：点「不限流直接起动」，峰值 124 A = 额定 15 A 的 8 倍；叠加小字说明这是约 3 kW 直流电机，不是汽车起动机。 |
| 6 | 《数电入门》第 2 章：车门报警（三扇门，关好 = 1）→ 第 7 关搭门闯关解出；第 11 关全加器。光标扫过 11 个关卡按钮。 |
| 7 | 继电器尖峰：不接续流二极管 1000 V；并上一只后 12.7 V（线圈 120 Ω、12 V）。两个读数各留 0.5 s 可读。 |
| 8 | 《游戏模电》第 1 章第 3/29 步实机画面：从电路里的二极管符号一路钻进晶格，P 区 / N 区 / PN 结。 |
| 9 | 三语 landing 的四张主课卡（游戏模电、LE-EA、电路入门、数电入门）全部出现；左侧逐条点亮“电瓶→电路入门 / 起动机→电力电子 / 车门灯→数电 / 二极管→游戏模电”。 |
| 10 | 回到同一辆车：软核“打个比方”的水管类比表 → 硬核“关键公式”表（U = Uₛ − Rᵢ·I 等）。 |
| 11 | 《电路入门》分级习题“从掉压算内阻”：填入 2 ✓、填 −1 触发“大小对了，正负号反了：检查参考方向。”，改成 1 ✓，再点「换一组数字」变 1.5 V / 4 Ω。 |
| 12 | 同一章节、不同语言：当前影片语言 → 另一语言 → 中文，电路图、滑块与读数位置不变。 |
| 13 | 结尾问题：内阻多大时仪表刚好掉电？画面停在 20 mΩ 预览，25 mΩ 答案不给。结尾卡：小标题、行动号召“Try it yourself / Probier es selbst aus / 自己拖拖看”、网址与问题。 |

## 旁白与字幕（24 句）

| Cue | 镜 | 中文 | English | Deutsch |
|--:|--:|:--|:--|:--|
| 1 | 1 | 电瓶还有十二伏，<br>车怎么就是打不着？ | The battery still reads twelve volts,<br>so why won’t the car start? | Die Batterie hat noch zwölf Volt.<br>Warum springt das Auto nicht an? |
| 2 | 2 | 先猜一猜：电瓶没电了，<br>还是起动机坏了？ | Take a guess: is the battery dead,<br>or is the starter broken? | Rate mal: Ist die Batterie leer<br>oder der Anlasser kaputt? |
| 3 | 3 | 万用表量到的，<br>确实是十二伏。 | The multimeter is right:<br>it really is twelve volts. | Das Multimeter zeigt<br>tatsächlich zwölf Volt an. |
| 4 | 3 | 可一拧钥匙，<br>电压就掉到了六伏。 | But turn the key,<br>and the voltage drops to six volts. | Doch beim Starten bricht die Spannung<br>auf sechs Volt ein. |
| 5 | 3 | 原来是内阻变大，<br>一半电压耗在了电瓶自己身上。 | Internal resistance has gone up,<br>eating half the battery’s voltage. | Der Innenwiderstand ist gestiegen und<br>schluckt die halbe Spannung. |
| 6 | 4 | 新课《电路入门》里，<br>电路会真的求解。 | The new Introduction to Circuits<br>really solves its circuits. | Neu: Einführung in elektrische Netzwerke.<br>Hier rechnet der Schaltplan mit. |
| 7 | 4 | 换个数，<br>读数和曲线马上跟着变。 | Change a value, and the readings<br>and curve follow instantly. | Ändere einen Wert, und Anzeige<br>und Kurve ziehen sofort mit. |
| 8 | 5 | 那起动机，<br>为什么要那么大的电流？ | So why does the starter<br>need so much current? | Und warum braucht der Anlasser<br>so viel Strom? |
| 9 | 5 | 到实验台上去掉限流，<br>直接起动。 | On the bench, remove the current limit<br>and start a motor. | Am Prüfstand starten wir einen Motor<br>ohne Strombegrenzung. |
| 10 | 5 | 那一下，<br>电流冲到了额定值的八倍。 | For a moment, the current hits<br>eight times its rated value. | Im ersten Moment fließt<br>das Achtfache des Nennstroms. |
| 11 | 6 | 再看车门：<br>有一扇没关好，灯就得亮。 | Now the doors: if one isn’t shut,<br>the light has to come on. | Jetzt die Türen: Ist eine nicht richtig zu,<br>muss die Lampe leuchten. |
| 12 | 6 | 新课《数电入门》里，<br>你能亲手把它搭出来。 | Build it yourself in the new<br>Introduction to Digital Electronics. | Das baust du selbst, in der neuen<br>Einführung in die Digitaltechnik. |
| 13 | 6 | 从一个与非门开始，<br>一关一关，能搭到加法器。 | Start with one NAND gate and work up,<br>level by level, to an adder. | Von einem NAND-Gatter aus geht es<br>Level für Level bis zum Addierer. |
| 14 | 7 | 再看继电器：<br>断电那一下，能冲出一千伏。 | Now the relay: switch it off, and it<br>can spike to one thousand volts. | Nun zum Relais: Beim Abschalten<br>können tausend Volt auftreten. |
| 15 | 7 | 并上一只二极管，<br>就压到了十三伏以下。 | Add a diode across the coil, and it<br>stays below thirteen volts. | Mit einer Diode parallel zur Spule<br>bleiben es unter dreizehn Volt. |
| 16 | 8 | 它凭什么<br>只让电流走一个方向？ | But why does a diode let current<br>flow only one way? | Aber warum lässt eine Diode den Strom<br>nur in eine Richtung durch? |
| 17 | 8 | 《游戏模电》带你钻进去看。 | Game Analog Electronics takes you inside. | „Analog-Elektronik zum Spielen“<br>nimmt dich mit hinein. |
| 18 | 9 | 一辆车，四门课，<br>就这样串起来了。 | One car, four courses,<br>and it all connects. | Ein Auto, vier Kurse,<br>und alles hängt zusammen. |
| 19 | 10 | 刚入门，先看软核，<br>用水管打比方。 | New to this? Start with soft-core<br>and think in water pipes. | Neu dabei? Starte mit Soft-Core<br>und denk an Wasserrohre. |
| 20 | 10 | 想算清楚，就切到硬核，<br>看公式和推导。 | Want the numbers? Switch to hard-core<br>for formulas and derivations. | Lieber genau? Hard-Core zeigt dir<br>Formeln und Herleitungen. |
| 21 | 11 | 再做道题：正负号填反了，<br>它会直接告诉你。 | Then try a problem: get the sign wrong,<br>and it tells you right away. | Und jetzt üben: Ist das Vorzeichen falsch,<br>erfährst du es sofort. |
| 22 | 12 | 换成英文、德文，<br>还停在原来的章节。 | Switch languages and you stay<br>right in the same chapter. | Beim Sprachwechsel bleibst du<br>im selben Kapitel. |
| 23 | 13 | 留一题：<br>内阻多大时，仪表刚好掉电？ | One for you: at what internal resistance<br>does the dashboard cut out? | Zum Knobeln: Ab welchem Innenwiderstand<br>fällt das Kombiinstrument aus? |
| 24 | 13 | 打开《电路入门》第三章，<br>自己拖拖看。 | Try it yourself in chapter three<br>of Introduction to Circuits. | Probier es selbst aus: Kapitel drei,<br>„Einführung in elektrische Netzwerke“. |

## 屏幕叠字与事实

- 画面另叠有短标题、数据标签与结尾卡，例如「空载 12.0 V → 启动 6.0 V」「内阻 50 mΩ，自己吃掉 6 V」「H 桥实验台 · 约 3 kW 直流电机」「峰值 124 A = 额定 15 A 的 8 倍」「1000 V → 12.7 V」「每章都有分级习题」。这些叠字随 `?lang=zh|en|de` 本地化。
- 数值来自当前版本的界面：电路入门第 3 章车灯/起动交互（12.0 V 空载；50 mΩ → 120 A / 6.0 V；5 mΩ → 218 A / 10.9 V；20 mΩ 预览 8.6 V）；LE-EA H 桥实验台「不限流直接起动」（峰值 124 A，额定 15 A，约 3 kW 直流电机示例）；电路入门第 6 章续流二极管对比（1000 V vs 12.7 V）；数电入门第 2 章搭门闯关（第 7 关车门报警，11 关全加器）；电路入门第 3 章分级习题（−1 的“大小对了，正负号反了：检查参考方向。”）。
- 约为 25 mΩ 的结尾问题只提问，不给答案。所有数值、单位与课程名均与界面一致；没有引用用户数、成绩、就业或其他未经核实的数据。

## 制作说明

- 13 镜 / 24 句；每句旁白单独合成后按实测时长重排。三语共用同一套镜头顺序与数据点，脚本各自本地化（不用逐字直译）。
- 画面：当前版本 `?lang=zh|en|de` 的真实界面状态抓帧（1920×1080）与《游戏模电》第 1 章第 3/29 步逐格实机画面；后期以确定性时间线做推拉、高亮、光标、图标和真实前后状态切换。滑块拖动、搭门接线等互动以真实前后状态、光标位置和结果呈现，不是逐帧录屏；没有伪造网页读数或未出现过的功能。
- 声音：旁白为 `edge-tts` 合成语音（zh-CN-YunxiNeural −10%、en-US-GuyNeural −10%、de-DE-ChristophNeural −6%）；背景音乐与界面音效为本项目用 `numpy` 原创合成的器乐/音效，无歌词、无第三方采样。
- 三语均有烧录字幕 + WebVTT 字轨 + Markdown 文字稿；网页播放器不自动播放。
- 本版聚焦“一辆车串起四门课”，不重复旧版已经讲过的许可、离线与自托管；旧版 v2 仍在 git 历史中。

## 许可

宣传片（成片、海报、字幕、文字稿与脚本）适用 **Danny Educational Content License 1.0**（`LICENSE-CONTENT`）；代码适用 **Danny Source-Available License 1.0**（`LICENSE`）。许可边界见仓库根的 `LICENSE`、`LICENSE-CONTENT`、`LICENSE-FAQ.md`。
