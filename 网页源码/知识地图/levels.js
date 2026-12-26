/* 关卡。过关只看求解器算出来的量，不比接线图：接法不同、能工作，就算过。
   {
     id 站的编号, t 名字, story 哪里坏了, size 板子, edit 能改值的元件, swap 能不能换新的, sound,
     lists { 元件: 滑块的一串值 }, rms 读数写有效值（写 'S' 就只有电源标有效值）, line { v, t } 示波器的参考线, base.T 开关动了以后看多少秒,
     turn 能翻面的电池、二极管, alt 工具栏上换管子、换声音的按钮 { id, list: [几个值], t: [现在是第几个值时，按钮上写什么], key: 换哪一项（不写就是数值） }, loud(结果, 电路) 喇叭多响（0–1）,
     base 电路,  variants [{ set: { 元件: 值, rev: [反装的电池] }, bad: '元件' }]：第 0 个是开局，看过演示后换下一个
     star1, star2 { t 要求, ok(结果, 电路) → true / false, why(结果, 电路) → 还差什么 },
     star3 { ask(set) 题目, put [要填的元件], sets [{ set, good: [一组正确答案] }], ok }
     jobs [{ at, t, ok(结果, 电路) }]：有几处坏的关，逐处打勾；ok 只看这一处，不等别处,
     boss 街区大关（id 用街区字母加 X，城里另起一栋楼）, needs [街区…] 城中心的跨课大关（id 是 x 加编号；缺一门课就不出现）, uses [章…] 它用到哪几章, 元件的 tie：成对的变压器一起改, S 的 ph 相位 / sq 方波,
     数字关：flick 能拨的开关, gates { 门: [能换成哪几种] }, map 能点格子的卡诺图, tip 平时的提示（写了就不放探头）, variants 里 cut: [脚] = 这些脚上的线松了,
       demo2 二星还要做的动作, star3 { bits: { t, n, eg }, hold 锁住的元件, apply(电路, 那串 0/1, set) 填进去, sets: [{ set, good: '0110' }] },
     lamp 修好时发光的元件, rough(结果, 电路) 声音刺不刺耳, tight 灯挨得近：光晕收小、亮暗拉开, beat 灯跟着波形一明一暗（慢放）,
     intro 开场镜头 [{ at, t }], guide({ c, sel, wire, n }) → [指着哪, 一句话]：只指看哪里、点哪里，不说答案；n 每 1.6 秒加一
     hints [三条，最后一条可以带 go：教程的链接], demo(第几个) → [[一句话, 动作, …参数]], win 学到的一句话
   } */
(function () {
  const near = (x, want, tol) => Math.abs(x / want - 1) <= tol, fmt = Sim.fmt, A = I18N.link('../电子过山车/index.html'), C1 = I18N.link('../电路入门/index.html'), D = I18N.link('../数电入门/index.html'), E = I18N.link('../电力电子与电气传动入门/index.html');
  const gain = r => { const i = r.stat(r.wave('S1.1')), o = r.stat(r.wave('U1.o')); return { k: o.amp / i.amp, thd: o.thd, pp: o.pp }; };
  const ripple = r => r.stat(r.waveU('LS1')).pp;
  /* 听筒拿到了最大功率的几成。r0 = R1 ∥ R2，是从听筒往回看到的电阻；负载 = r0 时是 1。电阻值从电流和电压反推，不用看电路 */
  const share = r => { const z = id => r.stat(r.waveU(id)).amp / r.stat(r.waveI(id)).amp, a = z('R1'), b = z('R2'), x = z('LS1'), q = x * (a + b) / (a * b); return 4 * q / (1 + q) ** 2; };
  const sec = x => fmt(x, 's', 2), eff = (r, id) => r.rms(r.waveU(id));
  /* 开关动了以后，灯上的电压还有多少秒高于 6 V 的 37% */
  const glowFor = r => { const u = r.waveU('EL1'), k = u.findIndex((x, i) => i > r.tr.k0 && x < 6 / Math.E); return k < 0 ? r.t[r.t.length - 1] : r.t[k]; };
  /* 合闸：最高冲到多少、冲过稳定值几成、多久到 95%；w 是这个时间折成 L 和 C 自己的节拍，换一组数标准不变 */
  const jump = (r, c) => { const u = r.waveU('EL1'), end = 6, max = Math.max(...u), v = id => c.parts.find(p => p.id === id).v, k = u.findIndex(x => x >= 0.95 * u[u.length - 1]), t = u[u.length - 1] < 0.9 * end || k < 0 ? Infinity : r.t[k]; return { max, over: max / u[u.length - 1] - 1, t, w: t / Math.sqrt(v('L1') * v('C1')) }; };
  const quick = (r, c) => { const q = jump(r, c); return q.over <= 0.02 && q.w <= 5.6; };
  const line = r => r.rms(r.waveI('R1')), pf = r => r.p('M1') / (eff(r, 'M1') * line(r));
  /* 谐振：电容上的电压是天线的几倍；tune = 达到这个线圈最多能有的几成 */
  const gainOf = r => r.stat(r.waveU('C1')).amp / r.stat(r.waveU('S1')).amp, tune = (r, c) => { const P = id => c.parts.find(p => p.id === id); return gainOf(r) * (P('R1').v + 1) / (2 * Math.PI * P('S1').f0 * P('L1').v); };
  /* 三相：三层楼都是 230 V 吗；让二楼少用八成的电再算一遍，还是不是（零线接好了才经得起；一楼有热水器并着，动它看不出来） */
  const even = r => ['EL1', 'EL2', 'EL3'].every(k => near(eff(r, k), 230, 0.08));
  const lighter = (c, id) => { const d = JSON.parse(JSON.stringify(c)); d.parts.find(p => p.id === id).v *= 5; return Sim.run(d); }, steady = c => { const r = lighter(c, 'EL2'); return r.ok && even(r); };
  const lost = r => r.p('R1') / (r.p('R1') + r.p('EL1'));      /* 路上损失几成 */
  /* 方波：杂音 = 谐波比基波；body = 喇叭上的基波是方波里基波（4/π 倍）的几成 */
  const noise = r => r.stat(r.waveU('LS1')).thd, body = r => r.stat(r.waveU('LS1')).amp / r.stat(r.waveU('S1')).amp, pc = x => Math.round(100 * x) + '%';
  /* 三极管：灯在 β = b 时有多少伏；放大几倍、多破；两只管子各跑一遍 */
  const lampAt = (c, b) => { const d = JSON.parse(JSON.stringify(c)); d.parts.find(p => p.id === 'Q1').v = b; const r = Sim.run(d); return r.ok ? r.u('EL1') : 0; };
  const out = r => r.stat(r.waveU('LS1')), ear = r => { const o = out(r); return { k: o.amp / r.stat(r.waveU('S1')).amp, thd: o.thd }; };
  let last = '', kept; const tubes = c => { const key = JSON.stringify(c); if (key === last) return kept; kept = [100, 300].map(b => { const d = JSON.parse(key); d.parts.find(p => p.id === 'Q1').v = b; const r = Sim.run(d); if (!r.ok) return { b, ok: false, thd: 1, u: 0, k: 0 }; const e = ear(r); return { b, ...e, u: r.v('Q1.c') - r.v('Q1.e'), ok: e.thd < 0.08 && e.k >= 110 }; }); last = key; return kept; };      /* 一次改值要问好几遍，同一张电路只算一遍 */
  /* 波形里第 m 倍频率的那一份有多大（m = 1 是最慢的那个声音） */
  const part = (a, m) => { let x = 0, y = 0; a.forEach((v, i) => { const w = 2 * Math.PI * (i + 1) / 200 * m; x += v * Math.sin(w); y += v * Math.cos(w); }); return 2 / a.length * Math.hypot(x, y); };
  const voice = r => part(r.waveU('LS1'), 5), hum = r => part(r.waveU('LS1'), 1) / Math.max(1e-9, voice(r)), talk = r => { const u = r.waveU('LS1'); return { a: part(u, 1), b: part(u, 10) }; };
  /* 在现在的工作点上扫几个频率：喇叭上有几伏（按输入 1 V 算）；keep = 某个频率比最响处剩下几成 */
  const tone = (r, fs) => { r.net.by.S1.ac = 1; return r.net.sweep(fs, r.nets.of['LS1.1']).map(q => q.m); }, keep = (r, f) => { const m = tone(r, [f, 100, 300, 1000, 3000]); return m[0] / Math.max(...m, 1e-9); };
  /* 三天里灯亮了几次；亮和灭的门槛差多少（量 RF 那只脚上真的跳了多少） */
  const flips = r => { const o = r.wave('U1.o'); return o.filter((x, i) => x > 0 && o[(i || o.length) - 1] <= 0).length; }, gap = (r, c) => { const v = id => c.parts.find(p => p.id === id).v; return r.stat(r.wave('RF.2')).pp * v('R1') / v('RF'); };
  /* LE-EA：断电时触点上最高多少伏、电流多久掉到一成；功率管的损耗；哪几只晶闸管没干活；灯上起伏多少；线电压 → 相电压的峰值 */
  const arc = r => Math.max(...r.waveU('SW1').map(Math.abs)), drop = r => { const i = r.waveI('L1'), k = i.findIndex((x, n) => n > r.tr.k0 && x < 0.1 * i[0]); return k < 0 ? r.t[r.t.length - 1] : r.t[k]; };
  const heat = (r, c) => { const p = c.parts.find(q => q.id === 'PQ1'); return { ...Sim.loss(p, r.waveU('PQ1'), r.waveI('PQ1')), f: p.v }; }, lazy = r => [1, 2, 3, 4, 5, 6].map(n => 'VT' + n).filter(k => Math.max(...r.waveI(k)) < 1), swing = r => r.stat(r.waveU('EL1')).pp, PH = UL => UL * Math.SQRT2 / Math.sqrt(3);
  /* 传动：最后的转速、途中最快、进到要的转速 2% 以内不再出来要多久；灯上杂波几成 */
  const top = r => Math.max(...r.waveN('M1')), settle = (r, n) => { const k = r.waveN('M1').findLastIndex(x => Math.abs(x - n) > 0.02 * n); return k > r.t.length - 3 ? Infinity : r.t[k + 1]; }, reach = (r, n) => { const k = r.waveN('M1').findIndex(x => x >= n); return k < 0 ? Infinity : r.t[k]; }, seen = r => Math.abs(r.v('SR1.n') - r.v('M1.n')) < 0.3 && r.v('M1.n') > 1, dirt = r => r.stat(r.waveU('EL1')).thd, rpm = x => Math.round(x) + ' r/min';
  /* 三相：三根线里最大的那根有几安。行李带慢到 700 了没有。电梯：轿厢每秒升几米、往下掉了多少，还差什么 */
  const wire3 = r => Math.max(...['u', 'v', 'w'].map(k => r.rms(r.waveI('M1~' + k)))), crawl = r => Math.abs(r.rpm('M1') - 700) <= 20, spare = r => Math.abs(r.i('R2')) > 1e-3;
  const lift = (r, c) => {
    const i = c.parts.find(p => p.id === 'M1').v, w = r.waveN('M1'), to = 0.25 * Math.PI / 30 / i, v = r.rpm('M1') * to, A = r.i('M1'); let h = 0, low = 0; w.forEach((x, k) => { if (k) { h += (x + w[k - 1]) / 2 * to * (r.t[k] - r.t[k - 1]); low = Math.min(low, h); } });
    return { v, why: low < -0.02 ? $t`轿厢往下掉了 ${low < -3 ? $t('三米多，到底了') : fmt(-low, 'm', 2)}。力气 = 电流 × 减速比，现在拉不住。` : !seen(r) ? $t`电机最快冲到 ${rpm(top(r))}。调节器看不见转速，只好一直使劲。` : A > 22.5 ? $t`电机里一直有 ${fmt(A, 'A')}，超过 22.5 A 就会烧。减速比大一点，电流就小。` : v < 0.5 ? $t`轿厢每秒只升 ${v.toFixed(2)} 米，太慢。要么电流给得不够，要么减速比太大。` : '' };
  };
  /* 充电站：电池平均拿到几安、上下晃多少；还差哪几处 */
  const amps = r => { const a = r.waveI('RB'); return Math.abs(a.reduce((s, x) => s + x, 0) / a.length); }, rock = r => r.stat(r.waveI('RB')).pp;
  const charge = (r, c, want) => { const L = [], i = amps(r); if (c.parts.some(p => p.bad)) L.push($t('整流那边还有一个坏元件')); if (['L1.2', 'RB.1', 'RB.2', 'B1.1'].some(k => loose(c, k))) L.push($t('充电的线还没接上')); else if (Math.abs(i - want) > 1) L.push(i > want ? $t`电池拿到 ${fmt(i, 'A')}，太猛了，要 ${want} A 左右` : $t`电池只拿到 ${fmt(i, 'A')}，要 ${want} A 左右`); return L; };
  const tie = (c, a, b) => { const n = Sim.nets(c).of; return n[a] != null && n[a] === n[b]; };      /* 两只脚接到了一起，怎么接的不管 */
  const loose = (c, k) => !c.wires.some(w => w[0] === k || w[1] === k), SMALL = [10, 15, 22, 33, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 1500, 2200].map(x => +(x * 1e-12).toPrecision(2));
  /* 功放：喇叭正好过零的那一刻，上面那只管子里还有多少电流 */
  const rest = r => { const u = r.waveU('LS1'), i = r.waveI('E1'); let k = 0; u.forEach((x, j) => { if (Math.abs(x) < Math.abs(u[k])) k = j; }); return Math.abs(i[k]); };
  /* 拾音片的声音有几成到了栅极；方波冲过头几成、多久站稳（进到 2% 以内不再出来）；探头：角翘出来的那一截占整个方波高度的几成（该有的高度 = 信号的十分之一，不能拿它自己比：C1 大得离谱时也是平的） */
  const got = r => r.stat(r.wave('M1.g')).amp / 0.02;
  const edge = r => { const u = r.waveU('R1').slice(0, 98), n = u.findLastIndex(x => Math.abs(x - 1) > 0.02); return { over: Math.max(...u) - 1, end: u[97], t: n > 95 ? Infinity : r.t[n + 1] - r.t[0] }; };
  const corner = r => { const u = r.waveU('R2'); return ((u[1] - u[101]) / 2 / (r.stat(r.waveU('S1')).max / 10) - 1) / 2; };
  const PICO = Sim.OHM.filter(x => x > 99 && x < 4800).map(x => +(x * 1e-14).toPrecision(2));
  /* 秤：抖多少，滤波有多慢 */
  const shake = r => r.stat(r.waveU('R4')).pp, slow = c => c.parts.find(p => p.id === 'R3').v * c.parts.find(p => p.id === 'C3').v;
  /* 小音响：想听的声音有多大，别的声音占几成，电源起伏多少，还有哪几处没修好 */
  const sing = r => part(r.waveU('LS1'), 10), dip = r => r.stat(r.wave('CF.1')).pp, mess = r => { const u = r.waveU('LS1'), m = u.reduce((a, x) => a + x, 0) / u.length, p = 2 * u.reduce((a, x) => a + (x - m) ** 2, 0) / u.length, a = sing(r); return Math.sqrt(Math.max(0, p - a * a)) / Math.max(a, 1e-3); };
  const fix = (r, c, max) => { const L = [], mid = r.v('Q1.c') / r.v('CF.1'); if (c.parts.some(p => p.bad)) L.push($t('电源里还有一个坏元件')); else if (dip(r) > max) L.push($t`电源的起伏有 ${fmt(dip(r), 'V')}`); if (mid < 0.4 || mid > 0.7) L.push($t`前级的集电极停在 ${fmt(r.v('Q1.c'), 'V')}，太偏了`); if (sing(r) < 0.8) L.push($t`喇叭上的声音只有 ${fmt(sing(r), 'V')}，要到 0.8 V`); return L; };
  /* 大关：还有哪几处没修好 */
  const todo = (r, c, tol, want) => { const L = [], vn = c.parts.find(p => p.id === 'EL3').vn, z = lighter(c, 'EL1'); if (!(near(eff(r, 'EL1'), 230, 0.08) && z.ok && near(eff(z, 'EL1'), 230, 0.08))) L.push($t('零线没接好')); if (!near(eff(r, 'EL3'), vn, tol)) L.push($t`应急灯有 ${fmt(eff(r, 'EL3'), 'V')}，要 ${vn} V`); if (pf(r) < want) L.push($t`电缆里有 ${fmt(line(r), 'A')}，干活只要 ${fmt(r.p('M1') / eff(r, 'M1'), 'A')}`); return L; };
  /* 数字电路：把开关的每一种拨法都算一遍（开关现在停在哪里不算数）。返回 [{ on: [0, 1, …], n: 当成二进制数, r }]，第一个开关是高位 */
  let tk = '', tv; const table = (c, ids) => {
    const d = JSON.parse(JSON.stringify(c)), K = ids.map(id => d.parts.find(p => p.id === id)); K.forEach(p => { p.on = 0; }); const key = ids.join() + JSON.stringify([d.parts, d.wires]); if (key === tk) return tv; tk = key;
    return tv = Array.from({ length: 1 << ids.length }, (_, n) => { const on = ids.map((_, i) => n >> (ids.length - 1 - i) & 1); K.forEach((p, i) => { p.on = on[i]; }); const r = Sim.run(d); return { on, n, r, bit: k => r.ok ? r.bit(k) : 0, v: k => r.ok ? r.v(k) : 0 }; });
  };
  const show4 = q => ['d3', 'd2', 'd1', 'd0'].reduce((s, n) => 2 * s + q.bit('DS1.' + n), 0), show3 = q => ['d2', 'd1', 'd0'].reduce((s, n) => 2 * s + q.bit('DS1.' + n), 0);
  const flat = (c, ids, w) => { ids.forEach((id, i) => { c.parts.find(p => p.id === id).on = +w[i]; }); return c; }, bin = (n, k) => n.toString(2).padStart(k, '0'), LIFT = ['K8', 'K4', 'K2', 'K1'], HANDS = ['K1', 'K2'], WET = ['K1', 'K2', 'K3'], ADD = ['A2', 'A1', 'B2', 'B1'];
  /* 有时钟的电路：从通电开始走 n 拍，返回 [通电时, 第 1 拍, …]，每个都是那一刻的结果 */
  const copy = c => JSON.parse(JSON.stringify(c)), bitOf = (r, k) => r.ok ? r.bit(k) : 0; let bk = '', bv;
  const beats = (c, n) => { const key = JSON.stringify([c.parts, c.wires]); if (key !== bk) { bk = key; const r = Sim.run(c); bv = { at: [r], r }; } while (bv.at.length <= n) { for (let i = 0; i < 2; i++) { const r = bv.r = bv.r.ok ? Sim.run(c, { mem: bv.r.mem, tick: 1 }) : bv.r; if (!i) bv.at.push(r); } } return bv.at.slice(0, n + 1); };
  const digit = (r, id) => ['d3', 'd2', 'd1', 'd0'].reduce((s, n) => 2 * s + bitOf(r, id + '.' + n), 0);
  /* 呼叫灯：S 按住呼叫，s 松开，R 按住取消，r 松开；返回每一步以后灯是几 */
  const OP = o => ({ S: $t('按住呼叫'), s: $t('松开呼叫'), R: $t('按住取消'), r: $t('松开取消') })[o];
  const press = (c, ops) => { const d = flat(copy(c), ['K1', 'K2'], '00'), P = id => d.parts.find(p => p.id === id); let r = Sim.run(d), o = ''; if (bitOf(r, 'EL1.1')) return 'x'; for (const q of ops) { P(/s/i.test(q) ? 'K1' : 'K2').on = q < 'a' ? 1 : 0; r = Sim.run(d, { mem: r.mem }); o += bitOf(r, 'EL1.1'); } return o; };
  /* 洗衣机：现在几号；正在 s 号时开着盖子，下一拍去几号；手指着现在的那一格 */
  const WASH = I18N.deep(['注水', '洗', '甩干', '停']), stateOf = r => [0, 1, 2, 3].find(i => bitOf(r, 'FS1.o' + i)) || 0, lidOpen = (c, s) => { const d = flat(copy(c), ['K1'], '1'), r = Sim.run(d, { mem: { FS1: { n: s, ck: 0 } } }); return stateOf(Sim.run(d, { mem: r.mem, tick: 1 })); };
  const spotOf = c => { const b = window.PLAY && PLAY.bench, r = b && b.result(); return b && r && r.ok && b.circuit().parts.some(p => p.id === 'FS1') ? b.cellAt('FS1', 2 * stateOf(r) + r.bit('FS1.x')) : { x: 16, y: 10 }; };
  /* 招牌：读的是第几行，亮的是哪几盏 */
  const rowOf = r => 2 * bitOf(r, 'ROM1.a1') + bitOf(r, 'ROM1.a0'), lampsOf = r => [1, 2, 3, 4].map(i => bitOf(r, `EL${i}.1`)).join('');
  /* 尾灯：开关是 sw、灯是 lit 的时候，下一拍灯亮不亮；手指着现在查的那一行 */
  const nextLit = (c, sw, lit) => { const d = flat(copy(c), ['K1'], '' + sw), r = Sim.run(d, { mem: { FF1: { n: lit, ck: 0, o: [lit, 1 - lit] } } }); const z = Sim.run(d, { mem: r.mem, tick: 1 }); return [r, z].some(q => !q.ok || q.msg.some(m => m.lv === 'err')) ? -1 : bitOf(z, 'FF1.q'); },      /* 两个输出顶在一起，不算 */ blinks = c => nextLit(c, 1, 0) === 1 && nextLit(c, 1, 1) === 0;
  const lineOf = c => { const b = window.PLAY && PLAY.bench, r = b && b.result(); return b && r && r.ok && b.circuit().parts.some(p => p.id === 'LUT1') ? b.cellAt('LUT1', 2 * r.bit('LUT1.a1') + r.bit('LUT1.a0')) : { x: 13, y: 9 }; };
  /* 调光灯：八档各多少伏，每一档比前一档多多少 */
  const DIM = ['K4', 'K2', 'K1'], stairs = c => table(c, DIM).map(q => q.v('EL1.1') - q.v('EL1.2')), rises = c => { const u = stairs(c); return u.slice(1).map((x, i) => x - u[i]); }, volt = x => fmt(Math.round(x * 100) / 100, 'V');
  /* 气象站：四种天气各跑一遍，放大后几伏、牌子报几；离最近的门限多远，走错了格子是负数 */
  const TEMP = [[0, 32600], [15, 15700], [25, 10000], [35, 6500]], at35 = (c, q) => { const d = copy(c); for (const id in q) d.parts.find(p => p.id === id).v = q[id]; return Sim.run(d); }; let wk = '', wv;
  const days = c => { const d = copy(c); d.parts.find(p => p.id === 'RT').v = 0; const key = JSON.stringify([d.parts, d.wires]); if (key === wk) return wv; wk = key; return wv = TEMP.map(([, RT]) => { const r = at35(c, { RT }); return { ok: r.ok, d: digit(r, 'DS1'), u: r.ok ? r.v('U1.o') : 0 }; }); };
  const gapTo = (u, i) => Math.min(i ? u - 1.25 * i : 9, i < 3 ? 1.25 * (i + 1) - u : 9), tight3 = c => Math.min(...days(c).map((q, i) => gapTo(q.u, i))), boosted = (c, s) => { const r = at35(c, { RT: s.RT }); return r.ok ? r.v('U1.o') : 0; };
  /* 有轨电车：两扇门的四种样子各跑一遍；还差哪几处；起步稳不稳 */
  const shut = c => table(c, HANDS)[3].r, tram = c => {
    const L = [], T = table(c, HANDS), n = T.map(q => q.r.ok ? Math.abs(q.r.rpm('M1')) : 0), k = n.findIndex((x, i) => i < 3 && x > 20); if (!T[3].r.ok || !seen(T[3].r) && n[3] > 20) L.push($t('测速的线还没接上，调节器看不见快慢'));
    if (k >= 0) L.push(k ? $t`只关好${k === 2 ? $t('前门') : $t('后门')}，车就走了` : $t('两扇门都开着，车就走了')); if (n[3] <= 20) L.push($t('两扇门都关好了，车却不走')); else if (seen(T[3].r) && !near(n[3], 300, 0.05)) L.push($t`跑到 ${rpm(n[3])}，要 300 r/min`); return L;
  }, smooth = c => { const r = shut(c); return top(r) > 309 ? $t`冲到了 ${rpm(top(r))}，站着的人往前栽。放大倍数大一点，它就收得住。` : settle(r, 300) > 3 ? $t('没冲过头，可是 3 秒还没站稳。') : ''; };
  /* 收银机：前三位客人各算出多少（四拍一位）；一条指令怎么念 */
  const bills = c => { const b = beats(c, 12); return [4, 8, 12].map(k => digit(b[k], 'DS1')); }, due = c => { const m = c.parts.find(p => p.id === 'ROM1').m; return [0, 1, 2, 3].reduce((s, i) => { const x = parseInt(m.slice(4 * i, 4 * i + 4), 2); return x > 7 ? x - 8 : (s + x) % 16; }, 0); }, step = x => x > 7 ? $t`装入 ${x - 8}` : $t`加 ${x}`;
  /* 红绿灯：快慢看 555 的波形；顺序换上标准时钟，一拍一拍走着看（取样疏密不影响）。每一拍是六盏灯的 0/1 */
  const ROAD = '01222300', road = c => { const d = copy(c), p = d.parts.find(p => p.id === 'U1'); p.k = 'CK'; d.wires = d.wires.filter(w => !w.some(k => /^U1\.(dis|thr|trg)$/.test(k))); return beats(d, 24).map(r => [1, 2, 3, 4, 5, 6].map(i => bitOf(r, `EL${i}.1`)).join('')); };
  const SAFE = ['001100', '010100', '100001', '100010'], runs = c => road(c).reduce((a, x) => { if (a.length && a[a.length - 1][0] === x) a[a.length - 1][1]++; else a.push([x, 1]); return a; }, []), greens = c => { const q = runs(c), k = q.findIndex((x, i) => i > 3 && x[0] === SAFE[0]); return k < 0 ? [] : q.slice(k, k + 4).map(x => x[1]); };
  /* 放行的先后：k 是第一处走错的地方，没有就是 -1 */
  const order = c => { const go = runs(c).map(x => x[0]).map(x => x[2] === '1' ? 0 : x[1] === '1' ? 1 : x[5] === '1' ? 2 : x[4] === '1' ? 3 : -1).filter((x, i, a) => !i || x !== a[i - 1]); return { go, k: go.findIndex((x, i) => x !== i % 4) }; };
  const jam = (r, c) => {
    const L = [], q = Sim.pulse(r, 'U1'), W = road(c); if (!q) L.push($t('节拍没有走起来')); else if (q.T < 0.75) L.push($t`现在 ${sec(q.T)} 一拍，太快了`); else if (q.T > 1.3) L.push($t`现在 ${sec(q.T)} 一拍，太慢了`);
    if (W.some(x => +x[4] + +x[5] && +x[1] + +x[2])) L.push($t('有时候两个方向一起放行')); if (W.some(x => !+x.slice(0, 3))) L.push($t('南北向有时候一盏灯都不亮')); if (W.some(x => !+x.slice(3))) L.push($t('东西向有时候一盏灯都不亮'));
    /* 顺序只看放行的那几盏，红灯接没接上另外说 */
    const { go, k } = order(c), N = [$t('南北绿'), $t('南北黄'), $t('东西绿'), $t('东西黄')];
    if (k > 0) L.push($t`${N[(k - 1) % 4]}过后该是${N[k % 4]}，现在是${N[go[k]] || $t('全灭')}`); else if (go.length < 5) L.push($t`一直停在${N[go[go.length - 1]] || $t('全灭')}`); if (!L.length && W.some(x => !SAFE.includes(x))) L.push($t('有一个方向同时亮了两盏')); return L;
  };
  /* 现在这一种拨法不对就先说它，不然说第一个不对的：说的和眼前看到的是同一件事 */
  const first = (T, c, ids, wrong) => { const now = ids.map(id => c.parts.find(p => p.id === id).on ? 1 : 0).join(''); return T.find(q => q.on.join('') === now && wrong(q)) || T.find(wrong); };
  /* 现在的水位对应哪一格：手指着它 */
  const spot = c => { const on = WET.map(id => c.parts.find(p => p.id === id).on ? 1 : 0), i = Sim.cell(...on), p = c.parts.find(p => p.id === 'KM1'); return { x: p.x - 2.3 + ((i & 3) + 0.5) * 1.75, y: p.y - 1.3 + ((i >> 2) + 0.5) * 1.9 }; };
  const REAL = [0, 4, 6, 7], pump = q => q.bit('KM1.o') === (q.on[1] ? 0 : 1);      /* 水位只可能从下往上湿 */
  const score = q => (2 * q.on[0] + q.on[1]) + (2 * q.on[2] + q.on[3]), GATES = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
  const gateName = $t.in ? g => $t({ AND: '与门', OR: '或门', NAND: '与非门', NOR: '或非门', XOR: '异或门', XNOR: '同或门' }[g]) : g => g;
  const LEVELS = I18N.deep([
    {
      id: 'c1', t: '第一盏路灯',
      story: '街角的灯只剩一点微光。灯没坏，电池也有电，是中间那只电阻太大了。',
      size: [21, 14], edit: ['R1'], lamp: 'D1',
      intro: [{ at: 'D1', t: '街角的灯只剩一点微光。' }, { at: 'R1', t: '灯和电池都没坏，是这只电阻太大了。' }],
      guide: ({ sel }) => sel === 'R1' ? ['.b-info [type=range]', $t('左右拖，看灯')] : ['R1', $t('点这只电阻')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 4, y: 7, r: 1, v: 9, name: '电池', lock: 1 }, { id: 'R1', k: 'R', x: 10, y: 3, v: 10000 }, { id: 'D1', k: 'LED', x: 16, y: 7, r: 1, name: '路灯', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 11 }],
        wires: [['V1.1', 'R1.1', 1], ['R1.2', 'D1.1', 1], ['D1.2', 'G1.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: { V1: 9 } }, { set: { V1: 12 } }],
      star1: { t: '让灯亮起来，又不烧坏', ok: r => r.i('D1') >= 0.005 && r.i('D1') <= 0.02, why: r => r.i('D1') > 0.02 ? $t`现在有 ${fmt(r.i('D1'), 'A')}，太亮了，灯撑不久。电阻大一点。` : $t`现在只有 ${fmt(r.i('D1'), 'A')}，灯很暗。` },
      star2: { t: '把电流调到 10 mA，误差不超过 5%', ok: r => near(r.i('D1'), 0.01, 0.05), why: r => $t`现在是 ${fmt(r.i('D1'), 'A')}。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`电池换成 ${s.V1} V，灯要 10 mA，灯自己占掉约 2 V。电阻该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 5 }, good: [300] }, { set: { V1: 12 }, good: [1000] }, { set: { V1: 24 }, good: [2200] }, { set: { V1: 7 }, good: [500] }],
        ok: r => near(r.i('D1'), 0.01, 0.06), why: r => $t`通电以后是 ${fmt(r.i('D1'), 'A')}。电阻两端的电压等于电池电压减去 2 V，再除以 10 mA。`
      },
      hints: ['看电阻 R1。电阻越大，电流越小，灯越暗。', '灯自己占掉约 2 V，其余都落在 R1 上。电流 = (电池电压 − 2 V) ÷ R1。', { t: '教程里讲欧姆定律的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch1' }],
      demo: v => [[$t('点一下电阻 R1。'), 'sel', 'R1'], [$t`把它调到 ${v ? '1 kΩ' : '680 Ω'}：${v ? '10' : '7'} V ÷ ${v ? '1000' : '680'} Ω，约 10 mA。`, 'val', 'R1', v ? 1000 : 680]],
      win: '电阻管着电流：同样的电压，电阻小，电流就大。'
    },
    {
      id: 'c2', t: '不亮的手电筒',
      story: '换了三节新电池，手电筒还是不亮。灯是好的，电池也有电，是有一节装反了。',
      size: [24, 17], edit: ['R1'], turn: ['V1', 'V2', 'V3'], lamp: 'D1',
      intro: [{ at: 'D1', t: '换了三节新电池，手电筒还是不亮。' }, { at: 'V2', t: '灯没坏，电池也有电：是有一节装反了。' }],
      guide: ({ c, sel, n }) => sel || !c.parts.some(p => p.rev) ? null : [['V1', 'V2', 'V3'][n % 3], $t('长线是正极。比一比，哪一节朝向不一样')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 5, y: 4, r: 2, v: 1.5, lock: 1 }, { id: 'V2', k: 'V', x: 10, y: 4, r: 2, v: 1.5, lock: 1 }, { id: 'V3', k: 'V', x: 15, y: 4, r: 2, v: 1.5, lock: 1 },
          { id: 'D1', k: 'LED', x: 19, y: 9, r: 1, name: '灯', lock: 1 }, { id: 'R1', k: 'R', x: 11, y: 14, v: 430 }, { id: 'G1', k: 'GND', x: 3, y: 15 }],
        wires: [['V1.1', 'V2.2', 1], ['V2.1', 'V3.2', 1], ['V3.1', 'D1.1', 1], ['D1.2', 'R1.2', 1], ['R1.1', 'G1.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: { rev: ['V2'] } }, { set: { V1: 1.5, V2: 1.5, V3: 3, R1: 560, rev: ['V3'] } }],
      star1: {
        t: '让灯亮起来，又不烧坏', ok: r => r.i('D1') >= 0.005 && r.i('D1') <= 0.02,
        why: r => { const u = r.v('V3.1'), i = r.i('D1'); return Math.abs(u) < 0.1 ? $t('三节加起来是 0 V：反装的那节把另外两节全抵消了。') : u < 0 ? $t`三节加起来是 ${fmt(u, 'V')}：方向全反了，电过不了灯。` : i > 0.02 ? $t`现在有 ${fmt(i, 'A')}，太亮了，灯撑不久。电阻大一点。` : $t`三节加起来有 ${fmt(u, 'V')}，灯自己就要占掉约 2 V，电流只有 ${fmt(i, 'A')}。`; }
      },
      star2: { t: '把电流调到 10 mA，误差不超过 5%', ok: r => near(r.i('D1'), 0.01, 0.05), why: r => $t`现在是 ${fmt(r.i('D1'), 'A')}。` },
      star3: {
        t: '故意反装一节，先算电阻，再通电',
        ask: s => $t`V1 是 ${s.V1} V，V2 是 ${s.V2} V，V3 是 ${s.V3} V，中间的 V2 故意反着装。灯要 10 mA，自己占掉约 2 V。电阻该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 6, V2: 1.5, V3: 3, rev: ['V2'] }, good: [550] }, { set: { V1: 9, V2: 3, V3: 3, rev: ['V2'] }, good: [700] }, { set: { V1: 3, V2: 1.5, V3: 3, rev: ['V2'] }, good: [250] }, { set: { V1: 9, V2: 1.5, V3: 4.5, rev: ['V2'] }, good: [1000] }],
        ok: r => near(r.i('D1'), 0.01, 0.06), why: r => $t`通电以后是 ${fmt(r.i('D1'), 'A')}。绕一圈算：正着装的相加，反装的减掉，再减去灯的 2 V，剩下的除以 10 mA。`
      },
      hints: ['电池的长线是正极，短线是负极。三节应该朝同一个方向排队。', '反装的一节不是不出力，而是倒着推，要从另外两节里减掉它。剩下的不够点亮灯。', { t: '教程里讲“绕一圈，电压加起来是零”的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch2' }],
      demo: v => v ? [[$t('看 V3：它的长线朝左，和另外两节相反。'), 'sel', 'V3'], [$t('给 V3 翻个面，1.5 + 1.5 + 3 = 6 V。'), 'turn', 'V3'], [$t('6 V 减去灯的 2 V，剩 4 V。选 390 Ω，约 10 mA。'), 'val', 'R1', 390]] : [[$t('看 V2：它的长线朝左，和另外两节相反。'), 'sel', 'V2'], [$t('给 V2 翻个面，1.5 + 1.5 + 1.5 = 4.5 V。'), 'turn', 'V2'], [$t('4.5 V 减去灯的 2 V，剩 2.5 V。选 240 Ω，约 10 mA。'), 'val', 'R1', 240]],
      win: '绕一圈，电压有升有降，加起来正好是零。反装的电池要倒扣。'
    },
    {
      id: 'c3', t: '一接就暗的小夜灯',
      story: '小夜灯要 6 V。有人用两只一样的电阻把电源电压对半分；可是灯一接上去，电压就掉了一大截，远不到 6 V。',
      size: [24, 18], edit: ['R1'], lamp: 'EL1',
      intro: [{ at: 'EL1', t: '小夜灯要 6 V，现在只有一点暗光。' }, { at: 'R2', t: '两只电阻本来对半分。灯一接上，就和这只并在一起了。' }],
      guide: ({ sel }) => sel === 'R1' ? ['.b-info [type=range]', $t('左右拖，看灯')] : ['R1', $t('点上面这只电阻')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 5, y: 9, r: 1, v: 12, name: '电源', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 12, y: 5, r: 1, v: 1000 }, { id: 'J1', k: 'J', x: 12, y: 8 }, { id: 'R2', k: 'R', x: 12, y: 11, r: 1, v: 1000, lock: 1 },
          { id: 'EL1', k: 'BULB', x: 18, y: 11, r: 1, v: 600, name: '小夜灯', lock: 1 }, { id: 'J2', k: 'J', x: 12, y: 14 }, { id: 'G1', k: 'GND', x: 12, y: 15 }],
        wires: [['V1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['J1.1', 'EL1.1', 1], ['R2.2', 'J2.1', 1], ['EL1.2', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 15, R1: 1200, R2: 1200 } }],
      star1: { t: '让小夜灯正常亮：5 到 7 V', ok: r => r.u('EL1') >= 5 && r.u('EL1') <= 7, why: r => r.u('EL1') > 7 ? $t`灯上有 ${fmt(r.u('EL1'), 'V')}，太高了。上面的电阻大一点。` : $t`灯上只有 ${fmt(r.u('EL1'), 'V')}。上面的电阻占得太多了。` },
      star2: { t: '正好 6 V，误差不超过 3%', ok: r => near(r.u('EL1'), 6, 0.03), why: r => $t`现在是 ${fmt(r.u('EL1'), 'V')}。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`电源 ${s.V1} V，R2 是 ${s.R2} Ω，灯是 600 Ω，要 6 V。R1 该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 9, R2: 1200 }, good: [200] }, { set: { V1: 18, R2: 1000 }, good: [750] }, { set: { V1: 15, R2: 1200 }, good: [600] }, { set: { V1: 12, R2: 3000 }, good: [500] }],
        ok: r => near(r.u('EL1'), 6, 0.04), why: r => $t`灯上是 ${fmt(r.u('EL1'), 'V')}。先把 R2 和灯并成一只电阻，再和 R1 分电压。`
      },
      hints: ['灯和 R2 并排接着，两条路一起走电流，合起来的电阻比 R2 小。', '先把 R2 和灯合成一只：R2 × 600 ÷ (R2 + 600)。灯要的电压占电源的几成，这一只就该占总电阻的几成。', { t: '教程里讲“串联分压、并联分流”的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch3' }],
      demo: v => [[v ? $t('R2 和灯并着：1200 Ω 和 600 Ω 合起来是 400 Ω。') : $t('R2 和灯并着：1000 Ω 和 600 Ω 合起来是 375 Ω。'), 'sel', 'R1'], [v ? $t('灯要 6 V，R1 占 9 V，是它的 1.5 倍：600 Ω 左右，选 620 Ω。') : $t('灯和 R1 要各占 6 V，R1 就选差不多大的 360 Ω。'), 'val', 'R1', v ? 620 : 360]],
      win: '接上去的东西也是电路的一部分。先把并在一起的合成一只，再算分压。'
    },
    {
      id: 'c4', t: '昏暗的招牌',
      story: '小店的招牌快看不见了。主电池一路供不过来，旁边的备用电池却闲着：它那一路的线头掉了。把它接回去。',
      size: [28, 17], edit: ['R1'], lamp: 'EL1',
      intro: [{ at: 'EL1', t: '小店的招牌快看不见了。' }, { at: 'R2', t: '备用电池这一路，线头掉了。' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点它该接的地方')] : c.wires.some(w => w[0] === 'R2.1' || w[1] === 'R2.1') ? null : ['R2.1', $t('点这只空脚')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 5, y: 9, r: 1, v: 12, name: '主电池', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 9, y: 5, v: 1500 }, { id: 'J1', k: 'J', x: 13, y: 5 }, { id: 'EL1', k: 'BULB', x: 13, y: 9, r: 1, v: 300, name: '招牌', lock: 1 },
          { id: 'R2', k: 'R', x: 18, y: 5, v: 300, lock: 1 }, { id: 'V2', k: 'V', x: 22, y: 9, r: 1, v: 9, name: '备用电池', lock: 1 }, { id: 'J2', k: 'J', x: 13, y: 13 }, { id: 'G1', k: 'GND', x: 13, y: 14 }],
        wires: [['V1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'EL1.1', 1], ['V2.1', 'R2.2', 1], ['EL1.2', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['V2.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 15, V2: 12, R1: 2000, R2: 510 } }],
      star1: { t: '让招牌重新亮起来：5 到 7 V', ok: r => spare(r) && r.u('EL1') >= 5 && r.u('EL1') <= 7, why: (r, c) => !spare(r) && r.u('EL1') >= 5 && r.u('EL1') <= 7 ? $t('招牌亮了，可是全靠主电池，备用电池还闲着。把它的线头接回来。') : r.u('EL1') > 7 ? $t`招牌上有 ${fmt(r.u('EL1'), 'V')}，太高了。` : Math.abs(r.i('R2')) < 1e-6 ? $t`招牌上只有 ${fmt(r.u('EL1'), 'V')}，备用电池一点电流都没送出来。` : $t`招牌上只有 ${fmt(r.u('EL1'), 'V')}。备用电池的电流要直接流到招牌上面那一点。` },
      star2: { t: '正好 6 V，误差不超过 3%', ok: r => spare(r) && near(r.u('EL1'), 6, 0.03), why: r => $t`现在是 ${fmt(r.u('EL1'), 'V')}。主电池那一路可以多送或少送一点。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`主电池 ${s.V1} V，备用电池 ${s.V2} V，R2 是 ${s.R2} Ω。招牌要 6 V、20 mA。R1 该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 12, V2: 9, R2: 200 }, good: [1200] }, { set: { V1: 9, V2: 9, R2: 300 }, good: [300] }, { set: { V1: 15, V2: 12, R2: 510 }, good: [1100] }, { set: { V1: 12, V2: 4.5, R2: 300 }, good: [240] }],
        ok: r => near(r.u('EL1'), 6, 0.03), why: r => $t`招牌上是 ${fmt(r.u('EL1'), 'V')}。先算备用电池送来多少：(备用电池 − 6 V) ÷ R2，算出负数就是倒流。剩下的由主电池补足 20 mA。`
      },
      hints: ['R2 的左脚空着。点一下它，再点要接的地方，就连上了。', '两路电流要在招牌上面那一点汇合。流进这一点的电流加起来，正好等于招牌用掉的。', { t: '教程里讲“盯住一个节点列方程”的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch4' }],
      demo: v => [[$t('把 R2 的左脚接到招牌上面那一点，两路电流在那里汇合。'), 'wire', 'R2.1', 'J1.1'], v ? [$t('备用电池送来约 12 mA，招牌要 20 mA，还差约 8 mA。15 V 减 6 V 是 9 V，R1 选 1.1 kΩ。'), 'val', 'R1', 1100] : [$t('备用电池送来 10 mA，招牌要 20 mA，还差 10 mA。12 V 减 6 V 是 6 V，R1 选 620 Ω。'), 'val', 'R1', 620]],
      win: '盯住一个点：流进来的电流加起来，等于流出去的。'
    },
    {
      id: 'c5', t: '听不清的对讲机',
      story: '门卫室的对讲机几乎听不见。前面的线路封死了，动不了；能换的只有听筒，现在这只的电阻太小了。',
      size: [26, 17], edit: ['LS1'], lamp: 'LS1', loud: r => { const k = share(r); return k * k; },
      intro: [{ at: 'LS1', t: '对讲机几乎听不见。' }, { at: 'R1', t: '前面这些封死了，动不了。能换的只有听筒。' }],
      guide: ({ sel }) => sel === 'LS1' ? ['.b-info [type=range]', $t('左右拖，看它得到的功率')] : ['LS1', $t('点听筒')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 9, r: 1, v: 4, f0: 1000, name: '话音', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 10, y: 5, v: 300, lock: 1 }, { id: 'J1', k: 'J', x: 14, y: 5 }, { id: 'R2', k: 'R', x: 14, y: 9, r: 1, v: 600, lock: 1 },
          { id: 'LS1', k: 'SPK', kn: '听筒', x: 20, y: 9, r: 1, v: 16, name: '听筒' }, { id: 'J2', k: 'J', x: 14, y: 13 }, { id: 'G1', k: 'GND', x: 14, y: 14 }],
        wires: [['S1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['J1.1', 'LS1.1', 1], ['R2.2', 'J2.1', 1], ['LS1.2', 'J2.1', 1], ['S1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { R1: 1000, R2: 1000, LS1: 47 } }],
      star1: { t: '让声音响起来：拿到最大功率的八成以上', ok: r => share(r) >= 0.8, why: r => $t`听筒得到 ${fmt(r.p('LS1'), 'W')}，最多能有 ${fmt(r.p('LS1') / share(r), 'W')}。` },
      star2: { t: '响到顶：最大功率的 99%', ok: r => share(r) >= 0.99, why: r => $t`听筒得到 ${fmt(r.p('LS1'), 'W')}，最多能有 ${fmt(r.p('LS1') / share(r), 'W')}。` },
      star3: {
        t: '先算听筒的电阻，再通电',
        ask: s => $t`R1 是 ${s.R1} Ω，R2 是 ${s.R2} Ω。要让听筒得到最大功率，它该是多大的电阻？`, put: ['LS1'],
        sets: [{ set: { R1: 300, R2: 600 }, good: [200] }, { set: { R1: 1000, R2: 1000 }, good: [500] }, { set: { R1: 150, R2: 300 }, good: [100] }, { set: { R1: 1200, R2: 400 }, good: [300] }],
        ok: r => share(r) >= 0.99, why: r => $t`只拿到最大功率的 ${(share(r) * 100).toFixed(0)}%。从听筒往回看，信号源当成一根线，R1 和 R2 就是并着的。`
      },
      hints: ['电阻太小，电压上不去；电阻太大，电流上不去。功率是两个相乘，中间某处最大。', '从听筒往回看，前面整块电路可以换成一个信号源串一只电阻。这只电阻是 R1 和 R2 并起来：R1 × R2 ÷ (R1 + R2)。', { t: '教程里讲戴维南等效和最大功率的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch5' }],
      demo: v => [[v ? $t('从听筒往回看：1 kΩ 和 1 kΩ 并起来是 500 Ω。') : $t('从听筒往回看：300 Ω 和 600 Ω 并起来是 200 Ω。'), 'sel', 'LS1'], [v ? $t('听筒也选差不多大的 510 Ω，得到的功率就最大。') : $t('听筒也选 200 Ω，得到的功率就最大。'), 'val', 'LS1', v ? 510 : 200]],
      win: '再复杂的一块电路，从外面看就是一个电源串一只电阻。负载和它一样大，得到的功率最大。'
    },
    {
      id: 'c6', t: '一松手就灭的楼道灯',
      story: '楼道里按一下按钮，灯就亮；手一松，马上又黑了，人还在楼梯上。并在灯旁边的电容太小，存不下多少电。',
      size: [26, 16], edit: ['C1'], lamp: 'EL1', line: { v: 6 / Math.E, t: '2.2 V，低于它就看不清路' },
      intro: [{ at: 'K1', t: '按住按钮，灯亮；一松手，马上就黑。' }, { at: 'C1', t: '灯旁边的这只电容，要在松手以后接着供电。' }],
      guide: ({ sel }) => sel === 'C1' ? ['.b-info [type=range]', $t('左右拖，看灯灭得多慢')] : ['C1', $t('点这只电容')],
      base: {
        T: 5, probes: { A: 'EL1.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 8, r: 1, v: 6, name: '电池', lock: 1, left: 1 }, { id: 'K1', k: 'SW', x: 9, y: 4, name: '按钮', lock: 1 }, { id: 'J1', k: 'J', x: 14, y: 4 }, { id: 'C1', k: 'C', x: 14, y: 8, r: 1, v: 470e-6 },
          { id: 'EL1', k: 'BULB', x: 20, y: 8, r: 1, v: 300, name: '楼道灯', lock: 1 }, { id: 'J2', k: 'J', x: 14, y: 12 }, { id: 'G1', k: 'GND', x: 14, y: 13 }],
        wires: [['V1.1', 'K1.1', 1], ['K1.2', 'J1.1', 1], ['J1.1', 'C1.1', 1], ['J1.1', 'EL1.1', 1], ['C1.2', 'J2.1', 1], ['EL1.2', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { EL1: 600, C1: 220e-6 } }],
      star1: { t: '松手以后，灯还能亮 1 秒以上', ok: r => glowFor(r) >= 1, why: r => $t`松手以后只亮了 ${sec(glowFor(r))}。` },
      star2: { t: '正好亮 2 秒，误差不超过 5%', ok: r => near(glowFor(r), 2, 0.05), why: r => $t`现在亮 ${sec(glowFor(r))}。` },
      star3: {
        t: '先算电容，再松手',
        ask: s => $t`灯的电阻是 ${s.EL1} Ω。松手以后要亮 ${s.sec} 秒，电压掉到 2.2 V 才算灭。电容该选多大？（写成 2200u 这样）`, put: ['C1'],
        sets: [{ set: { EL1: 300, sec: 1.5 }, good: [0.005] }, { set: { EL1: 500, sec: 2 }, good: [0.004] }, { set: { EL1: 1000, sec: 1 }, good: [0.001] }, { set: { EL1: 200, sec: 0.5 }, good: [0.0025] }],
        ok: (r, c, s) => near(glowFor(r), s.sec, 0.06), why: r => $t`松手以后亮了 ${sec(glowFor(r))}。6 V 掉到 2.2 V，正好用掉一个时间常数：秒数 = 电阻 × 电容。`
      },
      hints: ['松手以后，电池断开了，灯只能用电容里存的电。电容越大，存得越多，灭得越慢。', '电阻 × 电容 = 时间常数。过一个时间常数，电压掉到原来的 37%，也就是 6 V 掉到 2.2 V。灯是 300 Ω、要 1 秒，算出来约 3300 µF，刚好差一点，选大一档。', { t: '教程里讲电容充电放电的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch6' }],
      demo: v => [[$t('松手以后，灯只靠这只电容供电。它太小了。'), 'sel', 'C1'], [v ? $t('要亮 2 秒：2 ÷ 600 Ω ≈ 3300 µF。') : $t('要亮 2 秒：2 ÷ 300 Ω ≈ 6700 µF，选 6800 µF。'), 'val', 'C1', v ? 0.0033 : 0.0068]],
      win: '电容的电压不能突变，只能慢慢掉。掉得多慢，看电阻乘电容。'
    },
    {
      id: 'c7', t: '一合闸就过亮的信号灯',
      story: '路口的信号灯只要 6 V，电源也正好是 6 V。可是每次合闸，灯都先猛地亮一下，灯丝撑不了几回。线圈和电容在来回倒能量，电压冲过了头。',
      size: [30, 16], edit: ['R1'], lamp: 'EL1', line: { v: 6, t: '6 V' },
      intro: [{ at: 'EL1', t: '每次合闸，信号灯都先猛地亮一下。' }, { at: 'L1', t: '线圈和电容来回倒能量，把电压冲过了 6 V。' }],
      guide: ({ sel }) => sel === 'R1' ? ['.b-info [type=range]', $t('左右拖，看电压冲多高')] : ['R1', $t('点这只电阻')],
      base: {
        T: 0.01, probes: { A: 'EL1.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 8, r: 1, v: 6, name: '电源', lock: 1, left: 1 }, { id: 'K1', k: 'SW', x: 7, y: 4, on: 1, name: '闸刀', lock: 1 }, { id: 'R1', k: 'R', x: 12, y: 4, v: 10 }, { id: 'L1', k: 'L', x: 17, y: 4, v: 0.01, lock: 1 }, { id: 'J1', k: 'J', x: 20, y: 4 },
          { id: 'C1', k: 'C', x: 20, y: 8, r: 1, v: 1e-5, lock: 1, left: 1 }, { id: 'EL1', k: 'BULB', x: 25, y: 8, r: 1, v: 6000, name: '信号灯', lock: 1 }, { id: 'J2', k: 'J', x: 20, y: 12 }, { id: 'G1', k: 'GND', x: 20, y: 13 }],
        wires: [['V1.1', 'K1.1', 1], ['K1.2', 'R1.1', 1], ['R1.2', 'L1.1', 1], ['L1.2', 'J1.1', 1], ['J1.1', 'C1.1', 1], ['J1.1', 'EL1.1', 1], ['C1.2', 'J2.1', 1], ['EL1.2', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { L1: 0.047, C1: 4.7e-6, R1: 22 } }],
      star1: { t: '合闸时不超过 7 V，灯也要正常亮起来', ok: (r, c) => { const q = jump(r, c); return q.max <= 7 && q.w < 40; }, why: (r, c) => { const q = jump(r, c); return q.max > 7 ? $t`合闸时冲到了 ${fmt(q.max, 'V')}。` : $t('不冲了，可是电压爬得太慢，半天亮不起来。电阻小一点。'); } },
      star2: { t: '一点不冲过头，又到得最快', ok: quick, why: (r, c) => { const q = jump(r, c); return q.over > 0.02 ? $t`还是冲过了头，最高 ${fmt(q.max, 'V')}。` : q.t === Infinity ? $t('不冲了，可是电压爬得太慢，半天亮不起来。电阻小一点。') : $t`不冲了，但要 ${fmt(q.t, 's')} 才到位，还能更快。电阻小一点。`; } },
      star3: {
        t: '先算电阻，再合闸',
        ask: s => $t`线圈是 ${fmt(s.L1, 'H')}，电容是 ${fmt(s.C1, 'F')}。要不冲过头，又到得最快，R1 该选多大？`, put: ['R1'],
        sets: [{ set: { L1: 0.01, C1: 4e-6 }, good: [100] }, { set: { L1: 0.1, C1: 1e-5 }, good: [200] }, { set: { L1: 0.047, C1: 4.7e-6 }, good: [200] }, { set: { L1: 0.02, C1: 5e-6 }, good: [126] }],
        ok: quick, why: (r, c) => { const q = jump(r, c); return (q.over > 0.02 ? $t`冲到了 ${fmt(q.max, 'V')}，电阻小了。` : $t`没有冲过头，但是太慢，电阻大了。`) + ' ' + $t('刚刚好的电阻 = 2 × √(电感 ÷ 电容)。'); }
      },
      hints: ['线圈里的电流有惯性：电压到了 6 V，电流还停不下来，继续往电容里灌，就冲过了头。', '电阻能把来回倒的能量耗掉。太小，还会冲；太大，爬得很慢。刚刚好的那个值 = 2 × √(电感 ÷ 电容)。例如 10 mH 配 10 µF，约 63 Ω。', { t: '教程里讲电容和电感来回倒能量的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch7' }],
      demo: v => [[$t('R1 太小，来回倒的能量耗不掉，电压就冲过头。'), 'sel', 'R1'], [v ? $t('刚刚好的值是 2 × √(47 mH ÷ 4.7 µF) = 200 Ω。') : $t('刚刚好的值是 2 × √(10 mH ÷ 10 µF) ≈ 63 Ω，选 62 Ω。'), 'val', 'R1', v ? 200 : 62]],
      win: '电感和电容在一起，会来回倒能量。加上合适的电阻，就能又快又稳地停住。'
    },
    {
      id: 'c8', t: '点不亮的节日灯串',
      story: '节日灯串要 6 V 交流，变压器给的电压却高得多。有人串了一只电容来分掉多余的电压，它不发热。可是选得太小，灯串几乎不亮。',
      size: [25, 16], edit: ['C1'], lamp: 'EL1', rms: true,
      intro: [{ at: 'EL1', t: '节日灯串几乎不亮。' }, { at: 'C1', t: '前面串了一只电容分电压，它选得太小了。' }],
      guide: ({ sel }) => sel === 'C1' ? ['.b-info [type=range]', $t('左右拖，看灯串')] : ['C1', $t('点这只电容')],
      base: {
        probes: { A: 'S1.1', B: 'EL1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 8, r: 1, v: 10 * Math.SQRT2, f0: 50, rs: 0.05, name: '变压器', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 12, y: 4, v: 1e-5 }, { id: 'EL1', k: 'BULB', x: 18, y: 8, r: 1, v: 50, name: '灯串', lock: 1 }, { id: 'G1', k: 'GND', x: 12, y: 12 }],
        wires: [['S1.1', 'C1.1', 1], ['C1.2', 'EL1.1', 1], ['EL1.2', 'G1.1', 1], ['S1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: 12 * Math.SQRT2, EL1: 56, C1: 6.8e-6 } }],
      star1: { t: '让灯串正常亮：5 到 7 V', ok: r => eff(r, 'EL1') >= 5 && eff(r, 'EL1') <= 7, why: r => eff(r, 'EL1') > 7 ? $t`灯串上有 ${fmt(eff(r, 'EL1'), 'V')}，太高了。电容小一点。` : $t`灯串上只有 ${fmt(eff(r, 'EL1'), 'V')}，电容上占了 ${fmt(eff(r, 'C1'), 'V')}。` },
      star2: { t: '正好 6 V，误差不超过 3%', ok: r => near(eff(r, 'EL1'), 6, 0.03), why: r => $t`现在是 ${fmt(eff(r, 'EL1'), 'V')}。` },
      star3: {
        t: '先算电容，再通电',
        ask: s => $t`变压器 ${s.u} V、50 Hz，灯串 ${s.EL1} Ω，要 6 V。电容该选多大？（写成 47u 这样）`, put: ['C1'],
        sets: [{ set: { S1: 12 * Math.SQRT2, u: 12, EL1: 50 }, good: [36.8e-6] }, { set: { S1: 8 * Math.SQRT2, u: 8, EL1: 50 }, good: [72.2e-6] }, { set: { S1: 10 * Math.SQRT2, u: 10, EL1: 100 }, good: [23.9e-6] }, { set: { S1: 12 * Math.SQRT2, u: 12, EL1: 30 }, good: [61.3e-6] }],
        ok: r => near(eff(r, 'EL1'), 6, 0.04), why: r => $t`灯串上是 ${fmt(eff(r, 'EL1'), 'V')}。电容上的电压 = √(变压器² − 6²)，除以灯串的电流就是容抗；电容 = 1 ÷ (314 × 容抗)。`
      },
      hints: ['50 Hz 的交流里，电容也会挡电流，挡的大小叫容抗。电容越大，容抗越小，灯就越亮。', '电容和灯串的电压不是同时到最大，所以不能直接相减。要按直角三角形算：电容的电压 = √(变压器电压² − 6²)。', { t: '教程里讲交流电和相位的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch8' }],
      demo: v => [[v ? $t('灯串要 6 V，电容就要占 √(12² − 6²) ≈ 10.4 V。') : $t('灯串要 6 V，电容就要占 √(10² − 6²) = 8 V。'), 'sel', 'C1'], [v ? $t('电流 6 ÷ 56 ≈ 107 mA，容抗 10.4 ÷ 0.107 ≈ 97 Ω，电容选 33 µF。') : $t('电流 6 ÷ 50 = 120 mA，容抗 8 ÷ 0.12 ≈ 67 Ω，电容选 47 µF。'), 'val', 'C1', v ? 33e-6 : 47e-6]],
      win: '交流里，两段电压不同时到最大，有效值不能直接相加，要按直角三角形算。'
    },
    {
      id: 'c9', t: '发烫的电缆',
      story: '水泵的电机转得好好的，供电的长电缆却发烫。电机的线圈一直和电源来回倒电流，白白占着电缆。旁边那只电容太小，帮不上忙。',
      size: [30, 16], edit: ['C1'], lamp: 'M1', rms: true,
      intro: [{ at: 'R1', t: '电机转得好好的，这根长电缆却发烫。' }, { at: 'M1', t: '电机的线圈一直在和电源来回倒电流。' }, { at: 'C1', t: '这只电容本来能就近供它倒，可惜太小了。' }],
      guide: ({ sel, n }) => sel === 'C1' ? ['.b-info [type=range]', $t('左右拖，看电缆电流怎么变')] : n % 6 < 2 ? ['R1', $t('电缆里的光点越密，它越烫')] : ['C1', $t('点这只电容')],
      base: {
        probes: { A: 'M1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 8, r: 1, v: 24 * Math.SQRT2, f0: 50, rs: 0.05, name: '变压器', lock: 1, left: 1 }, { id: 'R1', k: 'R', kn: '电缆', x: 11, y: 4, v: 1, name: '长电缆', big: 1, lock: 1 }, { id: 'J1', k: 'J', x: 18, y: 4 }, { id: 'C1', k: 'C', x: 18, y: 8, r: 1, v: 4.7e-6, left: 1 },
          { id: 'M1', k: 'MOT', x: 24, y: 8, r: 1, r1: 48, l: 0.1013, name: '水泵', lock: 1 }, { id: 'J2', k: 'J', x: 18, y: 12 }, { id: 'G1', k: 'GND', x: 18, y: 13 }],
        wires: [['S1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'C1.1', 1], ['J1.1', 'M1.1', 1], ['C1.2', 'J2.1', 1], ['M1.2', 'J2.1', 1], ['S1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { M1: { l: 0.0675 }, C1: 1e-5 } }],
      star1: { t: '电机照常转，电缆里的电流降到 0.6 A 以下', ok: r => line(r) < 0.6, why: r => $t`电缆里现在有 ${fmt(line(r), 'A')}，真正干活的只要 0.5 A。` },
      star2: { t: '降到最低：来回倒的电流全都不走电缆', ok: r => pf(r) >= 0.99, why: r => $t`电缆里现在有 ${fmt(line(r), 'A')}，还能再低一点。` },
      star3: {
        t: '先算电容，再通电',
        ask: s => $t`换了一台水泵：线圈来回倒的电流有 ${s.q} A。电压 24 V、50 Hz。电容该选多大，才能让它不走电缆？（写成 47u 这样）`, put: ['C1'],
        sets: [{ set: { M1: { l: 0.0764 }, q: 1 }, good: [133e-6] }, { set: { M1: { l: 0.1528 }, q: 0.5 }, good: [66e-6] }, { set: { M1: { l: 0.0509 }, q: 1.5 }, good: [199e-6] }, { set: { M1: { l: 0.0955 }, q: 0.8 }, good: [106e-6] }],
        ok: r => pf(r) >= 0.985, why: r => $t`电缆里还有 ${fmt(line(r), 'A')}。让电容的电流正好等于来回倒的电流：电容 = 电流 ÷ (314 × 24)。`
      },
      hints: ['电机要两份电流：一份干活，一份给线圈建磁场，来回倒、不耗能。两份都从电缆走，电缆就烫。', '电容也会来回倒电流，节拍和线圈正好相反。并上一只大小合适的，它们就近互相倒，不走电缆。太大也不行，多出来的又会从电缆走。', { t: '教程里讲有功和无功的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch9' }],
      demo: v => [[$t('先看电缆：电流比干活需要的 0.5 A 大得多。'), 'sel', 'R1'], [v ? $t('线圈来回倒的电流约 1.13 A：1.13 ÷ (314 × 24) ≈ 150 µF。') : $t('线圈来回倒的电流约 0.75 A：0.75 ÷ (314 × 24) ≈ 100 µF。'), 'val', 'C1', v ? 150e-6 : 100e-6]],
      win: '来回倒的电流不干活，却照样让电缆发热。在旁边并一只合适的电容，就地倒完。'
    },
    {
      id: 'c10', t: '收不到台的收音机',
      story: '电台正在播音，收音机里却一片安静。天线收到的信号只有 20 mV，要靠线圈和电容合上它的节拍，才能放大。调一调这只电容。',
      size: [29, 16], edit: ['C1'], lamp: 'LS1', lists: { C1: Sim.FARAD24 }, loud: (r, c) => tune(r, c) ** 2,
      intro: [{ at: 'LS1', t: '电台在播音，耳机里却一片安静。' }, { at: 'C1', t: '这只可调电容没调到电台的节拍上。' }],
      guide: ({ sel }) => sel === 'C1' ? ['.b-info [type=range]', $t('慢慢拖，像拧收音机旋钮')] : ['C1', $t('点这只电容')],
      base: {
        probes: { A: 'LS1.1', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 8, r: 1, v: 0.02, f0: 1e6, name: '天线', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 9, y: 4, v: 51, lock: 1 }, { id: 'L1', k: 'L', x: 14, y: 4, v: 115e-6, lock: 1 }, { id: 'J1', k: 'J', x: 18, y: 4 },
          { id: 'C1', k: 'C', kn: '可调电容', x: 18, y: 8, r: 1, v: 470e-12, left: 1 }, { id: 'LS1', k: 'SPK', kn: '耳机', x: 24, y: 8, r: 1, v: 1e6, name: '耳机', lock: 1 }, { id: 'J2', k: 'J', x: 18, y: 12 }, { id: 'G1', k: 'GND', x: 18, y: 13 }],
        wires: [['S1.1', 'R1.1', 1], ['R1.2', 'L1.1', 1], ['L1.2', 'J1.1', 1], ['J1.1', 'C1.1', 1], ['J1.1', 'LS1.1', 1], ['C1.2', 'J2.1', 1], ['LS1.2', 'J2.1', 1], ['S1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: { f0: 6e5 }, L1: 213e-6, C1: 1e-9 } }],
      star1: { t: '让耳机响起来：信号放大到最大时的六成以上', ok: (r, c) => tune(r, c) >= 0.6, why: r => $t`天线来的 20 mV，现在只变成 ${(gainOf(r)).toFixed(1)} 倍。` },
      star2: { t: '正好对准电台：九成七以上', ok: (r, c) => tune(r, c) >= 0.97, why: (r, c) => $t`现在是 ${gainOf(r).toFixed(1)} 倍，对准时能到 ${(gainOf(r) / tune(r, c)).toFixed(1)} 倍。` },
      star3: {
        t: '先算电容，再收听',
        ask: s => $t`换个电台：${fmt(s.f, 'Hz')}，线圈换成 ${fmt(s.L1, 'H')}。电容该选多大？（写成 220p 这样）`, put: ['C1'],
        sets: [{ set: { S1: { f0: 1e6 }, f: 1e6, L1: 1e-4 }, good: [253e-12] }, { set: { S1: { f0: 5e5 }, f: 5e5, L1: 2e-4 }, good: [507e-12] }, { set: { S1: { f0: 8e5 }, f: 8e5, L1: 1.5e-4 }, good: [264e-12] }, { set: { S1: { f0: 1.5e6 }, f: 1.5e6, L1: 1e-4 }, good: [113e-12] }],
        ok: (r, c) => tune(r, c) >= 0.9, why: r => $t`只放大到 ${gainOf(r).toFixed(1)} 倍，没对准。对准时：电容 = 1 ÷ ((6.28 × 频率)² × 电感)。`
      },
      hints: ['线圈挡快的，电容挡慢的。总有一个频率，两边挡得一样多，正好互相抵消。', '对准的时候：电容 = 1 ÷ ((6.28 × 频率)² × 电感)。例如 1 MHz 配 115 µH，约 220 pF；频率低一半，电容要大到 4 倍。', { t: '教程里讲谐振的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch10' }],
      demo: v => [[$t('线圈不动，只调这只电容。'), 'sel', 'C1'], [v ? $t('600 kHz 配 213 µH：调到 330 pF，两边正好抵消。') : $t('1 MHz 配 115 µH：调到 220 pF，两边正好抵消。'), 'val', 'C1', v ? 330e-12 : 220e-12]],
      win: '合上节拍，线圈和电容就互相抵消，小信号能攒出十几倍的电压。收音机就是这样选台的。'
    },
    {
      id: 'c11', t: '一户太亮、两户太暗的楼',
      story: '三层楼各用一相电。今晚一楼的灯亮得吓人，二楼三楼却发暗：楼下那根公共回来的零线松脱了。',
      size: [30, 23], edit: ['R1'], lamp: 'EL2', rms: true, tight: true,
      intro: [{ at: 'EL1', t: '一楼的灯亮得吓人，再这样要烧坏。' }, { at: 'EL2', t: '二楼、三楼却发暗。' }, { at: 'A1', t: '三家公用的零线（教程里叫中线），从这里松脱了。' }],
      guide: ({ c, wire }) => c.wires.some(w => /^A1\.1$/.test(w[0]) || /^A1\.1$/.test(w[1])) ? ['EL1', $t('点一楼的灯，看它上面多少伏')] : wire ? ['J5.1', $t('再点零线的另一头')] : ['A1.1', $t('点这个松开的线头')],
      base: {
        probes: { A: 'S1.1', B: 'S2.1' },
        parts: [{ id: 'S1', k: 'S', x: 8, y: 6, r: 2, v: 230 * Math.SQRT2, f0: 50, rs: 0.1, lim: 20, name: 'A 相', lock: 1 }, { id: 'S2', k: 'S', x: 8, y: 11, r: 2, v: 230 * Math.SQRT2, f0: 50, ph: -120, rs: 0.1, lim: 20, name: 'B 相', lock: 1 }, { id: 'S3', k: 'S', x: 8, y: 16, r: 2, v: 230 * Math.SQRT2, f0: 50, ph: 120, rs: 0.1, lim: 20, name: 'C 相', lock: 1 },
          { id: 'J1', k: 'J', x: 4, y: 11 }, { id: 'J5', k: 'J', x: 4, y: 20 }, { id: 'G1', k: 'GND', x: 4, y: 21 }, { id: 'J3', k: 'J', x: 15, y: 6 }, { id: 'J4', k: 'J', x: 25, y: 6 }, { id: 'J2', k: 'J', x: 27, y: 11 },
          { id: 'R1', k: 'R', kn: '热水器', x: 20, y: 3, v: 2200, name: '一楼热水器', big: 1 }, { id: 'EL1', k: 'BULB', x: 20, y: 6, v: 400, vn: 230, name: '一楼', lock: 1 }, { id: 'EL2', k: 'BULB', x: 20, y: 11, v: 100, vn: 230, name: '二楼', lock: 1 }, { id: 'EL3', k: 'BULB', x: 20, y: 16, v: 100, vn: 230, name: '三楼', lock: 1 },
          { id: 'A1', k: 'A', x: 15, y: 20, name: '零线', lock: 1 }],
        wires: [['S1.1', 'J3.1', 1], ['J3.1', 'EL1.1', 1], ['J3.1', 'R1.1', 1], ['EL1.2', 'J4.1', 1], ['R1.2', 'J4.1', 1], ['J4.1', 'J2.1', 1], ['S2.1', 'EL2.1', 1], ['EL2.2', 'J2.1', 1], ['S3.1', 'EL3.1', 1], ['EL3.2', 'J2.1', 1], ['S1.2', 'J1.1', 1], ['S2.2', 'J1.1', 1], ['S3.2', 'J1.1', 1], ['J1.1', 'J5.1', 1], ['J5.1', 'G1.1', 1], ['J2.1', 'A1.2', 1]]
      },
      variants: [{ set: {} }, { set: { EL1: 300, EL2: 75, EL3: 75, R1: 3300 } }],
      star1: { t: '三层楼的灯都正常亮，谁家多用电都不影响别家', ok: (r, c) => even(r) && steady(c), why: r => even(r) ? $t('现在碰巧一样亮。可是哪家多开一台电器，又会歪掉。还是要把零线接回去。') : $t`一楼 ${fmt(eff(r, 'EL1'), 'V')}，二楼 ${fmt(eff(r, 'EL2'), 'V')}，三楼 ${fmt(eff(r, 'EL3'), 'V')}。都该是 230 V。` },
      star2: { t: '调热水器，让零线里几乎没有电流：0.1 A 以下', ok: (r, c) => even(r) && r.rms(r.waveI('A1')) < 0.1 && steady(c), why: r => $t`零线里现在有 ${fmt(r.rms(r.waveI('A1')), 'A')}。三层用的电越接近，它越小。` },
      star3: {
        t: '先算热水器，再通电',
        ask: s => $t`一楼的灯 ${s.EL1} Ω，二楼、三楼各 ${s.EL2} Ω。一楼再并上多大的热水器，零线里才没有电流？`, put: ['R1'],
        sets: [{ set: { EL1: 300, EL2: 100, EL3: 100 }, good: [150] }, { set: { EL1: 400, EL2: 200, EL3: 200 }, good: [400] }, { set: { EL1: 600, EL2: 150, EL3: 150 }, good: [200] }, { set: { EL1: 250, EL2: 50, EL3: 50 }, good: [62.5] }],
        ok: r => even(r) && r.rms(r.waveI('A1')) < 0.05 * r.rms(r.waveI('EL2')), why: r => $t`零线里还有 ${fmt(r.rms(r.waveI('A1')), 'A')}。三层要一样重：一楼的灯和热水器并起来，要等于二楼的电阻。`
      },
      hints: ['三相电错开三分之一拍，一样重的时候正好互相抵消，零线里没有电流。可是这栋楼一楼用电少，另两层用电多，抵消不掉的那份要靠零线送回去。', '零线一断，三层楼就硬连在一起分电压：用电少的一楼分得多，用电多的分得少。把松开的线头接回左边那根零线上。', { t: '教程里讲三相和零线的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch11' }],
      demo: () => [[$t('把零线松开的一头接回去，三层楼就各用各的电了。'), 'wire', 'A1.1', 'J5.1']],
      win: '零线让三家互不影响。三家用电一样多时，零线里正好没有电流。'
    },
    {
      id: 'c12', t: '山上暗掉的灯塔',
      story: '发电机在山脚，灯塔在山顶，中间是一根又长又细的电线。电压全掉在路上，灯塔几乎不亮。两头各有一台变压器，还没有派上用场。',
      size: [33, 15], edit: ['T1'], lamp: 'EL1', rms: true,
      intro: [{ at: 'EL1', t: '山顶的灯塔几乎不亮。' }, { at: 'R1', t: '电线又长又细，一半电压掉在它身上。' }, { at: 'T1', t: '这头升压，那头降压：两台变压器总是一起调。' }],
      guide: ({ sel }) => sel === 'T1' ? ['.b-info [type=range]', $t('左右拖，看灯塔')] : ['T1', $t('点这台变压器')],
      base: {
        probes: { A: 'S1.1', B: 'T1.3' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 7, r: 1, v: 24 * Math.SQRT2, f0: 50, rs: 0.05, lim: 60, name: '发电机', lock: 1, left: 1 }, { id: 'T1', k: 'TR', x: 10, y: 7, v: 1, up: 1, tie: 'T2', name: '升压' }, { id: 'R1', k: 'R', kn: '电线', x: 16, y: 5, v: 24, name: '长电线', big: 1, lock: 1 }, { id: 'T2', k: 'TR', x: 22, y: 7, v: 1, name: '降压', lock: 1 },
          { id: 'EL1', k: 'BULB', x: 28, y: 7, r: 1, v: 24, vn: 24, name: '灯塔', lock: 1 }, { id: 'G1', k: 'GND', x: 6, y: 11 }, { id: 'G2', k: 'GND', x: 16, y: 11 }, { id: 'G3', k: 'GND', x: 26, y: 11 }],
        wires: [['S1.1', 'T1.1', 1], ['S1.2', 'G1.1', 1], ['T1.2', 'G1.1', 1], ['T1.3', 'R1.1', 1], ['R1.2', 'T2.1', 1], ['T1.4', 'G2.1', 1], ['T2.2', 'G2.1', 1], ['T2.3', 'EL1.1', 1], ['T2.4', 'G3.1', 1], ['EL1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { R1: 40, EL1: 30, T1: 1 } }],
      star1: { t: '让灯塔正常亮：21 V 以上', ok: r => eff(r, 'EL1') >= 21 && eff(r, 'EL1') < 26, why: r => $t`灯塔只有 ${fmt(eff(r, 'EL1'), 'V')}，电线上掉了 ${fmt(eff(r, 'R1'), 'V')}。` },
      star2: { t: '路上只损失 2%，电线上又不超过 300 V', ok: r => lost(r) < 0.02 && eff(r, 'T1') <= 300, why: r => eff(r, 'T1') > 300 ? $t`电线上有 ${fmt(eff(r, 'T1'), 'V')}，太高了，绝缘皮受不了。` : $t`路上还损失 ${(100 * lost(r)).toFixed(1)}%。` },
      star3: {
        t: '先算匝比，再送电',
        ask: s => $t`电线 ${s.R1} Ω，灯塔 ${s.EL1} Ω。路上正好损失 ${s.x}%，升压 1 : n，n 该是多少？`, put: ['T1'],
        sets: [{ set: { R1: 24, EL1: 24, x: 5 }, good: [4.36] }, { set: { R1: 50, EL1: 20, x: 10 }, good: [4.74] }, { set: { R1: 80, EL1: 20, x: 4 }, good: [9.8] }, { set: { R1: 30, EL1: 30, x: 2 }, good: [7] }],
        ok: (r, c, s) => near(100 * lost(r), s.x, 0.15), why: r => $t`路上损失 ${(100 * lost(r)).toFixed(1)}%。隔着降压变压器看，灯塔像是 n² × 电阻；损失的份额 = 电线 ÷ (电线 + n² × 灯塔)。`
      },
      hints: ['送同样多的电，电压高几倍，电流就小几倍。电线发热看电流的平方，所以电压一高，路上就省下来了。', '现在 1 : 1，等于没变。送同样多的电，调到 1 : 3，电线里的电流只要三分之一，路上的发热只有九分之一。', { t: '教程里讲变压器的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch12' }],
      demo: v => [[$t('电线里电流太大，电压都掉在路上了。'), 'sel', 'R1'], [$t('升到 4 倍电压，送同样多的电，电流只要四分之一；到了山顶再降回来。'), 'val', 'T1', 4]],
      win: '远距离送电要用高电压：电压高，电流就小，路上几乎不损失。变压器只认变化的电，所以送的是交流。'
    },
    {
      id: 'c13', t: '刺耳的报站声',
      story: '公交站的报站提示音本来该是一声柔和的“嘟”。芯片只会输出一开一关的方波，里面混着一大堆高音，听着像锯子。',
      size: [27, 15], edit: ['L1', 'C1'], sound: true, lamp: 'LS1', rms: true, lists: { C1: Sim.FARAD24, L1: Sim.HENRY }, rough: r => noise(r) > 0.2, loud: r => Math.min(1, body(r)),
      intro: [{ at: 'LS1', t: '提示音本来该是柔和的一声“嘟”，现在很刺耳。' }, { at: 'S1', t: '芯片只会给方波，里面混着好多高音。' }, { at: 'L1', t: '线圈挡高音，可它太小了。' }],
      guide: ({ sel, n }) => sel === 'L1' ? ['.b-info [type=range]', $t('左右拖，看波形变圆')] : n % 6 < 2 ? ['[data-do=hear]', $t('先听一听有多刺耳')] : ['L1', $t('点这只线圈')],
      base: {
        probes: { A: 'LS1.1', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', kn: '方波', x: 5, y: 8, r: 1, v: 2, f0: 500, sq: 1, rs: 0.05, name: '芯片', lock: 1, left: 1 }, { id: 'L1', k: 'L', x: 11, y: 4, v: 1e-4 }, { id: 'J1', k: 'J', x: 16, y: 4 }, { id: 'C1', k: 'C', x: 16, y: 8, r: 1, v: 1e-6, left: 1 }, { id: 'LS1', k: 'SPK', kn: '喇叭', x: 22, y: 8, r: 1, v: 8, name: '喇叭', lock: 1 }, { id: 'J2', k: 'J', x: 16, y: 12 }, { id: 'G1', k: 'GND', x: 16, y: 13 }],
        wires: [['S1.1', 'L1.1', 1], ['L1.2', 'J1.1', 1], ['J1.1', 'C1.1', 1], ['J1.1', 'LS1.1', 1], ['C1.2', 'J2.1', 1], ['LS1.2', 'J2.1', 1], ['S1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: { f0: 1000 }, L1: 4.7e-5, C1: 4.7e-7 } }],
      star1: { t: '杂音降到 20% 以下，声音还要够响', ok: r => noise(r) < 0.2 && body(r) >= 0.6, why: r => body(r) < 0.6 ? $t`声音只剩 ${pc(body(r))}，线圈太大，连本来的音也挡住了。` : $t`杂音还占 ${pc(noise(r))}。` },
      star2: { t: '再干净：杂音 6% 以下，声音不小于原来的 85%', ok: r => noise(r) < 0.06 && body(r) >= 0.85, why: r => body(r) < 0.85 ? $t`杂音 ${pc(noise(r))}，可是声音只剩 ${pc(body(r))}。` : $t`杂音还占 ${pc(noise(r))}。让电容也帮忙，把剩下的高音引到地。` },
      star3: {
        t: '先算线圈和电容，再听',
        ask: s => $t`提示音 ${fmt(s.f, 'Hz')}，喇叭 ${s.LS1} Ω。要让线圈和电容在这个频率上，挡的力都正好等于喇叭的电阻。L1 和 C1 各选多大？（写成 2.2m、47u 这样）`, put: ['L1', 'C1'],
        sets: [{ set: { S1: { f0: 500 }, f: 500, LS1: 8 }, good: [2.55e-3, 39.8e-6] }, { set: { S1: { f0: 1000 }, f: 1000, LS1: 4 }, good: [0.637e-3, 39.8e-6] }, { set: { S1: { f0: 400 }, f: 400, LS1: 16 }, good: [6.37e-3, 24.9e-6] }, { set: { S1: { f0: 800 }, f: 800, LS1: 8 }, good: [1.59e-3, 24.9e-6] }],
        ok: (r, c, s) => { const w = 6.2832 * s.f, v = id => c.parts.find(p => p.id === id).v; return near(w * v('L1'), s.LS1, 0.12) && near(1 / (w * v('C1')), s.LS1, 0.12); }, why: r => $t`现在杂音 ${pc(noise(r))}，声音 ${pc(body(r))}。线圈挡的力 = 6.28 × 频率 × 电感；电容挡的力 = 1 ÷ (6.28 × 频率 × 电容)。`
      },
      hints: ['方波是好多个正弦叠成的：一个本来的音，加上 3 倍、5 倍、7 倍频率的高音。高音越多，越像锯子。', '线圈对频率越高的音挡得越厉害，加大它，高音先被挡掉。一档一档加，本来的音也明显变小时，就退回一档。', { t: '教程里讲谐波的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch13' }],
      demo: v => [[$t('线圈太小，高音全放过去了。加大它，看波形慢慢变圆。'), 'val', 'L1', v ? 1e-3 : 2.2e-3], [$t('剩下的高音，让电容引到地。'), 'val', 'C1', v ? 2.2e-5 : 4.7e-5]],
      win: '方波里藏着一串正弦。线圈挡住高音，电容把漏过来的引走，剩下的就是一声干净的“嘟”。'
    },
    {
      id: 'cX', boss: 1, t: '整栋楼恢复供电',
      story: '大楼停电抢修，三处一起坏：公共的零线松脱了；地下水泵的电缆发烫；安全出口的应急灯只有一点光。前面学的全用上。',
      size: [34, 27], edit: ['C1', 'T1'], lamp: 'EL1', rms: true, tight: true, lists: { C1: Sim.FARAD24 },
      jobs: [{ at: 'A1', t: '接好零线', ok: (r, c) => tie(c, 'A1.1', 'J5.1') }, { at: 'R1', t: '电缆不发烫', ok: r => pf(r) >= 0.95 }, { at: 'T1', t: '应急灯够亮', ok: (r, c) => near(eff(r, 'EL3'), c.parts.find(p => p.id === 'EL3').vn, 0.1) }],
      intro: [{ at: 'A1', t: '第一处：公共的零线松脱了。' }, { at: 'R1', t: '第二处：水泵的电缆在发烫。' }, { at: 'T1', t: '第三处：应急灯的变压器配错了，灯只有一点光。' }],
      guide: ({ c, sel, wire }) => { const v = id => c.parts.find(p => p.id === id).v; if (!c.wires.some(w => w[0] === 'A1.1' || w[1] === 'A1.1')) return wire ? ['J5.1', $t('再点零线的另一头')] : ['A1.1', $t('点这个松开的线头')]; const z = v('T1') > 30 ? 'T1' : v('C1') < 1e-5 ? 'C1' : null; return z && (sel === z ? ['.b-info [type=range]', z === 'T1' ? $t('左右拖，看应急灯') : $t('左右拖，看电缆电流怎么变')] : [z, $t('还有这里没修')]); },
      base: {
        probes: { A: 'S2.1', B: 'EL3.1' },
        parts: [{ id: 'S1', k: 'S', x: 8, y: 4, r: 2, v: 230 * Math.SQRT2, f0: 50, rs: 0.1, lim: 20, name: 'A 相', lock: 1 }, { id: 'S2', k: 'S', x: 8, y: 11, r: 2, v: 230 * Math.SQRT2, f0: 50, ph: -120, rs: 0.1, lim: 20, name: 'B 相', lock: 1 }, { id: 'S3', k: 'S', x: 8, y: 16, r: 2, v: 230 * Math.SQRT2, f0: 50, ph: 120, rs: 0.1, lim: 20, name: 'C 相', lock: 1 },
          { id: 'J1', k: 'J', x: 4, y: 11 }, { id: 'J5', k: 'J', x: 4, y: 24 }, { id: 'G1', k: 'GND', x: 4, y: 25 }, { id: 'EL1', k: 'BULB', x: 23, y: 4, v: 100, vn: 230, name: '楼道灯', lock: 1 }, { id: 'R1', k: 'R', kn: '电缆', x: 14, y: 11, v: 4, name: '电缆', big: 1, lock: 1 },
          { id: 'J3', k: 'J', x: 19, y: 11 }, { id: 'J4', k: 'J', x: 27, y: 11 }, { id: 'C1', k: 'C', x: 23, y: 8, v: 3.3e-6 }, { id: 'M1', k: 'MOT', x: 23, y: 11, r1: 100, l: 0.32, name: '水泵', lock: 1 }, { id: 'J2', k: 'J', x: 31, y: 11 },
          { id: 'T1', k: 'TR', x: 17, y: 18, v: 40, name: '变压器' }, { id: 'EL3', k: 'BULB', x: 24, y: 18, r: 1, v: 12, vn: 12, name: '应急灯', lock: 1 }, { id: 'G2', k: 'GND', x: 21, y: 21 }, { id: 'J6', k: 'J', x: 15, y: 24 }, { id: 'A1', k: 'A', x: 10, y: 24, name: '零线', lock: 1 }],
        wires: [['S1.1', 'EL1.1', 1], ['EL1.2', 'J2.1', 1], ['S2.1', 'R1.1', 1], ['R1.2', 'J3.1', 1], ['J3.1', 'M1.1', 1], ['J3.1', 'C1.1', 1], ['M1.2', 'J4.1', 1], ['C1.2', 'J4.1', 1], ['J4.1', 'J2.1', 1], ['S3.1', 'T1.1', 1], ['T1.2', 'J6.1', 1], ['J6.1', 'A1.2', 1], ['J6.1', 'J2.1', 1], ['T1.3', 'EL3.1', 1], ['EL3.2', 'G2.1', 1], ['T1.4', 'G2.1', 1], ['S1.2', 'J1.1', 1], ['S2.2', 'J1.1', 1], ['S3.2', 'J1.1', 1], ['J1.1', 'J5.1', 1], ['J5.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { M1: { l: 0.47 }, EL3: { vn: 15 }, C1: 2.2e-6, T1: 50 } }],
      star1: { t: '三处都修好：零线、水泵电缆、应急灯', ok: (r, c) => !todo(r, c, 0.1, 0.95).length, why: (r, c) => $t`还差：${todo(r, c, 0.1, 0.95).join($t('；'))}。` },
      star2: { t: '调到位：应急灯误差 3% 以内，电缆里没有白跑的电流', ok: (r, c) => !todo(r, c, 0.03, 0.99).length, why: (r, c) => $t`还差：${todo(r, c, 0.03, 0.99).join($t('；'))}。` },
      star3: {
        t: '先算电容和匝比，再送电',
        ask: s => $t`换了设备：水泵来回倒的电流 ${s.q} A，它两端约 221 V、50 Hz；应急灯要 ${s.EL3.vn} V，进线 230 V。C1 选多大？变压器 n : 1，n 是多少？（C1 写成 33u 这样）`, put: ['C1', 'T1'],
        sets: [{ set: { M1: { l: 0.4397 }, q: 1.6, EL3: { vn: 24, v: 24 } }, good: [23e-6, 9.58] }, { set: { M1: { l: 0.2814 }, q: 2.5, EL3: { vn: 12, v: 12 } }, good: [36e-6, 19.2] }, { set: { M1: { l: 0.3517 }, q: 2, EL3: { vn: 36, v: 48 } }, good: [28.8e-6, 6.39] }, { set: { M1: { l: 0.5863 }, q: 1.2, EL3: { vn: 6, v: 6 } }, good: [17.3e-6, 38.3] }],
        ok: (r, c) => !todo(r, c, 0.04, 0.985).length, why: (r, c) => $t`还差：${todo(r, c, 0.04, 0.985).join($t('；'))}。电容 = 电流 ÷ (314 × 221)，匝比 = 230 ÷ 应急灯的电压。`
      },
      hints: ['一处一处来，先接零线。零线不接好，三相互相拉扯，别处的读数都不准。', '匝比 = 230 ÷ 应急灯要的电压，点一下应急灯就看得到。水泵的线圈在来回倒电流，给它并上一只电容，调到电缆里的电流最小。', { t: '教程里讲三相的那一章。水泵看第 9 章，变压器看第 12 章。', go: C1 + '#ch11' }],
      demo: v => [[$t('先接零线。'), 'wire', 'A1.1', 'J5.1'], v ? [$t('230 ÷ 15 ≈ 15，变压器选 15 : 1。'), 'val', 'T1', 15] : [$t('230 ÷ 12 ≈ 19，变压器选 19 : 1。'), 'val', 'T1', 19], v ? [$t('水泵来回倒约 1.5 A：1.5 ÷ (314 × 221) ≈ 22 µF。'), 'val', 'C1', 2.2e-5] : [$t('水泵来回倒约 2.2 A：2.2 ÷ (314 × 221) ≈ 32 µF，选 33 µF。'), 'val', 'C1', 3.3e-5]],
      win: '零线让三相互不影响，电容让电缆只送干活的电流，变压器给每盏灯配好电压。整栋楼都亮了。'
    },
    {
      id: 'a1', t: '修完就不亮的尾灯',
      story: '共享单车的尾灯不亮了。电池和灯都是好的，修车的人只拆过一只二极管，又装了回去。',
      size: [24, 14], edit: ['R1'], turn: ['D1'], lamp: 'D2',
      intro: [{ at: 'D2', t: '修完车，尾灯反而不亮了。' }, { at: 'D1', t: '他只拆过这只二极管，又装了回去。' }],
      guide: ({ c, sel }) => c.parts.find(p => p.id === 'D1').rev ? (sel === 'D1' ? ['.b-info [data-do=turn]', $t('翻个面试试')] : ['D1', $t('点这只二极管')]) : null,
      base: {
        parts: [{ id: 'V1', k: 'V', x: 4, y: 7, r: 1, v: 9, name: '电池', lock: 1 }, { id: 'D1', k: 'D', x: 9, y: 3 }, { id: 'R1', k: 'R', x: 15, y: 3, v: 1000 }, { id: 'D2', k: 'LED', x: 20, y: 7, r: 1, name: '尾灯', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 11 }],
        wires: [['V1.1', 'D1.1', 1], ['D1.2', 'R1.1', 1], ['R1.2', 'D2.1', 1], ['D2.2', 'G1.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: { rev: ['D1'] } }, { set: { V1: 12, R1: 1500, rev: ['D1'] } }],
      star1: { t: '让尾灯亮起来，又不烧坏', ok: r => r.i('D2') >= 0.005 && r.i('D2') <= 0.02, why: (r, c) => c.parts.find(p => p.id === 'D1').rev ? $t('一点电流都没有。二极管的箭头朝哪边，电流才能往哪边走。') : r.i('D2') > 0.02 ? $t`现在有 ${fmt(r.i('D2'), 'A')}，太亮了，灯撑不久。电阻大一点。` : $t`现在只有 ${fmt(r.i('D2'), 'A')}，灯很暗。` },
      star2: { t: '把电流调到 10 mA，误差不超过 5%', ok: r => near(r.i('D2'), 0.01, 0.05), why: r => $t`现在是 ${fmt(r.i('D2'), 'A')}。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`电池换成 ${s.V1} V，尾灯要 10 mA。尾灯占掉约 2 V，二极管还要占掉约 0.7 V。电阻该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 6 }, good: [330] }, { set: { V1: 12 }, good: [930] }, { set: { V1: 24 }, good: [2130] }, { set: { V1: 5 }, good: [230] }],
        ok: r => near(r.i('D2'), 0.01, 0.06), why: r => $t`通电以后是 ${fmt(r.i('D2'), 'A')}。电池电压先减 2 V，再减 0.7 V，剩下的除以 10 mA。`
      },
      hints: ['点开二极管看电流：是 0。它的箭头指向电池，电流被挡住了。', '翻个面以后，点开二极管看两端电压：约 0.7 V。这是它收的过路费，算电阻时要一起减掉。', { t: '教程里讲 PN 结的那一章，看完关掉那一页就能接着修。', go: A + '#ch1' }],
      demo: v => [[$t('二极管的箭头指向电池，电流过不去。翻个面。'), 'turn', 'D1'], [v ? $t('12 − 2 − 0.7 = 9.3 V，除以 10 mA 约 910 Ω。') : $t('9 − 2 − 0.7 = 6.3 V，除以 10 mA 约 620 Ω。'), 'val', 'R1', v ? 910 : 620]],
      win: '二极管只让电流朝一个方向走，过一次约占 0.7 V。电池装反了，它就把电挡在外面，保住后面的灯。'
    },
    {
      id: 'a2', t: '叫不醒的路障灯',
      story: '施工路障上的灯由一块小控制板来开。控制板已经发出 5 V，灯却只有一点红。它的力气太小，要靠三极管帮忙，三极管却没吃饱。',
      size: [24, 20], edit: ['RB'], lamp: 'EL1',
      intro: [{ at: 'EL1', t: '控制板已经说“开”，灯却没亮起来。' }, { at: 'RB', t: '控制板的电流从这只电阻走进三极管，太少了。' }],
      guide: ({ sel }) => sel === 'RB' ? ['.b-info [type=range]', $t('左右拖，看灯')] : ['RB', $t('点这只电阻')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 4, y: 14, r: 1, v: 5, name: '控制板', lock: 1 }, { id: 'RB', k: 'R', x: 10, y: 12, v: 47000 }, { id: 'Q1', k: 'NPN', x: 16, y: 12, v: 100, lock: 1 }, { id: 'VCC1', k: 'PWR', x: 17, y: 3, v: 12, name: '电源', lock: 1 },
          { id: 'EL1', k: 'BULB', x: 17, y: 6, r: 1, v: 120, vn: 12, name: '路障灯', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 17 }, { id: 'G2', k: 'GND', x: 17, y: 17 }],
        wires: [['V1.1', 'RB.1', 1], ['RB.2', 'Q1.b', 1], ['VCC1.1', 'EL1.1', 1], ['EL1.2', 'Q1.c', 1], ['Q1.e', 'G2.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { EL1: 200, RB: 100000 } }],
      star1: { t: '让灯全亮：灯上有 11.5 V 以上', ok: r => r.u('EL1') >= 11.5, why: r => $t`灯上只有 ${fmt(r.u('EL1'), 'V')}。基极电流 ${fmt(r.i('RB'), 'A')}，放大 100 倍还不够灯用。` },
      star2: { t: '换一只 β 只有 50 的管子也全亮，控制板出的电流不超过 3 mA', ok: (r, c) => r.i('RB') <= 0.003 && lampAt(c, 50) >= 11.5, why: (r, c) => r.i('RB') > 0.003 ? $t`控制板要出 ${fmt(r.i('RB'), 'A')}，太费力了。电阻大一点。` : $t`换上 β 只有 50 的管子，灯上只剩 ${fmt(lampAt(c, 50), 'V')}。基极电流再多给一点。` },
      star3: {
        t: '先算基极电阻，再通电',
        ask: s => $t`灯亮时要 ${s.ma} mA，控制板给 ${s.V1} V，基极占掉 0.7 V，β 是 100。基极电流给到刚好够用的 2 倍。电阻选多大？`, put: ['RB'],
        sets: [{ set: { EL1: 120, V1: 3.3, ma: 100 }, good: [1300] }, { set: { EL1: 240, V1: 5, ma: 50 }, good: [4300] }, { set: { EL1: 600, V1: 3.3, ma: 20 }, good: [6500] }, { set: { EL1: 150, V1: 5, ma: 80 }, good: [2690] }],
        ok: (r, c, s) => r.u('EL1') >= 11.5 && near(r.i('RB'), s.ma * 2e-5, 0.08), why: (r, c, s) => $t`基极电流是 ${fmt(r.i('RB'), 'A')}，要的是 ${s.ma} ÷ 100 × 2 = ${+(s.ma / 50).toFixed(2)} mA。电阻 = 剩下的电压 ÷ 这个电流。`
      },
      hints: ['三极管用基极的小电流管住集电极的大电流，大约管 100 倍。灯全亮最多要 100 mA，基极给到 1 mA 以上才稳。', '控制板 5 V，基极占掉约 0.7 V，剩 4.3 V 在电阻上。4.3 V ÷ 1 mA = 4.3 kΩ，比这再小一点才稳。', { t: '教程里讲三极管的那一章，看完关掉那一页就能接着修。', go: A + '#ch2' }],
      demo: v => [[$t('基极电流太小，三极管只开了一条缝。'), 'sel', 'RB'], [v ? $t('灯要 60 mA，β 按 50 算，基极要 1.2 mA，多给一点：4.3 V ÷ 1.6 mA ≈ 2.7 kΩ。') : $t('灯要 100 mA，β 按 50 算，基极要 2 mA，多给一点：4.3 V ÷ 2.4 mA ≈ 1.8 kΩ。'), 'val', 'RB', v ? 2700 : 1800]],
      win: '小电流管住大电流：控制板只出 2 mA 多，就开得动几十到一百毫安的灯。当开关用时，基极电流要多给一些。'
    },
    {
      id: 'a3', t: '车库里的省电灯',
      story: '车库的灯改用 MOS 管来开。它的栅极要够高的电压才肯打开，现在分到的电压太低，灯一点也不亮。',
      size: [24, 21], edit: ['R2'], lamp: 'EL1',
      intro: [{ at: 'EL1', t: '车库的灯一点也不亮。' }, { at: 'R2', t: '两只电阻分出电压去开管子，这只太小，分到的太低。' }],
      guide: ({ sel }) => sel === 'R2' ? ['.b-info [type=range]', $t('左右拖，看灯')] : ['R2', $t('点这只电阻')],
      base: {
        parts: [{ id: 'VCC1', k: 'PWR', x: 9, y: 3, v: 24, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 9, y: 6, r: 1, v: 1e6, lock: 1, left: 1 }, { id: 'J1', k: 'J', x: 9, y: 11 }, { id: 'R2', k: 'R', x: 9, y: 15, r: 1, v: 100000, left: 1 }, { id: 'G1', k: 'GND', x: 9, y: 18 },
          { id: 'M1', k: 'NMOS', x: 16, y: 11, v: 3, kk: 0.05, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 17, y: 3, v: 24, name: '电源', lock: 1 }, { id: 'EL1', k: 'BULB', x: 17, y: 6, r: 1, v: 240, vn: 24, name: '车库灯', lock: 1 }, { id: 'G2', k: 'GND', x: 17, y: 16 }],
        wires: [['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'G1.1', 1], ['J1.1', 'M1.g', 1], ['VCC2.1', 'EL1.1', 1], ['EL1.2', 'M1.d', 1], ['M1.s', 'G2.1', 1]]
      },
      variants: [{ set: {} }, { set: { R1: 470000, R2: 51000 } }],
      star1: { t: '让灯全亮，栅极又不超过 20 V', ok: r => r.u('EL1') >= 23 && r.v('M1.g') <= 20, why: r => r.v('M1.g') > 20 ? $t`栅极有 ${fmt(r.v('M1.g'), 'V')}，超过 20 V 会击穿。` : r.v('M1.g') <= 3 ? $t`栅极只有 ${fmt(r.v('M1.g'), 'V')}，没过 3 V 的门槛，管子一点也不开。` : $t`栅极有 ${fmt(r.v('M1.g'), 'V')}，刚过门槛，灯上只有 ${fmt(r.u('EL1'), 'V')}。` },
      star2: { t: '把栅极调到 10 V，误差不超过 5%', ok: r => near(r.v('M1.g'), 10, 0.05), why: r => $t`现在栅极是 ${fmt(r.v('M1.g'), 'V')}。` },
      star3: {
        t: '先算分压电阻，再通电',
        ask: s => $t`电源 24 V，上面的 R1 是 ${fmt(s.R1, 'Ω')}。要让栅极正好得到 ${s.want} V，下面的 R2 选多大？`, put: ['R2'],
        sets: [{ set: { R1: 1e6, want: 8 }, good: [500000] }, { set: { R1: 470000, want: 12 }, good: [470000] }, { set: { R1: 1e6, want: 6 }, good: [333000] }, { set: { R1: 300000, want: 9 }, good: [180000] }],
        ok: (r, c, s) => near(r.v('M1.g'), s.want, 0.05), why: (r, c, s) => $t`通电以后栅极是 ${fmt(r.v('M1.g'), 'V')}。R1 上要留 ${24 - s.want} V，R2 上要有 ${s.want} V，两只电阻的比就是这两个电压的比。`
      },
      hints: ['R1 和 R2 把 24 V 分开，R2 分到的就是栅极电压。R2 越大，分到的越多。', '栅极几乎不取电流，所以两只电阻可以大到上百万欧，从电源里只漏走几十微安。门槛是 3 V，要全开得再高几伏，10 V 左右正合适。', { t: '教程里讲 MOS 管的那一章，看完关掉那一页就能接着修。', go: A + '#ch3' }],
      demo: v => [[$t('栅极电压没过 3 V 的门槛，管子关着。'), 'sel', 'R2'], [v ? $t('要 10 V：470 kΩ × 10 ÷ 14 ≈ 330 kΩ。') : $t('要 10 V：1 MΩ × 10 ÷ 14 ≈ 714 kΩ，选 680 kΩ。'), 'val', 'R2', v ? 330000 : 680000]],
      win: 'MOS 管看的是栅极电压：过了门槛才开，再高几伏才全开。栅极几乎不取电流，所以特别省电。'
    },
    {
      id: 'a4', t: '破了音的助听器',
      story: '助听器里只有一只三极管在放大。声音是大了，却又破又闷。三极管的基极电流给得太多，它被压在最低处，动弹不得。',
      size: [31, 20], edit: ['RB'], sound: true, lamp: 'LS1', rough: r => ear(r).thd > 0.08, loud: r => ear(r).thd > 0.08 ? 0.3 : Math.min(1, ear(r).k / 160),
      intro: [{ at: 'LS1', t: '声音是大了，却又破又闷。' }, { at: 'RB', t: '这只电阻决定三极管停在多高。' }],
      guide: ({ sel }) => sel === 'RB' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['RB', $t('点这只电阻')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 14, r: 1, v: 0.005, f0: 1000, name: '话筒', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 8, y: 12, v: 1e-5, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 12 }, { id: 'VCC1', k: 'PWR', x: 12, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'RB', k: 'R', x: 12, y: 7, r: 1, v: 220000, left: 1 },
          { id: 'Q1', k: 'NPN', x: 17, y: 12, v: 100, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 18, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'RC', k: 'R', x: 18, y: 6, r: 1, v: 5100, lock: 1 }, { id: 'J2', k: 'J', x: 18, y: 9 }, { id: 'C2', k: 'C', x: 23, y: 9, v: 1e-5, lock: 1 },
          { id: 'LS1', k: 'SPK', x: 27, y: 13, r: 1, v: 10000, name: '耳塞', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 4, y: 17 }, { id: 'G2', k: 'GND', x: 18, y: 17 }, { id: 'G3', k: 'GND', x: 27, y: 17 }],
        wires: [['S1.1', 'C1.1', 1], ['C1.2', 'J1.1', 1], ['VCC1.1', 'RB.1', 1], ['RB.2', 'J1.1', 1], ['J1.1', 'Q1.b', 1], ['VCC2.1', 'RC.1', 1], ['RC.2', 'J2.1', 1], ['J2.1', 'Q1.c', 1], ['J2.1', 'C2.1', 1], ['C2.2', 'LS1.1', 1], ['LS1.2', 'G3.1', 1], ['Q1.e', 'G2.1', 1], ['S1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { Q1: 200, RB: 390000 } }],
      star1: { t: '让声音干净，还要放大 80 倍以上', ok: r => ear(r).thd < 0.08 && ear(r).k >= 80, why: r => ear(r).thd >= 0.08 ? $t`波形被压扁了。三极管停在 ${fmt(r.v('Q1.c'), 'V')}，再往下就没有地方了。` : $t`声音干净，但只放大了 ${ear(r).k.toFixed(0)} 倍。三极管的电流太小，放大也跟着小。` },
      star2: { t: '让三极管停在正中间：6 V，误差不超过 10%', ok: r => ear(r).thd < 0.08 && near(r.v('Q1.c'), 6, 0.1), why: r => $t`现在停在 ${fmt(r.v('Q1.c'), 'V')}。` },
      star3: {
        t: '先算基极电阻，再通电',
        ask: s => $t`三极管的 β 是 ${s.Q1}，RC 是 ${fmt(s.RC, 'Ω')}，电源 12 V。要停在 6 V，RB 选多大？`, put: ['RB'],
        sets: [{ set: { Q1: 100, RC: 3000 }, good: [565000] }, { set: { Q1: 200, RC: 5100 }, good: [1920000] }, { set: { Q1: 150, RC: 3000 }, good: [848000] }, { set: { Q1: 100, RC: 2000 }, good: [377000] }],
        ok: r => ear(r).thd < 0.08 && near(r.v('Q1.c'), 6, 0.1), why: r => $t`通电以后停在 ${fmt(r.v('Q1.c'), 'V')}。先算 RC 上 6 V 要多大电流，除以 β 就是基极电流；RB 上有 11.3 V，再除一次。`
      },
      hints: ['没有声音的时候，三极管要停在中间，信号才能上下都晃得开。现在它停在 1 V 以下，往下一晃就到底了。', 'RB 越大，基极电流越小，三极管停得越高。6 V ÷ RC 是集电极电流，再除以 β 是基极电流；RB = 11.3 V ÷ 基极电流。β = 100 约 1 MΩ，β = 200 约 2 MΩ。', { t: '教程里讲共射放大电路的那一章，看完关掉那一页就能接着修。', go: A + '#ch4' }],
      demo: v => [[$t('看这只电阻：太小了，基极电流太多，三极管压到了底。'), 'sel', 'RB'], [v ? $t('β 是 200，基极只要 5.9 µA：11.3 V ÷ 5.9 µA ≈ 1.9 MΩ，选 2 MΩ。') : $t('基极要 11.8 µA：11.3 V ÷ 11.8 µA ≈ 1 MΩ。'), 'val', 'RB', v ? 2e6 : 1e6]],
      win: '先把三极管垫到中间，信号再在上面轻轻晃。几毫伏进去，几百毫伏出来，上下都不碰边。'
    },
    {
      id: 'a5', t: '换只管子就破音',
      story: '校园广播的三极管坏了，换一只同型号的，声音却破了。两只管子的 β 差了 3 倍，这在同型号里很常见。让电路不再挑管子。',
      size: [32, 25], edit: ['R1', 'R2'], sound: true, lamp: 'LS1', rough: r => ear(r).thd > 0.08, loud: r => ear(r).thd > 0.08 ? 0.3 : Math.min(1, ear(r).k / 150),
      alt: { id: 'Q1', list: [100, 300], t: ['换上 β = 300 的管子', '换回 β = 100 的管子'] },
      intro: [{ at: 'Q1', t: '同型号的管子，β 从 100 变成 300，声音就破了。' }, { at: 'R2', t: '这两只电阻要把基极电压牢牢定住，现在太大，定不住。' }],
      guide: ({ c, sel, n }) => sel === 'R1' || sel === 'R2' ? ['.b-info [type=range]', $t('调小一些，看波形')] : c.parts.find(p => p.id === 'R1').v > 3e5 ? ['R1', $t('先点这只')] : c.parts.find(p => p.id === 'R2').v > 1e5 ? ['R2', $t('再点这只')] : null,
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 15, r: 1, v: 0.005, f0: 1000, name: '话筒', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 8, y: 13, v: 1e-5, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 13 }, { id: 'VCC1', k: 'PWR', x: 12, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 12, y: 7, r: 1, v: 1e6, left: 1 }, { id: 'R2', k: 'R', x: 12, y: 18, r: 1, v: 1e6, left: 1 },
          { id: 'Q1', k: 'NPN', x: 17, y: 13, v: 300, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 18, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'RC', k: 'R', x: 18, y: 6, r: 1, v: 5100, lock: 1 }, { id: 'J2', k: 'J', x: 18, y: 9 }, { id: 'J3', k: 'J', x: 18, y: 16 }, { id: 'RE', k: 'R', x: 18, y: 19, r: 1, v: 1000, lock: 1 }, { id: 'CE', k: 'C', x: 23, y: 19, r: 1, v: 1e-4, lock: 1 },
          { id: 'C2', k: 'C', x: 23, y: 9, v: 1e-5, lock: 1 }, { id: 'LS1', k: 'SPK', x: 28, y: 13, r: 1, v: 10000, name: '音箱', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 4, y: 22 }, { id: 'G2', k: 'GND', x: 12, y: 22 }, { id: 'G3', k: 'GND', x: 18, y: 22 }, { id: 'G4', k: 'GND', x: 23, y: 22 }, { id: 'G5', k: 'GND', x: 28, y: 22 }],
        wires: [['S1.1', 'C1.1', 1], ['C1.2', 'J1.1', 1], ['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'G2.1', 1], ['J1.1', 'Q1.b', 1], ['VCC2.1', 'RC.1', 1], ['RC.2', 'J2.1', 1], ['J2.1', 'Q1.c', 1], ['J2.1', 'C2.1', 1], ['C2.2', 'LS1.1', 1], ['LS1.2', 'G5.1', 1], ['Q1.e', 'J3.1', 1], ['J3.1', 'RE.1', 1], ['J3.1', 'CE.1', 1], ['RE.2', 'G3.1', 1], ['CE.2', 'G4.1', 1], ['S1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { RC: 6200, RE: 1200, R1: 820000 } }],
      star1: { t: 'β 是 100 还是 300，声音都干净', ok: (r, c) => tubes(c).every(q => q.ok), why: (r, c) => { const q = tubes(c).find(x => !x.ok); return q.thd >= 0.08 ? $t`装 β = ${q.b} 的管子时，波形被压扁了：三极管上只剩 ${fmt(q.u, 'V')}。` : $t`装 β = ${q.b} 的管子时，只放大 ${q.k.toFixed(0)} 倍，太小了。`; } },
      star2: { t: '换管子前后，三极管上的电压相差不到 0.5 V', ok: (r, c) => { const q = tubes(c); return q.every(x => x.ok) && Math.abs(q[0].u - q[1].u) < 0.5; }, why: (r, c) => { const q = tubes(c); return q.every(x => x.ok) ? $t`现在一只是 ${fmt(q[0].u, 'V')}，另一只是 ${fmt(q[1].u, 'V')}。两只电阻一起再小一些，比例不变。` : $t('先让两只管子的声音都干净。'); } },
      star3: {
        t: '先算分压电阻，再通电',
        ask: s => $t`R1 是 ${fmt(s.R1, 'Ω')}，RE 是 ${fmt(s.RE, 'Ω')}，电源 12 V。要让发射极电流是 1 mA，R2 选多大？（基极比发射极高 0.65 V，基极电流先不算）`, put: ['R2'],
        sets: [{ set: { R1: 51000, RE: 1000, Q1: 300 }, good: [8130] }, { set: { R1: 39000, RE: 1500, Q1: 300 }, good: [8520] }, { set: { R1: 30000, RE: 1000, Q1: 300 }, good: [4780] }],
        ok: (r, c, s) => near(r.i('RE'), 0.001, 0.08), why: r => $t`通电以后是 ${fmt(r.i('RE'), 'A')}。先算 RE 上的电压，加 0.65 V 就是基极电压，再按分压算 R2。`
      },
      hints: ['用工具栏上的按钮换管子，看波形怎么变。β 大的那只，基极一点点电流就让它压到底。', '两只电阻上的电流要比基极电流大得多，基极电压才不受管子影响。R1、R2 都降到几万欧以下，让基极停在 2 V 左右，例如 51 kΩ 和 10 kΩ。', { t: '教程里讲 Q 点稳定的那一章，看完关掉那一页就能接着修。', go: A + '#ch5' }],
      demo: v => [[$t('上面这只先降到 51 kΩ，让分压的电流比基极电流大得多。'), 'val', 'R1', 51000], [v ? $t('下面这只取 9.1 kΩ：基极约 1.8 V，发射极约 1.2 V。') : $t('下面这只取 10 kΩ：基极约 2 V，发射极约 1.3 V。'), 'val', 'R2', v ? 9100 : 10000]],
      win: '分压定住基极，发射极电阻自动往回拉：电流想变大，发射极就抬高，基极多出的那点电压就变小。换管子、变温度都不怕。'
    },
    {
      id: 'a6', t: '推不动耳机的点唱机',
      story: '老点唱机的声音出不来：耳机没有接上。点唱机自己的内阻有 4.7 kΩ，推不动只有一两百欧的耳机。旁边有一只三极管，正好出力。给耳机找一个对的接点。',
      size: [36, 24], edit: ['RE'], sound: true, lamp: 'LS1', rough: r => out(r).thd > 0.05, loud: r => Math.min(1, out(r).amp / 0.6),
      intro: [{ at: 'LS1', t: '耳机里没有声音。' }, { at: 'C2.1', t: '这一头空着。接到哪里，耳机才响？' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点一根线，听听响不响')] : c.wires.some(w => w[0] === 'C2.1' || w[1] === 'C2.1') ? null : ['C2.1', $t('点这只空脚')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 6, y: 14, r: 1, v: 1, f0: 1000, rs: 4700, name: '点唱机', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 11, y: 12, v: 1e-5, lock: 1 }, { id: 'J1', k: 'J', x: 16, y: 12 }, { id: 'VCC1', k: 'PWR', x: 16, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 16, y: 7, r: 1, v: 47000, lock: 1, left: 1 }, { id: 'R2', k: 'R', x: 16, y: 17, r: 1, v: 47000, lock: 1, left: 1 },
          { id: 'Q1', k: 'NPN', x: 21, y: 12, v: 200, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 22, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'RE', k: 'R', x: 22, y: 18, r: 1, v: 1000 }, { id: 'C2', k: 'C', x: 29, y: 14, v: 0.001, lock: 1 }, { id: 'LS1', k: 'SPK', x: 33, y: 18, r: 1, v: 100, name: '耳机', lock: 1, left: 1 },
          { id: 'G1', k: 'GND', x: 6, y: 21 }, { id: 'G2', k: 'GND', x: 16, y: 21 }, { id: 'G3', k: 'GND', x: 22, y: 21 }, { id: 'G4', k: 'GND', x: 33, y: 21 }],
        wires: [['S1.1', 'C1.1', 1], ['C1.2', 'J1.1', 1], ['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'G2.1', 1], ['J1.1', 'Q1.b', 1], ['VCC2.1', 'Q1.c', 1], ['Q1.e', 'RE.1', 1], ['RE.2', 'G3.1', 1], ['C2.2', 'LS1.1', 1], ['LS1.2', 'G4.1', 1], ['S1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { LS1: 150, RE: 1500 } }],
      star1: { t: '让耳机得到信号的四成以上', ok: r => out(r).amp >= 0.4, why: r => out(r).amp < 1e-3 ? $t('耳机里还没有声音。') : $t`点唱机给 1 V，耳机只得到 ${fmt(out(r).amp, 'V')}。耳机太重，把这一点的电压拉下来了。` },
      star2: { t: '去掉破音，RE 里的电流不超过 10 mA', ok: r => out(r).amp >= 0.4 && out(r).thd < 0.02 && r.i('RE') <= 0.01, why: r => r.i('RE') > 0.01 ? $t`RE 里有 ${fmt(r.i('RE'), 'A')}，太费电了。` : out(r).amp < 0.4 ? $t('先让耳机响起来。') : $t`波形往下的那一半被削平了。RE 里平时只有 ${fmt(r.i('RE'), 'A')}，还要再多一点。` },
      star3: {
        t: '先算发射极电阻，再通电',
        ask: s => $t`耳机是 ${s.LS1} Ω，最响时要 ${s.ma} mA。发射极平时约 4.5 V。RE 里的电流取最响时的 1.5 倍，RE 选多大？`, put: ['RE'],
        sets: [{ set: { LS1: 100, ma: 6.5 }, good: [460] }, { set: { LS1: 220, ma: 3.3 }, good: [910] }, { set: { LS1: 150, ma: 4.7 }, good: [640] }],
        ok: (r, c, s) => out(r).thd < 0.05 && near(r.i('RE'), s.ma * 1.5e-3, 0.12), why: (r, c, s) => $t`通电以后 RE 里是 ${fmt(r.i('RE'), 'A')}，要的是 ${+(s.ma * 1.5).toFixed(2)} mA。电阻 = 发射极电压 ÷ 这个电流。`
      },
      hints: ['空脚可以接到好几个地方，都试一试，用“撤销”拿掉再换。看看哪里接上耳机以后，电压不会塌下去。', '发射极跟着基极走，电压差不多，却能给出大得多的电流。耳机接在发射极上。', { t: '教程里讲三种组态的那一章，看完关掉那一页就能接着修。', go: A + '#ch6' }],
      demo: v => [[$t('把空脚接到发射极。'), 'wire', 'C2.1', 'RE.1'], [v ? $t('最响时要 4.7 mA，RE 里平时留 7 mA：4.5 V ÷ 7 mA ≈ 640 Ω，选 620 Ω。') : $t('最响时要 6.5 mA，RE 里平时留 9 mA 多：4.5 V ÷ 9.6 mA ≈ 470 Ω。'), 'val', 'RE', v ? 620 : 470]],
      win: '射极跟随器不放大电压，只放大电流。信号源推不动的东西，让它来推。'
    },
    {
      id: 'a7', t: '嗡嗡响的长话筒线',
      story: '体育馆的话筒线有五十米长，一路上从电灯和插座那里捡来了 50 Hz 的嗡嗡声。两根线捡到的一模一样，而嗓音只在其中一根上。两只三极管已经装好，音箱却还差一根线。',
      size: [34, 29], edit: ['RE'], sound: true, lamp: 'LS1', rough: r => hum(r) > 0.1 && voice(r) > 1e-3, loud: r => voice(r) < 1e-3 ? 0 : hum(r) > 0.1 ? 0.4 : Math.min(1, voice(r) / 0.45),
      intro: [{ at: 'SH', t: '两根话筒线都捡到了一样大的嗡嗡声。' }, { at: 'LS1.2', t: '音箱这一头空着。接到哪里，嗡嗡声才会消失？' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点一根线，看波形')] : loose(c, 'LS1.2') ? ['LS1.2', $t('点这只空脚')] : null,
      base: {
        probes: { A: 'LS1.1', B: 'LS1.2' },
        parts: [{ id: 'SH', k: 'S', x: 5, y: 20, r: 1, v: 1, f0: 50, name: '嗡嗡声', lock: 1, left: 1 }, { id: 'S1', k: 'S', x: 8, y: 15, r: 1, v: 0.01, f0: 250, name: '嗓音', lock: 1, left: 1 }, { id: 'J1', k: 'J', x: 8, y: 18 }, { id: 'J2', k: 'J', x: 8, y: 27 }, { id: 'J3', k: 'J', x: 31, y: 27 },
          { id: 'VCC1', k: 'PWR', x: 14, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'VCC2', k: 'PWR', x: 24, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 14, y: 6, r: 1, v: 5100, lock: 1, left: 1 }, { id: 'R2', k: 'R', x: 24, y: 6, r: 1, v: 5100, lock: 1 }, { id: 'J4', k: 'J', x: 14, y: 10 }, { id: 'J5', k: 'J', x: 24, y: 10 }, { id: 'LS1', k: 'SPK', x: 19, y: 10, v: 10000, name: '音箱', lock: 1 },
          { id: 'Q1', k: 'NPN', x: 13, y: 13, v: 100, lock: 1 }, { id: 'Q2', k: 'NPN', x: 25, y: 13, f: 1, v: 100, lock: 1 }, { id: 'J6', k: 'J', x: 19, y: 17 }, { id: 'RE', k: 'R', x: 19, y: 20, r: 1, v: 22000 }, { id: 'VEE', k: 'PWR', x: 19, y: 24, r: 2, v: -12, name: '负电源', lock: 1 }, { id: 'G1', k: 'GND', x: 5, y: 24 }],
        wires: [['SH.2', 'G1.1', 1], ['SH.1', 'J1.1', 1], ['S1.2', 'J1.1', 1], ['S1.1', 'Q1.b', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'Q2.b', 1], ['VCC1.1', 'R1.1', 1], ['VCC2.1', 'R2.1', 1], ['R1.2', 'J4.1', 1], ['J4.1', 'Q1.c', 1], ['R2.2', 'J5.1', 1], ['J5.1', 'Q2.c', 1], ['J4.1', 'LS1.1', 1], ['Q1.e', 'J6.1', 1], ['Q2.e', 'J6.1', 1], ['J6.1', 'RE.1', 1], ['RE.2', 'VEE.1', 1]]
      },
      variants: [{ set: {} }, { set: { SH: 0.5, RE: 27000 } }],
      star1: { t: '让嗡嗡声消失，只留下放大的嗓音', ok: r => voice(r) >= 0.1 && hum(r) < 0.02, why: r => part(r.waveU('LS1'), 1) < 1e-3 && voice(r) < 1e-3 ? $t('音箱里还没有声音。') : $t`嗓音有 ${fmt(voice(r), 'V')}，嗡嗡声也有 ${fmt(part(r.waveU('LS1'), 1), 'V')}。找一个嗡嗡声和这一头完全一样的地方。` },
      star2: { t: '把嗓音放大 50 倍，误差不超过 5%', ok: r => hum(r) < 0.02 && near(voice(r) / 0.01, 50, 0.05), why: r => hum(r) >= 0.02 ? $t('先让嗡嗡声消失。') : $t`现在放大 ${(voice(r) / 0.01).toFixed(0)} 倍。RE 管着两只三极管的电流，电流大，放大倍数就大。` },
      star3: {
        t: '先算发射极电阻，再通电',
        ask: s => $t`负电源换成 −${-s.VEE} V，发射极停在 −0.65 V。每只三极管要 ${s.ma} mA。RE 选多大？`, put: ['RE'],
        sets: [{ set: { VEE: -9, ma: 0.4 }, good: [10400] }, { set: { VEE: -15, ma: 0.5 }, good: [14350] }, { set: { VEE: -12, ma: 0.6 }, good: [9460] }],
        ok: (r, c, s) => hum(r) < 0.02 && near(r.i('RE'), s.ma * 2e-3, 0.06), why: (r, c, s) => $t`通电以后 RE 里是 ${fmt(r.i('RE'), 'A')}，要的是 ${+(s.ma * 2).toFixed(2)} mA：两只三极管的电流都从它里面过。`
      },
      hints: ['音箱响不响，只看它两头的电压差。两头一起上、一起下，音箱就不动。', '嗡嗡声同时推两只三极管，两个集电极跟着一起动；嗓音只推一只，两个集电极一上一下。音箱接在两个集电极之间，嗡嗡声就抵消了。', { t: '教程里讲差分放大的那一章，看完关掉那一页就能接着修。', go: A + '#ch7' }],
      demo: () => [[$t('把空脚接到右边三极管的集电极。嗡嗡声在两头一样大，抵消了。'), 'wire', 'LS1.2', 'J5.1']],
      win: '差分放大只认两个输入的差。两根线一起捡来的干扰，差是零，就不见了。'
    },
    {
      id: 'a8', t: '不亮的双层店招',
      story: '店招有两层灯：上层一颗，下层两颗串在一起。老板要它们一样亮，所以用了三只一样的三极管，让一个电流“照”出另外两个。可是少接了一根线，两层都不亮。',
      size: [30, 24], edit: ['R1'], lamp: 'D1',
      intro: [{ at: 'D1', t: '两层灯都不亮。' }, { at: 'J1.1', t: '三只三极管的基极连在一起，可这一头空着。' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点它该接的地方')] : c.wires.filter(w => w[0] === 'J1.1' || w[1] === 'J1.1').length < 2 ? ['J1.1', $t('点这个空着的线头')] : null,
      base: {
        parts: [{ id: 'VCC1', k: 'PWR', x: 5, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 5, y: 7, r: 1, v: 1800 }, { id: 'J3', k: 'J', x: 5, y: 12 }, { id: 'J1', k: 'J', x: 8, y: 12, keep: 1 }, { id: 'J2', k: 'J', x: 10, y: 12 }, { id: 'J4', k: 'J', x: 13, y: 12 }, { id: 'Q1', k: 'NPN', x: 6, y: 16, f: 1, v: 200, lock: 1 },
          { id: 'VCC2', k: 'PWR', x: 16, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'D1', k: 'LED', x: 16, y: 7, r: 1, name: '上层', lock: 1 }, { id: 'Q2', k: 'NPN', x: 15, y: 16, v: 200, lock: 1 }, { id: 'VCC3', k: 'PWR', x: 25, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'D2', k: 'LED', x: 25, y: 6, r: 1, name: '下层', lock: 1 }, { id: 'D3', k: 'LED', x: 25, y: 10, r: 1, name: '下层', lock: 1 }, { id: 'Q3', k: 'NPN', x: 24, y: 16, v: 200, lock: 1 },
          { id: 'G1', k: 'GND', x: 5, y: 21 }, { id: 'G2', k: 'GND', x: 16, y: 21 }, { id: 'G3', k: 'GND', x: 25, y: 21 }],
        wires: [['VCC1.1', 'R1.1', 1], ['R1.2', 'J3.1', 1], ['J3.1', 'Q1.c', 1], ['Q1.b', 'J2.1', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'J4.1', 1], ['J4.1', 'Q2.b', 1], ['J4.1', 'Q3.b', 1], ['VCC2.1', 'D1.1', 1], ['D1.2', 'Q2.c', 1], ['VCC3.1', 'D2.1', 1], ['D2.2', 'D3.1', 1], ['D3.2', 'Q3.c', 1], ['Q1.e', 'G1.1', 1], ['Q2.e', 'G2.1', 1], ['Q3.e', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { VCC1: 9, VCC2: 9, VCC3: 9, R1: 1500 } }],
      star1: { t: '两层灯都亮，电流相差不到一成', ok: r => { const a = r.i('D1'), b = r.i('D2'); return Math.min(a, b) >= 0.005 && Math.max(a, b) <= 0.02 && near(a, b, 0.1); }, why: r => { const a = r.i('D1'), b = r.i('D2'); return Math.max(a, b) < 1e-4 ? $t('两层都没有电流：三只三极管的基极还没有人推。') : $t`上层 ${fmt(a, 'A')}，下层 ${fmt(b, 'A')}。`; } },
      star2: { t: '上层调到 10 mA，误差不超过 5%', ok: r => near(r.i('D1'), 0.01, 0.05) && near(r.i('D1'), r.i('D2'), 0.1), why: r => $t`上层现在是 ${fmt(r.i('D1'), 'A')}。左边那只三极管里有多少，右边两只就照出多少。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`电源换成 ${s.VCC1} V，每层灯要 ${s.ma} mA。左边那只三极管自己占掉 0.7 V。R1 选多大？`, put: ['R1'],
        sets: [{ set: { VCC1: 9, VCC2: 9, VCC3: 9, ma: 8 }, good: [1040] }, { set: { VCC1: 15, VCC2: 15, VCC3: 15, ma: 10 }, good: [1430] }, { set: { VCC1: 12, VCC2: 12, VCC3: 12, ma: 6 }, good: [1880] }],
        ok: (r, c, s) => near(r.i('D1'), s.ma / 1000, 0.14), why: r => $t`通电以后上层是 ${fmt(r.i('D1'), 'A')}。电源电压先减 0.7 V，再除以要的电流。`
      },
      hints: ['右边两只三极管要亮灯，基极得有电压。这个电压要刚好对应左边那只三极管里的电流。', '把左边三极管的基极和它自己的集电极连起来。它会自己找到一个基极电压，正好让 R1 送来的电流流过去；另外两只基极电压一样，电流也就一样。', { t: '教程里讲集成运放的那一章，第一节就是镜像电流源。看完关掉那一页就能接着修。', go: A + '#ch8' }],
      demo: () => [[$t('把空着的线头接到左边三极管的集电极。'), 'wire', 'J1.1', 'J3.1']],
      win: '镜像电流源：一只三极管定下电流，旁边的照着来，灯串多长都一样亮。运放芯片里到处是它。'
    },
    {
      id: 'a9', t: '没高没低的老录音机',
      story: '老录音机放出来的歌，人声还在，鼓没了劲，镲也不亮了。三极管是好的，是两只电容的大小不对：一只挡住了低音，一只吃掉了高音。',
      size: [36, 25], edit: ['C2', 'CB'], lists: { CB: SMALL }, sound: true, lamp: 'LS1', loud: r => Math.min(1, out(r).amp / 0.5),
      alt: { id: 'S1', key: 'f0', list: [1000, 50, 10000], t: ['换成 50 Hz 的鼓声', '换成 10 kHz 的镲声', '换回 1 kHz 的人声'] },
      intro: [{ at: 'LS1', t: '人声还在，低音和高音都没了。' }, { at: 'C2', t: '低音是在这只电容上丢的。用上面的按钮换鼓声听听。' }],
      guide: ({ c, sel }) => c.parts.find(p => p.id === 'C2').v > 2e-7 ? null : sel === 'C2' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['C2', $t('点这只电容')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 15, r: 1, v: 0.005, f0: 1000, rs: 1000, name: '磁头', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 8, y: 13, v: 1e-4, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 13 }, { id: 'J4', k: 'J', x: 15, y: 13 }, { id: 'VCC1', k: 'PWR', x: 12, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 12, y: 7, r: 1, v: 51000, lock: 1, left: 1 }, { id: 'R2', k: 'R', x: 12, y: 18, r: 1, v: 10000, lock: 1, left: 1 },
          { id: 'CB', k: 'C', x: 17, y: 9, v: 1e-9 }, { id: 'Q1', k: 'NPN', x: 20, y: 13, v: 150, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 21, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'RC', k: 'R', x: 21, y: 6, r: 1, v: 5100, lock: 1 }, { id: 'J2', k: 'J', x: 21, y: 9 }, { id: 'J3', k: 'J', x: 21, y: 16 }, { id: 'RE', k: 'R', x: 21, y: 19, r: 1, v: 1000, lock: 1 }, { id: 'CE', k: 'C', x: 26, y: 19, r: 1, v: 1e-3, lock: 1 },
          { id: 'C2', k: 'C', x: 26, y: 9, v: 4.7e-8 }, { id: 'LS1', k: 'SPK', x: 32, y: 13, r: 1, v: 10000, name: '音箱', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 4, y: 22 }, { id: 'G2', k: 'GND', x: 12, y: 22 }, { id: 'G3', k: 'GND', x: 21, y: 22 }, { id: 'G4', k: 'GND', x: 26, y: 22 }, { id: 'G5', k: 'GND', x: 32, y: 22 }],
        wires: [['S1.1', 'C1.1', 1], ['C1.2', 'J1.1', 1], ['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'G2.1', 1], ['J1.1', 'J4.1', 1], ['J4.1', 'Q1.b', 1], ['CB.1', 'J4.1', 1], ['CB.2', 'J2.1', 1], ['VCC2.1', 'RC.1', 1], ['RC.2', 'J2.1', 1], ['J2.1', 'Q1.c', 1], ['J2.1', 'C2.1', 1], ['C2.2', 'LS1.1', 1], ['LS1.2', 'G5.1', 1], ['Q1.e', 'J3.1', 1], ['J3.1', 'RE.1', 1], ['J3.1', 'CE.1', 1], ['RE.2', 'G3.1', 1], ['CE.2', 'G4.1', 1], ['S1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { C2: 2.2e-8, LS1: 4700, CB: 6.8e-10 } }],
      star1: { t: '让 50 Hz 的鼓声回来：至少有最响处的七成', ok: r => keep(r, 50) >= 0.7, why: r => $t`鼓声现在只有最响处的 ${pc(keep(r, 50))}。频率越低，这只电容越挡路。` },
      star2: { t: '10 kHz 的镲声也要有七成', ok: r => keep(r, 50) >= 0.7 && keep(r, 10000) >= 0.7, why: r => keep(r, 50) < 0.7 ? $t('先让鼓声回来。') : $t`镲声现在只有最响处的 ${pc(keep(r, 10000))}。看看跨在基极和集电极之间的 CB。` },
      star3: {
        t: '先算输出电容，再通电',
        ask: s => $t`RC 是 ${fmt(s.RC, 'Ω')}，音箱是 ${fmt(s.LS1, 'Ω')}，C2 和它们两只排成一圈。要让声音低到 ${s.hz} Hz 时正好还剩七成，C2 选多大？（写成 330n 这样）`, put: ['C2'],
        sets: [{ set: { CB: 2.2e-11, RC: 5100, LS1: 10000, hz: 30 }, good: [3.51e-7] }, { set: { CB: 2.2e-11, RC: 3000, LS1: 4700, hz: 60 }, good: [3.44e-7] }, { set: { CB: 2.2e-11, RC: 3000, LS1: 10000, hz: 20 }, good: [6.12e-7] }],
        ok: (r, c, s) => near(keep(r, s.hz), 0.7, 0.08), why: (r, c, s) => $t`通电以后 ${s.hz} Hz 剩下 ${pc(keep(r, s.hz))}。把 RC 和音箱的电阻加起来当 R，C = 1 ÷ (2π × 频率 × R)。`
      },
      hints: ['用工具栏上的按钮换声音。鼓声是在 C2 上丢的：电容越小，慢的信号越难通过。', '把 C2 加大到 1 µF 左右，鼓声就回来了。镲声是被 CB 吃掉的：它跨在基极和集电极之间，作用会被放大一百多倍，所以要小到 100 pF 以下。', { t: '教程里讲频率响应的那一章，看完关掉那一页就能接着修。', go: A + '#ch9' }],
      demo: v => [[$t('看这只输出电容：太小了，低音过不去。'), 'sel', 'C2'], [$t('加大到 1 µF，50 Hz 的鼓声就能过去了。'), 'val', 'C2', 1e-6]],
      win: '低音丢在串着的电容上，高音丢在跨着的小电容上。跨在基极和集电极之间的那只，看起来最小，影响却最大。'
    },
    {
      id: 'a10', t: '一开就炸响的音箱',
      story: '这台音箱一开就炸响。推喇叭的是一对三极管，一只管上半边，一只管下半边，交接的时候都歇着，声音会发毛。运放本来能管住它们，可是反馈电阻 RF 有一头空着。',
      size: [34, 23], edit: ['RF'], sound: true, lamp: 'LS1', rough: r => out(r).thd > 0.03, loud: r => out(r).thd > 0.03 ? 0.4 : Math.min(1, out(r).amp / 4),
      intro: [{ at: 'LS1', t: '喇叭一开就炸响，声音又粗又毛。' }, { at: 'RF.2', t: '反馈电阻的这一头空着。从哪一点取回来，声音才干净？' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点一根线，看波形')] : loose(c, 'RF.2') ? ['RF.2', $t('点这只空脚')] : null,
      base: {
        probes: { A: 'LS1.1', B: 'U1.o' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 13, r: 1, v: 0.5, f0: 1000, name: '音源', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 8, y: 10, v: 1000, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 10 }, { id: 'U1', k: 'OA', x: 17, y: 11, lock: 1 }, { id: 'RF', k: 'R', x: 17, y: 6, v: 4700 }, { id: 'J2', k: 'J', x: 22, y: 11 },
          { id: 'Q1', k: 'NPN', x: 25, y: 8, v: 100, lock: 1 }, { id: 'Q2', k: 'PNP', x: 25, y: 14, v: 100, lock: 1 }, { id: 'VCC1', k: 'PWR', x: 26, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'VEE', k: 'PWR', x: 26, y: 19, r: 2, v: -12, name: '负电源', lock: 1 }, { id: 'J3', k: 'J', x: 26, y: 11 }, { id: 'LS1', k: 'SPK', x: 31, y: 14, r: 1, v: 32, name: '喇叭', lock: 1 },
          { id: 'G1', k: 'GND', x: 4, y: 19 }, { id: 'G2', k: 'GND', x: 13, y: 19 }, { id: 'G3', k: 'GND', x: 31, y: 19 }],
        wires: [['S1.2', 'G1.1', 1], ['S1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'U1.n', 1], ['J1.1', 'RF.1', 1], ['U1.p', 'G2.1', 1], ['U1.o', 'J2.1', 1], ['J2.1', 'Q1.b', 1], ['J2.1', 'Q2.b', 1], ['VCC1.1', 'Q1.c', 1], ['Q2.c', 'VEE.1', 1], ['Q1.e', 'J3.1', 1], ['Q2.e', 'J3.1', 1], ['J3.1', 'LS1.1', 1], ['LS1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: 0.3, RF: 6800 } }],
      star1: { t: '让喇叭的声音干净：杂音不到 2%', ok: r => out(r).amp >= 1 && out(r).thd < 0.02, why: r => out(r).amp < 0.05 ? $t('喇叭几乎不响了。') : out(r).amp > 10 ? $t('没有反馈管着，运放一下子冲到头，声音成了方波。') : $t`杂音还有 ${pc(out(r).thd)}。运放只看得到你送回来的那一点，它自己的输出很干净，喇叭上却不是。` },
      star2: { t: '让喇叭上的峰值是 4 V，误差不超过 5%', ok: r => out(r).thd < 0.02 && near(out(r).amp, 4, 0.05), why: r => out(r).thd >= 0.02 ? $t('先让声音干净。') : $t`现在是 ${fmt(out(r).amp, 'V')}。` },
      star3: {
        t: '先算反馈电阻，再通电',
        ask: s => $t`音源给 ${s.S1} V，R1 是 ${fmt(s.R1, 'Ω')}。喇叭上要 ${s.want} V。RF 选多大？`, put: ['RF'],
        sets: [{ set: { S1: 0.2, R1: 1000, want: 3 }, good: [15000] }, { set: { S1: 0.5, R1: 2000, want: 5 }, good: [20000] }, { set: { S1: 0.4, R1: 1500, want: 6 }, good: [22500] }],
        ok: (r, c, s) => out(r).thd < 0.05 && near(out(r).amp, s.want, 0.06), why: r => $t`通电以后是 ${fmt(out(r).amp, 'V')}。这种接法，倍数 = RF ÷ R1。`
      },
      hints: ['空脚可以接在运放的输出端，也可以接在喇叭那一头。两种都试一试，比一比波形，用“撤销”拿掉再换。', '反馈从哪一点取，运放就把哪一点管好。从喇叭那一头取回来，三极管交接时的空档也会被运放补上。', { t: '教程里讲负反馈的那一章，看完关掉那一页就能接着修。', go: A + '#ch10' }],
      demo: () => [[$t('反馈从喇叭这一头取回来。三极管也被圈进去，一起管住。'), 'wire', 'RF.2', 'J3.1']],
      win: '负反馈会不停地对照“我要的”和“你给的”。圈在里面的毛病，它替你补上；圈在外面的，它看不见。'
    },
    {
      id: 'a11', t: '街头广播',
      story: '话筒的声音很小，运放本来该把它放大。可是有一只电阻 RF 掉下来了，喇叭里只剩刺耳的吱吱声。把它接回去。',
      size: [24, 18], edit: ['R1', 'RF'], sound: true, lamp: 'LS1', rough: r => gain(r).thd > 0.03,
      intro: [{ at: 'LS1', t: '喇叭里只剩刺耳的吱吱声。' }, { at: 'RF', t: '这只电阻掉下来了，两只脚都空着。' }],
      guide: ({ c, wire }) => { const open = k => !c.wires.some(w => w[0] === k || w[1] === k); if (wire) return [wire, $t('再点它该接的那根线')]; const k = ['RF.1', 'RF.2'].find(open); return k ? [k, $t('点这只空脚')] : null; },
      base: {
        probes: { A: 'U1.o', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 9, r: 1, v: 0.2, f0: 1000, name: '话筒', lock: 1, left: 1 }, { id: 'U1', k: 'OA', x: 12, y: 6, f: 1, lock: 1 }, { id: 'R1', k: 'R', x: 8, y: 13, r: 1, v: 1000 }, { id: 'RF', k: 'R', x: 13, y: 11, v: 4700 },
          { id: 'J1', k: 'J', x: 17, y: 6 }, { id: 'LS1', k: 'SPK', x: 20, y: 10, r: 1, v: 10000, name: '喇叭', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 5, y: 16 }, { id: 'G2', k: 'GND', x: 8, y: 16 }, { id: 'G3', k: 'GND', x: 20, y: 16 }],
        wires: [['S1.1', 'U1.p', 1], ['S1.2', 'G1.1', 1], ['U1.n', 'R1.1', 1], ['R1.2', 'G2.1', 1], ['U1.o', 'J1.1', 1], ['J1.1', 'LS1.1', 1], ['LS1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: 0.5, R1: 2000, RF: 10000 } }],
      star1: { t: '让喇叭发出放大了的、干净的声音', ok: r => { const g = gain(r); return g.k >= 2 && g.thd < 0.03; }, why: r => { const g = gain(r); return g.thd >= 0.03 ? $t('波形的头被削平了，所以刺耳。输出还没有送回反相端。') : $t('声音是干净了，但没有变大。'); } },
      star2: { t: '正好放大 11 倍，误差不超过 5%', ok: r => { const g = gain(r); return near(g.k, 11, 0.05) && g.thd < 0.03; }, why: r => { const g = gain(r); return g.thd >= 0.03 ? $t('波形还是削顶的。') : $t`现在放大 ${g.k.toFixed(1)} 倍。`; } },
      star3: {
        t: '先算两只电阻，再通电',
        ask: s => $t`这次要放大 ${s.want} 倍。R1 和 RF 各选多大？（两只都在 100 Ω 到 1 MΩ 之间）`, put: ['R1', 'RF'],
        sets: [{ set: { want: 6 }, good: [1000, 5000] }, { set: { want: 21 }, good: [1000, 20000] }, { set: { want: 3 }, good: [10000, 20000] }, { set: { want: 16 }, good: [1000, 15000] }],
        ok: (r, c, s) => { const g = gain(r), v = id => c.parts.find(p => p.id === id).v; return near(g.k, s.want, 0.05) && g.thd < 0.03 && Math.min(v('R1'), v('RF')) >= 100 && Math.max(v('R1'), v('RF')) <= 1e6; }, why: (r, c) => { const v = id => c.parts.find(p => p.id === id).v; return Math.min(v('R1'), v('RF')) < 100 ? $t('有一只太小了，运放供不出那么大的电流。') : Math.max(v('R1'), v('RF')) > 1e6 ? $t('有一只太大了，实际电路里容易受干扰。') : $t`通电以后是 ${gain(r).k.toFixed(1)} 倍。倍数 = 1 + RF ÷ R1，别忘了前面那个 1。`; }
      },
      hints: ['RF 的两只脚都空着。点一只脚，再点要接的地方，就连上了。', '运放要看得到自己的输出，才知道该停在哪。RF 一头接输出端，另一头接反相端（标 − 的那只脚）。', { t: '教程里讲运算电路的那一章，看完关掉那一页就能接着修。', go: A + '#ch11' }],
      demo: () => [[$t('RF 的左脚接到反相端这根线上。'), 'wire', 'RF.1', 'R1.1'], [$t('RF 的右脚接到输出端。'), 'wire', 'RF.2', 'J1.1']],
      win: '把输出的一部分送回反相端，运放就听话了。放大几倍只由两只电阻决定。'
    },
    {
      id: 'a12', t: '带哨音的对讲门铃',
      story: '门铃里能听到人说话，可是上面盖着一声尖尖的哨音。运放旁边的两只电容本来该把尖的声音滤掉，其中 C2 太小了，拦不住。',
      size: [37, 23], edit: ['C2', 'C1'], sound: true, lamp: 'LS1', rough: r => talk(r).b > 0.1, loud: r => talk(r).b > 0.1 ? 0.4 : Math.min(1, talk(r).a),
      intro: [{ at: 'LS1', t: '说话声上面盖着一声尖尖的哨音。' }, { at: 'C2', t: '这只电容太小，拦不住哨音。' }],
      guide: ({ sel }) => sel === 'C2' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['C2', $t('点这只电容')],
      base: {
        probes: { A: 'LS1.1', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 12, r: 1, v: 1, f0: 400, name: '说话声', lock: 1, left: 1 }, { id: 'S2', k: 'S', x: 5, y: 17, r: 1, v: 1, f0: 4000, name: '哨音', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 9, y: 9, v: 10000, lock: 1 }, { id: 'J1', k: 'J', x: 13, y: 9 }, { id: 'R2', k: 'R', x: 16, y: 9, v: 10000, lock: 1 }, { id: 'J2', k: 'J', x: 20, y: 9 }, { id: 'C1', k: 'C', x: 22, y: 5, v: 2.2e-8 }, { id: 'C2', k: 'C', x: 20, y: 16, r: 1, v: 1e-9, left: 1 },
          { id: 'U1', k: 'OA', x: 25, y: 10, f: 1, lock: 1 }, { id: 'J3', k: 'J', x: 30, y: 10 }, { id: 'LS1', k: 'SPK', x: 34, y: 14, r: 1, v: 10000, name: '听筒', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 5, y: 20 }, { id: 'G2', k: 'GND', x: 20, y: 20 }, { id: 'G3', k: 'GND', x: 34, y: 20 }],
        wires: [['S1.2', 'S2.1', 1], ['S2.2', 'G1.1', 1], ['S1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'J2.1', 1], ['J2.1', 'U1.p', 1], ['J2.1', 'C2.1', 1], ['C2.2', 'G2.1', 1], ['J1.1', 'C1.1', 1], ['C1.2', 'J3.1', 1], ['U1.o', 'J3.1', 1], ['U1.n', 'J3.1', 1], ['J3.1', 'LS1.1', 1], ['LS1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { R1: 4700, R2: 4700, C1: 4.7e-8, C2: 2.2e-9 } }],
      star1: { t: '哨音剩不到一成，说话声留下七成以上', ok: r => talk(r).b < 0.1 && talk(r).a >= 0.7, why: r => talk(r).a < 0.7 ? $t`滤得太狠了，说话声只剩 ${pc(talk(r).a)}。` : $t`说话声还有 ${pc(talk(r).a)}，哨音也还有 ${pc(talk(r).b)}。` },
      star2: { t: '哨音剩不到 5%，说话声的变化不超过 10%', ok: r => talk(r).b < 0.05 && near(talk(r).a, 1, 0.1), why: r => $t`说话声 ${pc(talk(r).a)}，哨音 ${pc(talk(r).b)}。两只电容都能调。` },
      star3: {
        t: '先算两只电容，再通电',
        ask: s => $t`R1、R2 都是 ${fmt(s.R1, 'Ω')}。${fmt(s.hz, 'Hz')} 以上要开始往下掉，C1 取 C2 的 2 倍，这样最平。两只各选多大？（写成 22n 这样）`, put: ['C1', 'C2'],
        sets: [{ set: { R1: 10000, R2: 10000, hz: 1000 }, good: [2.25e-8, 1.125e-8] }, { set: { R1: 5100, R2: 5100, hz: 1500 }, good: [2.94e-8, 1.47e-8] }, { set: { R1: 20000, R2: 20000, hz: 800 }, good: [1.41e-8, 7.03e-9] }],
        ok: (r, c, s) => { const v = id => c.parts.find(p => p.id === id).v; return near(v('C1') / v('C2'), 2, 0.12) && near(tone(r, [s.hz])[0], 0.707, 0.12); }, why: (r, c, s) => { const v = id => c.parts.find(p => p.id === id).v; return !near(v('C1') / v('C2'), 2, 0.12) ? $t`C1 现在是 C2 的 ${(v('C1') / v('C2')).toFixed(1)} 倍，要 2 倍。` : $t`通电以后，${fmt(s.hz, 'Hz')} 剩下 ${pc(tone(r, [s.hz])[0])}，应该剩 71%。频率 = 1 ÷ (2π × R × √(C1 × C2))，这里 √(C1 × C2) 约是 C2 的 1.41 倍。`; }
      },
      hints: ['电容对尖的声音来说像一条近路。C2 越大，哨音越容易从它那里溜到地里去，到不了听筒。', '哨音的频率是说话声的 10 倍。两只电容各拦一次，尖声掉得比说话声快得多。C2 先加到 15 nF 左右。想滤得更干净，C1 也加大一点，把说话声托住。', { t: '教程里讲有源滤波的那一章，看完关掉那一页就能接着修。', go: A + '#ch12' }],
      demo: v => [[$t('看这只电容：太小了，哨音没有近路可走。'), 'sel', 'C2'], [v ? $t('加大到 22 nF。哨音从这里溜到地里，说话声留下。') : $t('加大到 10 nF。哨音从这里溜到地里，说话声留下。'), 'val', 'C2', v ? 2.2e-8 : 1e-8]],
      win: '两只电容各拦一次：过了转折的频率以后，频率每高 10 倍，声音就再小到约百分之一。运放在旁边托着，要的声音不会跟着变小。'
    },
    {
      id: 'a13', t: '乱闪的路口灯',
      story: '路口的灯看天色自己开关：天越暗，电压越高，过了 0 V 就亮。可是傍晚一有云飘过，灯就连闪好几下。板子上把一天压成了一秒，方便你看。RF 这只电阻有一头没接。',
      size: [36, 22], edit: ['RF'], lamp: 'D1',
      intro: [{ at: 'D1', t: '一到傍晚，灯就连闪好几下。' }, { at: 'RF.2', t: '这只电阻有一头没接。接到哪里，灯才沉得住气？' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点一根线，看波形')] : loose(c, 'RF.2') ? ['RF.2', $t('点这只空脚')] : null,
      base: {
        probes: { A: 'U1.o', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 12, r: 1, v: 3, f0: 1, name: '天色', lock: 1, left: 1 }, { id: 'S2', k: 'S', x: 5, y: 17, r: 1, v: 1, f0: 15, name: '云影', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 9, y: 10, v: 10000, lock: 1 }, { id: 'J1', k: 'J', x: 13, y: 10 }, { id: 'U1', k: 'OA', x: 19, y: 11, f: 1, lock: 1 }, { id: 'RF', k: 'R', x: 19, y: 6, v: 100000 },
          { id: 'J2', k: 'J', x: 24, y: 11 }, { id: 'R2', k: 'R', x: 28, y: 11, v: 1000, lock: 1 }, { id: 'D1', k: 'LED', x: 32, y: 14, r: 1, name: '路口灯', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 5, y: 20 }, { id: 'G2', k: 'GND', x: 15, y: 17 }, { id: 'G3', k: 'GND', x: 32, y: 19 }],
        wires: [['S1.2', 'S2.1', 1], ['S2.2', 'G1.1', 1], ['S1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'U1.p', 1], ['J1.1', 'RF.1', 1], ['U1.n', 'G2.1', 1], ['U1.o', 'J2.1', 1], ['J2.1', 'R2.1', 1], ['R2.2', 'D1.1', 1], ['D1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: 2.5, RF: 120000 } }],
      star1: { t: '一天只亮一次、灭一次', ok: r => flips(r) === 3, why: r => flips(r) ? $t`三天里灯亮了 ${flips(r)} 次，应该是 3 次。` : $t('灯一直不变，天黑天亮都不理了。') },
      star2: { t: '亮和灭的门槛相差 3 V，误差不超过 10%', ok: (r, c) => flips(r) === 3 && near(gap(r, c), 3, 0.1), why: (r, c) => flips(r) !== 3 ? $t('先让灯一天只亮一次。') : $t`现在相差 ${fmt(gap(r, c), 'V')}。RF 越小，送回来的越多，两个门槛离得越远。` },
      star3: {
        t: '先算反馈电阻，再通电',
        ask: s => $t`R1 是 ${fmt(s.R1, 'Ω')}，运放的输出在 +11 V 和 −11 V 之间跳。要让亮和灭的门槛相差 ${s.gap} V，RF 选多大？`, put: ['RF'],
        sets: [{ set: { R1: 10000, gap: 2.5 }, good: [88000] }, { set: { R1: 4700, gap: 3.5 }, good: [29500] }, { set: { R1: 20000, gap: 4 }, good: [110000] }],
        ok: (r, c, s) => flips(r) === 3 && near(gap(r, c), s.gap, 0.08), why: (r, c, s) => flips(r) !== 3 ? $t('这样灯一天不止亮一次，或者干脆不动了。') : $t`通电以后相差 ${fmt(gap(r, c), 'V')}。输出一共跳 22 V，乘以 R1 ÷ RF，就是门槛的差。`
      },
      hints: ['灯在门槛附近来回翻，是因为一点点抖动就能让运放改主意。要让它“亮了就不容易灭，灭了就不容易亮”。', '把输出送一点回到同相端（标 + 的那只脚）。输出高，就把输入再垫高一点；输出低，就再压低一点。小抖动就翻不动它了。RF 的空脚接到运放的输出端。', { t: '教程里讲振荡与比较器的那一章，看完关掉那一页就能接着修。', go: A + '#ch13' }],
      demo: () => [[$t('把空脚接到运放的输出端：输出送一点回来，给自己撑腰。'), 'wire', 'RF.2', 'J2.1']],
      win: '送回反相端，是管住自己；送回同相端，是坚持己见。有了两个门槛，小抖动就不会让灯乱闪。'
    },
    {
      id: 'a15', t: '嗡嗡响的收音机',
      story: '收音机一开就嗡嗡响。它要的是平平的直流，电源里却有一个元件坏了。用探头和读数找出来，换上新的。',
      size: [29, 17], edit: ['C1'], swap: true, sound: true, lamp: 'LS1', rough: r => ripple(r) > 1.5,
      intro: [{ at: 'LS1', t: '收音机一开就嗡嗡响。' }, { at: 'J3', t: '它的电从这里来，里面有一个元件坏了。' }],
      guide: ({ c, sel, n }) => sel || !c.parts.some(p => p.bad) ? null : [['D1', 'D2', 'C1', 'D4', 'D3'][n % 5], $t('挨个看：光点过不去的，就是坏的')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 8, r: 1, v: 12, f0: 50, rs: 0.5, name: '变压器', lock: 1, left: 1 },
          { id: 'D1', k: 'D', x: 9, y: 5, r: 3 }, { id: 'D2', k: 'D', x: 14, y: 5, r: 3 }, { id: 'D3', k: 'D', x: 9, y: 11, r: 3 }, { id: 'D4', k: 'D', x: 14, y: 11, r: 3 },
          { id: 'J1', k: 'J', x: 9, y: 8 }, { id: 'J2', k: 'J', x: 14, y: 8 }, { id: 'J3', k: 'J', x: 14, y: 3 }, { id: 'J4', k: 'J', x: 14, y: 13 }, { id: 'J5', k: 'J', x: 18, y: 3 }, { id: 'J6', k: 'J', x: 18, y: 13 },
          { id: 'C1', k: 'C', x: 18, y: 8, r: 1, v: 0.001, left: 1 }, { id: 'LS1', k: 'SPK', x: 24, y: 8, r: 1, v: 100, name: '收音机', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 14, y: 15 }],
        wires: [['S1.1', 'J1.1', 1], ['S1.2', 'J2.1', 1], ['D1.1', 'J1.1', 1], ['D3.2', 'J1.1', 1], ['D2.1', 'J2.1', 1], ['D4.2', 'J2.1', 1], ['D1.2', 'J3.1', 1], ['D2.2', 'J3.1', 1], ['J3.1', 'J5.1', 1], ['J5.1', 'C1.1', 1], ['J5.1', 'LS1.1', 1], ['D3.1', 'J4.1', 1], ['D4.1', 'J4.1', 1], ['J4.1', 'J6.1', 1], ['J6.1', 'C1.2', 1], ['J6.1', 'LS1.2', 1], ['J4.1', 'G1.1', 1]]
      },
      variants: [{ set: {}, bad: 'C1' }, { set: { LS1: 120 }, bad: 'D2' }],
      star1: { t: '找出坏件，让嗡嗡声小下去', ok: (r, c) => !c.parts.some(p => p.bad) && ripple(r) < 1.5, why: (r, c) => c.parts.some(p => p.bad) ? $t`还在响，电压的起伏有 ${fmt(ripple(r), 'V')}。看看哪个元件里一点电流都没有。` : $t`起伏还有 ${fmt(ripple(r), 'V')}。电容再大一点。` },
      star2: { t: '起伏压到 0.5 V 以内', ok: (r, c) => !c.parts.some(p => p.bad) && ripple(r) < 0.5, why: r => $t`现在起伏 ${fmt(ripple(r), 'V')}。` },
      star3: {
        t: '先算电容，再通电',
        ask: s => $t`换了一台收音机，要用电约 ${s.ma} mA。起伏不超过 0.5 V，但电容也别大过需要的 2 倍多。选多大？（写成 2200u 这样）`, put: ['C1'],
        sets: [{ set: { LS1: 200, ma: 50 }, good: [0.001] }, { set: { LS1: 50, ma: 200 }, good: [0.0047] }, { set: { LS1: 300, ma: 35 }, good: [0.00068] }],
        ok: r => ripple(r) < 0.5 && ripple(r) > 0.18, why: r => ripple(r) >= 0.5 ? $t`起伏 ${fmt(ripple(r), 'V')}，还不够平。估算：电流 ÷（100 × 起伏）就是要的电容。` : $t`起伏只有 ${fmt(ripple(r), 'V')}，够平了，但电容大得没必要。估算：电流 ÷（100 × 起伏）。`
      },
      hints: ['逐个点开元件看“电流”。正常工作的元件，电流都会起伏。', '电压一鼓一鼓的，是因为没人在两个鼓包之间补电。补电是电容的活。如果波形每隔一个鼓包就缺一个，就去看二极管：正向电压超过 1 V 还没有电流的，就是断了。', { t: '教程里讲直流电源的那一章，看完关掉那一页就能接着修。', go: A + '#ch15' }],
      demo: v => v ? [[$t('D2 和 D3 都没有电流。可是 D2 上的正向电压冲到 2 V 多，好的二极管到 0.8 V 左右早就导通了。'), 'sel', 'D2'], [$t('D2 断了，换上新的。'), 'swap', 'D2']] : [[$t('看电容 C1：两端有电压在起伏，电流却是 0。'), 'sel', 'C1'], [$t('它断了，换上新的。'), 'swap', 'C1']],
      win: '二极管把反的翻正，电容在鼓包之间补电。电容越大，越平。'
    },
    {
      id: 'a14', t: '小声就发毛的小喇叭',
      story: '小喇叭放大声还行，声音一小就发毛。两只三极管一只推、一只拉，交接的那一下谁都没醒。RP 是用来让它们“微微醒着”的，现在太小了。',
      size: [33, 33], edit: ['RP'], sound: true, lamp: 'LS1', rough: r => out(r).thd > 0.02,
      intro: [{ at: 'LS1', t: '声音一小就发毛。' }, { at: 'RP', t: '这只电阻让两只管子微微醒着。现在它太小了。' }],
      guide: ({ c, sel }) => c.parts.find(p => p.id === 'RP').v > 60 ? null : sel === 'RP' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['RP', $t('点这只电阻')],
      base: {
        probes: { A: 'LS1.1', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 21, r: 1, v: 1, f0: 1000, name: '音源', lock: 1, left: 1 }, { id: 'J3', k: 'J', x: 4, y: 15 }, { id: 'C1', k: 'C', x: 8, y: 9, v: 1e-4, lock: 1 }, { id: 'C2', k: 'C', x: 8, y: 21, v: 1e-4, lock: 1 },
          { id: 'VCC1', k: 'PWR', x: 12, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 12, y: 6, r: 1, v: 1000, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 9 }, { id: 'RP', k: 'R', x: 12, y: 15, r: 1, v: 10 }, { id: 'J2', k: 'J', x: 12, y: 21 }, { id: 'R2', k: 'R', x: 12, y: 25, r: 1, v: 1000, lock: 1 }, { id: 'VEE1', k: 'PWR', x: 12, y: 30, r: 2, v: -12, name: '负电源', lock: 1 },
          { id: 'VCC2', k: 'PWR', x: 21, y: 3, v: 12, name: '电源', lock: 1 }, { id: 'Q1', k: 'NPN', x: 20, y: 9, v: 100, lock: 1 }, { id: 'E1', k: 'R', x: 21, y: 14, r: 1, v: 4.7, lock: 1 }, { id: 'J4', k: 'J', x: 21, y: 17 }, { id: 'E2', k: 'R', x: 21, y: 20, r: 1, v: 4.7, lock: 1 }, { id: 'Q2', k: 'PNP', x: 20, y: 25, v: 100, lock: 1 }, { id: 'VEE2', k: 'PWR', x: 21, y: 30, r: 2, v: -12, name: '负电源', lock: 1 },
          { id: 'LS1', k: 'SPK', x: 28, y: 21, r: 1, v: 32, name: '喇叭', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 28 }, { id: 'G2', k: 'GND', x: 28, y: 28 }],
        wires: [['S1.2', 'G1.1', 1], ['S1.1', 'J3.1', 1], ['J3.1', 'C1.1', 1], ['J3.1', 'C2.1', 1], ['C1.2', 'J1.1', 1], ['C2.2', 'J2.1', 1], ['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'RP.1', 1], ['RP.2', 'J2.1', 1], ['J2.1', 'R2.1', 1], ['R2.2', 'VEE1.1', 1], ['J1.1', 'Q1.b', 1], ['J2.1', 'Q2.b', 1], ['VCC2.1', 'Q1.c', 1], ['Q2.c', 'VEE2.1', 1], ['Q1.e', 'E1.1', 1], ['E1.2', 'J4.1', 1], ['J4.1', 'E2.1', 1], ['E2.2', 'Q2.e', 1], ['J4.1', 'LS1.1', 1], ['LS1.2', 'G2.1', 1]]
      },
      variants: [{ set: {} }, { set: { VCC1: 9, VCC2: 9, VEE1: -9, VEE2: -9, RP: 15 } }],
      star1: { t: '让小声也干净：杂音不到 2%', ok: r => out(r).amp > 0.6 && out(r).thd < 0.02 && rest(r) <= 0.06, why: r => out(r).thd < 0.02 && rest(r) > 0.06 ? $t`现在白白流着 ${fmt(rest(r), 'A')}，不出声也发烫。RP 小一点。` : $t`杂音还有 ${pc(out(r).thd)}。看波形过零的地方，平了一小段，那就是两只管子都没醒。` },
      star2: { t: '不发烫：交接时两只管子里只流 2 到 20 mA', ok: r => out(r).thd < 0.02 && rest(r) >= 0.002 && rest(r) <= 0.02, why: r => out(r).thd >= 0.02 ? $t('先让声音干净。') : rest(r) > 0.02 ? $t`现在白白流着 ${fmt(rest(r), 'A')}，不出声也发烫。RP 小一点。` : $t`现在只有 ${fmt(rest(r), 'A')}，天一冷就又睡过去了。RP 再大一点点。` },
      star3: {
        t: '先算 RP，再通电',
        ask: s => $t`电源是 ±${s.VCC1} V，R1、R2 都是 ${fmt(s.R1, 'Ω')}。要让 RP 两端有 1.5 V 左右，两只管子就刚好微微醒着。RP 选多大？`, put: ['RP'],
        sets: [{ set: { VCC1: 15, VCC2: 15, VEE1: -15, VEE2: -15, R1: 1500, R2: 1500 }, good: [158] }, { set: { VCC1: 12, VCC2: 12, VEE1: -12, VEE2: -12, R1: 1500, R2: 1500 }, good: [200] }, { set: { VCC1: 9, VCC2: 9, VEE1: -9, VEE2: -9, R1: 1000, R2: 1000 }, good: [182] }],
        ok: r => out(r).thd < 0.02 && rest(r) <= 0.02, why: r => $t`通电以后 RP 两端是 ${fmt(r.v('Q1.b') - r.v('Q2.b'), 'V')}。三只电阻串成一串，先算这一串的电流：（两个电源之间的电压 − 1.5）÷（R1 + R2）。`
      },
      hints: ['三极管的基极要比发射极高出约 0.6 V 才肯导通。两只管子一上一下，两个基极之间得先隔开一段电压。', 'RP 越大，两个基极隔得越开。让 RP 两端有 1.5 V 左右就够了，一般一两百欧。再大，不出声的时候也有电流从上面直通下面，管子白白发烫。', { t: '教程里讲功率放大的那一章，看完关掉那一页就能接着修。', go: A + '#ch14' }],
      demo: v => v ? [[$t('RP 加大到 180 Ω，两端约 1.5 V，两只管子都微微醒着。'), 'val', 'RP', 180]] : [[$t('RP 加大到 130 Ω，两端约 1.5 V，两只管子都微微醒着。'), 'val', 'RP', 130]],
      win: '全睡着，省电但声音发毛；全醒着，干净但发烫。微微醒着正好，这种接法叫甲乙类。'
    },
    {
      id: 'a16', t: '有气无力的木吉他',
      story: '木吉他上贴了拾音片，插上音箱却有气无力。拾音片很娇气，只给得出一丁点电流，所以用 MOS 管来接。可是 CS 这只电容有一头没接，声音放不大。',
      size: [38, 28], edit: ['CS', 'RG'], sound: true, lamp: 'LS1', loud: r => Math.min(1, out(r).amp / 0.25),
      intro: [{ at: 'LS1', t: '吉他弹得再用力，音箱也有气无力。' }, { at: 'CS.1', t: '这只电容有一头没接。接到哪里，声音才放得大？' }],
      guide: ({ c, wire }) => wire ? [wire, $t('再点一根线，看波形')] : loose(c, 'CS.1') ? ['CS.1', $t('点这只空脚')] : null,
      base: {
        probes: { A: 'LS1.1', B: 'M1.g' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 15, r: 1, v: 0.02, f0: 440, rs: 100000, name: '拾音片', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 8, y: 13, v: 1e-6, lock: 1 }, { id: 'J1', k: 'J', x: 12, y: 13 }, { id: 'RG', k: 'R', x: 12, y: 16, r: 1, v: 100000 }, { id: 'J4', k: 'J', x: 12, y: 20 }, { id: 'R2', k: 'R', x: 12, y: 23, r: 1, v: 10000, lock: 1 }, { id: 'R1', k: 'R', x: 16, y: 20, v: 20000, lock: 1 }, { id: 'VCC1', k: 'PWR', x: 19, y: 17, v: 12, name: '电源', lock: 1 },
          { id: 'M1', k: 'NMOS', x: 22, y: 13, v: 2, kk: 0.002, lock: 1 }, { id: 'VCC2', k: 'PWR', x: 23, y: 2, v: 12, name: '电源', lock: 1 }, { id: 'RD', k: 'R', x: 23, y: 6, r: 1, v: 4700, lock: 1 }, { id: 'J2', k: 'J', x: 23, y: 9 }, { id: 'J3', k: 'J', x: 23, y: 17 }, { id: 'RS', k: 'R', x: 23, y: 21, r: 1, v: 1500, lock: 1 }, { id: 'CS', k: 'C', x: 28, y: 21, r: 1, v: 1e-4 },
          { id: 'C2', k: 'C', x: 28, y: 9, v: 1e-5, lock: 1 }, { id: 'LS1', k: 'SPK', x: 34, y: 13, r: 1, v: 100000, name: '音箱', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 4, y: 26 }, { id: 'G2', k: 'GND', x: 12, y: 26 }, { id: 'G3', k: 'GND', x: 23, y: 26 }, { id: 'G4', k: 'GND', x: 28, y: 26 }, { id: 'G5', k: 'GND', x: 34, y: 26 }],
        wires: [['S1.2', 'G1.1', 1], ['S1.1', 'C1.1', 1], ['C1.2', 'J1.1', 1], ['J1.1', 'M1.g', 1], ['J1.1', 'RG.1', 1], ['RG.2', 'J4.1', 1], ['J4.1', 'R2.1', 1], ['R2.2', 'G2.1', 1], ['J4.1', 'R1.1', 1], ['R1.2', 'VCC1.1', 1], ['VCC2.1', 'RD.1', 1], ['RD.2', 'J2.1', 1], ['J2.1', 'M1.d', 1], ['M1.s', 'J3.1', 1], ['J3.1', 'RS.1', 1], ['RS.2', 'G3.1', 1], ['CS.2', 'G4.1', 1], ['J2.1', 'C2.1', 1], ['C2.2', 'LS1.1', 1], ['LS1.2', 'G5.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: { rs: 220000 }, RG: 200000 } }],
      star1: { t: '让音箱上的峰值到 100 mV', ok: r => out(r).amp >= 0.1 && out(r).thd < 0.05, why: r => $t`音箱上只有 ${fmt(out(r).amp, 'V')}。声音一大，源极也跟着抬，把自己的劲抵掉了。` },
      star2: { t: '别压着拾音片：它的声音九成要到得了栅极', ok: r => out(r).amp >= 0.1 && near(got(r), 1, 0.12), why: r => out(r).amp < 0.1 ? $t('先让声音够大。') : $t`栅极上只剩 ${pc(got(r))}，别的都被 RG 拉走了。RG 再大一些。` },
      star3: {
        t: '先算 RG，再通电',
        ask: s => $t`换了一片拾音片，它自己的电阻有 ${fmt(s.S1.rs, 'Ω')}。要让它的声音有 ${s.pct}% 到得了栅极，RG 选多大？（写成 1.2M 这样）`, put: ['RG'],
        sets: [{ set: { S1: { rs: 150000 }, pct: 80 }, good: [600000] }, { set: { S1: { rs: 300000 }, pct: 75 }, good: [900000] }, { set: { S1: { rs: 100000 }, pct: 90 }, good: [900000] }],
        ok: (r, c, s) => near(got(r), s.pct / 100, 0.03), why: r => $t`通电以后到了 ${pc(got(r))}。拾音片的电阻和 RG 串成一串，栅极拿到的是 RG 那一份：RG ÷（RG + 拾音片的电阻）。`
      },
      hints: ['RS 能让管子站得稳，可它对声音也刹车。要给声音单独开一条路，绕过 RS。', '电容挡住直流，放行声音。把 CS 的空脚接到源极，直流还走 RS，声音走电容。接好以后把 RG 加大到 1 MΩ 以上：栅极几乎不要电流，RG 大一点没关系。', { t: '教程里讲 MOS 共源放大的那一章，看完关掉那一页就能接着修。', go: A + '#ch16' }],
      demo: () => [[$t('把空脚接到源极：直流照样走电阻，声音从电容过去。'), 'wire', 'CS.1', 'J3.1']],
      win: 'MOS 管的栅极几乎不要电流，娇气的信号源也带得动它。这是它比三极管省心的地方。'
    },
    {
      id: 'a17', t: '带重影的大屏幕',
      story: '广场大屏幕上，黑白交界的地方总多出几道影子。信号从控制室拉了很长一根线过来，这根线像一只电容，运放推着它就晃起来。RI 是防晃的，现在只有一两欧。',
      size: [35, 19], edit: ['RI'], lamp: 'R1',
      intro: [{ at: 'R1', t: '黑白交界的地方，多出几道影子。' }, { at: 'CL', t: '这根线太长了，像一只电容挂在运放后面。' }, { at: 'RI', t: '这只电阻是防晃的，现在只有一两欧。' }],
      guide: ({ c, sel }) => c.parts.find(p => p.id === 'RI').v > 5 ? null : sel === 'RI' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['RI', $t('点这只电阻')],
      base: {
        probes: { A: 'R1.1', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 12, r: 1, v: 1, f0: 5000, sq: 1, name: '黑白信号', lock: 1, left: 1 }, { id: 'U1', k: 'OA', x: 13, y: 9, lock: 1 }, { id: 'J1', k: 'J', x: 9, y: 4 }, { id: 'J2', k: 'J', x: 18, y: 9 }, { id: 'RI', k: 'R', x: 22, y: 9, v: 1 }, { id: 'J3', k: 'J', x: 26, y: 9 }, { id: 'CL', k: 'C', x: 26, y: 13, r: 1, v: 1e-7, name: '长线', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 31, y: 13, r: 1, v: 100000, name: '屏幕', lock: 1 },
          { id: 'G1', k: 'GND', x: 4, y: 17 }, { id: 'G2', k: 'GND', x: 26, y: 17 }, { id: 'G3', k: 'GND', x: 31, y: 17 }],
        wires: [['S1.2', 'G1.1', 1], ['S1.1', 'U1.p', 1], ['U1.n', 'J1.1', 1], ['J1.1', 'J2.1', 1], ['U1.o', 'J2.1', 1], ['J2.1', 'RI.1', 1], ['RI.2', 'J3.1', 1], ['J3.1', 'CL.1', 1], ['J3.1', 'R1.1', 1], ['CL.2', 'G2.1', 1], ['R1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { CL: 1.5e-7, RI: 2 } }],
      star1: { t: '去掉影子：冲过头不超过 5%', ok: r => edge(r).end > 0.95 && edge(r).over < 0.05, why: r => edge(r).end <= 0.95 ? $t('现在太慢了，还没追到位，信号就又翻了。') : $t`每次一变就冲过头 ${pc(edge(r).over)}，来回晃几下才停。` },
      star2: { t: '还要跟得上：20 µs 之内站稳', ok: r => edge(r).end > 0.95 && edge(r).over < 0.05 && edge(r).t <= 2.05e-5, why: r => edge(r).over >= 0.05 ? $t('先把影子去掉。') : $t`现在要 ${sec(edge(r).t)} 才站稳，交界的地方会糊。RI 小一点。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`换了一根线，相当于 ${fmt(s.CL, 'F')}。要在约 ${s.us} µs 里追到 98%，RI 选多大？`, put: ['RI'],
        sets: [{ set: { CL: 1e-7, us: 30 }, good: [75] }, { set: { CL: 4.7e-8, us: 20 }, good: [106] }, { set: { CL: 2.2e-7, us: 40 }, good: [45] }],
        ok: (r, c, s) => edge(r).over < 0.05 && edge(r).t > s.us * 0.85e-6 && edge(r).t < s.us * 1.25e-6, why: r => $t`通电以后要 ${sec(edge(r).t)}。追到 98% 大约要 4 个 R × C，运放自己还会再慢一点点。`
      },
      hints: ['运放一边看着输出一边改。线上的电容让输出慢半拍，运放看到的总是旧的，于是改过了头。', '在运放和长线之间隔一只几十欧的电阻，运放就先看到自己的输出，不再被长线拖住。太大也不行：电阻和长线会一起把信号拖慢。', { t: '教程里讲运放实际使用的那一章，看完关掉那一页就能接着修。', go: A + '#ch17' }],
      demo: () => [[$t('隔一只 33 Ω 的电阻，运放不再直接推着长线，就不晃了。'), 'val', 'RI', 33]],
      win: '纸上算对的运放，接一根长线就可能晃起来。输出后面隔几十欧，是实物里常见的一招。'
    },
    {
      id: 'a18', t: '说谎的示波器',
      story: '修理铺里，好好的方波接上示波器，角却变了形。板子没毛病，是量它的那根探头没调好。探头里藏着一只可以调的小电容 C1。',
      size: [31, 21], edit: ['C1'], lists: { C1: PICO }, lamp: 'R2', loud: null,
      intro: [{ at: 'S1', t: '这里出来的是方方正正的波，没毛病。' }, { at: 'R2', t: '示波器上看，角却变了形。' }, { at: 'C1', t: '探头里的这只小电容没调好。' }],
      guide: ({ c, sel }) => near(c.parts.find(p => p.id === 'C1').v, 9.5e-12, 0.45) ? null : sel === 'C1' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['C1', $t('点这只电容')],
      base: {
        probes: { A: 'R2.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 12, r: 1, v: 1, f0: 1000, sq: 1, name: '标准方波', lock: 1, left: 1 }, { id: 'J1', k: 'J', x: 9, y: 7 }, { id: 'R1', k: 'R', x: 13, y: 4, v: 9e6, name: '探头', lock: 1 }, { id: 'C1', k: 'C', x: 13, y: 10, v: 3.3e-12 }, { id: 'J2', k: 'J', x: 17, y: 7 }, { id: 'J3', k: 'J', x: 21, y: 7 }, { id: 'C2', k: 'C', x: 21, y: 12, r: 1, v: 1e-10, name: '电缆', lock: 1, left: 1 }, { id: 'R2', k: 'R', x: 27, y: 12, r: 1, v: 1e6, name: '示波器', lock: 1 },
          { id: 'G1', k: 'GND', x: 4, y: 17 }, { id: 'G2', k: 'GND', x: 21, y: 17 }, { id: 'G3', k: 'GND', x: 27, y: 17 }],
        wires: [['S1.2', 'G1.1', 1], ['S1.1', 'J1.1', 1], ['J1.1', 'R1.1', 1], ['J1.1', 'C1.1', 1], ['R1.2', 'J2.1', 1], ['C1.2', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'C2.1', 1], ['J3.1', 'R2.1', 1], ['C2.2', 'G2.1', 1], ['R2.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { C2: 6.8e-11, C1: 1.8e-11 } }],
      star1: { t: '让方波的角回来：塌或翘不超过 10%', ok: r => Math.abs(corner(r)) <= 0.1, why: r => corner(r) < 0 ? $t`角还塌着 ${pc(-corner(r))}。C1 大一点。` : $t`角翘出来 ${pc(corner(r))}，调过头了。C1 小一点。` },
      star2: { t: '调平：塌或翘不超过 3%', ok: r => Math.abs(corner(r)) <= 0.03, why: r => corner(r) < 0 ? $t`角还塌着 ${pc(-corner(r))}。C1 大一点。` : $t`角翘出来 ${pc(corner(r))}，调过头了。C1 小一点。` },
      star3: {
        t: '先算 C1，再接上去',
        ask: s => $t`探头里的电阻是 9 MΩ，示波器是 1 MΩ。换了一根电缆，连同示波器一共 ${Math.round(s.C2 * 1e12)} pF。C1 调到多少，方波才是平的？（写成 5p 这样）`, put: ['C1'],
        sets: [{ set: { C2: 7.2e-11 }, good: [8e-12] }, { set: { C2: 1.35e-10 }, good: [1.5e-11] }, { set: { C2: 1.08e-10 }, good: [1.2e-11] }],
        ok: r => Math.abs(corner(r)) <= 0.04, why: r => corner(r) < 0 ? $t`接上以后角塌了 ${pc(-corner(r))}。上下两段的 R × C 要一样大。` : $t`接上以后角翘了 ${pc(corner(r))}。上下两段的 R × C 要一样大。`
      },
      hints: ['方波翻的那一瞬间，走的是电容；平的那一段，走的是电阻。两条路分到的份数一样，角才是方的。', '电阻是 9 比 1，示波器那边只分到一成。电容要反过来：C1 是电缆那只的九分之一：拿电缆的 pF 数除以 9。', { t: '教程里讲调试与测量的那一章，看完关掉那一页就能接着修。', go: A + '#ch18' }],
      demo: v => v ? [[$t('68 ÷ 9 ≈ 7.5，C1 调到 7.5 pF，角就平了。'), 'val', 'C1', 7.5e-12]] : [[$t('100 ÷ 9 ≈ 11，C1 调到 11 pF，角就平了。'), 'val', 'C1', 1.1e-11]],
      win: '看到怪波形，先怀疑量它的工具。真的示波器上有一个标准方波，就是给你调探头用的。'
    },
    {
      id: 'a19', t: '称不出菜的电子秤',
      story: '菜市场的电子秤，放上满满一篮菜，数字也几乎不动。秤底下的传感器只给得出几毫伏，中间的放大倍数差得太远，数字还跟着市电一起抖。',
      size: [37, 23], edit: ['RF', 'C3'], lamp: 'R4',
      intro: [{ at: 'V1', t: '放满了菜，传感器只给得出几毫伏。' }, { at: 'R4', t: '显示屏要到 3 V 才算满。' }, { at: 'RF', t: '放大多少倍，由这只电阻定。' }],
      guide: ({ c, sel }) => c.parts.find(p => p.id === 'RF').v > 1.5e4 ? null : sel === 'RF' ? ['.b-info [type=range]', $t('左右拖，看显示屏的电压')] : ['RF', $t('点这只电阻')],
      base: {
        probes: { A: 'R4.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 10, r: 1, v: 1e-4, f0: 50, name: '市电干扰', lock: 1, left: 1 }, { id: 'V1', k: 'V', x: 4, y: 15, r: 1, v: 0.01, name: '传感器', lock: 1, left: 1 }, { id: 'U1', k: 'OA', x: 15, y: 9, f: 1, lock: 1 }, { id: 'J1', k: 'J', x: 11, y: 14 }, { id: 'R1', k: 'R', x: 11, y: 17, r: 1, v: 1000, lock: 1, left: 1 }, { id: 'RF', k: 'R', x: 15, y: 14, v: 10000 }, { id: 'J2', k: 'J', x: 20, y: 9 },
          { id: 'R3', k: 'R', x: 24, y: 9, v: 10000, lock: 1 }, { id: 'J3', k: 'J', x: 28, y: 9 }, { id: 'C3', k: 'C', x: 28, y: 13, r: 1, v: 1e-7, left: 1 }, { id: 'R4', k: 'R', x: 33, y: 13, r: 1, v: 1e6, name: '显示屏', lock: 1 },
          { id: 'G1', k: 'GND', x: 4, y: 21 }, { id: 'G2', k: 'GND', x: 11, y: 21 }, { id: 'G3', k: 'GND', x: 28, y: 21 }, { id: 'G4', k: 'GND', x: 33, y: 21 }],
        wires: [['S1.2', 'V1.1', 1], ['V1.2', 'G1.1', 1], ['S1.1', 'U1.p', 1], ['U1.n', 'J1.1', 1], ['J1.1', 'R1.1', 1], ['R1.2', 'G2.1', 1], ['J1.1', 'RF.1', 1], ['RF.2', 'J2.1', 1], ['U1.o', 'J2.1', 1], ['J2.1', 'R3.1', 1], ['R3.2', 'J3.1', 1], ['J3.1', 'C3.1', 1], ['J3.1', 'R4.1', 1], ['C3.2', 'G3.1', 1], ['R4.2', 'G4.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 0.005, S1: 5e-5 } }],
      star1: { t: '让满篮菜显示到 2.7 至 3.3 V', ok: r => near(r.u('R4'), 3, 0.1), why: r => r.u('R4') > 3 ? $t`现在是 ${fmt(r.u('R4'), 'V')}，超过了显示屏的量程，再多放菜也看不出来。` : $t`现在只有 ${fmt(r.u('R4'), 'V')}，显示屏的量程几乎没用上。` },
      star2: { t: '数字站稳：抖动不到 5 mV，半秒之内要读得出', ok: (r, c) => near(r.u('R4'), 3, 0.1) && shake(r) < 0.005 && 4 * slow(c) <= 0.5, why: (r, c) => !near(r.u('R4'), 3, 0.1) ? $t('先让满篮菜显示到位。') : shake(r) >= 0.005 ? $t`现在还抖着 ${fmt(shake(r), 'V')}，最后一位数跳个不停。C3 大一点。` : $t`不抖了，可放上菜要等 ${sec(4 * slow(c))} 才读得准。C3 小一点。` },
      star3: {
        t: '先算放大倍数，再通电',
        ask: s => $t`换了一台秤，满量程时传感器给 ${+(s.V1 * 1000).toFixed(1)} mV，R1 是 ${fmt(s.R1, 'Ω')}。要让显示屏正好到 3 V，RF 选多大？`, put: ['RF'],
        sets: [{ set: { V1: 0.02, R1: 1000, C3: 1e-5, RF: 10000 }, good: [149000] }, { set: { V1: 0.0075, R1: 470, C3: 1e-5, RF: 10000 }, good: [187500] }, { set: { V1: 0.015, R1: 2000, C3: 1e-5, RF: 10000 }, good: [398000] }],
        ok: r => near(r.u('R4'), 3, 0.05), why: r => $t`通电以后是 ${fmt(r.u('R4'), 'V')}。先算要放大多少倍，再用：倍数 = 1 + RF ÷ R1。`
      },
      hints: ['满篮菜只有 5 到 10 mV，显示屏要 3 V，得放大几百倍：3 V ÷ 传感器的电压。现在只有 11 倍。', '倍数 = 1 + RF ÷ R1，R1 是 1 kΩ：要放大几百倍，RF 就要几百 kΩ。抖动用 C3 压：越大越稳，也越慢，10 µF 正好。', { t: '教程里讲信号链与 ADC 的那一章，看完关掉那一页就能接着修。', go: A + '#ch19' }],
      demo: v => v ? [[$t('要放大约 600 倍，RF 选 620 kΩ。'), 'val', 'RF', 620000], [$t('C3 加大到 10 µF，把市电的抖动压下去。'), 'val', 'C3', 1e-5]] : [[$t('要放大约 300 倍，RF 选 300 kΩ。'), 'val', 'RF', 300000], [$t('C3 加大到 10 µF，把市电的抖动压下去。'), 'val', 'C3', 1e-5]],
      win: '传感器给的总是很小。先放大到刚好用满量程，再滤掉抖动，最后才交给数字去读。'
    },
    {
      id: 'aX', boss: 1, t: '一台小音响整台修响',
      story: '捡来一台小音响，三处一起坏：电源里断了一个元件，前级三极管没站好，去喇叭的线也掉了。前面学的全用上。',
      size: [50, 26], edit: ['R2', 'CF'], swap: true, sound: true, lamp: 'LS1', rough: r => mess(r) > 0.3, loud: r => Math.min(1, sing(r)),
      jobs: [{ at: 'D1', t: '换掉坏元件', ok: (r, c) => !c.parts.some(p => p.bad) }, { at: 'Q1', t: '前级站好', ok: r => { const m = r.v('Q1.c') / r.v('CF.1'); return m >= 0.4 && m <= 0.7; } }, { at: 'C3', t: '接好喇叭', ok: (r, c) => tie(c, 'C3.1', 'Q2.e') }],
      intro: [{ at: 'J3', t: '第一处：电源里有一个元件断了。' }, { at: 'R2', t: '第二处：前级的三极管没站好。' }, { at: 'C3.1', t: '第三处：去喇叭的线掉了。' }],
      guide: ({ c, sel, wire, n }) => {
        if (c.parts.some(p => p.bad)) return sel ? null : [['D1', 'D2', 'CF', 'D4', 'D3'][n % 5], $t('挨个看：光点过不去的，就是坏的')];
        if (loose(c, 'C3.1')) return wire ? ['J12.1', $t('再点第二只三极管的下面')] : ['C3.1', $t('点这个松开的线头')];
        return c.parts.find(p => p.id === 'R2').v > 5000 ? null : sel === 'R2' ? ['.b-info [type=range]', $t('左右拖，看波形')] : ['R2', $t('还有这里没修')];
      },
      base: {
        probes: { A: 'LS1.1', B: 'CF.1' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 12, r: 1, v: 13, f0: 50, rs: 0.5, name: '变压器', lock: 1, left: 1 }, { id: 'D1', k: 'D', x: 8, y: 9, r: 3 }, { id: 'D2', k: 'D', x: 13, y: 9, r: 3 }, { id: 'D3', k: 'D', x: 8, y: 15, r: 3 }, { id: 'D4', k: 'D', x: 13, y: 15, r: 3 },
          { id: 'J1', k: 'J', x: 8, y: 12 }, { id: 'J2', k: 'J', x: 13, y: 12 }, { id: 'J3', k: 'J', x: 13, y: 4 }, { id: 'J4', k: 'J', x: 13, y: 18 }, { id: 'J5', k: 'J', x: 17, y: 4 }, { id: 'J6', k: 'J', x: 17, y: 18 }, { id: 'CF', k: 'C', x: 17, y: 12, r: 1, v: 2.2e-4 }, { id: 'G1', k: 'GND', x: 17, y: 23 },
          { id: 'S2', k: 'S', x: 22, y: 20, r: 1, v: 0.3, f0: 500, name: '音源', lock: 1, left: 1 }, { id: 'C1', k: 'C', x: 22, y: 15, r: 1, v: 1e-6, lock: 1, left: 1 }, { id: 'G2', k: 'GND', x: 22, y: 23 }, { id: 'J7', k: 'J', x: 26, y: 4 }, { id: 'R1', k: 'R', x: 26, y: 8, r: 1, v: 47000, lock: 1, left: 1 }, { id: 'J8', k: 'J', x: 26, y: 12 }, { id: 'R2', k: 'R', x: 26, y: 17, r: 1, v: 2200 }, { id: 'G3', k: 'GND', x: 26, y: 23 },
          { id: 'J9', k: 'J', x: 32, y: 4 }, { id: 'RC', k: 'R', x: 32, y: 7, r: 1, v: 4700, lock: 1, left: 1 }, { id: 'J10', k: 'J', x: 32, y: 10 }, { id: 'Q1', k: 'NPN', x: 31, y: 13, v: 200, lock: 1 }, { id: 'RE', k: 'R', x: 32, y: 18, r: 1, v: 1000, lock: 1 }, { id: 'G4', k: 'GND', x: 32, y: 23 },
          { id: 'Q2', k: 'NPN', x: 37, y: 10, v: 200, lock: 1 }, { id: 'J12', k: 'J', x: 38, y: 14 }, { id: 'RL', k: 'R', x: 38, y: 18, r: 1, v: 680, lock: 1 }, { id: 'G5', k: 'GND', x: 38, y: 23 }, { id: 'C3', k: 'C', x: 42, y: 14, v: 2.2e-4, lock: 1 }, { id: 'LS1', k: 'SPK', x: 46, y: 18, r: 1, v: 150, name: '喇叭', lock: 1 }, { id: 'G6', k: 'GND', x: 46, y: 23 }],
        wires: [['S1.1', 'J1.1', 1], ['S1.2', 'J2.1', 1], ['D1.1', 'J1.1', 1], ['D3.2', 'J1.1', 1], ['D2.1', 'J2.1', 1], ['D4.2', 'J2.1', 1], ['D1.2', 'J3.1', 1], ['D2.2', 'J3.1', 1], ['J3.1', 'J5.1', 1], ['J5.1', 'CF.1', 1], ['D3.1', 'J4.1', 1], ['D4.1', 'J4.1', 1], ['J4.1', 'J6.1', 1], ['J6.1', 'CF.2', 1], ['J6.1', 'G1.1', 1], ['J5.1', 'J7.1', 1], ['J7.1', 'R1.1', 1], ['R1.2', 'J8.1', 1], ['J8.1', 'R2.1', 1], ['R2.2', 'G3.1', 1], ['C1.1', 'J8.1', 1], ['C1.2', 'S2.1', 1], ['S2.2', 'G2.1', 1], ['J8.1', 'Q1.b', 1], ['J7.1', 'J9.1', 1], ['J9.1', 'RC.1', 1], ['RC.2', 'J10.1', 1], ['J10.1', 'Q1.c', 1], ['Q1.e', 'RE.1', 1], ['RE.2', 'G4.1', 1], ['J10.1', 'Q2.b', 1], ['J9.1', 'Q2.c', 1], ['Q2.e', 'J12.1', 1], ['J12.1', 'RL.1', 1], ['RL.2', 'G5.1', 1], ['C3.2', 'LS1.1', 1], ['LS1.2', 'G6.1', 1]]
      },
      variants: [{ set: {}, bad: 'CF' }, { set: { R2: 47000 }, bad: 'D2' }],
      star1: { t: '修好电源、前级和喇叭', ok: (r, c) => !fix(r, c, 0.9).length, why: (r, c) => $t`还差：${fix(r, c, 0.9).join($t('；'))}。` },
      star2: { t: '调到位：电源起伏压到 0.15 V 以内', ok: (r, c) => !fix(r, c, 0.15).length, why: (r, c) => $t`还差：${fix(r, c, 0.15).join($t('；'))}。` },
      star3: {
        t: '先算滤波电容和偏置电阻，再通电',
        ask: s => $t`换了一台：整流以后约 ${s.vcc} V，整台用电约 ${s.ma} mA，电源起伏要在 ${s.rip} V 左右。R1 是 ${fmt(s.R1, 'Ω')}，基极要 1.8 V。CF 和 R2 各选多大？（CF 写成 1000u 这样）`, put: ['CF', 'R2'],
        sets: [{ set: { S1: 13, R1: 47000, vcc: 11.3, ma: 9, rip: 0.15 }, good: [6e-4, 8900] }, { set: { S1: 16, R1: 68000, vcc: 14.3, ma: 13, rip: 0.2 }, good: [6.5e-4, 9800] }, { set: { S1: 11, R1: 33000, RC: 3900, vcc: 9.3, ma: 7, rip: 0.1 }, good: [7e-4, 7900] }],
        ok: (r, c, s) => near(r.v('Q1.b'), 1.8, 0.12) && dip(r) > s.rip * 0.4 && !fix(r, c, s.rip * 1.3).length, why: (r, c, s) => $t`通电以后电源起伏 ${fmt(dip(r), 'V')}，基极 ${fmt(r.v('Q1.b'), 'V')}。CF = 电流 ÷（100 × 起伏），R2 和 R1 是分压。`
      },
      hints: ['一处一处来，先修电源。电源一鼓一鼓的，后面的读数都不准。点开元件看电流，断了的那个一点电流都没有。', '前级的集电极要停在电源的一半上下，上下才都有地方晃。R2 选 10 kΩ 左右。C3 的空脚接到第二只三极管的发射极，那里推得动喇叭。', { t: '教程里讲直流电源的那一章。前级看第 5 章，推喇叭那一级看第 6 章。', go: A + '#ch15' }],
      demo: v => [v ? [$t('D2 断了，换上新的。'), 'swap', 'D2'] : [$t('滤波电容断了，换上新的。'), 'swap', 'CF'], [$t('R2 选 10 kΩ，前级的集电极就停在中间了。'), 'val', 'R2', 10000], [$t('把去喇叭的线接回第二只三极管的下面。'), 'wire', 'C3.1', 'J12.1']],
      win: '电源供得平，前级站得稳，后级推得动。一台小音响就是这三样连起来的，整条街都听得见了。'
    },
    {
      id: 'd1', t: '报错楼层的电梯',
      story: '电梯用四根线报楼层，四根线各代表 8、4、2、1，通电的加起来就是楼层。现在有两根线头松了，牌子和电梯停的楼层对不上。',
      size: [25, 20], edit: [], flick: ['K8', 'K4', 'K2', 'K1'], tip: '点开关，它就拨过去；点一个线头再点另一个，就接上了。', lamp: 'DS1',
      intro: [{ at: 'DS1', t: '电梯停在 9 楼，牌子上却是 0。' }, { at: 'K8', t: '四根线各代表 8、4、2、1。有两根线头松了。' }],
      guide: ({ c, wire, n }) => { const L = [['K8', 'd3'], ['K4', 'd2'], ['K2', 'd1'], ['K1', 'd0']].filter(([k, d]) => loose(c, k + '.o') || loose(c, 'DS1.' + d)); return !L.length ? ['K1', $t('拨开关，看牌子')] : wire ? ['DS1.' + L[n % L.length][1], $t('接到牌子左边松着的脚。看清数字')] : [L[0][0] + '.o', $t('点这个松开的线头')]; },
      base: {
        parts: [{ id: 'K8', k: 'IN', x: 5, y: 4, on: 1, name: '8' }, { id: 'K4', k: 'IN', x: 5, y: 8, name: '4' }, { id: 'K2', k: 'IN', x: 5, y: 12, name: '2' }, { id: 'K1', k: 'IN', x: 5, y: 16, on: 1, name: '1' }, { id: 'DS1', k: 'DSP', x: 18, y: 10, name: '楼层牌', lock: 1 }],
        wires: [['K8.o', 'DS1.d3', 1], ['K4.o', 'DS1.d2', 1], ['K2.o', 'DS1.d1', 1], ['K1.o', 'DS1.d0', 1]]
      },
      variants: [{ set: {}, cut: ['K8.o', 'K1.o'] }, { set: { K8: { on: 0 }, K4: { on: 1 }, K2: { on: 1 }, K1: { on: 0 } }, cut: ['K4.o', 'K2.o'] }],
      star1: { t: '接好线，每一层都报对', ok: (r, c) => table(c, LIFT).every(q => show4(q) === q.n), why: (r, c) => { const q = first(table(c, LIFT), c, LIFT, q => show4(q) !== q.n); return $t`电梯在 ${q.n} 楼时，牌子上是 ${show4(q)}。`; } },
      star2: { t: '拨开关，让牌子显示 13', ok: r => show4(r) === 13, why: r => $t`现在是 ${show4(r)}。用 8、4、2、1 凑出 13。` },
      demo2: v => (v ? ['K8', 'K2', 'K1'] : ['K4']).map(k => ['', 'flick', k]),
      star3: {
        t: '先写出四根线，再通电',
        ask: s => $t`电梯要去 ${s.n} 楼。8、4、2、1 四根线，通电写 1，不通电写 0，该怎么写？`, bits: { t: '8 4 2 1', n: 4, eg: '0011' }, hold: LIFT, clear: c => flat(c, LIFT, '0000'), apply: (c, w) => flat(c, LIFT, w),
        sets: [6, 11, 14, 7, 10].map(n => ({ set: { n }, good: bin(n, 4) })), ok: (r, c, s) => show4(r) === s.n, why: (r, c, s) => $t`通电以后牌子上是 ${show4(r)}，要的是 ${s.n}。从大的开始：够减 8 就写 1，剩下的再看 4，一路往下。`
      },
      hints: ['看牌子左边的四个脚，旁边写着 8、4、2、1。每个脚要接到写着同一个数字的开关。', '一根线通电，就把它代表的数加上去。比如 5 = 4 + 1，5 楼就要“4”和“1”两根线都通。', { t: '教程里讲二进制的那一章，看完关掉那一页就能接着修。', go: D + '#ch1' }],
      demo: v => v ? [[$t('“4”的线头接到牌子上的 4。'), 'wire', 'K4.o', 'DS1.d2'], [$t('“2”的线头接到牌子上的 2。4 + 2 = 6 楼。'), 'wire', 'K2.o', 'DS1.d1']] : [[$t('“8”的线头接到牌子上的 8。'), 'wire', 'K8.o', 'DS1.d3'], [$t('“1”的线头接到牌子上的 1。8 + 1 = 9 楼。'), 'wire', 'K1.o', 'DS1.d0']],
      win: '每根线只有通和不通，也就是 1 和 0。给每根线定一个分量，四根线就能表示 0 到 15。'
    },
    {
      id: 'd2', t: '一只手也能开的冲床',
      story: '冲床要两只手都按住才许动，这样手就不会伸到下面去。现在只按一只手它也动，因为里面的门装错了。',
      size: [33, 22], edit: [], flick: ['K1', 'K2'], gates: { U1: GATES, U2: GATES }, tip: '点开关，它就拨过去；点中间的门，可以换一种。', lamp: 'EL1',
      intro: [{ at: 'EL1', t: '只按一只手，冲床就动了，太危险。' }, { at: 'U1', t: '两只手的信号都进了这个门。是它装错了。' }],
      guide: ({ c, sel, n }) => sel === 'U1' ? ['.b-gates', $t('换一种，再拨开关试试')] : n % 6 < 3 ? ['U1', $t('点这个门')] : ['K2', $t('拨一下，看冲床')],
      base: {
        parts: [{ id: 'K1', k: 'IN', x: 5, y: 5, on: 1, name: '左手' }, { id: 'K2', k: 'IN', x: 5, y: 13, name: '右手' }, { id: 'J1', k: 'J', x: 9, y: 5 }, { id: 'J2', k: 'J', x: 12, y: 13 }, { id: 'U1', k: 'GT', x: 18, y: 6, g: 'OR' }, { id: 'U2', k: 'GT', x: 18, y: 14, g: 'OR' },
          { id: 'EL1', k: 'BULB', x: 25, y: 8, r: 1, v: 1000, vn: 4.8, name: '冲床', lock: 1 }, { id: 'G1', k: 'GND', x: 25, y: 10 }, { id: 'EL2', k: 'BULB', x: 25, y: 16, r: 1, v: 1000, vn: 4.8, name: '提醒灯', lock: 1 }, { id: 'G2', k: 'GND', x: 25, y: 18 }],
        wires: [['K1.o', 'J1.1', 1], ['J1.1', 'U1.a', 1], ['J1.1', 'U2.b', 1], ['K2.o', 'J2.1', 1], ['J2.1', 'U1.b', 1], ['J2.1', 'U2.a', 1], ['U1.o', 'EL1.1', 1], ['EL1.2', 'G1.1', 1], ['U2.o', 'EL2.1', 1], ['EL2.2', 'G2.1', 1]]
      },
      variants: [{ set: {} }, { set: { U1: { g: 'XOR' }, U2: { g: 'NAND' } } }],
      star1: {
        t: '两只手都按下，冲床才动', ok: (r, c) => table(c, HANDS).every(q => q.bit('EL1.1') === (q.on[0] & q.on[1])),
        why: (r, c) => { const q = first(table(c, HANDS), c, HANDS, q => q.bit('EL1.1') !== (q.on[0] & q.on[1])), n = q.on[0] + q.on[1]; return n === 2 ? $t('两只手都按下了，冲床却不动。') : n ? $t`只按${q.on[0] ? $t('左手') : $t('右手')}，冲床就动了。` : $t('一只手都没按，冲床自己就动了。'); }
      },
      star2: {
        t: '再让提醒灯只在“只按了一只手”的时候亮', ok: (r, c) => table(c, HANDS).every(q => q.bit('EL1.1') === (q.on[0] & q.on[1]) && q.bit('EL2.1') === (q.on[0] ^ q.on[1])),
        why: (r, c) => { const q = first(table(c, HANDS), c, HANDS, q => q.bit('EL2.1') !== (q.on[0] ^ q.on[1])); if (!q) return $t('提醒灯对了，冲床又不对了。上面的门要保持“两只手都按下才动”。'); const n = q.on[0] + q.on[1]; return n === 1 ? $t`只按${q.on[0] ? $t('左手') : $t('右手')}，提醒灯没亮。` : n ? $t('两只手都按下了，提醒灯还亮着。') : $t('一只手都没按，提醒灯就亮了。'); }
      },
      demo2: [['', 'gate', 'U2', 'XOR']],
      star3: {
        t: '先写出结果，再换上新的门',
        ask: s => $t`把冲床的门换成${gateName(s.g)}。两只手依次是 00、01、10、11（0 松开，1 按下），冲床动写 1，不动写 0，该怎么写？`, bits: { t: '00 01 10 11', n: 4, eg: '0111' }, hold: ['K1', 'K2', 'U1', 'U2'], clear: c => flat(c, HANDS, '00'), apply: (c, w, s) => { c.parts.find(p => p.id === 'U1').g = s.g; },
        sets: [['NAND', '1110'], ['NOR', '1000'], ['XNOR', '1001'], ['XOR', '0110']].map(([g, good]) => ({ set: { g }, good })), ok: (r, c, s, w) => table(c, HANDS).map(q => q.bit('EL1.1')).join('') === w,
        why: (r, c, s, w) => { const q = table(c, HANDS).find(q => q.bit('EL1.1') !== +w[q.n]); return $t`两只手是 ${q.on.join('')} 的时候，${gateName(s.g)}给的是 ${q.bit('EL1.1')}，你写的是 ${w[q.n]}。`; }
      },
      hints: ['上面的门只管冲床。它现在装错了：只按一只手，它就给 1。', '要“两个都是 1”才给 1 的，是与门，门上写着 &。提醒灯要的是“两个不一样”，那是异或门，写着 =1。', { t: '教程里讲逻辑门的那一章，看完关掉那一页就能接着修。', go: D + '#ch2' }],
      demo: () => [[$t('点一下上面的门。'), 'sel', 'U1'], [$t('换成与门：两个输入都是 1，才给 1。'), 'gate', 'U1', 'AND']],
      win: '与门要两个都是 1，或门有一个 1 就行，异或门要两个不一样。装哪种门，机器就守哪条规矩。'
    },
    {
      id: 'd3', t: '空了也不抽水的水塔',
      story: '水塔里有低、中、高三只探头，泡在水里就给 1。水没到中间，水泵就该抽水。现在该抽的时候，水泵却停着：规则表里有一格填错了。',
      size: [28, 18], edit: [], flick: ['K1', 'K2', 'K3'], map: ['KM1'], tip: '点探头，水就到那里；点图上的格子，0 和 1 就对调。', lamp: 'EL1',
      intro: [{ at: 'EL1', t: '水塔全空了，水泵却停着。' }, { at: 'KM1', t: '规则都写在这张图里，每一格管一种水位。有一格填错了。' }],
      guide: ({ c, n }) => n % 6 < 3 ? [spot(c), $t('虚线框是现在的水位对应的那一格')] : ['K1', $t('拨一下')],
      base: {
        parts: [{ id: 'K1', k: 'IN', x: 3, y: 4, name: '低' }, { id: 'K2', k: 'IN', x: 3, y: 9, name: '中' }, { id: 'K3', k: 'IN', x: 3, y: 14, name: '高' }, { id: 'KM1', k: 'KM', x: 14, y: 9, m: '00001000', dc: [1, 2, 3, 5], names: ['低', '中', '高'], name: '规则表' },
          { id: 'EL1', k: 'BULB', x: 23, y: 11, r: 1, v: 1000, vn: 4.8, name: '水泵', lock: 1 }, { id: 'G1', k: 'GND', x: 23, y: 13 }],
        wires: [['K1.o', 'KM1.a', 1], ['K2.o', 'KM1.b', 1], ['K3.o', 'KM1.c', 1], ['KM1.o', 'EL1.1', 1], ['EL1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { KM1: { m: '10000000' }, K1: { on: 1 } } }],
      star1: {
        t: '水没到中间就抽，到了就停', ok: (r, c) => table(c, WET).every(q => !REAL.includes(q.n) || pump(q)),
        why: (r, c) => { const q = first(table(c, WET), c, WET, q => REAL.includes(q.n) && !pump(q)), at = [$t('水塔全空'), $t('水刚到低的探头'), $t('水到了中间'), $t('水到了最高')][q.on[0] + q.on[1] + q.on[2]]; return q.on[1] ? $t`${at}，水泵还在抽。` : $t`${at}，水泵却没有抽。`; }
      },
      star2: {
        t: '把圈画到最大：只看一只探头就够', ok: (r, c) => { const q = Sim.loops(c.parts.find(p => p.id === 'KM1').m); return table(c, WET).every(z => !REAL.includes(z.n) || pump(z)) && q.n === 1 && q.lits === 1; },
        why: (r, c) => { if (!table(c, WET).every(z => !REAL.includes(z.n) || pump(z))) return $t('没打 × 的四格是真的水位，规则不能改坏。'); const q = Sim.loops(c.parts.find(p => p.id === 'KM1').m); return q.n > 1 ? $t`现在要画 ${q.n} 个圈。挨着的 1 才能圈到一起。` : $t`这个圈要看 ${q.lits} 只探头。打 × 的格子不可能出现，填 0 填 1 都行，可以借来把圈画大。`; }
      },
      demo2: [['', 'cell', 'KM1', 1], ['', 'cell', 'KM1', 5]],
      star3: {
        t: '先写出八个格子，再通电',
        ask: s => $t`换一条规则：${s.rule}，水泵才转。八个格子该怎么填？先写上面一排，再写下面一排，从左到右。`, bits: { t: '八个格子', n: 8, eg: '00010001' }, hold: ['K1', 'K2', 'K3', 'KM1'], clear: c => { const p = c.parts.find(p => p.id === 'KM1'); p.m = '00000000'; p.dc = []; flat(c, WET, '000'); }, apply: (c, w) => { c.parts.find(p => p.id === 'KM1').m = w; },
        sets: [{ set: { rule: '三只探头里至少有两只是 1' }, good: '00100111' }, { set: { rule: '三只探头里正好有一只是 1' }, good: '01011000' }, { set: { rule: '“中”和“高”都是 1' }, good: '00100010' }, { set: { rule: '“低”是 1，“高”是 0' }, good: '00001001' }],
        ok: (r, c, s, w) => { const g = LEVELS.find(l => l.id === 'd3').star3.sets.find(q => q.set.rule === s.rule).good; return table(c, WET).every(q => q.bit('KM1.o') === +g[Sim.cell(...q.on)]); },
        why: (r, c, s, w) => { const g = LEVELS.find(l => l.id === 'd3').star3.sets.find(q => q.set.rule === s.rule).good, k = [...g].filter((x, i) => x !== w[i]).length; return $t`有 ${k} 个格子不对。一格一格代进去看。小心：上面的列是 00、01、11、10，11 排在 10 前面。`; }
      },
      hints: ['拨一拨三只探头，虚线框会搬家。它停在哪一格，现在就照哪一格办事。', '打 × 的格子不可能出现：低的没湿，中间的不会先湿。真的水位只有四种，先把这四格填对。', { t: '教程里讲卡诺图的那一章，看完关掉那一页就能接着修。', go: D + '#ch3' }],
      demo: v => v ? [[$t('水刚到低的探头，还没到中间，也该抽水。把这一格改成 1。'), 'cell', 'KM1', 4]] : [[$t('水塔全空，是左上角这一格。把它改成 1。'), 'cell', 'KM1', 0]],
      win: '挨着的格子只差一个条件，圈在一起，那个条件就不用看了。圈越大，要看的东西越少，电路也越省。'
    },
    {
      id: 'd4', t: '一直响的仓库警报',
      story: '前门、后门各有一只门磁，门一开就把长线拉到 0 V，警报就响。现在门都关着，警报也一直响：电缆受潮漏电，把线上的电压拖低了。',
      size: [37, 21], edit: ['R1'], flick: ['K1', 'K2'], tip: '点开关，门就打开或关上；点黄色的元件改数值。', lamp: 'U1',
      intro: [{ at: 'EL1', t: '门都关着，警报却一直响。' }, { at: 'RX', t: '电缆受潮，在这里漏电，线上的电压被拖低了。' }, { at: 'R1', t: '把线拉到 5 V 的，只有这一只电阻。' }],
      guide: ({ sel }) => sel === 'R1' ? ['.b-info [type=range]', $t('左右拖，看警报灯')] : ['R1', $t('点这只电阻')],
      base: {
        parts: [{ id: 'VCC1', k: 'PWR', x: 9, y: 3, v: 5, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 9, y: 5, r: 1, v: 1e6 }, { id: 'J1', k: 'J', x: 9, y: 8 }, { id: 'J2', k: 'J', x: 18, y: 8 }, { id: 'J3', k: 'J', x: 22, y: 8 },
          { id: 'K1', k: 'IN', x: 3, y: 12, name: '前门' }, { id: 'M1', k: 'NMOS', x: 8, y: 12, v: 2, kk: 2e-3, name: '门磁 1', lock: 1 }, { id: 'G1', k: 'GND', x: 9, y: 15 }, { id: 'K2', k: 'IN', x: 13, y: 16, name: '后门' }, { id: 'M2', k: 'NMOS', x: 17, y: 12, v: 2, kk: 2e-3, name: '门磁 2', lock: 1 }, { id: 'G2', k: 'GND', x: 18, y: 15 },
          { id: 'RX', k: 'R', x: 22, y: 12, r: 1, v: 220000, name: '漏电', lock: 1 }, { id: 'G3', k: 'GND', x: 22, y: 15 }, { id: 'U1', k: 'INV', x: 26, y: 8, lock: 1 }, { id: 'EL1', k: 'BULB', x: 31, y: 11, r: 1, v: 1000, vn: 4.8, name: '警报', lock: 1 }, { id: 'G4', k: 'GND', x: 31, y: 15 }],
        wires: [['VCC1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'U1.a', 1], ['J3.1', 'RX.1', 1], ['RX.2', 'G3.1', 1], ['K1.o', 'M1.g', 1], ['K2.o', 'M2.g', 1], ['M1.d', 'J1.1', 1], ['M1.s', 'G1.1', 1], ['M2.d', 'J2.1', 1], ['M2.s', 'G2.1', 1], ['U1.o', 'EL1.1', 1], ['EL1.2', 'G4.1', 1]]
      },
      variants: [{ set: {} }, { set: { R1: 680000, RX: 100000 } }],
      star1: {
        t: '门都关着不响，有门开着就响', ok: (r, c) => { const V = table(c, HANDS).map(q => q.v('J3.1')); return V[0] >= 3.5 && V.slice(1).every(x => x <= 1.5); },
        why: (r, c) => { const V = table(c, HANDS).map(q => q.v('J3.1')); return V[0] < 3.5 ? $t`门都关着，线上只有 ${fmt(V[0], 'V')}，不到 3.5 V，门电路不肯认作 1。` : $t`门开着，线上还有 ${fmt(Math.max(V[1], V[2]), 'V')}，没有压到 1.5 V 以下，门电路不肯认作 0。`; }
      },
      star2: {
        t: '留足余量：高的不低于 4.9 V，低的不高于 0.4 V', ok: (r, c) => { const V = table(c, HANDS).map(q => q.v('J3.1')); return V[0] >= 4.9 && V.slice(1).every(x => x <= 0.4); },
        why: (r, c) => { const V = table(c, HANDS).map(q => q.v('J3.1')); return V[0] < 4.9 ? $t`门都关着时是 ${fmt(V[0], 'V')}，还差一点。` : $t`门开着时是 ${fmt(Math.max(V[1], V[2]), 'V')}，太高了。电阻太小，门磁拉不动。`; }
      },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`换了一批门磁，门开着时，每只要流过 ${s.mA} mA，这时线上约 0.4 V。电源是 5 V，R1 该选多大？`, put: ['R1'],
        sets: [{ set: { mA: 4, K1: { on: 1 } }, good: [1150] }, { set: { mA: 2, K1: { on: 1 } }, good: [2300] }, { set: { mA: 3, K1: { on: 1 } }, good: [1530] }, { set: { mA: 1, K1: { on: 1 } }, good: [4600] }],
        ok: (r, c, s) => near(r.i('R1'), s.mA / 1000, 0.12), why: r => $t`通电以后是 ${fmt(r.i('R1'), 'A')}。电阻两端的电压是 5 V 减去 0.4 V，再除以电流。`
      },
      hints: ['门磁只会把线拉低，不会把线推高。门都关着的时候，全靠 R1 把线拉到 5 V。', 'R1 和漏电的地方在分 5 V。R1 比漏电那边大得多，线上只分到不到 1 V。R1 小很多才行，但也别小到门磁拉不动。', { t: '教程里讲门电路电压的那一章，看完关掉那一页就能接着修。', go: D + '#ch4' }],
      demo: v => [[$t('点一下电阻 R1。'), 'sel', 'R1'], [$t('把它调到 2 kΩ：拉得动漏电的线，门磁也压得住它。'), 'val', 'R1', 2000]],
      win: '0 和 1 在线上是真的电压。高的要够高，低的要够低，中间那一段门电路是不认的。'
    },
    {
      id: 'd5', t: '1 加 1 得 0 的计分牌',
      story: '计分牌把甲队和乙队的分加起来。低位的加法器满了 2，要往高位进一。现在进位的线松了，1 加 1 就成了 0。',
      size: [33, 23], edit: [], flick: ['A2', 'A1', 'B2', 'B1'], tip: '点开关，它就拨过去；点一个线头再点另一个，就接上了。', lamp: 'DS1',
      intro: [{ at: 'DS1', t: '甲队 1 分，乙队 1 分，牌子上却是 0。' }, { at: 'FA1', t: '低位在这里相加。满了 2，就该往上进一。' }, { at: 'FA1.co', t: '可是进位的线松了。' }],
      guide: ({ c, wire }) => loose(c, 'FA2.ci') ? wire ? ['FA2.ci', $t('接到上面那只加法器的下面')] : ['FA1.co', $t('点这个松开的线头')] : loose(c, 'FA2.s') ? wire ? ['DS1.d1', $t('接到牌子上的 2')] : ['FA2.s', $t('这里还松着一根')] : null,
      base: {
        parts: [{ id: 'A2', k: 'IN', x: 4, y: 4, name: '甲 2' }, { id: 'B2', k: 'IN', x: 4, y: 8, name: '乙 2' }, { id: 'A1', k: 'IN', x: 4, y: 14, on: 1, name: '甲 1' }, { id: 'B1', k: 'IN', x: 4, y: 18, on: 1, name: '乙 1' }, { id: 'FA2', k: 'FA', x: 14, y: 6, name: '高位', lock: 1 }, { id: 'FA1', k: 'FA', x: 14, y: 16, name: '低位', lock: 1 }, { id: 'G1', k: 'GND', x: 14, y: 20 }, { id: 'DS1', k: 'DS3', x: 28, y: 9, name: '总分', lock: 1 }],
        wires: [['A2.o', 'FA2.a', 1], ['B2.o', 'FA2.b', 1], ['A1.o', 'FA1.a', 1], ['B1.o', 'FA1.b', 1], ['FA1.ci', 'G1.1', 1], ['FA1.co', 'FA2.ci', 1], ['FA1.s', 'DS1.d0', 1], ['FA2.s', 'DS1.d1', 1], ['FA2.co', 'DS1.d2', 1]]
      },
      variants: [{ set: {}, cut: ['FA1.co', 'FA2.co'] }, { set: {}, cut: ['FA1.co', 'FA2.s', 'FA2.co'] }],
      star1: { t: '总分不超过 3 的，都要加对', ok: (r, c) => table(c, ADD).every(q => score(q) > 3 || show3(q) === score(q)), why: (r, c) => { const q = first(table(c, ADD), c, ADD, q => score(q) <= 3 && show3(q) !== score(q)); return $t`甲队 ${2 * q.on[0] + q.on[1]} 分，乙队 ${2 * q.on[2] + q.on[3]} 分，牌子上是 ${show3(q)}。`; } },
      star2: { t: '再往上也要对：3 加 3 得 6', ok: (r, c) => table(c, ADD).every(q => show3(q) === score(q)), why: (r, c) => { const q = first(table(c, ADD), c, ADD, q => show3(q) !== score(q)); return $t`甲队 ${2 * q.on[0] + q.on[1]} 分，乙队 ${2 * q.on[2] + q.on[3]} 分，牌子上是 ${show3(q)}。`; } },
      demo2: [['', 'wire', 'FA2.co', 'DS1.d2']],
      star3: {
        t: '先写出三根线，再通电',
        ask: s => $t`甲队 ${s.a} 分，乙队 ${s.b} 分。总分牌的 4、2、1 三根线上，该是什么？`, bits: { t: '4 2 1', n: 3, eg: '010' }, hold: ADD, clear: c => { flat(c, ADD, '0000'); if (!c.wires.some(w => w.includes('FA2.co'))) c.wires.push(['FA2.co', 'DS1.d2']); }, apply: (c, w, s) => flat(c, ADD, bin(s.a, 2) + bin(s.b, 2)),
        sets: [[3, 1], [2, 3], [3, 3], [1, 2]].map(([a, b]) => ({ set: { a, b }, good: bin(a + b, 3) })), ok: (r, c, s, w) => bin(show3(r), 3) === w, why: r => $t`牌子上是 ${show3(r)}，三根线是 ${bin(show3(r), 3)}。从低位加起，满 2 写 0，往前进一。`
      },
      hints: ['看加法器上下两头的 CO 和 CI。CO 是“往前进的一”，CI 是“后面进来的一”。', '低位满了 2，自己写 0，从 CO 送出一个 1，交给高位的 CI。这根线松了，那个 1 就丢了。', { t: '教程里讲加法器的那一章，看完关掉那一页就能接着修。', go: D + '#ch5' }],
      demo: v => [[$t('低位的 CO 接到高位的 CI：满 2 就进一。'), 'wire', 'FA1.co', 'FA2.ci'], ...(v ? [[$t('高位的和接到牌子上的 2。'), 'wire', 'FA2.s', 'DS1.d1']] : [])],
      win: '二进制满 2 进一。一位一只加法器，进位一只接一只往前传，多大的数都能加。'
    },
    {
      id: 'd6', t: '一松手就忘的呼叫灯',
      story: '病房床头有个呼叫键，按下去，护士站的灯就该一直亮着等人来。现在手一松灯就灭，护士根本没看见。',
      size: [36, 19], edit: [], flick: ['K1', 'K2'], tip: '拨一下开关是按住，再拨一下是松开；点一个线头再点另一个，就接上了。', lamp: 'EL1', logic: [['K1.o', '呼叫'], ['K2.o', '取消'], ['EL1.1', '灯']],
      intro: [{ at: 'K1', t: '按住呼叫键，灯亮；一松手，灯就灭。' }, { at: 'U1.b', t: '或门还空着一只脚。灯的状态没有送回来，它记不住。' }],
      guide: ({ c, wire, n }) => loose(c, 'U1.b') ? wire ? ['J1.1', $t('接到去灯的这根线上')] : ['U1.b', $t('点或门空着的这只脚')] : loose(c, 'K2.o') && c.parts.find(p => p.id === 'K1').on ? ['K1', $t('松开，看灯还亮不亮')] : ['K1', $t('按住，再松开')],
      base: {
        parts: [{ id: 'K1', k: 'IN', x: 4, y: 5, name: '呼叫' }, { id: 'K2', k: 'IN', x: 4, y: 14, name: '取消' }, { id: 'U1', k: 'GT', x: 13, y: 6, g: 'OR', name: '或门', lock: 1 }, { id: 'U3', k: 'INV', x: 13, y: 14, name: '非门', lock: 1 }, { id: 'U2', k: 'GT', x: 22, y: 7, g: 'AND', name: '与门', lock: 1 }, { id: 'J1', k: 'J', x: 27, y: 7, keep: 1 },
          { id: 'EL1', k: 'BULB', x: 31, y: 10, r: 1, v: 1000, vn: 4.8, name: '护士站的灯', left: 1, lock: 1 }, { id: 'G1', k: 'GND', x: 31, y: 14 }],
        wires: [['K1.o', 'U1.a', 1], ['J1.1', 'U1.b', 1], ['U1.o', 'U2.a', 1], ['K2.o', 'U3.a', 1], ['U3.o', 'U2.b', 1], ['U2.o', 'J1.1', 1], ['J1.1', 'EL1.1', 1], ['EL1.2', 'G1.1', 1]]
      },
      variants: [{ set: {}, cut: ['U1.b', 'K2.o'] }, { set: { K2: { on: 0 } }, cut: ['U1.b', 'K2.o'] }],
      star1: { t: '按一下呼叫，松手以后灯还亮着', ok: (r, c) => press(c, 'Ss') === '11', why: (r, c) => press(c, 'S') !== '1' ? $t('按住呼叫键，灯也不亮。') : $t('按住时灯亮，松手就灭。灯亮的消息要送回或门，才接得上力。') },
      star2: { t: '再让取消键管用：按一下，灯就灭', ok: (r, c) => press(c, 'SsRrSs') === '110011', why: (r, c) => press(c, 'Ss') !== '11' ? $t('灯又记不住了。') : press(c, 'SsR') !== '110' ? $t('按住取消键，灯还亮着。取消键的线头还松着。') : $t('按过取消，松手以后灯又亮了。') },
      demo2: [['', 'wire', 'K2.o', 'U3.a']],
      star3: {
        t: '先写出灯的变化，再通电',
        ask: s => $t`开始时灯是灭的，接着依次：${[...s.ops].map(OP).join($t('、'))}。每做完一步，灯亮写 1，灭写 0，该怎么写？`, bits: { t: '灯', n: 5, eg: '01010' }, hold: ['K1', 'K2'], clear: c => { flat(c, ['K1', 'K2'], '00'); if (!c.wires.some(w => w.includes('K2.o'))) c.wires.push(['K2.o', 'U3.a']); }, apply: () => { },
        sets: [['SsRrS', '11001'], ['RrSsR', '00110'], ['SRrsR', '10110'], ['SsSsR', '11110']].map(([ops, good]) => ({ set: { ops }, good })), ok: (r, c, s, w) => press(c, s.ops) === w,
        why: (r, c, s, w) => { const a = press(c, s.ops), i = [...a].findIndex((x, i) => x !== w[i]); return $t`第 ${i + 1} 步“${OP(s.ops[i])}”以后，灯是 ${a[i]}，你写的是 ${w[i]}。`; }
      },
      hints: ['或门有一只脚是 1 就给 1。呼叫键松开以后，要有别的 1 来接替它。', '把灯这根线接回或门空着的脚。灯亮着，或门就一直收到 1，灯就一直亮，这叫自己锁住自己。', { t: '教程里讲触发器的那一章，看完关掉那一页就能接着修。', go: D + '#ch6' }],
      demo: () => [[$t('把去灯的这根线，接回或门空着的脚。'), 'wire', 'U1.b', 'J1.1']],
      win: '把输出送回自己的输入，电路就记住了。触发器和电脑的高速缓存里，每一位都是这样记住的。'
    },
    {
      id: 'd7', t: '数到 9 停不住的计圈牌',
      story: '跑道边的牌子数圈数。个位该是 0 到 9，可是数完 9，它接着蹦出 10、11，一直到 15，十位却一直是 0。',
      size: [34, 27], edit: [], tip: '点一个线头再点另一个，就接上了。时钟走得太快，就先暂停，再一拍一拍地走。', lamp: 'DS1', logic: [['CK1.o', '时钟'], ['CNT1.q3', '8'], ['CNT1.q2', '4'], ['CNT1.q1', '2'], ['CNT1.q0', '1']],
      intro: [{ at: 'DS1', t: '个位牌数完 9，蹦出了 10。' }, { at: 'U1', t: '这个与门该在数到 10 的那一刻，把计数器清零。' }, { at: 'U1.a', t: '可是它的两只脚都没接。' }],
      guide: ({ c, wire, n }) => { const p = loose(c, 'U1.a') ? 'U1.a' : loose(c, 'U1.b') ? 'U1.b' : null; return !p ? null : wire ? [['J1.1', 'J2.1'][n >> 1 & 1], $t('10 = 8 + 2，接这两根线')] : [p, $t('点与门空着的脚')]; },
      base: {
        parts: [{ id: 'CK1', k: 'CK', x: 3, y: 17, name: '跑过一圈' }, { id: 'CNT2', k: 'CNT', x: 13, y: 6, name: '十位', lock: 1 }, { id: 'DS2', k: 'DSP', x: 28, y: 6, name: '十位牌', lock: 1 }, { id: 'CNT1', k: 'CNT', x: 13, y: 17, name: '个位', lock: 1 }, { id: 'J1', k: 'J', x: 22, y: 14, keep: 1 }, { id: 'J2', k: 'J', x: 23, y: 18, keep: 1 }, { id: 'DS1', k: 'DSP', x: 28, y: 17, name: '个位牌', lock: 1 },
          { id: 'U1', k: 'GT', x: 19, y: 24, g: 'AND', f: 1, name: '与门', lock: 1 }, { id: 'J3', k: 'J', x: 13, y: 24, keep: 1 }],
        wires: [['CK1.o', 'CNT1.ck', 1], ['CNT1.q3', 'J1.1', 1], ['J1.1', 'DS1.d3', 1], ['CNT1.q2', 'DS1.d2', 1], ['CNT1.q1', 'J2.1', 1], ['J2.1', 'DS1.d1', 1], ['CNT1.q0', 'DS1.d0', 1], ['J1.1', 'U1.a', 1], ['J2.1', 'U1.b', 1], ['U1.o', 'J3.1', 1], ['J3.1', 'CNT1.clr', 1], ['J3.1', 'CNT2.ck', 1], ['CNT2.q3', 'DS2.d3', 1], ['CNT2.q2', 'DS2.d2', 1], ['CNT2.q1', 'DS2.d1', 1], ['CNT2.q0', 'DS2.d0', 1]]
      },
      variants: [{ set: {}, cut: ['U1.a', 'U1.b', 'CNT2.ck'] }, { set: {}, cut: ['U1.a', 'CNT2.ck'] }],
      star1: { t: '个位数到 9，下一下就回到 0', ok: (r, c) => beats(c, 22).every((q, k) => digit(q, 'DS1') === k % 10), why: (r, c) => { const b = beats(c, 22), k = b.findIndex((q, k) => digit(q, 'DS1') !== k % 10); return $t`跑完第 ${k} 圈，个位牌上是 ${digit(b[k], 'DS1')}，该是 ${k % 10}。`; } },
      star2: { t: '再让十位跟着走：满十进一', ok: (r, c) => beats(c, 32).every((q, k) => digit(q, 'DS1') === k % 10 && digit(q, 'DS2') === Math.floor(k / 10)), why: (r, c) => { const b = beats(c, 32), k = b.findIndex((q, k) => digit(q, 'DS1') !== k % 10 || digit(q, 'DS2') !== Math.floor(k / 10)); return $t`跑完第 ${k} 圈，十位牌上是 ${digit(b[k], 'DS2')}，个位牌上是 ${digit(b[k], 'DS1')}。`; } },
      demo2: [['', 'wire', 'J3.1', 'CNT2.ck']],
      star3: {
        t: '先写出四根线，再通电',
        ask: s => $t`从 0 开始，跑道上跑过了 ${s.n} 圈。这时个位计数器的 8、4、2、1 四根线上是什么？`, bits: { t: '8 4 2 1', n: 4, eg: '0110' }, hold: [], clear: () => { }, apply: () => { },
        sets: [23, 37, 18, 45].map(n => ({ set: { n }, good: bin(n % 10, 4) })), ok: (r, c, s, w) => bin(digit(beats(c, s.n)[s.n], 'DS1'), 4) === w, why: (r, c, s) => $t`${s.n} 圈，个位是 ${s.n % 10}，四根线是 ${bin(s.n % 10, 4)}。个位满十就清零，只看最后一位数。`
      },
      hints: ['计数器自己数到 15 才回头。要它数到 9 就回，得在 10 冒头的那一刻给 CLR 一个 1。', '10 = 8 + 2，所以“8”和“2”两根线第一次同时是 1，就是数到了 10。把它们接到与门上。', { t: '教程里讲计数器的那一章，看完关掉那一页就能接着修。', go: D + '#ch7' }],
      demo: v => [[$t('与门的一只脚接到“8”这根线。'), 'wire', 'U1.a', 'J1.1'], ...(v ? [] : [[$t('另一只脚接到“2”这根线。10 = 8 + 2，一到 10 就清零。'), 'wire', 'U1.b', 'J2.1']])],
      win: '计数器来一下加一。认出某个数就清零，想数到几就数到几；清零的那一下再送给下一位，就能一直数下去。'
    },
    {
      id: 'd8', t: '一直洗、不肯甩干的洗衣机',
      story: '洗衣机照一张表办事：现在是几号，下一拍去几号。0 注水，1 洗，2 甩干，3 停。它一上午都没走完一遍，表里有一格填错了。',
      size: [36, 21], edit: [], flick: ['K1'], map: ['FS1'], tight: true, tip: '点表里的格子，数字就换一个；点盖子的开关，就打开或关上。', lamp: 'EL3', logic: [['CK1.o', '时钟'], ['FS1.o0', '注水'], ['FS1.o1', '洗'], ['FS1.o2', '甩干'], ['FS1.o3', '停']],
      intro: [{ at: 'EL2', t: '洗的灯一直亮着，轮不到甩干。' }, { at: 'FS1', t: '每一拍都查这张表。虚线框是下一拍要照办的那一格。' }],
      guide: ({ c, n }) => n % 6 < 4 ? [{ ...spotOf(c) }, $t('现在就停在这一格，它写着下一拍去几号')] : ['K1', $t('拨一下')],
      base: {
        parts: [{ id: 'CK1', k: 'CK', x: 4, y: 8, name: '节拍' }, { id: 'K1', k: 'IN', x: 4, y: 12, name: '盖子开' }, { id: 'FS1', k: 'FS', x: 16, y: 10, m: '13133323', name: '洗衣机的表' },
          ...['注水', '洗', '甩干', '停'].flatMap((name, i) => [{ id: 'EL' + (i + 1), k: 'BULB', x: 28, y: 4 + 4 * i, v: 1000, vn: 4.8, name, lock: 1 }, { id: 'G' + (i + 1), k: 'GND', x: 32, y: 4 + 4 * i }])],
        wires: [['CK1.o', 'FS1.ck', 1], ['K1.o', 'FS1.x', 1], ...[0, 1, 2, 3].flatMap(i => [['FS1.o' + i, `EL${i + 1}.1`, 1], [`EL${i + 1}.2`, `G${i + 1}.1`, 1]])]
      },
      variants: [{ set: { FS1: { m: '13133203' } } }, { set: { FS1: { m: '03233203' } } }],
      star1: { t: '注水、洗、甩干、停，一步不少，再从头来', ok: (r, c) => beats(flat(copy(c), ['K1'], '0'), 9).every((q, k) => stateOf(q) === k % 4), why: (r, c) => { const b = beats(flat(copy(c), ['K1'], '0'), 9), k = b.findIndex((q, k) => stateOf(q) !== k % 4); return $t`“${WASH[(k - 1) % 4]}”过后该是“${WASH[k % 4]}”，表里却写着去“${WASH[stateOf(b[k])]}”。`; } },
      star2: { t: '再保证安全：盖子一开，下一拍就停', ok: (r, c) => [0, 1, 2, 3].every(s => lidOpen(c, s) === 3) && beats(flat(copy(c), ['K1'], '0'), 9).every((q, k) => stateOf(q) === k % 4), why: (r, c) => { const s = [0, 1, 2, 3].find(s => lidOpen(c, s) !== 3); return s == null ? $t('盖子关着的时候，顺序又不对了。') : $t`正在“${WASH[s]}”时打开盖子，下一拍它去了“${WASH[lidOpen(c, s)]}”。右边那一列管开盖。`; } },
      demo2: [['', 'cell', 'FS1', 5]],
      star3: {
        t: '先写出走过的几步，再通电',
        ask: s => $t`换一张表：0 去 ${s.go[0]}，1 去 ${s.go[1]}，2 去 ${s.go[2]}，3 去 ${s.go[3]}。从 0 号出发走 4 拍，依次到了几号？`, bits: { t: '四步', n: 4, eg: '1230', of: '0123' }, hold: ['K1', 'FS1'], clear: c => flat(c, ['K1'], '0'), apply: () => { },
        sets: [['2310', '2130'], ['3201', '3120'], ['1312', '1321'], ['2031', '2310']].map(([go, good]) => ({ set: { go, FS1: { m: [...go].map(x => x + '3').join('') } }, good })), ok: (r, c, s, w) => beats(c, 4).slice(1).map(stateOf).join('') === w,
        why: (r, c, s, w) => { const a = beats(c, 4).slice(1).map(stateOf), i = a.findIndex((x, i) => x !== +w[i]); return $t`第 ${i + 1} 拍到了 ${a[i]} 号，你写的是 ${w[i]}。每走一拍，就拿现在的号数去查表。`; }
      },
      hints: ['看哪一行亮着。它一直停在这一行，说明这一行写的下一步还是它自己。', '左边一列管盖子关着：0 去 1，1 去 2，2 去 3，3 回 0。右边一列管盖子开着，写 3 就是停。', { t: '教程里讲状态机的那一章，看完关掉那一页就能接着修。', go: D + '#ch8' }],
      demo: v => v ? [[$t('注水过后该去洗。把 0 号这一行改成 1。'), 'cell', 'FS1', 0]] : [[$t('洗完该去甩干。把 1 号这一行改成 2。'), 'cell', 'FS1', 2]],
      win: '记住现在是第几步，再查表决定下一步，这就是状态机。洗衣机、电梯、红绿灯，都是照这样一张表在走。'
    },
    {
      id: 'd9', t: '一直亮着的路障灯',
      story: '施工路障上的警示灯该一秒闪一下。现在它看上去一直亮着，夜里的司机还以为是路灯。它的快慢，全看电容充电、放电用多久。',
      size: [31, 24], edit: ['R1', 'R2'], lamp: 'EL1',
      intro: [{ at: 'EL1', t: '警示灯看上去一直亮着。' }, { at: 'C1', t: '电容充到 3.3 V，灯灭；放到 1.7 V，灯又亮。' }, { at: 'R2', t: '放电只经过 R2。它太小，一眨眼就放完了。' }],
      guide: ({ sel }) => sel === 'R2' ? ['.b-info [type=range]', $t('往右拖，看灯闪得多快')] : ['R2', $t('点这只电阻')],
      base: {
        T: 6, parts: [{ id: 'P1', k: 'PWR', x: 8, y: 3, v: 5, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 8, y: 6, r: 1, v: 47000 }, { id: 'J1', k: 'J', x: 8, y: 9 }, { id: 'R2', k: 'R', x: 8, y: 12, r: 1, v: 1000 }, { id: 'J2', k: 'J', x: 8, y: 15 }, { id: 'J3', k: 'J', x: 12, y: 15 }, { id: 'C1', k: 'C', x: 8, y: 18, r: 1, v: 1e-5, lock: 1 }, { id: 'G1', k: 'GND', x: 8, y: 21 },
          { id: 'U1', k: 'T5', x: 19, y: 11, lock: 1 }, { id: 'EL1', k: 'BULB', x: 26, y: 14, r: 1, v: 1000, vn: 4.8, name: '警示灯', left: 1, lock: 1 }, { id: 'G2', k: 'GND', x: 26, y: 18 }],
        wires: [['P1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'U1.dis', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'J2.1', 1], ['J2.1', 'C1.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'U1.thr', 1], ['J3.1', 'U1.trg', 1], ['C1.2', 'G1.1', 1], ['U1.o', 'EL1.1', 1], ['EL1.2', 'G2.1', 1]], probes: { A: 'U1.o', B: 'C1.1' }
      },
      variants: [{ set: {} }, { set: { R1: 33000, R2: 680 } }],
      star1: { t: '大约一秒闪一下，灭的时间看得清', ok: r => { const q = Sim.pulse(r, 'U1'); return !!q && q.T >= 0.75 && q.T <= 1.3 && 1 - q.on >= 0.2; }, why: r => { const q = Sim.pulse(r, 'U1'); return !q ? $t('六秒里闪不了两下，太慢了。') : q.T < 0.75 ? $t`现在 ${sec(q.T)} 就闪一下，太快了。` : q.T > 1.3 ? $t`现在 ${sec(q.T)} 才闪一下，太慢了。` : $t`一下是 ${sec(q.T)}，可是灭的只占 ${pc(1 - q.on)}，看不清。`; } },
      star2: { t: '亮和灭差不多一样长：亮的不超过 55%', ok: r => { const q = Sim.pulse(r, 'U1'); return !!q && q.T >= 0.75 && q.T <= 1.3 && q.on <= 0.55; }, why: r => { const q = Sim.pulse(r, 'U1'); return !q ? $t('六秒里闪不了两下，太慢了。') : q.T < 0.75 || q.T > 1.3 ? $t`快慢变了，现在一下是 ${sec(q.T)}。` : $t`亮的占 ${pc(q.on)}。充电经过 R1 和 R2，放电只经过 R2，R1 越小，两边越接近。`; } },
      demo2: [['', 'val', 'R1', 1000], ['', 'val', 'R2', 68000]],
      star3: {
        t: '先算 R2，再通电',
        ask: s => $t`换一种路障灯，要 ${s.T} 秒闪一下。C1 是 ${fmt(s.C1, 'F')}，R1 是 1 kΩ，R2 该选多大？`, put: ['R2'],
        sets: [[4.7e-6, 1, 153000], [1e-5, 1.5, 107700], [2.2e-5, 1.5, 48700], [4.7e-5, 2, 30200]].map(([C1, T, good]) => ({ set: { C1, R1: 1000, T }, good: [good] })),
        ok: (r, c, s) => { const q = Sim.pulse(r, 'U1'); return !!q && near(q.T, s.T, 0.12); }, why: r => { const q = Sim.pulse(r, 'U1'); return (q ? $t`通电以后，一下是 ${sec(q.T)}。` : $t('通电以后，六秒里闪不了两下。')) + (I18N.lang === 'zh' ? '' : ' ') + $t('一下的时间 = 0.69 ×（R1 + 2 × R2）× C1。'); }
      },
      hints: ['看示波器的蓝线：电容充电慢慢上去，放电一下子掉下来。灯灭的时间就是放电的时间。', '放电只经过 R2，时间约是 0.69 × R2 × C1。C1 是 10 µF，R2 选 47 kΩ 上下，灭的时间就有 0.3 秒。', { t: '教程里讲 555 的那一章，看完关掉那一页就能接着修。', go: D + '#ch9' }],
      demo: () => [[$t('点一下电阻 R2。'), 'sel', 'R2'], [$t('把它调到 47 kΩ：放电慢下来，灭的时间就看得见了。'), 'val', 'R2', 47000]],
      win: '电容充电、放电要花时间，555 盯着它的电压来回翻，就有了节拍。数字电路里的时钟，最简单的就是这样来的。'
    },
    {
      id: 'd10', t: '只会闪两格的霓虹招牌',
      story: '招牌上的灯该一盏接一盏往下跑。花样写在存储器里，一行管一拍。现在有一根地址线松了，它只在两行之间来回放。',
      size: [42, 22], edit: [], map: ['ROM1'], tight: true, tip: '点一个线头再点另一个，就接上了；点存储器里的格子，0 和 1 就对调。', lamp: 'EL3', logic: [['CK1.o', '时钟'], ['ROM1.a1', 'A1'], ['ROM1.a0', 'A0']],
      intro: [{ at: 'EL3', t: '下面的两盏灯从来没亮过。' }, { at: 'ROM1', t: '存储器里存了四行。地址是几，就读出第几行。' }, { at: 'ROM1.a1', t: '有一根地址线松了，后面两行读不到。' }],
      guide: ({ c, wire, sel }) => { const v = loose(c, 'ROM1.a1') ? ['ROM1.a1', 'CNT1.q1', $t('接到计数器的 2')] : loose(c, 'ROM1.a0') ? ['ROM1.a0', 'CNT1.q0', $t('接到计数器的 1')] : null; return !v ? null : wire ? [v[1], v[2]] : [v[0], $t('点这只空着的脚')]; },
      base: {
        parts: [{ id: 'CK1', k: 'CK', x: 3, y: 9, name: '节拍' }, { id: 'CNT1', k: 'CNT', x: 11, y: 9, name: '计数器', lock: 1 }, { id: 'ROM1', k: 'ROM', x: 24, y: 11, m: '1000010000110001', name: '花样' }, ...['灯 1', '灯 2', '灯 3', '灯 4'].flatMap((name, i) => [{ id: 'EL' + (i + 1), k: 'BULB', x: 35, y: 5 + 4 * i, v: 1000, vn: 4.8, name, lock: 1 }, { id: 'G' + (i + 1), k: 'GND', x: 39, y: 5 + 4 * i }])],
        wires: [['CK1.o', 'CNT1.ck', 1], ['CNT1.q1', 'ROM1.a1', 1], ['CNT1.q0', 'ROM1.a0', 1], ...[1, 2, 3, 4].flatMap(i => [['ROM1.d' + (4 - i), `EL${i}.1`, 1], [`EL${i}.2`, `G${i}.1`, 1]])]
      },
      variants: [{ set: {}, cut: ['ROM1.a1'] }, { set: { ROM1: { m: '1000000000100001' } }, cut: ['ROM1.a0'] }],
      star1: { t: '四行轮着放，一行不漏', ok: (r, c) => beats(c, 8).every((q, k) => rowOf(q) === k % 4), why: (r, c) => { const b = beats(c, 8), k = b.findIndex((q, k) => rowOf(q) !== k % 4); return $t`第 ${k} 拍该读地址 ${bin(k % 4, 2)}，现在读的是 ${bin(rowOf(b[k]), 2)}。`; } },
      star2: { t: '再改好花样：每一拍只亮一盏，从上往下跑', ok: (r, c) => beats(c, 8).every((q, k) => rowOf(q) === k % 4 && lampsOf(q) === bin(8 >> k % 4, 4)), why: (r, c) => { const b = beats(c, 8), k = b.findIndex((q, k) => lampsOf(q) !== bin(8 >> k % 4, 4)); return k < 0 ? $t('地址又不对了。') : $t`地址 ${bin(k % 4, 2)} 那一行读出来是 ${lampsOf(b[k])}，该只亮灯 ${k % 4 + 1}。`; } },
      demo2: v => [['', 'cell', 'ROM1', v ? 5 : 11]],
      star3: {
        t: '先写出那一行，再通电',
        ask: s => $t`换一种花样：${s.rule}。四拍的地址依次是 00、01、10、11。地址 ${bin(s.row, 2)} 那一行该写什么？先写灯 1，最后写灯 4。`, bits: { t: '这一行', n: 4, eg: '0101' }, hold: ['ROM1'], clear: c => { c.parts.find(p => p.id === 'ROM1').m = '0'.repeat(16); }, apply: (c, w, s) => { c.parts.find(p => p.id === 'ROM1').m = s.all.slice(0, 4 * s.row) + w + s.all.slice(4 * s.row + 4); },
        sets: [['一次亮一盏，从灯 4 开始往上跑', 2, '0001001001001000'], ['从灯 1 开始，一拍多亮一盏，亮过的不灭', 1, '1000110011101111'], ['先亮中间两盏，再亮两头两盏，来回换', 3, '0110100101101001'], ['四盏一起亮一拍、灭一拍，从亮开始', 2, '1111000011110000']].map(([rule, row, all]) => ({ set: { rule, row, all }, good: all.slice(4 * row, 4 * row + 4) })),
        ok: (r, c, s) => lampsOf(beats(c, s.row)[s.row]) === s.all.slice(4 * s.row, 4 * s.row + 4), why: (r, c, s) => $t`地址 ${bin(s.row, 2)} 是第 ${s.row} 拍（从第 0 拍数起），这一拍亮的是 ${lampsOf(beats(c, s.row)[s.row])}，不是要的花样。从 00 那一拍开始，一拍一拍数过去。`
      },
      hints: ['看虚线框停在哪一行。它只在两行之间跳，说明地址少了一位。', '两根地址线能选四行：00、01、10、11。A1 是高位，接计数器的 2；A0 是低位，接计数器的 1。', { t: '教程里讲存储器的那一章，看完关掉那一页就能接着修。', go: D + '#ch10' }],
      demo: v => v ? [[$t('地址的低位 A0，接到计数器的 1。'), 'wire', 'ROM1.a0', 'CNT1.q0']] : [[$t('地址的高位 A1，接到计数器的 2。'), 'wire', 'ROM1.a1', 'CNT1.q1']],
      win: '存储器就像一本册子：给出地址，读出那一行。多一根地址线，能选的行数就翻一倍。'
    },
    {
      id: 'd11', t: '只亮不闪的自行车尾灯',
      story: '尾灯里是一块能改写的芯片：没有现成的门，只有一张四行的小表，再加一个触发器。开关一开，尾灯该一亮一灭；现在它不会闪，后面的车看不清。',
      size: [40, 20], edit: [], flick: ['K1'], map: ['LUT1'], tip: '点表里的格子，0 和 1 就对调；点开关，就打开或关上。', lamp: 'EL1', logic: [['CK1.o', '时钟'], ['K1.o', '开关'], ['FF1.q', '尾灯']],
      intro: [{ at: 'EL1', t: '尾灯亮了就不再灭。' }, { at: 'LUT1', t: '这张小表决定下一拍。A1 是开关，A0 是灯现在的样子。' }, { at: 'FF1', t: '触发器记住查到的结果，再送回表的输入。' }],
      guide: ({ c, n }) => n % 6 < 4 ? [{ ...lineOf(c) }, $t('现在查的是这一行，它写着下一拍灯亮不亮')] : ['K1', $t('拨一下')],
      base: {
        parts: [{ id: 'K1', k: 'IN', x: 4, y: 8, on: 1, name: '开关' }, { id: 'J3', k: 'J', x: 7, y: 16, keep: 1 }, { id: 'LUT1', k: 'LUT', x: 13, y: 9, m: '0010', name: '小表' }, { id: 'CK1', k: 'CK', x: 17, y: 14, name: '时钟' }, { id: 'FF1', k: 'FF', x: 23, y: 10, name: '触发器', lock: 1 }, { id: 'J1', k: 'J', x: 28, y: 9 }, { id: 'J2', k: 'J', x: 28, y: 16, keep: 1 }, { id: 'EL1', k: 'BULB', x: 32, y: 9, v: 1000, vn: 4.8, name: '尾灯', hue: '255,90,70', lock: 1 }, { id: 'G1', k: 'GND', x: 36, y: 9 }],
        wires: [['K1.o', 'LUT1.a1', 1], ['LUT1.o', 'FF1.d', 1], ['CK1.o', 'FF1.ck', 1], ['FF1.q', 'J1.1', 1], ['J1.1', 'EL1.1', 1], ['EL1.2', 'G1.1', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'LUT1.a0', 1]]
      },
      variants: [{ set: { LUT1: { m: '0111' } } }, { set: { LUT1: { m: '0100' } } }],
      star1: { t: '开关开着，尾灯一拍亮、一拍灭', ok: (r, c) => blinks(c), why: (r, c) => { const b = beats(flat(copy(c), ['K1'], '1'), 6).map(q => bitOf(q, 'FF1.q')), k = b.findIndex((x, i) => i && x === b[i - 1]) - 1, on = b[k]; return on ? $t('灯亮着的时候（11 那一行），下一拍还是亮。') : $t('灯灭着的时候（10 那一行），下一拍还是灭。'); } },
      star2: { t: '开关一关，下一拍就灭，不再亮', ok: (r, c) => blinks(c) && nextLit(c, 0, 0) === 0 && nextLit(c, 0, 1) === 0, why: (r, c) => !blinks(c) ? $t('开着的时候又不闪了。') : nextLit(c, 0, 1) ? $t('灯亮着时关掉开关（01 那一行），下一拍它还亮着。') : $t('开关关着（00 那一行），下一拍它自己亮了。') },
      demo2: [['', 'cell', 'LUT1', 1]],
      star3: {
        t: '先写出这张表，再通电',
        ask: s => $t`换一种灯：${s.rule}。四行从上到下是 00、01、10、11，前一位是开关，后一位是灯现在的样子。下一拍亮写 1，灭写 0。`, bits: { t: '四行', n: 4, eg: '1001' }, hold: ['LUT1'], clear: c => { flat(c, ['K1'], '1').parts.find(p => p.id === 'LUT1').m = '0000'; }, apply: (c, w) => { c.parts.find(p => p.id === 'LUT1').m = w; },
        sets: [['开关开着就一直亮，关了就灭', '0011'], ['开关开着就一拍一换，关了就停在原来的样子', '0110'], ['开关开过一次，灯就一直亮下去', '0111'], ['开关关着时一拍一换，开着就灭', '1000']].map(([rule, good]) => ({ set: { rule, all: good }, good })),
        ok: (r, c, s) => [0, 1, 2, 3].every(i => nextLit(c, i >> 1, i & 1) === +s.all[i]), why: (r, c, s) => { const i = [0, 1, 2, 3].find(i => nextLit(c, i >> 1, i & 1) !== +s.all[i]); return (i >> 1 ? i & 1 ? $t('开关开着、灯亮着') : $t('开关开着、灯灭着') : i & 1 ? $t('开关关着、灯亮着') : $t('开关关着、灯灭着')) + (I18N.lang === 'zh' ? '' : ' ') + (+s.all[i] ? $t('（这一行），下一拍该亮，你写的是灭。') : $t('（这一行），下一拍该灭，你写的是亮。')); }
      },
      hints: ['看虚线框停在哪一行。灯一直不变，说明这一行写的下一拍，还是现在的样子。', '10 那一行：开着，灯灭着，下一拍该亮。11 那一行：开着，灯亮着，下一拍该灭。', { t: '教程里讲 FPGA 的那一章，看完关掉那一页就能接着修。', go: D + '#ch11' }],
      demo: v => v ? [[$t('开着、灯灭着，下一拍该亮。把 10 那一行改成 1。'), 'cell', 'LUT1', 2]] : [[$t('开着、灯亮着，下一拍该灭。把 11 那一行改成 0。'), 'cell', 'LUT1', 3]],
      win: 'FPGA 里有成千上万个这样的格子：一张小表，加一个触发器。你写的硬件代码，最后就变成这些表里的 0 和 1。'
    },
    {
      id: 'd12', t: '越拨越暗的调光灯',
      story: '剧场的灯用三只开关调亮度，分别代表 4、2、1，加起来是第几档。本来一档比一档亮，现在从第 3 档拨到第 4 档，灯反而暗了一大截。',
      size: [40, 25], edit: ['R4', 'RB'], lists: { R4: [4700, 6800, 10000, 15000, 20000, 27000, 33000, 47000, 68000, 100000], RB: [4700, 6800, 10000, 15000, 20000, 27000, 33000, 47000, 68000, 100000] }, flick: ['K4', 'K2', 'K1'], tip: '点开关，它就拨过去；点电阻，可以改大小。', lamp: 'EL1',
      intro: [{ at: 'EL1', t: '现在是第 4 档，灯却比第 3 档还暗。' }, { at: 'K4', t: '三只开关各送出 0 V 或 5 V，经过电阻汇到一起。' }, { at: 'U1', t: '运放把汇好的电压原样送给灯，不拖累前面的电阻。' }],
      guide: ({ c, sel, n }) => { const v = id => c.parts.find(p => p.id === id).v, bad = !near(v('R4'), 20000, 0.01) ? 'R4' : 'RB'; return sel === bad ? ['.b-info [type=range]', $t('左右拖，再拨开关看亮暗')] : n % 6 < 3 ? [bad, $t('点这只电阻')] : ['K4', $t('拨一下，看灯变亮还是变暗')]; },
      base: {
        parts: [{ id: 'K4', k: 'IN', x: 4, y: 5, on: 1, name: '4' }, { id: 'K2', k: 'IN', x: 4, y: 11, name: '2' }, { id: 'K1', k: 'IN', x: 4, y: 17, name: '1' }, { id: 'R4', k: 'R', x: 10, y: 5, v: 20000 }, { id: 'R2', k: 'R', x: 10, y: 11, v: 20000, lock: 1 }, { id: 'R1', k: 'R', x: 10, y: 17, v: 20000, lock: 1 },
          { id: 'J4', k: 'J', x: 15, y: 5 }, { id: 'J2', k: 'J', x: 15, y: 11 }, { id: 'J1', k: 'J', x: 15, y: 17 }, { id: 'RB', k: 'R', x: 15, y: 8, r: 1, v: 10000 }, { id: 'RA', k: 'R', x: 15, y: 14, r: 1, v: 10000, lock: 1 }, { id: 'RT', k: 'R', x: 15, y: 20, r: 1, v: 20000, lock: 1 }, { id: 'G1', k: 'GND', x: 15, y: 23 },
          { id: 'U1', k: 'OA', x: 23, y: 6, f: 1, v: 11, name: '运放', lock: 1 }, { id: 'J5', k: 'J', x: 27, y: 6 }, { id: 'J6', k: 'J', x: 27, y: 10, keep: 1 }, { id: 'J7', k: 'J', x: 19, y: 10, keep: 1 }, { id: 'EL1', k: 'BULB', x: 32, y: 6, v: 1000, vn: 4.4, name: '灯', lock: 1 }, { id: 'G2', k: 'GND', x: 36, y: 6 }],
        wires: [['K4.o', 'R4.1', 1], ['K2.o', 'R2.1', 1], ['K1.o', 'R1.1', 1], ['R4.2', 'J4.1', 1], ['R2.2', 'J2.1', 1], ['R1.2', 'J1.1', 1], ['J4.1', 'RB.1', 1], ['RB.2', 'J2.1', 1], ['J2.1', 'RA.1', 1], ['RA.2', 'J1.1', 1], ['J1.1', 'RT.1', 1], ['RT.2', 'G1.1', 1], ['J4.1', 'U1.p', 1], ['U1.o', 'J5.1', 1], ['J5.1', 'J6.1', 1], ['J6.1', 'J7.1', 1], ['J7.1', 'U1.n', 1], ['J5.1', 'EL1.1', 1], ['EL1.2', 'G2.1', 1]]
      },
      variants: [{ set: { R4: 68000, RB: 15000 } }, { set: { R4: 100000, RB: 6800 } }],
      star1: { t: '从 0 拨到 7，一档比一档亮', ok: (r, c) => { const u = stairs(c); return u.every((x, i) => !i || x > u[i - 1] + 0.1); }, why: (r, c) => { const u = stairs(c), k = u.findIndex((x, i) => i && x <= u[i - 1] + 0.1); return $t`第 ${k - 1} 档有 ${volt(u[k - 1])}，拨到第 ${k} 档只有 ${volt(u[k])}。`; } },
      star2: { t: '每拨一档，多出来的电压都一样', ok: (r, c) => { const s = rises(c), m = s.reduce((a, x) => a + x, 0) / 7; return s.every(x => near(x, m, 0.06)); }, why: (r, c) => { const s = rises(c), a = s.indexOf(Math.max(...s)), b = s.indexOf(Math.min(...s)); return $t`台阶还不齐：第 ${a} 档到第 ${a + 1} 档多了 ${volt(s[a])}，第 ${b} 档到第 ${b + 1} 档多了 ${volt(s[b])}。`; } },
      demo2: [['', 'val', 'RB', 10000]],
      star3: {
        t: '先写出三只开关，再通电',
        ask: s => $t`灯上要 ${s.u} V 左右，偏差不超过 0.3 V。开关给的是 5 V，一共 8 档。4、2、1 三只开关，开写 1，关写 0，该怎么写？`, bits: { t: '4 2 1', n: 3, eg: '010' }, hold: ['K4', 'K2', 'K1', 'R4', 'RB'], clear: c => flat(c, DIM, '000'), apply: (c, w) => flat(c, DIM, w),
        sets: [[3.1, '101'], [1.9, '011'], [3.7, '110'], [4.4, '111'], [2.5, '100']].map(([u, good]) => ({ set: { u }, good })), ok: (r, c, s) => Math.abs(r.u('EL1') - s.u) < 0.3, why: r => $t`通电以后灯上是 ${volt(r.u('EL1'))}。每一档是 5 V ÷ 8，约 0.63 V，先算要几档，再写成二进制。`
      },
      hints: ['先只开 4，再只开 2，比一比。4 那一路出的力该是 2 那一路的两倍，现在却更小。', '横着的电阻都是 20 kΩ，竖着连起来的是 10 kΩ，只有最下面接地的那只也是 20 kΩ。每往上一级，出的力就翻一倍。看看哪只不是。', { t: '教程里讲 ADC 与 DAC 的那一章，看完关掉那一页就能接着修。', go: D + '#ch12' }],
      demo: () => [[$t('4 那一路的电阻太大，出不上力。点一下 R4。'), 'sel', 'R4'], [$t('改成 20 kΩ，和另外两路一样。'), 'val', 'R4', 20000]],
      win: '两种电阻就能把 0 和 1 变成一级一级的电压，这就是数模转换。手机放歌、机床调速，都要过这一关。'
    },
    {
      id: 'd14', t: '把上一位的钱也算进去的收银机',
      story: '这台收银机是一台最小的计算机：计数器指着第几行，存储器给出这一行指令，累加器照着做。每位客人都是 7 元，第一位算对了，第二位却要付 14 元。',
      size: [47, 23], edit: [], map: ['ROM1'], tip: '点一个线头再点另一个，就接上了；点存储器里的格子，0 和 1 就对调。', lamp: 'DS1', logic: [['CK1.o', '时钟'], ['ROM1.a1', 'A1'], ['ROM1.a0', 'A0'], ['ACC1.op', 'LD']],
      intro: [{ at: 'DS1', t: '每走四拍是一位客人。第二位的钱叠在了第一位上面。' }, { at: 'ROM1', t: '一行是一条指令：左边一位是 1 就重新装入，是 0 就加；右边三位是多少钱。' }, { at: 'ACC1.op', t: '管“重新装入”的这根线松了，它只会一直加。' }],
      guide: ({ c, wire }) => !loose(c, 'ACC1.op') ? null : wire ? ['ROM1.d3', $t('接到存储器的 D3')] : ['ACC1.op', $t('点这只空着的脚')],
      base: {
        parts: [{ id: 'CK1', k: 'CK', x: 3, y: 9, name: '时钟' }, { id: 'J1', k: 'J', x: 6, y: 9 }, { id: 'CNT1', k: 'CNT', x: 11, y: 9, name: '第几行', lock: 1 }, { id: 'ROM1', k: 'ROM', x: 22, y: 11, m: '1011000100110000', name: '指令' }, { id: 'ACC1', k: 'ACC', x: 35, y: 11, name: '累加器', lock: 1 }, { id: 'DS1', k: 'DSP', x: 43, y: 11, name: '应付', lock: 1 }, { id: 'J2', k: 'J', x: 6, y: 19, keep: 1 }, { id: 'J3', k: 'J', x: 35, y: 19, keep: 1 }],
        wires: [['CK1.o', 'J1.1', 1], ['J1.1', 'CNT1.ck', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'ACC1.ck', 1], ['CNT1.q1', 'ROM1.a1', 1], ['CNT1.q0', 'ROM1.a0', 1], ['ROM1.d3', 'ACC1.op', 1], ['ROM1.d2', 'ACC1.d2', 1], ['ROM1.d1', 'ACC1.d1', 1], ['ROM1.d0', 'ACC1.d0', 1], ['ACC1.q3', 'DS1.d3', 1], ['ACC1.q2', 'DS1.d2', 1], ['ACC1.q1', 'DS1.d1', 1], ['ACC1.q0', 'DS1.d0', 1]]
      },
      variants: [{ set: {}, cut: ['ACC1.op'] }, { set: { ROM1: { m: '1001001100110000' } }, cut: ['ACC1.op'] }],
      star1: { t: '每一位客人都照指令付对钱', ok: (r, c) => due(c) > 0 && bills(c).every(x => x === due(c)), why: (r, c) => { const b = bills(c), k = b.findIndex(x => x !== due(c)); return k < 0 ? $t('现在每位客人都是 0 元，指令里没有要加的数。') : $t`照指令该付 ${due(c)} 元，第 ${k + 1} 位客人却是 ${b[k]} 元。`; } },
      star2: { t: '改指令：每位再加一杯 5 元的果汁，一共 12 元', ok: (r, c) => bills(c).every(x => x === 12), why: (r, c) => { const b = bills(c), k = b.findIndex(x => x !== 12); return $t`第 ${k + 1} 位客人算出来是 ${b[k]} 元，该是 12 元。最后一行还空着，5 写成二进制是 101。`; } },
      demo2: [['', 'cell', 'ROM1', 13], ['', 'cell', 'ROM1', 15]],
      star3: {
        t: '先写出每一拍的数，再通电',
        ask: s => $t`换一段程序：第一行${step(s.p[0])}，第二行${step(s.p[1])}，第三行${step(s.p[2])}，第四行${step(s.p[3])}。走 4 拍，牌子上依次是几？`, bits: { t: '四个数', n: 4, eg: '2468', of: '0123456789' }, hold: ['ROM1'], clear: () => { }, apply: () => { },
        sets: [[[13, 2, 1, 11], '5783'], [[10, 3, 3, 0], '2588'], [[12, 1, 14, 2], '4568'], [[9, 1, 2, 4], '1248']].map(([p, good]) => ({ set: { p, ROM1: { m: p.map(x => bin(x, 4)).join('') } }, good })), ok: (r, c, s, w) => beats(c, 4).slice(1).map(q => digit(q, 'DS1')).join('') === w,
        why: (r, c, s, w) => { const a = beats(c, 4).slice(1).map(q => digit(q, 'DS1')), i = a.findIndex((x, i) => x !== +w[i]); return $t`第 ${i + 1} 拍牌子上是 ${a[i]}，你写的是 ${w[i]}。装入是把旧的丢掉，加是在旧的上面加。`; }
      },
      hints: ['第一位客人算对了，说明会加。第二位把上一位的也算了，说明没有从头开始。', '第一行指令的左边那位 D3 是 1，意思是重新装入。它要送到累加器的 LD，这根线松了。', { t: '教程里讲从门到 CPU 的那一章，看完关掉那一页就能接着修。', go: D + '#ch14' }],
      demo: () => [[$t('把“重新装入”的线接回来：累加器的 LD，接到存储器的 D3。'), 'wire', 'ACC1.op', 'ROM1.d3']],
      win: '计数器指着第几行，存储器给出指令，累加器照着做，做完再看下一行。电脑里的 CPU 就是这样一拍一拍走的。'
    },
    {
      id: 'dX', boss: 1, t: '十字路口红绿灯',
      story: '十字路口的红绿灯乱了，三处一起坏：节拍快得看不清，黄灯被跳过去了，东西向的红灯还不亮。前面学的全用上。',
      size: [53, 34], edit: ['R2'], lists: { R2: [10000, 15000, 22000, 33000, 47000, 68000, 100000, 150000, 220000] }, map: ['FS1'], gates: { U3: ['OR', 'AND', 'XOR', 'NAND'] }, tight: true, lamp: 'EL3',
      jobs: [{ at: 'U1', t: '节拍一秒左右', ok: r => { const q = Sim.pulse(r, 'U1'); return !!q && q.T >= 0.75 && q.T <= 1.3; } }, { at: 'FS1', t: '顺序不跳', ok: (r, c) => { const q = order(c); return q.k < 0 && q.go.length > 4; } }, { at: 'EL4', t: '接好东西红灯', ok: (r, c) => tie(c, 'EL4.1', 'U5.o') }],
      intro: [{ at: 'U1', t: '第一处：555 的节拍太快，灯换得看不清。' }, { at: 'FS1', t: '第二处：绿灯没经过黄灯，直接跳到对面去了。' }, { at: 'EL4.1', t: '第三处：东西向红灯的线掉了。' }],
      guide: ({ c, sel, wire, n }) => {
        const m = c.parts.find(p => p.id === 'FS1').m; if (c.parts.find(p => p.id === 'R2').v < 40000) return sel === 'R2' ? ['.b-info [type=range]', $t('往右拖，节拍就慢下来')] : ['R2', $t('点这只电阻')];
        if (loose(c, 'EL4.1')) return wire ? ['U5.o', $t('接到下面那个或门的输出')] : ['EL4.1', $t('点这个松开的线头')];
        return [...ROAD].some((w, i) => w !== m[i]) && n % 6 < 4 ? ['FS1', $t('0 绿，1 黄，2 对面绿，3 对面黄。看看哪一行没按顺序走')] : null;
      },
      base: {
        T: 16, probes: { A: 'U1.o', B: 'U3.o' },
        parts: [{ id: 'P1', k: 'PWR', x: 3, y: 3, v: 5, name: '电源', lock: 1 }, { id: 'R1', k: 'R', x: 3, y: 6, r: 1, v: 10000, lock: 1 }, { id: 'J1', k: 'J', x: 3, y: 9 }, { id: 'R2', k: 'R', x: 3, y: 12, r: 1, v: 68000 }, { id: 'J2', k: 'J', x: 3, y: 15 }, { id: 'J3', k: 'J', x: 6, y: 15 }, { id: 'C1', k: 'C', x: 3, y: 18, r: 1, v: 1e-5, lock: 1 }, { id: 'G1', k: 'GND', x: 3, y: 21 },
          { id: 'U1', k: 'T5', x: 12, y: 11, name: '节拍', lock: 1 }, { id: 'J4', k: 'J', x: 17, y: 11 }, { id: 'J5', k: 'J', x: 17, y: 23, keep: 1 }, { id: 'J6', k: 'J', x: 2, y: 23, keep: 1 }, { id: 'J7', k: 'J', x: 2, y: 28, keep: 1 }, { id: 'CNT1', k: 'CNT', x: 8, y: 28, name: '数拍子', lock: 1 }, { id: 'U3', k: 'GT', g: 'OR', x: 16, y: 30, name: '时间到' },
          { id: 'FS1', k: 'FS', x: 26, y: 13, m: ROAD, name: '红绿灯的表' }, ...[[32, 14], [33, 16], [34, 12], [35, 10], [32, 2], [32, 28], [33, 4], [33, 24], [34, 7], [34, 21], [35, 19]].map(([x, y], i) => ({ id: 'J' + (11 + i), k: 'J', x, y, keep: 1 })),
          { id: 'U4', k: 'GT', g: 'OR', x: 39, y: 3, name: '或', lock: 1 }, { id: 'U5', k: 'GT', g: 'OR', x: 39, y: 20, name: '或', lock: 1 },
          ...[['南北红', 3, '255,80,64'], ['南北黄', 7, '255,205,70'], ['南北绿', 10, '80,230,130'], ['东西红', 20, '255,80,64'], ['东西黄', 24, '255,205,70'], ['东西绿', 28, '80,230,130']].flatMap(([name, y, hue], i) => [{ id: 'EL' + (i + 1), k: 'BULB', x: 46, y, v: 1000, vn: 4.8, name, hue, lock: 1 }, { id: 'G' + (i + 2), k: 'GND', x: 50, y }])],
        wires: [['P1.1', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'U1.dis', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'J2.1', 1], ['J2.1', 'C1.1', 1], ['J2.1', 'J3.1', 1], ['J3.1', 'U1.thr', 1], ['J3.1', 'U1.trg', 1], ['C1.2', 'G1.1', 1],
          ['U1.o', 'J4.1', 1], ['J4.1', 'FS1.ck', 1], ['J4.1', 'J5.1', 1], ['J5.1', 'J6.1', 1], ['J6.1', 'J7.1', 1], ['J7.1', 'CNT1.ck', 1], ['CNT1.q1', 'U3.a', 1], ['CNT1.q0', 'U3.b', 1], ['U3.o', 'FS1.x', 1],
          ['FS1.o0', 'J14.1', 1], ['J14.1', 'EL3.1', 1], ['J14.1', 'J21.1', 1], ['J21.1', 'U5.a', 1], ['FS1.o1', 'J13.1', 1], ['J13.1', 'J19.1', 1], ['J19.1', 'EL2.1', 1], ['J13.1', 'J20.1', 1], ['J20.1', 'U5.b', 1], ['FS1.o2', 'J11.1', 1], ['J11.1', 'J16.1', 1], ['J16.1', 'EL6.1', 1], ['J11.1', 'J15.1', 1], ['J15.1', 'U4.a', 1], ['FS1.o3', 'J12.1', 1], ['J12.1', 'J18.1', 1], ['J18.1', 'EL5.1', 1], ['J12.1', 'J17.1', 1], ['J17.1', 'U4.b', 1], ['U4.o', 'EL1.1', 1], ['U5.o', 'EL4.1', 1], ...[1, 2, 3, 4, 5, 6].map(i => [`EL${i}.2`, `G${i + 1}.1`, 1])]
      },
      variants: [{ set: { R2: 10000, FS1: { m: '02222300' } }, cut: ['EL4.1'] }, { set: { R2: 15000, FS1: { m: '01222000' } }, cut: ['EL4.1'] }],
      star1: { t: '一秒左右一拍；两个方向轮流放行，绿、黄、红一步不少', ok: (r, c) => !jam(r, c).length, why: (r, c) => $t`还差：${jam(r, c).join($t('；'))}。` },
      star2: { t: '调到位：绿灯亮 3 拍，黄灯亮 1 拍', ok: (r, c) => !jam(r, c).length && greens(c).join() === '3,1,3,1', why: (r, c) => { const j = jam(r, c), g = greens(c); return j.length ? $t`还差：${j.join($t('；'))}。` : $t`现在绿灯亮 ${g[0]} 拍，黄灯亮 ${g[1]} 拍。计数器的 2 和 1 都到了，才该放“时间到”，换一种门。`; } },
      demo2: [['', 'gate', 'U3', 'AND']],
      star3: {
        t: '先算节拍的电阻，再通电',
        ask: s => $t`换一个大路口：绿灯要亮 ${s.G} 秒，正好是 3 拍。C1 是 ${fmt(s.C1, 'F')}，R1 是 10 kΩ。R2 该选多大？`, put: ['R2'],
        sets: [[4.5, 1e-5, 103000], [6, 2.2e-5, 60600], [3.6, 1e-5, 81600], [6, 4.7e-5, 25700]].map(([G, C1, good]) => ({ set: { G, C1, U3: { g: 'AND' } }, good: [good] })),
        ok: (r, c, s) => { const q = Sim.pulse(r, 'U1'); return !!q && near(3 * q.T, s.G, 0.1); }, why: r => { const q = Sim.pulse(r, 'U1'); return (q ? $t`通电以后一拍是 ${sec(q.T)}，绿灯亮 ${sec(3 * q.T)}。` : $t('通电以后，16 秒里走不了两拍。')) + (I18N.lang === 'zh' ? '' : ' ') + $t('一拍 = 0.69 ×（R1 + 2 × R2）× C1。'); }
      },
      hints: ['先修节拍，太快了什么都看不清。R2 选 68 kΩ 上下，一秒左右一拍。', '表里 0 是南北绿，1 是南北黄，2 是东西绿，3 是东西黄。x=1 是时间到了，该去下一步。东西红灯的线，接到下面那个或门的输出。', { t: '教程里讲状态机的那一章。计数器看第 7 章，555 看第 9 章。', go: D + '#ch8' }],
      demo: v => [[$t('R2 选 68 kΩ，一秒左右一拍。'), 'val', 'R2', 68000], ...(v ? [[$t('东西绿过后该去东西黄。把 2 号这一行的 x=1 改成 3。'), 'cell', 'FS1', 5], ['', 'cell', 'FS1', 5], ['', 'cell', 'FS1', 5]] : [[$t('南北绿过后该去南北黄。把 0 号这一行的 x=1 点到 1。'), 'cell', 'FS1', 1], ['', 'cell', 'FS1', 1], ['', 'cell', 'FS1', 1]]), [$t('把东西红灯的线接回或门。'), 'wire', 'EL4.1', 'U5.o']],
      win: '555 打拍子，计数器数拍子，状态表决定下一步，门把结果送到每盏灯。整个街区的本事都在这个路口，全城的车都动起来了。'
    },
    /* ---------- LE-EA 街区 ---------- */
    {
      id: 'e0', t: '一松手就打火的电磁吊',
      story: '废品场的吊车靠电磁铁吸住废铁。手柄一断电，触点就噼啪打火，已经烧坏三个了。',
      size: [32, 19], edit: ['R2'], lamp: 'L1',
      intro: [{ at: 'SW1', t: '手柄一断开，触点上就打火。' }, { at: 'L1', t: '线圈里有 1 A 电流。它像流动的水，不能说停就停。' }, { at: 'R2.1', t: '本来有一条旁路给它绕圈，线头松脱了。' }],
      guide: ({ c, sel, wire }) => loose(c, 'R2.1') ? wire ? ['J1.1', $t('接到线圈上端')] : ['R2.1', $t('点这个松开的线头')] : sel === 'R2' ? ['.b-info [type=range]', $t('左右拖，看触点上的电压')] : ['R2', $t('点放电电阻')],
      base: {
        T: 0.1, probes: { A: 'J1.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 10, r: 1, v: 24, name: '电源', lock: 1 }, { id: 'SW1', k: 'SW', x: 9, y: 4, on: 0, name: '手柄触点', lock: 1 }, { id: 'J1', k: 'J', x: 14, y: 4, keep: 1 }, { id: 'L1', k: 'L', x: 14, y: 8, r: 1, v: 0.5, name: '电磁铁', lock: 1, left: 1 }, { id: 'R1', k: 'R', x: 14, y: 13, r: 1, v: 24, name: '线圈的电阻', big: 1, lock: 1, left: 1 }, { id: 'J2', k: 'J', x: 14, y: 16, keep: 1 }, { id: 'G1', k: 'GND', x: 14, y: 17 },
          { id: 'R2', k: 'R', x: 20, y: 8, r: 1, v: 10, name: '放电电阻', big: 1 }, { id: 'D1', k: 'D', x: 20, y: 13, r: 3, pw: 1, name: '续流二极管', lock: 1 }],
        wires: [['V1.1', 'SW1.1', 1], ['SW1.2', 'J1.1', 1], ['J1.1', 'L1.1', 1], ['L1.2', 'R1.1', 1], ['R1.2', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['J2.1', 'G1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'D1.2', 1], ['D1.1', 'J2.1', 1]]
      },
      variants: [{ set: {}, cut: ['R2.1'] }, { set: { R1: 20, R2: 5 }, cut: ['R2.1'] }],
      star1: { t: '断电时，触点上不超过 100 V', ok: r => arc(r) <= 100, why: r => arc(r) > 1000 ? $t`断开的一瞬间，触点上冲到 ${fmt(arc(r), 'V')}，空气都被打穿了。电流还没有路可走。` : $t`触点上冲到 ${fmt(arc(r), 'V')}，还是太高。放电电阻越大，冲得越高。` },
      star2: { t: '放得也要快：0.02 秒里电流掉到一成以下，触点仍不超过 100 V', ok: r => arc(r) <= 100 && drop(r) <= 0.02, why: r => arc(r) > 100 ? $t`快是快了，可触点上冲到 ${fmt(arc(r), 'V')}。` : $t`电流要过 ${sec(drop(r))} 才掉到一成，废铁还粘着不掉。放电电阻大一点，磁能就耗得快。` },
      demo2: [['', 'val', 'R2', 51]],
      star3: {
        t: '先算放电电阻，再通电',
        ask: s => $t`换一台吊车：电源 ${s.V1} V，线圈电流 ${s.I} A。触点最多受得住 ${s.Um} V，又要放得尽量快。放电电阻最大能选多大？`, put: ['R2'],
        sets: [[48, 2, 150, 0.4], [24, 0.5, 80, 1], [24, 2, 100, 0.2], [48, 1.5, 200, 0.5]].map(([V1, I, Um, L1]) => ({ set: { V1, I, Um, L1, R1: V1 / I }, good: [+((Um - V1 - 0.7) / I).toFixed(1)] })),
        ok: (r, c, s) => arc(r) <= s.Um * 1.03 && arc(r) >= s.Um * 0.9, why: (r, c, s) => arc(r) > s.Um ? $t`触点上冲到 ${fmt(arc(r), 'V')}，超过了 ${s.Um} V。` : $t`触点上只有 ${fmt(arc(r), 'V')}，还能再大一些，放得更快。最高电压 = 电源 + 电流 × 放电电阻 + 0.7 V。`
      },
      hints: ['电感里的电流不能突然变成 0。路断了，它就自己抬高电压，直到打穿空气也要流过去。所以断开之前，先要给它留一条路。', '续流二极管平时不导通。开关一断，线圈就靠它绕圈放电。把放电电阻上端的线头接回线圈上端。', { t: '教程里讲电感电流和续流的那一章，看完关掉那一页就能接着修。', go: E + '#ch0' }],
      demo: () => [[$t('把旁路接回线圈上端。断电以后，电流就从二极管绕回来。'), 'wire', 'R2.1', 'J1.1']],
      win: '电感的电流不能突变，断开前要给它留一条路。电阻越大放得越快，电压也冲得越高。继电器、变频器、点火线圈都要过这一关。'
    },
    {
      id: 'e1', t: '烫手的球场大灯',
      story: '球场的灯靠一只功率管飞快地开关来调光。灯亮得正常，可管子里面超过了 160 °C，再过一会儿就要烧坏。',
      size: [25, 15], edit: ['PQ1'], lamp: 'EL1', alt: { id: 'PQ1', key: 'dev', list: ['IGBT', 'MOS'], t: ['现在是 IGBT，换成 MOSFET', '现在是 MOSFET，换成 IGBT'] },
      intro: [{ at: 'EL1', t: '灯只要一半亮：一半时间通，一半时间断。' }, { at: 'PQ1', t: '管子每秒开关 5 万次。每开关一次，都要热一下。' }],
      guide: ({ sel, n }) => sel !== 'PQ1' ? ['PQ1', $t('点这只管子，看它热在哪里')] : ['.b-info [type=range]', n % 6 < 3 ? $t('左右拖，看两份损耗') : $t('里面的温度也在变')],
      base: {
        probes: { A: 'EL1.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 8, r: 1, v: 400, name: '电源', lim: 100, lock: 1 }, { id: 'PQ1', k: 'PQ', x: 12, y: 4, v: 50000, dev: 'IGBT', name: '功率管' }, { id: 'EL1', k: 'BULB', x: 20, y: 8, r: 1, v: 20, vn: 283, name: '大灯', lock: 1 }, { id: 'G1', k: 'GND', x: 12, y: 12 }],
        wires: [['V1.1', 'PQ1.1', 1], ['PQ1.2', 'EL1.1', 1], ['EL1.2', 'G1.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 300, EL1: { v: 12, vn: 212 } } }],
      star1: { t: '管子不超过 125 °C，也不能叫：16 kHz 以下人耳听得见', ok: (r, c) => heat(r, c).T <= 125 && heat(r, c).f >= 16000, why: (r, c) => { const q = heat(r, c); return q.T > 125 ? $t`里面 ${Math.round(q.T)} °C。通着时耗 ${fmt(q.on, 'W')}，一开一关耗 ${fmt(q.sw, 'W')}。哪一份大，就先对付哪一份。` : $t`是凉快了，可每秒 ${fmt(q.f, 'Hz')}，整个球场都听得见尖叫。`; } },
      star2: { t: '频率升到 40 kHz 以上，真实设备里的滤波线圈能比 20 kHz 时小一半；管子仍不超过 125 °C', ok: (r, c) => heat(r, c).T <= 125 && heat(r, c).f >= 40000, why: (r, c) => { const q = heat(r, c); return q.f < 40000 ? $t`现在是 ${fmt(q.f, 'Hz')}，还不到 40 kHz。` : $t`里面 ${Math.round(q.T)} °C。IGBT 关得慢，频率一高就烫。换一种开关更快的管子试试。`; } },
      demo2: [['', 'alt'], ['', 'val', 'PQ1', 50000]],
      star3: {
        t: '先算最高频率，再通电',
        ask: s => $t`换一套灯，还是 IGBT。它通着时耗 ${s.on} W，一开一关一次耗 ${s.E} mJ。散热片 40 °C，管子每多耗 1 W 就再热 2 °C。不超过 125 °C，频率最高多少？`, put: ['PQ1'],
        sets: [[400, 20], [400, 16], [300, 15], [600, 30]].map(([U, R]) => { const I = U / R, on = +(0.5 * I * (1 + 0.02 * I)).toFixed(1), E = +(U / 400 * I / 20).toFixed(2); return { set: { V1: U, EL1: { v: R, vn: Math.round(U / Math.SQRT2) }, PQ1: { dev: 'IGBT' }, on, E }, good: [Math.round((42.5 - on) / E * 1000)] }; }),
        ok: (r, c) => heat(r, c).T <= 127 && heat(r, c).T >= 117, why: (r, c) => { const q = heat(r, c); return $t`里面 ${Math.round(q.T)} °C。先算总共能耗几瓦：（125 − 40）÷ 2。减去通着时的那份，剩下的除以每次的能量。`; }
      },
      hints: ['管子有两份损耗。通着的时候，它自己还剩一点电压，电流一过就发热。每开关一次，又要额外热一下，次数越多越热。', '点开管子，比一比这两份。现在“一开一关”的那份大得多，把频率降下来。人耳听到 16 kHz 左右为止，别降过头。', { t: '教程里讲功率管和损耗的那一章，看完关掉那一页就能接着修。', go: E + '#ch1' }],
      demo: () => [[$t('频率降到 20 kHz：人听不见，管子也凉下来了。'), 'val', 'PQ1', 20000]],
      win: '功率管的热 = 通着时的损耗 + 开关损耗。频率高，滤波的零件就小，可是更烫。IGBT 适合高电压大电流，MOSFET 适合高频率。'
    },
    {
      id: 'e2', t: '一抖一抖的电车供电站',
      story: '电车要 600 V 直流，供电站用六只晶闸管把三相交流变成直流。有一只没接上，车里的灯一抖一抖，电压也不够。',
      size: [38, 25], edit: ['VT1', 'VT2', 'VT3', 'VT4', 'VT5', 'VT6'], lamp: 'EL1', rms: 'S', beat: true,
      intro: [{ at: 'EL1', t: '电车上的灯又暗又抖。' }, { at: 'VT3', t: '上面三只轮流接通最高的那一相，下面三只轮流接通最低的那一相。' }, { at: 'VT5.2', t: '这只晶闸管的线松了，轮到它的时候就缺一块。' }],
      guide: ({ c, sel, wire }) => { const k = ['VT5.2', 'VT2.1'].find(k => loose(c, k)); return k ? wire ? [k === 'VT5.2' ? 'J7.1' : 'J10.1', $t('接到旁边那根干线上')] : [k, $t('点这个松开的线头')] : /^VT/.test(sel) ? ['.b-info [type=range]', $t('左右拖，看灯和波形')] : ['VT1', $t('点一只晶闸管，看它晚多久才通')]; },
      base: {
        probes: { A: 'J6.1', B: 'J9.1' },
        parts: [...[['A 相', 9, 0], ['B 相', 13, -120], ['C 相', 17, 120]].map(([name, y, ph], i) => ({ id: 'S' + (i + 1), k: 'S', x: 6, y, r: 2, v: PH(525), f0: 50, ph, rs: 0.01, lim: 500, kn: '三相电源', name, lock: 1 })),
          { id: 'J1', k: 'J', x: 2, y: 13, keep: 1 }, { id: 'G1', k: 'GND', x: 2, y: 19 }, { id: 'J2', k: 'J', x: 14, y: 9, keep: 1 }, { id: 'J3', k: 'J', x: 20, y: 13, keep: 1 }, { id: 'J4', k: 'J', x: 26, y: 17, keep: 1 },
          ...[14, 20, 26].flatMap((x, i) => [{ id: 'J' + (5 + i), k: 'J', x, y: 2, keep: 1 }, { id: 'J' + (8 + i), k: 'J', x, y: 24, keep: 1 }]),
          ...[[1, 14, 30], [3, 20, 150], [5, 26, 270], [4, 14, 210], [6, 20, 330], [2, 26, 90]].map(([n, x, ph]) => ({ id: 'VT' + n, k: 'SCR', x, y: n % 2 ? 5 : 21, r: 3, v: 60, ph, tie: 'VT' + (n % 6 + 1), name: 'VT' + n })),
          { id: 'EL1', k: 'BULB', x: 32, y: 13, r: 1, v: 20, vn: 600, name: '电车', lock: 1 }],
        wires: [['S1.2', 'J1.1', 1], ['S2.2', 'J1.1', 1], ['S3.2', 'J1.1', 1], ['J1.1', 'G1.1', 1], ['S1.1', 'J2.1', 1], ['S2.1', 'J3.1', 1], ['S3.1', 'J4.1', 1], ['VT1.1', 'J2.1', 1], ['VT3.1', 'J3.1', 1], ['VT5.1', 'J4.1', 1], ['VT4.2', 'J2.1', 1], ['VT6.2', 'J3.1', 1], ['VT2.2', 'J4.1', 1],
          ['VT1.2', 'J5.1', 1], ['VT3.2', 'J6.1', 1], ['VT5.2', 'J7.1', 1], ['VT4.1', 'J8.1', 1], ['VT6.1', 'J9.1', 1], ['VT2.1', 'J10.1', 1], ['J5.1', 'J6.1', 1], ['J6.1', 'J7.1', 1], ['J8.1', 'J9.1', 1], ['J9.1', 'J10.1', 1], ['J7.1', 'EL1.1', 1], ['J10.1', 'EL1.2', 1]]
      },
      variants: [{ set: {}, cut: ['VT5.2'] }, { set: { VT1: 50 }, cut: ['VT2.1'] }],
      star1: { t: '六只晶闸管轮流工作，一只不少', ok: r => !lazy(r).length, why: r => $t`${lazy(r).join($t('、'))} 一直没有电流。轮到没电流的管子时，灯就暗一下。` },
      star2: { t: '调控制角，让电车得到 600 V 直流，上下不超过 12 V', ok: r => !lazy(r).length && Math.abs(r.u('EL1') - 600) <= 12, why: r => lazy(r).length ? $t`${lazy(r).join($t('、'))} 一直没有电流。轮到没电流的管子时，灯就暗一下。` : $t`现在平均 ${fmt(r.u('EL1'), 'V')}。控制角越大，开门越晚，电压越低。` },
      demo2: [['', 'val', 'VT1', 32]],
      star3: {
        t: '先算控制角，再通电',
        ask: s => $t`换一座供电站：三相线电压 ${s.UL} V，要送出 ${s.Ud} V 直流。控制角 α 该是多少度？`, put: ['VT1'],
        sets: [[525, 500], [460, 500], [525, 400], [600, 700]].map(([UL, Ud]) => ({ set: { UL, Ud, S1: PH(UL), S2: PH(UL), S3: PH(UL), EL1: { vn: Ud } }, good: [+(Math.acos((Ud + 2.5) / (1.3505 * UL)) * 180 / Math.PI).toFixed(1)] })),
        ok: (r, c, s) => !lazy(r).length && near(r.u('EL1'), s.Ud, 0.025), why: r => $t`通电以后平均是 ${fmt(r.u('EL1'), 'V')}。平均电压 = 1.35 × 线电压 × cos α。`
      },
      hints: ['晶闸管像一推就开的翻板门：给它一个触发信号才通，电流没了才自己关上。六只按 1 到 6 的顺序轮流，一个周期里灯上有六个小鼓包。', '先把松开的线接回干线，六个鼓包就齐了。再调控制角 α：它是“晚多久才开门”。α 越小，电压越高。', { t: '教程里讲三相整流和控制角的那一章，看完关掉那一页就能接着修。', go: E + '#ch2' }],
      demo: v => [v ? [$t('把 VT2 下端的线接回下面那根干线。'), 'wire', 'VT2.1', 'J10.1'] : [$t('把 VT5 上端的线接回上面那根干线。'), 'wire', 'VT5.2', 'J7.1']],
      win: '三相桥一个周期送出六个鼓包，直流本来就很平。控制角管的是晚多久开门，开得越晚，电压越低。电解铝厂和直流输电也用它。'
    },
    {
      id: 'e3', t: '亮得刺眼的车厢灯',
      story: '电动公交车的电池电压很高，车厢灯只要 12 V。中间这台降压器没调好，送出去超过 25 V，灯丝快烧断了。',
      size: [34, 16], edit: ['CH1', 'L1', 'C1'], lamp: 'EL1', lists: { L1: [2.2e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3, 2.2e-3, 4.7e-3], C1: [1e-5, 2.2e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3] },
      intro: [{ at: 'EL1', t: '12 V 的灯，现在上面有将近 30 V。' }, { at: 'CH1', t: '这只开关每秒通断 2 万次，通的时间占六成。' }, { at: 'L1', t: '电感和电容把一下一下的电抹平，剩下的就是平均值。' }],
      guide: ({ sel }) => sel === 'CH1' ? ['.b-info [type=range]', $t('左右拖，看灯和电压')] : ['CH1', $t('点这只飞快的开关')],
      base: {
        probes: { A: 'J1.1', B: 'J2.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 9, r: 1, v: 48, name: '电池', lim: 100, lock: 1 }, { id: 'CH1', k: 'CH', x: 9, y: 4, v: 0.6, f0: 20000, name: '开关' }, { id: 'J1', k: 'J', x: 13, y: 4, keep: 1 }, { id: 'D1', k: 'D', x: 13, y: 9, r: 3, name: '续流', lock: 1 }, { id: 'L1', k: 'L', x: 17, y: 4, v: 1e-4 }, { id: 'J2', k: 'J', x: 21, y: 4, keep: 1 }, { id: 'C1', k: 'C', x: 21, y: 9, r: 1, v: 1e-5 }, { id: 'EL1', k: 'BULB', x: 28, y: 9, r: 1, v: 3, vn: 12, name: '车厢灯', lock: 1 },
          { id: 'J3', k: 'J', x: 13, y: 13, keep: 1 }, { id: 'J4', k: 'J', x: 21, y: 13, keep: 1 }, { id: 'G1', k: 'GND', x: 17, y: 14 }, { id: 'J5', k: 'J', x: 17, y: 13, keep: 1 }],
        wires: [['V1.1', 'CH1.1', 1], ['CH1.2', 'J1.1', 1], ['J1.1', 'D1.2', 1], ['J1.1', 'L1.1', 1], ['L1.2', 'J2.1', 1], ['J2.1', 'C1.1', 1], ['J2.1', 'EL1.1', 1], ['C1.2', 'J4.1', 1], ['EL1.2', 'J4.1', 1], ['D1.1', 'J3.1', 1], ['V1.2', 'J3.1', 1], ['J3.1', 'J5.1', 1], ['J5.1', 'J4.1', 1], ['J5.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 72, CH1: 0.5 } }],
      star1: { t: '车厢灯得到 12 V，上下不超过 0.6 V', ok: r => Math.abs(r.u('EL1') - 12) <= 0.6, why: r => r.u('EL1') > 12 ? $t`灯上平均 ${fmt(r.u('EL1'), 'V')}，太高了。让开关通的时间短一点。` : $t`灯上平均 ${fmt(r.u('EL1'), 'V')}，太低了。让开关通的时间长一点。` },
      star2: { t: '再把起伏压到 0.1 V 以下，车里的收音机才没有杂音', ok: r => Math.abs(r.u('EL1') - 12) <= 0.6 && swing(r) <= 0.1, why: r => Math.abs(r.u('EL1') - 12) > 0.6 ? $t`灯上平均 ${fmt(r.u('EL1'), 'V')}，先调回 12 V。` : $t`灯上的电压还在上下跳 ${fmt(swing(r), 'V')}。电感大一点，电流更平；电容大一点，电压更平。` },
      demo2: [['', 'val', 'C1', 4.7e-4]],
      star3: {
        t: '先算占空比，再通电',
        ask: s => $t`换一辆车：电池 ${s.V1} V，要给 ${s.Ua} V 的灯供电。开关通的时间该占百分之几？`, put: ['CH1'],
        sets: [[60, 24], [36, 12], [96, 24], [48, 24]].map(([V1, Ua]) => ({ set: { V1, Ua, L1: 1e-3, EL1: { v: Ua / 4, vn: Ua } }, good: [+((Ua + 0.8) / (V1 + 0.7)).toFixed(3)] })),
        ok: (r, c, s) => near(r.u('EL1'), s.Ua, 0.06), why: r => $t`通电以后灯上是 ${fmt(r.u('EL1'), 'V')}。输出 ≈ 电池电压 × 占空比，续流二极管还要占掉一点点。`
      },
      hints: ['开关只有通和断，中间不耗什么电。通的时候送电池电压，断的时候送 0 V，平均起来就看通的时间占几成。', '占空比大约是 12 V ÷ 电池电压。照电池旁边标的数算出来，再看灯上的电压微调。', { t: '教程里讲降压斩波的那一章，看完关掉那一页就能接着修。', go: E + '#ch3' }],
      demo: v => [v ? [$t('72 V 降到 12 V，通六分之一多一点。占空比调到 18%。'), 'val', 'CH1', 0.18] : [$t('48 V 降到 12 V，通四分之一多一点。占空比调到 26%。'), 'val', 'CH1', 0.26]],
      win: '飞快地开关，再用电感和电容抹平，电压想要多少就有多少，几乎不浪费。手机充电器、电脑主板、电动车里到处都是它。'
    },
    {
      id: 'e4', t: '嗡嗡响的屋顶电站',
      story: '屋顶的太阳能板发几百伏直流，楼里要 230 V 的正弦交流。逆变桥开得太猛，送出来的快成方波了：灯太亮，冰箱嗡嗡响。',
      size: [32, 17], edit: ['WR1', 'L1'], lamp: 'EL1', rms: 'S', lists: { L1: [0.0047, 0.01, 0.015, 0.022, 0.033, 0.047, 0.068, 0.1] }, alt: { id: 'WR1', key: 'fc', list: [1000, 4000], t: ['现在每秒开关 1000 次，换成 4000 次', '现在每秒开关 4000 次，换成 1000 次'] },
      intro: [{ at: 'V1', t: '太阳能板只会发直流，方向永远不变。' }, { at: 'WR1', t: '里面有四只开关，飞快地把直流正着接、反着接。通的时间按正弦慢慢变。' }, { at: 'EL1', t: '灯要 230 V 的正弦。现在给得太多，形状也不对。' }],
      guide: ({ sel, n }) => sel !== 'WR1' ? ['WR1', $t('点这只逆变桥')] : ['.b-info [type=range]', n % 6 < 3 ? $t('左右拖，看黄色的脉冲变宽变窄') : $t('蓝线是灯上的电压')],
      base: {
        probes: { A: 'WR1.3', B: 'J1.1' },
        parts: [{ id: 'V1', k: 'V', x: 3, y: 8, r: 1, v: 400, name: '太阳能板', lim: 100, lock: 1 }, { id: 'WR1', k: 'WR', x: 11, y: 8, v: 3, f0: 50, fc: 1000, name: '逆变桥' }, { id: 'L1', k: 'L', x: 19, y: 6, v: 0.022 }, { id: 'J1', k: 'J', x: 23, y: 6, keep: 1 }, { id: 'EL1', k: 'BULB', x: 26, y: 8, r: 1, v: 53, vn: 230, name: '楼里的灯', lock: 1 }, { id: 'J2', k: 'J', x: 20, y: 10, keep: 1 }, { id: 'G1', k: 'GND', x: 20, y: 11 }],
        wires: [['V1.1', 'WR1.1', 1], ['V1.2', 'WR1.2', 1], ['WR1.3', 'L1.1', 1], ['L1.2', 'J1.1', 1], ['J1.1', 'EL1.1', 1], ['WR1.4', 'J2.1', 1], ['J2.1', 'EL1.2', 1], ['J2.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 500 } }],
      star1: { t: '灯上得到 230 V，上下不超过 10 V', ok: (r, c) => c.parts.find(p => p.id === 'WR1').v <= 1 && Math.abs(eff(r, 'EL1') - 230) <= 10, why: (r, c) => c.parts.find(p => p.id === 'WR1').v > 1 && Math.abs(eff(r, 'EL1') - 230) <= 10 ? $t('电压是对了，可调制深度超过 1，波形的顶被削平。先把它调到 1 以下。') : eff(r, 'EL1') > 230 ? $t`灯上有 ${fmt(eff(r, 'EL1'), 'V')}，太高了。把调制深度调小，脉冲就变窄。` : $t`灯上只有 ${fmt(eff(r, 'EL1'), 'V')}，不够。把调制深度调大，脉冲就变宽。` },
      star2: { t: '杂波也要压到 5% 以下，冰箱才不响', ok: (r, c) => c.parts.find(p => p.id === 'WR1').v <= 1 && Math.abs(eff(r, 'EL1') - 230) <= 10 && dirt(r) <= 0.05, why: r => Math.abs(eff(r, 'EL1') - 230) > 10 ? $t`灯上有 ${fmt(eff(r, 'EL1'), 'V')}，先调回 230 V。` : $t`灯上的杂波还有 ${pc(dirt(r))}。开关快一点，杂波就容易滤掉；电感大一点，滤得也更干净。` },
      demo2: [['', 'alt']],
      star3: {
        t: '先算调制深度，再通电',
        ask: s => $t`换一座屋顶电站：直流 ${s.V1} V，要送出有效值 ${s.U} V 的正弦。调制深度该是多少？`, put: ['WR1'],
        sets: [[400, 230], [360, 230], [250, 120], [600, 230]].map(([V1, U]) => ({ set: { V1, U, WR1: { fc: 4000 }, EL1: { v: U === 120 ? 14.4 : 53, vn: U }, L1: U === 120 ? 0.0047 : 0.022 }, good: [+(U * Math.SQRT2 / V1).toFixed(3)] })),
        ok: (r, c, s) => near(eff(r, 'EL1'), s.U, 0.04), why: r => $t`通电以后灯上是 ${fmt(eff(r, 'EL1'), 'V')}。正弦的最高点 = 有效值 × 1.41，调制深度 = 最高点 ÷ 直流电压。`
      },
      hints: ['开关只会全开全关，灯却要慢慢变的正弦。办法是：正弦高的时候，通得久一点；低的时候，通得短一点。', '230 V 正弦的最高点是 325 V。调制深度就是 325 除以直流电压，先调到那附近，再看灯上的电压微调。', { t: '教程里讲逆变器和脉冲宽度调制的那一章，看完关掉那一页就能接着修。', go: E + '#ch4' }],
      demo: v => [v ? [$t('325 V 是 500 V 的六成半。调制深度调到 0.66。'), 'val', 'WR1', 0.66] : [$t('325 V 是 400 V 的八成。调制深度调到 0.82。'), 'val', 'WR1', 0.82]],
      win: '脉冲的宽窄按正弦变，电感一抹平，直流就成了交流。太阳能屋顶、变频空调、电动车和高铁，都靠它。'
    },
    {
      id: 'e5', t: '拉不动的滑雪缆车',
      story: '山坡上的缆车挂满了人，电机一通电就卡住，嗡嗡响，还冒烟。电机没坏，是齿轮配错了。',
      size: [27, 17], edit: ['M1'], lamp: 'M1',
      intro: [{ at: 'M1', t: '拉动缆车的轮盘要 400 N·m。现在减速比是 2，电机使尽全力，轮盘上也只有约 330 N·m。' }, { at: 'M1', t: '它转不动，电流却有一百多安，快烧了。齿轮能拿快慢换力气。' }],
      guide: ({ sel, n }) => sel !== 'M1' ? ['M1', $t('点电机，换一组齿轮')] : ['.b-info [type=range]', n % 6 < 3 ? $t('左右拖，看轮盘转不转') : $t('也看看电流降了没有')],
      base: {
        T: 1.5, probes: { A: 'M1.n' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 8, r: 1, v: 240, name: '电源', lim: 200, lock: 1 }, { id: 'SW1', k: 'SW', x: 9, y: 4, on: 1, name: '启动', lock: 1 }, { id: 'M1', k: 'DM', x: 18, y: 8, v: 2, ra: 2, la: 0.01, ke: 1.4, jm: 0.05, jl: 15, ml: 400, imax: 15, wheel: 1, left: 1, name: '缆车电机' }, { id: 'J1', k: 'J', x: 11, y: 13, keep: 1 }, { id: 'G1', k: 'GND', x: 11, y: 14 }],
        wires: [['V1.1', 'SW1.1', 1], ['SW1.2', 'M1.1', 1], ['V1.2', 'J1.1', 1], ['M1.2', 'J1.1', 1], ['J1.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { M1: { ml: 300, v: 1.5 } } }],
      star1: { t: '缆车动起来，转稳以后电机不超过 15 A', ok: r => r.rpm('M1') > 100 && r.i('M1') <= 15, why: r => r.rpm('M1') < 100 ? $t`轮盘一动不动，电机里有 ${fmt(r.i('M1'), 'A')}，马上要烧。减速比大一点，力气才够。` : $t`动是动了，电机里还有 ${fmt(r.i('M1'), 'A')}，长期受不住。减速比再大一点。` },
      star2: { t: '别太慢：轮盘每分钟 66 圈以上，电机仍不超过 15 A', ok: (r, c) => r.i('M1') <= 15 && r.rpm('M1') / c.parts.find(p => p.id === 'M1').v >= 66, why: (r, c) => r.i('M1') > 15 ? $t`电机里有 ${fmt(r.i('M1'), 'A')}，超过 15 A 了。` : $t`轮盘每分钟只有 ${Math.round(r.rpm('M1') / c.parts.find(p => p.id === 'M1').v)} 圈，山上的人等急了。减速比小一点，就快一点。` },
      demo2: [['', 'val', 'M1', 20]],
      star3: {
        t: '先算减速比，再通电',
        ask: s => $t`换一条索道：轮盘上要 ${s.M} N·m。电机每安电流给 1.4 N·m，长期最多 15 A。减速比最小选多少？`, put: ['M1'],
        sets: [300, 600, 210, 840].map(M => ({ set: { M, M1: { ml: M } }, good: [+(M / 21).toFixed(1)] })),
        ok: r => r.rpm('M1') > 100 && r.i('M1') <= 15.4 && r.i('M1') >= 13.5, why: r => $t`通电以后电机里是 ${fmt(r.i('M1'), 'A')}。先算电机长期使得出多少：1.4 × 15 = 21 N·m。轮盘要的除以它，就是减速比。`
      },
      hints: ['电机的力气和电流成正比。拉不动时它不转，电压全压在线圈的小电阻上，电流就特别大。', '减速比是 i，轮盘上的力气变成 i 倍，转得慢 i 倍。从 20 试起，看电流降到多少。', { t: '教程里讲转矩、负载和传动比的那一章，看完关掉那一页就能接着修。', go: E + '#ch5' }],
      demo: () => [[$t('减速比换成 24：力气变成 24 倍，转得慢 24 倍。'), 'val', 'M1', 24]],
      win: '电机的转矩大过负载，才会加速；一样大，就稳稳地转。齿轮拿快慢换力气，功率不变。电梯、机械臂、电动车里都有一组选好的齿轮。'
    },
    {
      id: 'e6', t: '白烧电的旋转木马',
      story: '旋转木马要慢慢转，师傅就在电机前面串了一只大电阻。慢是慢了，电阻箱却烫得能煎蛋，电费也吓人。',
      size: [34, 17], edit: ['R1', 'CH1'], lamp: 'M1', lists: { R1: [0.1, 0.22, 0.47, 1, 1.5, 2.2, 3.3, 4.7, 6.8, 10] },
      intro: [{ at: 'M1', t: '木马的电机要每分钟 600 转，不能太快。' }, { at: 'R1', t: '现在靠电阻吃掉多余的电压，两千多瓦全变成了热。' }, { at: 'CH1', t: '旁边有一只斩波开关，现在一直通着，等于没用。' }],
      guide: ({ sel, c }) => sel === 'R1' ? ['.b-info [type=range]', $t('往左拖到底，等于拆掉它')] : ['R1', $t('点电阻箱，看它烧掉多少')],
      base: {
        probes: { A: 'J1.1' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 9, r: 1, v: 240, name: '电源', lim: 200, lock: 1 }, { id: 'CH1', k: 'CH', x: 9, y: 4, v: 1, f0: 1000, name: '开关' }, { id: 'J1', k: 'J', x: 13, y: 4, keep: 1 }, { id: 'D1', k: 'D', x: 13, y: 9, r: 3, name: '续流', lock: 1 }, { id: 'R1', k: 'R', x: 19, y: 4, v: 6.8, big: 1, name: '电阻箱' }, { id: 'M1', k: 'DM', x: 25, y: 9, ra: 1, la: 0.01, ke: 1.4, jm: 1, ml: 28, imax: 25, v: 1, wheel: 1, left: 1, lock: 1, name: '电机' }, { id: 'J2', k: 'J', x: 13, y: 13, keep: 1 }, { id: 'J3', k: 'J', x: 18, y: 13, keep: 1 }, { id: 'G1', k: 'GND', x: 18, y: 14 }],
        wires: [['V1.1', 'CH1.1', 1], ['CH1.2', 'J1.1', 1], ['J1.1', 'D1.2', 1], ['J1.1', 'R1.1', 1], ['R1.2', 'M1.1', 1], ['D1.1', 'J2.1', 1], ['V1.2', 'J2.1', 1], ['J2.1', 'J3.1', 1], ['M1.2', 'J3.1', 1], ['J3.1', 'G1.1', 1]]
      },
      variants: [{ set: {} }, { set: { V1: 200, R1: 4.7 } }],
      star1: { t: '电阻箱白白烧掉的不超过 100 W，木马还在转', ok: r => r.p('R1') <= 100 && r.rpm('M1') > 100, why: r => r.rpm('M1') < 100 ? $t('电机停住了，给它的电压太低。') : $t`电阻箱还在烧掉 ${fmt(r.p('R1'), 'W')}。电流是负载定的，电阻越小，烧得越少。` },
      star2: { t: '不靠电阻，也慢到每分钟 600 转，上下不超过 20 转', ok: r => r.p('R1') <= 100 && Math.abs(r.rpm('M1') - 600) <= 20, why: r => r.p('R1') > 100 ? $t`电阻箱还在烧掉 ${fmt(r.p('R1'), 'W')}。` : r.rpm('M1') > 600 ? $t`现在 ${rpm(r.rpm('M1'))}，小朋友要晕了。让斩波开关通的时间短一点，平均电压就低。` : $t`现在 ${rpm(r.rpm('M1'))}，太慢了。让斩波开关通的时间长一点。` },
      demo2: v => [['', 'val', 'CH1', v ? 0.56 : 0.46]],
      star3: {
        t: '先算占空比，再通电',
        ask: s => $t`换一台木马：电源 ${s.V1} V，电机要转 ${s.n} r/min。它每转快 100 r/min，自己就多顶回来 14.7 V；线圈和导线上还要占 22 V。开关通的时间该占百分之几？`, put: ['CH1'],
        sets: [[240, 900], [300, 600], [200, 450], [240, 300]].map(([V1, n]) => ({ set: { V1, n, R1: 0.1 }, good: [+((n * 0.1466 + 22.7) / (V1 + 0.5)).toFixed(3)] })),
        ok: (r, c, s) => near(r.rpm('M1'), s.n, 0.05), why: r => $t`通电以后是 ${rpm(r.rpm('M1'))}。先算电机要几伏：转速 ÷ 100 × 14.7，再加 22。它除以电源电压，就是占空比。`
      },
      hints: ['电机一转，自己就会顶回来一个电压，转得越快顶得越高。所以给它多少伏，它就转多快。', '电流是负载定的，20 A 不会变。电阻一串进去就白烧。先把电阻调到最小，再用斩波开关把平均电压降下来。', { t: '教程里讲直流电机三种调速办法的那一章，看完关掉那一页就能接着修。', go: E + '#ch6' }],
      demo: () => [[$t('电阻箱调到 0.1 Ω，等于拆掉它。'), 'val', 'R1', 0.1]],
      win: '调电压，电机要多慢就多慢，几乎不浪费。老电车靠串电阻，车底下一路都是热风；换成斩波器以后，电动叉车和地铁都省下了这份电。'
    },
    {
      id: 'e7', t: '越转越快的摩天轮',
      story: '摩天轮要每分钟 600 转带着走，启动以后却越转越快，停不下来。转速表的线松了，调节器什么也看不见。',
      size: [43, 17], edit: ['SR1'], lamp: 'M1', line: { v: 6, t: '600 r/min' },
      intro: [{ at: 'V1', t: '旋钮给 6 V，意思是“每分钟 600 转”。' }, { at: 'SR1', t: '这只调节器像眼睛：看转速差多少，决定要多大电流。' }, { at: 'CR1', t: '这只驱动器像腿：反应快得多，要几安就给几安。' }, { at: 'M1.n', t: '电机轴上有测速机，转速要送回去给眼睛看。' }],
      guide: ({ c, sel, wire }) => { const k = ['SR1.n', 'M1.n'].find(k => loose(c, k)); return k ? wire ? [k === 'SR1.n' ? 'J2.1' : 'J1.1', $t('接到测速的那根线上')] : [k, $t('点这个没接线的脚')] : sel === 'SR1' ? ['.b-info [type=range]', $t('左右拖，看转速冲过头多少')] : ['SR1', $t('点转速调节器')]; },
      base: {
        T: 6, probes: { A: 'M1.n' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 9, r: 1, v: 6, name: '转速旋钮', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 12 }, { id: 'SW1', k: 'SW', x: 8, y: 5, on: 1, name: '启动', lock: 1 }, { id: 'SR1', k: 'SR', x: 16, y: 6, v: 1, tn: 0.5, name: '转速环' }, { id: 'CR1', k: 'CR', x: 25, y: 6, v: 30, um: 240, name: '电流环', lock: 1 }, { id: 'M1', k: 'DM', x: 35, y: 6, v: 1, ra: 1, la: 0.01, ke: 1.4, jm: 1, ml: 14, imax: 30, wheel: 1, left: 1, lock: 1, name: '电机' }, { id: 'J3', k: 'J', x: 31, y: 8, keep: 1 }, { id: 'G2', k: 'GND', x: 31, y: 9 }, { id: 'J1', k: 'J', x: 39, y: 13, keep: 1 }, { id: 'J2', k: 'J', x: 12, y: 13, keep: 1 }],
        wires: [['V1.2', 'G1.1', 1], ['V1.1', 'SW1.1', 1], ['SW1.2', 'SR1.w', 1], ['SR1.o', 'CR1.i', 1], ['CR1.1', 'M1.1', 1], ['CR1.2', 'J3.1', 1], ['J3.1', 'M1.2', 1], ['J3.1', 'G2.1', 1], ['M1.n', 'J1.1', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'SR1.n', 1]]
      },
      variants: [{ set: {}, cut: ['SR1.n'] }, { set: { M1: { jm: 0.8 } }, cut: ['M1.n'] }],
      star1: { t: '不再越转越快：一路上不超过 1000 r/min', ok: r => top(r) <= 1000 && seen(r), why: r => $t`最快冲到 ${rpm(top(r))}。调节器看不见转速，只好一直使劲。` },
      star2: { t: '还要稳：冲过头不超过 3%，3 秒以内站稳', ok: r => seen(r) && top(r) <= 618 && settle(r, 600) <= 3, why: r => top(r) > 1000 || !seen(r) ? $t`最快冲到 ${rpm(top(r))}。调节器看不见转速，只好一直使劲。` : top(r) > 618 ? $t`冲到了 ${rpm(top(r))}。调节器太懒，会晃好几下；太急，又会和转速表的迟钝打架。` : $t('没冲过头，可是 3 秒还没站稳。') },
      demo2: [['', 'val', 'SR1', 12]],
      star3: {
        t: '先算最大电流，再启动',
        ask: s => $t`换一台摩天轮：转动惯量 ${s.J} kg·m²，摩擦要 14 N·m，电机每安给 1.4 N·m。要在 ${s.ts} 秒里从停着加速到 400 r/min（也就是每秒 41.9 弧度）。驱动器的最大电流设成几安？`, put: ['CR1'],
        sets: [[1, 2], [2, 2.5], [1.5, 1.5], [0.8, 1.6]].map(([J, ts]) => ({ set: { J, ts, SR1: 12, M1: { jm: J, imax: 60 } }, good: [+((14 + J * 41.9 / ts) / 1.4).toFixed(1)] })),
        ok: (r, c, s) => near(reach(r, 400), s.ts, 0.08), why: (r, c, s) => reach(r, 400) === Infinity ? $t('电流太小，6 秒里也到不了 400 r/min。') : $t`到 400 r/min 用了 ${sec(reach(r, 400))}。加速要的转矩 = 惯量 × 41.9 ÷ 秒数，再加上摩擦，除以 1.4 就是电流。`
      },
      hints: ['控制的办法是“看一眼，差多少，补多少”。看不见转速，它就以为一直没转，电流一直给到顶。', '先把松开的测速线接回去。它再晃，就把放大倍数调大：看见一点点差别就用力，晃得就少。', { t: '教程里讲电流环和转速环的那一章，看完关掉那一页就能接着修。', go: E + '#ch7' }],
      demo: v => [v ? [$t('把测速机的脚接回那根线，转速就送回去了。'), 'wire', 'M1.n', 'J1.1'] : [$t('把测速的线接回调节器，它就看得见转速了。'), 'wire', 'SR1.n', 'J2.1']],
      win: '外面一圈管快慢，里面一圈管电流，里面的反应要快得多。电梯停得平、机械臂不抖、无人机悬得住，都是这样一圈套一圈。'
    },
    {
      id: 'e8', t: '往里倒灌的排风机',
      story: '隧道里的排风机一通电就嗡嗡响，叶片一动不动，电机越来越烫。有一根线松了，另外还有两根接反了。',
      size: [33, 18], edit: [], lamp: 'M1', rms: true, alt: { id: 'M1', key: 'sw', list: [1, 0], t: ['对调 V 和 W 两根线', '换回来'] },
      intro: [{ at: 'S2', t: '三根火线，每根的电压先后错开三分之一拍。' }, { at: 'M1', t: '三组线圈轮流有电，合起来就是一个会转的磁场，带着转子跑。' }, { at: 'M1.w', t: '现在缺了一根线：磁场只会来回变，转不起来。' }],
      guide: ({ c, wire }) => { const k = ['S3.1', 'S1.1', 'M1.w', 'M1.u'].find(k => loose(c, k)); if (!k) return null; const to = k[0] === 'S' ? (k === 'S3.1' ? 'M1.w' : 'M1.u') : k; return wire ? [to === wire ? k : to, $t('点另一头，就接上了')] : [k, $t('点这个松开的线头')]; },
      base: {
        probes: { A: 'S1.1', B: 'S2.1' },
        parts: [...[4, 9, 14].map((y, i) => ({ id: 'S' + (i + 1), k: 'S', x: 7, y, r: 2, v: 325.27, f0: 50, ph: [0, -120, 120][i], rs: 0.01, lim: 200, name: 'L' + (i + 1), lock: 1 })), { id: 'M1', k: 'IM', x: 19, y: 9, v: 2, ml: 1, kq: 18, sw: 1, fan: 1, name: '风机', lock: 1 }, { id: 'J1', k: 'J', x: 3, y: 9, keep: 1 }, { id: 'J2', k: 'J', x: 3, y: 14, keep: 1 }, { id: 'G1', k: 'GND', x: 3, y: 16 }],
        wires: [['S1.2', 'J1.1', 1], ['S2.2', 'J1.1', 1], ['J1.1', 'J2.1', 1], ['S3.2', 'J2.1', 1], ['J2.1', 'G1.1', 1], ['S1.1', 'M1.u', 1], ['S2.1', 'M1.v', 1], ['S3.1', 'M1.w', 1]]
      },
      variants: [{ set: {}, cut: ['M1.w'] }, { set: { M1: { kq: 14 } }, cut: ['M1.u'] }],
      star1: { t: '让风机转起来，每根线不超过 11 A', ok: r => Math.abs(r.rpm('M1')) > 500 && wire3(r) <= 11, why: r => Math.abs(r.rpm('M1')) > 500 ? $t`勉强转了，可有一根线里是 ${fmt(wire3(r), 'A')}，很快会烧。松开的线要接到自己的火线上。` : $t`风机没转，剩下的线里却有 ${fmt(wire3(r), 'A')}。三根火线都要接上，磁场才会转。` },
      star2: { t: '风要往外排，不是往里灌', ok: r => r.rpm('M1') > 500 && wire3(r) <= 11, why: r => r.rpm('M1') < -500 ? $t('转是转了，风却往里灌。三根线里随便对调两根，磁场就倒过来转。') : $t`风机没转，剩下的线里却有 ${fmt(wire3(r), 'A')}。三根火线都要接上，磁场才会转。` },
      demo2: [['', 'alt']],
      star3: {
        t: '先算极对数，再通电',
        ask: s => $t`换一台风机：电网是 ${s.f} Hz，要每分钟转 ${s.n} 圈左右。电机该选几对磁极？`, put: ['M1'],
        sets: [[50, 1000, 3], [60, 1800, 2], [50, 750, 4], [60, 1200, 3]].map(([f, n, p]) => ({ set: { f, n, S1: { f0: f }, S2: { f0: f }, S3: { f0: f }, M1: { sw: 0 } }, good: [p] })),
        ok: (r, c, s) => near(Math.abs(r.rpm('M1')), s.n, 0.06), why: r => $t`通电以后是 ${rpm(Math.abs(r.rpm('M1')))}。磁场每分钟转 60 × 频率 ÷ 极对数 圈。`
      },
      hints: ['只有两根火线时，两组线圈里是同一个电流，磁场来回变，不会转。先把松开的那根接上。', '磁场转的方向，由三根线谁先谁后决定。随便对调其中两根，先后就反过来了。', { t: '教程里讲旋转磁场的那一章，看完关掉那一页就能接着修。', go: E + '#ch8' }],
      demo: v => [v ? [$t('松开的那根接回 U 脚，三根火线就齐了。'), 'wire', 'S1.1', 'M1.u'] : [$t('松开的那根接回 W 脚，三根火线就齐了。'), 'wire', 'S3.1', 'M1.w']],
      win: '三组线圈轮流有电，就转出一个磁场；对调两根线，它就倒着转。水泵、电梯、机床换方向，靠的都是这一招。'
    },
    {
      id: 'e9', t: '慢不下来的行李带',
      story: '机场的行李带跑得太快，箱子到了弯道就飞出去。要它慢到每分钟 700 转，可直接降频率，电机又烫得冒烟。',
      size: [33, 16], edit: ['F1'], lamp: 'M1', alt: { id: 'F1', key: 'vf', list: [0, 1], t: ['让电压跟着频率降', '电压固定 400 V'] },
      intro: [{ at: 'F1', t: '变频器：想要多少赫兹的三相电，它就送多少。' }, { at: 'M1', t: '异步电机跟着磁场跑，总慢一点点。频率降下来，它就慢下来。' }],
      guide: ({ sel, n }) => sel !== 'F1' ? ['F1', $t('点变频器，改频率')] : ['.b-info [type=range]', n % 6 < 3 ? $t('往左拖，看行李带慢下来') : $t('电机的转速写在它自己的读数里')],
      base: {
        probes: { A: 'F1.v' },
        parts: [{ id: 'F1', k: 'FC', x: 7, y: 12, v: 50, um: 400, vf: 0, name: '变频器' }, { id: 'M1', k: 'IM', x: 18, y: 12, v: 2, ml: 25, belt: 1, name: '行李带电机', lock: 1 }],
        wires: [['F1.u', 'M1.u', 1], ['F1.v', 'M1.v', 1], ['F1.w', 'M1.w', 1]]
      },
      variants: [{ set: {} }, { set: { F1: 60, M1: { ml: 20 } } }],
      star1: { t: '慢到每分钟 700 转，每根线不超过 11 A', ok: r => crawl(r) && wire3(r) <= 11, why: r => crawl(r) ? $t`每根线里有 ${fmt(wire3(r), 'A')}，太烫了。频率低了，电压还是那么高，铁芯就被磁场撑满，电流猛涨。` : r.rpm('M1') > 700 ? $t`现在 ${rpm(r.rpm('M1'))}，还是太快。频率再低一点。` : $t`现在 ${rpm(r.rpm('M1'))}，太慢了。频率高一点。` },
      star2: { t: '再准一点：每分钟 700 转，上下不超过 5 转', ok: r => Math.abs(r.rpm('M1') - 700) <= 5 && wire3(r) <= 11, why: r => wire3(r) > 11 ? $t`每根线里有 ${fmt(wire3(r), 'A')}，太烫了。频率低了，电压还是那么高，铁芯就被磁场撑满，电流猛涨。` : $t`现在 ${rpm(r.rpm('M1'))}，要回到 700 r/min 上下。` },
      demo2: v => [['', 'val', 'F1', v ? 24.2 : 24.5]],
      star3: {
        t: '先算频率，再通电',
        ask: s => $t`换一条行李带：电机有 2 对磁极，要转 ${s.n} r/min。挂上箱子以后，它比磁场每分钟慢 35 圈。变频器该送多少赫兹？`, put: ['F1'],
        sets: [900, 600, 1200, 750].map(n => ({ set: { n, F1: { vf: 1 }, M1: { ml: 25 } }, good: [+((n + 35) / 30).toFixed(1)] })),
        ok: (r, c, s) => near(r.rpm('M1'), s.n, 0.015), why: r => $t`通电以后是 ${rpm(r.rpm('M1'))}。先加上慢掉的 35 圈，得到磁场的转速；再乘极对数，除以 60，就是频率。`
      },
      hints: ['电机有 2 对磁极，磁场每分钟转 频率 × 30 圈，电机再慢一点点。700 转大约要 24 Hz。', '磁场有多强，看电压除以频率。频率降一半，电压也要降一半，磁场才和原来一样强，电流才不会猛涨。', { t: '教程里讲异步电机和变频调速的那一章，看完关掉那一页就能接着修。', go: E + '#ch9' }],
      demo: () => [[$t('先让电压跟着频率一起降，磁场就不会撑满铁芯。'), 'alt'], [$t('频率调到 24 Hz，磁场每分钟转 720 圈，电机跟着慢下来。'), 'val', 'F1', 24]],
      win: '频率管快慢，电压跟着频率走，磁场就不会撑满。变频空调、自动扶梯、地铁都这样调速，又省电又安静。'
    },
    {
      id: 'e10', t: '上不了高速的电动车',
      story: '一辆电动车趴在路边，踩下油门没反应。就算修好了线，不到每分钟 7000 转它就再也快不上去，上不了高速。',
      size: [36, 16], edit: ['P1'], lamp: 'M1',
      intro: [{ at: 'M1', t: '转子里是永久磁铁，跟着磁场一步不差地转。' }, { at: 'P1', t: '控制器看着转子的位置，把电池的直流变成三相电。' }, { at: 'M1', t: '磁铁转得越快，自己顶回来的电压越高。顶到和电池一样高，就快不上去了。' }],
      guide: ({ c, wire }) => { const k = ['P1.v', 'P1.w'].find(k => loose(c, k)); return k ? wire ? [wire === k ? 'M1' + k.slice(2) : k, $t('点另一头，就接上了')] : [k, $t('点这个松开的线头')] : null; },
      base: {
        probes: { A: 'P1.u' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 10, r: 1, v: 400, lim: 900, name: '电池', lock: 1 }, { id: 'P1', k: 'PC', x: 12, y: 10, v: 0, name: '控制器' }, { id: 'M1', k: 'PM', x: 23, y: 10, v: 4, ml: 5, kq: 15, imax: 90, car: 1, name: '车电机', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 14 }],
        wires: [['V1.1', 'P1.1', 1], ['V1.2', 'P1.2', 1], ['V1.2', 'G1.1', 1], ['P1.u', 'M1.u', 1], ['P1.v', 'M1.v', 1], ['P1.w', 'M1.w', 1]]
      },
      variants: [{ set: {}, cut: ['P1.v'] }, { set: { V1: 390 }, cut: ['P1.w'] }],
      star1: { t: '先让车跑起来：超过 5000 r/min', ok: r => r.rpm('M1') > 5000, why: r => r.rpm('M1') > 0 ? $t`现在最快 ${rpm(r.rpm('M1'))}。` : $t('车没动。三根线缺一根，控制器就不敢送电。') },
      star2: { t: '上高速：到 9000 r/min，每根线不超过 90 A', ok: r => r.rpm('M1') >= 9000 && wire3(r) <= 90, why: r => r.rpm('M1') < 5000 ? $t('车没动。三根线缺一根，控制器就不敢送电。') : r.rpm('M1') < 9000 ? $t`现在最快 ${rpm(r.rpm('M1'))}。逆着磁铁送一份弱磁电流，磁场弱一点，顶回来的电压就低一点。` : $t`够快了，可每根线里有 ${fmt(wire3(r), 'A')}，太烫。弱磁电流少一点。` },
      demo2: [['', 'val', 'P1', 115]],
      star3: {
        t: '先算弱磁电流，再踩油门',
        ask: s => $t`换一辆车：每相线圈最多能分到 ${s.U} V（幅值）。要跑到 ${s.n} r/min，乘上 4 对磁极，电角度每秒转 ${s.w} 弧度。磁铁的磁链是 0.08 V·s，线圈是 0.2 mH。弱磁电流要多少安？`, put: ['P1'],
        sets: [[400, 9000], [350, 8000], [400, 10000], [450, 10000]].map(([V1, n]) => { const w = n * 4 * Math.PI / 30, U = V1 / Math.sqrt(3); return { set: { V1, n, U: Math.round(U), w: Math.round(w), M1: { imax: 120 } }, good: [+((0.08 - U / w) / 2e-4).toFixed(1)] }; }),
        ok: (r, c, s) => near(r.rpm('M1'), s.n, 0.03), why: r => $t`最快到了 ${rpm(r.rpm('M1'))}。顶回来的电压 = 角速度 ×（磁链 − 电感 × 弱磁电流），让它正好等于分到的电压。`
      },
      hints: ['先看哪根线松了。三相电机少一根线，就转不起来。', '点控制器，把弱磁电流从 0 往上加，看车的最高转速怎么变。加太多，线圈又会烫。', { t: '教程里讲永磁同步电机和弱磁的那一章，看完关掉那一页就能接着修。', go: E + '#ch10' }],
      demo: v => [v ? [$t('把松开的那根接回 W 脚，三相就齐了。'), 'wire', 'P1.w', 'M1.w'] : [$t('把松开的那根接回 V 脚，三相就齐了。'), 'wire', 'P1.v', 'M1.v']],
      win: '永磁电机小而有劲，也省电；转得太快时，用一份电流抵消一部分磁铁，还能再快。电动车、无人机、洗衣机、工业机器人里都是它。'
    },
    {
      id: 'eX', boss: 1, t: '电梯',
      story: '整栋楼最怕的事：电梯一松刹车就往下掉。三处一起坏：测速的线松了，齿轮配错了，电流也给得太小。',
      size: [52, 18], edit: ['SR1', 'CR1', 'M1'], lamp: 'M1', line: { v: 6, t: '600 r/min' },
      jobs: [{ at: 'SR1', t: '接好测速线', ok: (r, c) => tie(c, 'SR1.n', 'M1.n') }, { at: 'M1', t: '齿轮使得上劲', ok: (r, c) => c.parts.find(p => p.id === 'M1').v >= 25.5 }, { at: 'CR1', t: '电流给够', ok: (r, c) => c.parts.find(p => p.id === 'CR1').v * c.parts.find(p => p.id === 'M1').v * 1.4 > 800 }],
      intro: [{ at: 'M1', t: '轿厢坐满了人，比配重还重 300 公斤，一直在往下拽。' }, { at: 'SR1.n', t: '第一处：测速的线松了，调节器看不见快慢。' }, { at: 'M1', t: '第二处：齿轮的减速比太小，电机使不上劲。' }, { at: 'CR1', t: '第三处：驱动器给的最大电流不够。' }],
      guide: ({ c, sel, wire }) => {
        const P = id => c.parts.find(p => p.id === id), k = ['SR1.n', 'M1.n'].find(k => loose(c, k)); if (k) return wire ? [k === 'SR1.n' ? 'J2.1' : 'J1.1', $t('接到测速的那根线上')] : [k, $t('点这个没接线的脚')];
        return P('M1').v < 25 ? sel === 'M1' ? ['.b-info [type=range]', $t('往右拖，力气就变大')] : ['M1', $t('点电机，换一组齿轮')] : P('CR1').v < 26 ? sel === 'CR1' ? ['.b-info [type=range]', $t('往右拖，电流给够')] : ['CR1', $t('点驱动器，看最大电流')] : null;
      },
      base: {
        T: 6, probes: { A: 'M1.n' },
        parts: [{ id: 'V1', k: 'V', x: 4, y: 9, r: 1, v: 6, name: '转速旋钮', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 12 }, { id: 'SW1', k: 'SW', x: 8, y: 5, on: 1, name: '松刹车', lock: 1 }, { id: 'SR1', k: 'SR', x: 16, y: 6, v: 1, tn: 0.5, name: '转速环' }, { id: 'CR1', k: 'CR', x: 25, y: 6, v: 30, um: 240, name: '电流环' }, { id: 'M1', k: 'DM', x: 35, y: 6, v: 26, ra: 1, la: 0.01, ke: 1.4, jm: 0.3, jl: 94, ml: 60, pull: 736, imax: 22.5, brake: 1, wheel: 1, lift: 1, left: 1, name: '曳引机' }, { id: 'J3', k: 'J', x: 31, y: 8, keep: 1 }, { id: 'G2', k: 'GND', x: 31, y: 9 }, { id: 'J1', k: 'J', x: 39, y: 14, keep: 1 }, { id: 'J2', k: 'J', x: 12, y: 14, keep: 1 }],
        wires: [['V1.2', 'G1.1', 1], ['V1.1', 'SW1.1', 1], ['SW1.2', 'SR1.w', 1], ['SR1.o', 'CR1.i', 1], ['CR1.1', 'M1.1', 1], ['CR1.2', 'J3.1', 1], ['J3.1', 'M1.2', 1], ['J3.1', 'G2.1', 1], ['M1.n', 'J1.1', 1], ['J1.1', 'J2.1', 1], ['J2.1', 'SR1.n', 1]]
      },
      variants: [{ set: { M1: 10, CR1: 12 }, cut: ['SR1.n'] }, { set: { M1: 12, CR1: 15 }, cut: ['M1.n'] }],
      star1: { t: '稳稳往上走：不往下掉，每秒升半米以上，电机不超过 22.5 A', ok: (r, c) => !lift(r, c).why, why: (r, c) => lift(r, c).why },
      star2: { t: '还要平：转速冲过头不超过 4%，3.5 秒以内站稳', ok: (r, c) => !lift(r, c).why && top(r) <= 624 && settle(r, 600) <= 3.5, why: (r, c) => lift(r, c).why || (top(r) > 624 ? $t`冲到了 ${rpm(top(r))}，乘客心里一沉。放大倍数调大，它就补得及时；电流给得太猛，也会冲过头。` : $t('没冲过头，可是 3.5 秒还没站稳。')) },
      demo2: [['', 'val', 'SR1', 12]],
      star3: {
        t: '先算旋钮的电压，再松刹车',
        ask: s => $t`换一部电梯：轿厢每秒要升 ${s.v} 米，绳轮的半径是 0.25 米，减速比是 ${s.i}。旋钮 1 V 代表 100 r/min。旋钮该给几伏？`, put: ['V1'],
        sets: [[0.8, 26], [0.5, 26], [0.6, 30], [1, 20]].map(([v, i]) => ({ set: { v, i, M1: { v: i, imax: 40 }, CR1: 40, SR1: 12 }, good: [+(v / 0.25 * 30 / Math.PI * i / 100).toFixed(2)] })),
        ok: (r, c, s) => seen(r) && near(r.rpm('M1') / s.i * Math.PI / 30 * 0.25, s.v, 0.04), why: (r, c, s) => $t`松开以后，轿厢每秒走 ${(r.rpm('M1') / s.i * Math.PI / 30 * 0.25).toFixed(2)} 米。先算绳轮每秒转几弧度：速度 ÷ 半径；乘 9.55 是每分钟几圈；再乘减速比，才是电机的转速。`
      },
      hints: ['先接好测速的线，再看另外两处。轿厢往下拽的力矩是 736 N·m，加上摩擦约 800。', '电机每安给 1.4 N·m，长期最多 22.5 A，也就是 31.5 N·m。800 除以它，减速比至少要 26。往上加速还要多一点力，所以最大电流给到 30 A。', { t: '教程里讲转速环的那一章。齿轮看第 5 章，电动机的转矩看第 6 章。', go: E + '#ch7' }],
      demo: v => [v ? [$t('把测速机的脚接回那根线，转速就送回去了。'), 'wire', 'M1.n', 'J1.1'] : [$t('把测速的线接回调节器，它就看得见转速了。'), 'wire', 'SR1.n', 'J2.1'], [$t('减速比换成 26，力气才拉得动满载的轿厢。'), 'val', 'M1', 26], [$t('最大电流给到 30 A，往上加速才有余力。'), 'val', 'CR1', 30]],
      win: '齿轮给力气，电流环管使多大劲，转速环管走多快，三样合起来，电梯才站得稳。整个街区的本事都在这里，全城的楼都通了电梯。'
    },
    /* ---------- 城中心：跨课的大关 ---------- */
    {
      id: 'x1', boss: 1, needs: ['c', 'a', 'e'], uses: ['c2', 'a15', 'e3'], t: '充不进电的充电站',
      story: '城中心的充电站，车插上去一点电都进不去。三处一起坏：去电池的线掉了，整流的元件断了一个，降压的开关也没调好。',
      size: [49, 24], edit: ['CH1', 'L1'], swap: true, lamp: 'B1', lists: { L1: [0.001, 0.0022, 0.0047, 0.01, 0.015, 0.022, 0.033, 0.047] },
      jobs: [{ at: 'RB', t: '接好充电的线', ok: (r, c) => tie(c, 'RB.1', 'L1.2') && tie(c, 'RB.2', 'B1.1') }, { at: 'D1', t: '换掉坏元件', ok: (r, c) => !c.parts.some(p => p.bad) }, { at: 'CH1', t: '充电 5 A 左右', ok: r => Math.abs(amps(r) - 5) <= 1 }],
      intro: [{ at: 'B1', t: '车上的电池，标的是 24 V。充电要 5 A 左右：太小充得慢，太大会发烫。' }, { at: 'RB', t: '第一处：去电池的线掉了。' }, { at: 'J3', t: '第二处：整流这边有一个元件断了。' }, { at: 'CH1', t: '第三处：这只飞快的开关，通的时间没调好。' }],
      guide: ({ c, sel, wire, n }) => {
        const k = [['RB.1', 'L1.2'], ['B1.1', 'RB.2']].find(q => loose(c, q[0])); if (k) return wire ? [wire === k[0] ? k[1] : k[0], $t('接到对面松着的脚')] : [k[0], $t('点这个松开的线头')];
        if (c.parts.some(p => p.bad)) return sel ? null : [['D1', 'D2', 'CF', 'D4', 'D3'][n % 5], $t('挨个看：光点过不去的，就是坏的')];
        return sel === 'CH1' ? ['.b-info [type=range]', $t('慢慢拖，看电池的电流')] : ['CH1', $t('还有这里没修')];
      },
      base: {
        probes: { A: 'CF.1', B: 'CH1.2' },
        parts: [{ id: 'S1', k: 'S', x: 4, y: 12, r: 1, v: 60, f0: 50, rs: 0.2, name: '变压器', lock: 1, left: 1 }, { id: 'D1', k: 'D', x: 8, y: 9, r: 3, pw: 1 }, { id: 'D2', k: 'D', x: 13, y: 9, r: 3, pw: 1 }, { id: 'D3', k: 'D', x: 8, y: 15, r: 3, pw: 1 }, { id: 'D4', k: 'D', x: 13, y: 15, r: 3, pw: 1 },
          { id: 'J1', k: 'J', x: 8, y: 12 }, { id: 'J2', k: 'J', x: 13, y: 12 }, { id: 'J3', k: 'J', x: 13, y: 4 }, { id: 'J4', k: 'J', x: 13, y: 19 }, { id: 'J5', k: 'J', x: 18, y: 4 }, { id: 'J6', k: 'J', x: 18, y: 19 }, { id: 'CF', k: 'C', x: 18, y: 12, r: 1, v: 0.0047 },
          { id: 'CH1', k: 'CH', x: 23, y: 4, v: 0.45, f0: 1000, name: '开关' }, { id: 'J7', k: 'J', x: 27, y: 4, keep: 1 }, { id: 'D5', k: 'D', x: 27, y: 12, r: 3, pw: 1, name: '续流', lock: 1 }, { id: 'J8', k: 'J', x: 27, y: 19 }, { id: 'J9', k: 'J', x: 23, y: 19 }, { id: 'G1', k: 'GND', x: 23, y: 21 },
          { id: 'L1', k: 'L', x: 32, y: 4, v: 0.0047 }, { id: 'RB', k: 'R', x: 39, y: 4, v: 0.5, big: 1, name: '线和内阻', lock: 1 }, { id: 'B1', k: 'V', x: 44, y: 12, r: 1, v: 24, lim: 100, name: '车的电池', lock: 1, left: 1 }],
        wires: [['S1.1', 'J1.1', 1], ['S1.2', 'J2.1', 1], ['D1.1', 'J1.1', 1], ['D3.2', 'J1.1', 1], ['D2.1', 'J2.1', 1], ['D4.2', 'J2.1', 1], ['D1.2', 'J3.1', 1], ['D2.2', 'J3.1', 1], ['J3.1', 'J5.1', 1], ['J5.1', 'CF.1', 1], ['D3.1', 'J4.1', 1], ['D4.1', 'J4.1', 1], ['J4.1', 'J6.1', 1], ['J6.1', 'CF.2', 1], ['J6.1', 'J9.1', 1], ['J9.1', 'G1.1', 1], ['J9.1', 'J8.1', 1], ['J5.1', 'CH1.1', 1], ['CH1.2', 'J7.1', 1], ['J7.1', 'D5.2', 1], ['D5.1', 'J8.1', 1], ['J7.1', 'L1.1', 1], ['L1.2', 'RB.1', 1], ['RB.2', 'B1.1', 1], ['B1.2', 'J8.1', 1]]
      },
      variants: [{ set: { CH1: 0.75 }, bad: 'D2', cut: ['RB.1'] }, { set: { CH1: 0.3, S1: 50 }, bad: 'CF', cut: ['B1.1'] }],
      star1: { t: '三处都修好，充电电流在 4 到 6 A 之间', ok: (r, c) => !charge(r, c, 5).length, why: (r, c) => $t`还差：${charge(r, c, 5).join($t('；'))}。` },
      star2: { t: '再让电流稳下来，上下不超过 1 A，电池少发热', ok: (r, c) => !charge(r, c, 5).length && rock(r) <= 1, why: (r, c) => charge(r, c, 5).length ? $t`还差：${charge(r, c, 5).join($t('；'))}。` : $t`电流还在上下跳 ${fmt(rock(r), 'A')}。电感越大，电流越不容易变。` },
      demo2: [['', 'val', 'L1', 0.022]],
      star3: {
        t: '先算占空比，再插上车',
        ask: s => $t`换一辆车：电池 ${s.B1} V，充 ${s.i} A。充电时整流以后约 ${s.bus} V，线和电池的内阻一共 0.5 Ω。开关通的时间该占百分之几？`, put: ['CH1'],
        sets: [[36, 5, 60, 53], [48, 4, 65, 58], [12, 6, 40, 35], [24, 8, 50, 42]].map(([B1, i, S1, bus]) => ({ set: { B1, i, S1, bus, L1: 0.022 }, good: [+((B1 + i * 0.5) / bus).toFixed(2)] })),
        ok: (r, c, s) => Math.abs(amps(r) - s.i) <= 1.2, why: (r, c, s) => $t`通电以后电池拿到 ${fmt(amps(r), 'A')}，要 ${s.i} A。先算开关平均要送出几伏：电池电压 + 电流 × 0.5 Ω。再除以整流以后的电压，就是占空比。`
      },
      hints: ['先接线，有电流了才看得出谁坏。点开整流的元件看电流：断了的一点电流都没有。如果有两只二极管都没有电流，看正向电压，冲得过 1 V 的那只才是断的。', '整流修好再调开关。开关送出的平均电压 ≈ 整流以后的电压 × 通的时间占几成，它只要比电池高两三伏就够：多出来的电压 ÷ 0.5 Ω 就是充电电流。', { t: '教程里讲降压斩波的那一章。整流看模电第 15 章，电流怎么算看电路第 2 章。', go: E + '#ch3' }],
      demo: v => [v ? [$t('把线接回电池。'), 'wire', 'B1.1', 'RB.2'] : [$t('把去电池的线接回电感。'), 'wire', 'RB.1', 'L1.2'], v ? [$t('别的都有电流，只有滤波电容没有。它断了，换上新的。'), 'swap', 'CF'] : [$t('D2 和 D3 都没有电流，可是 D2 的正向电压冲过了 1 V。断的是 D2，换上新的。'), 'swap', 'D2'], v ? [$t('整流以后约 44 V，要送出 26 V 多一点，占空比调到 62%。电池拿到 5 A 左右。'), 'val', 'CH1', 0.62] : [$t('整流以后约 54 V，要送出 26 V 多一点，占空比调到 50%。电池拿到 5 A。'), 'val', 'CH1', 0.5]],
      win: '先把交流整成直流，再飞快地开关、降到刚好，电池才充得进去。真的充电器每秒开关几万次，还会自己盯着电流调；这里放慢到每秒一千次，看得清。'
    },
    {
      id: 'x2', boss: 1, needs: ['c', 'a', 'd'], uses: ['c3', 'a11', 'd2'], t: '永远报 0 的气象站',
      story: '气象站的牌子用 0、1、2、3 报冷、凉、暖、热。现在不管天多热，它都报 0。三处一起坏：探头的线掉了，放大得不够，管数字的门也装错了一个。',
      size: [62, 32], edit: ['RF'], gates: { U5: GATES, U6: GATES }, lamp: 'DS1', alt: { id: 'RT', key: 'v', list: TEMP.map(q => q[1]), t: ['现在 0 °C，换个天气', '现在 15 °C，换个天气', '现在 25 °C，换个天气', '现在 35 °C，换个天气'] },
      jobs: [{ at: 'RT', t: '接好探头', ok: (r, c) => tie(c, 'RT.2', 'R1.1') }, { at: 'U1', t: '放大得够', ok: (r, c) => tight3(c) >= 0 }, { at: 'U6', t: '门装对', ok: (r, c) => { const g = id => Sim.GATE[c.parts.find(p => p.id === id).g]; return [[0, 0, 0], [0, 0, 1], [0, 1, 1], [1, 1, 1]].every(([a, b, d], i) => g('U6')(a, g('U5')(b, d)) === i % 2); } }],
      intro: [{ at: 'DS1', t: '外面 35 °C，该报 3，牌子上却是 0。' }, { at: 'RT', t: '第一处：测温探头的线掉了。天越热，它的电阻越小。' }, { at: 'RF', t: '第二处：探头给的电压很小，放大得不够。' }, { at: 'U3', t: '这三只运放各守一道门限，过了就给 1：不冷了？暖了？热了？' }, { at: 'U5', t: '第三处：两个门把三个 1 变成数字，其中一个装错了。' }],
      guide: ({ c, sel, wire, n }) => {
        const k = [['RT.2', 'J1.1'], ['R1.1', 'J1.1']].find(q => loose(c, q[0])), bad = ['U5', 'U6'].find(id => c.parts.find(p => p.id === id).g !== 'XOR'); if (k) return wire ? [wire === k[0] ? k[1] : k[0], $t('接到通往运放的那根线上')] : [k[0], $t('点这个松开的线头')];
        if (tight3(c) < 0) return sel === 'RF' ? ['.b-info [type=range]', $t('慢慢拖，看放大后的电压')] : ['RF', $t('还有这里没修')];
        return bad ? n % 6 < 3 ? ['.b-bar [data-do=alt]', $t('换个天气，看牌子报几')] : sel === bad ? ['.b-gates', $t('换一种，再换天气试试')] : [bad, $t('看看这两个门')] : null;
      },
      base: {
        probes: { A: 'U1.o' },
        parts: [{ id: 'P1', k: 'PWR', x: 4, y: 2, v: 5 }, { id: 'RT', k: 'R', x: 4, y: 6, r: 1, v: 6500, name: '测温探头', lock: 1 }, { id: 'J1', k: 'J', x: 4, y: 9 }, { id: 'R1', k: 'R', x: 4, y: 13, r: 1, v: 1000, lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 17 },
          { id: 'U1', k: 'OA', x: 12, y: 10, f: 1, name: '放大器', lock: 1 }, { id: 'RG', k: 'R', x: 8, y: 16, r: 1, v: 1000, lock: 1 }, { id: 'G2', k: 'GND', x: 8, y: 20 }, { id: 'RF', k: 'R', x: 12, y: 14, v: 1500 }, { id: 'J2', k: 'J', x: 16, y: 10 },
          { id: 'P2', k: 'PWR', x: 19, y: 2, v: 5 }, { id: 'RA', k: 'R', x: 19, y: 6, r: 1, v: 10000, lock: 1 }, { id: 'JA', k: 'J', x: 19, y: 9, keep: 1 }, { id: 'RB', k: 'R', x: 19, y: 13, r: 1, v: 10000, lock: 1 }, { id: 'JB', k: 'J', x: 19, y: 16, keep: 1 }, { id: 'RC', k: 'R', x: 19, y: 19, r: 1, v: 10000, lock: 1 }, { id: 'JC', k: 'J', x: 19, y: 22, keep: 1 }, { id: 'RD', k: 'R', x: 19, y: 25, r: 1, v: 10000, lock: 1 }, { id: 'G3', k: 'GND', x: 19, y: 29 },
          { id: 'J3', k: 'J', x: 22, y: 10 }, { id: 'J4', k: 'J', x: 22, y: 18, keep: 1 }, { id: 'U4', k: 'OA', x: 27, y: 10, name: '热了？', lock: 1 }, { id: 'U3', k: 'OA', x: 27, y: 17, name: '暖了？', lock: 1 }, { id: 'U2', k: 'OA', x: 27, y: 23, name: '不冷了？', lock: 1 },
          { id: 'R4', k: 'R', x: 34, y: 10, v: 10000, lock: 1 }, { id: 'R3', k: 'R', x: 34, y: 17, v: 10000, lock: 1 }, { id: 'R2', k: 'R', x: 34, y: 23, v: 10000, lock: 1 }, { id: 'J5', k: 'J', x: 38, y: 17 },
          { id: 'U5', k: 'GT', x: 42, y: 22, g: 'OR' }, { id: 'U6', k: 'GT', x: 50, y: 21, g: 'XOR' }, { id: 'DS1', k: 'DSP', x: 58, y: 18, name: '牌子', lock: 1 }],
        wires: [['P1.1', 'RT.1', 1], ['RT.2', 'J1.1', 1], ['J1.1', 'R1.1', 1], ['R1.2', 'G1.1', 1], ['J1.1', 'U1.p', 1], ['U1.n', 'RG.1', 1], ['RG.2', 'G2.1', 1], ['RF.1', 'RG.1', 1], ['RF.2', 'J2.1', 1], ['U1.o', 'J2.1', 1], ['J2.1', 'J3.1', 1],
          ['P2.1', 'RA.1', 1], ['RA.2', 'JA.1', 1], ['JA.1', 'RB.1', 1], ['RB.2', 'JB.1', 1], ['JB.1', 'RC.1', 1], ['RC.2', 'JC.1', 1], ['JC.1', 'RD.1', 1], ['RD.2', 'G3.1', 1], ['JA.1', 'U4.n', 1], ['JB.1', 'U3.n', 1], ['JC.1', 'U2.n', 1], ['J3.1', 'U4.p', 1], ['J3.1', 'J4.1', 1], ['J4.1', 'U3.p', 1], ['J4.1', 'U2.p', 1],
          ['U4.o', 'R4.1', 1], ['U3.o', 'R3.1', 1], ['U2.o', 'R2.1', 1], ['R3.2', 'J5.1', 1], ['J5.1', 'U5.a', 1], ['R2.2', 'U5.b', 1], ['R4.2', 'U6.a', 1], ['U5.o', 'U6.b', 1], ['J5.1', 'DS1.d1', 1], ['U6.o', 'DS1.d0', 1]]
      },
      variants: [{ set: {}, cut: ['RT.2'] }, { set: { RF: 15000, U5: { g: 'XOR' }, U6: { g: 'AND' } }, cut: ['RT.2'] }],
      star1: { t: '冷、凉、暖、热四种天气都报对：0、1、2、3', ok: (r, c) => days(c).every((q, i) => q.ok && q.d === i), why: (r, c) => { const D = days(c), i = D.findIndex((q, i) => !q.ok || q.d !== i); return loose(c, 'RT.2') || loose(c, 'R1.1') ? $t('探头的线还没接上，运放什么也收不到。') : i < 0 ? '' : tight3(c) < 0 ? $t`${TEMP[i][0]} °C 该报 ${i}，牌子上是 ${D[i].d}。放大后是 ${volt(D[i].u)}，三道门限是 1.25、2.5 和 3.75 V。` : $t`${TEMP[i][0]} °C 该报 ${i}，牌子上是 ${D[i].d}。放大已经够了，是门没装对。`; } },
      star2: { t: '四种天气离门限都至少有 0.25 V，才不会来回跳', ok: (r, c) => days(c).every((q, i) => q.ok && q.d === i) && tight3(c) >= 0.25, why: (r, c) => { const D = days(c), i = D.findIndex((q, i) => q.d !== i), g = D.map((q, i) => gapTo(q.u, i)), k = g.indexOf(Math.min(...g)); return i >= 0 ? $t('先让四种天气都报对。') : $t`${TEMP[k][0]} °C 时放大后是 ${volt(D[k].u)}，离最近的门限只有 ${volt(g[k])}。`; } },
      demo2: [['', 'val', 'RF', 5600]],
      star3: {
        t: '先算放大用的电阻，再通电',
        ask: s => $t`换一只探头：35 °C 时它是 ${fmt(s.RT, 'Ω')}，下面的 R1 是 ${fmt(s.R1, 'Ω')}，两只串在 5 V 上。放大以后要 4.3 V，RG 是 1 kΩ，RF 选多大？`, put: ['RF'],
        sets: [[5000, 1000], [8000, 1000], [6500, 1500], [12000, 2000]].map(([RT, R1]) => ({ set: { RT, R1 }, good: [Math.round((4.3 * (RT + R1) / (5 * R1) - 1) * 100) * 10] })),
        ok: (r, c, s) => near(boosted(c, s), 4.3, 0.04), why: (r, c, s) => $t`通电以后放大出来是 ${volt(boosted(c, s))}，要 4.3 V。先算 R1 分到几伏：5 × R1 ÷（探头 + R1）。再看要放大几倍，倍数 = 1 + RF ÷ RG。`
      },
      hints: ['先接好探头的线，再按上面的按钮换天气，看放大后的电压怎么变。探头和 R1 分 5 V：天越热，探头的电阻越小，R1 分到的越多。', '四种天气放大以后，要正好落在三道门限隔出的四格里，大约放大 6 倍。数字的末位要这样变：0、1、0、1，每多过一道门限就翻一次。能“翻一次”的门是异或门，写着 =1。', { t: '教程里讲运算电路的那一章。分压看电路第 3 章，异或门看数电第 2 章。', go: A + '#ch11' }],
      demo: v => [[$t('把探头的线接回去，R1 上就分到电压了。'), 'wire', 'RT.2', 'J1.1'], [$t('RF 选 4.7 kΩ，放大 5.7 倍，四种天气就分开了。'), 'val', 'RF', 4700], v ? [$t('过一道门限，末位就要翻一次。后面这个门换成异或门。'), 'gate', 'U6', 'XOR'] : [$t('过一道门限，末位就要翻一次。前面这个门换成异或门。'), 'gate', 'U5', 'XOR']],
      win: '先把冷热变成电压，再放大，再和几道门限比，最后变成数字。体温计、空调、手机里的传感器，都走这一条路。门前面的 10 kΩ 是保护用的：运放会送出负电压，门受不了。'
    },
    {
      id: 'x3', boss: 1, needs: ['c', 'd', 'e'], uses: ['c3', 'd2', 'e7'], t: '开着门就跑的有轨电车',
      story: '有轨电车一扇门还开着就自己开走，还越跑越快。三处一起坏：管车门的门装错了，定速度的电阻不对，测速的线也掉了。',
      size: [57, 18], edit: ['R2', 'SR1'], flick: HANDS, gates: { U1: GATES }, lamp: 'M1', line: { v: 3, t: '300 r/min' },
      jobs: [{ at: 'U1', t: '管车门的门', ok: (r, c) => c.parts.find(p => p.id === 'U1').g === 'AND' }, { at: 'R2', t: '定速度的电阻', ok: (r, c) => near(c.parts.find(p => p.id === 'R2').v / c.parts.find(p => p.id === 'R1').v, 1.5, 0.12) }, { at: 'SR1', t: '接好测速线', ok: (r, c) => tie(c, 'SR1.n', 'M1.n') }],
      intro: [{ at: 'K2', t: '后门还开着，车却开走了。' }, { at: 'U1', t: '第一处：两扇门的信号进了这个门，它装错了。' }, { at: 'R2', t: '第二处：这两只电阻分出来的电压，就是要跑多快。1 V 代表 100 r/min。' }, { at: 'SR1.n', t: '第三处：测速的线掉了，调节器看不见快慢。' }],
      guide: ({ c, sel, wire, n }) => {
        const P = id => c.parts.find(p => p.id === id), k = ['SR1.n', 'M1.n'].find(k => loose(c, k)); if (k) return wire ? [k === 'SR1.n' ? 'J5.1' : 'J4.1', $t('接到测速的那根线上')] : [k, $t('点这个没接线的脚')];
        if (P('U1').g !== 'AND') return sel === 'U1' ? ['.b-gates', $t('换一种，再拨车门试试')] : n % 6 < 3 ? ['U1', $t('点这个门')] : ['K2', $t('拨一下，看车走不走')];
        return !near(P('R2').v / P('R1').v, 1.5, 0.12) ? sel === 'R2' ? ['.b-info [type=range]', $t('左右拖，看跑多快')] : ['R2', $t('还有这里没修')] : ['K1', 'K2'].filter(id => !P(id).on).map(id => [id, $t('把这扇门关上')])[0] || null;
      },
      base: {
        T: 6, probes: { A: 'M1.n' },
        parts: [{ id: 'K1', k: 'IN', x: 4, y: 5, on: 1, name: '前门关好' }, { id: 'K2', k: 'IN', x: 4, y: 11, name: '后门关好' }, { id: 'U1', k: 'GT', x: 11, y: 6, g: 'OR' }, { id: 'SW1', k: 'SW', x: 17, y: 6, on: 1, name: '松刹车', lock: 1 }, { id: 'R1', k: 'R', x: 23, y: 6, v: 10000, lock: 1 }, { id: 'J1', k: 'J', x: 27, y: 6 }, { id: 'R2', k: 'R', x: 27, y: 10, r: 1, v: 47000 }, { id: 'G1', k: 'GND', x: 27, y: 14 },
          { id: 'SR1', k: 'SR', x: 34, y: 7, v: 5, tn: 1, rin: 1e6, name: '转速环' }, { id: 'CR1', k: 'CR', x: 41, y: 7, v: 30, um: 240, name: '电流环', lock: 1 }, { id: 'J3', k: 'J', x: 46, y: 9, keep: 1 }, { id: 'G2', k: 'GND', x: 46, y: 10 }, { id: 'M1', k: 'DM', x: 51, y: 7, v: 1, ra: 1, la: 0.01, ke: 1.4, jm: 1, ml: 14, imax: 30, wheel: 1, left: 1, lock: 1, name: '车轮电机' }, { id: 'J4', k: 'J', x: 54, y: 15, keep: 1 }, { id: 'J5', k: 'J', x: 30, y: 15, keep: 1 }],
        wires: [['K1.o', 'U1.a', 1], ['K2.o', 'U1.b', 1], ['U1.o', 'SW1.1', 1], ['SW1.2', 'R1.1', 1], ['R1.2', 'J1.1', 1], ['J1.1', 'R2.1', 1], ['R2.2', 'G1.1', 1], ['J1.1', 'SR1.w', 1], ['SR1.o', 'CR1.i', 1], ['CR1.1', 'M1.1', 1], ['CR1.2', 'J3.1', 1], ['J3.1', 'M1.2', 1], ['J3.1', 'G2.1', 1], ['M1.n', 'J4.1', 1], ['J4.1', 'J5.1', 1], ['J5.1', 'SR1.n', 1]]
      },
      variants: [{ set: {}, cut: ['SR1.n'] }, { set: { U1: { g: 'XOR' }, R2: 3300 }, cut: ['M1.n'] }],
      star1: { t: '两扇门都关好才走，而且跑到 300 r/min', ok: (r, c) => !tram(c).length && table(c, HANDS)[3].on.every((x, i) => c.parts.find(p => p.id === HANDS[i]).on), why: (r, c) => tram(c).length ? $t`还差：${tram(c).join($t('；'))}。` : $t('都修好了。把两扇门关上，让它开走。') },
      star2: { t: '起步还要稳：冲过头不超过 3%，3 秒以内站稳', ok: (r, c) => !tram(c).length && smooth(c) === '', why: (r, c) => tram(c).length ? $t`还差：${tram(c).join($t('；'))}。` : smooth(c) },
      demo2: [['', 'val', 'SR1', 12]],
      star3: {
        t: '先算分压的电阻，再开车',
        ask: s => $t`换一条路，限速 ${s.n} r/min。两扇门都关好时，U1 给 5 V；R1 是 ${fmt(s.R1, 'Ω')}；1 V 代表 100 r/min。R2 选多大？`, put: ['R2'],
        sets: [[200, 10000], [350, 10000], [250, 4700], [150, 22000]].map(([n, R1]) => ({ set: { n, R1, SR1: 12, K1: { on: 1 }, K2: { on: 1 } }, good: [Math.round(R1 * n / (500 - n))] })),
        ok: (r, c, s) => near(shut(c).rpm('M1'), s.n, 0.04), why: (r, c, s) => $t`通电以后跑到 ${rpm(shut(c).rpm('M1'))}，限速是 ${s.n} r/min。先算要几伏：转速 ÷ 100。R2 上分到的电压 = 5 × R2 ÷（R1 + R2）。`
      },
      hints: ['先把测速的线接回去，不然它看不见快慢，只会一直加速。再拨一拨两扇门：只要有一扇开着，车就不许动。', '“两个都是 1 才给 1”的是与门，写着 &。它给 5 V，要跑 300 r/min 就要分到 3 V：R2 占两只电阻加起来的五分之三，也就是 R1 的 1.5 倍。', { t: '教程里讲转速环的那一章。分压看电路第 3 章，与门看数电第 2 章。', go: E + '#ch7' }],
      demo: v => [v ? [$t('把测速机的脚接回那根线，转速就送回去了。'), 'wire', 'M1.n', 'J4.1'] : [$t('把测速的线接回调节器，它就看得见转速了。'), 'wire', 'SR1.n', 'J5.1'], [$t('换成与门：两扇门都关好，才给 1。'), 'gate', 'U1', 'AND'], [$t('R2 选 15 kΩ，分到 3 V，就是 300 r/min。'), 'val', 'R2', 15000], [$t('关上后门，车就开走了。'), 'flick', 'K2']],
      win: '先由逻辑判断许不许走，再由电压告诉它走多快，最后由转速环和电流环管住电机。真的电车还会再加一套独立的安全电路，一套坏了，另一套照样拦得住。'
    }
  ]);
  /* 开局的电路：第 v 个版本 */
  function start(L, v) { const c = JSON.parse(JSON.stringify(L.base)), q = L.variants[v % L.variants.length]; put(c, q.set); if (q.cut) c.wires = c.wires.filter(w => !q.cut.includes(w[0]) && !q.cut.includes(w[1])); if (q.bad) c.parts.find(p => p.id === q.bad).bad = 1; return c; }
  const put = (c, set) => { for (const id in set) { if (id === 'rev') { set.rev.forEach(q => { c.parts.find(x => x.id === q).rev = 1; }); continue; } const p = c.parts.find(x => x.id === id); if (p) typeof set[id] === 'object' ? Object.assign(p, set[id]) : p.v = set[id]; if (p) for (let q = p, n = 0; q.tie && n++ < 12;) { q = c.parts.find(x => x.id === q.tie); if (q === p) break; q.v = p.v; } } return c; };
  /* 修好的电路：把演示的动作直接做一遍 */
  function solved(L, v, two) { const c = start(L, v), P = id => c.parts.find(p => p.id === id); [...L.demo(v), ...(two && L.demo2 ? [].concat(typeof L.demo2 === 'function' ? L.demo2(v) : L.demo2) : [])].forEach(([, a, x, y]) => { if (a === 'gate') P(x).g = y; if (a === 'flick') P(x).on = P(x).on ? 0 : 1; if (a === 'cell') P(x).m = Sim.turn(P(x), y); if (a === 'val') put(c, { [x]: y }); if (a === 'wire') c.wires.push([x, y]); if (a === 'swap') delete c.parts.find(p => p.id === x).bad; if (a === 'alt') { const k = L.alt.key || 'v', l = L.alt.list, p = P(L.alt.id); p[k] = l[(l.indexOf(p[k]) + 1) % l.length]; } if (a === 'turn') delete c.parts.find(p => p.id === x).rev; }); return c; }
  /* 歪路：多接的线把本来分开的两点连成一点，元件就被绕过去了。返回该说的话，没有就返回空。
     只比开局就接着线的脚：松着的线头接到哪里，是玩家要解的题 */
  function detour(L, c) {
    const has = p => p.id in ids, ids = {}; L.base.parts.forEach(p => { ids[p.id] = 1; });
    const cut = new Set(L.variants.flatMap(q => q.cut || [])), pins = [...new Set(L.base.wires.filter(w => !cut.has(w[0]) && !cut.has(w[1])).flatMap(w => [w[0], w[1]]))], want = Sim.nets(solved(L, 0)).of, now = Sim.nets(c).of, first = {}, seen = {};
    let hit = false; pins.forEach(k => { const n = now[k]; if (n == null) return; if (!(n in first)) first[n] = want[k]; else if (first[n] !== want[k]) { hit = true; seen[n] = 1; } }); if (!hit) return '';
    const p = c.parts.filter(has).find(q => q.k !== 'J' && q.k !== 'GND' && now[q.id + '.1'] in seen && now[q.id + '.1'] === now[q.id + '.2'] && want[q.id + '.1'] !== want[q.id + '.2']);
    return p ? $t`你接的线绕过了“${p.name || p.id}”。它得留在电路里，点“撤销”拿掉这根线。` : $t('你接的线让电抄了近路，该经过的元件没经过。点“撤销”拿掉它。');
  }
  window.LEVELS = LEVELS; window.LevelKit = { start, solved, put, detour, by: id => LEVELS.find(l => l.id === id) };
})();
