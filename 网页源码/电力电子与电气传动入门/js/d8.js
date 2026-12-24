/* 第 8 章习题：旋转磁场与空间矢量 */
(function () {
  const f = U.f, D = Math.PI / 180, RT3 = Math.sqrt(3);
  Course.chapter({ id: 'ch8', kp: ['脉振和旋转磁场', '同步转速和极对数', '相序和不对称', 'Clarke 变换和空间矢量', 'Park 变换'] });
  const vec = (r, a, o) => Object.assign({ re: r * Math.cos(a), im: r * Math.sin(a) }, o);

  /* 星形绕组电路；open 为 true 时 a 相断线 */
  const windings = (e, open, upd) => {
    const ys = [3, 8, 13], names = ['a', 'b', 'c'];
    return Dfig.sch(e, {
      w: 24, h: 16, min: 10, maxw: 460, color: false, dots: false,
      wires: [[[18, 3], [18, 13]], ...ys.map((y, k) => [[15, y], [18, y]]), ...ys.map((y, k) => [[4, y], [open && k === 0 ? 5 : 8, y]])],
      parts: [...ys.map((y, k) => ({ id: 'L' + names[k], k: 'L', at: [8, y, 15, y], l: $t`${names[k]} 相绕组` })), ...(open ? [{ id: 'br', k: 'S', at: [5, 3, 8, 3], on: false }] : [])],
      notes: [...ys.map((y, k) => ({ at: [3, y], t: names[k], an: 'end', cls: 'b' })), { at: [19, 8], t: 'n', cls: 'b' }, ...(open ? [{ at: [6.5, 1.2], t: '断线', an: 'middle', cls: 'b' }] : [])]
    }, upd);
  };

  Drill.add('ch8', [
    /* ---------- 基础 ---------- */
    {
      id: 'sync', lv: 1, kp: ['同步转速和极对数'], t: '看铭牌转速，判断极数和要设的频率',
      vars: { f: [50, 50, 60], n: [1440, 960, 1740], nt: [900, 1500, 600] },
      calc: v => { const p = Math.floor(60 * v.f / v.n); return { p, ns: 60 * v.f / p, f2: v.nt * p / 60 }; },
      stem: v => $t`一台异步电机铭牌：${v.f} Hz，${v.n} r/min。求同步转速和极对数。若用变频器要让旋转磁场以 ${v.nt} r/min 旋转，输出频率设多少？`,
      fig: (el, v) => {
        let s = -1, t = 0;
        const cv = U.canvas(el, () => 190, c => {
          const x = c.ctx, C = U.C, cx = c.w / 2, cy = 95, R = 80;
          x.save(); x.lineWidth = 18; const a0 = s >= 0 && !App.reduced ? t * 1.6 / v.p : 0;
          for (let k = 0; k < 2 * v.p; k++) { const a = a0 + k * Math.PI / v.p; x.strokeStyle = s < 1 ? C.line : k % 2 ? C.blue : C.red; x.beginPath(); x.arc(cx, cy, R - 9, a + 0.04, a + Math.PI / v.p - 0.04); x.stroke(); }
          x.restore();
          if (s >= 1) for (let k = 0; k < 2 * v.p; k++) { const a = a0 + (k + 0.5) * Math.PI / v.p; U.text(x, k % 2 ? 'S' : 'N', cx + (R - 34) * Math.cos(a), cy + (R - 34) * Math.sin(a), k % 2 ? C.blue : C.red, 'center', 14, 800, 'middle'); }
          U.text(x, s >= 1 ? 2 * v.p + ' P' : '?', cx, cy, C.ink, 'center', 18, 800, 'middle');
        });
        return { step: i => { s = i; cv.redraw(); }, tick: dt => { if (s >= 1 && !App.reduced) { t += dt; cv.redraw(); } } };
      },
      ask: [{ l: 'n_s =', a: v => v.ns, u: 'r/min' }, { l: 'p =', a: v => v.p, u: '' }, { l: 'f =', a: v => v.f2, u: 'Hz' },
        { q: '铭牌转速为什么比同步转速略低？', o: ['铭牌写错了', '异步电机要有转差，转子导条才能切割磁场、产生电流和转矩', '减速器的缘故'], a: 1, why: ['这是正常现象。', '额定转差率通常只有百分之几，所以同步转速就是略高于铭牌转速的那个"整数档"。', '铭牌是电机轴的转速。'] }
      ],
      hint: ['n_s = 60f/p，只能取整数 p。', '找比铭牌转速略高的那一档。'],
      sol: [
        ['找最近的同步转速', v => $t`${v.f} Hz 下可能的同步转速：<span class="f">${[1, 2, 3, 4].map(p => 60 * v.f / p).join(' / ')} r/min</span>比 ${v.n} 略高的是 <span class="f">n_s = ${v.ns} r/min</span>`],
        ['极对数', v => $t`<span class="f">p = 60·f/n_s = ${v.p}</span>即 ${2 * v.p} 极电机。德国铭牌或手册常写 Polzahl（极数）${2 * v.p}，或 Polpaarzahl ${v.p}。`],
        ['目标转速', v => $t`<span class="f">f = n_s·p/60 = ${v.nt} × ${v.p}/60 = ${f(v.f2, 1)} Hz</span>`]
      ],
      chk: v => $t`p = ${v.p} 时磁场转一圈需要 ${v.p} 个电周期。`,
      way: '50 Hz 记四个数：3000、1500、1000、750；60 Hz：3600、1800、1200、900。',
      trap: '把极数当极对数，转速差一倍。'
    },
    {
      id: 'rev', lv: 1, kp: ['相序和不对称', '脉振和旋转磁场'], t: '电机转反了，怎么改',
      stem: '新装的水泵电机通电后转向反了。三根电机线接在变频器的 U、V、W 端子上。',
      fig: (el) => Dfig.phasor(el, {
        max: 1.7, ring: [1.5], h: 240, spin: 1, per: 6,
        lg: [['三相磁动势', 'mut'], ['合成（相序 U-V-W）', 'red'], ['对调 V、W 后的合成', 'blue', null, 1]],
        list: (i, a) => {
          const L = [0, 1, 2].map(k => vec(Math.cos(a - k * 120 * D), k * 120 * D, { c: 'mut', l: ['U', 'V', 'W'][k] }));
          L.push(vec(1.5, a, { c: 'red', w: 4 }));
          if (i >= 1) L.push(vec(1.5, -a, { c: 'blue', w: 4 }));
          return L;
        }
      }),
      ask: [
        { q: '正确的改法是：', o: ['把任意两根电机线对调', '三根线按 U→V→W→U 依次挪一位', '把三根线全部拆下重新压接'], a: 0, why: ['相序反过来，旋转磁场反向。也可以在变频器参数里改转向。', '循环换位不改变相序，转向不变。', '只要接回原位置，什么都没变。'] },
        { q: '把三根线按循环顺序挪一位（U 的线接到 V，V 接到 W，W 接到 U），旋转磁场：', o: ['反向', '方向不变，只是空间位置移了 120°', '停止转动'], a: 1, why: ['相序仍是正序。', '相当于磁场初始位置变了，稳态运行没有区别。', '三相仍然对称。'] },
        { q: '在电网直接起动的电机上判断相序，通常用：', o: ['万用表电阻档', '相序表', '钳形电流表'], a: 1, why: ['测不出相序。', '相序表直接指示正序或逆序；也可以点动一下看转向（注意泵类可能不允许反转）。', '只能测电流大小。'] }
      ],
      hint: ['旋转方向由三相电流到达最大值的先后决定。'],
      sol: [
        ['转向由相序决定', '合成磁动势依次指向"此刻电流最大"的那一相绕组轴线。顺序 U→V→W 是一个方向。'],
        ['对调两相', '顺序变成 U→W→V，图中蓝色矢量反向旋转。'],
        ['现场注意', '改线前停电、验电；有些泵、压缩机反转会损坏，先脱开联轴器点动确认。变频器供电时改进线 L1、L2、L3 的顺序没有用，因为中间有直流母线。']
      ],
      chk: '对调任意两根：三种对调方式效果相同，都是反向。',
      way: '记住"两换反向，三换不变"。德国称 Rechtsdrehfeld / Linksdrehfeld。',
      trap: '在变频器的电网进线上对调两相，以为电机会反转。'
    },
    {
      id: 'mmf', lv: 1, kp: ['脉振和旋转磁场'], t: '三个脉振磁动势合成一个旋转的',
      vars: { F: [400, 600, 200], wt: [60, 90, 150] },
      calc: v => ({ a: v.F * Math.cos(v.wt * D), b: v.F * Math.cos((v.wt - 120) * D), Fm: 1.5 * v.F, half: v.F / 2 }),
      stem: v => $t`三相对称绕组，每相基波磁动势幅值 ${v.F} A，a 相 F_a = ${v.F}·cos ωt（沿 a 轴）。求 ωt = ${v.wt}° 时 a 相和 b 相磁动势的瞬时值、三相合成磁动势的幅值和方向（从 a 轴量起的电角度）。单独一相的脉振磁动势可分解成两个旋转磁动势，各多大？`,
      fig: (el, v) => Dfig.phasor(el, {
        max: v.F * 1.7, ring: [v.F * 1.5], h: 240,
        lg: [['各相瞬时磁动势', 'mut'], ['合成', 'red', null, 1]],
        list: i => {
          const a = v.wt * D, L = [0, 1, 2].map(k => vec(v.F * Math.cos(a - k * 120 * D), k * 120 * D, { c: 'mut', l: i >= 0 ? ['F_a', 'F_b', 'F_c'][k] : '' }));
          if (i >= 1) L.push(vec(v.Fm, a, { c: 'red', w: 4, l: 'F' }));
          return L;
        }
      }),
      ask: [{ l: 'F_a =', a: v => v.a, u: 'A', abs: 1 }, { l: 'F_b =', a: v => v.b, u: 'A', abs: 1 }, { l: 'F =', a: v => v.Fm, u: 'A' }, { l: $t('方向') + ' =', a: v => v.wt, u: '°', abs: 1 }, { l: $t('单相分解后每个') + ' =', a: v => v.half, u: 'A' }],
      hint: ['b 相：F·cos(ωt − 120°)，方向沿 b 轴。', '合成幅值是一相幅值的 3/2。'],
      sol: [
        ['每一相只沿自己的轴线', v => $t`<span class="f">F_a = ${v.F}·cos ${v.wt}° = ${f(v.a, 0)} A，　F_b = ${v.F}·cos(${v.wt}° − 120°) = ${f(v.b, 0)} A</span>负号表示指向轴线反方向。`],
        ['矢量相加', v => $t`<span class="f">F = (3/2)·F_φ = ${f(v.Fm, 0)} A，方向 = ωt = ${v.wt}°</span>幅值不随时间变，方向匀速转。`],
        ['单相为什么不转', v => $t`<span class="f">F_a = ${f(v.half, 0)}·(正转) + ${f(v.half, 0)}·(反转)</span>三相叠加时三个正转分量同相相加得 3 × ${f(v.half, 0)}，三个反转分量互相抵消。`]
      ],
      chk: v => $t`任何 ωt 下合成长度都是 ${f(v.Fm, 0)} A。`,
      way: '合成磁场指向"此刻电流最大相"的轴线附近；国内写 F_1 = 1.35·N·k_w·I/p，幅值关系同样是 3/2。',
      trap: '把三相幅值直接相加成 3 倍。'
    },
    /* ---------- 提高 ---------- */
    {
      id: 'clarke', lv: 2, kp: ['Clarke 变换和空间矢量'], t: '两个电流传感器，算出空间矢量',
      vars: { ia: [4, -6, 10], ib: [3, 8, -2] },
      calc: v => { const al = v.ia, be = (v.ia + 2 * v.ib) / RT3; return { ic: -v.ia - v.ib, al, be, m: Math.hypot(al, be), th: Math.atan2(be, al) / D }; },
      stem: v => $t`变频器只在 a、b 两相装了电流传感器。某时刻 i_a = ${v.ia} A，i_b = ${v.ib} A（电机无中线）。求 i_c、i_α、i_β，以及空间矢量的长度和角度（幅值不变变换）。`,
      fig: (el, v) => Dfig.both(el, e => windings(e, false, (S, i) => S.light(i === 0 ? ['Lc'] : i === 1 ? ['La', 'Lb'] : [])), e => Dfig.phasor(e, {
        max: Math.max(v.m, Math.abs(v.ia), Math.abs(v.ib), Math.abs(v.ic)) * 1.3, h: 240, axes: true,
        lg: [['三相瞬时值（沿各自轴线）', 'mut'], ['空间矢量', 'red', null, 1], ['α、β 分量', 'blue', null, 2]],
        list: i => {
          const L = [v.ia, v.ib, v.ic].map((x, k) => vec(x, k * 120 * D, { c: 'mut', l: ['i_a', 'i_b', i >= 0 ? 'i_c' : ''][k] }));
          if (i >= 1) L.push({ re: v.al, im: v.be, c: 'red', w: 4, l: 'i' });
          if (i >= 2) L.push({ re: v.al, im: 0, c: 'blue', dash: [5, 4] }, { re: 0, im: v.be, from: [v.al, 0], c: 'blue', dash: [5, 4] });
          return L;
        }
      })),
      ask: [{ l: 'i_c =', a: v => v.ic, u: 'A', abs: 0.05 }, { l: 'i_α =', a: v => v.al, u: 'A' }, { l: 'i_β =', a: v => v.be, u: 'A' }, { l: '|i| =', a: v => v.m, u: 'A' }, { l: 'θ =', a: v => v.th, u: '°', abs: 1 },
        { q: '为什么两个传感器就够了？', o: ['c 相电流很小', '无中线时 i_a + i_b + i_c = 0', 'c 相没有电流'], a: 1, why: ['三相大小一样重要。', '基尔霍夫电流定律；有对地漏电流时这个关系不成立，所以接地故障检测要另外测。', '有电流。'] }
      ],
      hint: ['i_α = i_a，i_β = (i_a + 2i_b)/√3。'],
      sol: [
        ['第三相', v => $t`<span class="f">i_c = −i_a − i_b = ${v.ic} A</span>`],
        ['Clarke 变换', v => $t`<span class="f">i_α = i_a = ${v.al} A，　i_β = (i_a + 2i_b)/√3 = ${f(v.be, 2)} A</span>`],
        ['长度和角度', v => $t`<span class="f">|i| = √(i_α² + i_β²) = ${f(v.m, 2)} A，　θ = atan2(i_β, i_α) = ${f(v.th, 1)}°</span>角度要看两个分量的符号判断象限。`],
        ['意义', '稳态对称时 |i| 就等于相电流幅值；三个相互依赖的量变成两个独立的量。国内称 3s/2s 变换。']
      ],
      chk: v => $t`反变换：i_b = −i_α/2 + (√3/2)·i_β = ${f(-v.al / 2 + RT3 / 2 * v.be, 2)} A。`,
      way: '先看用的是哪种系数：2/3 为幅值不变；√(2/3) 为功率不变。',
      trap: '用 atan(i_β/i_α) 时丢了象限。'
    },
    {
      id: 'park', lv: 2, kp: ['Park 变换'], t: '换到旋转坐标系：d、q 分量',
      vars: { al: [5, -3, 8], be: [8.66, 4, -6], th: [30, 90, 200], f1: [50, 40, 30], fk: [48, 0, 30] },
      calc: v => { const c = Math.cos(v.th * D), s = Math.sin(v.th * D); return { d: v.al * c + v.be * s, q: -v.al * s + v.be * c, m: Math.hypot(v.al, v.be), fr: Math.abs(v.f1 - v.fk) }; },
      stem: v => $t`某时刻 i_α = ${v.al} A，i_β = ${v.be} A，d 轴位于 θ = ${v.th}°。求 i_d、i_q。另外：若定子电流频率 ${v.f1} Hz，而 dq 坐标系以对应 ${v.fk} Hz 的电角速度旋转，i_d 和 i_q 中看到的交变频率是多少？`,
      fig: (el, v) => Dfig.phasor(el, {
        max: v.m * 1.35, h: 240, axes: true, ring: [v.m],
        lg: [['电流矢量', 'red'], ['d 轴', 'blue', null, 0], ['q 轴', 'gold', null, 0], ['投影', 'mut', [5, 4], 1]],
        list: i => {
          const th = v.th * D, L = [{ re: v.al, im: v.be, c: 'red', w: 4, l: 'i' }];
          if (i >= 0) L.push(vec(v.m * 1.2, th, { c: 'blue', l: 'd' }), vec(v.m * 1.2, th + Math.PI / 2, { c: 'gold', l: 'q' }));
          if (i >= 1) { const e = vec(v.d, th); L.push({ re: e.re, im: e.im, c: 'mut', dash: [5, 4] }, { re: v.al - e.re, im: v.be - e.im, from: [e.re, e.im], c: 'mut', dash: [5, 4] }); }
          return L;
        }
      }),
      ask: [{ l: 'i_d =', a: v => v.d, u: 'A', abs: 0.06 }, { l: 'i_q =', a: v => v.q, u: 'A', abs: 0.06 }, { l: $t('交变频率') + ' =', a: v => v.fr, u: 'Hz', abs: 0.01 }],
      hint: ['i_d + j·i_q = (i_α + j·i_β)·e^{−jθ}。', '看到的频率 = 两个转速之差。'],
      sol: [
        ['投影到 d 轴', v => $t`<span class="f">i_d = i_α·cos θ + i_β·sin θ = ${f(v.d, 2)} A</span>`],
        ['投影到 q 轴', v => $t`<span class="f">i_q = −i_α·sin θ + i_β·cos θ = ${f(v.q, 2)} A</span>`],
        ['相对转速', v => $t`矢量相对坐标系的转速是两者之差：<span class="f">|${v.f1} − ${v.fk}| = ${v.fr} Hz</span>只有同步旋转（差为 0）时 d、q 才是直流量，PI 控制器才能做到无静差。`]
      ],
      chk: v => $t`长度不变：i_d² + i_q² = ${f(v.d * v.d + v.q * v.q, 1)} = i_α² + i_β² = ${f(v.m * v.m, 1)}。`,
      way: 'Park 就是"坐标轴转 θ"，矢量本身不动。国内称 2s/2r 变换。',
      trap: '把正变换和反变换的 sin 符号记反。检验方法：θ = 0 时 i_d 应等于 i_α。'
    },
    {
      id: 'angle', lv: 2, kp: ['同步转速和极对数', 'Park 变换'], t: '编码器给的是机械角，变换要用电角度',
      vars: { p: [4, 3, 2], n: [1500, 2000, 900], tm: [100, 250, 135] },
      calc: v => ({ fe: v.p * v.n / 60, te: (v.p * v.tm) % 360, Te: 1000 * 60 / (v.p * v.n), st: v.p * v.n / 60 * 360 / 10000 }),
      stem: v => $t`永磁同步电机 p = ${v.p}，转速 ${v.n} r/min。编码器读到机械角 ${v.tm}°（零位已与电机磁场对齐）。求电频率、Park 变换应使用的电角度（0 到 360°）、电周期，以及 10 kHz 控制周期内电角度前进多少度。`,
      fig: (el, v) => Dfig.wave(el, {
        x: [0, 360], xt: [0, 90, 180, 270, 360], fx: x => x + '°', xl: '机械角 θ_m（一圈）', cur: { per: 8, at: -1 },
        panels: [{ yr: [0, 400], yt: [0, 360], h: 100, lg: [['电角度 θ_e = p·θ_m（到 360° 归零）', 'red']], tr: [{ f: x => (v.p * x) % 360, c: 'red', n: 1440 }], vl: [{ x: v.tm, c: 'blue', at: 0 }], pt: [{ x: v.tm, y: v.te, c: 'blue', at: 1, l: v.te + '°', dy: -12 }] },
          { yr: [-1.2, 1.2], yt: [0], h: 70, lg: [['a 相电流（示意）', 'mut']], tr: [{ f: x => Math.sin(v.p * x * D), c: 'mut', n: 1440 }] }]
      }),
      ask: [{ l: 'f_e =', a: v => v.fe, u: 'Hz' }, { l: 'θ_e =', a: v => v.te, u: '°', abs: 1 }, { l: 'T_e =', a: v => v.Te, u: 'ms' }, { l: 'Δθ =', a: v => v.st, u: '°' }],
      hint: ['电角度 = 极对数 × 机械角。'],
      sol: [
        ['电频率', v => $t`<span class="f">f_e = p·n/60 = ${v.p} × ${v.n}/60 = ${f(v.fe, 1)} Hz</span>`],
        ['电角度', v => $t`<span class="f">θ_e = (p·θ_m) mod 360° = (${v.p} × ${v.tm}°) mod 360° = ${v.te}°</span>`],
        ['电周期', v => $t`<span class="f">T_e = 1/f_e = ${f(v.Te, 2)} ms</span>每机械转有 ${v.p} 个电周期。`],
        ['每个控制周期', v => $t`<span class="f">Δθ = 360° × ${f(v.fe, 1)} × 0.1 ms = ${f(v.st, 2)}°</span>速度高时要把这段延迟补偿进反 Park 变换的角度里。`]
      ],
      chk: '零位（换相偏置）不对时，d、q 会互相串，转矩变小、电流变大。',
      way: '凡是进 Park 变换的角度一律是电角度。',
      trap: '直接把机械角代进去，电机抖动或飞转。'
    },
    /* ---------- 综合 ---------- */
    {
      id: 'loss', lv: 3, kp: ['相序和不对称', '脉振和旋转磁场', 'Clarke 变换和空间矢量'], t: '缺一相：磁场变成什么样，电机会怎样',
      vars: { I: [10, 25, 6] },
      calc: v => ({ m: 2 * v.I / RT3, fw: v.I / RT3, r: 100 / RT3 }),
      stem: v => $t`无中线的三相电机 a 相断线。剩下 b、c 两相串联，流过 i_b = −i_c = ${v.I}·cos ωt A。求空间矢量的最大长度和方向特点；把它分解成正转和反转分量，各多长？正转分量是正常三相（幅值 ${v.I} A 时）的百分之几？`,
      fig: (el, v) => Dfig.both(el, e => windings(e, true, (S, i) => S.light(i >= 0 ? ['Lb', 'Lc'] : [])), e => Dfig.phasor(e, {
        max: v.m * 1.25, h: 240, axes: true, spin: 0, per: 5,
        lg: [['合成（脉振）', 'red'], ['正转分量', 'blue', null, 1], ['反转分量', 'gold', null, 1]],
        list: (i, a) => {
          const L = [{ re: 0, im: v.m * Math.cos(a), c: 'red', w: 5, l: 'i' }];
          if (i >= 1) { const p = vec(v.fw, a + Math.PI / 2, { c: 'blue' }), q = vec(v.fw, -a + Math.PI / 2, { c: 'gold', from: [p.re, p.im] }); L.push(p, q); }
          return L;
        }
      })),
      ask: [{ l: '|i|_{max} =', a: v => v.m, u: 'A' }, { l: $t('正转分量') + ' =', a: v => v.fw, u: 'A' }, { l: $t('占正常的') + ' =', a: v => v.r, u: '%' },
        { q: '静止的电机缺一相通电，会：', o: ['正常起动，只是慢一点', '不转，嗡嗡响、电流大，很快发热', '反转'], a: 1, why: ['起动转矩为零。', '正反两个旋转磁场大小相等，转矩抵消。', '没有确定的方向。'] },
        { q: '运转中掉了一相，带额定负载，会：', o: ['立刻停转且电流为零', '可能继续转，但剩下两相电流明显增大、振动，若无缺相保护会烧毁', '毫无影响'], a: 1, why: ['转子有速度后正转磁场的转矩占优。', '这是电机烧毁的常见原因；热继电器或电子保护应带缺相功能。', '出力能力大幅下降。'] }
      ],
      hint: ['i_α = i_a = 0，i_β = (2/√3)·i_b。', '脉振量 = 两个一半长度的反向旋转量。'],
      sol: [
        ['Clarke 变换', v => $t`<span class="f">i_α = 0，　i_β = (0 + 2·i_b)/√3 = ${f(v.m, 2)}·cos ωt A</span>矢量只沿 β 轴来回伸缩，不旋转。`],
        ['分解', v => $t`<span class="f">正转 = 反转 = ${f(v.m, 2)}/2 = ${f(v.fw, 2)} A</span>图中两个分量首尾相接，和始终落在竖轴上。`],
        ['和正常比较', v => $t`正常三相时空间矢量长 ${v.I} A 且全部正转。现在正转只剩 <span class="f">1/√3 = ${f(v.r, 0)} %</span>还多出一个同样大的反转磁场，它产生制动转矩和 2 倍频脉动。`],
        ['现场', '听到嗡嗡声、不起动：先断电，测三相电压和绕组电阻；查熔断器、接触器触头、接线端子。']
      ],
      chk: '两个反向旋转、长度相等的矢量之和总落在一条直线上。',
      way: '任何不对称都可以看成"正转圆 + 反转圆"，合起来是椭圆；两者相等时椭圆压成直线。',
      trap: '以为缺一相只少了三分之一出力。'
    },
    {
      id: 'diag', lv: 3, kp: ['Park 变换', 'Clarke 变换和空间矢量', '相序和不对称'], t: '从 d、q 电流的样子查故障',
      vars: { I: [20, 50, 8], d: [10, 15, 30] },
      calc: v => ({ id: v.I * Math.sin(v.d * D), iq: v.I * Math.cos(v.d * D) }),
      stem: v => $t`电机控制目标：i_d = 0，i_q = ${v.I} A，稳态时两者应是直线。① 若角度传感器零位偏了 ${v.d}°（控制器用的角度超前实际角度），控制器显示 i_d = 0、i_q = ${v.I} A 时，电机真实的 d、q 电流是多少？再判断下面几种波形。`,
      fig: (el, v) => {
        const I = v.I;
        return Dfig.wave(el, {
          x: [0, 2], xt: [0, 1, 2], xl: '电周期数', cur: { per: 8, at: -1 },
          panels: [
            { yr: [0, I * 1.5], yt: [I], h: 60, lg: [['A：i_q 带 1 倍电频率波动', 'red']], tr: [{ f: x => I + 0.18 * I * Math.cos(2 * Math.PI * x + 0.5), c: 'red' }], hl: [{ y: I, c: 'mut' }] },
            { yr: [0, I * 1.5], yt: [I], h: 60, lg: [['B：i_q 带 2 倍电频率波动', 'blue']], tr: [{ f: x => I + 0.18 * I * Math.cos(4 * Math.PI * x + 1), c: 'blue' }], hl: [{ y: I, c: 'mut' }] },
            { yr: [-I * 0.6, I * 1.5], yt: [0, I], h: 70, lg: [['真实 i_q', 'gold', null, 0], ['真实 i_d', 'mut', null, 0]], tr: [{ f: () => v.iq, c: 'gold', at: 0 }, { f: () => -v.id, c: 'mut', at: 0 }] }
          ]
        });
      },
      ask: [{ l: $t('真实') + ' |i_q| =', a: v => v.iq, u: 'A' }, { l: $t('真实') + ' |i_d| =', a: v => v.id, u: 'A' },
        { q: '波形 A（1 倍频波动）最可能的原因：', o: ['电流传感器有零点偏置', '两个传感器增益不一致', '极对数设错'], a: 0, why: ['静止坐标系里的直流偏置，转到同步旋转坐标系就是 1 倍电频率。上电时做零漂校正。', '增益误差产生 2 倍频。', '极对数错电机根本转不起来。'] },
        { q: '波形 B（2 倍频波动）最可能的原因：', o: ['零点偏置', '三相不对称或两个电流传感器增益不一致（出现反转分量）', '母线电容太大'], a: 1, why: ['偏置是 1 倍频。', '反转的矢量在正转坐标系里以 2 倍频出现；αβ 轨迹是椭圆。', '电容大只会减小纹波。'] }
      ],
      hint: ['控制器的坐标系整体转了一个角。', '固定量看成旋转量：转速差决定频率。'],
      sol: [
        ['角度偏差', v => $t`控制器以为在 q 轴上的电流，实际偏离了 ${v.d}°：<span class="f">|i_q| = ${v.I}·cos ${v.d}° = ${f(v.iq, 2)} A，　|i_d| = ${v.I}·sin ${v.d}° = ${f(v.id, 2)} A</span>转矩变小，多出的 d 电流白白发热或改变磁场。显示值看不出来。`],
        ['偏置 → 1 倍频', '偏置在 αβ 里是不动的矢量，从旋转的 dq 坐标系看，它以电频率反向转。'],
        ['不对称 → 2 倍频', '反转分量相对 dq 坐标系的转速是 −ω − ω = −2ω。'],
        ['排查顺序', '先做电流零漂和增益校准，再做编码器零位整定，最后才调 PI。']
      ],
      chk: '把转速加倍，波动频率也应加倍；不随转速变的波动另找原因。',
      way: '在 dq 里看波动频率：直流偏差看角度和给定，1 倍频看偏置，2 倍频看不对称。',
      trap: '用加大 PI 增益去压这些波动：测量错了，控制越强越把误差加到电机上。'
    }
  ]);
})();
