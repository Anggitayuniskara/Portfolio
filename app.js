// Tahun di footer
document.getElementById('yr').textContent = new Date().getFullYear();

// Menu di layar kecil
var tg = document.getElementById('mbToggle'), links = document.getElementById('mbLinks');
tg.addEventListener('click', function () {
  var open = links.classList.toggle('open');
  tg.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); }); });

// Table of content sebagai saringan kategori project
(function () {
  var tiles = document.querySelectorAll('.tc'), cards = document.querySelectorAll('#pcGrid .pc');
  var note = document.getElementById('filterNote'), target = document.getElementById('all-projects'), title = document.getElementById('allProjects'), count = document.getElementById('pcCount'), total = cards.length;
  function show(key, label) {
    var n = 0;
    cards.forEach(function (c) {
      var ok = !key || (' ' + c.dataset.cat + ' ').indexOf(' ' + key + ' ') > -1;
      c.classList.toggle('hide', !ok); if (ok) n++;
    });
    tiles.forEach(function (t) { t.classList.toggle('on', t.dataset.filter === key); });
    title.textContent = key ? label : 'All projects';
    count.textContent = (key ? n : total) + ' items';
    if (key) {
      note.innerHTML = '<button type="button">← Back to all projects</button>';
      note.hidden = false;
      note.querySelector('button').onclick = function () { show(null); };
    } else { note.hidden = true; }
  }
  tiles.forEach(function (t) {
    t.addEventListener('click', function () {
      if (t.classList.contains('on')) { show(null); return; }
      show(t.dataset.filter, t.querySelector('.lab').textContent);
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
})();

// Jalur GPS putus-putus yang menyambung judul tiap section, seperti rute di peta
(function () {
  var svg = document.getElementById('route'); if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg', main = document.querySelector('.page');
  function draw() {
    var r0 = main.getBoundingClientRect(), W = main.clientWidth, H = main.scrollHeight;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.innerHTML = '';
    var pts = [];
    document.querySelectorAll('.page > section h2.big').forEach(function (h, i) {
      var b = h.getBoundingClientRect();
      var x = h.classList.contains('center') ? W / 2 : b.left - r0.left - 34;
      var y = h.classList.contains('center') ? b.top - r0.top - 22 : b.top - r0.top + b.height / 2;
      pts.push([Math.max(18, x), y]);
    });
    if (pts.length < 2) return;
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i - 1], q = pts[i], my = (p[1] + q[1]) / 2, swing = (i % 2 ? W - 60 : 60);
      d += ' C' + swing + ' ' + (p[1] + (my - p[1]) * 0.9) + ' ' + swing + ' ' + (q[1] - (q[1] - my) * 0.9) + ' ' + q[0] + ' ' + q[1];
    }
    var path = document.createElementNS(NS, 'path'); path.setAttribute('d', d); svg.appendChild(path);
    pts.forEach(function (p, k) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]);
      c.setAttribute('r', k ? 7 : 5); c.setAttribute('class', k ? 'pin' : 'dot'); svg.appendChild(c);
    });
  }
  window.addEventListener('load', draw); window.addEventListener('resize', draw);
  if (document.fonts) document.fonts.ready.then(draw);
})();

// Efek dock macOS: item yang didekati kursor membesar, tetangganya ikut membesar sedikit
(function () {
  function magnify(box, sel, maxScale, origin) {
    var items = Array.prototype.slice.call(box.querySelectorAll(sel));
    items.forEach(function (it) { it.style.transformOrigin = origin; it.style.transition = 'transform .14s ease-out'; it.style.position = 'relative'; });
    box.addEventListener('mousemove', function (e) {
      items.forEach(function (it) {
        var r = it.getBoundingClientRect();
        var cx = r.left + r.width / 2, d = Math.abs(e.clientX - cx), reach = r.width * 2.2;
        var dy = Math.max(0, Math.abs(e.clientY - (r.top + r.height / 2)) - r.height);
        var k = Math.max(0, 1 - d / reach) * Math.max(0, 1 - dy / 120);
        it.style.transform = 'scale(' + (1 + (maxScale - 1) * k).toFixed(3) + ')';
        it.style.zIndex = k > 0.5 ? 3 : 1;
      });
    });
    box.addEventListener('mouseleave', function () { items.forEach(function (it) { it.style.transform = ''; it.style.zIndex = ''; }); });
  }
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.about2 .dock').forEach(function (d) { magnify(d, '.app', 1.45, 'center bottom'); });
  }
})();

// Tombol kembali ke atas, muncul setelah layar pertama
(function () {
  var b = document.getElementById('toTop'); if (!b) return;
  function cek() { b.classList.toggle('show', window.scrollY > window.innerHeight * 0.6); }
  window.addEventListener('scroll', cek, { passive: true }); cek();
  b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
})();

// Highlights sebagai Finder Gallery View: pratinjau besar, panel info di kanan, strip gambar kecil di bawah
(function () {
  var grid = document.querySelector('.hl-grid'); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('a.pc'));
  if (!cards.length) return;
  var items = cards.map(function (a) {
    var img = a.querySelector('img');
    return { href: a.getAttribute('href'), img: img ? img.getAttribute('src') : '', tag: (a.querySelector('.pc-tag') || {}).textContent || '',
             title: (a.querySelector('.pc-title') || {}).textContent || '', desc: (a.querySelector('.pc-desc') || {}).textContent || '' };
  });
  var win = document.createElement('div');
  win.className = 'win gv-win';
  win.innerHTML = '<div class="win-bar"><span class="tl"><i></i><i></i><i></i></span><span class="win-title gv-wt">Highlights</span><span class="gv-view" aria-hidden="true"><b></b><b></b><b class="on"></b></span></div>' +
    '<div class="gv-body"><div class="gv-main"><a class="gv-prev"><img alt=""></a><div class="gv-strip" role="listbox" aria-label="Highlighted projects"></div></div>' +
    '<aside class="gv-info"><p class="gv-kind"></p><h3 class="gv-title"></h3><p class="gv-desc"></p>' +
    '<dl class="gv-meta"><dt>Kind</dt><dd class="gv-k2"></dd><dt>Item</dt><dd class="gv-n"></dd></dl><a class="gv-open">Open project</a></aside></div>';
  var strip = win.querySelector('.gv-strip');
  items.forEach(function (it, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gv-th'; b.setAttribute('role', 'option');
    b.innerHTML = '<span><img alt="" src="' + it.img + '"></span><em></em>';
    b.querySelector('em').textContent = it.title.trim();
    b.addEventListener('click', function () { pick(i); });
    strip.appendChild(b);
  });
  // folder terakhir di strip: menuju daftar semua project
  var all = document.createElement('a');
  all.className = 'gv-th gv-all'; all.href = '#all-projects';
  all.innerHTML = '<span><i class="folder big"></i></span><em>All projects</em>';
  strip.appendChild(all);
  function pick(i) {
    var it = items[i];
    win.querySelector('.gv-prev img').src = it.img;
    win.querySelector('.gv-prev').href = it.href;
    win.querySelector('.gv-open').href = it.href;
    win.querySelector('.gv-kind').textContent = it.tag;
    win.querySelector('.gv-k2').textContent = it.tag;
    win.querySelector('.gv-title').textContent = it.title.trim();
    win.querySelector('.gv-desc').textContent = it.desc.trim();
    win.querySelector('.gv-n').textContent = (i + 1) + ' of ' + items.length;
    [].forEach.call(strip.querySelectorAll('button.gv-th'), function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
  }
  grid.parentNode.replaceChild(win, grid);
  pick(0);
})();

// Gabung table of content ke jendela Highlights: sidebar Finder berisi tag kategori berwarna
(function () {
  var win = document.querySelector('.gv-win'), toc = document.getElementById('projects');
  if (!win || !toc) return;
  var tiles = [].slice.call(toc.querySelectorAll('.tc'));
  var side = document.createElement('nav');
  side.className = 'gv-side';
  var h = '<p class="gv-sh">Favorites</p><a class="gv-si on" href="#highlights"><i class="gv-ic gv-star"></i>Highlights</a>' +
          '<a class="gv-si" href="#all-projects"><i class="gv-ic folder"></i>All projects</a><p class="gv-sh">Tags</p>';
  side.innerHTML = h;
  tiles.forEach(function (t) {
    var lab = t.querySelector('.lab'); if (!lab) return;
    var a = document.createElement('a');
    a.className = 'gv-si gv-tag'; a.href = '#all-projects';
    a.innerHTML = '<i class="gv-dot"></i>';
    a.appendChild(document.createTextNode(lab.textContent.trim()));
    a.querySelector('.gv-dot').style.background = getComputedStyle(lab).backgroundColor;
    a.addEventListener('click', function (e) { e.preventDefault(); t.click(); });
    side.appendChild(a);
  });
  var body = win.querySelector('.gv-body');
  body.insertBefore(side, body.firstChild);
  body.classList.add('has-side');
  toc.classList.add('merged');
  document.querySelectorAll('a[href="#projects"]').forEach(function (a) { a.setAttribute('href', '#highlights'); });
})();

// Link "All projects" (sidebar dan folder di strip) menampilkan semua project lagi kalau sedang tersaring
(function () {
  document.querySelectorAll('.gv-win a[href="#all-projects"]:not(.gv-tag)').forEach(function (a) {
    a.addEventListener('click', function () { var on = document.querySelector('.tc.on'); if (on) on.click(); });
  });
})();

// HP: titik di bawah strip Highlights mengikuti gambar yang dipilih; pinggir pudar hilang saat sudah di ujung
(function () {
  var strip = document.querySelector('.gv-strip'); if (!strip) return;
  var dots = document.createElement('div'); dots.className = 'gv-dots'; dots.setAttribute('aria-hidden', 'true');
  var th = strip.querySelectorAll('.gv-th:not(.gv-all)');
  [].forEach.call(th, function (b) { var i = document.createElement('i'); i.onclick = function () { b.click(); }; dots.appendChild(i); });
  strip.parentNode.insertBefore(dots, strip.nextSibling);
  function sync() { [].forEach.call(th, function (b, k) { dots.children[k].classList.toggle('on', b.classList.contains('on')); }); }
  new MutationObserver(sync).observe(strip, { subtree: true, attributes: true, attributeFilter: ['class'] }); sync();
  [strip, document.querySelector('.gv-side')].forEach(function (el) {
    if (!el) return;
    function end() { el.classList.toggle('end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); }
    el.addEventListener('scroll', end, { passive: true }); window.addEventListener('resize', end); end();
  });
})();

// Hero: kursor di menu klik kanan berpindah pelan ke tiap pilihan; berhenti saat pengunjung mengarahkan kursornya sendiri
(function () {
  var ctx = document.querySelector('#intro .ctx'); if (!ctx) return;
  var items = [].slice.call(ctx.children), i = 2, timer;
  function show(k, real) {
    items.forEach(function (d, j) { d.classList.toggle('hl', j === k); });
    var it = items[k];
    ctx.style.setProperty('--cy', (it.offsetTop + it.offsetHeight / 2 - 5) + 'px');
    ctx.style.setProperty('--cx', (Math.min(it.scrollWidth, it.offsetWidth) * (.62 + (k % 2) * .1)) + 'px');
  }
  function step() {
    i = (i + 1) % items.length; show(i);
    setTimeout(function () { ctx.classList.add('press'); setTimeout(function () { ctx.classList.remove('press'); }, 160); }, 900);
  }
  function start() { stop(); timer = setInterval(step, 1800); }
  function stop() { clearInterval(timer); }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  show(i); start();
  items.forEach(function (d, k) {
    d.addEventListener('mouseenter', function () { stop(); ctx.classList.add('real'); i = k; show(k); });
  });
  ctx.addEventListener('mouseleave', function () { ctx.classList.remove('real'); start(); });
})();
