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
    try { injectCarousel(); } catch (e) { console.warn('fx carousel', e); }
    try { injectDrawer(); } catch (e) { console.warn('fx drawer', e); }
    try { injectHeaderTools(); } catch (e) { console.warn('fx tools', e); }
    try { injectTerminal(); } catch (e) { console.warn('fx terminal', e); }
    try { injectRail(); } catch (e) { console.warn('fx rail', e); }
    try { decorateCards(); } catch (e) { console.warn('fx cards', e); }
    try { observeGrid(); } catch (e) { console.warn('fx observer', e); }
    try { initMagnets(); } catch (e) { console.warn('fx magnets', e); }
    try { initTrail(); } catch (e) { console.warn('fx trail', e); }
    try { initScramble(); } catch (e) { console.warn('fx scramble', e); }
    try { initMonitorFlip(); } catch (e) { console.warn('fx monitor', e); }
    try { initVelocity(); } catch (e) { console.warn('fx velocity', e); }
    try { initParallax(); } catch (e) { console.warn('fx parallax', e); }
    try { initSoundHooks(); } catch (e) { console.warn('fx sound', e); }
    try { showBootHint(); } catch (e) { console.warn('fx hint', e); }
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
      '<div class="fx-stack__hint"><i></i> тяните ленту влево / вправо</div>' +
      '</div>';
    contact.parentNode.insertBefore(section, contact);

    var oldNum = contact.querySelector('.section__num');
    if (oldNum) oldNum.textContent = '06';

    if (!HAS_ST || REDUCED) return;
    var track = $('.fx-stack__track', section);
    if (!track) return;
    var viewport = $('.fx-stack__viewport', section);

    // stable reveal (no pinning — avoids ScrollTrigger/layout jumps)
    if (HAS_GSAP) {
      window.gsap.from($$('.fx-stack__card', section), {
        y: 46, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 82%', once: true }
      });
    }

    // drag-to-scroll the horizontal rail
    if (viewport) {
      var down = false, startX = 0, startLeft = 0;
      viewport.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        down = true; startX = e.clientX; startLeft = viewport.scrollLeft;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(e.pointerId);
      });
      viewport.addEventListener('pointermove', function (e) {
        if (!down) return;
        viewport.scrollLeft = startLeft - (e.clientX - startX);
      });
      viewport.addEventListener('pointerup', function () {
        down = false; viewport.classList.remove('is-dragging');
      });
      viewport.addEventListener('pointercancel', function () {
        down = false; viewport.classList.remove('is-dragging');
      });
    }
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
      if (window.SFX) window.SFX.play.open();
      closeBtnFocus();
    }
    function close() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (window.__lenis) window.__lenis.start();
      if (window.SFX) window.SFX.play.close();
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
      ['#hero', 'TOP'], ['#radar', 'RADAR'], ['#reel', 'REEL'], ['#carousel', '3D'],
      ['#archive', 'ARCHIVE'], ['#process', 'PROCESS'], ['#stack', 'STACK'], ['#contact', 'CONTACT']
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
     13. 3D PROJECT CAROUSEL
  --------------------------------------------------------- */
  function injectCarousel() {
    if ($('#carousel') || !$('#reel')) return;
    var projects = (window.__DROOG_PROJECTS__ && window.__DROOG_PROJECTS__.projects) || [];
    if (!projects.length) return;

    var HUES = {
      'Строительство': 152, 'Авто': 8, 'Медицина': 168, 'Мебель': 34,
      'Логистика': 202, 'B2B': 268, 'Красота': 330, 'Юристы': 216, 'Бизнес': 186
    };
    var picked = [], cats = {};
    projects.forEach(function (p) {
      var c = p.category || 'Бизнес';
      if (!cats[c]) { cats[c] = 1; picked.push(p); }
    });
    projects.forEach(function (p) { if (picked.length < 12 && picked.indexOf(p) === -1) picked.push(p); });
    picked = picked.slice(0, 12);

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, function (m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
      });
    }

    var section = document.createElement('section');
    section.className = 'fx-carousel section';
    section.id = 'carousel';
    section.innerHTML =
      '<div class="section__head"><span class="section__num">03</span>' +
      '<h2 class="section__title glitch" data-text="3D КАРУСЕЛЬ">3D КАРУСЕЛЬ</h2>' +
      '<p class="section__lead">Проекты в объёме: тяните сцену, листайте стрелками или включите автовращение. Клик по карточке — открыть живой сайт.</p></div>' +
      '<div class="fx-carousel__stage" id="fxCarStage"><div class="fx-carousel__ring" id="fxCarRing">' +
      picked.map(function (p, i) {
        var h = HUES[p.category] || (150 + i * 29) % 360;
        var tags = (p.tags || []).slice(0, 3).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
        return '<article class="fx-carousel__card" style="--h:' + h + '">' +
          '<span class="fx-carousel__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div class="fx-carousel__top"><b>' + String(i + 1).padStart(2, '0') + ' / ' + String(picked.length).padStart(2, '0') + '</b><span>' + esc(p.repo || 'github') + '</span></div>' +
          '<div class="fx-carousel__body">' +
          '<span class="fx-carousel__cat">' + esc(p.category || 'Проект') + '</span>' +
          '<h3 class="fx-carousel__title">' + esc(p.title || p.slug) + '</h3>' +
          '<p class="fx-carousel__company">' + esc(p.company || '') + '</p>' +
          '<div class="fx-carousel__tags">' + tags + '</div>' +
          '<a class="fx-carousel__go" href="' + esc(p.url) + '" target="_blank" rel="noopener">Смотреть сайт <i>↗</i></a>' +
          '</div></article>';
      }).join('') +
      '</div></div>' +
      '<div class="fx-carousel__controls">' +
      '<button class="fx-carousel__btn" id="fxCarPrev" type="button" aria-label="Предыдущий проект">◀</button>' +
      '<button class="fx-carousel__btn is-active" id="fxCarAuto" type="button" aria-label="Автовращение">AUTO</button>' +
      '<span class="fx-carousel__counter"><b id="fxCarIndex">01</b> / ' + String(picked.length).padStart(2, '0') + '</span>' +
      '<button class="fx-carousel__btn" id="fxCarNext" type="button" aria-label="Следующий проект">▶</button>' +
      '</div>' +
      '<div class="fx-carousel__hint">drag / ← → / auto-rotate</div>';

    $('#reel').insertAdjacentElement('afterend', section);

    // renumber later sections
    [['#archive', '04'], ['#process', '05'], ['#stack', '06'], ['#contact', '07']].forEach(function (pair) {
      var num = $(pair[0] + ' .section__num');
      if (num) num.textContent = pair[1];
    });

    var stage = $('#fxCarStage');
    var ring = $('#fxCarRing');
    var cards = $$('.fx-carousel__card', ring);
    var n = cards.length;
    var step = 360 / n;
    var angle = 0;
    var radius = 560;
    var auto = true;
    var paused = false;
    var dragging = false;
    var suppressClick = false;
    var startX = 0, startAngle = 0;

    function computeRadius() {
      var w = stage.clientWidth || window.innerWidth;
      radius = w < 700 ? 430 : Math.min(820, Math.max(700, w * 0.46));
    }
    function layout() {
      computeRadius();
      update();
    }
    function update() {
      ring.style.transform = 'rotateY(' + (-angle) + 'deg)';
      var idx = ((Math.round(angle / step) % n) + n) % n;
      var idxEl = $('#fxCarIndex');
      if (idxEl) idxEl.textContent = String(idx + 1).padStart(2, '0');
      cards.forEach(function (card, i) {
        var rel = ((i * step - angle) % 360 + 540) % 360 - 180;
        var front = (Math.cos(rel * Math.PI / 180) + 1) / 2;
        var scale = (0.84 + front * 0.16).toFixed(3);
        card.style.transform = 'rotateY(' + (i * step) + 'deg) translateZ(' + radius + 'px) scale(' + scale + ')';
        card.style.opacity = (0.18 + front * 0.82).toFixed(3);
        card.style.filter = 'blur(' + ((1 - front) * 2.2).toFixed(1) + 'px) brightness(' + (0.45 + front * 0.65).toFixed(2) + ')';
        card.style.zIndex = String(Math.round(front * 100));
      });
    }
    function rotateTo(target, dur) {
      if (HAS_GSAP && !REDUCED) {
        window.gsap.to({ a: angle }, {
          a: target, duration: dur || 0.85, ease: 'power3.out',
          onUpdate: function () { angle = this.targets()[0].a; update(); }
        });
      } else { angle = target; update(); }
      if (window.SFX) window.SFX.play.tick();
    }
    function next() { rotateTo(Math.round(angle / step) * step + step, 0.9); }
    function prev() { rotateTo(Math.round(angle / step) * step - step, 0.9); }

    layout();
    update();
    window.addEventListener('resize', layout);

    var prevBtn = $('#fxCarPrev'), nextBtn = $('#fxCarNext'), autoBtn = $('#fxCarAuto');
    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);
    if (autoBtn) autoBtn.addEventListener('click', function () {
      auto = !auto;
      autoBtn.classList.toggle('is-active', auto);
      autoBtn.textContent = auto ? 'AUTO' : 'MANUAL';
      if (auto) rotateTo(angle + step, 1.1);
    });

    var timer = setInterval(function () {
      if (!auto || paused || dragging || document.hidden) return;
      rotateTo(Math.round(angle / step) * step + step, 1.2);
    }, 4200);
    stage.addEventListener('mouseenter', function () { paused = true; });
    stage.addEventListener('mouseleave', function () { paused = false; });

    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a')) return;
      dragging = true; paused = true; suppressClick = false;
      startX = e.clientX; startAngle = angle;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 6) suppressClick = true;
      angle = startAngle - dx * 0.3;
      update();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false; paused = false;
      stage.classList.remove('is-dragging');
      rotateTo(Math.round(angle / step) * step, 0.55);
      setTimeout(function () { suppressClick = false; }, 60);
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', endDrag);
    stage.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* ---------------------------------------------------------
     14. TERMINAL
  --------------------------------------------------------- */
  function injectTerminal() {
    if ($('#fxTerm')) return;
    var term = document.createElement('div');
    term.className = 'fx-term';
    term.id = 'fxTerm';
    term.innerHTML =
      '<div class="fx-term__backdrop" data-term-close></div>' +
      '<div class="fx-term__win">' +
      '<div class="fx-term__bar"><div class="fx-term__dots"><i></i><i></i><i></i></div>' +
      '<span>droog@portfolio — <b>~</b></span>' +
      '<button class="fx-term__close" type="button" data-term-close aria-label="Закрыть">✕</button></div>' +
      '<div class="fx-term__body" id="fxTermBody"></div>' +
      '<div class="fx-term__prompt"><span>droog@portfolio:~$</span><input id="fxTermInput" autocomplete="off" spellcheck="false" aria-label="Команда"></div>' +
      '<div class="fx-term__hint">help — команды · ↑/↓ — история · exit — закрыть · ~ — переключить</div>' +
      '</div>';
    document.body.appendChild(term);

    var body = $('#fxTermBody', term);
    var input = $('#fxTermInput', term);
    var isOpen = false;
    var history = [], hIndex = 0;
    var projects = (window.__DROOG_PROJECTS__ && window.__DROOG_PROJECTS__.projects) || [];

    function line(text, cls) {
      var div = document.createElement('div');
      div.className = 'fx-term__line' + (cls ? ' ' + cls : '');
      div.textContent = text;
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
    }
    function html(htmlText, cls) {
      var div = document.createElement('div');
      div.className = 'fx-term__line' + (cls ? ' ' + cls : '');
      div.innerHTML = htmlText;
      body.appendChild(div);
      body.scrollTop = body.scrollHeight;
    }
    function banner() {
      line('  ____  ____   ___   ___  ____ ', 'fx-term__ascii');
      line(' |  _ \\|  _ \\ / _ \\ / _ \\/ ___|', 'fx-term__ascii');
      line(' | | | | |_) | | | | | | | |  _ ', 'fx-term__ascii');
      line(' | |_| |  _ <| |_| | |_| | |_| |', 'fx-term__ascii');
      line(' |____/|_| \\_\\\\___/ \\___/ \\____|  v4.2.6', 'fx-term__ascii');
      line('');
      line('Добро пожаловать в терминал DROOG.DIGITAL.', 'hi');
      line('Введите help — список команд. Или just hire me ;)', 'dim');
      line('');
    }
    function openTerm() {
      if (isOpen) return;
      isOpen = true;
      term.classList.add('is-open');
      if (window.__lenis) window.__lenis.stop();
      if (window.SFX) window.SFX.play.open();
      if (!term.dataset.init) { term.dataset.init = '1'; banner(); }
      setTimeout(function () { input.focus({ preventScroll: true }); }, 220);
    }
    function closeTerm() {
      if (!isOpen) return;
      isOpen = false;
      term.classList.remove('is-open');
      if (window.__lenis) window.__lenis.start();
      if (window.SFX) window.SFX.play.close();
    }
    window.__fxTerminal = { open: openTerm, close: closeTerm, toggle: function () { isOpen ? closeTerm() : openTerm(); } };

    $$('[data-term-close]', term).forEach(function (b) { b.addEventListener('click', closeTerm); });

    function toggleLayer(id, label) {
      var el = document.getElementById(id);
      if (!el) { line(label + ': слой не найден', 'err'); return; }
      var visible = getComputedStyle(el).display !== 'none' && getComputedStyle(el).opacity !== '0';
      el.style.display = visible ? 'none' : '';
      el.style.opacity = visible ? '0' : '';
      line(label + ': ' + (visible ? 'OFF' : 'ON'), 'hi');
    }

    function exec(raw) {
      var cmd = raw.trim();
      if (!cmd) return;
      line('droog@portfolio:~$ ' + cmd, 'cmd');
      history.push(cmd); hIndex = history.length;
      var parts = cmd.split(/\s+/);
      var c = parts[0].toLowerCase();
      if (window.SFX) window.SFX.play.tick();

      switch (c) {
        case 'help':
          line('Доступные команды:', 'hi');
          line('  about            — кто я и что делаю');
          line('  projects         — 12 проектов с номерами');
          line('  open <n>         — открыть проект №n в новой вкладке');
          line('  price            — тарифы и сроки');
          line('  contact          — контакты');
          line('  sound on|off     — звук интерфейса');
          line('  planets on|off   — фоновые планеты');
          line('  matrix on|off    — матричный дождь');
          line('  three on|off     — 3D-ядро в hero');
          line('  glitch           — глитч-вспышка');
          line('  hire             — письмо мне');
          line('  sudo / whoami / clear / exit');
          line('');
          break;
        case 'about':
          line('DROOG.DIGITAL — цифровая мастерская в Москве.', 'hi');
          line('Проектирую сайты и интерфейсы: стратегия, дизайн, код, запуск.');
          line('Стек: GSAP, ScrollTrigger, Three.js, Vanilla-Tilt, Lenis, Telegram Bot API.');
          line('40+ живых макетов, 6 ниш, запуск от 3 дней (экспресс — за 1 час).');
          line('');
          break;
        case 'whoami':
          line('guest@droog.digital — доступ: read / hire / wow', 'hi');
          break;
        case 'projects':
          line('Архив проектов (первые 12):', 'hi');
          projects.slice(0, 12).forEach(function (p, i) {
            line('  ' + String(i + 1).padStart(2, '0') + '. ' + p.title + ' — ' + (p.category || '') + ' — ' + p.url, 'dim');
          });
          line('open <n> — открыть в новой вкладке', 'dim');
          break;
        case 'open':
        case 'demo': {
          var idx = parseInt(parts[1], 10) - 1;
          if (isNaN(idx) || !projects[idx]) { line('Укажите номер: open 3', 'err'); break; }
          line('Открываю: ' + projects[idx].title, 'hi');
          window.open(projects[idx].url, '_blank', 'noopener');
          break;
        }
        case 'price':
          line('Тарифы:', 'hi');
          line('  Экспресс-лендинг — 19 900 ₽ (запуск сегодня)');
          line('  Сайт с заявками в Telegram — 34 900 ₽');
          line('  Полный комплект — 59 900 ₽');
          line('Экспресс-условия: https://droogdkpw-commits.github.io/my-portfolio/express/', 'dim');
          break;
        case 'contact':
          html('Email: <a href="mailto:taknadavlad@gmail.com">taknadavlad@gmail.com</a><br>Портфолио: <a href="https://droogdkpw-commits.github.io/my-portfolio/" target="_blank" rel="noopener">droogdkpw-commits.github.io/my-portfolio</a>', 'hi');
          line('Москва / удалённо · пн–сб 10:00–22:00 MSK');
          break;
        case 'sound':
          if (!window.SFX) { line('Звук недоступен в этом браузере', 'err'); break; }
          if (parts[1] === 'on' && !window.SFX.isOn()) line('sound: ' + (window.SFX.toggle() ? 'ON' : 'OFF'), 'hi');
          else if (parts[1] === 'off' && window.SFX.isOn()) line('sound: ' + (window.SFX.toggle() ? 'ON' : 'OFF'), 'hi');
          else line('sound: ' + (window.SFX.isOn() ? 'ON' : 'OFF'), 'hi');
          updateSoundBtn();
          break;
        case 'planets': toggleLayer('planets', 'planets'); break;
        case 'matrix': toggleLayer('matrix', 'matrix'); break;
        case 'three': toggleLayer('three', 'three'); break;
        case 'glitch':
          document.body.classList.add('fx-glitch');
          setTimeout(function () { document.body.classList.remove('fx-glitch'); }, 1600);
          line('Глитч запущен.', 'hi');
          break;
        case 'hire':
          line('Открываю письмо...', 'hi');
          window.location.href = 'mailto:taknadavlad@gmail.com?subject=' + encodeURIComponent('Хочу сайт — терминал DROOG') + '&body=' + encodeURIComponent('Здравствуйте! Хочу обсудить сайт.\n\nЗадача: \nСроки: \nБюджет: ');
          break;
        case 'sudo':
          line('sudo: доступ запрещён. Попробуйте hire ;)', 'err');
          break;
        case 'clear':
          body.innerHTML = '';
          break;
        case 'exit':
          closeTerm();
          break;
        default:
          line('command not found: ' + c + '. Введите help.', 'err');
      }
    }

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var value = input.value;
        input.value = '';
        exec(value);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (hIndex > 0) { hIndex--; input.value = history[hIndex] || ''; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex] || ''; }
        else { hIndex = history.length; input.value = ''; }
      } else if (e.key === 'Escape') {
        closeTerm();
      }
    });

    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.code === 'Backquote' && !/INPUT|TEXTAREA|SELECT/.test(tag)) {
        e.preventDefault();
        isOpen ? closeTerm() : openTerm();
      }
      if (e.key === 'Escape' && isOpen) closeTerm();
    });

    term.addEventListener('click', function (e) {
      if (e.target === term || e.target.classList.contains('fx-term__backdrop')) closeTerm();
    });
  }

  /* ---------------------------------------------------------
     15. HEADER TOOLS (sound + terminal)
  --------------------------------------------------------- */
  function updateSoundBtn() {
    var btn = $('#fxSnd');
    if (!btn || !window.SFX) return;
    var on = window.SFX.isOn();
    btn.classList.toggle('is-off', !on);
    var label = btn.querySelector('span');
    if (label) label.textContent = on ? 'SND' : 'MUTE';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function injectHeaderTools() {
    var meta = $('.hdr__meta');
    if (!meta || $('.hdr__tools')) return;
    var tools = document.createElement('div');
    tools.className = 'hdr__tools';
    tools.innerHTML =
      '<button class="hdr__tool" id="fxSnd" type="button" aria-label="Звук" title="Звук интерфейса"><i></i><span>SND</span></button>' +
      '<a class="hdr__tool" href="https://t.me/BotAgent333pomogy_bot" target="_blank" rel="noopener" aria-label="Telegram" title="Написать в Telegram">TG</a>' +
      '<button class="hdr__tool" id="fxTermBtn" type="button" aria-label="Терминал" title="Терминал (~)">&gt;_</button>';
    meta.insertBefore(tools, meta.firstChild);
    updateSoundBtn();
    var snd = $('#fxSnd');
    if (snd) snd.addEventListener('click', function () {
      if (!window.SFX) return;
      window.SFX.toggle();
      updateSoundBtn();
    });
    var termBtn = $('#fxTermBtn');
    if (termBtn) termBtn.addEventListener('click', function () {
      if (window.__fxTerminal) window.__fxTerminal.open();
    });
  }

  /* ---------------------------------------------------------
     16. SOUND HOOKS + BOOT HINT
  --------------------------------------------------------- */
  function initSoundHooks() {
    if (!window.SFX) return;
    $$('.fx-flip').forEach(function (card) {
      card.addEventListener('mouseenter', function () { window.SFX.play.flip(); });
      card.addEventListener('click', function () { window.SFX.play.flip(); });
    });
    $$('.fx-carousel__btn').forEach(function (btn) {
      btn.addEventListener('click', function () { window.SFX.play.tick(); });
    });
  }

  function showBootHint() {
    setTimeout(function () {
      if ($('.fx-toast-hint')) return;
      var el = document.createElement('div');
      el.className = 'fx-toast-hint';
      el.innerHTML = 'нажмите <kbd>~</kbd> — терминал · наведите на 3D-карточки — звук';
      document.body.appendChild(el);
      requestAnimationFrame(function () { el.classList.add('is-on'); });
      setTimeout(function () { el.classList.remove('is-on'); }, 9000);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 9800);
    }, 4200);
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
