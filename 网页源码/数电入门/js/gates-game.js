/* 第 2 章的小游戏：拨开关。三种玩法，由浅入深：
   ① 点亮它：一排开关经过几层门连到一盏灯，拨到灯亮为止
   ② 猜门：拨两个开关，看灯的反应，认出盒子里是哪种门
   ③ 搭门闯关：从一种门（与非门）开始，自己放门、连线；搭成的门会变成下一关的积木
   电路的画法和求值用公共框架的 Sch；③ 的编辑器自己画线，因为 Sch 的导线碰到别的端点会自动连上，不适合随手乱接 */
var GateGame = (function () {
  const G2 = {
    NAND: { n: '与非门', f: (a, b) => a === 0 || b === 0 ? 1 : a === 1 && b === 1 ? 0 : 'x' },
    NOT: { n: '非门', one: true, f: a => a === 'x' ? 'x' : 1 - a },
    AND: { n: '与门', f: (a, b) => a === 0 || b === 0 ? 0 : a === 1 && b === 1 ? 1 : 'x' },
    OR: { n: '或门', f: (a, b) => a === 1 || b === 1 ? 1 : a === 0 && b === 0 ? 0 : 'x' },
    NOR: { n: '或非门', f: (a, b) => a === 1 || b === 1 ? 0 : a === 0 && b === 0 ? 1 : 'x' },
    XOR: { n: '异或门', f: (a, b) => a === 'x' || b === 'x' ? 'x' : a ^ b },
    XNOR: { n: '同或门', f: (a, b) => a === 'x' || b === 'x' ? 'x' : 1 - (a ^ b) }
  };

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const bitsOf = (i, n) => Array.from({ length: n }, (_, j) => i >> (n - 1 - j) & 1);
  const btn = (k, t, x) => `<button type="button" data-g="${k}"${x || ''}>${t}</button>`;
  const css = document.createElement('style');
  css.textContent = `
  .gg-msg{min-height:3.2em;margin:10px 0;padding:10px 14px;border-left:4px solid var(--gold);background:var(--panel);max-width:80ch}
  .gg-msg.ok{border-color:#2f9e44}.gg-msg p{margin:.2em 0}
  .gg-goal{margin:12px 0 4px;max-width:80ch}.gg-goal b{font-size:17px}
  .gg-lv button{min-height:38px;padding:5px 12px;font-size:14px}.gg-lv button.done::after{content:" ✓";color:#2f9e44;font-weight:800}.gg-lv button[aria-pressed=true].done::after{color:inherit}
  .gg-two{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 24px;align-items:start}
  @media (max-width:900px){.gg-two{grid-template-columns:minmax(0,1fr)}}
  @media (pointer:coarse){.gg-b svg{min-width:640px}}
  .gg-b{overflow-x:auto}.gg-b svg{min-width:520px;max-width:900px}
  .gg-b .slot{fill:transparent;stroke:var(--line);stroke-width:2;stroke-dasharray:6 6;cursor:pointer}.gg-b .slot:hover,.gg-b .slot:focus-visible{stroke:var(--blue);outline:none}
  .gg-b .plus{fill:var(--mut);font-size:22px;pointer-events:none}
  .gg-b .wr{fill:none;stroke:var(--ink);stroke-width:2.4}.gg-b .wr.v1{stroke:var(--red);stroke-width:3.4}.gg-b .wr.vx{stroke:var(--mut);stroke-dasharray:5 5}.gg-b .wr.tmp{stroke:var(--blue);stroke-dasharray:4 5;pointer-events:none}
  .gg-b .pt0{fill:var(--bg);stroke:var(--ink);stroke-width:2;pointer-events:none}.gg-b .port{fill:transparent;cursor:pointer;touch-action:none}
  .gg-b .port:hover+.pt0,.gg-b .port:focus-visible+.pt0{stroke:var(--blue);stroke-width:3.5}.gg-b .port:focus-visible{outline:none}
  .gg-b .pt0.on{fill:var(--blue);stroke:var(--blue)}.gg-b .pt0.want{stroke:var(--blue);stroke-width:3}
  .gg-b .gate{cursor:pointer}.gg-b .gate.sel .pw,.gg-b .gate.sel .pb{stroke:var(--blue);stroke-width:3.4}
  .gg-b .lamp{stroke:var(--ink);stroke-width:2;fill:var(--bg)}.gg-b .lamp.v1{fill:#ffd23f}
  .gg-t td.bad{color:var(--red);font-weight:800}.gg-t td.good{color:#2f9e44;font-weight:800}.gg-t tbody tr{cursor:pointer}`;
  document.head.appendChild(css);

  /* ---------- ① 点亮它 ---------- */
  function light(ui) {
    let n = 4, S = null, tree = null, start = [], tries = 0, won = false;
    const evalTree = b => { let v = b; tree.forEach(L => { v = L.map((k, i) => G2[k].f(v[2 * i], v[2 * i + 1])); }); return v[0]; };
    /* 离现在最近的、能点亮灯的拨法：把所有拨法都算一遍（最多 256 种） */
    const near = b => { let best = null, d = 99; for (let i = 0; i < 1 << n; i++) { const x = bitsOf(i, n); if (evalTree(x) !== 1) continue; const k = x.filter((v, j) => v !== b[j]).length; if (k < d) { d = k; best = x; } } return { d, x: best }; };
    const now = () => start.map((_, i) => S.q('K' + (i + 1)));
    const say = (t, ok) => { ui.msg.className = 'gg-msg' + (ok ? ' ok' : ''); ui.msg.innerHTML = t; };
    function fresh() {
      const pool = n === 4 ? ['AND', 'OR', 'NAND', 'NOR'] : ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'AND', 'NOR'];
      do {
        tree = []; for (let m = n / 2; m >= 1; m /= 2) tree.push(Array.from({ length: m }, () => pick(pool)));
        start = Array.from({ length: n }, () => Math.random() < 0.5 ? 1 : 0);
      } while (evalTree(start) === 1 || near(start).d < (n === 4 ? 1 : 2));
      draw();
    }
    function draw() {
      tries = 0; won = false; ui.fig.innerHTML = '';
      const parts = [], wires = [], yIn = i => 2 + 5 * Math.floor(i / 2) + 2 * (i % 2);
      for (let i = 0; i < n; i++) parts.push({ id: 'K' + (i + 1), k: 'IN', at: [3, yIn(i)], l: String(i + 1), v: start[i] });
      let prev = null, x = 5, ys = null;
      tree.forEach((L, d) => {
        const c = d ? L.map((_, i) => (ys[2 * i] + ys[2 * i + 1]) / 2) : L.map((_, i) => 3 + 5 * i);
        L.forEach((k, i) => {
          const id = 'g' + d + i; parts.push({ id, k, at: [x, c[i]] });
          [0, 1].forEach(j => wires.push(d ? [prev + (2 * i + j) + '.q', x - 2, id + '.' + (j + 1)] : ['K' + (2 * i + j + 1) + '.q', id + '.' + (j + 1)]));
        });
        prev = 'g' + d; ys = c; x += 8;
      });
      parts.push({ id: 'Y', k: 'OUT', at: [x - 1, ys[0]], l: '灯' }); wires.push([prev + '0.q', 'Y.1']);
      S = Sch(ui.fig, { w: x + 3, h: 5 * n / 2 + 1, min: 10, alt: '一排开关经过几层门连到一盏灯', wires, parts });
      S.on = () => {
        tries++; S.light([]);
        if (S.q('Y') === 1) { const m = near(start).d; if (!won) say($t`<p><b>亮了！</b>你拨了 ${tries} 下，这一题最少 ${m} 下。</p>` + `<p>${tries <= m ? $t('一步没浪费。换一题，或者试试 8 个开关。') : $t('想少拨几下，就从灯往回推：最后一个门要出 1，它的两个输入该是什么？')}</p>`, true); won = true; } else if (!won) say($t`<p>拨了 ${tries} 下，灯还没亮。</p>`);
      };
      say($t('<p>点左边的开关，把右边的灯点亮。每个门都按自己的脾气办事，红色的线表示 1。</p>'));
    }
    ui.bar.innerHTML = btn('4', $t('4 个开关'), ' aria-pressed="true"') + btn('8', $t('8 个开关'), ' aria-pressed="false"') + btn('new', $t('换一题')) + btn('re', $t('重来')) + btn('hint', $t('给个提示'));
    ui.bar.onclick = e => {
      const k = e.target.dataset.g; if (!k) return;
      if (k === '4' || k === '8') { n = +k; ui.bar.querySelectorAll('[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === k)); fresh(); }
      if (k === 'new') fresh();
      if (k === 're') draw();
      if (k === 'hint') { const b = now(), t = near(b); if (!t.d) return; const i = t.x.findIndex((v, j) => v !== b[j]); S.light(['K' + (i + 1)]); say($t`<p>从现在起最少还要拨 ${t.d} 下。先拨开关 ${i + 1} 试试，看它后面那个门怎么变。</p>`); }
    };
    fresh();
  }

  /* ---------- ② 猜门 ---------- */
  function guess(ui) {
    const KS = ['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR']; let k = null, S = null, seen = {}, row = 0, over = false;
    const say = (t, ok) => { ui.msg.className = 'gg-msg' + (ok ? ' ok' : ''); ui.msg.innerHTML = t; };
    const table = () => { const a = S.q('A'), b = S.q('B'); ui.side.innerHTML = `<table class="tt1"><thead><tr><th>A</th><th>B</th><th>${$t('灯')}</th></tr></thead><tbody>${[0, 1, 2, 3].map(i => { const [p, q] = bitsOf(i, 2); return `<tr class="${p === a && q === b ? 'on' : ''}"><td>${p}</td><td>${q}</td><td>${i in seen ? seen[i] : '?'}</td></tr>`; }).join('')}</tbody></table>`; };
    const note = () => { seen[S.q('A') * 2 + S.q('B')] = S.q('Y'); table(); };
    function fresh() {
      let j; do j = pick(KS); while (j === k); k = j; seen = {}; over = false; ui.fig.innerHTML = '';
      S = Sch(ui.fig, { w: 19, h: 8, alt: '两个开关、一个不知道是什么的盒子、一盏灯', wires: [['A.q', 'g.A'], ['B.q', 'g.B'], ['g.Y', 'Y.1']], std: false,
        parts: [{ id: 'A', k: 'IN', at: [4, 3], l: 'A', v: 0 }, { id: 'B', k: 'IN', at: [4, 5], l: 'B', v: 0 }, { id: 'g', k: 'BOX', at: [6, 1], w: 5, h: 6, ps: 2, l: ['A', 'B'], r: ['Y'], mid: '?', f: i => ({ Y: G2[k].f(i.A, i.B) }) }, { id: 'Y', k: 'OUT', at: [14, 3], l: '灯' }] });
      S.on = note; note();
      ui.bar.innerHTML = KS.map(x => btn(x, $t(G2[x].n))).join('') + btn('new', $t('换一个盒子'));
      say($t('<p>盒子里藏着六种门中的一种。拨 A、B，看灯的反应，再选出它是谁。拨过的组合会自动记进表里。</p>') + (row ? $t`<p>已经连续认出 ${row} 个。</p>` : ''));
    }
    ui.bar.onclick = e => {
      const x = e.target.dataset.g; if (!x) return; if (x === 'new') { fresh(); return; } if (over) return;
      const n = Object.keys(seen).length;
      if (x === k) { over = true; row++; e.target.setAttribute('aria-pressed', 'true'); say($t`<p><b>对，是${$t(G2[k].n)}。</b>你试了 ${n} 种组合，连续认出 ${row} 个。</p>` + `<p>${n < 4 ? $t('不过还有组合没试过：这次靠的是运气，还是已经排除了别的可能？') : $t('四种组合都看过了，这就是它的真值表。')}</p>`, true); return; }
      row = 0; const c = Object.keys(seen).find(i => G2[x].f(...bitsOf(+i, 2)) !== seen[i]);
      say(c != null ? $t`<p>不是${$t(G2[x].n)}。看表里 A = ${bitsOf(+c, 2)[0]}、B = ${bitsOf(+c, 2)[1]} 这一行：${$t(G2[x].n)}应该出 ${G2[x].f(...bitsOf(+c, 2))}，灯却是 ${seen[c]}。</p>` : $t`<p>不是${$t(G2[x].n)}。你试过的几行它都符合，区别在还没试的那几行里，再拨拨看。</p>`);
    };
    fresh();
  }

  /* ---------- ③ 搭门闯关 ----------
     sol：一种最省的搭法，[门, 输入 1, 输入 2]，第 i 个门叫 g(i)；o：各输出接到谁。检查脚本用它验证每一关真的能过 */
  const LV = [
    { id: 'not', t: '反过来', in: ['A'], out: ['Y'], f: a => [1 - a], gives: 'NOT', goal: '你手里只有与非门。用它做一个非门：A 是 1 时灯灭，A 是 0 时灯亮。',
      hint: ['与非门的两个输入都是 1，才输出 0。现在只有一个开关，另一个输入接谁？', '把 A 同时接到与非门的两个输入上。'], sol: [['NAND', 'A', 'A']], o: ['g1'], done: '两个输入并在一起，与非门就成了非门。它现在是你的积木了。' },
    { id: 'and', t: '两个都要', in: ['A', 'B'], out: ['Y'], f: (a, b) => [a & b], gives: 'AND', goal: '做一个与门：A、B 都是 1，灯才亮。',
      hint: ['与非门的结果和与门正好相反。', '在与非门后面接一个非门，再反一次就对了。'], sol: [['NAND', 'A', 'B'], ['NOT', 'g1']], o: ['g2'], done: '真实芯片里的与门就是这样做的：先与非，再反相。' },
    { id: 'or', t: '有一个就行', in: ['A', 'B'], out: ['Y'], f: (a, b) => [a | b], gives: 'OR', goal: '做一个或门：A、B 至少有一个是 1，灯就亮。',
      hint: ['"至少有一个开着"，换句话说就是"不是两个都关着"。', '先把 A、B 各自反过来，再一起送进与非门。这就是德摩根定理。'], sol: [['NOT', 'A'], ['NOT', 'B'], ['NAND', 'g1', 'g2']], o: ['g3'], done: '与、或、非都齐了，而你只用过一种门。所以与非门叫"万能门"。' },
    { id: 'nor', t: '一个都没有', in: ['A', 'B'], out: ['Y'], f: (a, b) => [1 - (a | b)], gives: 'NOR', goal: '做一个或非门：A、B 都是 0，灯才亮。',
      hint: ['它和或门正好相反。', '或门后面接一个非门。'], sol: [['OR', 'A', 'B'], ['NOT', 'g1']], o: ['g2'], done: '两个房间都没有人才关总灯，用的就是这种判断。' },
    { id: 'xor', t: '只要不一样', in: ['A', 'B'], out: ['Y'], f: (a, b) => [a ^ b], gives: 'XOR', goal: '做一个异或门：A、B 不一样，灯才亮。楼梯上下两个开关控制一盏灯，就是它。',
      hint: ['拆成两个条件：至少有一个是 1，并且不是两个都是 1。', '或门管第一个条件，与非门管第二个条件，再用与门把两个条件合起来。'], sol: [['OR', 'A', 'B'], ['NAND', 'A', 'B'], ['AND', 'g1', 'g2']], o: ['g3'], done: '六种门集齐。下面是真实的任务。' },
    { id: 'press', t: '冲床按钮', in: ['A', 'B', 'C'], out: ['Y'], f: (a, b, c) => [a & b & (1 - c)], goal: 'A、B 是左右手按钮，C 是急停。两个按钮都按下，而且急停没有拍下，冲床才动作（Y = 1）。',
      hint: ['先写式子：Y = A·B·!{C}。照着搭要 3 个门。', '想再省一个：把条件说成"没有哪只手松开，也没有拍急停"。这是或非门的说法。'], sol: [['NAND', 'A', 'B'], ['NOR', 'g1', 'C']], o: ['g2'], done: '双手都占着，就不会有手伸进冲床。真正的设备还要用专门的安全继电器，不能只靠普通逻辑门。' },
    { id: 'door', t: '车门报警', in: ['A', 'B', 'C'], out: ['Y'], f: (a, b, c) => [1 - (a & b & c)], goal: '三个车门开关，关好为 1。只要有一扇没关好，报警灯就亮。',
      hint: ['三扇都关好，灯才灭：Y = !{A·B·C}。', '先用与门合并 A、B，再和 C 一起送进与非门。'], sol: [['AND', 'A', 'B'], ['NAND', 'g1', 'C']], o: ['g2'], done: '这就是本章开头那个问题的答案。' },
    { id: 'mux', t: '二选一', in: ['A', 'B', 'S'], out: ['Y'], f: (a, b, s) => [s ? b : a], goal: 'S = 0 时灯跟着 A 走，S = 1 时灯跟着 B 走。',
      hint: ['把 S 当成两道闸门的钥匙：S = 0 时放 A 过去，S = 1 时放 B 过去。Y = A·!{S} + B·S，要 4 个门。', '用异或门能省到 3 个：先看 A、B 一不一样；不一样，而且选的是 B，就把 A 翻过来。'], sol: [['XOR', 'A', 'B'], ['AND', 'g1', 'S'], ['XOR', 'g2', 'A']], o: ['g3'], done: '它叫数据选择器，第 5 章会再见到。电脑里"这次读哪个寄存器"就靠一大排它。' },
    { id: 'vote', t: '三人表决', in: ['A', 'B', 'C'], out: ['Y'], f: (a, b, c) => [a + b + c > 1 ? 1 : 0], goal: '三个人投票，至少两个人同意（1），灯就亮。',
      hint: ['A·B、B·C、A·C 里有一个成立就行，这样要 5 个门。', '省一个：A、B 都同意；或者 A、B 里有人同意，而且 C 也同意。'], sol: [['AND', 'A', 'B'], ['OR', 'A', 'B'], ['AND', 'g2', 'C'], ['OR', 'g1', 'g3']], o: ['g4'], done: '飞机和核电站里常让三路传感器这样投票，坏掉一路也不会误动作。' },
    { id: 'half', t: '一加一', in: ['A', 'B'], out: ['S', 'C'], f: (a, b) => [a ^ b, a & b], goal: '把两个一位数加起来。S 是本位，C 是进位：1 + 1 = 10，所以 S = 0、C = 1。',
      hint: ['分开看两盏灯：S 什么时候是 1？C 什么时候是 1？', '本位用异或门，进位用与门。'], sol: [['XOR', 'A', 'B'], ['AND', 'A', 'B']], o: ['g1', 'g2'], done: '你刚用"判断"做出了"计算"。它叫半加器。' },
    { id: 'full', t: '全加器', in: ['A', 'B', 'D'], out: ['S', 'C'], f: (a, b, d) => [a ^ b ^ d, a + b + d > 1 ? 1 : 0], goal: '最后一关。D 是低位送来的进位。把 A、B、D 三个一位数加起来，S 是本位，C 是送给高位的进位。',
      hint: ['先用异或门把 A、B 加起来，结果再和 D 异或，就是本位。', '进位有两种来源：A、B 都是 1；或者 A、B 不一样，而且 D 是 1。'], sol: [['XOR', 'A', 'B'], ['XOR', 'g1', 'D'], ['AND', 'A', 'B'], ['AND', 'g1', 'D'], ['OR', 'g3', 'g4']], o: ['g2', 'g5'], done: '把 8 个这样的盒子排成一排，就能加两个字节。第 5 章会讲它，第 14 章用它搭出一颗小 CPU。' }
  ];
  const TOOLS = ['NAND', 'NOT', 'AND', 'OR', 'NOR', 'XOR'];
  const CX = [120, 300, 480], CY = [58, 166, 274], W = 750, H = 332, LX = 660;

  /* 借用 Sch 画好的门符号，三种画法自动一致 */
  const sym = k => { const d = document.createElement('div'); Sch(d, { w: 6, h: 4, std: false, logic: true, parts: [{ id: 'g', k, at: [0, 2], nc: true }] }); return d.querySelector('.pt[data-id="g"]').innerHTML; };

  /* 求值：wires 是 { 'g1.1': 'A', 'Y': 'g1' }（输入端 → 信号来源）；没接的输入是 x */
  function solve(gates, wires, sw) {
    const memo = {}, val = s => {
      if (s == null) return 'x'; if (s in sw) return sw[s]; if (s in memo) return memo[s];
      const g = gates.find(q => q.id === s); if (!g) return 'x'; memo[s] = 'x';
      return memo[s] = G2[g.k].one ? G2[g.k].f(val(wires[s + '.1'])) : G2[g.k].f(val(wires[s + '.1']), val(wires[s + '.2']));
    };
    return val;
  }
  const depth = (gates, wires) => { const d = s => { const g = gates.find(q => q.id === s); return g ? 1 + Math.max(d(wires[s + '.1']), G2[g.k].one ? 0 : d(wires[s + '.2'])) : 0; }; return out => Math.max(...out.map(o => d(wires[o]))); };
  const load = () => { try { return JSON.parse(KIT.get('game')) || {}; } catch (e) { return {}; } };

  function build(ui) {
    let save = load(), cur = LV.find(l => !(l.id in save)) || LV[0], gates = [], wires = {}, sw = {}, tool = 'NAND', sel = null, picked = null, hints = 0, seq = 0, passed = false, drag = null;
    const has = k => k === 'NAND' || LV.some(l => l.gives === k && l.id in save);
    const say = (t, ok) => { ui.msg.className = 'gg-msg' + (ok ? ' ok' : ''); ui.msg.innerHTML = t; };
    const inY = i => H * (i + 1) / (cur.in.length + 1), outY = i => H * (i + 1) / (cur.out.length + 1);
    const pos = p => {                                     /* 端子坐标。来源端：开关名、门编号；输入端：门编号.1、门编号.2、输出名 */
      if (cur.in.includes(p)) return [70, inY(cur.in.indexOf(p))];
      if (cur.out.includes(p)) return [LX, outY(cur.out.indexOf(p))];
      const [id, n] = p.split('.'), g = gates.find(q => q.id === id), x = CX[g.slot % 3], y = CY[Math.floor(g.slot / 3)];
      return n ? [x, G2[g.k].one ? y : y + (n === '1' ? -20 : 20)] : [x + 100, y];
    };
    const isSrc = p => cur.in.includes(p) || gates.some(g => g.id === p);
    const curve = (a, b) => { const d = Math.max(36, Math.abs(b[0] - a[0]) * 0.45); return `M${a[0]} ${a[1]} C${a[0] + d} ${a[1]} ${b[0] - d} ${b[1]} ${b[0]} ${b[1]}`; };
    const nameOf = p => { if (cur.in.includes(p)) return $t`开关 ${p}`; if (cur.out.includes(p)) return $t`灯 ${p}`; const [id, n] = p.split('.'), g = gates.find(q => q.id === id); return n ? $t`${$t(G2[g.k].n)}的输入 ${n}` : $t`${$t(G2[g.k].n)}的输出`; };

    function draw() {
      const val = solve(gates, wires, sw), cls = v => v === 1 ? 'v1' : v === 'x' ? 'vx' : 'v0'; let s = '';
      for (let i = 0; i < 9; i++) if (!gates.some(g => g.slot === i)) { const x = CX[i % 3] + 14, y = CY[Math.floor(i / 3)] - 32; s += `<rect class="slot" data-slot="${i}" x="${x}" y="${y}" width="72" height="64" rx="8" role="button" tabindex="0" aria-label="${$t`空位 ${i + 1}：放一个门`}"/><text class="plus" x="${x + 36}" y="${y + 33}" text-anchor="middle" dominant-baseline="central">+</text>`; }
      Object.entries(wires).forEach(([to, from]) => s += `<path class="wr ${cls(val(from))}" d="${curve(pos(from), pos(to))}"/>`);
      s += '<path class="wr tmp" d=""/>';
      gates.forEach(g => s += `<g class="gate${picked === g.id ? ' sel' : ''}" data-gate="${g.id}" role="button" tabindex="0" aria-label="${$t(G2[g.k].n)}" transform="translate(${CX[g.slot % 3]} ${CY[Math.floor(g.slot / 3)] - 40})">${sym(g.k)}<rect x="18" y="4" width="66" height="72" fill="transparent"/></g>`);
      cur.in.forEach((n, i) => { const y = inY(i); s += `<g class="clk ${sw[n] ? 'lit' : ''}" data-sw="${n}" role="button" tabindex="0" aria-label="${$t`开关 ${n}`}"><path class="pb" d="M52 ${y} H70"/><rect class="pw inb" x="22" y="${y - 15}" width="30" height="30" rx="5"/><text class="inv" x="37" y="${y + 1}" text-anchor="middle" dominant-baseline="central">${sw[n]}</text><text x="37" y="${y - 25}" text-anchor="middle">${n}</text></g>`; });
      cur.out.forEach((n, i) => { const y = outY(i), v = val(wires[n]); s += `<path class="pb" d="M${LX} ${y} H${LX + 18}"/><circle class="lamp ${cls(v)}" cx="${LX + 34}" cy="${y}" r="16"/><text x="${LX + 34}" y="${y + 1}" text-anchor="middle" dominant-baseline="central" style="font-weight:800${v === 1 ? ';fill:#111' : ''}">${v === 'x' ? '?' : v}</text><text x="${LX + 60}" y="${y + 1}" dominant-baseline="central">${n}</text>`; });
      const ports = cur.in.concat(cur.out, gates.flatMap(g => [g.id, g.id + '.1'].concat(G2[g.k].one ? [] : [g.id + '.2'])));
      ports.forEach(p => { const [x, y] = pos(p), want = sel && sel !== p && isSrc(sel) !== isSrc(p); s += `<circle class="port" data-port="${p}" cx="${x}" cy="${y}" r="16" role="button" tabindex="0" aria-label="${nameOf(p)}"/><circle class="pt0${sel === p ? ' on' : want ? ' want' : ''}" cx="${x}" cy="${y}" r="5.5"/>`; });
      ui.fig.innerHTML = `<div class="schx gg-b"><div class="stdr" role="group" aria-label="${$t('电路符号画法')}">${[['cn', '国内'], ['de', '德国'], ['us', '英美']].map(([k, n]) => `<button type="button" data-std="${k}" aria-pressed="${Sch.std === k}">${$t(n, '画法')}</button>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${$t('搭电路的板子')}">${s}</svg></div>`;
      table(val); tools();
    }
    function table() {
      const n = cur.in.length; let ok = 0;
      const rows = Array.from({ length: 1 << n }, (_, i) => {
        const b = bitsOf(i, n), o = {}; cur.in.forEach((k, j) => o[k] = b[j]); const val = solve(gates, wires, o), want = cur.f(...b), got = cur.out.map(k => val(wires[k])), good = want.every((v, j) => v === got[j]); if (good) ok++;
        return `<tr data-row="${i}" class="${cur.in.every((k, j) => sw[k] === b[j]) ? 'on' : ''}">${b.map(v => `<td>${v}</td>`).join('')}${want.map(v => `<td>${v}</td>`).join('')}${got.map((v, j) => `<td class="${v === want[j] ? 'good' : v === 'x' ? '' : 'bad'}">${v === 'x' ? '?' : v}</td>`).join('')}</tr>`;
      });
      ui.side.innerHTML = `<table class="tt1 gg-t"><thead><tr>${cur.in.map(k => `<th>${k}</th>`).join('')}${cur.out.map(k => `<th>${$t`要 ${k}`}</th>`).join('')}${cur.out.map(k => `<th>${$t`现在 ${k}`}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
      if (ok === 1 << n && !passed) win();
    }
    const used = () => { const s = new Set(), go = p => { if (!p || cur.in.includes(p) || s.has(p)) return; s.add(p); go(wires[p + '.1']); go(wires[p + '.2']); }; cur.out.forEach(o => go(wires[o])); return s.size; };
    function win() {
      passed = true; const n = used(), d = depth(gates, wires)(cur.out), first = !(cur.id in save), best = cur.sol.length, nx = LV[LV.indexOf(cur) + 1];
      save[cur.id] = Math.min(n, save[cur.id] || 99); KIT.put('game', JSON.stringify(save));
      say($t`<p><b>过关！</b>用了 ${n} 个门，信号最长要经过 ${d} 级。${n <= best ? $t('这已经是最省的搭法。') : $t`最省的搭法只要 ${best} 个门，想试试吗？`}</p>` + `<p>${KIT.sub($t(cur.done))}</p>` + (first && cur.gives ? $t`<p>解锁新积木：<b>${$t(G2[cur.gives].n)}</b></p>` : '') + (nx ? `<div class="chips">${btn('next', $t`下一关：${$t(nx.t)} →`)}</div>` : `<p><b>${$t('全部通关。从一个与非门出发，你已经搭到了加法器。')}</b></p>`), true);
      levels();
    }
    function tools() {
      ui.tools.innerHTML = TOOLS.map(k => { const l = LV.findIndex(q => q.gives === k); return has(k) ? btn('t:' + k, $t(G2[k].n), ` aria-pressed="${tool === k}"`) : `<button type="button" disabled title="${$t`过第 ${l + 1} 关解锁`}">${$t`${$t(G2[k].n)}（第 ${l + 1} 关解锁）`}</button>`; }).join('') +
        btn('del', $t('拿掉选中的门'), picked ? '' : ' disabled') + btn('clear', $t('清空')) + btn('hint', hints < cur.hint.length ? $t('给个提示') : $t('看一种搭法'));
    }
    const levels = () => { ui.bar.innerHTML = LV.map((l, i) => `<button type="button" data-g="l:${i}" class="${l.id in save ? 'done' : ''}" aria-pressed="${l === cur}">${i + 1} ${$t(l.t)}</button>`).join(''); };
    function open(l) {
      cur = l; gates = []; wires = {}; sw = {}; l.in.forEach(k => sw[k] = 0); sel = picked = null; hints = 0; seq = 0; passed = false; if (!has(tool)) tool = 'NAND';
      ui.goal.innerHTML = `<p><b>${$t`第 ${LV.indexOf(l) + 1} 关：${$t(l.t)}`}</b><br>${KIT.sub($t(l.goal))}</p>`;
      levels(); draw();
      say($t('<p>① 选一种门，点虚线框放上去。② 点一个门右边的小圆点，再点另一个门左边的小圆点，就连上一根线（也可以直接拖过去）；点已经接好的输入端，线就拆掉。③ 点开关随时试。右边表里每一行都变绿，就过关。</p>'));
    }
    const loops = (from, to) => { const id = to.split('.')[0]; const up = p => p === id || (!cur.in.includes(p) && p != null && (up(wires[p + '.1']) || up(wires[p + '.2']))); return !cur.out.includes(to) && up(from); };
    function join(a, b) {
      sel = null; if (a === b) { draw(); return; }
      if (isSrc(a) === isSrc(b)) { sel = b; draw(); say(isSrc(a) ? $t('<p>这两个点都是"出来的信号"。线要从右边的输出接到另一个门左边的输入。</p>') : $t('<p>这两个点都是输入，都在等信号。线的另一头要接开关，或者某个门右边的输出。</p>')); return; }
      const from = isSrc(a) ? a : b, to = isSrc(a) ? b : a;
      if (loops(from, to)) { draw(); say($t('<p>这样接，输出会绕回自己的输入。电路就有了"记忆"，那是第 6 章触发器的事，这里先不接。</p>')); return; }
      wires[to] = from; passed = false; draw();
    }
    function port(p) {
      if (sel) { join(sel, p); return; }
      if (!isSrc(p) && wires[p]) { delete wires[p]; passed = false; draw(); say($t('<p>拆掉了这根线。</p>')); return; }
      sel = p; draw();
    }
    function place(i) { gates.push({ id: 'g' + (++seq), k: tool, slot: i }); picked = null; draw(); }
    function show() {                                      /* 把参考搭法摆上去：第几级就放第几列 */
      gates = []; wires = {}; sel = picked = null; const col = {}, cnt = [0, 0, 0], lv = p => col[p] == null ? 0 : col[p] + 1;
      cur.sol.forEach(([k, a, b], i) => { const id = 'g' + (i + 1), c = Math.max(lv(a), b ? lv(b) : 0); col[id] = c; gates.push({ id, k, slot: c + 3 * cnt[c]++ }); wires[id + '.1'] = a; if (b) wires[id + '.2'] = b; });
      cur.o.forEach((g, i) => wires[cur.out[i]] = g); seq = cur.sol.length; draw();
    }
    ui.root.onclick = e => {
      const q = s => e.target.closest(s), g = q('[data-g]'), r = q('[data-row]'), st = q('[data-std]');
      if (st) { Sch.setStd(st.dataset.std); draw(); return; }
      if (r) { bitsOf(+r.dataset.row, cur.in.length).forEach((v, i) => sw[cur.in[i]] = v); draw(); return; }
      if (!g) return; const k = g.dataset.g;
      if (k.startsWith('l:')) open(LV[+k.slice(2)]); else if (k.startsWith('t:')) { tool = k.slice(2); tools(); } else if (k === 'next') open(LV[LV.indexOf(cur) + 1]);
      else if (k === 'clear') open(cur);
      else if (k === 'del' && picked) { const id = picked; gates = gates.filter(x => x.id !== id); Object.keys(wires).forEach(w => { if (w.split('.')[0] === id || wires[w] === id) delete wires[w]; }); picked = null; passed = false; draw(); }
      else if (k === 'hint') { if (hints < cur.hint.length) { say(cur.hint.slice(0, ++hints).map((h, i) => `<p><b>${$t`提示 ${i + 1}：`}</b>${KIT.sub($t(h))}</p>`).join('')); tools(); } else show(); }
    };
    const act = t => { const p = t.closest('[data-port]'), s = t.closest('[data-slot]'), w = t.closest('[data-sw]'), g = t.closest('[data-gate]'); if (p) port(p.dataset.port); else if (s) place(+s.dataset.slot); else if (w) { sw[w.dataset.sw] ^= 1; draw(); } else if (g) { picked = picked === g.dataset.gate ? null : g.dataset.gate; draw(); } else return false; return true; };
    const xy = e => { const v = ui.fig.querySelector('svg'), r = v.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    ui.fig.addEventListener('pointerdown', e => { const p = e.target.closest('[data-port]'); drag = p ? { p: p.dataset.port, moved: false } : null; if (p && p.hasPointerCapture && p.hasPointerCapture(e.pointerId)) p.releasePointerCapture(e.pointerId); });
    ui.fig.addEventListener('pointermove', e => { if (!drag) return; const a = pos(drag.p), b = xy(e); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 18) return; drag.moved = true; ui.fig.querySelector('.tmp').setAttribute('d', isSrc(drag.p) ? curve(a, b) : curve(b, a)); });
    let eat = false;
    window.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (!d.moved) return; eat = true; setTimeout(() => eat = false, 0); const t = document.elementFromPoint(e.clientX, e.clientY), p = t && t.closest && t.closest('[data-port]'); if (p && ui.fig.contains(p)) join(d.p, p.dataset.port); else { sel = null; draw(); } });
    ui.fig.addEventListener('click', e => { if (!eat) act(e.target); });
    ui.fig.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[role=button]')) { e.preventDefault(); const t = e.target, key = ['port', 'slot', 'sw', 'gate'].map(k => t.closest(`[data-${k}]`)).find(Boolean); const k = key && Object.keys(key.dataset)[0], v = key && key.dataset[k]; act(t); const f = k && ui.fig.querySelector(`[data-${k}="${v}"]`); if (f) f.focus(); } });
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-std]'); if (b && !ui.fig.contains(b) && ui.fig.isConnected) setTimeout(draw); });
    open(cur);
    ui.root.game = { open: i => open(LV[i]), show, get passed() { return passed; } };          /* 给检查脚本用 */
  }

  /* ---------- 外壳：三种玩法之间切换 ---------- */
  function mount(chips, el) {
    const MODES = { light, guess, build };
    const go = k => {
      el.innerHTML = '<div class="gg"><div class="chips gg-lv" data-u="bar"></div><div class="gg-goal" data-u="goal"></div><div class="chips gg-lv" data-u="tools"></div><div class="gg-two"><div data-u="fig"></div><div data-u="side"></div></div><div class="gg-msg" data-u="msg" aria-live="polite"></div></div>';
      const ui = { root: el.firstChild }; el.querySelectorAll('[data-u]').forEach(e => ui[e.dataset.u] = e);
      if (k !== 'build') { ui.goal.remove(); ui.tools.remove(); }
      MODES[k](ui);
    };
    U.chips(chips, [{ k: 'light', label: '① 点亮它' }, { k: 'guess', label: '② 猜门' }, { k: 'build', label: '③ 搭门闯关' }], go, 'light');
    go('light');
  }
  return { mount, LV, solve };
})();
