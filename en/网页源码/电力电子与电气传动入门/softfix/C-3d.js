/* 软核"更软"：第 8、9、10 章 + 实验台(hb)。只覆盖软核字段，硬核不动。须在 x3d.js 之后加载。 */
(function () {
  M3D.extra('rf', [
    { soft: 'The outer ring is the motor’s “shell” (the stator). Inside it sit three sets of coils, like three rows of spectators in a stadium. Each row is seated a third of a circle apart.',
      ks: 'Three sets of coils, a third of a circle (120°) apart.' },
    { soft: 'Only one row of spectators stands up and sits down. The wave only rises and falls in place; it does not run around the stadium. The small compass needle in the middle is pulled this way and that and cannot turn.',
      gs: { q: 'If only one row of spectators stands up and sits down, what happens to the little needle in the middle?', o: ['It turns round and round with the wave', 'It is only pulled back and forth and cannot turn', 'It does not move at all'], why: 'One row only stands up and sits down in place; the wave does not run around. Nothing carries the needle round, so it can only swing back and forth.' },
      misS: 'A wave rising and falling in place is really two waves running in opposite directions cancelling out. That is why a single-phase motor cannot start by itself.' },
    { soft: 'Three rows of spectators stand up in order: first the first row, then the second, then the third. Nobody leaves their seat, yet the wave runs round the stadium! The little needle surfs the wave and is carried round all the way.',
      ks: 'Three rows stand up in order and the wave runs round the stadium: that is a rotating field.',
      noteS: 'The real magnetic field is the sum of three sets of coils, not individual people.',
      misS: 'The coils do not move; only the field turns.' },
    {},
    { soft: 'Let the spectators stand up in the reverse order, and the wave runs backwards. So to reverse the motor, just swap any two wires.',
      gs: { q: 'What happens to the field if you swap two wires?', o: ['It turns faster', 'It turns the other way', 'It stops'], why: 'The three rows stand up in the reverse order, so the wave runs backwards.' },
      ks: 'Swap any two wires, and the wave runs backwards.' },
    { soft: 'Two waves run round the stadium at once (four poles). The spectators stand up and sit down at the same rhythm, but each wave runs only half a circle before the next takes over. It looks as if it turns half as fast.',
      ks: 'The more poles, the slower the field turns. With four poles it is half as fast.' }
  ]);

  M3D.extra('im', [
    { soft: 'The rotor is like a “squirrel cage”: a ring of aluminium bars, brazed at both ends to two rings. It is not connected to any wires; it is driven entirely by the rotating field blowing past it, like wind blowing a sailboat.',
      ks: 'A squirrel cage is a ring of aluminium bars plus two rings, with no brushes and no electrical connections.' },
    { soft: 'The wind (the rotating field) blows hard, and the sailboat (the rotor) is tied down and cannot move. The speed difference between wind and boat is greatest, and the “wind force” on the sail is strongest. The red and blue colours are the direction of the current.',
      ks: 'The greater the difference between wind and boat, the greater the force on the sail.',
      noteS: 'The analogy shows only one thing: there must be a speed difference for there to be a push.',
      misS: 'At starting the current is greatest, but the push is not necessarily greatest.' },
    { soft: 'Untie the rope, and the boat is pushed faster and faster by the wind. The faster the boat, the smaller the speed difference from the wind and the weaker the force on the sail. So the boat is always a little slower than the wind.',
      gs: { q: 'After the boat is released, can it finally catch up with the wind?', o: ['Yes, exactly as fast as the wind', 'No, it is always a little slower than the wind', 'It will go faster than the wind'], why: 'The faster the boat, the smaller the gap to the wind and the weaker the force on the sail. So a small gap always remains, and that gap is the slip s.' },
      ks: 'It cannot catch up; it is always a little slower than the wind. That little gap is the slip s.',
      misS: 'Even with no cargo the boat cannot catch the wind. If it did, there would be no push, and friction would slow it down at once.' },
    { soft: 'The heavier the cargo, the slower the boat, the bigger the gap to the wind and the greater the force on the sail — just enough to pull it. Load it too heavily, and the boat is “pressed over” and stops.',
      ks: 'The heavier the cargo, the slower the boat and the greater the force on the sail. Too heavy, and the boat stops.' },
    { gs: { q: 'If you tow the boat to exactly the speed of the wind, what happens to the force on the sail?', o: ['It becomes greatest', 'It becomes zero', 'It reverses'], why: 'When boat and wind are equally fast, the sail feels no wind and there is no push at all.' },
      ks: 'At the wind’s own speed there is no push. So there must be slip for the motor to produce torque.' },
    { soft: 'The boat is towed faster than the wind; the sail is blown “backwards” and becomes a brake parachute. The boat’s momentum turns into electricity and is sent back to the grid.',
      gs: { q: 'If you tow the boat faster than the wind, where does most of your effort go?', o: ['It all turns into heat in the sail', 'It becomes electricity and is sent back to the grid', 'It is “eaten” by the wind and disappears'], why: 'The sail is blown backwards, and the boat becomes a wind turbine generating power. Most of the effort becomes electricity and is sent back to the grid. That is how wind turbines work.' },
      ks: 'The boat is faster than the wind, the push reverses, and the motor becomes a generator feeding electricity back to the grid.',
      misS: 'Braking does not just have to burn up the effort. Going faster than the wind, the motor feeds electricity back to the grid — that is regenerative braking.' }
  ]);

  M3D.extra('pm', [
    { soft: 'The rotor is itself a magnet; its field turns with it. It is the “dog” that has to be led along.',
      ks: 'The rotor is its own magnet, so it needs no speed difference to produce torque.' },
    { soft: 'The person (the rotating field, gold arrow) walks forward, and the dog (the rotor, red arrow) is led on a rope, going at the same speed. With no cargo, the rope is almost straight.',
      ks: 'The dog is led on a rope and goes as fast as the person.',
      noteS: 'The real “rope” is magnetic force; the more slanted the rope, the greater the pull.' },
    { soft: 'The heavier the cargo the dog drags, the more slanted the rope becomes (the load angle δ). At 90° the pull is greatest. Any heavier, and the dog breaks free and is swung round and round (pole slipping).',
      gs: { q: 'The dog’s cargo gets heavier. What happens to its speed?', o: ['A little slower', 'Unchanged: only the rope gets more slanted', 'It stops at once'], why: 'The dog can only go as fast as the person. The heavier the cargo, the more slanted the rope, but the speed does not change. Only when it slants too far does the dog break free.' },
      ks: 'The speed does not change; what changes is the slant δ of the rope. Too far, and the dog breaks free.',
      misS: 'With heavier cargo the dog does not slow down; what changes is how slanted the rope is.' },
    { soft: 'Switch to a clever dog handler: he always stands directly beside the dog and pulls, wasting no effort. The harder he pulls, the heavier the load the dog drags.',
      ks: 'Place the current perpendicular to the magnet; all the effort goes into pulling the load.' },
    { soft: 'The dog runs too fast and its own momentum is too great for the person’s strength to keep up. Pull the rope back a little to cancel part of that momentum, and the dog can run faster. It can only pull less cargo.',
      gs: { q: 'The person’s strength is at its limit, and the dog wants to go faster. What can be done?', o: ['Increase the pulling force even more', 'Pull the rope back a little to cancel part of the momentum', 'It cannot be done; the motor must be replaced'], why: 'The person’s strength is at its limit, and the dog cannot outrun it. Only by pulling back on the rope and cancelling part of the momentum can it go faster. The price is less cargo.' },
      ks: 'Pull the rope back a little, and the dog can go faster, but it can pull less cargo.' }
  ]);

  M3D.extra('hb', [
    { soft: '<b>How to read it:</b> height is water pressure, and the blue droplets are the water flow.<br>On the left is the water tower; in the middle four valves in two pairs, and the waterwheel is connected between points A and B. The valves switch in pairs, so the pressures at A and B are sometimes left high and right low, sometimes left low and right high.',
      ks: 'The H-shaped valves make the pressure across the waterwheel alternately positive and negative. The longer it stays positive, the faster the wheel turns forward.' },
    { ks: 'Forward turning with effort in the same direction is Quadrant I: water drives the waterwheel round.' },
    { soft: 'The waterwheel is spinning fast on inertia when the pressure from the tower suddenly drops. The waterwheel pushes water back the other way, and the water returns to the tower through the check valve. The waterwheel is braked.',
      gs: { q: 'The waterwheel is turning; the tower’s pressure is lowered below what the wheel itself “pushes out”. What happens to the water?', o: ['It rushes harder', 'It flows backwards, and the waterwheel starts braking', 'It stays the same'], why: 'The wheel’s own pressure is higher than the tower’s, so the water is forced back into the tower. The wheel is braked, and the effort is stored back in the tower. This is Quadrant II.' },
      ks: 'The tower’s pressure is lower than the wheel’s own, so water flows backwards to the tower.',
      misS: 'Braking does not just burn energy into heat. Most of it is stored back in the tower; only when the tower is full is the excess burned off.' },
    { ks: 'With duty cycle D below one half, the water drives the waterwheel backwards: Quadrant III.' },
    { soft: 'A weight hangs on the waterwheel and drags it backwards. The waterwheel pulls back with effort, lowering the weight slowly. Along the way it pushes water back into the tower.',
      gs: { q: 'The weight drags the waterwheel backwards and lowers slowly. Where does the energy of the falling weight go?', o: ['It all turns into heat in the waterwheel', 'Most of it is pushed back into the tower', 'It disappears'], why: 'The wheel is dragged by the weight and in turn pushes water back into the tower. Elevators and cranes save energy this way. Braking does not mean burning up the effort.' },
      ks: 'The waterwheel turns backwards yet pulls back with effort: Quadrant IV. The effort is stored back in the tower.' },
    { ks: 'Water driving the waterwheel round is motoring; the waterwheel pushing water back is braking.' }
  ]);
})();
