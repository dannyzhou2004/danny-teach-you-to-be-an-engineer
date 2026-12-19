/* 软核场景：弹珠乐园。和硬核共用同一个仿真（W.sim）——同一批电子，只是画成弹珠。
   对应关系：Murmel = freies Elektron；坑 = 空穴；台面高度 = 电子能量（就是能量展板的导带底）；
   台子发抖 = 温度；圆盘 = 杂质原子；千斤顶 = 外加电压；Schranke = 净越过交界的次数；传送带 = 外电路。 */
(function () {
  window.MarbleWorld = function (ctx, W) {
    const sim = W.sim, C = Sim.C, L = C.L, Z = C.Z;
    const root = new THREE.Group(); ctx.scene.add(root); root.visible = false;
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const KH = 0.42, YB = -1.3, RM = 0.15, NX = 180, ZF = Z + 0.3, ZK = -Z - 0.3, X0 = -L - 0.3, X1 = L + 0.3;
    const M = { root, V: {}, hero: null, compare: 0, cnt0: { d: 0, r: 0 } };
    const V = M.V;
    M.defaults = function () { Object.assign(V, { marbles: true, pits: true, posts: true, shake: true, jack: false, gate: false, belt: false, lamp: false, heroOn: true, trail: false }); };
    M.defaults();
    const H = x => KH * Math.max(-2, Math.min(5.5, sim.Ec(Math.max(-L, Math.min(L, x)))));
    M.H = H;

    /* ---------- 台子（一块会变形的木头） ---------- */
    const NV = (NX + 1) * 4, pos = new Float32Array(NV * 3), col = new Float32Array(NV * 3), idx = [];
    for (let i = 0; i < NX; i++) {
      const a = i * 4, b = (i + 1) * 4; // 0 顶前 1 顶后 2 底前 3 底后
      idx.push(a, b, a + 1, b, b + 1, a + 1);           // 顶面
      idx.push(a + 2, b + 2, a, b + 2, b, a);           // 前面
      idx.push(a + 1, b + 1, a + 3, b + 1, b + 3, a + 3); // 后面
    }
    { const e = NX * 4; idx.push(0, 1, 2, 1, 3, 2, e, e + 2, e + 1, e + 1, e + 2, e + 3); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.setIndex(idx);
    const woodM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
    const table = new THREE.Mesh(tg, woodM); root.add(table);
    const edgeM = new THREE.LineBasicMaterial({ color: 0x5b3a1e });
    const edge = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * 3), 3)), edgeM); root.add(edge);
    const edge2 = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * 3), 3)), edgeM); root.add(edge2);
    const cA = new THREE.Color(), cP = new THREE.Color(0xc7b2e6), cN = new THREE.Color(0xf0c48a), cI = new THREE.Color(0xdcc29a), cSide = new THREE.Color(0x9c6b3e);
    let key = '';
    function updateTable() {
      const k = [sim.mode, sim.dope, sim.V, sim.Vs, sim.bend].join();
      if (k === key) return; key = k;
      const e1 = edge.geometry.attributes.position.array, e2 = edge2.geometry.attributes.position.array;
      for (let i = 0; i <= NX; i++) {
        const x = X0 + (X1 - X0) * i / NX, y = H(x), a = i * 4;
        pos.set([x, y, ZF, x, y, ZK, x, y - 0.32, ZF, x, y - 0.32, ZK], a * 3);
        if (sim.mode === 'joined') { const t = Math.max(0, Math.min(1, (x + 0.8) / 1.6)); cA.copy(cP).lerp(cN, t); }
        else cA.copy(sim.dope === 'n' ? cN : sim.dope === 'p' ? cP : cI);
        [cA, cA, cSide, cSide].forEach((c, j) => col.set([c.r, c.g, c.b], (a + j) * 3));
        e1.set([x, y + 0.005, ZF], i * 3); e2.set([x, y + 0.005, ZK], i * 3);
      }
      tg.attributes.position.needsUpdate = true; tg.attributes.color.needsUpdate = true; tg.computeVertexNormals(); tg.computeBoundingSphere();
      edge.geometry.attributes.position.needsUpdate = true; edge2.geometry.attributes.position.needsUpdate = true; edge.geometry.computeBoundingSphere(); edge2.geometry.computeBoundingSphere();
    }
    /* 台子四周的小木栏，弹珠不会掉出去 */
    const railM = new THREE.MeshStandardMaterial({ color: 0x7a4b25, roughness: 0.6 });

    /* ---------- 弹珠、坑、圆盘 ---------- */
    const MAX = 300;
    const marbleM = new THREE.MeshStandardMaterial({ color: 0x1f5fe0, roughness: 0.12, metalness: 0.1 });
    const marbles = new THREE.InstancedMesh(new THREE.SphereGeometry(RM, 18, 12), marbleM, MAX); root.add(marbles);
    const heroM = new THREE.MeshStandardMaterial({ color: 0x00a3ff, roughness: 0.1, emissive: 0x00395f, emissiveIntensity: 0.6 });
    const heroMesh = new THREE.Mesh(new THREE.SphereGeometry(RM * 1.45, 24, 16), heroM); root.add(heroMesh);
    const heroHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0x55ccff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); heroHalo.scale.set(1.1, 1.1, 1); root.add(heroHalo);
    const pitM = new THREE.MeshBasicMaterial({ color: 0x2a1a10 });
    const pits = new THREE.InstancedMesh(new THREE.CircleGeometry(0.19, 20).rotateX(-Math.PI / 2), pitM, MAX); root.add(pits);
    const rimM = new THREE.MeshStandardMaterial({ color: 0xe63a4f, roughness: 0.5 });
    const rims = new THREE.InstancedMesh(new THREE.TorusGeometry(0.19, 0.025, 6, 24).rotateX(Math.PI / 2), rimM, MAX); root.add(rims);
    /* 杂质 = 平嵌在台面上的彩色圆盘（弹珠能从上面滚过，不挡路） */
    const postG = new THREE.CylinderGeometry(0.21, 0.23, 0.035, 22);
    const postN = new THREE.InstancedMesh(postG, new THREE.MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.5 }), 80); root.add(postN);
    const postP = new THREE.InstancedMesh(postG, new THREE.MeshStandardMaterial({ color: 0x8b4fd6, roughness: 0.5 }), 80); root.add(postP);
    const signs = []; for (let i = 0; i < 80; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.plus, transparent: true, depthWrite: false })); s.scale.set(0.22, 0.22, 1); s.visible = false; root.add(s); signs.push(s); }

    /* ---------- Schranke（数净越过交界的弹珠） ---------- */
    const gate = new THREE.Group(); root.add(gate);
    const gateM = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.4, metalness: 0.5 });
    [ZF + 0.05, ZK - 0.05].forEach(z => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), gateM); p.position.set(0, 0.7, z); gate.add(p); });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, ZF - ZK + 0.3), gateM); bar.position.set(0, 1.4, 0); gate.add(bar);
    const gateTxt = ctx.textSprite('Schranke', { color: '#fff', bg: '#374151', h: 0.5 }); gateTxt.position.set(0, 1.85, 0); gate.add(gateTxt);

    /* ---------- 千斤顶（= 电池电压） ---------- */
    const floor = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 1.4, 0.12, ZF - ZK + 1.0), new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.8 })); floor.position.set(0, YB - 0.06, (ZF + ZK) / 2); root.add(floor);
    const standM = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.5, metalness: 0.4 });
    const stands = [0, 1].map(() => { const g = new THREE.Group(); [ZF - 0.4, ZK + 0.4].forEach(z => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 10), standM); m.position.z = z; g.add(m); }); root.add(g); return g; });
    /* 千斤顶（= 电池电压）：红色液压千斤顶，顶杆伸长 = 这一端被抬高 */
    const jack = new THREE.Group(); root.add(jack);
    const jackM = new THREE.MeshStandardMaterial({ color: 0xd92d20, roughness: 0.4, metalness: 0.3 });
    const jBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.8, 24), jackM); jBody.position.y = 0.4; jack.add(jBody);
    const jRod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 16), new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 })); jack.add(jRod);
    const jTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), new THREE.MeshStandardMaterial({ color: 0x374151 })); jack.add(jTop);
    const jHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), standM); jHandle.rotation.z = 1.2; jHandle.position.set(0.55, 0.55, 0); jack.add(jHandle);

    /* ---------- 传送带（= 外电路）、Lampe ---------- */
    const ZBELT = ZF + 0.95, YBELT = YB + 0.55;
    const belt = new THREE.Group(); root.add(belt);
    const beltBody = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 0.6, 0.14, 0.62), new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 })); beltBody.position.set(0, YBELT, ZBELT); belt.add(beltBody);
    [X0 - 0.3, X1 + 0.3].forEach(x => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.66, 16), gateM); r.rotation.x = Math.PI / 2; r.position.set(x, YBELT, ZBELT); belt.add(r); });
    const stripes = []; for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.6), new THREE.MeshBasicMaterial({ color: 0x6b7280 })); belt.add(s); stripes.push(s); }
    const beltDots = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(RM, 14, 10), marbleM); m.visible = false; belt.add(m); beltDots.push(m); }
    let beltPh = 0;
    const lamp = Engine.makeLamp(ctx); lamp.position.set(2.2, YBELT + 0.05, ZBELT + 0.75); root.add(lamp);

    /* ---------- 标签 ---------- */
    const lb = (id, t, cls) => ctx.label(id, t, cls);
    lb('mMarble', 'Murmel = freies Elektron', ''); lb('mPit', 'Loch = Defektelektron (der freie Platz, den die Murmel hinterlässt)', 'warn'); lb('mShake', 'Ständiges Wackeln = Temperatur', 'dim');
    lb('mPostN', 'Orange Scheibe = Phosphor: trägt eine überzählige Murmel und wird nach dem Abgeben positiv (+)', ''); lb('mPostP', 'Violette Scheibe = Bor: hat von Natur aus ein Loch und wird nach dem Auffüllen negativ (−)', '');
    lb('mSlope', 'Berg: Murmeln müssen von N nach P hinaufklettern', 'warn'); lb('mJack', 'Wagenheber = Batteriespannung', ''); lb('mBelt', 'Förderband = äußerer Stromkreis (Leitungen)', 'dim');
    lb('mHigh', '↑ höher = mehr Energie der Murmel', 'axis'); lb('mP', 'P-Seite (viele Löcher)', 'zone'); lb('mN', 'N-Seite (viele Murmeln)', 'zone'); lb('mHero', 'Blau', 'hero'); lb('mLamp', 'Lampe', 'dim');
    lb('mGateL', '', 'cnt');
    M.labels = { all: ['mMarble', 'mPit', 'mShake', 'mPostN', 'mPostP', 'mSlope', 'mJack', 'mBelt', 'mHigh', 'mP', 'mN', 'mHero', 'mLamp', 'mGateL'] };

    /* ---------- 位置 ---------- */
    M.posOf = function (c, out) {
      let y = H(c.x) + RM;
      if (c.dying && c.partner) { const k = Math.min(1, (c.dieT || 0) / 0.42); out.set(c.x + (c.partner.x - c.x) * k, y - (RM + 0.25) * k * k, c.z + (c.partner.z - c.z) * k); return out.add(root.position); }
      if (c.hold && c.orbitAt) return out.set(c.orbitAt.x, H(c.orbitAt.x) + 0.035 + RM, c.orbitAt.z).add(root.position);
      if (c.born && c.age < 0.5) { const k = c.age / 0.5; y = H(c.x) - 0.25 + (RM + 0.25) * (1 - (1 - k) ** 3); }
      return out.set(c.x, y, c.z).add(root.position);
    };
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), mtx = new THREE.Matrix4();
    const off = () => root.position;
    M.applySkin = function () { const doc = ctx.skin === 'doc'; marbleM.color.set(doc ? 0x48d6ff : 0x1f5fe0); marbleM.emissive.set(doc ? 0x0a4a8a : 0x000000); woodM.color.set(doc ? 0xb3a48c : 0xffffff); };
    M.applySkin();

    M.draw = function (dt) {
      const T = (W.t || 0); M.t = (M.t || 0) + dt;
      updateTable();
      /* 对照模式：台子退到后面、升高，物理晶体在前面 */
      const k = M.compare; root.position.set(0, 3.0 * k, -7.2 * k);
      if (V.shake && k < 0.5) { const a = 0.012 * (sim.Tc + 273) / 300; root.position.x += (Math.random() - 0.5) * a; root.position.z += (Math.random() - 0.5) * a; }
      // 弹珠
      let n = 0;
      if (V.marbles) for (const c of sim.e) { if (c === M.heroC() || c.hidden || n >= MAX) continue; M.posOf(c, p); p.sub(off()); const s = c.dying ? Math.max(0.01, 1 - Math.max(0, (c.dieT || 0) - 0.4) / 0.1) : 1; sc.setScalar(s); mtx.compose(p, q, sc); marbles.setMatrixAt(n++, mtx); }
      marbles.count = n; marbles.instanceMatrix.needsUpdate = true;
      // 坑
      let m = 0;
      if (V.pits) for (const h of sim.h) { if (m >= MAX) break; const s = h.dying ? Math.max(0.01, 1 - (h.dieT || 0) / 0.45) : (h.born && h.age < 0.3 ? Math.max(0.01, h.age / 0.3) : 1); p.set(h.x, H(h.x) + 0.012, h.z); sc.setScalar(s); mtx.compose(p, q, sc); pits.setMatrixAt(m, mtx); rims.setMatrixAt(m, mtx); m++; }
      pits.count = rims.count = m; pits.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
      // 圆盘
      let a = 0, b = 0, sI = 0;
      if (V.posts) W.dopants.forEach(d => {
        const at = W.atomPos(d.atom), y = H(at.x) + 0.016; p.set(at.x, y, at.z); sc.setScalar(1); mtx.compose(p, q, sc);
        if (d.type === 'n') postN.setMatrixAt(a++, mtx); else postP.setMatrixAt(b++, mtx);
        const cr = d.carrier, gone = !cr || cr.dying || !(d.type === 'n' ? sim.e : sim.h).includes(cr) || Math.hypot(cr.x - at.x, cr.z - at.z) > 0.8;
        if (gone && sI < signs.length) { const s = signs[sI++]; s.visible = true; s.material.map = d.type === 'n' ? ctx.tex.plus : ctx.tex.minus; s.position.set(at.x, y + 0.2, at.z); }
      });
      postN.count = a; postP.count = b; postN.instanceMatrix.needsUpdate = postP.instanceMatrix.needsUpdate = true;
      for (let i = sI; i < signs.length; i++) signs[i].visible = false;
      // Blau
      const Hc = M.heroC();
      if (Hc && V.heroOn && sim.e.includes(Hc)) { M.posOf(Hc, p); p.sub(off()); heroMesh.visible = heroHalo.visible = true; heroMesh.position.copy(p); heroHalo.position.copy(p); heroHalo.visible = !W.fp; }
      else heroMesh.visible = heroHalo.visible = false;
      // Schranke
      gate.visible = V.gate && sim.mode === 'joined'; gate.position.y = H(0) - 0.05;
      if (gate.visible && (M.t * 5 | 0) !== M._gt) { M._gt = M.t * 5 | 0; const st = sim.stats, d = st.eDiff - M.cnt0.d, r = st.eDrift - M.cnt0.r; gateTxt.setText(`→ über den Berg ${d}   ← den Berg hinunter ${r}   Netto ${d - r}`); }
      // 千斤顶：在高的那一端，高度跟着台面
      /* 两端的支架；千斤顶顶在"高"的那一端（P 端，或倾斜时被抬起的那端） */
      const xa = X0 + 0.7, xb = X1 - 0.7, jackAtA = sim.mode === 'joined' || sim.Vs < 0;
      [xa, xb].forEach((x, i) => { const st = stands[i], h = Math.max(0.05, H(x) - 0.32 - YB); st.position.set(x, YB + h / 2, 0); st.scale.y = h; st.visible = !(V.jack && (i === 0) === jackAtA); });
      jack.visible = V.jack;
      if (jack.visible) {
        const xj = jackAtA ? xa : xb, top = H(xj) - 0.32 - YB;
        jack.position.set(xj, YB, (ZF + ZK) / 2); const rl = Math.max(0.05, top - 0.84); jRod.scale.y = rl; jRod.position.y = 0.8 + rl / 2; jTop.position.y = top - 0.04;
      }
      // 传送带：导线里的电子（W.wireDots）一一对应地画成带上的弹珠
      belt.visible = V.belt; beltPh += dt * 0.6;
      stripes.forEach((s, i) => { s.position.set(X0 + ((i / stripes.length + beltPh * 0.02) % 1) * (X1 - X0), YBELT + 0.08, ZBELT); });
      beltDots.forEach(d => d.visible = false);
      if (V.belt) W.wireDots.slice(0, beltDots.length).forEach((d, i) => { const bd = beltDots[i]; bd.visible = true; bd.position.set(X0 + (X1 - X0) * d.u, YBELT + 0.07 + RM, ZBELT); });
      lamp.visible = V.lamp; if (V.lamp) lamp.setGlow(sim.realI() * (W.Rlamp || 150) / 2.3);
      // 标签（台子坐标 + 偏移）
      const o = off(), Lp = (id, x, y, z) => { ctx.label(id).pos.set(x + o.x, y + o.y, z + o.z); return ctx.label(id); };
      Lp('mHigh', X0 - 0.6, H(X0) + 1.4, ZK);
      Lp('mShake', X1 - 2.5, YB - 0.2, ZF).el.classList.add('below');
      const pc = Hc && sim.e.includes(Hc) ? Hc : sim.e.find(c => !c.dying);
      if (pc) Lp('mMarble', pc.x, H(pc.x) + 0.55, pc.z); ctx.label('mMarble').hide = !pc;
      const ph = sim.h.find(h => !h.dying && Math.abs(h.z) < 1.4);
      if (ph) Lp('mPit', ph.x, H(ph.x) + 0.05, ph.z).el.classList.add('below'); ctx.label('mPit').hide = !ph || !V.pits;
      const dn = W.dopants.find(d => d.type === 'n'), dp = W.dopants.find(d => d.type === 'p');
      if (dn) { const at = W.atomPos(dn.atom); Lp('mPostN', at.x, H(at.x) + 0.45, at.z); } ctx.label('mPostN').hide = !dn || !V.posts;
      if (dp) { const at = W.atomPos(dp.atom); Lp('mPostP', at.x, H(at.x) + 0.45, at.z); } ctx.label('mPostP').hide = !dp || !V.posts;
      Lp('mSlope', 0.3, H(0) + 0.6, ZK).el.classList.add('right'); ctx.label('mSlope').hide = sim.mode !== 'joined' || sim.bend < 0.5;
      Lp('mP', -L * 0.55, H(-L * 0.55) + 0.2, ZK - 0.2); Lp('mN', L * 0.55, H(L * 0.55) + 0.2, ZK - 0.2); ctx.label('mP').hide = ctx.label('mN').hide = sim.mode !== 'joined';
      if (jack.visible) Lp('mJack', jack.position.x, YB - 0.1, ZF + 0.3).el.classList.add('below'); ctx.label('mJack').hide = !jack.visible;
      Lp('mBelt', X0 + 2.2, YBELT - 0.1, ZBELT + 0.4).el.classList.add('below'); ctx.label('mBelt').hide = !V.belt;
      Lp('mLamp', lamp.position.x, YBELT + 1.4, ZBELT + 0.75); ctx.label('mLamp').hide = !V.lamp;
      if (heroMesh.visible) Lp('mHero', heroMesh.position.x, heroMesh.position.y + 0.42, heroMesh.position.z); ctx.label('mHero').hide = !heroMesh.visible || W.fp;
      ctx.label('mGateL').hide = true;
      M.drawLink();
    };
    /* 对照模式：一根虚线把晶体里的Blau和台子上的Blau连起来 */
    const link = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineDashedMaterial({ color: 0x00a3ff, dashSize: 0.25, gapSize: 0.15 })); ctx.scene.add(link); link.visible = false;
    M.drawLink = function () {
      const Hc = W.hero; link.visible = M.compare > 0.6 && root.visible && Hc && sim.e.includes(Hc);
      if (!link.visible) return; const a = new THREE.Vector3(), b = new THREE.Vector3(); W.freePos(Hc, a); M.posOf(Hc, b);
      link.geometry.attributes.position.set([a.x, a.y, a.z, b.x, b.y, b.z]); link.geometry.attributes.position.needsUpdate = true; link.computeLineDistances(); link.geometry.computeBoundingSphere();
    };
    M.heroC = () => W.hero;
    M.resetCounts = function () { M.cnt0 = { d: sim.stats.eDiff, r: sim.stats.eDrift }; };
    return M;
  };
})();
