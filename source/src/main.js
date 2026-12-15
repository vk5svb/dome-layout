import { start } from './app.js';
import model from './models/dome.js';
const status = (t) => { document.getElementById('status').textContent = t; };
const go = () => {
  if (!window.THREE) { status('The 3D library did not load. Check that three.min.js sits next to this page, then reload.'); return; }
  try { start(model); } catch (e) { status('The model could not be built.'); console.error(e); }
};
const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'IBM Plex Sans'"), document.fonts.load("400 40px 'Marcellus'")]) : Promise.resolve();
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(go, go);
