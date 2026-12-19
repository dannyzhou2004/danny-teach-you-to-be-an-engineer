/* 场景：实物视图（晶格、载流子、外电路、电流表）+ 能量展板。由 V（显示状态）驱动 */
(function () {
  const C = Sim.C, L = C.L, Z = C.Z, EG = C.EG;
  const AX = 0.6, BZ = 0.72, NXA = 31, NZA = 6;            // 晶格
  const YE = 0.34, RE = 0.11, RD = 0.05;                     // 自由电子高度、半径；键上电子半径
  const ZB = -4.4, SB = 0.5, YB0 = 0.7;                     // 展板位置、能量缩放
  const ZW = 3.7;                                            // 外电路所在的 z
  const MAX = 400;

  window.World = function (ctx) {
    const { scene } = ctx, sim = new Sim(), root = new THREE.Group(); scene.add(root);
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const W = {
      sim, root, hero: null, heroHole: null, t: 0,
      V: {}, dopants: [], fly: [], fx: [], wireDots: [], slides: [], netAcc: 0, counters: null
    };
    const V = W.V;
    W.defaults = function () {
      Object.assign(V, {
        atomR: 99, atomsOn: true, bondsOn: true, dotsOn: true, jiggle: 0, orbit: 0, pair: 0, carriersOn: true, dopantsOn: true,
        lamp: false, circuit: 'none', ammeterOn: false, board: 0, boardCarriers: true, boardBend: 1, boardDim: 0, boardFill: 1,
        phiWall: 0, flip: -1, fieldLines: 0, ionGlow: false, counters: false, slideAll: false, proj: false, arrowsOn: true,
        labels: [], egOn: true
      });
    };
    W.defaults();

    /* =============== 实物视图：晶格 =============== */
    const atoms = []; for (let i = 0; i < NXA; i++) for (let j = 0; j < NZA; j++) atoms.push({ i, j, x: -L + i * AX, z: -Z + j * BZ, d: 0 });
    const ci = Math.floor(NXA / 2), cj = 2, center = atoms.find(a => a.i === ci && a.j === cj);
    atoms.forEach(a => a.d = Math.hypot(a.x - center.x, (a.z - center.z) * 1.2));
    const aIdx = (i, j) => i * NZA + j;
    const bonds = [];
    for (let i = 0; i < NXA; i++) for (let j = 0; j < NZA; j++) {
      if (i < NXA - 1) bonds.push({ a: aIdx(i, j), b: aIdx(i + 1, j), h: true });
      if (j < NZA - 1) bonds.push({ a: aIdx(i, j), b: aIdx(i, j + 1), h: false });
    }
    bonds.forEach((b, k) => { const A = atoms[b.a], B = atoms[b.b]; b.mx = (A.x + B.x) / 2; b.mz = (A.z + B.z) / 2; b.d = Math.max(A.d, B.d); b.k = k; });
    const bondAt = (x, z) => { let best = 0, bd = 1e9; const i0 = Math.round((x + L) / AX), j0 = Math.round((z + Z) / BZ); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { if (i < 0 || j < 0 || i >= NXA || j >= NZA) continue; for (const k of [bondKey(i, j, true), bondKey(i, j, false)]) { if (k < 0) continue; const b = bonds[k], d = (b.mx - x) ** 2 + (b.mz - z) ** 2; if (d < bd) { bd = d; best = k; } } } return best; };
    function bondKey(i, j, h) { return lookup[(i * NZA + j) * 2 + (h ? 0 : 1)]; }
    const lookup = []; { let k = 0; for (let i = 0; i < NXA; i++) for (let j = 0; j < NZA; j++) { lookup.push(i < NXA - 1 ? k++ : -1); lookup.push(j < NZA - 1 ? k++ : -1); } }
    const dotPos = (b, s, out) => { const A = atoms[b.a], B = atoms[b.b], f = s ? 0.62 : 0.38; return out.set(A.x + (B.x - A.x) * f + (b.h ? 0 : (s ? 0.05 : -0.05)), 0.02, A.z + (B.z - A.z) * f + (b.h ? (s ? 0.05 : -0.05) : 0)); };

    const atomM = new THREE.MeshStandardMaterial({ roughness: 0.55, color: 0xffffff }), bondM = new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true, opacity: 0.9 }), dotM = new THREE.MeshStandardMaterial({ roughness: 0.4 });
    const atomMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 16, 10), atomM, atoms.length); root.add(atomMesh);
    atomMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(atoms.length * 3), 3);
    const bondMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 6), bondM, bonds.length); root.add(bondMesh);
    const dotMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(RD, 8, 6), dotM, bonds.length * 2); root.add(dotMesh);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), p2 = new THREE.Vector3();
    const qH = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2), qV = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), Math.PI / 2);
    /* A1/A2 用的环绕电子 */
    const orbitDots = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(RD * 1.5, 12, 8), dotM); m.visible = false; root.add(m); orbitDots.push(m); }
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.008, 6, 64), new THREE.MeshBasicMaterial({ color: 0x8a8f9f, transparent: true, opacity: 0.5 })); orbitRing.rotation.x = Math.PI / 2; root.add(orbitRing);
    const orbitRing2 = orbitRing.clone(); root.add(orbitRing2);

    /* =============== 载流子 =============== */
    const sph = new THREE.SphereGeometry(RE, 18, 12);
    const eM = new THREE.MeshStandardMaterial({ roughness: 0.25 });
    const eMesh = new THREE.InstancedMesh(sph, eM, MAX); root.add(eMesh);
    const ringG = new THREE.TorusGeometry(0.085, 0.022, 8, 24); ringG.rotateX(Math.PI / 2);
    const holeM = new THREE.MeshStandardMaterial({ roughness: 0.4, emissiveIntensity: 1 });
    const hMesh = new THREE.InstancedMesh(ringG, holeM, MAX); root.add(hMesh);
    const glowM = (c) => new THREE.PointsMaterial({ map: ctx.tex.glow, color: c, size: 0.7, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    function pts(c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); const o = new THREE.Points(g, glowM(c)); root.add(o); return o; }
    const hGlow = pts(0xff3355), eGlow = pts(0x3fb8ff);
    const heroM = new THREE.MeshStandardMaterial({ roughness: 0.2, emissiveIntensity: 0.6 });
    const heroMesh = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.5, 24, 16), heroM); root.add(heroMesh);
    const heroHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0x55ccff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); heroHalo.scale.set(1.2, 1.2, 1); root.add(heroHalo);
    const holeHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0xff5570, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); holeHalo.scale.set(1.0, 1.0, 1); root.add(holeHalo);
    const slideBalls = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(RD * 1.2, 10, 8), dotM); m.visible = false; root.add(m); slideBalls.push(m); }

    /* 杂质原子与离子符号 */
    const dopG = new THREE.SphereGeometry(0.2, 18, 12);
    const pM = new THREE.MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.45 }), bM = new THREE.MeshStandardMaterial({ color: 0x8b4fd6, roughness: 0.45 });
    const dopPool = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(dopG, pM); m.visible = false; root.add(m); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.plus, transparent: true, depthWrite: false })); s.scale.set(0.3, 0.3, 1); s.visible = false; root.add(s); dopPool.push({ m, s }); }

    /* 电场线（晶体上方） */
    const fieldArrows = []; for (let k = 0; k < 5; k++) { const a = new THREE.ArrowHelper(v3(-1, 0, 0), v3(), 1, 0xe07a1f, 0.28, 0.18); a.userData.z = -1.6 + k * 0.8; root.add(a); fieldArrows.push(a); }

    /* 电位墙（晶体前沿，实测电压的剖面） */
    const NW = 120;
    const wallG = new THREE.BufferGeometry(), wallP = new Float32Array((NW + 1) * 2 * 3), wallI = [];
    for (let i = 0; i < NW; i++) { const a = i * 2; wallI.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    wallG.setAttribute('position', new THREE.BufferAttribute(wallP, 3)); wallG.setIndex(wallI);
    const wall = new THREE.Mesh(wallG, new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); root.add(wall);
    const wallBase = new THREE.Mesh(new THREE.BoxGeometry(2 * L, 0.06, 0.12), new THREE.MeshBasicMaterial({ color: 0xb45309 })); wallBase.position.set(0, 0.03, Z + 1.15); root.add(wallBase);
    const lineMat = c => new THREE.LineBasicMaterial({ color: c, transparent: true });
    const wallTop = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NW + 1) * 3), 3)), lineMat(0xd97706)); root.add(wallTop);
    const flipLine = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NW + 1) * 3), 3)), lineMat(0xd97706)); root.add(flipLine);
    const ZWALL = Z + 1.15;
    const phi = x => { const B = sim.B(), k = 0.85 * Math.min(1, 2.6 / Math.max(0.01, B * 0.85)); return (B - sim.Ec(x)) * k; };      // 电位剖面高度（N 区高）

    /* =============== 外电路 =============== */
    const metalM = new THREE.MeshStandardMaterial({ color: 0xb9bcc4, roughness: 0.3, metalness: 0.8 });
    const contacts = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 2 * Z + 0.6), metalM); m.position.set(s * (L + 0.3), 0.05, 0); root.add(m); return m; });
    const wpts = [v3(-L - 0.3, 0.1, Z + 0.3), v3(-L - 0.3, 0.1, ZW), v3(-4.3, 0.1, ZW), v3(-1.7, 0.1, ZW), v3(1.5, 0.1, ZW), v3(3.9, 0.1, ZW), v3(L + 0.3, 0.1, ZW), v3(L + 0.3, 0.1, Z + 0.3)];
    const wireMs = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ roughness: 0.45 }));
    const wires = [];
    function tube(a, b, m) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, a.distanceTo(b), 10), m); c.position.copy(a).lerp(b, 0.5); c.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); root.add(c); wires.push(c); return c; }
    const segWire = [[0, 1, 0], [1, 2, 0], [3, 4, 1], [5, 6, 2], [6, 7, 2]].map(([a, b, m]) => tube(wpts[a], wpts[b], wireMs[m]));
    const shortWire = tube(wpts[2], wpts[3], wireMs[1]);
    const ammWire = tube(wpts[4], wpts[5], wireMs[1]);
    const batt = new THREE.Group(); root.add(batt); batt.position.set(-3.0, 0.42, ZW);
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 2.0, 24), new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.5 })); bBody.rotation.z = Math.PI / 2; batt.add(bBody);
    const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.6, 24), new THREE.MeshStandardMaterial({ color: 0xd9a400, roughness: 0.4 })); bCap.rotation.z = Math.PI / 2; batt.add(bCap);
    const bTip = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 16), metalM); bTip.rotation.z = Math.PI / 2; batt.add(bTip);
    const plusS = ctx.textSprite('+', { color: '#fff', bg: '#d92d20', h: 0.55 }), minusS = ctx.textSprite('−', { color: '#fff', bg: '#1e3a8a', h: 0.55 }); root.add(plusS); root.add(minusS);
    /* 电流表（实物） */
    const amm = new THREE.Group(); root.add(amm); amm.position.set(2.7, 0.75, ZW);
    /* 完整电路（和开头电路图一样）：电池 + 二极管 + 灯泡。电池电压 W.Vsrc，灯泡电阻 W.Rlamp；二极管两端电压由电路解出 */
    const lamp = Engine.makeLamp(ctx); lamp.position.set(-0.1, 0.05, ZW); root.add(lamp);
    W.Vsrc = 2; W.Rlamp = 150;
    W.solve = function () {
      const Vs = W.Vsrc, Rl = W.Rlamp; let lo = Math.min(0, Vs), hi = Math.max(0, Vs);
      for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; sim.V = Math.max(-3, Math.min(0.72, m)); const f = Vs - m - sim.realI() * Rl; if (f > 0) lo = m; else hi = m; }
      W.Vd = (lo + hi) / 2; sim.V = Math.max(-3, Math.min(0.72, W.Vd));
    };
    const ammBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 0.35), new THREE.MeshStandardMaterial({ color: 0xe0503a, roughness: 0.5 })); amm.add(ammBody);
    const ammCv = document.createElement('canvas'); ammCv.width = 512; ammCv.height = 340; const ammG = ammCv.getContext('2d');
    const ammTex = new THREE.CanvasTexture(ammCv); ammTex.colorSpace = THREE.SRGBColorSpace;
    const ammFace = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: ammTex })); ammFace.position.z = 0.18; amm.add(ammFace);
    let ammLast = '';
    function drawAmm(I) {
      const s = fmtI(I); if (s === ammLast) return; ammLast = s;
      const g = ammG, w = 512, h = 340; g.fillStyle = '#f4efe3'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#222'; g.font = '800 34px sans-serif'; g.textAlign = 'left'; g.fillText('Amperemeter', 22, 46); g.textAlign = 'right'; g.font = '700 28px sans-serif'; g.fillText('A', w - 22, 46);
      const cx = w / 2, cy = 300, r = 200, a0 = Math.PI * 1.15, a1 = Math.PI * 1.85;
      g.strokeStyle = '#333'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
      const labs = ['1p', '1n', '1µ', '1m', '1']; labs.forEach((t, k) => { const a = a0 + (a1 - a0) * k / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 14), cy + Math.sin(a) * (r - 14)); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); g.font = '600 22px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#444'; g.fillText(t, cx + Math.cos(a) * (r - 38), cy + Math.sin(a) * (r - 38) + 8); });
      const lv = Math.abs(I) < 1e-12 ? 0 : Math.min(1, Math.max(0, (Math.log10(Math.abs(I)) + 12) / 12));
      const a = a0 + (a1 - a0) * lv; g.strokeStyle = I < 0 ? '#1e3a8a' : '#c0262d'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20)); g.stroke();
      g.fillStyle = '#16200f'; g.fillRect(cx - 150, 190, 300, 70); g.fillStyle = '#bfe3a8'; g.font = '800 46px "Courier New",monospace'; g.textAlign = 'center'; g.fillText(s, cx, 242);
      g.fillStyle = '#555'; g.font = '600 20px sans-serif'; g.fillText('Logarithmische Skala', cx, h - 8);
      ammTex.needsUpdate = true;
    }
    W.fmtI = fmtI;
    function fmtI(I) { const a = Math.abs(I), s = I < -1e-30 ? '−' : ''; if (a < 1e-15) return '0 A'; const u = [[1, 'A'], [1e-3, 'mA'], [1e-6, 'µA'], [1e-9, 'nA'], [1e-12, 'pA'], [1e-15, 'fA']]; for (const [m, n] of u) if (a >= m * 0.9995) return s + (a / m).toPrecision(3) + ' ' + n; return s + (a / 1e-15).toPrecision(3) + ' fA'; }
    const wireDotPool = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), eM); m.visible = false; root.add(m); wireDotPool.push(m); }
    const chevM = new THREE.MeshBasicMaterial({ color: 0xd97706, transparent: true });
    const chevs = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 12), chevM); root.add(m); chevs.push({ m, s: i / 16 }); }
    let chevPh = 0;
    /* 晶体上方的电流箭头 */
    function flatArrow(color) { const s = new THREE.Shape(); s.moveTo(-1, -0.16); s.lineTo(0.55, -0.16); s.lineTo(0.55, -0.38); s.lineTo(1, 0); s.lineTo(0.55, 0.38); s.lineTo(0.55, 0.16); s.lineTo(-1, 0.16); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false })); root.add(m); return m; }
    const arI = flatArrow(0xd97706), arE = flatArrow(0x1f5fe0), arH = flatArrow(0xe63a4f);

    /* =============== 能量展板 =============== */
    const board = new THREE.Group(); root.add(board);
    const BW = 2 * L + 1.8, BH = 8.6;
    const boardM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), boardM); panel.position.set(0, YB0 + BH / 2, ZB - 0.05); board.add(panel);
    const frameM = new THREE.MeshStandardMaterial({ color: 0x3b3330, roughness: 0.6 });
    [[0, YB0 + BH, BW + 0.3, 0.16], [0, YB0, BW + 0.3, 0.16], [-BW / 2, YB0 + BH / 2, 0.16, BH], [BW / 2, YB0 + BH / 2, 0.16, BH]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), frameM); m.position.set(x, y, ZB - 0.05); board.add(m); });
    const legs = [-BW / 2 + 0.8, BW / 2 - 0.8].map(x => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, YB0, 0.16), frameM); m.position.set(x, YB0 / 2, ZB - 0.05); board.add(m); return m; });
    const boardTitle = ctx.textSprite('Energiediagramm: Elektronen desselben Kristalls nach Energie geordnet (kein Schaltbild)', { color: '#3b3330', h: 0.5 }); boardTitle.position.set(0, YB0 + BH + 0.55, ZB); board.add(boardTitle);
    const EMIN = -EG - 0.9;
    const Yb = E => YB0 + 0.6 + SB * (E - EMIN);
    /* 能量轴 */
    const bAx = new THREE.ArrowHelper(v3(0, 1, 0), v3(-L - 0.5, YB0 + 0.3, ZB + 0.05), BH - 0.6, 0x3b3330, 0.4, 0.25); board.add(bAx);
    const bAxX = new THREE.ArrowHelper(v3(1, 0, 0), v3(-L - 0.5, YB0 + 0.3, ZB + 0.05), 2 * L + 1.1, 0x3b3330, 0.4, 0.25); board.add(bAxX);
    /* 能带区域：导带（上）和价带（下）的填色带 + 边界线 */
    function bandStrip(color, op) {
      const g = new THREE.BufferGeometry(), n = NW, pos = new Float32Array((n + 1) * 2 * 3), idx = [];
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); board.add(m);
      const ln = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 3), 3)), new THREE.LineBasicMaterial({ color })); board.add(ln);
      return { m, ln };
    }
    const cStrip = bandStrip(0x5fb0f0, 0.28), vStrip = bandStrip(0x9b7fd0, 0.3);
    const bandE = x => V.boardBend * sim.Ec(x);
    function updateBands() {
      const cp = cStrip.m.geometry.attributes.position.array, vp = vStrip.m.geometry.attributes.position.array, cl = cStrip.ln.geometry.attributes.position.array, vl = vStrip.ln.geometry.attributes.position.array;
      for (let i = 0; i <= NW; i++) {
        const x = -L + 2 * L * i / NW, ec = bandE(x), ev = ec - EG, z = ZB + 0.02;
        cp.set([x, Yb(ec), z], i * 6); cp.set([x, Yb(ec) + 1.0, z], i * 6 + 3);
        vp.set([x, Yb(ev), z], i * 6); vp.set([x, Yb(ev) - 1.0, z], i * 6 + 3);
        cl.set([x, Yb(ec), z + 0.01], i * 3); vl.set([x, Yb(ev), z + 0.01], i * 3);
      }
      [cStrip, vStrip].forEach(s => { s.m.geometry.attributes.position.needsUpdate = true; s.ln.geometry.attributes.position.needsUpdate = true; s.m.geometry.computeBoundingSphere(); s.ln.geometry.computeBoundingSphere(); });
    }
    /* 座位（价带里的电子）：每列对应晶格的一列原子 */
    const NSR = 3, seats = []; for (let i = 0; i < NXA; i++) for (let r = 0; r < NSR; r++) seats.push({ i, r, x: -L + i * AX });
    const seatMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 12, 8), dotM, seats.length); board.add(seatMesh);
    const seatPos = (k, out) => { const s = seats[k], ev = bandE(s.x) - EG; return out.set(s.x, Yb(ev) - 0.2 - s.r * 0.3, ZB + 0.1); };
    const seatOf = (x, z) => { const i = Math.max(0, Math.min(NXA - 1, Math.round((x + L) / AX))), r = Math.max(0, Math.min(NSR - 1, Math.floor((z + Z) / (2 * Z) * NSR))); return i * NSR + r; };
    const bE = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 16, 12), eM, MAX); board.add(bE);
    const bH = new THREE.InstancedMesh(new THREE.TorusGeometry(0.15, 0.035, 8, 24), holeM, MAX); board.add(bH);
    const boardElecPos = (c, out) => { const ec = bandE(c.x); return out.set(c.x, Yb(ec) + 0.24 + (c.z + Z) / (2 * Z) * 0.55, ZB + 0.12); };
    W.boardElecPos = boardElecPos; W.seatPos = seatPos; W.seatOf = seatOf; W.Yb = Yb; W.bandE = bandE;
    /* 投影线：同一个 x */
    const projL = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 3), 3)), new THREE.LineDashedMaterial({ color: 0x1f5fe0, dashSize: 0.25, gapSize: 0.15, transparent: true })); root.add(projL);
    const guide = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([v3(-L, 0, -Z - 0.2), v3(-L, YB0, ZB), v3(L, 0, -Z - 0.2), v3(L, YB0, ZB), v3(0, 0, -Z - 0.2), v3(0, YB0, ZB)]), new THREE.LineDashedMaterial({ color: 0x8a7f74, dashSize: 0.2, gapSize: 0.15, transparent: true, opacity: 0.8 })); guide.computeLineDistances(); root.add(guide);
    /* E_g 标尺 */
    const egA = new THREE.ArrowHelper(v3(0, 1, 0), v3(), 1, 0x6b5f55, 0.25, 0.16), egB = new THREE.ArrowHelper(v3(0, -1, 0), v3(), 1, 0x6b5f55, 0.25, 0.16); board.add(egA); board.add(egB);
    /* 飞行动画 */
    const flyPool = []; for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), dotM); m.visible = false; root.add(m); flyPool.push(m); }
    W.flyTo = function (a, b, life, mat, done) { const m = flyPool.find(x => !x.visible); if (!m) { done && done(); return; } m.material = mat || dotM; m.visible = true; m.position.copy(a); W.fly.push({ m, a: a.clone(), b: b.clone(), t: 0, life, done }); };
    W.mats = { dotM, eM };
    /* 特效 */
    const fxPool = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; root.add(s); fxPool.push(s); }
    function fx(pos, color, size, life, vy) { const s = fxPool.find(f => !f.visible); if (!s) return; s.visible = true; s.position.copy(pos); s.material.color.set(color); s.userData = { t: 0, life, size, vy: vy || 0 }; }
    W.fx = fx;

    /* =============== 标签 =============== */
    const Lb = (id, t, cls) => ctx.label(id, t, cls);
    Lb('crys', 'Siliziumkristall: Blick von oben auf eine Atomlage', 'axis'); Lb('atom', 'Siliziumatom', 'dim'); Lb('outer', '4 Valenzelektronen', 'hero'); Lb('bond', 'Kovalente Bindung: Zwei Atome teilen sich ein Elektronenpaar', 'warn');
    Lb('hero', 'Blaui (freies Elektron)', 'hero'); Lb('hole', 'Loch: In der Bindung fehlt ein Elektron', 'holel');
    Lb('pAtom', 'Phosphor P: 5 Valenzelektronen', 'term2'); Lb('bAtom', 'Bor B: 3 Valenzelektronen', 'term3');
    Lb('nReg', 'n-Gebiet', 'zone'); Lb('pReg', 'p-Gebiet', 'zone');
    Lb('board', 'Energiediagramm (vereinfachte Darstellung)', 'axis'); Lb('bAxE', '↑ Elektronenenergie', 'axis'); Lb('bAxX', 'Position x: wie im Kristall davor →', 'dim');
    Lb('cb', 'Energiebereich freier Elektronen (Leitungsband)', 'big'); Lb('vb', 'Gebundene Elektronen (Valenzband: besetzte Plätze)', 'big'); Lb('eg', 'Bandlücke E_g: Mindestenergie zum Lösen aus der Bindung', 'dim');
    Lb('bhole', 'Loch = freier Platz im unteren Band', 'holel');
    Lb('field', 'Elektrisches Feld E: von ⊕ nach ⊖ (N → P)', 'warn'); Lb('dep', 'Raumladungszone: Nur ortsfeste Ionen bleiben zurück', 'warn');
    Lb('phi', 'Potenzial φ(x): gemessene Spannung entlang des Kristalls', 'phi'); Lb('phiHi', 'hoch', 'phi'); Lb('phiLo', 'niedrig', 'phi');
    Lb('batt', '', 'dim'); Lb('lampL', '', ''); Lb('amm', '', 'dim'); Lb('cur', '', 'curl'); Lb('curE', '', 'curE'); Lb('curH', '', 'curH'); Lb('wireE', 'Elektronen im Draht bewegen sich gegen die Stromrichtung', 'dim');
    Lb('cnt', '', 'cnt'); Lb('cP', '', 'term'); Lb('cN', '', 'term'); Lb('minor', 'Minoritätsladungsträger', 'holel');

    /* =============== 皮肤 =============== */
    W.applySkin = function () {
      const s = Engine.SKINS[ctx.skin], doc = ctx.skin === 'doc';
      bondM.color.set(doc ? 0x3a4a6a : 0xb8b2a8);
      dotM.color.set(doc ? 0x7f8db8 : 0x6d7a9e); dotM.emissive.set(doc ? 0x101830 : 0);
      eM.color.set(s.e); eM.emissive.set(s.eEm); eM.emissiveIntensity = doc ? 0.9 : 0;
      holeM.color.set(s.hole); holeM.emissive.set(s.holeEm);
      heroM.color.set(s.hero); heroM.emissive.set(doc ? 0x2fb8ff : 0x00395f);
      eGlow.visible = hGlow.visible = doc;
      boardM.color.set(doc ? 0x101626 : 0xfffdf8); boardM.opacity = doc ? 0.85 : 0.85;
      frameM.color.set(doc ? 0x56627c : 0x3b3330);
      metalM.color.set(s.metal);
      boardTitle.setText('Energiediagramm: Elektronen desselben Kristalls nach Energie geordnet (kein Schaltbild)', doc ? '#dbe6ff' : '#3b3330');
      [bAx, bAxX].forEach(a => a.setColor(doc ? 0xdbe6ff : 0x3b3330));
    };

    /* =============== 主绘制 =============== */
    let bandKey = '';
    const tmp = new THREE.Vector3();
    function freePos(c, out) {
      let y = YE;
      if (c.born && c.age < 0.5) { const b = bonds[bondAt(c.x, c.z)]; dotPos(b, 1, tmp); const k = c.age / 0.5; out.set(tmp.x + (c.x - tmp.x) * k, tmp.y + (YE - tmp.y) * (1 - (1 - k) ** 3), tmp.z + (c.z - tmp.z) * k); return out; }
      if (c.dying && c.partner) { const b = bonds[bondAt(c.partner.x, c.partner.z)]; dotPos(b, 0, tmp); const k = Math.min(1, (c.dieT || 0) / 0.42); out.set(c.x + (tmp.x - c.x) * k, YE + (tmp.y - YE) * k * k, c.z + (tmp.z - c.z) * k); return out; }
      if (c.orbitAt) { const a = c.orbitAt, ang = W.t * 2.2 + c.id; return out.set(a.x + Math.cos(ang) * 0.42, 0.12, a.z + Math.sin(ang) * 0.42); }
      return out.set(c.x, y, c.z);
    }
    W.freePos = freePos;
    W.holeBondPos = (h, out) => dotPos(bonds[bondAt(h.x, h.z)], 0, out);

    W.draw = function (dt) {
      const s = Engine.SKINS[ctx.skin], doc = ctx.skin === 'doc';
      W.t += dt;
      /* --- 晶格 --- */
      const col = new THREE.Color();
      const dopSet = new Map(); W.dopants.forEach(d => dopSet.set(d.atom, d));
      atoms.forEach((a, k) => {
        let vis = V.atomsOn ? Math.max(0, Math.min(1, (V.atomR - a.d) / 0.6 + 1)) : 0;
        if (V.atomR < 0.1 && a !== center) vis = 0; if (V.pair && (a === center || (a.i === ci + 1 && a.j === cj))) vis = 1;
        const jig = V.jiggle * 0.03;
        p.set(a.x + (jig ? (Math.random() - 0.5) * jig : 0), 0, a.z + (jig ? (Math.random() - 0.5) * jig : 0));
        const d = dopSet.get(k);
        sc.setScalar(d && V.dopantsOn ? 0 : vis); mtx.compose(p, q, sc); atomMesh.setMatrixAt(k, mtx);
        col.set(doc ? 0x6e7896 : 0x9aa0ae); atomMesh.setColorAt(k, col);
      });
      atomMesh.instanceMatrix.needsUpdate = true; atomMesh.instanceColor.needsUpdate = true;
      const holeBonds = new Set();
      if (V.carriersOn) for (const h of sim.h) { if (h.hidden || (h.dying && (h.dieT || 0) > 0.4)) continue; if (h.orbitHole) continue; holeBonds.add(bondAt(h.x, h.z)); }
      W.slides = W.slides.filter(sl => (sl.t += dt) < 0.28);
      const slideTo = new Set(W.slides.map(sl => sl.to));
      bonds.forEach((b, k) => {
        const A = atoms[b.a], B = atoms[b.b];
        let vis = V.atomsOn && V.bondsOn ? Math.max(0, Math.min(1, (V.atomR - b.d) / 0.6 + 1)) : 0;
        if (V.pair && k === lookup[(ci * NZA + cj) * 2]) vis = Math.min(1, V.pair);
        if (V.atomR < 0.1 && !(V.pair && k === lookup[(ci * NZA + cj) * 2])) vis = 0;
        p.set(b.mx, 0, b.mz); sc.set(vis, (b.h ? AX : BZ) * Math.max(vis, 0.001), vis); mtx.compose(p, b.h ? qH : qV, sc); bondMesh.setMatrixAt(k, mtx);
        const dv = V.dotsOn ? vis : 0;
        for (let sd = 0; sd < 2; sd++) {
          dotPos(b, sd, p); if (V.jiggle) { p.x += (Math.random() - 0.5) * 0.04 * V.jiggle; p.z += (Math.random() - 0.5) * 0.04 * V.jiggle; }
          const hide = (sd === 0 && (holeBonds.has(k) || slideTo.has(k)));
          sc.setScalar(hide ? 0 : dv); mtx.compose(p, q, sc); dotMesh.setMatrixAt(k * 2 + sd, mtx);
        }
      });
      bondMesh.instanceMatrix.needsUpdate = true; dotMesh.instanceMatrix.needsUpdate = true;
      slideBalls.forEach((m, i) => { const sl = W.slides[i]; if (!sl) { m.visible = false; return; } m.visible = true; dotPos(bonds[sl.from], 0, p); dotPos(bonds[sl.to], 0, p2); const k = Math.min(1, sl.t / 0.26); m.position.copy(p).lerp(p2, k * k * (3 - 2 * k)); m.position.y += Math.sin(k * Math.PI) * 0.12; });
      /* A1/A2 环绕电子 */
      orbitDots.forEach(m => m.visible = false); orbitRing.visible = orbitRing2.visible = false;
      if (V.orbit) {
        const n2 = V.pair ? 2 : 1;
        for (let a = 0; a < n2; a++) {
          const A = a ? atoms[aIdx(ci + 1, cj)] : center, ring = a ? orbitRing2 : orbitRing;
          ring.visible = true; ring.position.set(A.x, 0.02, A.z); ring.material.opacity = 0.5 * V.orbit;
          for (let k = 0; k < 4; k++) {
            const m = orbitDots[a * 4 + k]; m.visible = true;
            let ang = W.t * 1.3 + k * Math.PI / 2 + a * 0.4;
            let x = A.x + Math.cos(ang) * 0.5, z = A.z + Math.sin(ang) * 0.5;
            if (V.pair && ((a === 0 && k === 0) || (a === 1 && k === 2))) { const b = bonds[lookup[(ci * NZA + cj) * 2]]; dotPos(b, a, p); const f = Math.min(1, V.pair); x = x + (p.x - x) * f; z = z + (p.z - z) * f; }
            m.position.set(x, 0.03, z); m.scale.setScalar(V.orbit);
          }
        }
      }
      /* --- 杂质 --- */
      dopPool.forEach(d => { d.m.visible = d.s.visible = false; });
      if (V.dopantsOn) W.dopants.forEach((d, i) => {
        const P = dopPool[i]; if (!P) return; const a = atoms[d.atom];
        P.m.visible = true; P.m.material = d.type === 'n' ? pM : bM; P.m.position.set(a.x, 0, a.z); P.m.scale.setScalar(d.reveal == null ? 1 : d.reveal);
        const bare = sim.mode === 'joined' && Math.abs(a.x) < sim.W() / 2 && sim.bend > 0.05;
        P.s.visible = d.ionized && (d.reveal == null || d.reveal > 0.5); P.s.material.map = d.type === 'n' ? ctx.tex.plus : ctx.tex.minus; P.s.position.set(a.x, 0.42, a.z);
        const glow = V.ionGlow && bare; P.s.scale.setScalar(glow ? 0.42 : 0.28); P.s.material.opacity = V.ionGlow ? (bare ? 1 : 0.35) : 0.9;
      });
      /* --- 自由电子与空穴（实物） --- */
      let n = 0; const eg = eGlow.geometry.attributes.position.array;
      if (V.carriersOn) for (const c of sim.e) { if (c.hidden || c === W.hero || n >= MAX) continue; freePos(c, p); const k = c.dying ? Math.max(0.01, 1 - Math.max(0, (c.dieT || 0) - 0.38) / 0.12) : 1; sc.setScalar(k); mtx.compose(p, q, sc); eMesh.setMatrixAt(n, mtx); eg.set([p.x, p.y, p.z], n * 3); n++; }
      eMesh.count = n; eMesh.instanceMatrix.needsUpdate = true; eGlow.geometry.setDrawRange(0, n); eGlow.geometry.attributes.position.needsUpdate = true;
      let m2 = 0; const hg = hGlow.geometry.attributes.position.array;
      if (V.carriersOn) for (const h of sim.h) {
        if (h.hidden || m2 >= MAX) continue;
        const k = bondAt(h.x, h.z);
        if ((V.slideAll || h === W.heroHole) && h.lastBond != null && h.lastBond !== k && W.slides.length < 20) { W.slides.push({ from: k, to: h.lastBond, t: 0 }); }
        h.lastBond = k;
        dotPos(bonds[k], 0, p); let a = 1; if (h.dying) a = Math.max(0.01, 1 - (h.dieT || 0) / 0.42); if (h.born && h.age < 0.3) a = Math.max(0.01, h.age / 0.3);
        sc.setScalar(a); mtx.compose(p, q, sc); hMesh.setMatrixAt(m2, mtx); hg.set([p.x, p.y, p.z], m2 * 3); m2++;
      }
      hMesh.count = m2; hMesh.instanceMatrix.needsUpdate = true; hGlow.geometry.setDrawRange(0, m2); hGlow.geometry.attributes.position.needsUpdate = true;
      /* 主角 */
      const H = W.hero;
      if (H && V.carriersOn && sim.e.includes(H) && !H.hidden) { freePos(H, p); heroMesh.visible = true; heroHalo.visible = !W.fp; heroMesh.position.copy(p); heroHalo.position.copy(p); heroHalo.material.opacity = doc ? 0.9 : 0.5; ctx.label('hero').pos.copy(p).add(v3(0, 0.4, 0)); ctx.label('hero').hide = false; }
      else { heroMesh.visible = heroHalo.visible = false; ctx.label('hero').hide = true; }
      const HH = W.heroHole;
      if (HH && sim.h.includes(HH) && V.carriersOn) { W.holeBondPos(HH, p); holeHalo.visible = true; holeHalo.position.copy(p); ctx.label('hole').pos.copy(p).add(v3(0, -0.15, 0.3)); ctx.label('hole').hide = false; ctx.label('hole').el.classList.add('below'); }
      else { holeHalo.visible = false; ctx.label('hole').hide = true; }
      /* --- 电场线 --- */
      const Wd = sim.W(), joined = sim.mode === 'joined';
      fieldArrows.forEach(a => { a.visible = V.fieldLines > 0.02 && joined; if (!a.visible) return; a.position.set(Wd / 2 + 0.15, 0.55, a.userData.z); a.setLength(Math.max(0.3, Wd + 0.3) * V.fieldLines, 0.28, 0.18); });
      ctx.label('field').pos.set(0, 0.95, -Z); ctx.label('field').hide = !(V.fieldLines > 0.3 && joined);
      ctx.label('dep').pos.set(0, 0.6, Z + 0.25); ctx.label('dep').hide = !(V.ionGlow && joined && Wd > 0.4); ctx.label('dep').el.classList.add('below');
      /* --- 电位墙 --- */
      const showWall = V.phiWall > 0.01 && joined;
      wall.visible = wallTop.visible = wallBase.visible = showWall;
      if (showWall) {
        const wp = wallTop.geometry.attributes.position.array;
        for (let i = 0; i <= NW; i++) { const x = -L + 2 * L * i / NW, hgt = 0.05 + phi(x) * V.phiWall; wallP.set([x, 0, ZWALL], i * 6); wallP.set([x, hgt, ZWALL], i * 6 + 3); wp.set([x, hgt, ZWALL], i * 3); }
        wallG.attributes.position.needsUpdate = true; wallG.computeBoundingSphere(); wallTop.geometry.attributes.position.needsUpdate = true; wallTop.geometry.computeBoundingSphere();
        ctx.label('phi').pos.set(-L + 1.5, phi(-L) + 0.9, ZWALL); ctx.label('phiHi').pos.set(L - 0.6, phi(L) + 0.4, ZWALL); ctx.label('phiLo').pos.set(-L + 0.6, phi(-L) + 0.4, ZWALL);
      }
      ctx.label('phi').hide = ctx.label('phiHi').hide = ctx.label('phiLo').hide = !showWall;
      flipLine.visible = V.flip >= 0 && V.flip < 1;
      if (flipLine.visible) {
        const fp = flipLine.geometry.attributes.position.array, k = V.flip;
        for (let i = 0; i <= NW; i++) { const x = -L + 2 * L * i / NW, a = phi(x), yb = Yb(sim.Ec(x)); fp.set([x, a + (yb - a) * k, ZWALL + (ZB + 0.15 - ZWALL) * k], i * 3); }
        flipLine.geometry.attributes.position.needsUpdate = true; flipLine.geometry.computeBoundingSphere();
      }
      /* --- 外电路 --- */
      const circ = V.circuit, hasW = circ !== 'none', hasB = circ === 'battery';
      contacts.forEach(c => c.visible = hasW); wires.forEach(w => w.visible = hasW); shortWire.visible = hasW && !hasB; batt.visible = hasB;
      amm.visible = hasW && V.ammeterOn; ammWire.visible = hasW && !V.ammeterOn;
      const volt = V.lamp ? W.Vsrc : sim.mode === 'slab' ? sim.Vs : sim.V, plusLeft = volt >= 0;
      lamp.visible = V.lamp && hasB; lamp.setGlow(V.lamp ? sim.realI() * W.Rlamp / 2.3 : 0);
      ctx.label('lampL', `Glühlampe (${W.Rlamp} Ω)`).pos.set(-0.1, 1.45, ZW); ctx.label('lampL').hide = !lamp.visible;
      bCap.position.x = plusLeft ? -0.7 : 0.7; bTip.position.x = plusLeft ? -1.07 : 1.07;
      plusS.visible = minusS.visible = hasB; plusS.position.set(plusLeft ? -4.0 : -2.0, 1.15, ZW); minusS.position.set(plusLeft ? -2.0 : -4.0, 1.15, ZW);
      wireMs[0].color.set(hasB ? (plusLeft ? 0xd92d20 : 0x1e3a8a) : 0x777777); wireMs[2].color.set(hasB ? (plusLeft ? 0x1e3a8a : 0xd92d20) : 0x777777); wireMs[1].color.set(0x777777);
      ctx.label('batt', hasB ? `Batterie ${Math.abs(volt).toFixed(2)} V (+ ${plusLeft ? 'links' : 'rechts'}${joined ? (plusLeft ? ', p-Gebiet' : ', n-Gebiet') : ''})` : 'Direkte Drahtverbindung ohne Batterie').pos.set(-3.0, 0.1, ZW + 0.7); ctx.label('batt').el.classList.add('below'); ctx.label('batt').hide = !hasW;
      const I = sim.realI();
      if (amm.visible) drawAmm(I);
      ctx.label('amm', sim.mode === 'slab' ? 'Probe: 1 cm lang, 1 mm² Querschnitt' : 'Strom durch eine echte Siliziumdiode').pos.set(2.7, 0.0, ZW + 0.5); ctx.label('amm').el.classList.add('below'); ctx.label('amm').hide = !amm.visible;
      const tP = ctx.label('cP', joined ? (hasB ? (plusLeft ? 'p-Seite an +' : 'p-Seite an −') : 'p-Seite') : (hasB ? (plusLeft ? 'links an +' : 'links an −') : '')), tN = ctx.label('cN', joined ? (hasB ? (plusLeft ? 'n-Seite an −' : 'n-Seite an +') : 'n-Seite') : (hasB ? (plusLeft ? 'rechts an −' : 'rechts an +') : ''));
      tP.el.style.background = hasB ? (plusLeft ? '#d92d20' : '#1e3a8a') : '#777'; tN.el.style.background = hasB ? (plusLeft ? '#1e3a8a' : '#d92d20') : '#777';
      tP.pos.set(-L - 0.3, 0.45, -Z - 0.3); tN.pos.set(L + 0.3, 0.45, -Z - 0.3); tP.hide = !hasW || (!joined && !hasB); tN.hide = tP.hide;
      /* 电流方向：只在真有电流时出现，并与电流表同号 */
      const flowing = hasB && Math.abs(volt) > 0.02 && Math.abs(I) > 1e-17, dirI = I >= 0 ? 1 : -1;
      const mag = flowing ? Math.min(1, Math.max(0.15, (Math.log10(Math.abs(I)) + 13) / 12)) : 0;
      const eOn = flowing && (sim.mode === 'joined' || sim.dope !== 'p'), hOn = flowing && (sim.mode === 'joined' || sim.dope !== 'n');
      const aOn = V.arrowsOn && !W.fp; arI.visible = flowing && aOn; arE.visible = eOn && aOn; arH.visible = hOn && aOn;
      if (arI.visible) {
        arI.position.set(0, 1.35, 0.6); arI.scale.set(2.6 * dirI, 1, 0.8 + mag * 0.8); arI.material.opacity = 0.45 + 0.5 * mag;
        arE.position.set(0, 1.35, -0.9); arE.scale.set(-1.4 * dirI, 1, 0.7); arE.material.opacity = 0.6;
        arH.position.set(0, 1.35, 2.0); arH.scale.set(1.4 * dirI, 1, 0.7); arH.material.opacity = 0.6;
        ctx.label('cur', `Strom I: ${dirI > 0 ? 'von links nach rechts' : 'von rechts nach links'}${joined ? (dirI > 0 ? ' (P → N)' : ' (N → P, sehr klein)') : ''}`).pos.set(0, 1.55, 0.6);
        ctx.label('curE', dirI > 0 ? '← Elektronen nach links' : 'Elektronen nach rechts →').pos.set(0, 1.55, -0.9); ctx.label('curH', dirI > 0 ? 'Löcher nach rechts →' : '← Löcher nach links').pos.set(0, 1.55, 2.0);
      }
      ctx.label('cur').hide = !arI.visible; ctx.label('curE').hide = !arE.visible; ctx.label('curH').hide = !arH.visible;
      /* 导线里的箭头（电流方向）与电子 */
      const wl = []; for (let i = 0; i < wpts.length - 1; i++) wl.push(wpts[i].distanceTo(wpts[i + 1])); const wtot = wl.reduce((a, b) => a + b, 0);
      const at = (u, out) => { let d = u * wtot, i = 0; while (i < wl.length - 1 && d > wl[i]) { d -= wl[i]; i++; } return out.copy(wpts[i]).lerp(wpts[i + 1], d / wl[i]); };
      chevPh = (chevPh - dirI * dt * Math.min(0.16, 0.06 * Math.sqrt(Math.abs(I) / 1e-3))) % 1;   // 速度 ∝ √|I|：电流越大箭头越快，反偏的极小电流几乎不动
      chevs.forEach(c => { c.m.visible = flowing; if (!flowing) return; const u = ((c.s + chevPh) % 1 + 1) % 1; at(u, p); at(Math.min(1, u + 0.01), p2); c.m.position.copy(p).add(v3(0, 0.25, 0)); const d = p2.sub(p).normalize().multiplyScalar(-dirI); if (d.lengthSq() > 0) c.m.quaternion.setFromUnitVectors(v3(0, 1, 0), d); });
      chevM.opacity = 0.45 + 0.5 * mag;
      W.wireDots = W.wireDots.filter(d => { d.u += d.dir * dt / 2.4; if (d.u > 1 || d.u < 0 || !hasW) { d.m.visible = false; return false; } at(d.u, d.m.position); d.m.position.y += 0.08; return true; });
      ctx.label('wireE').pos.set(-6.5, 0.6, ZW); ctx.label('wireE').hide = !(flowing && W.wireDots.length);
      /* --- 展板 --- */
      board.visible = V.board > 0.01; guide.visible = board.visible && V.board > 0.9;
      board.position.y = (1 - Math.min(1, V.board)) * -12;
      const bkey = [sim.mode, sim.B().toFixed(4), sim.W().toFixed(4), sim.Vs, V.boardBend.toFixed(4)].join();
      if (board.visible && bkey !== bandKey) { bandKey = bkey; updateBands(); }
      const dim = V.boardDim;
      [cStrip, vStrip].forEach(st => { st.m.material.opacity = (st === cStrip ? 0.28 : 0.3) * (1 - dim * 0.7); st.ln.material.opacity = 1 - dim * 0.7; st.ln.material.transparent = true; });
      let ns = 0; const fill = V.boardFill;
      const hiddenSeats = new Set(); if (V.boardCarriers) for (const h of sim.h) { if (h.hidden || (h.dying && (h.dieT || 0) > 0.4)) continue; hiddenSeats.add(seatOf(h.x, h.z)); }
      seats.forEach((st, k) => { const show = V.board > 0.01 && (st.i / (NXA - 1)) <= fill + 1e-6 && !(W.seatReveal && !W.seatReveal.has(k)); seatPos(k, p); sc.setScalar(show && !hiddenSeats.has(k) ? 1 - dim * 0.6 : 0); mtx.compose(p, q, sc); seatMesh.setMatrixAt(k, mtx); });
      seatMesh.instanceMatrix.needsUpdate = true;
      let nb = 0, hb = 0;
      if (V.board > 0.01 && V.boardCarriers) {
        for (const c of sim.e) { if (c.hidden || c.dying || c.onBoard === false || nb >= MAX) continue; boardElecPos(c, p); sc.setScalar(1 - dim * 0.6); mtx.compose(p, q, sc); bE.setMatrixAt(nb++, mtx); }
        for (const h of sim.h) { if (h.hidden || h.dying || h.onBoard === false || hb >= MAX) continue; seatPos(seatOf(h.x, h.z), p); p.z += 0.02; sc.setScalar(1 - dim * 0.6); mtx.compose(p, q, sc); bH.setMatrixAt(hb++, mtx); }
      }
      bE.count = nb; bH.count = hb; bE.instanceMatrix.needsUpdate = bH.instanceMatrix.needsUpdate = true;
      const xg = L - 0.4; egA.visible = egB.visible = board.visible && V.egOn; const ecg = bandE(xg);
      egA.position.set(xg, Yb(ecg - EG) + 0.05, ZB + 0.15); egA.setLength(Yb(ecg) - Yb(ecg - EG) - 0.1, 0.25, 0.16); egB.position.set(xg, Yb(ecg) - 0.05, ZB + 0.15); egB.setLength(Yb(ecg) - Yb(ecg - EG) - 0.1, 0.25, 0.16);
      ctx.label('eg').pos.set(xg - 0.2, (Yb(ecg) + Yb(ecg - EG)) / 2 + board.position.y, ZB + 0.2); ctx.label('eg').el.classList.add('left');
      const by = board.position.y;
      ctx.label('board').pos.set(-L + 2.5, YB0 + BH - 0.4 + by, ZB + 0.1); ctx.label('bAxE').pos.set(-L - 0.5, YB0 + BH - 0.2 + by, ZB + 0.1); ctx.label('bAxX').pos.set(L - 3, YB0 + 0.15 + by, ZB + 0.1); ctx.label('bAxX').el.classList.add('below');
      ctx.label('cb').pos.set(-L + 3.2, Yb(bandE(-L + 3.2)) + 1.15 + by, ZB + 0.1); ctx.label('vb').pos.set(-L + 3.2, Yb(bandE(-L + 3.2) - EG) - 1.1 + by, ZB + 0.1); ctx.label('vb').el.classList.add('below');
      /* 投影线：小蓝或空穴在晶体和展板上的位置 */
      projL.visible = V.proj && board.visible;
      if (projL.visible) {
        const pa = projL.geometry.attributes.position.array; let k = 0;
        if (H && sim.e.includes(H)) { freePos(H, p); boardElecPos(H, p2); p2.y += by; pa.set([p.x, p.y, p.z, p2.x, p2.y, p2.z], 0); k = 1; }
        if (HH && sim.h.includes(HH)) { W.holeBondPos(HH, p); seatPos(seatOf(HH.x, HH.z), p2); p2.y += by; pa.set([p.x, p.y, p.z, p2.x, p2.y, p2.z], k * 6); k++; }
        projL.geometry.setDrawRange(0, k * 2); projL.geometry.attributes.position.needsUpdate = true; projL.computeLineDistances(); projL.geometry.computeBoundingSphere();
      }
      if (HH && sim.h.includes(HH) && board.visible) { seatPos(seatOf(HH.x, HH.z), p); ctx.label('bhole').pos.set(p.x, p.y - 0.2 + by, p.z); ctx.label('bhole').hide = false; ctx.label('bhole').el.classList.add('below'); } else ctx.label('bhole').hide = true;
      /* 区域标签 */
      ctx.label('nReg', joined ? 'n-Gebiet (mit Phosphor dotiert)' : 'n-dotiertes Silizium').pos.set(joined ? L * 0.55 : 0, 0.1, -Z - 0.5); ctx.label('pReg', joined ? 'p-Gebiet (mit Bor dotiert)' : 'p-dotiertes Silizium').pos.set(joined ? -L * 0.55 : 0, 0.1, -Z - 0.5);
      ctx.label('nReg').hide = !joined && sim.dope !== 'n'; ctx.label('pReg').hide = !joined && sim.dope !== 'p';
      ctx.label('crys').pos.set(-L + 2.6, 0.3, Z + 0.9); ctx.label('crys').el.classList.add('below');
      ctx.label('atom').pos.set(center.x, 0.25, center.z); ctx.label('outer').pos.set(center.x + 0.5, 0.25, center.z + 0.5); ctx.label('bond').pos.set(center.x + 0.3, 0.3, center.z - 0.1);
      /* 计数器 */
      if (V.counters && W.counters) { const s0 = W.counters, st = sim.stats; const fwd = st.eDiff + st.hDiff - s0.d, back = st.eDrift + st.hDrift - s0.r; ctx.label('cnt', `Über die Grenzfläche: → ${fwd}× Diffusion　← ${back}× Drift`).pos.set(0, 1.0, Z + 0.4); ctx.label('cnt').hide = false; } else ctx.label('cnt').hide = true;
      /* 飞行与特效 */
      W.fly = W.fly.filter(f => { f.t += dt; const k = Math.min(1, f.t / f.life), e = k * k * (3 - 2 * k); f.m.position.copy(f.a).lerp(f.b, e); f.m.position.y += Math.sin(k * Math.PI) * 1.2; if (k >= 1) { f.m.visible = false; f.done && f.done(); return false; } return true; });
      fxPool.forEach(f => { if (!f.visible) return; const u = f.userData; u.t += dt; const k = u.t / u.life; if (k >= 1) { f.visible = false; return; } f.scale.setScalar(u.size * (0.4 + k)); f.material.opacity = 1 - k; f.position.y += u.vy * dt; });
    };

    /* =============== 事件：声音、特效、导线电子 =============== */
    W.handleEvents = function () {
      const joined = sim.mode === 'joined', hasB = V.circuit === 'battery';
      for (const ev of sim.events) {
        if (ev.type === 'cross') {
          Engine.audio.click(ev.what.endsWith('Diff'));
          if (joined) { W.netAcc += ev.what.endsWith('Diff') ? 1 : -1; }
        } else if (ev.type === 'rec') { const b = bonds[bondAt(ev.h.x, ev.h.z)]; dotPos(b, 0, p); const pos = p.clone(); setTimeout(() => { fx(pos.clone().add(v3(0, 0.1, 0)), 0xfff1a8, 1.0, 0.6); fx(pos.clone().add(v3(0, 0.2, 0)), 0xffe066, 0.35, 1.2, 3); Engine.audio.chime(); }, 380); Engine.audio.drop(); }
        else if (ev.type === 'gen') { fx(v3(ev.x, 0.2, ev.z), 0xffffff, 0.7, 0.5); Engine.audio.pop(); }
        else if (ev.type === 'loop' && V.circuit !== 'none') { spawnWireDot(sim.Vs >= 0 ? 1 : -1); }
      }
      sim.events.length = 0;
      // PN 结：导线里的电子严格按"净"越界数出现；零偏时不出现
      if (joined) {
        if (!hasB || Math.abs(sim.V) <= 0.02) W.netAcc = 0;
        else { while (W.netAcc >= 1 && sim.V > 0) { spawnWireDot(1); W.netAcc -= 1; } while (W.netAcc <= -1 && sim.V < 0) { spawnWireDot(-1); W.netAcc += 1; } if (sim.V > 0 && W.netAcc < 0) W.netAcc = 0; if (sim.V < 0 && W.netAcc > 0) W.netAcc = 0; }
      }
    };
    /* dir = 1：电子从左端出发、经电池和电流表、到右端（电池 + 接左时）；−1 反之 */
    function spawnWireDot(dir) { const m = wireDotPool.find(x => !x.visible); if (!m) return; m.visible = true; W.wireDots.push({ m, u: dir > 0 ? 0 : 1, dir }); }

    /* =============== 杂质分配：把初始载流子放到最近的晶格原子上 =============== */
    W.assignDopants = function (opts) {
      opts = opts || {}; W.dopants = []; const used = new Set();
      const pick = c => { let best = -1, bd = 1e9; atoms.forEach((a, k) => { if (used.has(k)) return; const d = (a.x - c.x) ** 2 + (a.z - c.z) ** 2; if (d < bd) { bd = d; best = k; } }); used.add(best); return best; };
      for (const c of sim.e) if (c.tag === 'dop') { const k = pick(c); W.dopants.push({ atom: k, type: 'n', carrier: c, ionized: !opts.hold, reveal: opts.reveal }); const a = atoms[k]; c.x = a.x + 0.25; c.z = a.z; if (opts.hold) { c.hold = true; c.orbitAt = a; } }
      for (const c of sim.h) if (c.tag === 'dop') { const k = pick(c); W.dopants.push({ atom: k, type: 'p', carrier: c, ionized: !opts.hold, reveal: opts.reveal }); const a = atoms[k]; c.x = a.x + AX / 2; c.z = a.z; if (opts.hold) { c.hold = true; } }
    };
    W.atomPos = k => atoms[k];
    W.atoms = atoms; W.bonds = bonds; W.bondAt = bondAt; W.dotPos = dotPos; W.center = center;
    W.pickHero = function (pred) { const cand = sim.e.filter(c => !c.dying && !c.hidden && (pred ? pred(c) : true)); W.hero = cand.sort((a, b) => Math.abs(a.x - 3) - Math.abs(b.x - 3))[0] || null; return W.hero; };
    W.applySkin();
    return W;
  };
})();
