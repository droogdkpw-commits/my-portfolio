/* =========================================================
   PLANETS — scroll-driven glowing planets behind the site
   ========================================================= */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

  import(CDN).then(function (THREE) {
    init(THREE);
  }).catch(function () { /* silent fallback: matrix stays */ });

  function init(THREE) {
    var canvas = document.createElement('canvas');
    canvas.id = 'planets';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 180);
    camera.position.set(0, 0, 21);

    scene.add(new THREE.AmbientLight(0xbde9ff, 0.62));
    var key = new THREE.DirectionalLight(0xfff2d8, 1.5);
    key.position.set(6, 9, 8);
    scene.add(key);
    var rim = new THREE.DirectionalLight(0x54ffcf, 0.7);
    rim.position.set(-8, -4, 5);
    scene.add(rim);

    var group = new THREE.Group();
    scene.add(group);

    /* ---------- starfield ---------- */
    var starCount = 1100;
    var starPos = new Float32Array(starCount * 3);
    for (var i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 80;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 90;
      starPos[i * 3 + 2] = -8 - Math.random() * 26;
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    group.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xbfe9ff, size: 0.075, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false
    })));

    /* ---------- nebula sprites ---------- */
    function nebulaTexture(hex) {
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, hex + 'cc');
      grd.addColorStop(0.35, hex + '55');
      grd.addColorStop(1, hex + '00');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }
    var nebulas = [
      ['#00ff9d', -16, 12, -22, 34],
      ['#21e6ff', 18, -2, -26, 42],
      ['#b46bff', -12, -18, -24, 30]
    ];
    nebulas.forEach(function (n) {
      var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: nebulaTexture(n[0]), transparent: true, opacity: 0.16,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sprite.position.set(n[1], n[2], n[3]);
      sprite.scale.set(n[4], n[4], 1);
      group.add(sprite);
    });

    /* ---------- procedural planet texture ---------- */
    function planetTexture(cfg) {
      var W = 512, H = 256;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      var grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, cfg.cap || cfg.base);
      grd.addColorStop(0.22, cfg.base);
      grd.addColorStop(0.55, cfg.mid);
      grd.addColorStop(0.82, cfg.base);
      grd.addColorStop(1, cfg.cap || cfg.base);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

      // bands
      for (var b = 0; b < 26; b++) {
        var y = Math.random() * H;
        var h = 4 + Math.random() * 16;
        ctx.fillStyle = (b % 2 ? cfg.band : cfg.band2 || cfg.band) + (Math.random() > 0.5 ? '55' : '33');
        ctx.beginPath();
        for (var x = 0; x <= W; x += 8) {
          var yy = y + Math.sin((x / W) * Math.PI * 2 + b) * 5;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        for (var x2 = W; x2 >= 0; x2 -= 8) {
          var yy2 = y + h + Math.sin((x2 / W) * Math.PI * 2 + b) * 5;
          ctx.lineTo(x2, yy2);
        }
        ctx.closePath(); ctx.fill();
      }

      // speckles
      for (var s = 0; s < 900; s++) {
        var sx = Math.random() * W, sy = Math.random() * H;
        var r = Math.random() * 2.2;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)';
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }

      // craters (rocky)
      if (cfg.rocky) {
        for (var cr = 0; cr < 42; cr++) {
          var cx = Math.random() * W, cy = Math.random() * H;
          var rr = 3 + Math.random() * 16;
          var cg = ctx.createRadialGradient(cx - rr * 0.3, cy - rr * 0.3, 1, cx, cy, rr);
          cg.addColorStop(0, 'rgba(0,0,0,.22)');
          cg.addColorStop(0.7, 'rgba(0,0,0,.12)');
          cg.addColorStop(0.85, 'rgba(255,255,255,.10)');
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
        }
      }

      // storm / great spot
      if (cfg.spot) {
        var gx = W * 0.62, gy = H * 0.58;
        for (var sp = 0; sp < 5; sp++) {
          ctx.strokeStyle = cfg.spot + (0.12 + sp * 0.04);
          ctx.lineWidth = 6 - sp;
          ctx.beginPath();
          ctx.ellipse(gx, gy, 34 - sp * 4, 18 - sp * 2, 0.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // polar caps
      var cap = ctx.createLinearGradient(0, 0, 0, 34);
      cap.addColorStop(0, 'rgba(255,255,255,.55)');
      cap.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cap; ctx.fillRect(0, 0, W, 34);
      var cap2 = ctx.createLinearGradient(0, H, 0, H - 34);
      cap2.addColorStop(0, 'rgba(255,255,255,.45)');
      cap2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cap2; ctx.fillRect(0, H - 34, W, 34);

      var tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }

    function glowTexture(hex) {
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, hex + 'ee');
      grd.addColorStop(0.22, hex + '77');
      grd.addColorStop(0.55, hex + '22');
      grd.addColorStop(1, hex + '00');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }

    var PLANETS = [
      { x: -18, y: 13, z: -20, r: 2.1, base: '#153e5c', mid: '#2e86c1', band: '#85c1e9', band2: '#1b4f72', cap: '#d6eaf8', glow: '#4fc3ff', ring: true, speed: 0.06, rocky: false, spot: true },
      { x: 17, y: 9, z: -18, r: 1.35, base: '#5b1f18', mid: '#c0392b', band: '#e6b0aa', band2: '#7b241c', cap: '#f5cba7', glow: '#ff6b5b', ring: false, speed: 0.1, rocky: true },
      { x: -17, y: -7, z: -16, r: 1.55, base: '#0b3c3a', mid: '#1abc9c', band: '#a3e4d7', band2: '#0e6251', cap: '#e8f8f5', glow: '#2ef2c0', ring: true, speed: 0.05, rocky: false },
      { x: 16, y: -10, z: -14, r: 1.15, base: '#3b1d4e', mid: '#8e44ad', band: '#d7bde2', band2: '#4a235a', cap: '#f4ecf7', glow: '#c77dff', ring: false, speed: 0.14, rocky: true, moon: true },
      { x: -15, y: -16, z: -13, r: 1.35, base: '#5c3a0a', mid: '#d68910', band: '#f8c471', band2: '#7e5109', cap: '#fdebd0', glow: '#ffb347', ring: true, speed: 0.08, rocky: false },
      { x: 15, y: -21, z: -15, r: 1.7, base: '#0b3d2e', mid: '#27ae60', band: '#a9dfbf', band2: '#145a32', cap: '#eafaf1', glow: '#4dff9e', ring: false, speed: 0.045, rocky: false, moon: true }
    ];

    var planets = [];
    PLANETS.forEach(function (p) {
      var mat = new THREE.MeshStandardMaterial({
        map: planetTexture(p),
        roughness: 0.92,
        metalness: 0.06,
        emissive: new THREE.Color(p.glow),
        emissiveIntensity: 0.07
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(p.r, 64, 64), mat);
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.z = (Math.random() - 0.5) * 0.35;
      group.add(mesh);

      // atmosphere
      var atmo = new THREE.Mesh(
        new THREE.SphereGeometry(p.r * 1.04, 48, 48),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(p.glow), transparent: true, opacity: 0.1,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      mesh.add(atmo);

      // glow sprite
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(p.glow), transparent: true, opacity: 0.4,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(p.r * 5.4, p.r * 5.4, 1);
      glow.position.copy(mesh.position);
      group.add(glow);

      // rings (3 thin tori)
      if (p.ring) {
        for (var t = 0; t < 3; t++) {
          var rad = p.r * (1.55 + t * 0.28);
          var ring = new THREE.Mesh(
            new THREE.TorusGeometry(rad, p.r * 0.012 + 0.006, 6, 200),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(t === 1 ? p.band : p.glow),
              transparent: true, opacity: t === 1 ? 0.5 : 0.3,
              side: THREE.DoubleSide, depthWrite: false,
              blending: THREE.AdditiveBlending
            })
          );
          ring.rotation.x = Math.PI / 2.15 + t * 0.02;
          ring.rotation.y = 0.12 * t;
          mesh.add(ring);
        }
      }

      // moon
      var moon = null;
      if (p.moon) {
        var moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.r * 0.16, 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 1 })
        );
        moon = { mesh: moonMesh, radius: p.r * 2.3, speed: 0.5 + Math.random() * 0.5, phase: Math.random() * 6.28 };
        group.add(moonMesh);
      }

      planets.push({ mesh: mesh, glow: glow, moon: moon, data: p });
    });

    /* ---------- scroll & mouse ---------- */
    var progress = 0, targetProgress = 0;
    var mouseX = 0, mouseY = 0, targetMX = 0, targetMY = 0;

    function onScroll() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress = Math.min(1, Math.max(0, window.scrollY / max));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', function (e) {
      targetMX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMY = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    onScroll();

    function resize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    }
    window.addEventListener('resize', resize);

    var clock = new THREE.Clock();
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;

      progress += (targetProgress - progress) * 0.06;
      mouseX += (targetMX - mouseX) * 0.04;
      mouseY += (targetMY - mouseY) * 0.04;

      group.position.y = progress * 30;
      group.rotation.y = mouseX * 0.035;
      group.rotation.x = mouseY * 0.02;

      planets.forEach(function (p) {
        p.mesh.rotation.y += p.data.speed * dt;
        p.mesh.position.y = p.data.y + Math.sin(t * 0.25 + p.data.x) * 0.18;
        if (p.glow) p.glow.position.copy(p.mesh.position);
        if (p.moon) {
          var a = t * p.moon.speed + p.moon.phase;
          p.moon.mesh.position.set(
            p.mesh.position.x + Math.cos(a) * p.moon.radius,
            p.mesh.position.y + Math.sin(a) * p.moon.radius * 0.55,
            p.mesh.position.z + Math.sin(a) * 1.2
          );
        }
      });

      camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.03;
      camera.position.y += (-mouseY * 0.4 - camera.position.y) * 0.03;
      camera.lookAt(0, group.position.y * 0.0, 0);

      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
})();
