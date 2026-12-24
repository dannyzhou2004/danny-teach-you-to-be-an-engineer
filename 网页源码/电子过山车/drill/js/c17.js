/* 第 17 章 运放的实际使用 */
(function () {
  const f = U.f, C = U.C, PI = Math.PI;
  const R = (id, at, l, txt, extra) => Object.assign({ id, k: 'R', at, l, txt: txt || '', v: 1000 }, extra);
  const Cp = (id, at, l, txt, extra) => Object.assign({ id, k: 'C', at, l, txt: txt || '', v: 1 }, extra);
  const T = (at, t, an, cls, id) => ({ id, at, t, an: an || 'middle', cls: cls || '' });
  const sch = o => Object.assign({ min: 12, color: false, dots: false }, o);

  Course.chapter({
    id: 'ch17', n: 17, t: '运放的实际使用', de: 'Operationsverstärker in der Praxis', s: '失调、速度、去耦、保护、稳定、单电源',
    h: '让理想运放电路在真实板子上也能用',
    lede: ['理想公式算完以后，再过一遍清单：直流误差（失调、偏置电流），速度（带宽、压摆率），电源（去耦、摆幅、单电源偏置），外界（输入保护、电缆电容），最后是稳不稳。', '运放很听话，但它也要吃饭（电源要稳）、怕被打（输入要保护）、拖不动长尾巴（电容负载），反应也有快慢。'],
    learn: '../index.html#ch17',
    kp: ['失调电压', '偏置电流与失调电流', '增益带宽积', '压摆率', '电源去耦', '输入保护', '单电源偏置', '输出摆幅与轨到轨', '容性负载与隔离电阻', '相位裕度与自激', '高阻节点与保护环', '运放选型', '运放电路的故障排查'],
    sum: '直流看 U_OS 和 I_B，速度看 GBW/增益 和 SR/(2πU_om)，稳定看环路里有没有多出一个极点；电源脚贴着放 0.1 µF，对外的输入串电阻加钳位。',
    sumS: '公式之外还有五件事：误差、快慢、电源、保护、稳定。',
    cheat: [
      ['ΔU_O = U_{OS}·(1 + R_f/R_1)', '失调电压造成的输出误差'],
      ['ΔU_O = I_B·R_f；I_{OS}·R_f', '偏置电流误差；加平衡电阻后'],
      ['f_{BW} = GBW/(1 + R_f/R_1)', '小信号闭环带宽'],
      ['f_{max} = SR/(2π·U_{om})', '不被压摆率限制的最高频率'],
      ['ΔU = L·di/dt + R·ΔI', '没有去耦时电源脚的跌落'],
      ['I = (U_{故障} − U_S − 0.7 V)/R_{in}', '钳位保护电流'],
      ['f_p = 1/(2π·R_o·C_L)', '容性负载带来的环路极点'],
      ['PM ≈ 90° − arctan(f_x/f_p)', 'f_x 是环路增益为 1 的频率']
    ]
  });

  /* ---------- 图 ---------- */
  const meas = document.createElement('canvas').getContext('2d');
  /* 单元格放不下就换行：汉字逐个断，西文按词断 */
  const wrap = (s, max) => {
    meas.font = '12px sans-serif';
    const out = []; let cur = '';
    for (const w of s.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/g)) {
      if (cur.trim() && w.trim() && meas.measureText(cur + w).width > max) { out.push(cur.trim()); cur = w; } else cur += w;
    }
    out.push(cur.trim()); return out;
  };
  const table = (el, head, rows, cols, hl) => {
    const lay = W => {
      const xs = cols.map(k => k * W), av = k => (cols.length === 2 && k === 1 ? 2 * Math.min(W - xs[1], xs[1] - xs[0] - 14) : Math.min(k ? xs[k] - xs[k - 1] : 2 * xs[0], k < cols.length - 1 ? xs[k + 1] - xs[k] : 2 * (W - xs[k]))) - 3;
      const cells = rows.map(r => r.map((t, k) => wrap($t(t), av(k))));
      return { xs, cells, hs: cells.map(r => 14 + 14 * Math.max(...r.map(a => a.length))) };
    };
    return Fig.cv(el, w => 34 + lay(w).hs.reduce((a, b) => a + b, 0), (c, i) => {
      const x = c.ctx, W = c.w, { xs, cells, hs } = lay(W), h = hl ? hl(i) : -1;
      head.forEach((t, k) => U.text(x, $t(t), xs[k], 14, C.mut, 'center', 11, 700));
      let top = 29;
      cells.forEach((r, j) => {
        const mid = top + hs[j] / 2;
        if (h === j) { x.save(); x.fillStyle = 'rgba(200,60,60,.12)'; x.fillRect(2, top + 1, W - 4, hs[j] - 2); x.restore(); }
        r.forEach((a, k) => a.forEach((s, n) => U.text(x, s, xs[k], mid + 14 * (n - (a.length - 1) / 2), C.ink, 'center', 12, k ? 400 : 700)));
        top += hs[j];
      });
    });
  };
  /* 电源线 + 去耦电容的瞬态：返回电源脚电压相对 12 V 的偏差（V） */
  const supply = (L, dI, tr, Lc) => {
    const ramp = t => dI * Math.max(0, Math.min(1, (t - 20e-9) / tr));
    const p = [{ id: 'V', k: 'V', a: 's', b: '0', v: 12 }, { id: 'L', k: 'L', a: 's', b: 'm', v: L }, { id: 'R', k: 'R', a: 'm', b: 'p', v: 0.5 }, { id: 'I', k: 'I', a: 'p', b: '0', v: ramp }];
    if (Lc) p.push({ id: 'C', k: 'C', a: 'p', b: 'q', v: 1e-7, ic: 12 }, { id: 'Lc', k: 'L', a: 'q', b: 'e', v: Lc }, { id: 'Re', k: 'R', a: 'e', b: '0', v: 0.3 });
    const s = Net.tran(p), h = 0.1e-9, out = [];
    for (let k = 0; k <= 2000; k++) { s.step(h); out.push(s.v('p') - 12); }
    return t => out[Math.max(0, Math.min(2000, Math.round(t / 0.1)))];
  };
  /* 整张电路右移 n 格，给左边的文字留位置 */
  const shift = (s, n) => {
    const mv = p => [p[0] + n, p[1]];
    s.w += n; s.wires = s.wires.map(w => w.map(mv)); s.gnd = s.gnd.map(mv);
    s.parts.forEach(p => { p.at = p.at.length > 2 ? [p.at[0] + n, p.at[1], p.at[2] + n, p.at[3]] : mv(p.at); });
    s.notes = s.notes.map(t => Object.assign({}, t, { at: mv(t.at) }));
    return s;
  };
  const protSpec = o => shift(sch({
    w: 20, h: 12, gnd: [[3, 10]], wires: [[[8, 5], [11, 5]], [[16, 6], [16, 9]], [[16, 9], [11, 9]], [[11, 9], [11, 7]], [[16, 6], [18, 6]]],
    parts: [{ id: 'V', k: 'V', at: [3, 5, 3, 10], l: 'u_i', txt: o.vf, v: 1, side: -1 }, R('R', [3, 5, 8, 5], 'R_{in}', o.r), { id: 'D1', k: 'D', at: [8, 5, 8, 2], l: 'D_1', v: 1 }, { id: 'D2', k: 'D', at: [8, 8, 8, 5], l: 'D_2', v: 1 }, { id: 'A', k: 'OP', at: [11, 6], np: true }],
    notes: [T([8, 1.3], o.vp), T([8, 8.8], o.vn), T([18.3, 6], 'u_O', 'start')]
  }), 2);
  const singleSpec = o => sch({
    w: 25, h: 19, gnd: [[3, 11], [9, 11], [12, 11], [15, 17]], wires: [[[7, 6], [9, 6]], [[9, 6], [12, 6]], [[12, 6], [15, 6]], [[15, 8], [15, 11]], [[20, 7], [20, 11]], [[20, 7], [22, 7]]],
    parts: [{ id: 'us', k: 'AC', at: [3, 6, 3, 11], l: 'u_i', v: 1, side: -1 }, Cp('Ci', [3, 6, 7, 6], 'C_i', o.ci), R('Rb1', [9, 1, 9, 6], 'R_{b1}', '10 kΩ', { side: -1 }), R('Rb2', [9, 6, 9, 11], 'R_{b2}', '10 kΩ', { side: -1 }), Cp('Cb', [12, 6, 12, 11], 'C_b'), { id: 'A', k: 'OP', at: [15, 7], np: true }, R('RF', [15, 11, 20, 11], 'R_f', o.rf), R('R1', [15, 11, 15, 14], 'R_1', '1 kΩ'), Cp('C1', [15, 14, 15, 17], 'C_1')],
    notes: [T([9, 0.3], o.vcc), T([22.3, 7], 'u_o', 'start')]
  });
  const capSpec = o => sch({
    w: 24, h: 13, gnd: [[2, 3], [3, 11], [16, 11], [21, 11]], wires: [[[2, 2], [2, 3]], [[3, 7], [7, 7]], [[7, 5], [6, 5]], [[6, 5], [6, 2]], [[6, 2], [7, 2]], [[11, 2], [12, 2]], [[12, 2], [12, 6]], [[15, 6], [16, 6]], [[16, 6], [21, 6]]],
    parts: [{ id: 'us', k: 'AC', at: [3, 7, 3, 11], l: 'u_i', v: 1, side: -1 }, R('R1', [2, 2, 6, 2], 'R_1', ''), R('RF', [7, 2, 11, 2], 'R_f', ''), { id: 'A', k: 'OP', at: [7, 6] }, R('Ri', [12, 6, 15, 6], 'R_{iso}', o.riso), Cp('CL', [16, 6, 16, 11], 'C_L', o.cl), R('RL', [21, 6, 21, 11], 'R_L', '')]
  });
  const cross = (fc, fp) => fp * Math.sqrt((Math.sqrt(1 + 4 * (fc / fp) ** 2) - 1) / 2);

  Drill.add('ch17', [
    /* ---------- 基础 ---------- */
    {
      id: 'offset', lv: 1, kp: ['失调电压', '偏置电流与失调电流'], t: '输入是 0，输出为什么不是 0',
      vars: { Vos: [2, 5, 0.5], Ib: [80, 200, 30], Ios: [20, 50, 5], R1: [1, 10, 2], Rf: [100, 1000, 200] },
      calc: v => { const G = 1 + v.Rf / v.R1, a = v.Vos * G, b = v.Ib * v.Rf / 1000, c = v.Ios * v.Rf / 1000; return { G, a, b, sum: a + b, comp: a + c, Rp: v.R1 * v.Rf / (v.R1 + v.Rf) }; },
      stem: v => $t`反相放大器 R_1 = ${v.R1} kΩ，R_f = ${v.Rf} kΩ，输入端接地。运放 U_OS = ${v.Vos} mV，I_B = ${v.Ib} nA，I_OS = ${v.Ios} nA。按最坏情况（各项相加）求输出误差：① 同相端直接接地；② 同相端经平衡电阻接地。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.sch(d, shift(Fig.opSpec('inv', { names: { src: 'u_i = 0' }, r1: v.R1 + ' kΩ', rf: v.Rf + ' kΩ' }), 2), (S, i) => S.light([['A'], ['RF'], ['R1', 'RF'], []][i] || [])),
        d => Fig.cv(d, 108, (c, i) => {
          const x = c.ctx, L = 14, W = c.w - L - 70, max = v.a + v.b;
          [['无平衡电阻', v.b], ['有平衡电阻', v.Ios * v.Rf / 1000]].forEach(([n, b], k) => {
            const y = 30 + k * 38; U.text(x, n, L, y - 17, C.ink, 'left', 12, 700);
            x.save(); if (i >= 0) { x.fillStyle = C.blue; x.fillRect(L, y - 10, W * v.a / max, 20); } if (i >= 1) { x.fillStyle = C.gold; x.fillRect(L + W * v.a / max, y - 10, Math.max(2, W * b / max), 20); } x.restore();
            if (i >= 1) U.text(x, f(v.a + b, 1) + ' mV', L + W * (v.a + b) / max + 8, y, C.ink, 'left', 12, 700);
          });
          U.text(x, '蓝：U_{OS} 项　金：电流项', L, 98, C.mut, 'left', 11);
        })
      ]),
      ask: [
        { l: $t('① 误差') + ' =', a: v => v.sum, u: 'mV' },
        { l: $t('平衡电阻') + ' =', a: v => v.Rp, u: 'kΩ' },
        { l: $t('② 误差') + ' =', a: v => v.comp, u: 'mV' },
        { q: '要把剩下的误差大幅减小，最有效的是', o: ['换低失调（或自稳零）运放，或者降低直流增益', '把 R_1、R_f 同时放大十倍', '加大电源电压'], a: 0, why: ['', '电流误差反而变大十倍。', '失调电压不随电源减小。'] }
      ],
      hint: ['U_OS 看作串在同相端的小电压源，按同相增益放大。', 'I_B 在反相端几乎全部流过 R_f。'],
      sol: [
        ['失调电压项', v => $t`U_OS 被"同相增益"放大，即使电路接成反相：<span class="f">${v.Vos} mV × (1 + ${v.Rf}/${v.R1}) = ${f(v.a, 1)} mV</span>`],
        ['偏置电流项', v => $t`反相端虚地，R_1 两端没有电压，I_B 只能流过 R_f：<span class="f">I_B·R_f = ${f(v.b, 1)} mV</span>合计 ${f(v.sum, 1)} mV。`],
        ['平衡电阻', v => $t`同相端串 <span class="f">R_1 ∥ R_f = ${f(v.Rp, 2)} kΩ</span>两端偏置电流造成的误差互相抵消，只剩两电流之差：<span class="f">${f(v.a, 1)} + I_{OS}·R_f = ${f(v.comp, 1)} mV</span>`],
        ['看清主次', '这几组数里失调电压项占大头，平衡电阻帮不上它的忙。CMOS 输入运放偏置电流只有 pA 级，通常也不需要平衡电阻。']
      ],
      way: '直流误差两项：U_OS 乘噪声增益，I_B 乘反馈电阻。',
      trap: '反相放大器就用 R_f/R_1 去乘 U_OS。'
    },
    {
      id: 'speed', lv: 1, kp: ['增益带宽积', '压摆率'], t: '高频时波形变形：卡在带宽还是压摆率',
      vars: { G: [11, 21, 101], Gbw: [1, 3, 1], SR: [0.5, 13, 2.8], Um: [10, 10, 2], fs: [20, 20, 20] },
      calc: v => ({ bw: v.Gbw * 1000 / v.G, fp: v.SR * 1e3 / (2 * PI * v.Um), need: 2 * PI * v.fs * v.Um / 1000 }),
      stem: v => $t`同相放大器增益 ${v.G}，运放 GBW = ${v.Gbw} MHz，SR = ${v.SR} V/µs。要输出幅度 ${v.Um} V、频率 ${v.fs} kHz 的正弦波。求小信号带宽、该幅度下不受压摆率限制的最高频率，并判断会出现什么问题。`,
      fig: (el, v) => Fig.cv(el, 210, (c, i) => {
        const x = c.ctx, L = 46, W = c.w - L - 14, Tp = 1000 / v.fs, fc = v.Gbw * 1e6 / v.G, tau = 1 / (2 * PI * fc) * 1e6, sr = v.SR, h = Tp / 2000;
        let y = 0, z = 0; const out = [];
        for (let k = 0; k <= 8000; k++) { const t = k * h, tg = v.Um * Math.sin(2 * PI * t / Tp); z += (tg - z) * Math.min(1, h / tau); y += Math.max(-sr * h, Math.min(sr * h, z - y)); if (k >= 4000) out.push(y); }
        const F = U.frame(x, { x: L, y: 14, w: W, h: 168 }, { xr: [0, 2 * Tp], yr: [-v.Um * 1.35, v.Um * 1.35], xlabel: 't / µs', ylabel: 'u_o / V', ny: 4 });
        Fig.curve(x, F, t => v.Um * Math.sin(2 * PI * t / Tp), 0, 2 * Tp, C.mut, 1.6, [5, 4], 600);
        if (i >= 1) Fig.curve(x, F, t => out[Math.max(0, Math.min(4000, Math.round(t / h)))], 0, 2 * Tp, C.red, 2.6, null, 600);
        U.text(x, '虚线：想要的', F.box.x + F.box.w - 4, F.box.y + 8, C.mut, 'right', 11);
        if (i >= 1) U.text(x, '红线：实际输出', F.box.x + F.box.w - 4, F.box.y + 24, C.red, 'right', 11, 700);
      }),
      ask: [
        { l: $t('带宽') + ' =', a: v => v.bw, u: 'kHz' },
        { l: 'f_{max} =', a: v => v.fp, u: 'kHz' },
        { l: $t('至少需要 SR') + ' =', a: v => v.need, u: 'V/µs' },
        { q: '这个输出会', o: ['被压摆率限制，变成接近三角波', '因为带宽不够而幅度下降（形状仍近似正弦）', '基本正常'], a: v => v.fs > v.fp ? 0 : v.fs > v.bw ? 1 : 0 + 2, why: [v => $t`压摆率允许到 ${f(v.fp, 1)} kHz，带宽 ${f(v.bw, 1)} kHz，拿 ${v.fs} kHz 和两者比。`, v => $t`压摆率允许到 ${f(v.fp, 1)} kHz，带宽 ${f(v.bw, 1)} kHz，拿 ${v.fs} kHz 和两者比。`, v => $t`压摆率允许到 ${f(v.fp, 1)} kHz，带宽 ${f(v.bw, 1)} kHz，拿 ${v.fs} kHz 和两者比。`] },
        { q: '把输出幅度减到十分之一，两个限制里哪个会明显放宽', o: ['带宽', '压摆率允许的最高频率', '两个都一样'], a: 1, why: ['小信号带宽与幅度无关。', '', '只有压摆率限制和幅度有关。'] }
      ],
      hint: ['带宽由增益决定；正弦的最大斜率是 2πf·U_om。'],
      sol: [
        ['小信号带宽', v => $t`<span class="f">f_{BW} = GBW/增益 = ${f(v.bw, 1)} kHz</span>超过它，增益按 −20 dB/十倍频下降。`],
        ['大信号限制', v => $t`正弦过零处斜率最大，运放输出每微秒最多变 ${v.SR} V：<span class="f">f_{max} = SR/(2π·U_{om}) = ${f(v.fp, 1)} kHz</span>`],
        ['对照信号', v => $t`信号是 ${v.fs} kHz。要不失真地跟上它至少需要 <span class="f">SR ≥ 2πf·U_{om} = ${f(v.need, 2)} V/µs</span>`],
        ['两种毛病怎么分', '带宽不够：波形还是正弦，只是小了、相位滞后；压摆率不够：斜边变直，像三角波，幅度越大越明显。']
      ],
      way: '小信号看 GBW，大摆幅看 SR，两个都要过。',
      trap: '只查 GBW。10 V 级的输出往往先撞上压摆率。'
    },
    {
      id: 'decouple', lv: 1, kp: ['电源去耦'], t: '去耦电容：为什么必须贴着电源脚',
      vars: { L: [100, 60, 150], dI: [20, 40, 15], tr: [10, 20, 5] },
      calc: v => ({ spike: v.L * v.dI / v.tr, ir: 0.5 * v.dI, tot: v.L * v.dI / v.tr + 0.5 * v.dI }),
      stem: v => $t`运放电源走线电感 ${v.L} nH、电阻 0.5 Ω。输出级在 ${v.tr} ns 内多取 ${v.dI} mA。没有去耦电容时电源脚电压最多跌多少？`,
      fig: (el, v) => {
        const a = supply(v.L * 1e-9, v.dI / 1000, v.tr * 1e-9, 0), near = supply(v.L * 1e-9, v.dI / 1000, v.tr * 1e-9, 1e-9), far = supply(v.L * 1e-9, v.dI / 1000, v.tr * 1e-9, 30e-9);
        const low = -(v.L * v.dI / v.tr + 0.5 * v.dI) / 1000 * 1.3;
        return Fig.cv(el, 232, (c, i) => {
          const x = c.ctx, L = 52, W = c.w - L - 14;
          const F = U.frame(x, { x: L, y: 14, w: W, h: 186 }, { xr: [0, 80], yr: [low, -low * 0.5], xlabel: 't / ns', ylabel: 'Δu / V', ny: 4, fy: y => f(y, 2) });
          F.clip();
          Fig.curve(x, F, a, 0, 80, C.red, 2.4, null, 800);
          if (i >= 1) Fig.curve(x, F, near, 0, 80, C.blue, 2.2, null, 800);
          if (i >= 2) Fig.curve(x, F, far, 0, 80, C.gold, 2, [6, 4], 800);
          F.unclip();
          U.text(x, '无电容', F.box.x + F.box.w - 4, F.box.y + 8, C.red, 'right', 12, 700);
          if (i >= 1) U.text(x, '电容贴着脚（连线 1 nH）', F.box.x + F.box.w - 4, F.box.y + 24, C.blue, 'right', 12, 700);
          if (i >= 2) U.text(x, '电容放远（30 nH）', F.box.x + F.box.w - 4, F.box.y + 40, C.gold, 'right', 12, 700);
        });
      },
      ask: [
        { l: 'L·di/dt =', a: v => v.spike, u: 'mV' },
        { l: 'R·ΔI =', a: v => v.ir, u: 'mV' },
        { l: $t('合计跌落') + ' ≈', a: v => v.tot, u: 'mV' },
        { q: '0.1 µF 去耦电容应该怎么放', o: ['紧贴电源脚，到地的走线也要短', '放在电源入口就行，容量够大就好', '串在电源线上'], a: 0, why: ['', '中间那段走线的电感仍然挡在前面。', '串联电容会切断直流供电。'] },
        { q: '板上除了每颗芯片旁的 0.1 µF，还常在电源入口放几十微法的电解或钽电容，它负责', o: ['较低频率、较慢的电流变化', '纳秒级的尖峰', '限流保护'], a: 0, why: ['', '大电容自身电感大，对纳秒级反应不过来。', '电容不限直流电流。'] }
      ],
      hint: ['电感两端电压 = L × 电流变化率。'],
      sol: [
        ['毛刺', v => $t`<span class="f">L·di/dt = ${v.L} nH × ${v.dI} mA / ${v.tr} ns = ${f(v.spike, 0)} mV</span>nH × mA/ns 直接得 mV。`],
        ['加电容', '电容在芯片旁存着电荷，突变的电流先从它取，走线电感只需慢慢补充。它和芯片之间的连线电感越小越好。'],
        ['放远了', '电容到电源脚的连线本身就是电感，放远几厘米，效果明显打折。'],
        ['合计', v => $t`加上走线电阻：<span class="f">${f(v.spike, 0)} + ${f(v.ir, 1)} = ${f(v.tot, 0)} mV</span>`]
      ],
      way: '快的电流要就近取：小电容贴脚，大电容管慢的。',
      trap: '只看原理图上"有电容"，不管它在 PCB 上离多远。'
    },
    {
      id: 'protect', lv: 1, kp: ['输入保护'], t: '接错线也不烧：串电阻加钳位',
      vars: { Vs: [12, 15, 5], Rin: [10, 4.7, 2.2], Vf: [30, 36, 24] },
      calc: v => { const cl = v.Vs + 0.7, I = (v.Vf - cl) / v.Rin; return { cl, I, P: I * I * v.Rin, Rmin: (v.Vf - cl) / 1, err: 10 * (1 + v.Rin / 1000) }; },
      stem: v => $t`运放供电 ±${v.Vs} V，输入脚经 R_in = ${v.Rin} kΩ 引到端子，两只二极管（压降 0.7 V）钳到两根电源。端子误接 +${v.Vf} V。① 输入脚被钳在多少伏？② 流过 R_in 的电流和它的功耗？③ 要求电流不超过 1 mA，R_in 至少多大？`,
      fig: (el, v) => Fig.sch(el, protSpec({ vf: '+' + v.Vf + ' V', r: v.Rin + ' kΩ', vp: '+' + v.Vs + ' V', vn: '−' + v.Vs + ' V' }), (S, i) => S.light([['D1'], ['R', 'D1'], ['R'], ['D1', 'D2']][i] || [])),
      ask: [
        { l: $t('钳位电压') + ' =', a: v => v.cl, u: 'V' },
        { l: 'I =', a: v => v.I, u: 'mA' },
        { l: 'P_R =', a: v => v.P, u: 'mW' },
        { l: 'R_{min} =', a: v => v.Rmin, u: 'kΩ' },
        { q: '传感器内阻 1 MΩ 时，选保护二极管最要看的参数是', o: ['反向漏电流', '最大平均整流电流', '正向压降越大越好'], a: 0, why: ['', '这里电流只有毫安级。', '压降大会让输入脚超额定更多。'] }
      ],
      hint: ['二极管导通后，输入脚 = 电源 + 0.7 V。'],
      sol: [
        ['钳位', v => $t`输入脚一超过正电源 0.7 V，D_1 导通：<span class="f">u = ${v.Vs} + 0.7 = ${f(v.cl, 1)} V</span>`],
        ['电流和功耗', v => $t`剩下的电压都在电阻上：<span class="f">I = (${v.Vf} − ${f(v.cl, 1)})/${v.Rin} kΩ = ${f(v.I, 2)} mA，P = I²·R = ${f(v.P, 1)} mW</span>`],
        ['限到 1 mA', v => $t`<span class="f">R_{in} ≥ ${f(v.Rmin, 1)} kΩ</span>太大又会和偏置电流、输入电容形成误差和低通，要折中。`],
        ['别忘了', '二极管把电流灌进电源轨：如果电源本身吸不了这股电流，电源电压会被抬高。漏电流则在信号源内阻上变成误差（10 nA × 1 MΩ = 10 mV）。']
      ],
      way: '保护三件套：限流电阻、钳位二极管、电源能吸收。',
      trap: '只靠芯片内部的保护二极管扛外部接错线。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'single', lv: 2, kp: ['单电源偏置', '输出摆幅与轨到轨'], t: '单电源放大：信号垫到中点',
      vars: { Vcc: [5, 3.3, 5], G: [11, 6, 21], hd: [1.5, 1.2, 1.5], ui: [0.15, 0.12, 0.1], Ci: [1, 2.2, 0.47] },
      calc: v => { const b = v.Vcc / 2; return { b, hi: b + v.G * v.ui, lo: b - v.G * v.ui, um: (b - v.hd) / v.G * 1000, urr: (b - 0.05) / v.G * 1000, fc: 1 / (2 * PI * 5000 * v.Ci * 1e-6) }; },
      stem: v => $t`+${v.Vcc} V 单电源同相放大器，两只 10 kΩ 分压做偏置，R_1 = 1 kΩ 下面串电容，交流增益 ${v.G}，输入耦合电容 ${v.Ci} µF，输入幅度 ${v.ui} V。① 偏置点和理想输出范围；② 普通运放（离两轨 ${v.hd} V）最大不削顶输入幅度；③ 轨到轨运放（离轨 0.05 V）呢？④ 输入高通转折频率。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, singleSpec({ ci: v.Ci + ' µF', rf: v.G - 1 + ' kΩ', vcc: '+' + v.Vcc + ' V' }), [['Rb1', 'Rb2', 'Cb'], ['RF', 'R1', 'C1'], ['A'], ['Ci', 'Rb1', 'Rb2']]),
        d => Fig.cv(d, 200, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, b = v.Vcc / 2, A = v.G * v.ui;
          const F = U.frame(x, { x: L, y: 14, w: W, h: 156 }, { xr: [0, 2], yr: [0, v.Vcc * 1.18], xlabel: 't / T', ylabel: 'u_O / V', ny: 4 });
          U.hline(x, F, v.Vcc, C.gold, [6, 4], 1.5);
          if (i >= 1) { U.hline(x, F, v.Vcc - v.hd, C.red, [5, 4], 1.4); U.hline(x, F, v.hd, C.red, [5, 4], 1.4); }
          if (i >= 2) Fig.curve(x, F, t => Math.max(0.05, Math.min(v.Vcc - 0.05, b + A * Math.sin(2 * PI * t))), 0, 2, C.blue, 2.4);
          if (i >= 1) Fig.curve(x, F, t => Math.max(v.hd, Math.min(v.Vcc - v.hd, b + A * Math.sin(2 * PI * t))), 0, 2, C.red, 2.4);
          if (i === 0) Fig.curve(x, F, t => b + A * Math.sin(2 * PI * t), 0, 2, C.blue, 2.4);
          if (i >= 1) U.text(x, '普通运放的上限', F.box.x + 6, F.Y(v.Vcc - v.hd) - 9, C.red, 'left', 11, 700);
          if (i >= 2) U.text(x, '蓝：轨到轨', F.box.x + F.box.w - 4, F.box.y + 8, C.blue, 'right', 11, 700);
        })
      ]),
      ask: [
        { l: $t('偏置点') + ' =', a: v => v.b, u: 'V' },
        { l: $t('理想输出最高') + ' =', a: v => v.hi, u: 'V' },
        { l: $t('普通运放输入上限') + ' =', a: v => v.um, u: 'mV' },
        { l: $t('轨到轨输入上限') + ' =', a: v => v.urr, u: 'mV' },
        { l: 'f_c =', a: v => v.fc, u: 'Hz' },
        { q: 'R_1 下面那只电容的作用', o: ['让直流增益为 1，输出直流停在偏置点，只放大交流', '滤掉电源纹波', '提高交流增益'], a: 0, why: ['', '它不在电源上。', '交流增益仍由两个电阻决定。'] }
      ],
      hint: ['单电源里"零点"是 V_CC/2。', '输入高通看到的电阻是两只偏置电阻并联。'],
      sol: [
        ['偏置', v => $t`<span class="f">U_B = V_{CC}/2 = ${f(v.b, 2)} V</span>电容 C_b 把这个点的交流接地。`],
        ['理想范围', v => $t`直流增益 1，交流增益 ${v.G}：<span class="f">u_O = ${f(v.b, 2)} ± ${f(v.G * v.ui, 2)} V</span>`],
        ['摆幅限制', v => $t`普通运放只能到 ${v.hd} ～ ${f(v.Vcc - v.hd, 2)} V：<span class="f">U_{i,max} = ${f(v.b - v.hd, 2)}/${v.G} = ${f(v.um, 0)} mV</span>轨到轨：<span class="f">${f(v.urr, 0)} mV</span>`],
        ['高通', v => $t`<span class="f">f_c = 1/(2π × 5 kΩ × ${v.Ci} µF) = ${f(v.fc, 1)} Hz</span>整个电路的输入电阻也只有约 5 kΩ。`]
      ],
      way: '单电源三问：偏置在哪、输出能摆到哪、输入共模范围够不够。',
      trap: '以为"单电源可用"就等于输出能到 0 V。'
    },
    {
      id: 'capload', lv: 2, kp: ['容性负载与隔离电阻', '相位裕度与自激'], t: '接上长电缆就过冲',
      vars: { G: [11, 11, 5], CL: [100, 220, 47], Ro: [50, 100, 75], Riso: [47, 100, 68] },
      calc: v => { const fp = 1 / (2 * PI * v.Ro * v.CL * 1e-9) / 1000, fc = 1000 / v.G, fx = cross(fc, fp), z = 0.5 * Math.sqrt(fp / fc); return { fp, fx, pm: 90 - Math.atan(fx / fp) * 180 / PI, os: 100 * Math.exp(-PI * z / Math.sqrt(1 - z * z)), fi: 1 / (2 * PI * v.Riso * v.CL * 1e-9) / 1000, loss: 100 * v.Riso / (2000 + v.Riso) }; },
      stem: v => $t`同相放大器增益 ${v.G}，运放 GBW = 1 MHz、开环输出电阻 R_o = ${v.Ro} Ω，输出直接带 C_L = ${v.CL} nF（长电缆）。① 多出来的极点频率；② 环路增益为 1 的频率和相位裕度；③ 阶跃过冲（按二阶系统）；④ 串 R_iso = ${v.Riso} Ω 后，它与 C_L 的低通转折频率和带 2 kΩ 负载时的直流损失。`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.hl(d, capSpec({ cl: v.CL + ' nF', riso: v.Riso + ' Ω' }), [['CL'], ['CL'], ['CL'], ['Ri']]),
        d => Fig.cv(d, 200, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, fp = 1 / (2 * PI * v.Ro * v.CL * 1e-9), fc = 1e6 / v.G;
          const wn = 2 * PI * Math.sqrt(fc * fp), z = 0.5 * Math.sqrt(fp / fc), wd = wn * Math.sqrt(1 - z * z), Tm = 8 * 2 * PI / wn;
          const F = U.frame(x, { x: L, y: 14, w: W, h: 156 }, { xr: [0, Tm * 1e6], yr: [0, 1.85], xlabel: 't / µs', ylabel: '阶跃响应（归一）', ny: 4 });
          U.hline(x, F, 1, C.mut, [4, 4], 1.2);
          if (i >= 2) Fig.curve(x, F, t => 1 - Math.exp(-z * wn * t * 1e-6) * (Math.cos(wd * t * 1e-6) + z / Math.sqrt(1 - z * z) * Math.sin(wd * t * 1e-6)), 0, Tm * 1e6, C.red, 2.4, null, 600);
          if (i >= 3) Fig.curve(x, F, t => 1 - Math.exp(-2 * PI * fc * 0.9 * t * 1e-6), 0, Tm * 1e6, C.blue, 2.2, null, 600);
          if (i >= 2) U.text(x, '直接带电容', F.box.x + F.box.w - 4, F.box.y + 22, C.red, 'right', 12, 700);
          if (i >= 3) U.text(x, '串隔离电阻后（示意）', F.box.x + F.box.w - 4, F.box.y + F.box.h - 24, C.blue, 'right', 12, 700);
        })
      ]),
      ask: [
        { l: 'f_p =', a: v => v.fp, u: 'kHz' },
        { l: 'f_x =', a: v => v.fx, u: 'kHz' },
        { l: 'PM =', a: v => v.pm, u: '°', tol: 0.03 },
        { l: $t('过冲') + ' ≈', a: v => v.os, u: '%', tol: 0.04 },
        { l: $t('R_iso 低通 f') + ' =', a: v => v.fi, u: 'kHz' },
        { l: $t('直流损失') + ' =', a: v => v.loss, u: '%' },
        { q: '同样的电容，换成增益 1 的跟随器，会', o: ['更稳', '更容易振荡', '没有区别'], a: 1, why: ['增益越低，环路增益越大，穿越频率越高。', '', '穿越频率高了，多出的相移更大。'] }
      ],
      hint: ['环路增益 = (GBW/增益)/f，再乘上 R_o·C_L 这个低通。'],
      sol: [
        ['多出的极点', v => $t`R_o 和 C_L 在反馈环里形成低通：<span class="f">f_p = 1/(2π·R_o·C_L) = ${f(v.fp, 1)} kHz</span>`],
        ['穿越频率和裕度', v => $t`令 <span class="f">(GBW/G)/f_x = √(1 + (f_x/f_p)²)</span>解得 f_x = ${f(v.fx, 1)} kHz。运放本身已滞后 90°：<span class="f">PM = 90° − arctan(f_x/f_p) = ${f(v.pm, 0)}°</span>`],
        ['过冲', v => $t`二阶系统 ζ = ½√(f_p/(GBW/G))，对应过冲约 ${f(v.os, 0)} %。`],
        ['隔离电阻', v => $t`R_iso 让环路在高频看到的接近一个电阻，反馈仍取在它之前。代价：<span class="f">f = 1/(2π·R_{iso}·C_L) = ${f(v.fi, 1)} kHz</span>的低通，带 2 kΩ 时直流少 ${f(v.loss, 1)} %。`]
      ],
      way: '稳定性问题就是数环路里的相移：谁又添了一个极点？',
      trap: '以为增益越大越容易振荡。恰恰是小增益（反馈深）更危险。',
      chk: '相位裕度 60° 以上阶跃基本干净；30° 左右过冲三四成。'
    },
    {
      id: 'guard', lv: 2, kp: ['高阻节点与保护环', '偏置电流与失调电流'], t: '1 GΩ 节点上的板面漏电',
      vars: { Rf: [1, 0.5, 2], Ip: [10, 20, 5], Rl: [100, 50, 200] },
      calc: v => { const sig = v.Ip * v.Rf, il = 12 / v.Rl * 1000, err = il * v.Rf, g = 0.001 / v.Rl * 1e6; return { sig, il, err, g, ge: g * v.Rf }; },
      stem: v => $t`光电二极管跨阻放大器：R_f = ${v.Rf} GΩ，光电流 ${v.Ip} pA。旁边有一根 +12 V 走线，脏污受潮时它到输入节点的漏电阻只有 ${v.Rl} GΩ。① 正常输出多大？② 漏电电流和它造成的输出误差？③ 加接虚地电位的保护环（环与节点电位差 1 mV）后漏电多大？`,
      fig: (el, v) => Fig.cv(el, 176, (c, i) => {
        const x = c.ctx, W = c.w, a = W * 0.12, m = W * 0.5, b = W * 0.81, y = 66;
        Fig.wire(x, [[a, y], [m, y]], C.gold, 3); Fig.block(x, (a + m) / 2, y, 82, 30, v.Rl + ' GΩ', { hot: i === 1, size: 12 });
        Fig.wire(x, [[m, y], [b, y]], C.ink, 2);
        x.save(); x.fillStyle = C.ink; x.beginPath(); x.arc(m, y, 5, 0, 7); x.fill(); x.restore();
        U.text(x, '+12 V 走线', a, y - 30, C.gold, 'center', 12, 700); U.text(x, '输入节点', m, y - 30, C.ink, 'center', 12, 700); U.text(x, '运放反相端', b, y - 30, C.ink, 'center', 12, 700);
        if (i >= 2) { x.save(); x.strokeStyle = C.blue; x.lineWidth = 3; x.setLineDash([7, 4]); x.beginPath(); x.arc(m, y, 24, 0, 7); x.stroke(); x.restore(); U.text(x, '保护环（虚地电位）', m, y + 42, C.blue, 'center', 12, 700); Fig.wire(x, [[m - 24, y + 6], [m - 46, y + 62]], C.blue, 2, true); U.text(x, '漏电在这里被引走', m - 46, y + 76, C.blue, 'center', 11); }
        if (i >= 0) U.text(x, $t`信号电流 ${v.Ip} pA`, b, y + 24, C.ink, 'center', 12);
        if (i >= 1 && i < 2) U.text(x, $t`漏电 ${f(12 / v.Rl * 1000, 0)} pA`, (a + m) / 2, y + 30, C.red, 'center', 12, 700);
      }),
      ask: [
        { l: $t('正常输出') + ' =', a: v => v.sig, u: 'mV' },
        { l: $t('漏电流') + ' =', a: v => v.il, u: 'pA' },
        { l: $t('输出误差') + ' =', a: v => v.err, u: 'mV' },
        { l: $t('加环后漏电') + ' =', a: v => v.g, u: 'fA' },
        { q: '这里运放首先要选', o: ['偏置电流在 pA 级或更低的场效应管输入型', '带宽最大的', '偏置电流几十 nA 的通用双极型'], a: 0, why: ['', '带宽不是瓶颈。', '偏置电流比信号大几千倍。'] }
      ],
      hint: ['pA × GΩ = mV。'],
      sol: [
        ['信号', v => $t`<span class="f">u_O = I·R_f = ${v.Ip} pA × ${v.Rf} GΩ = ${f(v.sig, 1)} mV</span>`],
        ['漏电', v => $t`<span class="f">I_{漏} = 12 V / ${v.Rl} GΩ = ${f(v.il, 0)} pA</span>它和信号一样流过 R_f，误差 ${f(v.err, 0)} mV，是信号的 ${f(v.err / v.sig, 0)} 倍。`],
        ['保护环', v => $t`环和节点几乎同电位，没有电压就没有电流：<span class="f">1 mV / ${v.Rl} GΩ = ${f(v.g, 0)} fA</span>+12 V 来的漏电流进了环，由低阻抗的地吸走。`],
        ['配套措施', '清洗并烘干板面、输入脚架空走聚四氟乙烯端子、加屏蔽盒。']
      ],
      way: '高阻节点：先想漏电和偏置电流，再想别的。',
      trap: '指望绿油（阻焊层）绝缘。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'select', lv: 3, kp: ['运放选型', '失调电压', '压摆率', '偏置电流与失调电流'], t: '照着数据手册挑运放',
      vars: { G: [200, 500, 100], Um: [10, 8, 12] },
      calc: v => ({ ea: 5 * v.G / 1000, eb: 0.025 * v.G, sr: 2 * PI * 20000 * v.Um / 1e6 }),
      stem: v => $t`三种运放（数值为手册上的最大或典型值）见下表。① 热电偶放大，直流增益 ${v.G}；② 音频输出 20 kHz、幅度 ${v.Um} V，±15 V 供电；③ pH 电极（内阻 500 MΩ）的缓冲，3.3 V 电池供电。分别选谁？`,
      fig: el => table(el, ['型号', 'U_OS', 'I_B', 'SR', '供电', '输出'], [['甲', '5 mV', '30 pA', '13 V/µs', '±5～±18 V', '离轨 1.5 V'], ['乙', '25 µV', '1 nA', '0.3 V/µs', '±2～±18 V', '离轨 1 V'], ['丙', '1 mV', '1 pA', '1 V/µs', '1.8～5.5 V', '轨到轨']], [0.08, 0.22, 0.36, 0.51, 0.69, 0.89], i => [1, 0, 2, -1][i]),
      ask: [
        { l: $t('① 甲的输出误差') + ' =', a: v => v.ea, u: 'V' },
        { l: $t('① 乙的输出误差') + ' =', a: v => v.eb, u: 'mV' },
        { l: $t('② 需要 SR ≥'), a: v => v.sr, u: 'V/µs' },
        { q: '① 热电偶放大选', o: ['甲', '乙', '丙'], a: 1, why: ['失调电压被放大后误差达伏级。', '', '丙的 1 mV 比乙大几十倍，且供电电压低。'] },
        { q: '② 音频输出选', o: ['甲', '乙', '丙'], a: 0, why: ['', '乙的压摆率远远不够。', '丙不能用 ±15 V，压摆率也不够。'] },
        { q: '③ pH 电极缓冲选', o: ['甲', '乙', '丙'], a: 2, why: ['不能在 3.3 V 单电源下工作。', '1 nA × 500 MΩ = 0.5 V 的误差。', ''] }
      ],
      hint: ['每个应用先找"最要命的那一项"。'],
      sol: [
        ['直流精度：看 U_OS', v => $t`甲 <span class="f">5 mV × ${v.G} = ${f(v.ea, 2)} V</span>乙 <span class="f">25 µV × ${v.G} = ${f(v.eb, 2)} mV</span>热电偶信号只有毫伏级，只能选乙。`],
        ['大摆幅高频：看 SR', v => $t`<span class="f">SR ≥ 2π × 20 kHz × ${v.Um} V = ${f(v.sr, 2)} V/µs</span>只有甲够。`],
        ['高内阻、低电压：看 I_B 和供电', '丙：1 pA × 500 MΩ = 0.5 mV，能在 3.3 V 下轨到轨工作。甲虽然 I_B 小（15 mV 误差），供电不满足。'],
        ['没有万能运放', '手册第一页的亮点往往是拿别的指标换来的：低失调的通常慢，快的通常失调大、耗电多。']
      ],
      way: '选型顺序：供电与摆幅先过关，再看应用最敏感的那个指标。',
      trap: '只比 GBW 和价格。'
    },
    {
      id: 'osc', lv: 3, kp: ['相位裕度与自激', '运放电路的故障排查'], t: '输入接地，输出却有几百千赫正弦',
      vars: { R1: [100, 47, 220], Rf: [1000, 470, 2200], Cin: [15, 20, 8] },
      calc: v => { const Rp = v.R1 * v.Rf / (v.R1 + v.Rf), fp = 1 / (2 * PI * Rp * 1000 * v.Cin * 1e-12) / 1000, fc = 1e7 / (1 + v.Rf / v.R1) / 1000, fx = cross(fc, fp); return { Rp, fp, fx, pm: 90 - Math.atan(fx / fp) * 180 / PI, Cf: v.Cin * v.R1 / v.Rf }; },
      stem: v => $t`反相放大器 R_1 = ${v.R1} kΩ，R_f = ${v.Rf} kΩ，运放 GBW = 10 MHz。反相端对地的总电容（芯片输入电容加焊盘走线）约 ${v.Cin} pF。上电后输出有很强的振铃甚至持续振荡。① 反相端这个极点在多少千赫？② 相位裕度约多少？③ 在 R_f 上并多大的 C_f 可以补偿？`,
      fig: (el, v) => Fig.stack(el, [
        d => Fig.sch(d, Fig.opSpec('inv', { r1: v.R1 + ' kΩ', rf: v.Rf + ' kΩ' }), (S, i) => S.light([['R1', 'RF'], ['A'], ['RF'], []][i] || [])),
        d => Fig.cv(d, 180, (c, i) => {
          const x = c.ctx, L = 46, W = c.w - L - 14, Rp = v.R1 * v.Rf / (v.R1 + v.Rf), fp = 1 / (2 * PI * Rp * 1000 * v.Cin * 1e-12), fc = 1e7 / (1 + v.Rf / v.R1);
          const wn = 2 * PI * Math.sqrt(fc * fp), z = 0.5 * Math.sqrt(fp / fc), wd = wn * Math.sqrt(1 - z * z), Tm = 30;
          const F = U.frame(x, { x: L, y: 14, w: W, h: 136 }, { xr: [0, Tm], yr: [0, 2], xlabel: 't / µs', ylabel: '阶跃响应（归一）', ny: 4 });
          U.hline(x, F, 1, C.mut, [4, 4], 1.2);
          Fig.curve(x, F, t => 1 - Math.exp(-z * wn * t * 1e-6) * (Math.cos(wd * t * 1e-6) + z / Math.sqrt(1 - z * z) * Math.sin(wd * t * 1e-6)), 0, Tm, C.red, 2.2, null, 700);
          if (i >= 2) { Fig.curve(x, F, t => 1 - Math.exp(-t * 1e-6 * 2 * PI * fc * 0.6), 0, Tm, C.blue, 2.4); U.text(x, '并上 C_f 后（示意）', F.box.x + F.box.w - 4, F.box.y + 22, C.blue, 'right', 12, 700); }
        })
      ]),
      ask: [
        { l: 'f_p =', a: v => v.fp, u: 'kHz' },
        { l: 'PM ≈', a: v => v.pm, u: '°', tol: 0.04 },
        { l: 'C_f ≈', a: v => v.Cf, u: 'pF' },
        { q: '怎样确认这是电路自激，而不是外界干扰', o: ['输入接地后信号仍在，频率由电路决定，用手靠近或换补偿会变化', '频率正好是 50 Hz', '只要示波器上有波形就是自激'], a: 0, why: ['', '那是工频干扰。', '要看来源。'] },
        { q: '下面哪条同样能改善', o: ['把两只电阻按比例减小到十分之一', '把两只电阻按比例增大十倍', '去掉电源去耦电容'], a: 0, why: ['', '极点频率更低，更不稳。', '只会更糟。'] }
      ],
      hint: ['从反相端看出去的电阻是 R_1 ∥ R_f。'],
      sol: [
        ['找出多出来的极点', v => $t`R_1 ∥ R_f = ${f(v.Rp, 1)} kΩ 和节点电容形成低通，它在反馈路径上：<span class="f">f_p = 1/(2π·(R_1∥R_f)·C) = ${f(v.fp, 1)} kHz</span>`],
        ['裕度', v => $t`噪声增益 ${f(1 + v.Rf / v.R1, 0)}，和上一类题一样解穿越频率 f_x = ${f(v.fx, 0)} kHz，<span class="f">PM ≈ ${f(v.pm, 0)}°</span>`],
        ['补偿', v => $t`在 R_f 上并电容，让反馈网络两臂的时间常数相等，分压比与频率无关：<span class="f">C_f = C·R_1/R_f = ${f(v.Cf, 2)} pF</span>和示波器探头补偿是同一个道理。`],
        ['其他常见原因', '电源没去耦、输出带大电容、把比较器当运放用或反过来、走线把输出耦合回输入。']
      ],
      way: '自激排查：去耦、负载电容、反馈节点电容，逐个排除。',
      trap: '阻值随手取兆欧级。'
    },
    {
      id: 'fault', lv: 3, kp: ['运放电路的故障排查', '电源去耦', '容性负载与隔离电阻', '单电源偏置'], t: '四个现象，各缺了什么',
      stem: '同一款放大板的四个返修件。直流工作点除了第 4 块以外都正常。请对号入座。',
      fig: el => table(el, ['板', '现象'], [['1', '电源脚上每次翻转都有 0.2 V 毛刺'], ['2', '方波输入时输出过冲约四成、晃几下才停'], ['3', '平时正常，端子一接错就冒烟'], ['4', '输出直流贴着正电源，波形上半被削平']], [0.08, 0.57], i => i < 0 ? -1 : i),
      ask: [
        { q: '第 1 块', o: ['去耦电容虚焊', '隔离电阻短路', '偏置下电阻开路'], a: 0, why: ['', '那会表现为过冲。', '那会改变直流点。'] },
        { q: '第 2 块', o: ['保护电阻短路', '输出隔离电阻漏装或被短接', '耦合电容开路'], a: 1, why: ['那只在接错线时暴露。', '', '那样没有信号。'] },
        { q: '第 3 块', o: ['输入限流电阻被短接', '去耦电容装反', '反馈电阻变大'], a: 0, why: ['', '陶瓷电容没有极性。', '那会改变增益。'] },
        { q: '第 4 块', o: ['偏置分压的下电阻开路', '偏置分压的上电阻开路', 'R_1 下面的电容开路'], a: 0, why: ['', '那样输出会贴着地。', '那样只是增益变成 1。'] },
        { q: '怀疑第 2 块时，最直接的检查是', o: ['加小幅方波，用示波器看阶跃响应', '量直流电压', '量电源电流'], a: 0, why: ['', '直流读数正常。', '过冲几乎不改变平均电流。'] }
      ],
      hint: ['把每个现象对到"缺了哪一道保护"。'],
      sol: [
        ['第 1 块', '电源线上的 L·di/dt 没有被就近吸收：查去耦电容和它的焊点。'],
        ['第 2 块', '阶跃过冲说明相位裕度不够：输出和电缆之间的隔离电阻不见了。'],
        ['第 3 块', '钳位二极管还在，但没有限流电阻，故障电流只受导线电阻限制。'],
        ['第 4 块', '下偏置电阻开路，偏置点被上电阻拉到电源，输出直流点跟着到了上轨。']
      ],
      way: '直流正常看交流和瞬态；直流不正常先查偏置和供电。',
      trap: '用万用表量一圈正常就判"没问题"。'
    }
  ]);
})();
