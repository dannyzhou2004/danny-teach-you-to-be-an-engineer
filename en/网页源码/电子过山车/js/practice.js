/* 每章小测验后的"算一算"：三题渐隐（先看别人算 → 自己补最后一步 → 完全自己算）。
   格式：Practice[章号] = { t: 标题, items: [ 示范, 渐隐, 独立 ] }
     每题：q 题干；steps 步骤（示范=全部给出；渐隐=给出前几步；独立=参考解答，点"看解答"才出现）；
          last 渐隐题被抹掉的最后一步；a 结论；S：软核版本（可覆盖 q / steps / last / a，用水的比喻，数字完全相同）。
   数字：全部从页面上读到（章内对应步骤的 W.qpt / 示波器 / 读数），写进 src 说明来自哪一步。
   其他章节的数据在 practice-a.js、practice-b.js 里，用 Object.assign(Practice, {...}) 追加。 */
window.Practice = {
  4: {
    t: 'Common-emitter amplifier',
    src: 'Numbers from Chapter 4: step 9 (R_B = 560 kΩ, measured A_u ≈ −234), step 11 (R_B = 2.2 MΩ, U_CEQ = 10.45 V), step 12 (R_B = 300 kΩ, U_CEQ = 0.69 V). U_BE is taken as 0.7 V; the page actually shows 0.64–0.69 V, varying slightly with current.',
    items: [
      {
        q: 'V_CC = 12 V, R_B = 560 kΩ, R_C = 3 kΩ, β = 100, U_BE ≈ 0.7 V. Find the quiescent point I_BQ, I_CQ, U_CEQ, then r_be and A_u (no load).',
        steps: [
          'I_BQ = (V_CC − U_BE) / R_B = (12 − 0.7) V / 560 kΩ ≈ <b>20.2 µA</b>',
          'I_CQ = β·I_BQ = 100 × 20.2 µA ≈ <b>2.02 mA</b>',
          'U_CEQ = V_CC − I_CQ·R_C = 12 − 2.02 mA × 3 kΩ ≈ <b>5.94 V</b> (the page reads 5.93 V, about half of V_CC, so the signal has room both up and down)',
          'r_be ≈ 26 mV / I_BQ = 26 mV / 20.2 µA ≈ <b>1.29 kΩ</b> (page: 1.28 kΩ)'
        ],
        a: 'A_u = −β·R_C / r_be = −100 × 3 kΩ / 1.29 kΩ ≈ <b>−233</b>. The oscilloscope on the page reads −234, which matches.',
        S: {
          q: 'Water pump 12 V; the control port is fed through a 560 kΩ narrow pipe, the outlet narrow pipe on the main pipe is R_C = 3 kΩ, and the valve amplifies β = 100 times. Find the control-port flow, main-pipe flow, and outlet water level at rest (no signal), then find the voltage gain.',
          steps: [
            'Control-port flow = (12 − 0.7) ÷ 560 kΩ ≈ <b>20.2 µA</b> (0.7 V is the small pressure drop the control port itself swallows)',
            'Main-pipe flow = 100 × 20.2 µA ≈ <b>2.02 mA</b>',
            'Outlet water level = 12 − 2.02 mA × 3 kΩ ≈ <b>5.94 V</b> (page: 5.93 V, right in the middle between pump and tank)',
            'Resistance of that short "narrow pipe" at the control port: r_be ≈ 26 mV ÷ 20.2 µA ≈ <b>1.29 kΩ</b>'
          ],
          a: 'Voltage gain = 100 × 3 kΩ ÷ 1.29 kΩ ≈ <b>233 times</b> (the outlet water level wobbles in the opposite direction to the control port). The recorder on the page reads 234, which matches.'
        }
      },
      {
        q: 'Same circuit, only R_B is changed to 2.2 MΩ. Find the Q-point and decide whether it leans toward cutoff or saturation.',
        steps: [
          'I_BQ = (12 − 0.7) V / 2.2 MΩ ≈ <b>5.1 µA</b> (the page shows 5.2 µA; the difference is because U_BE is actually 0.64 V)',
          'I_CQ = β·I_BQ = 100 × 5.1 µA ≈ <b>0.51 mA</b>'
        ],
        last: 'U_CEQ = V_CC − I_CQ·R_C = 12 − 0.51 mA × 3 kΩ ≈ <b>10.5 V</b> (page: 10.45 V). Only 1.5 V below V_CC: the Q-point is too low, so the first upward swing hits the ceiling and you get <b>cutoff distortion</b> (the top of the output is clipped flat).',
        a: 'Conclusion: the Q-point leans toward cutoff. To bring U_CEQ back to about 6 V, decrease R_B.',
        S: {
          q: 'Same circuit, only the narrow pipe at the control port is changed to 2.2 MΩ (narrower). Find the resting flow and outlet water level, and decide whether the water level is too high or too low.',
          steps: [
            'Control-port flow = (12 − 0.7) ÷ 2.2 MΩ ≈ <b>5.1 µA</b> (page: 5.2 µA)',
            'Main-pipe flow = 100 × 5.1 µA ≈ <b>0.51 mA</b>'
          ],
          last: 'Outlet water level = 12 − 0.51 mA × 3 kΩ ≈ <b>10.5 V</b> (page: 10.45 V). It is almost at the pump water level: an upward wobble quickly hits the "ceiling" and the top of the waveform is clipped flat (cutoff distortion).',
          a: 'Conclusion: the water level sits far too high. To bring it back to the middle, make the control-port narrow pipe wider (decrease R_B).'
        }
      },
      {
        q: 'Change it again: R_B = 300 kΩ, everything else unchanged. Find I_BQ, I_CQ, and U_CEQ, decide which way the Q-point leans, and what kind of distortion appears.',
        steps: [
          'I_BQ = (12 − 0.7) V / 300 kΩ ≈ <b>37.7 µA</b>',
          'I_CQ = 100 × 37.7 µA ≈ <b>3.77 mA</b>',
          'U_CEQ = 12 − 3.77 mA × 3 kΩ ≈ <b>0.69 V</b> (page reading: 0.69 V). Only a fraction of a volt is left across the transistor — it is already close to saturation.'
        ],
        a: 'Conclusion: the Q-point is too high, leaning toward saturation. On an upward swing U_CE drops to the bottom and the low end of the output is clipped flat — <b>saturation distortion</b>. Only tenths of a volt remain across U_CE, already at the edge of saturation: push up a little further and I_C can no longer reach β·I_B.',
        S: {
          q: 'Change it again: the control-port narrow pipe is changed to 300 kΩ (wider), everything else unchanged. Find the control-port flow, main-pipe flow, and outlet water level, decide whether the water level is too high or too low, and what distortion appears.',
          steps: [
            'Control-port flow = (12 − 0.7) ÷ 300 kΩ ≈ <b>37.7 µA</b>',
            'Main-pipe flow = 100 × 37.7 µA ≈ <b>3.77 mA</b>',
            'Outlet water level = 12 − 3.77 mA × 3 kΩ ≈ <b>0.69 V</b> (page reading: 0.69 V). Almost at the tank surface.'
          ],
          a: 'Conclusion: the water level sits far too low. A downward wobble is immediately stopped by the "floor" and the bottom of the waveform is clipped flat (saturation distortion). Only tenths of a volt remain at the outlet water level, already at the edge of saturation: wobble down a little more and the main-pipe flow can no longer rise β times.'
        }
      }
    ]
  }
};
