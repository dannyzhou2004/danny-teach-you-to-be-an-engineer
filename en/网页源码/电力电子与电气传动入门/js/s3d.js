/* 3D stories for the motor chapters: DC motor, rotating field, induction motor, PMSM */
(function () {
  const PI = Math.PI, TAU = 2 * PI;
  const L = 2.4, ZF = L / 2 + 0.06;
  const PH = { h: [0xc07a3a, 0xe8eef6, 0x8f99a6], s: [0x9a5a22, 0x2b2b2b, 0x8a8a8a] };
  const lbl = (h, s) => ({ h, s: s || h });

  /* ---------- shared: three-phase stator with coils and current flow ---------- */
  function stator(W, o) {
    const T = W.T, g = new T.Group(); W.scene.add(g);
    const iron = W.ring(2.2, 3.2, L, 0x8d96a3, 0.22); g.add(iron);
    let coils = [], flows = [], p = 0;
    function build(pp) {
      coils.forEach(c => g.remove(c)); flows.forEach(f => { f.group.parent && f.group.parent.remove(f.group); W.fields.splice(W.fields.indexOf(f), 1); });
      coils = []; flows = []; p = pp;
      for (let k = 0; k < 3; k++) {
        const mat = W.mat(PH.h[k], { emissive: PH.h[k], emissiveIntensity: 0.0, roughness: 0.4 });
        const paths = [];
        for (let m = 0; m < 2 * p; m += 2) {
          const a1 = (PI / 2 + m * PI) / p + k * (TAU / 3) / p, a2 = (PI / 2 + (m + 1) * PI) / p + k * (TAU / 3) / p, rc = 2.38 + 0.0 * k;
          [a1, a2].forEach(a => { const b = new T.Mesh(new T.BoxGeometry(0.2, 0.2, L), mat); b.position.set(rc * Math.cos(a), rc * Math.sin(a), 0); b.rotation.z = a; g.add(b); coils.push(b); });
          const re = 2.38 + 0.13 * k, bulge = 0.22 + 0.1 * k;
          const arc = (z, from, to) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = from + (to - from) * i / 24; pts.push([re * Math.cos(a), re * Math.sin(a), z + Math.sign(z) * bulge * Math.sin(PI * i / 24)]); } return pts; };
          const front = arc(L / 2, a1, a2), back = arc(-L / 2, a2, a1 + (a1 < a2 ? 0 : 0));
          [front, back].forEach(pts => { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))); const m3 = new T.Mesh(new T.TubeGeometry(c, 32, 0.07, 6, false), mat); g.add(m3); coils.push(m3); });
          const r1 = [rc * Math.cos(a1), rc * Math.sin(a1)], r2 = [rc * Math.cos(a2), rc * Math.sin(a2)];
          paths.push([[r1[0], r1[1], -L / 2], [r1[0], r1[1], L / 2]].concat(front, [[r2[0], r2[1], L / 2], [r2[0], r2[1], -L / 2]], back));
        }
        coils.push({ isMat: true, mat, k });
        const f = W.flow({ per: 2.4, color: 0xffd166, soft: 0xff8a00, size: 0.05, lines: false, speed: 1.4, parent: g });
        f.set(paths); flows.push(f);
      }
    }
    build(o.p || 1);
    const S = { group: g, iron };
    S.setP = pp => { if (pp !== p) build(pp); };
    S.set = (i) => { flows.forEach((f, k) => f.amp(i[k])); coils.filter(c => c.isMat).forEach(c => c.mat.emissiveIntensity = 0.55 * Math.min(1, Math.abs(i[c.k]))); };
    S.skin = m => coils.filter(c => c.isMat).forEach(c => { const col = (m === 'soft' ? PH.s : PH.h)[c.k]; c.mat.color.set(col); c.mat.emissive.set(col); });
    S.axisLabels = (on) => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 / p; W.label('ax' + k, ['L1', 'L2', 'L3'][k] + (on === 'axis' ? ' axis' : ''), [3.7 * Math.cos(a), 3.7 * Math.sin(a), ZF], 'ph' + k); } };
    return S;
  }
  const vec3 = (ia, ib, ic) => { let x = 0, y = 0; [ia, ib, ic].forEach((v, k) => { x += v * Math.cos(k * TAU / 3); y += v * Math.sin(k * TAU / 3); }); return [x, y]; };
  const hudRows = rows => '<table>' + rows.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td>${r[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, r[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     DC MOTOR
     ===================================================================== */
  M3D.story('dc', {
    title: 'How the DC motor gets spinning',
    cam: { r: 13.5, th: 0.55, ph: 0.32 },
    steps: [
      { t: 'Stator field: field lines run from the N pole to the S pole', cam: { r: 12.5, th: 0.15, ph: 0.15 },
        hard: 'There are two magnetic poles on the stator: N on the left, S on the right. Field lines leave the N pole, cross the air gap and the rotor, enter the S pole, and return to the N pole through the outer iron yoke to close the loop. The small moving arrows show the direction of the field lines; where they are denser, the field is stronger.',
        soft: 'Think of the magnetic field as an invisible <b>stream of water</b>: it gushes out of the N pole, crosses the hollow middle, enters the S pole, and loops back round the outer iron shell — always a closed circuit. The denser the droplets flow, the greater the "water pressure" (the field).',
        mis: 'Field lines are not real lines; they are a drawing convention for the direction and strength of the field. They do not "end" at the S pole either — they continue back through the iron.' },
      { t: 'A current-carrying wire feels a force in a magnetic field', cam: { r: 9.5, th: 0.05, ph: 0.08 }, ctl: [{ k: 'I', label: 'Wire current I', min: -1, max: 1, step: 0.05, v: 0.8, fmt: v => (v > 0 ? 'Toward you ⊙ ' : v < 0 ? 'Away from you ⊗ ' : '') + Math.abs(v).toFixed(2) }],
        hard: 'In the middle sits a wire, with the current coming toward you (⊙). The wire’s own field forms concentric circles which add to the stator field: above the wire the two oppose each other and the lines thin out; below they point the same way and crowd together. The field lines behave like stretched rubber bands and push the wire from the dense side toward the sparse side: <b>F = B·I·l</b>, with the direction given by the left-hand rule (or F = I·l × B). Drag the current to the opposite direction and the force reverses too.',
        soft: 'Once the wire carries current, a little <b>whirlpool</b> starts spinning around it. On the side where the whirlpool runs with the main stream (here, below) the water is faster and more crowded; on the opposite side (above) it slows down. The crowded side pushes the wire toward the loose side: the wire is pushed upward. Reverse the current and the whirlpool spins the other way, so the push reverses too.',
        mis: 'The force points neither along the field lines nor along the current: it is perpendicular to both.' },
      { t: 'One coil: it only swings back and forth', cam: { r: 12, th: 0.45, ph: 0.3 },
        hard: 'Bend the wire into a coil: the currents in the two sides run in opposite directions, and so do the forces, forming a couple and setting the coil turning. But once the coil has passed the vertical position, the forces keep their direction while the lever arm reverses, and the torque pulls it back. Without commutation the coil just swings back and forth around the vertical and finally stops there. Torque τ ∝ cos θ.',
        soft: 'One side is pushed up and the other down, so the coil is twisted round as if by two hands. But once it has turned past the top, the hands still push the same way and twist it back, so the coil swings to and fro and finally stops in the middle. It is like pedalling always in one direction: when the pedal reaches the bottom you cannot push any further.',
        mis: 'The position where the coil stops is exactly where the force is largest and the lever arm is zero — not where there is "no force".' },
      { t: 'The commutator: reverses the current every half turn', cam: { r: 11.5, th: 0.95, ph: 0.35 },
        hard: 'Add a <b>commutator</b> (two copper segments) and a pair of fixed <b>brushes</b> behind the coil. Every half turn the contact between the copper segments and the brushes swaps over, and the current in the coil reverses with it. So the conductor on the side near the N pole always carries current in the same direction, the torque keeps the same sign: τ ∝ |cos θ|, and the coil can rotate continuously. Watch the yellow current particles in the coil: they turn around once every half turn.',
        soft: 'The commutator is a switch that "changes feet" by itself: every half turn it flips the current direction. That way the left and right feet push down in turn, and the pedals keep turning in the same direction. The little yellow dots are the current — notice they run backwards once every half turn.',
        mis: 'The commutator changes the current direction inside the coil; what the supply delivers is still direct current.' },
      { t: 'More coils: the torque becomes steady', cam: { r: 11.5, th: 0.7, ph: 0.35 },
        hard: 'With only one coil the torque swings widely between 0 and its maximum. A real armature has many coils, evenly spaced around the rotor, each fed through a different commutator segment, and the total torque is almost constant. At the top right you can see the torque ripple drop from 100% to about 8%.',
        soft: 'One person pedalling gives a lurching push; with four people taking turns on the same axle, someone is always pushing and the bike runs smoothly.',
        mis: 'With more coils the total torque grows mainly because there are more conductors; the "smoothness" comes from their staggered angles.' },
      { t: 'Back EMF: the faster it spins, the smaller the current', cam: { r: 12, th: 0.6, ph: 0.3 },
        hard: 'Once it is turning, the conductors cut the field lines and induce an EMF <b>E = kΦ·ω</b> in the coil, opposing the applied voltage. The armature current is I = (U − E)/R: at start-up E = 0 and the current is largest; the higher the speed, the larger E and the smaller the current and torque, until the torque balances friction and load. Watch the readouts at the top right and the yellow current particles slow down.',
        soft: 'The faster you ride, the harder the pedals push back against your feet (back EMF). At the start the pedals are light and one push gives a lot of force; the faster you go, the less force you can "push in", until your effort just balances the resistance and the speed settles.',
        mis: 'Back EMF is not a bad thing: it is what makes the motor limit its own current and turns electrical energy into mechanical energy (P = E·I).' },
      { t: 'Try it yourself: voltage, load, flux', cam: { r: 13, th: 0.55, ph: 0.32 },
        ctl: [{ k: 'U', label: 'Armature voltage U', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' }, { k: 'ML', label: 'Load torque M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 10, fmt: v => v + ' N·m' }, { k: 'phi', label: 'Flux Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'This is the motor from Chapter 6 (U<sub>N</sub> = 220 V, R<sub>A</sub> = 1 Ω, kΦ<sub>N</sub> = 1.4 V·s). Lower the voltage: the speed drops; add load: the current rises and the speed dips slightly; reduce the flux: the field lines thin out (look at the stator), the speed actually climbs, and at the same load the current is larger. To keep it visible, the rotation in the animation is slowed down about 40× from real speed.',
        soft: 'Voltage is how "full" the battery is, load is how steep the hill is, and flux is the gear: when the stream of field lines thins out (shifting into a high gear) the motor turns faster, but the same hill needs more effort (current). The animation runs about 40× slower than real speed.' }
    ],
    build(W, P) {
      const T = W.T, S = {};
      const yoke = W.ring(3.0, 3.6, L, 0x8d96a3, 0.35); W.add(yoke);
      const polN = W.sector(2.05, 3.0, PI - 0.95, PI + 0.95, L, 0xd94a4a, 0.85), polS = W.sector(2.05, 3.0, -0.95, 0.95, L, 0x3d7be0, 0.85);
      W.add(polN); W.add(polS);
      const field = W.field({ p: 1, Rb: 2.05, R1: 3.05, R2: 3.55, n: 7, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      /* armature */
      const arm = new T.Group(); W.add(arm);
      const core = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, L, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.25, depthWrite: false })); core.rotation.x = PI / 2; arm.add(core);
      const shaft = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, L + 2.6, 16), W.mat(0xaab2bd, { metalness: 0.7, roughness: 0.3 })); shaft.rotation.x = PI / 2; shaft.position.z = -0.6; arm.add(shaft);
      const copper = W.mat(0xd08a3c, { metalness: 0.5, roughness: 0.35, emissive: 0x000000 });
      const loops = [];
      function makeLoop(phase, withComm) {
        const g = new T.Group(); g.rotation.z = phase; arm.add(g);
        const a = 1.45, pts = [[a, 0, -L / 2 - 0.25], [a, 0, L / 2], [a * 0.7, 0, L / 2 + 0.35], [-a * 0.7, 0, L / 2 + 0.35], [-a, 0, L / 2], [-a, 0, -L / 2 - 0.25]];
        const curve = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), false, 'catmullrom', 0.1);
        g.add(new T.Mesh(new T.TubeGeometry(curve, 60, 0.09, 8, false), copper));
        const flow = W.flow({ per: 3, color: 0xffd166, soft: 0xff8a00, size: 0.055, lines: false, speed: 1.6, parent: g });
        const path = []; for (let i = 0; i <= 80; i++) { const v = curve.getPoint(i / 80); path.push([v.x, v.y, v.z]); }
        flow.set([path]);
        const lp = { g, flow, phase };
        if (withComm) {
          const cm = new T.Group(); cm.position.z = -L / 2 - 0.55; g.add(cm);
          [0, PI].forEach(a0 => { const s = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.5, 24, 1, false, a0 + 0.12, PI - 0.24), W.mat(0xc8873a, { metalness: 0.7, roughness: 0.3 })); s.rotation.x = PI / 2; cm.add(s); });
          lp.comm = cm;
        }
        loops.push(lp); return lp;
      }
      const brushes = new T.Group(); W.add(brushes);
      [1, -1].forEach(sg => { const b = new T.Mesh(new T.BoxGeometry(0.28, 0.3, 0.36), W.mat(0x2b2b2b)); b.position.set(sg * 0.62, 0, -L / 2 - 0.55); brushes.add(b); });
      /* single wire demo */
      const wire = new T.Group(); W.add(wire);
      const wm = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, L + 0.8, 16), copper); wm.rotation.x = PI / 2; wire.add(wm);
      const wflow = W.flow({ per: 3, color: 0xffd166, soft: 0xff8a00, size: 0.06, lines: false, speed: 1.6, parent: wire }); wflow.set([[[0, 0, -L / 2 - 0.4], [0, 0, L / 2 + 0.4]]]);
      const traced = W.flow({ per: 1.0, size: 0.045, color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const fA = W.arrow(0xff5a5a), fB = W.arrow(0xff5a5a);
      let st = { s: 0, th: 0.35, w: 0, n: 1, comm: false, emf: false, I: 0 };
      let lastI = null;
      function traceWire(I) {
        const B = (x, y) => { const r2 = x * x + y * y + 0.02; return [1 - 0.55 * I * y / r2, 0.55 * I * x / r2]; };
        const lines = [];
        for (let y = -1.85; y <= 1.86; y += 0.33) { const x0 = -Math.sqrt(Math.max(0, 2.04 ** 2 - y * y)) + 0.02; const pts = M3D.trace(B, [x0, y], { h: 0.035, max: 400, box: [2.1, 2.1] }).filter(q => q[0] * q[0] + q[1] * q[1] < 2.06 ** 2); if (pts.length > 4) lines.push(pts.map(q => [q[0], q[1], ZF])); }
        if (Math.abs(I) > 0.15) [0.16, 0.3, 0.44].filter(r => r < 0.5 * Math.abs(I)).forEach(r => { const pts = M3D.trace(B, [0, r * Math.sign(I)], { h: 0.015, max: 1400 }); if (Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) < 0.05) lines.push(pts.map(q => [q[0], q[1], ZF])); });
        traced.set(lines);
      }
      S.step = (i, sd, P) => {
        const want = i >= 4 ? 4 : i >= 2 ? 1 : 0;
        while (loops.length > want) { const l = loops.pop(); arm.remove(l.g); W.fields.splice(W.fields.indexOf(l.flow), 1); }
        while (loops.length < want) makeLoop(loops.length * PI / 4, true);
        loops.forEach(l => l.comm && (l.comm.visible = i >= 3));
        brushes.visible = i >= 3;
        wire.visible = i === 1; traced.visible(i === 1); field.visible(i !== 1);
        arm.visible = i >= 2; fA.visible = fB.visible = false;
        st.comm = i >= 3; st.emf = i >= 5; st.n = want;
        if (i === 2) { st.th = 0.25; st.w = 0; }
        if (i === 3 || i === 4) { st.w = Math.max(st.w, 0.3); }
        if (i === 5) { st.w = 0; }
        lastI = null;
        W.label('N', lbl('N pole', 'N pole (water outlet)'), [-2.6, 0, ZF + 0.1], 'red');
        W.label('S', lbl('S pole', 'S pole (water inlet)'), [2.6, 0, ZF + 0.1], 'blue');
        if (i === 0) { W.label('B', lbl('Field lines B', 'Magnetic "stream"'), [0, 1.2, ZF + 0.1], 'fl'); W.label('yk', lbl('Iron yoke (magnetic circuit)', 'Iron shell: pipe the water returns through'), [0, 3.35, ZF + 0.1], 'dim'); }
        if (i === 1) { W.label('w', lbl('Wire ⊙', 'Wire (current toward you)'), [0.55, -0.35, ZF + 0.1], 'cur'); W.label('F', lbl('Force F', 'Push'), [0.25, 1.25, ZF + 0.1], 'force'); W.label('d', lbl('Dense: adding in the same direction', 'Crowded: faster flow'), [-1.1, -1.05, ZF + 0.1], 'dim'); W.label('u', lbl('Sparse: cancelling', 'Loose: slower flow'), [-1.1, 1.05, ZF + 0.1], 'dim'); }
        if (i >= 3) W.label('cm', lbl('Commutator + brushes', 'Self-reversing switch'), [0, -0.9, -L / 2 - 0.6], 'dim');
        if (i >= 2) W.label('ar', lbl('Armature coil', 'Coil'), [0, 1.9, L / 2 + 0.5], 'dim');
      };
      S.update = (dt, P) => {
        if (wire.visible) {
          const I = P.I != null ? P.I : 0.8;
          if (I !== lastI) { traceWire(I); lastI = I; traced.skin(W.mode); }
          wflow.amp(I * 1.2); W.setArrow(fA, [0, 0, ZF + 0.05], [0, 1.3 * I, 0], 0.05);
          W.hud(hudRows([['Current I', U.f(I, 2)], ['Force F = B·I·l', (I > 0 ? 'Up ' : I < 0 ? 'Down ' : '') + Math.abs(I).toFixed(2)]]));
          return;
        }
        if (!arm.visible) { field.amp(1); W.hud(''); return; }
        let tau = 0, cur = [];
        if (!st.emf) {
          for (let k = 0; k < st.n; k++) { const th = st.th + k * PI / 4, c = Math.cos(th); const sgn = st.comm ? Math.sign(c) || 1 : 1; cur.push(sgn); tau += 1.0 * sgn * c; }
          const J = st.n > 1 ? 0.55 * st.n : 0.55, damp = st.comm ? 0.45 * st.n : 0.25;
          st.w += (tau * 1.0 - damp * st.w) / J * dt * 1.0; st.th += st.w * dt;
          const rip = st.n === 1 && st.comm ? 100 : st.n > 1 ? 8 : null;
          W.hud(hudRows([['Torque τ', tau.toFixed(2), Math.abs(tau) / (st.n > 1 ? 3 : 1.1)], ['Speed', (st.w * 60 / TAU).toFixed(1) + ' r/min (animation)'], st.comm ? ['Torque ripple', rip + ' %'] : ['Commutator', 'None']]));
          field.amp(1);
        } else {
          const U_ = P.U != null ? P.U : 220, ML = P.ML != null ? P.ML : 10, phi = P.phi != null ? P.phi : 1, k = 1.4 * phi, R = 1, Jr = 2.9;
          st.wr = st.wr || 0; if (st.w === 0) st.wr = 0;
          const E = k * st.wr, I = (U_ - E) / R, M = k * I, Ml = Math.abs(st.wr) < 0.5 && Math.abs(M) < ML ? M : ML * Math.sign(st.wr || M || 1);
          st.wr += (M - Ml - 0.01 * st.wr) / Jr * dt; if (st.wr < 0 && U_ >= 0 && M < ML) st.wr = Math.max(st.wr, 0);
          st.w = st.wr / 40 + 1e-9; st.th += st.w * dt;
          for (let k2 = 0; k2 < st.n; k2++) cur.push(Math.sign(Math.cos(st.th + k2 * PI / 4)) * I / 15);
          field.amp(phi);
          W.hud(hudRows([['Voltage U', U_.toFixed(0) + ' V', U_ / 220], ['Back EMF E', E.toFixed(0) + ' V', E / 220], ['Current I', I.toFixed(1) + ' A', Math.abs(I) / 30], ['Speed n', (st.wr * 60 / TAU).toFixed(0) + ' r/min', st.wr * 60 / TAU / 3000], ['Torque M', M.toFixed(1) + ' N·m', Math.abs(M) / 40]]));
        }
        arm.rotation.z = 0;
        loops.forEach((l, k) => { l.g.rotation.z = st.th + k * PI / 4; l.flow.amp(cur[k] != null ? cur[k] * 1.1 : 0); });
        if (st.n === 1) {
          const th = st.th, a = 1.45, c = cur[0] || 0;
          const p1 = [a * Math.cos(th), a * Math.sin(th)], p2 = [-p1[0], -p1[1]];
          const side1Cur = c * Math.sign(Math.cos(0)); /* side at angle th carries +z when c>0 */
          W.setArrow(fA, [p1[0], p1[1], ZF + 0.05], [0, 1.0 * side1Cur, 0], 0.05); W.setArrow(fB, [p2[0], p2[1], ZF + 0.05], [0, -1.0 * side1Cur, 0], 0.05);
        } else { fA.visible = fB.visible = false; }
      };
      S.skin = m => { traced.skin(m); };
      return S;
    }
  });

  /* =====================================================================
     ROTATING FIELD
     ===================================================================== */
  M3D.story('rf', {
    title: 'How three coils make a rotating field',
    cam: { r: 13, th: 0.45, ph: 0.35 },
    steps: [
      { t: 'The three-phase winding on the stator', hard: 'Inside the stator core (translucent grey) sit three coils L1, L2, L3 (brown, black, grey — the German wire colours), spaced 120° apart in space. Each coil has two sides, one with current flowing out and one with current flowing in, joined at the ends by arcs. No current yet.', soft: 'The outer ring is the motor’s "shell" (the stator), with three coils embedded in it — like three sections of a stadium crowd, each sitting a third of a circle apart.' },
      { t: 'Feed only L1 with AC: the field is "breathing"', ctl: [{ k: 'sp', label: 'Speed', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Only L1 carries 50 Hz AC (slowed down in the animation). The field lines always stay along L1’s axis; only their strength and direction change as the current alternates positive and negative: this is a <b>pulsating field</b>. The little compass needle in the middle is tugged back and forth and cannot get going round.',
        soft: 'Only one section of the crowd stands up and sits down. The "wave" rises and falls in place and never runs round the stadium. The little needle is pulled this way and that, but it cannot turn.', mis: 'A pulsating field can be seen as the sum of two equal fields rotating in opposite directions, which is why a single-phase motor has no starting torque.' },
      { t: 'All three phases powered: the field starts to rotate', ctl: [{ k: 'sp', label: 'Speed', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'The three coils carry three-phase currents lagging one another by 120°. Each coil’s own field still only pulsates, but added together the overall pattern of field lines keeps its shape and rotates uniformly about the axis: this is the <b>rotating field</b>, with an amplitude 1.5 times that of a single phase. The little needle is carried round by it.',
        soft: 'The three sections of the crowd stand up in order: first row one, then row two, then row three. Nobody leaves their seat, yet the "wave" starts running round the stadium! The little needle surfs that wave and is carried along.', mis: 'The stator coils do not move an inch; what rotates is the distribution of the field.' },
      { t: 'Three arrows add up to one', ctl: [{ k: 'sp', label: 'Speed', min: 0.05, max: 1, step: 0.05, v: 0.2, fmt: v => v.toFixed(2) }],
        hard: 'The coloured arrows are the magnetomotive force of each phase coil, stretching and shrinking along its own axis; the red arrow is their sum. Three pulsing arrows add up to one arrow of constant length rotating at constant speed: that is the geometric meaning of the Clarke transform below in this chapter and of the space vector in Chapter 4.',
        soft: 'The three coloured arrows are the "standing height" of the three sections of the crowd; the red arrow is where the wave is. Each coloured arrow only stretches and shrinks, yet their sum, the red arrow, keeps going round and round.' },
      { t: 'Swap two phases: it runs backwards', ctl: [{ k: 'sp', label: 'Speed', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Swap the currents in L2 and L3 (the phase sequence becomes L1–L3–L2) and the field rotates the other way. In real wiring, reversing the motor only takes swapping any two of the supply wires.',
        soft: 'Have the crowd stand up in the reverse order and the wave runs backwards. So to reverse the motor, just swap any two wires.' },
      { t: 'A four-pole motor: the field turns half as fast', ctl: [{ k: 'sp', label: 'Speed', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'With two coil groups per phase (12 sides in all), the field has four poles, N–S–N–S. One cycle of the current turns the field only half a revolution: <b>n<sub>s</sub> = 60·f/p</b>, which gives 3000 r/min for two poles and 1500 r/min for four poles at 50 Hz.',
        soft: 'Two waves now run round the stadium at once (four poles). The crowd keeps the same rhythm of standing and sitting, but each wave only has to travel half a circle to "hand over" to the next, so it looks half as fast.' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let th = 0, p = 1, rev = false, mode = 'off', needle = 0, nw = 0;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      let field2 = null;
      const ng = new T.Group(); W.add(ng); ng.position.z = 0.2;
      const nN = new T.Mesh(new T.ConeGeometry(0.22, 1.2, 4), W.mat(0xd94a4a)); nN.rotation.z = -PI / 2; nN.position.x = 0.6; ng.add(nN);
      const nS = new T.Mesh(new T.ConeGeometry(0.22, 1.2, 4), W.mat(0xe8e8e8)); nS.rotation.z = PI / 2; nS.position.x = -0.6; ng.add(nS);
      ng.add(new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.5, 12), W.mat(0x444444)).rotateX(PI / 2));
      const arrows = [0, 1, 2].map(k => W.arrow(PH.h[k])), res = W.arrow(0xff4040);
      S.step = (i, sd) => {
        mode = ['off', 'one', 'three', 'arrows', 'rev', 'p2'][i]; rev = i === 4;
        const pp = i === 5 ? 2 : 1;
        if (pp !== p) { p = pp; st.setP(p); if (field2) { field2.visible(false); } }
        if (p === 2) { if (!field2) field2 = W.field({ p: 2, Rb: 2.18, R1: 2.55, R2: 3.15, n: 4, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 }); field2.skin(W.mode); field2.visible(true); field.visible(false); }
        else { field.visible(mode !== 'off'); if (field2) field2.visible(false); }
        ng.visible = p === 1;
        st.axisLabels(i === 3 ? 'axis' : '');
        if (i === 0) { W.label('st', lbl('Stator core', 'Stator (shell)'), [0, 3.5, ZF], 'dim'); }
        W.label('nd', lbl('Compass needle', 'Compass needle (surfboard)'), [0, -0.55, ZF + 0.3], 'dim');
        if (p === 2) W.labels.nd.on = false;
      };
      S.update = (dt, P) => {
        const sp = P.sp != null ? P.sp : 0.35;
        th += dt * TAU * 0.5 * sp;
        const sg = rev ? -1 : 1;
        let i = [0, 0, 0];
        if (mode === 'one') i = [Math.cos(th), 0, 0];
        else if (mode !== 'off') i = [Math.cos(th), Math.cos(th - sg * TAU / 3), Math.cos(th + sg * TAU / 3)];
        st.set(i);
        const v = vec3(...i), mag = Math.hypot(v[0], v[1]), ang = Math.atan2(v[1], v[0]);
        const f = p === 2 ? field2 : field;
        if (mode === 'one') { f.orient(0); f.amp(i[0]); }
        else if (mode !== 'off') { f.orient(ang / p); f.amp(mag / 1.5); }
        /* needle follows field torque */
        if (p === 1) { const tq = mode === 'off' ? 0 : mag * Math.sin(ang - needle) * 6 - 2.2 * nw; nw += tq * dt; needle += nw * dt; ng.rotation.z = needle; }
        const show = mode === 'arrows';
        arrows.forEach((a, k) => { if (!show) { a.visible = false; return; } const ax = k * TAU / 3; W.setArrow(a, [0, 0, ZF + 0.25], [1.4 * i[k] * Math.cos(ax), 1.4 * i[k] * Math.sin(ax), 0], 0.05); });
        if (show) W.setArrow(res, [0, 0, ZF + 0.3], [1.4 * v[0], 1.4 * v[1], 0]); else res.visible = false;
        const rpm = p === 1 ? 3000 : 1500;
        W.hud(hudRows(mode === 'off' ? [['Current', 'None']] : [['i<sub>L1</sub>', U.f(i[0], 2), Math.abs(i[0])], ['i<sub>L2</sub>', U.f(i[1], 2), Math.abs(i[1])], ['i<sub>L3</sub>', U.f(i[2], 2), Math.abs(i[2])], ['Resultant amplitude', (mode === 'one' ? Math.abs(i[0]) : mag).toFixed(2)], mode === 'one' ? ['Field', 'Pulsating, not rotating'] : ['Synchronous speed (50 Hz)', rpm + ' r/min' + (rev ? ', reversed' : '')]]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     INDUCTION MOTOR
     ===================================================================== */
  M3D.story('im', {
    title: 'Why a squirrel-cage rotor chases the field',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: 'The squirrel-cage rotor', hard: 'The rotor is made of a laminated iron core with <b>bars</b> embedded in it; at both ends <b>end rings</b> short all the bars together. It looks like a squirrel cage. There is no external supply and no brushes on the rotor.', soft: 'The rotor is like a "squirrel cage": a ring of aluminium bars welded at both ends to two rings. It is wired to nothing; it is driven entirely by the rotating field outside "blowing" on it, the way wind drives a sailboat.' },
      { t: 'Start the field turning, hold the rotor still first', hard: 'The stator sets up a rotating field while the rotor is held still (s = 1). The field lines sweep across the bars and induce a large current in them (red: toward you, blue: away from you; brightness shows the magnitude). The current feels a force in the field and produces starting torque. Watch the current pattern in the bars travel round with the field.', soft: 'The wind (the rotating field) blows hard while the sailboat (the rotor) is tied in place. The speed difference between wind and boat is at its largest, so the "wind force" on the sail (the bar current) is at its strongest. Red and blue show the direction of the current.', mis: 'At start-up the current is largest, but the torque is not necessarily largest: most of the rotor current is reactive then.' },
      { t: 'Let go: the rotor speeds up and the slip shrinks', hard: 'Released, the rotor accelerates but never catches up with the field: the closer the speed gets to synchronous, the more slowly the field lines sweep the bars, the smaller the induced current and the smaller the torque. At no load the rotor settles just below synchronous speed. Watch the slip s at the top right.', soft: 'Cast off the rope and the wind pushes the boat faster and faster. But the faster the boat, the smaller the speed difference to the wind and the weaker the push on the sail, so the boat is always a little slower than the wind.', mis: 'At no load an induction machine runs close to synchronous speed, but not equal to it.' },
      { t: 'Add load: slip grows and current grows', ctl: [{ k: 'ML', label: 'Load torque (relative to rated)', min: 0, max: 3, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'Under load the rotor slows, the slip grows, and the bar current and torque grow with it until the electromagnetic torque equals the load torque. At rated load the slip is only a few percent. Once the load exceeds the breakdown torque (about 2.5 times rated here), the torque actually falls and the rotor slows all the way to a stop: <b>stalling (Kippen)</b>.',
        soft: 'The heavier the cargo, the slower the boat, the bigger the difference to the wind and the stronger the push on the sail — just enough to keep it going. Load it too heavily (beyond the maximum push) and the boat is "capsized" and stops.' },
      { t: 'Dragged to synchronous speed: no current, no torque', hard: 'An external force drags the rotor to exactly synchronous speed (s = 0). Rotor and field are at rest relative to each other, the field lines no longer sweep the bars, and there is no current in the bars and hence no torque. That is what "asynchronous" means: there must be slip for there to be torque.', soft: 'If the boat moved exactly as fast as the wind, the sail would feel no wind at all and there would be no push left.' },
      { t: 'Faster than synchronous: it becomes a generator', hard: 'An external force drives the rotor faster than synchronous speed (s &lt; 0). The bars now cut the field lines the other way, the current reverses (the colours swap), and the torque opposes the speed: the machine is braking, converting mechanical power into electrical energy and feeding it back to the grid. Wind turbines and EVs regenerating downhill both run in this state.', soft: 'If the boat is towed faster than the wind, the sail is "blown on from the front" and becomes a brake sail, turning the boat’s momentum into electricity sent back.' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let ths = 0, thr = 0, wr = 0, mode = 'off';
      const ws = TAU * 0.18;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const rot = new T.Group(); W.add(rot);
      const core = new T.Mesh(new T.CylinderGeometry(1.95, 1.95, L - 0.1, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.25, depthWrite: false })); core.rotation.x = PI / 2; rot.add(core);
      const NB = 14, bars = [], bflow = [];
      const ringM = W.mat(0xb8bec7, { metalness: 0.6, roughness: 0.35 });
      [-1, 1].forEach(s => { const r = new T.Mesh(new T.TorusGeometry(1.72, 0.12, 8, 48), ringM); r.position.z = s * (L / 2 + 0.02); rot.add(r); });
      for (let k = 0; k < NB; k++) {
        const a = k * TAU / NB, m = W.mat(0xb8bec7, { metalness: 0.5, roughness: 0.4, emissive: 0x000000 });
        const b = new T.Mesh(new T.BoxGeometry(0.16, 0.16, L + 0.1), m); b.position.set(1.72 * Math.cos(a), 1.72 * Math.sin(a), 0); b.rotation.z = a; rot.add(b); bars.push({ m, a });
        const f = W.flow({ per: 2.6, color: 0xffd166, soft: 0xff8a00, size: 0.045, lines: false, speed: 1.4, parent: rot });
        f.set([[[1.72 * Math.cos(a), 1.72 * Math.sin(a), -L / 2], [1.72 * Math.cos(a), 1.72 * Math.sin(a), L / 2]]]); bflow.push(f);
      }
      const mk = new T.Mesh(new T.BoxGeometry(0.5, 0.18, 0.1), W.mat(0xffcc00)); mk.position.set(1.2, 0, L / 2 + 0.02); rot.add(mk);
      const sK = 0.2, MK = 2.5, kl = s => Math.abs(s) < 1e-6 ? 0 : 2 * MK / (s / sK + sK / s);
      S.step = (i) => {
        mode = ['off', 'locked', 'free', 'load', 'sync', 'gen'][i];
        field.visible(mode !== 'off');
        if (mode === 'locked') { wr = 0; }
        if (mode === 'sync') wr = ws; if (mode === 'gen') wr = ws * 1.12;
        W.label('bar', lbl('Rotor bars', '"Sails": aluminium bars'), [1.95, 0.2, L / 2 + 0.3], 'dim'); W.labels.bar.obj = rot;
        W.label('ring', lbl('End ring (shorting ring)', 'End ring'), [0, -1.72, L / 2 + 0.35], 'dim'); W.labels.ring.obj = rot;
        if (mode !== 'off') W.label('fl', lbl('Rotating field', 'The rotating "wind"'), [0, 2.0, ZF + 0.2], 'fl');
      };
      S.update = (dt, P) => {
        if (mode === 'off') { st.set([0, 0, 0]); bars.forEach((b, k) => { b.m.emissive.set(0); bflow[k].amp(0); }); W.hud(hudRows([['Rotor', 'No external supply']])); thr += 0; rot.rotation.z = thr; return; }
        ths += ws * dt;
        st.set([Math.cos(ths), Math.cos(ths - TAU / 3), Math.cos(ths + TAU / 3)]);
        field.orient(ths); field.amp(1);
        let s = (ws - wr) / ws;
        const ML = mode === 'load' ? (P.ML != null ? P.ML : 1) : mode === 'free' ? 0.05 : 0;
        const M = kl(s);
        if (mode === 'free' || mode === 'load') { const Ml = Math.abs(wr) < 1e-3 && M < ML ? M : ML; wr += (M - Ml) / 6 * dt; if (wr < 0) wr = 0; }
        if (mode === 'sync') wr = ws; if (mode === 'gen') wr = ws * 1.12;
        s = (ws - wr) / ws;
        thr += wr * dt; rot.rotation.z = thr;
        const lag = Math.atan(s / sK) * 0.5, amp = Math.abs(s) < 1e-4 ? 0 : (s / sK) / Math.sqrt(1 + (s / sK) ** 2);
        bars.forEach((b, k) => {
          const ang = b.a + thr, i = amp * Math.cos(ang - ths - lag);
          b.m.emissive.set(i > 0 ? 0xff3030 : 0x3070ff); b.m.emissiveIntensity = Math.min(1, Math.abs(i) * 1.3);
          bflow[k].amp(i * 1.4);
        });
        const Mnow = kl(s);
        const stall = mode === 'load' && wr < ws * 0.02 && ML > MK;
        W.hud(hudRows([['Field speed n<sub>s</sub>', '1500 r/min'], ['Rotor speed n', (1500 * wr / ws).toFixed(0) + ' r/min', wr / ws / 1.2], ['Slip s', (s * 100).toFixed(1) + ' %', Math.abs(s)], ['Torque M / M<sub>N</sub>', U.f(Mnow, 2), Math.abs(Mnow) / 2.6], ['State', stall ? 'Stalling (Kippen)' : s < -0.001 ? 'Generating' : Math.abs(s) < 0.001 ? 'Synchronous: no torque' : s > 0.999 ? 'Locked-rotor start' : 'Motoring']]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     PMSM
     ===================================================================== */
  M3D.story('pm', {
    title: 'The permanent-magnet rotor is led along by the rotating field',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: 'Permanent-magnet rotor: the rotor itself is a magnet', hard: 'Permanent magnets are mounted on the rotor surface, half N (red) and half S (blue). With the stator unpowered, the air gap contains only the rotor’s own field: the field lines leave the rotor’s N pole, return to its S pole through the stator core, and turn with the rotor.', soft: 'The rotor itself is a magnet, and its magnetic "stream" turns with it. This is the "dog" that is going to be led along.' },
      { t: 'The stator’s rotating field pulls the rotor round in sync', hard: 'Three-phase currents in the stator produce a rotating field (gold arrow). The rotor poles (red arrow) are held by it and rotate at exactly the same speed: <b>synchronous</b>. At no load the two arrows almost coincide, and the field lines show the combined air-gap field.', soft: 'The person (the rotating field, gold arrow) walks forward; the dog (the rotor, red arrow) is on a rope and follows at the same pace. With no load, the rope is almost straight.' },
      { t: 'Add load: the load angle δ', ctl: [{ k: 'ML', label: 'Load torque / breakdown torque', min: 0, max: 1.3, step: 0.02, v: 0.5, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'Under load the rotor still turns synchronously, but lags the stator field by an angle <b>δ</b> (the load angle). The electromagnetic torque is M = M<sub>max</sub>·sin δ. The heavier the load, the larger δ; beyond the breakdown torque at δ = 90°, the rotor is thrown off: <b>pole slipping</b> (watch it slip further behind each turn).',
        soft: 'The heavier the dog’s load, the more the rope slopes (load angle δ). At 90° the pull is at its maximum; any heavier and the dog tears free of the rope and falls behind, slipping further back every turn (pole slipping).', mis: 'A synchronous motor keeps its speed under load; what changes is the load angle.' },
      { t: 'dq coordinates: i<sub>q</sub> produces torque', ctl: [{ k: 'iq', label: 'q-axis current i<sub>q</sub>', min: -1, max: 1, step: 0.05, v: 0.7, fmt: v => v.toFixed(2) }],
        hard: 'With field-oriented control, the inverter places the stator current vector (gold) exactly where it wants it, based on the rotor position. Take the rotor magnet axis as the <b>d axis</b> and the perpendicular direction as the <b>q axis</b>: with the current on the q axis, torque per ampere is greatest, M = 1.5·p·ψ<sub>PM</sub>·i<sub>q</sub>. Drag i<sub>q</sub> and the gold arrow stretches along the q axis; make it negative and you are braking.',
        soft: 'Now switch to a "clever dog walker": always pull from straight to the side of the dog (the q axis), wasting none of the effort on "pushing the dog’s nose forward". The harder you pull (the larger i<sub>q</sub>), the heavier the load you can drag.' },
      { t: 'Field weakening: negative i<sub>d</sub> cancels part of the magnet', ctl: [{ k: 'iq', label: 'i<sub>q</sub>', min: 0, max: 1, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }, { k: 'id', label: 'i<sub>d</sub>', min: -1, max: 0, step: 0.05, v: -0.6, fmt: v => v.toFixed(2) }],
        hard: 'Apply a negative d-axis current: this part of the stator field opposes the rotor magnets, the resultant air-gap flux linkage shrinks, and the field lines thin out and dim. The terminal voltage is roughly ω·|ψ|, so the motor can run faster on the same voltage. The price is that i<sub>d</sub> uses up part of the current budget, so less torque is available.',
        soft: 'The dog is running so fast that its own momentum (back EMF) is too much for the person to keep up with. So the person pulls back a little on the rope (negative i<sub>d</sub>), cancelling part of the dog’s momentum, and can keep running faster — just with less cargo to pull.' }
    ],
    build(W, P) {
      const T = W.T, S = {}; let ths = 0, thr = 0, wr = 0, mode = 'mag';
      const ws = TAU * 0.16;
      const st = stator(W, { p: 1 });
      const field = W.field({ p: 1, Rb: 2.18, R1: 2.55, R2: 3.15, n: 6, z: [ZF], color: 0x7cc4ff, soft: 0x2f8fe8, speed: 0.9 });
      const rot = new T.Group(); W.add(rot);
      const core = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, L - 0.1, 48), W.mat(0x5f6772, { transparent: true, opacity: 0.35 })); core.rotation.x = PI / 2; rot.add(core);
      const mN = W.sector(1.7, 1.98, -PI / 2 + 0.08, PI / 2 - 0.08, L - 0.1, 0xd94a4a, 0.9), mS = W.sector(1.7, 1.98, PI / 2 + 0.08, 3 * PI / 2 - 0.08, L - 0.1, 0x3d7be0, 0.9);
      rot.add(mN); rot.add(mS);
      const aR = W.arrow(0xff4a4a), aS = W.arrow(0xffc400), aQ = W.arrow(0x7cfc9a);
      const dq = new T.Group(); rot.add(dq);
      const lineM = new T.LineDashedMaterial({ color: 0xffffff, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.7 });
      [[1, 0], [0, 1]].forEach(d => { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(-2.6 * d[0], -2.6 * d[1], ZF + 0.15), new T.Vector3(2.6 * d[0], 2.6 * d[1], ZF + 0.15)]); const l = new T.Line(g, lineM); l.computeLineDistances(); dq.add(l); });
      const kL = 0.55;
      S.step = (i) => {
        mode = ['mag', 'sync', 'load', 'dq', 'fw'][i];
        if (mode === 'sync' || mode === 'load') { wr = ws; ths = thr; }
        dq.visible = mode === 'dq' || mode === 'fw';
        W.label('N', lbl('N', 'N'), [1.85, 0, L / 2 + 0.25], 'red'); W.labels.N.obj = rot;
        W.label('S', lbl('S', 'S'), [-1.85, 0, L / 2 + 0.25], 'blue'); W.labels.S.obj = rot;
        if (dq.visible) { W.label('d', 'd', [2.8, 0, ZF + 0.15], 'dl'); W.labels.d.obj = rot; W.label('q', 'q', [0, 2.8, ZF + 0.15], 'ql'); W.labels.q.obj = rot; }
      };
      S.update = (dt, P) => {
        let is = [0, 0];  /* stator current vector (stationary frame) normalized, |1| = full */
        let info = [];
        if (mode === 'mag') { thr += 0.25 * dt; st.set([0, 0, 0]); info = [['Stator current', 'None'], ['Air-gap field', 'Only the rotor magnets']]; aS.visible = false; }
        else if (mode === 'sync' || mode === 'load') {
          ths += ws * dt;
          const ML = mode === 'load' ? (P.ML != null ? P.ML : 0.5) : 0;
          const d = ths - thr, M = Math.sin(d);
          wr += (M - ML - 0.9 * (wr - ws)) / 0.8 * dt; thr += wr * dt;
          is = [Math.cos(ths), Math.sin(ths)];
          const delta = ((d % TAU) + TAU) % TAU, dd = delta > PI ? delta - TAU : delta;
          const slip = Math.abs(wr - ws) > 0.05;
          info = [['Stator field speed', 'Synchronous'], ['Rotor', slip ? 'Pole slipping, falling behind!' : 'Synchronous'], ['Load angle δ', slip ? '—' : (dd * 180 / PI).toFixed(0) + '°', Math.abs(dd) / (PI / 2)], ['Torque / breakdown torque', U.f(M, 2), Math.abs(M)]];
          W.setArrow(aS, [0, 0, ZF + 0.3], [2.1 * Math.cos(ths), 2.1 * Math.sin(ths), 0]);
        } else {
          wr = ws; thr += wr * dt;
          const iq = P.iq != null ? P.iq : 0.7, id = mode === 'fw' ? (P.id != null ? P.id : -0.6) : 0;
          is = [id * Math.cos(thr) - iq * Math.sin(thr), id * Math.sin(thr) + iq * Math.cos(thr)];
          const psi = Math.hypot(1 + kL * id, kL * iq);
          info = [['i<sub>d</sub>', U.f(id, 2), Math.abs(id)], ['i<sub>q</sub>', U.f(iq, 2), Math.abs(iq)], ['Torque ∝ ψ<sub>PM</sub>·i<sub>q</sub>', U.f(iq, 2), Math.abs(iq)], ['Air-gap flux linkage |ψ| / ψ<sub>PM</sub>', psi.toFixed(2), psi / 1.2], ['Current amplitude', Math.hypot(id, iq).toFixed(2), Math.hypot(id, iq)]];
          W.setArrow(aS, [0, 0, ZF + 0.3], [2.1 * is[0], 2.1 * is[1], 0], 0.05);
          if (mode === 'fw') W.setArrow(aQ, [0, 0, ZF + 0.32], [2.1 * id * Math.cos(thr), 2.1 * id * Math.sin(thr), 0], 0.05); else aQ.visible = false;
        }
        if (mode !== 'fw') aQ.visible = false;
        rot.rotation.z = thr;
        /* three-phase currents from stator vector */
        const im = Math.hypot(is[0], is[1]), ia = Math.atan2(is[1], is[0]);
        st.set([im * Math.cos(ia), im * Math.cos(ia - TAU / 3), im * Math.cos(ia + TAU / 3)].map(x => x * (mode === 'mag' ? 0 : 1)));
        /* resultant air-gap flux = rotor magnet + kL * stator current */
        const fx = Math.cos(thr) + (mode === 'sync' || mode === 'load' ? 0.35 : kL) * is[0], fy = Math.sin(thr) + (mode === 'sync' || mode === 'load' ? 0.35 : kL) * is[1];
        field.orient(Math.atan2(fy, fx)); field.amp(Math.hypot(fx, fy) / 1.15);
        W.setArrow(aR, [0, 0, ZF + 0.28], [1.7 * Math.cos(thr), 1.7 * Math.sin(thr), 0]);
        W.hud(hudRows(info));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });
})();
