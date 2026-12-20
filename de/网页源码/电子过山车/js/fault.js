/* 找故障（实习调试向）：一个共用的步骤模板。
   每章给出几种故障：{ key: { name: '显示名', look: '这种故障会看到什么', why: '为什么会这样（猜对后显示）' } }，
   以及 set(key)（把电路弄坏并重算）和 read()（返回读数 HTML）。
   学生先看读数和 3D，再选坏掉的零件；猜错时告诉他"如果真是它坏了会看到什么"，两次猜错后给提示，也可以直接看答案。 */
window.FaultStep = function (o) {
  const keys = Object.keys(o.faults);
  let cur = null, guess = null, tries = 0, shown = false;
  const pick = () => { const ks = keys.filter(k => k !== cur); return ks[Math.floor(Math.random() * ks.length)]; };
  const F = k => o.faults[k];
  const short = k => F(k).name.replace(/（.*）/, '');
  function feedback() {
    if (shown) return `<b>Antwort: ${F(cur).name}.</b>${F(cur).why}`;
    if (!guess) return '';
    if (guess === cur) return `<b>Richtig!</b> Defekt ist ${F(cur).name}. ${F(cur).why}`;
    return `<b>Nicht ${short(guess)}.</b> Wäre genau das defekt, würdest du sehen: ${F(guess).look}` + (tries >= 2 ? `<br><b>Tipp:</b>${F(cur).hint || F(cur).look}` : '');
  }
  const st = Object.assign({ fault: true }, o.card, {
    enter() { cur = pick(); guess = null; tries = 0; shown = false; o.set(cur); },
    tick(t, dt) { if (o.tick) o.tick(t, dt); o.W.info = o.read() + (guess || shown ? '<br>' + feedback() : ''); },
    knobs: [
      { type: 'chips', label: 'Defektes Bauteil', opts: o.opts || keys.map(k => [k, short(k)]), rerender: true, cur: () => guess, on: v => { if (shown) return; guess = v; if (v !== cur) tries++; } },
      { type: 'chips', label: 'Nochmal', rerender: true, opts: [['new', 'Anderen Fehler'], ['ans', 'Antwort zeigen']], cur: () => null, on: v => { if (v === 'ans') { shown = true; return; } cur = pick(); guess = null; tries = 0; shown = false; o.set(cur); } }]
  });
  return st;
};
