/* More 3D boards: ch1 switches & losses, lab H-bridge, ch7 signal flow */
(function () {
  const PI = Math.PI, TAU = 2 * PI, mod = (x, m) => ((x % m) + m) % m;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     ch1  ideal vs real switch, switching losses, thyristor + lamp
     ===================================================================== */
  M3D.story('dev', {
    title: '开关为什么会发热', wide: 1.55, softHud: true, cam: { r: 14, th: 0, ph: 0.62, target: [0, 0.5, 0.6] },
    steps: [
      { t: '理想开关：不发热', hard: '<b>怎么看：</b>导线高度 = 电压，黄色小球 = 电流。一个 100 V 电源经开关 S 给负载（电感 + 电阻）供电，旁边是续流二极管。理想开关闭合时两端没有电压差（导线等高），断开时没有电流：<b>u·i 永远是 0</b>，所以一点都不热。', soft: '<b>怎么看：</b>高度是水压，蓝色水珠是水流。理想阀门全开时前后压力一样，全关时没有水流，所以阀门本身不费力、不发热。' },
      { t: '真实开关：导通时有压降', hard: '真实的 IGBT 导通时两端还有约 1–2 V 的压降（这里放大成 8 V，才看得出开关那一段有个小斜坡）。电流乘这个压降就是<b>导通损耗</b>，开关发出红光，越亮越热。', soft: '真实的阀门全开时，水流过还是有一点阻力，阀门前后有一点压差。流量越大，阀门越"累"、越热（红光）。' },
      { t: '开关的那一瞬间：最热', hard: '把开关过程放慢。开通时电流先上来、电压后下去；关断时电压先上去、电流后下来。这一小段时间里<b>电压和电流同时不为零</b>，瞬时功率很大，开关闪一下强烈的红光：这就是<b>开关损耗</b>。', soft: '阀门正在开、关的那一瞬间，既有很大的压差，又有水在冲，阀门被冲得最厉害。每开关一次，就被冲一下。' },
      { t: '开得越频繁，越热', ctl: [{ k: 'f', label: '开关频率（动画）', min: 0.2, max: 4, step: 0.1, v: 1, fmt: v => $t`${v.toFixed(1)} 次/秒` }],
        hard: '拖动开关频率。导通损耗几乎不变，开关损耗和频率成正比。读数表里的结温由总损耗经散热器热阻决定：频率太高，结温冲过 150 °C 就会烧坏。这就是 IGBT 一般用在 20 kHz 以下的原因。', soft: '阀门开关得越频繁，被冲的次数越多，越来越烫。温度超过红线，阀门就坏了。' },
      { t: '晶闸管：一触即通，过零才断', fy: [-4.2, 4.2], fz: [2.9, 5.1], ctl: [{ k: 'a', label: '触发角 α', min: 0, max: 175, step: 1, v: 60, fmt: v => v + '°' }],
        hard: '换一个电路：230 V 交流电源 + 晶闸管 + 灯泡。正半周里，门极在 α 时刻给一个脉冲（黄点闪），晶闸管导通，之后自己保持导通；电流过零时自动关断，负半周一直不通。α 越大，每个周期导通得越短，灯越暗。', soft: '换成交流水泵 + 翻板门 + 水车灯。守门人在每个周期的 α 时刻推一下门，门就一直开着，直到水流停下来才自己合上。推得越晚，水流过的时间越短，灯越暗。' }
    ],
    build(W) {
      const B = M3D.board(W, {
        hs: 0.032, hMax: 4.2, y: [0, 3.4], Vref: 100, box: [-5, 5, -2.2, 5.2], per: 1.3,
        nodes: {
          g: [[-4, 0, -4, 1.5], [-4, 1.5, 4, 1.5], [0, 1.5, 0, 1.0], [4, 1.5, 4, 0.9]],
          v: [[-4, 0, -4, -1.5], [-4, -1.5, -2.6, -1.5]],
          x: [[-1.0, -1.5, 1.0, -1.5], [0, -1.5, 0, -0.3]],
          m: [[2.4, -1.5, 4, -1.5], [4, -1.5, 4, -0.6]],
          g2: [[-3, 4, -3, 4.8], [-3, 4.8, 2, 4.8], [2, 4.8, 2, 4.4]],
          ac: [[-3, 4, -3, 3.2], [-3, 3.2, -1.6, 3.2]],
          kk: [[0, 3.2, 2, 3.2], [2, 3.2, 2, 3.4]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'v', pa: [-4, 0], pb: [-4, 0], lbl: lbl('100 V', $t('水塔')), lo: [-0.7, 0] },
          { id: 'S', type: 'S', a: 'v', b: 'x', pa: [-2.6, -1.5], pb: [-1.0, -1.5], lbl: lbl($t('开关 S（IGBT）'), $t('阀门')) },
          { id: 'D', type: 'D', a: 'g', b: 'x', pa: [0, 1.0], pb: [0, -0.3], lbl: lbl($t('续流二极管'), $t('单向阀')), lo: [-0.9, 0] },
          { id: 'L', type: 'L', a: 'x', b: 'm', pa: [1.0, -1.5], pb: [2.4, -1.5], lbl: lbl($t('电感'), $t('长水管')) },
          { id: 'R', type: 'R', a: 'm', b: 'g', pa: [4, -0.6], pb: [4, 0.9], lbl: lbl($t('负载'), $t('用户')), lo: [0.8, 0] },
          { id: 'VA', type: 'V', a: 'g2', b: 'ac', pa: [-3, 4], pb: [-3, 4], lbl: lbl($t('230 V 交流'), $t('交流水泵')), lo: [-0.9, 0], col: 0x2e7fbf },
          { id: 'T', type: 'T', a: 'ac', b: 'kk', pa: [-1.6, 3.2], pb: [0, 3.2], lbl: lbl($t('晶闸管'), $t('翻板门')) },
          { id: 'X', type: 'X', a: 'kk', b: 'g2', pa: [2, 3.4], pb: [2, 4.4], lbl: lbl($t('灯泡'), $t('水车灯')), lo: [0.9, 0] }
        ],
        flows: [
          { id: 'src', pts: [[0, 1.5, 'g'], [-4, 1.5, 'g'], [-4, 0, 'g'], [-4, 0, 'v'], [-4, -1.5, 'v'], [-2.6, -1.5, 'v'], [-1.0, -1.5, 'x'], [0, -1.5, 'x']] },
          { id: 'dio', pts: [[0, 1.5, 'g'], [0, 1.0, 'g'], [0, -0.3, 'x'], [0, -1.5, 'x']] },
          { id: 'load', pts: [[0, -1.5, 'x'], [1.0, -1.5, 'x'], [2.4, -1.5, 'm'], [4, -1.5, 'm'], [4, -0.6, 'm'], [4, 0.9, 'g'], [4, 1.5, 'g'], [0, 1.5, 'g']] },
          { id: 'tl', pts: [[-3, 4, 'g2'], [-3, 4, 'ac'], [-3, 3.2, 'ac'], [-1.6, 3.2, 'ac'], [0, 3.2, 'kk'], [2, 3.2, 'kk'], [2, 3.4, 'kk'], [2, 4.4, 'g2'], [2, 4.8, 'g2'], [-3, 4.8, 'g2'], [-3, 4, 'g2']] }
        ],
        nodeLabels: [{ n: 'x', h: '开关后', s: '阀后', at: [-0.4, -1.95] }]
      });
      const S = {}; let st = 0, t = 0, Tj = 40, flash = 0, th = 0, lastFire = -1;
      const Ud = 100, I0 = 10;
      S.step = k => {
        st = k; t = 0; Tj = 40;
        if (k < 4) B.show(['g', 'v', 'x', 'm', 'V', 'S', 'D', 'L', 'R', 'src', 'dio', 'load']);
        else B.show(['g2', 'ac', 'kk', 'VA', 'T', 'X', 'tl']);
        B.labels(); W.label('ref', lbl($t('0 V 参考面'), $t('水平面')), [-4.6, 0.02, k < 4 ? 2.1 : 5.2], 'dim');
      };
      S.update = (dt, P) => {
        t += dt;
        if (st < 4) {
          const per = st === 3 ? 1 / (P.f || 1) : 3, sw = st === 3 ? 0.06 : st === 2 ? 0.45 : 0.001;
          const ph = mod(t, per), onEnd = per / 2;
          let fr; /* 0..1 : how far "on" (1 = fully on) for the voltage across switch; current follows */
          let iS, uS;
          const drop = st >= 1 ? 8 : 0;
          if (ph < sw) { const a = ph / sw; iS = a < 0.5 ? I0 * a * 2 : I0; uS = a < 0.5 ? Ud : Ud * (1 - (a - 0.5) * 2) + drop * (a - 0.5) * 2; }
          else if (ph < onEnd) { iS = I0; uS = drop; }
          else if (ph < onEnd + sw) { const a = (ph - onEnd) / sw; uS = a < 0.5 ? drop + (Ud - drop) * a * 2 : Ud; iS = a < 0.5 ? I0 : I0 * (1 - (a - 0.5) * 2); }
          else { iS = 0; uS = Ud; }
          const p = uS * iS;
          const on = ph < onEnd + sw * 0.5;
          const iD = I0 - iS;
          /* thermal: average loss model scaled for visual */
          const Pc = drop * I0 * 0.5, Esw = st >= 2 ? Ud * I0 * sw : 0   /* 开、关各一次，每次是两个三角形：½·U·I·t */, Pavg = Pc + Esw / per;
          Tj += ((40 + Pavg * 0.42) - Tj) * Math.min(1, dt / 1.5);
          const heat = st === 0 ? 0 : Math.min(1.6, p / 260 + (st === 3 ? Math.max(0, (Tj - 60) / 120) : 0));
          B.set({ g: 0, v: Ud, x: Ud - uS, m: 0.5 * (Ud - uS) }, { src: iS / 12, dio: iD / 12, load: I0 / 12 }, { S: { on, heat }, D: { on: iD > 0.5 } });
          W.hud(rows([[$t('开关两端电压'), uS.toFixed(0) + ' V', uS / Ud], [$t('开关电流'), iS.toFixed(1) + ' A', iS / I0], [$t('开关瞬时功率 u·i'), p.toFixed(0) + ' W', p / 500], st === 3 ? [$t('结温（示意）'), Tj.toFixed(0) + ' °C', Tj / 175] : [$t('状态'), st === 0 ? $t('理想：u·i = 0') : ph < sw || (ph > onEnd && ph < onEnd + sw) ? $t('正在切换！') : on ? $t('导通') : $t('关断')], st === 3 && Tj > 150 ? ['⚠', $t('超过 150 °C')] : ['', '']]));
        } else {
          th += dt * TAU / 2.5;
          const a = (P.a != null ? P.a : 60) * PI / 180, ang = mod(th, TAU), u = 325 * Math.sin(th);
          const cond = ang >= a && ang < PI;
          if (cond && lastFire !== Math.floor(th / TAU)) { flash = 0.35; lastFire = Math.floor(th / TAU); }
          flash = Math.max(0, flash - dt);
          const iL = cond ? u / 60 : 0, rms = Math.sqrt(Math.max(0, (PI - a + Math.sin(2 * a) / 2) / (2 * PI)));
          B.set({ g2: 0, ac: u * 0.4, kk: cond ? u * 0.4 : 0 }, { tl: iL / 4 }, { T: { on: cond, fire: flash > 0 }, X: { glow: Math.abs(iL) / 5.4 * 0.5 + rms * 0.6 } });
          W.hud(rows([[$t('电源电压'), u.toFixed(0) + ' V', Math.abs(u) / 325], [$t('触发角 α'), (a * 180 / PI).toFixed(0) + '°'], [$t('晶闸管'), cond ? $t('导通') : $t('关断')], [$t('灯的有效电压'), (230 * rms).toFixed(0) + ' V', rms / 0.71]]));
        }
      };
      return S;
    }
  });

  /* =====================================================================
     LAB  H-bridge + DC motor, four quadrants
     ===================================================================== */
  M3D.story('hb', {
    title: 'H 桥让电机走遍四个象限', wide: 1.55, softHud: true, cam: { r: 15.5, th: 0, ph: 0.66, target: [-0.6, 0.4, 0.2] },
    steps: [
      { t: '直流母线和 H 桥', hard: '<b>怎么看：</b>导线高度 = 电压，黄色小球 = 电流。左边 240 V 直流母线；中间两个桥臂（T1/T2、T3/T4），每只开关旁边并着一只二极管；电机接在两个桥臂的中点 A、B 之间。开关成对动作：T1、T4 导通时 A 高 B 低（+U<sub>d</sub>），T2、T3 导通时反过来（−U<sub>d</sub>）。看 A、B 两段导线一上一下地跳。', soft: '<b>怎么看：</b>高度是水压，蓝色水珠是水流。左边是水塔，中间四个阀门两两一组，电机水车接在 A、B 两点之间。阀门成对切换，让 A、B 两点的压力一会儿左高右低，一会儿左低右高。' },
      { t: '正转电动：第 I 象限', hard: '占空比 D = 0.85：+U<sub>d</sub> 的时间占 85%，平均电压 ū = (2D − 1)·U<sub>d</sub> ≈ 168 V。电流从 A 流向 B，大部分时间走 T1→电机→T4（绿光），切到 −U<sub>d</sub> 时改走 D2、D3 续流。电机正转、出力：转速和转矩都为正。', soft: '大部分时间 A 高 B 低，水推着水车正着转。阀门切到反向的那一小会儿，水靠惯性从旁边的单向阀绕回来。' },
      { t: '正转制动：第 II 象限', hard: '电机正高速转着，把占空比降到 0.6（ū ≈ 48 V），低于反电动势 E。电流反向（从 B 流向 A），转矩和转速反号：电机在刹车、当发电机用。看电流大部分时间走二极管 D1、D4 流回母线：<b>能量回到母线</b>。', soft: '水车正被惯性带着快转，可水塔给的压力突然变低了。水车反过来把水往回压（发电），水流倒着走、经单向阀流回水塔，水车被刹住。' },
      { t: '反转：第 III 象限', hard: '占空比 D = 0.15，ū ≈ −168 V。电流从 B 流向 A，主要走 T3→电机→T2。电机反转、反向出力：转速和转矩都为负。', soft: '大部分时间 A 低 B 高，水推着水车倒着转。' },
      { t: '下放重物：第 IV 象限', hard: '换成吊车负载（重物始终往下拉）。占空比 D = 0.4（ū ≈ −48 V）：电机反转（在下放），但电流仍从 A 流向 B、转矩仍向上，拉着重物慢慢放。功率 ū·i 为负，重物的势能送回母线。', soft: '水车挂着一个重物，重物拉着水车倒转。水车一边被拉着转，一边使劲往回拉，让重物慢慢下去，顺便把水压回水塔。' },
      { t: '自己调', ctl: [{ k: 'D', label: '占空比 D', min: 0, max: 1, step: 0.01, v: 0.75, fmt: v => v.toFixed(2) }, { k: 'ML', label: '负载转矩', min: 0, max: 25, step: 0.5, v: 8, fmt: v => v + ' N·m' }, { k: 'pot', label: '负载类型（0 摩擦 / 1 吊车）', min: 0, max: 1, step: 1, v: 0, fmt: v => $t(v ? '吊车' : '摩擦') }],
        hard: '拖动占空比和负载，自己找出四个象限。记住判断方法：转速的正负看电机往哪转，转矩的正负看电流的方向；两者同号是电动，异号是制动。', soft: '自己拧阀门、加货，看水车什么时候被水推着转（电动），什么时候反过来往回压水（制动）。' }
    ],
    build(W) {
      const xa = -2, xb = 1.5;
      const B = M3D.board(W, {
        hs: 3.4 / 240, hMax: 4.2, y: [0, 3.6], Vref: 240, box: [-5.5, 4, -2.4, 2.4], per: 1.3,
        nodes: {
          P: [[-5, 0, -5, -2], [-5, -2, 2.1, -2]],
          g: [[-5, 0, -5, 2], [-5, 2, 2.1, 2]],
          A: [[xa, -0.4, xa, 0.4], [xa - 0.6, -0.4, xa, -0.4], [xa - 0.6, 0.4, xa, 0.4], [xa, 0, -0.6, 0]],
          Bn: [[xb, -0.4, xb, 0.4], [xb + 0.6, -0.4, xb, -0.4], [xb + 0.6, 0.4, xb, 0.4], [xb, 0, 0.6, 0]]
        },
        parts: [
          { id: 'V', type: 'V', a: 'g', b: 'P', pa: [-5, 0], pb: [-5, 0], lbl: lbl('U<sub>d</sub> = 240 V', $t('水塔')), lo: [-0.9, 0] },
          { id: 'T1', type: 'S', a: 'P', b: 'A', pa: [xa, -2], pb: [xa, -0.4], lbl: lbl('T1', 'T1'), lo: [0.45, 0] },
          { id: 'T2', type: 'S', a: 'A', b: 'g', pa: [xa, 0.4], pb: [xa, 2], lbl: lbl('T2', 'T2'), lo: [0.45, 0] },
          { id: 'T3', type: 'S', a: 'P', b: 'Bn', pa: [xb, -2], pb: [xb, -0.4], lbl: lbl('T3', 'T3'), lo: [-0.45, 0] },
          { id: 'T4', type: 'S', a: 'Bn', b: 'g', pa: [xb, 0.4], pb: [xb, 2], lbl: lbl('T4', 'T4'), lo: [-0.45, 0] },
          { id: 'D1', type: 'D', a: 'A', b: 'P', pa: [xa - 0.6, -0.4], pb: [xa - 0.6, -2] },
          { id: 'D2', type: 'D', a: 'g', b: 'A', pa: [xa - 0.6, 2], pb: [xa - 0.6, 0.4] },
          { id: 'D3', type: 'D', a: 'Bn', b: 'P', pa: [xb + 0.6, -0.4], pb: [xb + 0.6, -2] },
          { id: 'D4', type: 'D', a: 'g', b: 'Bn', pa: [xb + 0.6, 2], pb: [xb + 0.6, 0.4] },
          { id: 'M', type: 'M', a: 'A', b: 'Bn', pa: [-0.6, 0], pb: [0.6, 0], lbl: lbl($t('直流电机'), $t('水车')), lo: [0, -0.9] }
        ],
        flows: [
          { id: 'p+', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xa, -2, 'P'], [xa, -0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, 0.4, 'Bn'], [xb, 2, 'g'], [-5, 2, 'g']] },
          { id: 'p-', pts: [[xa - 0.6, 2, 'g'], [xa - 0.6, 0.4, 'A'], [xa, 0.4, 'A'], [xa, 0, 'A'], [-0.6, 0, 'A'], [0.6, 0, 'Bn'], [xb, 0, 'Bn'], [xb, -0.4, 'Bn'], [xb + 0.6, -0.4, 'Bn'], [xb + 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xa - 0.6, 2, 'g']] },
          { id: 'n+', pts: [[xb + 0.6, 2, 'g'], [xb + 0.6, 0.4, 'Bn'], [xb, 0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, -0.4, 'A'], [xa - 0.6, -0.4, 'A'], [xa - 0.6, -2, 'P'], [-5, -2, 'P'], [-5, 0, 'P'], [-5, 0, 'g'], [-5, 2, 'g'], [xb + 0.6, 2, 'g']] },
          { id: 'n-', pts: [[-5, 2, 'g'], [-5, 0, 'g'], [-5, 0, 'P'], [-5, -2, 'P'], [xb, -2, 'P'], [xb, -0.4, 'Bn'], [xb, 0, 'Bn'], [0.6, 0, 'Bn'], [-0.6, 0, 'A'], [xa, 0, 'A'], [xa, 0.4, 'A'], [xa, 2, 'g'], [-5, 2, 'g']] }
        ],
        nodeLabels: [{ n: 'A', h: 'A', s: 'A', at: [xa - 0.35, 0.95] }, { n: 'Bn', h: 'B', s: 'B', at: [xb + 0.35, 0.95] }]
      });
      const S = {}; let st = 0, t = 0, i = 0, w = 0, cfg = {};
      const Ud = 240, R = 1, Lh = 6, k = 1.4, J = 4, Tp = 0.3;
      S.step = kk => {
        st = kk; t = 0;
        cfg = [{ D: 0.5, ML: 0, pot: 0, w: 0, i: 0 }, { D: 0.85, ML: 8, pot: 0, w: 90, i: 6 }, { D: 0.6, ML: 4, pot: 0, w: 130, i: 0, J: 10 }, { D: 0.15, ML: 8, pot: 0, w: -90, i: -6 }, { D: 0.4, ML: 15, pot: 1, w: -35, i: 10.7 }, { D: 0.75, ML: 8, pot: 0 }][kk];
        if (cfg.w != null) { w = cfg.w; i = cfg.i; }
        B.labels();
      };
      S.update = (dt, P) => {
        t += dt;
        const D = st === 5 ? (P.D != null ? P.D : 0.75) : cfg.D, ML = st === 5 ? (P.ML != null ? P.ML : 8) : cfg.ML, pot = st === 5 ? !!P.pot : !!cfg.pot;
        const on = mod(t, Tp) < D * Tp;
        const n = 30, h = dt / n, Jm = cfg.J || J;
        if (st === 2 && w < 38) { w = 130; i = 0; }   /* 制动结束，回到高速重新刹一次 */
        for (let j = 0; j < n; j++) {
          const u = mod(t - dt + (j + 0.5) * h, Tp) < D * Tp ? Ud : -Ud;
          let di = (u - R * i - k * w) / Lh * h;
          if ((i >= 30 && di > 0) || (i <= -30 && di < 0)) di = 0;
          i += di;
          const Mm = k * i;
          let Ml = pot ? ML : (Math.abs(w) < 0.5 && Math.abs(Mm) <= ML ? Mm : ML * Math.sign(w || Mm));
          w += (Mm - Ml) / Jm * h;
          if (!pot && Math.abs(w) < 0.5 && Math.abs(Mm) <= ML) w = 0;
        }
        const u = on ? Ud : -Ud;
        const key = (i >= 0 ? 'p' : 'n') + (on ? '+' : '-');
        const I = { 'p+': 0, 'p-': 0, 'n+': 0, 'n-': 0 }; I[key] = Math.abs(i) / 15;
        const Sx = { T1: { on: on && i >= 0 }, T4: { on: on && i >= 0 }, T2: { on: !on && i < 0 }, T3: { on: !on && i < 0 }, D1: { on: on && i < 0 }, D4: { on: on && i < 0 }, D2: { on: !on && i >= 0 }, D3: { on: !on && i >= 0 }, M: { w: w / 25 } };
        B.set({ P: Ud, g: 0, A: on ? Ud : 0, Bn: on ? 0 : Ud }, I, Sx);
        const ub = (2 * D - 1) * Ud, M = k * i, nn = w * 60 / TAU;
        const q = Math.abs(nn) < 5 ? $t('静止') : nn > 0 ? (M >= 0 ? $t('I 正转电动') : $t('II 正转制动')) : (M <= 0 ? $t('III 反转电动') : $t('IV 反转制动'));
        W.hud(rows([[$t('此刻'), on ? $t('+U<sub>d</sub>（A 高 B 低）') : $t('−U<sub>d</sub>（A 低 B 高）')], [$t('平均电压 ū'), ub.toFixed(0) + ' V'], [$t('电流 i（A→B 为正）'), i.toFixed(1) + ' A', Math.abs(i) / 25], [$t('转速 n'), nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], [$t('象限'), q], [$t('母线功率 ū·i'), `${(ub * i / 1000).toFixed(2)} kW${ub * i < -20 ? $t('（回馈）') : ''}`]]));
      };
      return S;
    }
  });

  /* =====================================================================
     ch7  cascade control as signal flow (height = signal value)
     ===================================================================== */
  M3D.story('ctl', {
    title: '控制环：信号怎么绕一圈', wide: 1.55, cam: { r: 16, th: 0, ph: 0.7, target: [0, 0.6, 0.4] },
    steps: [
      { t: '开环：给定直接变成电压', hard: '<b>怎么看：</b>这里每根"导线"是一个<b>信号</b>，高度表示它的大小（不是电压）；小球表示信号的流动方向。左边是转速给定 n*，经变流器变成电枢电压，再让电机转起来，最右边是实际转速 n。每隔 8 秒会自动加速一次，第 4 秒突加负载：没有反馈，转速掉下去就回不来了。', soft: '<b>怎么看：</b>每根管子是一个"命令"或"读数"，高度表示它有多大。开环就像只踩油门、不看速度表：上坡（加负载）时车慢下来，你也不知道。' },
      { t: '加转速反馈和 P 控制器', hard: '把实际转速接回来，和给定相减得到<b>偏差 e</b>（中间那根导线）。P 控制器按偏差的大小给电压：偏差大就多给。加负载后转速掉一点，偏差出现，电压随之升高，转速回升了一大半，但<b>永远差一点</b>：P 控制需要一个偏差才能输出额外的电压。', soft: '现在开始看速度表了：慢了多少就多踩多少。可是上坡时你只有"慢了"才会多踩，所以总会比目标慢一点。' },
      { t: '加积分：PI 控制器', hard: '控制器里加上积分（I）：只要偏差还在，输出就一直慢慢加。负载后偏差先出现，然后被积分一点点"吃掉"，最终回到零：<b>稳态误差消失</b>。', soft: '再加一个习惯：只要还没到目标速度，就一点点越踩越用力，直到正好。上坡以后车速最终会回到目标。' },
      { t: '加电流内环和限幅', hard: '转速控制器不再直接给电压，而是给<b>电流给定 i*</b>；电流控制器再让实际电流跟上 i*。好处：电流给定被限幅在 ±30 A（看 i* 那根导线到顶就平了），起动和加负载时电流不会超标；而且电流环很快，转速环只需要"指挥"转矩。', soft: '再加一条规矩：大脑（转速控制器）只决定"要用多大的力"，腿（电流控制器）负责准确地用出这么大的力，而且最多只用到额定的两倍，不会拉伤。' },
      { t: '自己调参数', ctl: [{ k: 'kp', label: '<span class="hard">' + $t('转速环 K<sub>p</sub> 倍数') + '</span><span class="soft">' + $t('"多踩"的倍数') + '</span>', min: 0.3, max: 3, step: 0.05, v: 1, fmt: v => '×' + v.toFixed(2) }, { k: 'tn', label: '转速环 T<sub>n</sub> 倍数', min: 0.3, max: 3, step: 0.05, v: 1, hard: true, fmt: v => '×' + v.toFixed(2) }, { k: 'ml', label: $t('突加负载', 'p3d2'), min: 0, max: 25, step: 1, v: 15, hard: true, fmt: v => v + ' N·m' }],
        hard: 'K<sub>p</sub> 大：响应快但容易冲过头、来回晃；T<sub>n</sub> 小（积分快）：误差消得快，但也更容易振荡。看实际转速那根导线怎样追给定。动画放慢了 20 倍。', soft: '多踩一点（K<sub>p</sub> 大）反应快，但容易冲过头；"越踩越用力"加得太急（T<sub>n</sub> 小），车速会来回晃。' }
    ],
    build(W) {
      const Bk = (id, a, b, pa, pb, h, s, col) => ({ id, type: 'B', a, b, pa, pb, size: [0.55, 0.8], col, lbl: lbl(h, s) });
      const B = M3D.board(W, {
        hs: 0.028, hMax: 4.2, y: [0, 3.4], Vref: 100, box: [-6.5, 6.5, -2.4, 2.6], per: 0.8, speed: 1.0, band: 0,
        nodes: {
          ref: [[-6.2, -1.2, -5.0, -1.2]],
          e: [[-4.0, -1.2, -3.2, -1.2]],
          ir: [[-1.8, -1.2, -1.2, -1.2]],
          ei: [[-0.2, -1.2, 0.4, -1.2]],
          u: [[1.8, -1.2, 2.4, -1.2], [-3.2, -0.2, 2.4, -0.2], [2.4, -1.2, 2.4, -0.2]],
          ua: [[3.6, -1.2, 4.2, -1.2]],
          n: [[5.6, -1.2, 6.2, -1.2], [6.2, -1.2, 6.2, 2.0], [6.2, 2.0, -4.5, 2.0], [-4.5, 2.0, -4.5, -0.75]],
          i: [[4.9, -0.6, 4.9, 1.2], [4.9, 1.2, -0.7, 1.2], [-0.7, 1.2, -0.7, -0.75]]
        },
        parts: [
          Bk('K0', 'ref', 'u', [-5.0, -1.2], [-3.2, -0.2], $t('换算成电压'), $t('油门'), 0x5f6b7a),
          Bk('S1', 'ref', 'e', [-5.0, -1.2], [-4.0, -1.2], $t('Σ 偏差'), $t('比较'), 0x6a6f7a),
          Bk('RN', 'e', 'ir', [-3.2, -1.2], [-1.8, -1.2], $t('转速 PI'), $t('大脑'), 0x3a6fb0),
          Bk('S2', 'ir', 'ei', [-1.2, -1.2], [-0.2, -1.2], 'Σ', $t('比较'), 0x6a6f7a),
          Bk('RI', 'ei', 'u', [0.4, -1.2], [1.8, -1.2], $t('电流 PI'), $t('腿'), 0x3a6fb0),
          Bk('RNu', 'e', 'u', [-3.2, -0.2], [-1.8, -0.2], $t('转速 P / PI'), $t('大脑'), 0x3a6fb0),
          Bk('CV', 'u', 'ua', [2.4, -1.2], [3.6, -1.2], $t('变流器'), $t('阀门'), 0x5f6b7a),
          { id: 'MO', type: 'M', a: 'ua', b: 'n', pa: [4.2, -1.2], pb: [5.6, -1.2], lbl: lbl($t('电机'), $t('车')) }
        ],
        flows: [
          { id: 'f0', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-3.2, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f1', pts: [[-6.2, -1.2, 'ref'], [-5.0, -1.2, 'ref'], [-4.0, -1.2, 'e'], [-3.2, -1.2, 'e']] },
          { id: 'f2', pts: [[-3.2, -1.2, 'e'], [-1.8, -1.2, 'ir'], [-1.2, -1.2, 'ir'], [-0.2, -1.2, 'ei'], [0.4, -1.2, 'ei'], [1.8, -1.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'fP', pts: [[-3.6, -1.2, 'e'], [-3.2, -0.2, 'e'], [-1.8, -0.2, 'u'], [2.4, -0.2, 'u'], [2.4, -1.2, 'u']] },
          { id: 'f3', pts: [[2.4, -1.2, 'u'], [3.6, -1.2, 'ua'], [4.2, -1.2, 'ua'], [5.6, -1.2, 'n'], [6.2, -1.2, 'n']] },
          { id: 'fb', pts: [[6.2, -1.2, 'n'], [6.2, 2.0, 'n'], [-4.5, 2.0, 'n'], [-4.5, -0.75, 'n']] },
          { id: 'fi', pts: [[4.9, -0.6, 'i'], [4.9, 1.2, 'i'], [-0.7, 1.2, 'i'], [-0.7, -0.75, 'i']] }
        ],
        nodeLabels: [{ n: 'ref', h: '给定 n*', s: '目标速度', at: [-5.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'e', h: '偏差 e', s: '差多少', at: [-3.6, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'ir', h: '电流给定 i*', s: '要用的力', at: [-1.5, -1.65], fmt: v => U.f(v / 2.5, 1) + ' A' }, { n: 'n', h: '实际转速 n', s: '车速', at: [5.9, -1.65], fmt: v => U.f(v * 6, 0) + ' r/min' }, { n: 'i', h: '实际电流 i', s: '实际用的力', at: [2.0, 1.55], fmt: v => U.f(v / 2.5, 1) + ' A' }]
      });
      const S = {}; let st = 0, tv = 0, s = null;
      const R = 1, L = 0.01, k = 1.4, J = 0.05, Ts = 0.002, Imax = 30;
      const KpI = L / (2 * Ts), TnI = L / R, Te = 2 * Ts, KpN = J / (2 * k * Te), TnN = 4 * Te;
      const reset = () => { s = { w: 0, i: 0, u: 0, xn: 0, xi: 0, iref: 0, e: 0, uc: 0 }; };
      S.step = kk => {
        st = kk; tv = 0; reset();
        const base = ['ref', 'e', 'n', 'S1', 'CV', 'MO', 'ua', 'u', 'f3'];
        let list;
        if (kk === 0) list = ['ref', 'u', 'ua', 'n', 'K0', 'CV', 'MO', 'f0', 'f3'];
        else if (kk <= 2) list = base.concat(['RNu', 'fP', 'fb', 'f1']);
        else list = base.concat(['ir', 'ei', 'i', 'RN', 'S2', 'RI', 'f1', 'f2', 'fb', 'fi']);
        B.show(list); B.labels();
      };
      S.update = (dt, P) => {
        const slow = 20, dtr = dt / slow; tv += dt;
        const cyc = mod(tv, 8), wref = cyc > 0.5 ? 500 * TAU / 60 : 0, ML = cyc > 4 ? (st === 4 ? (P.ml != null ? P.ml : 15) : 15) : 0;
        if (cyc < dt * 1.5) reset();
        const kp = st === 4 ? (P.kp || 1) : 1, tn = st === 4 ? (P.tn || 1) : 1;
        const n = 40, h = dtr / n;
        for (let j = 0; j < n; j++) {
          const e = wref - s.w; s.e = e;
          let uc;
          if (st === 0) uc = k * wref;
          else if (st <= 2) { const Kv = 2.0; if (st === 2) s.xn += e / 0.03 * h; uc = k * wref + Kv * (e + (st === 2 ? s.xn : 0)); uc = Math.max(-240, Math.min(240, uc)); }
          else {
            let ir = KpN * kp * (e + s.xn); const sat = Math.abs(ir) > Imax; ir = Math.max(-Imax, Math.min(Imax, ir));
            if (!(sat && Math.sign(e) === Math.sign(ir))) s.xn += e / (TnN * tn) * h;
            s.iref = ir;
            const ei = ir - s.i; uc = KpI * (ei + s.xi); const satI = Math.abs(uc) > 240; uc = Math.max(-240, Math.min(240, uc)); if (!(satI && Math.sign(ei) === Math.sign(uc))) s.xi += ei / TnI * h;
          }
          s.uc = uc; s.u += (uc - s.u) / Ts * h;
          s.i += (s.u - R * s.i - k * s.w) / L * h;
          s.w += (k * s.i - ML) / J * h;
        }
        const rpm = s.w * 60 / TAU, rref = wref * 60 / TAU;
        const V = { ref: rref / 6, e: (rref - rpm) / 6 * (st === 0 ? 0 : 1), n: rpm / 6, u: s.uc / 3, ua: s.u / 3, ir: s.iref * 2.5, ei: (s.iref - s.i) * 2.5, i: s.i * 2.5 };
        const I = { f0: 0.5, f1: 0.5, f2: 0.5, fP: 0.5, f3: 0.5, fb: 0.5, fi: 0.5 };
        B.set(V, I, { MO: { w: s.w / 40 }, RN: { glow: st >= 3 && Math.abs(s.iref) >= Imax - 0.1 ? 0.8 : 0 } });
        const r = [[$t('给定 n*'), rref.toFixed(0) + ' r/min'], [$t('实际 n'), rpm.toFixed(0) + ' r/min', rpm / 600], [$t('偏差 e'), (st === 0 ? $t('（不测量）') : (rref - rpm).toFixed(1) + ' r/min')], [$t('负载'), ML > 0 ? ML + ' N·m' : $t('无', 'p3d2')]];
        if (st >= 3) r.push([$t('电流给定 i*'), `${s.iref.toFixed(1)} A${Math.abs(s.iref) >= Imax - 0.1 ? $t('（限幅）') : ''}`, Math.abs(s.iref) / 30], [$t('实际电流 i'), s.i.toFixed(1) + ' A', Math.abs(s.i) / 30]);
        r.push([$t('动画'), $t('放慢 20 倍，8 秒一轮')]);
        W.hud(rows(r));
      };
      return S;
    }
  });
})();
