// Small helpers shared by the scene builders: materials, text textures, basic shapes.
import { X, Z } from './data.js';
export const THREE = window.THREE;

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.9, metalness: 0 }, opts)));
  }
  return matCache.get(key);
}

export const FONT = "'IBM Plex Sans', 'Segoe UI', Arial, sans-serif";
export const DISPLAY = "'Marcellus', Georgia, serif";

function finishTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 8;
  return tex;
}

// Text on a transparent canvas, used for names lying on the floor.
const labelCache = new Map();
export function labelTexture(title, sub, { color = '#1c1b3a', halo = 'rgba(255,255,255,0.85)', pen = false } = {}) {
  const key = [title, sub, color, pen].join('~');
  if (labelCache.has(key)) return labelCache.get(key);
  const lines = title.split('|').map((t) => ({ t, size: 64, weight: pen ? 700 : 600 }));
  if (sub) sub.split('|').forEach((t) => lines.push({ t, size: 40, weight: 500 }));
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  let w = 0, h = 20;
  lines.forEach((l) => { g.font = `${l.weight} ${l.size}px ${FONT}`; w = Math.max(w, g.measureText(l.t).width); h += l.size * 1.22; });
  c.width = Math.ceil(w + 48); c.height = Math.ceil(h + (pen ? 14 : 0));
  let y = 10;
  g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
  lines.forEach((l) => {
    g.font = `${l.weight} ${l.size}px ${FONT}`;
    g.lineWidth = 9; g.strokeStyle = halo; g.strokeText(l.t, c.width / 2, y);
    g.fillStyle = color; g.fillText(l.t, c.width / 2, y);
    y += l.size * 1.22;
  });
  if (pen) { g.fillStyle = '#e8891a'; g.fillRect(c.width * 0.2, c.height - 12, c.width * 0.6, 7); }
  const out = { tex: finishTexture(c), aspect: c.width / c.height };
  labelCache.set(key, out);
  return out;
}

// A filled sign board: one or two lines of text on a coloured background.
const signCache = new Map();
export function signTexture(text, { w = 512, h = 128, bg = '#1d1b4b', fg = '#ffffff', accent = '#e8891a', sub = '', font = FONT, weight = 600 } = {}) {
  const key = [text, w, h, bg, fg, sub, font].join('~');
  if (signCache.has(key)) return signCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (accent) { g.fillStyle = accent; g.fillRect(0, h - Math.max(4, h * 0.06), w, Math.max(4, h * 0.06)); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = sub ? h * 0.36 : h * 0.5;
  g.font = `${weight} ${size}px ${font}`;
  while (g.measureText(text).width > w * 0.92 && size > 8) { size *= 0.94; g.font = `${weight} ${size}px ${font}`; }
  g.fillText(text, w / 2, sub ? h * 0.36 : h * 0.47);
  if (sub) {
    let s2 = h * 0.2; g.font = `500 ${s2}px ${FONT}`;
    while (g.measureText(sub).width > w * 0.92 && s2 > 7) { s2 *= 0.94; g.font = `500 ${s2}px ${FONT}`; }
    g.globalAlpha = 0.9; g.fillText(sub, w / 2, h * 0.7); g.globalAlpha = 1;
  }
  const tex = finishTexture(c);
  signCache.set(key, tex);
  return tex;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return finishTexture(c);
}

// Flat rectangle on the floor between plan points (PDF pt).
export function floorRect(parent, x0, y0, x1, y1, color, y = 0.02) {
  const w = X(x1) - X(x0), d = Z(y1) - Z(y0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color));
  m.rotation.x = -Math.PI / 2;
  m.position.set(X(x0) + w / 2, y, Z(y0) + d / 2);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Extruded polygon standing on y0, from plan points (PDF pt).
export function polyMesh(parent, pts, y0, h, material) {
  const shape = new THREE.Shape();
  pts.forEach(([px, py], i) => { const x = X(px), z = Z(py); if (i) shape.lineTo(x, z); else shape.moveTo(x, z); });
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, y0 + h, 0);
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Box given in metres: centre x/z, base y, size.
export function box(parent, cx, cz, y0, sx, sy, sz, material, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  m.position.set(cx, y0 + sy / 2, cz);
  m.rotation.y = rotY;
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Text lying flat on the floor. rot = 1 turns it to read bottom-to-top on the plan.
export function flatLabel(parent, title, sub, cx, cz, maxW, maxD, rot, opts = {}) {
  const { tex, aspect } = labelTexture(title, sub, opts);
  let w = Math.min(maxW, maxD * aspect);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / aspect),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.set(-Math.PI / 2, rot ? Math.PI / 2 : 0, 0, 'YXZ');
  m.position.set(cx, opts.y || 0.06, cz);
  m.renderOrder = 2;
  parent.add(m);
  return m;
}

// Seeded random numbers so the model looks the same on every load.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
