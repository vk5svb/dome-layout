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
      <li>Entry arch across the 50 ft Main Entry, and the four metal detectors on the way in (from the AutoCAD plan)</li>
      <li>Partition down the middle of the entry approach, branded on both faces (W13)</li>
      <li>Jail barricades at the VIP desk and between the way in and the way out at the Main Entry; emergency exits marked in green</li>
      <li>LED walls and LED TVs where the 24 Dec layout marks them; the TV sizes are not printed</li>
      <li>Mountain set piece in the Mountain Area: a placeholder, the layout only draws the area</li>
      <li>The 24 Dec layout has no flow arrows, so the pink turning arrows at the registration counters are from the AutoCAD plan. The blue arrows fill in the visitor route.</li>
    </ul>
    <h2>For every design</h2>
    <ul><li>Your note: make the designs and text in Hindi, English and Kannada.</li></ul>
`;
const NOTES = `    <h2>Layout of 24 Dec 2026 (coloured drawing)</h2>
    <ul>
      <li>The model follows the coloured drawing you shared on 24 Dec 2026. It replaces the 22 Dec AutoCAD plan: positions and sizes were read from the picture, to about 5 cm.</li>
      <li>Materials, shown by the coloured top edge of each wall: red for Octonorm Panels, green for Plywall with Flex.</li>
      <li>Octonorm: both Office and First Aid rooms, Inventory Room, Media Room, media byte boxes, Store / Utility Room, Sadhu ji and Sadhvi ji Khands and wadas, the line round the exhibition and its twelve 1 m pillars.</li>
      <li>Plywall with Flex: Registration, Introduction, Dhruv Khel, Nyay Setu, Media Lounge, Store Room, Conference Room, Sahebji Khand, Podcast Rooms, VIP Lounge, GG Khand, Multipurpose Room.</li>
      <li>Heights as printed: Introduction and Dhruv Khel 14 ft, Feedback Walls 8 ft, Podcast Rooms 10 ft with a 1.5 ft riser, and 12 ft for Nyay Setu, Store Room, Conference Room, Sahebji Khand, VIP Lounge, GG Khand and the walls of showcase 4.</li>
      <li>Stages: main 50 × 20 × 2.5 ft, drama 20 × 10 × 2.5 ft, Introduction 24 × 8 × 2.5 ft; Multipurpose Room platform 24 × 8 ft, 3 inches high.</li>
      <li>LED walls: Introduction 10 × 6.5 ft raised 1.5 ft, and one at the head of the Conference Room table. LED TVs: Nyay Setu 6, GG Khand 9, Dhruv Khel 3.</li>
      <li>New: Store / Utility Room, a second Office and First Aid beside the exhibition (in the place of the Passport Collection Box), an eighth media byte box, a cross corridor between the exhibition and the hall, three purple gates, and a content wall (blue line) inside the outer wall along both long corridors.</li>
      <li>Mountain Area 91 × 102 ft is an open view: no walls and no ceiling. The Main Sabha Khand is open to the exit corridor along its side.</li>
    </ul>
    <h2>Please check</h2>
    <ul>
      <li>Emergency exits: this drawing shows none. The three 3 ft exits of the exhibition are kept from the AutoCAD plan, and openings are left in the blue content wall in front of the exits of the outer wall.</li>
      <li>The exhibition has no other way out on this drawing than the openings on its north side, by the Introduction and Dhruv Khel.</li>
      <li>The passage from the hall foyer to the hall, between two of the gates, is only about 3 ft wide as drawn.</li>
      <li>No door is drawn for the second Office and First Aid or the Sadhu ji wada: one is assumed for each. The doors of the Washroom block are assumed too.</li>
      <li>The black blocks have no names: they are taken as the Washroom and the two Maintenance Rooms of the earlier drawings. The three gates have no names either: Conclave Gate, VK 5 Exit and Tatva Samvad Gate come from the AutoCAD plan.</li>
      <li>The Main Sabha Khand shows no chairs: the ones in the model are an assumption.</li>
      <li>Heights not printed: exhibition line and showcases 20 ft, Khands and Multipurpose Room 12 ft (your notes of 21 Dec); Registration 10 ft; other Octonorm rooms 8 ft (assumed).</li>
    </ul>
    <h2>Not on this drawing</h2>
    <ul>
      <li>Kept from the AutoCAD plan, because this drawing leaves those places empty: registration counters, Introduction chairs, tables in the Media Room and Nyay Setu, Sahebji Khand and VIP Lounge furniture, podcast sets, showcase back walls, the Main Entry, the approach and the Enquiry, Lost and Found booth.</li>
      <li>Taken out: the 16 × 9 ft LED TVs of the showcases and the Introduction stage, the drama stage LED wall, the mountain backdrop behind the main stage, the GG Khand Branding Wall (B2), long table and plantation partitions, and the plantation partition in Nyay Setu.</li>
    </ul>
    <h2>Earlier layouts, for reference</h2>
    <p>The notes below describe the drawings of 22 and 21 Dec. Where they differ from the list above, the list above is what the model shows.</p>
    <h2>New layout: “FREEDOM PARK DOME_FP_221226”, Final Plan of 22 Dec 2026</h2>
    <ul>
      <li>The model follows the two 22 Dec prints (with dimensions, and NO DIMENSION), checked against the AutoCAD file saved the same evening (“FREEDOM PARK DOME_FP_211226.dwg”). Everything not listed here is as before.</li>
      <li>Showcases 1, 2, 3, 5, 6 and 7 are 21′6″ × 40 ft, each with a 16 × 9 ft LED TV on its back wall. Legal Domain (Showcase 4) is now 43 × 20 ft.</li>
      <li>Central Vistara is smaller: eight sides of 8 ft, open on the north side.</li>
      <li>Mountain Area is a separate 65 × 80 ft space, with 22′6″ to the hall and 10 ft to the Multipurpose Room. The Tunnel is 80 ft long and ends 7′6″ before it.</li>
      <li>Main Sabha Khand, printed 68′4″ × 138′7″: the 50 × 20 ft stage has moved about 8 ft towards the Tunnel side; a 5 ft gate opens beside the Tunnel.</li>
      <li>Introduction: 88 chairs, and a 16 × 9 ft LED TV behind the stage.</li>
      <li>Dhruv Khel opens straight into Nyay Setu; its front to the exhibition is one 16′6″ wall, open on both sides.</li>
      <li>Nyay Setu: six 65-inch TVs, six standing tables, a plantation partition; the way to the Media Lounge is 10′7″ wide.</li>
      <li>The room taken as the GG Khand: plantation partitions inside, eight 55-inch TVs, the 75-inch TV outside its entry, 21 round stools.</li>
      <li>Sahebji Khand: seat, four chairs, table, flower decor, branding on cloth and a partitioned corner. Multipurpose Room: 5 ft door as drawn.</li>
      <li>Passport Collection Box is open to the 10 ft corridor. Outside, the approach has 11 frames on one side and 8 on the other, and an Enquiry, Lost and Found booth (15 × 15 ft).</li>
    </ul>
    <h2>Settled by the AutoCAD file</h2>
    <ul>
      <li>Corridor doors: the Media Room has a 4 ft door at the Nyay Setu end, and the Inventory Room has no corridor door (it is reached through the Office). The print with dimensions shows these differently; the AutoCAD file and the NO DIMENSION print agree.</li>
    </ul>
    <h2>Check on the 22 Dec drawing</h2>
    <ul>
      <li>No way in or out is drawn for the Mountain Area. One facing the Tunnel and one towards the EXIT are assumed.</li>
      <li>The line of the Sadhu ji Khand wall runs across its “Entry / Exit”. The door is kept there.</li>
    </ul>
    <h2>Heights and finishes: drawing of 21 Dec 2026, 6:30 pm</h2>
    <ul>
      <li>The 22 Dec prints carry no heights, so the notes typed on this earlier drawing still apply.</li>
      <li>VK Exhibition 20 ft high (showcases, the Legal Domain room and the exhibition’s drape walls).</li>
      <li>Dhruv Khel 16 ft. Nyay Setu 14 ft.</li>
      <li>Plywood walls and ceiling at 14 ft: Introduction, Store Room, Round Table Conf., Sahebji Khand.</li>
      <li>Full plywood at 12 ft: Podcast Rooms 1 and 2, VIP Lounge and Dining, GG Khand, Sadhu ji Khand, Sadhvi ji Khand, Multipurpose Room.</li>
      <li>Mountain Area: 22 ft high with a flex ceiling; the mountain backdrop is flex, shown behind the hall stage and on the Mountain Area walls.</li>
      <li>Drama stage LED wall 16 × 10 ft.</li>
      <li>Ceilings show with the Roof button. A wall between two rooms takes the higher of the two. Rooms without a note keep the earlier heights (walls 10 ft, partitions 8 ft).</li>
    </ul>
    <h2>Previous layout: “FREEDOM PARK DOME_FP_211226”, Final Plan of 21 Dec 2026</h2>
    <ul>
      <li>The whole venue is rebuilt on the 21 Dec drawing. The building, its columns, the Main Entry and the approach are the same; the rooms are laid out as on the new drawing.</li>
      <li>North row, from the Main Entry end: Registration, Office and First Aid, Inventory Room, Media Room, Nyay Setu, Media Lounge, Store Room, Round Table Conf. (38 × 90 ft, 160 chairs, a U-shaped table for 10 between a Sadhu ji riser and a Sadhvi ji riser), Sahebji Khand, Podcast Rooms 1 and 2, VIP Lounge and Dining (38 × 50 ft), Washroom.</li>
      <li>Middle row: Introduction (12 ft LED wall, 75 chairs, stage 24 × 8 ft), Dhruv Khel (V barricade, “Rule of Law” and “Rule of Justice” entries, Feed Back Wall), the central Maintenance Room, the GG Khand, Sadhu ji Khand, Sadhvi ji Khand, Sadhvi ji wada (14 × 20 ft), Sadhu ji wada (10 × 23 ft), Maintenance Room 16′4″ × 48′.</li>
      <li>South side: VK Exhibition with Showcases 1 to 7 round the Central Vistara, the plantation strip, the Main Sabha Khand (stage 50 × 20 ft, drama stage 20 × 10 ft on the tunnel wall, Shoe Stall 30 × 8 ft), Tunnel 65 × 10 ft, Mountain Area 95 × 97′6″, Multipurpose Room 80 × 25 ft, and the 15 ft exit corridor.</li>
      <li>The Session Hall of the earlier layout is now the Round Table Conf. Its content wall (W7), standee (S3) and the schedule’s Session Hall (RTC) sessions are moved there.</li>
      <li>Legal Domain (Showcase 4) is the closed 43 × 21′6″ ft room drawn on the new layout: in at the east end (Intro), Bhopal Gas Tragedy, Election Story, Silence of Law Book, Timeless Principle, Conclusion, out at the west end.</li>
      <li>Media Lounge: seven media byte boxes, 6 × 6 ft (four on the Nyay Setu wall, three on the corridor wall); the way out is the 8 ft “Exit to corridor”.</li>
      <li>Podcast Rooms: their doors open from the VIP Lounge, as drawn; W12 moved to their corridor wall.</li>
      <li>Gates drawn dashed: VK 5 Conclave Gate across the 10 ft corridor, Tatva Samvad Gate into the hall foyer, and the plantation partition between the exhibition strip and the hall, which also crosses the exit corridor (shown as an open gate there, so the way out stays open).</li>
      <li>Two walls marked “Branding Wall” on the drawing are added to the content plan as B1 (Store Room, on the corridor) and B2 (inside the GG Khand), content to be decided.</li>
      <li>Tour and day runs follow the new rooms: Registration, Introduction, the showcases and the Central Vistara, Dhruv Khel, Nyay Setu, Media Lounge, the corridors, the Round Table Conf., Sahebji Khand, VIP Lounge, back gate, Multipurpose Room, the Khands, the GG Khand by the Tatva Samvad Gate, a look into the hall, the Tunnel, the Mountain Area, the exit corridor, out.</li>
    </ul>
    <h2>Taken from the earlier layout, as the 21 Dec drawing does not say</h2>
    <ul>
      <li>Doors where none are drawn: Office and Media Room from the 10 ft corridor, Inventory through the Office, the Media Lounge emergency entry for VIP panelists and media bytes, door between each Khand and its wada, Washroom doors, the Multipurpose Room entry from the end of the corridor beside the back gate.</li>
      <li>Back gate at the washroom end of the corridor for meals at Terapanthi Bhavan (teal arrows); VIP desk at counter 6 in a barricaded lane; barricade between the way in and the way out at the Main Entry.</li>
      <li>All content walls W1 to W13 and the standees S1 to S3, moved to the matching walls of the new layout; the Schedule tab and its day runs.</li>
      <li>The room by the Tatva Samvad Gate with tables and TVs is not named on the drawing. It is in the place of the earlier GG Khand, so it is shown as the GG Khand.</li>
    </ul>
    <h2>Dropped, because the 21 Dec drawing differs</h2>
    <ul>
      <li>Shoe racks, drinking water points and the Table for Jakhi: not on the new drawing (the Shoe Stall 30 × 8 ft is).</li>
      <li>The barricaded VIP lane along the Introduction: the 12 ft LED wall now runs across that room. VIPs come in by the 6 ft VIP entry from the VIP desk.</li>
      <li>The exit-lane barricade along the exit corridor: the hall is walled off from the 15 ft corridor on the new drawing.</li>
      <li>The 20 ft LED screen on the Introduction stage and the Registration TVs: not on the new drawing.</li>
      <li>The earlier VIP Lounge arrangement (10 small tables, counter tables, basin, tea stall): the new drawing has five round tables, a serving counter and a sofa corner with a TV.</li>
    </ul>
    <h2>Still to check</h2>
    <ul>
      <li>The drawing shows no chairs in the Main Sabha Khand. About 730 chairs are laid out (three blocks facing the stage, 3 ft rows, 5 ft aisles) so the hall can be judged; tell me the real seating.</li>
      <li>No doors are drawn for the Washroom; the ones shown are assumed.</li>
      <li>The 12 ft LED wall in the Introduction is drawn almost wall to wall, with about 1′10″ left at each end. Is that the way through to the chairs?</li>
      <li>The Introduction stage (24 × 8 ft) is at the far end, behind the chairs as seen from the LED wall. Which way do the chairs face?</li>
      <li>The Registration room is open to the 10 ft corridor along its west side (the queues start in the corridor).</li>
      <li>Several sizes printed in the rooms do not match the drawn size (for example the Store Room, “28 × 13 ft”, is drawn about 12 × 39 ft). The model follows the drawn lines.</li>
    </ul>
    <h2>Assumed, please confirm</h2>
    <ul>
      <li>Heights not noted on the drawing: outer wall 12 ft, other double-line walls 10 ft, other single-line partitions 8 ft, hall stage 4 ft, drama and Introduction stages 2′6″, risers 1′6″.</li>
      <li>The Tunnel opens from the “Way to Tunnel” beside the GG Khand; visitors leave the Mountain Area for the 15 ft exit corridor at the EXIT.</li>
      <li>The entry steps are drawn flat; the floor level difference is not on the drawing.</li>
      <li>Where your note points at a room and not a wall (Round Table Conf., VIP Lounge “1st wall”, selfie booth), I picked a wall. Each such item says so.</li>
    </ul>
    <h2>Could not read on the prints</h2>
    <ul>
      <li>The name in brackets after “Best wishes”.</li>
      <li>A slanted note beside the VIP Lounge starting “for media …”.</li>
      <li>The second name in “ask Purva or …” for the Podcast Rooms.</li>
    </ul>
    <h2>Earlier versions</h2>
    <ul>
      <li>The model was first built on the drawing of 10 Dec 2026 and brought up to “FREEDOM PARK DOME_FP_081226 Model (1)” of 18 Dec. The previous version is in the repository history.</li>
    </ul>
`;
const M = { entry: 'src/main.js', page: 'VK 5.0 Freedom Park Dome 3D', title: 'VK 5.0', sub: 'Freedom Park dome · layout of 24 Dec 2026', data: '' };
const page = (js, threeTag) => tpl.replace('{{PAGE_TITLE}}', M.page).replace('{{TITLE}}', M.title).replace(/\{\{SUBTITLE\}\}/g, M.sub).replace('{{BACK}}', '')
  .replace('{{ACCESSORIES}}', () => ACC).replace('{{NOTES}}', () => NOTES).replace('{{THREE}}', () => threeTag).replace('{{DATA}}', () => M.data).replace('/*__APP__*/', () => js);
fs.mkdirSync('out/site', { recursive: true });
const js = await bundle(M.entry);
fs.writeFileSync('out/site/index.html', page(js, '<script src="three.min.js"></script>'));
fs.writeFileSync('out/standalone.html', page(js, `<script>${three}</script>`));
fs.copyFileSync('node_modules/three/build/three.min.js', 'out/site/three.min.js');
console.log('final bundle', js.length, 'page', fs.statSync('out/site/index.html').size);
