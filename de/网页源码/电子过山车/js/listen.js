/* "听一听"：把示波器里最近的波形按真实的电路时间（真实频率）循环播放。
   电路章节的工具栏多一个按钮：听：关 → 输出 → 输入 → 关。
   做法：取示波器缓冲（每个样本带画面时间 s[0]，乘时间尺度 W.tsc 得电路时间）→ 线性插值到 48 kHz →
   用自相关找出基本周期，截取整数个周期循环播放（不然循环接缝处会"咔咔"响）→ 去掉直流、归一化音量。 */
(function () {
  let ac = null, gain = null, src = null, mode = 0, timer = null, W = null, btn = null;
  const NAMES = ['Hören: Aus', 'Hören: Ausgang', 'Hören: Eingang'];
  function build() {
    const S = W.scope; if (!S || S.length < 40) return null;
    const k = mode === 1 ? 2 : 1, tsc = W.tsc || 1e-3, t0 = S[0][0], T = (S[S.length - 1][0] - t0) * tsc;
    if (!(T > 0)) return null;
    const sr = ac.sampleRate, N = Math.min(Math.floor(T * sr), sr * 2); if (N < 32) return null;
    const x = new Float32Array(N); let j = 0;
    for (let i = 0; i < N; i++) { const t = i / sr / tsc + t0; while (j < S.length - 2 && S[j + 1][0] < t) j++; const a = S[j], b = S[j + 1], u = (t - a[0]) / Math.max(1e-12, b[0] - a[0]); x[i] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * Math.max(0, Math.min(1, u)); }
    let m = 0; for (let i = 0; i < N; i++) m += x[i]; m /= N; let pk = 0; for (let i = 0; i < N; i++) { x[i] -= m; pk = Math.max(pk, Math.abs(x[i])); }
    if (pk < 1e-6) return null;
    /* 自相关找周期：先找到相关性第一次变成负数的滞后（越过"相邻采样本来就像"的那一段），再在后面找最高的峰 */
    const cor = L => { let c = 0, e = 0; for (let i = 0; i + L < N; i += 2) { c += x[i] * x[i + L]; e += x[i] * x[i + L] * 0 + x[i] * x[i]; } return c / (e || 1); };
    const hi = Math.floor(N / 2), st = Math.max(1, Math.floor(hi / 800)); let L0 = 0;
    for (let L = 1; L <= hi; L += st) if (cor(L) < 0) { L0 = L; break; }
    let best = 0, bl = 0;
    if (L0) { for (let L = L0; L <= hi; L += st) { const c = cor(L); if (c > best) { best = c; bl = L; } }
      for (let L = Math.max(L0, bl - st); L <= Math.min(hi, bl + st); L++) { const c = cor(L); if (c > best) { best = c; bl = L; } } }
    const L = W.layout || {}, fh = typeof L.listenF === 'function' ? L.listenF() : L.listenF;   // 布局可以直接告诉基本频率
    if (fh > 0) { bl = Math.round(sr / fh); best = 1; }
    let len = N; if (bl && best > 0.6) len = Math.max(bl, Math.floor(N / bl) * bl);
    const buf = ac.createBuffer(1, len, sr), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = x[N - len + i] / pk * 0.35;
    return buf;
  }
  function refresh() {
    if (!mode || !W) return; const buf = build(); if (!buf) return;
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; const g = ac.createGain(); g.gain.value = 0; s.connect(g).connect(gain); s.start();
    g.gain.setTargetAtTime(1, ac.currentTime, 0.03);
    if (src) { const o = src; o.g.gain.setTargetAtTime(0, ac.currentTime, 0.03); setTimeout(() => { try { o.s.stop(); } catch (e) { } }, 200); }
    src = { s, g };
  }
  function set(m) {
    mode = m; btn.textContent = NAMES[m]; btn.setAttribute('aria-pressed', String(!!m));
    if (m) {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); gain = ac.createGain(); gain.gain.value = 0.6; gain.connect(ac.destination); }
      ac.resume(); refresh(); if (!timer) timer = setInterval(refresh, 600);
    } else { clearInterval(timer); timer = null; if (src) { try { src.s.stop(); } catch (e) { } src = null; } }
  }
  window.Listen = {
    mount(w) {
      W = w; const snd = document.getElementById('bSnd'); if (!snd || btn) return;
      btn = document.createElement('button'); btn.className = 'btn'; btn.type = 'button'; btn.id = 'bListen';
      btn.title = 'Die Wellenform auf dem Oszilloskop mit ihrer echten Frequenz abspielen (blende zuerst das Oszilloskop ein)'; snd.after(btn); set(0);
      btn.addEventListener('click', () => set((mode + 1) % 3));
    },
    stop() { if (btn) set(0); },
    _dbg() { return src ? { dur: src.s.buffer.duration, len: src.s.buffer.length } : null; }   // 测试用
  };
})();
