// The guided-tour route as a 3D polyline with distances, plus the stops along it.
import * as D from './data.js';
import { rampPoints } from './scene.js';

export function buildTour() {
  const pts = [], stops = [];
  let rampStart = 0;
  D.TOUR.forEach((item) => {
    if (item.ramp) { rampStart = pts.length - 1; rampPoints().forEach((p) => pts.push({ x: p.x, z: p.z, h: p.h })); return; }
    pts.push({ x: D.X(item.p[0]), z: D.Z(item.p[1]), h: item.h || 0 });
    if (item.stop) stops.push(Object.assign({ i: pts.length - 1 }, item.stop));
  });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const length = cum[cum.length - 1];
  stops.forEach((s) => { s.s = cum[s.i]; s.lx = D.X(s.look[0]); s.lz = D.Z(s.look[1]); });
  function at(s) {
    s = Math.min(Math.max(s, 0), length);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < s) i++;
    const a = pts[i - 1], b = pts[i], span = cum[i] - cum[i - 1], t = span > 1e-6 ? (s - cum[i - 1]) / span : 0;
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, h: a.h + (b.h - a.h) * t };
  }
  function nearest(x, z) {
    let best = 0, bd = Infinity;
    for (let s = 0; s <= length; s += 0.75) { const p = at(s), d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = s; } }
    return best;
  }
  const exh = stops.find((s) => s.n === 'VK Exhibition');
  return { pts, cum, length, stops, at, nearest, route: { from: exh.s - 1, to: cum[rampStart], at } };
}
