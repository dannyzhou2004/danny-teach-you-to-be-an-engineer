/* 实验室视图：把"模电图解实验室"嵌进游戏模电（iframe，全屏浮层）。
   入口：顶栏"实验室"按钮；每章第一步 / 最后一步卡片上的"拖一拖这一章的交互图 →"；地址 #lab、#lab-ch5、#lab-ch2--a2m。
   实验室里点"去 3D 看器件内部"，用 postMessage 通知这里切回对应章节。 */
(function () {
  'use strict';
  var MAP = { 1: 'ch1', 2: 'ch1', 3: 'ch1', 4: 'lab', 5: 'ch2', 6: 'ch2', 7: 'ch3', 8: 'ch4', 9: 'ch5', 10: 'ch6', 11: 'ch7', 12: 'ch7', 13: 'ch8', 14: 'ch9', 15: 'ch10', 16: 'ch2--a2m' };
  var NAMES = { lab: 'Experimentierplatz', ch1: 'Halbleiterbauelemente', ch2: 'Verstärker-Grundschaltungen', ch3: 'Differenzverstärker', ch4: 'Integrierte Operationsverstärker', ch5: 'Frequenzgang', ch6: 'Rückkopplung', ch7: 'Rechenschaltungen und Filter', ch8: 'Oszillatoren und Komparatoren', ch9: 'Leistungsverstärker', ch10: 'Gleichspannungsversorgung' };
  var box, frame, ttl, wasPaused = false, curView = 'lab', openNow = false;
  function build() {
    if (box) return;
    box = document.createElement('div'); box.id = 'labView'; box.hidden = true;
    box.innerHTML = '<div class="lvbar"><button type="button" id="lvBack">← Zurück zur 3D-Ansicht</button><b id="lvTtl">Analog-Elektronik-Labor</b><span class="lvhint">Probier die Schieberegler aus. Im Labor kannst du das Wiedergabetempo separat einstellen.</span></div><iframe id="lvFrame" title="Analog-Elektronik-Labor (interaktive Grafiken)" loading="lazy"></iframe>';
    document.body.appendChild(box);
    frame = box.querySelector('#lvFrame'); ttl = box.querySelector('#lvTtl');
    box.querySelector('#lvBack').addEventListener('click', function () { close(); });
  }
  function norm(v) { return (v || 'lab').split('--')[0]; }
  function open(view) {
    build(); view = view || 'lab'; curView = norm(view);
    var src = 'lab/index.html#' + view;
    if (!openNow) { frame.src = src; } else { try { frame.contentWindow.location.hash = '#' + view; } catch (e) { frame.src = src; } }
    ttl.textContent = 'Analog-Elektronik-Labor · ' + (NAMES[curView] || '');
    box.hidden = false;
    if (!openNow) { var pb = document.getElementById('spdPause'); wasPaused = pb && /Weiter/.test(pb.textContent); if (pb && !wasPaused) pb.click(); }
    openNow = true;
    history.replaceState(null, '', '#lab-' + view);
  }
  function close(keepHash) {
    if (!openNow) return; openNow = false; box.hidden = true; frame.src = 'about:blank';
    var pb = document.getElementById('spdPause'); if (pb && !wasPaused && /Weiter/.test(pb.textContent)) pb.click();
    if (!keepHash) history.replaceState(null, '', '#ch' + (window.__CH || 1));
  }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'coaster-go' && d.ch) { var ch = +d.ch, from = window.__CH; if (from && norm(MAP[from]) === curView) ch = from; close(true); if (location.hash === '#ch' + ch) history.replaceState(null, '', '#ch' + ch); else location.hash = '#ch' + ch; }
    else if (d.type === 'lab-view' && d.view && openNow) { curView = d.view; ttl.textContent = 'Analog-Elektronik-Labor · ' + (NAMES[d.view] || ''); history.replaceState(null, '', '#lab-' + d.view); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openNow) close(); });
  window.LabView = {
    viewFor: function (ch) { return MAP[ch] || null; },
    open: open, close: close, isOpen: function () { return openNow; },
    fromHash: function () { var m = location.hash.match(/^#lab(?:-(.+))?$/); return m ? (m[1] || 'lab') : null; }
  };
  var b = document.getElementById('bLab'); if (b) b.addEventListener('click', function () { open(MAP[window.__CH || 1] || 'lab'); });
  var h = window.LabView.fromHash(); if (h) setTimeout(function () { open(h); }, 0);
})();
