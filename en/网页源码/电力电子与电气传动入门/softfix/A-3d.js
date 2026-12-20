/* 软核更软：第 1 章 dev、第 2 章 rc。只覆盖软核文字。 */
(function () {
  const VS = '<b>How to read it:</b> The higher the water pipe, the greater the water pressure. The blue droplets are the water flow: the faster they move, the more water flows.';
  M3D.extra('dev', [
    { soft: '<b>How to read it:</b> Height is water pressure, and the blue droplets are the water flow. With the ideal valve fully open, both sides are at the same height. Fully closed, not a drop flows. So it wastes no effort and generates no heat.',
      ys: { w: 'Throttling the water with a half-open valve wastes effort for nothing. So switch to a valve that is either fully open or fully closed. But does the valve itself get tired?', d: 'An ideal valve fully open has no pressure difference across it. Fully closed, there is no flow. It costs no effort at all.' },
      ks: 'Ideal valve: the same height on both sides when fully open, no flow when fully closed, no heat.' },
    { soft: 'When a real valve is fully open, the water still meets a little resistance as it flows, leaving a small pressure difference across the valve. The more water flows, the harder the valve works and the hotter it gets (red glow).',
      ys: { w: 'Even a real valve that is fully open has a little resistance.', d: 'The more water flows, the hotter the valve gets.' },
      ks: 'A real valve still has a little resistance when fully open; the more water flows, the hotter it gets.' },
    { soft: 'At the instant the valve is opening or closing, the pressure difference is large and the water rushes hard, so the valve takes the worst beating. Every switch gives it another blow.',
      ys: { w: 'A fully open valve has resistance. What about the instant it opens or closes?', d: 'At the instant the valve is half-open, the pressure difference is large and the water rushes hard. That is when the valve takes the worst beating.' },
      ks: 'The valve takes the worst beating at the instant it opens or closes.',
      gs: { q: 'When does the valve take the worst beating?', o: ['When it stays fully open', 'When it stays fully closed', 'At the instant it is opening or closing'], why: 'At the switching instant, the pressure difference is large and the flow is strong too — the two come together. That is when the valve works hardest and gets hottest.' } },
    { soft: 'The more often the valve is switched, the more blows it takes, and the hotter it gets. Once its temperature crosses the red line, the valve breaks.',
      ys: { w: 'The more often the valve is switched, the smoother the flow and the smaller the tank. Could you switch it infinitely often?', d: 'Every switch gives it a blow. The more often, the hotter; past the red line it breaks.' },
      ks: 'The more often it switches, the hotter it gets; past the red line it breaks.' },
    { soft: 'Switch to an AC water pump, a flap gate and a waterwheel lamp. The gatekeeper pushes the gate at time α in each period, and the gate stays open. Only when the water stops does the gate close by itself. The later the push, the shorter the time water flows, and the dimmer the lamp.',
      ys: { w: 'Electronic valves are expensive and fragile. Is there a sturdier, cheaper gate?', d: 'Flap gate: the gatekeeper gives it a push and it opens; it closes by itself only when the water stops. The later the push, the shorter the time water flows.' },
      ks: 'A flap gate opens with a push and closes only when the water stops. The later the push, the dimmer the lamp.',
      misS: 'Open for half as long, the lamp does not go half as bright. It only dims a little.',
      gs: { q: 'The gatekeeper pushes later, so the gate is open for half as long. What happens to the lamp?', o: ['It also goes half as bright', 'It dims only a little, still about seventy percent bright', 'Nothing changes at all'], why: 'The brightness of the lamp does not follow the open time directly. When the open time is halved, the brightness only drops to about 71 %.' } }
  ]);
  M3D.extra('rc', [
    { soft: VS + '<br>Three water pumps pressurize in turn, and the pressures in the three pipes rise and fall one after another. At any moment, one is the highest and one is the lowest.',
      ys: { w: 'The user wants a steady one-way flow, but the water network gives three pumps that draw back and forth.', d: 'First look at the three pipes: their pressures rise and fall, and at any moment one is the highest and one the lowest.' },
      ks: 'The three pipes rise and fall; one is always the highest and one the lowest.' },
    { soft: 'Each of the three pipes has a check valve leading to the upper main. The pressure in the main is always that of the highest of the three. Only that check valve is open (green).',
      ys: { w: 'How do we get a one-way flow out of water that is pumped back and forth?', d: 'A check valve lets water flow only one way and automatically connects the highest pipe to the main.' },
      ks: 'Whichever pipe is highest, its check valve opens and the main follows it.',
      gs: { q: 'Each of the three pipes has a check valve leading to the upper main. What will the pressure in the upper main be?', o: ['Always the pressure of the first pipe', 'Whichever is highest at that moment', 'The average of the three'], why: 'Only the check valve of the highest-pressure pipe is open. It pushes the main up to the same height and holds the other two check valves shut.' } },
    { soft: 'Below, add a row of reversed check valves; the lower main always follows the lowest pipe. The user is connected between the upper and lower mains. Water flows out through the highest pipe and returns through the lowest.',
      ys: { w: 'With only the upper main, the water cannot return, and the pressure difference still wavers.', d: 'Add another row of check valves connected to the lowest pipe. The pressure difference wavers much less.' },
      ks: 'The top picks the highest, the bottom picks the lowest, the user sits in between, and the pressure difference wavers less.' },
    { soft: 'Replace the check valves with <b>flap gates + gatekeepers</b>. The gatekeeper deliberately opens the new gate a little later, so the old gate stays open longer. The pressure in the main is dragged down, so the average pressure difference gets smaller.',
      ys: { w: 'A check valve obeys nobody: the pressure difference is fixed. But the user wants an adjustable pressure difference.', d: 'Switch to flap gates with gatekeepers. The later the gatekeeper opens, the smaller the average pressure difference.' },
      ks: 'The later the gatekeeper opens, the smaller the pressure difference at the user.' },
    { soft: 'Downstream there is a pump (a motor being dragged round by a weight) pushing back. If the gatekeeper waits too long, the upper main ends up lower than the lower main, yet the water still flows in the old direction. The downstream pump is pushing water back into the network.',
      ys: { w: 'The downstream pump is dragged round by a weight and is pumping against the flow. Can this water be sent back?', d: 'Wait a little longer, and the upper main ends up lower than the lower one, yet the water still flows in the old direction. The water is pushed back into the network.' },
      ks: 'If the gatekeeper waits long enough, the water is pushed back into the network.',
      gs: { q: 'After the gatekeeper delays more than half a beat, what happens to the direction of the water flow?', o: ['It reverses', 'It stays the old way', 'It stops'], why: 'A flap gate lets water go only one way, so the flow direction does not change. What changes is the pressure difference: it reverses, and the water is pushed back into the network.' } }
  ]);
})();
