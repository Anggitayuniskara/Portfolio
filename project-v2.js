// Halaman project sebagai jendela dokumen ala macOS: bilah judul, daftar isi di samping, isi di kanan
(function () {
  var post = document.querySelector('main.post');
  if (!post) return;
  var h1 = post.querySelector('.post-header h1');
  var tag = post.querySelector('.post-header .project-tag');
  var meta = post.querySelector('.post-header .post-meta');
  var file = (h1 ? h1.textContent : document.title).trim().replace(/\s+/g, ' ');

  // bilah jendela
  var bar = document.createElement('div');
  bar.className = 'doc-bar';
  bar.innerHTML = '<span class="tl"><i></i><i></i><i></i></span><span class="doc-title"></span><a class="doc-close" href="index.html#all-projects" title="Back to projects">✕</a>';
  bar.querySelector('.doc-title').textContent = file.length > 70 ? file.slice(0, 68) + '…' : file;

  // daftar isi dari judul bagian
  var side = document.createElement('aside');
  side.className = 'doc-side';
  var info = '<p class="doc-side-h">Project</p>';
  if (tag) info += '<p class="doc-chip">' + tag.textContent + '</p>';
  if (meta) info += '<p class="doc-date">' + meta.textContent + '</p>';
  side.innerHTML = info + '<p class="doc-side-h">Contents</p>';
  var ul = document.createElement('ul');
  post.querySelectorAll('.post-content h2').forEach(function (h, i) {
    if (!h.id) h.id = 'bagian-' + (i + 1);
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + h.id; a.textContent = h.textContent;
    li.appendChild(a); ul.appendChild(li);
  });
  side.appendChild(ul);
  var back = document.createElement('a');
  back.className = 'doc-back'; back.href = 'index.html#all-projects'; back.textContent = '← All projects';
  side.appendChild(back);

  // susun ulang: jendela > bilah + (samping | isi)
  var win = document.createElement('div');
  win.className = 'doc-win';
  var body = document.createElement('div');
  body.className = 'doc-body';
  var main = document.createElement('div');
  main.className = 'doc-main';
  while (post.firstChild) main.appendChild(post.firstChild);
  body.appendChild(side); body.appendChild(main);
  win.appendChild(bar); win.appendChild(body);
  post.appendChild(win);
  post.classList.add('as-doc');

  // tandai bagian yang sedang dibaca
  var links = side.querySelectorAll('ul a');
  window.addEventListener('scroll', function () {
    var cur = null;
    post.querySelectorAll('.post-content h2').forEach(function (h) { if (h.getBoundingClientRect().top < 140) cur = h.id; });
    links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
  }, { passive: true });
})();


// Tandai kolom angka supaya rata kanan dan digit sejajar
(function () {
  var re = /^[\s\d.,%+\-–−±<>~≈()×/]*\d[\s\d.,%+\-–−±<>~≈()×/]*(ha|km²|km|m|°C|mm|t|ton|jiwa|%)?$/i;
  [].forEach.call(document.querySelectorAll('table.data-table'), function (t) {
    var rows = [].slice.call(t.querySelectorAll('tbody tr')); if (!rows.length) return;
    var n = Math.max.apply(null, rows.map(function (r) { return r.cells.length; }));
    for (var c = 1; c < n; c++) {
      var cells = rows.map(function (r) { return r.cells[c]; }).filter(function (x) { return x && x.textContent.trim() && x.textContent.trim() !== '—'; });
      if (cells.length && cells.every(function (x) { return re.test(x.textContent.trim()); })) {
        rows.forEach(function (r) { if (r.cells[c]) r.cells[c].classList.add('num'); });
        var th = t.tHead && t.tHead.rows[0] && t.tHead.rows[0].cells[c]; if (th) th.classList.add('num');
      }
    }
  });
})();

// Slider web app: bagian kiri thumb terisi biru seperti slider macOS
(function () {
  var rs = [].slice.call(document.querySelectorAll('input[type=range].rg')); if (!rs.length) return;
  function fill(r) { var a = +r.min || 0, b = +r.max || 100; r.style.setProperty('--p', ((r.value - a) / (b - a) * 100) + '%'); }
  rs.forEach(function (r) { fill(r); r.addEventListener('input', function () { fill(r); }); });
  document.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(function () { rs.forEach(fill); }, 30); });
})();

// Tabel yang isinya teks saja (tanpa kolom angka) diberi gaya lebih lapang
(function () {
  [].forEach.call(document.querySelectorAll('table.data-table'), function (t) { if (!t.querySelector('td.num')) t.classList.add('txt-table'); });
})();
