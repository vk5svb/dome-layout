# VK 5.0 · Freedom Park Dome 3D

Interactive 3D model of the VK 5.0 venue layout (Freedom Park dome, plan Option 01 dated 15 Nov 2026):
3D model, walk-through, guided tour (0.5x to 2x, eye level or top view) and a branding plan for walls W1 to W7.

## Files
- `index.html` – the whole site (one page)
- `three.min.js` – the 3D library (three.js r128, MIT licence, see `THREE-LICENSE.txt`)
- `source/` – editable source code; not needed for hosting

## Deploy on Vercel
1. Put these files in a GitHub repository with `index.html` at the top level.
2. In Vercel: Add New > Project > import the repository.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

## Change the model later (optional)
```
cd source
npm install
npm run build      # rewrites ../index.html
```
Layout and tour: `source/src/data.js`. Branding walls and decor: `source/src/brand.js`.
