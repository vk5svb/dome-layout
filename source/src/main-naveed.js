import { start } from './app.js';
import model, { loadGlb } from './models/naveed.js';
const status = (t) => { document.getElementById('status').textContent = t; };
const go = () => {
  if (!window.THREE) { status('The 3D library did not load. Check that three.min.js sits next to this page, then reload.'); return; }
  const b64 = document.getElementById('venue-glb').textContent.replace(/\s+/g, ''), bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  loadGlb(bytes.buffer).then(() => start(model), (e) => { status('The 3D layout file could not be read.'); console.error(e); });
};
const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'IBM Plex Sans'"), document.fonts.load("400 40px 'Marcellus'")]) : Promise.resolve();
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(go, go);
