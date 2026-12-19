// Builds the VK 5.0 final-layout viewer. Usage: npm install, then npm run build
// Writes out/site/index.html + out/site/three.min.js (what is hosted) and out/standalone.html (everything in one file, for sending by email or opening offline).
import esbuild from 'esbuild';
import fs from 'fs';
const shim = { name: 'three-global', setup(b) {
  b.onResolve({ filter: /(^three$|three\.module\.js$)/ }, () => ({ path: 'three-global', namespace: 'shim' }));
  b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: 'module.exports = window.THREE;', loader: 'js' }));
} };
const bundle = async (entry) => (await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', minify: true, write: false, plugins: [shim], target: 'es2018', loader: { '.json': 'json' } })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const tpl = fs.readFileSync('template.html', 'utf8');
const three = fs.readFileSync('node_modules/three/build/three.min.js', 'utf8').replace(/<\/script/g, '<\\/script');

const ACC = `    <h2>Also shown</h2>
    <ul>
      <li>Entry arch across the 50 ft Main Entry</li>
      <li>Partition down the middle of the entry approach, branded on both faces (W13)</li>
      <li>No backdrop behind the hall stage: the Mountain Area is the backdrop</li>
      <li>Jail barricades on the VIP lane, at the VIP desk and on the way out; emergency exits marked in green</li>
      <li>20 ft LED screen on the Introduction stage, LED TVs as printed on the layout</li>
      <li>Mountain set piece in the Mountain Area: a placeholder, the layout only draws the route round it</li>
      <li>Pink floor arrows are the ones drawn on the layout. Blue arrows fill in the stretches the layout leaves without arrows.</li>
    </ul>
    <h2>For every design</h2>
    <ul><li>Your note: make the designs and text in Hindi, English and Kannada.</li></ul>
`;
const NOTES = `    <h2>Layout changes of 18 Dec 2026</h2>
    <ul>
      <li>Legal Domain (Showcase 4) rebuilt as the closed 40 × 20 ft rectangle of “Legal Domain Layout 40x20 v2”, mirrored so the way in is on the east end and the way out on the west end: Intro, Election Story, Bhopal Gas Tragedy, Silence of Law Book, Timeless Principles, Conclusion; the people in the day runs walk through it in that order.</li>
      <li>Schedule tab (also the Schedule button): the 13 to 17 Jan schedule with a sub-tab per day. Each day can be played as a 24-hour run in 1 min 12 s, with the estimated people shown moving through the layout and counted room by room. Estimates and open questions are listed in the tab. Updated to “VK5 Overall Schedule Updated 3”: Day 1 Vargoda 7 to 8 and the Inauguration now in the Main Sabha Khand; Podcast Room 1 and 2 sessions and the Dhruv Dialogues listed one by one; drama 6:30 to 9:30 PM; Dhruv Treasure Hunt on Day 4.</li>
      <li>Key times in the Schedule tab: Previous and Next step through each day at every start and end (and 30 minutes before public sessions). The areas in use are coloured by kind of session, with a label giving the session, its time and the people there; each step plays the movement through that time slot.</li>
      <li>Showcases 1 to 7 renamed: Social Domain, Governance Domain, Economics Domain, Legal Domain, Finance Domain, Environment Domain, AI Domain.</li>
      <li>Full screen button: hides every control for a clean walk-through, tour or day run. Esc (or the faint button top right) brings them back.</li>
      <li>Meals: everyone except panelists and VIPs goes out to Terapanthi Bhavan by the back gate at the washroom end of the 11 ft corridor, not by the Main Entry, and comes back the same way. Panelists and VIPs eat in the VIP Lounge and Dining. Teal arrows mark the way.</li>
      <li>Sizes and positions brought up to the drawing “FREEDOM PARK DOME_FP_081226 Model (1)” of 18 Dec: Podcast Rooms 20 × 30 ft, Session Hall 38 × 78 ft, Media Lounge 43 × 18 ft with six media byte boxes, Tunnel 80 ft, hall Stage 60 × 20 ft moved closer to the chairs, Mountain Area 95 × 100 ft, drama stage 10 × 20 ft with steps, Dhruv Khel inner room 30′1″ deep, Introduction main entry door moved, Nyay Setu TVs where drawn, Shoe Stall gone. Your earlier changes are kept where the drawing differs: Khand and wada order with the 1 ft gap, GG Khand doors, no Feed Back Wall, no QR point, VIP Lounge sofas and round tables, Media Lounge walls and emergency entry.</li>
      <li>Registration: counter 6 is the VIP desk, in a barricaded lane beside the VIP gate. A jail barricade runs from the VIP gate along the south side of the Introduction to the Exhibition door, so nobody in the hall can step into the lane or reach a VIP gate. The lane end near the Exhibition door needs a staffed gate (assumed).</li>
      <li>The QR scan point before Registration is removed.</li>
      <li>Media byte spots: all six (two rows of three) are inside the media byte room; the corridor side of the lounge is closed off with a partition.</li>
      <li>Inventory Room: the gap to the Introduction is closed; it opens only from the Office.</li>
      <li>GG Khand: second door in the corridor wall (Enter east, Exit west) with the way through in a U round the inside. The banner W10 moved clear of the new door.</li>
      <li>Multipurpose Room: closed to the Mountain Area. Entry and exit is from the end of the corridor, through a door beside the shoe rack.</li>
      <li>Emergency exits: one at the end of the corridor by the washroom (the gate already built), one out of the VK Exhibition between Showcases 4 and 5, with green arrows to the gate at the exit corridor.</li>
      <li>GG Khand: two doors in one line in the end wall facing the main gate (Enter at the north end, Exit at the south end), with a divider inside so visitors walk in, turn round the far end and come back out. The corridor wall is closed.</li>
      <li>Registration holding area: two TV units on the north wall and two on the east wall for the five visitor counters.</li>
      <li>Nyay Setu: the six TV units split, three centred on the left wall and three on the right wall as you walk in. All six media byte backdrops are inside the Media Lounge; Nyay Setu and the corridor hold none.</li>
      <li>Media Lounge: the entry from the 8 ft corridor is closed, and there is no gate towards the Sabha. Spots 1 to 3 and 4 to 6 are reached from the Nyay Setu side.</li>
      <li>Media byte 4 to 6: the Nyay Setu side wall is opened and the backdrops are on the Sabha-side wall, like 1 to 3. There is no gate on either group; the sides facing each other are walled.</li>
      <li>Media byte: three spots with backdrops on the Media Lounge east wall (towards the Sabha), the other three on the wall beside the Maintenance Room, facing the Mountain; each of the six spots is a numbered box (1 to 6) with a low partition either side; a gate on the Media Lounge way out towards the Sabha.</li>
      <li>Podcast Rooms: the session set (two armchairs, a table and a backdrop) moved against the wall on the main gate side of each room.</li>
      <li>Media Room: the opening to Nyay Setu is closed with a wall.</li>
      <li>Shoe rack outside Podcast Room 2, along its front wall and against the Session Hall wall. Size assumed: 12 × 3 ft.</li>
      <li>Roof: blue steel lattice trusses, purlins and bracing, quilted blue sheeting, as in the original 3D model. Use the "Roof" button to switch it on and off. Eave about 23 ft, ridge about 36 ft: first guess, to be corrected.</li>
      <li>Media Lounge: one emergency entry from the 8 ft corridor, just before media byte spot 1, for VIP panellists and media bytes.</li>
      <li>Media Room: sofas removed, tables and chairs wall to wall round the room.</li>
      <li>Hall stage: backdrop removed.</li>
      <li>Drama stage: 10 × 20 ft stage (as drawn) with a 16 ft LED screen on the exit corridor side of the Main Sabha Khand, for the evening Pathshala drama competition.</li>
      <li>Exit lane: jail barricade along the exit corridor from the Mountain Area exit to the Feedback wall (W2), with a gap at the emergency exit.</li>
      <li>Khands in order from the GG Khand: Sadhvi ji Khand, Sadhvi ji wada (touching), a 1 ft gap, Sadhu ji Khand, Sadhu ji wada (touching). The two hatched blocks moved with the wadas.</li>
      <li>Podcast Rooms: the two doors sit side by side at the corner, either side of the dividing wall.</li>
      <li>Jail barricade on the exit pathway inside the Main Entry, keeping the way out apart from the way in (assumed position: across the entry hall at about 108 ft from the north wall).</li>
    </ul>
    <h2>VIP Lounge arrangement (18 Dec 2026, revised: 5 counter tables)</h2>
    <ul>
      <li>Printed 38′ × 40′; inside as drawn 39′0″ × 37′8″ (about 1,470 sq ft). The 8 × 8 ft box the drawing puts in the corner is left out, as the sofas sit there. Guest entry by the Sahebji Khand side door, service entry by the Store Room side door.</li>
      <li>Round tables: 9 (T1 to T9), 3 ft dia, 4 chairs each = 36 seats. With chairs a table takes a 7 ft circle. Tables sit 10 ft centre to centre, so there is at least 3 ft clear between seated guests (a normal banquet leaves about 1′6″).</li>
      <li>Counter tables: 5 (C1 to C5), 6 × 3 ft, food and service counters along the Store Room wall. Staff lane behind 2′10″, guest queue space in front 4 ft.</li>
      <li>Lounge corner: two 3-seater sofas 7′ × 3′ in an L in the far corner straight ahead of the guest door, coffee table 3′ × 1′6″. TV unit 6′ × 1′6″ with a 55-inch TV on the Sahebji Khand wall, about 18 ft from the sofas.</li>
      <li>Hand wash basin 2′ × 1′8″ with a mirror, by the guest entry, with 3′3″ standing space. Needs a water line and drain, or a self-contained portable basin.</li>
      <li>Herbal tea stall kept where drawn, between the two doors.</li>
    </ul>
    <h2>VIP Lounge: plus and minus</h2>
    <ul>
      <li>10 round tables is the most that fits at this spacing with the 5 counters, sofas, TV, basin and tea stall inside.</li>
      <li>Earlier version with 10 counter tables: 6 round tables.</li>
      <li>All counters moved out of the room: about 12 exclusive. Empty room, round tables only: about 16 exclusive or 21 at normal banquet spacing.</li>
      <li>For 20 exclusive tables the lounge needs about 2,000 sq ft of seating space, roughly twice this room.</li>
      <li>The first row of tables sits close to W8: chair backs about 8 inches from the wall. W8 and W9 panels behind the sofas and the TV unit start about 3 to 4½ ft up.</li>
    </ul>
    <h2>What comes from where</h2>
    <ul>
      <li>Walls, partitions, doors, corridors, columns, chairs, sofas, counters, showcases and the flow arrows are read straight from the CAD drawing “FREEDOM PARK DOME_FP_081226 Model (1)”, PDF of 18 Dec 2026 (first built from the version dated 10 Dec). The plan view here is that drawing turned a quarter turn, with the Main Entry on the left.</li>
      <li>Content panels, standees and frames come from the notes on your four hand-marked prints. Sizes, counts and exact positions are a first layout for you to correct.</li>
      <li>Names kept from the earlier models: Main Sabha Khand (printed “Hall Area”), VK Exhibition, Session Hall (printed “Section Hall”).</li>
    </ul>
    <h2>Check on the drawing</h2>
    <ul>
      <li>The drawing prints “Total length = 470 feet”, but at the scale of every other dimension the dome is drawn about 499 ft long (outer wall to outer wall). Width matches: about 172 ft against “170 feet”.</li>
      <li>Chair rows are drawn about 2 ft apart. Real rows usually need about 3 ft, so the 864 hall chairs, 306 in the Introduction and 90 in the Session Hall may not all fit as drawn.</li>
      <li>The Session Hall is drawn with 90 chairs and a table for 12; your note says about 250 people. The long table area is outlined on the drawing (shown as a carpet). The line drawn across the hall in front of it is not a wall (your note): the hall is open between the chairs and the table.</li>
      <li>The Feed Back Wall inside Dhruv Khel (with its two TVs) is removed; only the Feedback wall by the exit remains.</li>
    </ul>
    <h2>Assumed, please confirm</h2>
    <ul>
      <li>Heights are not on the drawing. Shown: outer wall 12 ft, double-line walls 10 ft, single-line partitions 8 ft, showcase backs and the exhibition edge 12 ft, hall stage 4 ft.</li>
      <li>The Tunnel is open at both ends: in from the hall, out into the Mountain Area. The Mountain Area opens onto the exit corridor at its south-west corner, where the steps are drawn.</li>
      <li>Pink outlines round the yellow corridors are taken as floor markings, not partitions, so the hall is open to the exit corridor.</li>
      <li>Tour order: approach, Main Entry, Registration, Introduction, Showcases 1 to 7, Central Vistara (clockwise, as the arrows on the drawing), Dhruv Khel, Nyay Setu, Media Lounge, Podcast Rooms, Session Hall, the Khands and VIP Lounge, the hall, Tunnel, Mountain Area, exit corridor, out.</li>
      <li>The entry steps are drawn flat; the floor level difference is not on the drawing.</li>
      <li>Where your note points at a room and not a wall (Session Hall, VIP Lounge “1st wall”, selfie booth), I picked a wall. Each such item says so.</li>
    </ul>
    <h2>Could not read on the prints</h2>
    <ul>
      <li>The name in brackets after “Best wishes”.</li>
      <li>A slanted note beside the VIP Lounge starting “for media …”.</li>
      <li>A small sketch in the hall near the exit corridor, reading roughly “Screen 12 ft” and “stage”.</li>
      <li>The second name in “ask Purva or …” for the Podcast Rooms.</li>
    </ul>
`;
const M = { entry: 'src/main.js', page: 'VK 5.0 Freedom Park Dome 3D', title: 'VK 5.0', sub: 'Freedom Park dome · layout of 10 Dec 2026', data: '' };
const page = (js, threeTag) => tpl.replace('{{PAGE_TITLE}}', M.page).replace('{{TITLE}}', M.title).replace(/\{\{SUBTITLE\}\}/g, M.sub).replace('{{BACK}}', '')
  .replace('{{ACCESSORIES}}', () => ACC).replace('{{NOTES}}', () => NOTES).replace('{{THREE}}', () => threeTag).replace('{{DATA}}', () => M.data).replace('/*__APP__*/', () => js);
fs.mkdirSync('out/site', { recursive: true });
const js = await bundle(M.entry);
fs.writeFileSync('out/site/index.html', page(js, '<script src="three.min.js"></script>'));
fs.writeFileSync('out/standalone.html', page(js, `<script>${three}</script>`));
fs.copyFileSync('node_modules/three/build/three.min.js', 'out/site/three.min.js');
console.log('final bundle', js.length, 'page', fs.statSync('out/site/index.html').size);
