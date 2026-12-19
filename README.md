# Danny teach you to be an engineer

电气工程师入门可视化教程。本仓库包含讲义、答案，以及两个教程网站的完整源码；所有脚本、字体都已随仓库托管，不请求外部 CDN，可离线运行，也可以部署到自己的私有服务器。

> 在线入口是 [index.html](index.html)（GitHub Pages 自动发布仓库根目录）；发布步骤与私有服务器部署见 [PUBLISHING.md](PUBLISHING.md)。

## 网站入口

| 网站 | 入口 | 内容 |
|---|---|---|
| **游戏模电** | [网页源码/电子过山车/index.html](网页源码/电子过山车/index.html) | 由电子过山车和模电图解实验室合并而成。19 章 3D 分步讲解（器件内部 → 放大 → 反馈 → 运放 → 电源 → MOS 共源 → 运放实际使用 → 调试与测量 → 信号调理链与 ADC）。顶栏"实验室"里是共射实验台和每章的交互图；每章卡片上的"拖一拖这一章的交互图"可以直接跳到对应的图。 |
| 电力电子与电气传动入门（LE-EA） | [网页源码/电力电子与电气传动入门/index.html](网页源码/电力电子与电气传动入门/index.html) | 11 章 + 实验台 + 补充模块（PFC、变频器整机、驱动保护、编码器、V/f 与 FOC、铭牌工作制等） |
| 模电图解实验室（旧版入口） | [网页源码/模电图解实验室/index.html](网页源码/模电图解实验室/index.html) | 原模电图解实验室网页保留；页面顶部提示"已并入游戏模电"，并附跳转到新版对应章节的按钮 |

讲义：`模电讲义/` 共 20 篇，包括 17 篇原讲义和 3 篇补充（4.2 运放的实际使用、11 调试与测量、12 信号调理链与 ADC）。讲义里的链接都指向本站《游戏模电》。答案在 `模电答案/`。

## 这一轮做了什么（2026-12-18 至 19）
- **每个概念先讲"为什么"**：每个新概念的开头先写三句，分别是"为什么要它 / 有什么用 / 工程里"。"工程里"给两个例子，一个日常、一个工业。这三句放在最显眼的位置。
- **软核更软**：软核里没有公式和推导，每段不超过 3 句；保留关键数字，写法是"比喻名 + 符号"；计算题默认收起。
- **误解**：经典误解都改成"先猜再看"，讲义里的"易错点"也改成驳斥式写法。
- **讲义**：新增"半完成例题"和"上节回顾"。
- **知识点补充**：整理了可选知识点清单（内部过程文档，不随仓库公开）。
- **播放倍速**：可选 0.1× 到 2×，也可以暂停。

## 还可以继续打磨的
- 模电图解实验室的"量程与分辨率""探头补偿方波"两张交互图。
- 新增工业例子的逐条查证。
- 真人初学者试读：流程与记录表已整理（内部过程文档，不随仓库公开）。
- 可选知识点：如隔离型 DC/DC、磁性元件、LC 振荡（内部清单，不随仓库公开）。

## 目录
- `模电讲义/`、`模电答案/`
- `网页源码/电子过山车/`：游戏模电的源码，实验室部分在其中的 `lab/`。文件夹名没改，以免路径和已有引用失效。
- `网页源码/电力电子与电气传动入门/`：LE-EA 的源码；`softfix/` 是软核文字补丁。
- `网页源码/模电图解实验室/`：旧版实验室入口。
- `assets/`：本地托管的 three.js `0.160.0`（`assets/vendor/`）与 Libre Franklin / Archivo 字体（`assets/fonts/`，附 OFL 许可文本）。
- `deploy/`、`Dockerfile`、`compose.yaml`：私有服务器 / 本机 Docker 部署配置。
- `PUBLISHING.md`：GitHub Pages 与私有服务器的发布说明。

## 本地运行

页面用相对路径加载 `js/` 与 `../../assets/`（three.js、字体都在仓库里），不访问外部 CDN。在仓库根目录运行：

```powershell
python -m http.server 8000
```

打开 http://localhost:8000/ ；也可以 `docker compose up -d --build` 后打开 http://localhost:8080/ 。私有服务器部署见 [PUBLISHING.md](PUBLISHING.md)。

## 参考资料与原创声明

本仓库的讲义、图解与交互页面是作者独立编写的原创教学内容。编写时**参考**了以下公开教材与课程的章节体系、知识框架和术语写法，**仅供参考阅读，不是照抄**：讲解文字、例题的选取与组织、图示与交互模型均由作者自行设计；仓库中的图形全部由代码绘制，没有收录教材的图片、扫描件或成段原文。各章末尾的"教材对照"只是方便对照阅读的索引，教材本身的版权归各作者与出版者所有。

- **模拟电子**：童诗白、华成英《模拟电子技术基础》（第 5 版）。
- **电力电子与电气传动**：王兆安、刘进军《电力电子技术》；李发海、王岩《电机与拖动基础》；陈伯时《电力拖动自动控制系统》；汤蕴璆《电机学》；邱关源《电路》；Mohan、Undeland、Robbins《Power Electronics: Converters, Applications, and Design》；Mohan《Electric Machines and Drives: A First Course》；Hughes《Electric Motors and Drives》；Chapman《Electric Machinery Fundamentals》；Krishnan《Permanent Magnet Synchronous and Brushless DC Motor Drives》；Schröder《Elektrische Antriebe – Grundlagen》《Leistungselektronische Schaltungen》《Leistungselektronische Bauelemente》《Elektrische Antriebe – Regelung von Antriebssystemen》；Probst《Leistungselektronik für Bachelors》；Specovius《Grundkurs Leistungselektronik》；Fischer《Elektrische Maschinen》；Riefenstahl《Elektrische Antriebssysteme》；Lutz、Wendt《Taschenbuch der Regelungstechnik》。

## 许可与版权

Copyright (c) 2026 dannyzhou2004。版权归仓库所有者所有。

- **代码**（`网页源码/` 下的 HTML、CSS、JavaScript，根目录 `index.html`，`assets/`，以及部署配置）：[MIT](LICENSE)。
- **教学内容**（`模电讲义/`、`模电答案/`，站内讲解文字、图示，以及 README、PUBLISHING 等文档）：[CC BY-NC-SA 4.0](LICENSE-CONTENT)。
- **第三方组件**（three.js、Libre Franklin / Archivo 字体）：许可见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。

本教程由作者 Danny 原创编写与审校；编写过程中使用 AI 工具作为辅助。
