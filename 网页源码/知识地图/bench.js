/* 模拟电路工作台：画、接、改、量。工坊和关卡用同一个。
   const b = Bench.mount(元素, {
     circuit,                 电路（写法见 sim.js 开头）；wires 的第三项为 1 = 锁住的线
     size: [28, 20],          板子的格数
     palette: ['R', …],       能放的元件；不写就没有元件栏
     edit: ['R1'],            只许改这些元件的值；不写 = 全部能改能动
     swap: true,              检查框里有"换上新的"（找故障用）
     turn: ['V1'],            这些电池、二极管能“翻个面”
     alt: { id: 'Q1', list: [100, 300], t: ['换上…', '换回…'] },  工具栏上轮着换一只元件的数值（key: 'f0' 就是换频率）
     loud: (结果, 电路) => 0–1  喇叭有多响；不写就按两端电压
     lists: { C1: [...] },     滑块换成这一串数值
     rms: true,               交流读数写有效值
     line: { v: 6, t: '6 V' }, 示波器里画一条参考线
     sound: true,             能听探头 A
     lamp: '编号',            修好时看的那个元件，检查框尽量不挡它
     float: true,             检查框浮在元件旁边（关卡用）
     on: (结果, 电路) => {}   每次重新计算以后
     flick: ['K1'],           这些拨动开关能拨（点一下就拨）；gates: { U1: ['AND', …] } 这些门能换成哪几种；map: ['KM1'] 格子能点；tip 平时的一句提示；logic: [['CK1.o', '时钟'], …] 示波器里画这几根线的时序图；noprobe 不要探头
     touch: () => {}          选中、开始接线这类没改电路的动作以后
   });
   b.circuit()  b.load(电路)  b.result()  b.do(动作)  动作见 act()，演示和提示用。 */
window.Bench = (function () {
  'use strict';
  const { pin, local, GEO, fmt, parse } = Sim, U = 20, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HZ = [50, 100, 200, 500, 1000, 2000, 3000, 5000, 10000, 20000, 50000, 100000], K = I18N.deep({
    R: { n: '电阻', v: 1000, u: 'Ω', list: Sim.OHM }, C: { n: '电容', v: 1e-6, u: 'F', list: Sim.FARAD }, D: { n: '二极管' }, LED: { n: '发光二极管' }, ZD: { n: '稳压管', v: 5.1, u: 'V', list: [3.3, 4.7, 5.1, 6.2, 9.1, 12] },
    V: { n: '电池', v: 9, u: 'V', list: Array.from({ length: 60 }, (_, i) => (i + 1) / 2) }, PWR: { n: '电源轨', v: 12, u: 'V', list: Array.from({ length: 61 }, (_, i) => i - 30).filter(x => x) }, GND: { n: '地' },
    S: { n: '正弦信号', v: 0.1, u: 'V', list: [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 12, 17] }, SPK: { n: '有源音箱', v: 10000, u: 'Ω', list: Sim.OHM }, A: { n: '电流表' },
    L: { n: '电感', v: 0.01, u: 'H', list: Sim.HENRY }, SW: { n: '开关' }, MOT: { n: '电机' }, TR: { n: '变压器', v: 2, u: '', what: '匝比', list: [1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 17, 19, 20, 22, 25, 30, 40, 50] },
    BULB: { n: '小灯泡', v: 300, u: 'Ω', list: Sim.OHM },
    NPN: { n: 'NPN 三极管', v: 100, u: '', what: 'β', list: [30, 50, 80, 100, 150, 200, 300] }, PNP: { n: 'PNP 三极管', v: 100, u: '', what: 'β', list: [30, 50, 80, 100, 150, 200, 300] }, NMOS: { n: 'MOS 管', v: 2, u: 'V', what: '开启电压', list: [1, 1.5, 2, 2.5, 3, 4] }, OA: { n: '运放' }, J: { n: '接点' },
    IN: { n: '拨动开关' }, GT: { n: '逻辑门' }, INV: { n: '非门' }, KM: { n: '卡诺图' }, FA: { n: '全加器' }, DSP: { n: '数码牌' }, DS3: { n: '数码牌' },
    CK: { n: '时钟' }, FF: { n: 'D 触发器' }, CNT: { n: '计数器' }, FS: { n: '状态表' }, ROM: { n: '存储器' }, T5: { n: '555 定时器' }, LUT: { n: '查找表' }, ACC: { n: '累加器' },
    CH: { n: '斩波开关', v: 0.5, u: '', what: '占空比', list: Array.from({ length: 91 }, (_, i) => (i + 5) / 100) }, SCR: { n: '晶闸管', v: 30, u: '°', what: '控制角 α', list: Array.from({ length: 121 }, (_, i) => i) }, PQ: { n: '功率管', v: 20000, u: 'Hz', what: '开关频率', list: [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 35, 40, 45, 50, 60, 80, 100].map(x => x * 1000) },
    WR: { n: '逆变桥', v: 0.8, u: '', what: '调制深度', list: [...Array.from({ length: 91 }, (_, i) => (i + 10) / 100), ...Array.from({ length: 20 }, (_, i) => (i + 11) / 10)] }, DM: { n: '直流电机', v: 1, u: '', what: '减速比 i', list: [1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 19, 20, 21, 22, 24, 26, 30, 35, 40, 50, 60, 80, 100] },
    SR: { n: '转速调节器', v: 5, u: '', what: '放大倍数', list: [0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 4, 5, 7, 10, 12, 15, 20, 25, 30, 50, 70, 100, 150, 200] }, CR: { n: '驱动器', v: 5, u: 'A', what: '最大电流', list: Array.from({ length: 80 }, (_, i) => i + 1) },
    IM: { n: '异步电机', v: 2, u: '', what: '极对数 p', list: [1, 2, 3, 4, 5, 6] }, FC: { n: '变频器', v: 50, u: 'Hz', what: '频率', list: Array.from({ length: 76 }, (_, i) => i + 5) },
    PM: { n: '永磁同步电机', v: 4, u: '', what: '极对数 p', list: [1, 2, 3, 4, 5, 6] }, PC: { n: '电机控制器', v: 0, u: 'A', what: '弱磁电流', list: Array.from({ length: 51 }, (_, i) => 5 * i) }
  });
  const DIG = Sim.DIG, GN = I18N.deep({ AND: '与门', OR: '或门', NAND: '与非门', NOR: '或非门', XOR: '异或门', XNOR: '同或门' }), kind = p => p.kn || (p.k === 'PQ' && p.dev === 'IGBT' ? 'IGBT' : p.k === 'PQ' ? 'MOSFET' : 0) || (p.k === 'GT' ? GN[p.g] : K[p.k].n);
  const DPIN = I18N.deep({ a: '输入 A', b: '输入 B', c: '输入 C', o: '输出', s: '和', ci: '后面进来的一', co: '往前进的一', d3: '8 的线', d2: '4 的线', d1: '2 的线', d0: '1 的线' });
  const PINN = I18N.deep({ b: '基极', c: '集电极', e: '发射极', g: '栅极', d: '漏极', s: '源极', p: '同相端 +', n: '反相端 −', o: '输出端' });
  const show = p => p.hold ? '?' : K[p.k].v == null ? '' : (p.k === 'NPN' || p.k === 'PNP' ? 'β ' + p.v : p.k === 'CH' ? Math.round(p.v * 1000) / 10 + '%' : p.k === 'SCR' ? 'α ' + +p.v.toFixed(1) + '°' : p.k === 'WR' ? 'm ' + +p.v.toFixed(3) : p.k === 'DM' ? 'i = ' + +p.v.toFixed(2) : p.k === 'IM' || p.k === 'PM' ? 'p = ' + Math.round(p.v) : p.k === 'SR' ? '× ' + +p.v.toFixed(2) : p.k === 'TR' ? (p.up ? '1 : ' + p.v : p.v + ' : 1') : fmt(p.v, K[p.k].u));
  const nameOf = p => p.name || p.id;

  /* ---------- 元件的样子（局部坐标，中心在原点；国内画法） ---------- */
  const pl = (...a) => `<polyline points="${a.map(q => q[0] * U + ',' + q[1] * U).join(' ')}"/>`, ci = (x, y, r, c) => `<circle cx="${x * U}" cy="${y * U}" r="${r * U}"${c ? ` class="${c}"` : ''}/>`;
  const arrow = (x, y, a, s = 0.45) => { const q = (u, v) => [(x + u * Math.cos(a) - v * Math.sin(a)) * U, (y + u * Math.sin(a) + v * Math.cos(a)) * U].join(','); return `<polygon class="fill" points="${q(0, 0)} ${q(-s, s * 0.45)} ${q(-s, -s * 0.45)}"/>`; };
  const leads = h => pl([-2, 0], [-h, 0]) + pl([h, 0], [2, 0]), tri = pl([-0.55, -0.6], [-0.55, 0.6], [0.5, 0], [-0.55, -0.6]) + pl([0.5, -0.6], [0.5, 0.6]);
  const tr = p => ci(0.25, 0, 1.35, 'body') + pl([-2, 0], [-0.4, 0]) + pl([-0.4, -0.8], [-0.4, 0.8]) + pl([-0.4, -0.35], [1, -1.05], [1, -2]) + pl([-0.4, 0.35], [1, 1.05], [1, 2]) + (p.k === 'NPN' ? arrow(0.85, 0.98, Math.atan2(0.7, 1.4)) : arrow(-0.2, -0.45, Math.atan2(0.7, -1.4)));
  /* 数字元件用的：方框、字、七段数码 */
  const bx = (x, y, w, h, r) => `<rect class="body" x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" rx="${(r || 0.15) * U}"/>`, tx = (t, x, y, s = 0.85, c = 'dg') => `<text class="${c}" x="${(x * U).toFixed(1)}" y="${(y * U).toFixed(1)}" font-size="${(s * U).toFixed(1)}">${t}</text>`;
  const CX = -2.3, CY = -1.3, CW = 1.75, CH = 1.9, SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'], num = (p, R) => !R || !R.ok ? -1 : Object.keys(GEO[p.k]).reduce((s, n) => 2 * s + R.bit(p.id + '.' + n), 0);
  /* 格子能点的元件：格子从哪里开始、多大、几列几行 */
  const CELLS = { KM: { x: CX, y: CY, w: CW, h: CH, c: 4, r: 2 }, FS: { x: -2.3, y: -2.3, w: 2.65, h: 1.5, c: 2, r: 4 }, ROM: { x: -2.05, y: -2.3, w: 1.35, h: 1.5, c: 4, r: 4 }, LUT: { x: -0.2, y: -2.3, w: 1.6, h: 1.5, c: 1, r: 4 } };
  const hi = (p, R, n) => R && R.ok ? R.bit(p.id + '.' + n) : 0, wedge = (x, y) => pl([x, y - 0.45], [x + 0.6, y], [x, y + 0.45]), outs = (t, s) => t.map((q, i) => pl([s, 2 * i - 3], [s + 1, 2 * i - 3]) + tx(q, s - 0.65, 2 * i - 3, 0.75)).join('');
  const grid = (p, now, show) => { const g = CELLS[p.k]; return [...(p.m || Sim.EMPTY[p.k])].map((v, i) => { const x = g.x + i % g.c * g.w, y = g.y + Math.floor(i / g.c) * g.h; return `<rect class="cell${/^(ROM|LUT)$/.test(p.k) && +v ? ' v1' : ''}${now(i) ? ' now' : ''}" x="${(x + 0.05) * U}" y="${(y + 0.05) * U}" width="${(g.w - 0.1) * U}" height="${(g.h - 0.1) * U}"/>` + tx(show(v), x + g.w / 2, y + g.h / 2, 0.95); }).join(''); };
  const seg = (n, x) => { const w = 0.6, h = 1.2, P = { a: [[-w, -h], [w, -h]], b: [[w, -h], [w, 0]], c: [[w, 0], [w, h]], d: [[-w, h], [w, h]], e: [[-w, 0], [-w, h]], f: [[-w, -h], [-w, 0]], g: [[-w, 0], [w, 0]] }; return `<g class="seg">` + Object.keys(P).map(k => { const [a, b] = P[k], v = a[0] === b[0], d = 0.12; return `<line class="${n >= 0 && SEG[n].includes(k) ? 'v1' : ''}" x1="${(x + a[0] + (v ? 0 : d)) * U}" y1="${(a[1] + (v ? d : 0)) * U}" x2="${(x + b[0] - (v ? 0 : d)) * U}" y2="${(b[1] - (v ? d : 0)) * U}"/>`; }).join('') + '</g>'; };
  const power = igbt => (igbt ? pl([-2, 0], [-1, 0], [-0.4, -0.55]) + pl([0.4, -0.55], [1, 0], [2, 0]) + arrow(0.9, -0.09, Math.atan2(0.55, 0.6)) + pl([-0.75, -0.55], [0.75, -0.55]) : pl([-2, 0], [-0.7, 0], [-0.7, -0.5]) + pl([0.7, -0.5], [0.7, 0], [2, 0]) + pl([-1, -0.5], [-0.4, -0.5]) + pl([-0.3, -0.5], [0.3, -0.5]) + pl([0.4, -0.5], [1, -0.5]) + pl([0, -0.5], [0, 0], [0.7, 0]) + arrow(0, -0.42, -Math.PI / 2, 0.4)) + pl([-0.75, -0.8], [0.75, -0.8]) + `<g>${pl([-0.9, -1.15], [-0.5, -1.15], [-0.5, -1.55], [0, -1.55], [0, -1.15], [0.5, -1.15], [0.5, -1.55], [0.9, -1.55])}</g>`;
  const SYM = {
    R: () => leads(1.2) + `<rect class="body" x="${-1.2 * U}" y="${-0.45 * U}" width="${2.4 * U}" height="${0.9 * U}"/>`,
    C: () => leads(0.22) + pl([-0.22, -0.8], [-0.22, 0.8]) + pl([0.22, -0.8], [0.22, 0.8]),
    D: () => leads(0.5) + tri, ZD: () => leads(0.5) + tri + pl([0.2, -0.6], [0.5, -0.6]) + pl([0.5, 0.6], [0.8, 0.6]),
    LED: () => ci(0, 0, 1.3, 'glow') + leads(0.5) + tri + [0, 0.5].map(d => pl([d - 0.1, -0.85], [d + 0.35, -1.4]) + arrow(d + 0.45, -1.52, Math.atan2(-0.55, 0.45), 0.32)).join(''),
    BULB: () => ci(0, 0, 1.5, 'glow') + leads(0.9) + ci(0, 0, 0.9, 'body') + pl([-0.636, -0.636], [0.636, 0.636]) + pl([-0.636, 0.636], [0.636, -0.636]),
    V: p => leads(0.2) + pl([-0.2, -0.9], [-0.2, 0.9]) + `<g class="fat">${pl([0.2, -0.45], [0.2, 0.45])}</g>`,
    S: () => leads(1) + ci(0, 0, 1, 'body') + `<path class="up" d="M${-0.55 * U} 0q${0.275 * U} ${-0.75 * U} ${0.55 * U} 0t${0.55 * U} 0"/>`,
    SPK: () => leads(1) + `<rect class="body" x="${-U}" y="${-0.5 * U}" width="${2 * U}" height="${U}"/>` + pl([-0.6, -0.5], [-1, -1.3], [1, -1.3], [0.6, -0.5]) + '<g class="waves"></g>',
    L: () => leads(1.2) + `<path d="M${-1.2 * U} 0${`a${0.3 * U} ${0.3 * U} 0 0 1 ${0.6 * U} 0`.repeat(4)}"/>`,
    SW: () => leads(0.9) + ci(-0.9, 0, 0.12) + ci(0.9, 0, 0.12) + `<g class="shut">${pl([-0.9, 0], [0.9, 0])}</g><g class="open">${pl([-0.9, 0], [0.7, -0.85])}</g>`,
    MOT: p => leads(1.1) + ci(0, 0, 1.1, 'body') + `<text class="in" transform="rotate(${-90 * (p.r || 0)})">M</text>`,
    TR: () => [-1, 1].map(s => pl([s * 2, -2], [s * 0.75, -2], [s * 0.75, -1.6]) + pl([s * 0.75, 1.6], [s * 0.75, 2], [s * 2, 2]) + `<path d="M${s * 0.75 * U} ${-1.6 * U}${`a${0.4 * U} ${0.4 * U} 0 0 ${s < 0 ? 1 : 0} 0 ${0.8 * U}`.repeat(4)}"/>` + pl([s * 0.12, -1.7], [s * 0.12, 1.7]) + `<circle class="fill" cx="${s * 1.2 * U}" cy="${-1.4 * U}" r="3"/>`).join(''),
    /* 功率元件：晶闸管 = 二极管多一只门极；斩波开关和功率管横着画，门极朝上，旁边的小方波 = 有人在飞快地开关它 */
    SCR: () => leads(0.5) + tri + pl([0.5, 0.25], [1.1, 0.95]), CH: () => power(0), PQ: p => power(p.dev === 'IGBT'),
    /* 传动：逆变桥左进直流右出交流；电机的轴上长着负载，右边的小方块是测速机；两个调节器一个管快慢，一个管电流 */
    WR: () => bx(-2, -3, 4, 6) + [-2, 2].map(y => pl([-3, y], [-2, y]) + pl([2, y], [3, y])).join('') + pl([-2, 3], [2, -3]) + pl([-1.5, -1.7], [-0.5, -1.7]) + pl([-1.5, -1.3], [-0.5, -1.3]) + `<path class="up" d="M${0.4 * U} ${1.6 * U}q${0.3 * U} ${-0.8 * U} ${0.6 * U} 0t${0.6 * U} 0"/>`,
    DM: p => pl([0, -2], [0, -1.1]) + pl([0, 1.1], [0, 2]) + ci(0, 0, 1.1, 'body') + bx(1.1, -0.35, 0.5, 0.7, 0.05) + pl([1.6, 0], [2, 0]) + `<text class="in" transform="rotate(${-90 * (p.r || 0)})">M</text>`,
    IM: p => bx(-2, -2.7, 4, 5.4) + [-2, 0, 2].map((y, i) => pl([-3, y], [-2, y]) + tx('UVW'[i], -1.4, y, 0.6)).join('') + ci(0.3, 0, 1.45) + (p.fan || p.belt || p.car ? pl([2, 0], [3, 0]) : '') + tx(p.k === 'IM' ? 'M 3~' : 'PM', 0.3, 0, 0.7),
    PM: p => SYM.IM(p),
    FC: p => bx(-2, -2.7, 4, 5.4) + [-2, 0, 2].map((y, i) => pl([2, y], [3, y]) + tx('UVW'[i], 1.4, y, 0.6)).join('') + (p.k === 'PC' ? pl([-3, -2], [-2, -2]) + pl([-3, 2], [-2, 2]) + tx('+', -1.6, -2, 0.9) + tx('−', -1.6, 2, 0.9) : '') + [0, 1, 2].map(i => `<path class="up" d="M${(-1.3 + 0.35 * i) * U} ${0}q${0.4 * U} ${-1.6 * U} ${0.8 * U} 0t${0.8 * U} 0"/>`).join(''),
    PC: p => SYM.FC(p),
    SR: () => bx(-2, -2, 4, 4) + pl([-3, -1], [-2, -1]) + pl([-3, 1], [-2, 1]) + pl([2, 0], [3, 0]) + tx('n*', -1.35, -1, 0.75) + tx('n', -1.35, 1, 0.75) + pl([-0.4, 0.9], [-0.4, 0.2], [1.3, -0.9]) + tx('PI', 0.9, 0.7, 0.75),
    CR: () => bx(-2, -3, 4, 6) + pl([-3, 0], [-2, 0]) + pl([2, -2], [3, -2]) + pl([2, 2], [3, 2]) + tx('I*', -1.35, 0, 0.75) + pl([-0.4, 0.7], [-0.4, 0], [1.3, -1.1]) + tx('PI', 0.9, 0.5, 0.75) + tx('+', 1.45, -2, 0.9) + tx('−', 1.45, 2, 0.9),
    A: () => leads(0.9) + ci(0, 0, 0.9, 'body') + '<text class="in">A</text>',
    GND: () => pl([0, 0], [0, 0.6]) + pl([-0.8, 0.6], [0.8, 0.6]) + pl([-0.5, 0.9], [0.5, 0.9]) + pl([-0.2, 1.2], [0.2, 1.2]),
    PWR: () => pl([0, 0], [0, -0.7]) + `<g class="fat">${pl([-0.8, -0.7], [0.8, -0.7])}</g>`,
    NPN: tr, PNP: tr,
    NMOS: () => ci(0.25, 0, 1.35, 'body') + pl([-2, 0], [-0.65, 0]) + pl([-0.65, -0.75], [-0.65, 0.75]) + pl([-0.3, -0.95], [-0.3, -0.45]) + pl([-0.3, -0.25], [-0.3, 0.25]) + pl([-0.3, 0.45], [-0.3, 0.95]) + pl([-0.3, -0.7], [1, -0.7], [1, -2]) + pl([-0.3, 0.7], [1, 0.7], [1, 2]) + pl([-0.3, 0], [1, 0], [1, 0.7]) + arrow(-0.25, 0, Math.PI, 0.5),
    OA: () => `<polygon class="body" points="${-2 * U},${-2.1 * U} ${-2 * U},${2.1 * U} ${2 * U},0"/>` + pl([-3, -1], [-2, -1]) + pl([-3, 1], [-2, 1]) + pl([2, 0], [3, 0]) + pl([-1.7, -1], [-1.1, -1]) + pl([-1.7, 1], [-1.1, 1]) + pl([-1.4, 0.7], [-1.4, 1.3]),
    J: () => '',
    IN: p => bx(-1.7, -0.75, 3, 1.5, 0.75) + pl([1.3, 0], [2, 0]) + `<circle class="knob${p.on ? ' v1' : ''}" cx="${(p.on ? 0.55 : -0.95) * U}" cy="0" r="${0.5 * U}"/>` + tx(p.on ? 1 : 0, p.on ? -0.75 : 0.45, 0),
    GT: p => bx(-1.5, -1.8, 3, 3.6) + pl([-3, -1], [-1.5, -1]) + pl([-3, 1], [-1.5, 1]) + tx({ A: '&amp;', O: '≥1', X: '=1' }[(p.g || 'AND').replace(/^N/, '').replace(/^XN/, 'X')[0]], 0, 0, 1.15) + (/N(AND|OR)$/.test(p.g || '') ? ci(1.8, 0, 0.3) + pl([2.1, 0], [3, 0]) : pl([1.5, 0], [3, 0])),
    INV: () => bx(-1, -1, 2, 2) + pl([-2, 0], [-1, 0]) + tx(1, 0, 0, 1.05) + ci(1.3, 0, 0.3) + pl([1.6, 0], [2, 0]),
    FA: () => bx(-3, -2, 6, 4) + pl([-4, -1], [-3, -1]) + pl([-4, 1], [-3, 1]) + pl([0, 3], [0, 2]) + pl([0, -3], [0, -2]) + pl([3, 0], [4, 0]) + tx('Σ', 0, 0, 1.4) + tx('A', -2.4, -1) + tx('B', -2.4, 1) + tx('CI', 0, 1.45, 0.62) + tx('CO', 0, -1.4, 0.62) + tx('S', 2.4, 0),
    DSP: (p, R) => bx(-3, -4, 6, 8) + [3, 2, 1, 0].map((b, i) => pl([-4, 2 * i - 3], [-3, 2 * i - 3]) + tx(1 << b, -2.35, 2 * i - 3, 0.75)).join('') + (n => seg(n > 9 ? 1 : -1, -0.55) + seg(n < 0 ? -1 : n % 10, 1.65))(num(p, R)),
    DS3: (p, R) => bx(-3, -3, 5.4, 6) + [2, 1, 0].map((b, i) => pl([-4, 2 * i - 2], [-3, 2 * i - 2]) + tx(1 << b, -2.35, 2 * i - 2, 0.75)).join('') + seg(num(p, R), 0.5),
    CK: (p, R) => bx(-1.4, -1, 2.8, 2) + pl([1.4, 0], [2, 0]) + `<g class="fat${hi(p, R, 'o') ? ' v1' : ''}">` + pl([-0.9, 0.45], [-0.45, 0.45], [-0.45, -0.45], [0, -0.45], [0, 0.45], [0.45, 0.45], [0.45, -0.45], [0.9, -0.45]) + '</g>',
    FF: (p, R) => bx(-2, -2, 4, 4) + pl([-3, -1], [-2, -1]) + pl([-3, 1], [-2, 1]) + pl([2, -1], [3, -1]) + pl([2, 1], [3, 1]) + wedge(-2, 1) + tx('D', -1.4, -1) + tx('Q', 1.4, -1) + tx('Q', 1.4, 1) + pl([1.1, 0.4], [1.7, 0.4]) + tx(hi(p, R, 'q'), 0, 0, 1.6),
    CNT: (p, R) => bx(-3, -4, 6, 8) + pl([-4, 0], [-3, 0]) + pl([0, 5], [0, 4]) + wedge(-3, 0) + outs([8, 4, 2, 1], 3) + tx('CTR', 0, -3.2, 0.75) + tx('CLR', 0, 3.4, 0.75) + tx(['q3', 'q2', 'q1', 'q0'].reduce((s, n) => 2 * s + hi(p, R, n), 0), -0.2, 0, 2.2),
    T5: () => bx(-3, -3, 6, 6) + ['DIS', 'THR', 'TRG'].map((t, i) => pl([-4, 2 * i - 2], [-3, 2 * i - 2]) + tx(t, -1.95, 2 * i - 2, 0.75)).join('') + pl([3, 0], [4, 0]) + tx('OUT', 2, 0, 0.75) + tx('555', 0.2, 0, 1.2),
    /* 状态表：现在是几号（行）、x 是几（列），格子里写下一拍去几号；虚线框是下一拍要照办的那一格 */
    FS: (p, R) => { const now = [0, 1, 2, 3].findIndex(i => hi(p, R, 'o' + i)), x = hi(p, R, 'x'), g = CELLS.FS; return bx(-5, -4, 10, 8) + pl([-6, -2], [-5, -2]) + pl([-6, 2], [-5, 2]) + wedge(-5, -2) + tx('x', -4.5, 2) + outs([0, 1, 2, 3], 5) + [0, 1].map(i => tx('x=' + i, g.x + (i + 0.5) * g.w, -3.1, 0.75)).join('') + [0, 1, 2, 3].map(i => tx(i + ' →', g.x - 0.75, g.y + (i + 0.5) * g.h, 0.8, i === now ? 'dg hot' : 'dg')).join('') + grid(p, i => now >= 0 && i === 2 * now + x, v => v); },
    /* 存储器：一行是一个地址，虚线框是现在读出来的那一行 */
    ROM: (p, R) => { const a = 2 * hi(p, R, 'a1') + hi(p, R, 'a0'), g = CELLS.ROM; return bx(-5, -4, 10, 8) + pl([-6, -1], [-5, -1]) + pl([-6, 1], [-5, 1]) + tx('A1', -4.4, -1, 0.65) + tx('A0', -4.4, 1, 0.65) + outs(['D3', 'D2', 'D1', 'D0'], 5) + tx('A1 A0', g.x - 0.75, -3.1, 0.6) + ['00', '01', '10', '11'].map((t, i) => tx(t, g.x - 0.65, g.y + (i + 0.5) * g.h, 0.75, i === a ? 'dg hot' : 'dg')).join('') + grid(p, i => R && R.ok && i >> 2 === a, v => v); },
    /* 查找表：两个输入选一行，读出一个 0 或 1 */
    LUT: (p, R) => { const a = 2 * hi(p, R, 'a1') + hi(p, R, 'a0'), g = CELLS.LUT; return bx(-3, -4, 6, 8) + pl([-4, -1], [-3, -1]) + pl([-4, 1], [-3, 1]) + pl([3, 0], [4, 0]) + tx('A1', -2.4, -1, 0.65) + tx('A0', -2.4, 1, 0.65) + tx('A1 A0', g.x - 0.75, -3.1, 0.6) + tx('Q', g.x + g.w / 2, -3.1, 0.75) + ['00', '01', '10', '11'].map((t, i) => tx(t, g.x - 0.75, g.y + (i + 0.5) * g.h, 0.75, i === a ? 'dg hot' : 'dg')).join('') + grid(p, i => R && R.ok && i === a, v => v); },
    /* 累加器：中间是现在的和，下面一行是下一拍要做的事 */
    ACC: (p, R) => { const N = (...a) => a.reduce((s, n) => 2 * s + hi(p, R, n), 0); return bx(-3, -4, 6, 8) + ['LD', 4, 2, 1].map((t, i) => pl([-4, 2 * i - 3], [-3, 2 * i - 3]) + tx(t, -2.3, 2 * i - 3, 0.75)).join('') + pl([0, 5], [0, 4]) + pl([-0.45, 4], [0, 3.4], [0.45, 4]) + outs([8, 4, 2, 1], 3) + tx(N('q3', 'q2', 'q1', 'q0'), 0, -0.5, 2.2) + tx((hi(p, R, 'op') ? '= ' : '+ ') + N('d2', 'd1', 'd0'), 0, 1.8, 1.1); },
    /* 卡诺图：格子点一下就翻；虚线框是现在这一格；彩色的圈由程序画（圈最少、最大） */
    KM: (p, R) => {
      const m = p.m || '00000000', N = (p.names || ['A', 'B', 'C']).map(t => esc(/^[a-z]/i.test(t) ? t[0] : t)), q = R && R.ok ? Sim.cell(...['a', 'b', 'c'].map(n => R.bit(p.id + '.' + n))) : -1, L = Sim.loops(m).sets, col = ['#ff8f7a', '#7fc4ff', '#8be08b', '#e0a3ff'], r = (c0, r0, w, h, i) => { const d = 0.1 + 0.09 * i; return `<rect class="loop" style="stroke:${col[i % 4]}" x="${(CX + c0 * CW + d) * U}" y="${(CY + r0 * CH + d) * U}" width="${(w * CW - 2 * d) * U}" height="${(h * CH - 2 * d) * U}" rx="9"/>`; };
      return bx(-5, -3.4, 10, 6.8) + pl([5, 0], [6, 0]) + N.map((t, i) => pl([-6, 2 * i - 2], [-5, 2 * i - 2]) + tx(t, -4.2, 2 * i - 2, 0.85)).join('') + `<path class="div" d="M${-3.5 * U} ${-3.4 * U}V${3.4 * U}"/>` + tx(N[1] + ' ' + N[2], CX + 2 * CW, -2.8, 0.7) + tx(N[0], CX - 0.45, -1.95, 0.7) + ['00', '01', '11', '10'].map((t, i) => tx(t, CX + (i + 0.5) * CW, -1.95, 0.7)).join('') + [0, 1].map(i => tx(i, CX - 0.45, CY + (i + 0.5) * CH, 0.7)).join('')
        + [...m].map((v, i) => { const x = CX + (i & 3) * CW, y = CY + (i >> 2) * CH; return `<rect class="cell${+v ? ' v1' : ''}${i === q ? ' now' : ''}" x="${(x + 0.05) * U}" y="${(y + 0.05) * U}" width="${(CW - 0.1) * U}" height="${(CH - 0.1) * U}"/>` + tx(v, x + CW / 2, y + CH / 2, 0.95) + ((p.dc || []).includes(i) ? tx('×', x + CW - 0.4, y + 0.4, 0.7, 'dg no') : ''); }).join('')
        + L.map((s, i) => { const cs = [...new Set(s.map(k => k & 3))].sort(), rs = [...new Set(s.map(k => k >> 2))].sort(), wrap = cs.length === 2 && cs[0] === 0 && cs[1] === 3; return wrap ? r(0, rs[0], 1, rs.length, i) + r(3, rs[0], 1, rs.length, i) : r(cs[0], rs[0], cs.length, rs.length, i); }).join('');
    }
  };
  const HALF = { IM: [2, 2.7], PM: [2, 2.7], FC: [2, 2.7], PC: [2, 2.7], WR: [2, 3], DM: [1.1, 1.1], SR: [2, 2], CR: [2, 3], CH: [1, 0.85, 0, -0.75], PQ: [1, 0.85, 0, -0.75], SCR: [0.8, 0.85, 0.1, 0.1], R: [1.2, 0.5], C: [0.4, 0.8], D: [0.6, 0.7], ZD: [0.6, 0.7], LED: [0.7, 0.9], V: [0.4, 0.9], S: [1, 1], SPK: [1, 1.2], A: [0.9, 0.9], BULB: [0.9, 0.9], L: [1.2, 0.4], SW: [1, 0.9], MOT: [1.1, 1.1], TR: [1.3, 2], GND: [0.7, 0.6, 0, 0.8], PWR: [0.7, 0.4, 0, -0.6], NPN: [1.2, 1.3, 0.2, 0], PNP: [1.2, 1.3, 0.2, 0], NMOS: [1.2, 1.3, 0.2, 0], OA: [2, 2.1], J: [0, 0], IN: [1.5, 0.75, -0.2, 0], GT: [1.5, 1.8], INV: [1, 1], FA: [3, 2], DSP: [3, 4], DS3: [2.7, 3, -0.3, 0], KM: [5, 3.4], CK: [1.4, 1], FF: [2, 2], CNT: [3, 4], FS: [5, 4], ROM: [5, 4], T5: [3, 3], LUT: [3, 4], ACC: [3, 4] };
  function box(p) { const [w, h, cx = 0, cy = 0] = HALF[p.k], a = local(p, cx - w, cy - h), b = local(p, cx + w, cy + h); return [p.x + Math.min(a[0], b[0]), p.y + Math.min(a[1], b[1]), p.x + Math.max(a[0], b[0]), p.y + Math.max(a[1], b[1])]; }

  /* 灯多亮，0–1。灯丝灯电压低一点就暗很多，所以按功率的 1.7 次方 */
  /* n：合闸过程里第几个时刻；不写就看稳下来以后 */
  const at = (a, n) => a[Math.min(n, a.length - 1)];      /* 没接线的元件只有一个点 */
  const shine = (p, R, n) => !R || !R.ok ? 0 : p.k === 'LED' ? Math.min(1, Math.pow(Math.max(0, n == null ? R.i(p.id) : at(R.waveI(p.id), n)) / 0.012, 0.6)) : p.k === 'BULB' ? Math.min(1, Math.pow(Math.max(0, n == null ? R.p(p.id) : at(R.waveU(p.id), n) * at(R.waveI(p.id), n)) / ((p.vn || 6) ** 2 / p.v), 1.7)) : 0;

  /* ---------- 走线：几条候选折线里挑一条最顺的 ---------- */
  function route(P, Q, boxes, pins) {
    const c = [], mx = (P.x + Q.x) / 2, my = (P.y + Q.y) / 2;
    if (P.x === Q.x || P.y === Q.y) c.push([P, Q]);
    c.push([P, { x: Q.x, y: P.y }, Q], [P, { x: P.x, y: Q.y }, Q]);
    [mx, P.x + 2, P.x - 2, Q.x + 2, Q.x - 2].forEach(x => c.push([P, { x, y: P.y }, { x, y: Q.y }, Q]));
    [my, P.y + 2, P.y - 2, Q.y + 2, Q.y - 2].forEach(y => c.push([P, { x: P.x, y }, { x: Q.x, y }, Q]));
    let best = null, low = 1e9;
    c.forEach(pts => {
      pts = pts.filter((p, i) => !i || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y); let s = 3 * pts.length;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); s += x1 - x0 + y1 - y0;
        boxes.forEach(B => { if (x1 > B[0] + 0.05 && x0 < B[2] - 0.05 && y1 > B[1] + 0.05 && y0 < B[3] - 0.05) s += 25; });
        pins.forEach(z => { if (z.x >= x0 && z.x <= x1 && z.y >= y0 && z.y <= y1 && !(z.x === P.x && z.y === P.y) && !(z.x === Q.x && z.y === Q.y)) s += 20; });      /* 别从不相干的脚上压过去，看着像接上了 */
      }
      const back = (A, B, d) => { if ((B.x - A.x) * d.dx + (B.y - A.y) * d.dy < 0) s += 14; else if ((d.dx || d.dy) && !((B.x - A.x) * d.dx + (B.y - A.y) * d.dy)) s += 3; };
      if (pts.length > 1) { back(pts[0], pts[1], P); back(pts[pts.length - 1], pts[pts.length - 2], Q); }
      if (s < low) { low = s; best = pts; }
    });
    return best;
  }
  const onLine = (pts, p) => { let d = 1e9, at = null; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = (b.x - a.x) ** 2 + (b.y - a.y) ** 2, t = L ? Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L)) : 0, x = a.x + t * (b.x - a.x), y = a.y + t * (b.y - a.y), e = Math.hypot(p.x - x, p.y - y); if (e < d) { d = e; at = { x, y }; } } return { d, at }; };

  function mount(el, o) {
    let C, R = null, sel = null, wire = null, mode = null, past = [], next = [], view, raf = 0, drag = null, ghost = null, note = '', ver = 0, fx = null;
    const [W, H] = o.size || [28, 20], free = !o.edit, canVal = p => !p.lock && (free || o.edit.includes(p.id)), ctl = p => !p.lock && (p.k === 'IN' ? free || (o.flick || []).includes(p.id) : p.k === 'GT' ? free || !!(o.gates || {})[p.id] : p.k in CELLS && (free || (o.map || []).includes(p.id)));
    el.classList.add('bench');
    el.innerHTML = `${o.palette ? `<div class="b-pal" role="group" aria-label="${$t('放一个元件')}">${o.palette.map(k => `<button type="button" data-add="${k}"><svg viewBox="${/^(FS|ROM)$/.test(k) ? '-124 -94 248 188' : /^(GT|FA|DSP|FF|CNT|T5|LUT|ACC|WR|SR|CR|DM|IM|PM|FC|PC)$/.test(k) ? '-92 -84 184 168' : '-46 -36 92 72'}" aria-hidden="true">${SYM[k]({ k })}</svg>${K[k].n}</button>`).join('')}</div>` : ''}
      <div class="b-main"><div class="b-bar${free ? '' : ' lv'}"><button type="button" data-do="undo">${$t('撤销')}</button><button type="button" data-do="redo">${$t('重做')}</button>${free || o.float ? `<button type="button" data-do="in" aria-label="${$t('放大', '画面')}">+</button><button type="button" data-do="out" aria-label="${$t('缩小', '画面')}">−</button><button type="button" data-do="fit">${$t('看全图')}</button>` : ''}${o.noprobe ? '' : `<button type="button" data-probe="A" class="pa">${$t('探头 A')}</button><button type="button" data-probe="B" class="pb">${$t('探头 B')}</button>`}${o.sound ? `<button type="button" data-do="hear">${$t('听一听')}</button>` : ''}${o.alt ? '<button type="button" data-do="alt"></button>' : ''}<button type="button" data-do="again" hidden>${$t('再看一遍')}</button><button type="button" data-do="hold" hidden></button><button type="button" data-do="step" hidden>${$t('走一拍')}</button></div>
      <div class="b-wrap"><svg class="b-board" role="img" aria-label="${$t('电路板')}" tabindex="-1"></svg>${o.float ? '<div class="b-info float" hidden></div>' : ''}</div><p class="b-msg" role="status"></p></div>
      <div class="b-side"><div class="b-pickw"></div>${o.float ? '' : '<div class="b-info"></div>'}<div class="b-scopew"><canvas class="b-scope" aria-label="${$t('示波器')}"></canvas><i class="b-head" hidden></i></div><p class="b-read"></p></div>`;
    const $ = s => el.querySelector(s), wrap = $('.b-wrap'), svg = $('.b-board'), info = $('.b-info'), scope = $('.b-scope'), by = id => C.parts.find(p => p.id === id), listOf = p => (o.lists || {})[p.id] || K[p.k].list, pinAt = k => { const [id, n] = k.split('.'); return pin(by(id), n); };
    const clone = x => JSON.parse(JSON.stringify(x));

    /* ---------- 改动都从这里走：能撤销、会重算 ---------- */
    const snap = () => { past.push(JSON.stringify(C)); if (past.length > 80) past.shift(); next = []; };
    function change(f) { note = ''; snap(); f(); tidy(); update(); }
    function tidy() {                    /* 多余的接点收掉：没有线的删掉，只剩两根线的并成一根 */
      for (let again = true; again;) {
        again = false;
        for (const j of C.parts.filter(p => p.k === 'J' && !p.keep)) {
          const k = j.id + '.1', ws = C.wires.filter(w => w[0] === k || w[1] === k); if (ws.length > 2 || (ws.length === 2 && (C.probes || {}).A === k)) continue;
          if (ws.length === 2 && j.old) continue;
          C.wires = C.wires.filter(w => !ws.includes(w)); C.parts = C.parts.filter(p => p !== j);
          if (ws.length === 2) { const e = ws.map(w => w[0] === k ? w[1] : w[0]); if (e[0] !== e[1]) C.wires.push([e[0], e[1], ws[0][2] && ws[1][2] ? 1 : 0]); }
          again = true; break;
        }
      }
      const has = k => k && by(k.split('.')[0]); for (const q in C.probes) if (!has(C.probes[q])) delete C.probes[q];
      if (sel && !(sel.wire ? C.wires.includes(sel.wire) : by(sel))) sel = null;
    }
    function load(c, still) { C = clone({ parts: c.parts, wires: c.wires, probes: c.probes || {}, T: c.T }); C.parts.forEach(p => { if (p.k === 'J') p.old = 1; }); past = []; next = []; sel = wire = mode = ext = null; blind = 0; mem = {}; hist = []; going = !still; idle = !!still; fit(); update(); roomy(); }
    const newId = k => { const pre = { NPN: 'Q', PNP: 'Q', NMOS: 'M', OA: 'U', LED: 'D', ZD: 'D', PWR: 'P', GND: 'G', SPK: 'LS', BULB: 'EL', SW: 'K', TR: 'T', IN: 'IN', GT: 'U', INV: 'U', KM: 'KM', FA: 'FA', DSP: 'DS', DS3: 'DS', T5: 'U', DM: 'M', IM: 'M', PM: 'M', FC: 'F', PC: 'P' }[k] || k; let i = 1; while (by(pre + i)) i++; return pre + i; };
    function connect(a, t) {              /* t：脚的名字，或 { wire, at } = 接到一根线的中间 */
      if (t === a) return false;
      if (t.wire) { const w = t.wire, id = newId('J'), k = id + '.1'; if (w[0] === a || w[1] === a) return false; C.parts.push({ id, k: 'J', x: Math.round(t.at.x), y: Math.round(t.at.y) }); C.wires = C.wires.filter(q => q !== w); C.wires.push([w[0], k, w[2]], [k, w[1], w[2]], [a, k]); return true; }
      if (C.wires.some(w => (w[0] === a && w[1] === t) || (w[1] === a && w[0] === t))) return false;
      C.wires.push([a, t]); return true;
    }
    function add(k) {
      const p = { id: newId(k), k, x: Math.round(view.x + view.w / 2), y: Math.round(view.y + view.h / 2), r: 0 }; if (K[k].v != null) p.v = K[k].v; if (k === 'S') p.f0 = 1000; if (k === 'SW') p.on = 1; if (k === 'CH') p.f0 = 20000; if (k === 'PQ') p.dev = 'IGBT'; if (k === 'WR') Object.assign(p, { f0: 50, fc: 1000 }); if (k === 'GT') p.g = 'AND'; if (k in CELLS) p.m = Sim.EMPTY[k];
      const clash = q => { const a = box(q); return C.parts.some(z => { const b = box(z); return a[0] - 0.8 < b[2] && a[2] + 0.8 > b[0] && a[1] - 0.8 < b[3] && a[3] + 0.8 > b[1]; }); };
      for (let i = 0, x0 = p.x, y0 = p.y; clash(p) && i < 400; i++) { const a = i * 2.4, r = 0.45 * Math.sqrt(i) * 2; p.x = Math.round(x0 + r * Math.cos(a)); p.y = Math.round(y0 + r * Math.sin(a)); }
      C.parts.push(p); sel = p.id; return p;
    }
    const put = (p, v) => { p.v = v; for (let q = p.tie && by(p.tie), n = 0; q && q !== p && n++ < 12; q = q.tie && by(q.tie)) q.v = v; };      /* tie：成对的变压器、一整桥的晶闸管，一个带一个，一起改 */
    const act = {                          /* 演示、提示、测试都走这几个动作，和手点的是同一条路 */
      val: (id, v) => change(() => { put(by(id), v); sel = id; }), wire: (a, b) => change(() => connect(a, b)), swap: id => { const was = by(id).bad; change(() => { delete by(id).bad; sel = id; }); if (!was) blind++; note = [$t`${nameOf(by(id))} 换上了新的。` + $t(was ? '旧的那个果然断了。' : '和原来一样，它本来就是好的。'), ...(was ? [] : [TELL[by(id).k === 'ZD' ? 'D' : by(id).k], ...(blind > 1 ? [$t('先看读数，再决定换哪一个。')] : [])])].reduce((a, x) => a + (/[。]$/.test(a) ? '' : ' ') + x); say(); },
      alt: () => change(() => { const p = by(o.alt.id), L = o.alt.list, k = o.alt.key || 'v'; p[k] = L[(L.indexOf(p[k]) + 1) % L.length]; }),
      gate: (id, g) => change(() => { by(id).g = g; sel = id; }), cell: (id, i) => change(() => { const p = by(id); p.m = Sim.turn(p, i); }),
      hold: () => { going = !going; paint(); }, step: () => { going = false; if (R && R.ok && ticking()) { do half(); while (R.ok && !R.bit(ticking().id + '.o')); } },
      flick: id => change(() => { by(id).on = by(id).on ? 0 : 1; sel = id; }),
      turn: id => { change(() => { by(id).rev = by(id).rev ? 0 : 1; sel = id; }); note = $t`${nameOf(by(id))} 翻了个面。`; say(); },
      probe: (q, k) => change(() => { C.probes[q] = k; }), sel: id => { sel = id; paint(); }, ghost: (a, q) => { wire = a; ghost = q; paint(); }, del: id => change(() => remove(id)), rot: id => change(() => { by(id).r = ((by(id).r || 0) + 1) % 4; })
    };
    /* 换了一个好的：告诉他坏的长什么样，下一个就不用猜 */
    let blind = 0; const TELL = { D: $t('断了的二极管，正向电压会冲过 1 V，电流却一直是 0。'), C: $t('断了的电容，两端电压在起伏，电流却一直是 0。'), R: $t('断了的电阻，两端有电压，电流却是 0。') };
    function remove(s) { if (s.wire) { C.wires = C.wires.filter(w => w !== s.wire); return; } C.wires = C.wires.filter(w => w[0].split('.')[0] !== s && w[1].split('.')[0] !== s); C.parts = C.parts.filter(p => p.id !== s); }
    /* ---------- 时钟 ----------
       板子上有时钟元件就每半秒走半拍：把上一次记着的东西传给求解器再算一遍。记着什么不算改动，不进撤销、不存盘 */
    let mem = {}, hist = [], going = true, idle = false;      /* idle：先写答案再通电的题，时钟停着，也不给按钮 */ const ticking = () => C.parts.find(p => p.k === 'CK');
    const solve = tick => { R = Sim.run(C, { start: free, mem, tick }); if (R.ok) { mem = R.mem; const o = {}; for (const k in R.nets.of) o[k] = R.bit(k); hist.push(o); if (hist.length > 48) hist.shift(); } };
    const half = () => { solve(1); paint(); }, clock = setInterval(() => { if (going && !document.hidden && ticking() && !(fx && fx.busy())) half(); }, 500);
    const logic = () => o.logic || (free && C && ticking() ? ['A', 'B'].filter(q => C.probes[q]).map(q => [C.probes[q], $t`探头 ${q}`]) : null);
    const time = (from, to) => { if (!from.length) return; to.push(JSON.stringify(C)); C = JSON.parse(from.pop()); wire = null; if (sel && (sel.wire || !by(sel))) sel = null; update(); };

    /* ---------- 视野 ---------- */
    let ext = null;
    function full() { if (ext) return { ...ext }; const b = C.parts.map(box), x0 = free && b.length ? Math.min(...b.map(q => q[0])) - 3 : 0, y0 = free && b.length ? Math.min(...b.map(q => q[1])) - 3 : 0, x1 = free && b.length ? Math.max(...b.map(q => q[2])) + 4 : W, y1 = free && b.length ? Math.max(...b.map(q => q[3])) + 3 : H; return { x: x0, y: y0, w: Math.max(free ? 16 : 1, x1 - x0), h: Math.max(free ? 12 : 1, y1 - y0) }; }
    const fit = () => { view = full(); };
    /* 名字的长短每种语言不同：画出来量一量，伸到画面外就把画面放宽 */
    const roomy = (gap = 0.3, left = 4) => { let a = view.x, z = view.x + view.w; svg.querySelectorAll('.lb').forEach(t => { const b = t.getBBox(); a = Math.min(a, b.x / U - gap); z = Math.max(z, (b.x + b.width) / U + gap); }); if (a < view.x || z > view.x + view.w) { view = { ...view, x: a, w: z - a }; ext = { ...view }; paint(); if (left > 1) roomy(0, left - 1); } };      /* 视野放宽以后字会跟着变大：还有露在外面的就再放宽一点 */
    /* 关卡里最远看到整块板，最近看到十来格；画面不拖出板子 */
    const keep = () => { if (free) return; const a = full(), f = Math.max(Math.min(1, 10 / a.w), Math.min(1, view.w / a.w)); view.w = a.w * f; view.h = a.h * f; view.x = Math.max(a.x, Math.min(a.x + a.w - view.w, view.x)); view.y = Math.max(a.y, Math.min(a.y + a.h - view.h, view.y)); };
    const near = () => free || view.w < full().w - 0.01;
    const zoom = (f, u = 0.5, v = 0.5) => { view = { x: view.x + view.w * (1 - f) * u, y: view.y + view.h * (1 - f) * v, w: view.w * f, h: view.h * f }; keep(); paint(); };
    const scale = () => { const r = svg.getBoundingClientRect(); return Math.min(r.width / view.w, r.height / view.h) || 20; };
    const toGrid = e => { const m = svg.getScreenCTM().inverse(); return { x: (e.clientX * m.a + m.e) / U, y: (e.clientY * m.d + m.f) / U }; };

    /* ---------- 画板子 ---------- */
    let paths = [], range = [0, 1];
    const tint = (k, n) => { if (!R || !R.ok) return '#8fa3b8'; if (R.nets.of[k] === 'gnd') return '#7d8c9c'; const f = Math.max(0, Math.min(1, ((n == null ? R.v(k) : R.wave(k)[n]) - range[0]) / ((range[1] - range[0]) || 1))), m = (a, b) => Math.round(a + (b - a) * f); return `rgb(${m(96, 255)},${m(170, 168)},${m(255, 76)})`; };
    function paint() {
      const boxes = C.parts.filter(p => p.k !== 'J').map(box), pins = C.parts.flatMap(p => Object.keys(GEO[p.k]).map(n => pin(p, n)));
      paths = C.wires.map(w => route(pinAt(w[0]), pinAt(w[1]), boxes, pins));
      if (R && R.ok) { const v = Object.keys(R.nets.of).map(k => R.v(k)); range = [Math.min(0, ...v), Math.max(1, ...v)]; }
      const px = p => p.map(q => (q.x * U).toFixed(1) + ',' + (q.y * U).toFixed(1)).join(' '), used = {}; C.wires.forEach(w => { used[w[0]] = (used[w[0]] || 0) + 1; used[w[1]] = (used[w[1]] || 0) + 1; });
      let s = `<defs><pattern id="b-grid" width="${U}" height="${U}" patternUnits="userSpaceOnUse"><circle cx="0.8" cy="0.8" r="0.8" fill="#31404f"/></pattern></defs><rect x="${view.x * U - 4000}" y="${view.y * U - 4000}" width="9000" height="9000" fill="url(#b-grid)" transform="translate(0 0)"/>`;
      s += C.wires.map((w, i) => `<polyline class="w${sel && sel.wire === w ? ' on' : ''}" style="stroke:${tint(w[0])}" points="${px(paths[i])}"/>`).join('');
      C.parts.forEach(p => {
        if (p.k === 'J') { s += `<circle class="dot" cx="${p.x * U}" cy="${p.y * U}" r="4.2" fill="${tint(p.id + '.1')}"/>`; return; }
        const fl = p.f ? (p.k === 'OA' ? ' scale(1 -1)' : ' scale(-1 1)') : p.rev ? ' scale(-1 1)' : '', on = sel === p.id, I = R && R.ok ? Math.max(...R.waveI(p.id).map(Math.abs)) : 0;
        const st = p.k === 'LED' || p.k === 'BULB' ? `--g:${(fx && fx.g(p.id) != null ? fx.g(p.id) : shine(p, R)).toFixed(3)}` : p.k === 'SPK' && R && R.ok && !(R.tr && R.tr.start) ? `--g:${(o.loud ? o.loud(R, C) : Math.min(1, R.stat(R.waveU(p.id)).pp / 6)).toFixed(3)}` : '';
        const hue = p.hue ? `;--hue:${p.hue}` : '';      /* 有颜色的灯：'255,90,70' 这样写 */
        s += `<g data-p="${p.id}" class="p ${p.k}${on ? ' on' : ''}${p.f ? ' mir' : ''}${R && R.hot && R.hot[p.id] ? ' hot' : ''}${canVal(p) || ctl(p) ? ' can' : ''}${p.on ? ' on1' : ''}" style="${st}${hue}" transform="translate(${p.x * U} ${p.y * U}) rotate(${(p.r || 0) * 90})${fl}">${SYM[p.k](p, R)}</g>`;
        /* 字永远是正的，放在元件旁边 */
        const b = box(p), wide = p.k !== 'DM' && (GEO[p.k][2] || /^(SR|IM|PM|FC)$/.test(p.k)) ? !((p.r || 0) % 2) : false, t = [p.name || p.id, (o.noprobe || p.hue) && p.lock && p.k === 'BULB' ? '' : o.rms && p.k === 'S' ? fmt(p.v / Math.SQRT2, 'V') + ' ~' : p.k === 'DM' && p.v === 1 ? '' : show(p)].filter(Boolean); if (p.k === 'GND') return;
        if (p.k === 'PWR') { const v = `${p.v > 0 ? '+' : '−'}${Math.abs(p.v)} V`; s += `<text class="lb" x="${p.x * U}" y="${((p.r === 2 ? b[3] + 0.75 : b[1] - 0.35) * U).toFixed(1)}" text-anchor="middle">${v}</text>`; return; }
        if (p.k in DIG) { const fa = p.k === 'FA'; s += `<text class="lb" x="${((fa ? p.x - 0.5 : (b[0] + b[2]) / 2) * U).toFixed(1)}" y="${((b[1] - 0.4) * U).toFixed(1)}" text-anchor="${fa ? 'end' : 'middle'}">${esc(t[0])}</text>`; return; }
        if (p.k === 'OA') { s += `<text class="lb" x="${(p.x + 0.6) * U}" y="${(p.y - 1.5) * U}">${esc(t[0])}</text>`; return; }
        if (wide) s += `<text class="lb" x="${p.x * U}" y="${((b[1] - 0.4) * U).toFixed(1)}" text-anchor="middle">${esc(t.join('  '))}</text>`;
        else { const left = p.left || (p.f && /NPN|PNP|NMOS/.test(p.k)), x = left ? (p.wheel ? p.x - 2.9 : b[0]) - 0.35 : b[2] + (p.k === 'LED' ? 1.1 : 0.35); s += t.map((q, i) => `<text class="lb" x="${(x * U).toFixed(1)}" y="${((p.y + (t.length > 1 ? i * 0.95 - 0.15 : 0.3)) * U).toFixed(1)}" text-anchor="${left ? 'end' : 'start'}">${esc(q)}</text>`).join(''); }
      });
      const at = {}; C.parts.forEach(p => Object.keys(GEO[p.k]).forEach(n => { const q = pin(p, n), k = q.x + ',' + q.y; at[k] = (at[k] || 0) + 1; }));
      C.parts.forEach(p => { if (p.k !== 'J') Object.keys(GEO[p.k]).forEach(n => { const k = p.id + '.' + n, q = pin(p, n), open = !used[k] && at[q.x + ',' + q.y] < 2, on = wire === k || (wire && ghost && ghost.k === k); s += `<circle class="pin${open ? ' open' : ''}${on ? ' on' : ''}" cx="${q.x * U}" cy="${q.y * U}" r="${on ? 8 : open ? 5.5 : 3}"/>`; }); });
      for (const q of ['A', 'B']) if (C.probes[q]) { const a = pinAt(C.probes[q]); s += `<g class="pr ${q}" transform="translate(${a.x * U} ${a.y * U})"><path d="M0 0L14 -14"/><circle cx="20" cy="-20" r="9"/><text x="20" y="-19.5">${q}</text></g>`; }
      if (wire && ghost) { const a = pinAt(wire); s += `<polyline class="ghost" points="${a.x * U},${a.y * U} ${ghost.x * U},${ghost.y * U}"/>`; }
      svg.setAttribute('viewBox', `${view.x * U} ${view.y * U} ${view.w * U} ${view.h * U}`); svg.style.setProperty('--ar', free ? 'auto' : `${W} / ${H}`); svg.innerHTML = s; ver++;
      svg.style.setProperty('--fs', Math.max(13, Math.min(18, 11.5 * U / scale())).toFixed(1) + 'px');
      svg.classList.toggle('aim', !!(wire || mode)); el.querySelectorAll('[data-probe]').forEach(b => b.setAttribute('aria-pressed', mode === b.dataset.probe));
      if (o.alt) $('[data-do=alt]').textContent = o.alt.t[Math.max(0, o.alt.list.indexOf(by(o.alt.id)[o.alt.key || 'v']))]; { const g = $('[data-do=again]'); g.hidden = !(R && R.tr); g.textContent = R && R.tr && R.tr.start ? $t('再接通一次') : $t('再看一遍'); } { const c = !!ticking() && !idle, h = $('[data-do=hold]'); h.hidden = $('[data-do=step]').hidden = !c; h.textContent = going ? $t('暂停时钟') : $t('时钟继续走'); } $('[data-do=undo]').disabled = !past.length; $('[data-do=redo]').disabled = !next.length;
      say(); panel(); if (o.touch) o.touch();
    }
    function say() {
      const m = $('.b-msg'), e = R && R.msg && (R.msg.find(q => q.lv === 'err') || R.msg[0]); m.className = 'b-msg' + (wire || mode ? '' : note ? ' note' : e ? ' ' + e.lv : '');
      m.textContent = wire ? $t('拖到另一个脚上松手，或者再点一下那个脚，就接上了。点空白处取消。') : mode ? $t`点一个脚或一根线，把探头 ${mode} 放上去。` : note || (e ? e.t : '') || o.tip || $t('点元件看读数和改数值；从一个脚拖到另一个脚，就接上线。');
    }

    /* ---------- 检查框 ---------- */
    let shown = null, tall = 0, sliding = false, spot = null, told = '';      /* spot：玩家自己把检查框拖到了哪里；told：离目标还差什么 */
    function panel() {
      const p = sel && !sel.wire ? by(sel) : null, key = sel ? (p ? p.id + p.k + canVal(p) + ctl(p) + (p.g || '') : 'wire') : '';
      if (key !== shown || !sel || (sel && sel.wire)) { shown = key; build(p); read(p); beside(p); } else { read(p); if (o.float && sel && info.offsetHeight !== tall && !sliding) beside(p); }
      trace();
    }
    /* 浮着的检查框：挑一个最不挡东西的位置；拖数值时不挪，免得滑块从手里跑掉 */
    function beside(p) {
      if (!o.float) return; info.hidden = !sel; const m = map(); if (!sel || !m || getComputedStyle(info).position !== 'absolute') { info.style.transform = ''; return; }
      if (spot) { spot.x = Math.max(0, Math.min(wrap.clientWidth - info.offsetWidth, spot.x)); spot.y = Math.max(0, Math.min(wrap.clientHeight - info.offsetHeight, spot.y)); info.style.transform = `translate(${spot.x}px,${spot.y}px)`; tall = info.offsetHeight; beside.p = p; return; }
      const w = info.offsetWidth, h = info.offsetHeight, px = q => [q[0] * m.k + m.x, q[1] * m.k + m.y, q[2] * m.k + m.x, q[3] * m.k + m.y], WW = wrap.clientWidth, HH = wrap.clientHeight, full = q => { const v = box(q); if (q.wheel) { v[0] -= 1.8; v[1] -= 1.8; v[2] += 1.8; v[3] += 1.8; } if (q.fan || q.belt || q.car) v[2] += 6; if (q.lift) v[2] += 10; Object.keys(GEO[q.k]).forEach(n => { const g = pin(q, n); v[0] = Math.min(v[0], g.x); v[1] = Math.min(v[1], g.y); v[2] = Math.max(v[2], g.x); v[3] = Math.max(v[3], g.y); }); return v; }, e = p ? full(p) : (() => { const l = paths[C.wires.indexOf(sel.wire)] || [{ x: 0, y: 0 }], c = l[Math.floor(l.length / 2)]; return [c.x, c.y, c.x, c.y]; })(), a = px(e), others = C.parts.filter(q => q !== p && q.k !== 'J').map(q => [px(full(q)), q.id === o.lamp || /LED|SPK|BULB|MOT|DM|DS|^IM$|^PM$|^IN$|^GT$|^CNT$/.test(q.k) ? 6 : 1]);
      /* 整块板子每隔 24 像素试一个位置：灯和喇叭最不能挡（玩家正看着它变），其次是选中的元件自己，再是别的元件；都不挡就挑离元件近的 */
      const cover = (X, Y, r) => Math.max(0, Math.min(X + w, r[2]) - Math.max(X, r[0])) * Math.max(0, Math.min(Y + h, r[3]) - Math.max(Y, r[1])) / Math.max(1, (r[2] - r[0]) * (r[3] - r[1])), X1 = Math.max(8, WW - w - 8), Y1 = Math.max(8, HH - h - 8);
      let best = [8, 8], low = 1e18; for (let X = 8; ; X = Math.min(X1, X + 24)) { for (let Y = 8; ; Y = Math.min(Y1, Y + 24)) { const gx = Math.max(a[0] - X - w, X - a[2], 0), gy = Math.max(a[1] - Y - h, Y - a[3], 0); let s = Math.abs(Math.hypot(gx, gy) - 30) * 8 + Math.abs(X + w / 2 - (a[0] + a[2]) / 2) + cover(X, Y, a) * 3e4; others.forEach(([r, k]) => { s += cover(X, Y, r) * (k > 1 ? 4e4 : 1500); }); if (s < low) { low = s; best = [X, Y]; } if (Y >= Y1) break; } if (X >= X1) break; }
      info.style.transform = `translate(${best[0].toFixed(1)}px,${best[1].toFixed(1)}px)`; if (!tall || p !== beside.p) { info.classList.remove('in'); void info.offsetWidth; info.classList.add('in'); } tall = h; beside.p = p;
    }
    /* 格子 → 板子框里的像素 */
    function map() { const m = svg.getScreenCTM(); if (!m) return null; const r = wrap.getBoundingClientRect(); return { k: m.a * U, x: m.e - r.left, y: m.f - r.top }; }
    function build(p) {
      const pick = `<label class="b-pick">${$t('看哪个元件')}<select data-pick><option value="">${$t('点板子，或在这里选')}</option>${C.parts.filter(q => q.k !== 'J' && q.k !== 'GND').map(q => `<option value="${q.id}"${p === q ? ' selected' : ''}>${esc(nameOf(q))} · ${esc(kind(q))}</option>`).join('')}</select></label>`; $('.b-pickw').innerHTML = pick;
      if (sel && sel.wire) { info.innerHTML = `<h3>${$t('一根线')}</h3><p class="b-v" data-v></p>${sel.wire[2] ? '' : `<div class="b-act"><button type="button" data-do="del">${$t('拆掉这根线')}</button></div>`}`; return; }
      if (!p) { info.innerHTML = ''; return; }
      const k = K[p.k], val = k.v != null && canVal(p);
      info.innerHTML = `<h3>${esc(nameOf(p))} <small>${esc(kind(p))}</small></h3>
        ${val ? `<div class="b-val"><label for="b-val">${k.what || $t('数值')}</label><button type="button" data-step="-1" aria-label="${$t('小一档')}">−</button><input id="b-val" inputmode="text" autocomplete="off"><button type="button" data-step="1" aria-label="${$t('大一档')}">+</button><input type="range" min="0" max="${listOf(p).length - 1}" step="1" aria-label="${k.what || $t('数值')}"></div>` : k.v != null ? `<p>${k.what || $t('标的数值')} ${/^(DM|IM|PM)$/.test(p.k) ? +p.v.toFixed(2) : show(p)}</p>` : ''}
        ${/^(S|CH)$/.test(p.k) && free ? `<div class="b-val"><label for="b-freq">${$t('频率')}</label><select id="b-freq">${HZ.map(f => `<option value="${f}"${f === (p.f0 || (p.k === 'S' ? 1000 : 20000)) ? ' selected' : ''}>${fmt(f, 'Hz')}</option>`).join('')}</select></div>` : ''}
        ${p.k === 'WR' && free ? `<div class="b-val"><label for="b-freq">${$t('一秒开关')}</label><select id="b-freq">${[500, 1000, 2000, 3000, 5000].map(f => `<option value="${f}"${f === (p.fc || 1000) ? ' selected' : ''}>${fmt(f, 'Hz')}</option>`).join('')}</select></div>` : ''}
        ${p.k === 'GT' && ctl(p) ? `<div class="b-act b-gates">${((o.gates || {})[p.id] || Object.keys(GN)).map(g => `<button type="button" data-gate="${g}" aria-pressed="${g === p.g}">${GN[g]}</button>`).join('')}</div>` : ''}${p.k in CELLS && ctl(p) ? `<div class="b-cells" style="--n:${CELLS[p.k].c}">${[...Array(CELLS[p.k].c * CELLS[p.k].r)].map((_, i) => `<button type="button" data-cell="${i}"></button>`).join('')}</div>` : ''}
        ${o.float ? `<p class="b-tell"${told ? '' : ' hidden'}>${esc(told)}</p>` : ''}<div class="b-v" data-v></div><div class="b-act">${o.swap && /^(R|C|D|ZD)$/.test(p.k) ? `<button type="button" data-do="swap">${$t('换上新的')}</button>` : ''}${(o.turn || []).includes(p.id) ? `<button type="button" data-do="turn">${$t('翻个面')}</button>` : ''}${p.k === 'SW' && free || p.k === 'IN' && ctl(p) ? `<button type="button" data-do="flick">${$t('拨一下')}</button>` : ''}${free ? `<button type="button" data-do="rot">${$t('转 90°')}</button><button type="button" data-do="flip">${$t('镜像')}</button><button type="button" data-do="del">${$t('删掉')}</button>` : ''}</div>`;
    }
    function read(p) {
      const v = info.querySelector('[data-v]'); if (p && K[p.k].v != null && canVal(p)) { const i = info.querySelector('#b-val'), g = info.querySelector('[type=range]'); if (document.activeElement !== i) i.value = p.k === 'CH' ? show(p) : !K[p.k].u ? p.v : fmt(p.v, K[p.k].u); g.value = nearest(p); }
      if (p && p.k in CELLS) info.querySelectorAll('[data-cell]').forEach((b, i) => { b.textContent = p.m[i]; b.setAttribute('aria-pressed', p.m[i] === '1'); b.setAttribute('aria-label', $t`第 ${i + 1} 格`); });
      if (!v) return; if (!R || !R.ok) { v.innerHTML = `<p>${$t('现在算不出读数。')}</p>`; return; }
      const L = [], ac = R.f, one = (n, a, u) => { const s = R.stat(a);
        if (R.tr) { const z = a[a.length - 1], m = Math.abs(s.max) >= Math.abs(s.min) ? s.max : s.min; L.push([n, fmt(Math.abs(z) < 1e-4 * Math.abs(m) || Math.abs(z) < 1e-8 ? 0 : z, u)]); if (Math.abs(m - z) > 0.02 * Math.abs(m)) L.push([$t`${n}（途中最大）`, fmt(m, u)]); return; }      /* 合闸过程：先写稳下来的值，再写途中最大的值 */
        if (ac && o.rms === true) { L.push([$t`${n}（有效值）`, fmt(R.rms(a), u)]); return; } if (u === 'A' && Math.max(Math.abs(s.max), Math.abs(s.min)) < 1e-8) { L.push([n, '0 A']); return; }      /* 断开的元件只剩漏电，写 0 */ L.push([n, fmt(zero(s), u)]); if (ac && s.pp > 1e-3 * Math.max(1e-9, Math.abs(s.avg))) L.push([$t`${n}的起伏`, $t`${fmt(s.pp, u)} 峰峰`]); };
      if (sel.wire) one($t('对地电压'), R.wave(sel.wire[0]), 'V');
      else if (p.k in { NPN: 1, PNP: 1, NMOS: 1 }) { Object.keys(GEO[p.k]).forEach(n => one($t`${PINN[n]}电压`, R.wave(p.id + '.' + n), 'V')); one(p.k === 'NMOS' ? $t('漏极电流') : $t('集电极电流'), R.waveI(p.id), 'A'); }
      else if (p.k === 'TR') { const u = R.wave(p.id + '.1'), w = R.wave(p.id + '.2'); one($t('原边电压'), u.map((x, i) => x - w[i]), 'V'); one($t('原边电流'), R.waveI(p.id + '~'), 'A'); one($t('副边电压'), R.waveU(p.id), 'V'); one($t('副边电流'), R.waveI(p.id), 'A'); }
      else if (p.k === 'T5') { const q = Sim.pulse(R, p.id); if (q) L.push([$t('每秒几下'), +(1 / q.T).toPrecision(3)], [$t('一下多久'), fmt(q.T, 's')], [$t('输出是 1 的时间占'), Math.round(100 * q.on) + '%']); else L.push([$t('状态'), $t('没有在振')]); }
      else if (p.k === 'CNT') L.push([$t('现在数到'), hi(p, R, 'q3') * 8 + hi(p, R, 'q2') * 4 + hi(p, R, 'q1') * 2 + hi(p, R, 'q0')], [$t('清零脚'), hi(p, R, 'clr')]);
      else if (p.k === 'FF') L.push([$t('记着的是'), hi(p, R, 'q')], [$t('D 上现在是'), hi(p, R, 'd')]);
      else if (p.k === 'FS') { const n = [0, 1, 2, 3].findIndex(i => hi(p, R, 'o' + i)); L.push([$t('现在是几号'), n < 0 ? '—' : n], [$t('下一拍去几号'), n < 0 ? '—' : p.m[2 * n + hi(p, R, 'x')]]); }
      else if (p.k === 'LUT') L.push([$t('地址'), `${hi(p, R, 'a1')}${hi(p, R, 'a0')}`], [$t('读出来'), hi(p, R, 'o')]);
      else if (p.k === 'ACC') { const N = (...a) => a.reduce((s, n) => 2 * s + hi(p, R, n), 0), d = N('d2', 'd1', 'd0'); L.push([$t('现在的和'), N('q3', 'q2', 'q1', 'q0')], [$t('下一拍'), hi(p, R, 'op') ? $t`装入 ${d}` : $t`加 ${d}`]); }
      else if (p.k === 'ROM') L.push([$t('地址'), `${hi(p, R, 'a1')}${hi(p, R, 'a0')}`], [$t('读出来'), ['d3', 'd2', 'd1', 'd0'].map(n => hi(p, R, n)).join('')]);
      else if (p.k in DIG) { Object.keys(GEO[p.k]).forEach((n, i) => { const x = R.v(p.id + '.' + n); if (p.k === 'GT' && !free) return; L.push([p.k === 'KM' && n !== 'o' && p.names ? p.names[i] : p.k === 'INV' && n === 'a' ? $t('输入') : DPIN[n], `${R.bit(p.id + '.' + n)} (${fmt(Math.abs(x) < 1e-3 ? 0 : x, 'V')})`]); }); if (p.k === 'KM') { const q = Sim.loops(p.m); L.push([$t('要画几个圈'), q.n], [$t('一共看几个条件'), q.lits]); } }
      else if (p.k === 'OA') { ['p', 'n', 'o'].forEach(n => one(PINN[n], R.wave(p.id + '.' + n), 'V')); const s = R.stat(R.wave(p.id + '.o')), lim = (p.v || 11) * 0.95; if (Math.max(s.max, -s.min) > lim) L.push([$t('状态'), $t('输出顶到头了')]); }
      else if (p.k === 'WR') { const a = R.wave(p.id + '.1'), b = R.wave(p.id + '.2'), s = R.stat(R.waveU(p.id)), i = R.stat(R.waveI(p.id)); one($t('直流电压'), a.map((x, n) => x - b[n]), 'V'); if (ac) L.push([$t('送出的正弦'), fmt(s.amp / Math.SQRT2, 'V')], [$t('输出电流'), fmt(R.rms(R.waveI(p.id)), 'A')]); if (i.amp > 1e-6) L.push([$t('电流里的杂波'), Math.round(1000 * i.thd) / 10 + '%']); L.push([$t('一秒开关'), fmt(p.fc || 1000, 'Hz')]); }
      else if (p.k === 'SR') { const rpm = k => Math.round(100 * R.v(p.id + k)) + ' r/min'; L.push([$t('要多快'), rpm('.w')], [$t('现在多快'), rpm('.n')]); one($t('输出（10 V 是满）'), R.wave(p.id + '.o'), 'V'); }
      else if (/^(IM|PM|FC|PC)$/.test(p.k)) {
        const I = [...'uvw'].map(k => R.rms(R.waveI(p.id + '~' + k))), top = Math.max(...I), low = Math.min(...I), n = R.rpm(p.id), rpm = x => (x < -0.5 ? '−' : '') + Math.abs(Math.round(x)) + ' r/min', mot = p.k === 'IM' || p.k === 'PM';
        if (mot) { L.push([$t('电机转速'), rpm(n)]); if (p.k === 'IM' && R.f) { const ns = 60 * R.f / Math.round(p.v); L.push([$t('磁场转速'), top > 0.01 ? rpm(ns) : '—']); if (Math.abs(n) > 1) L.push([$t('转差率 s'), +(100 * (1 - Math.abs(n) / ns)).toFixed(1) + '%'], [$t('电机转矩'), fmt(R.torque(p.id), 'N·m')]); } }
        if (p.k === 'PC') { L.push([$t('电池电压'), fmt(R.v(p.id + '.1') - R.v(p.id + '.2'), 'V')], [$t('从电池取的功率'), fmt((R.pc[p.id] || {}).Pw || 0, 'W')]); } if (!mot && R.f) { const u = R.wave(p.id + '.u'), v = R.wave(p.id + '.v'); L.push([$t('送出的线电压'), fmt(top < 0.01 && p.k === 'PC' ? 0 : R.rms(u.map((x, i) => x - v[i])), 'V')]); }
        L.push([$t('每根线的电流'), top - low > 0.03 * top && top > 0.05 ? I.map(x => +x.toPrecision(3)).map(x => x < 0.01 ? 0 : x).join(' / ') + ' A' : fmt(top < 1e-3 ? 0 : top, 'A')]); if (mot) L.push([$t('长期受得住'), fmt(p.imax || (p.k === 'IM' ? 11 : 200), 'A')]);
      }
      else if (p.k === 'PWR') { L.push([$t('供出电流'), fmt(R.i(p.id), 'A')]); }
      else if (p.k !== 'J' && p.k !== 'GND') { const way = p.rev ? a => a.map(x => -x) : a => a; one($t('两端电压'), way(R.waveU(p.id)), 'V'); one($t('电流'), way(R.waveI(p.id)), 'A'); if (p.k === 'BULB') L.push([$t('要多少电压'), fmt(p.vn || 6, 'V')]); if (p.k === 'BULB' || o.loud && p.k === 'SPK') L.push([$t('得到的功率'), fmt(R.p(p.id), 'W')]); if (p.k === 'C' && !p.bad && R.tr) { const i = R.waveI(p.id), m = Math.max(...i.map(Math.abs)); if (m > 1e-9 && Math.abs(i[i.length - 1]) < 0.01 * m) L.push([$t('状态'), Math.abs(R.u(p.id)) > 0.01 ? $t('充满了，相当于断开') : $t('放空了，没有电流')]); } if (p.k === 'PQ') { const q = Sim.loss(p, R.waveU(p.id), R.waveI(p.id)); L.splice(0, 9, [$t('通着时的损耗'), fmt(q.on, 'W')], [$t('一开一关的损耗'), fmt(q.sw, 'W')], [$t('加起来'), fmt(q.all, 'W')], [$t('里面的温度'), Math.round(q.T) + ' °C']); } if (p.k === 'DM') { const n = R.waveN(p.id), z = Math.max(...n), e = R.rpm(p.id), T = Math.abs(R.i(p.id)) * (p.ke || 0.1), rpm = x => (Math.abs(x) < 1 ? 0 : +x.toPrecision(3)) + ' r/min'; L.push([$t('电机转速'), rpm(e)]); if (R.tr && z - e > 0.02 * z) L.push([$t('转速（途中最快）'), rpm(z)]); if (p.v !== 1) L.push([$t('轮盘转速'), rpm(e / p.v)]); L.push([p.v !== 1 ? $t('轮盘上的转矩') : $t('电机转矩'), fmt(T * p.v, 'N·m')], [$t('长期受得住'), fmt(p.imax || 5, 'A')]); } if (p.k === 'CH') L.push([$t('一秒开关'), fmt(p.f0 || 20000, 'Hz')]); if (p.k === 'SCR' && ac) { const i = R.waveI(p.id), m = Math.max(...i); L.push([$t('一个周期里通的时间'), m < 1e-3 ? '0%' : Math.round(100 * i.filter(x => x > 0.01 * m).length / i.length) + '%']); } if (p.k === 'D' && ac) L.push([$t('正向最高'), fmt(R.stat(R.waveU(p.id)).max, 'V')]); if (p.k === 'R') { const u = R.waveU(p.id), i = R.waveI(p.id); L.push([$t('发热'), fmt(u.reduce((s, x, n) => s + x * i[n], 0) / u.length, 'W')]); } }
      v.innerHTML = `<dl>${L.map(q => `<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')}</dl>`;
    }
    const zero = s => Math.abs(s.avg) < 1e-4 * s.pp ? 0 : s.avg;      /* 纯交流的平均值别显示成几纳伏 */
    const nearest = p => { const l = listOf(p); let b = 0; l.forEach((x, i) => { const d = q => l[0] > 0 ? Math.abs(Math.log(q / p.v)) : Math.abs(q - p.v); if (d(x) < d(l[b])) b = i; }); return b; };

    /* ---------- 示波器 ---------- */
    function trace() {
      const lg = logic(); scope.hidden = !(R && (R.f || R.tr || lg));      /* 全是直流，没有波形可看，只留读数 */
      const w = scope.clientWidth, h = scope.clientHeight, dp = Math.min(2, devicePixelRatio || 1); if (!w) return; if (scope.width !== Math.round(w * dp)) { scope.width = Math.round(w * dp); scope.height = Math.round(h * dp); }
      const x = scope.getContext('2d'); x.setTransform(dp, 0, 0, dp, 0, 0); x.lineJoin = 'round'; x.fillStyle = '#10181f'; x.fillRect(0, 0, w, h); x.strokeStyle = '#263442'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < 6; i++) { x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); } for (let i = 1; i < 4; i++) { x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); } x.stroke();
      if (lg) { waves(x, w, h, lg); return; }
      const out = [], S = [1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500], set = R && R.ok ? ['A', 'B'].filter(q => C.probes[q]).map(q => { let a = R.wave(C.probes[q]); const s = R.stat(a); if (a.length < 2) a = [a[0], a[0]];
        /* 起伏相对直流很小时只看起伏（交流耦合），不然就看到完整的电压 */
        const acc = R.f && s.pp > 0 && Math.abs(s.avg) > 3 * s.pp, big = acc ? Math.max(s.max - s.avg, s.avg - s.min) : Math.max(Math.abs(s.max), Math.abs(s.min)); const n = C.parts.some(p => p.k === 'DM' && p.id + '.n' === C.probes[q]);      /* 探头点在测速机上：直接读转速，没转起来就是一条平线 */
        return { q, a, s, acc, big: n ? Math.max(big, 1) : big, f: v => n ? Math.round(100 * v) + ' r/min' : fmt(v, 'V') }; }) : [];
      /* 两条线大小差不到 5 倍，就用同一个刻度，谁大谁小一眼看得出；A 画粗一点，两条重合时也看得见 */
      const [p1, p2] = set, same = p2 && Math.max(p1.big, p2.big) <= 5 * Math.min(p1.big, p2.big); if (same) p1.big = p2.big = Math.max(p1.big, p2.big);
      /* 合闸过程多半只往一边走：0 V 放低一点，图就大一些。竖线是开关动的那一刻，横的虚线是参考值 */
      const tr = R && R.ok && R.tr, up = tr && set.every(z => z.s.min > -0.08 * z.big), Y0 = up ? h * 0.92 : h / 2, room = up ? 3.4 : 1.85, dash = (a, b, c, d, e) => { x.setLineDash([5, 5]); x.strokeStyle = e; x.lineWidth = 1.4; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); x.setLineDash([]); };
      if (tr) { const X = tr.k0 / (R.t.length - 1) * w; dash(X, 0, X, h, '#7fa0c4'); if (o.line && set[0]) { const dv = S.find(d => d * room >= set[0].big) || 500, Y = Y0 - o.line.v / dv * h / 4; dash(0, Y, w, Y, '#ff9d5c'); x.fillStyle = '#ffb98a'; x.font = '700 13px sans-serif'; x.textAlign = 'right'; x.textBaseline = 'bottom'; x.fillText(o.line.t, w - 6, Y - 2); } }
      set.forEach(({ q, a, s, acc, big, f }) => {
        const dv = S.find(d => d * room >= big) || 500;
        x.strokeStyle = q === 'A' ? '#ffd36b' : '#5fd0ff'; x.lineWidth = q === 'A' && p2 ? 4.5 : 2; x.beginPath(); a.forEach((v, i) => { const X = i / (a.length - 1) * w, Y = Y0 - (v - (acc ? s.avg : 0)) / dv * h / 4; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke();
        out.push(`<b class="${q}">${$t`探头 ${q}`}</b> ${tr ? $t`最高 ${f(s.max)}，最后 ${f(Math.abs(a[a.length - 1]) < 1e-4 * big ? 0 : a[a.length - 1])}` : R.f && o.rms === true ? $t`有效值 ${fmt(R.rms(a), 'V')}` : R.f && s.pp > 1e-9 ? $t`峰峰 ${fmt(s.pp, 'V')}，平均 ${fmt(zero(s), 'V')}` : fmt(s.avg, 'V')}${$t`，一格 ${f(dv)}`}${acc ? $t('，只画起伏') : ''}`);
      });
      if (tr && out.length) out.push(tr.start ? $t`横着一格 ${fmt((R.t[R.t.length - 1] - R.t[0]) / 6, 's')}，竖的虚线是接通电源的那一刻` : $t`横着一格 ${fmt((R.t[R.t.length - 1] - R.t[0]) / 6, 's')}，竖的虚线是开关动的那一刻`);
      $('.b-read').innerHTML = out.join('<br>') + (p2 && !same ? '<br>' + $t('两条线的刻度不一样，大小看数字。') : '') || $t('点“探头 A”，再点一个脚，这里就画出那一点的电压。');
    }
    /* 时序图：每半拍记一笔，左边是早，右边是现在。没有时钟的板子，每拨一下记一笔 */
    function waves(x, w, h, L) {
      const c = !!ticking(), M = c ? 32 : 14, a = hist.slice(-M), col = ['#ffd36b', '#5fd0ff', '#8be08b', '#ff9f6b', '#e0a3ff']; x.fillStyle = '#10181f'; x.fillRect(0, 0, w, h); x.font = '700 13px sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; const X0 = Math.max(26, ...L.map(q => x.measureText(q[1]).width)) + 14, dx = (w - X0 - 8) / M, H = h / L.length;
      if (c) { x.strokeStyle = '#2c3b4c'; x.lineWidth = 1; x.beginPath(); a.forEach((q, i) => { const k = ticking().id + '.o'; if (i && q[k] && !a[i - 1][k]) { x.moveTo(X0 + i * dx, 0); x.lineTo(X0 + i * dx, h); } }); x.stroke(); }
      L.forEach(([k, t], j) => { const y0 = (j + 1) * H - H * 0.22, y1 = j * H + H * 0.22; x.fillStyle = col[j % 5]; x.fillText(t, 6, (y0 + y1) / 2); x.strokeStyle = col[j % 5]; x.lineWidth = 2.2; x.beginPath(); a.forEach((q, i) => { const y = q[k] ? y1 : y0; i ? x.lineTo(X0 + i * dx, y) : x.moveTo(X0, y); x.lineTo(X0 + (i + 1) * dx, y); }); x.stroke(); });
      $('.b-read').innerHTML = !L.length ? $t('点“探头 A”，再点一个脚，这里就画出那一点的电压。') : c ? $t('高的是 1，低的是 0。右边是现在，竖线是时钟由 0 变 1 的时候。') : $t('高的是 1，低的是 0。右边是现在，每拨一下往左挪一格。');
    }
    function hear() {
      if (!R || !R.ok || !R.f || !C.probes.A) return; const A = hear.c = hear.c || new (window.AudioContext || window.webkitAudioContext)(), a = R.wave(C.probes.A), s = R.stat(a), n = Math.round(A.sampleRate * 3 / R.f), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0), g = A.createGain();
      for (let i = 0; i < n; i++) d[i] = Math.max(-1, Math.min(1, (a[Math.floor(i / n * a.length)] - s.avg) / 11)) * 0.16;      /* 音量跟着电压走，最大也很轻 */
      if (hear.s) try { hear.s.stop(); } catch (e) { } const src = hear.s = A.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0, A.currentTime); g.gain.linearRampToValueAtTime(1, A.currentTime + 0.03); g.gain.setValueAtTime(1, A.currentTime + 1); g.gain.linearRampToValueAtTime(0, A.currentTime + 1.15); src.start(); src.stop(A.currentTime + 1.2); A.resume();
    }

    function update() { cancelAnimationFrame(raf); solve(); paint(); if (o.on) o.on(R, C); }
    const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };

    /* ---------- 鼠标和手指 ---------- */
    function hit(p) {
      const reach = Math.max(0.7, 17 / scale()); let b = null, d = reach;
      C.parts.forEach(q => Object.keys(GEO[q.k]).forEach(n => { const a = pin(q, n), e = Math.hypot(a.x - p.x, a.y - p.y); if (e < d) { d = e; b = q.id + '.' + n; } }));
      const body = C.parts.find(q => { if (q.k === 'J') return false; const x = box(q); return p.x > x[0] - 0.2 && p.x < x[2] + 0.2 && p.y > x[1] - 0.2 && p.y < x[3] + 0.2; });
      if (b && !(body && d > 0.55 && !wire && !mode)) return { pin: b }; if (body && !wire && !mode) return { part: body.id };
      let w = null; d = Math.max(0.5, 12 / scale()); C.wires.forEach((q, i) => { const e = onLine(paths[i], p); if (e.d < d) { d = e.d; w = { wire: q, at: e.at }; } }); return w || (body ? { part: body.id } : {});
    }
    /* 拉着的线头靠近别的脚就吸过去，松手前看得见会接到哪里 */
    const snapTo = p => { const k = hit(p).pin; return k && k !== wire ? { ...pinAt(k), k } : p; };
    /* 两根手指：捏开放大，合拢缩小 */
    const tips = new Map(); let pinch = null; const span = () => { const [a, b] = [...tips.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    svg.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; tips.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (tips.size !== 2) return; if (drag && drag.go === 'part') update(); drag = null; wire = ghost = null; pinch = span(); e.stopImmediatePropagation(); paint(); });
    svg.addEventListener('pointermove', e => { if (!tips.has(e.pointerId)) return; tips.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!pinch) return; e.stopImmediatePropagation(); if (tips.size !== 2) return; const q = span(), k = scale(), r = svg.getBoundingClientRect(); view.x -= (q.x - pinch.x) / k; view.y -= (q.y - pinch.y) / k; const f = pinch.d / q.d; pinch = q; zoom(f, (q.x - r.left) / r.width, (q.y - r.top) / r.height); });
    ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, e => { tips.delete(e.pointerId); if (!pinch) return; e.stopImmediatePropagation(); if (!tips.size) pinch = null; }));
    svg.addEventListener('pointerdown', e => { if (e.button > 0 || pinch) return; const p = toGrid(e); drag = { p, x: e.clientX, y: e.clientY, h: hit(p), v: { ...view } }; try { svg.setPointerCapture(e.pointerId); } catch (x) { } });
    svg.addEventListener('pointermove', e => {
      const p = toGrid(e); if (!drag) { if (wire) { ghost = snapTo(p); paint(); } return; }
      if (!drag.go && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      if (!drag.go) { drag.go = mode ? 'none' : drag.h.pin && !wire ? 'wire' : drag.h.part && free && !by(drag.h.part).lock ? 'part' : near() && !wire ? 'pan' : 'none'; if (drag.go === 'wire') wire = drag.h.pin; if (drag.go === 'part') { snap(); sel = drag.h.part; const q = by(sel); drag.o = { x: q.x - drag.p.x, y: q.y - drag.p.y }; } }
      if (drag.go === 'wire') { ghost = snapTo(p); paint(); } else if (drag.go === 'part') { const q = by(sel), x = Math.round(p.x + drag.o.x), y = Math.round(p.y + drag.o.y); if (x !== q.x || y !== q.y) { q.x = x; q.y = y; paint(); } } else if (drag.go === 'pan') { const k = scale(); view = { ...drag.v, x: drag.v.x - (e.clientX - drag.x) / k, y: drag.v.y - (e.clientY - drag.y) / k }; keep(); paint(); }
    });
    svg.addEventListener('pointerup', e => {
      if (!drag) return; const d = drag, p = toGrid(e); drag = null; if (d.go === 'part') update(); if (d.go && d.go !== 'wire' && d.go !== 'none') return;
      const h = d.go === 'wire' ? hit(p) : d.h; if (d.go === 'none') return;
      if (mode) { const q = mode, k = h.pin || (h.wire && h.wire[0]); mode = null; if (k) change(() => { C.probes[q] = k; }); else paint(); return; }
      if (wire) { const a = wire; wire = ghost = null; const t = h.pin || (h.wire && h); if (t && t !== a) { change(() => { if (!connect(a, t)) past.pop(); }); } else paint(); return; }
      if (h.pin) { wire = h.pin; ghost = null; sel = null; } else if (h.part) { const q = by(h.part); if (q.k === 'IN' && ctl(q)) { act.flick(q.id); return; } if (q.k in CELLS && ctl(q)) { const g = CELLS[q.k], i = Math.floor((p.x - q.x - g.x) / g.w), j = Math.floor((p.y - q.y - g.y) / g.h); if (i >= 0 && i < g.c && j >= 0 && j < g.r && !(q.r || q.f)) { sel = getComputedStyle(info).position === 'absolute' ? null : q.id; act.cell(q.id, g.c * j + i); return; }      /* 手机上面板在板子下面，带大按钮，留着 */ } sel = h.part; } else sel = h.wire ? { wire: h.wire } : null; paint();
    });
    svg.addEventListener('pointercancel', () => { drag = null; wire = ghost = null; paint(); });

    /* 检查框挡住了东西：抓着标题拖开，以后就待在那里 */
    if (o.float) info.addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.target.closest('h3') || getComputedStyle(info).position !== 'absolute') return; e.preventDefault(); const a = info.getBoundingClientRect(), b = wrap.getBoundingClientRect(), dx = e.clientX - a.left + b.left, dy = e.clientY - a.top + b.top;
      const go = q => { spot = { x: q.clientX - dx, y: q.clientY - dy }; beside(sel && !sel.wire ? by(sel) : null); }, end = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); }; addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    });

    /* ---------- 按钮和键盘 ---------- */
    const setVal = (v, quiet) => { const p = by(sel); if (!p || !canVal(p) || !isFinite(v) || (v <= 0 && p.k !== 'PWR' && !(p.k === 'SCR' && v === 0)) || (p.k === 'CH' && v > 1) || v === p.v) return; note = ''; if (quiet) { put(p, v); later(); } else change(() => put(p, v)); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return; const d = b.dataset;
      if (d.gate) act.gate(sel, d.gate); else if (d.cell) act.cell(sel, +d.cell); else if (d.add) change(() => add(d.add)); else if (d.probe) { mode = mode === d.probe ? null : d.probe; wire = null; paint(); }
      else if (d.step) { const p = by(sel), l = listOf(p), i = nearest(p), n = l[i] === p.v || (l[i] - p.v) * d.step < 0 ? i + +d.step : i; if (l[n] != null) setVal(l[n]); }
      else if (d.do === 'undo') time(past, next); else if (d.do === 'redo') time(next, past); else if (d.do === 'in') zoom(0.8); else if (d.do === 'out') zoom(1.25); else if (d.do === 'fit') { ext = null; fit(); paint(); roomy(); } else if (d.do === 'hear') hear(); else if (d.do === 'again') { if (fx) fx.again(); } else if (d.do === 'flick') act.flick(sel); else if (d.do === 'alt') act.alt(); else if (d.do === 'hold') act.hold(); else if (d.do === 'step') act.step();
      else if (d.do === 'del') change(() => { remove(sel); sel = null; }); else if (d.do === 'rot') act.rot(sel); else if (d.do === 'flip') change(() => { by(sel).f = by(sel).f ? 0 : 1; }); else if (d.do === 'swap') act.swap(sel); else if (d.do === 'turn') act.turn(sel);
    });
    el.addEventListener('change', e => { if (e.target.id === 'b-val') { let v = parse(e.target.value); if (by(sel) && by(sel).k === 'CH' && (v > 1 || /[%％]/.test(e.target.value))) v /= 100; e.target.blur(); const p = by(sel); if (!p) return; const old = p.v; if (isFinite(v)) setVal(v); if (p.v !== v && p.v === old) { note = !isFinite(v) ? $t`${nameOf(p)} 没看懂。写成 680、1.5k 或 470u 这样。` : p.k === 'CH' ? $t('占空比要在 0 到 100% 之间。') : $t('这里要填大于 0 的数。'); } paint(); } else if (e.target.id === 'b-freq') { const p = by(sel), f = +e.target.value; if (p) change(() => { p[p.k === 'WR' ? 'fc' : 'f0'] = f; }); } else if ('pick' in e.target.dataset) { sel = e.target.value || null; wire = null; paint(); } });
    el.addEventListener('input', e => { if (e.target.type === 'range') { if (!sliding) { snap(); sliding = true; } setVal(listOf(by(sel))[+e.target.value], true); } });
    /* 松手：有的浏览器拖回原处不发 change，所以也听 pointerup */
    const settle = () => { if (sliding) { sliding = false; update(); } }, lift = () => setTimeout(settle, 0); el.addEventListener('change', e => { if (e.target.type === 'range') settle(); }); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
    el.addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName)) return; if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); time(past, next); } else if ((e.key === 'Delete' || e.key === 'Backspace') && sel && (sel.wire ? !sel.wire[2] : free)) change(() => { remove(sel); sel = null; }); else if (e.key === 'Escape') { wire = mode = ghost = null; sel = null; paint(); } });
    svg.addEventListener('pointerdown', () => svg.focus({ preventScroll: true }));
    new ResizeObserver(trace).observe(scope); new ResizeObserver(() => { const p = sel && !sel.wire ? by(sel) : null; beside(p); }).observe(wrap);
    /* 动画层要用的 */
    const inner = {
      wrap, svg, once: free, tight: o.tight, beat: o.beat, rough: o.rough, loud: o.loud, shine, full, map, state: () => ({ C, R, paths, view, ver }), setView: v => { view = v; svg.setAttribute('viewBox', `${v.x * U} ${v.y * U} ${v.w * U} ${v.h * U}`); },
      at: q => { if (q.includes('.')) return by(q.split('.')[0]) ? pinAt(q) : null; const p = by(q); return p ? { x: p.x, y: p.y } : null; }, client: (x, y) => { const m = svg.getScreenCTM(); return [x * U * m.a + m.e, y * U * m.d + m.f]; },
      /* 过程播放到第 n 个时刻：数字元件上的字跟着变 */
      digits: n => { C.parts.forEach(p => { if (!(p.k in DIG)) return; const h = SYM[p.k](p, { ok: true, bit: k => R.wave(k)[n] > 2.5 ? 1 : 0 }); if (inner.was[p.id] === h) return; inner.was[p.id] = h; const e = svg.querySelector(`[data-p="${p.id}"]`); if (e) e.innerHTML = h; });
        /* 555 循环播放：导线和接点的颜色也跟着这一刻的电压走 */
        if (R.tr && R.tr.loop) { const W = svg.querySelectorAll('polyline.w'), J = svg.querySelectorAll('circle.dot'), put = (e, k, a, id) => { const v = tint(k, n); if (e && inner.was[id] !== v) { inner.was[id] = v; e.style[a] = v; } }; C.wires.forEach((w, i) => put(W[i], w[0], 'stroke', 'w' + i)); C.parts.filter(p => p.k === 'J').forEach((p, i) => put(J[i], p.id + '.1', 'fill', 'j' + i)); } }, was: {},
      head: u => { const h = $('.b-head'); h.hidden = u == null; if (u != null) h.style.left = (u * 100).toFixed(1) + '%'; }
    };

    load(o.circuit); if (window.FX) fx = FX.mount(inner);
    return { circuit: () => clone(C), load, list: id => listOf(by(id)), result: () => R, say: t => { note = t; say(); }, tell: t => { if (t === told) return; told = t; const q = info.querySelector('.b-tell'); if (!q) return; q.textContent = t; q.hidden = !t; if (o.float && !sliding) beside(sel && !sel.wire ? by(sel) : null); }, do: (n, ...a) => act[n](...a), pinXY: k => { const q = pinAt(k), m = svg.getScreenCTM(); return [q.x * U * m.a + m.e, q.y * U * m.d + m.f]; }, get sel() { return sel; }, get sliding() { return sliding; }, get wire() { return wire; }, pinAt: k => { const q = pinAt(k); return { x: q.x, y: q.y }; }, cellAt: (id, i) => { const p = by(id), g = CELLS[p.k]; return { x: p.x + g.x + (i % g.c + 0.5) * g.w, y: p.y + g.y + (Math.floor(i / g.c) + 0.5) * g.h }; }, half: () => half(), get hist() { return hist; }, get fx() { return fx; }, end: () => { clearInterval(clock); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); if (fx) fx.end(); } };
  }
  return { mount, K, SYM };
})();
