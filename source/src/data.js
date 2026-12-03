// VK 5.0 – Freedom Park dome layout, taken from FREEDOM_PARK_DOME_FP_151126 (Option 01).
// All plan coordinates below are PDF points; X()/Z() turn them into metres.
export const K = 0.3048 / 2.0655;            // metres per PDF point (2.0655 pt = 1 ft)
export const FT = 0.3048;
export const X = (px) => (px - 272.4) * K;
export const Z = (py) => (py - 67.2) * K;
export const HALL = { x0: 272.4, y0: 67.2, x1: 620.3, y1: 1090.2 };
export const H_PART = 10 * FT;               // room partitions (assumed 10 ft)
export const H_EXH = 16 * FT;                // exhibition enclosure (assumed 16 ft)
export const H_OUT = 16 * FT;                // outer wall (assumed 16 ft, venue max is 21 ft)
export const H_BRIDGE = 8 * FT;

// name, size text, x0, y0, x1, y1, floor colour, options
// pen:true = name hand-written on the marked-up print
export const ROOMS = [
  ['Washroom', '39′6″ × 66′0″', 272.4, 67.2, 354, 203.6, '#ece7dd'],
  ['VIP Washroom', '', 272.4, 203.6, 354, 224.3, '#9a9af2'],
  ['VIP Lounge and Dining', '39′6″ × 41′4″', 272.4, 224.3, 354, 309.6, '#7f7fe8'],
  ['Sahebji Room', '39′6″ × 30′5″', 272.4, 309.6, 354, 372.5, '#f4d7a4'],
  ['RTD – Round Table Deliberation', '39′6″ × 90′8″ · seating 200', 272.4, 372.5, 354, 559.9, '#f1cf96', { pen: true, at: [313, 380.0], w: 7.8, noRot: 1 }],
  ['Sadhuji Wada', '16′ × 18′', 389.9, 67.2, 423.6, 104.4, '#8a8aec'],
  ['Maintenance Room', '16′4″ × 48′0″', 389.9, 104.4, 423.6, 203.6, '#a3a3a3'],
  ['Sadhviji Wada', '15′ × 23′', 391.2, 262.1, 422.9, 310.6, '#8a8aec'],
  ['Sadhviji Khand', '20′ × 30′', 382.7, 310.6, 422.9, 372.5, '#f3a53a'],
  ['Sadhuji Khand', '20′ × 30′', 382.7, 372.5, 422.9, 434.4, '#f3a53a'],
  ['GG Khand', '20′ × 40′', 382.7, 434.4, 422.9, 517.0, '#f4d7a4'],
  ['Open Area – 9,000 sq ft', '95′2″ × 95′4″', 423.6, 67.2, 620.3, 262.1, '#b7b3a7', { w: 18, noRot: 1 }],
  ['Main Sabha Khand', '95′2″ × 157′4″ · 792 seats', 423.6, 262.1, 620.3, 587.1, '#39456f', { pen: true, at: [521.8, 581.5], w: 20, light: 1, noRot: 1 }],
  ['Multipurpose Room', '83′ × 25′', 428.3, 596.2, 599.6, 647.9, '#f1cf96', { pen: true, at: [514, 601.6], w: 7.2, noRot: 1, oneLine: 1 }],
  ['Podcast Room 01', '21′ × 18′', 346.1, 664.7, 389.4, 701.8, '#b9bfec'],
  ['Podcast Room 02', '21′ × 18′', 346.1, 701.8, 389.4, 738.8, '#b9bfec'],
  ['Nyay Setu', '23′ × 30′', 339, 738.8, 389.4, 800.8, '#b9bfec'],
  ['Maintenance Room', '16′6″ × 52′8″', 389.4, 690.8, 423.5, 794.6, '#a3a3a3'],
  ['Media Room', '17′ × 27′10″', 302.9, 800.8, 339, 872.6, '#9aeb9e'],
  ['Office', '17′ × 25′3″', 302.9, 872.6, 339, 924.8, '#b9bfec'],
  ['First Aid and|Inventory Room', '17′ × 20′', 302.9, 924.8, 339, 966.2, '#b9bfec', { noRot: 1 }],
  ['Registration', '17′ × 45′', 302.9, 966.2, 339, 1059.2, '#3db6e6'],
  ['Dhruv Khel', '40′ × 34′', 339, 800.8, 421.7, 870.4, '#b9bfec', { at: [372, 826] }],
  ['Buffer Zone', '', 339, 870.4, 421.7, 899.4, '#d9d6cf', { at: [372, 885], w: 7 }],
  ['Introduction Area', '35′ × 70′ · seating 135', 339, 899.4, 421.7, 1059.2, '#9aeb9e', { at: [380, 1047.5], w: 11, noRot: 1 }],
];

// Corridors and open zones (floor only): label, x0, y0, x1, y1, colour, label position/rotation
export const ZONES = [
  ['15′ Corridor', 272.4, 664.7, 302.9, 1059.2, '#f6f09c', [287.6, 860], 1],
  ['15′ Corridor', 272.4, 1059.2, 620.3, 1090.2, '#f6f09c', [365, 1075], 0],
  ['10′ Corridor', 599.6, 647.9, 620.3, 1059.2, '#f6f09c', [610, 850], 1],
  ['15′ Corridor', 354, 67.2, 382.7, 559.9, '#f6f09c', [368.3, 300], 1],
  ['15′ Corridor', 423.6, 587.1, 620.3, 596.2, '#f6f09c', null, 0],
  ['', 599.6, 596.2, 620.3, 647.9, '#f6f09c', null, 0],
  ['Buffer Zone', 272.4, 559.9, 382.7, 664.7, '#dedbd3', [322, 612], 0],
  ['', 382.7, 517.0, 428.3, 664.7, '#dedbd3', null, 0],
  ['', 302.9, 664.7, 346.1, 800.8, '#dedbd3', null, 0],
  ['', 382.7, 203.6, 423.6, 262.1, '#f6f09c', null, 0],
  ['', 382.7, 67.2, 389.9, 203.6, '#f6f09c', null, 0],
  ['VK Exhibition', 423.5, 647.9, 599.6, 1059.2, '#6f6f76', [513, 790], 0, { pen: true }],
];

// Walls. v: vertical line at x from y0 to y1; h: horizontal line at y from x0 to x1.
// gaps: [from, to, sign text or '', flags]  (assumed:true = door not drawn in the PDF)
export const WALLS = [
  // washroom / VIP / Sahebji block
  { v: 354, a: 67.2, b: 372.5, gaps: [[146, 160, 'Washroom', 1], [261, 273, 'VIP Lounge', 1], [335, 347, 'Sahebji Room', 1]] },
  { h: 203.6, a: 272.4, b: 354 },
  { h: 224.3, a: 272.4, b: 354, gaps: [[299, 310, 'VIP Washroom', 1]] },
  { h: 309.6, a: 272.4, b: 354 },
  { h: 372.5, a: 272.4, b: 354 },
  // RTD
  { v: 354, a: 372.5, b: 559.9, gaps: [[431.8, 448.3, 'RTD · Exit']] },
  { h: 559.9, a: 272.4, b: 354, gaps: [[337.6, 354, 'RTD · Entry']] },
  // Sadhuji Wada + maintenance (top)
  { v: 389.9, a: 67.2, b: 203.6, gaps: [[79, 91, 'Sadhuji Wada', 1], [148, 160, 'Maintenance', 1]] },
  { h: 104.4, a: 389.9, b: 423.6 },
  { h: 203.6, a: 389.9, b: 423.6 },
  { v: 423.6, a: 67.2, b: 262.1, gaps: [[245.5, 260.5, 'Open Area', 1]] },
  { h: 262.1, a: 382.7, b: 620.3 },
  // Sadhviji Wada + khands
  { v: 391.2, a: 262.1, b: 310.6 },
  { h: 310.6, a: 382.7, b: 422.9, gaps: [[399, 410, 'Sadhviji Wada', 1]] },
  { v: 382.7, a: 310.6, b: 517.0, gaps: [[335, 347, 'Sadhviji Khand', 1], [397, 409, 'Sadhuji Khand', 1], [469, 481, 'GG Khand', 1]] },
  { h: 372.5, a: 382.7, b: 422.9 },
  { h: 434.4, a: 382.7, b: 422.9 },
  { h: 517.0, a: 382.7, b: 423.6 },
  { v: 423.25, a: 262.1, b: 519.1, t: 0.18 },
  // multipurpose room
  { h: 596.2, a: 428.3, b: 599.6 },
  { h: 647.9, a: 428.3, b: 599.6 },
  { v: 428.3, a: 596.2, b: 647.9, gaps: [[603, 617, 'Multipurpose Room', 1]] },
  { v: 599.6, a: 596.2, b: 647.9 },
  // podcast rooms
  { h: 664.7, a: 346.1, b: 389.4 },
  { v: 346.1, a: 664.7, b: 738.8, gaps: [[677, 689, 'Podcast Room 01', 1], [714, 726, 'Podcast Room 02', 1]] },
  { h: 701.8, a: 346.1, b: 389.4 },
  { v: 389.4, a: 664.7, b: 800.8 },
  { h: 738.8, a: 339, b: 389.4 },
  // maintenance (lower)
  { h: 690.8, a: 389.4, b: 423.5 },
  { v: 423.5, a: 690.8, b: 794.6 },
  { h: 794.6, a: 389.4, b: 423.5 },
  // Nyay Setu, media, office, first aid, registration
  { v: 339, a: 738.8, b: 1059.2, gaps: [[738.8, 759.5, 'Nyay Setu · Exit'], [1038.5, 1059.2, 'Introduction Area']] },
  { h: 800.8, a: 302.9, b: 421.7, gaps: [[339, 359.6, 'Nyay Setu · Entry']] },
  { v: 302.9, a: 664.7, b: 1059.2, gaps: [[829, 841, 'Media Room', 1], [892, 904, 'Office', 1], [939, 951, 'First Aid', 1], [966.2, 986.9, 'Registration · Entry'], [1038.5, 1059.2, 'Registration']] },
  { h: 872.6, a: 302.9, b: 339 },
  { h: 924.8, a: 302.9, b: 339 },
  { h: 966.2, a: 302.9, b: 339 },
  { h: 1059.2, a: 302.9, b: 421.7 },
  { h: 1059.2, a: 421.7, b: 440.2, gaps: [[421.7, 440.2, 'Help Desk']] },
  { h: 1048.9, a: 421.7, b: 440.2 },
  { v: 440.2, a: 1048.9, b: 1059.2 },
  // Dhruv Khel, buffer, introduction
  { h: 870.4, a: 339, b: 421.7 },
  { v: 421.7, a: 800.8, b: 870.4, gaps: [[838, 858.6, '']] },
  { v: 422.9, a: 870.4, b: 1059.2, t: 0.18, gaps: [[870.4, 891, 'VK Exhibition']] },
  { h: 899.4, a: 339, b: 421.7, gaps: [[401, 421.7, 'To Exhibition']] },
  // exhibition enclosure (taller)
  { v: 599.6, a: 647.9, b: 1059.2, hgt: H_EXH, col: 'drape' },
  { h: 1059.2, a: 440.2, b: 599.6, hgt: H_EXH, col: 'drape' },
];
// free-angle walls: x1,y1,x2,y2
export const SEGS = [
  [389.4, 664.7, 402.5, 659.0], [414.5, 653.9, 428.3, 647.9],   // inventory room front (door assumed in the middle)
  [451.1, 647.9, 413.6, 690.8],
];
export const INVENTORY = [[389.4, 664.7], [428.3, 647.9], [451.1, 647.9], [413.6, 690.8], [389.4, 690.8]];

// low service boxes drawn in red on the PDF (ducts / plant), x0,y0,x1,y1,height m
export const SERVICE = [
  [406.4, 203.6, 413.6, 251.6, 3.05], [382.7, 262.4, 391.2, 310.6, 2.4], [382.7, 559.9, 391.2, 632.3, 2.4], [418.7, 628.2, 428.3, 639.7, 1.2],
];
// emergency exits in the outer wall (green on the PDF): x0,y0,x1,y1
export const EXITS = [
  [581.4, 67.2, 593.4, 73.9], [272.4, 220.4, 279.1, 232.6], [272.4, 485.8, 279.1, 497.8], [613.6, 504.4, 620.3, 516.5],
  [272.4, 714.4, 279.1, 726.4], [613.6, 800.6, 620.3, 812.8], [613.6, 985.1, 620.3, 997.2], [311.6, 1083.5, 323.8, 1090.2],
];
export const ENTRANCE = [426.2, 530.6];      // gap in the bottom wall

// Showcases: number, back edge (2 pts), front edge (2 pts), viewing passage rect
export const SHOWCASES = [
  [1, [430.2, 786.2], [430.2, 828.0], [450.7, 765.7], [450.7, 848.4], [450.7, 765.7, 471.4, 848.4]],
  [2, [430.6, 682.6], [430.6, 724.3], [451.0, 662.3], [451.0, 745.0], [451.0, 662.3, 471.7, 745.0]],
  [3, [595.2, 682.6], [595.2, 724.3], [574.7, 662.3], [574.7, 745.0], [554.0, 662.3, 574.7, 745.0]],
  [4, [595.6, 786.2], [595.6, 828.0], [575.0, 765.7], [575.0, 848.4], [554.4, 765.7, 575.0, 848.4]],
  [5, [595.6, 931.1], [595.6, 972.8], [575.0, 910.6], [575.0, 993.2], [554.4, 910.6, 575.0, 993.2]],
  [6, [489.7, 1055.0], [531.6, 1055.0], [469.3, 1034.6], [552.0, 1034.6], [469.3, 1014.0, 552.0, 1034.6]],
  [7, [430.2, 931.1], [430.2, 972.8], [450.7, 910.6], [450.7, 993.2], [450.7, 910.6, 471.4, 993.2]],
];
export const VISTARA_OUT = [[510.6, 846.1], [537.6, 859.1], [544.2, 888.2], [525.6, 911.6], [495.7, 911.6], [477.1, 888.2], [483.7, 859.1]];
export const VISTARA_IN = [[510.6, 871.3], [517.8, 874.8], [519.6, 882.6], [514.7, 888.8], [506.6, 888.8], [501.7, 882.6], [503.4, 874.8]];
export const VISTARA_C = [510.6, 880.3];

// ramp up around the Central Vistara, the bridge, and the steps down into Dhruv Khel (red route on the PDF)
export const RAMP = [[488.0, 890.6], [496.4, 864.5], [516.2, 860.0], [521.9, 863.8], [531.8, 875.4], [534.0, 892.3], [522.6, 898.9]];
export const BRIDGE = [[522.6, 898.9], [431.9, 897.5], [431.9, 850.2], [421.7, 850.2]];
export const STAIRS = [[421.7, 850.2], [384.0, 850.2]];

// furniture taken from the PDF
export const RTD_TABLE = [302.9, 388.3, 323.5, 428.6];
export const MP_TABLE = [548.2, 611.5, 587.8, 632.2];
export const STAGE = [445.4, 262.1, 595.6, 299.3];
export const INTRO_STAGE = [350.4, 899.4, 401.0, 915.8];
export const HELPDESK = [424.0, 1055.0, 440.0, 1058.6];

// Guided tour: waypoints in walking order; stop = pause with a caption, look = where to face
const S = (n, sub, look) => ({ n, sub, look });
export const TOUR = [
  { p: [478, 1140], stop: S('Main Entrance', 'Entry gate on the south side · hero wall W5 straight ahead', [478, 1060]) },
  { p: [478, 1076] },
  { p: [448, 1084], stop: S('W4 · Registration and Introduction front', '57.5 ft wall · 3 panels, 16′ × 8′', [372, 1059]) },
  { p: [412, 1066], stop: S('W6 · Entrance wall, inside face', '74.5 ft wall · panels 14′, 20′ and 20′ wide, 8′ high', [352, 1090]) },
  { p: [288, 1076] },
  { p: [297, 1052], stop: S('W3 · West corridor wall', '206 ft wall · 10 panels, 16′ × 8′, one per column bay', [273.5, 960]) },
  { p: [297, 880], stop: S('W3 · West corridor wall, north half', 'Signs to the Media, Podcast and RTD rooms', [273.5, 790]) },
  { p: [288, 977] }, { p: [321, 977] },
  { p: [321, 1012], stop: S('Registration', '17′ × 45′', [321, 1058]) },
  { p: [321, 1049] }, { p: [348, 1049] }, { p: [412.5, 1049] },
  { p: [412.5, 940], stop: S('Introduction Area', '35′ × 70′ · stage 29′ × 8′ · seating 135', [376, 906]) },
  { p: [411.5, 905] }, { p: [411.5, 884] }, { p: [424, 882.2] },
  { p: [441, 882.2], stop: S('VK Exhibition', 'Entry under the bridge · 7 showcases around the Central Vistara', [510, 880]) },
  { p: [458, 882.2] }, { p: [461, 848] },
  { p: [461, 807], stop: S('Showcase 1', '40′ × 10′ showcase · 10′ wide viewing passage', [436, 807]) },
  { p: [461.5, 704], stop: S('Showcase 2', '40′ × 10′ showcase · 10′ wide viewing passage', [436, 704]) },
  { p: [464.3, 660] }, { p: [562.3, 660] },
  { p: [564.2, 704], stop: S('Showcase 3', '40′ × 10′ showcase · 10′ wide viewing passage', [590, 704]) },
  { p: [564.7, 807], stop: S('Showcase 4', '40′ × 10′ showcase · 10′ wide viewing passage', [590, 807]) },
  { p: [564.7, 952], stop: S('Showcase 5', '40′ × 10′ showcase · 10′ wide viewing passage', [590, 952]) },
  { p: [562.3, 1024.3] },
  { p: [510.6, 1024.3], stop: S('Showcase 6', '40′ × 10′ showcase · 10′ wide viewing passage', [510.6, 1052]) },
  { p: [460.8, 1024.3] },
  { p: [461, 952], stop: S('Showcase 7', '40′ × 10′ showcase · 10′ wide viewing passage', [436, 952]) },
  { p: [460.8, 904] }, { p: [483.7, 904] },
  { ramp: true },
  { p: [522.6, 898.9], h: H_BRIDGE, stop: S('Central Vistara', '31′ × 31′ · top of the ramp, 8 ft up', [510.6, 880.3]) },
  { p: [478, 898.2], h: H_BRIDGE, stop: S('The Bridge', 'Walking 8 ft above the floor · the cave path runs underneath', [431.9, 897.5]) },
  { p: [431.9, 897.5], h: H_BRIDGE }, { p: [431.9, 850.2], h: H_BRIDGE }, { p: [421.7, 850.2], h: H_BRIDGE },
  { p: [384, 850.2], h: 0 },
  { p: [374, 838], stop: S('Dhruv Khel', '40′ × 34′ · reached over the bridge', [356, 822]) },
  { p: [349.3, 815] }, { p: [349.3, 790] },
  { p: [364, 772], stop: S('Nyay Setu', '23′ × 30′', [376, 752]) },
  { p: [350, 749] }, { p: [322, 749] },
  { p: [322, 700], stop: S('W9 · Podcast Rooms wall', '36 ft wall · 11′ × 7′ panel between the doors, 5′ × 7′ at each end', [346.1, 701]) },
  { p: [322, 683] }, { p: [342, 683] },
  { p: [364, 683], stop: S('Podcast Room 01', '21′ × 18′ · Podcast Room 02 is next door', [384, 683]) },
  { p: [342, 683] }, { p: [322, 683] }, { p: [322, 640] },
  { p: [345, 602], stop: S('Buffer Zone', 'Inventory Room on the right · RTD entry ahead', [408, 668]) },
  { p: [346.5, 572] }, { p: [346.5, 548] },
  { p: [346.5, 500], stop: S('RTD – Round Table Deliberation', '39′6″ × 90′8″ · seating 200', [313, 410]) },
  { p: [346.5, 440] }, { p: [368, 440] },
  { p: [368, 475], stop: S('GG Khand · wall W10', '20′ × 40′ · W10: 2 panels, 15′ × 7′, one each side of the door', [402, 475]) },
  { p: [368, 505], stop: S('W8 · RTD wall, south stretch', '54 ft wall · 3 panels, 16′ × 7′', [354, 505]) },
  { p: [368, 420], stop: S('W12 · RTD wall, north stretch', '28.5 ft wall · 2 panels, 12′ × 7′', [354, 402]) },
  { p: [368, 403], stop: S('Sadhuji Khand · wall W11', '20′ × 30′ · W11 runs along both Khands: 4 panels, 10′ × 7′', [402, 403]) },
  { p: [368, 341], stop: S('Sadhviji Khand', '20′ × 30′ · Sadhviji Wada (15′ × 23′) is behind it', [402, 341]) },
  { p: [345, 341] },
  { p: [320, 341], stop: S('Sahebji Room', '39′6″ × 30′5″', [286, 341]) },
  { p: [345, 341] },
  { p: [368, 341], stop: S('W13 · Sahebji Room wall', '30.5 ft wall · 2 panels, 10′ × 7′, one each side of the door', [354, 322]) },
  { p: [368, 280], stop: S('W14 · VIP Lounge wall', '51.5 ft wall · one 15′ × 7′ and two 12′ × 7′ panels', [354, 262]) },
  { p: [368, 267] }, { p: [345, 267] },
  { p: [320, 267], stop: S('VIP Lounge and Dining', '39′6″ × 41′4″ · VIP Washroom adjoining', [286, 267]) },
  { p: [345, 267] }, { p: [368, 267] },
  { p: [368, 153], stop: S('Washroom', '39′6″ × 66′0″', [330, 153]) },
  { p: [373, 86], stop: S('Sadhuji Wada', '16′ × 18′ · Maintenance Room (16′4″ × 48′) beside it', [406, 86]) },
  { p: [373, 235], stop: S('W15 · Service wall', '23 ft wall beside the Maintenance Room · one 20′ × 7′ panel', [406.4, 228]) },
  { p: [398, 257] }, { p: [418, 255] }, { p: [440, 252] },
  { p: [500, 185], stop: S('Open Area – 9,000 sq ft', '95′2″ × 95′4″ · behind the stage wall', [545, 140]) },
  { p: [440, 252] }, { p: [418, 255] }, { p: [398, 257] }, { p: [368, 275] },
  { p: [368, 538] }, { p: [405, 540] }, { p: [411, 582] }, { p: [414, 610] },
  { p: [423, 610], stop: S('Multipurpose Room', '83′ × 25′ · 84 seats and a conference table', [520, 622]) },
  { p: [414, 600] }, { p: [416, 580] }, { p: [440, 577] }, { p: [521.8, 577] },
  { p: [521.8, 455], stop: S('Main Sabha Khand', '95′2″ × 157′4″ · 792 seats', [521.8, 290]) },
  { p: [521.8, 316], stop: S('Stage', '72′ × 18′ platform, 4 ft high', [521.8, 268]) },
  // branded walls on the east side, then out through the gate
  { p: [566, 313], stop: S('W1 · Outside wall, Sabha stretch', '5 panels, 16′ × 10′, with drape bays between · bottom edge 3′', [620, 395]) },
  { p: [609, 314] }, { p: [609, 566] },
  { p: [602, 571], stop: S('W7 · Multipurpose Room wall', '83 ft wall facing the Sabha · 4 panels, 18′ × 8′', [505, 596]) },
  { p: [610, 598] }, { p: [610, 650] },
  { p: [604.5, 672], stop: S('10′ corridor · W1 on the left', 'Outside wall · 11 story panels, 16′ × 8′, one per column bay', [619.5, 745]) },
  { p: [610, 720] }, { p: [610, 790] },
  { p: [615, 808], stop: S('10′ corridor · W2 on the right', 'Exhibition side wall · 9 quote panels, 20′ × 10′', [600, 862]) },
  { p: [610, 830] }, { p: [610, 1040] },
  { p: [604, 1079], stop: S('W5 · Exhibition front (hero wall)', '77 ft wall · 40′ × 12′ hero panel, a 12′ × 12′ panel each side, selfie point', [480, 1060]) },
  { p: [478, 1079] }, { p: [478, 1118] },
  { p: [440, 1160], stop: S('W6 · Entrance wall, outside face', '44′ × 12′ welcome visual beside the gate · end of the tour', [372, 1094]) },
];

// Places list (for the side panel): name, plan point to look at, view distance (m)
export const PLACES = [
  ['Main Entrance', [478, 1085], 26], ['Registration', [321, 1012], 18], ['Introduction Area', [380, 980], 24],
  ['VK Exhibition', [512, 850], 60], ['Central Vistara and Bridge', [480, 885], 24], ['Dhruv Khel', [380, 836], 18],
  ['Nyay Setu', [364, 770], 16], ['Podcast Rooms', [368, 702], 16], ['Multipurpose Room', [514, 622], 30],
  ['Main Sabha Khand', [522, 440], 62], ['Stage', [520, 290], 30], ['RTD – Round Table Deliberation', [313, 466], 34],
  ['GG, Sadhuji and Sadhviji Khands', [402, 414], 34], ['Sahebji Room', [313, 341], 18], ['VIP Lounge and Dining', [313, 267], 20],
  ['Open Area – 9,000 sq ft', [522, 165], 44],
];

// Every area that can be picked on the model: name, size text, plan rectangle, list group
const tidy = (s) => s.replace('|', ' ');
const roomName = (name, i) => (name === 'Maintenance Room' ? `Maintenance Room (${i < 10 ? 'north' : 'south'})` : name === 'Buffer Zone' ? 'Buffer Zone (Introduction exit)' : tidy(name));
export const AREAS = [
  ...ROOMS.map(([name, sub, x0, y0, x1, y1], i) => ({ name: roomName(name, i), sub: tidy(sub), r: [x0, y0, x1, y1], group: 'Rooms and halls', h: name === 'Main Sabha Khand' ? 5.4 : 3.4 })),
  { name: 'Stage', sub: '72′ × 18′ · 4 ft high · LED wall 40′ × 12′', r: [432, 262.1, 609, 303], group: 'Rooms and halls', h: 5.4 },
  { name: 'Inventory Room', sub: 'Between the Podcast Rooms and the Multipurpose Room', r: [389.4, 647.9, 451.1, 690.8], group: 'Rooms and halls', h: 3.4 },
  { name: 'Help Desk', sub: '9′ × 5′ alcove', r: [421.7, 1048.9, 440.2, 1061], group: 'Rooms and halls', h: 3.4 },
  { name: 'VK Exhibition', sub: '7 showcases around the Central Vistara', r: [423.5, 647.9, 599.6, 1059.2], group: 'Exhibition', h: 5.2 },
  ...SHOWCASES.map(([n, b1, b2, f1, f2, pass]) => {
    const xs = [b1[0], b2[0], f1[0], f2[0], pass[0], pass[2]], ys = [b1[1], b2[1], f1[1], f2[1], pass[1], pass[3]];
    return { name: 'Showcase ' + n, sub: '40′ × 10′ showcase · 10′ wide viewing passage', r: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], group: 'Exhibition', h: 5 };
  }),
  { name: 'Central Vistara and Bridge', sub: '31′ × 31′ · ramp, bridge 8 ft up, cave below, steps into Dhruv Khel', r: [384, 838, 546, 914], group: 'Exhibition', h: 5 },
  { name: 'Main Entrance', sub: 'Gate, arch and approach', r: [420, 1084, 537, 1200], group: 'Corridors and open zones', h: 6 },
  { name: 'Entrance corridor (15′)', sub: 'Inside the gate, in front of W4 and W5', r: [272.4, 1059.2, 620.3, 1090.2], group: 'Corridors and open zones', h: 5 },
  { name: 'West corridor (15′)', sub: 'Entrance to Registration and on to the RTD · W3', r: [272.4, 664.7, 302.9, 1059.2], group: 'Corridors and open zones', h: 5 },
  { name: 'East corridor (10′)', sub: 'Between the outside wall W1 and the exhibition wall W2', r: [599.6, 596.2, 620.3, 1059.2], group: 'Corridors and open zones', h: 5 },
  { name: 'Central corridor (15′)', sub: 'Between the RTD block and the Khands', r: [354, 67.2, 382.7, 559.9], group: 'Corridors and open zones', h: 3.4 },
  { name: 'Corridor behind the Sabha seating (15′)', sub: 'In front of the Multipurpose Room wall W7', r: [423.6, 566, 620.3, 596.2], group: 'Corridors and open zones', h: 5 },
  { name: 'Buffer Zone (RTD side)', sub: 'Open zone between the RTD, Podcast Rooms and the Sabha entry', r: [272.4, 559.9, 382.7, 664.7], group: 'Corridors and open zones', h: 3.4 },
];
