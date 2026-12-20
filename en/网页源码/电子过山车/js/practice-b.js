/* 第 11–15 章的"算一算"三题渐隐。格式同 practice.js（q / steps / last / a / S）。
   数字全部在页面上实测（电路引擎 W.net.v(...) 读数、示波器读数、net.sweep 频率特性），手算与页面读数的差写在答案里。 */
Object.assign(window.Practice = window.Practice || {}, {
  11: {
    t: 'Op-amp circuits',
    src: 'The numbers come from Chapter 11: step 3, the summing circuit (R_1 = 10 kΩ, R_f = 100 kΩ, with u_I1 at DC 0.3 V and u_I2 at DC 0.2 V, reading u_O = −4.998 V); the faded problem changes R_2 to 20 kΩ and R_f to 50 kΩ (reading −2.750 V); the independent problem uses the step 5 integrator with C changed to 22 nF (reading a triangle wave of ±1.09 V).',
    items: [
      {
        q: 'Inverting summing circuit: R_1 = R_2 = 10 kΩ, R_f = 100 kΩ. u_I1 = 0.3 V (DC), u_I2 = 0.2 V (DC). Find u_O.',
        steps: [
          'Virtual ground: the − input is at 0 V, so i_1 = u_I1 / R_1 = 0.3 V / 10 kΩ = <b>30 µA</b>',
          'i_2 = u_I2 / R_2 = 0.2 V / 10 kΩ = <b>20 µA</b>',
          'Virtual open: the two currents meet at the − input and all of it flows through R_f: i = 30 + 20 = <b>50 µA</b>',
          'The left end of R_f is at 0 V, so u_O = −i·R_f = −50 µA × 100 kΩ = <b>−5.0 V</b>'
        ],
        a: 'u_O = −R_f·(u_I1/R_1 + u_I2/R_2) = <b>−5.0 V</b>. The page reads −4.998 V, which agrees.',
        S: {
          q: 'Two pistons connect through narrow pipes R_1 and R_2 (both 10 kΩ) to the − port, and the return pipe is R_f = 100 kΩ. Piston 1 is pushed to 0.3 and piston 2 to 0.2 (both held still). Find the water level at the outlet.',
          steps: [
            'The water level at the − port is held at 0, so the flow along piston 1 is 0.3 ÷ 10 kΩ = <b>30 µA</b>',
            'The flow along piston 2 is 0.2 ÷ 10 kΩ = <b>20 µA</b>',
            'Neither stream enters the valve; they meet at the − port and all of it goes down the return pipe: 30 + 20 = <b>50 µA</b>',
            'The water level at the far end of the return pipe = 0 − 50 µA × 100 kΩ = <b>−5.0</b> (the outlet goes down by 5)'
          ],
          a: 'Outlet water level = <b>−5.0</b>. The page reads −4.998, which agrees.'
        }
      },
      {
        q: 'Same circuit, but R_2 is changed to 20 kΩ and R_f to 50 kΩ (R_1 is still 10 kΩ). u_I1 = 0.4 V, u_I2 = 0.3 V (DC). Find u_O.',
        steps: [
          'i_1 = 0.4 V / 10 kΩ = <b>40 µA</b>',
          'i_2 = 0.3 V / 20 kΩ = <b>15 µA</b>'
        ],
        last: 'The two currents meet at the virtual ground and all of it flows through R_f: u_O = −R_f·(i_1 + i_2) = −50 kΩ × (40 + 15) µA = <b>−2.75 V</b> (the page reads −2.750 V).',
        a: 'Conclusion: u_O = −2.75 V. With a larger R_2, the second branch gets a smaller "share" (only 15 µA); with a smaller R_f, the overall gain is smaller too.',
        S: {
          q: 'Same rig, but the pipe at piston 2 is replaced by 20 kΩ (longer) and the return pipe by 50 kΩ. Piston 1 is pushed to 0.4 and piston 2 to 0.3. Find the water level at the outlet.',
          steps: [
            'The flow along piston 1 is 0.4 ÷ 10 kΩ = <b>40 µA</b>',
            'The flow along piston 2 is 0.3 ÷ 20 kΩ = <b>15 µA</b>'
          ],
          last: 'The two streams meet at the − port and all of it goes down the return pipe: outlet water level = 0 − 50 kΩ × (40 + 15) µA = <b>−2.75</b> (the page reads −2.750).',
          a: 'Conclusion: outlet water level −2.75. The pipe at piston 2 is longer, so its stream is smaller (only 15 µA); the return pipe is shorter, so the overall gain is smaller too.'
        }
      },
      {
        q: 'Integrator: R_1 = 10 kΩ, with the feedback capacitor changed to C = 22 nF. The input is a ±1 V, 1 kHz square wave. Find the upper and lower amplitude (peak value) of the output triangle wave.',
        steps: [
          'Virtual ground: with the input at +1 V, i = 1 V / 10 kΩ = <b>0.1 mA</b>, constant, and all of it flows into the capacitor',
          'Charged by a constant current, the output changes at a constant rate: |du_O/dt| = i / C = 0.1 mA / 22 nF ≈ <b>4.55 V/ms</b>',
          'Half a period of a 1 kHz square wave is 0.5 ms, so the output changes by 4.55 × 0.5 ≈ <b>2.27 V</b> (peak to peak)',
          'The triangle wave is symmetric about 0 V, so its peak value is 2.27 / 2 ≈ <b>±1.14 V</b>'
        ],
        a: 'Hand calculation ±1.14 V, page reading ±1.09 V, a difference of about 4%: the square wave does not switch instantly, so after each flip a short moment passes before the ramp settles, making the result slightly smaller. C is 2.2 times larger than in the worked example (10 nF), so the amplitude is exactly 2.2 times smaller.',
        S: {
          q: 'Integrator rig: a piston connects to the − port through R_1 = 10 kΩ, and the return path is a rubber membrane C = 22 nF. The piston pushes and pulls: +1 and −1 alternating 1000 times per second. Find the range over which the outlet water level swings up and down.',
          steps: [
            'The water level at the − port is held at 0; when the piston is pushed to +1, the flow through the pipe is 1 ÷ 10 kΩ = <b>0.1 mA</b>, constant, and all of it stretches the membrane',
            'A constant flow stretches the membrane, so the outlet changes at a constant rate: 0.1 mA ÷ 22 nF ≈ <b>4.55</b> per millisecond',
            'Each half-cycle of the piston lasts 0.5 ms, so the outlet moves 4.55 × 0.5 ≈ <b>2.27</b> (from lowest to highest)',
            'The constant up-and-down swing is symmetric about 0, so it moves between <b>±1.14</b>'
          ],
          a: 'Hand calculation ±1.14, page reading ±1.09, a difference of about 4%: the piston does not reverse instantly, so after each reversal a short moment passes before the steady ramp begins, making the result slightly smaller. The membrane is 2.2 times larger than in the worked example (10 nF), so the swing range is exactly 2.2 times smaller.'
        }
      }
    ]
  },
  12: {
    t: 'Active filters',
    src: 'The numbers come from Chapter 12: step 2, the RC low-pass (R = 1.6 kΩ, C = 0.1 µF; 96% left at 300 Hz, 32% left at 3 kHz); the faded problem drags R to 3.2 kΩ (the page shows 86% and 16%); the independent problem uses step 3 with a 1 kΩ load and R dragged to 1.0 kΩ (the page shows 50% left at 300 Hz and 36% left at 3 kHz).',
    items: [
      {
        q: 'RC low-pass: R = 1.6 kΩ, C = 0.1 µF. Find the cutoff frequency f_c, and what percentage of the 300 Hz wanted signal and the 3 kHz interference remains.',
        steps: [
          'f_c = 1 / (2πRC) = 1 / (2π × 1.6 kΩ × 0.1 µF) ≈ <b>995 Hz</b>',
          '300 Hz: X_C = 1/(2πfC) = 1/(2π × 300 × 0.1 µF) ≈ 5305 Ω; R and C divide the voltage: A = X_C / √(R² + X_C²) = 5305 / √(1600² + 5305²) ≈ <b>0.957 (96%)</b>',
          '3 kHz: X_C = 1/(2π × 3000 × 0.1 µF) ≈ 531 Ω; A = 531 / √(1600² + 531²) ≈ <b>0.315 (32%)</b>'
        ],
        a: 'The wanted signal keeps 96% and the interference keeps 32%. The page reads 96% and 32% (0.957 / 0.315), which agrees.',
        S: {
          q: 'The signal first goes through a narrow pipe R = 1.6 kΩ, with a rubber membrane C = 0.1 µF to the tank beside it, and the output is taken from the membrane. How much of a slow wobble (300 Hz) and a fast shake (3 kHz) remains? Where is the dividing frequency in cycles per second?',
          steps: [
            'The dividing speed = 1 ÷ (2π × pipe × membrane) = 1 ÷ (2π × 1.6 kΩ × 0.1 µF) ≈ <b>995 times per second</b>',
            'Slow wobble at 300 times per second: the membrane presents a "resistance" of about 5305 Ω, much larger than the pipe, so most of the water stays: <b>0.957 (96%)</b> remains',
            'Fast shake at 3000 times per second: the "resistance" of the membrane is only about 531 Ω, smaller than the pipe, so most of the water leaks through the membrane into the tank: only <b>0.315 (32%)</b> remains'
          ],
          a: 'The slow wobble keeps 96% and the fast shake keeps 32%. The page reads 96% and 32%, which agrees.'
        }
      },
      {
        q: 'Same RC low-pass, but R is changed to 3.2 kΩ (C is still 0.1 µF). Find f_c and the percentages left at 300 Hz and 3 kHz.',
        steps: [
          'f_c = 1 / (2π × 3.2 kΩ × 0.1 µF) ≈ <b>497 Hz</b> (R doubles, so f_c halves)',
          '300 Hz: X_C ≈ 5305 Ω; A = 5305 / √(3200² + 5305²) = 5305 / 6195 ≈ <b>0.856 (86%)</b>'
        ],
        last: '3 kHz: X_C ≈ 531 Ω; A = 531 / √(3200² + 531²) = 531 / 3244 ≈ <b>0.164 (16%)</b> (the page reads 16% at 3 kHz and 86% at 300 Hz).',
        a: 'Conclusion: f_c drops to about 497 Hz, the interference is pushed down from 32% to 16%, and the price is that the wanted signal falls from 96% to 86% — a lower f_c blocks more interference but also pulls the wanted signal down a little.',
        S: {
          q: 'Same rig, but the narrow pipe R is changed to 3.2 kΩ (longer) and the membrane stays the same. Find the dividing speed and how much of the slow wobble (300 Hz) and fast shake (3 kHz) remains.',
          steps: [
            'The dividing speed = 1 ÷ (2π × 3.2 kΩ × 0.1 µF) ≈ <b>497 times per second</b> (twice the pipe length, half the dividing speed)',
            'Slow wobble at 300 times per second: the "resistance" of the membrane is about 5305 Ω and the pipe is 3200 Ω, leaving 5305 ÷ √(3200² + 5305²) ≈ <b>0.856 (86%)</b>'
          ],
          last: 'Fast shake at 3000 times per second: the "resistance" of the membrane is about 531 Ω, leaving 531 ÷ √(3200² + 531²) ≈ <b>0.164 (16%)</b> (the page reads 16% at 3 kHz and 86% for the slow wobble).',
          a: 'Conclusion: the dividing frequency drops to about 497 times per second, the fast shake is pushed down from 32% to 16%, and the price is that the slow wobble also falls from 96% to 86%. A lower dividing frequency blocks more of the fast shake but pulls the slow wobble down a little too.'
        }
      },
      {
        q: 'Passive RC low-pass: R = 1 kΩ, C = 0.1 µF, with a load R_L = 1 kΩ connected at the output. Find the low-frequency gain, the cutoff frequency with the load connected, and what percentage of the 3 kHz interference remains.',
        steps: [
          'At low frequencies the capacitor acts like an open circuit, so only R and R_L divide the voltage: gain = R_L / (R + R_L) = 1 / 2 = <b>50%</b>',
          'With the load connected, the resistance the capacitor "sees" is R ∥ R_L = 1 kΩ ∥ 1 kΩ = <b>500 Ω</b>',
          'f_c = 1 / (2π × 500 Ω × 0.1 µF) ≈ <b>3.18 kHz</b> (without the load it was 1.59 kHz, so it has been pushed up)',
          '3 kHz is a little below f_c: gain ≈ 0.5 / √(1 + (3000/3183)²) = 0.5 / 1.374 ≈ <b>0.364 (36%)</b>'
        ],
        a: 'Only 50% is left at low frequencies, f_c becomes 3.18 kHz, and about 36% of the 3 kHz interference remains. Page readings: 50% left at 300 Hz and 36% left at 3 kHz (0.498 and 0.364), which agrees. The trouble with a passive filter: once a load is connected, the signal gets smaller and the response changes too.',
        S: {
          q: 'The signal first goes through a narrow pipe R = 1 kΩ with a membrane C = 0.1 µF beside it, and a load pipe R_L = 1 kΩ is connected at the outlet. Find how much of the slow wobble remains, what the dividing speed becomes, and how much of the fast shake (3 kHz) remains.',
          steps: [
            'The slow wobble is so slow that the membrane cannot budge and acts like it is jammed tight; the water only divides between R and the load: 1 ÷ (1 + 1) = <b>50%</b> remains',
            'The load also helps the membrane "drain water", so the effective pipe the membrane sees is R in parallel with the load: 1 kΩ in parallel with 1 kΩ = <b>500 Ω</b>',
            'The dividing speed = 1 ÷ (2π × 500 Ω × 0.1 µF) ≈ <b>3180 times per second</b> (without the load it was 1590 times per second, so it has been pushed up)',
            'The fast shake at 3000 times per second is a little below the dividing frequency: 0.5 ÷ 1.374 ≈ <b>0.364 (36%)</b> remains'
          ],
          a: 'Only 50% of the slow wobble is left, the dividing frequency moves to about 3180 times per second, and about 36% of the fast shake remains. Page readings: 50% for the slow wobble and 36% for the fast shake, which agrees. With filtering by just a pipe and a membrane, once a load is connected downstream the water gets less and the dividing frequency changes too.'
        }
      }
    ]
  },
  13: {
    t: 'Comparators and oscillators',
    src: 'The numbers come from Chapter 13, step 4, the square-wave generator (R = 10 kΩ, C = 0.1 µF, R_2 = 10 kΩ, R_f = 100 kΩ; thresholds ±1.0 V and period 0.368 ms are read on the page); the faded problem changes R to 20 kΩ (reading 0.726 ms); the independent problem changes R_f to 50 kΩ (reading thresholds ±1.83 V and period 0.676 ms). The period is measured from the time between zero crossings on the page oscilloscope.',
    items: [
      {
        q: 'Square-wave generator: R_2 = 10 kΩ, R_f = 100 kΩ, R = 10 kΩ, C = 0.1 µF, output saturation levels ±11 V. Find the threshold U_T, the period T and the frequency f.',
        steps: [
          'Threshold U_T = U_OM·R_2 / (R_2 + R_f) = 11 V × 10 kΩ / 110 kΩ = <b>1.0 V</b>',
          'RC = 10 kΩ × 0.1 µF = <b>1 ms</b>',
          'Inside the brackets: 1 + 2R_2/R_f = 1 + 20/100 = 1.2, ln 1.2 ≈ <b>0.182</b>',
          'T = 2RC·ln(1 + 2R_2/R_f) = 2 × 1 ms × 0.182 ≈ <b>0.365 ms</b>, f = 1/T ≈ <b>2.74 kHz</b>'
        ],
        a: 'Threshold ±1.0 V, period 0.365 ms, frequency about 2.74 kHz. Page readings: threshold ±1.0 V, period 0.368 ms, a difference of less than 1%.',
        S: {
          q: 'A rig that keeps flipping by itself: the return pipe from the + port is R_f = 100 kΩ, R_2 = 10 kΩ goes to the tank, the pipe that fills the membrane is R = 10 kΩ, the membrane is C = 0.1 µF, and the output swings all the way to ±11. Find the two threshold water levels, the time for one full flip and the number of flips per second.',
          steps: [
            'Threshold water level = 11 × 10 kΩ ÷ (10 kΩ + 100 kΩ) = <b>±1.0</b> (the ±11 output is divided into a small share by the two pipes)',
            'Pipe × membrane = 10 kΩ × 0.1 µF = <b>1 ms</b>',
            'The threshold is much smaller than the output water level, so the membrane reaches it fairly quickly: one full flip takes 2 × 1 ms × 0.182 ≈ <b>0.365 ms</b> (0.182 is the natural log of 1.2, and 1.2 = 1 + 2 × 10 ÷ 100)',
            'Flips per second: 1 ÷ 0.365 ms ≈ <b>2740 flips</b>'
          ],
          a: 'Thresholds ±1.0, one full flip 0.365 ms, about 2740 flips per second. Page readings: thresholds ±1.0, one full flip 0.368 ms, a difference of less than 1%.'
        }
      },
      {
        q: 'Same square-wave generator, but R is changed to 20 kΩ (C is still 0.1 µF). Find the threshold and the period.',
        steps: [
          'The threshold depends only on R_2 and R_f, so it does not change: U_T = 11 × 10 / 110 = <b>1.0 V</b>',
          'RC = 20 kΩ × 0.1 µF = <b>2 ms</b> (the ln 1.2 ≈ 0.182 inside the brackets does not change either)'
        ],
        last: 'T = 2RC·ln(1 + 2R_2/R_f) = 2 × 2 ms × 0.182 ≈ <b>0.729 ms</b>, f ≈ 1.37 kHz (the page reads 0.726 ms).',
        a: 'Conclusion: when R doubles, the period exactly doubles (0.365 → 0.729 ms) and the threshold stays the same. Changing R (or C) adjusts the frequency without affecting the threshold.',
        S: {
          q: 'Same rig, but the pipe R that fills the membrane is changed to 20 kΩ (longer) and the membrane stays the same. Find the threshold water level and the time for one full flip.',
          steps: [
            'The threshold water level depends only on those two pipes (R_2, R_f), so it has not changed: still <b>±1.0</b>',
            'Pipe × membrane = 20 kΩ × 0.1 µF = <b>2 ms</b> (that 0.182 does not change either)'
          ],
          last: 'One full flip = 2 × 2 ms × 0.182 ≈ <b>0.729 ms</b> (the page reads 0.726 ms), about 1370 flips per second.',
          a: 'Conclusion: when the pipe is twice as long, the time for one full flip exactly doubles and the threshold stays the same. To make it flip more slowly, lengthen the filling pipe or use a larger membrane; there is no need to touch the threshold.'
        }
      },
      {
        q: 'One more change: R_f is set to 50 kΩ (R_2 = 10 kΩ, R = 10 kΩ and C = 0.1 µF are unchanged). Find the threshold, the period and the frequency.',
        steps: [
          'Threshold U_T = 11 × 10 kΩ / (10 kΩ + 50 kΩ) ≈ <b>1.83 V</b> (a smaller R_f means stronger feedback and a higher threshold)',
          'RC = 10 kΩ × 0.1 µF = <b>1 ms</b>',
          '1 + 2R_2/R_f = 1 + 20/50 = 1.4, ln 1.4 ≈ <b>0.336</b>',
          'T = 2 × 1 ms × 0.336 ≈ <b>0.673 ms</b>, f ≈ <b>1.49 kHz</b>'
        ],
        a: 'Threshold ±1.83 V, period 0.673 ms, frequency about 1.49 kHz. Page readings: threshold ±1.83 V, period 0.676 ms, a difference of less than 1%. Compared with the worked example: a higher threshold means it has to charge for longer before it flips, so it is slower.',
        S: {
          q: 'One more change: the return pipe R_f at the + port is shortened to 50 kΩ, everything else unchanged. Find the threshold water level, the time for one full flip and the number of flips per second.',
          steps: [
            'Threshold water level = 11 × 10 kΩ ÷ (10 kΩ + 50 kΩ) ≈ <b>±1.83</b> (a shorter return pipe pulls harder, raising the threshold)',
            'Pipe × membrane = 10 kΩ × 0.1 µF = <b>1 ms</b>',
            '1 + 2 × 10 ÷ 50 = 1.4, whose natural log is about <b>0.336</b>',
            'One full flip = 2 × 1 ms × 0.336 ≈ <b>0.673 ms</b>, about <b>1490 flips</b> per second'
          ],
          a: 'Thresholds ±1.83, one full flip 0.673 ms, about 1490 flips per second. Page readings: thresholds ±1.83, one full flip 0.676 ms, a difference of less than 1%. The higher the threshold, the longer the membrane has to charge before it flips, so it is slower than the worked example.'
        }
      }
    ]
  },
  14: {
    t: 'Power amplifiers',
    src: 'The numbers come from Chapter 14, step 3, the Class B push-pull (power supplies ±12 V, 8 Ω speaker, input 8 V; the page reads an output amplitude U_om ≈ 7.2 V, P_o = 3.09 W, P_V = 6.48 W and η = 48%); the faded problem drags the input to 6 V (reads U_om = 5.2 V, P_o = 1.59 W, P_V = 4.61 W, η = 35%); the independent problem changes the speaker to 4 Ω with input 8 V (reads U_om = 7.2 V, P_o = 6.13 W, P_V = 12.9 W, η = 48%). The power on the page is averaged over several cycles.',
    items: [
      {
        q: 'Class B push-pull: V_CC = 12 V, R_L = 8 Ω, and the page reads an output amplitude U_om ≈ 7.2 V. Find the power delivered to the speaker P_o, the power supplied by the rails P_V, the efficiency η and the heat in the two transistors P_T.',
        steps: [
          'P_o = U_om² / (2R_L) = 7.2² / (2 × 8) = 51.84 / 16 ≈ <b>3.24 W</b>',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 7.2 / (π × 8) ≈ <b>6.88 W</b>',
          'η = P_o / P_V = 3.24 / 6.88 ≈ <b>47%</b>',
          'P_T = P_V − P_o = 6.88 − 3.24 ≈ <b>3.64 W</b> (turned into heat in the two transistors)'
        ],
        a: 'By hand: P_o = 3.24 W, P_V = 6.88 W, η = 47%, P_T = 3.64 W. Page readings: 3.09 W, 6.48 W, 48%, 3.39 W. The power is off by 5–6% because the page waveform has a dead zone around the zero crossing and is not a pure sine, so the actual power is a little lower; the efficiency is almost the same (47% vs 48%).',
        S: {
          q: 'Two water pumps at ±12, the speaker is a thin pipe of 8 Ω, and the upper and lower valves push and pull in turn. With the piston pushed to 8, the page reads a water-level swing of about 7.2 at the speaker. Find the power delivered to the speaker, the power supplied by the pumps, the efficiency and the heat in the valves.',
          steps: [
            'Power delivered to the speaker = 7.2² ÷ (2 × 8) = 51.84 ÷ 16 ≈ <b>3.24 W</b>',
            'Power supplied by the pumps: each valve pumps during only half a beat, and together the two give 2 × 12 × 7.2 ÷ (3.14 × 8) ≈ <b>6.88 W</b>',
            'Efficiency = 3.24 ÷ 6.88 ≈ <b>47%</b>',
            'Everything not delivered to the speaker turns into heat: 6.88 − 3.24 ≈ <b>3.64 W</b> (in the two valves)'
          ],
          a: 'By hand: 3.24 W, 6.88 W, 47%, 3.64 W. Page readings: 3.09 W, 6.48 W, 48%, 3.39 W. The power is off by 5–6% because the page waveform has a short "handover gap" at the zero crossing and is not a pure wave, so the actual value is a little lower; the efficiency is almost the same.'
        }
      },
      {
        q: 'Same Class B push-pull, with the input reduced from 8 V to 6 V; the page reads U_om ≈ 5.2 V (R_L = 8 Ω, V_CC = 12 V). Find P_o, P_V, η and P_T.',
        steps: [
          'P_o = U_om² / (2R_L) = 5.2² / 16 = 27.04 / 16 ≈ <b>1.69 W</b>',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 5.2 / (π × 8) ≈ <b>4.97 W</b>'
        ],
        last: 'η = 1.69 / 4.97 ≈ <b>34%</b> (page 35%); P_T = 4.97 − 1.69 ≈ <b>3.28 W</b>. Page readings: P_o = 1.59 W, P_V = 4.61 W, P_T = 3.01 W, 6–9% below the hand calculation: the page waveform has a dead zone at the zero crossing and is not a pure sine.',
        a: 'Conclusion: when the output amplitude drops from 7.2 V to 5.2 V, the efficiency falls from 47% to 34%. The efficiency η = (π/4)·U_om/V_CC follows the output amplitude, so the smaller the output, the worse the bargain. Yet the heat in the two transistors, 3.28 W, is only slightly less than the 3.64 W of the worked example.',
        S: {
          q: 'Same rig, piston cut from 8 to 6; the page reads a water-level amplitude of about 5.2 at the speaker. Find the power delivered to the speaker, the power supplied by the pumps, the efficiency and the heat in the valves.',
          steps: [
            'Power delivered to the speaker = 5.2² ÷ (2 × 8) = 27.04 ÷ 16 ≈ <b>1.69 W</b>',
            'Power supplied by the pumps = 2 × 12 × 5.2 ÷ (3.14 × 8) ≈ <b>4.97 W</b>'
          ],
          last: 'Efficiency = 1.69 ÷ 4.97 ≈ <b>34%</b> (page 35%); valve heat = 4.97 − 1.69 ≈ <b>3.28 W</b>. Page readings: speaker 1.59 W, pumps 4.61 W, heat 3.01 W, 6–9% below the hand calculation (the page wave has a handover gap at the zero crossing and is not a pure wave).',
          a: 'Conclusion: push the piston a little less and the efficiency drops from 47% to 34% — the less you push, the worse the bargain. But the valve heat, 3.28 W, is about the same as the 3.64 W of the worked example.'
        }
      },
      {
        q: 'Swap in a 4 Ω speaker, input still 8 V, and the page reads U_om ≈ 7.2 V (V_CC = 12 V). Find P_o, P_V and η, and compare with the worked example.',
        steps: [
          'P_o = U_om² / (2R_L) = 51.84 / (2 × 4) ≈ <b>6.48 W</b> (halve R_L, double P_o)',
          'P_V = 2V_CC·U_om / (πR_L) = 2 × 12 × 7.2 / (π × 4) ≈ <b>13.75 W</b> (also doubles)',
          'η = 6.48 / 13.75 ≈ <b>47%</b> (same as with 8 Ω)',
          'P_T = 13.75 − 6.48 ≈ <b>7.27 W</b> (the heat in the two transistors doubles too, so you need a bigger heatsink)'
        ],
        a: 'By hand: 6.48 W, 13.75 W, 47%, 7.27 W. Page readings: 6.13 W, 12.9 W, 48%, 6.76 W. The power is off by 5–6% because the page waveform has a dead zone at the zero crossing; the efficiency is the same. Conclusion: with a 4 Ω speaker, the same voltage delivers twice the power, but the supply and the transistors also have to pay twice as much; the efficiency does not change.',
        S: {
          q: 'The speaker is changed to 4 Ω (a thicker thin pipe), the piston is still pushed to 8, and the page reads a water-level amplitude of about 7.2. Find the power delivered to the speaker, the power supplied by the pumps, the efficiency and the heat in the valves, and compare with 8 Ω.',
          steps: [
            'Power delivered to the speaker = 7.2² ÷ (2 × 4) = 51.84 ÷ 8 ≈ <b>6.48 W</b> (the speaker resistance is halved, so the power delivered doubles)',
            'Power supplied by the pumps = 2 × 12 × 7.2 ÷ (3.14 × 4) ≈ <b>13.75 W</b> (also doubles)',
            'Efficiency = 6.48 ÷ 13.75 ≈ <b>47%</b> (same as with 8 Ω)',
            'Valve heat = 13.75 − 6.48 ≈ <b>7.27 W</b> (also doubles, so the heatsink has to be bigger)'
          ],
          a: 'By hand: 6.48 W, 13.75 W, 47%, 7.27 W. Page readings: 6.13 W, 12.9 W, 48%, 6.76 W. The power is off by 5–6% (the page wave has a handover gap at the zero crossing); the efficiency is the same. Conclusion: with a 4 Ω speaker, the same swing takes twice the water flow, the pumps pay twice as much and the valves heat twice as much; the efficiency does not change.'
        }
      }
    ]
  },
  15: {
    t: 'DC power supply',
    src: 'The numbers come from Chapter 15, step 4, the capacitor filter (transformer secondary RMS 12 V, C = 1000 µF, load 150 Ω; the page reads an average U_O of 14.5 V and a ripple of 0.78 V); the faded problem drags C to 500 µF (reads 14.3 V, ripple 1.50 V); the independent problem drags the load to 300 Ω with C back at 1000 µF (reads 14.8 V, ripple 0.41 V). The ripple is the maximum minus the minimum over the most recent cycle on the page oscilloscope.',
    items: [
      {
        q: 'Bridge rectifier + capacitor filter: transformer secondary RMS U_2 = 12 V, C = 1000 µF, load R_L = 150 Ω, mains 50 Hz. Estimate the average output voltage U_O, the load current I_O and the peak-to-peak ripple ΔU.',
        steps: [
          'U_O ≈ 1.2·U_2 = 1.2 × 12 V ≈ <b>14.4 V</b> (close to the 17 V peak minus the diode drops)',
          'I_O = U_O / R_L = 14.4 V / 150 Ω ≈ <b>96 mA</b>',
          'A bridge rectifier recharges once per half-cycle, and the discharge time is about 1/(2f) = 10 ms: ΔU ≈ I_O / (2fC) = 0.096 A / (2 × 50 Hz × 1000 µF) ≈ <b>0.96 V</b>'
        ],
        a: 'Estimate: U_O ≈ 14.4 V, ripple ≈ 0.96 V. Page readings: U_O = 14.5 V (load current 97 mA), ripple 0.78 V. U_O matches; the ripple estimate is more than 20% too high, because the estimate assumes the capacitor discharges for the whole half-cycle, while in reality it starts getting topped up again before the next peak arrives, so the discharge time is shorter (the hard-core step in Chapter 15 says the same: "a little smaller in the measurement").',
        S: {
          q: 'Four check valves in a bridge + a big tank C = 1000 µF; the water level from the transformer has an RMS value of 12, the downstream load is 150 Ω, and it goes back and forth 50 times a second. Estimate the water level after the tank is topped up, the downstream water use and the height of the water-level sawtooth (the ripple).',
          steps: [
            'Water level after the tank is topped up ≈ 1.2 × 12 ≈ <b>14.4</b> (a bit below the peak of 17: each of the two check valves eats a little)',
            'Downstream water use = 14.4 ÷ 150 Ω ≈ <b>96 mA</b>',
            'The bridge tops the tank up once per half-beat, and between two top-ups the tank drains for about 10 ms: water-level drop = water use ÷ (2 × 50 × 1000 µF) = 0.096 ÷ 0.1 ≈ <b>0.96</b>'
          ],
          a: 'Estimate: water level about 14.4, sawtooth height about 0.96. Page readings: water level 14.5 (downstream use 97 mA), sawtooth 0.78. The water level matches; the sawtooth estimate is more than 20% too high, because the estimate assumes the tank drains for the whole half-beat, while in reality the tank starts refilling before the next hump reaches its top, so the drain time is shorter.'
        }
      },
      {
        q: 'Same supply, but the filter capacitor is reduced to C = 500 µF (load still 150 Ω). Estimate U_O, I_O and the peak-to-peak ripple ΔU.',
        steps: [
          'U_O barely depends on C: ≈ 1.2 × 12 V ≈ <b>14.4 V</b> (page 14.3 V)',
          'I_O = 14.4 V / 150 Ω ≈ <b>96 mA</b>'
        ],
        last: 'ΔU ≈ I_O / (2fC) = 0.096 A / (2 × 50 Hz × 500 µF) = <b>1.92 V</b> (halve C, double the ripple). Page reading 1.50 V: the estimate is about 28% too high, for the same reason as in the worked example (the actual discharge time is shorter than half a cycle); but "halve C, roughly double the ripple" also matches the page: 0.78 V → 1.50 V, about 1.9 times.',
        a: 'Conclusion: halve the capacitance and the ripple roughly doubles; the average output voltage barely changes. Want less ripple? Use a bigger capacitor (or draw less load current).',
        S: {
          q: 'Same supply, but the big tank is shrunk to C = 500 µF (downstream load still 150 Ω). Estimate the water level, the downstream water use and the sawtooth height.',
          steps: [
            'Water level after the tank is topped up barely cares about tank size: about 1.2 × 12 ≈ <b>14.4</b> (page 14.3)',
            'Downstream water use = 14.4 ÷ 150 Ω ≈ <b>96 mA</b>'
          ],
          last: 'Sawtooth height = water use ÷ (2 × 50 × 500 µF) = 0.096 ÷ 0.05 = <b>1.92</b> (half the tank, twice the sawtooth). Page reading 1.50: the estimate is about 28% too high, for the same reason as in the worked example (the actual drain time is shorter than half a beat); but "half the tank, roughly twice the sawtooth" also matches the page: 0.78 → 1.50, about 1.9 times.',
          a: 'Conclusion: half the tank gives about twice the sawtooth while the water level barely changes. Want a flatter water level? Use a bigger tank, or let the downstream use a little less water.'
        }
      },
      {
        q: 'One more change: C is back at 1000 µF and the load is changed to R_L = 300 Ω (load current halved). Estimate U_O, I_O and the peak-to-peak ripple ΔU, and compare with the worked example.',
        steps: [
          'U_O ≈ 1.2 × 12 V ≈ <b>14.4 V</b> (page 14.8 V; the diode drop is smaller at light load)',
          'I_O = U_O / R_L = 14.4 V / 300 Ω ≈ <b>48 mA</b> (half of the worked example)',
          'ΔU ≈ I_O / (2fC) = 0.048 A / (2 × 50 Hz × 1000 µF) = <b>0.48 V</b> (the ripple is halved too)'
        ],
        a: 'Estimate: U_O ≈ 14.4 V, ripple ≈ 0.48 V. Page readings: U_O = 14.8 V (load current 49 mA), ripple 0.41 V. The ripple estimate is about 17% too high, for the same reason as in the worked example; "halve the current, roughly halve the ripple" matches the page (0.78 → 0.41 V). At light load the output is closer to the peak, which is why U_O is a little above 1.2·U_2.',
        S: {
          q: 'One more change: the tank is back at 1000 µF and the downstream load is changed to 300 Ω (water use halved). Estimate the water level, the downstream water use and the sawtooth height, and compare with the worked example.',
          steps: [
            'Water level after the tank is topped up ≈ 1.2 × 12 ≈ <b>14.4</b> (page 14.8; when less water is drawn, the check valves eat less)',
            'Downstream water use = 14.4 ÷ 300 Ω ≈ <b>48 mA</b> (half of the worked example)',
            'Sawtooth height = 0.048 ÷ (2 × 50 × 1000 µF) = <b>0.48</b> (halved too)'
          ],
          a: 'Estimate: water level ≈ 14.4, sawtooth ≈ 0.48. Page readings: water level 14.8 (downstream use 49 mA), sawtooth 0.41. The sawtooth estimate is about 17% too high, for the same reason as in the worked example; "halve the water use, roughly halve the sawtooth" matches the page (0.78 → 0.41). With less water drawn the level is closer to the top of the humps, which is why it is a little above the estimate.'
        }
      }
    ]
  },
  16: {
    t: 'MOS common-source amplifier',
    src: 'Numbers come from Chapter 16, steps 4 and 7 (V_DD = 12 V, R_g1 = 200 kΩ, R_g2 = 100 kΩ, R_d = 10 kΩ, R_s = 2 kΩ, K = 0.5 mA/V², U_th = 2 V; measured U_G = 4.00 V, U_S = 1.00 V, U_D = 7.00 V, I_D = 0.50 mA, g_m = 1.00 mS, A_u: −10.0 with C_s, −3.33 without C_s); the fade-out question changes R_d to 15 kΩ (measured U_D = 4.50 V, A_u = −15.0); the independent question at step 8 has a 10 kΩ source resistance (measured u_i/u_s = 0.870).',
    items: [
      {
        q: 'Voltage-divider-biased common-source amplifier: V_DD = 12 V, R_g1 = 200 kΩ, R_g2 = 100 kΩ, R_d = 10 kΩ, R_s = 2 kΩ, device K = 0.5 mA/V², U_th = 2 V. Find the Q point (U_G, I_D, U_GS, U_D), plus g_m and A_u with bypass capacitor C_s.',
        steps: [
          'The gate draws no current: U_G = 12 × 100/(200 + 100) = <b>4 V</b>',
          'Use mA for current and kΩ for resistance: U_GS = 4 − 2·I_D, I_D = 0.5(U_GS − 2)²; substituting and tidying up gives 2I_D² − 5I_D + 2 = 0, so I_D = 2 mA or <b>0.5 mA</b>. At I_D = 2 mA, U_GS = 0 < U_th, so reject it',
          'U_GS = 4 − 2 × 0.5 = <b>3 V</b>, U_D = 12 − 0.5 mA × 10 kΩ = <b>7 V</b>, U_DS = 7 − 1 = 6 V ≥ U_GS − U_th = 1 V, so it is in the constant-current region',
          'g_m = 2K(U_GS − U_th) = 2 × 0.5 × 1 = <b>1 mS</b>; with C_s, A_u = −g_m R_d = <b>−10</b>'
        ],
        a: 'U_G = 4 V, I_D = 0.5 mA, U_GS = 3 V, U_D = 7 V, g_m = 1 mS, A_u = −10. On the page: U_G 4.00 V, U_S 1.00 V, U_D 7.00 V, I_D 0.50 mA, g_m 1.00 mS, A_u −10.0 — everything matches. Without C_s, A_u = −10/(1 + 1 × 2) = −3.33, and the page shows −3.33 as well.',
        S: {
          q: 'Solenoid-valve amplifier: water pressure 12, two inlet divider pipes of 200 kΩ and 100 kΩ, outlet pipe R_d = 10 kΩ, source pipe R_s = 2 kΩ, valve K = 0.5, minimum pull 2. Find the pull U_GS, flow I_D, outlet water level U_D, g_m, and the voltage gain with the bypass membrane.',
          steps: [
            'The electromagnet uses no water: gate water level = 12 × 100/(200 + 100) = <b>4</b>',
            'Pull U_GS = 4 − 2·I_D, flow I_D = 0.5(U_GS − 2)². Rearranging gives 2I_D² − 5I_D + 2 = 0, so I_D = 2 or <b>0.5 mA</b>. At I_D = 2, U_GS = 0, below the minimum pull, so the valve never opens — reject it',
            'U_GS = 4 − 2 × 0.5 = <b>3</b>, outlet water level U_D = 12 − 0.5 × 10 = <b>7</b>, in the constant-current region',
            'g_m = 2 × 0.5 × (3 − 2) = <b>1 mS</b>, A_u = −g_m R_d = <b>−10</b>'
          ],
          a: 'Gate water level 4, pull 3, flow 0.5 mA, outlet water level 7, g_m = 1 mS, gain −10. All the page readings match; without the bypass membrane the gain becomes −3.33, and the page shows −3.33 too.'
        }
      },
      {
        q: 'Same circuit, but with R_d changed to 15 kΩ (C_s in place). Find U_D and U_DS, check whether it is still in the constant-current region, then find A_u.',
        steps: [
          'R_d does not affect U_G, I_D or U_GS: still 4 V, 0.5 mA, 3 V, g_m = 1 mS',
          'U_D = 12 − 0.5 mA × 15 kΩ = <b>4.5 V</b> (page 4.50 V)'
        ],
        last: 'U_DS = 4.5 − 1 = 3.5 V ≥ U_GS − U_th = 1 V, still in the constant-current region. A_u = −g_m R_d = −1 × 15 = <b>−15</b> (page −15.0).',
        a: 'Conclusion: as R_d increases, A_u grows in proportion, the Q-point current stays the same, and the drain voltage drops; if R_d is too large, U_D falls below U_GS − U_th into the triode region and amplification distorts.',
        S: {
          q: 'Same amplifier, only the outlet pipe R_d is changed to 15 kΩ (bypass membrane in place). Find the outlet water level, check whether the valve is still in the constant-current region, then find the gain.',
          steps: [
            'R_d does not affect the gate level, flow or pull: still 4, 0.5 mA, 3, g_m = 1 mS',
            'Outlet water level U_D = 12 − 0.5 × 15 = <b>4.5</b> (page 4.50)'
          ],
          last: 'U_DS = 4.5 − 1 = 3.5, greater than U_GS − U_th = 1, still in the constant-current region. Gain = −1 × 15 = <b>−15</b> (page −15.0).',
          a: 'Conclusion: the fatter the outlet pipe (the larger R_d), the larger the gain, with the flow unchanged and the outlet level lower; if R_d is too large, the outlet level drops below the constant-current region and the signal gets its shape clipped.'
        }
      },
      {
        q: 'One more change: the source resistance is R_sig = 10 kΩ and the amplifier input resistance is R_i = R_g1 ∥ R_g2. Find R_i, and the fraction of the source voltage u_s that reaches the amplifier input u_i.',
        steps: [
          'R_i = 200 ∥ 100 = 200 × 100/(200 + 100) ≈ <b>66.7 kΩ</b>',
          'u_i/u_s = R_i/(R_i + R_sig) = 66.7/(66.7 + 10) = <b>0.870</b>'
        ],
        a: 'R_i ≈ 66.7 kΩ, u_i/u_s = 0.87. The page reading is 0.870, which matches. For comparison: the same 10 kΩ source resistance driving the Chapter 4 common-emitter amplifier (R_i about 1.3 kΩ) gives u_i/u_s of only 0.11. The gate draws almost no current, so a MOS amplifier is friendlier to high-resistance sources.',
        S: {
          q: 'One more change: the source has its own resistance R_sig = 10 kΩ, and the equivalent resistance at the amplifier inlet is R_i = the two divider pipes in parallel. Find R_i, and the fraction of the source voltage that reaches the amplifier.',
          steps: [
            'R_i = 200 ∥ 100 ≈ <b>66.7 kΩ</b>',
            'Fraction that gets in = 66.7/(66.7 + 10) = <b>0.870</b>'
          ],
          a: 'R_i ≈ 66.7 kΩ, fraction that gets in 0.87. The page reading is 0.870, which matches. For comparison: the same source into the Chapter 4 BJT amplifier (inlet equivalent resistance about 1.3 kΩ) leaves only 0.11. The electromagnet draws no water, so a high-resistance source can still drive it.'
        }
      }
    ]
  },
  17: {
    t: 'Using an op-amp in practice',
    src: 'Numbers come from Chapter 17, steps 2, 4 and 9 (non-inverting amplifier R_f = 10 kΩ, R_1 = 1 kΩ; supply line L_s = 100 nH, R_s = 0.5 Ω, output stage step of 20 mA/10 ns, page measures 210 mV with no capacitor; R_in = 10 kΩ, 30 V accidentally applied, page clamps at 12.7 V and 1.73 mA; +5 V single supply with 2.5 V bias, ordinary op-amp swing ±1.0 V, page measures about 70% clipping).',
    items: [
      {
        q: 'The supply line has stray inductance L_s = 100 nH and resistance R_s = 0.5 Ω. The op-amp output stage suddenly draws an extra 20 mA in 10 ns. Estimate the largest dip at the supply pin, and how much of it comes from the inductance and how much from the resistance.',
        steps: [
          'Rate of change of current di/dt = 20 mA ÷ 10 ns = <b>2×10⁶ A/s</b>',
          'Across the inductance, U_L = L·di/dt = 100 nH × 2×10⁶ A/s = <b>0.2 V</b>',
          'Across the resistance, U_R = 0.5 Ω × 20 mA = <b>10 mV</b>, for a total of about <b>0.21 V</b>'
        ],
        a: 'The supply pin dips by up to about 0.21 V, of which the inductance accounts for 0.2 V and the resistance only 10 mV. Page reading: 210 mV peak-to-peak with no decoupling capacitor, which matches. That is why the decoupling capacitor has to sit right at the supply pin, to "short around" that inductance.',
        S: {
          q: 'Supply pipe inertia 100 nH, resistance 0.5 Ω. The valve outlet suddenly lets out an extra 20 mA of water in 10 ns. Estimate the largest drop in water level at the supply outlet, and how much of it comes from inertia and how much from resistance.',
          steps: [
            'Rate of change of flow = 20 mA ÷ 10 ns = <b>2×10⁶ A/s</b>',
            'The drop pushed out by inertia = 100 nH × 2×10⁶ = <b>0.2 V</b>',
            'The drop caused by resistance = 0.5 Ω × 20 mA = <b>10 mV</b>, total about <b>0.21 V</b>'
          ],
          a: 'The water level at the supply outlet drops by up to about 0.21 V, almost all of it from inertia. Page reading 210 mV, which matches. The little water tank has to sit right next to the supply outlet.'
        }
      },
      {
        q: 'The input has R_in = 10 kΩ in series, and two diodes clamp the input pin at V_CC + 0.7 V = 12.7 V. The input pin is accidentally connected to +30 V: find the current through R_in. The op-amp input pin\'s absolute maximum rating is the supply ±0.3 V (12.3 V); by how much is it exceeded without protection?',
        steps: [
          'Without protection: the input pin goes straight to 30 V, exceeding the rating by 30 − 12.3 = <b>17.7 V</b>',
          'With protection the input pin is clamped at <b>12.7 V</b>, and all the excess voltage sits across R_in: 30 − 12.7 = 17.3 V'
        ],
        last: 'Current I = 17.3 V ÷ 10 kΩ = <b>1.73 mA</b> (page 1.73 mA).',
        a: 'Conclusion: without protection the rating is exceeded by 17.7 V; with protection the input pin sits at 12.7 V and the current is 1.73 mA, limited by R_in. If R_in is shorted, the current is no longer limited and the diodes will burn out.',
        S: {
          q: 'The inlet has a current-limiting thin pipe R_in = 10 kΩ in series, and two check valves clamp the water level at the pump level + 0.7 = 12.7. The inlet is accidentally connected to a high water level of 30: find the flow through the thin pipe. The inlet is only allowed up to 12.3; by how much is that exceeded without protection?',
          steps: [
            'Without protection: the inlet goes straight to 30, exceeding the allowed value by 30 − 12.3 = <b>17.7</b>',
            'With protection the inlet is clamped at <b>12.7</b>, and the whole excess drop sits across R_in: 30 − 12.7 = 17.3'
          ],
          last: 'Flow = 17.3 ÷ 10 kΩ = <b>1.73 mA</b> (page 1.73 mA).',
          a: 'Conclusion: without protection it exceeds by 17.7; with protection it is clamped at 12.7, with a flow of 1.73 mA, limited by the current-limiting thin pipe.'
        }
      },
      {
        q: '+5 V single supply, 2.5 V bias, gain 11, input peak 0.2 V. An ordinary op-amp swings 2.5 ± 1.0 V at the output; a rail-to-rail one 2.5 ± 2.45 V. Find the maximum input amplitude without clipping for both types, and say whether the ordinary op-amp clips at 0.2 V input.',
        steps: [
          'Ordinary op-amp: maximum input = 1.0 V ÷ 11 = <b>90.9 mV</b>',
          'Rail-to-rail: maximum input = 2.45 V ÷ 11 = <b>223 mV</b> (2.45/11 = 222.7 mV)',
          'At 0.2 V input the ideal output amplitude = 11 × 0.2 = 2.2 V'
        ],
        last: '2.2 V is larger than the ordinary op-amp\'s 1.0 V, so it clips; the fraction of time clipped = 1 − (2/π)·arcsin(1.0/2.2) ≈ <b>70%</b> (page about 70%). The rail-to-rail 2.45 V is larger than 2.2 V, so no clipping.',
        a: 'Conclusion: the ordinary op-amp takes at most 91 mV without clipping, and clips for about 70% of the time at 0.2 V; a rail-to-rail one takes up to 223 mV and passes 0.2 V in full. Adding the bias only answers "where does the negative half-cycle go" — how far the output can swing still depends on the op-amp.',
        S: {
          q: 'Single water pump at +5, padded with a 2.5 half-height water level, gain 11, piston pushing 0.2 V. An ordinary valve outlet can only swing 2.5 ± 1.0, a rail-to-rail valve 2.5 ± 2.45. Find the maximum push without clipping for both valves, and say whether the ordinary valve gets clipped at 0.2 V.',
          steps: [
            'Ordinary valve: maximum push = 1.0 ÷ 11 = <b>90.9 mV</b>',
            'Rail-to-rail valve: maximum push = 2.45 ÷ 11 ≈ <b>223 mV</b>',
            'Pushing 0.2 V, the ideal swing amplitude = 11 × 0.2 = 2.2'
          ],
          last: '2.2 is larger than the ordinary valve\'s 1.0, so it gets clipped for about <b>70%</b> of the time (page about 70%); the rail-to-rail 2.45 is larger than 2.2, so it passes in full.',
          a: 'Conclusion: the ordinary valve takes at most 91 mV and is clipped about 70% of the time at 0.2 V; rail-to-rail takes up to 223 mV. Padding the water to half height does not mean it will never clip.'
        }
      }
    ]
  },
  18: {
    t: 'Debugging and measurement',
    src: 'Numbers come from Steps 2, 4 and 6 of Chapter 18 (10 V across a 1 MΩ/1 MΩ divider, 10 MΩ multimeter, the page reads 4.76 V; ×10 probe R_1 = 9 MΩ, R_2 = 1 MΩ, C_2 = 135 pF, at 12 pF the page reads 82%; a 100 MHz oscilloscope looking at a 5 ns edge reads 6.1 ns on the page).',
    items: [
      {
        q: '10 V is divided by R_1 = R_2 = 1 MΩ, so the test point should be 5.00 V. You measure it with a 10 MΩ multimeter. What do you read, and how big is the error?',
        steps: [
          'The meter\'s 10 MΩ sits in parallel with the lower 1 MΩ: 1 MΩ ∥ 10 MΩ = <b>0.909 MΩ</b>',
          'Reading = 10 × 0.909/(1 + 0.909) = <b>4.76 V</b>',
          'Error = 4.76/5.00 − 1 = <b>−4.8%</b>'
        ],
        a: 'Reading 4.76 V, about 4.8% below the theoretical value. The page reads 4.76 V — it matches. The equivalent resistance at the test point (0.5 MΩ) is only 20 times smaller than the meter\'s input resistance (10 MΩ), and the meter already pulls it down noticeably; with a 100 kΩ divider the error is only about 0.5%.',
        S: {
          q: 'A big pump at 10 feeds two 1 MΩ thin pipes dividing the water level; the test point would be 5.00. Connect a water meter with a 10 MΩ measuring tube. What does it read, and by what percentage did it drop?',
          steps: [
            'The 10 MΩ measuring tube joins the lower 1 MΩ one in parallel; total resistance = <b>0.909 MΩ</b>',
            'Reading = 10 × 0.909/(1 + 0.909) = <b>4.76</b>',
            'It dropped by 4.76/5.00 − 1 = <b>−4.8%</b>'
          ],
          a: 'Reading 4.76, down about 4.8%. The page reads 4.76 — it matches. The thicker the outlet tube at the test point, the smaller the effect of the water meter drinking from it.'
        }
      },
      {
        q: 'In a ×10 probe R_1 = 9 MΩ, and the oscilloscope input is R_2 = 1 MΩ ∥ C_2 = 135 pF. Find the compensation capacitor C_1; if C_1 is set to 12 pF, what fraction of the expected value is displayed right when the edge arrives?',
        steps: [
          'Compensation condition R_1·C_1 = R_2·C_2, so C_1 = R_2·C_2/R_1 = 1 MΩ × 135 pF ÷ 9 MΩ = <b>15 pF</b>',
          'With C_1 = 12 pF, right at the edge only the capacitive divider acts: 12/(12 + 135) = <b>0.0816</b>',
          'The divider ratio it should have is 1/10 = 0.1'
        ],
        last: '0.0816 ÷ 0.1 = <b>82%</b> (page 82%): the edge starts at only 82% of the expected value and then creeps up, so the top of the square wave "sags".',
        a: 'Conclusion: C_1 = 15 pF is just right; 12 pF is undercompensated, the edge is only 82% and the top sags; 18 pF is overcompensated, 118%, with a spike on the edge.',
        S: {
          q: 'In a ×10 probe the big thin tube is R_1 = 9 MΩ and the oscilloscope input is a thin tube R_2 = 1 MΩ plus a little basin C_2 = 135 pF. Find the adjustable little basin C_1 that flattens the square wave; if it is set to 12 pF, what fraction of the expected value is displayed right when the edge arrives?',
          steps: [
            'Both sides need the same ratio: C_1 = R_2·C_2/R_1 = 1 MΩ × 135 pF ÷ 9 MΩ = <b>15 pF</b>',
            'With C_1 = 12 pF, the share right at the edge = 12/(12 + 135) = <b>0.0816</b>',
            'The share it should be is 1/10 = 0.1'
          ],
          last: '0.0816 ÷ 0.1 = <b>82%</b> (page 82%): the edge starts at only 82% of the expected value, and the top of the square wave sags.',
          a: 'Conclusion: 15 pF is just right; 12 pF is tuned too small, only 82%, the top sags; 18 pF is tuned too large, 118%, with a spike.'
        }
      },
      {
        q: 'An oscilloscope has a bandwidth of 100 MHz and measures an edge with a true rise time of 5 ns. What rise time does the screen show? Roughly what is the highest frequency component of this edge, and how large should the oscilloscope bandwidth be?',
        steps: [
          'The oscilloscope\'s own rise time t_r = 0.35/BW = 0.35 ÷ 100 MHz = <b>3.5 ns</b>',
          'Displayed value = √(5² + 3.5²) = √37.25 = <b>6.1 ns</b> (22% too large)',
          'Highest frequency component of the edge ≈ 0.35/5 ns = <b>70 MHz</b>'
        ],
        last: 'The bandwidth should be ≥ 3–5 × 70 MHz = <b>210–350 MHz</b> (the page shows 6.1 ns at 100 MHz and 5.1 ns at 350 MHz).',
        a: 'Conclusion: a 100 MHz oscilloscope shows a 5 ns edge as about 6.1 ns, 22% too large; to measure accurately, use a bandwidth of at least 3–5 times the highest frequency component, that is 210–350 MHz.',
        S: {
          q: 'A 100 MHz water-level recorder tries to record a real 5 ns fast edge. What rise time does it show? Roughly what is the fastest component in this edge, and how large should the recorder bandwidth be?',
          steps: [
            'The recorder itself needs 0.35 ÷ 100 MHz = <b>3.5 ns</b> to follow a step',
            'Displayed value = √(5² + 3.5²) = √37.25 = <b>6.1 ns</b> (22% too slow)',
            'The fastest component in the edge ≈ 0.35/5 ns = <b>70 MHz</b>'
          ],
          last: 'The bandwidth should be at least 3–5 × 70 MHz = <b>210–350 MHz</b> (the page shows 6.1 ns at 100 MHz and 5.1 ns at 350 MHz).',
          a: 'Conclusion: a 100 MHz recorder records a 5 ns edge as about 6.1 ns, 22% too slow; to record it accurately, the bandwidth should be at least 3–5 times the fastest component.'
        }
      }
    ]
  },
  19: {
    t: 'The signal-conditioning chain and ADC',
    src: 'Numbers come from Steps 2, 4 and 6 of Chapter 19 (load cell full scale 10 mV, instrumentation amplifier G = 330, 12-bit 0–3.3 V ADC: at 3 kg the page reads code 2458; with 5 mV of 50 Hz interference, a first-order RC leaves 0.98 mV on the page, about 402 codes; a +0.1% reference drift gives a full-scale code of 4091.9 on the page).',
    items: [
      {
        q: 'A load cell has a full scale of 10 mV (5 kg); the instrumentation amplifier has G = 330 and the ADC is 12-bit, 0–3.3 V. Put 3 kg on it and find the sensor output, the amplified voltage and the code.',
        steps: [
          '3 kg is 3/5 = 60% of full scale: sensor output = 10 mV × 0.6 = <b>6.0 mV</b>',
          'After amplification = 6.0 mV × 330 = <b>1.98 V</b>',
          'Code = 1.98 V ÷ 3.3 V × 4096 = 2457.6, rounded to <b>2458</b>'
        ],
        a: 'Sensor 6.0 mV, amplified 1.98 V, code 2458. The page reads 2458 — it matches. Each code is about 1.22 g.',
        S: {
          q: 'On a 5 kg scale, the little piston pushes out 10 mV at full scale, the amplifying valve amplifies 330 times, and the measuring stick is 12-bit with a 3.3 V range. Put 3 kg on it: how high is the water level, and which division do you read?',
          steps: [
            '3 kg is 60% of full scale: the little piston pushes out 10 mV × 0.6 = <b>6.0 mV</b>',
            'Amplified 330 times: 6.0 mV × 330 = <b>1.98 V</b>',
            'Divisions = 1.98 ÷ 3.3 × 4096 = 2457.6, rounded to <b>2458</b>'
          ],
          a: '6.0 mV, amplified to 1.98 V, reading division 2458. The page reads 2458 — it matches. One division is about 1.22 g.'
        }
      },
      {
        q: 'The sensor has 5 mV of 50 Hz interference; after amplification by G = 330 it enters a first-order RC low-pass (f₀ ≈ 10 Hz). Find the attenuation at 50 Hz, the residual at the sensor, and how many codes that is (12-bit, 3.3 V).',
        steps: [
          '50 Hz is 5 times f₀: |A| = 1/√(1 + 5²) = <b>0.196</b>',
          'Residual at the sensor = 5 mV × 0.196 = <b>0.98 mV</b>, nearly 10% of the 10 mV full scale',
          'At the amplifier output = 5 mV × 330 = 1.65 V, after the first-order filter 0.32 V, divided by 1 LSB (0.806 mV) ≈ <b>400 codes</b>'
        ],
        a: 'Left at 0.196 times, 0.98 mV at the sensor, about 400 codes (page 402). One stage is not enough; switch to a second-order filter (0.040, about 82 codes) plus digital averaging.',
        S: {
          q: 'There is 5 mV of 50 Hz wobble at the little piston end; after amplification by 330 it goes into one thin tube plus rubber membrane (corner about 10 Hz). To what fraction is the wobble cut? How much is left at the little piston end? How many divisions on the measuring stick is that?',
          steps: [
            '50 Hz is 5 times the corner: cut to 1/√(1 + 5²) = <b>0.196</b>',
            'The little piston end has 5 mV × 0.196 = <b>0.98 mV</b> left, nearly 10% of the 10 mV full scale',
            'After amplification the wobble is 5 mV × 330 = 1.65 V, after filtering 0.32 V, divided by one division 0.806 mV ≈ <b>400 divisions</b>'
          ],
          a: 'Cut to 0.196 times, 0.98 mV left at the little piston end, about 400 divisions jumping (page 402). One stage is not enough; you need two stages (0.040, about 82 divisions) plus averaging.'
        }
      },
      {
        q: 'A 12-bit ADC has a reference voltage that drifts by +0.1%. What is the code at a full-scale input of 3.3 V, and how many LSB too low is it? What about 3 kg (1.98 V)?',
        steps: [
          'Full scale: code = 4096 ÷ 1.001 = <b>4091.9</b>, low by 4096 − 4091.9 = <b>4.1</b> LSB',
          '3 kg: ideal code 2457.6, after drift 2457.6 ÷ 1.001 = 2455.1, <b>2.5</b> codes short'
        ],
        last: '2.5 codes × 1.22 g ≈ <b>3 g</b> (page: full scale 4091.9, at 3 kg 2.5 codes short).',
        a: 'Full scale is about 4.1 LSB low, at 3 kg about 2.5 codes short, about 3 g. With a 12-bit ADC and a 0.1% reference, the lowest 2 bits are already untrustworthy.',
        S: {
          q: 'A 12-bit measuring stick has its scale plate (reference) stretched by 0.1%. What do you read when the water level is full (3.3 V)? How many divisions short? What about 3 kg (1.98 V)?',
          steps: [
            'Full: reading = 4096 ÷ 1.001 = <b>4091.9</b>, short by 4096 − 4091.9 = <b>4.1</b> divisions',
            '3 kg: normally 2457.6, with the longer plate 2457.6 ÷ 1.001 = 2455.1, <b>2.5</b> divisions short'
          ],
          last: '2.5 divisions × 1.22 g ≈ <b>3 g</b> (page: full 4091.9, at 3 kg 2.5 divisions short).',
          a: 'At full it reads about 4.1 divisions short, at 3 kg about 2.5 divisions short, about 3 g. With the scale plate drifting 0.1%, the lowest 2 divisions are already untrustworthy.'
        }
      }
    ]
  }
});
