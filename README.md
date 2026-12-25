# VK 5.0 – Freedom Park Dome, 3D venue viewer

Interactive 3D model of the dome layout, built on the coloured drawing shared on 24 Dec 2026 (Octonorm Panels, Plywall with Flex, stages, LED walls and TVs),
with the content plan from the hand-marked prints.

`index.html` is the whole site:
- Explore (3D or Plan), Walk (eye level or top view, with a mini-map) and Tour (41 stops, speed 0.5x to 2x)
- Click any area, wall or standee to see it on its own
- List: every place, the content plan (W1 to W13, B1, S1 to S3), branding and notes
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
- Geometry of the 24 Dec drawing: `source/src/plan.json`, made by `python3 source/tools/plan_241226.py cad_plan.json source/src/plan.json`, where
  `cad_plan.json` is the plan.json of the AutoCAD version (`git show 0163faf:source/src/plan.json`): outer columns, emergency exits, approach.
  Every wall is listed there with its material and height.
- The AutoCAD version before it (22 Dec) was made by `source/tools/plan_221226.py`.
  The 22 Dec drawing is black and white, so its walls are listed by hand in that script (with the exact line positions of the PDF);
  only the chairs are read automatically. To remake it: `python3 source/tools/extract.py layout.pdf raw.json`, then
  `python3 source/tools/plan_221226.py raw.json old_plan.json source/src/plan.json`, where `old_plan.json` is the plan.json of the
  previous version (`git show a9befbd:source/src/plan.json`), which gives the columns, outer-wall exits and entry approach.
  (`tools/plan.py` and `tools/remap.py` are the tools of the earlier, coloured drawings. Needs pymupdf; room names and content positions in `dome.js` are set by hand.)
