/* =========================================================
   FX 3 — solar HUD, warp lines, counters, extra motion
   ========================================================= */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    /* ---------- solar HUD ---------- */
    var hud = document.createElement('div');
    hud.id = 'solarHud';
    hud.innerHTML =
      '<span class="shud__tag">SOL SYSTEM // LIVE MAP</span>' +
      '<b class="shud__planet" id="shudPlanet">СОЛНЦЕ</b>' +
      '<div class="shud__row"><span>ПЛАНЕТ</span><i>08</i></div>' +
      '<div class="shud__row"><span>ДИСТАНЦИЯ</span><i id="shudDist">0.00 AU</i></div>' +
      '<div class="shud__bar"><i id="shudBar"></i></div>' +
      '<span class="shud__hint">SCROLL TO APPROACH</span>';
    document.body.appendChild(hud);

    var dist = document.getElementById('shudDist');
    var bar = document.getElementById('shudBar');
    var planet = document.getElementById('shudPlanet');
    var names = [
      [0.0, 'СОЛНЦЕ'], [0.16, 'МЕРКУРИЙ'], [0.3, 'ВЕНЕРА'], [0.44, 'ЗЕМЛЯ'],
      [0.58, 'МАРС'], [0.7, 'ЮПИТЕР'], [0.82, 'САТУРН'], [0.91, 'УРАН'], [1.0, 'НЕПТУН']
    ];

    function onScroll() {
      var scrollMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / scrollMax));
      if (dist) dist.textContent = (p * 4.2).toFixed(2) + ' AU';
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      if (planet) {
        var name = names[0][1];
        for (var i = 0; i < names.length; i++) if (p >= names[i][0]) name = names[i][1];
        if (planet.textContent !== name) planet.textContent = name;
      }
      // warp lines intensity follows scroll speed
      var warp = document.getElementById('fxWarpLines');
      if (warp) {
        var v = Math.abs(window.scrollY - (onScroll._last || 0));
        onScroll._last = window.scrollY;
        warp.style.opacity = Math.min(0.7, v / 300).toFixed(2);
        warp.style.transform = 'scale(' + (1 + Math.min(0.35, v / 1800)).toFixed(3) + ')';
      }
    }
    onScroll._last = 0;
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- warp lines layer ---------- */
    var warp = document.createElement('div');
    warp.id = 'fxWarpLines';
    warp.setAttribute('aria-hidden', 'true');
    document.body.appendChild(warp);

    /* ---------- global scan sweep ---------- */
    if (!reduced) {
      var scan = document.createElement('div');
      scan.id = 'fxGlobalScan';
      scan.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scan);
    }

    /* ---------- hero glitch loop ---------- */
    if (!reduced) {
      var heroTitle = document.querySelector('.hero__title');
      if (heroTitle) {
        setInterval(function () {
          heroTitle.classList.add('is-glitch');
          setTimeout(function () { heroTitle.classList.remove('is-glitch'); }, 520);
        }, 12500);
      }
    }

    /* ---------- logo glitch ---------- */
    var logo = document.querySelector('.hdr__logo');
    if (logo && !reduced) {
      setInterval(function () {
        logo.classList.add('is-glitch');
        setTimeout(function () { logo.classList.remove('is-glitch'); }, 420);
      }, 7600);
    }

    /* ---------- section heading reveal ---------- */
    if (window.gsap && window.ScrollTrigger && !reduced) {
      gsap.utils.toArray('.section__head h2, .section__title, .fx-carousel__head h2').forEach(function (el) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          y: 34, opacity: 0, filter: 'blur(10px)', duration: 1.0, ease: 'power3.out'
        });
      });
    }

    /* ---------- periodic planet flash ---------- */
    if (!reduced) {
      setInterval(function () {
        document.body.classList.add('fx-solar-pulse');
        setTimeout(function () { document.body.classList.remove('fx-solar-pulse'); }, 900);
      }, 11000);
    }
  });
})();
