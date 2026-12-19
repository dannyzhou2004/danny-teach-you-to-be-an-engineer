/* 第 2 章软核：弹珠滑道。和硬核共用同一个三极管仿真（W.sim）。
   发射台（弹珠多）→ 小坎（发射结）→ 窄桥 = 基区（桥面有坑）→ 悬崖（集电结）→ 集电台。
   千斤顶① = U_BE（把桥往下放，小坎变矮）；千斤顶② = U_CE（把集电台往下放，悬崖变深）；
   养路工每补一个坑 = 基极电流走一份；传送带 = 外电路（公共端）。 */
(function () {
  window.MarbleWorldB = function (ctx, W, opts) {
    const MOS = !!(opts && opts.kind === 'mos');
    const sim = W.sim, L = SimB.C.L, Z = SimB.C.Z;
    const root = new THREE.Group(); ctx.scene.add(root); root.visible = false;
    const KH = 0.42, YB = -4.1, RM = 0.15, NX = 220, ZF = Z + 0.3, ZK = -Z - 0.3, X0 = -L - 0.3, X1 = L + 0.3;
    const M = { root, V: {}, compare: 0, cnt0: {} };
    const V = M.V;
    M.defaults = function () { Object.assign(V, { marbles: true, pits: true, discs: true, jacks: true, gate: false, worker: true, belt: false, lamp: false, heroOn: true }); };
    M.defaults();
    const H = x => KH * sim.Ec(Math.max(-L, Math.min(L, x)));
    const xEnd = () => sim.hasC ? X1 : sim.xJC + (X1 - sim.xJC) * (W.V.cReveal == null ? 1 : W.V.cReveal);
    M.H = H;

    /* ---------- 木板滑道（一块薄板，形状跟着电子能量走） ---------- */
    const NV = (NX + 1) * 4, pos = new Float32Array(NV * 3), col = new Float32Array(NV * 3), idx = [];
    for (let i = 0; i < NX; i++) { const a = i * 4, b = (i + 1) * 4; idx.push(a, b, a + 1, b, b + 1, a + 1, a + 2, b + 2, a, b + 2, b, a, a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); }
    { const e = NX * 4; idx.push(0, 1, 2, 1, 3, 2, e, e + 2, e + 1, e + 1, e + 2, e + 3); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.setIndex(idx);
    const woodM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
    root.add(new THREE.Mesh(tg, woodM));
    const cE = new THREE.Color(0xf0c48a), cB = new THREE.Color(0xc7b2e6), cC = new THREE.Color(0xf3d3a6), cS = new THREE.Color(0x9c6b3e), cA = new THREE.Color();
    let key = '';
    function updateTable() {
      const xe = xEnd(), k = [sim.UBE, sim.UCE, sim.xJE, sim.xJC, sim.hasC, xe.toFixed(2)].join();
      if (k === key) return; key = k;
      for (let i = 0; i <= NX; i++) {
        const x = Math.min(xe, X0 + (X1 - X0) * i / NX), y = H(x), a = i * 4;
        pos.set([x, y, ZF, x, y, ZK, x, y - 0.32, ZF, x, y - 0.32, ZK], a * 3);
        cA.copy(x < sim.xJE ? cE : x < sim.xJC ? cB : cC);
        [cA, cA, cS, cS].forEach((c, j) => col.set([c.r, c.g, c.b], (a + j) * 3));
      }
      tg.attributes.position.needsUpdate = tg.attributes.color.needsUpdate = true; tg.computeVertexNormals(); tg.computeBoundingSphere();
    }
    const floor = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 1.4, 0.12, ZF - ZK + 1.0), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.8 })); floor.position.set(0, YB - 0.06, 0); root.add(floor);
    const standM = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5, metalness: 0.4 });
    const stand = new THREE.Group(); [ZF - 0.4, ZK + 0.4].forEach(z => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 10), standM); m.position.z = z; stand.add(m); }); root.add(stand);
    function makeJack() {
      const j = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd92d20, roughness: 0.4, metalness: 0.3 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.8, 24), m); body.position.y = 0.4; j.add(body);
      j.rod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 16), new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 })); j.add(j.rod);
      j.top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0x374151 })); j.add(j.top);
      j.set = h => { const s = Math.min(1, Math.max(0.3, h / 1.3)); j.scale.set(1, s, 1); h /= s; const rl = Math.max(0.05, h - 0.84); j.rod.scale.y = rl; j.rod.position.y = 0.8 + rl / 2; j.top.position.y = h - 0.04; };
      root.add(j); return j;
    }
    const jack1 = makeJack(), jack2 = makeJack();
    /* MOS 管：沟道台下面一块电磁铁，隔着空隙往下吸（= 栅压 U_GS；不接触，所以栅极没有电流） */
    const magnet = new THREE.Group(); root.add(magnet); magnet.visible = MOS;
    const magCore = new THREE.Mesh(new THREE.BoxGeometry(1, 0.42, 1.6), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.4, metalness: 0.6 })); magnet.add(magCore);
    const coilM = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.35, metalness: 0.7, emissive: 0xff6a00, emissiveIntensity: 0 });
    const coils = []; for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 1.7), coilM); magnet.add(c); coils.push(c); }
    const magGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0xff8a3a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); magnet.add(magGlow);
    const magPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 10), standM); root.add(magPost); magPost.visible = MOS;

    /* ---------- 弹珠、坑、圆盘 ---------- */
    const MAX = 300, q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), mtx = new THREE.Matrix4();
    const marbleM = new THREE.MeshStandardMaterial({ color: 0x1f5fe0, roughness: 0.12, metalness: 0.1 });
    const marbles = new THREE.InstancedMesh(new THREE.SphereGeometry(RM, 18, 12), marbleM, MAX); root.add(marbles);
    const heroM = new THREE.MeshStandardMaterial({ color: 0x00a3ff, roughness: 0.1, emissive: 0x00395f, emissiveIntensity: 0.6 });
    const heroMesh = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.45, 24, 16), heroM); root.add(heroMesh);
    const heroHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0x55ccff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); heroHalo.scale.set(1.1, 1.1, 1); root.add(heroHalo);
    const pits = new THREE.InstancedMesh(new THREE.CircleGeometry(0.19, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2a1a10 }), MAX); root.add(pits);
    const rims = new THREE.InstancedMesh(new THREE.TorusGeometry(0.19, 0.025, 6, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe63a4f, roughness: 0.5 }), MAX); root.add(rims);
    const discG = new THREE.CylinderGeometry(0.21, 0.23, 0.035, 22);
    const discN = new THREE.InstancedMesh(discG, new THREE.MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.5 }), 200); root.add(discN);
    const discP = new THREE.InstancedMesh(discG, new THREE.MeshStandardMaterial({ color: 0x8b4fd6, roughness: 0.5 }), 200); root.add(discP);

    /* ---------- 养路工（每补一个坑 = 基极电流走一份） ---------- */
    const worker = new THREE.Group(); root.add(worker);
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0xff7a00, roughness: 0.5 })); vest.position.y = 0.25; worker.add(vest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf2c9a0, roughness: 0.6 })); head.position.y = 0.62; worker.add(head);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd400, roughness: 0.4 })); helmet.position.y = 0.66; worker.add(helmet);
    const shovel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), standM); shovel.position.set(0.22, 0.3, 0); shovel.rotation.z = -0.4; worker.add(shovel);
    const wTxt = ctx.textSprite('Löcher gefüllt: 0', { color: '#fff', bg: '#c2410c', h: 0.42 }); wTxt.position.y = 1.15; worker.add(wTxt);
    let wJob = null, lastIB = 0;
    /* ---------- 计数牌、传送带、灯泡 ---------- */
    const board = ctx.textSprite('gestartet 0 = Klippe 0 + Löcher 0', { color: '#fff', bg: '#374151', h: 0.5 }); root.add(board);
    const ZBELT = ZF + 1.0, YBELT = YB + 0.5;
    const belt = new THREE.Group(); root.add(belt);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 0.6, 0.14, 0.62), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 })); bb.position.set(0, YBELT, ZBELT); belt.add(bb);
    const beltDots = []; for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(RM, 14, 10), marbleM); m.visible = false; belt.add(m); beltDots.push(m); }
    const lamp = Engine.makeLamp(ctx); lamp.position.set(4.6, YBELT + 0.05, ZBELT + 0.75); root.add(lamp);

    /* ---------- 标签 ---------- */
    const lb = (id, t, cls) => ctx.label(id, t, cls);
    if (MOS) { lb('bE', 'Source-Tisch S: viele Murmeln', 'zone'); lb('bB', 'Kanal-Tisch: darunter ein Elektromagnet', 'zone'); lb('bC', 'Drain-Tisch D', 'zone'); }
    else { lb('bE', 'Emitter-Tisch: viele Murmeln (Emitterbereich E)', 'zone'); lb('bB', 'Schmale Brücke: Löcher in der Brücke (Basisbereich B)', 'zone'); lb('bC', 'Kollektor-Tisch unter der Klippe (Kollektorbereich C)', 'zone'); }
    lb('bBump', MOS ? 'Stufe an der Source' : 'Kleine Stufe (Emitterübergang)', 'warn'); lb('bCliff', MOS ? 'Drain-Ende' : 'Klippe (Kollektorübergang)', 'warn');
    lb('bJ1', MOS ? 'Elektromagnet = U_GS (zieht über den Spalt, berührt den Tisch nicht → I_G = 0)' : 'Wagenheber ① = U_BE: je tiefer, desto niedriger die kleine Stufe', ''); lb('bJ2', MOS ? 'Wagenheber = U_DS (je tiefer, desto niedriger der Drain-Tisch)' : 'Wagenheber ② = U_CE: je tiefer, desto tiefer die Klippe', '');
    lb('bWorker', 'Bauarbeiter: ein Loch gefüllt = eine Portion I_B fließt', ''); lb('bBelt', MOS ? 'Förderband = äußerer Stromkreis (zurück zum Source-Tisch)' : 'Förderband = äußerer Stromkreis (zurück zum Emitter-Tisch)', 'dim'); lb('bHero', 'Blau', 'hero'); lb('bLamp', 'Lampe', 'dim');
    lb('bMarble', 'Murmel = Elektron', ''); lb('bPit', 'Loch = Defektelektron (Loch)', 'warn');

    M.posOf = function (c, out) {
      let y = H(c.x) + RM;
      if (c.dying && c.partner) { const k = Math.min(1, (c.dieT || 0) / 0.42); out.set(c.x + (c.partner.x - c.x) * k, y - (RM + 0.25) * k * k, c.z + (c.partner.z - c.z) * k); return out.add(root.position); }
      return out.set(c.x, y, c.z).add(root.position);
    };
    M.applySkin = function () { const doc = ctx.skin === 'doc'; marbleM.color.set(doc ? 0x48d6ff : 0x1f5fe0); marbleM.emissive.set(doc ? 0x0a4a8a : 0x000000); woodM.color.set(doc ? 0xb3a48c : 0xffffff); };
    M.applySkin();
    M.resetCounts = function () { M.cnt0 = Object.assign({}, sim.stats); lastIB = sim.stats.IB; };

    let discKey = '', discs = [];
    M.draw = function (dt) {
      M.t = (M.t || 0) + dt; updateTable();
      const k = M.compare; root.position.set(0, 3.4 * k, -8 * k);
      const xe = xEnd(), xBm = (sim.xJE + sim.xJC) / 2;
      // 弹珠
      let n = 0;
      if (V.marbles) for (const c of sim.e) { if (c === W.hero || n >= MAX || c.x > xe) continue; M.posOf(c, p); p.sub(root.position); const s = c.dying ? Math.max(0.01, 1 - Math.max(0, (c.dieT || 0) - 0.4) / 0.1) : 1; sc.setScalar(s); mtx.compose(p, q, sc); marbles.setMatrixAt(n++, mtx); }
      marbles.count = n; marbles.instanceMatrix.needsUpdate = true;
      let m = 0;
      if (V.pits) for (const h of sim.h) { if (m >= MAX) break; const s = h.dying ? Math.max(0.01, 1 - (h.dieT || 0) / 0.45) : Math.min(1, Math.max(0.01, h.age / 0.3)); p.set(h.x, H(h.x) + 0.012, h.z); sc.setScalar(s); mtx.compose(p, q, sc); pits.setMatrixAt(m, mtx); rims.setMatrixAt(m, mtx); m++; }
      pits.count = rims.count = m; pits.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
      // 圆盘（杂质）
      const dk = [sim.xJE, sim.xJC, sim.hasC, xe.toFixed(1)].join();
      if (dk !== discKey) { discKey = dk; discs = W.dopantList().filter(d => d.x <= xe); }
      let a = 0, b = 0;
      if (V.discs) discs.forEach(d => { p.set(d.x, H(d.x) + 0.016, d.z); sc.setScalar(1); mtx.compose(p, q, sc); if (d.reg === 'B') { if (b < 200) discP.setMatrixAt(b++, mtx); } else if (a < 200) discN.setMatrixAt(a++, mtx); });
      discN.count = a; discP.count = b; discN.instanceMatrix.needsUpdate = discP.instanceMatrix.needsUpdate = true;
      // 小蓝
      const Hc = W.hero;
      if (Hc && V.heroOn && sim.e.includes(Hc)) { M.posOf(Hc, p); p.sub(root.position); heroMesh.visible = true; heroHalo.visible = !W.fp; heroMesh.position.copy(p); heroHalo.position.copy(p); }
      else heroMesh.visible = heroHalo.visible = false;
      // 支架和两个千斤顶
      const xS = X0 + 0.8; stand.position.set(xS, YB, 0); const hs = H(xS) - 0.32 - YB; stand.children.forEach(c => { c.scale.y = hs; c.position.y = hs / 2; });
      jack1.visible = jack2.visible = V.jacks; if (MOS) jack1.visible = false;
      if (MOS) {
        const wB = Math.max(0.6, sim.WB() - 0.5), top = H(xBm) - 0.32 - 0.45, g = Math.min(1, sim.UBE / 2.5);
        magnet.visible = V.jacks; magnet.position.set(xBm, top - 0.21, 0); magCore.scale.x = wB;
        coils.forEach((c, i) => { c.position.x = (i / (coils.length - 1) - 0.5) * wB * 0.92; }); coilM.emissiveIntensity = 0.9 * g;
        magGlow.material.opacity = 0.8 * g; magGlow.scale.set(wB * 1.3, 1.6, 1);
        const ph = Math.max(0.05, top - 0.42 - YB); magPost.visible = V.jacks; magPost.scale.y = ph; magPost.position.set(xBm, YB + ph / 2, 0);
      }
      jack1.position.set(xBm, YB, 0); jack1.set(H(xBm) - 0.32 - YB);
      const xc = Math.min(xe - 0.8, Math.max(sim.xJC + 2.5, L - 3)); jack2.position.set(xc, YB, 0); jack2.set(H(xc) - 0.32 - YB); jack2.visible = V.jacks && (sim.hasC || xe > sim.xJC + 3);
      // 养路工：基极电流每走一份（补一个坑），就跑去一个新坑那里
      worker.visible = V.worker && !MOS; const home = v3(xBm + 0.2, H(xBm) + 0.02, ZF + 0.55);
      if (sim.stats.IB > lastIB) { lastIB = sim.stats.IB; const nh = sim.h[sim.h.length - 1]; if (nh) wJob = { x: nh.x, z: Math.min(ZF - 0.2, nh.z + 0.3), t: 0 }; }
      if (wJob) { wJob.t += dt; const kk = wJob.t < 0.35 ? wJob.t / 0.35 : Math.max(0, 1 - (wJob.t - 0.35) / 0.35); worker.position.set(home.x + (wJob.x - home.x) * kk, H(home.x + (wJob.x - home.x) * kk) + 0.02 + Math.sin(kk * Math.PI) * 0.15, home.z + (wJob.z - home.z) * kk); if (wJob.t > 0.7) wJob = null; }
      else worker.position.copy(home);
      if ((M.t * 5 | 0) !== M._tt) {
        M._tt = M.t * 5 | 0; const d = k2 => sim.stats[k2] - (M.cnt0[k2] || 0);
        wTxt.setText(`Löcher gefüllt ${d('IB')} = I_B`);
        board.setText(MOS ? `aus der Source in den Kanal ${d('IE')} → zum Drain ${d('IC')}` : sim.hasC ? `gestartet ${d('IE')} → Klippe hinab ${d('IC')} · ins Loch ${d('rec')}` : `gestartet ${d('IE')} → ins Loch ${d('rec')}`);
      }
      board.visible = V.gate; board.position.set(xBm + 1.5, Math.max(H(sim.xJE), H(xBm)) + 2.9, ZK);
      // 传送带：导线里的电子（W.wireDots）画成带上的弹珠，都回到发射台
      belt.visible = V.belt; beltDots.forEach(d => d.visible = false);
      if (V.belt) { let i = 0; for (const d of W.wireDots) { if (i >= beltDots.length) break; if (d.br === 'E') continue; const x0 = d.br === 'C' ? X1 : xBm; beltDots[i].visible = true; beltDots[i].position.set(x0 + (X0 - x0) * d.u, YBELT + 0.07 + RM, ZBELT); i++; } }
      lamp.visible = V.lamp; if (V.lamp) lamp.setGlow(sim.real().IC * W.circ.RC / 6);
      // 标签
      const o = root.position, Lp = (id, x, y, z) => { const l = ctx.label(id); l.pos.set(x + o.x, y + o.y, z + o.z); return l; };
      Lp('bE', (X0 + sim.xJE) / 2, H(X0) + 0.25, ZK - 0.2);
      Lp('bB', xBm, H(xBm) + 0.75, ZK - 0.2);
      Lp('bC', (sim.xJC + X1) / 2 + 1.5, H(L - 1) + 0.25, ZK - 0.2); ctx.label('bC').hide = !sim.hasC;
      Lp('bBump', sim.xJE - 0.15, H(sim.xJE + 0.2) + 0.1, ZF + 0.2).el.classList.add('left');
      Lp('bCliff', sim.xJC + 0.6, (H(sim.xJC) + H(sim.xJC + 1.2)) / 2, ZF).el.classList.add('right'); ctx.label('bCliff').hide = !sim.hasC;
      Lp('bJ1', xBm, YB - 0.05, ZF + 0.2).el.classList.add('below'); ctx.label('bJ1').hide = !V.jacks;
      if (MOS) ctx.label('bWorker').hide = true;
      Lp('bJ2', xc, YB - 0.05, ZF + 0.2).el.classList.add('below'); ctx.label('bJ2').hide = !jack2.visible;
      Lp('bWorker', worker.position.x, worker.position.y - 0.05, worker.position.z + 0.3).el.classList.add('below'); ctx.label('bWorker').hide = !V.worker || MOS;
      Lp('bBelt', X0 + 2.5, YBELT - 0.1, ZBELT + 0.4).el.classList.add('below'); ctx.label('bBelt').hide = !V.belt;
      Lp('bLamp', lamp.position.x, YBELT + 1.4, ZBELT + 0.75); ctx.label('bLamp').hide = !V.lamp;
      if (heroMesh.visible) Lp('bHero', heroMesh.position.x, heroMesh.position.y + 0.42, heroMesh.position.z); ctx.label('bHero').hide = !heroMesh.visible || W.fp;
      const pc = sim.e.find(c => !c.dying && c.x < sim.xJE - 2); if (pc) Lp('bMarble', pc.x, H(pc.x) + 0.55, pc.z); ctx.label('bMarble').hide = !pc;
      const ph = sim.h.find(h => !h.dying); if (ph) Lp('bPit', ph.x, H(ph.x) + 0.05, ph.z).el.classList.add('below'); ctx.label('bPit').hide = !ph;
      M.drawLink();
    };
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const link = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineDashedMaterial({ color: 0x00a3ff, dashSize: 0.25, gapSize: 0.15 })); ctx.scene.add(link); link.visible = false;
    M.drawLink = function () {
      const Hc = W.hero; link.visible = !!(M.compare > 0.6 && root.visible && Hc && sim.e.includes(Hc));
      if (!link.visible) return; const a1 = new THREE.Vector3(), b1 = new THREE.Vector3(); W.freePos(Hc, a1); M.posOf(Hc, b1);
      link.geometry.attributes.position.set([a1.x, a1.y, a1.z, b1.x, b1.y, b1.z]); link.geometry.attributes.position.needsUpdate = true; link.computeLineDistances(); link.geometry.computeBoundingSphere();
    };
    return M;
  };
})();
