/* =========================================================
   DROOG.DIGITAL — app logic
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const OWNER = 'droogdkpw-commits';
  const FEED_MS = 8000;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const HAS_GSAP = typeof window.gsap !== 'undefined';
  const HAS_ST = HAS_GSAP && typeof window.ScrollTrigger !== 'undefined';
  if (HAS_ST) gsap.registerPlugin(ScrollTrigger);

  const state = {
    all: [],
    list: [],
    filter: 'Все',
    query: '',
    shown: 9,
    reel: 0,
    playing: true,
    timer: null,
    liveSync: false,
    previews: [],
  };

  /* ---------------- BOOT ---------------- */
  const boot = $('#boot');
  const bootLog = $('#bootLog');
  const bootBar = $('#bootBar');
  const bootPct = $('#bootPct');
  const BOOT_LINES = [
    ['[boot] droog.os v5.0 — deep space init', ''],
    ['[ ok ] star map ............... 8 planets', 'ok'],
    ['[ ok ] nebula field ........... rendered', 'ok'],
    ['[ ok ] neural canvas .......... ready', 'ok'],
    ['[ ok ] three.js core .......... linked', 'ok'],
    ['[ ok ] gsap + scrolltrigger ... armed', 'ok'],
    ['[ ok ] project archive ........ sync', 'ok'],
    ['[ ok ] secure channel ......... 256-bit', 'ok'],
    ['[ .. ] warp drive ............. charging', 'warn'],
    ['[ !! ] entering orbit ......... access granted', 'grant'],
  ];

  function bootFinish() {
    if (!boot || boot.classList.contains('boot--done') || boot.classList.contains('boot--warp')) return;
    boot.classList.add('boot--warp');
    setTimeout(() => {
      boot.classList.add('boot--done');
      document.body.classList.remove('is-booting');
      document.body.classList.add('is-ready');
      $('.boot__hint') && ($('.boot__hint').textContent = '');
      heroIntro();
      window.dispatchEvent(new CustomEvent('droog:ready'));
      if (HAS_ST) setTimeout(() => ScrollTrigger.refresh(), 300);
    }, 460);
  }

  function runBoot() {
    if (!boot) return;
    if (REDUCED) { bootFinish(); return; }
    let i = 0;
    const step = () => {
      if (i >= BOOT_LINES.length) {
        setTimeout(bootFinish, 520);
        return;
      }
      const [text, cls] = BOOT_LINES[i];
      const line = document.createElement('div');
      line.textContent = text;
      if (cls) line.className = cls;
      bootLog.appendChild(line);
      bootBar.style.width = Math.round(((i + 1) / BOOT_LINES.length) * 100) + '%';
      bootPct.textContent = Math.round(((i + 1) / BOOT_LINES.length) * 100) + '%';
      i += 1;
      setTimeout(step, i === 1 ? 260 : 150 + Math.random() * 130);
    };
    setTimeout(step, 260);
    const skip = () => bootFinish();
    boot.addEventListener('click', skip, { once: true });
    window.addEventListener('keydown', function onKey(e) {
      if (boot.classList.contains('boot--done')) return;
      window.removeEventListener('keydown', onKey);
      bootFinish();
    });
  }

  /* ---------------- HERO INTRO ---------------- */
  function heroIntro() {
    if (!HAS_GSAP) {
      $$('[data-reveal]').forEach((el) => el.classList.add('revealed'));
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hdr', { y: -30, opacity: 0, duration: 0.9 }, 0)
      .from('.hero__title > span', { yPercent: 60, opacity: 0, duration: 1.05, stagger: 0.1 }, 0.1)
      .to('.hero [data-reveal]', { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, 0.45)
      .add(() => { $$('.hero [data-reveal]').forEach((el) => el.classList.add('revealed')); }, 1.4);
    gsap.from('.hero__right', { opacity: 0, scale: 0.94, duration: 1.6, ease: 'power3.out' }, 0.5);
    gsap.from('.hero__marquee', { opacity: 0, duration: 1 }, 1);
  }

  /* ---------------- CURSOR ---------------- */
  function initCursor() {
    if (!FINE || REDUCED) return;
    const cur = $('#cursor');
    if (!cur) return;
    const ring = $('.cursor__ring', cur);
    const dot = $('.cursor__dot', cur);
    const label = $('#cursorLabel', cur);
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my, dx = mx, dy = my;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });
    const raf = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dx += (mx - dx) * 0.5;
      dy += (my - dy) * 0.5;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor], a, button, .card');
      if (!t) { cur.classList.remove('is-hover'); return; }
      cur.classList.add('is-hover');
      const txt = t.getAttribute('data-cursor');
      if (txt) label.textContent = txt;
    });
    document.addEventListener('mousedown', () => cur.classList.add('is-down'));
    document.addEventListener('mouseup', () => cur.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => cur.classList.remove('is-hover'));
  }

  /* ---------------- CLOCK ---------------- */
  function initClock() {
    const el = $('#clock');
    if (!el) return;
    const tick = () => {
      const t = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).format(new Date());
      el.textContent = t + ' MSK';
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- HEADER / MENU ---------------- */
  function initNav() {
    const hdr = $('#hdr');
    const onScroll = () => hdr && hdr.classList.toggle('is-scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const burger = $('#burger');
    if (burger) {
      burger.addEventListener('click', () => {
        const open = document.body.classList.toggle('menu-open');
        burger.setAttribute('aria-expanded', String(open));
      });
      $$('#mnav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.body.classList.remove('menu-open');
        const mon = $('#monitor');
        if (mon && mon.classList.contains('is-expanded')) mon.classList.remove('is-expanded');
      }
      if (e.key === '/' && document.activeElement === document.body) {
        const s = $('#search');
        if (s) { e.preventDefault(); s.focus(); }
      }
    });
  }

  /* ---------------- SCROLL (LENIS + GSAP) ---------------- */
  function initScroll() {
    let lenis = null;
    if (typeof window.Lenis !== 'undefined' && !REDUCED) {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.09, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
      state.lenis = lenis;
      window.__lenis = lenis;
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      if (HAS_ST) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      }
      $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#' || id.length < 2) return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        document.body.classList.remove('menu-open');
        lenis.scrollTo(target, { offset: -10, duration: 1.3 });
      }));
    }
    if (!HAS_ST) {
      $$('[data-reveal]').forEach((el) => el.classList.add('revealed'));
      $$('.step').forEach((el) => el.classList.add('is-in'));
      $$('.skill').forEach((el) => { const bar = $('.skill__bar i', el); if (bar) bar.style.width = el.dataset.skill + '%'; });
      return;
    }

    $$('[data-reveal]').forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        onStart: () => el.classList.add('revealed'),
      });
    });

    $$('[data-parallax]').forEach((el) => {
      const amount = parseFloat(el.dataset.parallax) || 0.1;
      gsap.to(el, {
        y: () => window.innerHeight * amount * -0.6,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });

    gsap.to('.ring--1, .ring--4', {
      rotate: 150, ease: 'none',
      scrollTrigger: { trigger: '.radar', start: 'top bottom', end: 'bottom top', scrub: 1.4 },
    });
    gsap.to('.ring--2, .ring--3', {
      rotate: -110, ease: 'none',
      scrollTrigger: { trigger: '.radar', start: 'top bottom', end: 'bottom top', scrub: 1.1 },
    });

    $$('.skill').forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: () => {
          const bar = $('.skill__bar i', el);
          if (bar) bar.style.width = el.dataset.skill + '%';
          el.classList.add('is-in');
        },
      });
    });

    $$('.step').forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: () => setTimeout(() => el.classList.add('is-in'), i * 90),
      });
    });

    $$('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => {
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target, duration: 1.8, ease: 'power2.out',
            onUpdate: () => { el.textContent = Math.round(obj.v) + (target >= 40 ? '+' : ''); },
          });
        },
      });
    });

    gsap.to('.monitor', {
      y: -24, ease: 'none',
      scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
    });
  }

  /* ---------------- MONITOR / REEL ---------------- */
  function currentList() { return state.list; }

  function prettify(slug) {
    return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
  }

  function guessCategory(slug, repo) {
    const s = (slug + ' ' + repo).toLowerCase();
    if (/stomat|dental|dent|clinic|med|doctor|zub/.test(s)) return 'Медицина';
    if (/mebel|furniture|divan|kuhn|kitchen/.test(s)) return 'Мебель';
    if (/logist|cargo|gruz|transport|dostavk|perevoz/.test(s)) return 'Логистика';
    if (/auto|avto|detal|detailing|shinomont|kuzov/.test(s)) return 'Авто';
    if (/beauty|krasot|salon|nogti|brov|makiyazh|kosmet/.test(s)) return 'Красота';
    if (/stroy|remont|otdelka|construction|dom|kvartir/.test(s)) return 'Строительство';
    if (/yur|law|legal|advokat|buh|nalog|b2b|consult/.test(s)) return 'B2B';
    return 'Другое';
  }

  function setProjects(projects) {
    state.all = projects;
    applyFilters();
  }

  function applyFilters() {
    const q = state.query.trim().toLowerCase();
    state.list = state.all.filter((p) => {
      const okCat = state.filter === 'Все' || p.category === state.filter;
      const okQ = !q || (p.title + ' ' + p.company + ' ' + p.slug + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(q);
      return okCat && okQ;
    });
    if (state.reel >= state.list.length) state.reel = 0;
    renderFilters();
    renderGrid();
    renderReel();
    renderProgress();
    setProject(state.reel, false);
  }

  function renderFilters() {
    const box = $('#filters');
    if (!box) return;
    const cats = ['Все', ...Array.from(new Set(state.all.map((p) => p.category)))];
    if (!cats.includes(state.filter)) state.filter = 'Все';
    box.innerHTML = cats.map((c) =>
      `<button type="button" class="${c === state.filter ? 'is-active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    ).join('');
    $$('button', box).forEach((b) => b.addEventListener('click', () => {
      state.filter = b.dataset.cat;
      state.shown = 9;
      applyFilters();
    }));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderGrid() {
    const grid = $('#grid');
    if (!grid) return;
    const items = state.list.slice(0, state.shown);
    grid.innerHTML = items.map((p, i) => {
      const globalIdx = state.all.indexOf(p);
      return `
      <article class="card" data-url="${escapeHtml(p.url)}" data-idx="${globalIdx}">
        <div class="card__screen">
          <div class="card__mock">
            <div class="mock__bar"><i></i><i></i><i></i><span>${escapeHtml((p.repo || 'github') + '/' + (p.slug || ''))}</span></div>
            <div class="mock__stage">
              <b class="mock__num">${String(globalIdx + 1).padStart(2, '0')}</b>
              <span class="mock__label">${escapeHtml(p.category)} · live build</span>
              <em class="mock__hint">наведите для живого превью</em>
            </div>
          </div>
        </div>
        <div class="card__body">
          <div class="card__top"><span class="card__num">${String(globalIdx + 1).padStart(2, '0')}</span><span>${escapeHtml(p.repo || 'github')}</span></div>
          <h3 class="card__title">${escapeHtml(p.title)}</h3>
          <p class="card__meta">${escapeHtml(p.company || '')}</p>
          <div class="card__tags">${(p.tags || []).slice(0, 3).map((t) => `<span class="card__tag">${escapeHtml(t)}</span>`).join('')}</div>
          <div class="card__foot">
            <span class="card__cat">${escapeHtml(p.category)}</span>
            <button class="card__play" type="button" data-play="${globalIdx}" data-cursor="PLAY"><i>▶</i> В эфире</button>
          </div>
        </div>
      </article>`; }).join('');

    const more = $('#btnMore');
    if (more) more.style.display = state.list.length > state.shown ? '' : 'none';
    const empty = $('#gridEmpty');
    if (empty) empty.classList.toggle('is-on', items.length === 0);

    $$('.card', grid).forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-play]')) return;
        openInMonitor(parseInt(card.dataset.idx, 10));
      });
      card.addEventListener('mouseenter', () => loadCardPreview(card));
    });
    $$('[data-play]', grid).forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      openInMonitor(parseInt(b.dataset.play, 10));
    }));

    if (typeof window.VanillaTilt !== 'undefined' && !REDUCED) {
      window.VanillaTilt.init($$('.card', grid), { max: 6, speed: 700, glare: true, 'max-glare': 0.14, scale: 1.012 });
    }
    if (HAS_ST) {
      gsap.from(items.length ? $$('.card', grid) : [], {
        opacity: 0, y: 34, duration: 0.7, stagger: 0.045, ease: 'power2.out', overwrite: true,
      });
    }
  }

  function loadCardPreview(card) {
    if (!FINE || REDUCED || window.innerWidth < 980) return;
    if (card.dataset.preview === '1') return;
    card.dataset.preview = '1';
    const screen = $('.card__screen', card);
    if (!screen) return;
    const iframe = document.createElement('iframe');
    iframe.src = card.dataset.url;
    iframe.loading = 'lazy';
    iframe.title = 'Live preview';
    iframe.setAttribute('tabindex', '-1');
    iframe.addEventListener('load', () => iframe.classList.add('is-on'));
    screen.appendChild(iframe);
    state.previews.push(iframe);
    if (state.previews.length > 6) {
      const old = state.previews.shift();
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }
  }

  function openInMonitor(globalIdx) {
    const p = state.all[globalIdx];
    if (!p) return;
    state.filter = 'Все';
    state.query = '';
    const search = $('#search');
    if (search) search.value = '';
    applyFilters();
    const idx = state.list.findIndex((x) => x.url === p.url);
    state.reel = idx >= 0 ? idx : 0;
    setProject(state.reel, true);
    const reel = $('#reel');
    if (reel) {
      if (state.lenis) state.lenis.scrollTo(reel, { offset: -10, duration: 1.1 });
      else reel.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
    }
  }

  function renderReel() {
    const box = $('#reelList');
    if (!box) return;
    box.innerHTML = state.list.map((p, i) => `
      <button class="reel__item ${i === state.reel ? 'is-active' : ''}" type="button" data-i="${i}" data-cursor="PLAY">
        <span class="reel__item-idx">${String(i + 1).padStart(2, '0')}</span>
        <span class="reel__item-body"><b>${escapeHtml(p.title)}</b><small>${escapeHtml(p.category)}</small></span>
        <span class="reel__item-dot"></span>
      </button>`).join('');
    $$('.reel__item', box).forEach((b) => b.addEventListener('click', () => setProject(parseInt(b.dataset.i, 10), true)));
  }

  function renderProgress() {
    const box = $('#progress');
    if (!box) return;
    box.innerHTML = state.list.map((p, i) => `<i data-i="${i}" title="${escapeHtml(p.title)}"><b></b></i>`).join('');
    $$('i', box).forEach((seg) => seg.addEventListener('click', () => setProject(parseInt(seg.dataset.i, 10), true)));
  }

  function setProject(idx, user) {
    const list = currentList();
    if (!list.length) return;
    idx = (idx + list.length) % list.length;
    state.reel = idx;
    const p = list[idx];
    const frame = $('#monitorFrame');
    const loader = $('#monitorLoader');
    const screen = $('.monitor__screen');
    if (frame) {
      if (loader) loader.classList.remove('is-hidden');
      if (screen) screen.classList.remove('monitor__frame-ready');
      frame.onload = () => {
        if (loader) loader.classList.add('is-hidden');
        if (screen) screen.classList.add('monitor__frame-ready');
      };
      if (frame.src !== p.url) frame.src = p.url;
      setTimeout(() => {
        if (loader) loader.classList.add('is-hidden');
        if (screen) screen.classList.add('monitor__frame-ready');
      }, 12000);
    }
    const addr = $('#monitorAddr');
    if (addr) addr.textContent = p.url.replace(/^https?:\/\//, '');
    const title = $('#monitorTitle');
    if (title) title.textContent = p.title;
    const meta = $('#monitorMeta');
    if (meta) meta.textContent = p.category + ' · ' + (p.company || '');
    const open = $('#monitorOpen');
    if (open) open.href = p.url;
    const count = $('#monitorCount');
    if (count) count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    $$('.reel__item').forEach((b, i) => b.classList.toggle('is-active', i === idx));
    const activeItem = $$('.reel__item')[idx];
    const reelList = $('#reelList');
    if (activeItem && reelList) {
      const lr = reelList.getBoundingClientRect();
      const ir = activeItem.getBoundingClientRect();
      if (ir.top < lr.top || ir.bottom > lr.bottom) {
        reelList.scrollTop += ir.top - lr.top - lr.height / 2 + ir.height / 2;
      }
    }
    $$('#progress i').forEach((seg, i) => {
      seg.classList.toggle('done', i < idx);
      seg.classList.toggle('active', i === idx);
      const b = $('b', seg);
      if (b) b.style.animationPlayState = state.playing ? 'running' : 'paused';
    });
    scheduleNext(!!user);
  }

  function scheduleNext(reset) {
    if (state.timer) clearTimeout(state.timer);
    if (!state.playing) return;
    state.timer = setTimeout(() => setProject(state.reel + 1, false), FEED_MS);
  }

  function setPlaying(on) {
    state.playing = on;
    const btn = $('#btnPlay');
    if (btn) btn.textContent = on ? '❚❚' : '▶';
    const status = $('#reelStatus');
    if (status) status.textContent = on ? 'AUTO' : 'PAUSED';
    const mon = $('#monitor');
    if (mon) mon.classList.toggle('is-paused', !on);
    $$('#progress i b').forEach((b) => { b.style.animationPlayState = on ? 'running' : 'paused'; });
    if (on) scheduleNext(true); else if (state.timer) clearTimeout(state.timer);
  }

  function initMonitor() {
    const prev = $('#btnPrev');
    const next = $('#btnNext');
    const play = $('#btnPlay');
    const expand = $('#btnExpand');
    if (prev) prev.addEventListener('click', () => setProject(state.reel - 1, true));
    if (next) next.addEventListener('click', () => setProject(state.reel + 1, true));
    if (play) play.addEventListener('click', () => setPlaying(!state.playing));
    if (expand) expand.addEventListener('click', () => {
      const mon = $('#monitor');
      if (mon) mon.classList.toggle('is-expanded');
      if (HAS_ST) setTimeout(() => ScrollTrigger.refresh(), 100);
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); setProject(state.reel - 1, true); }
      if (e.key === 'ArrowDown') { e.preventDefault(); setProject(state.reel + 1, true); }
      if (e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); setPlaying(!state.playing); }
    });
    setPlaying(true);
    const time = $('#osdTime');
    if (time) {
      let frames = 0;
      setInterval(() => {
        frames = (frames + 1) % 25;
        const d = new Date();
        time.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':') + ':' + String(frames).padStart(2, '0');
      }, 1000);
    }
  }

  /* ---------------- DATA ---------------- */
  async function loadProjects() {
    try {
      let data = window.__DROOG_PROJECTS__;
      if (!data) {
        const res = await fetch('data/projects.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
      }
      const projects = (data.projects || data).map(normalize);
      setProjects(projects);
    } catch (err) {
      console.warn('projects data failed', err);
      const badge = $('#syncBadge');
      if (badge) badge.innerHTML = '<i></i>SYNC: OFFLINE';
    }
  }

  function normalize(p) {
    return {
      slug: p.slug || '',
      title: p.title || prettify(p.slug || ''),
      company: p.company || '',
      category: p.category || guessCategory(p.slug || '', p.repo || ''),
      repo: p.repo || '',
      url: p.url,
      tags: p.tags || [],
    };
  }

  function parseRepoProjects(repo, tree, existing) {
    const dirs = new Set();
    (tree.tree || []).forEach((n) => {
      const m = /^([^/]+)\/index\.html$/.exec(n.path || '');
      if (m && n.type === 'blob') dirs.add(m[1]);
    });
    const base = 'https://' + OWNER + '.github.io/' + repo.name + '/';
    return Array.from(dirs).map((dir) => {
      const existingP = existing.find((p) => p.url === base + dir + '/');
      if (existingP) return existingP;
      return normalize({
        slug: dir, title: prettify(dir), company: '', category: guessCategory(dir, repo.name),
        repo: repo.name, url: base + dir + '/', tags: [],
      });
    });
  }

  async function syncGitHub() {
    const badge = $('#syncBadge');
    const cached = sessionStorage.getItem('droog_live_projects');
    try {
      if (badge) badge.innerHTML = '<i></i>SYNC: GITHUB…';
      let projects;
      const cachedAt = parseInt(sessionStorage.getItem('droog_live_projects_at') || '0', 10);
      if (cached && Date.now() - cachedAt < 20 * 60 * 1000) {
        projects = JSON.parse(cached);
      } else {
        const reposRes = await fetch('https://api.github.com/users/' + OWNER + '/repos?per_page=100&sort=updated', { headers: { Accept: 'application/vnd.github+json' } });
        if (!reposRes.ok) throw new Error('repos HTTP ' + reposRes.status);
        const repos = (await reposRes.json()).filter((r) => !r.fork && !r.archived && r.has_pages && r.name !== 'my-portfolio');
        const existing = state.all.slice();
        const found = [];
        for (const repo of repos) {
          try {
            const treeRes = await fetch('https://api.github.com/repos/' + OWNER + '/' + repo.name + '/git/trees/main?recursive=1');
            if (!treeRes.ok) continue;
            const tree = await treeRes.json();
            found.push(...parseRepoProjects(repo, tree, existing));
          } catch (e) { /* skip repo */ }
        }
        const map = new Map();
        existing.forEach((p) => map.set(p.url, p));
        found.forEach((p) => { if (!map.has(p.url)) map.set(p.url, p); else map.set(p.url, Object.assign({}, p, map.get(p.url))); });
        projects = Array.from(map.values());
        sessionStorage.setItem('droog_live_projects', JSON.stringify(projects));
        sessionStorage.setItem('droog_live_projects_at', String(Date.now()));
      }
      if (projects.length) {
        state.liveSync = true;
        setProjects(projects);
        if (badge) badge.innerHTML = '<i></i>SYNC: GITHUB · ' + projects.length;
        badge && badge.classList.add('is-live');
      }
    } catch (err) {
      console.warn('github sync failed', err);
      if (badge) badge.innerHTML = '<i></i>SYNC: STATIC · ' + state.all.length;
    }
  }

  /* ---------------- SEARCH / MORE ---------------- */
  function initArchiveUi() {
    const search = $('#search');
    if (search) {
      let t;
      search.addEventListener('input', () => {
        clearTimeout(t);
        t = setTimeout(() => { state.query = search.value; state.shown = 9; applyFilters(); }, 180);
      });
    }
    const more = $('#btnMore');
    if (more) more.addEventListener('click', () => { state.shown += 9; renderGrid(); });
  }

  /* ---------------- FORM ---------------- */
  function initForm() {
    const form = $('#leadForm');
    if (!form) return;
    const ok = $('#formOk');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const btn = $('.form__submit', form);
      if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'ОТПРАВКА…'; }
      const payload = {
        name: data.name, contact: data.contact, niche: data.niche, budget: data.budget,
        message: data.message, source: location.href, ts: new Date().toISOString(),
      };
      let sent = false;
      try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 2500);
        const res = await fetch('http://127.0.0.1:8081/api/lead', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload), signal: ctrl.signal,
        });
        clearTimeout(to);
        sent = res.ok;
      } catch (err) { sent = false; }
      if (!sent) {
        try {
          const fsRes = await fetch('https://formsubmit.co/ajax/taknadavlad@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(Object.assign({}, payload, {
              _subject: 'Заявка с портфолио — ' + (data.name || ''),
              _template: 'table',
              _captcha: 'false',
            })),
          });
          const fsJson = await fsRes.json();
          sent = fsJson && (fsJson.success === true || fsJson.success === 'true');
        } catch (err) { sent = false; }
      }
      if (ok) {
        ok.textContent = sent
          ? 'ЗАЯВКА ПРИНЯТА. СВЯЖУСЬ В БЛИЖАЙШЕЕ ВРЕМЯ.'
          : 'НЕ УДАЛОСЬ ОТПРАВИТЬ АВТОМАТИЧЕСКИ — ОТКРЫВАЮ ПИСЬМО НА EMAIL.';
        ok.classList.add('is-on');
      }
      if (!sent) {
        const subject = encodeURIComponent('Заявка с портфолио: ' + (data.name || ''));
        const body = encodeURIComponent(
          'Имя: ' + data.name + '\nКонтакт: ' + data.contact + '\nНиша: ' + data.niche +
          '\nБюджет: ' + data.budget + '\nЗадача: ' + (data.message || '') + '\nИсточник: ' + location.href
        );
        location.href = 'mailto:taknadavlad@gmail.com?subject=' + subject + '&body=' + body;
      }
      form.reset();
      if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'ОТПРАВИТЬ ЗАЯВКУ'; }
    });
  }

  /* ---------------- BOOT SEQUENCE ---------------- */
  function init() {
    initClock();
    initCursor();
    initNav();
    initScroll();
    initMonitor();
    initArchiveUi();
    initForm();
    runBoot();
    loadProjects().then(() => {
      syncGitHub();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (state.timer) clearTimeout(state.timer); }
      else if (state.playing) scheduleNext(false);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
