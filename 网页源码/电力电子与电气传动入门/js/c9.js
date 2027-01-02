/* ch9: induction machine — Kloss curve, speed control, power flow, starting */
App.def('ch9', root => {
  M3D.mount(document.getElementById('m3-ch9'), 'im');
  const C = U.C, MK0 = 180, sK0 = 0.12, MN = 72, dnK = sK0 * 1500;
  let mode = 'f', boost = true, st;
  const mk = () => {
    const defs = {
      f: [{ k: 'f', label: $t('频率 f<sub>1</sub>'), min: 5, max: 100, step: 1, v: 30, hard: true, fmt: v => v + ' Hz' }],
      u: [{ k: 'u', label: $t('电压 U/U<sub>N</sub>'), min: 0.4, max: 1, step: 0.01, v: 0.8, hard: true, fmt: v => (v * 100).toFixed(0) + ' %' }],
      r: [{ k: 'r', label: $t('转子电阻倍数 R<sub>2</sub>′'), min: 1, max: 8, step: 0.1, v: 3, hard: true, fmt: v => '×' + v.toFixed(1) }]
    }[mode].concat([{ k: 'ML', label: $t('负载转矩 M<sub>L</sub>'), min: 0, max: 200, step: 1, v: st ? st.ML : 72, fmt: v => v + ' N·m' }]);
    st = U.controls(document.getElementById('c9a'), 'c9a' + mode, defs, () => pa.redraw());
    document.getElementById('c9ak').style.display = mode === 'f' ? '' : 'none';
  };
  const two = (h, s) => `<span class="hard">${h}</span><span class="soft">${s}</span>`;
  U.chips(document.getElementById('k9a'), [{ k: 'f', label: two($t('变频（U/f 恒定）'), $t('换风速（变频）')) }, { k: 'u', label: two($t('降低电压'), $t('风变弱（降压）')) }, { k: 'r', label: '转子串电阻（绕线式）' }], k => { mode = k; mk(); pa.redraw(); }, 'f');
  U.check(document.getElementById('c9ak'), '低频电压补偿（Boost）', true, v => { boost = v; pa.redraw(); });
  const curve = () => {
    if (mode === 'f') {
      const f = st.f, ns = 30 * f;
      const MK = f <= 50 ? MK0 * (boost ? 1 : (f / (f + 6)) / (50 / 56)) : MK0 * (50 / f) ** 2;
      return { ns, MK, sK: dnK / ns };
    }
    if (mode === 'u') return { ns: 1500, MK: MK0 * st.u ** 2, sK: sK0 };
    return { ns: 1500, MK: MK0, sK: sK0 * st.r };
  };
  const kloss = (c, n) => { const s = (c.ns - n) / c.ns; if (Math.abs(s) < 1e-6) return 0; return 2 * c.MK / (s / c.sK + c.sK / s); };
  const pa = U.canvas(document.getElementById('p9a'), w => Math.max(300, Math.min(400, w * 0.42)), o => {
    const ctx = o.ctx, c = curve(), box = { x: 56, y: 14, w: o.w - 68, h: o.h - 40 };
    const ymax = Math.max(1700, c.ns * 1.08);
    const F = U.frame(ctx, box, { xr: [0, 200], yr: [0, ymax], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const nat = { ns: 1500, MK: MK0, sK: sK0 }, pn = [], pc = [];
    for (let n = 0; n <= ymax; n += 6) { pn.push([kloss(nat, n), n]); pc.push([kloss(c, n), n]); }
    F.clip(); U.path(ctx, F, pn, C.mut, 1.6, [6, 4]); U.path(ctx, F, pc, C.red, 2.8); U.vline(ctx, F, st.ML, C.ink, null, 2.4); U.hline(ctx, F, c.ns, C.blue, [2, 4], 1.2); F.unclip();
    U.text(ctx, 'ns = ' + c.ns.toFixed(0), box.x + box.w - 4, F.Y(c.ns) - 9, C.blue, 'right', 12, 700);
    const k = c.MK / Math.max(st.ML, 1e-6);
    let s = null; if (st.ML > 0 && k >= 1) s = c.sK * (k - Math.sqrt(k * k - 1)); else if (st.ML === 0) s = 0;
    /* A：稳定的工作点（实心）；B：转矩也等于负载，但不稳定（空心） */
    const sB = st.ML > 0 && k > 1 ? c.sK * (k + Math.sqrt(k * k - 1)) : 9;
    if (sB < 1) { const x = F.X(st.ML), y = F.Y(c.ns * (1 - sB)); ctx.save(); ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue; ctx.stroke(); ctx.restore(); U.text(ctx, 'B', x - 14, y - 10, C.blue, 'center', 14, 800); }
    if (s != null) { U.dot(ctx, F, st.ML, c.ns * (1 - s), C.blue, 7); if (sB < 1) U.text(ctx, 'A', F.X(st.ML) - 14, F.Y(c.ns * (1 - s)) + 12, C.blue, 'center', 14, 800); }
    U.dot(ctx, F, c.MK, c.ns * (1 - c.sK), C.red, 4);
    U.text(ctx, 'MK', F.X(c.MK) + 8, F.Y(c.ns * (1 - c.sK)), C.red, 'left', 12, 700);
    const ws = c.ns * 2 * Math.PI / 60;
    U.stats(document.getElementById('r9a'), [
      { v: c.ns.toFixed(0) + ' r/min', l: '同步转速 ns' },
      { v: s != null ? (c.ns * (1 - s)).toFixed(0) + ' r/min' : '堵转', l: '工作点转速 n', cls: s != null ? 'ok' : 'hot' },
      { v: s != null ? (s * 100).toFixed(1) + ' %' : '—', l: '转差率 s' },
      { v: c.MK.toFixed(0) + ' N·m', l: '最大转矩 MK' },
      { v: s != null ? (s * st.ML * ws).toFixed(0) + ' W' : '—', l: '转子铜耗 s·Pδ', cls: s != null && s * st.ML * ws > 800 ? 'hot' : '' }
    ]);
  });
  mk();

  /* ---- 实验：同一个负载，两种转速。负载机有两种工作方式：定转矩（load 固定）、定转速（hold = 被按住的转速） ---- */
  {
    const $ = id => document.getElementById(id), WS = 50 * Math.PI, XS = 3 * 230 ** 2 / (2 * WS * MK0), R2 = sK0 * XS, I0 = 9, kJ = 60 / (2 * Math.PI) / 0.5;
    /* 简化等效电路：忽略定子电阻、饱和和集肤效应；励磁电流取 9 A（额定电压时） */
    const cur = (u, n) => { const s = (1500 - n) / 1500 || 1e-9, r = R2 / s, z = r * r + XS * XS; return u * Math.hypot(230 * r / z, 230 * XS / z + I0); };
    const IN = cur(1, 1462.4);
    let on = false, v = 0, load = 0, hold = null, from = 0, seen = {}, P = {}, tick = 0;
    const s9 = U.controls($('c9x'), 'c9x', [
      { k: 'u', label: '电压 U/U<sub>N</sub>', min: 0.4, max: 1, step: 0.05, v: 0.6, fmt: x => (x * 100).toFixed(0) + ' %' },
      { k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 10, max: 120, step: 5, v: 45, fmt: x => x + ' N·m' }
    ], k => {
      seen = {}; points(); if (load) load = s9.ML; if (hold != null) hold = P.B != null ? P.B : null;
      if (on) { from = v; rec.op(k, k === 'u' ? $t`电压 → ${(s9.u * 100).toFixed(0)} %` : $t`负载 → ${s9.ML} N·m`); } else show();
    });
    const M = n => kloss({ ns: 1500, MK: MK0 * s9.u ** 2, sK: sK0 }, n), I = n => cur(s9.u, n) / IN;
    /* 电机转矩 = 负载转矩的两个转速：A 稳定，B 不稳定 */
    function points() {
      const k = MK0 * s9.u ** 2 / s9.ML, q = Math.sqrt(k * k - 1), sB = sK0 * (k + q);
      P = k >= 1 ? { A: 1500 * (1 - sK0 * (k - q)), B: sB < 1 ? 1500 * (1 - sB) : null } : {};
      rec.ref([[P.A && { v: P.A, st: 1 }, P.B && { v: P.B }].filter(Boolean), [{ v: s9.ML }], [{ v: 1 }]]);
      $('k9x').querySelector('[data-a=pull]').disabled = P.B == null;
    }
    const at = n => n != null && Math.abs(v - n) < 6;
    const rec = U.recorder($('p9y'), {
      T: 20, h: () => 390, chans: [
        { y: 'n / (r/min)', r: () => [0, 1700], c: 'gold', d: x => x.toFixed(0), ny: 3 },
        { y: 'M / N·m', r: () => [0, Math.max(MK0 * s9.u ** 2, s9.ML) * 1.2], c: 'red', d: x => x.toFixed(0), ny: 3 },
        { y: 'I₁ / IN', r: () => [0, 4.6 * s9.u + 0.4], c: 'blue', d: x => x.toFixed(1) + '×', ny: 3 }],
      read: () => [v, M(v), I(v)],
      step: h => {
        if (hold != null) { const d = hold - v; if (Math.abs(d) < 0.3) { v = hold; return 0; } const a = Math.sign(d) * Math.min(150, Math.abs(d) * 4 + 2); v += a * h; return Math.abs(a); }
        const a = kJ * (M(v) - load); v = Math.max(0, v + a * h); return v === 0 ? 0 : Math.abs(a);
      },
      result: () => {
        if (hold == null && load && at(P.A)) v = P.A;
        const n = v.toFixed(0);
        if (hold != null && at(P.B)) { seen.B = v; return $t`到了 B 点，${n} r/min`; }
        if (load && at(P.A)) { seen.A = v; return $t`停在 A 点，${n} r/min`; }
        return v === 0 ? $t('停转') : $t`空转，${n} r/min`;
      },
      change: () => { if (!rec.live || tick++ % 4 === 0) show(); },
      reset: () => { on = false; v = load = 0; hold = null; seen = {}; points(); show(); }
    });
    $('k9x').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || rec.busy()) return;
      const a = b.dataset.a, d = +b.dataset.d || 0; from = v;
      if (a === 'run') { rec.lift(); on = true; v = from = load = 0; hold = null; rec.op(null, $t('空载起动')); return; }
      if (!on) { on = true; rec.lift(); }
      if (a === 'pull') { hold = P.B; rec.op(null, $t('定转速，往 B 点拉')); return; }
      hold = null; load = s9.ML; v = Math.max(0, v + d);
      rec.op(null, d ? $t`定转矩，轻推 ${d > 0 ? '+' : '−'}40 r/min` : $t`加上负载 ${s9.ML} N·m`);
    });

    const px = U.canvas($('p9x'), () => 390, o => {
      const ctx = o.ctx, box = { x: 50, y: 24, w: o.w - 62, h: o.h - 50 }, mx = Math.max(MK0 * s9.u ** 2, s9.ML) * 1.25;
      const F = U.frame(ctx, box, { xr: [0, mx], yr: [0, 1700], xlabel: 'M / N·m', ylabel: 'n / (r/min)' }), pm = [], way = [];
      for (let n = 0; n <= 1500; n += 5) pm.push([M(n), n]);
      for (let i = 0; i <= 60; i++) { const n = from + (v - from) * i / 60; way.push([Math.max(0, M(n)), n]); }
      F.clip(); U.path(ctx, F, pm, C.red, 2.6); U.vline(ctx, F, s9.ML, C.ink, on && load && hold == null ? null : [5, 5], 2.2);
      if (on && hold != null) U.hline(ctx, F, v, C.gold, [6, 4], 2);
      if (on) U.path(ctx, F, way, C.gold, 5);
      [['A', P.A, 1], ['B', P.B, 0]].forEach(([t, n, st]) => {
        if (n == null) return;
        ctx.save(); ctx.beginPath(); ctx.arc(F.X(s9.ML), F.Y(n), 8, 0, 7); ctx.fillStyle = st ? C.blue : C.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue; ctx.stroke(); ctx.restore();
        U.text(ctx, t, F.X(s9.ML) - 16, F.Y(n) - 10, C.blue, 'center', 16, 800);
      });
      if (on) U.dot(ctx, F, Math.max(0, M(v)), v, C.gold, 7);
      F.unclip();
    });

    const hs = (h, s) => `<span class="hard">${h}</span><span class="soft">${s}</span>`;
    function show() {
      px.redraw();
      const s = (1500 - v) / 1500, m = on ? M(v) : 0, i = on ? I(v) : 0;
      U.stats($('r9x'), [
        { v: v.toFixed(0) + ' r/min', l: '转速 n' },
        { v: on ? (s * 100).toFixed(1) + ' %' : '—', l: '转差率 s' },
        { v: m.toFixed(0) + ' N·m', l: '电机转矩 M' },
        { v: i.toFixed(1) + ' × IN', l: '定子电流 I₁', cls: i > 1.3 ? 'hot' : '' },
        { v: Math.max(0, s * m * WS).toFixed(0) + ' W', l: '转子发热 s·Pδ', cls: s * m * WS > 800 ? 'hot' : '' }
      ]);
      /* 记录表：真正到过 A、B 才填数，和实验课的记录表一样 */
      const col = k => { const n = seen[k]; if (n == null) return null; const q = (1500 - n) / 1500, Pd = s9.ML * WS; return { n, q, Pd, i: I(n) }; }, A = col('A'), B = col('B');
      const kW = x => (x / 1000).toFixed(2) + ' kW', row = (h, f, c) => `<tr class="${c || ''}"><th scope="row">${h}</th><td>${A ? f(A, 1) : '—'}</td><td>${B ? f(B, 0) : '—'}</td></tr>`;
      $('t9x').innerHTML = $t`<table class="proto"><thead><tr><th>记录表</th><th>A 点</th><th>B 点</th></tr></thead><tbody>${row(hs($t('转速 n'), $t('船速')), c => c.n.toFixed(0) + ' r/min')}${row(hs($t('转差率 s'), $t('比风慢多少')), c => (c.q * 100).toFixed(1) + ' %')}${row(hs($t('负载转矩 M<sub>L</sub>'), $t('货的阻力')), () => s9.ML + ' N·m', 'same hard')}${row(hs($t('气隙功率 P<sub>δ</sub> = M·ω<sub>s</sub>'), $t('风给船的功率')), c => kW(c.Pd), 'same hard')}${row(hs($t('轴上输出 (1 − s)·P<sub>δ</sub>'), $t('推着船前进的')), c => kW((1 - c.q) * c.Pd), 'hard')}${row(hs($t('转子发热 s·P<sub>δ</sub>'), $t('白白变成热的', 'c9')), c => kW(c.q * c.Pd))}${row(hs($t('定子电流 I<sub>1</sub>'), $t('绳子绷得多紧（电流）')), c => (c.i * IN).toFixed(0) + ' A = ' + c.i.toFixed(1) + ' × I<sub>N</sub>')}${row(hs($t('轻推一下以后'), $t('被浪推一下以后')), (c, a) => a ? $t('自己回来') : $t('跑到 A 点，或者停转'), 'hard')}</tbody></table>`;
      const f = B && A ? { i: (B.i / A.i).toFixed(1), q: (B.q / A.q).toFixed(1), h: (B.q * 100).toFixed(0) } : null, mk = (MK0 * s9.u ** 2).toFixed(0), ma = M(0).toFixed(0);
      const soft = on && !rec.live && v === 0 && P.A != null ? $t('停转了。拉不动，电流却很大，真实电机要马上断电。点 ① 重新开始。')
        : f ? $t`两种船速拉的是同一船货。慢的那种电流是快的 ${f.i} 倍，发热是 ${f.q} 倍。`
        : P.A == null ? $t('货比帆最大的推力还重，怎么都拉不动。')
        : P.B == null ? $t('现在只有一种船速：停着时的推力就够拉货。')
        : !on ? $t('还没通电。点 ①，让电机先空转起来。')
        : rec.live && hold != null ? $t('把船速往下拽。看电流一直往上涨。')
        : rec.live ? $t('看金点沿着红线走。')
        : hold != null ? $t('到 B 点了：货一样重，电流却大得多。先点 ① 再点 ②，和 A 点比一比。')
        : load ? $t('停在 A 点：只慢一点就拉得动了。点 ③ 看看另一种船速。') : $t('空着跑几乎和磁场一样快。点 ② 装货。');
      const hard = on && !rec.live && v === 0 && P.A != null ? $t`停转了。停着时电机只有 ${ma} N·m，比负载小，自己转不起来；电流却是额定的 ${i.toFixed(1)} 倍，真实电机要马上断电。点 ① 重新空载起动。`
        : f ? $t`<b>同一个负载，两种状态。</b>两点的转矩一样，从定子送过气隙的功率也一样。可 B 点有 ${f.h} % 变成了转子里的热，是 A 点的 ${f.q} 倍；电流是 A 点的 ${f.i} 倍。只看转矩表分不出来，要看转速表和电流表。B 点还站不住：到 B 点后点 ④，往上、往下各推一次。`
        : P.A == null ? $t`负载 ${s9.ML} N·m 超过了最大转矩 ${mk} N·m：红线和负载线不相交，哪个转速都带不动。把电压调高，或者把负载调小。`
        : P.B == null ? $t`现在只有 A 点：停着时的转矩 ${ma} N·m 就比负载大，带着负载也能直接起动。想看 B 点，把负载加大或把电压降低。`
        : !on ? $t('电机还没通电。点 ①，先让它空着转起来。')
        : rec.live && hold != null ? $t`负载机按住转速，慢慢往下拉。转矩先升到最大值 ${mk} N·m，过了顶点又降回来；电流却一直在涨。`
        : rec.live ? $t('转速正在变。看金点沿着红线走，同时看记录仪上的三条线。')
        : hold != null ? $t('到了 B 点：转矩又等于负载，可电流和发热大得多。再把 A 点也测一次来对比：先点 ①，再点 ②。')
        : load ? $t('停在 A 点：转速只掉了一点，转矩就等于负载了。点 ③，去找另一个转速。') : $t('空载时几乎和旋转磁场一样快（1500 r/min），转子几乎不发热。点 ② 加负载。');
      $('s9x').innerHTML = hs(hard, soft);
    }
    points(); show();
    App.anim('ch9', dt => rec.run(dt));
  }

  /* ---- power flow ---- */
  const sb = U.controls(document.getElementById('c9b'), 'c9b', [{ k: 's', label: '转差率 s', min: -0.6, max: 1.6, step: 0.005, v: 0.025, fmt: v => v.toFixed(3) }], () => pf());
  function pf() {
    const s = sb.s, nat = { ns: 1500, MK: MK0, sK: sK0 }, n = 1500 * (1 - s), M = kloss(nat, n), ws = 1500 * 2 * Math.PI / 60;
    const Pd = M * ws, Pcu = s * Pd, Pm = (1 - s) * Pd;
    const mx = Math.max(Math.abs(Pd), Math.abs(Pcu), Math.abs(Pm), 1);
    const row = (lab, v, pos, neg) => `<div style="display:grid;grid-template-columns:10em minmax(0,1fr) minmax(0,1fr) 5.5em;gap:0;align-items:center;margin:8px 0"><span>${lab}</span>
      <div style="height:24px;display:flex;justify-content:flex-end;border-right:2px solid var(--ink)"><div style="width:${v < 0 ? Math.abs(v) / mx * 100 : 0}%;background:var(--gold)"></div></div>
      <div style="height:24px"><div style="width:${v > 0 ? v / mx * 100 : 0}%;height:100%;background:var(--blue)"></div></div><b style="text-align:right">${U.f(v / 1000, 2)} kW</b></div><div style="font-size:13px;color:var(--mut);margin:-6px 0 6px 10em">${v >= 0 ? pos : neg}</div>`;
    document.getElementById('b9b').innerHTML = row($t('气隙功率 Pδ'), Pd, $t('定子 → 转子（从电网取用）'), $t('转子 → 定子（送回电网）')) + row($t('转子铜耗 s·Pδ'), Pcu, $t('变成热'), '—') + row($t('机械功率 (1−s)·Pδ'), Pm, $t('电机 → 负载（输出）'), $t('负载 → 电机（被拖动、吸收机械功率）'));
    U.stats(document.getElementById('r9b'), [
      { v: n.toFixed(0) + ' r/min', l: '转速' },
      { v: U.f(M, 1) + ' N·m', l: '电磁转矩' },
      { v: s > 0 && s < 1 ? ((1 - s) * 100).toFixed(1) + ' %' : '—', l: '转子效率 1 − s' }
    ]);
    document.getElementById('t9b').innerHTML = s < 0 ? $t('<b>发电运行（s &lt; 0）。</b>转子被拖得比旋转磁场还快，转矩反向，机械功率从轴上送进来，扣掉转子铜耗后经气隙送回电网。风力发电机和电动车下坡回馈都是这种状态。')
      : s > 1 ? $t('<b>反接制动（s &gt; 1）。</b>转子和旋转磁场反向转。电网通过气隙送进功率，负载也往电机里送机械功率，两者全部烧成转子铜耗，所以反接制动发热极大。')
      : s === 0 ? $t('同步转速：没有切割，没有电流，没有转矩。') : $t('<b>电动运行（0 &lt; s &lt; 1）。</b>气隙功率里 s 那一份成了转子铜耗，所以转差越大，转子效率越低：s = 0.5 时一半的气隙功率变成热。这就是低速时用降压或串电阻调速很浪费的原因。');
  }
  pf();
  document.querySelectorAll('#v-ch9 .mis>div').forEach((d, i) => { if (i > 2) d.classList.add('hard'); });

  /* ---- starting methods ---- */
  const data = [[$t('直接起动'), 6.5, 2.2], [$t('Y–Δ 起动'), 2.2, 0.73], [$t('自耦变压器（65%）'), 2.7, 0.93], [$t('软起动器（约 60% 电压）'), 3.9, 0.79], [$t('变频器'), 1.5, 1.5]];
  document.getElementById('b9c').innerHTML = $t`<div style="display:flex;gap:18px;font-size:14px;margin:6px 0"><span><i style="display:inline-block;width:12px;height:12px;background:var(--red)"></i> 起动电流 / I<sub>N</sub></span><span><i style="display:inline-block;width:12px;height:12px;background:var(--blue)"></i> 起动转矩 / M<sub>N</sub></span></div>${data.map(d => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr);gap:10px;align-items:center;margin:10px 0"><span>${d[0]}</span><div>
      <div style="display:flex;align-items:center;gap:8px"><div style="height:14px;width:${d[1] / 7 * 100}%;background:var(--red)"></div><b>${d[1]}</b></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:3px"><div style="height:14px;width:${d[2] / 7 * 100}%;background:var(--blue)"></div><b>${d[2]}</b></div></div></div>`).join('')}<p class="cap">典型数值，不同电机差别较大。直接起动的转矩用的是笼型电机的典型实测值，而不是 Kloss 公式的估算值。</p>`;

  U.quiz(document.getElementById('q9'), [
    { q: ['同一台异步电机、同一个 45 N·m 的负载，实验里既能停在 1427 r/min，也能被按在 1054 r/min。哪句话对？', '同一船货，快（1427）和慢（1054）两种转速都拉得动。哪句对？'], o: ['转矩一样，所以电流和发热也一样', '低速那点电流和转子发热大得多，而且一碰就跑', '低速那点更省电，因为转得慢', '低速那点是测量误差，实际不存在'], a: 1, why: ['转矩相同，气隙功率 P_δ = M·ω_s 就相同；但低速点的转差率大约 6 倍，s·P_δ 全变成转子的热，电流约为 2.4 倍。它在最大转矩以下的那一段，转速一变就会跑掉。', '货一样重，慢的那个电流大得多、热得多，而且碰一下就跑掉。'] },
    { q: ['一台 4 极、50 Hz 异步电机，转速 1440 r/min，转差率是多少？', '磁场 1500 圈，转子 1440 圈。慢了多少（转差率）？'], o: ['0.04', '0.4', '0.96', '0.06'], a: 0, why: ['n_s = 1500 r/min，s = (1500 − 1440)/1500 = 0.04。', '慢了 60 圈，占 1500 圈的 0.04，也就是百分之四。'] },
    { q: '绕线式异步电机转子串电阻后，最大转矩 M_K 会怎样？', o: ['增大', '不变，但临界转差率 s_K 增大', '减小', $t('变为零', 'c9')], a: 1, why: 'M_K = 3U²/(2ω_s X_σ) 与 R_2′ 无关；s_K = R_2′/X_σ 随电阻成正比增大，所以曲线的峰往低速方向挪。', hard: true },
    { q: '电源电压降到额定的 80%，最大转矩变为原来的多少？', o: ['80%', '64%', '89%', $t('不变', 'c9')], a: 1, why: 'M_K ∝ U²，0.8² = 0.64。这也是电网电压跌落时电机容易"失速"的原因。', hard: true }
  ]);
});
