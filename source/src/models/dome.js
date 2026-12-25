// VK 5.0 venue, built on the coloured drawing shared on 24 Dec 2026 (Octonorm Panels, Plywall with Flex, Stage, LED Wall, LED TV).
// The walls come from src/plan.json (made by tools/plan_241226.py); each piece carries its material and height. Room names, door signs,
// furniture, content walls and the visitor route are set here by hand.
// The print is turned a quarter turn clockwise: the Main Entry is on the left, x runs up the length of the dome
// and z runs across it. All plan coordinates are metres.
import { THREE, mat, box, flatLabel, signTexture, canvasTexture, rng, FONT, DISPLAY } from '../util.js';
import { brandWalls, placePanels } from '../panels.js';
import PLAN from '../plan.json';

const FT = 0.3048, same = (v) => v;
const LEN = 152.03, WID = 52.4;                 // outer size of the dome as drawn: about 499 ft × 172 ft
const IN = { x0: 0.55, z0: 0.55, x1: 151.45, z1: 51.86 };   // inner faces of the outer wall
const CW = { x0: 0.92, z0: 1.35, z1: 50.43 };        // inner faces of the content walls: the blue line inside the outer wall
const GATE = [23.24, 38.62];                    // the Main Entry opening in the west wall (z range), 50 ft
const H_OUT = 12 * FT, H_WALL = 10 * FT, H_THIN = 8 * FT, H_SHOW = 20 * FT;      // exhibition: 20 ft high (note on the drawing of 21 Dec, 6:30 pm)
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a';
const SHOW = PLAN.showcases;
const DRAMASTAGE = [91.19, 26.04, 97.26, 29.03];   // 20' x 10' x 2.5', against the tunnel wall, facing the hall
const HALLSTAGE = [105.65, 29.82, 111.73, 45.21], INTROSTAGE = [27.05, 12.97, 29.4, 20.3];
const LEDWALL = [15.95, 15.11, 16.12, 18.16];      // Introduction LED wall, 10' x 6.5', raised 1.5'
const VCORE = [34.56, 35.5];                       // centre of the Central Vistara

// ---------------------------------------------------------------- areas (name, size, rectangle x0,z0,x1,z1)
const R = 'Rooms and halls', E = 'Exhibition', C = 'Corridors, entry and services';
const A = (name, sub, r, group, o = {}) => Object.assign({ name, sub, r, group, h: 3.4 }, o);
// showcases 1 to 7 are named by domain (your list of 19 Dec)
export const DOMAIN = { 1: 'Social Domain', 2: 'Governance Domain', 3: 'Economics Domain', 4: 'Legal Domain', 5: 'Finance Domain', 6: 'Environment Domain', 7: 'AI Domain' };
const show = (n, where) => A(DOMAIN[n], 'Showcase ' + n + ' · ' + (n === 4 ? '22 × 43 ft' : '22 × 40 ft') + ' · ' + where, SHOW[n].slice(0, 4), E, { c: '#ffb38f', h: 4.2, y: 0.2, w: 7, at: showAt(n) });
function showAt(n) { const [x0, z0, x1, z1, side] = SHOW[n]; return +n === 4 ? [(x0 + x1) / 2, z0 - 1.0] : side === 'n' ? [(x0 + x1) / 2, z1 - 1.7] : side === 's' ? [(x0 + x1) / 2, z0 + 1.7] : [x1 - 1.7, (z0 + z1) / 2]; }
export const AREAS = [
  A('Registration', '59.8 × 24 ft · Plywall with Flex · general entry 7 ft and VIP entry 6 ft to the Introduction · six counters with queue lanes and the VIP desk as before (not on this drawing)', [3.93, 4.36, 11.22, 22.74], R, { c: '#bfe3f5', at: [10.2, 13.4], w: 6.5, rot: 1 }),
  A('Office and First Aid', '19.8 × 39.6 ft (6 × 12 m) · Octonorm panels', [11.28, 4.4, 23.42, 10.41], R, { c: '#d9defa' }),
  A('Inventory Room', '19.8 × 19.8 ft (6 × 6 m) · Octonorm panels · entered through the Office', [23.48, 4.4, 29.47, 10.41], R, { c: '#f6c9c4' }),
  A('Media Room', '19.8 × 33 ft (6 × 10 m) · Octonorm panels, Plywall on the Dhruv Khel and Nyay Setu sides · tables and chairs as before', [29.53, 4.4, 39.57, 10.41], R, { c: '#cdeccf' }),
  A('Office and First Aid (exhibition)', '13.2 × 19.8 ft · Octonorm panels · in the place of the earlier Passport Collection Box · no door is drawn: one to the exhibition is assumed', [3.93, 22.8, 9.92, 26.8], R, { c: '#d9defa', label: 'Office and First Aid', at: [7.9, 24.0], w: 3.4 }),
  A('Introduction', '40 × 59.4 ft · 14 ft high, Plywall with Flex, top covered with cloth · LED wall 10 × 6.5 ft raised 1.5 ft on an Octonorm panel · stage 24 × 8 × 2.5 ft · 88 chairs from the CAD drawing', [11.28, 10.47, 29.47, 22.74], R, { c: '#cdeccf', at: [19.0, 16.6], w: 8, rot: 1, y: 0.03 }),
  A('Dhruv Khel', '31 × 33 ft · 14 ft high, Plywall with Flex · Feedback Walls 8 ft high with two TVs · 10 ft wall with a TV and the 2.5 ft barricade in the middle, a way in on each side · open to the exhibition on both sides of its front', [29.53, 10.47, 39.36, 24.76], R, { c: '#d9defa', at: [35.0, 19.6], w: 5.4 }),
  A('Nyay Setu', '40 × 42 ft · 12 ft high, Plywall with Flex · six LED TVs: three on the corridor wall and one on each of the other walls · standing tables as before', [39.63, 4.36, 52.49, 16.64], R, { c: '#d9defa', at: [46.0, 11.0], w: 7 }),
  A('Media Lounge', '40 × 27 ft · eight Octonorm media byte boxes, 2 × 2 m: four on the Nyay Setu wall, four on the corridor side · 8 ft way out to the corridor', [52.55, 4.36, 60.76, 16.64], R, { c: '#cdeccf', at: [56.7, 9.6], w: 5, rot: 1 }),
  A('Maintenance Room (centre)', 'Black block on the drawing · closed service room', [44.26, 17.37, 60.79, 22.56], R, { c: '#9a9a9a', light: 1, y: H_WALL + 0.04, label: 'Maintenance Room' }),
  A('Store Room', '28 × 13 ft · 12 ft high, Plywall with Flex · door at its corridor corner', [63.92, 1.31, 67.81, 9.89], R, { c: '#f3b08a', rot: 1 }),
  A('Round Table Conf.', '38 × 90 ft · named “Conference Room” on this drawing · 12 ft high, ply covered, sound proof · 120 chairs and seven sofas facing the table, 39 chairs on a raised strip along each side, table for 10 with an LED wall at its head', [67.87, 1.31, 95.44, 12.97], R, { c: '#ffe6bd', pen: true, label: 'Conference Room', at: [84.0, 8.9], w: 6.4, y: 0.03 }),
  A('Sahebji Khand', '38 × 30 ft · 12 ft high, top covered with cloth · Plywall with Flex · 6 ft way in from the corridor · small Octonorm corner · seat, chairs and table from the CAD drawing', [95.5, 1.31, 104.62, 12.97], R, { c: '#ffe6bd', at: [100.2, 7.2], w: 6.4 }),
  A('Podcast Room 2', 'Podcast (A) on this drawing · 19 × 30 ft · 1.5 ft riser, top at 10 ft, sound proof · door on the VIP Lounge side', [104.68, 1.31, 113.95, 7.11], R, { c: '#d9defa', label: 'Podcast (A)', at: [111.6, 3.4], w: 3.6 }),
  A('Podcast Room 1', 'Podcast (B) on this drawing · 19 × 30 ft · 1.5 ft riser, top at 10 ft, sound proof · door on the VIP Lounge side', [104.68, 7.17, 113.95, 12.97], R, { c: '#d9defa', label: 'Podcast (B)', at: [111.6, 11.0], w: 3.6 }),
  A('VIP Lounge and Dining', '38 × 50 ft · 12 ft high, cloth covered · Plywall with Flex · 5 ft way in from the corridor · five round tables, serving counter and sofa corner from the CAD drawing', [114.05, 1.31, 129.21, 12.97], R, { c: '#c5c7fb', at: [119.0, 7.1], w: 5.4 }),
  A('Store / Utility Room', '11 × 3 m · Octonorm panels · new on this drawing', [129.4, 1.92, 133.3, 12.94], R, { c: '#f3b08a', rot: 1 }),
  A('Washroom', 'Black block on the drawing, in the place of the Washroom · two doors on the corridor side are assumed, as before', [133.5, 0.56, 151.45, 12.4], R, { c: '#cfcfcf', at: [142.5, 6.6], w: 7 }),
  A('Maintenance Room (east)', 'Black block on the drawing · closed service room', [130.15, 17.67, 146.38, 22.56], R, { c: '#9a9a9a', light: 1, y: H_WALL + 0.04, label: 'Maintenance Room' }),
  A('GG Khand', '30 × 40 ft · 12 ft high, Plywall with Flex · way in through the gate from the hall foyer · nine LED TVs · two tables and 20 chairs · opens straight into the Tunnel', [79.27, 16.08, 92.22, 25.92], R, { c: '#ffe6bd', at: [83.4, 20.6], w: 6 }),
  A('Sadhu ji Khand', '19.8 × 39.6 ft (6 × 12 m) · Octonorm panels · way in from the 10 ft corridor · small corner room', [92.28, 16.12, 104.38, 22.16], R, { c: '#ffc46b', at: [97.6, 19.2], w: 6 }),
  A('Sadhvi ji Khand', '19.8 × 39.6 ft (6 × 12 m) · Octonorm panels · way in from the 10 ft corridor · opening to the Sadhvi ji wada', [104.44, 16.12, 116.5, 22.16], R, { c: '#ffc46b', at: [110.4, 19.2], w: 6 }),
  A('Sadhvi ji wada', '13.2 × 19.8 ft (4 × 6 m) · Octonorm panels', [116.56, 18.13, 122.58, 22.16], R, { c: '#c5c7fb' }),
  A('Sadhu ji wada', '9.9 × 23.1 ft (3 × 7 m) · Octonorm panels · no door is drawn: one is assumed', [122.64, 19.14, 129.67, 22.16], R, { c: '#c5c7fb' }),
  A('Main Sabha Khand', '70 × 120 ft · no chairs are drawn: ' + PLAN.hall + ' are laid out here in three blocks facing the stage (an assumption) · plantation along its exhibition end · open to the exit corridor along its whole side, as drawn', [75.4, 26.0, 111.7, 47.4], R, { c: '#d6d3cb', pen: true, at: [84.2, 27.8], w: 9, h: 4 }),
  A('Drama stage', '20 × 10 × 2.5 ft, against the Tunnel · the evening Pathshala drama competition (your schedule)', DRAMASTAGE, R, { c: '#f2c9a0', h: 3.4, y: 0.8, noLabel: 1 }),
  A('Stage', '50 × 20 × 2.5 ft · plantation on both sides of its back', HALLSTAGE, R, { c: '#f2c9a0', h: 5.4, y: 0.8 }),
  A('Tunnel', '80 × 10 ft · from the GG Khand to the Mountain Area', [87.23, 22.95, 111.7, 25.92], R, { c: '#9fd3f2', at: [99.5, 24.43], w: 7.5, y: H_WALL + 0.12 }),
  A('Mountain Area', '91 × 102 ft · open view: no walls and no ceiling are drawn · way out by the EXIT into the exit corridor', [111.73, 22.56, 143.05, 50.6], R, { c: '#e7efe4', at: [127.4, 47.0], w: 12 }),
  A('Multipurpose Room', '80 × 25 ft · Plywall with Flex · platform 24 × 8 ft, 3 inches high · door at its north-east corner', [143.08, 25.98, 150.72, 50.58], R, { c: '#ffe6bd', pen: true }),
  A('VK Exhibition', 'Printed “Central Vistara 79 × 221 ft” · Octonorm panels all round and twelve 1 m Octonorm pillars · seven showcases round the Central Vistara · three 3 ft emergency exits kept from the CAD drawing', [3.93, 24.85, 71.7, 47.16], E, { c: '#d6d3cb', pen: true, at: [48.8, 36.0], w: 12, h: 4.2 }),
  show(1, 'north row, middle · first on the route'), show(2, 'north row, east end'), show(3, 'south row, east end'), show(4, 'south row, middle · a closed room with its own way in and out · walls 12 ft high'),
  show(5, 'south row, west end'), show(6, 'west end, its back to the Main Entry'), show(7, 'north row, west end · last before the Central Vistara'),
  A('Central Vistara', 'Eight-sided platform about 19 ft across with a small eight-sided centre', [31.62, 32.56, 37.5, 38.44], E, { c: '#ffd27a', h: 4, at: [34.56, 37.5], w: 3.2, y: 0.26, poly: PLAN.vistara }),
  A('Main Entry', '50 ft wide · arch and steps · four metal detectors (DFMD) on the way in (from the CAD drawing)', [-1.2, GATE[0], 3.86, GATE[1]], C, { h: 6, at: [2.4, 33.6], w: 7, rot: 1 }),
  A('Entry approach', 'Printed “80 ft corridor” on the earlier drawings · 50 ft wide, curved · your note: frames of 10 × 10 ft along it', [-20, 23, -1.2, 58], C, { h: 5, noLabel: 1 }),
  A('Enquiry, Lost and Found', '15 × 15 ft · outside, at the end of the approach on the Registration side (from the CAD drawing)', [-24.53, 47.31, -19.96, 51.88], C, { c: '#f6c9c4', w: 4, y: 1.06, noLabel: 1, h: 2 }),
  A('10 ft corridor', 'From the Main Entry along the west and north sides to the Store Room, with the content wall (blue line) on its outer side', [0.9, 1.33, 63.74, 4.3], C, { c: '#f4e36c', at: [31, 2.8], w: 8, sub0: 1 }),
  A('10 ft corridor · Khands', 'From the Media Lounge past the Conference Room and the Khands to the Store / Utility Room · a gate stands across its start', [60.9, 13.05, 133.3, 16.05], C, { c: '#f4e36c', at: [88, 14.55], w: 8, sub0: 1, label: '10 ft corridor' }),
  A('Exit corridor', 'Yellow, 10 ft wide on this drawing (15 ft on the CAD drawing) · from the Mountain Area EXIT back to the Main Entry, with the content wall (blue line) on its outer side', [3.93, 47.46, 111.3, 50.45], C, { c: '#f4e36c', at: [60, 48.95], w: 9, sub0: 1 }),
  A('Cross corridor', 'Yellow, 10 ft wide, between the exhibition and the hall · a gate at its foyer end', [71.79, 24.85, 74.83, 47.46], C, { c: '#f4e36c', noLabel: 1, h: 2 }),
  A('Back gate · to food', 'End of the 10 ft corridor, by the Washroom · everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals and comes back the same way (your earlier arrangement; not on this drawing) · also the emergency exit', [146.4, 12.5, 151.45, 17.6], C, { noLabel: 1, h: 2 }),
  A('Shoe Rack', '30 × 8 ft · at the plantation, inside the hall', [75.41, 31.4, 77.86, 40.66], C, { noLabel: 1, h: 2 }),
];

// name signs over doors: text, x, z, 1 = door in a wall that runs across the dome (north to south), sign width in metres
const DOORS = [
  ['Introduction · General entry', 11.25, 11.57, 1, 2.0], ['VIP entry', 11.25, 20.65, 1, 1.6], ['VK Exhibition', 27.35, 22.77, 0, 1.8],
  ['Office and First Aid', 11.82, 4.37, 0, 1.0], ['Media Room', 39.04, 4.37, 0, 1.0], ['Nyay Setu · side door', 52.07, 4.33, 0, 0.9], ['Office and First Aid', 9.95, 25.37, 1, 0.95],
  ['Inventory · via Office', 23.45, 10.02, 1, 0.8], ['Rule of Law', 32.07, 15.1, 0, 1.9], ['Rule of Justice', 37.1, 15.1, 0, 1.9], ['Nyay Setu', 39.6, 14.0, 1, 2.0],
  ['Media Lounge', 52.52, 15.13, 1, 2.6], ['Exit to corridor', 60.79, 6.23, 1, 2.3], ['Store Room', 64.3, 9.92, 0, 0.8],
  ['Conference Room', 69.73, 13.0, 0, 1.4], ['Conference Room', 93.63, 13.0, 0, 1.35], ['Sahebji Khand', 97.0, 13.0, 0, 1.8], ['VIP Lounge', 114.94, 13.0, 0, 1.4],
  ['Podcast (A)', 114.0, 6.46, 1, 1.0], ['Podcast (B)', 114.0, 7.84, 1, 1.0], ['Store / Utility', 129.9, 12.97, 0, 1.0], ['Washroom', 135.3, 12.4, 0, 1.7], ['Washroom', 149.3, 12.4, 0, 1.7],
  ['Sadhu ji Khand', 92.82, 16.09, 0, 1.1], ['Sadhvi ji Khand', 104.98, 16.09, 0, 1.1], ['Sadhu ji wada', 127.6, 19.11, 0, 1.2],
  ['Tunnel', 87.23, 24.43, 1, 2.2], ['Mountain Area', 111.7, 24.43, 1, 2.2], ['Exit', 111.5, 48.95, 1, 2.6], ['Multipurpose Room', 150.32, 25.95, 0, 0.85],
];

export const TAGS = [
  ['Main Sabha Khand', [91, 38], 1], ['VK Exhibition', [48.8, 36], 1], ['Conference Room', [82, 7.1], 1], ['Mountain Area', [127.4, 36.5], 1],
  ['Registration', [7.6, 13.5]], ['Introduction', [20, 16.4]], ['Dhruv Khel', [34.6, 18]], ['Nyay Setu and Media Lounge', [50, 10.5]],
  ['Central Vistara', [34.56, 35.5]], ['Stage', [108.7, 37.5]], ['VIP Lounge and Dining', [121.7, 7.1]], ['Khands', [104.4, 19.2]], ['GG Khand', [85.7, 20.5]], ['Main Entry', [-1.5, 30.9]],
  ['Tunnel', [99.5, 24.4]], ['Multipurpose Room', [146.9, 38]], ['Podcast Rooms', [109.2, 7.1]], ['Sahebji Khand', [100, 7.2]], ['Exit corridor', [60, 48.95]], ['Store / Utility', [131.3, 7.4]],
];

// ---------------------------------------------------------------- venue
const DESK_Z = [7.12, 9.71, 12.3, 14.87, 17.45, 20.03];             // six registration counters as drawn (x 8.15 to 8.88)
const COUNTERS = [                                                  // x0,z0,x1,z1, height, colour, sign
  [75.41, 31.4, 77.86, 40.66, 1.5, '#8a6a4a', 'Shoe Rack 30 × 8 ft'],
  [128.62, 1.34, 129.19, 7.75, 0.9, '#b98a55', 'Serving counter'],
  [-24.53, 47.31, -19.96, 51.88, 1.0, '#7a1f3d', 'Enquiry, Lost and Found'],
];
const GREYBLOCKS = [[44.26, 17.37, 60.79, 22.56], [67.9, 16.45, 78.72, 18.35], [130.15, 17.67, 146.38, 22.56]];

// Ceilings: room, height (ft), cover. Printed on the 24 Dec drawing, except the Multipurpose Room (your notes of 21 Dec)
export const FINISH = [
  ['Introduction', 14, 'cloth'], ['Round Table Conf.', 12, 'ply'], ['Sahebji Khand', 12, 'cloth'], ['Podcast Room 1', 10, 'ply'], ['Podcast Room 2', 10, 'ply'], ['VIP Lounge and Dining', 12, 'cloth'], ['Multipurpose Room', 12, 'ply'],
];

function wallBox(parent, ctx, x0, z0, x1, z1, y0, h, material, collide = true) {
  const m = box(parent, (x0 + x1) / 2, (z0 + z1) / 2, y0, Math.max(x1 - x0, 0.08), h, Math.max(z1 - z0, 0.08), material);
  if (collide) {
    const lx = x1 - x0, lz = z1 - z0;
    if (lx >= lz) ctx.colliders.push({ x1: x0, z1: (z0 + z1) / 2, x2: x1, z2: (z0 + z1) / 2, r: Math.max(lz / 2, 0.05), top: y0 + h });
    else ctx.colliders.push({ x1: (x0 + x1) / 2, z1: z0, x2: (x0 + x1) / 2, z2: z1, r: Math.max(lx / 2, 0.05), top: y0 + h });
  }
  return m;
}
function segWall(parent, ctx, x1, z1, x2, z2, h, material, t = 0.07, y0 = 0) {
  const len = Math.hypot(x2 - x1, z2 - z1), m = box(parent, (x1 + x2) / 2, (z1 + z2) / 2, y0, len, h, t, material, -Math.atan2(z2 - z1, x2 - x1));
  ctx.colliders.push({ x1, z1, x2, z2, r: t / 2 + 0.01, top: y0 + h });
  return m;
}
function rectCollide(ctx, x0, z0, x1, z1, top, extra = {}) {
  [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]].forEach(([a, b, c, d]) => ctx.colliders.push(Object.assign({ x1: a, z1: b, x2: c, z2: d, r: 0.03, top }, extra)));
}
const flat = (pts, y, material) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, material); m.position.y = y; m.receiveShadow = true; return m; };
const rectPts = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const extrude = (pts, h, material) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; return m; };

// Legal Domain (Showcase 4): the closed room of showcase 4 on the 24 Dec drawing, 22 × 43 ft with 12 ft walls, in plan metres.
// In by the 4 ft opening at the north end of the east side (Intro), out by the one at the north end of the west side.
export const LEGAL = {
  walls: [[42.4, 38.25, 55.65, 38.25], [42.4, 45, 55.65, 45], [42.4, 38.25, 42.4, 38.86], [42.4, 40.2, 42.4, 45], [55.65, 38.25, 55.65, 38.86], [55.65, 40.2, 55.65, 45],
    [44.86, 38.25, 44.86, 39.47], [44.86, 42.3, 44.86, 45], [48.27, 38.25, 48.27, 41], [53.19, 38.25, 53.19, 41], [50.73, 41, 50.73, 45], [49.5, 41, 51.95, 41]],
  route: [[57.0, 39.5], [54.4, 39.6], [54.4, 42.8], [52.4, 43.4], [52.6, 40.6], [50.7, 39.6], [48.9, 39.7], [48.9, 42.2], [47.0, 43.3], [46.5, 40.4], [46.0, 40.9], [43.9, 40.9], [43.6, 42.6], [43.6, 44.1], [43.5, 39.6], [41.2, 39.5]],
  stays: { 1: [1.5, 3], 3: [3, 5], 5: [3, 5], 9: [2, 4], 12: [1.5, 3], 13: [2, 4] },
  labels: [['Intro', 54.45, 41.7, 1.6], ['Bhopal Gas Tragedy', 53.2, 44.4, 2.8], ['Election Story', 50.7, 38.9, 2.6], ['Silence of Law Book', 46.6, 38.9, 2.6], ['Timeless Principle', 43.1, 42.4, 2.6, true], ['Conclusion', 43.65, 44.6, 1.9]],
};
function buildLegal(venue, ctx) {
  const r = SHOW[4], [x0, z0, x1, z1] = r, blue = mat('#27306b'), floor = mat('#f0a987'), lite = mat('#39438f');
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  LEGAL.walls.forEach(([a, b, c, d], i) => segWall(venue, ctx, a, b, c, d, 12 * FT, i < 6 ? blue : lite, 0.1, 0.15));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[4], { w: 740, h: 250, bg: '#27306b', font: DISPLAY, weight: 400, sub: 'Showcase 4 · 22′ × 43′' }) }));
  face.position.set((x0 + x1) / 2, 2.1, z0 - 0.06); face.rotation.y = Math.PI; venue.add(face);
  const L = ctx.groups.labels;
  LEGAL.labels.forEach(([t, x, z, w, rot]) => flatLabel(L, t, '', x, z, w, 0.6, !!rot, { y: 0.2, color: '#1c1b3a', halo: 'rgba(255,255,255,0.85)' }));
  flatLabel(L, 'Entry', '', x1 + 0.9, 39.5, 1.2, 0.5, false, { y: 0.06, color: '#14653a' }); flatLabel(L, 'Exit', '', x0 - 0.9, 39.5, 1.2, 0.5, false, { y: 0.06, color: '#a61e1e' });
}

function buildShowcase(venue, ctx, n) {
  if (+n === 4) return buildLegal(venue, ctx);
  const [x0, z0, x1, z1, side] = SHOW[n], blue = mat('#27306b'), floor = mat('#f0a987'), wing = mat('#39438f');
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  // back wall between the two angled wings, as on the CAD drawing (the 24 Dec drawing shows only the 22 × 40 ft floor)
  const C = 3.07, D = 3.5;
  let back, wings, cx, cz, rot;
  if (side === 'n') { back = [x0 + C, z0, x1 - C, z0]; wings = [[x0 + C, z0, x0, z0 + D], [x1 - C, z0, x1, z0 + D]]; cx = (x0 + x1) / 2; cz = z0 + 0.06; rot = 0; }
  else if (side === 's') { back = [x0 + C, z1, x1 - C, z1]; wings = [[x0 + C, z1, x0, z1 - D], [x1 - C, z1, x1, z1 - D]]; cx = (x0 + x1) / 2; cz = z1 - 0.06; rot = Math.PI; }
  else { back = [x0, z0 + C, x0, z1 - C]; wings = [[x0, z0 + C, x0 + D, z0], [x0, z1 - C, x0 + D, z1]]; cx = x0 + 0.06; cz = (z0 + z1) / 2; rot = Math.PI / 2; }
  segWall(venue, ctx, ...back, H_SHOW, blue, 0.1, 0.15); wings.forEach((w) => segWall(venue, ctx, ...w, H_SHOW, wing, 0.08, 0.15));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[n], { w: 700, h: 275, bg: '#27306b', font: DISPLAY, weight: 400, sub: 'Showcase ' + n + ' · 22′ × 40′' }) }));
  face.position.set(cx, 2.1, cz); face.rotation.y = rot; venue.add(face);
}

// ---------------------------------------------------------------- VIP Lounge and Dining, furniture of the 22 Dec CAD drawing
// Inside the room: x 114.05 to 129.21, z 1.31 to 12.97 (printed 38′ × 50′). Round tables 6 ft across with 6 chairs each.
export const VIP = {
  tables: [[116.95, 4.6], [120.9, 4.6], [124.85, 4.6], [116.95, 9.15], [120.9, 9.15]], tableR: 0.915, seatR: 1.25,
  corner: [[124.8, 8.1, 128.62, 8.43], [124.4, 8.48, 124.76, 10.4], [124.4, 11.0, 124.76, 12.92]],    // low partition round the sofa corner
  sofas: [[124.85, 8.65, 125.92, 11.69, 'w'], [126.07, 11.87, 128.92, 12.93, 's']], tv: [129.0, 9.27, 129.17, 11.2],
};
function buildVipLounge(venue, ctx) {
  const seats = ctx.groups.chairs, labels = ctx.groups.labels;
  const cloth = mat('#f7f3ea'), chair = mat('#7a1f3d'), sofa = mat('#5b4a8a'), dark = mat('#222'), panel = mat('#e9e3f5');
  const lab = (t, sub, x, z, w, d, rot, o = {}) => flatLabel(labels, t, sub, x, z, w, d, rot, Object.assign({ color: '#1c1b3a', halo: 'rgba(255,255,255,0.85)' }, o));
  VIP.tables.forEach(([x, z], i) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(VIP.tableR, VIP.tableR, 0.04, 40), cloth); top.position.set(x, 0.76, z); top.castShadow = true; seats.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.74, 12), cloth); leg.position.set(x, 0.37, z); seats.add(leg);
    [0, 45, 135, 180, 225, 315].forEach((deg) => {
      const a = deg * Math.PI / 180;
      box(seats, x + Math.cos(a) * 1.15, z + Math.sin(a) * 1.15, 0, 0.45, 0.46, 0.45, chair, -a);
      box(seats, x + Math.cos(a) * 1.36, z + Math.sin(a) * 1.36, 0.46, 0.05, 0.45, 0.45, chair, -a);
    });
    ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: 1.3, seat: true, low: true });
    lab('T' + (i + 1), '', x, z, 0.6, 0.35, false, { y: 0.785 });
  });
  VIP.corner.forEach(([x0, z0, x1, z1]) => { box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 1.2, z1 - z0, panel); rectCollide(ctx, x0, z0, x1, z1, 1.2); });
  VIP.sofas.forEach(([x0, z0, x1, z1, back]) => {
    box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.45, z1 - z0, sofa); rectCollide(ctx, x0, z0, x1, z1, 0.45, { seat: true });
    if (back === 'w') box(seats, x0 + 0.1, (z0 + z1) / 2, 0.45, 0.2, 0.4, z1 - z0, sofa); else box(seats, (x0 + x1) / 2, z1 - 0.1, 0.45, x1 - x0, 0.4, 0.2, sofa);
  });
  const [tx0, tz0, tx1, tz1] = VIP.tv; box(seats, (tx0 + tx1) / 2, (tz0 + tz1) / 2, 0.75, tx1 - tx0, 0.75, tz1 - tz0, dark);
  lab('Sofa corner', 'TV on the end wall', 126.9, 10.0, 2.2, 0.6, false);
  lab('Round tables 6 ft', '6 chairs each', 124.6, 7.0, 2.6, 0.6, false);
}

// Crowd-control barricade ("jail" type): 2 m mesh panels, 1.1 m high, steel frame. pts is a polyline of [x, z].
function jail(venue, ctx, pts, col = '#7b8089') {
  const H = 1.1, frame = mat(col, { metalness: 0.5, roughness: 0.45 });
  const meshTex = canvasTexture(128, 128, (c, w, h) => { c.strokeStyle = '#e4e7ec'; c.lineWidth = 5; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); } });
  const meshMat = new THREE.MeshBasicMaterial({ map: meshTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / 2)), ang = -Math.atan2(z2 - z1, x2 - x1);
    ctx.colliders.push({ x1, z1, x2, z2, r: 0.06, top: H });
    for (let k = 0; k < n; k++) {
      const ax = x1 + (x2 - x1) * k / n, az = z1 + (z2 - z1) * k / n, bx = x1 + (x2 - x1) * (k + 1) / n, bz = z1 + (z2 - z1) * (k + 1) / n, mx = (ax + bx) / 2, mz = (az + bz) / 2, pl = len / n;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pl - 0.06, H - 0.2), meshMat); m.position.set(mx, 0.1 + (H - 0.2) / 2, mz); m.rotation.y = ang; venue.add(m);
      box(venue, mx, mz, H - 0.1, pl, 0.05, 0.05, frame, ang); box(venue, mx, mz, 0.05, pl, 0.05, 0.05, frame, ang);
      box(venue, ax, az, 0, 0.06, H, 0.06, frame);
    }
    box(venue, x2, z2, 0, 0.06, H, 0.06, frame);
  }
}

function plyTexture() {
  const t = canvasTexture(256, 256, (c, w, h) => { c.fillStyle = '#d9b27c'; c.fillRect(0, 0, w, h); const r = rng(7);
    for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(150,100,50,${0.08 + r() * 0.12})`; c.lineWidth = 1 + r() * 2; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 14, w * 0.7, y + (r() - 0.5) * 14, w, y); c.stroke(); }
    c.strokeStyle = 'rgba(120,80,40,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t;
}
function octoTexture() {      // aluminium-framed white panel, one metre wide
  return canvasTexture(128, 256, (c, w, h) => { c.fillStyle = '#fbfbf9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9adb3'; c.lineWidth = 7; c.strokeRect(0, 0, w, h); }, true);
}

function buildVenue(ctx) {
  const { scene } = ctx;
  ctx.size = { W: LEN, D: WID };
  const venue = new THREE.Group(); scene.add(venue);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 700), mat('#c2c5ae'));
  ground.rotation.x = -Math.PI / 2; ground.position.set(LEN / 2, -0.06, WID / 2); ground.receiveShadow = true; venue.add(ground);
  venue.add(flat(rectPts([0, 0, LEN, WID]), -0.01, mat('#dedbd3')));

  // floors: corridors in yellow (as the earlier prints), the tunnel, the exhibition, the Mountain Area
  const yellow = mat('#f4e36c');
  PLAN.yellow.forEach((p) => venue.add(flat(p, 0.012, yellow)));
  venue.add(flat(rectPts([87.23, 22.92, 111.7, 25.95]), 0.014, mat('#9fd3f2')));
  venue.add(flat(rectPts([3.89, 22.77, 71.73, 47.19]), 0.008, mat('#d3cfc6')));
  venue.add(flat(rectPts([111.73, 22.56, 143.05, 50.6]), 0.008, mat('#e7efe4')));
  venue.add(flat(rectPts([-1.19, GATE[0], 0, GATE[1]]), 0.01, mat('#bdb8ad')));
  PLAN.steps.forEach((x) => box(venue, x, (GATE[0] + GATE[1]) / 2, 0, 0.06, 0.03, GATE[1] - GATE[0], mat('#77736b')));

  // outer wall with the Main Entry opening; the small boxes on the outer wall are emergency exits
  const outer = mat('#e9e6de');
  wallBox(venue, ctx, 0, 0, LEN, IN.z0, 0, H_OUT, outer); wallBox(venue, ctx, 0, IN.z1, LEN, WID, 0, H_OUT, outer); wallBox(venue, ctx, IN.x1, 0, LEN, WID, 0, H_OUT, outer);
  wallBox(venue, ctx, 0, 0, IN.x0, GATE[0], 0, H_OUT, outer); wallBox(venue, ctx, 0, GATE[1], IN.x0, WID, 0, H_OUT, outer);
  const exitMat = mat('#2f9e57'), exitSign = new THREE.MeshBasicMaterial({ map: signTexture('EXIT', { w: 256, h: 96, bg: '#2f9e57', accent: '' }) });
  const exitBox = (x, z, alongX) => { const s = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.08), [exitMat, exitMat, exitMat, exitMat, exitSign, exitSign]); s.position.set(x, 2.45, z); if (!alongX) s.rotation.y = Math.PI / 2; venue.add(s); };
  // the three 3 ft emergency exits of the VK Exhibition (west, south, east), kept from the CAD drawing
  const green = mat('#2f9e57', { transparent: true, opacity: 0.4 });
  exitBox(3.89, 44.06, false); venue.add(flat(rectPts([2.7, 43.6, 5.1, 44.52]), 0.016, green));
  exitBox(36.06, 47.19, true); venue.add(flat(rectPts([35.6, 46.0, 36.52, 48.4]), 0.016, green));
  exitBox(71.73, 36.06, false); venue.add(flat(rectPts([70.5, 35.6, 72.9, 36.52]), 0.016, green));
  flatLabel(ctx.groups.labels, 'Emergency exit 3 ft', 'VK Exhibition', 36.06, 45.3, 2.6, 0.7, false, { y: 0.05, color: '#14653a' });
  flatLabel(ctx.groups.labels, 'Back gate · to food', 'Terapanthi Bhavan · also emergency exit', 149.1, 15.2, 2.6, 0.7, false, { y: 0.05, color: '#0b7285' });
  PLAN.green.forEach(([x0, z0, x1, z1]) => {
    const alongX = (x1 - x0) > (z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const px = alongX ? cx : (cx < LEN / 2 ? IN.x0 + 0.03 : IN.x1 - 0.03), pz = alongX ? (cz < WID / 2 ? IN.z0 + 0.03 : IN.z1 - 0.03) : cz;
    box(venue, px, pz, 0, alongX ? 1.7 : 0.06, 2.15, alongX ? 0.06 : 1.7, exitMat).castShadow = false;
    exitBox(px, pz, alongX);
  });

  // walls: each piece has the material of the drawing's legend and its height
  const ply = new THREE.MeshStandardMaterial({ map: plyTexture(), roughness: 0.8 }), octo = new THREE.MeshStandardMaterial({ map: octoTexture(), roughness: 0.55 });
  const MATS = { oct: octo, ply, tunnel: mat('#9fd3f2'), content: mat('#2f6fb3'), plain: mat('#bdbab4') }, CAP = { oct: mat('#d8202a'), ply: mat('#1f9a55') };
  PLAN.segs.forEach(([a, b, c, d, m, ft]) => {
    const t = m === 'oct' ? 0.08 : 0.1, L = Math.hypot(c - a, d - b), wall = segWall(venue, ctx, a, b, c, d, ft * FT, MATS[m], t);
    if (m === 'oct') { const uv = wall.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(L)), uv.getY(i)); }      // one panel to a metre
    if (CAP[m]) box(venue, (a + c) / 2, (b + d) / 2, ft * FT, Math.abs(c - a) + t + 0.02, 0.07, Math.abs(d - b) + t + 0.02, CAP[m]).castShadow = false;            // top edge in the legend colour
  });
  PLAN.pillars.forEach(([x, z]) => { const h = 12 * FT; box(venue, x, z, 0, 0.98, h, 0.98, octo); box(venue, x, z, h, 1.02, 0.07, 1.02, CAP.oct); rectCollide(ctx, x - 0.49, z - 0.49, x + 0.49, z + 0.49, h); });
  const hatch = canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#9b9b9b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8a8a'; c.lineWidth = 10; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 - 10, h + 10); c.lineTo(i * 64 + h + 10, -10); c.stroke(); } });
  const greyMat = new THREE.MeshStandardMaterial({ map: hatch, roughness: 0.95 });
  GREYBLOCKS.forEach(([x0, z0, x1, z1]) => { box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, H_WALL, z1 - z0, greyMat); rectCollide(ctx, x0, z0, x1, z1, H_WALL); });

  // tunnel roof (its side walls are in the plan)
  box(venue, 99.47, 24.43, H_WALL, 24.47, 0.1, 3.13, mat('#9fd3f2'));

  // structural columns
  const colGeo = new THREE.CylinderGeometry(0.2, 0.2, H_OUT, 12); colGeo.translate(0, H_OUT / 2, 0);
  const cols = new THREE.InstancedMesh(colGeo, mat('#b9a55a', { metalness: 0.3, roughness: 0.6 }), PLAN.columns.length), m4 = new THREE.Matrix4();
  PLAN.columns.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); cols.setMatrixAt(i, m4); if (x > 1.5 && x < 150.5 && z > 1.5 && z < 51) ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: 0.22 }); });
  cols.castShadow = true; venue.add(cols);

  // showcases, Central Vistara, stages
  Object.keys(SHOW).forEach((n) => buildShowcase(venue, ctx, n));
  const V = PLAN.vistara, vc = VCORE;
  const vs = new THREE.Shape(); V.forEach(([x, z], i) => (i ? vs.lineTo(x, -z) : vs.moveTo(x, -z)));
  const vg = new THREE.ExtrudeGeometry(vs, { depth: 0.24, bevelEnabled: false }); vg.rotateX(-Math.PI / 2);
  const vm = new THREE.Mesh(vg, mat('#ffd27a')); vm.receiveShadow = true; venue.add(vm);
  V.forEach(([x, z], i) => { const q = V[(i + 1) % 8]; ctx.colliders.push({ x1: x, z1: z, x2: q[0], z2: q[1], r: 0.03 });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); p.position.set(x, 2.04, z); p.castShadow = true; venue.add(p); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.18, 0.09, 6, 8, Math.PI * 2), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 8; ring.position.set(vc[0], 3.84, vc[1]); venue.add(ring);
  // small eight-sided centre (as drawn)
  venue.add(extrude(PLAN.vcore, 1.2, mat('#454a52')));
  ctx.colliders.push({ x1: vc[0] - 0.01, z1: vc[1], x2: vc[0] + 0.01, z2: vc[1], r: 1.0 });
  const stage = (r, h, top, front) => { const [x0, z0, x1, z1] = r; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, h, z1 - z0, mat(front)); venue.add(flat(rectPts(r), h + 0.012, mat(top))); rectCollide(ctx, x0, z0, x1, z1, h); };
  stage(HALLSTAGE, 2.5 * FT, '#b23a2e', '#f3efe6'); stage(INTROSTAGE, 2.5 * FT, '#b23a2e', '#f3efe6'); stage(DRAMASTAGE, 2.5 * FT, '#b23a2e', '#f3efe6');
  // Conference Room: raised strips along both sides and at the head end (their height is not printed: 6 inches here)
  { const riser = mat('#a5d3ad'); venue.add(flat(rectPts([79.5, 1.33, 95.4, 12.95]), 0.02, mat('#d9df80')));
    [[80.1, 1.33, 92.32, 4.36], [80.1, 9.98, 92.32, 12.95], [94.2, 1.33, 95.42, 11.14]].forEach((r) => { box(venue, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 0, r[2] - r[0], 0.15, r[3] - r[1], riser); rectCollide(ctx, ...r, 0.15); });
    flatLabel(ctx.groups.labels, '39 chairs on the raised strip', '', 86.2, 4.72, 5, 0.45, false, { y: 0.05 }); flatLabel(ctx.groups.labels, '39 chairs on the raised strip', '', 86.2, 9.66, 5, 0.45, false, { y: 0.05 }); }
  // Introduction: the LED wall on its Octonorm panel
  { const [x0, z0, x1, z1] = LEDWALL; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 1.5 * FT - 0.05, x1 - x0, 6.5 * FT + 0.1, z1 - z0 + 0.1, mat('#111')); }
  // Dhruv Khel: V barricade 2.5 ft high in the forecourt
  { const bar = mat('#7a1f3d'); segWall(venue, ctx, 33.2, 15.55, 34.55, 16.85, 2.5 * FT, bar, 0.32); segWall(venue, ctx, 35.9, 15.55, 34.55, 16.85, 2.5 * FT, bar, 0.32); }
  // Main Entry: four door-frame metal detectors on the way in, as drawn
  { const frame = mat('#4a4f5a', { metalness: 0.5, roughness: 0.4 });
    [[24.25, 25.32], [25.71, 26.77], [27.22, 28.29], [28.79, 29.86]].forEach(([z0, z1]) => {
      box(venue, 0.28, z0 + 0.06, 0, 0.5, 2.1, 0.12, frame); box(venue, 0.28, z1 - 0.06, 0, 0.5, 2.1, 0.12, frame); box(venue, 0.28, (z0 + z1) / 2, 2.1, 0.5, 0.16, z1 - z0, frame);
      ctx.colliders.push({ x1: 0.28, z1: z0 + 0.06, x2: 0.28, z2: z0 + 0.07, r: 0.1 }, { x1: 0.28, z1: z1 - 0.07, x2: 0.28, z2: z1 - 0.06, r: 0.1 });
    });
    flatLabel(ctx.groups.labels, 'Metal detectors', 'DFMD · way in', 1.9, 27.05, 2.8, 0.5, true, { y: 0.05 }); }

  // counters and stalls
  COUNTERS.forEach(([x0, z0, x1, z1, h, col, sign]) => {
    box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, h, z1 - z0, mat(col)); rectCollide(ctx, x0, z0, x1, z1, h);
    if (sign) flatLabel(ctx.groups.labels, sign, '', (x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) * 0.85, Math.min(1.0, Math.min(x1 - x0, z1 - z0) * 0.9), (z1 - z0) > (x1 - x0), { color: '#ffffff', halo: 'rgba(0,0,0,0.45)', y: h + 0.03 });
  });
  // plantation (olive on the drawing): along the exhibition end of the hall and on both sides of the stage back
  { const pot = mat('#6d4c33'), leafM = mat('#3f8f4f', { flatShading: true });
    [[74.88, 24.9, 75.36, 47.16], [111.12, 26.04, 111.7, 29.76], [111.12, 45.33, 111.7, 47.1]].forEach(([x0, z0, x1, z1]) => {
      const L = z1 - z0, n = Math.max(1, Math.round(L / 1.25)), cx = (x0 + x1) / 2;
      box(venue, cx, (z0 + z1) / 2, 0, x1 - x0, 0.5, L, pot); rectCollide(ctx, x0, z0, x1, z1, 1.4);
      for (let k = 0; k < n; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), leafM); lf.scale.set(0.6, 1.2, 1.4); lf.position.set(cx, 0.95, z0 + L * (k + 0.5) / n); lf.castShadow = true; venue.add(lf); }
    });
    flatLabel(ctx.groups.labels, 'Plantation', '', 76.1, 43.6, 3.0, 0.6, true, { y: 0.05, color: '#2b6b3a' }); }
  // the three purple gates: two side panels 2.4 m deep and a header across the end. The names are those of the CAD drawing (none printed here)
  { const gm = mat('#c8479a'), H = 10 * FT, T = 0.57;
    const gate = (r, dir, name, sz) => { const [x0, z0, x1, z1] = r, sides = dir === 'x' ? [[x0, z0, x1, z0 + T], [x0, z1 - T, x1, z1]] : [[x0, z0, x0 + T, z1], [x1 - T, z0, x1, z1]];
      sides.forEach((q) => { box(venue, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0, q[2] - q[0], H, q[3] - q[1], gm); rectCollide(ctx, ...q, H); });
      const cx = dir === 'x' ? x1 - T / 2 : (x0 + x1) / 2, cz = dir === 'x' ? (z0 + z1) / 2 : z1 - T / 2;
      box(venue, cx, cz, 2.35, dir === 'x' ? T : x1 - x0, H - 2.35, dir === 'x' ? z1 - z0 : T, gm);
      [1, -1].forEach((sg) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sz, 0.5), new THREE.MeshBasicMaterial({ map: signTexture(name, { w: 640, h: 110, bg: '#7a1f5c' }) })); if (dir === 'x') { m.position.set(cx + sg * (T / 2 + 0.02), 2.7, cz); m.rotation.y = sg * Math.PI / 2; } else { m.position.set(cx, 2.7, cz + sg * (T / 2 + 0.02)); if (sg < 0) m.rotation.y = Math.PI; } venue.add(m); }); };
    gate([64.8, 13.03, 67.78, 16.03], 'x', 'VK 5 Conclave Gate', 2.7); gate([71.79, 21.76, 74.77, 24.76], 'z', 'VK 5 Exit', 2.6); gate([76.17, 22.92, 79.21, 25.92], 'x', 'Tatva Samvad Gate', 2.7); }
  // Multipurpose Room: platform 24 × 8 ft, 3 inches high
  box(venue, 146.9, 49.35, 0, 7.3, 3 * FT / 12, 2.4, mat('#cfcfcf'));
  flatLabel(ctx.groups.labels, 'Platform', '24′ × 8′ · 3 inches', 146.9, 49.35, 4.2, 0.9, false, { y: 0.1 });
  // Podcast Rooms: 1.5 ft riser, shown under the session set
  [[1.33, 7.09], [7.19, 12.95]].forEach(([z0, z1]) => { box(venue, 107.1, (z0 + z1) / 2, 0, 4.8, 1.5 * FT, z1 - z0, mat('#b9b2dc')); rectCollide(ctx, 104.7, z0, 109.5, z1, 1.5 * FT); });
  flatLabel(ctx.groups.labels, 'Riser 1.5 ft', '', 109.0, 4.2, 3.0, 0.5, true, { y: 1.5 * FT + 0.02 }); flatLabel(ctx.groups.labels, 'Riser 1.5 ft', '', 109.0, 10.0, 3.0, 0.5, true, { y: 1.5 * FT + 0.02 });
  // Sahebji Khand: the seat, the four chairs facing it and the table, from the CAD drawing
  { const sg = ctx.groups.chairs, seat = mat('#e8891a'), ch = mat('#7a1f3d'), a = -0.87, nx = 0.76, nz = -0.65;
    box(sg, 103.13, 9.51, 0, 0.85, 0.46, 0.85, seat, a); box(sg, 103.13 + nx * 0.4, 9.51 + nz * 0.4, 0.46, 0.85, 0.55, 0.08, seat, a);
    [[100.97, 9.46], [101.57, 10.17], [102.16, 10.87], [102.75, 11.56]].forEach(([x, z]) => { box(sg, x, z, 0, 0.45, 0.46, 0.45, ch, a); box(sg, x - nx * 0.2, z - nz * 0.2, 0.46, 0.45, 0.45, 0.05, ch, a); });
    box(sg, 102.2, 4.18, 0, 2.13, 0.75, 1.23, mat('#b98a55')); rectCollide(ctx, 101.14, 3.57, 103.27, 4.8, 0.75, { seat: true });
    const lab = (t, x, z, w, rot) => flatLabel(ctx.groups.labels, t, '', x, z, w, 0.5, rot, { y: 0.05 });
    lab('Flower decor', 104.0, 4.4, 2.6, true); lab('Branding on cloth', 104.05, 10.4, 3.0, true); lab('Branding on cloth', 101.65, 12.6, 3.2, false); }

  // Media Room: tables and chairs wall to wall round the room, the middle left free to walk
  { const sg = ctx.groups.chairs, wood = mat('#b98a55'), blue = mat('#2f49d1');
    const desk = (x, z, w, d) => { box(sg, x, z, 0.72, w, 0.04, d, wood); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(sg, x + a * (w / 2 - 0.06), z + b * (d / 2 - 0.06), 0, 0.05, 0.72, 0.05, wood)); rectCollide(ctx, x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.76); };
    const chair = (x, z, dx, dz) => { box(sg, x, z, 0, 0.45, 0.46, 0.45, blue); box(sg, x + dx * 0.2, z + dz * 0.2, 0.46, dx ? 0.05 : 0.45, 0.45, dz ? 0.05 : 0.45, blue); };
    [6.3, 8.3].forEach((z) => { desk(29.9, z, 0.6, 1.8); chair(30.6, z, 1, 0); });
    [31.3, 33.3, 35.3, 37.2].forEach((x) => { desk(x, 4.8, 1.9, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 5.51, 0, 1)); });
    [31.3, 33.3, 35.3, 37.2].forEach((x) => { desk(x, 10.05, 1.8, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 9.33, 0, -1)); });
    desk(39.2, 7.2, 0.6, 1.8); [6.8, 7.6].forEach((z) => chair(38.5, z, -1, 0));
    flatLabel(ctx.groups.labels, 'Tables and chairs wall to wall', '', 34.4, 6.6, 5.2, 0.6, false, { y: 0.05 }); }
  // Podcast Rooms: the session set against the wall on the Main Gate side of each room
  { const sg = ctx.groups.chairs, arm = mat('#5b4a8a'), tab = mat('#b98a55'), RY = 1.5 * FT;
    [['Podcast (A)', 4.2], ['Podcast (B)', 10.05]].forEach(([nm, zc]) => {
      [zc - 0.8, zc + 0.8].forEach((z) => { box(sg, 105.5, z, RY, 0.85, 0.45, 0.85, arm); box(sg, 105.13, z, RY + 0.45, 0.14, 0.45, 0.85, arm); });
      box(sg, 106.45, zc, RY, 0.6, 0.42, 0.6, tab);
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(nm + ' · session wall', { w: 800, h: 420, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'backdrop on the wall towards the Main Gate' }) }));
      bd.position.set(104.74, RY + 1.35, zc); bd.rotation.y = Math.PI / 2; venue.add(bd);
    }); }
  // media byte boxes, 2 × 2 m, Octonorm partitions, open to the lounge
  const pad = mat('#b9e3c0'), bpart = octo, partFrame = mat('#d8202a');
  const booths = (x0, x1, edges, first) => {
    edges.forEach((z) => { box(venue, (x0 + x1) / 2, z, 0, x1 - x0, 2.44, 0.05, bpart); box(venue, (x0 + x1) / 2, z, 2.44, x1 - x0, 0.05, 0.07, partFrame); rectCollide(ctx, x0, z - 0.03, x1, z + 0.03, 2.44); });
    for (let k = 0; k < edges.length - 1; k++) {
      const za = edges[k], zb = edges[k + 1];
      venue.add(flat(rectPts([x0, za + 0.03, x1, zb - 0.03]), 0.02, pad));
      flatLabel(ctx.groups.labels, String(first + k), 'media byte', (x0 + x1) / 2, (za + zb) / 2, 1.3, 0.9, false, { y: 0.05, color: '#14653a' });
    }
  };
  booths(52.58, 54.5, [4.42, 6.38, 8.36, 10.35, 12.4], 1);
  booths(58.78, 60.73, [8.68, 10.68, 12.66, 14.68, 16.6], 5);
  // TVs as printed: Nyay Setu, Dhruv Khel, GG Khand, VIP Lounge
  const tv = (x, z, rot, w = 1.22, y = 1.15) => { const b = box(venue, x, z, y, w, w * 0.57, 0.06, mat('#111'), rot); b.castShadow = false; };
  [42.04, 45.44, 48.78].forEach((x) => tv(x, 4.43, 0)); tv(39.7, 9.8, Math.PI / 2); tv(52.42, 9.0, Math.PI / 2); tv(46.05, 16.57, 0);          // Nyay Setu
  [31.95, 37.1].forEach((x) => tv(x, 10.54, 0)); tv(34.55, 15.2, 0, 1.1);                                                               // Dhruv Khel
  [81.18, 83.16, 85.1].forEach((x) => { tv(x, 16.15, 0); tv(x, 25.85, 0); }); tv(89.18, 16.15, 0, 1.66, 1.3); [17.92, 20.24].forEach((z) => tv(79.34, z, Math.PI / 2));      // GG Khand
  // standing tables 4 × 2 × 3 ft in Nyay Setu, one at each TV as on the CAD drawing
  { const st = mat('#b98a55'); [[42.04, 6.0], [45.44, 6.0], [48.78, 6.0], [46.05, 15.4], [51.3, 9.0, 1], [40.9, 9.8, 1]].forEach(([x, z, r]) => { box(ctx.groups.chairs, x, z, 0, r ? 0.61 : 1.22, 0.91, r ? 1.22 : 0.61, st); rectCollide(ctx, x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0.91); }); }
  // GG Khand: the two tables in front of the 20 chairs
  { const sg = ctx.groups.chairs, wood = mat('#a9a9a9');
    [[87.2, 17.35, 89.0, 17.95], [89.36, 17.35, 91.2, 17.95]].forEach(([x0, z0, x1, z1]) => { box(sg, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.75, z1 - z0, wood); rectCollide(ctx, x0, z0, x1, z1, 0.75, { seat: true }); }); }
  // Conference Room: table for 10, the LED wall at its head with the unlabelled blue block behind it, and seven sofas
  { const sg = ctx.groups.chairs, ch = mat('#7a1f3d'), sofa = mat('#5b4a8a');
    box(sg, 88.75, 7.12, 0, 5.6, 0.75, 1.86, mat('#eceeee')); rectCollide(ctx, 85.95, 6.19, 91.55, 8.05, 0.75, { seat: true });
    [86.57, 87.66, 88.74, 89.84, 90.92].forEach((x) => { box(sg, x, 5.72, 0, 0.45, 0.46, 0.45, ch); box(sg, x, 5.5, 0.46, 0.45, 0.45, 0.05, ch); box(sg, x, 8.56, 0, 0.45, 0.46, 0.45, ch); box(sg, x, 8.78, 0.46, 0.45, 0.45, 0.05, ch); });
    box(sg, 93.0, 7.14, 0, 1.1, 0.75, 1.04, mat('#1c86d1')); box(sg, 92.05, 7.17, 0.75, 0.12, 1.0, 1.1, mat('#241f7d')); box(sg, 92.05, 7.17, 0, 0.12, 0.75, 0.3, mat('#333')); rectCollide(ctx, 91.95, 6.6, 93.55, 7.72, 1.7, { seat: true });
    for (let k = 0; k < 7; k++) { const z = 2.96 + k * 1.393; box(sg, 77.85, z, 0, 0.6, 0.42, 1.2, sofa); box(sg, 77.62, z, 0.42, 0.14, 0.42, 1.2, sofa); rectCollide(ctx, 77.55, z - 0.6, 78.15, z + 0.6, 0.45, { seat: true }); } }

  // chairs drawn on the plan (blue), the VIP Lounge, the registration counters and queue rails
  const seats = ctx.groups.chairs;
  const seatGeo = new THREE.BoxGeometry(0.4, 0.07, 0.4); seatGeo.translate(0, 0.43, 0);
  const backGeo = new THREE.BoxGeometry(0.05, 0.42, 0.4); backGeo.translate(-0.2, 0.68, 0);
  const sm = mat('#2f49d1'), si = new THREE.InstancedMesh(seatGeo, sm, PLAN.seats.length), bi = new THREE.InstancedMesh(backGeo, sm, PLAN.seats.length);
  PLAN.seats.forEach(([x, z, turn = 0, y = 0], i) => { m4.makeRotationY(-turn * Math.PI / 2); m4.setPosition(x, y, z); si.setMatrixAt(i, m4); bi.setMatrixAt(i, m4); });
  seats.add(si, bi);
  buildVipLounge(venue, ctx);
  const wood = mat('#b98a55'), rail = mat('#c2185b');
  DESK_Z.forEach((z) => {
    box(seats, 8.52, z, 0, 0.73, 0.76, 1.1, wood); rectCollide(ctx, 8.15, z - 0.55, 8.88, z + 0.55, 0.76, { seat: true }); box(seats, 9.25, z, 0, 0.45, 0.85, 0.45, mat('#333'));
    [-0.6, 0.6].forEach((d) => { box(venue, 7.05, z + d, 0.9, 1.8, 0.05, 0.05, rail); [6.15, 7.95].forEach((x) => box(venue, x, z + d, 0, 0.05, 0.92, 0.05, rail)); ctx.colliders.push({ x1: 6.15, z1: z + d, x2: 7.95, z2: z + d, r: 0.04 }); });
  });
  // Registration: counter 6 is the VIP desk, barricaded off from the visitor queues, next to the 6 ft VIP entry
  jail(venue, ctx, [[4.2, 18.75], [11.1, 18.75]], '#7a1f3d');
  flatLabel(ctx.groups.labels, 'VIP desk · barricaded lane', 'to the VIP entry', 6.2, 21.6, 4.2, 0.5, false, { y: 0.05, color: '#7a1f3d' });
  // way in and way out at the Main Entry kept apart: the way in is the north half, through the metal detectors
  jail(venue, ctx, [[0.7, 30.3], [3.8, 30.3]], '#7b8089');
  flatLabel(ctx.groups.labels, 'Way out · barricaded', '', 2.45, 31.2, 3.4, 0.45, false, { y: 0.05 });

  // names on the floor
  const labels = ctx.groups.labels;
  AREAS.forEach((a) => {
    if (a.noLabel) return;
    const [x0, z0, x1, z1] = a.r, w = x1 - x0, d = z1 - z0, rot = a.rot !== undefined ? !!a.rot : (!a.at && d > w * 1.25);
    const cx = a.at ? a.at[0] : (x0 + x1) / 2, cz = a.at ? a.at[1] : (z0 + z1) / 2;
    flatLabel(labels, a.label || a.name, a.sub0 ? '' : a.sub.split(' · ')[0], cx, cz, a.w || (rot ? d : w) * 0.84, a.w ? 3.2 : (rot ? w : d) * 0.78, rot,
      { pen: !!a.pen, color: a.light ? '#ffffff' : '#1c1b3a', halo: a.light ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)', y: a.y || 0.04 });
  });
  // name signs over the doors
  const ink = mat(INK);
  DOORS.forEach(([text, x, z, vertical, width]) => {
    const sw = width || 1.9, face = new THREE.MeshBasicMaterial({ map: signTexture(text, { w: Math.max(256, Math.round(512 * sw / 1.9)), h: 112 }) });
    const s = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.42, 0.16), [ink, ink, ink, ink, face, face]);
    s.position.set(x, 2.5, z); if (vertical) s.rotation.y = Math.PI / 2; s.castShadow = true; venue.add(s);
  });
  [[-40, -25, 190, -25], [-40, 80, 190, 80], [-40, -25, -40, 80], [190, -25, 190, 80]].forEach(([x1, z1, x2, z2]) => ctx.colliders.push({ x1, z1, x2, z2, r: 0.05 }));
  return venue;
}

// ---------------------------------------------------------------- entry approach: the two curved lines on the print
const APL = PLAN.approach[0], APR0 = PLAN.approach[1];
function resample(P, step, total) {          // points every `step` metres along a polyline, continued in a straight line if it is too short
  const out = [P[0].slice()]; let i = 0, pos = P[0].slice(), left = step, len = 0;
  const dirLast = (() => { const a = P[P.length - 2], b = P[P.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
  while (len < total - 1e-6) {
    if (i < P.length - 1) {
      const b = P[i + 1], d = Math.hypot(b[0] - pos[0], b[1] - pos[1]);
      if (d >= left) { pos = [pos[0] + (b[0] - pos[0]) * left / d, pos[1] + (b[1] - pos[1]) * left / d]; out.push(pos.slice()); len += step; left = step; }
      else { left -= d; pos = b.slice(); i++; }
    } else { pos = [pos[0] + dirLast[0] * left, pos[1] + dirLast[1] * left]; out.push(pos.slice()); len += step; left = step; }
  }
  return out;
}
// the drawing of 22 Dec shows the 10 ft frames: 11 on the Registration side, 8 on the exit corridor side
const FRAME = 10 * FT, NORTH_SIDE = APL, SOUTH_SIDE = APR0;
const NORTH_8 = resample(APL, 11 * FRAME / 8, 11 * FRAME);          // the longer side in 8 steps, to pair with the other side
const CENTRE = resample(NORTH_8.map((p, i) => [(p[0] + SOUTH_SIDE[i][0]) / 2, (p[1] + SOUTH_SIDE[i][1]) / 2]), FRAME, 8 * FRAME);     // line of the centre partition
const mid = (A_, B_) => A_.map((p, i) => [(p[0] + B_[i][0]) / 2, (p[1] + B_[i][1]) / 2]);
const LANE_IN = mid(NORTH_8, CENTRE), LANE_OUT = mid(SOUTH_SIDE, CENTRE);                                   // way in on the Registration side, way out on the exit corridor side

// ---------------------------------------------------------------- content walls (from the hand-marked prints; offsets in ft from point a)
const I = (w, h, bot, kind, t, o = {}) => Object.assign({ w, h, bot, kind, t }, o);
function blockedOn(a, b) {                   // stretches of a wall taken by columns and emergency exits, in ft from a
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = [];
  const along = (x, z) => ((x - a[0]) * u[0] + (z - a[1]) * u[1]) / FT, off = (x, z) => Math.abs((x - a[0]) * -u[1] + (z - a[1]) * u[0]);
  PLAN.columns.forEach(([x, z]) => { if (off(x, z) < 0.3) out.push([along(x, z) - 1.4, along(x, z) + 1.4]); });
  PLAN.green.forEach(([x0, z0, x1, z1]) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (off(cx, cz) < 1.3) out.push([along(cx, cz) - 3.6, along(cx, cz) + 3.6]); });
  return out;
}
function pack(a, b, items, gap = 1.5, margin = 1.5) {
  // Lays items out in order along a wall, between the columns and clear of the exits. Widths shrink a little when the wall is short of room.
  const lenFt = Math.hypot(b[0] - a[0], b[1] - a[1]) / FT;
  let free = [[margin, lenFt - margin]];
  blockedOn(a, b).forEach(([s0, s1]) => { free = free.flatMap(([u, v]) => (s1 <= u || s0 >= v) ? [[u, v]] : [[u, Math.min(v, s0)], [Math.max(u, s1), v]].filter(([p, q]) => q - p > 3)); });
  const room = free.reduce((t, [u, v]) => t + v - u, 0), want = items.reduce((t, it) => t + it.w + gap, 0), f = Math.min(1, 0.9 * room / want);
  const out = []; let k = 0, s = free.length ? free[0][0] : 0, no = 0;
  for (const src of items) {
    const it = Object.assign({}, src, { w: Math.max(3, Math.round(src.w * f * 2) / 2) });
    if (it.span) { out.push(Object.assign({ s: Math.round(s * 100) / 100 }, it)); s += it.w + gap; while (k < free.length && free[k][1] < s + 3) k++; if (k < free.length) s = Math.max(s, free[k][0]); continue; }
    while (k < free.length) {
      const left = free[k][1] - s;
      if (it.w <= left + 0.01) break;
      if (left >= Math.max(3.5, it.w * 0.7)) { it.w = Math.floor(left * 2) / 2; break; }
      k++; if (k < free.length) s = free[k][0];
    }
    if (k >= free.length) break;
    out.push(Object.assign({ s: Math.round(s * 100) / 100 }, it, { no: ++no })); s += it.w + gap;
  }
  out.missing = items.length - out.length;
  return out;
}
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const PERSONS = ['Narendra Modi', 'Mohan Bhagwat', 'Sachin Chaturvedi', 'Vijay Chauthaiwale', 'L. K. Advani', 'Gautam Adani', 'Ruchira Kamboj', 'Gurumurthy (?)', 'CJI'];
const W1A = [110.8, CW.z1], W1B = [4.4, CW.z1], W3A = [4.2, CW.z0], W3B = [61.8, CW.z0], W4A = [CW.x0, 22.6], W4B = [CW.x0, 1.6], W2A = [CW.x0, 50.2], W2B = [CW.x0, 38.8];
// W1 is laid out in four stretches, so each group sits where the note on the print points
const zone = (x0, x1, items) => { const z = pack([x0, CW.z1], [x1, CW.z1], items, 1.2, 0.5), off = (W1A[0] - x0) / FT; z.forEach((p) => { p.s = Math.round((p.s + off) * 100) / 100; }); return z; };
const w1 = [
  ...zone(110.8, 80.5, [
    I(10, 9, 1.5, 'story', 'Sahebji · photo painted on fabric, print or cut-out'),
    I(13, 8, 2, 'story', 'Tattva Samvad'), I(13, 8, 2, 'story', 'Tattva Samvad'),
    I(6.5, 8, 2, 'quote', 'One-line question · Ishwar Krupa'), I(6.5, 8, 2, 'quote', 'One-line question'), I(6.5, 8, 2, 'quote', 'A message from Sahebji'),
    I(10.5, 8, 2, 'quote', 'Big interesting text'), I(10.5, 8, 2, 'quote', 'Big interesting text'),
    I(4, 6, 2.5, 'map', 'Read the full article · Jyot app · scan'),
  ]),
  ...zone(80.5, 53.0, [...['the Pope', 'the CJI', 'the PM', 'the FM', 'the MEA'].map((p) => I(6.5, 8, 2, 'story', 'Letter to ' + p)), I(6.5, 8, 2, 'story', 'Sahebji and Modi (pending)')]),
  ...zone(53.0, 39.5, [I(27, 1.5, 9.5, 'band', 'LUMINARIES ON SAHEBJI', { span: 1 })]),
  ...zone(30.5, 4.4, [...rep(4, (i) => I(6.5, 8, 2, 'story', 'VK ' + (i + 1) + '.0 · pictures with title')), I(6.5, 8, 2, 'story', 'BRICS · Embassies outreach'), I(6.5, 8, 2, 'story', 'Joint declaration · IKS (?)'), I(10, 8, 2, 'logo', 'Vote of thanks · names')]),
];
w1.forEach((p, i) => { if (p.kind !== 'band') p.no = w1.slice(0, i + 1).filter((q) => q.kind !== 'band').length; });
const LUM = w1.find((p) => p.kind === 'band');

export const BRAND = [
  {
    id: 'W1', name: 'Exit corridor wall', a: W1A, b: W1B, n: [0, -1], hFt: 10, lenFt: 350, back: 0.3,
    where: 'The blue wall on the outer side of the exit corridor, about 3 ft inside the outer wall, read in walking order from the Mountain Area EXIT to the Main Entry.',
    rows: [
      ['Wall', 'About 350 ft as drawn (your note: about 350 to 370 ft). It stands in front of the columns; openings are left at the three emergency exits of the outer wall, which this drawing does not show.'],
      ['Content, in walking order (from your print)', 'Sahebji’s photo, painted on fabric, printed or as a cut-out · matter on Tattva Samvad · one-line questions on Ishwar Krupa or any message Sahebji wants to convey · big interesting texts · “read the full article”: Jyot app and scanner · letters, articles and testimonial insights from Sahebji to the Pope, CJI, PM, FM and MEA, with their pictures · Sahebji and Modi (pending) · Luminaries on Sahebji · VK 1 to 4 pictures with title · BRICS and Embassies outreach banner · Joint declaration, IKS? · Vote of thanks, names.'],
      ['Shown as', 'Panels 8 ft high, 6 to 13 ft wide, bottom edge 2 ft, one or two to a bay between columns. The Luminaries zone is a 30 ft title band with cut-out standees round a Sahebji cut-out, as in your sketch.'],
      ['Open points', 'Sahebji and Modi panel is pending · “IKS?” has a question mark on the print · panel sizes and counts here are placeholders.'],
    ],
    panels: w1,
  },
  {
    id: 'W2', name: 'Best wishes and Feedback wall', a: W2A, b: W2B, n: [1, 0], hFt: 10, lenFt: 37, back: 0.3,
    where: 'The blue wall south of the Main Entry, at the end of the exit corridor.',
    rows: [
      ['Wall', 'About 37 ft between the corner and the Main Entry'],
      ['Content (from your print)', 'Best wishes (the name in brackets could not be read) · Feedback wall.'],
    ],
    panels: pack(W2A, W2B, [I(12, 8, 2, 'story', 'Best wishes'), I(20, 8, 2, 'quote', 'Feedback wall')]),
  },
  {
    id: 'W3', name: '10 ft corridor wall', a: W3A, b: W3B, n: [0, 1], hFt: 10, lenFt: 189, back: 0.3,
    where: 'The blue wall along the north 10 ft corridor, from the entrance corner to the Store Room.',
    rows: [
      ['Wall', 'About 189 ft, with an opening left at the emergency exit.'],
      ['Content (from your print)', 'First stretch, beside the Office, Inventory Room and Media Room: Sahebji banners introducing him and his knowledge in various subjects, so the panellists get familiar with Sahebji. Second stretch, beside Nyay Setu and the Media Lounge: photos with famous personalities: Narendra Modi, Mohan Bhagwat, Sachin Chaturvedi, Vijay Chauthaiwale, L. K. Advani, Gautam Adani, Ruchira Kamboj, Gurumurthy (?), CJI.'],
      ['Shown as', 'Six banners about 13 × 8 ft, then nine photo frames about 4 × 5′6″.'],
      ['Open points', 'Your question on the print: is this corridor for the common public? · Gurumurthy has a question mark.'],
    ],
    panels: pack(W3A, W3B, [...rep(6, (i) => I(13, 8, 2, 'story', 'Sahebji · knowledge in subject ' + (i + 1))), ...PERSONS.map((p) => I(4, 5.5, 3, 'story', 'Photo with ' + p))], 0.8),
  },
  {
    id: 'W4', name: 'Panellists and schedule wall', a: W4A, b: W4B, n: [1, 0], hFt: 10, lenFt: 69, back: 0.3,
    where: 'The blue wall north of the Main Entry, along the first stretch of the 10 ft corridor.',
    rows: [
      ['Wall', 'About 69 ft between the Main Entry and the corner'],
      ['Content (from your print)', 'Panellists and schedule of sessions, day-wise (pending).'],
      ['Shown as', 'One panel per day, 10 × 8 ft, for 13 to 17 January.'],
    ],
    panels: pack(W4A, W4B, rep(5, (i) => I(10, 8, 2, 'story', 'Day ' + (i + 1) + ' · ' + (13 + i) + ' Jan · panellists and schedule'))),
  },
  {
    id: 'W5', name: 'Entry approach frames', a: SOUTH_SIDE[0], b: SOUTH_SIDE[8], n: [-0.8, -0.6], hFt: 10, lenFt: 80, back: 0.6, note: '8 frames of 10 × 10 ft on the exit corridor side, 11 on the Registration side',
    where: 'Both sides of the curved approach outside the Main Entry (printed “80 ft corridor”, 50 ft wide).',
    rows: [
      ['Frames', 'Your note: 80 × 10 ft, each frame design 10 × 10 ft. The CAD drawing of 22 Dec shows 8 frames on the exit corridor side and 11 on the Registration side.'],
      ['Outer side (from your print)', 'YB Sahebji · Bade Sahebji · Gitarth Ganga · Jyot · VK · Partner logos · Vishwahitaya banner.'],
      ['Inner side (from your print)', 'Advisory, patrons: how much prominence to give?'],
      ['Open points', 'Do both sides carry the same content? Frames without a decision are marked “to be decided”. The divider you asked about is W13.'],
    ],
    panels: [],
  },
  {
    id: 'W13', name: 'Entry approach partition', a: CENTRE[0], b: CENTRE[8], n: [-0.8, -0.6], hFt: 10, lenFt: 80, back: 0.6, note: '80 ft long · 10 ft high · 8 frames of 10 × 10 ft on each face',
    where: 'Down the middle of the curved approach outside the Main Entry. It splits the 50 ft approach into two lanes of about 25 ft.',
    rows: [
      ['Partition', '80 ft long, following the curve, 10 ft high, branded on both faces.'],
      ['Shown as', 'Eight frames of 10 × 10 ft on each face: the VK 5.0 key visual alternating with frames marked “to be decided”.'],
      ['Open points', 'Content for the two faces is not on your prints; tell me what goes on each. The lanes are shown as way in on the Registration side (to the metal detectors) and way out on the exit corridor side, which is an assumption.'],
    ],
    panels: [],
  },
  {
    id: 'W6', name: 'VK banner · selfie booth', a: [3.8, 30.0], b: [3.8, 41.4], n: [-1, 0], hFt: 12, lenFt: 37.5, back: 0.3,
    where: 'Back of Showcase 6 (Environment Domain), the wall every visitor faces on walking in through the Main Entry.',
    rows: [
      ['Content (from your print)', 'The VK banner can be converted into a selfie booth.'],
      ['Shown as', 'One VK 5.0 banner, 30 × 9 ft, with a selfie spot marked on the floor.'],
      ['Open point', 'The print does not say where this goes. This wall is an assumption; tell me the place you mean.'],
    ],
    panels: [I(30, 9, 1.5, 'hero', 'VK 5.0', { s: 3.7 })],
  },
  {
    id: 'W7', name: 'Conference Room wall', a: [68.0, 1.36], b: [88.4, 1.36], n: [0, 1], hFt: 10, lenFt: 67, back: 0.3,
    where: 'Inside the Conference Room (Round Table Conf. on your schedule), on the long wall opposite the doors.',
    rows: [
      ['Content (from your print)', 'Mohan and Sachin testimonials relating to GG and other scholars · or, if they are launching a new book, that display · VK 1 to 4 wide-angle pictures of the sessions.'],
      ['Shown as', 'Two testimonial panels and a book display, 10 × 7 ft, then four wide pictures 12 × 6 ft.'],
      ['Open point', 'The arrow on the print pointed at the Session Hall, not at one wall. This wall is an assumption.'],
    ],
    panels: pack([68.0, 1.36], [88.4, 1.36], [I(10, 7, 2, 'story', 'Testimonial · Mohan'), I(10, 7, 2, 'story', 'Testimonial · Sachin'), I(10, 7, 2, 'story', 'New book launch display (if any)'), ...rep(4, (i) => I(12, 6, 2.5, 'story', 'VK ' + (i + 1) + '.0 · session, wide angle'))], 1.2),
  },
  {
    id: 'W8', name: 'VIP Lounge, first wall', a: [114.6, 1.36], b: [128.5, 1.36], n: [0, 1], hFt: 10, lenFt: 46, back: 0.3,
    where: 'Inside the VIP Lounge and Dining, the wall facing the door from the corridor.',
    rows: [
      ['Content (from your print)', 'First wall: GG, Sahebji and Jyot, put in a creative way that shows he is the visionary.'],
      ['Shown as', 'A 10 × 8 ft Sahebji panel with an 8 × 7 ft panel each side for Gitarth Ganga and Jyot.'],
      ['Open point', 'Which wall is the “1st wall” is an assumption.'],
    ],
    panels: [I(8, 6.8, 3.2, 'logo', 'Gitarth Ganga', { s: 7, no: 1 }), I(10, 8, 1.5, 'story', 'Sahebji · the visionary', { s: 18, no: 2 }), I(8, 7, 2, 'logo', 'Jyot', { s: 31, no: 3 })],
  },
  {
    id: 'W9', name: 'VIP Lounge, other walls', a: [114.09, 12.8], b: [114.09, 1.45], n: [1, 0], hFt: 10, lenFt: 37, back: 0.3,
    where: 'Inside the VIP Lounge and Dining, on the Podcast Rooms wall, either side of the two podcast doors; the same treatment continues on the remaining walls.',
    rows: [
      ['Content (from your print)', 'Deep contents relating to Sahebji: tweets and letters. The other three walls can be filled with all the testimonials.'],
      ['Shown as', 'Three panels: tweets, letters, testimonials.'],
    ],
    panels: [I(6.5, 7, 2, 'quote', 'Tweets', { s: 1, no: 1 }), I(6, 5, 3.5, 'story', 'Letters', { s: 8, no: 2 }), I(10, 6.8, 3.2, 'quote', 'Testimonials', { s: 23, no: 3 })],
  },
  {
    id: 'W10', name: 'GG Khand banner', a: [92.1, 15.97], b: [79.4, 15.97], n: [0, -1], hFt: 12, lenFt: 42, back: 0.3,
    where: 'Corridor face of the GG Khand, on the 10 ft corridor (its way in is from the hall foyer).',
    rows: [
      ['Content (from your print)', 'Branding inside GG Khand? Who is doing it, and what: so that the banner outside and inside can relate.'],
      ['Shown as', 'One 20 × 7 ft banner outside, marked “to be decided”.'],
    ],
    panels: [I(20, 7, 2, 'story', 'Gitarth Ganga · to be decided', { s: 12, no: 1 })],
  },
  {
    id: 'W11', name: 'Media byte backdrops', a: [52.6, 4.45], b: [52.6, 12.4], n: [1, 0], hFt: 8, lenFt: 24, back: 0.3,
    where: 'The four media byte boxes (2 × 2 m) against the Nyay Setu wall of the Media Lounge. The other four are on the corridor side (W11B).',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each box.'],
    ],
    panels: rep(4, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.7 + i * 6.52, no: i + 1 })),
  },
  {
    id: 'W11B', name: 'Media byte backdrops · corridor wall', a: [60.71, 8.7], b: [60.71, 16.6], n: [-1, 0], hFt: 8, lenFt: 26, back: 0.3,
    where: 'The other four media byte boxes (5 to 8), on the corridor side of the Media Lounge, built the same as 1 to 4.',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each of these four boxes.'],
    ],
    panels: rep(4, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.7 + i * 6.52, no: i + 5 })),
  },
  {
    id: 'W12', name: 'Podcast Rooms front', a: [104.9, 13.08], b: [113.9, 13.08], n: [0, 1], hFt: 10, lenFt: 28, back: 0.3,
    where: 'Corridor face of the two Podcast Rooms, on the 10 ft corridor (their doors open from the VIP Lounge side).',
    rows: [
      ['Content (from your print)', 'Ask Purva or Rithvi for the design element. (The second name is hard to read on the print.)'],
      ['Shown as', 'One 16 × 6 ft placeholder panel.'],
    ],
    panels: [I(16, 6, 2.5, 'story', 'Podcast · design element (to be briefed)', { s: 6, no: 1 })],
  },
  {
    id: 'B1', name: 'Branding Wall · Store Room', a: [63.81, 9.7], b: [63.81, 1.5], n: [-1, 0], hFt: 12, lenFt: 27, back: 0.3,
    where: 'The Store Room wall facing the 10 ft corridor, marked “BRANDING WALL” on the CAD drawing (not marked on the 24 Dec drawing).',
    rows: [['Content', 'Not on your prints yet.'], ['Shown as', 'One 24 × 8 ft panel marked “to be decided”.']],
    panels: [I(24, 8, 1.5, 'quote', 'Branding wall · to be decided', { s: 1.5, no: 1 })],
  },
  ...[
    ['S1', 'Direction map standee', [4.75, 3.8], [3.85, 3.8], [0, -1], 'At the corner of the 10 ft corridor by Registration.', 'Direction map standee.', 'Direction map'],
    ['S2', 'Map and schedule standee, hall', [77.9, 20.0], [77.9, 20.9], [-1, 0], 'In the hall foyer, before the gate to the GG Khand, facing people coming in.', 'Standee: map and schedule.', 'Map and schedule'],
    ['S3', 'Schedule and map standee, Conference Room', [67.98, 12.75], [68.88, 12.75], [0, -1], 'Inside the Conference Room, beside its entry.', 'Schedule and map.', 'Schedule and map'],
  ].map(([id, name, a, b, n, where, content, t]) => ({ id, name, a, b, n, hFt: 7, lenFt: 3, back: 0.3, where, rows: [['Content (from your print)', content], ['Shown as', 'A 3 × 6 ft standee.']], panels: [I(3, 6, 0.5, 'map', t, { s: 0 })] })),
];

function buildBranding(ctx) {
  const g = ctx.groups.brand, geo = { X: same, Z: same, perFt: FT };
  brandWalls(ctx, BRAND, geo);
  const ink = mat(INK);
  // W5: 10 × 10 ft frames on both sides of the curved approach
  const OUTER = ['YB Sahebji', 'Bade Sahebji', 'Gitarth Ganga', 'Jyot', 'VK', 'Partner logos', 'Vishwahitaya banner', 'To be decided'];
  const INNER = ['Advisory', 'Patrons', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided'];
  const frames = (side, names) => names.forEach((t, i) => {
    const a = side[i], b = side[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const ci = Math.min(7, Math.floor(i * 8 / names.length));
    const cm = [(CENTRE[ci][0] + CENTRE[ci + 1][0]) / 2 - (a[0] + b[0]) / 2, (CENTRE[ci][1] + CENTRE[ci + 1][1]) / 2 - (a[1] + b[1]) / 2];
    const sgn = (-u[1] * cm[0] + u[0] * cm[1]) > 0 ? 1 : -1, n = [-u[1] * sgn, u[0] * sgn];          // face the walkway
    const tbd = t === 'To be decided';
    placePanels(g, { id: 'W5', a, b }, a, n, [{ s: 0.5, w: 9, h: 9, bot: 1, kind: /logo/i.test(t) ? 'logo' : (tbd ? 'quote' : 'story'), t, no: tbd ? undefined : i + 1 }], 'W5', geo);
    const post = box(g, a[0], a[1], 0, 0.12, 10.4 * FT, 0.12, ink); post.userData.wallKey = 'W5';
    if (i === names.length - 1) { const p2 = box(g, b[0], b[1], 0, 0.12, 10.4 * FT, 0.12, ink); p2.userData.wallKey = 'W5'; }
  });
  frames(SOUTH_SIDE, OUTER); frames(NORTH_SIDE, INNER);
  // W13: partition down the middle of the approach, frames on both faces
  const board = mat('#14132e');
  for (let i = 0; i < 8; i++) {
    const a = CENTRE[i], b = CENTRE[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const wallM = box(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, l, 10 * FT, 0.1, board, -Math.atan2(u[1], u[0])); wallM.userData.wallKey = 'W13';
    ctx.colliders.push({ x1: a[0], z1: a[1], x2: b[0], z2: b[1], r: 0.08, top: 10 * FT });
    [1, -1].forEach((sgn) => placePanels(g, { id: 'W13', a, b }, a, [-u[1] * sgn, u[0] * sgn], [i % 2 === 0 ? { s: 0.5, w: 9, h: 9, bot: 0.5, kind: 'hero', t: 'VK 5.0' } : { s: 0.5, w: 9, h: 9, bot: 0.5, kind: 'quote', t: 'To be decided' }], 'W13', geo));
    const post = box(g, a[0], a[1], 0, 0.14, 10.4 * FT, 0.14, ink); post.userData.wallKey = 'W13';
    if (i === 7) { const p2 = box(g, b[0], b[1], 0, 0.14, 10.4 * FT, 0.14, ink); p2.userData.wallKey = 'W13'; }
  }
  // W1: Luminaries on Sahebji, cut-out standees round a Sahebji cut-out (your sketch)
  if (LUM) {
    const x0 = W1A[0] - LUM.s * FT, x1 = x0 - LUM.w * FT, cx = (x0 + x1) / 2, z = CW.z1 - 0.45;
    const disc = (x, y, r, col, text) => {
      const tex = canvasTexture(256, 256, (c, w, h) => { c.fillStyle = col; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${text.length > 9 ? 30 : 40}px ${FONT}`; c.fillText(text, w / 2, h / 2); });
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = Math.PI; m.userData.wallKey = 'W1'; g.add(m);
      const pole = box(g, x, z + 0.02, 0, 0.05, y - r, 0.05, ink); pole.userData.wallKey = 'W1';
    };
    disc(cx, 1.75, 0.95, SAFFRON, 'Sahebji');
    [-4.1, -3.0, -1.9, 1.9, 3.0, 4.1].forEach((d, i) => disc(cx + d, 1.55 + (i % 2) * 0.55, 0.42, '#2a246a', 'Luminary'));
  }
  // selfie spot in front of the VK banner
  const spot = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 32), new THREE.MeshBasicMaterial({ color: 0xe8891a })); spot.rotation.x = -Math.PI / 2; spot.position.set(2.6, 0.03, 34.9); spot.userData.wallKey = 'W6'; g.add(spot);
  flatLabel(g, 'Selfie spot', '', 2.6, 34.9, 1.2, 0.5, true, { color: '#8a4a00', y: 0.035 });
  // standee boards behind the three standee panels
  BRAND.filter((w) => /^S\d/.test(w.id)).forEach((w) => { const m = box(g, (w.a[0] + w.b[0]) / 2 - w.n[0] * 0.03, (w.a[1] + w.b[1]) / 2 - w.n[1] * 0.03, 0, Math.abs(w.b[0] - w.a[0]) + 0.1 || 0.05, 2.05, Math.abs(w.b[1] - w.a[1]) + 0.1 || 0.05, ink); m.userData.wallKey = w.id; });
}

// ---------------------------------------------------------------- visitor flow
// The 24 Dec drawing has no flow arrows. All the arrows shown are filled in along the route.
export const FLOW = [
  { p: [LANE_IN[7], LANE_IN[5], LANE_IN[3], LANE_IN[1], [-1.6, 27.0]], step: 7 },
  { p: [[-0.6, 27.0], [1.5, 27.0], [2.4, 25.0], [2.4, 6.5]], step: 5.5 },
  { p: [[2.8, 12.3], [5.6, 12.3]], n: 1 },
  { p: [[9.9, 11.57], [12.6, 11.57], [17.4, 11.5], [18.6, 12.6], [18.6, 16.5], [25.8, 16.5], [26.2, 21.4], [27.35, 21.6], [27.35, 24.6]], step: 3.2 },
  { p: [[28.8, 28.0], [31.0, 30.5], [37.8, 30.8], [40.6, 33.8], [41.5, 36.0], [65.0, 36.0]], step: 5 },
  { p: [[40.2, 38.4], [36.5, 40.6], [29.6, 38.8], [27.5, 36.0], [12.4, 36.0]], step: 4.5 },
  { p: [[30.8, 29.0], [30.8, 22.5]], n: 2 },
  { p: [[31.2, 20.0], [32.07, 16.2], [32.07, 13.4], [36.5, 12.8], [38.4, 14.0], [42.6, 14.0]], step: 3 },
  { p: [[44.0, 13.2], [50.4, 15.1], [54.2, 15.1], [56.6, 13.0], [56.6, 6.3], [62.2, 6.25]], step: 3.5 },
  { p: [[62.6, 8.0], [62.6, 14.55], [69.7, 14.55]], step: 3.4 },
  { p: [[71.0, 14.55], [131, 14.55]], step: 8 },
  { p: [[63.2, 16.6], [63.2, 20.2], [74.2, 20.2], [75.45, 21.4], [75.45, 24.42], [80.5, 24.42]], step: 3.4 },
  { p: [[81.6, 24.42], [112.4, 24.42]], step: 4.4 },
  { p: [[114.0, 24.7], [127.0, 26.0], [138.6, 28.0], [140.4, 36.5], [138.6, 46.2], [127.0, 48.9], [113.0, 48.95]], step: 6 },
  { p: [[110.4, 48.95], [4.6, 48.95]], step: 9.5 }, { p: [[2.4, 48.9], [2.4, 40.5], [0.4, 36.0], [-3.4, 35.2]], n: 3 },
  { p: [[-4.2, 35.4], LANE_OUT[1], LANE_OUT[3], LANE_OUT[5], LANE_OUT[7]], step: 7 },
  { p: [[148.6, 17.5], [148.9, 22.5], [150.32, 24.6], [150.32, 27.4]], n: 2 },
];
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

// ---------------------------------------------------------------- tour
const S = (n, sub, look) => ({ n, sub, look });
const near = (x, r = 9) => w1.filter((p) => Math.abs(W1A[0] - (p.s + p.w / 2) * FT - x) < r).map((p) => p.t.replace(/ · .*/, '')).filter((t, i, all) => all.indexOf(t) === i).join(' · ');
const w1stop = (x, n) => ({ p: [x, 48.95], stop: S(n, near(x) || 'Exit corridor wall', [x - 4, CW.z1]) });
const RING = [[29.4, 36.0], [30.7, 31.7], [34.56, 30.3], [38.4, 31.7], [39.8, 35.5], [38.4, 39.3], [34.56, 40.7], [30.7, 39.3], [29.4, 36.0], [30.8, 31.0]];
const TOUR = [
  { p: LANE_IN[8], stop: S('Entry approach · W5 and W13', 'Curved approach, 50 ft wide · a branded partition down the middle, frames of 10 × 10 ft along both sides (11 and 8) · Enquiry, Lost and Found at its outer end', [(LANE_IN[5][0] + CENTRE[5][0]) / 2, (LANE_IN[5][1] + CENTRE[5][1]) / 2]) },
  { p: LANE_IN[6] }, { p: LANE_IN[4] }, { p: LANE_IN[2] }, { p: LANE_IN[1] },
  { p: [-2.4, 27.0], stop: S('Main Entry · VK banner selfie booth · W6', '50 ft wide, arch and steps · four metal detectors on the way in · straight ahead, on the back of Showcase 6: the VK banner as a selfie booth (your note)', [3.8, 35.7]) },
  { p: [1.5, 27.0] }, { p: [2.4, 25.0] }, { p: [2.4, 22.5] },
  { p: [2.5, 21.0], stop: S('Panellists and schedule wall · W4', 'Panellists and schedule of sessions, day-wise (pending)', [CW.x0, 9]) },
  { p: [2.4, 13.0] }, { p: [2.8, 12.3] },
  { p: [5.0, 12.3], stop: S('Registration', '59.8 × 24 ft · six counters, the queues come in from the 10 ft corridor · counter 6 is the VIP desk · direction map standee at the corner', [8.5, 12.3]) },
  { p: [7.6, 12.3] }, { p: [7.6, 13.6] }, { p: [9.9, 13.6] }, { p: [10.1, 11.57] }, { p: [12.4, 11.57] },
  { p: [13.2, 11.6], stop: S('Introduction', '40 × 59.4 ft, 14 ft high, top covered with cloth · LED wall 10 × 6.5 ft faces the way in · stage 24 × 8 ft at the far end', [16.0, 16.4]) },
  { p: [17.4, 11.5] }, { p: [18.6, 12.6] }, { p: [18.6, 16.5] }, { p: [25.8, 16.5] }, { p: [26.2, 21.4] }, { p: [27.35, 21.6] }, { p: [27.35, 24.6] },
  { p: [28.8, 28.0], stop: S('VK Exhibition', 'Octonorm panels all round · seven showcases round the Central Vistara', [40, 36]) },
  { p: [31.0, 30.5] }, { p: [37.8, 30.8] }, { p: [40.6, 33.8] }, { p: [41.5, 36.0] },
  { p: [49.0, 36.0], stop: S(DOMAIN[1], 'Showcase 1 · 22 × 40 ft · north row, middle', [49.0, 28]) },
  { p: [64.0, 36.0], stop: S(DOMAIN[2], 'Showcase 2 · 22 × 40 ft · north row, east end', [65.0, 28]) },
  { p: [66.0, 36.4], stop: S(DOMAIN[3], 'Showcase 3 · 22 × 40 ft · south row, east end', [65.0, 44]) },
  { p: [57.4, 36.6] }, { p: [57.2, 39.0] },
  { p: [57.0, 39.5], stop: S(DOMAIN[4], 'Showcase 4 · 22 × 43 ft closed room, walls 12 ft high · Intro, Bhopal Gas Tragedy, Election Story, Silence of Law Book, Timeless Principle, Conclusion', [50.0, 41.6]) },
  ...LEGAL.route.slice(1).map((p) => ({ p })),
  { p: [40.2, 38.9] }, { p: [36.5, 40.7] }, { p: [30.4, 39.3] }, { p: [27.8, 36.2] },
  { p: [20.5, 36.2], stop: S(DOMAIN[5], 'Showcase 5 · 22 × 40 ft · south row, west end', [20.5, 44]) },
  { p: [13.0, 36.0], stop: S(DOMAIN[6], 'Showcase 6 · 22 × 40 ft · west end', [6, 36]) },
  { p: [20.0, 35.8], stop: S(DOMAIN[7], 'Showcase 7 · 22 × 40 ft · north row, west end', [20.5, 28]) },
  { p: [29.4, 36.0], stop: S('Central Vistara', 'Eight-sided platform with a small eight-sided centre · walk round it', VCORE) },
  ...RING.slice(1).map((p) => ({ p })),
  { p: [30.8, 23.5] },
  { p: [31.2, 20.0], stop: S('Dhruv Khel', '31 × 33 ft, 14 ft high · barricade and TV in the forecourt, then a way in on each side to the inner room with the Feedback Walls', [34.6, 15.4]) },
  { p: [32.07, 16.2] }, { p: [32.07, 13.4] }, { p: [36.5, 12.8] }, { p: [38.4, 14.0] }, { p: [42.6, 14.0] },
  { p: [45.6, 12.6], stop: S('Nyay Setu', '40 × 42 ft, 12 ft high · six LED TVs · standing tables', [45.4, 4.6]) },
  { p: [50.4, 15.1] }, { p: [54.2, 15.1] },
  { p: [56.6, 12.4], stop: S('Media Lounge · W11', '40 × 27 ft · eight media byte boxes of 2 × 2 m, four on each side, with standee backdrops', [53.4, 8.8]) },
  { p: [56.6, 6.3] }, { p: [62.4, 6.25] },
  { p: [62.6, 8.0], stop: S('Branding Wall · B1', 'The Store Room wall on the 10 ft corridor', [63.9, 5.4]) },
  { p: [62.6, 14.55] }, { p: [69.73, 14.55] }, { p: [69.73, 12.35] },
  { p: [72.88, 12.3] }, { p: [72.88, 8.2], stop: S('Round Table Conf. · W7', '“Conference Room” on the drawing · 38 × 90 ft, 12 ft high, ply covered, sound proof · 120 chairs and seven sofas, 39 chairs along each side, table for 10 · testimonials and VK 1 to 4 session pictures on the far wall', [90.5, 7.1]) },
  { p: [72.88, 12.3] }, { p: [69.73, 12.35] }, { p: [69.73, 14.55] }, { p: [97.0, 14.55] }, { p: [97.0, 12.0] },
  { p: [98.8, 9.2], stop: S('Sahebji Khand', '38 × 30 ft, 12 ft high, top covered with cloth · way in from the corridor', [101.5, 4.0]) },
  { p: [97.0, 12.0] }, { p: [97.0, 14.55] },
  { p: [109.3, 14.55], stop: S('Podcast Rooms · W12', 'Podcast (A) and (B), 19 × 30 ft each · 1.5 ft riser, top at 10 ft, sound proof · design element to be briefed, on their corridor wall', [109.3, 13.0]) },
  { p: [114.94, 14.55] }, { p: [114.94, 12.0] }, { p: [114.95, 6.9] },
  { p: [118.6, 6.88], stop: S('VIP Lounge and Dining · W8, W9', '38 × 50 ft, 12 ft high, cloth covered · five round tables, serving counter, sofa corner with TV · GG, Sahebji and Jyot on the first wall', [122, 1.3]) },
  { p: [114.95, 6.9] }, { p: [114.94, 12.0] }, { p: [114.94, 14.55] },
  { p: [131.0, 14.55], stop: S('Washroom and Maintenance Room', 'Store / Utility Room 11 × 3 m · Washroom and Maintenance Room (black blocks on the drawing) · Sadhu ji wada 9.9 × 23.1 ft', [139, 11]) },
  { p: [140, 15.0] },
  { p: [148.3, 15.2], stop: S('Back gate · end of the corridor', 'Everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals, and comes back the same way · panelists and VIPs eat in the VIP Lounge · also the emergency exit', [151.3, 15.2]) },
  { p: [148.9, 22.5] }, { p: [150.32, 24.6] }, { p: [150.32, 27.4] },
  { p: [148.6, 29.4], stop: S('Multipurpose Room', '80 × 25 ft · platform 24 × 8 ft, 3 inches high, at the far end', [146.9, 44]) },
  { p: [150.32, 27.4] }, { p: [150.32, 24.6] }, { p: [148.9, 22.5] }, { p: [148.3, 15.2] }, { p: [128.0, 14.55] },
  { p: [104.7, 14.55], stop: S('Sadhvi ji and Sadhu ji Khands', 'Two Khands of 6 × 12 m in Octonorm panels · Sadhvi ji wada 4 × 6 m · Sadhu ji wada 3 × 7 m beyond it', [100, 19]) },
  { p: [86.0, 14.55], stop: S('GG Khand · W10', 'The banner on its corridor wall · the room is entered from the hall foyer', [86.0, 16.1]) },
  { p: [69.73, 14.55] }, { p: [63.2, 14.55] }, { p: [63.2, 20.2] },
  { p: [73.2, 20.2], stop: S('Tatva Samvad Gate · S2', 'The hall foyer, with the gates to the GG Khand and to the exit corridor · map and schedule standee', [77.8, 21.2]) },
  { p: [75.45, 21.4] }, { p: [75.45, 24.42] }, { p: [80.5, 24.42] },
  { p: [81.6, 24.42], stop: S('GG Khand', '30 × 40 ft, 12 ft high · nine LED TVs · two tables and 20 chairs', [88.6, 18.5]) },
  { p: [86.8, 24.42] },
  { p: [88.4, 24.42], stop: S('Tunnel', '80 × 10 ft · from the GG Khand to the Mountain Area', [100, 24.42]) },
  { p: [100, 24.42] }, { p: [111, 24.42] },
  { p: [114.0, 24.7], stop: S('Mountain Area', '91 × 102 ft, open view · out by the EXIT into the exit corridor', [127.4, 36.5]) },
  { p: [127.0, 26.0] }, { p: [138.6, 28.0] }, { p: [140.4, 36.5] }, { p: [138.6, 46.2] }, { p: [127.0, 48.9] }, { p: [113.0, 48.95] },
  w1stop(108.5, 'Exit corridor · W1 begins'), w1stop(98, 'Exit corridor · W1'), { p: [88.15, 48.95] },
  { p: [88.15, 46.6], stop: S('Main Sabha Khand', '70 × 120 ft · stage 50 × 20 ft · drama stage 20 × 10 ft against the Tunnel · chairs are not on the drawing; ' + PLAN.hall + ' shown here', [106, 37]) },
  { p: [88.15, 48.95] }, w1stop(79, 'Exit corridor · W1'), w1stop(61, 'Exit corridor · W1'), w1stop(42, 'Exit corridor · W1'), w1stop(24, 'Exit corridor · W1'), w1stop(9, 'Exit corridor · W1 ends'),
  { p: [2.4, 48.9] },
  { p: [2.7, 48.4], stop: S('Best wishes and Feedback wall · W2', 'Last wall before the way out', [CW.x0, 43]) },
  { p: [2.4, 44.5] }, { p: [2.4, 40] }, { p: [0.4, 36.2] },
  { p: [-3.6, 35.4] }, { p: LANE_OUT[1] },
  { p: LANE_OUT[3], stop: S('Way out', 'Visitors leave by the Main Entry, on the other side of the approach partition', LANE_OUT[6]) },
];
function buildTour() {
  const pts = [], stops = [];
  TOUR.forEach((it) => { pts.push({ x: it.p[0], z: it.p[1], h: 0 }); if (it.stop) stops.push(Object.assign({ i: pts.length - 1 }, it.stop)); });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const length = cum[cum.length - 1];
  stops.forEach((s) => { s.s = cum[s.i]; s.lx = s.look[0]; s.lz = s.look[1]; });
  const at = (s) => {
    s = Math.min(Math.max(s, 0), length); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], span = cum[i] - cum[i - 1], t = span > 1e-6 ? (s - cum[i - 1]) / span : 0;
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: 0 };
  };
  const nearest = (x, z) => { let best = 0, bd = Infinity; for (let s = 0; s <= length; s += 0.75) { const p = at(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = s; } } return best; };
  return { pts, cum, length, stops, at, nearest, route: { from: 0, to: length, at } };
}

// ---------------------------------------------------------------- décor
function buildDecor(ctx) {
  const g = ctx.groups.decor, ink = mat(INK), gold = mat(GOLD, { metalness: 0.5, roughness: 0.35 }), m4 = new THREE.Matrix4();
  // flow arrows: the ones on the print (none on the 24 Dec drawing), plus the filled-in route
  ctx.flow = FLOW;
  const ash = new THREE.Shape(); [[0.95, 0], [0.15, 0.5], [0.15, 0.17], [-0.95, 0.17], [-0.95, -0.17], [0.15, -0.17], [0.15, -0.5]].forEach(([x, y], i) => (i ? ash.lineTo(x, y) : ash.moveTo(x, y)));
  const ageo = new THREE.ShapeGeometry(ash); ageo.rotateX(-Math.PI / 2);
  const printed = new THREE.MeshBasicMaterial({ color: 0xd81b78 }), added = new THREE.MeshBasicMaterial({ color: 0x1565c0 });
  const arrow = (x, z, ux, uz, m, s = 1) => { const a = new THREE.Mesh(ageo, m); a.name = 'flow'; a.position.set(x, 0.045, z); a.rotation.y = Math.atan2(-uz, ux); a.scale.setScalar(s); g.add(a); };
  PLAN.arrows.forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, printed, 0.8));
  FLOW.forEach((f) => flowArrows(f).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, added)));
  // the turning arrows drawn at the six registration counters: into the lane, round to the counter (pink, as printed)
  DESK_Z.forEach((z) => arrow(6.9, z, 1, 0, printed, 0.55));
  const green = new THREE.MeshBasicMaterial({ color: 0x2f9e57 });
  { const teal = mat('#0b7285'); flowArrows({ p: [[118.5, 15.3], [150.6, 15.3]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));      // to food: out by the back gate
    flowArrows({ p: [[150.6, 13.8], [118.5, 13.8]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));
    flatLabel(g, 'To food · Terapanthi Bhavan', 'out and back in by the back gate', 139.5, 16.9, 4.4, 0.55, false, { y: 0.04, color: '#0b7285' }); }
  flowArrows({ p: [[36.06, 45.8], [36.06, 49.6], [41.6, 49.6], [42.36, 51.0]], step: 2.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.7));      // emergency way out of the VK Exhibition
  flowArrows({ p: [[5.6, 44.06], [2.0, 44.06], [2.0, 39.5]], step: 2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.6));
  flowArrows({ p: [[70.3, 36.06], [73.3, 36.06], [73.3, 46.0], [73.3, 48.5]], step: 2.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.6));

  // entry arch across the 50 ft Main Entry
  const gzc = (GATE[0] + GATE[1]) / 2;
  [GATE[0] + 0.3, GATE[1] - 0.3].forEach((z) => { box(g, 0.28, z, 0, 0.9, 5.2, 0.9, ink); box(g, 0.28, z, 5.2, 1.1, 0.2, 1.1, gold); });
  const headFace = new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0  ·  VASUDHAIVA KUTUMBAKAM KI OAR', { w: 2048, h: 150, bg: INK, font: DISPLAY, weight: 400 }) });
  const head = new THREE.Mesh(new THREE.BoxGeometry(GATE[1] - GATE[0], 1.1, 0.5), [ink, ink, ink, ink, headFace, headFace]); head.position.set(0.28, 4.55, gzc); head.rotation.y = Math.PI / 2; head.castShadow = true; g.add(head);
  // approach paving between the two curved lines
  const pave = new THREE.Shape(); NORTH_SIDE.concat(SOUTH_SIDE.slice().reverse()).forEach(([x, z], i) => (i ? pave.lineTo(x, -z) : pave.moveTo(x, -z)));
  const pg = new THREE.ShapeGeometry(pave); pg.rotateX(-Math.PI / 2); const pm = new THREE.Mesh(pg, mat('#cdbfa6')); pm.position.y = -0.03; pm.receiveShadow = true; g.add(pm);

  // Mountain Area set piece (placeholder: the layout only draws the area)
  const rock = mat('#b9c7b2', { flatShading: true }), snow = mat('#eef4f6', { flatShading: true });
  [[127.4, 36.8, 6.2, 8.0, snow], [123.1, 32.7, 3.4, 4.2, rock], [123.5, 41.1, 3.6, 4.6, rock], [131.5, 32.5, 3.2, 3.8, rock], [131.3, 41.5, 3.6, 4.4, rock], [127.1, 29.9, 2.6, 3.0, rock], [127.5, 44.1, 2.8, 3.2, rock]]
    .forEach(([x, z, r, h, m]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), m); c.position.set(x, h / 2, z); c.rotation.y = x; c.castShadow = true; g.add(c); ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: r * 0.8 }); });

  // Introduction: the LED wall, 10 × 6.5 ft, screen on the side facing the way in
  const led = new THREE.Mesh(new THREE.PlaneGeometry(10 * FT, 6.5 * FT), new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0', { w: 800, h: 520, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'LED wall 10 × 6.5 ft' }) }));
  led.position.set(LEDWALL[0] - 0.02, 4.75 * FT, (LEDWALL[1] + LEDWALL[3]) / 2); led.rotation.y = -Math.PI / 2; g.add(led);

  // planters at the gate and the stage
  const spots = [[-0.6, GATE[0] - 0.9], [-0.6, GATE[1] + 0.9], [105.0, 28.9], [105.0, 46.1]];
  const pot = new THREE.CylinderGeometry(0.3, 0.22, 0.5, 12); pot.translate(0, 0.25, 0);
  const leaf = new THREE.SphereGeometry(0.5, 10, 8); leaf.scale(1, 1.25, 1); leaf.translate(0, 1.1, 0);
  const pots = new THREE.InstancedMesh(pot, mat('#3a3a44'), spots.length), leaves = new THREE.InstancedMesh(leaf, mat('#3f8f4f', { flatShading: true }), spots.length);
  spots.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); pots.setMatrixAt(i, m4); leaves.setMatrixAt(i, m4); });
  pots.castShadow = leaves.castShadow = true; g.add(pots, leaves);
}

// ---------------------------------------------------------------- roof: blue steel frame as in the original 3D model (shown with the Roof button)
// Pitched lattice trusses across the width at every bay of the side columns, purlins and diagonal bracing along the length,
// quilted blue sheeting on top, gable ends open. Eave about 23 ft, ridge about 36 ft: heights are a first guess, to be corrected.
const EAVE = 7.0, TOPEDGE = EAVE + 0.9, RIDGE = EAVE + 4.1;
function buildRoof(ctx) {
  const g = ctx.groups.roof, Z0 = 0.85, Z1 = 51.55, ZM = (Z0 + Z1) / 2, X0 = 0.85, X1 = 151.11;
  const steel = mat('#1d4fc0', { metalness: 0.35, roughness: 0.5 });
  const segs = [];                                   // [x1, y1, z1, x2, y2, z2, thickness]
  const S = (a, b, t) => segs.push([...a, ...b, t]);
  const topY = (z) => TOPEDGE + (RIDGE - TOPEDGE) * (1 - Math.abs(z - ZM) / (ZM - Z0));
  // trusses at the side-column bays (and across the three door bays where the drawing has no column)
  const side = PLAN.columns.filter(([, z]) => z > 51).map(([x]) => x).concat([33.39, 78.35, 123.45]).sort((a, b) => a - b);
  const N = 20, zs = Array.from({ length: N + 1 }, (_, i) => Z0 + (Z1 - Z0) * i / N);
  side.forEach((x) => {
    for (let i = 0; i < N; i++) {
      const za = zs[i], zb = zs[i + 1];
      S([x, topY(za), za], [x, topY(zb), zb], 0.22);              // top chord
      S([x, EAVE, za], [x, EAVE, zb], 0.2);                       // bottom chord
      const up = (i < N / 2) ? [za, zb] : [zb, za];               // diagonals lean towards the ridge
      S([x, EAVE, up[0]], [x, topY(up[1]), up[1]], 0.1);
    }
    zs.forEach((z) => S([x, EAVE, z], [x, topY(z), z], 0.1));   // verticals
  });
  // purlins along the length at every top-chord node, bottom-chord ties at every second node, eave beams
  zs.forEach((z, i) => { S([X0, topY(z) + 0.16, z], [X1, topY(z) + 0.16, z], 0.14); if (i % 2 === 0) S([X0, EAVE, z], [X1, EAVE, z], 0.1); });
  // diagonal bracing in the roof plane between trusses
  for (let k = 0; k < side.length - 1; k++) {
    const xa = side[k], xb = side[k + 1];
    for (let i = 0; i < N; i++) {
      const za = zs[i], zb = zs[i + 1];
      if ((i + k) % 2) S([xa, topY(za) + 0.12, za], [xb, topY(zb) + 0.12, zb], 0.07); else S([xa, topY(zb) + 0.12, zb], [xb, topY(za) + 0.12, za], 0.07);
    }
  }
  // columns: the perimeter columns of the drawing carried up to the roof
  PLAN.columns.forEach(([x, z]) => {
    const edge = z < 1.5 || z > 51 || x < 1.5 || x > 150.5;
    if (!edge) return;
    const h = (z < 1.5 || z > 51) ? TOPEDGE : EAVE;
    segs.push([x, 0, z, x, h, z, 0.42]);
  });
  const geo = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(geo, steel, segs.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), sc = new THREE.Vector3();
  segs.forEach(([x1, y1, z1, x2, y2, z2, t], i) => {
    a.set(x1, y1, z1); b.set(x2, y2, z2); d.subVectors(b, a); const l = d.length(); d.normalize();
    q.setFromUnitVectors(X, d); sc.set(l, t, t); m4.compose(a.clone().add(b).multiplyScalar(0.5), q, sc); im.setMatrixAt(i, m4);
  });
  g.add(im);
  // sheeting: two slopes with a quilted blue panel pattern, seen the same from inside and outside
  const quilt = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#1b2f6e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = (i + 0.5) * w / 4, cy = (j + 0.5) * h / 4, gr = c.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, w / 6);
      gr.addColorStop(0, '#6f8fd6'); gr.addColorStop(1, '#22397e'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(cx, cy - h / 8 + 2); c.lineTo(cx + w / 8 - 2, cy); c.lineTo(cx, cy + h / 8 - 2); c.lineTo(cx - w / 8 + 2, cy); c.closePath(); c.fill();
    }
  });
  quilt.wrapS = quilt.wrapT = THREE.RepeatWrapping;
  const slope = Math.hypot(ZM - Z0, RIDGE - TOPEDGE), L = X1 - X0 + 1.2;
  quilt.repeat.set(L / 4, slope / 4);
  const sheet = new THREE.MeshStandardMaterial({ map: quilt, roughness: 0.75, metalness: 0.1, side: THREE.DoubleSide });
  [[Z0, 1], [Z1, -1]].forEach(([ze, s]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L, slope + 0.6), sheet);
    const ang = Math.atan2(RIDGE - TOPEDGE, ZM - Z0);
    m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2 + s * ang;
    m.position.set((X0 + X1) / 2, (TOPEDGE + RIDGE) / 2 + 0.3, (ze + ZM) / 2);
    g.add(m);
  });
  // ceilings (see FINISH): shown with the roof
  const plyC = new THREE.MeshStandardMaterial({ map: plyTexture(), roughness: 0.85, side: THREE.DoubleSide }), clothC = new THREE.MeshStandardMaterial({ color: '#f3f1ea', roughness: 0.95, side: THREE.DoubleSide });
  FINISH.forEach(([n, h, ceil]) => {
    const a = AREAS.find((q) => q.name === n); if (!a) return;
    const [x0, z0, x1, z1] = a.r, m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), ceil === 'cloth' ? clothC : plyC);
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, h * FT + 0.09, (z0 + z1) / 2); g.add(m);
  });
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
}

export default {
  PLAN, DOMAIN, LEGAL,
  id: 'dome', packed: () => BRAND.map((w) => [w.id, w.panels.length, w.panels.missing || 0]), X: same, Z: same, TAGS, BRAND, AREAS,
  start: { x: LANE_IN[8][0], z: LANE_IN[8][1], yaw: Math.atan2(LANE_IN[6][0] - LANE_IN[8][0], -(LANE_IN[6][1] - LANE_IN[8][1])) },
  hallBox: [-25, -1, 153.5, 62], shadowHalf: 120,
  buildVenue, buildTour, buildBranding, buildDecor, buildRoof,
  overviewDir: (aspect) => (aspect > 1 ? [0.08, 0.74, 0.78] : [-0.85, 0.7, 0.35]),
  clampPick(pt) { pt.z = Math.min(Math.max(pt.z, -3), 60); pt.x = Math.min(pt.x, 151); },
  drawMini(g, mx, mz, ms) {
    const rect = (c, r) => { g.fillStyle = c; g.fillRect(mx(r[0]), mz(r[1]), (r[2] - r[0]) * ms, (r[3] - r[1]) * ms); };
    const poly = (c, P) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](mx(p[0]), mz(p[1]))); g.closePath(); g.fill(); };
    rect('#dedbd3', [0, 0, LEN, WID]);
    PLAN.yellow.forEach((p) => poly('#f4e36c', p)); PLAN.yellow_fill.forEach((r) => rect('#f4e36c', r));
    AREAS.slice().sort((a, b) => (b.r[2] - b.r[0]) * (b.r[3] - b.r[1]) - (a.r[2] - a.r[0]) * (a.r[3] - a.r[1])).forEach((a) => { if (a.c && !a.poly && a.group !== C) rect(a.c, a.r); });
    poly('#ffd27a', PLAN.vistara); GREYBLOCKS.forEach((r) => rect('#9a9a9a', r));
    g.fillStyle = '#2f49d1'; PLAN.seats.forEach(([x, z], i) => { if (i % 3 === 0) g.fillRect(mx(x), mz(z), Math.max(1, ms * 0.5), Math.max(1, ms * 0.5)); });
  },
};
