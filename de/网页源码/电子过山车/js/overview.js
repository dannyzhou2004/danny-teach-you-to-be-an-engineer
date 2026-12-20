/* 总览：先在一张简单电路图里看元件"干什么"，再钻进元件外壳，沉到微观晶体里。
   电路图画在一块竖直的画布上，元件符号正好落在世界原点——晶体也在原点，所以"钻进去"是连续的。 */
(function () {
  const PX = 0.01; // 画布 1 像素 = 0.01 世界单位
  window.Overview = function (ctx, W, chapter) {
    const kind = chapter >= 4 ? 'ce' : chapter === 3 ? 'mos' : chapter === 2 ? 'bjt' : 'diode';
    const g = new THREE.Group(); ctx.scene.add(g); g.visible = false;
    const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1000;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const planeM = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), planeM); g.add(plane);
    const SYM = kind === 'diode' ? [800, 250] : [790, 520];          // 元件符号在画布上的像素位置
    plane.position.set((800 - SYM[0]) * PX, (SYM[1] - 500) * PX, kind !== 'diode' ? -0.95 : -0.5); // 让符号落在 (0,0,-0.5)
    /* 电路章：电路图平铺在板子上，和 3D 电路板的摆放一一对齐（1 像素 = 0.01 格，画布中心 = 板子原点） */
    if (kind === 'ce') { cv.width = 1900; plane.geometry.dispose(); plane.geometry = new THREE.PlaneGeometry(19, 10); plane.rotation.x = -Math.PI / 2; plane.position.set(0, 0.03, 0); }
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

    /* ---------- 元件外壳（3D） ---------- */
    const pkg = new THREE.Group(); g.add(pkg);
    const shellM = new THREE.MeshStandardMaterial({ color: 0x1c1c1f, roughness: 0.45, transparent: true });
    const metalM = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.3, metalness: 0.8, transparent: true });
    const bandM = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.4, transparent: true });
    if (kind === 'diode') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.7, 32), shellM); body.rotation.z = Math.PI / 2; pkg.add(body);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 32), bandM); band.rotation.z = Math.PI / 2; band.position.x = 0.62; pkg.add(band);
      [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.6, 10), metalM); l.rotation.z = Math.PI / 2; l.position.x = s * 1.6; pkg.add(l); });
    } else {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.1, 40, 1, false, Math.PI / 2, Math.PI), shellM); body.position.z = 0.05; pkg.add(body);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.1), shellM); face.position.z = 0.05; pkg.add(face);
      [-0.55, 0, 0.55].forEach(x => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.6, 0.04), metalM); l.position.set(x, -1.35, -0.1); pkg.add(l); });
    }
    const pkgMats = [shellM, metalM, bandM];
    const setPkg = a => { pkg.visible = a > 0.01; pkgMats.forEach(m => { m.opacity = a; m.depthWrite = a > 0.95; }); };
    const lab = (id, t, cls) => ctx.label(id, t, cls);
    if (kind === 'diode') { lab('ovA', 'Anode A → innen am p-Gebiet', ''); lab('ovK', 'Kathode K (silberner Ring) → am n-Gebiet', ''); lab('ovPkg', 'Diode: schwarzes Gehäuse + zwei Anschlüsse', 'axis'); }
    else if (kind === 'mos') { lab('ovE', 'S Source', ''); lab('ovB', 'G Gate', ''); lab('ovC', 'D Drain', ''); lab('ovPkg', 'MOSFET: schwarzes Gehäuse + drei Anschlüsse', 'axis'); }
    else { lab('ovE', 'E Emitter', ''); lab('ovB', 'B Basis', ''); lab('ovC', 'C Kollektor', ''); lab('ovPkg', 'Bipolartransistor: schwarzes Gehäuse + drei Anschlüsse', 'axis'); }
    const ovLabels = kind === 'diode' ? ['ovA', 'ovK', 'ovPkg'] : ['ovE', 'ovB', 'ovC', 'ovPkg'];

    /* ---------- 画布：电路图 ---------- */
    const OV = { kind, state: null, t: 0, ph: 0, labels: ovLabels };
    OV.cam = kind === 'ce' ? { target: [-1.6, 0, 1.0], r: 24, th: 0, ph: 1.3 } : kind === 'diode' ? { target: [-2.2, -2.7, -0.5], r: 18, th: 0, ph: 0.02 } : { target: [-1.3, -0.5, -0.95], r: 19.5, th: 0, ph: 0.02 };
    function pal() { const d = ctx.skin === 'doc'; return { bg: d ? '#0b1020' : '#fffdf8', ink: d ? '#e8f0ff' : '#1d1b19', mut: d ? '#8f9bb5' : '#7a7068', cur: '#e07a1f', red: '#d92d20', blue: '#1e3a8a', glow: '#ffd24a', grid: d ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.035)' }; }
    let c, P;
    const line = (pts, w) => { c.lineWidth = w || 6; c.strokeStyle = P.ink; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
    /* 画字的同时记下"能点"的位置：电路图上的术语也能点开解释 */
    let hits = [];
    const text = (s, x, y, o = {}) => {
      c.font = `${o.w || 700} ${o.s || 30}px "Noto Sans SC",sans-serif`; c.fillStyle = o.c || P.ink; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
      const id = window.Gloss && s.length <= 12 && Gloss.idOf(s); if (id != null && id !== false) { const w = c.measureText(s).width, x0 = o.a === 'left' ? x : o.a === 'right' ? x - w : x - w / 2; hits.push({ id, x: x0, y: y - (o.s || 30) * 0.6, w, h: (o.s || 30) * 1.2, s }); }
    };
    function battery(x, y, plusTop, name) {
      c.fillStyle = P.bg; c.fillRect(x - 50, y - 26, 100, 52);
      const yl = plusTop ? y - 14 : y + 14, ys = plusTop ? y + 14 : y - 14;
      c.lineCap = 'butt'; c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 48, yl); c.lineTo(x + 48, yl); c.stroke();
      c.lineWidth = 14; c.beginPath(); c.moveTo(x - 24, ys); c.lineTo(x + 24, ys); c.stroke();
      text('+', x + 72, yl, { c: P.red, s: 44, w: 800 }); text('−', x + 72, ys, { c: P.blue, s: 44, w: 800 });
      if (name) text(name, x - 70, y, { a: 'right', s: 30 });
    }
    function lamp(x, y, on, k) {
      if (on && k > 0) { const gr = c.createRadialGradient(x, y, 10, x, y, 120); gr.addColorStop(0, `rgba(255,214,74,${0.95 * k})`); gr.addColorStop(1, 'rgba(255,214,74,0)'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, 120, 0, 7); c.fill(); }
      c.fillStyle = on && k > 0.5 ? '#ffe27a' : P.bg; c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x - 28, y - 28); c.lineTo(x + 28, y + 28); c.moveTo(x + 28, y - 28); c.lineTo(x - 28, y + 28); c.stroke();
    }
    function meter(x, y, val, side) {
      c.fillStyle = P.bg; c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 32, 0, 7); c.fill(); c.stroke(); text('A', x, y + 1, { s: 34, w: 800 });
      const tw = 230, bx = side === 'left' ? x - 50 - tw : side === 'below' ? x - tw / 2 : x + 50, by = side === 'below' ? y + 50 : y - 30;
      c.fillStyle = '#16200f'; c.fillRect(bx, by, tw, 60); text(val, bx + tw / 2, by + 31, { c: '#bfe3a8', s: 32, w: 800 });
    }
    function resistor(x1, x2, y) { c.fillStyle = P.bg; c.strokeStyle = P.ink; c.lineWidth = 6; c.fillRect(x1, y - 20, x2 - x1, 40); c.strokeRect(x1, y - 20, x2 - x1, 40); }
    /* 电流箭头：沿折线移动，跳过元件附近 */
    function chevrons(path, on, size, spacing, skip, I) {
      const v = Math.min(160, 85 * Math.sqrt((I || 1e-3) / 1e-3));   // 像素/秒，∝ √I
      if (!on) return;
      const seg = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); tot += d; }
      c.fillStyle = P.cur;
      for (let s = (OV.ph * v) % spacing; s < tot; s += spacing) {
        let r = s, i = 0; while (i < seg.length - 1 && r > seg[i]) { r -= seg[i]; i++; }
        const a = path[i], b = path[i + 1], f = r / seg[i], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        if ((skip || []).some(p => Math.hypot(p[0] - x, p[1] - y) < p[2])) continue;
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(size, 0); c.lineTo(-size * 0.8, -size * 0.8); c.lineTo(-size * 0.8, size * 0.8); c.closePath(); c.fill(); c.restore();
      }
    }
    function legend(x, y) { c.fillStyle = P.cur; c.beginPath(); c.moveTo(x + 22, y); c.lineTo(x, y - 13); c.lineTo(x, y + 13); c.fill(); text('= Stromrichtung (von Batterie + im Kreis zurück zu −)', x + 40, y, { a: 'left', s: 28, w: 600, c: P.mut }); }

    function drawDiode(st) {
      const fwd = st.fwd, on = fwd;
      text(fwd ? 'Vorwärtsbetrieb: Batterie + → Anode' : 'Sperrbetrieb: Batterie + → Kathode', 800, 70, { s: 44, w: 800, c: fwd ? '#0f766e' : P.red });
      line([[300, 460], [300, 250], [740, 250]]); line([[860, 250], [1300, 250], [1300, 460]]); line([[1300, 540], [1300, 750], [832, 750]]); line([[768, 750], [300, 750], [300, 540]]);
      // 二极管符号
      c.fillStyle = P.ink; c.beginPath(); c.moveTo(745, 205); c.lineTo(745, 295); c.lineTo(840, 250); c.closePath(); c.fill();
      c.lineWidth = 10; c.strokeStyle = P.ink; c.beginPath(); c.moveTo(845, 200); c.lineTo(845, 300); c.stroke(); line([[740, 250], [745, 250]]); line([[845, 250], [860, 250]]);
      text('Diode', 795, 160, { s: 34, w: 800 });
      text('Anode A', 720, 330, { s: 26, w: 700, c: P.mut }); text('Kathode K', 880, 330, { s: 26, w: 700, c: P.mut });
      text('Die Spitze zeigt in Durchlassrichtung', 800, 380, { s: 28, w: 700, c: '#0f766e' });
      battery(300, 500, fwd, 'Batterie'); lamp(1300, 500, on, st.k); text('Glühlampe', 1360, 500, { a: 'left', s: 30 });
      meter(800, 750, on ? 'I = 12 mA' : 'I ≈ 0', 'below');
      chevrons([[300, 460], [300, 250], [1300, 250], [1300, 750], [300, 750], [300, 540]], on, 15, 70, [[800, 250, 70], [1300, 500, 60], [800, 750, 50]], 12e-3);
      if (!fwd) { c.strokeStyle = P.red; c.lineWidth = 12; c.beginPath(); c.moveTo(760, 200); c.lineTo(840, 300); c.moveTo(840, 200); c.lineTo(760, 300); c.stroke(); text('Hier kommt der Strom nicht durch', 800, 440, { s: 34, w: 800, c: P.red }); }
      legend(560, 940);
    }
    function drawBJT(st) {
      const on = st.baseOn, k = st.k;
      text(on ? 'Basisschalter zu: Ein kleiner I_B bringt die Lampe zum Leuchten' : 'Basisschalter offen: Die Lampe bleibt aus', 800, 70, { s: 44, w: 800, c: on ? '#0f766e' : P.mut });
      // 公共地线
      line([[230, 680], [230, 860], [1380, 860], [1380, 560]]);
      // 基极回路
      line([[230, 600], [230, 520], [300, 520]]); line([[380, 520], [440, 520]]); line([[560, 520], [568, 520]]); line([[632, 520], [750, 520]]);
      c.fillStyle = P.ink; [300, 380].forEach(x => { c.beginPath(); c.arc(x, 520, 8, 0, 7); c.fill(); });
      const a = on ? 0 : -0.5; line([[300, 520], [300 + 82 * Math.cos(a), 520 + 82 * Math.sin(a)]]); text('Schalter S', 340, 470 - (on ? 0 : 20), { s: 26, w: 700, c: P.mut });
      resistor(440, 560, 520); text('R_B', 500, 480, { s: 26, w: 700, c: P.mut });
      // 三极管符号（NPN）
      c.strokeStyle = P.ink; c.lineWidth = 5; c.beginPath(); c.arc(790, 520, 88, 0, 7); c.stroke();
      c.lineWidth = 12; c.beginPath(); c.moveTo(750, 465); c.lineTo(750, 575); c.stroke();
      line([[750, 495], [830, 430], [830, 180]]); line([[750, 545], [830, 610], [830, 860]]);
      c.fillStyle = P.ink; c.save(); c.translate(818, 600); c.rotate(Math.atan2(65, 80)); c.beginPath(); c.moveTo(14, 0); c.lineTo(-18, -14); c.lineTo(-18, 14); c.closePath(); c.fill(); c.restore();
      text('B', 730, 488, { s: 30, w: 800 }); text('C', 865, 400, { s: 30, w: 800 }); text('E', 865, 650, { s: 30, w: 800 }); text('Bipolartransistor', 900, 520, { s: 30, w: 800, c: P.mut, a: 'left' });
      // 集电极回路
      line([[830, 180], [1040, 180]]); line([[1120, 180], [1218, 180]]); line([[1282, 180], [1380, 180], [1380, 480]]);
      lamp(1080, 180, on, k); text('Glühlampe', 1080, 250, { s: 28, w: 700, c: P.mut });
      battery(230, 640, true, 'V_BB'); battery(1380, 520, true, ''); text('V_CC', 1460, 520, { a: 'left', s: 30 });
      meter(600, 520, on ? 'I_B = 20 µA' : 'I_B = 0', 'below'); meter(1250, 180, on ? 'I_C = 2.0 mA' : 'I_C = 0', 'below'); meter(830, 750, on ? 'I_E = 2.02 mA' : 'I_E = 0', 'right');
      if (on) {
        chevrons([[230, 600], [230, 520], [750, 520], [790, 535], [830, 610], [830, 860], [230, 860], [230, 680]], k > 0.1, 9, 60, [[600, 520, 40], [340, 520, 50], [500, 520, 70], [790, 520, 95], [830, 750, 40]], 20e-6);
        chevrons([[1380, 480], [1380, 180], [830, 180], [830, 430], [790, 520], [830, 610], [830, 860], [1380, 860], [1380, 560]], k > 0.5, 20, 80, [[1080, 180, 55], [1250, 180, 40], [790, 520, 95], [830, 750, 40], [1380, 520, 45]], 2e-3);
        text('Dünner Pfeil: kleiner Strom   Dicker Pfeil: großer Strom', 1080, 925, { s: 28, w: 600, c: P.mut, a: 'left' });
      }
      legend(470, 975);
    }
    function drawMOS(st) {
      const on = st.baseOn, k = st.k;
      text(on ? 'Gate-Schalter zu: Am Gate fließt kein Strom, trotzdem leuchtet die Lampe' : 'Gate-Schalter offen: kein Kanal, Lampe aus', 800, 70, { s: 44, w: 800, c: on ? '#0f766e' : P.mut });
      line([[230, 680], [230, 860], [1380, 860], [1380, 560]]);
      line([[230, 600], [230, 520], [300, 520]]); line([[380, 520], [568, 520]]); line([[632, 520], [735, 520]]);
      c.fillStyle = P.ink; [300, 380].forEach(x => { c.beginPath(); c.arc(x, 520, 8, 0, 7); c.fill(); });
      const a = on ? 0 : -0.5; line([[300, 520], [300 + 82 * Math.cos(a), 520 + 82 * Math.sin(a)]]); text('Schalter S', 340, 470 - (on ? 0 : 20), { s: 26, w: 700, c: P.mut });
      // MOS 管符号（增强型 N 沟道）：栅极和沟道之间有一道空隙 = 氧化层
      c.strokeStyle = P.ink; c.lineWidth = 5; c.beginPath(); c.arc(790, 520, 88, 0, 7); c.stroke();
      c.lineWidth = 10; c.beginPath(); c.moveTo(735, 465); c.lineTo(735, 575); c.stroke();
      [[468, 496], [507, 533], [544, 572]].forEach(([y1, y2]) => { c.beginPath(); c.moveTo(765, y1); c.lineTo(765, y2); c.stroke(); });
      line([[765, 482], [830, 482], [830, 180]]); line([[765, 558], [830, 558], [830, 860]]); line([[830, 520], [830, 558]]); line([[790, 520], [830, 520]]);
      c.fillStyle = P.ink; c.beginPath(); c.moveTo(770, 520); c.lineTo(795, 508); c.lineTo(795, 532); c.closePath(); c.fill();
      text('G', 712, 490, { s: 30, w: 800 }); text('D', 865, 440, { s: 30, w: 800 }); text('S', 865, 600, { s: 30, w: 800 }); text('MOSFET', 900, 520, { s: 30, w: 800, c: P.mut, a: 'left' });
      text('Spalt zwischen Gate und Kanal = isolierende Oxidschicht', 640, 680, { s: 24, w: 700, c: '#0f766e' });
      line([[830, 180], [1040, 180]]); line([[1120, 180], [1218, 180]]); line([[1282, 180], [1380, 180], [1380, 480]]);
      lamp(1080, 180, on, k); text('Glühlampe', 1080, 250, { s: 28, w: 700, c: P.mut });
      battery(230, 640, true, 'V_GG'); battery(1380, 520, true, ''); text('V_DD', 1460, 520, { a: 'left', s: 30 });
      meter(600, 520, 'I_G = 0', 'below'); meter(1250, 180, on ? 'I_D = 2.0 mA' : 'I_D = 0', 'below');
      if (on) chevrons([[1380, 480], [1380, 180], [830, 180], [830, 482], [765, 482], [765, 558], [830, 558], [830, 860], [1380, 860], [1380, 560]], k > 0.4, 20, 80, [[1080, 180, 55], [1250, 180, 40], [790, 520, 95], [1380, 520, 45]], 2e-3);
      legend(470, 975);
    }
    /* 第 4 章：标准符号的共射放大电路图（位置和 3D 板子完全一致） */
    function drawCE(st) {
      const C = OV.circ; if (!C) return; const Lc = C.L, net = C.net, Pp = Lc.P, Q = (x, z) => [(x + 9.5) * 100, (z + 5) * 100];
      text('Einfacher Verstärker in Emitterschaltung', 950, 60, { s: 44, w: 800 });
      Lc.wires.forEach(w => { if (w.cond && !w.cond()) return; line(w.pts.map(p => Q(p[0], p[1])), 6); });
      const byId = {}; Lc.comps.forEach(cp => byId[cp.id] = cp);
      const lead = (a, b) => line([a, b], 6);
      // 电阻：矩形
      ['RB', 'RC', 'RL'].forEach(id => { const cp = byId[id]; if (cp.cond && !cp.cond()) return; const a = Q(...cp.pa), b = Q(...cp.pb); lead(a, b); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; c.fillStyle = P.bg; c.strokeStyle = P.ink; c.lineWidth = 6; c.fillRect(mx - 22, my - 60, 44, 120); c.strokeRect(mx - 22, my - 60, 44, 120); text(cp.label === 'Last R_L' ? 'R_L' : cp.label, mx + 40, my, { a: 'left', s: 34, w: 800 }); });
      // 电容：两块板
      ['C1', 'C2'].forEach(id => { const cp = byId[id], a = Q(...cp.pa), b = Q(...cp.pb), mx = (a[0] + b[0]) / 2, my = a[1]; lead(a, [mx - 10, my]); lead([mx + 10, my], b); c.lineWidth = 8; c.strokeStyle = P.ink; [mx - 10, mx + 10].forEach(x => { c.beginPath(); c.moveTo(x, my - 40); c.lineTo(x, my + 40); c.stroke(); }); text(cp.label, mx, my - 70, { s: 34, w: 800 }); });
      // 电源 V_CC
      { const cp = byId.VCC, a = Q(...cp.pa), b = Q(...cp.pb); lead(a, b); battery(a[0], (a[1] + b[1]) / 2, true, ''); text('V_CC', a[0] + 70, (a[1] + b[1]) / 2 - 60, { a: 'left', s: 34, w: 800 }); text('+12 V', a[0] + 70, (a[1] + b[1]) / 2 + 40, { a: 'left', s: 26, c: P.mut }); }
      // 信号源：圆圈 + ~
      { const cp = byId.VS, a = Q(...cp.pa), b = Q(...cp.pb), my = (a[1] + b[1]) / 2; lead(a, b); c.fillStyle = P.bg; c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.arc(a[0], my, 44, 0, 7); c.fill(); c.stroke(); c.beginPath(); for (let i = 0; i <= 30; i++) { const x = a[0] - 26 + i * 52 / 30, y = my - 14 * Math.sin(i / 30 * Math.PI * 2); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); text('u_s', a[0] + 60, my, { a: 'left', s: 32, w: 800 }); }
      // 三极管 NPN
      { const cp = byId.Q, o = Q(...cp.pos), pc = Q(...cp.pc), pb = Q(...cp.pb), pe = Q(...cp.pe); c.strokeStyle = P.ink; c.lineWidth = 5; c.beginPath(); c.arc(o[0] + 10, o[1], 70, 0, 7); c.stroke(); c.lineWidth = 10; c.beginPath(); c.moveTo(o[0] - 25, o[1] - 45); c.lineTo(o[0] - 25, o[1] + 45); c.stroke(); lead(pb, [o[0] - 25, o[1]]); lead([o[0] - 25, o[1] - 20], pc); lead([o[0] - 25, o[1] + 20], pe); c.fillStyle = P.ink; c.save(); c.translate(pe[0] - 8, pe[1] - 8); c.rotate(Math.atan2(pe[1] - o[1] - 20, pe[0] - o[0] + 25)); c.beginPath(); c.moveTo(10, 0); c.lineTo(-16, -11); c.lineTo(-16, 11); c.closePath(); c.fill(); c.restore(); text('B', o[0] - 55, o[1] - 30, { s: 28, w: 800 }); text('C', pc[0] + 26, pc[1], { s: 28, w: 800 }); text('E', pe[0] + 26, pe[1], { s: 28, w: 800 }); }
      // 地
      { const g = Q(0, 4); c.strokeStyle = P.ink; c.lineWidth = 6; line([g, [g[0], g[1] + 30]]); [[40, 30], [26, 42], [12, 54]].forEach(([w2, yy]) => { c.beginPath(); c.moveTo(g[0] - w2, g[1] + yy); c.lineTo(g[0] + w2, g[1] + yy); c.stroke(); }); }
      text('u_i', ...Q(-6.6, -0.5), { s: 30, w: 800, c: '#1f5fe0' }); text('u_o', ...Q(6.0, -1.6), { s: 30, w: 800, c: '#c2410c' });
      // 电流箭头（和 3D 板子上同一组电流）
      Lc.wires.forEach(w => { if (w.cond && !w.cond()) return; const I = w.cur(net); if (Math.abs(I) < 1e-7) return; let pts = w.pts.map(p => Q(p[0], p[1])); if (I < 0) pts = pts.slice().reverse(); chevrons(pts, true, 9 + 9 * Math.sqrt(Math.min(1, Math.abs(I) / 4e-3)), 60, [], Math.abs(I)); });
      legend(470, 975);
    }
    function paint() {
      c = cv.getContext('2d'); P = pal(); hits = [];
      c.fillStyle = P.bg; c.fillRect(0, 0, cv.width, cv.height);
      c.strokeStyle = P.grid; c.lineWidth = 1; for (let x = 0; x < cv.width; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1000); c.stroke(); } for (let y = 0; y < 1000; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(cv.width, y); c.stroke(); }
      if (kind === 'ce') drawCE(OV.state); else if (kind === 'diode') drawDiode(OV.state); else if (kind === 'mos') drawMOS(OV.state); else drawBJT(OV.state);
      tex.needsUpdate = true; buildHot();
    }
    const hot = document.createElement('div'); hot.className = 'ovhot'; document.body.appendChild(hot); let hotKey = '';
    function buildHot() { const k = hits.map(h => h.id + '@' + h.x + ',' + h.y).join('|'); if (k === hotKey) return; hotKey = k; hot.innerHTML = ''; hits.forEach(h => { const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.dataset.g = h.id; b.title = h.s; b.setAttribute('aria-label', h.s); b._h = h; hot.appendChild(b); }); }
    const pv = new THREE.Vector3();
    function placeHot() {
      const show = OV.state && !OV.state.dive && planeM.opacity > 0.5; hot.style.display = show ? '' : 'none'; if (!show) return;
      const r = document.getElementById('stage').getBoundingClientRect();
      hot.querySelectorAll('button').forEach(b => { const h = b._h; const a = proj(h.x, h.y, r), z = proj(h.x + h.w, h.y + h.h, r); b.style.left = a.x + 'px'; b.style.top = a.y + 'px'; b.style.width = Math.max(14, z.x - a.x) + 'px'; b.style.height = Math.max(14, z.y - a.y) + 'px'; });
    }
    function proj(px, py, r) { pv.set((px - cv.width / 2) * PX, (500 - py) * PX, 0); plane.localToWorld(pv); pv.project(ctx.camera); return { x: r.left + (pv.x + 1) / 2 * r.width, y: r.top + (1 - pv.y) / 2 * r.height }; }

    /* ---------- 控制 ---------- */
    OV.show = function (st) { OV.state = Object.assign({ fwd: true, baseOn: true, k: 1, dive: false }, st); OV.t = 0; g.visible = true; planeM.opacity = 1; setPkg(0); pkg.scale.setScalar(1); W.root.visible = !!OV.state.dive; ovLabels.forEach(l => ctx.label(l).hide = true); paint(); };
    OV.hide = function () { hot.style.display = 'none'; OV.state = null; g.visible = false; W.root.visible = true; W.root.scale.setScalar(1); W.root.position.set(0, 0, 0); ovLabels.forEach(l => ctx.label(l).hide = true); };
    const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), seg = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
    let acc = 0;
    OV.update = function (dt) {
      const st = OV.state; if (!st) return; OV.t += dt; OV.ph += dt; acc += dt;
      if (acc > 1 / 30 && planeM.opacity > 0.01) { acc = 0; paint(); }
      placeHot();
      if (st.fade) { const k = Math.min(1, Math.max(0, (OV.t - st.fade[0]) / (st.fade[1] - st.fade[0]))); planeM.opacity = 1 - k; W.root.visible = k > 0.35; if (k >= 1) { OV.hide(); } return; }
      if (!st.dive) { W.root.visible = false; return; }
      /* 钻进去：①飞向元件 ②外壳浮现 ③外壳变透明、里面的晶体露出来 ④晶体长大成现在的世界 */
      const t = OV.t, cam = ctx.cam, E = st.endCam, S0 = 0.08;
      cam.goal = null;
      const k1 = seg(t, 0.6, 3.2), k3 = seg(t, 4.2, 6), k4 = seg(t, 6.6, 9.4);
      planeM.opacity = 1 - seg(t, 2.4, 3.4);
      setPkg(seg(t, 2.2, 3.2) * (1 - 0.85 * k3) * (1 - seg(t, 6.4, 7.4)));
      W.root.visible = t > 4.0; W.root.scale.setScalar(mix(S0, 1, k4));
      const T0 = OV.cam.target, tg = [mix(mix(T0[0], 0, k1), E.target[0], k4), mix(mix(T0[1], 0, k1), E.target[1], k4), mix(mix(T0[2], -0.1, k1), E.target[2], k4)];
      cam.target.set(tg[0], tg[1], tg[2]); cam.r = mix(mix(mix(OV.cam.r, 4.2, k1), 3.2, k3), E.r, k4); cam.th = mix(0, E.th || 0, k4); cam.ph = mix(mix(0.02, 0.62, k3), E.ph, k4);
      const show = t > 2.6 && t < 6.6;
      if (kind === 'diode') { ctx.label('ovA').pos.set(-1.5, -0.12, 0); ctx.label('ovK').pos.set(1.5, -0.12, 0); ctx.label('ovA').el.classList.add('below'); ctx.label('ovK').el.classList.add('below'); ctx.label('ovPkg').pos.set(0, 0.55, 0); }
      else { ctx.label('ovE').pos.set(-0.75, -1.05, 0); ctx.label('ovB').pos.set(0, -1.25, 0); ctx.label('ovC').pos.set(0.75, -1.05, 0); ctx.label('ovE').el.classList.add('left'); ctx.label('ovC').el.classList.add('right'); ctx.label('ovB').el.classList.add('below'); ctx.label('ovPkg').pos.set(0, 0.75, 0); }
      ovLabels.forEach(l => { ctx.label(l).on = true; ctx.label(l).hide = !show || (l !== 'ovPkg' && t > 5.2); });
      if (t > 9.4 && !st.handed) { st.handed = true; g.visible = false; if (st.onArrive) st.onArrive(); }
    };
    return OV;
  };
})();
