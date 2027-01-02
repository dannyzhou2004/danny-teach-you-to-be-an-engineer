/* 补充知识点（第四批）：V/f 控制、FOC 完整链路。依赖 extra.js 里的 X。 */

/* ===== V/f 控制：为什么电压要跟着频率走（第 9 章） ===== */
(function () {
  const UN = 1, FN = 50, K = 0.05;                     /* 以额定相电压为 1；额定电流下定子电阻压降 5 % */
  const Uf = (f, b) => f >= FN ? UN : UN * f / FN + b * UN * (1 - f / FN);
  const flux = (f, b, i) => Math.max(0, (Uf(f, b) - K * UN * i) / f) / ((UN - K * UN) / FN);
  window.VF = { Uf, flux };
  X.block('ch9', {
    id: 'x-vf', only: 'hard', title: 'V/f 控制：电压为什么要跟着频率走',
    why3: ['V/f 控制', ['前面把异步电机接在 50 Hz 电网上。可要用变频器调速，就要改频率；若只降频率、电压不变，电机的磁通会变成原来的好几倍，铁芯饱和、电流猛增。', '风吹得慢了（频率低），帆还是原来那么大，不调整就会被吹得太猛。'], ['磁通大致正比于 U/f：想保持磁通不变，电压要和频率按比例一起变（U/f = 常数）。频率很低时，定子电阻上的压降占比变大，磁通会偏小，所以要加"转矩提升"补一点电压。超过额定频率后电压不能再升，磁通反而变小（弱磁）。', '频率降一半，电压也降一半，帆的"力度"才一样。太慢时要多给一点，否则力气不够。'], ['日常：变频空调压缩机、洗衣机的简单变频<br>', '工厂／现场：风机水泵的变频器（最常用的就是 V/f）；调试时调"转矩提升"和"基频"']],
    how: '额定频率 50 Hz，U/f 保持不变。拖动"负载电流"和"转矩提升"，看各个频率下的磁通和最大转矩是额定的多少。曲线是磁通（相对于额定值），低于 1 就表示这个频率下电机"力不从心"。',
    ana: '风速降低，帆也要按同样的比例缩小，推力才不变。风太小时，船自己的摩擦占比变大，要多放一点帆，才补得回来。',
    html: p => $t`<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">电压 U（占额定值）</div><div class="plot" id="${p}a"></div></div><div><div class="cap">磁通 Φ（占额定值）= 最大转矩的平方根</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'i', label: '负载电流（占额定电流）', min: 0, max: 1.5, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'b', label: '转矩提升（低频时加的电压）', min: 0, max: 0.1, step: 0.005, v: 0, fmt: v => (v * 100).toFixed(1) + ' %' },
        { k: 'f', label: '运行频率', min: 2, max: 100, step: 1, v: 5, fmt: v => v + ' Hz' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.1], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'U / U_N' });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Uf(f, st.b)]); l.push([f, Uf(f, 0)]); }
        F.clip(); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.red, 2.6); F.unclip(); U.dot(ctx, F, st.f, Uf(st.f, st.b), C.gold, 6);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(200, Math.min(250, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 100], yr: [0, 1.4], xticks: [0, 25, 50, 75, 100], yticks: [0, 0.5, 1], xlabel: 'f / Hz', ylabel: 'Φ / ΦN' });
        const a = [], l = []; for (let f = 1; f <= 100; f++) { a.push([f, Math.min(1.4, flux(f, st.b, st.i))]); l.push([f, flux(f, 0, st.i)]); }
        F.clip(); U.hline(ctx, F, 1, C.mut, [6, 4]); U.path(ctx, F, l, C.mut, 2, [5, 4]); U.path(ctx, F, a, C.blue, 2.6); F.unclip(); U.dot(ctx, F, st.f, Math.min(1.4, flux(st.f, st.b, st.i)), C.gold, 6);
      });
      function draw() {
        const ph = flux(st.f, st.b, st.i);
        U.stats(document.getElementById(p + 's'), [{ l: '此频率下的电压', v: $t`${(Uf(st.f, st.b) * 230).toFixed(0)} V（相）` }, { l: '磁通', v: (ph * 100).toFixed(0) + ' %', cls: ph < 0.85 || ph > 1.15 ? 'bad' : '' }, { l: '最大转矩（≈ 磁通²）', v: (ph * ph * 100).toFixed(0) + ' %', cls: ph * ph < 0.7 ? 'bad' : '' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: '纯 V/f 控制（U 与 f 成正比，不加转矩提升），电机带额定电流，在 5 Hz 时磁通大约是额定值的多少？', opts: ['100 %，U/f 没变', '约 53 %', '约 10 %'], a: 1, why: '5 Hz 时电压只有 23 V，而定子电阻上的压降（额定电流下约 11.5 V）占了一半，真正建立磁通的电压只有约 11.5 V，磁通只有额定值的约 53 %，最大转矩只剩约 28 %。' },
    tr: [['负载电流 100 %，转矩提升 0，运行频率 5 Hz，读磁通', '磁通约 53 %，最大转矩约 28 %：低频带额定负载，电机很容易"拉不动"。'], ['把转矩提升加到 5 %', '磁通回到 100 %：额定电流时刚好补齐电阻压降。'], ['保持转矩提升 5 %，把负载电流拖到 0（空载）', '磁通升到约 153 %：补偿是按额定电流给的，空载时没有电阻压降，电压全用来建磁通，大大过磁（铁芯饱和、空载电流变大）。所以转矩提升不能随便加大。']],
    ex: ['5 Hz 要给多少电压？', '额定相电压 230 V、50 Hz，额定电流下定子电阻压降约 11.5 V。要在 5 Hz 带额定电流并保持磁通不变，电压要设多高？', ['纯比例：U = 230 × 5/50 = 23 V，扣掉定子电阻压降 11.5 V，剩下建立磁通的电压只有 11.5 V；额定时每赫兹对应 (230 − 11.5)/50 = 4.37 V，5 Hz 本应有 21.85 V，所以磁通只有 11.5/21.85 ≈ 53 %。', '要让磁通不变，需要 U = U_N·f/f_N + ΔU(1 − f/f_N) = 23 + 11.5 × 0.9 = 33.4 V。', '所以"转矩提升"相当于 33.4 − 23 = 10.4 V（约 4.5 % 的额定电压）。']]
  });
  X.mis('ch9', ['<b>误解：变频器降频率，电压就按比例降，磁通永远不变。</b>低频时定子电阻压降占比变大，磁通会偏小，要加转矩提升；超过额定频率后电压已到上限，磁通会按 1/f 变小。']);
  X.ref('ch9', '<b>新增：V/f 控制：</b>国内：陈伯时《电力拖动自动控制系统》异步电动机变压变频调速（恒压频比控制、低频补偿）；德国：Schröder《Elektrische Antriebe》U/f-Kennlinie 与 Spannungsanhebung；英美：Mohan《Electric Machines and Drives》constant volts/Hz control。');
})();

/* ===== FOC 一圈信号：从三相电流到 PWM（第 10 章） ===== */
(function () {
  const p4 = 4, psi = 0.1, Ld = 1e-3, Rs = 0.05, Ud = 300;
  const r3 = Math.sqrt(3), rad = Math.PI / 180;
  function foc(th, iq, n, id) {
    id = id || 0; const t = th * rad, c = Math.cos(t), s = Math.sin(t);
    const ia_a = id * c - iq * s, ib_a = id * s + iq * c;              /* 反 Park：i_α、i_β（稳态下实际电流 = 给定） */
    const ia = ia_a, ib = -ia_a / 2 + r3 / 2 * ib_a, ic = -ia - ib;
    const ial = ia, ibe = (ia + 2 * ib) / r3;                            /* Clarke */
    const d = ial * c + ibe * s, q = -ial * s + ibe * c;                 /* Park */
    const w = p4 * 2 * Math.PI * n / 60, ud = Rs * id - w * Ld * iq, uq = Rs * iq + w * (Ld * id + psi);
    const ua_ = ud * c - uq * s, ub_ = ud * s + uq * c;
    const ua = ua_, ub = -ua_ / 2 + r3 / 2 * ub_, uc = -ua - ub;
    const off = -(Math.max(ua, ub, uc) + Math.min(ua, ub, uc)) / 2;
    return { ia, ib, ic, ial, ibe, d, q, ud, uq, ual: ua_, ube: ub_, w, da: 0.5 + (ua + off) / Ud, db: 0.5 + (ub + off) / Ud, dc: 0.5 + (uc + off) / Ud, umax: Ud / r3 };
  }
  window.FOC = foc;
  const f = (v, d) => v.toFixed(d == null ? 1 : d).replace('-', '−');
  X.block('ch10', {
    id: 'x-foc', only: 'hard', title: 'FOC 一圈信号：从三相电流到 PWM，每一步在哪章讲过',
    why3: ['FOC 完整链路', ['前面分别讲了采样、Clarke/Park、电流环、SVPWM、逆变桥，可它们在控制器里是怎么串成一圈的？单独学每一块，却连不起来，就不知道"FOC"到底是什么。', '零件都认识了，可还不知道整台机器是怎么转起来的。'], ['FOC（磁场定向控制）就是把这些块接成一条流水线：测三相电流 → Clarke 变成 α、β → Park 用转子角度变成 d、q（交流变直流）→ 两个 PI 电流环算出 u_d、u_q → 反 Park → SVPWM 算出三相占空比 → 逆变桥。每 50–100 µs 转一圈。', '先把三个晃来晃去的量，变成两个不动的量。用"差多少补多少"去调，再变回去推电机。每一刻都这样做一遍。'], ['日常：电动汽车、变频空调的压缩机控制、无人机云台电机<br>', '工厂／现场：伺服驱动器、变频器的"矢量控制"模式；"自整定"就是在测这条链路里的电机参数']],
    how: '永磁同步电机（p = 4，ψ_PM = 0.1 V·s，L = 1 mH，R = 0.05 Ω，母线 300 V，i_d = 0）。拖 i_q 和转速，让转子角度自动转动：三相电流（上图）一直在晃，可 i_d、i_q（下图）纹丝不动。下面是这一圈里每一步的数值。',
    ana: '三个晃来晃去的量，换一个"和转子一起转的观察位置"来看，就变成两个纹丝不动的量。控制器只需要调这两个不动的量，再变回去给电机。',
    html: p => $t`<div class="ctls" id="${p}c"></div><div class="chips" id="${p}m"></div><div class="plot" id="${p}g"></div><div class="chain" id="${p}s"></div><div class="scroll"><table class="stack dev"><thead><tr><th>方式</th><th>要不要编码器</th><th>低速转矩</th><th>动态响应</th><th>典型场合</th></tr></thead><tbody><tr><td data-l="方式"><b>V/f（开环）</b></td><td data-l="要不要编码器">不要</td><td data-l="低速转矩">差，要靠转矩提升</td><td data-l="动态响应">慢</td><td data-l="典型场合">风机、水泵</td></tr><tr><td data-l="方式"><b>无传感器矢量</b></td><td data-l="要不要编码器">不要（靠电压电流估算）</td><td data-l="低速转矩">可到约 1–2 Hz，需要电机参数</td><td data-l="动态响应">较好</td><td data-l="典型场合">传送带、起重机</td></tr><tr><td data-l="方式"><b>闭环矢量 / 伺服 FOC</b></td><td data-l="要不要编码器">要（编码器或旋变）</td><td data-l="低速转矩">零速也能满转矩</td><td data-l="动态响应">最好</td><td data-l="典型场合">机床、机器人、电梯</td></tr></tbody></table></div>`,
    init: p => {
      let play = !App.reduced;
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'iq', label: 'i_q（转矩电流）', min: 0, max: 100, step: 1, v: 50, fmt: v => v + ' A' },
        { k: 'n', label: '转速', min: 0, max: 3000, step: 50, v: 1500, fmt: v => v + ' r/min' },
        { k: 'th', label: '转子电角度 θ', min: 0, max: 359, step: 0, v: 30, fmt: v => Math.round(v) + '°' }], redraw);
      U.chips(document.getElementById(p + 'm'), [{ k: 'a', label: '自动转动' }, { k: 'p', label: '停住' }], k => { play = k === 'a'; }, play ? 'a' : 'p');
      const C = U.C, cols = [C.red, C.blue, C.gold];
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(260, Math.min(340, w * 0.5)), o => {
        const ctx = o.ctx, hh = (o.h - 28) / 2, now = foc(st.th, st.iq, st.n);
        const rows = [{ yr: [-110, 110], l: $t('三相电流 / A'), yt: [-100, 0, 100] }, { yr: [-110, 110], l: $t('i_d、i_q / A'), yt: [-100, 0, 100] }];
        rows.forEach((r, k) => {
          const box = { x: 48, y: 8 + k * (hh + 12), w: o.w - 60, h: hh - 4 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: r.yt, noxlab: k === 0, axes0: true, ylabel: r.l });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 3) { const z = foc(t, st.iq, st.n); pts.push([t, [z.ia, z.ib, z.ic][j]]); } U.path(ctx, F, pts, cols[j], 2); });
          else { U.path(ctx, F, [[0, st.iq], [360, st.iq]], C.red, 2.8); U.path(ctx, F, [[0, 0], [360, 0]], C.blue, 2.8); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
          if (k === 0) { U.text(ctx, 'a', box.x + box.w - 50, box.y + 10, cols[0], 'left', 12, 800); U.text(ctx, 'b', box.x + box.w - 36, box.y + 10, cols[1], 'left', 12, 800); U.text(ctx, 'c', box.x + box.w - 22, box.y + 10, cols[2], 'left', 12, 800); }
          else { U.text(ctx, 'iq', box.x + box.w - 56, box.y + 10, C.red, 'left', 12, 800); U.text(ctx, 'id', box.x + box.w - 30, box.y + 10, C.blue, 'left', 12, 800); }
        });
      });
      const hsx = (h, s) => `<span class="hard">${h}</span><span class="soft">${s}</span>`;
      function redraw() {
        const z = foc(st.th, st.iq, st.n);
        const S = [
          [$t('① 测量 →'), $t('第 7 章 电流采样'), hsx($t`i<sub>a</sub> ${f(z.ia)}　i<sub>b</sub> ${f(z.ib)}　i<sub>c</sub> ${f(z.ic)} A`, $t('三个晃来晃去的量'))],
          ['② Clarke →', $t('第 8 章'), hsx($t`i<sub>α</sub> ${f(z.ial)}　i<sub>β</sub> ${f(z.ibe)} A`, $t('三合二：变成两个互相垂直的量'))],
          ['③ Park →', $t('第 8、10 章（要转子角度）'), hsx($t`i<sub>d</sub> ${f(z.d)}　i<sub>q</sub> ${f(z.q)} A（不动）`, $t('站到转子上看：变成两个纹丝不动的量'))],
          [$t('④ 两个电流 PI →'), $t('第 7 章'), hsx($t`u<sub>d</sub> ${f(z.ud)}　u<sub>q</sub> ${f(z.uq)} V（上限 ${f(z.umax, 0)} V）`, $t('差多少补多少，算出该给多大的"推力"'))],
          [$t('⑤ 反 Park →'), $t('第 8 章'), hsx($t`u<sub>α</sub> ${f(z.ual)}　u<sub>β</sub> ${f(z.ube)} V`, $t('换回固定的两个方向'))],
          ['⑥ SVPWM →', $t('第 4 章'), hsx($t`占空比 a ${f(z.da, 2)}　b ${f(z.db, 2)}　c ${f(z.dc, 2)}`, $t('算出三个阀门各开多久'))],
          [$t('⑦ 逆变桥 → 电机'), $t('第 4 章 整机图'), hsx($t('三相电压施加到电机，转子被拉动，转子角度又回到 ③'), $t('三通阀按这个比例开关，水车转起来'))]
        ];
        document.getElementById(p + 's').innerHTML = S.map(s => `<div><b>${s[0]}</b><small>${s[1]}</small>${s[2]}</div>`).join('');
        cv.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 60) % 360 }, true); redraw(); });
    },
    guess: { q: '转子在转，三相电流在不停地正弦变化。经过 Clarke 和 Park 变换后，稳态时的 i_d 和 i_q 是什么样？', opts: ['也是正弦', '不变的两个直流量', '是方波'], a: 1, why: 'Park 变换站在转子上看：转子转，电流矢量也同步转，相对转子来说就是不动的，i_d、i_q 变成直流量，才方便用 PI 调节（PI 对直流量没有稳态误差）。这就是 FOC 把"交流电机当直流电机控制"的诀窍。' },
    tr: [['i_q = 50 A，转速 1500 r/min，让 θ 自动转，看上下两张图', '上面三条正弦曲线不停地晃，下面 i_q 一直是 50 A、i_d 一直是 0：交流变成了直流。'], ['读第 ④ 步的 u_d、u_q', 'u_q ≈ 65.3 V，u_d ≈ −31.4 V（−ω·L·i_q）；合成电压约 72 V，小于 173 V 的上限，所以还有余量。'], ['把 i_q 拖到 100 A，转速拖到 3000 r/min', 'u_q ≈ 130.7 V，u_d ≈ −125.7 V，合成电压约 181 V，超过 173 V 的上限：已经到基速以上，必须弱磁（第 10 章前面）。']],
    ex: ['一圈信号里的数', '永磁同步电机：p = 4，ψ_PM = 0.1 V·s，L = 1 mH，R = 0.05 Ω，母线 300 V。稳态 i_d = 0，i_q = 50 A，转速 1500 r/min。求电角速度、u_d、u_q 和电压上限。', ['ω_e = p·2πn/60 = 4 × 157.08 = 628.3 rad/s。', 'u_q = R·i_q + ω_e·ψ_PM = 2.5 + 62.8 = 65.3 V；u_d = −ω_e·L·i_q = −31.4 V。', '|u| = √(65.3² + 31.4²) = 72.5 V；电压上限 U_d/√3 = 173 V（SVPWM），还有余量。']]
  });
  X.mis('ch10', ['<b>误解：FOC 是又一种新的电机。</b>FOC 是控制方法：把测量、坐标变换、电流环、PWM 接成一圈；它需要知道转子角度（编码器、旋变，或无传感器估算），所以传感器出问题，FOC 就会乱。']);
  X.ref('ch10', '<b>新增：矢量控制（FOC）完整链路：</b>国内：陈伯时《电力拖动自动控制系统》矢量控制系统；德国：Schröder《Regelung von Antriebssystemen》feldorientierte Regelung；英美：Mohan《Electric Machines and Drives》vector control；Krishnan《Electric Motor Drives》。');
})();
