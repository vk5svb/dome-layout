// VK 5.0 venue viewer: 3D model, walk-through and guided tour (eye level or top view).
import { THREE, canvasTexture, FONT, flatLabel } from './util.js';
import { BRANDING, TBD } from './branding.js';
import { createSim } from './sim.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const $ = (id) => document.getElementById(id);

// model: one venue layout (its geometry, names, tour, branding walls). The viewer itself is the same for every model.
export function start(model) {
  const { X, Z } = model, BRAND = model.BRAND;
  const canvas = $('view'), stage = $('stage');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { $('status').textContent = 'This browser could not start WebGL, which the 3D model needs. Try a current Chrome, Edge, Firefox or Safari.'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 1500);
  const ctx = { scene, colliders: [], decks: [], groups: { labels: new THREE.Group(), chairs: new THREE.Group(), brand: new THREE.Group(), decor: new THREE.Group(), tags: new THREE.Group(), badges: new THREE.Group(), roof: new THREE.Group() } };
  Object.values(ctx.groups).forEach((g) => scene.add(g));

  const venue = model.buildVenue(ctx);
  const tour = model.buildTour();
  model.buildBranding(ctx);
  model.buildDecor(ctx, tour.route);
  if (model.buildRoof) model.buildRoof(ctx);
  let roofOn = window.VK_ROOF === true || new URLSearchParams(location.search).get('roof') === '1'; ctx.groups.roof.visible = roofOn;
  const W = ctx.size.W, DEP = ctx.size.D;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8a7c, 0.86));
  const sun = new THREE.DirectionalLight(0xfff4e2, 0.62);
  sun.position.set(W / 2 + 55, 120, DEP / 2 + 70); sun.target.position.set(W / 2, 0, DEP / 2);
  sun.castShadow = true;
  const big = renderer.capabilities.maxTextureSize >= 4096 && !/Mobi|Android/i.test(navigator.userAgent);
  sun.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
  const sh = model.shadowHalf || 95;
  Object.assign(sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh, near: 10, far: 400 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  const refreshShadows = () => { renderer.shadowMap.needsUpdate = true; dirty = true; };

  // ---- name tags that always face the camera (used from far away and in top view)
  const TAGS = window.matchMedia('(max-width: 760px)').matches ? model.TAGS.filter((t) => t[2]) : model.TAGS;   // fewer name tags on a phone
  TAGS.forEach(([text, [px, py], pen]) => {
    let aspect = 4;
    const tex = canvasTexture(640, 96, (g, w, h) => {
      g.font = `600 50px ${FONT}`; const tw = Math.min(w - 40, g.measureText(text).width); aspect = (tw + 56) / h;
      const x0 = (w - tw - 56) / 2; g.fillStyle = pen ? '#e8891a' : 'rgba(29,27,75,0.92)';
      const r = 46; g.beginPath(); g.moveTo(x0 + r, 2); g.arcTo(x0 + tw + 56, 2, x0 + tw + 56, h - 2, r); g.arcTo(x0 + tw + 56, h - 2, x0, h - 2, r); g.arcTo(x0, h - 2, x0, 2, r); g.arcTo(x0, 2, x0 + tw + 56, 2, r); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3, w - 40);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false }));
    s.scale.set(0.2, 0.03, 1); s.position.set(X(px), pen ? 9 : 6.5, Z(py)); s.renderOrder = 6; s.userData.aspect = 640 / 96; void aspect;
    ctx.groups.tags.add(s);
  });

  // ---- state
  let mode = 'model', view = 'eye', dirty = true;
  const walker = { x: model.start.x, z: model.start.z, h: 0, yaw: model.start.yaw };
  const look = { yaw: 0, pitch: 0 };
  let topH = 34, goal = null;
  const keys = {};
  const play = { s: 0, playing: false, speed: 1, dwell: 0, next: 0, done: false };
  const EYE = 1.6, BASE_SPEED = 2.1, DWELL = 3.4;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.1; controls.screenSpacePanning = false;
  controls.minDistance = 4; controls.maxDistance = 420; controls.maxPolarAngle = THREE.MathUtils.degToRad(88);
  controls.addEventListener('change', () => { dirty = true; });
  let flight = null;
  controls.addEventListener('start', () => { flight = null; });

  // avatar shown in top view
  const avatar = new THREE.Group();
  {
    const red = new THREE.MeshBasicMaterial({ color: '#d7263d' }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const ring = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), white); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 28), red); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.07;
    const tipW = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.0, 3), white); tipW.rotation.x = -Math.PI / 2; tipW.position.set(0, 0.04, -0.82); tipW.scale.set(1, 1, 0.1);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 3), red); tip.rotation.x = -Math.PI / 2; tip.position.set(0, 0.08, -0.8); tip.scale.set(1, 1, 0.1);
    avatar.add(ring, tipW, disc, tip);
    [ring, tipW, disc, tip].forEach((m, i) => { m.material.depthTest = false; m.renderOrder = 8 + i; });
    avatar.visible = false; scene.add(avatar);
  }

  // ---- sizing
  const free = { w: 1, left: 0 };
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    const p = $('panel'), open = p.dataset.open === 'true' && w > 760;
    free.left = open ? p.getBoundingClientRect().right + 8 : 0; free.w = (w - free.left) / w;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.setViewOffset(w, h, -free.left / 2, 0, w, h);
    camera.updateProjectionMatrix(); dirty = true;
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);

  // ---- model mode poses
  function fit(target, dir, box) {
    const d = dir.clone().normalize(), fwd = d.clone().negate();
    let right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)); if (right.lengthSq() < 1e-6) right.set(1, 0, 0); right.normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.86, th = tv / 0.86 * camera.aspect * free.w;
    let dist = 0;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const v = new THREE.Vector3(x, y, z).sub(target), along = v.dot(d);
      dist = Math.max(dist, along + Math.abs(v.dot(right)) / th, along + Math.abs(v.dot(up)) / tv);
    }
    return { position: target.clone().addScaledVector(d, dist * 1.04), target: target.clone() };
  }
  const hb = model.hallBox || [-1, -1, W + 1, DEP + 6];
  const hallBox = new THREE.Box3(new THREE.Vector3(hb[0], 0, hb[1]), new THREE.Vector3(hb[2], 5, hb[3]));
  const centre = new THREE.Vector3((hb[0] + hb[2]) / 2, 0, (hb[1] + hb[3]) / 2);
  const overviewPose = () => fit(centre, new THREE.Vector3(...model.overviewDir(camera.aspect)), hallBox);
  const planPose = () => fit(centre, new THREE.Vector3(0, 1, 0.0015), hallBox);
  function goTo(pose, animate = true) {
    if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(pose.position); controls.target.copy(pose.target); controls.update(); flight = null; dirty = true; return; }
    flight = { t0: performance.now(), from: camera.position.clone(), fromT: controls.target.clone(), to: pose };
  }
  function stepFlight(now) {
    const t = Math.min(1, (now - flight.t0) / 900), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(flight.from, flight.to.position, e); controls.target.lerpVectors(flight.fromT, flight.to.target, e);
    if (t === 1) flight = null; dirty = true;
  }

  // ---- walking: collisions and floor height
  function collide(x, z, r, h) {
    for (let pass = 0; pass < 3; pass++) {
      for (const c of ctx.colliders) {
        if (c.low && h > 1) continue;
        if (c.seat && !ctx.groups.chairs.visible) continue;        // furniture hidden with the Seating tick box
        if (c.top !== undefined && h > c.top - 0.35) continue;      // standing above this obstacle (on the bridge)
        const dx = c.x2 - c.x1, dz = c.z2 - c.z1, l2 = dx * dx + dz * dz;
        let t = l2 ? ((x - c.x1) * dx + (z - c.z1) * dz) / l2 : 0; t = Math.max(0, Math.min(1, t));
        const px = c.x1 + dx * t, pz = c.z1 + dz * t, ex = x - px, ez = z - pz, d = Math.hypot(ex, ez), min = r + c.r;
        if (d < min) { if (d < 1e-5) { x += min; } else { x = px + (ex / d) * min; z = pz + (ez / d) * min; } }
      }
    }
    return [x, z];
  }
  function floorAt(x, z, cur) {
    let best = null, low = false;
    for (const d of ctx.decks) {
      const dx = d.bx - d.ax, dz = d.bz - d.az, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
      const along = (x - d.ax) * ux + (z - d.az) * uz, side = Math.abs((x - d.ax) * uz - (z - d.az) * ux);
      const ext = d.ext !== undefined ? d.ext : d.w / 2;
      if (along < -ext || along > len + ext || side > d.w / 2) continue;
      const hh = d.ah + (d.bh - d.ah) * Math.max(0, Math.min(1, along / len));
      if (Math.abs(hh - cur) <= 0.6) { if (best === null || Math.abs(hh - cur) < Math.abs(best - cur)) best = hh; }
      else if (hh > 0.6 && hh < 1.95 && along > 0 && along < len) low = true;
    }
    if (best !== null) return best;
    if (cur <= 0.6) return low ? null : 0;
    return null;
  }
  function moveStep(dx, dz) {
    const [nx, nz] = collide(walker.x + dx, walker.z + dz, 0.34, walker.h);
    const fh = floorAt(nx, nz, walker.h);
    if (fh === null) return false;
    const moved = Math.hypot(nx - walker.x, nz - walker.z);
    walker.x = nx; walker.z = nz; walker.h = fh;
    return moved > 1e-4;
  }
  function move(dx, dz) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
    let any = false;
    for (let i = 0; i < n; i++) { if (moveStep(dx / n, dz / n)) any = true; else break; }
    return any;
  }
  function stepWalk(dt) {
    const turn = (keys.left ? -1 : 0) + (keys.right ? 1 : 0), fwd = (keys.up ? 1 : 0) - (keys.down ? 1 : 0), strafe = (keys.sr ? 1 : 0) - (keys.sl ? 1 : 0);
    if (turn || fwd || strafe) goal = null;
    walker.yaw += turn * 1.9 * dt;
    let speed = (keys.run ? 6.5 : 3.2);
    if (goal) {
      const gx = goal.x - walker.x, gz = goal.z - walker.z, dist = Math.hypot(gx, gz);
      if (dist < 0.35) goal = null;
      else {
        const want = Math.atan2(gx, -gz); walker.yaw += angleDiff(want, walker.yaw) * Math.min(1, dt * 8);
        const step = Math.min(dist, speed * 1.3 * dt);
        if (!move((gx / dist) * step, (gz / dist) * step)) { goal.stuck = (goal.stuck || 0) + dt; if (goal.stuck > 0.4) goal = null; } else goal.stuck = 0;
      }
    }
    if (fwd || strafe) {
      const yaw = walker.yaw + (view === 'eye' ? look.yaw : 0);
      if (view === 'eye' && look.yaw) { walker.yaw = yaw; look.yaw = 0; }
      const fx = Math.sin(yaw), fz = -Math.cos(yaw);
      move((fx * fwd - fz * strafe) * speed * dt, (fz * fwd + fx * strafe) * speed * dt);
    }
  }
  const angleDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  // ---- guided tour
  function setStop(i, announce = true) {
    play.next = i + 1;
    const st = tour.stops[i];
    play.s = st.s; play.dwell = DWELL; play.done = false; look.yaw = 0; look.pitch = 0;
    if (announce) showCaption(i);
  }
  function showCaption(i) {
    const st = tour.stops[i];
    $('cap-step').textContent = `Stop ${i + 1} of ${tour.stops.length}`;
    $('cap-name').textContent = st.n; $('cap-sub').textContent = st.sub;
    $('caption').hidden = false; $('tour-stop').value = String(i);
  }
  function currentStopIndex() { let i = 0; tour.stops.forEach((st, k) => { if (st.s <= play.s + 0.01) i = k; }); return i; }
  function stepTour(dt) {
    const p = tour.at(play.s);
    let wantYaw = walker.yaw;
    if (play.playing && !play.done) {
      if (play.dwell > 0) {
        play.dwell -= dt * play.speed;
      } else {
        play.s += BASE_SPEED * play.speed * dt;
        const st = tour.stops[play.next];
        if (st && play.s >= st.s) { play.s = st.s; play.dwell = DWELL; showCaption(play.next); play.next++; }
        if (play.s >= tour.length) { play.s = tour.length; play.done = true; play.playing = false; syncPlayButton(); }
      }
    }
    const here = tour.at(play.s);
    const cur = currentStopIndex(), st = tour.stops[cur];
    if (play.dwell > 0 && Math.abs(st.s - play.s) < 0.05) wantYaw = Math.atan2(st.lx - here.x, -(st.lz - here.z));
    else { const a = tour.at(play.s + 2.4); if (Math.hypot(a.x - here.x, a.z - here.z) > 0.05) wantYaw = Math.atan2(a.x - here.x, -(a.z - here.z)); }
    walker.yaw += angleDiff(wantYaw, walker.yaw) * Math.min(1, dt * 2.6 * Math.max(1, play.speed));
    walker.x = here.x; walker.z = here.z; walker.h = here.h;
    $('tour-scrub').value = String(Math.round((play.s / tour.length) * 1000));
    void p;
  }
  function syncPlayButton() {
    $('tour-play').textContent = play.playing ? 'Pause' : (play.done ? 'Restart' : 'Play');
    $('tour-play').setAttribute('aria-pressed', String(play.playing));
  }

  // ---- camera for walk / tour
  function placeCamera() {
    if (mode === 'model') return;
    if (view === 'eye') {
      camera.fov = 64; camera.near = 0.12; camera.far = 600;
      camera.position.set(walker.x, walker.h + EYE, walker.z);
      camera.rotation.set(look.pitch, -(walker.yaw + look.yaw), 0, 'YXZ');
      avatar.visible = false;
    } else {
      camera.fov = 42; camera.near = 1; camera.far = 800;
      camera.position.set(walker.x, walker.h + topH, walker.z);
      camera.rotation.set(-Math.PI / 2, 0, 0, 'YXZ');
      avatar.visible = true; avatar.position.set(walker.x, walker.h + 0.02, walker.z); avatar.rotation.y = -walker.yaw;
      avatar.scale.setScalar(Math.max(1, Math.min(4.5, topH / 26)));
    }
    camera.updateProjectionMatrix();
  }

  // ---- mini-map
  const mini = $('mini-canvas'), mctx = mini.getContext('2d');
  const MW = W > DEP ? 300 : 150, MH = Math.round(MW * (DEP + 4) / (W + 4)), ms = (MW * 2) / (W + 4);
  document.querySelector('#mini figcaption').style.maxWidth = MW + 'px';
  mini.width = MW * 2; mini.height = MH * 2; mini.style.width = MW + 'px'; mini.style.height = MH + 'px';
  const mx = (x) => (x + 2) * ms, mz = (z) => (z + 2) * ms;
  const base = document.createElement('canvas'); base.width = mini.width; base.height = mini.height;
  {
    const g = base.getContext('2d');
    g.fillStyle = '#d8d4c8'; g.fillRect(0, 0, base.width, base.height);
    g.fillStyle = '#aeaaa0'; g.fillRect(mx(0), mz(0), W * ms, DEP * ms);
    model.drawMini(g, mx, mz, ms);
    g.strokeStyle = '#3a3660'; g.lineWidth = 2; g.strokeRect(mx(0), mz(0), W * ms, DEP * ms);
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4; g.lineJoin = 'round';
    const trace = () => { g.beginPath(); tour.pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p.x), mz(p.z))); g.stroke(); };
    trace(); g.strokeStyle = '#e8891a'; g.lineWidth = 2; trace();
  }
  function drawMini() {
    mctx.drawImage(base, 0, 0);
    mctx.save(); mctx.translate(mx(walker.x), mz(walker.z)); mctx.rotate(walker.yaw + (view === 'eye' ? look.yaw : 0));
    mctx.beginPath(); mctx.moveTo(0, -15); mctx.lineTo(10, 10); mctx.lineTo(0, 4); mctx.lineTo(-10, 10); mctx.closePath();
    mctx.fillStyle = '#d7263d'; mctx.fill(); mctx.lineWidth = 3; mctx.strokeStyle = '#fff'; mctx.stroke(); mctx.restore();
  }
  mini.addEventListener('click', (e) => {
    const r = mini.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * (W + 4) - 2, z = ((e.clientY - r.top) / r.height) * (DEP + 4) - 2;
    if (mode === 'tour') { play.s = tour.nearest(x, z); play.dwell = 0; play.done = false; play.next = tour.stops.findIndex((s) => s.s > play.s + 0.01); if (play.next < 0) play.next = tour.stops.length; }
    else if (mode === 'walk') { walker.x = x; walker.z = z; walker.h = 0; goal = null; }
  });

  // ---- pick an area or a wall: fly to it and show it on its own
  const FTM = 0.3048;
  const items = [];
  model.AREAS.forEach((a) => items.push({ type: 'area', group: a.group, name: a.name, sub: a.sub, chip: 'Area', rect: [X(a.r[0]), Z(a.r[1]), X(a.r[2]), Z(a.r[3])], h: a.h, pad: 0.3 }));
  // measurements of every room, shown in the locked top views only
  const dims = new THREE.Group(); dims.visible = false; scene.add(dims);
  items.filter((it) => it.type === 'area').forEach((it) => {
    const [a, b, c, d] = it.rect, snap = (m) => { const f = m / 0.3048, r = Math.round(f); return [20, 40].find((q) => Math.abs(f - q) <= 1.3) || r; };
    const w = c - a, h = d - b; if (Math.min(w, h) < 1.8 || w > 60) return;
    const wf = snap(w), hf = snap(h);
    flatLabel(dims, wf + ' × ' + hf + ' ft', '', (a + c) / 2, (b + d) / 2, Math.min(w * 0.9, 4.2), Math.min(h * 0.5, 1.3), false, { y: 0.45, color: '#7a1f3d', halo: 'rgba(255,255,255,0.92)' });
  });
  BRAND.forEach((w) => {
    const faces = [{ key: w.id, a: w.a, n: w.n, panels: w.panels, label: w.name }];
    if (w.outside) faces.push({ key: w.id + '-out', a: w.outside.a, n: w.outside.n, panels: w.outside.panels, label: w.name + ' (outside face)' });
    faces.forEach((f) => {
      const ax = X(f.a[0]), az = Z(f.a[1]), bx = ax + X(w.b[0]) - X(w.a[0]), bz = az + Z(w.b[1]) - Z(w.a[1]);
      const back = f.key.endsWith('-out') ? 0.3 : w.back !== undefined ? w.back : ['W1', 'W3', 'W6'].includes(w.id) ? 0.4 : 0.2, front = 1.9;
      const xs = [ax + f.n[0] * front, ax - f.n[0] * back, bx + f.n[0] * front, bx - f.n[0] * back], zs = [az + f.n[1] * front, az - f.n[1] * back, bz + f.n[1] * front, bz - f.n[1] * back];
      const alongX = Math.abs(bx - ax) > 0.01, e = 0.5;
      items.push({ type: 'wall', key: f.key, wall: w, group: 'Content plan', name: `${w.id} · ${f.label}`, chip: w.id, n: f.n,
        sub: w.note || `${w.lenFt} ft long · ${f.panels.length} panel${f.panels.length === 1 ? '' : 's'}`, h: w.hFt * FTM + 0.5, pad: 0,
        rect: [Math.min(...xs) - (alongX ? e : 0), Math.min(...zs) - (alongX ? 0 : e), Math.max(...xs) + (alongX ? e : 0), Math.max(...zs) + (alongX ? 0 : e)] });
    });
  });
  let sel = -1;
  const clipPlanes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#e8891a', depthTest: false }));
  outline.visible = false; outline.renderOrder = 7; scene.add(outline);
  const isolated = () => sel >= 0 && $('sel-only').checked;
  function applySelection() {
    const it = items[sel], only = isolated();
    if (it) {
      const [x0, z0, x1, z1] = it.rect, m = it.pad;
      clipPlanes[0].constant = -(x0 - m); clipPlanes[1].constant = x1 + m; clipPlanes[2].constant = -(z0 - m); clipPlanes[3].constant = z1 + m;
      outline.scale.set(x1 - x0 + 2 * m, it.h, z1 - z0 + 2 * m); outline.position.set((x0 + x1) / 2, it.h / 2, (z0 + z1) / 2);
      $('sel-chip').textContent = it.chip; $('sel-name').textContent = it.name; $('sel-sub').textContent = it.sub;
      $('sel-details').hidden = it.type !== 'wall';
    }
    renderer.clippingPlanes = only ? clipPlanes : [];
    outline.visible = !!it && !only;
    $('selcard').hidden = !it;
    document.querySelectorAll('#places button').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.item) === sel)));
    syncTags(); dirty = true;
  }
  function selPose(it) {
    const [x0, z0, x1, z1] = it.rect, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const box = new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, it.h, z1));
    if (it.type === 'wall' && isolated()) return fit(new THREE.Vector3(cx, it.h / 2, cz), new THREE.Vector3(it.n[0], 0.1, it.n[1]), box);
    if (it.type === 'wall') return fit(new THREE.Vector3(cx, 1.5, cz), new THREE.Vector3(it.n[0] * 0.8, 0.7, it.n[1] * 0.8), box);
    const narrow = (z1 - z0) > 2.2 * (x1 - x0);          // long north-south strips read better from the side
    return fit(new THREE.Vector3(cx, 0, cz), narrow ? new THREE.Vector3(0.8, 0.62, 0.12) : new THREE.Vector3(0, 0.85, 0.55), box);
  }
  function select(i) {
    if (i < 0 || i >= items.length) return;
    if (mode !== 'model') setMode('model');
    if (items[i].type === 'wall' && !$('layer-brand').checked) { $('layer-brand').checked = true; ctx.groups.brand.visible = true; }
    sel = i; applySelection(); goTo(selPose(items[i]));
  }
  function clearSelection(fly) {
    if (sel < 0) return;
    sel = -1; applySelection(); if (fly) goTo(overviewPose());
  }
  const pickRoots = [venue, ctx.groups.chairs, ctx.groups.brand, ctx.groups.decor, ctx.groups.badges];
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const clip = renderer.clippingPlanes;
    for (const hit of ray.intersectObjects(pickRoots, true)) {
      if (!shown(hit.object)) continue;
      if (clip.length && clip.some((pl) => pl.distanceToPoint(hit.point) < -0.02)) continue;
      let key = null;
      for (let o = hit.object; o; o = o.parent) if (o.userData.wallKey) { key = o.userData.wallKey; break; }
      if (key) { const i = items.findIndex((it) => it.key === key); if (i !== sel) select(i); return; }
      const pt = hit.point.clone().addScaledVector(ray.ray.direction, -0.12);
      model.clampPick(pt, W, DEP);   // a click on the outer wall counts for the space just inside it
      let best = -1, area = Infinity;
      items.forEach((it, i) => {
        if (it.type !== 'area') return;
        const [x0, z0, x1, z1] = it.rect;
        if (pt.x < x0 || pt.x > x1 || pt.z < z0 || pt.z > z1) return;
        const a = (x1 - x0) * (z1 - z0); if (a < area) { area = a; best = i; }
      });
      if (best >= 0 && best !== sel) select(best);
      return;
    }
  }
  $('sel-only').addEventListener('change', () => { applySelection(); if (sel >= 0) goTo(selPose(items[sel])); });
  $('sel-clear').addEventListener('click', () => clearSelection(true));
  $('sel-prev').addEventListener('click', () => select((sel - 1 + items.length) % items.length));
  $('sel-next').addEventListener('click', () => select((sel + 1) % items.length));
  $('sel-details').addEventListener('click', () => {
    const it = items[sel]; if (!it || it.type !== 'wall') return;
    setPanel(true); document.querySelector('[data-tab="brand"]').click();
    const card = $('brand-' + it.wall.id); if (card) card.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('keydown', (e) => { if (e.code === 'Escape' && mode === 'model') clearSelection(true); });

  // ---- modes
  function setMode(next) {
    if (next !== 'model' && sel >= 0) { sel = -1; applySelection(); }
    mode = next; if (next !== 'model' && fixedView) setFixed(null);
    document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    document.body.dataset.mode = mode;
    controls.enabled = mode === 'model';
    goal = null; flight = null;
    if (mode === 'model') {
      camera.fov = 42; camera.near = 1; camera.far = 1500; camera.up.set(0, 1, 0); camera.updateProjectionMatrix();
      avatar.visible = false; $('caption').hidden = true;
      goTo(overviewPose(), false);
    } else if (mode === 'tour') {
      setPanel(false);
      if (play.done || play.s === 0) { setStop(0); }
      else showCaption(currentStopIndex());
      play.playing = true; syncPlayButton();
    } else {
      $('caption').hidden = true; play.playing = false; syncPlayButton();
      look.yaw = 0; look.pitch = 0; setPanel(false);
    }
    syncTags(); dirty = true;
  }
  function setView(next) {
    view = next;
    document.querySelectorAll('button[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    document.body.dataset.view = view; look.yaw = 0; look.pitch = 0; syncTags(); dirty = true;
  }
  // locked views: straight from above, or from above at one fixed slant; turning is off, panning and zoom stay, and no room names so the sizes read clearly
  let fixedView = null;
  const slantPose = () => fit(centre, new THREE.Vector3(0, 1, 0.42), hallBox);
  function setFixed(kind) {
    fixedView = kind;
    controls.enableRotate = !kind;
    controls.mouseButtons.LEFT = kind ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; controls.touches.ONE = kind ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; canvas.style.cursor = kind ? 'grab' : '';
    ['view-top-only', 'view-slant'].forEach((id) => $(id).setAttribute('aria-pressed', String((id === 'view-top-only' && kind === 'top') || (id === 'view-slant' && kind === 'slant'))));
    syncTags(); dirty = true;
  }
  function syncTags() {
    const far = (mode === 'model' || view === 'top') && !isolated();
    ctx.groups.labels.visible = $('layer-names').checked && !fixedView; dims.visible = !!fixedView;
    ctx.groups.tags.visible = $('layer-names').checked && far && !fixedView;
    ctx.groups.badges.visible = $('layer-brand').checked && far && !fixedView;
    ctx.groups.roof.visible = roofOn && !isolated();
    const rb = $('roof-toggle'); if (rb) { rb.setAttribute('aria-pressed', String(roofOn)); rb.textContent = roofOn ? 'Roof: on' : 'Roof: off'; }
  }
  document.querySelectorAll('button[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('button[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  $('view-overview').addEventListener('click', () => { setFixed(null); goTo(overviewPose()); });
  $('view-plan').addEventListener('click', () => { setFixed(null); goTo(planPose()); });
  $('view-top-only').addEventListener('click', () => { setFixed('top'); goTo(planPose()); });
  $('view-slant').addEventListener('click', () => { setFixed('slant'); goTo(slantPose()); });
  $('zoom-in').addEventListener('click', () => { topH = Math.max(10, topH * 0.8); dirty = true; });
  $('zoom-out').addEventListener('click', () => { topH = Math.min(170, topH * 1.25); dirty = true; });

  // full screen: hides every control so the walk or tour can be watched clean; Esc (or the faint button) brings them back
  let clean = false, hintTimer = 0;
  function setClean(on) {
    clean = on; document.body.dataset.clean = on ? '1' : ''; $('full-exit').hidden = !on;
    const el = document.documentElement;
    try {
      if (on && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch (e) { /* the viewer may not allow it; the controls are hidden either way */ }
    clearTimeout(hintTimer); const h = $('full-hint');
    if (on) {
      h.textContent = mode === 'tour' ? 'Space: play or pause · ← → previous or next stop · Esc: controls back' : mode === 'walk' ? 'Arrow keys to walk · drag to look · Esc: controls back' : 'Drag to turn · scroll to zoom · Esc: controls back';
      h.hidden = false; hintTimer = setTimeout(() => { h.hidden = true; }, 3500);
    } else h.hidden = true;
    resize(); dirty = true;
  }
  window.vkClean = setClean;
  $('full-toggle').addEventListener('click', () => setClean(true));
  $('full-exit').addEventListener('click', () => setClean(false));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && clean) setClean(false); });
  window.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'Escape' && clean) { setClean(false); return; }
    if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey) setClean(!clean);
    if (clean && mode === 'tour' && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) { $(e.code === 'ArrowRight' ? 'tour-next' : 'tour-prev').click(); }
  });
  // roof on and off
  $('roof-toggle').addEventListener('click', () => { roofOn = !roofOn; syncTags(); dirty = true; });
  // layers
  [['layer-names', 'labels'], ['layer-brand', 'brand'], ['layer-decor', 'decor'], ['layer-seats', 'chairs']].forEach(([id, g]) => {
    $(id).addEventListener('change', () => { ctx.groups[g].visible = $(id).checked; syncTags(); refreshShadows(); });
  });

  // tour controls
  tour.stops.forEach((st, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `${i + 1}. ${st.n}`; $('tour-stop').appendChild(o); });
  $('tour-stop').addEventListener('change', () => setStop(Number($('tour-stop').value)));
  $('tour-play').addEventListener('click', () => { if (play.done) setStop(0); play.playing = !play.playing || play.done; syncPlayButton(); });
  $('tour-prev').addEventListener('click', () => { const c = currentStopIndex(); setStop(Math.max(0, tour.stops[c].s < play.s - 0.5 ? c : c - 1)); });
  $('tour-next').addEventListener('click', () => setStop(Math.min(tour.stops.length - 1, currentStopIndex() + 1)));
  $('tour-speed').addEventListener('input', () => { play.speed = Number($('tour-speed').value); $('tour-speed-label').textContent = play.speed + '×'; });
  $('tour-scrub').addEventListener('input', () => {
    play.s = (Number($('tour-scrub').value) / 1000) * tour.length; play.dwell = 0; play.done = false;
    play.next = tour.stops.findIndex((s) => s.s > play.s + 0.01); if (play.next < 0) play.next = tour.stops.length;
    showCaption(currentStopIndex());
  });

  // keyboard and on-screen arrows
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', KeyQ: 'sl', KeyE: 'sr', ShiftLeft: 'run', ShiftRight: 'run' };
  window.addEventListener('keydown', (e) => {
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !e.code.startsWith('Arrow')) return;
    if (mode === 'tour' && e.code === 'Space') { e.preventDefault(); $('tour-play').click(); return; }
    if (mode !== 'walk' || !KEYMAP[e.code]) return;
    if (document.activeElement && document.activeElement.type === 'range') return;
    keys[KEYMAP[e.code]] = true; e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });
  window.addEventListener('blur', () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });
  document.querySelectorAll('[data-key]').forEach((b) => {
    const k = b.dataset.key, on = (e) => { e.preventDefault(); keys[k] = true; }, off = () => { keys[k] = false; };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
  });

  // pointer: look around at eye level; click the floor to walk there in top view
  let drag = null;
  const ray = new THREE.Raycaster(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let press = null;
  canvas.addEventListener('pointerdown', (e) => { if (mode === 'model') press = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  canvas.addEventListener('pointerup', (e) => {
    if (mode === 'model' && press && Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y) < 6 && performance.now() - press.t < 500) pick(e);
    press = null;
  });
  canvas.addEventListener('pointerdown', (e) => { if (mode === 'model') return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || mode === 'model') return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (view === 'eye') { look.yaw -= dx * 0.0042; look.pitch = Math.max(-1.1, Math.min(1.1, look.pitch - dy * 0.0036)); dirty = true; }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag) return;
    if (drag.moved < 6 && mode === 'walk') {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = new THREE.Vector3();
      if (ray.ray.intersectPlane(floorPlane, hit) && hit.distanceTo(camera.position) < 260) { if (view === 'eye' && look.yaw) { walker.yaw += look.yaw; look.yaw = 0; } goal = { x: hit.x, z: hit.z }; }
    }
    drag = null;
  });
  canvas.addEventListener('wheel', (e) => { if (mode === 'model' || view !== 'top') return; e.preventDefault(); topH = Math.max(10, Math.min(170, topH * (e.deltaY > 0 ? 1.1 : 0.9))); dirty = true; }, { passive: false });

  // ---- side panel: places and branding plan
  const places = $('places');
  let lastGroup = '';
  items.forEach((it, i) => {
    if (it.group !== lastGroup) { lastGroup = it.group; const h = document.createElement('li'); h.className = 'grp'; h.textContent = it.group; places.appendChild(h); }
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.item = String(i); b.textContent = it.name;
    b.addEventListener('click', () => { if (mode !== 'model') { setMode('model'); setPanel(true); } select(i); closePanelOnPhone(); });
    li.appendChild(b); places.appendChild(li);
  });
  const brandList = $('brand-list');
  BRAND.forEach((w) => {
    const card = document.createElement('article'); card.className = 'wall'; card.id = 'brand-' + w.id;
    const rows = w.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    card.innerHTML = `<header><span class="chip">${w.id}</span><h3>${w.name}</h3><span class="len">${w.lenFt} ft</span></header><p>${w.where}</p><dl>${rows}</dl>`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = 'Show ' + w.id + ' on the model';
    b.addEventListener('click', () => { if (mode !== 'model') { setMode('model'); setPanel(true); } select(items.findIndex((it) => it.key === w.id)); closePanelOnPhone(); });
    card.appendChild(b); brandList.appendChild(card);
  });
  {
    const K = BRANDING, esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const val = (v) => (v.startsWith(TBD) ? `<span class="tbd">${esc(v)}</span>` : esc(v));
    const dl = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${val(v)}</dd>`).join('')}</dl>`;
    const card = (title, body) => `<article class="wall"><header><h3>${title}</h3></header>${body}</article>`;
    const logo = K.logo.src ? `<img src="${esc(K.logo.src)}" alt="${esc(K.name)} logo">` : 'Logo goes here<br>(send the logo file)';
    const root = $('branding');
    root.innerHTML = `<p class="lede">Brand kit for <b>${esc(K.name)}</b> and where it goes on the dome. Items in italics are waiting for the branding input.</p>
      <span class="bk-status">${esc(K.status)}</span>
      ${card('Identity', dl(K.identity))}
      ${card('Logo', `<div class="bk-logo">${logo}</div>${dl(K.logo.rows)}`)}
      ${card('Colours', `<p>Shown with the colours the model uses now. Send the brand colours to replace them.</p><div class="swatches">${K.colours.map((c) => `<div class="swatch"><i style="background:${esc(c.hex)}"></i><span><b>${esc(c.name)}</b><code>${esc(c.hex)}</code><br>${esc(c.note)}</span></div>`).join('')}</div>`)}
      ${card('Typography', dl(K.type))}
      ${card('Placements on the dome', `<ul class="spots">${K.placements.map((p, i) => `<li><div><b>${esc(p.spot)}</b><small>${esc(p.where)} · ${val(p.size)}</small></div><button type="button" class="ghost" data-spot="${i}">Show</button></li>`).join('')}</ul>`)}
      ${card('Needed from you', `<ul>${K.needed.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`)}`;
    root.querySelectorAll('[data-spot]').forEach((b) => b.addEventListener('click', () => {
      const s = K.placements[+b.dataset.spot].show;
      const i = items.findIndex((it) => (s.wall ? it.key === s.wall : it.type === 'area' && it.name === s.area));
      if (i < 0) return;
      if (mode !== 'model') { setMode('model'); setPanel(true); }
      select(i); closePanelOnPhone();
    }));
  }
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    document.querySelectorAll('.tabpane').forEach((p) => { p.hidden = p.id !== 'tab-' + b.dataset.tab; });
  }));
  const panel = $('panel');
  function setPanel(open) { panel.dataset.open = String(open); $('panel-toggle').setAttribute('aria-expanded', String(open)); resize(); }
  $('panel-toggle').addEventListener('click', () => setPanel(panel.dataset.open !== 'true'));
  function closePanelOnPhone() { if (window.matchMedia('(max-width: 760px)').matches) setPanel(false); }
  if (window.matchMedia('(max-width: 760px)').matches) setPanel(false);

  // ---- day runs of the schedule (Schedule tab)
  const sim = createSim({ THREE, scene, model, tour, $, markDirty: () => { dirty = true; }, showArea: () => {}, setClean: (on) => setClean(on) });
  window.vkSim = sim;
  $('schedule-toggle').addEventListener('click', () => {
    setPanel(true); document.querySelector('[data-tab="schedule"]').click();
  });

  // ---- frame loop
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    sim.step(dt);
    if (mode === 'model') { if (flight) stepFlight(now); if (controls.update()) dirty = true; }
    else { if (mode === 'walk') stepWalk(dt); else stepTour(dt); placeCamera(); drawMini(); dirty = true; }
    if (dirty) {
      const h = stage.clientHeight || 1;
      ctx.groups.tags.children.forEach((s) => { const k = (camera.fov > 50 ? 30 : 19) / h; s.scale.set(k * s.userData.aspect, k, 1); });
      ctx.groups.badges.children.forEach((s) => { const k = 24 / h; s.scale.set(k, k, 1); });
      if (mode === 'model') { const d = camera.position.distanceTo(controls.target); camera.near = Math.max(0.3, d * 0.02); camera.far = d + 900; camera.updateProjectionMatrix(); }
      renderer.render(scene, camera); dirty = false;
    }
    requestAnimationFrame(frame);
  }

  const seen = new Set();
  scene.traverse((o) => {
    (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach((m) => {
      if (seen.has(m) || (m.userData && m.userData.linear)) return; seen.add(m);
      if (m.color && !m.map) m.color.convertSRGBToLinear();
      if (m.emissive) m.emissive.convertSRGBToLinear();
    });
  });
  resize(); setView('eye'); setMode('model'); refreshShadows();
  $('tour-time').textContent = 'About ' + Math.round((tour.length / BASE_SPEED + tour.stops.length * DWELL) / 60) + ' min at 1×';
  $('status').hidden = true;
  requestAnimationFrame(frame);
  window.vk = { THREE, scene, camera, controls, walker, play, tour, ctx, setMode, setView, setStop, renderer, move, goTo, planPose, overviewPose, items, select, clearSelection, get selected() { return sel >= 0 ? items[sel].name : null; }, get mode() { return mode; }, get flight() { return flight; } };
}
