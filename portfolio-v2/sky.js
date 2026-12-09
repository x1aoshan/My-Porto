/* Animasi pergantian siang/malam (dari versi 1).
   Mengirim event "sky:start" dan "sky:end" (detail.theme) agar mini game bisa bereaksi. */
(function () {
  var root  = document.documentElement;
  var sky   = document.getElementById('sky');
  var day   = sky.querySelector('.sky__day');
  var stars = sky.querySelector('.sky__stars');
  var sunRotor  = sky.querySelector('.sky__rotor--sun');
  var moonRotor = sky.querySelector('.sky__rotor--moon');
  var groundNight = sky.querySelector('.sky__ground--night');
  var groundDay   = sky.querySelector('.sky__ground--day');
  var busy = false;
  var SPIN = 1400;   // lama putaran (ms)

  // ---- Pemandangan: bukit, rumput, dan pohon (dibuat sekali, dua palet warna) ----
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }
  function tri(cx, by, w, h, c) {
    return '<path fill="' + c + '" d="M' + (cx - w / 2) + ' ' + by + ' L' + cx + ' ' + (by - h) + ' L' + (cx + w / 2) + ' ' + by + 'Z"/>';
  }
  function pine(x, y, h, c, t) {
    var w = h * 0.46;
    return '<rect x="' + (x - h * 0.04) + '" y="' + (y - h * 0.14) + '" width="' + (h * 0.08) + '" height="' + (h * 0.16) + '" fill="' + t + '"/>' +
      tri(x, y - h * 0.1, w, h * 0.42, c) + tri(x, y - h * 0.36, w * 0.8, h * 0.4, c) + tri(x, y - h * 0.62, w * 0.6, h * 0.4, c);
  }
  function oak(x, y, h, c, t) {
    var r = h * 0.28;
    return '<path fill="' + t + '" d="M' + (x - h * 0.045) + ' ' + y + ' L' + (x - h * 0.03) + ' ' + (y - h * 0.5) + ' L' + (x + h * 0.03) + ' ' + (y - h * 0.5) + ' L' + (x + h * 0.045) + ' ' + y + 'Z"/>' +
      '<circle cx="' + x + '" cy="' + (y - h * 0.72) + '" r="' + r + '" fill="' + c + '"/>' +
      '<circle cx="' + (x - r * 0.85) + '" cy="' + (y - h * 0.56) + '" r="' + (r * 0.78) + '" fill="' + c + '"/>' +
      '<circle cx="' + (x + r * 0.85) + '" cy="' + (y - h * 0.56) + '" r="' + (r * 0.78) + '" fill="' + c + '"/>';
  }
  function edge(x) { return 650 + 14 * Math.sin(x / 230) - 10 * Math.cos(x / 97); }

  function scene(p) {
    var s = '<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">';
    // bukit jauh + pinus kecil
    s += '<path fill="' + p.far + '" d="M0 525 Q200 465 430 505 T830 498 T1240 485 T1600 512 V1000 H0Z"/>';
    [[110, 505, 110], [190, 492, 90], [1330, 488, 100], [1415, 500, 120], [1510, 494, 95], [690, 497, 70], [905, 496, 80]]
      .forEach(function (t) { s += pine(t[0], t[1], t[2], p.treeFar, p.trunk); });
    // bukit tengah + pohon
    s += '<path fill="' + p.mid + '" d="M0 575 Q300 525 620 560 T1220 552 T1600 570 V1000 H0Z"/>';
    s += pine(300, 575, 200, p.treeMid, p.trunk) + oak(470, 580, 190, p.treeMid, p.trunk) +
         pine(640, 572, 170, p.treeMid, p.trunk) + pine(830, 566, 130, p.treeMid, p.trunk) +
         oak(990, 570, 200, p.treeMid, p.trunk) + pine(1140, 566, 210, p.treeMid, p.trunk);
    // tanah depan
    var d = 'M0 ' + edge(0);
    for (var x = 20; x <= 1600; x += 20) d += ' L' + x + ' ' + edge(x).toFixed(1);
    d += ' V1000 H0Z';
    s += '<path fill="' + p.front + '" d="' + d + '"/>';
    // rumput di tepi tanah depan
    for (var gx = 0; gx <= 1600; gx += 9) {
      var y = edge(gx), h = 18 + rnd(gx) * 34, lean = (rnd(gx + 3) - 0.5) * 14;
      s += '<path fill="' + p.grass + '" d="M' + gx + ' ' + (y + 6) + ' Q' + (gx + lean / 2) + ' ' + (y - h * 0.6) + ' ' + (gx + lean) + ' ' + (y - h) +
           ' Q' + (gx + 4 + lean / 2) + ' ' + (y - h * 0.35) + ' ' + (gx + 8) + ' ' + (y + 6) + 'Z"/>';
    }
    // pohon besar di depan
    s += pine(70, 740, 470, p.treeFront, p.trunk) + oak(1500, 745, 430, p.treeFront, p.trunk) +
         pine(1330, 735, 300, p.treeFront, p.trunk) + oak(230, 735, 250, p.treeFront, p.trunk);
    // rumput tinggi di depan
    for (var fx = 0; fx <= 1600; fx += 14) {
      var fy = 905 + rnd(fx + 9) * 18, fh = 30 + rnd(fx + 5) * 50, fl = (rnd(fx + 1) - 0.5) * 20;
      s += '<path fill="' + p.grassFront + '" d="M' + fx + ' 1000 L' + fx + ' ' + fy + ' Q' + (fx + fl / 2) + ' ' + (fy - fh * 0.5) + ' ' + (fx + fl) + ' ' + (fy - fh) +
           ' Q' + (fx + 8 + fl / 2) + ' ' + (fy - fh * 0.3) + ' ' + (fx + 12) + ' ' + fy + ' L' + (fx + 12) + ' 1000Z"/>';
    }
    return s + '</svg>';
  }

  groundNight.innerHTML = scene({
    far: '#0e1c42', mid: '#0a1634', front: '#070f26', grass: '#0b1a3c', grassFront: '#050b1d',
    treeFar: '#0a1636', treeMid: '#070f2a', treeFront: '#050b1f', trunk: '#04081a'
  });
  groundDay.innerHTML = scene({
    far: '#a9c98f', mid: '#86b672', front: '#5f9a58', grass: '#6aa862', grassFront: '#3f7f43',
    treeFar: '#7fae6c', treeMid: '#58934f', treeFront: '#3a7a3f', trunk: '#6b4a2f'
  });

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
  }
  function emit(name, t) { document.dispatchEvent(new CustomEvent(name, { detail: { theme: t } })); }

  document.getElementById('themeToggle').addEventListener('click', function () {
    if (busy) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    emit('sky:start', next);
    if (reduce || !sky.animate) { setTheme(next); emit('sky:end', next); return; }

    busy = true;
    var toDay = next === 'light';
    // Sudut 0 = puncak langit, 90 = masuk sepenuhnya di sisi kanan, -90 = menunggu di sisi kiri.
    // Siang -> malam: matahari 0 -> 90 (masuk), bulan -90 -> 0 (naik ke posisi awal matahari)
    // Malam -> siang: bulan 0 -> 90 (masuk), matahari -90 -> 0 (naik ke posisi awal bulan)
    var sunFrom  = toDay ? -90 : 0,  sunTo  = toDay ? 0 : 90;
    var moonFrom = toDay ? 0 : -90,  moonTo = toDay ? 90 : 0;
    function spin(a) { return 'rotate(' + a + 'deg)'; }
    var anims = [];

    // Setel kondisi awal SEBELUM layar muncul, supaya tidak ada kilasan adegan lain
    sunRotor.style.transform = spin(sunFrom);
    moonRotor.style.transform = spin(moonFrom);
    day.style.opacity = toDay ? 0 : 1;
    stars.style.opacity = toDay ? 1 : 0;
    groundDay.style.opacity = toDay ? 0 : 1;

    sky.classList.add('on');
    var o = { duration: SPIN, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' };
    anims.push(
      sky.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'forwards' }),
      sunRotor.animate([{ transform: spin(sunFrom) }, { transform: spin(sunTo) }], o),
      moonRotor.animate([{ transform: spin(moonFrom) }, { transform: spin(moonTo) }], o),
      day.animate([{ opacity: toDay ? 0 : 1 }, { opacity: toDay ? 1 : 0 }], o),
      stars.animate([{ opacity: toDay ? 1 : 0 }, { opacity: toDay ? 0 : 1 }], o),
      groundDay.animate([{ opacity: toDay ? 0 : 1 }, { opacity: toDay ? 1 : 0 }], o)
    );

    // Tema asli diganti saat layar sudah tertutup penuh
    setTimeout(function () { setTheme(next); }, SPIN * 0.5);

    // Layar memudar tepat ketika putaran selesai (tanpa jeda)
    setTimeout(function () {
      var fadeOut = sky.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });
      anims.push(fadeOut);
      fadeOut.onfinish = function () {
        sky.classList.remove('on');
        anims.forEach(function (a) { a.cancel(); });
        busy = false;
        emit('sky:end', next);
      };
    }, SPIN - 100);
  });
})();
