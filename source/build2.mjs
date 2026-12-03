// Builds both models. Usage: node build2.mjs
import esbuild from 'esbuild';
import fs from 'fs';
const shim = { name: 'three-global', setup(b) {
  b.onResolve({ filter: /(^three$|three\.module\.js$)/ }, () => ({ path: 'three-global', namespace: 'shim' }));
  b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: 'module.exports = window.THREE;', loader: 'js' }));
} };
const bundle = async (entry) => (await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', minify: true, write: false, plugins: [shim], target: 'es2018', loader: { '.json': 'json' } })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const tpl = fs.readFileSync('template.html', 'utf8');
const A = JSON.parse(fs.readFileSync('abhishekh_content.json', 'utf8'));
const three = fs.readFileSync('node_modules/three/build/three.min.js', 'utf8').replace(/<\/script/g, '<\\/script');
const glb = fs.readFileSync('naveed.glb').toString('base64');

const N_ACC = `    <h2>Accessories across the venue</h2>
    <ul>
      <li>Entrance arch at the gate on the west side, 30′ wide × 18′ high</li>
      <li>Welcome runner carpet, 11′ wide, from the approach to the hero wall</li>
      <li>10 feather flags, 12 ft high, along the approach</li>
      <li>Selfie point with 4 ft letters in front of the hero wall</li>
      <li>Registration counter, 42′ long, split A–H, I–P, Q–Z, under the header band</li>
      <li>About 20 planters at wall ends, the gate, the stage and along W1 and W3</li>
      <li>3 direction totems, 2′ × 7′, at the corridor junctions</li>
      <li>A name sign, 6′ × 1′4″, over every door</li>
      <li>Main Sabha: LED wall 40′ × 12′ with two 14′ × 12′ side wings, podium, flower line along the stage front, 7′ aisle runner</li>
      <li>Backdrops: RTD 20′ × 8′ with a row of flags, Podcast Rooms 10′ × 8′ each, Introduction Area 24′ × 8′, Nyay Setu 16′ × 8′</li>
      <li>Exhibition: floor arrows every 10 ft along the visitor route</li>
    </ul>
    <p class="lede">Everything stays under 18 ft, inside the 21 ft venue height limit.</p>
`;
const N_NOTES = `    <h2>What comes from where</h2>
    <ul>
      <li>Every room, wall, showcase, drape, the bridge, the cave and the furniture are the layout’s own 3D shapes, placed as on the PDF “VK 5.0 Layout 3D” (3 Dec 2026). The plan view here matches that PDF.</li>
      <li>Compared with the earlier 3D file of this layout, 35 pieces sit 0.5 to 0.7 m further right or down on the new PDF: Registration, Office, Media Room, Media Byte Lounge, First Aid, Introduction Area and Dhruv Khel with their walls. They are moved to the new positions.</li>
      <li>These four names are as written in pen on the print: RTD – Round Table Deliberation, Main Sabha Khand, Multipurpose Room, VK Exhibition. The plan shows no name for the RTD room and prints “Fist AID”, shown here as First Aid.</li>
      <li>Room sizes shown are the ones printed on the plan.</li>
    </ul>
    <h2>Assumed, please confirm</h2>
    <ul>
      <li>The tour order: Registration, Introduction, through the cave, the seven showcases, the Central Vistara, over the bridge into Dhruv Khel, then the rest of the venue.</li>
      <li>The layout draws the outer wall 10 ft high. With Branding ticked it is shown raised to 16 ft so the taller panels have a wall behind them.</li>
      <li>The gap between the Media rooms and the Introduction Area is under 3 ft on this PDF, so the tour views the Office, Media Room and Media Byte Lounge from outside.</li>
      <li>Four showcases have no label on the plan and two are both labelled “Showcase -7”.</li>
      <li>No audience seating is drawn in the Main Sabha on this plan. The Seating tick box shows or hides the RTD table and chairs.</li>
      <li>The hatched blocks on the plan are 10 ft high solid blocks in the layout and are kept as they are.</li>
    </ul>
`;
const MODELS = {
  abhishekh: { entry: 'src/main.js', page: 'VK 5.0 Abhishekh model', title: 'VK 5.0 · Abhishekh model', sub: 'Freedom Park dome · 168 ft × 495 ft · plan Option 01, 15 Nov 2026', acc: A.acc, notes: A.notes, data: '' },
  naveed: { entry: 'src/main-naveed.js', page: 'VK 5.0 Naveed model', title: 'VK 5.0 · Naveed model', sub: 'Freedom Park dome · from “VK 5.0 Layout 3D”, 3 Dec 2026', acc: N_ACC, notes: N_NOTES, data: `<script id="venue-glb" type="application/octet-stream">${glb}</script>` },
};
const page = (m, js, threeTag, back) => tpl.replace('{{PAGE_TITLE}}', m.page).replace('{{TITLE}}', m.title).replace('{{SUBTITLE}}', m.sub).replace('{{BACK}}', back)
  .replace('{{ACCESSORIES}}', () => m.acc).replace('{{NOTES}}', () => m.notes).replace('{{THREE}}', () => threeTag).replace('{{DATA}}', () => m.data).replace('/*__APP__*/', () => js);
fs.mkdirSync('out/site/abhishekh', { recursive: true }); fs.mkdirSync('out/site/naveed', { recursive: true }); fs.mkdirSync('out/standalone', { recursive: true });
for (const [id, m] of Object.entries(MODELS)) {
  const js = await bundle(m.entry);
  fs.writeFileSync(`out/site/${id}/index.html`, page(m, js, '<script src="../three.min.js"></script>', '<a href="../index.html">All models</a>'));
  fs.writeFileSync(`out/standalone/${id}.html`, page(m, js, `<script>${three}</script>`, ''));
  console.log(id, 'bundle', js.length);
}
fs.copyFileSync('node_modules/three/build/three.min.js', 'out/site/three.min.js');
