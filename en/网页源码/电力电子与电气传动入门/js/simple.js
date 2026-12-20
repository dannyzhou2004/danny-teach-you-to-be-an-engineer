/* 软核专用：5 个进阶图的"简化版"。每个只有一个滑块、两三根比例条和一句话，逻辑和硬核进阶图一致。
   硬核里这些块是隐藏的（.soft-only），进阶图在软核里是隐藏的（.adv）。 */
(function () {
  let uid = 0;
  function build(before, o) {
    const target = [...document.querySelectorAll('.w.adv')].find(w => (w.querySelector('h3') || {}).textContent.startsWith(before));
    if (!target) return;
    const id = 'sx' + (uid++);
    const box = document.createElement('div');
    box.className = 'w soft-only';
    box.innerHTML = `<h3>${o.title}<span class="tag b">Simplified</span></h3>
      <div class="why3"><p><b>Why you need it:</b>${o.why[0]}</p><p><b>What it can do:</b>${o.why[1]}</p><p><b>Where it is used:</b>${o.why[2]}</p></div>
      <p class="ana soft"><b>Analogy:</b>${o.ana}</p>
      <div class="ctls" id="${id}c"></div><div id="${id}b"></div><div class="take" id="${id}t"></div>
      <p class="cap">Want to see the full curves and formulas? Switch to “Formulas, derivations, examples” mode.</p>`;
    target.parentNode.insertBefore(box, target);
    const s = U.controls(document.getElementById(id + 'c'), id, [o.ctl], draw);
    function draw() {
      const r = o.calc(s[o.ctl.k]);
      document.getElementById(id + 'b').innerHTML = r.rows.map(x => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr) 5em;gap:8px;align-items:center;margin:8px 0"><span>${x.l}</span><div style="height:20px;background:var(--panel);border:1px solid var(--line,#8884)"><div style="height:100%;width:${Math.max(0, Math.min(1, x.v / (x.max || 1))) * 100}%;background:var(--${x.c || 'blue'})"></div></div><b>${x.t}</b></div>`).join('');
      document.getElementById(id + 't').innerHTML = r.say;
    }
    draw();
  }
  const pc = v => (v * 100).toFixed(0) + ' %';

  /* ch2 换相重叠 */
  build('Commutation overlap', {
    title: 'The handover period when the gatekeepers change shift',
    why: ['Earlier we assumed the “shift change” happened instantly, but water pipes have inertia; the flow cannot change at once.', 'The shift change takes a short handover period: both the old and new gates are open, the upper and lower mains are shorted together, and a dip appears in the pressure difference.', 'Everyday: when a welder or a charging pile starts up, lights on the same grid flicker slightly<br>Industry / field: the output voltage of a high-power rectifier cabinet drops as load increases, and the grid waveform gets a notch bitten out of it.'],
    ana: 'When two gatekeepers hand over, the old gate is still open as the new one opens, and water surges between the two sides. The “heavier” the pipes (the greater the inertia) and the stronger the flow, the longer the handover drags on and the larger the dip.',
    ctl: { k: 'x', label: 'Inertia × water flow (as a percentage of the ideal pressure difference)', min: 0, max: 0.2, step: 0.005, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: 'Ideal average pressure difference', v: 1, max: 1, t: '100 %' }, { l: 'Actual average pressure difference', v: 1 - x, max: 1, t: pc(1 - x), c: x > 0.1 ? 'red' : 'blue' }], say: x === 0 ? 'No inertia: the handover is instantaneous, and the pressure difference equals the ideal value.' : `The handover drags on for a while, so the pressure difference drops by <b>${pc(x)}</b>. The greater the inertia and the stronger the flow, the larger the gap, and it grows in proportion.` })
  });

  /* ch4 SVPWM */
  build('Space vector modulation', {
    title: 'Clever switching combinations squeeze 15 % more pressure out of the tower',
    why: ['The ordinary “halftone dot” method can use only part of the water-tower pressure; the rest is wasted.', 'Switch to the clever combination method: schedule time directly among the 8 switching states and squeeze out about 15 % more pressure.', 'Everyday: an electric vehicle’s motor controller can make the motor turn faster at the same DC-link voltage<br>Industry / field: variable-frequency drives, servo drives, photovoltaic inverters.'],
    ana: 'The ordinary method has a maximum depth it can print. The clever method staggers the switching times of the three valves, printing a little deeper while remaining smooth.',
    ctl: { k: 'x', label: 'Desired pressure (as a percentage of the ordinary method’s limit)', min: 0.5, max: 1.2, step: 0.01, v: 0.9, fmt: pc },
    calc: x => ({ rows: [{ l: 'Desired pressure', v: x, max: 1.2, t: pc(x), c: 'gold' }, { l: 'Ordinary method can deliver', v: Math.min(x, 1), max: 1.2, t: pc(Math.min(x, 1)), c: x > 1 ? 'red' : 'blue' }, { l: 'Clever method can deliver', v: Math.min(x, 1.1547), max: 1.2, t: pc(Math.min(x, 1.1547)), c: x > 1.1547 ? 'red' : 'blue' }], say: x <= 1 ? 'Both methods can deliver this pressure.' : x <= 1.1547 ? '<b>Only the clever method can deliver it.</b> This interval is the extra 15 % it squeezes out.' : 'Neither method can deliver it: it exceeds the water tower’s own limit (115.5 % of the ordinary limit).' })
  });

  /* ch6 调压区和弱磁区 */
  build('Operating range', {
    title: 'The faster the vehicle goes, the less force each pedal stroke can deliver',
    why: ['Once battery voltage reaches its maximum it cannot rise further, but you still want to go faster.', 'Above “base speed,” shifting to a higher gear (weakening the flux) allows further acceleration: the force available per stroke falls, while “force × speed” stays constant.', 'Everyday: an electric vehicle has less force available at high speed<br>Industry / field: machine-tool spindles and winders both use this region.'],
    ana: 'In a low gear, each stroke applies a large force and the legs turn slowly. Shift to a high gear and each stroke is lighter, but one turn covers more distance. The battery’s “power” has reached its limit; speed and force cannot both keep increasing.',
    ctl: { k: 'x', label: 'Vehicle speed (multiple of base speed)', min: 0.1, max: 2, step: 0.05, v: 1.5, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const F = x <= 1 ? 1 : 1 / x, P = x <= 1 ? x : 1; return { rows: [{ l: 'Maximum force available per pedal stroke', v: F, max: 1, t: pc(F), c: 'red' }, { l: 'Force × speed (power)', v: P, max: 1, t: pc(P), c: 'blue' }], say: x <= 1 ? '<b>Low-gear region (below base speed):</b> each stroke uses full force; the faster you go, the greater the “force × speed” output.' : '<b>High-gear region (above base speed):</b> in a higher gear “force × speed” stays constant, so the faster you go, the smaller the force per stroke.' }; }
  });

  /* ch9 功率流 */
  build('Power flow', {
    title: 'The slower the boat is than the wind, the more force is wasted',
    why: ['Looking only at the thrust curve, you cannot see where the wind’s force actually goes.', 'The wind’s force on the sail splits in two: one part pushes the boat forward, the other is wasted at the sail. The slower the boat is than the wind, the more is wasted.', 'Everyday: motors run inefficiently at low speed and heat up easily<br>Industry / field: plugging causes severe rotor heating; wind-turbine energy calculations.'],
    ana: 'The wind’s total force on the sail is fixed. The closer the boat’s speed is to the wind’s, the more the boat gets; the more tightly the boat is held back, the more of the wind’s force is wasted as heat at the sail.',
    ctl: { k: 'x', label: 'How much slower the boat is than the wind (slip)', min: 0, max: 1, step: 0.01, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: 'Total force of the wind on the sail', v: 1, max: 1, t: '100 %', c: 'gold' }, { l: 'Driving the boat forward', v: 1 - x, max: 1, t: pc(1 - x), c: 'blue' }, { l: 'Lost as heat at the sail', v: x, max: 1, t: pc(x), c: 'red' }], say: x < 0.1 ? 'The boat is almost as fast as the wind: almost all the force drives the boat, so efficiency is high.' : x < 0.5 ? 'The boat is considerably slower, and some force is lost at the sail.' : 'The boat is almost tied down: most of the force is wasted as heat, which is why speed control by this method is very wasteful at low speed.' })
  });

  /* ch10 电流圆与电压圆（表贴式，ψ/L = I_max，与硬核图同一组参数：基速处 id = 0、iq = I_max） */
  build('dq plane', {
    title: 'Human strength is limited, and the dog’s eagerness also pushes back',
    why: ['At every moment you must decide how to pull the rope so as to pull the most without exceeding human strength.', 'Human strength has an upper limit (the current circle). The faster the dog runs, the greater its eagerness, and the force it can supply shrinks to a smaller circle (the voltage circle). Both limits must be satisfied.', 'Everyday: electric vehicles still have torque at high speed<br>Industry / field: MTPA and field-weakening lookup tables in electric-vehicle controllers.'],
    ana: 'At low speed, the human can use full strength to pull the load. As the dog speeds up, its own eagerness pushes back, so part of the human’s effort must go into “pulling backward” on the rope to cancel that eagerness; the force actually pulling the load becomes smaller.',
    ctl: { k: 'x', label: 'Dog speed (multiple of base speed)', min: 0.2, max: 3, step: 0.05, v: 2, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const r = 141.42 / Math.max(x, 1); let id = 0, iq = 100; if (x > 1) { id = Math.min(100, (20000 - r * r) / 200); iq = Math.sqrt(Math.max(0, 10000 - id * id)); } return { rows: [{ l: 'Force available for pulling the load', v: iq, max: 100, t: iq.toFixed(0) + ' %', c: 'blue' }, { l: 'Force used to “pull backward”', v: id, max: 100, t: id.toFixed(0) + ' %', c: 'gold' }], say: x <= 1 ? '<b>Low speed:</b> the dog’s eagerness is still small, so all human strength goes into pulling the load, with none used to pull backward.' : `<b>High speed:</b> the dog’s eagerness holds the human back, so the human must put in ${id.toFixed(0)} % of the effort “pulling backward,” leaving only ${iq.toFixed(0)} %.` }; }
  });
})();
