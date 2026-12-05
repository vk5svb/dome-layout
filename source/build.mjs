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
const glb = fs.readFileSync('final.glb').toString('base64');

const ACC = `    <h2>Accessories across the venue</h2>
    <ul>
      <li>Entrance arch across the 50 ft Main Entrance, 49′ wide × 18′ high</li>
      <li>Welcome runner, 11′ wide, on the approach up to the layout’s own red carpet</li>
      <li>10 feather flags, 12 ft high, along the approach</li>
      <li>Selfie point with 4 ft letters at the north end of the hero wall, clear of the red carpet</li>
      <li>Registration header band 42′ × 3′ over the six counters (the counters and queue rails are the layout’s own)</li>
      <li>About 25 planters at wall ends, the gate, the stage and along W1, W3, W7, W9 and W15</li>
      <li>4 direction totems, 2′ × 7′, at the entrance, the two corridor corners and the back of the Main Sabha</li>
      <li>A name sign over every door and opening</li>
      <li>Main Sabha: LED wall 36′ × 12′ with two 10′ × 12′ side wings on the 60 ft stage, podium, flower line along the stage front, 7′ aisle runner</li>
      <li>Backdrops: RTD 20′ × 8′ with a row of flags, Podcast Rooms 10′ × 8′ each, Introduction Area 24′ × 8′, Nyay Setu 16′ × 8′</li>
      <li>Showcase 2: LED Screen 16′ × 9′, as labelled on the layout</li>
      <li>Blue floor arrows along the visitor route</li>
    </ul>
    <p class="lede">All added items stay under 18 ft. The layout’s own pale-blue mountain is drawn about 26 ft high; check it against the venue height limit.</p>
`;
const NOTES = `    <h2>What comes from where</h2>
    <ul>
      <li>Every room, wall, showcase, drape, queue rail, counter, mountain, the stage and the tunnel are the layout’s own 3D shapes from the Sweet Home 3D project “VK 5.0 Layout 3D”. The plan view here matches the PDF “VK 5.0 Final Layout” (5 Dec 2026).</li>
      <li>Chairs, tables, the throne seat and the curtain are simple stand-in shapes of the same size, in the same place. The original furniture models are too heavy for a web page.</li>
      <li>Names kept from the earlier models: RTD – Round Table Deliberation (the final layout prints “Saheb ji Session Hall”), Main Sabha Khand (no name printed), VK Exhibition (printed “Exhibition Arena”), Central Vistara (printed “Center Vistara”), Showcase 1 to 7 (printed “Showcase -1” to “-7”).</li>
      <li>Room sizes shown are the ones printed on the plan. Four rooms are drawn at a different size: Nyay Setu (printed 18 × 40 ft, drawn about 30 × 42 ft), Introduction Area (printed 35 × 60, drawn about 40 × 60), Registration Area (printed 24 × 62, drawn about 24 × 58), Sadhvi ji wada (printed 15 × 23, drawn about 20 × 14).</li>
      <li>Branding walls W1 to W15, the accessories and the blue flow arrows are added on top of the layout. Untick Branding or Décor to see the layout alone.</li>
    </ul>
    <h2>What changed from the earlier layout</h2>
    <ul>
      <li>No bridge, ramps or cave. The Central Vistara is now a walled seven-sided room, open on its north side, and Dhruv Khel is entered through a door from the exhibition.</li>
      <li>The Multipurpose Room moved to the east end. W7 moved with it and now faces the Mountain Area.</li>
      <li>New: two Shoe Stalls, the Tunnel (50 × 10 × 10 ft), the Store Room (in place of the VIP Wash Room), six Registration counters with queue rails, red carpet from the Main Entrance along the west and south sides.</li>
      <li>Office and First Aid are one room. The Inventory Room, Media Room, Nyay Setu and Media Byte Lounge changed places.</li>
      <li>W14 moved to the hatched block in front of the Sadhvi ji wada, because the Sadhu ji wada now stands in front of the block it was on. W8 lost its east panel to the small Shoe Stall and has a “Shoe Stall” band there instead.</li>
    </ul>
    <h2>Assumed, please confirm</h2>
    <ul>
      <li>The visitor route and tour order. The final PDF has no flow marks, so the route follows the doors: Registration, Introduction, Showcase 1 to 7, Central Vistara (clockwise), Dhruv Khel, Nyay Setu, Media Byte Lounge, then the rooms, the Mountain Area, the Tunnel, the Main Sabha and out along the red carpet.</li>
      <li>The Tunnel is walked from the Mountain Area to the Main Sabha on the tour. It works the same in the other direction.</li>
      <li>The red carpet is read as the direct way between the Main Entrance and the Main Sabha, and as the way out.</li>
      <li>The layout draws the outer wall 10 ft high. With Branding ticked it is shown raised to 16 ft so the taller panels have a wall behind them.</li>
      <li>The Sadhvi ji wada door faces the Sadhvi ji Khand wall, and that wall has no opening in the file.</li>
      <li>The door from the Office into the Inventory Room is drawn about 2′5″ wide.</li>
      <li>The layout file has no floor east of the stage. A pale floor is added there.</li>
      <li>No audience seating is drawn in the Main Sabha. The Seating tick box shows or hides the RTD table and chairs and the Registration counters.</li>
    </ul>
`;
const M = { entry: 'src/main.js', page: 'VK 5.0 Final Layout · 3D', title: 'VK 5.0 · Final layout', sub: 'Freedom Park dome · from “VK 5.0 Final Layout”, 5 Dec 2026', data: `<script id="venue-glb" type="application/octet-stream">${glb}</script>` };
const page = (js, threeTag) => tpl.replace('{{PAGE_TITLE}}', M.page).replace('{{TITLE}}', M.title).replace('{{SUBTITLE}}', M.sub).replace('{{BACK}}', '')
  .replace('{{ACCESSORIES}}', () => ACC).replace('{{NOTES}}', () => NOTES).replace('{{THREE}}', () => threeTag).replace('{{DATA}}', () => M.data).replace('/*__APP__*/', () => js);
fs.mkdirSync('out/site', { recursive: true });
const js = await bundle(M.entry);
fs.writeFileSync('out/site/index.html', page(js, '<script src="three.min.js"></script>'));
fs.writeFileSync('out/standalone.html', page(js, `<script>${three}</script>`));
fs.copyFileSync('node_modules/three/build/three.min.js', 'out/site/three.min.js');
console.log('final bundle', js.length, 'page', fs.statSync('out/site/index.html').size);
