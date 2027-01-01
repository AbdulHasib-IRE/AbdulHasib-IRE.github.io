import { createRequire } from 'node:module';
import fs from 'node:fs';
import vm from 'node:vm';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
// the icon is the country's real outline (BBS via OCHA), with one red point for "now" at the capital
const ctx = {}; vm.runInNewContext(fs.readFileSync(new URL('./bddata.js', import.meta.url), 'utf8') + ';this.o=BD_OUTLINE;this.d=BD_DIST;', ctx);
const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
const X0 = 88.0, X1 = 92.7, Y0 = merc(20.55), Y1 = merc(26.65), S = 372 / (Y1 - Y0), OX = (512 - (X1 - X0) * S) / 2, OY = 70;
const pt = ([lon, lat]) => `${(OX + (lon - X0) * S).toFixed(1)} ${(OY + (Y1 - merc(lat)) * S).toFixed(1)}`;
const geoms = ctx.o.geometries || (ctx.o.features ? ctx.o.features.map(f => f.geometry) : [ctx.o.geometry || ctx.o]);
let d = '';
for (const g of geoms) for (const poly of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)) for (const ring of poly) d += 'M' + ring.map(pt).join('L') + 'Z';
const dh = ctx.d.find(r => r[0] === 'Dhaka'), [dx, dy] = pt([dh[3], dh[2]]).split(' ');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1a"/><stop offset="1" stop-color="#15234a"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<g fill="#f4eedf" opacity=".8"><circle cx="70" cy="86" r="4"/><circle cx="436" cy="70" r="3"/><circle cx="452" cy="300" r="3.5"/><circle cx="58" cy="330" r="3"/><circle cx="96" cy="452" r="2.5"/><circle cx="408" cy="150" r="2.5"/></g>
<path d="${d}" fill="#0f6b4f" fill-rule="evenodd" stroke="#e9c46a" stroke-width="5" stroke-linejoin="round"/>
<circle cx="${dx}" cy="${dy}" r="34" fill="#f0453a" opacity=".28"/><circle cx="${dx}" cy="${dy}" r="17" fill="#f0453a"/>
</svg>`;
const out = process.argv[2];
fs.writeFileSync(`${out}/icon.svg`, svg);
for (const [name, size] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) await sharp(Buffer.from(svg)).resize(size, size).png().toFile(`${out}/${name}`);
fs.writeFileSync(`${out}/manifest.webmanifest`, JSON.stringify({
  name: 'Bangladesh Now | বাংলাদেশ এখন', short_name: 'Bangladesh Now', description: 'Bangladesh right now: live weather and air for all 64 districts by day, the real night sky after sunset.',
  start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#070b1a', theme_color: '#070b1a', lang: 'en',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 2));
console.log('assets written');
