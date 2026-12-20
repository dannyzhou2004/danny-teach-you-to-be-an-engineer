/* 3D circuit board: every wire is lifted to its node voltage (voltage = height), parts tilt between nodes, current flows as particles.
   Soft skin: the same board as water pipes (height = water pressure, particles = water). */
M3D.board = function (W, spec) {
  const T = W.T, g = new T.Group(); W.scene.add(g);
  const hs = spec.hs || 0.05, hMax = spec.hMax || 4.5, Vref = spec.Vref || 50;
  const h = v => Math.max(-hMax, Math.min(hMax, v * hs));
  const B = { group: g, V: {}, I: {}, S: {}, vis: null, mode: W.mode };
  /* reference plane */
  const bx = spec.box || [-6, 6, -3, 3];
  const plane = new T.Mesh(new T.PlaneGeometry(bx[1] - bx[0] + 1, bx[3] - bx[2] + 1), new T.MeshBasicMaterial({ color: 0x8899aa, transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false }));
  plane.rotation.x = -Math.PI / 2; plane.position.set((bx[0] + bx[1]) / 2, 0, (bx[2] + bx[3]) / 2); g.add(plane);
  const grid = new T.GridHelper(Math.max(bx[1] - bx[0], bx[3] - bx[2]) + 1, 24, 0x667788, 0x667788); grid.material.transparent = true; grid.material.opacity = 0.18; grid.position.copy(plane.position); g.add(grid);
  /* wires */
  const wires = [];
  const cPos = new T.Color(0xff5a4a), cNeg = new T.Color(0x4a8cff), cZero = new T.Color(0xf2f2f2), cSoftLo = new T.Color(0x9fd3ff), cSoftHi = new T.Color(0x1f6fd1);
  for (const n in spec.nodes) spec.nodes[n].forEach(sg => {
    const [x1, z1, x2, z2] = sg, len = Math.hypot(x2 - x1, z2 - z1) || 0.001, ang = Math.atan2(-(z2 - z1), x2 - x1);
    const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.2 });
    const m = new T.Mesh(new T.BoxGeometry(len + 0.12, 0.09, 0.14), mat); m.rotation.y = ang; m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.add(m);
    const wmat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
    const wall = new T.Mesh(new T.PlaneGeometry(len + 0.12, 1), wmat); wall.rotation.y = ang; wall.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.add(wall);
    wires.push({ n, m, mat, wall, wmat });
  });
  /* parts */
  const parts = {};
  const X = new T.Vector3(1, 0, 0);
  const unitHelix = (() => { const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * 6 * 2 * Math.PI; pts.push(new T.Vector3(t - 0.5, 0.16 * Math.sin(a), 0.16 * Math.cos(a))); } return new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, 0.035, 6, false); })();
  spec.parts.forEach(p => {
    const grp = new T.Group(); g.add(grp);
    const col = p.col || { R: 0xd9c39a, L: 0xc8873a, D: 0x444a55, T: 0x444a55, S: 0x5f6b7a, C: 0x9aa7b8, M: 0x5577aa, V: 0x2e9e5b, B: 0x3a6fb0, X: 0x888888 }[p.type] || 0x888888;
    const mat = new T.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.2, emissive: 0x000000 });
    let body;
    if (p.type === 'R' || p.type === 'M') body = new T.Mesh(new T.BoxGeometry(1, 0.18, 0.22), mat);
    else if (p.type === 'B') body = new T.Mesh(new T.BoxGeometry(1, (p.size || [0.5, 0.7])[0], (p.size || [0.5, 0.7])[1]), mat);
    else if (p.type === 'L') body = new T.Mesh(unitHelix, mat);
    else if (p.type === 'D' || p.type === 'T') { body = new T.Group(); const c = new T.Mesh(new T.ConeGeometry(0.2, 1, 16), mat); c.rotation.z = -Math.PI / 2; body.add(c); const bar = new T.Mesh(new T.BoxGeometry(0.05, 0.42, 0.42), mat); bar.position.x = 0.5; body.add(bar); }
    else if (p.type === 'S') body = new T.Mesh(new T.BoxGeometry(1, 0.1, 0.16), mat);
    else body = new T.Mesh(new T.BoxGeometry(1, 0.1, 0.1), mat);
    grp.add(body);
    let extra = null;
    if (p.type === 'C') { extra = [0, 1].map(() => { const pl = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.7), mat); g.add(pl); return pl; }); body.visible = false; }
    if (p.type === 'V') { body.visible = false; extra = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 1, 20), mat); g.add(extra); }
    if (p.type === 'M') { const drum = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.5, 24), new T.MeshStandardMaterial({ color: 0x5577aa, roughness: 0.4, metalness: 0.4 })); drum.rotation.z = Math.PI / 2; grp.add(drum); const mk = new T.Mesh(new T.BoxGeometry(0.52, 0.1, 0.5), new T.MeshStandardMaterial({ color: 0xffcc00 })); mk.position.y = 0; drum.add(mk); extra = drum; }
    if (p.type === 'X') { extra = new T.Mesh(new T.SphereGeometry(0.32, 20, 14), new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffc400, emissiveIntensity: 0, transparent: true, opacity: 0.92, roughness: 0.2 })); g.add(extra); }
    if (p.type === 'T') { const gl = new T.Mesh(new T.SphereGeometry(0.1, 12, 8), new T.MeshBasicMaterial({ color: 0xffd000 })); gl.position.set(0.15, 0.28, 0); body.add(gl); p.gate = gl; }
    parts[p.id] = { p, grp, body, mat, extra, col };
  });
  /* flows */
  const flows = {}; let total = 0;
  (spec.flows || []).forEach(f => { const L2 = f.pts.reduce((s, q, i) => i ? s + Math.hypot(q[0] - f.pts[i - 1][0], q[1] - f.pts[i - 1][1]) : 0, 0); const n = Math.max(2, Math.round(L2 * (spec.per || 1.4))); flows[f.id] = { f, n, off: total, u: Array.from({ length: n }, (_, k) => (k + Math.random() * 0.4) / n), amp: 0, pts: f.pts.map(q => [q[0], 0, q[1]]) }; total += n; });
  const pGeoH = new T.SphereGeometry(0.075, 10, 8), pGeoS = new T.SphereGeometry(0.085, 10, 8);
  const pMat = new T.MeshBasicMaterial({ color: 0xffd166 });
  const pm = new T.InstancedMesh(pGeoH, pMat, Math.max(1, total)); pm.frustumCulled = false; g.add(pm);
  const m4 = new T.Matrix4(), q0 = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3(), A = new T.Vector3(), Bv = new T.Vector3(), d = new T.Vector3();
  const visible = id => !B.vis || B.vis.includes(id);
  B.show = list => { B.vis = list; wires.forEach(w => { w.m.visible = w.wall.visible = visible(w.n); }); for (const k in parts) { const P = parts[k]; const v = visible(k); P.grp.visible = v; if (P.extra) [].concat(P.extra).forEach(e => e.visible = v); } };
  B.set = (V, I, S) => { if (V) Object.assign(B.V, V); if (I) Object.assign(B.I, I); if (S) Object.assign(B.S, S); };
  const colorFor = (v, out) => { const t = Math.min(1, Math.abs(v) / Vref); if (B.mode === 'soft') out.copy(cSoftLo).lerp(cSoftHi, Math.min(1, Math.max(0, (v * hs + hMax) / (2 * hMax)))); else out.copy(cZero).lerp(v >= 0 ? cPos : cNeg, t); return out; };
  const tmpC = new T.Color();
  B.update = dt => {
    const V = n => B.V[n] || 0;
    wires.forEach(w => { const y = h(V(w.n)); w.m.position.y = y; colorFor(V(w.n), tmpC); w.mat.color.copy(tmpC); w.wmat.color.copy(tmpC); w.wall.scale.y = Math.max(0.001, Math.abs(y)); w.wall.position.y = y / 2; });
    for (const k in parts) {
      const P = parts[k], p = P.p; if (!P.grp.visible) continue;
      const ya = h(V(p.a)), yb = h(V(p.b)), st = B.S[k] || {};
      A.set(p.pa[0], ya, p.pa[1]); Bv.set(p.pb[0], yb, p.pb[1]);
      if (p.type === 'V') { const e = P.extra; e.position.set(p.pa[0], (ya + yb) / 2, p.pa[1]); e.scale.y = Math.max(0.02, Math.abs(yb - ya)); continue; }
      if (p.type === 'C') { d.subVectors(Bv, A); const mid = A.clone().add(Bv).multiplyScalar(0.5); const dir2 = new T.Vector3(d.x, 0, d.z).normalize(); P.extra[0].position.set(mid.x - dir2.x * 0.09, ya, mid.z - dir2.z * 0.09); P.extra[1].position.set(mid.x + dir2.x * 0.09, yb, mid.z + dir2.z * 0.09); const ang = Math.atan2(-dir2.z, dir2.x); P.extra.forEach(e => e.rotation.y = ang); continue; }
      if (p.type === 'X') { const e = P.extra; e.position.set((A.x + Bv.x) / 2, (ya + yb) / 2 + 0.05, (A.z + Bv.z) / 2); e.material.emissiveIntensity = 2.2 * (st.glow || 0); }
      if (p.type === 'S' && st.on === false) { d.set(Bv.x - A.x, 0, Bv.z - A.z); const L = d.length() * 0.85; d.normalize(); Bv.set(A.x + d.x * L * Math.cos(0.6), ya + L * Math.sin(0.6), A.z + d.z * L * Math.cos(0.6)); }
      d.subVectors(Bv, A); const L = d.length() || 0.001; d.divideScalar(L);
      P.grp.position.copy(A).add(Bv).multiplyScalar(0.5); P.grp.quaternion.setFromUnitVectors(X, d); P.grp.scale.set(L, 1, 1);
      if (P.extra && p.type === 'M') { P.extra.scale.set(1, 1 / L, 1); P.extra.rotation.x += dt * (st.w || 0); }
      const glow = st.glow != null ? st.glow : (st.on ? 0.6 : 0);
      if (st.heat != null && st.heat > 0.01) { P.mat.emissive.set(0xff3b1f); P.mat.emissiveIntensity = Math.min(1.6, st.heat); }
      else { P.mat.emissive.set(p.type === 'S' || p.type === 'T' || p.type === 'D' ? 0x2fd36b : 0xff8a00); P.mat.emissiveIntensity = p.type === 'X' ? 0 : glow; }
      if (p.gate) p.gate.visible = !!st.fire;
    }
    /* particles */
    for (const k in flows) {
      const F = flows[k], amp = visible(k) ? (B.I[k] || 0) : 0, pts = F.pts;
      F.f.pts.forEach((q, i) => { pts[i][1] = h(V(q[2])) + 0.15; });
      const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      const Lt = c[c.length - 1] || 1, s = Math.min(1, Math.abs(amp) * 1.5);
      for (let j = 0; j < F.n; j++) {
        F.u[j] = ((F.u[j] + dt * (spec.speed || 1.6) * amp / Lt) % 1 + 1) % 1;
        const dd = F.u[j] * Lt; let lo = 0; while (lo < c.length - 2 && c[lo + 1] < dd) lo++;
        const a = pts[lo], b = pts[lo + 1], t = (dd - c[lo]) / ((c[lo + 1] - c[lo]) || 1);
        pos.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
        const z = Math.abs(amp) < 0.02 ? 0 : 0.5 + 0.5 * s; sc.set(z, z, z); m4.compose(pos, q0, sc); pm.setMatrixAt(F.off + j, m4);
      }
    }
    pm.instanceMatrix.needsUpdate = true;
    /* part labels follow heights */
    spec.parts.forEach(p => { const l = W.labels['p_' + p.id]; if (!l) return; l.on = visible(p.id); const ya = h(V(p.a)), yb = h(V(p.b)); l.pos.set((p.pa[0] + p.pb[0]) / 2 + (p.lo ? p.lo[0] : 0), Math.max(ya, yb) + 0.55, (p.pa[1] + p.pb[1]) / 2 + (p.lo ? p.lo[1] : 0)); });
    (spec.nodeLabels || []).forEach(nl => { const l = W.labels['n_' + nl.n]; if (!l) return; l.on = visible(nl.n); const v = V(nl.n); l.el.innerHTML = (W.mode === 'soft' ? (nl.s || nl.h) : nl.h) + ' ' + (nl.fmt ? nl.fmt(v) : (Math.abs(v * hs) > hMax ? (v > 0 ? '> ' : '< ') + (Math.sign(v) * hMax / hs).toFixed(0) : U.f(v, 0)) + ' V'); l.pos.set(nl.at[0], h(v) + 0.45, nl.at[1]); });
  };
  B.labels = () => { spec.parts.forEach(p => { if (p.lbl) W.label('p_' + p.id, p.lbl, [0, 0, 0], 'dim'); }); (spec.nodeLabels || []).forEach(nl => W.label('n_' + nl.n, '', [0, 0, 0], 'volt')); };
  B.skin = m => { B.mode = m; pMat.color.set(m === 'soft' ? 0x2f8fe8 : 0xffd166); pm.geometry = m === 'soft' ? pGeoS : pGeoH; plane.material.color.set(m === 'soft' ? 0x6aa8d8 : 0x8899aa); };
  W.fields.push(B);
  return B;
};
