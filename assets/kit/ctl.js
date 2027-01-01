/* 降幂多项式；复数用 { re, im }。计算函数可以在 Node 单独加载。 */
var Ctl = (() => {
  'use strict';
  function trim(p) {
    const start = p.findIndex(x => x !== 0);
    return start < 0 ? [0] : p.slice(start);
  }
  function add(a, b) {
    const n = Math.max(a.length, b.length);
    return trim(Array.from({ length: n }, (_, i) => (a[i + a.length - n] ?? 0) + (b[i + b.length - n] ?? 0)));
  }
  function mul(a, b) {
    const c = Array(a.length + b.length - 1).fill(0);
    a.forEach((v, i) => b.forEach((w, j) => { c[i + j] += v * w; }));
    return trim(c);
  }
  const complex = (re, im = 0) => ({ re, im });
  function roots(p) {
    p = trim(p);
    const [a, b, c, d] = p;
    if (!a) throw new RangeError('zero polynomial');
    if (p.length === 1) return [];
    if (p.length === 2) return [complex(-b / a)];
    if (p.length === 3) {
      const h = b / a, k = c / a, disc = h * h - 4 * k;
      if (disc < 0) return [complex(-h / 2, Math.sqrt(-disc) / 2), complex(-h / 2, -Math.sqrt(-disc) / 2)];
      const q = -(h + (h < 0 ? -1 : 1) * Math.sqrt(disc)) / 2;
      return [complex(q), complex(q ? k / q : 0)];
    }
    if (p.length !== 4) throw new RangeError('roots supports degree 1–3');
    // 三次多项式先在根界内二分求一个实根，再用综合除法。
    const radius = 1 + Math.max(Math.abs(b / a), Math.abs(c / a), Math.abs(d / a));
    let lo = -radius, hi = radius;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2, v = ((a * mid + b) * mid + c) * mid + d;
      if (!v) { lo = hi = mid; break; }
      if (v / a > 0) hi = mid;
      else lo = mid;
    }
    const x = (lo + hi) / 2, q = b + a * x;
    return [complex(x), ...roots([a, q, c + q * x])];
  }
  function tf(num, den) {
    const d = trim(den);
    if (!d[0]) throw new RangeError('zero denominator');
    return { num: trim(num).map(x => x / d[0]), den: d.map(x => x / d[0]) };
  }
  const gain = k => tf([k], [1]);
  const series = (a, b) => tf(mul(a.num, b.num), mul(a.den, b.den));
  const parallel = (a, b) => tf(add(mul(a.num, b.den), mul(b.num, a.den)), mul(a.den, b.den));
  const feedback = (g, h = gain(1)) => tf(mul(g.num, h.den), add(mul(g.den, h.den), mul(g.num, h.num)));
  function frequency(g, omega) {
    const evaluate = p => p.reduce(({ re, im }, c) => complex(c - im * omega, re * omega), complex(0));
    const a = evaluate(g.num), b = evaluate(g.den), m = b.re * b.re + b.im * b.im;
    const re = (a.re * b.re + a.im * b.im) / m, im = (a.im * b.re - a.re * b.im) / m;
    return { re, im, mag: Math.hypot(re, im), phase: Math.atan2(im, re) };
  }
  const motor = () => tf([1], [0.5, 1, 0]);

  // 零初值、正则有理传递函数。可控标准型，显式 RK4，输出含直通项。
  function response(g, input, { end = 8, dt = 0.02 } = {}) {
    const { den, num } = g, n = den.length - 1;
    if (num.length > den.length || !(dt > 0) || end < 0) throw new RangeError('invalid response parameters');
    const b = [...Array(den.length - num.length).fill(0), ...num];
    let x = Array(n).fill(0), t = 0;
    const derivative = (v, at) => [...v.slice(1), den.slice(1).reduce((a, k, i) => a - k * v[n - 1 - i], input(at))];
    const shifted = (v, dx, h) => v.map((a, i) => a + h * dx[i]);
    const read = () => [t, x.reduce((y, v, i) => y + (b[n - i] - b[0] * den[n - i]) * v, b[0] * input(t))];
    const points = [read()];
    for (let i = 1; i <= Math.ceil(end / dt); i++) {
      const next = Math.min(end, i * dt), h = next - t;
      if (n) {
        const k1 = derivative(x, t), k2 = derivative(shifted(x, k1, h / 2), t + h / 2);
        const k3 = derivative(shifted(x, k2, h / 2), t + h / 2), k4 = derivative(shifted(x, k3, h), next);
        x = x.map((v, j) => v + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
      }
      t = next;
      points.push(read());
    }
    return points;
  }
  const step = (g, o) => response(g, () => 1, o);
  const ramp = (g, o) => response(g, t => t, o);
  const decay = (rate, T) => Math.exp(-rate * T);
  function mode(re, im, t) {
    const mag = Math.exp(re * t);
    return { re: mag * Math.cos(im * t), im: mag * Math.sin(im * t), mag };
  }
  const firstOrder = (y, target, tau, t) => target + (y - target) * decay(1 / tau, t);
  function motorHold(state, u, t, tau = 0.5) {
    return { y: state.y + u * t - (state.v - u) * tau * Math.expm1(-t / tau), v: u + (state.v - u) * decay(1 / tau, t) };
  }
  function motorDiscrete(T, tau = 0.5) {
    if (!(T > 0 && tau > 0)) throw new RangeError('positive sample time and time constant required');
    const p = decay(1 / tau, T), drop = -Math.expm1(-T / tau);
    return tf([T - tau * drop, tau * drop - T * p], [1, -(1 + p), p]);
  }
  function hybrid({ T, end = 8, dt = 0.015, tau = 0.5, control, initial = { y: 0, v: 0 } }) {
    if (!(T > 0 && tau > 0 && dt > 0 && end > 0)) throw new RangeError('invalid hybrid time parameters');
    let state = { ...initial }, peak = { t: 0, y: state.y };
    const points = [[0, state.y]], holds = [];
    function record(t, y) {
      points.push([t, y]);
      if (y > peak.y) peak = { t, y };
    }
    for (let k = 0; k * T < end; k++) {
      const start = k * T, stop = Math.min((k + 1) * T, end), span = stop - start;
      const u = control({ ...state, t: start, k });
      holds.push([start, u]);
      const n = Math.ceil(span / dt);
      const offsets = Array.from({ length: n }, (_, i) => span * (i + 1) / n);
      // v(t) = 0 是区间内唯一可能的极值，峰值不依赖画图步长。
      const q = -u / (state.v - u);
      if (q > 0 && q < 1) {
        const turn = -tau * Math.log(q);
        if (turn < span) offsets.push(turn);
      }
      offsets.sort((a, b) => a - b).forEach(t => record(start + t, motorHold(state, u, t, tau).y));
      state = motorHold(state, u, span, tau);
    }
    holds.push([end, holds[holds.length - 1][1]]);
    return { points, holds, peak, state };
  }
  const staircase = samples => samples.flatMap(([t, v], i) => i ? [[t, samples[i - 1][1]], [t, v]] : [[t, v]]);

  const complexHeight = w => w < 470 ? 260 : 340;
  function equalFrame(ctx, box, options) {
    const { xr, yr } = options;
    const dx = (xr[1] - xr[0]) / box.w, dy = (yr[1] - yr[0]) / box.h;
    const scale = Math.max(dx, dy), x = (xr[0] + xr[1]) / 2, y = (yr[0] + yr[1]) / 2;
    const a = box.w * scale / 2, b = box.h * scale / 2;
    const X = [x - a, x + a], Y = [y - b, y + b];
    const f = U.frame(ctx, box, { ...options, xr: X, yr: Y });
    return { ...f, xAt: px => X[0] + (px - box.x) * scale, yAt: py => Y[1] - (py - box.y) * scale };
  }
  function plot(el, read, height = 220) {
    const view = U.canvas(el, w => read().equal ? complexHeight(w) : height, ({ ctx, w, h }) => {
      const { xr, yr, equal, xlabel = 't / s', ylabel = '', traces = [], marks = [], xticks } = read();
      const f = (equal ? equalFrame : U.frame)(ctx, { x: 43, y: 24, w: w - 61, h: h - 64 }, { xr, yr, xlabel, axes0: true, xticks });
      if (ylabel) U.text(ctx, $t(ylabel), f.box.x, 11, U.C.mut, "left", 12);
      f.clip();
      traces.forEach(({ points, color = 'blue', dash }) => U.path(ctx, f, points, U.C[color], 2, dash));
      marks.forEach(({ x, y, color = 'gold' }) => U.dot(ctx, f, x, y, U.C[color], 4));
      f.unclip();
    });
    view.cv.setAttribute('aria-label', $t('信号曲线'));
    return view;
  }
  function block(el, read) {
    let time = 0;
    const view = U.canvas(el, 170, ({ ctx, w }) => {
      const { r, e, u, y, d, closed = true } = read();
      const x = f => w * f, line = 68, back = 128;
      const sum = x(0.20), c1 = x(0.37), c2 = x(0.55), junction = x(0.63);
      const p1 = x(0.70), p2 = x(0.86), branch = x(0.92);
      function wire(points, name, value, lx, ly) {
        ctx.beginPath();
        points.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b));
        ctx.strokeStyle = U.C.mut; ctx.lineWidth = 1.4; ctx.stroke();
        const [ax, ay] = points[points.length - 2], [bx, by] = points[points.length - 1];
        const angle = Math.atan2(by - ay, bx - ax);
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.lineTo(bx - 7 * Math.cos(angle - 0.42), by - 7 * Math.sin(angle - 0.42));
        ctx.lineTo(bx - 7 * Math.cos(angle + 0.42), by - 7 * Math.sin(angle + 0.42));
        ctx.closePath(); ctx.fillStyle = U.C.mut; ctx.fill();
        const lengths = points.slice(1).map(([a, b], i) => Math.hypot(a - points[i][0], b - points[i][1]));
        let walk = (time * 52) % lengths.reduce((a, b) => a + b, 0);
        const at = lengths.findIndex(length => { if (walk < length) return true; walk -= length; return false; });
        if (at >= 0) {
          const [sx, sy] = points[at], [ex, ey] = points[at + 1], f = walk / lengths[at];
          ctx.beginPath(); ctx.arc(sx + (ex - sx) * f, sy + (ey - sy) * f, 2.4, 0, 2 * Math.PI);
          ctx.fillStyle = U.C.blue; ctx.fill();
        }
        if (name) U.text(ctx, name + ' ' + U.f(value, 1), lx, ly, U.C.ink, 'center', 11);
      }
      function box(left, right, yy, name) {
        ctx.fillStyle = U.C.panel; ctx.strokeStyle = U.C.line;
        ctx.fillRect(left, yy - 14, right - left, 28); ctx.strokeRect(left, yy - 14, right - left, 28);
        U.text(ctx, name, (left + right) / 2, yy, U.C.ink, 'center', 12);
      }
      function circle(px, radius) {
        ctx.beginPath(); ctx.arc(px, line, radius, 0, 2 * Math.PI);
        ctx.fillStyle = U.C.panel; ctx.fill(); ctx.strokeStyle = U.C.line; ctx.stroke();
        U.text(ctx, 'Σ', px, line, U.C.ink, 'center', 12);
      }
      wire([[x(0.03), line], [closed ? sum - 10 : c1, line]], 'r', r, x(0.10), line - 18);
      if (closed) {
        circle(sum, 10);
        U.text(ctx, '+', sum - 14, line - 10, U.C.mut, 'center', 10);
        U.text(ctx, '−', sum + 9, line + 19, U.C.mut, 'center', 10);
        wire([[sum + 10, line], [c1, line]], 'e', e, x(0.29), line - 18);
      }
      box(c1, c2, line, closed ? '控制器' : '固定油门');
      wire([[c2, line], [junction - 8, line]], 'u', u, x(0.49), line - 27);
      wire([[junction, 20], [junction, line - 8]], 'd', d, x(0.76), 24);
      circle(junction, 8);
      wire([[junction + 8, line], [p1, line]]);
      box(p1, p2, line, '对象');
      wire([[p2, line], [x(0.98), line]], 'y', y, x(0.90), line - 18);
      if (closed) {
        const s1 = x(0.45), s2 = x(0.67);
        ctx.fillStyle = U.C.ink; ctx.beginPath(); ctx.arc(branch, line, 3, 0, 2 * Math.PI); ctx.fill();
        wire([[branch, line], [branch, back], [s2, back]]);
        box(s1, s2, back, '传感器');
        wire([[s1, back], [sum, back], [sum, line + 10]], 'y', y, x(0.32), back - 12);
      }
    });
    view.cv.setAttribute('aria-label', $t('给定、控制器、扰动、对象和测量反馈的方框图'));
    return { redraw: view.redraw, tick(dt) { if (dt > 0) { time += dt; view.redraw(); } } };
  }
  function plane(el, read, change) {
    const xr = [-3, 1], yr = [-4, 4];
    let frame;
    const view = U.canvas(el, complexHeight, ({ ctx, w, h }) => {
      const s = read();
      frame = equalFrame(ctx, { x: 42, y: 24, w: w - 60, h: h - 64 }, { xr, yr, xlabel: 'σ / s⁻¹', ylabel: 'ω / rad/s', axes0: true });
      const { x, y, w: iw, h: ih } = frame.box, middle = frame.X(0);
      ctx.save();
      ctx.globalAlpha = 0.11;
      ctx.fillStyle = U.C.blue; ctx.fillRect(x, y, middle - x, ih);
      ctx.fillStyle = U.C.red; ctx.fillRect(middle, y, x + iw - middle, ih);
      ctx.restore();
      [s.im, -s.im].forEach((im, i) => {
        if (i && !im) return;
        U.text(ctx, '×', frame.X(s.re), frame.Y(im), i ? U.C.mut : U.C.red, 'center', 19, 700);
      });
    });
    const cv = view.cv;
    cv.setAttribute('aria-label', $t('s 平面的共轭极点'));
    if (!change) return view;
    cv.tabIndex = 0;
    cv.setAttribute('role', 'group');
    cv.style.touchAction = 'none';
    const set = (re, im) => change({
      re: Math.min(xr[1], Math.max(xr[0], re)),
      im: Math.min(yr[1], Math.max(0, im))
    });
    function pointer(ev) {
      if (!frame) return;
      const rect = cv.getBoundingClientRect();
      const re = frame.xAt(ev.clientX - rect.left);
      const im = frame.yAt(ev.clientY - rect.top);
      set(re, Math.abs(im));
    }
    cv.addEventListener('pointerdown', ev => { cv.focus(); cv.setPointerCapture(ev.pointerId); pointer(ev); });
    cv.addEventListener('pointermove', ev => { if (cv.hasPointerCapture(ev.pointerId)) pointer(ev); });
    cv.addEventListener('keydown', ev => {
      const delta = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[ev.key];
      if (!delta) return;
      ev.preventDefault();
      const { re, im } = read();
      const round = x => Math.round(x * 100) / 100;
      set(round(re + delta[0]), round(im + delta[1]));
    });
    return view;
  }

/* 用于方框图化简的画布。坐标是宽度比例和像素高度。 */
  function diagram(el, read, height = 172) {
    const view = U.canvas(el, height, ({ ctx, w }) => {
      const { nodes, wires } = read();
      for (const { points, label } of wires) {
        const [last, end] = points.slice(-2);
        ctx.beginPath(); ctx.moveTo(points[0][0] * w, points[0][1]);
        for (const [x, y] of points.slice(1, -1)) ctx.lineTo(x * w, y);
        ctx.lineWidth = 1.4; ctx.strokeStyle = U.C.mut; ctx.stroke();
        U.arrow(ctx, last[0] * w, last[1], end[0] * w, end[1], U.C.mut, 1.4);
        if (label) U.text(ctx, label[0], label[1] * w, label[2], U.C.ink, 'center', 11);
      }
      for (const { kind = 'box', x, y, label, size = 0.18 } of nodes) {
        const a = x * w;
        ctx.fillStyle = U.C.panel; ctx.strokeStyle = U.C.line;
        if (kind === 'box') {
          ctx.fillRect(a - size * w / 2, y - 14, size * w, 28);
          ctx.strokeRect(a - size * w / 2, y - 14, size * w, 28);
        } else {
          ctx.beginPath(); ctx.arc(a, y, kind === 'sum' ? 10 : 3.2, 0, 2 * Math.PI);
          ctx.fillStyle = kind === 'sum' ? U.C.panel : U.C.ink; ctx.fill(); ctx.stroke();
        }
        if (label) U.text(ctx, label, a, y, U.C.ink, 'center', 12);
      }
    });
    view.cv.setAttribute('aria-label', $t('方框图'));
    return view;
  }

  /* 劳斯表；特殊首元用正 ε 代入，记录计算口径与辅助多项式。 */
  function routh(coefficients, epsilon = 1e-8) {
    const p = trim(coefficients), n = p.length - 1, m = Math.ceil(p.length / 2);
    if (!p[0] || !(epsilon > 0) || !p.every(Number.isFinite)) throw new RangeError('invalid Routh polynomial');
    const rows = Array.from({ length: n + 1 }, () => Array(m).fill(0));
    const marks = [], tolerance = 64 * Number.EPSILON;
    for (let i = 0; i <= n; i++) {
      const row = rows[i], power = n - i;
      if (i <= 1) {
        for (let j = 0; j < m; j++) row[j] = p[2 * j + i] ?? 0;
      } else {
        const upper = rows[i - 2], prev = rows[i - 1];
        for (let j = 0; j + 1 < m; j++) {
          const a = upper[j + 1], b = upper[0] / prev[0] * prev[j + 1], diff = a - b;
          row[j] = Math.abs(diff) <= tolerance * Math.max(Math.abs(a), Math.abs(b)) ? 0 : diff;
        }
      }
      if (row.every(v => v === 0) && i > 0) {
        const source = rows[i - 1], order = power + 1;
        const aux = source.flatMap((v, j) => order - 2 * j >= 0 ? [[order - 2 * j, v]] : []);
        marks.push({ kind: 'row', power, aux });
        source.forEach((v, j) => { if (order - 2 * j > 0) row[j] = (order - 2 * j) * v; });
      }
      if (row[0] === 0) {
        marks.push({ kind: 'pivot', power });
        row[0] = epsilon * (Math.max(...row.map(Math.abs)) || 1);
      }
    }
    const first = rows.map(r => r[0]);
    const changes = first.slice(1).filter((v, i) => Math.sign(v) !== Math.sign(first[i])).length;
    return { rows, first, changes, marks, epsilon };
  }

  const pi = (K, Tn) => {
    if (!(Tn > 0)) throw new RangeError('positive integration time required');
    return tf([K * Tn, K], [Tn, 0]);
  };

  function closedPaths(P, C, H = gain(1)) {
    const pc = mul(P.num, C.num), pd = mul(P.den, C.den);
    const common = mul(pd, H.den), den = add(common, mul(pc, H.num));
    return {
      reference: tf(mul(pc, H.den), den),
      sensed: tf(mul(pc, H.num), den),
      error: tf(common, den),
      plantInput: tf(mul(mul(P.num, C.den), H.den), den),
      plantOutput: tf(common, den),
      effortFromInput: tf(mul(mul(pc, H.num), [-1]), den)
    };
  }

  /* 上升为 10%–90%；调节时间取最后一次进带，给定的尾部须已在带内。 */
  function responseMetrics(points, final, band = 0.02) {
    const first = points[0][1], span = final - first;
    if (!(span > 0)) throw new RangeError('positive step span required');
    const cross = (a, b, y) => a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
    const rising = f => {
      const target = first + f * span, i = points.findIndex(p => p[1] >= target);
      return i < 1 ? null : cross(points[i - 1], points[i], target);
    };
    const t10 = rising(0.1), t90 = rising(0.9);
    const max = points.reduce((a, b) => b[1] > a[1] ? b : a);
    const lower = final - band * span, upper = final + band * span;
    const out = points.findLastIndex(p => p[1] < lower || p[1] > upper);
    const settled = out === points.length - 1 ? null : out < 0 ? points[0][0] :
      cross(points[out], points[out + 1], points[out][1] > upper ? upper : lower);
    return { t10, t90, rise: t10 == null || t90 == null ? null : t90 - t10,
      peak: max[0] < points.at(-1)[0] && max[1] > final + 1e-10 ? max : null,
      overshoot: 100 * Math.max(0, max[1] - final) / span, settled, final, lower, upper };
  }


  /* 复频率求值；正延迟用 exp(−Ls)，频扫另外展开相位。 */
  function evalAt(g, re, im, delay = 0) {
    const horner = p => p.reduce(([a, b], c) => [a * re - b * im + c, a * im + b * re], [0, 0]);
    const [a, b] = horner(g.num), [c, d] = horner(g.den), m = c*c + d*d;
    const x = (a*c + b*d)/m, y = (b*c - a*d)/m;
    const q = Math.exp(-delay*re), cos = Math.cos(delay*im), sin = Math.sin(delay*im);
    return { re: q*(x*cos+y*sin), im: q*(y*cos-x*sin), mag: q*Math.hypot(x,y) };
  }
  const tauCircle = 2*Math.PI;
  const deg = x => x*180/Math.PI;
  const wrapNear = (angle, anchor) => angle + tauCircle*Math.round((anchor-angle)/tauCircle);
  const logGrid = (lo, hi, n) => Array.from({length:n+1}, (_,i) => lo*(hi/lo)**(i/n));
  const db = m => 20*Math.log10(m);
  function sweep(g,{lo=0.01,hi=100,n=300,delay=0}={}) {
    let last;
    return logGrid(lo,hi,n).map(w=>{
      const z=frequency(g,w);
      last=last==null?z.phase:wrapNear(z.phase,last);
      return { w, db:db(z.mag), phase:deg(last-delay*w), mag:z.mag, base:last };
    });
  }
  function frequencyPoint(g,w,anchor,delay=0) {
    const q=frequency(g,w), p=anchor==null?q.phase:wrapNear(q.phase,anchor);
    return {w,mag:q.mag,db:db(q.mag),phase:deg(p-delay*w)};
  }
  function margins(g, opt={}) {
    const data=sweep(g,{n:1000, ...opt}), delay=opt.delay||0, gain=[], phase=[];
    function find(a,b,target,key) {
      let lo=a.w, hi=b.w;
      const sign=a[key]-target;
      for(let j=0;j<52;j++){
        const w=Math.sqrt(lo*hi), p=frequencyPoint(g,w,a.base,delay);
        if((p[key]-target)*sign>0)lo=w;
        else hi=w;
      }
      return frequencyPoint(g,Math.sqrt(lo*hi),a.base,delay);
    }
    const crosses=(u,v,t)=>(u<t&&v>=t)||(u>t&&v<=t);
    data.slice(1).forEach((b,i)=>{
      const a=data[i];
      if(crosses(a.db,b.db,0)){
        const q=find(a,b,0,'db');
        gain.push({...q,margin:180+q.phase});
      }
      const low=Math.min(a.phase,b.phase), high=Math.max(a.phase,b.phase);
      for(let k=Math.ceil((low+180)/360);k<=Math.floor((high+180)/360);k++){
        const level=-180+360*k;
        if(crosses(a.phase,b.phase,level)){
          const q=find(a,b,level,'phase');
          phase.push({...q,margin:-q.db,factor:1/q.mag});
        }
      }
    });
    return {gain,phase,wc:gain[0]?.w??null,pm:gain[0]?.margin??null,
      wp:phase[0]?.w??null,gm:phase[0]?.factor??Infinity,gmDb:phase[0]?.margin??Infinity};
  }

  /* 三阶以内，按最小位移连线；在实轴分离对应的 K 附近补采样。 */
  function rootLocus(g,{max=16,n=150,special=[]}={}) {
    const derivative = p => p.slice(0,-1).map((v,i)=>v*(p.length-1-i));
    const a=mul(derivative(g.den),g.num), b=mul(g.den,derivative(g.num)).map(x=>-x);
    const critical=add(a,b);
    const realBreaks=critical.every(x=>x===0)||critical.length>4?[]:roots(critical)
      .filter(x=>Math.abs(x.im)<1e-8).map(x=>{
        const v=evalAt(g,x.re,0);
        const K=-1/v.re;
        return {s:x.re,K};
      }).filter(x=>x.K>0&&Number.isFinite(x.K));
    const marked=[...realBreaks.map(b=>b.K),...special];
    const gains=[...new Set([...Array.from({length:n+1},(_,i)=>max*i/n),
      ...marked.flatMap(k=>[k,...[-1,1].flatMap(sign=>[.02,.1,.4].map(f=>k+sign*f*max/n))])]
      .filter(k=>k>=0&&k<=max))].sort((a,b)=>a-b);
    const candidates = a => a.length===1?[a]:a.flatMap((v,i)=>candidates(a.filter((_,k)=>k!==i)).map(p=>[v,...p]));
    let prev=null, branches;
    for(const K of gains){
      const ps=roots(add(g.den,g.num.map(x=>K*x))).sort((a,b)=>b.re-a.re||b.im-a.im);
      let ordered=ps;
      if(prev){
        const dist=p=>p.reduce((s,z,i)=>s+(z.re-prev[i].re)**2+(z.im-prev[i].im)**2,0);
        ordered=candidates(ps).reduce((a,p)=>dist(p)<dist(a)?p:a);
      }
      if(!branches)branches=ordered.map(()=>[]);
      ordered.forEach((v,i)=>branches[i].push({...v,K}));prev=ordered;
    }
    return {branches,breaks:realBreaks};
  }

  /* 闭合的右半平面轮廓：负频→右绕原点→正频→外圈。 */
  function nyquist(g,{low=.016,high=200,n=420,indent=false,delay=0}={}) {
    const w=logGrid(low,high,n), P=(re,im)=>evalAt(g,re,im,delay);
    const minus=w.slice().reverse().map(x=>P(0,-x)), plus=w.map(x=>P(0,x));
    const arc=(r,from,to,m)=>Array.from({length:m+1},(_,i)=>{
      const a=(from+(to-from)*i/m);
      return P(r*Math.cos(a),r*Math.sin(a));
    });
    const bridge=indent?arc(low,-Math.PI/2,Math.PI/2,80):[P(0,0)];
    const outside=arc(high,Math.PI/2,-Math.PI/2,120);
    const contour=[...minus,...bridge,...plus,...outside];
    let last,angle=0,distance=Infinity,prev;
    for(const p of contour.concat(contour[0])){
      const a=Math.atan2(p.im,p.re+1);
      if(last!=null)angle+=wrapNear(a,last)-last;
      last=a;
      if(prev){
        const x=prev.re+1,y=prev.im,dx=p.re-prev.re,dy=p.im-prev.im,d2=dx*dx+dy*dy;
        const t=d2?Math.max(0,Math.min(1,-(x*dx+y*dy)/d2)):0;
        distance=Math.min(distance,Math.hypot(x+t*dx,y+t*dy));
      }
      prev=p;
    }
    return {minus,plus,bridge,outside,distance,turns:distance>0.0002?Math.round(-angle/tauCircle):null};
  }

  /* 位置测量纯滞后，过去的位置保存在循环队列中。启动前位置为零。 */
  function delayMotor(K,L,{end=20,dt=.005,tau=.5}={}) {
    if(!(L>=0&&dt>0&&end>0&&tau>0))throw new RangeError('invalid delay simulation');
    const steps=Math.ceil(end/(L?Math.min(dt,L):dt)), h=end/steps;
    const q=new Float64Array(Math.ceil(L/h)+4);
    let y=0,v=0;
    const position=(t,n)=>{
      const s=t/h, a=Math.floor(s);
      if(a<0)return 0;
      const left=q[a%q.length], right=q[Math.min(a+1,n)%q.length];
      return left+(right-left)*(s-a);
    };
    const f=(t,x,speed,n)=>(K*(1-(L?position(t-L,n):x))-speed)/tau;
    const out=[[0,0]];
    for(let i=0;i<steps;i++){
      const t=i*h,a=f(t,y,v,i), v2=v+h*a/2;
      const b=f(t+h/2,y+h*v/2,v2,i),v3=v+h*b/2;
      const c=f(t+h/2,y+h*v2/2,v3,i),v4=v+h*c;
      const d=f(t+h,y+h*v3,v4,i);
      y+=h*(v+2*v2+2*v3+v4)/6;
      v+=h*(a+2*b+2*c+d)/6;
      q[(i+1)%q.length]=y;out.push([(i+1)*h,y]);
    }
    return out;
  }

  function bode(magEl,phaseEl,read,change) {
    const panes=[['db',magEl,'幅值 / dB'],['phase',phaseEl,'相位 / °']];
    const views=panes.map(([key,el,ylabel])=>{
      let F;
      const view=U.canvas(el,180,({ctx,w,h})=>{
        const {curve, approx=[], selected, xr, marks=[], levels={}}=read();
        const ys=[...curve,...approx].map(q=>q[key]);
        if(Number.isFinite(levels[key]))ys.push(levels[key]);
        const lo=Math.min(...ys),hi=Math.max(...ys),pad=Math.max(2,(hi-lo)*.085);
        F=U.frame(ctx,{x:48,y:23,w:w-63,h:h-71},{xr,yr:[lo-pad,hi+pad],xlog:true});
        U.text(ctx,$t(ylabel),48,11,U.C.mut,'left',12);
        U.text(ctx,$t('ω / (rad/s)'),w-15,h-10,U.C.mut,'right',12);
        F.clip();
        U.path(ctx,F,curve.map(q=>[q.w,q[key]]),U.C.blue,2);
        if(approx.length)U.path(ctx,F,approx.map(q=>[q.w,q[key]]),U.C.gold,2,[5,4]);
        if(Number.isFinite(levels[key]))U.hline(ctx,F,levels[key],U.C.mut,[5,4]);
        for(const m of marks)U.vline(ctx,F,m.w,U.C[m.color||'mut'],[4,4]);
        if(selected){
          U.vline(ctx,F,selected.w,U.C.red,[3,3]);
          U.dot(ctx,F,selected.w,selected[key],U.C.red,4);
        }
        F.unclip();
      });
      if(change){
        const cv=view.cv;
        cv.tabIndex=0;
        cv.setAttribute('aria-label',$t(ylabel));
        cv.style.touchAction='none';
        const move=e=>{
          if(!F)return;
          const {xr}=read(), fraction=(e.clientX-cv.getBoundingClientRect().left-F.box.x)/F.box.w;
          change(xr[0]*(xr[1]/xr[0])**Math.min(1,Math.max(0,fraction)));
        };
        cv.addEventListener('pointerdown',e=>{cv.focus();cv.setPointerCapture(e.pointerId);move(e);});
        cv.addEventListener('pointermove',e=>{if(cv.hasPointerCapture(e.pointerId))move(e);});
        cv.addEventListener('keydown',e=>{
          if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
          e.preventDefault();
          const {xr,selected}=read();
          change(Math.min(xr[1],Math.max(xr[0],selected.w*(e.key==='ArrowRight'?1.1:1/1.1))));
        });
      }
      return view;
    });
    return {redraw(){views.forEach(v=>v.redraw());}};
  }
  function nyquistPlot(el, read) {
    const view=U.canvas(el,complexHeight,({ctx,w,h})=>{
      const {curve,xr,yr,point,unit=false,details=true}=read();
      const f=equalFrame(ctx,{x:45,y:19,w:w-64,h:h-56},{xr,yr,xlabel:'实部',ylabel:'虚部',axes0:true});
      const segments=[[curve.minus,'gold'],[curve.bridge,'mut'],[curve.plus,'blue'],[curve.outside,'mut']];
      f.clip();
      if(unit) U.path(ctx,f,Array.from({length:101},(_,i)=>{
        const a=i/100*2*Math.PI;
        return [Math.cos(a),Math.sin(a)];
      }),U.C.mut,1,[3,4]);
      for(const [segment,color] of segments){
        U.path(ctx,f,segment.map(p=>[p.re,p.im]),U.C[color],2,color==='mut'?[4,4]:undefined);
        for(let i=4;i<segment.length;i+=4){
          const a=segment[i-4], b=segment[i], x=f.X(b.re), y=f.Y(b.im);
          if(x<f.box.x+9||x>f.box.x+f.box.w-9||y<f.box.y+9||y>f.box.y+f.box.h-9)continue;
          const dx=x-f.X(a.re), dy=y-f.Y(a.im);
          if(Math.hypot(dx,dy)<6)continue;
          const alpha=Math.atan2(dy,dx);
          ctx.strokeStyle=U.C[color];ctx.lineWidth=1.6;ctx.beginPath();
          ctx.moveTo(x-7*Math.cos(alpha-.55),y-7*Math.sin(alpha-.55));
          ctx.lineTo(x,y);
          ctx.lineTo(x-7*Math.cos(alpha+.55),y-7*Math.sin(alpha+.55));ctx.stroke();
          break;
        }
      }
      if(point){
        U.path(ctx,f,[[-1,0],[point.re,point.im]],U.C.red,1,[3,3]);
        U.dot(ctx,f,point.re,point.im,U.C.blue,4);
      }
      U.dot(ctx,f,-1,0,U.C.red,4);
      f.unclip();
      if(details){
        ctx.fillStyle=U.C.red;ctx.font='12px system-ui';ctx.textAlign='left';
        ctx.fillText('−1',f.X(-1)+6,f.Y(0)-7);
      }
    });
    view.cv.setAttribute('aria-label',$t('奈奎斯特图，红点 −1，箭头表示沿曲线前进的方向'));
    return view;
  }

  /* PID 主例：测量微分，给定跳变只进 P 与 I；积分状态以执行量为单位。 */
  function pidMotor({kp=4,ki=0,kd=0,tf=.02,end=20,dt=.001,target=1,limit=Infinity,
    clamp=false,load=0,loadTime=10,noise=0,derivative='measurement'}={}) {
    const n=Math.ceil(end/dt), h=end/n, rows=[];
    let x=[0,0,0,0];
    const command=(t,[y,v,I,m])=>{
      const sense=y+noise*Math.sin(2*Math.PI*22*t), e=target-sense;
      const rate=((derivative==='measurement'?-sense:e)-m)/tf;
      const P=kp*e, D=kd*rate, raw=P+I+D, u=Math.max(-limit,Math.min(limit,raw));
      return {y,v,I,e,rate,P,D,raw,u};
    };
    const f=(t,state,d)=>{
      const q=command(t,state);
      const frozen=clamp&&q.u!==q.raw&&(q.raw-q.u)*q.e>0;
      return [q.v,2*(q.u+d-q.v),frozen?0:ki*q.e,q.rate];
    };
    for(let i=0;i<=n;i++){
      const t=i*h, d=t>=loadTime?load:0;
      if(i%Math.max(1,Math.floor(.01/h))===0||i===n)rows.push({t,...command(t,x)});
      if(i===n)break;
      const a=f(t,x,d), b=f(t+h/2,x.map((v,k)=>v+h*a[k]/2),d),
        c=f(t+h/2,x.map((v,k)=>v+h*b[k]/2),d), z=f(t+h,x.map((v,k)=>v+h*c[k]),d);
      x=x.map((v,k)=>v+h*(a[k]+2*b[k]+2*c[k]+z[k])/6);
    }
    return rows;
  }

  /* 热过程：定步长控制器；延迟线中保存过去的控制输出，受控对象在各步精确前进。 */
  function heater({kp=1,ki=0,kd=0,tau=20,delay=5,end=120,dt=.05,filter=1}={}) {
    const n=Math.ceil(end/dt), h=end/n, pipe=new Float64Array(n+1), rows=[];
    const decay=Math.exp(-h/tau);
    let y=0,I=0,m=0;
    for(let i=0;i<=n;i++){
      const e=1-y, D=-kd*(y-m)/filter, P=kp*e, u=P+I+D;
      pipe[i]=u;
      const lag=i-delay/h, k=Math.floor(lag);
      const delayed=k<0?0:pipe[k]+(pipe[Math.min(i,k+1)]-pipe[k])*(lag-k);
      if(i%4===0||i===n)rows.push({t:h*i,y,P,I,D,u,delayed});
      y=decay*y+(1-decay)*delayed;
      m=y+(m-y)*Math.exp(-h/filter);
      I+=h*ki*e;
    }
    return rows;
  }

  function zn(rule, kind, a, b) {
    const step={P:[1,0,0],PI:[.9,10/3,0],PID:[1.2,2,.5]};
    const ultimate={P:[.5,0,0],PI:[.45,1/1.2,0],PID:[.6,.5,.125]};
    const [gain,integral,derivative]=(rule==='step'?step:ultimate)[kind];
    const kp=gain*a, ti=integral*b, td=derivative*b;
    return {kp,ti,td,ki:ti?kp/ti:0,kd:kp*td};
  }


  function leadDesign(g, degrees) {
    const sine=Math.sin(degrees*Math.PI/180), alpha=(1-sine)/(1+sine);
    let lo=.001,hi=1000;
    for(let i=0;i<64;i++){
      const w=Math.sqrt(lo*hi);
      if(frequency(g,w).mag>Math.sqrt(alpha))lo=w;else hi=w;
    }
    const w=Math.sqrt(lo*hi), T=1/(w*Math.sqrt(alpha));
    return {alpha,w,T,filter:tf([T,1],[alpha*T,1])};
  }

  function lagFilter(beta, zero) {
    return tf([1,zero],[1,zero/beta]);
  }

  function cascade(inner, outer, tau=.5) {
    const den=[tau,1+inner,inner*outer];
    return {speed:tf([inner],[tau,1+inner]), position:tf([inner*outer],den),
      loadPosition:tf([1],den), loadSpeed:tf([1,0],den)};
  }


  const saturate=(x,limit)=>Math.max(-limit,Math.min(limit,x));
  function nonlinearity(kind,x,h,memory=0) {
    switch(kind){
      case 'clip': return saturate(x,h);
      case 'dead': return Math.sign(x)*Math.max(0,Math.abs(x)-h);
      case 'play': return Math.max(x-h,Math.min(x+h,memory));
      case 'relay': return x>h?1:x<-h?-1:memory;
      default: throw new RangeError('unknown nonlinearity');
    }
  }

  /* 主电机、慢表与非线性执行器。保留真实速度供相平面使用。 */
  function nonlinearMotor({kind='relay', initial=.3, hysteresis=0, K=16, size=1, end=60, dt=.0005}={}) {
    const n=Math.ceil(end/dt), h=end/n, rows=[], edges=[];
    let y=initial,v=0,m=0,u=size,peak=0;
    for(let i=0;i<=n;i++){
      const t=i*h, prior=m, inSteady=t>end*2/3;
      u=kind==='relay'?size*nonlinearity('relay',-m,hysteresis,u/size):
        kind==='clip'?saturate(-K*m,size):-K*m;
      if(inSteady)peak=Math.max(peak,Math.abs(m));
      if(i%Math.max(1,Math.floor(.012/h))===0||i===n)rows.push({t,y,v,m,u});
      if(i===n)break;
      v+=2*h*(u-v);
      y+=h*v;
      m+=h*(y-m)/.1;
      if(inSteady&&prior<0&&m>=0)edges.push(t+h*(-prior)/(m-prior));
    }
    const period=edges.length>1?(edges.at(-1)-edges[0])/(edges.length-1):0;
    return {rows,peak,period,w:period?2*Math.PI/period:0};
  }

  function thermostat(half,{end=150,dt=.025,tau=20}={}) {
    let y=24,u=1;
    const rows=[], a=Math.exp(-dt/tau);
    for(let i=0;i<=Math.floor(end/dt);i++){
      u=y<24-half?1:y>24+half?0:u;
      if(i%4===0)rows.push({t:i*dt,y,u});
      y=(18+14*u)*(1-a)+a*y;
    }
    const heating=tau*Math.log((32-(24-half))/(32-(24+half)));
    const cooling=tau*Math.log(((24+half)-18)/((24-half)-18));
    return {rows,heating,cooling,period:heating+cooling};
  }

  const relayFundamental=(A,M=1)=>4*M/(Math.PI*A);
  function clipFundamental(A,M=1) {
    if(A<=M)return 1;
    const a=M/A;
    return 2/Math.PI*(Math.asin(a)+a*Math.sqrt(1-a*a));
  }
  function clipAmplitude(gain,M=1) {
    let lo=M,hi=2*M;
    while(clipFundamental(hi,M)>gain)hi*=2;
    for(let i=0;i<60;i++){
      const mid=(lo+hi)/2;
      if(clipFundamental(mid,M)>gain)lo=mid;else hi=mid;
    }
    return (lo+hi)/2;
  }


  /* 把 z 的降幂多项式齐次换成 z⁻¹，输出序列用零拍前历史。 */
  function discreteResponse(g, input, count) {
    const delay = g.den.length - g.num.length, y = [];
    if (delay < 0) throw new RangeError('a causal discrete model requires a proper transfer function');
    for (let k = 0; k < count; k++) {
      let next = 0;
      for (let j = 0; j < g.num.length && delay + j <= k; j++) next += g.num[j] * input(k - delay - j);
      for (let j = 1; j < g.den.length && j <= k; j++) next -= g.den[j] * y[k - j];
      y.push(next / g.den[0]);
    }
    return y;
  }

  function speedDiscrete(T, tau = .5) {
    if (!(T > 0 && tau > 0)) throw new RangeError('positive sample time and time constant required');
    return tf([-Math.expm1(-T / tau)], [1, -Math.exp(-T / tau)]);
  }

  function sampledMotor(K, T, delayed = false) {
    const open = motorDiscrete(T), loop = gain(K);
    const held = delayed ? tf(open.num, [...open.den, 0]) : open;
    const closed = feedback(series(loop, held));
    const poles = roots(closed.den);
    return { closed, poles, radius: Math.max(...poles.map(p => Math.hypot(p.re, p.im))) };
  }

  function mappedPole(re, im, T) {
    const r = Math.exp(re * T), angle = im * T;
    return { re: r * Math.cos(angle), im: r * Math.sin(angle), r, angle };
  }

  function jury2(a, b) {
    return [1 + a + b, 1 - a + b, 1 - Math.abs(b)];
  }

  function firstOrderDiscrete(T, tau = .5) {
    const q = T / tau;
    return { forward: 1 - q, backward: 1 / (1 + q),
      bilinear: (1 - q / 2) / (1 + q / 2), exact: Math.exp(-q) };
  }

  /* 后向差分测量微分，积分在计算输出前更新。状态存真实执行单位的积分项。 */
  function digitalPidStep(memory, y, ref, T, { kp = 4, ki = 2, kd = 1, tf = .02, limit = Infinity, anti = false } = {}) {
    const e = ref - y, dy = y - memory.y, p = kp * e;
    const d = (tf * memory.d - kd * dy) / (tf + T);
    const trial = memory.I + ki * T * e, raw = p + trial + d;
    const first = Math.max(-limit, Math.min(limit, raw));
    const frozen = anti && (raw - first) * e > 0;
    const I = frozen ? memory.I : trial;
    const u = Math.max(-limit, Math.min(limit, p + I + d));
    return { y, d, I, e, dy, p, trial, raw, frozen, u };
  }

  function digitalMotor({ T = .1, end = 12, target = 1, dt = .006, jitter = 0, ...options } = {}) {
    if (!(T > 0 && end > 0 && dt > 0 && jitter >= 0 && jitter < 1)) throw new RangeError("invalid digital motor timing");
    let t = 0, k = 0, state = { y: 0, v: 0 }, memory = { y: 0, d: 0, I: 0 };
    const rows = [], holds = [], points = [[0, 0]];
    while (t < end - 1e-10) {
      memory = digitalPidStep(memory, state.y, target, T, options);
      const u = memory.u;
      const span = Math.min(end - t, T * (1 + (k % 2 ? -1 : 1) * jitter));
      rows.push({ t, k, v: state.v, ...memory });
      holds.push([t, u]);
      const n = Math.ceil(span / dt), slots = Array.from({ length: n }, (_, j) => span * (j + 1) / n);
      const q = -u / (state.v - u);
      if (q > 0 && q < 1) {
        const turn = -.5 * Math.log(q);
        if (turn < span) slots.push(turn);
      }
      slots.sort((a, b) => a - b).forEach(h => points.push([t + h, motorHold(state, u, h).y]));
      state = motorHold(state, u, span);
      t += span; k++;
    }
    holds.push([end, memory.u]);
    return { rows, holds, points, state };
  }


  /* Delay lines are read in seconds, with an exact split at a fractional grid edge. */
  function heatRun({tau=20,delay=5,modelDelay=5,T=0,end=150,dt=.05,mode='pi',kp=4,ki=kp/20,kd=0,tf=.2,
    phi=Math.exp(-.5),limit=Infinity,anti=false,late=false,load=0,loadTime=80,alpha=1/3,leadTime=2}={}) {
    const stride=T?Math.max(1,Math.ceil(T/dt)):1,h=T?T/stride:dt,cycle=T||h,N=Math.ceil(end/h);
    const pipe=new Float64Array(N+1),history=[],points=[],holds=[];
    const clock=Math.exp(-h/tau),update=(y,x,q=h)=>y+(x-y)*(-Math.expm1(-q/tau));
    let y=0,model=0,modelLate=0,I=0,D=0,oldSense=0,q1=0,q2=0,e1=0,
      u=0,calc=0,queue=0,smoother=0,stopped=false;
    const axis=L=>{
      const n=L/h,whole=Math.floor(n+1e-10);
      return [whole,Math.max(0,n-whole)*h];
    };
    const physical=axis(delay),virtual=axis(modelDelay);
    const flow=(x,k,shift,d)=> {
      const [whole,part]=shift,j=k-whole;
      if(part>1e-10)x=update(x,(j>0?pipe[j-1]:0)+d,part);
      const input=(j>=0?pipe[j]:0)+d;
      return part>1e-10?update(x,input,h-part):clock*x+(1-clock)*input;
    };
    const a=Math.exp(-cycle/tau),b=1-a;
    for(let i=0;i<=N;i++){
      const t=i*h,turn=T?i%stride===0:true;
      if(turn&&i<N){
        const sense=mode==='smith'?model+(y-modelLate):y,e=1-sense;
        if(mode==='direct'){
          calc=phi*q1+(1-phi)*q2+(1-phi)/b*(e-a*e1);
          q2=q1;q1=calc;e1=e;
        }else if(mode==='lead'){
          const beta=alpha*leadTime/(alpha*leadTime+cycle);
          smoother=beta*smoother+(1-beta)*e;
          calc=kp*(e/alpha+(1-1/alpha)*smoother);
        }else {
          D=(tf*D-kd*(sense-oldSense))/(tf+cycle);
          oldSense=sense;
          const trial=I+ki*cycle*e,raw=kp*e+trial+D,clipped=Math.max(-limit,Math.min(limit,raw));
          I=anti&&(raw-clipped)*e>0?I:trial;
          calc=kp*e+I+D;
        }
        const write=Math.max(-limit,Math.min(limit,calc));
        u=T&&late?queue:write;queue=write;
        if(T)holds.push([t,u]);
      }
      pipe[i]=u;
      if(i%Math.max(1,Math.round(.1/h))===0||i===N||i%stride===0&&T)
        history.push({t,y,u,calc,model,modelLate,fix:y-modelLate,sense:mode==='smith'?model+y-modelLate:y});
      points.push([t,y]);
      if(i===N)break;
      y=flow(y,i,physical,t>=loadTime-1e-10?load:0);
      if(mode==='smith'){
        model=clock*model+(1-clock)*u;
        modelLate=flow(modelLate,i,virtual,0);
      }
      if(!Number.isFinite(y)||Math.abs(y)>1e4){stopped=true;break;}
    }
    if(!T)history.forEach(q=>holds.push([q.t,q.u]));
    holds.push([points.at(-1)[0],u]);
    return {points,history,holds,stopped};
  }

  function deadbeatMotor(T,rippleFree,count=12,tau=.5) {
    const g=motorDiscrete(T,tau),[b,c]=g.num,a=Math.exp(-T/tau);
    const u=rippleFree?[1/(b+c),-a/(b+c)]:[1/b,(-a-c/b)/b];
    if(!rippleFree)while(u.length<count)u.push(-c/b*u.at(-1));
    const data=hybrid({T,tau,end:count*T,dt:T/60,control:({k})=>u[k]??0});
    return {...data,commands:u,zero:-c/b,samples:discreteResponse(g,k=>u[k]??0,count+1)};
  }

  const balanceG=9.81,balanceL=.25;
  function balanceGain(rate=2,w=1.5,p=7,q=8) {
    const c=mul([1,2*rate,rate*rate+w*w],mul([1,p],[1,q]));
    const v=c[3]*balanceL/balanceG,x=c[4]*balanceL/balanceG;
    return [balanceG+balanceL*(c[2]+x),balanceL*(c[1]+v),x,v];
  }
  function balancePoly(gain){
    const [a,b,c,d]=gain;
    return [1,b/balanceL-d,(a-balanceG)/balanceL-c,balanceG*d/balanceL,balanceG*c/balanceL];
  }
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const mm=(A,B)=>A.map(a=>B[0].map((_,j)=>a.reduce((s,x,k)=>s+x*B[k][j],0)));
  const identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>+(i===j)));
  function characteristic(A){
    const n=A.length, I=identity(n), poly=[1];let b=I;
    for(let k=1;k<=n;k++){
      const m=mm(A,b),d=-m.reduce((s,x,i)=>s+x[i],0)/k;
      poly.push(d);b=m.map((r,i)=>r.map((v,j)=>v+d*I[i][j]));
    }
    return poly;
  }
  function schur(p) {
    let c=p.slice();
    while(c.length>1){
      const f=c[0],z=c.at(-1),n=c.length-1;
      if(!(Math.abs(z)<Math.abs(f)))return false;
      const den=f*f-z*z;
      c=c.slice(0,n).map((a,i)=>(f*a-z*c[n-i])/den);
    }
    return true;
  }
  function balanceSample(T,gain,late=false){
    const a=Math.sqrt(balanceG/balanceL),ch=Math.cosh(a*T),sh=Math.sinh(a*T);
    const A=[[ch,sh/a,0,0],[a*sh,ch,0,0],[0,0,1,T],[0,0,0,1]];
    const B=[(1-ch)/balanceG,-a*sh/balanceG,T*T/2,T];
    const M=late?[...A.map((row,i)=>[...row,B[i]]),[...gain,0]]:A.map((r,i)=>r.map((x,j)=>x+B[i]*gain[j]));
    return characteristic(M);
  }
  function matrixRank(rows){
    const a=rows.map(r=>r.slice());let rank=0;
    for(let j=0;j<a[0].length&&rank<a.length;j++){
      let m=rank;
      for(let i=rank+1;i<a.length;i++)if(Math.abs(a[i][j])>Math.abs(a[m][j]))m=i;
      if(Math.abs(a[m][j])<1e-8)continue;
      [a[rank],a[m]]=[a[m],a[rank]];
      for(let i=rank+1;i<a.length;i++){
        const f=a[i][j]/a[rank][j];
        for(let l=j;l<a[i].length;l++)a[i][l]-=f*a[rank][l];
      }
      rank++;
    }
    return rank;
  }
  function balanceRanks(sensors=[0,2]){
    const A=[[0,1,0,0],[balanceG/balanceL,0,0,0],[0,0,0,1],[0,0,0,0]],B=[[0],[-1/balanceL],[0],[1]];
    let o=[],c=[],power=identity(4);
    for(let i=0;i<4;i++){o.push(...sensors.map(k=>power[k]));c.push(mm(power,B).map(r=>r[0]));power=mm(power,A);}
    return {control:matrixRank(c),observe:matrixRank(o)};
  }
  function balanceRun({gain=balanceGain(),angle=5,T=0,late=false,limit=Infinity,end=8,dt=.002,
    target=0,push=0,pushAt=.2,noise=0,observer=0,linear=false}={}) {
    const n=T?Math.ceil(T/dt):1,h=T?T/n:dt,N=Math.ceil(end/h);
    let s=[angle*Math.PI/180,0,0,0],g=[0,0,0,0],u=0,old=0,fallen=null;
    const frames=[],aOutput=(x,ref)=>gain[0]*x[0]+gain[1]*x[1]+gain[2]*(x[2]-ref)+gain[3]*x[3];
    let peakX=0,peakA=0;
    for(let i=0;i<=N;i++){
      const t=i*h,ref=t>=.4?target:0;
      if(i%n===0){
        const command=aOutput(s,ref),limited=Math.max(-limit,Math.min(limit,command));
        u=T&&late?old:limited;old=limited;
      }
      peakX=Math.max(peakX,Math.abs(s[2]));
      peakA=Math.max(peakA,Math.abs(u));
      if(i%Math.max(1,Math.floor(.012/h))===0||i===N||Math.abs(s[0])>1.4)frames.push({t,s:s.slice(),g:g.slice(),u,ref});
      if(Math.abs(s[0])>1.4){fallen=t;break;}
      if(i===N)break;
      const external=t>=pushAt&&t<pushAt+.12?push:0,a=u+external;
      const w=s[1],v=s[3],a1=(balanceG*(linear?s[0]:Math.sin(s[0]))-a*(linear?1:Math.cos(s[0])))/balanceL;
      const mid=s[0]+h*w/2;
      const q=(balanceG*(linear?mid:Math.sin(mid))-a*(linear?1:Math.cos(mid)))/balanceL;
      if(observer){
        const e0=s[0]+noise*Math.sin(140*t)-g[0],e1=s[2]+noise*Math.cos(160*t)-g[2],p=observer;
        g=[g[0]+h*(g[1]+2*p*e0),g[1]+h*((balanceG*g[0]-a)/balanceL+(p*p+balanceG/balanceL)*e0),
          g[2]+h*(g[3]+2*p*e1),g[3]+h*(a+p*p*e1)];
      }
      s=[s[0]+h*(w+h*a1/2),w+h*q,s[2]+h*(v+h*a/2),v+h*a];
    }
    return {frames,fallen,peakX,peakA,state:s};
  }

  /* Aberth simultaneous roots for the moderate-order delay polynomials used in the lab. */
  function allPoles(p){
    const n=p.length-1;
    if(n<=3)return roots(p);
    const c=p.map(x=>x/p[0]),R=1.15*Math.max(.2,...c.slice(1).map((v,j)=>Math.abs(v)**(1/(j+1))));
    let z=Array.from({length:n},(_,j)=>({re:R*Math.cos((j+.25)*tauCircle/n),im:R*Math.sin((j+.25)*tauCircle/n)}));
    for(let pass=0;pass<110;pass++){
      let largest=0;
      z=z.map((a,i)=>{
        let x=1,y=0,u=0,v=0;
        for(let j=1;j<=n;j++){
          [u,v]=[u*a.re-v*a.im+x,u*a.im+v*a.re+y];
          [x,y]=[x*a.re-y*a.im+c[j],x*a.im+y*a.re];
        }
        let sr=0,si=0;
        for(let j=0;j<n;j++)if(j!==i){
          const dr=a.re-z[j].re,di=a.im-z[j].im,rr=dr*dr+di*di||1e-30;
          sr+=dr/rr;si-=di/rr;
        }
        const dr=u-x*sr+y*si,di=v-x*si-y*sr,ss=dr*dr+di*di;
        if(ss<1e-100)return a;
        const re=(x*dr+y*di)/ss,im=(y*dr-x*di)/ss;
        largest=Math.max(largest,Math.hypot(re,im));
        return {re:a.re-re,im:a.im-im};
      });
      if(largest<2e-10)break;
    }
    return z;
  }

  return { heatRun, deadbeatMotor, balanceGain, balancePoly, balanceSample, balanceRanks, balanceRun, schur, allPoles, discreteResponse, speedDiscrete, sampledMotor, mappedPole, jury2, firstOrderDiscrete, digitalPidStep, digitalMotor, nonlinearity, nonlinearMotor, thermostat, relayFundamental, clipFundamental, clipAmplitude, leadDesign, lagFilter, cascade, pidMotor, heater, zn, complexHeight, equalFrame, evalAt, logGrid, db, sweep, frequencyPoint, margins, rootLocus, nyquist, nyquistPlot, delayMotor, bode, diagram, routh, pi, closedPaths, responseMetrics, add, mul, roots, tf, gain, series, parallel, feedback, frequency, motor, response, step, ramp,
    decay, mode, firstOrder, motorHold, motorDiscrete, hybrid, staircase, plot, block, plane };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Ctl;
