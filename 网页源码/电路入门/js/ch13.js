/* 第 13 章：非正弦周期电路。习题在 d13.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch13 = {
  '基波幅值': '最慢那一路推多高', '有效值（取到这里）': '这几路合起来的发热本事', '有效值（完整波形）': '原波形的发热本事', '最高次数': '叠到第几路', '有效值': '发热本事相当于多大直流', '整流平均值': '翻正以后的平均高度', '平均值表读数': '便宜表报出的数', '读数误差': '便宜表差多少', '一次谐波电流': '慢节拍的水流', '三次谐波电流': '三倍节拍的水流', '五次谐波电流': '五倍节拍的水流', '总电流有效值': '总水流大小', '平均功率': '平均每秒做的功', '瞬时功率峰值': '最猛的一刻', '相电流有效值': '每根干管的水流', '中线电流有效值': '公共回水管的水流', '三次谐波占比': '杂节拍占几成'
};
Gloss.add([
  [['谐波'], '周期信号中频率为基波整数倍的正弦分量。', 'Oberschwingung (Harmonische)', 'harmonic', 13],
  [['基波'], '频率与原周期信号相同的那个正弦分量。', 'Grundschwingung', 'fundamental', 13],
  [['傅里叶级数'], '把周期函数写成直流分量与各次正弦分量之和。', 'Fourier-Reihe', 'Fourier series', 13],
  [['频谱'], '各次谐波幅值或有效值按频率排列的图。', 'Spektrum', 'spectrum', 13],
  [['总谐波畸变率', '畸变率'], '全部谐波有效值与基波有效值之比。', 'Klirrfaktor / THD', 'total harmonic distortion', 13],
  [['波形因数'], '有效值与整流平均值之比，正弦波约 1.11。', 'Formfaktor', 'form factor', 13]
]);
(function () {
  const { n, R } = DL, PI = Math.PI, RT2 = Math.SQRT2, D2R = PI / 180, TAU = 2 * PI;
  /* 峰值为 1 的几种波形：原函数和各次谐波（[次数, sin 系数, cos 系数]） */
  const WAVE = {
    sq: { l: '方波', f: x => Math.sin(x) >= 0 ? 1 : -1, h: k => k % 2 ? [4 / (PI * k), 0] : [0, 0], dc: 0, rms: 1, avg: 1 },
    tri: { l: '三角波', f: x => 2 / PI * Math.asin(Math.sin(x)), h: k => k % 2 ? [8 / (PI * PI * k * k) * ((k - 1) % 4 ? -1 : 1), 0] : [0, 0], dc: 0, rms: 1 / Math.sqrt(3), avg: 0.5 },
    saw: { l: '锯齿波', f: x => { const a = ((x + PI) % TAU + TAU) % TAU - PI; return a / PI; }, h: k => [2 / (PI * k) * (k % 2 ? 1 : -1), 0], dc: 0, rms: 1 / Math.sqrt(3), avg: 0.5 },
    hw: { l: '半波整流', f: x => Math.max(0, Math.sin(x)), h: k => k === 1 ? [0.5, 0] : k % 2 ? [0, 0] : [0, -2 / (PI * (k * k - 1))], dc: 1 / PI, rms: 0.5, avg: 1 / PI },
    sin: { l: '正弦波', f: x => Math.sin(x), h: k => k === 1 ? [1, 0] : [0, 0], dc: 0, rms: 1 / RT2, avg: 2 / PI }
  };
  const synth = (w, N, x) => { let s = w.dc; for (let k = 1; k <= N; k++) { const [a, b] = w.h(k); if (a) s += a * Math.sin(k * x); if (b) s += b * Math.cos(k * x); } return s; };
  const amp = (w, k) => Math.hypot(...w.h(k));
  const rmsN = (w, N) => { let s = w.dc * w.dc; for (let k = 1; k <= N; k++) s += amp(w, k) ** 2 / 2; return Math.sqrt(s); };

  M3D.story('c13', {
    title: '谐波：一个方波里藏着很多个正弦',
    softHud: true, wide: 1.15,
    cam: { target: [0, 0.6, 0], r: 14.5, th: 0.15, ph: 0.55 },
    steps: [
      { t: '把正弦一个个叠上去', q: '只用正弦波，能拼出方波吗？',
        g: { q: '方波里含有哪些频率？', o: ['基波和 3、5、7…次', '只有基波', '2、4、6…次'], a: 0, why: '这种对称方波只含奇次正弦。' },
        hard: '<p>u = (4U/π)(sin ωt + sin 3ωt/3 + sin 5ωt/5 + …)。拖最高次数，看电源节点的起落越来越像方波。</p>',
        qs: '只用平滑的起落，能拼出一刀切的方波吗？', gs: { q: '一刀切的方波里，混着哪些节拍？', o: ['慢的，再加快 3 倍、5 倍、7 倍……', '只有慢的那一种', '快 2 倍、4 倍、6 倍……'], why: '这种上下对称的方波，只需要快奇数倍的节拍。' },
        soft: '<p>一台慢泵打底，再叠上节拍快 3 倍、5 倍的小泵。叠得越多，水位起落越像一刀切。</p><p>拖“叠加到第几次”看。</p>',
        ctl: [{ k: 'N', label: '叠加到第几次', min: 1, max: 15, step: 2, v: 1, fmt: v => v + $t(' 次') }],
        k: '周期波形 = 一串正弦之和。', ks: '复杂起落可以拆成很多简单节拍。', hl: '奇次',
        yt: '傅里叶级数', y: { w: '相量法只能处理正弦量。', d: '把周期量写成直流与各次正弦之和。', u: '日常：均衡器按频段调音。工厂：电能质量分析仪显示各次谐波。' } },
      { t: '越高次越小', q: '高次分量要紧吗？',
        hard: '<p>方波第 k 次的幅值是基波的 1/k。右侧读数给出前几次的大小。波形有跳变，频谱衰减就慢。</p>',
        soft: '<p>快 3 倍的小泵力气只有打底那台的三分之一，快 5 倍的只有五分之一。</p><p>力气虽小，要拼出陡直的边，少不了它们。</p>',
        k: '跳变多，谐波衰减慢。', ks: '边越陡，快节拍越重要。', hl: '1/k',
        yt: '频谱', y: { w: '需要知道能量集中在哪些频率。', d: '各次分量幅值按频率排开。', u: '日常：手机录音软件的频谱图。工厂：振动监测靠频谱找故障轴承。' } },
      { t: '电感让快节拍过不去', q: '把方波送进 RL 电路，电阻上会是什么样？',
        g: { q: '电感对第 5 次谐波的感抗是基波的几倍？', o: ['5 倍', '1/5', '一样'], a: 0, why: 'X = kωL。' },
        hard: '<p>每个分量单独用相量法：I_k = U_k/|R + jkωL|。高次电流被压得更小，电阻电压变圆滑。</p>',
        qs: '把方波送进长水管再接细管，细管上的水位差会变成什么样？', gs: { q: '节拍快 5 倍，长水管的阻碍大几倍？', why: '节拍越快，惯性挡得越厉害：快 5 倍就挡 5 倍。' },
        soft: '<p>长水管惯性大：慢节拍还能跟上，快节拍刚起步就掉头了。</p><p>所以细管上的水位差圆滑多了。</p>',
        k: '各次谐波分别计算，再叠加瞬时值。', ks: '每个节拍单独过一遍，最后加起来。', hl: '分别',
        yt: '谐波分析法', y: { w: '阻抗随频率不同，不能用一个阻抗算整个波形。', d: '直流、各次谐波分别求解后按瞬时值叠加。', u: '日常：适配器输出端的滤波。工厂：变频器输出接电抗器滤谐波。' } },
      { t: '有效值按平方相加', q: '三个分量的有效值能直接相加吗？',
        g: { q: '3 V 的基波和 4 V 的三次谐波合起来，有效值是？', o: ['5 V', '7 V', '1 V'], a: 0, why: '不同频率的分量按平方和开方。' },
        hard: '<p>U = √(U_0² + U_1² + U_3² + …)。交叉项在一个周期里平均为零。</p>',
        qs: '几个节拍的“发热本事”能直接相加吗？', gs: { q: '3 V 的慢节拍和 4 V 的快节拍合起来，发热本事相当于多少？', why: '两笔账要先平方、相加、再开方，就像直角三角形的斜边。' },
        soft: '<p>各节拍各算各的发热账，账本相加，不是把水位直接加起来。</p><p>3 V 和 4 V 两种节拍合起来相当于 5 V，不是 7 V。</p>',
        k: 'U² = ΣU_k²。', ks: '先平方再相加，最后开方。', hl: '√',
        yt: '非正弦量的有效值', y: { w: '发热要用有效值，峰值不够。', d: '一个周期内的方均根值。', u: '日常：好万用表标着"真有效值"。工厂：按真有效值电流选导线。' } },
      { t: '只有同频率才做功', q: '基波电压和三次谐波电流相乘，平均下来有功率吗？',
        hard: '<p>平均功率 P = U_{0}I_0 + ΣU_{k}I_k cos φ_k。不同频率的乘积一个周期里正负抵消。</p>',
        qs: '慢节拍的水位差配快三倍的水流，平均做功吗？',
        soft: '<p>推和走不在一个节拍上，一会儿帮忙一会儿帮倒忙，算总账等于没做。</p><p>只有节拍一样才算做功。</p>',
        k: '功率按频率分别相加。', ks: '节拍对不上，白忙。', hl: '同频率',
        yt: '谐波功率', y: { w: '要算非正弦电路到底消耗多少。', d: '同频率电压电流产生平均功率，不同频率不产生。', u: '日常：电表计的就是平均功率。工厂：谐波电流占用容量却几乎不做功。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.09, hMax: 2.4, Vref: 14, box: [-4.6, 4.4, -2.6, 2.6],
        nodes: { s: [[-3.6, 0, -3.6, -1.8], [-3.6, -1.8, -1.4, -1.8]], a: [[1.2, -1.8, 3, -1.8], [3, -1.8, 3, -1.2]], o: [[-3.6, 0, -3.6, 1.6], [-3.6, 1.6, 3, 1.6], [3, 1.2, 3, 1.6]] },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-3.6, 0], pb: [-3.6, 0], lbl: { h: '方波源', s: '多台泵叠加' } },
          { id: 'w', type: 'W', a: 's', b: 'a', pa: [-1.4, -1.8], pb: [1.2, -1.8] },
          { id: 'L', type: 'L', a: 's', b: 'a', pa: [-1.4, -1.8], pb: [1.2, -1.8], lbl: { h: 'L', s: '长水管' } },
          { id: 'R', type: 'R', a: 'a', b: 'o', pa: [3, -1.2], pb: [3, 1.2], lbl: { h: 'R', s: '细管' } }
        ],
        flows: [{ id: 'i', pts: [[-3.6, 1.6, 'o'], [-3.6, 0, 'o'], [-3.6, 0, 's'], [-3.6, -1.8, 's'], [-1.4, -1.8, 's'], [1.2, -1.8, 'a'], [3, -1.8, 'a'], [3, -1.2, 'a'], [3, 1.2, 'o'], [3, 1.6, 'o'], [-3.6, 1.6, 'o']] }],
        nodeLabels: [{ n: 's', at: [-3.6, -2.5], h: '电源电压', s: '泵口水位', fmt: v => +v.toFixed(1) + ' V' }, { n: 'a', at: [3, -2.5], h: '电阻电压', s: '细管水位差', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 电路后面的波形板：一个周期。前 4 步画电源和电阻电压，第 5 步换成电阻功率 p(t) 和平均线 */
      const BX = [-3.3, 2.3, -3.2], wv = W.board2({ at: BX, w: 6, h: 2.6, xr: [0, TAU], yr: [-14, 14], lines: [{ col: 0x3fbf7f, r: 0.035 }, { col: 0xff5a4a, r: 0.04 }] });
      const pv = W.board2({ at: BX, w: 6, h: 2.6, xr: [0, TAU], yr: [0, 12], lines: [{ col: 0xffd166, r: 0.04 }] });
      const wave = (N, x, filt) => { let s = 0; for (let k = 1; k <= N; k += 2) { const U1 = 40 / (PI * k); s += filt ? U1 / Math.hypot(1, k) * Math.sin(k * x - Math.atan(k)) : U1 * Math.sin(k * x); } return s; };
      const pts = f => Array.from({ length: 241 }, (_, j) => { const x = j / 240 * TAU; return [x, f(x)]; });
      let step = 0, tt = 0, key = '';
      return {
        step(i) {
          step = i; tt = 0; key = ''; B.labels(); B.show(['s', 'a', 'o', 'U', 'R', 'i', i < 2 ? 'w' : 'L']);
          wv.show(i < 4); pv.show(i === 4);
          if (i < 4) W.label('wv', i < 2 ? { h: '绿：电源电压（一个周期）', s: '绿：泵口水位（一个周期）' } : { h: '绿：电源电压　红：电阻电压', s: '绿：泵口水位　红：细管水位差' }, wv.at(PI, 17.5));
          else W.label('wv', { h: '电阻功率 p(t)，横线是平均值', s: '细管的功率，横线是平均值' }, pv.at(PI, 13.6));
        },
        update(dt) {
          tt += dt;
          const th = tt * TAU / 5, N = step === 0 ? (P.N != null ? P.N : 1) : step >= 2 ? 15 : 7;
          let us = 0, ur = 0;
          for (let k = 1; k <= N; k += 2) {
            const U1 = 40 / (PI * k), z = Math.hypot(1, k), ph = Math.atan(k);
            us += U1 * Math.sin(k * th);
            ur += step < 2 ? U1 * Math.sin(k * th) : U1 / z * Math.sin(k * th - ph);
          }
          B.set({ s: us, a: ur, o: 0 }, { i: ur / 9 }, {});
          const x = th % TAU, k = step + ':' + N, filt = step >= 2;
          if (step < 4) {
            if (k !== key) { key = k; wv.draw(0, pts(q => wave(N, q, false))); wv.draw(1, step < 2 ? [] : pts(q => wave(N, q, true))); }
            wv.dot(0, x, wave(N, x, false), 0x3fbf7f); wv.dot(1, step < 2 ? null : x, step < 2 ? 0 : wave(N, x, filt), 0xff5a4a);
          } else {
            let avg = 0; for (let q = 1; q <= N; q += 2) avg += Math.pow(40 / (PI * q) / Math.hypot(1, q), 2) / 2 / 10;
            if (k !== key) { key = k; pv.draw(0, pts(q => Math.pow(wave(N, q, true), 2) / 10)); }
            pv.level(avg); pv.dot(0, x, ur * ur / 10, 0xffffff);
            W.label('avg', $t`平均 ${U.f(avg, 2, 'W')}`, pv.at(TAU + 0.55, avg), 'volt');
          }
          const V_ = x => U.f(x, 2, 'V'), bar = x => Math.abs(x) / 14;
          const e = k => 40 / (PI * k) / RT2;
          W.hud(M3D.rows(step < 2 ? [1, 3, 5, 7].map(k => [k + $t(' 次幅值'), V_(k <= N ? 40 / (PI * k) : 0), k <= N ? 40 / (PI * k) / 14 : 0])
            : step === 2 ? [1, 3, 5].map(k => [k + $t(' 次电流幅值'), U.f(40 / (PI * k) / (10 * Math.hypot(1, k)), 3, 'A'), 40 / (PI * k) / (10 * Math.hypot(1, k)) / 1])
              : step === 3 ? [['基波有效值', V_(e(1)), bar(e(1))], ['三次有效值', V_(e(3)), bar(e(3))], ['五次有效值', V_(e(5)), bar(e(5))], ['合计（平方和开方）', V_(Math.hypot(e(1), e(3), e(5))), bar(Math.hypot(e(1), e(3), e(5)))]]
                : [['电源瞬时值', V_(us), bar(us)], ['电阻电压', V_(ur), bar(ur)], ['电阻瞬时功率', U.f(ur * ur / 10, 2, 'W'), ur * ur / 10 / 12]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  const rlSpec = (wl, more) => Object.assign({ w: 21, h: 13, min: 10, color: false, gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]],
    parts: [{ id: 'U', k: 'AC', wf: 'sq', at: [3, 2, 3, 11], l: 'u', txt: '方波 10 V', v: 10 }, { id: 'L', k: 'L', at: [5, 2, 11, 2], l: 'L', txt: 'ω_{1}L = ' + wl + ' Ω', v: 1 }, R('R', [17, 2, 17, 11], 'R', 10, { side: -1 })] }, more || {});
  const exFig = el => { const S = DL.sch(el, rlSpec(10), false); return { tick: S.tick }; };
  const spectrum = (o, box, w, N) => {
    const x = o.ctx, max = Math.max(w.dc, amp(w, 1), amp(w, 2)) * 1.1, base = box.y + box.h - 16, bw = box.w / 16;
    x.strokeStyle = U.C.mut; x.beginPath(); x.moveTo(box.x, base); x.lineTo(box.x + box.w, base); x.stroke();
    for (let k = 0; k <= 15; k++) {
      const a = k ? amp(w, k) : w.dc, h = a / max * (box.h - 34);
      x.fillStyle = k <= N ? U.C.red : U.C.grid; x.fillRect(box.x + k * bw + bw * 0.2, base - h, bw * 0.6, h);
      U.text(x, String(k), box.x + k * bw + bw / 2, base + 9, U.C.mut, 'center', 11);
    }
    U.text(x, '频谱（按次数）', box.x, box.y + 6, U.C.mut, 'left', 12, 700);
  };

  /* 中线上的三次谐波：进阶图和软核简化版共用 */
  const neutralInit = ui => {
    const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '三次谐波有效值 I_3', min: 0, max: 7, step: 0.5, v: 5, fmt: v => +v.toFixed(1) + ' A' }], go);
    const ph = (k, x) => { const i1 = Math.sqrt(100 - st.a * st.a), e = [0, -120, 120][k]; return RT2 * (i1 * Math.sin((x + e) * D2R) + st.a * Math.sin(3 * (x + e) * D2R)); };
    const P = U.canvas(ui.plot, 360, o => {
      DL.plot(o, { box: { x: 46, y: 18, w: o.w - 60, h: 150 }, xr: [0, 360], yr: [-28, 28], yl: '相电流 / A', c: [0, 1, 2].map(k => ({ f: x => ph(k, x), col: [U.C.red, U.C.gold, U.C.blue][k], w: 1.6, m: 360 })) });
      DL.plot(o, { box: { x: 46, y: 200, w: o.w - 60, h: 130 }, xr: [0, 360], yr: [-32, 32], xl: 'ω_1 t / °', yl: '中线电流 / A', c: [{ f: x => ph(0, x) + ph(1, x) + ph(2, x), col: U.C.ink, m: 360 }] });
    });
    function go() { U.stats(ui.stats, [{ l: '相电流有效值', v: '10.0 A' }, { l: '中线电流有效值', v: U.f(3 * st.a, 1, 'A'), cls: 3 * st.a > 10 ? 'hot' : 'ok' }, { l: '三次谐波占比', v: Math.round(st.a * 10) + ' %' }]); P.redraw(); }
    go();
  };

  Course.chapter({
    id: 'ch13', n: 13, lite: true, t: '非正弦周期电路', nav: '谐波分析', de: 'Nichtsinusförmige periodische Vorgänge', s: '傅里叶级数、对称性、有效值与功率、谐波分别计算',
    h: '任何周期波形，都是一串正弦叠出来的',
    lede: ['实际电路里的电压电流常常不是正弦：整流、开关、饱和都会产生畸变。傅里叶级数把周期波形拆成直流和各次正弦，每个频率用相量法单独算，再叠加。有效值按平方和，功率按同频率分别相加。', '再怪的周期起落，都能拆成一慢带几快的几台泵；一台一台算，最后合起来。'],
    open: {
      q: '一套三相系统带着大量电脑电源，三根相线电流一样大，各 10 A，中线电流却超过 10 A。对称负载的中线不是应该没电流吗？',
      o: ['电流表在中线上读数不准', '电流不是正弦，其中的三次谐波在中线上相加而不抵消', '负载其实不对称'], a: 1,
      ans: ['开关电源取的是尖峰电流，含大量三次谐波。三相的基波互差 120°，在中线抵消；三次谐波互差 360°，即同相，在中线直接相加。例如每相基波 8.66 A、三次谐波 5 A（相电流有效值 10 A），中线电流就是 3 × 5 = 15 A。', '慢节拍三家错开，在回水管里正好抵消；快三倍的节拍三家却同步，全挤进回水管。每相 10 A 里有 5 A 是快节拍时，回水管里是 3 × 5 = 15 A，比干管还多。'],
      can: ['非正弦波怎样分解，哪些谐波会消失？', '非正弦量的有效值和功率怎么算？', '怎样分析非正弦激励下的电路？']
    },
    kp: ['傅里叶级数与频谱', '波形对称性', '有效值与平均值', '谐波功率', '谐波分别计算'],
    pre: ['ch5', 'ch8', 'ch10'],
    story: 'c13',
    intu: {
      p: [['线性电路满足叠加定理：把非正弦电源看成多个不同频率电源串联，分别求响应再相加。', '任何周期起落，都能拆成一台慢泵打底、几台快泵叠上。各泵的水流互不打扰，所以能一台台分开算。'],
        ['不同频率的分量互不干扰：有效值的平方、平均功率都可以逐项相加。', '三相里快 3 倍的节拍很特别：三家本来错开三分之一拍，快 3 倍后正好错开一整拍，等于同步，全挤进公共回水管。']],
      why3: ['谐波分析', ['相量法只适用于单一频率的正弦量。', '波形怪模怪样，直接算不动。'], ['拆成正弦后逐个用熟悉的方法。', '拆开算，再合起来。'], ['适配器的嗡嗡声、灯光调光器的干扰。', '电能质量治理、滤波器设计、中线过热。']]
    },
    eq: [['f(t) = A_0 + Σ(a_k cos kωt + b_k sin kωt)', '周期函数的傅里叶级数。'], ['u_{方} = (4U/π)·Σ sin(kωt)/k（k 为奇数）', '幅值 ±U 的对称方波。'], ['U = √(U_0² + U_1² + U_2² + …)', '非正弦量的有效值，U_k 是各次分量有效值。'], ['P = U_0 I_0 + Σ U_k I_k cos φ_k', '平均功率只由同频率分量产生。'], ['X_L = kωL，X_C = 1/(kωC)', '第 k 次谐波的电抗。'], ['I_N = 3·I_3', '对称三相三次谐波在中线上的电流（忽略更高的 3 的倍数次）。']],
    ana: { p: ['多台节拍成倍数的泵串在一起。'], rows: [['基波', '节拍最慢、打底的那台泵'], ['谐波', '节拍快整数倍的小泵'], ['频谱', '每台泵力气大小的清单'], ['有效值', '合起来的发热本事'], ['滤波', '让快节拍过不去']] },
    w: [
      { title: '波形合成和频谱', lite: { ctl: ['N'], stat: ['有效值'], chip: ['sq', 'tri'] }, ui: 'chips / ctls / plot / stats',
        how: ['选波形、拖最高次数。上图是叠出来的波形和原波形，下图是频谱。', '拖“最高次数”一台台加泵，红线越来越像灰线。下面的柱子是每台泵的力气。'],
        ana: '积木搭得越细，轮廓越接近原物。',
        guess: { q: ['三角波和方波相比，谐波衰减？', '三角波和方波比，快节拍小泵的力气掉得快还是慢？'], o: ['更快', '更慢', '一样'], a: 0, why: ['三角波连续无跳变，幅值按 1/k² 下降。', '三角波没有一刀切的跳变，快节拍小泵几乎用不上。'] },
        try: [['选方波，次数从 1 加到 15。', '顶部越来越平，跳变处总有一个小尖角。'], ['换成三角波。', '取到第 5 次就几乎重合。']],
        why3: ['对称性', '逐个积分求系数很费事。', '奇函数只有正弦项；半波对称只有奇次。', ['识别示波器上的波形含哪些频率。', '开关电源电磁干扰估算。']],
        init(ui) {
          let w = WAVE.sq;
          U.chips(ui.chips, ['sq', 'tri', 'saw', 'hw'].map(k => ({ k, label: WAVE[k].l })), k => { w = WAVE[k]; go(); }, 'sq');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'N', label: '最高次数 N', min: 1, max: 15, step: 1, v: 3 }], go);
          const P = U.canvas(ui.plot, 380, o => {
            const F = DL.plot(o, { box: { x: 46, y: 18, w: o.w - 60, h: 185 }, xr: [0, 720], yr: [-1.4, 1.4], xl: 'ωt / °', yl: '', c: [{ f: x => w.f(x * D2R), col: U.C.mut, w: 1.4, m: 500 }, { f: x => synth(w, st.N, x * D2R), col: U.C.red, m: 500 }] });
            spectrum(o, { x: 30, y: 235, w: o.w - 44, h: 140 }, w, st.N);
          });
          function go() { if (!st) return; U.stats(ui.stats, [{ l: '基波幅值', v: amp(w, 1).toFixed(3) }, { l: '有效值（取到这里）', v: rmsN(w, st.N).toFixed(3), cls: 'ok' }, { l: '有效值（完整波形）', v: w.rms.toFixed(3) }, { l: '最高次数', v: String(st.N) }]); P.redraw(); }
          go();
        } },
      { title: '有效值、平均值和万用表的"假读数"', only: 'hard', ui: 'chips / plot / stats / take',
        how: ['便宜的万用表测整流平均值再乘 1.11 当作有效值。换波形看误差。峰值都是 10 V。', '那种表默认你给的是正弦，别的波形它就蒙错。'],
        ana: '只会量平均身高的人，硬要报出"平方平均身高"。',
        guess: { q: '用平均值表测方波，读数？', o: ['偏大约 11 %', '偏小约 11 %', '准确'], a: 0, why: '方波平均值等于有效值，表又乘了 1.11。' },
        try: [['选正弦波。', '误差 0。'], ['选三角波。', '读数偏低约 4 %。']],
        why3: ['波形因数', '两种"平均"不是一回事。', '有效值由平方平均定义。', ['测调光灯电压要用真有效值表。', '变频器输出电流测量。']],
        init(ui) {
          let w = WAVE.sin;
          U.chips(ui.chips, ['sin', 'sq', 'tri', 'hw'].map(k => ({ k, label: WAVE[k].l })), k => { w = WAVE[k]; go(); }, 'sin');
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [0, 720], yr: [-12, 14], xl: 'ωt / °', yl: 'u / V', c: [{ f: x => 10 * w.f(x * D2R), col: U.C.red, l: '波形', m: 500 }, { f: x => Math.abs(10 * w.f(x * D2R)), col: U.C.gold, dash: [4, 3], w: 1.4, l: '整流后', m: 500 }] });
            U.hline(o.ctx, F, 10 * w.rms, U.C.ink, [2, 3]); U.hline(o.ctx, F, 10 * (w === WAVE.hw ? 1 / PI : w.avg), U.C.blue, [6, 3]);
          });
          function go() {
            const rms = 10 * w.rms, avg = 10 * w.avg, read = 1.1107 * avg, err = 100 * (read / rms - 1);
            U.stats(ui.stats, [{ l: '有效值', v: U.f(rms, 2, 'V'), cls: 'ok' }, { l: '整流平均值', v: U.f(avg, 2, 'V') }, { l: '平均值表读数', v: U.f(read, 2, 'V') }, { l: '读数误差', v: U.f(Math.abs(err) < 0.05 ? 0 : err, 1, '%'), cls: Math.abs(err) > 3 ? 'hot' : '' }]);
            ui.take.innerHTML = KIT.sub($t`黑色点线是有效值，蓝色虚线是整流平均值。波形因数 = ${(w.rms / w.avg).toFixed(2)}。`);
            P.redraw();
          }
          go();
        } },
      { title: '方波进 RL 电路：分别计算', only: 'hard', ui: 'ctls / sch + plot / stats',
        how: ['10 V 方波接 L 和 10 Ω 电阻串联。每个谐波单独用相量法算电流，再加起来。拖基波感抗。', '惯性越大，快节拍越过不去，水流越圆滑。'],
        ana: '沉的门推快了纹丝不动，慢慢推才开。',
        guess: { q: '基波感抗远大于 R 时，电流波形接近？', o: ['三角波', '方波', '正弦波'], a: 0, why: '电感对方波电压积分。' },
        try: [['感抗调到 0.5 Ω。', '电流几乎还是方波。'], ['感抗调到 50 Ω。', '电流近似三角波，幅度小得多。']],
        why3: ['谐波分别计算', '一个阻抗值代表不了所有频率。', '每个频率各算各的阻抗。', ['音箱分频网络。', '逆变器输出滤波电感。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'x', label: '基波感抗 ω_1 L', min: 0.5, max: 50, step: 0.5, log: true, v: 10, fmt: v => +v.toFixed(1) + ' Ω' }], go);
          const cur = (th, x) => { let s = 0; for (let k = 1; k <= 61; k += 2) s += 40 / (PI * k) / Math.hypot(10, k * x) * Math.sin(k * th - Math.atan(k * x / 10)); return s; };
          const P = U.canvas(ui.plot, 220, o => {
            DL.plot(o, { xr: [0, 720], yr: [-1.4, 1.6], xl: 'ω_1 t / °', yl: 'i / A', c: [{ f: a => WAVE.sq.f(a * D2R), col: U.C.mut, w: 1.2, m: 500, l: '方波电压÷10' }, { f: a => cur(a * D2R, st.x), col: U.C.red, m: 400, l: '电流' }] });
          });
          function go() {
            const ik = k => 40 / (PI * k) / Math.hypot(10, k * st.x) / RT2;
            let sum = 0; for (let k = 1; k <= 199; k += 2) sum += ik(k) ** 2;
            S = DL.sch(ui.sch, rlSpec(+st.x.toFixed(1), { alt: '方波电源接 RL 电路' }), false);
            S.show({ V: {}, I: { U: -Math.sqrt(sum), L: Math.sqrt(sum), R: Math.sqrt(sum) } });
            U.stats(ui.stats, [{ l: '一次谐波电流', v: U.f(ik(1), 3, 'A') }, { l: '三次谐波电流', v: U.f(ik(3), 3, 'A') }, { l: '五次谐波电流', v: U.f(ik(5), 3, 'A') }, { l: '总电流有效值', v: U.f(Math.sqrt(sum), 3, 'A'), cls: 'ok' }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '不同频率不做功', only: 'hard', ui: 'ctls / plot / stats',
        how: ['电压固定为基波 10 V。改变电流的频率次数和相位，看瞬时功率的平均值。', '推的节拍和走的节拍成倍数时，看总账是不是零。'],
        ana: '秋千一秒摆一次，你一秒推三下，有帮有倒，白费力。',
        guess: { q: '电流是三次谐波时，平均功率？', o: ['0', '和基波一样', '是基波的 1/3'], a: 0, why: '不同频率正弦的乘积在一个公共周期里平均为零。' },
        try: [['次数取 1，相位 0。', '平均功率 20 W。'], ['次数改为 3。', '功率曲线仍有起伏，平均为 0。']],
        why3: ['正交性', '两个频率的乘积看着不为零。', '对整周期积分等于零。', ['谐波电流发热却几乎不增加电表读数。', '锁相放大器只挑出同频率成分。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'k', label: '电流的谐波次数', min: 1, max: 5, step: 1, v: 1, fmt: v => v + $t(' 次') }, { k: 'p', label: '电流滞后角', min: 0, max: 90, step: 15, v: 0, fmt: v => v + '°' }], go);
          const P = U.canvas(ui.plot, 240, o => {
            const u = x => 10 * RT2 * Math.sin(x * D2R), i = x => 2 * RT2 * Math.sin((st.k * x - st.p) * D2R);
            const F = DL.plot(o, { xr: [0, 360], yr: [-45, 55], xl: 'ω_1 t / °', yl: '', c: [{ f: u, col: U.C.blue, w: 1.4, l: 'u / V' }, { f: x => 5 * i(x), col: U.C.gold, w: 1.4, l: 'i×5 / A', m: 400 }, { f: x => u(x) * i(x), col: U.C.red, l: 'p / W', m: 400 }] });
            U.hline(o.ctx, F, st.k === 1 ? 20 * Math.cos(st.p * D2R) : 0, U.C.red, [5, 4]); U.hline(o.ctx, F, 0, U.C.mut);
          });
          function go() { U.stats(ui.stats, [{ l: '平均功率', v: U.f(st.k === 1 ? 20 * Math.cos(st.p * D2R) : 0, 1, 'W'), cls: st.k === 1 ? 'ok' : '' }, { l: '瞬时功率峰值', v: U.f(Math.max(...DL.sample(x => Math.abs(40 * Math.sin(x * D2R) * Math.sin((st.k * x - st.p) * D2R)), [0, 360], 720).map(a => a[1])), 1, 'W') }]); P.redraw(); }
          go();
        } },
      { title: '公共回水管里怎么会有水', only: 'soft', lite: { ctl: ['a'], stat: ['相电流有效值', '中线电流有效值'] }, ui: 'ctls / plot / stats',
        how: '每根干管里的水流固定 10 A，拖快三倍节拍的那一份。上面是三根干管，下面是公共回水管。',
        ana: '慢节拍三家错开，抵消掉了；快三倍的节拍三家同步，全挤进公共回水管。',
        guess: { q: '快三倍的节拍有 5 A 时，公共回水管里是多少？', o: ['15 A', '5 A', '0'], a: 0, why: '三家同时出力，直接加起来：3 × 5 = 15 A。' },
        why3: ['零序谐波', '对称三相本应互相抵消。', '3 的整数倍次谐波三相同相。', ['机房中线需要加粗。', '变压器接三角形绕组给三次谐波提供环流通路。']],
        init: neutralInit },
      { title: '中线上的三次谐波', adv: true, ui: 'ctls / plot / stats',
        how: '每相电流有效值固定 10 A，拖三次谐波含量。上面是三相电流，下面是中线电流。',
        guess: { q: '三次谐波占 50 % 时（有效值 5 A），中线电流？', o: ['15 A', '5 A', '0'], a: 0, why: '三相三次谐波同相，直接相加。' },
        try: [['三次谐波调为 0。', '中线电流为 0。'], ['调到 6 A。', '中线 18 A，明显超过相线。']],
        why3: ['零序谐波', '对称三相本应互相抵消。', '3 的整数倍次谐波三相同相。', ['机房中线需要加粗。', '变压器接三角形绕组给三次谐波提供环流通路。']],
        init: neutralInit }
    ],
    derive: [['① 系数公式：', '<span class="f">a_k = (2/T)∫f(t)cos kωt dt，b_k = (2/T)∫f(t)sin kωt dt</span>依据是不同次数的正弦、余弦在一个周期内两两正交。'],
      ['② 方波：', '奇函数只有 b_k。b_k = (4U/T)∫_{0}^{T/2} sin kωt dt = 2U(1 − cos kπ)/(kπ)，偶次为 0，奇次为<span class="f">b_k = 4U/(kπ)</span>'],
      ['③ 有效值：', '把级数平方后对周期平均，交叉项全部为零，剩下各项平方的平均：<span class="f">U² = U_0² + ΣU_k²</span>'],
      ['④ 中线电流：', '第 k 次谐波三相的相位差是 k × 120°。k = 3、9、… 时为 360° 的整数倍，三者同相相加。'],
      ['⑤ 交叉项为什么是零：', '<span class="f">sin mx·sin nx = [cos(m−n)x − cos(m+n)x]/2</span>m ≠ n 时右边两个余弦都在一个周期里走整数个来回，平均为 0；m = n 时第一项变成 1，平均值是 1/2。有效值平方相加、功率只认同频率，靠的都是这一条。'],
      ['⑥ 截到第几次够用：', '峰值 U = 1 的方波，取到第 15 次时有效值为 0.987，比完整波形的 1 少约 1.3 %。但跳变处的尖角去不掉：项数再多，峰值仍约 1.18，即超出跳变量 2U 的约 9 %（吉布斯现象），只是尖角越来越窄。'],
      ['⑦ 谐波和功率因数：', '电压是正弦时，只有电流基波做功：P = U·I_1·cos φ_1，而 S = U·I。所以<span class="f">λ = (I_1/I)·cos φ_1</span>开头那台开关电源 I_1 = 8.66 A、I_3 = 5 A，即使 cos φ_1 = 1，功率因数也只有约 0.87；电容补偿对这一部分无效。']],
    ex: { t: '方波作用于 RL 电路', stem: '幅值 10 V 的对称方波接 R = 10 Ω 与 L 串联，基波感抗 10 Ω。求 1、3、5 次谐波电流有效值。', fig: exFig,
      sol: ['方波第 k 次幅值 40/(kπ) V，有效值 40/(√2·kπ)：9.00 V、3.00 V、1.80 V。', '阻抗模 √(10² + (10k)²)：14.14 Ω、31.62 Ω、50.99 Ω。', '电流有效值 I_1 = 0.637 A，I_3 = 0.095 A，I_5 = 0.035 A。', '高次电流衰减比电压更快：除了电压按 1/k，阻抗还按约 k 增大。'] },
    mis: [['有效值等于各次有效值之和', ['应是平方和再开方。直接相加只在同频同相时成立。', '不同节拍不能直接叠水位。']],
      ['电压和电流的任意分量相乘都有功率', ['只有同频率分量有平均功率。', '节拍对不上，总账为零。']],
      ['用基波阻抗去除整个非正弦电压就得到电流', ['每个频率的阻抗不同，必须分别计算。', '一把尺子量不了所有节拍。'], 'hard'],
      ['各次谐波的相量可以直接相加', ['不同频率的相量转速不同，只能把瞬时值相加。', '不同转速的指针拼在一起没意义。'], 'hard']],
    flow: [['分解', '查级数表、用对称性', '拆成几台泵', 'A_0 + Σ'], ['逐个求解', '直流开短路，交流用 kω', '一台一台算', 'Z(kω)'], ['叠加瞬时值', 'i = Σi_k', '水流合起来', 'Σ'], ['有效值与功率', '平方和、同频相乘', '账分开记再加', 'U² = ΣU_k²']],
    refs: { cn: '"电路"课"非正弦周期电流电路和信号的频谱"部分：傅里叶分解、有效值、平均功率、谐波计算法、对称三相中的高次谐波。', de: 'Grundlagen der Elektrotechnik：nichtsinusförmige periodische Größen、Fourier-Analyse、Effektivwert、Klirrfaktor、Verzerrungsblindleistung。', en: 'Circuit Analysis：Fourier series，symmetry，RMS and average power of periodic signals，harmonic analysis。', diff: '德国常用 Klirrfaktor（谐波有效值与总有效值之比）和 THD 两种定义，数值不同，看清分母。"整流平均值"德文称 Gleichrichtwert，"波形因数"称 Formfaktor。' },
    link: [['游戏模电：整流与滤波', '../电子过山车/index.html'], ['LE-EA：PWM 谐波与功率因数', '../电力电子与电气传动入门/index.html']],
    key: [['跳变决定谐波衰减快慢', 'w0'], ['有效值按平方和', 'm3'], ['三次谐波在中线相加', 'w4']],
    sum: '周期量 = 直流 + 各次正弦；对称性决定哪些项消失；有效值按平方和；只有同频率分量做功；电路按频率分别求解后叠加瞬时值。',
    sumS: '起落可以拆成几台泵分开算；发热账按平方记；三相里快 3 倍的节拍全挤进中线。',
    cheat: [['b_k = 4U/(kπ)（奇次）', '方波'], ['8U/(k²π²)（奇次）', '三角波幅值'], ['U² = ΣU_k²', '有效值'], ['P = ΣU_k I_k cos φ_k', '平均功率'], ['X_k = kωL 或 1/(kωC)', '谐波电抗'], ['I_N = 3 I_3', '中线三次谐波']],
    quiz: [
      { q: '三相每相电流里含 2 A 的三次谐波（快三倍的节拍），中线里这一部分是多少？', o: ['6 A', '2 A', '0'], a: 0, why: '三相同步，直接相加：3 × 2 = 6 A。' },
      { q: '想让拼出来的方波边沿更陡，应该怎么做？', o: ['叠上更多高次谐波（快节拍小泵）', '加大基波（打底那台泵）', '去掉高次谐波'], a: 0, why: '边越陡，越需要高次谐波；只加大基波，只会让整体起落变高。' },
      { q: '对直流分量，电感和电容分别相当于？', o: ['短路、开路', '开路、短路', '都开路'], a: 0, why: 'ω = 0。', hard: true },
      { q: '满足半波对称 f(t + T/2) = −f(t) 的波形含有？', o: ['只有奇次谐波', '只有偶次谐波', '只有直流'], a: 0, why: '偶次项在半周期平移后不变号，只能为零。', hard: true },
      { q: 'u = 10 + 10√2 sin ωt V，有效值？', o: ['14.1 V', '20 V', '10 V'], a: 0, why: '√(10² + 10²)。', hard: true },
      { q: '对称三相中，五次谐波在中线上？', o: ['抵消', '相加', '是基波的 5 倍'], a: 0, why: '5 × 120° 仍是互差 120°（次序反过来）。', hard: true }
    ]
  });
})();
