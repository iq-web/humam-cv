/* ==========================================================
   HUMAM CV  |  cv.js
   يرسم الصفحة من cv-data.js، والفراغات تطلع كأماكن جاهزة.
   ?edit بالرابط يفتح لوحة تعديل: تعبّي، تشوف النتيجة فوراً،
   وتحمّل ملف cv-data.js الجديد.
   ========================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var FX = window.FX || {};
  var EDIT = /[?&]edit\b/.test(location.search);
  var KEY = 'humam-cv-draft';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  var BASE = clone(window.CV_DATA || {});
  var D = BASE;
  if (EDIT) { try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) D = d; } catch (e) { } }

  /* ---------- placeholders ---------- */
  var PH = {
    services: [
      { title: 'مهارة أو خدمة', desc: 'وصف قصير لشنو تسوي بهاي المهارة، وشلون تفيد اللي يشتغل وياك.' },
      { title: 'مهارة ثانية', desc: 'كل كارت مهارة وحدة. تكدر تزيد لحد ست كروت.' },
      { title: 'مهارة ثالثة', desc: 'اكتب الشي اللي تتميز بيه عن غيرك.' }
    ],
    timeline: [
      { year: 'السنة', title: 'شنو صار', place: 'وين', desc: 'دراسة، دورة، شغل، أو أي خطوة مهمة بمسيرتك.' },
      { year: 'السنة', title: 'الخطوة الجاية', place: 'وين', desc: 'كل خطوة تطلع كارت، والكروت تتكدّس فوك بعض وإنت تنزل.' },
      { year: 'السنة', title: 'هسه', place: 'وين', desc: 'آخر شي وصلتله.' }
    ],
    projects: [
      { name: 'مشروعك الأول', type: 'نوع المشروع' },
      { name: 'مشروعك الثاني', type: 'نوع المشروع' },
      { name: 'مشروعك الثالث', type: 'نوع المشروع' },
      { name: 'مشروعك الرابع', type: 'نوع المشروع' }
    ],
    stats: [{ value: '00', label: 'مشروع' }, { value: '00', label: 'سنة خبرة' }, { value: '00', label: 'عميل' }],
    roles: ['مهارتك الأولى', 'مهارتك الثانية', 'مهارتك الثالثة'],
    skills: ['YOUR SKILLS', 'GO HERE', 'HUMAM', 'CV']
  };
  var has = function (a) { return Array.isArray(a) && a.filter(function (x) { return x && (typeof x === 'string' ? x.trim() : Object.keys(x).some(function (k) { return String(x[k] || '').trim(); })); }).length; };
  var pick = function (k) { return has(D[k]) ? { list: D[k], ph: false } : { list: PH[k], ph: true }; };
  var initial = function () { return ((D.nameEn || 'H').trim().charAt(0) || 'H').toUpperCase(); };

  /* ==========================================================
     RENDER
     ========================================================== */
  var first = true;
  function render() {
    $$('[data-f]').forEach(function (e) {
      var v = String(D[e.getAttribute('data-f')] || '').trim(), ph = e.getAttribute('data-ph');
      if (v) { e.textContent = v; e.classList.remove('ph'); }
      else if (ph != null) { e.textContent = ph; e.classList.add('ph'); }
    });
    document.title = (D.name || 'همام') + ' | CV';
    var yr = new Date().getFullYear();
    $('#year').textContent = yr; $('#foot-year').textContent = yr;

    // اسم بالإنكليزي يتفكك
    var en = (D.nameEn || 'HUMAM').toUpperCase();
    if (first && FX.decrypt) FX.decrypt($('#name-en'), en, { speed: 55 }); else $('#name-en').textContent = en;

    // كلمات تتبدّل
    var R = pick('roles');
    $('#rotator').classList.toggle('ph', R.ph);
    if (FX.rotate) FX.rotate($('#rotator'), R.list); else $('#rotator').textContent = R.list.join(' · ');

    // بطاقة البروفايل
    var ph = $('#pc-photo'), mono = $('#pc-mono'), av = $('#pc-avatar');
    mono.textContent = initial(); av.textContent = initial();
    if (D.photo) { ph.src = D.photo; ph.hidden = false; mono.hidden = true; av.style.backgroundImage = 'url("' + D.photo.replace(/"/g, '') + '")'; av.textContent = ''; }
    else { ph.hidden = true; ph.removeAttribute('src'); mono.hidden = false; av.style.backgroundImage = ''; }
    var h = String(D.handle || '').replace(/^@/, '').trim();
    $('#pc-handle').textContent = '@' + (h || (D.nameEn || 'humam').toLowerCase());
    $('#pc-handle').classList.toggle('ph', !h);

    // الفريق
    var T = D.team || {}, tb = $('#team-badge'), ft = $('#foot-team');
    tb.hidden = ft.hidden = !(T.joined && T.name);
    if (T.joined && T.name) { tb.href = ft.href = T.url || '#'; $('b', tb).textContent = T.name; ft.textContent = 'PART OF ' + T.name; }

    // شريط السرعة
    var S = pick('skills'), row = S.list.map(function (s) { return '<span>' + esc(s) + '</span><i aria-hidden="true">✦</i>'; }).join('');
    var rep = new Array(Math.max(4, Math.ceil(24 / S.list.length)) + 1).join(row);
    $('#velo-a').innerHTML = rep + rep; $('#velo-b').innerHTML = rep + rep;
    $('.velo').classList.toggle('is-ph', S.ph);

    // bento: الأرقام
    var ST = pick('stats');
    $('#stats').innerHTML = ST.list.slice(0, 3).map(function (s) {
      var num = parseFloat(s.value), ok = !ST.ph && !isNaN(num);
      return '<div class="stat' + (ST.ph ? ' ph' : '') + '"><b dir="ltr"><span class="cu"' + (ok ? ' data-to="' + num + '"' : '') + '>' + (ok ? '0' : esc(s.value)) + '</span>' + esc(s.suffix || '') + '</b><small>' + esc(s.label) + '</small></div>';
    }).join('');
    countWhenSeen();

    // bento: chips
    $('#role-chips').innerHTML = R.list.map(function (r) { return '<span class="chip' + (R.ph ? ' ph-pill' : '') + '">' + esc(r) + '</span>'; }).join('');
    $('#skill-chips').innerHTML = S.list.map(function (r) { return '<span class="chip' + (S.ph ? ' ph-pill' : '') + '">' + esc(r) + '</span>'; }).join('');

    // الخدمات (spotlight cards)
    var SV = pick('services');
    $('#services').innerHTML = SV.list.map(function (s, i) {
      return '<article class="spot reveal' + (SV.ph ? ' ph-card' : '') + '" style="--i:' + i + '"><span class="spot-n" dir="ltr">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(s.title) + '</h3><p>' + esc(s.desc) + '</p><span class="spot-line"></span></article>';
    }).join('');

    // المسيرة (stack)
    var TL = pick('timeline');
    $('#timeline').innerHTML = TL.list.map(function (t, i) {
      return '<article class="stk' + (TL.ph ? ' ph-card' : '') + '" style="--i:' + i + '"><div class="stk-in">' +
        '<span class="stk-year" dir="auto">' + esc(t.year) + '</span>' +
        '<div class="stk-body"><h3>' + esc(t.title) + '</h3>' + (t.place ? '<em>' + esc(t.place) + '</em>' : '') + (t.desc ? '<p>' + esc(t.desc) + '</p>' : '') + '</div>' +
        '<span class="stk-n" dir="ltr">' + String(i + 1).padStart(2, '0') + '/' + String(TL.list.length).padStart(2, '0') + '</span></div></article>';
    }).join('');

    // المشاريع (coverflow)
    var PJ = pick('projects');
    $('#projects-list').innerHTML = PJ.list.map(function (p, i) {
      var tag = p.url ? 'a' : 'div';
      return '<' + tag + ' class="cf-item' + (PJ.ph ? ' ph-card' : '') + '"' + (p.url ? ' href="' + esc(p.url) + '" target="_blank" rel="noopener"' : '') + '>' +
        (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" draggable="false">' : '<span class="cf-art" aria-hidden="true"><b>' + String(i + 1).padStart(2, '0') + '</b></span>') +
        '<span class="cf-shade"></span><span class="cf-info" dir="rtl"><small>' + esc(p.type || '') + '</small><strong>' + esc(p.name || '') + '</strong>' +
        (p.url ? '<span class="cf-go">افتح المشروع</span>' : '') + '</span></' + tag + '>';
    }).join('');

    // التواصل
    var c = D.contact || {}, L = [
      { k: 'whatsapp', t: 'واتساب', href: function (v) { return 'https://wa.me/' + v.replace(/[^\d]/g, ''); } },
      { k: 'instagram', t: 'إنستغرام', href: function (v) { return 'https://instagram.com/' + v.replace(/^@/, ''); } },
      { k: 'telegram', t: 'تلكرام', href: function (v) { return 'https://t.me/' + v.replace(/^@/, ''); } },
      { k: 'email', t: 'إيميل', href: function (v) { return 'mailto:' + v; } }
    ];
    $('#links').innerHTML = L.map(function (l) {
      var v = String(c[l.k] || '').trim();
      return v ? '<a class="pill big magnet" href="' + esc(l.href(v)) + '" target="_blank" rel="noopener">' + l.t + '</a>'
        : '<span class="pill big ph-pill">' + l.t + '</span>';
    }).join('');
    var pdf = $('#pdf-btn'); pdf.hidden = !D.pdf && !EDIT; if (D.pdf) { pdf.href = D.pdf; pdf.classList.remove('ph'); } else { pdf.removeAttribute('href'); pdf.classList.add('ph'); }

    observeReveal();
    if (FX.bento && FX.bento.refresh) FX.bento.refresh();
    if (FX.coverflow && FX.coverflow.refresh) FX.coverflow.refresh();
    if (FX.stack && FX.stack.refresh) FX.stack.refresh();
    if (FX.magnet) FX.magnet($$('#links .magnet'));
    spotlights();
    first = false;
  }

  /* ---------- spotlight cards (React Bits SpotlightCard) ---------- */
  function spotlights() {
    $$('.spot').forEach(function (c) {
      if (c._s) return; c._s = 1;
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
  }

  /* ---------- count up عند الظهور ---------- */
  function countWhenSeen() {
    var box = $('#stats');
    if (!('IntersectionObserver' in window)) { $$('.cu[data-to]', box).forEach(FX.countUp); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { $$('.cu[data-to]', box).forEach(FX.countUp); o.disconnect(); } }, { threshold: 0.4 });
    o.observe(box);
  }

  /* ---------- ظهور عند السكرول ---------- */
  var io = 'IntersectionObserver' in window && !FX.reduced ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  function observeReveal() { $$('.reveal:not(.in)').forEach(function (e) { if (io) io.observe(e); else e.classList.add('in'); }); }

  /* ---------- شريط التقدّم ---------- */
  window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
  }, { passive: true });

  /* ---------- احفظ الرقم / شارك ---------- */
  $('#vcard').addEventListener('click', function () {
    var c = D.contact || {};
    var v = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + (D.name || 'همام'), D.role ? 'TITLE:' + D.role : '', c.phone || c.whatsapp ? 'TEL;TYPE=CELL:+' + String(c.phone || c.whatsapp).replace(/[^\d]/g, '') : '', c.email ? 'EMAIL:' + c.email : '', 'URL:' + location.href.split('?')[0], 'END:VCARD'].filter(Boolean).join('\n');
    download((D.nameEn || 'humam').toLowerCase() + '.vcf', v, 'text/vcard');
  });
  $('#share').addEventListener('click', function () {
    var u = location.href.split('?')[0];
    if (navigator.share) navigator.share({ title: D.name || 'همام', url: u }).catch(function () { });
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('انتسخ الرابط'); });
  });
  function download(name, text, type) {
    var b = new Blob([text], { type: type || 'text/plain' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var toastEl;
  function toast(t) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ==========================================================
     EDITOR  (?edit)
     ========================================================== */
  function editor() {
    var fab = $('#edit-fab'), ed = $('#editor');
    fab.hidden = false; document.body.classList.add('editing');
    var F = [
      ['name', 'الاسم'], ['nameEn', 'الاسم بالإنكليزي'], ['handle', 'اسم المستخدم (بدون @)'], ['photo', 'رابط صورتك'],
      ['role', 'التخصص'], ['tagline', 'جملة تعرّف بيك'], ['city', 'المدينة'], ['status', 'الحالة (مثلاً متاح للشغل)'],
      ['about', 'عن نفسك', 'area'], ['pdf', 'رابط الـ CV (PDF)']
    ];
    var LISTS = {
      stats: { t: 'بالأرقام (لحد 3)', f: [['value', 'الرقم'], ['suffix', 'بعد الرقم (مثلاً +)'], ['label', 'شنو يعني']], max: 3 },
      services: { t: 'شنو أسوي', f: [['title', 'العنوان'], ['desc', 'الوصف', 'area']], max: 6 },
      timeline: { t: 'المسيرة', f: [['year', 'السنة'], ['title', 'شنو صار'], ['place', 'وين'], ['desc', 'تفاصيل', 'area']], max: 10 },
      projects: { t: 'شغلي', f: [['name', 'اسم المشروع'], ['type', 'النوع'], ['url', 'الرابط'], ['image', 'رابط صورة المشروع']], max: 12 }
    };
    function inp(path, label, val, area) {
      return '<label class="fld"><span>' + esc(label) + '</span>' + (area
        ? '<textarea data-p="' + path + '" rows="3">' + esc(val || '') + '</textarea>'
        : '<input data-p="' + path + '" value="' + esc(val || '') + '">') + '</label>';
    }
    function build() {
      var h = '<div class="ed-head"><b>عدّل معلوماتك</b><button type="button" class="ed-x" aria-label="سكّر">×</button></div>' +
        '<p class="ed-note">كل شي تكتبه يطلع بالموقع فوراً وينحفظ بهذا الجهاز. من تخلص اضغط <b>حمّل الملف</b> ودز الملف لمصطفى حتى يرفعه.</p>' +
        '<h4>المعلومات</h4>' + F.map(function (f) { return inp(f[0], f[1], D[f[0]], f[2]); }).join('') +
        inp('roles', 'كلمات تتبدّل تحت الاسم (افصلها بفاصلة)', (D.roles || []).join('، ')) +
        inp('skills', 'المهارات (افصلها بفاصلة)', (D.skills || []).join('، '));
      Object.keys(LISTS).forEach(function (k) {
        var L = LISTS[k], arr = D[k] || [];
        h += '<h4>' + L.t + '</h4>';
        arr.forEach(function (item, i) {
          h += '<div class="ed-item"><div class="ed-item-h"><span>' + (i + 1) + '</span><button type="button" class="ed-del" data-k="' + k + '" data-i="' + i + '">احذف</button></div>' +
            L.f.map(function (f) { return inp(k + '.' + i + '.' + f[0], f[1], item[f[0]], f[2]); }).join('') + '</div>';
        });
        if (arr.length < L.max) h += '<button type="button" class="ed-add" data-k="' + k + '">+ زيد</button>';
      });
      var c = D.contact || {};
      h += '<h4>التواصل</h4>' + inp('contact.whatsapp', 'رقم الواتساب (مثلاً 9647xxxxxxxxx)', c.whatsapp) + inp('contact.instagram', 'إنستغرام (بدون @)', c.instagram) +
        inp('contact.telegram', 'تلكرام (بدون @)', c.telegram) + inp('contact.email', 'الإيميل', c.email) + inp('contact.phone', 'رقم الهاتف', c.phone);
      h += '<div class="ed-foot"><button type="button" class="btn btn-solid ed-dl">حمّل الملف</button><button type="button" class="btn btn-ghost ed-reset">رجّع للأصل</button></div>';
      ed.innerHTML = h;
      $('.ed-x', ed).onclick = close;
      $$('[data-p]', ed).forEach(function (e) { e.addEventListener('input', function () { set(e.getAttribute('data-p'), e.value); }); });
      $$('.ed-add', ed).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); D[k] = D[k] || []; var o = {}; LISTS[k].f.forEach(function (f) { o[f[0]] = ''; }); D[k].push(o); save(); build(); }; });
      $$('.ed-del', ed).forEach(function (b) { b.onclick = function () { D[b.getAttribute('data-k')].splice(+b.getAttribute('data-i'), 1); save(); render(); build(); }; });
      $('.ed-dl', ed).onclick = function () { download('cv-data.js', fileText(), 'text/javascript'); toast('انحفظ الملف: cv-data.js'); };
      $('.ed-reset', ed).onclick = function () { if (!confirm('ترجّع كل المعلومات مثل ما جانت؟')) return; D = clone(BASE); localStorage.removeItem(KEY); render(); build(); };
    }
    var rt;
    function set(path, v) {
      var p = path.split('.');
      if (p[0] === 'roles' || p[0] === 'skills') D[p[0]] = v.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean);
      else if (p.length === 1) D[p[0]] = v;
      else if (p[0] === 'contact') { D.contact = D.contact || {}; D.contact[p[1]] = v; }
      else D[p[0]][+p[1]][p[2]] = v;
      save(); clearTimeout(rt); rt = setTimeout(render, 200);
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { } }
    function fileText() {
      return '/* HUMAM CV | cv-data.js | ' + new Date().toISOString().slice(0, 10) + ' */\n\nwindow.CV_DATA = ' + JSON.stringify(D, null, 4) + ';\n';
    }
    function open() { build(); ed.hidden = false; requestAnimationFrame(function () { ed.classList.add('show'); }); }
    function close() { ed.classList.remove('show'); setTimeout(function () { ed.hidden = true; }, 300); }
    fab.onclick = function () { if (ed.hidden) open(); else close(); };
    setTimeout(function () { toast('هذا موقعك. اضغط "عدّل معلوماتك" وعبّيه'); }, 1200);
  }

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ==========================================================
     INIT
     ========================================================== */
  if (FX.ribbon) FX.ribbon($('#ribbon'), { c1: '#E6D2BE', c2: '#B0453A', bg: '#2B0C0C' });
  if (FX.profileCard) FX.profileCard($('#pcard'));
  if (FX.bento) FX.bento($('#bento'));
  if (FX.coverflow) FX.coverflow($('#coverflow'));
  if (FX.stack) FX.stack($('#timeline'));
  render();
  if (FX.velocity) FX.velocity([$('#velo-a'), $('#velo-b')]);
  if (FX.dock) FX.dock($('#dock'));
  if (FX.clickSpark) FX.clickSpark();
  if (FX.magnet) FX.magnet($$('.hero .magnet'));
  if (EDIT) editor();
})();
