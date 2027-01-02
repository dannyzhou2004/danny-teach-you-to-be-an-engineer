/* 第 9 章：交流功率与功率因数。习题在 d9.js。 */
(window.SOFTSTAT = window.SOFTSTAT || {}).ch9 = {
  '有功功率 P': '真正干活的部分', '无功功率 Q': '来回搬运的部分', '视在功率 S': '线路要扛的总份量', '功率因数': '干活的占几成', '瞬时功率峰值': '最猛的一刻', '线路电流': '总管里的水流', '线路损耗': '半路白白发的热', '补偿电容': '就地的缓冲水箱', '总有功': '干活的总和', '总无功': '搬运的总和', '总视在功率': '合起来的总份量', '两个视在功率相加': '直接把份量相加', '负载功率': '用水处得到的动力', '占最大值': '拿到了最好情况的几成'
};
Gloss.add([
  [['有功功率', '平均功率'], '一个周期里瞬时功率的平均值，真正被消耗或做功的部分。单位 W。', 'Wirkleistung', 'active power', 9],
  [['无功功率'], '在电源和储能元件之间往返交换的功率幅度。单位 var。', 'Blindleistung', 'reactive power', 9],
  [['视在功率'], '电压有效值乘电流有效值，决定导线和变压器要多大。单位 VA。', 'Scheinleistung', 'apparent power', 9],
  [['功率因数'], '有功功率与视在功率之比。', 'Leistungsfaktor', 'power factor', 9],
  [['无功补偿', '功率因数补偿'], '在负载旁并电容，就地提供电感需要的无功。', 'Blindleistungskompensation', 'power factor correction', 9],
  [['复功率'], '以有功为实部、无功为虚部的复数。', 'komplexe Scheinleistung', 'complex power', 9],
  [['共轭匹配'], '负载阻抗取电源内阻抗的共轭，负载得到最大功率。', 'konjugiert komplexe Anpassung', 'conjugate matching', 9]
]);
(function () {
  const { n, R, V } = DL, RT2 = Math.SQRT2, D2R = Math.PI / 180, W0 = 2 * Math.PI * 50;

  M3D.story('c9', {
    title: '有功和无功：有些电流只是在来回搬能量',
    softHud: true, wide: 1.15,
    cam: { target: [0, 0.9, 0], r: 15.5, th: 0.2, ph: 0.55 },
    steps: [
      { t: '电阻：能量只进不出', q: '交流电在电阻上，能量会倒流回电源吗？',
        g: { q: '电阻上的瞬时功率 p = u·i 会不会出现负值？', o: ['不会', '一半时间为负', '只有频率高时会'], a: 0, why: '电阻上 u 和 i 同号，乘积永远不小于零。' },
        gs: { q: '细管的功率，会不会有时候是负的，也就是能量倒流回泵？', why: '细管只会发热，存不了东西。' },
        hard: '<p>只接 R = 10 Ω。u 和 i 同相，p = u·i ≥ 0，平均值 P = U·I = 10 W。</p>',
        soft: '<p>水往哪边冲，细管都在发热。</p><p>细管里没地方存东西，所以出去的动力一点不回来。</p>',
        k: '电阻只吸收有功功率。', ks: '细管只吃不吐。', hl: 'p',
        yt: '有功功率', y: { w: '交流功率时刻在变，需要一个平均值。', d: '算发热、算电费用它。', u: '日常：电水壶。工厂：电阻炉的功率就是 U²/R。' } },
      { t: '电感：借了又还', q: '纯线圈接交流电，会消耗能量吗？',
        g: { q: '理想电感一个周期内的平均功率是？', o: ['0', 'U·I', 'U·I/2'], a: 0, why: '四分之一周期吸收能量建立磁场，下一个四分之一周期原样送回。' },
        gs: { q: '只接长水管（理想电感），一个周期平均下来干了多少功？', why: '四分之一拍借走，下一个四分之一拍原样送回。' },
        hard: '<p>只接 X_L = 5 Ω。i 滞后 u 90°，p 正负对称，平均为 0；但电流有 2 A，幅度用<b>无功功率</b> Q = U·I = 20 var 描述。</p>',
        soft: '<p>长水管里的水先被推起来，存了冲劲，又反过来推泵。</p><p>借多少还多少，平均下来不干活，可水流一直在。</p>',
        k: '纯储能元件：P = 0，Q ≠ 0。', ks: '借多少还多少，水流照样走。', hl: 'W',
        yt: '无功功率', y: { w: '电动机和变压器需要磁场，磁场能量要来回搬。', d: '描述不做功却占用线路的那部分。', u: '日常：空载的适配器也有电流。工厂：大量电动机让进线电流偏大。' } },
      { t: '电机：两样都有', q: 'R 和 L 并联，线路电流是 1 + 2 = 3 A 吗？', qs: '干活 1 A、搬运 2 A，总管里是 3 A 吗？', cam: { th: 0.08, ph: 0.24 },
        hard: '<p>I_R = 1 A，I_L = 2 A，相差 90°，线路电流 √(1² + 2²) = 2.24 A。功率因数 cos φ = 1/2.24 = 0.45。真正做功的只需 1 A。</p>',
        soft: '<p>细管要 1 A 干活，旁边的长水管还要来回搬 2 A。</p><p>两股水不是同时最大，总管里是 2.24 A，不是 3 A。</p>',
        k: '功率因数 = P/S。', ks: '线路上跑的很多水并不干活。', hl: '线路电流',
        yt: '功率因数', y: { w: '同样的有功功率，电流越大线损越大。', d: '一个 0 到 1 的数说明线路利用得好不好。', u: '日常：家电电源要求功率因数校正。工厂：功率因数低要交力调电费。' } },
      { t: '并一只电容，就地周转', q: '能不能让搬运能量的电流不走长线路？',
        g: { q: '在负载旁并一只合适的电容后，线路电流？', o: ['变小', '变大，因为多了一条支路', '不变'], a: 0, why: '电容电流和电感电流反相，两者在就地互相提供，不再经过线路。' },
        hard: '<p>拖电容。I_C 超前 u 90°，和 I_L 反相。补到 I_C = 2 A 时线路只剩 1 A，cos φ = 1；再多就过补偿。</p>',
        soft: '<p>在用水处旁边放一只缓冲水箱。拖滑块，看总管里的水流变小。</p><p>为什么？水箱和长水管借还的节拍正好相反，一个要借，另一个刚好在还。</p>',
        ctl: [{ k: 'c', label: '补偿电容电流', min: 0, max: 4, step: 0.5, v: 0, fmt: v => +v.toFixed(1) + ' A' }],
        k: '电容和电感的无功互相抵消。', ks: '就地周转，总管减负。', hl: '线路电流',
        mis: '"并了电容，电动机自己的电流变小了。" 电动机电流不变，变小的是线路上的总电流。',
        yt: '无功补偿', y: { w: '减小线路电流和损耗。', d: '在不改变负载工作的情况下提高功率因数。', u: '日常：日光灯支架里的补偿电容。工厂：配电室的电容补偿柜。' } },
      { t: '三个功率一张三角形', q: 'P、Q、S 之间什么关系？', qs: '干活的、来回搬的、总管要扛的，怎么拼起来？',
        hard: '<p>S = U·I，P = S·cos φ，Q = S·sin φ，S² = P² + Q²。拖电容看三角形怎样被压扁。</p>',
        soft: '<p>干活的画横边，来回搬的画竖边，斜边就是总管要扛的份量。</p><p>拖滑块，看三角形被压扁。</p>',
        ctl: [{ k: 'c', label: '补偿电容电流', min: 0, max: 4, step: 0.5, v: 0, fmt: v => +v.toFixed(1) + ' A' }],
        k: 'S² = P² + Q²。', ks: '横是干活，竖是搬运，斜是总份量。', hl: 'S',
        cam: { target: [0, 2.1, -1.4], r: 16.5, th: 0.1, ph: 0.3 },
        yt: '功率三角形', y: { w: '设备容量按 S 选，电费按 P 计。', d: '一张图把三者联系起来。', u: '日常：UPS 同时标 VA 和 W。工厂：变压器容量用 kVA 表示。' } }
    ],
    build(W, P) {
      const B = M3D.board(W, {
        hs: 0.14, hMax: 2.4, Vref: 14, box: [-5, 5.6, -2.8, 2.8],
        nodes: { s: [[-4, 0, -4, -2], [-4, -2, -2.4, -2]], a: [[-2.4, -2, 4.4, -2], [0, -2, 0, -1.2], [2.2, -2, 2.2, -1.2], [4.4, -2, 4.4, -1.2]], o: [[-4, 0, -4, 1.6], [-4, 1.6, 4.4, 1.6], [0, 1.2, 0, 1.6], [2.2, 1.2, 2.2, 1.6], [4.4, 1.2, 4.4, 1.6]] },
        parts: [
          { id: 'U', type: 'V', a: 'o', b: 's', pa: [-4, 0], pb: [-4, 0], lbl: { h: '10 V 交流', s: '往复泵' } },
          { id: 'R', type: 'R', a: 'a', b: 'o', pa: [0, -1.2], pb: [0, 1.2], lbl: { h: 'R', s: '细管' } },
          { id: 'L', type: 'L', a: 'a', b: 'o', pa: [2.2, -1.2], pb: [2.2, 1.2], lbl: { h: 'L', s: '长水管' } },
          { id: 'C', type: 'C', a: 'a', b: 'o', pa: [4.4, -1.2], pb: [4.4, 1.2], lbl: { h: 'C', s: '缓冲水箱' } }
        ],
        flows: [
          { id: 'line', pts: [[0, 1.6, 'o'], [-4, 1.6, 'o'], [-4, 0, 'o'], [-4, 0, 's'], [-4, -2, 's'], [-2.4, -2, 'a'], [0, -2, 'a']] },
          { id: 'top', pts: [[0, -2, 'a'], [2.2, -2, 'a']] },
          { id: 'bot', pts: [[2.2, 1.6, 'o'], [0, 1.6, 'o']] },
          { id: 'ir', pts: [[0, -2, 'a'], [0, -1.2, 'a'], [0, 1.2, 'o'], [0, 1.6, 'o']] },
          { id: 'il', pts: [[2.2, -2, 'a'], [2.2, -1.2, 'a'], [2.2, 1.2, 'o'], [2.2, 1.6, 'o']] },
          { id: 'ic', pts: [[2.2, -2, 'a'], [4.4, -2, 'a'], [4.4, -1.2, 'a'], [4.4, 1.2, 'o'], [4.4, 1.6, 'o'], [2.2, 1.6, 'o']] }
        ],
        nodeLabels: [{ n: 'a', at: [-1.2, -2.8], h: 'u =', s: '水位', fmt: v => +v.toFixed(1) + ' V' }]
      });
      /* 第 5 步的功率三角形：立在电路后上方；横 P、竖 Q（感性向上）、斜 S，1 长度单位 ≈ 8.3 W */
      const O = [-0.8, 3.6, -4.2], KS = 0.12, tri = [W.arrow(0x2e9e5b), W.arrow(0xd9480f), W.arrow(0x1c5fd4)];
      let tips = [], step = 0, tt = 0;
      /* 第 3 步（并联）：电流相量首尾相接得 √5 A；旁边两根长度对照条，虚线是直接相加的 3 A，红色是多算的部分 */
      const AK = 1.2, CX = O[0] + 2.4, Y0 = O[1] - 2 * AK, cmp = new W.T.Group(); W.scene.add(cmp);
      const stick = (x, a, col, dash) => { const t = W.tube(col, 29, 0.07, dash); cmp.add(t.line); t.draw(Array.from({ length: 29 }, (_, j) => [x, Y0 + j / 28 * a * AK, O[2]])); };
      stick(CX, Math.hypot(1, 2), 0x1c5fd4); stick(CX + 0.9, 3, 0x9db0c8, 2);
      const over = W.gap(0xff4a3a, { w: 0.14, end: 0.5, parent: cmp }); over.set([CX + 0.45, Y0 + Math.hypot(1, 2) * AK, O[2]], [CX + 0.45, Y0 + 3 * AK, O[2]]);
      return {
        step(i) { step = i; tt = 0; tri.forEach(a => a.visible = false); cmp.visible = i === 2;
          if (i === 2) {
            W.setArrow(tri[0], O, [AK, 0, 0]); W.setArrow(tri[1], [O[0] + AK, O[1], O[2]], [0, -2 * AK, 0]); W.setArrow(tri[2], O, [AK, -2 * AK, 0]);
            W.label('iR', 'I_R = 1 A', [O[0] + AK / 2, O[1] + 0.3, O[2]], 'volt'); W.label('iL', 'I_L = 2 A', [O[0] + AK + 0.7, O[1] - AK, O[2]], 'red');
            W.label('cmpL', $t`首尾相接：线路电流 ${U.f(Math.hypot(1, 2), 2, 'A')}`, [O[0] - 0.2, Y0 - 0.35, O[2]], 'blue');
            W.label('cmp3', '虚线，直接相加：1 + 2 = 3 A', [CX + 1.4, Y0 + 3 * AK + 0.35, O[2]]);
            W.label('cmpD', $t`多算了 ${U.f(3 - Math.hypot(1, 2), 2, 'A')}`, [CX + 1.8, Y0 + 2.6 * AK, O[2]], 'red');
          }
          tips = i === 4 ? [W.label('P', { h: 'P', s: '干活' }, O), W.label('Q', { h: 'Q', s: '搬运' }, O, 'red'), W.label('S', { h: 'S', s: '总份量' }, O)] : []; B.labels(); B.show(['s', 'a', 'o', 'U', 'line'].concat(i === 0 ? ['R', 'ir'] : i === 1 ? ['L', 'il', 'top', 'bot'] : i === 2 ? ['R', 'L', 'ir', 'il', 'top', 'bot'] : ['R', 'L', 'C', 'ir', 'il', 'ic', 'top', 'bot'])); },
        update(dt) {
          tt += dt;
          const th = tt * 2 * Math.PI / 4, u = 10 * RT2 * Math.sin(th);
          const Ir = step === 1 ? 0 : 1, Il = step === 0 ? 0 : 2, Ic = step >= 3 ? (P.c != null ? P.c : 0) : 0;
          const ir = Ir * RT2 * Math.sin(th), il = Il * RT2 * Math.sin(th - Math.PI / 2), ic = Ic * RT2 * Math.sin(th + Math.PI / 2), line = ir + il + ic;
          B.set({ s: u, a: u, o: 0 }, { line: line / 3, ir: ir / 3, il: il / 3, ic: ic / 3, top: (il + ic) / 3, bot: (il + ic) / 3 });
          const Pw = 10 * Ir, Q = 10 * (Il - Ic), S = Math.hypot(Pw, Q), I = Math.hypot(Ir, Il - Ic), p = u * line;
          if (step === 4) {
            const x = Pw * KS, y = Q * KS;
            W.setArrow(tri[0], O, [x, 0, 0]); W.setArrow(tri[1], [O[0] + x, O[1], O[2]], [0, y, 0]); W.setArrow(tri[2], O, [x, y, 0]);
            if (tips.length) { tips[0].pos.set(O[0] + x / 2, O[1] - (y >= 0 ? 0.3 : -0.3), O[2]); tips[1].pos.set(O[0] + x + 0.4, O[1] + y / 2, O[2]); tips[2].pos.set(O[0] + x / 2 - 0.35, O[1] + y / 2 + (y >= 0 ? 0.25 : -0.25), O[2]); }
          }
          const W_ = x => U.f(x, 1, 'W');
          W.hud(M3D.rows(step <= 1 ? [['瞬时功率 p', W_(p), Math.abs(p) / 40], ['有功功率 P', W_(Pw), Pw / 40], ['无功功率 Q', U.f(Q, 1, 'var'), Math.abs(Q) / 40]]
            : step < 4 ? [['线路电流', U.f(I, 2, 'A'), I / 3], ['功率因数', (S ? Pw / S : 1).toFixed(2), S ? Pw / S : 1], ['线路损耗（0.5 Ω）', U.f(0.5 * I * I, 2, 'W'), 0.5 * I * I / 5]]
              : [['P', W_(Pw), Pw / 40], ['Q', U.f(Q, 1, 'var'), Math.abs(Q) / 40], ['S', U.f(S, 1, 'VA'), S / 40]]));
        },
        skin: m => B.skin(m)
      };
    }
  });

  /* 电源 — 线路电阻 — 负载（R‖L）— 可选补偿电容 */
  const compSpec = (rload, lload, c, more) => {
    const parts = [{ id: 'U', k: 'AC', at: [3, 2, 3, 12], l: 'U', txt: '230 V', v: 230 }, R('Rl', [4, 2, 9, 2], 'R_{线}', 0.5), R('R', [13, 2, 13, 12], 'R', rload), { id: 'L', k: 'L', at: [19, 2, 19, 12], l: 'L', txt: DL.eng(lload, 'H'), v: lload }];
    const wires = [[[3, 2], [4, 2]], [[9, 2], [19, 2]], [[3, 12], [19, 12]]];
    if (c > 0) { parts.push({ id: 'C', k: 'C', at: [25, 2, 25, 12], l: 'C', txt: c + ' µF', v: c * 1e-6, side: -1 }); wires.push([[19, 2], [25, 2]], [[19, 12], [25, 12]]); }
    return Object.assign({ w: 29, h: 14, min: 10, color: false, gnd: [[3, 12]], wires, parts }, more || {});
  };
  const exFig = el => { const S = DL.sch(el, compSpec(52.9, 0.126, 0), false); return { tick: S.tick }; };

  Course.chapter({
    id: 'ch9', n: 9, lite: true, t: '交流功率与功率因数', nav: '交流功率', de: 'Wirk-, Blind- und Scheinleistung', s: '有功、无功、视在功率，复功率，补偿与匹配',
    h: '电流大不等于做的功多',
    lede: ['交流电路里能量有两种去向：被电阻和机械负载消耗掉，或者在电源和储能元件之间来回往返。前者是有功功率，后者用无功功率衡量。导线和变压器要按两者合成的视在功率来选。', '有的水在干活，有的水只是来回晃。晃的那部分不出活，却一样占着管子、磨出热量。'],
    open: {
      q: '一台空转的电动机，功率表读数很小，供电电缆却明显发热。为什么？',
      o: ['功率表坏了，电动机实际耗电很大', '有很大一部分电流只是在来回搬运能量', '空载时本来没有电流，是电缆质量问题'], a: 1,
      ans: ['例如 230 V、4 A 而有功功率只有 150 W：视在功率 920 VA，功率因数 0.16。无功约 908 var 的能量在电源和电机绕组之间往返，不做功，但 4 A 的电流照样在电缆电阻上发热。', '电机要建立磁场，能量借来又还回去。这些水一直在总管里来回跑，总管照样磨得发热。'],
      can: ['有功、无功、视在功率各是什么？', '功率因数低有什么坏处，怎么补？', '交流电路里负载取多大功率最大？']
    },
    kp: ['瞬时功率与平均功率', '无功与视在功率', '复功率与功率守恒', '功率因数及补偿', '交流最大功率传输'],
    pre: ['ch8'],
    story: 'c9',
    intu: {
      p: [['瞬时功率 p = u·i 以两倍电源频率脉动。当电压电流有相位差时，一部分时间 p 为负，能量从负载流回电源。', '节拍对不齐时，有一段时间是负载在反过来推泵。'],
        ['平均值 P = UI·cos φ 是真正消耗的部分；Q = UI·sin φ 描述往返交换的幅度；S = UI 是导线实际承担的量。', '干活的、来回搬的、管子要扛的，三个量分开记。']],
      why3: ['交流功率', ['只用 U×I 会高估做的功，只看功率表又会低估电流。', '电流大，活却没干多少。'], ['分清 P、Q、S，合理选导线和变压器，用补偿降低线损。', '把不干活的水就地解决。'], ['电费单上的力调电费、UPS 的 VA 与 W。', '配电系统设计、无功补偿柜、射频匹配。']]
    },
    eq: [['P = U·I·cos φ', '有功功率，单位 W。φ 是电压超前电流的角度。'], ['Q = U·I·sin φ', '无功功率，单位 var。感性负载为正，容性为负。'], ['S = U·I = √(P² + Q²)', '视在功率，单位 VA。'], ['S̄ = U̇·İ* = P + jQ', '复功率：电压相量乘电流相量的共轭。'], ['ΣP = 0，ΣQ = 0', '复功率守恒；注意视在功率一般不能相加。'], ['C = P·(tan φ_1 − tan φ_2)/(ω·U²)', '把功率因数角从 φ_1 补到 φ_2 所需的并联电容。'], ['Z_L = Z_s*', '共轭匹配时负载有功功率最大，P = U_{oc}²/(4R_s)。']],
    ana: { p: ['往复水路里的账。'], rows: [['有功功率', '真正推动水车做的功'], ['无功功率', '长水管借走又还回来的能量'], ['视在功率', '管子和泵必须扛得住的总份量'], ['功率因数', '干活的占几成'], ['补偿电容', '用水处旁边的缓冲水箱']] },
    w: [
      { title: '瞬时功率：相位差让能量倒流', lite: { ctl: ['p'], stat: ['有功功率'] }, ui: 'ctls / plot / stats',
        how: ['电压 10 V、电流 2 A 有效值。拖相位差，看功率曲线落到横轴下方的部分。', '拖节拍差，看红线有多少钻到横线下面。下面那段就是能量在倒流。'],
        ana: '推秋千时推的节拍不对，就有一段时间是秋千在推你。',
        guess: { q: ['相位差为 90° 时，一个周期的平均功率是？', '节拍差 90°（四分之一拍），一个周期平均下来干了多少功？'], o: ['0', '20 W', '10 W'], a: 0, why: ['P = UI·cos 90° = 0，正负面积相等。', '红线一半在上、一半在下，正好抵消。'] },
        try: [['把相位差调为 0°。', '功率曲线全部在横轴上方，平均 20 W。'], ['调到 60°。', '平均功率减半为 10 W。']],
        why3: ['瞬时功率', '功率随时间脉动。', '取平均得有功功率。', [['单相电机转矩有 100 Hz 的脉动。', '单相电机嗡嗡响：50 Hz 电网下，功率一秒涨落 100 次。'], '单相逆变器的直流侧要大电容缓冲这种脉动。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'p', label: '电流滞后电压', min: -90, max: 90, step: 15, v: 60, fmt: v => v + '°' }], go);
          const P = U.canvas(ui.plot, 260, o => {
            const ph = st.p * D2R, u = x => 10 * RT2 * Math.sin(x * D2R), i = x => 2 * RT2 * Math.sin(x * D2R - ph), p = x => u(x) * i(x);
            const F = DL.plot(o, { xr: [0, 360], yr: [-30, 45], xl: 'ωt / °', yl: 'u / V、i×5 / A、p / W', c: [{ f: u, col: U.C.blue, w: 1.6, l: '电压' }, { f: x => 5 * i(x), col: U.C.gold, w: 1.6, l: '电流×5' }, { f: p, col: U.C.red, l: '功率' }] });
            U.hline(o.ctx, F, 20 * Math.cos(ph), U.C.red, [5, 4]); U.hline(o.ctx, F, 0, U.C.mut);
          });
          function go() {
            const ph = st.p * D2R;
            U.stats(ui.stats, [{ l: '有功功率 P', v: U.f(20 * Math.cos(ph), 1, 'W'), cls: 'ok' }, { l: '无功功率 Q', v: U.f(20 * Math.sin(ph), 1, 'var') }, { l: '视在功率 S', v: '20.0 VA' }, { l: '瞬时功率峰值', v: U.f(20 * (1 + Math.cos(ph)), 1, 'W') }]);
            P.redraw();
          }
          go();
        } },
      { title: '功率三角形', only: 'hard', ui: 'ctls / sch + plot / stats',
        how: ['230 V 接电阻和电感串联的负载。拖两个元件值，看三角形的两条直角边。', '拖干活的部分和来回搬的部分，看斜边多长。'],
        ana: '横着走的才算数，竖着走的是绕路。',
        guess: { q: '串联 R = X = 23 Ω 接 230 V，功率因数是？', o: ['0.707', '0.5', '1'], a: 0, why: 'cos φ = R/|Z| = 23/(23√2)。' },
        try: [['把 X 调到最小。', '三角形几乎压成一条横线。'], ['把 X 调到远大于 R。', '功率因数很低，电流大部分在搬运能量。']],
        why3: ['功率三角形', '三个量容易混。', '记住直角三角形：S 是斜边。', ['电器铭牌上的功率因数。', '柴油发电机按 kVA 标容量。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '电阻 R', min: 5, max: 60, step: 1, v: 30, fmt: v => v + ' Ω' }, { k: 'x', label: '感抗 X', min: 1, max: 60, step: 1, v: 40, fmt: v => v + ' Ω' }], go);
          const calc = () => { const I = 230 / Math.hypot(st.r, st.x); return { I, P: I * I * st.r, Q: I * I * st.x, S: 230 * I }; };
          const P = U.canvas(ui.plot, 230, o => {
            const q = calc(), x = o.ctx, k = Math.min((o.w - 120) / q.P, (o.h - 70) / q.Q), ox = 50, oy = o.h - 36, px = ox + q.P * k, py = oy - q.Q * k;
            U.arrow(x, ox, oy, px, oy, U.C.blue, 3); U.arrow(x, px, oy, px, py, U.C.gold, 3); U.arrow(x, ox, oy, px, py, U.C.red, 3);
            U.text(x, 'P', (ox + px) / 2, oy + 16, U.C.blue, 'center', 15, 700); U.text(x, 'Q', px + 10, (oy + py) / 2, U.C.gold, 'left', 15, 700); U.text(x, 'S', (ox + px) / 2 - 14, (oy + py) / 2 - 10, U.C.red, 'right', 15, 700);
          });
          function go() {
            const q = calc();
            S = DL.sch(ui.sch, { w: 21, h: 13, min: 10, color: false, alt: '电阻电感串联负载', gnd: [[3, 11]], wires: [[[3, 2], [5, 2]], [[11, 2], [17, 2]], [[3, 11], [17, 11]]], parts: [{ id: 'U', k: 'AC', at: [3, 2, 3, 11], l: 'U', txt: '230 V', v: 230 }, R('R', [5, 2, 11, 2], 'R', st.r), { id: 'L', k: 'L', at: [17, 2, 17, 11], l: 'X', txt: st.x + ' Ω', v: 1, side: -1 }] }, false);
            S.show({ V: {}, I: { U: -q.I, R: q.I, L: q.I } });
            U.stats(ui.stats, [{ l: '有功功率 P', v: U.f(q.P, 0, 'W') }, { l: '无功功率 Q', v: U.f(q.Q, 0, 'var') }, { l: '视在功率 S', v: U.f(q.S, 0, 'VA') }, { l: '功率因数', v: (q.P / q.S).toFixed(2), cls: q.P / q.S < 0.7 ? 'hot' : 'ok' }]);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '无功补偿：并多大的电容', lite: { ctl: ['c'], stat: ['线路电流', '功率因数'], hide: ['take'] }, ui: 'ctls / sch + plot / stats / take',
        how: ['负载是 1 kW、功率因数 0.6 的感性设备。拖并联电容，看线路电流和损耗。曲线有最低点。', '在设备旁放缓冲水箱。拖滑块，看总管里的水流降到多少。长水管借走的那份，水箱就近接着。'],
        ana: '缓冲水箱太大也不好：又变成它来回搬水了。',
        guess: { q: '把功率因数从 0.6 补到 1，线路电流变为原来的？', o: ['0.6 倍', '不变', '0.4 倍'], a: 0, why: 'I = P/(U·cos φ)，有功不变时电流和功率因数成反比。' },
        try: [['把 C 调到 80 µF 左右。', '功率因数约 1，线路电流约 4.35 A。'], ['继续加到 160 µF。', '过补偿，电流又回到约 7.2 A，只是变成容性。']],
        why3: ['功率因数补偿', '线损按电流的平方算。', '并联电容抵消感性无功，负载电压和功率不变。', ['节能灯和大功率电源内置功率因数校正。', '车间配电柜按需投切电容组。']],
        init(ui, api) {
          let S = null;
          const st = U.controls(ui.ctls, ui.id, [{ k: 'c', label: '补偿电容 C', min: 0, max: 160, step: 5, v: 0, fmt: v => v + ' µF' }], go);
          const P0 = 1000, Q0 = 1000 * 4 / 3, rl = 52.9, ll = 230 * 230 / Q0 / W0;
          const calc = c => { const Q = Q0 - W0 * c * 1e-6 * 230 * 230, I = Math.hypot(P0, Q) / 230; return { Q, I, pf: P0 / Math.hypot(P0, Q) }; };
          const P = U.canvas(ui.plot, 220, o => {
            const F = DL.plot(o, { xr: [0, 160], yr: [0, 8], xl: 'C / µF', yl: '线路电流 / A', c: [{ f: c => calc(c).I, col: U.C.red }] });
            U.hline(o.ctx, F, P0 / 230, U.C.mut, [4, 4]); U.dot(o.ctx, F, st.c, calc(st.c).I, U.C.ink, 6);
          });
          function go() {
            const q = calc(st.c);
            S = DL.sch(ui.sch, compSpec(+rl.toFixed(1), +ll.toFixed(3), st.c, { alt: '带补偿电容的供电线路' }), false);
            const IC = W0 * st.c * 1e-6 * 230;
            S.show({ V: {}, I: { U: -q.I, Rl: q.I, R: 230 / rl, L: Q0 / 230, C: IC } });
            U.stats(ui.stats, [{ l: '线路电流', v: U.f(q.I, 2, 'A') }, { l: '功率因数', v: q.pf.toFixed(2), cls: q.pf > 0.9 ? 'ok' : 'hot' }, { l: '无功功率 Q', v: U.f(q.Q, 0, 'var') }, { l: '线路损耗', v: U.f(0.5 * q.I * q.I, 1, 'W') }]);
            ui.take.innerHTML = KIT.sub(q.Q > 60 ? $t`欠补偿：总电流仍滞后电压。` : q.Q < -60 ? $t`过补偿：总电流超前电压，电容给多了。` : $t`接近全补偿：线路只传有功功率。`);
            P.redraw();
          }
          go(); api.anim(dt => S && S.tick(dt));
        } },
      { title: '复功率守恒：P、Q 能加，S 不能', only: 'hard', ui: 'ctls / plot / stats',
        how: ['两个负载并在同一电源上。分别拖它们的功率和功率因数角，看复功率首尾相接。', '两笔账的横边竖边分别相加，斜边要重新量。'],
        ana: '两段路首尾相接，总距离不等于两段长度之和。',
        guess: { q: '一个负载 3 kVA 纯电阻，另一个 4 kvar 纯电感，总视在功率是？', o: ['5 kVA', '7 kVA', '1 kVA'], a: 0, why: 'S̄ = 3 + j4 kVA，模为 5。' },
        try: [['让两个负载的功率因数角相同。', '这时视在功率刚好可以直接相加。'], ['让一个角为正、一个为负。', '无功互相抵消，总视在功率明显变小。']],
        why3: ['复功率守恒', '车间里多台设备的总电流怎么算。', '分别求 P、Q 求和，再合成 S。', ['家里总开关的容量不能简单按铭牌相加判断。', '变电站负荷统计按 P、Q 分别汇总。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 's1', label: '负载 1 视在功率', min: 1, max: 6, step: 0.5, v: 3, fmt: v => +v.toFixed(1) + ' kVA' }, { k: 'a1', label: '负载 1 功率因数角', min: -90, max: 90, step: 15, v: 0, fmt: v => v + '°' }, { k: 's2', label: '负载 2 视在功率', min: 1, max: 6, step: 0.5, v: 4, fmt: v => +v.toFixed(1) + ' kVA' }, { k: 'a2', label: '负载 2 功率因数角', min: -90, max: 90, step: 15, v: 90, fmt: v => v + '°' }], go);
          const calc = () => { const p1 = st.s1 * Math.cos(st.a1 * D2R), q1 = st.s1 * Math.sin(st.a1 * D2R), p2 = st.s2 * Math.cos(st.a2 * D2R), q2 = st.s2 * Math.sin(st.a2 * D2R); return { p1, q1, p2, q2, P: p1 + p2, Q: q1 + q2, S: Math.hypot(p1 + p2, q1 + q2) }; };
          const P = U.canvas(ui.plot, 300, o => {
            const c = calc();
            U.phasor(o.ctx, { x: 0, y: 0, w: o.w, h: o.h }, [{ re: c.p1, im: c.q1, c: 'blue', l: 'S_1' }, { re: c.p2, im: c.q2, from: [c.p1, c.q1], c: 'gold', l: 'S_2' }, { re: c.P, im: c.Q, c: 'red', l: 'S', w: 3 }], { max: 12, ring: [4, 8, 12], axes: false });
            U.text(o.ctx, 'P', o.w - 6, o.h / 2 + 12, U.C.mut, 'right', 12); U.text(o.ctx, 'Q', o.w / 2 + 8, 10, U.C.mut, 'left', 12);
          });
          function go() { const c = calc(); U.stats(ui.stats, [{ l: '总有功', v: U.f(c.P, 2, 'kW') }, { l: '总无功', v: U.f(c.Q, 2, 'kvar') }, { l: '总视在功率', v: U.f(c.S, 2, 'kVA'), cls: 'ok' }, { l: '两个视在功率相加', v: U.f(st.s1 + st.s2, 1, 'kVA') }]); P.redraw(); }
          go();
        } },
      { title: '交流最大功率：共轭匹配', adv: true, ui: 'ctls / plot / stats',
        how: '电源 10 V、内阻抗 3 + j4 Ω。分别调负载的电阻和电抗，寻找负载有功功率的最大值。',
        guess: { q: '要让负载功率最大，负载电抗应当取？', o: ['−4 Ω（和电源电抗相反）', '+4 Ω', '0'], a: 0, why: '先用相反的电抗把总电抗抵消为零，使电流最大。' },
        try: [['X_L = −4 Ω，再拖 R_L。', 'R_L = 3 Ω 时功率最大，8.33 W。'], ['把 X_L 固定为 0。', '最佳 R_L 变为 5 Ω（等于内阻抗模），功率只有 6.25 W。']],
        why3: ['共轭匹配', '有电抗时直流的匹配结论要改。', '电抗对消、电阻相等。', ['收音机天线要调谐匹配。', '射频功放与天线之间的匹配网络。']],
        init(ui) {
          const st = U.controls(ui.ctls, ui.id, [{ k: 'r', label: '负载电阻 R_L', min: 0.5, max: 15, step: 0.5, v: 8, fmt: v => +v.toFixed(1) + ' Ω' }, { k: 'x', label: '负载电抗 X_L', min: -10, max: 10, step: 1, v: 0, fmt: v => v + ' Ω' }], go);
          const pw = (r, x) => 100 * r / ((3 + r) ** 2 + (4 + x) ** 2);
          const P = U.canvas(ui.plot, 230, o => {
            const F = DL.plot(o, { xr: [0.5, 15], yr: [0, 9.5], xl: 'R_L / Ω', yl: 'P / W', c: [{ f: r => pw(r, st.x), col: U.C.red }, { f: r => pw(r, -4), col: U.C.mut, dash: [5, 4], w: 1.4 }] });
            U.hline(o.ctx, F, 100 / 12, U.C.blue, [4, 4]); U.dot(o.ctx, F, st.r, pw(st.r, st.x), U.C.ink, 6);
          });
          function go() { const p = pw(st.r, st.x); U.stats(ui.stats, [{ l: '负载功率', v: U.f(p, 2, 'W'), cls: p > 8.2 ? 'ok' : '' }, { l: '占最大值', v: Math.round(100 * p / (100 / 12)) + ' %' }]); P.redraw(); }
          go();
        } }
    ],
    derive: [['① 瞬时功率分解：', '设 u = √2·U·sin ωt，i = √2·I·sin(ωt − φ)，相乘得<span class="f">p = UI·cos φ·(1 − cos 2ωt) − UI·sin φ·sin 2ωt</span>第一项恒不为负，平均值 UI cos φ；第二项正负对称，幅值 UI sin φ。'],
      ['② 复功率：', '<span class="f">S̄ = U̇·İ* = UI∠(φ_u − φ_i) = P + jQ</span>用共轭是为了得到两个相位之差。'],
      ['③ 补偿电容：', '补偿前后 P 不变，无功从 P tan φ_1 减到 P tan φ_2，差额由电容提供 Q_C = ωCU²：<span class="f">C = P(tan φ_1 − tan φ_2)/(ωU²)</span>'],
      ['④ 共轭匹配：', 'P = U²R_L/[(R_s + R_L)² + (X_s + X_L)²]。先取 X_L = −X_s 使分母最小，再按直流结论取 R_L = R_s。'],
      ['⑤ 为什么线损按功率因数的平方降：', 'P 和 U 不变时 I = P/(U·cos φ)，线损 I²R_{线} 和 1/cos²φ 成正比。上面补偿图里功率因数从 0.6 补到 1，线路电流从 7.25 A 降到 4.35 A，线损从 26.3 W 降到 9.5 W，正是原来的 0.6² = 36 %。'],
      ['⑥ 为什么不必补到 1：', '线路电流 I = √(P² + (Q_0 − ωCU²)²)/U 在最低点附近很平。电容从 80 µF 偏到 64 µF 或 96 µF，电流只从 4.35 A 变成约 4.50 A，多 3.5 % 左右。只补到 0.95 需要 60 µF，电流 4.58 A；从 0.95 再补到 1 要多加三分之一的电容，电流只再降约 5 %。所以工程上常把目标定在 0.9～0.95，还能留出余量，避免轻载时过补偿。'],
      ['⑦ 这里忽略了什么：', '补偿图把负载电压当成固定的 230 V。实际 0.5 Ω 的线路电阻上有压降，C = 0 时负载只得到约 227.8 V，线路电流约 7.18 A，不是 7.25 A，差约 1 %。长电缆、大电流时这个差别会变大，要连线路阻抗一起解。']],
    ex: { t: '感性负载的功率和补偿', stem: '230 V、50 Hz 电源给 R = 52.9 Ω 与 L = 126 mH 并联的负载供电。求 P、Q、功率因数，以及补到功率因数 1 所需的电容。', fig: exFig,
      sol: ['P = U²/R = 230²/52.9 = 1000 W。', 'X_L = ωL = 314 × 0.126 = 39.6 Ω，Q = U²/X_L ≈ 1336 var。', 'S = √(P² + Q²) ≈ 1669 VA，cos φ = P/S ≈ 0.60。', '全补偿时 Q_C = Q，C = Q/(ωU²) = 1336/(314 × 52900) ≈ 80 µF。'],
      end: '换一条路验算：I_R = 230/52.9 = 4.35 A，I_L = 230/39.6 = 5.81 A，两者相差 90°，总电流 √(4.35² + 5.81²) = 7.26 A，和 S/U = 1669/230 一致。并上 80 µF 后 I_C = ωCU = 5.78 A，几乎和 I_L 抵消，线路只剩约 4.35 A。' },
    mis: [['无功功率是没用的、浪费掉的功率', ['无功不被消耗，是磁场和电场建立所必需的能量往返。问题在于它占用线路容量、增加线损。', '借了会还，但搬运本身要费管子。']],
      ['总视在功率等于各负载视在功率之和', ['只有 P 和 Q 分别守恒。S 要由总的 P、Q 重新合成。', '斜边不能直接相加。'], 'hard'],
      ['补偿电容越大越好', ['超过所需值就过补偿，电流变为超前，反而增大。', '缓冲水箱太大，又成了新的来回搬运。']],
      ['交流匹配也是 R_L 等于内阻抗的模', ['负载电抗可调时应取共轭：R_L = R_s、X_L = −X_s。只有负载限定为纯电阻时才取 |Z_s|。', '先把电抗对消掉，再让电阻相等。'], 'hard']],
    flow: [['求相量', '电压、电流和它们的夹角', '两个指针差几度', 'φ = φ_u − φ_i'], ['分三种功率', 'P、Q、S', '干活、搬运、总份量', 'S² = P² + Q²'], ['汇总', 'P、Q 分别代数相加', '横的归横，竖的归竖', 'ΣP、ΣQ'], ['改善', '并电容或共轭匹配', '就地周转', 'C = ΔQ/(ωU²)']],
    refs: { cn: '"电路"课"正弦稳态电路的功率"部分：瞬时功率、有功、无功、视在功率、复功率、功率因数的提高、最大功率传输。', de: 'Grundlagen der Elektrotechnik：Wirkleistung P、Blindleistung Q、Scheinleistung S、Leistungsfaktor、Blindleistungskompensation、Leistungsanpassung。', en: 'Circuit Analysis：instantaneous and average power，reactive power，complex power，power factor correction，maximum power transfer。', diff: '单位三地一致：W、var、VA。德国常写 Q 为正表示感性（和国内相同）；功率因数德语场合还常直接写 cos φ。美国工频是 60 Hz、120 V，算例数值会不同。' },
    link: [['游戏模电：电源和效率', '../电子过山车/index.html'], ['LE-EA：功率因数校正与谐波', '../电力电子与电气传动入门/index.html']],
    key: [['纯储能元件平均功率为零', 'm3'], ['并电容降低线路电流', 'w2'], ['P、Q 能加，S 不能', 'w3']],
    sum: 'P = UI cos φ 是消耗的，Q = UI sin φ 是往返的，S = UI 决定设备容量；P、Q 分别守恒；并电容补偿感性无功；共轭匹配时负载功率最大。',
    sumS: '来回搬的水不干活，却照样占总管、磨出热量。在用水处旁边放一只缓冲水箱，让它就地搬。',
    cheat: [['P = UI cos φ = I²R', '有功'], ['Q = UI sin φ = I²X', '无功'], ['S = UI', '视在'], ['cos φ = P/S', '功率因数'], ['C = P(tan φ_1 − tan φ_2)/(ωU²)', '补偿电容'], ['Z_L = Z_s*，P = U²/(4R_s)', '共轭匹配']],
    quiz: [
      { q: '给感性负载并联电容后，有功功率？', o: ['不变', '变小', '变大'], a: 0, why: '负载电压没变，电阻部分的电流不变。' },
      { q: '电机旁并上电容后，哪段电流变小了？', o: ['电源到电机的那段线', '电机绕组里', '两处都变小'], a: 0, why: '电机要借的能量没变，只是改从旁边的电容借，长线路不用再跑这一份。' },
      { q: 'U = 230 V，I = 10 A，cos φ = 0.8，有功功率是？', o: ['1840 W', '2300 W', '1380 W'], a: 0, why: '230 × 10 × 0.8。', hard: true },
      { q: '无功功率的单位是？', o: ['var', 'W', 'VA'], a: 0, why: '有功 W，视在 VA。', hard: true },
      { q: '内阻抗 50 + j20 Ω 的信号源，负载功率最大时 Z_L 应为？', o: ['50 − j20 Ω', '50 + j20 Ω', '54 Ω'], a: 0, why: '取共轭。', hard: true }
    ]
  });
})();
