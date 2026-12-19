// Day runs: a 24-hour day of the VK 5.0 schedule played in 1 min 12 s (at 1×), with every person shown as a figure in the model.
// People are estimates (see schedule.js). Each one gets a plan for the day: when they arrive, where they stay, when they walk
// and by which way, built on the paths of the guided tour plus a few links (back gate, VIP way in by the 8 ft corridor,
// Podcast Rooms, Sahebji Khand, GG Khand, the hall side of the exit corridor for evening audiences).
import { DAYS, ASSUMPTIONS, QUESTIONS, ZONE_NAMES } from './schedule.js';
import { rng, canvasTexture, FONT } from './util.js';

const DAY_SECONDS = 72;                       // 24 hours in 1 min 12 s at 1×
const MIN_PER_SEC = 1440 / DAY_SECONDS;       // 20 minutes of the day per second
const CAT = {
  visitor: { label: 'Visitors and session audiences', color: '#e8590c' },
  scholar: { label: 'Tattva Samvad scholars and hackathon teams', color: '#1971c2' },
  vip: { label: 'Panelists, VIPs and invited guests', color: '#f0b400' },
  monk: { label: 'Sahebji, Sadhu ji and Sadhvi ji', color: '#f8f9fa' },
  staff: { label: 'Staff, volunteers and security', color: '#2f9e44' },
};
const fmt = (m) => { m = Math.max(0, Math.min(1440, m)); let h = Math.floor(m / 60), mm = Math.floor(m % 60); const ap = h >= 12 && h < 24 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(mm).padStart(2, '0')} ${ap}`; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ------------------------------------------------------------------ way-finding graph
function buildGraph(tour) {
  const N = [], E = [];                        // nodes {x,z}; edges {a,b,len,vip}
  const adj = () => { const A = N.map(() => []); E.forEach((e, i) => { A[e.a].push(i); A[e.b].push(i); }); return A; };
  const near = (x, z, r) => { let best = -1, bd = r * r; N.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; best = i; } }); return best; };
  const node = (x, z) => { const i = near(x, z, 0.35); if (i >= 0) return i; N.push({ x, z }); return N.length - 1; };
  const link = (a, b, vip = false) => { if (a === b || E.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a))) return; E.push({ a, b, len: Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z), vip }); };
  // a point of a new link: an existing node, else a point on an existing path (split there), else a new node
  const attach = (x, z) => {
    const i = near(x, z, 0.9); if (i >= 0) return i;
    let best = -1, bd = 1.2, bt = 0;
    E.forEach((e, k) => {
      const A = N[e.a], B = N[e.b], dx = B.x - A.x, dz = B.z - A.z, L2 = dx * dx + dz * dz; if (L2 < 1e-6) return;
      const t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / L2)), d = Math.hypot(A.x + dx * t - x, A.z + dz * t - z);
      if (d < bd && t > 0.02 && t < 0.98) { bd = d; best = k; bt = t; }
    });
    if (best < 0) { N.push({ x, z }); return N.length - 1; }
    const e = E[best], A = N[e.a], B = N[e.b]; N.push({ x: A.x + (B.x - A.x) * bt, z: A.z + (B.z - A.z) * bt }); const m = N.length - 1;
    E.splice(best, 1); link(e.a, m, e.vip); link(m, e.b, e.vip); return m;
  };
  const line = (P, vip = false) => { let prev = -1; P.forEach(([x, z]) => { const k = attach(x, z); if (prev >= 0) link(prev, k, vip); prev = k; }); return prev; };
  // the tour route
  let prev = -1; const tourNode = [];
  tour.pts.forEach((p) => { const k = node(p.x, p.z); tourNode.push(k); if (prev >= 0) link(prev, k); prev = k; });
  const first = tour.pts[0], last = tour.pts[tour.pts.length - 1];
  const K = {};
  K.arrive = line([[-75, 30], [first.x, first.z]]);
  K.arrive = near(-75, 30, 0.5);
  K.gone = line([[last.x, last.z], [-75, 46]]);
  K.crowd = line([[first.x, first.z], [-34, 36]]);
  K.procession = line([[-34, 36], [-115, 36]]);
  K.foodW = line([[-34, 36], [-80, 40]]);
  K.backGate = line([[147.95, 15.2], [151.2, 15.2]]);
  K.foodE = line([[151.2, 15.2], [157, 15.2], [172, 15.2]]);
  line([[1.9, 31.0], [2.0, 40.0]]);                                                         // through the entry hall to the way-out side (evening audiences)
  K.mskSide = line([[2.4, 44.5], [5.0, 48.1], [60, 48.1], [78.4, 47.0], [78.4, 36.5], [81.5, 36.5]]);   // hall side of the exit corridor into the Main Sabha Khand
  K.rtcEast = line([[105.2, 15.1], [105.2, 12.4], [101, 8.0]]);
  K.sahebji = line([[107.15, 15.6], [107.15, 12.4], [110.5, 8.0]]);
  K.pod1 = line([[71.9, 11.6], [71.9, 9.2], [71.9, 6.6], [67.8, 4.4]]);
  K.pod2 = line([[73.3, 11.6], [73.3, 9.2], [73.3, 6.6], [77.2, 4.4]]);
  K.gg = line([[82, 17.85], [83.4, 17.85], [90.5, 18.4]]);
  K.vipIn = line([[2.2, 13.0], [2.2, 2.3], [54.55, 2.3], [54.55, 6.0], [52.3, 8.5], [52.0, 11.1]], true);     // panelists: 8 ft corridor and the emergency entry of the Media Lounge
  const A_ = adj();
  const stopNode = {}; tour.stops.forEach((s) => { stopNode[s.n] = tourNode[s.i]; });
  const cache = new Map();
  function route(a, b, vip) {
    const key = a + ':' + b + ':' + (vip ? 1 : 0); if (cache.has(key)) return cache.get(key);
    const dist = new Float64Array(N.length).fill(Infinity), from = new Int32Array(N.length).fill(-1), done = new Uint8Array(N.length);
    dist[a] = 0;
    for (;;) {
      let u = -1, best = Infinity; for (let i = 0; i < N.length; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0 || u === b) break; done[u] = 1;
      A_[u].forEach((ei) => { const e = E[ei]; if (e.vip && !vip) return; const v = e.a === u ? e.b : e.a, d = dist[u] + e.len; if (d < dist[v]) { dist[v] = d; from[v] = u; } });
    }
    const P = []; for (let v = b; v >= 0; v = from[v]) { P.push([N[v].x, N[v].z]); if (v === a) break; }
    P.reverse(); if (!P.length || (P[0][0] !== N[a].x || P[0][1] !== N[a].z)) P.unshift([N[a].x, N[a].z]);
    cache.set(key, P); return P;
  }
  return { N, E, K, route, stopNode, near: (x, z) => near(x, z, 1e9) };
}

// ------------------------------------------------------------------ the people of one day
function buildDay(d, G, model, tour) {
  const R = rng(1000 + d.n * 77), U = (a, b) => a + (b - a) * R(), pick = (A) => A[Math.floor(R() * A.length)];
  const area = (name) => (model.AREAS.find((a) => a.name === name) || {}).r;
  const inRect = (r, m = 0.6) => [U(r[0] + m, r[2] - m), U(r[1] + m, r[3] - m)];
  const seatsIn = (r) => model.PLAN.seats.filter(([x, z]) => x > r[0] && x < r[2] && z > r[1] && z < r[3]).map(([x, z]) => [x, z]);
  const shuffle = (A) => { for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
  const N = G.N, K = G.K;
  const stops = {}; tour.stops.forEach((s) => { stops[s.n] = s; });
  const stopPt = (n, far = 0.35) => { const s = stops[n]; const t = U(0.12, far); return [s.lx * t + tour.pts[s.i].x * (1 - t) + U(-1.2, 1.2), s.lz * t + tour.pts[s.i].z * (1 - t) + U(-1.2, 1.2)]; };
  const MSK = area('Main Sabha Khand'), RTC = area('Session Hall'), MULTI = area('Multipurpose Room'), SAH = area('Sahebji Khand'), VIPR = area('VIP Lounge and Dining'),
    GG = area('GG Khand'), REG = area('Registration'), INTRO = area('Introduction'), P1 = area('Podcast Room 1'), P2 = area('Podcast Room 2');
  const seatPool = { msk: shuffle(seatsIn(MSK)), rtc: shuffle(seatsIn(RTC)), intro: seatsIn(INTRO) };
  const standMSK = () => (R() < 0.6 ? [U(72.3, 79.2), U(23.5, 46.8)] : [U(80, 104), U(44.2, 47.2)]);
  const zone = {                                             // where a person stands or sits in each venue, and the node they walk to
    rtc: { node: G.stopNode['Session Hall · W7'], pt: (i) => (i < seatPool.rtc.length ? seatPool.rtc[i] : inRect([82.6, 2.4, 96.5, 12.6], 0.3)) },
    rtcTable: { node: K.rtcEast, pt: () => [U(97.6, 103.8), R() < 0.5 ? U(5.9, 6.3) : U(8.6, 9.0)] },
    multi: { node: G.stopNode['Multipurpose Room'], pt: () => inRect([MULTI[0] + 0.4, MULTI[1] + 3, MULTI[2], MULTI[3]], 0.8) },
    sahebji: { node: K.sahebji, pt: () => inRect([SAH[0], 4.2, SAH[2], SAH[3]], 0.8) },
    podcast: { node: K.pod1, pt: () => inRect([P1[0], P1[1], P1[2], P1[3]], 0.8) },
    podcast2: { node: K.pod2, pt: () => inRect([P2[0], P2[1], P2[2], P2[3]], 0.8) },
    msk: { node: G.stopNode['Main Sabha Khand'], pt: (i) => (i < seatPool.msk.length ? seatPool.msk[i] : standMSK()) },
    mskStage: { node: G.stopNode['Main Sabha Khand'], pt: () => [U(107.6, 112.9), U(31, 46)] },
    gg: { node: K.gg, pt: () => inRect(GG, 0.5) },
    vip: { node: G.stopNode['VIP Lounge and Dining · W8, W9'], pt: () => inRect([VIPR[0] + 0.6, VIPR[1], VIPR[2] - 3.6, VIPR[3]], 0.8) },
    outside: { node: K.crowd, pt: () => { const a = U(0, Math.PI * 2), r = 14 * Math.sqrt(R()); return [-36 + r * Math.cos(a) * 0.8, 36 + r * Math.sin(a)]; } },
    reg: { node: G.stopNode['Registration'], pt: () => inRect([REG[0] + 0.3, REG[1] + 4, REG[2], REG[3] - 3], 0.6) },
  };
  const meals = d.events.filter((e) => e.meal && !e.before && e.s > 9 * 60 + 30);
  const people = [];
  // a person's day as a list of segments: walk (along a path), stay (at a point), away (off the model: food, gone)
  function person(cat, t0, startNode) {
    const p = { cat, segs: [], t: t0, node: startNode, pt: [N[startNode].x, N[startNode].z], speed: U(68, 82), vip: cat === 'vip' || cat === 'monk' };
    people.push(p); return p;
  }
  const walk = (p, toNode, toPt, slow = 1) => {
    const P = [p.pt.slice(), ...G.route(p.node, toNode, p.vip)];
    if (toPt) P.push(toPt);
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const dur = cum[cum.length - 1] / (p.speed * slow);
    if (dur > 0.01) p.segs.push({ k: 'w', t0: p.t, t1: p.t + dur, P, cum });
    p.t += dur; p.node = toNode; p.pt = toPt ? toPt.slice() : [N[toNode].x, N[toNode].z];
  };
  const stay = (p, until, pt) => { if (pt) p.pt = pt.slice(); if (until > p.t) p.segs.push({ k: 's', t0: p.t, t1: until, x: p.pt[0], z: p.pt[1] }); p.t = Math.max(p.t, until); };
  const away = (p, until, tag) => { if (until > p.t) p.segs.push({ k: 'a', t0: p.t, t1: until, tag }); p.t = Math.max(p.t, until); };
  const goTo = (p, z, i, until) => { const Z = zone[z]; const pt = Z.pt(i); walk(p, Z.node, pt); if (until != null) stay(p, until, pt); };
  const leave = (p) => { walk(p, K.gone); away(p, 1441, 'gone'); };
  const eaten = new Set();
  // meal by the back gate: out to Terapanthi Bhavan and back in the same way
  const mealTrip = (p, prob = 0.66) => {
    const m = meals.find((e) => p.t >= e.s - 5 && p.t < e.e - 25 && !eaten.has(p.id + ':' + e.s)); if (!m) return false;
    eaten.add(p.id + ':' + m.s); if (R() > prob) return false;
    walk(p, K.foodE); away(p, Math.min(m.e + U(-5, 10), p.t + U(35, 60)), 'food'); walk(p, K.backGate); return true;
  };
  const arrivalCurve = [[9, 0.5], [10, 0.9], [11, 1.1], [12, 0.6], [13, 0.5], [14, 0.8], [15, 1.0], [16, 1.1], [17, 1.0], [18, 0.9], [19, 0.6], [20, 0.15]];
  const totalW = arrivalCurve.reduce((s, c) => s + c[1], 0);
  const arrivalTime = () => { let r = R() * totalW; for (const [h, w] of arrivalCurve) { if (r < w) return h * 60 + (r / w) * 60; r -= w; } return 20 * 60; };
  // registration queue: count the arrivals per 10 minutes first
  const regLoad = new Float32Array(150);
  const regWait = (t) => 2.5 + 9 * Math.min(1, (regLoad[Math.floor(t / 10)] || 0) / 220);
  const ROUTE = [
    ['Introduction', 8, 14, 1, 'intro'], ['VK Exhibition', 1, 3, 1], [ '__domains' ], ['Central Vistara', 3, 6, 0.9], ['Dhruv Khel', 5, 10, 0.95], ['Nyay Setu', 6, 10, 0.95],
    ['Media Lounge · W11', 2, 4, 0.45], ['Podcast Rooms · W12', 1, 2, 0.35], ['Washroom and Maintenance Room', 4, 7, 0.3], ['Sadhvi ji and Sadhu ji Khands', 2, 4, 0.5],
    ['GG Khand · W10', 5, 9, 0.85, 'gg'], ['Main Sabha Khand', 4, 10, 0.8, 'msk'], ['Tunnel', 1, 2, 1], ['Mountain Area', 1, 2, 1, 'mountain'],
  ];
  const DOMAINS = Object.values(model.DOMAIN);
  // Legal Domain: in at the east door, through the rooms of the 40 x 20 ft plan, out at the west door
  const LG = model.LEGAL, LR = model.PLAN.showcases[4];
  function legalWalk(p) {
    const pts = LG.route.map(([a, b]) => [LG.fx(a, LR), LG.fz(b, LR)]);
    walk(p, G.near(LR[2] + 1.2, pts[0][1]), [LR[2] + 1.2, pts[0][1]]);
    pts.forEach((q, i) => {
      const prev = p.pt, dur = Math.hypot(q[0] - prev[0], q[1] - prev[1]) / p.speed;
      p.segs.push({ k: 'w', t0: p.t, t1: p.t + dur, P: [prev.slice(), q], cum: [0, Math.hypot(q[0] - prev[0], q[1] - prev[1])] }); p.t += dur; p.pt = q.slice();
      if (LG.stays[i]) stay(p, p.t + U(LG.stays[i][0], LG.stays[i][1]));
    });
    const out = [LR[0] - 1.2, p.pt[1]], dd = Math.hypot(out[0] - p.pt[0], out[1] - p.pt[1]) / p.speed;
    p.segs.push({ k: 'w', t0: p.t, t1: p.t + dd, P: [p.pt.slice(), out], cum: [0, dd * p.speed] }); p.t += dd; p.pt = out; p.node = G.near(out[0], out[1]);
  }
  function visitorRoute(p, from = 0) {
    for (let k = from; k < ROUTE.length; k++) {
      if (p.t > 21 * 60 + 15) break;
      mealTrip(p);
      const [n, a, b, prob, kind] = ROUTE[k];
      if (n === '__domains') { DOMAINS.forEach((dn) => { if (R() < 0.92) { if (dn === model.DOMAIN[4]) legalWalk(p); else { walk(p, G.stopNode[dn], stopPt(dn, 0.55)); stay(p, p.t + U(4, 9)); } } mealTrip(p); }); continue; }
      if (R() > prob) continue;
      if (kind === 'intro') { const s = seatPool.intro; walk(p, G.stopNode[n], s.length ? pick(s) : stopPt(n)); stay(p, p.t + U(a, b)); continue; }
      if (kind === 'msk') { const busy = d.events.find((e) => e.zone === 'msk' && p.t > e.s - 30 && p.t < e.e); walk(p, G.stopNode[n], busy ? standMSK() : pick(seatPool.msk)); stay(p, p.t + U(a, b) * (busy ? 1.5 : 1)); continue; }
      if (kind === 'mountain') { walk(p, G.stopNode[n], stopPt(n, 0.2)); const s = stops[n]; const loop = tour.pts.slice(s.i, s.i + 8).map((q) => [q.x + U(-2, 2), q.z + U(-2, 2)]); loop.forEach((q) => walk(p, G.near(q[0], q[1]), q, 0.45)); continue; }
      walk(p, G.stopNode[n], stopPt(n)); stay(p, p.t + U(a, b));
    }
    leave(p);
  }
  function arriveAndRegister(p, quick = false) {
    walk(p, zone.reg.node, zone.reg.pt()); stay(p, p.t + (quick ? U(1.5, 4) : regWait(p.t)));
  }
  let id = 0; const mk = (cat, t0, node) => { const p = person(cat, t0, node); p.id = id++; return p; };

  // --- walk-in visitors
  const arrivals = []; const navPre = d.n > 1 ? (((d.events.find((e) => e.name === 'Navkarsi')) || {}).expect || 0) : 0;
  for (let i = 0; i < d.visitors - navPre; i++) arrivals.push(arrivalTime());
  arrivals.forEach((t) => { regLoad[Math.floor(t / 10)]++; });
  arrivals.forEach((t) => { const p = mk('visitor', t, K.arrive); arriveAndRegister(p); visitorRoute(p); });

  // --- Day 1: Vargoda walks to Freedom Park (7 to 8), the Inauguration is in the Main Sabha Khand (8 to 9), then Navkarsi at Terapanthi Bhavan
  const varg = d.events.find((e) => e.name === 'Vargoda'), inau = d.events.find((e) => e.name === 'Inauguration');
  if (inau) {
    for (let i = 0; i < inau.expect; i++) {
      const inProc = i < (varg ? varg.expect : 0), sch = i < 120, cat = sch ? 'scholar' : 'visitor';
      let p;
      if (inProc) {                                           // the procession gathers in the road, then everyone goes in
        p = mk(cat, varg.s + U(0, 25), K.procession); p.speed = U(22, 30);
        goTo(p, 'outside'); stay(p, varg.e - U(3, 12)); p.speed = U(68, 82); walk(p, K.arrive);
      } else p = mk(cat, U(inau.s - 25, inau.s + 5), K.arrive);
      arriveAndRegister(p, true); p.inDome = true;
      goTo(p, 'msk', i, inau.e + U(0, 6));
      const navk = R() < 0.7 || sch;
      if (navk) { walk(p, K.foodE); away(p, U(9 * 60 + 35, 10 * 60 + 10), 'food'); walk(p, K.backGate); }
      if (sch) { p.sch = true; continue; }
      if (R() < 0.15) { if (!navk) walk(p, K.foodE); away(p, 1441, 'gone'); continue; }
      visitorRoute(p, 0);
    }
  }
  // --- Navkarsi on the other days (8:30 to 9:30): people go to Terapanthi Bhavan from the road, before the dome opens, and come in after
  const navkE = d.events.find((e) => e.name === 'Navkarsi');
  const navN = d.n > 1 && navkE ? navkE.expect : 0;
  for (let i = 0; i < navN; i++) {
    const p = mk('visitor', navkE.s - U(10, 35), K.crowd); walk(p, K.foodW); away(p, U(navkE.s + 25, navkE.e + 10), 'food');
    walk(p, K.arrive); arriveAndRegister(p); visitorRoute(p);
  }

  // --- session audiences (public), panelists and Sahebji's group
  const sahebjiBusy = [];
  d.events.forEach((e) => {
    if (e.open || e.meal || e.zone === 'outside' || e.zone === 'food') return;
    const scholarsHere = e.track === 'TS' && d.n <= 2 && !e.drama;
    const nAud = e.inau ? 0 : Math.max(0, (e.expect || 0) - (e.panel || 0) - (scholarsHere ? 120 : 0));
    const audZone = e.zone === 'rtc' ? 'rtc' : e.zone;
    for (let i = 0; i < nAud; i++) {
      const cat = e.pub ? (e.name.startsWith('Hackathon') ? 'scholar' : 'visitor') : 'vip';
      const p = mk(cat, e.s - U(e.drama || e.closing ? 25 : 15, e.drama || e.closing ? 55 : 40), K.arrive);
      if (e.drama || e.closing) { walk(p, K.mskSide); } else arriveAndRegister(p, true);
      const z = audZone;
      goTo(p, z, i, e.e + U(0, 8));
      if (e.closing && R() < 0.5) { const ch = meals.find((m) => m.s >= e.e); walk(p, K.foodE); away(p, ch ? ch.e : p.t + 45, 'food'); away(p, 1441, 'gone'); continue; }
      if (R() < (e.drama || e.closing ? 0.12 : 0.4) && p.t < 20 * 60 + 30) { mealTrip(p, 0.5); visitorRoute(p, 1); } else { mealTrip(p, 0.4); if (e.drama || e.closing) { walk(p, K.mskSide); walk(p, G.near(2.0, 40)); } leave(p); }
    }
    for (let i = 0; i < (e.panel || 0); i++) {
      const p = mk('vip', e.s - U(45, 65), K.arrive);
      walk(p, zone.reg.node, [U(7.5, 9.5), U(19.6, 21.5)]); stay(p, p.t + U(1, 3));        // VIP desk
      goTo(p, 'vip', 0, e.s - U(6, 12));
      const z = e.zone === 'rtc' ? 'rtcTable' : e.zone === 'msk' ? 'mskStage' : e.zone;
      goTo(p, z, 0, e.e + U(0, 10));
      const m = meals.find((x) => x.s >= e.e - 10 && x.s < e.e + 70);
      goTo(p, 'vip', 0, m ? m.e - U(0, 10) : p.t + U(15, 40));
      leave(p);
    }
    if (e.star && e.zone !== 'sahebji') sahebjiBusy.push(e);
  });

  // --- Tattva Samvad scholars (Days 1 and 2)
  if (d.n <= 2) {
    const S = people.filter((p) => p.sch);
    for (let i = S.length; i < 120; i++) { const p = mk('scholar', U(9 * 60 + 30, 9 * 60 + 50), K.arrive); p.sch = true; S.push(p); }
    const ts = d.events.filter((e) => e.track === 'TS' && !e.drama && !e.open && e.zone !== 'outside' && e.zone !== 'food');
    S.forEach((p, i) => {
      if (!p.inDome) arriveAndRegister(p, true);
      ts.forEach((e) => {
        if (p.t < e.s - 20) { walk(p, G.stopNode['VK Exhibition'], stopPt('VK Exhibition', 0.8)); stay(p, e.s - U(15, 25)); }
        mealTrip(p, 0.95);
        if (e.zone === 'gg') {                              // two batches through the GG Khand
          const first = i % 2 === 0, mid = (e.s + e.e) / 2;
          if (first) { goTo(p, 'gg', 0, mid); walk(p, G.stopNode['VK Exhibition'], stopPt('VK Exhibition', 0.8)); stay(p, e.e - 5); }
          else { walk(p, G.stopNode['Nyay Setu'], stopPt('Nyay Setu')); stay(p, mid); goTo(p, 'gg', 0, e.e); }
          return;
        }
        const z = e.zone === 'rtc' && e.venue.includes('Multipurpose') && i % 5 < 2 ? 'multi' : e.zone;
        goTo(p, z, 30 + i, e.e + U(0, 6));
      });
      mealTrip(p, 0.95);
      if (R() < 0.4 && p.t < 19 * 60) visitorRoute(p, 2); else leave(p);
    });
  }

  // --- Sahebji, Sadhu ji and Sadhvi ji: in their Khands through the day, Sahebji's group to the ★ sessions
  const SK = area('Sadhu ji Khand'), VK_ = area('Sadhvi ji Khand');
  for (let i = 0; i < 25; i++) {
    const sadhu = i < 10, r = sadhu ? SK : VK_, pt = inRect(r, 0.6);
    const p = mk('monk', 7 * 60 + U(0, 30), K.arrive);
    walk(p, G.near(pt[0], pt[1] - 3), pt);
    if (sadhu && i < 7) {                                     // Sahebji and his group
      sahebjiBusy.sort((a, b) => a.s - b.s).forEach((e) => {
        stay(p, e.s - U(12, 18)); const z = e.zone === 'rtc' ? 'rtcTable' : e.zone === 'msk' ? 'mskStage' : e.zone;
        goTo(p, z, 0, e.e + U(0, 5)); walk(p, G.near(pt[0], pt[1] - 3), pt);
      });
      const cd = d.events.filter((e) => e.zone === 'sahebji');
      cd.forEach((e) => { stay(p, e.s - 10); goTo(p, 'sahebji', 0, e.e + 5); walk(p, G.near(pt[0], pt[1] - 3), pt); });
    }
    stay(p, 20 * 60 + 30 + U(0, 40)); leave(p);
  }

  // --- staff and volunteers at their posts, meals in two shifts by the back gate; security at night
  const posts = [['Registration', 12], ['Introduction', 3], ['VK Exhibition', 4], ...DOMAINS.map((n) => [n, 2]), ['Central Vistara', 2], ['Dhruv Khel', 3], ['Nyay Setu', 3],
    ['Media Lounge · W11', 3], ['Podcast Rooms · W12', 2], ['Session Hall · W7', 6], ['Sahebji Khand', 2], ['VIP Lounge and Dining · W8, W9', 8], ['Washroom and Maintenance Room', 3],
    ['Back gate · end of the corridor', 3], ['Multipurpose Room', 3], ['Sadhvi ji and Sadhu ji Khands', 2], ['GG Khand · W10', 3], ['Main Sabha Khand', 10], ['Tunnel', 2],
    ['Mountain Area', 5], ['Exit corridor · W1 begins', 3], ['Main Entry · VK banner selfie booth · W6', 6], ['Entry approach · W5 and W13', 4], ['Panellists and schedule wall · W4', 2], ['Best wishes and Feedback wall · W2', 2]];
  const lunch = meals[0], chou = meals[1];
  posts.forEach(([n, c]) => {
    if (!stops[n]) return;
    for (let i = 0; i < c; i++) {
      const p = mk('staff', (d.n === 1 ? 6 * 60 + 30 : 7 * 60) + U(-10, 20), K.arrive);
      const pt = stopPt(n, 0.5); walk(p, G.stopNode[n], pt);
      [lunch, chou].forEach((m, j) => {
        if (!m) return; const shift = (i + j) % 2 === 0, go = shift ? m.s + U(0, 10) : m.s + (m.e - m.s) / 2 + U(0, 10);
        stay(p, go); walk(p, K.foodE); away(p, p.t + U(28, 38), 'food'); walk(p, K.backGate); walk(p, G.stopNode[n], pt);
      });
      stay(p, 21 * 60 + 45 + U(0, 10)); leave(p);
    }
  });
  const guard = [['Main Entry · VK banner selfie booth · W6', 3], ['Back gate · end of the corridor', 2], ['Exit corridor · W1 begins', 2], ['VK Exhibition', 2], ['Main Sabha Khand', 1]];
  guard.forEach(([n, c]) => { for (let i = 0; i < c; i++) {
    const a = mk('staff', 0, G.stopNode[n]); const pt = stopPt(n, 0.4); a.pt = pt; stay(a, 7 * 60 + U(0, 15)); leave(a);
    const b = mk('staff', 21 * 60 + 40 + U(0, 15), K.arrive); walk(b, G.stopNode[n], stopPt(n, 0.4)); stay(b, 1441);
  } });

  people.forEach((p) => { p.segs.sort((a, b) => a.t0 - b.t0); p.cur = 0; });
  return people;
}

// ------------------------------------------------------------------ viewer part
export function createSim({ THREE, scene, model, tour, $, markDirty, showArea, setClean }) {
  const G = buildGraph(tour);
  const geo = new THREE.CylinderGeometry(0.2, 0.25, 1.5, 7); geo.translate(0, 0.75, 0);
  const head = new THREE.SphereGeometry(0.17, 8, 6); head.translate(0, 1.68, 0);
  const merged = mergeGeos(THREE, geo, head);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  mat.userData.linear = true;
  let mesh = null, people = [], dayIx = 0, t = 0, playing = false, speed = 1, lastCount = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), col = new THREE.Color();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), UP = new THREE.Vector3(0, 1, 0);
  const areas = model.AREAS;
  const R_ = (n) => (areas.find((a) => a.name === n) || {}).r;
  const GROUPS = [
    ['Registration', [R_('Registration')]], ['Introduction', [R_('Introduction')]], ['VK Exhibition and Central Vistara', [R_('VK Exhibition'), R_('Central Vistara')]],
    ['Dhruv Khel', [R_('Dhruv Khel')]], ['Nyay Setu and Media Lounge', [R_('Nyay Setu'), R_('Media Lounge'), [53.06, 10.38, 60.2, 17.8]]], ['Podcast Room 1', [R_('Podcast Room 1')]], ['Podcast Room 2', [R_('Podcast Room 2')]],
    ['Session Hall (RTC)', [R_('Session Hall')], 102], ['Sahebji Khand', [R_('Sahebji Khand')]], ['VIP Lounge and Dining', [R_('VIP Lounge and Dining')]],
    ['Khands (GG, Sadhvi ji, Sadhu ji)', [R_('GG Khand'), R_('Sadhvi ji Khand'), R_('Sadhu ji Khand'), R_('Sadhvi ji wada'), R_('Sadhu ji wada')]],
    ['Main Sabha Khand', [[69.2, 22.5, 113.31, 47.6]], 864], ['Tunnel and Mountain Area', [R_('Tunnel'), [113.31, 22.44, 143.79, 51.9]]], ['Multipurpose Room', [R_('Multipurpose Room')]],
    ['Washroom', [R_('Washroom')]],
  ].map(([n, rs, cap]) => ({ n, rs: rs.filter(Boolean), cap }));
  const counts = {};

  function setDay(i) {
    dayIx = i; people = buildDay(DAYS[i], G, model, tour); slots = slotsOf(i); slotIx = 0;
    if (!mesh || mesh.count < people.length) {
      if (mesh) { scene.remove(mesh); mesh.dispose && mesh.dispose(); }
      mesh = new THREE.InstancedMesh(merged, mat, Math.max(people.length, 4000) + 200);
      mesh.frustumCulled = false; mesh.castShadow = false; scene.add(mesh);
    }
    for (let k = 0; k < mesh.count; k++) mesh.setMatrixAt(k, hidden);
    people.forEach((p, k) => { col.set(CAT[p.cat].color).convertSRGBToLinear(); mesh.setColorAt(k, col); });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.visible = true; seek(t);
  }
  function seek(nt) { t = Math.max(0, Math.min(1440, nt)); people.forEach((p) => { p.cur = 0; }); update(true); }
  function update(force) {
    if (!mesh) return;
    Object.keys(counts).forEach((k) => { counts[k] = 0; });
    let inside = 0, outside = 0, food = 0, moving = 0; const byCat = {};
    people.forEach((p, k) => {
      const S = p.segs; let i = p.cur;
      while (i < S.length - 1 && S[i].t1 <= t) i++;
      while (i > 0 && S[i].t0 > t) i--;
      p.cur = i; const s = S[i];
      if (!s || t < s.t0 || (t >= s.t1 && i === S.length - 1) || s.k === 'a') { mesh.setMatrixAt(k, hidden); if (s && s.k === 'a' && t >= s.t0 && t < s.t1 && s.tag === 'food') food++; return; }
      let x, z, yaw = 0;
      if (s.k === 's') { x = s.x; z = s.z; yaw = k; }
      else {
        const L = s.cum[s.cum.length - 1] * Math.min(1, (t - s.t0) / Math.max(1e-6, s.t1 - s.t0)); let j = 1; while (j < s.cum.length - 1 && s.cum[j] < L) j++;
        const a = s.P[j - 1], b = s.P[j], span = s.cum[j] - s.cum[j - 1], u = span > 1e-6 ? (L - s.cum[j - 1]) / span : 0;
        const side = ((k * 0.618) % 1 - 0.5) * 1.1, dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        x = a[0] + dx * u - (dz / dl) * side; z = a[1] + dz * u + (dx / dl) * side; yaw = Math.atan2(dx, dz); moving++;
      }
      pos.set(x, 0, z); q.setFromAxisAngle(UP, yaw); sc.set(1, 1, 1); m4.compose(pos, q, sc); mesh.setMatrixAt(k, m4);
      byCat[p.cat] = (byCat[p.cat] || 0) + 1;
      if (x < 0.4 || z > 52 || x > 151.6) { outside++; return; }
      inside++;
      for (const g of GROUPS) { if (g.rs.some((r) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3])) { counts[g.n] = (counts[g.n] || 0) + 1; return; } }
      counts.__corr = (counts.__corr || 0) + 1;
    });
    mesh.instanceMatrix.needsUpdate = true;
    lastCount = { inside, outside, food, moving, byCat };
    markDirty(); paintHud(force); paintKeys(force);
  }

  // ---- heads-up panel while a day plays
  let hudT = 0;
  function nowEvents() { return DAYS[dayIx].events.filter((e) => t >= e.s && t < e.e && !e.open); }
  function paintHud(force) {
    const now = performance.now(); if (!force && now - hudT < 200) return; hudT = now;
    const c = lastCount, d = DAYS[dayIx];
    $('sim-day').textContent = `Day ${d.n} · ${d.short}`; $('sim-clock').textContent = fmt(t); $('simclock-mini').textContent = `Day ${d.n} · ${fmt(t)} · ${c.inside.toLocaleString('en-IN')} inside`;
    $('sim-inside').textContent = c.inside.toLocaleString('en-IN'); $('sim-outside').textContent = c.outside.toLocaleString('en-IN'); $('sim-food').textContent = c.food.toLocaleString('en-IN');
    const ev = nowEvents(); const open = t >= 9 * 60 && t < 21 * 60;
    $('sim-now').innerHTML = (open ? '<span class="sim-open">Exhibition open</span>' : '<span class="sim-closed">Exhibition closed</span>') + ev.map((e) => `<span>${e.star ? '★ ' : ''}${esc(e.name)}</span>`).join('');
    const rows = GROUPS.map((g) => [g.n, counts[g.n] || 0, g.cap]).concat([['Corridors and walking', counts.__corr || 0]]).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]);
    const top = Math.max(1, ...rows.map((r) => r[1]));
    $('sim-zones').innerHTML = rows.map(([n, v, cap]) => `<li><span>${esc(n)}</span><i style="width:${Math.round((v / top) * 100)}%" class="${cap && v > cap ? 'over' : ''}"></i><b>${v.toLocaleString('en-IN')}${cap ? `<small> / ${cap} chairs</small>` : ''}</b></li>`).join('') || '<li class="sim-empty">Nobody inside</li>';
    $('sim-scrub').value = String(Math.round(t));
    $('sim-play').textContent = playing ? 'Pause' : t >= 1440 ? 'Restart' : 'Play';
  }

  function step(dt) {
    if (!playing || !mesh) return;
    if (target != null) { t += dt * rate; if (t >= target) { t = target; target = null; playing = false; } }
    else t += dt * MIN_PER_SEC * speed;
    if (t >= 1440) { t = 1440; playing = false; }
    update();
  }
  function open(i, startAt, keys) {
    document.body.dataset.sim = '1'; $('simhud').hidden = false;
    if (i !== dayIx || !people.length) { t = startAt != null ? startAt : 0; setDay(i); } else if (startAt != null) seek(startAt);
    target = null; overlay.visible = true; playing = !keys; paintHud(true); paintKeys(true);
    if (keys) goSlot(0);
    document.querySelectorAll('[data-simday]').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.simday === i)));
  }
  function close() { playing = false; target = null; document.body.dataset.sim = ''; $('simhud').hidden = true; if (mesh) mesh.visible = false; overlay.visible = false; markDirty(); }


  // ---- key times: the day cut at every start and end (and 30 minutes before public sessions); each step colours the areas in use
  let target = null, rate = 0;
  const COL = { vk: '#3b5bdb', ts: '#7048e8', closed: '#c2255c', msk: '#e8590c', podcast: '#0ca678', meal: '#0b7285', outside: '#f59f00', exhibition: '#82c91e', vip: '#f2b705' };
  const KIND = { vk: 'VK session', ts: 'Tattva Samvad', closed: 'Closed door · invited', msk: 'Main Sabha Khand event', podcast: 'Podcast', meal: 'Meal by the back gate', outside: 'Outside the dome', exhibition: 'Exhibition open', vip: 'Panelists in the VIP Lounge' };
  const kindOf = (e) => (e.zone === 'outside' ? 'outside' : e.meal ? 'meal' : e.zone.startsWith('podcast') ? 'podcast' : !e.pub ? 'closed' : e.zone === 'msk' ? 'msk' : e.track === 'TS' ? 'ts' : 'vk');
  const ZR = {
    rtc: [R_('Session Hall')], multi: [R_('Multipurpose Room')], sahebji: [R_('Sahebji Khand')], podcast: [R_('Podcast Room 1')], podcast2: [R_('Podcast Room 2')],
    msk: [[69.2, 22.5, 107.2, 47.5], [107.21, 29.22, 113.31, 47.51]], gg: [R_('GG Khand')], exhibition: [R_('VK Exhibition')], vip: [R_('VIP Lounge and Dining')],
    food: [[118.5, 13.4, 151.4, 16.8], [146.9, 12.6, 151.4, 17.9]], outside: 'circle',
  };
  const ZAT = { rtc: [89, 7.4], multi: [147.6, 37], sahebji: [110.7, 8], podcast: [R_('Podcast Room 1')[0] + 4, 4.3], podcast2: [R_('Podcast Room 2')[0] + 4, 4.3], msk: [90, 36], gg: [91, 19.6], exhibition: [40, 35], vip: [121.5, 7.4], food: [138, 15.1], outside: [-36, 36] };
  const ZCOUNT = { rtc: 'Session Hall (RTC)', multi: 'Multipurpose Room', sahebji: 'Sahebji Khand', podcast: 'Podcast Room 1', podcast2: 'Podcast Room 2', msk: 'Main Sabha Khand', gg: 'Khands (GG, Sadhvi ji, Sadhu ji)', exhibition: 'VK Exhibition and Central Vistara', vip: 'VIP Lounge and Dining' };
  const ZCAP = { rtc: 102, msk: 864 };
  const overlay = new THREE.Group(); overlay.visible = false; scene.add(overlay);
  const fills = {}, labels = {};
  Object.entries(ZR).forEach(([z, rs]) => {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }); m.userData.linear = true;
    const g = new THREE.Group();
    if (rs === 'circle') { const c = new THREE.Mesh(new THREE.CircleGeometry(15.5, 48), m); c.rotation.x = -Math.PI / 2; c.position.set(-36, 0.08, 36); g.add(c); }
    else rs.filter(Boolean).forEach((r) => { const q_ = new THREE.Mesh(new THREE.PlaneGeometry(r[2] - r[0], r[3] - r[1]), m); q_.rotation.x = -Math.PI / 2; q_.position.set((r[0] + r[2]) / 2, 0.07, (r[1] + r[3]) / 2); g.add(q_); });
    g.renderOrder = 3; g.visible = false; overlay.add(g); fills[z] = { g, m };
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, sizeAttenuation: false, transparent: true })); sp.renderOrder = 8; sp.visible = false;
    sp.position.set(ZAT[z][0], 9.5, ZAT[z][1]); overlay.add(sp); labels[z] = { sp, text: '' };
  });
  function labelTex(lines, color) {
    return canvasTexture(560, 40 + lines.length * 46, (g, w, h) => {
      g.fillStyle = 'rgba(255,255,255,0.96)'; g.strokeStyle = color; g.lineWidth = 8;
      const r = 22; g.beginPath(); g.moveTo(r, 4); g.arcTo(w - 4, 4, w - 4, h - 4, r); g.arcTo(w - 4, h - 4, 4, h - 4, r); g.arcTo(4, h - 4, 4, 4, r); g.arcTo(4, 4, w - 4, 4, r); g.fill(); g.stroke();
      g.fillStyle = color; g.fillRect(4, 4, 18, h - 8);
      lines.forEach((ln, i) => { g.fillStyle = i === 0 ? '#1d1b4b' : '#4a4d68'; g.font = `${i === 0 ? 700 : 500} ${i === 0 ? 34 : 29}px ${FONT}`; g.fillText(ln, 38, 52 + i * 46, w - 56); });
    });
  }
  function slotsOf(i) {
    const ev = DAYS[i].events, B = new Set();
    ev.forEach((e) => { B.add(e.s); B.add(e.e); if (!e.open && (e.pub || e.panel)) B.add(Math.max(0, e.s - 30)); if (!e.open && !e.meal) B.add(Math.min(1440, e.e + 30)); });
    const b = [...B].sort((x, y) => x - y); b.unshift(Math.max(0, b[0] - 30));
    const S = [];
    for (let k = 0; k < b.length - 1; k++) { if (b[k + 1] - b[k] < 10 && S.length) { S[S.length - 1].t1 = b[k + 1]; continue; } S.push({ t0: b[k], t1: b[k + 1] }); }
    return S.map((sl) => Object.assign(sl, state(i, sl.t0, sl.t1)));
  }
  // what goes on in [t0, t1): events in progress, events people are arriving for, events people are leaving
  function state(i, t0, t1) {
    const ev = DAYS[i].events, on = [], arr = [], lv = [];
    ev.forEach((e) => {
      if (e.open) return;
      if (e.s < t1 && e.e > t0) on.push(e);
      else if (e.s >= t1 && e.s - t1 < 30 && (e.pub || e.panel)) arr.push(e);
      else if (e.e <= t0 && t0 - e.e < 30 && !e.meal) lv.push(e);
    });
    const open = ev.some((e) => e.open && e.s < t1 && e.e > t0);
    const name = (A) => A.map((e) => (e.star ? '★ ' : '') + e.name).join(' · ');
    const title = on.length ? name(on) : arr.length ? 'Before ' + name(arr) : lv.length ? 'After ' + name(lv) : open ? 'Exhibition open' : 'Dome closed';
    return { on, arr, lv, open, title };
  }
  let slots = [], slotIx = -1;
  const slotAt = (tt) => { for (let k = slots.length - 1; k >= 0; k--) if (tt >= slots[k].t0 - 0.01) return k; return 0; };
  const zoneOf = (e) => (e.meal ? 'food' : e.zone);
  let keysT = 0;
  function paintKeys(force) {
    if (!overlay.visible || !slots.length) return;
    const now = performance.now(); if (!force && now - keysT < 300) return; keysT = now;
    const cs = slots[slotIx]; const k = cs && t >= cs.t0 - 0.01 && t <= cs.t1 + 0.01 ? slotIx : slotAt(t), sl = slots[k], st = state(dayIx, Math.max(t, sl.t0), Math.max(t, sl.t0) + 0.5);
    const c = lastCount, zc = (z) => (z === 'outside' ? c.outside : z === 'food' ? c.food : counts[ZCOUNT[z]] || 0);
    const use = {};                                                   // zone -> { kind, phase, events }
    const put = (z, kind, phase, e) => { const u = use[z] || (use[z] = { kind, phase, ev: [] }); if (phase === 'In session' && u.phase !== 'In session') { u.kind = kind; u.phase = phase; } if (!u.ev.includes(e)) u.ev.push(e); };
    st.on.forEach((e) => put(zoneOf(e), kindOf(e), 'In session', e));
    sl.arr.forEach((e) => { if (t < e.s) put(zoneOf(e), kindOf(e), 'Arriving', e); });
    sl.lv.forEach((e) => { if (t < e.e + 30) put(zoneOf(e), kindOf(e), 'Leaving', e); });
    [...st.on, ...sl.arr].forEach((e) => { if (e.panel && t < e.s && t > e.s - 70) put('vip', 'vip', 'Panelists waiting', e); });
    if (st.open && !use.exhibition) use.exhibition = { kind: 'exhibition', phase: 'Open', ev: [] };
    Object.keys(fills).forEach((z) => {
      const u = use[z], f = fills[z], L = labels[z];
      f.g.visible = !!u; L.sp.visible = !!u; if (!u) { L.text = ''; return; }
      f.m.color.set(COL[u.kind]); f.m.opacity = u.kind === 'exhibition' ? 0.16 : u.phase === 'In session' ? 0.42 : 0.2;
      const n = u.kind === 'meal' ? c.food : zc(z), cap = ZCAP[z];
      const head = u.ev.length ? u.ev.map((e) => (e.star ? '★ ' : '') + e.name).join(' · ') : KIND[u.kind];
      const when = u.ev.length ? u.ev.map((e) => fmt(e.s) + ' – ' + fmt(e.e)).filter((x, i, A) => A.indexOf(x) === i).join(', ') : '9:00 AM – 9:00 PM';
      const lines = [head, when, `${u.phase} · ${n.toLocaleString('en-IN')} ${u.kind === 'meal' ? 'at Terapanthi Bhavan' : 'people'}${cap ? ' / ' + cap + ' chairs' : ''}`];
      const text = lines.join('|') + u.kind;
      if (text !== L.text) {
        L.text = text; if (L.sp.material.map) L.sp.material.map.dispose();
        L.sp.material.map = labelTex(lines, COL[u.kind]); L.sp.material.needsUpdate = true;
        L.aspect = 560 / (40 + lines.length * 46);
      }
      const k_ = 58 / (window.innerHeight || 800); L.sp.scale.set(k_ * L.aspect, k_, 1);
    });
    // key-times bar in the panel
    $('slot-time').textContent = `${fmt(sl.t0)} – ${fmt(sl.t1)}`;
    $('slot-title').textContent = sl.title;
    $('slot-count').textContent = `Step ${k + 1} of ${slots.length}`;
    $('slot-list').innerHTML = Object.entries(use).map(([z, u]) => `<li><i style="background:${COL[u.kind]}"></i><span><b>${esc(u.ev.length ? u.ev.map((e) => e.name).join(' · ') : KIND[u.kind])}</b><small>${esc(u.phase)} · ${esc(u.kind === 'meal' ? 'Terapanthi Bhavan, by ' + (z === 'food' ? 'the back gate' : 'the road outside') : ZONE_NAMES[z] || z)}</small></span><em>${(u.kind === 'meal' ? c.food : zc(z)).toLocaleString('en-IN')}</em></li>`).join('') || '<li class="sim-empty">Nothing on; the dome is closed</li>';
    slotIx = k;
  }
  function goSlot(k, playThrough = true) {
    k = Math.max(0, Math.min(slots.length - 1, k)); const sl = slots[k]; slotIx = k;
    seek(sl.t0); if (playThrough) { target = sl.t1; rate = Math.max(2, (sl.t1 - sl.t0) / 7); playing = true; } paintHud(true); paintKeys(true);
  }
  $('slot-prev').addEventListener('click', () => goSlot(slotIx - 1));
  $('slot-next').addEventListener('click', () => goSlot(slotIx + 1));
  $('slot-replay').addEventListener('click', () => goSlot(slotIx));
  $('slot-legend').innerHTML = Object.entries(KIND).map(([k, v]) => `<span><i style="background:${COL[k]}"></i>${esc(v)}</span>`).join('');

  // ---- Schedule tab: one sub-tab per day
  function renderTab() {
    const root = $('schedule');
    const day = (d, i) => `
      <div class="simday" data-dayview="${i}" ${i ? 'hidden' : ''}>
        <h2>Day ${d.n} · ${esc(d.date)}</h2>
        <p class="simpeak">Busiest moment in the run: <b>${esc(d.peak || '')}</b></p>
        <div class="simgo"><button type="button" class="primary" data-keys="${i}">Step through key times</button><button type="button" class="ghost" data-play="${i}">▶ 24 hours in 1 min 12 s</button></div>
        <table class="sched"><thead><tr><th>Time</th><th>Event · venue</th><th>People</th></tr></thead><tbody>
        ${d.events.map((e) => `<tr data-jump="${i}:${e.s}" title="Click to play from this time">
          <td>${fmt(e.s)}<br><small>${fmt(e.e)}</small></td>
          <td><b>${e.star ? '★ ' : ''}${esc(e.name)}</b><br><small>${esc(e.venue)} · ${esc(e.track)}${e.pub ? ' · Public' : ''}${e.zone && ZONE_NAMES[e.zone] && !e.venue.startsWith(ZONE_NAMES[e.zone].split(' ')[0]) ? ' · in the model: ' + esc(ZONE_NAMES[e.zone]) : ''}</small></td>
          <td>${e.open ? '<small>' + d.visitors.toLocaleString('en-IN') + ' walk-ins over the day</small>' : e.meal ? '<small>all but panelists and VIPs, by the back gate</small>' : e.expect ? e.expect.toLocaleString('en-IN') : '–'}</td></tr>`).join('')}
        </tbody></table>
      </div>`;
    root.innerHTML = `
      <p class="lede">The 13 to 17 Jan schedule. Play a day to see the estimated crowd move through the layout, 24 hours in 1 min 12 s. Click a row to start from that time.</p>
      <div class="subtabs" role="tablist">${DAYS.map((d, i) => `<button type="button" role="tab" data-simday="${i}" aria-selected="${i === 0}">Day ${d.n}<small>${esc(d.short)}</small></button>`).join('')}</div>
      ${DAYS.map(day).join('')}
      <div class="legend">${Object.values(CAT).map((c) => `<span><i style="background:${c.color}"></i>${esc(c.label)}</span>`).join('')}</div>
      <details class="card-lite"><summary>How the crowd is estimated</summary><ul>${ASSUMPTIONS.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></details>
      <details class="card-lite" open><summary>Questions for you</summary><ol>${QUESTIONS.map((a) => `<li>${esc(a)}</li>`).join('')}</ol></details>`;
    root.querySelectorAll('[data-simday]').forEach((b) => b.addEventListener('click', () => {
      root.querySelectorAll('[data-simday]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      root.querySelectorAll('[data-dayview]').forEach((v) => { v.hidden = v.dataset.dayview !== b.dataset.simday; });
    }));
    root.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => open(+b.dataset.play, 0)));
    root.querySelectorAll('[data-keys]').forEach((b) => b.addEventListener('click', () => open(+b.dataset.keys, 0, true)));
    root.querySelectorAll('[data-jump]').forEach((tr) => tr.addEventListener('click', () => { const [i, s] = tr.dataset.jump.split(':').map(Number); open(i, Math.max(0, s - 20)); }));
  }
  renderTab();
  $('sim-play').addEventListener('click', () => { if (t >= 1440) seek(0); target = null; playing = !playing; paintHud(true); });
  $('sim-close').addEventListener('click', close);
  $('sim-scrub').addEventListener('input', () => { seek(+$('sim-scrub').value); });
  $('sim-speed').addEventListener('change', () => { speed = +$('sim-speed').value; });
  $('sim-full').addEventListener('click', () => setClean(true));
  $('sim-prev').addEventListener('click', () => open((dayIx + DAYS.length - 1) % DAYS.length, 0, true));
  $('sim-next').addEventListener('click', () => open((dayIx + 1) % DAYS.length, 0, true));
  window.addEventListener('keydown', (e) => {
    if (document.body.dataset.sim !== '1' || (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) return;
    if (e.code === 'KeyP') { $('sim-play').click(); }
    if (e.code === 'ArrowRight' && document.body.dataset.mode === 'model') { e.preventDefault(); $('slot-next').click(); }
    if (e.code === 'ArrowLeft' && document.body.dataset.mode === 'model') { e.preventDefault(); $('slot-prev').click(); }
  });
  void showArea;
  return { step, open, close, get playing() { return playing; }, get t() { return t; }, get people() { return people; }, get counts() { return { ...lastCount, zones: { ...counts } }; }, seek, setDay, G };
}

// two geometries into one (body and head), so each person is a single instance
function mergeGeos(THREE, a, b) {
  const g = new THREE.BufferGeometry(), A = a.toNonIndexed(), B = b.toNonIndexed();
  ['position', 'normal'].forEach((k) => {
    const x = A.attributes[k].array, y = B.attributes[k].array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length);
    g.setAttribute(k, new THREE.BufferAttribute(z, 3));
  });
  return g;
}

export { DAY_SECONDS, fmt };
