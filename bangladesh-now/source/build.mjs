import fs from 'node:fs';
// every source file sits beside this script; the two libraries come from `npm install` in this folder
const R = f => fs.readFileSync(new URL('./' + f.replace(/^src\//, '').replace(/^vendor\//, ''), import.meta.url), 'utf8');
let html = R('src/template.html');
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const parts = {
  '/*__LEAFLET_CSS__*/': R('vendor/node_modules/leaflet/dist/leaflet.css').replace(/url\(images\/[^)]*\)/g, 'none'),
  '/*__STYLE__*/': R('src/style.css'),
  '/*__ASTRONOMY__*/': '/* Astronomy Engine by Don Cross, MIT licence. https://github.com/cosinekitty/astronomy */\n' + safe(R('vendor/node_modules/astronomy-engine/astronomy.browser.min.js')),
  '/*__LEAFLET_JS__*/': safe(R('vendor/node_modules/leaflet/dist/leaflet.js').replace(/\/\/# sourceMappingURL=.*$/m, '')),
  '/*__SKYDATA__*/': '/* Star and constellation data from d3-celestial by Olaf Frohn, BSD 3-Clause licence. https://github.com/ofrohn/d3-celestial */\n' + R('src/skydata.js') + '\n/* District list after github.com/nuhil/bangladesh-geocode; outlines: Bangladesh Bureau of Statistics via OCHA and geoBoundaries, CC BY 3.0 IGO */\n' + R('src/bddata.js') + '\n' + R('src/stardata.js') + '\n' + R('src/govlist.js'),
  '/*__APP__*/': safe(R('src/app.js')),
};
for (const [k, v] of Object.entries(parts)) { if (!html.includes(k)) throw new Error('missing ' + k); html = html.split(k).join(v); }
const BUILD = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
html = html.split('__BUILD__').join(BUILD);
fs.writeFileSync(new URL('../index.html', import.meta.url), html);
fs.writeFileSync(new URL('../version.json', import.meta.url), JSON.stringify({ build: BUILD }));
fs.copyFileSync(new URL('./sw.js', import.meta.url), new URL('../sw.js', import.meta.url));
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
