/* Dekorasi tanaman piksel di tepi halaman (di luar hero).
   Kiri : sulur melingkar tumbuh dari tanah di footer, naik sampai menjadi semak bercabang berdaun di samping "about".
          Di semak menempel ranting patah: klik untuk mematahkannya, lalu ranting jatuh sampai ke tanah.
   Kanan: batang kayu naik dari tanah dengan sulur hijau melilit, ujungnya terpotong (penampang cincin).
   Bawah: akar tertanam di footer.
   Tema terang: kayu marun pekat dengan lubang kosong. Tema gelap: kayu mint (seperti potret titik),
   lubangnya tertutup hijau daun dan coklat seperti tanaman menjalar. */
(function () {
  var P = 6;                                   // 1 piksel seni = 6px layar
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cv = document.createElement('canvas');
  cv.className = 'decor'; cv.setAttribute('aria-hidden', 'true');
  var layer = document.createElement('div');
  layer.className = 'decor-twigs'; layer.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  document.body.appendChild(layer);
  var ctx = cv.getContext('2d');

  var cols = 0, rows = 0, g = null, block = [], apples = [], fallen = {}, groundPx = 0, lastW = 0, lastH = 0;

  /* ---------- Warna ---------- */
  function isDark() { return root.getAttribute('data-theme') !== 'light'; }
  function hex(h, a) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16), a === undefined ? 255 : a]; }
  function palette() {
    var dark = isDark();
    return {
      dark: dark,
      1: dark ? hex('#64ffda', 225) : hex('#3b1414'),          // kayu
      holeG: hex('#3f7d3a'), holeG2: hex('#4f8f3a'),           // isi lubang di tema gelap
      3: dark ? hex('#2f6b3a') : hex('#5a3a22'),               // tanah (gelap: hijau rumput, tanpa coklat)
      10: dark ? hex('#2f4a22') : hex('#3d5227'),              // daun: garis tepi
      11: hex('#5f8a33'), 12: hex('#6f9a42'), 13: hex('#7db53a'), 14: hex('#8fd142')
    };
  }
  function cellColor(pal, v, x, y) {
    if (v === 2) {                                             // lubang kulit kayu
      if (!pal.dark) return null;                              // terang: tetap bolong seperti sketsa
      var h = (((x >> 1) * 73856093) ^ ((y >> 1) * 19349663)) >>> 0;
      return h % 100 < 60 ? pal.holeG : pal.holeG2;            // gelap: ditutup hijau daun (tanpa coklat)
    }
    return pal[v] || null;
  }

  /* ---------- Alat gambar piksel ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makeGrid(w, h) { return { w: w, h: h, d: new Uint8Array(w * h), clip: null }; }
  function get(G, x, y) { return x >= 0 && y >= 0 && x < G.w && y < G.h ? G.d[y * G.w + x] : 0; }
  function put(G, x, y, v) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= G.w || y >= G.h) return;
    if (G.clip && !G.clip(x, y)) return;
    G.d[y * G.w + x] = v;
  }
  function disk(G, cx, cy, r, v) {
    for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (var x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        var dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.15) put(G, x, y, v);
      }
  }
  function bez(p, t) {
    var u = 1 - t;
    if (p.length === 2) return [p[0][0] * u + p[1][0] * t, p[0][1] * u + p[1][1] * t];
    if (p.length === 3) return [u * u * p[0][0] + 2 * u * t * p[1][0] + t * t * p[2][0], u * u * p[0][1] + 2 * u * t * p[1][1] + t * t * p[2][1]];
    return [u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
            u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]];
  }
  function stroke(G, R, pts, w0, w1, v, jit) {
    v = v || 1; jit = jit === undefined ? 0.5 : jit;
    var len = 0;
    for (var i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var steps = Math.max(20, Math.ceil(len * 2.2));
    for (var s = 0; s <= steps; s++) {
      var t = s / steps, q = bez(pts, t), r = (w0 + (w1 - w0) * t) / 2;
      disk(G, q[0] + (R() - 0.5) * jit, q[1] + (R() - 0.5) * jit, Math.max(0.45, r + (R() - 0.5) * jit), v);
    }
  }
  function polyStroke(G, R, pts, w0, w1, v) {
    for (var i = 0; i < pts.length; i++) {
      var t = i / (pts.length - 1);
      disk(G, pts[i][0] + (R() - 0.5) * 0.5, pts[i][1] + (R() - 0.5) * 0.5, Math.max(0.45, (w0 + (w1 - w0) * t) / 2), v || 1);
    }
  }
  // Kulit kayu: lubang & goresan (kode 2), tepi bergerigi, serpihan mencuat
  function bark(G, R, o) {
    o = o || {};
    var hole = o.hole === undefined ? 0.05 : o.hole, streak = o.streak === undefined ? 0.03 : o.streak;
    var splinter = o.splinter === undefined ? 0.04 : o.splinter, nibble = o.nibble === undefined ? 0.06 : o.nibble;
    var src = G.d.slice(), W = G.w, H = G.h;
    function S(x, y) { return x >= 0 && y >= 0 && x < W && y < H && src[y * W + x] === 1; }
    function inner(x, y) { return S(x, y) && S(x + 1, y) && S(x - 1, y) && S(x, y + 1) && S(x, y - 1); }
    var woods = [];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (src[y * W + x] === 1) woods.push(y * W + x);
    for (var i = 0; i < woods.length; i++) {
      var xx = woods[i] % W, yy = (woods[i] / W) | 0, inn = inner(xx, yy);
      if (inn && R() < hole) G.d[woods[i]] = 2;
      else if (!inn && R() < nibble) G.d[woods[i]] = 0;
      else if (!inn && R() < splinter) {
        var dir = !S(xx + 1, yy) ? 1 : !S(xx - 1, yy) ? -1 : 0;
        for (var k = 1, L = 1 + Math.floor(R() * 3); dir && k <= L; k++) if (get(G, xx + dir * k, yy) === 0) put(G, xx + dir * k, yy, 1);
      }
    }
    var ns = Math.round(woods.length * streak);
    for (var n = 0; n < ns; n++) {
      var c = woods[Math.floor(R() * woods.length)], cx = c % W, cy = (c / W) | 0, hz = R() < 0.65, L2 = 2 + Math.floor(R() * 4);
      if (!inner(cx, cy)) continue;
      for (var j = 0; j < L2; j++) {
        var px = cx + (hz ? j : 0), py = cy + (hz ? 0 : j);
        if (!inner(px, py)) break;
        G.d[py * W + px] = 2;
      }
    }
  }
  // Daun runcing: garis tepi gelap + 4 tingkat hijau (kode 10..14)
  function leaf(G, R, cx, cy, len, wid, ang) {
    var ca = Math.cos(ang), sa = Math.sin(ang), m = Math.ceil(Math.max(len, wid)) + 2, cells = [], key = {};
    function uv(x, y) { var dx = x - cx, dy = y - cy; return [(dx * ca + dy * sa) / len, (-dx * sa + dy * ca) / wid]; }
    for (var y = Math.floor(cy - m); y <= cy + m; y++)
      for (var x = Math.floor(cx - m); x <= cx + m; x++) {
        var q = uv(x, y);
        if (Math.abs(q[0]) <= 1 && Math.abs(q[1]) <= 1 - Math.pow(Math.abs(q[0]), 1.7)) { cells.push([x, y]); key[x + ',' + y] = 1; }
      }
    cells.forEach(function (c) {
      var x = c[0], y = c[1];
      if (!key[(x + 1) + ',' + y] || !key[(x - 1) + ',' + y] || !key[x + ',' + (y + 1)] || !key[x + ',' + (y - 1)]) { put(G, x, y, 10); return; }
      var q = uv(x, y), s = 1 - Math.min(1, Math.hypot(q[0] * 0.85, (q[1] + 0.22) * 1.15)) + (R() - 0.5) * 0.1;
      put(G, x, y, s > 0.6 ? 14 : s > 0.4 ? 13 : s > 0.18 ? 12 : 11);
    });
  }

  // Kurva halus (Catmull-Rom) lewat titik-titik kendali, rapat ±0,5 sel
  function smooth(ctrl) {
    var out = [];
    for (var i = 0; i < ctrl.length - 1; i++) {
      var p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      var m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 2));
      for (var k = 0; k < m; k++) {
        var t = k / m, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (j) {
          return 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        }));
      }
    }
    out.push(ctrl[ctrl.length - 1]);
    return out;
  }
  // Tajuk daun bulat ala pohon piksel: tepi bergelombang, bertekstur gumpalan-gumpalan daun kecil
  // (tiap gumpal terang di kiri atas, ada lipatan gelap di batas kanan-bawahnya), garis tepi gelap
  function canopy(G, R, cx, cy, rx, ry, lx) {
    lx = lx || 1;                                                // 1 = cahaya dari kiri, -1 = dari kanan
    var key = {}, list = [], own = {};
    var x0 = Math.floor(cx - rx * 1.3), x1 = Math.ceil(cx + rx * 1.3), y0 = Math.floor(cy - ry * 1.3), y1 = Math.ceil(cy + ry * 1.3);
    var nb = Math.max(7, Math.round((rx + ry) * 0.9)), bumps = [];
    for (var i = 0; i < nb; i++) {
      var a = i / nb * 6.283 + R() * 0.3;
      bumps.push([cx + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * ry * 0.86, Math.min(rx, ry) * (0.26 + R() * 0.12)]);
    }
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry, ok = dx * dx + dy * dy <= 0.86;
      for (var j = 0; !ok && j < bumps.length; j++) { var b = bumps[j]; ok = (x - b[0]) * (x - b[0]) + (y - b[1]) * (y - b[1]) <= b[2] * b[2]; }
      if (ok) { key[x + ',' + y] = 1; list.push([x, y]); }
    }
    var cl = [], sp = 3.6, row = 0;
    for (var gy = y0; gy <= y1; gy += sp, row++)
      for (var gx = x0 + (row % 2 ? sp / 2 : 0); gx <= x1; gx += sp) cl.push([gx + (R() - 0.5) * 1.6, gy + (R() - 0.5) * 1.6]);
    list.forEach(function (c) {
      var bi = 0, bd = 1e9;
      for (var k = 0; k < cl.length; k++) { var ex = c[0] - cl[k][0], ey = c[1] - cl[k][1], d = ex * ex + ey * ey; if (d < bd) { bd = d; bi = k; } }
      own[c[0] + ',' + c[1]] = bi;
    });
    list.forEach(function (c) {
      var x = c[0], y = c[1], k = own[x + ',' + y];
      if (!key[(x + 1) + ',' + y] || !key[(x - 1) + ',' + y] || !key[x + ',' + (y + 1)] || !key[x + ',' + (y - 1)]) { put(G, x, y, 10); return; }
      var ldx = x - cl[k][0], ldy = y - cl[k][1];
      var local = 1 - Math.hypot(ldx * lx + 0.9, ldy + 0.9) / 3.2;
      var glob = 0.5 - 0.45 * lx * (x - cx) / rx - 0.5 * (y - cy) / ry;   // cahaya dari atas, sisi lx
      var s = glob * 0.7 + local * 0.36 - 0.1 + (R() - 0.5) * 0.1;
      var kb = own[x + ',' + (y + 1)], kr = own[(x + lx) + ',' + y];
      if ((kb !== undefined && kb !== k && ldy > 0.3) || (kr !== undefined && kr !== k && ldx * lx > 0.3)) s -= 0.35;
      put(G, x, y, s > 0.72 ? 14 : s > 0.52 ? 13 : s > 0.3 ? 12 : 11);
    });
  }

  /* ---------- Ukur halaman ---------- */
  function box(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect(), sy = window.scrollY;
    return { l: r.left, r: r.right, t: r.top + sy, b: r.bottom + sy };
  }

  /* ---------- Susun semua tanaman ---------- */
  function build() {
    cv.style.height = '0px'; layer.style.height = '0px';
    var docW = root.clientWidth;
    var hero = box(document.querySelector('.hero')), about = box(document.getElementById('tentang'));
    var wrap = box(document.querySelector('#tentang .wrap')), xp = box(document.getElementById('pengalaman'));
    var foot = box(document.querySelector('.footer'));
    if (!hero || !about || !wrap || !foot) return;
    var docH = Math.max(document.body.scrollHeight, foot.b);
    lastW = docW; lastH = docH;

    cols = Math.floor(docW / P); rows = Math.floor(docH / P);
    var G = makeGrid(cols, rows), R = rng(20261211);
    function c(v) { return Math.round(v / P); }

    // Area terlarang: hero, kolom konten, dan isi footer
    var heroB = c(hero.b) + 1, conL = c(wrap.l) - 1, conR = c(wrap.r) + 1, footT = c(foot.t), footB = c(foot.b);
    // ukur teks footer saja (paragrafnya blok selebar layar, jadi pakai Range agar akar di sisi tidak ikut terpotong)
    var fp = document.querySelector('.footer p'), fpBox = null;
    if (fp) { var rg = document.createRange(); rg.selectNodeContents(fp); var rr = rg.getBoundingClientRect(); fpBox = { l: rr.left, r: rr.right, t: rr.top + window.scrollY, b: rr.bottom + window.scrollY }; }
    var sc = document.querySelector('.footer .social'), scBox = null;
    if (sc && sc.children.length) { var a0 = sc.children[0].getBoundingClientRect(), a1 = sc.children[sc.children.length - 1].getBoundingClientRect(); scBox = { l: a0.left, r: a1.right, t: a0.top + window.scrollY, b: a0.bottom + window.scrollY }; }
    var fc = [scBox, fpBox].filter(Boolean);
    if (!fc.length) fc = [{ l: docW / 2, r: docW / 2, t: foot.t, b: foot.t }];
    var fx0 = Math.min.apply(null, fc.map(function (b) { return b.l; })) - 18, fx1 = Math.max.apply(null, fc.map(function (b) { return b.r; })) + 18;
    var fy0 = Math.min.apply(null, fc.map(function (b) { return b.t; })) - 10, fy1 = Math.max.apply(null, fc.map(function (b) { return b.b; })) + 10;
    G.clip = function (x, y) {
      if (y < heroB) return false;
      if (y < footT && x >= conL && x <= conR) return false;
      if (x >= c(fx0) && x <= c(fx1) && y >= c(fy0) && y <= c(fy1)) return false;
      return true;
    };

    var gL = c(wrap.l), gR = cols - c(wrap.r), ground = footT;
    groundPx = ground * P;
    var sides = gL >= 14;                       // layar sempit: tanaman samping disembunyikan
    var twigSpots = [];

    function soil(x0, x1) { for (var x = Math.max(0, x0); x <= Math.min(cols - 1, x1); x++) { put(G, x, ground, 3); if (R() < 0.7) put(G, x, ground + 1, 3); if (R() < 0.25) put(G, x, ground + 2, 3); } }
    // Akar tipis & panjang yang merambat menyamping di bawah tanah (sedikit saja, tidak ramai)
    function roots(x, reach, depth, s) {
      var plan = [[Math.PI / 2, 0.7 * depth], [0.45, reach], [Math.PI - 0.45, reach], [0.9, reach * 0.6], [Math.PI - 0.9, reach * 0.55]];
      plan.forEach(function (rp, i) {
        var a = rp[0] + (R() - 0.5) * 0.3, aim = i === 0 ? Math.PI / 2 : Math.cos(rp[0]) > 0 ? 0.18 : Math.PI - 0.18;
        var px = x + Math.cos(a) * 1.5, py = ground + 1, L = rp[1] * (0.75 + R() * 0.35), pts = [[px, py]];
        for (var k = 0; k < L; k++) {
          a += (R() - 0.5) * 0.45 + (aim - a) * 0.07;
          px += Math.cos(a); py += Math.sin(a);
          if (py > ground + depth) { py = ground + depth; a = Math.cos(a) > 0 ? -0.1 : Math.PI + 0.1; }
          if (py < ground + 2) { py = ground + 2; a = Math.cos(a) > 0 ? 0.3 : Math.PI - 0.3; }
          pts.push([px, py]);
          if (k === Math.round(L * 0.55) && R() < 0.75) {        // satu rambut akar kecil
            var sa = a + (R() < 0.5 ? 0.9 : -0.9), qx = px, qy = py, hair = [];
            for (var m = 0; m < 4 + R() * 4; m++) { sa += (R() - 0.5) * 0.4; qx += Math.cos(sa); qy += Math.sin(sa); hair.push([qx, qy]); }
            polyStroke(G, R, hair, 1, 1, 1);
          }
        }
        polyStroke(G, R, pts, (i === 0 ? 2.4 : 2) * s + 0.4, 1, 1);
      });
    }

    if (sides) {
      var s = Math.max(0.55, Math.min(1.2, gL / 40));
      var footDepth = Math.max(8, (footB - footT) * 0.8);

      /* Pohon bonsai ramping yang meliuk dari tanah, bercabang dua, dililit sulur berdaun,
         ujungnya mahkota gumpalan daun. Digambar dalam koordinat lokal u (0 = tepi luar layar,
         makin besar makin dekat konten), lalu dicerminkan untuk sisi kanan. */
      function bonsai(side, m, topY, span, seedOff, s, nApples) {
        var T = makeGrid(m, rows), R2 = rng(20261211 + seedOff);
        function X(u) { return side < 0 ? Math.round(u) : cols - 1 - Math.round(u); }
        T.clip = function (x, y) { return G.clip(X(x), y); };
        var edge = m - 6, lo = 3 + 2 * s, hi = edge - 3 - 2 * s, x0 = m * (side < 0 ? 0.42 : 0.48);
        var DR = Math.min((edge - 4) / 2.3, m * 0.33, 11 * s + 3);
        topY = Math.max(topY, heroB + DR * 1.6 + 3);
        var crownBase = topY + Math.max(DR * 3 + 4, span * 0.55);
        function clampX(x) { return Math.max(lo, Math.min(hi, x)); }
        function room(x, sd) { return sd < 0 ? x - 2 : edge - 1 - x; }
        function nearY(path, y) { var best = path[0]; path.forEach(function (p) { if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p; }); return best; }
        var pads = [], branches = [], crownBr = [];
        function branch(p, sd, L, lift, w) {
          var end = [p[0] + sd * L, p[1] - lift];
          stroke(T, R2, [[p[0], p[1]], [p[0] + sd * L * 0.45, p[1] - lift - 2 - R2() * 2], end], w, 1, 1, 0.3);
          var b = { p: p, side: sd, L: L, end: end }; branches.push(b);
          return b;
        }

        // batang utama: meliuk kiri-kanan, tidak lurus
        var nSeg = Math.max(6, Math.round((ground - topY) / 40)), ctrl = [[x0, ground + 2]], sd = R2() < 0.5 ? -1 : 1;
        for (var i = 1; i <= nSeg; i++) {
          var amp = m * (0.15 + R2() * 0.16) * (R2() < 0.22 ? 1.4 : 1);
          ctrl.push([clampX(i === nSeg ? x0 + sd * m * 0.05 : x0 + sd * amp), ground + 2 - (ground + 2 - topY) * i / nSeg]);
          sd = -sd;
        }
        var trunk = smooth(ctrl), topP = trunk[trunk.length - 1], W0 = 3.4 * s + 0.6, W1 = 1.8 * s + 0.4;
        polyStroke(T, R2, trunk, W0, W1, 1);

        // batang kedua yang memisah di bawah dan berakhir di tengah halaman
        var sp0 = trunk[Math.floor(trunk.length * (side < 0 ? 0.28 : 0.4))], top2 = sp0[1] - (sp0[1] - topY) * 0.5;
        var n2 = Math.max(3, Math.round((sp0[1] - top2) / 38)), c2 = [sp0], s2 = sp0[0] > x0 ? -1 : 1;
        for (var j = 1; j <= n2; j++) { c2.push([clampX(x0 + s2 * m * (0.12 + R2() * 0.14)), sp0[1] - (sp0[1] - top2) * j / n2]); s2 = -s2; }
        var twin = smooth(c2), topT = twin[twin.length - 1];
        polyStroke(T, R2, twin, 2.3 * s + 0.4, 1.4 * s + 0.3, 1);

        // satu sulur spiral kecil (5)
        var v0 = trunk[Math.floor(trunk.length * (side < 0 ? 0.2 : 0.62))], ss = room(v0[0], -1) > room(v0[0], 1) ? -1 : 1, spiral = [], rad = 5 * s + 1;
        for (var q = 0; q <= 100; q++) {
          var t = q / 100, a = (ss > 0 ? Math.PI : 0) + ss * t * 1.6 * 6.283, r = rad * (1 - t * 0.85);
          spiral.push([v0[0] + ss * rad + Math.cos(a) * r, v0[1] - 3 + Math.sin(a) * r]);
        }
        polyStroke(T, R2, spiral, 1.6 * s, 1, 1);

        // cabang samping berdaun, jarang-jarang saja
        for (var by = ground - (side < 0 ? 50 : 85); by > crownBase + 25; by -= 95 + R2() * 30) {
          var p = nearY(trunk, by), d = room(p[0], -1) > room(p[0], 1) ? -1 : 1, L = Math.min(room(p[0], d) * 0.75, 10 * s + 4);
          if (L < 5) continue;
          var b = branch(p, d, L, 2 + R2() * 3, 1.8 * s + 0.3);
          pads.push([b.end[0], b.end[1], Math.max(4.5, Math.min(L * 0.65, 7.5 * s + 1.5))]);
        }
        // mahkota batang kedua
        var pT = nearY(twin, topT[1] + (sp0[1] - topT[1]) * 0.15), dT = room(pT[0], -1) > room(pT[0], 1) ? -1 : 1, LT = Math.min(room(pT[0], dT) * 0.7, 9 * s + 3);
        if (LT >= 4) { var bT = branch(pT, dT, LT, 2, 1.5 * s + 0.3); pads.push([bT.end[0], bT.end[1], Math.max(4.5, LT * 0.6)]); }
        pads.push([topT[0], topT[1], Math.min(m * 0.25, 6.5 * s + 2.5)]);

        // mahkota utama: dua tingkat cabang mendatar + satu kubah daun besar di puncak
        [0.12].forEach(function (f, k) {
          var p = nearY(trunk, crownBase - (crownBase - topY) * f), d = (k === 0) === (side < 0) ? -1 : 1;
          if (room(p[0], d) < 7) d = -d;
          var L = Math.min(room(p[0], d) * 0.85, m * 0.45);
          if (L < 5) return;
          var b = branch(p, d, L, 1 + R2() * 3, 2.2 * s + 0.3); crownBr.push(b);
          pads.push([b.end[0], b.end[1], Math.max(5, L * 0.6 + 1.5)]);
        });
        bark(T, R2, { hole: 0.05, streak: 0.03 });
        // tajuk bulat di ujung tiap cabang; ujung cabang masuk ke bagian bawah tajuk
        var crowns = [];
        function canIn(x, yEnd, rx) {
          rx = Math.max(4.5, Math.min(rx, (edge - 4) / 2.3)); var ry = rx * 0.82;
          var cx = Math.max(rx * 1.15 + 1, Math.min(edge - 1 - rx * 1.15, x)), cy = yEnd - ry * 0.55;
          canopy(T, R2, cx, cy, rx, ry, side < 0 ? 1 : -1); crowns.push({ x: cx, y: cy, rx: rx, ry: ry });
        }
        pads.sort(function (p, q) { return p[1] - q[1]; }).forEach(function (pd) { canIn(pd[0], pd[1], pd[2]); });
        canIn(topP[0], topP[1], DR);

        // sulur hijau merambat melilit batang, dengan daun kecil
        var ph = R2() * 6.28;
        for (var k = 6; k < trunk.length - 12; k++) {
          var pp = trunk[k], tt = k / trunk.length, half = (W0 * (1 - tt) + W1 * tt) / 2, wv = Math.sin(k * 0.05 + ph), ox = pp[0] + wv * (half + 0.8);
          if (T.d[Math.round(pp[1]) * m + Math.round(ox)] >= 10) continue;    // jangan timpa gumpalan daun
          put(T, ox, pp[1], 11);
          if (k % 28 === 0) { var la = wv > 0 ? -0.5 : Math.PI + 0.5; leaf(T, R2, ox + Math.cos(la) * 2.6, pp[1] + Math.sin(la) * 2.6, 2.8 * s + 0.4, 1.6 * s + 0.3, la); }
        }

        // salin ke kanvas utama (dicerminkan untuk sisi kanan)
        for (var y = 0; y < rows; y++) for (var x = 0; x < m; x++) { var v = T.d[y * m + x]; if (v) G.d[y * cols + X(x)] = v; }
        // apel menggantung dari bagian bawah tajuk, mulai dari tajuk paling atas
        var spots = [], lim = side < 0 ? [1, edge] : [cols - 1 - edge, cols - 2];
        crowns.sort(function (p, q) { return p.y - q.y; }).forEach(function (cw) {
          [-0.38, 0.42].forEach(function (f, k) {
            if (spots.length >= nApples || (k && cw.rx < 7)) return;
            spots.push({ x: X(cw.x + f * cw.rx), y: Math.round(cw.y + cw.ry * (0.55 + 0.1 * k)), minX: lim[0], maxX: lim[1] });
          });
        });
        return { base: X(x0), spots: spots };
      }

      var left = bonsai(-1, gL, Math.max(heroB + 9, c(about.t) + 7), c(about.b) - c(about.t), 0, s, 3);
      left.spots.forEach(function (p) { twigSpots.push(p); });
      roots(left.base, gL * 0.8 + 10, footDepth, s);

      // KANAN: bonsai yang sama gayanya, tapi susunan cabangnya beda dan puncaknya di samping "experience"
      if (gR >= 14 && xp) {
        var sR = Math.max(0.55, Math.min(1.2, gR / 40));
        var right = bonsai(1, gR, Math.max(heroB + 9, c(xp.t) + 6), Math.min(60, (c(xp.b) - c(xp.t)) * 0.4), 4242, sR, 2);
        right.spots.forEach(function (p) { twigSpots.push(p); });
        roots(right.base, gR * 0.8 + 10, footDepth, sR);
      }
    } else {
      // layar sempit: hanya akar kecil di dua sudut footer
      soil(0, 14); soil(cols - 15, cols);
      roots(6, 16, Math.max(6, (footB - footT) * 0.6), 0.6);
      roots(cols - 7, 16, Math.max(6, (footB - footT) * 0.6), 0.6);
    }
    if (sides) {                                 // garis tanah + rumput selebar layar di atas footer
      var keep = G.clip; G.clip = function (x, y) { return y >= heroB; };
      for (var gx = 0; gx < cols; gx++) {
        if (get(G, gx, ground) === 1) continue;    // biarkan batang tetap menembus tanah
        put(G, gx, ground, 3); if (R() < 0.6 && get(G, gx, ground + 1) !== 1) put(G, gx, ground + 1, 3);
        if (R() < 0.4) put(G, gx, ground - 1, R() < 0.5 ? 12 : 13);
        if (R() < 0.1) put(G, gx, ground - 2, 13);
      }
      G.clip = keep;
    }
    bark(G, R, { hole: 0.03, streak: 0.02, splinter: 0, nibble: 0 });   // tekstur akar

    g = G;
    cv.width = cols; cv.height = rows;
    cv.style.width = cols * P + 'px'; cv.style.height = rows * P + 'px';
    layer.style.width = docW + 'px'; layer.style.height = rows * P + 'px';
    paint();
    makeApples(twigSpots);
  }

  function paint() {
    if (!g) return;
    var pal = palette(), img = ctx.createImageData(cols, rows), d = img.data;
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
      var v = g.d[y * cols + x]; if (!v) continue;
      var col = cellColor(pal, v, x, y); if (!col) continue;
      var o = (y * cols + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = col[3];
    }
    ctx.putImageData(img, 0, 0);
    apples.forEach(paintApple);
    if (hand) paintHand(hand);
  }

  /* ---------- Buah apel: klik beberapa kali sampai lepas, lalu jatuh, memantul, dan menggelinding di tanah ---------- */
  var AW = 12, AH = 13, AP = 4, HITS = 3, HP = 3, hand = null, cur = null;
  // merah bergradasi: cahaya dari kiri atas (5 = kilau) ke bayangan kanan bawah (1)
  var RED = { o: hex('#4a0c12'), 1: hex('#7d141b'), 2: hex('#a81d24'), 3: hex('#d4302f'), 4: hex('#f2584c'), 5: hex('#ffc1b0') };
  var APPLE = (function () {
    var m = [];
    // badan apel: bulat agak melebar di atas, menyempit di bawah, dengan lekukan di pangkal tangkai
    function body(x, y) {
      var dy = (y - 7.4) / 4.9, dx = (x - 5.5) / 5.2 * (1 + Math.max(0, dy) * 0.2);
      var dip = (x - 5.5) * (x - 5.5) + (y - 2.4) * (y - 2.4) < 2.1;
      return dx * dx + dy * dy <= 1 && !dip;
    }
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) {
      var v = 0;
      if (body(x, y)) {
        if (!body(x + 1, y) || !body(x - 1, y) || !body(x, y + 1) || !body(x, y - 1)) v = 'o';
        else { var s = 1 - Math.hypot((x - 3.4) * 0.9, y - 5.6) / 7.2; v = s > 0.84 ? 5 : s > 0.64 ? 4 : s > 0.42 ? 3 : s > 0.2 ? 2 : 1; }
      }
      m.push(v);
    }
    function set(x, y, v) { m[y * AW + x] = v; }
    set(6, 0, 'w'); set(6, 1, 'w'); set(5, 2, 'w'); set(5, 3, 'w');            // tangkai melengkung
    // daun kecil bergradasi: terang di atas, gelap di pangkal & tepi bawah
    set(8, 0, 13); set(9, 0, 14); set(10, 0, 10);
    set(7, 1, 12); set(8, 1, 13); set(9, 1, 14); set(10, 1, 13); set(11, 1, 10);
    set(7, 2, 11); set(8, 2, 12); set(9, 2, 12); set(10, 2, 10);
    set(8, 3, 10); set(9, 3, 10);
    return m;
  })();
  var HAND = [                       // ikon tangan menunjuk (petunjuk "klik di sini")
    '....KK......',
    '...KWWK.....',
    '...KWWK.....',
    '...KWWKKKKKK',
    '...KWWKWWKWK',
    '.KKKWWWWWWWK',
    'KWWKWWWWWWWK',
    'KWWWWWWWWWWK',
    '.KWWWWWWWWWK',
    '..KWWWWWWWK.',
    '...KWWWWWK..',
    '...KKKKKKK..'
  ];
  function paintApple(ap) {
    var pal = palette(), c2 = ap.el.getContext('2d'), img = c2.createImageData(AW, AH), d = img.data;
    APPLE.forEach(function (v, i) {
      var col = v === 'w' ? pal[1] : (v === 'o' || (v >= 1 && v <= 5)) ? RED[v] : v ? pal[v] : null;
      if (!col) return;
      d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
    });
    c2.putImageData(img, 0, 0);
  }
  function paintHand(el) {
    var dark = isDark(), K = dark ? hex('#64ffda') : hex('#0a192f'), Wc = dark ? hex('#0a192f') : hex('#ffffff');
    var c2 = el.getContext('2d'), img = c2.createImageData(12, 12), d = img.data;
    HAND.forEach(function (row, y) {
      for (var x = 0; x < 12; x++) {
        var ch = row[x], col = ch === 'K' ? K : ch === 'W' ? Wc : null; if (!col) continue;
        var o = (y * 12 + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    });
    c2.putImageData(img, 0, 0);
  }
  // posisi: saat menggantung, titik acuannya pangkal tangkai (bx, by); saat jatuh, titik tengah (x, y)
  function place(ap) {
    if (ap.down) { ap.el.style.left = (ap.x - AW * AP / 2) + 'px'; ap.el.style.top = (ap.y - AH * AP / 2) + 'px'; }
    else {
      ap.el.style.left = (ap.bx - AW * AP / 2) + 'px'; ap.el.style.top = ap.by + 'px';
      if (hand && ap === cur) { hand.style.left = (ap.bx - 6 * HP) + 'px'; hand.style.top = (ap.by + AH * AP + 4) + 'px'; }
    }
    ap.el.style.setProperty('--r', ap.a + 'rad');
  }
  function floorY() { return groundPx + P - AH * AP / 2; }
  function makeApples(spots) {
    apples.forEach(function (ap) { ap.el.remove(); }); apples = [];
    if (!hand) { hand = document.createElement('canvas'); hand.className = 'twig-hint'; hand.width = hand.height = 12; hand.style.width = hand.style.height = 12 * HP + 'px'; layer.appendChild(hand); paintHand(hand); }
    spots.forEach(function (sp, i) {
      var el = document.createElement('canvas'); el.className = 'twig apple'; el.width = AW; el.height = AH;
      el.style.width = AW * AP + 'px'; el.style.height = AH * AP + 'px'; el.title = 'Click a few times to pick the apple';
      var ap = { id: i, el: el, bx: sp.x * P, by: sp.y * P - P, a: 0, hits: 0, down: false, minX: sp.minX * P + AW * AP / 2, maxX: sp.maxX * P - AW * AP / 2 };
      if (fallen[i]) { ap.down = true; ap.x = fallen[i].x; ap.y = floorY(); ap.a = fallen[i].a; el.classList.add('down'); }
      paintApple(ap); place(ap);
      el.addEventListener('click', function () { hit(ap); });
      el.addEventListener('animationend', function () { el.classList.remove('hit'); });
      layer.appendChild(el); apples.push(ap);
    });
    pickHint();
  }
  // tangan petunjuk hanya di apel pertama; setelah apel itu jatuh, petunjuknya hilang
  function pickHint() {
    cur = apples[0] && !apples[0].down ? apples[0] : null;
    if (!hand) return;
    hand.style.display = cur ? '' : 'none';
    if (cur) place(cur);
  }
  function hit(ap) {
    if (ap.down) return;
    ap.hits++;
    bits(ap);
    if (ap.hits >= HITS) return drop(ap);
    ap.el.classList.remove('hit'); void ap.el.offsetWidth; ap.el.classList.add('hit');   // berayun di tangkainya
  }
  // serpihan daun kecil yang rontok tiap kali apel diklik
  function bits(ap) {
    if (reduce) return;
    var pal = palette();
    for (var n = 0; n < 3; n++) (function () {
      var col = pal[11 + Math.floor(Math.random() * 4)], el = document.createElement('i'); el.className = 'chip';
      el.style.background = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
      var x = ap.bx + (Math.random() - 0.5) * 20, y = ap.by, vx = (Math.random() - 0.5) * 140, vy = -50 - Math.random() * 80, t0 = performance.now(), last = t0;
      layer.appendChild(el);
      (function step(now) {
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        vy += 1200 * dt; vx *= 0.98; x += vx * dt; y += vy * dt;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        el.style.opacity = Math.max(0, 1 - (now - t0) / 800);
        if (now - t0 < 800) requestAnimationFrame(step); else el.remove();
      })(t0);
    })();
  }
  function drop(ap) {
    ap.down = true; ap.el.classList.add('down');
    ap.x = ap.bx; ap.y = ap.by + AH * AP / 2;
    pickHint(); place(ap);
    var vx = (Math.random() - 0.5) * 60, vy = 0, floor = floorY(), rad = 5 * AP, bounced = 0, rolling = false;
    function rest() { ap.y = floor; place(ap); fallen[ap.id] = { x: ap.x, a: ap.a }; }
    if (reduce) { ap.a = 0; return rest(); }
    var last = performance.now();
    (function step(now) {
      var left = Math.min(0.25, (now - last) / 1000); last = now;
      while (left > 0) {
        var dt = Math.min(1 / 60, left); left -= dt;
        if (!rolling) {
          vy += 1700 * dt; ap.y += vy * dt; ap.x += vx * dt; ap.a += vx * dt / rad;
          if (ap.y >= floor) {
            ap.y = floor; bounced++;
            if (bounced === 1 && vx * vx < 900) vx = (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 40);   // menggelinding setelah jatuh
            vy = -Math.abs(vy) * 0.32;
            if (bounced > 2 || Math.abs(vy) < 60) rolling = true;
          }
        } else {
          var f = 140 * dt;                                   // gesekan rumput
          vx = Math.abs(vx) <= f ? 0 : vx - Math.sign(vx) * f;
          ap.x += vx * dt; ap.a += vx * dt / rad;
          if (vx === 0) { return rest(); }
        }
        if (ap.x < ap.minX || ap.x > ap.maxX) { ap.x = Math.max(ap.minX, Math.min(ap.maxX, ap.x)); vx = -vx * 0.4; }
      }
      place(ap);
      requestAnimationFrame(step);
    })(last);
  }

  /* ---------- Pemicu ---------- */
  var tid;
  function later() { clearTimeout(tid); tid = setTimeout(build, 220); }
  window.addEventListener('resize', function () { if (root.clientWidth !== lastW) later(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () {
    var h = document.body.scrollHeight;
    if (Math.abs(h - lastH) > 8 || root.clientWidth !== lastW) later();
  }).observe(document.body);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (document.readyState === 'complete') build(); else window.addEventListener('load', build);
})();
