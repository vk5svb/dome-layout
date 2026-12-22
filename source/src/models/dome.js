// VK 5.0 venue, built from the CAD layout "FREEDOM PARK DOME_FP_221226" (FINAL PLAN, 22 Dec 2026).
// The walls come from src/plan.json (made by tools/plan_221226.py from the drawing's own lines); room names, door signs,
// furniture, content walls and the visitor route are set here by hand.
// The print is turned a quarter turn clockwise: the Main Entry is on the left, x runs up the length of the dome
// and z runs across it. All plan coordinates are metres.
import { THREE, mat, box, flatLabel, signTexture, canvasTexture, rng, FONT, DISPLAY } from '../util.js';
import { brandWalls, placePanels } from '../panels.js';
import PLAN from '../plan.json';

const FT = 0.3048, same = (v) => v;
const LEN = 152.03, WID = 52.4;                 // outer size of the dome as drawn: about 499 ft × 172 ft
const IN = { x0: 0.55, z0: 0.55, x1: 151.45, z1: 51.86 };   // inner faces of the outer wall
const GATE = [23.24, 38.62];                    // the Main Entry opening in the west wall (z range), 50 ft
const H_OUT = 12 * FT, H_WALL = 10 * FT, H_THIN = 8 * FT, H_SHOW = 20 * FT;      // exhibition: 20 ft high (note on the drawing of 21 Dec, 6:30 pm)
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a';
const SHOW = PLAN.showcases;
const DRAMASTAGE = [97.36, 25.94, 103.46, 28.54];  // "STAGE 20' × 10'" against the tunnel wall, facing the hall
const HALLSTAGE = [108.03, 28.32, 114.13, 43.57], INTROSTAGE = [27.78, 12.53, 29.86, 20.03];
const LEDWALL = [16.89, 11.35, 17.41, 21.25];     // Introduction "12 feet LED wall" (drawn 11.15 to 21.45; the ends are kept clear for walking)
const VCORE = [33.97, 34.94];                      // centre of the Central Vistara

// ---------------------------------------------------------------- areas (name, size, rectangle x0,z0,x1,z1)
const R = 'Rooms and halls', E = 'Exhibition', C = 'Corridors, entry and services';
const A = (name, sub, r, group, o = {}) => Object.assign({ name, sub, r, group, h: 3.4 }, o);
// showcases 1 to 7 are named by domain (your list of 19 Dec)
export const DOMAIN = { 1: 'Social Domain', 2: 'Governance Domain', 3: 'Economics Domain', 4: 'Legal Domain', 5: 'Finance Domain', 6: 'Environment Domain', 7: 'AI Domain' };
const show = (n, where) => A(DOMAIN[n], 'Showcase ' + n + ' · ' + (n === 4 ? '43 × 20 ft' : '21′6″ × 40 ft') + ' · ' + where, SHOW[n].slice(0, 4), E, { c: '#ffb38f', h: 4.2, y: 0.2, w: 7, at: showAt(n) });
function showAt(n) { const [x0, z0, x1, z1, side] = SHOW[n]; return +n === 4 ? [(x0 + x1) / 2, z0 - 1.0] : side === 'n' ? [(x0 + x1) / 2, z1 - 1.7] : side === 's' ? [(x0 + x1) / 2, z0 + 1.7] : [x1 - 1.7, (z0 + z1) / 2]; }
export const AREAS = [
  A('Registration', '24′ × 58′6″ · six counters with queue lanes from the 10 ft corridor · counter 6 is the VIP desk, in a barricaded lane by the 6 ft VIP entry', [4.65, 4.6, 11.4, 22.46], R, { c: '#bfe3f5', at: [10.35, 13.4], w: 6.5, rot: 1 }),
  A('Passport Collection Box', '20′1″ × 15′ · open to the 10 ft corridor, as drawn', [4.61, 22.82, 10.73, 27.04], R, { c: '#f6c9c4' }),
  A('Introduction', '40 × 60 ft · 7 ft entry and 6 ft VIP entry from Registration · 12 ft LED wall facing the way in · 88 chairs drawn · stage 24 × 8 ft at the far end with a 16 × 9 ft LED TV · 6 ft way out to the exhibition', [11.92, 10.59, 29.86, 21.96], R, { c: '#cdeccf', at: [19.3, 16.3], w: 8, rot: 1, y: 0.03 }),
  A('Office and First Aid', '18 × 40 ft', [11.92, 4.6, 24.12, 10.09], R, { c: '#d9defa' }),
  A('Inventory Room', '18 × 20 ft · entered only through the Office', [24.12, 4.6, 30.22, 10.09], R, { c: '#f6c9c4' }),
  A('Media Room', '18 × 34 ft · office space for media people (your note) · tables and chairs wall to wall round the room', [30.76, 4.6, 40.59, 9.73], R, { c: '#cdeccf' }),
  A('Dhruv Khel', '40 × 34 ft · forecourt open to the exhibition with a 2′5″ high V barricade and two 43-inch TVs · 6 ft entries “Rule of Law” and “Rule of Justice” into the inner room · Feed Back Wall with two 55-inch TVs · 7 ft entry straight into Nyay Setu', [30.22, 10.09, 40.59, 23.07], R, { c: '#d9defa', at: [37.6, 20.6], w: 5.4 }),
  A('Nyay Setu', '43 × 40 ft · six 65-inch TVs: three on the corridor wall, one each on the Media Room, Media Lounge and Maintenance Room walls · six standing tables 4 × 2 × 3 ft · plantation partition beside the Maintenance Room', [40.72, 4.6, 52.53, 17.82], R, { c: '#d9defa', at: [46.9, 11.9], w: 7 }),
  A('Media Lounge', '43 × 18 ft · seven media byte boxes, 6 × 6 ft: four on the Nyay Setu wall, three on the corridor wall · 10′7″ way in from Nyay Setu, 8 ft exit to the 10 ft corridor', [52.78, 4.6, 60.23, 17.46], R, { c: '#cdeccf', at: [56.5, 9.0], w: 4.3, rot: 1 }),
  A('Maintenance Room (centre)', '16′6″ × 52′8″ · closed service room', [44.17, 17.82, 60.23, 22.85], R, { c: '#9a9a9a', light: 1, y: H_WALL + 0.04, label: 'Maintenance Room' }),
  A('Store Room', '28 × 13 ft as printed · 5 ft door to the corridor · Branding Wall on its corridor side', [63.27, 1.55, 66.82, 13.34], R, { c: '#f3b08a', rot: 1 }),
  A('Round Table Conf.', '38 × 90 ft · 160 chairs drawn facing a U-shaped table for 10 · Sadhu ji riser and Sadhvi ji riser either side of the table · Conclave entry 7′7″ and a second door at the far end, both from the corridor', [67.31, 1.55, 97.2, 13.35], R, { c: '#ffe6bd', pen: true, at: [78.3, 12.3], w: 10, y: 0.03 }),
  A('Sadhu ji riser', 'Raised seating beside the table, as drawn', [89.57, 1.55, 97.2, 4.88], R, { c: '#ffc46b', noLabel: 1, h: 2 }),
  A('Sadhvi ji riser', 'Raised seating beside the table, as drawn', [88.21, 10.01, 96.28, 13.35], R, { c: '#ffc46b', noLabel: 1, h: 2 }),
  A('Sahebji Khand', '38 × 30 ft · entry and exit from the 11 ft corridor · seat with four chairs facing it, a table, flower decor and branding on cloth, and a small partitioned corner with a 3 ft opening, as drawn', [97.8, 1.55, 106.28, 13.35], R, { c: '#ffe6bd' }),
  A('Podcast Room 2', '20 × 30 ft · 3 ft door from the VIP Lounge (no door to the corridor is drawn)', [106.95, 1.55, 115.75, 7.45], R, { c: '#d9defa' }),
  A('Podcast Room 1', '20 × 30 ft · 3 ft door from the VIP Lounge (no door to the corridor is drawn)', [106.95, 7.45, 115.75, 13.35], R, { c: '#d9defa' }),
  A('VIP Lounge and Dining', '38 × 50 ft · five round tables 6 ft across with 6 chairs each (30 seats) · serving counter on the Washroom wall · sofa corner with a TV · doors to both Podcast Rooms · 4 ft entry from the corridor', [116.1, 1.55, 131.35, 13.35], R, { c: '#c5c7fb', at: [121.0, 7.1], w: 6 }),
  A('Washroom', '39′6″ × 66′ · no doors are drawn: two on the corridor side are assumed', [131.35, 0.56, 151.45, 12.6], R, { c: '#efefef', at: [141.3, 6.6], w: 7 }),
  A('Maintenance Room (east)', '16′4″ × 48′', [131.35, 17.89, 145.98, 22.87], R, { c: '#e4e2dc', label: 'Maintenance Room' }),
  A('GG Khand', 'Not named on the 22 Dec drawing: taken as the GG Khand (same place as before, through the Tatva Samvad Gate) · 8 ft entry from the hall foyer, with a 75-inch TV outside it · a long table, a Branding Wall and eight 55-inch TVs · behind a plantation partition, an 85-inch TV and 21 stools at two tables · open to the Way to Tunnel', [78.83, 16.83, 92.81, 25.51], R, { c: '#ffe6bd', at: [82.6, 23.6], w: 6.5 }),
  A('Sadhu ji Khand', '18 × 40 ft as printed · entry and exit from the 11 ft corridor · a small Sadhu ji wada in its corner', [92.81, 16.83, 103.38, 22.46], R, { c: '#ffc46b', at: [99.6, 19.6], w: 6 }),
  A('Sadhu ji wada (in the Khand)', 'Small room in the corner of the Sadhu ji Khand, as drawn · door to the Khand assumed', [92.81, 19.52, 95.96, 22.46], R, { c: '#c5c7fb', noLabel: 1 }),
  A('Sadhvi ji Khand', '18 × 40 ft as printed · entry and exit from the 11 ft corridor · door through to the Sadhvi ji wada (as before)', [103.74, 16.83, 115.58, 22.46], R, { c: '#ffc46b', at: [109.6, 19.6], w: 6 }),
  A('Sadhvi ji wada', '14 × 20 ft', [115.58, 18.1, 121.75, 22.46], R, { c: '#c5c7fb', rot: 1 }),
  A('Sadhu ji wada', '10 × 23 ft · door from the corridor assumed', [124.26, 17.28, 131.35, 20.33], R, { c: '#c5c7fb' }),
  A('Main Sabha Khand', 'Hall Area · printed 68′4″ × 138′7″ · the 22 Dec drawing shows no chairs: about 730 chairs are laid out here in three blocks facing the stage (an assumption) · Shoe Stall 30 × 8 ft by the plantation partition · foyer through the Tatva Samvad Gate · 5 ft gate beside the Tunnel', [71.87, 18.45, 114.13, 46.34], R, { c: '#d6d3cb', pen: true, at: [86.0, 27.7], w: 12, h: 4 }),
  A('Drama stage', '“STAGE 20′ × 10′” on the tunnel wall, 2′6″ high · the evening Pathshala drama competition (your schedule) · 16 ft LED screen behind it', DRAMASTAGE, R, { c: '#f2c9a0', h: 3.4, y: 0.8, noLabel: 1 }),
  A('Stage', '50 × 20 ft · behind it, the mountain backdrop in flex, 22 ft high (your note)', HALLSTAGE, R, { c: '#f2c9a0', h: 5.4, y: 1.27 }),
  A('Tunnel', '80 × 10 ft · from the Way to Tunnel towards the Mountain Area', [94.31, 22.84, 118.69, 25.51], R, { c: '#d9d4cc', at: [106.5, 24.18], w: 7.5, y: H_WALL + 0.12 }),
  A('Mountain Area', '65 × 80 ft · 7′6″ from the end of the Tunnel, 22′6″ from the hall and 10 ft from the Multipurpose Room · no doors are drawn: the way in from the Tunnel and the way out towards the EXIT are assumed', [120.97, 22.87, 140.8, 47.25], R, { c: '#e7efe4', at: [130.9, 45.6], w: 12 }),
  A('Multipurpose Room', '80 × 25 ft · 6′ × 4″ riser for the podium · 5 ft door at its north end, reached from the lobby at the end of the corridor', [144.29, 24.87, 151.45, 49.27], R, { c: '#ffe6bd', pen: true }),
  A('VK Exhibition', 'About 211 × 74 ft · 7 showcases around the Central Vistara · 3 ft emergency exits on the west, south and east sides', [4.61, 23.5, 68.97, 46.33], E, { c: '#d6d3cb', pen: true, at: [47.6, 34.9], w: 13, h: 4.2 }),
  show(1, 'north row, middle · first on the route'), show(2, 'north row, east end'), show(3, 'south row, east end'), show(4, 'south row, middle · a closed room with its own way in and out'),
  show(5, 'south row, west end'), show(6, 'west end, its back to the Main Entry'), show(7, 'north row, west end · last before the Central Vistara'),
  A('Central Vistara', 'Eight-sided, sides of 8 ft (about 19′4″ across), open on the north side · small eight-sided centre with 3 ft sides', [31.03, 31.99, 36.91, 37.88], E, { c: '#ffd27a', h: 4, at: [33.97, 36.95], w: 3.4, y: 0.26, poly: PLAN.vistara }),
  A('Main Entry', '50 ft wide · arch and steps · four metal detectors (DFMD) on the way in', [-1.2, GATE[0], 4.23, GATE[1]], C, { h: 6, at: [2.4, 33.6], w: 7, rot: 1 }),
  A('Entry approach', 'Printed “80 ft corridor” · 50 ft wide, curved · your note: frames of 10 × 10 ft along it', [-20, 23, -1.2, 58], C, { h: 5, noLabel: 1 }),
  A('Enquiry, Lost and Found', '15 × 15 ft · outside, at the end of the approach on the Registration side', [-24.53, 47.31, -19.96, 51.88], C, { c: '#f6c9c4', w: 4, y: 1.06, noLabel: 1, h: 2 }),
  A('10 ft corridor', 'From the Main Entry along the west and north sides to the Store Room · the visitor queues for Registration start here · your earlier question: is this for the common public?', [0.56, 0.56, 62.75, 4.14], C, { c: '#f4e36c', at: [31, 2.35], w: 8, sub0: 1 }),
  A('10 ft corridor · Conclave', 'Past the Media Lounge, then along the Store Room and the Round Table Conf. · the VK 5 Conclave Gate crosses it at the Store Room', [60.67, 13.49, 78.83, 16.82], C, { c: '#f4e36c', at: [72.5, 15.0], w: 6, sub0: 1 }),
  A('11 ft corridor', 'From the Round Table Conf. to the Washroom, between the north rooms and the Khands', [78.83, 13.49, 131.35, 16.47], C, { c: '#f4e36c', at: [100, 15.0], w: 8, sub0: 1 }),
  A('15 ft exit corridor', 'From the Mountain Area EXIT back to the Main Entry · about 370 ft · your note: 350 to 370 ft of wall for content · the plantation partition crosses it at the hall end (dashed on the drawing, shown as an open gate)', [0.56, 46.74, 114.13, 51.84], C, { c: '#f4e36c', at: [60, 49.3], w: 10, sub0: 1 }),
  A('Plantation strip', 'Between the exhibition and the hall, behind the plantation partition · the exhibition’s east emergency exit opens into it · VK 5 Exit at its north end', [69.49, 23.6, 71.42, 46.74], C, { noLabel: 1, h: 2 }),
  A('Back gate · to food', 'End of the 11 ft corridor, by the Washroom · everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals and comes back the same way (your earlier arrangement) · also the emergency exit', [146.0, 12.6, 151.45, 17.89], C, { noLabel: 1, h: 2 }),
  A('Multipurpose Room lobby', '6′7″ deep strip between the Mountain Area and the Multipurpose Room · entry from the end of the corridor (your earlier arrangement; the door is not drawn)', [143.84, 22.87, 151.45, 24.87], C, { noLabel: 1, h: 2 }),
  A('Shoe Stall', '30 × 8 ft · at the plantation partition, inside the hall', [71.87, 30.38, 74.31, 39.54], C, { noLabel: 1, h: 2 }),
];

// name signs over doors: text, x, z, 1 = door in a wall that runs across the dome (north to south), sign width in metres
const DOORS = [
  ['Introduction · 7 ft entry', 11.66, 11.43, 1, 1.6], ['VIP entry', 11.66, 19.67, 1, 1.4], ['VK Exhibition', 29.0, 22.21, 0, 1.6],
  ['Office and First Aid', 12.54, 4.37, 0, 1.0], ['Media Room', 39.97, 4.37, 0, 0.9], ['Emergency entry · VIP panelists and media byte', 55.95, 4.37, 0, 1.3],
  ['Inventory · via Office', 24.12, 9.35, 1, 1.0], ['Rule of Law', 32.99, 14.6, 0, 1.8], ['Rule of Justice', 37.78, 14.6, 0, 1.8], ['Nyay Setu', 40.6, 13.6, 1, 2.1],
  ['Media Lounge', 52.66, 15.08, 1, 2.2], ['Exit to corridor', 60.45, 7.27, 1, 2.3],
  ['Store Room', 64.65, 13.42, 0, 1.5], ['Round Table Conf. · Conclave entry', 68.49, 13.42, 0, 2.3], ['Round Table Conf.', 96.82, 13.42, 0, 1.15], ['Sahebji Khand', 99.18, 13.42, 0, 1.5], ['VIP Lounge', 117.3, 13.42, 0, 1.2],
  ['Podcast Room 2', 115.92, 6.98, 1, 0.85], ['Podcast Room 1', 115.92, 7.92, 1, 0.85], ['Washroom', 134.3, 12.6, 0, 1.7], ['Washroom', 149.3, 12.6, 0, 1.7],
  ['Sadhu ji Khand', 102.6, 16.65, 0, 1.45], ['Sadhvi ji Khand', 114.82, 16.65, 0, 1.45], ['Sadhu ji wada', 127.8, 17.28, 0, 1.3],
  ['GG Khand · Entry', 78.99, 23.95, 1, 2.6], ['Way to Tunnel', 94.31, 24.18, 1, 2.2], ['Gate', 93.56, 25.72, 0, 1.2], ['Mountain Area', 120.97, 24.2, 1, 2.2], ['Way out', 120.97, 45.78, 1, 2.2], ['Exit', 114.13, 48.5, 1, 3.3],
  ['Tatva Samvad Gate', 71.64, 21.0, 1, 3.0], ['VK 5 Conclave Gate', 67.0, 14.98, 1, 2.6], ['VK 5 Exit', 70.45, 23.45, 0, 1.8],
  ['Multipurpose Room · Entry and Exit', 148.3, 22.68, 0, 1.4], ['Multipurpose Room', 144.07, 25.64, 1, 1.4],
];

export const TAGS = [
  ['Main Sabha Khand', [90, 36.5], 1], ['VK Exhibition', [47.6, 34.9], 1], ['Round Table Conf.', [80, 7.4], 1], ['Mountain Area', [130.9, 35.0], 1],
  ['Registration', [8.2, 13.5]], ['Introduction', [20, 16.2]], ['Dhruv Khel', [35.3, 16.2]], ['Nyay Setu and Media Lounge', [50, 11.5]],
  ['Central Vistara', [33.97, 34.94]], ['Stage', [111.1, 35.95]], ['VIP Lounge and Dining', [123.7, 7.1]], ['Khands', [104, 19.6]], ['GG Khand', [85.8, 21.2]], ['Main Entry', [-1.5, 30.9]],
  ['Tunnel', [106.5, 24.2]], ['Multipurpose Room', [147.5, 37]], ['Podcast Rooms', [111.3, 7.45]], ['Sahebji Khand', [102, 7.4]], ['Exit corridor', [60, 49.3]],
];

// ---------------------------------------------------------------- venue
const DESK_Z = [7.12, 9.71, 12.3, 14.87, 17.45, 20.03];             // six registration counters as drawn (x 8.15 to 8.88)
const COUNTERS = [                                                  // x0,z0,x1,z1, height, colour, sign
  [71.87, 30.38, 74.31, 39.54, 1.5, '#8a6a4a', 'Shoe Stall 30 × 8 ft'],
  [130.73, 1.55, 131.3, 7.96, 0.9, '#b98a55', 'Serving counter'],
  [-24.53, 47.31, -19.96, 51.88, 1.0, '#7a1f3d', 'Enquiry, Lost and Found'],
];
const GREYBLOCKS = [[44.17, 17.82, 60.23, 21.25], [44.17, 21.25, 59.47, 22.85], [59.1, 22.85, 59.47, 23.58], [124.26, 20.33, 131.35, 21.4]];

// Heights and finishes typed on the drawing of 21 Dec 2026, 6:30 pm ("Dwg_21.12.26_18.30pm"): room, wall height (ft), walls, ceiling
export const FINISH = [
  ['Introduction', 14, 'ply', 'ply', '14 ft high, plywood walls and ceiling'],
  ['Dhruv Khel', 16, '', '', '16 ft high'],
  ['Nyay Setu', 14, '', '', '14 ft high'],
  ['Store Room', 14, 'ply', 'ply', 'Plywood, 14 ft high ceiling'],
  ['Round Table Conf.', 14, 'ply', 'ply', '14 ft high, plywood walls and ceiling'],
  ['Sahebji Khand', 14, 'ply', 'ply', '14 ft high, plywood walls and ceiling'],
  ['Podcast Room 1', 12, 'ply', 'ply', '12 ft high, full plywood'], ['Podcast Room 2', 12, 'ply', 'ply', '12 ft high, full plywood'],
  ['VIP Lounge and Dining', 12, 'ply', 'ply', '12 ft high, full plywood'],
  ['GG Khand', 12, 'ply', 'ply', '12 ft high, full plywood'],
  ['Sadhu ji Khand', 12, 'ply', 'ply', '12 ft high, full plywood'], ['Sadhvi ji Khand', 12, 'ply', 'ply', '12 ft high, full plywood'],
  ['Multipurpose Room', 12, 'ply', 'ply', '12 ft high, full plywood'],
  ['Mountain Area', 22, 'flex', 'flex', '22 ft high ceiling in flex · the mountain backdrop in flex'],
];
FINISH.forEach(([n, , , , note]) => { const a = AREAS.find((q) => q.name === n); if (a) a.sub += ' · ' + note + ' (drawing of 21 Dec, 6:30 pm)'; });
{ const ex = AREAS.find((q) => q.name === 'VK Exhibition'); ex.sub += ' · 20 ft high (drawing of 21 Dec, 6:30 pm)'; }
const MOUNTAIN_BACKDROP = [114.13, 28.32, 114.13, 43.57];   // behind the hall stage: the mountain backdrop, printed flex, 22 ft
// a wall piece takes the height and finish of the highest noted room it borders
function finishPieces(ax, k, s0, s1) {          // ax 'x': runs along x at z = k; 'z': runs along z at x = k
  const rooms = FINISH.map(([n, h, w]) => ({ r: (AREAS.find((a) => a.name === n) || {}).r, h: h * FT, w })).filter((f) => f.r);
  const cuts = new Set([s0, s1]);
  rooms.forEach(({ r }) => { const [a, b] = ax === 'x' ? [r[0], r[2]] : [r[1], r[3]]; [a, b].forEach((v) => { if (v > s0 + 0.05 && v < s1 - 0.05) cuts.add(v); }); });
  const pts = [...cuts].sort((p, q) => p - q), out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const u = pts[i], v = pts[i + 1], mid = (u + v) / 2; let h = 0, w = '';
    rooms.forEach(({ r, h: rh, w: rw }) => {
      const onEdge = ax === 'x' ? (Math.abs(k - r[1]) < 0.45 || Math.abs(k - r[3]) < 0.45) && mid > r[0] && mid < r[2] : (Math.abs(k - r[0]) < 0.45 || Math.abs(k - r[2]) < 0.45) && mid > r[1] && mid < r[3];
      if (onEdge && rh >= h) { if (rh > h || rw === 'flex') w = rw || w; h = rh; }
    });
    out.push([u, v, h, w]);
  }
  return out;
}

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

// Legal Domain (Showcase 4): the closed room drawn on the 22 Dec layout, 43 × 20 ft, in plan metres.
// In by the 4 ft opening at the north end of the east side (Intro), out by the one at the north end of the west side.
export const LEGAL = {
  walls: [[40.62, 40.19, 53.73, 40.19], [40.62, 40.19, 40.62, 40.8], [40.62, 42.02, 40.62, 46.33], [53.73, 40.19, 53.73, 40.8], [53.73, 42.02, 53.73, 46.33],
    [43.05, 40.19, 43.05, 41.41], [43.05, 43.58, 43.05, 46.33], [46.41, 40.19, 46.41, 42.94], [51.29, 40.19, 51.29, 42.94], [48.85, 43.58, 48.85, 46.33]],
  panel: [47.63, 42.86, 50.06, 43.02],                // 8 ft display between Election Story and the rooms below it (low)
  route: [[54.7, 41.4], [52.5, 41.5], [52.5, 44.4], [50.7, 44.8], [50.7, 42.2], [48.9, 41.6], [47.0, 41.8], [47.0, 44.4], [45.0, 44.6], [44.7, 41.8], [44.7, 42.5], [42.4, 42.5], [41.7, 43.6], [41.7, 45.4], [41.7, 41.5], [39.4, 41.4]],
  stays: { 1: [1.5, 3], 3: [3, 5], 5: [3, 5], 9: [2, 4], 12: [1.5, 3], 13: [2, 4] },
  labels: [['Intro', 52.5, 43.6, 1.6], ['Bhopal Gas Tragedy', 51.3, 45.6, 2.8], ['Election Story', 48.8, 40.9, 2.6], ['Silence of Law Book', 44.75, 41.0, 2.6], ['Timeless Principle', 41.4, 44.0, 2.6, true], ['Conclusion', 41.85, 45.95, 1.9]],
};
function buildLegal(venue, ctx) {
  const r = SHOW[4], [x0, z0, x1, z1] = r, blue = mat('#27306b'), floor = mat('#f0a987'), lite = mat('#39438f');
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  LEGAL.walls.forEach(([a, b, c, d], i) => segWall(venue, ctx, a, b, c, d, H_SHOW, i < 5 ? blue : lite, 0.1, 0.15));
  { const [a, b, c, d] = LEGAL.panel; box(venue, (a + c) / 2, (b + d) / 2, 0.15, c - a, 1.0, d - b, mat('#f0c15a')); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.5), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[4], { w: 740, h: 250, bg: '#27306b', font: DISPLAY, weight: 400, sub: 'Showcase 4 · 43′ × 20′' }) }));
  face.position.set((x0 + x1) / 2, 2.1, z0 - 0.06); face.rotation.y = Math.PI; venue.add(face);
  const L = ctx.groups.labels;
  LEGAL.labels.forEach(([t, x, z, w, rot]) => flatLabel(L, t, '', x, z, w, 0.6, !!rot, { y: 0.2, color: '#1c1b3a', halo: 'rgba(255,255,255,0.85)' }));
  flatLabel(L, 'Entry', '', x1 + 0.9, 41.4, 1.2, 0.5, false, { y: 0.06, color: '#14653a' }); flatLabel(L, 'Exit', '', x0 - 0.9, 41.4, 1.2, 0.5, false, { y: 0.06, color: '#a61e1e' });
}

function buildShowcase(venue, ctx, n) {
  if (+n === 4) return buildLegal(venue, ctx);
  const [x0, z0, x1, z1, side] = SHOW[n], blue = mat('#27306b'), floor = mat('#f0a987'), wing = mat('#39438f');
  box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.15, z1 - z0, floor).castShadow = false;
  // back wall between the two angled wings, as the trapezoid on the print
  const C = 3.07, D = 3.5;
  let back, wings, cx, cz, rot;
  if (side === 'n') { back = [x0 + C, z0, x1 - C, z0]; wings = [[x0 + C, z0, x0, z0 + D], [x1 - C, z0, x1, z0 + D]]; cx = (x0 + x1) / 2; cz = z0 + 0.06; rot = 0; }
  else if (side === 's') { back = [x0 + C, z1, x1 - C, z1]; wings = [[x0 + C, z1, x0, z1 - D], [x1 - C, z1, x1, z1 - D]]; cx = (x0 + x1) / 2; cz = z1 - 0.06; rot = Math.PI; }
  else { back = [x0, z0 + C, x0, z1 - C]; wings = [[x0, z0 + C, x0 + D, z0], [x0, z1 - C, x0 + D, z1]]; cx = x0 + 0.06; cz = (z0 + z1) / 2; rot = Math.PI / 2; }
  segWall(venue, ctx, ...back, H_SHOW, blue, 0.1, 0.15); wings.forEach((w) => segWall(venue, ctx, ...w, H_SHOW, wing, 0.08, 0.15));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(16 * FT, 9 * FT), new THREE.MeshBasicMaterial({ map: signTexture(DOMAIN[n], { w: 800, h: 450, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'Showcase ' + n + ' · 16 × 9 ft LED TV' }) }));
  box(venue, cx, cz, 0.75, rot === Math.PI / 2 ? 0.08 : 16 * FT + 0.16, 9 * FT + 0.16, rot === Math.PI / 2 ? 16 * FT + 0.16 : 0.08, mat('#111'));
  { const o = 0.06; if (side === 'n') cz += o; else if (side === 's') cz -= o; else cx += o; }
  face.position.set(cx, 0.83 + 4.5 * FT, cz); face.rotation.y = rot; venue.add(face);
}

// ---------------------------------------------------------------- VIP Lounge and Dining, as drawn on 22 Dec 2026
// Inside the room: x 116.10 to 131.35, z 1.55 to 13.35 (printed 38′ × 50′). Round tables 6 ft across with 6 chairs each.
export const VIP = {
  tables: [[118.85, 4.81], [122.81, 4.81], [126.78, 4.81], [118.85, 9.36], [122.81, 9.36]], tableR: 0.915, seatR: 1.25,
  corner: [[126.91, 8.44, 130.74, 8.77], [126.51, 8.82, 126.87, 10.74], [126.51, 11.36, 126.87, 13.29]],    // low partition round the sofa corner
  sofas: [[126.96, 8.99, 128.03, 12.03, 'w'], [128.18, 12.21, 131.03, 13.27, 's']], tv: [131.1, 9.61, 131.3, 11.54],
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
  lab('Sofa corner', 'TV on the Washroom wall', 128.9, 10.3, 2.2, 0.6, false);
  lab('Round tables 6 ft', '6 chairs each', 120.8, 7.1, 2.6, 0.6, false);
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
function flexTexture() {
  return canvasTexture(1024, 256, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9cc7e8'); sky.addColorStop(1, '#e6f1f7'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const ridge = (col, base, amp, seed) => { const r = rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); let y = base; for (let x = 0; x <= w; x += 32) { y = Math.max(h * 0.18, Math.min(h * 0.9, base - amp * (0.5 - Math.abs(((x / w) * 3 + r() * 0.3) % 1 - 0.5)) * 2 + (r() - 0.5) * 18)); c.lineTo(x, y); } c.lineTo(w, h); c.closePath(); c.fill(); };
    ridge('#8fa6b8', h * 0.55, h * 0.4, 3); ridge('#eef4f6', h * 0.62, h * 0.32, 5); ridge('#6f8f6a', h * 0.8, h * 0.22, 9);
  });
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
  venue.add(flat(rectPts([92.81, 22.84, 118.69, 25.51]), 0.014, mat('#c9c4bb')));
  venue.add(flat(rectPts([4.61, 23.5, 68.97, 46.33]), 0.008, mat('#d3cfc6')));
  venue.add(flat(rectPts([120.97, 22.87, 140.8, 47.25]), 0.008, mat('#e7efe4')));
  venue.add(flat(rectPts([-1.19, GATE[0], 0, GATE[1]]), 0.01, mat('#bdb8ad')));
  PLAN.steps.forEach((x) => box(venue, x, (GATE[0] + GATE[1]) / 2, 0, 0.06, 0.03, GATE[1] - GATE[0], mat('#77736b')));

  // outer wall with the Main Entry opening; the small boxes on the outer wall are emergency exits
  const outer = mat('#e9e6de');
  wallBox(venue, ctx, 0, 0, LEN, IN.z0, 0, H_OUT, outer); wallBox(venue, ctx, 0, IN.z1, LEN, WID, 0, H_OUT, outer); wallBox(venue, ctx, IN.x1, 0, LEN, WID, 0, H_OUT, outer);
  wallBox(venue, ctx, 0, 0, IN.x0, GATE[0], 0, H_OUT, outer); wallBox(venue, ctx, 0, GATE[1], IN.x0, WID, 0, H_OUT, outer);
  const exitMat = mat('#2f9e57'), exitSign = new THREE.MeshBasicMaterial({ map: signTexture('EXIT', { w: 256, h: 96, bg: '#2f9e57', accent: '' }) });
  const exitBox = (x, z, alongX) => { const s = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.08), [exitMat, exitMat, exitMat, exitMat, exitSign, exitSign]); s.position.set(x, 2.45, z); if (!alongX) s.rotation.y = Math.PI / 2; venue.add(s); };
  // the three 3 ft emergency exits of the VK Exhibition (west, south, east), as drawn
  const green = mat('#2f9e57', { transparent: true, opacity: 0.4 });
  exitBox(4.42, 45.85, false); venue.add(flat(rectPts([3.2, 45.36, 5.6, 46.33]), 0.016, green));
  exitBox(33.2, 46.54, true); venue.add(flat(rectPts([32.75, 45.2, 33.66, 47.6]), 0.016, green));
  exitBox(69.23, 34.95, false); venue.add(flat(rectPts([68.2, 34.29, 70.4, 35.6]), 0.016, green));
  flatLabel(ctx.groups.labels, 'Emergency exit 3 ft', 'VK Exhibition', 33.2, 44.5, 2.6, 0.7, false, { y: 0.05, color: '#14653a' });
  flatLabel(ctx.groups.labels, 'Back gate · to food', 'Terapanthi Bhavan · also emergency exit', 148.9, 15.2, 2.6, 0.7, false, { y: 0.05, color: '#0b7285' });
  PLAN.green.forEach(([x0, z0, x1, z1]) => {
    const alongX = (x1 - x0) > (z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const px = alongX ? cx : (cx < LEN / 2 ? IN.x0 + 0.03 : IN.x1 - 0.03), pz = alongX ? (cz < WID / 2 ? IN.z0 + 0.03 : IN.z1 - 0.03) : cz;
    box(venue, px, pz, 0, alongX ? 1.7 : 0.06, 2.15, alongX ? 0.06 : 1.7, exitMat).castShadow = false;
    exitBox(px, pz, alongX);
  });

  // walls: double lines on the print are 10 ft walls, single lines are 8 ft partitions; the exhibition's south and east walls and the showcases are 12 ft drapes
  const white = mat('#f6f4ef'), part = mat('#eceae4'), drape = mat('#27306b');
  const isExh = ([x0, z0, x1, z1]) => (z0 > 46.2 && z1 < 46.8 && x1 < 69) || (x0 > 68.9 && x1 < 69.6 && z0 > 23);
  const ply = new THREE.MeshStandardMaterial({ map: plyTexture(), roughness: 0.8 }), flexM = new THREE.MeshStandardMaterial({ map: flexTexture(), roughness: 0.9 });
  const finishMat = (w, base) => (w === 'ply' ? ply : w === 'flex' ? flexM : base);
  PLAN.walls.forEach((w) => {
    const [x0, z0, x1, z1] = w;
    if (isExh(w)) { wallBox(venue, ctx, x0, z0, x1, z1, 0, H_SHOW, drape); return; }
    const alongX = x1 - x0 >= z1 - z0;
    finishPieces(alongX ? 'x' : 'z', alongX ? (z0 + z1) / 2 : (x0 + x1) / 2, alongX ? x0 : z0, alongX ? x1 : z1).forEach(([u, v, h, f]) =>
      (alongX ? wallBox(venue, ctx, u, z0, v, z1, 0, Math.max(H_WALL, h), finishMat(f, white)) : wallBox(venue, ctx, x0, u, x1, v, 0, Math.max(H_WALL, h), finishMat(f, white))));
  });
  PLAN.thin.forEach(([a, b, c, d]) => {
    const alongX = Math.abs(d - b) < 1e-3, alongZ = Math.abs(c - a) < 1e-3;
    if (!alongX && !alongZ) { segWall(venue, ctx, a, b, c, d, H_THIN, part); return; }
    finishPieces(alongX ? 'x' : 'z', alongX ? b : a, alongX ? Math.min(a, c) : Math.min(b, d), alongX ? Math.max(a, c) : Math.max(b, d)).forEach(([u, v, h, f]) =>
      (alongX ? segWall(venue, ctx, u, b, v, b, Math.max(H_THIN, h), finishMat(f, part)) : segWall(venue, ctx, a, u, a, v, Math.max(H_THIN, h), finishMat(f, part))));
  });
  // the mountain backdrop behind the hall stage, printed flex, 22 ft (your note)
  { const [a, b, c, d] = MOUNTAIN_BACKDROP; segWall(venue, ctx, a, b, c, d, 22 * FT, flexM, 0.06); }
  const hatch = canvasTexture(128, 128, (c, w, h) => { c.fillStyle = '#9b9b9b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8a8a'; c.lineWidth = 10; for (let i = -2; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 - 10, h + 10); c.lineTo(i * 64 + h + 10, -10); c.stroke(); } });
  const greyMat = new THREE.MeshStandardMaterial({ map: hatch, roughness: 0.95 });
  GREYBLOCKS.forEach(([x0, z0, x1, z1]) => { box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, H_WALL, z1 - z0, greyMat); rectCollide(ctx, x0, z0, x1, z1, H_WALL); });

  // tunnel roof (its side walls are in the plan)
  box(venue, 106.5, 24.18, H_WALL, 24.38, 0.1, 3.1, mat('#cfc8bd'));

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
  V.forEach(([x, z], i) => { const q = V[(i + 1) % 8]; if (i !== 7) ctx.colliders.push({ x1: x, z1: z, x2: q[0], z2: q[1], r: 0.03 });      // the north side is open, as drawn
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); p.position.set(x, 2.04, z); p.castShadow = true; venue.add(p); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.19, 0.09, 6, 8, Math.PI * 2), mat(GOLD, { metalness: 0.5, roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 8; ring.position.set(vc[0], 3.84, vc[1]); venue.add(ring);
  // small eight-sided centre (as drawn, 3 ft sides)
  venue.add(extrude([[33.51, 33.84], [34.42, 33.84], [35.06, 34.48], [35.06, 35.4], [34.42, 36.04], [33.51, 36.04], [32.86, 35.4], [32.86, 34.48]], 1.2, mat('#e8582a')));
  ctx.colliders.push({ x1: vc[0] - 0.01, z1: vc[1], x2: vc[0] + 0.01, z2: vc[1], r: 1.0 });
  const stage = (r, h, top, front) => { const [x0, z0, x1, z1] = r; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, h, z1 - z0, mat(front)); venue.add(flat(rectPts(r), h + 0.012, mat(top))); rectCollide(ctx, x0, z0, x1, z1, h); };
  stage(HALLSTAGE, 4 * FT, '#b23a2e', '#f3efe6'); stage(INTROSTAGE, 2.5 * FT, '#b23a2e', '#f3efe6'); stage(DRAMASTAGE, 2.5 * FT, '#b23a2e', '#f3efe6');
  // Round Table Conf.: the two risers (raised seating) either side of the table
  const riser = mat('#e0b25c');
  [[[89.57, 1.55], [89.57, 3.9], [94.16, 3.9], [94.16, 4.88], [97.2, 4.88], [97.2, 1.55]], [[88.21, 13.35], [88.21, 10.98], [94.16, 10.98], [94.16, 10.01], [96.28, 10.01], [96.28, 13.35]]]
    .forEach((P) => { venue.add(extrude(P, 0.45, riser)); P.forEach((p, i) => { const q = P[(i + 1) % P.length]; ctx.colliders.push({ x1: p[0], z1: p[1], x2: q[0], z2: q[1], r: 0.03, top: 0.45 }); }); });
  flatLabel(ctx.groups.labels, 'Sadhu ji riser', '', 93.4, 2.6, 2.6, 0.6, false, { y: 0.47 }); flatLabel(ctx.groups.labels, 'Sadhvi ji riser', '', 92.0, 12.2, 2.6, 0.6, false, { y: 0.47 });
  // Introduction: the 12 ft LED wall (screen on the side facing the way in)
  { const [x0, z0, x1, z1] = LEDWALL; box(venue, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, H_THIN, z1 - z0, mat('#27306b')); rectCollide(ctx, x0, z0, x1, z1, H_THIN); }
  // Dhruv Khel: V barricade 2′5″ high in the forecourt
  { const bar = mat('#7a1f3d'); segWall(venue, ctx, 34.06, 14.75, 35.4, 16.75, 2.42 * FT, bar, 0.32); segWall(venue, ctx, 36.5, 14.75, 35.4, 16.75, 2.42 * FT, bar, 0.32); }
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
  // plantation partition (dashed on the drawing): planters from the VK 5 Exit to the 15 ft corridor; across the corridor it is shown as an open gate line
  { const pot = mat('#6d4c33'), leafM = mat('#3f8f4f', { flatShading: true });
    for (let z = 24.0; z < 46.2; z += 1.25) { if (z > 29.6 && z < 40.0) continue; box(venue, 71.64, z, 0, 0.42, 0.5, 0.9, pot); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), leafM); lf.scale.set(0.7, 1.2, 1.1); lf.position.set(71.64, 0.95, z); lf.castShadow = true; venue.add(lf); ctx.colliders.push({ x1: 71.64, z1: z - 0.4, x2: 71.64, z2: z + 0.4, r: 0.22 }); }
    venue.add(flat(rectPts([71.42, 46.74, 71.87, 51.84]), 0.02, mat('#3f8f4f', { transparent: true, opacity: 0.5 })));
    flatLabel(ctx.groups.labels, 'Plantation partition', '', 70.45, 41.5, 3.6, 0.6, true, { y: 0.05, color: '#2b6b3a' });
    flatLabel(ctx.groups.labels, 'Gate (dashed on the drawing)', '', 70.3, 49.3, 3.4, 0.5, true, { y: 0.05, color: '#2b6b3a' }); }
  // plantation partitions drawn inside: Nyay Setu beside the Maintenance Room, and the two in the GG Khand
  { const pot = mat('#6d4c33'), leafM = mat('#3f8f4f', { flatShading: true });
    [[40.72, 17.8, 43.8, 18.42], [85.98, 16.87, 86.4, 22.76], [85.98, 22.76, 91.32, 23.19]].forEach(([x0, z0, x1, z1]) => {
      const alongX = x1 - x0 > z1 - z0, L = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 1.25)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      box(venue, cx, cz, 0, x1 - x0, 0.5, z1 - z0, pot); rectCollide(ctx, x0, z0, x1, z1, 1.4);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, lf = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), leafM); lf.scale.set(alongX ? 1.4 : 0.55, 1.2, alongX ? 0.55 : 1.4); lf.position.set(alongX ? x0 + L * t : cx, 0.95, alongX ? cz : z0 + L * t); lf.castShadow = true; venue.add(lf); }
    }); }
  // Multipurpose Room: 6 ft deep riser for the podium, 4 inches high
  box(venue, 147.15, 48.35, 0, 6.6, 4 * FT / 12, 1.82, mat('#e0b25c'));
  flatLabel(ctx.groups.labels, 'Riser for podium', '6′ × 4″', 147.15, 48.35, 4.2, 0.9, false, { y: 0.13 });
  // Sahebji Khand: the seat, the four chairs facing it and the table, as drawn
  { const sg = ctx.groups.chairs, seat = mat('#e8891a'), ch = mat('#7a1f3d'), a = -0.87, nx = 0.76, nz = -0.65;
    box(sg, 104.88, 9.51, 0, 0.85, 0.46, 0.85, seat, a); box(sg, 104.88 + nx * 0.4, 9.51 + nz * 0.4, 0.46, 0.85, 0.55, 0.08, seat, a);
    [[102.72, 9.46], [103.32, 10.17], [103.91, 10.87], [104.5, 11.56]].forEach(([x, z]) => { box(sg, x, z, 0, 0.45, 0.46, 0.45, ch, a); box(sg, x - nx * 0.2, z - nz * 0.2, 0.46, 0.45, 0.45, 0.05, ch, a); });
    box(sg, 103.95, 4.18, 0, 2.13, 0.75, 1.23, mat('#b98a55')); rectCollide(ctx, 102.89, 3.57, 105.02, 4.8, 0.75, { seat: true });
    const lab = (t, x, z, w, rot) => flatLabel(ctx.groups.labels, t, '', x, z, w, 0.5, rot, { y: 0.05 });
    lab('Flower decor', 105.75, 4.4, 2.6, true); lab('Branding on cloth', 105.8, 10.4, 3.0, true); lab('Branding on cloth', 103.4, 12.95, 3.2, false); }
  // gates drawn dashed: VK 5 Conclave Gate across the corridor, Tatva Samvad Gate into the hall foyer
  { const gm = mat('#b23a2e', { transparent: true, opacity: 0.55 }); venue.add(flat(rectPts([66.82, 13.49, 67.31, 16.82]), 0.022, gm)); venue.add(flat(rectPts([71.42, 18.45, 71.87, 23.6]), 0.022, gm)); }

  // Media Room: tables and chairs wall to wall round the room, the middle left free to walk
  { const sg = ctx.groups.chairs, wood = mat('#b98a55'), blue = mat('#2f49d1');
    const desk = (x, z, w, d) => { box(sg, x, z, 0.72, w, 0.04, d, wood); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(sg, x + a * (w / 2 - 0.06), z + b * (d / 2 - 0.06), 0, 0.05, 0.72, 0.05, wood)); rectCollide(ctx, x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.76); };
    const chair = (x, z, dx, dz) => { box(sg, x, z, 0, 0.45, 0.46, 0.45, blue); box(sg, x + dx * 0.2, z + dz * 0.2, 0.46, dx ? 0.05 : 0.45, 0.45, dz ? 0.05 : 0.45, blue); };
    [6.3, 8.2].forEach((z) => { desk(31.1, z, 0.6, 1.8); chair(31.8, z, 1, 0); });
    [32.4, 34.4, 36.4, 38.4].forEach((x) => { desk(x, 4.95, 1.9, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 5.66, 0, 1)); });
    [32.4, 34.3, 36.2, 38.1].forEach((x) => { desk(x, 9.38, 1.8, 0.6); [-0.5, 0.5].forEach((o) => chair(x + o, 8.66, 0, -1)); });
    desk(40.2, 7.0, 0.6, 1.8); [6.6, 7.4].forEach((z) => chair(39.5, z, -1, 0));
    flatLabel(ctx.groups.labels, 'Tables and chairs wall to wall', '', 35.6, 7.2, 5.2, 0.6, false, { y: 0.05 }); }
  // Podcast Rooms: the session set against the wall on the Main Gate side of each room
  { const sg = ctx.groups.chairs, arm = mat('#5b4a8a'), tab = mat('#b98a55');
    [['Podcast Room 2', 4.5], ['Podcast Room 1', 10.4]].forEach(([nm, zc]) => {
      [zc - 0.8, zc + 0.8].forEach((z) => { box(sg, 107.75, z, 0, 0.85, 0.45, 0.85, arm); box(sg, 107.38, z, 0.45, 0.14, 0.45, 0.85, arm); });
      box(sg, 108.7, zc, 0, 0.6, 0.42, 0.6, tab);
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.2), new THREE.MeshBasicMaterial({ map: signTexture(nm + ' · session wall', { w: 800, h: 420, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'backdrop on the wall towards the Main Gate' }) }));
      bd.position.set(107.0, 1.6, zc); bd.rotation.y = Math.PI / 2; venue.add(bd);
    }); }
  // media byte boxes, 6 × 6 ft as drawn: floor mat, a low partition either side, the backdrop behind
  const pad = mat('#b9e3c0'), bpart = mat('#cdeccf', { transparent: true, opacity: 0.55 }), partFrame = mat('#2f9e57');
  const booths = (x0, x1, edges, first) => {
    edges.forEach((z) => { box(venue, (x0 + x1) / 2, z, 0, x1 - x0, 1.1, 0.05, bpart); box(venue, (x0 + x1) / 2, z, 1.1, x1 - x0, 0.04, 0.07, partFrame); rectCollide(ctx, x0, z - 0.03, x1, z + 0.03, 1.1); });
    for (let k = 0; k < edges.length - 1; k++) {
      const za = edges[k], zb = edges[k + 1];
      venue.add(flat(rectPts([x0, za + 0.03, x1, zb - 0.03]), 0.02, pad));
      flatLabel(ctx.groups.labels, String(first + k), 'media byte', (x0 + x1) / 2, (za + zb) / 2, 1.3, 0.9, false, { y: 0.05, color: '#14653a' });
    }
  };
  booths(52.78, 54.61, [5.11, 6.94, 8.77, 10.59, 12.43], 1);
  booths(58.09, 59.92, [11.54, 13.37, 15.2, 17.03], 5);
  // TVs as printed: Nyay Setu, Dhruv Khel, GG Khand, VIP Lounge
  const tv = (x, z, rot, w = 1.22, y = 1.15) => { const b = box(venue, x, z, y, w, w * 0.57, 0.06, mat('#111'), rot); b.castShadow = false; };
  const T65 = 1.44;
  [43.46, 46.8, 50.08].forEach((x) => tv(x, 4.68, 0, T65)); tv(40.78, 9.38, Math.PI / 2, T65); tv(52.47, 9.36, Math.PI / 2, T65); tv(47.35, 17.74, 0, T65);
  [32.67, 37.76].forEach((x) => tv(x, 10.15, 0)); [34.9, 35.9].forEach((x) => tv(x, 14.75, 0, 0.95));
  [80.3, 82.75, 85.2].forEach((x) => tv(x, 16.92, 0)); [85.95, 88.62, 91.2].forEach((x) => tv(x, 25.43, 0)); [18.82, 21.2].forEach((z) => tv(79.2, z, Math.PI / 2));
  tv(89.42, 17.08, 0, 1.88, 1.3);
  // the 75-inch TV on its stand in the foyer, outside the GG Khand entry
  box(venue, 78.38, 19.87, 0, 0.35, 2.3, 2.04, mat('#27306b')); rectCollide(ctx, 78.2, 18.85, 78.56, 20.89, 2.3); tv(78.17, 19.87, Math.PI / 2, 1.66);
  // 16 x 9 ft LED TV on the wall behind the Introduction stage, facing the chairs
  { const z = 16.1, y = 2.5 * FT + 0.25; box(venue, 29.8, z, y, 0.08, 9 * FT + 0.16, 16 * FT + 0.16, mat('#111'));
    const l = new THREE.Mesh(new THREE.PlaneGeometry(16 * FT, 9 * FT), new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0', { w: 800, h: 450, bg: '#15143f', font: DISPLAY, weight: 400, sub: '16 × 9 ft LED TV' }) })); l.position.set(29.74, y + 0.08 + 4.5 * FT, z); l.rotation.y = -Math.PI / 2; venue.add(l); }
  // standing tables 4 × 2 × 3 ft in Nyay Setu
  { const st = mat('#b98a55'); [[43.5, 6.15], [46.86, 6.15], [50.14, 6.15], [47.35, 16.6], [51.63, 9.38, 1], [41.93, 9.38, 1]].forEach(([x, z, r]) => { box(ctx.groups.chairs, x, z, 0, r ? 0.61 : 1.22, 0.91, r ? 1.22 : 0.61, st); rectCollide(ctx, x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0.91); }); }
  // GG Khand: long table, the two tables of the inner room and their chairs, the branding wall on the hall side
  { const sg = ctx.groups.chairs, wood = mat('#b98a55'), ch = mat('#2f49d1');
    box(sg, 83.45, 21.18, 0, 1.23, 0.75, 3.05, wood); rectCollide(ctx, 82.83, 19.65, 84.06, 22.7, 0.75, { seat: true });
    [[86.46, 18.56, 89.15, 19.18], [90.88, 18.56, 92.75, 19.18]].forEach(([x0, z0, x1, z1]) => { box(sg, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.75, z1 - z0, wood); rectCollide(ctx, x0, z0, x1, z1, 0.75, { seat: true }); });
    const stool = new THREE.CylinderGeometry(0.23, 0.23, 0.46, 16);        // round stools, as drawn
    [19.6, 20.5, 21.27].forEach((z) => [86.88, 87.48, 88.09, 88.7, 91.13, 91.74, 92.35].forEach((x) => { const m = new THREE.Mesh(stool, ch); m.position.set(x, 0.23, z); m.castShadow = true; sg.add(m); }));
    box(venue, 82.4, 25.13, 0, 4.57, 2.4, 0.2, mat('#1d1b4b')); }
  // Round Table Conf.: U-shaped table for 10 and the chair at its head
  { const sg = ctx.groups.chairs, wood = mat('#b98a55'), ch = mat('#7a1f3d');
    [[88.21, 5.93, 93.55, 6.53], [88.21, 8.35, 93.55, 8.97], [93.54, 6.53, 94.16, 8.36]].forEach(([x0, z0, x1, z1]) => { box(sg, (x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0, 0.75, z1 - z0, wood); rectCollide(ctx, x0, z0, x1, z1, 0.75, { seat: true }); });
    [89.1, 90.07, 91.04, 92.0, 92.97].forEach((x) => { box(sg, x, 5.45, 0, 0.45, 0.46, 0.45, ch); box(sg, x, 5.24, 0.46, 0.45, 0.45, 0.05, ch); box(sg, x, 9.45, 0, 0.45, 0.46, 0.45, ch); box(sg, x, 9.66, 0.46, 0.45, 0.45, 0.05, ch); });
    box(sg, 94.9, 7.3, 0, 0.55, 0.46, 0.55, ch); box(sg, 95.15, 7.3, 0.46, 0.05, 0.6, 0.55, ch); }

  // chairs drawn on the plan (blue), the VIP Lounge, the registration counters and queue rails
  const seats = ctx.groups.chairs;
  const seatGeo = new THREE.BoxGeometry(0.4, 0.07, 0.4); seatGeo.translate(0, 0.43, 0);
  const backGeo = new THREE.BoxGeometry(0.05, 0.42, 0.4); backGeo.translate(-0.2, 0.68, 0);
  const sm = mat('#2f49d1'), si = new THREE.InstancedMesh(seatGeo, sm, PLAN.seats.length), bi = new THREE.InstancedMesh(backGeo, sm, PLAN.seats.length);
  PLAN.seats.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); si.setMatrixAt(i, m4); bi.setMatrixAt(i, m4); });
  seats.add(si, bi);
  buildVipLounge(venue, ctx);
  const wood = mat('#b98a55'), rail = mat('#c2185b');
  DESK_Z.forEach((z) => {
    box(seats, 8.52, z, 0, 0.73, 0.76, 1.1, wood); rectCollide(ctx, 8.15, z - 0.55, 8.88, z + 0.55, 0.76, { seat: true }); box(seats, 9.25, z, 0, 0.45, 0.85, 0.45, mat('#333'));
    [-0.6, 0.6].forEach((d) => { box(venue, 7.05, z + d, 0.9, 1.8, 0.05, 0.05, rail); [6.15, 7.95].forEach((x) => box(venue, x, z + d, 0, 0.05, 0.92, 0.05, rail)); ctx.colliders.push({ x1: 6.15, z1: z + d, x2: 7.95, z2: z + d, r: 0.04 }); });
  });
  // Registration: counter 6 is the VIP desk, barricaded off from the visitor queues, next to the 6 ft VIP entry
  jail(venue, ctx, [[4.9, 18.75], [11.35, 18.75]], '#7a1f3d');
  flatLabel(ctx.groups.labels, 'VIP desk · barricaded lane', 'to the VIP entry', 6.2, 21.6, 4.2, 0.5, false, { y: 0.05, color: '#7a1f3d' });
  // way in and way out at the Main Entry kept apart: the way in is the north half, through the metal detectors
  jail(venue, ctx, [[0.7, 30.3], [4.15, 30.3]], '#7b8089');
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
const W1A = [113.0, IN.z1], W1B = [3.6, IN.z1], W3A = [3.6, IN.z0], W3B = [60.0, IN.z0], W4A = [IN.x0, GATE[0] - 0.4], W4B = [IN.x0, 1.2], W2A = [IN.x0, 51.2], W2B = [IN.x0, GATE[1] + 0.4];
// W1 is laid out in four stretches, so each group sits where the note on the print points
const zone = (x0, x1, items) => { const z = pack([x0, IN.z1], [x1, IN.z1], items, 1.2, 0.5), off = (W1A[0] - x0) / FT; z.forEach((p) => { p.s = Math.round((p.s + off) * 100) / 100; }); return z; };
const w1 = [
  ...zone(113.0, 80.5, [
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
    id: 'W1', name: 'Exit corridor wall', a: W1A, b: W1B, n: [0, -1], hFt: 12, lenFt: 360, back: 0.4,
    where: 'Inner face of the long outer wall beside the 15 ft exit corridor, read in walking order from the Mountain Area EXIT to the Main Entry.',
    rows: [
      ['Wall', 'About 360 ft as drawn (your note: about 350 to 370 ft). Panels sit between the columns and clear of the emergency exits.'],
      ['Content, in walking order (from your print)', 'Sahebji’s photo, painted on fabric, printed or as a cut-out · matter on Tattva Samvad · one-line questions on Ishwar Krupa or any message Sahebji wants to convey · big interesting texts · “read the full article”: Jyot app and scanner · letters, articles and testimonial insights from Sahebji to the Pope, CJI, PM, FM and MEA, with their pictures · Sahebji and Modi (pending) · Luminaries on Sahebji · VK 1 to 4 pictures with title · BRICS and Embassies outreach banner · Joint declaration, IKS? · Vote of thanks, names.'],
      ['Shown as', 'Panels 8 ft high, 6 to 13 ft wide, bottom edge 2 ft, one or two to a bay between columns. The Luminaries zone is a 30 ft title band with cut-out standees round a Sahebji cut-out, as in your sketch.'],
      ['Open points', 'Sahebji and Modi panel is pending · “IKS?” has a question mark on the print · panel sizes and counts here are placeholders · the plantation partition crosses the corridor near the hall end.'],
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
    id: 'W3', name: '10 ft corridor wall', a: W3A, b: W3B, n: [0, 1], hFt: 12, lenFt: 185, back: 0.4,
    where: 'Inner face of the outer wall along the north 10 ft corridor, from the entrance corner to the Store Room.',
    rows: [
      ['Wall', 'About 185 ft. Panels sit between the columns.'],
      ['Content (from your print)', 'First stretch, beside the Office, Inventory Room and Media Room: Sahebji banners introducing him and his knowledge in various subjects, so the panellists get familiar with Sahebji. Second stretch, beside Nyay Setu and the Media Lounge: photos with famous personalities: Narendra Modi, Mohan Bhagwat, Sachin Chaturvedi, Vijay Chauthaiwale, L. K. Advani, Gautam Adani, Ruchira Kamboj, Gurumurthy (?), CJI.'],
      ['Shown as', 'Six banners about 13 × 8 ft, then nine photo frames about 4 × 5′6″.'],
      ['Open points', 'Your question on the print: is this corridor for the common public? (On the 22 Dec drawing the Registration queues start in this corridor.) · Gurumurthy has a question mark.'],
    ],
    panels: pack(W3A, W3B, [...rep(6, (i) => I(13, 8, 2, 'story', 'Sahebji · knowledge in subject ' + (i + 1))), ...PERSONS.map((p) => I(4, 5.5, 3, 'story', 'Photo with ' + p))], 0.8),
  },
  {
    id: 'W4', name: 'Panellists and schedule wall', a: W4A, b: W4B, n: [1, 0], hFt: 12, lenFt: 72, back: 0.4,
    where: 'Inner face of the entrance wall, north of the Main Entry, along the first stretch of the 10 ft corridor.',
    rows: [
      ['Wall', 'About 72 ft between the Main Entry and the corner'],
      ['Content (from your print)', 'Panellists and schedule of sessions, day-wise (pending).'],
      ['Shown as', 'One panel per day, 10 × 8 ft, for 13 to 17 January.'],
    ],
    panels: pack(W4A, W4B, rep(5, (i) => I(10, 8, 2, 'story', 'Day ' + (i + 1) + ' · ' + (13 + i) + ' Jan · panellists and schedule'))),
  },
  {
    id: 'W5', name: 'Entry approach frames', a: SOUTH_SIDE[0], b: SOUTH_SIDE[8], n: [-0.8, -0.6], hFt: 10, lenFt: 80, back: 0.6, note: '8 frames of 10 × 10 ft on the exit corridor side, 11 on the Registration side',
    where: 'Both sides of the curved approach outside the Main Entry (printed “80 ft corridor”, 50 ft wide).',
    rows: [
      ['Frames', 'Your note: 80 × 10 ft, each frame design 10 × 10 ft. The 22 Dec drawing shows 8 frames on the exit corridor side and 11 on the Registration side.'],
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
    id: 'W6', name: 'VK banner · selfie booth', a: [4.17, 29.2], b: [4.17, 40.6], n: [-1, 0], hFt: 12, lenFt: 37.5, back: 0.3,
    where: 'Back of Showcase 6 (Environment Domain), the wall every visitor faces on walking in through the Main Entry.',
    rows: [
      ['Content (from your print)', 'The VK banner can be converted into a selfie booth.'],
      ['Shown as', 'One VK 5.0 banner, 30 × 9 ft, with a selfie spot marked on the floor.'],
      ['Open point', 'The print does not say where this goes. This wall is an assumption; tell me the place you mean.'],
    ],
    panels: [I(30, 9, 1.5, 'hero', 'VK 5.0', { s: 3.7 })],
  },
  {
    id: 'W7', name: 'Round Table Conf. wall', a: [67.6, 1.6], b: [88.0, 1.6], n: [0, 1], hFt: 10, lenFt: 67, back: 0.3,
    where: 'Inside the Round Table Conf. (the Session Hall of the earlier layout), on the long wall opposite the doors.',
    rows: [
      ['Content (from your print)', 'Mohan and Sachin testimonials relating to GG and other scholars · or, if they are launching a new book, that display · VK 1 to 4 wide-angle pictures of the sessions.'],
      ['Shown as', 'Two testimonial panels and a book display, 10 × 7 ft, then four wide pictures 12 × 6 ft.'],
      ['Open point', 'The arrow on the print pointed at the Session Hall, not at one wall. This wall is an assumption.'],
    ],
    panels: pack([67.6, 1.6], [88.0, 1.6], [I(10, 7, 2, 'story', 'Testimonial · Mohan'), I(10, 7, 2, 'story', 'Testimonial · Sachin'), I(10, 7, 2, 'story', 'New book launch display (if any)'), ...rep(4, (i) => I(12, 6, 2.5, 'story', 'VK ' + (i + 1) + '.0 · session, wide angle'))], 1.2),
  },
  {
    id: 'W8', name: 'VIP Lounge, first wall', a: [116.5, 1.6], b: [130.4, 1.6], n: [0, 1], hFt: 10, lenFt: 46, back: 0.3,
    where: 'Inside the VIP Lounge and Dining, the wall facing the door from the corridor.',
    rows: [
      ['Content (from your print)', 'First wall: GG, Sahebji and Jyot, put in a creative way that shows he is the visionary.'],
      ['Shown as', 'A 10 × 8 ft Sahebji panel with an 8 × 7 ft panel each side for Gitarth Ganga and Jyot.'],
      ['Open point', 'Which wall is the “1st wall” is an assumption.'],
    ],
    panels: [I(8, 6.8, 3.2, 'logo', 'Gitarth Ganga', { s: 7, no: 1 }), I(10, 8, 1.5, 'story', 'Sahebji · the visionary', { s: 18, no: 2 }), I(8, 7, 2, 'logo', 'Jyot', { s: 31, no: 3 })],
  },
  {
    id: 'W9', name: 'VIP Lounge, other walls', a: [116.15, 13.15], b: [116.15, 1.7], n: [1, 0], hFt: 10, lenFt: 37, back: 0.3,
    where: 'Inside the VIP Lounge and Dining, on the Podcast Rooms wall, either side of the two podcast doors; the same treatment continues on the remaining walls.',
    rows: [
      ['Content (from your print)', 'Deep contents relating to Sahebji: tweets and letters. The other three walls can be filled with all the testimonials.'],
      ['Shown as', 'Three panels: tweets, letters, testimonials.'],
    ],
    panels: [I(6.5, 7, 2, 'quote', 'Tweets', { s: 1, no: 1 }), I(6.5, 5, 4.5, 'story', 'Letters', { s: 8.5, no: 2 }), I(10, 6.8, 3.2, 'quote', 'Testimonials', { s: 23, no: 3 })],
  },
  {
    id: 'W10', name: 'GG Khand banner', a: [92.5, 16.4], b: [79.2, 16.4], n: [0, -1], hFt: 10, lenFt: 44, back: 0.3,
    where: 'Corridor face of the GG Khand, on the 11 ft corridor (its way in is now from the hall foyer).',
    rows: [
      ['Content (from your print)', 'Branding inside GG Khand? Who is doing it, and what: so that the banner outside and inside can relate.'],
      ['Shown as', 'One 20 × 7 ft banner outside, marked “to be decided”.'],
      ['Open point', 'The room is not named on the 22 Dec drawing; it is taken as the GG Khand.'],
    ],
    panels: [I(20, 7, 2, 'story', 'Gitarth Ganga · to be decided', { s: 12, no: 1 })],
  },
  {
    id: 'W11', name: 'Media byte backdrops', a: [52.84, 5.15], b: [52.84, 12.4], n: [1, 0], hFt: 8, lenFt: 24, back: 0.3,
    where: 'The four media byte boxes (6 × 6 ft) against the Nyay Setu wall of the Media Lounge. The other three are on the corridor wall (W11B).',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each box.'],
    ],
    panels: rep(4, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.3 + i * 6.0, no: i + 1 })),
  },
  {
    id: 'W11B', name: 'Media byte backdrops · corridor wall', a: [59.86, 11.58], b: [59.86, 17.0], n: [-1, 0], hFt: 8, lenFt: 18, back: 0.3,
    where: 'The other three media byte boxes (5 to 7), against the corridor wall of the Media Lounge, built the same as 1 to 4.',
    rows: [
      ['Content (from your print)', 'Standee backdrop for media bytes.'],
      ['Shown as', 'One 5 × 7 ft backdrop at the back of each of these three boxes.'],
    ],
    panels: rep(3, (i) => I(5, 7, 0.3, 'logo', 'VK 5.0 · media byte', { s: 0.4 + i * 6.0, no: i + 5 })),
  },
  {
    id: 'W12', name: 'Podcast Rooms front', a: [107.1, 13.6], b: [115.6, 13.6], n: [0, 1], hFt: 10, lenFt: 28, back: 0.3,
    where: 'Corridor face of the two Podcast Rooms, on the 11 ft corridor (their doors now open from the VIP Lounge).',
    rows: [
      ['Content (from your print)', 'Ask Purva or Rithvi for the design element. (The second name is hard to read on the print.)'],
      ['Shown as', 'One 16 × 6 ft placeholder panel.'],
    ],
    panels: [I(16, 6, 2.5, 'story', 'Podcast · design element (to be briefed)', { s: 6, no: 1 })],
  },
  {
    id: 'B1', name: 'Branding Wall · Store Room', a: [62.7, 12.8], b: [62.7, 2.0], n: [-1, 0], hFt: 10, lenFt: 35, back: 0.3,
    where: 'The Store Room wall facing the 10 ft corridor, marked “BRANDING WALL” on the 22 Dec drawing.',
    rows: [['Content', 'Not on your prints yet.'], ['Shown as', 'One 24 × 8 ft panel marked “to be decided”.']],
    panels: [I(24, 8, 1.5, 'quote', 'Branding wall · to be decided', { s: 5.5, no: 1 })],
  },
  {
    id: 'B2', name: 'Branding Wall · GG Khand', a: [84.6, 24.98], b: [80.2, 24.98], n: [0, -1], hFt: 8, lenFt: 15, back: 0.3,
    where: 'Inside the GG Khand, on the hall side, marked “BRANDING WALL” on the 22 Dec drawing.',
    rows: [['Content', 'Not on your prints yet.'], ['Shown as', 'One 13 × 6 ft panel marked “to be decided”.']],
    panels: [I(13, 6, 1.5, 'quote', 'Branding wall · to be decided', { s: 1, no: 1 })],
  },
  ...[
    ['S1', 'Direction map standee', [4.75, 3.6], [3.85, 3.6], [0, -1], 'At the corner of the 10 ft corridor by Registration.', 'Direction map standee.', 'Direction map'],
    ['S2', 'Map and schedule standee, hall', [75.0, 21.0], [75.0, 21.9], [-1, 0], 'In the hall foyer, just past the Tatva Samvad Gate, facing people coming in.', 'Standee: map and schedule.', 'Map and schedule'],
    ['S3', 'Schedule and map standee, Round Table Conf.', [68.6, 12.9], [69.5, 12.9], [0, -1], 'Inside the Round Table Conf., beside the Conclave entry.', 'Schedule and map.', 'Schedule and map'],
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
}

// ---------------------------------------------------------------- visitor flow
// The 22 Dec drawing has no flow arrows (only the turning arrows at the registration counters). All the arrows shown are filled in along the route.
export const FLOW = [
  { p: [LANE_IN[7], LANE_IN[5], LANE_IN[3], LANE_IN[1], [-1.6, 27.0]], step: 7 },
  { p: [[-0.6, 27.0], [1.3, 27.0], [2.4, 25.0], [2.4, 6.5]], step: 5.5 },
  { p: [[3.0, 12.3], [5.9, 12.3]], n: 1 },
  { p: [[10.2, 11.4], [13.0, 11.4], [16.0, 10.87], [18.4, 10.87], [19.3, 12.6], [19.3, 16.5], [26.5, 16.5], [26.6, 20.9], [29.0, 21.3], [29.0, 23.4]], step: 3.2 },
  { p: [[29.5, 31.0], [39.5, 30.9], [55.0, 30.9], [66.4, 32.5], [66.4, 37.5], [57.0, 38.9], [55.0, 41.0]], step: 4.5 },
  { p: [[39.2, 41.4], [37.6, 39.1], [27.0, 39.1], [14.0, 39.0], [12.4, 36.5], [12.4, 32.5], [14.0, 31.0], [28.6, 31.0]], step: 4.5 },
  { p: [[31.65, 28.2], [31.65, 23.0]], n: 1 },
  { p: [[31.9, 21.6], [32.6, 18.0], [33.0, 15.4], [33.0, 13.0], [38.5, 12.8], [41.1, 13.6], [44.0, 13.4]], step: 3 },
  { p: [[44.6, 13.4], [51.0, 15.0], [55.6, 15.0], [56.4, 8.0], [61.6, 7.27]], step: 3.5 },
  { p: [[61.7, 8.6], [61.7, 15.0], [64.6, 16.4], [65.4, 20.6], [70.6, 21.0], [74.2, 21.0], [76.5, 23.9], [79.6, 23.9]], step: 3.4 },
  { p: [[81.0, 24.3], [91.5, 24.3], [93.6, 24.18], [118.4, 24.18]], step: 4 },
  { p: [[119.6, 24.2], [130.0, 24.4], [138.2, 25.2], [139.3, 31.0], [139.2, 43.0], [133.0, 45.9], [122.6, 45.7], [117.6, 46.3], [115.5, 49.3]], step: 5 },
  { p: [[113.5, 49.3], [4.4, 49.3]], step: 9.5 }, { p: [[2.4, 49.4], [2.4, 40.5], [0.4, 36.0], [-3.4, 35.2]], n: 3 },
  { p: [[-4.2, 35.4], LANE_OUT[1], LANE_OUT[3], LANE_OUT[5], LANE_OUT[7]], step: 7 },
  { p: [[70.5, 15.0], [130, 15.0]], step: 8 },
  { p: [[148.3, 18.4], [148.3, 23.9], [142.4, 23.9], [142.4, 25.65], [145.6, 25.65]], n: 4 },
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
const w1stop = (x, n) => ({ p: [x, 49.3], stop: S(n, near(x) || 'Exit corridor wall', [x - 4, IN.z1]) });
const RING = [[27.4, 34.95], [29.2, 30.35], [33.74, 28.5], [38.3, 30.35], [40.1, 34.95], [38.3, 39.55], [33.74, 41.4], [29.2, 39.55], [27.4, 34.95], [29.2, 30.35], [31.65, 28.6]];
const TOUR = [
  { p: LANE_IN[8], stop: S('Entry approach · W5 and W13', 'Curved approach, 50 ft wide · a branded partition down the middle, frames of 10 × 10 ft along both sides (11 and 8) · Enquiry, Lost and Found at its outer end', [(LANE_IN[5][0] + CENTRE[5][0]) / 2, (LANE_IN[5][1] + CENTRE[5][1]) / 2]) },
  { p: LANE_IN[6] }, { p: LANE_IN[4] }, { p: LANE_IN[2] }, { p: LANE_IN[1] },
  { p: [-2.4, 27.0], stop: S('Main Entry · VK banner selfie booth · W6', '50 ft wide, arch and steps · four metal detectors on the way in · straight ahead, on the back of Showcase 6: the VK banner as a selfie booth (your note)', [4.2, 34.9]) },
  { p: [1.3, 27.0] }, { p: [2.4, 25.0] }, { p: [2.4, 22.5] },
  { p: [2.5, 21.0], stop: S('Panellists and schedule wall · W4', 'Panellists and schedule of sessions, day-wise (pending)', [IN.x0, 9]) },
  { p: [2.4, 13.0] }, { p: [3.0, 12.3] },
  { p: [5.0, 12.3], stop: S('Registration', '24′ × 58′6″ · six counters, the queues come in from the 10 ft corridor · counter 6 is the VIP desk · direction map standee at the corner', [8.5, 12.3]) },
  { p: [7.6, 12.3] }, { p: [7.6, 13.6] }, { p: [10.0, 13.6] }, { p: [10.3, 11.4] }, { p: [12.8, 11.4] },
  { p: [13.6, 11.3], stop: S('Introduction', '40 × 60 ft · the 12 ft LED wall faces the way in · 88 chairs · stage 24 × 8 ft at the far end with a 16 × 9 ft LED TV', [16.9, 16.3]) },
  { p: [16.0, 10.87] }, { p: [18.4, 10.87] }, { p: [19.3, 12.6] }, { p: [19.3, 16.5] }, { p: [26.5, 16.5] }, { p: [26.6, 20.9] }, { p: [29.0, 21.2] }, { p: [29.0, 23.6] },
  { p: [29.5, 26.6], stop: S('VK Exhibition', 'Seven showcases round the Central Vistara', [40, 34]) },
  { p: [39.5, 30.9] },
  { p: [47.6, 31.0], stop: S(DOMAIN[1], 'Showcase 1 · 21′6″ × 40 ft · north row, middle', [47.6, 26]) },
  { p: [62.8, 31.0], stop: S(DOMAIN[2], 'Showcase 2 · 21′6″ × 40 ft · north row, east end', [62.8, 26]) },
  { p: [66.4, 32.5] }, { p: [66.4, 37.5] },
  { p: [62.8, 38.9], stop: S(DOMAIN[3], 'Showcase 3 · 21′6″ × 40 ft · south row, east end', [62.8, 44]) },
  { p: [55.6, 39.0] }, { p: [55.0, 41.4] },
  { p: [53.6, 41.4], stop: S(DOMAIN[4], 'Showcase 4 · 43 × 20 ft closed room · Intro, Bhopal Gas Tragedy, Election Story, Silence of Law Book, Timeless Principle, Conclusion', [49.0, 43.6]) },
  ...LEGAL.route.slice(1).map((p) => ({ p })),
  { p: [37.6, 39.1] }, { p: [27.0, 39.1] },
  { p: [20, 39.0], stop: S(DOMAIN[5], 'Showcase 5 · 21′6″ × 40 ft · south row, west end', [20, 44]) },
  { p: [12.4, 36.5] },
  { p: [12.4, 34.95], stop: S(DOMAIN[6], 'Showcase 6 · 21′6″ × 40 ft · west end', [7, 34.95]) },
  { p: [12.4, 32.5] }, { p: [14.0, 31.0] },
  { p: [20, 31.0], stop: S(DOMAIN[7], 'Showcase 7 · 21′6″ × 40 ft · north row, west end', [20, 26]) },
  { p: [27.4, 34.95], stop: S('Central Vistara', 'Eight-sided, sides of 8 ft, open on the north side, with a small eight-sided centre · walk round it', VCORE) },
  ...RING.slice(1).map((p) => ({ p })),
  { p: [31.65, 23.0] },
  { p: [32.6, 19.6], stop: S('Dhruv Khel', '40 × 34 ft · V barricade in the forecourt, then the “Rule of Law” and “Rule of Justice” entries to the inner room with the Feed Back Wall', [35.4, 15.6]) },
  { p: [33.0, 15.6] }, { p: [33.0, 13.0] }, { p: [38.6, 12.8] }, { p: [41.1, 13.6] }, { p: [44.0, 13.4] },
  { p: [46.9, 13.0], stop: S('Nyay Setu', '43 × 40 ft · six 65-inch TVs · six standing tables', [46.9, 4.7]) },
  { p: [51.0, 15.0] }, { p: [53.8, 15.0] },
  { p: [56.4, 12.0], stop: S('Media Lounge · W11', '43 × 18 ft · seven media byte boxes, four on the Nyay Setu wall and three on the corridor wall, with standee backdrops', [53.8, 8.8]) },
  { p: [56.6, 7.3] }, { p: [61.7, 7.27] },
  { p: [61.7, 9.0], stop: S('Branding Wall · B1', 'The Store Room wall on the 10 ft corridor, marked “Branding Wall” on the drawing', [62.75, 7.4]) },
  { p: [61.7, 15.0] }, { p: [68.5, 15.0] }, { p: [68.5, 12.4] },
  { p: [71.5, 10.4], stop: S('Round Table Conf. · W7', '38 × 90 ft · 160 chairs facing the U-shaped table, Sadhu ji and Sadhvi ji risers either side · testimonials and VK 1 to 4 session pictures on the far wall · schedule and map standee by the door', [90.5, 7.45]) },
  { p: [68.5, 12.4] }, { p: [68.5, 15.0] }, { p: [99.2, 15.0] }, { p: [99.2, 12.6] },
  { p: [101.6, 9.6], stop: S('Sahebji Khand', '38 × 30 ft · entry and exit from the corridor', [102.4, 4.0]) },
  { p: [99.2, 12.6] }, { p: [99.2, 15.0] },
  { p: [111.3, 15.0], stop: S('Podcast Rooms · W12', 'Two rooms, 20 × 30 ft, entered from the VIP Lounge · design element to be briefed, on their corridor wall', [111.3, 13.4]) },
  { p: [117.3, 15.0] }, { p: [117.3, 12.6] },
  { p: [120.8, 7.1], stop: S('VIP Lounge and Dining · W8, W9', '5 round tables, 30 seats · serving counter · sofa corner with TV · doors to both Podcast Rooms · GG, Sahebji and Jyot on the first wall', [123, 1.6]) },
  { p: [117.3, 12.6] }, { p: [117.3, 15.0] },
  { p: [132.8, 15.2], stop: S('Washroom and Maintenance Room', 'Washroom 39′6″ × 66′ · Maintenance Room 16′4″ × 48′ · Sadhu ji wada 10 × 23 ft', [141, 9]) },
  { p: [140, 15.2] },
  { p: [148.3, 15.2], stop: S('Back gate · end of the corridor', 'Everyone except panelists and VIPs goes out here to Terapanthi Bhavan for meals, and comes back the same way · panelists and VIPs eat in the VIP Lounge · also the emergency exit', [151.3, 15.2]) },
  { p: [148.3, 21.8] }, { p: [148.3, 23.9] }, { p: [142.4, 23.9] }, { p: [142.4, 25.65] }, { p: [145.4, 25.65] },
  { p: [147.4, 28.0], stop: S('Multipurpose Room', '80 × 25 ft · riser for the podium at the far end · reached from the lobby at the end of the corridor', [147.5, 42]) },
  { p: [145.4, 25.65] }, { p: [142.4, 25.65] }, { p: [142.4, 23.9] }, { p: [148.3, 23.9] }, { p: [148.3, 15.2] }, { p: [128.0, 15.0] },
  { p: [110.0, 15.0], stop: S('Sadhvi ji and Sadhu ji Khands', 'Sadhu ji Khand and Sadhvi ji Khand, 18 × 40 ft as printed · Sadhvi ji wada 14 × 20 ft · Sadhu ji wada 10 × 23 ft beyond it', [104, 20]) },
  { p: [86.0, 15.0], stop: S('GG Khand · W10', 'The banner on its corridor wall · the room is entered from the hall foyer', [86.0, 16.5]) },
  { p: [70.0, 15.0] }, { p: [64.6, 16.4] }, { p: [65.4, 20.6] }, { p: [70.6, 21.0] },
  { p: [73.4, 21.0], stop: S('Tatva Samvad Gate · S2', 'The way into the hall foyer · map and schedule standee', [75.0, 21.45]) },
  { p: [76.5, 23.9] },
  { p: [80.2, 23.9], stop: S('GG Khand', 'Not named on the 22 Dec drawing; taken as the GG Khand · 75-inch TV at the entry, long table, branding wall · behind the plantation partition with an 85-inch TV and two tables', [88.7, 19.5]) },
  { p: [76.5, 26.6] },
  { p: [77.0, 34.65], stop: S('Main Sabha Khand', 'Hall Area · stage 50 × 20 ft · drama stage 20 × 10 ft on the tunnel wall · chairs are not on the drawing; about 730 shown here', [111, 36]) },
  { p: [76.5, 26.6] }, { p: [80.6, 24.3] }, { p: [91.5, 24.3] },
  { p: [93.6, 24.18], stop: S('Tunnel', '80 × 10 ft · from the Way to Tunnel towards the Mountain Area', [104, 24.18]) },
  { p: [104, 24.18] }, { p: [113.6, 24.18] }, { p: [118.4, 24.18] },
  { p: [122.6, 24.3], stop: S('Mountain Area', '65 × 80 ft · out on the hall side to the EXIT and the 15 ft corridor', [130.9, 35]) },
  { p: [130.0, 24.4] }, { p: [138.2, 25.2] }, { p: [139.3, 31.0] }, { p: [139.2, 43.0] }, { p: [133.0, 45.9] }, { p: [122.6, 45.7] }, { p: [117.6, 46.3] }, { p: [115.5, 49.3] },
  w1stop(111.0, 'Exit corridor · W1 begins'), w1stop(98, 'Exit corridor · W1'), w1stop(79, 'Exit corridor · W1'), w1stop(61, 'Exit corridor · W1'), w1stop(42, 'Exit corridor · W1'), w1stop(24, 'Exit corridor · W1'), w1stop(9, 'Exit corridor · W1 ends'),
  { p: [2.4, 49.4] },
  { p: [2.7, 49.0], stop: S('Best wishes and Feedback wall · W2', 'Last wall before the way out', [IN.x0, 43]) },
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
  // flow arrows: the ones on the print (none on the 22 Dec drawing), plus the filled-in route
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
  { const teal = mat('#0b7285'); flowArrows({ p: [[118.5, 15.6], [150.6, 15.6]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));      // to food: out by the back gate
    flowArrows({ p: [[150.6, 14.4], [118.5, 14.4]], step: 3.2 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, teal, 0.7));
    flatLabel(g, 'To food · Terapanthi Bhavan', 'out and back in by the back gate', 139.5, 16.9, 4.4, 0.55, false, { y: 0.04, color: '#0b7285' }); }
  flowArrows({ p: [[33.2, 45.0], [33.2, 49.8], [41.2, 49.8], [42.4, 51.0]], step: 2.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.7));      // emergency way out of the VK Exhibition
  flowArrows({ p: [[5.0, 45.85], [2.4, 45.85], [2.4, 49.0]], step: 1.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.6));
  flowArrows({ p: [[68.6, 34.95], [70.4, 34.95], [70.4, 46.0], [70.4, 49.5]], step: 2.6 }).forEach(([x, z, ux, uz]) => arrow(x, z, ux, uz, green, 0.6));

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
  [[130.9, 35.0, 6.2, 8.0, snow], [126.6, 30.9, 3.4, 4.2, rock], [127.0, 39.3, 3.6, 4.6, rock], [135.0, 30.7, 3.2, 3.8, rock], [134.8, 39.7, 3.6, 4.4, rock], [130.6, 28.1, 2.6, 3.0, rock], [131.0, 42.3, 2.8, 3.2, rock]]
    .forEach(([x, z, r, h, m]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), m); c.position.set(x, h / 2, z); c.rotation.y = x; c.castShadow = true; g.add(c); ctx.colliders.push({ x1: x - 0.01, z1: z, x2: x + 0.01, z2: z, r: r * 0.8 }); });

  // Introduction: the 12 ft LED wall, screen on the side facing the way in
  const west = -Math.PI / 2;
  const led = new THREE.Mesh(new THREE.PlaneGeometry(12 * FT, 7 * FT), new THREE.MeshBasicMaterial({ map: signTexture('VK 5.0', { w: 800, h: 470, bg: '#15143f', font: DISPLAY, weight: 400, sub: '12 ft LED wall' }) }));
  led.position.set(LEDWALL[0] - 0.03, 0.5 + 3.5 * FT, 16.35); led.rotation.y = west; g.add(led);
  // 16 ft LED screen behind the drama stage, on the tunnel wall, facing the hall
  { const dz = DRAMASTAGE[1] + 0.12, dx = (DRAMASTAGE[0] + DRAMASTAGE[2]) / 2, dy = 2.5 * FT;
    box(g, dx, dz, dy + 0.3, 16 * FT + 0.2, 10 * FT + 0.2, 0.1, mat('#111'));
    const dl = new THREE.Mesh(new THREE.PlaneGeometry(16 * FT, 10 * FT), new THREE.MeshBasicMaterial({ map: signTexture('Pathshala Drama', { w: 800, h: 500, bg: '#15143f', font: DISPLAY, weight: 400, sub: 'LED wall 16 × 10 ft' }) }));
    dl.position.set(dx, dy + 0.4 + 5 * FT, dz + 0.07); g.add(dl); }

  // planters at the gate and the stage
  const spots = [[-0.6, GATE[0] - 0.9], [-0.6, GATE[1] + 0.9], [107.4, 27.9], [107.4, 44.0]];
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
  // ceilings noted on the drawing (plywood, and flex over the Mountain Area): shown with the roof
  const plyC = new THREE.MeshStandardMaterial({ map: plyTexture(), roughness: 0.85, side: THREE.DoubleSide }), flexC = new THREE.MeshStandardMaterial({ color: '#f3f1ea', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  FINISH.forEach(([n, h, , ceil]) => {
    const a = AREAS.find((q) => q.name === n); if (!a || !ceil) return;
    const [x0, z0, x1, z1] = a.r, m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), ceil === 'flex' ? flexC : plyC);
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, h * FT + 0.02, (z0 + z1) / 2); g.add(m);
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
