# PROMO-S-02｜电机刹车时，能量去哪了？

**Danny teach you to be an engineer · 三语宣传片重制脚本 v2**

| 制作项目 | 规格 |
|---|---|
| 版本 | 2026-12-20 · PROMO-S-02 |
| 语言 | 中文 / English / Deutsch |
| 结构 | 11 镜，21 句，保留 v1 的全部 cue 映射 |
| 脚本阶段估算成片 | 中文 88.4s / English 90.8s / Deutsch 91.0s |
| 成片实际时长 | 中文 91.79s / English 91.92s / Deutsch 90.76s |
| 输出 | 1920 × 1080，30 fps，H.264 + AAC |
| 画面 | 真实项目界面、局部推拉、光标、高亮、文字与数字动效 |
| 字幕 | 烧录字幕 + WebVTT + 同步文字稿 |
| 制作状态 | 脚本完成；已按本脚本重配语音并重制三语成片（2026-12-20） |

> **制作前注意：** 本次实查发现，仓库根目录 `LICENSE` 已采用新许可，但 `LICENSE-CONTENT` 和三语 README 仍保留旧版许可信息。以下脚本统一采用任务卡及调研底稿第六节指定的两份新许可。发布前应由仓库维护方完成文件同步。本次没有修改任何文件。

---

# A. 创意说明

**一句话定位：从一台正在刹车的电机，学会看懂电能怎么流动。**

电机刹车是一个真实的工程问题，牵涉运动、发电、能量转换与设备保护。开场直接展示实验台，让观众先预测电流方向，再用正转速、负电流和负功率揭晓答案。随后借助三维电路板、水阀比喻和公式推导，把抽象原理拆成新手也能理解的步骤。

后半段回到同一台电机，亲眼看工作点移动，解释多余能量的去向。结尾停在真实的「没有制动电阻」预设上，把尚未完成的实验交给观众。

**目标受众：** 电气工程初学者、自学者、跨专业学习者，以及希望建立电路与电机驱动直觉的学生。

---

# B. 21 句完整三语台词表

## B.1 配音与字幕规则

- `↵` 表示强制换行，仅用于字幕，送入 TTS 前去除。
- 英德字幕换行处恢复正常空格。
- 每个 cue 独立合成，便于重新测量、裁剪静音和调整镜头。
- 字幕与对应旁白保持原文一致。
- 屏幕标题、高亮标注、许可卡片及 URL 均不额外朗读。

| Cue | 镜头 | 中文旁白 | English VO | Deutsch VO | 中文字幕 | English captions | Deutsch captions |
|---:|---:|---|---|---|---|---|---|
| 1 | 1 | 电机刹车时，能量去哪了？ | Where does the energy go when a motor brakes? | Wohin fließt die Energie, wenn der Motor bremst? | 电机刹车时，能量去哪了？ | Where does the energy go↵when a motor brakes? | Wohin fließt die Energie,↵wenn der Motor bremst? |
| 2 | 2 | 电气工程入门，就从问为什么开始。 | If you’re new to electrical engineering, start by asking why. | Zum Einstieg in die Elektrotechnik fragen wir zuerst nach dem Warum. | 电气工程入门，↵就从问为什么开始。 | If you’re new to electrical engineering,↵start by asking why. | Zum Einstieg in die Elektrotechnik↵fragen wir zuerst nach dem Warum. |
| 3 | 2 | 为什么同一台电机，既能驱动车轮，又能刹车？ | How can the same motor drive a wheel and brake it? | Warum kann derselbe Motor ein Rad antreiben und auch abbremsen? | 为什么同一台电机，↵既能驱动车轮，又能刹车？ | How can the same motor↵drive a wheel and brake it? | Warum kann derselbe Motor↵ein Rad antreiben und auch abbremsen? |
| 4 | 3 | 先猜一猜，刹车时，电流会反向吗？ | When we brake, do you think the current will reverse? | Was meinst du, kehrt sich der Strom beim Bremsen um? | 先猜一猜，刹车时，↵电流会反向吗？ | When we brake, do you think↵the current will reverse? | Was meinst du, kehrt sich der Strom↵beim Bremsen um? |
| 5 | 3 | 看，转速还是正的，电流已经变成负的了。 | The speed is still positive, but the current has gone negative. | Die Drehzahl ist noch positiv, aber der Strom ist schon negativ. | 看，转速还是正的，↵电流已经变成负的了。 | The speed is still positive,↵but the current has gone negative. | Die Drehzahl ist noch positiv,↵aber der Strom ist schon negativ. |
| 6 | 3 | 电机变成了发电机，把电能送回直流母线。 | The motor acts as a generator, feeding energy back into the DC link. | Als Generator speist der Motor Energie in den Zwischenkreis zurück. | 电机变成了发电机，↵把电能送回直流母线。 | The motor acts as a generator,↵feeding energy back into the DC link. | Als Generator speist der Motor↵Energie in den Zwischenkreis zurück. |
| 7 | 4 | 电流能用箭头表示，那电压怎么画呢？ | Arrows show current flow, but how do you show voltage? | Pfeile zeigen die Stromrichtung, aber wie stellt man Spannung dar? | 电流能用箭头表示，↵那电压怎么画呢？ | Arrows show current flow,↵but how do you show voltage? | Pfeile zeigen die Stromrichtung,↵aber wie stellt man Spannung dar? |
| 8 | 4 | 这块三维电路板上，电压越高，导线就越高。 | On this 3D board, the higher the voltage, the higher the wire. | Je höher die Spannung, desto höher liegt die Leitung im 3D-Modell. | 这块三维电路板上，↵电压越高，导线就越高。 | On this 3D board, the higher the voltage,↵the higher the wire. | Je höher die Spannung, desto höher↵liegt die Leitung im 3D-Modell. |
| 9 | 5 | 在软核模式里，两只三极管变成了两个水阀。 | In soft-core mode, the two transistors become water valves. | Im Soft-Core-Modus werden aus den beiden Transistoren zwei Wasserventile. | 在软核模式里，↵两只三极管变成了两个水阀。 | In soft-core mode,↵the two transistors become water valves. | Im Soft-Core-Modus werden aus↵den beiden Transistoren zwei Wasserventile. |
| 10 | 5 | 切回硬核，看看两路电流为什么几乎相等。 | Hard-core mode shows the math behind those nearly identical currents. | Im Hard-Core-Modus zeigen die Formeln, warum die Ströme fast gleich sind. | 切回硬核，看看两路电流↵为什么几乎相等。 | Hard-core mode shows the math↵behind those nearly identical currents. | Im Hard-Core-Modus zeigen die Formeln,↵warum die Ströme fast gleich sind. |
| 11 | 6 | 回到电机，调低占空比，转速也跟着降了。 | Back at the bench, lowering the duty cycle slows the motor down. | Senken wir den Tastgrad, dreht sich der Motor langsamer. | 回到电机，调低占空比，↵转速也跟着降了。 | Back at the bench, lowering the duty cycle↵slows the motor down. | Senken wir den Tastgrad,↵dreht sich der Motor langsamer. |
| 12 | 6 | 再拖动负载转矩滑块，看工作点怎么移动。 | Now drag the load torque slider and watch the operating point move. | Ändern wir jetzt das Lastmoment, wandert der Arbeitspunkt. | 再拖动负载转矩滑块，↵看工作点怎么移动。 | Now drag the load torque slider↵and watch the operating point move. | Ändern wir jetzt das Lastmoment,↵wandert der Arbeitspunkt. |
| 13 | 7 | 刹车时，母线电压过高，制动斩波器就会接通。 | If the DC link voltage gets too high, the braking chopper switches on. | Steigt die Zwischenkreisspannung zu stark, schaltet sich der Bremschopper ein. | 刹车时，母线电压过高，↵制动斩波器就会接通。 | If the DC link voltage gets too high,↵the braking chopper switches on. | Steigt die Zwischenkreisspannung zu stark,↵schaltet sich der Bremschopper ein. |
| 14 | 7 | 多余的电能，就在制动电阻上变成了热。 | The braking resistor turns the excess electrical energy into heat. | Der Bremswiderstand wandelt die überschüssige Energie in Wärme um. | 多余的电能，↵就在制动电阻上变成了热。 | The braking resistor turns↵the excess electrical energy into heat. | Der Bremswiderstand wandelt↵die überschüssige Energie in Wärme um. |
| 15 | 8 | 两门课都有中文、英文和德文版。 | Both courses are available in Chinese, English and German. | Beide Kurse gibt es auf Chinesisch, Englisch und Deutsch. | 两门课都有中文、↵英文和德文版。 | Both courses are available↵in Chinese, English and German. | Beide Kurse gibt es↵auf Chinesisch, Englisch und Deutsch. |
| 16 | 8 | 换个语言，接着看刚才那一章。 | Switch languages and you’ll stay in the same chapter. | Beim Sprachwechsel bleibst du im selben Kapitel. | 换个语言，↵接着看刚才那一章。 | Switch languages and you’ll stay↵in the same chapter. | Beim Sprachwechsel bleibst du↵im selben Kapitel. |
| 17 | 9 | 脚本和字体都在本地，无需从外部加载。 | Scripts and fonts are included, so there’s no external CDN. | Skripte und Schriften sind dabei, ganz ohne externes CDN. | 脚本和字体都在本地，↵无需从外部加载。 | Scripts and fonts are included,↵so there’s no external CDN. | Skripte und Schriften sind dabei,↵ganz ohne externes CDN. |
| 18 | 9 | 用本地服务器就能离线学，也能自己托管。 | Run the tutorials locally to study offline, or host them yourself. | Du kannst die Kurse lokal offline nutzen oder selbst hosten. | 用本地服务器就能离线学，↵也能自己托管。 | Run the tutorials locally to study offline,↵or host them yourself. | Du kannst die Kurse lokal offline nutzen↵oder selbst hosten. |
| 19 | 10 | 代码用一份许可，教材和这部短片共用另一份。 | One license covers the code and another covers the lessons and this film. | Für den Code gilt eine Lizenz, für Lehrmaterial und Film eine zweite. | 代码用一份许可，↵教材和这部短片共用另一份。 | One license covers the code and another↵covers the lessons and this film. | Für den Code gilt eine Lizenz,↵für Lehrmaterial und Film eine zweite. |
| 20 | 10 | 这台电机要是没了制动电阻，刹车时会怎样？ | What if we brake this motor without a braking resistor? | Was passiert, wenn wir diesen Motor ohne Bremswiderstand abbremsen? | 这台电机要是没了制动电阻，↵刹车时会怎样？ | What if we brake this motor↵without a braking resistor? | Was passiert, wenn wir diesen Motor↵ohne Bremswiderstand abbremsen? |
| 21 | 11 | 来实验台，亲手试试这台电机。 | Try this motor yourself on the virtual bench. | Probier diesen Motor selbst am virtuellen Prüfstand aus. | 来实验台，亲手试试这台电机。 | Try this motor yourself↵on the virtual bench. | Probier diesen Motor selbst↵am virtuellen Prüfstand aus. |

---

# C. 11 镜逐镜画面与屏幕字表

## C.1 主时间线

以下时间码按照新旁白重新估算。三语共用镜头结构、动作顺序和构图，各自按照实际合成长度调整关键帧。

单位为秒。

| 镜头 | Cue | 中文 | English | Deutsch | 叙事作用 |
|---:|---|---|---|---|---|
| 1 | 1 | 0.0–2.8 | 0.0–3.6 | 0.0–3.6 | 电机制动悬念 |
| 2 | 2–3 | 2.8–10.9 | 3.6–11.8 | 3.6–12.5 | 入门定位与工程问题 |
| 3 | 4–6 | 10.9–23.7 | 11.8–25.9 | 12.5–26.8 | 预测、实验证据、回馈答案 |
| 4 | 7–8 | 23.7–31.9 | 25.9–34.5 | 26.8–35.8 | 电压可视化 |
| 5 | 9–10 | 31.9–40.7 | 34.5–42.0 | 35.8–44.4 | 软核与硬核 |
| 6 | 11–12 | 40.7–50.1 | 42.0–52.2 | 44.4–52.9 | 两次真实拖动 |
| 7 | 13–14 | 50.1–58.7 | 52.2–61.1 | 52.9–61.1 | 回馈与过压处理 |
| 8 | 15–16 | 58.7–65.3 | 61.1–68.3 | 61.1–68.3 | 三语切换 |
| 9 | 17–18 | 65.3–73.7 | 68.3–76.5 | 68.3–76.5 | 本地运行与自托管 |
| 10 | 19–20 | 73.7–83.9 | 76.5–86.3 | 76.5–86.5 | 两份许可与实验悬念 |
| 11 | 21 | 83.9–88.4 | 86.3–90.8 | 86.5–91.0 | 单一 CTA |
| **总计** | **21** | **88.4s** | **90.8s** | **91.0s** | |

## C.2 素材命名约定

素材根目录为 `_review/promo-work/assets/`。

- `L` 代表当前语言 `zh`、`en` 或 `de`。
- `top` 代表 `leea-L-top.png`。
- `bench-rated` 代表 `leea-L-bench-rated.png`，其余 LE-EA 素材依此类推。
- `ch8-hard` 代表 `game-L-ch8-hard.png`，其余游戏模电素材依此类推。
- 屏幕字列中的 `→` 表示镜内先后切换，不需要将箭头本身渲染成文字。
- 屏幕字列中的 `↵` 表示标题与副标题分行。

## C.3 完整分镜

| 镜头 | 中文屏幕字 | English on-screen | Deutsch on-screen | 画面、动作与素材 | 需要新抓的素材 |
|---:|---|---|---|---|---|
| **1** | 电机刹车时，能量去哪了？↵LE-EA · H 桥实验台 | Where does the energy go?↵LE-EA · H-bridge bench | Wohin fließt die Energie?↵LE-EA · H-Brücken-Prüfstand | **Cue 1：** 第 0 帧直接出现 `top` 的真实三维 H 桥和电机。左上角同步出现完整品牌名 **Danny teach you to be an engineer**。0.2s 内出现问题，镜头缓慢推向电机。约 1.5s 时通过同一位置的电机标识 M，切入 `bench-rated` 的桥式电路与示波器局部。此时保留正常电动状态，不提前显示负功率。 | 无。使用 `top`、`bench-rated`。 |
| **2** | 电气工程入门↵先问为什么 → 驱动，也能制动？ | Electrical engineering for beginners↵Start with why → One motor, two roles? | Elektrotechnik für Einsteiger↵Erst das Warum → Antreiben und bremsen? | **Cue 2：** 用 `home` 展示 LE-EA 首页能量链，短暂聚焦电机与车轮所在部分，再切到 `top` 右侧真实的「为什么需要它」讲解卡。**Cue 3：** 返回 `bench-rated`，突出电机 M、额定电动按钮和正转速读数。光标向回馈制动预设移动，但暂不点击。 | 无。使用 `home`、`top`、`bench-rated`。 |
| **3** | 先猜，再动手↵电流会反向吗？ → 正转速 · 负电流 → 回馈制动↵电能回到直流母线 | Predict, then test↵Will the current reverse? → Positive speed · Negative current → Regenerative braking↵Energy returns to the DC link | Erst raten, dann testen↵Kehrt sich der Strom um? → Positive Drehzahl · Negativer Strom → Generatorisches Bremsen↵Energie zurück in den Zwischenkreis | **Cue 4：** 从 `nm-adj` 下方真实实验台任务说明切回 `bench-rated`，框选电枢电流读数。旁白结束后留白 1.6s，最后约 0.35s 点击回馈制动按钮。**Cue 5：** 切至 `bench-regen`，先框正转速，再框负电流与负转矩。以 `n > 0`、`iₐ < 0` 辅助解释。**Cue 6：** 推向负母线输出功率和电路图中 D1、D4 的回流路径，最后聚焦电容 C 所在母线，出现答案。 | 无。使用 `bench-rated`、`bench-regen`、`nm-adj`。 |
| **4** | 游戏模电 · 第 8 章 → 电压 = 高度 | Game Analog Electronics · Chapter 8 → Voltage = Height | Analog-Elektronik zum Spielen · Kapitel 8 → Spannung = Höhe | **画面沿用 v1，调整入镜衔接。Cue 7：** 从回馈路径上的电流方向切到 `ch8-hard` 左上角电路图中的电流箭头，随后拉开到整块三维电路板。**Cue 8：** 从下方零伏参考面向上移动高亮，依次带出低电位导线和上方供电导线，最后定格「电压 = 高度」。 | 无。游戏模电第 8 章，Step 1，A 电流源，硬核，镜像电流源。 |
| **5** | 软核 · 用比喻理解↵两个水阀 → 硬核 · 看公式推导↵镜像电流源 | Soft-core · Build intuition↵Two water valves → Hard-core · Follow the math↵Current mirror | Soft-Core · Anschaulich erklärt↵Zwei Wasserventile → Hard-Core · Die Herleitung↵Stromspiegel | **画面沿用 v1。Cue 9：** 点击软核，用 `ch8-soft` 和 `ch8-soft-scrolled` 展示 T0、T1 两个阀门，依次圈出控制口和连通管。**Cue 10：** 点击硬核，切换到 `ch8-hard-formula`，保留相同机位，突出两只三极管及 `I_C1 ≈ I_R`。只强调近似相等。 | 无。第 8 章，Step 1，软核与硬核对应状态，硬核开启公式。 |
| **6** | H 桥四象限实验台↵调低占空比 → 拖动负载转矩↵观察工作点 | H-bridge four-quadrant bench↵Lower the duty cycle → Adjust the load torque↵Watch the operating point | Vierquadranten-Prüfstand mit H-Brücke↵Tastgrad verringern → Lastmoment verändern↵Arbeitspunkt beobachten | **画面沿用 v1 的实验台素材，重排动作。Cue 11：** 回到 `bench-rated`，拖动占空比从 0.96 到 0.78，切至 `bench-d78`，突出转速 1392 → 817 r/min。**Cue 12：** 保持 D=0.78，拖动负载转矩从 21.0 到 9.0 N·m，切至 `bench-adj`，再进入 `nm-adj`，显示蓝色工作点的位置变化。留白 1.6s，让观众观察曲线与新交点。 | 无。使用 `bench-rated`、`bench-d78`、`bench-adj`、`nm-adj`。 |
| **7** | 母线电压过高？↵制动斩波器接通 → 制动电阻↵多余电能转化为热 | DC link voltage too high?↵Braking chopper switches on → Braking resistor↵Excess energy becomes heat | Zwischenkreisspannung zu hoch?↵Bremschopper schaltet ein → Bremswiderstand↵Überschüssige Energie wird zu Wärme | **部分画面沿用 v1，增加保护机理。Cue 13：** 再次点击回馈制动预设，切至 `bench-regen`。从母线电容 C 推向制动支路，叠加条件标注 `U_d > 275 V`，再指向制动开关。**Cue 14：** 高亮同一支路上的 `R_Br`，用简短能量箭头和文字标注电能转化为热。画面结束前恢复整个桥式电路，保留回流方向。 | 无强制新增。用现有电路图与条件示意即可。如需要呈现真实接通状态，可按 F.7 补抓。 |
| **8** | 中文 · English · Deutsch → 换语言，章节不变 | 中文 · English · Deutsch → Same chapter, different language | 中文 · English · Deutsch → Andere Sprache, gleiches Kapitel | **画面沿用 v1。Cue 15：** 展示 `chooser.png` 的三张语言卡片，按顺序轻微放大。**Cue 16：** 进入游戏模电第 8 章，将光标移到顶栏语言切换区域，按中、EN、DE 顺序切换三张 `ch8-hard`。保持电路板和章节编号位置对齐。 | 无。使用 `chooser.png` 和三语第 8 章硬核截图。 |
| **9** | 无外部 CDN↵脚本与字体随项目提供 → 可离线 · 可自托管 | No external CDN↵Scripts and fonts included → Offline use · Self-hosting | Kein externes CDN↵Skripte und Schriften enthalten → Offline lernen · Selbst hosten | **画面沿用 v1 的本地运行概念，重新核对文字。Cue 17：** 以简洁目录卡展示 `assets/vendor/three.min.js` 与 `assets/fonts/`。**Cue 18：** 左侧出现本地服务器命令，右侧出现 Docker Compose 命令。使用真实项目首页作背景，命令卡展开后逐渐收起。 | 无。全部使用现有截图和文字卡。 |
| **10** | 使用许可↵代码与教学内容 → 同一台电机↵没有制动电阻呢？ | Licensing↵Code and teaching materials → Back to the motor↵No braking resistor? | Lizenzen↵Code und Lehrmaterial → Zurück zum Motor↵Ohne Bremswiderstand? | **Cue 19：** 显示 D 节两张新许可卡片。两卡同时出现，先强调代码卡，再强调教学内容与宣传片卡；旁白结束后保留 1.6s 阅读时间。**Cue 20：** 卡片收起，回到开头相同的 `bench-rated` 构图。高亮制动电阻 `R_Br`，光标移动到「没有制动电阻」预设，悬停，不点击。 | 无。两张许可卡为新排版，电机界面使用现有截图。 |
| **11** | LE-EA · H 桥实验台↵亲手试试这台电机↵没有制动电阻，会怎样？ | LE-EA · H-bridge bench↵Try this motor yourself↵What happens without the braking resistor? | LE-EA · H-Brücken-Prüfstand↵Probier den Motor selbst aus↵Was passiert ohne Bremswiderstand? | **Cue 21：** 沿用镜 1 的三维电机局部作为背景，光标悬停处与前一镜位置呼应。背景压暗，出现主 CTA、回扣问题及固定 URL。旁白结束后保留约 1.5–1.9s 无旁白阅读时间，整张卡至少 4.5s。 | 无。使用 `top`、`bench-rated` 与新尾卡文字。 |

## C.4 镜 3 的关键制作细节

这一镜承担全片的核心承诺，建议优先完成并独立验收。

### 第一阶段：预测

真实界面保持额定电动状态。

| 参数 | 界面值 |
|---|---:|
| 占空比 D | 0.96 |
| 负载转矩 | 21.0 N·m |
| 转速 | 1392 r/min |
| 电枢电流 | 15.0 A |
| 母线输出功率 | 3.29 kW |

屏幕问题采用宣传片叠字，不制作虚假的网页选择题或答题弹窗。

| 中文 | English | Deutsch |
|---|---|---|
| 电流会反向吗？ | Will the current reverse? | Kehrt sich der Strom um? |
| 先猜，再动手 | Predict, then test | Erst raten, dann testen |

### 第二阶段：点击

必须点击对应语言界面中真实存在的预设。

| 中文 | English | Deutsch |
|---|---|---|
| 回馈制动减速 | Regenerative braking / slowdown | Bremsen mit Rückspeisung |

真实源码预设键为 `regen`。

### 第三阶段：揭晓

三语 `bench-regen.png` 实际抓取时刻不同，均处在回馈制动过程中。制作时保留本语言截图原始数字。

| 画面读数 | 中文截图 | English 截图 | Deutsch 截图 |
|---|---:|---:|---:|
| 转速 r/min | 409 | 455 | 391 |
| 电磁转矩 N·m | −19.7 | −29.9 | −15.3 |
| 电枢电流 A | −14.0 | −21.4 | −10.9 |
| 平均电压 V | 54 | 55 | 54 |
| 反电动势 V | 60 | 67 | 57 |
| 母线输出功率 kW | −0.76 | −1.17 | −0.59 |
| 母线电压统计栏 V | 269 | 274 | 269 |

以上读数直接依据当前三张 PNG 的可见统计栏核对。

**高亮顺序**

1. 正转速，电机仍在向前转。
2. 负电流，电流方向已改变。
3. 负转矩，电磁转矩阻碍原来的运动。
4. 负母线输出功率，能量正在回流。
5. 回流路径与母线电容 C。

三语统一采用符号标注，避免观众误以为不同语言版必须显示完全相同的瞬时数值。

```text
n > 0
iₐ < 0
M < 0
P < 0
```

四个标注分两次出现，避免同屏堆积。

---

## C.5 镜 6 的拖动与工作点运动

### 动作一：改变占空比

| 状态 | 素材 | D | 负载转矩 | 转速 |
|---|---|---:|---:|---:|
| 起点 | `bench-rated` | 0.96 | 21.0 N·m | 1392 r/min |
| 终点 | `bench-d78` | 0.78 | 21.0 N·m | 817 r/min |

滑块向左移动，框选转速变化。保留真实截图中负载转矩不变的证据。

### 动作二：改变负载转矩

| 状态 | 素材 | D | 负载转矩 | 转速 |
|---|---|---:|---:|---:|
| 起点 | `bench-d78` | 0.78 | 21.0 N·m | 817 r/min |
| 终点 | `bench-adj`、`nm-adj` | 0.78 | 9.0 N·m | 885 r/min |

以 `nm-adj` 的真实 n–M 图作为终点画面。

图表横坐标为转矩，纵坐标为转速。第二次调整后，新的稳态工作点向左、略向上移动。

可使用前后位置的空心圈和实心圈作对照，保留真实坐标轴和曲线。没有连续抓帧时，只呈现前后状态，不补造中间瞬态曲线。

---

## C.6 镜 7 的制动保护示意

现有 `bench-regen` 截图可以证明回馈发生，也能看见制动支路，但三张截图都不适合直接宣称「此刻制动电阻已经接通」。

因此采用**真实电路图 + 条件说明**的制作方式。

| 出现顺序 | 中文 | English | Deutsch |
|---:|---|---|---|
| 1 | 母线电压升高 | DC link voltage rises | Zwischenkreisspannung steigt |
| 2 | 接通条件 | Switch-on condition | Einschaltbedingung |
| 3 | `U_d > 275 V` | `U_d > 275 V` | `U_d > 275 V` |
| 4 | 制动斩波器 | Braking chopper | Bremschopper |
| 5 | 制动电阻 | Braking resistor | Bremswiderstand |
| 6 | 电能 → 热 | Electricity → Heat | Elektrische Energie → Wärme |

每次只显示当前需要的标注。

`275 V` 是本实验模型的接通阈值。低于 `265 V` 时斩波器关闭。两者形成滞回控制。后一个条件留在制作说明中即可，无需再加入旁白。

---

## C.7 镜 9 的运行命令

使用项目 README 已给出的命令。

**本地服务器**

```bash
python -m http.server 8000
```

**自托管**

```bash
docker compose up -d --build
```

目录卡可使用：

```text
assets/
├── vendor/three.min.js
└── fonts/
```

不出现任何未经实测的安装成功提示、性能指标或启动耗时。

---

# D. 第 10 镜许可段精确文案

## D.1 三语标题区

| 元素 | 中文 | English | Deutsch |
|---|---|---|---|
| Kicker | 使用许可 | LICENSING | LIZENZEN |
| 标题 | 代码与教学内容 | Code and teaching materials | Code und Lehrmaterial |
| 副标题 | 两份许可，分别适用 | Two licenses for different materials | Zwei Lizenzen für unterschiedliche Inhalte |

## D.2 左卡：代码

| 元素 | 中文 | English | Deutsch |
|---|---|---|---|
| 卡片分类 | 代码 | CODE | CODE |
| 大字名称 | Danny Source-Available License 1.0 | Danny Source-Available License 1.0 | Danny Source-Available License 1.0 |
| 排版换行 | Danny Source-Available↵License 1.0 | Danny Source-Available↵License 1.0 | Danny Source-Available↵License 1.0 |
| 文件名 | `LICENSE` | `LICENSE` | `LICENSE` |
| 说明第一行 | 非商业学习与教学 | Non-commercial study and teaching | Nichtkommerzielles Lernen und Lehren |
| 说明第二行 | 修改版仅提交回本仓库 | Submit changes only to this repository | Änderungen nur an dieses Repository senden |

## D.3 右卡：教学内容与宣传片

| 元素 | 中文 | English | Deutsch |
|---|---|---|---|
| 卡片分类 | 教学内容与宣传片 | EDUCATIONAL CONTENT AND FILM | LEHRMATERIAL UND FILM |
| 大字名称 | Danny Educational Content License 1.0 | Danny Educational Content License 1.0 | Danny Educational Content License 1.0 |
| 排版换行 | Danny Educational Content↵License 1.0 | Danny Educational Content↵License 1.0 | Danny Educational Content↵License 1.0 |
| 文件名 | `LICENSE-CONTENT` | `LICENSE-CONTENT` | `LICENSE-CONTENT` |
| 说明第一行 | 可免费原样转发完整副本 | Share complete, unchanged copies for free | Vollständige, unveränderte Kopien kostenlos weitergeben |
| 说明第二行 | 须署名并附项目与许可链接 | Credit the author and link both sources | Urheber, Projekt- und Lizenzlink angeben |

## D.4 两卡共用底栏

分为两行，保持静止，禁止滚动小字。

| 元素 | 中文 | English | Deutsch |
|---|---|---|---|
| 底栏第一行 | 商用或对外发布修改版 | Commercial use or publishing modified versions | Kommerzielle Nutzung oder Veröffentlichung geänderter Fassungen |
| 底栏第二行 | 须事先取得作者书面许可 | Requires prior written permission from the author | Nur mit vorheriger schriftlicher Genehmigung des Autors |

正式许可名称保持英文原名，不以自行翻译的名称替换。

建议两张卡片从 cue 19 开始同时展示，许可名称与文件名始终可见。旁白结束后保留 1.6 秒，避免许可证名称还没读完就切回实验台。

## D.5 Cue 19 独立配音与字幕

| 语言 | 旁白 | 字幕 |
|---|---|---|
| 中文 | 代码用一份许可，教材和这部短片共用另一份。 | 代码用一份许可，↵教材和这部短片共用另一份。 |
| English | One license covers the code and another covers the lessons and this film. | One license covers the code and another↵covers the lessons and this film. |
| Deutsch | Für den Code gilt eine Lizenz, für Lehrmaterial und Film eine zweite. | Für den Code gilt eine Lizenz,↵für Lehrmaterial und Film eine zweite. |

## D.6 许可边界完整说明

以下内容用于制作核对、配套文字稿或视频说明，不需要全部压入约六秒的许可画面，也不增加旁白 cue。

### 中文

允许个人非商业学习及非商业课堂、学术使用。完整、未经修改的副本可以免费原样转发，须注明作者并附项目与许可链接，保留相关声明。修改版只能提交回本项目仓库。商业使用及对外发布修改版须事先获得作者书面许可。欢迎提交 Issue 和 PR，合并及发布由作者负责。

### English

Personal non-commercial study, non-commercial classroom teaching and academic use are permitted. Complete, unmodified copies may be shared free of charge for non-commercial purposes, with attribution, links to the project and applicable license, and all required notices intact. Modified versions may only be submitted back to this repository. Commercial use and external publication of modified versions require the author’s prior written permission. Issues and pull requests are welcome. The author handles merging and publication.

### Deutsch

Die private, nichtkommerzielle Nutzung zum Lernen sowie die nichtkommerzielle Nutzung in Unterricht und Wissenschaft sind gestattet. Vollständige, unveränderte Kopien dürfen zu nichtkommerziellen Zwecken kostenlos weitergegeben werden. Dabei sind der Urheber sowie Links zum Projekt und zur jeweiligen Lizenz anzugeben und alle erforderlichen Hinweise beizubehalten. Geänderte Fassungen dürfen nur als Beitrag zu diesem Repository eingereicht werden. Die kommerzielle Nutzung und die externe Veröffentlichung geänderter Fassungen bedürfen der vorherigen schriftlichen Genehmigung des Autors. Issues und Pull Requests sind willkommen. Über die Übernahme und Veröffentlichung entscheidet der Autor.

## D.7 许可段排版示意

```text
                         使用许可
                     代码与教学内容
                   两份许可，分别适用

  ┌──────────────────────────┐  ┌──────────────────────────┐
  │ 代码                     │  │ 教学内容与宣传片         │
  │                          │  │                          │
  │ Danny Source-Available   │  │ Danny Educational Content│
  │ License 1.0              │  │ License 1.0              │
  │                          │  │                          │
  │ LICENSE                  │  │ LICENSE-CONTENT          │
  │                          │  │                          │
  │ 非商业学习与教学         │  │ 可免费原样转发完整副本   │
  │ 修改版仅提交回本仓库     │  │ 须署名并附项目与许可链接 │
  └──────────────────────────┘  └──────────────────────────┘

                商用或对外发布修改版
               须事先取得作者书面许可

                    [ 旁白字幕安全区 ]
```

卡片属于许可摘要。文件名和正式许可名称拥有最高视觉优先级，详细条款以更新后的正式许可文件为准。

---

# E. 结尾卡与 CTA

## E.1 结尾创意

选择真实存在的 `nobrake` 预设作为最终悬念。

观众已经知道电机能够发电，也知道制动电阻负责消耗多余的电能。此时撤掉这个关键部件，问题自然成立。

**如果没有制动电阻，回馈的能量又会去哪？**

镜 10 将光标移动到这个预设，镜 11 把操作权留给观众。

## E.2 Cue 20 回扣句

| 语言 | 旁白 |
|---|---|
| 中文 | 这台电机要是没了制动电阻，刹车时会怎样？ |
| English | What if we brake this motor without a braking resistor? |
| Deutsch | Was passiert, wenn wir diesen Motor ohne Bremswiderstand abbremsen? |

对应 UI 真实按钮：

| 中文 | English | Deutsch |
|---|---|---|
| 没有制动电阻 | No braking resistor | Ohne Bremswiderstand |

**剪辑要求：** 仅悬停，不点击，不展示跳闸结果，不提前回答最后的问题。

## E.3 镜 11 完整三语尾卡

| 元素 | 中文 | English | Deutsch |
|---|---|---|---|
| 品牌 | Danny teach you to be an engineer | Danny teach you to be an engineer | Danny teach you to be an engineer |
| Kicker | LE-EA · H 桥实验台 | LE-EA · H-bridge bench | LE-EA · H-Brücken-Prüfstand |
| 主 CTA | **亲手试试这台电机** | **Try this motor yourself** | **Probier den Motor selbst aus** |
| 副标题 | 没有制动电阻，会怎样？ | What happens without the braking resistor? | Was passiert ohne Bremswiderstand? |
| URL | `dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer` | `dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer` | `dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer` |

### 中文尾卡

```text
Danny teach you to be an engineer

LE-EA · H 桥实验台

亲手试试这台电机

没有制动电阻，会怎样？

dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer
```

### English end card

```text
Danny teach you to be an engineer

LE-EA · H-bridge bench

Try this motor yourself

What happens without the braking resistor?

dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer
```

### Deutsche Schlusskarte

```text
Danny teach you to be an engineer

LE-EA · H-Brücken-Prüfstand

Probier den Motor selbst aus

Was passiert ohne Bremswiderstand?

dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer
```

## E.4 Cue 21 配音

| 语言 | 最终旁白 |
|---|---|
| 中文 | 来实验台，亲手试试这台电机。 |
| English | Try this motor yourself on the virtual bench. |
| Deutsch | Probier diesen Motor selbst am virtuellen Prüfstand aus. |

**唯一 CTA 是亲手操作这台电机。**

不添加关注、点赞、收藏、Star、下载、加入社区、提交贡献等其他行动请求。许可段的协作说明也不转化为行动按钮。

固定 URL 全程保持单行，完整显示至少 4.5 秒。

---

# F. 自检与制作验收

## F.1 镜头与句数

| 检查项 | 结果 |
|---|---|
| 镜头总数 | 11，符合 |
| 每语旁白句数 | 21，符合 |
| 三语旁白总数 | 63 |
| 三语字幕总数 | 63 |
| 空字幕 | 0 |
| 旁白与字幕逐句对应 | 符合 |
| cue 与镜头映射 | 完整保留 |
| 镜 1–3 | 全部重写 |
| 镜 4–9 | 保留核心内容与已有素材，调整叙事顺序 |
| 镜 10–11 | 全部重写 |
| CTA 数量 | 1 |

映射核对：

```text
镜 01    1
镜 02    2–3
镜 03    4–6
镜 04    7–8
镜 05    9–10
镜 06    11–12
镜 07    13–14
镜 08    15–16
镜 09    17–18
镜 10    19–20
镜 11    21
```

## F.2 三语时长估算

### 统计口径

- 中文只统计汉字，不统计标点。
- 英德按空格及字幕换行分词，连字符连接的复合词按一词统计。
- 使用任务卡指定的实测语速。
- 20 个句间间隔中，17 个普通间隔为 0.6s，3 个重点留白为 1.6s。
- 第 21 句所在尾卡总时长固定为 4.5s。

三处重点留白安排：

| 位置 | 时长 | 作用 |
|---|---:|---|
| Cue 4 后 | 1.6s | 观众预测，光标点击 |
| Cue 12 后 | 1.6s | 观察工作点与曲线 |
| Cue 19 后 | 1.6s | 阅读两份新许可 |
| **合计** | **4.8s** | |

全部句间停顿合计：

```text
17 × 0.6 + 3 × 1.6 = 15.0s
```

### 三语统计结果

| 项目 | 中文 | English | Deutsch |
|---|---:|---:|---:|
| 旁白字数 / 词数 | 329 字 | 222 词 | 201 词 |
| 估算语速 | 4.6 字/s | 3.0 词/s | 2.7 词/s |
| 纯朗读时间 | 71.5s | 74.0s | 74.4s |
| 句间停顿 | 15.0s | 15.0s | 15.0s |
| 尾卡额外停留 | 1.9s | 1.8s | 1.5s |
| **预计总时长** | **88.4s** | **90.8s** | **91.0s** |
| 预计单句最短 | 2.17s | 2.67s | 2.59s |
| 预计单句最长 | 4.13s | 4.33s | 4.44s |
| 80–95s 目标 | 通过 | 通过 | 通过 |
| 60s 硬下限 | 通过 | 通过 | 通过 |

### 逐句估算朗读时长

单位为秒，不含句后停顿。

| Cue | 中文 | English | Deutsch |
|---:|---:|---:|---:|
| 1 | 2.17 | 3.00 | 2.96 |
| 2 | 3.04 | 3.33 | 4.07 |
| 3 | 3.91 | 3.67 | 3.70 |
| 4 | 2.83 | 3.33 | 3.70 |
| 5 | 3.48 | 3.67 | 4.07 |
| 6 | 3.70 | 4.33 | 3.70 |
| 7 | 3.26 | 3.33 | 3.70 |
| 8 | 3.70 | 4.00 | 4.07 |
| 9 | 3.91 | 3.00 | 3.33 |
| 10 | 3.70 | 3.33 | 4.07 |
| 11 | 3.48 | 4.00 | 3.33 |
| 12 | 3.70 | 4.00 | 2.96 |
| 13 | 3.91 | 4.33 | 3.70 |
| 14 | 3.48 | 3.33 | 3.33 |
| 15 | 2.83 | 3.00 | 3.33 |
| 16 | 2.61 | 3.00 | 2.59 |
| 17 | 3.48 | 3.33 | 3.33 |
| 18 | 3.70 | 3.67 | 3.70 |
| 19 | 4.13 | 4.33 | 4.44 |
| 20 | 3.91 | 3.33 | 3.33 |
| 21 | 2.61 | 2.67 | 2.96 |

**验收限制：** 以上是文本计数与给定语速的估算，尚未重新合成 TTS。德语长复合词、英语缩写以及语音模型的自然停顿可能引起偏差。制作阶段应以实际音频重新生成 `timings.json` 对应时间轴。

建议继续使用 v1 已配置的三种声音，便于比较重制效果。

| 语言 | 现有声音 |
|---|---|
| 中文 | `zh-CN-YunxiNeural` |
| English | `en-US-AndrewNeural` |
| Deutsch | `de-DE-ChristophNeural` |

---

## F.3 前 3 秒与前 30 秒验收

### 前 3 秒

| 时间 | 画面要求 |
|---|---|
| 0.00s | 真实三维 H 桥、电机、品牌名同时出现 |
| 0.00–0.20s | 开场问题完整出现 |
| 0.20–1.50s | 镜头缓慢推向电机 |
| 1.50–3.00s | 切入真实 H 桥实验台局部，保留问题与品牌 |

- 中文钩子预计 2.17 秒读完。
- 英文钩子预计 3.00 秒读完。
- 德文钩子预计 2.96 秒读完。
- 三语均从第 0 帧展示问题，无片头等待。

### 前 30 秒

| 内容 | 中文完成时间 | English 完成时间 | Deutsch 完成时间 |
|---|---:|---:|---:|
| 入门定位 | 5.8s | 6.9s | 7.6s |
| 工程问题 | 10.3s | 11.2s | 11.9s |
| 预测提出 | 13.8s | 15.1s | 16.2s |
| 正转速、负电流证据 | 18.8s | 20.4s | 21.9s |
| 发电机与直流母线答案 | 23.1s | 25.3s | 26.2s |

三个版本均在 27 秒以内给出核心答案，并在前 30 秒进入第二项产品特色。

---

## F.4 字幕与屏幕字长度

已对拟定的 63 条字幕进行逐行字符计数，包含空格及标点，不计算换行符本身。

| 检查项 | 中文 | English | Deutsch |
|---|---:|---:|---:|
| 单行上限 | 18 字符 | 46 字符 | 46 字符 |
| 当前最长行 | 14 字符 | 43 字符 | 43 字符 |
| 超限行数 | 0 | 0 | 0 |
| 每屏最多行数 | 2 | 2 | 2 |
| 空字幕 | 0 | 0 | 0 |

屏幕短标题控制在中文 14 字以内、英德 7 词以内。品牌全称、正式许可名称、命令、文件路径、URL 及必要许可条款按标识与说明文字处理。

**许可段存在可读性风险。** 两份正式名称较长，说明文字也比其他镜头密集。建议在 1080p 成片中单独检查德语许可底栏，完整条款由配套文字稿承载。

### 画面排版建议

- 字幕占用底部独立安全区。
- 旁白字幕建议中文 46–50px，英德 42–46px。
- 主要屏幕标题建议 64–80px。
- 许可名称建议 38–44px，必要时使用规定的两行排版。
- 电机统计数据与字幕重叠时，向上重新构图。
- 不依靠红绿颜色单独表达方向变化，配合正负号、文字和箭头。
- 不采用快速闪烁或频繁明暗跳变。

以上为制作建议，实际像素与字体宽度仍需渲染验收。

---

## F.5 工程与项目事实核对

| 核对项 | 脚本采用的事实 | 验证依据 |
|---|---|---|
| 新开场 | 电机制动中的能量流向 | `lab.js` 的 `regen` 预设及能量计算 |
| 物理对象 | H 桥驱动他励直流电机 | `lab.js` 文件开头及参数定义 |
| 四象限 | 正向电动、正向制动、反向电动、反向制动 | `lab.js` 的 n–M 平面绘制及状态判定 |
| 额定电动 | D=0.96，负载 21 N·m | `rated` 预设 |
| 回馈制动 | D=0.60，负载 4 N·m | `regen` 预设 |
| 电流反向 | 平均电压低于反电动势时，电流可变为负值 | `lab.js` 的电枢微分方程及实际截图 |
| 制动转矩 | 转速为正，电磁转矩为负 | `lab.js` 第 II 象限判断及三语 PNG |
| 能量回流 | 母线输出功率为负，电能返回直流母线 | `Pb = ub * S.i` |
| 斩波器 | 母线电压超过 275 V 接通，低于 265 V 关闭 | `lab.js` 的 `S.chop` 控制 |
| 制动电阻 | 将回馈的多余电能转化为热 | `Rbr`、`ibr` 及实验台说明 |
| 结尾悬念 | 存在没有制动电阻的真实预设 | `nobrake` |
| 先猜再看 | 实验台明确要求预测、操作、核对结果 | LE-EA `index.html` 实验台任务区域 |
| 电压 = 高度 | 三维板使用高度表达电位 | 游戏模电第 8 章实际界面 |
| 水阀比喻 | T0、T1 在软核模式下显示为阀门 | `story-opa.js` 及软核截图 |
| 镜像电流 | 两路电流近似相等 | `story-opa.js` 的 `I_C1 ≈ I_R` |
| 三语切换 | 保留当前章节和步骤参数 | 游戏模电 `main.js` 语言切换逻辑 |
| 课程范围 | 游戏模电 19 章，LE-EA 11 章 | 三语 README |
| 无外部 CDN | 脚本及字体由项目提供 | README 与本地资源目录 |
| 离线、自托管 | 可使用本地静态服务器或 Docker | README 快速开始与部署部分 |
| 新代码许可 | Danny Source-Available License 1.0 | 已核对当前 `LICENSE` |
| 新内容许可 | Danny Educational Content License 1.0 | 任务卡及调研底稿第六节，当前文件仍待同步 |

### 回馈机理补充核对

实验模型采用以下关系：

\[
\bar u=(2D-1)U_d
\]

\[
E=k\omega
\]

\[
L\frac{\mathrm di_A}{\mathrm dt}
=\bar u-Ri_A-E
\]

\[
M=ki_A
\]

回馈制动期间，实验结果符合：

\[
\omega>0,\qquad i_A<0,\qquad M<0
\]

且在所选截图对应的工作状态中：

\[
P_{\mathrm{DC}}=\bar u\,i_A<0
\]

能够支持镜 3 的解释。

本实验台采用不可反向吸收功率的整流电源模型。回馈能量先进入直流母线，母线电压达到控制条件后，制动支路消耗多余能量。

全片没有增加其他未经该模型支持的供能去向。

---

## F.6 旧版内容清理检查

| 检查项 | 脚本结果 |
|---|---|
| 旧版开场问题 | 已移除 |
| 旧版第 1 章问答情节 | 已移除 |
| 旧版电源反接悬念 | 已移除 |
| 旧版结尾回扣 | 已替换为电机制动电阻问题 |
| 旧版 CTA | 已替换为亲手操作电机 |
| 旧版项目许可名称 | 不进入任何新片旁白、字幕或屏幕字 |
| 旧版项目许可卡 | 不复用 |
| 不符合新许可的项目宣传措辞 | 已移除 |
| 旧版题目截图 | 不引用、不使用 |
| 未实现的功能或实验结果 | 未加入 |
| 用户量、评价、Star、成绩等宣传数据 | 未加入 |

旧版素材文件应保留归档，本脚本仅规定新片的素材选择，不涉及删除。

---

## F.7 素材清单

### 现有素材，可直接投入制作

每项 LE-EA 和游戏模电截图均使用相应语言版本。

| 素材 | 对应镜头 | 用途 |
|---|---|---|
| `leea-L-top.png` | 1、2、11 | 三维 H 桥、电机、问题讲解、尾卡背景 |
| `leea-L-home.png` | 2 | 能量链与课程定位 |
| `leea-L-bench-rated.png` | 1、2、3、6、10、11 | 额定电动及预设按钮 |
| `leea-L-bench-d78.png` | 6 | 占空比调整结果 |
| `leea-L-bench-adj.png` | 6 | 负载转矩调整结果 |
| `leea-L-bench-regen.png` | 3、7 | 回馈制动、负电流、负功率、制动支路 |
| `leea-L-nm-adj.png` | 3、6 | 任务说明、工作点与四象限平面 |
| `leea-L-nm.png` | 3、6，备用 | 完整坐标平面与实验任务区域 |
| `game-L-ch8-hard.png` | 4、5、8 | 三维板、硬核模式与语言切换 |
| `game-L-ch8-soft.png` | 5 | 软核模式 |
| `game-L-ch8-soft-scrolled.png` | 5 | 水阀比喻及讲解 |
| `game-L-ch8-hard-formula.png` | 5 | 镜像电流源公式 |
| `chooser.png` | 8 | 三语入口 |

### 必须新抓的素材

**0 张。**

本版全部画面可以使用已有截图、裁切、文字卡、高亮和光标动效完成。

### 建议补抓的可选素材

若制作方希望镜 7 直接展示制动电阻接通瞬间，可增加以下三张真实截图，分别对应三种语言。

| 项目 | 抓取要求 |
|---|---|
| 建议文件名 | `leea-L-bench-chopper-on.png` |
| 所在课程 | LE-EA |
| 所在位置 | 独立 H 桥四象限实验台，关联第 3、5、6 章 |
| 等级 | 硬核 |
| Step | 完整仿真实验台，无独立章节 Step 编号 |
| 起始状态 | 额定电动，等待稳定 |
| 操作 | 点击 `regen` 回馈制动减速 |
| 捕捉条件 | `S.chop = true`，界面出现制动电阻工作状态 |
| 必须可见 | 制动电阻高亮、制动开关接通、正转速、负转矩及负母线输出功率 |
| 分辨率 | 1920 × 1080 |
| 数量 | 中文、英文、德文各 1 张 |

即使不补抓，镜 7 仍可使用 C.6 的条件说明方案完成。

### 素材使用风险

现有 `nm.png` 中的某些工作点已接近减速结束后的状态，不能直接拿来证明回馈制动正在发生。

回馈证据优先使用已经核对过的三个 `bench-regen.png`。如需完整的第 II 象限工作点特写，应在对应状态重新抓取或采用已有截图中确实可见的工作点区域。

---

## F.8 音乐与节奏

| 镜头 | 音乐与声音设计 |
|---|---|
| 1 | 低频合成脉冲直接进入，先让问题占据注意力 |
| 2 | 加入轻微节拍，保持清晰的讲解感 |
| 3 | 预测期间降低音乐，点击时加入一次轻响，揭晓负功率时恢复节拍 |
| 4–5 | 音色变轻，给三维板、水阀和公式留出观察空间 |
| 6 | 两次拖动使用短促、克制的界面反馈音 |
| 7 | 斩波器条件出现时加强一次低频重音，避免警报式音效 |
| 8–9 | 回到稳定节奏，保持三语及运行方式清晰可读 |
| 10 | 许可段降低音乐，悬念出现时暂时收掉主节拍 |
| 11 | 使用与镜 1 相同的合成音色，尾卡结束前自然收束 |

配乐采用原创合成器器乐，无歌词。旁白出现时自动压低背景音乐，所有关键结论均由旁白和画面共同传达。

---

## F.9 交付结论

**本版可以进入重新配音和剪辑阶段。**

核心变化是用同一台电机建立贯穿全片的实验：

> 电机为什么能刹车？  
> 电流真的反向了吗？  
> 电能回到了哪里？  
> 多余的能量怎么处理？  
> 如果没有制动电阻呢？

最后一个问题留给观众亲自操作。

**已完成**三语脚本、63 条字幕、11 镜制作说明、新许可卡片、结尾 CTA、计数与时长估算，以及关键截图和源码核对。

**尚未实测**重新合成后的真实语音时长、最终渲染版面和成片播放效果。新内容许可文件与 README 的同步仍需仓库维护方完成。

**信心指数：96%**。工程机理、素材对应和结构约束有直接证据。主要不确定性来自重新合成后的语速、许可卡片实际可读性及仓库许可文件尚未全部同步。

成本: in_tok 未提供 / out_tok 未提供 / turns 1

---

## 成片校准（制作方，2026-12-20）

- **实际成片时长**：中文 **91.79 s**、English **91.92 s**、Deutsch **90.76 s**；1920×1080、30 fps、H.264 High + AAC、约 48.5–50.5 MB/语（见 `docs/promo/README.md`）。
- **语音**：仍用 edge-tts（zh-CN-YunxiNeural −10% / en-US-AndrewNeural −16% / de-DE-ChristophNeural −6%，pitch +0Hz），21 句 ×3 语逐句重配。实际合成长度比 F.2 估算略长；为把总长控制在 80–95 s，普通句间停顿由 0.6 s 收紧为 0.4 s，三处重点留白（cue 4→5、cue 12→13、cue 19→20）保持 1.6 s，尾卡在末句后留 1.8 s。上表的旁白、字幕、cue 编号与 cue→镜头映射**未改**。
- **画面**：镜 4–5、8–9 沿用 v1 真实画面与动效（屏幕字按上表更新）；镜 1–3、6、7、10、11 按本文重做。镜 7 以 `bench-regen` 真实电路 + 条件标注 `U_d > 275 V` 呈现保护机理（对应 `js/lab.js` 中 `S.Vd > 275` 接通条件），未伪称截图中制动电阻已真实接通。镜 10b 只悬停「没有制动电阻」预设，不点击、不提前揭晓结果。
- **版式微调**：为适配卡片宽度，少量屏幕字比 C.3 更短（镜 2/6/7 的小标与副标题、镜 10b 的卡片标题）；镜 3 的符号标注直接使用实际读数（三语各自截图数值不同）；镜 11 将品牌与 LE-EA kicker 合并在同一行。正式许可名称与文件名保持 D.1–D.4 原文，未自行翻译。
- **音乐/音效**：沿用原创 numpy 合成器乐（G 大调，96 BPM），按新时长与动作时间重算点击、滑块、斩波器提示、语言切换与 CTA 音效；无第三方音乐或采样。
- **许可同步**：成片第 10 镜、三语 landing、三语 README、PUBLISHING、docs 与 `LICENSE` / `LICENSE-CONTENT` 已一致；历史 MIT / CC 文本存档在 `licenses/legacy/`，见 `LICENSE-HISTORY.md`。
