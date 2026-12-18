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
      <li>LED wall on the hall stage, 36′ × 12′ (carried over from the earlier model)</li>
      <li>20 ft LED screen on the Introduction stage, LED TVs and the Feed Back Wall in Dhruv Khel, as printed on the layout</li>
      <li>Mountain set piece in the Mountain Area: a placeholder, the layout only draws the route round it</li>
      <li>Pink floor arrows are the ones drawn on the layout. Blue arrows fill in the stretches the layout leaves without arrows.</li>
    </ul>
    <h2>For every design</h2>
    <ul><li>Your note: make the designs and text in Hindi, English and Kannada.</li></ul>
`;
const NOTES = `    <h2>VIP Lounge arrangement (18 Dec 2026)</h2>
    <ul>
      <li>Room inside: 39′0″ × 37′8″ (about 1,470 sq ft). Guest entry by the Sahebji Khand side door, service entry by the Store Room side door.</li>
      <li>Round tables: 6 (T1 to T6), 3 ft dia, 4 chairs each = 24 seats. With chairs a table takes a 7 ft circle. Tables sit 10 ft centre to centre, so there is at least 3 ft clear between seated guests (a normal banquet leaves about 1′6″).</li>
      <li>Counter tables: 10 (C1 to C10), 6 × 3 ft, read as food and service counters. Five along the first wall (W8) and five along the Store Room wall, in place of the 4 food counters drawn. Staff lane behind: 3 ft and 2′10″. Guest queue space in front: 4 ft.</li>
      <li>Lounge corner: TV unit 6′ × 1′6″ with a 55-inch TV on the Sahebji Khand wall, two 3-seater sofas 7′ × 3′ in an L, coffee table 3′ × 1′6″. Sofa to TV about 6 ft.</li>
      <li>Hand wash basin 2′ × 1′8″ with a mirror, by the guest entry, with 3′3″ standing space. Needs a water line and drain, or a self-contained portable basin.</li>
      <li>Herbal tea stall kept where drawn, between the two doors.</li>
    </ul>
    <h2>VIP Lounge: plus and minus</h2>
    <ul>
      <li>20 round tables do not fit in this room. The empty room alone holds about 16 at this exclusive spacing, or about 21 at normal banquet spacing.</li>
      <li>With everything asked for inside, 6 tables fit at 10 ft centre to centre, 7 at normal banquet spacing (8 ft).</li>
      <li>Counters served from the front (no staff lane behind): about 7 exclusive or 9 normal.</li>
      <li>Counters moved out of the room (for example into the Store Room, 38 × 12 ft, next door): about 12 exclusive or 16 normal.</li>
      <li>For 20 exclusive tables the lounge needs about 2,000 sq ft of seating space, roughly twice this room.</li>
      <li>W8 and W9 panels start 1′6″ to 2 ft above the floor. With counters on W8 and the TV unit on W9, those panels should start about 4 ft up.</li>
    </ul>
    <h2>What comes from where</h2>
    <ul>
      <li>Walls, partitions, doors, corridors, columns, chairs, sofas, counters, showcases and the flow arrows are read straight from the CAD drawing “FREEDOM PARK DOME FP”, PDF dated 10 Dec 2026. The plan view here is that drawing turned a quarter turn, with the Main Entry on the left.</li>
      <li>Content panels, standees and frames come from the notes on your four hand-marked prints. Sizes, counts and exact positions are a first layout for you to correct.</li>
      <li>Names kept from the earlier models: Main Sabha Khand (printed “Hall Area”), VK Exhibition, Session Hall (printed “Section Hall”).</li>
    </ul>
    <h2>Check on the drawing</h2>
    <ul>
      <li>The drawing prints “Total length = 470 feet”, but at the scale of every other dimension the dome is drawn about 499 ft long (outer wall to outer wall). Width matches: about 172 ft against “170 feet”.</li>
      <li>Chair rows are drawn about 2 ft apart. Real rows usually need about 3 ft, so the 1,080 hall chairs, 324 in the Introduction and 90 in the Session Hall may not all fit as drawn.</li>
      <li>The Session Hall is drawn with 90 chairs and a table for 12; your note says about 250 people.</li>
      <li>The Multipurpose Room door opens into the Mountain Area, not onto a corridor.</li>
      <li>There are two feedback walls: one printed inside Dhruv Khel, one in your note by the exit.</li>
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
