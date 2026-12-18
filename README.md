# VK 5.0 – Freedom Park Dome, 3D venue viewer

Interactive 3D model of the dome layout, built from the CAD drawing "FREEDOM PARK DOME FP" (PDF dated 10 Dec 2026),
with the content plan from the hand-marked prints.

`index.html` is the whole site:
- Explore (3D or Plan), Walk (eye level or top view, with a mini-map) and Tour (39 stops, speed 0.5x to 2x)
- Click any area, wall or standee to see it on its own
- List: every place, the content plan (W1 to W13, S1 to S3), branding and notes
- Branding tab: brand kit and placements, edit `source/src/branding.js`
- Show: tick boxes for names, content panels, flow arrows and decor, seating

## Files
- `index.html` – the viewer
- `three.min.js` – the 3D library (three.js r128, MIT licence, see `THREE-LICENSE.txt`); must sit next to `index.html`
- `source/` – editable source; not needed for hosting

## Deploy on Vercel
1. Unzip. Put these files in a GitHub repository with `index.html` at the top level (or replace the files in your existing repository).
2. In Vercel: Add New > Project > import the repository. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

## Change it later (optional)
```
cd source
npm install
npm run build      # writes source/out/site/index.html and source/out/standalone.html
```
- Names, door signs, tour stops, content walls, flow arrows: `source/src/models/dome.js`
- Geometry read from the drawing: `source/src/plan.json`. To rebuild it from a new PDF of the same drawing:
  `python3 source/tools/extract.py layout.pdf raw.json` then `python3 source/tools/plan.py raw.json source/src/plan.json`
  (needs pymupdf, numpy, scipy, pillow; room names and content positions in `dome.js` are set by hand).
