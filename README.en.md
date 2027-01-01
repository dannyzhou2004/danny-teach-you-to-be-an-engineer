<div align="center">

[中文](README.md) · **English** · [Deutsch](README.de.md)

# Danny teach you to be an engineer

**See the circuit standing up.** An interactive, visual introduction to electrical engineering

Four interactive tutorials and an old lab: start at Ohm’s law and a single PN junction and follow the current all the way to amplifiers, digital systems, power electronics and motor drives — drag things, poke things, try every step for yourself.

[![Deploy static site to GitHub Pages](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml/badge.svg)](https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer/actions/workflows/pages.yml)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-1f5fe0?style=flat-square)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/)
[![code license: Danny Source-Available 1.0](https://img.shields.io/badge/code%20license-Danny%20Source--Available%201.0-1f5fe0?style=flat-square)](LICENSE)
[![content license: Danny Educational Content 1.0](https://img.shields.io/badge/content%20license-Danny%20Educational%201.0-b3263f?style=flat-square)](LICENSE-CONTENT)
![no external CDN](https://img.shields.io/badge/CDN-none%20at%20runtime-2f855a?style=flat-square)

**[🌐 Live demo](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=en)** · [🎬 Promo film](#promo-film) · [📖 Lecture notes](en/模电讲义/README.md) · [💡 Highlights](#highlights) · [🚀 Quick start](#quick-start) · [🐳 Self-hosting](#private-server--docker) · [📜 License](#license-and-copyright)

</div>

![Game Analog Electronics, chapter 8: integrated op-amps, step-by-step 3D walkthrough](docs/images/en/hero-main-3d.jpg)

## Promo film

[![Watch the promo film "The car that won’t start" (English, captioned)](docs/promo/poster-en.jpg)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/#film)

About 89 seconds, starting on a winter morning: **the battery still reads 12 V, but the car won’t start.** One car ties four hands-on courses together: battery internal resistance in Introduction to Circuits, starter current on the LE-EA H-bridge bench, the door alarm in Introduction to Digital Electronics, and the freewheeling diode in Game Analog Electronics. Thirteen shots and 24 lines — ending back at the battery with an open question.

[▶ Watch online (English · captioned)](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/#film) · [中文版](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/#film) · [Deutscher Film](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/#film) · [Transcript](docs/promo/transcript-en.md) · [Film notes](docs/promo/README.md)

> **Translations:** this README, the landing page, all six interactive courses with their exercises (Game Analog Electronics — 19 chapters; Circuits — 14; Digital Electronics — 14; LE-EA — 11 chapters + lab; Control Engineering — 20 chapters + lab; Transforms Mini-Course — 8) and the lecture notes (20) and answer sheets (11) are available in English and German. The Chinese originals remain at the repository root. Links below point to the English editions; the Chinese originals are linked from the language chooser.

## What is this?

**Danny teach you to be an engineer** is a collection of static, interactive tutorials for getting started in electrical engineering. Six main tutorials and an old lab run entirely in your browser: **soft-core** explains intuition with analogies, **hard-core** gives you derivations and worked examples, and the 3D scenes and plots are computed live in code. All scripts and fonts live in this repository — no external CDN, so it even works offline.

## Try it online

| Site | Subject | What's inside | Open |
|:--|:--|:--|:--:|
| **Lights On (home page)** | Map of all six courses + a small game | A city with no power: every district is a course, every building is a chapter, and clicking a district shows all its chapters. 66 broken things are waiting for you to fix them, and the workshop has 15 common circuits to change as you like | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%9F%A5%E8%AF%86%E5%9C%B0%E5%9B%BE/index.html?lang=en) |
| **Game Analog Electronics** | Analog electronics | 19 chapters of step-by-step 3D explanations: inside the device → amplifiers → feedback → op-amps → power supply → MOS common source → real-world op-amp use → debugging and measurement → signal conditioning and ADC. Every chapter has interactive figures; the "Lab" button in the top bar opens the common-emitter bench | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/index.html?lang=en) |
| **Introduction to Power Electronics and Electrical Drives (LE-EA)** | Power electronics + electrical drives | 11 chapters (0–10) + an H-bridge DC motor four-quadrant drive bench + extra modules (PFC, complete converter systems, gate drive and protection, encoders, V/f and FOC, nameplate duty cycles, …) | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%8A%9B%E7%94%B5%E5%AD%90%E4%B8%8E%E7%94%B5%E6%B0%94%E4%BC%A0%E5%8A%A8%E5%85%A5%E9%97%A8/index.html?lang=en) |
| **Introduction to Circuits** | Circuit analysis | 14 step-by-step chapters: reference directions and Ohm’s law → KCL / KVL → equivalents and theorems → transients → phasors and AC power → resonance → three-phase → mutual inductance and transformers → non-sinusoidal signals → Laplace, plus a circuit bench | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E8%B7%AF%E5%85%A5%E9%97%A8/index.html?lang=en) |
| **Introduction to Digital Electronics** | Digital electronics | 14 step-by-step chapters: number systems and codes → gates → minimisation → CMOS / TTL → combinational logic → flip-flops → counters → state machines → 555 → memories → HDL / FPGA → ADC / DAC → timing design → from gates to a CPU, plus a digital bench | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%95%B0%E7%94%B5%E5%85%A5%E9%97%A8/index.html?lang=en) |
| **Introduction to Control Engineering** | Automatic + computer control | 20 step-by-step chapters: feedback → modeling → Laplace transform → transfer functions → time response and stability → root locus → frequency response and margins → PID → cascade control → sampling → Z-transform → digital PID → long delays → balancing robot, plus a control bench | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E6%8E%A7%E5%88%B6%E5%85%A5%E9%97%A8/index.html?lang=en) |
| **Transforms Mini-Course** | Complex functions + three transforms | 8 chapters that add the “why” to the control course: numbers that rotate → mapping one plane to another → counting turns (Nyquist) → residues → Fourier → Laplace → Z-transform → all three in one picture. No complex analysis needed first | [Open](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E5%8F%98%E6%8D%A2%E5%B0%8F%E8%AF%BE/index.html?lang=en) |
| **Analog Electronics Visual Lab (classic)** | Analog electronics · interactive figures | A graphical revision lab keyed to Tong Shibai's *Fundamentals of Analog Electronic Technology* (童诗白《模拟电子技术基础》): common-emitter bench, oscilloscope, load line and Q-point, plus 10 chapters of interactive figures. The new version lives inside "Lab" in Game Analog Electronics | [Open classic](https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/%E7%BD%91%E9%A1%B5%E6%BA%90%E7%A0%81/%E7%94%B5%E5%AD%90%E8%BF%87%E5%B1%B1%E8%BD%A6/lab/index.html?lang=en) |

> Language chooser: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/> — 中文: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/zh/> · English: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/en/> · Deutsch: <https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/de/> ; for local preview see [Quick start](#quick-start).

## Highlights

- **Every idea comes with its use** — each card opens with its topic and explanation and closes with "why do we need it / what does it do / where is it used in engineering", tying the idea back to everyday life and industrial practice.
- **Switch between soft-core and hard-core at any time** — soft-core uses analogies with no long derivations; hard-core adds formulas, derivations and worked examples, and compares how textbooks in different countries write things.
- **Guess first, then watch** — at key moments you first guess (the options are the classic misconceptions); once you pick an answer, the animation continues by itself.
- **19 chapters of step-by-step 3D** — Game Analog Electronics stands the circuit board up with "voltage = height", with an oscilloscope, a small schematic window and a draggable sandbox.
- **11 chapters of LE-EA + the H-bridge bench** — the energy chain from grid to wheel; drag the duty cycle and the load to watch four-quadrant operation and regenerative braking.
- **14 chapters of circuits + 14 chapters of digital electronics** — schematics and logic diagrams really solve: change a component or flip an input and the result follows at once.
- **Graded problems in every chapter** — basic, intermediate and combined; most can be redone with new numbers, and solutions unfold step by step while the figure changes with them. The problems for Game Analog Electronics live in a separate [exercise book](网页源码/电子过山车/drill/index.html?lang=en).
- **One code base, three languages** — each course exists once; Chinese, English and German are language packs, and switching keeps your chapter and step.
- **Lecture notes and answers** — 20 analog-electronics lecture notes + 11 answer sheets (Markdown; [notes index](en/模电讲义/README.md), [answers index](en/模电答案/README.md)).
- **Offline-ready and self-hostable** — three.js 0.160.0 and the Libre Franklin / Archivo fonts all live in `assets/`; a single `docker compose up` gets it running on your own server.

## More screenshots

| <img src="docs/images/en/main-pn.jpg" width="420" alt="PN junction: why a diode conducts in only one direction"> | <img src="docs/images/en/le-ea-lab.jpg" width="420" alt="LE-EA lab: H-bridge DC motor four-quadrant drive"> |
|:---:|:---:|
| **PN junction · why a diode conducts in one direction**<br>3D circuit board + guess first + step cards | **LE-EA lab · H-bridge four-quadrant drive**<br>Drag duty cycle and load, watch energy flow back |
| <img src="docs/images/en/le-ea-home.jpg" width="420" alt="LE-EA home: energy chain from grid to wheel"> | <img src="docs/images/en/lab.jpg" width="420" alt="Classic lab: common-emitter amplifier bench"> |
| **LE-EA home · the energy chain**<br>From grid to wheel — see every loss | **Classic lab · common-emitter bench**<br>Drag the bias resistor and watch Q-point, load line and waveform change |

## Quick start

### Open it online

Open **<https://dannyzhou2004.github.io/danny-teach-you-to-be-an-engineer/>** .

### Run locally

All you need is Python 3 (to serve static files):

```bash
git clone https://github.com/dannyzhou2004/danny-teach-you-to-be-an-engineer.git
cd danny-teach-you-to-be-an-engineer
python -m http.server 8000
# open http://localhost:8000/ in your browser
```

> You can also download a ZIP: **Code → Download ZIP** on the repository home page. Don't double-click the HTML files directly (browsers block some scripts under `file://`) — serve them with a local server instead.

### Private server / Docker

```bash
docker compose up -d --build
# open http://<server>:8080/ ; change the port: PORT=9000 docker compose up -d --build
```

More (GitHub Pages publishing, nginx config, known issues) in [PUBLISHING.md](PUBLISHING.md).

## Repository layout

```text
.
├── index.html                      # GitHub Pages entry (language chooser, leads into “Lights On”)
├── 网页源码/
│   ├── 知识地图/                    # home page “Lights On”: city map, levels, circuit workshop
│   ├── 电子过山车/                  # Game Analog Electronics, 19 chapters (step-by-step 3D)
│   │   ├── drill/                  # exercise book for Game Analog Electronics
│   │   └── lab/                    # embedded Analog Electronics Visual Lab
│   ├── 电路入门/                    # Circuits: 14 chapters + bench
│   ├── 数电入门/                    # Digital electronics: 14 chapters + bench
│   ├── 控制入门/                    # Control engineering: 20 chapters + bench
│   ├── 变换小课/                    # Transforms mini-course: 8 chapters
│   ├── 电力电子与电气传动入门/       # LE-EA: 11 chapters + H-bridge bench + extra modules
│   └── 模电图解实验室/               # old address, redirects to lab/ above
├── 模电讲义/                        # 20 lecture notes (Markdown) + index README
├── 模电答案/                        # 11 answer sheets (Markdown) + index README
├── course-catalog.json             # registry of the extra course cards on the landing pages
├── assets/
│   ├── kit/                        # shared course framework: layout, circuit solver, drawing, problems, language packs
│   ├── vendor/three.min.js         # self-hosted three.js 0.160.0 (MIT)
│   └── fonts/                      # Libre Franklin / Archivo (OFL) + fonts.css
├── docs/images/                    # screenshots for README / landing (zh, en/, de/) & social preview
├── docs/promo/                     # trilingual promo film (mp4), posters, WebVTT tracks, transcripts and script
├── zh/ · en/ · de/                  # three landing pages; en/ and de/ also hold the translated notes and answers (old course addresses redirect)
├── docs/i18n/glossary.md           # Chinese–English–German terminology glossary
├── deploy/nginx.conf               # nginx config for a private server
├── Dockerfile · compose.yaml       # one-command self-hosting
├── .github/workflows/pages.yml     # push to main → GitHub Pages
├── LICENSE · LICENSE-CONTENT · THIRD-PARTY-NOTICES.md
└── README.md · README.en.md · README.de.md · PUBLISHING.md
```

Index pages: [网页源码/README.md](网页源码/README.md) · [模电讲义/README.md](en/模电讲义/README.md) · [模电答案/README.md](en/模电答案/README.md) · [assets/README.md](assets/README.md) · [docs/README.md](docs/README.md)

## References and originality statement

The lecture notes, diagrams and interactive pages in this repository are original teaching material written by the author. In preparing them the author **referred to** the chapter structure, knowledge framework and terminology of the following public textbooks and courses — **as background reading only; this is not a copy**: the explanations, the selection and ordering of examples, and all figures and interactive models were designed by the author. All graphics in the repository are drawn by code; no textbook images, scans or long verbatim passages are included. The "textbook cross-reference" at the end of each chapter is just an index for further reading; the textbooks themselves remain the property of their respective authors and publishers.

- **Analog electronics**: Tong Shibai (童诗白), Hua Chengying (华成英), *Fundamentals of Analog Electronic Technology* (《模拟电子技术基础》, 5th edition).
- **Power electronics and electrical drives**: Wang Zhao'an & Liu Jinjun, *Power Electronics* (《电力电子技术》); Li Fahai & Wang Yan, *Electric Machines and Drives* (《电机与拖动基础》); Chen Boshi, *Automatic Control Systems for Electric Drives* (《电力拖动自动控制系统》); Tang Yunqiu, *Electric Machinery* (《电机学》); Qiu Guanyuan, *Circuits* (《电路》); Mohan, Undeland & Robbins, *Power Electronics: Converters, Applications, and Design*; Mohan, *Electric Machines and Drives: A First Course*; Hughes, *Electric Motors and Drives*; Chapman, *Electric Machinery Fundamentals*; Krishnan, *Permanent Magnet Synchronous and Brushless DC Motor Drives*; Schröder, *Elektrische Antriebe – Grundlagen*, *Leistungselektronische Schaltungen*, *Leistungselektronische Bauelemente*, *Elektrische Antriebe – Regelung von Antriebssystemen*; Probst, *Leistungselektronik für Bachelors*; Specovius, *Grundkurs Leistungselektronik*; Fischer, *Elektrische Maschinen*; Riefenstahl, *Elektrische Antriebssysteme*; Lutz & Wendt, *Taschenbuch der Regelungstechnik*.

## License and copyright

Copyright (c) 2026 dannyzhou2004. The copyright is held by the repository owner.

Since **2026-12-20**, the Project uses two project-specific source-available licenses (not open-source licenses):

- **Code** (HTML, CSS and JavaScript under `网页源码/`, the root `index.html` and the three landing pages, build/deployment configuration and original scripts): [Danny Source-Available License 1.0](LICENSE).
- **Instructional content, documentation and the promo film** (lecture notes in `模电讲义/` and `模电答案/`, tutorial text, diagrams and quizzes shown on the sites, `docs/promo/`, and original documents such as README and PUBLISHING): [Danny Educational Content License 1.0](LICENSE-CONTENT).

What both licenses allow: **personal non-commercial study, non-commercial classroom teaching and academic use; free redistribution of unmodified copies (with credit and a link to the Project and the license); modified versions only as contributions back to this repository; commercial use and publishing modified versions require the author's prior written permission.** Issues and pull requests are welcome; merging and releases are handled by the author. See [LICENSE-FAQ.md](LICENSE-FAQ.md).

- **Third-party components** (three.js, Libre Franklin / Archivo fonts): still under their own terms (MIT / SIL OFL 1.1); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
- **Earlier versions**: prior releases used MIT and CC BY-NC-SA 4.0; those grants are not withdrawn. Old texts are archived in [`licenses/legacy/`](licenses/legacy/); see [LICENSE-HISTORY.md](LICENSE-HISTORY.md).
- This is a public repository on GitHub; in-platform viewing and forking are subject to GitHub's Terms of Service.

This tutorial was written and reviewed by Danny; AI tools were used as an aid during writing.

## Acknowledgements

- [three.js](https://github.com/mrdoob/three.js) 0.160.0 (MIT) — 3D scene rendering
- [Libre Franklin](https://fonts.google.com/specimen/Libre+Franklin), [Archivo](https://fonts.google.com/specimen/Archivo) (SIL OFL 1.1) — interface fonts
- Full license texts and notices: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md); local copies of the third-party licenses are in `assets/vendor/` and `assets/fonts/`.

---

<sub>If this project helps you, a Star ⭐ is appreciated; if you find a content or interaction problem, feel free to open an issue.</sub>
