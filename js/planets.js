/* =========================================================
   SOLAR SYSTEM — detailed sun + 8 planets + orbits + moons
   Scroll: the whole system flies toward the viewer
   ========================================================= */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
  import(CDN).then(function (THREE) { init(THREE); }).catch(function () {});

  function init(THREE) {
    var isMobile = window.innerWidth < 700;
    var POS = isMobile ? 0.36 : 0.78;
    var RS = isMobile ? 1.05 : 1.32;

    var canvas = document.createElement('canvas');
    canvas.id = 'planets';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.1 : 1.4));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 260);
    camera.position.set(0, 0, 24);

    scene.add(new THREE.AmbientLight(0x99c9ff, 0.5));
    var rim = new THREE.DirectionalLight(0x53ffd0, 0.7);
    rim.position.set(-10, 8, 6);
    scene.add(rim);

    var group = new THREE.Group();
    scene.add(group);

    /* ---------------- textures ---------------- */
    function planetTexture(cfg) {
      var W = 768, H = 384;
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      var grd = ctx.createLinearGradient(0, 0, 0, H);
      grd.addColorStop(0, cfg.cap || cfg.base);
      grd.addColorStop(0.2, cfg.base);
      grd.addColorStop(0.5, cfg.mid);
      grd.addColorStop(0.8, cfg.base);
      grd.addColorStop(1, cfg.cap || cfg.base);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);

      for (var b = 0; b < 34; b++) {
        var y = Math.random() * H;
        var h = 3 + Math.random() * 18;
        ctx.fillStyle = (b % 2 ? cfg.band : cfg.band2 || cfg.band) + (Math.random() > 0.5 ? '66' : '3a');
        ctx.beginPath();
        for (var x = 0; x <= W; x += 8) {
          var yy = y + Math.sin((x / W) * Math.PI * 2 + b) * 6;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        for (var x2 = W; x2 >= 0; x2 -= 8) {
          var yy2 = y + h + Math.sin((x2 / W) * Math.PI * 2 + b) * 6;
          ctx.lineTo(x2, yy2);
        }
        ctx.closePath(); ctx.fill();
      }

      for (var s = 0; s < 1600; s++) {
        var sx = Math.random() * W, sy = Math.random() * H;
        var r = Math.random() * 2.4;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.13)';
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }

      if (cfg.rocky) {
        for (var cr = 0; cr < 70; cr++) {
          var cx = Math.random() * W, cy = Math.random() * H;
          var rr = 3 + Math.random() * 20;
          var cg = ctx.createRadialGradient(cx - rr * 0.3, cy - rr * 0.3, 1, cx, cy, rr);
          cg.addColorStop(0, 'rgba(0,0,0,.25)');
          cg.addColorStop(0.72, 'rgba(0,0,0,.13)');
          cg.addColorStop(0.86, 'rgba(255,255,255,.09)');
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (cfg.spot) {
        var gx = W * 0.62, gy = H * 0.57;
        for (var sp = 0; sp < 7; sp++) {
          ctx.strokeStyle = cfg.spot + (0.12 + sp * 0.035);
          ctx.lineWidth = 8 - sp;
          ctx.beginPath();
          ctx.ellipse(gx, gy, 46 - sp * 5, 22 - sp * 2.4, 0.22, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      var cap = ctx.createLinearGradient(0, 0, 0, 44);
      cap.addColorStop(0, 'rgba(255,255,255,.5)');
      cap.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cap; ctx.fillRect(0, 0, W, 44);
      var cap2 = ctx.createLinearGradient(0, H, 0, H - 44);
      cap2.addColorStop(0, 'rgba(255,255,255,.4)');
      cap2.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cap2; ctx.fillRect(0, H - 44, W, 44);

      var tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }

    function sunTexture() {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
      var g = cv.getContext('2d');
      var grd = g.createRadialGradient(210, 100, 10, 256, 128, 280);
      grd.addColorStop(0, '#ffffff');
      grd.addColorStop(0.22, '#fff6c4');
      grd.addColorStop(0.5, '#ffd36a');
      grd.addColorStop(0.78, '#ff9a2e');
      grd.addColorStop(1, '#b34a08');
      g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
      for (var i = 0; i < 420; i++) {
        var x = Math.random() * 512, y = Math.random() * 256;
        var r = 2 + Math.random() * 14;
        g.fillStyle = Math.random() > 0.35 ? 'rgba(255,255,255,.28)' : 'rgba(160,55,0,.10)';
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
      }
      for (var a = 0; a < 16; a++) {
        g.strokeStyle = 'rgba(255,240,170,.22)';
        g.lineWidth = 1 + Math.random() * 2;
        g.beginPath();
        g.arc(256, 128, 60 + Math.random() * 150, Math.random() * 6.28, Math.random() * 6.28 + 2);
        g.stroke();
      }
      var tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function cloudTexture() {
      var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
      var g = cv.getContext('2d');
      g.clearRect(0, 0, 1024, 512);
      for (var i = 0; i < 260; i++) {
        var x = Math.random() * 1024, y = 40 + Math.random() * 432;
        var r = 8 + Math.random() * 46;
        var grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, 'rgba(255,255,255,' + (0.18 + Math.random() * 0.32) + ')');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd;
        g.beginPath(); g.ellipse(x, y, r, r * 0.5, Math.random() * 3, 0, Math.PI * 2); g.fill();
      }
      return new THREE.CanvasTexture(cv);
    }

    function glowTexture(hex) {
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var g = c.getContext('2d');
      var grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grd.addColorStop(0, hex + 'ff');
      grd.addColorStop(0.2, hex + 'aa');
      grd.addColorStop(0.5, hex + '33');
      grd.addColorStop(1, hex + '00');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(c);
    }

    function labelTexture(text, color) {
      var c = document.createElement('canvas'); c.width = 512; c.height = 64;
      var g = c.getContext('2d');
      g.font = '500 26px Consolas, monospace';
      g.fillStyle = color || 'rgba(198,255,236,.92)';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 256, 34);
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    /* ---------------- starfield / galaxy / nebula ---------------- */
    function makeStars(count, spread, depth, size, color, opacity) {
      var pos = new Float32Array(count * 3);
      for (var i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spread;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.9;
        pos[i * 3 + 2] = -10 - Math.random() * depth;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      var mat = new THREE.PointsMaterial({
        color: color, size: size, transparent: true, opacity: opacity,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      return new THREE.Points(geo, mat);
    }
    group.add(makeStars(1900, 100, 60, 0.08, 0xbfe9ff, 0.8));
    group.add(makeStars(500, 70, 40, 0.13, 0xaaffdd, 0.5));

    var galCount = 2200;
    var galPos = new Float32Array(galCount * 3);
    for (var gI = 0; gI < galCount; gI++) {
      var arm = gI % 3;
      var tArm = Math.pow(Math.random(), 0.7) * 5.2;
      var radius = 4 + tArm * 6.2;
      var angle = tArm * 2.4 + arm * 2.094 + (Math.random() - 0.5) * 0.42;
      galPos[gI * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 2.4;
      galPos[gI * 3 + 1] = Math.sin(angle) * radius * 0.4 + (Math.random() - 0.5) * 2;
      galPos[gI * 3 + 2] = -62 - Math.random() * 20;
    }
    var galGeo = new THREE.BufferGeometry();
    galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
    var galaxy = new THREE.Points(galGeo, new THREE.PointsMaterial({
      color: 0x8fd8ff, size: 0.09, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    group.add(galaxy);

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
    [['#00ff9d', -20, 14, -30, 42], ['#21e6ff', 24, -2, -34, 52],
     ['#b46bff', -14, -20, -30, 38], ['#ffb347', 20, 20, -38, 34]].forEach(function (n) {
      var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: nebulaTexture(n[0]), transparent: true, opacity: 0.14,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sprite.position.set(n[1], n[2], n[3]);
      sprite.scale.set(n[4], n[4], 1);
      group.add(sprite);
    });

    /* ---------------- sun ---------------- */
    var SUN = { x: isMobile ? 1.5 : 8, y: isMobile ? 0.5 : 1.5, z: -42 };
    var solar = new THREE.Group();
    solar.position.set(SUN.x, SUN.y, SUN.z);
    group.add(solar);

    var sun = new THREE.Mesh(
      new THREE.SphereGeometry(5.0 * RS, 64, 64),
      new THREE.MeshBasicMaterial({ map: sunTexture(), color: 0xffe0a0 })
    );
    solar.add(sun);
    var sunLight = new THREE.PointLight(0xffd8a0, 3.2, 180, 1.6);
    solar.add(sunLight);

    var sunCorona = [];
    [[22, 0.95], [36, 0.65], [64, 0.38]].forEach(function (cfg) {
      var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture('#ffcf6b'), transparent: true, opacity: cfg[1],
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sprite.scale.set(cfg[0] * RS, cfg[0] * RS, 1);
      sprite.position.z = 4;
      solar.add(sprite);
      sunCorona.push(sprite);
    });
    var sunCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture('#ffd27a'), transparent: true, opacity: 0.9, color: 0xffd27a,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sunCore.scale.set(15 * RS, 15 * RS, 1);
    sunCore.position.z = 6;
    solar.add(sunCore);

    if (!isMobile) {
      var sunLabel = new THREE.Sprite(new THREE.SpriteMaterial({
        map: labelTexture('СОЛНЦЕ // STAR', 'rgba(255,236,180,.9)'),
        transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      sunLabel.scale.set(7.5, 0.9, 1);
      sunLabel.position.set(0, 5.7, 0);
      solar.add(sunLabel);
    }

    /* ---------------- planets ---------------- */
    var PLANETS = [
      { name: 'МЕРКУРИЙ', R: 7.4, r: 1.0, speed: 0.52, angle: 2.1, base: '#6e6a66', mid: '#9a948c', band: '#847e77', band2: '#55524e', cap: '#d8d3ca', glow: '#cfcac2', rocky: true, ring: false },
      { name: 'ВЕНЕРА', R: 9.8, r: 1.5, speed: 0.39, angle: 4.4, base: '#a77d3f', mid: '#e6c27a', band: '#f3dca8', band2: '#8c6a33', cap: '#fff0cc', glow: '#ffd98a', rocky: false },
      { name: 'ЗЕМЛЯ', R: 12.4, r: 1.65, speed: 0.3, angle: 0.6, base: '#0a3660', mid: '#1f6fb2', band: '#3a8fd6', band2: '#0a4d7a', cap: '#f2fbff', glow: '#4fc3ff', rocky: false, clouds: true, moon: [{ radius: 3.1, size: 0.38, speed: 0.9, color: 0xcfd6da }] },
      { name: 'МАРС', R: 15.2, r: 1.15, speed: 0.24, angle: 3.1, base: '#6e2b12', mid: '#c1440e', band: '#e07a4f', band2: '#7a2e14', cap: '#f0d9c0', glow: '#ff7a4d', rocky: true, moon: [{ radius: 2.0, size: 0.13, speed: 1.4, color: 0x9b8b7a }, { radius: 2.7, size: 0.1, speed: 1.1, color: 0x8a7a6a }] },
      { name: 'ЮПИТЕР', R: 20.0, r: 4.5, speed: 0.14, angle: 5.2, base: '#6b4a2e', mid: '#c9a26b', band: '#e8d3a8', band2: '#8a5a35', cap: '#f3e6c8', glow: '#ffcf8a', rocky: false, spot: '#b34a2a', moon: [{ radius: 6.2, size: 0.34, speed: 1.1, color: 0xe8dcc0 }, { radius: 7.3, size: 0.28, speed: 0.9, color: 0xcfc3a6 }, { radius: 8.4, size: 0.4, speed: 0.7, color: 0xbfb49a }, { radius: 9.6, size: 0.33, speed: 0.55, color: 0x9f9480 }] },
      { name: 'САТУРН', R: 25.0, r: 3.8, speed: 0.1, angle: 1.4, base: '#8a6f3e', mid: '#d8bc82', band: '#efe0b8', band2: '#a88a52', cap: '#f7edd2', glow: '#ffe0a0', rocky: false, ring: true, ringColor: '#e8cf9a', moon: [{ radius: 7.0, size: 0.28, speed: 0.7, color: 0xd8cbb0 }] },
      { name: 'УРАН', R: 29.2, r: 2.6, speed: 0.07, angle: 4.0, base: '#2a7f8a', mid: '#7fd6dd', band: '#b8f0f2', band2: '#1f6670', cap: '#e0ffff', glow: '#6ff0ff', rocky: false, ring: true, ringColor: '#9beef2', moon: [{ radius: 4.4, size: 0.2, speed: 0.9, color: 0xbfe8ea }] },
      { name: 'НЕПТУН', R: 33.0, r: 2.5, speed: 0.055, angle: 2.6, base: '#14265e', mid: '#2f5bd0', band: '#6f97f0', band2: '#14235a', cap: '#b9ccff', glow: '#5f8cff', rocky: false, spot: '#1a3c9a', moon: [{ radius: 4.1, size: 0.19, speed: 0.8, color: 0xb8c8e0 }] }
    ];

    var planets = [];
    var cloudMeshes = [];
    PLANETS.forEach(function (p) {
      var R = p.R * POS;
      var r = p.r * RS;
      var orbit = new THREE.Group();
      solar.add(orbit);

      // orbit line
      var pts = [];
      for (var i = 0; i <= 160; i++) {
        var a = (i / 160) * Math.PI * 2;
        pts.push(new THREE.Vector3(
          Math.cos(a) * R,
          Math.sin(a) * R * 0.5,
          Math.sin(a) * R * 0.1
        ));
      }
      var orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
      var orbitMat = new THREE.LineBasicMaterial({
        color: 0x66ffcc, transparent: true, opacity: 0.32,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      solar.add(new THREE.LineLoop(orbitGeo, orbitMat));

      // planet mesh
      var mat = new THREE.MeshStandardMaterial({
        map: planetTexture(p), roughness: 0.9, metalness: 0.07,
        emissive: new THREE.Color(p.glow), emissiveIntensity: 0.06
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(r, isMobile ? 36 : 60, isMobile ? 36 : 60), mat);
      orbit.add(mesh);
      mesh.rotation.z = (Math.random() - 0.5) * 0.3;

      // atmosphere
      var atmo = new THREE.Mesh(
        new THREE.SphereGeometry(r * 1.035, 40, 40),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(p.glow), transparent: true, opacity: 0.13,
          side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false
        })
      );
      mesh.add(atmo);

      // Earth clouds
      if (p.clouds) {
        var cloud = new THREE.Mesh(
          new THREE.SphereGeometry(r * 1.012, 48, 48),
          new THREE.MeshBasicMaterial({
            map: cloudTexture(), transparent: true, opacity: 0.45,
            depthWrite: false, blending: THREE.NormalBlending
          })
        );
        cloud.rotation.y = Math.random() * 6;
        mesh.add(cloud);
        cloudMeshes.push({ mesh: cloud, speed: 0.04 });
      }

      // rings
      var rings = [];
      if (p.ring) {
        var ringCount = p.name === 'САТУРН' ? 5 : 2;
        for (var t = 0; t < ringCount; t++) {
          var rad = r * (1.55 + t * 0.18);
          var ring = new THREE.Mesh(
            new THREE.TorusGeometry(rad, r * 0.01 + 0.012, 6, 240),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(p.ringColor || p.glow),
              transparent: true, opacity: t === 1 ? 0.6 : 0.32,
              side: THREE.DoubleSide, depthWrite: false,
              blending: THREE.AdditiveBlending
            })
          );
          ring.rotation.x = Math.PI / 2.12 + t * 0.018;
          ring.rotation.y = 0.1 * t;
          mesh.add(ring);
          rings.push(ring);
        }
      }

      // moons
      var moons = [];
      (p.moon || []).forEach(function (m, mi) {
        var mm = new THREE.Mesh(
          new THREE.SphereGeometry(m.size * RS, 20, 20),
          new THREE.MeshStandardMaterial({ color: m.color, roughness: 1 })
        );
        mesh.add(mm);
        moons.push({ mesh: mm, radius: m.radius * POS, speed: m.speed, phase: mi * 1.8, size: m.size * RS });
      });

      // glow
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(p.glow), transparent: true, opacity: 0.44,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(r * 4.6, r * 4.6, 1);
      mesh.add(glow);

      // label
      var label = null;
      if (!isMobile) {
        label = new THREE.Sprite(new THREE.SpriteMaterial({
          map: labelTexture(p.name), transparent: true, opacity: 0.6,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        label.scale.set(r * 3.8, r * 0.48, 1);
        label.position.set(0, r * 2.1, 0);
        mesh.add(label);
      }

      planets.push({
        orbit: orbit, mesh: mesh, rings: rings, moons: moons,
        glow: glow, label: label, data: p, R: R, r: r,
        angle: p.angle, speed: p.speed, pulse: Math.random() * 6.28,
        orbitMat: orbitMat
      });
    });

    /* ---------------- old large decorative planets (restored) ---------------- */
    var DECOR = [
      { x: -26, y: 12, z: -30, r: 5.4, base: '#153e5c', mid: '#2e86c1', band: '#85c1e9', band2: '#1b4f72', cap: '#d6eaf8', glow: '#4fc3ff', ring: true, speed: 0.05 },
      { x: 24, y: 14, z: -32, r: 6.8, base: '#24123a', mid: '#6c3fa8', band: '#c9a7f5', band2: '#30144f', cap: '#efe3ff', glow: '#b26bff', ring: true, speed: 0.03, spot: true },
      { x: -28, y: -14, z: -34, r: 4.8, base: '#0b3c3a', mid: '#1abc9c', band: '#a3e4d7', band2: '#0e6251', cap: '#e8f8f5', glow: '#2ef2c0', ring: true, speed: 0.045 },
      { x: 25, y: -8, z: -30, r: 4.2, base: '#5b1f18', mid: '#c0392b', band: '#e6b0aa', band2: '#7b241c', cap: '#f5cba7', glow: '#ff6b5b', rocky: true, speed: 0.09 },
      { x: -22, y: -24, z: -28, r: 4.6, base: '#5c3a0a', mid: '#d68910', band: '#f8c471', band2: '#7e5109', cap: '#fdebd0', glow: '#ffb347', ring: true, speed: 0.07 },
      { x: 18, y: -20, z: -26, r: 5.6, base: '#0b3d2e', mid: '#27ae60', band: '#a9dfbf', band2: '#145a32', cap: '#eafaf1', glow: '#4dff9e', speed: 0.04 },
      { x: 30, y: 2, z: -38, r: 4.0, base: '#0d2b33', mid: '#18a0b8', band: '#9fe8f5', band2: '#0c4c5c', cap: '#e7fbff', glow: '#21e6ff', rocky: true, speed: 0.08 },
      { x: -30, y: 0, z: -36, r: 4.4, base: '#3b1d4e', mid: '#8e44ad', band: '#d7bde2', band2: '#4a235a', cap: '#f4ecf7', glow: '#c77dff', rocky: true, speed: 0.12 }
    ];
    var decorGroup = new THREE.Group();
    scene.add(decorGroup);
    var decorPlanets = [];
    DECOR.forEach(function (p) {
      var dg = new THREE.Group();
      var dx = p.x * 1.25, dy = p.y * 1.15, dz = p.z - 8;
      dg.position.set(dx, dy, dz);
      decorGroup.add(dg);
      var r = p.r * RS * 0.82;
      var mat = new THREE.MeshStandardMaterial({
        map: planetTexture(p), roughness: 0.9, metalness: 0.08,
        emissive: new THREE.Color(p.glow), emissiveIntensity: 0.08,
        transparent: true, opacity: 0.82
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(r, isMobile ? 36 : 56, isMobile ? 36 : 56), mat);
      dg.add(mesh);
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowTexture(p.glow), transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glow.scale.set(r * 4.6, r * 4.6, 1);
      dg.add(glow);
      var rings = [];
      if (p.ring) {
        for (var t = 0; t < 3; t++) {
          var ring = new THREE.Mesh(
            new THREE.TorusGeometry(r * (1.5 + t * 0.25), r * 0.012 + 0.01, 6, 180),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(t === 1 ? p.band : p.glow),
              transparent: true, opacity: t === 1 ? 0.55 : 0.3,
              side: THREE.DoubleSide, depthWrite: false,
              blending: THREE.AdditiveBlending
            })
          );
          ring.rotation.x = Math.PI / 2.15 + t * 0.02;
          ring.rotation.y = 0.1 * t;
          dg.add(ring);
          rings.push(ring);
        }
      }
      decorPlanets.push({
        group: dg, mesh: mesh, glow: glow, rings: rings,
        baseY: dy, baseX: dx, speed: p.speed || 0.05,
        pulse: Math.random() * 6.28
      });
    });

    /* ---------------- asteroid belt ---------------- */
    var beltCount = 900;
    var beltPos = new Float32Array(beltCount * 3);
    for (var bI = 0; bI < beltCount; bI++) {
      var ba = Math.random() * Math.PI * 2;
      var br = (16.8 + Math.random() * 2.4) * POS;
      beltPos[bI * 3] = Math.cos(ba) * br;
      beltPos[bI * 3 + 1] = Math.sin(ba) * br * 0.5 + (Math.random() - 0.5) * 0.8;
      beltPos[bI * 3 + 2] = Math.sin(ba) * br * 0.1 + (Math.random() - 0.5) * 1;
    }
    var beltGeo = new THREE.BufferGeometry();
    beltGeo.setAttribute('position', new THREE.BufferAttribute(beltPos, 3));
    var belt = new THREE.Points(beltGeo, new THREE.PointsMaterial({
      color: 0xc9b79a, size: 0.07, transparent: true, opacity: 0.6,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    solar.add(belt);

    /* ---------------- comets ---------------- */
    var comets = [];
    [{ R: 18, r: 0.22, speed: 0.11, angle: 1.1, ecc: 0.55 }, { R: 27, r: 0.18, speed: 0.07, angle: 4.2, ecc: 0.4 }].forEach(function (c, ci) {
      var pivot = new THREE.Group();
      solar.add(pivot);
      var head = new THREE.Mesh(
        new THREE.SphereGeometry(c.r * RS, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xdffcff })
      );
      head.position.set(0, 0, 0);
      pivot.add(head);
      var tailGeo = new THREE.BufferGeometry();
      tailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      var tail = new THREE.Line(tailGeo, new THREE.LineBasicMaterial({
        color: 0x9fffe6, transparent: true, opacity: 0.55,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      pivot.add(tail);
      comets.push({ pivot: pivot, head: head, tail: tail, data: c, phase: ci * 2.4 });
    });

    /* ---------------- scroll / mouse ---------------- */
    var progress = 0, targetProgress = 0;
    var mouseX = 0, mouseY = 0, targetMX = 0, targetMY = 0;
    var scrollVel = 0, lastScroll = 0, velSmooth = 0;

    function onScroll() {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetProgress = Math.min(1, Math.max(0, window.scrollY / max));
      var now = performance.now();
      var dy = Math.abs(window.scrollY - lastScroll);
      scrollVel = dy;
      lastScroll = window.scrollY;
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

      progress += (targetProgress - progress) * 0.055;
      mouseX += (targetMX - mouseX) * 0.04;
      mouseY += (targetMY - mouseY) * 0.04;
      velSmooth += (scrollVel - velSmooth) * 0.08;
      scrollVel *= 0.92;

      // whole system approaches the viewer as you scroll
      group.position.z = progress * (isMobile ? 14 : 30);
      group.position.y = progress * 2.8;
      group.rotation.y = progress * 0.28 + mouseX * 0.035;
      group.rotation.x = mouseY * 0.02;
      group.rotation.z = progress * 0.05;

      // sun animation
      sun.rotation.y += dt * 0.035;
      sun.rotation.z += dt * 0.01;
      sunLight.intensity = 3.1 + Math.sin(t * 1.7) * 0.35;
      sunCore.material.opacity = 0.8 + Math.sin(t * 2.1) * 0.12;
      sunCore.scale.setScalar(15 * RS * (1 + Math.sin(t * 1.4) * 0.05));
      sunCorona.forEach(function (s, i) {
        var k = 1 + Math.sin(t * (0.7 + i * 0.25) + i) * 0.05;
        var base = [22, 36, 64][i] * RS;
        s.scale.set(base * k, base * k, 1);
        s.material.opacity = [0.95, 0.65, 0.38][i] * (0.9 + Math.sin(t * 1.3 + i) * 0.1);
      });
      solar.rotation.z = Math.sin(t * 0.05) * 0.02;

      // planets
      planets.forEach(function (p) {
        p.angle += p.speed * dt * (1 + progress * 0.35);
        var a = p.angle;
        p.mesh.position.set(
          Math.cos(a) * p.R,
          Math.sin(a) * p.R * 0.5,
          Math.sin(a) * p.R * 0.1
        );
        p.mesh.rotation.y += p.data.speed * 1.4 * dt;
        p.mesh.rotation.z += p.data.speed * 0.08 * dt;

        var pulse = 0.5 + Math.sin(t * 0.9 + p.pulse) * 0.16;
        p.mesh.material.emissiveIntensity = 0.05 + pulse * 0.05;
        p.glow.material.opacity = 0.3 + pulse * 0.2;
        p.glow.scale.setScalar(p.r * (4.3 + pulse * 0.4));
        p.orbitMat.opacity = 0.28 + progress * 0.12 + Math.sin(t * 0.8 + p.pulse) * 0.03;

        p.rings.forEach(function (ring, ri) {
          ring.rotation.z += (0.02 + ri * 0.006) * dt;
        });
        p.moons.forEach(function (m, mi) {
          var ma = t * m.speed + m.phase;
          m.mesh.position.set(
            Math.cos(ma) * m.radius,
            Math.sin(ma) * m.radius * 0.55,
            Math.sin(ma) * m.radius * 0.6
          );
        });
        if (p.label) p.label.material.opacity = 0.46 + pulse * 0.18;
      });

      decorGroup.position.z = progress * 11;
      decorGroup.position.y = progress * 2.4;
      decorGroup.rotation.y = -progress * 0.12 + mouseX * 0.02;
      decorPlanets.forEach(function (p, i) {
        p.mesh.rotation.y += p.speed * dt;
        p.mesh.rotation.z += p.speed * 0.08 * dt;
        p.group.position.y = p.baseY + Math.sin(t * 0.24 + i * 1.7) * 0.55;
        p.group.position.x = p.baseX + Math.cos(t * 0.17 + i) * 0.4;
        var dp = 0.5 + Math.sin(t * 0.8 + p.pulse) * 0.18;
        p.glow.material.opacity = 0.32 + dp * 0.22;
        p.glow.scale.setScalar(p.mesh.geometry.parameters.radius * (4.4 + dp * 0.4));
        p.rings.forEach(function (ring, ri) {
          ring.rotation.z += (0.012 + ri * 0.005) * dt;
        });
      });

      cloudMeshes.forEach(function (c) { c.mesh.rotation.y += c.speed * dt; });
      belt.rotation.z += dt * 0.012;
      belt.rotation.y += dt * 0.006;

      // comets
      comets.forEach(function (c) {
        c.phase += c.data.speed * dt;
        var a = c.phase;
        var R = c.data.R * POS;
        var x = Math.cos(a) * R;
        var y = Math.sin(a) * R * 0.55;
        var z = Math.sin(a) * R * 0.12;
        c.head.position.set(x, y, z);
        c.pivot.position.set(0, 0, 0);
        var arr = c.tail.geometry.attributes.position.array;
        arr[0] = x; arr[1] = y; arr[2] = z;
        arr[3] = x + Math.cos(a) * 4.5; arr[4] = y + Math.sin(a) * 2.4; arr[5] = z + 1;
        c.tail.geometry.attributes.position.needsUpdate = true;
      });

      galaxy.rotation.z += dt * 0.012;
      galaxy.rotation.x = Math.sin(t * 0.06) * 0.1;

      // camera reacts to cursor + scroll velocity
      var shakeX = Math.sin(t * 32) * Math.min(0.06, velSmooth * 0.0008);
      var shakeY = Math.cos(t * 27) * Math.min(0.04, velSmooth * 0.0006);
      camera.position.x += (mouseX * 1.1 + shakeX - camera.position.x) * 0.03;
      camera.position.y += (-mouseY * 0.75 + shakeY - camera.position.y) * 0.03;
      camera.position.z = 24 + progress * 1.5;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
})();
