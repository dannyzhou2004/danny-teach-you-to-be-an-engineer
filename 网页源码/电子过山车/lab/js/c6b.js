/* 第 6 章第一张图（讲义 6.1）：判断反馈组态。点选"取样"和"比较"，电路图跟着变，并显示组态、它稳住什么、对输入/输出电阻的影响。
   "输出短路法"按钮：把负载短路（u_O = 0），看反馈还在不在——消失 = 电压反馈，还在 = 电流反馈。 */
(function () {
  const box = document.getElementById('w6b'); if (!box) return;
  const st = { samp: 'v', cmp: 'ser', short: false };
  const INFO = {
    'v-ser': { name: $t('电压串联负反馈'), keep: $t('稳住输出电压 u_O'), ri: $t('增大（≈ ×(1+AF)）'), ro: $t('减小（≈ ÷(1+AF)）'), gain: 'A_uf = u_O/u_I ≈ 1/F = 1 + R_f/R_1', eg: $t('同相放大器、电压跟随器；传感器缓冲、ADC 驱动') },
    'v-sh': { name: $t('电压并联负反馈'), keep: $t('稳住输出电压 u_O'), ri: $t('减小（输入端成了“虚地”）'), ro: $t('减小'), gain: 'A_r = u_O/i_I ≈ −R_f', eg: $t('反相放大器；光电二极管的电流→电压转换（跨阻放大器）') },
    'i-ser': { name: $t('电流串联负反馈'), keep: $t('稳住输出电流 i_O'), ri: $t('增大'), ro: $t('增大（像电流源）'), gain: 'A_g = i_O/u_I ≈ 1/R_S', eg: $t('电压控制电流源：LED 恒流驱动、4–20 mA 变送器；分压偏置里的 R_e') },
    'i-sh': { name: $t('电流并联负反馈'), keep: $t('稳住输出电流 i_O'), ri: $t('减小'), ro: $t('增大'), gain: 'A_i = i_O/i_I ≈ −(1 + R_f/R_S)', eg: $t('电流放大器、电流镜式驱动') }
  };
  box.insertAdjacentHTML('beforeend',
    $t(`<div class="chips" id="k6b1" role="group" aria-label="取样"><span class="cap" style="align-self:center;min-width:5.5em">输出端取样：</span><button data-k="samp" data-v="v">并在输出上（取电压）</button><button data-k="samp" data-v="i">串在负载回路里（取电流）</button></div><div class="chips" id="k6b2" role="group" aria-label="比较"><span class="cap" style="align-self:center;min-width:5.5em">输入端比较：</span><button data-k="cmp" data-v="ser">信号进 +，反馈回 −（串联）</button><button data-k="cmp" data-v="sh">信号和反馈进同一个点（并联）</button></div><div class="chips"><button data-k="short" id="b6bs">输出短路法：令 u_O = 0</button></div><style>.fbt{border-collapse:collapse;width:100%;margin:6px 0 12px;font-size:16px}.fbt th,.fbt td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}.fbt th{color:var(--mut);font-weight:600;white-space:nowrap;width:7em}.fbt b{color:var(--claret);font-size:18px}</style><div class="g2"><div class="sch"><svg id="s6b" viewBox="0 0 620 300" role="img" aria-label="反馈组态电路图"></svg></div><div><div id="r6b"></div><div class="take" id="t6b"></div></div></div>`));
  box.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; if (b.dataset.k === 'short') st.short = !st.short; else { st[b.dataset.k] = b.dataset.v; st.short = false; } draw(); });
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim() || '#333';
  function draw() {
    box.querySelectorAll('button[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'short' ? String(st.short) : String(st[b.dataset.k] === b.dataset.v)));
    const ink = 'currentColor', claret = col('--claret') || '#990f3d', teal = col('--teal') || '#0d7680', mut = col('--mut') || '#777';
    const ser = st.cmp === 'ser', vs = st.samp === 'v';
    const fbAlive = !(st.short && vs);   // 电压取样时把输出短路，反馈网络两端都是 0，反馈消失
    const fbc = fbAlive ? teal : mut, fbd = fbAlive ? '' : ' stroke-dasharray="6 6"';
    const L = (pts, c = ink, w = 2.2, extra = '') => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}"${extra}/>`;
    const T = (x, y, t, c = ink, a = 'middle', s = 15, wgt = 600) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${s}" font-weight="${wgt}">${t}</text>`;
    const gnd = (x, y) => L([[x, y], [x, y + 8]]) + L([[x - 12, y + 8], [x + 12, y + 8]]) + L([[x - 7, y + 13], [x + 7, y + 13]]) + L([[x - 3, y + 18], [x + 3, y + 18]]);
    const res = (x1, y1, x2, y2, lab, c = ink) => { const hor = y1 === y2; const r = hor ? `<rect x="${(x1 + x2) / 2 - 22}" y="${y1 - 8}" width="44" height="16" fill="none" stroke="${c}" stroke-width="2.2"/>` : `<rect x="${x1 - 8}" y="${(y1 + y2) / 2 - 22}" width="16" height="44" fill="none" stroke="${c}" stroke-width="2.2"/>`;
      return (hor ? L([[x1, y1], [(x1 + x2) / 2 - 22, y1]], c) + L([[(x1 + x2) / 2 + 22, y1], [x2, y2]], c) : L([[x1, y1], [x1, (y1 + y2) / 2 - 22]], c) + L([[x1, (y1 + y2) / 2 + 22], [x2, y2]], c)) + r + (lab ? T(hor ? (x1 + x2) / 2 : x1 + 16, hor ? y1 - 14 : (y1 + y2) / 2 + 5, lab, c, hor ? 'middle' : 'start', 14) : ''); };
    const dot = (x, y, c = ink) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
    const pol = (x, y, p, c) => T(x, y, p ? '⊕' : '⊖', c, 'middle', 17, 800);
    let g = '';
    // 放大器
    g += `<polygon points="250,80 250,180 350,130" fill="none" stroke="${ink}" stroke-width="2.4"/>` + T(285, 136, 'A', ink, 'middle', 20, 800) + T(262, 112, '+', ink, 'middle', 16) + T(262, 160, '−', ink, 'middle', 18);
    // 信号源
    const sy = ser ? 105 : 155;
    g += `<circle cx="50" cy="${sy + 50}" r="18" fill="none" stroke="${ink}" stroke-width="2.2"/>` + T(50, sy + 56, '~', ink, 'middle', 20, 800) + T(50, sy + 92, 'u_I', ink) + gnd(50, sy + 68);
    g += L([[50, sy + 32], [50, sy], [ser ? 90 : 90, sy]]) + res(90, sy, 160, sy, ser ? '' : 'R_1') + L([[160, sy], [250, sy]]);
    if (!ser) g += L([[230, 105], [250, 105]]) + L([[230, 105], [230, 118]]) + gnd(230, 118);   // 并联：+ 端接地
    g += dot(ser ? 200 : 200, sy);
    // 输出与负载
    g += L([[350, 130], [460, 130]]) + dot(420, 130) + T(470, 120, 'u_O', claret, 'start', 15, 800);
    if (vs) g += res(460, 130, 460, 250, 'R_L') + gnd(460, 250);
    else g += res(460, 130, 460, 200, 'R_L') + dot(460, 200) + res(460, 200, 460, 262, 'R_S', teal) + gnd(460, 262) + T(476, 285, $t('取样电阻'), teal, 'start', 12, 600);
    if (st.short) g += L([[468, 130], [530, 130], [530, vs ? 250 : 200], [468, vs ? 250 : 200]], claret, 3) + T(536, vs ? 196 : 170, $t('短路线'), claret, 'start', 13, 800);
    // 反馈网络 F
    const sx = vs ? 420 : 460, syy = vs ? 130 : 200;
    g += L([[sx, syy], [sx === 420 ? 420 : 440, syy === 130 ? 130 : 200]], fbc, 2.6, fbd);
    g += L(vs ? [[420, 130], [420, 245], [360, 245]] : [[460, 200], [420, 200], [420, 245], [360, 245]], fbc, 2.6, fbd);
    g += `<rect x="290" y="228" width="70" height="34" rx="4" fill="none" stroke="${fbc}" stroke-width="2.4"${fbd}/>` + T(325, 251, 'F', fbc, 'middle', 18, 800);
    g += L([[290, 245], [200, 245], [200, 155], [250, 155]], fbc, 2.6, fbd) + dot(200, 155, fbc);
    g += T(325, 285, vs ? $t('反馈网络 F：取自输出电压') : $t('反馈网络 F：取自 R_S 上的电压 ∝ i_O'), fbc, 'middle', 12, 600);
    // 瞬时极性
    const inP = true, outP = ser;   // 串联：信号进 +，输出同相；并联：信号进 −，输出反相
    g += pol(ser ? 230 : 182, sy - 12, inP, claret) + pol(392, 120, outP, claret) + (fbAlive ? pol(215, 172, outP, teal) : '');
    document.getElementById('s6b').innerHTML = g;
    const k = (vs ? 'v' : 'i') + '-' + (ser ? 'ser' : 'sh'), I = INFO[k];
    document.getElementById('r6b').innerHTML = `<table class="fbt">${[[$t('组态'), '<b>' + I.name + '</b>'], [$t('它稳住什么'), I.keep], [$t('输入电阻'), I.ri], [$t('输出电阻'), I.ro], [$t('深度负反馈时'), I.gain]].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>`;
    document.getElementById('t6b').innerHTML = $t`${(st.short
      ? (vs ? $t('<b>输出短路后反馈消失了</b>（F 两端都是 0 V）→ 反馈量正比于输出<b>电压</b>，是电压反馈。')
            : $t('<b>输出短路后反馈还在</b>：负载短了，电流照样流过 R_S，F 照样取到信号 → 反馈量正比于输出<b>电流</b>，是电流反馈。'))
      : (ser ? $t('<b>串联</b>：信号和反馈接在放大器两个不同的输入端，在输入回路里以<b>电压</b>相减（u_ID = u_I − u_F）。')
             : $t('<b>并联</b>：信号和反馈接在同一个节点，以<b>电流</b>相减（i_ID = i_I − i_F）。')))}<br>瞬时极性（⊕⊖）：反馈回到输入端时和原来的变化方向相反，削弱了净输入 → <b>负反馈</b>。<br>工程里：${I.eg}。`;
  }
  draw();
})();
