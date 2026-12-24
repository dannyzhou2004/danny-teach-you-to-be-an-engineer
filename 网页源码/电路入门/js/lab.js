/* 实验台：六个综合任务，每个给定指标，自己调元件达标。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).lab = {
  '负载功率': '用水处得到的动力', '离最大值': '还差几成', '带载电压': '接上用水处以后的水位', '空载电压': '不用水时的水位', '分压器自身耗电': '白白流掉的水', '时间常数': '快慢', '充到 63 % 的时刻': '灌到六成多的时间', '过冲': '冲过头多少', '稳定用时': '多久不再晃', '阻尼比': '刹车够不够狠', '谐振频率': '最合拍的节拍', '品质因数': '能攒出几倍', '功率因数': '干活的占几成', '线路电流': '长水管里的水流', '负载性质': '谁占上风', '指标': '过关没有'
};
(function () {
  const { n, R, V, C, L } = DL, PI = Math.PI, W0 = 100 * PI;
  const pass = ok => ({ l: '指标', v: ok ? '达标' : '未达标', cls: ok ? 'ok' : 'hot' });
  const par = (a, b) => a * b / (a + b);
  const stepY = (z, t) => {
    if (z < 0.9999) { const wd = Math.sqrt(1 - z * z); return 1 - Math.exp(-z * t) * (Math.cos(wd * t) + z / wd * Math.sin(wd * t)); }
    if (z < 1.0001) return 1 - Math.exp(-t) * (1 + t);
    const d = Math.sqrt(z * z - 1), s1 = -z + d, s2 = -z - d;
    return 1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2);
  };
  /* 超调量和进入 ±2 % 带的时刻（归一化时间） */
  const spec = z => { let ts = 0, mx = 1; for (let k = 1; k <= 8000; k++) { const t = k * 0.005, y = stepY(z, t); if (Math.abs(y - 1) > 0.02) ts = t; if (y > mx) mx = y; } return { os: 100 * (mx - 1), ts }; };

  Course.chapter({
    id: 'lab', t: '设计题', nav: '实验台', de: 'Labor: Entwurfsaufgaben', s: '六个带指标的综合任务：匹配、分压、定时、阻尼、调谐、补偿',
    h: '给你指标，你来选元件',
    lede: ['前面各章学的是"给电路求结果"，工程里更多是反过来：给定指标，选元件值。下面六个任务各考一章的核心，调到"达标"为止，再想一想为什么只能这样选。', '这里没有新公式。拧一拧、看一看，达标了再回头想为什么。'],
    w: [
      { title: '任务一：让负载拿到最大功率', ui: 'ctls / sch + plot / stats',
        how: ['24 V 电源经一个电阻网络接负载。调 R_L，让负载功率达到最大值的 99 % 以上。先算戴维南等效再动手。', '拧一拧用水那头的细管，让它拿到的动力最多。'],
        ana: '门开多大过的人最多：太窄挤不动，太宽人走得散。',
        guess: { q: '最大功率点的 R_L 等于哪个值？', o: ['从端口看进去的等效电阻', '中间那只 12 Ω', '三只电阻之和'], a: 0, why: '先做戴维南等效，再匹配。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '负载电阻 R_L', min: 1, max: 40, step: 0.5, v: 20, fmt: v => +v.toFixed(1) + ' Ω' }], go);
          const pw = r => (16 / (8 + r)) ** 2 * r;
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [0, 40], yr: [0, 9.5], xl: 'R_L / Ω', yl: 'P / W', c: [{ f: pw, col: U.C.red }] });
            U.dot(o.ctx, F, st.r, pw(st.r), U.C.ink, 6);
          });
          function go() {
            S = DL.sch(ui.sch, { w: 29, h: 14, min: 10, color: false, alt: '电源经电阻网络接负载', gnd: [[3, 12]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[23, 2], [25, 2]], [[3, 12], [25, 12]]], parts: [V('U', [3, 2, 3, 12], 'U', 24), R('R1', [5, 2, 11, 2], 'R_1', 6), R('R2', [14, 2, 14, 12], 'R_2', 12), R('R3', [17, 2, 23, 2], 'R_3', 4), R('RL', [25, 2, 25, 12], 'R_L', st.r, { side: -1 })] });
            const p = pw(st.r), m = 100 * p / 8;
            U.stats(ui.stats, [{ l: '负载功率', v: U.f(p, 2, 'W') }, { l: '离最大值', v: U.f(100 - m, 1, '%') }, pass(m >= 99)]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '任务二：带负载也稳在 5 V 附近', ui: 'ctls / sch / stats / take',
        how: ['12 V 分压给 1 kΩ 负载。指标：带载 4.9 到 5.1 V，并且拔掉负载后不超过 5.5 V。', '接上和拔掉用水处，水位都要差不多。'],
        ana: '主河道远大于取水口，取水才不影响水位。',
        guess: { q: '要让带载和空载电压接近，分压电阻应当？', o: ['远小于负载电阻', '远大于负载电阻', '等于负载电阻'], a: 0, why: '分压器自身电流远大于负载电流时，负载影响小。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '上臂 R_1', min: 50, max: 3000, step: 10, v: 1400, fmt: v => v + ' Ω' }, { k: 'b', label: '下臂 R_2', min: 50, max: 3000, step: 10, v: 1000, fmt: v => v + ' Ω' }], go);
          function go() {
            const p = par(st.b, 1000), u = 12 * p / (st.a + p), uo = 12 * st.b / (st.a + st.b), loss = 12 * 12 / (st.a + p) - u * u / 1000;
            S = DL.sch(ui.sch, { w: 25, h: 14, min: 10, color: false, alt: '带负载的分压器', gnd: [[3, 12]], wires: [[[3, 2], [11, 2]], [[11, 7], [20, 7]], [[3, 12], [20, 12]]], parts: [V('U', [3, 2, 3, 12], 'U', 12), R('a', [11, 2, 11, 7], 'R_1', st.a), R('b', [11, 7, 11, 12], 'R_2', st.b), R('L', [20, 7, 20, 12], 'R_L', 1000)] });
            const ok = u >= 4.9 && u <= 5.1 && uo <= 5.5;
            U.stats(ui.stats, [{ l: '带载电压', v: U.f(u, 2, 'V') }, { l: '空载电压', v: U.f(uo, 2, 'V') }, { l: '分压器自身耗电', v: U.f(loss * 1000, 0, 'mW') }, pass(ok)]);
            ui.take.innerHTML = KIT.sub(ok ? $t`达标了。注意分压器自己耗掉的功率：阻值越小电压越稳，浪费也越大，这就是要用稳压器的原因。` : $t`先看带载电压，再看空载电压。`);
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '任务三：做一个 1 ms 的定时', ui: 'ctls / sch + plot / stats',
        how: ['RC 充电电路，指标：时间常数 1 ms，误差不超过 5 %。调 R 和 C。', '调细管和水箱，让水灌到六成多正好用 1 毫秒。'],
        ana: '管子细一半、水箱大一倍，灌满的时间不变。',
        guess: { q: 'R = 10 kΩ 时 C 应取？', o: ['100 nF', '1 µF', '10 nF'], a: 0, why: 'τ = RC。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 1, max: 100, step: 0.5, v: 4.5, fmt: v => +v.toFixed(1) + ' kΩ' }, { k: 'c', label: '电容 C', min: 10, max: 1000, step: 10, v: 100, fmt: v => v + ' nF' }], go);
          const P = U.canvas(ui.plot, 220, o => {
            const tau = st.r * st.c / 1000;
            const F = DL.plot(o, { xr: [0, 5], yr: [0, 6], xl: 't / ms', yl: 'u_C / V', c: [{ f: t => 5 * (1 - Math.exp(-t / tau)), col: U.C.red }] });
            U.hline(o.ctx, F, 5 * 0.632, U.C.mut, [4, 4]); U.vline(o.ctx, F, 1, U.C.blue, [4, 4]); if (tau <= 5) U.dot(o.ctx, F, tau, 5 * 0.632, U.C.ink, 5);
          });
          function go() {
            const tau = st.r * st.c / 1000;
            S = DL.sch(ui.sch, { w: 20, h: 13, min: 10, color: false, alt: 'RC 充电电路', gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [15, 2]], [[3, 11], [15, 11]]], parts: [V('U', [3, 2, 3, 11], 'U', 5), R('R', [5, 2, 11, 2], 'R', st.r * 1000), C('C', [15, 2, 15, 11], 'C', st.c * 1e-9, { side: -1 })] }, false);
            S.show({ V: {}, I: { U: -0.3, R: 0.3, C: 0.3 } });
            U.stats(ui.stats, [{ l: '时间常数', v: U.f(tau, 3, 'ms') }, { l: '充到 63 % 的时刻', v: U.f(tau, 3, 'ms') }, pass(Math.abs(tau - 1) <= 0.05)]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '任务四：快而不冲', ui: 'ctls / sch + plot / stats',
        how: ['串联 RLC（L = 10 mH，C = 1 µF）接 10 V 阶跃。指标：过冲不超过 5 %，并在 0.45 ms 内稳定到 ±2 %。', '刹车太松会冲过头，太紧又慢吞吞，找中间那一档。'],
        ana: '倒车入位：一把到位，不过线也不磨蹭。',
        guess: { q: '最快又几乎不冲的阻尼比大约是？', o: ['0.7 到 0.8', '0.1', '2'], a: 0, why: '略欠阻尼比临界阻尼更快进入误差带。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 10, max: 600, step: 2, v: 40, fmt: v => v + ' Ω' }], go);
          const P = U.canvas(ui.plot, 220, o => {
            const z = st.r / 200;
            const F = DL.plot(o, { xr: [0, 1.5], yr: [0, 19], xl: 't / ms', yl: 'u_C / V', c: [{ f: t => 10 * stepY(z, t * 10), col: U.C.red, m: 500 }] });
            U.hline(o.ctx, F, 10.2, U.C.mut, [3, 3]); U.hline(o.ctx, F, 9.8, U.C.mut, [3, 3]); U.vline(o.ctx, F, 0.45, U.C.blue, [4, 4]);
          });
          function go() {
            const z = st.r / 200, s = spec(z), ts = s.ts / 10;
            S = DL.sch(ui.sch, { w: 27, h: 13, min: 10, color: false, alt: '串联 RLC 阶跃电路', gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]], parts: [V('U', [3, 2, 3, 11], 'U', 10), R('R', [5, 2, 11, 2], 'R', st.r), L('L', [13, 2, 21, 2], 'L', 0.01), C('C', [23, 2, 23, 11], 'C', 1e-6, { side: -1 })] }, false);
            S.show({ V: {}, I: { U: -0.02, R: 0.02, L: 0.02, C: 0.02 } });
            U.stats(ui.stats, [{ l: '阻尼比', v: z.toFixed(2) }, { l: '过冲', v: U.f(s.os, 1, '%') }, { l: '稳定用时', v: U.f(ts, 3, 'ms') }, pass(s.os <= 5 && ts <= 0.45)]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '任务五：调谐到 1 kHz', ui: 'ctls / sch + plot / stats',
        how: ['串联谐振电路。指标：谐振频率 990 到 1010 Hz，品质因数不低于 10。', '让它只认每秒一千下的节拍，而且认得很死。'],
        ana: '音叉只认自己的那个音。',
        guess: { q: '谐振频率定了以后，想提高 Q 应当？', o: ['增大 L/C 比值或减小 R', '增大 R', '同时增大 L 和 C'], a: 0, why: 'Q = √(L/C)/R。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'l', label: '电感 L', min: 5, max: 200, step: 0.5, v: 10, fmt: v => +v.toFixed(1) + ' mH' }, { k: 'c', label: '电容 C', min: 0.1, max: 5, step: 0.05, v: 1, fmt: v => v.toFixed(2) + ' µF' }, { k: 'r', label: '电阻 R', min: 1, max: 100, step: 1, v: 40, fmt: v => v + ' Ω' }], go);
          const q = () => ({ f0: 1 / (2 * PI * Math.sqrt(st.l * 1e-9 * st.c)), Q: Math.sqrt(st.l * 1e3 / st.c) / st.r });
          const P = U.canvas(ui.plot, 220, o => {
            const { f0, Q } = q(), F = DL.plot(o, { xr: [200, 3000], yr: [0, 1.1], xl: 'f / Hz', yl: 'I / I_0', c: [{ f: f => 1 / Math.sqrt(1 + (Q * (f / f0 - f0 / f)) ** 2), col: U.C.red, m: 600 }] });
            U.vline(o.ctx, F, 1000, U.C.blue, [4, 4]);
          });
          function go() {
            const { f0, Q } = q();
            S = DL.sch(ui.sch, { w: 27, h: 13, min: 10, color: false, alt: '串联谐振电路', gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [13, 2]], [[21, 2], [23, 2]], [[3, 11], [23, 11]]], parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'U', txt: '1 V', v: 1 }, R('R', [5, 2, 11, 2], 'R', st.r), L('L', [13, 2, 21, 2], 'L', st.l * 1e-3), C('C', [23, 2, 23, 11], 'C', st.c * 1e-6, { side: -1 })] }, false);
            S.show({ V: {}, I: { U: -0.05, R: 0.05, L: 0.05, C: 0.05 } });
            U.stats(ui.stats, [{ l: '谐振频率', v: U.f(f0, 0, 'Hz') }, { l: '品质因数', v: Q.toFixed(1) }, pass(f0 >= 990 && f0 <= 1010 && Q >= 10)]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '任务六：把功率因数补到 0.95', ui: 'ctls / sch + plot / stats',
        how: ['230 V、50 Hz 线路上的 1.5 kW 电动机，功率因数 0.6。指标：补到 0.95 以上，并且不能过补偿成容性。', '在电机旁放一只大小合适的缓冲水箱。'],
        ana: '缓冲水箱不是越大越好。',
        guess: { q: '所需电容大约是？', o: ['90 到 100 µF', '1 µF', '1000 µF'], a: 0, why: 'C = P(tan φ_1 − tan φ_2)/(ωU²)。' },
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'c', label: '补偿电容 C', min: 0, max: 200, step: 5, v: 0, fmt: v => v + ' µF' }], go);
          const calc = c => { const Q = 2000 - W0 * c * 1e-6 * 52900, S_ = Math.hypot(1500, Q); return { Q, pf: 1500 / S_, I: S_ / 230 }; };
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [0, 200], yr: [0.4, 1.05], xl: 'C / µF', yl: '功率因数', c: [{ f: c => calc(c).pf, col: U.C.red }] });
            U.hline(o.ctx, F, 0.95, U.C.mut, [4, 4]); U.dot(o.ctx, F, st.c, calc(st.c).pf, U.C.ink, 6);
          });
          function go() {
            const q = calc(st.c), parts = [{ id: 'U', k: 'AC', at: [3, 2, 3, 12], l: 'U', txt: '230 V', v: 230 }, { id: 'M', k: 'Z', at: [13, 2, 13, 12], l: '电动机', txt: '1.5 kW', v: 1 }], wires = [[[3, 2], [13, 2]], [[3, 12], [13, 12]]];
            if (st.c > 0) { parts.push(C('C', [21, 2, 21, 12], 'C', st.c * 1e-6, { side: -1 })); wires.push([[13, 2], [21, 2]], [[13, 12], [21, 12]]); }
            S = DL.sch(ui.sch, { w: 25, h: 14, min: 10, color: false, alt: '电动机与补偿电容', gnd: [[3, 12]], wires, parts }, false);
            S.show({ V: {}, I: { U: -q.I, M: 1500 / 0.6 / 230, C: W0 * st.c * 1e-6 * 230 } });
            U.stats(ui.stats, [{ l: '功率因数', v: q.pf.toFixed(3) }, { l: '线路电流', v: U.f(q.I, 2, 'A') }, { l: '负载性质', v: q.Q > 1 ? '感性' : q.Q < -1 ? '容性' : '纯阻性' }, pass(q.pf >= 0.95 && q.Q >= 0)]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } }
    ],
    tasks: [
      ['任务一达标后，算一下此时负载功率占戴维南电源发出功率的几成。', '正好一半：匹配时内阻和负载各分一半，效率 50 %。所以供电系统从不按匹配来设计。'],
      ['任务二里先按空载算：R_1 = 1.4 kΩ、R_2 = 1 kΩ。空载 5 V，看带载多少。', '带载只有约 3.2 V。分压器不能当电源用，除非它的阻值远小于负载。'],
      ['任务三里保持 τ = 1 ms，换一组大电阻小电容。', '曲线完全一样，但充电电流小得多；代价是更容易受漏电和后级输入电阻影响。'],
      ['任务四里把 R 调到 200 Ω（临界阻尼）。', '没有过冲，但稳定用时约 0.58 ms，比略欠阻尼时慢。'],
      ['任务五里保持 LC 乘积不变，把 L 放大 4 倍、C 缩小到四分之一。', '谐振频率不变，Q 变为 4 倍，曲线明显变尖；电容上的电压也更高。'],
      ['任务六里把电容加到 150 µF。', '功率因数又回到约 0.95，但这时电流超前电压，属于过补偿，不算达标。']
    ]
  });
})();
