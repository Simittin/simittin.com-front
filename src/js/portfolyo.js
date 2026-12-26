/* @ds-bundle: {"format":4,"namespace":"Portfolyo","components":[{"name":"TekSayfa"},{"name":"Menu"},{"name":"Giris"},{"name":"Serit"},{"name":"BenKimim"},{"name":"Isler"},{"name":"Iletisim"},{"name":"Dugme"},{"name":"Imlec"},{"name":"Surprizler"}]} */
(function () {
  'use strict';
  var azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
  var dokunmatik = window.matchMedia('(hover: none)');
  function kis(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Kare dokusu: harflerin yanında dolu başlar, uzaklaştıkça küçülür. İmlecin altında tersine döner,
  // tıklayınca içinden bir halka geçer. Kendi kendine dönmez, hareket bitince durur.
  function kareler(blok, cift) {
    var tuval = document.createElement('canvas'), c = tuval.getContext('2d');
    blok.appendChild(tuval);
    var en = 0, boy = 0, renk = '', es = '', raf = 0, onceki = 0, x = 0, y = 0, hx = 0, hy = 0, guc = 0, hguc = 0, halka = null;
    var oran = 1;
    function piksel(v) { return Math.round(v * oran) / oran; }
    function ciz(t) {
      var ana = new Path2D(), diger = new Path2D();
      var satir = Math.max(3, Math.round(boy / (boy < 100 ? 16 : 24))), h = boy / satir, sutun = Math.max(1, Math.round(en / h)), w = en / sutun;
      var yari = Math.max(boy * 0.55, 36), r = halka ? (t - halka.t) / 900 * halka.son : 0;
      // Ekran ölçeği küsuratlıysa tuval 1 pikselden az taşar, kenarda kalıntı birikmesin
      c.clearRect(0, 0, en + 1, boy + 1);
      for (var i = 0; i < sutun; i++) for (var j = 0; j < satir; j++) {
        var mx = (i + 0.5) * w, my = (j + 0.5) * h, b = 1 - 0.85 * Math.pow((i + 0.5) / sutun, 0.8);
        var d = Math.hypot(mx - x, my - y) / yari, e = guc * Math.exp(-d * d);
        if (halka) { var k = (Math.hypot(mx - halka.x, my - halka.y) - r) / (boy * 0.3); e = Math.max(e, Math.exp(-k * k)); }
        b += (1 - 2 * b) * e;
        // Hücreyi ve payı ekran pikseline oturt, kareler arası çizgiler eşit kalsın
        var sol = piksel(i * w), ust = piksel(j * h), px = piksel(w * (1 - b) / 2), py = piksel(h * (1 - b) / 2);
        (e > 0.5 ? diger : ana).rect(sol + px, ust + py, piksel((i + 1) * w) - sol - 2 * px, piksel((j + 1) * h) - ust - 2 * py);
      }
      c.fillStyle = renk; c.fill(ana);
      c.fillStyle = es; c.fill(diger);
    }
    function boyutla() {
      oran = window.devicePixelRatio || 1;
      en = blok.clientWidth; boy = blok.clientHeight;
      if (!en || !boy) return;
      var s = getComputedStyle(blok);
      renk = s.getPropertyValue(cift ? '--es' : '--renk'); es = s.getPropertyValue(cift ? '--renk' : '--es');
      tuval.width = Math.round(en * oran); tuval.height = Math.round(boy * oran);
      c.setTransform(oran, 0, 0, oran, 0, 0);
      ciz(performance.now());
    }
    function kare(t) {
      raf = 0;
      var k = 1 - Math.exp(-(onceki ? Math.min(50, t - onceki) : 16) / 110);
      onceki = t;
      x += (hx - x) * k; y += (hy - y) * k; guc += (hguc - guc) * k;
      if (halka && t - halka.t > 900) halka = null;
      var surer = halka || Math.abs(hx - x) + Math.abs(hy - y) > 0.5 || Math.abs(hguc - guc) > 0.01;
      if (!surer) { x = hx; y = hy; guc = hguc; onceki = 0; }
      ciz(t);
      if (surer) raf = requestAnimationFrame(kare);
    }
    function uyan() { if (!raf) raf = requestAnimationFrame(kare); }
    if (window.ResizeObserver) new ResizeObserver(boyutla).observe(blok);
    window.addEventListener('resize', boyutla);
    boyutla();
    return {
      isaret: function (e) {
        var r = blok.getBoundingClientRect();
        hx = e.clientX - r.left; hy = e.clientY - r.top;
        if (guc < 0.02) { x = hx; y = hy; }
        hguc = 1; uyan();
      },
      birak: function () { hguc = 0; uyan(); },
      // Halka verilen noktadan, nokta yoksa sol kenardan yayılır
      patla: function (e) {
        var r = blok.getBoundingClientRect(), px = e ? e.clientX - r.left : 0, py = e ? e.clientY - r.top : boy / 2;
        halka = { x: px, y: py, t: performance.now(), son: Math.max(Math.hypot(px, py), Math.hypot(en - px, py), Math.hypot(px, boy - py), Math.hypot(en - px, boy - py)) + boy * 0.6 };
        uyan();
      }
    };
  }

  // Borsa grafiği: karelerden mumlar. Yükselen `es`, düşen `renk`, ortalama çizgisi `murekkep`.
  // Kendi kendine akar: son mum oynar, kapanır, yenisi açılır. Ekranda değilken durur.
  function grafik(el) {
    var tuval = document.createElement('canvas'), c = tuval.getContext('2d'), izgara = document.createElement('canvas');
    el.appendChild(tuval);
    var en = 0, boy = 0, h = 0, satir = 0, mumlar = [], renkler = [], raf = 0, onceki = 0;
    var hazir = false, istendi = false, acildi = false, basla = 0, kaydi = -1e4, gecen = 0, kayma = 0, sira = 0;
    var ACILIS = 1200, MUM = 950, gorunur = false, yon = null, GEN = 4, ORT = 5;
    function yumusa(v) { v = kis(v, 0, 1); return v * v * (3 - 2 * v); }
    // Her açılışta aynı grafik: rastgele değil, sayı dizisinden
    function sayi(i) { return Math.abs(Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1; }
    function fitil(m, i) { m.ust = Math.max(m.ac, m.kapa) + 0.012 + 0.05 * sayi(i * 3 + 1); m.alt = Math.min(m.ac, m.kapa) - 0.012 - 0.05 * sayi(i * 3 + 2); return m; }
    function kur() {
      var n = Math.ceil(en / (h * GEN)) + 1, f = 0.24; mumlar = [];
      for (var i = 0; i < n; i++) {
        var yon = 0.24 + 0.52 * (i + 1) / n + 0.1 * Math.sin(i * 0.85), k = kis(yon + (sayi(i) - 0.5) * 0.13, 0.08, 0.92);
        mumlar.push(fitil({ ac: f, kapa: k }, i)); f = k;
      }
    }
    // Hücrenin ne kadarı dolu: kare o oranda büyür, mum bir hücreden öbürüne akar
    function dolu(j, a, b) { return kis(Math.min(j + 1, b) - Math.max(j, a), 0, 1); }
    function yer(p) { return (0.04 + 0.92 * (1 - kis(p, 0, 1))) * satir; }
    function ciz(t) {
      var yol = [new Path2D(), new Path2D(), new Path2D()], n = mumlar.length, bas = en - n * GEN * h + h + kayma;
      var acilis = azalt.matches ? 1 : !acildi ? 0 : basla ? (t - basla) / ACILIS : 1;
      function kareCiz(y, sol, j, b) { var s = h * b; if (s > 0.3) y.rect(sol + (h - s) / 2, j * h + (h - s) / 2, s, s); }
      // Ekran ölçeği küsuratlıysa tuval 1 pikselden az taşar, kenarda kalıntı birikmesin
      c.clearRect(0, 0, en + 1, boy + 1);
      if (en) c.drawImage(izgara, 0, 0, en, boy);
      mumlar.forEach(function (m, i) {
        var g = yumusa((acilis * 1.3 - i / n) / 0.3); if (!g) return;
        var sol = bas + i * GEN * h, orta = yer((m.ac + m.kapa) / 2), y = yol[m.kapa >= m.ac ? 1 : 0];
        function ac(v) { return orta + (v - orta) * g; }
        var a = ac(yer(Math.max(m.ac, m.kapa))), b = ac(yer(Math.min(m.ac, m.kapa))), ust = ac(yer(m.ust)), alt = ac(yer(m.alt));
        if (b - a < 1) { var o = (a + b) / 2; a = o - 0.5; b = o + 0.5; }
        for (var j = Math.max(0, Math.floor(ust)); j < Math.min(satir, Math.ceil(alt)); j++) {
          var govde = dolu(j, a, b);
          for (var k = 0; k < 3; k++) kareCiz(y, sol + k * h, j, Math.max(0.9 * Math.sqrt(govde), k === 1 ? 0.42 * dolu(j, ust, alt) : 0));
        }
      });
      // Hareketli ortalama
      var onc = null;
      mumlar.forEach(function (m, i) {
        if (i < ORT - 1 || acilis * 1.3 - i / n < 0.3) return;
        var o = 0; for (var k = 0; k < ORT; k++) o += mumlar[i - k].kapa / ORT;
        if (onc !== null) for (k = 0; k < GEN; k++) kareCiz(yol[2], bas + ((i - 1) * GEN + 1 + k) * h, Math.floor(yer(onc + (o - onc) * k / GEN)), 0.5);
        onc = o;
      });
      yol.forEach(function (y, i) { c.fillStyle = renkler[i]; c.fill(y); });
    }
    function boyutla() {
      var d = window.devicePixelRatio || 1, s = getComputedStyle(el);
      en = el.clientWidth; boy = el.clientHeight; if (!en || !boy) return;
      h = Math.max(7, en / 76); satir = Math.floor(boy / h); h = boy / satir;
      renkler = ['--renk', '--es', '--murekkep', '--cizgi'].map(function (ad) { return s.getPropertyValue(ad); });
      tuval.width = izgara.width = Math.round(en * d); tuval.height = izgara.height = Math.round(boy * d);
      c.setTransform(d, 0, 0, d, 0, 0);
      // Arkadaki nokta ızgarası bir kez çizilir
      var z = izgara.getContext('2d'); z.setTransform(d, 0, 0, d, 0, 0); z.fillStyle = renkler[3];
      for (var x = en - h * GEN / 2; x > 0; x -= h * GEN) for (var j = 0.5; j < satir; j += GEN) z.fillRect(x - 1, j * h - 1, 2, 2);
      kayma = 0; kur(); ciz(performance.now());
    }
    function kare(t) {
      raf = 0;
      // Kaydırırken bekler, kareler kaydırmaya kalır
      if (acildi && !basla && t - kaydi < 150) { onceki = 0; if (gorunur) uyan(); return; }
      var dt = onceki ? Math.min(50, t - onceki) : 16, surer = false, son = mumlar[mumlar.length - 1];
      onceki = t;
      if (basla) { if (t - basla > ACILIS) basla = 0; surer = true; }
      else if (acildi && gorunur && !azalt.matches) {
        // Yeni mumun gideceği yer: rastgele adım, ortadan uzaklaştıkça geri çekilir
        if (yon === null) yon = kis(son.kapa + (sayi(sira * 5 + 3) - 0.5) * 0.4 + (0.55 - son.kapa) * 0.25, 0.1, 0.9);
        var hedef = yon + 0.05 * Math.sin(t / 170) * (1 - gecen / MUM);
        son.kapa += (hedef - son.kapa) * (1 - Math.exp(-dt / 260));
        son.ust = Math.max(son.ust, son.kapa); son.alt = Math.min(son.alt, son.kapa);
        gecen += dt; surer = true;
        if (gecen > MUM) {
          gecen = 0; yon = null; kayma += GEN * h; fitil(son, sira++); mumlar.shift();
          mumlar.push({ ac: son.kapa, kapa: son.kapa, ust: son.kapa + 0.01, alt: son.kapa - 0.01 });
        }
      }
      if (kayma > 0.3) { kayma *= Math.exp(-dt / 90); surer = true; } else kayma = 0;
      ciz(t);
      if (surer) raf = requestAnimationFrame(kare); else onceki = 0;
    }
    function uyan() { if (!raf) raf = requestAnimationFrame(kare); }
    function ac() { if (acildi || !hazir || !istendi) return; acildi = true; basla = performance.now(); uyan(); }
    // Baştan çizer
    function yenile() { if (azalt.matches || !acildi) return; yon = null; gecen = 0; kayma = 0; kur(); basla = performance.now(); uyan(); }
    azalt.addEventListener('change', uyan);
    window.addEventListener('scroll', function () { kaydi = performance.now(); }, { passive: true });
    new IntersectionObserver(function (g) { gorunur = g[g.length - 1].isIntersecting; if (gorunur) uyan(); }).observe(el);
    if (window.ResizeObserver) new ResizeObserver(function () { if (Math.abs(el.clientWidth - en) > 1 || !dokunmatik.matches && Math.abs(el.clientHeight - boy) > 1) boyutla(); }).observe(el);
    boyutla();
    // Açılış perdesiyle birlikte başlar
    var kalkti = function () { hazir = true; ac(); };
    if (document.fonts) document.fonts.load('800 100px Anybody').then(kalkti, kalkti); else kalkti();
    return { dalga: function () {}, yuksel: yenile, goster: function () { istendi = true; ac(); } };
  }

  // Dev yazı: harf genişliği (50-150) imlece veya parmağa göre dağılır.
  // Satırın toplam genişliği hep aynıdır: bir harf genişlerken diğerleri tam o kadar daralır.
  function devYazi(el) {
    var satirlar = (el.getAttribute('data-esne') || el.textContent).split('|');
    el.setAttribute('aria-label', satirlar.join(' '));
    if (!/^H[1-6]$/.test(el.tagName)) el.setAttribute('role', 'img');
    el.textContent = '';
    var harfler = [], ORNEK = [50, 75, 100, 125, 150];
    var gruplar = satirlar.map(function (yazi, s) {
      var satir = document.createElement('span'), grup = document.createElement('span'), blok = document.createElement('span');
      satir.className = 'satir'; grup.className = 'harfler'; blok.className = 'blok';
      satir.setAttribute('aria-hidden', 'true');
      var dizi = Array.from(yazi).map(function (h, i) {
        var sp = document.createElement('span');
        sp.textContent = h; grup.appendChild(sp);
        var o = { el: sp, s: s, i: i, w: 50, h: 50, en: [], dinlen: 0 };
        o.dinlen = Math.round(98 + 44 * Math.sin(i * 1.7 + s * 2.4 + 0.6));
        o.el.style.setProperty('--w', o.dinlen);
        harfler.push(o); return o;
      });
      satir.appendChild(grup); satir.appendChild(blok); el.appendChild(satir);
      return { grup: grup, dizi: dizi, L: 0, doku: kareler(blok, s % 2) };
    });
    var boy = 160, raf = 0, onceki = 0, isaret = null, basla = 0, supur = 0;
    var hedefEski = false, hazir = false, istendi = false, gorundu = false, sonEn = 0, sonBoy = 0, birak = 0;

    // Harfin 1px yazı boyundaki eni, ölçülmüş örneklerin arasından
    function enAl(o, w) {
      var k = kis((w - 50) / 25, 0, 4), n = Math.min(3, Math.floor(k));
      return o.en[n] + (o.en[n + 1] - o.en[n]) * (k - n);
    }
    // Bütün harfleri aynı miktarda kaydırarak toplamı L yapar
    function dengele(dizi, ham, L) {
      var alt = -150, ust = 150, d = 0;
      for (var n = 0; n < 16; n++) {
        d = (alt + ust) / 2;
        var t = 0;
        for (var i = 0; i < dizi.length; i++) t += enAl(dizi[i], kis(ham[i] + d, 50, 150));
        if (t > L) ust = d; else alt = d;
      }
      return ham.map(function (h) { return kis(h + d, 50, 150); });
    }
    // Tam sayı: tarayıcı her küsuratlı genişlik için yeni font üretir, tam sayılar önbellekten gelir
    function yaz(o, w) { w = Math.round(w); if (w !== o.yazili) { o.yazili = w; o.el.style.setProperty('--w', w); } }
    function dinlen() { gruplar.forEach(function (g) { g.grup.style.width = ''; }); harfler.forEach(function (o) { o.w = o.h = o.dinlen; yaz(o, o.w); }); }

    function olc() {
      gruplar.forEach(function (g) { g.grup.style.width = ''; });
      el.style.fontSize = '200px';
      harfler.forEach(function (o) { o.en = []; });
      ORNEK.forEach(function (w) {
        harfler.forEach(function (o) { yaz(o, w); });
        harfler.forEach(function (o) { o.en.push(o.el.getBoundingClientRect().width / 200); });
      });
      gruplar.forEach(function (g) { g.L = g.dizi.reduce(function (t, o) { return t + enAl(o, o.dinlen); }, 0); });
      hazir = true;
    }
    function sigdir(zorla) {
      if (!hazir) return;
      var en = el.clientWidth, ust = parseFloat(getComputedStyle(el).getPropertyValue('--pf-h')) || window.innerHeight;
      if (!en) return;
      // Telefonda adres çubuğu yüksekliği değiştirir; yalnızca en değişince yeniden boyutlan
      if (!zorla && Math.abs(en - sonEn) < 1 && (dokunmatik.matches || Math.abs(ust - sonBoy) < 1)) return;
      sonEn = en; sonBoy = ust;
      var L = Math.max.apply(null, gruplar.map(function (g) { return g.L; }));
      boy = Math.min(en * 0.86 / L, ust * 0.48 / gruplar.length);
      el.style.fontSize = boy.toFixed(2) + 'px';
      if (azalt.matches) { dinlen(); return; }
      if (!gorundu) { harfler.forEach(function (o) { yaz(o, 50); }); return; }
      ciz();
    }
    function hedefle() {
      gruplar.forEach(function (g) {
        if (isaret === null) { g.dizi.forEach(function (o) { o.h = o.dinlen; }); return; }
        // İşaretin altındaki harfi bulmak için yerleşimi birkaç kez çöz: aynı nokta hep aynı sonucu verir
        // Tersten yazılıyken ilk harf sağdadır
        var w = g.dizi.map(function () { return 100; }), x = el.closest('.pf-ters') ? g.L - isaret / boy : isaret / boy;
        w = dengele(g.dizi, w, g.L);
        for (var n = 0; n < 4; n++) {
          var sol = 0;
          var ham = g.dizi.map(function (o, i) {
            var e = enAl(o, w[i]), d = (sol + e / 2 - x) / 0.62; sol += e;
            return 60 + 90 * Math.exp(-d * d);
          });
          var yeni = dengele(g.dizi, ham, g.L);
          w = w.map(function (v, i) { return (v + yeni[i]) / 2; });
        }
        w = dengele(g.dizi, w, g.L);
        g.dizi.forEach(function (o, i) { o.h = w[i]; });
      });
    }
    function ciz() {
      gruplar.forEach(function (g) {
        if (basla) { g.grup.style.width = ''; g.dizi.forEach(function (o) { yaz(o, o.w); }); return; }
        var w = dengele(g.dizi, g.dizi.map(function (o) { return o.w; }), g.L);
        g.dizi.forEach(function (o, i) { yaz(o, w[i]); });
        g.grup.style.width = (g.L * boy).toFixed(2) + 'px';
      });
    }
    function kare(t) {
      raf = 0;
      var dt = onceki ? Math.min(50, t - onceki) : 16, surer = false;
      onceki = t;
      if (supur) {
        var p = (t - supur) / 900;
        if (p >= 1) { supur = 0; isaret = null; } else { isaret = el.clientWidth * (p * 1.2 - 0.1); surer = true; }
        hedefEski = true;
      }
      if (hedefEski && !basla) { hedefEski = false; hedefle(); }
      // Süreye bağlı yumuşatma: 60 ve 120 Hz ekranda aynı hız
      var k = 1 - Math.exp(-dt / (basla ? 150 : 110));
      harfler.forEach(function (o) {
        if (basla && t - basla < (o.i + o.s * 2) * 70) { surer = true; return; }
        var f = o.h - o.w;
        if (Math.abs(f) > 0.15) { o.w += f * k; surer = true; } else o.w = o.h;
      });
      if (!surer && basla) { basla = 0; hedefle(); surer = isaret !== null; }
      ciz();
      if (surer) raf = requestAnimationFrame(kare); else onceki = 0;
    }
    function uyan() {
      if (!hazir || !gorundu) return;
      if (azalt.matches) { cancelAnimationFrame(raf); raf = 0; basla = supur = 0; isaret = null; dinlen(); return; }
      hedefEski = true;
      if (!raf) raf = requestAnimationFrame(kare);
    }
    function ac() {
      if (gorundu || !hazir || !istendi) return;
      gorundu = true; basla = performance.now();
      harfler.forEach(function (o) { o.w = 50; o.h = o.dinlen; });
      uyan();
    }
    function patla(e) { if (!azalt.matches) gruplar.forEach(function (g) { g.doku.patla(e); }); }
    function yuksel(e) {
      if (azalt.matches) return;
      patla(e);
      harfler.forEach(function (o) {
        o.el.getAnimations().forEach(function (a) { a.cancel(); });
        o.el.animate([{ opacity: 0, transform: 'translateY(.4em)' }, { opacity: 1, transform: 'none' }],
          { duration: 900, delay: (o.i + o.s * 2) * 70, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
      });
    }
    function yerAl(e) { return e.clientX - el.getBoundingClientRect().left; }
    var alan = el.closest('.pf-bolum') || el;
    alan.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || azalt.matches) return;
      supur = 0; isaret = yerAl(e); uyan();
      gruplar.forEach(function (g) { g.doku.isaret(e); });
    });
    alan.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { isaret = null; uyan(); dokuBirak(); } });
    function dokuBirak() { gruplar.forEach(function (g) { g.doku.birak(); }); }
    // Parmak: harfe dokun veya yana sürükle. Dikey kaydırma sayfada kalır.
    function dokun(e) {
      if (e.pointerType === 'mouse' || azalt.matches) return;
      clearTimeout(birak); supur = 0; isaret = yerAl(e); uyan();
      gruplar.forEach(function (g) { g.doku.isaret(e); });
    }
    function kaldir(e) {
      if (e.pointerType === 'mouse') return;
      clearTimeout(birak); birak = setTimeout(function () { isaret = null; uyan(); dokuBirak(); }, e.type === 'pointercancel' ? 0 : 700);
    }
    el.addEventListener('pointerdown', dokun);
    el.addEventListener('pointermove', dokun);
    el.addEventListener('pointerup', kaldir);
    el.addEventListener('pointercancel', kaldir);
    azalt.addEventListener('change', uyan);
    function kur() { olc(); sigdir(true); ac(); }
    var metin = satirlar.join('');
    if (document.fonts) document.fonts.load('800 100px Anybody', metin).then(kur, kur); else kur();
    if (window.ResizeObserver) new ResizeObserver(function () { sigdir(); }).observe(el);
    window.addEventListener('resize', function () { sigdir(); });
    return {
      dalga: function () { if (azalt.matches || !gorundu || basla) return; supur = performance.now(); uyan(); patla(); },
      yuksel: yuksel,
      // Aynı harf sayısında başka bir yazı gösterir
      yazi: function (yeni) {
        yeni.split('|').forEach(function (satir, s) {
          Array.from(satir).forEach(function (h, i) { gruplar[s].dizi[i].el.textContent = h; });
        });
        olc(); sigdir(true); yuksel();
      },
      goster: function () { istendi = true; ac(); }
    };
  }

  // Proje adı: satırı bölmeden ne kadar genişleyebilirse o kadar genişler
  function adlariOlc(satirlar) {
    satirlar.forEach(function (a) {
      var ad = a.querySelector('.isim'); if (!ad) return;
      var yer = a.clientWidth, s = getComputedStyle(a), dar = s.gridTemplateColumns.split(' ').length < 3;
      var bos = dar ? yer - 40 : yer - 64 - s.gridTemplateColumns.split(' ').slice(1).reduce(function (t, v) { return t + parseFloat(v) + parseFloat(s.columnGap); }, 0);
      var k = ad.cloneNode(true);
      k.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;transition:none;width:max-content';
      a.appendChild(k);
      var son = 60;
      for (var w = dar ? 95 : 105; w > 60; w -= 5) {
        k.style.fontVariationSettings = '"wdth" ' + w;
        if (k.getBoundingClientRect().width <= bos) { son = w; break; }
      }
      a.removeChild(k);
      ad.style.setProperty('--genis', son);
    });
  }

  // Şerit: görününce hız alır, yavaşlayıp durur. Kaydırma ve imleç yeniden iter.
  function serit(el) {
    var akan = el.querySelector('.akan'), ilk = akan.querySelector('ul');
    for (var k = 0; k < 3; k++) { var kopya = ilk.cloneNode(true); kopya.setAttribute('aria-hidden', 'true'); akan.appendChild(kopya); }
    var x = 0, hiz = 0, raf = 0, en = ilk.offsetWidth || 1;
    // Genişlik her karede değil, değişince ölçülür
    if (window.ResizeObserver) new ResizeObserver(function () { en = ilk.offsetWidth || 1; }).observe(ilk);
    function kare() {
      raf = 0;
      x = (((x + hiz) % en) + en) % en; hiz *= 0.985;
      akan.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
      if (Math.abs(hiz) > 0.05) raf = requestAnimationFrame(kare);
    }
    function it(g) { if (azalt.matches) return; hiz = kis(hiz + g, -14, 14); if (!raf) raf = requestAnimationFrame(kare); }
    el.addEventListener('pointerenter', function () { it(6); });
    azalt.addEventListener('change', function () { if (azalt.matches) hiz = 0; });
    return { it: it };
  }

  // İmleç: yalnızca fare varken
  function imlec(kok) {
    var ince = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!ince.matches) return;
    var el = document.createElement('div');
    el.className = 'pf-imlec'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="iz"><div class="kutu"><span></span></div></div><div class="ok"><svg viewBox="0 0 26 26"><path d="M2 2 L23 10 L13 13 L10 23 Z"/></svg></div>';
    document.body.appendChild(el);
    var ok = el.querySelector('.ok'), iz = el.querySelector('.iz'), kutu = el.querySelector('.kutu'), yazi = el.querySelector('span');
    var x = 0, y = 0, ix = 0, iy = 0, raf = 0, acik = false, sonHedef = null;
    function etiket(t) {
      if (t) yazi.textContent = t;
      el.classList.toggle('yazili', !!t);
    }
    function bak(h) {
      if (!h || h === sonHedef || !kok.contains(h)) return;
      sonHedef = h;
      var alan = h.closest('.pf-bolum,.pf-serit,.pf-menu') || kok, tema = h.closest('[data-theme]'), s = getComputedStyle(alan);
      el.setAttribute('data-theme', tema ? tema.getAttribute('data-theme') : 'beyaz');
      el.style.setProperty('--imlec', s.getPropertyValue('--imlec').trim() || 'var(--limon)');
      var e = h.closest('[data-imlec]'), a = h.closest('a,button'), t = '';
      if (e) t = e.getAttribute('data-imlec');
      else if (h.closest('.pf-is')) t = 'Bak';
      else if (h.closest('a[href^="mailto:"]')) t = 'Yaz';
      else if (h.closest('[data-kopyala]')) t = 'Kopyala';
      etiket(t); el.classList.toggle('buyuk', !t && !!a);
    }
    function kare() {
      raf = 0;
      var dx = x - ix, dy = y - iy;
      if (azalt.matches) { ix = x; iy = y; dx = dy = 0; } else { ix += dx * 0.2; iy += dy * 0.2; }
      var bos = !el.classList.contains('yazili');
      var ex = bos ? 1 + kis(Math.abs(dx) / 22, 0, 3.5) : 1, ey = bos ? 1 + kis(Math.abs(dy) / 22, 0, 3.5) : 1;
      ok.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      iz.style.transform = 'translate(' + ix.toFixed(1) + 'px,' + iy.toFixed(1) + 'px)';
      kutu.style.transform = 'scale(' + (ex / Math.sqrt(ey)).toFixed(2) + ',' + (ey / Math.sqrt(ex)).toFixed(2) + ')';
      if (Math.abs(dx) + Math.abs(dy) > 0.4) raf = requestAnimationFrame(kare);
    }
    function kapat() { acik = false; el.classList.remove('acik'); kok.classList.remove('pf-imlecli'); }
    kok.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { kapat(); return; }
      x = e.clientX; y = e.clientY;
      if (!acik) { acik = true; ix = x; iy = y; el.classList.add('acik'); kok.classList.add('pf-imlecli'); }
      bak(e.target);
      if (!raf) raf = requestAnimationFrame(kare);
    });
    kok.addEventListener('pointerleave', kapat);
    kok.addEventListener('pointerdown', function () { el.classList.add('basili'); });
    window.addEventListener('pointerup', function () { el.classList.remove('basili'); });
    window.addEventListener('pointercancel', function () { el.classList.remove('basili'); });
    (kok.hasAttribute('data-kaydir') ? kok : window).addEventListener('scroll', function () { if (acik) bak(document.elementFromPoint(x, y)); }, { passive: true });
  }

  // Sürprizler: hiçbiri bildirim göstermez, hepsi sayfanın kendi içinde olur
  function surprizler(kok, devler, sondaMi) {
    function dalga() { devler.forEach(function (d) { d.api.dalga(); }); }
    // "ters" yazınca veya beşinci blok tıklamasında başlıklar tersten yazılır
    function cevir(e) {
      kok.classList.toggle('pf-ters');
      devler.forEach(function (d) { d.api.yuksel(e && d.el.contains(e.target) ? e : null); });
    }
    // Bloğa tıklayınca harfler yeniden yükselir
    var sira = 0;
    kok.addEventListener('click', function (e) {
      var blok = e.target.closest('.pf-dev .blok'); if (!blok) return;
      if (++sira % 5 === 0) { cevir(e); return; }
      devler.forEach(function (d) { if (d.el.contains(blok)) d.api.yuksel(e); });
    });
    // "simit" yazınca imlecin bloğu simit olur
    var son = '';
    window.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
      son = (son + e.key.toLowerCase()).slice(-5);
      if (son.endsWith('ters')) { son = ''; cevir(); }
      else if (son === 'simit') { son = ''; document.body.classList.toggle('pf-simit'); }
    });
    // Fare 20 saniye durunca harfler bir kez dalgalanır
    var uyku = 0;
    kok.addEventListener('pointermove', function (e) {
      clearTimeout(uyku);
      if (e.pointerType === 'mouse') uyku = setTimeout(dalga, 20000);
    });
    // Sayfa sonunda ısrar edince çağrının yazısı kısa süre değişir
    var itis = 0, oldu = false, cagri = devler.find(function (d) { return d.el.hasAttribute('data-israr'); });
    kok.addEventListener('wheel', function (e) {
      if (!cagri) return;
      if (e.deltaY <= 0 || !sondaMi()) { itis = 0; if (e.deltaY < 0) oldu = false; return; }
      itis += e.deltaY;
      if (itis > 900 && !oldu) {
        oldu = true;
        cagri.api.yazi(cagri.el.getAttribute('data-israr'));
        setTimeout(function () { cagri.api.yazi(cagri.el.getAttribute('data-esne')); }, 3600);
      }
    }, { passive: true });
  }

  // Tarayıcı bir harf genişliğini ilk kez çizerken fontu yeniden üretir (yaklaşık 1,5 ms), sonra önbellekten alır.
  // Hareketli yazıların genişlikleri boş anlarda önceden üretilir, yoksa ilk kaydırma ve ilk hover takılır.
  function isit(kok) {
    if (azalt.matches) return;
    var bosta = window.requestIdleCallback || function (f) { setTimeout(function () { f({ timeRemaining: function () { return 5; } }); }, 30); };
    var e = document.createElement('div'), isler = [];
    e.setAttribute('aria-hidden', 'true');
    e.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;contain:strict;visibility:hidden;white-space:nowrap';
    // Sayfadaki sırayla: seçici, en dar, en geniş (--gen değerleri portfolyo.css içinde)
    [['.pf-bolum h2:not(.pf-dev)', 50, 100], ['.pf-is .isim', 60, 105], ['.pf-dev', 50, 150], ['.pf-esnek>span', 65, 125]].forEach(function (t) {
      var hepsi = Array.from(kok.querySelectorAll(t[0])); if (!hepsi.length) return;
      var s = getComputedStyle(hepsi[0]), yazi = Array.from(new Set(hepsi.map(function (a) { return a.textContent; }).join(''))).join('');
      for (var w = t[1]; w <= t[2]; w++) isler.push([yazi, s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily, w]);
    });
    document.body.appendChild(e);
    // Bir adım ancak öncekinin süresi kadar boşluk varsa çalışır: yavaş telefonda kaydırmayla yarışmaz
    var n = 0, sonSure = 3;
    bosta(function adim(sure) {
      while (n < isler.length && sure.timeRemaining() > sonSure) {
        var i = isler[n++], t = performance.now();
        e.textContent = i[0]; e.style.font = i[1]; e.style.fontVariationSettings = '"wdth" ' + i[2];
        e.getBoundingClientRect();
        sonSure = Math.max(2, performance.now() - t);
      }
      if (n < isler.length) bosta(adim); else e.remove();
    });
  }

  function baslat(kok) {
    kok = typeof kok === 'string' ? document.querySelector(kok) : kok || document.querySelector('.pf');
    if (!kok || kok.__pf) return; kok.__pf = true;
    kok.classList.add('pf-js');
    var acilis = document.querySelector('.pf-acilis');
    if (acilis) {
      var kaldir = function () { requestAnimationFrame(function () { acilis.classList.add('kalk'); setTimeout(function () { acilis.remove(); }, 1200); }); };
      if (document.fonts) document.fonts.load('800 100px Anybody').then(kaldir, kaldir); else kaldir();
    }
    var kaydiran = kok.hasAttribute('data-kaydir') ? kok : null, hedef = kaydiran || window;
    function boyut() { return kaydiran ? kaydiran.clientHeight : window.innerHeight; }
    function ust() { return kaydiran ? kaydiran.getBoundingClientRect().top : 0; }

    var bolumler = Array.from(kok.querySelectorAll('.pf-bolum'));
    bolumler.forEach(function (b) {
      if (b.hasAttribute('data-perdesiz')) return;
      var p = document.createElement('div'); p.className = 'pf-perde'; p.setAttribute('aria-hidden', 'true');
      [3, 1, 2, 1.4, 4].forEach(function (pay) { var i = document.createElement('i'); i.style.setProperty('--pay', pay); p.appendChild(i); });
      b.appendChild(p);
    });
    var devler = Array.from(kok.querySelectorAll('[data-esne]')).map(function (el) { return { el: el, api: devYazi(el) }; });
    kok.querySelectorAll('[data-grafik]').forEach(function (el) { devler.push({ el: el, api: grafik(el) }); });
    var seritler = Array.from(kok.querySelectorAll('.pf-serit')).map(function (el) { return { el: el, api: serit(el) }; });
    var satirlar = Array.from(kok.querySelectorAll('.pf-is'));
    var foto = kok.querySelector('.pf-foto');
    var menu = kok.querySelector('.pf-menu');
    var linkler = menu ? Array.from(menu.querySelectorAll('li a[href^="#"]')).map(function (a) { return { a: a, b: kok.querySelector(a.getAttribute('href')) }; }) : [];
    kok.querySelectorAll('mark').forEach(function (m, i) { m.style.setProperty('--sira', i); });

    var goz = new IntersectionObserver(function (gelen) {
      gelen.forEach(function (g) {
        if (!g.isIntersecting) return;
        g.target.classList.add('geldi');
        devler.forEach(function (d) { if (d.el === g.target) d.api.goster(); });
        seritler.forEach(function (s) { if (s.el === g.target) s.api.it(9); });
        if (!g.target.classList.contains('pf-serit')) goz.unobserve(g.target);
      });
    }, { root: kaydiran, rootMargin: '0px', threshold: 0.05 });
    kok.querySelectorAll('[data-gir],[data-esne],[data-grafik],.pf-serit').forEach(function (el) { goz.observe(el); });

    var onceki = kaydiran ? kaydiran.scrollTop : window.scrollY, bekliyor = false;
    var PAY = [0, 0.18, 0.06, 0.28, 0.12];
    function guncelle() {
      bekliyor = false;
      var H = boyut(), T = ust(), y = kaydiran ? kaydiran.scrollTop : window.scrollY, fark = y - onceki; onceki = y;
      // Önce bütün ölçümler, sonra yazmalar: araya yazma girerse tarayıcı her ölçümde yerleşimi yeniden hesaplar
      var yerler = bolumler.map(function (b) { return b.getBoundingClientRect(); });
      var f = foto && foto.getBoundingClientRect(), linkYer = linkler.map(function (l) { return l.b && l.b.getBoundingClientRect(); });
      var seritYer = seritler.map(function (s) { return s.el.getBoundingClientRect(); });
      var satirYer = dokunmatik.matches ? satirlar.map(function (a) { return a.getBoundingClientRect(); }) : [];
      var sonda = kaydiran ? y + H >= kaydiran.scrollHeight - 2 : y + H >= document.documentElement.scrollHeight - 2;
      bolumler.forEach(function (b, s) {
        var perde = b.lastElementChild;
        if (perde && perde.className === 'pf-perde') {
          var p = kis((H - yerler[s].top + T) / (H * 0.8), 0, 1);
          if (p === perde.__p) return;
          perde.__p = p;
          Array.from(perde.children).forEach(function (i, n) { i.style.transform = 'scaleY(' + (1 - kis((p - PAY[n]) / 0.7, 0, 1)).toFixed(3) + ')'; });
        }
      });
      if (foto) { foto.style.setProperty('--kayma', azalt.matches ? 0.5 : (1 - kis((f.top - T + f.height) / (H + f.height), 0, 1)).toFixed(3)); }
      if (fark) seritler.forEach(function (s, i) { var r = seritYer[i]; if (r.bottom > T && r.top < T + H) s.api.it(fark * 0.05); });
      satirYer.forEach(function (r, i) { var a = satirlar[i], o = T + H * 0.5; a.classList.toggle('secili', r.top <= o && r.bottom > o); });
      if (menu) {
        var aktif = 0;
        linkler.forEach(function (l, i) { if (l.b && linkYer[i].top - T <= 65) aktif = i; });
        if (sonda && linkler.length > 1 && y > 0) aktif = linkler.length - 1;
        linkler.forEach(function (l, i) {
          if (i === aktif) l.a.setAttribute('aria-current', 'true'); else l.a.removeAttribute('aria-current');
          if (!l.b) return;
          var r = linkYer[i];
          l.a.style.setProperty('--ilerleme', i === aktif ? (sonda ? 1 : kis((T + 64 - r.top + 1) / r.height, 0.08, 1)).toFixed(3) : 0);
        });
        var alt = linkler[aktif] && linkler[aktif].b;
        if (alt) {
          menu.setAttribute('data-theme', alt.getAttribute('data-theme') || 'beyaz');
        }
      }
    }
    function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }
    hedef.addEventListener('scroll', iste, { passive: true });
    window.addEventListener('resize', iste);
    function fareVar() { kok.classList.toggle('pf-fare', !dokunmatik.matches); if (!dokunmatik.matches && !kok.hasAttribute('data-ornek')) satirlar.forEach(function (a) { a.classList.remove('secili'); }); iste(); }
    dokunmatik.addEventListener('change', fareVar); fareVar();
    if (satirlar.length) {
      var listeEn = 0, liste = satirlar[0].parentElement;
      var olcAd = function () { listeEn = liste.clientWidth; adlariOlc(satirlar); };
      if (document.fonts) document.fonts.load('750 64px Anybody', 'Aığş').then(olcAd, olcAd); else olcAd();
      if (window.ResizeObserver) new ResizeObserver(function () { if (Math.abs(liste.clientWidth - listeEn) > 1) olcAd(); }).observe(liste);
    }
    azalt.addEventListener('change', iste);
    if (kaydiran) kok.style.setProperty('--pf-h', (kaydiran.clientHeight - 64) + 'px');

    kok.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (a) {
        e.preventDefault();
        var id = a.getAttribute('href'), b = id.length > 1 && kok.querySelector(id);
        if (b) {
          b.scrollIntoView({ behavior: azalt.matches ? 'auto' : 'smooth', block: 'start' });
          b.setAttribute('tabindex', '-1'); b.style.outline = 'none'; b.focus({ preventScroll: true });
        }
        return;
      }
      var k = e.target.closest('[data-kopyala]');
      if (k) {
        var yazi = k.querySelector('.pf-esnek>span'), eski = k.getAttribute('data-eski') || yazi.textContent;
        k.setAttribute('data-eski', eski);
        var bitti = function (s) { yazi.textContent = s; clearTimeout(k.__t); k.__t = setTimeout(function () { yazi.textContent = eski; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(k.getAttribute('data-kopyala')).then(function () { bitti('Kopyalandı'); }, function () { bitti('Kopyalanamadı'); });
        else bitti('Kopyalanamadı');
      }
    });
    guncelle();
    imlec(kok);
    if (document.fonts) document.fonts.load('800 100px Anybody').then(function () { isit(kok); });
    surprizler(kok, devler, function () {
      return kaydiran ? kaydiran.scrollTop + kaydiran.clientHeight >= kaydiran.scrollHeight - 2 : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
  }
  window.Portfolyo = { baslat: baslat };
})();
