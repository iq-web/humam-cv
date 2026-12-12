/* ==========================================================
   HUMAM CV  |  fx.js
   مؤثرات الموقع، منقولة لـ JavaScript عادي (بدون React وبدون build):
   - Ribbon     : خلفية WebGL شرائط ضوء تلتف حول الماوس (أسلوب OriginKit)
   - ProfileCard: بطاقة هولوغرافية تميل ويّا الماوس (React Bits)
   - Bento      : شبكة كروت بضوء وحدود تتوهج وجزيئات (React Bits MagicBento)
   - Dock       : قائمة تكبر أيقوناتها بنابض (React Bits Dock)
   - Velocity   : شريط يسرع ويّا السكرول (React Bits ScrollVelocity)
   - Decrypt    : نص يتفكك وينكشف (React Bits DecryptedText)
   - CountUp, ClickSpark, Coverflow, Stack, Magnet
   ========================================================== */
(function () {
  'use strict';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var FX = window.FX = { reduced: reduced, fine: fine };

  /* ==========================================================
     RIBBON GLOW  (WebGL)
     ========================================================== */
  FX.ribbon = function (canvas, o) {
    o = o || {};
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) { canvas.classList.add('no-gl'); return; }
    var hex = function (h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };
    var LAYERS = o.layers || (fine ? 36 : 22);
    var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    var fs = [
      'precision highp float;',
      'uniform vec2 R;uniform float T;uniform vec2 M;uniform float MP;uniform vec2 MV;',
      'uniform vec3 C1;uniform vec3 C2;uniform vec3 BG;',
      'const int N=' + LAYERS + ';',
      'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
      'void main(){',
      ' vec2 uv=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);',
      ' vec2 m=(M-.5*R)/min(R.x,R.y);',
      ' float dm=length(uv-m);',
      ' float tw=MP*exp(-dm*dm*7.);',
      ' uv=m+rot(tw*1.6)*(uv-m);',
      ' uv-=MV*tw*.35;',
      ' uv=rot(-.42)*uv;',
      ' vec3 col=vec3(0.);',
      ' for(int i=0;i<N;i++){',
      '  float f=float(i)/float(N);',
      '  vec2 q=uv*(1.05+f*.35);',
      '  float t=T*(.18+f*.12);',
      '  float y=sin(q.x*1.7+t+f*6.2831)*.22+sin(q.x*.8-t*.7+f*3.)*.3+sin(q.x*3.1+t*1.3)*.05;',
      '  y+= (f-.5)*.55;',
      '  float d=abs(q.y-y);',
      '  float g=.00055/(d*d+.0009)*(.55+.45*sin(f*12.+T*.6));',
      '  vec3 c=mix(C1,C2,.5+.5*sin(f*5.+q.x*.8+T*.25));',
      '  col+=c*g;',
      ' }',
      ' col/=float(N)*.42;',
      ' col=1.-exp(-col*1.25);',
      ' vec2 v=gl_FragCoord.xy/R-.5;',
      ' float vig=1.-dot(v,v)*1.25;',
      ' vec3 o=BG+col*vig;',
      ' o+= (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;',
      ' gl_FragColor=vec4(o,1.);',
      '}'
    ].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
    var pr = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) { canvas.classList.add('no-gl'); return; }
    gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'T', 'M', 'MP', 'MV', 'C1', 'C2', 'BG'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform3fv(U.C1, hex(o.c1 || '#E6D2BE')); gl.uniform3fv(U.C2, hex(o.c2 || '#B0453A')); gl.uniform3fv(U.BG, hex(o.bg || '#2B0C0C'));

    var scale = o.scale || (fine ? 0.6 : 0.45), W = 0, H = 0;
    function size() {
      var r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1) * scale;
      W = Math.max(1, Math.round(r.width * d)); H = Math.max(1, Math.round(r.height * d));
      canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); gl.uniform2f(U.R, W, H);
    }
    size(); new ResizeObserver(size).observe(canvas);

    var mx = 0.7, my = 0.4, sx = mx, sy = my, pv = 0, pt = 0, vx = 0, vy = 0, lx = mx, ly = my;
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height;
      pt = (my >= -0.1 && my <= 1.1) ? 1 : 0;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { pt = 0; });

    var vis = true, t0 = performance.now(), last = t0, raf = 0;
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(canvas);
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      sx += (mx - sx) * (1 - Math.exp(-dt * 6)); sy += (my - sy) * (1 - Math.exp(-dt * 6));
      pv += (pt - pv) * (1 - Math.exp(-dt * 2.5));
      var nvx = (sx - lx) / Math.max(dt, 0.001), nvy = (sy - ly) / Math.max(dt, 0.001); lx = sx; ly = sy;
      vx += (clamp(nvx, -3, 3) - vx) * 0.08; vy += (clamp(nvy, -3, 3) - vy) * 0.08;
      gl.uniform1f(U.T, (now - t0) / 1000 * (o.speed || 1));
      gl.uniform2f(U.M, sx * W, (1 - sy) * H);
      gl.uniform1f(U.MP, pv * (o.hover == null ? 1 : o.hover));
      gl.uniform2f(U.MV, vx * 0.4, -vy * 0.4);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) { raf = 0; frame(now); if (vis && !reduced) raf = requestAnimationFrame(loop); }
    requestAnimationFrame(function (n) { frame(n); if (!reduced) raf = requestAnimationFrame(loop); });
  };

  /* ==========================================================
     PROFILE CARD  (holo tilt, spring)
     ========================================================== */
  FX.profileCard = function (root, o) {
    o = o || {};
    var size = { w: root.offsetWidth, h: root.offsetHeight };
    var x = { p: 0, v: 0, t: 0 }, y = { p: 0, v: 0, t: 0 }, L = { p: 0, t: 0 };
    var raf = 0, last = 0, slowUntil = 0, touch = null;
    var strength = o.tilt || 14, depth = o.parallax || 10;
    function write() {
      var tilt = Math.min(1, Math.hypot(x.p, y.p)), s = root.style, a = reduced ? 0 : strength;
      s.setProperty('--pc-light-x', ((x.p + 1) * 0.5 * size.w).toFixed(1) + 'px');
      s.setProperty('--pc-light-y', ((y.p + 1) * 0.5 * size.h).toFixed(1) + 'px');
      s.setProperty('--pc-pointer-x', ((x.p + 1) * 50).toFixed(2) + '%');
      s.setProperty('--pc-pointer-y', ((y.p + 1) * 50).toFixed(2) + '%');
      s.setProperty('--pc-band-x', (50 + x.p * 15).toFixed(2) + '%');
      s.setProperty('--pc-band-y', (50 + y.p * 15).toFixed(2) + '%');
      s.setProperty('--pc-rotate-x', (y.p * a).toFixed(3) + 'deg');
      s.setProperty('--pc-rotate-y', (-x.p * a).toFixed(3) + 'deg');
      s.setProperty('--pc-shift-x', (x.p * (reduced ? 0 : depth)).toFixed(2) + 'px');
      s.setProperty('--pc-shift-y', (y.p * (reduced ? 0 : depth)).toFixed(2) + 'px');
      s.setProperty('--pc-reach', tilt.toFixed(4));
      s.setProperty('--pc-tilt', (tilt * L.p).toFixed(4));
      s.setProperty('--pc-active', L.p.toFixed(4));
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      var slow = now < slowUntil, k = slow ? 24 : 120, c = slow ? 9 : 16;
      var steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
      for (var i = 0; i < steps; i++) [x, y].forEach(function (A) { A.v += (k * (A.t - A.p) - c * A.v) * h; A.p += A.v * h; });
      var tau = L.t > L.p ? 0.18 : slow ? 0.9 : 0.45;
      L.p += (L.t - L.p) * (1 - Math.exp(-dt / tau));
      write();
      var moving = Math.abs(x.t - x.p) > 5e-4 || Math.abs(y.t - y.p) > 5e-4 || Math.abs(x.v) > 5e-4 || Math.abs(y.v) > 5e-4 || Math.abs(L.t - L.p) > 2e-3;
      if (moving) raf = requestAnimationFrame(frame); else { x.p = x.t; y.p = y.t; L.p = L.t; write(); raf = 0; }
    }
    function wake() { if (raf) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    function aim(nx, ny, on) { x.t = clamp(nx, -1, 1); y.t = clamp(ny, -1, 1); L.t = on === false ? 0 : 1; slowUntil = 0; wake(); }
    function at(e) { var r = root.getBoundingClientRect(); if (!r.width) return; aim((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); }
    function rel() { aim(0, 0, false); }
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') at(e); });
    root.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerId === touch) at(e); });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') rel(); });
    root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; touch = e.pointerId; at(e); });
    root.addEventListener('pointerup', function (e) { if (e.pointerId !== touch) return; touch = null; rel(); });
    root.addEventListener('pointercancel', function (e) { if (e.pointerId !== touch) return; touch = null; rel(); });
    new ResizeObserver(function () { size.w = root.offsetWidth; size.h = root.offsetHeight; write(); }).observe(root);
    if (!reduced) { x.p = 0.62; y.p = -0.55; L.p = 1; slowUntil = performance.now() + 1400; write(); wake(); } else write();
    // على الموبايل: يتحرك وحده بهدوء
    if (!fine && !reduced) {
      var t = 0; setInterval(function () { if (touch !== null) return; t += 1; aim(Math.sin(t * 0.7) * 0.5, Math.cos(t * 0.5) * 0.4, true); setTimeout(function () { if (touch === null) rel(); }, 1600); }, 3800);
    }
  };

  /* ==========================================================
     MAGIC BENTO  (spotlight + border glow + particles + tilt + ripple)
     ========================================================== */
  FX.bento = function (grid, o) {
    o = o || {};
    var radius = o.radius || 320, glow = o.glow || '230, 210, 190';
    var spot = document.createElement('div'); spot.className = 'bento-spot'; document.body.appendChild(spot);
    var cards = function () { return Array.prototype.slice.call(grid.querySelectorAll('.bento-card')); };
    var inside = false;
    if (fine && !reduced) {
      document.addEventListener('pointermove', function (e) {
        var gr = grid.getBoundingClientRect();
        inside = e.clientX >= gr.left - 40 && e.clientX <= gr.right + 40 && e.clientY >= gr.top - 40 && e.clientY <= gr.bottom + 40;
        spot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        var minD = Infinity;
        cards().forEach(function (c) {
          var r = c.getBoundingClientRect();
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          var d = Math.max(0, Math.hypot(e.clientX - cx, e.clientY - cy) - Math.max(r.width, r.height) / 2);
          minD = Math.min(minD, d);
          var inten = d <= radius * 0.5 ? 1 : d <= radius * 0.75 ? (radius * 0.75 - d) / (radius * 0.25) : 0;
          c.style.setProperty('--glow-x', ((e.clientX - r.left) / r.width * 100) + '%');
          c.style.setProperty('--glow-y', ((e.clientY - r.top) / r.height * 100) + '%');
          c.style.setProperty('--glow-intensity', inside ? inten.toFixed(3) : 0);
        });
        spot.style.opacity = inside ? (minD <= radius * 0.5 ? 0.8 : minD <= radius * 0.75 ? 0.5 : 0.25) : 0;
      }, { passive: true });
    }
    grid.style.setProperty('--glow-color', glow);
    grid.style.setProperty('--glow-radius', radius + 'px');

    // per card: tilt + particles + ripple
    function hook(c) {
      if (c._b) return; c._b = 1;
      var cv = document.createElement('canvas'); cv.className = 'bento-particles'; c.appendChild(cv);
      var ctx = cv.getContext('2d'), P = [], on = false, raf = 0, lp = { x: -999, y: -999 };
      function seed(r) { P = []; for (var i = 0; i < (o.particles || 16); i++) P.push({ x: Math.random() * r.width, y: Math.random() * r.height, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 18, s: 0.8 + Math.random() * 1.6, ph: Math.random() * 6.28, rt: 1 + Math.random() * 2 }); }
      function loop(now) {
        var r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
        if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
        ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
        var alive = false;
        P.forEach(function (p) {
          p.x += p.vx / 60; p.y += p.vy / 60;
          if (p.y < -4) { p.y = r.height + 4; p.x = Math.random() * r.width; }
          if (p.x < -4) p.x = r.width + 4; if (p.x > r.width + 4) p.x = -4;
          var near = clamp(1 - Math.hypot(p.x - lp.x, p.y - lp.y) / 160, 0, 1);
          var tw = 0.55 + 0.45 * Math.sin(now * 0.001 * p.rt + p.ph);
          p.a = (p.a || 0) + (((on ? 0.35 + near * 0.65 : 0) * tw) - (p.a || 0)) * 0.08;
          if (p.a > 0.01) alive = true;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 + near * 0.8), 0, 6.283);
          ctx.fillStyle = 'rgba(' + glow + ',' + p.a.toFixed(3) + ')'; ctx.shadowColor = 'rgba(' + glow + ',.9)'; ctx.shadowBlur = 8; ctx.fill();
        });
        raf = (on || alive) ? requestAnimationFrame(loop) : 0;
      }
      c.addEventListener('pointerenter', function () { if (reduced) return; on = true; if (!P.length) seed(c.getBoundingClientRect()); if (!raf) raf = requestAnimationFrame(loop); });
      c.addEventListener('pointerleave', function () { on = false; c.style.transform = ''; lp = { x: -999, y: -999 }; });
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(); lp = { x: e.clientX - r.left, y: e.clientY - r.top };
        if (!fine || reduced) return;
        var rx = ((lp.y - r.height / 2) / r.height) * -7, ry = ((lp.x - r.width / 2) / r.width) * 7;
        var mx = (lp.x - r.width / 2) * 0.03, my = (lp.y - r.height / 2) * 0.03;
        c.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)';
      });
      c.addEventListener('click', function (e) {
        if (reduced) return;
        var r = c.getBoundingClientRect(), x0 = e.clientX - r.left, y0 = e.clientY - r.top;
        var md = Math.max(Math.hypot(x0, y0), Math.hypot(x0 - r.width, y0), Math.hypot(x0, y0 - r.height), Math.hypot(x0 - r.width, y0 - r.height));
        var rp = document.createElement('i'); rp.className = 'bento-ripple';
        rp.style.cssText = 'width:' + md * 2 + 'px;height:' + md * 2 + 'px;left:' + (x0 - md) + 'px;top:' + (y0 - md) + 'px';
        c.appendChild(rp); setTimeout(function () { rp.remove(); }, 850);
      });
    }
    FX.bento.refresh = function () { cards().forEach(hook); };
    FX.bento.refresh();
  };

  /* ==========================================================
     DOCK  (spring magnification)
     ========================================================== */
  FX.dock = function (dock, o) {
    o = o || {};
    var items = Array.prototype.slice.call(dock.querySelectorAll('.dock-item'));
    var base = o.base || 46, peak = o.peak || 66, dist = o.distance || 150;
    var S = items.map(function () { return { p: base, v: 0 }; }), mx = null, raf = 0, last = 0;
    function centers() { return items.map(function (it) { var r = it.getBoundingClientRect(); return r.left + r.width / 2; }); }
    var rest = [];
    function frame(now) {
      var dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
      var moving = false;
      items.forEach(function (it, i) {
        var reach = mx === null ? 1 : Math.abs(mx - rest[i]) / dist;
        var target = reach >= 1 ? base : base + (peak - base) * (0.5 + 0.5 * Math.cos(Math.PI * reach));
        var s = S[i]; s.v += ((target - s.p) * 150 - s.v * 12) / 0.1 * dt / 10; s.p += s.v * dt;
        if (Math.abs(target - s.p) > 0.1 || Math.abs(s.v) > 0.1) moving = true;
        it.style.width = it.style.height = s.p.toFixed(2) + 'px';
      });
      raf = moving ? requestAnimationFrame(frame) : 0;
    }
    function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    if (fine && !reduced) {
      dock.addEventListener('pointerenter', function () { items.forEach(function (it) { it.style.width = it.style.height = base + 'px'; }); rest = centers(); });
      dock.addEventListener('pointermove', function (e) { if (!rest.length) rest = centers(); mx = e.clientX; wake(); });
      dock.addEventListener('pointerleave', function () { mx = null; wake(); });
    }
    // active section
    var map = {};
    items.forEach(function (it) { var id = (it.getAttribute('href') || '').slice(1); if (id) map[id] = it; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { items.forEach(function (i) { i.classList.remove('on'); }); map[e.target.id].classList.add('on'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  };

  /* ==========================================================
     SCROLL VELOCITY marquee
     ========================================================== */
  FX.velocity = function (rows) {
    var st = rows.map(function (r) { return { el: r, x: 0, dir: +r.getAttribute('data-dir') || 1, base: +r.getAttribute('data-speed') || 60 }; });
    var lastY = scrollY, vel = 0, sv = 0, last = performance.now(), sign = 1;
    function wrap(s) { var w = s.el.scrollWidth / 2; if (w <= 0) return; if (s.x <= -w) s.x += w; if (s.x > 0) s.x -= w; }
    (function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var y = scrollY; vel = (y - lastY) / Math.max(dt, 0.001); lastY = y;
      sv += (vel - sv) * (1 - Math.exp(-dt * 8));
      var factor = clamp(sv / 1000 * 5, -5, 5);
      if (factor < -0.05) sign = -1; else if (factor > 0.05) sign = 1;
      st.forEach(function (s) {
        var mv = s.dir * s.base * dt * sign * (reduced ? 0 : 1);
        mv += s.dir * sign * s.base * dt * Math.abs(factor) * (reduced ? 0 : 1);
        s.x -= mv; wrap(s);
        s.el.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,0,0) skewX(' + clamp(-sv / 120, -10, 10).toFixed(2) + 'deg)';
      });
      requestAnimationFrame(loop);
    })(last);
  };

  /* ==========================================================
     DECRYPTED TEXT
     ========================================================== */
  var AR = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*';
  FX.decrypt = function (el, text, o) {
    o = o || {};
    clearTimeout(el._dt);
    if (reduced) { el.textContent = text; return; }
    // العربي حروفه متصلة: نكشفه كلمة كلمة بدل ما نلخبط الحروف
    if (/[؀-ۿ]/.test(text)) {
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(/(\s+)/).filter(Boolean).map(function (w, i) {
        return /^\s+$/.test(w) ? w : '<span class="wd" style="--w:' + i + '">' + w.replace(/[&<>"]/g, '') + '</span>';
      }).join('');
      el._dt = setTimeout(function () { if (o.done) o.done(); }, 700 + text.split(/\s+/).length * 90);
      return;
    }
    var pool = EN, n = text.length, f = 0, total = o.frames || Math.max(14, n * 2), speed = o.speed || 38;
    el.setAttribute('aria-label', text);
    (function step() {
      var out = '';
      for (var k = 0; k < n; k++) {
        var ch = text[k];
        out += (k < (f / total) * n || ch === ' ' || ch === '\n') ? ch : pool[(Math.random() * pool.length) | 0];
      }
      el.textContent = out;
      if (f++ < total) el._dt = setTimeout(step, speed); else { el.textContent = text; if (o.done) o.done(); }
    })();
  };
  FX.rotate = function (el, words, o) {
    o = o || {}; var i = 0;
    clearTimeout(el._rt);
    if (!words.length) return;
    if (reduced) { el.textContent = words.join(' · '); return; }
    (function next() { FX.decrypt(el, words[i++ % words.length], { done: function () { el._rt = setTimeout(next, o.hold || 2200); } }); })();
  };

  /* ==========================================================
     COUNT UP
     ========================================================== */
  FX.countUp = function (el) {
    var to = parseFloat(el.getAttribute('data-to')) || 0, dec = (String(el.getAttribute('data-to')).split('.')[1] || '').length;
    if (reduced) { el.textContent = to.toFixed(dec); return; }
    var t0 = null, dur = 1800;
    (function step(now) { if (!t0) t0 = now; var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(step); })(performance.now());
  };

  /* ==========================================================
     CLICK SPARK
     ========================================================== */
  FX.clickSpark = function (o) {
    o = o || {};
    var cv = document.createElement('canvas'); cv.className = 'click-spark'; document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), S = [], raf = 0;
    function fit() { var d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    fit(); addEventListener('resize', fit);
    function loop(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      S = S.filter(function (s) {
        var p = (now - s.t) / 480; if (p >= 1) return false;
        var e = p * (2 - p), dist = e * (o.radius || 26), len = (o.size || 11) * (1 - e);
        ctx.strokeStyle = s.c; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - p * 0.6;
        ctx.beginPath();
        ctx.moveTo(s.x + dist * Math.cos(s.a), s.y + dist * Math.sin(s.a));
        ctx.lineTo(s.x + (dist + len) * Math.cos(s.a), s.y + (dist + len) * Math.sin(s.a));
        ctx.stroke(); return true;
      });
      ctx.globalAlpha = 1;
      raf = S.length ? requestAnimationFrame(loop) : 0;
    }
    document.addEventListener('pointerdown', function (e) {
      if (reduced) return;
      var c = e.target.closest && e.target.closest('.hero, .dark, .dock, .coverflow') ? (o.light || '#E6D2BE') : (o.dark || '#7A2E26');
      var n = o.count || 9, t = performance.now();
      for (var i = 0; i < n; i++) S.push({ x: e.clientX, y: e.clientY, a: (2 * Math.PI * i) / n, t: t, c: c });
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  };

  /* ==========================================================
     COVERFLOW 3D gallery
     ========================================================== */
  FX.coverflow = function (wrap) {
    var stage = wrap.querySelector('.cf-stage'), dots = wrap.querySelector('.cf-dots');
    var items = [], idx = 0;
    function set(i) {
      if (!items.length) return;
      idx = clamp(i, 0, items.length - 1);
      items.forEach(function (it, k) {
        var off = k - idx, a = Math.abs(off);
        it.style.transform = 'translateX(' + (off * 58) + '%) translateZ(' + (-a * 160) + 'px) rotateY(' + (off === 0 ? 0 : off > 0 ? -38 : 38) + 'deg) scale(' + (off === 0 ? 1 : 0.86) + ')';
        it.style.zIndex = 100 - a; it.style.opacity = a > 3 ? 0 : 1;
        it.classList.toggle('on', off === 0); it.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
        it.style.filter = off === 0 ? '' : 'brightness(' + (1 - Math.min(a, 3) * 0.18) + ')';
      });
      if (dots) Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === idx); });
    }
    FX.coverflow.refresh = function () {
      items = Array.prototype.slice.call(stage.querySelectorAll('.cf-item'));
      if (dots) { dots.innerHTML = items.map(function (_, k) { return '<button type="button" aria-label="' + (k + 1) + '"></button>'; }).join(''); Array.prototype.forEach.call(dots.children, function (d, k) { d.onclick = function () { set(k); }; }); }
      set(Math.min(idx, items.length - 1));
    };
    stage.addEventListener('click', function (e) {
      var it = e.target.closest('.cf-item'); if (!it) return;
      var k = items.indexOf(it); if (k !== idx) { e.preventDefault(); set(k); }
    });
    wrap.querySelector('.cf-prev').onclick = function () { set(idx - 1); };
    wrap.querySelector('.cf-next').onclick = function () { set(idx + 1); };
    wrap.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') set(idx + 1); if (e.key === 'ArrowRight') set(idx - 1); });
    var sx = null, moved = false;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    window.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { moved = true; set(idx + (dx < 0 ? 1 : -1)); }
    });
    stage.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    FX.coverflow.refresh();
  };

  /* ==========================================================
     SCROLL STACK  (sticky cards that sink back)
     ========================================================== */
  FX.stack = function (list) {
    function upd() {
      var cards = list.querySelectorAll('.stk');
      Array.prototype.forEach.call(cards, function (c, i) {
        var next = cards[i + 1], s = 1, b = 0;
        if (next) {
          var r = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
          var p = clamp(1 - (nr.top - r.top) / Math.max(1, r.height), 0, 1);
          var depth = cards.length - 1 - i;
          s = 1 - p * Math.min(0.06 * depth, 0.18); b = p * Math.min(depth, 3) * 1.2;
        }
        c.style.transform = 'scale(' + s.toFixed(4) + ')'; c.style.filter = b > 0.05 ? 'blur(' + b.toFixed(2) + 'px) brightness(' + (1 - b / 12).toFixed(3) + ')' : '';
      });
    }
    if (reduced) return;
    var t = 0; addEventListener('scroll', function () { if (!t) t = requestAnimationFrame(function () { t = 0; upd(); }); }, { passive: true });
    FX.stack.refresh = upd; upd();
  };

  /* ==========================================================
     MAGNET buttons
     ========================================================== */
  FX.magnet = function (els) {
    if (!fine || reduced) return;
    els.forEach(function (el) {
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)'; });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  };
})();
