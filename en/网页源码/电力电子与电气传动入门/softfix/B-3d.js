/* B：第 4、5、6、7 章 3D 软核"更软"覆盖。只改软核字段；gs 的选项顺序不变（正确答案位置沿用原来的）。 */
(function () {
  const VS = '<b>How to read it:</b> The higher the water pipe, the greater the water pressure. The blue droplets are the water flow: the faster they move, the more water flows.';
  /* 第 4 章 逆变器 */
  M3D.extra('iv', [
    { soft: VS + '<br>A water tower up high, a reservoir down low. A three-way valve connects the outlet to either the tower or the reservoir. There are only these two pressures.',
      qs: 'With only two pressures, high and low, how do we get a flow that goes back and forth? First see what a three-way valve can do.',
      ys: { w: 'The water tower supplies pressure in only one direction, but the waterwheel needs a flow that goes back and forth.', d: 'Use a three-way valve to connect the outlet sometimes to the tower, sometimes to the reservoir. First see what it can do.' },
      ks: 'One three-way valve, only two outlet pressures: the high of the tower, or the low of the reservoir.' },
    { soft: 'The time the three-way valve spends connected to the tower slowly grows and shrinks like a sine. The pressure after the valve still has only two levels, but the average pressure (the green ring) rises and falls like a sine.',
      qs: 'With only two pressure levels, how do we get a smoothly varying pressure?',
      ys: { w: 'The three-way valve has only two pressure levels, but the waterwheel needs a smoothly varying pressure.', d: 'Vary the time connected to the tower like a sine, and the average pressure follows. Like a newspaper printing a photo with tiny dots.' },
      ks: 'Vary the time the three-way valve spends connected to the tower, and the average pressure can be anything you like.',
      noteS: 'The diagram switches only 9 times per period so you can see it. Real valves are tens of times faster.',
      gs: { q: 'The three-way valve has only two pressure levels, high and low. How do we get an average pressure in between?', o: ['Put a resistor in series after it to divide the pressure', 'Stay connected to the tower a little longer than to the reservoir', 'It cannot be done'], why: 'Stay connected to the tower a little longer, and the average pressure is a little higher. The valve itself wastes no energy, but a resistive divider heats up for nothing.' } },
    { soft: 'Three three-way valves, offset by a third of a period, connect to the motor’s three long pipes. The inertia of the long pipes smooths the pulsing pressure. The water in the three pipes then flows back and forth slowly like a sine.',
      ys: { w: 'The motor needs water flowing back and forth through three pipes in turn.', d: 'The three three-way valves are offset by a third of a period. The inertia of the long pipes smooths the pulsing pressure, and the flow becomes smooth.' },
      ks: 'The inertia of the long pipes smooths the pulsing pressure, so the flow is close to a sine.',
      gs: { q: 'The three-way valve jumps between the high and low levels. What happens to the water in the long pipes?', o: ['It is a square wave that also pulses on and off', 'Close to a sine, since the inertia of the long pipes smooths it', 'Zero, because the average pressure is zero'], why: 'A column of water has inertia and its flow cannot change suddenly. The pressure jumps back and forth quickly, the flow cannot keep up, and it just follows the sine of the average pressure.' } },
    { soft: 'Watch the combinations of the three valves in slow motion: each valve connects either up or down, so there are only 8 in all. When all three connect to the same side, the three pipes have the same pressure and the water keeps flowing on inertia alone.',
      qs: 'How many combinations do three valves have in all?',
      ys: { w: 'How should the three valves be combined for the water to flow best?', d: 'Each valve connects either up or down, so there are only 8 in all. Every picture is just a fast switch among these 8.' },
      ks: 'Three valves, two choices each: 8 combinations in all.' }
  ]);

  /* 第 5 章 卷扬机（辘轳） */
  M3D.extra('mech', [
    { ks: 'The pull of the hand and the weight of the bucket are in opposite directions. When the two are equal, the windlass does not accelerate.',
      noteS: 'The diagram shows only one shaft. The animation is much slower than reality.' },
    { soft: 'If the pull of the hand is heavier than the bucket, the windlass spins faster and faster. If it is lighter, it gets slower and slower, until the bucket drags it backwards.',
      ys: { w: 'What happens when the pull of the hand and the bucket are not equal?', d: 'The extra force makes the windlass spin faster; not enough and it gets slower and slower. The bigger the difference, the faster it changes.' },
      ks: 'The difference in force sets how fast it accelerates, not the speed itself.',
      gs: { q: 'The pull of the hand stays a little heavier than the bucket. What happens to the windlass’s speed?', o: ['It stays at some speed', 'It keeps spinning faster and faster', 'It slowly gets slower'], why: 'There is always a little extra force, so the windlass keeps accelerating. The difference in force sets how fast it accelerates, not the speed.' } },
    { soft: 'The faster a real person cranks, the less force the hand can apply. As you crank, the force ends up exactly equal to the bucket’s weight, and the speed becomes steady. That speed is the operating point.',
      ys: { w: 'Why does a person not keep spinning faster and faster?', d: 'The faster you crank, the less force the hand can apply. When the force just equals the bucket’s weight, the speed is steady.' },
      ks: 'The faster you crank, the less force you can apply, until it matches the bucket’s weight.',
      misS: 'Voltage does not directly set the speed. It first changes the pull of the hand; the speed builds up slowly from the difference in force.',
      gs: { q: 'A person suddenly cranks harder. What happens to the windlass’s speed?', o: ['It jumps at once to the new speed', 'First the pull of the hand increases, then the windlass slowly accelerates to a new balance', 'It does not change'], why: 'Exerting more force first changes the force. With more force than the bucket, the windlass accelerates. As it spins faster the force shrinks, until it equals the bucket again. Speed is built up by acceleration.' } },
    { soft: 'Add a heavy flywheel to the windlass. The final speed is unchanged, but starting and stopping both take a long time.',
      ys: { w: 'What happens if you fit the windlass with a heavy flywheel?', d: 'The final speed is unchanged, but it takes longer to start and to stop.' },
      ks: 'A flywheel does not change the final speed; it only makes it arrive more slowly.',
      noteS: 'The flywheel in the diagram is only schematic, to make the acceleration visible.' },
    { soft: 'Lowering the bucket into the well, you do not let go: you keep pulling upward, letting it go down slowly. Your pull is still upward, yet the bucket is moving down. Now the bucket is leading you, and energy flows the other way.',
      ys: { w: 'When lowering the bucket into the well, you must not let go.', d: 'You keep pulling upward, letting the bucket go down slowly. Now the bucket leads you, and energy flows the other way.' },
      ks: 'Force up, windlass turning down: the person holds the bucket back, and energy flows back to the supply. Quadrant IV.',
      gs: { q: 'As the bucket is lowered, which way is the pull of the hand?', o: ['Downward, helping the bucket fall', 'Still upward, holding the bucket back', 'There is no force'], why: 'The person holds the bucket back, letting it go down slowly. The force is up and the bucket moves down: opposite directions, and that is braking.' } },
    { soft: 'Replace the windlass with a windmill. The faster you crank, the greater the air resistance. Whichever way you crank, the wind pushes against you; it never drags the windmill backwards.',
      ys: { w: 'Not every load pulls downward forever like a bucket.', d: 'The faster the windmill is cranked, the stronger the wind. Whichever way you crank, the wind pushes against you and never pulls you back.' },
      ks: 'A windmill always pushes against you. Only a weight like the bucket drags a person backwards.' },
    { soft: 'Try it yourself: when is the person cranking the windlass (motoring), and when is the bucket leading the person (braking)?',
      ys: { w: 'Each earlier step explained one thing. Now judge for yourself: what happens when the pull of the hand or the bucket’s weight changes?', d: 'Look at only two things: which way the windlass turns, and which way the hand pushes. Same direction: the person is cranking. Opposite: the bucket is leading.' },
      ks: 'The direction of rotation and the direction of the pull agree: motoring. They are opposite: braking.' }
  ]);

  /* 第 6 章 直流电机 */
  M3D.extra('dc', [
    { soft: 'Think of the magnetic field as an invisible stream of water. It pours out of the N pole, passes through the middle, flows into the S pole, and loops back around the outside: a closed loop. The denser the droplets, the stronger the field.',
      ks: 'The stream leaves the N pole, comes back to the S pole, and loops round. The denser it is, the stronger the field.',
      noteS: 'There is no real water in a magnetic field; the droplets only show direction and strength.' },
    { soft: 'When current flows in a wire, a small eddy spins up around it. On one side it runs with the main stream, so the water is more crowded. On the other side it runs against it, and the water slows. The crowded side pushes the wire toward the loose side. Reverse the current, and the push reverses too.',
      ks: 'A current-carrying wire placed in the stream is pushed to one side. Reverse the current, and the push reverses too.',
      noteS: 'The eddy analogy only shows which side is more crowded; how large the force is cannot be estimated from it.' },
    { soft: 'The two sides of the coil, one pushed up and one pushed down, make the coil turn. But after it turns past, both hands still push the same way as before, twisting it back; it swings to and fro and finally stops. Like pedalling a bike in only one direction: once the pedal reaches the bottom, you cannot push any more.',
      ks: 'The two sides are pushed in opposite directions, and the coil starts to turn. Without commutation, it only swings back and forth.',
      gs: { q: 'With only one coil and no commutator, what happens after current is applied?', o: ['It keeps turning in one direction', 'It swings around the vertical position and finally stops', 'It does not move at all'], why: 'After turning past the vertical, the push on the two sides has not changed direction, but it twists the coil back. So it only swings back and forth.' } },
    { soft: 'The commutator is a switch that changes feet by itself: every half turn it reverses the current direction. Left and right feet take turns pushing down, so the pedal keeps turning one way. The small yellow dots are current; they reverse every half turn.',
      ks: 'Every half turn the commutator reverses the current direction, so the push keeps pointing the same way.' },
    { soft: 'One person pedalling gives a jerky effort. Four people take turns pedalling the same shaft: someone is always pushing, so the bike runs smoothly.',
      ks: 'Several coils take turns pushing; one of them is always driving, so the turning is smooth.' },
    { soft: 'The faster you ride, the more the pedals push back against your feet (back EMF). At the start the pedals are light and one push gives a big force. The faster you go, the less force you can push in. When the effort just balances the resistance, the speed is steady.',
      ks: 'The faster it turns, the more it pushes back and the less force can get in, until it balances the resistance.',
      noteS: 'The pedals pushing back is only an analogy; the real back EMF is the voltage induced in the coil.',
      gs: { q: 'As the motor turns faster and faster, what happens to the current?', o: ['It gets larger and larger', 'It gets smaller and smaller', 'It stays the same'], why: 'The faster it turns, the more it pushes back and the less force can get in, so the current gets smaller and smaller.' } },
    { soft: 'The battery is how full it is; the slope is how steep it is; the magnetic flux is the gear. Shift to a high gear: the bike goes faster, but the same slope takes more force. The animation is much slower than reality.',
      ys: { w: 'Now that the principle is clear, how do the battery, slope and gear change the speed and the effort?', d: 'A smaller battery: the bike is slower. Uphill: more force, slightly less speed. High gear: faster, but each push is harder.' },
      ks: 'Small battery: slow. Steep slope: more effort, slightly slower. High gear: fast, but harder work.' }
  ]);

  /* 第 7 章 控制环 */
  M3D.extra('ctl', [
    { soft: '<b>How to read it:</b> each pipe is a command or a reading, and its height is its size. Open-loop control is like only pressing the accelerator and never looking at the speedometer. On a hill the bike slows down, and you do not even know.',
      ks: 'Open loop: change the slope and the speed changes, and nobody knows.' },
    { soft: 'Now start watching the speedometer: however much you are slow, that is how much more you push. But on a hill you only push more after you are “slow”, so you are always a little slower than the target.',
      ks: 'Watch the speedometer and push as much as you are slow: the gap gets smaller but never quite vanishes.',
      gs: { q: 'With only “push as much as you are slow”, after a hill appears, can the speed return exactly to the target?', o: ['Yes', 'No, there is always a small gap', 'It will shoot right past it'], why: 'You only push more when there is a gap. Once the gap becomes zero, you stop pushing more, so a tiny gap always remains.' } },
    { soft: 'Add another habit: as long as you have not reached the target speed, push a little harder and harder until you are exactly there. After a hill, the speed finally returns to the target.',
      ks: 'As long as you have not reached the target, push harder and harder until the gap is zero.' },
    { soft: 'Add one more rule: the brain only decides how much force to use; the legs apply exactly that force, and at most twice the rated force, so nothing gets torn.',
      ks: 'The brain sets how much force to use; the legs deliver it. Force has a limit, so it never overdoes it.',
      gs: { q: 'Starting from rest, the target speed is set very high all at once. With the rule “use at most twice the rated force”, what do the legs do?', o: ['They use dozens of times the force at once', 'They use the maximum allowed force and the speed rises evenly', 'They use no force at first, and wait until the speed arrives'], why: 'Far from the target, the force the brain wants exceeds the limit and is cut off. The force stays constant, so the bike accelerates evenly, easing off only near the target.' } },
    { soft: 'Push a little more (large K<sub>p</sub>): quick response, but easy to overshoot. “Push harder and harder” applied too fast (small T<sub>n</sub>): the speed swings back and forth.',
      ks: 'Pushing too hard overshoots. Pushing harder and harder too fast swings back and forth.' }
  ]);
})();
