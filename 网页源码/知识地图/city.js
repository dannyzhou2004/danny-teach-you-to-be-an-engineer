/* 夜里的城市：一个街区 = 一门课，一章一栋楼。修好一关，那栋楼和周围一片会亮起来。
   const c = City.mount(host, { courses, nodes, games: [编号], color: { c: '#…' }, pick: id => {} });
     c.at(id)            这栋楼顶在屏幕上的位置 { x, y, ok }
     c.fly({ ids, k, all, free })   镜头飞过去：看几栋楼 / 一个街区 / 全城；free = 画面里没被挡住的部分 [左, 上, 右, 下]，0–1
     c.power({ 编号: true })        哪几处修好了（直接亮）
     c.wave(id)          从这栋楼往外一圈圈亮起来
     c.target(id)        光柱照着它：下一处要修的
     c.mark({ on, lit, near, dim }) / c.links([[甲, 乙, 颜色]])   高亮几栋楼 / 拉几条发光的线
     c.only(k)           只留一个街区，别的沉到地下；null = 全城都在
     c.gap               相邻两栋楼在屏幕上隔多少像素（放大了多少）
     pick(编号, 街区)、hover(街区)   点到、指到的是哪栋楼、哪个街区
     c.tick = f          每帧调用一次，用来摆文字 */
window.City = (function () {
  'use strict';
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sd = 11; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
  const SLOT = [[-17.5, -10, 5], [17, -11.5, 5], [-17.5, 13, 4], [17, 14, 5], [51, -11, 5], [51, 14, 5], [-52, -10, 5], [-52, 13, 5]], DX = 5.6, DZ = 5.2, REACH = 11.5;

  const ALONE = { c1: 1, a11: 1 };      /* 路灯、广播塔自己立在地上；别的地标放在楼顶 */

  function mount(host, o) {
    const ren = new T.WebGLRenderer({ antialias: true, alpha: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); host.prepend(ren.domElement); ren.domElement.className = 'sky';
    const S = new T.Scene(); S.fog = new T.Fog(0x0b1424, 70, 150); const cam = new T.PerspectiveCamera(32, 1, 1, 400), place = {}, ids = [];
    /* 街区按顺序占一块地：先是中间四块，再往右、往左扩 */
    const ZONE = {}; Object.keys(o.nodes).slice(0, SLOT.length).forEach((k, i) => { const [x, z, n] = SLOT[i]; ZONE[k] = { x, z, n }; }); const many = Object.keys(ZONE).length, EAST = many > 4 ? 71 : 36, WEST = many > 6 ? -71 : -36, LOOK = [{ x: WEST + 5, z: -20 }, { x: EAST - 5, z: 23 }];

    /* ---------- 楼的位置：一条街来回拐，章节顺着街走 ---------- */
    for (const k in ZONE) { const Z = ZONE[k], rows = Math.ceil(o.nodes[k].length / Z.n); o.nodes[k].forEach(([n], i) => { const r = Math.floor(i / Z.n), c = r % 2 ? Z.n - 1 - i % Z.n : i % Z.n; place[k + n] = { id: k + n, k, x: Z.x + (c - (Z.n - 1) / 2) * DX, z: Z.z + (r - (rows - 1) / 2) * DZ, h: n === 'X' ? 4.4 : 1.7 + rnd() * 1.7, w: n === 'X' ? 2.9 : 2.1 + rnd() * 0.6,      /* X：街区大关，高一些 */ game: o.games.includes(k + n) }; ids.push(k + n); }); }
    const near = (x, z, d) => ids.some(i => Math.hypot(place[i].x - x, place[i].z - z) < d), onRoad = (x, z) => Math.abs(x) < 2.6 || Math.abs(z - 1.6) < 1.8;

    /* ---------- 楼：全部是同一个方块，窗户在着色器里画 ---------- */
    const B = ids.filter(i => !place[i].game || !ALONE[i]).map(i => { const p = place[i]; return { x: p.x, z: p.z, w: p.w, d: p.w * (0.85 + rnd() * 0.3), h: p.h, id: i, k: p.k }; });
    for (let x = WEST; x <= EAST; x += 1.9) for (let z = -25; z <= 27; z += 1.9) { const a = x + (rnd() - 0.5) * 0.7, b = z + (rnd() - 0.5) * 0.7; if (near(a, b, 2.6) || onRoad(a, b) || rnd() < 0.24) continue; const edge = clamp((Math.hypot((a - (EAST + WEST) / 2) / ((EAST - WEST) / 2 + 1), b / 27) - 0.7) * 2, 0, 1); B.push({ x: a, z: b, w: 0.9 + rnd() * 0.6, d: 0.9 + rnd() * 0.6, h: 0.4 + rnd() * 1.5 + edge * rnd() * 2 }); }
    const box = new T.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0); const n = B.length, lit = new Float32Array(n), up = new Float32Array(n).fill(1), upTo = new Float32Array(n).fill(1), goal = new Float32Array(n), size = new Float32Array(n * 3), tint = new Float32Array(n * 4);
    const mat = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, far: { value: 96 } },
      vertexShader: 'attribute float lit;attribute float up;attribute vec3 size;attribute vec4 tint;varying vec3 P,N,Z;varying float L,D;varying vec4 C;void main(){vec3 q=vec3(position.x,up<.01?-1.:position.y*up,position.z);P=q*size;N=normal;Z=size;L=lit;C=tint;vec4 m=modelViewMatrix*instanceMatrix*vec4(q,1.);D=-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader: `varying vec3 P,N,Z;varying float L,D;varying vec4 C;uniform float t,far;
        float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
        void main(){vec3 base=mix(vec3(.10,.15,.25),vec3(.15,.2,.32),clamp(N.x*.5+.5,0.,1.))*(N.y>.5?1.25:1.);vec3 c=base+vec3(.10,.07,.03)*L*(1.-P.y/8.);
          if(N.y>.5){float e=min(min(Z.x*.5-abs(P.x),Z.z*.5-abs(P.z)),.2);c=mix(c,C.rgb*(.55+L*.7),C.a*smoothstep(.17,.06,e));}
          else{float u=abs(N.x)>.5?P.z:P.x;vec2 g=vec2(u*2.6+9.,P.y*2.4),q=fract(g),id=floor(g);float w=step(.24,q.x)*step(q.x,.76)*step(.3,q.y)*step(q.y,.78)*step(.15,P.y)*step(P.y,Z.y-.12);
            float r=h(id+Z.xz*31.),on=step(r,.12)*.22+L*step(r,.74);on*=.9+.1*sin(t*2.+r*40.);c=mix(c,mix(vec3(1.,.74,.36),vec3(1.,.9,.68),fract(r*7.)),w*on);}
          float f=smoothstep(far*.95,far*2.1,D);gl_FragColor=vec4(mix(c,vec3(.043,.078,.14),f),1.);}` });
    const mesh = new T.InstancedMesh(box, mat, n), M = new T.Matrix4(); B.forEach((b, i) => { M.makeScale(b.w, b.h, b.d).setPosition(b.x, 0, b.z); mesh.setMatrixAt(i, M); size.set([b.w, b.h, b.d], i * 3); const c = new T.Color(b.k ? o.color[b.k] : '#33445e'); tint.set([c.r, c.g, c.b, b.k ? 1 : 0], i * 4); });
    box.setAttribute('lit', new T.InstancedBufferAttribute(lit, 1)); box.setAttribute('up', new T.InstancedBufferAttribute(up, 1)); box.setAttribute('size', new T.InstancedBufferAttribute(size, 3)); box.setAttribute('tint', new T.InstancedBufferAttribute(tint, 4)); mesh.frustumCulled = false; S.add(mesh);

    /* ---------- 地面、街道 ---------- */
    const flat = (w, d, c, y, op) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ color: c, transparent: op != null, opacity: op == null ? 1 : op, depthWrite: op == null })); m.rotation.x = -Math.PI / 2; m.position.y = y; S.add(m); return m; };
    flat(400, 400, 0x0d1829, 0); const avenue = flat(3.4, 58, 0x16253b, 0.01), street = flat(EAST - WEST + 6, 2.4, 0x16253b, 0.012); street.position.set((EAST + WEST) / 2, 0.012, 1.6);
    const roads = {}, cars = [], own = { all: [avenue, street] }; Object.keys(ZONE).forEach(k => { own[k] = []; });
    for (const k in ZONE) {
      const P = o.nodes[k].map(([m]) => V(place[k + m].x, 0.05, place[k + m].z + 1.75)), col = new T.Color(o.color[k]), g = roads[k] = { P, m: new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5 }) };
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = a.distanceTo(b), m = new T.Mesh(new T.PlaneGeometry(L + 0.34, 0.34), g.m); m.rotation.set(-Math.PI / 2, 0, Math.atan2(-(b.z - a.z), b.x - a.x)); m.position.copy(a).add(b).multiplyScalar(0.5); S.add(m); own[k].push(m); }
      for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: col.clone().lerp(new T.Color('#fff'), 0.55) })); S.add(m); own[k].push(m); cars.push({ m, P, u: i / 4 * (P.length - 1) }); }
    }

    /* ---------- 光：圆形光晕贴图，暖色 ---------- */
    const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
    const add = (c, op) => new T.MeshBasicMaterial({ map: glowT, color: c, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false });
    const halo = (c, s) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); m.scale.setScalar(s); S.add(m); return m; };
    const std = c => new T.MeshBasicMaterial({ color: c });

    /* ---------- 地标：路灯、广播塔立在地上，其余放在楼顶（手电筒、小夜灯、招牌、对讲机、收音机天线） ---------- */
    const BIG = 1.75, G = {}; o.games.forEach(id => {
      const p = place[id]; if (!p) return; const g = new T.Group(); g.position.set(p.x, 0, p.z); S.add(g); if (ALONE[id]) g.scale.setScalar(BIG); const put = (geo, m, x, y, z) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; }, steel = std(0x5a6f8c), bulb = std(0x2b3a50); let top = 5;
      if (id === 'c1') { put(new T.CylinderGeometry(0.16, 0.24, 5.6, 10), steel, 0, 2.8, 0); put(new T.CylinderGeometry(0.7, 0.9, 0.35, 16), steel, 0, 0.18, 0); const a = put(new T.CylinderGeometry(0.11, 0.11, 1.8, 8), steel, 0.8, 5.55, 0); a.rotation.z = Math.PI / 2; put(new T.ConeGeometry(0.85, 0.6, 18, 1, true), steel, 1.65, 5.45, 0); put(new T.SphereGeometry(0.46, 18, 12), bulb, 1.65, 5.1, 0); top = 5.2; }
      else if (id === 'a11') { [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, z]) => { const l = put(new T.CylinderGeometry(0.07, 0.1, 5, 6), steel, x * 0.7, 2.5, z * 0.7); l.rotation.set(-z * 0.13, 0, x * 0.13); }); [1.3, 2.7, 4].forEach(y => put(new T.BoxGeometry(1.15 - y * 0.08, 0.08, 1.15 - y * 0.08), steel, 0, y, 0)); [0, 2.1, 4.2].forEach(a => { const c = put(new T.ConeGeometry(0.7, 1.1, 18, 1, true), bulb, Math.sin(a) * 0.7, 5.3, Math.cos(a) * 0.7); c.material.side = T.DoubleSide; c.rotation.set(-Math.PI / 2, 0, 0); c.rotation.order = 'YXZ'; c.rotation.y = a; }); top = 5.4; }
      else if (id === 'c2') { const t = new T.Group(); t.position.set(0, p.h + 0.75, 0); t.rotation.z = -0.95; g.add(t); [[new T.CylinderGeometry(0.34, 0.34, 1.7, 16), steel, -0.3], [new T.CylinderGeometry(0.66, 0.36, 0.6, 18), steel, 0.85], [new T.CylinderGeometry(0.58, 0.58, 0.12, 18), bulb, 1.2]].forEach(([a, m, y]) => { const q = new T.Mesh(a, m); q.position.y = y; t.add(q); }); top = p.h + 1.5; }
      else if (id === 'c3') { put(new T.CylinderGeometry(0.5, 0.6, 0.3, 18), steel, 0, p.h + 0.15, 0); put(new T.SphereGeometry(0.85, 20, 14), bulb, 0, p.h + 1.05, 0); top = p.h + 1.2; }
      else if (id === 'c4') { [-0.8, 0.8].forEach(x => put(new T.CylinderGeometry(0.06, 0.06, 1, 6), steel, x, p.h + 0.5, 0)); put(new T.BoxGeometry(2.7, 1.3, 0.16), steel, 0, p.h + 1.5, 0); put(new T.BoxGeometry(2.35, 0.95, 0.2), bulb, 0, p.h + 1.5, 0.02); top = p.h + 1.6; }
      else if (id === 'c6') { [0, 1, 2].forEach(i => put(new T.BoxGeometry(0.55, 0.3 * (i + 1), 1.1), steel, -0.75 + i * 0.55, p.h + 0.15 * (i + 1), 0)); put(new T.CylinderGeometry(0.05, 0.05, 1.7, 6), steel, 0.75, p.h + 0.85, 0); put(new T.SphereGeometry(0.42, 16, 12), bulb, 0.75, p.h + 1.8, 0); top = p.h + 1.8; }
      else if (id === 'c7') { put(new T.CylinderGeometry(0.08, 0.08, 0.6, 8), steel, 0, p.h + 0.3, 0); put(new T.BoxGeometry(0.8, 2, 0.6), steel, 0, p.h + 1.9, 0); [1.3, 1.9, 2.5].forEach(y => { put(new T.CylinderGeometry(0.24, 0.24, 0.1, 16), bulb, 0, p.h + y, 0.32).rotation.x = Math.PI / 2; }); top = p.h + 0.2; }
      else if (id === 'c8') { [-1.1, 1.1].forEach(x => put(new T.CylinderGeometry(0.06, 0.06, 2.8, 6), steel, x, p.h + 1.4, 0)); [-0.85, -0.5, -0.17, 0.17, 0.5, 0.85].forEach(x => put(new T.SphereGeometry(0.19, 12, 9), bulb, x, p.h + 2 + 0.7 * x * x, 0)); top = p.h + 0.2; }
      else if (id === 'c9') { const m = put(new T.CylinderGeometry(0.62, 0.62, 1.5, 20), steel, 0.1, p.h + 0.85, 0); m.rotation.z = Math.PI / 2; put(new T.CylinderGeometry(0.14, 0.14, 0.5, 10), steel, 1.05, p.h + 0.85, 0).rotation.z = Math.PI / 2; put(new T.BoxGeometry(1.3, 0.25, 1), steel, 0.1, p.h + 0.12, 0); put(new T.BoxGeometry(0.6, 0.4, 0.5), bulb, 0.1, p.h + 1.6, 0); top = p.h + 0.2; }
      else if (id === 'c10') { put(new T.BoxGeometry(2.1, 1.4, 0.7), steel, 0, p.h + 1.3, 0); put(new T.CylinderGeometry(0.36, 0.36, 0.1, 18), bulb, -0.45, p.h + 1.3, 0.38).rotation.x = Math.PI / 2; put(new T.BoxGeometry(0.7, 0.24, 0.08), bulb, 0.5, p.h + 1.6, 0.37); put(new T.CylinderGeometry(0.035, 0.035, 1.6, 6), steel, 0.75, p.h + 2.7, 0).rotation.z = -0.35; top = p.h + 0.2; }
      else if (id === 'c11') { [0, 1, 2].forEach(i => { put(new T.BoxGeometry(1.7, 0.16, 1.2), steel, 0, p.h + 0.7 * i + 0.1, 0); put(new T.BoxGeometry(1.3, 0.4, 0.9), bulb, 0, p.h + 0.7 * i + 0.42, 0); }); put(new T.BoxGeometry(1.7, 0.16, 1.2), steel, 0, p.h + 2.2, 0); top = p.h + 0.2; }
      else if (id === 'c12') { put(new T.CylinderGeometry(0.34, 0.62, 2.3, 16), steel, 0, p.h + 1.15, 0); put(new T.CylinderGeometry(0.4, 0.4, 0.55, 16), bulb, 0, p.h + 2.58, 0); put(new T.ConeGeometry(0.56, 0.5, 16), steel, 0, p.h + 3.1, 0); top = p.h + 0.2; }
      else if (id === 'c13') { put(new T.CylinderGeometry(0.06, 0.06, 2.4, 8), steel, 0, p.h + 1.2, 0); [-1, 1].forEach(s => { put(new T.CylinderGeometry(0.5, 0.14, 0.75, 16), bulb, s * 0.5, p.h + 2.2, 0).rotation.z = -s * Math.PI / 2; }); top = p.h + 0.2; }
      else if (id === 'a14') { put(new T.BoxGeometry(1.5, 2.3, 1), steel, 0, p.h + 1.15, 0); put(new T.CylinderGeometry(0.55, 0.55, 0.12, 22), bulb, 0, p.h + 0.85, 0.52).rotation.x = Math.PI / 2; put(new T.CylinderGeometry(0.26, 0.26, 0.12, 18), bulb, 0, p.h + 1.8, 0.52).rotation.x = Math.PI / 2; top = p.h + 0.2; }
      else if (id === 'a16') { [[0.68, 0.75], [0.5, 1.6]].forEach(([r, y]) => { put(new T.CylinderGeometry(r, r, 0.35, 22), steel, 0, p.h + y, 0).rotation.x = Math.PI / 2; }); put(new T.CylinderGeometry(0.26, 0.26, 0.1, 18), bulb, 0, p.h + 1.2, 0.2).rotation.x = Math.PI / 2; put(new T.BoxGeometry(0.2, 1.5, 0.14), steel, 0, p.h + 2.7, 0); put(new T.BoxGeometry(0.44, 0.5, 0.2), bulb, 0, p.h + 3.55, 0); top = p.h + 0.2; }
      else if (id === 'a17') { [-1, 1].forEach(x => put(new T.BoxGeometry(0.14, 1, 0.14), steel, x, p.h + 0.5, 0)); put(new T.BoxGeometry(3, 1.9, 0.18), steel, 0, p.h + 1.9, 0); [-0.93, 0, 0.93].forEach(x => put(new T.BoxGeometry(0.55, 1.5, 0.1), bulb, x, p.h + 1.9, 0.1)); top = p.h + 0.2; }
      else if (id === 'a18') { put(new T.BoxGeometry(2.3, 1.5, 0.9), steel, 0, p.h + 0.8, 0); [[-0.75, 0.55, 0.5, 0.1], [-0.5, 0.85, 0.1, 0.68], [-0.25, 1.15, 0.5, 0.1], [0, 0.85, 0.1, 0.68], [0.25, 0.55, 0.5, 0.1]].forEach(([x, y, a, b]) => put(new T.BoxGeometry(a, b, 0.08), bulb, x, p.h + y, 0.47)); [0.5, 1.1].forEach(y => put(new T.CylinderGeometry(0.16, 0.16, 0.12, 14), bulb, 0.85, p.h + y, 0.47).rotation.x = Math.PI / 2); top = p.h + 0.2; }
      else if (id === 'a19') { put(new T.BoxGeometry(1.8, 0.7, 1.2), steel, 0, p.h + 0.35, 0); put(new T.BoxGeometry(1.2, 0.36, 0.1), bulb, 0, p.h + 0.38, 0.61); put(new T.CylinderGeometry(0.12, 0.12, 0.4, 8), steel, 0, p.h + 0.9, 0); put(new T.CylinderGeometry(1.25, 0.8, 0.35, 24), steel, 0, p.h + 1.25, 0); [[-0.4, 0], [0.35, 0.15], [0, -0.35]].forEach(([x, z]) => put(new T.SphereGeometry(0.36, 14, 10), bulb, x, p.h + 1.65, z)); top = p.h + 0.2; }
      else if (id === 'aX') { [-1.05, 1.05].forEach(x => { put(new T.BoxGeometry(0.95, 2.4, 0.9), steel, x, p.h + 1.2, 0); [[0.36, 0.75], [0.22, 1.75]].forEach(([r, y]) => { put(new T.CylinderGeometry(r, r, 0.1, 20), bulb, x, p.h + y, 0.47).rotation.x = Math.PI / 2; }); }); put(new T.BoxGeometry(1.1, 1.1, 0.8), steel, 0, p.h + 0.55, 0); put(new T.BoxGeometry(0.8, 0.3, 0.1), bulb, 0, p.h + 0.75, 0.4); put(new T.TorusGeometry(0.55, 0.06, 8, 20, Math.PI), steel, 0, p.h + 2.4, 0); top = p.h + 0.2; }
      else if (id === 'cX') { put(new T.BoxGeometry(1.7, 1.5, 1.7), steel, 0, p.h + 0.75, 0); [0.4, 0.8, 1.2].forEach(y => put(new T.BoxGeometry(1.76, 0.2, 1.76), bulb, 0, p.h + y, 0)); put(new T.CylinderGeometry(0.05, 0.05, 1.4, 6), steel, 0, p.h + 2.2, 0); put(new T.SphereGeometry(0.24, 12, 9), bulb, 0, p.h + 3, 0); top = p.h + 0.2; }
      else if (id === 'a1') { [-0.75, 0.75].forEach(x => { put(new T.TorusGeometry(0.6, 0.07, 8, 24), steel, x, p.h + 0.67, 0); }); [[-0.35, 1.25, 1, 0.5], [0.35, 1.2, 1.1, -0.55], [0, 1.55, 1, Math.PI / 2]].forEach(([x, y, l, a]) => { put(new T.CylinderGeometry(0.05, 0.05, l, 6), steel, x, p.h + y, 0).rotation.z = a; }); put(new T.SphereGeometry(0.28, 14, 10), bulb, -1.05, p.h + 1.6, 0); top = p.h + 0.2; }
      else if (id === 'a2') { [-0.9, 0.9].forEach(x => { put(new T.BoxGeometry(0.1, 1.5, 0.1), steel, x, p.h + 0.75, 0); put(new T.BoxGeometry(0.16, 0.1, 0.9), steel, x, p.h + 0.05, 0); }); put(new T.BoxGeometry(2.3, 0.42, 0.12), steel, 0, p.h + 1.15, 0); [-0.75, 0, 0.75].forEach(x => put(new T.SphereGeometry(0.25, 14, 10), bulb, x, p.h + 1.65, 0)); top = p.h + 0.2; }
      else if (id === 'a3') { put(new T.BoxGeometry(2.1, 1.5, 1.2), steel, 0, p.h + 0.75, 0); put(new T.CylinderGeometry(0.05, 1.5, 0.6, 4), steel, 0, p.h + 1.8, 0).rotation.y = Math.PI / 4; put(new T.BoxGeometry(1.4, 1, 0.08), bulb, 0, p.h + 0.55, 0.62); top = p.h + 0.2; }
      else if (id === 'a4') { put(new T.TorusGeometry(0.7, 0.2, 10, 24, Math.PI * 1.25), steel, 0, p.h + 1.5, 0).rotation.z = -0.4; put(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), steel, 0, p.h + 0.3, 0); put(new T.SphereGeometry(0.34, 16, 12), bulb, -0.35, p.h + 0.85, 0); top = p.h + 0.2; }
      else if (id === 'a5') { put(new T.CylinderGeometry(0.07, 0.07, 1.6, 8), steel, 0, p.h + 0.8, 0); put(new T.CylinderGeometry(0.75, 0.16, 1.3, 18), steel, 0.25, p.h + 1.8, 0).rotation.z = -Math.PI / 2; put(new T.CylinderGeometry(0.62, 0.62, 0.08, 18), bulb, 0.93, p.h + 1.8, 0).rotation.z = Math.PI / 2; top = p.h + 0.2; }
      else if (id === 'a6') { put(new T.BoxGeometry(1.5, 1.4, 0.8), steel, 0, p.h + 0.7, 0); put(new T.CylinderGeometry(0.75, 0.75, 0.8, 22, 1, false, 0, Math.PI), steel, 0, p.h + 1.4, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2); put(new T.TorusGeometry(0.6, 0.09, 8, 22, Math.PI), bulb, 0, p.h + 1.4, 0.42); put(new T.BoxGeometry(1.1, 0.5, 0.08), bulb, 0, p.h + 0.7, 0.42); top = p.h + 0.2; }
      else if (id === 'a7') { put(new T.CylinderGeometry(0.6, 0.7, 0.16, 18), steel, 0, p.h + 0.08, 0); put(new T.CylinderGeometry(0.06, 0.06, 1.9, 8), steel, 0, p.h + 1, 0); put(new T.CylinderGeometry(0.24, 0.16, 0.7, 14), steel, 0, p.h + 2.1, 0); put(new T.SphereGeometry(0.42, 18, 12), bulb, 0, p.h + 2.65, 0); top = p.h + 0.2; }
      else if (id === 'a8') { [-1, 1].forEach(x => put(new T.CylinderGeometry(0.06, 0.06, 2.6, 6), steel, x, p.h + 1.3, 0)); [[0.95, 2.3], [1.95, 1.5]].forEach(([y, w]) => { put(new T.BoxGeometry(w + 0.3, 0.8, 0.16), steel, 0, p.h + y, 0); put(new T.BoxGeometry(w, 0.5, 0.2), bulb, 0, p.h + y, 0.02); }); top = p.h + 0.2; }
      else if (id === 'a9') { put(new T.BoxGeometry(2.4, 1.4, 0.6), steel, 0, p.h + 0.7, 0); [-0.6, 0.6].forEach(x => { put(new T.TorusGeometry(0.34, 0.1, 8, 20), bulb, x, p.h + 0.75, 0.32); }); put(new T.BoxGeometry(0.7, 0.16, 0.08), bulb, 0, p.h + 1.18, 0.32); put(new T.TorusGeometry(0.7, 0.06, 6, 18, Math.PI), steel, 0, p.h + 1.4, 0); top = p.h + 0.2; }
      else if (id === 'a10') { put(new T.BoxGeometry(1.3, 2.1, 1), steel, 0, p.h + 1.05, 0); put(new T.CylinderGeometry(0.46, 0.46, 0.1, 20), bulb, 0, p.h + 0.75, 0.52).rotation.x = Math.PI / 2; put(new T.CylinderGeometry(0.24, 0.24, 0.1, 16), bulb, 0, p.h + 1.6, 0.52).rotation.x = Math.PI / 2; top = p.h + 0.2; }
      else if (id === 'a12') { put(new T.BoxGeometry(1.3, 2.2, 0.35), steel, 0, p.h + 1.1, 0); [1.35, 1.6, 1.85].forEach(y => put(new T.BoxGeometry(0.85, 0.09, 0.08), bulb, 0, p.h + y, 0.19)); put(new T.CylinderGeometry(0.27, 0.27, 0.12, 18), bulb, 0, p.h + 0.65, 0.2).rotation.x = Math.PI / 2; top = p.h + 0.2; }
      else if (id === 'a13') { put(new T.CylinderGeometry(0.08, 0.14, 2.8, 8), steel, 0, p.h + 1.4, 0); put(new T.CylinderGeometry(0.06, 0.06, 2, 6), steel, 0, p.h + 2.7, 0).rotation.z = Math.PI / 2; [-1, 1].forEach(x => { put(new T.ConeGeometry(0.28, 0.22, 16, 1, true), steel, x, p.h + 2.85, 0); put(new T.SphereGeometry(0.38, 16, 12), bulb, x, p.h + 2.45, 0); }); top = p.h + 0.2; }
      else if (id === 'c5') { put(new T.BoxGeometry(1.2, 1.9, 0.6), steel, 0, p.h + 0.95, 0); put(new T.CylinderGeometry(0.4, 0.4, 0.12, 18), bulb, 0, p.h + 1.35, 0.32).rotation.x = Math.PI / 2; [0.35, 0.6].forEach(y => put(new T.BoxGeometry(0.7, 0.1, 0.08), bulb, 0, p.h + y, 0.32)); top = p.h + 1.4; }
      else { put(new T.CylinderGeometry(0.06, 0.1, 3.4, 6), steel, 0, p.h + 1.6, 0); put(new T.SphereGeometry(0.26, 12, 8), bulb, 0, p.h + 3.3, 0); [0.9, 1.7].forEach(y => put(new T.BoxGeometry(1.3 - y * 0.35, 0.07, 0.07), steel, 0, p.h + y + 0.7, 0)); top = p.h + 3.3; }
      if (ALONE[id]) top *= BIG; const lamp = halo('#ffc861', 13); lamp.position.set(p.x + (id === 'c1' ? 1.65 * BIG : 0), top, p.z); const pool = new T.Mesh(new T.PlaneGeometry(1, 1), add('#ffb84d', 0)); pool.rotation.x = -Math.PI / 2; pool.scale.setScalar(REACH * 2.1); pool.position.set(p.x, 0.04, p.z); S.add(pool); own[p.k].push(g, lamp, pool);
      G[id] = { p, top, bulb, lamp, pool, on: 0, want: 0 }; p.h = top + 0.6;
    });

    /* ---------- 光柱、地上扩散的圈、火花：下一处要修的 ---------- */
    const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform float k;void main(){gl_FragColor=vec4(1.,.78,.35,pow(1.-y,1.6)*.42*k);}' });
    const beam = new T.Mesh(new T.CylinderGeometry(3.4, 3.2, 26, 28, 1, true), beamM); beam.position.y = 13; S.add(beam);
    const rings = [0, 1, 2].map(() => { const m = new T.Mesh(new T.RingGeometry(0.93, 1, 56), new T.MeshBasicMaterial({ color: 0xffcf6e, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.07; S.add(m); return m; });
    const sparks = Array.from({ length: 26 }, () => { const m = halo('#ffe3a0', 0.5); m.v = V(0, 0, 0); m.life = 0; return m; }); let aim = null, nextSpark = 1, shock = null;

    /* ---------- 连线 ---------- */
    let arcs = []; function links(L) { arcs.forEach(a => { S.remove(a.m); a.m.geometry.dispose(); a.d.forEach(q => S.remove(q)); }); arcs = L.map(([a, b, c, soft]) => { const p = place[a], q = place[b], d = Math.hypot(p.x - q.x, p.z - q.z), A = V(p.x, p.h + 0.3, p.z), Z = V(q.x, q.h + 0.3, q.z), cv = new T.QuadraticBezierCurve3(A, A.clone().add(Z).multiplyScalar(0.5).setY(Math.max(p.h, q.h) + 1.5 + d * 0.22), Z), m = new T.Mesh(new T.TubeGeometry(cv, 32, soft ? 0.05 : 0.09, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: soft ? 0.4 : 0.8 })); S.add(m); return { m, cv, d: [0, 0.5].map(u => { const s = halo(c, soft ? 0.7 : 1.3); s.material.opacity = 1; s.u = u; return s; }), v: 0.5 / Math.max(6, d) * 14 }; }); }

    /* ---------- 哪里亮、亮多少 ---------- */
    let fixed = {}, marks = null; const push = () => { const src = Object.keys(fixed).filter(i => fixed[i] && G[i]).map(i => G[i].p); B.forEach((b, i) => { let v = 0; src.forEach(p => { v = Math.max(v, clamp(1.25 - Math.hypot(p.x - b.x, p.z - b.z) / REACH, 0, 1)); }); if (marks && b.id) v = marks.has(b.id) ? 1 : marks.dim ? 0 : v; goal[i] = v; }); };
    function power(w) { fixed = { ...w }; for (const i in G) { G[i].want = fixed[i] ? 1 : 0; } push(); }
    function wave(id) { const p = place[id]; fixed[id] = true; if (G[id]) G[id].want = 1; shock = { p, t: 0 }; B.forEach(b => { b.wait = Math.hypot(p.x - b.x, p.z - b.z) / 7; }); push(); }

    /* ---------- 街区：这一点在哪个街区；只留一个 ---------- */
    const rowsOf = k => Math.ceil(o.nodes[k].length / ZONE[k].n), inZone = (x, z, more = 1.6) => Object.keys(ZONE).find(k => Math.abs(x - ZONE[k].x) < ZONE[k].n * DX / 2 + more && Math.abs(z - ZONE[k].z) < rowsOf(k) * DZ / 2 + more);
    B.forEach(b => { b.zone = b.k || inZone(b.x, b.z); }); let sole = null;
    function only(k) { sole = k && ZONE[k] ? k : null; B.forEach((b, i) => { upTo[i] = !sole || b.zone === sole ? 1 : 0; }); for (const j in own) own[j].forEach(m => { m.visible = !sole || j === sole; }); }
    const ray = V(0, 0, 0), spot = e => { const r = cv.getBoundingClientRect(); ray.set((e.clientX - r.left) / w * 2 - 1, 1 - (e.clientY - r.top) / h * 2, 0.5).unproject(cam).sub(cam.position); if (ray.y > -0.01) return null; const s = -cam.position.y / ray.y; return [cam.position.x + ray.x * s, cam.position.z + ray.z * s]; }, ground = e => { const g = spot(e), k = g && inZone(g[0], g[1], 3); return !sole || k === sole ? k || null : null; };

    /* ---------- 镜头 ---------- */
    const C = { x: 0, z: 2, d: 96, yaw: 0, el: 0.72 }, W = { ...C }; let free = [0, 0, 1, 1], freeNow = [0, 0, 1, 1], w = 1, h = 1, speed = 1.7;
    function fly(q) {
      free = q.free || [0, 0, 1, 1]; const L = q.ids && q.ids.length ? q.ids.map(i => place[i]) : q.k ? ids.filter(i => place[i].k === q.k).map(i => place[i]) : LOOK;
      const x0 = Math.min(...L.map(p => p.x)), x1 = Math.max(...L.map(p => p.x)), z0 = Math.min(...L.map(p => p.z)), z1 = Math.max(...L.map(p => p.z)), fw = w * (free[2] - free[0]), fh = h * (free[3] - free[1]), t = 2 * Math.tan(cam.fov * Math.PI / 360);
      W.x = (x0 + x1) / 2; W.z = (z0 + z1) / 2; W.d = clamp(Math.max((x1 - x0 + (q.pad || 9)) * h / fw / t, ((z1 - z0) * 0.72 + (q.pad || 9)) * h / fh / t), q.min || 26, 190); W.yaw = q.yaw || 0; W.el = q.el || 0.72; speed = q.speed || 1.7; if (q.now) Object.assign(C, W);
    }
    function resize() { w = host.clientWidth || 1; h = host.clientHeight || 1; ren.setSize(w, h, false); cam.aspect = w / h; }
    let ptr = {}, moved = 0; const cv = ren.domElement, pts = () => Object.values(ptr);
    cv.addEventListener('pointerdown', e => { ptr[e.pointerId] = [e.clientX, e.clientY]; moved = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    let over = null; cv.addEventListener('pointerleave', () => { if (over) { over = null; if (o.hover) o.hover(null); } });
    cv.addEventListener('pointermove', e => { const a = ptr[e.pointerId]; if (!a) { const k = ground(e); if (k !== over) { over = k; if (o.hover) o.hover(k); } return; } const old = pts().map(p => [...p]), dx = e.clientX - a[0], dy = e.clientY - a[1]; a[0] = e.clientX; a[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const k = C.d * 2 * Math.tan(cam.fov * Math.PI / 360) / h; if (old.length === 1) { W.x = C.x = clamp(C.x - dx * k, WEST - 2, EAST + 2); W.z = C.z = clamp(C.z - dy * k * 1.35, -28, 32); } else if (old.length === 2) { const n2 = pts(), l = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); W.d = C.d = clamp(C.d * l(old) / (l(n2) || 1), 20, 190); } });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { const one = pts().length === 1; delete ptr[e.pointerId]; if (t === 'pointerup' && one && moved < 8) { const r = cv.getBoundingClientRect(), m = V((e.clientX - r.left) / w * 2 - 1, 1 - (e.clientY - r.top) / h * 2, 0); let best = null, bd = 46; ids.forEach(i => { if (sole && place[i].k !== sole) return; const a = at(i), b = at(i, 0), d = Math.min(Math.hypot(a.x - (e.clientX - r.left), a.y - (e.clientY - r.top)), Math.hypot((a.x + b.x) / 2 - (e.clientX - r.left), (a.y + b.y) / 2 - (e.clientY - r.top))); if (d < bd) { bd = d; best = i; } }); const k = ground(e); if (best || k) o.pick(best, k); } }));
    /* 朝鼠标指的地方放大 */
    cv.addEventListener('wheel', e => { e.preventDefault(); const d = W.d, g = spot(e); W.d = clamp(d * Math.exp(e.deltaY * 0.0012), 20, 190); if (g && W.d < d) { const u = 1 - W.d / d; W.x = clamp(W.x + (g[0] - W.x) * u, WEST - 2, EAST + 2); W.z = clamp(W.z + (g[1] - W.z) * u, -28, 32); } speed = 6; }, { passive: false });
    const tmp = V(0, 0, 0); function at(id, y) { const p = place[id]; tmp.set(p.x, y == null ? p.h + 0.4 : y, p.z).project(cam); return { x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h, ok: tmp.z < 1 }; }
    function zone(k) { const Z = ZONE[k], rows = rowsOf(k); tmp.set(Z.x, 0, Z.z - (rows + 0.35) / 2 * DZ).project(cam); return { x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h }; }

    /* ---------- 每一帧 ---------- */
    let last = 0, time = 0; const api = { at, zone, fly, power, wave, links, target: id => { aim = id; }, mark: m => { marks = m ? Object.assign(new Set([...(m.on || []), ...(m.lit || [])]), { dim: m.dim }) : null; B.forEach(b => { b.wait = 0; }); push(); }, tick: null, only, get gap() { return DX * h / (2 * Math.tan(cam.fov * Math.PI / 360) * C.d); }, get free() { return freeNow; }, get dist() { return C.d; }, place, step };
    function step(dt) {
      time += dt; const a = 1 - Math.exp(-dt * speed); ['x', 'z', 'd', 'yaw', 'el'].forEach(k => { C[k] += (W[k] - C[k]) * a; }); freeNow = freeNow.map((v, i) => v + (free[i] - v) * a);
      const yaw = C.yaw + (calm ? 0 : Math.sin(time * 0.13) * 0.07), el = C.el; cam.position.set(C.x + Math.sin(yaw) * Math.cos(el) * C.d, Math.sin(el) * C.d, C.z + Math.cos(yaw) * Math.cos(el) * C.d); cam.lookAt(C.x, 1.5, C.z); S.fog.near = C.d * 0.9; S.fog.far = C.d * 2.2;
      cam.setViewOffset(w, h, w * (0.5 - (freeNow[0] + freeNow[2]) / 2), h * (0.5 - (freeNow[1] + freeNow[3]) / 2), w, h); cam.updateMatrixWorld();
      mat.uniforms.t.value = time; mat.uniforms.far.value = C.d; let ch = false; B.forEach((b, i) => { if (b.wait > 0) { b.wait -= dt; return; } const d = goal[i] - lit[i]; if (Math.abs(d) > 0.002) { lit[i] += d * Math.min(1, dt * 4); ch = true; } }); if (ch) box.attributes.lit.needsUpdate = true; let mv = false; for (let i = 0; i < n; i++) { const d = upTo[i] - up[i]; if (d) { up[i] = Math.abs(d) < 0.01 ? upTo[i] : up[i] + d * Math.min(1, dt * (calm ? 60 : 5)); mv = true; } } if (mv) box.attributes.up.needsUpdate = true;
      for (const i in G) { const g = G[i]; g.on += (g.want - g.on) * Math.min(1, dt * 3); let v = g.on; if (!g.want && !calm) { const f = Math.sin(time * 3.1 + g.p.x) + Math.sin(time * 7.3); v = f > 1.35 ? 0.5 * Math.random() : 0.04; } g.bulb.color.setRGB(0.17 + v * 0.83, 0.23 + v * 0.62, 0.32 + v * 0.18); g.lamp.material.opacity = v * 0.95; g.pool.material.opacity = v * 0.5; }
      const A = aim && place[aim]; beamM.uniforms.k.value += ((A ? 0.8 + 0.2 * Math.sin(time * 2.4) : 0) - beamM.uniforms.k.value) * Math.min(1, dt * 3); if (A) { beam.position.x = A.x; beam.position.z = A.z; }
      rings.forEach((r, i) => { const u = (time * 0.45 + i / 3) % 1; r.visible = !!A || !!shock; if (shock) { const s = clamp(shock.t * 7 - i * 1.4, 0.01, 60); r.position.set(shock.p.x, 0.07, shock.p.z); r.scale.setScalar(s); r.material.opacity = clamp(1.1 - s / 17, 0, 1); } else if (A) { r.position.set(A.x, 0.07, A.z); r.scale.setScalar(3 + u * 4.5); r.material.opacity = (1 - u) * 0.8; } }); if (shock && (shock.t += dt) > 3) shock = null;
      nextSpark -= dt; if (A && nextSpark < 0 && !calm) { nextSpark = 0.7 + Math.random() * 1.6; const top = G[aim] ? G[aim].top : A.h; sparks.filter(s => s.life <= 0).slice(0, 9).forEach(s => { s.life = 0.5 + Math.random() * 0.5; s.position.set(A.x + (aim === 'c1' ? 1.65 * BIG : 0), top, A.z); s.v.set((Math.random() - 0.5) * 6, 1 + Math.random() * 4, (Math.random() - 0.5) * 6); }); }
      sparks.forEach(s => { if (s.life > 0) { s.life -= dt; s.v.y -= 11 * dt; s.position.addScaledVector(s.v, dt); s.material.opacity = clamp(s.life * 2.5, 0, 1); } else s.material.opacity = 0; });
      cars.forEach(c => { c.u = (c.u + dt * 0.35) % (c.P.length - 1); const i = Math.floor(c.u); c.m.position.lerpVectors(c.P[i], c.P[i + 1], c.u - i); c.m.position.y = 0.16; });
      arcs.forEach(q => q.d.forEach(s => { s.u = (s.u + dt * q.v * 0.35) % 1; q.cv.getPoint(s.u, s.position); }));
      ren.render(S, cam); if (api.tick) api.tick(dt);
    }
    function loop(t) { const dt = Math.min(0.25, (t - last) / 1000 || 0.016); last = t; if (!document.hidden) step(dt); requestAnimationFrame(loop); }
    new ResizeObserver(resize).observe(host); resize(); fly({ now: true }); requestAnimationFrame(loop); return api;
  }
  return { mount };
})();
