// Hanya aktif saat dibuka langsung dari file: fetch ke assets/data dibaca dari salinan .js
(function () {
  if (location.protocol !== 'file:' || !window.fetch) return;
  // OpenStreetMap menolak ubin peta tanpa alamat asal (file://), jadi ubin OSM diganti Esri World Street Map
  var _L;
  try {
    Object.defineProperty(window, 'L', { configurable: true, get: function () { return _L; }, set: function (v) {
      _L = v;
      if (v && v.TileLayer && !v.TileLayer.__osm) {
        v.TileLayer.__osm = true;
        var asal = v.TileLayer.prototype.getTileUrl;
        v.TileLayer.prototype.getTileUrl = function (c) {
          return asal.call(this, c).replace(/^https?:\/\/([abc]\.)?tile\.openstreetmap\.org\/(\d+)\/(\d+)\/(\d+)\.png.*$/, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/$2/$4/$3');
        };
      }
    } });
  } catch (e) {}
  var asli = window.fetch.bind(window);
  window.fetch = function (url, opt) {
    var u = typeof url === 'string' ? url : (url && url.url) || '';
    var m = u.replace(/^\.\//, '').split('?')[0].match(/(?:^|\/)(assets\/data\/.+)$/);
    if (!m) return asli(url, opt);
    var key = decodeURIComponent(m[1]);
    function jawab() {
      var v = (window.__D || {})[key];
      if (!v) return Promise.reject(new TypeError('data tidak ada: ' + key));
      if (v.t !== undefined) return Promise.resolve(new Response(v.t, { status: 200 }));
      var bin = atob(v.b), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return Promise.resolve(new Response(arr, { status: 200 }));
    }
    if (window.__D && window.__D[key]) return jawab();
    return new Promise(function (ok, gagal) {
      var sc = document.createElement('script');
      sc.src = key.replace(/^assets\/data\//, 'assets/data-js/') + '.js';
      sc.onload = function () { jawab().then(ok, gagal); };
      sc.onerror = function () { gagal(new TypeError('gagal memuat ' + key)); };
      document.head.appendChild(sc);
    });
  };
})();

// Gambar yang pikselnya dibaca (peta interaktif, model 3D) dimuat sebagai data URL saat file://, supaya kanvas tidak dianggap tercemar
(function () {
  if (location.protocol !== 'file:') return;
  var DAFTAR = ["assets/maps/ciliwung-banding.png", "assets/maps/ciliwung-grafik.png", "assets/maps/ciliwung-rgb.jpg", "assets/maps/ciliwung-sel.png", "assets/maps/coral-dhw-2024.png", "assets/maps/coral-dhw-2026.png", "assets/maps/coral-dhw-series.png", "assets/maps/coral-importance.png", "assets/maps/mangrove-web-mangrove.png", "assets/maps/mangrove-web-tutupan.png", "assets/maps/merauke-bukaan.png", "assets/maps/merauke-grafik.png", "assets/maps/merauke-rgb-2022.jpg", "assets/maps/merauke-rgb-2026.jpg", "assets/maps/morowali-bukaan-grafik.png", "assets/maps/morowali-bukaan-tampilan.png", "assets/maps/morowali-kekeruhan.png", "assets/maps/morowali-rgb-2019.jpg", "assets/maps/morowali-rgb-2026.jpg", "assets/maps/sleman-3d-texture.png", "assets/maps/terrain-hillshade.png", "assets/maps/terrain-lereng.jpg", "assets/maps/terrain-lereng.png", "assets/maps/terrain-model.png"];
  var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (!d || !d.set) return;
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) {
    var s = String(v).replace(/^\.\//, '').split('?')[0];
    // ubin data aplikasi (EUDR, AMDAL) juga dibaca pikselnya: ambil dari salinan .js di assets/data-js
    var dm = s.match(/(?:^|\/)(assets\/data\/.+\.(png|jpe?g))$/i);
    if (dm) {
      var dk = decodeURIComponent(dm[1]), el0 = this, mime = /png$/i.test(dk) ? 'image/png' : 'image/jpeg';
      var pasang = function () { var o = (window.__D || {})[dk]; d.set.call(el0, o && o.b ? 'data:' + mime + ';base64,' + o.b : v); };
      if ((window.__D || {})[dk]) return pasang();
      var sd = document.createElement('script');
      sd.src = dk.replace(/^assets\/data\//, 'assets/data-js/') + '.js';
      sd.onload = pasang; sd.onerror = function () { d.set.call(el0, v); };
      (document.head || document.documentElement).appendChild(sd);
      return;
    }
    var m = s.match(/(?:^|\/)(assets\/maps\/.+)$/);
    var key = m && decodeURIComponent(m[1]);
    if (!key || DAFTAR.indexOf(key) < 0) return d.set.call(this, v);
    var el = this, I = window.__I || {};
    if (I[key]) return d.set.call(el, I[key]);
    var sc = document.createElement('script');
    sc.src = key.replace(/^assets\/maps\//, 'assets/img-js/') + '.js';
    sc.onload = function () { d.set.call(el, (window.__I || {})[key] || v); };
    sc.onerror = function () { d.set.call(el, v); };
    (document.head || document.documentElement).appendChild(sc);
  } });
})();
