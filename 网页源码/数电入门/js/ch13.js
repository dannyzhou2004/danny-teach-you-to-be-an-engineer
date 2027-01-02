/* 第 13 章：同步设计与时序分析。引入问题：每个门只要 1 ns，时钟提到 200 MHz 为什么就算错。 */
(function () {
  Gloss.add([
    [['关键路径'], '两级寄存器之间延迟最大的那条组合路径，决定最高时钟频率。', 'kritischer Pfad', 'critical path', 13],
    [['时钟偏移'], '同一个时钟沿到达不同触发器的时间差。', 'Taktversatz (Clock Skew)', 'clock skew', 13],
    [['时序裕量'], '要求时间减去实际时间；负数表示违例。', 'Slack', 'slack', 13],
    [['跨时钟域'], '信号从一个时钟控制的部分传到另一个时钟控制的部分。', 'Taktdomänenübergang', 'clock domain crossing', 13],
    [['同步器'], '用两级或多级触发器接收异步信号，降低亚稳态传播的概率。', 'Synchronisierer', 'synchronizer', 13],
    [['流水线'], '在长组合逻辑中间插入寄存器，分成几段同时工作。', 'Pipelining', 'pipelining', 13]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch13 = { '建立裕量': '早到了多久', '最高频率': '节拍最快能打多快', '最小周期': '一拍至少要多长', '保持裕量': '旧货多留了多久', '关键路径延迟': '最慢那条路要走多久', '这条路径延迟': '这条路要走多久', '单个结果延迟': '一件货从进到出', '每秒结果数': '每秒出几件货', '时钟周期': '一拍多长', '平均无故障时间': '平均多久出一次错', '可用恢复时间': '留给它站稳的时间' };
  const fmtT = s => s < 1e-3 ? (s * 1e6).toPrecision(2) + ' µs' : s < 1 ? (s * 1e3).toPrecision(2) + ' ms' : s < 3600 ? s.toPrecision(2) + ' s' : s < 3.156e7 ? (s / 3600).toPrecision(2) + ' ' + $t('小时') : (s / 3.156e7).toPrecision(2) + ' ' + $t('年');

  /* ---------- 3D：两级寄存器之间的赛跑 ---------- */
  M3D.story('path', {
    title: '时序就是一场必须在下一拍前跑完的接力',
    wide: 1.48, cam: { target: [0, 0, 0], r: 15, th: 0, ph: 0.45 },
    steps: [
      { t: '一拍之内要到', q: '两个触发器之间发生了什么？',
        hard: '<p>时钟沿让前级触发器更新，新值经过 t_{cq} 出现，再穿过组合逻辑 t_{pd}，并且要在下一个沿之前 t_{su} 就稳定在后级的 D 端。</p>',
        soft: '<p>时钟像发令枪：枪一响，数据出发。</p><p>下一声枪响时终点要抄数，所以数据得提前到站、站稳。</p>',
        k: 'T ≥ t_{cq} + t_{pd} + t_{su}', ks: '一拍要装得下：出发、走路、提前站稳。', y: { w: '时钟能跑多快由它决定。', d: '算出一拍最少要多长。', u: '处理器主频、FPGA 时序报告。' } },
      { t: '拍子打太快', q: '如果下一个沿来得太早呢？',
        g: { q: '数据还在路上时下一个时钟沿到了，后级触发器会？', o: ['自动等数据到达', '采到旧值或进入亚稳态', '时钟暂停'], a: 1, why: '时钟不会等任何人。' },
        gs: { q: '数据还在路上，下一声枪就响了，会怎样？', o: ['会等数据到了再抄', '抄到旧值或乱值', '时钟自己停下'], why: '时钟只管按时响，从不看数据到没到。' },
        hard: '<p><b>建立时间违例</b>：后级在沿到来时看到的还是旧值或正在变化的值。办法：降低频率、缩短组合路径或插入流水线。温度升高、电压降低会让门变慢，原本勉强够的设计先出错。</p>',
        soft: '<p>枪响了人还没到，记下来的就是错的。</p><p>时钟不会等人，办法只有两个：节拍放慢，或把路缩短。</p>',
        k: '建立违例可以靠降频解决。', ks: '来不及，放慢节拍能救。' },
      { t: '跑得太快也不行', q: '路径越短越好吗？',
        hard: '<p>新值如果在同一个沿之后太快到达后级，会冲掉后级正要采的旧值：<b>保持时间违例</b>。条件 t_{cq} + t_{pd,min} ≥ t_h。它与时钟周期无关，降频救不了。</p>',
        soft: '<p>同一声枪响，终点在抄旧数，起点又放出新数。</p><p>新数跑得太快，就把旧数盖掉了；节拍再慢也救不了。</p>',
        k: '保持违例与频率无关。', ks: '路太短也会错，放慢没用。' },
      { t: '时钟自己也有先后', q: '两个触发器收到时钟的时刻一样吗？',
        hard: '<p>时钟线长短、缓冲不同造成<b>时钟偏移</b>。后级时钟晚到：建立时间更宽松，保持时间更危险；早到则相反。</p>',
        soft: '<p>时钟线有长有短，两头听到枪声的时刻差一点。</p><p>终点听得晚：路上时间多了，可旧数也得多撑一会儿。</p>',
        k: '偏移帮一头、害另一头。', ks: '钟声晚到，帮一头害一头。' },
      { t: '切成两段：流水线', q: '路实在太长怎么办？',
        hard: '<p>中间插一级寄存器，把长路径分成两段短的。时钟可以更快，每拍都能送进一个新数据；代价是结果晚几拍出来，并多用寄存器。</p>',
        soft: '<p>洗车分冲水、打沫、擦干三个工位：一辆车洗完的时间差不多。</p><p>可是工位一空就接下一辆，所以节拍能快很多。</p>',
        k: '吞吐提高，延迟不减。', ks: '出货变快了，单件没变快。' }
    ],
    build(W) {
      const T = W.T, G = new T.Group(); W.add(G);
      const box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c)); m.position.set(x, y, z); G.add(m); return m; };
      const ball = (r, c) => { const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), new T.MeshBasicMaterial({ color: c })); G.add(m); return m; };
      const f1 = box(1.6, 2.2, 1.6, 0x4f7cff, -6, 0, 0), f2 = box(1.6, 2.2, 1.6, 0x4f7cff, 6, 0, 0), mid = box(1.2, 2.2, 1.6, 0x4f7cff, 0, 0, 0);
      box(10.4, 0.1, 0.3, 0x5a6478, 0, -0.4, 0);
      const gates = [-3.4, -1.4, 1.4, 3.4].map(x => box(1, 0.9, 1.1, 0x3b4466, x, -0.4, 0));
      const data = ball(0.45, 0xffd166), data2 = ball(0.45, 0xd9822b), c1 = ball(0.35, 0x333a55), c2 = ball(0.35, 0x333a55);
      c1.position.set(-6, 2, 0); c2.position.set(6, 2, 0);
      let step = 0, t = 0;
      const tag = (id, on, text, pos, cls) => { if (on) W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          /* 流水线：周期由最长一段决定，按正文 12 ns 逻辑的例子从 13 ns 缩到 7 ns */
          const P = step === 4 ? 3 * 7 / 13 : 3, ph = (t % P) / P, run = step === 1 ? 1.45 : step === 2 ? 0.12 : 0.8, skew = step === 3 ? 0.18 : 0;
          const at = u => -5.2 + 10.4 * Math.min(1, u);
          mid.visible = step === 4; gates[1].position.x = step === 4 ? -1.7 : -1.4; gates[2].position.x = step === 4 ? 1.7 : 1.4;
          if (step === 4) { data.position.set(-5.2 + 5 * Math.min(1, ph / 0.8), 0.3, 0); data2.position.set(0.2 + 5 * Math.min(1, ph / 0.8), 0.3, 0); }
          else data.position.set(at(ph / run), 0.3, 0);
          /* 拍子太快：上一拍的球还在路上（走完为止），新球已经出发 */
          const old = step === 1 && t >= P && ph <= run - 1;
          if (old) data2.position.set(at((1 + ph) / run), 0.3, 0);
          data2.visible = step === 4 || old;
          const late = old, hold = step === 2 && ph > 0.12 && ph < 0.4;
          f2.material.color.setHex(late || hold ? 0xff5a4a : 0x4f7cff);
          c1.material.color.setHex(ph < 0.15 ? 0xffd166 : 0x333a55); c2.material.color.setHex(ph >= skew && ph < skew + 0.15 ? 0xffd166 : 0x333a55);
          tag('a', true, '发送触发器', [-6, -2, 0], 'volt'); tag('b', true, late ? '采错了' : hold ? '旧值被冲掉' : '接收触发器', [6, -2, 0], late || hold ? 'cur' : 'volt');
          tag('g', step < 4, '组合逻辑', [0, -1.8, 0], 'dim'); tag('m', step === 4, '插入的寄存器', [0, 2, 0], 'cur');
          tag('k', step === 3, '时钟晚到', [6, 3, 0], 'cur');
          W.hud(M3D.rows(step === 0 ? [['路径延迟', '0.8 T'], ['结果', '按时']] : step === 1 ? [['路径延迟', '1.45 T'], ['结果', late ? '违例' : '在路上']] : step === 2 ? [['最短路径', '很短'], ['结果', hold ? '保持违例' : '—']] : step === 3 ? [['时钟偏移', '+0.18 T']] : [['级数', '2'], ['时钟周期', '13 ns → 7 ns'], ['每拍', '进一个、出一个']]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch13', n: 13, lite: true, t: '同步设计与时序分析', nav: '时序分析', de: 'Synchrone Schaltungen und Timing-Analyse', s: '一拍之内必须跑完', pre: ['ch6', 'ch7', 'ch11'],
    h: '同步设计与时序分析：最高频率、关键路径、时钟偏移、跨时钟域与流水线',
    hs: '一拍能打多快，看最慢的那条路',
    lede: ['前面的时序电路都假定时钟沿一到，一切都已经准备好。真实电路里每个门有延迟，时钟本身也有先后。本章给出两条不等式，用它们算最高时钟频率、查保持时间，再处理两个时钟之间传信号的问题。', '这一章讲节拍能打多快：打太快来不及，路太短又会"抢跑"。'],
    open: {
      q: '一块电路板上的逻辑功能完全正确，100 MHz 下运行良好。把时钟提到 200 MHz，结果时不时出错；放到热的环境里，还没到 200 MHz 就开始错。逻辑没改过，错在哪？',
      o: ['高频下门电路的逻辑功能改变了', '信号在一个时钟周期内来不及走完最长的路径', '时钟频率太高会让触发器永久损坏'], a: 1,
      ans: ['每个门都有传播延迟。两级触发器之间最长那条路径加上触发器自身的延迟和建立时间，必须小于时钟周期。周期缩短后，数据还没到就被采样了。温度升高门变慢，这条不等式更早被破坏。<b>电路的最高频率由最慢的一条路径决定。</b>', '信号过每个门都要花时间。周期一短，最慢那条路还没走到就被抄走了；天热门更慢，问题来得更早。'],
      can: ['由器件参数算最高时钟频率和时序裕量。', '找关键路径，检查保持时间和时钟偏移。', '处理跨时钟域信号，用流水线提高频率。']
    },
    kp: ['最高时钟频率', '关键路径', '时钟偏移', '保持时间检查', '跨时钟域', '流水线'],
    link: [['《过山车》：安全回路为什么要看响应时间', '../电子过山车/index.html']],
    story: 'path',
    intu: {
      p: [['同步设计的规矩：所有状态都存在由时钟控制的触发器里，组合逻辑只放在触发器之间。这样时序问题就归结为每条"触发器→逻辑→触发器"路径的两个检查：<b>建立</b>（不能太慢）和<b>保持</b>（不能太快）。', '所有人听同一个节拍。只要查两件事：到得够早，走得不太急。'],
        ['不受同一时钟控制的信号（按键、另一个模块的数据）随时可能变化，要先用<b>同步器</b>接进来。', null]],
      why3: ['时序分析', ['功能仿真正确的电路上板后仍可能出错。', '图纸对了，跑起来还可能错。'], ['不用实测每一种情况就能证明时钟够慢、路径够长。', '算一算就知道安不安全。'], ['列车时刻表要留换乘时间。', 'FPGA 和芯片工具的时序报告。']]
    },
    eq: [
      ['T ≥ t_{cq} + t_{pd,max} + t_{su} − t_{skew}', '建立时间'],
      ['t_{cq,min} + t_{pd,min} ≥ t_h + t_{skew}', '保持时间'],
      ['f_{max} = 1 / T_{min}', ''],
      ['t_{skew} = 接收端时钟到达时刻 − 发送端时钟到达时刻', '本章约定'],
      ['MTBF = e^{t/τ} / (T_0·f_{clk}·f_{data})', '亚稳态；t 为可用恢复时间'],
      ['n 级流水线：T ≈ t_{逻辑}/n + t_{cq} + t_{su}', '均分时']
    ],
    ana: { p: ['按固定班次发车的接力运输。'], rows: [['时钟周期', '两班车的间隔'], ['组合延迟', '路上的时间'], ['建立时间', '发车前要提前到站'], ['保持时间', '车开走前货不能撤']] },
    w: [
      { title: '时序预算：一拍够不够用', lite: { ctl: ['T'], stat: ['最高频率', '建立裕量'] }, ui: 'ctls / plot / stats / take',
        how: ['拖动周期和三个器件参数。色条依次是触发器输出延迟、组合逻辑、建立时间，它们必须装进一个周期。', '色条三段依次是：寄存器吐出新值 1 ns、过门电路 6 ns、下一个寄存器要提前站稳 1 ns。拖动周期，看塞不塞得下。'],
        ana: '出门赶火车：穿衣、路上、安检加起来不能超过剩下的时间。',
        guess: { q: ['t_{cq} = 1 ns、t_{pd} = 6 ns、t_{su} = 1 ns，最高频率是？', '三段时间是 1、6、1 ns，节拍最快能打多快？'], o: ['100 MHz', '125 MHz', '166 MHz'], a: 1, why: ['1/8 ns = 125 MHz。', '加起来 8 ns，一秒能打 1.25 亿拍，就是 125 MHz。'] },
        try: [['把周期从 10 ns 缩到 7 ns。', '裕量变负，色条超出周期线。'], ['周期不动，把 t_{pd} 加大。', '同样超出：降频和缩短路径是两条出路。']],
        why3: ['时序预算', ['不知道时间花在哪，就不知道改哪里。', '先记账再省钱。'], ['把周期拆成几段，看哪段最大。', '哪段最长改哪段。'], ['项目进度表。', '时序报告里的每一行延迟。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '时钟周期 T', min: 3, max: 20, step: 0.5, v: 10, fmt: v => v + ' ns' }, { k: 'q', label: 't_{cq}', min: 0.2, max: 3, step: 0.1, v: 1, fmt: v => (+v).toFixed(1) + ' ns' }, { k: 'p', label: 't_{pd}', min: 0.5, max: 12, step: 0.5, v: 6, fmt: v => v + ' ns' }, { k: 's', label: 't_{su}', min: 0.2, max: 3, step: 0.1, v: 1, fmt: v => (+v).toFixed(1) + ' ns' }], () => go());
          const P = U.canvas(ui.plot, 170, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 20], yr: [0, 3], xlabel: 't / ns', ylabel: '', yticks: [] });
            let a = 0;
            [[st.q, U.C.blue, 't_{cq}'], [st.p, U.C.gold, 't_{pd}'], [st.s, U.C.red, 't_{su}']].forEach(([d, c, n]) => { x.fillStyle = c; x.globalAlpha = 0.55; x.fillRect(F.X(a), F.Y(1.6), F.X(a + d) - F.X(a), F.Y(0.6) - F.Y(1.6)); x.globalAlpha = 1; if (F.X(a + d) - F.X(a) > 24) U.text(x, n, F.X(a + d / 2), F.Y(1.1), U.C.ink, 'center', 12, 800); a += d; });
            U.vline(x, F, st.T, U.C.ink, [], 2.4); U.text(x, $t('下一个沿'), F.X(st.T), F.Y(2.4), U.C.ink, st.T > 15 ? 'right' : 'left', 12, 800);
          });
          function go() {
            P.redraw();
            const need = st.q + st.p + st.s, sl = st.T - need;
            U.stats(ui.stats, [{ l: '最小周期', v: need.toFixed(1) + ' ns' }, { l: '最高频率', v: (1000 / need).toFixed(1) + ' MHz' }, { l: '建立裕量', v: sl.toFixed(1) + ' ns', cls: sl >= -1e-9 ? 'ok' : 'hot' }]);
            ui.take.innerHTML = '<span class="hard">' + KIT.sub(sl >= -1e-9 ? $t('装得下：数据在下一个沿之前已经稳定够久。') : $t('装不下：建立时间违例。')) + '</span><span class="soft">' + (sl >= -1e-9 ? $t('装得下：下一声响之前，数已经到了。') : $t('装不下：数还没到，下一声就响了。')) + '</span>';
          }
          go();
        } },
      { title: '关键路径：决定频率的那一条', only: 'hard', ui: 'chips / sch / stats / take',
        how: ['A B C D 来自前级寄存器，Y 进后级寄存器。门延迟取示意值：非门 1 ns、与门和或门 2 ns、异或门 3 ns。选一条路径看延迟。t_{cq} = t_{su} = 1 ns。', '四条路通向同一个终点，最慢的那条说了算。'],
        ana: '团队出发要等最慢的人。',
        guess: { q: '只把非门换成快一倍的，最高频率会提高吗？', o: ['会', '不会'], a: 1, why: '非门不在关键路径上。' },
        try: [['依次选四条路径。', 'A、B 起点的最长：7 ns。'], ['拨动输入端看电平变化。', '逻辑值改变不影响最坏情况延迟的计算。']],
        why3: ['关键路径', ['优化要花力气，得先知道优化哪里。', '别白费力气。'], ['只有最长路径限制周期。', '只修最慢的那段路。'], ['堵车只看瓶颈路口。', '时序优化时重排逻辑、把晚到的信号放后级。']],
        init(ui) {
          const paths = { A: [7, ['A', 'a', 'x', 'o', 'Y']], B: [7, ['B', 'a', 'x', 'o', 'Y']], C: [5, ['C', 'x', 'o', 'Y']], D: [3, ['D', 'n', 'o', 'Y']] };
          const SUM = { A: '与门 2 + 异或门 3 + 或门 2 = 7 ns', B: '与门 2 + 异或门 3 + 或门 2 = 7 ns', C: '异或门 3 + 或门 2 = 5 ns', D: '非门 1 + 或门 2 = 3 ns' };
          const S = Sch(ui.sch, { w: 34, h: 14, alt: '四输入组合逻辑', notes: [[9.5, 5.8, '2 ns'], [16.5, 6.6, '3 ns'], [16.5, 13.3, '1 ns'], [26.5, 9.8, '2 ns']].map(n => ({ at: [n[0], n[1]], t: n[2], an: 'middle' })), wires: [[[4, 2], [7, 2]], [[4, 4], [7, 4]], [[12, 3], [14, 3]], [[4, 7], [13, 7], [13, 5], [14, 5]], [[19, 4], [23, 4], [23, 6], [24, 6]], [[4, 11], [14, 11]], [[19, 11], [23, 11], [23, 8], [24, 8]], [[29, 7], [31, 7]]],
            parts: [{ id: 'A', k: 'IN', at: [4, 2], l: 'A', v: 1 }, { id: 'B', k: 'IN', at: [4, 4], l: 'B', v: 1 }, { id: 'C', k: 'IN', at: [4, 7], l: 'C' }, { id: 'D', k: 'IN', at: [4, 11], l: 'D', v: 1 },
              { id: 'a', k: 'AND', at: [7, 3] }, { id: 'x', k: 'XOR', at: [14, 4] }, { id: 'n', k: 'NOT', at: [14, 11] }, { id: 'o', k: 'OR', at: [24, 7] }, { id: 'Y', k: 'OUT', at: [31, 7], l: 'Y' }] });
          let cur = 'A';
          function go() {
            S.light(paths[cur][1]);
            U.stats(ui.stats, [{ l: '这条路径延迟', v: paths[cur][0] + ' ns', cls: paths[cur][0] === 7 ? 'hot' : '' }, { l: '关键路径延迟', v: '7 ns' }, { l: '最高频率', v: (1000 / 9).toFixed(1) + ' MHz' }]);
            ui.take.innerHTML = $t(SUM[cur]);
          }
          U.chips(ui.chips, ['A', 'B', 'C', 'D'].map(k => ({ k, label: $t`从 ${k} 出发` })), k => { cur = k; go(); }, 'A');
          S.on = go; go();
        } },
      { title: '时钟偏移：帮了建立，害了保持', only: 'hard', ui: 'ctls / plot / note / stats / take',
        how: ['t_{cq} = 0.5 ns、t_{su} = 0.5 ns、t_h = 0.8 ns。拖动偏移、最短和最长逻辑延迟、周期。正偏移表示接收端时钟晚到。', '接收方的表调晚一点：它多了等货时间，但旧货得多留一会儿。'],
        ana: '接力区裁判晚吹哨。',
        guess: { q: '保持时间违例时，把时钟周期加长一倍能解决吗？', o: ['能', '不能'], a: 1, why: '保持条件里没有周期 T。' },
        try: [['偏移拖到 +1.5 ns，最短延迟 0.3 ns。', '保持裕量为负，建立裕量反而变大。'], ['再把周期拖长。', '保持裕量纹丝不动。'], ['加大最短延迟（插缓冲器）。', '保持裕量回到正数。']],
        why3: ['时钟偏移', ['时钟网络不可能让所有触发器同时收到沿。', '钟声传得有远有近。'], ['把偏移算进两条不等式。', '两头都要查。'], ['跨楼对表。', '芯片时钟树设计、板级时钟等长。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'k', label: '时钟偏移', min: -2, max: 2, step: 0.1, v: 0, fmt: v => (+v).toFixed(1) + ' ns' }, { k: 'm', label: '最短逻辑延迟', min: 0, max: 3, step: 0.1, v: 0.6, fmt: v => (+v).toFixed(1) + ' ns' }, { k: 'x', label: '最长逻辑延迟', min: 1, max: 12, step: 0.5, v: 7, fmt: v => (+v).toFixed(1) + ' ns' }, { k: 'T', label: '时钟周期', min: 5, max: 20, step: 0.5, v: 10, fmt: v => v + ' ns' }], () => go());
          const P = U.canvas(ui.plot, 200, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 30 }, { xr: [-3, 24], yr: [0, 4], xlabel: 't / ns', ylabel: '', yticks: [] });
            const clk = (off, base) => { const p = [[-3, base]]; for (let n = 0; n < 6; n++) { const a = off + n * st.T; if (a > 24) break; p.push([a, base], [a, base + 0.8], [a + st.T / 2, base + 0.8], [a + st.T / 2, base]); } p.push([24, base]); const out = []; for (const q of p) { if (q[0] > 24) { out.push([24, out[out.length - 1][1]]); break; } out.push(q); } return out; };
            U.path(x, F, clk(0, 2.6), U.C.blue, 2); U.path(x, F, clk(st.k, 1.2), U.C.red, 2);
            U.text(x, $t('发送端时钟'), F.X(-2.8), F.Y(3.7), U.C.blue, 'left', 12, 800); U.text(x, $t('接收端时钟'), F.X(-2.8), F.Y(2.3), U.C.red, 'left', 12, 800);
            const seg = (a, b, c) => { x.fillStyle = c; x.globalAlpha = 0.5; x.fillRect(F.X(a), F.Y(0.8), Math.max(1, F.X(b) - F.X(a)), F.Y(0.3) - F.Y(0.8)); x.globalAlpha = 1; };
            seg(0.5 + st.m, 0.5 + st.x, U.C.gold); seg(st.k, st.k + 0.8, U.C.red); seg(st.T + st.k - 0.5, st.T + st.k, U.C.blue);
          });
          ui.note.innerHTML = [['red', '红：保持窗口，旧数据还不能变'], ['gold', '金：新数据可能到达的时间范围'], ['blue', '蓝：建立窗口，数据必须已经站稳']].map(([c, t]) => `<span style="display:inline-block;margin-right:16px"><i style="display:inline-block;width:14px;height:10px;margin-right:5px;background:var(--${c});opacity:.6"></i>${$t(t)}</span>`).join('');
          function go() {
            P.redraw();
            const su = st.T + st.k - (0.5 + st.x + 0.5), hd = 0.5 + st.m - (0.8 + st.k);
            U.stats(ui.stats, [{ l: '建立裕量', v: su.toFixed(1) + ' ns', cls: su >= -1e-9 ? 'ok' : 'hot' }, { l: '保持裕量', v: hd.toFixed(1) + ' ns', cls: hd >= -1e-9 ? 'ok' : 'hot' }]);
            ui.take.innerHTML = KIT.sub(hd < -1e-9 ? $t('保持违例：降频没有用，要加延迟或减小偏移。') : su < -1e-9 ? $t('建立违例：降频、缩短最长路径或利用偏移。') : $t('两项都通过。'));
          }
          go();
        } },
      { title: '流水线：分段换频率', lite: { stat: ['最高频率', '单个结果延迟'] }, ui: 'ctls / plot / stats',
        how: ['一段 12 ns 的组合逻辑，均分成 n 级，每级寄存器开销 t_{cq} + t_{su} = 1 ns。下图是 6 个数据依次通过各级的时间表。', '一段 12 ns 的长活切成几个工位，每个工位另加 1 ns 交接。拖动级数，看节拍变快、单件出货时间反而略长。'],
        ana: '食堂打饭分成打菜、打饭、结账三个窗口。',
        guess: { q: ['切成 4 级后，频率大约是原来的几倍？', '切成 4 个工位，节拍能快几倍？'], o: ['4 倍', '3.25 倍', '不变'], a: 1, why: ['原来 13 ns，现在 3 + 1 = 4 ns，13/4 = 3.25。', '原来一拍 13 ns，现在 3 + 1 = 4 ns，快 3.25 倍。交接那 1 ns 省不掉。'] },
        try: [['n 从 1 调到 4。', '每秒结果数升高，单个结果延迟略增。'], ['n 调到 8。', '寄存器开销占比越来越大，收益变小。']],
        why3: ['流水线', ['长路径限制频率，但逻辑本身省不掉。', '活儿不能少干。'], ['让多份数据同时处在不同阶段。', '大家同时都有事做。'], ['汽车装配线。', '处理器的取指、译码、执行分级。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'n', label: '级数 n', min: 1, max: 8, step: 1, v: 2, fmt: v => v + '' }], () => go());
          const P = U.canvas(ui.plot, 210, o => {
            const x = o.ctx, n = st.n, T = 12 / n + 1;
            const F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 30 }, { xr: [0, 80], yr: [0, 6.8], xlabel: 't / ns', ylabel: '数据', yticks: [] });
            const cols = [U.C.blue, U.C.red, U.C.gold, U.C.mut];
            for (let d = 0; d < 6; d++) for (let k = 0; k < n; k++) { const a = (d + k) * T; x.fillStyle = cols[k % 4]; x.globalAlpha = 0.65; x.fillRect(F.X(a), F.Y(5.8 - d), Math.max(1, F.X(a + T) - F.X(a) - 1), F.Y(0) - F.Y(0.7)); x.globalAlpha = 1; }
            U.vline(x, F, (5 + n) * T, U.C.ink, [4, 3], 1.5);
          });
          function go() {
            P.redraw();
            const T = 12 / st.n + 1;
            U.stats(ui.stats, [{ l: '时钟周期', v: T.toFixed(2) + ' ns' }, { l: '最高频率', v: (1000 / T).toFixed(0) + ' MHz' }, { l: '单个结果延迟', v: (st.n * T).toFixed(1) + ' ns' }, { l: '每秒结果数', v: (1000 / T).toFixed(0) + ' M', cls: 'hot' }]);
          }
          go();
        } },
      { title: '跨时钟域：两级同步器', adv: true, ui: 'sch / row / plot / chips / ctls / stats / take',
        how: ['异步输入 d 经过两级触发器进入本时钟域。改 d 后按时钟按钮单步。下面用公式估算平均无故障时间（τ = 0.2 ns、T_0 = 0.1 ns 为示意值）。', '门口设两道岗：第一道可能看花眼，第二道等它看清了再抄。'],
        ana: '暗处进到亮处，眼睛要缓一下才看得清。',
        guess: { q: '两级同步器能彻底消除亚稳态吗？', o: ['能', '不能，只是把出错概率降到可接受'], a: 1, why: '第一级仍可能亚稳，只是给了它一整拍去恢复。' },
        try: [['把 d 置 1，单步两次。', '第二拍 q 才变：同步带来延迟。'], ['级数从 1 换到 2、3。', '平均无故障时间按指数增长。']],
        why3: ['同步器', ['异步信号可能恰好在建立保持窗口内变化。', '外来信号不挑时间。'], ['给亚稳态留出恢复时间。', '多等一拍。'], ['信号灯前先停稳再走。', '按键、串口接收、不同时钟模块之间；多位数据用格雷码或异步 FIFO。']],
        init(ui) {
          const S = Sch(ui.sch, { w: 27, h: 9, alt: '两级同步器', wires: [[[4, 2], [7, 2]], [[13, 2], [16, 2]], [[22, 2], [24, 2]], [[4, 6], [6, 6], [6, 3], [7, 3]], [[6, 6], [15, 6], [15, 3], [16, 3]]],
            parts: [{ id: 'D', k: 'IN', at: [4, 2], l: 'd' }, { id: 'CK', k: 'CLK', at: [4, 6], l: 'clk' }, { id: 'f1', k: 'BOX', at: [8, 1], w: 4, ff: 'D', name: 'FF1', nc: true }, { id: 'f2', k: 'BOX', at: [17, 1], w: 4, ff: 'D', name: 'FF2', nc: true }, { id: 'Q', k: 'OUT', at: [24, 2], l: 'q' }] });
          const Wv = U.wave(ui.plot, { rows: [{ k: 'd', l: 'd' }, { k: 'a', l: 'FF1', c: 'red' }, { k: 'q', l: 'q', c: 'blue' }], n: 12 });
          SD.stepper(ui.row, () => { S.pulse('CK'); Wv.push({ d: S.q('D'), a: S.state.f1.q, q: S.state.f2.q }); }, () => { S.reset(); Wv.clear(); }, '来一个时钟 ▶');
          let n = 2;
          U.chips(ui.chips, [1, 2, 3].map(k => ({ k: String(k), label: $t`${k} 级` })), k => { n = +k; go(); }, '2');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'f', label: '时钟频率', min: 10, max: 500, step: 10, v: 400, fmt: v => v + ' MHz' }, { k: 'd', label: '数据跳变频率', min: 0.01, max: 10, step: 0.01, v: 1, fmt: v => (+v).toFixed(2) + ' MHz' }], () => go());
          function go() {
            const T = 1000 / st.f, tr = n === 1 ? 0.2 * T : (n - 1) * (T - 0.5), m = Math.exp(tr / 0.2) / (0.1e-9 * st.f * 1e6 * st.d * 1e6);
            U.stats(ui.stats, [{ l: '可用恢复时间', v: tr.toFixed(2) + ' ns' }, { l: '平均无故障时间', v: m > 3.156e16 ? $t('超过 10 亿年') : fmtT(m), cls: m > 3.156e8 ? 'ok' : 'hot' }]);
            ui.take.innerHTML = n === 1 ? $t('只有一级时，恢复时间只剩逻辑走完后的零头（这里假设为周期的两成）。') : $t('每多一级，就多给一整拍恢复时间。');
          }
          go();
        } }
    ],
    derive: [
      ['① 建立时间：', '发送沿在 0，接收沿在 T + t_{skew}。数据最晚到达 t_{cq} + t_{pd,max}，必须早于接收沿 t_{su}：<span class="f">t_{cq} + t_{pd,max} + t_{su} ≤ T + t_{skew}</span>'],
      ['② 保持时间：', '同一个沿，接收端在 t_{skew} 时刻采旧值，新值最早在 t_{cq,min} + t_{pd,min} 到达：<span class="f">t_{cq,min} + t_{pd,min} ≥ t_{skew} + t_h</span>T 消失了。'],
      ['③ 亚稳态：', '亚稳状态持续超过时间 t 的概率按 e^{−t/τ} 衰减，乘以每秒出现危险窗口的次数 T_0·f_{clk}·f_{data}，取倒数得 MTBF。'],
      ['④ 多位跨域：', '各位同步器延迟可能差一拍，拼出从未存在的值。用格雷码（每次只变一位）或握手、异步 FIFO。'],
      ['⑤ 流水线收益上限：', 'n 很大时 T → t_{cq} + t_{su}，频率不会无限提高。'],
      ['⑥ 为什么流水线不省时间、而且要均分：', '单个结果要过 n 级，延迟是<span class="f">n · (t_{逻辑}/n + t_{cq} + t_{su}) = t_{逻辑} + n · (t_{cq} + t_{su})</span>比不切时还多了 (n − 1) 份寄存器开销。节拍由最长的一级决定：12 ns 逻辑切两段，6 + 6 时 T = 7 ns（约 143 MHz），切成 8 + 4 时 T = 9 ns（约 111 MHz），短的那一级只能干等。'],
      ['⑦ 为什么平均无故障时间对时钟这么敏感：', 'MTBF 里 t 在指数上，每多留 τ·ln 10 ≈ 0.46 ns（τ = 0.2 ns），MTBF 就大 10 倍。两级同步器，数据跳变 1 MHz：时钟 100 MHz 时恢复时间 9.5 ns，MTBF 远超 10 亿年；提到 400 MHz 只剩 2.0 ns，MTBF 约 0.55 s。改成三级是 4.0 ns，也只有约 3.4 小时。']
    ],
    ex: [
      { t: '查一条路径', stem: 't_{cq} = 0.6～1.0 ns，t_{su} = 0.5 ns，t_h = 0.4 ns；组合逻辑延迟 0.3～5.5 ns，偏移 +0.2 ns。求最小周期和保持裕量。',
        fig: el => { SD.table(el, ['量', '建立用最大值', '保持用最小值'], [['t_{cq}', '1.0', '0.6'], ['t_{pd}', '5.5', '0.3'], ['偏移', '+0.2', '+0.2']]); },
        sol: ['建立：T ≥ 1.0 + 5.5 + 0.5 − 0.2 = 6.8 ns，f_{max} ≈ 147 MHz。', '保持：0.6 + 0.3 − 0.4 − 0.2 = 0.3 ns，为正，通过。', '检验：建立用最慢值，保持用最快值，两次不要混用。'],
        end: '换个条件看为什么偏移危险：偏移若是 +1.0 ns，最小周期降到 6.0 ns，建立更宽松；但保持裕量变成 0.6 + 0.3 − 0.4 − 1.0 = −0.5 ns。这时降频没有用，只能在最短路径上补至少 0.5 ns 延迟。' }
    ],
    mis: [['时钟放慢一定能解决时序问题', ['只对建立违例有效；保持违例与周期无关。', '有些错是新数盖掉旧数，和节拍无关，慢下来也没用。']],
      ['组合逻辑越快越好', ['太短的路径可能违反保持时间。', '抢跑也犯规。'], 'hard'],
      ['两级触发器可以同步任意宽度的数据', ['只适合单比特（或每次只变一位的格雷码）。多位直接同步会拼出错误值。', '几个人分头进门，看到的可能是半新半旧。'], 'hard'],
      ['流水线让每个结果算得更快', ['单个结果的延迟不减反增，提高的是单位时间产出。', '一辆车洗得没更快，只是每分钟出的车多了。']]],
    flow: [['建立', 'T 要装下最长路径', '到得够早'], ['保持', '最短路径不能太短', '别抢跑'], ['跨域', '同步器、格雷码、FIFO', '门口对表'], ['流水线', '插寄存器提频', '分工位']],
    refs: {
      cn: '"数字电子技术基础"中触发器的动态特性、时序电路的最高时钟频率；进一步内容见"数字集成电路""FPGA 设计"的静态时序分析。',
      de: '"Digitaltechnik / Entwurf digitaler Systeme" 的 Timing：Setup- und Hold-Zeit, kritischer Pfad, Clock Skew, Metastabilität, Synchronisierer, Pipelining。',
      en: '"Digital Design" 的 timing analysis：setup and hold, critical path, slack, clock skew, metastability and synchronizers, pipelining。',
      diff: '偏移的正负号约定各资料不同，先看它定义的是"接收减发送"还是反过来，再套公式。'
    },
    key: [['关键路径决定频率', 'w1'], ['保持条件不含 T', 'w2'], ['流水线提高吞吐', 'w3']],
    sum: '同步电路每条路径查建立和保持两项；最长路径定最高频率，最短路径和偏移决定保持安全；异步信号经同步器进入；流水线用寄存器和延迟换频率。',
    sumS: '节拍不能快过最慢的一棒，也不能让最快的一棒抢跑。',
    cheat: [['T ≥ t_{cq} + t_{pd} + t_{su} − t_{skew}', '建立'], ['t_{cq} + t_{pd,min} ≥ t_h + t_{skew}', '保持'], ['slack = 要求 − 实际', '负数违例'], ['保持违例：加缓冲、减偏移', ''], ['单比特跨域：两级同步器', ''], ['多位跨域：格雷码或异步 FIFO', ''], ['MTBF = e^{t/τ}/(T_0 f_{clk} f_{data})', '']],
    quiz: [
      { q: 't_{cq} = 2、t_{pd} = 5、t_{su} = 1 ns，f_{max} 是？', o: ['125 MHz', '200 MHz', '142 MHz'], a: 0, why: '1/8 ns。' },
      { q: '把一段长活切成两个工位，哪样会变好？', o: ['单个结果出得更快', '每秒能出更多结果', '两样都不变'], a: 1, why: '每个工位的活短了，节拍能打快；单件要过两站，并不更快。' },
      { q: '下面哪个量不出现在保持时间条件里？', o: ['时钟周期', '时钟偏移', '最短逻辑延迟'], a: 0, why: '同一个沿的比较。', hard: true },
      { q: '接收端时钟晚到（正偏移），建立裕量？', o: ['变小', '变大', '不变'], a: 1, why: '多了时间。', hard: true },
      { q: '异步按键信号进入同步系统，首先应该？', o: ['直接进状态机', '过两级同步器', '接到时钟端'], a: 1, why: '避免亚稳态扩散。', hard: true }
    ]
  });
})();
