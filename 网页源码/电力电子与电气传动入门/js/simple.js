/* 软核专用：5 个进阶图的"简化版"。每个只有一个滑块、两三根比例条和一句话，逻辑和硬核进阶图一致。
   硬核里这些块是隐藏的（.soft-only），进阶图在软核里是隐藏的（.adv）。 */
(function () {
  let uid = 0;
  function build(before, o) {
    const target = [...document.querySelectorAll('.w.adv')].find(w => (w.querySelector('h3') || {}).textContent.startsWith(before));
    if (!target) return;
    const id = 'sx' + (uid++);
    const box = document.createElement('div');
    box.className = 'w soft-only';
    box.innerHTML = $t`<h3>${o.title}<span class="tag b">简化版</span></h3>
      <p class="ana soft"><b>比喻：</b>${o.ana}</p>
      <div class="ctls" id="${id}c"></div><div id="${id}b"></div><div class="take" id="${id}t"></div>
      <p class="cap">想看完整的曲线和公式，切换到"公式、推导、例题"模式。</p>
      <div class="why3"><h4>学它有什么用：${o.title}</h4><p><b>为什么需要它：</b>${o.why[0]}</p><p><b>它能做什么：</b>${o.why[1]}</p><p><b>用在哪：</b>${o.why[2]}</p></div>`;
    target.parentNode.insertBefore(box, target);
    const s = U.controls(document.getElementById(id + 'c'), id, [o.ctl], draw);
    function draw() {
      const r = o.calc(s[o.ctl.k]);
      document.getElementById(id + 'b').innerHTML = r.rows.map(x => `<div style="display:grid;grid-template-columns:11em minmax(0,1fr) 5em;gap:8px;align-items:center;margin:8px 0"><span>${x.l}</span><div style="height:20px;background:var(--panel);border:1px solid var(--line,#8884)"><div style="height:100%;width:${Math.max(0, Math.min(1, x.v / (x.max || 1))) * 100}%;background:var(--${x.c || 'blue'})"></div></div><b>${x.t}</b></div>`).join('');
      document.getElementById(id + 't').innerHTML = r.say;
    }
    draw();
  }
  const pc = v => (v * 100).toFixed(0) + ' %';

  /* ch2 换相重叠 */
  build($t('换相重叠'), {
    title: $t('守门人换班的交接期'),
    why: [$t('前面假设"换班"一下子完成，可水管有惯性，水流不能说转就转。'), $t('换班要花一小段交接期：这段时间新旧两扇门都开着，上下总管短接，压差出现一个缺口。'), $t('日常：电焊机、充电桩开机时，同一电网的灯会微微闪动<br>工厂／现场：大功率整流柜的输出电压随负载增大而下降，电网波形被咬出缺口')],
    ana: $t('两个守门人交接时，旧门还没关、新门已经开了，两边的水互相窜。水管越"粗重"（惯性越大）、水流越猛，交接越拖，缺口越大。'),
    ctl: { k: 'x', label: $t('惯性 × 水流（占理想压差的百分比）'), min: 0, max: 0.2, step: 0.005, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: $t('理想的平均压差'), v: 1, max: 1, t: '100 %' }, { l: $t('实际的平均压差'), v: 1 - x, max: 1, t: pc(1 - x), c: x > 0.1 ? 'red' : 'blue' }], say: x === 0 ? $t('没有惯性：交接一下子完成，压差正好是理想值。') : $t`交接拖了一段，压差少了 <b>${pc(x)}</b>。惯性越大、水流越猛，缺口越大，而且是按比例变大。` })
  });

  /* ch4 SVPWM */
  build($t('空间矢量调制'), {
    title: $t('聪明的开关组合，多榨出 15 % 的压力'),
    why: [$t('普通"网点法"只能用到水塔压力的一部分，剩下的白白浪费。'), $t('换成聪明的组合法，直接在 8 种开关状态之间安排时间，多榨出约 15 % 的压力。'), $t('日常：电动车的电机控制器，母线电压不变也能让电机转得更快<br>工厂／现场：变频器、伺服驱动器、光伏逆变器')],
    ana: $t('普通办法能印的最深有个上限。聪明办法把三个阀门的开关时间错开安排，能印得更深一点，还是很平滑。'),
    ctl: { k: 'x', label: $t('想要的压力（占普通办法上限的百分比）'), min: 0.5, max: 1.2, step: 0.01, v: 0.9, fmt: pc },
    calc: x => ({ rows: [{ l: $t('想要的压力'), v: x, max: 1.2, t: pc(x), c: 'gold' }, { l: $t('普通办法能给到'), v: Math.min(x, 1), max: 1.2, t: pc(Math.min(x, 1)), c: x > 1 ? 'red' : 'blue' }, { l: $t('聪明办法能给到'), v: Math.min(x, 1.1547), max: 1.2, t: pc(Math.min(x, 1.1547)), c: x > 1.1547 ? 'red' : 'blue' }], say: x <= 1 ? $t('这个压力两种办法都能给到。') : x <= 1.1547 ? $t('<b>只有聪明办法给得到。</b>这个区间就是多榨出来的那 15 %。') : $t('两种办法都给不到：超过了水塔本身的极限（普通上限的 115.5 %）。') })
  });

  /* ch6 调压区和弱磁区 */
  build($t('运行范围'), {
    title: $t('车速越快，每脚能用的力越小'),
    why: [$t('电池电压升到头以后就不能再加了，可你还想再快。'), $t('车速超过"基速"以后，靠换更高的档（减弱磁通）继续提速：每一脚能用的力变小，"力 × 速度"保持不变。'), $t('日常：电动车骑到高速时，力气变小<br>工厂／现场：机床主轴、卷绕机都要用到这一段')],
    ana: $t('低档时每一脚的力很大，腿转得慢。换到高档，每一脚更轻，但踩一圈走得更远。电池的"功率"到头了，快和有力不能同时变大。'),
    ctl: { k: 'x', label: $t('车速（基速的倍数）'), min: 0.1, max: 2, step: 0.05, v: 1.5, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const F = x <= 1 ? 1 : 1 / x, P = x <= 1 ? x : 1; return { rows: [{ l: $t('每脚能用的最大力'), v: F, max: 1, t: pc(F), c: 'red' }, { l: $t('力 × 速度（功率）'), v: P, max: 1, t: pc(P), c: 'blue' }], say: x <= 1 ? $t('<b>低档区（基速以下）：</b>每脚的力用满，速度越快，输出的"力 × 速度"越大。') : $t('<b>高档区（超过基速）：</b>换高档后"力 × 速度"保持不变，所以速度越快，每脚的力就越小。') }; }
  });

  /* ch9 功率流 */
  build($t('功率流'), {
    title: $t('船比风慢多少，力气就浪费多少'),
    why: [$t('只看推力曲线，看不出风的力气到底去了哪里。'), $t('风给帆的力气分成两份：一份推船前进，一份白白耗在帆上。船比风慢得越多，耗得越多。'), $t('日常：电机低速运行时效率差、容易发热<br>工厂／现场：反接制动时转子发热极严重；风力发电机的能量计算')],
    ana: $t('风给帆的总推力是固定的。船和风越接近，船得到的越多；船被拴得越死，风吹来的力气就全耗在帆上发热。'),
    ctl: { k: 'x', label: $t('船比风慢多少（转差）'), min: 0, max: 1, step: 0.01, v: 0.05, fmt: pc },
    calc: x => ({ rows: [{ l: $t('风给帆的总力气'), v: 1, max: 1, t: '100 %', c: 'gold' }, { l: $t('推着船前进的', 'simple'), v: 1 - x, max: 1, t: pc(1 - x), c: 'blue' }, { l: $t('耗在帆上发热的'), v: x, max: 1, t: pc(x), c: 'red' }], say: x < 0.1 ? $t('船和风几乎一样快：力气基本都用来推船，所以效率高。') : x < 0.5 ? $t('船慢了不少，有一部分力气耗在帆上了。') : $t('船几乎被拴住了：大部分力气都白白发热，所以低速用这种办法调速很浪费。') })
  });

  /* ch10 电流圆与电压圆（表贴式，ψ/L = I_max，与硬核图同一组参数：基速处 id = 0、iq = I_max） */
  build($t('dq 平面'), {
    title: $t('人的力气有限，狗的冲劲又会顶住人'),
    why: [$t('每一刻都要决定：怎么拉绳子，才拉得最多又不超过人的力气。'), $t('人的力气有上限（电流圆）；狗跑得越快，冲劲越大，能给的力气就缩小一圈（电压圆）。两个限制都要满足。'), $t('日常：电动车高速时依然有力<br>工厂／现场：电动车控制器里的 MTPA 和弱磁查表')],
    ana: $t('慢的时候人能用满力气去拉货。狗一跑快，它自己的冲劲就顶住了人，人只好一部分力气用来"往后拽"绳子抵消冲劲，真正拉货的力就变小。'),
    ctl: { k: 'x', label: $t('狗的速度（基速的倍数）'), min: 0.2, max: 3, step: 0.05, v: 2, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const r = 141.42 / Math.max(x, 1); let id = 0, iq = 100; if (x > 1) { id = Math.min(100, (20000 - r * r) / 200); iq = Math.sqrt(Math.max(0, 10000 - id * id)); } return { rows: [{ l: $t('用来拉货的力'), v: iq, max: 100, t: iq.toFixed(0) + ' %', c: 'blue' }, { l: $t('用来"往后拽"的力'), v: id, max: 100, t: id.toFixed(0) + ' %', c: 'gold' }], say: x <= 1 ? $t('<b>慢速：</b>狗的冲劲还小，人的力气全部用来拉货，不用往后拽。') : $t`<b>快速：</b>狗的冲劲顶住了人，人要拿出 ${id.toFixed(0)} % 的力气"往后拽"，用来拉货的只剩 ${iq.toFixed(0)} %。` }; }
  });
})();
