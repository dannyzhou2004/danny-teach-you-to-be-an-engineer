/* 第 1 章习题 */
(function () {
  const W8 = ['128', '64', '32', '16', '8', '4', '2', '1'], W7 = ['64', '32', '16', '8', '4', '2', '1'];
  const neg = x => String(x).replace('-', '−');
  const rev = (v, n) => parseInt(SD.bin(v, n).split('').reverse().join(''), 2);
  const onesAt = (b) => b.split('').map((c, i) => c === '1' ? i : -1).filter(i => i >= 0);
  const chip = v => '"' + String.fromCharCode(v) + '"';

  Drill.add('ch1', [
    { id: 'hex', lv: 1, kp: ['二进制与十六进制'], t: '二进制、十进制、十六进制互换',
      vars: { n: [181, 106, 237] }, calc: v => ({ b: SD.bin(v.n, 8), hi: v.n >> 4, lo: v.n & 15, H: SD.hex(v.n, 8) }),
      stem: v => $t`8 位无符号二进制数 ${v.b.slice(0, 4)} ${v.b.slice(4)}。它是十进制的多少？写成十六进制是什么？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: W8, rows: [{ l: '各位', b: v.b }] }); return { step: i => i === 0 ? T.hl([0], onesAt(v.b)) : i === 1 ? T.hl([0], [0, 1, 2, 3]) : i === 2 ? T.hl([0], [4, 5, 6, 7]) : T.hl(null) }; },
      ask: [{ l: '十进制 =', a: v => v.n },
        { q: '十六进制写法是哪个？', o: [v => SD.hex(v.lo << 4 | v.hi, 8), v => v.H, v => SD.hex(255 - v.n, 8)], a: 1, why: ['高低两组写反了：左边的 4 位是高位。', '', '这是每一位都取反后的结果。'] }],
      hint: ['每一位的权从右往左是 1、2、4、8、16、32、64、128。', '十六进制：从右往左每 4 位一组。'],
      sol: [['把是 1 的位的权加起来', v => $t`<span class="f">${onesAt(v.b).map(i => W8[i]).join(' + ')} = ${v.n}</span>`],
        ['高 4 位换成一个十六进制符号', v => $t`${v.b.slice(0, 4)} 的值是 ${v.hi}，写作 ${v.hi.toString(16).toUpperCase()}（10–15 依次写 A–F）。`],
        ['低 4 位换成一个十六进制符号', v => $t`${v.b.slice(4)} 的值是 ${v.lo}，写作 ${v.lo.toString(16).toUpperCase()}。合起来是 ${v.H}。`]],
      chk: v => $t`反过来算：${v.hi} × 16 + ${v.lo} = ${v.n}。`, way: '二进制与十六进制之间不经过十进制，按 4 位一组直接查表。', trap: '分组要从右往左。位数不是 4 的倍数时，在左边补 0。' },

    { id: 'bits', lv: 1, kp: ['模拟与数字'], t: '要几位才分得清',
      vars: { lo: [-20, 0, 0], hi: [80, 150, 400], r: [0.5, 0.1, 0.5] }, calc: v => { const N = Math.round((v.hi - v.lo) / v.r) + 1; return { N, n: Math.ceil(Math.log2(N)) }; },
      stem: v => $t`温度传感器的测量范围是 ${neg(v.lo)} ℃ 到 ${v.hi} ℃，要求数字读数能分辨 ${v.r} ℃。要区分多少个值？至少需要几位二进制？`,
      fig: (el, v) => {
        const draw = i => { el.innerHTML = `<div class="scroll"><table class="tt1"><thead><tr><th>${$t('位数 n')}</th><th>${KIT.sub('2^n')}</th><th>${$t('够不够')}</th></tr></thead><tbody>${[v.n - 3, v.n - 2, v.n - 1, v.n, v.n + 1].map(k => `<tr class="${i >= 1 && k === v.n ? 'on' : ''}"><td>${k}</td><td>${1 << k}</td><td>${i < 1 ? '?' : (1 << k) >= v.N ? $t('够') : $t('不够')}</td></tr>`).join('')}</tbody></table></div>`.replace('2^n', '2<sup>n</sup>'); };
        draw(-1); return { step: draw };
      },
      ask: [{ l: '需要区分的值 =', a: v => v.N, tol: 0.001 }, { l: '位数 =', a: v => v.n, tol: 0.001, u: '位' }],
      hint: ['两端都算上：间隔数再加 1。', 'n 位能表示 2^{n} 个不同的值。'],
      sol: [['先数要区分几个值', v => $t`范围里有 (${v.hi} − (${neg(v.lo)})) / ${v.r} = ${v.N - 1} 个间隔，端点都算上是 <span class="f">${v.N} 个值</span>`],
        ['找最小的 n，使 2^{n} 不小于它', v => $t`2^{${v.n - 1}} = ${1 << (v.n - 1)}，不够；2^{${v.n}} = ${1 << v.n}，够了。<span class="f">n = ${v.n} 位</span>`]],
      chk: v => $t`${v.n} 位多出的 ${(1 << v.n) - v.N} 个码用不上，可以留着表示"超量程"或"传感器故障"。`, way: '先算"要多少个不同的值"，再向上取到 2 的幂。', trap: '只算间隔数、忘了加 1；恰好是 2 的幂时就会少一位。' },

    { id: 'par', lv: 1, kp: ['ASCII 与奇偶校验'], t: '给一个字符配校验位',
      vars: { c: ['C', 'M', 'p'] }, calc: v => { const code = v.c.charCodeAt(0), n1 = SD.ones(code); return { code, n1, pe: n1 & 1, po: 1 - (n1 & 1), b: SD.bin(code, 7) }; },
      stem: v => $t`字符 "${v.c}" 的 ASCII 码是 ${v.code}（十进制），7 位二进制是 ${v.b}。其中有几个 1？偶校验和奇校验时，校验位各是多少？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: W7.concat(['P']), rows: [{ l: '数据', b: v.b + ' ' }, { l: '偶校验', b: v.b + v.pe }, { l: '奇校验', b: v.b + v.po }], hidden: [1, 2] }); return { step: i => i < 0 ? T.show([]).hl(null) : i === 0 ? T.show([]).hl([0], onesAt(v.b)) : i === 1 ? T.show([1]).hl([1], [7]) : T.show([1, 2]).hl([2], [7]) }; },
      ask: [{ l: '1 的个数 =', a: v => v.n1, tol: 0.001 }, { l: '偶校验位 =', a: v => v.pe, tol: 0.001 }, { l: '奇校验位 =', a: v => v.po, tol: 0.001 }],
      hint: ['偶校验：加上校验位以后，1 的总数是偶数。'],
      sol: [['数数据位里的 1', v => $t`${v.b} 里有 <span class="f">${v.n1} 个 1</span>`], ['偶校验：凑成偶数', v => v.pe ? $t`${v.n1} 是奇数，校验位填 1，总数变成 ${v.n1 + 1}。` : $t`${v.n1} 已经是偶数，校验位填 0。`], ['奇校验：凑成奇数', v => $t`奇校验位正好和偶校验位相反：<span class="f">${v.po}</span>`]],
      chk: '偶校验位就是全部数据位异或的结果。', way: '数 1 的个数，看奇偶。硬件里是一串异或门。', trap: '把"偶校验"理解成"数据本身是偶数"。它只管 1 的个数。' },

    { id: 'bcdcode', lv: 1, kp: ['BCD 码'], t: 'BCD 和二进制不是一回事',
      vars: { n: [96, 58, 73] }, calc: v => ({ t1: Math.floor(v.n / 10), t0: v.n % 10, bcd: SD.bin(Math.floor(v.n / 10), 4) + ' ' + SD.bin(v.n % 10, 4), bits: v.n.toString(2).length }),
      stem: v => $t`十进制数 ${v.n}。它的 8421 BCD 码是什么？如果直接写成二进制，最少几位？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: W8, rows: [{ l: '纯二进制', b: SD.bin(v.n, 8), r: '权 128…1' }, { l: 'BCD', b: v.bcd.replace(' ', ''), r: '权 8 4 2 1 | 8 4 2 1' }], hidden: [0, 1] }); return { step: i => i < 0 ? T.show([]).hl(null) : i === 0 ? T.show([1]).hl([1], [0, 1, 2, 3]) : i === 1 ? T.show([1]).hl([1], [4, 5, 6, 7]) : T.show([0, 1]).hl(null) }; },
      ask: [{ q: '8421 BCD 码是哪个？', o: [v => v.bcd, v => SD.bin(v.n, 8).replace(/(\d{4})/, '$1 '), v => SD.bin(v.t0, 4) + ' ' + SD.bin(v.t1, 4)], a: 0, why: ['', '这是纯二进制，不是 BCD。', '两位数字的顺序反了。'] }, { l: '纯二进制位数 =', a: v => v.bits, tol: 0.001, u: '位' }],
      hint: ['BCD 是逐位翻译：每个十进制数字单独写成 4 位。'],
      sol: [['翻译十位', v => $t`十位是 ${v.t1}，写成 4 位：<span class="f">${SD.bin(v.t1, 4)}</span>`], ['翻译个位', v => $t`个位是 ${v.t0}：<span class="f">${SD.bin(v.t0, 4)}</span>合起来是 ${v.bcd}。`], ['对比纯二进制', v => $t`${v.n} = ${v.n.toString(2)}（二进制），只要 ${v.bits} 位；BCD 固定用 8 位。`]],
      way: 'BCD 按十进制数位分组，每组 4 位；好处是直接驱动数码管，代价是浪费编码。', trap: '把整个数换成二进制再分组。' },

    { id: 'margin', lv: 2, kp: ['模拟与数字'], t: '模拟和数字各能忍多大噪声',
      vars: { N: [8, 16, 4] }, calc: v => ({ step: 3.3 / (v.N - 1), ha: 3.3 / (v.N - 1) / 2, k: Math.log2(v.N) }),
      stem: v => $t`要在 0–3.3 V 的线路上传一个有 ${v.N} 种取值的量。方案一：一根线，${v.N} 个电压台阶等间距分布在 0 到 3.3 V 之间。方案二：若干根线传二进制，每根 0 V 或 3.3 V，门限 1.65 V。两种方案各能忍多大的噪声幅度？方案二要几根线？`,
      fig: (el, v) => {
        let s = -1; const P = U.canvas(el, 250, o => {
          const x = o.ctx, C = U.C, w = Math.min(o.w, 640), F = U.frame(x, { x: 40, y: 24, w: w / 2 - 56, h: 200 }, { xr: [0, 1], yr: [-0.3, 3.6], xticks: [], yticks: [0, 1.65, 3.3], ylabel: 'V' });
          U.text(x, $t`一根线，${v.N} 个台阶`, 40, 10, C.ink, 'left', 13, 700);
          for (let k = 0; k < v.N; k++) U.hline(x, F, k * v.step, C.blue, null, 1.6);
          if (s >= 1) { x.save(); x.globalAlpha = 0.3; x.fillStyle = C.red; x.fillRect(F.box.x, F.Y(v.step + v.ha), F.box.w, F.Y(v.step) - F.Y(v.step + v.ha)); x.restore(); U.text(x, '±' + v.ha.toFixed(2) + ' V', F.box.x + F.box.w / 2, F.Y(v.step + v.ha) - 9, C.red, 'center', 12, 700); }
          const G = U.frame(x, { x: w / 2 + 40, y: 24, w: w / 2 - 56, h: 200 }, { xr: [0, 1], yr: [-0.3, 3.6], xticks: [], yticks: [0, 1.65, 3.3], ylabel: 'V' });
          U.text(x, '每根线只分两级', w / 2 + 40, 10, C.ink, 'left', 13, 700);
          U.hline(x, G, 0, C.blue, null, 2); U.hline(x, G, 3.3, C.blue, null, 2); U.hline(x, G, 1.65, C.gold, [5, 4], 1.8);
          if (s >= 2) { x.save(); x.globalAlpha = 0.22; x.fillStyle = C.red; x.fillRect(G.box.x, G.Y(1.65), G.box.w, G.Y(0) - G.Y(1.65)); x.restore(); U.text(x, '±1.65 V', G.box.x + G.box.w / 2, G.Y(0.8), C.red, 'center', 12, 700); }
        });
        return { step: i => { s = i; P.redraw(); } };
      },
      ask: [{ l: '方案一能忍 ±', a: v => v.ha, u: 'V' }, { l: '方案二能忍 ±', a: 1.65, u: 'V' }, { l: '方案二的线数 =', a: v => v.k, tol: 0.001, u: '根' }],
      hint: ['模拟方案里，噪声超过半个台阶就会被判成邻居。', '数字方案里，噪声超过高低电平到门限的距离才会出错。'],
      sol: [['方案一：算台阶高度', v => $t`${v.N} 个台阶之间有 ${v.N - 1} 个间隔：<span class="f">Δ = 3.3 V / ${v.N - 1} = ${v.step.toFixed(3)} V</span>`], ['超过半个台阶就读错', v => $t`接收端取最近的台阶，偏移超过一半就归到邻居：<span class="f">±Δ/2 = ±${v.ha.toFixed(3)} V</span>`], ['方案二：看到门限的距离', v => $t`0 V 和 3.3 V 离 1.65 V 门限都是 <span class="f">±1.65 V</span>线数由取值个数决定：2^{${v.k}} = ${v.N}，要 ${v.k} 根。`]],
      way: '噪声容忍度 = 正确值到判决边界的距离。级数越多，距离越小。', trap: '把台阶数当成间隔数。N 个台阶只有 N − 1 个间隔。' },

    { id: 'sub', lv: 2, kp: ['补码'], t: '用加法器做减法',
      vars: { a: [23, 100, 12], b: [45, 37, 100] }, calc: v => { const nb = ~v.b & 255, c = (nb + 1) & 255, s = v.a + c; return { r: v.a - v.b, nb, c, s, low: s & 255, carry: s > 255 ? 1 : 0 }; },
      stem: v => $t`在 8 位机器上用补码计算 ${v.a} − ${v.b}。结果是多少？存在寄存器里的 8 位是什么？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: W8, rows: [{ l: $t`a = ${v.a}`, b: SD.bin(v.a, 8) }, { l: $t`b = ${v.b}`, b: SD.bin(v.b, 8) }, { l: '!{b}（逐位取反）', b: SD.bin(v.nb, 8) }, { l: '!{b} + 1（即 −b）', b: SD.bin(v.c, 8) }, { l: 'a + (−b)', b: SD.bin(v.low, 8), r: v.carry ? '进位 1 丢掉' : '无进位' }], hidden: [2, 3, 4] }); return { step: i => i < 0 ? T.show([]).hl(null) : i === 0 ? T.show([2]).hl([2], null) : i === 1 ? T.show([2, 3]).hl([3], null) : i === 2 ? T.show([2, 3, 4]).hl([4], null) : T.show([2, 3, 4]).hl([4], [0]) }; },
      ask: [{ l: '结果 =', a: v => v.r, abs: 0.1, tol: 0.001 }, { q: '寄存器里的 8 位（十六进制）是？', o: [v => SD.hex((v.a + v.nb) & 255, 8), v => SD.hex(v.low, 8), v => SD.hex(128 | Math.abs(v.r), 8)], a: 1, why: ['忘了加 1：这是和反码相加。', '', '这是原码写法（符号位加大小），机器里存的是补码。'] }],
      hint: ['a − b = a + (−b)。', '−b 的补码 = b 按位取反再加 1。'],
      sol: [['写出 b 的 8 位并逐位取反', v => $t`b = ${SD.bin(v.b, 8)}，取反得 <span class="f">${SD.bin(v.nb, 8)}</span>`], ['加 1，得到 −b', v => $t`<span class="f">${SD.bin(v.c, 8)}</span>当无符号数看是 ${v.c}，正好是 256 − ${v.b}。`], ['把 a 和 −b 相加', v => $t`<span class="f">${SD.bin(v.a, 8)} + ${SD.bin(v.c, 8)} = ${v.carry ? '1 ' : ''}${SD.bin(v.low, 8)}</span>` + (v.carry ? $t('最高位出来的进位丢掉。') : $t('没有进位。'))], ['按补码读出结果', v => v.r < 0 ? $t`最高位是 1，是负数：读成 ${v.low} − 256 = <span class="f">${neg(v.r)}</span>` : $t`最高位是 0，是正数：<span class="f">${v.r}</span>`]],
      chk: v => $t`直接算十进制：${v.a} − ${v.b} = ${neg(v.r)}，一致。`, way: '减法 = 取反、加 1、相加、丢进位。硬件里 +1 就是把加法器的进位输入置 1。', trap: '进位丢掉不等于溢出。有符号溢出要看两个加数同号、结果却变号。' },

    { id: 'over', lv: 2, kp: ['补码'], t: '8 位有符号加法会不会溢出',
      vars: { a: [100, -90, 70], b: [50, -60, -30] }, calc: v => { const s = v.a + v.b; return { s, w: SD.signed(s & 255, 8), over: s > 127 || s < -128 }; },
      stem: v => $t`两个 8 位补码数 ${neg(v.a)} 和 ${neg(v.b)} 相加。寄存器里读出来是多少？有没有溢出？`,
      fig: (el, v) => {
        let s = -1; const P = U.canvas(el, 130, o => {
          const x = o.ctx, C = U.C, X = u => 18 + (u + 128) / 255 * (o.w - 36), y = 72;
          x.strokeStyle = C.line; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-128), y); x.lineTo(X(127), y); x.stroke();
          [-128, -64, 0, 64, 127].forEach(u => U.text(x, neg(u), X(u), y + 20, C.mut, 'center', 12));
          U.text(x, neg(v.a), X(v.a), y - 16, C.blue, 'center', 13, 800);
          x.fillStyle = C.blue; x.beginPath(); x.arc(X(v.a), y, 6, 0, 7); x.fill();
          if (s >= 0) {
            const end = v.a + v.b, clip = Math.max(-128, Math.min(127, end));
            U.arrow(x, X(v.a), y - 34, X(clip), y - 34, C.gold, 3); U.text(x, $t`走 ${neg(v.b)}`, (X(v.a) + X(clip)) / 2, y - 48, C.gold, 'center', 12, 700);
            if (v.over && s >= 1) { const from = end > 127 ? -128 : 127; U.arrow(x, X(from), y - 34, X(v.w), y - 34, C.red, 3); U.text(x, '从另一头绕回来', end > 127 ? X(-128) : X(127), y + 40, C.red, end > 127 ? 'left' : 'right', 12, 700); }
          }
          if (s >= 1) { x.fillStyle = C.red; x.beginPath(); x.arc(X(v.w), y, 6, 0, 7); x.fill(); U.text(x, neg(v.w), X(v.w), y - 16, C.red, 'center', 13, 800); }
        });
        return { step: i => { s = i; P.redraw(); } };
      },
      ask: [{ l: '读出的值 =', a: v => v.w, abs: 0.1, tol: 0.001 }, { q: '有符号溢出了吗？', o: ['溢出了', '没有溢出'], a: v => v.over ? 0 : 1, why: ['', ''] }],
      hint: ['8 位补码的范围是 −128 到 127。超出范围就绕回另一头（±256）。'],
      sol: [['先按普通整数相加', v => $t`<span class="f">${neg(v.a)} + (${neg(v.b)}) = ${neg(v.s)}</span>`], ['和范围 −128 … 127 比', v => v.over ? $t`超出范围，寄存器会绕回来：<span class="f">${neg(v.s)} ${v.s > 0 ? '−' : '+'} 256 = ${neg(v.w)}</span>所以读到 ${neg(v.w)}，发生溢出。` : $t`在范围内，读到的就是 ${neg(v.w)}，没有溢出。`], ['用符号位检查', v => v.over ? $t`两个加数同号（都${v.a > 0 ? $t('是正') : $t('是负')}），结果却是另一个符号：这就是溢出的判断条件。` : $t`两个加数异号时，和一定在范围内，不可能溢出。`]],
      way: '同号相加、结果变号 → 溢出；异号相加永远不溢出。', trap: '把"最高位有进位"当成溢出。进位是无符号数的溢出标志。' },

    { id: 'bcdadd', lv: 2, kp: ['BCD 码'], t: 'BCD 加法器的修正步骤',
      vars: { a: [47, 59, 78], b: [38, 27, 66] }, calc: v => { const l = v.a % 10 + v.b % 10, c1 = l > 9 ? 1 : 0, h = Math.floor(v.a / 10) + Math.floor(v.b / 10) + c1, c2 = h > 9 ? 1 : 0; return { l, c1, h, c2, lr: c1 ? (l + 6) & 15 : l, hr: c2 ? (h + 6) & 15 : h, sum: v.a + v.b, k: c1 + c2 }; },
      stem: v => $t`用 8421 BCD 加法器计算 ${v.a} + ${v.b}。结果是多少？一共做了几次"加 6 修正"？`,
      fig: (el, v) => { const T = SD.bitTable(el, { head: ['8', '4', '2', '1'], rows: [{ l: $t`个位 ${v.a % 10} + ${v.b % 10}`, b: SD.bin(v.l & 15, 4), r: v.l > 15 ? $t`二进制和 ${v.l}（有进位）` : $t`二进制和 ${v.l}` }, { l: '个位修正后', b: SD.bin(v.lr, 4), r: v.c1 ? '加 6，向十位进 1' : '不用修正' }, { l: '十位（含进位）', b: SD.bin(v.h & 15, 4), r: $t`二进制和 ${v.h}` }, { l: '十位修正后', b: SD.bin(v.hr, 4), r: v.c2 ? '加 6，向百位进 1' : '不用修正' }], hidden: [1, 2, 3] }); return { step: i => i < 0 ? T.show([]).hl(null) : i === 0 ? T.show([]).hl([0], null) : i === 1 ? T.show([1]).hl([1], null) : i === 2 ? T.show([1, 2]).hl([2], null) : T.show([1, 2, 3]).hl([3], null) }; },
      ask: [{ l: '结果 =', a: v => v.sum, tol: 0.001 }, { l: '修正次数 =', a: v => v.k, abs: 0.1, tol: 0.001 }],
      hint: ['一位一位算，每一位算完看是否超过 9（或产生进位）。'],
      sol: [['个位先按二进制相加', v => $t`<span class="f">${SD.bin(v.a % 10, 4)} + ${SD.bin(v.b % 10, 4)} = ${v.l > 15 ? '1 ' : ''}${SD.bin(v.l & 15, 4)}</span>即十进制 ${v.l}。`], ['判断要不要修正', v => v.c1 ? $t`超过 9，再加 0110：得 <span class="f">${SD.bin(v.lr, 4)}</span>本位是 ${v.lr}，向十位进 1。` : $t`不超过 9，保持 ${SD.bin(v.lr, 4)}。`], ['十位相加，记得带上进位', v => $t`<span class="f">${Math.floor(v.a / 10)} + ${Math.floor(v.b / 10)} + ${v.c1} = ${v.h}</span>`], ['十位再判断一次', v => v.c2 ? $t`超过 9，加 6 得 ${SD.bin(v.hr, 4)}（${v.hr}），百位进 1。最终结果 ${v.sum}。` : $t`不超过 9，十位就是 ${v.hr}。最终结果 ${v.sum}。`]],
      chk: v => $t`十进制直接相加：${v.a} + ${v.b} = ${v.sum}。`, way: '每个 BCD 位：二进制相加，>9 或有进位就加 6，进位传给下一位。', trap: '只在出现进位时修正，漏掉 10–15 这几种没有进位但已经非法的结果。' },

    { id: 'graycv', lv: 2, kp: ['格雷码'], t: '二进制与格雷码互换',
      vars: { B: [11, 6, 13], G: [13, 7, 10] }, calc: v => { let n = v.G; for (let s = v.G >> 1; s; s >>= 1) n ^= s; return { g: SD.gray(v.B), n }; },
      stem: v => $t`① 把二进制 ${SD.bin(v.B, 4)} 换成 4 位格雷码。② 格雷码 ${SD.bin(v.G, 4)} 对应十进制的多少？`,
      fig: (el, v) => {
        let built = null;
        const make = dec => {
          if (built === dec) return; built = dec; el.innerHTML = '';
          const src = dec ? v.G : v.B, ins = [2, 5, 8, 11].map((y, i) => ({ id: 'i' + (3 - i), k: 'IN', at: [3, y], l: (dec ? 'g_' : 'b_') + (3 - i), v: src >> (3 - i) & 1, fix: true }));
          const X = dec ? 26 : 14, outs = [2, 4, 7, 10].map((y, i) => ({ id: 'o' + (3 - i), k: 'OUT', at: [X, y], l: (dec ? 'b_' : 'g_') + (3 - i) }));
          const gates = dec ? [{ id: 'x2', k: 'XOR', at: [8, 4] }, { id: 'x1', k: 'XOR', at: [14, 7] }, { id: 'x0', k: 'XOR', at: [20, 10] }] : [{ id: 'x2', k: 'XOR', at: [8, 4] }, { id: 'x1', k: 'XOR', at: [8, 7] }, { id: 'x0', k: 'XOR', at: [8, 10] }];
          const wires = dec ? [[[3, 2], [26, 2]], [[6, 2], [6, 3], [8, 3]], [[3, 5], [8, 5]], [[3, 8], [14, 8]], [[3, 11], [20, 11]], [[13, 4], [26, 4]], [[13.5, 4], [13.5, 6], [14, 6]], [[19, 7], [26, 7]], [[19.5, 7], [19.5, 9], [20, 9]], [[25, 10], [26, 10]]]
            : [[[3, 2], [14, 2]], [[6, 2], [6, 3], [8, 3]], [[3, 5], [8, 5]], [[5, 5], [5, 6], [8, 6]], [[3, 8], [8, 8]], [[5, 8], [5, 9], [8, 9]], [[3, 11], [8, 11]], [[13, 4], [14, 4]], [[13, 7], [14, 7]], [[13, 10], [14, 10]]];
          Sch(el, { w: X + 4, h: 13, alt: '格雷码转换电路', wires, parts: ins.concat(gates, outs) });
        };
        make(false);
        return { step: i => make(i >= 2) };
      },
      ask: [{ q: '① 格雷码是哪个？', o: [v => SD.bin((v.B ^ (v.B << 1)) & 15, 4), v => SD.bin(v.g, 4), v => SD.bin(~v.B & 15, 4)], a: 1, why: ['异或的方向反了：应当和左边（高一位）的二进制位异或。', '', '这是逐位取反，不是格雷码。'] }, { l: '② 十进制 =', a: v => v.n, tol: 0.001, abs: 0.1 }],
      hint: ['二进制 → 格雷码：最高位照抄，其余每一位 = 本位 ⊕ 左边那一位二进制。', '格雷码 → 二进制：最高位照抄，其余每一位 = 本位格雷码 ⊕ 刚算出的左边那一位二进制。'],
      sol: [['最高位照抄', v => $t`g_3 = b_3 = ${v.B >> 3}。`], ['其余位和左边一位异或', v => $t`<span class="f">g_2 = ${v.B >> 3 & 1} ⊕ ${v.B >> 2 & 1} = ${v.g >> 2 & 1}，g_1 = ${v.B >> 2 & 1} ⊕ ${v.B >> 1 & 1} = ${v.g >> 1 & 1}，g_0 = ${v.B >> 1 & 1} ⊕ ${v.B & 1} = ${v.g & 1}</span>格雷码是 ${SD.bin(v.g, 4)}。`], ['反方向：从最高位往下递推', v => $t`格雷码 ${SD.bin(v.G, 4)}：b_3 = ${v.G >> 3}，之后每位用刚得到的二进制位去异或：<span class="f">b = ${SD.bin(v.n, 4)}</span>`], ['换成十进制', v => $t`${SD.bin(v.n, 4)} = <span class="f">${v.n}</span>`]],
      chk: v => $t`把 ${SD.bin(v.n, 4)} 再按正向公式换成格雷码，应当得回 ${SD.bin(v.G, 4)}。`, way: '正向异或可以一步并行完成；反向是串行递推，位数越多延迟越长。', trap: '反向时仍然用格雷码的高位去异或。应当用已经算出的二进制高位。' },

    { id: 'encoder', lv: 3, kp: ['格雷码', '模拟与数字'], t: '选一个绝对值编码器',
      vars: { n: [10, 12, 13] }, calc: v => ({ N: 1 << v.n, res: 360 / (1 << v.n), half: (1 << (v.n - 1)) }),
      stem: v => $t`一台绝对值编码器是 ${v.n} 位的。角分辨率是多少？在序号 ${v.half - 1} 到 ${v.half} 的交界处，普通二进制和格雷码各要翻转几位？装配有微小偏差时，普通二进制盘在这里可能读到什么？`,
      fig: (el, v) => {
        let g = false, s = -1, t = 0;
        const P = U.canvas(el, w => Math.min(300, w), o => { const sz = Math.min(o.w, 300); SD.disk(o.ctx, { x: (o.w - sz) / 2, y: 0, w: sz, h: sz }, { bits: 3, gray: g, angle: 4 + 0.35 * Math.sin(t * 1.4), hl: s < 1 ? [] : g ? [2] : [0, 1, 2] }); U.text(o.ctx, g ? '示意：3 位格雷码盘' : '示意：3 位二进制盘', 4, 12, U.C.ink, 'left', 12.5, 700); });
        return { step: i => { s = i; g = i >= 2; P.redraw(); }, tick: dt => { t += dt; P.redraw(); } };
      },
      ask: [{ l: '角分辨率 =', a: v => v.res, u: '°' }, { l: '二进制翻转位数 =', a: v => v.n, tol: 0.001 }, { l: '格雷码翻转位数 =', a: 1, tol: 0.001 }, { q: '普通二进制盘在这个交界处可能读到：', o: ['只会在两个相邻序号之间', '从 0 到 2^{n}−1 的任何值', '固定读成 0'], a: 1, why: ['只有当各位恰好同时翻转才如此，实际做不到。', '', '翻转顺序不确定，读到的组合不固定。'] }],
      hint: ['n 位把一圈分成 2^{n} 份。', '交界两边的二进制是 011…1 和 100…0。'],
      sol: [['分辨率 = 一圈除以位置数', v => $t`<span class="f">360° / 2^{${v.n}} = 360° / ${v.N} = ${v.res.toFixed(4)}°</span>`], ['写出交界两边的二进制', v => $t`${v.half - 1} 是 0 后面跟 ${v.n - 1} 个 1；${v.half} 是 1 后面跟 ${v.n - 1} 个 0。<span class="f">${v.n} 位全部翻转</span>`], ['格雷码在这里只翻一位', '两个相邻序号的格雷码只差最高位。'], ['偏差的后果', '二进制盘各位翻转有先有后，中间可以出现任意组合，也就是任意序号。格雷码盘只会读到两个相邻序号之一，误差不超过一个分辨率。']],
      way: '凡是"多位值在别人看它的时候可能正在变"的场合，都考虑格雷码。', trap: '只考虑分辨率，忽略码制：分辨率再高，读错半圈照样出事故。' },

    { id: 'frame', lv: 3, kp: ['ASCII 与奇偶校验', '二进制与十六进制'], t: '从波形里读出一个字符',
      vars: { c: ['e', 'Q', '7'], flip: [-1, 1, -1] }, calc: v => { const code = v.c.charCodeAt(0), p = SD.ones(code) & 1, rc = v.flip < 0 ? code : code ^ (1 << v.flip), n1 = SD.ones(rc) + p; return { p, rc, n1, err: n1 & 1 }; },
      stem: '下图是一帧异步串口波形（格式 7E1）：空闲为高，1 个起始位（低），7 位数据<b>低位在前</b>，1 个偶校验位，1 个停止位（高）。读出收到的数据，检查校验，并算出在 9600 波特下这一帧要传多久。',
      fig: (el, v) => {
        const tx = [1, 0].concat([...Array(7)].map((_, i) => v.rc >> i & 1), [v.p, 1, 1]);
        const W = U.wave(el, { rows: [{ k: 'RX', l: '接收线' }, { k: 'F', l: '位', bus: true }], rh: 40 });
        const set = i => W.set({ T: 12, rows: { RX: tx.map((x, k) => [k, x]), F: (i < 0 ? ['?', '?', '?', '?', '?', '?', '?', '?', '?', '?', '?', '?'] : [$t('闲'), $t('起'), 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'P', $t('停'), $t('闲')]).map((x, k) => [k, x]) },
          spans: i === 1 ? [{ t0: 2, t1: 9, k: 'RX', c: 'gold' }] : i === 2 ? [{ t0: 9, t1: 10, k: 'RX', c: 'red' }] : i >= 3 ? [{ t0: 1, t1: 11, k: 'RX', c: 'blue' }] : [] });
        set(-1); return { step: set };
      },
      ask: [{ q: '收到的 7 位数据是？', o: [v => SD.hex(rev(v.rc, 7), 8), v => SD.hex(v.rc, 8), v => SD.hex(~v.rc & 127, 8)], a: 1, why: ['把顺序读反了：先到的是最低位。', '', '高低电平读反了：高是 1，低是 0。'] }, { q: '偶校验结果？', o: ['通过', '出错'], a: v => v.err, why: ['', ''] }, { l: '一帧时间 =', a: 10 / 9.6, u: 'ms' }],
      hint: ['先找到起始位：空闲高电平之后第一个低电平。', '数据先发最低位，写成二进制时要倒过来。'],
      sol: [['找起始位，划分各位', '空闲之后第一段低电平是起始位，往后每一个位时间读一个值。'], ['读 7 位数据并倒过来写', v => $t`按到达顺序是 ${SD.bin(rev(v.rc, 7), 7)}（d0 到 d6），高位写在前面就是 <span class="f">${SD.bin(v.rc, 7)} = ${SD.hex(v.rc, 8)}，字符 ${chip(v.rc)}</span>`], ['数 1 检查校验', v => $t`数据里有 ${SD.ones(v.rc)} 个 1，校验位是 ${v.p}，合计 ${v.n1} 个。` + (v.err ? $t('是奇数，偶校验出错：这一帧应当丢掉。') : $t('是偶数，通过。'))], ['算帧时间', '一帧有 1 + 7 + 1 + 1 = 10 位。9600 波特时每位 1/9600 s ≈ 104 µs：<span class="f">10 × 104.2 µs ≈ 1.04 ms</span>']],
      chk: '校验通过只说明出错位数是偶数（通常是 0），不代表一定正确。', way: '读串口波形三步：找起始位、按位时间取样、倒序写出数据。', trap: '把起始位也算进数据，整个字节错开一位。' }
  ]);
})();
