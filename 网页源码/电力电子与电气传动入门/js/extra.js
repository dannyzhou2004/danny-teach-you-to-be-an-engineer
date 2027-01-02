/* 补充知识点（第二轮）：每条 = 三句式 + 交互图 + 先猜再看 + 试一试 + 例题，插进已有章节。
   用法：X.block(章节id, {...})；动画用 App.anim，已自动跟随倍速。
   教材对应只写主题，不写章号。 */
var X = (function () {
  const T = Course.T, HS = Course.HS, sec = id => document.getElementById('v-' + id);
  let uid = 0;
  const why3 = (t, w, d, u) => `<div class="why3"><h4>${$t('学它有什么用：')}${T(t)}</h4><p><b>${$t('为什么需要它：')}</b>${HS(w)}</p><p><b>${$t('它能做什么：')}</b>${HS(d)}</p><p><b>${$t('用在哪：')}</b>${T(u[0]).replace(/<br>$/, '')}<br>${T(u[1])}</p></div>`;
  /* 先猜再看：o = {q, opts:[...], a:正确下标, why} */
  const guess = o => Course.guess({ q: o.q, o: o.opts, a: o.a, why: o.why });
  const anchor = id => { const s = sec(id); return s && (s.querySelector('.derive') || s.querySelector('.ex') || s.querySelector('.mis')); };
  /* 在章节里插一个 .w 块。o: title, tag('基础'|'进阶'), why3:[标题,w,d,u], how, ana(软核比喻), html(控件容器), after(尾部 html), init(ids)；
     only:'hard' 只在硬核出现；lite:{ctl,stat,chip} 软核只留点名的滑块、读数、选项 */
  function block(id, o) {
    const s = sec(id), a = anchor(id); if (!s || !a) { console.warn('extra: no anchor', id); return null; }
    const pre = 'x' + (uid++), w = document.createElement('div');
    w.className = 'w' + (o.adv ? ' adv' : '') + (o.only === 'hard' ? ' hard' : ''); if (o.lite) w.dataset.lite = JSON.stringify(o.lite); w.id = o.id || pre;
    w.innerHTML = `<h3>${T(o.title)}<span class="tag ${o.adv ? 'a' : 'b'}">${$t(o.adv ? $t('进阶') : $t('基础'))}</span></h3>${o.how ? `<p class="how">${HS(o.how)}</p>` : ''}${o.ana ? `<p class="ana soft"><b>${$t('比喻：')}</b>${T(o.ana)}</p>` : ''}${o.html ? o.html(pre) : ''}${o.guess ? guess(o.guess) : ''}${Course.tryBox(o.tr)}${why3(...o.why3)}`;
    a.before(w);
    if (o.ex) w.insertAdjacentHTML('afterend', Course.exBox({ t: o.ex[0], stem: o.ex[1], sol: o.ex[2] }));
    if (o.init) o.init(pre, w);
    return w;
  }
  function mis(id, arr, cls) { const m = sec(id) && sec(id).querySelector('.mis'); if (m) arr.forEach(t => { const d = document.createElement('div'); d.innerHTML = T(t); if (cls) d.className = cls; m.appendChild(d); }); }
  function ref(id, html) { const r = sec(id) && sec(id).querySelector('.refs'); if (r) { const p = document.createElement('p'); p.innerHTML = T(html); const h = r.querySelector('.hard'); h ? h.before(p) : r.appendChild(p); } }
  return { sb: T, block, mis, ref, guess, tryBox: Course.tryBox, hs: HS };
})();

/* ===== 铭牌、工作制与温升（第 5 章） ===== */
(function () {
  const PLATE = [
    { k: 'mot', t: '3~ Mot.', big: '3~ Mot.', h: $t('三相异步电机（3~ 表示三相交流）。'), s: $t('三相异步电机，帆船追风的那一种。') },
    { k: 'p', t: '11 kW', big: '11 kW', h: $t('<b>额定功率：轴上输出的机械功率</b>，不是从电网吃进的电功率。电网输入 P<sub>in</sub> = 11 / η = 11 / 0.914 ≈ 12.0 kW。'), s: $t('电机轴上能"干活"的力气有多大；从电网吃进去的比它多一点，差的那部分变成了热。') },
    { k: 'u', t: '400 V Δ / 690 V Y', big: '400 V Δ / 690 V Y', h: $t('绕组每相能承受的电压。电网线电压 400 V 时接成<b>三角形（Δ）</b>；690 V 的电网则接<b>星形（Y）</b>，每相绕组承受的电压都一样。变频器输出 400 V 时，电机要接 Δ。'), s: $t('同一台电机有两种接法，对应两种电网电压：接错了，绕组要么吃不饱，要么被"撑坏"。') },
    { k: 'i', t: '21 A / 12.1 A', big: '21 A / 12.1 A', h: $t('额定线电流，分别对应 Δ 接 400 V 和 Y 接 690 V（21/√3 ≈ 12.1）。<b>选变频器要看这个电流</b>，变频器的额定输出电流不能小于它。'), s: $t('电机满负荷时水管里的水流量。给它配的"水泵"（变频器）流量不能比这个小。') },
    { k: 'cos', t: 'cos φ 0.83', big: 'cos φ 0.83', h: $t('额定负载下的功率因数。电机里有励磁电流（无功），所以小于 1；<b>轻载时更低</b>。视在功率 S = P<sub>in</sub> / cos φ ≈ 12.0 / 0.83 ≈ 14.5 kVA。'), s: $t('吃进去的"水流"里，有一部分只是来回晃，不干活。所以管子得比干活的水流更粗。') },
    { k: 'n', t: '1460 min⁻¹', big: '1460 min⁻¹', h: $t('额定转速（min⁻¹ 就是 r/min）。比同步转速 1500 r/min 慢，转差率 s = (1500 − 1460)/1500 ≈ 2.7 %。额定转矩 M<sub>N</sub> = 9550 × 11 / 1460 ≈ 72 N·m。'), s: $t('满负荷时船速。比风速（旋转磁场）慢一点点，慢的这一点点就是产生推力的原因。') },
    { k: 'f', t: '50 Hz', big: '50 Hz', h: $t('额定频率。变频器可以改变它：低于 50 Hz 时要同时降电压，保持磁通不变（V/f）。'), s: $t('设计时假定的电网"节拍"。') },
    { k: 'ip', t: 'IP55', big: 'IP55', h: $t('防护等级：第一个 5 = 防尘（不能完全防尘，但灰尘进不去到影响运行），第二个 5 = 防各个方向的喷水。户外、有水汽的车间至少要 IP55。'), s: $t('外壳的"防护服"等级：数字越大，灰尘和水越难进去。') },
    { k: 'iso', t: 'Iso.-Kl. F', big: 'Iso.-Kl. F', h: $t('绝缘等级 F：绝缘材料长期耐 155 °C；国际标准按 40 °C 环境温度计算，允许绕组温升 105 K（电阻法）。B 级 130 °C（80 K），H 级 180 °C（125 K）。'), s: $t('线圈外面那层绝缘"外套"能耐多高的温度。超过它，外套老化，电机寿命快速缩短。') },
    { k: 's', t: 'S1', big: 'S1', h: $t('工作制 S1 = 连续运行，可以一直在额定负载下工作。S2 短时、S3 断续……见下面的图。'), s: $t('"能一直这样干"。换成别的工作制，就是"只能干一会儿"或"干一会儿歇一会儿"。') },
    { k: 'ie', t: 'IE3', big: 'IE3', h: $t('能效等级（IE1 标准、IE2 高效、IE3 超高效、IE4 超超高效）。同一功率下 IE 越高，额定点效率越高。这台 11 kW 4 极的 IE3，额定效率约 91.4 %。'), s: $t('"省电等级"：同样干活，吃的电更少、发的热更少。') }
  ];
  const T = { ton: 20, toff: 40, cyc: 10, dTh: 105 };
  /* 一阶热模型：运行时升温（时间常数 ton，稳态 p²），停转时降温（时间常数 toff，自扇冷电机停转后散热更差）。
     损耗按 p² 计（假设铜损为主）；温升以额定稳态温升 105 K（F 级）为 1。精确到一阶，仅用来讲清楚趋势。 */
  function cycle(T0, p, ED) {
    const a = p * p, on = T.cyc * ED, off = T.cyc * (1 - ED);
    const Tp = a + (T0 - a) * Math.exp(-on / T.ton), Te = Tp * Math.exp(-off / T.toff);
    return [Tp, Te];
  }
  function peak(p, ED) { let T0 = 0, pk = 0; for (let c = 0; c < 60; c++) { const r = cycle(T0, p, ED); pk = r[0]; T0 = r[1]; } return pk; }
  function pmax(ED) { let a = 0.3, b = 6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (peak(m, ED) > 1) b = m; else a = m; } return a; }
  window.THERM = { peak, pmax, T };

  X.block('ch5', {
    id: 'x-plate', title: '读一块铭牌：每个数字管什么',
    why3: ['铭牌', ['实习第一天、选变频器、查故障，手里先拿到的就是这一小块金属牌，可铭牌上的数字看着都差不多。', '到新地方要先看"使用说明"；电机的使用说明就刻在铭牌上，可上面是一串缩写。'], ['铭牌上的每个数字都对应前面学过的一个量：功率、电压、电流、功率因数、转速、绝缘、工作制；点一下就知道它是什么、怎么用。', '点一下每一项，就知道它在说什么、选配件时看哪几项。'], ['日常：洗衣机、水泵电机上贴着的那块牌子<br>', '工厂／现场：选变频器（看额定电流）、换电机（看功率、转速、防护等级和绝缘等级）']],
    how: '点铭牌上的任意一项，下面解释它的意思，以及它在前面的章节里对应什么。',
    ana: '铭牌就是电机的"身份证"：能出多大的力、吃多少电、能连续干多久、怕水怕灰到什么程度。',
    html: p => $t`<div class="plate" id="${p}p"><div class="plate-h"><b>三相异步电机</b><span>EXAMPLE · 4 极</span></div><div class="plate-g">${PLATE.map(x => `<button type="button" data-k="${x.k}" aria-pressed="${x.k === 'p'}">${x.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div>`,
    init: p => {
      const el = document.getElementById(p + 'p'), box = document.getElementById(p + 'x');
      const show = k => { const x = PLATE.find(y => y.k === k); box.innerHTML = $t`<p class="hard"><b>${x.t}</b>：${x.h}</p><p class="soft"><b>${x.t}</b>：${x.s}</p>`; el.querySelectorAll('.plate-g button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      el.querySelector('.plate-g').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); });
      show('p');
    },
    guess: { q: '一台电机铭牌写着 11 kW、cos φ 0.83、效率 91.4 %。它从电网吃进的<b>有功功率</b>大约是多少？', opts: ['11 kW', '12.0 kW', '13.3 kW'], a: 1, why: '铭牌功率是轴上输出，电网输入 = 11 / 0.914 ≈ 12.0 kW。13.3 kW 是把 11 除以 cos φ（0.83）得来的，那样把功率因数错当成了效率；视在功率才是 12.0 / 0.83 ≈ 14.5 kVA。' },
    tr: [['点"1460 min⁻¹"，再心算一下：转差率是多少？', '同步转速 1500，转差 40 r/min，转差率 40/1500 ≈ 2.7 %。额定转矩 9550 × 11 / 1460 ≈ 72 N·m（和第 9 章的 72 N·m 对得上）。'], ['点"21 A / 12.1 A"，猜一猜：为什么会有两个电流？', '同一台电机接 Δ（400 V）线电流 21 A；接 Y（690 V）线电流 21/√3 ≈ 12.1 A。功率相同，电压高 √3 倍，电流就小到 1/√3。']],
    ex: ['这台电机能不能配 15 kW 的变频器？', '铭牌：11 kW，400 V Δ，21 A，cos φ 0.83，η = 91.4 %。变频器 A：额定输出 22 A（常见的 11 kW 规格）；变频器 B：额定输出 32 A（15 kW 规格）。选哪台？', ['按电流选，不是按功率：变频器的额定输出电流要 ≥ 电机额定电流 21 A。', '变频器 A（22 A）够用，B（32 A）也行，但贵、大，而且电机保护要按 21 A 设置，不是 32 A。', '电机是 Δ 接，所以变频器输出 400 V 时，电机绕组每相 400 V，正好对应铭牌。若误接 Y，每相只有 231 V，磁通不足，带不动额定负载。']]
  });
  X.block('ch5', {
    id: 'x-duty', only: 'hard', title: '工作制与温升：一直干、干一会儿、干干停停',
    why3: ['工作制与温升', ['铭牌写的额定值是"一直这样干"的前提；可现实里电机常常只是起重机吊几分钟、传送带干干停停。电机到底能不能多干一点？', '东西"干一会儿歇一会儿"，可以比"一直干"使更大的劲，只要在歇的时候能把热散掉。'], ['电机的限制是温度：损耗发热让绕组升温，超过绝缘等级就会老化。热的变化是慢的（时间常数几十分钟），所以短时或断续时可以按"多于额定"的负载用。', '发热是慢慢累积的，歇一会儿就凉下来；所以干得短，就可以使更大的力。'], ['日常：电梯曳引机、洗衣机电机（干干停停）<br>', '工厂／现场：起重机、冲压机（S3 断续）；阀门执行器（S2 短时）']],
    how: '热模型：温升按时间常数 20 分钟爬升，停转时散热更差（常数 40 分钟）；损耗按负载² 计（铜损为主），周期 10 分钟，限值是 F 级的 105 K。拖动"负载"和"通电占比"，看温度会不会超线。',
    ana: '电机像一壶水：通电就加热，停下来才凉；热的升降都慢。只开一会儿，水还没烧开就关了，所以可以开更大的火。',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'p', label: '负载（占额定的倍数）', min: 0.5, max: 2, step: 0.05, v: 1.3, fmt: v => v.toFixed(2) + ' ×' },
        { k: 'ed', label: '通电占比 ED（周期 10 分钟）', min: 0.1, max: 1, step: 0.05, v: 0.4, fmt: v => (v * 100).toFixed(0) + ' %' }], draw);
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(240, Math.min(320, w * 0.45)), o => {
        const ctx = o.ctx, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, C = U.C;
        const F = U.frame(ctx, box, { xr: [0, 120], yr: [0, 160], xticks: [0, 30, 60, 90, 120], yticks: [0, 40, 80, 105, 160], xlabel: 't / min', ylabel: 'Δθ / K' });
        U.hline(ctx, F, 105, C.red, [6, 4]); U.text(ctx, 'F 级限值 105 K', box.x + box.w - 4, F.Y(105) - 8, C.red, 'right', 12, 700);
        const pts = []; let T0 = 0;
        for (let t = 0; t <= 120; t += 0.5) {
          const c = Math.floor(t / T.cyc), tc = t - c * T.cyc;
          if (tc === 0 && t > 0) { /* start of new cycle state is continuous */ }
          pts.push([t, 0]);
        }
        /* 逐步积分 */
        let th = 0; const a = st.p * st.p;
        for (let i = 0; i < pts.length; i++) { const t = pts[i][0], tc = t % T.cyc, on = tc < T.cyc * st.ed - 1e-9 && st.ed > 0; if (i > 0) { th += on ? (a - th) / T.ton * 0.5 : -th / T.toff * 0.5; } pts[i][1] = th * T.dTh; }
        F.clip(); U.path(ctx, F, pts, peak(st.p, st.ed) > 1 ? C.red : C.blue, 2.6); F.unclip();
      });
      function draw() {
        const pk = peak(st.p, st.ed), pm = pmax(st.ed);
        U.stats(document.getElementById(p + 's'), [
          { l: '稳定后的峰值温升', v: (pk * T.dTh).toFixed(0) + ' K', cls: pk > 1 ? 'bad' : '' },
          { l: '占限值（105 K）', v: (pk * 100).toFixed(0) + ' %', cls: pk > 1 ? 'bad' : '' },
          { l: '这个通电占比下，允许的最大负载', v: pm.toFixed(2) + ' ×' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '按上面的简化热模型，同一台电机"通电 40 %、停 60 %"（S3 40 %），大约能承受多大的负载倍数，而不超温？', opts: ['1.0 倍（额定）', '约 1.3 倍', '约 2 倍'], a: 1, why: '模型算得约 1.28 倍。断续运行时，停下来的那段时间把热散掉了，所以可以多用一点力；但热在升降，所以不能无限大：2 倍时单是通电那一段就会远远烧过限值。' },
    tr: [['把"通电占比"拖到 100 %，"负载"拖到 1.0', '温升爬到 105 K 就停在那里，正好压线：这就是 S1 额定的意思。'], ['把"通电占比"拖到 25 %，把"负载"一点点拖大', '允许的最大负载约 1.51 倍：通电占比越小，可以多用得越多；但这只是模型，实际要按电机厂给的 S3 额定值。'], ['"通电占比"拖到 60 %、"负载"拖到 1.3 倍', '稳定后峰值温升约 1.33 倍限值（约 140 K），超线；而"通电占比"回到 40 % 时只有约 1.04 倍，基本压线：同一个负载，通电时间一长就不行。']],
    ex: ['S2 短时工作制能多干多少？', '同一台电机（热时间常数 20 分钟），只要求连续通电 30 分钟，然后完全停下来冷却到室温。最大允许的负载是额定的几倍？', ['30 分钟后温升 = p² × (1 − e^(−30/20)) = p² × 0.777。', '令它 = 1（不超限值）：p = 1 / √0.777 = 1.135。', '所以按 S2 30 min 使用，可以用到额定的约 1.13 倍，再多就超温。若要求只用 10 分钟：p = 1/√(1 − e^(−0.5)) = 1.6 倍。']]
  });
  X.mis('ch5', [
    '<b>误解：铭牌上的功率就是电机从电网吃的功率。</b>11 kW 是轴上输出的机械功率；电网输入约 12.0 kW，视在功率约 14.5 kVA。',
    '<b>误解：只要不超过额定功率，电机想怎么用都行。</b>额定值对应的工作制是 S1（连续）；断续、短时工作可以用得更多，但频繁起停的场合，起动电流发热也要算进去，要按电机厂给的 S3、S4 额定值来选。'
  ], 'hard');
  X.ref('ch5', '<b>新增：铭牌与工作制：</b>国内：李发海、汤蕴璆（电机的发热和冷却、额定值与工作方式）；德国：Fischer《Elektrische Maschinen》的发热与 Betriebsarten（S1–S9）、IEC 60034 额定值标准；英美：Chapman《Electric Machinery Fundamentals》电机额定值与发热一节。');
})();

/* ===== 读一页数据手册（第 1 章） ===== */
(function () {
  const Rds = T => 0.19 * (1 + (T - 25) / 125);                  /* 示例管：25 °C 0.19 Ω，150 °C 0.38 Ω */
  const Rth = 0.8;
  const idmax = Tc => Tc >= 150 ? 0 : Math.sqrt((150 - Tc) / (Rth * Rds(150)));
  function tj(Tc, I) { let T = Tc; for (let k = 0; k < 200; k++) T = Tc + Rth * I * I * Rds(T); return T; }
  window.DSHEET = { idmax, tj, Rds };
  const ROWS = [
    { k: 'v', t: 'V_DSS 600 V', h: $t('漏源击穿电压：关断时能承受的最高电压。母线 325–400 V 时要留余量，常取不超过额定值的 70 %，因为关断瞬间还有开关尖峰。'), s: $t('这根管子能扛多大的压力。') },
    { k: 'i', t: $t('I_D 20 A（T_C = 25 °C）'), h: $t('<b>最容易被误读</b>。这是外壳恒定在 25 °C 时的连续电流，装上散热器后壳温早就超过了。壳温到 100 °C 时只剩约 12.8 A（看右边的曲线）。'), s: $t('"20 A"只在凉快的理想天气里成立。真干活时壳体会发热，能过的电流小得多。') },
    { k: 'r', t: $t('R_DS(on) 0.19 Ω（25 °C，典型值）'), h: $t('导通电阻，决定导通损耗 P = R·I_rms²（第 1 章）。温度越高越大，150 °C 时约 2 倍（0.38 Ω）。设计看<b>最大值和高温值</b>，不看典型值。'), s: $t('阀门全开时的摩擦阻力。越热越大。') },
    { k: 'q', t: 'Q_g 40 nC', h: $t('栅极电荷：把栅极充满所需电荷。想在 40 ns 内开通，需要驱动电流 I_g = Q_g / t ≈ 1 A；驱动损耗 P = Q_g·U_GS·f_s = 40 nC × 10 V × 100 kHz = 0.04 W。'), s: $t('把阀门的按钮压到底要费多少力。越费力，开关越慢。') },
    { k: 't', t: $t('V_GS(th) 3 V（2–4 V）'), h: $t('栅极阈值电压：栅极电压超过它，管子才开始导通。范围宽，高温下还会下降，高温时更容易被干扰误开通。'), s: $t('阀门刚刚松动的压力。离它太近，一点干扰就会误开。') },
    { k: 'h', t: 'R_thJC 0.8 K/W', h: $t('结到外壳的热阻。T_j = T_C + P·R_thJC（再串上散热器的热阻）。热阻越小，同样发热量下芯片越凉。'), s: $t('热从芯片传到外壳有多难。越小越好。') },
    { k: 'j', t: 'T_j,max 150 °C', h: $t('最高结温（芯片温度）。设计时要留 20–30 K 余量，不要算到正好 150 °C。'), s: $t('芯片能烫到的上限。') },
    { k: 'd', t: $t('V_SD 1.2 V，t_rr 300 ns'), h: $t('体二极管（MOSFET 内部自带的续流二极管）的正向压降和反向恢复时间。t_rr 越长，桥臂开关时的损耗和尖峰越大。'), s: $t('内置的单向阀。关得越慢，越容易漏一下。') },
    { k: 'a', t: $t('安全工作区 SOA'), h: $t('图上画出电压–电流平面里管子能同时承受的区域，脉冲越短区域越大。开关过程的轨迹必须完全落在 SOA 之内，不能只看额定值。'), s: $t('不会坏的操作范围。又高压又大电流，不能撑太久。') }
  ];
  X.block('ch1', {
    id: 'x-ds', only: 'hard', title: '读一页数据手册：哪些数字能信，哪些要打折',
    why3: ['数据手册', ['选管子、查故障，最后都要翻器件的数据手册（datasheet）。可首页那个大数字（如 20 A）不是你实际能用的电流。', '买东西看包装上的最大值，可它是在最理想的条件下测的。真用起来要打折。'], ['手册里每个数字都对应前面学过的一个量：耐压、导通电阻（导通损耗）、栅极电荷（驱动与开关速度）、热阻（结温）、SOA（安全范围）。点一下，知道每个数字在干什么、要不要打折。', '点一下每个数字，就知道它在说什么。也知道什么时候要按热天打折。'], ['日常：想自己换一个损坏的电源或充电器里的管子，要会看手册<br>', '工厂／现场：驱动器维修选型替换、变频器散热设计、查"为什么这只管子总是炸"']],
    how: '点左边手册的每一行，看它是什么、在哪章用到。右边拖"壳温"和"实际电流"：手册首页 20 A，到了壳温 100 °C 只能连续通过 12.8 A，而 10 A 工作在 90 °C 的壳温下，芯片已经到 116 °C。',
    ana: '手册首页的数字，像汽车的最高时速 250 km/h。只在最理想的路面、最凉快的天气里才成立。',
    html: p => $t`<div class="g2b"><div class="plate"><div class="plate-h"><b>示例：600 V MOSFET（TO-220）</b><span>虚构器件，仅作教学</span></div><div class="plate-g" id="${p}g">${ROWS.map(r => `<button type="button" data-k="${r.k}" aria-pressed="${r.k === 'i'}">${r.t}</button>`).join('')}</div><div class="plate-x" id="${p}x"></div></div><div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="cap">允许的连续电流 I<sub>D</sub> 随壳温下降</div><div class="plot" id="${p}p"></div></div></div>`,
    init: p => {
      const g = document.getElementById(p + 'g'), box = document.getElementById(p + 'x');
      const show = k => { const x = ROWS.find(r => r.k === k); box.innerHTML = $t`<p class="hard"><b>${X.sb(x.t)}</b>：${X.sb(x.h)}</p><p class="soft"><b>${X.sb(x.t)}</b>：${x.s}</p>`; g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.k); }); show('i');
      g.querySelectorAll('button').forEach(b => { b.innerHTML = X.sb(b.innerHTML); });
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'tc', label: '壳温 T_C', min: 25, max: 125, step: 1, v: 90, fmt: v => v + ' °C' },
        { k: 'i', label: '实际电流（有效值）', min: 1, max: 20, step: 0.5, v: 10, fmt: v => v.toFixed(1) + ' A' }], draw);
      const cv = U.canvas(document.getElementById(p + 'p'), w => Math.max(220, Math.min(280, w * 0.7)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [25, 150], yr: [0, 22], xticks: [25, 50, 75, 100, 125, 150], yticks: [0, 5, 10, 15, 20], xlabel: 'T_C / °C', ylabel: 'I_D / A' });
        const pts = []; for (let t = 25; t <= 150; t += 1) pts.push([t, idmax(t)]);
        F.clip(); U.path(ctx, F, pts, C.blue, 2.6); F.unclip();
        U.dot(ctx, F, st.tc, st.i, tj(st.tc, st.i) > 150 ? C.red : C.gold, 6);
        U.text(ctx, '首页大字 20 A', F.X(46), F.Y(20) - 10, C.mut, 'left', 12, 700);
      });
      function draw() {
        const T = tj(st.tc, st.i), P = st.i * st.i * Rds(T);
        U.stats(document.getElementById(p + 's'), [{ l: '此壳温下允许的连续电流', v: idmax(st.tc).toFixed(1) + ' A' }, { l: '结温 T_j', v: T.toFixed(0) + ' °C', cls: T > 150 ? 'bad' : '' }, { l: $t('导通损耗', 'extra'), v: P.toFixed(0) + ' W' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '数据手册首页写着 I_D = 20 A（T_C = 25 °C）。装上散热器后壳温稳定在 100 °C，它还能连续通过多少电流？', opts: ['仍然 20 A', '约 12.8 A', '约 5 A'], a: 1, why: '按 R_thJC = 0.8 K/W、150 °C 时 R_DS(on) = 0.38 Ω 算：I = √[(150 − 100)/(0.8 × 0.38)] ≈ 12.8 A。壳温越高，允许的电流按平方根下降，到 150 °C 就是零。' },
    tr: [['把"壳温"拖到 25 °C，"电流"拖到 20 A', '结温约 143 °C，刚好在 150 °C 以内：20 A 只有壳温 25 °C 时才成立。'], ['"壳温"拖到 100 °C，"电流"仍是 20 A', '结温会算到约 289 °C（红点，远超 150 °C，实际上管子早就坏了）；把电流拉回 12.8 A，结温才回到约 150 °C。']],
    ex: ['这只管子在你的散热器上会不会超温？', '壳温实测 90 °C，工作电流有效值 10 A，R_thJC = 0.8 K/W，R_DS(on) 随温度从 0.19 Ω（25 °C）线性升到 0.38 Ω（150 °C）。求结温。', ['先估 R_DS(on)：设 T_j = 100 °C，R = 0.19 × (1 + 75/125) = 0.304 Ω，P = 10² × 0.304 = 30.4 W。', 'T_j = 90 + 0.8 × 30.4 = 114 °C；用新的 T_j 再算 R = 0.19 × (1 + 89/125) = 0.325 Ω，P = 32.5 W，T_j = 90 + 26 = 116 °C；再迭代一次基本不变。', '所以 T_j ≈ 116 °C，离 150 °C 有 34 K 余量；这个余量是合理的（常要求 ≥ 20–30 K）。']]
  });
  X.mis('ch1', ['<b>误解：数据手册首页的最大电流就是我能用的电流。</b>那个数字对应壳温 25 °C；真实工况要按壳温、开关损耗和热阻重新算结温（见上面这块）。'], 'hard');
  X.ref('ch1', '<b>新增：读数据手册：</b>国内：王兆安《电力电子技术》电力电子器件的主要参数；德国：Probst《Leistungselektronik für Bachelors》器件数据与降额；英美：Mohan《Power Electronics》器件特性与选型。');
})();

/* ===== 整流桥 + 电容：电流为什么是窄脉冲，以及 PFC（第 2 章） ===== */
(function () {
  const rad = Math.PI / 180;
  /* 单相二极管桥 + 母线电容 + 电阻负载；电网侧有 0.4 mH + 0.5 Ω 的线路阻抗。数值积分到稳态，取最后一个周期。 */
  function rect(P, Cu, pfc) {
    const U = 230, w = 2 * Math.PI * 50, Ls = 0.4e-3, Rs = 0.5, C = Cu * 1e-6, dt = 4e-6, N = Math.round(0.02 / dt);
    const T = [], us = [], is = [], vs = [];
    if (pfc) {
      const I = P / (U * 0.995);
      for (let n = 0; n < N; n += 5) { const x = w * n * dt; T.push(n * dt * 1000); us.push(Math.SQRT2 * U * Math.sin(x)); is.push(Math.SQRT2 * I * (Math.sin(x) + 0.08 * Math.sin(3 * x) + 0.06 * Math.sin(5 * x)) / Math.sqrt(1.01)); vs.push(400); }
    } else {
      let vc = 300, i = 0;
      for (let cyc = 0; cyc < 25; cyc++) for (let n = 0; n < N; n++) {
        const u = Math.SQRT2 * U * Math.sin(w * n * dt), ur = Math.abs(u);
        let ni = i + (ur - vc - Rs * i) / Ls * dt; if (ni < 0) ni = 0;
        vc += (ni - P / Math.max(vc, 60)) / C * dt; i = ni;   /* 恒功率负载（像开关电源后级）*/
        if (cyc === 24 && n % 5 === 0) { T.push(n * dt * 1000); us.push(u); is.push(u >= 0 ? i : -i); vs.push(vc); }
      }
    }
    const n = is.length; let s2 = 0, pw = 0, a = 0, b = 0;
    for (let k = 0; k < n; k++) { s2 += is[k] * is[k]; pw += us[k] * is[k]; const x = 2 * Math.PI * k / n; a += is[k] * Math.sin(x); b += is[k] * Math.cos(x); }
    const Irms = Math.sqrt(s2 / n), I1 = Math.sqrt(a * a + b * b) * 2 / n / Math.SQRT2, thd = Math.sqrt(Math.max(0, Irms * Irms - I1 * I1)) / I1, Pin = pw / n;
    return { T, us, is, vs, Irms, I1, thd, pf: Pin / (U * Irms), Pin, rip: Math.max(...vs) - Math.min(...vs), Ipk: Math.max(...is) };
  }
  window.RECT = rect;
  X.block('ch2', {
    id: 'x-rc', only: 'hard', title: '整流桥 + 电容：电流变成窄脉冲，PFC 把它拉回正弦',
    why3: ['整流桥加电容和 PFC', ['前面的整流都接电阻或大电感，输出是脉动的。可手机充电头、变频器母线都要"平稳的直流"，办法是整流后并一个大电容。', '想要稳定的水压，就在水管后面接一个大水箱。可水箱总是满的，只有水管压力比它高的那一小会儿，水才进得去。'], ['电容让直流电压变平，代价是二极管只在电网电压超过电容电压的那一小段（每半周几毫秒）导通，电流成了窄脉冲，THD 一百二三十个百分点以上。PFC 在整流桥和电容之间加一个升压斩波器（第 3 章），让输入电流跟着电压形状走。', '水箱让水压稳，代价是进水只在顶峰那一刻猛灌。PFC 像在水箱前面加了一个聪明阀门，让水平稳地进来。'], ['日常：手机和电脑电源、LED 灯驱动里的 PFC 电路<br>', '工厂／现场：变频器的整流桥 + 母线电容（常配进线电抗器）、服务器电源']],
    how: '电源 230 V / 50 Hz，线路阻抗约 0.4 mH + 0.5 Ω，整流桥后接母线电容和电阻负载。改变功率和电容大小，看输入电流的形状、THD 和功率因数。切到"有 PFC"，电流回到接近正弦。',
    ana: '大水箱让水压稳，可水只在水管压力高过水箱的那一小会儿冲进去。水箱越大，水越稳，冲进去的那一下就越猛。',
    html: p => $t`<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">电网电压、母线电压（V）</div><div class="plot" id="${p}a"></div></div><div><div class="cap">输入电流（A）</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let pfc = false, R;
      U.chips(document.getElementById(p + 'm'), [{ k: 'n', label: '无 PFC（整流桥 + 电容）' }, { k: 'y', label: '有 PFC（升压斩波，典型值）' }], k => { pfc = k === 'y'; draw(); }, 'n');
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'P', label: '负载功率', min: 200, max: 2300, step: 50, v: 1000, fmt: v => v + ' W' },
        { k: 'C', label: '母线电容', min: 220, max: 2200, step: 1, log: true, v: 470, fmt: v => v.toFixed(0) + ' µF' }], draw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 };
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-400, 450], xticks: [0, 5, 10, 15, 20], yticks: [-300, 0, 300], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.us[k]]), C.mut, 2, [5, 4]); U.path(ctx, F, R.T.map((t, k) => [t, R.vs[k]]), C.blue, 2.6); F.unclip();
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(220, Math.min(280, w * 0.6)), o => {
        const ctx = o.ctx, box = { x: 46, y: 12, w: o.w - 58, h: o.h - 38 }, ym = Math.max(20, Math.ceil(R.Ipk / 10) * 10);
        const F = U.frame(ctx, box, { xr: [0, 20], yr: [-ym, ym], xticks: [0, 5, 10, 15, 20], yticks: [-ym, 0, ym], xlabel: 't / ms', axes0: true });
        F.clip(); U.path(ctx, F, R.T.map((t, k) => [t, R.is[k]]), C.red, 2.6); F.unclip();
      });
      function draw() {
        R = rect(st.P, st.C, pfc);
        U.stats(document.getElementById(p + 's'), [{ l: '输入电流有效值', v: R.Irms.toFixed(1) + ' A' }, { l: '电流 THD', v: (R.thd * 100).toFixed(0) + ' %', cls: R.thd > 0.5 ? 'bad' : '' }, { l: '功率因数', v: R.pf.toFixed(2), cls: R.pf < 0.8 ? 'bad' : '' }, { l: '母线电压纹波', v: R.rip.toFixed(0) + ' V' }]);
        A.redraw(); B.redraw();
      }
      draw();
    },
    guess: { q: '整流桥后接一个大电容，输入电流是什么形状？', opts: ['和电压一样的正弦', '每半周只在电压峰值附近出现的窄脉冲', '方波'], a: 1, why: '二极管只有在电网电压高过电容电压时才导通，所以电流只在峰值附近那一小段时间流过，形成窄而高的脉冲，而不是正弦。' },
    tr: [['选"无 PFC"，功率 1000 W，电容从 220 µF 拖到 2200 µF', '母线电压纹波从约 117 V 降到约 11 V（更平了），但输入电流峰值仍有约 23 A（理想 PFC 只要约 6 A），THD 仍在 130 % 以上、功率因数只有 0.54–0.59：加大电容让母线变平，没有让电流变好。'], ['切到"有 PFC"，其余不动', '电流回到接近正弦，THD 约 10 %，功率因数约 0.99，电流有效值和理想值（P/U）几乎相等。']],
    ex: ['同样的 1 kW，电网要多出多少电流？', '230 V 单相，负载 1 kW。分别求理想负载（λ = 1）和上面的整流桥 + 470 µF（无 PFC）所需的电流有效值。', ['理想：I = P/U = 1000/230 = 4.35 A。', '整流桥 + 470 µF（仿真，线路 0.4 mH + 0.5 Ω）：电流有效值 8.2 A，功率因数 0.55，THD ≈ 149 %，峰值约 27 A。', '用 I = P/(U·λ) 验算：1033 W（含线路损耗）/(230 × 0.549) ≈ 8.2 A，比理想多约 88 %；加 PFC 后只有 4.37 A，功率因数 0.995。']]
  });
  X.mis('ch2', ['<b>误解：母线电容加大，输入电流就会变好。</b>电容大只让母线电压更平；输入电流仍是窄脉冲（1 kW 时 THD 仍在 130 % 以上，功率因数不到 0.6）。要降低谐波，要用进线电抗器或 PFC。'], 'hard');
  X.ref('ch2', '<b>新增：整流桥加电容与 PFC：</b>国内：王兆安《电力电子技术》不可控整流电路带电容负载、功率因数校正；德国：Probst《Leistungselektronik für Bachelors》B2U 带电容、Netzrückwirkungen；英美：Mohan《Power Electronics》diode-rectifier circuits 与 power-factor-correction。');
})();

/* ===== 故障现象速查（速查卡页） ===== */
App.def('cheat', () => {
  const L = (id, t) => `<a href="#${id}">${t}</a>`;
  const ROWS = [
    [$t('加速时过流（OC）'), $t('加速时间设得太短；起动转矩提升太大；电机或电缆短路；负载卡死'), $t`${L('ch5', $t('第 5 章 起动时间'))}、${L('ch9', $t('第 9 章 起动电流'))}`],
    [$t('匀速运行中过流'), $t('负载突然加大；机械卡阻；电流环增益太大引起振荡'), $t`${L('ch7', $t('第 7 章 电流环'))}、${L('ch5', $t('第 5 章 工作点'))}`],
    [$t('减速时过压（OV）'), $t('减速太快，电机变成发电机，能量送回母线，母线电压升高；没有制动电阻或回馈单元'), $t`${L('ch6', $t('第 6 章 制动'))}、${L('lab', $t('实验台'))}`],
    [$t('欠压（UV）'), $t('电网电压低或瞬间跌落；输入缺相；预充没完成；母线电解电容老化'), L('ch2', $t('第 2 章 整流桥 + 电容'))],
    [$t('过热（OH）'), $t('散热器积灰、风扇停转、柜内温度高、开关频率设得太高'), L('ch1', $t('第 1 章 开关损耗与数据手册'))],
    [$t('电机过载（I²t）'), $t('长时间超过额定电流；低速时自冷风扇风量不够；电机选小了'), L('ch5', $t('第 5 章 铭牌与工作制'))],
    [$t('对地短路（GF）'), $t('电机或电缆绝缘损坏、受潮；电缆太长引起漏电流'), L('ch5', $t('第 5 章 绝缘等级'))],
    [$t('输出缺相、电机嗡嗡响不转'), $t('输出接线松动；一相的功率管损坏；电机绕组断路'), L('ch8', $t('第 8 章 旋转磁场'))],
    [$t('电机转向反了'), $t('相序接反；对调任意两相，或改变频率的符号'), L('ch8', $t('第 8 章 对调两相'))],
    [$t('低速抖动、转矩不均'), $t('死区影响；编码器分辨率不足；转矩提升不合适；六步驱动的转矩脉动'), $t`${L('ch4', $t('第 4 章 死区'))}、${L('ch10', $t('第 10 章 六步换相'))}`],
    [$t('转速上不到额定'), $t('母线电压不足；限流动作；已进入弱磁区，转矩不够'), $t`${L('ch6', $t('第 6 章 弱磁'))}、${L('ch10', $t('第 10 章 基速'))}`],
    [$t('变压器发热、电容柜异常'), $t('谐波电流大；补偿电容与电网电感谐振，把谐波放大'), L('ch2', $t('第 2 章 谐波与功率因数'))]
  ];
  const body = document.getElementById('cheatBody'); if (!body) return;
  const d = document.createElement('div'); d.className = 'w'; d.id = 'x-fault'; d.style.marginTop = '28px';
  d.innerHTML = $t`<h3>实习速查：故障现象 → 可能原因 → 去看哪一章<span class="tag b">基础</span></h3><div class="scroll"><table class="stack dev"><thead><tr><th>现象</th><th>常见原因</th><th>去看</th></tr></thead><tbody>${ROWS.map(r => $t`<tr><td data-l="现象"><b>${r[0]}</b></td><td data-l="常见原因">${r[1]}</td><td data-l="去看">${r[2]}</td></tr>`).join('')}</tbody></table></div><p class="cap">这是各品牌变频器共有的常见现象，具体代码和复位方法以设备手册为准。</p>${why3Fault()}`;
  body.after(d);
  function why3Fault() { return X.hs && $t(`<div class="why3"><h4>学它有什么用：故障速查</h4><p><b>为什么需要它：</b>每章都讲了一部分原理，可真正碰到变频器报警时，你只看到一个代码，不知道该回哪里找。</p><p><b>它能做什么：</b>从"现象"出发，列出最常见的原因，并链到本教程里讲这件事的那一章。</p><p><b>用在哪：</b>日常：空调、洗衣机的故障代码<br>工厂／现场：变频器和伺服驱动器的面板报警（OC、OV、UV、OH）</p></div>`); }
});

/* ===== 谐波与功率因数（第 2 章） ===== */
(function () {
  X.block('ch2', {
    id: 'x-pf', only: 'hard', title: '总功率因数 = 位移因数 × 畸变因数',
    why3: ['畸变因数', ['前面只讲了电流晚了多少（位移因数）。可有的设备，电流的形状早就歪了，一样在浪费电网。', '同样用 2.3 kW 的电，形状歪得越厉害，线路里要跑的电流越大。多出来的那部分，并不干活。'], ['把总功率因数拆成两个因子：位移因数 cos φ（波形整体晚了多少），畸变因数 1/√(1+THD²)（波形歪了多少）。两个都要接近 1，缺一不可。', '总功率因数要看两样：晚了多少，歪了多少。晚了靠电容补偿，歪了只能换电路（PFC）或加滤波器。'], ['日常：手机充电头、电脑电源里的 PFC 电路<br>', '工厂／现场：变频器前的进线电抗器、变压器和电缆按含谐波的电流选、电费单上的功率因数考核']],
    how: '电流 = 基波（一个正弦）+ 5 次和 7 次谐波，THD 是谐波有效值与基波有效值之比。固定用 230 V、2.3 kW 的单相设备，看总功率因数和所需电流怎么变。',
    ana: '想把 10 桶水送到对面。搬运工要是挤成一团冲过来，路就得修得很宽。歪得越厉害，路越宽，可多出来的路，并没有多送一桶水。',
    html: p => `<div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="plot" id="${p}g"></div>`,
    init: p => {
      const st = U.controls(document.getElementById(p + 'c'), p, [
        { k: 'thd', label: '电流谐波畸变率 THD', min: 0, max: 1.5, step: 0.05, v: 1.3, fmt: v => (v * 100).toFixed(0) + ' %' },
        { k: 'phi', label: '位移角 φ（电流晚了多少）', min: 0, max: 60, step: 1, v: 0, fmt: v => v + '°' }], draw);
      const calc = () => { const dpf = Math.cos(st.phi * Math.PI / 180), df = 1 / Math.sqrt(1 + st.thd * st.thd), pf = dpf * df; return { dpf, df, pf, I: 2300 / (230 * pf) }; };
      window.PFCALC = (thd, phi) => { const o = { thd, phi }, dpf = Math.cos(phi * Math.PI / 180), df = 1 / Math.sqrt(1 + thd * thd); return { dpf, df, pf: dpf * df, I: 2300 / (230 * dpf * df) }; };
      const cv = U.canvas(document.getElementById(p + 'g'), w => Math.max(220, Math.min(300, w * 0.4)), o => {
        const ctx = o.ctx, C = U.C, box = { x: 50, y: 14, w: o.w - 62, h: o.h - 40 }, r = calc();
        const F = U.frame(ctx, box, { xr: [0, 40], yr: [-3, 3], xticks: [0, 10, 20, 30, 40], yticks: [-2, 0, 2], xlabel: 't / ms', ylabel: 'i / u', axes0: true });
        const w0 = 2 * Math.PI * 50 / 1000, ph = st.phi * Math.PI / 180, A = Math.SQRT2 * r.I / 1;   /* 以所需电流的有效值作幅度基准 */
        const i1 = A / Math.sqrt(1 + st.thd * st.thd);  /* 基波有效值使 P 不变：I1 = I·DF */
        const pts = [], pu = [];
        for (let t = 0; t <= 40; t += 0.2) { const x = w0 * t; pu.push([t, 2.2 * Math.sin(x)]); const i = Math.SQRT2 * (r.I * r.df) * (Math.sin(x - ph) + st.thd * (0.8 * Math.sin(5 * x - 5 * ph) + 0.6 * Math.sin(7 * x - 7 * ph))); pts.push([t, i / 8]); }
        F.clip(); U.path(ctx, F, pu, C.mut, 2, [5, 4]); U.path(ctx, F, pts, C.red, 2.6); F.unclip();
        U.text(ctx, '电压', box.x + 8, F.Y(2.3), C.mut, 'left', 12, 700); ctx.font = '700 12px ' + U.FONT; U.text(ctx, '电流 / 8（A）', Math.max(box.x + 60, box.x + 20 + ctx.measureText($t('电压')).width), F.Y(2.3), C.red, 'left', 12, 700);
      });
      function draw() {
        const r = calc();
        U.stats(document.getElementById(p + 's'), [
          { l: '位移因数 cos φ', v: r.dpf.toFixed(2) }, { l: '畸变因数 1/√(1+THD²)', v: r.df.toFixed(2), cls: r.df < 0.8 ? 'bad' : '' },
          { l: '总功率因数', v: r.pf.toFixed(2), cls: r.pf < 0.8 ? 'bad' : '' }, { l: '同样 2.3 kW 需要的电流', v: r.I.toFixed(1) + ' A', cls: r.I > 12 ? 'bad' : '' }]);
        cv.redraw();
      }
      draw();
    },
    guess: { q: '一台设备电流与电压<b>同相</b>（cos φ = 1），但电流中谐波很大，THD = 100 %。它的总功率因数约是多少？', opts: ['1.0', '约 0.71', '约 0.5'], a: 1, why: '总功率因数 = cos φ × 1/√(1+THD²) = 1 × 1/√2 ≈ 0.71。即使完全同相，波形歪了，也同样浪费电网的容量。' },
    tr: [['把 φ 拖到 0，THD 从 0 拖到 130 %', '总功率因数从 1.00 降到约 0.61，同样 2.3 kW 所需电流从 10 A 升到约 16.4 A：和"没有 PFC 的开关电源"差不多。'], ['把 THD 拖回 0，φ 拖到 45°', '总功率因数 0.71，和上一题一样低，但原因完全不同：这次是"晚了"，可以并联电容补偿；上一题是"歪了"，电容没用。']],
    ex: ['谐波多出多少电流？', '单相 230 V，要吃进 P = 2.3 kW。①理想负载：cos φ = 1，THD = 0；②无 PFC 的整流电源：cos φ ≈ 1，THD = 130 %；③加了 PFC：THD = 10 %。分别求所需电流。', ['①λ = 1：I = P/(U·λ) = 2300/230 = 10.0 A。', '②λ = 1/√(1 + 1.3²) = 0.61：I = 2300/(230 × 0.61) = 16.4 A，比理想值多 64 %。', '③λ = 1/√(1 + 0.1²) = 0.995：I ≈ 10.0 A，几乎和理想一样。']]
  });
  X.mis('ch2', ['<b>误解：并联电容就能把功率因数补成 1。</b>电容只补"位移"（cos φ）；谐波造成的"歪"它补不了，谐波多时电容还可能和电网电感谐振，把谐波放大、过载烧坏。'], 'hard');
  X.ref('ch2', '<b>新增：谐波与功率因数：</b>国内：王兆安《电力电子技术》谐波和无功功率分析一节；德国：Probst《Leistungselektronik für Bachelors》电网反应；英美：Mohan《Power Electronics》电力电子对电网的影响与谐波标准。');
})();

/* ===== BLDC 与六步换相（第 10 章） ===== */
(function () {
  const rad = Math.PI / 180, md = t => ((t % 360) + 360) % 360;
  const trap = t => { t = md(t); return t < 60 ? -1 + 2 * t / 60 : t < 180 ? 1 : t < 240 ? 1 - 2 * (t - 180) / 60 : -1; };
  const blk = t => { t = md(t); return t >= 30 && t < 150 ? 1 : t >= 210 && t < 330 ? -1 : 0; };
  const MODES = { bldc: [$t('梯形反电势 + 方波电流（BLDC）'), t => trap(t + 30), blk], six: [$t('正弦反电势 + 方波电流（六步驱动 PMSM）'), t => Math.sin(t * rad), blk], foc: [$t('正弦反电势 + 正弦电流（FOC）'), t => Math.sin(t * rad), t => Math.sin(t * rad)] };
  const SECT = ['A+ B−', 'A+ C−', 'B+ C−', 'B+ A−', 'C+ A−', 'C+ B−'];
  const sector = th => Math.floor(md(th - 30) / 60);
  const hall = th => { const t = md(th - 30);   /* 霍尔边沿和换相点（30° + 60°k）对齐 */ return [t < 180 ? 1 : 0, (t >= 120 && t < 300) ? 1 : 0, (t >= 240 || t < 60) ? 1 : 0]; };
  function torque(mode, th) { const e = MODES[mode][1], i = MODES[mode][2]; return e(th) * i(th) + e(th - 120) * i(th - 120) + e(th - 240) * i(th - 240); }
  function ripple(mode) { let mn = 1e9, mx = -1e9, s = 0, n = 0; for (let t = 0; t < 360; t += 0.5) { const v = torque(mode, t); mn = Math.min(mn, v); mx = Math.max(mx, v); s += v; n++; } return { mn, mx, avg: s / n, pp: (mx - mn) / (s / n) }; }
  window.BLDC = { ripple, sector, hall, torque };

  X.block('ch10', {
    id: 'x-bldc', title: '无刷直流电机：六步换相，每次只有两相通电',
    why3: ['六步换相', ['前面把电机当一台"旋转的永磁体"，用电流把它拽着转。可最便宜的办法是什么？不必知道转子的精确角度，只要知道它大概转到了哪个 60° 区间。', '推秋千不用每一刻都推，只在对的位置推一下。给电机的"推"，也可以只在每一小段换一次。'], ['用 3 个霍尔传感器报告转子在 6 个 60° 区间中的哪一个，控制器据此每 60° 换一次通电的两相（每次一相接正、一相接负、第三相悬空）；电流是方块，不是正弦，所以电路最简单。', '三个哨兵报告"秋千现在在哪一段"。每一段换一个人去推，每次只推一下。简单，又省钱。'], ['日常：电脑散热风扇、电动工具、无人机电机<br>', '工厂／现场：输送线上的滚筒电机、小型冷却泵和风机']],
    how: ['左边是转子（红北极）和 6 个通电状态，右边从上到下是三个霍尔信号、三相电流和转矩。切换三种"反电势 + 电流"的组合，看转矩平不平。拖滑块或让它自己转，倍速按钮对它同样有效。', '点两个按钮换推法，看最下面那条"转矩"线平不平。'],
    lite: { ctl: ['th'], stat: ['转矩脉动', '此刻通电', '通电相'], chip: ['six', 'foc'] },
    ana: '三个哨兵（霍尔）每隔 60° 换一次"谁推秋千"，每次只有两个人出力。这样推得简单，但换人的瞬间会有点不匀。让每个人都按"正弦"的力度推，就匀了，只是要更精细的哨兵。',
    html: p => $t`<div class="chips" id="${p}m"></div><div class="ctls" id="${p}c"></div><div class="stats" id="${p}s"></div><div class="g2b"><div><div class="cap">转子位置与通电状态</div><div class="plot" id="${p}a"></div></div><div><div class="cap">霍尔信号、相电流、转矩（竖线 = 当前位置）</div><div class="plot" id="${p}b"></div></div></div>`,
    init: p => {
      let mode = 'bldc', play = !App.reduced;
      const two = (h, s) => s ? `<span class="hard">${h}</span><span class="soft">${s}</span>` : h, SOFT = { six: $t('一段一段地推（六步）'), foc: $t('平滑地推（正弦）') };
      U.chips(document.getElementById(p + 'm'), Object.keys(MODES).map(k => ({ k, label: two(MODES[k][0], SOFT[k]) })), k => { mode = k; redraw(); }, 'bldc');
      const st = U.controls(document.getElementById(p + 'c'), p, [{ k: 'th', label: '转子电角度', min: 0, max: 359, step: 0, v: 75, fmt: v => Math.round(v) + '°' }], redraw);
      const C = U.C;
      const A = U.canvas(document.getElementById(p + 'a'), w => Math.min(300, Math.max(240, w * 0.9)), o => {
        const ctx = o.ctx, cx = o.w / 2, cy = o.h / 2, R = Math.min(o.w, o.h) / 2 - 48, th = st.th, s = mode === 'foc' ? -1 : sector(th);   /* FOC 的磁场连续转，不分区间 */
        ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = C.line; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        SECT.forEach((n, k) => { const a = -(150 + 60 * k) * rad, x = cx + (R + 22) * Math.cos(a), y = cy + (R + 22) * Math.sin(a); ctx.font = (k === s ? '800 13px ' : '600 12px ') + U.FONT; ctx.fillStyle = k === s ? C.gold : C.mut; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, y); if (k === s) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a)); ctx.stroke(); } });
        if (mode === 'foc') { const a = -(th + 90) * rad; ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (R - 4) * Math.cos(a), cy + (R - 4) * Math.sin(a)); ctx.stroke(); }
        const rr = -th * rad, ux = Math.cos(rr), uy = Math.sin(rr), w = R * 0.55;
        ctx.lineWidth = 16; ctx.lineCap = 'butt'; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * w, cy + uy * w); ctx.stroke();
        ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - ux * w, cy - uy * w); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 12px ' + U.FONT; ctx.textAlign = 'center'; ctx.fillText('N', cx + ux * w * .55, cy + uy * w * .55); ctx.fillText('S', cx - ux * w * .55, cy - uy * w * .55);
        ctx.restore();
        U.text(ctx, mode === 'foc' ? $t('金色 = 合成磁场，一直领先转子 90°') : '金色 = 此刻通电的两相，磁场领先转子约 90°', cx, o.h - 6, C.mut, 'center', 11, 600);
      });
      const B = U.canvas(document.getElementById(p + 'b'), w => Math.max(300, Math.min(380, w * 0.9)), o => {
        const ctx = o.ctx, [, e, i] = MODES[mode], pad = { x: 40, w: o.w - 50 }, hh = (o.h - 34) / 3;
        const rows = [{ yr: [-0.4, 3.6], l: $t('霍尔') }, { yr: [-1.4, 1.4], l: $t('电流') }, { yr: [0, 2.2], l: $t('转矩') }];
        const cols = [C.red, C.blue, C.gold];
        rows.forEach((r, k) => {
          const box = { x: pad.x, y: 6 + k * (hh + 8), w: pad.w, h: hh - 6 };
          const F = U.frame(ctx, box, { xr: [0, 360], yr: r.yr, xticks: [0, 90, 180, 270, 360], yticks: k === 0 ? [] : k === 1 ? [-1, 0, 1] : [0, 1, 2], noxlab: k < 2, ylabel: r.l, axes0: k === 1 });
          F.clip();
          if (k === 0) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, hall(t)[j] + (2 - j) * 1.2 - 0.0]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 1) [0, 1, 2].forEach(j => { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, i(t - 120 * j)]); U.path(ctx, F, pts, cols[j], 2); });
          if (k === 2) { const pts = []; for (let t = 0; t <= 360; t += 1) pts.push([t, torque(mode, t) / (mode === 'foc' ? 1.5 : mode === 'bldc' ? 2 : 1.5)]); U.path(ctx, F, pts, C.ink, 2.4); }
          F.unclip(); U.vline(ctx, F, st.th, C.gold, null, 2);
        });
        ctx.save(); ctx.font = '700 11px ' + U.FONT; ctx.fillStyle = C.mut; ctx.textAlign = 'left'; [['A', 0], ['B', 1], ['C', 2]].forEach(([n, j]) => { ctx.fillStyle = cols[j]; ctx.fillText(n, pad.x + 6 + j * 18, o.h - 6); }); ctx.restore();
      });
      function redraw() {
        const r = ripple(mode), s = sector(st.th), h = hall(st.th), ic = [0, 1, 2].map(j => MODES[mode][2](st.th - 120 * j));
        U.stats(document.getElementById(p + 's'), [{ l: '霍尔信号', v: h.join('') }, { l: mode === 'foc' ? '通电相' : '此刻通电', v: mode === 'foc' ? '三相同时' : SECT[s] }, { l: '转矩脉动', v: (r.pp * 100).toFixed(1) + ' %', cls: r.pp > 0.01 ? 'bad' : '' }, { l: '每个电周期换相次数', v: mode === 'foc' ? '不换相' : '6 次' }]);
        A.redraw(); B.redraw();
      }
      redraw();
      App.anim('ch10', dt => { if (!play || App.reduced) return; st.set({ th: (st.th + dt * 90) % 360 }, true); redraw(); });
      const pb = document.createElement('div'); pb.className = 'chips'; pb.innerHTML = $t('<button type="button" aria-pressed="true">自动转动</button>');
      pb.firstChild.addEventListener('click', e => { play = !play; e.currentTarget.setAttribute('aria-pressed', play); }); document.getElementById(p + 'm').after(pb);
    },
    guess: { q: '六步换相时，三相绕组里任一时刻有几相在通电？', opts: ['1 相', '2 相（第三相悬空）', '3 相'], a: 1, why: ['每个 60° 区间，一相接正、一相接负，第三相不通电（悬空）。悬空的那一相正好用来检测它的反电势，这就是"无霍尔传感器"六步控制的原理。', '每一段只有两相在推，第三相歇着。过了这一段，换另一对。'] },
    tr: [['选"梯形反电势 + 方波电流"，看最下面的转矩', '转矩脉动 0.0 %：电流方块正好落在反电势的平顶上，转矩是一条直线。'], ['切到"正弦反电势 + 方波电流"', '转矩脉动约 14 %：每 60° 一个小"波浪"，这就是六步驱动 PMSM 时低速容易抖的原因。'], ['再切到"正弦反电势 + 正弦电流（FOC）"', '转矩脉动 0 %：电流也是正弦，三相同时出力；代价是要知道转子的精确角度（编码器或观测器）。']],
    ex: ['换相有多快？', '一台 4 对极的 BLDC 以 3000 r/min 运行，求电频率、每秒换相次数和换相间隔。', ['电频率 f = p·n/60 = 4 × 3000/60 = 200 Hz。', '每个电周期换相 6 次：6 × 200 = 1200 次/s。', '换相间隔 = 1/1200 ≈ 0.83 ms（也就是每 60° 电角度）。霍尔信号 3 路，每个电周期共 6 个边沿。']]
  });
  X.mis('ch10', ['<b>误解：无刷直流电机接上直流电就会转。</b>它必须有控制器按转子位置换相；"直流"是因为转速正比于电压、转矩正比于电流，特性像直流电机，不是因为输入是直流。']);
  X.ref('ch10', '<b>新增：无刷直流（BLDC）：</b>国内：陈伯时《电力拖动自动控制系统》无刷直流电动机调速；德国：Schröder《Elektrische Antriebe》的 EC-Motor 与 Blockkommutierung；英美：Mohan《Electric Machines and Drives》brushless DC drives；Krishnan《Permanent Magnet Synchronous and Brushless DC Motor Drives》。');
})();
