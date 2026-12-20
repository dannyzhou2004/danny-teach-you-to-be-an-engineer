/* ch5 3D: winch (motor + shaft + flywheel + drum + weight / fan) — motion equation, operating point, four quadrants */
(function () {
  const PI = Math.PI, TAU = 2 * PI;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  M3D.story('mech', {
    title: 'The winch: torque, speed and the four quadrants', cam: { r: 12.5, th: 0.55, ph: 0.28, target: [0, 0.4, 0] },
    steps: [
      { t: 'Two torques on one shaft', hard: 'The motor (left) drives the drum (right) through a shaft, and a rope on the drum carries a weight. The red curved arrow is the <b>motor torque M<sub>M</sub></b>; the grey curved arrow is the <b>load torque M<sub>L</sub></b> produced by the weight on the rope; they point in opposite directions. Right now they are equal (both 15 N·m): the difference is zero, so the shaft does not accelerate and the weight hangs still.', soft: 'Think of someone turning a windlass to raise a bucket. The force of the hand (red arrow) turns it upward, the weight of the bucket (grey arrow) pulls downward. Equal on both sides, so the windlass stays put.' },
      { t: 'The torque difference determines acceleration', ctl: [{ k: 'MM', label: 'Motor torque M<sub>M</sub>', min: 0, max: 30, step: 0.5, v: 20, fmt: v => v + ' N·m' }],
        hard: 'Drag the motor torque. M<sub>M</sub> &gt; M<sub>L</sub>: the surplus accelerates the whole shaft, and the weight rises faster and faster; M<sub>M</sub> &lt; M<sub>L</sub>: it slows down and finally falls back down. This is the <b>equation of motion J·dω/dt = M<sub>M</sub> − M<sub>L</sub></b>. When the speed gets too high the animation restarts by itself.', soft: 'Push harder than the bucket weighs and the windlass spins faster and faster; push less and it slows down, until the bucket drags it backwards.' },
      { t: 'A real motor: the faster it turns, the less torque it gives', ctl: [{ k: 'U', label: 'Armature voltage U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: 'Switch to a real DC motor: once voltage is applied, the higher the speed, the larger the back EMF and the smaller the motor torque. Acceleration therefore stops by itself at the speed where M<sub>M</sub> = M<sub>L</sub>: that is the <b>operating point</b>. Drag the voltage and watch the operating point (the steady speed) move.', soft: 'A real person can push less and less hard the faster they crank. So the cranking settles where the effort just equals the weight of the bucket: that speed is the operating point.' },
      { t: 'Add a flywheel: moment of inertia J', ctl: [{ k: 'U', label: 'Armature voltage U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V' }, { k: 'J', label: 'Moment of inertia J', min: 1, max: 10, step: 0.5, v: 6, fmt: v => v.toFixed(1) + ' (illustrative)' }],
        hard: 'Add a flywheel to the shaft. The operating point does not change (steady state depends only on torque balance), but getting from standstill to the operating point takes longer: for the same torque difference, the larger J is, the smaller dω/dt. After each change of J, click "4" above to restart and compare how fast it accelerates.', soft: 'Add a heavy wheel to the windlass. The final speed is the same, but it takes a long time to get going and just as long to stop.' },
      { t: 'Lowering the weight: quadrant IV', ctl: [{ k: 'U', label: 'Armature voltage U', min: -120, max: 0, step: 1, v: -48, fmt: v => v + ' V' }],
        hard: 'Turn the voltage negative. The weight moves down (negative speed), but the motor torque still points in the "lifting" direction (positive): the motor is <b>holding back</b> the weight and letting it down slowly, acting as a generator. The energy arrow on the left has reversed: the potential energy of the weight becomes electrical energy fed back to the supply. Speed and torque have opposite signs — this is <b>quadrant IV</b>.', soft: 'Lowering the bucket into the well, the person does not let go but keeps pulling upward to let it down slowly. The hand still pulls upward while the bucket moves downward: now the bucket is "driving" the person and the energy flows backwards.' },
      { t: 'Switch to a fan: the load follows the speed', ctl: [{ k: 'U', label: 'Armature voltage U', min: -220, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: 'Replace the weight with a fan. The fan’s load torque grows with the square of the speed (M<sub>L</sub> ∝ n²) and always opposes the direction of rotation: it resists forward rotation when turning forward and reverse rotation when turning in reverse. So a fan load never drags the motor into reverse; only motoring in quadrants I and III occurs.', soft: 'Turn the windlass into a windmill. The faster you turn it, the greater the air resistance; whichever way you turn, the air pushes back and never drags the windlass backwards on its own.' },
      { t: 'Try it yourself: walk through all four quadrants', ctl: [{ k: 'U', label: 'Armature voltage U', min: -220, max: 220, step: 1, v: 120, fmt: v => v + ' V' }, { k: 'ML', label: 'Load size', min: 0, max: 30, step: 0.5, v: 15, fmt: v => v + ' N·m' }, { k: 'fan', label: 'Load type', min: 0, max: 1, step: 1, v: 0, fmt: v => v ? 'Fan' : 'Weight' }],
        hard: 'Combine voltage and load yourself. To find the quadrant, just look at two signs: the speed (which way it turns) and the motor torque (which way it pushes). Same sign is motoring, opposite signs is braking. The top right tells you which quadrant you are in.', soft: 'Try it: when is the person turning the windlass (motoring), and when is the bucket driving the person (braking)?' }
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
        W.label('mm', lbl('Motor torque M<sub>M</sub>', 'Force of the hand'), [-2.0, Y + 1.35, 0], 'force');
        W.label('ml', lbl('Load torque M<sub>L</sub>', 'Bucket / air resistance'), [2.4, Y + 1.25, 0], 'dim');
        W.label('mo', lbl('Motor', 'Person at the windlass'), [-2.9, Y - 1.0, 0.8], 'dim');
        W.label('sr', lbl('Supply', 'Muscle power (energy source)'), [-4.6, Y + 1.0, 0], 'dim');
        if (cfg.J) W.label('fl', lbl('Flywheel (large J)', 'Heavy big wheel'), [-1.0, Y - 1.4, 0.8], 'dim');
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
        const q = Math.abs(nn) < 3 ? 'At standstill' : nn > 0 ? (MM >= 0 ? 'I: forward motoring' : 'II: forward braking') : (MM <= 0 ? 'III: reverse motoring' : 'IV: reverse braking');
        W.hud(rows([['Motor torque M<sub>M</sub>', MM.toFixed(1) + ' N·m', Math.abs(MM) / 42], ['Load torque M<sub>L</sub>', ML.toFixed(1) + ' N·m', Math.abs(ML) / 42], ['M<sub>M</sub> − M<sub>L</sub>', acc.toFixed(1) + ' → ' + (Math.abs(acc) < 0.3 ? 'Steady speed' : Math.abs(w) < 0.5 ? 'Starting to turn' : (acc > 0) === (w > 0) ? 'Speeding up' : 'Slowing down')], ['Speed n', nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], ['Quadrant', q], ['Energy', Math.abs(Pm) < 30 ? '—' : Pm > 0 ? 'Supply → load' : 'Load → supply (regenerative)']]));
      };
      return S;
    }
  });
})();
