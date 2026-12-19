// VK 5.0 venue, built from the CAD layout "FREEDOM PARK DOME FP" dated 10 Dec 2026, brought up to the drawing
// "FREEDOM PARK DOME_FP_081226 Model (1)" of 18 Dec 2026 (sizes and positions as drawn).
// The geometry comes straight from the drawing's own lines (src/plan.json, made by tools/plan.py).
// The print is turned a quarter turn clockwise: the Main Entry is on the left, x runs up the length of the dome
// and z runs across it. All plan coordinates are metres.
import { THREE, mat, box, flatLabel, signTexture, canvasTexture, rng, FONT, DISPLAY } from '../util.js';
import { brandWalls, placePanels } from '../panels.js';
import PLAN from '../plan.json';

const FT = 0.3048, same = (v) => v;
const LEN = 152.03, WID = 52.4;                 // outer size of the dome as drawn: about 499 ft × 172 ft
const IN = { x0: 0.55, z0: 0.55, x1: 151.45, z1: 51.86 };   // inner faces of the outer wall
const GATE = [23.24, 38.62];                    // the Main Entry opening in the west wall (z range), 50 ft
const H_OUT = 12 * FT, H_WALL = 10 * FT, H_THIN = 8 * FT, H_SHOW = 12 * FT;
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a';
const SHOW = PLAN.showcases;
const DRAMASTAGE = [88.92, 44.41, 95.0, 47.51];    // 20 × 10 ft as drawn, against the exit corridor side of the hall, steps either side

// ---------------------------------------------------------------- layout changes of 18 Dec 2026, applied to the geometry read from the drawing
const WALL_LISTS = [PLAN.walls, PLAN.thin, PLAN.red];
const sameSeg = (s, t) => s.every((v, i) => Math.abs(v - t[i]) < 0.06);
function dropSegs(...segs) { WALL_LISTS.forEach((L) => { for (let i = L.length - 1; i >= 0; i--) if (segs.some((t) => sameSeg(L[i], t))) L.splice(i, 1); }); }
function openH(zc, g0, g1) {                       // cut a door gap g0..g1 (metres along x) out of the walls that run across x at z = zc
  WALL_LISTS.forEach((L) => {
    for (let i = L.length - 1; i >= 0; i--) {
      const [a, b, c, d] = L[i], lx = Math.min(a, c), hx = Math.max(a, c), lo = Math.min(b, d), hi = Math.max(b, d);
      if (hx - lx <= hi - lo || zc < lo - 0.2 || zc > hi + 0.2 || hx <= g0 || lx >= g1) continue;
      const parts = [];
      if (g0 - lx > 0.05) parts.push([lx, b, Math.min(hx, g0), d]);
      if (hx - g1 > 0.05) parts.push([Math.max(lx, g1), b, hx, d]);
      L.splice(i, 1, ...parts);
    }
  });
}
// Media Room: the opening to Nyay Setu at its north-east corner is closed
PLAN.walls.push([40.41, 4.74, 40.56, 5.6]);
// Media Room: the sofa group in the centre goes, tables and chairs run wall to wall instead
PLAN.sofas = PLAN.sofas.filter(([x0, z0, x1, z1]) => !(x0 > 30.3 && x1 < 38.4 && z0 > 5.2 && z1 < 9.4));
// Podcast Rooms: the original seating goes, the set is rebuilt against the wall on the main gate side of each room
PLAN.sofas = PLAN.sofas.filter(([x0, z0, x1, z1]) => !(x0 > 65.9 && x1 < 81.3 && z1 < 5.0));
// Inventory Room: no way into the Introduction, it is reached only through the Office
PLAN.walls.push([23.89, 9.93, 24.96, 10.08]);
// GG Khand: a second door in the corridor wall, so the way through is a U: in by the west door, round the inside, out by the east door
dropSegs([85.06, 18.13, 85.21, 22.43]);
PLAN.walls.push([85.06, 16.8, 86.51, 16.96], [85.06, 16.8, 85.21, 17.2], [85.06, 18.5, 85.21, 20.7], [85.06, 22.0, 85.21, 22.43],   // corridor wall closed at the old door; end wall facing the main gate with two doors, 17.2–18.5 (in) and 20.7–22.0 (out)
  [85.21, 19.52, 94.8, 19.68]);                                  // GG Khand: lengthwise divider, in at the left door, round the end, back out by the right door
// Khands, in order from the GG Khand: Sadhvi ji Khand, Sadhvi ji wada (touching), a 1 ft gap, Sadhu ji Khand, Sadhu ji wada (touching)
dropSegs([115.38, 16.8, 115.54, 20.95], [106.39, 18.13, 106.55, 22.43], [107.82, 16.8, 115.54, 16.96], [105.87, 16.8, 106.5, 16.96], [96.75, 16.8, 104.55, 16.96], [96.75, 22.3, 115.33, 22.43],
  [131.3, 18.57, 131.3, 20.29], [124.21, 17.27, 124.21, 20.29], [121.7, 18.1, 121.7, 22.4], [124.21, 17.27, 129.81, 17.27], [115.54, 18.08, 121.71, 18.08], [124.21, 20.29, 131.3, 20.29], [116.71, 22.43, 121.71, 22.43],
  [124.213, 20.294, 131.298, 20.294], [131.298, 21.362, 124.213, 21.362], [115.537, 16.803, 122.623, 16.803], [122.623, 18.08, 115.537, 18.08]);
PLAN.walls.push(
  [97.25, 16.8, 104.4, 16.96], [105.7, 16.8, 113.9, 16.96], [115.2, 16.8, 122.16, 16.96],            // corridor wall, doors at 104.4–105.7 and 113.9–115.2
  [97.25, 22.3, 122.16, 22.43],                                                                      // hall and Mountain Area side
  [106.4, 16.96, 106.56, 19.5], [106.4, 20.8, 106.56, 22.3],                                         // Sadhvi ji Khand | its wada, door between
  [112.6, 18.1, 112.76, 22.43], [113.0, 16.96, 113.16, 22.3],                                        // end of the wada, then the 1 ft gap, then the Sadhu ji Khand
  [122.0, 16.96, 122.16, 18.3], [122.0, 19.5, 122.16, 22.43]);                                       // Sadhu ji Khand | its wada, door between
PLAN.thin.push([122.16, 17.27, 129.2, 17.27], [122.16, 20.29, 129.2, 20.29], [129.2, 17.27, 129.2, 20.29]);
// Media byte room: closed on the corridor side of the lounge so the six spots stay inside it
PLAN.thin.push([53.07, 10.38, 60.2, 10.38]);
dropSegs([52.75, 11.9, 53.07, 17.79], [52.6, 11.9, 52.6, 17.79]);      // the Nyay Setu side wall of spots 4 to 6 is opened
PLAN.thin.push([55.54, 11.9, 55.54, 17.49], [53.07, 11.9, 55.54, 11.9]);
PLAN.walls.push([53.41, 4.58, 53.9, 4.74], [55.2, 4.58, 57.41, 4.74]);        // the corridor side of the Media Lounge is closed, except one emergency entry (1.3 m) just before spot 1
// Multipurpose Room: no way in from the Mountain Area. The way in and out is from the end of the corridor, beside the shoe rack
PLAN.walls.push([146.9, 22.85, 147.06, 24.85]);
// Podcast Rooms: the two doors side by side at the corner, either side of the dividing wall
// (the drawing of 18 Dec already has them so: 71.33–72.55 and 72.7–73.92; the dividing wall is carried up to the front wall between them)
PLAN.walls.push([72.55, 6.23, 72.7, 7.4]);
// Session Hall: the long table area is drawn as an outline on the floor (a carpet here); no wall between the chairs and the table area (your note)
dropSegs([96.89, 1.69, 96.89, 13.17], [96.89, 2.6, 105.12, 2.6], [96.89, 12.25, 103.6, 12.25], [105.12, 2.6, 105.12, 12.05]);
// VIP Lounge: the sofas stay in the corner (your layout), so the 8 × 8 ft box drawn there is left out
dropSegs([115.71, 2.03, 117.54, 2.03], [117.54, 2.03, 117.54, 3.86], [115.71, 3.86, 117.54, 3.86]);
// Introduction: the bar drawn between the front and back chair blocks is built as a low divider, not a full wall
const INTRO_DIVIDER = [18.95, 11.29, 19.11, 20.28];
dropSegs(INTRO_DIVIDER);
// Emergency exits: one at the end of the corridor by the washroom (gate already built), one out of the VK Exhibition between Showcases 4 and 5 (Legal and Finance Domains)
PLAN.green.push([150.42, 14.3, 151.41, 16.1]);
openH(46.29, 32.9, 34.7);

// ---------------------------------------------------------------- areas (name, size, rectangle x0,z0,x1,z1)
const R = 'Rooms and halls', E = 'Exhibition', C = 'Corridors, entry and services';
const A = (name, sub, r, group, o = {}) => Object.assign({ name, sub, r, group, h: 3.4 }, o);
// showcases 1 to 7 are named by domain (your list of 19 Dec)
export const DOMAIN = { 1: 'Social Domain', 2: 'Governance Domain', 3: 'Economics Domain', 4: 'Legal Domain', 5: 'Finance Domain', 6: 'Environment Domain', 7: 'AI Domain' };
const show = (n, where) => A(DOMAIN[n], 'Showcase ' + n + ' · 20 × 40 ft · ' + where, SHOW[n].slice(0, 4), E, { c: '#ffb38f', h: 4.2, y: 0.2, w: 7, at: showAt(n) });
function showAt(n) { const [x0, z0, x1, z1, side] = SHOW[n]; return side === 'n' ? [(x0 + x1) / 2, z1 - 1.7] : side === 's' ? [(x0 + x1) / 2, z0 + 1.7] : [x1 - 1.7, (z0 + z1) / 2]; }
export const AREAS = [
  A('Registration', '23 × 57′7″ · six counters with queue lanes · counter 6 is the VIP desk, in a barricaded lane beside the VIP gate', [4.6, 4.7, 11.7, 22.3], R, { c: '#bfe3f5', at: [10.1, 8.4], w: 6.5, rot: 1 }),
  A('Introduction', '40 × 60 ft · 306 chairs drawn, a low divider between the front and back blocks (a bar on the drawing) · stage 32 × 10 ft, 2′6″ high, with a 20 ft LED screen', [11.9, 10.1, 30.0, 22.3], R, { c: '#cdeccf', at: [19.4, 16.25], w: 9, y: 0.03 }),
  A('Office and First Aid', '18 × 40 ft', [11.9, 4.7, 23.9, 9.9], R, { c: '#d9defa' }),
  A('Inventory Room', '18 × 20 ft · entered only through the Office, no door to the Introduction', [24.1, 4.7, 30.0, 9.9], R, { c: '#f6c9c4' }),
  A('Media Room', '18 × 34 ft · office space for media people (your note) · tables and chairs wall to wall round the room, no sofas', [30.2, 4.7, 40.4, 9.9], R, { c: '#cdeccf' }),
  A('Dhruv Khel', '40 × 34 ft · inner room 30′1″ deep, then a forecourt open to the exhibition with two entries · the inner room opens into Nyay Setu', [30.2, 10.1, 40.4, 22.4], R, { c: '#d9defa', at: [35.3, 13.2], w: 7 }),
  A('Nyay Setu', '43 × 40 ft · six 55-inch LED TVs where the drawing puts them, three on the left wall and three on the right wall as you walk in', [40.6, 4.7, 52.8, 17.8], R, { c: '#d9defa', at: [46.7, 11.5], w: 8 }),
  A('Media Lounge', '43 × 18 ft · six media byte boxes, printed 8 × 8 ft: 1 to 3 on the corridor-side wall here, 4 to 6 against the Nyay Setu side · one emergency entry from the corridor · standee backdrops for media bytes (your note)', [53.1, 4.75, 60.2, 10.38], R, { c: '#cdeccf', at: [55.6, 7.6], w: 4.3 }),
  A('Maintenance Room (centre)', '16′6″ × 52′8″ · closed service room', [44.1, 17.8, 59.4, 22.8], R, { c: '#9a9a9a', light: 1, y: H_WALL + 0.04, label: 'Maintenance Room' }),
  A('Podcast Room 1', '20 × 30 ft · raised landing with steps in front · the two doors side by side at the corner', [63.4, 1.31, 72.55, 7.4], R, { c: '#d9defa' }),
  A('Podcast Room 2', '20 × 30 ft · raised landing with steps in front · the two doors side by side at the corner', [72.7, 1.31, 81.84, 7.4], R, { c: '#d9defa' }),
  A('Session Hall', 'Printed “Section Hall 38′ × 78′” · 90 chairs, then the long table area, open, no wall between (18′ × 6′7″ table for 12, Sahebji and Sadhvi ji seating along the side walls) · a door at each end · your note: about 250 people', [82.0, 1.7, 106.0, 13.2], R, { c: '#ffe6bd', pen: true, at: [89.4, 10.4], w: 10, y: 0.03 }),
  A('Sahebji Khand', '38 × 30 ft', [106.2, 1.7, 115.3, 13.2], R, { c: '#ffe6bd' }),
  A('VIP Lounge and Dining', '38 × 40 ft as printed · 10 round tables (3 ft dia, 4 chairs each, 10 ft centre to centre) · 5 counter tables 6 × 3 ft · 2 sofas in the corner facing the guest door, TV unit on the west wall · hand wash basin · herbal tea stall', [115.5, 1.7, 127.4, 13.2], R, { c: '#c5c7fb', at: [121.5, 7.43], w: 2.9 }),
  A('Store Room', '38 × 12 ft', [127.5, 1.7, 131.2, 13.2], R, { c: '#f3b08a' }),
  A('Washroom', '39′6″ × 66′', [131.3, 0.55, 151.4, 12.6], R, { c: '#efefef', at: [141.3, 6.6], w: 7 }),
  A('Maintenance Room (east)', '16′4″ × 48′', [131.3, 17.9, 145.9, 22.8], R, { c: '#e4e2dc', label: 'Maintenance Room' }),
  A('GG Khand', '18 × 40 ft · two doors in one line in the end wall facing the main gate, Enter at the north end and Exit at the south end, with a divider so visitors go in, turn round the far end and come back out · your note: decide the branding inside, so the banner outside can relate', [85.2, 16.9, 97.3, 22.3], R, { c: '#ffe6bd' }),
  A('Sadhvi ji Khand', '18 × 30 ft · next to the GG Khand · door through to the Sadhvi ji wada', [97.4, 16.9, 106.4, 22.3], R, { c: '#ffc46b' }),
  A('Sadhvi ji wada', '14 × 20 ft · touches the Sadhvi ji Khand', [106.5, 18.1, 112.7, 22.4], R, { c: '#c5c7fb' }),
  A('Sadhu ji Khand', '18 × 30 ft · 1 ft gap after the Sadhvi ji wada · door through to the Sadhu ji wada', [113.0, 16.9, 122.0, 22.3], R, { c: '#ffc46b' }),
  A('Sadhu ji wada', '10 × 23 ft · touches the Sadhu ji Khand', [122.1, 17.3, 129.2, 20.3], R, { c: '#c5c7fb' }),
  A('Main Sabha Khand', 'Hall Area · about 125 × 82 ft up to the stage · 864 chairs drawn in 9 blocks, 5 ft aisles', [69.2, 22.5, 107.2, 47.5], R, { c: '#d6d3cb', pen: true, at: [76.5, 36.5], w: 13, rot: 1, h: 4 }),
  A('Drama stage', 'Pathshala drama competition, evening · 10 × 20 ft stage as drawn, 2′6″ high, steps either side, with a 16 ft LED screen behind it, on the exit corridor side of the Main Sabha Khand', DRAMASTAGE, R, { c: '#f2c9a0', h: 3.4, y: 0.8, noLabel: 1 }),
  A('Stage', '60 × 20 ft · 12′3″ from the Tunnel, 10′10″ from the chairs, as drawn', [107.21, 29.22, 113.31, 47.51], R, { c: '#f2c9a0', h: 5.4, y: 1.27 }),
  A('Tunnel', '80 × 10 × 10 ft · from the hall into the Mountain Area', [88.93, 22.44, 113.31, 25.48], R, { c: '#d9d4cc', at: [101.1, 23.96], w: 8.5, y: H_WALL + 0.12 }),
  A('Mountain Area', '95 × 100 ft · one-way loop from the Tunnel, out down the steps into the exit corridor', [113.31, 22.44, 143.79, 51.8], R, { c: '#e7efe4', at: [128.5, 47.6], w: 12 }),
  A('Multipurpose Room', '25 × 80 ft · entry and exit from the end of the corridor, beside the shoe rack · closed to the Mountain Area', [143.9, 25.0, 151.4, 49.1], R, { c: '#ffe6bd', pen: true }),
  A('VK Exhibition', 'About 211 × 74 ft · 7 showcases around the Central Vistara', [4.6, 23.6, 68.9, 46.3], E, { c: '#d6d3cb', pen: true, at: [47.6, 34.9], w: 13, h: 4.2 }),
  show(1, 'north row, middle · first on the route'), show(2, 'north row, east end'), show(3, 'south row, east end'), show(4, 'south row, middle'),
  show(5, 'south row, west end'), show(6, 'west end, its back to the Main Entry'), show(7, 'north row, west end · last before the Central Vistara'),
  A('Central Vistara', 'Eight-sided, about 31 × 31 ft · the flow arrows on the print go round it clockwise', [29.0, 30.2, 38.5, 39.7], E, { c: '#ffd27a', h: 4, at: [33.74, 36.7], w: 5, y: 0.26, poly: PLAN.vistara }),
  A('Main Entry', '50 ft wide · arch and steps', [-2.4, GATE[0], 4.5, GATE[1]], C, { h: 6, at: [1.9, 30.9], w: 9, rot: 1 }),
  A('Entry approach', 'Printed “80 ft corridor” · 50 ft wide, curved · your note: frames of 10 × 10 ft along it', [-22, 23, -2.4, 62], C, { h: 5, noLabel: 1 }),
  A('8 ft corridor', 'From the Main Entry along the west and north sides to the Media Lounge · your question: is this for the common public?', [0.6, 0.6, 63.25, 4.1], C, { c: '#f4e36c', at: [31, 2.3], w: 8, sub0: 1 }),
  A('10 ft corridor', 'Past the Media Lounge and the Podcast Rooms', [60.2, 10.27, 81.84, 13.32], C, { c: '#f4e36c', at: [71.5, 11.8], w: 8, sub0: 1 }),
  A('11 ft corridor', 'Between the Session Hall block and the Khands', [81.84, 13.32, 131.3, 16.8], C, { c: '#f4e36c', at: [100, 15.1], w: 8, sub0: 1 }),
  A('10 ft exit corridor', 'From the steps out of the Mountain Area back to the Main Entry · about 355 ft · your note: 350 to 370 ft of wall for content', [0.6, 47.51, 111.8, 51.8], C, { c: '#f4e36c', at: [60, 50], w: 10, sub0: 1 }),
  A('Back gate · to food', 'Washroom end of the 11 ft corridor · everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals and comes back the same way; panelists and VIPs eat in the VIP Lounge and Dining · also the emergency exit', [146.9, 12.6, 151.4, 17.9], C, { noLabel: 1, h: 2 }),
  A('Shoe rack (12 × 3 ft)', 'Outside Podcast Room 2, along its front wall and against the Session Hall wall (your note) · size assumed', [78.18, 7.56, 81.84, 8.47], C, { noLabel: 1, h: 2 }),
  A('Shoe rack (12 × 36 ft)', 'At the way into the hall from the corridors', [68.1, 16.3, 78.9, 18.1], C, { noLabel: 1, h: 2 }),
  A('Shoe rack (10 × 23 ft)', 'On the exit corridor side of the hall', [73.3, 46.2, 80.3, 47.5], C, { noLabel: 1, h: 2 }),
  A('Drinking water', 'Two points between the hall and the exhibition · Table for Jakhi, 14 × 2′6″, between them', [69.2, 23.6, 71.8, 46.0], C, { noLabel: 1, h: 2 }),
];

// name signs over doors: text, x, z, 1 = door in a wall that runs across the dome (north to south), sign width in metres
const DOORS = [
  ['Introduction · Main entry', 11.8, 11.47, 1, 2.4], ['VIP entry', 11.8, 19.9, 1, 1.3], ['VK Exhibition', 26.45, 22.35, 0, 1.6],
  ['Office and First Aid', 12.65, 4.65, 0, 1.6], ['Media Room', 39.75, 4.65, 0, 1.4], ['Emergency entry · VIP panelists and media byte', 54.55, 4.65, 0, 1.3], ['Podcast Room 1', 71.94, 7.48, 0, 1.2], ['Podcast Room 2', 73.31, 7.48, 0, 1.2], ['Session Hall', 82.95, 13.25, 0, 1.2], ['Session Hall', 105.2, 13.25, 0, 1.4],
  ['Sahebji Khand', 107.15, 13.25, 0, 1.5], ['VIP Lounge', 116.3, 13.25, 0, 1.4], ['VIP Lounge', 126.6, 13.25, 0, 1.3], ['Store Room', 128.5, 13.25, 0, 1.3],
  ['GG Khand · Enter', 85.14, 17.85, 1, 1.3], ['GG Khand · Exit', 85.14, 21.35, 1, 1.3], ['Sadhvi ji Khand', 105.05, 16.9, 0, 1.4], ['Sadhu ji Khand', 114.55, 16.9, 0, 1.4],
  ['Inventory · via Office', 24.02, 9.4, 1, 1.0], ['Multipurpose Room · Entry and Exit', 147.95, 22.85, 0, 1.9],
  ['Multipurpose Room', 150.4, 24.95, 0, 1.6], ['Tunnel', 88.93, 23.96, 1, 3.0], ['Mountain Area', 113.31, 23.96, 1, 2.6], ['Exit', 113.31, 49.7, 1, 3.3],
];

export const TAGS = [
  ['Main Sabha Khand', [88, 37], 1], ['VK Exhibition', [47.6, 34.9], 1], ['Session Hall', [94, 7.4], 1], ['Mountain Area', [128.5, 37.5], 1],
  ['Registration', [8.2, 13.5]], ['Introduction', [20, 16.2]], ['Dhruv Khel', [35.3, 16.2]], ['Nyay Setu and Media Lounge', [50, 11.5]],
  ['Central Vistara', [33.74, 34.92]], ['Stage', [110.3, 38.3]], ['VIP Lounge and Dining', [121.4, 7.4]], ['Khands', [105, 19.6]], ['Main Entry', [-1.5, 30.9]],
  ['Tunnel', [101.1, 24]], ['Multipurpose Room', [147.6, 37]], ['Podcast Rooms', [72.6, 4.3]], ['Exit corridor', [60, 50]],
];

// ---------------------------------------------------------------- venue
const HALLSTAGE = [107.21, 29.22, 113.31, 47.51], INTROSTAGE = [27.1, 11.3, 30.0, 21.2];
const DESK_Z = [6.86, 9.45, 12.04, 14.63, 17.22, 19.81];           // six registration counters, 4′10″ apart
const COUNTERS = [                                                  // x0,z0,x1,z1, height, colour, sign
  [122.18, 12.05, 124.76, 13.1, 1.0, '#b98a55', 'Herbal tea stall'],
  [145.94, 17.98, 146.83, 22.8, 1.5, '#8a6a4a', 'Shoe rack'], [69.11, 31.89, 69.9, 36.16, 0.76, '#b98a55', 'Table for Jakhi'],
  [68.07, 16.85, 78.86, 18.08, 1.5, '#8a6a4a', 'Shoe rack'], [78.18, 7.56, 81.84, 8.47, 1.5, '#8a6a4a', 'Shoe rack'], [73.28, 46.24, 80.29, 47.49, 1.5, '#8a6a4a', 'Shoe rack'],
  [69.2, 23.6, 71.8, 27.6, 1.0, '#2fc9c2', 'Drinking water'], [69.2, 42.0, 71.8, 46.0, 1.0, '#2fc9c2', 'Drinking water'],
];
const GREYBLOCKS = [[44.1, 17.8, 59.4, 22.8], [59.4, 17.8, 60.2, 21.2], [68.1, 16.3, 75.7, 16.8], [106.5, 16.8, 112.7, 18.1], [122.1, 20.3, 129.2, 21.4]];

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

// Legal Domain (Showcase 4): closed rectangle 40 × 20 ft as on "Legal Domain Layout 40x20 v2" (19 Dec). The drawing is mirrored left to right so that
// the way in is on the east end, where visitors come along the south row, and the way out on the west end. Feet on the drawing: fx 0..40 from the entry, fz 0..20 from the top.
export const LEGAL = {
  fx: (f, r) => r[2] - f * (r[2] - r[0]) / 40, fz: (f, r) => r[1] + f * (r[3] - r[1]) / 20,
  walls: [[8, 0, 8, 9], [16, 11, 16, 20], [24, 0, 24, 9], [32, 0, 32, 4], [32, 11, 32, 20], [20, 11, 28, 11]],            // drawing feet: fx1, fz1, fx2, fz2
  route: [[0, 3], [4, 4], [6.5, 10], [6, 15], [12, 13], [13, 8], [16, 5], [22, 7], [22, 10.5], [26, 13], [28, 8], [28, 4], [34, 6], [37, 12], [36, 16], [37, 8], [40, 4]],
  stays: { 1: [1.5, 3], 3: [3, 5], 6: [3, 5], 11: [2, 4], 12: [1.5, 3], 14: [2, 4] },
};
function buildLegal(venue, ctx) {
  const r = SHOW[4], [x0, z0, x1, z1] = r, blue = mat('#27306b'), floor = mat('#f0a987'), lite = mat('#39438f');
  const X = (f) => LEGAL.fx(f, r), Z = (f) => LEGAL.fz(f, r);
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  const W = (a, b, c, d, m = blue) => segWall(venue, ctx, a, b, c, d, H_SHOW, m, 0.1, 0.15);
  W(x0, z0, x1, z0); W(x0, z1, x1, z1);                                  // north and south
  W(x1, z0, x1, Z(1.05)); W(x1, Z(5), x1, z1);                           // east end, entry gap 1 to 5 ft
  W(x0, z0, x0, Z(2.05)); W(x0, Z(6.05), x0, z1);                        // west end, exit gap 2 to 6 ft
  LEGAL.walls.forEach(([a, b, c, d]) => W(X(a), Z(b), X(c), Z(d), lite));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[4], { w: 740, h: 250, bg: '#27306b', font: DISPLAY, weight: 400, sub: 'Showcase 4 · 20′ × 40′' }) }));
  face.position.set((x0 + x1) / 2, 2.1, z0 - 0.06); face.rotation.y = Math.PI; venue.add(face);
  const L = ctx.groups.labels, lb = (t, fx, fz, w = 2.4) => flatLabel(L, t, '', X(fx), Z(fz), w, 0.6, false, { y: 0.2, color: '#1c1b3a', halo: 'rgba(255,255,255,0.85)' });
  lb('Intro', 4, 6, 1.6); lb('Election Story', 16, 3); lb('Silence of Law Book', 28, 2, 2.6); lb('Bhopal Gas Tragedy', 8, 17.5, 2.8); lb('Timeless Principles', 36, 8, 2.8); lb('Conclusion', 36, 18, 2.2);
  flatLabel(L, 'Entry', '', x1 + 0.9, Z(3), 1.2, 0.5, false, { y: 0.06, color: '#14653a' }); flatLabel(L, 'Exit', '', x0 - 0.9, Z(4), 1.2, 0.5, false, { y: 0.06, color: '#a61e1e' });
}

function buildShowcase(venue, ctx, n) {
  if (+n === 4) return buildLegal(venue, ctx);
  const [x0, z0, x1, z1, side] = SHOW[n], blue = mat('#27306b'), floor = mat('#f0a987'), wing = mat('#39438f');
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  // back wall between the two angled wings, as the trapezoid on the print
  const C = 2.05, D = 3.0;
  let back, wings, face, cx, cz, rot;
  if (side === 'n') { back = [x0 + C, z0, x1 - C, z0]; wings = [[x0 + C, z0, x0, z0 + D], [x1 - C, z0, x1, z0 + D]]; cx = (x0 + x1) / 2; cz = z0 + 0.06; rot = 0; }
  else if (side === 's') { back = [x0 + C, z1, x1 - C, z1]; wings = [[x0 + C, z1, x0, z1 - D], [x1 - C, z1, x1, z1 - D]]; cx = (x0 + x1) / 2; cz = z1 - 0.06; rot = Math.PI; }
  else { back = [x0, z0 + C, x0, z1 - C]; wings = [[x0, z0 + C, x0 + D, z0], [x0, z1 - C, x0 + D, z1]]; cx = x0 + 0.06; cz = (z0 + z1) / 2; rot = Math.PI / 2; }
  segWall(venue, ctx, ...back, H_SHOW, blue, 0.1, 0.15); wings.forEach((w) => segWall(venue, ctx, ...w, H_SHOW, wing, 0.08, 0.15));
  face = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[n], { w: 740, h: 250, bg: '#27306b', font: DISPLAY, weight: 400, sub: 'Showcase ' + n + ' · 20′ × 40′' }) }));
  face.position.set(cx, 2.1, cz); face.rotation.y = rot; venue.add(face);
}

// ---------------------------------------------------------------- VIP Lounge and Dining arrangement (18 Dec 2026)
// Inside the room: x 115.48 to 127.36, z 1.69 to 13.18 (printed 38′ × 40′). Doors on the corridor side at both corners.
// Round tables 3 ft dia with 4 chairs: seated footprint 7 ft dia, 10 ft centre to centre, so at least 3 ft clear between seated guests.
export const VIP = {
  tables: [[120.0, 2.85], [123.05, 2.85], [116.95, 5.9], [120.0, 5.9], [123.05, 5.9], [116.95, 10.9], [120.0, 8.95], [123.05, 8.95], [120.0, 12.0], [123.05, 12.0]],
  tableR: 0.457, seatR: 1.067,
  counters: [0, 1, 2, 3, 4].map((i) => [125.59, 2.6 + i * 1.829, 126.504, 2.6 + (i + 1) * 1.829]),   // 5 counter tables, 6 × 3 ft, staff lane behind
  tv: [115.5, 7.5, 115.957, 9.33], sofas: [[115.75, 1.75, 117.88, 2.664, 'n'], [115.75, 2.7, 116.664, 4.833, 'w']], coffee: [117.2, 3.25, 118.1, 3.7],      // sofas in the corner straight ahead of the guest door
  basin: [117.95, 12.67, 118.56, 13.18],
};
function buildVipLounge(venue, ctx) {
  const seats = ctx.groups.chairs, labels = ctx.groups.labels;
  const cloth = mat('#f7f3ea'), chair = mat('#7a1f3d'), wood = mat('#b98a55'), sofa = mat('#5b4a8a'), dark = mat('#222'), white = mat('#ffffff');
  const lab = (t, sub, x, z, w, d, rot, o = {}) => flatLabel(labels, t, sub, x, z, w, d, rot, Object.assign({ color: '#1c1b3a', halo: 'rgba(255,255,255,0.85)' }, o));
  const ring = mat('#7a1f3d', { transparent: true, opacity: 0.18 });
  VIP.tables.forEach(([x, z], i) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(VIP.tableR, VIP.tableR, 0.04, 32), cloth); top.position.set(x, 0.76, z); top.castShadow = true; seats.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.74, 12), cloth); leg.position.set(x, 0.37, z); seats.add(leg);
    const foot = new THREE.Mesh(new THREE.RingGeometry(VIP.seatR - 0.03, VIP.seatR, 48), ring); foot.rotation.x = -Math.PI / 2; foot.position.set(x, 0.02, z); seats.add(foot);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, cx = x + Math.cos(a) * 0.72, cz = z + Math.sin(a) * 0.72;
      box(seats, cx, cz, 0, 0.45, 0.46, 0.45, chair, -a);
      box(seats, x + Math.cos(a) * 0.93, z + Math.sin(a) * 0.93, 0.46, 0.05, 0.45, 0.45, chair, -a);
    }
    ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: 0.95, seat: true, low: true });
    lab('T' + (i + 1), '', x, z, 0.5, 0.3, false, { y: 0.785 });
  });
  VIP.counters.forEach(([x0, z0, x1, z1], i) => {
    box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0 - 0.03, 0.76, z1 - z0, wood); rectCollide(ctx, x0, z0, x1, z1, 0.76, { seat: true });
    lab('C' + (i + 1), '', (x0 + x1) / 2, (z0 + z1) / 2, 0.55, 0.32, false, { y: 0.77, color: '#ffffff', halo: 'rgba(0,0,0,0.45)' });
  });
  const [tx0, tz0, tx1, tz1] = VIP.tv;
  box(seats, (tx0 + tx1) / 2, (tz0 + tz1) / 2, 0, tx1 - tx0, 0.6, tz1 - tz0, wood); rectCollide(ctx, tx0, tz0, tx1, tz1, 0.6);
  box(seats, tx0 + 0.2, (tz0 + tz1) / 2, 0.6, 0.05, 0.72, 1.24, dark);           // 55-inch TV on the unit
  VIP.sofas.forEach(([x0, z0, x1, z1, back]) => {
    box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.45, z1 - z0, sofa); rectCollide(ctx, x0, z0, x1, z1, 0.45, { seat: true });
    if (back === 'w') box(seats, x0 + 0.1, (z0 + z1) / 2, 0.45, 0.2, 0.4, z1 - z0, sofa); else box(seats, (x0 + x1) / 2, z0 + 0.1, 0.45, x1 - x0, 0.4, 0.2, sofa);
  });
  const [c0, d0, c1, d1] = VIP.coffee; box(seats, (c0 + c1) / 2, (d0 + d1) / 2, 0, c1 - c0, 0.42, d1 - d0, wood);
  const [b0, e0, b1, e1] = VIP.basin;
  box(seats, (b0 + b1) / 2, (e0 + e1) / 2, 0, b1 - b0, 0.82, e1 - e0, white); rectCollide(ctx, b0, e0, b1, e1, 0.82);
  box(seats, (b0 + b1) / 2, e1 - 0.03, 1.1, 0.5, 0.6, 0.03, mat('#a9c7d8', { metalness: 0.4, roughness: 0.2 }));   // mirror

  // floor marking, all in feet
  const strip = mat('#ffffff', { transparent: true, opacity: 0.55 });
  [[126.52, 1.72, 127.34, 11.75]].forEach(([x0, z0, x1, z1]) => venue.add(flat(rectPts([x0, z0, x1, z1]), 0.016, strip)));
  lab('Staff lane 2′10″', '', 126.93, 7.2, 2.6, 0.55, true);
  lab('Counter tables C1–C5 · 6′ × 3′ each', '', 124.95, 7.2, 4.6, 0.45, true);
  lab('10′ c/c', '3′ clear', 121.52, 2.85, 0.85, 0.7, false);
  lab('10′ c/c', '3′ clear', 118.48, 5.95, 0.85, 0.7, false);
  lab('Round table 3′ dia', '4 chairs · 7′ dia with chairs', 120.0, 10.47, 2.3, 0.5, false);
  lab('TV unit 6′ × 1′6″', '55-inch TV', 116.5, 8.42, 1.5, 0.5, false);
  lab('Sofa 7′ × 3′', '', 116.82, 2.21, 1.9, 0.38, false, { y: 0.47 });
  lab('Sofa 7′ × 3′', '', 116.21, 3.77, 1.9, 0.38, true, { y: 0.47 });
  lab('Hand wash basin', '2′ × 1′8″', 118.25, 12.2, 1.4, 0.55, false);
  lab('Guest entry', '', 116.3, 12.75, 1.3, 0.4, false);
  lab('Service entry', '', 126.6, 12.75, 1.3, 0.4, false);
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

function buildVenue(ctx) {
  const { scene } = ctx;
  ctx.size = { W: LEN, D: WID };
  const venue = new THREE.Group(); scene.add(venue);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 700), mat('#c2c5ae'));
  ground.rotation.x = -Math.PI / 2; ground.position.set(LEN / 2, -0.06, WID / 2); ground.receiveShadow = true; venue.add(ground);
  venue.add(flat(rectPts([0, 0, LEN, WID]), -0.01, mat('#dedbd3')));

  // coloured floors exactly as filled on the print: yellow corridors, the tunnel, the landing by the podcast rooms
  const yellow = mat('#f4e36c');
  PLAN.yellow.forEach((p) => venue.add(flat(p, 0.012, yellow)));
  PLAN.yellow_fill.forEach((r) => venue.add(flat(rectPts(r), 0.012, yellow)));
  venue.add(flat(rectPts([88.93, 22.44, 113.31, 25.48]), 0.014, mat('#c9c4bb')));
  venue.add(flat(rectPts([4.6, 23.6, 68.9, 46.3]), 0.008, mat('#d3cfc6')));
  venue.add(flat(rectPts([113.31, 22.44, 131.3, 51.86]), 0.008, mat('#e7efe4'))); venue.add(flat(rectPts([131.3, 22.85, 151.45, 51.86]), 0.008, mat('#e7efe4')));
  venue.add(flat(rectPts([-2.35, GATE[0], 0, GATE[1]]), 0.01, mat('#bdb8ad')));
  PLAN.steps.forEach((x) => box(venue, x, (GATE[0] + GATE[1]) / 2, 0, 0.06, 0.03, GATE[1] - GATE[0], mat('#77736b')));

  // outer wall with the Main Entry opening; green rectangles on the print are the emergency exits
  const outer = mat('#e9e6de');
  wallBox(venue, ctx, 0, 0, LEN, IN.z0, 0, H_OUT, outer); wallBox(venue, ctx, 0, IN.z1, LEN, WID, 0, H_OUT, outer); wallBox(venue, ctx, IN.x1, 0, LEN, WID, 0, H_OUT, outer);
  wallBox(venue, ctx, 0, 0, IN.x0, GATE[0], 0, H_OUT, outer); wallBox(venue, ctx, 0, GATE[1], IN.x0, WID, 0, H_OUT, outer);
  const exitMat = mat('#2f9e57'), exitSign = new THREE.MeshBasicMaterial({ map: signTexture('EXIT', { w: 256, h: 96, bg: '#2f9e57', accent: '' }) });
  // emergency exit out of the VK Exhibition, between Showcases 4 and 5 (Legal and Finance Domains), leading to the exit corridor and the gate at x 41.5 to 43.2
  { const s = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.08), [exitMat, exitMat, exitMat, exitMat, exitSign, exitSign]); s.position.set(33.8, 2.45, 46.29); venue.add(s);
    venue.add(flat(rectPts([32.9, 44.9, 34.7, 48.3]), 0.016, mat('#2f9e57', { transparent: true, opacity: 0.4 })));
    flatLabel(ctx.groups.labels, 'Emergency exit', 'VK Exhibition', 33.8, 43.9, 2.6, 0.7, false, { y: 0.05, color: '#14653a' });
    flatLabel(ctx.groups.labels, 'Back gate · to food', 'Terapanthi Bhavan · also emergency exit', 148.9, 15.2, 2.6, 0.7, false, { y: 0.05, color: '#0b7285' }); }
  PLAN.green.forEach(([x0, z0, x1, z1]) => {
    const alongX = (x1 - x0) > (z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const px = alongX ? cx : (cx < LEN / 2 ? IN.x0 + 0.03 : IN.x1 - 0.03), pz = alongX ? (cz < WID / 2 ? IN.z0 + 0.03 : IN.z1 - 0.03) : cz;
    box(venue, px, pz, 0, alongX ? 1.7 : 0.06, 2.15, alongX ? 0.06 : 1.7, exitMat).castShadow = false;
    const s = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.08), [exitMat, exitMat, exitMat, exitMat, exitSign, exitSign]); s.position.set(px, 2.45, pz); if (!alongX) s.rotation.y = Math.PI / 2; venue.add(s);
  });

  // walls: double lines on the print are 10 ft walls, single lines are 8 ft partitions, the exhibition edge is a 12 ft drape line
  const white = mat('#f6f4ef'), part = mat('#eceae4'), drape = mat('#27306b'), red = mat('#efe9e4');
  PLAN.walls.forEach(([x0, z0, x1, z1]) => wallBox(venue, ctx, x0, z0, x1, z1, 0, H_WALL, white));
  const isExhEdge = ([a, b, c, d]) => (Math.abs(b - 46.3) < 0.1 && Math.abs(d - 46.3) < 0.1) || (Math.abs(a - 68.94) < 0.1 && Math.abs(c - 68.94) < 0.1) || (Math.abs(a - 4.59) < 0.1 && c < 7) || (Math.abs(c - 4.59) < 0.1 && a < 7);
  PLAN.thin.forEach((t) => {
    const [a, b, c, d] = t;
    if (Math.abs(b - 25.48) < 0.1 && Math.abs(d - 25.48) < 0.1 && Math.min(a, c) > 88) return;        // tunnel side: built below
    if (isExhEdge(t)) segWall(venue, ctx, a, b, c, d, H_SHOW, drape, 0.1); else segWall(venue, ctx, a, b, c, d, H_THIN, part);
  });
  PLAN.red.forEach(([a, b, c, d]) => { if (!GREYBLOCKS.some(([x0, z0, x1, z1]) => Math.min(a, c) >= x0 - 0.2 && Math.max(a, c) <= x1 + 0.2 && Math.min(b, d) >= z0 - 0.2 && Math.max(b, d) <= z1 + 0.9)) segWall(venue, ctx, a, b, c, d, H_WALL, red); });
  const hatch = canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#9b9b9b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8a8a'; c.lineWidth = 10; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 - 10, h + 10); c.lineTo(i * 64 + h + 10, -10); c.stroke(); } });
  const greyMat = new THREE.MeshStandardMaterial({ map: hatch, roughness: 0.95 });
  GREYBLOCKS.forEach(([x0, z0, x1, z1]) => { box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, H_WALL, z1 - z0, greyMat); rectCollide(ctx, x0, z0, x1, z1, H_WALL); });

  // tunnel: two side walls and a roof, open at both ends
  const tun = mat('#cfc8bd');
  segWall(venue, ctx, 88.93, 25.48, 113.31, 25.48, H_WALL, tun, 0.12);          // the other side is the back wall of the Khands
  box(venue, 101.12, 23.96, H_WALL, 24.38, 0.1, 3.3, tun);

  // structural columns (yellow circles on the print)
  const colGeo = new THREE.CylinderGeometry(0.2, 0.2, H_OUT, 12); colGeo.translate(0, H_OUT / 2, 0);
  const cols = new THREE.InstancedMesh(colGeo, mat('#b9a55a', { metalness: 0.3, roughness: 0.6 }), PLAN.columns.length), m4 = new THREE.Matrix4();
  PLAN.columns.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); cols.setMatrixAt(i, m4); if (x > 1.5 && x < 150.5 && z > 1.5 && z < 51) ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: 0.22 }); });
  cols.castShadow = true; venue.add(cols);

  // showcases, Central Vistara, stages
  Object.keys(SHOW).forEach((n) => buildShowcase(venue, ctx, n));
  const V = PLAN.vistara, vc = [33.74, 34.92];
  const vs = new THREE.Shape(); V.forEach(([x, z], i) => (i ? vs.lineTo(x, -z) : vs.moveTo(x, -z)));
  const vg = new THREE.ExtrudeGeometry(vs, { depth: 0.24, bevelEnabled: false }); vg.rotateX(-Math.PI / 2);
  const vm = new THREE.Mesh(vg, mat('#ffd27a')); vm.receiveShadow = true; venue.add(vm);
  V.forEach(([x, z], i) => { const q = V[(i + 1) % 8]; ctx.colliders.push({ x1: x, z1: z, x2: q[0], z2: q[1], r: 0.03 }); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); p.position.set(x, 2.04, z); p.castShadow = true; venue.add(p); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.05, 0.09, 6, 8, Math.PI * 2), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 8; ring.position.set(vc[0], 3.84, vc[1]); venue.add(ring);
  const centre = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 3.0, 8), mat('#e8582a')); centre.position.set(vc[0], 1.74, vc[1]); centre.castShadow = true; venue.add(centre);
  const stage = (r, h, top, front) => { const [x0, z0, x1, z1] = r; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, h, z1 - z0, mat(front)); venue.add(flat(rectPts(r), h + 0.012, mat(top))); rectCollide(ctx, x0, z0, x1, z1, h); };
  stage(HALLSTAGE, 4 * FT, '#b23a2e', '#f3efe6'); stage(INTROSTAGE, 2.5 * FT, '#b23a2e', '#f3efe6');
  stage(DRAMASTAGE, 2.5 * FT, '#b23a2e', '#f3efe6');                // evening Pathshala drama competition stage, on the exit corridor side of the hall
  [[DRAMASTAGE[0] - 0.9, DRAMASTAGE[0]], [DRAMASTAGE[2], DRAMASTAGE[2] + 0.9]].forEach(([x0, x1]) => [0, 1, 2].forEach((k) => {      // steps either side, as drawn
    const lo = x0 < DRAMASTAGE[0], w = (x1 - x0) / 3, sx = lo ? x0 + k * w : x1 - (k + 1) * w;
    box(venue, sx + w / 2, 46.45, 0, w, (k + 1) * 2.5 * FT / 3.2, 2.0, mat('#c9c4bb')); }));
  { const [x0, z0, x1, z1] = INTRO_DIVIDER; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 1.0, z1 - z0, mat('#27306b')); rectCollide(ctx, x0, z0, x1, z1, 1.0); }
  venue.add(flat(rectPts([96.95, 2.6, 105.12, 12.25]), 0.02, mat('#d9b98c')));        // Session Hall: the long table area outlined on the drawing, as a carpet

  // podcast landing (blue on the print) and its steps
  box(venue, 72.55, 8.18, 0, 18.5, 0.3, 1.26, mat('#3d57e0')); box(venue, 72.55, 9.11, 0, 18.5, 0.2, 0.6, mat('#c9c4bb')); box(venue, 72.55, 9.72, 0, 18.5, 0.1, 0.6, mat('#c9c4bb'));
  rectCollide(ctx, 63.4, 7.55, 81.84, 8.81, 0.3);

  // counters, racks, water points
  COUNTERS.forEach(([x0, z0, x1, z1, h, col, sign]) => {
    box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, h, z1 - z0, mat(col)); rectCollide(ctx, x0, z0, x1, z1, h);
    if (sign) flatLabel(ctx.groups.labels, sign, '', (x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) * 0.85, 1.0, (z1 - z0) > (x1 - x0), { color: '#ffffff', halo: 'rgba(0,0,0,0.45)', y: h + 0.03 });
  });
  // Media Room: tables and chairs wall to wall round the room (the sofas are gone), the middle left free to walk
  { const sg = ctx.groups.chairs, wood = mat('#b98a55'), blue = mat('#2f49d1');
    const desk = (x, z, w, d) => { box(sg, x, z, 0.72, w, 0.04, d, wood); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(sg, x + a * (w / 2 - 0.06), z + b * (d / 2 - 0.06), 0, 0.05, 0.72, 0.05, wood)); rectCollide(ctx, x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.76); };
    const chair = (x, z, dx, dz) => { box(sg, x, z, 0, 0.45, 0.46, 0.45, blue); box(sg, x + dx * 0.2, z + dz * 0.2, 0.46, dx ? 0.05 : 0.45, 0.45, dz ? 0.05 : 0.45, blue); };
    [6.3, 8.2].forEach((z) => { desk(30.55, z, 0.6, 1.8); chair(31.25, z, 1, 0); });
    [31.95, 33.95, 35.95, 37.95].forEach((x) => { desk(x, 5.04, 1.9, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 5.75, 0, 1)); });
    [31.9, 33.8, 35.7, 37.6, 39.5].forEach((x) => { desk(x, 9.63, 1.8, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 8.9, 0, -1)); });
    desk(40.11, 6.9, 0.6, 1.8); [6.5, 7.3].forEach((z) => chair(39.4, z, -1, 0));
    flatLabel(ctx.groups.labels, 'Tables and chairs wall to wall', '', 35.3, 7.3, 5.2, 0.6, false, { y: 0.05 }); }
  // Podcast Rooms: the session is held against the wall on the main gate side of each room, so the set sits in front of that wall and faces the camera side
  { const sg = ctx.groups.chairs, arm = mat('#5b4a8a'), tab = mat('#b98a55');
    [['Podcast Room 1', 63.5], ['Podcast Room 2', 72.8]].forEach(([nm, x0]) => {
      [3.55, 5.15].forEach((z) => { box(sg, x0 + 0.65, z, 0, 0.85, 0.45, 0.85, arm); box(sg, x0 + 0.28, z, 0.45, 0.14, 0.45, 0.85, arm); });
      box(sg, x0 + 1.6, 4.35, 0, 0.6, 0.42, 0.6, tab);
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(nm + ' · session wall', { w: 800, h: 420, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'backdrop on the wall towards the Main Gate' }) }));
      bd.position.set(x0 + 0.06, 1.6, 4.35); bd.rotation.y = Math.PI / 2; venue.add(bd);
    }); }
  // media byte spots (8 × 6 ft pads)
  const pad = mat('#b9e3c0');
  // each of the six media byte spots is a box as drawn (printed 8 × 8 ft, numbered 1 to 6): floor mat, a low partition either side, the backdrop behind. 1 to 3 on the corridor-side wall of the Media Lounge, 4 to 6 against the Nyay Setu side, open to Nyay Setu
  const bpart = mat('#cdeccf', { transparent: true, opacity: 0.55 }), partFrame = mat('#2f9e57');
  const booths = (x0, x1, edges, first, skipLast) => {
    edges.forEach((z, ei) => { if (skipLast && ei === edges.length - 1) return; box(venue, (x0 + x1) / 2, z, 0, x1 - x0, 1.1, 0.05, bpart); box(venue, (x0 + x1) / 2, z, 1.1, x1 - x0, 0.04, 0.07, partFrame); rectCollide(ctx, x0, z - 0.03, x1, z + 0.03, 1.1); });
    for (let k = 0; k < edges.length - 1; k++) {
      const za = Math.min(edges[k], edges[k + 1]), zb = Math.max(edges[k], edges[k + 1]);
      venue.add(flat(rectPts([x0, za + 0.03, x1, zb - 0.03]), 0.02, pad));
      flatLabel(ctx.groups.labels, String(first + k), 'media byte', (x0 + x1) / 2, (za + zb) / 2, 1.3, 0.9, false, { y: 0.05, color: '#14653a' });
    }
  };
  booths(58.06, 59.9, [4.89, 6.72, 8.54, 10.38], 1, true);
  booths(53.06, 55.54, [17.49, 15.63, 13.76, 11.9], 4, true);
  // LED TVs printed on the layout: six in Nyay Setu, four in the Registration holding area, one in the VIP lane
  const tv = (x, z, rot) => { const b = box(venue, x, z, 1.15, 1.22, 0.7, 0.06, mat('#111'), rot); b.castShadow = false; };
  // Nyay Setu: entering from Dhruv Khel, three TV units on the left (north) wall and three on the right (south) wall, at the positions on the drawing of 18 Dec
  [42.59, 46.66, 50.72].forEach((x) => tv(x, 4.82, 0)); [45.55, 48.37, 51.19].forEach((x) => tv(x, 17.68, 0));
  tv(7.9, 22.24, 0);
  // Registration holding area (the five visitor counters): two TV units on the north wall and two on the east wall
  [6.4, 9.4].forEach((x) => tv(x, 4.76, 0)); [7.5, 16.3].forEach((z) => tv(11.62, z, Math.PI / 2));

  // furniture: chairs as drawn (blue), sofas, the Session Hall table, registration counters and queue rails
  const seats = ctx.groups.chairs;
  const seatGeo = new THREE.BoxGeometry(0.4, 0.07, 0.4); seatGeo.translate(0, 0.43, 0);
  const backGeo = new THREE.BoxGeometry(0.05, 0.42, 0.4); backGeo.translate(-0.2, 0.68, 0);
  const sm = mat('#2f49d1'), si = new THREE.InstancedMesh(seatGeo, sm, PLAN.seats.length), bi = new THREE.InstancedMesh(backGeo, sm, PLAN.seats.length);
  PLAN.seats.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); si.setMatrixAt(i, m4); bi.setMatrixAt(i, m4); });
  seats.add(si, bi);
  const tan = mat('#d8b58c'), wood = mat('#b98a55'), orange = mat('#e0762a');
  PLAN.sofas.forEach(([x0, z0, x1, z1]) => { if (!(x0 > 115.3 && x1 < 127.6 && z1 < 13.3)) box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.55, z1 - z0, tan); });   // VIP Lounge sofas: see buildVipLounge
  buildVipLounge(venue, ctx);
  PLAN.ochairs.forEach(([x0, z0, x1, z1]) => box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.75, z1 - z0, orange));
  PLAN.table.forEach(([x0, z0, x1, z1]) => { box(seats, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.75, z1 - z0, wood); rectCollide(ctx, x0, z0, x1, z1, 0.75, { seat: true }); });
  for (let i = 0; i < 8; i++) { box(seats, 97.4 + i * 0.95, 2.2, 0, 0.5, 0.8, 0.5, mat('#333')); box(seats, 97.4 + i * 0.95, 12.6, 0, 0.5, 0.8, 0.5, mat('#333')); }   // Sahebji and Sadhvi ji seating rows
  const rail = mat('#c2185b');
  DESK_Z.forEach((z) => {
    box(seats, 7.9, z, 0, 0.6, 0.76, 1.12, wood); rectCollide(ctx, 7.6, z - 0.56, 8.2, z + 0.56, 0.76, { seat: true }); box(seats, 8.75, z, 0, 0.45, 0.85, 0.45, mat('#333'));
    [-0.66, 0.66].forEach((d) => { box(venue, 5.9, z + d, 0.9, 1.2, 0.05, 0.05, rail); [5.3, 6.5].forEach((x) => box(venue, x, z + d, 0, 0.05, 0.92, 0.05, rail)); ctx.colliders.push({ x1: 5.3, z1: z + d, x2: 6.5, z2: z + d, r: 0.04 }); });
  });
  // VIP entry lane along the south side of the Introduction
  // jail barricade the whole way, from the VIP gate in the Registration wall to the Exhibition door, so nobody in the hall can step into the lane or reach a VIP gate
  jail(venue, ctx, [[11.9, 19.2], [13.0, 19.2], [13.0, 21.25], [25.3, 21.25]], '#7a1f3d');
  flatLabel(ctx.groups.labels, 'VIP lane · barricaded', 'staffed gate at the end', 19.2, 21.78, 5.6, 0.5, false, { y: 0.05, color: '#7a1f3d' });
  // Registration side: counter 6 is the VIP desk, barricaded off from the visitor queues
  jail(venue, ctx, [[4.9, 18.55], [11.75, 18.55]], '#7a1f3d');
  flatLabel(ctx.groups.labels, 'VIP desk · barricaded lane', '', 6.9, 21.55, 4.2, 0.5, false, { y: 0.05, color: '#7a1f3d' });
  // exit pathway inside the Main Entry: the stream going out is kept apart from the stream coming in
  jail(venue, ctx, [[0.7, 33.2], [4.45, 33.2]], '#7b8089');
  flatLabel(ctx.groups.labels, 'Way out · barricaded', '', 2.55, 33.75, 3.4, 0.45, false, { y: 0.05 });
  // exit lane: from the Mountain Area exit door along the 10 ft exit corridor, jail barricade on the hall side the whole way (gap at the VK Exhibition emergency exit), ending before the Feedback wall W2
  jail(venue, ctx, [[111.6, 48.75], [35.2, 48.75]], '#7b8089'); jail(venue, ctx, [[32.4, 48.75], [4.4, 48.75]], '#7b8089');
  flatLabel(ctx.groups.labels, 'Exit lane · jail barricade', 'from the Mountain Area exit to the Feedback wall', 100, 49.5, 8, 0.5, false, { y: 0.05 });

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
const FRAME = 10 * FT, NORTH_SIDE = resample(APL, FRAME, 8 * FRAME), SOUTH_SIDE = resample(APR0, FRAME, 8 * FRAME);
const CENTRE = NORTH_SIDE.map((p, i) => [(p[0] + SOUTH_SIDE[i][0]) / 2, (p[1] + SOUTH_SIDE[i][1]) / 2]);     // line of the centre partition
const mid = (A_, B_) => A_.map((p, i) => [(p[0] + B_[i][0]) / 2, (p[1] + B_[i][1]) / 2]);
const LANE_IN = mid(NORTH_SIDE, CENTRE), LANE_OUT = mid(SOUTH_SIDE, CENTRE);                                   // way in on the Registration side, way out on the exit corridor side

// ---------------------------------------------------------------- content walls (from the hand-marked prints; offsets in ft from point a)
const I = (w, h, bot, kind, t, o = {}) => Object.assign({ w, h, bot, kind, t }, o);
function blockedOn(a, b) {                   // stretches of a wall taken by columns and emergency exits, in ft from a
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], out = [];
  const along = (x, z) => ((x - a[0]) * u[0] + (z - a[1]) * u[1]) / FT, off = (x, z) => Math.abs((x - a[0]) * -u[1] + (z - a[1]) * u[0]);
  PLAN.columns.forEach(([x, z]) => { if (off(x, z) < 0.9) out.push([along(x, z) - 1.4, along(x, z) + 1.4]); });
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
const W1A = [111.6, IN.z1], W1B = [3.6, IN.z1], W3A = [3.6, IN.z0], W3B = [61.0, IN.z0], W4A = [IN.x0, GATE[0] - 0.4], W4B = [IN.x0, 1.2], W2A = [IN.x0, 51.2], W2B = [IN.x0, GATE[1] + 0.4];
// W1 is laid out in four stretches, so each group sits where the note on the print points
const zone = (x0, x1, items) => { const z = pack([x0, IN.z1], [x1, IN.z1], items, 1.2, 0.5), off = (W1A[0] - x0) / FT; z.forEach((p) => { p.s = Math.round((p.s + off) * 100) / 100; }); return z; };
const w1 = [
  ...zone(111.6, 80.5, [
    I(10, 9, 1.5, 'story', 'Sahebji · photo painted on fabric, print or cut-out'),
    I(13, 8, 2, 'story', 'Tattva Samvad'), I(13, 8, 2, 'story', 'Tattva Samvad'),
    I(6.5, 8, 2, 'quote', 'One-line question · Ishwar Krupa'), I(6.5, 8, 2, 'quote', 'One-line question'), I(6.5, 8, 2, 'quote', 'A message from Sahebji'),
    I(10.5, 8, 2, 'quote', 'Big interesting text'), I(10.5, 8, 2, 'quote', 'Big interesting text'),
    I(4, 6, 2.5, 'map', 'Read the full article · Jyot app · scan'),
  ]),
  ...zone(80.5, 53.0, [...['the Pope', 'the CJI', 'the PM', 'the FM', 'the MEA'].map((p) => I(6.5, 8, 2, 'story', 'Letter to ' + p)), I(6.5, 8, 2, 'story', 'Sahebji and Modi (pending)')]),
  ...zone(53.0, 39.5, [I(27, 1.5, 9.5, 'band', 'LUMINARIES ON SAHEBJI', { span: 1 })]),
  ...zone(30.5, 3.6, [...rep(4, (i) => I(6.5, 8, 2, 'story', 'VK ' + (i + 1) + '.0 · pictures with title')), I(6.5, 8, 2, 'story', 'BRICS · Embassies outreach'), I(6.5, 8, 2, 'story', 'Joint declaration · IKS (?)'), I(10, 8, 2, 'logo', 'Vote of thanks · names')]),
];
w1.forEach((p, i) => { if (p.kind !== 'band') p.no = w1.slice(0, i + 1).filter((q) => q.kind !== 'band').length; });
const LUM = w1.find((p) => p.kind === 'band');

export const BRAND = [
  {
    id: 'W1', name: 'Exit corridor wall', a: W1A, b: W1B, n: [0, -1], hFt: 12, lenFt: 355, back: 0.4,
    where: 'Inner face of the long outer wall beside the 10 ft exit corridor, read in walking order from the Mountain Area end to the Main Entry.',
    rows: [
      ['Wall', 'About 355 ft as drawn (your note: about 350 to 370 ft). Panels sit between the columns and clear of the three emergency exits.'],
      ['Content, in walking order (from your print)', 'Sahebji’s photo, painted on fabric, printed or as a cut-out · matter on Tattva Samvad · one-line questions on Ishwar Krupa or any message Sahebji wants to convey · big interesting texts · “read the full article”: Jyot app and scanner · letters, articles and testimonial insights from Sahebji to the Pope, CJI, PM, FM and MEA, with their pictures · Sahebji and Modi (pending) · Luminaries on Sahebji · VK 1 to 4 pictures with title · BRICS and Embassies outreach banner · Joint declaration, IKS? · Vote of thanks, names.'],
      ['Shown as', 'Panels 8 ft high, 6 to 13 ft wide, bottom edge 2 ft, one or two to a bay between columns. The Luminaries zone is a 30 ft title band with cut-out standees round a Sahebji cut-out, as in your sketch.'],
      ['Open points', 'Sahebji and Modi panel is pending · “IKS?” has a question mark on the print · panel sizes and counts here are placeholders.'],
    ],
    panels: w1,
  },
  {
    id: 'W2', name: 'Best wishes and Feedback wall', a: W2A, b: W2B, n: [1, 0], hFt: 12, lenFt: 40, back: 0.4,
    where: 'Inner face of the entrance wall, south of the Main Entry, at the end of the exit corridor.',
    rows: [
      ['Wall', 'About 40 ft between the corner and the Main Entry'],
      ['Content (from your print)', 'Best wishes (the name in brackets could not be read) · Feedback wall.'],
    ],
    panels: pack(W2A, W2B, [I(12, 8, 2, 'story', 'Best wishes'), I(20, 8, 2, 'quote', 'Feedback wall')]),
  },
  {
    id: 'W3', name: '8 ft corridor wall', a: W3A, b: W3B, n: [0, 1], hFt: 12, lenFt: 180, back: 0.4,
    where: 'Inner face of the outer wall along the 8 ft corridor, from the entrance corner to the Media Lounge.',
    rows: [
      ['Wall', 'About 180 ft. Panels sit between the columns.'],
      ['Content (from your print)', 'First stretch, beside the Office, Inventory Room and Media Room: Sahebji banners introducing him and his knowledge in various subjects, so the panellists get familiar with Sahebji. Second stretch, beside Nyay Setu and the Media Lounge: photos with famous personalities: Narendra Modi, Mohan Bhagwat, Sachin Chaturvedi, Vijay Chauthaiwale, L. K. Advani, Gautam Adani, Ruchira Kamboj, Gurumurthy (?), CJI.'],
      ['Shown as', 'Six banners about 13 × 8 ft, then nine photo frames about 4 × 5′6″.'],
      ['Open points', 'Your question on the print: is this corridor for the common public? · Gurumurthy has a question mark.'],
    ],
    panels: pack(W3A, W3B, [...rep(6, (i) => I(13, 8, 2, 'story', 'Sahebji · knowledge in subject ' + (i + 1))), ...PERSONS.map((p) => I(4, 5.5, 3, 'story', 'Photo with ' + p))], 0.8),
  },
  {
    id: 'W4', name: 'Panellists and schedule wall', a: W4A, b: W4B, n: [1, 0], hFt: 12, lenFt: 72, back: 0.4,
    where: 'Inner face of the entrance wall, north of the Main Entry, along the first stretch of the 8 ft corridor.',
    rows: [
      ['Wall', 'About 72 ft between the Main Entry and the corner'],
      ['Content (from your print)', 'Panellists and schedule of sessions, day-wise (pending).'],
      ['Shown as', 'One panel per day, 10 × 8 ft, for 13 to 17 January.'],
    ],
    panels: pack(W4A, W4B, rep(5, (i) => I(10, 8, 2, 'story', 'Day ' + (i + 1) + ' · ' + (13 + i) + ' Jan · panellists and schedule'))),
  },
  {
    id: 'W5', name: 'Entry approach frames', a: SOUTH_SIDE[0], b: SOUTH_SIDE[8], n: [-0.8, -0.6], hFt: 10, lenFt: 80, back: 0.6, note: '80 ft long · 8 frames of 10 × 10 ft on each side',
    where: 'Both sides of the curved approach outside the Main Entry (printed “80 ft corridor”, 50 ft wide).',
    rows: [
      ['Frames', 'Your note: 80 × 10 ft, each frame design 10 × 10 ft. Eight frames a side fit in 80 ft.'],
      ['Outer side (from your print)', 'YB Sahebji · Bade Sahebji · Gitarth Ganga · Jyot · VK · Partner logos · Vishwahitaya banner.'],
      ['Inner side (from your print)', 'Advisory, patrons: how much prominence to give?'],
      ['Open points', 'Do both sides carry the same content? Frames without a decision are marked “to be decided”. The divider you asked about is now W13.'],
    ],
    panels: [],
  },
  {
    id: 'W13', name: 'Entry approach partition', a: CENTRE[0], b: CENTRE[8], n: [-0.8, -0.6], hFt: 10, lenFt: 80, back: 0.6, note: '80 ft long · 10 ft high · 8 frames of 10 × 10 ft on each face',
    where: 'Down the middle of the curved approach outside the Main Entry, where the flow arrows were. It splits the 50 ft approach into two lanes of about 25 ft.',
    rows: [
      ['Partition', '80 ft long, following the curve, 10 ft high, branded on both faces.'],
      ['Shown as', 'Eight frames of 10 × 10 ft on each face: the VK 5.0 key visual alternating with frames marked “to be decided”.'],
      ['Open points', 'Content for the two faces is not on your prints; tell me what goes on each. The lanes are shown as way in on the Registration side and way out on the exit corridor side, which is an assumption.'],
    ],
    panels: [],
  },
  {
    id: 'W6', name: 'VK banner · selfie booth', a: [4.52, 29.2], b: [4.52, 40.6], n: [-1, 0], hFt: 12, lenFt: 37.5, back: 0.3,
    where: 'Back of Showcase 6 (Environment Domain), the wall every visitor faces on walking in through the Main Entry.',
    rows: [
      ['Content (from your print)', 'The VK banner can be converted into a selfie booth.'],
      ['Shown as', 'One VK 5.0 banner, 30 × 9 ft, with a selfie spot marked on the floor.'],
      ['Open point', 'The print does not say where this goes. This wall is an assumption; tell me the place you mean.'],
    ],
    panels: [I(30, 9, 1.5, 'hero', 'VK 5.0', { s: 3.7 })],
  },
  {
    id: 'W7', name: 'Session Hall wall', a: [82.4, 1.72], b: [105.8, 1.72], n: [0, 1], hFt: 10, lenFt: 77, back: 0.3,
    where: 'Inside the Session Hall, on the long wall opposite the doors.',
    rows: [
      ['Content (from your print)', 'Mohan and Sachin testimonials relating to GG and other scholars · or, if they are launching a new book, that display · VK 1 to 4 wide-angle pictures of the sessions.'],
      ['Shown as', 'Two testimonial panels and a book display, 10 × 7 ft, then four wide pictures 12 × 6 ft.'],
      ['Open point', 'The arrow on the print points at this hall, not at one wall. This wall is an assumption.'],
    ],
    panels: pack([82.4, 1.72], [105.8, 1.72], [I(10, 7, 2, 'story', 'Testimonial · Mohan'), I(10, 7, 2, 'story', 'Testimonial · Sachin'), I(10, 7, 2, 'story', 'New book launch display (if any)'), ...rep(4, (i) => I(12, 6, 2.5, 'story', 'VK ' + (i + 1) + '.0 · session, wide angle'))], 1.2),
  },
  {
    id: 'W8', name: 'VIP Lounge, first wall', a: [115.9, 1.72], b: [125.3, 1.72], n: [0, 1], hFt: 10, lenFt: 31, back: 0.3,
    where: 'Inside the VIP Lounge and Dining, the wall facing the doors.',
    rows: [
      ['Content (from your print)', 'First wall: GG, Sahebji and Jyot, put in a creative way that shows he is the visionary.'],
      ['Shown as', 'A 10 × 8 ft Sahebji panel with an 8 × 7 ft panel each side for Gitarth Ganga and Jyot.'],
      ['Open point', 'Which wall is the “1st wall” is an assumption. A scribble beside this room on the print (“for media …”) could not be read.'],
    ],
    panels: [I(8, 6.8, 3.2, 'logo', 'Gitarth Ganga', { s: 1.2, no: 1 }), I(10, 8, 1.5, 'story', 'Sahebji · the visionary', { s: 10.4, no: 2 }), I(8, 7, 2, 'logo', 'Jyot', { s: 21.6, no: 3 })],
  },
  {
    id: 'W9', name: 'VIP Lounge, other walls', a: [115.62, 12.9], b: [115.62, 2.0], n: [1, 0], hFt: 10, lenFt: 36, back: 0.3,
    where: 'Inside the VIP Lounge and Dining. Shown on the Sahebji Khand side wall; the same treatment continues on the remaining walls.',
    rows: [
      ['Content (from your print)', 'Deep contents relating to Sahebji: tweets and letters. The other three walls can be filled with all the testimonials.'],
      ['Shown as', 'Three panels 10 × 7 ft: tweets, letters, testimonials.'],
    ],
    panels: [I(10, 7, 2, 'quote', 'Tweets', { s: 1.5, no: 1 }), I(10, 5, 4.5, 'story', 'Letters', { s: 13, no: 2 }), I(10, 6.8, 3.2, 'quote', 'Testimonials', { s: 24.5, no: 3 })],
  },
  {
    id: 'W10', name: 'GG Khand banner', a: [97.2, 16.78], b: [86.8, 16.78], n: [0, -1], hFt: 10, lenFt: 34, back: 0.3,
    where: 'Corridor face of the GG Khand, beside its door.',
    rows: [
      ['Content (from your print)', 'Branding inside GG Khand? Who is doing it, and what: so that the banner outside and inside can relate.'],
      ['Shown as', 'One 20 × 7 ft banner outside, marked “to be decided”.'],
    ],
    panels: [I(20, 7, 2, 'story', 'Gitarth Ganga · to be decided', { s: 12, no: 1 })],
  },
  {
    id: 'W11', name: 'Media byte backdrops', a: [59.86, 4.95], b: [59.86, 10.35], n: [-1, 0], hFt: 8, lenFt: 18, back: 0.3,
    where: 'Three of the six media byte boxes (printed 8 × 8 ft), inside the Media Lounge, with the backdrops on its corridor-side wall. The other three are against the Nyay Setu side (W11B).',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each of the six spots.'],
    ],
    panels: rep(3, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.35 + i * 5.97, no: i + 1 })),
  },
  {
    id: 'W11B', name: 'Media byte backdrops · Nyay Setu side', a: [55.5, 17.45], b: [55.5, 11.95], n: [-1, 0], hFt: 8, lenFt: 18, back: 0.3,
    where: 'The other three media byte boxes (4 to 6), built the same as 1 to 3: backdrops on the Sabha-side wall, the Nyay Setu side open, no gate on either side. Each is a box, printed 8 × 8 ft, with a low partition either side.',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each of these three spots.'],
    ],
    panels: rep(3, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.55 + i * 6.11, no: i + 4 })),
  },
  {
    id: 'W12', name: 'Podcast Rooms front', a: [63.6, 7.58], b: [69.1, 7.58], n: [0, 1], hFt: 10, lenFt: 18, back: 0.3,
    where: 'Front wall of Podcast Room 1, beside the two doors that now sit together at the corner, above the landing.',
    rows: [
      ['Content (from your print)', 'Ask Purva or Rithvi for the design element. (The second name is hard to read on the print.)'],
      ['Shown as', 'One 16 × 6 ft placeholder panel.'],
    ],
    panels: [I(16, 6, 2.5, 'story', 'Podcast · design element (to be briefed)', { s: 1.3, no: 1 })],
  },
  ...[
    ['S1', 'Direction map standee', [4.75, 3.6], [3.85, 3.6], [0, -1], 'At the corner of the 8 ft corridor by Registration.', 'Direction map standee.', 'Direction map'],
    ['S2', 'Map and schedule standee, hall', [86.2, 23.7], [86.2, 24.6], [-1, 0], 'In the Main Sabha Khand, by the GG Khand corner, facing people coming in from the corridors.', 'Standee: map and schedule.', 'Map and schedule'],
    ['S3', 'Schedule and map standee, Session Hall', [83.9, 12.95], [84.8, 12.95], [0, -1], 'Inside the Session Hall, beside the door.', 'Schedule and map.', 'Schedule and map'],
  ].map(([id, name, a, b, n, where, content, t]) => ({ id, name, a, b, n, hFt: 7, lenFt: 3, back: 0.3, where, rows: [['Content (from your print)', content], ['Shown as', 'A 3 × 6 ft standee.']], panels: [I(3, 6, 0.5, 'map', t, { s: 0 })] })),
];

function buildBranding(ctx) {
  const g = ctx.groups.brand, geo = { X: same, Z: same, perFt: FT };
  brandWalls(ctx, BRAND, geo);
  const ink = mat(INK), gold = mat(GOLD, { metalness: 0.5, roughness: 0.35 });
  // W5: 10 × 10 ft frames on both sides of the curved approach
  const W5 = BRAND.find((w) => w.id === 'W5');
  const OUTER = ['YB Sahebji', 'Bade Sahebji', 'Gitarth Ganga', 'Jyot', 'VK', 'Partner logos', 'Vishwahitaya banner', 'To be decided'];
  const INNER = ['Advisory', 'Patrons', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided', 'To be decided'];
  const frames = (side, names) => names.forEach((t, i) => {
    const a = side[i], b = side[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const cm = [(CENTRE[i][0] + CENTRE[i + 1][0]) / 2 - (a[0] + b[0]) / 2, (CENTRE[i][1] + CENTRE[i + 1][1]) / 2 - (a[1] + b[1]) / 2];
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
    const x0 = W1A[0] - LUM.s * FT, x1 = x0 - LUM.w * FT, cx = (x0 + x1) / 2, z = IN.z1 - 0.45;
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
  // backing for the media byte backdrops by the corridor (the spots there have no wall behind them on the print)
  void gold;
}

// ---------------------------------------------------------------- visitor flow
// Arrows drawn on the print (PLAN.arrows) are reproduced as they are. These polylines fill in the stretches the print leaves without arrows.
export const FLOW = [
  { p: [LANE_IN[7], LANE_IN[5], LANE_IN[3], LANE_IN[1], [-3.2, 28.6]], step: 7 },
  { p: [[1.0, 29.5], [2.0, 24.5], [2.0, 6.5]], step: 6 },
  { p: [[2.6, 12.04], [4.9, 12.04]], n: 1 },
  { p: [[3.4, 2.3], [57, 2.3]], step: 9 },
  { p: [[32.55, 22.6], [32.55, 17.2]], n: 1 }, { p: [[36.5, 13.2], [41.8, 13.2], [46.5, 11.6], [52.0, 11.1], [57.0, 11.1], [59.6, 13.6]], step: 5 },
  { p: [[61.5, 11.8], [79.5, 11.8]], n: 3 }, { p: [[80.3, 12.4], [80.3, 14.6]], n: 1 }, { p: [[83.4, 17.85], [86.0, 17.85], [94.2, 17.85], [96.0, 18.6], [96.0, 20.6], [94.2, 21.35], [86.0, 21.35], [83.4, 21.35]], step: 2.6 },
  { p: [[80.5, 15.0], [130, 15.0]], step: 8 },
  { p: [[82, 17.4], [82, 26.5]], n: 2 }, { p: [[84, 24.0], [88.4, 24.0]], n: 1 }, { p: [[89.6, 23.96], [112.8, 23.96]], n: 4 },
  { p: [[135, 15.2], [147.95, 15.2], [147.95, 23.6], [150.4, 24.0]], step: 7 },
  { p: [[110.8, 49.8], [4.4, 49.8]], step: 9.5 }, { p: [[2.0, 49.4], [2.0, 40.5], [0.4, 36.5], [-3.4, 35.2]], n: 3 },
  { p: [[-4.2, 35.4], LANE_OUT[1], LANE_OUT[3], LANE_OUT[5], LANE_OUT[7]], step: 7 },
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
const w1stop = (x, n) => ({ p: [x, 50.0], stop: S(n, near(x) || 'Exit corridor wall', [x - 4, IN.z1]) });
const RING = [[27.4, 34.9], [29.2, 30.3], [33.7, 28.5], [38.3, 30.3], [40.1, 34.9], [38.3, 39.5], [33.7, 41.3], [29.2, 39.5], [27.4, 34.9], [29.2, 30.3], [33.7, 28.5]];
const TOUR = [
  { p: LANE_IN[8], stop: S('Entry approach · W5 and W13', '80 ft approach, 50 ft wide · a branded partition down the middle, frames of 10 × 10 ft along both sides', [(LANE_IN[5][0] + CENTRE[5][0]) / 2, (LANE_IN[5][1] + CENTRE[5][1]) / 2]) },
  { p: LANE_IN[6] }, { p: LANE_IN[4] }, { p: LANE_IN[2] }, { p: LANE_IN[0] },
  { p: [-3.4, 30.2], stop: S('Main Entry · VK banner selfie booth · W6', '50 ft wide, arch and steps · straight ahead, on the back of Showcase 6: the VK banner as a selfie booth (your note)', [4.5, 34.9]) },
  { p: [1.9, 31.0] },
  { p: [2.0, 26.6] },
  { p: [2.0, 22.5] },
  { p: [2.5, 21.0], stop: S('Panellists and schedule wall · W4', 'Panellists and schedule of sessions, day-wise (pending)', [IN.x0, 9]) },
  { p: [2.2, 13.0] },
  { p: [2.6, 12.04] },
  { p: [4.4, 12.04], stop: S('Registration', '23 × 57′7″ · six counters with queue lanes · direction map standee at the corner', [8, 12.04]) },
  { p: [7.05, 12.04] }, { p: [7.05, 13.34] }, { p: [9.8, 13.34] }, { p: [10.6, 11.5] }, { p: [12.7, 11.5] }, { p: [13.1, 16.25] },
  { p: [13.6, 16.25], stop: S('Introduction', '40 × 60 ft · 306 chairs drawn · stage with a 20 ft LED screen', [28, 16.25]) },
  { p: [25.6, 16.25] }, { p: [26.45, 20.6] }, { p: [26.45, 22.9] }, { p: [27.1, 24.6] },
  { p: [27.4, 26.6], stop: S('VK Exhibition', 'Seven showcases round the Central Vistara · the flow on the print runs clockwise', [40, 34]) },
  { p: [40.6, 27.6] },
  { p: [47.6, 33.4], stop: S(DOMAIN[1], 'Showcase 1 · 20 × 40 ft · north row, middle', [47.6, 26]) },
  { p: [62.8, 33.4], stop: S(DOMAIN[2], 'Showcase 2 · 20 × 40 ft · north row, east end', [62.8, 26]) },
  { p: [66.4, 35] },
  { p: [62.8, 36.5], stop: S(DOMAIN[3], 'Showcase 3 · 20 × 40 ft · south row, east end', [62.8, 44]) },
  { p: [47.6, 36.5], stop: S(DOMAIN[4], 'Showcase 4 · 20 × 40 ft · south row, middle', [47.6, 44]) },
  { p: [40.4, 42.6] }, { p: [27.6, 42.6] },
  { p: [20, 36.5], stop: S(DOMAIN[5], 'Showcase 5 · 20 × 40 ft · south row, west end', [20, 44]) },
  { p: [13.4, 34.9], stop: S(DOMAIN[6], 'Showcase 6 · 20 × 40 ft · west end', [7, 34.9]) },
  { p: [20, 33.4], stop: S(DOMAIN[7], 'Showcase 7 · 20 × 40 ft · north row, west end', [20, 26]) },
  { p: [27.4, 34.9], stop: S('Central Vistara', 'Eight-sided, about 31 × 31 ft · walk round it clockwise', [33.74, 34.92]) },
  ...RING.slice(1).map((p) => ({ p })),
  { p: [32.55, 24.0] },
  { p: [32.55, 19.6], stop: S('Dhruv Khel', '40 × 34 ft · forecourt, then two entries to the inner room', [35.3, 13]) },
  { p: [32.55, 15.2] },
  { p: [41.6, 13.2] },
  { p: [46.6, 11.8], stop: S('Nyay Setu', '43 × 40 ft · six 55-inch LED TVs, three centred on the left wall and three on the right wall as you walk in', [46.6, 4.7]) },
  { p: [52.0, 11.1] },
  { p: [56.6, 11.1], stop: S('Media Lounge · W11', '43 × 18 ft · six media byte boxes, 1 to 3 against the corridor-side wall, 4 to 6 against the Nyay Setu side, with standee backdrops', [59, 7.6]) },
  { p: [59.8, 13.6] }, { p: [61.5, 11.8] },
  { p: [72.6, 11.6], stop: S('Podcast Rooms · W12', 'Two rooms, 20 × 30 ft, on a raised landing, doors side by side at the corner · design element to be briefed', [72.6, 6.0]) },
  { p: [80.3, 11.8] }, { p: [80.3, 14.9] }, { p: [82.95, 14.6] }, { p: [82.95, 12.2] },
  { p: [84.6, 8.2], stop: S('Session Hall · W7', 'Printed “Section Hall 38′ × 78′” · 90 chairs and the long table area, open between them · testimonials and VK 1 to 4 session pictures on the far wall · schedule and map standee by the door', [93, 3.5]) },
  { p: [82.95, 12.2] }, { p: [82.95, 14.9] },
  { p: [106.6, 15.9], stop: S('Sahebji Khand', '38 × 30 ft · beside the Session Hall', [109.5, 9]) },
  { p: [116.3, 14.9] }, { p: [116.3, 11.6] }, { p: [118.9, 11.1] },
  { p: [121.5, 10.4], stop: S('VIP Lounge and Dining · W8, W9', '10 round tables, 5 counter tables, 2 sofas in the far corner facing the guest door, TV unit, hand wash basin · GG, Sahebji and Jyot on the first wall', [121, 1.7]) },
  { p: [118.9, 11.1] }, { p: [116.3, 11.6] }, { p: [116.3, 14.9] },
  { p: [132.8, 15.2], stop: S('Washroom and Maintenance Room', 'Washroom 39′6″ × 66′ · Maintenance Room 16′4″ × 48′ · Store Room beside the VIP Lounge', [141, 9]) },
  { p: [140, 15.2] }, { p: [147.95, 15.2], stop: S('Back gate · end of the corridor', 'Everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals, and comes back the same way · panelists and VIPs eat in the VIP Lounge · also the emergency exit', [151.3, 15.2]) },
  { p: [147.95, 23.2] }, { p: [150.4, 24.2] }, { p: [150.4, 26.2] },
  { p: [149.8, 28.0], stop: S('Multipurpose Room', '25 × 80 ft · entry and exit from the end of the corridor, beside the shoe rack · closed to the Mountain Area', [147.6, 42]) },
  { p: [150.4, 26.2] }, { p: [150.4, 24.2] }, { p: [147.95, 23.2] }, { p: [147.95, 15.2] }, { p: [140, 15.2] },
  { p: [106.2, 15.2], stop: S('Sadhvi ji and Sadhu ji Khands', 'Sadhvi ji Khand and wada, a 1 ft gap, then Sadhu ji Khand and wada · 18 × 30 ft each', [108, 20]) },
  { p: [92, 15.0], stop: S('GG Khand · W10', '18 × 40 ft · banner outside, to relate with the branding inside (to be decided)', [92, 16.8]) },
  { p: [82, 15.2] }, { p: [82, 21] },
  { p: [82, 25.2], stop: S('Map and schedule standee · S2', 'By the GG Khand corner, on the way into the hall', [86.2, 24.2]) },
  { p: [81.5, 36.5], stop: S('Main Sabha Khand', 'Hall Area · 864 chairs drawn in 9 blocks · stage 60 × 20 ft · drama stage 10 × 20 ft on the exit corridor side', [110, 38.3]) },
  { p: [84, 26.0] }, { p: [87.6, 24.0] },
  { p: [88.3, 23.96], stop: S('Tunnel', '80 × 10 × 10 ft · from the hall into the Mountain Area', [100, 23.96]) },
  { p: [100, 23.96] }, { p: [112.8, 23.96] }, { p: [114.4, 24.2] },
  { p: [118.5, 24.8], stop: S('Mountain Area', '95 × 100 ft · one-way loop, as the arrows on the print', [128.5, 37]) },
  { p: [138.6, 24.1] }, { p: [140.8, 26.4] }, { p: [141.0, 37.5] }, { p: [139.4, 46.5] }, { p: [130, 49.8] }, { p: [118, 50.2] }, { p: [113.6, 49.8] },
  w1stop(110.0, 'Exit corridor · W1 begins'), w1stop(98, 'Exit corridor · W1'), w1stop(79, 'Exit corridor · W1'), w1stop(61, 'Exit corridor · W1'), w1stop(42, 'Exit corridor · W1'), w1stop(24, 'Exit corridor · W1'), w1stop(9, 'Exit corridor · W1 ends'),
  { p: [2.2, 50.0] },
  { p: [2.7, 49.6], stop: S('Best wishes and Feedback wall · W2', 'Last wall before the way out', [IN.x0, 43]) },
  { p: [2.4, 44.5] },
  { p: [2.0, 40] }, { p: [0.4, 36.2] },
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
  // flow arrows: the ones on the print, plus the fill-in stretches
  ctx.flow = FLOW;
  const ash = new THREE.Shape(); [[0.95, 0], [0.15, 0.5], [0.15, 0.17], [-0.95, 0.17], [-0.95, -0.17], [0.15, -0.17], [0.15, -0.5]].forEach(([x, y], i) => (i ? ash.lineTo(x, y) : ash.moveTo(x, y)));
  const ageo = new THREE.ShapeGeometry(ash); ageo.rotateX(-Math.PI / 2);
  const printed = new THREE.MeshBasicMaterial({ color: 0xd81b78 }), added = new THREE.MeshBasicMaterial({ color: 0x1565c0 });
  const arrow = (x, z, ux, uz, m, s = 1) => { const a = new THREE.Mesh(ageo, m); a.name = 'flow'; a.position.set(x, 0.045, z); a.rotation.y = Math.atan2(-uz, ux); a.scale.setScalar(s); g.add(a); };
  PLAN.arrows.forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, printed, 0.8));
  FLOW.forEach((f) => flowArrows(f).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, added)));
  const green = new THREE.MeshBasicMaterial({ color: 0x2f9e57 });
  { const teal = mat('#0b7285'); flowArrows({ p: [[118.5, 15.7], [150.4, 15.7]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));      // to food: out by the back gate
    flowArrows({ p: [[150.4, 14.5], [118.5, 14.5]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));
    flatLabel(g, 'To food · Terapanthi Bhavan', 'out and back in by the back gate', 140.5, 16.75, 4.4, 0.55, false, { y: 0.04, color: '#0b7285' }); }
  flowArrows({ p: [[33.8, 44.2], [33.8, 49.6], [41.2, 49.6], [42.3, 50.4]], step: 2.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.7));      // emergency way out of the VK Exhibition

  // entry arch across the 50 ft Main Entry
  const gzc = (GATE[0] + GATE[1]) / 2;
  [GATE[0] + 0.3, GATE[1] - 0.3].forEach((z) => { box(g, 0.28, z, 0, 0.9, 5.2, 0.9, ink); box(g, 0.28, z, 5.2, 1.1, 0.2, 1.1, gold); });
  const headFace = new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0  ·  VASUDHAIVA KUTUMBAKAM KI OAR', { w: 2048, h: 150, bg: INK, font: DISPLAY, weight: 400 }) });
  const head = new THREE.Mesh(new THREE.BoxGeometry(GATE[1] - GATE[0], 1.1, 0.5), [ink, ink, ink, ink, headFace, headFace]); head.position.set(0.28, 4.55, gzc); head.rotation.y = Math.PI / 2; head.castShadow = true; g.add(head);
  // approach paving between the two curved lines
  const pave = new THREE.Shape(); NORTH_SIDE.concat(SOUTH_SIDE.slice().reverse()).forEach(([x, z], i) => (i ? pave.lineTo(x, -z) : pave.moveTo(x, -z)));
  const pg = new THREE.ShapeGeometry(pave); pg.rotateX(-Math.PI / 2); const pm = new THREE.Mesh(pg, mat('#cdbfa6')); pm.position.y = -0.03; pm.receiveShadow = true; g.add(pm);
  g.add(flat([[-5.3, GATE[0]], [-2.35, GATE[0]], [-2.35, GATE[1]], [-4.8, GATE[1] + 1]], -0.03, mat('#cdbfa6')));

  // Mountain Area set piece (placeholder: the layout only draws the route round it)
  const rock = mat('#b9c7b2', { flatShading: true }), snow = mat('#eef4f6', { flatShading: true });
  [[128.5, 37.3, 6.2, 8.0, snow], [124.2, 33.2, 3.4, 4.2, rock], [124.6, 41.6, 3.6, 4.6, rock], [132.6, 33.0, 3.2, 3.8, rock], [132.4, 42.0, 3.6, 4.4, rock], [128.2, 30.4, 2.6, 3.0, rock], [128.6, 44.6, 2.8, 3.2, rock]]
    .forEach(([x, z, r, h, m]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), m); c.position.set(x, h / 2, z); c.rotation.y = x; c.castShadow = true; g.add(c); ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: r * 0.8 }); });

  // 20 ft LED screen printed on the Introduction stage
  // (no backdrop on the hall stage: the Mountain Area behind it is the backdrop)
  const west = -Math.PI / 2;
  // 16 ft LED screen behind the drama stage, on the hall's exit corridor wall, facing the chairs
  { const dz = DRAMASTAGE[3] - 0.12, dx = (DRAMASTAGE[0] + DRAMASTAGE[2]) / 2, dy = 2.5 * FT;
    box(g, dx, dz, dy + 0.3, 16 * FT + 0.2, 3.1, 0.1, mat('#111'));
    const dl = new THREE.Mesh(new THREE.PlaneGeometry(16 * FT, 9 * FT), new THREE.MeshBasicMaterial({ map: signTexture('Pathshala Drama', { w: 800, h: 450, bg: '#15143f', font: DISPLAY, weight: 400, sub: '16 ft LED screen' }) }));
    dl.position.set(dx, dy + 0.38 + 4.5 * FT, dz - 0.07); dl.rotation.y = Math.PI; g.add(dl); }
  box(g, INTROSTAGE[2] - 0.1, 16.25, 2.5 * FT + 0.3, 0.1, 3.5, 20 * FT + 0.2, mat('#111'));
  const led2 = new THREE.Mesh(new THREE.PlaneGeometry(20 * FT, 11 * FT), new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0', { w: 800, h: 440, bg: '#15143f', font: DISPLAY, weight: 400, sub: '20 ft LED screen' }) })); led2.position.set(INTROSTAGE[2] - 0.16, 2.5 * FT + 0.38 + 5.5 * FT, 16.25); led2.rotation.y = west; g.add(led2);

  // planters at the gate and the stage
  const spots = [[-0.6, GATE[0] - 0.9], [-0.6, GATE[1] + 0.9], [106.6, 28.7], [106.6, 46.9]];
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
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
}

export default {
  PLAN, DOMAIN, LEGAL,
  id: 'dome', packed: () => BRAND.map((w) => [w.id, w.panels.length, w.panels.missing || 0]), X: same, Z: same, TAGS, BRAND, AREAS,
  start: { x: LANE_IN[8][0], z: LANE_IN[8][1], yaw: Math.atan2(LANE_IN[6][0] - LANE_IN[8][0], -(LANE_IN[6][1] - LANE_IN[8][1])) },
  hallBox: [-24, -1, 153.5, 62], shadowHalf: 120,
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
