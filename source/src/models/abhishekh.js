// Abhishekh model: the Freedom Park dome plan, Option 01 (FREEDOM_PARK_DOME_FP_151126).
import * as D from '../data.js';
import { buildVenue } from '../scene.js';
import { BRAND, buildBranding, buildDecor } from '../brand.js';
import { buildTour } from '../path.js';
import chairs from '../../chairs.json';

const { X, Z } = D;
export const TAGS = [
    ['Main Sabha Khand', [521.8, 440], 1], ['VK Exhibition', [513, 800], 1], ['RTD – Round Table Deliberation', [313, 470], 1], ['Multipurpose Room', [514, 622], 1],
    ['Registration', [321, 1012]], ['Introduction Area', [380, 985]], ['Dhruv Khel', [372, 826]], ['Nyay Setu', [364, 770]], ['Stage', [520.5, 280]],
    ['Central Vistara', [510.6, 880]], ['Open Area', [522, 165]], ['VIP Lounge and Dining', [313, 267]], ['Khands', [402.8, 414]], ['Main Entrance', [478.4, 1100]],
  ];

export default {
  id: 'abhishekh', X, Z, TAGS, BRAND, AREAS: D.AREAS,
  start: { x: X(478.4), z: Z(1152), yaw: 0 },
  buildVenue: (ctx) => buildVenue(ctx, chairs),
  buildTour, buildBranding, buildDecor,
  overviewDir: (aspect) => (aspect > 1 ? [0.95, 0.62, 0.42] : [0.3, 0.75, 0.9]),
  clampPick(pt, W, DEP) { if (pt.z < DEP + 0.6) { pt.x = Math.min(Math.max(pt.x, 0.2), W - 0.2); pt.z = Math.min(Math.max(pt.z, 0.2), DEP - 0.2); } },
  drawMini(g, mx, mz, ms) {
    const rect = (x0, y0, x1, y1, c) => { g.fillStyle = c; g.fillRect(mx(X(x0)), mz(Z(y0)), (X(x1) - X(x0)) * ms, (Z(y1) - Z(y0)) * ms); };
    D.ZONES.forEach(([, x0, y0, x1, y1, c]) => rect(x0, y0, x1, y1, c));
    D.ROOMS.forEach(([, , x0, y0, x1, y1, c]) => rect(x0, y0, x1, y1, c));
    const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo'](mx(X(px)), mz(Z(py)))); g.closePath(); g.fill(); };
    D.SHOWCASES.forEach(([, b1, b2, f1, f2]) => poly([b1, b2, f2, f1], '#f6a47c'));
    poly(D.VISTARA_OUT, '#d8c48e'); poly(D.INVENTORY, '#ef5b4c');
    rect(D.STAGE[0], D.STAGE[1], D.STAGE[2], D.STAGE[3], '#e9bd7c');
  },
};
