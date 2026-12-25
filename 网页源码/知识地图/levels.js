/* 关卡。过关只看求解器算出来的量，不比接线图：接法不同、能工作，就算过。
   {
     id 站的编号, t 名字, story 哪里坏了, size 板子, edit 能改值的元件, swap 能不能换新的, sound,
     base 电路,  variants [{ set: { 元件: 值 }, bad: '元件' }]：第 0 个是开局，看过演示后换下一个
     star1, star2 { t 要求, ok(结果, 电路) → true / false, why(结果, 电路) → 还差什么 },
     star3 { ask(set) 题目, put [要填的元件], sets [{ set, good: [一组正确答案] }], ok }
     lamp 修好时发光的元件, rough(结果, 电路) 声音刺不刺耳,
     intro 开场镜头 [{ at, t }], guide({ c, sel, wire, n }) → [指着哪, 一句话]：只指看哪里、点哪里，不说答案；n 每 1.6 秒加一
     hints [三条，最后一条可以带 go：教程的链接], demo(第几个) → [[一句话, 动作, …参数]], win 学到的一句话
   } */
(function () {
  const near = (x, want, tol) => Math.abs(x / want - 1) <= tol, fmt = Sim.fmt, A = I18N.link('../电子过山车/index.html'), C1 = I18N.link('../电路入门/index.html');
  const gain = r => { const i = r.stat(r.wave('S1.1')), o = r.stat(r.wave('U1.o')); return { k: o.amp / i.amp, thd: o.thd, pp: o.pp }; };
  const ripple = r => r.stat(r.waveU('LS1')).pp;
  const LEVELS = I18N.deep([
    {
      id: 'c1', t: '第一盏路灯',
      story: '街角的灯只剩一点微光。灯没坏，电池也有电，是中间那只电阻太大了。',
      size: [21, 14], edit: ['R1'], lamp: 'D1',
      intro: [{ at: 'D1', t: '街角的灯只剩一点微光。' }, { at: 'R1', t: '灯和电池都没坏，是这只电阻太大了。' }],
      guide: ({ sel }) => sel === 'R1' ? ['.b-info [type=range]', $t('左右拖，看灯')] : ['R1', $t('点这只电阻')],
      base: {
        parts: [{ id: 'V1', k: 'V', x: 4, y: 7, r: 1, v: 9, name: '电池', lock: 1 }, { id: 'R1', k: 'R', x: 10, y: 3, v: 10000 }, { id: 'D1', k: 'LED', x: 16, y: 7, r: 1, name: '路灯', lock: 1 }, { id: 'G1', k: 'GND', x: 4, y: 11 }],
        wires: [['V1.1', 'R1.1', 1], ['R1.2', 'D1.1', 1], ['D1.2', 'G1.1', 1], ['V1.2', 'G1.1', 1]]
      },
      variants: [{ set: { V1: 9 } }, { set: { V1: 12 } }],
      star1: { t: '让灯亮起来，又不烧坏', ok: r => r.i('D1') >= 0.005 && r.i('D1') <= 0.02, why: r => r.i('D1') > 0.02 ? $t`现在有 ${fmt(r.i('D1'), 'A')}，太亮了，灯撑不久。电阻大一点。` : $t`现在只有 ${fmt(r.i('D1'), 'A')}，灯很暗。` },
      star2: { t: '把电流调到 10 mA，误差不超过 5%', ok: r => near(r.i('D1'), 0.01, 0.05), why: r => $t`现在是 ${fmt(r.i('D1'), 'A')}。` },
      star3: {
        t: '先算电阻，再通电',
        ask: s => $t`电池换成 ${s.V1} V，灯要 10 mA，灯自己占掉约 2 V。电阻该选多大？`, put: ['R1'],
        sets: [{ set: { V1: 5 }, good: [300] }, { set: { V1: 12 }, good: [1000] }, { set: { V1: 24 }, good: [2200] }, { set: { V1: 7 }, good: [500] }],
        ok: r => near(r.i('D1'), 0.01, 0.06), why: r => $t`通电以后是 ${fmt(r.i('D1'), 'A')}。电阻两端的电压等于电池电压减去 2 V，再除以 10 mA。`
      },
      hints: ['看电阻 R1。电阻越大，电流越小，灯越暗。', '灯自己占掉约 2 V，剩下的 7 V 都落在 R1 上。电流 = 7 V ÷ R1。', { t: '教程里讲欧姆定律的那一章，看完关掉那一页就能接着修。', go: C1 + '#ch1' }],
      demo: v => [[$t('点一下电阻 R1。'), 'sel', 'R1'], [$t`把它调到 ${v ? '1 kΩ' : '680 Ω'}：${v ? '10' : '7'} V ÷ ${v ? '1000' : '680'} Ω，约 10 mA。`, 'val', 'R1', v ? 1000 : 680]],
      win: '电阻管着电流：同样的电压，电阻小，电流就大。'
    },
    {
      id: 'a11', t: '街头广播',
      story: '话筒的声音很小，运放本来该把它放大。可是有一只电阻 RF 掉下来了，喇叭里只剩刺耳的吱吱声。把它接回去。',
      size: [24, 18], edit: ['R1', 'RF'], sound: true, lamp: 'LS1', rough: r => gain(r).thd > 0.03,
      intro: [{ at: 'LS1', t: '喇叭里只剩刺耳的吱吱声。' }, { at: 'RF', t: '这只电阻掉下来了，两只脚都空着。' }],
      guide: ({ c, wire }) => { const open = k => !c.wires.some(w => w[0] === k || w[1] === k); if (wire) return [wire, $t('再点它该接的那根线')]; const k = ['RF.1', 'RF.2'].find(open); return k ? [k, $t('点这只空脚')] : null; },
      base: {
        probes: { A: 'U1.o', B: 'S1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 9, r: 1, v: 0.2, f0: 1000, name: '话筒', lock: 1, left: 1 }, { id: 'U1', k: 'OA', x: 12, y: 6, f: 1, lock: 1 }, { id: 'R1', k: 'R', x: 8, y: 13, r: 1, v: 1000 }, { id: 'RF', k: 'R', x: 14, y: 11, v: 4700 },
          { id: 'J1', k: 'J', x: 17, y: 6 }, { id: 'LS1', k: 'SPK', x: 20, y: 10, r: 1, v: 10000, name: '喇叭', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 5, y: 16 }, { id: 'G2', k: 'GND', x: 8, y: 16 }, { id: 'G3', k: 'GND', x: 20, y: 16 }],
        wires: [['S1.1', 'U1.p', 1], ['S1.2', 'G1.1', 1], ['U1.n', 'R1.1', 1], ['R1.2', 'G2.1', 1], ['U1.o', 'J1.1', 1], ['J1.1', 'LS1.1', 1], ['LS1.2', 'G3.1', 1]]
      },
      variants: [{ set: {} }, { set: { S1: 0.5, R1: 2000, RF: 10000 } }],
      star1: { t: '让喇叭发出放大了的、干净的声音', ok: r => { const g = gain(r); return g.k >= 2 && g.thd < 0.03; }, why: r => { const g = gain(r); return g.thd >= 0.03 ? $t('波形的头被削平了，所以刺耳。输出还没有送回反相端。') : $t('声音是干净了，但没有变大。'); } },
      star2: { t: '正好放大 11 倍，误差不超过 5%', ok: r => { const g = gain(r); return near(g.k, 11, 0.05) && g.thd < 0.03; }, why: r => { const g = gain(r); return g.thd >= 0.03 ? $t('波形还是削顶的。') : $t`现在放大 ${g.k.toFixed(1)} 倍。`; } },
      star3: {
        t: '先算两只电阻，再通电',
        ask: s => $t`这次要放大 ${s.want} 倍。R1 和 RF 各选多大？（两只都在 100 Ω 到 1 MΩ 之间）`, put: ['R1', 'RF'],
        sets: [{ set: { want: 6 }, good: [1000, 5000] }, { set: { want: 21 }, good: [1000, 20000] }, { set: { want: 3 }, good: [10000, 20000] }, { set: { want: 16 }, good: [1000, 15000] }],
        ok: (r, c, s) => { const g = gain(r), v = id => c.parts.find(p => p.id === id).v; return near(g.k, s.want, 0.05) && g.thd < 0.03 && Math.min(v('R1'), v('RF')) >= 100 && Math.max(v('R1'), v('RF')) <= 1e6; }, why: (r, c) => { const v = id => c.parts.find(p => p.id === id).v; return Math.min(v('R1'), v('RF')) < 100 ? $t('有一只太小了，运放供不出那么大的电流。') : Math.max(v('R1'), v('RF')) > 1e6 ? $t('有一只太大了，实际电路里容易受干扰。') : $t`通电以后是 ${gain(r).k.toFixed(1)} 倍。倍数 = 1 + RF ÷ R1，别忘了前面那个 1。`; }
      },
      hints: ['RF 的两只脚都空着。点一只脚，再点要接的地方，就连上了。', '运放要看得到自己的输出，才知道该停在哪。RF 一头接输出端，另一头接反相端（标 − 的那只脚）。', { t: '教程里讲运算电路的那一章，看完关掉那一页就能接着修。', go: A + '#ch11' }],
      demo: () => [[$t('RF 的左脚接到反相端这根线上。'), 'wire', 'RF.1', 'R1.1'], [$t('RF 的右脚接到输出端。'), 'wire', 'RF.2', 'J1.1']],
      win: '把输出的一部分送回反相端，运放就听话了。放大几倍只由两只电阻决定。'
    },
    {
      id: 'a15', t: '嗡嗡响的收音机',
      story: '收音机一开就嗡嗡响。它要的是平平的直流，电源里却有一个元件坏了。用探头和读数找出来，换上新的。',
      size: [29, 17], edit: ['C1'], swap: true, sound: true, lamp: 'LS1', rough: r => ripple(r) > 1.5,
      intro: [{ at: 'LS1', t: '收音机一开就嗡嗡响。' }, { at: 'J3', t: '它的电从这里来，里面有一个元件坏了。' }],
      guide: ({ c, sel, n }) => sel || !c.parts.some(p => p.bad) ? null : [['D1', 'D2', 'C1', 'D4', 'D3'][n % 5], $t('挨个看：光点过不去的，就是坏的')],
      base: {
        probes: { A: 'LS1.1' },
        parts: [{ id: 'S1', k: 'S', x: 5, y: 8, r: 1, v: 12, f0: 50, rs: 0.5, name: '变压器', lock: 1, left: 1 },
          { id: 'D1', k: 'D', x: 9, y: 5, r: 3 }, { id: 'D2', k: 'D', x: 14, y: 5, r: 3 }, { id: 'D3', k: 'D', x: 9, y: 11, r: 3 }, { id: 'D4', k: 'D', x: 14, y: 11, r: 3 },
          { id: 'J1', k: 'J', x: 9, y: 8 }, { id: 'J2', k: 'J', x: 14, y: 8 }, { id: 'J3', k: 'J', x: 14, y: 3 }, { id: 'J4', k: 'J', x: 14, y: 13 }, { id: 'J5', k: 'J', x: 18, y: 3 }, { id: 'J6', k: 'J', x: 18, y: 13 },
          { id: 'C1', k: 'C', x: 18, y: 8, r: 1, v: 0.001, left: 1 }, { id: 'LS1', k: 'SPK', x: 24, y: 8, r: 1, v: 100, name: '收音机', lock: 1, left: 1 }, { id: 'G1', k: 'GND', x: 14, y: 15 }],
        wires: [['S1.1', 'J1.1', 1], ['S1.2', 'J2.1', 1], ['D1.1', 'J1.1', 1], ['D3.2', 'J1.1', 1], ['D2.1', 'J2.1', 1], ['D4.2', 'J2.1', 1], ['D1.2', 'J3.1', 1], ['D2.2', 'J3.1', 1], ['J3.1', 'J5.1', 1], ['J5.1', 'C1.1', 1], ['J5.1', 'LS1.1', 1], ['D3.1', 'J4.1', 1], ['D4.1', 'J4.1', 1], ['J4.1', 'J6.1', 1], ['J6.1', 'C1.2', 1], ['J6.1', 'LS1.2', 1], ['J4.1', 'G1.1', 1]]
      },
      variants: [{ set: {}, bad: 'C1' }, { set: { LS1: 120 }, bad: 'D2' }],
      star1: { t: '找出坏件，让嗡嗡声小下去', ok: (r, c) => !c.parts.some(p => p.bad) && ripple(r) < 1.5, why: (r, c) => c.parts.some(p => p.bad) ? $t`还在响，电压的起伏有 ${fmt(ripple(r), 'V')}。看看哪个元件里一点电流都没有。` : $t`起伏还有 ${fmt(ripple(r), 'V')}。电容再大一点。` },
      star2: { t: '起伏压到 0.5 V 以内', ok: (r, c) => !c.parts.some(p => p.bad) && ripple(r) < 0.5, why: r => $t`现在起伏 ${fmt(ripple(r), 'V')}。` },
      star3: {
        t: '先算电容，再通电',
        ask: s => $t`换了一台收音机，要用电约 ${s.ma} mA。起伏不超过 0.5 V，但电容也别大过需要的 2 倍多。选多大？（写成 2200u 这样）`, put: ['C1'],
        sets: [{ set: { LS1: 200, ma: 50 }, good: [0.001] }, { set: { LS1: 50, ma: 200 }, good: [0.0047] }, { set: { LS1: 300, ma: 35 }, good: [0.00068] }],
        ok: r => ripple(r) < 0.5 && ripple(r) > 0.18, why: r => ripple(r) >= 0.5 ? $t`起伏 ${fmt(ripple(r), 'V')}，还不够平。估算：电流 ÷（100 × 起伏）就是要的电容。` : $t`起伏只有 ${fmt(ripple(r), 'V')}，够平了，但电容大得没必要。估算：电流 ÷（100 × 起伏）。`
      },
      hints: ['逐个点开元件看“电流”。正常工作的元件，电流都会起伏。', '电压一鼓一鼓的，是因为没人在两个鼓包之间补电。补电是电容的活。如果波形每隔一个鼓包就缺一个，就去看二极管：正向电压超过 1 V 还没有电流的，就是断了。', { t: '教程里讲直流电源的那一章，看完关掉那一页就能接着修。', go: A + '#ch15' }],
      demo: v => v ? [[$t('D2 和 D3 都没有电流。可是 D2 上的正向电压冲到 2 V 多，好的二极管到 0.8 V 左右早就导通了。'), 'sel', 'D2'], [$t('D2 断了，换上新的。'), 'swap', 'D2']] : [[$t('看电容 C1：两端有电压在起伏，电流却是 0。'), 'sel', 'C1'], [$t('它断了，换上新的。'), 'swap', 'C1']],
      win: '二极管把反的翻正，电容在鼓包之间补电。电容越大，越平。'
    }
  ]);
  /* 开局的电路：第 v 个版本 */
  function start(L, v) { const c = JSON.parse(JSON.stringify(L.base)), q = L.variants[v % L.variants.length]; put(c, q.set); if (q.bad) c.parts.find(p => p.id === q.bad).bad = 1; return c; }
  const put = (c, set) => { for (const id in set) { const p = c.parts.find(x => x.id === id); if (p) p.v = set[id]; } return c; };
  /* 修好的电路：把演示的动作直接做一遍 */
  function solved(L, v) { const c = start(L, v); L.demo(v).forEach(([, a, x, y]) => { if (a === 'val') put(c, { [x]: y }); if (a === 'wire') c.wires.push([x, y]); if (a === 'swap') delete c.parts.find(p => p.id === x).bad; }); return c; }
  window.LEVELS = LEVELS; window.LevelKit = { start, solved, put, by: id => LEVELS.find(l => l.id === id) };
})();
