/* 第 2 章场景：NPN 晶体（发射区/基区/集电区）、共射电路（两块电池、三块电流表、公共端）、能量展板、记录板 */
(function () {
  const C = SimB.C, L = C.L, Z = C.Z, EG = C.EG;
  const AX = 0.6, BZ = 0.72, NXA = 31, NZA = 6, YE = 0.34, RE = 0.11, RD = 0.05;
  const ZB = -4.4, SB = 0.42, YB0 = 0.7, ZR = 6.6, ZA = 3.0, ZBAT = 5.35;
  const MAX = 300;

  window.WorldB = function (ctx, opts) {
    const MOS = !!(opts && opts.kind === 'mos');
    /* 三极管和 MOS 管共用这个场景；文字和几个零件按种类切换 */
    const T = MOS ? {
      E: 'Source S (N⁺-dotiert)', B: 'P-Substrat (hier bildet sich der Kanal)', C: 'Drain D (N⁺-dotiert)', jE: 'Source-Ende', jC: 'Drain-Ende',
      amE: 'I_S Source', amB: 'I_G Gate', amC: 'I_D Drain', iE: 'I_S', iB: 'I_G', iC: 'I_D', vB: 'U_GS', vC: 'U_DS', VB: 'V_GG', VC: 'V_DD',
      flowC: 'I_D-Kreis: V_DD + → D → Kanal → S → zurück zu −', rail: 'Gemeinsamer Anschluss: an der Source (Sourceschaltung)'
    } : {
      E: 'Emitter E (n-dotiert, stark dotiert)', B: 'Basis B (p-dotiert)', C: 'Kollektor C (n-dotiert)', jE: 'Emitterübergang', jC: 'Kollektorübergang',
      amE: 'I_E Emitter', amB: 'I_B Basis', amC: 'I_C Kollektor', iE: 'I_E', iB: 'I_B', iC: 'I_C', vB: 'U_BE', vC: 'U_CE', VB: 'V_BB', VC: 'V_CC',
      flowC: 'I_C-Kreis: V_CC + → C → Kristall → E → zurück zu −', rail: 'Gemeinsamer Anschluss: am Emitter (Emitterschaltung)'
    };
    const { scene } = ctx, sim = MOS ? new SimM() : new SimB(), root = new THREE.Group(); scene.add(root);
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const W = { sim, root, hero: null, t: 0, V: {}, fly: [], wireDots: [], info: '', timeScale: 1, fp: false, rec: [] };
    const V = W.V;
    W.defaults = function () {
      Object.assign(V, { gate: true, gateK: 1, full: false, atomR: 99, cReveal: 1, carriersOn: true, circuit: true, board: 1, boardDim: 0, chart: 0, chartMode: 'curve', arrowsOn: true, counters: false, proj: false, eRoute: false });
    };
    W.defaults();

    /* ---------- 晶格与杂质 ---------- */
    const atoms = []; for (let i = 0; i < NXA; i++) for (let j = 0; j < NZA; j++) atoms.push({ i, j, x: -L + i * AX, z: -Z + j * BZ });
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    atoms.forEach(a => a.r = rnd());
    const region = x => x < sim.xJE ? 'E' : x < sim.xJC ? 'B' : 'C';
    const density = MOS ? { E: 0.35, B: 0.12, C: 0.35 } : { E: 0.42, B: 0.3, C: 0.2 };
    const isDop = a => a.r < density[region(a.x)];
    const bonds = [], lookup = [];
    { let k = 0; for (let i = 0; i < NXA; i++) for (let j = 0; j < NZA; j++) { if (i < NXA - 1) { bonds.push({ a: i * NZA + j, b: (i + 1) * NZA + j, h: true }); lookup.push(k++); } else lookup.push(-1); if (j < NZA - 1) { bonds.push({ a: i * NZA + j, b: i * NZA + j + 1, h: false }); lookup.push(k++); } else lookup.push(-1); } }
    bonds.forEach(b => { const A = atoms[b.a], B = atoms[b.b]; b.mx = (A.x + B.x) / 2; b.mz = (A.z + B.z) / 2; });
    const bondAt = (x, z) => { let best = 0, bd = 1e9; const i0 = Math.round((x + L) / AX), j0 = Math.round((z + Z) / BZ); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { if (i < 0 || j < 0 || i >= NXA || j >= NZA) continue; for (const h of [0, 1]) { const k = lookup[(i * NZA + j) * 2 + h]; if (k < 0) continue; const b = bonds[k], d = (b.mx - x) ** 2 + (b.mz - z) ** 2; if (d < bd) { bd = d; best = k; } } } return best; };
    const dotPos = (b, s, out) => { const A = atoms[b.a], B = atoms[b.b], f = s ? 0.62 : 0.38; return out.set(A.x + (B.x - A.x) * f + (b.h ? 0 : (s ? 0.05 : -0.05)), 0.02, A.z + (B.z - A.z) * f + (b.h ? (s ? 0.05 : -0.05) : 0)); };
    const atomM = new THREE.MeshStandardMaterial({ roughness: 0.55, color: 0xffffff }), bondM = new THREE.MeshStandardMaterial({ roughness: 0.6 }), dotM = new THREE.MeshStandardMaterial({ roughness: 0.4 });
    const atomMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 16, 10), atomM, atoms.length); root.add(atomMesh);
    atomMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(atoms.length * 3), 3);
    const bondMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), bondM, bonds.length); root.add(bondMesh);
    const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(RD, 8, 6), dotM, bonds.length * 2); root.add(dotMesh);
    const ionS = atoms.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.plus, transparent: true, depthWrite: false })); s.scale.set(0.24, 0.24, 1); s.visible = false; root.add(s); return s; });
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), p2 = new THREE.Vector3();
    const qH = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2), qV = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), Math.PI / 2);
    /* 区域底色 */
    const tintM = [0xe07a1f, 0x8b4fd6, 0xd99a4e].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.12, depthWrite: false }));
    const tints = tintM.map(m => { const t = new THREE.Mesh(new THREE.PlaneGeometry(1, 2 * Z + 0.5), m); t.rotation.x = -Math.PI / 2; t.position.y = -0.02; root.add(t); return t; });

    /* ---------- 载流子 ---------- */
    const sph = new THREE.SphereGeometry(RE, 18, 12), eM = new THREE.MeshStandardMaterial({ roughness: 0.25 });
    const eMesh = new THREE.InstancedMesh(sph, eM, MAX); root.add(eMesh);
    const ringG = new THREE.TorusGeometry(0.085, 0.022, 8, 24); ringG.rotateX(Math.PI / 2);
    const holeM = new THREE.MeshStandardMaterial({ roughness: 0.4, emissiveIntensity: 1 });
    const hMesh = new THREE.InstancedMesh(ringG, holeM, MAX); root.add(hMesh);
    const heroM = new THREE.MeshStandardMaterial({ roughness: 0.2, emissiveIntensity: 0.6 });
    const heroMesh = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.5, 24, 16), heroM); root.add(heroMesh);
    const heroHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0x55ccff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); heroHalo.scale.set(1.2, 1.2, 1); root.add(heroHalo);
    const TRN = 120, trail = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRN * 3), 3)), new THREE.LineBasicMaterial({ color: 0x1f5fe0, transparent: true, opacity: 0.7 })); root.add(trail); let trailPts = [];
    W.freePos = function (c, out) {
      if (c.dying && c.partner) { const b = bonds[bondAt(c.partner.x, c.partner.z)]; dotPos(b, 0, p2); const k = Math.min(1, (c.dieT || 0) / 0.42); return out.set(c.x + (p2.x - c.x) * k, YE + (p2.y - YE) * k * k, c.z + (p2.z - c.z) * k); }
      return out.set(c.x, YE, c.z);
    };
    W.holeBondPos = (h, out) => dotPos(bonds[bondAt(h.x, h.z)], 0, out);

    /* ---------- 外电路：三条支路 + 公共端 ---------- */
    const metalM = new THREE.MeshStandardMaterial({ color: 0xb9bcc4, roughness: 0.3, metalness: 0.8 });
    const cE = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 2 * Z + 0.6), metalM); cE.position.set(-L - 0.3, 0.05, 0); root.add(cE);
    const cC = cE.clone(); cC.position.x = L + 0.3; root.add(cC);
    const cB = new THREE.Mesh(new THREE.BoxGeometry(1, MOS ? 0.7 : 0.3, MOS ? 0.12 : 0.3), metalM); cB.position.set(0, MOS ? 0.3 : 0.1, MOS ? Z + 0.5 : Z + 0.32); root.add(cB);
    /* MOS 管：栅极金属板和晶体之间隔一层玻璃（二氧化硅氧化层） */
    const oxide = new THREE.Mesh(new THREE.BoxGeometry(1, 0.66, 0.22), new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.45 })); oxide.position.set(0, 0.29, Z + 0.3); oxide.visible = MOS; root.add(oxide);
    W.gateGlow = 0;
    const wireM = { E: new THREE.MeshStandardMaterial({ color: 0x666666 }), B: new THREE.MeshStandardMaterial({ color: 0xd92d20 }), C: new THREE.MeshStandardMaterial({ color: 0xd92d20 }), R: new THREE.MeshStandardMaterial({ color: 0x1e3a8a }) };
    const wires = [];
    function tube(a, b, m, parent) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, a.distanceTo(b), 12), m); c.position.copy(a).lerp(b, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); (parent || root).add(c); wires.push(c); return c; }
    const xE = -L - 0.3, xC = L + 0.3;
    tube(v3(xE, 0.1, Z + 0.3), v3(xE, 0.1, ZR), wireM.E);
    tube(v3(xC, 0.1, Z + 0.3), v3(xC, 0.1, ZBAT - 1.0), wireM.C); tube(v3(xC, 0.1, ZBAT + 1.0), v3(xC, 0.1, ZR), wireM.R);
    tube(v3(xE, 0.1, ZR), v3(xC, 0.1, ZR), wireM.R);
    const bBranch = new THREE.Group(); root.add(bBranch);
    tube(v3(0, 0.1, Z + 0.45), v3(0, 0.1, ZBAT - 1.0), wireM.B, bBranch); tube(v3(0, 0.1, ZBAT + 1.0), v3(0, 0.1, ZR), wireM.R, bBranch);
    function battery(parent, x) {
      const g = new THREE.Group(); g.position.set(x, 0.42, ZBAT); parent.add(g);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.0, 24), new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.5 })); body.rotation.x = Math.PI / 2; g.add(body);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.55, 24), new THREE.MeshStandardMaterial({ color: 0xd9a400, roughness: 0.4 })); cap.rotation.x = Math.PI / 2; cap.position.z = -0.72; g.add(cap);
      const pS = ctx.textSprite('+', { color: '#fff', bg: '#d92d20', h: 0.5 }); pS.position.set(0, 0.75, -0.9); g.add(pS);
      const mS = ctx.textSprite('−', { color: '#fff', bg: '#1e3a8a', h: 0.5 }); mS.position.set(0, 0.75, 0.9); g.add(mS);
      return g;
    }
    const batB = battery(bBranch, 0), batC = battery(root, xC);
    /* 完整电路（和开头电路图一样）：基极电阻 R_B、集电极回路里的灯泡 R_C */
    const resB = Engine.makeResistor(); resB.position.set(0, 0.16, 4.0); bBranch.add(resB);
    const lamp = Engine.makeLamp(ctx); lamp.position.set(3.6, 0.05, ZR); root.add(lamp);
    W.circ = { VBB: 2, RB: 22e3, VCC: 6, RC: 2e3, sw: true };
    /* 由外部电源和电阻解出三极管两端电压：基极回路 V_BB = I_B·R_B + U_BE，集电极回路 V_CC = I_C·R_C + U_CE */
    W.solve = function () {
      const c = W.circ, R = (ube, uce) => { sim.UBE = ube; sim.UCE = uce; return sim.real(); };
      const uceFor = ube => { let lo = 0, hi = Math.max(0, c.VCC) + 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (c.VCC - R(ube, m).IC * c.RC - m > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
      let ube = 0;
      if (MOS) { sim.UBE = c.sw ? c.VBB : 0; sim.UCE = uceFor(sim.UBE); return; }
      if (c.sw && c.VBB > 0) { let lo = 0, hi = Math.min(c.VBB, 0.9); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (c.VBB - m - R(m, uceFor(m)).IB * c.RB > 0) lo = m; else hi = m; } ube = (lo + hi) / 2; }
      sim.UBE = ube; sim.UCE = uceFor(ube);
    };
    /* 电流表 ×3 */
    function ammeter(title, parent, x) {
      const g = new THREE.Group(); g.position.set(x, 0.5, ZA); g.rotation.x = -0.95; g.scale.setScalar(1.05); (parent || root).add(g);
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 0.3), new THREE.MeshStandardMaterial({ color: 0xe0503a, roughness: 0.5 })); g.add(body);
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.1), new THREE.MeshBasicMaterial({ map: tex })); face.position.z = 0.16; g.add(face);
      let last = '';
      g.draw = function (I) {
        const s = fmtI(I); if (s === last) return; last = s; const c = cv.getContext('2d'), w = 512, h = 360;
        c.fillStyle = '#f4efe3'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = '800 40px sans-serif'; c.textAlign = 'left'; c.fillText(title, 22, 50);
        const cx = w / 2, cy = 320, r = 200, a0 = Math.PI * 1.15, a1 = Math.PI * 1.85;
        c.strokeStyle = '#333'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke();
        ['1p', '1n', '1µ', '1m', '1'].forEach((t, k) => { const a = a0 + (a1 - a0) * k / 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke(); c.font = '600 22px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#444'; c.fillText(t, cx + Math.cos(a) * (r - 38), cy + Math.sin(a) * (r - 38) + 8); });
        const lv = Math.abs(I) < 1e-12 ? 0 : Math.min(1, Math.max(0, (Math.log10(Math.abs(I)) + 12) / 12)), a = a0 + (a1 - a0) * lv;
        c.strokeStyle = I < 0 ? '#1e3a8a' : '#c0262d'; c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20)); c.stroke();
        c.fillStyle = '#16200f'; c.fillRect(cx - 160, 200, 320, 76); c.fillStyle = '#bfe3a8'; c.font = '800 48px "Courier New",monospace'; c.textAlign = 'center'; c.fillText(s, cx, 256);
        tex.needsUpdate = true;
      };
      return g;
    }
    const amE = ammeter(T.amE, root, xE), amB = ammeter(T.amB, bBranch, 0), amC = ammeter(T.amC, root, xC);
    function fmtI(I) { const a = Math.abs(I), s = I < -1e-30 ? '−' : ''; if (a < 1e-15) return '0 A'; const u = [[1, 'A'], [1e-3, 'mA'], [1e-6, 'µA'], [1e-9, 'nA'], [1e-12, 'pA'], [1e-15, 'fA']]; for (const [m, n] of u) if (a >= m * 0.9995) return s + (a / m).toPrecision(3) + ' ' + n; return '0 A'; }
    W.fmtI = fmtI;
    /* 导线里的电子：沿支路走 */
    /* 导线电子走的路线（折线）：基极、集电极的电子经公共端流到发射极 */
    const paths = {
      E: () => [v3(xE, 0.15, ZR), v3(xE, 0.15, Z + 0.3)],
      B: () => [v3(bBranch.position.x, 0.15, Z + 0.45), v3(bBranch.position.x, 0.15, ZR), v3(xE, 0.15, ZR)],
      C: () => [v3(xC, 0.15, Z + 0.3), v3(xC, 0.15, ZR), v3(xE, 0.15, ZR)]
    };
    function along(pts, u, out) { let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); seg.push(d); tot += d; } let s = u * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) return out.copy(pts[i]).lerp(pts[i + 1], Math.min(1, s / seg[i])); s -= seg[i]; } return out.copy(pts[pts.length - 1]); }
    const dotPool = []; for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), eM); m.visible = false; root.add(m); dotPool.push(m); }
    W.dotCount = {}; function wireDot(br, dir) { W.dotCount[br + dir] = (W.dotCount[br + dir] || 0) + 1; const m = dotPool.find(x => !x.visible); if (!m || !V.circuit) return; m.visible = true; W.wireDots.push({ m, br, u: dir > 0 ? 0 : 1, dir }); }
    /* 电流通路：常规电流方向，从电池 + 出发 → 导线 → 晶体 → 发射极 → 公共端 → 回到电池 −。
       发光带的粗细按三路电流的相对大小（√I/I_max），箭头沿整条回路流动。 */
    const flowM = { C: new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32, depthWrite: false }), B: new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32, depthWrite: false }) };
    const flowMesh = { C: null, B: null }, flowKey = { C: '', B: '' };
    const arrowG = new THREE.ConeGeometry(1, 2.2, 14); arrowG.rotateX(Math.PI / 2);   // 尖朝 +z，之后用 lookAt 对准前进方向
    const arrowM = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x7a3a00, emissiveIntensity: 0.5 });
    const flowArrows = { C: [], B: [] };
    ['C', 'B'].forEach(k => { for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(arrowG, arrowM); m.visible = false; root.add(m); flowArrows[k].push(m); } });
    const YW = 0.16, YC = 0.85;
    function flowPath(k) {
      const xBm = (sim.xJE + sim.xJC) / 2;
      if (k === 'C') return [v3(xC, YW, ZBAT - 1.0), v3(xC, YW, Z + 0.35), v3(L - 0.2, YC, -0.6), v3(-L + 0.2, YC, -0.6), v3(xE, YW, Z + 0.35), v3(xE, YW, ZR), v3(xC, YW, ZR), v3(xC, YW, ZBAT + 1.0)];
      return [v3(xBm, YW, ZBAT - 1.0), v3(xBm, YW, Z + 0.5), v3(xBm, YC, 0.6), v3(-L + 0.2, YC, 0.6), v3(xE, YW, Z + 0.35), v3(xE, YW, ZR), v3(xBm, YW, ZR), v3(xBm, YW, ZBAT + 1.0)];
    }
    function polyLen(pts) { let t = 0; for (let i = 1; i < pts.length; i++) t += pts[i].distanceTo(pts[i - 1]); return t; }
    let flowPh = 0; const flowS = { C: 0, B: 0 };
    /* 箭头速度 ∝ √|I|：1 mA 约 2.2 格/秒，60 µA 约 0.5，1 µA 几乎不动（上限 4） */
    const flowSpeed = I => Math.min(4, 2.2 * Math.sqrt(Math.abs(I) / 1e-3));
    function drawFlow(k, I, Imax, dt) {
      const on = V.circuit && V.arrowsOn && Math.abs(I) > 1e-9 && (k !== 'C' || sim.hasC);
      const w = on ? Math.sqrt(Math.min(1, Math.abs(I) / Imax)) : 0, q = Math.round(w * 10) / 10;
      const pts = flowPath(k), key = q + '|' + pts.map(p => p.x.toFixed(2)).join();
      if (key !== flowKey[k]) {
        flowKey[k] = key; if (flowMesh[k]) { root.remove(flowMesh[k]); flowMesh[k].geometry.dispose(); flowMesh[k] = null; }
        if (q > 0) { const cp = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) cp.add(new THREE.LineCurve3(pts[i - 1], pts[i])); flowMesh[k] = new THREE.Mesh(new THREE.TubeGeometry(cp, 240, 0.06 + 0.2 * q, 10, false), flowM[k]); root.add(flowMesh[k]); }
      }
      if (flowMesh[k]) flowMesh[k].visible = on;
      const arr = flowArrows[k], dir = Math.sign(I) || 1; arr.forEach(m => m.visible = false); if (!on) return;
      const tot = polyLen(pts), sp = 0.9, sz = 0.07 + 0.13 * w; let n = 0;
      flowS[k] = (flowS[k] + dt * flowSpeed(I)) % (sp * 1000);
      for (let s = flowS[k] % sp; s < tot && n < arr.length; s += sp) {
        const u = dir > 0 ? s / tot : 1 - s / tot; along(pts, u, p); along(pts, Math.min(1, Math.max(0, u + dir * 0.002)), p2);
        const m = arr[n++]; m.visible = true; m.position.copy(p); m.scale.setScalar(sz); m.lookAt(p2);
      }
    }
    /* ---------- 能量展板 ---------- */
    const board = new THREE.Group(); root.add(board);
    const BW = 2 * L + 1.8, BH = 7.3;
    const boardM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardM); panel.position.set(0, YB0 + BH / 2, ZB - 0.05); board.add(panel);
    const frameM = new THREE.MeshStandardMaterial({ color: 0x3b3330, roughness: 0.6 });
    [[0, YB0 + BH, BW + 0.3, 0.16], [0, YB0, BW + 0.3, 0.16], [-BW / 2, YB0 + BH / 2, 0.16, BH], [BW / 2, YB0 + BH / 2, 0.16, BH]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), frameM); m.position.set(x, y, ZB - 0.05); board.add(m); });
    [-BW / 2 + 0.8, BW / 2 - 0.8].forEach(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, YB0, 0.16), frameM); m.position.set(x, YB0 / 2, ZB - 0.05); board.add(m); });
    const boardTitle = ctx.textSprite('Energietafel: Elektronen im selben Kristall nach Energie geordnet (ein Diagramm, kein Stromkreis)', { color: '#3b3330', h: 0.5 }); boardTitle.position.set(0, YB0 + BH + 0.55, ZB); board.add(boardTitle);
    const EMIN = -12.1, Yb = E => YB0 + 0.4 + SB * (E - EMIN);
    const bAx = new THREE.ArrowHelper(v3(0, 1, 0), v3(-L - 0.5, YB0 + 0.3, ZB + 0.05), BH - 0.6, 0x3b3330, 0.4, 0.25); board.add(bAx);
    const NW = 140;
    function strip(color, op) { const g = new THREE.BufferGeometry(), pos = new Float32Array((NW + 1) * 6), idx = []; for (let i = 0; i < NW; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); board.add(m); const ln = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NW + 1) * 3), 3)), new THREE.LineBasicMaterial({ color, transparent: true })); board.add(ln); return { m, ln }; }
    const cS = strip(0x5fb0f0, 0.28), vS = strip(0x9b7fd0, 0.3), eS = strip(0x1f5fe0, 0.95); eS.ln.visible = false;
    let bandKey = '';
    function updateBands() {
      const xm = sim.xMax(), cp = cS.m.geometry.attributes.position.array, vp = vS.m.geometry.attributes.position.array, cl = cS.ln.geometry.attributes.position.array, vl = vS.ln.geometry.attributes.position.array;
      for (let i = 0; i <= NW; i++) { const x = Math.min(xm, -L + 2 * L * i / NW), ec = sim.Ec(x), ev = ec - EG, z = ZB + 0.02; cp.set([x, Yb(ec), z], i * 6); cp.set([x, Yb(ec) + 0.9, z], i * 6 + 3); vp.set([x, Yb(ev), z], i * 6); vp.set([x, Yb(ev) - 0.9, z], i * 6 + 3); cl.set([x, Yb(ec), z + 0.01], i * 3); vl.set([x, Yb(ev), z + 0.01], i * 3); }
      const ep = eS.m.geometry.attributes.position.array; for (let i = 0; i <= NW; i++) { const x = Math.min(xm, -L + 2 * L * i / NW), y = Yb(sim.Ec(x)), z = ZB + 0.04; ep.set([x, y - 0.05, z], i * 6); ep.set([x, y + 0.05, z], i * 6 + 3); }
      [cS, vS, eS].forEach(s => { s.m.geometry.attributes.position.needsUpdate = true; s.ln.geometry.attributes.position.needsUpdate = true; s.m.geometry.computeBoundingSphere(); s.ln.geometry.computeBoundingSphere(); });
    }
    const NSR = 3, seats = []; for (let i = 0; i < NXA; i++) for (let r = 0; r < NSR; r++) seats.push({ i, r, x: -L + i * AX });
    const seatMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 8), dotM, seats.length); board.add(seatMesh);
    const seatPos = (k, out) => { const s = seats[k], ev = sim.Ec(s.x) - EG; return out.set(s.x, Yb(ev) - 0.2 - s.r * 0.3, ZB + 0.1); };
    const seatOf = (x, z) => { const i = Math.max(0, Math.min(NXA - 1, Math.round((x + L) / AX))), r = Math.max(0, Math.min(NSR - 1, Math.floor((z + Z) / (2 * Z) * NSR))); return i * NSR + r; };
    const bE = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 16, 12), eM, MAX); board.add(bE);
    const bH = new THREE.InstancedMesh(new THREE.TorusGeometry(0.15, 0.035, 8, 24), holeM, MAX); board.add(bH);
    const bHero = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), heroM); board.add(bHero);
    const boardElecPos = (c, out) => out.set(c.x, Yb(sim.Ec(c.x)) + 0.24 + (c.z + Z) / (2 * Z) * 0.55, ZB + 0.12);
    const guide = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([v3(-L, 0, -Z - 0.2), v3(-L, YB0, ZB), v3(L, 0, -Z - 0.2), v3(L, YB0, ZB)]), new THREE.LineDashedMaterial({ color: 0x8a7f74, dashSize: 0.2, gapSize: 0.15 })); guide.computeLineDistances(); root.add(guide);
    const projL = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineDashedMaterial({ color: 0x1f5fe0, dashSize: 0.25, gapSize: 0.15 })); root.add(projL);

    /* ---------- 记录板（特性曲线 / 示波器），和展板同一位置 ---------- */
    const chart = new THREE.Group(); root.add(chart);
    const chCv = document.createElement('canvas'); chCv.width = 1400; chCv.height = 600; const chTex = new THREE.CanvasTexture(chCv); chTex.colorSpace = THREE.SRGBColorSpace;
    const CW = 18.6, CHH = CW * 600 / 1400;
    const chPanel = new THREE.Mesh(new THREE.PlaneGeometry(CW, CHH), new THREE.MeshBasicMaterial({ map: chTex, transparent: true })); chPanel.position.set(0, YB0 + CHH / 2 + 0.2, ZB + 0.3); chart.add(chPanel);
    const chFrame = new THREE.Mesh(new THREE.BoxGeometry(CW + 0.3, CHH + 0.3, 0.12), frameM); chFrame.position.set(0, YB0 + CHH / 2 + 0.2, ZB + 0.2); chart.add(chFrame);
    W.chart = { cv: chCv, tex: chTex, curves: [], live: null, scope: [] };

    /* ---------- 标签 ---------- */
    const Lb = (id, t, cls) => ctx.label(id, t, cls);
    Lb('E', T.E, 'term2'); Lb('B', T.B, 'term3'); Lb('C', T.C, 'term2');
    Lb('jE', T.jE, 'warn'); Lb('jC', T.jC, 'warn'); Lb('gate', 'Gate G: Metallplatte hinter einer Glasschicht (Oxid)', ''); Lb('chan', '', 'curE');
    Lb('hero', 'Blau', 'hero'); Lb('board', 'Energietafel (abstraktes Diagramm)', 'axis'); Lb('bAxE', '↑ Elektronenenergie', 'axis');
    Lb('bump', 'Kleine Stufe: Emitterübergang (in Durchlassrichtung; U_BE bestimmt ihre Höhe)', 'warn'); Lb('cliff', 'Klippe: Kollektorübergang (in Sperrrichtung)', 'warn');
    Lb('amE', '', 'meter'); Lb('amB', '', 'meter'); Lb('amC', '', 'meter'); Lb('vbb', '', 'dim'); Lb('vcc', '', 'dim'); Lb('rail', T.rail, 'dim');
    Lb('cnt', '', 'cnt'); Lb('flowC', '', 'curl'); Lb('flowB', '', 'curl'); Lb('rb', '', ''); Lb('lampL', '', ''); Lb('chart', '', 'axis');

    W.applySkin = function () {
      const s = Engine.SKINS[ctx.skin], doc = ctx.skin === 'doc';
      bondM.color.set(doc ? 0x3a4a6a : 0xb8b2a8); dotM.color.set(doc ? 0x7f8db8 : 0x6d7a9e); dotM.emissive.set(doc ? 0x101830 : 0);
      eM.color.set(s.e); eM.emissive.set(s.eEm); eM.emissiveIntensity = doc ? 0.9 : 0;
      holeM.color.set(s.hole); holeM.emissive.set(s.holeEm); heroM.color.set(s.hero); heroM.emissive.set(doc ? 0x2fb8ff : 0x00395f);
      boardM.color.set(doc ? 0x101626 : 0xfffdf8); frameM.color.set(doc ? 0x56627c : 0x3b3330); metalM.color.set(s.metal);
      boardTitle.setText('Energietafel: Elektronen im selben Kristall nach Energie geordnet (ein Diagramm, kein Stromkreis)', doc ? '#dbe6ff' : '#3b3330'); bAx.setColor(doc ? 0xdbe6ff : 0x3b3330);
      W.chartDirty = true;
    };

    /* ---------- 记录板绘制 ---------- */
    function drawChart() {
      const c = chCv.getContext('2d'), w = chCv.width, h = chCv.height, doc = ctx.skin === 'doc', ink = doc ? '#e8f0ff' : '#1d1b19', mut = doc ? '#9aa8c2' : '#6b625a';
      c.fillStyle = doc ? '#101626' : '#fffdf8'; c.fillRect(0, 0, w, h);
      const X0 = 150, Y0 = h - 80, PW = w - 220, PH = h - 170;
      c.strokeStyle = mut; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, 40); c.lineTo(X0, Y0); c.lineTo(X0 + PW, Y0); c.stroke();
      c.fillStyle = ink; c.font = '800 40px sans-serif'; c.textAlign = 'left';
      if (V.chartMode === 'curve') {
        c.fillText(MOS ? 'Schreiber: Ausgangskennlinie i_D – u_DS (jede Kurve für ein festes U_GS)' : 'Schreiber: Ausgangskennlinie i_C – u_CE (jede Kurve für ein festes I_B)', X0, 44);
        c.font = '700 30px sans-serif'; c.fillStyle = mut; c.fillText(MOS ? 'u_DS / V' : 'u_CE / V', X0 + PW - 130, Y0 + 62); c.fillText(MOS ? 'i_D' : 'i_C', X0 - 120, 80);
        const xmax = 5, ymax = W.chart.ymax || 1.2e-3, X = u => X0 + u / xmax * PW, Yf = i => Y0 - i / ymax * PH;
        c.font = '600 28px sans-serif'; for (let u = 0; u <= 5; u++) { c.fillText(u, X(u) - 8, Y0 + 36); }
        c.textAlign = 'right'; for (let k = 1; k * 2e-4 < ymax; k++) { const yy = Yf(k * 2e-4); c.fillText((k * 0.2).toFixed(1) + ' mA', X0 - 10, yy + 10); c.strokeStyle = doc ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X0, yy); c.lineTo(X0 + PW, yy); c.stroke(); } c.textAlign = 'left';
        c.fillStyle = doc ? 'rgba(255,90,120,.12)' : 'rgba(153,15,61,.08)'; c.fillRect(X0, 40, X(0.25) - X0, Y0 - 40);
        c.fillStyle = mut; c.font = '700 28px sans-serif'; if (MOS) { c.fillText('Widerstandsbereich', X0 + 8, 100); c.fillText('Konstantstrombereich: fast waagerecht', X(2.4), 100); c.fillText('Sperrbereich (U_GS < U_th, i_D ≈ 0)', X(2.0), Y0 - 14); } else { c.fillText('Sättigungsbereich', X0 + 8, 100); c.fillText('Verstärkerbereich: fast waagerecht', X(2.2), 100); c.fillText('Sperrbereich (I_B = 0, i_C ≈ 0)', X(2.4), Y0 - 14); }
        const cols = ['#1f5fe0', '#0f766e', '#c2410c', '#7c3aed', '#be123c'];
        c.save(); c.beginPath(); c.rect(X0, 30, PW + 60, Y0 - 30); c.clip();
        W.chart.curves.forEach((cv, k) => { c.strokeStyle = cols[k % 5]; c.lineWidth = 8; c.beginPath(); cv.pts.forEach((pt, i) => i ? c.lineTo(X(pt[0]), Yf(pt[1])) : c.moveTo(X(pt[0]), Yf(pt[1]))); c.stroke(); const lp = cv.pts[cv.pts.length - 1]; if (lp) { c.fillStyle = cols[k % 5]; c.font = '800 30px sans-serif'; c.fillText(cv.label, Math.min(X(lp[0]) + 10, w - 250), Yf(lp[1]) - 12); } });
        c.restore();
        if (W.chart.live) { c.fillStyle = '#d97706'; c.beginPath(); c.arc(X(W.chart.live[0]), Yf(W.chart.live[1]), 14, 0, 7); c.fill(); }
      } else {
        c.fillText(MOS ? 'Oszilloskop: g_m × Δu_GS (durchgezogen) und i_D (gestrichelt)' : 'Oszilloskop: β × i_B (durchgezogen) und i_C (gestrichelt)', X0, 44);
        const sc = W.chart.scope, n = sc.length; if (n > 1) {
          const ymax = Math.max(...sc.map(s => Math.max(s[1], s[2] * W.chart.betaDraw))) * 1.25 || 1;
          const Xs = i => X0 + i / 300 * PW, Ys = v => Y0 - v / ymax * PH;
          c.lineWidth = 9; c.strokeStyle = '#c2410c'; c.beginPath(); sc.forEach((s, i) => i ? c.lineTo(Xs(i), Ys(s[2] * W.chart.betaDraw)) : c.moveTo(Xs(i), Ys(s[2] * W.chart.betaDraw))); c.stroke();
          c.strokeStyle = '#1f5fe0'; c.lineWidth = 5; c.setLineDash([22, 14]); c.beginPath(); sc.forEach((s, i) => i ? c.lineTo(Xs(i), Ys(s[1])) : c.moveTo(Xs(i), Ys(s[1]))); c.stroke(); c.setLineDash([]);
          c.font = '800 32px sans-serif'; c.fillStyle = '#c2410c'; c.fillText(MOS ? 'g_m × Δu_GS + I_D0' : `β × i_B（β = ${W.chart.betaDraw.toFixed(0)}）`, X0 + 20, 100); c.fillStyle = '#1f5fe0'; c.fillText('i_C (gestrichelt)', X0 + 470, 100);
          c.fillStyle = mut; c.font = '700 30px sans-serif'; c.fillText('Zeit →', X0 + PW - 120, Y0 + 56);
        }
      }
      chTex.needsUpdate = true;
    }
    W.drawChart = drawChart;

    /* ---------- 主绘制 ---------- */
    W.draw = function (dt) {
      const s = Engine.SKINS[ctx.skin], doc = ctx.skin === 'doc'; W.t += dt;
      const xm = sim.hasC ? L + 0.01 : sim.xJC + (L - sim.xJC) * V.cReveal;
      // 区域底色
      const segs = [[-L - 0.25, sim.xJE], [sim.xJE, sim.xJC], [sim.xJC, xm + 0.25]];
      tints.forEach((t, i) => { const [a, b] = segs[i]; t.visible = b - a > 0.05 && V.atomR > 50; t.scale.x = Math.max(0.01, b - a); t.position.x = (a + b) / 2; });
      // 原子
      const col = new THREE.Color();
      atoms.forEach((a, k) => {
        const vis = (V.atomR > 50 ? 1 : Math.max(0, Math.min(1, (V.atomR - Math.abs(a.x + 4)) / 0.6 + 1))) * (a.x <= xm + 0.01 ? 1 : 0);
        const reg = region(a.x), dop = isDop(a);
        p.set(a.x, 0, a.z); sc.setScalar(vis * (dop ? 1.3 : 1)); mtx.compose(p, q, sc); atomMesh.setMatrixAt(k, mtx);
        col.set(dop ? (reg === 'B' ? 0x8b4fd6 : 0xe07a1f) : (doc ? 0x6e7896 : 0x9aa0ae)); atomMesh.setColorAt(k, col);
        const sp = ionS[k]; sp.visible = dop && vis > 0.5 && !W.fp; if (sp.visible) { sp.material.map = reg === 'B' ? ctx.tex.minus : ctx.tex.plus; sp.position.set(a.x, 0.4, a.z); }
      });
      atomMesh.instanceMatrix.needsUpdate = true; atomMesh.instanceColor.needsUpdate = true;
      const holeB = new Set(); if (V.carriersOn) for (const h of sim.h) if (!(h.dying && (h.dieT || 0) > 0.4)) holeB.add(bondAt(h.x, h.z));
      bonds.forEach((b, k) => {
        const A = atoms[b.a], B = atoms[b.b];
        const vis = Math.min((V.atomR > 50 ? 1 : Math.max(0, Math.min(1, (V.atomR - Math.abs(b.mx + 4)) / 0.6 + 1))), (Math.max(A.x, B.x) <= xm + 0.01 ? 1 : 0));
        p.set(b.mx, 0, b.mz); sc.set(vis, (b.h ? AX : BZ) * Math.max(vis, 0.001), vis); mtx.compose(p, b.h ? qH : qV, sc); bondMesh.setMatrixAt(k, mtx);
        for (let sd = 0; sd < 2; sd++) { dotPos(b, sd, p); sc.setScalar(sd === 0 && holeB.has(k) ? 0 : vis); mtx.compose(p, q, sc); dotMesh.setMatrixAt(k * 2 + sd, mtx); }
      });
      bondMesh.instanceMatrix.needsUpdate = true; dotMesh.instanceMatrix.needsUpdate = true;
      // 载流子
      let n = 0; if (V.carriersOn) for (const c of sim.e) { if (c === W.hero || n >= MAX) continue; W.freePos(c, p); const k = c.dying ? Math.max(0.01, 1 - Math.max(0, (c.dieT || 0) - 0.38) / 0.12) : 1; sc.setScalar(k); mtx.compose(p, q, sc); eMesh.setMatrixAt(n++, mtx); }
      eMesh.count = n; eMesh.instanceMatrix.needsUpdate = true;
      let m2 = 0; if (V.carriersOn) for (const h of sim.h) { if (m2 >= MAX) break; dotPos(bonds[bondAt(h.x, h.z)], 0, p); const a = h.dying ? Math.max(0.01, 1 - (h.dieT || 0) / 0.42) : (h.age < 0.3 ? Math.max(0.01, h.age / 0.3) : 1); sc.setScalar(a); mtx.compose(p, q, sc); hMesh.setMatrixAt(m2++, mtx); }
      hMesh.count = m2; hMesh.instanceMatrix.needsUpdate = true;
      const H = W.hero;
      if (H && V.carriersOn && sim.e.includes(H)) {
        W.freePos(H, p); heroMesh.visible = true; heroHalo.visible = !W.fp; heroMesh.position.copy(p); heroHalo.position.copy(p); heroHalo.material.opacity = doc ? 0.9 : 0.5;
        ctx.label('hero').pos.copy(p).add(v3(0, 0.4, 0)); ctx.label('hero').hide = false;
        trailPts.push(p.clone()); if (trailPts.length > TRN) trailPts.shift(); const tp = trail.geometry.attributes.position.array; for (let i = 0; i < TRN; i++) { const pp = trailPts[Math.min(i, trailPts.length - 1)]; tp.set([pp.x, pp.y, pp.z], i * 3); } trail.geometry.attributes.position.needsUpdate = true; trail.geometry.computeBoundingSphere(); trail.visible = V.eRoute;
      } else { heroMesh.visible = heroHalo.visible = trail.visible = false; ctx.label('hero').hide = true; trailPts = []; }
      // 外电路
      const xBm = (sim.xJE + sim.xJC) / 2;
      bBranch.position.x = xBm; cB.position.x = xBm; cB.scale.x = Math.max(0.3, sim.WB() - 0.2); oxide.position.x = xBm; oxide.scale.x = cB.scale.x + 0.1;
      if (MOS) { metalM.emissive.setRGB(0.5 * Math.min(1, sim.UBE / 2.5), 0.05 * Math.min(1, sim.UBE / 2.5), 0); ctx.label('gate').pos.set(xBm - 0.5, 0.75, Z + 0.5); ctx.label('gate').el.classList.add('left'); }
      [cE, cC, cB, bBranch, batC, amE, amC].forEach(o => o.visible = V.circuit); if (MOS) { const g = V.gate !== false; cB.visible = V.circuit && g && V.gateK > 0.5; oxide.visible = V.circuit && g && V.gateK > 0.02; oxide.scale.y = Math.max(0.01, V.gateK); bBranch.visible = V.circuit && g && V.gateK > 0.9; } wires.forEach(w => w.visible = V.circuit); if (!sim.hasC) { cC.visible = batC.visible = amC.visible = false; }
      wires.forEach(w => { if (!sim.hasC && w.position.x > L && w.parent === root) w.visible = false; });
      const R = sim.real();
      if (V.circuit) { amE.draw(R.IE); amB.draw(R.IB); if (sim.hasC) amC.draw(R.IC); }
      ctx.label('amE', T.iE + ' = ' + fmtI(R.IE)).pos.set(xE, 0.1, ZA + 0.75); ctx.label('amB', T.iB + ' = ' + (MOS ? '0 (isoliert)' : fmtI(R.IB))).pos.set(xBm, 0.1, ZA + 0.75); ctx.label('amC', T.iC + ' = ' + fmtI(R.IC)).pos.set(xC, 0.1, ZA + 0.75);
      ctx.label('amC').pos.x -= 0.9; ['amE', 'amB', 'amC'].forEach(k => { ctx.label(k).el.classList.add(k === 'amC' ? 'left' : 'right'); ctx.label(k).hide = !V.circuit; }); if (!sim.hasC) ctx.label('amC').hide = true;
      const F = V.full && V.circuit, kfmt = r => r >= 1e3 ? (r / 1e3).toFixed(r >= 1e4 ? 0 : 1) + ' kΩ' : r.toFixed(0) + ' Ω';
      ctx.label('vbb', F ? `${T.VB} = ${W.circ.VBB.toFixed(2)} V` : `${T.vB} = ${sim.UBE.toFixed(2)} V`).pos.set(xBm - 0.5, 0.45, ZBAT + 0.4); ctx.label('vcc', F ? `${T.VC} = ${W.circ.VCC.toFixed(2)} V` : `${T.vC} = ${sim.UCE.toFixed(2)} V`).pos.set(xC - 0.5, 0.45, ZBAT + 0.4);
      resB.visible = F && !MOS; lamp.visible = F && sim.hasC; lamp.setGlow(F ? R.IC * W.circ.RC / 6 : 0);
      ctx.label('rb', `R_B = ${kfmt(W.circ.RB)}` + (W.circ.sw ? '' : '(Schalter offen)')).pos.set(xBm - 0.35, 0.2, 4.0); ctx.label('rb').el.classList.add('left'); ctx.label('rb').hide = !F;
      ctx.label('lampL', `Lampe R_C = ${kfmt(W.circ.RC)}`).pos.set(3.6, 1.45, ZR); ctx.label('lampL').hide = !(F && sim.hasC);
      ctx.label('vbb').el.classList.add('left'); ctx.label('vcc').el.classList.add('left');
      ctx.label('rail').pos.set(0, 0.1, ZR + 1.1); ctx.label('rail').el.classList.add('below');
      ['vbb', 'vcc', 'rail'].forEach(k => ctx.label(k).hide = !V.circuit);
      if (!sim.hasC) ctx.label('vcc').hide = true;
      // 导线电子与电流箭头
      W.wireDots = W.wireDots.filter(d => { d.u += d.dir * dt / (d.br === 'E' ? 1.2 : 3.2); if (d.u > 1 || d.u < 0 || !V.circuit) { d.m.visible = false; return false; } along(paths[d.br](), d.u, d.m.position); return true; });
      flowPh += dt; const Imax = Math.max(Math.abs(R.IE), Math.abs(R.IB), Math.abs(R.IC), 1e-30);
      drawFlow('C', R.IC, Imax, dt); drawFlow('B', R.IB, Imax, dt);
      const xBm2 = (sim.xJE + sim.xJC) / 2;
      ctx.label('flowC', T.flowC).pos.set(L * 0.55, YW, ZR + 0.2); ctx.label('flowC').el.classList.add('below'); ctx.label('flowC').hide = !(V.circuit && sim.hasC && Math.abs(R.IC) > 1e-9);
      ctx.label('flowB', 'I_B-Kreis: V_BB + → B → Kristall → E → zurück zu −').pos.set(-L * 0.55, YW, ZR + 0.2); ctx.label('flowB').el.classList.add('below'); ctx.label('flowB').hide = !(V.circuit && Math.abs(R.IB) > 1e-9);
      // 展板
      board.visible = V.board > 0.01; guide.visible = board.visible; board.position.y = (1 - Math.min(1, V.board)) * -12;
      const key = [sim.UBE, sim.UCE, sim.xJE, sim.xJC, sim.hasC, sim.bend].join();
      if (board.visible && key !== bandKey) { bandKey = key; updateBands(); }
      [cS, vS].forEach(st => { st.m.material.opacity = 0.28 * (1 - V.boardDim * 0.7); st.ln.material.opacity = 1 - V.boardDim * 0.7; });
      const hid = new Set(); for (const h of sim.h) hid.add(seatOf(h.x, h.z));
      seats.forEach((st, k) => { seatPos(k, p); sc.setScalar(board.visible && st.x <= sim.xMax() + 0.01 && !hid.has(k) ? 1 : 0); mtx.compose(p, q, sc); seatMesh.setMatrixAt(k, mtx); });
      seatMesh.instanceMatrix.needsUpdate = true;
      let nb = 0, hb = 0;
      if (board.visible) { for (const c of sim.e) { if (c.dying || nb >= MAX || c === W.hero) continue; boardElecPos(c, p); sc.setScalar(1); mtx.compose(p, q, sc); bE.setMatrixAt(nb++, mtx); } for (const h of sim.h) { if (h.dying || hb >= MAX) continue; seatPos(seatOf(h.x, h.z), p); p.z += 0.02; sc.setScalar(1); mtx.compose(p, q, sc); bH.setMatrixAt(hb++, mtx); } }
      bE.count = nb; bH.count = hb; bE.instanceMatrix.needsUpdate = bH.instanceMatrix.needsUpdate = true;
      bHero.visible = board.visible && H && sim.e.includes(H); if (bHero.visible) boardElecPos(H, bHero.position);
      projL.visible = V.proj && bHero.visible; if (projL.visible) { W.freePos(H, p); boardElecPos(H, p2); p2.y += board.position.y; projL.geometry.attributes.position.set([p.x, p.y, p.z, p2.x, p2.y, p2.z]); projL.geometry.attributes.position.needsUpdate = true; projL.computeLineDistances(); projL.geometry.computeBoundingSphere(); }
      const by = board.position.y;
      ctx.label('board').pos.set(-L + 2.5, YB0 + BH - 0.4 + by, ZB + 0.1); ctx.label('bAxE').pos.set(-L - 0.5, YB0 + BH - 0.2 + by, ZB + 0.1); ctx.label('bAxE').hide = !board.visible || V.board < 0.9;
      const xb = sim.xJE + 0.3, xc2 = sim.xJC + Math.min(1.5, sim.WC() * 0.6);
      ctx.label('bump').pos.set(xb, Yb(sim.Ec(xb)) + 0.95 + by, ZB + 0.1); ctx.label('cliff').pos.set(xc2, Yb(sim.Ec(xc2)) + 1.2 + by, ZB + 0.1); ctx.label('cliff').el.classList.add('below');
      if (MOS) { const pin = sim.Vov() > 0 && sim.UCE >= sim.Vov(); ctx.label('bump', sim.Vov() <= 0 ? 'Stufe an der Source: noch hoch (U_GS unter der Schwelle, kein Kanal)' : 'Stufe an der Source: von der Gate-Spannung flachgedrückt, Elektronen fließen in den Kanal'); ctx.label('cliff', sim.UCE < 0.02 ? 'Drain-Ende: kein U_DS angelegt, beide Seiten gleich hoch' : pin ? 'Drain-Ende: Abschnürung – es fällt wie ein Wasserfall hinunter' : 'Drain-Ende: der Kanal fällt schräg ab (wie ein Widerstand)'); }
      else { ctx.label('bump', sim.UBE < 0.35 ? 'Emitterübergang: die Stufe ist noch hoch (U_BE zu klein)' : 'Kleine Stufe: Emitterübergang (in Durchlassrichtung; U_BE bestimmt ihre Höhe)'); ctx.label('cliff', !sim.hasC ? '' : sim.UBC() > 0.05 ? 'Auch der Kollektorübergang ist in Durchlassrichtung: die Klippe wird flacher' : sim.UBC() > -0.05 ? 'Kollektorübergang (keine Spannung angelegt, nur die eingebaute Steigung)' : 'Klippe: Kollektorübergang (in Sperrrichtung)'); }
      ctx.label('bump').hide = ctx.label('cliff').hide = !board.visible; if (!sim.hasC) ctx.label('cliff').hide = true;
      // 区域标签
      ctx.label('E').pos.set((-L + sim.xJE) / 2, 0.1, -Z - 0.4); ctx.label('B').pos.set(xBm, 0.1, -Z - 0.4); ctx.label('C').pos.set((sim.xJC + L) / 2 + 1, 0.1, -Z - 0.4); ctx.label('C').hide = !sim.hasC && V.cReveal < 0.5;
      ctx.label('jE').pos.set(sim.xJE - 0.1, 0.2, Z + 0.45); ctx.label('jC').pos.set(sim.xJC + 0.1, 0.2, Z + 0.45); ctx.label('jE').el.classList.add('left'); ctx.label('jC').el.classList.add('right'); ctx.label('jC').hide = !sim.hasC;
      if (MOS) { const ch = sim.e.filter(c => !c.dying && c.x > sim.xJE && c.x < sim.xJC).length; ctx.label('chan', sim.Vov() > 0.05 ? `Kanal: Das Gate zieht Elektronen unter das Glas (gerade ${ch})` : 'Hier gibt es noch keinen Kanal').pos.set(xBm + 0.5, 0.4, Z - 0.2); ctx.label('chan').el.classList.add('right'); }
      // 记录板
      chart.visible = V.chart > 0.01; chart.position.y = (1 - Math.min(1, V.chart)) * -14;
      if (chart.visible && (W.chartDirty || (W.t * 10 | 0) !== W._ct)) { W._ct = W.t * 10 | 0; W.chartDirty = false; drawChart(); }
      // 计数
      if (V.counters && W.cnt0 && false) { const st = sim.stats, d = k => st[k] - W.cnt0[k]; ctx.label('cnt', sim.hasC ? `Vom Emitter gestartet: ${d('IE')} = die Klippe hinab: ${d('IC')} + in der Basis ins Loch: ${d('rec')} (ein paar sind noch unterwegs)` : `Vom Emitter gestartet: ${d('IE')}, im P-Bereich ins Loch: ${d('rec')} (ein paar sind noch unterwegs)`).pos.set(0, 1.4, -Z - 0.2); ctx.label('cnt').hide = false; } else ctx.label('cnt').hide = true;
      if (V.counters && W.cnt0) { const st = sim.stats, d = k => Math.max(0, st[k] - W.cnt0[k]); W.info = sim.hasC ? `Zählen: vom Emitter gestartet <b>${d('IE')}</b> · die Klippe hinab <b>${d('IC')}</b> · in der Basis ins Loch <b>${d('rec')}</b><br><span style="color:var(--mut)">Je länger du zählst, desto genauer: gestartet ≈ Klippe + Löcher (ein paar sind noch unterwegs)</span>` : `Zählen: aus dem N-Bereich gestartet <b>${d('IE')}</b> · im P-Bereich ins Loch <b>${d('rec')}</b><br><span style="color:var(--mut)">Je länger du zählst, desto näher liegen beide Zahlen beisammen (ein paar sind noch unterwegs)</span>`; }
      // 飞行
      W.fly = W.fly.filter(f => { f.t += dt; const k = Math.min(1, f.t / f.life); f.m.position.copy(f.a).lerp(f.b, k); if (k >= 1) { f.m.visible = false; return false; } return true; });
    };

    /* ---------- 事件 ---------- */
    /* 导线里的电子只按"Netto"过界数走，且只有加了电压才走（零偏时绝不出现绕圈的电子） */
    W.netC = 0;
    W.handleEvents = function () {
      const R = sim.real(), onB = sim.UBE > 0.02, onC = sim.hasC && Math.abs(sim.UCE) > 0.02 && (onB || sim.UCE < -0.02);
      for (const ev of sim.events) {
        if (ev.type === 'inE') { if (sim.mos) { W.netE = Math.min(2, (W.netE || 0) + 1); if (onC && W.netE >= 1 && R.IE > 0) { W.netE--; wireDot('E', 1); } } else if (onB && R.IE > 0) wireDot('E', 1); }
        else if (ev.type === 'outE') W.netE = Math.max(-2, (W.netE || 0) - 1);
        else if (ev.type === 'inB') { if (onB && R.IB > 0) wireDot('B', 1); }
        else if (ev.type === 'outC' || ev.type === 'inC') {
          W.netC = Math.max(-2, Math.min(2, W.netC + (ev.type === 'outC' ? 1 : -1)));
          if (onC && W.netC >= 1 && R.IC > 0) { W.netC -= 1; wireDot('C', 1); }
          else if (onC && W.netC <= -1 && R.IC < 0) { W.netC += 1; wireDot('C', -1); }
        }
        else if (ev.type === 'fall') Engine.audio.blip(900, 0.25, 'sine', 0.1, 'fall', 50, 300);
        else if (ev.type === 'inj') Engine.audio.click(true);
        else if (ev.type === 'rec') Engine.audio.chime();
      }
      sim.events.length = 0;
    };
    W.pickHero = function (pred) { pred = pred || W.heroPred; const cand = sim.e.filter(c => !c.dying && (pred ? pred(c) : sim.region(c.x) === 'E')); W.hero = cand.sort((a, b) => Math.abs(a.x - (sim.xJE - 1.5)) - Math.abs(b.x - (sim.xJE - 1.5)))[0] || null; if (W.hero) { W.hero.hero = true; if (W.autoLaunch) W.launch(W.hero); } trailPts = []; return W.hero; };
    W.launch = function (c) {
      if (!c) return; c.x = sim.xJE - 0.7; c.z = Math.max(-Z * 0.6, Math.min(Z * 0.6, c.z)); c.vx = Math.sqrt(2 * 1.0 / C.M); c.vz *= 0.3; c.noScatter = true; c.t2 = 0;
      c.script = (c, dt) => { c.t2 += dt; if (c.t2 > 0.3) { c.noScatter = false; c.script = null; } }; trailPts = [];
    };
    W.heroPred = c => sim.region(c.x) === 'E';
    W.assignDopants = function () { };
    W.dopantList = () => atoms.filter(isDop).map(a => ({ x: a.x, z: a.z, reg: region(a.x) }));
    W.applySkin();
    return W;
  };
})();
