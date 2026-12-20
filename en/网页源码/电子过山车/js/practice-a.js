/* 第 5–10 章的"算一算"三题渐隐（格式见 practice.js 文件头）。
   数字全部在页面上实测：用各章"自己玩"沙盒步改参数后读 W.info / P.cu；手算与页面读数的差在题里写明。 */
Object.assign(window.Practice = window.Practice || {}, {
  5: {
    t: 'Voltage-divider bias',
    src: 'Numbers from Chapter 5: step 3 (R_b1 = 30 kΩ, I_CQ = 1.81 mA, U_CEQ = 4.39 V; after changing β = 200, I_CQ = 1.87 mA; without C_e, A_u ≈ −1.2); re-measured in "Play it yourself" after switching to R_b1 = 40 kΩ and to the pair R_b1 = 20 kΩ, R_e = 2.2 kΩ. U_BE is taken as 0.7 V, the page actually gives about 0.67 V; also the base current draws a little from the divider node, so U_B is slightly below 3 V (page: 2.86 V), which makes the hand-calculated I_CQ about 5% too high.',
    items: [
      {
        q: 'V_CC = 12 V, R_b1 = 30 kΩ, R_b2 = 10 kΩ, R_e = 1.2 kΩ, R_C = 3 kΩ, R_L = 3 kΩ, β = 100, U_BE ≈ 0.7 V. Find U_BQ, I_CQ, U_CEQ, then A_u without C_e.',
        steps: [
          'U_BQ ≈ R_b2/(R_b1 + R_b2)·V_CC = 10/(30 + 10) × 12 V = <b>3.0 V</b> (page: 2.86 V — the base current pulls a little current out of the divider node)',
          'I_EQ = (U_BQ − U_BEQ)/R_e = (3.0 − 0.7) V / 1.2 kΩ ≈ <b>1.9 mA</b>, I_CQ ≈ I_EQ ≈ <b>1.9 mA</b> (page: 1.81 mA, about 5% off)',
          'U_CEQ ≈ V_CC − I_CQ(R_C + R_e) = 12 − 1.9 mA × 4.2 kΩ ≈ <b>4.0 V</b> (page: 4.39 V, a 0.4 V difference, also because U_B is slightly below 3 V). Several volts of headroom to saturation — it is in the active region.',
          'No C_e: r_be ≈ 26 mV / I_BQ = 26 mV / 19 µA ≈ 1.37 kΩ, R_L′ = R_C ∥ R_L = 1.5 kΩ; A_u = −β·R_L′ / [r_be + (1+β)R_e] = −100 × 1.5 / (1.37 + 101 × 1.2) ≈ <b>−1.2</b> (page: −1.2)'
        ],
        a: 'Conclusion: the Q-point is at I_CQ ≈ 1.9 mA, U_CEQ ≈ 4 V; without C_e, A_u ≈ −1.2 — stable but hardly amplifying. Now change β to 200: β does not appear in the formula at all, and on the page I_CQ only goes from 1.81 mA to 1.87 mA (about +3%), whereas fixed bias would double it.',
        S: {
          q: 'Water pump 12 V; the control port has an upper narrow pipe R_b1 = 30 kΩ and a lower drain narrow pipe R_b2 = 10 kΩ; the outlet narrow pipe is R_e = 1.2 kΩ, the valve inlet narrow pipe is R_C = 3 kΩ, the downstream load narrow pipe is 3 kΩ, and the valve amplifies 100 times. Find the control-port water level, the resting main-pipe flow, and the drop across the valve, then the gain without the bypass membrane.',
          steps: [
            'Control-port water level = 12 V × 10/(30 + 10) = <b>3.0 V</b> (the two narrow pipes split the water level in proportion to their lengths; page: 2.86 V, because the control port also draws a small stream)',
            'Outlet water level = 3.0 − 0.7 = 2.3 V, main-pipe flow = outlet water level ÷ outlet narrow pipe = 2.3 V ÷ 1.2 kΩ ≈ <b>1.9 mA</b> (page: 1.81 mA, about 5% off)',
            'Drop across the valve = 12 − 1.9 mA × (3 + 1.2) kΩ ≈ <b>4.0 V</b> (page: 4.39 V; the difference comes from the control-port water level being slightly below 3 V). Several volts of drop remain — the valve is not at the bottom.',
            'No bypass membrane: gain ≈ inlet and load narrow pipes in parallel (1.5 kΩ) ÷ outlet narrow pipe (1.2 kΩ) ≈ <b>1.2 times</b> (page: 1.2, opposite direction)'
          ],
          a: 'Conclusion: resting flow about 1.9 mA, valve drop about 4 V; without a bypass membrane it amplifies only about 1.2 times. Now swap in a looser valve (200 times): the flow only goes from 1.81 mA to 1.87 mA, because the flow depends only on the outlet narrow pipe, not on how loose the valve is.'
        }
      },
      {
        q: 'Same circuit, only R_b1 is changed to 40 kΩ. Find the Q-point and explain roughly how I_CQ changes if the transistor is replaced with β = 200.',
        steps: [
          'U_BQ = 10/(40 + 10) × 12 V = <b>2.4 V</b>',
          'I_EQ = (2.4 − 0.7) V / 1.2 kΩ ≈ <b>1.4 mA</b>, so I_CQ ≈ <b>1.4 mA</b> (page: 1.34 mA)'
        ],
        last: 'U_CEQ = V_CC − I_CQ(R_C + R_e) = 12 − 1.4 mA × 4.2 kΩ ≈ <b>6.1 V</b> (page: 6.35 V, about 4% off). Right around half of V_CC: the signal has room both up and down.',
        a: 'Conclusion: the Q-point sits near 1.4 mA and 6 V. β is not in the formula, so with β = 200, I_CQ hardly moves: on the page 1.34 mA → 1.39 mA (+4%); with fixed bias the same transistor swap would double I_C.',
        S: {
          q: 'Same water circuit, only the upper narrow pipe at the control port is changed to 40 kΩ. Find the resting flow and valve drop, and explain roughly how the flow changes with a looser valve (200 times).',
          steps: [
            'Control-port water level = 12 V × 10/(40 + 10) = <b>2.4 V</b>',
            'Outlet water level = 2.4 − 0.7 = 1.7 V, flow = 1.7 V ÷ 1.2 kΩ ≈ <b>1.4 mA</b> (page: 1.34 mA)'
          ],
          last: 'Drop across the valve = 12 − 1.4 mA × (3 + 1.2) kΩ ≈ <b>6.1 V</b> (page: 6.35 V, about 4% off). It lands midway between pump and tank: the wobble has room both up and down.',
          a: 'Conclusion: flow about 1.4 mA, drop about 6 V. The flow depends only on the control-port water level and the outlet narrow pipe, not on how loose the valve is, so with a looser valve the page flow only goes from 1.34 mA to 1.39 mA (+4%); in the fixed-bias version, the same valve swap would double the flow.'
        }
      },
      {
        q: 'One more set: R_b1 = 20 kΩ, R_b2 = 10 kΩ, R_e = 2.2 kΩ, everything else unchanged (V_CC = 12 V, R_C = R_L = 3 kΩ, β = 100). Find U_BQ, I_CQ, U_CEQ, then A_u without C_e.',
        steps: [
          'U_BQ = 10/(20 + 10) × 12 V = <b>4.0 V</b> (page: 3.90 V)',
          'I_EQ = (4.0 − 0.7) V / 2.2 kΩ = <b>1.5 mA</b>, I_CQ ≈ <b>1.5 mA</b> (page: 1.46 mA)',
          'U_CEQ = 12 − 1.5 mA × (3 + 2.2) kΩ = 12 − 7.8 = <b>4.2 V</b> (page: 4.40 V)',
          'No C_e: A_u ≈ −R_L′/R_e = −1.5 kΩ / 2.2 kΩ ≈ <b>−0.68</b> (page: −0.7). The fuller expression −β·R_L′/[r_be + (1+β)R_e], with r_be ≈ 26 mV/15 µA ≈ 1.7 kΩ: −150/(1.7 + 222) ≈ −0.67 — same thing'
        ],
        a: 'Conclusion: Q-point I_CQ ≈ 1.5 mA, U_CEQ ≈ 4.2 V (in the active region); without C_e, |A_u| < 1 — a larger R_e is more stable but amplifies less. With C_e added, A_u = −β·R_L′/r_be ≈ −100 × 1.5 / 1.7 ≈ −87; page: −82 (the page I_CQ is slightly smaller and r_be slightly larger, about 5% off).',
        S: {
          q: 'One more set: upper narrow pipe 20 kΩ, lower drain narrow pipe 10 kΩ, outlet narrow pipe changed to 2.2 kΩ, everything else unchanged (pump 12 V, inlet and load narrow pipes both 3 kΩ, valve 100 times). Find the control-port water level, resting flow, valve drop, then the gain without the bypass membrane.',
          steps: [
            'Control-port water level = 12 V × 10/(20 + 10) = <b>4.0 V</b> (page: 3.90 V)',
            'Outlet water level = 4.0 − 0.7 = 3.3 V, flow = 3.3 V ÷ 2.2 kΩ = <b>1.5 mA</b> (page: 1.46 mA)',
            'Drop across the valve = 12 − 1.5 mA × (3 + 2.2) kΩ = 12 − 7.8 = <b>4.2 V</b> (page: 4.40 V)',
            'No bypass membrane: gain ≈ inlet and load narrow pipes in parallel (1.5 kΩ) ÷ outlet narrow pipe (2.2 kΩ) ≈ <b>0.68 times</b> (page: 0.7)'
          ],
          a: 'Conclusion: flow about 1.5 mA, drop about 4.2 V; without the bypass membrane, the outlet narrow pipe is thicker (longer) than the inlet side, so even a 1x wobble is not amplified. The longer the outlet narrow pipe, the more stable but the less it amplifies. With the bypass membrane added, the wobble gets a detour and the gain comes back to about 87 times (page: 82, about 5% off).'
        }
      }
    ]
  },

  6: {
    t: 'The three basic configurations',
    src: 'Numbers from Chapter 6: step 2 (common emitter, R_s = 20 kΩ, u_i/u_s = 6%, A_u ≈ −103), step 5 (common collector with a 100 Ω load, A_u = 0.87), step 7 (common base, R_s = 50 Ω, u_i/u_s = 22%, A_u ≈ 104); question 3 was re-measured in "Play it yourself" with R_s changed to 200 Ω and R_L to 6 kΩ for the common-base circuit. The quiescent point is I_CQ ≈ 1.8 mA, so r_be ≈ 26 mV / 18 µA ≈ 1.4 kΩ (β = 100, R_C = R_L = 3 kΩ, R_e = 1.2 kΩ, R_b1 ∥ R_b2 = 7.5 kΩ).',
    items: [
      {
        q: 'Common-emitter circuit: R_C = R_L = 3 kΩ, R_b1 ∥ R_b2 = 7.5 kΩ, β = 100, r_be ≈ 1.4 kΩ. The signal-source resistance is R_s = 20 kΩ (as weak as a piezo element). Find the input resistance R_i, u_i/u_s, A_u, and u_o/u_s measured from the signal source.',
        steps: [
          'R_i = R_b1 ∥ R_b2 ∥ r_be = 7.5 kΩ ∥ 1.4 kΩ ≈ <b>1.18 kΩ</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 1.18 / (20 + 1.18) ≈ <b>5.6%</b> (page: 6%)',
          'A_u = −β(R_C ∥ R_L)/r_be = −100 × 1.5 kΩ / 1.4 kΩ ≈ <b>−107</b> (page: −103, 4% off, because r_be is taken as 1.4 kΩ)'
        ],
        a: 'From the signal source, u_o/u_s = A_u × u_i/u_s ≈ −107 × 0.056 ≈ <b>−6</b>, and the page also gives −6. The circuit itself amplifies more than 100 times, but the source is too “weak”: only about 6% reaches the base. Making the first stage a common collector fixes that.',
        S: {
          q: 'Common-emitter water path: the inlet narrow pipe and the load narrow pipe are both 3 kΩ, the two bias narrow pipes in parallel are 7.5 kΩ, the valve amplifies 100 times, and the “resistance” at the control port is about 1.4 kΩ. The piston pushing the water now goes through a very narrow pipe (20 kΩ). Find how easy the control port is to push from the piston (input resistance), how much of the wobble gets in, how many times the valve itself amplifies, and the total amplification measured from the piston.',
          steps: [
            'The control port has three leak paths: the two bias narrow pipes and the valve itself. In parallel: 7.5 kΩ in parallel with 1.4 kΩ ≈ <b>1.18 kΩ</b> — the control port is very “easy to push”, and water leaks away as soon as it is pushed',
            'The 20 kΩ narrow pipe and the 1.18 kΩ share the water pressure in series: the share reaching the control port = 1.18 ÷ (20 + 1.18) ≈ <b>5.6%</b> (page: 6%)',
            'The valve itself amplifies = 100 × the parallel inlet and load narrow pipes (1.5 kΩ) ÷ the resistance at the control port (1.4 kΩ) ≈ <b>107 times</b> (page: 103, opposite polarity)'
          ],
          a: 'Measured from the piston, the total amplification is 107 × 5.6% ≈ <b>6 times</b>, and the page also gives 6. The valve itself amplifies over a hundred times, but the control port is so easy to push that most of the wobble from the narrow pipe is lost on the way, leaving only about 6%.'
        }
      },
      {
        q: 'Common-collector circuit (emitter follower): unloaded A_u ≈ 0.98, R_s = 50 Ω, R_b1 ∥ R_b2 = 7.5 kΩ, R_e = 1.2 kΩ, β = 100, r_be ≈ 1.4 kΩ. Connect a heavy load R_L = 100 Ω. Find A_u with the load, and compare it with a common-emitter stage driving the same 100 Ω.',
        steps: [
          'R_s′ = R_s ∥ R_b ≈ 50 Ω ∥ 7.5 kΩ ≈ <b>50 Ω</b>',
          'R_o = R_e ∥ [(r_be + R_s′)/(1+β)] = 1.2 kΩ ∥ [(1400 + 50)/101 Ω] = 1.2 kΩ ∥ 14.4 Ω ≈ <b>14 Ω</b> (the book gives about 15 Ω)'
        ],
        last: 'With the load, A_u = unloaded A_u × R_L/(R_L + R_o) = 0.98 × 100/(100 + 14) ≈ <b>0.86</b> (page: 0.87).',
        a: 'Conclusion: with a 100 Ω load, the common collector only drops from 0.98 to 0.86. For common emitter, R_o ≈ R_C = 3 kΩ, unloaded −β·R_C/r_be = −214, loaded −214 × 100/3100 ≈ <b>−7</b> (page: −7): once the heavy load is connected, the common emitter is almost gone, while the common collector is still there.',
        S: {
          q: 'Common-collector water path (emitter follower): unloaded, the outlet water level follows the control port, with a gain of 0.98; the piston pushes water through a 50 Ω narrow pipe, the two bias narrow pipes in parallel are 7.5 kΩ, the outlet narrow pipe is 1.2 kΩ, the valve amplifies 100 times, and the resistance at the control port is about 1.4 kΩ. Downstream is replaced by a thick 100 Ω drain pipe. Find the loaded gain and compare it with a common-emitter stage driving the same drain pipe.',
          steps: [
            'Total resistance seen at the control port ≈ the 50 Ω narrow pipe in parallel with 7.5 kΩ ≈ <b>50 Ω</b>',
            'The “back resistance” looking back into the outlet = the outlet narrow pipe 1.2 kΩ in parallel with [(1400 + 50) ÷ 101] Ω: the resistance on the control-port side is divided by (1+β), leaving only 14.4 Ω; in parallel that gives ≈ <b>14 Ω</b> (the book gives about 15 Ω)'
          ],
          last: 'The thick drain pipe and the 14 Ω “back resistance” share the water pressure in series: loaded gain = 0.98 × 100 ÷ (100 + 14) ≈ <b>0.86 times</b> (page: 0.87).',
          a: 'Conclusion: with the thick drain pipe, the common collector only drops from 0.98 to 0.86. The “back resistance” at the outlet of the common emitter is just the 3 kΩ inlet narrow pipe; unloaded gain 214 times, loaded 214 × 100 ÷ 3100 ≈ <b>7 times</b> (page: 7): once the downstream pipe gets thick, the common emitter collapses, while the common collector still holds up.'
        }
      },
      {
        q: 'Common-base circuit: R_s = 200 Ω, R_L = 6 kΩ, R_C = 3 kΩ, R_e = 1.2 kΩ, β = 100, r_be ≈ 1.4 kΩ. Find the input resistance R_i, u_i/u_s, A_u, and u_o/u_s measured from the signal source.',
        steps: [
          'R_i = R_e ∥ [r_be/(1+β)] = 1.2 kΩ ∥ (1400/101 Ω) = 1.2 kΩ ∥ 13.9 Ω ≈ <b>13.7 Ω</b>',
          'u_i/u_s = R_i/(R_s + R_i) = 13.7 / (200 + 13.7) ≈ <b>6.4%</b> (page: 7%)',
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ; A_u = β·R_L′/r_be = 100 × 2 kΩ / 1.4 kΩ ≈ <b>+143</b> (page: +139, in phase)',
          'u_o/u_s = 143 × 0.064 ≈ <b>9.2</b> (page: 9)'
        ],
        a: 'Conclusion: the common base has a large gain and is non-inverting, but its input resistance is only some ten ohms; from a 200 Ω source only about 6% gets in, leaving about 9 times measured from the source. The common base suits current-type signals or sources with very small internal resistance.',
        S: {
          q: 'Common-base water path: the piston pushes in through a 200 Ω narrow pipe at the valve outlet; the inlet narrow pipe is 3 kΩ, the downstream load narrow pipe is 6 kΩ, the outlet narrow pipe is 1.2 kΩ, the valve amplifies 100 times, and the resistance at the control port is about 1.4 kΩ. Find how easy it is to push looking into the outlet (input resistance), how much of the wobble gets in, how many times the valve amplifies, and the total amplification measured from the piston.',
          steps: [
            'Looking into the outlet: the resistance at the control port is divided by (1+β), leaving 1400 ÷ 101 ≈ 13.9 Ω; in parallel with the 1.2 kΩ outlet narrow pipe that gives ≈ <b>13.7 Ω</b> — very easy to push',
            'The 200 Ω narrow pipe and 13.7 Ω share the water pressure in series: the share getting in = 13.7 ÷ (200 + 13.7) ≈ <b>6.4%</b> (page: 7%)',
            'The inlet and load narrow pipes in parallel = 3 kΩ in parallel with 6 kΩ = 2 kΩ; amplification = 100 × 2 kΩ ÷ 1.4 kΩ ≈ <b>143 times</b> (page: 139, not inverted)',
            'Measured from the piston = 143 × 6.4% ≈ <b>9 times</b> (page: 9)'
          ],
          a: 'Conclusion: the common-base outlet is so easy to push that most of the wobble from the 200 Ω narrow pipe is lost on the way, leaving only about 6% and about 9 times measured from the piston. It suits “flow-type” signals, or a piston that pushes water strongly.'
        }
      }
    ]
  },

  7: {
    t: 'Differential amplifier',
    src: 'Numbers from Chapter 7: step 5 (long tail, R_e = R_c = 10 kΩ, A_d ≈ −176, U_C ≈ 6.38 V), step 6 (single-ended A_c ≈ −0.49), step 7 (constant-current source A_c ≈ −0.0050); questions 2 and 3 were re-measured in "Play it yourself" with R_e changed to 20 kΩ, then both R_c and R_e changed to 5 kΩ. V_CC = V_EE = 12 V, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V, constant-current-source output resistance 1 MΩ; K_CMR is taken single-ended: |A_d/2| ÷ |A_c1|.',
    items: [
      {
        q: 'Long-tailed differential amplifier: V_CC = V_EE = 12 V, R_c = 10 kΩ, R_e = 10 kΩ, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V, both inputs at 0 V. Find I_CQ and U_CQ for each transistor, then the double-ended A_d, the single-ended A_c1 and K_CMR; finally replace the tail with a constant-current source of r_o = 1 MΩ and find A_c1 again.',
        steps: [
          'I_tail = (V_EE − U_BEQ)/R_e = (12 − 0.65) V / 10 kΩ ≈ 1.13 mA, and for each transistor I_EQ ≈ I_CQ ≈ <b>0.57 mA</b>',
          'U_CQ = V_CC − I_CQ·R_c = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b> (page: 6.38 V)',
          'I_BQ = 0.57 mA / 100 = 5.7 µA, r_be ≈ 26 mV / 5.7 µA ≈ <b>4.6 kΩ</b>',
          'Double-ended A_d = −β·R_c/(R_b + r_be) = −100 × 10 kΩ / (1 + 4.6) kΩ ≈ <b>−179</b> (page: −176)',
          'Single-ended common-mode A_c1 ≈ −R_c/(2R_e) = −10/20 = <b>−0.5</b> (page: −0.49)'
        ],
        a: 'Single-ended A_d1 ≈ −89, K_CMR ≈ 89/0.5 ≈ <b>180</b> (page: 88/0.49 ≈ 180). With a 1 MΩ constant-current source: A_c1 ≈ −R_c/(2r_o) = −10 kΩ/(2 MΩ) = <b>−0.005</b> (page: −0.0050), K_CMR ≈ 89/0.005 ≈ <b>17,800</b>, about 100 times higher.',
        S: {
          q: 'Two valves share one long-tail narrow pipe: both pumps are 12 V (one above and one below, the lower one pumping downward), the inlet narrow pipes are 10 kΩ, the long-tail narrow pipe is 10 kΩ, each control port has a 1 kΩ narrow pipe in front of it, the valves amplify 100 times, and both control-port water levels are 0. Find the resting flow and inlet water level of each valve, then the gain when one is pushed and the other pulled, the gain when both are pushed together, and the “interference-blocking ability”; finally replace the long-tail narrow pipe with a constant-flow pump (equivalent to a 1 MΩ narrow pipe) and find the gain when both are pushed together.',
          steps: [
            'The water-level difference across the long-tail narrow pipe = 12 − 0.65 = 11.35 V; total flow = 11.35 V ÷ 10 kΩ ≈ 1.13 mA; the two valves split it equally, about <b>0.57 mA</b> each',
            'Inlet water level = 12 − 0.57 mA × 10 kΩ ≈ <b>6.3 V</b> (page: 6.38 V)',
            'The resistance at the control port = 26 mV ÷ 5.7 µA ≈ <b>4.6 kΩ</b> (5.7 µA is the control-port flow)',
            'One pushed, one pulled: the tail does not move, so each side is an ordinary valve amplification; the amplification of the height difference between the two sides = 100 × 10 kΩ inlet narrow pipe ÷ (1 + 4.6) kΩ ≈ <b>179 times</b> (page: 176)',
            'Both pushed together: the two valves share the tail, which for each valve is like an outlet narrow pipe twice as long (2R_e = 20 kΩ); single-side amplification ≈ inlet narrow pipe ÷ this tail pipe = 10 ÷ 20 = <b>0.5 times</b> (page: 0.49)'
          ],
          a: 'Single-side “push-pull” amplification is about 89 times, while “pushing together” is only 0.5 times, a ratio of about <b>180</b>. With a constant-flow pump (equivalent to 1 MΩ): pushing together = 10 kΩ ÷ 2 MΩ = <b>0.005 times</b> (page: 0.0050), ratio about 17,800, and the ability to block interference improves about 100 times.'
        }
      },
      {
        q: 'Same differential circuit, but R_e is replaced by 20 kΩ (V_EE = 12 V, R_c = 10 kΩ, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V). Find I_CQ, U_CQ for each transistor and the double-ended A_d, then A_c1 and K_CMR, and judge whether increasing R_e helps K_CMR noticeably.',
        steps: [
          'I_tail = (12 − 0.65) V / 20 kΩ ≈ 0.57 mA, and for each transistor I_CQ ≈ <b>0.28 mA</b>',
          'U_CQ = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b> (page: 9.19 V)',
          'I_BQ = 0.28 mA / 100 = 2.8 µA, r_be ≈ 26 mV / 2.8 µA ≈ <b>9.3 kΩ</b> (the current is smaller, so r_be is larger)'
        ],
        last: 'Double-ended A_d = −100 × 10 kΩ / (1 + 9.3) kΩ ≈ <b>−97</b> (page: −97).',
        a: 'Common mode: A_c1 ≈ −R_c/(2R_e) = −10/40 = <b>−0.25</b> (page: −0.25), half the old −0.5; but A_d also drops from −176 to −97. Single-ended K_CMR ≈ 48.5/0.25 ≈ <b>194</b> (about 180 before), so it has hardly improved. To raise K_CMR substantially you need a constant-current source, not just a larger R_e.',
        S: {
          q: 'The same two-valve water path, with only the long-tail narrow pipe changed to 20 kΩ (everything else unchanged). Find the resting flow, inlet water level and push-pull gain of each valve, then the gain when both are pushed together and the “interference-blocking ability”, and judge whether lengthening the tail pipe helps noticeably.',
          steps: [
            'Total flow = 11.35 V ÷ 20 kΩ ≈ 0.57 mA, about <b>0.28 mA</b> per valve',
            'Inlet water level = 12 − 0.28 mA × 10 kΩ ≈ <b>9.2 V</b> (page: 9.19 V)',
            'The resistance at the control port = 26 mV ÷ 2.8 µA ≈ <b>9.3 kΩ</b> (the flow is smaller, so this resistance is larger)'
          ],
          last: 'Push-pull amplification = 100 × 10 kΩ ÷ (1 + 9.3) kΩ ≈ <b>97 times</b> (page: 97).',
          a: 'Pushed together: the tail pipe becomes 2 × 20 = 40 kΩ, single-side amplification = 10 ÷ 40 = <b>0.25 times</b> (page: 0.25), half as large as before; but the push-pull amplification also drops from 176 to 97, and the “interference-blocking ability” only goes from about 180 to about <b>194</b>, hardly any improvement. To raise it substantially, switch to a constant-flow pump instead of lengthening the tail pipe.'
        }
      },
      {
        q: 'Another set: R_c = 5 kΩ, R_e = 5 kΩ, everything else unchanged (V_CC = V_EE = 12 V, R_b = 1 kΩ, β = 100, U_BE ≈ 0.65 V). Find I_CQ, U_CQ for each transistor, the double-ended A_d and the single-ended A_c1, then A_c1 and K_CMR after changing the tail to a 1 MΩ constant-current source.',
        steps: [
          'I_tail = (12 − 0.65) V / 5 kΩ = 2.27 mA, and for each transistor I_CQ ≈ <b>1.13 mA</b>',
          'U_CQ = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b> (page: 6.39 V)',
          'I_BQ = 1.13 mA / 100 = 11.3 µA, r_be ≈ 26 mV / 11.3 µA ≈ <b>2.3 kΩ</b>; double-ended A_d = −100 × 5 kΩ / (1 + 2.3) kΩ ≈ <b>−152</b> (page: −150)',
          'With the long tail, A_c1 ≈ −R_c/(2R_e) = −5/10 = <b>−0.5</b> (page: −0.49)',
          'With the constant-current source: A_c1 ≈ −R_c/(2r_o) = −5 kΩ/(2 MΩ) = <b>−0.0025</b> (page: −0.0025)'
        ],
        a: 'Conclusion: the Q-point is centred (U_CQ ≈ 6.3 V), with A_d ≈ −152. Single-ended A_d1 ≈ −76; with the constant-current source K_CMR ≈ 76/0.0025 ≈ <b>30,000</b> (only about 76/0.5 ≈ 150 with the long tail). When R_c and R_e change together, the ratio in A_c1 stays the same, so K_CMR can only be raised by changing the tail.',
        S: {
          q: 'Another set: both the inlet narrow pipes and the long-tail narrow pipe are changed to 5 kΩ, everything else unchanged (both pumps 12 V, 1 kΩ before each control port, valves amplify 100 times). Find the flow and inlet water level of each valve, the push-pull gain, the gain when both are pushed together, and then, after replacing the tail pipe with a constant-flow pump (equivalent to 1 MΩ), the gain when both are pushed together and the “interference-blocking ability”.',
          steps: [
            'Total flow = 11.35 V ÷ 5 kΩ = 2.27 mA, about <b>1.13 mA</b> per valve',
            'Inlet water level = 12 − 1.13 mA × 5 kΩ ≈ <b>6.3 V</b> (page: 6.39 V)',
            'The resistance at the control port = 26 mV ÷ 11.3 µA ≈ 2.3 kΩ; push-pull amplification = 100 × 5 kΩ ÷ (1 + 2.3) kΩ ≈ <b>152 times</b> (page: 150)',
            'Pushed together: the tail pipe is equivalent to 2 × 5 = 10 kΩ, single-side amplification = 5 ÷ 10 = <b>0.5 times</b> (page: 0.49)',
            'With the constant-flow pump: pushed together = 5 kΩ ÷ 2 MΩ = <b>0.0025 times</b> (page: 0.0025)'
          ],
          a: 'Conclusion: the inlet water level is centred. Push-pull single-side amplification is about 76 times; with the constant-flow pump the “interference-blocking ability” ≈ 76 ÷ 0.0025 ≈ <b>30,000</b>, while with the narrow tail pipe it is only about 150. To block interference strongly, changing the tail works much better than adjusting pipe lengths.'
        }
      }
    ]
  },

  8: {
    t: 'Integrated op-amp',
    src: 'Numbers from Chapter 8, step 1 (current mirror, R_REF = 11.3 kΩ, R_L swept from 1 kΩ to 11 kΩ: I_R = 1.004 mA, I_C1 = 1.084 mA → 0.989 mA); questions 2 and 3 were re-measured in that step with R_REF changed to 22.6 kΩ (I_C1 = 546 µA → 520 µA) and to 5.65 kΩ (I_C1 = 1.49 mA with R_L swept to 8 kΩ). V_CC = 12 V, β = 100, U_BE is taken as 0.7 V (page: about 0.69 V), Early voltage V_A = 100 V. The hand-calculated I_C1 is about 5–10% lower than the page: in the page T1 has U_CE far greater than 0.7 V of T0, and the Early effect makes the current slightly larger (which is exactly where r_o comes from).',
    items: [
      {
        q: 'Current mirror: V_CC = 12 V, R = 11.3 kΩ, β = 100, U_BE ≈ 0.7 V, V_A = 100 V, with the load connected between the collector of T1 and V_CC. Find I_R and I_C1, and estimate how much I_C1 changes when the load R_L goes from 1 kΩ to 11 kΩ.',
        steps: [
          'I_R = (V_CC − U_BE)/R = (12 − 0.7) V / 11.3 kΩ = <b>1.00 mA</b> (page: 1.004 mA)',
          'I_C1 = I_R/(1 + 2/β) = 1.00 mA / 1.02 ≈ <b>0.98 mA</b> (page: 0.99–1.08 mA; the difference is the Early effect described below)',
          'T1 collector voltage U_O = V_CC − I_C1·R_L: about <b>11.0 V</b> at R_L = 1 kΩ and about <b>1.2 V</b> at R_L = 11 kΩ (page: 10.92 V, 1.12 V), so U_CE1 changes by ΔU ≈ 9.8 V in total',
          'Output resistance r_o = V_A/I_C ≈ 100 V / 0.98 mA ≈ <b>102 kΩ</b>; ΔI_C1 ≈ ΔU/r_o = 9.8 V / 102 kΩ ≈ <b>0.096 mA</b>'
        ],
        a: 'Conclusion: R_L changes by a factor of 11, but I_C1 changes by only about 0.1 mA (about 10%). The page reads 1.084 mA → 0.989 mA, a change of 0.095 mA, which agrees with the hand calculation of 0.096 mA: the current source is “almost” constant, and the small deviation is set by r_o ≈ 100 kΩ.',
        S: {
          q: 'Two identical valves T0 and T1: the control port and inlet of T0 are tied together and connected through an 11.3 kΩ narrow pipe to the 12 V main pump; the control port of T1 is connected to the same line, and downstream is the load narrow pipe. The valves amplify 100 times, T0 itself takes up 0.7 V, and for every extra 100 V of drop across a valve the flow doubles. Find the flow of T0 and T1, then estimate how much the flow of T1 changes when the downstream load narrow pipe goes from 1 kΩ to 11 kΩ.',
          steps: [
            'Flow of T0 = (12 − 0.7) V ÷ 11.3 kΩ = <b>1.00 mA</b> (page: 1.004 mA)',
            'T1 copies it, but from the flow of T0 you have to subtract the small stream each of the two control ports takes (1/100 each): flow of T1 = 1.00 ÷ 1.02 ≈ <b>0.98 mA</b> (page: 0.99–1.08 mA)',
            'Inlet water level of T1 = 12 V − flow × load narrow pipe: about <b>11.0 V</b> at 1 kΩ and about <b>1.2 V</b> at 11 kΩ (page: 10.92 V, 1.12 V) — the drop across the valve changes by about 9.8 V in total',
            'This “constant-flow pump” is not perfectly constant: it is equivalent to a narrow pipe of 100 V ÷ 0.98 mA ≈ <b>102 kΩ</b> in parallel; for every 1 V change in drop, the flow changes by 1 V ÷ 102 kΩ. A 9.8 V change makes the flow change by 9.8 V ÷ 102 kΩ ≈ <b>0.096 mA</b>'
          ],
          a: 'Conclusion: the downstream narrow pipe becomes 11 times thicker, yet the flow of T1 changes by only about 0.1 mA (about 10%). The page reads 1.084 mA → 0.989 mA, a change of 0.095 mA, which matches.'
        }
      },
      {
        q: 'Same current mirror, only R is changed to 22.6 kΩ (V_CC = 12 V, β = 100, U_BE ≈ 0.7 V, V_A = 100 V). Find I_R and I_C1, estimate how much I_C1 changes when R_L goes from 1 kΩ to 11 kΩ, and say whether “constant current” gets better or worse when the current is halved.',
        steps: [
          'I_R = (12 − 0.7) V / 22.6 kΩ = <b>0.50 mA</b> (page: 502.6 µA)',
          'I_C1 = I_R/(1 + 2/β) = 0.50 / 1.02 ≈ <b>0.49 mA</b> (page: 520–546 µA, about 10% larger than the hand calculation, from the Early effect)',
          'U_O = 12 − I_C1·R_L: ≈ <b>11.5 V</b> at R_L = 1 kΩ and ≈ <b>6.6 V</b> at R_L = 11 kΩ (page: 11.45 V, 6.28 V), ΔU_CE1 ≈ 4.9 V'
        ],
        last: 'r_o = V_A/I_C ≈ 100 V / 0.49 mA ≈ 204 kΩ; ΔI_C1 ≈ ΔU/r_o = 4.9 V / 204 kΩ ≈ <b>24 µA</b> (page: 546 → 520 µA, a change of 25 µA).',
        a: 'Conclusion: the current changes by only about 24 µA, about 5% of 0.49 mA, more constant than the 10% in the previous question: the smaller the current, the larger r_o = V_A/I_C, and the smaller the current change caused by the same voltage change.',
        S: {
          q: 'The same pair of valves, with only the upper narrow pipe changed to 22.6 kΩ. Find the flows of T0 and T1, estimate how much the flow of T1 changes when the downstream load narrow pipe goes from 1 kΩ to 11 kΩ, and say whether “constant flow” gets better or worse when the flow is halved.',
          steps: [
            'Flow of T0 = (12 − 0.7) V ÷ 22.6 kΩ = <b>0.50 mA</b> (page: 502.6 µA)',
            'Flow of T1 = 0.50 ÷ 1.02 ≈ <b>0.49 mA</b> (page: 520–546 µA, about 10% larger than the hand calculation because the drop across T1 is much larger)',
            'Inlet water level of T1 = 12 − flow × load narrow pipe: ≈ <b>11.5 V</b> at 1 kΩ and ≈ <b>6.6 V</b> at 11 kΩ (page: 11.45 V, 6.28 V); the drop changes by about 4.9 V in total'
          ],
          last: 'How “constant” the pump is = a narrow pipe of 100 V ÷ 0.49 mA ≈ 204 kΩ; with a 4.9 V drop change the flow changes by 4.9 V ÷ 204 kΩ ≈ <b>24 µA</b> (page change: 25 µA).',
          a: 'Conclusion: the flow changes by only about 24 µA, about 5% of 0.49 mA, more “constant” than the 10% in the previous question: the smaller the flow, the more restrictive the parallel narrow pipe (longer and narrower means steadier), and the smaller the flow change caused by the same water-level change.'
        }
      },
      {
        q: 'Another set: R = 5.65 kΩ (V_CC = 12 V, β = 100, U_BE ≈ 0.7 V). Find I_R and I_C1. To keep T1 in the forward-active region (U_CE1 ≥ 0.4 V), what is the largest R_L allowed? If R_L is 8 kΩ, what happens to I_C1?',
        steps: [
          'I_R = (12 − 0.7) V / 5.65 kΩ = <b>2.0 mA</b> (page: 2.004 mA)',
          'I_C1 = I_R/(1 + 2/β) = 2.0 / 1.02 ≈ <b>1.96 mA</b> (page: 1.99–2.14 mA)',
          'For T1 to stay in the forward-active region: U_CE1 = V_CC − I_C1·R_L ≥ 0.4 V, so R_L ≤ (12 − 0.4) V / 1.96 mA ≈ <b>5.9 kΩ</b> (on the page, at R_L = 6 kΩ, U_O = 0.26 V, already at the edge)',
          'R_L = 8 kΩ: keeping the current constant would need a drop of 1.96 mA × 8 kΩ ≈ 15.7 V, more than 12 V, which is impossible — T1 goes into saturation and the current is only ≈ V_CC/R_L = 12 V / 8 kΩ ≈ <b>1.5 mA</b> (page: 1.49 mA)'
        ],
        a: 'Conclusion: a current mirror only keeps a constant current when U_CE1 is large enough: here I_C1 stays at about 2 mA for R_L ≲ 5.9 kΩ, drops to 1.5 mA at R_L = 8 kΩ, and drops to 1.09 mA at R_L = 11 kΩ (page: 1.087 mA). The larger the current, the smaller the load it can drive.',
        S: {
          q: 'Another set: the upper narrow pipe is changed to 5.65 kΩ (pump 12 V, valves amplify 100 times, T0 takes up 0.7 V). Find the flows of T0 and T1. To keep valve T1 from bottoming out (at least 0.4 V drop across it), what is the longest downstream load narrow pipe allowed? If it is 8 kΩ, what happens to the flow of T1?',
          steps: [
            'Flow of T0 = (12 − 0.7) V ÷ 5.65 kΩ = <b>2.0 mA</b> (page: 2.004 mA)',
            'Flow of T1 = 2.0 ÷ 1.02 ≈ <b>1.96 mA</b> (page: 1.99–2.14 mA)',
            'To keep the drop across T1 at least 0.4 V: load narrow pipe ≤ (12 − 0.4) V ÷ 1.96 mA ≈ <b>5.9 kΩ</b> (on the page, at 6 kΩ the inlet water level of T1 is down to 0.26 V, already at the edge)',
            'At 8 kΩ: to push 1.96 mA through it would take a drop of 1.96 × 8 ≈ 15.7 V, but the pump has only 12 V — valve T1 opens all the way and the flow can only be 12 V ÷ 8 kΩ ≈ <b>1.5 mA</b> (page: 1.49 mA)'
          ],
          a: 'Conclusion: a constant-flow pump only stays constant when the drop across the valve is large enough: with a load narrow pipe ≲ 5.9 kΩ the flow stays at about 2 mA, falls to 1.5 mA at 8 kΩ, and falls to 1.09 mA at 11 kΩ (page: 1.087 mA). The larger the flow is set to, the shorter the downstream pipe it can drive.'
        }
      }
    ]
  },

  9: {
    t: 'Frequency response',
    src: 'The numbers come from Chapter 9: step 5 (f_L ≈ 71.7 Hz, f_H ≈ 532 kHz, midband gain 53.6), step 4 (f_H ≈ 8 MHz after removing C_μ); problems 2 and 3 were measured again in "Play on your own" after changing R_L to 6 kΩ (f_H ≈ 407 kHz, midband gain 71.5) and changing C_e to 22 µF with C_μ at 10 pF (f_L ≈ 307 Hz, f_H ≈ 275 kHz). The quiescent I_CQ ≈ 1.8 mA, g_m ≈ 69 mS, C_π = 35 pF, and the resistance seen at the input is R_s ∥ R_b ∥ r_be ≈ 0.55 kΩ. The hand calculation is within 3% of the page.',
    items: [
      {
        q: 'Common-emitter amplifier: g_m ≈ 69 mS, R_C = R_L = 3 kΩ, C_π = 35 pF, C_μ = 5 pF, and the resistance seen at the input is R ≈ 0.55 kΩ. Find the Miller capacitance C_M, the upper cutoff frequency f_H, and f_H under the assumption C_μ = 0.',
        steps: [
          'R_L′ = R_C ∥ R_L = 1.5 kΩ, g_m·R_L′ ≈ 69 mS × 1.5 kΩ ≈ <b>104</b>',
          'C_M = (1 + g_m R_L′)·C_μ ≈ 105 × 5 pF ≈ <b>525 pF</b>',
          'Total input capacitance ≈ C_π + C_M = 35 + 525 = 560 pF; f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 560 pF) ≈ <b>517 kHz</b> (page: 532 kHz)'
        ],
        a: 'If C_μ = 0: f_H = 1/(2π × 0.55 kΩ × 35 pF) ≈ <b>8.3 MHz</b> (page: about 8 MHz). The tiny 5 pF capacitor is multiplied 105 times by the Miller effect, so f_H drops by about a factor of 16 (page: 15).',
        S: {
          q: 'The water analogy from Chapter 5: every push of 1 unit on the valve makes the output wobble 104 times (the gain); inside the valve hide two small membranes: C_π = 35 pF between the control port and the outlet, and C_μ = 5 pF between the control port and the output side; the thin-pipe resistance seen from the control port is about 0.55 kΩ. Find how large C_μ looks from the control port, and how many times per second you can push before the gain falls to seven tenths (f_H); then find f_H assuming there is no C_μ.',
          steps: [
            'Gain: the input and load thin pipes in parallel give 1.5 kΩ, the valve "how much comes out per small push" is about 69 mS, and multiplying the two gives ≈ <b>104</b> — the output wobbles 104 times more than the control port, in the opposite direction',
            'C_μ is pulled at one end and pushed the opposite way at the other, so from the control port it looks like a membrane (1 + 104) times larger: 105 × 5 pF ≈ <b>525 pF</b> (someone on the other side pushes back with 105 times the force)',
            'The total "membrane" the control port has to fill = 35 + 525 = 560 pF; the larger the membrane and the higher the thin-pipe resistance, the harder it is to fill, and the corner appears at about 0.16 ÷ (0.55 kΩ × 560 pF) ≈ <b>517 kHz</b> per second (page: 532 kHz)'
          ],
          a: 'Without C_μ: only 35 pF is left, and the corner appears at about 0.16 ÷ (0.55 kΩ × 35 pF) ≈ <b>8.3 MHz</b> per second (page: about 8 MHz). The smallest membrane is multiplied 105 times by the "push-back," so the corner slows down by about a factor of 16 (page: 15).'
        }
      },
      {
        q: 'Same circuit, but R_L is changed from 3 kΩ to 6 kΩ (R_C = 3 kΩ, g_m ≈ 69 mS, C_π = 35 pF, C_μ = 5 pF, R ≈ 0.55 kΩ). Find f_H and explain how f_H changes when the midband gain increases.',
        steps: [
          'R_L′ = R_C ∥ R_L = 3 kΩ ∥ 6 kΩ = 2 kΩ, g_m·R_L′ ≈ 69 mS × 2 kΩ ≈ <b>138</b>',
          'C_M = (1 + 138) × 5 pF ≈ <b>695 pF</b>, total input capacitance ≈ 35 + 695 = <b>730 pF</b>'
        ],
        last: 'f_H = 1/(2πRC) = 1/(2π × 0.55 kΩ × 730 pF) ≈ <b>396 kHz</b> (page: 407 kHz, 3% off).',
        a: 'Conclusion: as R_L increases, the midband gain rises from 53.6 to 71.5 (×1.33), yet f_H falls from 532 kHz to 407 kHz (×0.77). Gain × bandwidth: 53.6 × 532 ≈ 28,500 and 71.5 × 407 ≈ 29,100, almost unchanged — gain and bandwidth trade off against each other.',
        S: {
          q: 'Same water analogy, but the downstream load thin pipe is changed from 3 kΩ to 6 kΩ (the input thin pipe is still 3 kΩ). Find the corner (f_H) and explain how the corner changes when the gain increases.',
          steps: [
            'The input and load thin pipes in parallel = 3 kΩ in parallel with 6 kΩ = 2 kΩ, and the valve "how much comes out per small push" 69 mS × 2 kΩ ≈ <b>138 times</b>',
            'The apparent size of C_μ = (1 + 138) × 5 pF ≈ <b>695 pF</b>, and the total membrane the control port has to fill ≈ 35 + 695 = <b>730 pF</b>'
          ],
          last: 'Corner ≈ 0.16 ÷ (0.55 kΩ × 730 pF) ≈ <b>396 kHz</b> (page: 407 kHz, 3% off).',
          a: 'Conclusion: the gain rises from 53.6 to 71.5 (×1.33), yet the corner falls from 530,000 times per second to 410,000 (×0.77). The more it amplifies, the larger the small membrane becomes through the "push-back," and the earlier the corner arrives; gain × corner is almost unchanged (about 28,500 vs 29,100).'
        }
      },
      {
        q: 'One more set: C_e is changed from 100 µF to 22 µF and C_μ from 5 pF to 10 pF, everything else unchanged (R_L = 3 kΩ, g_m·R_L′ ≈ 104, C_π = 35 pF, R ≈ 0.55 kΩ; with the original C_e = 100 µF, f_L ≈ 70 Hz). Find f_L, f_H and the passband.',
        steps: [
          'C_e sets f_L: f_L = 1/(2πRC_e); the original 70 Hz corresponds to R = 1/(2π × 70 Hz × 100 µF) ≈ 22.7 Ω; now f_L = 1/(2π × 22.7 Ω × 22 µF) ≈ <b>319 Hz</b> (page: 307 Hz, 4% off)',
          'C_M = (1 + 104) × 10 pF ≈ <b>1050 pF</b>, total input capacitance ≈ 35 + 1050 = <b>1085 pF</b>',
          'f_H = 1/(2π × 0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b> (page: 275 kHz, 3% off)',
          'Passband BW = f_H − f_L ≈ 267 kHz − 0.32 kHz ≈ <b>267 kHz</b>'
        ],
        a: 'Conclusion: with a smaller C_e, f_L rises from 70 Hz to about 320 Hz, so the 20–320 Hz bass in audio is weakened; with a larger C_μ, f_H falls from 530 kHz to about 270 kHz (still above the audio range). f_L ∝ 1/C_e, and f_H falls as C_M grows.',
        S: {
          q: 'One more set: the bypass rubber membrane C_e is changed from 100 µF to 22 µF and the small membrane in the valve C_μ from 5 pF to 10 pF, everything else unchanged (valve gain 104, C_π = 35 pF, thin-pipe resistance 0.55 kΩ; with the original C_e = 100 µF, the slow-side corner was about 70 times per second). Find the slow-side corner f_L, the fast-side corner f_H and the usable range.',
          steps: [
            'The slow-side corner is set by the bypass membrane C_e: the larger the membrane, the later it tightens. Corner ∝ 1 ÷ membrane size; the original 100 µF corresponds to 70 times/s; changing to 22 µF gives a corner ≈ 70 × 100 ÷ 22 ≈ <b>319 times/s</b> (page: 307)',
            'The apparent size of C_μ = (1 + 104) × 10 pF ≈ <b>1050 pF</b>, and the total membrane the control port has to fill ≈ 35 + 1050 = <b>1085 pF</b>',
            'Fast-side corner ≈ 0.16 ÷ (0.55 kΩ × 1085 pF) ≈ <b>267 kHz</b> (page: 275 kHz)',
            'Usable range (passband) ≈ from 320 times/s to 267,000 times/s, about <b>267 kHz</b> wide'
          ],
          a: 'Conclusion: with a smaller bypass membrane, the slow-side corner rises from 70 times/s to about 320 times/s, so more bass is weakened; with a larger small membrane in the valve, the fast-side corner falls from 530,000 times/s to about 270,000 times/s, still above the audio range.'
        }
      }
    ]
  },

  10: {
    t: 'Negative feedback',
    src: 'The numbers come from Chapter 10: step 3 (R_f = 9 kΩ, R_1 = 1 kΩ, A = 100,000, A_f = 9.999), step 4 (9.995 when A = 20,000), and the frequency-response reading in step 5 (closed-loop f_H ≈ 98.4 kHz); problems 2 and 3 were measured again by sweeping the frequency with R_f changed to 99 kΩ (A_f = 99.899, f_H ≈ 9.93 kHz), and with R_f changed to 19 kΩ and A lowered to 1000 (A_f = 19.603, f_H ≈ 504 Hz). The op-amp has an open-loop pole at 10 Hz and a gain-bandwidth product of about 1 MHz; A_f is taken from the low-frequency plateau (the live reading at 1 kHz in "Play on your own" is affected by the bandwidth and reads low when A is small).',
    items: [
      {
        q: 'Non-inverting amplifier: R_f = 9 kΩ, R_1 = 1 kΩ, op-amp open-loop gain A = 100,000. Find F, A_f, and u_O for an input of 0.5 V; then find how much A_f changes when A drops to 20,000, and the closed-loop bandwidth.',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 9) = <b>0.1</b>, AF = 10⁵ × 0.1 = <b>10⁴</b> (≫ 1, deep negative feedback)',
          'A_f = A/(1 + AF) = 10⁵/(1 + 10⁴) ≈ <b>9.999</b> ≈ 1/F = 10 (page: 9.999); u_O ≈ 10 × 0.5 V = <b>5 V</b> (page: 5.00 V)',
          'A drops to 20,000: AF = 2000, A_f = 20000/2001 ≈ <b>9.995</b> (page: 9.995); A changed by −80%, while A_f changed by only −0.04%',
          'Closed-loop bandwidth f_Hf ≈ (1 + AF)·f_p ≈ gain-bandwidth product × F = 1 MHz × 0.1 = <b>100 kHz</b> (page: 98.4 kHz)'
        ],
        a: 'Conclusion: A_f ≈ 1/F = 10, set by the two resistors; 100,000 times of gain buys 10, and even if the op-amp changes by a factor of 5 it barely moves; the bandwidth expands to 100 kHz (open loop is only 10 Hz).',
        S: {
          q: 'The super valve (sensitivity 100,000 times) is wired as a return loop: the outlet goes to the reservoir through two thin pipes R_f = 9 kΩ (9 units long) and R_1 = 1 kΩ (1 unit long), the midpoint connects back to the − port, and the + port is at a water level of 0.5 V. Find the fraction returned, the gain, and the outlet water level; then find how much the gain changes when the valve sensitivity drops to 20,000, and the fastest wobble it can follow.',
          steps: [
            'Fraction returned = R_1 ÷ (R_1 + R_f) = 1 ÷ 10 = <b>0.1</b>; "sensitivity × fraction returned" = 100,000 × 0.1 = <b>10,000</b>, far greater than 1, so the valve has plenty of margin',
            'Gain ≈ 1 ÷ fraction returned = 1 + 9/1 = <b>10 times</b> (exactly: 100,000 ÷ (1 + 10,000) ≈ 9.999, page: 9.999); outlet water level ≈ 10 × 0.5 = <b>5 V</b> (page: 5.00 V)',
            'With the valve at only 20,000 times sensitivity: the margin becomes 2000, gain = 20,000 ÷ 2001 ≈ <b>9.995</b> (page: 9.995) — sensitivity dropped 80%, while the gain changed by only 0.04%',
            'Fastest wobble it can follow ≈ the valve fixed product "gain × speed" 1 MHz × fraction returned 0.1 = <b>100,000 times/s</b> (page: 98.4 kHz)'
          ],
          a: 'Conclusion: the gain depends only on the ratio of the two thin pipes (10 times), and even if the valve becomes 5 times more sluggish it barely changes; and the speed it can follow expands from 10 times/s to about 100,000 times/s.'
        }
      },
      {
        q: 'Same circuit, but R_f is changed to 99 kΩ (R_1 = 1 kΩ, A = 100,000, op-amp gain-bandwidth product 1 MHz). Find F, A_f and the closed-loop bandwidth.',
        steps: [
          'F = R_1/(R_1 + R_f) = 1/(1 + 99) = <b>0.01</b>, AF = 10⁵ × 0.01 = <b>1000</b> (still ≫ 1)',
          'A_f = A/(1 + AF) = 10⁵/1001 ≈ <b>99.90</b> (page: 99.899), ≈ 1/F = 100'
        ],
        last: 'Closed-loop bandwidth f_Hf ≈ gain-bandwidth product × F = 1 MHz × 0.01 = <b>10 kHz</b> (page: 9.93 kHz).',
        a: 'Conclusion: as the gain rises from 10 to 100, the bandwidth falls from 100 kHz to 10 kHz; gain × bandwidth is always ≈ 1 MHz. If the op-amp A then drops to 20,000: AF = 200, A_f = 20000/201 ≈ 99.50 (page: 99.498), a change of only −0.4%, larger than the −0.04% in problem 1 because the margin AF is smaller; the bandwidth also falls to about 2 kHz (page: 1.99 kHz).',
        S: {
          q: 'Same return loop, but the long thin pipe is changed to R_f = 99 kΩ (99 units long), the short one is R_1 = 1 kΩ, and the super valve sensitivity is 100,000 times. Find the fraction returned, the gain, and the fastest wobble it can follow.',
          steps: [
            'Fraction returned = 1 ÷ (1 + 99) = <b>0.01</b>; "sensitivity × fraction returned" = 100,000 × 0.01 = <b>1000</b>, still plenty of margin',
            'Gain = 100,000 ÷ (1 + 1000) ≈ <b>99.90</b> (page: 99.899), ≈ 1 ÷ fraction returned = 100 times'
          ],
          last: 'Fastest wobble it can follow ≈ fixed product 1 MHz × fraction returned 0.01 = <b>10,000 times/s</b> (page: 9.93 kHz).',
          a: 'Conclusion: as the gain rises from 10 to 100, the speed it can follow falls from 100,000 times/s to 10,000 times/s: gain × speed ≈ 1,000,000. If the valve sensitivity then drops to 20,000: the margin becomes 200, gain ≈ 99.50 (page: 99.498), a change of only 0.4%, larger than the 0.04% in the previous problem because the margin is smaller; the speed it can follow also falls to about 2,000 times/s (page: 1.99 kHz).'
        }
      },
      {
        q: 'One more set: R_f = 19 kΩ, R_1 = 1 kΩ, and the op-amp open-loop gain is only A = 1000 (gain-bandwidth product still 1 MHz). Find F, A_f, how far A_f deviates from the ideal value 1/F, and the closed-loop bandwidth.',
        steps: [
          'F = 1/(1 + 19) = <b>0.05</b>, AF = 1000 × 0.05 = <b>50</b> (only 50 times greater than 1, not "very large")',
          'A_f = A/(1 + AF) = 1000/51 ≈ <b>19.61</b> (page: 19.603)',
          'Ideal value 1/F = 1 + R_f/R_1 = <b>20</b>; deviation = (20 − 19.61)/20 ≈ <b>2%</b>, about equal to 1/(1 + AF) = 1/51',
          'Closed-loop bandwidth f_Hf = (1 + AF)·f_p = 51 × 10 Hz ≈ <b>510 Hz</b> (page: 504 Hz)'
        ],
        a: 'Conclusion: when A is only 1000, AF is only 50, A_f is about 2% below the ideal 20, and the bandwidth is only about 510 Hz. With the same resistors and A = 100,000, A_f = 19.996 (page: 19.996, f_H 49.4 kHz): the more op-amp margin, the closer A_f gets to 1/F.',
        S: {
          q: 'One more set: the long thin pipe R_f = 19 kΩ, the short one R_1 = 1 kΩ, and the super valve has only 1000 times sensitivity (not 100,000). Find the fraction returned, the gain, how far it is from the "ideal gain," and the fastest wobble it can follow.',
          steps: [
            'Fraction returned = 1 ÷ (1 + 19) = <b>0.05</b>; "sensitivity × fraction returned" = 1000 × 0.05 = <b>50</b> (only 50 times greater, not much margin)',
            'Gain = 1000 ÷ (1 + 50) ≈ <b>19.61 times</b> (page: 19.603)',
            '"Ideal gain" = 1 ÷ fraction returned = 1 + 19/1 = <b>20 times</b>; it differs by (20 − 19.61) ÷ 20 ≈ <b>2%</b>, roughly 1 ÷ 51',
            'Fastest wobble it can follow ≈ 51 × 10 ≈ <b>510 times/s</b> (page: 504 Hz)'
          ],
          a: 'Conclusion: with valve sensitivity of only 1000 times, the margin is only 50, the gain is about 2% below the ideal 20, and the speed it can follow is only about 510 times/s; with the same thin pipes and valve sensitivity back at 100,000 times, the gain is 19.996 (page: 19.996). The larger the margin, the closer it is to "depending only on the thin-pipe ratio."'
        }
      }
    ]
  }
});
