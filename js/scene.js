/* =========================================================
   Background: matrix rain + three.js polyhedron
   ========================================================= */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- MATRIX RAIN ---------------- */
function initMatrix() {
  const cv = document.getElementById('matrix');
  if (!cv || REDUCED) return;
  const ctx = cv.getContext('2d');
  const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFXZ<>[]{}=+*#$%&ЛОГИКАДАННЫЕСЕТЬКОД';
  let W = 0, H = 0, cols = 0, drops = [], font = 14, dpr = 1, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.floor(W * dpr);
    cv.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    font = W < 720 ? 11 : 14;
    cols = Math.ceil(W / font);
    drops = new Array(cols).fill(0).map(() => Math.random() * -H);
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(t) {
    if (!document.hidden) {
      if (t - last < 45) { requestAnimationFrame(draw); return; }
      last = t;
      ctx.fillStyle = 'rgba(3, 3, 5, 0.09)';
      ctx.fillRect(0, 0, W, H);
      ctx.font = font + 'px "JetBrains Mono", Consolas, monospace';
      for (let i = 0; i < cols; i++) {
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const x = i * font;
        const y = drops[i];
        const r = Math.random();
        if (r > 0.985) ctx.fillStyle = 'rgba(200, 255, 235, 0.95)';
        else if (r > 0.9) ctx.fillStyle = 'rgba(33, 230, 255, 0.75)';
        else ctx.fillStyle = 'rgba(0, 255, 157, 0.55)';
        ctx.fillText(ch, x, y);
        drops[i] = y > H + Math.random() * 280 ? 0 : y + font * (0.85 + Math.random() * 0.5);
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* ---------------- THREE SCENE ---------------- */
async function initThree() {
  const holder = document.getElementById('three');
  if (!holder) return;
  if (REDUCED) { fallback2D(holder); return; }

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  } catch (err) {
    fallback2D(holder);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 6.4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  holder.appendChild(renderer.domElement);

  const group = new THREE.Group();
  scene.add(group);

  // outer wireframe polyhedron
  const geoOuter = new THREE.IcosahedronGeometry(1.62, 1);
  const matOuter = new THREE.MeshBasicMaterial({ color: 0x00ff9d, wireframe: true, transparent: true, opacity: 0.26 });
  group.add(new THREE.Mesh(geoOuter, matOuter));

  // inner counter-rotating shell
  const geoInner = new THREE.IcosahedronGeometry(1.18, 0);
  const matInner = new THREE.MeshBasicMaterial({ color: 0x21e6ff, wireframe: true, transparent: true, opacity: 0.18 });
  const inner = new THREE.Mesh(geoInner, matInner);
  group.add(inner);

  // solid dark core
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: 0x001a10, transparent: true, opacity: 0.9 })
  );
  group.add(core);

  // point cloud
  const COUNT = 620;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 1.78 + Math.random() * 0.55;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0x21e6ff, size: 0.022, transparent: true, opacity: 0.75,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  group.add(points);

  // orbit rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d, transparent: true, opacity: 0.22 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.32, 0.004, 8, 160), ringMat);
  ring1.rotation.x = Math.PI / 2.35;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.003, 8, 160), new THREE.MeshBasicMaterial({ color: 0x21e6ff, transparent: true, opacity: 0.2 }));
  ring2.rotation.y = Math.PI / 2.6;
  ring2.rotation.x = 0.4;
  group.add(ring1, ring2);

  // blip satellites
  const satMat = new THREE.MeshBasicMaterial({ color: 0xb46bff });
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), satMat);
  group.add(sat);

  function layout() {
    const w = window.innerWidth;
    camera.aspect = w / window.innerHeight;
    camera.updateProjectionMatrix();
    if (w > 980) {
      group.position.x = camera.aspect > 1.45 ? 1.95 : 1.55;
      group.position.y = 0.12;
      group.scale.setScalar(1);
    } else {
      group.position.x = 0;
      group.position.y = 0.15;
      group.scale.setScalar(0.92);
    }
    renderer.setSize(w, window.innerHeight);
  }
  layout();
  window.addEventListener('resize', layout);

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  window.addEventListener('mousemove', (e) => {
    tmx = (e.clientX / window.innerWidth) * 2 - 1;
    tmy = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let fpsFrames = 0, fpsLast = performance.now();
  const fpsEl = document.getElementById('orbFps');
  const clock = new THREE.Clock();

  function frame() {
    const t = clock.getElapsedTime();
    mx += (tmx - mx) * 0.045;
    my += (tmy - my) * 0.045;

    group.rotation.y = t * 0.16 + mx * 0.55;
    group.rotation.x = Math.sin(t * 0.23) * 0.12 + my * 0.35;
    inner.rotation.y = -t * 0.32;
    inner.rotation.z = t * 0.14;
    core.rotation.y = t * 0.1;
    points.rotation.y = t * 0.03;
    ring1.rotation.z = t * 0.16;
    ring2.rotation.z = -t * 0.12;
    sat.position.set(Math.cos(t * 0.9) * 2.32, Math.sin(t * 0.9) * 2.32, 0);
    sat.position.applyEuler(ring1.rotation);
    group.position.y = 0.12 + Math.sin(t * 0.7) * 0.06;

    const fade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.85));
    holder.style.opacity = String((0.95 * fade).toFixed(3));

    renderer.render(scene, camera);

    fpsFrames++;
    const now = performance.now();
    if (now - fpsLast > 600) {
      if (fpsEl) fpsEl.textContent = Math.round((fpsFrames * 1000) / (now - fpsLast)) + ' FPS';
      fpsFrames = 0;
      fpsLast = now;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------------- 2D FALLBACK POLYHEDRON ---------------- */
function fallback2D(holder) {
  const cv = document.createElement('canvas');
  holder.appendChild(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W, H;
  const PHI = (1 + Math.sqrt(5)) / 2;
  const V = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
  ];
  const E = [];
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.abs(d2(V[i], V[j]) - 2) < 0.01) E.push([i, j]);
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  let mx = 0, my = 0;
  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / W) * 2 - 1;
    my = (e.clientY / H) * 2 - 1;
  });
  let t0 = performance.now();
  function draw(t) {
    const time = (t - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    const cx = W > 980 ? W * 0.72 : W * 0.5;
    const cy = H * 0.45;
    const R = Math.min(W, H) * (W > 980 ? 0.19 : 0.26);
    const ry = time * 0.35 + mx * 0.5, rx = Math.sin(time * 0.4) * 0.2 + my * 0.3;
    const cosY = Math.cos(ry), sinY = Math.sin(ry), cosX = Math.cos(rx), sinX = Math.sin(rx);
    const P = V.map(([x, y, z]) => {
      let x1 = x * cosY - z * sinY;
      let z1 = x * sinY + z * cosY;
      const y1 = y * cosX - z1 * sinX;
      z1 = y * sinX + z1 * cosX;
      const p = 3.4 / (3.4 + z1);
      return [cx + x1 * R * p, cy + y1 * R * p, z1];
    });
    ctx.lineWidth = 1;
    E.forEach(([a, b]) => {
      const za = (P[a][2] + 2) / 4;
      ctx.strokeStyle = `rgba(0, 255, 157, ${0.05 + za * 0.28})`;
      ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); ctx.stroke();
    });
    P.forEach((p) => {
      ctx.fillStyle = 'rgba(33, 230, 255, 0.55)';
      ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2);
    });
    const fade = Math.max(0, 1 - window.scrollY / (H * 0.85));
    holder.style.opacity = String((0.95 * fade).toFixed(3));
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

initMatrix();
initThree();
