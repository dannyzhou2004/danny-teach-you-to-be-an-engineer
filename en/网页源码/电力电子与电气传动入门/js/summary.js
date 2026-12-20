/* 每章一张"本章一图"：把这一章的因果链画成 4–5 格（每格 = 一个关键画面 + 一句话 + 核心公式）。
   页面上放在"常见误解"后面；速查卡里放精简版（只有格子标题和公式）。硬核写公式和术语，软核用比喻。 */
var Summary = (function () {
  const sub = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
  /* 每格：[标题, 硬核一句话, 软核一句话, 公式（硬核）] */
  const S = {
    lab: [
      ['Quadrant I: motoring', 'Speed and torque are both positive: the supply pushes the motor along.', 'Water pushes the waterwheel forward.', 'ū > E'],
      ['Quadrant II: forward braking', 'Speed is positive and torque is negative: the motor generates and returns energy to the DC link.', 'The waterwheel moves forward but pushes water back toward the tower.', 'ū < E, I < 0'],
      ['Quadrant III: reverse motoring', 'Duty cycle below 0.5, so the average voltage is negative.', 'Water rushes in from the other side, and the waterwheel turns backward.', 'ū = (2D − 1)·U_{d} < 0'],
      ['Quadrant IV: lowering a weight', 'Speed is negative and torque is positive: the motor holds the weight back while recovering energy.', 'The weight drags the waterwheel backward; the wheel holds it back and pushes water back to the tower along the way.', 'n < 0, M > 0']
    ],
    ch0: [
      ['Inductor: current cannot change abruptly', 'The faster the current changes, the larger the voltage across the inductor.', 'A long water pipe has inertia: the flow cannot stop instantly.', 'u_{L} = L·di/dt'],
      ['Freewheeling: give the current a path', 'Opening an inductive load requires a freewheeling diode; otherwise the voltage spike breaks down the switch.', 'Block the pipe outlet and the water hits back like a water hammer; give it a bypass.', 'U_{peak} → ∞ (no freewheeling)'],
      ['Average value governs torque', 'Average of a square wave = duty cycle × amplitude.', 'For bursts of water, the average pressure determines how much force can be applied.', 'Ū = D·A'],
      ['RMS value governs heating', 'Heating depends on the RMS value, not the average.', 'Impact force uses the “mean square,” so heating is greater than you might expect.', 'U_{rms} = A·√D'],
      ['Three-phase supply', 'Line voltage is √3 times phase voltage.', 'Three pumps offset by one third of a cycle.', 'U_{L} = √3·U_{ph}']
    ],
    ch1: [
      ['Ideal switch', 'When on, u = 0; when off, i = 0, so no heat is produced.', 'A fully open or fully closed valve takes no effort.', 'u·i = 0'],
      ['Conduction losses', 'When on, there is a threshold voltage drop and a resistive voltage drop.', 'Even a fully open valve has a little resistance.', 'P_{cond} = U_{T0}·Ī + r_{T}·I_{rms}²'],
      ['Switching losses', 'During the switching instant, voltage and current coexist; the higher the frequency, the greater the loss.', 'At the instant of switching the valve takes the hardest hit; the more often it switches, the hotter it gets.', 'P_{sw} = (E_{on} + E_{off})·f_{s}'],
      ['Junction temperature', 'Total loss times thermal resistance must not push it beyond 150–175 °C.', 'Once the valve gets hotter than the red line, it fails.', 'T_{j} = T_{a} + P·R_{th}']
    ],
    ch2: [
      ['Three-phase source', 'The three phases rise and fall in turn; at any instant one is highest and one is lowest.', 'Three pumps staggered in time; one pipe always has the highest pressure.', 'U_{L} = √3·U_{ph}'],
      ['Diode rectifier', 'The upper row picks the highest phase; the lower row picks the lowest.', 'Check valves automatically connect the highest and lowest pipes.', 'U_{di0} = 1.35·U_{L}'],
      ['Thyristor: delay by angle α', 'The larger α, the lower the average voltage and the worse the displacement factor.', 'The later the gatekeeper opens, the smaller the pressure difference.', 'U_{dα} = U_{di0}·cos α'],
      ['α > 90°: inversion', 'The average voltage becomes negative while the current keeps its direction; energy returns to the grid.', 'Open too late, and water is pushed back into the supply network from downstream.', 'U_{d} < 0']
    ],
    ch3: [
      ['Switch + inductor', 'When the switch opens, the inductor current needs a path: a freewheeling diode.', 'The valve closes, but the water in the long pipe keeps flowing.', 'u_{L} = L·di/dt'],
      ['Volt-second balance', 'In steady state, the average inductor voltage over one period is zero.', 'The water flow in the pipe has settled: rise and fall are equal.', '∫u_{L}dt = 0'],
      ['Buck', 'The output is determined by duty cycle alone.', 'The less the valve opens, the lower the tank pressure.', 'U_{a} = D·U_{e}'],
      ['Boost', 'The larger the duty cycle, the higher the output.', 'Like a hydraulic ram, it “raises” the pressure.', 'U_{a} = U_{e}/(1 − D)'],
      ['Discontinuous current', 'With too light a load, the inductor current drops to zero and the output rises above the ideal value.', 'Too little water, and the flow in the long pipe breaks off.', 'I < ΔI_{L}/2']
    ],
    ch4: [
      ['One bridge leg', 'It has only two states: connected to positive or connected to negative.', 'A three-way valve has only two pressure settings.', 'u_{a0} = ±U_{d}/2'],
      ['PWM', 'Balance the switching times so the average follows a sine wave.', 'Like printing a photograph with halftone dots.', 'ū_{a} = m·U_{d}/2'],
      ['Three phases + motor winding', 'Inductance smooths voltage pulses into a nearly sinusoidal current.', 'A long pipe smooths pulsating pressure into a steady flow.', 'U_{L1} = 0.612·m·U_{d}'],
      ['Space vectors and dead time', 'Eight switching states synthesize a rotating vector, gaining about 15 %; dead time causes a voltage error.', 'Clever combinations squeeze out 15 % more; leaving gaps at handover causes error at low speed.', 'm_{max} = 1.1547, ΔU = t_{d}·f_{s}·U_{d}']
    ],
    ch5: [
      ['Two torques on one shaft', 'Motor torque pulls forward; load torque pulls back.', 'The hand pulls upward on the winch; the bucket drags downward.', 'J·dω/dt = M_{M} − M_{L}'],
      ['Operating point', 'The intersection of the motor characteristic and the load characteristic.', 'The speed at which effort and resistance are equal.', 'M_{M} = M_{L}'],
      ['Stability', 'A stable operating point requires motor torque to fall faster than load torque there.', 'After a push, it returns to its original speed by itself.', 'dM_{M}/dn < dM_{L}/dn'],
      ['Gearbox referral', 'Torque is divided by i; inertia is divided by i².', 'Shift to a lower gear: less force at the pedal, but the legs turn faster.', 'M_{L}′ = M_{L}/(i·η), J_{L}′ = J_{L}/i²']
    ],
    ch6: [
      ['Magnetic field and force on a conductor', 'A current-carrying conductor in a magnetic field experiences a force.', 'Small eddies around the conductor are squeezed by the larger flow and pushed to one side.', 'F = B·I·l'],
      ['Commutator', 'Every half turn it reverses the current, so torque always points the same way.', 'Every half turn it automatically “changes feet,” always pushing in the same direction.', 'M = kΦ·I'],
      ['Back EMF', 'The faster it turns, the larger the back EMF and the more it opposes the current.', 'The faster you pedal, the harder the pedals push back, and the less force goes in.', 'E = kΦ·ω, U = R·I + E'],
      ['Speed control', 'Adjusting voltage shifts the characteristic; reducing flux raises the speed.', 'A different battery changes how fast the cart goes; a higher gear makes each pedal stroke harder.', 'ω = U/(kΦ) − R·M/(kΦ)²']
    ],
    ch7: [
      ['Open-loop control', 'The setpoint directly becomes voltage; when the load changes, the speed changes.', 'Without watching the speedometer, you slow down on a hill.', 'u = k·n_{soll}'],
      ['P control', 'Measure speed and add voltage in proportion to the error; a steady-state error remains.', 'Push in proportion to how far you are behind, and a small gap always remains.', 'e = 1/(1 + K_{p}·K)'],
      ['PI control', 'Integral action drives the steady-state error to zero.', 'If you have not reached the target, push harder and harder.', 'u = K_{p}·(e + ∫e dt / T_{n})'],
      ['Inner current loop', 'The inner loop limits current and makes torque respond faster.', 'The brain decides how much force to use; the legs carry it out.', 'BO: T_{n} = T_{A}']
    ],
    ch8: [
      ['Three-phase winding', 'Three sets of coils on the stator, 120° apart.', 'Three rows of spectators take seats one third of the circle apart.', '120° apart'],
      ['Single phase: pulsating', 'The field direction is fixed; only its magnitude varies, so it does not rotate.', 'One row stands and sits; the wave does not travel.', 'Θ = Θ̂·cos ωt'],
      ['Three phases: rotating', 'Three pulsating fields combine into a rotating field of constant amplitude.', 'Three rows stand up in turn, and the wave runs around the stadium.', 'n_{s} = 60·f/p'],
      ['Space vector and Park', 'Turn three phases into one vector, then ride along with the rotating reference frame.', 'Add arrows to represent the wave crest, then ride in a cart along with the wave.', 'i_{β} = (i_{a} + 2i_{b})/√3']
    ],
    ch9: [
      ['Slip', 'The rotor must be slightly slower than the rotating field for current to be induced.', 'The boat must be slightly slower than the wind for the sail to produce thrust.', 's = (n_{s} − n)/n_{s}'],
      ['Adding load', 'Slip grows, current and torque grow, up to the maximum torque.', 'The heavier the cargo, the slower the boat and the greater the sail’s thrust.', 'M/M_{K} = 2/(s/s_{K} + s_{K}/s)'],
      ['Power flow', 'Air-gap power splits into rotor copper loss and mechanical power.', 'Wind force splits into pushing the boat and being lost at the sail.', 'P_{Cu2} = s·P_{δ}'],
      ['s < 0: generating', 'The rotor is driven faster than the field; torque reverses and energy returns to the grid.', 'The boat is dragged faster than the wind; the sail becomes a brake parachute.', 'P_{mech} = (1 − s)·P_{δ}']
    ],
    ch10: [
      ['Permanent-magnet rotor', 'The rotor carries its own field; no slip is needed.', 'The dog is on a leash: it goes as fast as the person walks.', 'n = n_{s}'],
      ['Load angle', 'The heavier the load, the farther the rotor lags; beyond 90° it loses synchronism.', 'The heavier the cargo, the more slanted the leash; at 90° the dog breaks free.', 'M = M_{max}·sin δ'],
      ['dq coordinates: i_{q} produces torque', 'Place the current on the q axis; every ampere becomes torque.', 'Pull from directly beside the dog, and no effort is wasted.', 'M = 1.5·p·ψ_{PM}·i_{q}'],
      ['Field weakening', 'Negative i_{d} cancels part of the magnet’s flux so the motor can go faster.', 'Pull the rope backward to cancel some of the dog’s eagerness: it runs faster but cannot pull as much.', 'ω_{b} = U_{max}/ψ_{PM}']
    ]
  };
  function flow(id, compact) {
    const a = S[id]; if (!a) return '';
    return `<div class="flow${compact ? ' mini' : ''}">${a.map((b, i) => `<div class="st"><i>${i + 1}</i><b>${sub(b[0])}</b>${compact ? '' : `<span class="hard">${sub(b[1])}</span><span class="soft">${sub(b[2])}</span>`}<code class="hard">${sub(b[3])}</code></div>`).join('')}</div>`;
  }
  function place() {
    for (const id in S) {
      const sec = document.querySelector(`[data-view="${id}"]`); if (!sec) continue;
      const box = document.createElement('div'); box.className = 'w sumfig';
      box.innerHTML = `<h3>Chapter at a glance: cause-and-effect chain</h3><p class="how">From left to right, each tile is a key visual from this chapter.</p>${flow(id)}`;
      const anchor = [...sec.querySelectorAll('.mis')].pop() || [...sec.querySelectorAll('.drill')].pop();
      if (anchor) anchor.after(box); else sec.appendChild(box);
    }
  }
  place();
  return { flow };
})();
