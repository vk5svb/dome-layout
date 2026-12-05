// Final model: the Sweet Home 3D project "VK 5.0 Layout 3D" as printed on "VK 5.0 Final Layout" (5 Dec 2026).
// Geometry is the layout's own 3D file. Names, branding walls W1 to W15 and the visitor journey are carried over
// from the earlier models and re-fitted to this layout.
// Plan coordinates are metres: x runs left to right and z top to bottom, exactly as on the PDF.
import { THREE, mat, box, flatLabel, signTexture, canvasTexture, FONT, DISPLAY } from '../util.js';
import { brandWalls } from '../panels.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const FT = 0.3048, same = (v) => v;
const W = 155.15, DEP = 52.72;
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a';

let glbScene = null;
export function loadGlb(buffer) {
  return new Promise((resolve, reject) => new GLTFLoader().parse(buffer, '', (g) => { glbScene = g.scene; resolve(); }, reject));
}

// ---------------------------------------------------------------- areas (name, size, rectangle x0,z0,x1,z1)
const R = 'Rooms and halls', E = 'Exhibition', C = 'Corridors and open zones';
const A = (name, sub, r, group, o = {}) => Object.assign({ name, sub, r, group, h: 3.4 }, o);
const VISTARA = [[31.04, 33.73], [34.31, 31.06], [38.42, 32.03], [40.28, 35.92], [38.48, 39.79], [34.38, 40.74], [31.07, 38.04]];
export const AREAS = [
  A('Registration Area', '24 × 62 ft · six counters with two seats each, behind queue rails', [12.12, 5.34, 19.37, 22.94], R, { c: '#32c1ff', at: [17.95, 11.2], w: 9, rot: 1 }),
  A('Office and First Aid', '18 × 40 ft · printed “Office & First AID”', [19.4, 5.34, 31.57, 10.83], R, { c: '#bcc6ff' }),
  A('Inventory Room', '18 × 20 ft · entered through the Office', [31.63, 5.34, 37.68, 10.8], R, { c: '#ff5c51', light: 1 }),
  A('Media Room', '18 × 34 ft', [37.72, 5.37, 48.04, 10.8], R, { c: '#9affac' }),
  A('Nyay Setu', '18 × 40 ft on the plan · drawn about 30 × 42 ft', [48.12, 5.39, 57.2, 18.1], R, { c: '#bcc6ff', at: [52.66, 11.2], w: 7.6 }),
  A('Media Byte Lounge', '18 × 40 ft · eight byte spots, 4 × 4 ft', [57.26, 5.34, 62.75, 18.08], R, { c: '#9affac', at: [60.1, 11.7], w: 9, rot: 1, y: 0.24 }),
  A('Introduction Area', '35 × 60 ft on the plan · drawn about 40 × 60 ft · low platform 10 × 28 ft', [19.39, 10.76, 37.59, 22.84], R, { c: '#9affac', at: [26.8, 16.8], w: 11 }),
  A('Dhruv Khel', '35 × 38 ft · entered from the exhibition', [37.71, 10.97, 48.05, 22.81], R, { c: '#bcc6ff', at: [42.9, 17.4], w: 8 }),
  A('Podcast Room 1', '18 × 24 ft', [67.23, 1.09, 74.55, 6.58], R, { c: '#bcc6ff' }),
  A('Podcast Room 2', '18 × 24 ft', [74.51, 1.09, 81.83, 6.58], R, { c: '#bcc6ff' }),
  A('Shoe Stall (12 × 8 ft)', '12 × 8 ft · beside the RTD entry', [79.7, 6.71, 82.36, 10.45], R, { c: '#ff531d', label: 'Shoe Stall', light: 1, at: [81.3, 8.6], w: 3.3, rot: 1, y: 0.24 }),
  A('Shoe Stall (12 × 36 ft)', '12 × 36 ft · counter tables on three sides · at the back of the Main Sabha', [71.62, 18.39, 82.31, 22.07], R, { c: '#ff531d', label: 'Shoe Stall', light: 1, at: [77, 20], w: 6, y: 0.24 }),
  A('RTD – Round Table Deliberation', 'Saheb ji Session Hall · 90 × 40 × 14 ft · U-shaped table, 24 chairs and one throne seat', [82.48, 1.09, 109.57, 13.1], R, { c: '#ffdfa9', pen: true, at: [92.3, 7.1], w: 15, h: 5.1, y: 0.2 }),
  A('Sahab Ji Khand', '30 × 40 ft', [109.81, 1.12, 118.91, 12.89], R, { c: '#ffdfa9' }),
  A('VIP Lounge and dining', '40 × 40 ft', [118.97, 1.12, 131.11, 12.89], R, { c: '#7f7fff' }),
  A('Store Room', '12 × 40 ft', [131.51, 1.12, 135.15, 12.59], R, { c: '#ff6123', light: 1 }),
  A('Public Washroom', '', [135.23, 1.23, 154.35, 12.25], R, { c: '#f1f1f1' }),
  A('GG Khand', '20 × 40 ft', [88.47, 17.23, 100.46, 23.27], R, { c: '#ffdfa9' }),
  A('Sadhu ji Khand', '20 × 30 ft', [100.48, 17.23, 109.58, 23.27], R, { c: '#ffad2c' }),
  A('Sadhvi ji Khand', '20 × 30 ft', [109.55, 17.23, 118.57, 23.27], R, { c: '#ffad2c' }),
  A('Sadhvi ji wada', '15 × 23 ft on the plan · drawn about 20 × 14 ft', [118.87, 18.68, 124.91, 23.0], R, { c: '#7f7fff' }),
  A('Sadhu ji wada', '10 × 20 ft', [128.27, 17.46, 134.34, 20.48], R, { c: '#7f7fff' }),
  A('Main Sabha Khand', 'About 141 × 93 ft in front of the stage · no seating drawn on this layout', [69.4, 23.5, 112.3, 51.9], R, { c: '#8f9097', pen: true, light: 1, at: [90.5, 38.7], w: 24, h: 5.4 }),
  A('Stage', '20 × 60 × 4 ft · faces west', [112.34, 29.54, 118.44, 47.83], R, { c: '#ffce8e', h: 5.4, y: 1.27 }),
  A('Tunnel', '50 × 10 × 10 ft · between the Main Sabha Khand and the Mountain Area', [103.26, 23.35, 118.5, 26.4], R, { c: '#d2bdae', at: [110.9, 24.87], w: 8.5, y: 3.16 }),
  A('Mountain Area', 'About 92 × 94 ft behind the stage · pale-blue mountain about 26 ft high and six grey rock mountains', [118.5, 23.3, 146.5, 51.9], R, { c: '#e6e3da', at: [142.3, 39.5], w: 12, rot: 1 }),
  A('Multipurpose Room', '25 × 80 ft · now at the east end, beside the Mountain Area', [146.59, 25.07, 154.21, 49.95], R, { c: '#ffdfa9', pen: true }),
  A('VK Exhibition', 'Exhibition Arena · 200 × 80 × 16 ft · 7 showcases around the Central Vistara', [9.2, 22.85, 68.95, 49.05], E, { c: '#8f9097', pen: true, light: 1, at: [53, 36.3], w: 17, h: 5.2 }),
  A('Showcase 1', '40 × 20 ft · top row, middle · first on the visitor route', [41.55, 24.1, 53.82, 30.26], E, { c: '#ffa582', h: 5, at: [47.7, 28.7], w: 8, y: 0.16 }),
  A('Showcase 2', '40 × 20 ft · top row, right · LED Screen 16 × 9 ft and two Rachna panels, 15 × 14 ft', [55.33, 24.17, 67.61, 30.34], E, { c: '#ffa582', h: 5, at: [61.5, 27.6], w: 7, y: 0.16 }),
  A('Showcase 3', '40 × 20 ft · bottom row, right', [55.38, 42.65, 67.66, 48.81], E, { c: '#ffa582', h: 5, at: [61.5, 44.2], w: 9, y: 0.16 }),
  A('Showcase 4', '40 × 20 ft · bottom row, middle', [40.17, 42.36, 52.45, 48.52], E, { c: '#ffa582', h: 5, at: [46.3, 43.9], w: 9, y: 0.16 }),
  A('Showcase 5', '40 × 20 ft · bottom row, left', [18.9, 42.08, 31.17, 48.25], E, { c: '#ffa582', h: 5, at: [25, 43.6], w: 9, y: 0.16 }),
  A('Showcase 6', '40 × 20 ft · west side', [9.86, 29.73, 16.02, 42.01], E, { c: '#ffa582', h: 5, at: [14.5, 35.85], w: 8, rot: 1, y: 0.16 }),
  A('Showcase 7', '40 × 20 ft · top row, left · last before the Central Vistara', [18.84, 23.88, 31.12, 30.04], E, { c: '#ffa582', h: 5, at: [25, 28.5], w: 8, y: 0.16 }),
  A('Central Vistara', '31 × 31 ft · seven-sided, walled 12 ft high, open on its north side · printed “Center Vistara”', [30.95, 31.0, 40.3, 40.78], E, { c: '#ffa582', h: 5, at: [35.4, 39.3], w: 3.5, y: 0.14, poly: VISTARA }),
  A('Main Entrance', '50 ft wide · open west side · red carpet', [-14, 23.62, 9.1, 38.77], C, { h: 6, at: [1.8, 31.8], w: 10, rot: 1, y: 0.24, light: 1 }),
  A('Entry corridor, west (8 ft)', 'Between the entrance wall W6 and the queue rail', [4.6, 3.9, 7.35, 25.9], C, { c: '#ffffa6', h: 5, noLabel: 1 }),
  A('Entry corridor, north (8 ft)', 'Along the north wall W3 · 200 ft · railed off from the Registration queue for its first 64 ft', [4.6, 0.9, 65.9, 3.85], C, { c: '#ffffa6', h: 5, at: [40, 2.6], w: 9, label: '8 ft corridor', sub0: 1 }),
  A('Registration queue zone', 'About 15 ft wide · between the queue rail and the counters', [7.4, 3.9, 12.1, 23.5], C, { h: 5, noLabel: 1 }),
  A('Corridor to the Podcast Rooms and RTD', '8 ft wide', [64.66, 1.43, 82.43, 13.02], C, { c: '#ffffa6', noLabel: 1 }),
  A('Central corridor (13′6″)', 'Between the RTD block and the Khands', [79.55, 13.03, 135.41, 17.15], C, { c: '#ffffa6', at: [107, 15.1], w: 10, label: '13′6″ corridor', sub0: 1 }),
  A('Red carpet, west side (11 ft)', 'From the Main Entrance to the south corridor', [4.34, 38.72, 7.7, 51.68], C, { c: '#f52e37', h: 5, noLabel: 1 }),
  A('Red carpet, south corridor (10 ft)', 'Between the outside wall W1 and the exhibition wall W2 · 203 ft, from the entrance side to the Main Sabha Khand', [7.13, 49.01, 69.08, 52.0], C, { c: '#f52e37', h: 5, noLabel: 1 }),
];

// name signs over doors: text, x, z, 1 = door in a wall that runs top-to-bottom on the plan, sign width in metres (default 1.9)
const DOORS = [
  ['Introduction Area', 19.52, 17.07, 1, 3.1], ['VK Exhibition', 35.47, 23.05, 0, 2.6], ['Dhruv Khel', 40.07, 23.0, 0, 2.95], ['Nyay Setu', 48.03, 12.34, 1, 2.8],
  ['Media Byte Lounge', 57.2, 7.8, 1, 4.4], ['Media Byte Lounge', 62.7, 16.6, 1, 2.8], ['Media Room', 43.36, 5.42, 0, 2.2], ['Office and First Aid', 20.55, 5.4, 0], ['Inventory Room', 31.6, 9.75, 1],
  ['Podcast Room 1', 71.23, 6.52, 0], ['Podcast Room 2', 78.51, 6.52, 0], ['RTD · Entry', 82.46, 11.7, 1, 2.3],
  ['Sahab Ji Khand', 114.78, 12.78, 0], ['VIP Lounge', 125.6, 12.78, 0, 2.6], ['Store Room', 133.5, 12.49, 0], ['Public Washroom', 145.67, 12.15, 0, 4.1],
  ['GG Khand', 93.91, 17.28, 0, 2.58], ['Sadhu ji Khand', 104.6, 17.28, 0], ['Sadhvi ji Khand', 113.76, 17.28, 0], ['Sadhu ji wada', 131.03, 17.49, 0],
  ['Multipurpose Room', 146.59, 26.7, 1, 2.6], ['Tunnel', 103.24, 24.87, 1, 2.9], ['Tunnel', 118.52, 24.87, 1, 2.9],
];

export const TAGS = [
  ['Main Sabha Khand', [90.5, 38.7], 1], ['VK Exhibition', [53, 36.3], 1], ['RTD – Round Table Deliberation', [96, 7.1], 1], ['Multipurpose Room', [150.4, 37.5], 1],
  ['Registration Area', [15.8, 14]], ['Introduction Area', [28.5, 17.2]], ['Dhruv Khel', [43, 17]], ['Nyay Setu', [52.7, 11.5]], ['Stage', [115.4, 38.7]],
  ['Central Vistara', [35.6, 35.9]], ['Mountain Area', [133, 37.5]], ['VIP Lounge and dining', [125, 7]], ['Khands', [104, 20.2]], ['Main Entrance', [0.5, 31]],
  ['Tunnel', [110.9, 24.9]], ['Shoe Stall', [77, 20.2]],
];

// ---------------------------------------------------------------- venue
function hull(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = [];
  for (const p of P) { while (L.length >= 2 && cr(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (U.length >= 2 && cr(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); }
  L.pop(); U.pop(); return L.concat(U);
}
const NO_COLLIDE = /^Curtains/;                                   // the curtain door between Registration and the Introduction Area
const SEAT = /^(Dunlop|Table_with_frill|17078|Rec_Table)/;        // chairs, tables and the throne seat: shown or hidden by the Seating tick box

// yellow diagonal hatch for the blocks the plan draws hatched; drawn in metres so every face matches
function hatchBlock(parent, x0, z0, x1, z1, y0, y1, material) {
  const sx = x1 - x0, sy = y1 - y0, sz = z1 - z0, geo = new THREE.BoxGeometry(sx, sy, sz), uv = geo.attributes.uv;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  const m = new THREE.Mesh(geo, material); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; parent.add(m);
  return m;
}

function buildVenue(ctx) {
  const { scene } = ctx;
  ctx.size = { W, D: DEP };
  const venue = new THREE.Group(); scene.add(venue);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 700), mat('#c9c6b8'));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, -0.06, DEP / 2); ground.receiveShadow = true; venue.add(ground);
  // the layout file has no floor east of the stage; a pale floor keeps the hall in one piece
  const east = new THREE.Mesh(new THREE.PlaneGeometry(154.25 - 118.48, 51.95 - 0.2), mat('#e6e3da'));
  east.rotation.x = -Math.PI / 2; east.position.set((154.25 + 118.48) / 2, -0.01, (51.95 + 0.2) / 2); east.receiveShadow = true; venue.add(east);

  const hatchTex = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#fbfbe6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9cf3a'; c.lineWidth = 15; c.lineCap = 'square';
    for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 - 10, h + 10); c.lineTo(i * 64 + h + 10, -10); c.stroke(); }
  });
  hatchTex.wrapS = hatchTex.wrapT = THREE.RepeatWrapping; hatchTex.repeat.set(1 / 1.4, 1 / 1.4);
  const hatchMat = new THREE.MeshStandardMaterial({ map: hatchTex, roughness: 0.92 });

  venue.add(glbScene); venue.updateMatrixWorld(true);
  const root = glbScene.children[0], lit = new Map(), v = new THREE.Vector3(), furniture = [];
  root.children.slice().forEach((node) => {
    const kind = node.userData.kind, pts = []; let y0 = Infinity, y1 = -Infinity, hatched = false;
    node.traverse((m) => {
      if (!m.isMesh) return;
      const src = m.material;
      if (src.name === 'hatch') hatched = true;
      if (!lit.has(src)) { const s = new THREE.MeshStandardMaterial({ color: src.color.clone(), map: src.map || null, transparent: src.transparent, opacity: src.opacity, side: THREE.DoubleSide, roughness: 0.92 }); s.userData.linear = true; lit.set(src, s); }   // colours in the layout file are already linear
      m.material = lit.get(src); m.receiveShadow = true;
      if (NO_COLLIDE.test(node.name)) { m.material = m.material.clone(); m.material.userData.linear = true; m.material.transparent = true; m.material.opacity = 0.45; m.material.depthWrite = false; }   // curtain door: walk through it
      const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 400));
      for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); pts.push([v.x, v.z]); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    });
    if (!pts.length) return;
    const tall = y1 - Math.max(y0, 0) > 0.25, seat = SEAT.test(node.name);
    node.traverse((m) => { if (m.isMesh) m.castShadow = tall && kind !== 'floor'; });
    if (seat) furniture.push(node);
    const h = hull(pts);
    if (hatched) {
      const xs = h.map((p) => p[0]), zs = h.map((p) => p[1]);
      node.visible = false; hatchBlock(venue, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), Math.max(y0, 0), y1, hatchMat).name = node.name;
    }
    if ((kind === 'wall' || kind === 'piece') && y1 >= 0.7 && y0 < 1.5 && !NO_COLLIDE.test(node.name)) {
      h.forEach((p, i) => { const q = h[(i + 1) % h.length]; ctx.colliders.push({ x1: p[0], z1: p[1], x2: q[0], z2: q[1], r: 0.02, top: y1, seat }); });
    }
  });
  furniture.forEach((n) => ctx.groups.chairs.attach(n));
  [[-25, -15, 180, -15], [-25, 70, 180, 70], [-25, -15, -25, 70], [180, -15, 180, 70]].forEach(([x1, z1, x2, z2]) => ctx.colliders.push({ x1, z1, x2, z2, r: 0.05 }));

  // names on the floor
  const labels = ctx.groups.labels;
  AREAS.forEach((a) => {
    if (a.noLabel) return;
    const [x0, z0, x1, z1] = a.r, w = x1 - x0, d = z1 - z0, rot = a.rot !== undefined ? !!a.rot : (!a.at && d > w * 1.25);
    const cx = a.at ? a.at[0] : (x0 + x1) / 2, cz = a.at ? a.at[1] : (z0 + z1) / 2;
    flatLabel(labels, a.label || a.name, a.sub0 ? '' : a.sub.split(' · ')[0], cx, cz, a.w || (rot ? d : w) * 0.86, a.w ? 3.4 : (rot ? w : d) * 0.8, rot,
      { pen: !!a.pen, color: a.light ? '#ffffff' : '#1c1b3a', halo: a.light ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)', y: a.y || (a.group === R ? 0.14 : 0.07) });
  });

  // name signs over the doors
  const ink = mat(INK);
  DOORS.forEach(([text, x, z, vertical, width]) => {
    const sw = width || 1.9, face = new THREE.MeshBasicMaterial({ map: signTexture(text, { w: Math.round(512 * sw / 1.9), h: 112 }) });
    const s = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.42, 0.2), [ink, ink, ink, ink, face, face]);
    s.position.set(x, 2.72, z); if (vertical) s.rotation.y = Math.PI / 2; s.castShadow = true; venue.add(s);
  });
  return venue;
}

// ---------------------------------------------------------------- tour
const S = (n, sub, look) => ({ n, sub, look });
const TOUR = [
  { p: [-10, 31.8], stop: S('Main Entrance', '50 ft wide gate on the west side · red carpet · hero wall W5 ahead on the right', [9.2, 38]) },
  { p: [-6, 22.5], stop: S('W6 · Entrance wall, outside face', '44′ × 12′ welcome visual beside the gate', [4.3, 13.5]) },
  { p: [1, 27.2] }, { p: [6.05, 26.6] },
  { p: [6.05, 21], stop: S('W6 · Entrance wall, inside face', '75 ft wall along the 8 ft corridor · 3 panels, 20′ × 8′ · this railed corridor is the direct way to the rooms', [4.54, 11]) },
  { p: [6.05, 24.5] }, { p: [9.7, 24.3] },
  { p: [9.8, 14.1], stop: S('W4 · Registration front', 'Open front, 58 ft · header band 42′ × 3′ · six counters behind queue rails', [12.2, 14.1]) },
  { p: [10.6, 17.07] },
  { p: [13.5, 17.07], stop: S('Registration Area', '24 × 62 ft · six counters, two seats each · visitors pass between the counters', [15, 14.3]) },
  { p: [17.6, 17.07] }, { p: [20.8, 17.07] },
  { p: [26.5, 17.0], stop: S('Introduction Area', '35 × 60 ft on the plan · curtain door from Registration · low platform 10 × 28 ft', [35.7, 16.7]) },
  { p: [33.0, 21.9] }, { p: [35.47, 21.9] }, { p: [35.47, 23.6] },
  { p: [35.6, 24.7], stop: S('VK Exhibition · entry', 'Exhibition Arena · 200 × 80 × 16 ft · the 8 ft screen panel beside the door hides Showcase 7, the last one', [46, 30]) },
  { p: [37.2, 28.6] }, { p: [40.6, 31.2] },
  { p: [47.7, 31.8], stop: S('Showcase 1', '40 × 20 ft · top row, middle · first on the visitor route', [47.7, 27]) },
  { p: [61.5, 31.9], stop: S('Showcase 2', '40 × 20 ft · top row, right · LED Screen 16′ × 9′, two Rachna panels 15′ × 14′', [61.5, 26.5]) },
  { p: [61.5, 41.1], stop: S('Showcase 3', '40 × 20 ft · bottom row, right', [61.5, 46]) },
  { p: [46.3, 40.9], stop: S('Showcase 4', '40 × 20 ft · bottom row, middle', [46.3, 45.8]) },
  { p: [42.0, 41.7] }, { p: [33.5, 42.4] },
  { p: [25, 40.6], stop: S('Showcase 5', '40 × 20 ft · bottom row, left', [25, 45.5]) },
  { p: [18.6, 35.85], stop: S('Showcase 6', '40 × 20 ft · west side', [12, 35.85]) },
  { p: [25, 32.3], stop: S('Showcase 7', '40 × 20 ft · top row, left · last before the Central Vistara', [25, 27]) },
  { p: [31.2, 30.5] }, 
  { p: [36.3, 30.2], stop: S('Central Vistara', '31 × 31 ft · walled 12 ft high, entered from its north side · walk round the centre piece clockwise', [35.6, 36.2]) },
  { p: [36.3, 32.3] }, { p: [36.6, 33.3] }, { p: [38.0, 35.6] },
  { p: [36.0, 38.3] }, { p: [33.2, 36.2] }, { p: [35.0, 33.4] }, { p: [36.3, 32.2] }, { p: [37.6, 30.2] }, { p: [40.07, 25.0] }, { p: [40.07, 21.6] },
  { p: [42.5, 17.5], stop: S('Dhruv Khel', '35 × 38 ft · entered from the exhibition · door to Nyay Setu on the east side', [45.5, 12.3]) },
  { p: [46.3, 12.35] }, { p: [49.8, 12.35] },
  { p: [52.6, 13.5], stop: S('Nyay Setu', '18 × 40 ft on the plan · opens into the Media Byte Lounge', [52.6, 17.9]) },
  { p: [55.4, 7.8] }, { p: [58.9, 7.8] },
  { p: [60.1, 11.6], stop: S('Media Byte Lounge', '18 × 40 ft · eight byte spots, 4 × 4 ft · way out on the east side', [60.1, 5.5]) },
  { p: [60.4, 16.6] }, { p: [64.6, 16.6] },
  { p: [69.6, 20.2], stop: S('Shoe Stall', '12 × 36 ft · counter tables on three sides · at the back of the Main Sabha Khand', [77, 20.2]) },
  { p: [65.9, 14.2] }, { p: [65.9, 2.9] },
  { p: [51.5, 2.75], stop: S('W3 · North corridor wall', '200 ft wall along the 8 ft corridor · 11 panels, 16′ × 8′', [40, 0.9]) },
  { p: [43.4, 2.9], stop: S('Media Room', '18 × 34 ft · Inventory Room (18 × 20 ft) and Office and First Aid (18 × 40 ft) are next along this side', [43.4, 8]) },
  { p: [65.9, 2.8] }, { p: [65.9, 11.7] },
  { p: [71.23, 11.7], stop: S('W8 · Podcast Rooms wall', '48 ft wall · 17′ × 6′ panel between the doors, 9′ × 6′ panel at the west end, Shoe Stall band at the east end', [74.5, 6.6]) },
  { p: [71.23, 8.2], stop: S('Podcast Room 1', '18 × 24 ft · Podcast Room 2 is next door', [71.23, 3.5]) },
  { p: [71.23, 11.7] }, { p: [81.2, 11.7] }, { p: [84.4, 11.7] },
  { p: [89, 9.4], stop: S('RTD – Round Table Deliberation', 'Saheb ji Session Hall on the final layout · 90 × 40 × 14 ft · U-shaped table, 24 chairs', [104.5, 7.1]) },
  { p: [84.4, 11.7] }, { p: [81.0, 11.7] }, { p: [81.0, 15.1] },
  { p: [93.9, 15.2], stop: S('GG Khand · wall W12', '20 × 40 ft · W12: 12′ × 7′ and 15′ × 7′ panels beside the door', [93.9, 20.5]) },
  { p: [98.5, 15.2], stop: S('W9 · RTD wall', '89 ft wall on the central corridor · 5 panels, 15′ × 8′', [98.5, 13.1]) },
  { p: [104.6, 15.2], stop: S('Sadhu ji Khand · wall W13', '20 × 30 ft · W13 runs along both Khands: 4 panels, 7′ high', [104.6, 20.5]) },
  { p: [113.75, 15.2], stop: S('Sadhvi ji Khand', '20 × 30 ft · the Sadhvi ji wada is behind the hatched block to the east', [113.75, 20.5]) },
  { p: [114.8, 14.8], stop: S('Sahab Ji Khand · wall W10', '30 × 40 ft · W10: 11′ × 7′ and 9′ × 7′ panels beside the door', [114.8, 7]) },
  { p: [122.4, 15.0], stop: S('W14 · Service wall, Sadhvi ji wada', '23 ft hatched block in front of the Sadhvi ji wada · one 20′ × 7′ panel', [122.4, 17.3]) },
  { p: [125.6, 14.9], stop: S('VIP Lounge and dining · wall W11', '40 × 40 ft · W11: 15′ × 7′ and 12′ × 7′ panels beside the door · Store Room (12 × 40 ft) at its east end', [125.6, 7]) },
  { p: [131.0, 15.6], stop: S('Sadhu ji wada', '10 × 20 ft', [131.0, 19]) },
  { p: [145.65, 14.8], stop: S('Public Washroom', 'At the east end of the corridor', [145.65, 7]) },
  { p: [151.9, 16.2] }, { p: [151.9, 23.6] }, { p: [148.4, 24.25] }, { p: [145.2, 24.6] }, { p: [144.6, 26.7] }, { p: [148.2, 26.7] },
  { p: [150.4, 29.6], stop: S('Multipurpose Room', '25 × 80 ft · now at the east end, entered from the Mountain Area side', [150.4, 42]) },
  { p: [148.2, 26.7] }, { p: [144.6, 26.7] },
  { p: [142.2, 26.6], stop: S('W15 · Service block wall', '49.5 ft wall facing the Mountain Area · 3 panels, 14′ × 7′', [142.2, 23.1]) },
  { p: [140.3, 38.8], stop: S('W7 · Multipurpose Room wall', '71 ft wall facing the Mountain Area · 4 panels, 16′ × 8′', [146.6, 38.8]) },
  { p: [142.6, 45.5], stop: S('Mountain Area', 'Behind the stage · pale-blue mountain about 26 ft high, six grey rock mountains', [132, 37]) },
  { p: [140.6, 30] }, { p: [138.8, 24.35] }, { p: [130, 24.35] },
  { p: [120.6, 24.87], stop: S('Tunnel', '50 × 10 × 10 ft · links the Mountain Area and the Main Sabha Khand behind the Khands', [108, 24.87]) },
  { p: [104, 24.87] }, { p: [101.6, 25.0] },
  { p: [91, 36.5], stop: S('Main Sabha Khand', 'About 141 × 93 ft in front of the stage · no seating drawn on this layout', [112.3, 38.7]) },
  { p: [106.3, 38.7], stop: S('Stage', '20 × 60 ft · 4 ft high · faces west', [115.4, 38.7]) },
  { p: [95, 46.6], stop: S('W1 · Outside wall, Sabha stretch', '5 panels, 16′ × 10′, with 3 drape bays between · bottom edge 3′', [95, 51.9]) },
  { p: [74, 50.4] },
  { p: [66, 50.45], stop: S('Red-carpet corridor · W1 on the left', 'Outside wall · 11 story panels, 16′ × 8′', [52, 51.9]) },
  { p: [56, 50.45] }, { p: [46, 50.45] },
  { p: [43, 50.6], stop: S('Red-carpet corridor · W2 on the right', 'Exhibition side wall · 9 quote panels, 20′ × 10′', [30, 49.1]) },
  { p: [38, 50.45] }, { p: [8.4, 50.4] }, { p: [5.9, 46] }, { p: [5.3, 40] },
  { p: [5.0, 33.2], stop: S('W5 · Exhibition front (hero wall)', '61 ft wall · 36′ × 12′ hero panel, a 9′ × 12′ panel each side · selfie point in front · end of the tour', [9.2, 41.5]) },
  { p: [2.0, 32.6] },
  { p: [-7.5, 31.8], stop: S('Way out', 'Visitors leave by the Main Entrance along the red carpet', [-16, 31.8]) },
];
function buildTour() {
  const pts = [], stops = [];
  TOUR.forEach((it) => { pts.push({ x: it.p[0], z: it.p[1], h: it.h || 0 }); if (it.stop) stops.push(Object.assign({ i: pts.length - 1 }, it.stop)); });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const length = cum[cum.length - 1];
  stops.forEach((s) => { s.s = cum[s.i]; s.lx = s.look[0]; s.lz = s.look[1]; });
  const at = (s) => {
    s = Math.min(Math.max(s, 0), length); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], span = cum[i] - cum[i - 1], t = span > 1e-6 ? (s - cum[i - 1]) / span : 0;
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: a.h + (b.h - a.h) * t };
  };
  const nearest = (x, z) => { let best = 0, bd = Infinity; for (let s = 0; s <= length; s += 0.75) { const p = at(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = s; } } return best; };
  const entry = stops.find((s) => s.n.startsWith('VK Exhibition')), vis = stops.find((s) => s.n === 'Central Vistara');
  return { pts, cum, length, stops, at, nearest, route: { from: entry.s, to: vis.s, at } };
}

// ---------------------------------------------------------------- branding walls (offsets in ft from point a)
const JOURNEY = ['Welcome to VK 5.0', 'Vasudhaiva Kutumbakam Ki Oar', 'VK 1.0', 'VK 2.0', 'VK 3.0', 'VK 4.0', 'VK 5.0 · What is new', 'Dhruv Tatvam', 'Vasudha Dialogues', 'Nyay Setu', 'Organisers and supporters'];
const ARRIVAL = ['Swagatam · Welcome', 'VK 5.0 · 13–17 January 2027', 'Venue map · You are here', 'Programme at a glance', 'Speakers and guests', 'Tattva Samvad', 'Setu Challenge 2027', 'Office and First Aid', 'Media Room and Media Byte Lounge', 'Podcast Rooms →', 'RTD · Round Table Deliberation →'];
const w1 = JOURNEY.map((t, i) => ({ s: 16.8 + i * 18, w: 16, h: 8, bot: 2, kind: 'story', t, no: i + 1 }));
// Sabha stretch: sessions panel, then the four pillars with a drape bay after each of the first three
[['pillar', 'Today’s sessions', 216.5], ['pillar', 'Law', 235], ['drape', '', 253.5], ['pillar', 'Finance', 268], ['drape', '', 286.5], ['pillar', 'Education', 301], ['drape', '', 319.5], ['pillar', 'Governance', 334]]
  .forEach(([kind, t, s], i, all) => w1.push(kind === 'drape' ? { s, w: 12, h: 13, bot: 0.5, kind, t } : { s, w: 16, h: 10, bot: 3, kind, t, no: all.slice(0, i + 1).filter((e) => e[0] === 'pillar').length }));
const n3 = (() => { const dx = 65.87 - 4.91, dz = 0.71 - 1.02, l = Math.hypot(dx, dz); return [-dz / l, dx / l]; })();

export const BRAND = [
  {
    id: 'W1', name: 'Outside wall, south side', a: [4.25, 51.95], b: [118.45, 51.95], n: [0, -1], hFt: 16, lenFt: 374.5, back: 0.25,
    where: 'The long outer wall at the bottom of the plan, from the entrance end to the back of the stage. Branded on its inner face.',
    rows: [
      ['Wall', '374.5 ft long. The 3D layout draws it 10 ft high; it is shown raised to 16 ft to carry the panels.'],
      ['Corridor stretch (197 ft, beside the exhibition)', '11 story panels, 16′ wide × 8′ high. Bottom edge 2′ above the floor. This stretch has the red carpet.'],
      ['Sabha stretch (about 141 ft)', '5 panels, 16′ wide × 10′ high. Bottom edge 3′ so seated heads do not hide it. 3 bays between get ivory drapes (12′ × 13′) with a 3′ × 10′ saffron banner.'],
      ['Space between panels', 'Corridor: 2′ between panels. Sabha: 2′6″ between panels and drapes. This layout shows no columns, so the rhythm is set by the panels themselves.'],
      ['Content idea', 'Corridor: the VK journey, VK 1.0 to VK 5.0. Sabha: one panel per pillar (Law, Finance, Education, Governance) and the day’s sessions at the back.'],
      ['Add', 'Warm LED uplighter between panels · planters in the Sabha stretch only, because the corridor is 10 ft wide'],
    ],
    panels: w1,
  },
  {
    id: 'W2', name: 'Exhibition side wall (red-carpet corridor)', a: [9.23, 49.02], b: [69.29, 49.02], n: [0, 1], hFt: 16, lenFt: 197, back: 0.2,
    where: 'The exhibition’s south drape line, facing the red-carpet corridor along the outside wall.',
    rows: [
      ['Wall', '197 ft long × 16 ft high drapes'],
      ['Panels', '9 fabric panels, 20′ wide × 10′ high. Bottom edge 3′ above the floor.'],
      ['Space between panels', '2′ gap, 6″ margin at each end'],
      ['Content idea', 'A quote wall: one line and one line drawing per panel. The corridor is 10 ft wide, so keep words in the 3′ to 7′ band and avoid dense text.'],
      ['Add', 'Floor arrows every 20 ft · linear LED wash along the top edge'],
    ],
    panels: Array.from({ length: 9 }, (_, i) => ({ s: 0.5 + i * 22, w: 20, h: 10, bot: 3, kind: 'quote', t: 'Quote wall ' + (i + 1), no: i + 1 })),
  },
  {
    id: 'W3', name: 'North corridor wall', a: [4.91, 1.02], b: [65.87, 0.71], n: n3, hFt: 16, lenFt: 200, back: 0.4,
    where: 'Outer wall along the 8 ft corridor at the top of the plan, from the entrance corner to the Podcast Rooms.',
    rows: [
      ['Wall', '200 ft long. Drawn 10 ft high in the layout; shown raised to 16 ft.'],
      ['Panels', '11 panels, 16′ wide × 8′ high. Bottom edge 2′ above the floor.'],
      ['Space between panels', '2′ gap, 1′ margin at each end'],
      ['Content idea', 'An arrival walk: welcome, dates, venue map, programme, speakers, then signs to the Office and First Aid, the Media rooms, the Podcast Rooms and the RTD.'],
      ['Add', 'Planter in the gap after every third panel (after panels 3, 6 and 9) · a 2′ × 7′ direction totem at the east end'],
    ],
    panels: ARRIVAL.map((t, i) => ({ s: 1 + i * 18, w: 16, h: 8, bot: 2, kind: i === 2 ? 'map' : 'story', t, no: i + 1 })),
  },
  {
    id: 'W4', name: 'Registration front', a: [12.12, 5.34], b: [12.12, 22.94], n: [-1, 0], hFt: 11, lenFt: 58, back: 0.9,
    where: 'The open west side of the Registration Area, facing the queue zone. There is no wall here on the plan, so the branding is a header band over the six counters.',
    rows: [
      ['Front', '58 ft opening · six counters with queue rails stand 9 ft behind it'],
      ['Header band', '1 no., 42′ wide × 3′ high, hung with its bottom edge 8′ above the floor. Its two posts stand in line with the middle rails of the first and last counter, so no queue lane is blocked.'],
      ['Content idea', 'REGISTRATION, with the welcome line and the name ranges for each counter below it.'],
      ['Add', 'Counter number sign (1 to 6) over each table · standees (3′ × 6′) for the day’s sessions at the two ends of the front'],
    ],
    panels: [
      { s: 8.45, w: 42, h: 3, bot: 8, kind: 'band', t: 'REGISTRATION' },
    ],
  },
  {
    id: 'W5', name: 'Exhibition front (hero wall)', a: [9.22, 30.4], b: [9.22, 48.9], n: [-1, 0], hFt: 16, lenFt: 60.5, back: 0.25,
    where: 'The exhibition’s west drape line, facing the Main Entrance and the red carpet. This is the first wall every visitor sees.',
    rows: [
      ['Wall', '60.5 ft long × 16 ft high drapes'],
      ['Panels', 'One hero panel 36′ wide × 12′ high in the centre, with a 9′ × 12′ panel on each side. Bottom edge 2′ above the floor.'],
      ['Space between panels', '2′ gaps, 1′3″ margin at each end'],
      ['Content idea', 'Centre: VK 5.0 key visual with title, dates and venue. Sides: the theme line and the organisers and supporters. The 34 ft diagonal drape beside it can carry the theme line as well.'],
      ['Add', 'Selfie point with 4 ft tall letters at the north end of the wall, clear of the red carpet · uplighters every 8 ft · planters at both ends'],
    ],
    panels: [
      { s: 1.25, w: 9, h: 12, bot: 2, kind: 'story', t: 'Vasudhaiva Kutumbakam Ki Oar', no: 1 },
      { s: 12.25, w: 36, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' },
      { s: 50.25, w: 9, h: 12, bot: 2, kind: 'logo', t: 'Supporters' },
    ],
  },
  {
    id: 'W6', name: 'Entrance wall, left of the gate', a: [4.54, 0.68], b: [4.54, 23.62], n: [1, 0], hFt: 16, lenFt: 75.5, back: 0.12,
    where: 'The outer wall on the entrance side, north of the open gate. Both faces are useful: outside for arrival, inside along the 8 ft corridor.',
    rows: [
      ['Wall', '75 ft long. Drawn 10 ft high in the layout; shown raised to 16 ft.'],
      ['Outside face', 'One 44′ × 12′ welcome visual beside the gate and one 20′ × 12′ panel next to it. Bottom edge 2′.'],
      ['Inside face', 'Three panels, 20′ wide × 8′ high, 3′ gaps. Bottom edge 2′.'],
      ['Content idea', 'Outside: event title and dates, readable from the approach. Inside: thank you, supporters, and what is on tomorrow.'],
      ['Add', 'Entrance arch 49′ wide × 18′ high across the 50 ft gate · welcome runner on the approach · 10 feather flags (12 ft) along it'],
    ],
    panels: [
      { s: 4.75, w: 20, h: 8, bot: 2, kind: 'story', t: 'Thank you for visiting', no: 1 },
      { s: 27.75, w: 20, h: 8, bot: 2, kind: 'logo', t: 'Supporters', no: 2 },
      { s: 50.75, w: 20, h: 8, bot: 2, kind: 'story', t: 'Tomorrow at VK 5.0', no: 3 },
    ],
    outside: { a: [4.31, 0.68], n: [-1, 0], panels: [{ s: 4.25, w: 20, h: 12, bot: 2, kind: 'story', t: '13–17 January 2027' }, { s: 27.25, w: 44, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' }] },
  },
  {
    id: 'W7', name: 'Multipurpose Room wall facing the Mountain Area', a: [146.55, 28.0], b: [146.55, 49.7], n: [-1, 0], hFt: 10, lenFt: 71, back: 0.2,
    where: 'West wall of the Multipurpose Room. The room has moved to the east end on the final layout, so this wall now faces the Mountain Area. Its door is at the north end.',
    rows: [
      ['Wall', '71 ft long × 10 ft high partition, south of the door'],
      ['Panels', '4 panels, 16′ wide × 8′ high. Bottom edge 1′ above the floor.'],
      ['Space between panels', '1′6″ gap, 1′4″ margin at each end'],
      ['Content idea', 'Speakers of the day, session timetable, Vasudha Dialogues recording schedule, and a photo wall of earlier editions.'],
      ['Add', 'Two water stations and four standing tables in front of the wall · planter at each end'],
    ],
    panels: ['Speakers of the day', 'Session timetable', 'Vasudha Dialogues', 'Earlier editions'].map((t, i) => ({ s: 1.35 + i * 17.5, w: 16, h: 8, bot: 1, kind: 'story', t, no: i + 1 })),
  },
  {
    id: 'W8', name: 'Podcast Rooms wall', a: [67.24, 6.6], b: [81.86, 6.6], n: [0, 1], hFt: 8, lenFt: 48, back: 0.2,
    where: 'South wall of Podcast Room 1 and 2, facing the corridor that leads to the RTD. The 12 × 8 ft Shoe Stall now stands in front of its east end.',
    rows: [
      ['Wall', '48 ft long × 8 ft high (8′2″ in the layout file) · 2 doors, one per room'],
      ['Panels', 'One 17′ × 6′ panel between the doors and a 9′ × 6′ panel at the west end, bottom edge 1′. At the east end, above the Shoe Stall table: a 7′ × 2′ band, bottom edge 6′.'],
      ['Space between panels', 'Set by the doors: about 6″ clear of each door frame'],
      ['Content idea', 'Centre: Vasudha Dialogues recording schedule. West end: room name and “Recording in progress” notice. East end: SHOE STALL.'],
      ['Add', '“On air” light box (2′ × 1′) over each door · quiet-zone standee (3′ × 6′) at the corridor corner'],
    ],
    panels: [
      { s: 1.0, w: 9, h: 6, bot: 1, kind: 'story', t: 'Podcast Room 1', no: 1 },
      { s: 16.5, w: 17, h: 6, bot: 1, kind: 'story', t: 'Vasudha Dialogues · recording schedule', no: 2 },
      { s: 40.1, w: 7, h: 2, bot: 6, kind: 'band', t: 'SHOE STALL' },
    ],
  },
  {
    id: 'W9', name: 'RTD wall on the central corridor', a: [82.52, 13.11], b: [109.62, 13.11], n: [0, 1], hFt: 15, lenFt: 89, back: 0.25,
    where: 'South wall of the RTD (Saheb ji Session Hall on the final layout), facing the 13′6″ central corridor. No door on this wall in the layout.',
    rows: [
      ['Wall', '89 ft long × 15 ft high (15′5″ in the layout file; the plan prints the hall as 14 ft high)'],
      ['Panels', '5 panels, 15′ wide × 8′ high. Bottom edge 2′ above the floor.'],
      ['Space between panels', '2′ gap, 3′ margin at each end'],
      ['Content idea', 'What the Round Table Deliberation is, today’s topics, delegates and moderators, outcomes (Dhruv Patra) and earlier Round Tables.'],
      ['Add', 'Planter in alternate gaps · picture light above each panel · runner carpet 5′ wide along the corridor'],
    ],
    panels: ['RTD · Round Table Deliberation', 'Today’s deliberation topics', 'Delegates and moderators', 'Dhruv Patra · outcomes', 'Earlier Round Tables'].map((t, i) => ({ s: 3 + i * 17, w: 15, h: 8, bot: 2, kind: 'story', t, no: i + 1 })),
  },
  {
    id: 'W10', name: 'Sahab Ji Khand wall', a: [109.82, 12.95], b: [118.95, 12.95], n: [0, 1], hFt: 10, lenFt: 30, back: 0.35,
    where: 'South wall of the Sahab Ji Khand, on the north side of the central corridor.',
    rows: [
      ['Wall', '30 ft long × 10 ft high · 1 door'],
      ['Panels', 'An 11′ × 7′ panel west of the door and a 9′ × 7′ panel east of it. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', 'About 9″ clear of the door frame and of each end'],
      ['Content idea', 'Guidance and blessings, and the story of Gitarth Ganga. Keep these panels calm and uncluttered.'],
      ['Add', 'Room name sign (4′ × 1′) over the door · picture light above each panel'],
    ],
    panels: [
      { s: 1.3, w: 11, h: 7, bot: 1.5, kind: 'story', t: 'Guidance and blessings', no: 1 },
      { s: 20.0, w: 9, h: 7, bot: 1.5, kind: 'story', t: 'The story of Gitarth Ganga', no: 2 },
    ],
  },
  {
    id: 'W11', name: 'VIP Lounge and VIP Dining wall', a: [118.99, 12.95], b: [135.16, 12.95], n: [0, 1], hFt: 10, lenFt: 53, back: 0.35,
    where: 'South wall of the VIP Lounge and dining and of the Store Room, on the north side of the central corridor.',
    rows: [
      ['Wall', '53 ft long × 10 ft high · VIP Lounge door and Store Room door'],
      ['Panels', 'A 15′ × 7′ panel west of the lounge door and a 12′ × 7′ panel east of it. Bottom edge 1′6″ above the floor. The Store Room front (last 12 ft) stays clear.'],
      ['Space between panels', 'About 9″ clear of the door frame'],
      ['Content idea', 'A welcome to distinguished guests, and supporters and partners.'],
      ['Add', 'Rope posts and a welcome standee (3′ × 6′) at the lounge door · picture light above each panel'],
    ],
    panels: [
      { s: 1.6, w: 15, h: 7, bot: 1.5, kind: 'story', t: 'Welcome, distinguished guests', no: 1 },
      { s: 26.6, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'Supporters and partners', no: 2 },
    ],
  },
  {
    id: 'W12', name: 'GG Khand wall', a: [88.42, 17.2], b: [100.44, 17.2], n: [0, -1], hFt: 10, lenFt: 39.5, back: 0.2,
    where: 'North wall of the GG Khand, on the south side of the central corridor.',
    rows: [
      ['Wall', '39.5 ft long × 10 ft high · 1 door'],
      ['Panels', 'A 12′ × 7′ panel west of the door and a 15′ × 7′ panel east of it. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', 'About 7″ clear of the door frame and of each end'],
      ['Content idea', 'Gitarth Ganga: who we are, and publications and research.'],
      ['Add', 'Room name sign (4′ × 1′) over the door · picture light above each panel'],
    ],
    panels: [
      { s: 1.2, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'Gitarth Ganga · who we are', no: 1 },
      { s: 22.9, w: 15, h: 7, bot: 1.5, kind: 'story', t: 'Publications and research', no: 2 },
    ],
  },
  {
    id: 'W13', name: 'Sadhu ji Khand and Sadhvi ji Khand wall', a: [100.44, 17.2], b: [118.67, 17.2], n: [0, -1], hFt: 10, lenFt: 60, back: 0.2,
    where: 'North wall of the Sadhu ji Khand and the Sadhvi ji Khand, on the south side of the central corridor.',
    rows: [
      ['Wall', '60 ft long × 10 ft high · 2 doors, one per room'],
      ['Panels', '4 panels 7′ high: 9′, 10′6″, 10′6″ and 11′ wide. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '1′6″ between the two middle panels · about 6″ clear of each door frame'],
      ['Content idea', 'Calm, text-light panels: the theme line, Dhruv Tatvam, and two quote panels.'],
      ['Add', 'Room name sign (4′ × 1′) over each door · “Silence please” standee (3′ × 6′) · planter in the gap between the two middle panels'],
    ],
    panels: [
      { s: 0.9, w: 9, h: 7, bot: 1.5, kind: 'story', t: 'Vasudhaiva Kutumbakam Ki Oar', no: 1 },
      { s: 17.5, w: 10.5, h: 7, bot: 1.5, kind: 'story', t: 'Dhruv Tatvam', no: 2 },
      { s: 29.5, w: 10.5, h: 7, bot: 1.5, kind: 'story', t: 'Quote panel', no: 3 },
      { s: 47.5, w: 11, h: 7, bot: 1.5, kind: 'story', t: 'Quote panel', no: 4 },
    ],
  },
  {
    id: 'W14', name: 'Service wall in front of the Sadhvi ji wada', a: [118.88, 17.27], b: [125.97, 17.27], n: [0, -1], hFt: 10, lenFt: 23, back: 1.25,
    where: 'North face of the hatched block that screens the Sadhvi ji wada from the central corridor. On the final layout the Sadhu ji wada stands in front of the block that carried W14 before, so W14 moves to this block of the same size.',
    rows: [
      ['Wall', '23 ft long × 10 ft high × about 4 ft deep (a solid block in the layout file)'],
      ['Panels', 'One panel, 20′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '1′7″ margin at each end'],
      ['Content idea', 'Programme at a glance for the day, so guests leaving the VIP Lounge and the rooms see it.'],
      ['Add', 'Uplighter at each end'],
    ],
    panels: [{ s: 1.6, w: 20, h: 7, bot: 1.5, kind: 'story', t: 'Programme at a glance', no: 1 }],
  },
  {
    id: 'W15', name: 'Service block wall facing the Mountain Area', a: [134.54, 23.13], b: [149.7, 23.13], n: [0, 1], hFt: 10, lenFt: 49.5, back: 4.8,
    where: 'South face of the large hatched block at the east end. It faces the Mountain Area and the way to the Multipurpose Room.',
    rows: [
      ['Wall', '49.5 ft long × 10 ft high (a solid block in the layout file)'],
      ['Panels', '3 panels, 14′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '2′ gap, 1′9″ margin at each end'],
      ['Content idea', 'What to see in the Mountain Area, a photo wall, and a thank-you to volunteers.'],
      ['Add', 'Planter in each gap · uplighter at each end'],
    ],
    panels: ['Mountain Area · what to see', 'Photo wall', 'Thank you, volunteers'].map((t, i) => ({ s: 1.75 + i * 16, w: 14, h: 7, bot: 1.5, kind: 'story', t, no: i + 1 })),
  },
];

function buildBranding(ctx) {
  const g = ctx.groups.brand, wallMat = mat('#f2f2f0');
  // the layout draws the outer wall 10 ft high; raise it to 16 ft so the taller panels have a wall behind them
  const raise = (x1, z1, x2, z2, t = 0.2) => { const len = Math.hypot(x2 - x1, z2 - z1); const m = box(g, (x1 + x2) / 2, (z1 + z2) / 2, 3.05, len, 16 * FT - 3.05, t, wallMat, -Math.atan2(z2 - z1, x2 - x1)); m.userData.wallKey = null; };
  raise(4.56, 0.9, 154.17, 0.15); raise(4.02, 51.975, 153.83, 51.975, 0.06); raise(4.425, 0.68, 4.425, 23.62); raise(4.13, 38.77, 4.13, 51.96); raise(154.25, 0.15, 154.33, 51.61, 0.06);
  brandWalls(ctx, BRAND, { X: same, Z: same, perFt: FT });
  // header beam and two posts for the Registration band; the posts stand in line with the middle rails of counters 1 and 6
  const ink = mat(INK);
  box(g, 12.22, 14.31, 8 * FT - 0.05, 0.22, 3 * FT + 0.1, 13.85, ink);
  [7.5, 21.13].forEach((z) => box(g, 12.22, z, 0, 0.22, 8 * FT, 0.22, ink));
}

// ---------------------------------------------------------------- décor and accessories

// Visitor flow proposed for the final layout (the final PDF carries no flow marks). Each entry is a polyline in plan metres.
export const FLOW = [
  { p: [[-9, 30.6], [1, 29.4], [6.2, 27.6]] },
  { p: [[7.9, 25.6], [9.7, 23.7], [9.7, 18.4]], n: 2 },
  { p: [[9.7, 12.6], [9.7, 6.4]], n: 1 },
  { p: [[10.7, 17.07], [13.2, 17.07]], n: 1 },
  { p: [[17.2, 17.07], [20.8, 17.07], [26.5, 17.0], [33.0, 21.8], [35.2, 21.9]] },
  { p: [[35.5, 23.4], [36.2, 26.8]], n: 1 },
  { p: [[6.05, 23.6], [6.05, 4.8]], step: 6.3 },
  { p: [[7.6, 2.65], [64.0, 2.65]], step: 8 },
  { p: [[65.9, 3.8], [65.9, 10.4]], n: 1 },
  { p: [[67.4, 11.7], [80.3, 11.7]], n: 2 },
  { p: [[71.2, 10.3], [71.2, 7.5]], n: 1 }, { p: [[78.5, 10.3], [78.5, 7.5]], n: 1 },
  { p: [[81.6, 11.7], [84.6, 11.7]], n: 1 },
  { p: [[41.4, 31.6], [66.4, 31.7], [66.4, 41.3], [42, 41.5], [33.5, 42.3], [17.6, 41.3], [17.6, 31.3], [31.2, 30.6], [35.4, 30.3]] },
  { p: [[36.4, 33.3], [38.1, 35.7], [36.2, 38.2], [33.4, 37.2], [33.3, 34.5], [35.0, 33.2]], step: 3.0 },
  { p: [[39.3, 27.2], [40.07, 25.2]], n: 1 },
  { p: [[40.07, 22.6], [40.07, 21.0], [42.5, 17.5], [46.3, 12.35], [49.8, 12.35], [52.6, 13.3], [55.4, 7.8], [58.9, 7.8], [60.2, 12], [60.4, 16.6], [64.8, 16.6]], step: 4.6 },
  { p: [[65.6, 17.5], [68.9, 19.9]], n: 1 },
  { p: [[70.0, 22.9], [72.4, 27.6], [84, 34.5]], n: 3 },
  { p: [[81.0, 12.9], [81.0, 14.6]], n: 1 },
  { p: [[82.6, 15.1], [147.5, 15.1]], step: 7 },
  { p: [[93.9, 15.6], [93.9, 17.6]], n: 1 }, { p: [[104.6, 15.6], [104.6, 17.6]], n: 1 }, { p: [[113.75, 15.6], [113.75, 17.6]], n: 1 }, { p: [[131.0, 15.5], [131.0, 17.8]], n: 1 },
  { p: [[114.8, 14.7], [114.8, 12.6]], n: 1 }, { p: [[125.6, 14.7], [125.6, 12.6]], n: 1 }, { p: [[145.65, 14.7], [145.65, 12.4]], n: 1 },
  { p: [[126.9, 16.2], [126.75, 22.2]], n: 1 },
  { p: [[151.9, 16.4], [151.9, 23.4], [148.4, 24.25], [145.0, 25.2]], n: 3 },
  { p: [[144.8, 26.7], [148.2, 26.7]], n: 1 },
  { p: [[140.2, 28.6], [140.2, 46]], n: 3 },
  { p: [[139.2, 24.35], [121.6, 24.6]], n: 3 },
  { p: [[117.6, 24.87], [104.2, 24.87]], n: 3 },
  { p: [[101.2, 25.6], [93, 34]], n: 2 },
  { p: [[84, 45], [73.5, 50.2]], n: 2 },
  { p: [[68.5, 50.5], [9.5, 50.5]], step: 9 },
  { p: [[7.4, 50.0], [5.95, 45.4], [5.3, 39.6], [1.8, 33.8], [-9, 32.9]] },
];
// arrow positions along a polyline: [x, z, ux, uz]
export function flowArrows(f) {
  const P = f.p, seg = []; let tot = 0;
  for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg.push(d); tot += d; }
  const n = f.n || Math.max(1, Math.round(tot / (f.step || 5.2))), out = [];
  for (let k = 0; k < n; k++) {
    let t = tot * (k + 0.5) / n, i = 0;
    while (i < seg.length - 1 && t > seg[i]) { t -= seg[i]; i++; }
    const ux = (P[i + 1][0] - P[i][0]) / seg[i], uz = (P[i + 1][1] - P[i][1]) / seg[i];
    out.push([P[i][0] + ux * t, P[i][1] + uz * t, ux, uz]);
  }
  return out;
}

function buildDecor(ctx) {
  const g = ctx.groups.decor, ink = mat(INK), gold = mat(GOLD, { metalness: 0.5, roughness: 0.35 });
  const m4 = new THREE.Matrix4();

  // visitor-flow arrows painted on the floor (0.22 m up, so they also read on the red carpet)
  ctx.flow = FLOW;
  const ash = new THREE.Shape(); [[0.95, 0], [0.15, 0.5], [0.15, 0.17], [-0.95, 0.17], [-0.95, -0.17], [0.15, -0.17], [0.15, -0.5]].forEach(([x, y], i) => (i ? ash.lineTo(x, y) : ash.moveTo(x, y)));
  const ageo = new THREE.ShapeGeometry(ash); ageo.rotateX(-Math.PI / 2);
  const amat = new THREE.MeshBasicMaterial({ color: 0x1565c0 });
  FLOW.forEach((f) => flowArrows(f).forEach(([x, z, ux, uz]) => {
    const m = new THREE.Mesh(ageo, amat); m.name = 'flow'; m.position.set(x, 0.225, z); m.rotation.y = Math.atan2(-uz, ux); g.add(m);
  }));

  // entrance arch across the 50 ft gate, welcome runner on the approach and feather flags
  const gz0 = 24.25, gz1 = 38.15, gx = 4.42, gzc = (gz0 + gz1) / 2;
  [gz0, gz1].forEach((z) => { box(g, gx, z, 0, 1.1, 5.5, 1.1, ink); box(g, gx, z, 5.5, 1.3, 0.2, 1.3, gold); });
  const headFace = new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0  ·  VASUDHAIVA KUTUMBAKAM KI OAR', { w: 2048, h: 150, bg: INK, font: DISPLAY, weight: 400 }) });
  const head = new THREE.Mesh(new THREE.BoxGeometry(gz1 - gz0 + 1.1, 1.2, 0.5), [ink, ink, ink, ink, headFace, headFace]);
  head.position.set(gx, 4.75, gzc); head.rotation.y = Math.PI / 2; head.castShadow = true; g.add(head);
  const strip = (x0, x1, z, w, color, y = 0.04) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, w), mat(color)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, z); m.receiveShadow = true; g.add(m); };
  strip(-16, -0.87, gzc + 0.6, 3.4, '#9c2a22'); strip(-16, -0.87, gzc - 1.2, 0.2, GOLD); strip(-16, -0.87, gzc + 2.4, 0.2, GOLD);
  for (let i = 0; i < 5; i++) [-4.2, 4.2].forEach((dz, k) => {
    const x = -2.2 - i * 2.8, z = gzc + 0.6 + dz;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.7, 8), mat('#d8d8d8', { metalness: 0.6 })); pole.position.set(x, 1.85, z); g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.9), new THREE.MeshStandardMaterial({ color: (i + k) % 2 ? SAFFRON : '#2a246a', side: THREE.DoubleSide }));
    flag.position.set(x, 2.2, z + (dz < 0 ? -0.4 : 0.4)); flag.rotation.y = Math.PI / 2; g.add(flag);
  });

  // selfie point at the north end of the hero wall, clear of the red carpet
  box(g, 7.9, 34.9, 0, 1.0, 0.3, 4.4, ink);
  const selfie = new THREE.MeshBasicMaterial({ map: signTexture('#VK5', { w: 512, h: 170, bg: SAFFRON, font: DISPLAY, weight: 400, accent: '' }) });
  const st = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.25, 0.3), [gold, gold, gold, gold, selfie, selfie]); st.position.set(7.9, 0.93, 34.9); st.rotation.y = Math.PI / 2; st.castShadow = true; g.add(st);

  // planters
  const spots = [[8.9, 31.0], [8.9, 48.3], [5.2, 1.75], [3.3, 23.1], [3.3, 39.3]];
  // W3: one planter in the 2 ft gap after every third panel (after panels 3, 6 and 9), 54, 108 and 162 ft from the wall start
  [54, 108, 162].forEach((ft) => { const d = ft * FT; spots.push([4.91 + d * 0.99999, 1.02 - d * 0.00509 + 0.45]); });
  // W1 Sabha stretch: at both ends and in the gap after the sessions panel
  [215, 233.75, 351.5].forEach((ft) => spots.push([4.25 + ft * FT, 51.45]));
  spots.push([146.1, 28.5], [146.1, 49.3], [111.7, 28.7], [111.7, 48.7], [83.4, 13.6], [109.2, 16.75], [136, 13.6]);
  spots.push([88.3, 13.55], [98.7, 13.55], [139.65, 23.6], [144.52, 23.6]);
  const pot = new THREE.CylinderGeometry(0.3, 0.22, 0.5, 12); pot.translate(0, 0.25, 0);
  const leaf = new THREE.SphereGeometry(0.5, 10, 8); leaf.scale(1, 1.25, 1); leaf.translate(0, 1.1, 0);
  const pots = new THREE.InstancedMesh(pot, mat('#3a3a44'), spots.length), leaves = new THREE.InstancedMesh(leaf, mat('#3f8f4f', { flatShading: true }), spots.length);
  spots.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); pots.setMatrixAt(i, m4); leaves.setMatrixAt(i, m4); });
  pots.castShadow = leaves.castShadow = true; g.add(pots, leaves);

  // direction totems (2′ × 7′)
  const totem = (x, z, yaw, lines) => {
    const tex = canvasTexture(256, 896, (c, w, h) => {
      c.fillStyle = INK; c.fillRect(0, 0, w, h); c.fillStyle = SAFFRON; c.fillRect(0, 0, w, 120);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 64px ${DISPLAY}`; c.fillText('VK 5.0', w / 2, 62);
      lines.forEach((t, i) => { let s = 34; c.font = `600 ${s}px ${FONT}`; while (c.measureText(t).width > w - 24) { s -= 2; c.font = `600 ${s}px ${FONT}`; } c.fillText(t, w / 2, 220 + i * 110); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(30, 272 + i * 110, w - 60, 2); c.fillStyle = '#fff'; });
    });
    const face = new THREE.MeshBasicMaterial({ map: tex });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.61, 2.13, 0.14), [ink, ink, ink, ink, face, face]);
    m.position.set(x, 1.07, z); m.rotation.y = yaw; m.castShadow = true; g.add(m);
  };
  totem(8.5, 29.2, Math.PI / 2, ['← Registration', '← Rooms, Podcast, RTD', 'Main Sabha →']);
  totem(63.9, 4.6, Math.PI / 2, ['Podcast Rooms →', 'RTD →', 'Shoe Stall →']);
  totem(83.3, 16.5, Math.PI / 2, ['Khands ahead', 'VIP Lounge ahead', 'Main Sabha →']);
  totem(68.6, 24.4, Math.PI / 2, ['← Shoe Stall', 'Main Sabha ahead', 'Way out →']);

  // Main Sabha: LED wall at the back of the stage (which faces west), side wings, podium, flower line, aisle runner
  const sy = 4 * FT, sx = 118.2, sz = 38.69, west = -Math.PI / 2;
  const led = canvasTexture(1152, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#15143f'); gr.addColorStop(0.6, '#2c2a7c'); gr.addColorStop(1, '#c76a12');
    c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = GOLD; c.beginPath(); c.arc(w * 0.84, h * 0.5, h * 0.26, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `400 150px ${DISPLAY}`; c.fillText('VK 5.0', 70, 190);
    c.font = `400 54px ${DISPLAY}`; c.fillStyle = GOLD; c.fillText('Vasudhaiva Kutumbakam Ki Oar', 74, 276);
    c.font = `500 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText('LED wall 36′ × 12′', 76, 338);
  });
  box(g, sx + 0.08, sz, sy + 0.2, 0.12, 3.86, 17.4, mat('#111'));
  const ledMesh = new THREE.Mesh(new THREE.PlaneGeometry(36 * FT, 12 * FT), new THREE.MeshBasicMaterial({ map: led })); ledMesh.position.set(sx, sy + 0.3 + 1.83, sz); ledMesh.rotation.y = west; g.add(ledMesh);
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.PlaneGeometry(10 * FT, 12 * FT), new THREE.MeshBasicMaterial({ map: signTexture(s < 0 ? 'Jyot' : 'Dhruv Tatvam', { w: 320, h: 384, bg: '#3a2a78', font: DISPLAY, weight: 400, sub: 'Side wing 10′ × 12′' }) }));
    wing.position.set(sx, sy + 0.3 + 1.83, sz + s * (18 * FT + 5 * FT + 0.12)); wing.rotation.y = west; g.add(wing);
  });
  box(g, 113.6, sz - 6.4, sy, 0.5, 1.15, 0.65, mat('#5a3a1e'));
  box(g, 112.1, sz, 0, 0.35, 0.32, 17.6, mat('#3f8f4f', { flatShading: true }));
  strip(70.5, 111.8, sz, 2.2, '#b8892f');

  // room backdrops and the LED screen the layout labels in Showcase 2
  const backdrop = (x, z, rotY, wFt, hFt, text, sub, y0 = 0.3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wFt * FT, hFt * FT), new THREE.MeshBasicMaterial({ map: signTexture(text, { w: Math.round(wFt * 40), h: Math.round(hFt * 40), bg: '#2a246a', font: DISPLAY, weight: 400, sub }) }));
    m.position.set(x, y0 + hFt * FT / 2, z); m.rotation.y = rotY; g.add(m);
  };
  backdrop(109.36, 7.1, west, 20, 8, 'Round Table Deliberation', 'Backdrop 20′ × 8′');
  backdrop(70.9, 1.33, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(78.2, 1.33, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(27, 10.93, 0, 24, 8, 'Welcome to VK 5.0', 'Backdrop 24′ × 8′');
  backdrop(52.66, 17.92, Math.PI, 16, 8, 'Nyay Setu', 'Backdrop 16′ × 8′');
  box(g, 61.5, 24.44, 1.02, 16 * FT + 0.16, 9 * FT + 0.16, 0.08, mat('#111'));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(16 * FT, 9 * FT), new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0', { w: 640, h: 360, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'LED Screen 16′ × 9′' }) }));
  screen.position.set(61.5, 1.1 + 4.5 * FT, 24.5); g.add(screen);
  ['#e8891a', '#2a246a', '#2e9e57', '#c0392b', '#f0c15a', '#1f78b4', '#8e44ad', '#16a085'].forEach((col, i) => {
    const x = 108.9, z = 2.2 + i * 1.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 6), gold); pole.position.set(x, 1.15, z); g.add(pole);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.36), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide })); f.position.set(x - 0.02, 2.05, z + 0.3); f.rotation.y = Math.PI / 2; g.add(f);
  });
}

const MOUNTAIN = [[131.55, 37.9], [132.46, 31.65], [134.36, 25.39], [136.75, 28.66], [138.25, 33.09], [138.03, 42.37], [136.91, 47.99], [134.38, 49.91], [132.77, 46.13]];
const ROCKS = [[125.7, 39.3, 1.9, 3.1], [126.2, 36.4, 1.9, 2.1], [125, 30.25, 1.9, 2.1], [126, 33.8, 1.9, 3.1], [126, 42.8, 1.9, 3.1], [127.3, 46.3, 1.9, 3.1]];
const HATCH = [[47.98, 18.43, 63.45, 23.0], [71.63, 17.09, 82.37, 18.39], [118.88, 17.27, 125.97, 18.43], [127.45, 20.72, 134.54, 21.91], [134.54, 18.46, 149.7, 23.13]];

export default {
  id: 'final', X: same, Z: same, TAGS, BRAND, AREAS,
  start: { x: -10, z: 31.8, yaw: Math.PI / 2 },
  hallBox: [-3, -1, 156, 53.5], shadowHalf: 115,
  buildVenue, buildTour, buildBranding, buildDecor,
  overviewDir: (aspect) => (aspect > 1 ? [0.1, 0.72, 0.78] : [-0.85, 0.7, 0.35]),
  clampPick(pt) { pt.z = Math.min(Math.max(pt.z, 1.2), 51.7); pt.x = Math.min(pt.x, 154); },
  drawMini(g, mx, mz, ms) {
    const rect = (c, r) => { g.fillStyle = c; g.fillRect(mx(r[0]), mz(r[1]), (r[2] - r[0]) * ms, (r[3] - r[1]) * ms); };
    const poly = (c, P) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p[0]), mz(p[1]))); g.closePath(); g.fill(); };
    rect('#8f9097', [4.57, 0.81, 118.48, 52.0]); rect('#e6e3da', [118.48, 0.2, 154.25, 52.0]); rect('#f52e37', [-0.87, 25.31, 4.46, 38.26]);
    AREAS.slice().sort((a, b) => (b.r[2] - b.r[0]) * (b.r[3] - b.r[1]) - (a.r[2] - a.r[0]) * (a.r[3] - a.r[1])).forEach((a) => { if (a.c && !a.poly) rect(a.c, a.r); });
    poly('#ffa582', VISTARA); g.fillStyle = '#ff421a'; g.beginPath(); g.arc(mx(35.6), mz(35.9), 0.9 * ms, 0, Math.PI * 2); g.fill();
    HATCH.forEach((r) => rect('#eee98a', r));
    poly('#bfe9f5', MOUNTAIN); ROCKS.forEach(([x, z, rx, rz]) => { g.fillStyle = '#b9b9b9'; g.beginPath(); g.ellipse(mx(x), mz(z), rx * ms, rz * ms, 0, 0, Math.PI * 2); g.fill(); });
  },
};
