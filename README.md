# VK 5.0 final layout – 3D venue viewer

One interactive 3D model of the Freedom Park dome layout, built from the Sweet Home 3D project
"VK 5.0 Layout 3D" as printed on "VK 5.0 Final Layout" (5 Dec 2026).

`index.html` is the whole site. It has:
- 3D model with Overview and Plan view
- Walk through (eye level or top view, with a mini-map)
- Guided tour of 45 stops, speed 0.5x to 2x
- Click any area or wall to see it on its own
- Branding plan for walls W1 to W15, accessories, and blue visitor-flow arrows
- Tick boxes for Names, Branding, Décor and Seating

## Files
- `index.html` – the viewer (the 3D layout is embedded in it)
- `three.min.js` – the 3D library (three.js r128, MIT licence, see `THREE-LICENSE.txt`); must sit next to `index.html`
- `source/` – editable source code; not needed for hosting

## Deploy on Vercel
1. Unzip. Put these files in a GitHub repository with `index.html` at the top level.
2. In Vercel: Add New > Project > import the repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

To update the site later, replace the files in the repository and push; Vercel redeploys by itself.

## Change the model later (optional)
```
cd source
npm install
npm run build      # writes source/out/site/index.html, source/out/site/three.min.js and source/out/standalone.html
```
Then copy `source/out/site/index.html` over the `index.html` here.
- Names, door signs, tour stops, branding walls, flow arrows and decor: `source/src/models/final.js`
- Panel artwork and wall badges: `source/src/panels.js`
- Viewer (modes, tour player, mini-map, click-to-inspect): `source/src/app.js`
- 3D layout file: `source/final.glb`. It is made from the unzipped Sweet Home 3D project with
  `python3 source/tools/sh3d2glb.py <unzipped folder> final.glb info.json`
