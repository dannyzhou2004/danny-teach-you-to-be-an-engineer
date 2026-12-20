/* Clickable terms: plain-language definitions, auto-linked in text blocks (first occurrence per block). Blue dashed = clickable. */
var Gloss = (function () {
  /* [names (first = title), plain definition, Deutsch, English, chapter] */
  const D = [
    [['voltage'], 'The “pressure difference” that pushes charge between two points, measured in volts (V). On the 3D circuit board, it is the height difference between two wires.', 'Spannung', 'voltage', 0],
    [['current'], 'The amount of charge passing through a wire cross-section each second, measured in amperes (A). On the 3D circuit board, it is the flow speed of the yellow balls.', 'Strom', 'current', 0],
    [['resistor'], 'A component that opposes current and turns electrical energy into heat. Ohm’s law: voltage = resistance × current.', 'Widerstand', 'resistor', 0],
    [['inductor'], 'A coil of wire wound in loops. When the current changes, a voltage u = L·di/dt appears across it, so the current cannot change abruptly; think of a water column with inertia.', 'Induktivität', 'inductor', 0],
    [['capacitor'], 'Two separated plates that store charge. It keeps the voltage from changing abruptly and is often used to stabilize voltage, like a water tank.', 'Kondensator', 'capacitor', 0],
    [['time constant'], 'A measure of how quickly a circuit responds. For an RL circuit, τ = L/R: after one τ, the change is about 63% complete; after five τ, it is essentially finished.', 'Zeitkonstante', 'time constant', 0],
    [['average value'], 'The average height of a voltage or current over one period. Motor torque and the DC voltage across a capacitor both depend on the average value.', 'Mittelwert', 'average value', 0],
    [['RMS value'], 'The equivalent DC value that produces the same heating (RMS). Heating in resistors and wires depends on the RMS value.', 'Effektivwert', 'RMS value', 0],
    [['duty cycle'], 'The fraction of a period during which the switch is “on,” between 0 and 1, usually written D.', 'Tastgrad', 'duty cycle', 3],
    [['switching frequency'], 'How many times the switch turns on and off each second. The higher it is, the smoother the current, but the greater the switching losses.', 'Schaltfrequenz', 'switching frequency', 1],
    [['phase voltage'], 'The voltage of each phase line relative to the neutral point. The German domestic grid is 230 V (RMS).', 'Strangspannung', 'phase voltage', 0],
    [['line voltage'], 'The voltage between two phase lines, equal to √3 times the phase voltage: 400 V.', 'verkettete Spannung', 'line voltage', 0],
    [['three-phase', '3-phase'], 'The AC voltages on three phase lines, offset from one another by one third of a period (120°). Their combined power is steady, and they can produce a rotating field.', 'Drehstrom', 'three-phase', 0],
    [['neutral point'], 'The common connection point of a three-phase source or a star-connected winding, at a potential of about 0.', 'Sternpunkt', 'neutral point', 2],
    [['freewheeling diode'], 'A diode connected in antiparallel across an inductive load. When the switch opens, it gives the inductor current a path and prevents a voltage spike.', 'Freilaufdiode', 'freewheeling diode', 0],
    [['voltage spike', 'spike'], 'The extremely high voltage produced when an inductor current is suddenly interrupted; it can break down the switch.', 'Spannungsspitze', 'voltage spike', 0],
    [['diode'], 'A device that allows current to flow only in one direction: it conducts in forward bias (about 0.7 V drop) and blocks in reverse bias. Like a check valve.', 'Diode', 'diode', 1],
    [['thyristor'], 'A gate pulse turns it on, and it then stays on by itself; it turns off only when the current falls to zero. Like a flap door that opens with a push and closes only when the water stops.', 'Thyristor', 'thyristor', 1],
    [['MOSFET'], 'A switch controlled by its gate voltage. When on, it behaves like a small resistor; it switches very quickly and is suited to low and medium voltages.', 'MOSFET', 'MOSFET', 1],
    [['IGBT'], 'A high-power switch controlled by gate voltage. When on, it behaves like a “diode + small resistor”; it is suited to high voltages and large currents.', 'IGBT', 'IGBT', 1],
    [['gate'], 'The “control terminal” on a switching device, used specifically to turn it on and off.', 'Gate', 'gate', 1],
    [['conduction losses'], 'The heat produced by the small voltage drop across a switch while it conducts current.', 'Durchlassverluste', 'conduction losses', 1],
    [['switching losses'], 'The heat produced because voltage and current are both nonzero during the instant of switching. The more often it switches, the greater the loss.', 'Schaltverluste', 'switching losses', 1],
    [['junction temperature'], 'The temperature inside the semiconductor chip, the true limit of the device, typically 150–175 °C.', 'Sperrschichttemperatur', 'junction temperature', 1],
    [['rectification'], 'Converting AC into DC.', 'Gleichrichtung', 'rectification', 2],
    [['DC link', 'DC bus'], 'The DC “bus” inside a converter: one positive rail and one negative rail, from which all other parts draw power.', 'Zwischenkreis', 'DC link', 2],
    [['firing angle'], 'How many degrees later than the moment when it would naturally start conducting a thyristor is triggered. The larger α, the lower the average DC voltage.', 'Steuerwinkel', 'firing angle', 2],
    [['commutation'], 'The process of transferring current from one device to another.', 'Kommutierung', 'commutation', 2],
    [['overlap angle'], 'Because the grid has inductance, commutation is not instantaneous; this is the angle for which two phases conduct at the same time.', 'Überlappungswinkel', 'overlap angle', 2],
    [['inverter operation'], 'When α > 90°, the average DC voltage becomes negative and energy flows from the DC side back to the grid.', 'Wechselrichterbetrieb', 'inverter operation', 2],
    [['ripple'], 'An oscillation superimposed on a DC voltage or current.', 'Welligkeit', 'ripple', 2],
    [['harmonic'], 'A sinusoidal component whose frequency is an integer multiple of the fundamental. Any nonsinusoidal waveform can be decomposed into the fundamental plus its harmonics.', 'Oberschwingung', 'harmonic', 2],
    [['displacement factor', 'power factor'], 'A measure of how far the current waveform lags the voltage. The closer cos φ is to 1, the better; the smaller it is, the more reactive power the grid must supply.', 'Verschiebungsfaktor', 'displacement factor', 2],
    [['buck converter'], 'Using a switch to “chop” a DC voltage down: U_a = D·U_e.', 'Tiefsetzsteller', 'buck converter', 3],
    [['boost converter'], 'Using the “inertia” of an inductor to raise a DC voltage: U_a = U_e/(1 − D).', 'Hochsetzsteller', 'boost converter', 3],
    [['DC chopper', 'chopper'], 'A circuit that uses switches to convert one DC voltage into another.', 'Gleichstromsteller', 'DC chopper', 3],
    [['volt-second balance'], 'In steady state, the volt-seconds “charged into” an inductor over a period equal the volt-seconds “discharged.” Almost all chopper formulas are derived from it.', 'Spannungs-Zeit-Fläche', 'volt-second balance', 3],
    [['discontinuous conduction'], 'The inductor current falls to zero and stays there for part of each period. The output voltage is then no longer determined by duty cycle alone.', 'lückender Betrieb', 'discontinuous conduction', 3],
    [['H-bridge', 'H bridge'], 'A bridge of four switches that can apply positive or negative voltage to the load, with current able to flow in either direction: it can operate in all four quadrants.', 'Vierquadrantensteller', 'H-bridge', 3],
    [['braking resistor'], 'A resistor used to burn off the energy recovered by a motor as heat when that energy cannot be returned to the grid.', 'Bremswiderstand', 'braking resistor', 3],
    [['inverter'], 'A circuit that converts DC into AC.', 'Wechselrichter', 'inverter', 4],
    [['bridge leg'], 'A “leg” made of two switches in series, with the output taken from the midpoint. The two switches must never conduct at the same time.', 'Brückenzweig', 'bridge leg', 4],
    [['pulse-width modulation', 'PWM'], 'With the switching frequency fixed, the width of each “on” interval is adjusted so that the average value varies as needed.', 'Pulsweitenmodulation', 'pulse-width modulation', 4],
    [['modulation index'], 'The ratio of the modulating sine wave’s amplitude to the triangular carrier’s amplitude; it determines the output voltage.', 'Modulationsgrad', 'modulation index', 4],
    [['carrier'], 'The high-frequency triangular wave compared with the modulating wave in PWM; its frequency is the switching frequency.', 'Trägersignal', 'carrier', 4],
    [['space vector modulation'], 'Treat the three phases as one rotating vector and synthesize it from two adjacent switching states plus the zero vectors in the proper proportions. The voltage utilization is about 15% higher than with sine-triangle modulation.', 'Raumzeigermodulation', 'space vector modulation', 4],
    [['zero vector'], 'A switching state in which all three bridge legs are connected to the positive rail or all to the negative rail; the line voltage is zero.', 'Nullzeiger', 'zero vector', 4],
    [['dead time'], 'The interval deliberately left with both switches off when the upper and lower devices of one bridge leg change over, to prevent a shoot-through short circuit.', 'Totzeit', 'dead time', 4],
    [['common-mode voltage'], 'The average of the three output voltages. Under PWM it jumps up and down and can induce currents in motor bearings.', 'Gleichtaktspannung', 'common-mode voltage', 4],
    [['torque'], 'The “force × lever arm” that makes things turn, measured in N·m. German textbooks write M, while many English-language texts use T.', 'Drehmoment', 'torque', 5],
    [['speed'], 'How many revolutions per minute (r/min). ω = 2πn/60 is the angular speed in radians per second.', 'Drehzahl', 'speed', 5],
    [['moment of inertia'], 'How “heavy” a rotating object is: the larger it is, the harder it is to accelerate or brake.', 'Trägheitsmoment', 'moment of inertia', 5],
    [['load torque'], 'The opposing torque a load applies to the motor, such as friction, drag, or the weight of a lifted mass.', 'Lastmoment', 'load torque', 5],
    [['operating point'], 'The speed at which motor torque equals load torque; the motor runs at constant speed there.', 'Arbeitspunkt', 'operating point', 5],
    [['four-quadrant operation'], 'The four operating states defined by the signs of speed and torque: forward motoring, forward braking, reverse motoring, and reverse braking.', 'Vierquadrantenbetrieb', 'four-quadrant operation', 5],
    [['active (gravitational) load'], 'A load such as a weight or an elevator: the direction of its gravitational torque does not change with the direction of rotation, and it drags the motor along when lowered.', 'potenzielle Last', 'active (gravitational) load', 5],
    [['regenerative braking'], 'Using the motor as a generator to brake, converting kinetic energy into electrical energy and returning it to the supply.', 'generatorisches Bremsen', 'regenerative braking', 5],
    [['gear ratio'], 'The ratio of motor speed to load speed, for example in a reduction gear.', 'Übersetzung', 'gear ratio', 5],
    [['back EMF'], 'The voltage induced as the rotating coils cut the field lines, opposite in direction to the applied voltage: E = kΦ·ω. The faster it turns, the larger it is.', 'induzierte Gegenspannung', 'back EMF', 6],
    [['armature'], 'The part of the winding in a DC motor that carries the main current and rotates in the magnetic field.', 'Anker', 'armature', 6],
    [['commutator'], 'The segmented copper ring on a DC motor’s rotor. Working with the brushes, it reverses the coil current every half turn so the torque always points the same way.', 'Kommutator', 'commutator', 6],
    [['brush'], 'A stationary carbon block pressed against the commutator to deliver current to the rotor.', 'Bürste', 'brush', 6],
    [['magnetic flux'], 'The “total amount” of field lines passing through a coil. The stronger the field and the larger the area, the greater the flux.', 'magnetischer Fluss', 'magnetic flux', 6],
    [['field line'], 'Drawn lines showing the direction and strength of a magnetic field: they leave the N pole and return to the S pole, closing inside the iron; the denser they are, the stronger the field.', 'Feldlinie', 'field line', 6],
    [['field weakening'], 'Reducing the flux so the motor can run faster at the same voltage; the cost is less torque for the same current.', 'Feldschwächung', 'field weakening', 6],
    [['separately excited'], 'The field is provided by a separate excitation supply or permanent magnets, independent of the armature current.', 'fremderregt', 'separately excited', 6],
    [['base speed'], 'The speed at rated voltage, rated flux, and rated current. Above it, only field weakening can raise the speed.', 'Eckdrehzahl', 'base speed', 6],
    [['equation of motion'], 'J·dω/dt = M_M − M_L: the difference between motor torque and load torque determines how quickly speed changes.', 'Bewegungsgleichung', 'equation of motion', 5],
    [['flywheel'], 'A heavy disk mounted on the shaft to increase the moment of inertia, making speed changes slower and smoother.', 'Schwungrad', 'flywheel', 5],
    [['open-loop control'], 'A control method that issues commands without checking the result; when the load changes, the output changes too.', 'Steuerung', 'open-loop control', 7],
    [['feedback'], 'Measuring the output and comparing it with the target.', 'Rückführung', 'feedback', 7],
    [['reference / setpoint'], 'The desired target value, such as the desired speed.', 'Sollwert', 'reference / setpoint', 7],
    [['control error'], 'The setpoint minus the actual value. The controller adjusts its output based on this error.', 'Regelabweichung', 'control error', 7],
    [['closed-loop control', 'closed loop'], 'A control method that measures the output, compares it with the target, and adjusts automatically based on the error.', 'Regelung', 'closed-loop control', 7],
    [['PI controller', 'PI'], 'A controller combining proportional action (correct in proportion to the error) and integral action (keep accumulating as long as an error remains). The integral action removes steady-state error.', 'PI-Regler', 'PI controller', 7],
    [['cascade control'], 'A control structure with an inner loop (current) inside an outer loop (speed); the inner loop must be much faster than the outer loop.', 'Kaskadenregelung', 'cascade control', 7],
    [['overshoot'], 'The part of the response that overshoots the target, usually expressed as a percentage.', 'Überschwingen', 'overshoot', 7],
    [['steady-state error'], 'The remaining difference between output and target after the transient has ended.', 'bleibende Regelabweichung', 'steady-state error', 7],
    [['limiting'], 'Setting upper and lower limits on the controller output, for example keeping current below twice the rated value.', 'Begrenzung', 'limiting', 7],
    [['rotating field'], 'The magnetic field produced by three-phase currents in a three-phase winding: constant magnitude, rotating at uniform speed.', 'Drehfeld', 'rotating field', 8],
    [['pulsating field', 'pulsating'], 'A magnetic field whose direction is fixed while its magnitude and sign oscillate. A single-phase winding can only produce this kind of field.', 'Wechselfeld', 'pulsating field', 8],
    [['synchronous speed'], 'The speed of the rotating field: n_s = 60·f/p.', 'synchrone Drehzahl', 'synchronous speed', 8],
    [['number of pole pairs'], 'The number of N–S pole pairs in the magnetic field. A two-pole motor has p = 1; a four-pole motor has p = 2.', 'Polpaarzahl', 'number of pole pairs', 8],
    [['stator'], 'The stationary part of a motor, usually containing the windings.', 'Stator', 'stator', 8],
    [['rotor'], 'The rotating part of a motor.', 'Rotor / Läufer', 'rotor', 8],
    [['winding'], 'Sets of coils placed in the slots of the stator or rotor.', 'Wicklung', 'winding', 8],
    [['space vector'], 'A three-phase current (or voltage) combined into a single arrow in a plane, used to describe the rotating field.', 'Raumzeiger', 'space vector', 8],
    [['dq frame', 'dq coordinates'], 'A coordinate frame that rotates with the rotor (or magnetic field): the d axis points along the field and the q axis is perpendicular to it. In this frame, AC quantities become DC quantities.', 'dq-Koordinaten', 'dq frame', 8],
    [['induction machine'], 'An AC machine whose rotor turns slightly slower than the rotating field and in which slip induces current in the rotor.', 'Asynchronmaschine', 'induction machine', 9],
    [['squirrel cage rotor', 'squirrel cage'], 'A rotor made of conducting bars joined by short-circuit rings at both ends. It looks like a squirrel cage and has no brushes or electrical connections.', 'Käfigläufer', 'squirrel cage rotor', 9],
    [['slip', 'slip ratio'], 'How much slower the rotor is than the rotating field, as a ratio: s = (n_s − n)/n_s. Without slip there is no torque.', 'Schlupf', 'slip', 9],
    [['breakdown torque'], 'The peak of the Kloss curve. If the load exceeds it, the motor stalls and stops.', 'Kippmoment', 'breakdown torque', 9],
    [['stalling'], 'If the load exceeds the maximum torque, the speed falls all the way until the motor stops.', 'Kippen', 'stalling', 9],
    [['variable frequency'], 'Changing the supply frequency (and the voltage proportionally), shifting the entire torque–speed curve. It is the main method of speed control today.', 'Frequenzumrichter', 'variable frequency', 9],
    [['PMSM', 'permanent-magnet synchronous motor'], 'A motor whose rotor is a permanent magnet and turns synchronously with the rotating field.', 'permanenterregte Synchronmaschine', 'PMSM', 10],
    [['load angle'], 'The angle δ by which the rotor poles of a synchronous machine lag the stator’s rotating field. Torque grows with δ; beyond 90° the motor loses synchronism.', 'Polradwinkel', 'load angle', 10],
    [['pole slipping'], 'When a synchronous motor is overloaded, its rotor is pulled out of step with the rotating field and loses synchronism.', 'Außertrittfallen', 'pole slipping', 10],
    [['field-oriented control'], 'A control method that places the stator current at the desired d and q positions based on rotor position, making an AC motor as easy to control as a DC motor.', 'feldorientierte Regelung', 'field-oriented control', 10],
    [['distortion factor'], 'A measure of how distorted the current waveform is: 1/√(1+THD²). The more distorted the waveform, the smaller it is. Total power factor = displacement factor × distortion factor.', 'Verzerrungsfaktor', 'distortion factor', 2],
    [['duty type'], 'The pattern in which a motor operates: S1 continuous, S2 short-time, S3 intermittent, and so on. Its ratings apply only to the duty type on the nameplate.', 'Betriebsart', 'duty type', 5],
    [['temperature rise'], 'How much hotter the winding is than the ambient temperature (in K). The insulation class sets the limit; class F is 105 K.', 'Übertemperatur', 'temperature rise', 5],
    [['insulation class'], 'The temperature class of insulating materials: class B 130 °C, class F 155 °C, class H 180 °C. Above the limit, insulation ages and life drops sharply.', 'Isolierstoffklasse', 'insulation class', 5],
    [['ingress protection', 'IP55'], 'After IP, the first digit covers protection against solid objects and dust, and the second against water. IP55 = dust-protected + protected against water jets from all directions.', 'Schutzart', 'ingress protection', 5],
    [['Hall sensor', 'Hall signal'], 'A small chip that senses a magnetic field. In a brushless motor, three Hall signals 120° apart tell the controller which 60° sector the rotor is in.', 'Hallsensor', 'Hall sensor', 10],
    [['six-step commutation'], 'Every 60° of electrical angle, the energized pair of phases is switched (one phase positive, one negative, one floating). Simple and inexpensive, but torque pulsates.', 'Blockkommutierung', 'six-step commutation', 10],
    [['brushless DC motor', 'BLDC'], 'A motor with a permanent-magnet rotor and a three-phase stator winding, commutated electronically using Hall signals. Its speed is proportional to voltage, much like a DC motor.', 'EC-Motor / BLDC', 'brushless DC motor', 10],
    [['power factor correction', 'PFC'], 'A boost stage between the rectifier bridge and the DC-link capacitor that makes the input current follow the voltage waveform, bringing the power factor close to 1 and reducing THD to about 10 %.', 'Leistungsfaktorkorrektur (PFC)', 'power factor correction', 2],
    [['safe operating area', 'SOA'], 'The range of voltage and current a device can withstand simultaneously. Switching trajectories must stay inside it; shorter pulses allow a larger range.', 'sicherer Arbeitsbereich (SOA)', 'safe operating area', 1],
    [['gate charge'], 'The charge needed to fill a MOSFET’s gate, which determines drive current and drive loss. The larger it is, the slower the switching and the more gate-drive power is needed.', 'Gateladung', 'gate charge', 1],
    [['encoder'], 'An angle/speed sensor mounted on the motor shaft. Incremental encoders output a fixed number of pulses per revolution (line count); absolute encoders give the angle directly.', 'Drehgeber / Encoder', 'encoder', 7],
    [['resolver', 'resolver'], 'An angle sensor with no electronic components that outputs sine and cosine signals. It withstands high temperatures and vibration and is common in electric-vehicle traction motors.', 'Resolver', 'resolver', 7],
    [['Miller effect'], 'When the voltage at a bridge-leg midpoint changes rapidly, current is injected into the gate through the gate-drain capacitance, turning a switched-off device back “up” and causing false turn-on.', 'Millereffekt', 'Miller effect', 1],
    [['desaturation detection', 'desat'], 'Monitors U_CE while an IGBT is on: a short circuit raises it, and exceeding the threshold triggers a soft turn-off to protect the device (short-circuit withstand time about 10 µs).', 'Entsättigungserkennung', 'desaturation detection', 1],
    [['pre-charge'], 'When a drive is powered up, the DC-link capacitor is first charged slowly through a resistor. Once the voltage approaches its normal value, the contactor closes, preventing an empty capacitor from drawing an inrush current like a short circuit.', 'Vorladung', 'pre-charge', 4],
    [['V/f control', 'U/f control'], 'The simplest variable-frequency speed-control method: vary voltage and frequency together in proportion (keeping U/f approximately constant) to keep motor flux constant. At low frequency, torque boost is needed.', 'U/f-Steuerung', 'V/f control', 9],
    [['torque boost'], 'A little extra voltage added at low frequency in V/f control to compensate for the voltage drop across the stator resistance and keep the flux from becoming too small. Too much causes overfluxing.', 'Spannungsanhebung', 'torque boost', 9],
    [['field-oriented control', 'FOC'], 'Transform the three-phase currents into two DC quantities d and q in rotor coordinates (Clarke + Park), control them separately with PI controllers, transform back, and drive the inverter with SVPWM—making an AC motor as easy to control as a DC motor.', 'feldorientierte Regelung (FOC)', 'field-oriented control', 10],
  ];
  const map = {}; const names = [];
  D.forEach((e, i) => e[0].forEach(n => { map[n] = i; names.push(n); }));
  names.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(names.map(n => /^[A-Za-z]/.test(n) ? '\\b' + esc(n) + '\\b' : esc(n)).join('|'), 'g');
  const SKIP = 'button,a,h1,h2,h3,label,output,sub,sup,.gt,.eq,.stat,svg,canvas,.qo,.tag,.kicker,script,style,.m3d-hud,.m3d-lbls,.m3d-nav,.chips,.ctls';
  function link(root) {
    if (!root) return;
    const SEL = '.gblock,.m3d-guess .gw,.m3d-recap,.trybox details,.lede,.intu>div>p,.how,.ana,.mis>div,.derive>p,.m3d-body,.m3d-q,.m3d-k,.m3d-note,.m3d-mis,.analog>p,.sum p,.guide p';
    const blocks = [].concat(root.matches && root.matches(SEL) ? [root] : [], [...root.querySelectorAll(SEL)]);
    const U3 = { C: new Set(), S: new Set(), H: new Set() };
    blocks.forEach(b => {
      if (b.dataset.gl === '1') return; b.dataset.gl = '1';
      const kind = b.closest('.soft') ? 'S' : b.closest('.hard') ? 'H' : 'C';
      const used = { has: i => U3.C.has(i) || (kind !== 'C' && U3[kind].has(i)), add: i => U3[kind].add(i) };
      const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(node => {
        const txt = node.nodeValue; let m, last = 0, frag = null; RE.lastIndex = 0;
        while ((m = RE.exec(txt))) {
          const i = map[m[0]]; if (used.has(i)) continue; used.add(i);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'gt'; btn.dataset.t = i; btn.textContent = m[0]; frag.appendChild(btn);
          last = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
      });
    });
  }
  /* popover */
  const pop = document.createElement('div'); pop.className = 'gpop'; pop.setAttribute('role', 'dialog'); pop.hidden = true; document.body.appendChild(pop);
  let stack = [], anchor = null;
  function render() {
    const i = stack[stack.length - 1], e = D[i];
    const ch = e[4], chName = ch === 0 ? 'Chapter 0' : 'Chapter ' + ch + '';
    pop.innerHTML = `<div class="gpop-h">${stack.length > 1 ? '<button type="button" class="gb" data-a="back" aria-label="Back">←</button>' : ''}<b>${e[0][0]}</b><button type="button" class="gb" data-a="x" aria-label="Close">×</button></div>
      <p class="gblock">${e[1].replace(/([A-Za-zα-ωΦΨ])_([A-Za-z0-9α]+)/g, '$1<sub>$2</sub>')}</p><p class="gpop-l">${e[2]} · ${e[3]} <a href="#ch${ch}">${chName}</a></p>`;
    link(pop);
  }
  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
    pop.style.width = w + 'px';
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2));
    pop.style.left = x + 'px';
    const below = r.bottom + 8, ph = pop.offsetHeight;
    pop.style.top = (below + ph < innerHeight - 8 ? below : Math.max(8, r.top - ph - 8)) + 'px';
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('.gt');
    if (t) { e.preventDefault(); const i = +t.dataset.t; if (pop.hidden || !pop.contains(t)) { stack = [i]; anchor = t; } else stack.push(i); pop.hidden = false; render(); place(); return; }
    const b = e.target.closest('.gpop .gb');
    if (b) { if (b.dataset.a === 'back') { stack.pop(); render(); place(); } else { pop.hidden = true; stack = []; } return; }
    if (!e.target.closest('.gpop')) { pop.hidden = true; stack = []; }
    if (e.target.closest('.gpop a')) { pop.hidden = true; stack = []; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.hidden = true; stack = []; } });
  addEventListener('scroll', () => { if (!pop.hidden) place(); }, { passive: true });
  return { link, D };
})();
