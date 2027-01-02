/* 3D stories for the motor chapters: DC motor, rotating field, induction motor, PMSM */
(function () {
  const PI = Math.PI, TAU = 2 * PI;
  const L = 2.4, ZF = L / 2 + 0.06;
  const PH = { h: [0xc07a3a, 0xe8eef6, 0x8f99a6], s: [0x9a5a22, 0x2b2b2b, 0x8a8a8a] };
  const lbl = (h, s) => ({ h, s: s || h });

  /* ---------- shared: three-phase stator with coils and current flow ---------- */
  function stator(W, o) {
    const T = W.T, g = new T.Group(); W.scene.add(g);
    const iron = W.ring(2.2, 3.2, L, 0x8d96a3, 0.22); g.add(iron);
    let coils = [], flows = [], p = 0;
    function build(pp) {
      coils.forEach(c => g.remove(c)); flows.forEach(f => { f.group.parent && f.group.parent.remove(f.group); W.fields.splice(W.fields.indexOf(f), 1); });
      coils = []; flows = []; p = pp;
      for (let k = 0; k < 3; k++) {
        const mat = W.mat(PH.h[k], { emissive: PH.h[k], emissiveIntensity: 0.0, roughness: 0.4 });
        const paths = [];
        for (let m = 0; m < 2 * p; m += 2) {
          const a1 = (PI / 2 + m * PI) / p + k * (TAU / 3) / p, a2 = (PI / 2 + (m + 1) * PI) / p + k * (TAU / 3) / p, rc = 2.38 + 0.0 * k;
          [a1, a2].forEach(a => { const b = new T.Mesh(new T.BoxGeometry(0.2, 0.2, L), mat); b.position.set(rc * Math.cos(a), rc * Math.sin(a), 0); b.rotation.z = a; g.add(b); coils.push(b); });
          const re = 2.38 + 0.13 * k, bulge = 0.22 + 0.1 * k;
          const arc = (z, from, to) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = from + (to - from) * i / 24; pts.push([re * Math.cos(a), re * Math.sin(a), z + Math.sign(z) * bulge * Math.sin(PI * i / 24)]); } return pts; };
          const front = arc(L / 2, a1, a2), back = arc(-L / 2, a2, a1 + (a1 < a2 ? 0 : 0));
          [front, back].forEach(pts => { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))); const m3 = new T.Mesh(new T.TubeGeometry(c, 32, 0.07, 6, false), mat); g.add(m3); coils.push(m3); });
          const r1 = [rc * Math.cos(a1), rc * Math.sin(a1)], r2 = [rc * Math.cos(a2), rc * Math.sin(a2)];
          paths.push([[r1[0], r1[1], -L / 2], [r1[0], r1[1], L / 2]].concat(front, [[r2[0], r2[1], L / 2], [r2[0], r2[1], -L / 2]], back));
        }
        coils.push({ isMat: true, mat, k });
        const f = W.flow({ per: 2.4, color: 0xffd166, soft: 0xff8a00, size: 0.05, lines: false, speed: 1.4, parent: g });
        f.set(paths); flows.push(f);
      }
    }
    build(o.p || 1);
    const S = { group: g, iron };
    S.setP = pp => { if (pp !== p) build(pp); };
    S.set = (i) => { flows.forEach((f, k) => f.amp(i[k])); coils.filter(c => c.isMat).forEach(c => c.mat.emissiveIntensity = 0.55 * Math.min(1, Math.abs(i[c.k]))); };
    S.skin = m => coils.filter(c => c.isMat).forEach(c => { const col = (m === 'soft' ? PH.s : PH.h)[c.k]; c.mat.color.set(col); c.mat.emissive.set(col); });
    S.axisLabels = (on) => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 / p; W.label('ax' + k, ['L1', 'L2', 'L3'][k] + (on === 'axis' ? $t(' 轴') : ''), [3.7 * Math.cos(a), 3.7 * Math.sin(a), ZF], 'ph' + k); } };
    return S;
  }
  const vec3 = (ia, ib, ic) => { let x = 0, y = 0; [ia, ib, ic].forEach((v, k) => { x += v * Math.cos(k * TAU / 3); y += v * Math.sin(k * TAU / 3); }); return [x, y]; };
  const hudRows = rows => '<table>' + rows.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td>${r[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, r[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     DC MOTOR
     ===================================================================== */
  M3D.story('dc', {
    title: '直流电机是怎么转起来的',
    cam: { r: 13.5, th: 0.55, ph: 0.32 },
    steps: [
      { t: '定子磁场：磁感线从 N 极流向 S 极', cam: { r: 12.5, th: 0.15, ph: 0.15 },
        hard: '定子上两个磁极：左边 N、右边 S。磁感线从 N 极出发，穿过气隙和转子，进入 S 极，再经过外圈的铁轭绕回 N 极，构成闭合回路。流动的小箭头就是磁感线的方向，越密的地方磁场越强。',
        soft: '把磁场想成一股看不见的<b>水流</b>：从 N 极"涌出"，穿过中间的空腔，流进 S 极，再从外圈的铁壳绕回来，永远是一个闭合的圈。小水珠流得越密，"水压"（磁场）越大。',
        mis: '磁感线不是真实存在的线，是用来表示磁场方向和强弱的画法；也不会在 S 极"终止"，而是在铁里继续绕回来。' },
      { t: '通电导线在磁场里受力', cam: { r: 9.5, th: 0.05, ph: 0.08 }, ctl: [{ k: 'I', label: '导线电流 I', min: -1, max: 1, step: 0.05, v: 0.8, fmt: v => (v > 0 ? $t('朝你 ⊙ ') : v < 0 ? $t('离开你 ⊗ ') : '') + Math.abs(v).toFixed(2) }],
        hard: '中间放一根导线，电流朝向你（⊙）。导线自己的磁场是一圈圈的同心圆，和定子磁场叠加：上方两者反向、变稀，下方同向、变密。磁感线像被拉紧的橡皮筋，会把导线从密的一边推向稀的一边：<b>F = B·I·l</b>，方向由左手定则（或 F = I·l × B）给出。把电流拖到反方向，力也反向。',
        soft: '导线通电后，自己周围会转起一个小<b>漩涡</b>。漩涡和大水流同向的那一侧（这里是下方）水流更急、更挤，反向的那一侧（上方）水流变缓。挤的一侧把导线推向松的一侧：导线就被往上推了。电流反过来，漩涡反着转，推力也反过来。',
        mis: '力的方向既不沿磁感线，也不沿电流，而是同时垂直于两者。' },
      { t: '一个线圈：只会来回摆', cam: { r: 12, th: 0.45, ph: 0.3 },
        hard: '把导线弯成一个线圈，两条边电流方向相反，受力也相反，形成一对力偶，线圈开始转动。但线圈转过竖直位置后，力的方向不变、力臂却反了，力矩把它往回拉。没有换向，线圈只会在竖直位置附近来回摆，最后停在那里。力矩 τ ∝ cos θ。',
        soft: '两条边一个被往上推、一个被往下推，线圈就像被两只手拧着转起来。可是转过头以后，两只手还在原来的方向使劲，反而把它往回拧，于是线圈来回晃荡，最后停在中间。就像骑车时脚只朝一个方向踩，踏板转到最低点就踩不动了。',
        mis: '线圈停下的位置正好是力最大、力臂为零的位置，不是"没有力"。' },
      { t: '换向器：每转半圈把电流倒个方向', cam: { r: 11.5, th: 0.95, ph: 0.35 },
        hard: '在线圈后面加一个<b>换向器</b>（两片铜瓦）和一对固定的<b>电刷</b>。每转过半圈，铜瓦和电刷的接触对调，线圈里的电流方向随之反过来。于是靠近 N 极那一侧的导体，电流方向总是一样，力矩始终同向：τ ∝ |cos θ|，线圈可以连续旋转。看线圈里黄色的电流粒子：它们每半圈掉一次头。',
        soft: '换向器是一个会自己"换脚"的开关：每转半圈，把电流方向调个头。这样左右两只脚轮流踩下去，踏板就能一直往一个方向转。黄色小点是电流，注意它们每半圈就倒着走一次。',
        mis: '换向器改变的是线圈里的电流方向，电源送进来的仍然是直流。' },
      { t: '多个线圈：力矩变平稳', cam: { r: 11.5, th: 0.7, ph: 0.35 },
        hard: '只有一个线圈时，力矩在 0 和最大值之间大幅波动。实际电枢有很多个线圈，均匀分布在转子上，分别接到换向器的不同铜片上，轮流换向，合成力矩几乎恒定。读数表里可以看到力矩脉动从 100% 降到了约 8%。',
        soft: '一个人蹬车，力气一顿一顿的；四个人轮流蹬同一根轴，总有人正在用力，车就转得很平稳。',
        mis: '线圈多了，总力矩变大主要是因为导体多了；"平稳"则是因为它们错开了角度。' },
      { t: '反电动势：转得越快，电流越小', cam: { r: 12, th: 0.6, ph: 0.3 },
        hard: '转起来以后，导体切割磁感线，在线圈里感应出电动势 <b>E = kΦ·ω</b>，方向和外加电压相反。电枢电流 I = (U − E)/R：刚起动时 E = 0，电流最大；转速越高，E 越大，电流和力矩越小，直到力矩和摩擦、负载平衡。看读数表里的电流越来越小，黄色电流粒子越流越慢。',
        soft: '骑得越快，踏板就越往回顶你的脚（反电动势）。刚起步时踏板很轻，一脚就踩出很大的力；越骑越快，能"踩进去"的力越小，最后力气刚好抵住阻力，速度就稳定了。',
        mis: '反电动势不是坏事：正是它让电机自动限流，并把电能变成机械能（P = E·I）。' },
      { t: '自己调：电压、负载、磁通', cam: { r: 13, th: 0.55, ph: 0.32 },
        ctl: [{ k: 'U', label: '电枢电压 U', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' }, { k: 'ML', label: '负载转矩 M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 10, hard: true, fmt: v => v + ' N·m' }, { k: 'phi', label: '磁通 Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, hard: true, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: '这就是第 6 章那台电机（U<sub>N</sub> = 220 V，R<sub>A</sub> = 1 Ω，kΦ<sub>N</sub> = 1.4 V·s）。降电压：转速下降；加负载：电流变大、转速略降；减磁通：磁感线变稀（看定子），转速反而升高、同样负载下电流更大。为了看清楚，动画里的转动比真实转速放慢了约 40 倍。',
        soft: '电压是电池有多"足"，负载是坡有多陡，磁通是换档：磁感线水流变稀（换高速档）时，车转得更快，但同样的坡要费更大的力（电流）。动画转速比真实慢了约 40 倍。' }
    ],
    build(W, P) {
      const T = W.T, S = {};
      const yoke = W.ring(3.0, 3.6, L, 0x8d96a3, 0.35); W.add(yoke);
      const polN = W.sector(2.05, 3.0, PI - 0.95, PI + 0.95, L, 0xd94a4a, 0.85), polS = W.sector(2.05, 3.0, -0.95, 0.95, L, 0x3d7be0, 0.85);
      W.add(polN); W.add(polS);
      const field = W.field({ p: 1, Rb: 2.05, R1: 3.05, R2: 3.55, n: 7, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      /* armature */
      const arm = new T.Group(); W.add(arm);
      const core = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, L, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.25, depthWrite: false })); core.rotation.x = PI / 2; arm.add(core);
      const shaft = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, L + 2.6, 16), W.mat(0xaab2bd, { metalness: 0.7, roughness: 0.3 })); shaft.rotation.x = PI / 2; shaft.position.z = -0.6; arm.add(shaft);
      const copper = W.mat(0xd08a3c, { metalness: 0.5, roughness: 0.35, emissive: 0x000000 });
      const loops = [];
      function makeLoop(phase, withComm, n) {
        const hw = PI / 2 / n, gp = n > 1 ? 0.05 : 0.12;   /* 每个线圈两片铜瓦；n 个线圈就是 2n 片，正好排满一圈 */
        const g = new T.Group(); g.rotation.z = phase; arm.add(g);
        const a = 1.45, pts = [[a, 0, -L / 2 - 0.25], [a, 0, L / 2], [a * 0.7, 0, L / 2 + 0.35], [-a * 0.7, 0, L / 2 + 0.35], [-a, 0, L / 2], [-a, 0, -L / 2 - 0.25]];
        const curve = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), false, 'catmullrom', 0.1);
        g.add(new T.Mesh(new T.TubeGeometry(curve, 60, 0.09, 8, false), copper));
        const flow = W.flow({ per: 3, color: 0xffd166, soft: 0xff8a00, size: 0.055, lines: false, speed: 1.6, parent: g });
        const path = []; for (let i = 0; i <= 80; i++) { const v = curve.getPoint(i / 80); path.push([v.x, v.y, v.z]); }
        flow.set([path]);
        const lp = { g, flow, phase };
        if (withComm) {
          const cm = new T.Group(); cm.position.z = -L / 2 - 0.55; g.add(cm);
          [0, PI].forEach(a0 => { const s = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.5, 24, 1, false, a0 + PI / 2 - hw + gp, 2 * (hw - gp)), W.mat(0xc8873a, { metalness: 0.7, roughness: 0.3 })); s.rotation.x = PI / 2; cm.add(s); });
          lp.comm = cm;
        }
        loops.push(lp); return lp;
      }
      const brushes = new T.Group(); W.add(brushes);
      [1, -1].forEach(sg => { const b = new T.Mesh(new T.BoxGeometry(0.28, 0.3, 0.36), W.mat(0x2b2b2b)); b.position.set(sg * 0.62, 0, -L / 2 - 0.55); brushes.add(b); });
      /* single wire demo */
      const wire = new T.Group(); W.add(wire);
      const wm = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, L + 0.8, 16), copper); wm.rotation.x = PI / 2; wire.add(wm);
      const wflow = W.flow({ per: 3, color: 0xffd166, soft: 0xff8a00, size: 0.06, lines: false, speed: 1.6, parent: wire }); wflow.set([[[0, 0, -L / 2 - 0.4], [0, 0, L / 2 + 0.4]]]);
      const traced = W.flow({ per: 1.0, size: 0.045, color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const fA = W.arrow(0xff5a5a), fB = W.arrow(0xff5a5a);
      /* U = E + R·I 叠成一根柱子：蓝的反电动势长上来，红的（电流）就被挤短 */
      const CX = 4.5, CH = 4.2, pile = new T.Group(); W.add(pile); const slab = (c, w, d) => { const m = new T.Mesh(new T.BoxGeometry(w, 1, d), W.mat(c)); pile.add(m); return m; };
      const pE = slab(0x3d7be0, 0.6, 0.6), pI = slab(0xff4438, 0.6, 0.6), pU = new T.Mesh(new T.BoxGeometry(1.1, 0.07, 1.1), W.mat(0xffcc00)); pile.add(pU);
      const stack = (m, a, b) => { const lo = Math.min(a, b), h = Math.max(0.002, Math.abs(b - a)); m.scale.y = h; m.position.set(CX, -CH / 2 + lo + h / 2, 0); };
      let st = { s: 0, th: 0.35, w: 0, n: 1, comm: false, emf: false, I: 0 };
      let lastI = null;
      function traceWire(I) {
        const B = (x, y) => { const r2 = x * x + y * y + 0.02; return [1 - 0.55 * I * y / r2, 0.55 * I * x / r2]; };
        const lines = [];
        for (let y = -1.85; y <= 1.86; y += 0.33) { const x0 = -Math.sqrt(Math.max(0, 2.04 ** 2 - y * y)) + 0.02; const pts = M3D.trace(B, [x0, y], { h: 0.035, max: 400, box: [2.1, 2.1] }).filter(q => q[0] * q[0] + q[1] * q[1] < 2.06 ** 2); if (pts.length > 4) lines.push(pts.map(q => [q[0], q[1], ZF])); }
        if (Math.abs(I) > 0.15) [0.16, 0.3, 0.44].filter(r => r < 0.5 * Math.abs(I)).forEach(r => { const pts = M3D.trace(B, [0, r * Math.sign(I)], { h: 0.015, max: 1400 }); if (Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) < 0.05) lines.push(pts.map(q => [q[0], q[1], ZF])); });
        traced.set(lines);
      }
      S.step = (i, sd, P) => {
        const want = i >= 4 ? 4 : i >= 2 ? 1 : 0;
        if (loops.length !== want) while (loops.length) { const l = loops.pop(); arm.remove(l.g); W.fields.splice(W.fields.indexOf(l.flow), 1); }
        while (loops.length < want) makeLoop(loops.length * PI / 4, true, want);
        loops.forEach(l => l.comm && (l.comm.visible = i >= 3));
        brushes.visible = i >= 3;
        wire.visible = i === 1; traced.visible(i === 1); field.visible(i !== 1);
        arm.visible = i >= 2; fA.visible = fB.visible = false;
        st.comm = i >= 3; st.emf = i >= 5; st.n = want;
        if (i === 2) { st.th = 0.25; st.w = 0; }
        if (i === 3 || i === 4) { st.w = Math.max(st.w, 0.3); }
        if (i === 5) { st.w = 0; }
        lastI = null; pile.visible = st.emf;
        if (st.emf) { W.label('cU', lbl($t('电压 U'), $t('电池有多足')), [CX, CH / 2 + 0.4, 0], 'volt'); W.label('cE', lbl($t('反电动势 E'), $t('往回顶的力')), [CX + 1.1, 0, 0], 'blue'); W.label('cI', lbl($t('R·I：剩给电流的'), $t('能踩进去的力')), [CX + 1.1, 1, 0], 'red'); }
        W.label('N', lbl($t('N 极'), $t('N 极（水流出口）')), [-2.6, 0, ZF + 0.1], 'red');
        W.label('S', lbl($t('S 极'), $t('S 极（水流入口）')), [2.6, 0, ZF + 0.1], 'blue');
        if (i === 0) { W.label('B', lbl($t('磁感线 B'), $t('磁力"水流"')), [0, 1.2, ZF + 0.1], 'fl'); W.label('yk', lbl($t('铁轭（磁路）'), $t('铁壳：水流回去的管道')), [0, 3.35, ZF + 0.1], 'dim'); }
        if (i === 1) { W.label('w', lbl($t('导线 ⊙'), $t('导线（电流朝你）')), [0.55, -0.35, ZF + 0.1], 'cur'); W.label('F', lbl($t('力 F'), $t('推力')), [0.25, 1.25, ZF + 0.1], 'force'); W.label('d', lbl($t('密：同向叠加'), $t('挤：水流更急')), [-1.1, -1.05, ZF + 0.1], 'dim'); W.label('u', lbl($t('稀：反向抵消'), $t('松：水流变缓')), [-1.1, 1.05, ZF + 0.1], 'dim'); }
        if (i >= 3) W.label('cm', lbl($t('换向器 + 电刷'), $t('自动换向开关')), [0, -0.9, -L / 2 - 0.6], 'dim');
        if (i >= 2) W.label('ar', lbl($t('电枢线圈'), $t('线圈')), [0, 1.9, L / 2 + 0.5], 'dim');
      };
      S.update = (dt, P) => {
        if (wire.visible) {
          const I = P.I != null ? P.I : 0.8;
          if (I !== lastI) { traceWire(I); lastI = I; traced.skin(W.mode); }
          wflow.amp(I * 1.2); W.setArrow(fA, [0, 0, ZF + 0.05], [0, 1.3 * I, 0], 0.05);
          W.hud(hudRows([[$t('电流 I'), U.f(I, 2)], [$t('力 F = B·I·l'), (I > 0 ? $t('向上 ') : I < 0 ? $t('向下 ') : '') + Math.abs(I).toFixed(2)]]));
          return;
        }
        if (!arm.visible) { field.amp(1); W.hud(''); return; }
        let tau = 0, cur = [];
        if (!st.emf) {
          for (let k = 0; k < st.n; k++) { const th = st.th + k * PI / 4, c = Math.cos(th); const sgn = st.comm ? Math.sign(c) || 1 : 1; cur.push(sgn); tau += 1.0 * sgn * c; }
          const J = st.n > 1 ? 0.55 * st.n : 0.55, damp = st.comm ? 0.45 * st.n : 0.25;
          st.w += (tau * 1.0 - damp * st.w) / J * dt * 1.0; st.th += st.w * dt;
          const rip = st.n === 1 && st.comm ? 100 : st.n > 1 ? 8 : null;
          W.hud(hudRows([[$t('力矩 τ'), tau.toFixed(2), Math.abs(tau) / (st.n > 1 ? 3 : 1.1)], [$t('转速'), $t`${(st.w * 60 / TAU).toFixed(1)} r/min（动画）`], st.comm ? [$t('力矩脉动'), rip + ' %'] : [$t('换向器'), $t('没有', 's3d')]]));
          field.amp(1);
        } else {
          const U_ = P.U != null ? P.U : 220, ML = P.ML != null ? P.ML : 10, phi = P.phi != null ? P.phi : 1, k = 1.4 * phi, R = 1, Jr = 2.9;
          st.wr = st.wr || 0; if (st.w === 0) st.wr = 0;
          const E = k * st.wr, I = (U_ - E) / R, M = k * I, Ml = Math.abs(st.wr) < 0.5 && Math.abs(M) < ML ? M : ML * Math.sign(st.wr || M || 1);
          st.wr += (M - Ml - 0.01 * st.wr) / Jr * dt; if (st.wr < 0 && U_ >= 0 && M < ML) st.wr = 0;
          if (Math.abs(st.wr) < 0.5 && Math.abs(M) < ML) st.wr = 0;   /* 静摩擦：带不动就停住，不许慢慢爬 */
          st.w = st.wr / 40 + 1e-9; st.th += st.w * dt;
          for (let k2 = 0; k2 < st.n; k2++) cur.push(Math.sign(Math.cos(st.th + k2 * PI / 4)) * 3 * Math.tanh(I / 45));   /* 起动电流很大，粒子速度要压一压，否则每帧跳过一个间距，看着像倒流 */
          field.amp(phi);
          const yE = E / 220 * CH, yU = U_ / 220 * CH; stack(pE, 0, yE); stack(pI, yE, yU); pU.position.set(CX, -CH / 2 + yU, 0); pI.material.color.setHex(I < 0 ? 0x3fd47c : 0xff4438);
          if (W.labels.cE) { W.labels.cU.pos.y = -CH / 2 + Math.max(yU, yE) + 0.45; W.labels.cE.pos.y = -CH / 2 + yE / 2; W.labels.cI.pos.y = -CH / 2 + Math.min(CH - 0.35, (yE + yU) / 2); W.labels.cE.on = yE > 0.5; }
          W.hud(hudRows([[$t('电压 U'), U_.toFixed(0) + ' V', U_ / 220], [$t('反电动势 E'), E.toFixed(0) + ' V', E / 220], [$t('电流 I'), I.toFixed(1) + ' A', Math.abs(I) / 30], [$t('转速 n'), (st.wr * 60 / TAU).toFixed(0) + ' r/min', st.wr * 60 / TAU / 3000], [$t('转矩 M'), M.toFixed(1) + ' N·m', Math.abs(M) / 40]]));
        }
        arm.rotation.z = 0;
        loops.forEach((l, k) => { l.g.rotation.z = st.th + k * PI / 4; l.flow.amp(cur[k] != null ? cur[k] * 1.1 : 0); });
        if (st.n === 1) {
          const th = st.th, a = 1.45, c = cur[0] || 0;
          const p1 = [a * Math.cos(th), a * Math.sin(th)], p2 = [-p1[0], -p1[1]];
          const side1Cur = c * Math.sign(Math.cos(0)); /* side at angle th carries +z when c>0 */
          W.setArrow(fA, [p1[0], p1[1], ZF + 0.05], [0, 1.0 * side1Cur, 0], 0.05); W.setArrow(fB, [p2[0], p2[1], ZF + 0.05], [0, -1.0 * side1Cur, 0], 0.05);
        } else { fA.visible = fB.visible = false; }
      };
      S.skin = m => { traced.skin(m); };
      return S;
    }
  });

  /* =====================================================================
     ROTATING FIELD
     ===================================================================== */
  M3D.story('rf', {
    title: '三个线圈怎么合成旋转磁场',
    cam: { r: 13, th: 0.45, ph: 0.35 },
    steps: [
      { t: '定子上的三相绕组', hard: '定子铁芯（半透明灰色）里嵌着三组线圈 L1、L2、L3（棕、黑、灰，德国导线色），在空间上相隔 120°。每组线圈有两条边：一条电流向外、一条向里，在端部用弧形连起来。现在还没通电。', soft: '外面的圆环是电机的"外壳"（定子），里面嵌着三组线圈，就像体育场里分成三个区的三排观众，每排相隔三分之一圈坐着。' },
      { t: '只给 L1 通交流电：磁场在"呼吸"', ctl: [{ k: 'sp', label: '速度', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: '只有 L1 通 50 Hz 交流电（动画放慢）。磁感线始终沿 L1 的轴线方向，只是强弱和方向随电流一正一负地变化：这叫<b>脉振磁场</b>。磁场每反向一次，中间的小磁针就掉一次头，再掉回来：来回摆，转不起来。',
        soft: '只有一排观众在站起、坐下。"浪"只在原地一涨一落，不会绕着体育场跑。中间的小磁针被拽过来、拽过去，就是转不起来。', mis: '脉振磁场可以看成两个大小相同、反向旋转的磁场之和，所以单相电机没有起动转矩。' },
      { t: '三相一起通电：磁场转起来了', ctl: [{ k: 'sp', label: '速度', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: '三组线圈通入相位依次落后 120° 的三相电流。每组线圈自己的磁场仍然只是脉振，但三者叠加后，磁感线的整体形状保持不变，绕着轴线匀速旋转：这就是<b>旋转磁场</b>，幅值为单相的 1.5 倍。小磁针被它牵着转。',
        soft: '三排观众按顺序站起来：先第一排、再第二排、再第三排。每个人都没离开座位，可是"人浪"开始绕圈跑了！小磁针就像在浪上冲浪，被一路带着转。', mis: '定子线圈一动不动，转的是磁场的分布。' },
      { t: '三个箭头合成一个', ctl: [{ k: 'sp', label: '速度', min: 0.05, max: 1, step: 0.05, v: 0.2, fmt: v => v.toFixed(2) }],
        hard: '彩色箭头是每一相线圈的磁动势，沿各自的轴线伸缩；红色箭头是三者之和。三个伸缩的箭头相加，得到一个长度不变、匀速旋转的箭头：这就是本章下面 Clarke 变换和第 4 章空间矢量的几何意义。',
        soft: '三个彩色箭头是三排观众"站起来的高度"，红箭头是人浪的位置。每个彩色箭头只会伸缩，加起来的红箭头却在一圈圈地转。' },
      { t: '对调两相：反着转', ctl: [{ k: 'sp', label: '速度', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: '把 L2 和 L3 的电流对调（相序变成 L1–L3–L2），磁场就反向旋转。实际接线中，电机反转只需要对调任意两根电源线。',
        soft: '让观众按相反的顺序站起来，人浪就倒着跑。所以要电机反转，只要随便换两根线。' },
      { t: '四极电机：磁场转得慢一半', ctl: [{ k: 'sp', label: '速度', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: '每相用两组线圈（共 12 条边），磁场变成 N–S–N–S 四个极。电流变化一个周期，磁场只转半圈：<b>n<sub>s</sub> = 60·f/p</b>，50 Hz 时两极 3000 r/min、四极 1500 r/min。',
        soft: '体育场里有两个人浪同时跑（四个极）。观众站起坐下的节奏不变，但每个浪只需要跑半圈就"接上"下一个，所以看起来转得慢了一半。' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let th = 0, p = 1, rev = false, mode = 'off', needle = 0, nw = 0;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      let field2 = null;
      const ng = new T.Group(); W.add(ng); ng.position.z = 0.2;
      const nN = new T.Mesh(new T.ConeGeometry(0.22, 1.2, 4), W.mat(0xd94a4a)); nN.rotation.z = -PI / 2; nN.position.x = 0.6; ng.add(nN);
      const nS = new T.Mesh(new T.ConeGeometry(0.22, 1.2, 4), W.mat(0xe8e8e8)); nS.rotation.z = PI / 2; nS.position.x = -0.6; ng.add(nS);
      ng.add(new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.5, 12), W.mat(0x444444)).rotateX(PI / 2));
      const arrows = [0, 1, 2].map(k => W.arrow(PH.h[k])), res = W.arrow(0xff4040);
      S.step = (i, sd) => {
        mode = ['off', 'one', 'three', 'arrows', 'rev', 'p2'][i]; rev = i === 4;
        th = needle = nw = 0;   /* 每步都从磁场和磁针对齐的位置开始 */
        const pp = i === 5 ? 2 : 1;
        if (pp !== p) { p = pp; st.setP(p); if (field2) { field2.visible(false); } }
        if (p === 2) { if (!field2) field2 = W.field({ p: 2, Rb: 2.18, R1: 2.55, R2: 3.15, n: 4, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 }); field2.skin(W.mode); field2.visible(true); field.visible(false); }
        else { field.visible(mode !== 'off'); if (field2) field2.visible(false); }
        ng.visible = p === 1;
        st.axisLabels(i === 3 ? 'axis' : '');
        if (i === 0) { W.label('st', lbl($t('定子铁芯'), $t('定子（外壳）')), [0, 3.5, ZF], 'dim'); }
        W.label('nd', lbl($t('小磁针'), $t('小磁针（冲浪板）')), [0, -0.55, ZF + 0.3], 'dim');
        if (p === 2) W.labels.nd.on = false;
      };
      S.update = (dt, P) => {
        const sp = P.sp != null ? P.sp : 0.35;
        th += dt * TAU * 0.5 * sp;
        const sg = rev ? -1 : 1;
        let i = [0, 0, 0];
        if (mode === 'one') i = [Math.cos(th), 0, 0];
        else if (mode !== 'off') i = [Math.cos(th), Math.cos(th - sg * TAU / 3), Math.cos(th + sg * TAU / 3)];
        st.set(i);
        const v = vec3(...i), mag = Math.hypot(v[0], v[1]);
        const f = p === 2 ? field2 : field;
        if (mode === 'one') { f.orient(0); f.amp(i[0]); }
        else if (mode !== 'off') { f.orient(sg * th / p); f.amp(mag / 1.5);   /* 用连续的角度：atan2 每圈回绕，除以 2 就会跳半圈 */ }
        /* 小磁针：力矩 = 磁矩 × 磁场，加阻尼。单相时磁场正好反向，磁针停在不稳定的平衡点上，
           加一点固定的横向偏磁（10 %，好比地磁），它才会翻身，而且来回都走同一侧，不会被带着转圈 */
        if (p === 1 && mode !== 'off' && dt > 0) {
          const bx = v[0], by = v[1] + (mode === 'one' ? 0.1 : 0), n = Math.ceil(dt / 0.002), h = dt / n;
          for (let j = 0; j < n; j++) { nw += (600 * (by * Math.cos(needle) - bx * Math.sin(needle)) - 34 * nw) * h; needle += nw * h; }
        }
        ng.rotation.z = needle;
        const show = mode === 'arrows';
        arrows.forEach((a, k) => { if (!show) { a.visible = false; return; } const ax = k * TAU / 3; W.setArrow(a, [0, 0, ZF + 0.25], [1.4 * i[k] * Math.cos(ax), 1.4 * i[k] * Math.sin(ax), 0], 0.05); });
        if (show) W.setArrow(res, [0, 0, ZF + 0.3], [1.4 * v[0], 1.4 * v[1], 0]); else res.visible = false;
        const rpm = p === 1 ? 3000 : 1500;
        W.hud(hudRows(mode === 'off' ? [[$t('电流'), $t('无')]] : [['i<sub>L1</sub>', U.f(i[0], 2), Math.abs(i[0])], ['i<sub>L2</sub>', U.f(i[1], 2), Math.abs(i[1])], ['i<sub>L3</sub>', U.f(i[2], 2), Math.abs(i[2])], [$t('合成幅值'), (mode === 'one' ? Math.abs(i[0]) : mag).toFixed(2)], mode === 'one' ? [$t('磁场'), $t('脉振，不转')] : [$t('同步转速（50 Hz）'), `${rpm} r/min${rev ? $t('，反转') : ''}`]]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     INDUCTION MOTOR
     ===================================================================== */
  M3D.story('im', {
    title: '鼠笼转子为什么会追着磁场跑',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: '鼠笼转子', hard: '转子由叠片铁芯和嵌在里面的<b>导条</b>组成，两端用<b>端环</b>把所有导条短接起来，样子像个松鼠笼。转子上没有任何外接电源，也没有电刷。', soft: '转子像一个"松鼠笼"：一圈铝条，两头焊在两个圆环上。它没有接任何电线，全靠外面的旋转磁场"吹"动它，就像风吹帆船。' },
      { t: '磁场转起来，先把转子卡住', hard: '定子产生旋转磁场，转子被卡住不动（s = 1）。磁感线扫过导条，在导条里感应出很大的电流（红：朝你，蓝：离开你，亮度表示大小）。电流在磁场里受力，产生起动转矩。看导条上的电流分布跟着磁场一起转。', soft: '风（旋转磁场）呼呼地吹，帆船（转子）被拴着不动。风和船的速度差最大，帆上的"风力"（导条电流）最猛。红蓝两种颜色是电流的方向。', mis: '起动时电流最大，但转矩不一定最大：转子电流此时大部分是无功的。' },
      { t: '松开：转子加速，转差变小', hard: '松开后转子加速，但永远追不上磁场：转速越接近同步转速，磁感线扫过导条越慢，感应电流越小，转矩越小。空载时转子停在略低于同步转速的地方。看读数表里的转差率 s。', soft: '解开缆绳，船被风推着越来越快。可船越快，和风的速度差越小，帆上的风力越弱，所以船永远比风慢一点点。', mis: '异步电机空载转速接近、但不等于同步转速。' },
      { t: '加负载：转差变大、电流变大', ctl: [{ k: 'ML', label: '负载转矩（相对额定）', min: 0, max: 3, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: '加负载后转子减速，转差变大，导条电流和转矩随之变大，直到电磁转矩等于负载转矩。转差率在额定负载时只有百分之几。负载超过最大转矩（这里约 2.5 倍额定）后，转矩反而下降，转子一路减速到停：<b>失速（Kippen）</b>。',
        soft: '船上装货越重，船就越慢，和风的差越大，帆上的力越大，刚好拉得动。装得太重（超过最大推力），船就被"压翻"，停下来了。' },
      { t: '拖到同步转速：没有电流，没有转矩', hard: '用外力把转子拖到正好同步转速（s = 0）。转子和磁场相对静止，磁感线不再扫过导条，导条里没有电流，也就没有转矩。这就是"异步"的含义：必须有转差才有转矩。', soft: '要是船和风一样快，帆上就感觉不到风，一点推力都没有了。' },
      { t: '比同步还快：变成发电机', hard: '用外力把转子拖得比同步转速还快（s &lt; 0）。导条反过来切割磁感线，电流方向反转（颜色对调），转矩方向和转速相反：电机在制动，把机械功率变成电能送回电网。风力发电机和电动车下坡回馈都是这个状态。', soft: '要是船被拖得比风还快，帆就被"反着吹"，变成一张刹车伞，把船的冲劲变成电送回去。' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let ths = 0, thr = 0, wr = 0, mode = 'off';
      const ws = TAU * 0.18;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const rot = new T.Group(); W.add(rot);
      const core = new T.Mesh(new T.CylinderGeometry(1.95, 1.95, L - 0.1, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.25, depthWrite: false })); core.rotation.x = PI / 2; rot.add(core);
      const NB = 14, bars = [], bflow = [];
      const ringM = W.mat(0xb8bec7, { metalness: 0.6, roughness: 0.35 });
      [-1, 1].forEach(s => { const r = new T.Mesh(new T.TorusGeometry(1.72, 0.12, 8, 48), ringM); r.position.z = s * (L / 2 + 0.02); rot.add(r); });
      for (let k = 0; k < NB; k++) {
        const a = k * TAU / NB, m = W.mat(0xb8bec7, { metalness: 0.5, roughness: 0.4, emissive: 0x000000 });
        const b = new T.Mesh(new T.BoxGeometry(0.16, 0.16, L + 0.1), m); b.position.set(1.72 * Math.cos(a), 1.72 * Math.sin(a), 0); b.rotation.z = a; rot.add(b); bars.push({ m, a });
        const f = W.flow({ per: 2.6, color: 0xffd166, soft: 0xff8a00, size: 0.045, lines: false, speed: 1.4, parent: rot });
        f.set([[[1.72 * Math.cos(a), 1.72 * Math.sin(a), -L / 2], [1.72 * Math.cos(a), 1.72 * Math.sin(a), L / 2]]]); bflow.push(f);
      }
      const mk = new T.Mesh(new T.BoxGeometry(0.5, 0.18, 0.1), W.mat(0xffcc00)); mk.position.set(1.2, 0, L / 2 + 0.02); rot.add(mk);
      /* 转差很小（额定时约 4%），只看两个转速看不出来：影子标记跟着磁场转，红色扇形是从这一步开始累计落后的角度，满一圈再从头来。绿色 = 领先 */
      const ZW = L / 2 + 0.14, fmk = new T.Mesh(new T.BoxGeometry(0.5, 0.18, 0.1), new T.MeshBasicMaterial({ color: 0x7cc4ff })); W.add(fmk);
      const late = W.wedge(0xff4438, 0.55, 1.45, 0.62), lead = W.wedge(0x3fd47c, 0.55, 1.45, 0.62); late.position.z = lead.position.z = ZW; let off0 = 0;
      const sK = 0.2, MK = 2.5, kl = s => Math.abs(s) < 1e-6 ? 0 : 2 * MK / (s / sK + sK / s);
      S.step = (i) => {
        mode = ['off', 'locked', 'free', 'load', 'sync', 'gen'][i];
        field.visible(mode !== 'off');
        if (mode === 'locked' || mode === 'free') wr = 0;
        if (mode === 'load') wr = ws * 0.998;   /* 从空载转速开始加负载；从静止起动的话，额定负载大于起动转矩，永远转不起来 */
        if (mode === 'sync') wr = ws; if (mode === 'gen') wr = ws * 1.12;
        off0 = ths - thr; if (mode === 'off') fmk.visible = late.visible = lead.visible = false; else W.label('late', lbl($t('落后磁场的角度'), $t('落后风多少')), [0, -0.98, ZW + 0.1], 'red');
        W.label('bar', lbl($t('导条'), $t('"帆"：铝条')), [1.95, 0.2, L / 2 + 0.3], 'dim'); W.labels.bar.obj = rot;
        W.label('ring', lbl($t('端环（短路环）'), $t('端环')), [0, -1.72, L / 2 + 0.35], 'dim'); W.labels.ring.obj = rot;
        if (mode !== 'off') W.label('fl', lbl($t('旋转磁场'), $t('旋转的"风"')), [0, 2.0, ZF + 0.2], 'fl');
      };
      S.update = (dt, P) => {
        if (mode === 'off') { st.set([0, 0, 0]); bars.forEach((b, k) => { b.m.emissive.set(0); bflow[k].amp(0); }); W.hud(hudRows([[$t('转子'), $t('没有外接电源')]])); thr += 0; rot.rotation.z = thr; return; }
        ths += ws * dt;
        st.set([Math.cos(ths), Math.cos(ths - TAU / 3), Math.cos(ths + TAU / 3)]);
        field.orient(ths); field.amp(1);
        let s = (ws - wr) / ws;
        const ML = mode === 'load' ? (P.ML != null ? P.ML : 1) : mode === 'free' ? 0.05 : 0;
        const M = kl(s);
        if (mode === 'free' || mode === 'load') { const Ml = Math.abs(wr) < 1e-3 && M < ML ? M : ML; wr += (M - Ml) / 6 * dt; if (wr < 0) wr = 0; }
        if (mode === 'sync') wr = ws; if (mode === 'gen') wr = ws * 1.12;
        s = (ws - wr) / ws;
        thr += wr * dt; rot.rotation.z = thr;
        const gone = ths - thr - off0, ang = gone % TAU; fmk.visible = true; fmk.position.set(1.2 * Math.cos(thr + gone), 1.2 * Math.sin(thr + gone), ZW); fmk.rotation.z = thr + gone;
        late.set(thr, thr + Math.max(0, ang)); lead.set(thr + Math.min(0, ang), thr);
        if (W.labels.late) { W.labels.late.on = Math.abs(ang) > 0.06; const lt = mode === 'gen' ? 1 : 0; if (W.labels.late.lt !== lt) { W.labels.late.lt = lt; if (lt) W.label('late', lbl($t('领先磁场的角度'), $t('领先风多少')), null, 'ok'); W.labels.late.lt = lt; W.labels.late.on = Math.abs(ang) > 0.06; } }
        /* 导条电流落后感应电动势 φ = atan(s/s_K)：电流分布在空间上落后磁场 φ 角，i·cosφ 正好是 Kloss 公式 */
        const lag = Math.atan(s / sK), amp = Math.abs(s) < 1e-4 ? 0 : (s / sK) / Math.sqrt(1 + (s / sK) ** 2);
        bars.forEach((b, k) => {
          const ang = b.a + thr, i = amp * Math.cos(ang - ths + lag);
          b.m.emissive.set(i > 0 ? 0xff3030 : 0x3070ff); b.m.emissiveIntensity = Math.min(1, Math.abs(i) * 1.3);
          bflow[k].amp(i * 1.4);
        });
        const Mnow = kl(s);
        const stall = mode === 'load' && wr < ws * 0.02 && ML > kl(s);
        W.hud(hudRows([[$t('磁场转速 n<sub>s</sub>'), '1500 r/min'], [$t('转子转速 n'), (1500 * wr / ws).toFixed(0) + ' r/min', wr / ws / 1.2], [$t('转差率 s'), (s * 100).toFixed(1) + ' %', Math.abs(s) / sK], [$t('转矩 M / M<sub>N</sub>'), U.f(Mnow, 2), Math.abs(Mnow) / 2.6], [$t('状态'), stall ? $t('失速（Kippen）') : s < -0.001 ? $t('发电') : Math.abs(s) < 0.001 ? $t('同步：无转矩') : s > 0.999 ? $t('堵转起动') : $t('电动')]]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     PMSM
     ===================================================================== */
  M3D.story('pm', {
    title: '永磁转子被旋转磁场牵着走',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: '永磁转子：转子自己就是一块磁铁', hard: '转子表面贴着永磁体，一半 N（红）一半 S（蓝）。定子不通电时，气隙里只有转子自己的磁场，磁感线从转子的 N 极出发，经定子铁芯回到 S 极，跟着转子一起转。', soft: '转子自己就是一块磁铁，它的磁力"水流"跟着它转。这是那条要被牵着走的"狗"。' },
      { t: '定子旋转磁场牵着转子同步转', hard: '定子通三相电流产生旋转磁场（金色箭头）。转子磁极（红色箭头）被它吸住，以完全相同的转速旋转：<b>同步</b>。空载时两个箭头几乎重合，磁感线表示两者合成的气隙磁场。', soft: '人（旋转磁场，金箭头）往前走，狗（转子，红箭头）被绳子牵着，跟着一样快地走。不拉货时，绳子几乎是直的。' },
      { t: '加负载：负载角 δ', ctl: [{ k: 'ML', label: '负载转矩 / 最大转矩', min: 0, max: 1.3, step: 0.02, v: 0.5, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: '加负载后，转子仍然同步旋转，但落后定子磁场一个角度 <b>δ</b>（负载角）。电磁转矩 M = M<sub>max</sub>·sin δ。负载越大 δ 越大；超过 δ = 90° 对应的最大转矩，转子就被甩掉：<b>失步</b>（看它一圈圈滑脱）。',
        soft: '狗拖的货越重，绳子被拉得越斜（负载角 δ）。斜到 90° 时拉力最大；货再重，狗就挣脱绳子落在后面，一圈圈地被甩开（失步）。', mis: '同步电机加负载后转速不变，变的是负载角。' },
      { t: 'dq 坐标：i<sub>q</sub> 出转矩', ctl: [{ k: 'iq', label: '交轴电流 i<sub>q</sub>', min: -1, max: 1, step: 0.05, v: 0.7, fmt: v => v.toFixed(2) }],
        hard: '用磁场定向控制时，逆变器根据转子位置，把定子电流矢量（金色）直接放到想要的位置。以转子磁极为 <b>d 轴</b>、垂直方向为 <b>q 轴</b>：电流放在 q 轴上时，每安培产生的转矩最大，M = 1.5·p·ψ<sub>PM</sub>·i<sub>q</sub>。拖动 i<sub>q</sub>，金箭头沿 q 轴伸缩；变负就是制动。',
        soft: '现在换成"聪明的牵狗人"：始终站在狗的正侧面拉（q 轴），一点力都不浪费在"往前推狗的鼻子"上。拉得越用力（i<sub>q</sub> 越大），拖得越重。' },
      { t: '弱磁：负 i<sub>d</sub> 抵消一部分磁铁', ctl: [{ k: 'iq', label: 'i<sub>q</sub>', min: 0, max: 1, step: 0.05, v: 0.5, hard: true, fmt: v => v.toFixed(2) }, { k: 'id', label: 'i<sub>d</sub>', min: -1, max: 0, step: 0.05, v: -0.6, fmt: v => v.toFixed(2) }],
        hard: '给一个负的 d 轴电流：定子磁场的这一部分和转子磁铁<b>反向</b>，合成的气隙磁链变小，磁感线变稀、变暗。端电压约为 ω·|ψ|，于是电机能在同样的电压下转得更快。代价是电流额度被 i<sub>d</sub> 占掉一部分，能出的转矩变小。',
        soft: '狗跑得太快，自己的冲劲（反电动势）太大，人的力气跟不上了。于是人往后拽一点绳子（负 i<sub>d</sub>），抵消一部分狗的冲劲，就能继续跟着跑得更快，只是能拉的货少了。' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let ths = 0, thr = 0, wr = 0, mode = 'mag';
      const ws = TAU * 0.16;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const rot = new T.Group(); W.add(rot);
      const core = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, L - 0.1, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.35 })); core.rotation.x = PI / 2; rot.add(core);
      const mN = W.sector(1.7, 1.98, -PI / 2 + 0.08, PI / 2 - 0.08, L - 0.1, 0xd94a4a, 0.9), mS = W.sector(1.7, 1.98, PI / 2 + 0.08, 3 * PI / 2 - 0.08, L - 0.1, 0x3d7be0, 0.9);
      rot.add(mN); rot.add(mS);
      const aR = W.arrow(0xff4a4a), aS = W.arrow(0xffc400), aQ = W.arrow(0x7cfc9a);
      const dq = new T.Group(); rot.add(dq);
      const lineM = new T.LineDashedMaterial({ color: 0xffffff, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.7 });
      [[1, 0], [0, 1]].forEach(d => { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(-2.6 * d[0], -2.6 * d[1], ZF + 0.15), new T.Vector3(2.6 * d[0], 2.6 * d[1], ZF + 0.15)]); const l = new T.Line(g, lineM); l.computeLineDistances(); dq.add(l); });
      const kL = 0.55, dw = W.wedge(0xffc400, 0.5, 1.35, 0.55); dw.position.z = ZF + 0.27;
      S.step = (i) => {
        mode = ['mag', 'sync', 'load', 'dq', 'fw'][i];
        if (mode === 'sync' || mode === 'load') { wr = ws; ths = thr; }
        dq.visible = mode === 'dq' || mode === 'fw';
        W.label('N', lbl('N', 'N'), [1.85, 0, L / 2 + 0.25], 'red'); W.labels.N.obj = rot;
        W.label('S', lbl('S', 'S'), [-1.85, 0, L / 2 + 0.25], 'blue'); W.labels.S.obj = rot;
        if (dq.visible) { W.label('d', 'd', [2.8, 0, ZF + 0.15], 'dl'); W.labels.d.obj = rot; W.label('q', 'q', [0, 2.8, ZF + 0.15], 'ql'); W.labels.q.obj = rot; }
      };
      S.update = (dt, P) => {
        let is = [0, 0];  /* stator current vector (stationary frame) normalized, |1| = full */
        let info = [];
        if (mode === 'mag') { thr += 0.25 * dt; st.set([0, 0, 0]); info = [[$t('定子电流'), $t('无')], [$t('气隙磁场'), $t('只有转子磁铁')]]; aS.visible = false; }
        else if (mode === 'sync' || mode === 'load') {
          ths += ws * dt;
          const ML = mode === 'load' ? (P.ML != null ? P.ML : 0.5) : 0;
          const d = ths - thr, M = Math.sin(d);
          wr += (M - ML - 0.9 * (wr - ws)) / 0.8 * dt; if (wr < 0) wr = 0; thr += wr * dt;
          is = [Math.cos(ths), Math.sin(ths)];
          const delta = ((d % TAU) + TAU) % TAU, dd = delta > PI ? delta - TAU : delta;
          const slip = Math.abs(wr - ws) > 0.05;
          if (mode === 'load') { dw.set(thr, thr + dd); dw.material.color.setHex(slip ? 0xff4438 : 0xffc400); }
          info = [[$t('定子磁场转速'), $t('同步')], [$t('转子'), slip ? $t('失步，在滑脱！') : $t('同步')], [$t('负载角 δ'), slip ? '—' : (dd * 180 / PI).toFixed(0) + '°', Math.abs(dd) / (PI / 2)], [$t('转矩 / 最大转矩'), U.f(M, 2), Math.abs(M)]];
          W.setArrow(aS, [0, 0, ZF + 0.3], [2.1 * Math.cos(ths), 2.1 * Math.sin(ths), 0]);
        } else {
          wr = ws; thr += wr * dt;
          const iq = P.iq != null ? P.iq : 0.7, id = mode === 'fw' ? (P.id != null ? P.id : -0.6) : 0;
          is = [id * Math.cos(thr) - iq * Math.sin(thr), id * Math.sin(thr) + iq * Math.cos(thr)];
          const psi = Math.hypot(1 + kL * id, kL * iq);
          info = [['i<sub>d</sub>', U.f(id, 2), Math.abs(id)], ['i<sub>q</sub>', U.f(iq, 2), Math.abs(iq)], [$t('转矩 ∝ ψ<sub>PM</sub>·i<sub>q</sub>'), U.f(iq, 2), Math.abs(iq)], [$t('气隙磁链 |ψ| / ψ<sub>PM</sub>'), psi.toFixed(2), psi / 1.2], [$t('电流幅值'), Math.hypot(id, iq).toFixed(2), Math.hypot(id, iq)]];
          W.setArrow(aS, [0, 0, ZF + 0.3], [2.1 * is[0], 2.1 * is[1], 0], 0.05);
          if (mode === 'fw') W.setArrow(aQ, [0, 0, ZF + 0.32], [2.1 * id * Math.cos(thr), 2.1 * id * Math.sin(thr), 0], 0.05); else aQ.visible = false;
        }
        if (mode !== 'fw') aQ.visible = false;
        if (mode !== 'load') dw.visible = false;
        rot.rotation.z = thr;
        /* three-phase currents from stator vector */
        const im = Math.hypot(is[0], is[1]), ia = Math.atan2(is[1], is[0]);
        st.set([im * Math.cos(ia), im * Math.cos(ia - TAU / 3), im * Math.cos(ia + TAU / 3)].map(x => x * (mode === 'mag' ? 0 : 1)));
        /* resultant air-gap flux = rotor magnet + kL * stator current */
        const fx = Math.cos(thr) + (mode === 'sync' || mode === 'load' ? 0.35 : kL) * is[0], fy = Math.sin(thr) + (mode === 'sync' || mode === 'load' ? 0.35 : kL) * is[1];
        field.orient(Math.atan2(fy, fx)); field.amp(Math.hypot(fx, fy) / 1.15);
        W.setArrow(aR, [0, 0, ZF + 0.28], [1.7 * Math.cos(thr), 1.7 * Math.sin(thr), 0]);
        W.hud(hudRows(info));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });
})();
