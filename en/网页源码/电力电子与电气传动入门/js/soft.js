/* Soft-mode wording for readouts.
   1) 3D HUD: M3D.soft(story, [[label as written in the HUD html, analogy wording]]) — keeps the term in brackets so the
      reader learns it on the side. Circuit-board stories also get the generic water words from m3d.js (softHud).
   2) 2D readouts: SOFTSTAT[view][label prefix] = analogy wording; U.stats shows the original label below in small print. */
M3D.soft('dc', [
  ['Current I', 'Flow in the wire (current I)'], ['Force F = B·I·l', 'Push (F = B·I·l)'], ['Up ', 'Pushing up '], ['Down ', 'Pushing down '],
  ['Torque τ', 'Twisting effort (torque τ)'], ['Speed', 'How fast it turns (speed)'], ['Torque ripple', 'How jerky it feels (torque ripple)'], ['Commutator', 'Changing feet by itself (commutator)'],
  ['Voltage U', 'How full the battery is (voltage U)'], ['Back EMF E', 'Pedals pushing back (back EMF E)'], ['Speed n', 'Road speed (speed n)'], ['Torque M', 'Pedalling force (torque M)']
]);
M3D.soft('rf', [
  ['i<sub>L1</sub>', 'Row 1 of the crowd (i<sub>L1</sub>)'], ['i<sub>L2</sub>', 'Row 2 of the crowd (i<sub>L2</sub>)'], ['i<sub>L3</sub>', 'Row 3 of the crowd (i<sub>L3</sub>)'],
  ['Resultant amplitude', 'Height of the wave (resultant amplitude)'], ['Field', 'The wave (field)'], ['Pulsating, not rotating', 'Rising and falling in place, not going round (pulsating)'],
  ['Synchronous speed (50 Hz)', 'How fast the wave circles the stadium (synchronous speed, 50 Hz)'], [', reversed', ', running backwards'], ['Current', 'The crowd (current)'], ['None', 'Everyone seated']
]);
M3D.soft('im', [
  ['Field speed n<sub>s</sub>', 'Wind speed (field speed n<sub>s</sub>)'], ['Rotor speed n', 'Boat speed (rotor speed n)'], ['Slip s', 'How much slower the boat is than the wind (slip s)'],
  ['Torque M / M<sub>N</sub>', 'Push on the sail (torque M/M<sub>N</sub>)'], ['State', 'State of the boat'],
  ['Stalling (Kippen)', 'Cargo too heavy, the boat stops (stalling)'], ['Generating', 'Boat faster than the wind: generating in reverse'], ['Synchronous: no torque', 'As fast as the wind: no push'],
  ['Locked-rotor start', 'Boat tied in place (locked-rotor start)'], ['Motoring', 'Wind pushing the boat (motoring)'], ['Rotor', 'Sailboat (rotor)'], ['No external supply', 'No engine, all wind']
]);
M3D.soft('pm', [
  ['Stator current', 'The person’s pull (stator current)'], ['Air-gap field', 'Force on the rope (air-gap field)'], ['Only the rotor magnets', 'Only the dog’s own magnetism'],
  ['Stator field speed', 'How fast the person walks (stator field)'], ['Rotor', 'The dog (rotor)'], ['Pole slipping, falling behind!', 'The dog broke free (pole slipping)!'], ['Synchronous', 'Same pace (synchronous)'],
  ['Load angle δ', 'How slanted the rope is (load angle δ)'], ['Torque / breakdown torque', 'Pull / maximum pull (torque)'],
  ['i<sub>d</sub>', 'Pushing forward / pulling back (i<sub>d</sub>)'], ['i<sub>q</sub>', 'Pulling from the side (i<sub>q</sub>)'],
  ['Torque ∝ ψ<sub>PM</sub>·i<sub>q</sub>', 'Cargo being pulled (torque ∝ ψ<sub>PM</sub>·i<sub>q</sub>)'],
  ['Air-gap flux linkage |ψ| / ψ<sub>PM</sub>', 'How much dash the dog has left (flux linkage |ψ|/ψ<sub>PM</sub>)'], ['Current amplitude', 'Total effort the person uses (current amplitude)']
]);
M3D.soft('mech', [
  ['Motor torque M<sub>M</sub>', 'Force in the hand (motor torque M<sub>M</sub>)'], ['Load torque M<sub>L</sub>', 'Pull of the bucket or wind (load torque M<sub>L</sub>)'],
  ['M<sub>M</sub> − M<sub>L</sub>', 'Effort − pull (M<sub>M</sub> − M<sub>L</sub>)'], ['Speed n', 'Windlass speed n'],
  ['Speeding up', 'Cranking faster and faster'], ['Slowing down', 'Cranking slower and slower'], ['Steady speed', 'Steady speed (effort = pull)'],
  ['Supply → load', 'The person is doing work (supply → load)'], ['Load → supply (regenerative)', 'The bucket drives the person, energy recovered (regenerative)'], ['Energy', 'Where the energy goes']
]);
M3D.soft('ctl', [
  ['Reference n*', 'Target speed (reference n*)'], ['Actual n', 'Actual speed (n)'], ['Error e', 'How far off (error e)'], ['(not measured)', '(not watching the speedometer)'],
  ['Load', 'Hill (load)'], ['Current reference i*', 'Force the brain asks for (current reference i*)'], ['Actual current i', 'Force the legs actually use (current i)'], ['(limited)', '(at the limit)'], ['Animation', 'Animation']
]);
M3D.soft('hb', [
  ['Speed n', 'Waterwheel speed n'], ['Quadrant', 'Quadrant'], ['DC-bus power ū·i', 'Power sent from the tower (ū·i)'], ['(regenerating)', '(water pushed back into the tower)'],
  ['Right now', 'This instant, the valve'], ['Average voltage ū', 'Average pressure difference across the waterwheel ū'], ['Current i (A→B positive)', 'Flow i (A→B positive)']
]);
M3D.soft('dev', [
  ['Instantaneous switch power u·i', 'Blow felt by the valve (instantaneous power u·i)'], ['Junction temperature (illustrative)', 'Valve temperature (junction temperature, illustrative)'], ['Switching right now!', 'The valve is switching right now!'],
  ['Ideal: u·i = 0', 'Ideal: no blows (u·i = 0)'], ['Conducting', 'Fully open (conducting)'], ['Blocking', 'Fully closed (blocking)'], ['Above 150 °C', 'Above 150 °C, the valve is done for'],
  ['Source voltage', 'AC pump pressure'], ['Firing angle α', 'The moment the gatekeeper pushes the gate (α)'], ['Thyristor', 'Flap gate (thyristor)'], ['RMS voltage across the lamp', 'The lamp’s “equivalent” pressure (RMS, decides brightness)']
]);
M3D.soft('rc', [
  ['α', 'Gatekeeper delays (α)'], ['u<sub>d</sub> instantaneous', 'Pressure difference between the mains (u<sub>d</sub>, at this instant)'], ['U<sub>d</sub> theoretical average', 'Average pressure difference (U<sub>d</sub>)'],
  ['Power direction', 'Where the water is sent'], ['Grid → load', 'Water network → user'], ['Motor → grid', 'Downstream pump → water network']
]);
M3D.soft('iv', [
  ['Output a', 'Pressure at outlet a'], ['Average of a (green ring)', 'Average pressure at outlet a (green ring)'], ['Line voltage u<sub>ab</sub>', 'Pressure difference between pipes a and b (line voltage)'],
  ['Star-point voltage', 'Pressure at the meeting point of the three pipes (star point)'], ['i<sub>a</sub>', 'Flow in pipe a (i<sub>a</sub>)'], ['Vector', 'Combination'],
  ['Zero vector', 'All three valves on the same side (zero vector)'], ['Active vector', 'Three valves not all on the same side (active vector)']
]);
M3D.soft('bk', [
  ['Duty cycle D', 'Fraction of the time the valve is open (D)'], ['Mode', 'Water column'], ['Discontinuous', 'Stops every cycle (discontinuous)'], ['Continuous', 'Always flowing (continuous)'], ['Spike: switch breakdown', 'Water hammer: the valve is smashed'],
  ['Output U<sub>a</sub>', 'Tank pressure (U<sub>a</sub>)'], ['Closed', 'Open (switch closed)'], ['Open', 'Closed (switch open)']
]);
M3D.soft('rl', [['Spike: switch breakdown', 'Water hammer: the valve is smashed'], ['None', 'No bypass'], ['Closed', 'Open (switch closed)'], ['Open', 'Closed (switch open)']]);

var SOFTSTAT = {
  lab: {
    'Speed n': 'Waterwheel speed', 'Electromagnetic torque M': 'Push of the waterwheel (torque)', 'Armature current iA': 'Water flowing through the waterwheel', 'Average voltage ū': 'Average pressure difference across the waterwheel',
    'Back EMF E': 'Back pressure from the waterwheel', 'DC-link output power': 'Power delivered by the tower (negative = water pushed back into the tower)', 'DC-link voltage Ud': 'Tower pressure', 'Peak current': 'Maximum flow'
  },
  ch0: {
    'Time constant τ': 'How long the long column takes to speed up', 'Switching period T': 'Duration of one valve on-off cycle', 'Average current': 'Average flow', 'Current ripple ΔI': 'Rise and fall of the flow',
    'Maximum switch voltage': 'Highest pressure difference the valve withstands (water hammer)', 'Peak': 'Highest pressure', 'Average (': 'Average pressure (sets the push of the waterwheel)', 'RMS (': '“Equivalent” pressure (sets heating)',
    'Form factor': 'Equivalent pressure / average pressure', 'Phase voltage RMS': 'Equivalent pressure of each pump', 'Phase voltage peak': 'Highest pressure of each pump',
    'Line voltage RMS': 'Equivalent pressure difference between two pipes', 'Instantaneous u1': 'Pressure of the three pumps right now', 'Sum of the three phases': 'Sum of the three pump pressures (always 0)'
  },
  ch1: {
    'MOSFET voltage drop': 'Pressure difference across the MOSFET valve', 'IGBT voltage drop': 'Pressure difference across the IGBT valve', 'MOSFET conduction losses': 'Heating of the MOSFET valve',
    'IGBT conduction losses': 'Heating of the IGBT valve', 'Crossover current': 'Flow at which both valves run equally hot', 'Average load voltage': 'Average pressure across the lamp',
    'RMS load voltage': '“Equivalent” pressure across the lamp (sets brightness)', 'Power in the 50 Ω resistor': 'Heating power of the lamp', 'Conduction time per cycle': 'How long the flap gate is open each cycle'
  },
  ch2: {
    'Average ≈': 'Average pressure difference between the mains', 'Peak-to-peak ripple': 'Rise and fall of the pressure difference', 'Ripple / average': 'How much of the average the ripple is', 'Pulses per cycle': 'Handovers per cycle · ripple frequency',
    'Udi0': 'Average pressure difference when the gatekeeper does not delay', 'Average Udα': 'Average pressure difference', 'Power (': 'Power drawn from the water network (negative = fed back)',
    'Fundamental displacement factor': 'How well flow and pressure are “in step”', 'Fundamental reactive power': 'The part that sloshes back and forth but does no work (reactive power)'
  },
  ch3: {
    'Conduction mode': 'Whether the water column stops (conduction mode)', 'Output voltage Ua': 'Tank pressure', 'Continuous-conduction formula value': 'Value from “duty cycle D × tower pressure”',
    'Inductor current ripple': 'Rise and fall of the long-pipe flow', 'Critical load current': 'Use less water than this and the column stops every cycle'
  },
  ch4: {
    'RMS line-voltage fundamental': 'Smoothed pressure difference between two pipes (simulation)', 'Formula 0.612': 'Smoothed pressure difference from the formula', 'RMS phase-current fundamental': 'Smoothed flow in each pipe',
    'Total current harmonic distortion': 'How much “fuzz” is in the flow (THD)', 'Modulation state': 'Whether the valve timing ratio is still enough'
  },
  ch5: {
    'Number of intersections': 'How many times the human line crosses the load line', 'Speed at selected intersection': 'Speed at this equilibrium point', 'Torque at selected intersection': 'Effort at this equilibrium point',
    'dMM/dn': 'Turn a little faster: does the human effort drop faster than the load resistance?', 'Result after disturbance': 'What happens after a small nudge'
  },
  ch6: {
    'Ideal no-load speed': 'Top speed on the flat with no effort', 'Operating-point speed': 'Car speed on this hill', 'Armature current': 'Current the battery gives (it flows past and comes back)',
    'Input power': 'Power the battery delivers', 'Efficiency': 'How much of it becomes cycling'
  },
  ch7: {
    'Setpoint-step overshoot': 'How far it overshoots after the target speed jumps up', 'Rise time': 'How long it takes to catch the new target', 'Speed drop after sudden load application': 'How much speed is lost when the hill suddenly appears',
    'Final steady-state error': 'How far off it still is at the end', 'Peak current': 'Maximum effort (peak current)'
  },
  ch8: {
    'Resultant amplitude / single-phase amplitude': 'Wave height / height of one section standing up', 'Minimum – maximum over one cycle': 'Minimum to maximum wave height in one circle', 'Trajectory shape': 'Shape traced by the wave crest', 'Rotation direction': 'Which way the wave runs'
  },
  ch9: {
    'Synchronous speed ns': 'Wind speed (synchronous speed)', 'Operating-point speed n': 'Boat speed (operating-point speed)', 'Slip s': 'How much slower the boat is than the wind (slip)',
    'Maximum torque MK': 'Maximum push the sail can give', 'Rotor copper loss': 'Heat from the speed difference that is wasted (rotor copper loss)'
  },
  ch10: {
    'Base speed': 'Top speed the person can still keep up with (base speed)', 'Maximum torque at this speed': 'Maximum load it can pull at this speed', 'Maximum power at this speed': 'Maximum power at this speed',
    'Required id': 'How much to pull back (i_d)', 'iq': 'How much to pull from the side (i_q)'
  }
};
