# 第三方组件声明

本仓库**随源码托管**下列第三方组件，页面运行时不再从公网 CDN 加载它们。各组件版权归原作者所有，按各自的许可使用。本仓库**原创代码与内容**自 2026-12-20 起适用 `LICENSE` 与 `LICENSE-CONTENT`；第三方组件不受该变更影响：

| 组件 | 版本 | 仓库位置 | 许可 | 来源 |
|---|---|---|---|---|
| three.js | 0.160.0 | `assets/vendor/three.min.js` | MIT（原文：`assets/vendor/THREE-LICENSE.txt`） | https://github.com/mrdoob/three.js |
| Libre Franklin | Google Fonts v20（latin、latin-ext 子集） | `assets/fonts/libre-franklin-*.woff2` | SIL Open Font License 1.1（原文：`assets/fonts/OFL-LibreFranklin.txt`） | https://fonts.google.com/specimen/Libre+Franklin |
| Archivo | Google Fonts v25（latin、latin-ext 子集，可变字重 400–800 / 字宽 100–125%） | `assets/fonts/archivo-*.woff2` | SIL Open Font License 1.1（原文：`assets/fonts/OFL-Archivo.txt`） | https://fonts.google.com/specimen/Archivo |

字体样式表见 `assets/fonts/fonts.css`。中文字符不使用上述网络字体，回退到系统字体（PingFang SC、Microsoft YaHei、Noto Sans CJK SC 等）。

## three.js 的 MIT 许可

原文保存在 `assets/vendor/THREE-LICENSE.txt`，内容如下：

```
The MIT License

Copyright © 2010-2023 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
