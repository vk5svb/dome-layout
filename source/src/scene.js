// Builds the venue itself: floors, walls, rooms, seating, showcases, Central Vistara, ramp, bridge and steps.
import * as D from './data.js';
import { THREE, mat, box, floorRect, polyMesh, flatLabel, signTexture, labelTexture, rng } from './util.js';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { X, Z, K, FT } = D;
const WALL_T = 0.1;

export function buildVenue(ctx, chairData) {
  const { scene } = ctx;
  const venue = new THREE.Group(); scene.add(venue);
  const labels = ctx.groups.labels, chairs = ctx.groups.chairs;
  const W = X(D.HALL.x1), DEP = Z(D.HALL.y1);
  ctx.size = { W, D: DEP };

  // ---- ground and hall floor
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), mat('#c9c6b8'));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, -0.03, DEP / 2); ground.receiveShadow = true;
  venue.add(ground);
  floorRect(venue, D.HALL.x0, D.HALL.y0, D.HALL.x1, D.HALL.y1, '#aeaaa0', 0);
  D.ZONES.forEach(([name, x0, y0, x1, y1, color, at, rot, o]) => {
    floorRect(venue, x0, y0, x1, y1, color, 0.012);
    if (name && at) {
      const pen = o && o.pen;
      flatLabel(labels, name, '', X(at[0]), Z(at[1]), pen ? 14 : (rot ? 9 : 9), pen ? 3 : 1.5, rot, pen ? { pen: true, color: '#ffffff', halo: 'rgba(0,0,0,0.55)' } : { color: '#5c5a2e' });
    }
  });
  polyMesh(venue, D.INVENTORY, 0.0, 0.022, mat('#ef5b4c'));
  flatLabel(labels, 'Inventory|Room', '', X(416), Z(668), 3.6, 2.4, 0, { color: '#ffffff', halo: 'rgba(0,0,0,0.45)' });

  // ---- rooms: carpet + name
  D.ROOMS.forEach(([name, sub, x0, y0, x1, y1, color, o = {}]) => {
    floorRect(venue, x0, y0, x1, y1, color, 0.02);
    const w = X(x1) - X(x0), d = Z(y1) - Z(y0);
    const rot = !o.noRot && d > w * 1.25;
    const cx = o.at ? X(o.at[0]) : X(x0) + w / 2, cz = o.at ? Z(o.at[1]) : Z(y0) + d / 2;
    const maxW = o.w || (rot ? d : w) * 0.86, maxD = (o.w ? 3.2 : (rot ? w : d) * 0.8);
    const dark = o.light;
    flatLabel(labels, name, o.oneLine ? '' : sub, cx, cz, maxW, maxD, rot,
      { pen: !!o.pen, color: dark ? '#ffffff' : '#1c1b3a', halo: dark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)' });
  });

  // ---- walls
  const wallMat = mat('#f3efe6'), drapeMat = mat('#2b2a55', { roughness: 1 }), outerMat = mat('#e6e1d6');
  const signMat = (text) => {
    const face = new THREE.MeshBasicMaterial({ map: signTexture(text, { w: 512, h: 112 }) });
    const side = mat('#1d1b4b');
    return [side, side, side, side, face, face];
  };
  function wallSeg(x1, z1, x2, z2, h, t, material, low) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.02) return;
    box(venue, (x1 + x2) / 2, (z1 + z2) / 2, 0, len + t, h, t, material, -Math.atan2(z2 - z1, x2 - x1));
    ctx.colliders.push({ x1, z1, x2, z2, r: t / 2, low: !!low });
  }
  D.WALLS.forEach((w) => {
    const h = w.hgt || D.H_PART, t = w.t || WALL_T, material = w.col === 'drape' ? drapeMat : wallMat;
    const gaps = (w.gaps || []).slice().sort((p, q) => p[0] - q[0]);
    let from = w.a;
    const emit = (a, b) => {
      if (b - a < 0.5) return;
      if (w.v !== undefined) wallSeg(X(w.v), Z(a), X(w.v), Z(b), h, t, material);
      else wallSeg(X(a), Z(w.h), X(b), Z(w.h), h, t, material);
    };
    gaps.forEach(([ga, gb, text]) => {
      emit(from, ga); from = gb;
      if (!text) return;
      const lenM = (gb - ga) * K, sLen = Math.max(lenM, 1.7), mid = (ga + gb) / 2;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(sLen, 0.42, 0.16), signMat(text));
      if (w.v !== undefined) { sign.position.set(X(w.v), 2.66, Z(mid)); sign.rotation.y = Math.PI / 2; }
      else sign.position.set(X(mid), 2.66, Z(w.h));
      sign.castShadow = true;
      venue.add(sign);
    });
    emit(from, w.b);
  });
  D.SEGS.forEach(([x1, y1, x2, y2]) => wallSeg(X(x1), Z(y1), X(x2), Z(y2), D.H_PART, WALL_T, wallMat));
  {  // sign over the assumed inventory door
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.16), signMat('Inventory Room'));
    s.position.set(X(408.5), 2.66, Z(656.4)); s.rotation.y = -Math.atan2(Z(647.9) - Z(664.7), X(428.3) - X(389.4));
    venue.add(s);
  }

  // outer wall (inner faces are the hall limits) with the entrance gap on the south side
  const T = 0.56, H = D.H_OUT;
  const outer = (x0, z0, x1, z1) => {
    box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, Math.abs(x1 - x0), H, Math.abs(z1 - z0), outerMat);
  };
  outer(-T, -T, 0, DEP + T); outer(W, -T, W + T, DEP + T); outer(0, -T, W, 0);
  outer(0, DEP, X(D.ENTRANCE[0]), DEP + T); outer(X(D.ENTRANCE[1]), DEP, W, DEP + T);
  [[0, 0, 0, DEP], [W, 0, W, DEP], [0, 0, W, 0], [0, DEP, X(D.ENTRANCE[0]), DEP], [X(D.ENTRANCE[1]), DEP, W, DEP]]
    .forEach(([x1, z1, x2, z2]) => ctx.colliders.push({ x1, z1, x2, z2, r: 0.05 }));
  // keep walkers near the venue when they step outside the gate
  [[-25, -25, W + 25, -25], [-25, DEP + 30, W + 25, DEP + 30], [-25, -25, -25, DEP + 30], [W + 25, -25, W + 25, DEP + 30]]
    .forEach(([x1, z1, x2, z2]) => ctx.colliders.push({ x1, z1, x2, z2, r: 0.05 }));

  // emergency exits (green on the PDF)
  const exitMat = mat('#2e9e57'), exitSign = new THREE.MeshBasicMaterial({ map: signTexture('EXIT', { w: 256, h: 96, bg: '#1f8a49', accent: '' }) });
  D.EXITS.forEach(([x0, y0, x1, y1]) => {
    const w = X(x1) - X(x0), d = Z(y1) - Z(y0), alongX = w > d;
    const cx = X(x0) + w / 2, cz = Z(y0) + d / 2;
    const atW = x0 < 280, atE = x1 > 615, atN = y0 < 70;
    const px = atW ? 0.04 : atE ? W - 0.04 : cx, pz = atN ? 0.04 : (!atW && !atE) ? DEP - 0.04 : cz;
    box(venue, px, pz, 0, alongX ? w : 0.08, 2.15, alongX ? 0.08 : d, exitMat);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.34), exitSign);
    s.position.set(px + (atW ? 0.06 : atE ? -0.06 : 0), 2.45, pz + (atN ? 0.06 : (!atW && !atE) ? -0.06 : 0));
    s.rotation.y = atW ? Math.PI / 2 : atE ? -Math.PI / 2 : atN ? 0 : Math.PI;
    venue.add(s);
  });

  // structural columns (yellow circles on the PDF, about every 18 ft)
  const colGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
  const cols = new THREE.InstancedMesh(colGeo, mat('#8f8b84', { metalness: 0.3, roughness: 0.6 }), chairData.cols.length);
  const m4 = new THREE.Matrix4();
  chairData.cols.forEach(([px, py], i) => {
    const interior = Math.abs(px - 422.9) < 1 && py > 80 && py < 1080;
    const h = interior ? 17 * FT : H;
    const x = Math.min(Math.max(X(px), 0.14), W - 0.14), z = Math.min(Math.max(Z(py), 0.14), DEP - 0.14);
    m4.makeScale(1, h, 1); m4.setPosition(x, h / 2, z);
    cols.setMatrixAt(i, m4);
  });
  cols.castShadow = true; venue.add(cols);

  // service boxes (red rectangles on the PDF)
  D.SERVICE.forEach(([x0, y0, x1, y1, h]) => {
    const w = X(x1) - X(x0), d = Z(y1) - Z(y0);
    box(venue, X(x0) + w / 2, Z(y0) + d / 2, 0, w, h, d, mat('#bdb8b0'));
    rectCollider(ctx, X(x0), Z(y0), X(x1), Z(y1));
  });
  // lower maintenance room is drawn solid on the PDF
  floorRect(venue, 389.4, 690.8, 423.5, 794.6, '#8d8d8d', 0.021);

  // ---- stages, tables, help desk
  const wood = mat('#b98a56', { roughness: 0.7 }), stageMat = mat('#e9bd7c');
  const st = D.STAGE, stw = X(st[2]) - X(st[0]), std = Z(st[3]) - Z(st[1]);
  box(venue, X(st[0]) + stw / 2, Z(st[1]) + std / 2, 0, stw, 4 * FT, std, stageMat);
  box(venue, X(st[0]) + stw / 2, Z(st[3]) + 0.02, 0, stw, 4 * FT, 0.04, mat('#1d1b4b'));     // stage skirt
  rectCollider(ctx, X(st[0]), Z(st[1]), X(st[2]), Z(st[3]));
  for (let i = 0; i < 6; i++) {                                                              // steps at both ends
    [X(st[0]) - 0.75, X(st[2]) + 0.75].forEach((sx) => box(venue, sx, Z(st[3]) - 0.3 - i * 0.3, 0, 1.5, 4 * FT - (i + 1) * 0.174, 0.3, stageMat));
  }
  flatLabel(labels, 'Stage', '72′ × 18′ · 4 ft high', X(st[0]) + stw / 2, Z(st[1]) + std / 2 + 0.9, 12, 2.2, 0, { y: 4 * FT + 0.03 });
  const is = D.INTRO_STAGE, isw = X(is[2]) - X(is[0]), isd = Z(is[3]) - Z(is[1]);
  box(venue, X(is[0]) + isw / 2, Z(is[1]) + isd / 2, 0, isw, 0.45, isd, stageMat);
  rectCollider(ctx, X(is[0]), Z(is[1]), X(is[2]), Z(is[3]));
  flatLabel(labels, 'Stage 29′ × 8′', '', X(is[0]) + isw / 2, Z(is[1]) + isd / 2, 5, 1.2, 0, { y: 0.48 });
  const hd = D.HELPDESK;
  box(venue, (X(hd[0]) + X(hd[2])) / 2, (Z(hd[1]) + Z(hd[3])) / 2, 0, X(hd[2]) - X(hd[0]), 1.05, Z(hd[3]) - Z(hd[1]), mat('#1d1b4b'));
  rectCollider(ctx, X(hd[0]), Z(hd[1]), X(hd[2]), Z(hd[3]));
  {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.42), new THREE.MeshBasicMaterial({ map: signTexture('Help Desk', { w: 512, h: 100 }) }));
    s.position.set((X(hd[0]) + X(hd[2])) / 2, 0.6, Z(hd[3]) + 0.01); venue.add(s);
  }
  // RTD table (U shape, open to the south) and multipurpose table (U shape, open to the west)
  const rt = D.RTD_TABLE, arm = 3.6 * K;
  const tbl = (x0, y0, x1, y1) => box(venue, (X(x0) + X(x1)) / 2, (Z(y0) + Z(y1)) / 2, 0.68, X(x1) - X(x0), 0.07, Z(y1) - Z(y0), wood);
  tbl(rt[0], rt[1], rt[0] + 3.6, rt[3]); tbl(rt[2] - 3.6, rt[1], rt[2], rt[3]); tbl(rt[0], rt[1], rt[2], rt[1] + 3.6);
  const mp = D.MP_TABLE;
  tbl(mp[0], mp[1], mp[2], mp[1] + 3.6); tbl(mp[0], mp[3] - 3.6, mp[2], mp[3]); tbl(mp[2] - 3.6, mp[1], mp[2], mp[3]);
  void arm;

  // ---- chairs (positions taken from the PDF)
  const seat = new THREE.BoxGeometry(0.44, 0.46, 0.44); seat.translate(0, 0.23, 0);
  const back = new THREE.BoxGeometry(0.44, 0.48, 0.06); back.translate(0, 0.70, 0.19);
  const chairGeo = BufferGeometryUtils.mergeBufferGeometries([seat, back]);
  const list = [];   // x, z, yaw (0 = facing north / up the plan), colour
  const push = (arr, yaw, color) => arr.forEach(([px, py]) => list.push([X(px), Z(py), yaw, color]));
  push(chairData.sabha, 0, '#f6f3ee');
  push(chairData.rtd, 0, '#f6f3ee');
  push(chairData.intro, 0, '#f6f3ee');
  push(chairData.multi, Math.PI / 2, '#f6f3ee');          // facing east, toward the table
  for (let i = 0; i < 6; i++) {                             // seats at the RTD table
    const py = rt[1] + 9 + i * 5.6;
    list.push([X(rt[0] - 3.4), Z(py), Math.PI / 2, '#c9985f']); list.push([X(rt[2] + 3.4), Z(py), -Math.PI / 2, '#c9985f']);
  }
  list.push([X((rt[0] + rt[2]) / 2), Z(rt[1] - 3.6), Math.PI, '#c9985f']);
  for (let i = 0; i < 6; i++) {                             // seats at the multipurpose table
    const px = mp[0] + 4 + i * 5.6;
    list.push([X(px), Z(mp[1] - 3.2), Math.PI, '#c9985f']); list.push([X(px), Z(mp[3] + 3.2), 0, '#c9985f']);
  }
  [0, 1, 2].forEach((i) => list.push([X(mp[2] + 3.2), Z(mp[1] + 5 + i * 5.4), -Math.PI / 2, '#c9985f']));
  // podcast rooms: a small table, two host chairs and four guests
  [[367.7, 683.2], [367.7, 720.3]].forEach(([px, py]) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 20), wood); t.position.set(X(px), 0.7, Z(py)); t.castShadow = true; venue.add(t);
    box(venue, X(px), Z(py), 0, 0.12, 0.7, 0.12, wood);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      list.push([X(px) + Math.sin(a) * 1.15, Z(py) - Math.cos(a) * 1.15, a + Math.PI, '#c9985f']);
    }
  });
  const inst = new THREE.InstancedMesh(chairGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), list.length);
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  list.forEach(([x, z, yaw, color], i) => {
    q.setFromAxisAngle(up, -yaw);
    m4.compose(new THREE.Vector3(x, 0, z), q, one);
    inst.setMatrixAt(i, m4); inst.setColorAt(i, c.set(color).convertSRGBToLinear());
  });
  inst.castShadow = true; inst.receiveShadow = true;
  chairs.add(inst);

  // ---- showcases 1–7
  const scFloor = mat('#f6a47c'), scWall = mat('#d9694a'), scDark = mat('#1b1a2e'), passMat = mat('#cfc7b6');
  const screenMat = new THREE.MeshStandardMaterial({ color: '#0d1b3a', emissive: '#2b5fd9', emissiveIntensity: 0.55, roughness: 0.4 });
  D.SHOWCASES.forEach(([n, b1, b2, f1, f2, pass]) => {
    polyMesh(venue, [b1, b2, f2, f1], 0, 0.13, scFloor);
    floorRect(venue, pass[0], pass[1], pass[2], pass[3], '#cfc7b6', 0.016);
    void passMat;
    const h = 4.7;
    [[b1, b2], [b1, f1], [b2, f2]].forEach(([p, r]) => wallSeg(X(p[0]), Z(p[1]), X(r[0]), Z(r[1]), h, 0.16, scWall));
    // header across the open front, with the showcase number on both faces
    const fx = (X(f1[0]) + X(f2[0])) / 2, fz = (Z(f1[1]) + Z(f2[1])) / 2, len = Math.hypot(X(f2[0]) - X(f1[0]), Z(f2[1]) - Z(f1[1]));
    const rotY = -Math.atan2(Z(f2[1]) - Z(f1[1]), X(f2[0]) - X(f1[0]));
    const face = new THREE.MeshBasicMaterial({ map: signTexture('SHOWCASE ' + n, { w: 1024, h: 64, bg: '#1d1b4b', sub: '' }) });
    const header = new THREE.Mesh(new THREE.BoxGeometry(len, 0.75, 0.2), [scDark, scDark, scDark, scDark, face, face]);
    header.position.set(fx, h - 0.375, fz); header.rotation.y = rotY; header.castShadow = true; venue.add(header);
    // a screen on the back wall as a stand-in for the exhibit
    const bx = (X(b1[0]) + X(b2[0])) / 2, bz = (Z(b1[1]) + Z(b2[1])) / 2;
    const nx = fx - bx, nz = fz - bz, nl = Math.hypot(nx, nz);
    const scrFace = new THREE.MeshBasicMaterial({ map: signTexture('Showcase ' + n, { w: 640, h: 352, bg: '#10244f', sub: 'Exhibit screen (placeholder)', accent: '#e8891a' }) });
    const scr = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.3, 0.08), [screenMat, screenMat, screenMat, screenMat, scrFace, scrFace]);
    scr.position.set(bx + (nx / nl) * 0.16, 2.2, bz + (nz / nl) * 0.16);
    scr.rotation.y = -Math.atan2(Z(b2[1]) - Z(b1[1]), X(b2[0]) - X(b1[0]));
    venue.add(scr);
    const vertical = Math.abs(f1[0] - f2[0]) < 1;
    flatLabel(labels, 'Showcase ' + n, '40′ × 10′', bx + (nx / nl) * 1.55, bz + (nz / nl) * 1.55, 7.5, 2.3, vertical, { y: 0.16 });
    flatLabel(labels, 'Viewing passage 10′', '', (X(pass[0]) + X(pass[2])) / 2, (Z(pass[1]) + Z(pass[3])) / 2, 8, 1.0, vertical, { color: '#6a6455', y: 0.05 });
  });

  // ---- Central Vistara: plinth, pedestal and a globe
  polyMesh(venue, D.VISTARA_OUT, 0, 0.1, mat('#d8c48e'));
  polyMesh(venue, D.VISTARA_IN, 0.1, 2.5, mat('#1d1b4b'));
  const cx = X(D.VISTARA_C[0]), cz = Z(D.VISTARA_C[1]);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 20), new THREE.MeshStandardMaterial({ color: '#e8b04a', emissive: '#c77d12', emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.35 }));
  globe.position.set(cx, 3.75, cz); globe.castShadow = true; venue.add(globe);
  [0.4, -0.5].forEach((tilt, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25 + i * 0.12, 0.025, 8, 60), mat('#f3e3b0', { metalness: 0.6, roughness: 0.3 }));
    ring.position.copy(globe.position); ring.rotation.set(Math.PI / 2 + tilt, tilt * 0.6, 0); venue.add(ring);
  });
  flatLabel(labels, 'Central Vistara', '31′ × 31′', X(510.6), Z(906.6), 5.2, 1.3, 0, { y: 0.13 });

  buildBridge(ctx, venue);
  return venue;
}

function rectCollider(ctx, x0, z0, x1, z1) {
  [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].forEach(([a, b, c, d]) => ctx.colliders.push({ x1: a, z1: b, x2: c, z2: d, r: 0.03 }));
}

// ---------------------------------------------------------------- ramp, bridge, steps, cave
export function rampPoints() {
  const pts = D.RAMP.map(([px, py]) => ({ x: X(px), z: Z(py) }));
  let total = 0; const cum = [0];
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); cum.push(total); }
  pts.forEach((p, i) => { p.h = (cum[i] / total) * D.H_BRIDGE; });
  return pts;
}

function ribbon(parent, pts, width, deckMat, edgeMat) {
  // left/right edge points with mitred corners
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    const dirs = [];
    if (i > 0) dirs.push(norm(p.x - a.x, p.z - a.z));
    if (i < pts.length - 1) dirs.push(norm(b.x - p.x, b.z - p.z));
    const n1 = [dirs[0][1], -dirs[0][0]], n2 = dirs.length > 1 ? [dirs[1][1], -dirs[1][0]] : n1;
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const s = Math.min((width / 2) / Math.max(mx * n1[0] + mz * n1[1], 0.4), width * 1.2);
    L.push({ x: p.x + mx * s, z: p.z + mz * s, h: p.h }); R.push({ x: p.x - mx * s, z: p.z - mz * s, h: p.h });
  });
  const pos = [], edge = [];
  const quad = (arr, a, b, c, d) => arr.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z);
  const T = 0.16;
  for (let i = 0; i < pts.length - 1; i++) {
    const v = (p, dy) => ({ x: p.x, y: p.h + dy, z: p.z });
    quad(pos, v(L[i], 0), v(R[i], 0), v(R[i + 1], 0), v(L[i + 1], 0));
    quad(pos, v(L[i], -T), v(L[i + 1], -T), v(R[i + 1], -T), v(R[i], -T));
    quad(edge, v(L[i], 0.02), v(L[i + 1], 0.02), v(L[i + 1], -T), v(L[i], -T));
    quad(edge, v(R[i], 0.02), v(R[i], -T), v(R[i + 1], -T), v(R[i + 1], 0.02));
  }
  const mk = (arr, material) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true; parent.add(m);
  };
  mk(pos, deckMat); mk(edge, edgeMat);
  return { L, R };
}
const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

function railing(parent, line, railMat, glassMat) {
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1];
    const A = new THREE.Vector3(a.x, a.h + 1.05, a.z), B = new THREE.Vector3(b.x, b.h + 1.05, b.z);
    const len = A.distanceTo(B); if (len < 0.05) continue;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.06), railMat);
    rail.position.copy(A).add(B).multiplyScalar(0.5);
    rail.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize());
    parent.add(rail);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.h + 0.08, a.z, b.x, b.h + 0.08, b.z, b.x, b.h + 1.02, b.z, a.x, a.h + 0.08, a.z, b.x, b.h + 1.02, b.z, a.x, a.h + 1.02, a.z], 3));
    g.computeVertexNormals();
    parent.add(new THREE.Mesh(g, glassMat));
    const n = Math.max(1, Math.round(len / 1.5));
    for (let k = 0; k <= n; k++) {
      const t = k / n, post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), railMat);
      post.position.set(a.x + (b.x - a.x) * t, a.h + (b.h - a.h) * t + 0.525, a.z + (b.z - a.z) * t);
      parent.add(post);
    }
  }
}

function buildBridge(ctx, venue) {
  const deckMat = mat('#8a5a34', { roughness: 0.75 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: '#f0a530', emissive: '#e8891a', emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const railMat = mat('#2a2947', { metalness: 0.5, roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#bfe3f2', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const postMat = mat('#4b4b57', { metalness: 0.4, roughness: 0.5 });
  const HB = D.H_BRIDGE, RW = 1.6, BW = 8 * FT;

  const ramp = rampPoints();
  const r = ribbon(venue, ramp, RW, deckMat, edgeMat);
  railing(venue, r.L, railMat, glassMat); railing(venue, r.R, railMat, glassMat);
  const bridge = D.BRIDGE.map(([px, py]) => ({ x: X(px), z: Z(py), h: HB }));
  const b = ribbon(venue, bridge, BW, deckMat, edgeMat);
  // leave the bridge's east end open where the ramp arrives; rail both sides
  railing(venue, b.L, railMat, glassMat); railing(venue, b.R, railMat, glassMat);
  // landing where ramp meets bridge
  const top = ramp[ramp.length - 1];
  box(venue, top.x + 0.5, top.z - 0.2, HB - 0.16, 2.6, 0.17, 2.9, deckMat);

  // steps down into Dhruv Khel
  const s0 = D.STAIRS[0], s1 = D.STAIRS[1], run = X(s0[0]) - X(s1[0]), N = 14;
  for (let i = 0; i < N; i++) {
    const h = HB * (1 - (i + 1) / N) + HB / N;
    box(venue, X(s0[0]) - (i + 0.5) * (run / N), Z(s0[1]), 0, run / N + 0.01, h, BW, i % 2 ? mat('#94633b') : deckMat);
  }
  [-1, 1].forEach((side) => railing(venue, [{ x: X(s0[0]), z: Z(s0[1]) + side * (BW / 2 - 0.03), h: HB }, { x: X(s1[0]), z: Z(s1[1]) + side * (BW / 2 - 0.03), h: 0 }], railMat, glassMat));
  rectCollider(ctx, X(s1[0]) + 0.4, Z(s0[1]) - BW / 2 - 0.02, X(s0[0]), Z(s0[1]) - BW / 2);     // stair side walls
  rectCollider(ctx, X(s1[0]) + 0.4, Z(s0[1]) + BW / 2, X(s0[0]), Z(s0[1]) + BW / 2 + 0.02);
  ctx.colliders.push({ x1: X(s0[0]) + 0.45, z1: Z(s0[1]) - BW / 2, x2: X(s0[0]) + 0.45, z2: Z(s0[1]) + BW / 2, r: 0.05, low: true });   // no walking into the steps from under the bridge

  // supports
  const post = (x, z, h) => { if (h < 0.5) return; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h - 0.16, 10), postMat); p.position.set(x, (h - 0.16) / 2, z); p.castShadow = true; venue.add(p); };
  [r, b].forEach((rb) => { rb.L.forEach((p) => post(p.x, p.z, p.h)); rb.R.forEach((p) => post(p.x, p.z, p.h)); });
  [447, 473, 499, 514].forEach((px) => { post(X(px), Z(898.2) - BW / 2 + 0.1, HB); post(X(px), Z(898.2) + BW / 2 - 0.1, HB); });
  [858, 869].forEach((py) => { post(X(431.9) - BW / 2 + 0.1, Z(py), HB); post(X(431.9) + BW / 2 - 0.1, Z(py), HB); });

  // walkable surfaces
  const seg = (a, c, w) => ctx.decks.push({ ax: a.x, az: a.z, ah: a.h, bx: c.x, bz: c.z, bh: c.h, w });
  for (let i = 0; i < ramp.length - 1; i++) seg(ramp[i], ramp[i + 1], RW);
  for (let i = 0; i < bridge.length - 1; i++) seg(bridge[i], bridge[i + 1], BW);
  seg({ x: top.x + 1.6, z: top.z - 0.2, h: HB }, { x: top.x - 0.6, z: top.z - 0.2, h: HB }, 2.8);
  seg({ x: X(s0[0]), z: Z(s0[1]), h: HB }, { x: X(s1[0]), z: Z(s1[1]), h: 0 }, BW);

  // ---- the cave: rock walls under the bridge, open where the visitor path goes through
  const rock = new THREE.IcosahedronGeometry(1, 0);
  const rockMats = ['#7b6f62', '#8a7d6d', '#6d6257', '#94866f'].map((c) => mat(c, { roughness: 1, flatShading: true }));
  const rnd = rng(7);
  const rockWall = (x1, z1, x2, z2, top) => {
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.round(len / 0.55));
    for (let i = 0; i <= n; i++) {
      for (let y = 0.3; y < top - 0.35; y += 0.6) {
        const t = i / n, m = new THREE.Mesh(rock, rockMats[Math.floor(rnd() * 4)]);
        const s = 0.42 + rnd() * 0.28, yy = y + (rnd() - 0.5) * 0.2;
        m.scale.set(s * (0.9 + rnd() * 0.5), Math.min(s * (0.8 + rnd() * 0.4), top - 0.04 - yy), s * (0.9 + rnd() * 0.5));
        m.position.set(x1 + (x2 - x1) * t + (rnd() - 0.5) * 0.25, yy, z1 + (z2 - z1) * t + (rnd() - 0.5) * 0.25);
        m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
        m.castShadow = true; m.receiveShadow = true;
        venue.add(m);
      }
    }
    ctx.colliders.push({ x1, z1, x2, z2, r: 0.4, low: true });
  };
  const zN = Z(898.2) - BW / 2 - 0.1, zS = Z(898.2) + BW / 2 + 0.1, rockTop = HB - 0.1;
  rockWall(X(450), zN, X(478), zN, rockTop);        // north side, gap for the ramp
  rockWall(X(472), zS, X(497), zS, rockTop);       // south side, gap for the entry
  rockWall(X(449.5), zN, X(449.5), zS - 0.9, rockTop); rockWall(X(497), zN + 1.2, X(497), zS, rockTop);
  // rock gate where visitors enter the exhibition under the bridge's north leg
  const xa = X(431.9) - BW / 2, xb = X(431.9) + BW / 2;
  rockWall(xa, Z(872.4), xb, Z(872.4), rockTop); rockWall(xa, Z(892.2), xb, Z(892.2), rockTop);
  // warm light inside the cave
  [[X(461), Z(898.5)], [X(480), Z(898.5)], [X(431.9), Z(882.2)]].forEach(([lx, lz]) => {
    const l = new THREE.PointLight('#ffb35a', 0.9, 7, 2); l.position.set(lx, 1.9, lz); venue.add(l);
  });
  void labelTexture;
}
