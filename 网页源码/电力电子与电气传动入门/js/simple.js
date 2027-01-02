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

  /* ch6 调压区和弱磁区 */
  build($t('运行范围'), {
    title: $t('车速越快，每脚能用的力越小'),
    why: [$t('电池电压升到头以后就不能再加了，可你还想再快。'), $t('车速超过"基速"以后，靠换更高的档（减弱磁通）继续提速：每一脚能用的力变小，"力 × 速度"保持不变。'), $t('日常：电动车骑到高速时，力气变小<br>工厂／现场：机床主轴、卷绕机都要用到这一段')],
    ana: $t('低档时每一脚的力很大，腿转得慢。换到高档，每一脚更轻，但踩一圈走得更远。电池的"功率"到头了，快和有力不能同时变大。'),
    ctl: { k: 'x', label: $t('车速（基速的倍数）'), min: 0.1, max: 2, step: 0.05, v: 1.5, fmt: v => v.toFixed(2) + ' ×' },
    calc: x => { const F = x <= 1 ? 1 : 1 / x, P = x <= 1 ? x : 1; return { rows: [{ l: $t('每脚能用的最大力'), v: F, max: 1, t: pc(F), c: 'red' }, { l: $t('力 × 速度（功率）'), v: P, max: 1, t: pc(P), c: 'blue' }], say: x <= 1 ? $t('<b>低档区（基速以下）：</b>每脚的力用满，速度越快，输出的"力 × 速度"越大。') : $t('<b>高档区（超过基速）：</b>换高档后"力 × 速度"保持不变，所以速度越快，每脚的力就越小。') }; }
  });
})();
