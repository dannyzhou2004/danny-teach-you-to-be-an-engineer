/* 第 10 章：存储器。引入问题：内存一断电全忘，U 盘拔下来几年还记得。 */
(function () {
  Gloss.add([
    [['SRAM'], '静态随机存储器：用触发器结构存一位，通电就保持，不用刷新。', 'statisches RAM (SRAM)', 'static RAM', 10],
    [['DRAM'], '动态随机存储器：用小电容的电荷存一位，会漏，要定期刷新。', 'dynamisches RAM (DRAM)', 'dynamic RAM', 10],
    [['刷新'], '把 DRAM 里快漏掉的电荷读出来再写回去。', 'Refresh (Auffrischen)', 'refresh', 10],
    [['闪存'], '用浮栅里的电荷存数据的非易失存储器，按块擦除。', 'Flash-Speicher', 'flash memory', 10],
    [['地址译码'], '把二进制地址翻译成"选中哪一个单元"的单线信号。', 'Adressdecodierung', 'address decoding', 10],
    [['字扩展'], '用多片芯片增加单元个数，靠高位地址选片。', 'Adressraumerweiterung', 'depth expansion', 10],
    [['位扩展'], '用多片芯片并排增加每个单元的位数。', 'Wortbreitenerweiterung', 'width expansion', 10]
  ]);
  (window.SOFTSTAT = window.SOFTSTAT || {}).ch10 = { '地址': '门牌号', '选中的字线': '亮灯的那一排', '读出的数据': '抽屉里装着什么', '刷新前最低电压': '补水前还剩多少水', '读出结果': '还认得出吗', '每秒刷新次数': '一秒补几次水', '整块擦除次数': '整本撕掉重来的次数', '系统地址线': '门牌号有几位', '需要芯片数': '要买几片', '总容量': '一共能装多少', '片内偏移': '楼里的房间号', '选中的芯片': '找哪栋楼', 'D1 D0': '查到的答案' };
  const b = (v, n) => SD.bin(v, n);
  const hex4 = v => '0x' + v.toString(16).toUpperCase().padStart(4, '0');

  /* ---------- 3D：阵列、SRAM、DRAM、浮栅、扩展 ---------- */
  M3D.story('mem', {
    title: '存储器就是一大片带门牌号的小格子',
    wide: 1.15, cam: { target: [0, 0, 0], r: 15, th: 0.35, ph: 0.55 },
    steps: [
      { t: '格子和门牌号', q: '几十亿个格子，怎么找到其中一个？',
        hard: '<p>单元排成方阵。地址分成两半：高半部分译码选一条<b>字线</b>（行），低半部分选一条<b>位线</b>（列）。n 位地址能选 2^n 个单元。</p>',
        soft: '<p>像电影院找座：先报第几排，再报第几号。两个小号码，就能指到很多座位。</p>',
        k: '行列两级译码，连线大大减少。', ks: '地址就是门牌号。', y: { w: '单元太多，不能每个单独拉线。', d: '用地址指到任意一个单元。', u: '日常：储物柜编号。工厂：PLC 的数据区地址。' } },
      { t: 'SRAM：两个互相看住的反相器', q: '一个格子里靠什么记住 0 或 1？',
        hard: '<p>两个反相器首尾相接，形成稳定的环：Q 为 1 就一直为 1。加两只开关管，共 6 只晶体管。速度快、不用刷新，但占面积大。</p>',
        soft: '<p>两个人互相盯着：你说是，我就说不是；我说不是，你就更确定是。通着电就不会变。</p>',
        k: 'SRAM：快、贵、通电保持。', ks: '快，但占地方。' },
      { t: 'DRAM：一只会漏的小桶', q: '想更省面积，代价是什么？',
        g: { q: 'DRAM 写进一个 1 之后不再管它，过几百毫秒再读，会怎样？', o: ['仍然是 1', '电荷漏掉，可能读成 0', '变成高阻'], a: 1, why: '电容和开关管都有漏电流，所以必须定期刷新。' },
        gs: { q: '往这只漏水的桶里装满水，然后不管它。过一会儿再看？', o: ['还是满的', '漏掉了，可能认成空的', '桶自己涨满了'], why: '桶会漏，所以隔一阵就得补水。' },
        hard: '<p>一只晶体管加一只电容。电荷会慢慢漏掉，必须在漏到认不出之前读出再写回，典型刷新周期 64 ms（典型值，以数据手册为准）。密度高、便宜，做主存。</p>',
        soft: '<p>每个格子是一只漏水的小桶。过一阵就得挨个补水，不然"满"和"空"分不清了。</p>',
        k: 'DRAM：密、便宜、要刷新。', ks: '桶会漏，得反复补。' },
      { t: 'Flash：把电子关进"牢房"', q: '断了电为什么还记得？',
        hard: '<p>晶体管里多一层被绝缘层包住的<b>浮栅</b>。编程时高压把电子送进去，之后电子出不来，改变了阈值电压。擦除要按块进行，擦写次数有限。</p>',
        soft: '<p>把几颗电子关进一个四面绝缘的小屋。不用电它们也出不去，所以记得住。关进去和放出来都费劲。</p>',
        k: '浮栅电荷决定 0/1，断电不丢。', ks: '电子关起来跑不掉，所以断电也记得。', y: { w: '程序和文件要在断电后还在。', d: '不供电也能保存数据。', u: 'U 盘、固态硬盘、单片机程序区。' } },
      { t: '一片不够就拼', q: '两片芯片怎样当一片大的用？',
        hard: '<p>最高位地址接到片选：为 0 选第一片，为 1 选第二片，其余地址线两片并联。这是<b>字扩展</b>；若两片同时选中、数据线并排，就是<b>位扩展</b>。</p>',
        soft: '<p>两栋一样的楼。门牌号最前面那一位说的是"哪栋"，后面的说的是"哪间"。</p>',
        k: '高位地址选片，低位地址选单元。', ks: '最前面的位说哪栋，后面说哪间。' }
    ],
    build(W) {
      const T = W.T, grp = () => { const g = new T.Group(); W.add(g); return g; };
      const box = (g, w, h, d, c, x, y, z, op) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), W.mat(c)); if (op != null) { m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false; } m.position.set(x, y, z); g.add(m); return m; };
      const ball = (g, r, c) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: c })); g.add(m); return m; };
      /* 0：4×4 阵列 */
      const g0 = grp(), cells = [], rows = [], cols = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push(box(g0, 1.1, 0.6, 1.1, 0x3b4466, (c - 1.5) * 1.8, 0, (r - 1.5) * 1.8));
      for (let k = 0; k < 4; k++) { rows.push(box(g0, 8, 0.1, 0.14, 0x5a6478, 0, 0.45, (k - 1.5) * 1.8)); cols.push(box(g0, 0.14, 0.1, 8, 0x5a6478, (k - 1.5) * 1.8, -0.45, 0)); }
      /* 1：两个反相器成环 */
      const g1 = grp();
      [[1.6, -Math.PI / 2], [-1.6, Math.PI / 2]].forEach((p, i) => { const m = new T.Mesh(new T.ConeGeometry(1, 1.8, 3), W.mat(0x4f7cff)); m.rotation.z = p[1]; m.position.set(0, p[0], 0); g1.add(m); const o = ball(g1, 0.24, 0xffffff); o.position.set(i ? -1.15 : 1.15, p[0], 0); });
      box(g1, 3.2, 0.12, 0.12, 0x8b97b5, -1.3, 1.6, 0); box(g1, 0.12, 3.2, 0.12, 0x8b97b5, -2.9, 0, 0); box(g1, 3.2, 0.12, 0.12, 0x8b97b5, -1.3, -1.6, 0);
      box(g1, 3.2, 0.12, 0.12, 0x8b97b5, 1.3, 1.6, 0); box(g1, 0.12, 3.2, 0.12, 0x8b97b5, 2.9, 0, 0); box(g1, 3.2, 0.12, 0.12, 0x8b97b5, 1.3, -1.6, 0);
      const s1 = [ball(g1, 0.34, 0xffd166), ball(g1, 0.34, 0x4f7cff)]; s1[0].position.set(2.9, 0, 0); s1[1].position.set(-2.9, 0, 0);
      /* 2：漏水的电容 */
      const g2 = grp();
      const tank = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 4, 28, 1, true), new T.MeshBasicMaterial({ color: 0x8b97b5, wireframe: true, transparent: true, opacity: 0.3 })); g2.add(tank);
      const water = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 1, 28), W.mat(0x4f7cff)); g2.add(water);
      const half = new T.Mesh(new T.TorusGeometry(1.66, 0.06, 10, 40), new T.MeshBasicMaterial({ color: 0xff5a4a })); half.rotation.x = Math.PI / 2; g2.add(half);
      const leak = [0, 1, 2].map(() => ball(g2, 0.13, 0x4f7cff));
      /* 3：浮栅结构 */
      const g3 = grp();
      box(g3, 7, 1, 3, 0x6b5b4a, 0, -2, 0); box(g3, 1.6, 0.7, 3.05, 0x4f7cff, -2.7, -1.82, 0); box(g3, 1.6, 0.7, 3.05, 0x4f7cff, 2.7, -1.82, 0);
      box(g3, 3.8, 0.5, 3, 0xbfd3ff, 0, -1.25, 0, 0.3); box(g3, 3.8, 0.7, 3, 0x777f99, 0, -0.62, 0, 0.55); box(g3, 3.8, 0.5, 3, 0xbfd3ff, 0, 0, 0, 0.3); box(g3, 3.8, 0.7, 3, 0xd9822b, 0, 0.62, 0);
      const els = [...Array(8)].map(() => ball(g3, 0.17, 0xffd166));
      /* 4：两片拼接 */
      const g4 = grp();
      const chips = [-2.6, 2.6].map(x => box(g4, 4, 0.7, 3, 0x3b4466, x, 0, 0));
      [-2.6, 2.6].forEach(x => { for (let k = 0; k < 5; k++) { box(g4, 0.18, 0.18, 0.6, 0xc8ccd8, x - 1.4 + k * 0.7, -0.25, 1.8); box(g4, 0.18, 0.18, 0.6, 0xc8ccd8, x - 1.4 + k * 0.7, -0.25, -1.8); } });
      const sel = ball(g4, 0.35, 0xffd166);
      const gs = [g0, g1, g2, g3, g4];
      let step = 0, t = 0;
      const tag = (id, on, text, pos, cls) => { if (on) W.label(id, text, pos, cls); if (W.labels[id]) W.labels[id].on = on; };
      return {
        step(i) { step = i; t = 0; },
        update(dt) {
          t += dt;
          gs.forEach((g, i) => g.visible = i === step);
          const a = Math.floor(t / 1.1) % 16, r = a >> 2, c = a & 3;
          cells.forEach((m, i) => m.material.color.setHex(i === a ? 0xffd166 : (i >> 2) === r || (i & 3) === c ? 0x6272a8 : 0x3b4466));
          rows.forEach((m, i) => m.material.color.setHex(i === r ? 0xff5a4a : 0x5a6478)); cols.forEach((m, i) => m.material.color.setHex(i === c ? 0x4f7cff : 0x5a6478));
          tag('row', step === 0, { h: $t('字线 ') + r, s: $t`第 ${r} 排` }, [-5, 0.6, (r - 1.5) * 1.8], 'cur'); tag('col', step === 0, { h: $t('位线 ') + c, s: $t`第 ${c} 号` }, [(c - 1.5) * 1.8, -0.4, 4.8], 'volt');
          tag('q', step === 1, 'Q = 1', [3.8, 0.4, 0], 'cur'); tag('nq', step === 1, 'Q̅ = 0', [-3.8, 0.4, 0], 'dim');
          const u = step === 2 ? Math.exp(-(t % 2.6) / 6.5) : 1, h = u * 3.8;
          water.scale.y = Math.max(h, 0.05); water.position.y = -2 + h / 2;
          leak.forEach((d, i) => d.position.set(1.7, -1.8 - ((t * 1.5 + i * 0.5) % 1.5), 0));
          tag('lv', step === 2, t % 2.6 < 0.35 && t > 1 ? '刷新：补满' : '漏电中', [0, 2.7, 0], 'volt'); tag('th', step === 2, '判决线', [-2.6, 0, 0], 'cur');
          /* 一轮 8 秒：编程 → 断电保持 → 擦除。暂停着切到这一步时停在"断电仍保持" */
          const fp = dt === 0 && t === 0 ? 4 : t % 8, erase = step === 3 && fp >= 6;
          const p = step !== 3 ? 0 : erase ? Math.max(0, 1 - (fp - 6) / 1.6) : Math.min(1, fp / 2.2), held = step === 3 && !erase && fp > 3.4;
          els.forEach((e, i) => { const q = Math.min(1, Math.max(0, p * 2 - i / 8)); e.position.set(-1.4 + (i % 4) * 0.93, -2 + 1.38 * q, i < 4 ? -0.7 : 0.7); });
          tag('cg', step === 3, '控制栅', [2.9, 0.65, 0], 'cur'); tag('fg', step === 3, '浮栅', [2.9, -0.6, 0], 'volt'); tag('ox', step === 3, '绝缘层', [-3.1, -0.4, 0], 'dim');
          tag('pw', step === 3, erase ? { h: '擦除', s: '高压把电子赶出去' } : held ? { h: '断电', s: '电子仍在' } : { h: '编程', s: '电子被推进浮栅' }, [0, 2.2, 0], 'cur');
          const hi = Math.floor(t / 1.6) % 2;
          chips.forEach((m, i) => m.material.color.setHex(i === hi ? 0x4f7cff : 0x3b4466));
          sel.position.set(hi ? 2.6 : -2.6, 1.1, 0);
          tag('c0', step === 4, '片 0', [-2.6, -1.2, 0], hi ? 'dim' : 'cur'); tag('c1', step === 4, '片 1', [2.6, -1.2, 0], hi ? 'cur' : 'dim');
          const hud = [['地址', b(a, 4)], ['行 / 列', r + ' / ' + c]];
          W.hud(M3D.rows(step === 0 ? hud : step === 1 ? [['晶体管', '6'], ['刷新', '不需要']] : step === 2 ? [['电容电压', u.toFixed(2)], ['晶体管', '1']] : step === 3 ? [['浮栅电子', p > 0.5 ? '有' : '无'], ['供电', held ? '关' : '开']] : [['最高位地址', String(hi)], ['工作的芯片', $t('片 ') + hi]]));
        },
        skin() { }
      };
    }
  });

  Course.chapter({
    id: 'ch10', n: 10, lite: true, t: '存储器', nav: '存储器', de: 'Halbleiterspeicher', s: '地址进，数据出', pre: ['ch5', 'ch7'],
    h: '半导体存储器：SRAM、DRAM、Flash、ROM 与地址译码',
    hs: '编了号的格子：有的会漏，有的断电也记得',
    lede: ['寄存器只能存几个字节。要存成千上万个字，得把存储单元排成阵列，用地址去挑。本章讲几种单元的结构和取舍、地址怎样译码、芯片不够时怎样拼，以及为什么一块 ROM 可以当任意组合电路用。', '这一章讲"很多很多个记性"：怎么编门牌号、怎么找、断电后谁还记得。'],
    open: {
      q: ['电脑正在编辑的文件，一断电就没了；U 盘拔下来放抽屉里几年，插上还在。两者都是"半导体里存 0 和 1"，为什么一个健忘一个记性好？', '电脑里正在改的文件，一断电就没了。U 盘在抽屉里放几年，东西还在。同样是存 0 和 1，为什么一个健忘、一个记性好？'],
      o: ['U 盘里藏着小电池', '存 0/1 的方式不同：一个靠会漏的电荷或需要供电的电路，一个把电荷关在绝缘层里', 'U 盘读写得慢，所以忘得慢'], a: 1,
      ans: ['主存用 DRAM：电荷存在小电容上，不供电、不刷新几十到几百毫秒就漏光。U 盘用 Flash：电子被送进<b>四周绝缘的浮栅</b>里，没有通路可走，不供电也能保持多年。代价是写入要高压、速度慢、擦写次数有限。', '内存像漏水的小桶，得一直补；U 盘像把珠子锁进盒子，锁上就不用管了，但开锁关锁很费劲。'],
      can: [['由容量算地址线和数据线，并做译码。', '几根地址线，能找到多少个格子？'], ['说清 SRAM、DRAM、Flash 各自用在哪。', '内存和 U 盘各靠什么记东西？'], ['把几片芯片拼成更大的存储器，用 ROM 查表实现逻辑。', '为什么内存要不停地“补水”？']]
    },
    kp: ['存储器分类', 'SRAM 与 DRAM', 'Flash 与 EEPROM', '地址译码', '存储器扩展', 'ROM 实现组合逻辑'],
    link: [['《过山车》：单片机里的 Flash 和 SRAM', '../电子过山车/index.html']],
    story: 'mem',
    intu: {
      p: [['存储器 = 单元阵列 + 地址译码 + 读写控制。容量写作 <b>字数 × 位数</b>，例如 8K×8 表示 8192 个单元、每个 8 位。', '一大排编了号的抽屉，报号码就打开那一个。每多一根地址线，能点的抽屉就翻一倍。'],
        ['按断电后是否保存分：<b>易失</b>（SRAM、DRAM）和<b>非易失</b>（ROM、EEPROM、Flash）。没有一种又快、又便宜、又断电不丢，所以电脑里分层搭配使用。', '快的记不久，记得久的写得慢。所以两种都要。']],
      why3: ['存储器', ['程序和数据远多于寄存器能装下的。', '要记的东西太多。'], ['按地址存取大量数据。', '报号码就能存、能取。'], ['书架按编号找书。', '程序存 Flash，变量放 SRAM，大数据放 DRAM。']]
    },
    eq: [
      ['容量 = 2^n × m 位', 'n 根地址线，m 根数据线'],
      ['片数 = (目标字数/片字数) × (目标位数/片位数)', '扩展'],
      ['行刷新间隔 = 刷新周期 / 行数', 'DRAM'],
      ['ROM(2^n × m) 实现任意 n 输入 m 输出组合逻辑', '查表'],
      ['1K = 1024 = 2^{10}，1M = 2^{20}', '存储容量的 K']
    ],
    ana: { p: ['带门牌号的储物柜墙。'], rows: [['地址', '柜子编号'], ['译码器', '按编号弹开那一扇门'], ['字线', '一整排'], ['片选', '先选哪一面墙']] },
    w: [
      { title: '地址译码：2 根地址线管 4 个单元', lite: { stat: ['地址', '读出的数据'] }, ui: 'sch / tb / stats',
        how: ['点输入端改地址 A1 A0 和使能 EN。译码器让 4 根字线里恰好一根为 1，那一行的内容被读出。', '点左边的 A_1、A_0 组出门牌号，对应那一排就被选中。两个开关有 4 种组合，正好管 4 排。EN 是总开关。'],
        ana: '前台报房号，只有那一间的灯亮。',
        guess: { q: ['10 根地址线经译码能选多少个单元？', '10 根地址线，能指到多少个格子？'], o: ['10', '20', '1024'], a: 2, why: ['2^{10} = 1024。', '每多一根线，格子数翻一倍。翻 10 次就是 1024。'] },
        try: [['让 A1 A0 走遍 00 到 11。', '字线依次切换，表里高亮行跟着走。'], ['把 EN 拨到 0。', '没有任何字线有效，存储器像没接一样。']],
        why3: ['地址译码', ['单元很多，不能每个单独给一根控制线到外面。', '外面的线要少。'], ['n 根线编码 2^n 个选择。', '几根线管很多格子。'], ['电话分机号。', '74138 片选、单片机外设地址。']],
        init(ui) {
          const data = ['1010', '0111', '0001', '1100'];
          const S = Sch(ui.sch, { w: 24, h: 12, alt: '2 线-4 线译码器', wires: [[[5, 3], [8, 3]], [[5, 5], [8, 5]], [[5, 7], [8, 7]], [[15, 3], [20, 3]], [[15, 5], [20, 5]], [[15, 7], [20, 7]], [[15, 9], [20, 9]]],
            parts: [{ id: 'A1', k: 'IN', at: [5, 3], l: 'A_1' }, { id: 'A0', k: 'IN', at: [5, 5], l: 'A_0' }, { id: 'EN', k: 'IN', at: [5, 7], l: 'EN', v: 1 },
              { id: 'D', k: 'BOX', at: [9, 1], w: 5, ps: 2, name: '译码器', l: ['A1', 'A0', 'EN'], r: ['W0', 'W1', 'W2', 'W3'], f: i => { const a = (i.A1 === 1 ? 2 : 0) + (i.A0 === 1 ? 1 : 0), o = {}; for (let k = 0; k < 4; k++) o['W' + k] = i.EN === 1 && a === k ? 1 : 0; return o; } },
              ...[0, 1, 2, 3].map(k => ({ id: 'W' + k, k: 'OUT', at: [20, 3 + 2 * k], l: 'W_' + k }))] });
          const T = SD.table(ui.tb, ['字线', '地址', '存的 4 位'], data.map((d, k) => ['W' + k, b(k, 2), d]));
          function go() {
            const a = S.q('A1') * 2 + S.q('A0'), en = S.q('EN');
            T.hl(en ? a : null);
            U.stats(ui.stats, [{ l: '地址', v: b(a, 2) }, { l: '选中的字线', v: en ? 'W' + a : $t('没有') }, { l: '读出的数据', v: en ? data[a] : $t('高阻'), cls: 'hot' }]);
          }
          S.on = go; go();
        } },
      { title: 'DRAM 为什么要刷新', lite: { ctl: ['T'], stat: ['刷新前最低电压', '读出结果'] }, ui: 'chips / ctls / plot / stats / take',
        how: ['一个 DRAM 单元写入 1 后电容慢慢漏电（曲线是示意，时间常数为假设值）。每隔一个刷新周期补满一次。电压低于 0.5 就读错。', '小电容像漏水的桶，“刷新周期”就是隔多久补一次水。点一下“高温”：漏得快了，同样 64 ms 补一次，水已经掉到红线以下，1 读成 0。'],
        ana: '手机屏幕每隔一会儿碰一下才不会黑。',
        guess: { q: ['芯片温度升高后，需要的刷新应该？', '天热时小桶漏得更快。补水应该？'], o: ['更频繁', '更稀疏', '不变'], a: 0, why: ['漏电流随温度升高而增大。', '漏得快，就得补得勤。'] },
        try: [['常温下把刷新周期拖到 256 ms。', '最低电压还在 0.5 以上。'], ['切到高温。', '同样的周期就读错了，要缩短到 55 ms 以内。']],
        why3: ['刷新', ['电容会漏电，数据会自己消失。', '桶会漏。'], ['在认不出之前读出并写回。', '趁还认得出，赶紧补满。'], ['定期给手表上发条。', '内存控制器自动刷新。']],
        init(ui) {
          let tau = 400;
          U.chips(ui.chips, [{ k: '400', label: '常温（τ 假设 400 ms）' }, { k: '80', label: '高温（τ 假设 80 ms）' }], k => { tau = +k; go(); }, '400');
          const st = U.controls(ui.ctls, ui.id, [{ k: 'T', label: '刷新周期', min: 8, max: 256, step: 1, v: 64, fmt: v => v + ' ms' }], () => go());
          const P = U.canvas(ui.plot, 230, o => {
            const x = o.ctx, F = U.frame(x, { x: 6, y: 6, w: o.w - 12, h: o.h - 12 }, { xr: [0, 512], yr: [0, 1.1], xlabel: 't / ms', ylabel: 'u' });
            const p = []; for (let t = 0; t <= 512; t++) p.push([t, Math.exp(-(t % st.T) / tau)]);
            U.hline(x, F, 0.5, U.C.red, [5, 4], 1.4); U.path(x, F, p, U.C.blue, 2.2);
          });
          function go() {
            P.redraw();
            const m = Math.exp(-st.T / tau), ok = m > 0.5;
            U.stats(ui.stats, [{ l: '刷新前最低电压', v: m.toFixed(2), cls: ok ? 'ok' : 'hot' }, { l: '读出结果', v: ok ? $t('仍是 1') : $t('读成 0'), cls: ok ? 'ok' : 'hot' }, { l: '每秒刷新次数', v: (1000 / st.T).toFixed(1) }]);
            ui.take.innerHTML = KIT.sub(ok ? $t('周期够短：每次补水时还认得出是 1。') : $t('周期太长：没等补水，数据已经丢了。'));
          }
          go();
        } },
      { title: 'Flash：写只能把 1 改成 0', only: 'hard', ui: 'chips / row / tb / stats / take',
        how: ['这是一个有 4 页的块。擦除后全是 1；编程只能把某些位从 1 改成 0。想把 0 改回 1，只能整块擦除。', '像用铅笔涂黑格子：只能涂，不能单独擦一个；要擦就整页一起擦。'],
        ana: '刮刮卡：刮开容易，刮掉的涂层补不回来。',
        guess: { q: '一页里已经是 1010，再编程写 0110（不擦除），结果是？', o: ['0110', '1110', '0010'], a: 2, why: '只能 1→0，结果是两者按位与。' },
        try: [['选第 0 页，写 1010，再写 0110。', '得到 0010，不是想要的 0110。'], ['整块擦除后再写 0110。', '这次正确，但其他三页的内容也没了。']],
        why3: ['块擦除', ['擦除需要对整块衬底加高压，没法只挑一位。', '擦一次要动一大片。'], ['换来单元结构极简、密度高。', '格子做得很小很便宜。'], ['整页撕掉重抄。', '固态硬盘的垃圾回收、单片机改参数要先搬走整页。']],
        init(ui) {
          let pg = 0, erases = 0, msg = $t('新擦过的块全是 1。');
          const d = [15, 15, 15, 15];
          U.chips(ui.chips, [0, 1, 2, 3].map(k => ({ k: String(k), label: $t`第 ${k} 页` })), k => { pg = +k; go(); }, '0');
          ui.row.classList.add('chips');
          ui.row.innerHTML = [10, 6, 12].map(v => `<button type="button" data-v="${v}">${$t`写 ${b(v, 4)}`}</button>`).join('') + `<button type="button" data-v="e">${$t('整块擦除')}</button>`;
          const T = SD.table(ui.tb, ['页', '内容'], d.map((v, k) => [k, b(v, 4)]));
          ui.row.addEventListener('click', e => {
            const bt = e.target.closest('button[data-v]'); if (!bt) return;
            if (bt.dataset.v === 'e') { d.fill(15); erases++; msg = $t('整块擦除：4 页全部回到 1111。'); }
            else { const v = +bt.dataset.v; d[pg] &= v; msg = d[pg] === v ? $t`第 ${pg} 页写入成功。` : $t`想写 ${b(v, 4)}，实际得到 ${b(d[pg], 4)}：0 变不回 1，必须先擦除。`; }
            go();
          });
          function go() {
            T.set(d.map((v, k) => [k, b(v, 4)])).hl(pg);
            U.stats(ui.stats, [{ l: '整块擦除次数', v: String(erases), cls: erases ? 'hot' : '' }]);
            ui.take.innerHTML = msg;
          }
          go();
        } },
      { title: '位扩展和字扩展：用小芯片拼大存储器', only: 'hard', ui: 'chips / sch / stats / take',
        how: ['手头只有 1K×4 的芯片。位扩展：两片地址、片选并联，数据线并排成 8 位。字扩展：用更高一位地址 A10 当片选，点 A10 看哪片工作。', '要么两片一起出力把数据加宽，要么两片轮班把容量加长。'],
        ana: '两个书架：并排放是一层更宽，叠起来是层数更多。',
        guess: { q: '两片 1K×4 做字扩展，得到多大？', o: ['1K×8', '2K×4', '2K×8'], a: 1, why: '字数翻倍，位数不变。' },
        try: [['选"字扩展"，把 A10 在 0 和 1 之间切换。', '任何时刻只有一片被选中。'], ['选"位扩展"，拨 CS。', '两片同进同退，各出 4 位。']],
        why3: ['扩展', ['现成芯片的字数或位数不够。', '买到的总是比需要的小。'], ['用同样的芯片拼出需要的规格。', '拼积木。'], ['给书架加层或加宽。', '内存条上多颗芯片并排凑够 64 位。']],
        init(ui) {
          let mode = 'word', S = null;
          const chip = (id, name, y) => ({ id, k: 'BOX', at: [12, y], w: 5, ps: 2, name, l: ['CS'], r: ['ON'], f: i => ({ ON: i.CS === 1 ? 1 : 0 }) });
          function build() {
            const word = mode === 'word';
            ui.sch.innerHTML = '';
            S = Sch(ui.sch, { w: 24, h: 13, alt: word ? '字扩展的片选电路' : '位扩展的片选电路',
              wires: word ? [[[4, 9], [11, 9]], [[5, 9], [5, 3], [6, 3]], [[18, 3], [20, 3]], [[18, 9], [20, 9]]]
                : [[[4, 9], [11, 9]], [[7, 9], [7, 3], [11, 3]], [[18, 3], [20, 3]], [[18, 9], [20, 9]]],
              parts: [{ id: 'A', k: 'IN', at: [4, 9], l: word ? 'A_{10}' : 'CS', v: word ? 0 : 1 }].concat(word ? [{ id: 'n', k: 'NOT', at: [6, 3] }] : [], [chip('c0', '片 0', 1), chip('c1', '片 1', 7),
                { id: 'o0', k: 'OUT', at: [20, 3], l: word ? '片0' : 'D3-0' }, { id: 'o1', k: 'OUT', at: [20, 9], l: word ? '片1' : 'D7-4' }]) });
            S.on = go; go();
          }
          function go() {
            const word = mode === 'word', a = S.q('A');
            U.stats(ui.stats, [{ l: '总容量', v: word ? '2K × 4' : '1K × 8', cls: 'hot' }, { l: '系统地址线', v: word ? '11' : '10' }, { l: '选中的芯片', v: word ? $t`片 ${a}` : a ? $t('两片') : $t('没有') }]);
            ui.take.innerHTML = word ? $t('A10 直接和取反后分别接两片的片选，A9 到 A0 两片并联。') : $t('地址和片选完全并联，两片的数据线拼成高 4 位和低 4 位。');
          }
          U.chips(ui.chips, [{ k: 'word', label: '字扩展' }, { k: 'bit', label: '位扩展' }], k => { mode = k; build(); }, 'word');
          build();
        } },
      { title: 'ROM 查表：把真值表烧进去就是电路', only: 'hard', ui: 'chips / sch / tb / stats',
        how: ['A B C 是地址，D1 D0 是数据。点表里的数据位可以改 ROM 内容，电路行为立刻跟着变。', '把答案事先写进抽屉，输入就是抽屉号，拉开就有答案。'],
        ana: '九九乘法表：不现算，直接查。',
        guess: { q: '用 ROM 实现一个 4 位 × 4 位乘法器，需要多大？', o: ['16×4', '256×8', '8×256'], a: 1, why: '8 位地址共 256 个单元，乘积 8 位。' },
        try: [['选"全加器"，拨 A B C。', 'D1 是进位，D0 是和。'], ['点表里任意一位。', '同一套硬件立刻变成另一个逻辑函数。']],
        why3: ['查表', ['逻辑很杂时，化简和连门很费事。', '懒得一个个接门。'], ['任何组合函数都可以直接存真值表。', '换内容就换功能。'], ['查字典。', '这正是 FPGA 里 LUT 的原理（下一章）。']],
        init(ui) {
          const full = [0, 1, 1, 2, 1, 2, 2, 3];
          let rom = full.slice(), S;
          const presets = { fa: full, ao: [0, 1, 1, 1, 1, 1, 1, 3], mx: [0, 3, 0, 3, 1, 0, 3, 2] };
          S = Sch(ui.sch, { w: 24, h: 10, alt: 'ROM 查表电路', wires: [[[5, 3], [9, 3]], [[5, 5], [9, 5]], [[5, 7], [9, 7]], [[16, 3], [20, 3]], [[16, 5], [20, 5]]],
            parts: [{ id: 'A', k: 'IN', at: [5, 3], l: 'A' }, { id: 'B', k: 'IN', at: [5, 5], l: 'B', v: 1 }, { id: 'C', k: 'IN', at: [5, 7], l: 'C', v: 1 },
              { id: 'R', k: 'BOX', at: [10, 1], w: 5, ps: 2, name: 'ROM 8×2', l: ['A', 'B', 'C'], r: ['D1', 'D0'], f: i => { const a = (i.A === 1 ? 4 : 0) + (i.B === 1 ? 2 : 0) + (i.C === 1 ? 1 : 0); return { D1: rom[a] >> 1 & 1, D0: rom[a] & 1 }; } },
              { id: 'D1', k: 'OUT', at: [20, 3], l: 'D1' }, { id: 'D0', k: 'OUT', at: [20, 5], l: 'D0' }] });
          ui.tb.classList.add('chips');
          function draw() {
            const a = S.q('A') * 4 + S.q('B') * 2 + S.q('C');
            ui.tb.innerHTML = `<div class="scroll"><table class="tt1 sd-bt"><thead><tr><th>${$t('地址')} ABC</th><th>D1</th><th>D0</th></tr></thead><tbody>${rom.map((v, k) => `<tr><td${k === a ? ' class="sd-on"' : ''}>${b(k, 3)}</td>${[1, 0].map(j => `<td${k === a ? ' class="sd-on"' : ''}><button type="button" data-k="${k}" data-j="${j}">${v >> j & 1}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
            U.stats(ui.stats, [{ l: 'D1 D0', v: b(rom[a], 2), cls: 'hot' }]);
          }
          ui.tb.addEventListener('click', e => { const bt = e.target.closest('button[data-k]'); if (!bt) return; rom[+bt.dataset.k] ^= 1 << +bt.dataset.j; S.eval(); draw(); });
          U.chips(ui.chips, [{ k: 'fa', label: '全加器' }, { k: 'ao', label: '三输入"或" + "与"' }, { k: 'mx', label: '选择器 + 异或' }], k => { rom = presets[k].slice(); S.eval(); draw(); }, 'fa');
          S.on = draw; S.eval(); draw();
        } },
      { title: '地址映射：一个 64 KB 空间里住几户', adv: true, ui: 'ctls / tb / stats',
        how: ['16 根地址线，用最高 3 位 A15 A14 A13 经 3-8 译码分成 8 个 8 KB 的区。ROM 占两个区，SRAM 一个，外设一个。拖动地址看落在哪。', '一条长街分成 8 段，每段归一家。门牌号前几位决定是哪一家。'],
        ana: '邮政编码前两位决定寄到哪个省。',
        guess: { q: '地址 0x2000 落在哪？', o: ['ROM', 'SRAM', '空'], a: 0, why: 'A15 A14 A13 = 001，仍属于 16 KB 的 ROM。' },
        try: [['拖到 0x3FFF 和 0x4000。', '跨过边界，片选从 ROM 换到 SRAM。'], ['拖到 0x6000 一带。', '没有芯片响应：空洞。']],
        why3: ['地址映射', ['处理器只有一套地址线，要挂很多器件。', '大家共用一套门牌。'], ['给每个器件划定地址范围。', '各住各的段。'], ['小区楼栋编号。', '单片机手册里的 memory map。']],
        init(ui) {
          const map = [['ROM', 0x0000, 0x3FFF], ['SRAM', 0x4000, 0x5FFF], ['外设', 0x8000, 0x9FFF]];
          const st = U.controls(ui.ctls, ui.id, [{ k: 'a', label: '地址', min: 0, max: 65535, step: 1, v: 0x2000, fmt: v => hex4(+v) }], () => go());
          const T = SD.table(ui.tb, ['器件', '起始', '结束'], map.map(m => [m[0], hex4(m[1]), hex4(m[2])]));
          function go() {
            const a = +st.a, i = map.findIndex(m => a >= m[1] && a <= m[2]);
            T.hl(i < 0 ? null : i);
            U.stats(ui.stats, [{ l: '地址', v: hex4(a) }, { l: 'A15 A14 A13', v: b(a >> 13, 3) }, { l: '选中的芯片', v: i < 0 ? $t('没有') : $t(map[i][0]), cls: 'hot' }, { l: '片内偏移', v: i < 0 ? '—' : hex4(a - map[i][1]) }]);
          }
          go();
        } }
    ],
    derive: [
      ['① 容量与线数：', 'n 根地址线有 2^n 种组合，每个单元 m 位：<span class="f">容量 = 2^n × m 位</span>'],
      ['② 为什么分行列译码：', '1M 个单元如果一级译码要 100 万根字线；排成 1024 × 1024 后只要 1024 根行线加 1024 根列线。<br>为什么排成方阵：行数 × 列数固定时，两者相等时行线加列线最少。排成 256 × 4096 要 4352 根，排成 1024 × 1024 只要 2048 根。'],
      ['③ 扩展片数：', '先算每组要几片（位扩展），再算要几组（字扩展）<span class="f">片数 = (N/N_0) × (M/M_0)</span>'],
      ['④ 刷新开销：', '每行刷新占用时间 t_r，周期 T 内要刷 R 行：<span class="f">开销 = R·t_r / T</span>例如 8192 行、每行 350 ns、64 ms 一轮：开销约 4.5 %。<br>周期最长能到多少：电压 e^{−T/τ} 要高于判决线 0.5，所以 T < τ·ln 2。按图上假设的 τ，常温 400 ms 时是 277 ms，高温 80 ms 时只剩 55 ms。实际要按最热、最漏的格子留余量。'],
      ['⑤ ROM 即真值表：', '译码器产生全部最小项，存储内容决定哪些最小项被"或"到输出上。<br>代价是单元数随输入位数指数增长：4×4 位乘法只要 256×8，16×16 位乘法要 2^{32} 个单元、每个 32 位，共 16 GB，所以大数乘法还是用门电路来算。']
    ],
    ex: [
      { t: '用 8K×8 的 SRAM 组成 32K×16', stem: '现有 8K×8 SRAM 芯片，要组成 32K×16 的存储器。要几片？系统地址线几根？片选怎么做？',
        fig: el => { SD.table(el, ['', '字数', '位数'], [['单片', '8K', '8'], ['目标', '32K', '16']]); },
        sol: ['位扩展：16/8 = 2 片并排为一组。', '字扩展：32K/8K = 4 组。共 8 片。', '32K = 2^{15}，系统地址线 A14～A0；片内用 A12～A0。', 'A14 A13 接 2 线-4 线译码器，每个输出同时选中一组的两片。', '检验：总位数 8 片 × 64 Kbit = 512 Kbit = 32K × 16。'] }
    ],
    mis: [['RAM 能随机访问，ROM 不能', ['ROM 同样按地址随机读取；RAM 这个名字实际指"能随时读写的易失存储器"。', '名字有历史原因，别按字面理解。'], 'hard'],
      ['Flash 可以像 RAM 一样改任意一个字节', ['擦除只能按块，改一个字节通常要把整块搬出、擦掉、写回。', '要改一个字，得整页重抄。'], 'hard'],
      ['多一根地址线，容量多一个单元', ['多一根地址线，单元数翻一倍。', '门牌多一位，房间数翻倍。']],
      ['DRAM 刷新是把数据存到硬盘上', ['刷新是在芯片内部把每一行读出再写回原处。', '只是原地补水。']]],
    flow: [['地址', '译码选中一个单元', '报门牌号'], ['单元', 'SRAM / DRAM / 浮栅', '三种记法'], ['扩展', '位扩展、字扩展', '加宽、加长'], ['查表', 'ROM 实现组合逻辑', '答案写进抽屉']],
    refs: {
      cn: '"数字电子技术基础"的半导体存储器：ROM、RAM（SRAM/DRAM）、存储容量的扩展、用存储器实现组合逻辑函数。',
      de: '"Digitaltechnik / Rechnerarchitektur" 的 Halbleiterspeicher：SRAM, DRAM, Refresh, Flash/EEPROM, Adressdecodierung, Speichererweiterung, Memory Map。',
      en: '"Digital Design / Computer Organization" 的 memory：SRAM and DRAM cells, refresh, flash and EEPROM, address decoding, memory expansion, ROM as lookup table。',
      diff: '容量单位：芯片资料里的 Kbit 通常按 1024 算；硬盘标称常按 1000 算。德语资料用 Speicherorganisation "8K × 8"，写法相同。'
    },
    key: [['n 根地址线管 2^n 个单元', 'w0'], ['SRAM 快、DRAM 密、Flash 不丢', 'w1'], ['ROM 就是写死的真值表', 'w4']],
    sum: '阵列加译码构成存储器；SRAM 用双稳环，DRAM 用电容要刷新，Flash 用浮栅断电保持、按块擦除；扩展靠并数据线和高位片选；ROM 可实现任意组合逻辑。',
    sumS: '编号的抽屉墙：有的记得快忘得快，有的记得牢改得慢。',
    cheat: [['容量 = 2^n × m', '地址线 n，数据线 m'], ['片数 = 字数倍数 × 位数倍数', '扩展'], ['字扩展：高位地址 → 片选', ''], ['位扩展：地址、控制并联', ''], ['SRAM 6 管；DRAM 1 管 1 电容', ''], ['Flash：按块擦除，写只能 1→0', ''], ['DRAM 典型刷新周期 64 ms', '典型值，以数据手册为准']],
    quiz: [
      { q: '8 根地址线能指到多少个格子？', o: ['8', '64', '256'], a: 2, why: '每多一根翻一倍：2^8 = 256。' },
      { q: '下面哪种需要定期刷新？', o: ['SRAM', 'DRAM', 'Flash'], a: 1, why: '靠电容电荷。' },
      { q: '64K×8 的存储器有几根地址线？', o: ['8', '16', '64'], a: 1, why: '64K = 2^{16}。', hard: true },
      { q: '4 片 1K×4 组成 2K×8，需要几组、每组几片？', o: ['2 组，每组 2 片', '4 组，每组 1 片', '1 组，每组 4 片'], a: 0, why: '位扩展 2 片，字扩展 2 组。', hard: true },
      { q: 'Flash 中 1111 依次编程 1100、0101（不擦除），最后是？', o: ['0101', '1101', '0100'], a: 2, why: '按位与。', hard: true }
    ]
  });
})();
