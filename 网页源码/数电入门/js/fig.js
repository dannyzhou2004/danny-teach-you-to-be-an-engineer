/* 本课程内部复用的小图：位格表、4 位补码表盘、编码盘、按位表示的小工具。
   习题和正文交互图都用它。 */
var SD = (function () {
  const C = U.C;
  const bin = (v, n) => ((v >>> 0) & ((1 << n) - 1)).toString(2).padStart(n, '0');
  const hex = (v, n) => '0x' + ((v >>> 0) & ((1 << (n || 8)) - 1)).toString(16).toUpperCase().padStart(Math.ceil((n || 8) / 4), '0');
  const gray = v => v ^ (v >> 1);
  const signed = (u, n) => u >= (1 << (n - 1)) ? u - (1 << n) : u;
  const ones = v => bin(v, 16).split('1').length - 1;
  /* 并列列举：中文用顿号，英、德用逗号 */
  const list = a => a.join(I18N.lang === 'zh' ? '、' : ', ');

  const css = document.createElement('style');
  css.textContent = `.sd-bt{font-variant-numeric:tabular-nums;margin:6px 0}
  .sd-bt th{font-weight:600;font-size:13px}
  .sd-bt td,.sd-bt th{padding:4px 9px}
  .sd-bt .sd-rl{text-align:right;white-space:nowrap;font-weight:600}
  .sd-bt .sd-rr{text-align:left;white-space:nowrap;color:var(--mut)}
  .sd-bt td.sd-on{background:color-mix(in srgb,var(--gold) 34%,transparent);font-weight:800}
  .sd-bt tr.sd-hide td{visibility:hidden}
  .sd-bt tr.sd-hide td.sd-rl{visibility:visible;color:var(--mut)}
  .sd-bits{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
  .sd-bits button{width:46px;min-height:58px;border:2px solid var(--ink);border-radius:8px;background:var(--bg);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font:inherit;line-height:1.2;padding:2px}
  .sd-bits button b{font-size:22px}
  .sd-bits button small{font-size:11.5px;color:var(--mut)}
  .sd-bits button[aria-pressed=true]{background:var(--red);border-color:var(--red);color:#fff}
  .sd-bits button[aria-pressed=true] small{color:#fff}
  .sd-bits .sd-gap{width:8px}
  @media(max-width:600px){.sd-bits{gap:3px}.sd-bits button{width:36px}.sd-bits .sd-gap{width:3px}.sd-bt td,.sd-bt th{padding:3px 5px}}`;
  document.head.appendChild(css);

  /* 位格表。o: { head: ['128', …], rows: [{ l: '名称', b: '10110010' 或数组, r: '右侧说明' }], hidden: [行号] }
     返回 { hl(行号数组, 列号数组), show(行号数组) } —— show 之外、写在 hidden 里的行先不露出来 */
  function bitTable(el, o) {
    const n = o.head.length;
    el.innerHTML = `<div class="scroll"><table class="tt1 sd-bt"><thead><tr><th></th>${o.head.map(h => `<th>${KIT.sub($t(String(h)))}</th>`).join('')}${o.rows.some(r => r.r) ? '<th></th>' : ''}</tr></thead><tbody>${o.rows.map((r, i) => `<tr data-r="${i}"><td class="sd-rl">${KIT.sub($t(r.l || ''))}</td>${String(Array.isArray(r.b) ? r.b.join('') : r.b).padStart(n, ' ').split('').map(c => `<td>${c === ' ' ? '' : c}</td>`).join('')}${o.rows.some(q => q.r) ? `<td class="sd-rr">${KIT.sub($t(r.r || ''))}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
    const rows = [...el.querySelectorAll('tbody tr')];
    const api = {
      hl(rs, cs) { rows.forEach((tr, i) => [...tr.children].slice(1, n + 1).forEach((td, j) => td.classList.toggle('sd-on', (rs == null || rs.includes(i)) && (cs == null ? rs != null : cs.includes(j))))); return api; },
      show(rs) { rows.forEach((tr, i) => tr.classList.toggle('sd-hide', (o.hidden || []).includes(i) && !rs.includes(i))); return api; }
    };
    api.show([]);
    return api;
  }

  /* 4 位表盘：16 个位置。o: { from, to, steps, dir: 1 顺时针 / -1 逆时针, pos: 指针现在的位置（可为小数）, hl: [位置] } */
  function wheel(ctx, box, o) {
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, R = Math.min(box.w, box.h) / 2 - 6, r1 = R * 0.62, small = R < 130;
    const ang = k => -Math.PI / 2 + k * Math.PI / 8, P = (k, r) => [cx + r * Math.cos(ang(k)), cy + r * Math.sin(ang(k))];
    ctx.save();
    for (let k = 0; k < 16; k++) {
      const neg = k >= 8;
      ctx.beginPath(); ctx.arc(cx, cy, R, ang(k - 0.5), ang(k + 0.5)); ctx.arc(cx, cy, r1, ang(k + 0.5), ang(k - 0.5), true); ctx.closePath();
      ctx.fillStyle = neg ? C.blue : C.red; ctx.globalAlpha = (o.hl || []).includes(k) ? 0.34 : 0.08; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
      const a = P(k, (R + r1) / 2), s = P(k, R * 1.0), inner = P(k, r1 - (small ? 11 : 15));
      U.text(ctx, bin(k, 4), a[0], a[1], C.ink, 'center', small ? 10 : 12.5, 700);
      U.text(ctx, String(signed(k, 4)).replace('-', '−'), inner[0], inner[1], neg ? C.blue : C.red, 'center', small ? 11 : 13, 800);
    }
    /* 溢出分界线：+7 和 −8 之间 */
    const a = P(7.5, r1), b = P(7.5, R + 5); ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    if (o.from != null) {
      const rr = r1 - (small ? 26 : 34), d = o.dir || 1, prog = o.prog == null ? o.steps : Math.min(o.steps, o.prog), end = o.from + d * prog;
      if (prog > 0.02) {
        ctx.strokeStyle = C.gold; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx, cy, rr, ang(o.from), ang(end), d < 0); ctx.stroke();
        const q = P(end, rr), t = ang(end) + d * Math.PI / 2;
        ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(q[0] + 8 * Math.cos(t), q[1] + 8 * Math.sin(t)); ctx.lineTo(q[0] + 7 * Math.cos(t + 2.5), q[1] + 7 * Math.sin(t + 2.5)); ctx.lineTo(q[0] + 7 * Math.cos(t - 2.5), q[1] + 7 * Math.sin(t - 2.5)); ctx.closePath(); ctx.fill();
      }
      const s0 = P(o.from, rr), h = P(end, r1 - 3);
      ctx.fillStyle = C.mut; ctx.beginPath(); ctx.arc(s0[0], s0[1], 4, 0, 7); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(h[0], h[1]); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  /* 编码盘（俯视）。o: { bits, gray, angle: 传感器下方的位置（单位：格）, hl: [轨道号，0 = 最低位] } 内圈是最高位 */
  function disk(ctx, box, o) {
    const n = o.bits, N = 1 << n, cx = box.x + box.w / 2, cy = box.y + box.h / 2, R = Math.min(box.w, box.h) / 2 - 14, r0 = R * 0.24, tw = (R - r0) / n;
    const a0 = -Math.PI / 2, rot = (o.angle || 0) * 2 * Math.PI / N;
    ctx.save();
    for (let b = 0; b < n; b++) {                     /* b = 位号，0 = 最低位（最外圈） */
      const ri = r0 + tw * (n - 1 - b), ro = ri + tw - 1.5;
      for (let k = 0; k < N; k++) {
        const code = o.gray ? gray(k) : k, on = code >> b & 1;
        const s = a0 + k * 2 * Math.PI / N - rot, e = s + 2 * Math.PI / N;
        ctx.beginPath(); ctx.arc(cx, cy, ro, s, e); ctx.arc(cx, cy, ri, e, s, true); ctx.closePath();
        ctx.fillStyle = on ? C.ink : C.panel; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 0.6; ctx.stroke();
      }
      if ((o.hl || []).includes(b)) { ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, ro, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, ri, 0, 7); ctx.stroke(); }
    }
    if (N <= 16) for (let k = 0; k < N; k++) { const a = a0 + (k + 0.5) * 2 * Math.PI / N - rot; U.text(ctx, String(k), cx + (R + 10) * Math.cos(a), cy + (R + 10) * Math.sin(a), C.mut, 'center', 12, 700); }
    ctx.strokeStyle = C.red; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy - R - 2); ctx.lineTo(cx, cy - r0 + 4); ctx.stroke();
    ctx.restore();
  }

  /* 普通小表格。head、rows 是字符串数组；返回 { hl(行号或行号数组), set(rows) } */
  function table(el, head, rows) {
    const draw = r => { el.innerHTML = `<div class="scroll"><table class="tt1 sd-bt"><thead><tr>${head.map(h => `<th>${KIT.sub($t(String(h)))}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(c => `<td>${KIT.sub($t(String(c)))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
    draw(rows);
    const api = { set(r) { draw(r); return api; }, hl(i) { const s = i == null ? [] : [].concat(i); el.querySelectorAll('tbody tr').forEach((tr, k) => [...tr.children].forEach(td => td.classList.toggle('sd-on', s.includes(k)))); return api; } };
    return api;
  }

  /* 时序图：data 是每一行按时间格排好的值。wave.show(n) 只画前 n 格，用来单步执行和让解答一步一步往右画 */
  function wave(el, rows, data, n, o) {
    const N = n || Math.max(...Object.values(data).map(a => a.length));
    const W = U.wave(el, Object.assign({ rows, n: N }, o));
    const api = {
      N, W, data,
      show(k) { W.clear(); for (let i = 0; i < Math.min(k, N); i++) { const v = {}; rows.forEach(r => { const a = data[r.k]; if (a && a[i] !== undefined) v[r.k] = a[i]; }); W.push(v); } return api; },
      set(d) { data = api.data = d; return api; }
    };
    return api;
  }
  /* 习题里的时序图：upto[i] 是解答第 i 步画到第几格；-1（还没开始）时画 upto0 格 */
  function waveFig(el, rows, data, upto, upto0) {
    const w = wave(el, rows, data);
    w.show(upto0 || 0);
    return { step: i => w.show(i < 0 ? upto0 || 0 : upto[Math.min(i, upto.length - 1)]) };
  }
  /* 单步时钟按钮：onStep() 走一步，onReset() 从头来 */
  function stepper(el, onStep, onReset, label) {
    el.classList.add('chips');
    el.innerHTML = `<button type="button" data-s="1">${$t(label || '下一步 ▶')}</button><button type="button" data-s="4">${$t('连走 4 步')}</button><button type="button" data-s="0">${$t('复位')}</button>`;
    el.addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (!b) return; const k = +b.dataset.s; if (!k) onReset(); else for (let i = 0; i < k; i++) onStep(); });
  }

  return { bin, hex, gray, signed, ones, list, bitTable, wheel, disk, table, wave, waveFig, stepper };
})();
