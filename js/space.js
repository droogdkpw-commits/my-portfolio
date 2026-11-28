/* =========================================================
   SPACE — twinkling stars, shooting stars, nebula parallax
   ========================================================= */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var cosmos = document.getElementById('cosmos');
  var layer = document.getElementById('fxStars');
  var flash = document.getElementById('fxWarpFlash');
  if (!cosmos || !layer) return;

  function rnd(min, max) { return min + Math.random() * (max - min); }

  /* ---------- stars ---------- */
  var starCount = window.innerWidth < 700 ? 70 : 130;
  for (var i = 0; i < starCount; i++) {
    var s = document.createElement('i');
    var big = Math.random() > 0.86;
    s.className = 'fx-star' +
      (Math.random() > 0.9 ? ' fx-star--green' : (Math.random() > 0.92 ? ' fx-star--violet' : ''));
    var size = big ? rnd(2.2, 3.4) : rnd(1, 2);
    s.style.setProperty('--s', size.toFixed(1) + 'px');
    s.style.setProperty('--d', rnd(2.6, 6.5).toFixed(2) + 's');
    s.style.setProperty('--delay', rnd(0, 6).toFixed(2) + 's');
    s.style.left = rnd(0, 100).toFixed(2) + '%';
    s.style.top = rnd(0, 100).toFixed(2) + '%';
    layer.appendChild(s);
  }

  /* ---------- shooting stars ---------- */
  var shooters = window.innerWidth < 700 ? 3 : 7;
  for (var j = 0; j < shooters; j++) {
    var sh = document.createElement('span');
    sh.className = 'fx-shoot';
    sh.style.setProperty('--top', rnd(-5, 55).toFixed(1) + '%');
    sh.style.setProperty('--left', rnd(55, 108).toFixed(1) + '%');
    sh.style.setProperty('--len', rnd(120, 280).toFixed(0) + 'px');
    sh.style.setProperty('--angle', rnd(148, 166).toFixed(1) + 'deg');
    sh.style.setProperty('--dur', rnd(7, 16).toFixed(1) + 's');
    sh.style.setProperty('--delay', rnd(1, 14).toFixed(1) + 's');
    layer.appendChild(sh);
  }

  /* ---------- mouse parallax ---------- */
  var mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', function (e) {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  function tick() {
    mx += (tx - mx) * 0.045;
    my += (ty - my) * 0.045;
    cosmos.style.setProperty('--mx', mx.toFixed(3));
    cosmos.style.setProperty('--my', my.toFixed(3));
    layer.style.transform = 'translate3d(' + (mx * -6).toFixed(2) + 'px,' + (my * -4).toFixed(2) + 'px,0)';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- scroll drift ---------- */
  var last = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY || 0;
    if (Math.abs(y - last) > 2) {
      last = y;
      var drift = (y * 0.035) % 120;
      cosmos.style.backgroundPosition = '0 ' + drift.toFixed(1) + 'px';
    }
  }, { passive: true });

  /* ---------- warp flash on load ---------- */
  window.addEventListener('droog:ready', function () {
    if (!flash) return;
    flash.classList.remove('is-on');
    void flash.offsetWidth;
    flash.classList.add('is-on');
    setTimeout(function () { flash.classList.remove('is-on'); }, 1000);
  });
})();
