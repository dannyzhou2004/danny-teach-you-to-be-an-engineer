/* 软核"更软"（样板：第 0、3 章）：短句、口语、不出现符号，数字换成比较；比喻名与首页对照表一致。
   只覆盖软核文字（soft / misS / gs），硬核不动。 */
(function () {
  const VS = '<b>How to read this:</b> The higher the pipe, the greater the water pressure. The blue droplets are the flow: the faster they flow, the more water there is.';
  M3D.extra('rl', [
    { soft: VS + '<br>The pump raises the left pipe to a height of 24 V. Open the valve and water flows down the thin pipe (the resistor). Close the valve and the water stops at once.',
      misS: 'The thin pipe does not "use up" the water. Whatever flows in flows out again; what gets used up is pressure, turned into heat.',
      gs: { q: 'After the water has passed through the thin pipe, how does what returns to the pump compare with what set out?', o: ['A little less — the thin pipe used some up', 'The same amount; what is used up is pressure, not water', 'It becomes zero'], why: 'The pipe is one closed loop, so whatever flows in flows out. Water flows from high to low; what drops is the pressure, turned into heat, and not a drop of water is lost. The same goes for current.' } },
    { soft: 'An inductor is like a long, heavy pipe. The column of water has inertia, so when the valve opens the flow can only rise bit by bit.',
      misS: 'An inductor does not block the water; it just will not let the flow change all at once. Once the flow is steady, there is no pressure difference across it.' },
    { soft: 'The water is rushing and you suddenly slam the valve shut: <b>water hammer</b>! The pressure shoots sky-high in an instant and the valve gets smashed.',
      misS: 'Close the valve and the column of water does not stop at once; it keeps charging forward. How hard it hits depends on how fast you close the valve, not on the tower pressure.',
      gs: { q: 'What happens to the pipe after the valve when you slam it shut while the water is rushing?', o: ['The pressure slowly falls to zero', 'The pressure shoots to an extreme in an instant', 'Nothing changes at all'], why: 'The long column cannot stop and charges forward, so the pressure shoots to an extreme in an instant. The part on the plot that flies off the scale and turns red is the water hammer.' } },
    { soft: 'Add a small bypass with a check valve next to the valve. When the valve shuts, the column of water takes the detour and slows to a stop instead of smashing the valve.',
      gs: { q: 'With the bypass in place, what happens to the water in the long pipe when the valve shuts?', o: ['It stops at once', 'It takes the bypass and then slows to a stop', 'It flows backwards at once'], why: 'The column has inertia and cannot stop at once. With no way out it smashes the valve; with the bypass it goes round the detour and slows to a stop.' } },
    { soft: 'Open and close the valve very fast and the long column cannot keep up: the flow just wobbles gently around its middle value. The longer the valve stays open, the more water flows on average.' }
  ]);
  M3D.extra('mech', [{}, {}, { misS: 'Voltage does not set the speed directly. What voltage changes first is the torque; the speed builds up slowly from the torque difference and finally settles where the person’s effort equals the pull of the bucket.' }]);
  M3D.extra('bk', [
    { soft: VS + '<br>The water tower (48 V) feeds the user directly. As the valve opens and closes, the pressure at the user jumps up and down.' },
    { soft: 'Add a long pipe to steady the flow. But closing the valve brings the water hammer back.' },
    { soft: 'Add a small bypass with a check valve. When the valve shuts, the column draws water from the reservoir below and keeps flowing. The flow only ripples gently.' },
    { soft: 'Add a water tank in front of the user. The tank takes up and gives back the surplus and the shortfall, and the pressure at the user hardly wobbles.',
      gs: { q: 'With the tank in place, what happens to the flow in the long pipe?', o: ['It becomes a flat line', 'It still rises and falls; the tank takes up the surplus', 'It becomes a rush-and-stop'], why: 'The tank steadies the pressure at the user. The flow in the long pipe still follows the valve, the surplus goes into the tank and the shortfall is made up by the tank.' } },
    { soft: 'The longer the valve is open, the higher the water level in the tank. Want half the tower’s pressure? Keep the valve open half the time (duty cycle D = 0.5).' },
    { soft: 'When the user draws very little water, the long column comes to a complete stop for a moment in every cycle. The water level in the tank is then higher than the usual calculation predicts.',
      gs: { q: 'When the user draws very little water, what happens to the water level in the tank?', o: ['It drops to zero', 'Higher than “duty cycle D × tower pressure” predicts', 'Exactly as predicted'], why: 'The column stops for a moment in every cycle, which pushes the tank level up. So with very little water drawn, the actual pressure is higher than the usual calculation.' } }
  ]);
})();
