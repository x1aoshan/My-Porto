/* Mini game in the hero section: a Mario-style platformer.
   A purple ghost character (own pixel art), thin platforms, a red enemy that throws logs,
   and apples to collect. Falling or getting hit by a log ends the game. */
(function () {
  var hero = document.getElementById('beranda');
  var cv = document.getElementById('game');
  if (!hero || !cv) return;
  var ctx = cv.getContext('2d');
  var root = document.documentElement;
  var btn = document.getElementById('gameBtn');
  var infoBtn = document.getElementById('gameInfo');
  var howto = document.getElementById('howto');
  var hud = document.getElementById('hud');
  var over = document.getElementById('gameOver');
  var overTitle = document.getElementById('overTitle');
  var overText = document.getElementById('overText');
  var retry = document.getElementById('retry');
  /* ---------- Sprite piksel ----------
     Karakter asli: hantu ungu bertelinga bulat, mata besar, pipi merah muda, senyum bertaring kecil.
     K garis, B badan, L ungu muda (telinga), R pipi, W putih mata/taring.
     Musuh: E merah, e merah tua, Y tanduk. */
  var PAL = { K: '#1b1530', B: '#7b80c4', L: '#b6a8e6', R: '#e8645c', W: '#ffffff', G: '#cfcfcf',
              E: '#e5484d', e: '#8f1d2c', Y: '#f2a93b' };
  var SPRITES = {
    // Diam: menghadap depan, kedua mata melirik ke tengah
    front: [
      '.KLK....K..K....KLK.',
      '.KLLK.KLLLLLLK.KLLK.',
      '.KLLLKLLLLLLLLKLLLK.',
      'KBBLLLLLLLLLLLLLLBBK',
      'KBBBKKBBBBBBBBKKBBBK',
      'KBBBRRRBBBBBBRRRBBBK',
      'KBBBBBBBBBBBBBBBBBBK',
      'KBBKWGWWWGWWWGWWKBBK',
      'KBBBKKKKKKKKKKKKBBBK',
      'KBBBBBBBBBBBBBBBBBBK',
      '.KBBBBBBBBBBBBBBBBK.',
      '.KBBBBBBBBBBBBBBBBK.',
      '..KBBBBBBBBBBBBBBK..',
      '..KBBBBBKKKKBBBBBK..',
      '..KBBBBK....KBBBBK..',
      '..KKKKK......KKKKK..'
    ],
    // Berjalan ke kiri (ke kanan = dicerminkan)
    left: [
      '.KLK....K..K...KLK..',
      '.KLLK..KLLLLLK.KLLK.',
      '.KLLLKLLLLLLLLKLLLK.',
      'KBLLLLLLLLLLLLLLLBBK',
      'KBBKKBBBBBBBBBBBBBBK',
      'KBRRRBBBRRBBBBBBBBBK',
      'KBBBBBBBBBBBBBBBBBBK',
      'KKWGWWWGWWWBBBBBBBBK',
      'KBKKKKKKKKKBBBBBBBBK',
      'KBBBBBBBBBBBBBBBBBBK',
      '.KBBBBBBBBBBBBBBBBK.',
      '.KBBBBBBBBBBBBBBBBK.',
      '..KBBBBBBBBBBBBBBK..',
      '..KBBBBBKKKKBBBBBK..',
      '..KBBBBK....KBBBBK..',
      '..KKKKK......KKKKK..'
    ],
    enemy: [
      '..Y........Y..',
      '..YK......KY..',
      '...KKKKKKKK...',
      '..KEEEEEEEEK..',
      '.KEEEEEEEEEEK.',
      '.KEWKEEEEKWEK.',
      '.KEWWKEEKWWEK.',
      '.KEEEEEEEEEEK.',
      '.KEeWeWeWeEEK.',
      '.KEEeeeeeeEEK.',
      '..KEEEEEEEEK..',
      '..KK.KKKK.KK..'
    ]
  };
  // Palet saat terbakar matahari: membara, lalu hangus jadi arang (mata masih menyala)
  var HOT = { K: '#3a1200', B: '#e0561b', L: '#ffb347', W: '#fff3b0', G: '#ffd36b', R: '#ffd36b' };
  var ASH = { K: '#0d0d0d', B: '#2b2b2b', L: '#474747', W: '#ff8a3d', G: '#3a3a3a', R: '#ff8a3d' };

  // Tangan: tonjolan kecil di kiri dan kanan badan (baris 6 sampai 10), cakar berwarna lebih terang
  (function () {
    var left = ['.K', 'KB', 'KB', 'KL', '.K'], right = ['K.', 'BK', 'BK', 'LK', 'K.'];
    ['front', 'left'].forEach(function (k) {
      SPRITES[k] = SPRITES[k].map(function (row, i) {
        var a = i - 6;
        return (a >= 0 && a < 5 ? left[a] : '..') + row + (a >= 0 && a < 5 ? right[a] : '..');
      });
    });
  })();
  function bake(rows, pal) {
    pal = pal || PAL;
    var c = document.createElement('canvas');
    c.width = rows[0].length; c.height = rows.length;
    var g = c.getContext('2d');
    rows.forEach(function (r, y) {
      for (var x = 0; x < r.length; x++) {
        var ch = r[x];
        if (ch !== '.') { g.fillStyle = pal[ch] || PAL[ch]; g.fillRect(x, y, 1, 1); }
      }
    });
    return c;
  }
  var IMG = {
    front: bake(SPRITES.front), left: bake(SPRITES.left), enemy: bake(SPRITES.enemy),
    frontHot: bake(SPRITES.front, HOT), leftHot: bake(SPRITES.left, HOT),
    frontAsh: bake(SPRITES.front, ASH), leftAsh: bake(SPRITES.left, ASH)
  };
  // Apel yang dikumpulkan: sama dengan apel di pohon dekorasi (merah bergradasi, cahaya dari kiri atas)
  IMG.apple = (function () {
    var AW = 12, AH = 13, c = document.createElement('canvas'); c.width = AW; c.height = AH;
    var g = c.getContext('2d'), RED = ['#7d141b', '#a81d24', '#d4302f', '#f2584c', '#ffc1b0'];
    var LEAF = { 10: '#2f4a22', 11: '#5f8a33', 12: '#6f9a42', 13: '#7db53a', 14: '#8fd142' };
    function body(x, y) {
      var dy = (y - 7.4) / 4.9, dx = (x - 5.5) / 5.2 * (1 + Math.max(0, dy) * 0.2);
      return dx * dx + dy * dy <= 1 && (x - 5.5) * (x - 5.5) + (y - 2.4) * (y - 2.4) >= 2.1;
    }
    function px(x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) {
      if (!body(x, y)) continue;
      if (!body(x + 1, y) || !body(x - 1, y) || !body(x, y + 1) || !body(x, y - 1)) { px(x, y, '#4a0c12'); continue; }
      var v = 1 - Math.hypot((x - 3.4) * 0.9, y - 5.6) / 7.2;
      px(x, y, RED[v > 0.84 ? 4 : v > 0.64 ? 3 : v > 0.42 ? 2 : v > 0.2 ? 1 : 0]);
    }
    [[6, 0], [6, 1], [5, 2], [5, 3]].forEach(function (q) { px(q[0], q[1], '#64ffda'); });   // tangkai
    [[8, 0, 13], [9, 0, 14], [10, 0, 10], [7, 1, 12], [8, 1, 13], [9, 1, 14], [10, 1, 13], [11, 1, 10],
     [7, 2, 11], [8, 2, 12], [9, 2, 12], [10, 2, 10], [8, 3, 10], [9, 3, 10]].forEach(function (q) { px(q[0], q[1], LEAF[q[2]]); });
    return c;
  })();

  /* ---------- Fisika ---------- */
  var G = 1900, JUMP = 700, SPEED = 250, SCALE = 2.6, PSCALE = 1.8, APPLES = 6;

  var W = 0, H = 0, dpr = 1;
  var on = false, visible = true, raf = 0, last = 0, t = 0;
  var state = 'play';           // play | burn | over
  var paused = false;           // berhenti sementara selama animasi ganti tema
  var pendingStart = false;     // nyalakan game setelah langit kembali malam
  var burnT = 0, parts = [];
  var keys = { left: false, right: false, jump: false, down: false };
  var p, plats, logs, apples, enemy, floorSolid, throwT, got, total = APPLES;
  var themeBtn = document.getElementById('themeToggle');
  var notice = document.getElementById('gameNotice');
  var noticeT;

  function isLight() { return root.getAttribute('data-theme') === 'light'; }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  // Area terlarang: wajah, judul, dan paragraf tidak boleh tertutup papan
  function keepOut() {
    var hr = hero.getBoundingClientRect(), out = [];
    ['.hero__canvas', '.hero h1', '.hero .wrap > p'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var r = el.getBoundingClientRect();
      out.push({ l: r.left - hr.left - 14, r: r.right - hr.left + 14, t: r.top - hr.top - 12, b: r.bottom - hr.top + 12 });
    });
    return out;
  }

  function build() {
    plats = [];
    var ko = keepOut();
    var para = ko[ko.length - 1];
    var face = ko[0], mobile = W < 720 && matchMedia('(pointer: coarse)').matches;
    // PC: garis lantai tepat di bawah paragraf. HP: memakai ruang tombol "Say hi!" (tata letak tidak berubah),
    // cukup untuk satu papan di antara paragraf dan lantai, joystick di bawah lantai
    var floorY = mobile && para ? Math.min(para.b + 80, H - 96) : Math.min(H - 6, para ? para.b - 2 : H - 70);
    floorSolid = { x: -20, y: floorY, w: W + 40, row: 0, solid: true };
    plats.push(floorSolid);

    // PC: papan di sekeliling wajah (menghindari wajah & tulisan). HP: papan hanya di bawah wajah, lebih rapat
    var top = mobile && face ? face.b + 18 : 150, rowGap = mobile ? 78 : 92, rows = [];
    var perRow = mobile ? 3 : Math.ceil(W / 330) * 2, minW = mobile ? 66 : 80, maxW = mobile ? 100 : 130, sep = mobile ? 34 : 50;
    if (mobile && para) rows.push(floorY - Math.max(46, (floorY - para.b) * 0.6));   // HP: satu baris papan saja di bawah tulisan
    else for (var y = floorY - rowGap; y > top; y -= rowGap) rows.push(y);
    function place(zones) {
      plats = [floorSolid];
      rows.forEach(function (ry, ri) {
        var placed = [];
        var cap = mobile && ri === 0 ? 1 : perRow;               // HP: baris papan paling bawah cukup satu
        for (var tries = 0; tries < 40 && placed.length < cap; tries++) {
          var w = rand(minW, maxW), x = rand(8, Math.max(9, W - w - 8)), y2 = ry + rand(-10, 10);
          var bad = zones.some(function (k) { return x + w > k.l && x < k.r && y2 > k.t - 6 && y2 < k.b + 6; })
                 || placed.some(function (q) { return x < q.x + q.w + sep && x + w > q.x - sep; });
          if (!bad) { var pl = { x: x, y: y2, w: w, row: ri + 1 }; placed.push(pl); plats.push(pl); }
        }
      });
    }
    place(ko);                                   // utamanya: jangan menutup wajah dan tulisan
    if (!mobile && plats.length < 5) place(ko.slice(0, 1));
    if (!mobile && plats.length < 5) place([]);   // HP: tulisan tetap bebas papan (tangga ada di tepi)

    // HP: papan sempit di kiri dan kanan wajah, mengikuti lengkung tepi titik-titik agar tidak menutupi wajah
    var ew = 14 * SCALE, eh = 12 * SCALE, perch = null;
    if (mobile && face) {
      var cl = face.l + 14, cw = face.r - face.l - 28, ct = face.t + 12, ch = face.b - face.t - 24, cx = cl + cw / 2;
      var half = function (yy) { var ey = (yy - ct) / ch - 0.5; return Math.sqrt(Math.max(0, (0.25 - ey * ey * 0.85) / 1.25)) * cw; };
      var headY = ct + ch * 0.36;
      // Mulai dari atas papan tertinggi di bawah tulisan, naik terus seperti tangga di tepi kiri-kanan layar
      var lowest = floorY;
      plats.forEach(function (q) { if (!q.solid) lowest = Math.min(lowest, q.y); });
      var occ = function (yy, s) {                                  // rentang yang terpakai wajah/tulisan di ketinggian yy
        if (yy > ct && yy < ct + ch) { var h = half(yy) + 6; s.L = Math.min(s.L, cx - h); s.R = Math.max(s.R, cx + h); }
        ko.slice(1).forEach(function (k) { if (yy > k.t && yy < k.b) { s.L = Math.min(s.L, k.l + 8); s.R = Math.max(s.R, k.r - 8); } });
      };
      for (var sy = lowest - 74; sy > ct + 40; sy -= 74) {
        var span = { L: cx, R: cx };
        occ(sy, span); occ(sy - 40, span);                         // ruang berdiri di atas papan juga bebas
        var lw = Math.min(90, Math.max(30, span.L - 12)), rw = Math.min(90, Math.max(30, W - 6 - span.R - 6));
        var rx = W - 6 - rw;
        var rp = { x: rx, y: sy, w: rw, row: 9 };
        plats.push({ x: 6, y: sy, w: lw, row: 9 }, rp);
        if (!perch || Math.abs(sy - headY) < Math.abs(perch.y - headY)) perch = rp;   // papan di samping kepala untuk musuh
      }
    }

    var ups = plats.filter(function (pl) { return !pl.solid; });
    if (mobile && face) {
      if (perch) {
        // HP: musuh berdiri di papan samping kanan kepala
        enemy = { pl: perch, x: perch.x + perch.w - ew - 2, y: perch.y - eh, w: ew, h: eh, anim: 0 };
      } else {
        var fx = (face.l + face.r) / 2 + (face.r - face.l) * 0.08, fy = face.t + (face.b - face.t) * 0.36;
        enemy = { pl: null, x: fx - ew / 2, y: fy - eh, w: ew, h: eh, anim: 0 };
      }
    } else {
      var ep = null;
      ups.forEach(function (pl) {                    // PC: papan tertinggi, paling kanan
        if (!ep || pl.row > ep.row || (pl.row === ep.row && pl.x > ep.x)) ep = pl;
      });
      if (!ep) ep = floorSolid;
      var ex = ep.solid ? W - ew - 24 : ep.x + ep.w - ew - 8;
      if (!ep.solid) { ep.w = Math.max(ep.w, 100); }
      enemy = { pl: ep, x: ex, y: ep.y - eh, w: ew, h: eh, anim: 0 };
    }

    // Apel di papan; kalau papannya kurang, sisanya di lantai
    var pool = ups.filter(function (pl) { return pl !== enemy.pl; });
    pool.sort(function () { return Math.random() - 0.5; });
    apples = pool.slice(0, APPLES).map(function (pl) {
      return { x: pl.x + pl.w / 2, y: pl.y - 22, got: false, ph: Math.random() * 6 };
    });
    for (var c = apples.length; c < APPLES; c++) {
      apples.push({ x: W * (0.3 + 0.6 * (c - pool.length + 0.5) / (APPLES - pool.length)), y: floorY - 22, got: false, ph: Math.random() * 6 });
    }
    total = apples.length;
  }

  function reset() {
    size(); build();
    p = { w: 28, h: 32, x: 40, y: floorSolid.y - 32, vy: 0, vx: 0,
          ground: true, face: 'front', coyote: 0, buffer: 0, drop: 0 };
    logs = []; parts = []; throwT = 2.2; got = 0; t = 0; burnT = 0; state = 'play';
    over.hidden = true;
    updateHud();
  }

  function updateHud() { hud.textContent = 'apples ' + got + '/' + total; }

  function end(kind) {
    if (state === 'over') return;
    state = 'over';
    if (kind === 'burn') { overTitle.textContent = 'you got burned!'; overText.textContent = 'the sun is too hot. this game can only be played in night mode'; retry.textContent = 'switch to night'; }
    else if (kind === 'win') { overTitle.textContent = 'you made it!'; overText.textContent = 'all apples collected'; retry.textContent = 'play again'; }
    else if (kind === 'log') { overTitle.textContent = 'hit by a log!'; overText.textContent = 'watch out for the red guy'; retry.textContent = 'try again'; }
    else { overTitle.textContent = 'you fell'; overText.textContent = 'your apples rolled away'; retry.textContent = 'try again'; }
    if (kind !== 'burn' && isLight()) retry.textContent = 'switch to night';
    over.classList.toggle('is-win', kind === 'win');
    over.hidden = false;
  }

  // Mulai lagi; kalau sedang siang, ganti dulu ke malam (game baru dimulai setelah langit gelap)
  function restart() {
    if (isLight()) { goNight(); return; }
    reset();
  }
  function goNight() {
    pendingStart = true;
    if (isLight()) themeBtn.click();
  }

  /* ---------- Terbakar matahari ---------- */
  function startBurn() {
    state = 'burn'; burnT = 0; parts = [];
    for (var k in keys) keys[k] = false;
  }
  function updateBurn(dt) {
    burnT += dt;
    var n = burnT < 0.9 ? 4 : burnT < 1.5 ? 1 : 0;           // api
    for (var i = 0; i < n; i++) {
      parts.push({ kind: 'fire', x: p.x + rand(2, p.w - 2), y: p.y + p.h * rand(0.25, 1), vx: rand(-25, 25), vy: rand(-140, -60), life: 0, max: rand(0.35, 0.7), size: rand(3, 6.5) });
    }
    if (burnT > 0.5 && burnT < 1.9 && Math.random() < 0.5) {    // asap
      parts.push({ kind: 'smoke', x: p.x + rand(4, p.w - 4), y: p.y + rand(0, p.h * 0.5), vx: rand(-15, 15), vy: rand(-60, -30), life: 0, max: rand(0.9, 1.4), size: rand(4, 7) });
    }
    stepParts(dt);
    if (burnT > 2.1) end('burn');
  }
  function stepParts(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var q = parts[i];
      q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.life >= q.max) parts.splice(i, 1);
    }
  }
  function drawParts() {
    parts.forEach(function (q) {
      var r = q.life / q.max;
      if (q.kind === 'fire') {
        var g = Math.round(230 - r * 190), b = Math.round(90 - r * 90);
        ctx.fillStyle = 'rgba(255,' + g + ',' + Math.max(0, b) + ',' + (1 - r) + ')';
        ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1 - r * 0.6), 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(70,70,75,' + (0.5 * (1 - r)) + ')';
        ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1 + r * 1.6), 0, 6.283); ctx.fill();
      }
    });
  }

  // Pemberitahuan: game hanya untuk mode malam
  function showNotice() {
    hideHowto();
    notice.hidden = false;
    clearTimeout(noticeT);
    noticeT = setTimeout(function () { notice.hidden = true; }, 5000);
  }
  document.getElementById('toNight').addEventListener('click', function (e) {
    e.stopPropagation();
    notice.hidden = true;
    goNight();
  });

  // Reaksi terhadap animasi ganti tema (dikirim oleh sky.js)
  document.addEventListener('sky:start', function () { paused = true; });
  document.addEventListener('sky:end', function (e) {
    paused = false;
    var theme = e.detail && e.detail.theme;
    if (theme === 'light') {
      if (on && state === 'play') startBurn();
      else if (on && state === 'over') retry.textContent = 'switch to night';
    } else if (theme === 'dark') {
      if (on && state === 'over' && !pendingStart) retry.textContent = 'try again';
      if (pendingStart) { pendingStart = false; if (on) reset(); else setOn(true); }
    }
  });

  /* ---------- Update ---------- */
  function update(dt) {
    t += dt;
    var dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    p.vx = dir * SPEED;
    if (dir) p.face = dir < 0 ? 'left' : 'right';
    else if (p.ground) p.face = 'front';

    p.coyote = p.ground ? 0.09 : p.coyote - dt;
    p.buffer -= dt;
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.buffer = 0; p.coyote = 0; p.ground = false; }
    if (!keys.jump && p.vy < -260) p.vy = -260;          // lompatan pendek kalau tombol cepat dilepas
    if (keys.down && p.ground) { p.drop = 0.22; p.ground = false; p.y += 3; }

    p.vy = Math.min(p.vy + G * dt, 1100);
    var prevBottom = p.y + p.h;
    p.x = Math.max(0, Math.min(W - p.w, p.x + p.vx * dt));
    p.y += p.vy * dt;
    p.drop -= dt;
    p.ground = false;
    if (p.vy >= 0) {
      for (var i = 0; i < plats.length; i++) {
        var pl = plats[i];
        if (p.x + p.w > pl.x + 4 && p.x < pl.x + pl.w - 4 && prevBottom <= pl.y + 1 && p.y + p.h >= pl.y && (pl.solid || p.drop <= 0)) {
          p.y = pl.y - p.h; p.vy = 0; p.ground = true; break;
        }
      }
    }
    if (p.y > H + 30) return end('fell');

    // Musuh melempar kayu bulat, makin lama makin sering
    throwT -= dt; enemy.anim = Math.max(0, enemy.anim - dt);
    if (throwT <= 0) {
      logs.push({ x: enemy.x + 4, y: enemy.y + 8, r: 11, vx: -rand(130, 220), vy: -rand(180, 320), rot: 0, pl: null });
      throwT = Math.max(1.0, 2.4 - t * 0.03) + rand(0, 0.6);
      enemy.anim = 0.3;
    }
    for (var j = logs.length - 1; j >= 0; j--) {
      var l = logs[j], prevB = l.y + l.r;
      l.vy = Math.min(l.vy + G * 0.8 * dt, 900);
      l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vx * dt / l.r;
      if (l.vy >= 0) {
        for (var k = 0; k < plats.length; k++) {
          var q = plats[k];
          if (l.x > q.x && l.x < q.x + q.w && prevB <= q.y + 1 && l.y + l.r >= q.y) {
            l.y = q.y - l.r;
            if (l.pl !== q) {           // mendarat di papan baru: kadang berbalik mengejar pemain
              l.pl = q;
              if (Math.random() < 0.55) l.vx = (p.x < l.x ? -1 : 1) * Math.abs(l.vx);
            }
            l.vy = l.vy > 320 ? -l.vy * 0.25 : 0;
            break;
          }
        }
      }
      if (l.y > H + 60 || l.x < -40 || l.x > W + 40) { logs.splice(j, 1); continue; }
      var nx = Math.max(p.x + 3, Math.min(l.x, p.x + p.w - 3));
      var ny = Math.max(p.y + 4, Math.min(l.y, p.y + p.h));
      if ((l.x - nx) * (l.x - nx) + (l.y - ny) * (l.y - ny) < (l.r - 1) * (l.r - 1)) return end('log');
    }

    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    apples.forEach(function (a) {
      if (!a.got && Math.abs(a.x - cx) < 24 && Math.abs(a.y - cy) < 28) { a.got = true; got++; updateHud(); }
    });
    if (total && got === total) end('win');
  }

  /* ---------- Gambar ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var css = getComputedStyle(root);
    var accent = css.getPropertyValue('--accent').trim() || '#64ffda';

    plats.forEach(function (pl) {
      ctx.fillStyle = accent; ctx.globalAlpha = 0.6;
      ctx.fillRect(pl.x, pl.y, pl.w, 3);
      ctx.globalAlpha = 0.22;
      for (var x = pl.x + 3; x < pl.x + pl.w - 2; x += 6) ctx.fillRect(x, pl.y + 6, 2, 2);
      ctx.globalAlpha = 1;
    });

    // Apel: melayang naik-turun pelan dengan cahaya merah lembut di belakangnya
    ctx.imageSmoothingEnabled = false;
    apples.forEach(function (a) {
      if (a.got) return;
      var bob = Math.sin(t * 3 + a.ph) * 3;
      ctx.fillStyle = 'rgba(255,90,80,' + (0.15 + Math.sin(t * 4 + a.ph) * 0.05) + ')';
      ctx.beginPath(); ctx.arc(a.x, a.y + bob + 2, 15, 0, 6.283); ctx.fill();
      ctx.drawImage(IMG.apple, Math.round(a.x - 12), Math.round(a.y + bob - 13), 24, 26);
    });

    // Kayu bulat
    logs.forEach(function (l) {
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot);
      ctx.fillStyle = '#b0743a'; ctx.strokeStyle = '#4e2c12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, l.r, 0, 6.283); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, l.r * 0.55, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-l.r + 2, 0); ctx.lineTo(l.r - 2, 0); ctx.stroke();
      ctx.restore();
    });

    // Musuh (melompat kecil saat melempar)
    var hop = enemy.anim > 0 ? -5 : Math.sin(t * 3) * 1;
    ctx.drawImage(IMG.enemy, enemy.x, enemy.y + hop, enemy.w, enemy.h);

    // Pemain (saat terbakar: berkedip membara, lalu hangus jadi arang)
    var base = p.face === 'front' ? 'front' : 'left';
    var img = IMG[base], shake = 0;
    if (state === 'burn' || (state === 'over' && burnT > 0)) {
      if (burnT < 0.25) img = IMG[base];
      else if (burnT < 0.75) img = Math.floor(burnT * 18) % 2 ? IMG[base + 'Hot'] : IMG[base];
      else img = IMG[base + 'Ash'];
      if (burnT < 1.1) shake = (Math.random() - 0.5) * 4;
      // cahaya panas di sekitar karakter
      var glow = Math.max(0, 1 - burnT / 1.4);
      if (glow > 0) {
        var gx = p.x + p.w / 2, gy = p.y + p.h / 2;
        var rg = ctx.createRadialGradient(gx, gy, 4, gx, gy, 70);
        rg.addColorStop(0, 'rgba(255,170,60,' + 0.55 * glow + ')');
        rg.addColorStop(1, 'rgba(255,120,40,0)');
        ctx.fillStyle = rg; ctx.fillRect(gx - 70, gy - 70, 140, 140);
      }
    }
    var sw = img.width * PSCALE, sh = img.height * PSCALE;
    var bob = state === 'play' && p.face === 'front' && p.ground ? Math.sin(t * 4) * 1.5 : 0;
    var dx = p.x + p.w / 2 - sw / 2 + shake, dy = p.y + p.h - sh + 2 + bob;
    if (p.face === 'right') {
      ctx.save(); ctx.translate(dx + sw, dy); ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, sw, sh); ctx.restore();
    } else {
      ctx.drawImage(img, dx, dy, sw, sh);
    }
    drawParts();

    // kilatan panas matahari di awal terbakar
    if (state === 'burn' && burnT < 0.6) {
      ctx.fillStyle = 'rgba(255,190,90,' + (0.22 * (1 - burnT / 0.6)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop(now) {
    var dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (visible && !paused && state === 'play') update(dt);
    else if (!paused && state === 'burn') updateBurn(dt);
    else if (state === 'over' && parts.length) stepParts(dt);
    if (on) draw();
    raf = requestAnimationFrame(loop);
  }

  /* ---------- Hidup / mati ---------- */
  function setOn(v) {
    if (v && isLight()) { showNotice(); btn.blur(); return; }   // game hanya untuk mode malam
    notice.hidden = true;
    on = v;
    btn.setAttribute('aria-pressed', String(v));
    hero.classList.toggle('is-gaming', v);
    hud.hidden = !v;
    btn.blur();
    cancelAnimationFrame(raf);
    if (v) {
      // PC: ke paling atas. HP: geser sampai lantai tepat di atas joystick
      var touch = hero.clientWidth < 720 && matchMedia('(pointer: coarse)').matches;
      var goal = touch ? Math.max(0, hero.offsetTop + hero.offsetHeight - window.innerHeight) : 0;
      padGoal = goal; hero.classList.remove('pad-away');
      if (Math.abs(window.scrollY - goal) > 2) window.scrollTo({ top: goal, behavior: 'smooth' });
      reset();
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else {
      setTimeout(function () { if (!on) ctx.clearRect(0, 0, W, H); }, 460);   // tunggu animasi memudar selesai
      over.hidden = true;
      for (var k in keys) keys[k] = false;
    }
  }

  btn.addEventListener('click', function () { setOn(!on); });
  retry.addEventListener('click', function () { restart(); retry.blur(); });
  // Tombol tutup di popup (tampil di tema terang): keluar dari game mode
  document.getElementById('overClose').addEventListener('click', function () { setOn(false); });

  // Popup "ganti ke malam" dan "how to play" tidak boleh tampil bersamaan: yang tampil adalah tombol terakhir yang diklik
  function hideHowto() { howto.hidden = true; infoBtn.setAttribute('aria-expanded', 'false'); }
  infoBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    notice.hidden = true; clearTimeout(noticeT);
    howto.hidden = !howto.hidden;
    infoBtn.setAttribute('aria-expanded', String(!howto.hidden));
  });
  document.addEventListener('click', function (e) {
    if (!howto.hidden && !howto.contains(e.target)) hideHowto();
  });

  var MAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
              ' ': 'jump', ArrowUp: 'jump', w: 'jump', W: 'jump', ArrowDown: 'down', s: 'down', S: 'down' };
  window.addEventListener('keydown', function (e) {
    if (!on) return;
    if (e.key === 'Escape') { setOn(false); return; }
    var k = MAP[e.key];
    if (!k) return;
    e.preventDefault();
    if (state === 'burn') return;
    if (state !== 'play') { if (k === 'jump' && !e.repeat) restart(); return; }
    if (k === 'jump' && !keys.jump) p.buffer = 0.12;
    keys[k] = true;
  });
  window.addEventListener('keyup', function (e) {
    var k = MAP[e.key];
    if (k) keys[k] = false;
  });
  window.addEventListener('blur', function () { for (var k in keys) keys[k] = false; });

  // Tombol layar sentuh
  document.querySelectorAll('.pad [data-k]').forEach(function (b) {
    var k = b.getAttribute('data-k');
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (state === 'burn') return;
      if (state !== 'play') { restart(); return; }
      if (k === 'jump') p.buffer = 0.12;
      keys[k] = true;
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) {
      b.addEventListener(ev, function () { keys[k] = false; });
    });
  });

  // HP: joystick disembunyikan saat halaman digulir ke bawah melewati area game
  var padGoal = 0;
  window.addEventListener('scroll', function () {
    if (!on) return;
    hero.classList.toggle('pad-away', window.scrollY > padGoal + 40);   // hilang begitu digulir ke bawah
  }, { passive: true });

  // Hentikan sementara saat hero tidak terlihat
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.35 }).observe(hero);
  }
  var rt;
  window.addEventListener('resize', function () {
    if (!on) return;
    clearTimeout(rt);
    rt = setTimeout(reset, 200);
  });
})();
