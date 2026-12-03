// Naveed model: the Sweet Home 3D layout "VK 5.0 Layout 3D" (PDF printed 3 Dec 2026).
// Geometry is the layout's own 3D file, with the rooms that moved in the new PDF shifted to match it.
// Plan coordinates are metres: x runs left to right and z top to bottom, exactly as on the PDF.
import { THREE, mat, box, flatLabel, signTexture, canvasTexture, FONT, DISPLAY } from '../util.js';
import { brandWalls } from '../brand.js';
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
export const AREAS = [
  A('Registration Area', '24 × 62 ft', [12.21, 4.85, 19.46, 23.06], R, { c: '#32c1ff' }),
  A('Office', '21 × 30 ft', [19.5, 4.88, 28.6, 11.45], R, { c: '#bcc6ff' }),
  A('Media Room', '18 × 40 ft', [28.54, 4.87, 40.68, 10.35], R, { c: '#9affac' }),
  A('Media Byte Lounge', '18 × 40 ft', [40.75, 4.87, 52.89, 10.35], R, { c: '#9affac' }),
  A('First Aid', '18 × 18 ft', [52.93, 4.87, 58.42, 10.33], R, { c: '#bcc6ff' }),
  A('Introduction Area', '35 × 60 ft', [19.39, 11.09, 37.6, 23.16], R, { c: '#9affac' }),
  A('Dhruv Khel', '35 × 38 ft', [37.83, 11.26, 48.17, 23.1], R, { c: '#bcc6ff', at: [43.6, 14.6], w: 8 }),
  A('Nyay Setu', '18 × 40 ft', [47.95, 11.17, 58.54, 18.26], R, { c: '#bcc6ff' }),
  A('Podcast Room 1', '18 × 24 ft', [67.23, 1.09, 74.55, 6.57], R, { c: '#bcc6ff' }),
  A('Podcast Room 2', '18 × 24 ft', [74.51, 1.09, 81.83, 6.57], R, { c: '#bcc6ff' }),
  A('RTD – Round Table Deliberation', '89 × 39 ft', [82.47, 1.09, 109.57, 13.1], R, { c: '#ffdfa9', pen: true, at: [92.5, 7.1], w: 15 }),
  A('Sahab Ji Khand', '30 × 40 ft', [109.81, 1.12, 118.91, 12.89], R, { c: '#ffdfa9' }),
  A('VIP Lounge and dining', '40 × 40 ft', [118.97, 1.12, 131.11, 12.89], R, { c: '#7f7fff' }),
  A('VIP Wash Room', '', [131.51, 1.12, 135.15, 12.59], R, { c: '#7f7fff' }),
  A('Public Washroom', '', [135.23, 1.23, 154.35, 12.25], R, { c: '#f1f1f1' }),
  A('Inventory Room', '40 × 18 ft', [71.67, 18.39, 82.39, 23.62], R, { c: '#ff5c51', light: 1 }),
  A('GG Khand', '20 × 40 ft', [88.47, 17.23, 100.46, 23.27], R, { c: '#ffdfa9' }),
  A('Sadhu ji Khand', '20 × 30 ft', [100.48, 17.23, 109.58, 23.27], R, { c: '#ffad2c' }),
  A('Sadhvi ji Khand', '20 × 30 ft', [109.55, 17.23, 118.57, 23.27], R, { c: '#ffad2c' }),
  A('Sadhvi ji wada', '15 × 23 ft', [118.68, 18.68, 125.73, 23.0], R, { c: '#7f7fff' }),
  A('Sadhu ji wada', '18 × 18 ft', [149.78, 18.42, 154.25, 23.08], R, { c: '#7f7fff' }),
  A('Multipurpose Room', '25 × 80 ft', [71.77, 23.72, 79.4, 48.61], R, { c: '#ffdfa9', pen: true }),
  A('Main Sabha Khand', 'About 131 × 93 ft in front of the stage', [79.4, 23.3, 134.3, 51.6], R, { c: '#8f9097', pen: true, light: 1, at: [99, 37.6], w: 26, h: 5.4 }),
  A('Stage', '20 × 72 × 4 ft', [119.48, 26.57, 125.58, 48.67], R, { c: '#ffce8e', h: 5.4, y: 1.25 }),
  A('Mountain Area', '9,000 sq ft', [134.3, 23.2, 154.2, 51.6], R, { c: '#c9c6bd', at: [144.2, 37.5], w: 14 }),
  A('VK Exhibition', '7 showcases around the Central Vistara', [9.2, 22.85, 68.95, 49.05], E, { c: '#8f9097', pen: true, light: 1, at: [53, 36.3], w: 17, h: 5.2 }),
  A('Showcase 7', '40 × 20 ft · top row, left', [18.84, 23.88, 31.12, 30.04], E, { c: '#ffa582', h: 5, at: [25, 28.5], w: 8, y: 0.16 }),
  A('Showcase 1', '40 × 20 ft · top row, middle', [41.55, 24.1, 53.82, 30.26], E, { c: '#ffa582', h: 5, at: [47.7, 28.7], w: 8, y: 0.16 }),
  A('Showcase 2', '40 × 20 ft · top row, right', [55.33, 24.17, 67.61, 30.34], E, { c: '#ffa582', h: 5, at: [61.5, 28.8], w: 9, y: 0.16 }),
  A('Showcase 6', '40 × 20 ft · west side', [9.86, 29.73, 16.02, 42.01], E, { c: '#ffa582', h: 5, at: [14.5, 35.85], w: 8, rot: 1, y: 0.16 }),
  A('Showcase 5', '40 × 20 ft · bottom row, left', [18.9, 42.08, 31.17, 48.25], E, { c: '#ffa582', h: 5, at: [25, 43.6], w: 9, y: 0.16 }),
  A('Showcase 4', '40 × 20 ft · bottom row, middle', [40.17, 42.36, 52.45, 48.52], E, { c: '#ffa582', h: 5, at: [46.3, 43.9], w: 9, y: 0.16 }),
  A('Showcase 3', '40 × 20 ft · bottom row, right', [55.38, 42.65, 67.66, 48.81], E, { c: '#ffa582', h: 5, at: [61.5, 44.2], w: 9, y: 0.16 }),
  A('Central Vistara and Bridge', '37 ft across · ramps, platform 8 ft up, cave below', [29.6, 19.0, 43.0, 41.5], E, { c: '#ffa582', h: 5, at: [35.3, 38.4], w: 5, y: 0.14, label: 'Central Vistara' }),
  A('Main Entrance', 'Open west side, in front of the hero wall', [-14, 23.7, 9.1, 51.6], C, { h: 6, noLabel: 1 }),
  A('Entry corridor, west (8 ft)', 'Between the entrance wall W6 and the Registration front W4', [4.6, 3.9, 12.1, 25.9], C, { c: '#ffffa6', h: 5, noLabel: 1 }),
  A('Entry corridor, north (8 ft)', 'Along the north wall W3 · 200 ft', [4.6, 0.3, 65.9, 4.6], C, { c: '#ffffa6', h: 5, at: [36, 2.6], w: 9, label: '8 ft corridor', sub0: 1 }),
  A('Corridor to the Podcast Rooms and RTD', '', [64.66, 1.43, 82.48, 13.02], C, { c: '#ffffa6', noLabel: 1 }),
  A('Central corridor (13′6″)', 'Between the RTD block and the Khands', [79.55, 13.03, 135.41, 17.15], C, { c: '#ffffa6', at: [107, 15.1], w: 10, label: '13′6″ corridor', sub0: 1 }),
  A('South corridor (8′6″)', 'Between the outside wall W1 and the exhibition wall W2', [9.2, 49.0, 71.7, 51.65], C, { c: '#c9c6bd', h: 5, noLabel: 1 }),
];

// name signs over doors: text, x, z, 1 = door in a wall that runs top-to-bottom on the plan
const DOORS = [
  ['Introduction Area', 19.5, 12.9, 1], ['VK Exhibition', 35.4, 23.1, 0], ['Media Room', 34.05, 10.31, 0], ['Media Byte Lounge', 44.85, 10.31, 0],
  ['First Aid', 58.37, 7.35, 1], ['Nyay Setu', 48.15, 12.65, 1], ['Nyay Setu', 58.5, 16.95, 1], ['Podcast Room 1', 71.23, 6.52, 0], ['Podcast Room 2', 78.5, 6.52, 0],
  ['RTD · Entry', 82.45, 11.7, 1], ['Sahab Ji Khand', 114.8, 12.8, 0], ['VIP Lounge', 125.6, 12.8, 0], ['Public Washroom', 145.65, 12.15, 0],
  ['GG Khand', 93.9, 17.3, 0], ['Sadhu ji Khand', 104.6, 17.3, 0], ['Sadhvi ji Khand', 113.75, 17.3, 0], ['Sadhu ji wada', 151.8, 18.47, 0],
  ['Inventory Room', 71.77, 21.25, 1], ['Multipurpose Room', 71.77, 25.15, 1],
];

export const TAGS = [
  ['Main Sabha Khand', [99, 37.6], 1], ['VK Exhibition', [53, 36.3], 1], ['RTD – Round Table Deliberation', [96, 7.1], 1], ['Multipurpose Room', [75.6, 36], 1],
  ['Registration Area', [15.8, 14]], ['Introduction Area', [28.5, 17.2]], ['Dhruv Khel', [43, 15]], ['Nyay Setu', [53.2, 14.7]], ['Stage', [122.5, 37.6]],
  ['Central Vistara', [35.4, 35.7]], ['Mountain Area', [144.2, 37.5]], ['VIP Lounge and dining', [125, 7]], ['Khands', [104, 20.2]], ['Main Entrance', [0.5, 30]],
];

// ---------------------------------------------------------------- venue
function hull(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = [];
  for (const p of P) { while (L.length >= 2 && cr(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (U.length >= 2 && cr(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); }
  L.pop(); U.pop(); return L.concat(U);
}
const NO_COLLIDE = /^(Railing|glass_door|Dunlop|Table|Triangle_#237|Triangle_#252|Box_#224|Box_#225|Box_#253)/;

function buildVenue(ctx) {
  const { scene } = ctx;
  ctx.size = { W, D: DEP };
  const venue = new THREE.Group(); scene.add(venue);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 700), mat('#c9c6b8'));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, -0.06, DEP / 2); ground.receiveShadow = true; venue.add(ground);

  venue.add(glbScene); venue.updateMatrixWorld(true);
  const root = glbScene.children[0], lit = new Map(), v = new THREE.Vector3(), furniture = [];
  root.children.slice().forEach((node) => {
    const kind = node.userData.kind, pts = []; let y0 = Infinity, y1 = -Infinity;
    if (kind === 'ground') { node.visible = false; return; }
    node.traverse((m) => {
      if (!m.isMesh) return;
      const src = m.material;
      if (!lit.has(src)) { const s = new THREE.MeshStandardMaterial({ color: src.color.clone(), map: src.map || null, transparent: src.transparent, opacity: src.opacity, side: THREE.DoubleSide, roughness: 0.92 }); s.userData.linear = true; lit.set(src, s); }   // colours in the layout file are already linear
      m.material = lit.get(src); m.receiveShadow = true;
      const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 400));
      for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); pts.push([v.x, v.z]); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    });
    if (!pts.length) return;
    const tall = y1 - Math.max(y0, 0) > 0.25;
    node.traverse((m) => { if (m.isMesh) m.castShadow = tall && kind !== 'ground' && kind !== 'ground-in'; });
    if (/^(Dunlop|Table)/.test(node.name)) furniture.push(node);
    if ((kind === 'wall' || kind === 'piece') && y1 >= 1.0 && y0 < 1.5 && !NO_COLLIDE.test(node.name)) {
      const h = hull(pts);
      h.forEach((p, i) => { const q = h[(i + 1) % h.length]; ctx.colliders.push({ x1: p[0], z1: p[1], x2: q[0], z2: q[1], r: 0.02, top: y1 }); });
    }
  });
  furniture.forEach((n) => ctx.groups.chairs.attach(n));
  [[-25, -15, 180, -15], [-25, 70, 180, 70], [-25, -15, -25, 70], [180, -15, 180, 70]].forEach(([x1, z1, x2, z2]) => ctx.colliders.push({ x1, z1, x2, z2, r: 0.05 }));

  // bridge: ramp from Dhruv Khel, platform 8 ft up, ramp down to the Central Vistara
  const A0 = { x: 41.875, z: 19.755, h: 0.2 }, A1 = { x: 39.05, z: 24.65, h: 2.48 }, B1 = { x: 37.675, z: 27.04, h: 2.48 }, B0 = { x: 34.85, z: 31.935, h: 0.2 };
  const deck = (a, b, w, ext) => ctx.decks.push({ ax: a.x, az: a.z, ah: a.h, bx: b.x, bz: b.z, bh: b.h, w, ext });
  deck(A0, A1, 1.83, 0.3); deck(Object.assign({}, A1, { h: 2.54 }), Object.assign({}, B1, { h: 2.54 }), 4.9, 0.12); deck(B1, B0, 1.83, 0.3);

  // names on the floor
  const labels = ctx.groups.labels;
  AREAS.forEach((a) => {
    if (a.noLabel) return;
    const [x0, z0, x1, z1] = a.r, w = x1 - x0, d = z1 - z0, rot = a.rot !== undefined ? !!a.rot : (!a.at && d > w * 1.25);
    const cx = a.at ? a.at[0] : (x0 + x1) / 2, cz = a.at ? a.at[1] : (z0 + z1) / 2;
    flatLabel(labels, a.label || a.name, a.sub0 ? '' : (a.label ? a.sub.split(' · ')[0] : a.sub.split(' · ')[0]), cx, cz, a.w || (rot ? d : w) * 0.86, a.w ? 3.4 : (rot ? w : d) * 0.8, rot,
      { pen: !!a.pen, color: a.light ? '#ffffff' : '#1c1b3a', halo: a.light ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)', y: a.y || (a.group === R ? 0.14 : 0.07) });
  });

  // name signs over the doors
  const ink = mat(INK);
  DOORS.forEach(([text, x, z, vertical]) => {
    const face = new THREE.MeshBasicMaterial({ map: signTexture(text, { w: 512, h: 112 }) });
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.2), [ink, ink, ink, ink, face, face]);
    s.position.set(x, 2.72, z); if (vertical) s.rotation.y = Math.PI / 2; s.castShadow = true; venue.add(s);
  });
  return venue;
}

// ---------------------------------------------------------------- tour
const S = (n, sub, look) => ({ n, sub, look });
const TOUR = [
  { p: [-10, 30], stop: S('Main Entrance', 'Gate on the west side · hero wall W5 ahead on the right', [9.2, 37]) },
  { p: [-6, 21.5], stop: S('W6 · Entrance wall, outside face', '44′ × 12′ welcome visual beside the gate', [4.3, 13.5]) },
  { p: [1, 27.2] }, { p: [7.4, 26.3] },
  { p: [8.9, 21], stop: S('W6 · Entrance wall, inside face', '75 ft wall · 3 panels, 20′ × 8′', [4.54, 10]) },
  { p: [8.3, 12.5], stop: S('W4 · Registration front', 'Open counter · one header band, 42′ × 3′', [12.2, 16.5]) },
  { p: [9.2, 6.2] }, { p: [15.8, 6.2] },
  { p: [15.8, 14], stop: S('Registration Area', '24 × 62 ft', [13, 18]) },
  { p: [16.8, 12.9] }, { p: [21.5, 12.9] },
  { p: [27, 17.6], stop: S('Introduction Area', '35 × 60 ft', [30, 11.3]) },
  { p: [35.4, 21.6] }, { p: [35.4, 23.6] },
  { p: [35.75, 24.5], stop: S('VK Exhibition · the cave', 'Entry runs under the bridge platform', [39.6, 26.6]) },
  { p: [39.6, 26.55] }, { p: [40.65, 27.85] }, { p: [41.0, 31.6] },
  { p: [47.7, 31.8], stop: S('Showcase 1', '40 × 20 ft · top row, middle · first on the visitor route', [47.7, 27]) },
  { p: [61.5, 31.9], stop: S('Showcase 2', '40 × 20 ft · top row, right', [61.5, 27]) },
  { p: [61.5, 41.1], stop: S('Showcase 3', '40 × 20 ft · bottom row, right', [61.5, 46]) },
  { p: [46.3, 40.8], stop: S('Showcase 4', '40 × 20 ft · bottom row, middle', [46.3, 45.8]) },
  { p: [42.0, 41.7] }, { p: [33, 42.2] },
  { p: [25, 40.5], stop: S('Showcase 5', '40 × 20 ft · bottom row, left', [25, 45.5]) },
  { p: [18.6, 35.85], stop: S('Showcase 6', '40 × 20 ft · west side', [12, 35.85]) },
  { p: [25, 32.3], stop: S('Showcase 7', '40 × 20 ft · top row, left · last before the Central Vistara', [25, 27]) },
  { p: [31.8, 31.0] }, { p: [33.9, 30.0] },
  { p: [34.75, 31.0], h: 0.5 }, { p: [34.85, 31.935], h: 0.2 }, { p: [34.55, 32.455] }, { p: [35.6, 33.3] },
  { p: [37.4, 33.6], stop: S('Central Vistara', '37 ft across · walk round it clockwise, then take the ramp up to the bridge', [35.6, 36.0]) },
  { p: [38.3, 36.4] }, { p: [35.6, 38.6] }, { p: [33.2, 35.7] }, { p: [34.55, 32.455] },
  { p: [34.85, 31.935], h: 0.2 }, { p: [37.675, 27.04], h: 2.48 },
  { p: [38.36, 25.85], h: 2.54, stop: S('The Bridge', 'Platform 8 ft above the floor · the cave is underneath', [41.9, 19.8]) },
  { p: [39.05, 24.65], h: 2.48 }, { p: [41.875, 19.755], h: 0.2 }, { p: [42.3, 19.0] },
  { p: [43.5, 16.5], stop: S('Dhruv Khel', '35 × 38 ft · reached over the bridge', [45, 12.5]) },
  { p: [46.5, 12.7] }, { p: [49.8, 12.7] },
  { p: [53, 14.6], stop: S('Nyay Setu', '18 × 40 ft', [53, 11.4]) },
  { p: [57.3, 16.95] }, { p: [60.6, 16.95] }, { p: [66.5, 19] },
  { p: [69.5, 21.25], stop: S('Inventory Room', '40 × 18 ft', [76, 21.25]) },
  { p: [70.3, 23.4] }, { p: [70.3, 25.15] }, { p: [73, 25.15] },
  { p: [75.6, 26.3], stop: S('Multipurpose Room', '25 × 80 ft', [75.6, 40]) },
  { p: [73, 25.15] }, { p: [70.3, 25.15] }, { p: [70.3, 23.2] }, { p: [66, 19] }, { p: [61.6, 12] },
  { p: [60.7, 7.35], stop: S('First Aid', '18 × 18 ft · Media Byte Lounge, Media Room and Office are in the same row', [56, 7.35]) },
  { p: [62, 3.7] },
  { p: [62.6, 2.9], stop: S('W3 · North corridor wall', '200 ft wall · 11 panels, 16′ × 8′', [44, 0.9]) },
  { p: [65.9, 2.8] }, { p: [65.9, 11.6] },
  { p: [71.23, 11.6], stop: S('W8 · Podcast Rooms wall', '48 ft wall · 17′ × 6′ panel between the doors, 9′ and 7′ panels at the ends', [74.5, 6.6]) },
  { p: [71.23, 8.2], stop: S('Podcast Room 1', '18 × 24 ft · Podcast Room 2 is next door', [71.23, 3.5]) },
  { p: [71.23, 11.6] }, { p: [81.2, 11.7] }, { p: [84.2, 11.7] },
  { p: [88, 9.5], stop: S('RTD – Round Table Deliberation', '89 × 39 ft · U-shaped table with 13 seats', [104, 6.8]) },
  { p: [84.2, 11.7] }, { p: [81.2, 11.7] }, { p: [81.2, 15.1] },
  { p: [93.9, 15.2], stop: S('GG Khand · wall W12', '20 × 40 ft · W12: 12′ × 7′ and 15′ × 7′ panels beside the door', [93.9, 20.5]) },
  { p: [98.5, 15.2], stop: S('W9 · RTD wall', '89 ft wall on the central corridor · 5 panels, 15′ × 8′', [98.5, 13.1]) },
  { p: [104.6, 15.2], stop: S('Sadhu ji Khand · wall W13', '20 × 30 ft · W13 runs along both Khands: 4 panels, 7′ high', [104.6, 20.5]) },
  { p: [113.75, 15.2], stop: S('Sadhvi ji Khand', '20 × 30 ft · Sadhvi ji wada (15 × 23 ft) opens off it', [113.75, 20.5]) },
  { p: [114.8, 14.8], stop: S('Sahab Ji Khand · wall W10', '30 × 40 ft · W10: 11′ × 7′ and 9′ × 7′ panels beside the door', [114.8, 7]) },
  { p: [125.6, 14.9], stop: S('VIP Lounge and dining · wall W11', '40 × 40 ft · W11: 15′ × 7′ and 12′ × 7′ panels beside the door', [125.6, 7]) },
  { p: [136.5, 15.2] },
  { p: [145.65, 14.8], stop: S('Public Washroom', 'At the east end of the corridor', [145.65, 7]) },
  { p: [151.8, 16.4], stop: S('Sadhu ji wada', '18 × 18 ft', [151.8, 20.8]) },
  { p: [136, 15.4] },
  { p: [131, 16.4], stop: S('W14 · Service wall', '23.5 ft wall beside the Sadhvi ji wada · one 20′ × 7′ panel', [131, 20.7]) },
  { p: [126.75, 15.6] }, { p: [126.65, 22.6] }, { p: [128.5, 26.5] },
  { p: [141, 27.6], stop: S('W15 · Service block wall', '49.5 ft wall facing the Mountain Area · 3 panels, 14′ × 7′', [142, 23.1]) },
  { p: [140, 33], stop: S('Mountain Area', '9,000 sq ft · behind the stage', [149, 39]) },
  { p: [129, 25.2] }, { p: [122.5, 24.85] }, { p: [112, 25.5] },
  { p: [97, 37.6], stop: S('Main Sabha Khand', 'About 131 × 93 ft in front of the stage · no seating drawn on this plan', [121, 37.6]) },
  { p: [113.5, 37.6], stop: S('Stage', '20 × 72 ft · 4 ft high', [122.5, 37.6]) },
  { p: [104, 43.5], stop: S('W1 · Outside wall, Sabha stretch', '5 panels, 16′ × 10′, with drape bays between · bottom edge 3′', [112, 51.6]) },
  { p: [87, 45.5], stop: S('W7 · Multipurpose Room wall', '82 ft wall facing the Sabha · 4 panels, 18′ × 8′', [79.4, 36]) },
  { p: [82, 50.2] }, { p: [70.5, 50.3] },
  { p: [66, 49.8], stop: S('8′6″ corridor · W1 on the left', 'Outside wall · 11 story panels, 16′ × 8′', [52, 51.5]) },
  { p: [56, 50.3] }, { p: [46, 50.3] },
  { p: [43, 50.9], stop: S('8′6″ corridor · W2 on the right', 'Exhibition side wall · 9 quote panels, 20′ × 10′', [30, 49.1]) },
  { p: [38, 50.3] }, { p: [7.5, 50.3] }, { p: [3.5, 45] },
  { p: [0.5, 39.7], stop: S('W5 · Exhibition front (hero wall)', '61 ft wall · 36′ × 12′ hero panel, a 9′ × 12′ panel each side · end of the tour', [9.2, 39.7]) },
  { p: [-2.5, 35.5] },
  { p: [-7.5, 30.6], stop: S('Way out', 'Visitors leave by the Main Entrance, as marked on the print', [-16, 30]) },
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
  const cave = stops.find((s) => s.n.startsWith('VK Exhibition')), vis = stops.find((s) => s.n === 'Central Vistara');
  return { pts, cum, length, stops, at, nearest, route: { from: cave.s - 2, to: vis.s, at } };
}

// ---------------------------------------------------------------- branding walls (offsets in ft from point a)
const JOURNEY = ['Welcome to VK 5.0', 'Vasudhaiva Kutumbakam Ki Oar', 'VK 1.0', 'VK 2.0', 'VK 3.0', 'VK 4.0', 'VK 5.0 · What is new', 'Dhruv Tatvam', 'Vasudha Dialogues', 'Nyay Setu', 'Organisers and supporters'];
const ARRIVAL = ['Swagatam · Welcome', 'VK 5.0 · 13–17 January 2027', 'Venue map · You are here', 'Programme at a glance', 'Speakers and guests', 'Tattva Samvad', 'Setu Challenge 2027', 'Media rooms and Office', 'First Aid', 'Podcast Rooms →', 'RTD · Round Table Deliberation →'];
const PILLARS = ['Law', 'Finance', 'Education', 'Governance'];
const w1 = JOURNEY.map((t, i) => ({ s: 15.2 + i * 18, w: 16, h: 8, bot: 2, kind: 'story', t, no: i + 1 }));
w1.push({ s: 224.5, w: 16, h: 10, bot: 3, kind: 'pillar', t: 'Today’s sessions', no: 1 });
for (let i = 0; i < 7; i++) w1.push(i % 2 ? { s: 246.9 + i * 18 + 1, w: 14, h: 13, bot: 0.5, kind: 'drape', t: '' } : { s: 246.9 + i * 18, w: 16, h: 10, bot: 3, kind: 'pillar', t: PILLARS[i / 2], no: i / 2 + 2 });
const n3 = (() => { const dx = 65.87 - 4.91, dz = 0.71 - 1.02, l = Math.hypot(dx, dz); return [-dz / l, dx / l]; })();

export const BRAND = [
  {
    id: 'W1', name: 'Outside wall, south side', a: [4.73, 51.61], b: [125.58, 51.61], n: [0, -1], hFt: 16, lenFt: 396.5, back: 0.25,
    where: 'The long outer wall at the bottom of the plan, from the entrance end to the back of the stage. Branded on its inner face.',
    rows: [
      ['Wall', '396 ft long. The 3D layout draws it 10 ft high; it is shown raised to 16 ft to carry the panels.'],
      ['Corridor stretch (197 ft, beside the exhibition)', '11 story panels, 16′ wide × 8′ high. Bottom edge 2′ above the floor.'],
      ['Sabha stretch (about 150 ft)', '5 panels, 16′ wide × 10′ high. Bottom edge 3′ so seated heads do not hide it. The 3 bays between get ivory drapes (14′ × 13′) with a 3′ × 10′ saffron banner.'],
      ['Space between panels', '2′ between panels. This layout shows no columns, so the 18′ rhythm is set by the panels themselves.'],
      ['Content idea', 'Corridor: the VK journey, VK 1.0 to VK 5.0. Sabha: one panel per pillar (Law, Finance, Education, Governance) and the day’s sessions at the back.'],
      ['Add', 'Warm LED uplighter between panels · planters in the Sabha stretch only, because the corridor is narrow'],
    ],
    panels: w1,
  },
  {
    id: 'W2', name: 'Exhibition side wall (8′6″ corridor)', a: [9.23, 49.02], b: [69.29, 49.02], n: [0, 1], hFt: 16, lenFt: 197, back: 0.2,
    where: 'The exhibition’s south drape line, facing the corridor along the outside wall.',
    rows: [
      ['Wall', '197 ft long × 16 ft high drapes'],
      ['Panels', '9 fabric panels, 20′ wide × 10′ high. Bottom edge 3′ above the floor.'],
      ['Space between panels', '2′ gap, 6″ margin at each end'],
      ['Content idea', 'A quote wall: one line and one line drawing per panel. The corridor is only 8′6″ wide, so keep words in the 3′ to 7′ band and avoid dense text.'],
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
      ['Content idea', 'An arrival walk: welcome, dates, venue map, programme, speakers, then signs to the Media rooms, First Aid, Podcast Rooms and the RTD.'],
      ['Add', 'Planter in the gap after every third panel (after panels 3, 6 and 9) · a 2′ × 7′ direction totem at each end'],
    ],
    panels: ARRIVAL.map((t, i) => ({ s: 1 + i * 18, w: 16, h: 8, bot: 2, kind: i === 2 ? 'map' : 'story', t, no: i + 1 })),
  },
  {
    id: 'W4', name: 'Registration front', a: [12.21, 4.85], b: [12.21, 23.06], n: [-1, 0], hFt: 11, lenFt: 59.5, back: 0.9,
    where: 'The open west side of the Registration Area, facing the entry corridor. There is no wall here on the plan, so the branding is a counter and a header band.',
    rows: [
      ['Front', '59.5 ft opening, with a 9 ft walk-through gap kept at each end'],
      ['Header band', '1 no., 42′ wide × 3′ high, hung with its bottom edge 8′ above the floor'],
      ['Content idea', 'REGISTRATION, with the welcome line and the name ranges for each counter below it.'],
      ['Add', 'Queue posts and rope · two planters · standees (3′ × 6′) for the day’s sessions'],
    ],
    panels: [
      { s: 8.75, w: 42, h: 3, bot: 8, kind: 'band', t: 'REGISTRATION' },
    ],
  },
  {
    id: 'W5', name: 'Exhibition front (hero wall)', a: [9.22, 30.4], b: [9.22, 48.9], n: [-1, 0], hFt: 16, lenFt: 60.5, back: 0.25,
    where: 'The exhibition’s west drape line, facing the open entrance side. This is the first wall every visitor sees.',
    rows: [
      ['Wall', '60.5 ft long × 16 ft high drapes'],
      ['Panels', 'One hero panel 36′ wide × 12′ high in the centre, with a 9′ × 12′ panel on each side. Bottom edge 2′ above the floor.'],
      ['Space between panels', '2′ gaps, 1′3″ margin at each end'],
      ['Content idea', 'Centre: VK 5.0 key visual with title, dates and venue. Sides: the theme line and the organisers and supporters. The 34 ft diagonal drape beside it can carry the theme line as well.'],
      ['Add', 'Selfie point with 4 ft tall letters 9 ft in front of the wall · uplighters every 8 ft · planters at both ends'],
    ],
    panels: [
      { s: 1.25, w: 9, h: 12, bot: 2, kind: 'story', t: 'Vasudhaiva Kutumbakam Ki Oar', no: 1 },
      { s: 12.25, w: 36, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' },
      { s: 50.25, w: 9, h: 12, bot: 2, kind: 'logo', t: 'Supporters' },
    ],
  },
  {
    id: 'W6', name: 'Entrance wall, left of the gate', a: [4.54, 0.68], b: [4.54, 23.62], n: [1, 0], hFt: 16, lenFt: 75.5, back: 0.12,
    where: 'The outer wall on the entrance side, north of the open gate. Both faces are useful: outside for arrival, inside facing Registration.',
    rows: [
      ['Wall', '75 ft long. Drawn 10 ft high in the layout; shown raised to 16 ft.'],
      ['Outside face', 'One 44′ × 12′ welcome visual beside the gate and one 20′ × 12′ panel next to it. Bottom edge 2′.'],
      ['Inside face', 'Three panels, 20′ wide × 8′ high, 3′ gaps. Bottom edge 2′.'],
      ['Content idea', 'Outside: event title and dates, readable from the approach. Inside: thank you, supporters, and what is on tomorrow.'],
      ['Add', 'Entrance arch 30′ wide × 18′ high at the gate · welcome runner carpet · 10 feather flags (12 ft) along the approach'],
    ],
    panels: [
      { s: 4.75, w: 20, h: 8, bot: 2, kind: 'story', t: 'Thank you for visiting', no: 1 },
      { s: 27.75, w: 20, h: 8, bot: 2, kind: 'logo', t: 'Supporters', no: 2 },
      { s: 50.75, w: 20, h: 8, bot: 2, kind: 'story', t: 'Tomorrow at VK 5.0', no: 3 },
    ],
    outside: { a: [4.31, 0.68], n: [-1, 0], panels: [{ s: 4.25, w: 20, h: 12, bot: 2, kind: 'story', t: '13–17 January 2027' }, { s: 27.25, w: 44, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' }] },
  },
  {
    id: 'W7', name: 'Multipurpose Room wall facing the Sabha', a: [79.37, 23.72], b: [79.37, 48.61], n: [1, 0], hFt: 10, lenFt: 81.5, back: 0.2,
    where: 'East wall of the Multipurpose Room, at the back of the Main Sabha.',
    rows: [
      ['Wall', '81.5 ft long × 10 ft high partition'],
      ['Panels', '4 panels, 18′ wide × 8′ high. Bottom edge 1′ above the floor.'],
      ['Space between panels', '2′ gap, 1′9″ margin at each end'],
      ['Content idea', 'Speakers of the day, session timetable, Vasudha Dialogues recording schedule, and a photo wall of earlier editions.'],
      ['Add', 'Two water stations and four standing tables in front of the wall'],
    ],
    panels: ['Speakers of the day', 'Session timetable', 'Vasudha Dialogues', 'Earlier editions'].map((t, i) => ({ s: 1.75 + i * 20, w: 18, h: 8, bot: 1, kind: 'story', t, no: i + 1 })),
  },
  // ---- walls added from the second pen-marked print (central corridor block)
  {
    id: 'W8', name: 'Podcast Rooms wall', a: [67.24, 6.6], b: [81.86, 6.6], n: [0, 1], hFt: 8, lenFt: 48, back: 0.2,
    where: 'South wall of Podcast Room 1 and 2, facing the corridor that leads to the RTD.',
    rows: [
      ['Wall', '48 ft long × 8 ft high (8′2″ in the layout file) · 2 doors, one per room'],
      ['Panels', 'One 17′ × 6′ panel between the doors, a 9′ × 6′ panel at the west end and a 7′ × 6′ panel at the east end. Bottom edge 1′ above the floor.'],
      ['Space between panels', 'Set by the doors: about 6″ clear of each door frame'],
      ['Content idea', 'Centre: Vasudha Dialogues recording schedule. Ends: room name and “Recording in progress” notice.'],
      ['Add', '“On air” light box (2′ × 1′) over each door · quiet-zone standee (3′ × 6′) at the corridor corner'],
    ],
    panels: [
      { s: 1.0, w: 9, h: 6, bot: 1, kind: 'story', t: 'Podcast Room 1', no: 1 },
      { s: 16.5, w: 17, h: 6, bot: 1, kind: 'story', t: 'Vasudha Dialogues · recording schedule', no: 2 },
      { s: 40.1, w: 7, h: 6, bot: 1, kind: 'story', t: 'Podcast Room 2', no: 3 },
    ],
  },
  {
    id: 'W9', name: 'RTD wall on the central corridor', a: [82.52, 13.11], b: [109.62, 13.11], n: [0, 1], hFt: 15, lenFt: 89, back: 0.25,
    where: 'South wall of the RTD, facing the 13′6″ central corridor. No door on this wall in the layout.',
    rows: [
      ['Wall', '89 ft long × 15 ft high (15′5″ in the layout file)'],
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
    where: 'South wall of the VIP Lounge and dining and the VIP Wash Room, on the north side of the central corridor.',
    rows: [
      ['Wall', '53 ft long × 10 ft high · VIP Lounge door and VIP Wash Room door'],
      ['Panels', 'A 15′ × 7′ panel west of the lounge door and a 12′ × 7′ panel east of it. Bottom edge 1′6″ above the floor. The wash room front (last 12 ft) stays clear.'],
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
    id: 'W14', name: 'Service wall beside the Sadhvi ji wada', a: [127.45, 20.72], b: [134.54, 20.72], n: [0, -1], hFt: 10, lenFt: 23.5, back: 1.3,
    where: 'North face of the long box east of the Sadhvi ji wada. It faces the central corridor.',
    rows: [
      ['Wall', '23.5 ft long × 10 ft high × about 4 ft deep (a solid box in the layout file)'],
      ['Panels', 'One panel, 20′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '1′8″ margin at each end'],
      ['Content idea', 'Programme at a glance for the day, so guests leaving the VIP Lounge and the rooms see it.'],
      ['Add', 'Uplighter at each end'],
    ],
    panels: [{ s: 1.65, w: 20, h: 7, bot: 1.5, kind: 'story', t: 'Programme at a glance', no: 1 }],
  },
  {
    id: 'W15', name: 'Service block wall facing the Mountain Area', a: [134.54, 23.13], b: [149.7, 23.13], n: [0, 1], hFt: 10, lenFt: 49.5, back: 4.8,
    where: 'South face of the hatched block beside the Sadhu ji wada. It faces the Mountain Area. The pen line here has no number on the print; it is numbered W15 for now.',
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
  const raise = (x1, z1, x2, z2) => { const len = Math.hypot(x2 - x1, z2 - z1); const m = box(g, (x1 + x2) / 2, (z1 + z2) / 2, 3.05, len, 16 * FT - 3.05, 0.2, wallMat, -Math.atan2(z2 - z1, x2 - x1)); m.userData.wallKey = null; };
  raise(4.56, 0.9, 154.17, 0.15); raise(4.73, 51.635, 154.5, 51.635); raise(4.425, 0.68, 4.425, 23.62); raise(154.25, 0.15, 154.33, 51.61);
  brandWalls(ctx, BRAND, { X: same, Z: same, perFt: FT });
  // header beam and posts for the Registration band
  const ink = mat(INK);
  box(g, 12.32, 13.955, 8 * FT - 0.05, 0.22, 3 * FT + 0.1, 42 * FT + 0.3, ink);
  [7.45, 20.46].forEach((z) => box(g, 12.32, z, 0, 0.22, 8 * FT, 0.22, ink));
}

// ---------------------------------------------------------------- décor and accessories

// Visitor flow as marked by pen on the printed layout. Each entry is a polyline in plan metres.
export const FLOW = [
  { p: [[-9, 29.6], [1, 27.5], [7.6, 26.4]] },
  { p: [[8.9, 25.2], [8.9, 4.2]] },
  { p: [[10.2, 3.5], [64.0, 3.5]] },
  { p: [[65.3, 4.0], [65.3, 14.4]] },
  { p: [[64.4, 7.4], [61.2, 7.4]], n: 1 },
  { p: [[9.6, 6.1], [15.8, 6.1], [15.8, 12.9], [21.5, 12.9], [27, 17.6], [35.4, 21.4], [35.5, 24.3], [39.6, 26.55], [40.65, 27.85], [40.9, 31.5]] },
  { p: [[9.5, 21.9], [11.6, 21.9]], n: 1 },
  { p: [[41.4, 31.6], [66.4, 31.7], [66.4, 41.3], [42, 41.5], [33, 42.0], [17.6, 41.3], [17.6, 31.3], [32.0, 31.1], [34.0, 30.3]] },
  { p: [[36.6, 33.0], [38.3, 35.6], [36.6, 38.5], [33.6, 37.4], [33.4, 34.2]], step: 3.2 },
  { p: [[34.85, 31.935], [37.675, 27.04], [39.05, 24.65], [41.875, 19.755]], air: 1, step: 3.6 },
  { p: [[42.3, 19.0], [43.5, 16.5], [46.5, 12.7], [49.8, 12.7], [53, 14.6], [57.3, 16.95], [68.6, 16.95]] },
  { p: [[71.2, 15.6], [71.2, 7.6]] }, { p: [[78.5, 15.6], [78.5, 7.6]] },
  { p: [[80.2, 11.7], [84.2, 11.7]], n: 1 },
  { p: [[70.4, 15.2], [147.5, 15.2]], step: 7 },
  { p: [[93.9, 15.6], [93.9, 17.6]], n: 1 }, { p: [[104.6, 15.6], [104.6, 17.6]], n: 1 }, { p: [[113.75, 15.6], [113.75, 17.6]], n: 1 },
  { p: [[114.8, 14.7], [114.8, 12.6]], n: 1 }, { p: [[125.6, 14.7], [125.6, 12.6]], n: 1 }, { p: [[133.5, 14.7], [133.5, 12.5]], n: 1 }, { p: [[145.65, 14.7], [145.65, 12.4]], n: 1 },
  { p: [[70.3, 17.6], [70.3, 25.15], [73.6, 25.15]] },
  { p: [[85.5, 16.4], [85.5, 25.6]] },
  { p: [[126.7, 16.4], [126.65, 22.6], [128.5, 26.5], [138.5, 27.6]] },
  { p: [[133.5, 50.3], [8.5, 50.3]], step: 9 },
  { p: [[7.2, 50.0], [3.2, 45.5], [-1.5, 39.5], [-3.5, 32.6], [-9, 31.4]] },
];
// arrow positions along a polyline: [x, z, angle]
export function flowArrows(f, len = 1.9) {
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

function buildDecor(ctx, route) {
  const g = ctx.groups.decor, ink = mat(INK), gold = mat(GOLD, { metalness: 0.5, roughness: 0.35 });
  const m4 = new THREE.Matrix4();

  // visitor-flow arrows painted on the floor
  ctx.flow = FLOW;
  const ash = new THREE.Shape(); [[0.95, 0], [0.15, 0.5], [0.15, 0.17], [-0.95, 0.17], [-0.95, -0.17], [0.15, -0.17], [0.15, -0.5]].forEach(([x, y], i) => (i ? ash.lineTo(x, y) : ash.moveTo(x, y)));
  const ageo = new THREE.ShapeGeometry(ash); ageo.rotateX(-Math.PI / 2);
  const amat = new THREE.MeshBasicMaterial({ color: 0x1565c0 });
  FLOW.filter((f) => !f.air).forEach((f) => flowArrows(f).forEach(([x, z, ux, uz]) => {
    const m = new THREE.Mesh(ageo, amat); m.name = 'flow'; m.position.set(x, 0.05, z); m.rotation.y = Math.atan2(-uz, ux); g.add(m);
  }));

  // entrance arch across the open west side, runner carpet and feather flags
  const gz0 = 25.4, gz1 = 34.6, gx = 4.42;
  [gz0, gz1].forEach((z) => { box(g, gx, z, 0, 1.1, 5.5, 1.1, ink); box(g, gx, z, 5.5, 1.3, 0.2, 1.3, gold); });
  const headFace = new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0  ·  VASUDHAIVA KUTUMBAKAM KI OAR', { w: 2048, h: 150, bg: INK, font: DISPLAY, weight: 400 }) });
  const head = new THREE.Mesh(new THREE.BoxGeometry(gz1 - gz0 + 1.1, 1.2, 0.5), [ink, ink, ink, ink, headFace, headFace]);
  head.position.set(gx, 4.75, (gz0 + gz1) / 2); head.rotation.y = Math.PI / 2; head.castShadow = true; g.add(head);
  const strip = (x0, x1, z, w, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, w), mat(color)); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.04, z); m.receiveShadow = true; g.add(m); };
  strip(-16, 8.6, 30, 3.4, '#9c2a22'); strip(-16, 8.6, 28.2, 0.2, GOLD); strip(-16, 8.6, 31.8, 0.2, GOLD);
  for (let i = 0; i < 5; i++) [-4.2, 4.2].forEach((dz, k) => {
    const x = -1.5 - i * 2.8, z = 30 + dz;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.7, 8), mat('#d8d8d8', { metalness: 0.6 })); pole.position.set(x, 1.85, z); g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.9), new THREE.MeshStandardMaterial({ color: (i + k) % 2 ? SAFFRON : '#2a246a', side: THREE.DoubleSide }));
    flag.position.set(x, 2.2, z + (dz < 0 ? -0.4 : 0.4)); flag.rotation.y = Math.PI / 2; g.add(flag);
  });

  // selfie point in front of the hero wall
  box(g, 6.4, 45.3, 0, 1.0, 0.3, 4.4, ink);
  const selfie = new THREE.MeshBasicMaterial({ map: signTexture('#VK5', { w: 512, h: 170, bg: SAFFRON, font: DISPLAY, weight: 400, accent: '' }) });
  const st = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.25, 0.3), [gold, gold, gold, gold, selfie, selfie]); st.position.set(6.4, 0.93, 45.3); st.rotation.y = Math.PI / 2; st.castShadow = true; g.add(st);

  // registration counter behind the W4 skirt
  box(g, 12.75, 13.955, 0, 0.7, 1.05, 42 * FT, ink);

  // planters
  const spots = [[8.9, 31.2], [8.9, 48.2], [11.6, 7.0], [11.6, 20.9], [5.2, 1.7], [5.2, 22.9], [3.2, 24.6], [3.2, 35.4]];
  // W3: one planter in the 2 ft gap after every third panel (after panels 3, 6 and 9), 54, 108 and 162 ft from the wall start
  [54, 108, 162].forEach((ft) => { const d = ft * 0.3048; spots.push([4.91 + d * 0.99999, 1.02 - d * 0.00509 + 0.45]); });
  spots.push([85.2, 51.15], [96.15, 51.15], [107.1, 51.15]);
  spots.push([80.2, 24.4], [80.2, 47.9], [118.9, 25.9], [118.9, 49.3], [83.4, 13.6], [109.2, 16.75], [136, 13.6]);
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
  totem(8.3, 28.3, Math.PI / 2, ['← Registration', '← Introduction', 'Exhibition →']);
  totem(63.6, 4.3, Math.PI / 2, ['Podcast Rooms ahead', 'RTD ahead', 'First Aid →']);
  totem(83.3, 16.4, Math.PI / 2, ['Khands ahead', 'VIP Lounge ahead', '← RTD']);

  // Main Sabha: LED wall on the stage (which faces west), side wings, podium, flower line, aisle runner
  const sy = 4 * FT, sx = 125.35, sz = 37.62, west = -Math.PI / 2;
  const led = canvasTexture(1280, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#15143f'); gr.addColorStop(0.6, '#2c2a7c'); gr.addColorStop(1, '#c76a12');
    c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = GOLD; c.beginPath(); c.arc(w * 0.84, h * 0.5, h * 0.26, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `400 150px ${DISPLAY}`; c.fillText('VK 5.0', 70, 190);
    c.font = `400 58px ${DISPLAY}`; c.fillStyle = GOLD; c.fillText('Vasudhaiva Kutumbakam Ki Oar', 74, 276);
    c.font = `500 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText('LED wall 40′ × 12′', 76, 338);
  });
  box(g, sx + 0.08, sz, sy + 0.2, 0.12, 3.86, 12.5, mat('#111'));
  const ledMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.19, 3.66), new THREE.MeshBasicMaterial({ map: led })); ledMesh.position.set(sx, sy + 0.3 + 1.83, sz); ledMesh.rotation.y = west; g.add(ledMesh);
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.PlaneGeometry(4.27, 3.66), new THREE.MeshBasicMaterial({ map: signTexture(s < 0 ? 'Jyot' : 'Dhruv Tatvam', { w: 448, h: 384, bg: '#3a2a78', font: DISPLAY, weight: 400, sub: 'Side wing 14′ × 12′' }) }));
    wing.position.set(sx + 0.1, sy + 0.3 + 1.83, sz + s * 8.6); wing.rotation.y = west; g.add(wing);
  });
  box(g, 121.2, sz - 7.2, sy, 0.5, 1.15, 0.65, mat('#5a3a1e'));
  box(g, 119.22, sz, 0, 0.35, 0.32, 18, mat('#3f8f4f', { flatShading: true }));
  strip(80.4, 119.0, sz, 2.2, '#b8892f');

  // room backdrops (facing: 0 = south, west = facing west)
  const backdrop = (x, z, rotY, wFt, hFt, text, sub) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wFt * FT, hFt * FT), new THREE.MeshBasicMaterial({ map: signTexture(text, { w: Math.round(wFt * 40), h: Math.round(hFt * 40), bg: '#2a246a', font: DISPLAY, weight: 400, sub }) }));
    m.position.set(x, 0.3 + hFt * FT / 2, z); m.rotation.y = rotY; g.add(m);
  };
  backdrop(109.36, 7.1, west, 20, 8, 'Round Table Deliberation', 'Backdrop 20′ × 8′');
  backdrop(70.9, 1.33, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(78.2, 1.33, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(28.5, 11.42, 0, 24, 8, 'Welcome to VK 5.0', 'Backdrop 24′ × 8′');
  backdrop(53.2, 11.45, 0, 16, 8, 'Nyay Setu', 'Backdrop 16′ × 8′');
  ['#e8891a', '#2a246a', '#2e9e57', '#c0392b', '#f0c15a', '#1f78b4', '#8e44ad', '#16a085'].forEach((col, i) => {
    const x = 108.9, z = 2.2 + i * 1.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 6), gold); pole.position.set(x, 1.15, z); g.add(pole);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.36), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide })); f.position.set(x - 0.02, 2.05, z + 0.3); f.rotation.y = Math.PI / 2; g.add(f);
  });

}

export default {
  id: 'naveed', X: same, Z: same, TAGS, BRAND, AREAS,
  start: { x: -10, z: 30, yaw: Math.PI / 2 },
  hallBox: [-3, -1, 156, 53.5], shadowHalf: 115,
  buildVenue, buildTour, buildBranding, buildDecor,
  overviewDir: (aspect) => (aspect > 1 ? [0.1, 0.72, 0.78] : [-0.85, 0.7, 0.35]),
  clampPick(pt) { pt.z = Math.min(Math.max(pt.z, 1.2), 51.4); pt.x = Math.min(pt.x, 154); },
  drawMini(g, mx, mz, ms) {
    AREAS.forEach((a) => { if (!a.c || a.name === 'Central Vistara and Bridge') return; g.fillStyle = a.c; g.fillRect(mx(a.r[0]), mz(a.r[1]), (a.r[2] - a.r[0]) * ms, (a.r[3] - a.r[1]) * ms); });
    g.fillStyle = '#ffa582'; g.beginPath(); g.arc(mx(35.4), mz(35.7), 5.6 * ms, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9dff7f'; g.save(); g.translate(mx(38.36), mz(25.85)); g.rotate(Math.atan2(31.935 - 19.755, 34.85 - 41.875)); g.fillRect(-7.1 * ms, -0.9 * ms, 14.2 * ms, 1.8 * ms); g.restore();
  },
};
