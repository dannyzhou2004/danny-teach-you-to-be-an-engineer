/* ch5 3D: winch (motor + shaft + flywheel + drum + weight / fan) — motion equation, operating point, four quadrants */
(function () {
  const PI = Math.PI, TAU = 2 * PI;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  M3D.story('mech', {
    title: 'Winde: Drehmoment, Drehzahl und die vier Quadranten', cam: { r: 12.5, th: 0.55, ph: 0.28, target: [0, 0.4, 0] },
    steps: [
      { t: 'Zwei Drehmomente an einer Welle', hard: 'Der Motor (links) treibt über eine Welle die Trommel (rechts); an der Trommel hängt über ein Seil die Last. Der rote Bogenpfeil ist das <b>Motordrehmoment M<sub>M</sub></b>, der graue Bogenpfeil das <b>Lastmoment M<sub>L</sub></b>, das die Last über das Seil erzeugt – beide wirken entgegengesetzt. Jetzt sind beide gleich groß (je 15 N·m): Die Differenz ist null, die Welle beschleunigt nicht, die Last bleibt hängen.', soft: 'Stell dir vor, du drehst mit einem Brunnenwindwerk einen Eimer hoch. Deine Handkraft (roter Pfeil) dreht nach oben, das Gewicht des Eimers (grauer Pfeil) zieht nach unten. Sind beide gleich groß, bleibt die Winde stehen.' },
      { t: 'Die Drehmomentdifferenz bestimmt die Beschleunigung', ctl: [{ k: 'MM', label: 'Motordrehmoment M<sub>M</sub>', min: 0, max: 30, step: 0.5, v: 20, fmt: v => v + ' N·m' }],
        hard: 'Zieh am Motordrehmoment. M<sub>M</sub> &gt; M<sub>L</sub>: Der Überschuss beschleunigt die ganze Welle, die Last steigt immer schneller; M<sub>M</sub> &lt; M<sub>L</sub>: Sie wird langsamer und fällt schließlich rückwärts nach unten. Das ist die <b>Bewegungsgleichung J·dω/dt = M<sub>M</sub> − M<sub>L</sub></b>. Bei zu hoher Drehzahl startet die Animation von selbst neu.', soft: 'Ist deine Handkraft größer als das Gewicht des Eimers, dreht sich die Winde immer schneller; ist sie kleiner, wird sie langsamer und dreht schließlich rückwärts.' },
      { t: 'Echter Motor: Je schneller, desto kleiner das Drehmoment', ctl: [{ k: 'U', label: 'Ankerspannung U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: 'Nimm einen echten Gleichstrommotor: Legst du Spannung an, wachsen mit der Drehzahl die Gegenspannung und das Motordrehmoment sinkt. Die Beschleunigung endet also von selbst bei der Drehzahl, bei der M<sub>M</sub> = M<sub>L</sub> gilt: Das ist der <b>Arbeitspunkt</b>. Zieh an der Spannung und beobachte, wie sich der Arbeitspunkt (die stabile Drehzahl) verschiebt.', soft: 'Wer schneller kurbelt, kann weniger Kraft aufbringen. So stellt sich ein, dass deine Kraft genau dem Gewicht des Eimers entspricht – die Drehzahl wird stabil: Dieser Punkt ist der Arbeitspunkt.' },
      { t: 'Ein Schwungrad dazu: Trägheitsmoment J', ctl: [{ k: 'U', label: 'Ankerspannung U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V' }, { k: 'J', label: 'Trägheitsmoment J', min: 1, max: 10, step: 0.5, v: 6, fmt: v => v.toFixed(1) + ' (schematisch)' }],
        hard: 'Setz ein Schwungrad auf die Welle. Der Arbeitspunkt bleibt gleich (stationär zählt nur das Gleichgewicht der Drehmomente), aber von Stillstand bis zum Arbeitspunkt dauert es länger: Bei gleicher Drehmomentdifferenz ist dω/dt umso kleiner, je größer J ist. Nach jeder Änderung von J tippst du oben auf „4“, um neu zu starten, und vergleichst, wie schnell die Beschleunigung abläuft.', soft: 'Leg ein schweres großes Rad auf die Winde. Die Enddrehzahl bleibt gleich, aber es dauert lange, bis sie in Gang kommt, und ebenso lange, bis sie steht.' },
      { t: 'Last ablassen: IV. Quadrant', ctl: [{ k: 'U', label: 'Ankerspannung U', min: -120, max: 0, step: 1, v: -48, fmt: v => v + ' V' }],
        hard: 'Stell die Spannung negativ. Die Last bewegt sich nach unten (Drehzahl negativ), das Motordrehmoment wirkt aber weiter in Richtung „Anheben“ (positiv): Der Motor <b>hält</b> die Last und lässt sie langsam ab, wie ein Generator. Der Energiepfeil links zeigt jetzt rückwärts: Die potenzielle Energie der Last wird als elektrische Energie in die Quelle zurückgespeist. Drehzahl und Drehmoment haben entgegengesetzte Vorzeichen – das ist der <b>IV. Quadrant</b>.', soft: 'Der Eimer geht in den Brunnen, du lässt nicht los, sondern hältst ihn nach oben fest, damit er langsam sinkt. Deine Kraft wirkt weiter nach oben, der Eimer wandert aber nach unten: Jetzt „führt“ der Eimer dich, die Energie fließt rückwärts.' },
      { t: 'Wechsle zum Lüfter: Die Last folgt der Drehzahl', ctl: [{ k: 'U', label: 'Ankerspannung U', min: -220, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: 'Ersetz die Last durch einen Lüfter. Das Lastmoment wächst mit dem Quadrat der Drehzahl (M<sub>L</sub> ∝ n²) und wirkt immer gegen die Drehbewegung: Bei Vorwärtslauf bremst es vorwärts, bei Rückwärtslauf rückwärts. Ein Lüfter kann den Motor also nicht rückwärts mitziehen; es treten nur motorische Betriebszustände im I. und III. Quadranten auf.', soft: 'Mach aus der Winde ein Windrad. Je schneller du kurbelst, desto größer der Luftwiderstand; egal in welche Richtung du drehst, der Wind hält dagegen – von selbst dreht er die Winde nicht zurück.' },
      { t: 'Selbst einstellen: durch alle vier Quadranten', ctl: [{ k: 'U', label: 'Ankerspannung U', min: -220, max: 220, step: 1, v: 120, fmt: v => v + ' V' }, { k: 'ML', label: 'Lastgröße', min: 0, max: 30, step: 0.5, v: 15, fmt: v => v + ' N·m' }, { k: 'fan', label: 'Lasttyp', min: 0, max: 1, step: 1, v: 0, fmt: v => v ? 'Lüfter' : 'Gewicht' }],
        hard: 'Kombiniere Spannung und Last selbst. Für den Quadranten brauchst du nur zwei Vorzeichen: Drehzahl (wohin dreht es?) und Motordrehmoment (wohin zieht es?). Gleiche Vorzeichen: motorisch; entgegengesetzte: generatorisch (Bremsen). Oben rechts siehst du, in welchem Quadranten du gerade bist.', soft: 'Probier selbst: Wann kurbelst du die Winde (motorisch), wann führt dich der Eimer (Bremsen)?' }
    ],
    build(W) {
      const T = W.T, S = {}, Y = 1.2;
      const mat = W.mat;
      W.add(new T.Mesh(new T.BoxGeometry(9.5, 0.2, 3), mat(0x7a8592, { roughness: 0.8 }))).position.set(0, -2.35, 0);
      const src = W.add(new T.Mesh(new T.BoxGeometry(0.9, 1.4, 1.2), mat(0x2e9e5b))); src.position.set(-4.6, Y, 0);
      const motor = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 1.5, 32), mat(0x5577aa, { metalness: 0.4 })); motor.rotation.z = PI / 2; motor.position.set(-2.9, Y, 0); W.add(motor);
      const shaftG = new T.Group(); shaftG.position.set(0, Y, 0); W.add(shaftG);
      const rot = new T.Group(); shaftG.add(rot);
      const sh = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 6.4, 16), mat(0xb0b8c2, { metalness: 0.7, roughness: 0.3 })); sh.rotation.z = PI / 2; sh.position.x = -0.1; rot.add(sh);
      const cap = new T.Mesh(new T.BoxGeometry(0.06, 1.2, 0.18), mat(0xffcc00)); cap.position.x = -3.67; rot.add(cap);
      const fly = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.28, 40), mat(0x8a5a2b, { metalness: 0.5 })); fly.rotation.z = PI / 2; fly.position.x = -1.0; rot.add(fly);
      const flyMk = new T.Mesh(new T.BoxGeometry(0.3, 0.12, 0.9), mat(0xffcc00)); flyMk.position.set(-1.0, 0, 0.6); rot.add(flyMk);
      const drum = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 1.1, 32), mat(0x9aa7b8, { metalness: 0.5 })); drum.rotation.z = PI / 2; drum.position.x = 1.6; rot.add(drum);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6, m = new T.Mesh(new T.BoxGeometry(1.12, 0.06, 0.06), mat(0x333a44)); m.position.set(1.6, 0.5 * Math.cos(a), 0.5 * Math.sin(a)); rot.add(m); }
      const fan = new T.Group(); fan.position.x = 2.6; rot.add(fan);
      for (let k = 0; k < 3; k++) { const bl = new T.Mesh(new T.BoxGeometry(0.08, 1.5, 0.45), mat(0x3d7be0)); bl.position.y = 0.75; const holder = new T.Group(); holder.rotation.x = k * TAU / 3; bl.rotation.y = 0.35; holder.add(bl); fan.add(holder); }
      /* rope + weight (fixed position; rope marks move) */
      const ropeTop = Y, ropeBot = -1.05;
      const rope = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, ropeTop - ropeBot, 8), mat(0xd9c39a)); rope.position.set(1.6, (ropeTop + ropeBot) / 2, 0.5); W.add(rope);
      const marks = []; for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 0.12), mat(0x333a44)); W.add(m); marks.push(m); }
      const weight = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.9), mat(0x4a4f57, { metalness: 0.3 })); weight.position.set(1.6, ropeBot - 0.45, 0.5); W.add(weight);
      const vArrow = W.arrow(0x2fd36b);
      /* curved torque arrows around the shaft axis (x) */
      function curved(col, r, x) {
        const g = new T.Group(); g.position.set(x, Y, 0); W.add(g);
        const arc = 1.3 * PI, tor = new T.TorusGeometry(r, 0.06, 8, 48, arc); tor.rotateY(PI / 2);
        const m = new T.Mesh(tor, new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 })); g.add(m);
        const cone = new T.Mesh(new T.ConeGeometry(0.16, 0.38, 12), m.material); const t = arc;
        cone.position.set(0, r * Math.sin(t), -r * Math.cos(t));
        cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, Math.cos(t), Math.sin(t)).normalize());
        g.add(cone);
        return { g, set(v) { g.visible = Math.abs(v) > 0.3; g.rotation.y = v >= 0 ? PI : 0; const s = 0.75 + Math.min(0.5, Math.abs(v) / 60); g.scale.set(1, s, s); } };
      }
      const aM = curved(0xff4a4a, 1.0, -2.0), aL = curved(0x9aa3ad, 0.85, 2.35);
      const pArrow = W.arrow(0xffcc00);
      let st = 0, w = 0, th = 0, mPos = 0, cfg = {};
      const k = 1.4, R = 1;
      S.step = i => {
        st = i; cfg = [{ mode: 'hold' }, { mode: 'const' }, { mode: 'dc' }, { mode: 'dc', J: true }, { mode: 'dc' }, { mode: 'dc', fan: true }, { mode: 'dc', any: true }][i];
        if (i === 0 || i === 1 || i === 2 || i === 3) w = 0;
        if (i === 4) w = -30;
        fly.visible = flyMk.visible = !!cfg.J;
        W.label('mm', lbl('Motordrehmoment M<sub>M</sub>', 'Deine Handkraft'), [-2.0, Y + 1.35, 0], 'force');
        W.label('ml', lbl('Lastmoment M<sub>L</sub>', 'Widerstand des Eimers / des Windes'), [2.4, Y + 1.25, 0], 'dim');
        W.label('mo', lbl('Motor', 'Person an der Winde'), [-2.9, Y - 1.0, 0.8], 'dim');
        W.label('sr', lbl('Energiequelle', 'Muskelkraft (Energiequelle)'), [-4.6, Y + 1.0, 0], 'dim');
        if (cfg.J) W.label('fl', lbl('Schwungrad (großes J)', 'Schweres großes Rad'), [-1.0, Y - 1.4, 0.8], 'dim');
      };
      S.update = (dt, P) => {
        const fanMode = !!(cfg.fan || (cfg.any && P.fan));
        const ML0 = cfg.any ? (P.ML != null ? P.ML : 15) : 15;
        const J = cfg.J ? (P.J || 6) : 1.2;
        let MM;
        const n = 20, h = dt / n;
        let ML = 0;
        for (let j = 0; j < n; j++) {
          if (cfg.mode === 'hold') MM = 15;
          else if (cfg.mode === 'const') MM = P.MM != null ? P.MM : 20;
          else { const U = P.U != null ? P.U : 150; MM = Math.max(-42, Math.min(42, k * (U - k * w) / R)); }
          ML = fanMode ? 0.0015 * w * Math.abs(w) * (ML0 / 15) : ML0;
          if (cfg.mode === 'hold') { w = 0; break; }
          w += (MM - ML) / J * h;
        }
        if (cfg.mode === 'const' && Math.abs(w) > 160) w = 0;
        th += w / 30 * dt;
        rot.rotation.x = -th;
        fan.visible = fanMode; rope.visible = weight.visible = !fanMode; marks.forEach(m => m.visible = !fanMode);
        mPos += (w / 30) * 0.5 * dt;
        marks.forEach((m, i) => { const yy = ropeTop - ((mPos * 1 + i * (ropeTop - ropeBot) / 6) % (ropeTop - ropeBot) + (ropeTop - ropeBot)) % (ropeTop - ropeBot); m.position.set(1.6, yy, 0.5); });
        W.setArrow(vArrow, [2.25, weight.position.y, 0.5], [0, Math.max(-1.4, Math.min(1.4, w / 80)), 0], 0.06);
        if (fanMode) vArrow.visible = false;
        aM.set(MM); aL.set(-(fanMode ? ML : ML));
        const Pm = MM * w;
        W.setArrow(pArrow, Pm >= 0 ? [-4.1, Y + 0.25, 0.75] : [-3.6, Y + 0.25, 0.75], [Pm >= 0 ? 0.5 : -0.5, 0, 0], 0.05); pArrow.visible = Math.abs(Pm) > 30;
        const nn = w * 60 / TAU, acc = (MM - ML);
        const q = Math.abs(nn) < 3 ? 'Stillstand' : nn > 0 ? (MM >= 0 ? 'I: Vorwärts, motorisch' : 'II: Vorwärts, generatorisch') : (MM <= 0 ? 'III: Rückwärts, motorisch' : 'IV: Rückwärts, generatorisch');
        W.hud(rows([['Motordrehmoment M<sub>M</sub>', MM.toFixed(1) + ' N·m', Math.abs(MM) / 42], ['Lastmoment M<sub>L</sub>', ML.toFixed(1) + ' N·m', Math.abs(ML) / 42], ['M<sub>M</sub> − M<sub>L</sub>', acc.toFixed(1) + ' → ' + (Math.abs(acc) < 0.3 ? 'gleichförmig' : Math.abs(w) < 0.5 ? 'dreht an' : (acc > 0) === (w > 0) ? 'schneller' : 'langsamer')], ['Drehzahl n', nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], ['Quadrant', q], ['Energie', Math.abs(Pm) < 30 ? '—' : Pm > 0 ? 'Quelle → Last' : 'Last → Quelle (Rückspeisung)']]));
      };
      return S;
    }
  });
})();
