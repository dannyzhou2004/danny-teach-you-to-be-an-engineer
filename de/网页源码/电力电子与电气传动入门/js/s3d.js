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
    S.axisLabels = (on) => { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 / p; W.label('ax' + k, ['L1', 'L2', 'L3'][k] + (on === 'axis' ? ' Achse' : ''), [3.7 * Math.cos(a), 3.7 * Math.sin(a), ZF], 'ph' + k); } };
    return S;
  }
  const vec3 = (ia, ib, ic) => { let x = 0, y = 0; [ia, ib, ic].forEach((v, k) => { x += v * Math.cos(k * TAU / 3); y += v * Math.sin(k * TAU / 3); }); return [x, y]; };
  const hudRows = rows => '<table>' + rows.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td>${r[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, r[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';

  /* =====================================================================
     DC MOTOR
     ===================================================================== */
  M3D.story('dc', {
    title: 'So dreht sich ein Gleichstrommotor',
    cam: { r: 13.5, th: 0.55, ph: 0.32 },
    steps: [
      { t: 'Statorfeld: Die Feldlinien laufen vom N-Pol zum S-Pol', cam: { r: 12.5, th: 0.15, ph: 0.15 },
        hard: 'Zwei Pole am Stator: links N, rechts S. Die Feldlinien treten am N-Pol aus, durchqueren den Luftspalt und den Rotor, treten in den S-Pol ein und laufen außen über das Eisenjoch zurück zum N-Pol – ein geschlossener Kreis. Die kleinen Pfeile zeigen die Richtung der Feldlinien; wo sie dichter sind, ist das Feld stärker.',
        soft: 'Denk dir das Magnetfeld als unsichtbaren <b>Wasserstrom</b>: Er „sprudelt“ aus dem N-Pol, durchquert den Hohlraum in der Mitte, fließt in den S-Pol und kehrt außen durch das Eisengehäuse zurück – immer ein geschlossener Kreis. Je dichter die kleinen Wassertropfen fließen, desto größer der „Wasserdruck“ (das Magnetfeld).',
        mis: 'Feldlinien sind keine realen Linien, sondern eine Darstellung von Richtung und Stärke des Feldes; sie „enden“ auch nicht am S-Pol, sondern laufen im Eisen weiter zurück.' },
      { t: 'Eine stromdurchflossene Leitung im Magnetfeld', cam: { r: 9.5, th: 0.05, ph: 0.08 }, ctl: [{ k: 'I', label: 'Leiterstrom I', min: -1, max: 1, step: 0.05, v: 0.8, fmt: v => (v > 0 ? 'zu dir ⊙ ' : v < 0 ? 'von dir weg ⊗ ' : '') + Math.abs(v).toFixed(2) }],
        hard: 'In die Mitte kommt eine Leitung, deren Strom zu dir zeigt (⊙). Die Leitung erzeugt um sich herum konzentrische Kreise, die sich mit dem Statorfeld überlagern: Oben wirken beide entgegengesetzt und das Feld wird dünner, unten gleichsinnig und dichter. Die Feldlinien wirken wie gespannte Gummibänder und drücken die Leitung von der dichten zur dünnen Seite: <b>F = B·I·l</b>, die Richtung folgt der Linke-Hand-Regel (oder F = I·l × B). Zieh den Strom in die Gegenrichtung, kehrt sich auch die Kraft um.',
        soft: 'Sobald Strom durch die Leitung fließt, entsteht um sie herum ein kleiner <b>Wirbel</b>. Auf der Seite, wo der Wirbel mit dem großen Wasserstrom gleichsinnig läuft (hier unten), strömt das Wasser schneller und dichter; auf der Gegenseite (oben) wird es langsamer. Die dichte Seite drückt die Leitung zur lockeren Seite: Die Leitung wird nach oben gedrückt. Kehrst du den Strom um, dreht sich der Wirbel andersherum und die Kraft wirkt ebenfalls verkehrt.',
        mis: 'Die Kraft zeigt weder in Richtung der Feldlinien noch in Richtung des Stroms, sondern senkrecht zu beiden.' },
      { t: 'Eine Spule: Sie schwingt nur hin und her', cam: { r: 12, th: 0.45, ph: 0.3 },
        hard: 'Bieg die Leitung zu einer Spule: Die Ströme in den beiden Seiten laufen entgegengesetzt, die Kräfte wirken entgegengesetzt und bilden ein Kräftepaar – die Spule dreht sich. Sobald sie aber über die senkrechte Lage hinaus ist, bleibt die Kraftrichtung gleich, der Hebelarm dreht sich um, und das Drehmoment zieht sie zurück. Ohne Kommutierung schwingt die Spule nur um die senkrechte Lage hin und her und bleibt dort stehen. Drehmoment τ ∝ cos θ.',
        soft: 'Die eine Seite wird nach oben gedrückt, die andere nach unten – wie zwei Hände, die die Spule drehen. Doch nach dem Drehen drücken beide Hände weiter in die alte Richtung und drehen sie zurück; die Spule schwingt hin und her und bleibt in der Mitte stehen. Wie beim Radfahren, wenn du die Pedale nur in eine Richtung trittst: Am tiefsten Punkt geht es nicht weiter.',
        mis: 'Die Spule bleibt genau dort stehen, wo die Kraft am größten und der Hebelarm null ist – nicht, weil „keine Kraft“ da wäre.' },
      { t: 'Kommutator: Jede halbe Umdrehung kehrt sich der Strom um', cam: { r: 11.5, th: 0.95, ph: 0.35 },
        hard: 'Hinter der Spule sitzen ein <b>Kommutator</b> (zwei Kupfersegmente) und ein Paar fester <b>Bürsten</b>. Nach jeder halben Umdrehung tauschen die Segmente den Kontakt mit den Bürsten, und die Stromrichtung in der Spule kehrt sich um. Dadurch fließt in den Leitern am N-Pol immer der Strom in dieselbe Richtung, und das Drehmoment zeigt stets gleichsinnig: τ ∝ |cos θ| – die Spule dreht sich immer weiter. Beobachte die gelben Stromteilchen in der Spule: Sie kehren nach jeder halben Umdrehung die Richtung.',
        soft: 'Der Kommutator ist ein Schalter, der sich selbst „umstellt“: Nach jeder halben Umdrehung dreht er die Stromrichtung um. So treten abwechselnd die beiden „Beine“ zu, und die Pedale drehen sich immer in dieselbe Richtung. Die gelben Punkte sind der Strom – sie laufen nach jeder halben Umdrehung rückwärts.',
        mis: 'Der Kommutator ändert nur die Stromrichtung in der Spule; aus der Quelle kommt weiterhin Gleichstrom.' },
      { t: 'Mehrere Spulen: Das Drehmoment wird gleichmäßiger', cam: { r: 11.5, th: 0.7, ph: 0.35 },
        hard: 'Mit nur einer Spule schwankt das Drehmoment stark zwischen 0 und dem Höchstwert. Ein echter Anker hat viele Spulen, gleichmäßig über den Rotor verteilt, die jeweils über andere Segmente des Kommutators versorgt werden; das resultierende Drehmoment ist fast konstant. Oben rechts siehst du, wie die Drehmomentwelligkeit von 100 % auf etwa 8 % sinkt.',
        soft: 'Einer allein tritt ungleichmäßig in die Pedale; vier treten abwechselnd auf derselben Welle – irgendwer tritt immer, und das Rad läuft ruhig.',
        mis: 'Mehr Spulen heißt größeres Gesamtdrehmoment vor allem, weil es mehr Leiter gibt; „gleichmäßig“ wird es, weil sie in der Drehung versetzt sind.' },
      { t: 'Gegenspannung: Je schneller, desto kleiner der Strom', cam: { r: 12, th: 0.6, ph: 0.3 },
        hard: 'Sobald sich der Anker dreht, schneiden die Leiter die Feldlinien und in der Spule wird eine Spannung <b>E = kΦ·ω</b> induziert, entgegengesetzt zur angelegten Spannung. Ankerstrom I = (U − E)/R: Beim Anlauf ist E = 0 und der Strom am größten; je höher die Drehzahl, desto größer E und desto kleiner Strom und Drehmoment, bis Drehmoment, Reibung und Last im Gleichgewicht sind. Beobachte die Anzeige oben rechts und die gelben Stromteilchen, die immer langsamer fließen.',
        soft: 'Je schneller du strampelst, desto stärker drückt dich das Pedal zurück (Gegenspannung). Beim Anfahren ist das Pedal leicht, ein Tritt bringt viel Kraft; je schneller du fährst, desto weniger „Trittkraft“ kommt hinein, bis deine Kraft gerade den Widerstand ausgleicht und die Drehzahl stabil bleibt.',
        mis: 'Die Gegenspannung ist nichts Schlechtes: Sie begrenzt den Strom von selbst und wandelt elektrische in mechanische Energie (P = E·I).' },
      { t: 'Selbst einstellen: Spannung, Last, Fluss', cam: { r: 13, th: 0.55, ph: 0.32 },
        ctl: [{ k: 'U', label: 'Ankerspannung U', min: 0, max: 220, step: 1, v: 220, fmt: v => v + ' V' }, { k: 'ML', label: 'Lastmoment M<sub>L</sub>', min: 0, max: 30, step: 0.5, v: 10, fmt: v => v + ' N·m' }, { k: 'phi', label: 'Magnetischer Fluss Φ/Φ<sub>N</sub>', min: 0.4, max: 1, step: 0.01, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'Das ist der Motor aus Kapitel 6 (U<sub>N</sub> = 220 V, R<sub>A</sub> = 1 Ω, kΦ<sub>N</sub> = 1.4 V·s). Spannung senken: Drehzahl sinkt; Last erhöhen: Strom steigt, Drehzahl sinkt etwas; Fluss verringern: Die Feldlinien werden dünner (sieh dir den Stator an), die Drehzahl steigt dagegen, und bei gleicher Last fließt mehr Strom. Damit du es gut siehst, ist die Drehung in der Animation etwa 40-mal langsamer als die echte Drehzahl.',
        soft: 'Spannung ist, wie „voll“ die Batterie ist, Last ist, wie steil der Berg ist, und der Fluss ist der Gang: Werden die Feldlinien dünner (hoher Gang), dreht sich der Motor schneller, aber am selben Berg braucht er mehr Kraft (Strom). Die Drehzahl in der Animation ist etwa 40-mal langsamer als in Wirklichkeit.' }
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
        W.label('N', lbl('N-Pol', 'N-Pol (Wasseraustritt)'), [-2.6, 0, ZF + 0.1], 'red');
        W.label('S', lbl('S-Pol', 'S-Pol (Wassereintritt)'), [2.6, 0, ZF + 0.1], 'blue');
        if (i === 0) { W.label('B', lbl('Feldlinie B', 'Magnetischer „Wasserstrom“'), [0, 1.2, ZF + 0.1], 'fl'); W.label('yk', lbl('Eisenjoch (Magnetkreis)', 'Eisengehäuse: das Rohr, durch das das Wasser zurückfließt'), [0, 3.35, ZF + 0.1], 'dim'); }
        if (i === 1) { W.label('w', lbl('Leiter ⊙', 'Leiter (Strom zu dir)'), [0.55, -0.35, ZF + 0.1], 'cur'); W.label('F', lbl('Kraft F', 'Schub'), [0.25, 1.25, ZF + 0.1], 'force'); W.label('d', lbl('dicht: gleichsinnig überlagert', 'gedrängt: Wasser strömt schneller'), [-1.1, -1.05, ZF + 0.1], 'dim'); W.label('u', lbl('dünn: entgegengesetzt aufgehoben', 'locker: Wasser strömt langsamer'), [-1.1, 1.05, ZF + 0.1], 'dim'); }
        if (i >= 3) W.label('cm', lbl('Kommutator + Bürsten', 'automatischer Umpolschalter'), [0, -0.9, -L / 2 - 0.6], 'dim');
        if (i >= 2) W.label('ar', lbl('Ankerspule', 'Spule'), [0, 1.9, L / 2 + 0.5], 'dim');
      };
      S.update = (dt, P) => {
        if (wire.visible) {
          const I = P.I != null ? P.I : 0.8;
          if (I !== lastI) { traceWire(I); lastI = I; traced.skin(W.mode); }
          wflow.amp(I * 1.2); W.setArrow(fA, [0, 0, ZF + 0.05], [0, 1.3 * I, 0], 0.05);
          W.hud(hudRows([['Strom I', U.f(I, 2)], ['Kraft F = B·I·l', (I > 0 ? 'nach oben ' : I < 0 ? 'nach unten ' : '') + Math.abs(I).toFixed(2)]]));
          return;
        }
        if (!arm.visible) { field.amp(1); W.hud(''); return; }
        let tau = 0, cur = [];
        if (!st.emf) {
          for (let k = 0; k < st.n; k++) { const th = st.th + k * PI / 4, c = Math.cos(th); const sgn = st.comm ? Math.sign(c) || 1 : 1; cur.push(sgn); tau += 1.0 * sgn * c; }
          const J = st.n > 1 ? 0.55 * st.n : 0.55, damp = st.comm ? 0.45 * st.n : 0.25;
          st.w += (tau * 1.0 - damp * st.w) / J * dt * 1.0; st.th += st.w * dt;
          const rip = st.n === 1 && st.comm ? 100 : st.n > 1 ? 8 : null;
          W.hud(hudRows([['Drehmoment τ', tau.toFixed(2), Math.abs(tau) / (st.n > 1 ? 3 : 1.1)], ['Drehzahl', (st.w * 60 / TAU).toFixed(1) + ' r/min (Animation)'], st.comm ? ['Drehmomentwelligkeit', rip + ' %'] : ['Kommutator', 'keiner']]));
          field.amp(1);
        } else {
          const U_ = P.U != null ? P.U : 220, ML = P.ML != null ? P.ML : 10, phi = P.phi != null ? P.phi : 1, k = 1.4 * phi, R = 1, Jr = 2.9;
          st.wr = st.wr || 0; if (st.w === 0) st.wr = 0;
          const E = k * st.wr, I = (U_ - E) / R, M = k * I, Ml = Math.abs(st.wr) < 0.5 && Math.abs(M) < ML ? M : ML * Math.sign(st.wr || M || 1);
          st.wr += (M - Ml - 0.01 * st.wr) / Jr * dt; if (st.wr < 0 && U_ >= 0 && M < ML) st.wr = Math.max(st.wr, 0);
          st.w = st.wr / 40 + 1e-9; st.th += st.w * dt;
          for (let k2 = 0; k2 < st.n; k2++) cur.push(Math.sign(Math.cos(st.th + k2 * PI / 4)) * I / 15);
          field.amp(phi);
          W.hud(hudRows([['Spannung U', U_.toFixed(0) + ' V', U_ / 220], ['Gegenspannung E', E.toFixed(0) + ' V', E / 220], ['Strom I', I.toFixed(1) + ' A', Math.abs(I) / 30], ['Drehzahl n', (st.wr * 60 / TAU).toFixed(0) + ' r/min', st.wr * 60 / TAU / 3000], ['Drehmoment M', M.toFixed(1) + ' N·m', Math.abs(M) / 40]]));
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
    title: 'Wie drei Spulen ein Drehfeld bilden',
    cam: { r: 13, th: 0.45, ph: 0.35 },
    steps: [
      { t: 'Dreiphasige Wicklung am Stator', hard: 'Im Statorblechpaket (halbdurchsichtiges Grau) stecken drei Spulengruppen L1, L2, L3 (braun, schwarz, grau – deutsche Aderfarben), im Raum um 120° versetzt. Jede Spule hat zwei Seiten: Auf der einen fließt der Strom hinaus, auf der anderen hinein; an den Enden sind sie mit Bögen verbunden. Noch ist kein Strom angeschlossen.', soft: 'Der äußere Ring ist das „Gehäuse“ des Motors (der Stator); darin stecken drei Spulengruppen – wie drei Zuschauerreihen in drei Stadionblöcken, jede um ein Drittel des Kreises versetzt.' },
      { t: 'Nur L1 an Wechselstrom: Das Feld „atmet“', ctl: [{ k: 'sp', label: 'Tempo', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Nur L1 wird mit 50 Hz Wechselstrom gespeist (Animation verlangsamt). Die Feldlinien bleiben entlang der Achse von L1, nur Stärke und Richtung wechseln mit dem Strom: Das heißt <b>Wechselfeld</b>. Die kleine Nadel in der Mitte wird nur hin und her gezerrt und kommt nicht zum Drehen.',
        soft: 'Nur eine Zuschauerreihe steht auf und setzt sich wieder. Die „Welle“ hebt und senkt sich nur am selben Ort und läuft nicht durchs Stadion. Die kleine Nadel wird hin und her gezogen – sie dreht sich einfach nicht.', mis: 'Ein Wechselfeld lässt sich als Summe zweier gleich großer, gegenläufig rotierender Felder auffassen; deshalb hat eine Einphasenmaschine kein Anlaufmoment.' },
      { t: 'Alle drei Phasen an: Das Feld beginnt zu wandern', ctl: [{ k: 'sp', label: 'Tempo', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Drei um 120° versetzte Ströme fließen durch die drei Spulengruppen. Jede einzelne erzeugt für sich nur ein Wechselfeld, doch in der Summe bleibt die Form der Feldlinien gleich und dreht sich gleichförmig um die Achse: das <b>Drehfeld</b>, mit 1,5-mal der Amplitude einer einzelnen Phase. Die kleine Nadel wird mitgezogen.',
        soft: 'Die drei Zuschauerreihen stehen nacheinander auf: erst die erste, dann die zweite, dann die dritte. Niemand verlässt seinen Platz, aber die „La-Ola-Welle“ läuft jetzt im Kreis! Die kleine Nadel surft auf der Welle und wird mitgenommen.', mis: 'Die Statorspulen bewegen sich keinen Millimeter; es dreht sich die Verteilung des Feldes.' },
      { t: 'Drei Pfeile summieren sich zu einem', ctl: [{ k: 'sp', label: 'Tempo', min: 0.05, max: 1, step: 0.05, v: 0.2, fmt: v => v.toFixed(2) }],
        hard: 'Die farbigen Pfeile sind die Durchflutungen der einzelnen Phasen; sie strecken und verkürzen sich entlang ihrer Achsen. Der rote Pfeil ist ihre Summe. Addiert man die drei pendelnden Pfeile, bleibt ein Pfeil konstanter Länge, der gleichförmig rotiert: Das ist die anschauliche Bedeutung der Clarke-Transformation weiter unten in diesem Kapitel und der Raumzeiger aus Kapitel 4.',
        soft: 'Die drei farbigen Pfeile sind die „Stehhöhe“ der drei Zuschauerreihen, der rote Pfeil ist die Position der La-Ola-Welle. Jeder farbige Pfeil wird nur länger und kürzer; summiert ergibt sich ein roter Pfeil, der Runde um Runde wandert.' },
      { t: 'Zwei Phasen tauschen: Es läuft rückwärts', ctl: [{ k: 'sp', label: 'Tempo', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Tauschst du die Ströme von L2 und L3 (Phasenfolge L1–L3–L2), dreht sich das Feld rückwärts. In der Praxis musst du für die Drehrichtungsumkehr nur zwei beliebige Zuleitungen tauschen.',
        soft: 'Lass die Zuschauer in umgekehrter Reihenfolge aufstehen, und die Welle läuft rückwärts. Für die Drehrichtungsumkehr tauschst du also einfach zwei Drähte.' },
      { t: 'Vierpoliger Motor: Das Feld läuft halb so schnell', ctl: [{ k: 'sp', label: 'Tempo', min: 0.05, max: 1, step: 0.05, v: 0.35, fmt: v => v.toFixed(2) }],
        hard: 'Jede Phase hat zwei Spulengruppen (zusammen 12 Seiten); das Feld wird vierpolig: N–S–N–S. Bei einer Periode des Stroms dreht sich das Feld nur eine halbe Umdrehung: <b>n<sub>s</sub> = 60·f/p</b>; bei 50 Hz sind das 3000 r/min bei zwei Polen und 1500 r/min bei vier Polen.',
        soft: 'Im Stadion laufen zwei La-Ola-Wellen gleichzeitig (vier Pole). Der Rhythmus des Aufstehens bleibt gleich, aber jede Welle läuft nur eine halbe Runde, bis die nächste „anschließt“ – deshalb sieht es aus, als wäre sie halb so schnell.' }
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
        if (i === 0) { W.label('st', lbl('Statorblechpaket', 'Stator (Gehäuse)'), [0, 3.5, ZF], 'dim'); }
        W.label('nd', lbl('Kompassnadel', 'Kompassnadel (Surfbrett)'), [0, -0.55, ZF + 0.3], 'dim');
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
        W.hud(hudRows(mode === 'off' ? [['Strom', 'keiner']] : [['i<sub>L1</sub>', U.f(i[0], 2), Math.abs(i[0])], ['i<sub>L2</sub>', U.f(i[1], 2), Math.abs(i[1])], ['i<sub>L3</sub>', U.f(i[2], 2), Math.abs(i[2])], ['Resultierende Amplitude', (mode === 'one' ? Math.abs(i[0]) : mag).toFixed(2)], mode === 'one' ? ['Magnetfeld', 'pulsierend, steht'] : ['Synchrondrehzahl (50 Hz)', rpm + ' r/min' + (rev ? ', rückwärts' : '')]]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     INDUCTION MOTOR
     ===================================================================== */
  M3D.story('im', {
    title: 'Warum der Käfigläufer dem Feld nachläuft',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: 'Käfigläufer', hard: 'Der Rotor besteht aus einem Blechpaket und den darin eingebetteten <b>Läuferstäben</b>; an beiden Enden sind alle Stäbe durch <b>Kurzschlussringe</b> verbunden – er sieht aus wie ein Eichhörnchenkäfig. Der Rotor hat keine externe Stromversorgung und keine Bürsten.', soft: 'Der Rotor ist wie ein „Eichhörnchenkäfig“: ein Kranz Aluminiumstäbe, an beiden Enden an zwei Ringe geschweißt. Er ist an keine Leitung angeschlossen und wird allein vom Drehfeld da draußen „angepustet“ – wie ein Segelboot vom Wind.' },
      { t: 'Das Feld dreht sich – erst mal den Rotor festhalten', hard: 'Der Stator erzeugt ein Drehfeld, der Rotor ist blockiert (s = 1). Die Feldlinien fegen über die Läuferstäbe und induzieren dort kräftige Ströme (rot: zu dir, blau: von dir weg; die Helligkeit zeigt die Stärke). Die Ströme erfahren im Feld eine Kraft und erzeugen ein Anlaufmoment. Beobachte, wie die Stromverteilung in den Stäben mit dem Feld mitläuft.', soft: 'Der Wind (das Drehfeld) bläst kräftig, das Segelboot (der Rotor) ist festgebunden. Die Geschwindigkeitsdifferenz zwischen Wind und Boot ist am größten, der „Winddruck“ im Segel (der Stäbchenstrom) am stärksten. Rot und Blau zeigen die Stromrichtung.', mis: 'Beim Anlauf ist der Strom am größten, das Drehmoment aber nicht unbedingt: Der Läuferstrom ist dann größtenteils blind.' },
      { t: 'Loslassen: Der Rotor beschleunigt, der Schlupf wird kleiner', hard: 'Nach dem Loslassen dreht der Rotor schneller, holt das Feld aber nie ein: Je näher die Drehzahl an der Synchrondrehzahl liegt, desto langsamer fegen die Feldlinien über die Stäbe, desto kleiner der induzierte Strom und das Drehmoment. Leer läuft der Rotor knapp unter der Synchrondrehzahl. Sieh dir den Schlupf s oben rechts an.', soft: 'Löst du das Tau, schiebt der Wind das Boot immer schneller an. Je schneller das Boot, desto kleiner der Unterschied zum Wind, desto schwächer der Winddruck im Segel – das Boot bleibt immer ein kleines bisschen langsamer als der Wind.', mis: 'Die Leerlaufdrehzahl der Asynchronmaschine liegt nahe, aber nicht genau bei der Synchrondrehzahl.' },
      { t: 'Last aufschalten: Schlupf und Strom steigen', ctl: [{ k: 'ML', label: 'Lastmoment (relativ zum Nennmoment)', min: 0, max: 3, step: 0.05, v: 1, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'Mit Last wird der Rotor langsamer, der Schlupf größer, Stäbchenstrom und Drehmoment steigen, bis das elektromagnetische Drehmoment gleich dem Lastmoment ist. Bei Nennlast beträgt der Schlupf nur wenige Prozent. Überschreitet die Last das Kippmoment (hier etwa das 2,5-Fache des Nennmoments), sinkt das Drehmoment wieder, und der Rotor wird bis zum Stillstand langsamer: <b>Kippen</b>.',
        soft: 'Je schwerer das Boot beladen ist, desto langsamer wird es, desto größer der Unterschied zum Wind und desto stärker die Kraft im Segel – gerade genug, um die Last zu ziehen. Wird es zu schwer (mehr als der größte Schub), „kippt“ das Boot und bleibt stehen.' },
      { t: 'Bis zur Synchrondrehzahl ziehen: Kein Strom, kein Drehmoment', hard: 'Zwingt man den Rotor von außen genau auf Synchrondrehzahl (s = 0), stehen Rotor und Feld relativ zueinander still. Die Feldlinien fegen nicht mehr über die Stäbe, es fließt kein Strom und es gibt kein Drehmoment. Das steckt im Wort „asynchron“: Ohne Schlupf kein Drehmoment.', soft: 'Wäre das Boot genauso schnell wie der Wind, spürte das Segel keinen Wind und es gäbe keinen Schub.' },
      { t: 'Schneller als synchron: Es wird zum Generator', hard: 'Zwingt man den Rotor von außen über die Synchrondrehzahl (s &lt; 0), schneiden die Stäbe die Feldlinien in umgekehrter Richtung, die Stromrichtung kehrt sich um (die Farben tauschen), und das Drehmoment wirkt gegen die Drehzahl: Die Maschine bremst und speist mechanische Leistung als elektrische Energie ins Netz zurück. Windkraftanlagen und Elektrofahrzeuge im Gefälle-Rekuperationsbetrieb sind in diesem Zustand.', soft: 'Wird das Boot schneller als der Wind gezogen, bläst der Wind „von hinten“ ins Segel; es wird zum Bremsschirm, der den Schwung des Bootes in Strom umwandelt und zurückspeist.' }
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
        W.label('bar', lbl('Läuferstab', '„Segel“: Aluminiumstab'), [1.95, 0.2, L / 2 + 0.3], 'dim'); W.labels.bar.obj = rot;
        W.label('ring', lbl('Kurzschlussring', 'Endring'), [0, -1.72, L / 2 + 0.35], 'dim'); W.labels.ring.obj = rot;
        if (mode !== 'off') W.label('fl', lbl('Drehfeld', 'Der rotierende „Wind“'), [0, 2.0, ZF + 0.2], 'fl');
      };
      S.update = (dt, P) => {
        if (mode === 'off') { st.set([0, 0, 0]); bars.forEach((b, k) => { b.m.emissive.set(0); bflow[k].amp(0); }); W.hud(hudRows([['Rotor', 'ohne externe Stromquelle']])); thr += 0; rot.rotation.z = thr; return; }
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
        W.hud(hudRows([['Felldrehzahl n<sub>s</sub>', '1500 r/min'], ['Rotordrehzahl n', (1500 * wr / ws).toFixed(0) + ' r/min', wr / ws / 1.2], ['Schlupf s', (s * 100).toFixed(1) + ' %', Math.abs(s)], ['Drehmoment M / M<sub>N</sub>', U.f(Mnow, 2), Math.abs(Mnow) / 2.6], ['Zustand', stall ? 'Kippen (Stillstand)' : s < -0.001 ? 'Generatorisch' : Math.abs(s) < 0.001 ? 'Synchron: kein Drehmoment' : s > 0.999 ? 'Blockierter Anlauf' : 'Motorisch']]));
      };
      S.skin = m => st.skin(m);
      return S;
    }
  });

  /* =====================================================================
     PMSM
     ===================================================================== */
  M3D.story('pm', {
    title: 'Ein permanenterregter Rotor lässt sich vom Drehfeld mitziehen',
    cam: { r: 13, th: 0.5, ph: 0.35 },
    steps: [
      { t: 'Permanentmagnetrotor: Der Rotor ist selbst ein Magnet', hard: 'Auf der Rotoroberfläche sitzen Permanentmagnete, halb N (rot) und halb S (blau). Solange der Stator stromlos ist, gibt es im Luftspalt nur das Feld des Rotors; die Feldlinien treten am N-Pol des Rotors aus, laufen durch das Statorblechpaket zurück zum S-Pol und drehen sich mit dem Rotor.', soft: 'Der Rotor ist selbst ein Magnet; sein magnetischer „Wasserstrom“ dreht sich mit ihm. Das ist der „Hund“, der an der Leine mitgezogen werden soll.' },
      { t: 'Das Stator-Drehfeld zieht den Rotor synchron mit', hard: 'Der Stator wird mit Drehstrom gespeist und erzeugt ein Drehfeld (goldener Pfeil). Der Rotorpol (roter Pfeil) hängt daran und dreht mit exakt derselben Drehzahl: <b>synchron</b>. Leer liegen beide Pfeile fast übereinander; die Feldlinien zeigen das resultierende Luftspaltfeld.', soft: 'Der Mensch (das Drehfeld, goldener Pfeil) geht voran, der Hund (der Rotor, roter Pfeil) hängt an der Leine und läuft genauso schnell mit. Ohne Last ist die Leine fast gerade.' },
      { t: 'Last aufschalten: Der Polradwinkel δ', ctl: [{ k: 'ML', label: 'Lastmoment / Kippmoment', min: 0, max: 1.3, step: 0.02, v: 0.5, fmt: v => (v * 100).toFixed(0) + ' %' }],
        hard: 'Mit Last dreht sich der Rotor weiter synchron, bleibt aber um den Winkel <b>δ</b> (Polradwinkel) hinter dem Statorfeld zurück. Das elektromagnetische Drehmoment ist M = M<sub>max</sub>·sin δ. Je größer die Last, desto größer δ; über das Kippmoment bei δ = 90° hinaus wird der Rotor abgeworfen: <b>Außertrittfallen</b> (sieh zu, wie er Runde um Runde abrutscht).',
        soft: 'Je schwerer die Last, die der Hund zieht, desto schräger wird die Leine (Polradwinkel δ). Bei 90° ist die Zugkraft am größten; wird die Last noch schwerer, reißt sich der Hund los, bleibt zurück und wird Runde um Runde abgehängt (Außertrittfallen).', mis: 'Bei der Synchronmaschine bleibt die Drehzahl unter Last gleich; es ändert sich der Polradwinkel.' },
      { t: 'dq-Koordinaten: i<sub>q</sub> macht das Drehmoment', ctl: [{ k: 'iq', label: 'Querstrom i<sub>q</sub>', min: -1, max: 1, step: 0.05, v: 0.7, fmt: v => v.toFixed(2) }],
        hard: 'Bei der feldorientierten Regelung setzt der Wechselrichter den Statorstromvektor (golden) anhand der Rotorposition direkt dorthin, wo er ihn haben will. Die Rotorachse ist die <b>d-Achse</b>, senkrecht dazu die <b>q-Achse</b>: Liegt der Strom auf der q-Achse, gibt es das größte Drehmoment pro Ampere, M = 1.5·p·ψ<sub>PM</sub>·i<sub>q</sub>. Zieh an i<sub>q</sub>: Der goldene Pfeil wird länger oder kürzer entlang der q-Achse; negativ heißt Bremsen.',
        soft: 'Jetzt kommt der „clevere Hundeführer“: Er zieht immer genau von der Seite (q-Achse) und verschwendet keine Kraft damit, „dem Hund vor die Nase zu schieben“. Je kräftiger du ziehst (größeres i<sub>q</sub>), desto schwerer die Last.' },
      { t: 'Feldschwächung: Negatives i<sub>d</sub> hebt einen Teil des Magnets auf', ctl: [{ k: 'iq', label: 'i<sub>q</sub>', min: 0, max: 1, step: 0.05, v: 0.5, fmt: v => v.toFixed(2) }, { k: 'id', label: 'i<sub>d</sub>', min: -1, max: 0, step: 0.05, v: -0.6, fmt: v => v.toFixed(2) }],
        hard: 'Gib einen negativen d-Achsen-Strom vor: Dieser Teil des Statorfelds wirkt dem Rotormagneten <b>entgegen</b>, die resultierende Luftspalt-Flussverkettung wird kleiner, die Feldlinien dünner und dunkler. Die Klemmenspannung ist etwa ω·|ψ|; so dreht der Motor bei gleicher Spannung schneller. Der Preis: i<sub>d</sub> verbraucht einen Teil des Strombudgets, das mögliche Drehmoment sinkt.',
        soft: 'Der Hund läuft zu schnell, sein eigener Schwung (die Gegenspannung) ist zu groß, der Mensch kommt mit seiner Kraft nicht mehr mit. Also zieht er ein bisschen an der Leine zurück (negatives i<sub>d</sub>), nimmt dem Hund einen Teil seines Schwungs und kann weiter schneller mitlaufen – nur die tragbare Last wird kleiner.' }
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
        if (mode === 'mag') { thr += 0.25 * dt; st.set([0, 0, 0]); info = [['Statorstrom', 'keiner'], ['Luftspaltfeld', 'nur der Rotormagnet']]; aS.visible = false; }
        else if (mode === 'sync' || mode === 'load') {
          ths += ws * dt;
          const ML = mode === 'load' ? (P.ML != null ? P.ML : 0.5) : 0;
          const d = ths - thr, M = Math.sin(d);
          wr += (M - ML - 0.9 * (wr - ws)) / 0.8 * dt; thr += wr * dt;
          is = [Math.cos(ths), Math.sin(ths)];
          const delta = ((d % TAU) + TAU) % TAU, dd = delta > PI ? delta - TAU : delta;
          const slip = Math.abs(wr - ws) > 0.05;
          info = [['Drehzahl des Statorfelds', 'synchron'], ['Rotor', slip ? 'Außertrittfallen, rutscht ab!' : 'synchron'], ['Polradwinkel δ', slip ? '—' : (dd * 180 / PI).toFixed(0) + '°', Math.abs(dd) / (PI / 2)], ['Drehmoment / Kippmoment', U.f(M, 2), Math.abs(M)]];
          W.setArrow(aS, [0, 0, ZF + 0.3], [2.1 * Math.cos(ths), 2.1 * Math.sin(ths), 0]);
        } else {
          wr = ws; thr += wr * dt;
          const iq = P.iq != null ? P.iq : 0.7, id = mode === 'fw' ? (P.id != null ? P.id : -0.6) : 0;
          is = [id * Math.cos(thr) - iq * Math.sin(thr), id * Math.sin(thr) + iq * Math.cos(thr)];
          const psi = Math.hypot(1 + kL * id, kL * iq);
          info = [['i<sub>d</sub>', U.f(id, 2), Math.abs(id)], ['i<sub>q</sub>', U.f(iq, 2), Math.abs(iq)], ['Drehmoment ∝ ψ<sub>PM</sub>·i<sub>q</sub>', U.f(iq, 2), Math.abs(iq)], ['Luftspalt-Flussverkettung |ψ| / ψ<sub>PM</sub>', psi.toFixed(2), psi / 1.2], ['Stromamplitude', Math.hypot(id, iq).toFixed(2), Math.hypot(id, iq)]];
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
