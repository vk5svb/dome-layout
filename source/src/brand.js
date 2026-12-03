// Branding suggestions for the walls marked on the print, plus décor and accessories.
import * as D from './data.js';
import { THREE, mat, box, canvasTexture, signTexture, flatLabel, FONT, DISPLAY } from './util.js';

const { X, Z, K, FT } = D;
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a', IVORY = '#f7f1e3';

// columns on the two long outer walls (PDF y), used to fit one panel per 18 ft bay
const EAST_COLS = [1089.1, 1050.6, 1013.2, 979.7, 942.3, 904.9, 867.6, 860.7, 823.3, 790.3, 753.0, 715.5, 678.2, 640.8, 603.4, 566.0, 559.2, 521.9, 484.4, 447.1, 409.7, 372.3, 334.9, 297.6, 260.1];
const WEST_COLS = [1089.1, 1050.6, 1013.2, 979.7, 942.3, 904.9, 867.6, 860.7, 823.3, 790.3, 753.0, 709.9, 678.2];
const ft = (pt) => pt / 2.0655;

function bays(cols, startY, plan) {
  // plan(bayIndex, midY) -> panel spec without position, or null to leave the bay empty
  const out = []; let n = 0;
  for (let i = 0; i < cols.length - 1; i++) {
    const a = cols[i], b = cols[i + 1];
    if (a - b < 25) continue;                        // twin columns at a joint
    const spec = plan(n++, (a + b) / 2, ft(a - b));
    if (!spec) continue;
    const w = Math.min(spec.w, Math.floor(ft(a - b) - 2));
    out.push(Object.assign({}, spec, { w, s: ft(startY - (a + b) / 2) - w / 2 }));
  }
  return out;
}
const isExit = (mid, list) => list.some(([a, b]) => mid > a && mid < b);

const W1_CORRIDOR = ['Welcome to VK 5.0', 'Vasudhaiva Kutumbakam Ki Oar', 'VK 1.0', 'VK 2.0', 'VK 3.0', 'VK 4.0', 'VK 5.0 · What is new', 'Dhruv Tatvam', 'Vasudha Dialogues', 'Nyay Setu', 'Organisers and supporters'];
const W1_SABHA = ['Today’s sessions', 'Law', 'Finance', 'Education', 'Governance'];
const W3_TITLES = ['Swagatam · Welcome', 'VK 5.0 · 13–17 January 2027', 'Registration →', 'Venue map · You are here', 'Programme at a glance', 'Speakers and guests', 'Tattva Samvad', 'Setu Challenge 2027', 'Media and Podcast Rooms →', 'RTD · Round Table Deliberation ↑'];

let c1 = 0, s1 = 0;
const w1 = bays(EAST_COLS, 1090.2, (n, mid) => {
  if (isExit(mid, [[979.7, 1013.2], [790.3, 823.3], [484.4, 521.9]])) return null;
  if (mid > 600) return { w: 16, h: 8, bot: 2, kind: 'story', t: W1_CORRIDOR[c1++ % 11], no: c1 };
  if (mid > 565) return { w: 16, h: 10, bot: 3, kind: 'pillar', t: W1_SABHA[s1++], no: s1 };
  if (mid < 298 || (mid > 420 && mid < 436) || (mid > 345 && mid < 361)) return { w: 14, h: 13, bot: 0.5, kind: 'drape', t: '' };
  return { w: 16, h: 10, bot: 3, kind: 'pillar', t: W1_SABHA[s1++], no: s1 };
});
let c3 = 0;
const w3 = bays(WEST_COLS, 1090.2, (n, mid) => (isExit(mid, [[709.9, 753.0]]) ? null : { w: 16, h: 8, bot: 2, kind: c3 === 3 ? 'map' : 'story', t: W3_TITLES[c3++], no: c3 }));
const w2 = Array.from({ length: 9 }, (_, i) => ({ s: 1.5 + i * 22, w: 20, h: 10, bot: 3, kind: 'quote', t: 'Quote wall ' + (i + 1), no: i + 1 }));

export const BRAND = [
  {
    id: 'W1', name: 'Outside wall, east side', a: [620.3, 1090.2], b: [620.3, 262.1], n: [-1, 0], hFt: 16,
    where: 'The long outer wall on the right of the plan, from the entrance end up to the stage. Branded on its inner face.',
    rows: [
      ['Wall', '401 ft long · columns about every 18 ft · 3 emergency exits kept clear'],
      ['Corridor stretch (199 ft, beside the exhibition)', '11 story panels, 16′ wide × 8′ high, one per column bay. Bottom edge 2′ above the floor.'],
      ['Sabha stretch (157 ft)', '5 panels, 16′ wide × 10′ high, one per bay. Bottom edge 3′ so seated heads do not hide it. The 3 remaining bays get ivory drapes (14′ × 13′) with a 3′ × 10′ saffron banner.'],
      ['Space between panels', '2′ in all: 1′ clear each side of a column. Wrap each column 10′ high in indigo with a gold band.'],
      ['Content idea', 'Corridor: the VK journey, VK 1.0 to VK 5.0. Sabha: one panel per pillar (Law, Finance, Education, Governance) and the day’s sessions at the back.'],
      ['Add', 'Warm LED uplighter at the foot of every column · planter at alternate columns · EXIT signs above the three doors'],
    ],
    panels: w1, wraps: EAST_COLS.map((y) => [619.3, y]),
  },
  {
    id: 'W2', name: 'Exhibition side wall (10′ corridor)', a: [599.6, 1059.2], b: [599.6, 647.9], n: [1, 0], hFt: 16,
    where: 'The exhibition enclosure facing the 10′ corridor, opposite the outside wall.',
    rows: [
      ['Wall', '199 ft long × 16 ft high fabric enclosure'],
      ['Panels', '9 fabric panels, 20′ wide × 10′ high. Bottom edge 3′ above the floor.'],
      ['Space between panels', '2′ gap, 1.5′ margin at each end'],
      ['Content idea', 'A quote wall: one line and one line drawing per panel. Viewers stand within 10 ft, so keep words in the 3′ to 7′ band and avoid dense text.'],
      ['Add', 'Floor arrows to the Main Sabha every 20 ft · linear LED wash along the top edge'],
    ],
    panels: w2,
  },
  {
    id: 'W3', name: 'West corridor wall', a: [272.4, 1090.2], b: [272.4, 664.7], n: [1, 0], hFt: 16,
    where: 'Outer wall along the 15′ corridor that leads from the entrance to Registration and on to the RTD.',
    rows: [
      ['Wall', '206 ft long · columns about every 18 ft · 1 emergency exit kept clear'],
      ['Panels', '10 panels, 16′ wide × 8′ high (14′ in the two shorter bays), one per bay. Bottom edge 2′ above the floor.'],
      ['Space between panels', '2′ in all: 1′ clear each side of a column, columns wrapped 10′ high'],
      ['Content idea', 'An arrival walk: welcome, dates, Registration arrow opposite the two Registration doors, venue map, programme, speakers, then signs to the Media, Podcast and RTD rooms.'],
      ['Add', 'Queue posts and rope opposite Registration · planters at alternate columns · a 2′ × 7′ direction totem at each end'],
    ],
    panels: w3, wraps: WEST_COLS.map((y) => [273.5, y]),
  },
  {
    id: 'W4', name: 'Registration and Introduction front', a: [302.9, 1059.2], b: [421.7, 1059.2], n: [0, 1], hFt: 10,
    where: 'South face of the Registration and Introduction block, on the left as visitors come through the gate.',
    rows: [
      ['Wall', '57.5 ft long × 10 ft high partition; the Help Desk alcove (9′ × 5′) is at its right end'],
      ['Panels', '3 panels, 16′ wide × 8′ high. Bottom edge 1′ above the floor.'],
      ['Space between panels', '2′ gap, 2′9″ margin at each end'],
      ['Content idea', 'Left: Registration this way. Centre: five days at a glance. Right: venue map, next to the Help Desk.'],
      ['Add', 'Help Desk counter skirt in the same artwork · two planters · standees (3′ × 6′) for the day’s sessions'],
    ],
    panels: [
      { s: 2.75, w: 16, h: 8, bot: 1, kind: 'story', t: '← Registration', no: 1 },
      { s: 20.75, w: 16, h: 8, bot: 1, kind: 'story', t: 'Five days at a glance', no: 2 },
      { s: 38.75, w: 16, h: 8, bot: 1, kind: 'map', t: 'Venue map', no: 3 },
    ],
  },
  {
    id: 'W5', name: 'Exhibition front (hero wall)', a: [440.2, 1059.2], b: [599.6, 1059.2], n: [0, 1], hFt: 16,
    where: 'South face of the exhibition, straight ahead of the main gate. This is the first wall every visitor sees.',
    rows: [
      ['Wall', '77 ft long × 16 ft high'],
      ['Panels', 'One hero panel 40′ wide × 12′ high in the centre, with a 12′ × 12′ panel on each side. Bottom edge 2′ above the floor.'],
      ['Space between panels', '3′ gaps, 3′7″ margin at each end'],
      ['Content idea', 'Centre: VK 5.0 key visual with title, dates and venue. Sides: the theme line on the left, organisers and supporters on the right.'],
      ['Add', 'Selfie point with 4 ft tall letters 6 ft in front of the right panel · uplighters every 8 ft · planters at both ends'],
    ],
    panels: [
      { s: 3.6, w: 12, h: 12, bot: 2, kind: 'story', t: 'Vasudhaiva Kutumbakam Ki Oar', no: 1 },
      { s: 18.6, w: 40, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' },
      { s: 61.6, w: 12, h: 12, bot: 2, kind: 'logo', t: 'Organisers and supporters' },
    ],
  },
  {
    id: 'W6', name: 'Entrance wall, left of the gate', a: [272.4, 1090.2], b: [426.2, 1090.2], n: [0, -1], hFt: 16,
    where: 'The outer wall to the left of the main gate. Both faces are useful: outside for arrival, inside for the way out.',
    rows: [
      ['Wall', '74.5 ft long; an emergency exit sits 19′ to 25′ from the corner'],
      ['Outside face', 'One 44′ × 12′ welcome visual beside the gate and one 14′ × 12′ panel beyond the exit door. Bottom edge 2′.'],
      ['Inside face', 'Three panels 8′ high: 14′, 20′ and 20′ wide, 3′ gaps. Bottom edge 2′.'],
      ['Content idea', 'Outside: event title and dates, readable from the approach road. Inside: thank you, supporters, and what is on tomorrow.'],
      ['Add', 'Entrance arch 30′ wide × 18′ high over the gate · welcome runner carpet · 10 feather flags (12 ft) along the approach'],
    ],
    panels: [
      { s: 2.5, w: 14, h: 8, bot: 2, kind: 'story', t: 'Thank you for visiting', no: 1 },
      { s: 28, w: 20, h: 8, bot: 2, kind: 'logo', t: 'Supporters', no: 2 },
      { s: 51, w: 20, h: 8, bot: 2, kind: 'story', t: 'Tomorrow at VK 5.0', no: 3 },
    ],
    outside: { a: [272.4, 1094.0], n: [0, 1], panels: [{ s: 2.5, w: 14, h: 12, bot: 2, kind: 'story', t: '13–17 January 2027' }, { s: 28, w: 44, h: 12, bot: 2, kind: 'hero', t: 'VK 5.0' }] },
  },
  {
    id: 'W7', name: 'Multipurpose Room wall facing the Sabha', a: [428.3, 596.2], b: [599.6, 596.2], n: [0, -1], hFt: 10,
    where: 'North wall of the Multipurpose Room, across the 15′ corridor behind the Main Sabha seating.',
    rows: [
      ['Wall', '83 ft long × 10 ft high partition'],
      ['Panels', '4 panels, 18′ wide × 8′ high. Bottom edge 1′ above the floor.'],
      ['Space between panels', '2′ gap, 2′6″ margin at each end'],
      ['Content idea', 'Speakers of the day, session timetable, Vasudha Dialogues recording schedule, and a photo wall of earlier editions.'],
      ['Add', 'Two water stations and four standing tables in front of the wall · room name sign over the door'],
    ],
    panels: [
      { s: 2.5, w: 18, h: 8, bot: 1, kind: 'story', t: 'Speakers of the day', no: 1 },
      { s: 22.5, w: 18, h: 8, bot: 1, kind: 'story', t: 'Session timetable', no: 2 },
      { s: 42.5, w: 18, h: 8, bot: 1, kind: 'story', t: 'Vasudha Dialogues', no: 3 },
      { s: 62.5, w: 18, h: 8, bot: 1, kind: 'story', t: 'Earlier editions', no: 4 },
    ],
  },
  // ---- walls added from the second pen-marked print (central corridor block and Podcast Rooms)
  {
    id: 'W8', name: 'RTD wall on the central corridor, south stretch', a: [354, 559.9], b: [354, 448.3], n: [1, 0], hFt: 10,
    where: 'East wall of the RTD, from its entry corner up to the RTD exit door. Faces the 15′ central corridor.',
    rows: [
      ['Wall', '54 ft long × 10 ft high partition (height assumed)'],
      ['Panels', '3 panels, 16′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '2′ gap, 1′ margin at each end'],
      ['Content idea', 'What the Round Table Deliberation is, today’s topics, and the delegates and moderators.'],
      ['Add', 'Runner carpet 5′ wide along the corridor · rope posts beside the RTD exit door · planter in each gap between panels'],
    ],
    panels: ['RTD · Round Table Deliberation', 'Today’s deliberation topics', 'Delegates and moderators'].map((t, i) => ({ s: 1 + i * 18, w: 16, h: 7, bot: 1.5, kind: 'story', t, no: i + 1 })),
  },
  {
    id: 'W9', name: 'Podcast Rooms wall', a: [346.1, 738.8], b: [346.1, 664.7], n: [-1, 0], hFt: 10,
    where: 'West wall of Podcast Room 01 and 02, facing the open zone beside the 15′ west corridor.',
    rows: [
      ['Wall', '36 ft long × 10 ft high partition (height assumed) · 2 doors, one per room (door positions assumed)'],
      ['Panels', 'One 11′ × 7′ panel between the doors and a 5′ × 7′ panel at each end. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', 'Set by the doors: 6″ clear of each door frame'],
      ['Content idea', 'Centre: Vasudha Dialogues recording schedule. Ends: room name and “Recording in progress” notice.'],
      ['Add', '“On air” light box (2′ × 1′) over each door · quiet-zone standee (3′ × 6′)'],
    ],
    panels: [
      { s: 0.6, w: 5, h: 7, bot: 1.5, kind: 'story', t: 'Podcast Room 02', no: 1 },
      { s: 12.5, w: 11, h: 7, bot: 1.5, kind: 'story', t: 'Vasudha Dialogues · recording schedule', no: 2 },
      { s: 30.4, w: 5, h: 7, bot: 1.5, kind: 'story', t: 'Podcast Room 01', no: 3 },
    ],
  },
  {
    id: 'W10', name: 'GG Khand wall on the central corridor', a: [382.7, 517.0], b: [382.7, 434.4], n: [-1, 0], hFt: 10,
    where: 'West wall of the GG Khand, on the right as visitors walk up the central corridor from the Buffer Zone.',
    rows: [
      ['Wall', '40 ft long × 10 ft high partition (height assumed) · 1 door (position assumed)'],
      ['Panels', '2 panels, 15′ wide × 7′ high, one each side of the door. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '1′ margin at each end · about 1′ clear of the door frame'],
      ['Content idea', 'Gitarth Ganga: who we are, and publications and research.'],
      ['Add', 'Room name sign (4′ × 1′) over the door · picture light above each panel'],
    ],
    panels: [
      { s: 1.2, w: 15, h: 7, bot: 1.5, kind: 'story', t: 'Gitarth Ganga · who we are', no: 1 },
      { s: 24.1, w: 15, h: 7, bot: 1.5, kind: 'story', t: 'Publications and research', no: 2 },
    ],
  },
  {
    id: 'W11', name: 'Sadhuji Khand and Sadhviji Khand wall', a: [382.7, 434.4], b: [382.7, 310.6], n: [-1, 0], hFt: 10,
    where: 'West wall of the Sadhuji Khand and the Sadhviji Khand, on the east side of the central corridor.',
    rows: [
      ['Wall', '60 ft long × 10 ft high partition (height assumed) · 2 doors, one per room (positions assumed)'],
      ['Panels', '4 panels, 10′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '2′ between the two middle panels · about 1′ clear of each door frame'],
      ['Content idea', 'Calm, text-light panels: the theme line, Dhruv Tatvam, and two quote panels.'],
      ['Add', 'Room name sign (4′ × 1′) over each door · “Silence please” standee (3′ × 6′) · planter in the gap between the two middle panels'],
    ],
    panels: [
      { s: 1.2, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'Vasudhaiva Kutumbakam Ki Oar', no: 1 },
      { s: 19.2, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'Dhruv Tatvam', no: 2 },
      { s: 31.2, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'Quote panel', no: 3 },
      { s: 49.0, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'Quote panel', no: 4 },
    ],
  },
  {
    id: 'W12', name: 'RTD wall on the central corridor, north stretch', a: [354, 431.8], b: [354, 372.5], n: [1, 0], hFt: 10,
    where: 'East wall of the RTD, from the RTD exit door up to the Sahebji Room corner.',
    rows: [
      ['Wall', '28.5 ft long × 10 ft high partition (height assumed)'],
      ['Panels', '2 panels, 12′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '2′ gap, 1′4″ margin at each end'],
      ['Content idea', 'Outcomes of the deliberations (Dhruv Patra) and a look back at earlier Round Tables.'],
      ['Add', 'Planter in the gap between the panels · picture light above each panel'],
    ],
    panels: [
      { s: 1.35, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'Dhruv Patra · outcomes', no: 1 },
      { s: 15.35, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'Earlier Round Tables', no: 2 },
    ],
  },
  {
    id: 'W13', name: 'Sahebji Room wall', a: [354, 372.5], b: [354, 309.6], n: [1, 0], hFt: 10,
    where: 'East wall of the Sahebji Room, on the west side of the central corridor.',
    rows: [
      ['Wall', '30.5 ft long × 10 ft high partition (height assumed) · 1 door (position assumed)'],
      ['Panels', '2 panels, 10′ wide × 7′ high, one each side of the door. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', 'About 1′ margin at each end and 1′ clear of the door frame'],
      ['Content idea', 'Guidance and blessings, and the story of Gitarth Ganga. Keep these panels calm and uncluttered.'],
      ['Add', 'Room name sign (4′ × 1′) over the door · picture light above each panel · no standees here, keep the door clear'],
    ],
    panels: [
      { s: 1.2, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'Guidance and blessings', no: 1 },
      { s: 19.3, w: 10, h: 7, bot: 1.5, kind: 'story', t: 'The story of Gitarth Ganga', no: 2 },
    ],
  },
  {
    id: 'W14', name: 'VIP Lounge and VIP Washroom wall', a: [354, 309.6], b: [354, 203.6], n: [1, 0], hFt: 10,
    where: 'East wall of the VIP Lounge and Dining and the VIP Washroom, on the west side of the central corridor.',
    rows: [
      ['Wall', '51.5 ft long × 10 ft high partition (height assumed) · VIP Lounge door (position assumed)'],
      ['Panels', 'One 15′ × 7′ panel before the door and two 12′ × 7′ panels after it. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '2′ gap between the two 12′ panels · 1′ clear of the door frame'],
      ['Content idea', 'A welcome to distinguished guests, supporters and partners, and VK 1.0 to VK 4.0 in pictures.'],
      ['Add', 'Rope posts and a welcome standee (3′ × 6′) at the VIP Lounge door · planter in the gap between the two 12′ panels'],
    ],
    panels: [
      { s: 1.35, w: 15, h: 7, bot: 1.5, kind: 'story', t: 'Welcome, distinguished guests', no: 1 },
      { s: 24.5, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'Supporters and partners', no: 2 },
      { s: 38.5, w: 12, h: 7, bot: 1.5, kind: 'story', t: 'VK 1.0 to VK 4.0 in pictures', no: 3 },
    ],
  },
  {
    id: 'W15', name: 'Service wall beside the Maintenance Room', a: [406.4, 251.6], b: [406.4, 203.6], n: [-1, 0], hFt: 10,
    where: 'West face of the long service box between the Maintenance Room and the Sadhviji Wada. It faces the wide end of the central corridor.',
    rows: [
      ['Wall', '23 ft long × 3′6″ deep. The source plan draws it as a red box with no height; it is shown 10 ft high here (assumed).'],
      ['Panels', 'One panel, 20′ wide × 7′ high. Bottom edge 1′6″ above the floor.'],
      ['Space between panels', '1′7″ margin at each end'],
      ['Content idea', 'Programme at a glance for the day, so guests leaving the VIP Lounge and the rooms see it.'],
      ['Add', 'Planter at the north end · uplighter at each end'],
    ],
    panels: [{ s: 1.6, w: 20, h: 7, bot: 1.5, kind: 'story', t: 'Programme at a glance', no: 1 }],
  },
];
BRAND.forEach((w) => { w.lenFt = Math.round(ft(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1])) * 2) / 2; });

// ---------------------------------------------------------------- artwork placeholders
function panelTexture(p, wallId) {
  const pw = Math.min(1536, Math.round(p.w * 34)), ph = Math.round(pw * p.h / p.w);
  return canvasTexture(pw, ph, (g, w, h) => {
    const size = `${p.w}′ × ${p.h}′`;
    const fit = (text, font, weight, max, start) => { let s = start; g.font = `${weight} ${s}px ${font}`; while (g.measureText(text).width > max && s > 8) { s *= 0.94; g.font = `${weight} ${s}px ${font}`; } return s; };
    if (p.kind === 'drape') {
      for (let x = 0; x < w; x += 14) { const v = 232 + Math.round(14 * Math.sin(x * 0.45)); g.fillStyle = `rgb(${v + 8},${v + 2},${v - 16})`; g.fillRect(x, 0, 14, h); }
      const bw = w * 3 / p.w, bh = h * 10 / p.h;
      g.fillStyle = SAFFRON; g.fillRect((w - bw) / 2, h - bh - h * 0.04, bw, bh);
      g.fillStyle = '#fff'; g.save(); g.translate(w / 2, h - bh / 2 - h * 0.04); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `400 ${bw * 0.5}px ${DISPLAY}`; g.fillText('VK 5.0', 0, 0); g.restore();
      return;
    }
    if (p.kind === 'hero') {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#221f5c'); gr.addColorStop(0.55, '#3a2a78'); gr.addColorStop(1, '#b85a12');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(240,193,90,0.35)'; g.lineWidth = 2;
      for (let r = h * 0.2; r < w; r += h * 0.16) { g.beginPath(); g.arc(w * 0.82, h * 0.5, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = GOLD; g.beginPath(); g.arc(w * 0.82, h * 0.5, h * 0.2, 0, Math.PI * 2); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      g.font = `400 ${h * 0.34}px ${DISPLAY}`; g.fillText('VK 5.0', w * 0.06, h * 0.46);
      fit('Vasudhaiva Kutumbakam Ki Oar', DISPLAY, 400, w * 0.58, h * 0.13); g.fillStyle = GOLD; g.fillText('Vasudhaiva Kutumbakam Ki Oar', w * 0.06, h * 0.66);
      g.fillStyle = '#fff'; g.font = `500 ${h * 0.07}px ${FONT}`; g.fillText('13–17 January 2027 · Freedom Park, Bengaluru', w * 0.06, h * 0.82);
    } else if (p.kind === 'band') {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#221f5c'); gr.addColorStop(1, '#3a2a78');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = SAFFRON; g.fillRect(0, h * 0.88, w, h * 0.12);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(p.t, DISPLAY, 400, w * 0.7, h * 0.56); g.fillText(p.t, w / 2, h * 0.45);
    } else if (p.kind === 'quote') {
      g.fillStyle = IVORY; g.fillRect(0, 0, w, h);
      g.fillStyle = SAFFRON; g.font = `400 ${h * 0.5}px ${DISPLAY}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('“', w * 0.05, h * 0.02);
      g.fillStyle = INK; g.fillRect(w * 0.1, h * 0.46, w * 0.62, h * 0.035); g.fillRect(w * 0.1, h * 0.56, w * 0.48, h * 0.035);
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.86, h * 0.5, h * 0.22, 0, Math.PI * 2); g.stroke();
      g.textBaseline = 'alphabetic'; g.font = `600 ${h * 0.08}px ${FONT}`; g.fillText(p.t, w * 0.1, h * 0.8);
    } else if (p.kind === 'logo') {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      fit(p.t, FONT, 600, w * 0.86, h * 0.1); g.fillText(p.t, w / 2, h * 0.17);
      const cols = Math.max(2, Math.round(p.w / 5)), rows = 3, cw = w * 0.8 / cols, ch = h * 0.58 / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.fillStyle = (i + j) % 2 ? '#e7e4f2' : '#f3e7d3'; g.fillRect(w * 0.1 + i * cw + 6, h * 0.25 + j * ch + 6, cw - 12, ch - 12); }
    } else if (p.kind === 'map') {
      g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h);
      g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fit(p.t, FONT, 600, w * 0.84, h * 0.12); g.fillText(p.t, w * 0.06, h * 0.18);
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(w * 0.06, h * 0.28, w * 0.6, h * 0.56);
      ['#3db6e6', '#9aeb9e', '#f6a47c', '#39456f', '#f1cf96'].forEach((c, i) => { g.fillStyle = c; g.fillRect(w * 0.08 + i * w * 0.115, h * 0.32, w * 0.1, h * 0.48); });
      g.fillStyle = '#d7263d'; g.beginPath(); g.arc(w * 0.8, h * 0.56, h * 0.07, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK; g.font = `500 ${h * 0.06}px ${FONT}`; g.fillText('You are here', w * 0.72, h * 0.74);
    } else {
      const pillar = p.kind === 'pillar';
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pillar ? '#2a246a' : '#232058'); gr.addColorStop(1, pillar ? '#51308a' : '#34307a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = SAFFRON; g.fillRect(0, h * 0.9, w, h * 0.1);
      g.fillStyle = 'rgba(240,193,90,0.16)'; g.beginPath(); g.arc(w * 0.88, h * 0.3, h * 0.42, 0, Math.PI * 2); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      if (p.no) { g.fillStyle = GOLD; g.font = `600 ${h * 0.09}px ${FONT}`; g.fillText((pillar ? 'PILLAR ' : 'PANEL ') + p.no, w * 0.06, h * 0.2); }
      g.fillStyle = '#fff'; fit(p.t, DISPLAY, 400, w * 0.86, h * 0.2); g.fillText(p.t, w * 0.06, h * 0.52);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(w * 0.06, h * 0.62, w * 0.5, h * 0.025); g.fillRect(w * 0.06, h * 0.7, w * 0.38, h * 0.025);
    }
    // size tag so the print size can be read off the model
    g.font = `600 ${Math.max(12, h * 0.07)}px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    const tw = g.measureText(wallId + ' · ' + size).width + 16;
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(w - tw - 6, h - Math.max(12, h * 0.07) - 14, tw, Math.max(12, h * 0.07) + 10);
    g.fillStyle = '#fff'; g.fillText(wallId + ' · ' + size, w - 14, h - 10);
  });
}

const A_GEO = { X, Z, perFt: 2.0655 };
export function placePanels(group, wall, a, n, panels, key, geo = A_GEO) {
  const dx = wall.b[0] - wall.a[0], dy = wall.b[1] - wall.a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const frame = mat('#14132e');
  panels.forEach((p) => {
    const mid = (p.s + p.w / 2) * geo.perFt;                // plan units along the wall
    const cx = geo.X(a[0] + ux * mid) + n[0] * 0.1, cz = geo.Z(a[1] + uy * mid) + n[1] * 0.1;
    const w = p.w * FT, h = p.h * FT, y = p.bot * FT + h / 2, rot = Math.atan2(n[0], n[1]);
    if (p.kind !== 'drape') { const f = box(group, cx - n[0] * 0.03, cz - n[1] * 0.03, p.bot * FT - 0.05, w + 0.1, h + 0.1, 0.04, frame, rot); f.castShadow = false; f.userData.wallKey = key; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: panelTexture(p, wall.id) }));
    m.position.set(cx, y, cz); m.rotation.y = rot; m.userData.wallKey = key;
    group.add(m);
  });
}

export function badge(text) {
  const tex = canvasTexture(160, 160, (g) => {
    g.fillStyle = SAFFRON; g.beginPath(); g.arc(80, 80, 74, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#fff'; g.font = `700 68px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 80, 86);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false }));
  s.scale.set(0.03, 0.03, 1); s.renderOrder = 5;
  return s;
}

export function buildBranding(ctx) { brandWalls(ctx, BRAND, A_GEO); }
export function brandWalls(ctx, LIST, geo) {
  const group = ctx.groups.brand, GX = geo.X, GZ = geo.Z;
  const wrapGeo = new THREE.BoxGeometry(0.38, 10 * FT, 0.38), bandGeo = new THREE.BoxGeometry(0.42, 0.3, 0.42);
  LIST.forEach((wall) => {
    placePanels(group, wall, wall.a, wall.n, wall.panels, wall.id, geo);
    if (wall.outside) placePanels(group, wall, wall.outside.a, wall.outside.n, wall.outside.panels, wall.id + '-out', geo);
    (wall.wraps || []).forEach(([px, py]) => {
      const x = Math.min(Math.max(GX(px), 0.2), ctx.size.W - 0.2), z = Math.min(Math.max(GZ(py), 0.2), ctx.size.D - 0.2);
      const m = new THREE.Mesh(wrapGeo, mat(INK)); m.position.set(x, 5 * FT, z); m.userData.wallKey = wall.id; group.add(m);
      const b = new THREE.Mesh(bandGeo, mat(GOLD, { metalness: 0.4, roughness: 0.4 })); b.position.set(x, 10 * FT, z); group.add(b);
    });
    // orange line on the floor along the wall, a name tag, and badges that show from far away
    const ax = GX(wall.a[0]), az = GZ(wall.a[1]), bx = GX(wall.b[0]), bz = GZ(wall.b[1]);
    const len = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, vertical = Math.abs(bx - ax) < 0.01;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 0.22 : len, vertical ? len : 0.22), new THREE.MeshBasicMaterial({ color: SAFFRON }));
    strip.rotation.x = -Math.PI / 2; strip.position.set(mx + wall.n[0] * 0.5, 0.045, mz + wall.n[1] * 0.5); group.add(strip);
    flatLabel(group, `${wall.id} · ${wall.name} · ${wall.lenFt} ft`, '', mx + wall.n[0] * 1.25, mz + wall.n[1] * 1.25, Math.min(len * 0.8, 16), 0.9, vertical, { color: '#8a4a00', halo: 'rgba(255,255,255,0.9)', y: 0.07 });
    const count = len > 80 ? 3 : len > 40 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1), s = badge(wall.id);
      s.position.set(ax + (bx - ax) * t, wall.hFt * FT + 2.4, az + (bz - az) * t); s.userData.wallKey = wall.id;
      ctx.groups.badges.add(s);
    }
    wall.focus = { x: mx, z: mz, n: wall.n, len };
  });
}

// ---------------------------------------------------------------- décor and accessories
export function buildDecor(ctx, route) {
  const g = ctx.groups.decor, W = ctx.size.W, DEP = ctx.size.D;
  const ink = mat(INK), gold = mat(GOLD, { metalness: 0.5, roughness: 0.35 });

  // entrance arch, wings, runner carpet and feather flags
  const gx0 = X(447), gx1 = X(510), gz = DEP + 0.28;
  [gx0, gx1].forEach((x) => { box(g, x, gz, 0, 1.1, 5.5, 1.1, ink); box(g, x, gz, 5.5, 1.3, 0.2, 1.3, gold); });
  const headTex = signTexture('VK 5.0  ·  VASUDHAIVA KUTUMBAKAM KI OAR', { w: 2048, h: 150, bg: INK, font: DISPLAY, weight: 400 });
  const headFace = new THREE.MeshBasicMaterial({ map: headTex });
  const head = new THREE.Mesh(new THREE.BoxGeometry(gx1 - gx0 + 1.1, 1.2, 0.5), [ink, ink, ink, ink, headFace, headFace]);
  head.position.set((gx0 + gx1) / 2, 4.75, gz); head.castShadow = true; g.add(head);
  const wingTex = signTexture('Swagatam', { w: 512, h: 512, bg: '#b85a12', sub: 'Welcome', font: DISPLAY, weight: 400, accent: GOLD });
  [[X(D.ENTRANCE[0]), gx0 - 0.55], [gx1 + 0.55, X(D.ENTRANCE[1])]].forEach(([a, b]) => {
    const face = new THREE.MeshBasicMaterial({ map: wingTex });
    const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, 3.66, 0.2), [ink, ink, ink, ink, face, face]);
    m.position.set((a + b) / 2, 1.83, gz); m.castShadow = true; g.add(m);
  });
  const runner = (x, z0, z1, w, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, z1 - z0), mat(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); };
  const cxGate = (gx0 + gx1) / 2;
  runner(cxGate, Z(1062), DEP + 16, 3.4, '#9c2a22'); runner(cxGate - 1.8, Z(1062), DEP + 16, 0.2, GOLD); runner(cxGate + 1.8, Z(1062), DEP + 16, 0.2, GOLD);
  for (let i = 0; i < 5; i++) {
    [-4.2, 4.2].forEach((dx, k) => {
      const x = cxGate + dx, z = DEP + 3.5 + i * 2.8;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.7, 8), mat('#d8d8d8', { metalness: 0.6 })); pole.position.set(x, 1.85, z); g.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 2.9), new THREE.MeshStandardMaterial({ color: (i + k) % 2 ? SAFFRON : '#2a246a', side: THREE.DoubleSide }));
      flag.position.set(x + (dx < 0 ? -0.4 : 0.4), 2.2, z); g.add(flag);
    });
  }

  // selfie point in front of the hero wall
  box(g, X(580), Z(1069), 0, 4.4, 0.3, 1.0, ink);
  const selfie = new THREE.MeshBasicMaterial({ map: signTexture('#VK5', { w: 512, h: 170, bg: SAFFRON, font: DISPLAY, weight: 400, accent: '' }) });
  const st = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.25, 0.3), [gold, gold, gold, gold, selfie, selfie]); st.position.set(X(580), 0.93, Z(1069)); st.castShadow = true; g.add(st);

  // planters
  const spots = [];
  [1050.6, 979.7, 904.9, 823.3, 753.0, 678.2].forEach((y) => spots.push([X(276.5), Z(y) + 0.5]));
  [1050.6, 942.3, 867.6, 753.0, 678.2].forEach((y) => spots.push([W - 0.6, Z(y) + 0.5]));
  spots.push([X(444), Z(1063)], [X(596), Z(1063)], [X(306), Z(1063)], [X(429.5), Z(301)], [X(612.5), Z(301)], [X(333.5), Z(566)], [X(358), Z(566)],
    [X(426), Z(524)], [X(426), Z(592)], [gx0 - 1.3, DEP + 1.6], [gx1 + 1.3, DEP + 1.6], [X(360), Z(662)], [X(432), Z(592.5)], [X(578), Z(593)]);
  [[357.5, 522.7], [357.5, 485.5], [357.5, 402.2], [357.5, 232.1], [379.2, 372.0], [402.8, 204.6]].forEach(([px, py]) => spots.push([X(px), Z(py)]));
  const pot = new THREE.CylinderGeometry(0.3, 0.22, 0.5, 12); pot.translate(0, 0.25, 0);
  const leaf = new THREE.SphereGeometry(0.5, 10, 8); leaf.scale(1, 1.25, 1); leaf.translate(0, 1.1, 0);
  const pots = new THREE.InstancedMesh(pot, mat('#3a3a44'), spots.length), leaves = new THREE.InstancedMesh(leaf, mat('#3f8f4f', { flatShading: true }), spots.length);
  const m4 = new THREE.Matrix4();
  spots.forEach(([x, z], i) => { m4.makeTranslation(x, 0, z); pots.setMatrixAt(i, m4); leaves.setMatrixAt(i, m4); });
  pots.castShadow = leaves.castShadow = true; g.add(pots, leaves);

  // direction totems (2′ × 7′)
  const totem = (px, py, yaw, lines) => {
    const tex = canvasTexture(256, 896, (c, w, h) => {
      c.fillStyle = INK; c.fillRect(0, 0, w, h); c.fillStyle = SAFFRON; c.fillRect(0, 0, w, 120);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `400 64px ${DISPLAY}`; c.fillText('VK 5.0', w / 2, 62);
      lines.forEach((t, i) => { let s = 34; c.font = `600 ${s}px ${FONT}`; while (c.measureText(t).width > w - 24) { s -= 2; c.font = `600 ${s}px ${FONT}`; } c.fillText(t, w / 2, 220 + i * 110); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(30, 272 + i * 110, w - 60, 2); c.fillStyle = '#fff'; });
    });
    const face = new THREE.MeshBasicMaterial({ map: tex });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.61, 2.13, 0.14), [ink, ink, ink, ink, face, face]);
    m.position.set(X(px), 1.07, Z(py)); m.rotation.y = yaw; m.castShadow = true; g.add(m);
  };
  totem(452, 1068, 0, ['← Registration', '← Introduction', 'Help Desk ↑', 'Main Sabha →']);
  totem(299.5, 1058, Math.PI / 2, ['Registration →', 'Media · Office ↑', 'RTD ↑']);
  totem(300, 648, 0, ['RTD ↑', 'Podcast Rooms →', 'Nyay Setu →']);
  totem(370, 590, 0, ['Main Sabha →', '← RTD', 'VIP Lounge ↑']);
  totem(408, 528, Math.PI / 2, ['Main Sabha Khand', 'Multipurpose Room']);
  totem(602.5, 652, 0, ['← Main Sabha', 'Exit ↓']);

  // Main Sabha: LED wall, side wings, podium, flower line, aisle runner
  const sy = 4 * FT, scx = (X(D.STAGE[0]) + X(D.STAGE[2])) / 2, sz = Z(D.STAGE[1]);
  const led = canvasTexture(1280, 384, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#15143f'); gr.addColorStop(0.6, '#2c2a7c'); gr.addColorStop(1, '#c76a12');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = GOLD; c.beginPath(); c.arc(w * 0.84, h * 0.5, h * 0.26, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `400 150px ${DISPLAY}`; c.fillText('VK 5.0', 70, 190);
    c.font = `400 58px ${DISPLAY}`; c.fillStyle = GOLD; c.fillText('Vasudhaiva Kutumbakam Ki Oar', 74, 276);
    c.font = `500 30px ${FONT}`; c.fillStyle = '#fff'; c.fillText('LED wall 40′ × 12′', 76, 338);
  });
  box(g, scx, sz + 0.2, sy + 0.2, 12.5, 3.86, 0.12, mat('#111')).castShadow = true;
  const ledMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.19, 3.66), new THREE.MeshBasicMaterial({ map: led })); ledMesh.position.set(scx, sy + 0.3 + 1.83, sz + 0.27); g.add(ledMesh);
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.PlaneGeometry(4.27, 3.66), new THREE.MeshBasicMaterial({ map: signTexture(s < 0 ? 'Dhruv Tatvam' : 'Jyot', { w: 448, h: 384, bg: '#3a2a78', font: DISPLAY, weight: 400, sub: 'Side wing 14′ × 12′' }) }));
    wing.position.set(scx + s * 8.6, sy + 0.3 + 1.83, sz + 0.12); g.add(wing);
  });
  box(g, scx + 7.2, sz + 3.6, sy, 0.65, 1.15, 0.5, mat('#5a3a1e'));
  box(g, scx, Z(D.STAGE[3]) + 0.22, 0, X(D.STAGE[2]) - X(D.STAGE[0]) - 4, 0.32, 0.35, mat('#3f8f4f', { flatShading: true }));
  runner(X(521.8), Z(303), Z(588), 2.2, '#b8892f');
  runner(X(368), Z(206), Z(556), 1.5, '#9c2a22');

  // room backdrops
  const backdrop = (px, py, nx, nz, wFt, hFt, text, sub) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wFt * FT, hFt * FT), new THREE.MeshBasicMaterial({ map: signTexture(text, { w: Math.round(wFt * 40), h: Math.round(hFt * 40), bg: '#2a246a', font: DISPLAY, weight: 400, sub }) }));
    m.position.set(X(px) + nx * 0.08, 0.3 + hFt * FT / 2, Z(py) + nz * 0.08); m.rotation.y = Math.atan2(nx, nz); g.add(m);
  };
  backdrop(313.2, 372.5, 0, 1, 20, 8, 'Round Table Deliberation', 'Backdrop 20′ × 8′');
  backdrop(389.4, 683.2, -1, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(389.4, 720.3, -1, 0, 10, 8, 'Vasudha Dialogues', 'Backdrop 10′ × 8′');
  backdrop(375.7, 899.4, 0, 1, 24, 8, 'Welcome to VK 5.0', 'Backdrop 24′ × 8′');
  backdrop(389.4, 770, -1, 0, 16, 8, 'Nyay Setu', 'Backdrop 16′ × 8′');
  // flags behind the RTD head table
  const flagCols = ['#e8891a', '#2a246a', '#2e9e57', '#c0392b', '#f0c15a', '#1f78b4', '#8e44ad', '#16a085'];
  flagCols.forEach((col, i) => {
    const x = X(284 + i * 8.3), z = Z(375.5);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 6), gold); pole.position.set(x, 1.15, z); g.add(pole);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.36), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide })); f.position.set(x + 0.3, 2.05, z); g.add(f);
  });
  // registration counters
  box(g, X(331), Z(1012), 0, 0.7, 1.05, 34 * K, ink);
  const rc = new THREE.Mesh(new THREE.PlaneGeometry(34 * K, 0.5), new THREE.MeshBasicMaterial({ map: signTexture('Registration · A–H   ·   I–P   ·   Q–Z', { w: 1024, h: 100, bg: SAFFRON, accent: '' }) }));
  rc.position.set(X(331) - 0.36, 0.62, Z(1012)); rc.rotation.y = -Math.PI / 2; g.add(rc);

  // floor arrows along the visitor route through the exhibition
  const arrowTex = canvasTexture(128, 128, (c) => { c.fillStyle = SAFFRON; c.beginPath(); c.moveTo(64, 10); c.lineTo(112, 70); c.lineTo(82, 70); c.lineTo(82, 118); c.lineTo(46, 118); c.lineTo(46, 70); c.lineTo(16, 70); c.closePath(); c.fill(); });
  const arrowGeo = new THREE.PlaneGeometry(0.8, 0.8); arrowGeo.rotateX(-Math.PI / 2);
  const places = [];
  for (let s = route.from; s < route.to; s += 3.2) { const p = route.at(s), q = route.at(s + 0.6); if (p.h < 0.05) places.push([p.x, p.z, Math.atan2(q.x - p.x, -(q.z - p.z))]); }
  const arrows = new THREE.InstancedMesh(arrowGeo, new THREE.MeshBasicMaterial({ map: arrowTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), places.length);
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  places.forEach(([x, z, yaw], i) => { q.setFromAxisAngle(up, -yaw); m4.compose(new THREE.Vector3(x, 0.05, z), q, one); arrows.setMatrixAt(i, m4); });
  g.add(arrows);
}
