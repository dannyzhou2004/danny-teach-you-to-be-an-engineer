<div align="center">

**中文** · [English](README.en.md) · [Deutsch](README.de.md)

# Danny teach you to be an engineer

**把电路立起来看。** 电气工程师入门 · 可视化交互教程

四套交互式教程 + 一间旧实验室：从欧姆定律和一颗 PN 结出发，走到放大电路、数字系统、电力电子和电机驱动 —— 每一步都能亲手拖一拖、点一点。

[![Deploy static site to GitHub Pages](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml/badge.svg)](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-1f5fe0?style=flat-square)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/)
[![code license: Danny Source-Available 1.0](https://img.shields.io/badge/code%20license-Danny%20Source--Available%201.0-1f5fe0?style=flat-square)](LICENSE)
[![content license: Danny Educational Content 1.0](https://img.shields.io/badge/content%20license-Danny%20Educational%201.0-b3263f?style=flat-square)](LICENSE-CONTENT)
![no external CDN](https://img.shields.io/badge/CDN-none%20at%20runtime-2f855a?style=flat-square)

**[🌐 在线体验](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=zh)** · [🎬 宣传片](#宣传片) · [📖 讲义目录](模电讲义/README.md) · [💡 功能亮点](#功能亮点) · [🚀 本地运行](#快速开始) · [🐳 私有部署](#私有服务器--docker) · [📜 许可](#许可与版权)

</div>

![《游戏模电》第 8 章 · 集成运放 · 3D 分步讲解](docs/images/hero-main-3d.jpg)

## 宣传片

[![观看《一辆打不着的车》宣传片（中文，含字幕）](docs/promo/poster-zh.jpg)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film)

约 78 秒，从一个冬天早上开始：**电瓶还有 12 V，车却打不着。** 万用表读数没有错，是内阻在带载时吃掉了电压；顺着电瓶、起动机、车门灯和继电器，走进四门能动手的课。13 个镜头，从《电路入门》第 3 章一路看到 H 桥实验台、搭门闯关、二极管内部，再回到电瓶图留一题。

[▶ 在线观看（中文 · 含字幕）](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film) · [English film](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/#film) · [Deutscher Film](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/#film) · [文字稿](docs/promo/transcript-zh.md) · [宣传片说明](docs/promo/README.md)

## 这是什么

**Danny teach you to be an engineer** 是一个纯静态的电气工程入门交互教程库。六套主教程 + 一间旧实验室全部跑在浏览器里：**软核**用比喻讲直觉，**硬核**给推导和例题，3D 场景与图表由代码实时计算。所有脚本与字体都在仓库里，不请求外部 CDN，断网也能运行。

## 在线体验

| 站点 | 学什么 | 内容 | 入口 |
|:--|:--|:--|:--:|
| **全城来电（首页）** | 六门课的地图 + 小游戏 | 一座停电的城市：一个街区是一门课，一栋楼是一章，点街区就能看到全部章节。66 处坏了的地方等你动手修好，工坊里有 15 个常见电路可以随便改 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=zh) |
| **游戏模电** | 模拟电子 | 19 章 3D 分步讲解：器件内部 → 放大 → 反馈 → 运放 → 电源 → MOS 共源 → 运放实际使用 → 调试与测量 → 信号调理链与 ADC。每章配交互图，顶栏「实验室」里是共射实验台 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/index.html) |
| **电力电子与电气传动入门（LE-EA）** | 电力电子 + 电气传动 | 11 章（0–10）+ H 桥直流电机四象限驱动实验台 + 补充模块（PFC、变频器整机、驱动保护、编码器、V/f 与 FOC、铭牌工作制等） | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%8A%9B%E7%94%B5%E5%AD%90%E4%B8%8E%E7%94%B5%E6%B0%94%E4%BC%A0%E5%8A%A8%E5%85%A5%E9%97%A8/index.html) |
| **电路入门** | 电路分析 | 14 章分步讲解：参考方向与欧姆定律 → KCL / KVL → 等效与定理 → 暂态 → 相量与交流功率 → 谐振 → 三相 → 互感与变压器 → 非正弦 → 拉普拉斯，外加电路实验台 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E8%B7%AF%E5%85%A5%E9%97%A8/index.html) |
| **数电入门** | 数字电子技术 | 14 章分步讲解：数制与编码 → 逻辑门 → 化简 → CMOS / TTL → 组合逻辑 → 触发器 → 计数器 → 状态机 → 555 → 存储器 → HDL / FPGA → ADC / DAC → 时序设计 → 从门到 CPU，外加数字实验台 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%95%B0%E7%94%B5%E5%85%A5%E9%97%A8/index.html) |
| **控制入门** | 自动控制 + 计算机控制 | 20 章分步讲解：反馈 → 建模 → 拉普拉斯变换 → 传递函数 → 时域响应与稳定性 → 根轨迹 → 频率响应与裕度 → PID → 串级 → 采样 → Z 变换 → 数字 PID → 大滞后 → 平衡车，外加控制实验台 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%8E%A7%E5%88%B6%E5%85%A5%E9%97%A8/index.html) |
| **变换小课** | 复变函数 + 三种变换 | 8 章，给控制入门补“为什么”：会转的数 → 平面搬到平面 → 数圈（奈奎斯特）→ 留数 → 傅里叶 → 拉普拉斯 → Z 变换 → 三种变换一张图。不需要先学过复变函数 | [进入](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E5%8F%98%E6%8D%A2%E5%B0%8F%E8%AF%BE/index.html) |
| **模电图解实验室（旧版）** | 模拟电子 · 交互图 | 参考童诗白《模拟电子技术基础》的图解复习站：共射放大电路实验台、示波器、负载线与 Q 点，以及 10 章交互图。新版已并入《游戏模电》的「实验室」 | [打开旧版](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/lab/index.html) |

> 语言选择页：<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/> ；中文入口：<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/> · 英文：<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/> · 德文：<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/> ；本地预览见[快速开始](#快速开始)。

## 功能亮点

- **讲完就告诉你用处**：每张卡片先给题目和讲解，最后回答「为什么要它 / 有什么用 / 工程里」，把原理放回日常与工业现场。
- **软核 / 硬核随时切换**：软核用比喻、不写长推导；硬核给公式、推导与例题，还能对照国内外教材写法。
- **先猜再看**：关键处先猜一猜（选项就是常见误解），选完答案，动画自动继续。
- **19 章 3D 分步讲解**：《游戏模电》把电路板按「电压 = 高度」立起来，配示波器、电路图小窗与可拖拽沙盒。
- **11 章 LE-EA + H 桥实验台**：从电网到车轮的能量链，拖动占空比与负载，观察四象限驱动与回馈制动。
- **14 章电路 + 14 章数电**：电路图和逻辑图都会真的求解，改一个元件值或拨一个输入，结果马上跟着变。
- **每章分级习题**：基础、提高、综合三级，多数能换一组数字再做；解答一步一步展开，图也跟着变。《游戏模电》的题在单独的[习题册](网页源码/电子过山车/drill/index.html)里。
- **一份代码，三种语言**：课程页面只有一份，中文、英文、德文都是语言包，切换语言时停在原来的章节和步骤。
- **配套讲义与答案**：模电讲义 20 篇 + 分章答案 11 篇（Markdown，[讲义目录](模电讲义/README.md)、[答案目录](模电答案/README.md)）。
- **可离线、可自托管**：three.js 0.160.0 与 Libre Franklin / Archivo 字体全部在 `assets/`；一条 `docker compose up` 即可在私有服务器上运行。

## 更多截图

| <img src="docs/images/main-pn.jpg" width="420" alt="PN 结：二极管为什么单向导电"> | <img src="docs/images/le-ea-lab.jpg" width="420" alt="LE-EA 实验台：H 桥直流电机四象限驱动"> |
|:---:|:---:|
| **PN 结 · 二极管为什么单向导电**<br>3D 电路板 + 先猜再看 + 分步卡片 | **LE-EA 实验台 · H 桥四象限驱动**<br>拖动占空比与负载，看能量怎么往回走 |
| <img src="docs/images/le-ea-home.jpg" width="420" alt="LE-EA 首页：从电网到车轮的能量链"> | <img src="docs/images/lab.jpg" width="420" alt="旧版实验室：共射放大电路实验台"> |
| **LE-EA 首页 · 能量链**<br>从电网到车轮，每一步损耗都能看见 | **旧版实验室 · 共射放大实验台**<br>拖偏置电阻，看 Q 点、负载线与波形怎么变 |

## 快速开始

### 直接在线看

打开 **<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/>** 。

### 本地运行

只需要 Python 3（用来起一个静态文件服务器）：

```bash
git clone https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer.git
cd danny-teach-you-to-be-an-engineer
python -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

> 也可以直接下载 ZIP：仓库首页 **Code → Download ZIP**。请不要直接双击 HTML（`file://` 下浏览器会拦截部分脚本），用本地服务器访问即可。

### 私有服务器 / Docker

```bash
docker compose up -d --build
# 打开 http://<服务器地址>:8080/ ；改端口：PORT=9000 docker compose up -d --build
```

更多（GitHub Pages 发布、nginx 配置、已知事项）见 [PUBLISHING.md](PUBLISHING.md)。

## 目录结构

```text
.
├── index.html                      # GitHub Pages 总入口（三语选择页，进入“全城来电”）
├── 网页源码/
│   ├── 知识地图/                    # 首页“全城来电”：城市地图、关卡、电路工坊
│   ├── 电子过山车/                  # 《游戏模电》19 章（3D 分步讲解）
│   │   ├── drill/                  # 《游戏模电》习题册
│   │   └── lab/                    # 内嵌的模电图解实验室
│   ├── 电路入门/                    # 14 章 + 电路实验台
│   ├── 数电入门/                    # 14 章 + 数字实验台
│   ├── 控制入门/                    # 20 章 + 控制实验台
│   ├── 变换小课/                    # 8 章：复变函数和三种变换
│   ├── 电力电子与电气传动入门/       # LE-EA：11 章 + H 桥实验台 + 补充模块
│   └── 模电图解实验室/               # 旧地址，自动跳到上面的 lab/
├── 模电讲义/                        # 20 篇讲义（Markdown）+ 目录 README
├── 模电答案/                        # 11 篇答案（Markdown）+ 目录 README
├── course-catalog.json             # 首页新课程卡片的登记表
├── assets/
│   ├── kit/                        # 课程公共框架：版式、电路求解、画图、习题、语言包
│   ├── vendor/three.min.js         # 自托管 three.js 0.160.0（MIT）
│   └── fonts/                      # Libre Franklin / Archivo（OFL）+ fonts.css
├── docs/images/                    # README / 首页截图（中/英/德）& 三语社交预览
├── docs/promo/                     # 三语宣传片（mp4）、海报、WebVTT 字幕轨、文字稿与脚本
├── docs/i18n/                      # 中-英-德术语表与语言包说明
├── zh/ · en/ · de/                  # 三语首页；en/·de/ 下还有讲义与答案的译文（课程旧地址会自动跳转）
├── deploy/nginx.conf               # 私有服务器 nginx 配置
├── Dockerfile · compose.yaml       # 私有服务器一键启动
├── .github/workflows/pages.yml     # push main 自动发布 GitHub Pages
├── LICENSE · LICENSE-CONTENT · THIRD-PARTY-NOTICES.md
└── README.md · README.en.md · README.de.md · PUBLISHING.md
```

各目录的索引页：[网页源码/README.md](网页源码/README.md) · [模电讲义/README.md](模电讲义/README.md) · [模电答案/README.md](模电答案/README.md) · [assets/README.md](assets/README.md) · [docs/README.md](docs/README.md)

## 参考资料与原创声明

本仓库的讲义、图解与交互页面是作者独立编写的原创教学内容。编写时**参考**了以下公开教材与课程的章节体系、知识框架和术语写法，**仅供参考阅读，不是照抄**：讲解文字、例题的选取与组织、图示与交互模型均由作者自行设计；仓库中的图形全部由代码绘制，没有收录教材的图片、扫描件或成段原文。各章末尾的“教材对照”只是方便对照阅读的索引，教材本身的版权归各作者与出版者所有。

- **模拟电子**：童诗白、华成英《模拟电子技术基础》（第 5 版）。
- **电力电子与电气传动**：王兆安、刘进军《电力电子技术》；李发海、王岩《电机与拖动基础》；陈伯时《电力拖动自动控制系统》；汤蕴璆《电机学》；邱关源《电路》；Mohan、Undeland、Robbins《Power Electronics: Converters, Applications, and Design》；Mohan《Electric Machines and Drives: A First Course》；Hughes《Electric Motors and Drives》；Chapman《Electric Machinery Fundamentals》；Krishnan《Permanent Magnet Synchronous and Brushless DC Motor Drives》；Schröder《Elektrische Antriebe – Grundlagen》《Leistungselektronische Schaltungen》《Leistungselektronische Bauelemente》《Elektrische Antriebe – Regelung von Antriebssystemen》；Probst《Leistungselektronik für Bachelors》；Specovius《Grundkurs Leistungselektronik》；Fischer《Elektrische Maschinen》；Riefenstahl《Elektrische Antriebssysteme》；Lutz、Wendt《Taschenbuch der Regelungstechnik》。

## 许可与版权

Copyright (c) 2026 dannyzhou2004。版权归仓库所有者所有。

自 **2026-12-20** 起，本项目采用两份自有的源码可见许可（不是开源许可）：

- **代码**（`网页源码/` 下的 HTML、CSS、JavaScript，根目录 `index.html` 与三语 landing，构建、部署配置与原创脚本）：[Danny Source-Available License 1.0](LICENSE)。
- **教学内容、文档与宣传片**（`模电讲义/`、`模电答案/`，站内讲解文字、图示、题目，`docs/promo/`，以及 README、PUBLISHING 等原创文档）：[Danny Educational Content License 1.0](LICENSE-CONTENT)。

两份许可的共同边界：**个人非商业学习、非商业课堂教学与学术使用；未修改的完整副本可免费原样转发（须署名、附项目与许可链接）；修改版只能提交回本仓库；商业使用与对外发布修改版须取得作者书面许可。** 欢迎开 Issue、提 PR；合并与发布由作者负责。详见 [LICENSE-FAQ.md](LICENSE-FAQ.md)。

- **第三方组件**（three.js、Libre Franklin / Archivo 字体）：仍按原许可（MIT / SIL OFL 1.1），见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
- **旧版本**：此前发布的版本曾使用 MIT 与 CC BY-NC-SA 4.0；已作出的旧授权不撤回，原文存档在 [`licenses/legacy/`](licenses/legacy/)，变更记录见 [LICENSE-HISTORY.md](LICENSE-HISTORY.md)。
- 本仓库公开托管在 GitHub；公开仓库的站内查看与 fork 受 GitHub 服务条款约束。

本教程由作者 Danny 原创编写与审校；编写过程中使用 AI 工具作为辅助。

## 致谢与第三方

- [three.js](https://github.com/mrdoob/three.js) 0.160.0（MIT）— 3D 场景渲染
- [Libre Franklin](https://fonts.google.com/specimen/Libre+Franklin)、[Archivo](https://fonts.google.com/specimen/Archivo)（SIL OFL 1.1）— 界面字体
- 许可原文与完整声明见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)，第三方资源的本地许可文本在 `assets/vendor/`、`assets/fonts/`。

---

<sub>如果这个项目对你有帮助，欢迎点个 Star ⭐；发现内容或交互问题，欢迎开 Issue。</sub>
