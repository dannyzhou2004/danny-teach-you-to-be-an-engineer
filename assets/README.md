# assets

随仓库托管的第三方运行期资源（页面全部用相对路径加载，不访问外部 CDN）：

| 路径 | 内容 | 许可 |
|---|---|---|
| [`vendor/three.min.js`](vendor/three.min.js) | three.js **0.160.0**（3D 渲染） | MIT，原文见 [`vendor/THREE-LICENSE.txt`](vendor/THREE-LICENSE.txt) |
| [`fonts/fonts.css`](fonts/fonts.css) | `@font-face` 声明（本地 woff2） | — |
| `fonts/libre-franklin-*.woff2` | Libre Franklin（latin / latin-ext，400 / 600 / 800 字重） | SIL OFL 1.1，见 [`fonts/OFL-LibreFranklin.txt`](fonts/OFL-LibreFranklin.txt) |
| `fonts/archivo-*.woff2` | Archivo（variable，400–800 字重、100–125% 字宽） | SIL OFL 1.1，见 [`fonts/OFL-Archivo.txt`](fonts/OFL-Archivo.txt) |

- 中文字符不使用网络字体，回退到系统字体（PingFang SC、Microsoft YaHei、Noto Sans CJK SC 等）。
- 第三方声明汇总见仓库根目录 [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md)。
