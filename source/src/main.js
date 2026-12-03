import { start } from './app.js';
import model from './models/abhishekh.js';
const go = () => {
  if (!window.THREE) { document.getElementById('status').textContent = 'The 3D library did not load. Check the internet connection and reload.'; return; }
  start(model);
};
const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 40px 'IBM Plex Sans'"), document.fonts.load("400 40px 'Marcellus'")]) : Promise.resolve();
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(go, go);
