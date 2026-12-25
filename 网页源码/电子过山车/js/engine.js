/* 通用引擎：场景、相机、皮肤、标签、声音。依赖全局 THREE */
(function () {
  const E = {};
  const SKINS = {
    toy: {
      bg: 0xf4ede2, fog: null, cond: 0x7cc3f2, condOp: 0.55, val: 0xc9b8e8, valOp: 0.55, rail: 0x2b5c8a, railV: 0x6b4fa0,
      e: 0x1f5fe0, eEm: 0x000000, seat: 0x8e9bbf, seatEm: 0x000000, hole: 0xe63a4f, holeEm: 0x3a0008, hero: 0x00a3ff,
      donor: 0xe07a1f, acc: 0x7b3fc4, metal: 0xb8b8b8, wire: 0x555555, text: '#1d1b19', glow: false, lattice: false, amb: 0.9, dir: 1.6
    },
    doc: {
      bg: 0x05070d, fog: 0x05070d, cond: 0x0f3a5c, condOp: 0.45, val: 0x2a1640, valOp: 0.45, rail: 0x3fc8ff, railV: 0xb07bff,
      e: 0x48d6ff, eEm: 0x1a8cff, seat: 0x5a5f80, seatEm: 0x101425, hole: 0xff4d6d, holeEm: 0xff2244, hero: 0x9ff1ff,
      donor: 0xffa24d, acc: 0xc28bff, metal: 0x7d8796, wire: 0x9aa4b5, text: '#e8f0ff', glow: true, lattice: true, amb: 0.35, dir: 1.0
    }
  };
  E.SKINS = SKINS;

  E.create = function (host) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 400);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7f74, 0.9); scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.4); dir.position.set(6, 14, 10); scene.add(dir);
    const ctx = { renderer, scene, camera, hemi, dir, host, skin: 'toy' };

    /* ---- orbit camera ---- */
    const cam = ctx.cam = { target: new THREE.Vector3(0, 0, 0), r: 24, th: 0.18, ph: 0.32, goal: null, user: false, fp: false };
    function applyCam() {
      /* 竖屏（手机）时画面变窄：自动把镜头拉远一些，让整块板子放得下 */
      const asp = host.clientWidth / Math.max(1, host.clientHeight), k = Math.min(2.2, Math.max(1, (innerWidth > 760 ? 1.2 : 1.3) / asp)), R = cam.r * k;
      const c = cam, x = c.target.x + R * Math.sin(c.th) * Math.cos(c.ph), y = c.target.y + R * Math.sin(c.ph), z = c.target.z + R * Math.cos(c.th) * Math.cos(c.ph);
      camera.position.set(x, y, z); camera.lookAt(c.target);
    }
    ctx.applyCam = applyCam;
    ctx.goCam = function (g, dur) { cam.goal = { target: new THREE.Vector3().fromArray(g.target || cam.target.toArray()), r: g.r || cam.r, th: g.th != null ? g.th : cam.th, ph: g.ph != null ? g.ph : cam.ph, k: dur ? 1 / dur : 1 }; cam.user = false; };
    let drag = null;
    const el = renderer.domElement;
    const end = e => { if (drag && (!e || e.pointerId == null || e.pointerId === drag.id)) drag = null; };
    el.addEventListener('pointerdown', e => { if (drag || e.button === 1) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey }; el.setPointerCapture(e.pointerId); cam.goal = null; cam.user = true; });
    el.addEventListener('pointermove', e => {
      if (!drag || cam.fp || e.pointerId !== drag.id) return;
      if (e.pointerType === 'mouse' && !e.buttons) { drag = null; return; }   // 松开的事件被浏览器的鼠标手势截走了，不要一直粘着
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (drag.b === 2 || drag.sh) {
        const s = cam.r / 600, right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
        cam.target.addScaledVector(right, -dx * s).addScaledVector(up, dy * s);
      } else { cam.th -= dx * 0.005; cam.ph = Math.max(-0.2, Math.min(1.35, cam.ph + dy * 0.005)); }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, end)); addEventListener('blur', end);
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { e.preventDefault(); cam.goal = null; cam.r = Math.max(4, Math.min(60, cam.r * Math.exp(e.deltaY * 0.001))); }, { passive: false });
    ctx.stepCam = function (dt) {
      const g = cam.goal; if (!g) return;
      const a = 1 - Math.exp(-dt * 2.2);
      cam.target.lerp(g.target, a); cam.r += (g.r - cam.r) * a; cam.ph += (g.ph - cam.ph) * a;
      let d = g.th - cam.th; cam.th += d * a;
      if (Math.abs(g.r - cam.r) < 0.01 && cam.target.distanceTo(g.target) < 0.01) cam.goal = null;
    };

    /* ---- resize ---- */
    ctx.shift = [0, 0];
    function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.setViewOffset(w, h, -ctx.shift[0], ctx.shift[1], w, h); camera.updateProjectionMatrix(); }
    ctx.setShift = function (dx, dy) { ctx.shift = [dx, dy]; resize(); };
    new ResizeObserver(resize).observe(host); resize();

    /* ---- labels (HTML overlay) ---- */
    const layer = document.createElement('div'); layer.className = 'labels'; host.appendChild(layer);
    const labels = {};
    ctx.label = function (id, text, cls) { let l = labels[id]; if (!l) { l = labels[id] = { el: document.createElement('div'), pos: new THREE.Vector3(), on: false }; l.el.className = 'lbl ' + (cls || ''); layer.appendChild(l.el); } if (text != null && l.text !== text) { l.el.textContent = text; l.text = text; } return l; };
    ctx.showLabels = function (ids) { for (const k in labels) labels[k].on = ids === 'all' ? labels[k].auto !== false : ids.includes(k); };
    const v = new THREE.Vector3();
    ctx.placeLabels = function () {
      const w = host.clientWidth, h = host.clientHeight, vis = [];
      for (const k in labels) {
        const l = labels[k];
        if (!l.on || l.hide) { l.el.style.display = 'none'; continue; }
        v.copy(l.pos).project(camera);
        if (v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) { l.el.style.display = 'none'; continue; }
        l.el.style.display = 'block';
        const off = l.el.classList.contains('below') ? 'translate(-50%,6px)' : l.el.classList.contains('left') ? 'translate(calc(-100% - 8px),-50%)' : l.el.classList.contains('right') ? 'translate(8px,-50%)' : 'translate(-50%,-100%)';
        const sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h;
        l.el.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) ` + off;
        if (ctx.declutter) { l._sx = sx; l._sy = sy; l._off = off; l._z = v.z; vis.push(l); }
      }
      /* 标签避让：后放的标签如果压住先放的，就上下挪开（只在电路章节打开） */
      if (ctx.declutter && vis.length) {
        vis.sort((a, b) => (b.pri || 0) - (a.pri || 0) || a._z - b._z);
        const sz = vis.map(l => [l.el.offsetWidth, l.el.offsetHeight]), placed = [];
        vis.forEach((l, i) => {
          const [bw, bh] = sz[i], cls = l.el.classList;
          let x0 = cls.contains('left') ? l._sx - bw - 8 : cls.contains('right') ? l._sx + 8 : l._sx - bw / 2;
          let y0 = cls.contains('below') ? l._sy + 6 : (cls.contains('left') || cls.contains('right')) ? l._sy - bh / 2 : l._sy - bh;
          const hit = dy => placed.some(r => x0 < r[2] && x0 + bw > r[0] && y0 + dy < r[3] && y0 + dy + bh > r[1]);
          let dy = 0; for (const t of [0, -1, 1, -2, 2, -3, 3]) { if (!hit(t * (bh + 3))) { dy = t * (bh + 3); break; } }
          placed.push([x0, y0 + dy, x0 + bw, y0 + dy + bh]);
          if (dy) l.el.style.transform = `translate(${l._sx.toFixed(1)}px,${(l._sy + dy).toFixed(1)}px) ` + l._off;
        });
      }
    };

    /* ---- textures ---- */
    ctx.tex = {};
    const mk = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    ctx.tex.glow = mk(128, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); });
    ctx.tex.sign = s => mk(128, (g, n) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, n, n); g.beginPath(); g.arc(n / 2, n / 2, n * 0.42, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); g.fillStyle = '#222'; g.font = `900 ${n * 0.7}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, n / 2, n / 2 + n * 0.04); });
    ctx.tex.plus = ctx.tex.sign('+'); ctx.tex.minus = ctx.tex.sign('−');

    /* 3D 文字牌：常驻场景里的标注 */
    ctx.textSprite = function (text, o) {
      o = o || {};
      const c = document.createElement('canvas'), g = c.getContext('2d'), fs = 64;
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: o.depthTest !== false }));
      sp.setText = function (s, col, bg) {
        g.font = `800 ${fs}px "Libre Franklin","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif`;
        const w = Math.ceil(g.measureText(s).width) + 40; c.width = w; c.height = fs + 36;
        g.font = `800 ${fs}px "Libre Franklin","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif`;
        if (bg || o.bg) { g.fillStyle = bg || o.bg; const r = 22; g.beginPath(); g.roundRect(0, 0, w, c.height, r); g.fill(); }
        g.fillStyle = col || o.color || '#111'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(s, w / 2, c.height / 2 + 3);
        t.needsUpdate = true; const h = o.h || 0.6; sp.scale.set(h * w / c.height, h, 1);
      };
      sp.setText(text); return sp;
    };
    ctx.render = function () { camera.updateMatrixWorld(); ctx.placeLabels(); renderer.render(scene, camera); };   // 先更新相机矩阵，标签才不会比画面慢一帧
    ctx.setSkin = function (name) {
      const s = SKINS[name]; ctx.skin = name;
      scene.background = new THREE.Color(s.bg);
      scene.fog = s.fog ? new THREE.Fog(s.fog, 30, 90) : null;
      hemi.intensity = s.amb; dir.intensity = s.dir;
      host.dataset.skin = name;
    };
    return ctx;
  };

  /* ---- 电路小零件：灯泡、电阻（两章共用） ---- */
  E.makeLamp = function (ctx) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.32, 20), new THREE.MeshStandardMaterial({ color: 0x9a9da5, roughness: 0.35, metalness: 0.8 })); base.position.y = 0.26; g.add(base);
    const glassM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35, emissive: 0xffc83a, emissiveIntensity: 0 });
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 20), glassM); glass.position.y = 0.82; g.add(glass);
    const filM = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
    const fil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 24, Math.PI), filM); fil.position.y = 0.78; g.add(fil);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctx.tex.glow, color: 0xffc83a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.position.y = 0.82; g.add(halo);
    g.setGlow = function (k) { k = Math.max(0, Math.min(1, k)); glassM.emissiveIntensity = 1.6 * k; glassM.opacity = 0.35 + 0.5 * k; filM.color.setHSL(0.11, 1, 0.2 + 0.6 * k); halo.material.opacity = k; halo.scale.setScalar(0.8 + 2.6 * k); };
    g.setGlow(0); return g;
  };
  E.makeResistor = function () {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0xd8c39a, roughness: 0.6 })); body.rotation.x = Math.PI / 2; g.add(body);
    [[-0.25, 0xd92d20], [-0.1, 0xd92d20], [0.05, 0xe07a1f], [0.28, 0xc9a227]].forEach(([z, c]) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.07, 20), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); b.rotation.x = Math.PI / 2; b.position.z = z; g.add(b); });
    return g;
  };

  /* ---- audio ---- */
  const A = E.audio = { ctx: null, on: false, last: {}, master: null };
  A.enable = function (on) {
    A.on = on;
    if (on && !A.ctx) { try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); A.master = A.ctx.createGain(); A.master.gain.value = 0.5; A.master.connect(A.ctx.destination); } catch (e) { A.on = false; } }
    if (A.ctx && on && A.ctx.state === 'suspended') A.ctx.resume();
  };
  function limit(key, gap) { const t = performance.now(); if (A.last[key] && t - A.last[key] < gap) return false; A.last[key] = t; return true; }
  A.blip = function (freq, dur, type, gain, key, gap, slideTo) {
    if (!A.on || !A.ctx || !limit(key || 'b' + freq, gap == null ? 35 : gap)) return;
    const t = A.ctx.currentTime, o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain || 0.25, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.master); o.start(t); o.stop(t + dur + 0.02);
  };
  A.click = (hi) => A.blip(hi ? 2200 : 1400, 0.045, 'square', 0.12, hi ? 'ch' : 'cl', 28);
  A.chime = () => { A.blip(880, 0.5, 'sine', 0.12, 'chA', 90); A.blip(1320, 0.4, 'sine', 0.07, 'chB', 90); };
  A.pop = () => A.blip(500, 0.12, 'triangle', 0.18, 'pop', 60, 1200);
  A.drop = () => A.blip(900, 0.35, 'sine', 0.12, 'drop', 120, 220);
  A.tick = () => A.blip(3000, 0.02, 'sine', 0.06, 'tick', 40);
  /* 第一人称的连续音：音高随能量 */
  A.hum = null;
  A.setHum = function (on, freq) {
    if (!A.on || !A.ctx) { if (A.hum) { A.hum.g.gain.value = 0; } return; }
    if (!A.hum) { const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'triangle'; g.gain.value = 0; o.connect(g); g.connect(A.master); o.start(); A.hum = { o, g }; }
    A.hum.g.gain.setTargetAtTime(on ? 0.05 : 0, A.ctx.currentTime, 0.08);
    if (freq) A.hum.o.frequency.setTargetAtTime(freq, A.ctx.currentTime, 0.05);
  };
  window.Engine = E;
})();
