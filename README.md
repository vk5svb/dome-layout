# VK 5.0 venue models

Two interactive 3D layouts of the Freedom Park dome, behind one start page.

| Page | What it is |
|---|---|
| `index.html` | Start page with the two options |
| `abhishekh/index.html` | **Abhishekh model** – from the Freedom Park dome plan, Option 01 (15 Nov 2026) |
| `naveed/index.html` | **Naveed model** – from the Sweet Home 3D layout "VK 5.0 Layout 3D" (3 Dec 2026) |

Each model has: 3D model, walk-through, guided tour (0.5x to 2x, eye level or top view),
click-to-inspect for every area and wall, and a branding plan for walls W1 to W15.

## Files
- `three.min.js` – the 3D library (three.js r128, MIT licence, see `THREE-LICENSE.txt`); both models load it
- `thumbs/` – preview pictures for the start page
- `source/` – editable source code; not needed for hosting

## Deploy on Vercel
1. Put these files in a GitHub repository with `index.html` at the top level.
2. In Vercel: Add New > Project > import the repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

## Change a model later (optional)
```
cd source
npm install
npm run build      # writes source/out/site (the pages) and source/out/standalone
```
Then copy `source/out/site/abhishekh/index.html` and `source/out/site/naveed/index.html` over the ones here.
- Abhishekh layout and tour: `source/src/data.js`; branding and decor: `source/src/brand.js`
- Naveed names, tour, branding and decor: `source/src/models/naveed.js`; its 3D layout file: `source/naveed.glb`
