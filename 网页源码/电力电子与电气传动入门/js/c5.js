/* ch5: load characteristics, operating points, stability, gear ratio */
App.def('ch5', root => {
  M3D.mount(document.getElementById('m3-ch5'), 'mech');
  const C = U.C;
  let mot = 'asm', load = 'const', sel = 0, X = [], spd = 0, from = -1;   /* spd = 现在的转速；from = 这次操作之前的转速 */
  const ns = 1500, sK = 0.15, NAME = { asm: $t('异步电机', '句中'), dc: $t('他励直流电机'), const: $t('恒转矩'), fan: $t('风机泵类'), pow: $t('恒功率') };
  U.chips(document.getElementById('k5m'), [{ k: 'asm', label: '异步电机（Kloss 曲线）' }, { k: 'dc', label: $t('他励直流电机', 'c5') }], k => { mot = k; change('mot', $t`电机 → ${NAME[k]}`); }, 'asm');
  U.chips(document.getElementById('k5l'), [{ k: 'const', label: '恒转矩（摩擦、传送带）' }, { k: 'fan', label: '风机泵类 M ∝ n²' }, { k: 'pow', label: '恒功率（卷绕机）' }], k => { load = k; change('load', $t`负载 → ${NAME[k]}`); }, 'const');
  const sa = U.controls(document.getElementById('c5a'), 'c5a', [
    { k: 'ML', label: $t('负载大小', 'c5'), min: 0, max: 120, step: 1, v: 60, fmt: v => v + ' N·m' },
    { k: 'u', label: '电机电压 U/U<sub>N</sub>', min: 0.3, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }
  ], k => k === 'u' ? change(k, $t`电压 → ${(sa.u * 100).toFixed(0)} %`) : change(k, $t`负载大小 → ${sa.ML} N·m`));
  const MM = n => {
    if (mot === 'dc') { const w = n * 2 * Math.PI / 60; return 1.4 * (220 * sa.u - 1.4 * w) / 1.0; }
    const s = (ns - n) / ns; if (Math.abs(s) < 1e-6) return 0;
    return 2 * 120 * sa.u * sa.u / (s / sK + sK / s);
  };
  const ML = n => load === 'const' ? sa.ML : load === 'fan' ? sa.ML * (n / ns) ** 2 : sa.ML * 750 / Math.max(n, 150);
  const g = n => MM(n) - ML(n);
  function cross() {
    const out = []; let prev = g(1);
    for (let n = 2; n < 1700; n += 1) { const v = g(n); if ((v > 0) !== (prev > 0)) { const nn = U.bisect(g, n - 1, n, 40); const d = (g(nn + 0.5) - g(nn - 0.5)); out.push({ n: nn, M: ML(nn), st: d < 0 }); } prev = v; }
    return out;
  }

  /* 运动方程一直从"现在的转速"接着算：换电机、拖负载、给扰动都不重来，全部画在同一张记录纸上 */
  const J = 0.6, kJ = 60 / (2 * Math.PI) / J, tall = () => innerWidth > 860 ? 370 : 300;
  const near = () => X.findIndex(x => Math.abs(x.n - spd) < 8);
  const rec = U.recorder(document.getElementById('p5b'), {
    T: 15, h: tall, chans: [{ y: 'n / (r/min)', r: () => [0, 1700], c: 'gold', d: v => v.toFixed(0) }],
    read: () => [spd],
    step: h => { const a = kJ * g(spd); spd = Math.max(0, Math.min(1700, spd + a * h)); return spd === 0 || spd === 1700 ? 0 : Math.abs(a); },
    result: () => {
      const j = near(), v = (j >= 0 ? X[j].n : spd).toFixed(0); if (j >= 0) { sel = j; spd = X[j].n; } buttons();
      return spd === 0 ? $t('停转（堵转）') : j >= 0 && !X[j].st ? $t('刚好平衡，但一碰就跑') : Math.abs(from - spd) < 8 ? $t`回到 ${v} r/min` : $t`稳定在 ${v} r/min`;
    },
    change: () => { pa.redraw(); info(); },
    reset: start
  });
  const refs = () => rec.ref([X.map(x => ({ v: x.n, st: x.st }))]);
  function change(key, label) { from = spd; X = cross(); sel = Math.max(0, Math.min(sel, X.length - 1)); refs(); buttons(); rec.op(key, label); }
  function put() { rec.lift(); from = -1; spd = X.length ? X[sel].n : 0; rec.op(null, X.length ? $t`放到交点 ${sel + 1}（${spd.toFixed(0)} r/min）` : $t('从静止开始')); }
  function start() { X = cross(); sel = Math.max(0, Math.min(sel, X.length - 1)); refs(); buttons(); put(); }

  function buttons() {
    const el = document.getElementById('b5'), i = [...el.children].indexOf(document.activeElement);
    el.innerHTML = X.map((x, j) => $t`<button type="button" data-s="${j}" aria-pressed="${j === sel}">交点 ${j + 1}：${x.n.toFixed(0)} r/min（${x.st ? $t('稳定') : $t('不稳定')}）</button>`).join('') +
      (X.length ? $t(`<button type="button" data-p="1">给一个扰动 +80 r/min</button><button type="button" data-p="-1">给一个扰动 −80 r/min</button>`) : '');
    if (i >= 0 && el.children[i]) el.children[i].focus();
  }
  document.getElementById('b5').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || rec.busy()) return;
    if (b.dataset.s != null) { sel = +b.dataset.s; buttons(); put(); return; }
    from = spd; spd = Math.max(0, spd + 80 * b.dataset.p); rec.op(null, b.dataset.p > 0 ? $t('扰动 +80 r/min') : $t('扰动 −80 r/min'));
  });

  /* 两张图共用同一根转速轴（高度、上下边距都一样），金点和记录笔永远在同一高度 */
  const pa = U.canvas(document.getElementById('p5a'), tall, o => {
    const ctx = o.ctx, box = { x: 50, y: 24, w: o.w - 62, h: o.h - 50 };
    const F = U.frame(ctx, box, { xr: [0, 160], yr: [0, 1700], xlabel: 'M / N·m', ylabel: 'n / (r/min)' });
    const pm = [], pl = [];
    for (let n = 0; n <= 1700; n += 4) { pm.push([MM(n), n]); pl.push([ML(n), n]); }
    F.clip(); U.path(ctx, F, pm, C.red, 2.6); U.path(ctx, F, pl, C.ink, 2.6);
    X.forEach((x, j) => {
      ctx.save(); ctx.beginPath(); ctx.arc(F.X(x.M), F.Y(x.n), j === sel ? 8 : 6, 0, 7);
      if (x.st) { ctx.fillStyle = C.blue; ctx.fill(); } else { ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.blue; ctx.stroke(); }
      ctx.restore();
      U.text(ctx, String(j + 1), F.X(x.M) + 12, F.Y(x.n) - 10, C.blue, 'left', 13, 800);
    });
    /* 金色横线从负载曲线画到电机曲线，长度就是转矩差 */
    const lim = v => Math.max(0, Math.min(160, v)), a = lim(MM(spd)), b = lim(ML(spd)), d = g(spd);
    if (Math.abs(d) > 1 && (spd > 0 || d > 0)) {
      U.path(ctx, F, [[b, spd], [a, spd]], C.gold, 5);
      U.text(ctx, (d > 0 ? '+' : '−') + Math.abs(d).toFixed(0) + ' N·m', F.X((a + b) / 2), F.Y(spd) - 14, C.gold, 'center', 13, 800);
    }
    U.dot(ctx, F, a, spd, C.gold, 7);
    F.unclip();
    U.text(ctx, '电机', F.X(Math.min(150, MM(300))) - 6, F.Y(300), C.red, 'right', 13, 700);
  });
  let sig = '';
  function info() {
    const x = X[sel], s = [mot, load, sa.ML, sa.u, sel, rec.live, spd === 0].join(); if (s === sig) return; sig = s;
    U.stats(document.getElementById('r5a'), X.length ? [
      { v: $t`${X.length} 个`, l: '交点数' },
      { v: x.n.toFixed(0) + ' r/min', l: '所选交点转速' },
      { v: x.M.toFixed(1) + ' N·m', l: '所选交点转矩' },
      { v: x.st ? $t('稳定', 'c5') : $t('不稳定', 'c5'), l: 'dMM/dn < dML/dn ?', cls: x.st ? 'ok' : 'hot' },
      { v: rec.live ? '转速正在变' : spd === 0 ? '停转（堵转）' : x.st ? '稳住了' : '平衡，但一碰就跑', l: '现在的状态', cls: rec.live ? '' : spd > 0 && x.st ? 'ok' : 'hot' }
    ] : [{ v: '没有交点', l: g(10) < 0 ? '电机转矩始终小于负载：拖不动' : '电机转矩始终大于负载', cls: 'hot' }]);
  }
  App.anim('ch5', dt => rec.run(dt));
  start();

  /* ---- gear ---- */
  const sb = U.controls(document.getElementById('c5b'), 'c5b', [
    { k: 'i', label: '传动比 i', min: 1, max: 40, log: true, v: 4, fmt: v => v.toFixed(1) },
    { k: 'JL', label: '负载惯量 J<sub>L</sub>', min: 0.05, max: 5, log: true, v: 1, fmt: v => v.toFixed(2) + ' kg·m²' },
    { k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 0, max: 200, step: 5, v: 0, fmt: v => v + ' N·m' }
  ], () => pc.redraw());
  const JM = 0.01, MMax = 20, eta = 0.95;
  const eps = i => (MMax - sb.ML / (i * eta)) / (JM + sb.JL / (i * i)) / i;
  const pc = U.canvas(document.getElementById('p5c'), w => Math.max(220, Math.min(280, w * 0.3)), o => {
    const ctx = o.ctx, box = { x: 56, y: 14, w: o.w - 68, h: o.h - 40 };
    let best = 1, bv = -1e9; const p = [];
    for (let e = 0; e <= Math.log10(40) + 1e-9; e += 0.005) { const i = Math.pow(10, e), v = eps(i); p.push([i, v]); if (v > bv) { bv = v; best = i; } }
    const ym = U.nice(Math.max(bv, 1) * 1.15);
    const F = U.frame(ctx, box, { xr: [1, 40], yr: [Math.min(0, -ym * 0.1), ym], xlog: true, xticks: [1, 2, 5, 10, 20, 40], fx: v => String(v), xlabel: 'i', ylabel: 'ε_L / (rad/s²)', axes0: true });
    F.clip(); U.path(ctx, F, p, C.blue, 2.6); U.vline(ctx, F, best, C.mut, [4, 4]); F.unclip();
    U.dot(ctx, F, sb.i, eps(sb.i), C.red, 7); U.dot(ctx, F, best, bv, C.blue, 5);
    U.text(ctx, $t`最佳 i ≈ ${best.toFixed(1)}`, F.X(best) + 6, box.y + 12, C.blue, 'left', 13, 700);
    const v = eps(sb.i);
    U.stats(document.getElementById('r5b'), [
      { v: (sb.JL / sb.i ** 2).toFixed(3) + ' kg·m²', l: '负载惯量折算 JL/i²' },
      { v: (sb.ML / (sb.i * eta)).toFixed(1) + ' N·m', l: '负载转矩折算 ML/(iη)' },
      { v: v > 0 ? v.toFixed(1) : '拖不动', l: '负载角加速度 rad/s²', cls: v > 0 ? 'ok' : 'hot' },
      { v: best.toFixed(1), l: '最佳传动比（数值）' },
      { v: Math.sqrt(sb.JL / JM).toFixed(1), l: '惯量匹配 √(JL/JM)' }
    ]);
  });

  U.quiz(document.getElementById('q5'), [
    { q: '电机转矩恰好等于负载转矩时，电机会怎样？', o: ['停止转动', '保持当前转速不变', '慢慢减速', $t('越转越快', 'c5')], a: 1, why: ['J·dω/dt = 0，转速不变。它可以停着，也可以高速转着，取决于此刻的转速。', '劲一样大，快慢就不变。停着的会一直停着，转着的会照原样转。'] },
    { q: '一个速度点被推快一点后，什么情况下它算稳？', o: ['阻力这时比劲大，会被拉回来', '劲这时比阻力大', '只要两条线交叉就算稳'], a: 0, why: '转快了以后阻力占上风，速度就往回落；劲占上风就越跑越快。两条线交叉还不够。' },
    { q: '吊车下放重物、转速恒定时，电机处于什么状态？', o: ['电动状态，第 I 象限', '制动状态，转矩与转速方向相反', '空载状态，不出力', '电机转矩为零'], a: 1, why: '位能负载拖着电机反向转，电机转矩仍朝"提升"方向，与转速反向：制动运行（第 IV 象限），能量从重物流回电机。', hard: true },
    { q: '工作点静态稳定的条件是？', o: ['dM_M/dn < dM_L/dn', 'dM_M/dn > dM_L/dn', 'M_M > M_L', '电机特性是直线'], a: 0, why: '转速升高时，电机转矩要比负载转矩下降得更快（或上升得更慢），多出来的减速转矩才会把转速拉回去。', hard: true }
  ]);
});
