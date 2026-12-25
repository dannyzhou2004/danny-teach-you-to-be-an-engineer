/* 3D board stories for the power-electronics chapters (voltage = height; soft skin = water pipes) */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  const CAM = { r: 13.5, th: 0.0, ph: 0.62, target: [0, 0.6, 0.6] };
  const VH = $t('<b>怎么看：</b>每根导线被抬到它的电压那么高（0 V 是半透明的参考面），导线下面的"墙"就是电压。黄色小球是电流，流得越快电流越大。');
  const VS = $t('<b>怎么看：</b>水管越高，水压越大。蓝色水珠是水流，流得越快，水越多。');

  /* =====================================================================
     ch0  RL + freewheeling diode
     ===================================================================== */
  M3D.story('rl', {
    title: '电感、开关和续流二极管', wide: 1.55, softHud: true, cam: CAM,
    steps: [
      { t: '电源、开关和电阻', hard: $t`${VH}<br>24 V 电源把左边那根导线抬高 24 V。开关合上时，电阻右端接地，电压在电阻上从 24 V 一路"滑"到 0：电阻就是一段斜坡。开关一断，电流立刻为零。开关每隔一会儿自动开合一次。`, soft: $t`${VS}<br>水泵把左边的水管压力抬到 24。阀门打开时，水顺着细管（电阻）从高处流到低处；阀门一关，水立刻停。` },
      { t: '加一个电感：电流慢慢涨', hard: '把电感串进去。合上开关的一瞬间，电流还是 0，电感两端承受全部电压（看它两端的高度差）；电流按 τ = L/R 慢慢上升，电感上的压降逐渐变小，电阻上的压降逐渐变大。为了看清楚，这里的时间常数是 1 秒，真实电路是毫秒级。', soft: '电感像一根很长、很重的水管：水柱有惯性。阀门一开，水柱要慢慢才能加速起来，所以流量是一点点涨上去的。', mis: '电感不"阻止"电流，只阻止电流<b>变化</b>。稳态时电感两端压差为零。' },
      { t: '断开开关：电压尖峰', fy: [-4.2, 2.2], hard: '电流还在流的时候断开开关。电感要维持电流，di/dt 极大，u = L·di/dt 让开关后面那个节点瞬间掉到几百伏以下（图上已经冲出刻度，变蓝），开关两端承受的电压远超电源电压，开关被击穿。这就是感性负载必须配续流二极管的原因。', soft: '水柱正冲着，突然把阀门关死：<b>水锤</b>！管子里的压力瞬间冲到极端，阀门会被砸坏。', mis: '尖峰的高低和电源电压无关，取决于电流被切断得有多快。' },
      { t: '加续流二极管：电流有路可走', hard: '在电感负载两端反并联一只二极管。开关断开时，电感电流改走二极管：开关后面的节点只降到 −0.7 V（二极管压降），电流按 τ 慢慢衰减，再也没有尖峰。看黄色小球在开关断开后改走竖着的那条二极管支路。', soft: '在阀门后面加一条装着<b>单向阀</b>的旁路。主阀一关，水柱就绕着旁路转圈，慢慢停下来，不会再砸阀门。' },
      { t: '快速开关：平均值', ctl: [{ k: 'D', label: '占空比 D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: '开关快速地开、关（周期远小于 τ）。电感来不及大幅改变电流，电流只是在平均值 D·U/R 附近小幅起伏（三角波），二极管和开关轮流接力。开关后面那个节点在 24 V 和 0 之间跳，它的<b>平均值</b>决定电流大小。这就是第 3 章降压斩波的雏形。', soft: '飞快地开关水龙头。长水柱来不及加速或减速，流量只是在平均值附近轻轻晃。龙头开着的时间比例越大，平均流量越大。' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.08, hMax: 4.2, y: [0, 2.2], Vref: 24, box: [-5, 5, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0.8, 1.5, 0.8, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2, -1.5]],
          sw: [[-0.6, -1.5, 2, -1.5], [0.8, -1.5, 0.8, -0.2]],
          m: [[3.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl($t('电源 24 V'), $t('水泵 24')), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'sw', pa: [-2, -1.5], pb: [-0.6, -1.5], lbl: lbl($t('开关 S'), $t('阀门')) },
          { id: 'D', type: 'D', a: 'g', b: 'sw', pa: [0.8, 1.0], pb: [0.8, -0.2], lbl: lbl($t('续流二极管'), $t('旁路单向阀')), lo: [0.9, 0] },
          { id: 'R', type: 'R', a: 'sw', b: 'm', pa: [2, -1.5], pb: [3.4, -1.5], lbl: lbl($t('电阻 R'), $t('细管 R')) },
          { id: 'L', type: 'L', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl($t('电感 L'), $t('长水管（有惯性）')), lo: [0.9, 0] },
          { id: 'Wb', type: 'W', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9] }
        ],
        flows: [
          { id: 'src', pts: [[0.8, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2, -1.5, 'v'], [-0.6, -1.5, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'dio', pts: [[0.8, 1.5, 'g'], [0.8, 1.0, 'g'], [0.8, -0.2, 'sw'], [0.8, -1.5, 'sw']] },
          { id: 'load', pts: [[0.8, -1.5, 'sw'], [2, -1.5, 'sw'], [3.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0.8, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'sw', h: '开关后', s: '阀后压力', at: [-0.1, -1.5] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, cfg = {}, hold = 0;
      const U0 = 24, R = 2, Lh = 2, Vav = 600;
      S.step = k => {
        st = k; t = 0; i = 0; hold = 0;
        cfg = { L: k >= 1, D: k >= 3 };
        B.show(['g', 'v', 'sw', 'm', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'load'].concat(cfg.D ? ['D', 'dio'] : []));
        B.labels(); W.label('ref', lbl($t('0 V 参考面'), $t('水平面（压力 0）')), [-4.6, 0.02, 2.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        let on;
        if (st === 0) on = (t % 3) < 1.6; else if (st === 1) on = true; else if (st === 2 || st === 3) on = (t % 5) < 3; else on = (t % 0.5) < (P.D || 0.5) * 0.5;
        let vsw = 0, iS = 0, iD = 0, spike = false;
        const n = 40, slow = !on && cfg.L && !cfg.D && i > 1e-4 ? 12 : 1, h = dt / n / slow;   /* 尖峰只有几十毫秒：放慢 12 倍才看得见 */
        t -= dt * (1 - 1 / slow);
        for (let j = 0; j < n; j++) {
          if (on) { vsw = U0; }
          else if (i > 1e-4) { if (cfg.D) vsw = -0.7; else if (cfg.L) { vsw = U0 - Vav; spike = true; } else vsw = 0; }
          else { vsw = 0; i = 0; }
          if (cfg.L) { i += (vsw - R * i) / Lh * h; if (!on && i < 0) i = 0; } else i = Math.max(0, vsw / R);
        }
        if (on) { iS = i; iD = 0; } else if (cfg.D && i > 1e-4) { iD = i; iS = 0; } else { iS = i; iD = 0; }
        if (spike) hold = 1.5; hold = Math.max(0, hold - dt);
        B.set({ g: 0, v: U0, sw: vsw, m: cfg.L ? vsw - R * i : 0 }, { src: iS / 12, dio: iD / 12, load: i / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([[$t('开关'), on ? $t('合上') : $t('断开')], [$t('电流 i'), i.toFixed(2) + ' A', i / 12], [$t('开关两端电压'), (U0 - vsw).toFixed(0) + ' V', Math.min(1, Math.abs(U0 - vsw) / 600)], hold > 0 ? ['⚠', $t('尖峰：开关被击穿')] : [$t('续流二极管'), cfg.D ? (iD > 0.01 ? $t('导通', 'p3d') : $t('截止')) : $t('没有')]]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch3  buck converter
     ===================================================================== */
  M3D.story('bk', {
    title: '降压斩波是怎么一步步长出来的', wide: 1.55, softHud: true, cam: { r: 16, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: '开关直接接负载：输出是方波', hard: $t`${VH}<br>48 V 电源经开关直接接负载电阻。开关合上，负载两端 48 V；断开，0 V。平均值是 D·48 V，但负载实际上承受的是忽高忽低的方波。`, soft: $t`${VS}<br>水塔经阀门直接通到用户。阀门一开一关，用户那里的水压忽而 48、忽而 0。` },
      { t: '串一个电感：关断时有尖峰', fy: [-4.2, 3.8], hard: '想把电流"抹平"，就串一个电感。可是开关一断，电感电流没处去，开关后面的节点被拽到负几百伏（冲出刻度），开关被击穿：和第 0 章一样。', soft: '加一根长水管让流量平稳。可阀门一关，又是水锤。' },
      { t: '加续流二极管：电流连续', hard: '加一只续流二极管（阳极接地）。开关断开时，电感电流从地经二极管继续流，开关节点只降到约 0 V。电感电流变成在平均值附近起伏的三角波。负载电压 = R·i，已经比方波平滑多了，但还在起伏。', soft: '加一条带单向阀的旁路：主阀关上时，水柱从低处的水池里"吸"水继续流。流量变成轻轻起伏的三角形。' },
      { t: '加输出电容：输出变平', hard: '在负载两端并一个电容。电感电流的交流分量流进电容，直流分量流过负载，输出电压几乎是一条水平线：U<sub>a</sub> ≈ D·U<sub>e</sub>。看电容支路里的小球来回流动，而负载支路的小球匀速流动。', soft: '在用户前面加一个<b>水箱</b>。水量有起伏时由水箱吞吐，用户那里的水压就几乎不动了。' },
      { t: '调占空比', ctl: [{ k: 'D', label: '占空比 D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }],
        hard: '拖动占空比：输出电压（负载那根导线的高度）跟着变成 D·U<sub>e</sub>。开关节点永远只在 48 V 和 0 V 之间跳，是电感和电容把它的平均值"取"了出来。', soft: '阀门开着的时间比例越大，水箱的水位（压力）就越高，正好是占空比 D × 48 V。' },
      { t: '负载变轻：电流断续', ctl: [{ k: 'D', label: '占空比 D', min: 0.1, max: 0.9, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }, { k: 'Rl', label: '负载电阻 R', min: 2, max: 40, step: 1, v: 30, fmt: v => v + ' Ω' }],
        hard: '把负载电阻调大（电流变小）。电感电流在每个周期里降到零并停住：断续导通。此时二极管也截止，开关节点"浮"到输出电压那么高（看它在 0 和 48 V 之间多出一个台阶），伏秒平衡被打破，输出电压高于 D·U<sub>e</sub>。', soft: '用户用水很少时，长水柱每个周期都会彻底停下来歇一会儿。这时阀门后面的压力就等于水箱的压力，水箱水位会比占空比 D × 48 V 更高。' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.075, hMax: 4.2, y: [0, 3.8], Vref: 48, box: [-6, 6, -2.2, 2.2], per: 1.3,
        nodes: {
          g: [[-5, 0, -5, 1.5], [-5, 1.5, 4.5, 1.5], [-1.2, 1.5, -1.2, 1.0], [2.2, 1.5, 2.2, 0.9], [4.5, 1.5, 4.5, 0.9]],
          v: [[-5, 0, -5, -1.5], [-5, -1.5, -3.5, -1.5]],
          x: [[-2, -1.5, -0.6, -1.5], [-1.2, -1.5, -1.2, -0.3]],
          o: [[1.0, -1.5, 4.5, -1.5], [2.2, -1.5, 2.2, -0.4], [4.5, -1.5, 4.5, -0.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>e</sub> = 48 V', $t('水塔 48')), lo: [-0.8, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-3.5, -1.5], pb: [-2, -1.5], lbl: lbl($t('开关 S'), $t('阀门')) },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [-1.2, 1.0], pb: [-1.2, -0.3], lbl: lbl($t('续流二极管'), $t('单向阀')), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5], lbl: lbl($t('电感 L'), $t('长水管')) },
          { id: 'Wb', type: 'W', a: 'x', b: 'o', pa: [-0.6, -1.5], pb: [1.0, -1.5] },
          { id: 'C', type: 'C', a: 'o', b: 'g', pa: [2.2, -0.4], pb: [2.2, 0.9], lbl: lbl($t('电容 C'), $t('水箱')), lo: [0.8, 0] },
          { id: 'R', type: 'R', a: 'o', b: 'g', pa: [4.5, -0.4], pb: [4.5, 0.9], lbl: lbl($t('负载 R'), $t('用户')), lo: [0.8, 0] }
        ],
        flows: [
          { id: 'src', pts: [[-1.2, 1.5, 'g'], [-5, 1.5, 'g'], [-5, 0, 'g'], [-5, 0, 'v'], [-5, -1.5, 'v'], [-3.5, -1.5, 'v'], [-2, -1.5, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'dio', pts: [[-1.2, 1.5, 'g'], [-1.2, 1.0, 'g'], [-1.2, -0.3, 'x'], [-1.2, -1.5, 'x']] },
          { id: 'ind', pts: [[-1.2, -1.5, 'x'], [-0.6, -1.5, 'x'], [1.0, -1.5, 'o'], [2.2, -1.5, 'o']] },
          { id: 'cap', pts: [[2.2, -1.5, 'o'], [2.2, -0.4, 'o'], [2.2, 0.9, 'g'], [2.2, 1.5, 'g']] },
          { id: 'load', pts: [[2.2, -1.5, 'o'], [4.5, -1.5, 'o'], [4.5, -0.4, 'o'], [4.5, 0.9, 'g'], [4.5, 1.5, 'g'], [2.2, 1.5, 'g']] },
          { id: 'ret', pts: [[2.2, 1.5, 'g'], [-1.2, 1.5, 'g']] }
        ],
        nodeLabels: [{ n: 'x', h: '开关节点', s: '阀后', at: [-1.6, -1.9] }, { n: 'o', h: '输出 U<sub>a</sub>', s: '水箱压力', at: [3.4, -1.9] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, vc = 0, cfg = {};
      const Ue = 48, Lh = 4, Cf = 1.5, T = 1.0, Vav = 400;
      S.step = k => {
        st = k; t = 0;
        cfg = { L: k >= 1, D: k >= 2, C: k >= 3 };
        const R = k === 5 ? 30 : 4;
        i = cfg.L ? 0.5 * Ue / R : 0; vc = cfg.C ? 0.5 * Ue : 0; S.needPre = cfg.D; hold = 0;   /* 上一步的击穿警告不带过来 */
        B.show(['g', 'v', 'x', 'o', 'V', 'S', 'R', cfg.L ? 'L' : 'Wb', 'src', 'ind', 'load', 'ret'].concat(cfg.D ? ['D', 'dio'] : [], cfg.C ? ['C', 'cap'] : []));
        B.labels();
      };
      let vx = 0, vo = 0, spike = false, dcm = false, hold = 0, zero = -9;   /* zero：上一次电流降到零的时刻；一个周期内出现过就算断续 */
      const sim = (dt, D, R) => {
        if (st === 1 && mod(t, 3) >= D * 3 && i > 1e-4) dt /= 5;   /* 尖峰那一下放慢 5 倍 */
        t += dt;
        const Tp = st === 1 ? 3 : T, on = (t % Tp) < D * Tp;
        spike = false;
        const n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n;
        for (let j = 0; j < n; j++) {
          if (!cfg.L) { vx = on ? Ue : 0; vo = vx; i = vo / R; continue; }
          if (on) vx = Ue;
          else if (i > 1e-4) vx = cfg.D ? -0.7 : (spike = true, Ue - Vav);
          else { i = 0; vx = cfg.C ? vc : 0; if (cfg.D) zero = t; }
          if (cfg.C) { i += (vx - vc) / Lh * h; if (!on && i < 0) i = 0; vc += (i - vc / R) / Cf * h; vo = vc; }
          else { i += (vx - R * i) / Lh * h; if (!on && i < 0) i = 0; vo = R * i; }
        }
        return on;
      };
      S.pre = (D, R) => { t = 0; zero = -9; for (let k = 0; k < 600; k++) sim(0.1, D, R); zero = t - zero < T * 1.05 ? 0 : -9; };
      S.update = (dt, P) => {
        const D = st >= 4 ? (P.D || 0.5) : 0.5, R = st === 5 ? (P.Rl || 30) : 4;
        if (S.needPre) { S.pre(D, R); S.needPre = false; t = 0; }
        const on = sim(dt, D, R); dcm = cfg.D && t - zero < T * 1.05;
        if (spike) hold = 1.2; hold = Math.max(0, hold - dt);
        const iL = cfg.L ? i : vo / R, iR = vo / R, iC = cfg.C ? iL - iR : 0, iS = on ? iL : (cfg.D ? 0 : iL), iD = !on && cfg.D ? iL : 0;
        B.set({ g: 0, v: Ue, x: vx, o: vo }, { src: iS / 12, dio: iD / 12, ind: iL / 12, cap: iC / 4, load: iR / 12, ret: iL / 12 }, { S: { on }, D: { on: iD > 0.01 } });
        W.hud(rows([[$t('开关'), on ? $t('合上') : $t('断开')], [$t('占空比 D'), D.toFixed(2)], [$t('输出 U<sub>a</sub>'), vo.toFixed(1) + ' V', vo / 48], ['D·U<sub>e</sub>', (D * Ue).toFixed(1) + ' V'], [$t('电感电流'), iL.toFixed(2) + ' A', iL / 12], hold > 0 ? ['⚠', $t('尖峰：开关被击穿')] : [$t('模式'), !cfg.D ? '—' : dcm ? $t('断续') : $t('连续')]]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch2  three-phase bridge rectifier
     ===================================================================== */
  M3D.story('rc', {
    title: '三相桥：上排选最高，下排选最低', wide: 1.55, softHud: true, cam: { r: 17.5, th: 0.1, ph: 0.68, target: [-0.5, 0.2, 0.3] },
    steps: [
      { t: '三相电源：三根导线此起彼伏', hard: $t`${VH}<br>左边三个电源从中性点 N（0 V）出发，把 L1、L2、L3 三根导线抬到各自的相电压：峰值 325 V，依次落后 120°（动画放慢到 4 秒一个周期）。看三根导线像活塞一样轮流升降。`, soft: $t`${VS}<br>三台水泵轮流加压，三根水管的压力此起彼伏，像三个活塞轮流顶起。` },
      { t: '上排三个二极管：总是最高的那相导通', hard: '每相接一只二极管到上面的直流母线（阳极接相线）。哪一相最高，哪只二极管就正偏导通（发绿光），把母线"顶"到和它一样高；其余两只被反偏。母线的高度就是三相电压的上包络。', soft: '三根水管各通过一个单向阀接到上面的总管。总管的压力总是等于三根里压力最高的那根，只有那根的单向阀是开着的（绿色）。' },
      { t: '下排三个二极管 + 负载：最高减最低', hard: '下排三只二极管接到下面的母线（阴极接相线），哪一相最低，哪只导通，把下母线拉到最低。接上负载（电感 + 电阻），直流电流从最高相经上管、负载、下管流回最低相。u<sub>d</sub> = 最高 − 最低，一个周期换 6 次班，平均 1.35·U<sub>L</sub> ≈ 540 V。', soft: '下面再接一排反向的单向阀，下总管总是等于最低的那根。用户（负载）接在上下两根总管之间，压差就是"最高减最低"。水从最高的那根流出去，从最低的那根流回来。' },
      { t: '换成晶闸管：控制角 α', ctl: [{ k: 'a', label: '控制角 α', min: 0, max: 85, step: 1, v: 40, fmt: v => v + '°' }],
        hard: '把二极管换成晶闸管。到了本该换相的时刻，新的那只晶闸管还没收到门极脉冲（黄点闪一下才导通），旧的那只继续导通，母线就跟着旧那相往下走。α 越大，母线被切得越低：U<sub>dα</sub> = U<sub>di0</sub>·cos α。', soft: '把单向阀换成<b>翻板门 + 守门人</b>。守门人故意晚一点开新门，旧门就多开一会儿，总管的压力被拖着往下走，平均压差降低。' },
      { t: 'α > 90°：逆变运行，能量回电网', ctl: [{ k: 'a2', label: '控制角 α', min: 90, max: 150, step: 1, v: 120, fmt: v => v + '°' }],
        hard: '负载换成一台正在"被拖着转"的直流电机（比如吊车下放重物），它的反电动势顶着。α &gt; 90° 时上母线大部分时间比下母线还低，平均电压为负；电流方向不变（晶闸管单向导电），所以功率 U<sub>d</sub>·I<sub>d</sub> 为负：能量从电机经整流桥送回电网。', soft: '下游有一台水泵（被重物拖着转的电机）在往回顶。守门人拖得太晚，上总管的压力反而比下总管还低，可水还是朝同一个方向流：这是下游的水泵在把水推回水网。' }
    ],
    build(W) {
      const Up = 325, xs = [-2.2, 0, 2.2], zs = [-0.9, 0, 0.9], xL = 4.6;
      const nodes = { N: [[-6, -0.9, -6, 0.9]], dp: [[xs[0], -2.4, xL, -2.4], [xL, -2.4, xL, -1.5]], dn: [[xs[0], 2.4, xL, 2.4], [xL, 2.4, xL, 1.5]], lm: [[xL, -0.3, xL, 0.2]] };
      const parts = [], flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['p' + k] = [[-6, zs[k], xs[k], zs[k]], [xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3]];
        parts.push({ id: 'V' + k, type: 'V', a: 'N', b: 'p' + k, pa: [-6, zs[k]], pb: [-6, zs[k]], lbl: k === 1 ? lbl($t('三相电源'), $t('三台水泵')) : null, lo: [-1.2, 0] });
        ['D', 'T'].forEach(ty => {
          parts.push({ id: ty + 'u' + k, type: ty, a: 'p' + k, b: 'dp', pa: [xs[k], zs[k] - 0.3], pb: [xs[k], -2.4] });
          parts.push({ id: ty + 'l' + k, type: ty, a: 'dn', b: 'p' + k, pa: [xs[k], 2.4], pb: [xs[k], zs[k] + 0.3] });
        });
        flows.push({ id: 'ph' + k, pts: [[-6, zs[k], 'N'], [-6, zs[k], 'p' + k], [xs[k], zs[k], 'p' + k]] });
        flows.push({ id: 'u' + k, pts: [[xs[k], zs[k], 'p' + k], [xs[k], zs[k] - 0.3, 'p' + k], [xs[k], -2.4, 'dp']] });
        flows.push({ id: 'l' + k, pts: [[xs[k], 2.4, 'dn'], [xs[k], zs[k] + 0.3, 'p' + k], [xs[k], zs[k], 'p' + k]] });
      }
      flows.push({ id: 'n01', pts: [[-6, 0, 'N'], [-6, -0.9, 'N']] }, { id: 'n21', pts: [[-6, 0, 'N'], [-6, 0.9, 'N']] });
      [0, 1].forEach(s => { flows.push({ id: 'bp' + s, pts: [[xs[s], -2.4, 'dp'], [xs[s + 1], -2.4, 'dp']] }); flows.push({ id: 'bn' + s, pts: [[xs[s + 1], 2.4, 'dn'], [xs[s], 2.4, 'dn']] }); });
      flows.push({ id: 'load', pts: [[xs[2], -2.4, 'dp'], [xL, -2.4, 'dp'], [xL, -1.5, 'dp'], [xL, -0.3, 'lm'], [xL, 0.2, 'lm'], [xL, 1.5, 'dn'], [xL, 2.4, 'dn'], [xs[2], 2.4, 'dn']] });
      parts.push({ id: 'Lf', type: 'L', a: 'dp', b: 'lm', pa: [xL, -1.5], pb: [xL, -0.3], lbl: lbl($t('平波电感'), $t('长水管')), lo: [1.0, 0] });
      parts.push({ id: 'Rl', type: 'R', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl($t('负载电阻'), $t('用户')), lo: [1.0, 0] });
      parts.push({ id: 'Mo', type: 'M', a: 'lm', b: 'dn', pa: [xL, 0.2], pb: [xL, 1.5], lbl: lbl($t('直流电机（被拖动）'), $t('下游水泵')), lo: [1.2, 0] });
      const B = M3D.board(W, { hs: 3.6 / 565, hMax: 4.2, y: [-2.2, 2.2], Vref: 400, box: [-6.5, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'dp', h: '上母线', s: '上总管', at: [1.1, -2.75] }, { n: 'dn', h: '下母线', s: '下总管', at: [1.1, 2.75] }] });
      const S = {}; let st = 0, th = 0, ud = [], prev = { u: -1, l: -1 }, flash = {};
      const ph = (t, k) => Up * Math.sin(t - k * TAU / 3);
      S.step = k => {
        st = k; ud = [];
        const base = ['N', 'p0', 'p1', 'p2', 'V0', 'V1', 'V2', 'ph0', 'ph1', 'ph2', 'n01', 'n21'];
        const dev = k >= 3 ? 'T' : 'D';
        let list = base.slice();
        if (k >= 1) list = list.concat(['dp', dev + 'u0', dev + 'u1', dev + 'u2']);
        if (k >= 2) list = list.concat(['dn', 'lm', dev + 'l0', dev + 'l1', dev + 'l2', 'Lf', k === 4 ? 'Mo' : 'Rl', 'u0', 'u1', 'u2', 'l0', 'l1', 'l2', 'bp0', 'bp1', 'bn0', 'bn1', 'load']);
        B.show(list); B.labels();
        W.label('N', lbl($t('中性点 N（0 V）'), $t('水平面')), [-6.6, 0.1, 1.2], 'dim');
        ['L1', 'L2', 'L3'].forEach((n, j) => W.label('ph' + j, n, [-4.8, 0, zs[j]], 'ph' + j));
      };
      S.update = (dt, P) => {
        th += dt * TAU / 4;
        const a = st === 4 ? (P.a2 != null ? P.a2 : 120) * PI / 180 : st === 3 ? (P.a != null ? P.a : 40) * PI / 180 : 0, deg = th * 180 / PI;
        const v = [0, 1, 2].map(k => ph(th, k));
        let ju = 0, jl = 0;
        for (let j = 0; j < 3; j++) { if (mod(deg - a * 180 / PI - 30 - 120 * j, 360) < 120) ju = j; if (mod(deg - a * 180 / PI - 210 - 120 * j, 360) < 120) jl = j; }
        const V = { N: 0, p0: v[0], p1: v[1], p2: v[2] };
        const Id = st < 2 ? 0 : st === 3 ? Math.max(0.05, Math.cos(a)) : 1,   /* 电阻负载：I_d = U_d/R，跟着 cos α 变 */
          Id_A = 50;
        const vdp = st >= 1 ? v[ju] : 0, vdn = st >= 2 ? v[jl] : 0;
        V.dp = vdp; V.dn = vdn;
        const Ud0 = 1.35 * 400, Uavg = Ud0 * Math.cos(a);
        const E = st === 4 ? Uavg - 0.5 * Id_A : 0;
        V.lm = vdn + (st === 4 ? E : 1.0 * (Uavg));
        const I = {};
        for (let k = 0; k < 3; k++) { const pc = (k === ju ? Id : 0) - (k === jl ? Id : 0); I['ph' + k] = pc; I['u' + k] = k === ju ? Id : 0; I['l' + k] = k === jl ? Id : 0; }
        I.n01 = I.ph0; I.n21 = I.ph2;
        I.bp0 = ju === 0 ? Id : 0; I.bp1 = ju <= 1 ? Id : 0; I.bn0 = jl === 0 ? Id : 0; I.bn1 = jl <= 1 ? Id : 0; I.load = Id;
        const dev = st >= 3 ? 'T' : 'D', Sx = {};
        if (prev.u !== ju) flash.u = 0.5; if (prev.l !== jl) flash.l = 0.5; prev = { u: ju, l: jl };
        flash.u = Math.max(0, (flash.u || 0) - dt); flash.l = Math.max(0, (flash.l || 0) - dt);
        for (let k = 0; k < 3; k++) { Sx[dev + 'u' + k] = { on: st >= 1 && k === ju, fire: st >= 3 && k === ju && flash.u > 0 }; Sx[dev + 'l' + k] = { on: st >= 2 && k === jl, fire: st >= 3 && k === jl && flash.l > 0 }; }
        Sx.Mo = { w: st === 4 ? -2 : 0 };
        B.set(V, I, Sx);
        ud.push(vdp - vdn); if (ud.length > 240) ud.shift();
        const avg = ud.reduce((s, x) => s + x, 0) / ud.length;
        const r = [['α', (a * 180 / PI).toFixed(0) + '°'], [$t('上母线'), vdp.toFixed(0) + ' V'], [$t('下母线'), st >= 2 ? vdn.toFixed(0) + ' V' : '—']];
        if (st >= 2) r.push([$t('u<sub>d</sub> 瞬时'), (vdp - vdn).toFixed(0) + ' V', Math.abs(vdp - vdn) / 565], [$t('U<sub>d</sub> 理论平均'), Uavg.toFixed(0) + ' V'], [$t('功率方向'), Math.abs(Uavg) < 1 ? '—' : Uavg > 0 ? $t('电网 → 负载') : $t('电机 → 电网')]);
        W.hud(rows(r));
      };
      return S;
    }
  });

  /* =====================================================================
     ch4  two-level three-phase inverter
     ===================================================================== */
  M3D.story('iv', {
    title: '逆变器：用开关"画"出三相交流', wide: 1.55, softHud: true, cam: { r: 20, th: 0.05, ph: 0.66, target: [0, 0.3, 0.3] },
    steps: [
      { t: '一个桥臂：要么接正极，要么接负极', hard: $t`${VH}<br>直流母线：上面 +280 V、下面 −280 V（以中点为 0）。一个桥臂上下两个开关轮流导通（绝不同时），输出点要么被抬到 +280 V，要么被拉到 −280 V，没有中间状态。`, soft: $t`${VS}<br>高位水塔 +280、低位水池 −280。一个三通阀让出水口要么接水塔、要么接水池，压力只有这两种。` },
      { t: 'PWM：让平均值沿正弦走', ctl: [{ k: 'm', label: '调制比 m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: '开关不再五五开，而是按正弦调节占空比：正弦为正时上管导通得更久。输出点仍然只在 ±280 V 之间跳，但绿色圆环（一个开关周期内的平均值）沿着一条正弦缓慢升降，幅值 m·U<sub>d</sub>/2。', soft: '三通阀接水塔的时间比例按正弦慢慢变：阀后压力还是只有两种，但"平均压力"（绿色圆环）沿着正弦起伏。' },
      { t: '三个桥臂 + 电机绕组：电流接近正弦', ctl: [{ k: 'm', label: '调制比 m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: '三个桥臂相位错开 120°，接到电机的三相绕组（星形连接）。绕组的电感把脉冲电压"抹平"，三相电流接近正弦（看小球的流速和方向慢慢变化）。注意星点（绕组的公共点）也在跳：它是三个输出电压的平均值，这就是共模电压。', soft: '三个三通阀错开三分之一个周期，接到电机的三组长水管上。长水管的惯性把一冲一冲的压力抹平，三根管子里的水流就像正弦一样慢慢来回。' },
      { t: '慢动作：8 种开关状态', ctl: [{ k: 'm', label: '调制比 m', min: 0, max: 1, step: 0.05, v: 0.8, fmt: v => v.toFixed(2) }],
        hard: '把时间放慢 6 倍。读数表显示当前的开关状态（1 = 上管导通），三个桥臂一共只有 2³ = 8 种组合：6 个有效矢量和 000、111 两个零矢量。零矢量时三个输出一样高，线电压为零，电流靠电感续流。', soft: '慢动作看三个阀门的组合：上（1）或下（0），一共只有 8 种。三个都接同一边时（000 或 111），三根管子压力一样，水只靠惯性继续流。' }
    ],
    build(W) {
      const Ud = 560, xs = [-3.2, -1.2, 0.8], zs = [-0.9, 0, 0.9], xm = 3.2, xst = 5.2;
      const nodes = { P: [[-5.6, -1.0, -5.6, -2.4], [-5.6, -2.4, xs[2], -2.4]], Z: [[-5.6, -1.0, -5.6, 1.0]], Q: [[-5.6, 1.0, -5.6, 2.4], [-5.6, 2.4, xs[2], 2.4]], st: [[xst, -0.8, xst, 0.8]] };
      const parts = [{ id: 'VP', type: 'V', a: 'Z', b: 'P', pa: [-5.6, -1.0], pb: [-5.6, -1.0], lbl: lbl('U<sub>d</sub>/2', $t('水塔')), lo: [-0.9, 0] }, { id: 'VQ', type: 'V', a: 'Q', b: 'Z', pa: [-5.6, 1.0], pb: [-5.6, 1.0], lbl: lbl('U<sub>d</sub>/2', $t('水池')), lo: [-0.9, 0] }];
      const flows = [];
      for (let k = 0; k < 3; k++) {
        nodes['o' + k] = [[xs[k], zs[k] - 0.3, xs[k], zs[k] + 0.3], [xs[k], zs[k], xm, zs[k]]];
        parts.push({ id: 'Su' + k, type: 'S', a: 'P', b: 'o' + k, pa: [xs[k], -2.4], pb: [xs[k], zs[k] - 0.3] });
        parts.push({ id: 'Sl' + k, type: 'S', a: 'o' + k, b: 'Q', pa: [xs[k], zs[k] + 0.3], pb: [xs[k], 2.4] });
        parts.push({ id: 'Lw' + k, type: 'L', a: 'o' + k, b: 'st', pa: [xm, zs[k]], pb: [xst, zs[k]], lbl: k === 1 ? lbl($t('电机绕组（R + L）'), $t('电机的长水管')) : null, lo: [0, -0.5] });
        flows.push({ id: 'su' + k, pts: [[xs[k], -2.4, 'P'], [xs[k], zs[k] - 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'sl' + k, pts: [[xs[k], 2.4, 'Q'], [xs[k], zs[k] + 0.3, 'o' + k], [xs[k], zs[k], 'o' + k]] });
        flows.push({ id: 'w' + k, pts: [[xs[k], zs[k], 'o' + k], [xm, zs[k], 'o' + k], [xst, zs[k], 'st']] });
      }
      const B = M3D.board(W, { hs: 3.4 / 280, hMax: 4.2, y: [-3.5, 3.6], Vref: 280, box: [-6, 6, -2.8, 2.8], per: 1.2, nodes, parts, flows,
        nodeLabels: [{ n: 'o0', h: '输出 a', s: '阀后 a', at: [xs[0] - 0.6, zs[0]] }, { n: 'st', h: '星点', s: '汇合点', at: [xst + 0.6, 0] }] });
      const ring = new W.T.Mesh(new W.T.TorusGeometry(0.32, 0.06, 8, 32), new W.T.MeshBasicMaterial({ color: 0x2fd36b })); ring.rotation.x = PI / 2; W.add(ring);
      const S = {}; let st = 0, t = 0, ii = [0, 0, 0];
      const f1 = 1 / 8, mf = 9, R = 5, Lh = 12;   /* L/R 要比开关周期长，电流才接近正弦（总谐波畸变约 7 %） */
      let settle = false;
      const carr = tt => { const x = mod(tt * f1 * mf, 1); return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
      const pwm = (tt, m) => [0, 1, 2].map(k => m * Math.sin(TAU * f1 * tt - k * TAU / 3) > carr(tt) ? 1 : 0);
      const run = (t0, t1, m) => { const n = Math.max(1, Math.ceil((t1 - t0) / 0.004)), h = (t1 - t0) / n; for (let j = 0; j < n; j++) { const s = pwm(t0 + (j + 0.5) * h, m), av = (s[0] + s[1] + s[2]) / 3; for (let k = 0; k < 3; k++) ii[k] += ((s[k] - av) * Ud - R * ii[k]) / Lh * h; } };
      S.step = k => {
        st = k; settle = k >= 2;
        const legs = k >= 2 ? [0, 1, 2] : [0];
        let list = ['P', 'Z', 'Q', 'VP', 'VQ'];
        legs.forEach(j => list.push('o' + j, 'Su' + j, 'Sl' + j));
        if (k >= 2) { list.push('st'); [0, 1, 2].forEach(j => list.push('Lw' + j, 'w' + j, 'su' + j, 'sl' + j)); }
        B.show(list); B.labels();
        ring.visible = k >= 1;
        W.label('P', lbl('+U<sub>d</sub>/2 = +280 V', $t('水塔 +280')), [-4.0, 3.6, -2.6], 'red'); W.label('Q', lbl('−U<sub>d</sub>/2 = −280 V', $t('水池 −280')), [-4.0, -3.2, 2.6], 'blue');
      };
      S.update = (dt, P) => {
        const slow = st === 3 ? 6 : 1, t0 = t; t += dt / slow;
        const m = st >= 1 ? (P.m != null ? P.m : 0.8) : 0;
        const th = TAU * f1 * t;
        const sw = st === 0 ? [mod(t, 2) < 1 ? 1 : 0, 0, 0] : pwm(t, m);
        const vo = sw.map(s => s ? Ud / 2 : -Ud / 2);
        const legs = st >= 2 ? 3 : 1;
        const vst = st >= 2 ? (vo[0] + vo[1] + vo[2]) / 3 : 0;
        if (st >= 2) { if (settle) { ii = [0, 0, 0]; run(t0 - 16, t0, m); settle = false; } if (t > t0) run(t0, t, m); }
        else ii = [0, 0, 0];
        const V = { P: Ud / 2, Z: 0, Q: -Ud / 2, st: vst }, I = {}, Sx = {};
        for (let k = 0; k < 3; k++) {
          V['o' + k] = k < legs ? vo[k] : 0;
          Sx['Su' + k] = { on: !!sw[k] }; Sx['Sl' + k] = { on: !sw[k] };
          I['w' + k] = ii[k] / 22; I['su' + k] = sw[k] ? ii[k] / 22 : 0; I['sl' + k] = sw[k] ? 0 : ii[k] / 22;
        }
        B.set(V, I, Sx);
        const avg = (m * Math.sin(th)) * Ud / 2;
        ring.position.set(xs[0] + 0.55, Math.max(-4.2, Math.min(4.2, avg * 3.4 / 280)), zs[0]);
        const r = [[$t('开关状态 (a b c)'), st >= 2 ? sw.join(' ') : String(sw[0])], [$t('输出 a'), vo[0].toFixed(0) + ' V'], [$t('a 的平均值（绿环）'), st >= 1 ? avg.toFixed(0) + ' V' : '—']];
        if (st >= 2) { const zero = sw[0] === sw[1] && sw[1] === sw[2]; r.push([$t('线电压 u<sub>ab</sub>'), (vo[0] - vo[1]).toFixed(0) + ' V'], [$t('星点电压'), vst.toFixed(0) + ' V'], ['i<sub>a</sub>', ii[0].toFixed(1) + ' A', Math.abs(ii[0]) / 25], [$t('矢量'), zero ? $t('零矢量') : $t('有效矢量')]); }
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
