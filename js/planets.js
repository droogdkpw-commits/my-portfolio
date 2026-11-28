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
    var maxDpr = window.innerWidth < 700 ? 1.15 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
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

    /* ---------- galaxy spiral ---------- */
    var galCount = 1800;
    var galPos = new Float32Array(galCount * 3);
    for (var g = 0; g < galCount; g++) {
      var arm = g % 3;
      var tArm = Math.pow(Math.random(), 0.7) * 5.2;
      var radius = 3 + tArm * 5.4;
      var angle = tArm * 2.4 + arm * 2.094 + (Math.random() - 0.5) * 0.45;
      galPos[g * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 2.2;
      galPos[g * 3 + 1] = Math.sin(angle) * radius * 0.42 + (Math.random() - 0.5) * 2;
      galPos[g * 3 + 2] = -42 - Math.random() * 12;
    }
    var galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
    var galaxy = new THREE.Points(galGeo, new THREE.PointsMaterial({
      color: 0x8fd8ff, size: 0.075, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    group.add(galaxy);

    /* ---------- asteroid belt ---------- */
    var beltCount = 520;
    var beltPos = new Float32Array(beltCount * 3);
    for (var bI = 0; bI < beltCount; bI++) {
      var ba = Math.random() * Math.PI * 2;
      var br = 11 + Math.random() * 4;
      beltPos[bI * 3] = Math.cos(ba) * br;
      beltPos[bI * 3 + 1] = (Math.random() - 0.5) * 1.4;
      beltPos[bI * 3 + 2] = -27 + Math.sin(ba) * br * 0.6;
    }
    var beltGeo = new THREE.BufferGeometry();
    beltGeo.setAttribute('position', new THREE.BufferAttribute(beltPos, 3));
    var belt = new THREE.Points(beltGeo, new THREE.PointsMaterial({
      color: 0x9fb7c9, size: 0.055, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    group.add(belt);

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

    function labelTexture(text) {
      var c = document.createElement('canvas'); c.width = 512; c.height = 64;
      var g = c.getContext('2d');
      g.font = '500 26px Consolas, monospace';
      g.fillStyle = 'rgba(190, 255, 232, 0.9)';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 256, 34);
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    var PLANETS = [
      { x: -21, y: 13, z: -24, r: 5.4, base: '#153e5c', mid: '#2e86c1', band: '#85c1e9', band2: '#1b4f72', cap: '#d6eaf8', glow: '#4fc3ff', ring: true, speed: 0.05, rocky: false, spot: true },
      { x: 20, y: 9, z: -21, r: 3.6, base: '#5b1f18', mid: '#c0392b', band: '#e6b0aa', band2: '#7b241c', cap: '#f5cba7', glow: '#ff6b5b', ring: false, speed: 0.09, rocky: true, label: 'RUBRA // 02' },
      { x: -19, y: -8, z: -18, r: 4.1, base: '#0b3c3a', mid: '#1abc9c', band: '#a3e4d7', band2: '#0e6251', cap: '#e8f8f5', glow: '#2ef2c0', ring: true, speed: 0.045, rocky: false, label: 'VERDIS // 03' },
      { x: 18, y: -12, z: -16, r: 3.0, base: '#3b1d4e', mid: '#8e44ad', band: '#d7bde2', band2: '#4a235a', cap: '#f4ecf7', glow: '#c77dff', ring: false, speed: 0.12, rocky: true, moon: true, label: 'VIOLA // 04' },
      { x: -17, y: -19, z: -15, r: 3.7, base: '#5c3a0a', mid: '#d68910', band: '#f8c471', band2: '#7e5109', cap: '#fdebd0', glow: '#ffb347', ring: true, speed: 0.07, rocky: false, label: 'AMBRA // 05' },
      { x: 19, y: -25, z: -19, r: 4.6, base: '#0b3d2e', mid: '#27ae60', band: '#a9dfbf', band2: '#145a32', cap: '#eafaf1', glow: '#4dff9e', ring: false, speed: 0.04, rocky: false, moon: true, label: 'VIRIDIS // 06' },
      { x: 28, y: 1, z: -36, r: 7.6, base: '#24123a', mid: '#6c3fa8', band: '#c9a7f5', band2: '#30144f', cap: '#efe3ff', glow: '#b26bff', ring: true, speed: 0.03, rocky: false, spot: true, label: 'NEBULA // 07' },
      { x: -26, y: 25, z: -33, r: 3.0, base: '#0d2b33', mid: '#18a0b8', band: '#9fe8f5', band2: '#0c4c5c', cap: '#e7fbff', glow: '#21e6ff', ring: false, speed: 0.08, rocky: true, label: 'CYAN // 08' }
    ];

    var isMobile = window.innerWidth < 700;
    var POS = isMobile ? 0.42 : 1;
    var POSY = isMobile ? 0.65 : 1;
    var RS = isMobile ? 0.72 : 1;
    var SCROLL_Y = isMobile ? 24 : 38;

    var planets = [];
    PLANETS.forEach(function (p) {
      p.r *= RS; p.x *= POS; p.y *= POSY;
      var mat = new THREE.MeshStandardMaterial({
        map: planetTexture(p),
        roughness: 0.9,
        metalness: 0.08,
        emissive: new THREE.Color(p.glow),
        emissiveIntensity: 0.09
      });
      var seg = window.innerWidth < 700 ? 40 : 72;
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(p.r, seg, seg), mat);
      mesh.position.set(p.x, p.y, p.z);
      mesh.rotation.z = (Math.random() - 0.5) * 0.35;
      group.add(mesh);

      // atmosphere
      var atmo = new THREE.Mesh(
        new THREE.SphereGeometry(p.r * 1.035, 56, 56),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(p.glow), transparent: true, opacity: 0.12,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      mesh.add(atmo);

      // glow sprite
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(p.glow), transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(p.r * 4.8, p.r * 4.8, 1);
      glow.position.copy(mesh.position);
      group.add(glow);

      // rings (3 thin tori)
      var rings = [];
      if (p.ring) {
        for (var t = 0; t < 3; t++) {
          var rad = p.r * (1.5 + t * 0.26);
          var ring = new THREE.Mesh(
            new THREE.TorusGeometry(rad, p.r * 0.011 + 0.008, 6, 220),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(t === 1 ? p.band : p.glow),
              transparent: true, opacity: t === 1 ? 0.55 : 0.34,
              side: THREE.DoubleSide, depthWrite: false,
              blending: THREE.AdditiveBlending
            })
          );
          ring.rotation.x = Math.PI / 2.15 + t * 0.02;
          ring.rotation.y = 0.12 * t;
          mesh.add(ring);
          rings.push(ring);
        }
      }

      // name label
      var label = null;
      if (p.label) {
        label = new THREE.Sprite(new THREE.SpriteMaterial({
          map: labelTexture(p.label), transparent: true, opacity: 0.36,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        label.scale.set(p.r * 2.4, p.r * 0.3, 1);
        label.position.set(p.x, p.y + p.r * 1.12, p.z + 0.5);
        group.add(label);
      }

      // moon
      var moon = null;
      if (p.moon) {
        var moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(p.r * 0.15, 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 1 })
        );
        moon = { mesh: moonMesh, radius: p.r * 2.2, speed: 0.45 + Math.random() * 0.5, phase: Math.random() * 6.28 };
        group.add(moonMesh);
      }

      planets.push({ mesh: mesh, glow: glow, moon: moon, rings: rings, label: label, data: p, pulse: Math.random() * 6.28 });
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.5));
    }
    window.addEventListener('resize', resize);

    var clock = new THREE.Clock();
    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;

      progress += (targetProgress - progress) * 0.06;
      mouseX += (targetMX - mouseX) * 0.045;
      mouseY += (targetMY - mouseY) * 0.045;

      group.position.y = progress * SCROLL_Y;
      group.position.x = -mouseX * 1.4;
      group.rotation.y = mouseX * 0.05;
      group.rotation.x = mouseY * 0.028;

      galaxy.rotation.z += dt * 0.018;
      galaxy.rotation.x = Math.sin(t * 0.08) * 0.12;
      belt.rotation.y += dt * 0.035;
      belt.rotation.z = Math.sin(t * 0.12) * 0.05;

      planets.forEach(function (p) {
        p.mesh.rotation.y += p.data.speed * dt;
        p.mesh.rotation.z += p.data.speed * 0.07 * dt;
        p.mesh.position.y = p.data.y + Math.sin(t * 0.28 + p.data.x) * 0.42;
        p.mesh.position.x = p.data.x + Math.cos(t * 0.18 + p.data.y) * 0.3;
        var pulse = 0.5 + Math.sin(t * 0.9 + p.pulse) * 0.14;
        p.mesh.material.emissiveIntensity = 0.07 + pulse * 0.05;
        if (p.glow) {
          p.glow.position.copy(p.mesh.position);
          p.glow.material.opacity = 0.34 + pulse * 0.22;
          p.glow.scale.setScalar(p.data.r * (4.6 + pulse * 0.35));
        }
        if (p.label) {
          p.label.position.set(
            p.mesh.position.x,
            p.mesh.position.y + p.data.r * 1.12,
            p.mesh.position.z + 0.5
          );
          p.label.material.opacity = 0.3 + pulse * 0.18;
        }
        p.rings.forEach(function (ring, ri) {
          ring.rotation.z += (0.015 + ri * 0.006) * dt;
        });
        if (p.moon) {
          var a = t * p.moon.speed + p.moon.phase;
          p.moon.mesh.position.set(
            p.mesh.position.x + Math.cos(a) * p.moon.radius,
            p.mesh.position.y + Math.sin(a) * p.moon.radius * 0.55,
            p.mesh.position.z + Math.sin(a) * 1.2
          );
        }
      });

      camera.position.x += (mouseX * 1.3 - camera.position.x) * 0.035;
      camera.position.y += (-mouseY * 0.9 - camera.position.y) * 0.035;
      camera.position.z = 21 + progress * 2.5;
      camera.lookAt(0, group.position.y * 0.0, 0);

      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
})();
