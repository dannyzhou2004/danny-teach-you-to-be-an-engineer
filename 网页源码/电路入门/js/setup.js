/* 电路入门 · 课程总设置：标题、首页、术语、符号对照。
   各章写在 chN.js（正文和 3D 讲解）和 dN.js（习题）里。 */
(function () {
  /* ---------- 首页：从电源到负载的能量链，每一格对应一章 ---------- */
  const CHAIN = [
    { n: 3, t: '电源', s: '电池、发电机和内阻' },
    { n: 1, t: '导线里的量', s: '电压、电流、功率' },
    { n: 2, t: '分岔和回路', s: '基尔霍夫两条定律' },
    { n: 4, t: '电阻网络', s: '节点法、网孔法' },
    { n: 5, t: '接负载的端口', s: '戴维南、最大功率' },
    { n: 6, t: '存能元件', s: '电容电感和开关瞬间' },
    { n: 7, t: 'LC 振荡', s: '二阶电路' },
    { n: 8, t: '交流电网', s: '正弦量和相量' },
    { n: 9, t: '功率与补偿', s: '有功、无功、功率因数' },
    { n: 10, t: '滤波器', s: '谐振和波特图' },
    { n: 11, t: '三相输电', s: '星形、三角形、中线' },
    { n: 12, t: '变压器', s: '互感和阻抗变换' },
    { n: 13, t: '畸变波形', s: '傅里叶和谐波' },
    { n: 14, t: '系统模型', s: '拉普拉斯和传递函数' },
    { n: 1, t: '负载', s: '灯、电机、芯片在吸收功率', end: true }
  ];
  function chain(el, api) {
    const H = 62, GY = 24, GX = 16;
    let w = 0, svg = null, pts = [], len = [], dot = null, t = 0;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    function draw() {
      const W = el.clientWidth - 2 * parseFloat(getComputedStyle(el).paddingLeft || 0);
      if (!(W > 100) || Math.abs(W - w) < 2) return;      /* 首页隐藏时宽度是 0，减掉内边距会变成负数 */
      w = W;
      const cols = Math.max(2, Math.min(5, Math.floor((W + GX) / 170))), bw = (W - (cols - 1) * GX) / cols;
      const rows = Math.ceil(CHAIN.length / cols), Ht = rows * H + (rows - 1) * GY + 6;
      pts = CHAIN.map((c, i) => {
        const r = Math.floor(i / cols), k = i % cols, col = r % 2 ? cols - 1 - k : k;
        return { x: col * (bw + GX) + bw / 2, y: r * (H + GY) + H / 2 + 3 };
      });
      len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      let s = `<polyline points="${pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
      CHAIN.forEach((c, i) => {
        const p = pts[i], on = !!Course.by['ch' + c.n], x = p.x - bw / 2 + 1.5, y = p.y - H / 2;
        const tag = $t`第 ${c.n} 章`;
        s += `<g class="blk" ${on ? `tabindex="0" role="link" data-go="ch${c.n}"` : ''} style="${on ? '' : 'cursor:default'}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${H}" rx="9" fill="var(--bg)" stroke="${on ? 'var(--ink)' : 'var(--line)'}" stroke-width="2" ${on ? '' : 'stroke-dasharray="5 4"'}/>
          <text x="${p.x.toFixed(1)}" y="${(y + 14).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${on ? 'var(--acc)' : 'var(--mut)'}">${esc(tag)}${on ? '' : ' · ' + esc($t('后续章节'))}</text>
          <text x="${p.x.toFixed(1)}" y="${(y + 33).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="800" fill="${on ? 'var(--ink)' : 'var(--mut)'}">${esc($t(c.t))}</text>
          <text x="${p.x.toFixed(1)}" y="${(y + 51).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="var(--mut)">${esc($t(c.s))}</text></g>`;
      });
      el.innerHTML = `<svg viewBox="0 0 ${W.toFixed(1)} ${Ht}" role="group" aria-label="${$t('从电源到负载的能量链，每一格对应一章')}">${s}<circle id="chainDot" r="6" fill="var(--gold)" stroke="var(--bg)" stroke-width="2" pointer-events="none"/></svg>`;
      svg = el.firstElementChild; dot = svg.querySelector('#chainDot'); place();
    }
    function place() {
      if (!dot) return;
      const L = len[len.length - 1], d = t % L; let i = 1; while (i < len.length - 1 && len[i] < d) i++;
      const a = pts[i - 1], b = pts[i], k = (d - len[i - 1]) / ((len[i] - len[i - 1]) || 1);
      dot.setAttribute('cx', (a.x + (b.x - a.x) * k).toFixed(1)); dot.setAttribute('cy', (a.y + (b.y - a.y) * k).toFixed(1));
    }
    const go = e => { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('[data-go]')) go(e); });
    new ResizeObserver(draw).observe(el);
    draw();
    if (!App.reduced) api.anim(dt => { t += dt * 70; place(); });
  }

  Course.setup({
    root: '../../',
    title: '电路入门', sub: '从一节电池到三相电网',
    accent: 'teal',
    softTip: '用水位和水流打比方，不出推导',
    home: {
      kicker: '本科电路 · Grundlagen der Elektrotechnik · Circuit Analysis',
      h: '把电压看成高度，电路就是一张地形图',
      p: '电路是电气专业的第一门硬课，后面的模电、电力电子、电机全靠它。这里把它做成能拖、能猜、能看见高低的页面：先有直觉，再有公式，中德英三套叫法对照着学。',
      fig: chain,
      cap: '这条链是能量走的顺序，从电源到负载；学习顺序仍从第 1 章开始。点任意一格进入对应章节，全部学完后去实验台做综合任务。',
      paths: [
        { t: '第一次学电路', p: '从电压电流讲起，一章一章来。每章先看 3D，再拖交互图。', go: ['ch1', 'ch2', 'ch3'] },
        { t: '学过物理，想补会算', p: '直接做第 2、3 章的自测和习题，卡住了再回头看。', go: ['ch2', 'ch3'] },
        { t: '直流会了，学交流', p: '相量、功率、谐振、三相按顺序来，它们一环扣一环。', go: ['ch8', 'ch9', 'ch10', 'ch11'] },
        { t: '考前串一遍', p: '到实验台照指标选元件，哪个达不了标就回哪一章。', go: ['lab'] }
      ],
      soft: {
        t: '软核：水位、水流和水泵',
        p: '电路看不见，水路看得见。全课程一直用这一套比喻，不中途换。',
        rows: [['电压 U（伏特 V）', '两处的水位差'], ['电流 I（安培 A）', '每秒流过多少水'], ['电阻 R（欧姆 Ω）', '水管有多细'], ['电源', '把水抬高的水泵'], ['节点', '水管上的三通'], ['电容', '带弹性膜的水罐'], ['电感', '带飞轮的水轮，有惯性']]
      },
      hard: ['关键公式写清成立条件和符号的意义，推导每一步说明理由。', '参考方向、关联参考方向从第 1 章起就按考试标准来。', '每章的教材对照列出国内、德国、英美的叫法、符号和画法差别。', '图上的读数全部由页面里的电路求解器实时算出，习题带分步解答。'],
      limits: [
        ['电压 = 水位差', '为什么两处有高低差，水才会流', '以为"某一点有多少电压"就说得清：电压永远是两点之间的差。开关断开时没有电流，两端照样可以有电压', '海拔：说一座山多高，先得定海平面在哪'],
        ['电流 = 水流', '为什么串联处处相等、节点进出守恒', '以为电流会被灯泡"用掉"。用掉的是能量，流出灯泡的电流和流进去的一样大', '传送带：上面的箱子一个不少，只是把货送到了'],
        ['电阻 = 细水管', '细、长的管子阻力大', '水管的流量和压差并不成正比；电阻是线性的，灯丝和二极管又偏偏不是', '过窄门：门越窄，单位时间过的人越少'],
        ['电源 = 水泵', '能量从哪里来，为什么水能一直循环', '理想电压源能给出任意大的电流，理想电流源能顶出任意高的电压；真实水泵做不到，真实电源也做不到', '电梯：固定把人抬高 12 层，不管上来几个人'],
        ['接地 = 地面（海平面）', '为什么要定一个零点', '以为接地点没有电流，或所有"地"电位都一样。长地线有电阻，两处的"地"可以差出几伏', '换一个零点量身高：高度差不变'],
        ['功率 = 水轮发出的动力', '功率 = 落差 × 流量', '到了交流电路，电压和电流不同步，有来回晃的那部分能量（无功功率），单看水位水流会算错', '荡秋千：推的时机对了，力气才变成高度'],
        ['节点 = 三通', '水不会在三通里越积越多', '忽略了电容极板会积累电荷：那时要把整个电容看作一个整体，才有"进多少出多少"', '路口：车辆不堆积，进几辆出几辆']
      ]
    },
    syms: [
      ['电压（直流或有效值）', 'U', 'U', 'V', 'U'],
      ['电位（某点对参考点的电压）', 'V、φ', 'φ（Potenzial）', 'v、V（node voltage）', 'V'],
      ['瞬时值', '小写 u、i、p', '小写 u、i、p', '小写 v、i、p', 'u、i、p'],
      ['有效值', 'U、I', 'U、I（Effektivwert）', 'V_{rms}、I_{rms}', 'U、I'],
      ['峰值（幅值）', 'U_m、I_m', 'û、î', 'V_m、V_p', 'û、î'],
      ['平均值', 'U_{av}', 'ū', 'V_{avg}', 'ū'],
      ['相量', 'U̇、İ（字母上加点）', 'U̲、I̲（加下划线）', '粗体 V、I，或字母加横线', 'U̇'],
      ['复阻抗、复导纳', 'Z、Y', 'Z̲、Y̲', 'Z、Y', 'Z、Y'],
      ['虚数单位', 'j', 'j', 'j（数学课写 i）', 'j'],
      ['电动势', 'e、E（方向从负极指向正极）', '源电压 U_q（Quellenspannung，方向从 + 指向 −），旧书写 EMK', 'emf、ε', 'U_s'],
      ['电源电压', 'U_s、U_S', 'U_q、空载电压 U_0', 'V_s、V_S', 'U_s'],
      ['电源内阻', 'R_s、R_0、r', 'R_i（Innenwiderstand）', 'R_s、r_s', 'R_i'],
      ['电导（电阻的倒数）', 'G，单位西门子 S', 'G（Leitwert），S', 'G，S（旧书写 ℧）', 'G'],
      ['电阻率、电导率', 'ρ、γ 或 σ', 'ρ（spez. Widerstand）、κ 或 γ', 'ρ、σ', 'ρ'],
      ['电能', 'W', 'W', 'W、E', 'W'],
      ['有功功率', 'P', 'P（Wirkleistung）', 'P（real power）', 'P'],
      ['无功功率、视在功率', 'Q、S', 'Q（Blindleistung）、S（Scheinleistung）', 'Q、|S|', 'Q、S'],
      ['角频率、频率', 'ω、f', 'ω（Kreisfrequenz）、f', 'ω、f', 'ω、f'],
      ['电压参考方向', '+ − 号，或双下标 u_{ab}', '电压箭头 Spannungspfeil（从高电位指向低电位）', '+ − 号', '三种画法随图切换'],
      ['关联参考方向', '关联参考方向', 'Verbraucherzählpfeilsystem（VZS）', 'passive sign convention', '电流从 + 端流入元件'],
      ['参考点', '⊥（地）', 'Masse（Bezugspotenzial）', 'ground（reference node）', '记作 0']
    ]
  });

  /* 术语：[[名称, 别名…], 一两句通俗解释, Deutsch, English, 章号] */
  Gloss.add([
    [['电荷量', '电荷'], '物体带电的多少，单位库仑 C。一个电子带 −1.6×10⁻¹⁹ C。', 'Ladung', 'charge', 1],
    [['电流'], '每秒钟通过导线某个截面的电荷量，单位安培 A。像每秒流过水管的水量。', 'Strom', 'current', 1],
    [['电压'], '两点之间的电位差：把单位电荷从一点移到另一点交出的能量，单位伏特 V。总是说两点之间。', 'Spannung', 'voltage', 1],
    [['电位', '电势'], '某一点对参考点的电压。参考点一换，电位跟着换，两点间的电压不变。', 'Potenzial', 'potential', 1],
    [['参考点', '参考地'], '人为定为 0 V 的那个点，电位都从它量起。', 'Bezugspunkt', 'reference node', 1],
    [['关联参考方向'], '电流的参考方向从电压参考方向的 + 端流进元件。这时 p = u·i 大于 0 表示元件在吸收功率。', 'Verbraucherzählpfeilsystem', 'passive sign convention', 1],
    [['参考方向'], '解题前自己假定的正方向。算出来是正，实际就和它同向；是负，实际相反。', 'Zählrichtung', 'reference direction', 1],
    [['功率'], '单位时间搬运的能量，单位瓦特 W。电路里 p = u·i。', 'Leistung', 'power', 1],
    [['电能'], '功率在时间上累积起来的能量，日常用千瓦时 kWh（1 度电）计量。', 'elektrische Energie', 'electrical energy', 1],
    [['电阻率'], '材料本身导电有多差。铜约 0.0175 Ω·mm²/m（20 °C）。', 'spezifischer Widerstand', 'resistivity', 1],
    [['电导'], '电阻的倒数 G = 1/R，单位西门子 S。越大越容易导电。', 'Leitwert', 'conductance', 1],
    [['电阻'], '对电流的阻碍程度，单位欧姆 Ω；也指做这件事的元件。', 'Widerstand', 'resistance', 1],
    [['欧姆定律'], '关联参考方向下，电阻两端电压和电流成正比：u = R·i。', 'ohmsches Gesetz', 'Ohm\'s law', 1],
    [['负载'], '接在电路上用电的东西，比如灯、电机、下一级电路。', 'Last', 'load', 1],
    [['短路'], '两点被几乎没有电阻的导线直接连起来，两点间电压为 0，电流可能很大。', 'Kurzschluss', 'short circuit', 1],
    [['开路'], '某处断开，没有电流流过，两端仍可以有电压。', 'Leerlauf', 'open circuit', 1],
    [['支路'], '两个节点之间一段没有分岔的路，整段流同一个电流。', 'Zweig', 'branch', 2],
    [['节点'], '三条或更多支路接在一起的点。电荷在这里不堆积。', 'Knoten', 'node', 2],
    [['网孔'], '平面电路里内部不再套着别的支路的回路，像渔网的一个孔。', 'Masche', 'mesh', 2],
    [['回路'], '从一点出发沿支路走回原处的任意闭合路径。', 'Masche, Schleife', 'loop', 2],
    [['基尔霍夫电流定律', 'KCL'], '任一节点上流入的电流总和等于流出的总和。根据是电荷守恒。', 'Knotenregel', 'Kirchhoff\'s current law', 2],
    [['基尔霍夫电压定律', 'KVL'], '沿任一回路绕一周，电压降的代数和为零。根据是电位的单值性。', 'Maschenregel', 'Kirchhoff\'s voltage law', 2],
    [['漏电保护器', 'RCD'], '比较火线和零线的电流，差太多（通常 30 mA）就立刻断电。', 'Fehlerstrom-Schutzschalter', 'residual-current device', 2],
    [['理想电压源'], '端电压永远等于给定值，和流过多少电流无关。', 'ideale Spannungsquelle', 'ideal voltage source', 3],
    [['理想电流源'], '输出电流永远等于给定值，和两端电压无关。', 'ideale Stromquelle', 'ideal current source', 3],
    [['内阻'], '实际电源内部的电阻。取电流越大，内阻上降掉的电压越多。', 'Innenwiderstand', 'internal resistance', 3],
    [['开路电压', '空载电压'], '端口什么都不接时的电压。', 'Leerlaufspannung', 'open-circuit voltage', 3],
    [['短路电流'], '端口直接短接时流过的电流。', 'Kurzschlussstrom', 'short-circuit current', 3],
    [['等效电阻'], '能代替一整个电阻网络、端口上电压电流关系完全相同的那一个电阻。', 'Ersatzwiderstand', 'equivalent resistance', 3],
    [['等效变换', '等效'], '换掉电路的一部分，接口上的电压电流关系不变，外面看不出区别。', 'Ersatzschaltung', 'equivalent transformation', 3],
    [['串联'], '首尾相接，流过同一个电流。', 'Reihenschaltung', 'series connection', 3],
    [['并联'], '两端接在同样两个节点上，电压相同。', 'Parallelschaltung', 'parallel connection', 3],
    [['分压器', '分压'], '串联电阻按阻值比例分总电压。', 'Spannungsteiler', 'voltage divider', 3],
    [['分流'], '并联支路按电导比例分总电流。', 'Stromteiler', 'current divider', 3],
    [['星形–三角形变换', 'Y–Δ 变换'], '三个端子的电阻网络，星形接法和三角形接法可以互相换算。', 'Stern-Dreieck-Umwandlung', 'wye-delta transformation', 3],
    [['电桥'], '四个电阻围成菱形，中间再跨一条支路，常用来测量微小变化。', 'Brückenschaltung', 'bridge circuit', 3]
  ]);
})();
