# Bangladesh Now: source

The page one folder up is built from the files here. This repository is the only copy of the source.

- `template.html`, `style.css`, `app.js`: the page itself.
- `skydata.js` (stars and constellations), `stardata.js` (star details), `bddata.js` (districts and outlines), `govlist.js` (official upazila list): bundled data. Where each comes from is in `../NOTICE.txt`.
- `build.mjs`: joins everything into `../index.html` and writes `../version.json`, which open pages watch so they can reload themselves.
- `assets.mjs`: draws the icons and the web manifest.

To rebuild: `npm install`, then `npm run build`. `../upazilas.json` is data, not built here.
