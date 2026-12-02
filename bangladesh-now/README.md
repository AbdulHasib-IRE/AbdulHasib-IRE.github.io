# Bangladesh Now | বাংলাদেশ এখন

Bangladesh, right now, on one page: https://abdulhasib-ire.github.io/bangladesh-now/

- **By day:** a satellite map of the country with the real outlines of all 64 districts and 8 divisions, each district tinted by its air quality, with the hottest, coldest, cleanest and most polluted districts named.
- **Tap a district** and the page becomes about that place: its weather and air, the 24-hour and 7-day outlook, sunrise and sunset, prayer times, the Qibla and the night sky as seen from there.
- **Inside a district:** its upazilas, taken from the government's National Portal list (502 in all), each with its official website and an Open in Google Maps link. Tap one for its own weather, air, forecast and sky. City thanas of the four old metropolitan cities are listed separately.
- **Tap any star, planet, the Moon or a constellation name** for its details, and search for any district, upazila, star or planet.
- **Tap a calendar day, a forecast hour or an earthquake** for its details. "More" also has a 24-hour temperature chart, the tithi, world clocks and a panel showing how fresh each source is. The map can be coloured by air quality or temperature.
- **By night:** the true sky above the chosen district (stars, Moon, planets, the space station when it passes), with haze set from that night's air.
- **Sky time:** step the night sky an hour or a day backwards or forwards, then return to now.
- The page switches between day and night at the real sunrise and sunset, and reads in Bangla or English.
- "Find me" picks your own district and sky when you are in Bangladesh. Your location stays in your browser.
- Also under "More": six pollutants, recent earthquakes, a compass, and a month view in the Bangla, English and Hijri calendars.

**Offline:** after one visit the page opens without a connection. It then shows the outlines and the last readings the device received, with their time, and says it is offline; satellite imagery and live data need a connection. `sw.js` does this, and always prefers the network copy when online.

Almost everything is in `index.html`; there is no build step and no server. `upazilas.json` holds the upazila outlines and is loaded when first needed, and `version.json` lets an open page notice a newer version and reload itself. The other files are the home-screen icons, the web manifest and the link preview image. Sources and licences are listed in `NOTICE.txt`.

## Where the numbers come from

Nothing on the page is invented. If a source does not answer, the page shows a dash and says so.

- District and division outlines: Bangladesh Bureau of Statistics, published by OCHA.
- Weather: Open-Meteo, refreshed every 15 minutes. These are the forecast models of national weather services on a grid of several kilometres, not Bangladesh Meteorological Department station readings.
- If Open-Meteo does not answer, weather comes from MET Norway (the Norwegian Meteorological Institute) for the chosen district and the eight divisional cities, and the page says so.
- Air quality: the Copernicus (CAMS) model through Open-Meteo, refreshed hourly. Model estimates, not Department of Environment stations.
- Earthquakes: U.S. Geological Survey.
- Sun, Moon, planets, stars, prayer times and the Hijri date are calculated in the page. Prayer times and the Hijri date can differ slightly from official timetables and moon-sighting announcements.
