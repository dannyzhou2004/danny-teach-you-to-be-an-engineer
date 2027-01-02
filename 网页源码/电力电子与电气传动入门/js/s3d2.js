/* ch5 3D: winch (motor + shaft + flywheel + drum + weight / fan) — motion equation, operating point, four quadrants */
(function () {
  const PI = Math.PI, TAU = 2 * PI;
  const lbl = (h, s) => ({ h, s: s || h });
  const rows = r => '<table>' + r.map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td>${x[2] != null ? `<td><i style="width:${Math.max(0, Math.min(100, x[2] * 100)).toFixed(0)}%"></i></td>` : '<td></td>'}</tr>`).join('') + '</table>';
  M3D.story('mech', {
    title: '卷扬机：转矩、转速和四个象限', cam: { r: 13, th: 0.55, ph: 0.28, target: [0.2, 1.1, 0] },
    steps: [
      { t: '一根轴上的两个转矩', hard: '电机（左）通过一根轴带动卷筒（右），卷筒上的绳子吊着重物。红色弯箭头是<b>电机转矩 M<sub>M</sub></b>，灰色弯箭头是重物通过绳子产生的<b>负载转矩 M<sub>L</sub></b>，两者方向相反。现在两者一样大（都是 15 N·m）：差为零，所以轴不加速，重物悬停。', soft: '把它想成一个人摇辘轳提水桶。人手上的力（红箭头）往上摇，水桶的重量（灰箭头）往下拽。两边一样大，辘轳就停在那里不动。' },
      { t: '转矩差决定加速', ctl: [{ k: 'MM', label: '电机转矩 M<sub>M</sub>', min: 0, max: 30, step: 0.5, v: 20, fmt: v => v + ' N·m' }],
        hard: '拖动电机转矩。M<sub>M</sub> &gt; M<sub>L</sub>：多出来的那部分让整根轴加速，重物越升越快；M<sub>M</sub> &lt; M<sub>L</sub>：减速，最后反过来往下掉。这就是<b>运动方程 J·dω/dt = M<sub>M</sub> − M<sub>L</sub></b>。转速太高时动画会自动重来。', soft: '手上用的力比水桶重，辘轳就越摇越快；比水桶轻，就越来越慢，最后被水桶拽着倒转。' },
      { t: '真实电机：转得越快，转矩越小', ctl: [{ k: 'U', label: '电枢电压 U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: '换成真实的直流电机：加上电压后，转速越高、反电动势越大，电机转矩越小。于是加速会自动停在 M<sub>M</sub> = M<sub>L</sub> 的那个转速：这就是<b>工作点</b>。拖动电压，看工作点（稳定转速）怎么变。', soft: '真实的人摇得越快，手上能使的劲越小。于是摇着摇着，劲刚好等于水桶的重量，速度就稳定下来了：这个速度就是工作点。' },
      { t: '加一个飞轮：转动惯量 J', ctl: [{ k: 'U', label: '电枢电压 U', min: 0, max: 220, step: 1, v: 150, fmt: v => v + ' V', hard: true }, { k: 'J', label: '转动惯量 J', min: 1, max: 10, step: 0.5, v: 6, fmt: v => $t`${v.toFixed(1)}（示意）` }],
        hard: '轴上加一个飞轮。工作点不变（稳态只看转矩平衡），但从静止到工作点要花更长的时间：同样的转矩差，J 越大，dω/dt 越小。每次改 J 后，点一下上面的"4"重新开始，对比加速快慢。', soft: '辘轳上加一个沉重的大轮子。最后的速度还是一样，但要摇很久才能转起来，停下来也要很久。' },
      { t: '下放重物：第 IV 象限', ctl: [{ k: 'U', label: '电枢电压 U', min: -120, max: 0, step: 1, v: -48, fmt: v => v + ' V' }],
        hard: '把电压调成负的。重物往下走（转速为负），但电机转矩仍然朝"提升"方向（为正）：电机在<b>拉住</b>重物，让它慢慢下放，相当于发电机。左边的能量箭头反了过来：重物的势能变成电能送回电源。转速和转矩异号，这就是<b>第 IV 象限</b>。', soft: '水桶往井里放，人没有松手，而是一直往上拽着让它慢慢下去。人手上的力还是向上，可水桶在往下走：这时是水桶在"带"着人，能量反过来流。' },
      { t: '换成风机：负载跟着转速变', ctl: [{ k: 'U', label: '电枢电压 U', min: -220, max: 220, step: 1, v: 150, fmt: v => v + ' V' }],
        hard: '把重物换成风扇。风扇的负载转矩随转速的平方增大（M<sub>L</sub> ∝ n²），而且总是和转动方向相反：正转时阻碍正转，反转时阻碍反转。所以风机负载不会拖着电机反转，只会出现第 I、III 象限的电动运行。', soft: '辘轳换成风车。摇得越快，风的阻力越大；不管往哪个方向摇，风都挡着你，它不会自己把辘轳往回拽。' },
      { t: '自己调：走遍四个象限', ctl: [{ k: 'U', label: '电枢电压 U', min: -220, max: 220, step: 1, v: 120, fmt: v => v + ' V' }, { k: 'ML', label: '负载大小', min: 0, max: 30, step: 0.5, v: 15, fmt: v => v + ' N·m', hard: true }, { k: 'fan', label: '负载类型', min: 0, max: 1, step: 1, v: 0, fmt: v => $t(v ? '风机' : '重物'), hard: true }],
        hard: '自己组合电压和负载。判断象限只要看两个符号：转速（往哪转）和电机转矩（往哪使劲）。同号是电动，异号是制动。读数表会告诉你现在在第几象限。', soft: '自己试：什么时候是人摇着辘轳（电动），什么时候是水桶带着人（制动）？' }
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
        const tor = new T.BufferGeometry();
        const m = new T.Mesh(tor, new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 })); g.add(m);
        const cone = new T.Mesh(new T.ConeGeometry(0.2, 0.42, 14), m.material); g.add(cone);
        /* 弧长从 0 起、和转矩成正比（42 N·m = 1.5π），箭头尖的位置不动，弧往后长 */
        const tipA = 1.3 * PI, perNm = 1.5 * PI / 42; let was = null;
        /* 箭头尖放在靠观众、也就是绳子所在的一侧：正转矩朝上（提升），负转矩朝下，和绳子的走向一眼就能对上 */
        return { g, set(v) {
          g.visible = Math.abs(v) > 0.3; const arc = Math.max(0.05, Math.min(1.6 * PI, Math.abs(v) * perNm)); g.scale.set(1, v >= 0 ? -1 : 1, 1);
          if (!g.visible || (was != null && Math.abs(was - arc) < 0.01)) return; was = arc;
          m.geometry.dispose(); const q = new T.TorusGeometry(r, 0.085, 8, Math.max(4, Math.ceil(arc * 12)), arc); q.rotateZ(tipA - arc); q.rotateY(PI / 2); m.geometry = q;
          cone.position.set(0, r * Math.sin(tipA), -r * Math.cos(tipA)); cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0, Math.cos(tipA), Math.sin(tipA)).normalize());
        } };
      }
      const aM = curved(0xff4a4a, 1.0, -2.0), aL = curved(0x9aa3ad, 1.0, 2.35), aD = curved(0x2fd36b, 1.3, -0.35);   /* 绿色 = 两者之差，就是它在加速 */
      const wG = W.arrow(0x8fa2ba); let wg = 0;   /* 第 4 步的参照：同样的电压，没有飞轮时的速度 */
      const pArrow = W.arrow(0xffcc00);
      let st = 0, w = 0, th = 0, mPos = 0, cfg = {};
      const k = 1.4, R = 1;
      S.step = i => {
        st = i; cfg = [{ mode: 'hold' }, { mode: 'const' }, { mode: 'dc' }, { mode: 'dc', J: true }, { mode: 'dc' }, { mode: 'dc', fan: true }, { mode: 'dc', any: true }][i];
        if (i === 0 || i === 1 || i === 2 || i === 3) w = 0;
        if (i === 4) w = -30;
        fly.visible = flyMk.visible = !!cfg.J;
        W.label('mm', lbl($t('电机转矩 M<sub>M</sub>'), $t('人手上的力')), [-2.0, Y + 1.35, 0], 'force');
        W.label('ml', lbl($t('负载转矩 M<sub>L</sub>'), $t('水桶 / 风的阻力')), [2.4, Y + 1.25, 0], 'dim');
        W.label('mo', lbl($t('电机'), $t('摇辘轳的人')), [-2.9, Y - 1.0, 0.8], 'dim');
        W.label('sr', lbl($t('电源'), $t('体力（能量来源）')), [-4.6, Y + 1.0, 0], 'dim');
        wg = 0; W.label('md', lbl($t('转矩差 M<sub>M</sub> − M<sub>L</sub>'), $t('多出来的力')), [-0.35, Y + 1.75, 0], 'ok');
        if (cfg.J) W.label('gv', lbl($t('没有飞轮时的速度'), $t('没有大轮子时')), [3.3, ropeBot + 1.2, 0.5], 'dim');
        if (cfg.J) W.label('fl', lbl($t('飞轮（J 大）'), $t('沉重的大轮子')), [-1.0, Y - 1.4, 0.8], 'dim');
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
          if (cfg.J) wg += (Math.max(-42, Math.min(42, k * ((P.U != null ? P.U : 150) - k * wg) / R)) - ML0) / 1.2 * h;
        }
        if (cfg.mode === 'const' && Math.abs(w) > 160) w = 0;
        th += w / 30 * dt;
        rot.rotation.x = -th;
        fan.visible = fanMode; rope.visible = weight.visible = !fanMode; marks.forEach(m => m.visible = !fanMode);
        mPos += (w / 30) * 0.5 * dt;
        /* 绳子在卷筒靠前的一侧（z > 0）：w > 0 时这一侧往上走，记号也要往上走 */
        marks.forEach((m, i) => { const L = ropeTop - ropeBot; m.position.set(1.6, ropeBot + ((mPos + i * L / 6) % L + L) % L, 0.5); });
        W.setArrow(vArrow, [2.25, weight.position.y, 0.5], [0, Math.max(-1.4, Math.min(1.4, w / 80)), 0], 0.06);
        if (fanMode) vArrow.visible = false;
        wG.visible = false; if (cfg.J) W.setArrow(wG, [2.75, weight.position.y, 0.5], [0, Math.max(-1.4, Math.min(1.4, wg / 80)), 0], 0.06);
        aM.set(MM); aL.set(-ML); aD.set(MM - ML); if (W.labels.md) W.labels.md.on = Math.abs(MM - ML) > 0.6;
        /* 电功率 = 机械功率 + 铜耗 I²R。重物拖着电机转，但电源还在往里送电时，两边的能量都变成热 */
        const Pm = MM * w, Im = MM / k, Pe = cfg.mode === 'dc' ? Pm + Im * Im * R : Pm, burn = Pm < 0 && Pe >= 0;
        W.setArrow(pArrow, Pe >= 0 ? [-4.1, Y + 0.25, 0.75] : [-3.6, Y + 0.25, 0.75], [Pe >= 0 ? 0.5 : -0.5, 0, 0], 0.05); pArrow.visible = Math.abs(Pm) > 30;
        const nn = w * 60 / TAU, acc = (MM - ML);
        const q = Math.abs(nn) < 3 ? $t('静止') : nn > 0 ? (MM >= 0 ? $t('I：正转电动') : $t('II：正转制动')) : (MM <= 0 ? $t('III：反转电动') : $t('IV：反转制动'));
        W.hud(rows([[$t('电机转矩 M<sub>M</sub>'), MM.toFixed(1) + ' N·m', Math.abs(MM) / 42], [$t('负载转矩 M<sub>L</sub>'), ML.toFixed(1) + ' N·m', Math.abs(ML) / 42], ['M<sub>M</sub> − M<sub>L</sub>', `${acc.toFixed(1)} → ${Math.abs(acc) < 0.3 ? $t('匀速') : Math.abs(w) < 0.5 ? $t('开始转动') : (acc > 0) === (w > 0) ? $t('越转越快') : $t('越转越慢')}`], [$t('转速 n'), nn.toFixed(0) + ' r/min', Math.abs(nn) / 1500], [$t('象限'), q], [$t('能量'), Math.abs(Pm) < 30 ? '—' : Pm > 0 ? $t('电源 → 负载') : burn ? $t('都变成电阻发热') : $t('负载 → 电源（回馈）')]]));
      };
      return S;
    }
  });
})();
