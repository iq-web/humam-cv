/* ==========================================================
   HUMAM CV  |  intro.js
   نفس أنميشن شركة ERASE، بنسخة همام:
   1) المقدمة: HUMAM تنرسم، تنمسح، تنعاد بالحبر، والشاشة تنشك نصين (3 ثواني)
   2) ورقة فوك الواجهة تنمسح بخط متعرج وتكشف الموقع، والماوس يكدر يمسحها قبلها
   تطلع مرة وحدة بكل زيارة. ?nointro يتخطاها.
   ========================================================== */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, body = doc.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loader = doc.getElementById('loader'), paper = doc.getElementById('paper'), hero = doc.getElementById('home');
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ready = false;

  function finishReady() {
    if (ready) return; ready = true;
    body.classList.remove('is-loading'); body.classList.add('ready');
    if (paper && !root.classList.contains('seen')) setTimeout(startErase, 250);
  }

  if (root.classList.contains('seen')) { finishReady(); return; }
  try { sessionStorage.setItem('humam-seen', '1'); } catch (e) { }

  /* ---------- الورقة ---------- */
  var pctx = paper.getContext('2d'), pdone = false, auto = false, lastP = null;
  function dispFont() { return (getComputedStyle(root).getPropertyValue('--f-d') || 'Alexandria').trim(); }
  function drawPaper() {
    var b = hero.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    paper.width = Math.round(b.width * d); paper.height = Math.round(b.height * d);
    var w = paper.width, h = paper.height, c = pctx;
    c.globalCompositeOperation = 'source-over'; c.shadowBlur = 0;
    c.fillStyle = '#EADBCB'; c.fillRect(0, 0, w, h);
    for (var i = 0; i < 2600; i++) {
      c.fillStyle = 'rgba(' + (74 + (i % 40)) + ',21,21,' + (Math.random() * 0.07).toFixed(3) + ')';
      c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    var word = (window.CV_DATA && window.CV_DATA.name) || 'همام';
    var vh = Math.min(h, innerHeight * d); // الجزء اللي يبين بالشاشة
    var size = Math.min(w * 0.62 / Math.max(2, word.length * 0.55), vh * 0.42);
    c.font = '900 ' + size + 'px ' + dispFont();
    var mw = c.measureText(word).width; if (mw > w * 0.8) { size *= w * 0.8 / mw; c.font = '900 ' + size + 'px ' + dispFont(); }
    c.textAlign = 'center'; c.direction = 'rtl'; c.lineJoin = 'round';
    var y = vh * 0.46 + size * 0.3;
    // العربي متصل: نعبّيه بدل الخط الخارجي حتى ما تبين وصلات الحروف
    for (var k = 3; k >= 1; k--) { c.fillStyle = 'rgba(43,12,12,' + (0.06 * (4 - k)) + ')'; c.fillText(word, w / 2 + k * size * 0.014, y + k * size * 0.014); }
    c.fillStyle = 'rgba(74,21,21,.88)'; c.fillText(word, w / 2, y);
    c.font = '500 ' + Math.round(13 * d) + 'px "Space Grotesk", sans-serif'; c.direction = 'ltr';
    c.fillStyle = 'rgba(43,12,12,.55)'; c.fillText('C U R R I C U L U M   V I T A E', w / 2, y + size * 0.32);
  }
  function stroke(x0, y0, x1, y1, r) {
    var c = pctx; c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = '#000'; c.shadowBlur = r * 0.5; c.lineWidth = r * 2; c.strokeStyle = '#000';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }
  function finishPaper() {
    if (pdone) return; pdone = true; paper.classList.add('gone');
    setTimeout(function () { paper.style.display = 'none'; }, 1000);
  }
  function startErase() {
    if (pdone) return;
    if (reduce) { finishPaper(); return; }
    var rows = 5, dur = 1700, t0 = performance.now(), last = null; auto = true;
    (function step(now) {
      var u = Math.min(1, (now - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      var f = e * rows, r = Math.min(rows - 1, Math.floor(f)), v = f - r, w = paper.width, h = paper.height;
      var x = (r % 2 === 0 ? 1 - v : v) * (w * 1.16) - w * 0.08, y = (r + 0.5) / rows * h; // يبدي من اليمين، مثل القراية
      var rad = h / rows * 0.78;
      if (last) stroke(last.x, last.y, x, y, rad); else stroke(x, y, x, y, rad);
      last = { x: x, y: y };
      if (u < 1) requestAnimationFrame(step); else { auto = false; finishPaper(); }
    })(t0);
  }
  hero.addEventListener('pointermove', function (e) {
    if (pdone || auto || e.pointerType !== 'mouse' || !ready) { lastP = null; return; }
    var b = hero.getBoundingClientRect(), s = paper.width / b.width;
    var x = (e.clientX - b.left) * s, y = (e.clientY - b.top) * s, rad = Math.min(paper.width, paper.height) * 0.07;
    if (lastP) stroke(lastP.x, lastP.y, x, y, rad); else stroke(x, y, x, y, rad);
    lastP = { x: x, y: y };
  }, { passive: true });

  /* ---------- المقدمة ---------- */
  var num = loader.querySelector('.loader-num'), bar = loader.querySelector('.ld-bar i');
  var fontsOk = !doc.fonts, loadOk = doc.readyState === 'complete', out = false, HOLD = reduce ? 150 : 2300, t0 = null;
  function go() { if (!loader.classList.contains('go')) { t0 = performance.now(); loader.classList.add('go'); } }
  var fp = doc.fonts && doc.fonts.load ? Promise.all([doc.fonts.load('italic 900 100px Fraunces', 'HUMAM'), doc.fonts.ready]) : Promise.resolve();
  fp.then(function () { fontsOk = true; drawPaper(); go(); }, function () { fontsOk = true; drawPaper(); go(); });
  drawPaper();
  setTimeout(go, 1600);
  if (!loadOk) window.addEventListener('load', function () { loadOk = true; });
  setTimeout(function () { fontsOk = loadOk = true; }, 6000); // ما نحبس أحد ورا المقدمة

  function leave() {
    if (out) return; out = true;
    bar.style.setProperty('--ld-p', 1); num.textContent = '100';
    loader.classList.add('out');
    setTimeout(finishReady, 560);
    setTimeout(function () { loader.style.display = 'none'; }, 900);
  }
  loader.addEventListener('click', function () { if (fontsOk) leave(); });
  (function step(now) {
    if (out) return;
    if (t0 === null) { requestAnimationFrame(step); return; }
    var p = clamp((now - t0) / HOLD, 0, 1), e = 1 - Math.pow(1 - p, 2.2);
    var shown = (fontsOk && loadOk) ? e : Math.min(e, 0.94);
    bar.style.setProperty('--ld-p', shown.toFixed(4));
    num.textContent = shown >= 1 ? '100' : String(Math.round(shown * 100)).padStart(2, '0');
    if (shown >= 1) { leave(); return; }
    requestAnimationFrame(step);
  })(performance.now());

  var rto; window.addEventListener('resize', function () { if (pdone || auto) return; clearTimeout(rto); rto = setTimeout(drawPaper, 160); });
})();
