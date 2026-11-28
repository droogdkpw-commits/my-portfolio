/* =========================================================
   FX LAYER — advanced interactions for the DROOG portfolio
   Depends on main.css, fx.css, app.js (GSAP/ScrollTrigger/Lenis)
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var HAS_GSAP = typeof window.gsap !== 'undefined';
  var HAS_ST = HAS_GSAP && typeof window.ScrollTrigger !== 'undefined';
  if (HAS_ST) window.gsap.registerPlugin(window.ScrollTrigger);
  if (window.__fxLoaded) return;
  window.__fxLoaded = true;

  /* ---------------------------------------------------------
     ROOT DOM READY
  --------------------------------------------------------- */
  function boot() {
    try { injectProgress(); } catch (e) { console.warn('fx progress', e); }
    try { injectHeroDecor(); } catch (e) { console.warn('fx hero', e); }
    try { fixHeroVisibility(); } catch (e) { console.warn('fx hero-fix', e); }
    try { injectFlips(); } catch (e) { console.warn('fx flips', e); }
    try { injectStack(); } catch (e) { console.warn('fx stack', e); }
    try { injectDrawer(); } catch (e) { console.warn('fx drawer', e); }
    try { injectRail(); } catch (e) { console.warn('fx rail', e); }
    try { decorateCards(); } catch (e) { console.warn('fx cards', e); }
    try { observeGrid(); } catch (e) { console.warn('fx observer', e); }
    try { initMagnets(); } catch (e) { console.warn('fx magnets', e); }
    try { initTrail(); } catch (e) { console.warn('fx trail', e); }
    try { initScramble(); } catch (e) { console.warn('fx scramble', e); }
    try { initMonitorFlip(); } catch (e) { console.warn('fx monitor', e); }
    try { initVelocity(); } catch (e) { console.warn('fx velocity', e); }
    try { initParallax(); } catch (e) { console.warn('fx parallax', e); }
    if (HAS_ST) {
      setTimeout(function () { window.ScrollTrigger.refresh(); }, 500);
    }
  }

  /* ---------------------------------------------------------
     1. SCROLL PROGRESS
  --------------------------------------------------------- */
  function injectProgress() {
    if ($('.fx-progress')) return;
    var el = document.createElement('div');
    el.className = 'fx-progress';
    el.innerHTML = '<i></i>';
    document.body.appendChild(el);
    var bar = el.firstChild;
    var raf = null;
    function update() {
      raf = null;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (p * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------------------------------------------------
     2. HERO DECOR (orbit badge + floating tags)
  --------------------------------------------------------- */
  function injectHeroDecor() {
    var right = $('.hero__right');
    if (!right || $('.fx-orbit')) return;
    var orbit = document.createElement('div');
    orbit.className = 'fx-orbit';
    orbit.setAttribute('aria-hidden', 'true');
    orbit.innerHTML =
      '<svg viewBox="0 0 120 120">' +
      '<defs><path id="fxOrbitPath" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs>' +
      '<circle cx="60" cy="60" r="57"></circle>' +
      '<circle class="core" cx="60" cy="60" r="3"></circle>' +
      '<text class="fx-orbit__label" x="60" y="58" text-anchor="middle">24/7</text>' +
      '<text x="60" y="70" text-anchor="middle" style="font-size:5.6px;letter-spacing:.18em;fill:rgba(0,255,157,.6)">OPEN</text>' +
      '<text><textPath href="#fxOrbitPath" startOffset="0">OPEN FOR PROJECTS · WEB · MOTION · 2026 · </textPath></text>' +
      '</svg>';
    right.appendChild(orbit);

    var tags = [
      ['fx-tag--1', 'MOTION / 60FPS'],
      ['fx-tag--2', 'THREE.JS'],
      ['fx-tag--3', 'SCROLL-DRIVEN']
    ];
    tags.forEach(function (t) {
      var el = document.createElement('span');
      el.className = 'fx-tag ' + t[0];
      el.textContent = t[1];
      right.appendChild(el);
    });
  }

  /* ---------------------------------------------------------
     2b. HERO VISIBILITY SAFETY
     (a from()-tween on .hero__right can be cancelled by late
      ScrollTrigger work, leaving the right block at opacity 0)
  --------------------------------------------------------- */
  function fixHeroVisibility() {
    if (!HAS_GSAP || REDUCED) return;
    function apply() {
      var right = $('.hero__right');
      if (right && parseFloat(getComputedStyle(right).opacity) < 0.9) {
        window.gsap.fromTo(right, { opacity: 0, scale: 0.94 }, {
          opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out',
          overwrite: true, clearProps: 'transform'
        });
      }
      var marquee = $('.hero__marquee');
      if (marquee && parseFloat(getComputedStyle(marquee).opacity) < 0.9) {
        window.gsap.to(marquee, { opacity: 1, duration: 0.6, overwrite: true });
      }
    }
    setTimeout(apply, 3400);
    setTimeout(apply, 7000);
    window.addEventListener('load', function () { setTimeout(apply, 800); });
  }

  /* ---------------------------------------------------------
     3. FLIP CARDS (6 services)
  --------------------------------------------------------- */
  function injectFlips() {
    var body = $('#radar .radar__body');
    if (!body || $('.fx-flips')) return;
    var items = [
      ['Стратегия', 'Смыслы, оффер, структура и карта сайта. Сначала — зачем, потом — как.', 'BRIEF → MAP'],
      ['UI/UX и арт-дирекшн', 'Сетки, типографика, дизайн-система и живой первый экран, а не «картинка».', 'FIGMA → CODE'],
      ['Frontend', 'Чистый HTML/CSS/JS, доступность, скорость и адаптив без фреймворк-балласта.', 'ES2026'],
      ['Motion & 3D', 'GSAP, ScrollTrigger, Three.js, WebGL-частицы и кинетическая типографика.', '60 FPS'],
      ['Интеграции', 'Telegram-боты, CRM, оплата, аналитика и автоматизация заявок.', 'API / BOT'],
      ['Запуск и рост', 'Домен, SSL, Core Web Vitals, SEO-база и поддержка после релиза.', 'LIVE → GROW']
    ];
    var wrap = document.createElement('div');
    wrap.className = 'fx-flips';
    wrap.innerHTML = items.map(function (it, i) {
      var n = String(i + 1).padStart(2, '0');
      return '<div class="fx-flip" tabindex="0" role="button" aria-label="' + it[0] + ' — подробнее">' +
        '<div class="fx-flip__inner">' +
        '<div class="fx-flip__front"><span>' + n + ' / 06</span><i>↗</i><b>' + it[0] + '</b><em>' + it[2] + '</em></div>' +
        '<div class="fx-flip__back"><b>' + it[0] + '</b><p>' + it[1] + '</p><span>' + it[2] + '</span></div>' +
        '</div></div>';
    }).join('');
    body.appendChild(wrap);
    var hint = document.createElement('p');
    hint.className = 'fx-flips__hint';
    hint.innerHTML = '<i></i> наведите на карточку — она перевернётся · на телефоне — по клику';
    body.appendChild(hint);

    var cards = $$('.fx-flip', wrap);
    cards.forEach(function (card) {
      card.addEventListener('click', function () { card.classList.toggle('is-flipped'); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
      });
    });

    if (HAS_GSAP && !REDUCED) {
      window.gsap.from(cards, {
        rotateY: -88, opacity: 0, transformOrigin: 'left center', duration: 0.9,
        stagger: 0.09, ease: 'power3.out',
        scrollTrigger: { trigger: wrap, start: 'top 88%', once: true }
      });
    }

    // repeat: auto-flip one random card while the radar is in view
    if (!REDUCED && HAS_GSAP) {
      var visible = false;
      var timer = null;
      function cycle() {
        if (!visible) return;
        var pool = cards.filter(function (c) { return !c.classList.contains('is-flipped'); });
        if (!pool.length) return;
        var card = pool[(Math.random() * pool.length) | 0];
        card.classList.add('is-flipped');
        setTimeout(function () { card.classList.remove('is-flipped'); }, 2300);
      }
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !timer) timer = setInterval(cycle, 4200);
        if (!visible && timer) { clearInterval(timer); timer = null; }
      }, { threshold: 0.25 }).observe(wrap);
      setTimeout(cycle, 1800);
    }
  }

  /* ---------------------------------------------------------
     4. PINNED HORIZONTAL STACK
  --------------------------------------------------------- */
  function injectStack() {
    if ($('#stack')) return;
    var contact = $('#contact');
    if (!contact) return;
    var items = [
      ['GSAP + ScrollTrigger', 'Таймлайны, скрабы, пиннинг и сценарная анимация по скроллу.', 'MOTION ENGINE'],
      ['Three.js / WebGL', '3D-ядро, частицы, орбиты и реакция сцены на курсор.', '3D CORE'],
      ['Vanilla-Tilt', 'Объём карточек, блики и мягкая инерция наклона.', 'PERSPECTIVE'],
      ['Lenis', 'Инерционный скролл, синхронизированный со ScrollTrigger.', 'SMOOTH'],
      ['CSS 3D', 'Перевороты, выдвижения, маски и аппаратное ускорение.', 'TRANSFORMS'],
      ['Telegram Bot API', 'Заявки с сайта приходят в личку за секунды.', 'LEADS'],
      ['GitHub Pages', 'Публикация, версии и откат одним коммитом.', 'DEPLOY'],
      ['JavaScript', 'Без тяжёлых фреймворков: быстро, стабильно, надёжно.', 'ES2026'],
      ['Figma → Code', 'Дизайн-система переносится в код без потерь.', 'PIXEL PERFECT'],
      ['Аналитика', 'Метрика, цели и понятная воронка заявок.', 'GROWTH']
    ];
    var section = document.createElement('section');
    section.className = 'fx-stack section';
    section.id = 'stack';
    section.innerHTML =
      '<div class="fx-stack__pin">' +
      '<div class="section__head"><span class="section__num">05</span>' +
      '<h2 class="section__title glitch" data-text="ТЕХНОЛОГИИ">ТЕХНОЛОГИИ</h2>' +
      '<p class="section__lead">Стек, на котором собираются быстрые и живые интерфейсы. scroll-driven, без магии — только то, что реально работает.</p></div>' +
      '<div class="fx-stack__viewport"><div class="fx-stack__track">' +
      items.map(function (it, i) {
        var n = String(i + 1).padStart(2, '0');
        return '<article class="fx-stack__card">' +
          '<span class="fx-stack__glyph">' + n + '</span>' +
          '<span class="fx-stack__num">' + n + ' / 10</span>' +
          '<h3 class="fx-stack__name">' + it[0] + '</h3>' +
          '<p class="fx-stack__note">' + it[1] + '</p>' +
          '<span class="fx-stack__tag">' + it[2] + '</span></article>';
      }).join('') +
      '</div></div>' +
      '<div class="fx-stack__hint"><i></i> скролл вниз — лента едет влево</div>' +
      '</div>';
    contact.parentNode.insertBefore(section, contact);

    var oldNum = contact.querySelector('.section__num');
    if (oldNum) oldNum.textContent = '06';

    if (!HAS_ST || REDUCED) return;
    var track = $('.fx-stack__track', section);
    if (!track) return;
    var mm = window.gsap.matchMedia();
    mm.add('(min-width: 981px)', function () {
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth + 60); };
      var tween = window.gsap.to(track, { x: function () { return -distance(); }, ease: 'none' });
      window.ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: function () { return '+=' + distance(); },
        pin: true,
        scrub: 0.8,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tween
      });
      window.gsap.from($$('.fx-stack__card', section), {
        y: 46, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 80%', once: true }
      });
    });
    window.addEventListener('resize', function () { window.ScrollTrigger.refresh(); });
  }

  /* ---------------------------------------------------------
     5. PROJECT DRAWER
  --------------------------------------------------------- */
  function injectDrawer() {
    if ($('#fxDrawer')) return;
    var el = document.createElement('div');
    el.className = 'fx-drawer';
    el.id = 'fxDrawer';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="fx-drawer__backdrop" data-fx-close></div>' +
      '<aside class="fx-drawer__panel" role="dialog" aria-modal="true" aria-label="Детали проекта">' +
      '<button class="fx-drawer__close" type="button" aria-label="Закрыть" data-fx-close>✕</button>' +
      '<span class="fx-drawer__kicker">PROJECT / LIVE PREVIEW</span>' +
      '<h3 class="fx-drawer__title" id="fxDrawerTitle">—</h3>' +
      '<p class="fx-drawer__company" id="fxDrawerCompany">—</p>' +
      '<div class="fx-drawer__tags" id="fxDrawerTags"></div>' +
      '<div class="fx-drawer__frame"><iframe id="fxDrawerFrame" title="Живой предпросмотр проекта" loading="lazy"></iframe></div>' +
      '<div class="fx-drawer__actions">' +
      '<a id="fxDrawerOpen" href="#" target="_blank" rel="noopener">Открыть сайт ↗</a>' +
      '<button type="button" id="fxDrawerReel">Показать в витрине</button>' +
      '</div>' +
      '<p class="fx-drawer__note">Живой iframe. Если проект грузится медленно — откройте сайт в новой вкладке.</p>' +
      '</aside>';
    document.body.appendChild(el);

    var drawer = el;
    var frame = $('#fxDrawerFrame');
    var titleEl = $('#fxDrawerTitle');
    var companyEl = $('#fxDrawerCompany');
    var tagsEl = $('#fxDrawerTags');
    var openEl = $('#fxDrawerOpen');
    var reelBtn = $('#fxDrawerReel');
    var current = null;

    function open(card) {
      var title = card.querySelector('.card__title');
      var company = card.querySelector('.card__meta');
      var cat = card.querySelector('.card__cat');
      var tags = $$('.card__tag', card);
      titleEl.textContent = title ? title.textContent : 'Проект';
      companyEl.textContent = (company ? company.textContent : '') + (cat ? ' · ' + cat.textContent : '');
      tagsEl.innerHTML = tags.map(function (t) { return '<span>' + t.textContent + '</span>'; }).join('') +
        (cat ? '<span>' + cat.textContent + '</span>' : '');
      openEl.href = card.dataset.url || '#';
      frame.src = card.dataset.url || 'about:blank';
      current = card;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      if (window.__lenis) window.__lenis.stop();
      closeBtnFocus();
    }
    function close() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (window.__lenis) window.__lenis.start();
      setTimeout(function () { if (!drawer.classList.contains('is-open')) frame.src = 'about:blank'; }, 500);
    }
    function closeBtnFocus() {
      var btn = drawer.querySelector('.fx-drawer__close');
      if (btn) setTimeout(function () { btn.focus({ preventScroll: true }); }, 80);
    }

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-fx-close]')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
    });
    reelBtn.addEventListener('click', function () {
      if (!current) return;
      var title = (current.querySelector('.card__title') || {}).textContent || '';
      var item = $$('.reel__item').filter(function (b) {
        var t = b.querySelector('b');
        return t && t.textContent.trim() === title.trim();
      })[0];
      close();
      if (item) {
        item.click();
        var reel = $('#reel');
        if (reel) {
          if (window.__lenis) window.__lenis.scrollTo(reel, { offset: -10 });
          else reel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
    window.__fxOpenDrawer = function (card) { open(card); };
  }

  /* ---------------------------------------------------------
     6. CARD DETAIL BUTTONS
  --------------------------------------------------------- */
  function decorateCards() {
    $$('.card').forEach(function (card) {
      if (card.querySelector('.fx-detail')) return;
      var btn = document.createElement('button');
      btn.className = 'fx-detail';
      btn.type = 'button';
      btn.textContent = 'ДЕТАЛИ';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (window.__fxOpenDrawer) window.__fxOpenDrawer(card);
      });
      btn.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      card.appendChild(btn);
    });
  }

  function observeGrid() {
    var grid = $('#grid');
    if (!grid) return;
    new MutationObserver(function () { decorateCards(); }).observe(grid, { childList: true });
  }

  /* ---------------------------------------------------------
     7. SECTION RAIL
  --------------------------------------------------------- */
  function injectRail() {
    if ($('.fx-rail')) return;
    var sections = [
      ['#hero', 'TOP'], ['#radar', 'RADAR'], ['#reel', 'REEL'], ['#archive', 'ARCHIVE'],
      ['#process', 'PROCESS'], ['#stack', 'STACK'], ['#contact', 'CONTACT']
    ].filter(function (s) { return $(s[0]); });
    var rail = document.createElement('nav');
    rail.className = 'fx-rail';
    rail.setAttribute('aria-label', 'Быстрая навигация');
    rail.innerHTML = sections.map(function (s) {
      return '<a href="' + s[0] + '"><em>' + s[1] + '</em><i></i></a>';
    }).join('');
    document.body.appendChild(rail);
    $$('a', rail).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = $(a.getAttribute('href'));
        if (!target) return;
        if (window.__lenis) window.__lenis.scrollTo(target, { offset: -10, duration: 1.2 });
        else target.scrollIntoView({ behavior: 'smooth' });
      });
    });
    var links = {};
    $$('a', rail).forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    function setActive() {
      var mid = window.scrollY + window.innerHeight * 0.5;
      var current = sections[0][0].slice(1);
      sections.forEach(function (s) {
        var el = $(s[0]);
        if (el && el.offsetTop <= mid) current = s[0].slice(1);
      });
      $$('a', rail).forEach(function (a) { a.classList.remove('is-active'); });
      if (links[current]) links[current].classList.add('is-active');
    }
    window.addEventListener('scroll', setActive, { passive: true });
    window.addEventListener('resize', setActive);
    setTimeout(setActive, 700);
  }

  /* ---------------------------------------------------------
     8. MAGNETIC BUTTONS
  --------------------------------------------------------- */
  function initMagnets() {
    if (!HAS_GSAP || REDUCED || !FINE) return;
    var targets = $$('.btn, .hdr__nav a, .contact__direct a');
    targets.forEach(function (el) {
      var xTo = window.gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      var yTo = window.gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.24);
        yTo((e.clientY - r.top - r.height / 2) * 0.32);
      });
      el.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }

  /* ---------------------------------------------------------
     9. CURSOR TRAIL
  --------------------------------------------------------- */
  function initTrail() {
    if (!FINE || REDUCED) return;
    var holder = document.createElement('div');
    holder.className = 'fx-trail';
    var dots = [];
    for (var i = 0; i < 9; i++) {
      var d = document.createElement('i');
      d.style.opacity = String(0.42 - i * 0.04);
      holder.appendChild(d);
      dots.push({ el: d, x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }
    document.body.appendChild(holder);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    document.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    var raf = function () {
      var px = mx, py = my;
      dots.forEach(function (d, i) {
        d.x += (px - d.x) * (0.32 - i * 0.02);
        d.y += (py - d.y) * (0.32 - i * 0.02);
        d.el.style.transform = 'translate3d(' + d.x + 'px,' + d.y + 'px,0)';
        px = d.x; py = d.y;
      });
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  /* ---------------------------------------------------------
     10. TEXT SCRAMBLE
  --------------------------------------------------------- */
  function initScramble() {
    if (REDUCED) return;
    var glyphs = '!<>-_\\/[]{}—=+*^?#01АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ';
    var targets = $$('.section__title, .contact__title').filter(function (el) {
      return el.children.length === 0 && !el.dataset.fxScrambled;
    });
    targets.forEach(function (el) {
      var original = el.textContent;
      if (!original.trim()) return;
      var started = false;
      function run() {
        if (started) return;
        started = true;
        el.dataset.fxScrambled = '1';
        var frame = 0;
        var total = 26;
        var iv = setInterval(function () {
          frame++;
          var progress = frame / total;
          var out = '';
          for (var i = 0; i < original.length; i++) {
            var ch = original[i];
            if (ch === ' ') { out += ' '; continue; }
            if (i / original.length < progress) out += ch;
            else out += glyphs[(Math.random() * glyphs.length) | 0];
          }
          el.textContent = out;
          if (frame >= total) { clearInterval(iv); el.textContent = original; }
        }, 28);
      }
      if (!HAS_ST) { run(); return; }
      window.ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: run
      });
    });
  }

  /* ---------------------------------------------------------
     11. MONITOR FLIP ON PROJECT CHANGE
  --------------------------------------------------------- */
  function initMonitorFlip() {
    var frame = $('#monitorFrame');
    var screen = $('.monitor__screen');
    if (!frame || !screen) return;
    var timer = null;
    new MutationObserver(function () {
      screen.classList.remove('is-flipping');
      void screen.offsetWidth;
      screen.classList.add('is-flipping');
      clearTimeout(timer);
      timer = setTimeout(function () { screen.classList.remove('is-flipping'); }, 700);
    }).observe(frame, { attributes: true, attributeFilter: ['src'] });
  }

  /* ---------------------------------------------------------
     12. SCROLL VELOCITY + PARALLAX
  --------------------------------------------------------- */
  function initVelocity() {
    if (!HAS_GSAP || REDUCED) return;
    var titles = $$('.section__title').map(function (el) {
      return { el: el, to: window.gsap.quickTo(el, 'skewY', { duration: 0.5, ease: 'power2.out' }) };
    });
    var last = window.scrollY;
    var idle = null;
    function onScroll() {
      var now = window.scrollY;
      var v = now - last;
      last = now;
      var skew = Math.max(-3.2, Math.min(3.2, v * 0.075));
      titles.forEach(function (t) { t.to(skew); });
      clearTimeout(idle);
      idle = setTimeout(function () { titles.forEach(function (t) { t.to(0); }); }, 140);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initParallax() {
    if (!HAS_ST || REDUCED) return;
    var pairs = [
      ['.hero__badge', 0.18],
      ['.fx-tag--1', 0.12],
      ['.fx-tag--2', 0.2],
      ['.fx-tag--3', 0.16],
      ['.section__num', 0.06]
    ];
    pairs.forEach(function (p) {
      $$(p[0]).forEach(function (el) {
        window.gsap.to(el, {
          y: function () { return window.innerHeight * p[1] * -0.5; },
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });
    });
  }

  /* ---------------------------------------------------------
     BOOT
  --------------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
