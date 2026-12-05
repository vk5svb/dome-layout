// Branding walls: placeholder panel artwork, panel placement on a wall, and the W badges.
import { THREE, mat, box, canvasTexture, flatLabel, FONT, DISPLAY } from './util.js';

const FT = 0.3048;
const INK = '#1d1b4b', SAFFRON = '#e8891a', GOLD = '#f0c15a', IVORY = '#f7f1e3';

function panelTexture(p, wallId) {
  const pw = Math.min(1536, Math.round(p.w * 34)), ph = Math.round(pw * p.h / p.w);
  return canvasTexture(pw, ph, (g, w, h) => {
    const size = `${p.w}′ × ${p.h}′`;
    const fit = (text, font, weight, max, start) => { let s = start; g.font = `${weight} ${s}px ${font}`; while (g.measureText(text).width > max && s > 8) { s *= 0.94; g.font = `${weight} ${s}px ${font}`; } return s; };
    if (p.kind === 'drape') {
      for (let x = 0; x < w; x += 14) { const v = 232 + Math.round(14 * Math.sin(x * 0.45)); g.fillStyle = `rgb(${v + 8},${v + 2},${v - 16})`; g.fillRect(x, 0, 14, h); }
      const bw = w * 3 / p.w, bh = h * 10 / p.h;
      g.fillStyle = SAFFRON; g.fillRect((w - bw) / 2, h - bh - h * 0.04, bw, bh);
      g.fillStyle = '#fff'; g.save(); g.translate(w / 2, h - bh / 2 - h * 0.04); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `400 ${bw * 0.5}px ${DISPLAY}`; g.fillText('VK 5.0', 0, 0); g.restore();
      return;
    }
    if (p.kind === 'hero') {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#221f5c'); gr.addColorStop(0.55, '#3a2a78'); gr.addColorStop(1, '#b85a12');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(240,193,90,0.35)'; g.lineWidth = 2;
      for (let r = h * 0.2; r < w; r += h * 0.16) { g.beginPath(); g.arc(w * 0.82, h * 0.5, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = GOLD; g.beginPath(); g.arc(w * 0.82, h * 0.5, h * 0.2, 0, Math.PI * 2); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      g.font = `400 ${h * 0.34}px ${DISPLAY}`; g.fillText('VK 5.0', w * 0.06, h * 0.46);
      fit('Vasudhaiva Kutumbakam Ki Oar', DISPLAY, 400, w * 0.58, h * 0.13); g.fillStyle = GOLD; g.fillText('Vasudhaiva Kutumbakam Ki Oar', w * 0.06, h * 0.66);
      g.fillStyle = '#fff'; g.font = `500 ${h * 0.07}px ${FONT}`; g.fillText('13–17 January 2027 · Freedom Park, Bengaluru', w * 0.06, h * 0.82);
    } else if (p.kind === 'band') {
      const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#221f5c'); gr.addColorStop(1, '#3a2a78');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = SAFFRON; g.fillRect(0, h * 0.88, w, h * 0.12);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(p.t, DISPLAY, 400, w * 0.7, h * 0.56); g.fillText(p.t, w / 2, h * 0.45);
    } else if (p.kind === 'quote') {
      g.fillStyle = IVORY; g.fillRect(0, 0, w, h);
      g.fillStyle = SAFFRON; g.font = `400 ${h * 0.5}px ${DISPLAY}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('“', w * 0.05, h * 0.02);
      g.fillStyle = INK; g.fillRect(w * 0.1, h * 0.46, w * 0.62, h * 0.035); g.fillRect(w * 0.1, h * 0.56, w * 0.48, h * 0.035);
      g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.86, h * 0.5, h * 0.22, 0, Math.PI * 2); g.stroke();
      g.textBaseline = 'alphabetic'; g.font = `600 ${h * 0.08}px ${FONT}`; g.fillText(p.t, w * 0.1, h * 0.8);
    } else if (p.kind === 'logo') {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      fit(p.t, FONT, 600, w * 0.86, h * 0.1); g.fillText(p.t, w / 2, h * 0.17);
      const cols = Math.max(2, Math.round(p.w / 5)), rows = 3, cw = w * 0.8 / cols, ch = h * 0.58 / rows;
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { g.fillStyle = (i + j) % 2 ? '#e7e4f2' : '#f3e7d3'; g.fillRect(w * 0.1 + i * cw + 6, h * 0.25 + j * ch + 6, cw - 12, ch - 12); }
    } else if (p.kind === 'map') {
      g.fillStyle = '#f4f6fb'; g.fillRect(0, 0, w, h);
      g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fit(p.t, FONT, 600, w * 0.84, h * 0.12); g.fillText(p.t, w * 0.06, h * 0.18);
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(w * 0.06, h * 0.28, w * 0.6, h * 0.56);
      ['#3db6e6', '#9aeb9e', '#f6a47c', '#39456f', '#f1cf96'].forEach((c, i) => { g.fillStyle = c; g.fillRect(w * 0.08 + i * w * 0.115, h * 0.32, w * 0.1, h * 0.48); });
      g.fillStyle = '#d7263d'; g.beginPath(); g.arc(w * 0.8, h * 0.56, h * 0.07, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK; g.font = `500 ${h * 0.06}px ${FONT}`; g.fillText('You are here', w * 0.72, h * 0.74);
    } else {
      const pillar = p.kind === 'pillar';
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pillar ? '#2a246a' : '#232058'); gr.addColorStop(1, pillar ? '#51308a' : '#34307a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = SAFFRON; g.fillRect(0, h * 0.9, w, h * 0.1);
      g.fillStyle = 'rgba(240,193,90,0.16)'; g.beginPath(); g.arc(w * 0.88, h * 0.3, h * 0.42, 0, Math.PI * 2); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      if (p.no) { g.fillStyle = GOLD; g.font = `600 ${h * 0.09}px ${FONT}`; g.fillText((pillar ? 'PILLAR ' : 'PANEL ') + p.no, w * 0.06, h * 0.2); }
      g.fillStyle = '#fff'; fit(p.t, DISPLAY, 400, w * 0.86, h * 0.2); g.fillText(p.t, w * 0.06, h * 0.52);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(w * 0.06, h * 0.62, w * 0.5, h * 0.025); g.fillRect(w * 0.06, h * 0.7, w * 0.38, h * 0.025);
    }
    // size tag so the print size can be read off the model
    g.font = `600 ${Math.max(12, h * 0.07)}px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    const tw = g.measureText(wallId + ' · ' + size).width + 16;
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(w - tw - 6, h - Math.max(12, h * 0.07) - 14, tw, Math.max(12, h * 0.07) + 10);
    g.fillStyle = '#fff'; g.fillText(wallId + ' · ' + size, w - 14, h - 10);
  });
}

export function placePanels(group, wall, a, n, panels, key, geo) {
  const dx = wall.b[0] - wall.a[0], dy = wall.b[1] - wall.a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const frame = mat('#14132e');
  panels.forEach((p) => {
    const mid = (p.s + p.w / 2) * geo.perFt;                // plan units along the wall
    const cx = geo.X(a[0] + ux * mid) + n[0] * 0.1, cz = geo.Z(a[1] + uy * mid) + n[1] * 0.1;
    const w = p.w * FT, h = p.h * FT, y = p.bot * FT + h / 2, rot = Math.atan2(n[0], n[1]);
    if (p.kind !== 'drape') { const f = box(group, cx - n[0] * 0.03, cz - n[1] * 0.03, p.bot * FT - 0.05, w + 0.1, h + 0.1, 0.04, frame, rot); f.castShadow = false; f.userData.wallKey = key; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: panelTexture(p, wall.id) }));
    m.position.set(cx, y, cz); m.rotation.y = rot; m.userData.wallKey = key;
    group.add(m);
  });
}

export function badge(text) {
  const tex = canvasTexture(160, 160, (g) => {
    g.fillStyle = SAFFRON; g.beginPath(); g.arc(80, 80, 74, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#fff'; g.font = `700 68px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 80, 86);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, sizeAttenuation: false }));
  s.scale.set(0.03, 0.03, 1); s.renderOrder = 5;
  return s;
}

export function brandWalls(ctx, LIST, geo) {
  const group = ctx.groups.brand, GX = geo.X, GZ = geo.Z;
  const wrapGeo = new THREE.BoxGeometry(0.38, 10 * FT, 0.38), bandGeo = new THREE.BoxGeometry(0.42, 0.3, 0.42);
  LIST.forEach((wall) => {
    placePanels(group, wall, wall.a, wall.n, wall.panels, wall.id, geo);
    if (wall.outside) placePanels(group, wall, wall.outside.a, wall.outside.n, wall.outside.panels, wall.id + '-out', geo);
    (wall.wraps || []).forEach(([px, py]) => {
      const x = Math.min(Math.max(GX(px), 0.2), ctx.size.W - 0.2), z = Math.min(Math.max(GZ(py), 0.2), ctx.size.D - 0.2);
      const m = new THREE.Mesh(wrapGeo, mat(INK)); m.position.set(x, 5 * FT, z); m.userData.wallKey = wall.id; group.add(m);
      const b = new THREE.Mesh(bandGeo, mat(GOLD, { metalness: 0.4, roughness: 0.4 })); b.position.set(x, 10 * FT, z); group.add(b);
    });
    // orange line on the floor along the wall, a name tag, and badges that show from far away
    const ax = GX(wall.a[0]), az = GZ(wall.a[1]), bx = GX(wall.b[0]), bz = GZ(wall.b[1]);
    const len = Math.hypot(bx - ax, bz - az), mx = (ax + bx) / 2, mz = (az + bz) / 2, vertical = Math.abs(bx - ax) < 0.01;
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 0.22 : len, vertical ? len : 0.22), new THREE.MeshBasicMaterial({ color: SAFFRON }));
    strip.rotation.x = -Math.PI / 2; strip.position.set(mx + wall.n[0] * 0.5, 0.045, mz + wall.n[1] * 0.5); group.add(strip);
    flatLabel(group, `${wall.id} · ${wall.name} · ${wall.lenFt} ft`, '', mx + wall.n[0] * 1.25, mz + wall.n[1] * 1.25, Math.min(len * 0.8, 16), 0.9, vertical, { color: '#8a4a00', halo: 'rgba(255,255,255,0.9)', y: 0.07 });
    const count = len > 80 ? 3 : len > 40 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const t = (i + 1) / (count + 1), s = badge(wall.id);
      s.position.set(ax + (bx - ax) * t, wall.hFt * FT + 2.4, az + (bz - az) * t); s.userData.wallKey = wall.id;
      ctx.groups.badges.add(s);
    }
    wall.focus = { x: mx, z: mz, n: wall.n, len };
  });
}
