# 宣传片脚本 · 把电路立起来看（S 档初稿 + 成片实施注记）

> **制作注记（成片后补）**
> - 本文件是 S 档模型（`PROMO-S-01-R`）提交的创作脚本初稿：11 个镜头、三语各 21 句旁白、91.0 秒估算时间线。初稿中的事实、创意、旁白和文字稿按原样保留，便于追溯。
> - 成片按**真实 TTS 时长**重新排了停顿与镜头边界：**中文 80.8 s / English 80.0 s / Deutsch 81.7 s**（硬下限 60 s；三语版本共用相同镜头顺序与点击顺序，各自时长略有差异）。实际字幕时间以 `promo-*.vtt` 和成片为准；初稿 C.2 / F.2 的估算时间码只作创作记录。
> - 成片用到的实际调整：中文第 13 句由「可踩下刹车……」改为更自然的「踩下刹车……」；屏幕字为适应 1080p 阅读做了精简（中文 ≤14 字、英/德 ≤7 词）；第 5 镜软核 / 硬核直接展示第 8 章镜像电流源的真实「阀门比喻」与公式段落（卡片已滚到对应位置）；第 6、7 镜取自真实实验台：额定电动 → 拖动占空比至 0.78 → 拖动负载至 9.0 N·m → 回馈制动预设 → 第 II 象限。
> - 画面全部来自 1920×1080 的当前 UI 真实抓帧后做的推拉 / 聚焦 / 光标与高亮动效；音乐与界面提示音为原创合成，无第三方音乐或采样；旁白为合成语音。未使用用户数、Star 数、成绩或任何未核实的数据。
> - 未采用的初稿备选：没有使用未经核实的仪表读数；没有把回馈制动画成「把能量送回电网」；结尾只有 1 个 CTA。
>
> 影片：`promo-zh.mp4` / `promo-en.mp4` / `promo-de.mp4`。制作说明见 [README.md](README.md)。

---

# Danny teach you to be an engineer｜把电路立起来看

**三语宣传片制作脚本 · PROMO-S-01-R**

| 项目 | 制作参数 |
|---|---|
| 片名 | 把电路立起来看 / See the Circuit in 3D / Schaltungen räumlich verstehen |
| 项目品牌 | Danny teach you to be an engineer |
| 成片时长 | 91 秒 |
| 镜头数量 | 11 镜 |
| 语言版本 | 中文 / English / Deutsch，独立配音、独立字幕、共用画面时间线 |
| 配音方式 | 合成语音，亲切、自然、有工程师讲解的节奏 |
| 画面规格 | 1920 × 1080，16:9，30 fps |
| 创意主线 | 灯泡会吃掉电流吗？→ 先猜再看 → 看见电压 → 动手验证 → 回到灯泡 |
| 唯一 CTA | 亲手试试这个电路 |
| 事实基准 | 2026-12-20，仓库 `main`，提交 `6aed5fc` |
| 脚本状态 | 根据上一轮创意与校验摘要重建，保留 11 镜、91 秒、300 字 / 194 词 / 175 词及三语各 21 屏结构。上一轮未返回的全文无法逐字比对。 |

---

## A. 创意概念

### 一句话定位

**从一个你敢猜的问题开始，把抽象的电路变成看得见、拖得动、能亲手验证的电气工程入门课。**

英文定位：

*Start with a question you can answer. Explore electrical engineering through circuits you can see and control.*

德文定位：

*Mit einer einfachen Frage anfangen und Elektrotechnik an Schaltungen entdecken, die du selbst verändern kannst.*

### 创意名称

**《灯泡会吃掉电流吗？》**

- 中文：灯泡会吃掉电流吗？
- English：Does a bulb use up current?
- Deutsch：Verbraucht eine Lampe eigentlich Strom?

### 为什么这个角度对入门者有效

刚接触电气工程的人，可能还不知道什么是 PN 结、运算放大器或者四象限驱动，但几乎都见过灯泡亮起来。

片头直接把观众放进《游戏模电》第一章的真实问题里。灯泡亮着，电流经过它以后，会不会变小？

这个问题允许观众立刻参与，也允许他们猜错。随后通过实际界面揭晓答案，让观众体验到项目的教学方式。

接下来沿着同一条思路推进。

1. **电流看不见，就先猜它会怎样。**
2. **电压太抽象，就把它变成高度。**
3. **公式不好理解，就从水阀的比喻走到推导。**
4. **能量流向难以想象，就亲手调节电机实验台。**

结尾回到开头的灯泡，提出新的问题——把电池反过来接，灯还会亮吗？

答案留给观众自己验证，由此自然引出全片唯一一次行动号召。

---

## B. 目标受众与观看目标

### 目标受众

| 受众 | 典型困惑 | 本片给出的回应 |
|---|---|---|
| 初次接触电气工程的学生 | 电路图上的符号看不懂，公式不知道从哪里来 | 从生活中的问题出发，先建立直觉 |
| 学过基础知识但缺乏直观理解的人 | 能套公式，难以想象电路实际怎样工作 | 用立体电路、波形和实验台建立联系 |
| 自学者与跨专业学习者 | 缺乏实验条件，难以判断自己的理解是否正确 | 在浏览器中选择、拖动、观察和验证 |
| 希望使用不同语言学习工程知识的人 | 专业术语和语言切换增加理解成本 | 中文、英语、德语对应内容，可以保留当前章节切换 |
| 希望自行部署教学资源的人 | 网络依赖、部署与许可边界不清楚 | 展示本地资源、离线运行、自托管及许可信息 |

### 看完以后应记住的三件事

**第一件：我可以从这里开始。**

这是面向入门者的电气工程交互教程。先问为什么，先建立直觉，再逐步理解公式。

**第二件：我可以亲手验证自己的猜测。**

电压可以用高度表示。可以选择答案、切换讲解深度、拖动实验参数，观察电路和能量流向怎样变化。

**第三件：我可以用适合自己的方式学习。**

项目提供中英德三语，能在本地离线运行，也可以自行托管。代码与教学内容分别采用明确的许可。

---

## C. 完整分镜表

### C.1 制作与字幕标记约定

- 全片时间码采用 `分:秒.十分之一秒`。
- 三个语言版本使用相同镜头起止点、相同操作顺序及相同构图。
- 各语言版本使用对应语言的真实 UI，语言切换演示除外。
- 分镜表中的 `①–㉑` 为字幕屏编号，不进入成片。
- 字幕中的 `↵` 表示同一屏内强制换行，不显示该符号。
- 屏幕字中的 `／` 表示主标题与辅助小字分层排版，不作为字幕内容。
- 屏幕字中的 `→` 表示前后两个时间段依次替换，不同时堆叠显示。
- 品牌名、许可证名称和网址按原始拼写排版，不拆写、不翻译。
- 旁白只朗读 VO 栏正文。镜头编号、时间码、字幕编号、屏幕字和制作说明均不朗读。
- 字幕屏的精确入点、出点和预计朗读时长见 F.2。

### C.2 三语分镜总表

| 编号 | 时间码 | 时长 | 中文旁白 | English VO | Deutsch VO | 中文屏幕字 | English on-screen | Deutsch on-screen | 中文字幕分句 | English caption lines | Deutsch caption lines | 画面／动效说明 | 转场／声音 |
|---|---|---:|---|---|---|---|---|---|---|---|---|---|---|
| 01 | 00:00.0–00:03.0 | 3.0s | 灯泡会吃掉电流吗？ | Does a bulb use up current? | Verbraucht eine Lampe eigentlich Strom? | 电流被吃掉了？ | Where did the current go? | Wo bleibt der Strom? | ① 灯泡会吃掉电流吗？ | ① Does a bulb use up current? | ① Verbraucht eine Lampe eigentlich Strom? | 第一帧直接出现《游戏模电》第一章总览中的亮灯电路。画面裁切至灯泡及其前后导线，两个位置依次出现轮廓标记。左上角显示完整品牌名 **Danny teach you to be an engineer**。镜头轻推向灯泡，问号在灯泡旁落下。 | 开场一个短促、清亮的电子拨音。问句从首帧开始，不放片头动画。 |
| 02 | 00:03.0–00:11.0 | 8.0s | 刚开始学电路，看不懂这些符号？<br><br>电气工程入门，先问为什么需要这个元件。 | Are you just getting started with circuit diagrams?<br><br>Start by asking why each component is there. | Sind dir diese Schaltzeichen noch fremd?<br><br>Frag zuerst, warum du dieses Bauteil überhaupt brauchst. | 电气工程入门 → 先问为什么 | Electrical engineering for beginners → Start with why | Elektrotechnik für Einsteiger → Erst das Warum | ② 刚开始学电路，看不懂这些符号？<br><br>③ 电气工程入门，↵先问为什么需要这个元件。 | ② Are you just getting started↵with circuit diagrams?<br><br>③ Start by asking why↵each component is there. | ② Sind dir diese Schaltzeichen noch fremd?<br><br>③ Frag zuerst, warum du dieses Bauteil↵überhaupt brauchst. | 从灯泡拉远，露出电池、二极管和完整串联回路。先描出二极管符号，再将焦点转向真实讲解卡里的“为什么要它”“有什么用”“工程里”。约 00:06.5 更换标题，电路图保持可见。 | 拨音延展成柔和的节拍。焦点切换时加入轻微滑动声。 |
| 03 | 00:11.0–00:24.8 | 13.8s | 你猜，电流经过灯泡以后，会变小吗？<br><br>选完就能看到，串联电路里电流处处相等。<br><br>灯泡把电能变成了光和热。 | Would you expect less current after the bulb?<br><br>One click shows the same current throughout this series circuit.<br><br>The bulb turns electrical energy into light and heat. | Fließt hinter der Lampe etwa weniger Strom als davor?<br><br>Mit einem Klick siehst du, dass überall derselbe Strom fließt.<br><br>Die Lampe wandelt elektrische Energie in Licht und Wärme um. | 先猜再看 → 电流一样大 → 电能变成光和热 | Guess first, then watch → Same current throughout → Electrical energy becomes light and heat | Erst raten, dann sehen → Überall derselbe Strom → Aus Strom wird Licht und Wärme* | ④ 你猜，电流经过灯泡以后，↵会变小吗？<br><br>⑤ 选完就能看到，↵串联电路里电流处处相等。<br><br>⑥ 灯泡把电能变成了光和热。 | ④ Would you expect less current↵after the bulb?<br><br>⑤ One click shows the same current↵throughout this series circuit.<br><br>⑥ The bulb turns electrical energy↵into light and heat. | ④ Fließt hinter der Lampe↵etwa weniger Strom als davor?<br><br>⑤ Mit einem Klick siehst du,↵dass überall derselbe Strom fließt.<br><br>⑥ Die Lampe wandelt elektrische Energie↵in Licht und Wärme um. | 重抓第一章真实“先猜再看”题目未答状态。00:14.4–00:16.0 保留思考时间。光标移向“一样大”，点击后切换到真实已答状态。将灯泡前后两处导线并列放大，叠加等号。约 00:20.6 回到亮灯画面，用文字与细线标出光和热，不添加虚构仪表读数。 | 思考时抽掉鼓点，仅保留底音。点击后一个轻确认音。答案出现时节拍恢复。 |
| 04 | 00:24.8–00:34.1 | 9.3s | 把电路立起来，电压看起来什么样呢？<br><br>这块板上，电压越高，导线的位置就越高。 | What does voltage look like on a 3D circuit board?<br><br>On this board, the higher the voltage, the higher the wire sits. | Wie sieht die Spannung auf einer Platine in 3D aus?<br><br>Je höher die Spannung, desto höher liegt die Leitung. | 游戏模电 · 19 章 → 电压＝高度 | Game Analog Electronics · 19 chapters → Voltage = height | Analog-Elektronik zum Spielen · 19 Kapitel → Spannung = Höhe | ⑦ 把电路立起来，↵电压看起来什么样呢？<br><br>⑧ 这块板上，电压越高，↵导线的位置就越高。 | ⑦ What does voltage look like↵on a 3D circuit board?<br><br>⑧ On this board, the higher the voltage,↵the higher the wire sits. | ⑦ Wie sieht die Spannung↵auf einer Platine in 3D aus?<br><br>⑧ Je höher die Spannung,↵desto höher liegt die Leitung. | 00:24.8 切入第八章集成运放的真实 3D 板，使用硬核模式，保留真实电路图小窗与讲解区。00:27.8 将画面从电路图小窗推向立体导线，并排呈现同一电路的平面与立体视图。00:29.2 出现“电压＝高度”，用两条水平虚线和竖向括号标示真实高低差。00:32.0 转向示波器及对应节点。 | 用一次轻微上行音型强调高度变化。音乐开始形成稳定脉冲，避免夸张升调。 |
| 05 | 00:34.1–00:42.5 | 8.4s | 软核模式把三极管比作水阀。<br><br>切到硬核，就能一步步看公式是怎么来的。 | Soft-core mode compares a transistor to a valve.<br><br>Switch to hard-core to see how the formula is derived. | Im Soft-Core-Modus ist der Transistor wie ein Ventil.<br><br>Hard-Core zeigt dir Schritt für Schritt, wie die Formel entsteht. | 软核 · 先懂比喻 → 硬核 · 再看推导 | Soft-core · Build intuition → Hard-core · Follow the derivation | Soft-Core · Anschaulich erklärt → Hard-Core · Schritt für Schritt hergeleitet | ⑨ 软核模式把三极管比作水阀。<br><br>⑩ 切到硬核，就能一步步看↵公式是怎么来的。 | ⑨ Soft-core mode compares a transistor↵to a valve.<br><br>⑩ Switch to hard-core to see↵how the formula is derived. | ⑨ Im Soft-Core-Modus ist der Transistor↵wie ein Ventil.<br><br>⑩ Hard-Core zeigt dir Schritt für Schritt,↵wie die Formel entsteht. | 第八章镜像电流源步骤。先抓取软核模式，对“阀门”和“流量”的真实讲解做局部放大。00:37.9 光标点击模式开关，保持相同章节和步骤。换成硬核截图，展开公式区，在实际推导中依次强调已知关系与计算结果。 | 按钮点击声。软核段使用圆润音色，硬核段增加清晰的短音节拍，音量不提高。 |
| 06 | 00:42.5–00:51.7 | 9.2s | 再顺着电能流动的方向，找到这台电机。<br><br>拖动占空比，再调负载，看工作点怎么移动。 | Now let’s follow the energy that drives this motor.<br><br>Adjust the duty cycle and load to see the operating point move. | Jetzt folgen wir dem Energiefluss bis zum Motor.<br><br>Verändere Tastverhältnis und Last und beobachte, wie der Arbeitspunkt wandert. | LE-EA · 11 章 → H 桥四象限实验台 | LE-EA · 11 chapters → H-bridge four-quadrant drive bench | LE-EA · 11 Kapitel → Vierquadranten-Prüfstand mit H-Brücke | ⑪ 再顺着电能流动的方向，↵找到这台电机。<br><br>⑫ 拖动占空比，再调负载，↵看工作点怎么移动。 | ⑪ Now let’s follow the energy↵that drives this motor.<br><br>⑫ Adjust the duty cycle and load↵to see the operating point move. | ⑪ Jetzt folgen wir dem Energiefluss↵bis zum Motor.<br><br>⑫ Verändere Tastverhältnis und Last↵und beobachte, wie der Arbeitspunkt wandert. | 从 LE-EA 首页能量链开始，沿页面已有连线向电机移动。00:46.8 切入 H 桥直流电机四象限驱动实验台。先拖占空比滑块，再移动负载转矩滑块。使用对应参数下的真实截图替换，右侧放大工作点的前后位置。 | 保持连贯的电子节拍。滑块拖动时加入极轻摩擦音，工作点移动不额外报数。 |
| 07 | 00:51.7–01:01.2 | 9.5s | 可踩下刹车，能量又往哪儿走呢？<br><br>电机变成了发电机，把电能送回直流母线。 | Where does the energy go when you brake?<br><br>The motor becomes a generator, feeding energy back into the DC bus. | Wohin fließt die Energie, wenn du bremst?<br><br>Als Generator speist der Motor Energie in den Zwischenkreis zurück. | 刹车时，能量去哪了？ → 回馈制动 · 能量回流 | Where does the energy go? → Regenerative braking · Energy flows back | Wohin fließt die Energie? → Generatorisches Bremsen · Energie fließt zurück | ⑬ 可踩下刹车，能量又往哪儿走呢？<br><br>⑭ 电机变成了发电机，↵把电能送回直流母线。 | ⑬ Where does the energy go↵when you brake?<br><br>⑭ The motor becomes a generator,↵feeding energy back into the DC bus. | ⑬ Wohin fließt die Energie,↵wenn du bremst?<br><br>⑭ Als Generator speist der Motor↵Energie in den Zwischenkreis zurück. | 先保留正向电动状态。00:54.7 光标点击真实的回馈制动减速预设。00:54.7–00:56.3 无旁白，切至真实正向制动状态。放大象限图、能量流向和母线输出功率区域。通过方向箭头、文字及状态标签共同标记回流，箭头止于直流母线。末段并列对照驱动与制动截图。 | 点击后音乐短暂收束。无旁白段加入一个柔和反向滑音，箭头反向时落下短音。 |
| 08 | 01:01.2–01:09.0 | 7.8s | 中文、英语和德语，随时都能切换。<br><br>切换了语言，看的还是刚才那一章。 | You can switch between Chinese, English and German anytime.<br><br>You’ll stay in the same chapter when you switch. | Du kannst zwischen Chinesisch, Englisch und Deutsch wechseln.<br><br>Dabei bleibst du immer im selben Kapitel. | 3 种语言／中 · EN · DE → 保留当前章节 | 3 languages／中 · EN · DE → Stay in the same chapter | 3 Sprachen／中 · EN · DE → Im selben Kapitel bleiben | ⑮ 中文、英语和德语，↵随时都能切换。<br><br>⑯ 切换了语言，看的还是刚才那一章。 | ⑮ You can switch between Chinese,↵English and German anytime.<br><br>⑯ You’ll stay in the same chapter↵when you switch. | ⑮ Du kannst zwischen Chinesisch, Englisch↵und Deutsch wechseln.<br><br>⑯ Dabei bleibst du immer im selben Kapitel. | 从三语选择页的三个入口切至《游戏模电》顶栏。放大 `中 EN DE`，依次展示同一章节的中文、英文、德文真实页面。固定章节标识所在区域，教学文字发生变化。末帧落回对应成片语言。 | 每次语言切换用同一类轻点击声。打击乐减少，给语言变化留空间。 |
| 09 | 01:09.0–01:17.4 | 8.4s | 脚本和字体都随项目一起提供。<br><br>本地搭好就能离线学，也能自己托管。 | All the scripts and fonts come with the project.<br><br>Run it locally to work offline, or host it yourself. | Alle Skripte und Schriften sind schon dabei.<br><br>Du kannst lokal offline lernen oder den Kurs selbst hosten. | 无外部 CDN → 可离线 · 可自托管 | No external CDN → Works offline · Self-hostable | Kein externes CDN → Offline nutzbar · Selbst hostbar | ⑰ 脚本和字体都随项目一起提供。<br><br>⑱ 本地搭好就能离线学，↵也能自己托管。 | ⑰ All the scripts and fonts↵come with the project.<br><br>⑱ Run it locally to work offline,↵or host it yourself. | ⑰ Alle Skripte und Schriften↵sind schon dabei.<br><br>⑱ Du kannst lokal offline lernen↵oder den Kurs selbst hosten. | 用仓库实际文件列表，框出 `assets/vendor/` 和 `assets/fonts/`。00:72.9 切回本地服务器运行的教程截图，叠加断网图形与“可离线”。随后缩为左右布局，另一侧出现自托管示意框和仓库真实部署命令 `docker compose up`。 | 音乐进入平稳段落。目录高亮与部署卡片出现时使用低存在感的提示音。 |
| 10 | 01:17.4–01:25.8 | 8.4s | 代码和教学内容，各有自己的许可。<br><br>回到那盏灯，把电池反过来接会怎样？ | The project uses separate licenses for code and teaching materials.<br><br>What happens to our bulb if we reverse the battery? | Für Code und Lehrmaterial gelten unterschiedliche Lizenzen.<br><br>Was passiert mit der Lampe, wenn du die Batterie umpolst? | 代码 · MIT／教学内容 · CC BY-NC-SA 4.0 → 电池反过来呢？ | Code · MIT／Content · CC BY-NC-SA 4.0 → What if we reverse the battery? | Code · MIT／Lehrinhalt · CC BY-NC-SA 4.0 → Was passiert beim Umpolen? | ⑲ 代码和教学内容，↵各有自己的许可。<br><br>⑳ 回到那盏灯，↵把电池反过来接会怎样？ | ⑲ The project uses separate licenses↵for code and teaching materials.<br><br>⑳ What happens to our bulb↵if we reverse the battery? | ⑲ Für Code und Lehrmaterial↵gelten unterschiedliche Lizenzen.<br><br>⑳ Was passiert mit der Lampe,↵wenn du die Batterie umpolst? | 从仓库 `LICENSE` 与 `LICENSE-CONTENT` 文件名切入，两个许可标识依次高亮。约 01:21.5 匹配切回片头灯泡电路。放大电池正负极，叠加方向相反的细弧线和问号。保留串联二极管，停在反接结果揭晓之前。 | 音乐逐渐回到开场动机。电池被框选时重现第一镜的拨音，让观众认出同一条电路。 |
| 11 | 01:25.8–01:31.0 | 5.2s | 现在就来亲手试试这个电路吧。 | Try the circuit for yourself right now. | Probier die Schaltung jetzt selbst aus. | 亲手试试这个电路 | Try the circuit yourself | Probier die Schaltung selbst aus | ㉑ 现在就来亲手试试这个电路吧。 | ㉑ Try the circuit for yourself right now. | ㉑ Probier die Schaltung jetzt selbst aus. | 首帧完整显示唯一 CTA 和主站短网址。背景保留片头电路的低对比度截图，灯泡位于画面一侧。约 01:28.8 给 CTA 加一次轻微描边强调，文字位置保持稳定。最后两秒仅留下 CTA、网址和背景电路。 | 一次温和的落点音。旁白结束后器乐保留两秒自然收尾，最后一帧仍能完整读取网址。 |

**镜头 03 德文屏幕字技术校订：** 为严格区分电流与电能，成片第三段德文标题使用 **Elektrische Energie wird zu Licht und Wärme**（7 词），替换表内带星号的临时措辞。字幕及德文旁白保持不变。

### C.3 画面变化执行表

下表用于剪辑师布置关键帧。镜头内部采用真实 UI 状态替换、轻推拉、高亮与局部放大，保持操作因果关系清晰。

| 时间点 | 画面变化 | 主体 |
|---|---|---|
| 00:00.0 | 亮灯电路直接入画，品牌与问句出现 | 灯泡 |
| 00:03.0 | 拉远，完整串联电路出现 | 电路符号 |
| 00:06.5 | 聚焦“为什么”讲解卡 | 入门定位 |
| 00:11.0 | 真实选择题未答状态 | 先猜再看 |
| 00:14.4 | 光标开始移动，留出思考时间 | 答案选项 |
| 00:16.0 | 点击答案，切换已答状态 | 正确答案 |
| 00:20.6 | 放大灯泡，标示光和热 | 能量转换 |
| 00:24.8 | 切入第八章立体运放电路 | 真实 3D 演示 |
| 00:27.8 | 电路图与立体导线对照 | 平面与空间 |
| 00:29.2 | 标出电压与高度关系 | 电压＝高度 |
| 00:32.0 | 推向示波器与节点 | 波形 |
| 00:34.1 | 显示软核模式水阀比喻 | 直觉 |
| 00:37.9 | 切换至硬核，展开公式 | 推导 |
| 00:42.5 | LE-EA 能量链出现 | 电机 |
| 00:46.8 | 进入 H 桥实验台，移动占空比滑块 | 参数调节 |
| 00:49.5 | 移动负载滑块，放大工作点 | 工作点变化 |
| 00:51.7 | 聚焦当前电动状态 | 能量去向 |
| 00:54.7 | 点击回馈制动预设 | 制动 |
| 00:56.3 | 显示能量回流路径 | 直流母线 |
| 00:59.0 | 并列比较电动与制动状态 | 能量方向 |
| 01:01.2 | 三语选择页与语言按钮 | 中 / EN / DE |
| 01:05.1 | 同一章节切换不同语言 | 保留章节 |
| 01:09.0 | 仓库本地资源目录 | 无外部 CDN |
| 01:12.9 | 本地运行截图与离线标识 | 离线运行 |
| 01:15.0 | 自托管配置卡片出现 | 自托管 |
| 01:17.4 | 两份许可文件与名称 | 开放许可 |
| 01:21.5 | 回到开头灯泡，框选电池 | 首尾呼应 |
| 01:25.8 | 唯一 CTA 和网址完整出现 | 试玩入口 |
| 01:28.8 | CTA 轻描边，背景继续微推 | 阅读停留 |
| 01:31.0 | 成片结束 | 保持网址可读 |

相邻主画面变化原则上间隔 3–6 秒。滑块移动、选择题点击、节点高亮和能量方向变化属于同一操作内的连续反馈，可在更短间隔内完成。

### C.4 素材对应与重抓清单

仓库当前截图用于确定构图和核实素材存在。正式制作应从原始页面重新抓取 1920 × 1080 画面，避免将 README 中的压缩图片直接放大作为成片主体。

| 素材编号 | 重抓对象 | 必须准备的状态 | 使用镜头 | 仓库定位 |
|---|---|---|---|---|
| S01 | 第一章灯泡串联电路 | 正接亮灯、完整电路、灯泡局部、电池局部 | 01、02、03、10、11 | `网页源码/电子过山车/js/story.js` 第一章总览 |
| S02 | 第一章“为什么”讲解卡 | 展开讲解，保留对应电路图 | 02 | 第一章总览中的 `why` 内容 |
| S03 | 第一章“先猜再看” | 未答、已选正确答案、解析展开 | 03 | `docs/images/main-pn.jpg` 及第一章真实选择题 |
| S04 | 第八章集成运放 | 硬核模式、立体电路板、原理图小窗、示波器 | 04 | `docs/images/hero-main-3d.jpg` |
| S05 | 第八章镜像电流源 | 同一步骤的软核界面、硬核界面、公式展开 | 05 | `网页源码/电子过山车/js/story-opa.js` |
| S06 | LE-EA 能量链 | 首页完整能量链、电机所在区域 | 06 | `docs/images/le-ea-home.jpg` |
| S07 | H 桥实验台 | 正向电动、不同占空比和负载下的工作点 | 06、07 | `docs/images/le-ea-lab.jpg` |
| S08 | H 桥回馈制动 | 回馈制动预设、正向制动象限、能量回流、母线功率 | 07 | `网页源码/电力电子与电气传动入门/js/lab.js` |
| S09 | 三语选择页 | 中文、English、Deutsch 三张入口卡 | 08 | 根目录 `index.html` |
| S10 | 顶栏语言切换 | 同一章节的中文、英文、德文版本 | 08 | 中文教程及 `en/`、`de/` 对应镜像 |
| S11 | 本地依赖 | three.js 文件及字体目录 | 09 | `assets/vendor/`、`assets/fonts/` |
| S12 | 本地运行及部署 | 本地静态服务器页面、部署命令 | 09 | `README.md`、`compose.yaml` |
| S13 | 许可 | 代码许可、教学内容许可 | 10 | `LICENSE`、`LICENSE-CONTENT` |
| S14 | 结尾底图 | 与片头相同的亮灯电路，保留足够文字区域 | 11 | S01 对应页面重新构图 |

英文和德文截图参考 `docs/images/en/`、`docs/images/de/` 内的同名文件。

### C.5 三处重点技术演示的制作要求

#### 演示一：灯泡与电流

必须使用第一章实际存在的题目逻辑：

> 灯泡前面和后面的导线中，哪边的电流更大？

正确选项为“一样大”。

呈现时注意：

- 显示电池、二极管、灯泡组成的同一串联回路。
- 在选择答案前，不提前显示正确标记。
- 答题后使用页面的真实解析状态。
- 前后电流相等通过对应位置与等号表达。
- 光和热代表电能转换，不画成电流粒子被灯泡吞掉或者消失。

#### 演示二：电压与高度

必须在前 30 秒内出现真实 3D 电路，以及明确的高度对应关系。

制作顺序：

1. 显示第八章真实立体电路。
2. 保留电路图小窗，建立平面图与立体板之间的联系。
3. 寻找真实界面中具有明显电压差的导线或节点。
4. 从对应节点向外延伸辅助虚线。
5. 以竖向括号表现高度差。
6. 显示“电压＝高度”。

这些辅助线只解释画面已有的模型关系，不改变原始电路几何结构，不人为制造升降结果。

#### 演示三：H 桥四象限驱动与回馈制动

制作方按以下顺序抓取真实界面状态：

1. 进入 LE-EA 四象限驱动实验台。
2. 选择稳定的正向电动状态。
3. 调节占空比，记录变化后的工作点。
4. 调节负载转矩，再次记录工作点。
5. 使用页面已有的回馈制动减速预设。
6. 抓取电机仍保持正向转动、转矩反向的制动状态。
7. 抓取页面显示能量流回母线的时刻。
8. 对照电动与制动的能量方向。

**技术边界：** 本片表现电机向直流母线回馈能量。实际模型中的二极管整流电源不能直接将这部分能量送回电网，因此不得把回流箭头延伸至电网，也不得将画面解释为实际车辆的电池充电演示。

---

## D. 结尾卡三语文案与唯一 CTA

### D.1 中文版

**主标题**

亲手试试这个电路

**网址**

`dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer`

**旁白**

现在就来亲手试试这个电路吧。

**唯一点击目标**

[https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/)

---

### D.2 English

**Headline**

Try the circuit yourself

**URL**

`dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer`

**Voice-over**

Try the circuit for yourself right now.

**Single destination**

[https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/)

---

### D.3 Deutsch

**Überschrift**

Probier die Schaltung selbst aus

**URL**

`dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer`

**Sprechertext**

Probier die Schaltung jetzt selbst aus.

**Einziges Linkziel**

[https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/)

---

### D.4 结尾卡版式

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│                                                          │
│       ╭──────╮                                           │
│       │ 灯泡 │          亲手试试这个电路                  │
│       ╰──┬───╯                                           │
│          │                                               │
│    ──────┴──────                                         │
│                                                          │
│     dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer
│                                                          │
│                                                          │
│                现在就来亲手试试这个电路吧。               │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

实际画面使用真实电路截图作为背景，以上仅表示内容层级。

| 元素 | 建议参数 |
|---|---|
| 结尾卡起止 | 01:25.8–01:31.0 |
| 总停留 | 5.2 秒 |
| CTA 字号 | 中文 76–88 px，英文 68–82 px，德文 62–76 px |
| 网址字号 | 36–42 px，按实际字体宽度检查 |
| CTA 位置 | 画面视觉中心偏上 |
| 网址位置 | CTA 下方，保持单行 |
| 字幕位置 | 底部安全区，独立于网址 |
| 背景 | 片头灯泡电路，降低局部亮度和对比度 |
| 动效 | 背景缓慢推进，CTA 轻描边一次 |
| 旁白结束 | 01:29.0 |
| 无旁白阅读时间 | 最后 2.0 秒 |

三语版本仅替换 CTA 和字幕语言。

不添加 Star、Fork、关注、订阅、下载、加入社区、查看源码等第二行动号召。不在结尾卡放置多个链接或多个二维码。

---

## E. 音乐、节奏与可访问性

### E.1 音乐方向

使用制作方原创合成的轻电子器乐。整体气质保持好奇、专注、清晰，具有适度的机械节奏感。

建议使用柔和拨弦式合成音、低存在感电子鼓、温暖的持续音及少量短促提示音。

无歌词，无人声采样，无第三方歌曲。

| 时间段 | 情绪 | 音乐与声音设计 |
|---|---|---|
| 00:00–00:11 | 好奇 | 单个拨音揭开问题，随后加入柔和底音 |
| 00:11–00:24.8 | 参与 | 形成规律节拍，思考期间暂时抽掉鼓点 |
| 00:24.8–00:42.5 | 理解 | 立体电路出现时加入轻微上行音型，公式段保持清晰 |
| 00:42.5–01:01.2 | 操作与发现 | 增加稳定脉冲，回馈制动时短暂收束 |
| 01:01.2–01:17.4 | 放松 | 减少打击乐，为语言切换和离线信息留出空间 |
| 01:17.4–01:25.8 | 回到问题 | 重现开场拨音动机 |
| 01:25.8–01:31.0 | 行动 | 简洁落点，留出充足阅读时间 |

### E.2 合成旁白方向

#### 中文

- 普通话，语气自然、耐心，略带好奇。
- 面向刚开始学习电路的人。
- 平均净朗读速度约 4 字/秒。
- 问句有自然上扬，解释句保持平稳。
- “电流”“电能”“电压”应发音清晰，避免压缩成一团。
- “直流母线”作为完整术语朗读。
- “软核”和“硬核”按正常中文词组朗读，避免广告式重音。

#### English

- Clear, conversational English.
- A calm engineering tutor speaking directly to the learner.
- Target approximately 155 words per minute during active narration.
- Emphasize *current*, *energy*, *voltage* and *back* where appropriate.
- Read *3D* as “three-D”.
- Read *DC bus* as “D-C bus”.
- Keep *soft-core* and *hard-core* consistent with the English README.

#### Deutsch

- Natürliches Standarddeutsch, ruhig und verständlich.
- Direkte Ansprache mit „du“.
- Etwa 140 Wörter pro Minute während der gesprochenen Passagen.
- Fachbegriffe wie „Tastverhältnis“, „Arbeitspunkt“ und „Zwischenkreis“ deutlich artikulieren.
- Bei längeren Zusammensetzungen das Sprechtempo lokal reduzieren.
- „3D“ als „drei D“ sprechen.

### E.3 合成与剪辑节奏

三语分别合成，建议以每一屏字幕对应的旁白为最小音频生成单元。

1. 优先自然合成每句。
2. 去除合成器自动添加的过长头尾静音。
3. 按 F.2 的时间窗安排每句。
4. 优先微调 TTS 原生语速和句内停顿。
5. 不以明显失真的时间压缩强行匹配画面。
6. 三语版本不得改变核心点击、揭晓和制动演示的发生顺序。

#### 明确保留的无旁白区间

| 入点 | 出点 | 时长 | 用途 |
|---|---|---:|---|
| 00:14.4 | 00:16.0 | 1.6s | 观众在选择题前自行判断 |
| 00:54.7 | 00:56.3 | 1.6s | 观察电机由驱动转入回馈制动 |
| 01:29.0 | 01:31.0 | 2.0s | 阅读结尾 CTA 与网址 |

其余旁白句间采用 0.6 秒停顿。

### E.4 声音混合建议

以下为制作目标，需在实际合成与混音后验收。

| 项目 | 建议 |
|---|---|
| 采样率 | 48 kHz |
| 声道 | 立体声，旁白位于中央 |
| 成片综合响度 | 约 −16 LUFS |
| 真峰值 | 不高于 −1 dBTP |
| 旁白下背景音乐 | 相对旁白降低约 14–18 dB |
| 自动闪避 | 旁白出现时平滑压低背景音乐 |
| 点击与确认音 | 音量低于旁白，避免覆盖辅音 |
| 思考与制动留白 | 保留安静的音乐底层，不用突然完全静音制造惊吓 |

### E.5 可访问性

#### 字幕

- 中文、英文、德文各制作独立烧录字幕。
- 同时提供对应语言的 WebVTT 字轨和完整文字稿。
- 每屏最多两行。
- 中文每行不超过 18 字。
- 英文、德文每行不超过 46 个字符，包含空格与标点。
- 字幕与旁白逐句对应，不使用只有标点的字幕屏。
- 英文优先在短语、介词结构及从句边界换行。
- 德文优先在语义完整的位置换行，复合词不得从中拆断。
- UI 关键操作位于底部时，字幕移至预留的独立安全区域，不覆盖滑块、状态标签或工作点。
- 点击声、拨音等均为辅助性声音。操作结果同时由画面、文字或旁白表达。
- 如果最终混音新增了传递独立信息的声音，外挂字幕需补充对应声音说明。

#### 画面

- 主标题与背景保持清晰对比。
- 字幕采用白色或近白色文字，加深色半透明底或描边。
- 正文对比度以至少 4.5:1 为制作目标。
- 能量方向通过箭头、方向变化和文字共同表达。
- 正确答案通过文字、形状及选中状态共同表达。
- 不仅依赖红绿颜色区分电动与制动。
- 不采用快速闪烁、连续强光冲击或剧烈旋转。
- 全片无需闪烁效果。
- 推拉和高亮保持柔和，避免持续晃动。
- 每段真实 UI 特写只强调一处主要操作。

#### 播放入口

网页视频播放器建议启用播放、暂停、静音、音量和字幕控制。

```html
<video
  controls
  preload="metadata"
  playsinline
  poster="poster-zh.jpg">
  <source src="promo-zh.mp4" type="video/mp4">
  <track
    kind="captions"
    src="promo-zh.vtt"
    srclang="zh"
    label="中文">
</video>
```

英文、德文版本分别替换对应资源与语言属性。

不自动播放。README 使用海报图片链接引导至视频播放页。正式部署时避免默认同时显示烧录字幕和同语言外挂字幕，防止重复叠字。

### E.6 成片输出规格

| 参数 | 目标 |
|---|---|
| 视频容器 | MP4 |
| 视频编码 | H.264 High Profile |
| 像素格式 | yuv420p |
| 分辨率 | 1920 × 1080 |
| 帧率 | 30 fps，恒定帧率 |
| 总帧数 | 2730 帧 |
| 音频 | AAC，48 kHz |
| 网络播放 | 启用 faststart |
| 视频版本 | `promo-zh.mp4`、`promo-en.mp4`、`promo-de.mp4` |
| 外挂字幕 | `promo-zh.vtt`、`promo-en.vtt`、`promo-de.vtt` |
| 海报 | 三种语言各一张 |
| 文字稿 | 三种语言分别提供完整旁白正文 |

---

## F. 自检表

### F.1 时长与三语旁白统计

统计范围只包含实际朗读的旁白。排除标题、品牌标识、屏幕字、网址、制作说明和字幕编号。

中文按汉字计数，不计标点与空格。英文、德文按空白分隔的词计数，带连字符的复合词计为一个词，缩写计为一个词。

| 检查项 | 中文 | English | Deutsch |
|---|---:|---:|---:|
| 旁白总量 | 300 字 | 194 词 | 175 词 |
| 要求范围 | 约 250–300 字 | 约 190–230 词 | 约 170–210 词 |
| 字幕屏数 | 21 | 21 | 21 |
| 预计净朗读时长 | 75.0s | 75.0s | 75.0s |
| 净朗读速度 | 4.00 字/s | 2.59 词/s | 2.33 词/s |
| 净朗读速度折算 | 240 字/min | 155.2 词/min | 140.0 词/min |
| 全片平均速度，含停顿 | 3.30 字/s | 2.13 词/s | 1.92 词/s |
| 普通句间停顿 | 10.8s | 10.8s | 10.8s |
| 两处演示留白 | 3.2s | 3.2s | 3.2s |
| 结尾阅读留白 | 2.0s | 2.0s | 2.0s |
| 全片预计时长 | **91.0s** | **91.0s** | **91.0s** |

时长计算：

```text
净朗读时间                    75.0 秒
普通句间停顿     18 × 0.6 ＝ 10.8 秒
选择题思考留白                 1.6 秒
回馈制动演示留白               1.6 秒
结尾阅读留白                   2.0 秒
───────────────────────────────────
总时长                        91.0 秒
```

### F.2 逐句配音与字幕时间表

三语共用下表中的目标时间窗。时间窗为脚本阶段安排的净朗读长度，尚未通过真实 TTS 音轨验证。

| 字幕屏 | 镜头 | 入点 | 出点 | 预计朗读时长 | 中文字数 | English 词数 | Deutsch 词数 | 句后停顿 |
|---|---:|---|---|---:|---:|---:|---:|---:|
| ① | 01 | 00:00.0 | 00:02.3 | 2.3s | 8 | 6 | 5 | 0.6s |
| ② | 02 | 00:02.9 | 00:05.9 | 3.0s | 13 | 8 | 6 | 0.6s |
| ③ | 02 | 00:06.5 | 00:10.4 | 3.9s | 17 | 8 | 8 | 0.6s |
| ④ | 03 | 00:11.0 | 00:14.4 | 3.4s | 14 | 8 | 9 | 1.6s |
| ⑤ | 03 | 00:16.0 | 00:20.0 | 4.0s | 17 | 10 | 10 | 0.6s |
| ⑥ | 03 | 00:20.6 | 00:24.2 | 3.6s | 11 | 9 | 10 | 0.6s |
| ⑦ | 04 | 00:24.8 | 00:28.6 | 3.8s | 15 | 10 | 10 | 0.6s |
| ⑧ | 04 | 00:29.2 | 00:33.5 | 4.3s | 16 | 12 | 9 | 0.6s |
| ⑨ | 05 | 00:34.1 | 00:37.3 | 3.2s | 12 | 8 | 8 | 0.6s |
| ⑩ | 05 | 00:37.9 | 00:41.9 | 4.0s | 17 | 10 | 10 | 0.6s |
| ⑪ | 06 | 00:42.5 | 00:46.2 | 3.7s | 16 | 9 | 8 | 0.6s |
| ⑫ | 06 | 00:46.8 | 00:51.1 | 4.3s | 17 | 12 | 10 | 0.6s |
| ⑬ | 07 | 00:51.7 | 00:54.7 | 3.0s | 13 | 8 | 7 | 1.6s |
| ⑭ | 07 | 00:56.3 | 01:00.6 | 4.3s | 17 | 12 | 10 | 0.6s |
| ⑮ | 08 | 01:01.2 | 01:04.5 | 3.3s | 13 | 9 | 8 | 0.6s |
| ⑯ | 08 | 01:05.1 | 01:08.4 | 3.3s | 14 | 9 | 7 | 0.6s |
| ⑰ | 09 | 01:09.0 | 01:12.3 | 3.3s | 13 | 9 | 7 | 0.6s |
| ⑱ | 09 | 01:12.9 | 01:16.8 | 3.9s | 15 | 10 | 10 | 0.6s |
| ⑲ | 10 | 01:17.4 | 01:20.9 | 3.5s | 14 | 10 | 7 | 0.6s |
| ⑳ | 10 | 01:21.5 | 01:25.4 | 3.9s | 15 | 10 | 10 | 0.6s |
| ㉑ | 11 | 01:26.0 | 01:29.0 | 3.0s | 13 | 7 | 6 | 2.0s |
| **合计** | **11 镜** | **00:00.0** | **01:31.0** | **75.0s** | **300** | **194** | **175** | **16.0s** |

字幕 ② 在第二镜画面切入前 0.1 秒开始，形成自然的声音先行。结尾 CTA 在最后一句旁白前 0.2 秒完整出现。

### F.3 分镜时长核算

| 镜头 | 内容 | 时长 | 累计 |
|---|---|---:|---:|
| 01 | 灯泡钩子 | 3.0s | 3.0s |
| 02 | 新手痛点与入门定位 | 8.0s | 11.0s |
| 03 | 先猜再看与答案揭晓 | 13.8s | 24.8s |
| 04 | 3D 电路与电压高度 | 9.3s | 34.1s |
| 05 | 软核与硬核 | 8.4s | 42.5s |
| 06 | H 桥实验台操作 | 9.2s | 51.7s |
| 07 | 回馈制动 | 9.5s | 61.2s |
| 08 | 三语切换 | 7.8s | 69.0s |
| 09 | 离线与自托管 | 8.4s | 77.4s |
| 10 | 许可与灯泡回扣 | 8.4s | 85.8s |
| 11 | 唯一 CTA | 5.2s | **91.0s** |

### F.4 首三秒及前 30 秒检查

| 验收事项 | 实际安排 | 结果 |
|---|---|---|
| 首帧视觉钩子 | 正在发光的灯泡及前后导线 | 通过 |
| 首三秒提出悬念 | 灯泡会吃掉电流吗？ | 通过 |
| 开头品牌露出 | 00:00.0 左上角完整项目名 | 通过 |
| 避免冗长片头 | 首帧直接进入真实电路 | 通过 |
| 入门定位 | 00:03.0–00:11.0 电气工程入门 | 通过 |
| 新手痛点 | 电路符号难以理解 | 通过 |
| 教学承诺 | 先问为什么需要这个元件 | 通过 |
| 真实交互演示 | 00:11.0 进入真实选择题 | 通过 |
| 真实操作与反馈 | 00:16.0 点击，揭晓串联电流关系 | 通过 |
| 真实硬核技术画面 | 00:24.8 出现第八章硬核模式 3D 运放电路 | 通过 |
| 电压高度关系 | 00:29.2 画面明确标出电压＝高度 | 通过 |
| 前 30 秒没有停留在抽象宣传 | 已完成问题、选择、反馈、技术演示 | 通过 |

### F.5 屏幕文字限制检查

主标题与小字分层独立核查。中文按标题可见字符检查，英文和德文按实际词数检查。装饰分隔符不计为词。英文项目品牌名为 7 词。

固定网址、许可证标识和真实产品 UI 保留其准确原文，作为独立信息元素处理。

| 镜头 | 中文主标题检查对象 | English 主标题检查对象 | Deutsch 主标题检查对象 | 结果 |
|---|---|---|---|---|
| 01 | 电流被吃掉了？ | Where did the current go? | Wo bleibt der Strom? | 通过 |
| 02 | 电气工程入门 | Electrical engineering for beginners | Elektrotechnik für Einsteiger | 通过 |
| 03 | 电能变成光和热 | Electrical energy becomes light and heat | Elektrische Energie wird zu Licht und Wärme | 通过 |
| 04 | 游戏模电 · 19 章 | Game Analog Electronics · 19 chapters | Analog-Elektronik zum Spielen · 19 Kapitel | 通过 |
| 05 | 硬核 · 再看推导 | Hard-core · Follow the derivation | Hard-Core · Schritt für Schritt hergeleitet | 通过 |
| 06 | H 桥四象限实验台 | H-bridge four-quadrant drive bench | Vierquadranten-Prüfstand mit H-Brücke | 通过 |
| 07 | 回馈制动 · 能量回流 | Regenerative braking · Energy flows back | Generatorisches Bremsen · Energie fließt zurück | 通过 |
| 08 | 保留当前章节 | Stay in the same chapter | Im selben Kapitel bleiben | 通过 |
| 09 | 可离线 · 可自托管 | Works offline · Self-hostable | Offline nutzbar · Selbst hostbar | 通过 |
| 10 | 电池反过来呢？ | What if we reverse the battery? | Was passiert beim Umpolen? | 通过 |
| 11 | 亲手试试这个电路 | Try the circuit yourself | Probier die Schaltung selbst aus | 通过 |

| 项目 | 限制 | 核查结果 |
|---|---|---|
| 中文主标题 | ≤14 字 | 通过 |
| 英文主标题 | ≤7 词 | 通过 |
| 德文主标题 | ≤7 词 | 通过 |
| 同屏主标题 | 1 个 | 通过 |
| 同屏辅助小字 | 至多 1 行 | 通过 |
| 品牌 | 开头完整出现 | 通过 |
| CTA | 最后一镜仅 1 个 | 通过 |

### F.6 字幕逐屏行长检查

以下按 C.2 已指定的强制换行位置统计，包含行内空格与标点，不包含字幕编号和换行符。表中数字为每屏最长一行的字符数。

| 字幕屏 | 中文最长行 | English 最长行 | Deutsch 最长行 | 最大行数 | 结果 |
|---|---:|---:|---:|---:|---|
| ① | 9 | 27 | 39 | 1 | 通过 |
| ② | 15 | 28 | 40 | 2 | 通过 |
| ③ | 12 | 24 | 36 | 2 | 通过 |
| ④ | 12 | 29 | 29 | 2 | 通过 |
| ⑤ | 12 | 32 | 35 | 2 | 通过 |
| ⑥ | 12 | 32 | 37 | 2 | 通过 |
| ⑦ | 10 | 27 | 28 | 2 | 通过 |
| ⑧ | 10 | 38 | 30 | 2 | 通过 |
| ⑨ | 13 | 36 | 37 | 2 | 通过 |
| ⑩ | 11 | 27 | 40 | 2 | 通过 |
| ⑪ | 11 | 27 | 33 | 2 | 通过 |
| ⑫ | 11 | 32 | 44 | 2 | 通过 |
| ⑬ | 15 | 24 | 25 | 2 | 通过 |
| ⑭ | 10 | 36 | 36 | 2 | 通过 |
| ⑮ | 9 | 31 | 39 | 2 | 通过 |
| ⑯ | 16 | 31 | 41 | 2 | 通过 |
| ⑰ | 14 | 25 | 26 | 2 | 通过 |
| ⑱ | 10 | 31 | 30 | 2 | 通过 |
| ⑲ | 8 | 34 | 33 | 2 | 通过 |
| ⑳ | 11 | 26 | 29 | 2 | 通过 |
| ㉑ | 14 | 39 | 39 | 1 | 通过 |
| **最大值** | **16** | **39** | **44** | **2** | **通过** |
| **允许上限** | **18** | **46** | **46** | **2** | — |

| 其他字幕检查 | 结果 |
|---|---|
| 中文字幕屏数 | 21 屏 |
| English 字幕屏数 | 21 屏 |
| Deutsch 字幕屏数 | 21 屏 |
| 三语字幕总数 | 63 屏 |
| 空字幕 | 0 |
| 仅标点字幕 | 0 |
| 超过两行的字幕 | 0 |
| 字幕与旁白逐句对应 | 通过 |
| 实际字体宽度与安全区 | 待成片渲染验收 |
| 真实 TTS 音轨同步 | 待实际合成验收 |

### F.7 项目事实核对清单

| 宣传内容 | 仓库核实依据 | 使用方式 | 结果 |
|---|---|---|---|
| 项目名 Danny teach you to be an engineer | 三语 README | 片头品牌 | 已核实 |
| 电气工程入门 | 三语 README 的项目定位 | 镜头 02 | 已核实 |
| 先问为什么 | `README.md` 功能亮点、第一章 `story.js` | 镜头 02 | 已核实 |
| 灯泡前后电流问题 | `网页源码/电子过山车/js/story.js` 第一章总览 `g` 字段 | 镜头 01、03 | 已核实 |
| 串联电路中电流相等 | 第一章选择题正确答案与解析 | 镜头 03 | 已核实 |
| 灯泡将电能转化为光和热 | 第一章选择题解析 | 镜头 03 | 已核实 |
| 电池反接与二极管 | 第一章总览后续步骤 | 镜头 10 | 已核实 |
| Game Analog Electronics | `README.en.md` | 英文镜头 04 | 已核实 |
| Analog-Elektronik zum Spielen | `README.de.md` | 德文镜头 04 | 已核实 |
| 游戏模电 19 章 | 三语 README | 镜头 04 | 已核实 |
| 3D 电压＝高度 | 三语 README、`docs/README.md` | 镜头 04 | 已核实 |
| 第八章集成运放 | `docs/images/hero-main-3d.jpg`、`story-opa.js` | 镜头 04、05 | 已核实 |
| 软核水阀比喻 | 第八章镜像电流源软核 `bodyS` | 镜头 05 | 已核实 |
| 硬核公式和推导 | 第八章镜像电流源 `hard` | 镜头 05 | 已核实 |
| 先猜再看，选择后继续 | 三语 README 功能亮点 | 镜头 03 | 已核实 |
| LE-EA 11 章 | 三语 README | 镜头 06 | 已核实 |
| H 桥四象限驱动 | `docs/images/le-ea-lab.jpg`、LE-EA `lab.js` | 镜头 06、07 | 已核实 |
| 占空比与负载转矩可调 | LE-EA `lab.js` 的 `d`、`ML` 参数 | 镜头 06 | 已核实 |
| 回馈制动减速预设 | LE-EA `lab.js` 的 `regen` | 镜头 07 | 已核实 |
| 电机发电、能量回到直流母线 | LE-EA `lab.js` 的正向制动说明及回流状态 | 镜头 07 | 已核实 |
| 中文、英文、德文三种语言 | 三语 README、`docs/README.md` | 镜头 08 | 已核实 |
| 切换语言保留章节 | `_review/promo-research-notes.md` 项目事实 | 镜头 08 | 已核实底稿 |
| 20 篇讲义 | 三语 README | 事实储备，本片未展开 | 已核实 |
| 11 篇答案 | 三语 README | 事实储备，本片未展开 | 已核实 |
| 无外部 CDN | 三语 README、本地资源目录说明 | 镜头 09 | 已核实文档 |
| 可离线运行 | 三语 README 本地运行说明 | 镜头 09 | 已核实文档 |
| 可自托管 | 三语 README Docker 部署说明 | 镜头 09 | 已核实文档 |
| 代码 MIT | `LICENSE`、三语 README 许可章节 | 镜头 10 | 已核实 |
| 教学内容 CC BY-NC-SA 4.0 | `LICENSE-CONTENT`、三语 README 许可章节 | 镜头 10 | 已核实 |
| 主站及三语入口 | 三语 README、事实底稿 | 镜头 11 | 已核实文档 |

### F.8 禁止项与制作可行性检查

| 检查项目 | 结果 |
|---|---|
| 成片 80–95 秒 | 通过，91 秒 |
| 成片不低于 60 秒 | 通过 |
| 8–11 个镜头 | 通过，11 镜 |
| 三语共用时间线 | 通过 |
| 每 3–6 秒有明显画面变化 | 已安排 |
| 无超过 4 秒的纯静态画面 | 已安排持续微动及操作反馈 |
| 至少两处 1–2 秒的无旁白停顿 | 通过，两处 1.6 秒，另有结尾 2 秒 |
| 前三秒出现品牌和视觉疑问 | 通过 |
| 前 30 秒出现真实硬核演示 | 通过 |
| 先猜再看 | 通过 |
| 软核与硬核切换 | 通过 |
| 3D 电压高度关系 | 通过 |
| H 桥四象限实验台 | 通过 |
| 占空比、负载及能量回流 | 通过 |
| 中 / EN / DE 明确出现 | 通过 |
| 无外部 CDN、离线、自托管 | 通过 |
| 代码与教学内容许可明确区分 | 通过 |
| 结尾 CTA 停留至少 4 秒 | 通过，5.2 秒 |
| 结尾唯一 CTA | 通过 |
| 未编造用户数、成绩、奖项、就业或评价 | 通过 |
| 未宣称替代教材、大学或完整工程教育 | 通过 |
| 未使用最高级及夸张营销承诺 | 通过 |
| 未使用真人拍摄或第三方镜头 | 通过 |
| 未要求不可实现的实拍与特效 | 通过 |
| 使用合成语音 | 已按合成语音分句 |
| 未照抄调研原文 | 通过 |
| 仓库文件、配置、记忆、技能及模型分工 | 全程只读，未修改 |
| 联网提交、上传、发布 | 未执行 |

### F.9 验收结论

**脚本阶段满足 91 秒、11 镜、三语各 21 屏字幕的制作结构。** 三语旁白分别为中文 300 字、英文 194 词、德文 175 词。项目功能、技术演示、许可证与素材来源已按仓库事实核对。

制作阶段仍需完成以下实测验收：

- 三语实际 TTS 发音、句长、重音及同步情况。
- 1920 × 1080 真实 UI 重抓后的字号、清晰度与字幕安全区。
- H 桥实验台实际回馈制动状态和能量流向截图。
- 本地离线运行演示、语言切换录制及最终链接可用性。
- 最终成片的响度、字幕同步、帧数、编码及网页播放表现。

**信心指数：96%（主观估计，针对脚本文本、结构、字数和仓库事实核对，不包含尚未生成的音视频成品）。**

成本: in_tok 未提供 / out_tok 未提供 / turns 1