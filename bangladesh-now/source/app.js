(() => {
'use strict';

const A = window.Astronomy;
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const $ = s => document.querySelector(s);
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Two languages, each written in its own words                        */
/* ------------------------------------------------------------------ */
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const bnNum = v => String(v).replace(/\d/g, d => BN_DIGITS[d]);
const dhaka = d => new Date(d.getTime() + 6 * 3600e3);   // Bangladesh keeps UTC+6 all year
const pad2 = n => String(n).padStart(2, '0');
const BN_DAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const bnPeriod = h => h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';

const BN_AREA = {
  'Uttara': ['উত্তরা', 'উত্তরার'], 'Airport': ['বিমানবন্দর', 'বিমানবন্দরের'], 'Mirpur': ['মিরপুর', 'মিরপুরের'],
  'Bashundhara': ['বসুন্ধরা', 'বসুন্ধরার'], 'Gulshan': ['গুলশান', 'গুলশানের'], 'Mohammadpur': ['মোহাম্মদপুর', 'মোহাম্মদপুরের'],
  'Tejgaon': ['তেজগাঁও', 'তেজগাঁওয়ের'], 'Rampura': ['রামপুরা', 'রামপুরার'], 'Dhanmondi': ['ধানমন্ডি', 'ধানমন্ডির'],
  'Motijheel': ['মতিঝিল', 'মতিঝিলের'], 'Old Dhaka': ['পুরান ঢাকা', 'পুরান ঢাকার'], 'Jatrabari': ['যাত্রাবাড়ী', 'যাত্রাবাড়ীর'],
  'Keraniganj': ['কেরানীগঞ্জ', 'কেরানীগঞ্জের']
};
const BN_BODY = { Moon: 'চাঁদ', Venus: 'শুক্র', Jupiter: 'বৃহস্পতি', Mars: 'মঙ্গল', Saturn: 'শনি', Mercury: 'বুধ' };
// stars keep the names Bengali sky-watchers already use; the rest are written as they sound
const BN_STAR = {
  Sirius: 'লুব্ধক', Canopus: 'অগস্ত্য', Arcturus: 'স্বাতী', Vega: 'অভিজিৎ', Capella: 'ব্রহ্মহৃদয়', Rigel: 'বাণরাজা',
  Betelgeuse: 'আর্দ্রা', Aldebaran: 'রোহিণী', Spica: 'চিত্রা', Antares: 'জ্যেষ্ঠা', Regulus: 'মঘা', Altair: 'শ্রবণা',
  Fomalhaut: 'মৎস্যমুখ', Polaris: 'ধ্রুবতারা', Procyon: 'প্রোসিয়ন', Achernar: 'আখেরনার', Hadar: 'হাদার', Acrux: 'অ্যাক্রাক্স',
  Pollux: 'পোলাক্স', Castor: 'ক্যাস্টর', Deneb: 'ডেনেব', Mimosa: 'মিমোসা', Adhara: 'আধারা', Gacrux: 'গ্যাক্রাক্স',
  Shaula: 'শাউলা', Bellatrix: 'বেলাট্রিক্স', Elnath: 'এলনাথ', Miaplacidus: 'মিয়াপ্লাসিডাস', Alnilam: 'আলনিলাম',
  Alnitak: 'আলনিতাক', Alnair: 'আলনাইর', 'Rigil Kentaurus': 'আলফা সেন্টরি', Toliman: ''
};
const BN_CONST = {
  Andromeda: 'অ্যান্ড্রোমিডা', Aquarius: 'কুম্ভ', Aquila: 'ঈগল', Aries: 'মেষ', Auriga: 'অরিগা', 'Boötes': 'ভূতেশ',
  Camelopardalis: 'জিরাফ', Cancer: 'কর্কট', 'Canes Venatici': 'সারমেয় যুগল', 'Canis Major': 'মৃগব্যাধ', 'Canis Minor': 'শূনী',
  Capricornus: 'মকর', Carina: 'ক্যারিনা', Cassiopeia: 'ক্যাসিওপিয়া', Centaurus: 'সেন্টরাস', Cepheus: 'সিফিয়াস', Cetus: 'তিমি',
  'Corona Borealis': 'উত্তর কিরীট', Crux: 'ত্রিশঙ্কু', Cygnus: 'বক', Draco: 'তক্ষক', Eridanus: 'যামী', Gemini: 'মিথুন',
  Hercules: 'হারকিউলিস', Hydra: 'হ্রদসর্প', Leo: 'সিংহ', Libra: 'তুলা', Lyra: 'বীণা', Monoceros: 'একশৃঙ্গী', Ophiuchus: 'সর্পধারী',
  Orion: 'কালপুরুষ', Pavo: 'ময়ূর', Pegasus: 'পক্ষীরাজ', Perseus: 'পরশু', Phoenix: 'ফিনিক্স', Pisces: 'মীন',
  'Piscis Austrinus': 'দক্ষিণ মীন', Puppis: 'পাপিস', Sagittarius: 'ধনু', Scorpius: 'বৃশ্চিক', Taurus: 'বৃষ',
  'Triangulum Australe': 'দক্ষিণ ত্রিকোণ', 'Ursa Major': 'সপ্তর্ষি', 'Ursa Minor': 'লঘু সপ্তর্ষি', Vela: 'ভেলা', Virgo: 'কন্যা'
};
const SHOWERS = [
  [1, 3, 'Quadrantid', 'কোয়াড্রান্টিড'], [4, 22, 'Lyrid', 'লিরিড'], [5, 6, 'Eta Aquariid', 'ইটা অ্যাকুয়ারিড'],
  [7, 30, 'Delta Aquariid', 'ডেল্টা অ্যাকুয়ারিড'], [8, 12, 'Perseid', 'পার্সিড'], [10, 21, 'Orionid', 'ওরিয়নিড'],
  [11, 17, 'Leonid', 'লিওনিড'], [12, 14, 'Geminid', 'জেমিনিড'], [12, 22, 'Ursid', 'উরসিড']
];

const LANG = {
  en: {
    n: v => String(v),
    big: v => Number(v).toLocaleString('en-GB'),
    time: d => { const t = dhaka(d); return `${pad2(t.getUTCHours())}:${pad2(t.getUTCMinutes())}`; },
    at: d => `at ${LANG.en.time(d)}`,
    clock: d => { const t = dhaka(d); return `<b>${LANG.en.time(d)}</b> in Dhaka`; },
    area: a => a.name, areaAlt: a => BN_AREA[a.name][0],
    body: n => n, star: n => n, constel: n => n,
    points: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    dirs: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
    place: (dir, alt) => alt < 20 ? `low in the ${dir}` : alt > 62 ? `high in the ${dir}` : `in the ${dir}`,
    auto: 'Auto', day: 'Day', night: 'Night', switchLabel: 'Which view to show', other: 'বাংলা', otherLabel: 'বাংলায় দেখুন',
    findMe: 'Find me', finding: 'Finding you', nearBtn: a => a.name, awayBtn: km => `${LANG.en.big(km)} km`,
    skyLabel: 'The sky over Dhaka. Drag to look around.',
    skyNow: 'The sky over Dhaka now', skyNowYou: a => `The sky above you, near ${a.name}`,
    skyTonight: d => `This evening over Dhaka, ${LANG.en.time(d)}`, skyTonightYou: d => `This evening above you, ${LANG.en.time(d)}`,
    moonUp: (pct, where) => `Moon ${pct}% lit, ${where}.`,
    moonDown: (pct, rise) => `Moon ${pct}% lit, below the horizon${rise ? ` until ${LANG.en.time(rise)}` : ''}.`,
    planets: list => `${list.map(p => `${p.name} ${p.where}`).join(', ')}.`,
    noPlanets: 'No bright planets are up right now.',
    haze: 'Haze and city glow', hazeAqi: v => `set by tonight's air, AQI ${v}`, hazeTypical: 'a typical Dhaka night', hazeYou: 'set by you',
    count: v => `About ${v} stars are bright enough to see. Slide left to lift the haze.`,
    countClear: v => `With no haze and no city lights, about ${v} stars would be in view.`,
    hideLines: 'Hide constellations', showLines: 'Show constellations', backTonight: "Back to tonight's air",
    compassOn: 'Point my phone at the sky', compassOff: 'Stop following my phone',
    cloudHeavy: v => `Cloud covers ${v}% of the real sky tonight, so much of this is hidden.`, cloudSome: v => `${v}% cloud tonight.`, cloudNone: 'Hardly any cloud tonight.',
    moonPhase: ['The Moon is new.', 'The Moon is a waxing crescent.', 'The Moon is at first quarter.', 'The Moon is waxing gibbous.', 'The Moon is full.', 'The Moon is waning gibbous.', 'The Moon is at last quarter.', 'The Moon is a waning crescent.'],
    shower: (s, day, month) => `The ${s[2]} meteor shower peaks around ${day} ${EN_MONTHS[month]}.`,
    dayBack: d => `The day map returns at sunrise, ${LANG.en.time(d)}.`, drag: 'Drag the sky to look around.',
    creditNight: 'Star positions from the Hipparcos catalogue via d3-celestial; Sun, Moon and planets by Astronomy Engine. Haze follows live air from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. The skyline is drawn, not photographed; shooting stars, the aircraft and the train are decoration.',
    cityNow: 'Dhaka right now', fold: 'Show or hide the details', back: 'Back to the whole city',
    aqi: ['Good', 'Moderate', 'Unhealthy for sensitive groups', 'Unhealthy', 'Very unhealthy', 'Hazardous'],
    advice: ['The air is clean. A good time to be outside.', 'Fine for most people. Very sensitive people may notice it.', 'Children, elders and anyone with asthma should take it easy outdoors.', 'Wear a mask outdoors and keep hard exercise short.', 'Stay indoors if you can, and wear a well-fitted mask outside.', 'Stay indoors with the windows shut.'],
    wx: ['clear skies', 'a mostly clear sky', 'some cloud', 'an overcast sky', 'fog', 'drizzle', 'rain', 'snow', 'rain showers', 'snow showers', 'a thunderstorm', 'a thunderstorm with hail'],
    sub: (t, w) => `${t}° with ${w}`, aqiOnly: 'Air quality index', aqiWord: 'air quality index',
    loading: 'Fetching live readings', noData: 'No live readings yet', noAir: 'Air reading missing',
    facts: ['Temperature', 'Feels like', 'Humidity', 'Wind', 'Rain now', 'PM2.5'], kmh: ' km/h', mm: ' mm', degC: '°C',
    noRain: 'No rain anywhere in the city.', rainIn: (names, more) => `Raining in ${names.join(', ')}${more ? ` and ${more} more` : ''}.`,
    tap: 'Tap a neighbourhood for its own reading.', updated: d => `Updated ${LANG.en.time(d)}.`,
    nightNow: d => `It is night in Dhaka; sunrise is at ${LANG.en.time(d)}.`, sunset: d => `The night sky takes over at sunset, ${LANG.en.time(d)}.`,
    creditMini: 'Imagery &copy; Esri, Maxar. Readings: Open-Meteo.',
    creditDay: '<span id="tile-credit">Imagery &copy; Esri, Maxar, Earthstar Geographics.</span> Weather and air from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>: model estimates on a grid of several kilometres, not street sensors. Dust, cloud shadows and rain follow the live readings; the kites are decoration.',
    creditOsm: 'Map &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors.',
    youSky: a => `You are in Dhaka, near ${a.name}. This is the sky above your own roof. Your location never leaves this phone.`,
    youMap: a => `You are near ${a.name}. The blue dot is you. Your location never leaves this phone.`,
    youAway: (km, diff) => `You are about ${LANG.en.big(km)} km from Dhaka, which is ${diff === 0 ? 'on the same clock as you' : `${Math.abs(diff)} hours ${diff > 0 ? 'ahead of' : 'behind'} you`}. Come to Dhaka and this page shows your own street and sky.`,
    youHere: 'You are here',
    stale: d => navigator.onLine === false ? `You are offline. The map shows outlines only, and these readings are the last ones this device received: ${LANG.en.date(d)}, ${LANG.en.time(d)}. Everything updates again once you are back online.` : `Newer readings have not arrived. These are from ${LANG.en.date(d)}, ${LANG.en.time(d)}; trying again every few minutes.`,
    live: d => `Live. Readings updated ${LANG.en.time(d)}.`, notLive: d => `Not live. Last readings: ${LANG.en.date(d)}, ${LANG.en.time(d)}.`,
    err: {
      wx: 'Weather did not load, so that part is missing. Trying again in a few minutes.',
      aq: 'Air quality did not load, so that part is missing. Trying again in a few minutes.',
      all: 'Live readings did not load. The sky still works; readings will be tried again in a few minutes.',
      denied: 'Location is switched off for this page, so it stays on the whole city. You can allow it in your browser settings.',
      lost: 'Your location could not be found just now. Showing the whole city.'
    }
  },
  bn: {
    n: v => bnNum(v),
    big: v => bnNum(Number(v).toLocaleString('en-IN')),
    time: d => { const t = dhaka(d), h = t.getUTCHours(); return `${bnPeriod(h)} ${bnNum(h % 12 || 12)}:${bnNum(pad2(t.getUTCMinutes()))}`; },
    at: d => { const t = dhaka(d), h = t.getUTCHours(), m = t.getUTCMinutes(); return m ? `${bnPeriod(h)} ${bnNum(h % 12 || 12)}টা ${bnNum(m)} মিনিটে` : `${bnPeriod(h)} ${bnNum(h % 12 || 12)}টায়`; },
    clock: d => { const t = dhaka(d); return `ঢাকায় <b>${LANG.bn.time(d)}</b>`; },
    area: a => BN_AREA[a.name][0], areaAlt: a => a.name,
    body: n => BN_BODY[n] || n, star: n => (n in BN_STAR ? BN_STAR[n] : n), constel: n => BN_CONST[n] || n,
    points: ['উ', 'উ-পূ', 'পূ', 'দ-পূ', 'দ', 'দ-প', 'প', 'উ-প'],
    dirs: ['উত্তর', 'উত্তর-পূর্ব', 'পূর্ব', 'দক্ষিণ-পূর্ব', 'দক্ষিণ', 'দক্ষিণ-পশ্চিম', 'পশ্চিম', 'উত্তর-পশ্চিম'],
    place: (dir, alt) => alt < 20 ? `${dir} আকাশের নিচের দিকে` : alt > 62 ? `${dir} আকাশের অনেক ওপরে` : `${dir} আকাশে`,
    auto: 'অটো', day: 'দিন', night: 'রাত', switchLabel: 'কোন দৃশ্য দেখবেন', other: 'English', otherLabel: 'Switch to English',
    findMe: 'আমি কোথায়', finding: 'খুঁজছি', nearBtn: a => BN_AREA[a.name][0], awayBtn: km => `${LANG.bn.big(km)} কিমি`,
    skyLabel: 'ঢাকার আকাশ। আঙুল দিয়ে টেনে চারপাশ ঘুরে দেখুন।',
    skyNow: 'ঢাকার আকাশে এখন', skyNowYou: a => `আপনার মাথার ওপরের আকাশ, ${BN_AREA[a.name][0]}`,
    skyTonight: d => `আজ সন্ধ্যার আকাশ, ${LANG.bn.time(d)}`, skyTonightYou: d => `আজ সন্ধ্যায় আপনার আকাশ, ${LANG.bn.time(d)}`,
    moonUp: (pct, where) => `চাঁদ ${where}, ${pct}% আলোকিত।`,
    moonDown: (pct, rise) => `চাঁদ এখন দিগন্তের নিচে${rise ? `, উঠবে ${LANG.bn.at(rise)}` : ''}।`,
    planets: list => `${list.map(p => `${p.name} ${p.where}`).join(', ')}।`,
    noPlanets: 'এই মুহূর্তে খালি চোখে দেখার মতো কোনো গ্রহ আকাশে নেই।',
    haze: 'ধোঁয়াশা আর শহরের আলো', hazeAqi: v => `আজ রাতের বাতাস অনুযায়ী, একিউআই ${v}`, hazeTypical: 'ঢাকার সাধারণ রাতের মতো', hazeYou: 'আপনার ঠিক করা',
    count: v => `এখন খালি চোখে মোটামুটি ${v}টি তারা দেখা যাচ্ছে। ধোঁয়াশা সরাতে বাঁ দিকে টানুন।`,
    countClear: v => `ধোঁয়াশা আর শহরের আলো না থাকলে প্রায় ${v}টি তারা দেখা যেত।`,
    hideLines: 'তারামণ্ডল লুকান', showLines: 'তারামণ্ডল দেখান', backTonight: 'আজ রাতের বাতাসে ফিরুন',
    compassOn: 'ফোনটা আকাশের দিকে ধরুন', compassOff: 'ফোন অনুসরণ বন্ধ করুন',
    cloudHeavy: v => `আজ রাতে আকাশের ${v}% মেঘে ঢাকা, তাই এর অনেকটাই আসলে চোখে পড়বে না।`, cloudSome: v => `আকাশে ${v}% মেঘ আছে।`, cloudNone: 'আকাশ প্রায় মেঘমুক্ত।',
    moonPhase: ['এখন অমাবস্যার সময়।', 'শুক্লপক্ষ চলছে, চাঁদ এখনো সরু।', 'শুক্লপক্ষ চলছে, চাঁদ এখন আধখানা।', 'শুক্লপক্ষ চলছে, পূর্ণিমা কাছেই।', 'এখন পূর্ণিমার সময়।', 'কৃষ্ণপক্ষ চলছে, চাঁদ একটু একটু করে ছোট হচ্ছে।', 'কৃষ্ণপক্ষ চলছে, চাঁদ এখন আধখানা।', 'কৃষ্ণপক্ষ চলছে, অমাবস্যা কাছেই।'],
    shower: (s, day, month) => `সামনে ${s[3]} উল্কাবৃষ্টি, সবচেয়ে ভালো দেখা যাবে ${bnNum(day)} ${BN_MONTHS[month]} নাগাদ।`,
    dayBack: d => `সূর্য উঠবে ${LANG.bn.at(d)}, তখন দিনের মানচিত্র ফিরে আসবে।`, drag: 'আকাশটা আঙুল দিয়ে টেনে ঘুরিয়ে দেখুন।',
    creditNight: 'তারার অবস্থান হিপারকাস তালিকা থেকে নেওয়া (d3-celestial), সূর্য, চাঁদ আর গ্রহের হিসাব Astronomy Engine-এর। ধোঁয়াশা ঠিক হয় <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>-র সরাসরি বাতাসের তথ্য থেকে। নিচের শহরটা আঁকা, তোলা ছবি নয়। খসে পড়া তারা, উড়োজাহাজ আর ট্রেন শুধুই সাজানোর জন্য।',
    cityNow: 'ঢাকা, এই মুহূর্তে', fold: 'বিস্তারিত দেখান বা লুকান', back: 'পুরো শহরে ফিরুন',
    aqi: ['ভালো', 'সহনীয়', 'সংবেদনশীলদের জন্য অস্বাস্থ্যকর', 'অস্বাস্থ্যকর', 'খুব অস্বাস্থ্যকর', 'দুর্যোগপূর্ণ'],
    advice: ['বাতাস পরিষ্কার। বাইরে বেরোনোর জন্য চমৎকার সময়।', 'বেশির ভাগ মানুষের জন্য ঠিক আছে। খুব সংবেদনশীল হলে একটু অস্বস্তি লাগতে পারে।', 'শিশু, বয়স্ক আর হাঁপানির রোগীদের বাইরে বেশি দৌড়ঝাঁপ না করাই ভালো।', 'বাইরে গেলে মাস্ক পরুন, ভারী ব্যায়াম বা দৌড় কম রাখুন।', 'সম্ভব হলে ঘরেই থাকুন। বাইরে যেতে হলে ভালো মানের মাস্ক পরুন।', 'দরজা-জানালা বন্ধ রেখে ঘরে থাকুন।'],
    wx: ['আকাশ পরিষ্কার', 'আকাশ প্রায় পরিষ্কার', 'হালকা মেঘ', 'আকাশ মেঘলা', 'কুয়াশা', 'গুঁড়ি গুঁড়ি বৃষ্টি', 'বৃষ্টি', 'তুষার', 'থেমে থেমে বৃষ্টি', 'তুষার', 'বজ্রসহ বৃষ্টি', 'শিলা আর বজ্রসহ বৃষ্টি'],
    sub: (t, w) => `${t}°, ${w}`, aqiOnly: 'বাতাসের মান', aqiWord: 'বাতাসের মানের সূচক',
    loading: 'সরাসরি তথ্য আনা হচ্ছে', noData: 'সরাসরি তথ্য এখনো আসেনি', noAir: 'বাতাসের তথ্য পাওয়া যায়নি',
    facts: ['তাপমাত্রা', 'অনুভূত হচ্ছে', 'আর্দ্রতা', 'বাতাসের গতি', 'এখন বৃষ্টি', 'পিএম ২.৫'], kmh: ' কিমি/ঘণ্টা', mm: ' মিমি', degC: '°সে',
    noRain: 'শহরের কোথাও বৃষ্টি নেই।', rainIn: (names, more) => `বৃষ্টি হচ্ছে ${names.join(', ')}${more ? ` আর আরও ${bnNum(more)} জায়গায়` : ' এলাকায়'}।`,
    tap: 'যেকোনো এলাকায় চাপ দিলে সেখানকার তথ্য দেখাবে।', updated: d => `সর্বশেষ হালনাগাদ ${LANG.bn.time(d)}।`,
    nightNow: d => `ঢাকায় এখন রাত। সূর্য উঠবে ${LANG.bn.at(d)}।`, sunset: d => `সূর্য ডুববে ${LANG.bn.at(d)}, তখন রাতের আকাশ চলে আসবে।`,
    creditMini: 'ছবি &copy; Esri, Maxar। তথ্য: Open-Meteo।',
    creditDay: '<span id="tile-credit">স্যাটেলাইট ছবি &copy; Esri, Maxar, Earthstar Geographics।</span> আবহাওয়া আর বাতাসের তথ্য <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> থেকে নেওয়া। এগুলো কয়েক কিলোমিটার পরপর মডেলের হিসাব, রাস্তার পাশের যন্ত্রের মাপ নয়। ধুলো, মেঘের ছায়া আর বৃষ্টি চলে সরাসরি তথ্য ধরে; আকাশের চিলগুলো শুধুই সাজানোর জন্য।',
    creditOsm: 'মানচিত্র &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> অবদানকারীরা।',
    youSky: a => `আপনি ঢাকাতেই আছেন, ${BN_AREA[a.name][1]} কাছে। এটা ঠিক আপনার ছাদের ওপরের আকাশ। আপনার অবস্থান এই ফোনের বাইরে যায় না।`,
    youMap: a => `আপনি ${BN_AREA[a.name][1]} কাছে আছেন। নীল বিন্দুটা আপনি। আপনার অবস্থান এই ফোনের বাইরে যায় না।`,
    youAway: (km, diff) => `আপনি ঢাকা থেকে প্রায় ${LANG.bn.big(km)} কিলোমিটার দূরে। ${diff === 0 ? 'ঢাকার ঘড়ি আর আপনার ঘড়ি একই সময় দেখাচ্ছে।' : `ঢাকার ঘড়ি আপনার চেয়ে ${bnNum(Math.abs(diff))} ঘণ্টা ${diff > 0 ? 'এগিয়ে' : 'পিছিয়ে'}।`} ঢাকায় এলে এই পাতাই আপনার নিজের এলাকা আর আকাশ দেখাবে।`,
    youHere: 'আপনি এখানে',
    stale: d => navigator.onLine === false ? `আপনি এখন অফলাইনে। মানচিত্রে শুধু সীমারেখা দেখা যাচ্ছে, আর এই তথ্যগুলো এই ফোনে পাওয়া সবশেষ তথ্য: ${LANG.bn.date(d)}, ${LANG.bn.time(d)}। সংযোগ ফিরলে সব আবার হালনাগাদ হবে।` : `নতুন তথ্য এখনো আসেনি। এগুলো ${LANG.bn.date(d)}, ${LANG.bn.time(d)}-এর তথ্য। কয়েক মিনিট পরপর আবার চেষ্টা চলছে।`,
    live: d => `সরাসরি। তথ্য হালনাগাদ হয়েছে ${LANG.bn.time(d)}।`, notLive: d => `সরাসরি নয়। সবশেষ তথ্য: ${LANG.bn.date(d)}, ${LANG.bn.time(d)}।`,
    err: {
      wx: 'আবহাওয়ার তথ্য আসেনি, তাই ওই অংশটা ফাঁকা। কয়েক মিনিট পর আবার চেষ্টা করা হবে।',
      aq: 'বাতাসের মানের তথ্য আসেনি, তাই ওই অংশটা ফাঁকা। কয়েক মিনিট পর আবার চেষ্টা করা হবে।',
      all: 'সরাসরি তথ্য আনা যায়নি। আকাশ ঠিকই চলবে, কয়েক মিনিট পর আবার চেষ্টা করা হবে।',
      denied: 'এই পাতার জন্য লোকেশন বন্ধ আছে, তাই পুরো শহরটাই দেখাচ্ছে। চাইলে ব্রাউজারের সেটিংস থেকে চালু করে নিতে পারেন।',
      lost: 'এই মুহূর্তে আপনার অবস্থান বের করা গেল না। পুরো শহরটাই দেখাচ্ছে।'
    }
  }
};
let lang = 'en';
const WIDE_Q = window.matchMedia('(min-width: 760px), (orientation: landscape) and (max-height: 560px) and (min-width: 560px)');
const isWide = () => WIDE_Q.matches;
try { lang = localStorage.getItem('bangladesh-now-lang') || ((navigator.language || '').toLowerCase().startsWith('bn') ? 'bn' : 'en'); } catch (e) { /* storage is optional */ }
if (!LANG[lang]) lang = 'en';
let T = LANG[lang];

/* ------------------------------------------------------------------ */
/* Dhaka                                                               */
/* ------------------------------------------------------------------ */
// The 64 districts in their 8 divisions. Names and codes follow the government's list;
// the outlines are the Bangladesh Bureau of Statistics boundaries published through OCHA.
const AREAS = BD_DIST.map(([name, bn, lat, lon, div], i) => ({ i, name, bn, lat, lon, div, major: name === BD_DIV[div][0] }));
const CAPITAL = AREAS.find(a => a.name === 'Dhaka');
const CENTER = { lat: CAPITAL.lat, lon: CAPITAL.lon };
const BOUNDS = [[20.55, 88.0], [26.7, 92.72]];
const ringHas = (x, y, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// which district a point lies in, or -1 outside Bangladesh
function districtAt(lat, lon) {
  for (const f of BD_SHAPES.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    if (polys.some(pg => ringHas(lon, lat, pg[0]) && !pg.slice(1).some(h => ringHas(lon, lat, h)))) return f.properties.i;
  }
  return -1;
}

const AQI_SCALE = [[50, '#43b581', false], [100, '#f2c037', false], [150, '#f08a3c', false], [200, '#e0484f', true], [300, '#9b4dca', true], [1e9, '#7a1f3d', true]];
const aqiInfo = v => {
  let i = AQI_SCALE.findIndex(x => v <= x[0]);
  if (i < 0) i = AQI_SCALE.length - 1;
  return { idx: i, label: T.aqi[i], color: AQI_SCALE[i][1], dark: AQI_SCALE[i][2], advice: T.advice[i] };
};
const WX_STEPS = [0, 1, 2, 3, 48, 57, 67, 77, 82, 86, 95, 99];
const wxText = c => { const i = WX_STEPS.findIndex(x => c <= x); return T.wx[i < 0 ? 3 : i]; };
const isRainCode = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
const isFogCode = c => c === 45 || c === 48;
const dirWord = az => T.dirs[Math.round((((az % 360) + 360) % 360) / 45) % 8];

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
const state = {
  mode: 'auto',            // auto | day | night
  view: null,              // day | night
  obs: { ...CENTER },      // where the sky is computed for
  here: null,              // visitor position, kept on this device only
  inDhaka: false,
  near: null,              // the visitor's own district, when inside Bangladesh
  data: null,              // per-area readings
  dataAt: null,
  dataError: null,
  selected: null,
  haze: 0.78, hazeAuto: true,
  lines: true,
  look: { az: 180, alt: 30, fov: 96 },
  lookSet: false,
  skyTime: new Date(), skyLive: true, skyShift: 0,
  sun: null,
  compass: false,
  folded: !isWide(),
  cy: null,
  fc: null, aqh: null, quakes: null, iss: null,
  calShift: 0, calDir: 0
};

/* ------------------------------------------------------------------ */
/* Sun, moon and planets                                               */
/* ------------------------------------------------------------------ */
const observer = () => new A.Observer(state.obs.lat, state.obs.lon, 8);
// the chosen district, else the visitor's own spot, else the capital
function placeNow() {
  if (state.sub != null && UPZ) return subPlace(state.sub);
  const mine = state.inDhaka && state.near && (state.selected == null || state.selected === state.near.i);
  if (mine) return { ...state.near, lat: state.here.lat, lon: state.here.lon, mine: true };
  return state.selected != null ? AREAS[state.selected] : CAPITAL;
}
const placeReading = () => { if (state.sub != null) { const c = subStore.get(state.sub); return c ? c.r : null; } return (state.data && state.data.areas[placeNow().i]) || null; };
let placeTimer = 0;
function syncPlace() {
  const p = placeNow();
  if (Math.abs(p.lat - state.obs.lat) < 1e-4 && Math.abs(p.lon - state.obs.lon) < 1e-4) return;
  state.obs = { lat: p.lat, lon: p.lon };
  state.fc = null; state.aqh = null; state.lookSet = true;
  moreSig = '';
  setHaze();
  updateSun(); applyView();
  clearTimeout(placeTimer);
  placeTimer = setTimeout(() => { refreshOutlook(); if (lastGood.src === 'met') refresh(); }, 500);
}
function setHaze() {
  if (!state.hazeAuto) return;
  const r = placeReading(), aqi = r && r.aqi != null ? r.aqi : state.data && state.data.city.aqi;
  if (aqi != null) state.haze = clamp(0.58 + (aqi - 60) / 420, 0.5, 1);
}

function sunTimes(now) {
  const o = observer();
  const rise = A.SearchRiseSet('Sun', o, +1, now, 2);
  const set = A.SearchRiseSet('Sun', o, -1, now, 2);
  const night = !!(rise && set && rise.date < set.date);
  return { rise: rise && rise.date, set: set && set.date, night };
}

// J2000 equatorial unit vector -> [east, north, up] for the observer
function horVec(rot, x, y, z, out, k) {
  const r = rot.rot;
  const n = r[0][0] * x + r[1][0] * y + r[2][0] * z;
  const w = r[0][1] * x + r[1][1] * y + r[2][1] * z;
  const u = r[0][2] * x + r[1][2] * y + r[2][2] * z;
  out[k] = -w; out[k + 1] = n; out[k + 2] = u;
}

const N_STAR = SKY.S.length;
const starEq = new Float32Array(N_STAR * 3);
const starHor = new Float32Array(N_STAR * 3);
const starMag = new Float32Array(N_STAR);
const starCol = new Uint8Array(N_STAR);
const starPhase = new Float32Array(N_STAR);
const STAR_COLORS = ['#a9c1ff', '#cfdcff', '#f7f6ff', '#fff1dc', '#ffd9ae', '#ffb884'];
SKY.S.forEach((s, i) => {
  const ra = s[0] * D2R, de = s[1] * D2R;
  starEq[i * 3] = Math.cos(de) * Math.cos(ra);
  starEq[i * 3 + 1] = Math.cos(de) * Math.sin(ra);
  starEq[i * 3 + 2] = Math.sin(de);
  starMag[i] = s[2];
  const bv = s[3];
  starCol[i] = bv < 0 ? 0 : bv < 0.3 ? 1 : bv < 0.6 ? 2 : bv < 1 ? 3 : bv < 1.5 ? 4 : 5;
  starPhase[i] = (i * 0.618033) % 1;
});
const eqVec = (raDeg, deDeg) => {
  const ra = raDeg * D2R, de = deDeg * D2R;
  return [Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de)];
};
const lineEq = SKY.L.map(line => line.map(p => eqVec(p[0], p[1])));
const lineHor = SKY.L.map(line => new Float32Array(line.length * 3));
const labelEq = SKY.C.map(c => eqVec(c[0], c[1]));
const labelHor = new Float32Array(SKY.C.length * 3);

// a soft band of points along the galactic plane, for when the haze is cleared
const MW = [];
(() => {
  let s = 77;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let l = 0; l < 360; l += 2.5) {
    for (let j = 0; j < 2; j++) {
      const b = (rnd() + rnd() + rnd() - 1.5) * 9;
      const lr = l * D2R, br = b * D2R;
      const xg = Math.cos(br) * Math.cos(lr), yg = Math.cos(br) * Math.sin(lr), zg = Math.sin(br);
      const dl = Math.min(l, 360 - l);
      MW.push({
        v: [
          -0.0548755604 * xg + 0.4941094279 * yg - 0.867666149 * zg,
          -0.8734370902 * xg - 0.44482963 * yg - 0.1980763734 * zg,
          -0.4838350155 * xg + 0.7469822445 * yg + 0.4559837762 * zg
        ],
        w: 0.45 + 0.55 * Math.exp(-dl * dl / 3200),
        r: 5 + rnd() * 6
      });
    }
  }
})();
const mwHor = new Float32Array(MW.length * 3);

const PLANETS = [
  ['Venus', '#fff8e1'], ['Jupiter', '#ffe9c4'], ['Mars', '#ff9a6b'], ['Saturn', '#f1d9a0'], ['Mercury', '#d9d2c5']
];
const sky = { bodies: [], moon: null, sun: null, sunAlt: -40, visible: 0, clear: 0 };

function bodyState(name, time, rot) {
  const eq = A.Equator(name, time, observer(), false, true);
  const v = eq.vec, n = Math.hypot(v.x, v.y, v.z);
  const h = [0, 0, 0];
  horVec(rot, v.x / n, v.y / n, v.z / n, h, 0);
  return { name, e: h[0], n: h[1], u: h[2], alt: Math.asin(clamp(h[2], -1, 1)) * R2D, az: (Math.atan2(h[0], h[1]) * R2D + 360) % 360 };
}

function computeSky() {
  const time = A.MakeTime(state.skyTime);
  const rot = A.Rotation_EQJ_HOR(time, observer());
  for (let i = 0; i < N_STAR; i++) horVec(rot, starEq[i * 3], starEq[i * 3 + 1], starEq[i * 3 + 2], starHor, i * 3);
  lineEq.forEach((line, li) => line.forEach((v, j) => horVec(rot, v[0], v[1], v[2], lineHor[li], j * 3)));
  labelEq.forEach((v, j) => horVec(rot, v[0], v[1], v[2], labelHor, j * 3));
  MW.forEach((m, j) => horVec(rot, m.v[0], m.v[1], m.v[2], mwHor, j * 3));

  sky.sun = bodyState('Sun', time, rot);
  sky.sunAlt = sky.sun.alt;
  const moon = bodyState('Moon', time, rot);
  const ill = A.Illumination('Moon', time);
  moon.frac = ill.phase_fraction;
  moon.phase = A.MoonPhase(time);
  sky.moon = moon;
  sky.bodies = PLANETS.map(([name, color]) => {
    const b = bodyState(name, time, rot);
    b.color = color;
    b.mag = A.Illumination(name, time).mag;
    return b;
  });
  if (!state.lookSet) {
    state.lookSet = true;
    const up = [sky.moon, ...sky.bodies].filter(b => b.alt > 12 && b.alt < 70);
    if (up.length) state.look.az = up[0].az;
  }
}

/* ------------------------------------------------------------------ */
/* Night sky renderer                                                  */
/* ------------------------------------------------------------------ */
const canvas = $('#sky');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, dpr = 1;
const V = { f: 300, cx: 0, cy: 0, R0: 1, R1: 0, U0: 0, U1: 0, U2: 1, F0: 0, F1: 1, F2: 0 };
const pt = [0, 0];

function setView() {
  const a = state.look.az * D2R, h = state.look.alt * D2R;
  V.R0 = Math.cos(a); V.R1 = -Math.sin(a);
  V.U0 = -Math.sin(h) * Math.sin(a); V.U1 = -Math.sin(h) * Math.cos(a); V.U2 = Math.cos(h);
  V.F0 = Math.cos(h) * Math.sin(a); V.F1 = Math.cos(h) * Math.cos(a); V.F2 = Math.sin(h);
  V.f = (Math.max(W, H * 0.78) / 2) / (2 * Math.tan(state.look.fov * D2R / 4));
  V.cx = W / 2;
  V.cy = state.cy != null ? state.cy : H * (W > H ? 0.38 : 0.45);
}
function proj(e, n, u) {
  const z = e * V.F0 + n * V.F1 + u * V.F2;
  if (z < -0.3) return false;
  const k = 2 * V.f / (1 + z);
  pt[0] = V.cx + k * (e * V.R0 + n * V.R1);
  pt[1] = V.cy - k * (e * V.U0 + n * V.U1 + u * V.U2);
  return true;
}
function projAA(az, alt) {
  const a = az * D2R, h = alt * D2R, c = Math.cos(h);
  return proj(c * Math.sin(a), c * Math.cos(a), Math.sin(h));
}
const azDiff = (a, b) => ((a - b + 540) % 360) - 180;

// keep the horizon just above the card on phones, whatever the screen height
function layoutSky() {
  if (!H) return;
  const card = $('#card');
  if (W > H || isWide()) { state.cy = H * 0.38; return; }
  if ((!state.folded && state.cy != null) || card.dataset.moving) return;
  const top = state.view === 'night' ? $('#card').getBoundingClientRect().top : 0;
  const f = (Math.max(W, H * 0.78) / 2) / (2 * Math.tan(96 * D2R / 4));
  state.cy = clamp((top > 0 ? top : H * 0.66) - 30 - 2 * f * Math.tan(15 * D2R), H * 0.2, H * 0.46);
  skyDirty = true;
}
function resizeSky() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  layoutSky();
  skyDirty = true;
}

/* A Dhaka-like skyline, generated once from a fixed seed */
const skyline = (() => {
  let s = 1971;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const far = [], near = [];
  for (let az = 0; az < 360;) {
    const w = 1 + rnd() * 2.2;
    far.push({ a: az, w, h: 0.8 + rnd() * rnd() * 4.4, lit: rnd() });
    az += w + (rnd() < 0.12 ? rnd() * 1.4 : 0);
  }
  for (let az = 0; az < 360;) {
    const w = 2.2 + rnd() * 4;
    const h = 1.8 + rnd() * rnd() * 8.4;
    const cols = Math.max(2, Math.floor(w / 0.46)), rows = Math.max(2, Math.floor(h / 0.56));
    const win = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = rnd();
      if (v < 0.3) win.push([c, r, v < 0.19 ? 0 : 1, v]);
    }
    near.push({ a: az, w, h, cols, rows, win, tank: rnd() < 0.45, stair: rnd() < 0.5, ant: rnd() < 0.22, lamp: h > 6.6 });
    az += w + (rnd() < 0.3 ? rnd() * 2.4 : 0.12);
  }
  return { far, near };
})();
const CLOUDS = (() => {
  let s = 4242;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 14 }, () => ({ az: rnd() * 360, alt: 9 + rnd() * 50, r: 11 + rnd() * 13, d: 0.4 + rnd() }));
})();

function limMag() {
  const tw = clamp((sky.sunAlt + 14) / 13, 0, 1);
  return 5.75 - 3.45 * state.haze - 5.5 * tw;
}
function starFade(m, u, lim, h) {
  const ext = (0.25 + h * 0.6) * (1 / Math.max(u, 0.06) - 1) * 0.16 + h * 2.6 * Math.max(0, 1 - u / 0.26);
  return (lim - (m + ext)) / 1.3;
}
function countStars() {
  const lim = limMag(), h = state.haze;
  const limClear = 5.75 - 5.5 * clamp((sky.sunAlt + 14) / 13, 0, 1);
  let vis = 0, clear = 0;
  for (let i = 0; i < N_STAR; i++) {
    const u = starHor[i * 3 + 2];
    if (u < 0.02) continue;
    if (starFade(starMag[i], u, lim, h) > 0.15) vis++;
    if (starFade(starMag[i], u, limClear, 0) > 0.15) clear++;
  }
  sky.visible = vis; sky.clear = clear;
}

const mix3 = (a, b, t) => `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;

function drawMoon(c, x, y, r, frac, angle, dimDisc) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = dimDisc; c.fill();
  c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
  c.closePath();
  c.fillStyle = '#f6f1e2'; c.fill();
  const k = Math.abs(2 * frac - 1) * r;
  c.beginPath(); c.ellipse(0, 0, Math.max(k, 0.01), r, 0, 0, Math.PI * 2);
  c.fillStyle = frac > 0.5 ? '#f6f1e2' : dimDisc; c.fill();
  // a hint of maria so it reads as the Moon and not a lamp
  if (r > 7) {
    c.globalAlpha = 0.1; c.fillStyle = '#5b6072';
    c.beginPath(); c.arc(r * 0.18, -r * 0.28, r * 0.3, 0, 7); c.fill();
    c.beginPath(); c.arc(-r * 0.2, r * 0.2, r * 0.36, 0, 7); c.fill();
    c.beginPath(); c.arc(r * 0.42, r * 0.3, r * 0.2, 0, 7); c.fill();
  }
  c.restore();
}

let skyDirty = true;
// things that move on their own: meteors, an aircraft, a train, rain, and the eased camera
const fx = { introAt: 0, meteors: [], nextMeteor: 0, plane: null, nextPlane: 0, train: null, nextTrain: 0, drops: [], flash: 0, glide: null, spin: null, last: 0 };
const ease3 = k => 1 - Math.pow(1 - k, 3);
const easeIO = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
function moveCamera(t) {
  const dt = Math.min(80, t - (fx.last || t)); fx.last = t;
  if (fx.glide) {
    const g = fx.glide, k = clamp((t - g.t0) / g.dur, 0, 1), e = easeIO(k);
    state.look.az = (g.az0 + azDiff(g.az1, g.az0) * e + 360) % 360;
    state.look.alt = lerp(g.alt0, g.alt1, e);
    if (k >= 1) fx.glide = null;
  } else if (fx.spin) {
    state.look.az = (state.look.az + fx.spin.az * dt + 360) % 360;
    state.look.alt = clamp(state.look.alt + fx.spin.alt * dt, 8, 84);
    const f = Math.pow(0.994, dt);
    fx.spin.az *= f; fx.spin.alt *= f;
    if (Math.abs(fx.spin.az) + Math.abs(fx.spin.alt) < 0.0012) fx.spin = null;
  }
}
// turn the sky towards something, gently
function glideTo(az, alt) {
  const target = { az: (az + 360) % 360, alt: clamp(alt, 10, 82) };
  fx.spin = null;
  if (reduceMotion) { state.look.az = target.az; state.look.alt = target.alt; skyDirty = true; return; }
  fx.glide = { az0: state.look.az, alt0: state.look.alt, az1: target.az, alt1: target.alt, t0: performance.now(), dur: 1300 };
}
function drawSky(t) {
  moveCamera(t);
  const intro = reduceMotion ? 1 : clamp((t - fx.introAt) / 2400, 0, 1), introE = ease3(intro);
  setView();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const h = state.haze;
  const tw = clamp((sky.sunAlt + 18) / 18, 0, 1);
  projAA(state.look.az, 0);
  const hy = pt[1];

  // sky
  const g = ctx.createLinearGradient(0, Math.min(0, hy - V.f * 1.6), 0, hy);
  g.addColorStop(0, mix3([3, 5, 13], [24, 40, 82], tw));
  g.addColorStop(0.55, mix3([7, 11, 28], [58, 66, 116], tw));
  g.addColorStop(1, mix3([17, 20, 40], [214, 132, 96], tw));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Milky Way, only once the haze is nearly gone
  const mwA = Math.pow(clamp(1 - h * 2.2, 0, 1), 1.5) * (1 - tw) * 0.085;
  if (mwA > 0.004) {
    for (let j = 0; j < MW.length; j++) {
      const u = mwHor[j * 3 + 2];
      if (u < 0.02 || !proj(mwHor[j * 3], mwHor[j * 3 + 1], u)) continue;
      const x = pt[0], y = pt[1], r = MW[j].r * D2R * V.f;
      if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(190,205,255,${mwA * MW[j].w})`);
      rg.addColorStop(1, 'rgba(190,205,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  // constellation lines
  if (state.lines) {
    ctx.strokeStyle = `rgba(150,185,255,${0.26 * (1 - tw * 0.8) * introE})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let li = 0; li < lineHor.length; li++) {
      const L = lineHor[li];
      let pen = false;
      for (let j = 0; j < L.length; j += 3) {
        const e = L[j], n = L[j + 1], u = L[j + 2];
        const z = e * V.F0 + n * V.F1 + u * V.F2;
        if (z < 0.05 || !proj(e, n, u)) { pen = false; continue; }
        if (pen) ctx.lineTo(pt[0], pt[1]); else ctx.moveTo(pt[0], pt[1]);
        pen = true;
      }
    }
    ctx.stroke();
  }

  // stars
  const lim = limMag();
  const big = W > 900 ? 1.2 : 1;
  for (let i = 0; i < N_STAR; i++) {
    const k = i * 3, u = starHor[k + 2];
    if (u < -0.03) continue;
    const m = starMag[i];
    let a = starFade(m, Math.max(u, 0.001), lim, h);
    if (a <= 0.02) continue;
    if (!proj(starHor[k], starHor[k + 1], u)) continue;
    const x = pt[0], y = pt[1];
    if (x < -8 || x > W + 8 || y < -8 || y > H + 8) continue;
    a = Math.min(1, a);
    if (intro < 1) { a *= clamp(intro * 2.4 - starPhase[i] * 1.3, 0, 1); if (a <= 0.02) continue; }
    if (!reduceMotion && m < 3.2) {
      const amp = 0.08 + 0.3 * Math.max(0, 1 - u / 0.5);
      a *= 1 - amp * (0.5 + 0.5 * Math.sin(t * 0.0035 * (1 + starPhase[i]) + starPhase[i] * 60));
    }
    const r = clamp(2.5 - 0.42 * m, 0.55, 3.5) * big;
    ctx.globalAlpha = a;
    ctx.fillStyle = STAR_COLORS[starCol[i]];
    if (r < 0.95) ctx.fillRect(x - r, y - r, r * 2, r * 2);
    else {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      if (m < 1.6) {
        ctx.globalAlpha = a * 0.16;
        ctx.beginPath(); ctx.arc(x, y, r * 3.6, 0, 6.2832); ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;

  if (!reduceMotion && state.skyLive && tw < 0.35) {
    const lk = state.look;
    if (!fx.nextMeteor) { fx.nextMeteor = t + 3200; fx.nextPlane = t + 9000; fx.nextTrain = t + 5000; }
    if (t > fx.nextMeteor) {
      fx.meteors.push({ az: lk.az + (Math.random() - 0.5) * 56, alt: lk.alt + 4 + Math.random() * 34, dAz: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 10), dAlt: -(6 + Math.random() * 9), t0: t, dur: 620 + Math.random() * 520 });
      fx.nextMeteor = t + 6000 + Math.random() * 14000;
    }
    ctx.lineCap = 'round';
    for (let i = fx.meteors.length - 1; i >= 0; i--) {
      const m = fx.meteors[i], k = (t - m.t0) / m.dur;
      if (k >= 1) { fx.meteors.splice(i, 1); continue; }
      const k0 = Math.max(0, k - 0.38);
      if (!projAA(m.az + m.dAz * k, m.alt + m.dAlt * k)) continue;
      const x1 = pt[0], y1 = pt[1];
      if (!projAA(m.az + m.dAz * k0, m.alt + m.dAlt * k0)) continue;
      const g = ctx.createLinearGradient(pt[0], pt[1], x1, y1), a = Math.sin(k * Math.PI);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,250,235,${0.95 * a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(pt[0], pt[1]); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(x1, y1, 1.6, 0, 6.2832); ctx.fill();
    }
    if (!fx.plane && t > fx.nextPlane) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      fx.plane = { az0: lk.az - dir * 72, dir, alt: 11 + Math.random() * 20, t0: t, dur: 24000 + Math.random() * 9000 };
    }
    if (fx.plane) {
      const pl = fx.plane, k = (t - pl.t0) / pl.dur;
      if (k >= 1) { fx.plane = null; fx.nextPlane = t + 22000 + Math.random() * 40000; }
      else if (projAA(pl.az0 + pl.dir * 144 * k, pl.alt + Math.sin(k * Math.PI) * 4)) {
        const x = pt[0], y = pt[1];
        ctx.fillStyle = 'rgba(190,200,220,.55)'; ctx.fillRect(x - 2.5, y - 0.6, 5, 1.2);
        ctx.fillStyle = 'rgba(255,70,60,.95)'; ctx.fillRect(x - 3.4 * pl.dir - 0.7, y - 0.7, 1.4, 1.4);
        ctx.fillStyle = 'rgba(90,255,150,.95)'; ctx.fillRect(x + 3.4 * pl.dir - 0.7, y - 0.7, 1.4, 1.4);
        if (t % 1300 < 110) {
          ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.fill();
        }
      }
    }
  }

  // labels: Moon and planets first, then star names, then constellations, never overlapping
  const taken = [];
  const label = (text, x, y, font, color, align) => {
    ctx.font = font;
    const w = ctx.measureText(text).width;
    const x0 = align === 'center' ? x - w / 2 : x;
    const r = [x0 - 4, y - 9, x0 + w + 4, y + 9];
    if (r[0] < 4 || r[2] > W - 4 || r[1] < 84) return;
    for (const q of taken) if (r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) return;
    taken.push(r);
    ctx.fillStyle = color; ctx.textAlign = align || 'left';
    ctx.fillText(text, x, y + 1);
  };
  const F_BODY = `600 13px 'Anek Bangla', system-ui, sans-serif`, F_STAR = `500 12px 'Anek Bangla', system-ui, sans-serif`;
  ctx.textBaseline = 'middle';

  // moon
  const mo = sky.moon;
  if (mo && mo.alt > -2 && proj(mo.e, mo.n, mo.u)) {
    const x = pt[0], y = pt[1];
    const r = clamp(V.f * 0.03, 10, 22);
    // the lit limb points at the Sun: step a little along the great circle towards it
    const s = sky.sun, d = mo.e * s.e + mo.n * s.n + mo.u * s.u;
    let te = s.e - d * mo.e, tn = s.n - d * mo.n, tu = s.u - d * mo.u;
    const tl = Math.hypot(te, tn, tu) || 1;
    te /= tl; tn /= tl; tu /= tl;
    let ang = 0;
    if (proj(mo.e + te * 0.03, mo.n + tn * 0.03, mo.u + tu * 0.03)) ang = Math.atan2(pt[1] - y, pt[0] - x);
    const breath = reduceMotion ? 1 : 1 + 0.09 * Math.sin(t * 0.0011);
    const hr = r * (4 + h * 5) * breath, ha = (0.1 + 0.16 * h) * mo.frac;
    const halo = ctx.createRadialGradient(x, y, r * 0.8, x, y, hr);
    halo.addColorStop(0, `rgba(240,232,210,${ha})`);
    halo.addColorStop(0.35, `rgba(240,232,210,${ha * 0.32})`);
    halo.addColorStop(1, 'rgba(240,232,210,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, hr, 0, 6.2832); ctx.fill();
    drawMoon(ctx, x, y, r, mo.frac, ang, mix3([20, 25, 46], [70, 80, 120], tw));
    taken.push([x - r, y - r, x + r, y + r]);
    label(T.body('Moon'), x + r + 8, y, F_BODY, '#f4eedf');
  }

  // planets
  for (const b of sky.bodies) {
    if (b.alt < -1 || !proj(b.e, b.n, b.u)) continue;
    const x = pt[0], y = pt[1];
    if (x < -20 || x > W + 20 || y < -20) continue;
    const a = clamp(starFade(b.mag, Math.max(b.u, 0.001), lim, h) + 0.6, 0, 1);
    if (a <= 0.05) continue;
    const r = clamp(3.4 - 0.45 * b.mag, 2, 5) * big;
    ctx.globalAlpha = a * 0.2; ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
    taken.push([x - r, y - r, x + r, y + r]);
    label(T.body(b.name), x + r + 7, y, F_BODY, '#f4eedf');
  }
  ctx.globalAlpha = 1;

  if (state.skyLive && state.iss && Date.now() - state.iss.at < 90000) {
    const look = satLook(state.obs, state.iss);
    if (look.alt > 1 && proj(look.e, look.n, look.u)) {
      const x = pt[0], y = pt[1];
      ctx.strokeStyle = 'rgba(120,220,255,.9)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = state.iss.lit ? '#ffffff' : 'rgba(160,200,220,.6)';
      ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.2832); ctx.fill();
      taken.push([x - 8, y - 8, x + 8, y + 8]);
      label(T.issName, x + 12, y, F_BODY, '#bfeeff');
    }
  }

  for (const [i, name] of SKY.N) {
    const k = i * 3, u = starHor[k + 2];
    if (u < 0.05 || (starMag[i] > 1.7 && name !== 'Polaris')) continue;
    const shown = T.star(name);
    if (!shown || starFade(starMag[i], u, lim, h) < 0.5 || !proj(starHor[k], starHor[k + 1], u)) continue;
    label(shown, pt[0] + 8, pt[1], F_STAR, 'rgba(244,238,223,.72)');
  }
  if (state.lines) {
    for (let j = 0; j < SKY.C.length; j++) {
      const u = labelHor[j * 3 + 2];
      if (u < 0.12 || !proj(labelHor[j * 3], labelHor[j * 3 + 1], u)) continue;
      if (pt[1] > hy - 40) continue;
      label(T.constel(SKY.C[j][2]), pt[0], pt[1], F_STAR, `rgba(160,190,255,${0.55 * (1 - tw)})`, 'center');
    }
  }
  ctx.textAlign = 'left';

  // live cloud cover
  const pr = placeReading(), cover = pr && pr.cloud != null ? pr.cloud / 100 : 0;
  const nCloud = Math.round(cover * CLOUDS.length);
  for (let i = 0; i < nCloud; i++) {
    const c = CLOUDS[i];
    const az = c.az + (reduceMotion ? 0 : t * 0.00012 * c.d);
    if (Math.abs(azDiff(az, state.look.az)) > 100 || !projAA(az, c.alt)) continue;
    const x = pt[0], y = pt[1], r = c.r * D2R * V.f * 1.5;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = clamp(1 - c.alt / 45, 0, 1) * h;
    rg.addColorStop(0, `rgba(${Math.round(66 + 76 * warm)},${Math.round(60 + 34 * warm)},${Math.round(76 - 8 * warm)},${0.5 + 0.42 * cover})`);
    rg.addColorStop(0.6, `rgba(${Math.round(60 + 60 * warm)},${Math.round(56 + 26 * warm)},${Math.round(72 - 6 * warm)},${0.26 + 0.22 * cover})`);
    rg.addColorStop(1, 'rgba(56,52,66,0)');
    ctx.fillStyle = rg;
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 0.62); ctx.translate(-x, -y);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  // the city's own glow
  const gh = V.f * (0.42 + 0.3 * h);
  const cg = ctx.createLinearGradient(0, hy, 0, hy - gh);
  cg.addColorStop(0, `rgba(236,150,62,${(0.1 + 0.5 * h) * introE})`);
  cg.addColorStop(0.3, `rgba(200,112,70,${(0.04 + 0.24 * h) * introE})`);
  cg.addColorStop(1, 'rgba(160,90,80,0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = cg;
  ctx.fillRect(0, hy - gh, W, gh + 2);
  ctx.globalCompositeOperation = 'source-over';

  drawPick(t);
  drawSkyline(t, hy, h);
}

function quad(az, w, alt0, alt1) {
  if (!projAA(az, alt0)) return false;
  const x0 = pt[0], y0 = pt[1];
  if (!projAA(az, alt1)) return false;
  const x1 = pt[0], y1 = pt[1];
  if (!projAA(az + w, alt1)) return false;
  const x2 = pt[0], y2 = pt[1];
  if (!projAA(az + w, alt0)) return false;
  ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(pt[0], pt[1]);
  ctx.closePath();
  return true;
}

function drawSkyline(t, hy, h) {
  const az0 = state.look.az;
  const span = 84;
  const intro = reduceMotion ? 1 : clamp((t - fx.introAt) / 2000, 0, 1);
  ctx.save();
  ctx.translate(0, (1 - ease3(intro)) * 90);

  // distant blocks, lifted by the haze
  ctx.fillStyle = mix3([14, 17, 30], [62, 44, 42], 0.25 + 0.6 * h);
  ctx.beginPath();
  for (const b of skyline.far) if (Math.abs(azDiff(b.a + b.w / 2, az0)) < span) quad(b.a, b.w, -0.6, b.h);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,.5)';
  for (const b of skyline.far) {
    if (b.lit > 0.45 || Math.abs(azDiff(b.a + b.w / 2, az0)) > span) continue;
    if (projAA(b.a + b.w * (0.2 + b.lit), b.h * (0.3 + b.lit))) ctx.fillRect(pt[0], pt[1], 1.4, 1.4);
  }

  // ground
  ctx.beginPath();
  let started = false;
  for (let d = -span; d <= span; d += 4) {
    if (!projAA(az0 + d, 0)) continue;
    if (started) ctx.lineTo(pt[0], pt[1]); else { ctx.moveTo(-200, pt[1]); ctx.lineTo(pt[0], pt[1]); started = true; }
  }
  if (started) {
    ctx.lineTo(W + 200, pt[1]); ctx.lineTo(W + 200, H + 200); ctx.lineTo(-200, H + 200);
    ctx.closePath();
    ctx.fillStyle = '#05070d';
    ctx.fill();
  }

  // near blocks
  ctx.fillStyle = '#06080f';
  ctx.beginPath();
  const vis = [];
  for (const b of skyline.near) {
    if (Math.abs(azDiff(b.a + b.w / 2, az0)) > span) continue;
    if (!quad(b.a, b.w, -0.8, b.h)) continue;
    vis.push(b);
    if (b.stair) quad(b.a + b.w * 0.12, b.w * 0.26, b.h, b.h + 0.42);
    if (b.tank) { quad(b.a + b.w * 0.6, b.w * 0.2, b.h + 0.22, b.h + 0.6); quad(b.a + b.w * 0.63, 0.06, b.h, b.h + 0.24); quad(b.a + b.w * 0.74, 0.06, b.h, b.h + 0.24); }
    if (b.ant) quad(b.a + b.w * 0.45, 0.07, b.h, b.h + 1.3);
  }
  // a minaret and dome to the west, a crane to the east
  quad(262, 0.4, 0, 9.4); quad(261.76, 0.88, 9.4, 9.75); quad(262.06, 0.28, 9.75, 10.9);
  quad(257.2, 3.6, 0, 3.2);
  quad(74, 0.26, 0, 11); quad(70.6, 8.4, 11, 11.3); quad(72, 0.6, 10.3, 11);
  ctx.fill();
  if (Math.abs(azDiff(259, az0)) < span && projAA(259, 3.2)) {
    const x = pt[0], y = pt[1];
    if (projAA(260.3, 3.2)) { const r = Math.abs(pt[0] - x); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill(); }
  }

  // lit windows: tube-light white and warm bulbs
  const late = clamp((sky.sunAlt + 6) / -40, 0, 1);
  for (const b of vis) {
    const cw = b.w / b.cols, rh = b.h / b.rows;
    for (const w of b.win) {
      if (w[3] + (reduceMotion ? 0 : 0.045 * Math.sin(t * 0.00012 * (1 + w[3] * 9) + w[3] * 70)) > 0.3 - 0.14 * late) continue;
      if (!projAA(b.a + (w[0] + 0.3) * cw, (w[1] + 0.3) * rh)) continue;
      const x = pt[0], y = pt[1];
      if (!projAA(b.a + (w[0] + 0.72) * cw, (w[1] + 0.72) * rh)) continue;
      ctx.fillStyle = w[2] ? 'rgba(224,236,255,.82)' : 'rgba(255,196,112,.86)';
      ctx.fillRect(x, pt[1], Math.max(1.2, pt[0] - x), Math.max(1.2, y - pt[1]));
    }
  }

  // an elevated rail line across the foreground, and now and then a train along it
  ctx.fillStyle = '#0c101c';
  ctx.beginPath();
  for (let a = Math.floor((az0 - span) / 4) * 4; a < az0 + span; a += 4) { quad(a, 4.03, 1.0, 1.22); quad(a + 1.85, 0.3, -0.8, 1.0); }
  ctx.fill();
  ctx.fillStyle = 'rgba(255,196,130,.2)';
  ctx.beginPath();
  for (let a = Math.floor((az0 - span) / 4) * 4; a < az0 + span; a += 4) quad(a, 4.03, 1.2, 1.25);
  ctx.fill();
  if (!reduceMotion) {
    if (!fx.train && fx.nextTrain && t > fx.nextTrain) { const dir = Math.random() < 0.5 ? 1 : -1; fx.train = { az0: az0 - dir * 86, dir, t0: t, dur: 32000 }; }
    if (fx.train) {
      const tr = fx.train, k = (t - tr.t0) / tr.dur, head = tr.az0 + tr.dir * 196 * k;
      const car = c => head - tr.dir * c * 1.5 - (tr.dir > 0 ? 1.4 : 0);
      if (k >= 1) { fx.train = null; fx.nextTrain = t + 14000 + Math.random() * 26000; }
      else {
        ctx.fillStyle = '#161d2e';
        ctx.beginPath();
        for (let c = 0; c < 6; c++) quad(car(c), 1.4, 1.25, 1.86);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,232,180,.96)';
        ctx.beginPath();
        for (let c = 0; c < 6; c++) for (let w = 0; w < 3; w++) quad(car(c) + 0.16 + w * 0.4, 0.28, 1.5, 1.72);
        ctx.fill();
        if (projAA(head, 1.45)) { ctx.fillStyle = 'rgba(255,250,225,.95)'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 2.2, 0, 6.2832); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,.18)'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 10, 0, 6.2832); ctx.fill(); }
      }
    }
  }

  // aviation lamps and the minaret's green tube
  const blink = reduceMotion ? 1 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.004));
  ctx.fillStyle = `rgba(255,70,60,${blink})`;
  for (const b of vis) if (b.lamp && projAA(b.a + b.w * 0.5, b.h + 0.12)) { ctx.beginPath(); ctx.arc(pt[0], pt[1], 2, 0, 6.2832); ctx.fill(); }
  if (projAA(74.13, 11.4)) { ctx.beginPath(); ctx.arc(pt[0], pt[1], 2, 0, 6.2832); ctx.fill(); }
  ctx.fillStyle = 'rgba(96,255,170,.9)';
  if (Math.abs(azDiff(262, az0)) < span && projAA(262.2, 10.1)) { ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.8, 0, 6.2832); ctx.fill(); }

  // compass points along the ground
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const names = T.points;
  for (let i = 0; i < 8; i++) {
    if (Math.abs(azDiff(i * 45, az0)) > 70 || !projAA(i * 45, -2.6)) continue;
    const main = i % 2 === 0;
    ctx.font = `${main ? 650 : 500} ${main ? 15 : 12}px 'Anek Bangla', system-ui, sans-serif`;
    ctx.fillStyle = main ? 'rgba(244,238,223,.85)' : 'rgba(244,238,223,.45)';
    ctx.fillText(names[i], pt[0], pt[1]);
  }
  ctx.textAlign = 'left';
  ctx.restore();

  // if it is really raining in Dhaka, it rains here too
  const cty = placeReading();
  if (!reduceMotion && state.skyLive && cty && cty.code != null && (cty.rain > 0 || isRainCode(cty.code))) {
    const want = Math.round(clamp(70 + (cty.rain || 0) * 60, 70, 260));
    while (fx.drops.length < want) fx.drops.push({ x: Math.random() * W, y: Math.random() * H, v: 9 + Math.random() * 7 });
    ctx.strokeStyle = 'rgba(190,215,255,.34)'; ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const d of fx.drops) {
      d.y += d.v; d.x -= 1.4;
      if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 80); }
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 2.4, d.y - d.v * 1.7);
    }
    ctx.stroke();
    if (cty.code >= 95 && Math.random() < 0.004) fx.flash = 1;
    if (fx.flash > 0.02) { ctx.fillStyle = `rgba(225,232,255,${fx.flash * 0.32})`; ctx.fillRect(0, 0, W, H); fx.flash *= 0.82; }
  } else if (fx.drops.length) fx.drops.length = 0;
}


/* dragging the sky */
(() => {
  const ptrs = new Map();
  let pinch = 0, vel = { az: 0, alt: 0, at: 0 };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    canvas.classList.add('dragging');
    fx.glide = null; fx.spin = null; vel = { az: 0, alt: 0, at: performance.now() };
    if (state.compass) setCompass(false);
  });
  canvas.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) return;
    if (ptrs.size === 1) {
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      const dAz = -dx / V.f * R2D / Math.max(0.35, Math.cos(state.look.alt * D2R)), dAlt = dy / V.f * R2D;
      state.look.az = (state.look.az + dAz + 360) % 360;
      state.look.alt = clamp(state.look.alt + dAlt, 8, 84);
      const now = performance.now(), dt = Math.max(8, now - vel.at);
      vel = { az: lerp(vel.az, dAz / dt, 0.5), alt: lerp(vel.alt, dAlt / dt, 0.5), at: now };
    }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) state.look.fov = clamp(state.look.fov * pinch / d, 50, 125);
      pinch = d;
    }
    skyDirty = true;
  });
  const end = e => {
    ptrs.delete(e.pointerId); pinch = 0;
    if (ptrs.size) return;
    canvas.classList.remove('dragging');
    if (!reduceMotion && performance.now() - vel.at < 90 && Math.abs(vel.az) + Math.abs(vel.alt) > 0.012) fx.spin = { az: clamp(vel.az, -0.5, 0.5), alt: clamp(vel.alt, -0.3, 0.3) };
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    state.look.fov = clamp(state.look.fov * (e.deltaY > 0 ? 1.06 : 0.94), 50, 125);
    skyDirty = true;
  }, { passive: false });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key];
    if (!k) return;
    e.preventDefault();
    state.look.az = (state.look.az + k[0] + 360) % 360;
    state.look.alt = clamp(state.look.alt + k[1], 8, 84);
    skyDirty = true;
  });
})();

/* ------------------------------------------------------------------ */
/* Pointing the phone at the sky                                       */
/* ------------------------------------------------------------------ */
// Where the back camera points, from the W3C device angles (alpha counter-clockwise from north).
function camDir(alpha, beta, gamma) {
  const a = alpha * D2R, b = beta * D2R, g = gamma * D2R;
  const e = -(Math.cos(a) * Math.sin(g) + Math.sin(a) * Math.sin(b) * Math.cos(g));
  const n = -(Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.sin(b) * Math.cos(g));
  const u = -Math.cos(b) * Math.cos(g);
  return { az: (Math.atan2(e, n) * R2D + 360) % 360, alt: Math.asin(clamp(u, -1, 1)) * R2D };
}
function onOrient(e) {
  if (!state.compass || e.alpha == null || e.beta == null) return;
  let alpha = e.alpha;
  if (typeof e.webkitCompassHeading === 'number') alpha = 360 - e.webkitCompassHeading;
  const d = camDir(alpha, e.beta, e.gamma || 0);
  state.look.az = (state.look.az + azDiff(d.az, state.look.az) * 0.18 + 360) % 360;
  state.look.alt = clamp(lerp(state.look.alt, d.alt, 0.18), 8, 84);
  skyDirty = true;
}
const canOrient = () => 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;
async function setCompass(on) {
  if (on) {
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        if (await DeviceOrientationEvent.requestPermission() !== 'granted') on = false;
      }
    } catch (err) { on = false; }
  }
  state.compass = on;
  const ev = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  window.removeEventListener(ev, onOrient);
  if (on) window.addEventListener(ev, onOrient);
  const b = $('#compass');
  if (b) { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? T.compassOff : T.compassOn; }
}

/* ------------------------------------------------------------------ */
/* Day map                                                             */
/* ------------------------------------------------------------------ */
let map = null, youMarker = null;
const pins = [];
const airCanvas = $('#air');
const actx = airCanvas.getContext('2d');
let AW = 0, AH = 0;

function initMap() {
  if (map) return;
  map = L.map('map', {
    zoomControl: false, attributionControl: false, zoomSnap: 0.25,
    minZoom: 5, maxZoom: 19,
    maxBounds: [[6, 74], [40, 107]], maxBoundsViscosity: 0.8
  });
  const imagery = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 22, maxNativeZoom: 17, detectRetina: true });
  let ok = 0, bad = 0, swapped = false;
  imagery.on('tileload', () => { ok++; });
  imagery.on('tileerror', () => {
    bad++;
    if (!swapped && ok === 0 && bad >= 6) {
      swapped = true;
      map.removeLayer(imagery);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 22, maxNativeZoom: 19 }).addTo(map);
      osmTiles = true; cardView = null; renderCard();
    }
  });
  imagery.addTo(map);
  fitCity(false);
  // the real outlines: districts as tinted tiles, divisions as a firmer line
  L.geoJSON(BD_SHAPES, {
    style: f => shapeStyle(f.properties.i),
    onEachFeature: (f, layer) => { shapeOf[f.properties.i] = layer; layer.on('click', () => selectArea(f.properties.i)); }
  }).addTo(map);
  L.geoJSON(BD_DIVSHAPES, { interactive: false, style: { color: '#f4eedf', weight: 1.5, opacity: 0.6, fill: false } }).addTo(map);
  L.geoJSON(BD_OUTLINE, { interactive: false, style: { color: '#e9c46a', weight: 2, opacity: 0.95, fill: false, className: 'bd-outline' } }).addTo(map).eachLayer(l => { const el = l.getElement && l.getElement(); if (el) el.setAttribute('pathLength', '1'); });
  for (const ev of ['pointerdown', 'wheel']) $('#map').addEventListener(ev, () => { mapTouched = true; }, { passive: true });
  let wasThin = false;
  const zoomClass = () => { const z = map.getZoom(); $('#map').classList.toggle('zoom-lo', z < ZOOM_ALL); $('#map').classList.toggle('zoom-far', z < 6.6); if ((z >= 8.5) !== wasThin) { wasThin = z >= 8.5; AREAS.forEach(a => shapeOf[a.i] && shapeOf[a.i].setStyle(shapeStyle(a.i))); } };
  map.on('zoomend', zoomClass); zoomClass();
  map.on('zoomend moveend', () => upzLabels());
  map.on('dragstart', () => { userMoved = true; });
  $('#map').addEventListener('wheel', () => { userMoved = true; }, { passive: true });
  $('#map').addEventListener('touchstart', e => { if (e.touches.length > 1) userMoved = true; }, { passive: true });

  AREAS.forEach(a => {
    const icon = L.divIcon({
      className: 'pin-wrap', iconSize: [0, 0],
      html: `<button type="button" class="pin${a.major ? ' major' : ''}" data-i="${a.i}"><span class="pin-n">&ndash;</span><span class="pin-t">${T.area(a)}</span></button>`
    });
    const m = L.marker([a.lat, a.lon], { icon, keyboard: false, riseOnHover: true, zIndexOffset: a.major ? 500 : 0 }).addTo(map);
    pins[a.i] = m;
  });
  $('#map').addEventListener('click', e => {
    const b = e.target.closest('.pin');
    if (b) selectArea(+b.dataset.i);
  });
  map.on('zoomend moveend', layoutLabels);
  map.on('move zoom', () => { airPts = null; });
  paintPins();
  if (state.here) placeYou(false);
}
let mapTouched = false;
const ZOOM_ALL = 8.25;      // below this only the eight divisional capitals carry a pin
const shapeOf = [];
function shapeStyle(i) {
  const r = state.data && state.data.areas[i], on = state.selected === i;
  const has = r && (state.layer === 'temp' ? r.temp != null : r.aqi != null), col = !has ? '#8a93a6' : state.layer === 'temp' ? TEMP_COL(r.temp) : aqiInfo(r.aqi).color;
  // close in, the tint thins out so the land itself shows through
  const thin = map && map.getZoom() >= 8.5 ? 0.7 : 1;
  return { color: on ? '#ffffff' : '#f4eedf', weight: on ? 2.6 : 0.7, opacity: on ? 1 : 0.4, fillColor: col, fillOpacity: has ? (on ? 0.42 : 0.34) * thin : 0.06 };
}
const mapPad = () => {
  const wide = isWide(), cardH = wide ? 30 : Math.min($('#card').offsetHeight + 24, window.innerHeight * 0.58);
  const short = window.innerHeight < 560, left = wide ? Math.round($('#card').getBoundingClientRect().right) + 24 : 14;
  return { paddingTopLeft: [Math.min(left, window.innerWidth * 0.62), wide ? (short ? 64 : 110) : (short ? 104 : 168)], paddingBottomRight: [wide ? 70 : 58, cardH + 12] };
};
function fitCity(animate) { map.fitBounds(BOUNDS, { ...mapPad(), animate }); }
// show a district's name only where it will not sit on top of another pin or name
const LABEL_ORDER = AREAS.filter(a => a.major).map(a => a.i).concat(AREAS.filter(a => !a.major).map(a => a.i));
const pinShown = i => AREAS[i].major || i === state.selected || map.getZoom() >= ZOOM_ALL;
function layoutLabels() {
  if (!map) return;
  const pts = AREAS.map(a => map.latLngToContainerPoint([a.lat, a.lon]));
  const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const discs = pts.map((p, i) => pinShown(i) ? { x0: p.x - 19, x1: p.x + 19, y0: p.y - 19, y1: p.y + 19 } : { x0: p.x - 8, x1: p.x + 8, y0: p.y - 8, y1: p.y + 8 });
  const placed = [];
  // the chosen place first, then the capital, then the rest: earlier names get the plainest spot, under their own pin
  const head = [...new Set([state.selected, CAPITAL.i].filter(i => i != null))];
  const order = [...head, ...LABEL_ORDER.filter(i => !head.includes(i))];
  for (const i of order) {
    const el = pins[i] && pins[i].getElement();
    if (!el || !pinShown(i)) continue;
    const p = pts[i], w = T.area(AREAS[i]).length * 6.8 + 10;
    const below = { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y + 19, y1: p.y + 37 };
    const above = { x0: below.x0, x1: below.x1, y0: p.y - 37, y1: p.y - 19 };
    const free = r => !placed.some(q => hit(q, r)) && !discs.some((d, j) => j !== i && hit(d, r));
    const right = { x0: p.x + 21, x1: p.x + 21 + w, y0: p.y - 9, y1: p.y + 9 }, left = { x0: p.x - 21 - w, x1: p.x - 21, y0: p.y - 9, y1: p.y + 9 };
    const spot = i === state.selected || free(below) ? below : free(right) ? right : free(left) ? left : free(above) ? above : null;
    const b = el.querySelector('.pin');
    b.classList.toggle('nolabel', !spot);
    b.classList.toggle('up', spot === above); b.classList.toggle('rt', spot === right); b.classList.toggle('lt', spot === left);
    if (spot) placed.push(spot);
  }
}
let pinsPopped = false;
function paintPins() {
  if (!map) return;
  AREAS.forEach(a => {
    const el = pins[a.i] && pins[a.i].getElement();
    if (!el) return;
    const b = el.querySelector('.pin');
    const r = state.data && state.data.areas[a.i];
    if (r && r.aqi != null) {
      const info = aqiInfo(r.aqi);
      b.style.setProperty('--c', info.color);
      b.style.setProperty('--beat', `${[7, 5.5, 4.2, 3, 2.2, 1.6][info.idx]}s`);
      b.style.setProperty('--lag', `${-(a.i * 0.41).toFixed(2)}s`);
      b.style.setProperty('--i', a.i);
      if (!pinsPopped) b.classList.add('pop');
      b.classList.toggle('dark', info.dark);
      b.querySelector('.pin-n').textContent = T.n(Math.round(r.aqi));
      b.setAttribute('aria-label', `${T.area(a)}: ${T.aqiWord} ${T.n(Math.round(r.aqi))}, ${info.label}`);
    } else {
      b.setAttribute('aria-label', T.area(a));
    }
    b.querySelector('.pin-t').textContent = T.area(a);
    b.classList.toggle('on', state.selected === a.i);
    if (shapeOf[a.i]) shapeOf[a.i].setStyle(shapeStyle(a.i));
  });
  if (state.layer === 'temp') AREAS.forEach(a => {
    const el = pins[a.i] && pins[a.i].getElement(), b = el && el.querySelector('.pin'), r = state.data && state.data.areas[a.i];
    if (!b) return;
    const ok = r && r.temp != null;
    b.style.setProperty('--c', ok ? TEMP_COL(r.temp) : '#8a93a6'); b.classList.toggle('dark', !!ok && (r.temp < 17 || r.temp >= 32));
    b.querySelector('.pin-n').textContent = ok ? `${T.n(Math.round(r.temp))}°` : '–';
  });
  if (state.selected != null && shapeOf[state.selected]) shapeOf[state.selected].bringToFront();
  if (!pinsPopped && state.data && state.view === 'day') { pinsPopped = true; setTimeout(() => document.querySelectorAll('.pin.pop').forEach(el => el.classList.remove('pop')), 1600); }
  layoutLabels();
}
function selectArea(i) {
  state.selected = i; state.sub = null; userMoved = false;
  showUpz(i);
  paintPins();
  syncPlace();
  renderCard();
  if (!map) return;
  AREAS.forEach(o => pins[o.i].setZIndexOffset(o.i === i ? 1000 : o.major ? 500 : 0));
  if (i == null) { map.flyToBounds(BOUNDS, { ...mapPad(), duration: reduceMotion ? 0 : 1.2 }); return; }
  map.flyToBounds(shapeOf[i].getBounds(), { ...mapPad(), maxZoom: 10.5, duration: reduceMotion ? 0 : 1.3 });
}
// centre a point in the part of the map the card does not cover
function focusOn(ll, zoom, fly) {
  const wide = isWide();
  const off = wide ? [-215, 0] : [0, Math.max(0, (card.offsetHeight - 110) / 2)];
  const z = zoom || map.getZoom();
  const c = map.unproject(map.project(ll, z).add(off), z);
  if (fly && !reduceMotion) map.flyTo(c, z, { duration: 1.6 });
  else map.setView(c, z, { animate: !reduceMotion });
}
function placeYou(fly) {
  if (!map || !state.here) return;
  const ll = [state.here.lat, state.here.lon];
  if (!state.inDhaka) { if (youMarker) { map.removeLayer(youMarker); youMarker = null; } return; }
  if (!youMarker) {
    youMarker = L.marker(ll, { icon: L.divIcon({ className: 'pin-wrap', iconSize: [0, 0], html: `<span class="you" role="img" aria-label="${T.youHere}"></span>` }), interactive: false, zIndexOffset: 2000 }).addTo(map);
  } else youMarker.setLatLng(ll);
  if (fly) focusOn(ll, Math.max(map.getZoom(), 10.5), true);
}

/* dust drifting on the real wind, rain where it is raining */
let motes = [], drops = [], shades = [], airPts = null, flash = 0;
const KITES = [{ cx: 0.3, cy: 0.3, r: 46, w: 0.00042, ph: 0 }, { cx: 0.7, cy: 0.42, r: 34, w: -0.00055, ph: 2.1 }, { cx: 0.52, cy: 0.6, r: 58, w: 0.00033, ph: 4.4 }];
function resizeAir() {
  const d = Math.min(window.devicePixelRatio || 1, 2);
  AW = airCanvas.clientWidth; AH = airCanvas.clientHeight;
  airCanvas.width = Math.round(AW * d); airCanvas.height = Math.round(AH * d);
  actx.setTransform(d, 0, 0, d, 0, 0);
  motes = []; airPts = null;
}
function drawAir(t) {
  actx.clearRect(0, 0, AW, AH);
  if (!state.data || !map) return;
  const c = state.data.city;
  if (!airPts) {
    airPts = AREAS.map(a => {
      const p = map.latLngToContainerPoint([a.lat, a.lon]);
      const q = map.latLngToContainerPoint([a.lat + 0.11, a.lon]);
      return { x: p.x, y: p.y, r: Math.max(46, Math.abs(q.y - p.y)), d: state.data.areas[a.i] };
    });
  }
  // fog and rain shadows
  for (const p of airPts) {
    if (!p.d) continue;
    const rain = p.d.rain > 0 || isRainCode(p.d.code);
    if (!rain && !isFogCode(p.d.code)) continue;
    const g = actx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.5);
    g.addColorStop(0, rain ? 'rgba(18,32,60,.5)' : 'rgba(236,238,240,.42)');
    g.addColorStop(1, rain ? 'rgba(18,32,60,0)' : 'rgba(236,238,240,0)');
    actx.fillStyle = g;
    actx.beginPath(); actx.arc(p.x, p.y, p.r * 1.5, 0, 6.2832); actx.fill();
  }
  if (reduceMotion) return;

  // the wind as this canvas sees it
  const drift = 0.25 + (c.wind || 0) * 0.045;
  const wvx = -Math.sin((c.windDir || 0) * D2R) * drift, wvy = Math.cos((c.windDir || 0) * D2R) * drift;

  // cloud shadows: as many as the real cloud cover, sliding the way the real wind blows
  const nShade = c.cloud == null ? 0 : Math.round(c.cloud / 100 * 7);
  while (shades.length < nShade) shades.push({ x: Math.random() * AW, y: Math.random() * AH, r: 110 + Math.random() * 150, s: 0.6 + Math.random() * 0.5 });
  shades.length = Math.min(shades.length, nShade);
  for (const sh of shades) {
    sh.x += wvx * sh.s * 0.9; sh.y += wvy * sh.s * 0.9;
    if (sh.x < -sh.r * 1.6) sh.x = AW + sh.r * 1.5; else if (sh.x > AW + sh.r * 1.6) sh.x = -sh.r * 1.5;
    if (sh.y < -sh.r) sh.y = AH + sh.r; else if (sh.y > AH + sh.r) sh.y = -sh.r;
    const g = actx.createRadialGradient(sh.x, sh.y, 0, sh.x, sh.y, sh.r);
    g.addColorStop(0, 'rgba(6,12,26,.3)'); g.addColorStop(0.6, 'rgba(6,12,26,.16)'); g.addColorStop(1, 'rgba(6,12,26,0)');
    actx.fillStyle = g;
    actx.save(); actx.translate(sh.x, sh.y); actx.scale(1.5, 0.8); actx.translate(-sh.x, -sh.y);
    actx.beginPath(); actx.arc(sh.x, sh.y, sh.r, 0, 6.2832); actx.fill();
    actx.restore();
  }

  // kites wheeling over the city, as they do over Dhaka all day
  if (!(state.sun && state.sun.night) && map.getZoom() >= 11) {
    for (const kt of KITES) {
      const ang = t * kt.w + kt.ph, cx = kt.cx * AW, cy = kt.cy * AH;
      const x = cx + Math.cos(ang) * kt.r, y = cy + Math.sin(ang) * kt.r * 0.62;
      const head = Math.atan2(Math.cos(ang) * 0.62, -Math.sin(ang)) + (kt.w < 0 ? Math.PI : 0);
      const flap = Math.sin(t * 0.004 + kt.ph) * 1.6;
      for (const [ox, oy, col, lw] of [[10, 13, 'rgba(0,0,0,.34)', 3], [0, 0, 'rgba(255,246,228,.92)', 2]]) {
        actx.save(); actx.translate(x + ox, y + oy); actx.rotate(head + Math.PI / 2);
        actx.strokeStyle = col; actx.lineWidth = lw; actx.lineCap = 'round'; actx.lineJoin = 'round';
        actx.beginPath(); actx.moveTo(-11, 2 + flap * 0.5); actx.quadraticCurveTo(-5, -4 - flap, 0, 0); actx.quadraticCurveTo(5, -4 - flap, 11, 2 + flap * 0.5); actx.stroke();
        actx.beginPath(); actx.moveTo(0, 0); actx.lineTo(0, 5); actx.stroke();
        actx.restore();
      }
    }
  }

  // dust: more of it when PM2.5 is high, moving the way the wind blows
  const want = Math.round(clamp(Number.isFinite(c.pm25) ? c.pm25 * 1.1 : 18, 18, 150) * clamp(AW * AH / 330000, 0.8, 2.6) * liteK) || 0;
  while (motes.length < want) motes.push({ x: Math.random() * AW, y: Math.random() * AH, l: Math.random(), s: 0.5 + Math.random() });
  motes.length = Math.min(motes.length, want);
  const windAt = m => {
    let best = null, bd = 1e12;
    for (const p of airPts) { if (!p.d || p.d.wind == null) continue; const dd = (p.x - m.x) ** 2 + (p.y - m.y) ** 2; if (dd < bd) { bd = dd; best = p.d; } }
    const sp = 0.25 + ((best ? best.wind : c.wind) || 0) * 0.045, dir = ((best ? best.windDir : c.windDir) || 0) * D2R;
    m.vx = -Math.sin(dir) * sp; m.vy = Math.cos(dir) * sp;
  };
  actx.lineCap = 'round';
  actx.strokeStyle = 'rgba(255,238,206,.55)';
  for (const m of motes) {
    if (m.vx == null) windAt(m);
    const vx = m.vx, vy = m.vy;
    m.x += vx * m.s; m.y += vy * m.s; m.l += 0.004;
    if (m.l > 1 || m.x < -20 || m.x > AW + 20 || m.y < -20 || m.y > AH + 20) { m.x = Math.random() * AW; m.y = Math.random() * AH; m.l = 0; windAt(m); }
    actx.globalAlpha = Math.sin(m.l * Math.PI) * 0.5;
    actx.lineWidth = 1.2 + m.s * 0.9;
    actx.beginPath(); actx.moveTo(m.x, m.y); actx.lineTo(m.x - vx * 6 * m.s, m.y - vy * 6 * m.s); actx.stroke();
  }
  actx.globalAlpha = 1;

  // rain
  const slant = clamp(wvx * 2.2, -4, 4);
  let storm = false;
  for (const p of airPts) {
    if (!p.d) continue;
    const rain = p.d.rain > 0 || isRainCode(p.d.code);
    if (!rain) continue;
    if (p.d.code >= 95) storm = true;
    const n = Math.round(clamp(2 + (p.d.rain || 0) * 4, 2, 9));
    for (let k = 0; k < n && drops.length < 520; k++) {
      const ang = Math.random() * 6.2832, rr = Math.sqrt(Math.random()) * p.r * 1.25;
      drops.push({ x: p.x + Math.cos(ang) * rr, y: p.y + Math.sin(ang) * rr - 26, v: 7 + Math.random() * 5, life: 0, max: 5 + Math.random() * 5 });
    }
  }
  actx.strokeStyle = 'rgba(196,224,255,.78)';
  actx.lineWidth = 1.3;
  actx.beginPath();
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.x += slant; d.y += d.v; d.life++;
    if (d.life > d.max) { drops.splice(i, 1); continue; }
    actx.moveTo(d.x, d.y); actx.lineTo(d.x - slant * 1.5, d.y - d.v * 1.5);
  }
  actx.stroke();
  if (storm && Math.random() < 0.006) flash = 1;
  if (flash > 0.02) { actx.fillStyle = `rgba(235,240,255,${flash * 0.28})`; actx.fillRect(0, 0, AW, AH); flash *= 0.8; }
}

/* ------------------------------------------------------------------ */
/* Live data                                                           */
/* ------------------------------------------------------------------ */
const lats = AREAS.map(a => a.lat).join(','), lons = AREAS.map(a => a.lon).join(',');
const WX_BASE = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m';
const AQ_BASE = 'us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone';
const wxUrl = vars => `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=${vars}&timezone=Asia%2FDhaka`;
const aqUrl = vars => `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=${vars}&timezone=Asia%2FDhaka`;
// ask for the fuller set first; if the service rejects it, the basic set still gets through
const getWx = () => getJson(wxUrl(WX_BASE + ',pressure_msl,wind_gusts_10m')).catch(() => getJson(wxUrl(WX_BASE)));
const getAq = () => getJson(aqUrl(AQ_BASE + ',sulphur_dioxide,carbon_monoxide')).catch(() => getJson(aqUrl(AQ_BASE)));
const CACHE_KEY = 'bangladesh-now-readings-v1';

/* MET Norway (the Norwegian Meteorological Institute) publishes a free worldwide forecast.
   It answers one place at a time, so it stands in for the chosen district and the eight
   divisional cities when Open-Meteo is unreachable. */
const metStore = new Map();
async function metFor(key, lat, lon, full) {
  const id = `${key}|${lat.toFixed(2)}|${lon.toFixed(2)}|${full ? 1 : 0}`, hit = metStore.get(id);
  if (hit && Date.now() - hit.at < 20 * 60000) return hit.j;
  const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/${full ? 'complete' : 'compact'}?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`);
  if (!res.ok) throw new Error(`MET Norway answered ${res.status}`);
  const j = await res.json();
  if (!j || !j.properties || !Array.isArray(j.properties.timeseries) || !j.properties.timeseries.length) throw new Error('MET Norway sent no forecast');
  metStore.set(id, { at: Date.now(), j });
  return j;
}
// their weather symbols, as the WMO codes the rest of this page speaks
function metCode(sym) {
  const k = String(sym || '').replace(/_(day|night|polartwilight)$/, '');
  if (!k) return null;
  if (k.includes('thunder')) return 95;
  if (k.includes('snow')) return 73;
  if (k.includes('sleet')) return 67;
  if (k === 'heavyrainshowers') return 82; if (k === 'rainshowers') return 81; if (k === 'lightrainshowers') return 80;
  if (k === 'heavyrain') return 65; if (k === 'rain') return 63; if (k === 'lightrain') return 61;
  if (k === 'fog') return 45;
  return { clearsky: 0, fair: 1, partlycloudy: 2, cloudy: 3 }[k] ?? null;
}
function metCurrent(j) {
  const ts = j.properties.timeseries, now = Date.now();
  let e = ts[0];
  for (const x of ts) { if (new Date(x.time).getTime() <= now + 30 * 60000) e = x; else break; }
  const d = e.data.instant.details, n = e.data.next_1_hours || e.data.next_6_hours;
  return {
    temperature_2m: d.air_temperature, relative_humidity_2m: d.relative_humidity, apparent_temperature: null,
    precipitation: e.data.next_1_hours && e.data.next_1_hours.details ? e.data.next_1_hours.details.precipitation_amount : null,
    weather_code: n ? metCode(n.summary.symbol_code) : null, cloud_cover: d.cloud_area_fraction,
    wind_speed_10m: d.wind_speed != null ? d.wind_speed * 3.6 : null, wind_direction_10m: d.wind_from_direction,
    pressure_msl: d.air_pressure_at_sea_level != null ? d.air_pressure_at_sea_level : null,
    wind_gusts_10m: d.wind_speed_of_gust != null ? d.wind_speed_of_gust * 3.6 : null
  };
}
function metOutlook(j) {
  const ts = j.properties.timeseries;
  const hours = ts.filter(e => e.data.next_1_hours).map(e => {
    const d = e.data.instant.details, n = e.data.next_1_hours, pd = n.details || {};
    return { t: new Date(e.time), temp: d.air_temperature, pop: pd.probability_of_precipitation != null ? pd.probability_of_precipitation : null, code: metCode(n.summary.symbol_code), uv: null, vis: null, dew: d.dew_point_temperature != null ? d.dew_point_temperature : null };
  });
  // whole days only: the four six-hour blocks that start at 00, 06, 12 and 18 Bangladesh time
  const byDay = new Map();
  for (const e of ts) {
    const t = new Date(e.time), n = e.data.next_6_hours;
    if (!n || t.getUTCHours() % 6 !== 0 || !n.details || n.details.air_temperature_max == null) continue;
    const key = dayNo(t);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(n);
  }
  const days = [...byDay.entries()].filter(([, b]) => b.length === 4).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([key, b]) => {
    const pops = b.map(n => n.details.probability_of_precipitation).filter(v => v != null);
    return { t: new Date(key * 864e5 - 6 * 3600e3), code: Math.max(...b.map(n => metCode(n.summary.symbol_code) ?? 0)), max: Math.max(...b.map(n => n.details.air_temperature_max)), min: Math.min(...b.map(n => n.details.air_temperature_min)), pop: pops.length ? Math.max(...pops) : null, uv: null };
  });
  return { hours, days, src: 'met' };
}
async function getMetSet() {
  const p = placeNow(), want = new Map(AREAS.filter(a => a.major).map(a => [a.i, a]));
  want.set(p.i, p);
  const got = await Promise.allSettled([...want.values()].map(a => metFor(a.i, a.lat, a.lon, false).then(j => [a.i, metCurrent(j)])));
  const arr = new Array(AREAS.length).fill(null);
  let n = 0;
  for (const g of got) if (g.status === 'fulfilled') { arr[g.value[0]] = { current: g.value[1] }; n++; }
  if (!n) throw new Error('No weather source answered');
  return arr;
}
async function getWxAny() {
  try { return { wx: await getWx(), src: 'om' }; }
  catch (e) { return { wx: await getMetSet(), src: 'met' }; }
}


async function getJson(url) {
  const res = await fetch(url, { cache: 'no-store' });
  const j = await res.json().catch(() => null);
  if (!res.ok || !j || j.error) throw new Error((j && j.reason) || `The data service answered ${res.status}`);
  return Array.isArray(j) ? j : [j];
}
const mean = xs => { const v = xs.filter(x => x != null && Number.isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

function readingOf(w, q) {
  if (!w && !q) return null;
  return {
    temp: w ? w.temperature_2m : null, feels: w ? w.apparent_temperature : null, hum: w ? w.relative_humidity_2m : null,
    rain: w ? (w.precipitation || 0) : null, code: w ? w.weather_code : null, cloud: w ? w.cloud_cover : null,
    wind: w ? w.wind_speed_10m : null, windDir: w ? w.wind_direction_10m : null,
    gust: w && w.wind_gusts_10m != null ? w.wind_gusts_10m : null, pres: w && w.pressure_msl != null ? w.pressure_msl : null,
    aqi: q ? q.us_aqi : null, pm25: q ? q.pm2_5 : null, pm10: q ? q.pm10 : null,
    no2: q && q.nitrogen_dioxide != null ? q.nitrogen_dioxide : null, o3: q && q.ozone != null ? q.ozone : null,
    so2: q && q.sulphur_dioxide != null ? q.sulphur_dioxide : null, co: q && q.carbon_monoxide != null ? q.carbon_monoxide : null
  };
}
function shape(wx, aq) {
  const areas = AREAS.map(a => readingOf(wx && wx[a.i] && wx[a.i].current, aq && aq[a.i] && aq[a.i].current));
  const ok = areas.filter(Boolean);
  if (!ok.length) return null;
  const wet = AREAS.filter(a => areas[a.i] && (areas[a.i].rain > 0 || isRainCode(areas[a.i].code)));
  // wind as a vector mean, so north-west and north-east do not average to south
  const blowing = ok.filter(r => r.wind != null);
  const wxv = mean(blowing.map(r => Math.sin(r.windDir * D2R) * r.wind)), wyv = mean(blowing.map(r => Math.cos(r.windDir * D2R) * r.wind));
  const codes = ok.map(r => r.code).filter(c => c != null).sort((a, b) => a - b);
  return {
    areas,
    city: {
      temp: mean(ok.map(r => r.temp)), feels: mean(ok.map(r => r.feels)), hum: mean(ok.map(r => r.hum)),
      hasWx: codes.length > 0,
      rain: mean(ok.map(r => r.rain)), code: !codes.length ? null : wet.length ? Math.max(...codes) : codes[Math.floor(codes.length / 2)],
      cloud: mean(ok.map(r => r.cloud)), wind: mean(ok.map(r => r.wind)),
      windDir: (Math.atan2(wxv || 0, wyv || 0) * R2D + 360) % 360,
      aqi: mean(ok.map(r => r.aqi)), pm25: mean(ok.map(r => r.pm25)) || 0, pm10: mean(ok.map(r => r.pm10)),
      gust: mean(ok.map(r => r.gust)), pres: mean(ok.map(r => r.pres)),
      no2: mean(ok.map(r => r.no2)), o3: mean(ok.map(r => r.o3)), so2: mean(ok.map(r => r.so2)), co: mean(ok.map(r => r.co)),
      wet: wet.map(a => a.i)
    }
  };
}
// the headline places, and the middle of the air readings as the country's typical value
function addExtremes(d) {
  const by = (k, dir) => { const v = AREAS.filter(a => d.areas[a.i] && d.areas[a.i][k] != null).sort((a, b) => dir * (d.areas[a.i][k] - d.areas[b.i][k])); return v.length ? v[0].i : null; };
  d.city.hot = by('temp', -1); d.city.cold = by('temp', 1); d.city.clean = by('aqi', 1); d.city.dirty = by('aqi', -1);
  const aq = d.areas.filter(r => r && r.aqi != null).map(r => r.aqi).sort((a, b) => a - b);
  if (aq.length) d.city.aqi = aq[Math.floor(aq.length / 2)];
  return d;
}
function applyData(d, at) {
  const first = !state.data;
  state.data = d; state.dataAt = at;
  setHaze();
  if (first && map && !mapTouched && state.selected == null) requestAnimationFrame(() => requestAnimationFrame(() => { if (!mapTouched && state.selected == null) fitCity(false); }));
  airPts = null;
  paintPins(); paintVeil(); countStars(); renderCard();
  skyDirty = true;
}
let lastSaved = null;
const lastGood = { wx: null, wxAt: 0, aq: null, aqAt: 0, src: 'om' };
const RAW_KEY = 'bangladesh-now-raw-v1';
// a reload inside the refresh window reuses what was just fetched instead of asking again
try {
  const c = JSON.parse(localStorage.getItem(RAW_KEY));
  if (c && Array.isArray(c.wx) && c.wx.length === AREAS.length && Date.now() - c.wxAt < 14 * 60000) { lastGood.wx = c.wx; lastGood.wxAt = c.wxAt; lastGood.src = c.src || 'om'; }
  if (c && Array.isArray(c.aq) && c.aq.length === AREAS.length && Date.now() - c.aqAt < 55 * 60000) { lastGood.aq = c.aq; lastGood.aqAt = c.aqAt; }
} catch (e) { /* storage is optional */ }
async function refresh() {
  // weather is asked for every 15 minutes; air readings are hourly at the source, so once an hour
  const now = Date.now();
  const needWx = !lastGood.wx || now - lastGood.wxAt > 14 * 60000 || (lastGood.src === 'met' && !lastGood.wx[placeNow().i]);
  const needAq = !lastGood.aq || now - lastGood.aqAt > 55 * 60000;
  const [wx, aq] = await Promise.allSettled([needWx ? getWxAny() : null, needAq ? getAq() : null]);
  if (needWx) { const ok = wx.status === 'fulfilled'; lastGood.wx = ok ? wx.value.wx : null; lastGood.src = ok ? wx.value.src : 'om'; lastGood.wxAt = ok ? Date.now() : 0; }
  if (needAq) { const ok = aq.status === 'fulfilled'; lastGood.aq = ok ? aq.value : null; lastGood.aqAt = ok ? Date.now() : 0; }
  const d = shape(lastGood.wx, lastGood.aq);
  if (d) {
    addExtremes(d);
    d.city.src = lastGood.wx ? lastGood.src : null;
    if (d.city.src === 'met') { d.city.hot = null; d.city.cold = null; }   // nine places cannot name the hottest of sixty-four
    state.dataError = !lastGood.wx ? 'wx' : !lastGood.aq ? 'aq' : null;
    applyData(d, new Date(Math.max(lastGood.wxAt, lastGood.aqAt)));
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), d }));
      localStorage.setItem(RAW_KEY, JSON.stringify(lastGood));
    } catch (e) { /* storage is optional */ }
  } else {
    // never pass old numbers off as current: say how old they are
    if (!state.data && lastSaved) applyData(lastSaved.d, new Date(lastSaved.at));
    state.dataError = state.data && state.dataAt ? 'stale' : 'all';
    renderCard();
  }
}
// the imagery itself carries the air: it washes out as the air gets worse, and darkens at night
function paintVeil() {
  const tiles = map && map.getPane('tilePane');
  if (!tiles) return;
  const aqi = state.data && state.data.city.aqi;
  const a = aqi == null ? 0 : clamp((aqi - 40) / 520, 0, 0.42);
  tiles.style.filter = state.sun && state.sun.night
    ? 'saturate(.5) brightness(.42) contrast(1.14)'
    : `saturate(${(0.9 - a).toFixed(2)}) brightness(${(0.92 + a * 0.1).toFixed(2)}) contrast(${(1.06 - a * 0.4).toFixed(2)}) sepia(${(a * 0.8).toFixed(2)})`;
}

/* ------------------------------------------------------------------ */
/* The card                                                            */
/* ------------------------------------------------------------------ */
const card = $('#card');
const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let cardView = null, osmTiles = false;

function buildCard() {
  cardView = state.view;
  if (state.view === 'night') {
    card.innerHTML = `
      <div class="card-head"><h2 id="n-title"></h2><button type="button" id="fold" class="more-btn"><span id="fold-t"></span>${CHEVRON}</button></div>
      <div class="moonrow"><canvas id="moonglyph" width="92" height="92" aria-hidden="true"></canvas><p><button type="button" class="find plain" data-find="Moon" id="n-moon"></button><br><span class="dim" id="n-planets"></span></p></div>
      <p class="cap" id="n-findcap"></p>
      <div class="skyfind" id="n-find"></div>
      <button type="button" class="cta slim" id="n-now" data-tt="0" hidden>${T.tt.now}</button>
      <p class="small dim" id="n-tap">${T.ux.skyHint}</p>
      <div id="you" hidden></div>
      <div class="alert" id="alert" hidden></div>
      <div class="fold-body"><div class="fold-in">
        <p class="dim small" id="n-foot"></p>
        <div id="more"></div>
        <div id="n-opts" hidden>
          <section class="sec"><h3>${T.haze}</h3>
            <div class="haze"><label for="haze"><span id="n-hazeinfo"></span></label><input id="haze" type="range" min="0" max="100" step="1"></div>
            <p id="n-count" class="small"></p>
            <button type="button" class="chip" id="tonight" hidden>${T.backTonight}</button>
          </section>
          <section class="sec"><h3>${T.ux.timeH}</h3>
            <div class="optgrid" id="n-time"><button type="button" class="chip" data-tt="-1">${T.tt.hrBack}</button><button type="button" class="chip" data-tt="1">${T.tt.hrOn}</button><button type="button" class="chip" data-tt="-24">${T.tt.dayBack}</button><button type="button" class="chip" data-tt="24">${T.tt.dayOn}</button><button type="button" class="chip gold" id="n-now2" data-tt="0" hidden>${T.tt.now}</button></div>
          </section>
          <section class="sec"><h3>${T.ux.linesH}</h3>
            <div class="row"><button type="button" class="chip" id="lines"></button><button type="button" class="chip" id="compass" aria-pressed="${state.compass}" hidden>${state.compass ? T.compassOff : T.compassOn}</button></div>
          </section>
        </div>
        <div class="row"><button type="button" class="chip" id="share">${T.share}</button><button type="button" class="chip" id="help">${T.ux.help}</button></div>
        <p class="credit">${T.creditNight}</p>
      </div></div>`;
    $('#haze').addEventListener('input', e => {
      state.haze = e.target.value / 100; state.hazeAuto = false;
      countStars(); skyDirty = true; fillCard();
    });
    $('#lines').addEventListener('click', () => { state.lines = !state.lines; skyDirty = true; fillCard(); });
    $('#tonight').addEventListener('click', () => {
      state.hazeAuto = true;
      state.haze = 0.78; setHaze();
      countStars(); skyDirty = true; fillCard();
    });
    $('#compass').addEventListener('click', () => setCompass(!state.compass));
  } else {
    card.innerHTML = `
      <div class="card-head"><h2 id="d-title"></h2><div class="btns">
        <button type="button" id="back" class="icon-btn" aria-label="${T.back}" hidden>${CROSS}</button>
        <button type="button" id="fold" class="more-btn"><span id="fold-t"></span>${CHEVRON}</button></div></div>
      <div class="wxrow" id="d-wx" hidden><b id="d-temp"></b><div class="wx-t"><strong id="d-wxt"></strong><span id="d-feels"></span></div><div class="vane" id="vane" hidden><svg viewBox="-24 -24 48 48" aria-hidden="true"><circle r="21"/><g id="vane-d"><g class="sway"><path d="M0 -15L7 8L0 3L-7 8z"/></g></g></svg><span id="vane-t"></span></div></div>
      <p class="cap" id="d-cap"></p>
      <div class="lead"><div class="aqi" id="d-aqi">&ndash;</div><div class="lead-t"><strong id="d-cat"></strong><span id="d-sub"></span></div></div>
      <p id="d-advice" class="small"></p>
      <p id="d-hint" class="small dim" hidden></p>
      <button type="button" class="cta" id="d-me" hidden></button>
      <div class="xt" id="d-xt" hidden></div>
      <div class="layer" id="d-layer"><span>${T.x.layer}</span><button type="button" class="chip${state.layer === 'temp' ? '' : ' on'}" data-layer="air">${T.x.layerAir}</button><button type="button" class="chip${state.layer === 'temp' ? ' on' : ''}" data-layer="temp">${T.x.layerTemp}</button></div>
      <div class="legend" id="d-legend"></div>
      <div id="you" hidden></div>
      <div class="alert" id="alert" hidden></div>
      <p class="credit-mini"><i class="live-dot"></i><span id="d-live"></span><span class="cr-x"> ${osmTiles ? T.creditOsm : T.creditMini}</span></p>
      <div class="fold-body"><div class="fold-in">
        <p class="dim small" id="d-foot"></p>
        <div id="more"></div>
        <div class="row"><button type="button" class="chip" id="share">${T.share}</button><button type="button" class="chip" id="help">${T.ux.help}</button></div>
        <p class="credit">${T.creditDay}</p>
      </div></div>`;
    if (osmTiles) $('#tile-credit').innerHTML = T.creditOsm;
    $('#back').addEventListener('click', () => { if (state.sub != null) selectSub(null); else selectArea(null); });
  }
  $('#fold').addEventListener('click', () => {
    state.folded = !state.folded;
    card.classList.toggle('folded', state.folded);
    $('#fold').setAttribute('aria-expanded', String(!state.folded));
    $('#fold-t').textContent = state.folded ? T.more : T.less;
    card.scrollTop = 0;
    card.dataset.moving = '1';
    setTimeout(() => { delete card.dataset.moving; layoutSky(); }, 620);
    fillMore();
    const box = $('#more');
    if (!state.folded && box) { box.classList.add('opening'); setTimeout(() => box.classList.remove('opening'), 1700); }
    if (!state.folded && state.view === 'night') refreshIss();
  });
}

// numbers roll to their new value instead of jumping
function countTo(el, to) {
  if (el._to === to && el._lang === lang) return;
  const from = el._lang === lang && Number.isFinite(el._shown) ? el._shown : 0;
  el._to = to; el._lang = lang;
  if (reduceMotion) { el._shown = to; el.textContent = T.n(to); return; }
  const t0 = performance.now(), run = ++el._run || (el._run = 1);
  const step = now => {
    if (el._run !== run || !el.isConnected) return;
    const k = clamp((now - t0) / 900, 0, 1);
    el._shown = Math.round(lerp(from, to, ease3(k)));
    el.textContent = T.n(el._shown);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const num = (v, d = 0) => v == null || !Number.isFinite(v) ? '&ndash;' : T.n(v.toFixed(d));
const phaseIdx = p => (p < 12 || p > 348) ? 0 : p < 78 ? 1 : p < 102 ? 2 : p < 168 ? 3 : p < 192 ? 4 : p < 258 ? 5 : p < 282 ? 6 : 7;
function nextShower(now) {
  const t = dhaka(now), m = t.getUTCMonth() + 1, d = t.getUTCDate();
  const s = SHOWERS.find(x => x[0] > m || (x[0] === m && x[1] >= d)) || SHOWERS[0];
  return T.shower(s, s[1], s[0] - 1);
}
const placeWords = b => T.place(dirWord(b.az), b.alt);

function youLine() {
  if (!state.here) return '';
  if (state.inDhaka) return state.view === 'night' ? T.youSky(state.near) : T.youMap(state.near);
  const diff = Math.round((360 + new Date().getTimezoneOffset()) / 6) / 10;
  return T.youAway(Math.round(state.here.km / 10) * 10, diff);
}

function fillCard() {
  const now = new Date();
  card.classList.toggle('folded', state.folded);
  $('#fold').setAttribute('aria-expanded', String(!state.folded));
  $('#fold-t').textContent = state.folded ? T.more : T.less;
  const you = $('#you'), yl = youLine();
  you.hidden = !yl; you.textContent = yl;
  const al = $('#alert');
  const viaMet = !state.dataError && state.data && state.data.city.src === 'met';
  al.hidden = !state.dataError && !viaMet; al.classList.toggle('note', viaMet);
  al.textContent = viaMet ? T.metNote : !state.dataError ? '' : state.dataError === 'stale' ? T.stale(state.dataAt) : T.err[state.dataError];

  if (state.view === 'night') {
    $('#n-now').hidden = !state.skyShift; $('#n-now2').hidden = !state.skyShift;
    $('#n-title').textContent = state.skyShift ? T.tt.title(state.skyTime) : state.skyLive
      ? (placeNow().mine ? T.skyNowYou(placeNow()) : T.skyNow(placeNow()))
      : (placeNow().mine ? T.skyTonightYou(placeNow(), state.skyTime) : T.skyTonight(placeNow(), state.skyTime));
    const mo = sky.moon;
    if (mo) {
      const pct = T.n(Math.round(mo.frac * 100));
      if (mo.alt > 0) $('#n-moon').textContent = T.moonUp(pct, placeWords(mo));
      else {
        const r = A.SearchRiseSet('Moon', observer(), +1, state.skyTime, 2);
        $('#n-moon').textContent = T.moonDown(pct, r && r.date);
      }
      const g = $('#moonglyph').getContext('2d');
      g.clearRect(0, 0, 92, 92);
      drawMoon(g, 46, 46, 40, mo.frac, mo.phase < 180 ? 0 : Math.PI, '#1b2138');
    }
    const up = sky.bodies.filter(b => b.alt > 4).sort((a, b) => a.mag - b.mag);
    $('#n-planets').textContent = up.length ? T.planets(up.map(b => ({ name: T.body(b.name), where: placeWords(b) }))) : T.noPlanets;
    { // the things worth finding right now, one tap each
      const picks = [];
      if (mo && mo.alt > 0) picks.push(['moon', T.ux.moon]);
      up.slice(0, 4).forEach(b => picks.push([`planet:${b.name}`, T.body(b.name)]));
      const st = SKY.N.map(([i, name]) => { const nm = T.star(name); return { i, name: Array.isArray(nm) ? nm[0] : nm, mag: starMag[i], u: starHor[i * 3 + 2] }; }).filter(x => x.name && x.u > 0.17).sort((a, b) => a.mag - b.mag);
      for (const x of st) { if (picks.length >= 6) break; picks.push([`star:${x.i}`, x.name]); }
      const sig = picks.map(x => x.join('=')).join('|'), fb = $('#n-find');
      if (fb.dataset.sig !== sig) { fb.dataset.sig = sig; fb.innerHTML = picks.map(([k, n]) => `<button type="button" class="chip k-${k.split(':')[0]}" data-sky="${k}">${n}</button>`).join(''); }
      $('#n-findcap').textContent = T.ux.findCap; $('#n-findcap').hidden = fb.hidden = !picks.length;
    }
    const hz = $('#haze');
    if (document.activeElement !== hz) hz.value = Math.round(state.haze * 100);
    const prh = placeReading(), aqi = prh && prh.aqi != null ? prh.aqi : null;
    $('#n-hazeinfo').textContent = state.hazeAuto ? (aqi != null ? T.hazeAqi(T.n(Math.round(aqi))) : T.hazeTypical) : T.hazeYou;
    $('#tonight').hidden = state.hazeAuto;
    const round = v => v < 30 ? v : Math.round(v / 5) * 5;
    $('#n-count').textContent = state.haze < 0.04 ? T.countClear(T.big(round(sky.clear))) : T.count(T.big(round(sky.visible)));
    const lb = $('#lines');
    lb.setAttribute('aria-pressed', String(state.lines));
    lb.textContent = state.lines ? T.hideLines : T.showLines;
    $('#compass').hidden = !(state.inDhaka && canOrient());
    const prc = placeReading(), cloud = prc && prc.cloud != null ? Math.round(prc.cloud) : null;
    const bits = [];
    if (cloud != null) bits.push(cloud > 70 ? T.cloudHeavy(T.n(cloud)) : cloud > 25 ? T.cloudSome(T.n(cloud)) : T.cloudNone);
    if (mo) bits.push(T.moonPhase[phaseIdx(mo.phase)]);
    bits.push(nextShower(now));
    if (state.sun && state.sun.rise && state.sun.night) bits.push(T.dayBack(state.sun.rise));
    $('#n-foot').textContent = bits.join(' ');
    layoutSky();
    return;
  }

  const sel = state.selected != null ? AREAS[state.selected] : null;
  const subP = state.sub != null && UPZ ? subPlace(state.sub) : null;
  const r = subP ? placeReading() : state.data ? (sel ? state.data.areas[sel.i] : state.data.city) : null;
  $('#back').hidden = !sel;
  { const tg = wikiTarget(); if (tg) loadWiki(tg); }   // words only: no picture is ever fetched
  $('#d-title').innerHTML = subP ? `${lang === 'bn' ? subP.bn : subP.name}<span class="alt">${T.distOf(subP.dist)}</span>` : sel ? `${T.area(sel)}<span class="alt">${T.divOf(sel)}</span>` : T.cityNow;
  const box = $('#d-aqi');
  if (!r) {
    box.innerHTML = '&ndash;'; box.style.removeProperty('--c'); box.classList.remove('dark');
    $('#d-cat').textContent = subP ? T.upzLoad : state.dataError ? T.noData : T.loading;
    $('#d-sub').textContent = '';
    $('#d-advice').textContent = '';
  } else {
    if (r.aqi != null) {
      const info = aqiInfo(r.aqi);
      countTo(box, Math.round(r.aqi));
      box.style.setProperty('--c', info.color); box.classList.toggle('dark', info.dark);
      $('#d-cat').textContent = info.label;
      $('#d-advice').textContent = sel ? info.advice : '';
    } else {
      box.innerHTML = '&ndash;'; box.style.removeProperty('--c'); box.classList.remove('dark');
      $('#d-cat').textContent = T.noAir;
      $('#d-advice').textContent = '';
    }
    $('#d-sub').textContent = !sel ? T.typical : r.temp != null ? T.ux.aqWhat : T.aqiOnly;
  }
  { const hasWx = !!(sel && r && r.temp != null);
    $('#d-wx').hidden = !hasWx;
    if (hasWx) { $('#d-temp').textContent = `${T.n(Math.round(r.temp))}°`; $('#d-wxt').textContent = capFirst(wxText(r.code)); $('#d-feels').textContent = [r.feels != null ? T.ux.feels(T.n(Math.round(r.feels))) : '', r.hum != null ? T.ux.hum(T.n(Math.round(r.hum))) : ''].filter(Boolean).join(', '); }
    $('#d-cap').textContent = T.ux.aqCap;
    const me = $('#d-me'); me.hidden = !!sel || !!state.here; me.textContent = T.ux.myArea;
    $('#d-legend').innerHTML = legendHtml(); }
  $('#d-live').textContent = !state.dataAt ? '' : state.dataError === 'stale' ? T.notLive(state.dataAt) : T.live(state.dataAt);
  { const dot = document.querySelector('#card .live-dot'); if (dot) dot.style.opacity = state.dataError === 'stale' ? 0.25 : ''; }
  const hint = $('#d-hint'); hint.hidden = !(sel && !subP); hint.textContent = T.tapUpz;
  const xt = $('#d-xt'), c0 = state.data && state.data.city;
  xt.hidden = !!sel || !c0 || c0.clean == null;
  if (!xt.hidden) {
    const tile = (k, i, val) => i == null ? '' : `<button type="button" data-go="${i}"><span>${T.extremes[k]}</span><b>${T.area(AREAS[i])}</b><i>${val}</i></button>`;
    const A2 = state.data.areas;
    xt.innerHTML = tile(0, c0.hot, c0.hot != null ? `${T.n(Math.round(A2[c0.hot].temp))}°` : '') + tile(1, c0.cold, c0.cold != null ? `${T.n(Math.round(A2[c0.cold].temp))}°` : '')
      + tile(2, c0.clean, aqiPill(A2[c0.clean].aqi)) + tile(3, c0.dirty, aqiPill(A2[c0.dirty].aqi));
  }
  const vane = $('#vane');
  vane.hidden = !(sel && r && r.wind != null);
  if (sel && r && r.wind != null) {
    $('#vane-d').style.transform = `rotate(${Math.round(r.windDir + 180)}deg)`;
    $('#vane-t').textContent = `${T.n(Math.round(r.wind))}${T.kmh}`;
    vane.setAttribute('aria-label', T.windFrom(T.n(Math.round(r.wind)), dirWord(r.windDir)));
    vane.setAttribute('role', 'img');
    vane.style.setProperty('--gust', `${clamp(3.2 - r.wind * 0.08, 1, 3.2).toFixed(2)}s`);
  }
  const bits = [];
  if (!sel && state.data) {
    const wet = state.data.city.wet.map(i => T.area(AREAS[i]));
    if (state.data.city.hasWx && (wet.length || state.data.city.src !== 'met')) bits.push(wet.length ? T.rainIn(wet.slice(0, 4), Math.max(0, wet.length - 4)) : T.noRain);
    bits.push(T.tap);
  }
  if (state.dataAt) bits.push(T.updated(state.dataAt));
  if (state.sun) {
    if (state.sun.night && state.sun.rise) bits.push(T.nightNow(state.sun.rise));
    else if (state.sun.set) bits.push(T.sunset(state.sun.set));
  }
  $('#d-foot').textContent = bits.join(' ');
}
function renderCard() {
  if (!state.view) return;
  if (cardView !== state.view) buildCard();
  fillCard();
  fillMore();
}

/* ------------------------------------------------------------------ */
/* Everything behind the "More" button                                 */
/* ------------------------------------------------------------------ */
const EN_DAY3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const BN_CAL = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];
const EN_CAL = ['Boishakh', 'Joishtho', 'Ashar', 'Srabon', 'Bhadro', 'Ashwin', 'Kartik', 'Ogrohayon', 'Poush', 'Magh', 'Falgun', 'Choitro'];

Object.assign(LANG.en, {
  more: 'More', less: 'Less',
  date: d => { const t = dhaka(d); return `${t.getUTCDate()} ${EN_MONTHS[t.getUTCMonth()]}`; },
  wday: d => EN_DAY3[dhaka(d).getUTCDay()],
  hour: d => `${pad2(dhaka(d).getUTCHours())}:00`,
  h24: 'Next 24 hours', h7: 'Next 7 days', hAir: 'Air in detail', hSun: 'Sun and sky today', hCal: 'Bangla calendar', hQuake: 'Recent earthquakes in the region',
  findHint: 'Tap a name and the sky turns to it.',
  hTimeline: "Tonight's timeline", hPlanets: 'Planets', hMoon: 'The Moon', hSoon: 'Coming up', hStars: 'Brightest stars up now', hIss: 'Space station',
  wxShort: ['Clear', 'Mostly clear', 'Some cloud', 'Overcast', 'Fog', 'Drizzle', 'Rain', 'Snow', 'Showers', 'Snow showers', 'Thunderstorm', 'Thunderstorm with hail'],
  chance: p => `${p}% chance of rain`, year: y => String(y),
  today: 'Today', rain: 'rain', legend24: 'Each column: temperature, chance of rain, air quality index.',
  cleanest: (t, v) => `Cleanest air in the next 24 hours: around ${t}, AQI ${v}.`, dirtiest: (t, v) => `Worst: around ${t}, AQI ${v}.`,
  facts2: ['Gusts', 'Pressure', 'Cloud'], hpa: ' hPa',
  who: x => `PM2.5 is about ${x} times the level the WHO advises as a daily average (15 µg/m³).`,
  whoOk: 'PM2.5 is within the level the WHO advises as a daily average (15 µg/m³).',
  best: (a, v) => `Cleanest neighbourhood now: ${a}, AQI ${v}.`, worst: (a, v) => `Most polluted: ${a}, AQI ${v}.`,
  sunFacts: ['Sunrise', 'Sunset', 'Day length', 'UV index now', 'UV peak today', 'Visibility', 'Dew point', 'Sun height now'],
  dayLen: (h, m) => `${h} h ${m} min`, km: ' km', below: 'below horizon',
  uvCat: ['low', 'moderate', 'high', 'very high', 'extreme'],
  cal: (b, season) => `Today is ${b.day} ${EN_CAL[b.month]} ${b.year}, in ${['Grishmo, the summer', 'Borsha, the monsoon', 'Shorot, the autumn', 'Hemonto, the late autumn', 'Sheet, the winter', 'Boshonto, the spring'][season]}.`,
  mag: v => `M ${v}`, quake: (km, dir, ago) => `${km} km ${dir} of Dhaka, ${ago}`,
  ago: n => n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`,
  noQuake: 'No earthquake of magnitude 4 or more within 700 km in the last 60 days.', quakeSrc: 'Source: USGS.', quakeFail: 'The earthquake list did not load.',
  line: ['Sunset', 'Fully dark', 'Moonrise', 'Moonset', 'First light', 'Sunrise'],
  planetUp: (n, where, t) => `${where}, sets ${t}`, planetDown: t => `below the horizon, rises ${t}`,
  moonFacts: ['Phase', 'Lit', 'Age', 'Distance', 'Next full moon', 'Next new moon'], days: v => `${v} days`,
  phases: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
  eclipse: (kind, date) => `Next lunar eclipse visible from Dhaka: ${kind}, ${date}.`, eclKind: { partial: 'partial', total: 'total' },
  turn: ['March equinox, day and night equal', 'June solstice, the longest day', 'September equinox, day and night equal', 'December solstice, the shortest day'],
  turnLine: (name, date) => `${name}: ${date}.`,
  issFar: km => `The International Space Station is ${km} km from Dhaka right now, below the horizon.`,
  issUp: (dir, alt, lit) => `The space station is above Dhaka's horizon now: look ${dir}, ${alt}° up. ${lit ? 'It is in sunlight, so it may show as a steady moving light.' : "It is in Earth's shadow, so it cannot be seen."}`,
  issNone: "The space station's position has not loaded yet.", issSrc: 'Position from wheretheiss.at.', issName: 'Space station'
});
Object.assign(LANG.bn, {
  more: 'আরও তথ্য', less: 'কম দেখান',
  date: d => { const t = dhaka(d); return `${bnNum(t.getUTCDate())} ${BN_MONTHS[t.getUTCMonth()]}`; },
  wday: d => BN_DAYS[dhaka(d).getUTCDay()],
  hour: d => { const h = dhaka(d).getUTCHours(); return `${bnPeriod(h)} ${bnNum(h % 12 || 12)}টা`; },
  h24: 'সামনের ২৪ ঘণ্টা', h7: 'সামনের ৭ দিন', hAir: 'বাতাসের খুঁটিনাটি', hSun: 'আজকের সূর্য আর আকাশ', hCal: 'বাংলা তারিখ', hQuake: 'আশপাশের সাম্প্রতিক ভূমিকম্প',
  findHint: 'নামে চাপ দিলে আকাশ সেদিকে ঘুরে যাবে।',
  hTimeline: 'আজ রাতের সময়সূচি', hPlanets: 'গ্রহ', hMoon: 'চাঁদ', hSoon: 'সামনে যা আসছে', hStars: 'এখন আকাশের উজ্জ্বলতম তারা', hIss: 'মহাকাশ স্টেশন',
  wxShort: ['আকাশ পরিষ্কার', 'আকাশ প্রায় পরিষ্কার', 'হালকা মেঘ', 'আকাশ মেঘলা', 'কুয়াশা', 'গুঁড়ি গুঁড়ি বৃষ্টি', 'বৃষ্টি', 'তুষার', 'থেমে থেমে বৃষ্টি', 'তুষার', 'বজ্রসহ বৃষ্টি', 'শিলা আর বজ্রসহ বৃষ্টি'],
  chance: p => `বৃষ্টির সম্ভাবনা ${p}%`, year: y => bnNum(y),
  today: 'আজ', rain: 'বৃষ্টি', legend24: 'প্রতি ঘরে: তাপমাত্রা, বৃষ্টির সম্ভাবনা, বাতাসের মান।',
  cleanest: (t, v) => `সামনের ২৪ ঘণ্টায় বাতাস সবচেয়ে ভালো থাকবে ${t} নাগাদ, একিউআই ${v}।`, dirtiest: (t, v) => `সবচেয়ে খারাপ থাকবে ${t} নাগাদ, একিউআই ${v}।`,
  facts2: ['দমকা হাওয়া', 'বায়ুচাপ', 'মেঘ'], hpa: ' hPa',
  who: x => `বিশ্ব স্বাস্থ্য সংস্থা দিনে গড়ে যতটা পিএম ২.৫ সহনীয় বলে (১৫ µg/m³), এখন আছে তার প্রায় ${x} গুণ।`,
  whoOk: 'পিএম ২.৫ এখন বিশ্ব স্বাস্থ্য সংস্থার দৈনিক গড় সীমার (১৫ µg/m³) মধ্যেই আছে।',
  best: (a, v) => `এই মুহূর্তে সবচেয়ে ভালো বাতাস ${a} এলাকায়, একিউআই ${v}।`, worst: (a, v) => `সবচেয়ে খারাপ ${a} এলাকায়, একিউআই ${v}।`,
  sunFacts: ['সূর্যোদয়', 'সূর্যাস্ত', 'দিনের দৈর্ঘ্য', 'এখন ইউভি সূচক', 'আজ সর্বোচ্চ ইউভি', 'দৃষ্টিসীমা', 'শিশিরাঙ্ক', 'সূর্য এখন কত ওপরে'],
  dayLen: (h, m) => `${h} ঘণ্টা ${m} মিনিট`, km: ' কিমি', below: 'দিগন্তের নিচে',
  uvCat: ['কম', 'মাঝারি', 'বেশি', 'খুব বেশি', 'চরম'],
  cal: (b, season) => `আজ ${bnNum(b.day)} ${BN_CAL[b.month]} ${bnNum(b.year)} বঙ্গাব্দ, ${['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'][season]}কাল।`,
  mag: v => `মাত্রা ${v}`, quake: (km, dir, ago) => `ঢাকা থেকে ${km} কিমি ${dir}ে, ${ago}`,
  ago: n => n <= 0 ? 'আজ' : n === 1 ? 'গতকাল' : `${bnNum(n)} দিন আগে`,
  noQuake: 'গত ৬০ দিনে ৭০০ কিলোমিটারের মধ্যে ৪ বা তার বেশি মাত্রার কোনো ভূমিকম্প হয়নি।', quakeSrc: 'সূত্র: ইউএসজিএস।', quakeFail: 'ভূমিকম্পের তালিকা আনা যায়নি।',
  line: ['সূর্যাস্ত', 'পুরো অন্ধকার', 'চন্দ্রোদয়', 'চন্দ্রাস্ত', 'ভোরের প্রথম আলো', 'সূর্যোদয়'],
  planetUp: (n, where, t) => `${where}, ডুববে ${t}`, planetDown: t => `দিগন্তের নিচে, উঠবে ${t}`,
  moonFacts: ['দশা', 'আলোকিত', 'বয়স', 'দূরত্ব', 'পরের পূর্ণিমা', 'পরের অমাবস্যা'], days: v => `${v} দিন`,
  phases: ['অমাবস্যা', 'শুক্লপক্ষের সরু চাঁদ', 'শুক্লপক্ষের অর্ধচন্দ্র', 'পূর্ণিমার আগের চাঁদ', 'পূর্ণিমা', 'পূর্ণিমার পরের চাঁদ', 'কৃষ্ণপক্ষের অর্ধচন্দ্র', 'কৃষ্ণপক্ষের সরু চাঁদ'],
  eclipse: (kind, date) => `ঢাকা থেকে দেখা যাবে এমন পরের চন্দ্রগ্রহণ: ${kind}, ${date}।`, eclKind: { partial: 'আংশিক', total: 'পূর্ণগ্রাস' },
  turn: ['দিন আর রাত সমান (মার্চ)', 'বছরের সবচেয়ে বড় দিন', 'দিন আর রাত সমান (সেপ্টেম্বর)', 'বছরের সবচেয়ে ছোট দিন'],
  turnLine: (name, date) => `${name}: ${date}।`,
  issFar: km => `আন্তর্জাতিক মহাকাশ স্টেশন এই মুহূর্তে ঢাকা থেকে ${km} কিলোমিটার দূরে, দিগন্তের নিচে।`,
  issUp: (dir, alt, lit) => `মহাকাশ স্টেশন এখন ঢাকার আকাশে: ${dir} দিকে, দিগন্ত থেকে ${alt}° ওপরে। ${lit ? 'এটি এখন সূর্যের আলোয় আছে, তাই স্থির আলোর একটা চলন্ত বিন্দুর মতো চোখে পড়তে পারে।' : 'এটি এখন পৃথিবীর ছায়ায়, তাই দেখা যাবে না।'}`,
  issNone: 'মহাকাশ স্টেশনের অবস্থান এখনো জানা যায়নি।', issSrc: 'অবস্থানের তথ্য wheretheiss.at থেকে।', issName: 'মহাকাশ স্টেশন'
});

// Bangladesh's national Bangla calendar as revised in 2019: six months of 31 days,
// five of 30, and Falgun with 29 (30 when its February is a leap one). The year turns on 14 April.
function banglaDate(d) {
  const t = dhaka(d), y = t.getUTCFullYear();
  const cur = Date.UTC(y, t.getUTCMonth(), t.getUTCDate());
  const baseYear = cur >= Date.UTC(y, 3, 14) ? y : y - 1;
  let n = Math.round((cur - Date.UTC(baseYear, 3, 14)) / 864e5);
  const fy = baseYear + 1, leap = (fy % 4 === 0 && fy % 100 !== 0) || fy % 400 === 0;
  const len = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  let m = 0;
  while (m < 11 && n >= len[m]) { n -= len[m]; m++; }
  return { day: n + 1, month: m, year: baseYear - 593, season: Math.floor(m / 2) };
}

/* extra live data: the city's hourly and daily outlook, tremors, the space station */
const fcUrl = () => `https://api.open-meteo.com/v1/forecast?latitude=${state.obs.lat.toFixed(2)}&longitude=${state.obs.lon.toFixed(2)}&hourly=temperature_2m,precipitation_probability,weather_code,uv_index,visibility,dew_point_2m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&forecast_days=7&timezone=Asia%2FDhaka`;
const aqhUrl = () => `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${state.obs.lat.toFixed(2)}&longitude=${state.obs.lon.toFixed(2)}&hourly=us_aqi,pm2_5&forecast_days=3&timezone=Asia%2FDhaka`;
const localTime = s => new Date(`${s.length <= 10 ? s + 'T00:00' : s}:00+06:00`);

async function refreshOutlook() {
  const [fc, aq] = await Promise.allSettled([getJson(fcUrl()), getJson(aqhUrl())]);
  if (fc.status === 'fulfilled' && fc.value[0].hourly) {
    const h = fc.value[0].hourly, d = fc.value[0].daily || { time: [] };
    state.fc = {
      hours: h.time.map((t, i) => ({ t: localTime(t), temp: h.temperature_2m[i], pop: h.precipitation_probability ? h.precipitation_probability[i] : null, code: h.weather_code[i], uv: h.uv_index ? h.uv_index[i] : null, vis: h.visibility ? h.visibility[i] : null, dew: h.dew_point_2m ? h.dew_point_2m[i] : null })),
      days: d.time.map((t, i) => ({ t: localTime(t), code: d.weather_code[i], max: d.temperature_2m_max[i], min: d.temperature_2m_min[i], pop: d.precipitation_probability_max ? d.precipitation_probability_max[i] : null, uv: d.uv_index_max ? d.uv_index_max[i] : null }))
    };
  } else {
    try { const o = state.obs; state.fc = metOutlook(await metFor('obs', o.lat, o.lon, true)); } catch (e) { /* both sources are down: the section stays empty */ }
  }
  if (aq.status === 'fulfilled' && aq.value[0].hourly) {
    const h = aq.value[0].hourly;
    state.aqh = h.time.map((t, i) => ({ t: localTime(t), aqi: h.us_aqi[i], pm: h.pm2_5 ? h.pm2_5[i] : null })).filter(x => x.aqi != null);
  }
  fillMore();
}
async function refreshQuakes() {
  try {
    const since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
    const res = await fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${CENTER.lat}&longitude=${CENTER.lon}&maxradiuskm=700&minmagnitude=4&starttime=${since}&orderby=time&limit=4`);
    const j = await res.json();
    state.quakes = (j.features || []).map(f => ({ mag: f.properties.mag, place: f.properties.place || '', t: new Date(f.properties.time), lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], depth: f.geometry.coordinates[2] }));
  } catch (e) { if (!state.quakes) state.quakes = 'fail'; }
  fillMore();
}
function bearing(a, b) {
  const y = Math.sin((b.lon - a.lon) * D2R) * Math.cos(b.lat * D2R);
  const x = Math.cos(a.lat * D2R) * Math.sin(b.lat * D2R) - Math.sin(a.lat * D2R) * Math.cos(b.lat * D2R) * Math.cos((b.lon - a.lon) * D2R);
  return (Math.atan2(y, x) * R2D + 360) % 360;
}
// where a satellite sits in the observer's sky, on a round Earth
function satLook(o, s) {
  const R = 6371, ecef = (lat, lon, r) => [r * Math.cos(lat * D2R) * Math.cos(lon * D2R), r * Math.cos(lat * D2R) * Math.sin(lon * D2R), r * Math.sin(lat * D2R)];
  const a = ecef(o.lat, o.lon, R), b = ecef(s.lat, s.lon, R + s.alt);
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]);
  const up = [a[0] / R, a[1] / R, a[2] / R];
  const east = [-Math.sin(o.lon * D2R), Math.cos(o.lon * D2R), 0];
  const north = [-Math.sin(o.lat * D2R) * Math.cos(o.lon * D2R), -Math.sin(o.lat * D2R) * Math.sin(o.lon * D2R), Math.cos(o.lat * D2R)];
  const dot = v => (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / len;
  const e = dot(east), n = dot(north), u = dot(up);
  return { e, n, u, alt: Math.asin(clamp(u, -1, 1)) * R2D, az: (Math.atan2(e, n) * R2D + 360) % 360, ground: haversine(o, s) };
}
async function refreshIss() {
  if (state.view !== 'night' || document.hidden) return;
  try {
    const res = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
    const j = await res.json();
    if (typeof j.latitude !== 'number') throw new Error('no position');
    state.iss = { lat: j.latitude, lon: j.longitude, alt: j.altitude, lit: j.visibility === 'daylight', vel: j.velocity, at: Date.now() };
    skyDirty = true;
  } catch (e) { /* keep the last known position */ }
  const el = $('#m-iss');
  if (el) el.textContent = issLine();
}
function issLine() {
  if (!state.iss || Date.now() - state.iss.at > 5 * 60000) return T.issNone;
  const look = satLook(state.obs, state.iss);
  if (look.alt > 0) return T.issUp(dirWord(look.az), T.n(Math.round(look.alt)), state.iss.lit, placeNow());
  return T.issFar(T.big(Math.round(look.ground / 10) * 10), placeNow());
}

/* builders */
let navKeys = [];
const secKey = title => ({ [T.h24]: 'h24', [T.h7]: 'week', [T.hAir]: 'air', [T.hSun]: 'sun', [T.hQuake]: 'quake', [T.hTimeline]: 'night', [T.hPlanets]: 'planets', [T.hMoon]: 'moon', [T.hSoon]: 'soon', [T.hStars]: 'stars', [T.hIss]: 'iss', [T.hPrayer]: 'pray', [T.hCalendar]: 'cal', [T.hCompass]: 'comp' })[title];
const sec = (title, body) => { if (!body) return ''; const k = secKey(title); if (k) navKeys.push(k); return `<section class="sec"${k ? ` id="s-${k}"` : ''}><h3>${title}</h3>${body}</section>`; };
const kv = pairs => `<dl class="facts">${pairs.filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const chip = v => { const i = aqiInfo(v); return `<i class="mini${i.dark ? ' dark' : ''}" style="--c:${i.color}">${T.n(Math.round(v))}</i>`; };
const nearest = (list, t) => list && list.length ? list.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a) : null;
const wxShort = c => { const i = WX_STEPS.findIndex(x => c <= x); return T.wxShort[i < 0 ? 3 : i]; };
const uvWord = v => T.uvCat[v < 3 ? 0 : v < 6 ? 1 : v < 8 ? 2 : v < 11 ? 3 : 4];

function dayMore() {
  const now = new Date(), out = [];
  const sel = state.selected != null ? AREAS[state.selected] : null;
  const r = placeReading();
  if (sel) out.push(aboutSec(sel));

  if (r) {
    out.push(kv([
      [T.facts[0], `${num(r.temp)}<small>${T.degC}</small>`], [T.facts[1], `${num(r.feels)}<small>${T.degC}</small>`], [T.facts[2], `${num(r.hum)}<small>%</small>`],
      [T.facts[3], `${num(r.wind)}<small>${T.kmh}${r.wind != null ? ' ' + T.ux.from(dirWord(r.windDir)) : ''}</small>`],
      r.gust != null && [T.facts2[0], `${num(r.gust)}<small>${T.kmh}</small>`],
      r.pres != null && [T.facts2[1], `${num(r.pres)}<small>${T.hpa}</small>`],
      [T.facts[4], `${num(r.rain, 1)}<small>${T.mm}</small>`], [T.facts2[2], `${num(r.cloud)}<small>%</small>`], [T.facts[5], `${num(r.pm25)}<small> µg/m³</small>`]
    ]));
  }

  if (state.fc) {
    const hrs = state.fc.hours.filter(h => h.t.getTime() >= now.getTime() - 30 * 60000).filter((h, i) => i % 2 === 0).slice(0, 12);
    if (hrs.length) {
      const cells = hrs.map(h => {
        const q = nearest(state.aqh, h.t);
        return `<li data-hr="${h.t.getTime()}"><span>${T.hour(h.t)}</span><b>${T.n(Math.round(h.temp))}°</b><span>${h.pop != null ? `${T.rain} ${T.n(Math.round(h.pop))}%` : wxText(h.code)}</span>${q && Math.abs(q.t - h.t) < 2 * 3600e3 ? chip(q.aqi) : ''}</li>`;
      }).join('');
      let extra = '';
      if (state.aqh) {
        const win = state.aqh.filter(x => x.t >= now && x.t <= now.getTime() + 24 * 3600e3);
        if (win.length > 3) {
          const lo = win.reduce((a, b) => b.aqi < a.aqi ? b : a), hi = win.reduce((a, b) => b.aqi > a.aqi ? b : a);
          const wh = t => `${dayNo(t) !== dayNo(now) ? `${T.x.tmr} ` : ''}${T.hour(t)}`;
          extra = `<p class="small">${T.cleanest(wh(lo.t), T.n(Math.round(lo.aqi)))} ${T.dirtiest(wh(hi.t), T.n(Math.round(hi.aqi)))}</p>`;
        }
      }
      out.push(sec(T.h24, `${spark24(now)}<ul class="hours" tabindex="0" aria-label="${T.h24}">${cells}</ul><p class="dim small">${T.legend24}</p>${extra}`));
    }
    if (state.fc.days.length) {
      out.push(sec(T.h7, `<ul class="week">${state.fc.days.map((d, i) => `<li><span>${dayNo(d.t) === dayNo(new Date()) ? T.today : T.wday(d.t)}</span><span class="dim">${wxShort(d.code)}${d.pop != null && d.pop >= 20 ? (isRainCode(d.code) ? `, ${T.n(Math.round(d.pop))}%` : `, ${T.chance(T.n(Math.round(d.pop)))}`) : ''}</span><b>${T.n(Math.round(d.min))}° / ${T.n(Math.round(d.max))}°</b></li>`).join('')}</ul>`));
    }
  }

  if (r && r.pm25 != null) {
    const ratio = r.pm25 / 15;
    let body = kv([[T.ux.poll[0], num(r.pm25)], [T.ux.poll[1], num(r.pm10)], r.no2 != null && [T.ux.poll[2], num(r.no2)], r.o3 != null && [T.ux.poll[3], num(r.o3)], r.so2 != null && [T.ux.poll[4], num(r.so2)], r.co != null && [T.ux.poll[5], num(r.co)]]).replace('class="facts"', 'class="facts two"');
    body += `<p class="dim small">${T.ux.pollUnit}</p><p class="small">${ratio > 1.05 ? T.who(T.n(ratio.toFixed(1))) : T.whoOk}</p>`;
    if (!sel) {
      const ranked = AREAS.filter(a => state.data.areas[a.i] && state.data.areas[a.i].aqi != null).sort((a, b) => state.data.areas[a.i].aqi - state.data.areas[b.i].aqi);
      if (ranked.length > 1) {
        const lo = ranked[0], hi = ranked[ranked.length - 1];
        body += `<p class="small">${T.best(T.area(lo), T.n(Math.round(state.data.areas[lo.i].aqi)))} ${T.worst(T.area(hi), T.n(Math.round(state.data.areas[hi.i].aqi)))}</p>`;
      }
    }
    body += aqiKey();
    out.push(sec(T.hAir, body));
  }

  // sun and sky, for today's date in Dhaka
  const t0 = dhaka(now), midnight = new Date(Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth(), t0.getUTCDate()) - 6 * 3600e3);
  const rise = A.SearchRiseSet('Sun', observer(), +1, midnight, 1), set = A.SearchRiseSet('Sun', observer(), -1, midnight, 1);
  const hNow = state.fc ? nearest(state.fc.hours, now) : null, alt = sunAltNow(now);
  const pairs = [];
  if (rise && set) {
    const mins = Math.round((set.date - rise.date) / 60000);
    pairs.push([T.sunFacts[0], T.time(rise.date)], [T.sunFacts[1], T.time(set.date)], [T.sunFacts[2], T.dayLen(T.n(Math.floor(mins / 60)), T.n(mins % 60))]);
  }
  if (rise && set) {
    const pt0 = prayerTimes(dayNo(now)), gold = pt0 && A.SearchAltitude('Sun', observer(), -1, pt0.noon, 1, 6);
    const yr = A.SearchRiseSet('Sun', observer(), +1, new Date(midnight.getTime() - 864e5), 1), ys = A.SearchRiseSet('Sun', observer(), -1, new Date(midnight.getTime() - 864e5), 1);
    if (pt0) pairs.push([T.sunFacts2[0], T.time(pt0.noon)]);
    if (gold && gold.date < set.date) pairs.push([T.sunFacts2[1], `<small class="word">${T.time(gold.date)}</small>`]);
    if (yr && ys) pairs.push([T.sunFacts2[2], `<small class="word">${T.dayDiff(Math.round(((set.date - rise.date) - (ys.date - yr.date)) / 1000))}</small>`]);
  }
  if (hNow && hNow.uv != null) pairs.push([T.sunFacts[3], `${T.n(hNow.uv.toFixed(1))}<small> ${uvWord(hNow.uv)}</small>`]);
  if (state.fc && state.fc.days[0] && state.fc.days[0].uv != null) pairs.push([T.sunFacts[4], `${T.n(state.fc.days[0].uv.toFixed(1))}<small> ${uvWord(state.fc.days[0].uv)}</small>`]);
  if (hNow && hNow.vis != null) pairs.push([T.sunFacts[5], `${T.n((hNow.vis / 1000).toFixed(hNow.vis < 10000 ? 1 : 0))}<small>${T.km}</small>`]);
  if (hNow && hNow.dew != null) pairs.push([T.sunFacts[6], `${T.n(Math.round(hNow.dew))}<small>${T.degC}</small>`]);
  pairs.push([T.sunFacts[7], alt > 0 ? `${T.n(Math.round(alt))}°` : `<small>${T.below}</small>`]);
  out.push(sec(T.hSun, (rise && set ? sunArc(rise.date, set.date, now) : '') + kv(pairs)));

  out.push(sec(T.hPrayer, prayerSec()));
  out.push(sec(T.hCalendar, calendarSec()));
  out.push(sec(T.hCompass, compassSec()));
  out.push(quakeSec());
  return out.join('');
}

// the Sun's day as an arc, with the Sun where it is right now
function sunArc(rise, set, now) {
  const k = clamp((now - rise) / (set - rise), 0, 1), up = now >= rise && now <= set;
  const x = 150 - 126 * Math.cos(Math.PI * k), y = 78 - 58 * Math.sin(Math.PI * k), left = (100 - k * 100).toFixed(1);
  return `<svg class="arc" viewBox="0 0 300 100" role="img" aria-label="${T.hSun}">
    <path d="M24 78 A126 58 0 0 1 276 78" pathLength="100" class="arc-way"/>
    <path d="M24 78 A126 58 0 0 1 276 78" pathLength="100" class="arc-done" style="stroke-dashoffset:${left};--left:${left}"/>
    <line x1="8" y1="78" x2="292" y2="78" class="arc-ground"/>
    ${up ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="arc-glow"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" class="arc-sun"/>` : ''}
    <text x="24" y="95" text-anchor="middle">${T.time(rise)}</text><text x="276" y="95" text-anchor="middle">${T.time(set)}</text>
  </svg>`;
}

function quakeSec() {
  if (!state.quakes) return '';
  if (state.quakes === 'fail') return sec(T.hQuake, `<p class="dim small">${T.quakeFail}</p>`);
  if (!state.quakes.length) return sec(T.hQuake, `<p class="small">${T.noQuake}</p>`);
  const today = Math.floor(dhaka(new Date()).getTime() / 864e5);
  const rows = state.quakes.slice(0, 3).map(q => {
    const km = Math.round(haversine(CENTER, q) / 10) * 10, days = today - Math.floor(dhaka(q.t).getTime() / 864e5);
    return `<li data-quake="${state.quakes.indexOf(q)}"><b>${T.mag(T.n(q.mag.toFixed(1)))}, ${quakeCls(q.mag)}</b><span>${T.quake(T.big(km), dirWord(bearing(CENTER, q)), T.ago(days))}<small lang="en">${q.place.replace(/[<>&]/g, '')}</small></span></li>`;
  }).join('');
  return sec(T.hQuake, `<ul class="quakes">${rows}</ul><p class="dim small">${T.quakeSrc}</p>`);
}

function nightMore() {
  const now = state.skyTime, o = observer(), out = [];
  // a date further off than this year carries its year
  const dateY = d => `${T.date(d)}${dhaka(d).getUTCFullYear() !== dhaka(new Date()).getUTCFullYear() ? ' ' + T.year(dhaka(d).getUTCFullYear()) : ''}`;
  const stamp = d => `${dateY(d)}, ${T.time(d)}`;

  // tonight, from sunset to sunrise
  const sunset = state.sun && state.sun.night ? A.SearchRiseSet('Sun', o, -1, new Date(Date.now() - 16 * 3600e3), 1) : A.SearchRiseSet('Sun', o, -1, new Date(), 1);
  if (sunset) {
    const s = sunset.date, sunrise = A.SearchRiseSet('Sun', o, +1, s, 1);
    const ev = [[s, T.line[0]]];
    const dark = A.SearchAltitude('Sun', o, -1, s, 1, -18), dawn = A.SearchAltitude('Sun', o, +1, s, 1, -18);
    if (dark) ev.push([dark.date, T.line[1]]);
    if (dawn) ev.push([dawn.date, T.line[4]]);
    if (sunrise) {
      ev.push([sunrise.date, T.line[5]]);
      const mr = A.SearchRiseSet('Moon', o, +1, s, 1), ms = A.SearchRiseSet('Moon', o, -1, s, 1);
      if (mr && mr.date < sunrise.date) ev.push([mr.date, T.line[2]]);
      if (ms && ms.date < sunrise.date) ev.push([ms.date, T.line[3]]);
    }
    ev.sort((a, b) => a[0] - b[0]);
    out.push(sec(T.hTimeline, `<ul class="rows">${ev.map(([d, name]) => `<li><span>${name}</span><b>${T.time(d)}</b></li>`).join('')}</ul>`));
  }

  out.push(sec(T.hPlanets, `<ul class="rows">${sky.bodies.slice().sort((a, b) => a.mag - b.mag).map(b => {
    const up = b.alt > 0, e = A.SearchRiseSet(b.name, o, up ? -1 : +1, now, 2);
    const t = e ? T.time(e.date) : '';
    return `<li><span>${up ? `<button type="button" class="find" data-find="${b.name}">${T.body(b.name)}</button>` : T.body(b.name)}</span><span class="dim">${up ? T.planetUp(b.name, placeWords(b), t) : T.planetDown(t)}</span></li>`;
  }).join('')}</ul><p class="dim small">${T.findHint}</p>`));

  const mo = sky.moon;
  if (mo) {
    const dist = A.Equator('Moon', now, o, false, true).dist * 149597870.7;
    const full = A.SearchMoonPhase(180, now, 40), nw = A.SearchMoonPhase(0, now, 40);
    out.push(sec(T.hMoon, kv([
      [T.moonFacts[0], `<small class="word">${T.phases[phaseIdx(mo.phase)]}</small>`], [T.moonFacts[1], `${T.n(Math.round(mo.frac * 100))}<small>%</small>`],
      [T.moonFacts[2], `<small class="word">${T.days(T.n((mo.phase / 360 * 29.53).toFixed(1)))}</small>`], [T.moonFacts[3], `${T.big(Math.round(dist / 100) * 100)}<small>${T.km}</small>`],
      full && [T.moonFacts[4], `<small class="word">${stamp(full.date)}</small>`], nw && [T.moonFacts[5], `<small class="word">${stamp(nw.date)}</small>`]
    ])));
  }

  const soon = [nextShower(new Date())];
  try {
    let ecl = A.SearchLunarEclipse(now);
    for (let i = 0; i < 8 && ecl; i++) {
      if (ecl.kind !== 'penumbral') {
        const eq = A.Equator('Moon', ecl.peak, o, true, true);
        if (A.Horizon(ecl.peak, o, eq.ra, eq.dec, 'normal').altitude > 2) { soon.push(T.eclipse(T.eclKind[ecl.kind] || ecl.kind, stamp(ecl.peak.date))); break; }
      }
      ecl = A.NextLunarEclipse(ecl.peak);
    }
    const y = new Date(now).getUTCFullYear(), marks = [];
    for (const yr of [y, y + 1]) { const s = A.Seasons(yr); marks.push([s.mar_equinox, 0], [s.jun_solstice, 1], [s.sep_equinox, 2], [s.dec_solstice, 3]); }
    const next = marks.find(m => m[0].date > now);
    if (next) soon.push(T.turnLine(T.turn[next[1]], dateY(next[0].date)));
  } catch (e) { /* the almanac is a nicety */ }
  out.push(sec(T.hSoon, soon.map(s => `<p class="small">${s}</p>`).join('')));

  const bright = SKY.N.map(([i, name]) => ({ i, name: T.star(name), mag: starMag[i], u: starHor[i * 3 + 2] })).filter(s => s.name && s.u > 0.17).sort((a, b) => a.mag - b.mag).slice(0, 7);
  if (bright.length) out.push(sec(T.hStars, `<p class="finds">${bright.map(s => `<button type="button" class="find" data-star="${s.i}">${s.name}</button>`).join('')}</p>`));

  out.push(sec(T.hIss, `<p class="small" id="m-iss">${issLine()}</p><p class="dim small">${T.issSrc}</p>`));
  out.push(sec(T.hPrayer, prayerSec()));
  out.push(sec(T.hCalendar, calendarSec()));
  out.push(sec(T.hCompass, compassSec()));
  return out.join('');
}

// tap a name in the list and the sky turns to it
card.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]');
  if (j) {
    const to = j.dataset.jump === 'now' ? null : $(`#s-${j.dataset.jump}`);
    card.scrollTo({ top: to ? to.offsetTop - 46 : 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    return;
  }
  const go = e.target.closest('[data-go]');
  if (go) { selectArea(+go.dataset.go); return; }
  const c = e.target.closest('[data-cal]');
  if (c) { const d = +c.dataset.cal; state.calDir = d; state.calShift = d === 0 ? 0 : state.calShift + d; fillMore(); return; }
  if (e.target.closest('#dial-on')) { setDial(!dial.on); return; }
  const sh = e.target.closest('#share');
  if (sh) { sharePage(sh); return; }
  const b = e.target.closest('.find');
  if (!b || state.view !== 'night') return;
  let az, alt;
  if (b.dataset.star) {
    const k = +b.dataset.star * 3;
    alt = Math.asin(clamp(starHor[k + 2], -1, 1)) * R2D; az = Math.atan2(starHor[k], starHor[k + 1]) * R2D;
  } else {
    const body = b.dataset.find === 'Moon' ? sky.moon : sky.bodies.find(x => x.name === b.dataset.find);
    if (!body) return;
    az = body.az; alt = body.alt;
  }
  if (!isWide() && !state.folded) $('#fold').click();
  glideTo(az, alt - 6);
});

let moreSig = '';
function fillMore() {
  const box = $('#more');
  if (!box || state.folded) return;
  const sig = [state.view, lang, state.selected, state.sub, subStore.size, !!UPZ, wikiStore.size, state.dataAt && state.dataAt.getTime(), !!state.fc, state.aqh ? state.aqh.length : 0,
    Array.isArray(state.quakes) ? state.quakes.length : state.quakes, Math.floor(Date.now() / 60000), state.calShift, !!state.here, state.inDhaka, state.obs.lat, state.obs.lon, dial.on, dial.refused, state.skyLive].join('|');
  if (sig === moreSig && box.firstChild) return;
  moreSig = sig;
  const strip = box.querySelector('.hours'), keep = strip ? strip.scrollLeft : 0, top = card.scrollTop;
  navKeys = state.view === 'day' ? ['now'] : [];
  const body = state.view === 'night' ? nightMore() : dayMore();
  box.innerHTML = `<nav class="jump" aria-label="${T.more}"></nav><p class="small place-note">${T.placeFor(placeNow())}</p>${body}`;
  applyTabs(box);
  const again = box.querySelector('.hours');
  if (again && keep) again.scrollLeft = keep;
  card.scrollTop = top;
  state.calDir = 0;
  tickPrayer();
}

/* ------------------------------------------------------------------ */
/* Calendars, prayer times and the compass                             */
/* ------------------------------------------------------------------ */
const HIJRI_EN = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'];
const HIJRI_BN = ['মহররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];
// days that keep the same English date every year
const NATIONAL = [
  [2, 21, "Language Martyrs' Day", 'শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস'], [3, 26, 'Independence Day', 'স্বাধীনতা দিবস'],
  [4, 14, 'Pohela Boishakh, the Bangla new year', 'পহেলা বৈশাখ'], [5, 1, 'May Day', 'মে দিবস'],
  [12, 14, 'Martyred Intellectuals Day', 'শহীদ বুদ্ধিজীবী দিবস'], [12, 16, 'Victory Day', 'বিজয় দিবস'], [12, 25, 'Christmas Day', 'বড়দিন']
];
const KAABA = { lat: 21.4225, lon: 39.8262 };

Object.assign(LANG.en, {
  nav: { now: 'Now', h24: '24 hours', week: 'Week', air: 'Air', sun: 'Sun', pray: 'Prayer', cal: 'Calendar', comp: 'Compass', quake: 'Quakes', night: 'Tonight', planets: 'Planets', moon: 'Moon', soon: 'Soon', stars: 'Stars', iss: 'Station' },
  hPrayer: 'Prayer times', hCalendar: 'Three calendars', hCompass: 'Compass',
  prayers: ['Fajr', 'Sunrise', 'Zuhr', 'Asr', 'Maghrib', 'Isha'],
  prayerNow: i => `It is ${LANG.en.prayers[i]} time now.`, prayerNext: (i, left) => `${LANG.en.prayers[i]} begins in ${left}.`,
  left: (h, m, s) => h ? `${h} h ${m} min` : m ? `${m} min ${s} s` : `${s} s`,
  prayerNote: 'Worked out for this spot from the Sun: 18° twilight for Fajr and Isha, Hanafi Asr. Mosque timetables can differ by a few minutes.',
  ramadan: (s, i) => `Sehri ends ${s}. Iftar ${i}.`, tickPrayer: (i, t) => `${LANG.en.prayers[i]} ${t}`,
  qibla: 'Qibla', sunName: 'Sun', calNames: ['English', 'Bangla', 'Hijri'],
  enDate: (t, doy, wk) => [`${EN_DAYS[t.getUTCDay()]}, ${t.getUTCDate()} ${EN_MONTHS_LONG[t.getUTCMonth()]} ${t.getUTCFullYear()}`, `Day ${doy} of the year, week ${wk}`],
  enShort: t => `${EN_DAYS[t.getUTCDay()]} ${t.getUTCDate()} ${EN_MONTHS_LONG[t.getUTCMonth()]}`,
  bnDate: b => [`${b.day} ${EN_CAL[b.month]} ${b.year}`, ['Grishmo, the summer', 'Borsha, the monsoon', 'Shorot, the autumn', 'Hemonto, the late autumn', 'Sheet, the winter', 'Boshonto, the spring'][b.season]],
  hjDate: h => [`${h.day} ${HIJRI_EN[h.month]} ${h.year}`, 'Estimated from the Moon over Dhaka. The official date follows the moon-sighting committee and can differ by a day.'],
  monthTitle: (m, y) => `${EN_MONTHS_LONG[m]} ${y}`, wk: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  calLegend: 'Small numbers: the Bangla date in blue, the Hijri date in amber.',
  natHead: 'National days coming up', inDays: n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`,
  prevMonth: 'Previous month', nextMonth: 'Next month', thisMonth: 'This month',
  facing: (deg, dir) => `Facing ${dir}, ${deg}°`, northUp: 'North is at the top.',
  compassOnBtn: 'Turn on the live compass', compassOffBtn: 'Stop the compass',
  compassFor: mine => mine ? 'Worked out for where you are.' : 'Worked out for central Dhaka. Tap My area to use your own spot.',
  atQibla: 'You are facing the Qibla.', noSensor: 'This device did not report a compass heading.', flat: 'Hold the phone flat and away from metal.',
  bearing: (name, deg, dir) => `${name}: ${deg}°, ${dir}`, share: 'Share this page', copied: 'Link copied',
  sunFacts2: ['Solar noon', 'Golden hour', 'Against yesterday'], dayDiff: s => s === 0 ? 'same length' : `${Math.abs(s)} s ${s < 0 ? 'shorter' : 'longer'}`,
  windFrom: (v, d) => `Wind ${v} km/h from the ${d}`
});
Object.assign(LANG.bn, {
  nav: { now: 'এখন', h24: '২৪ ঘণ্টা', week: 'সপ্তাহ', air: 'বাতাস', sun: 'সূর্য', pray: 'নামাজ', cal: 'ক্যালেন্ডার', comp: 'কম্পাস', quake: 'ভূমিকম্প', night: 'আজ রাত', planets: 'গ্রহ', moon: 'চাঁদ', soon: 'সামনে', stars: 'তারা', iss: 'স্টেশন' },
  hPrayer: 'নামাজের সময়', hCalendar: 'তিন ক্যালেন্ডার', hCompass: 'কম্পাস',
  prayers: ['ফজর', 'সূর্যোদয়', 'জোহর', 'আসর', 'মাগরিব', 'এশা'],
  prayerNow: i => `এখন ${['ফজরের', '', 'জোহরের', 'আসরের', 'মাগরিবের', 'এশার'][i]} ওয়াক্ত চলছে।`, prayerNext: (i, left) => `${LANG.bn.prayers[i]} শুরু হতে বাকি ${left}।`,
  left: (h, m, s) => h ? `${bnNum(h)} ঘণ্টা ${bnNum(m)} মিনিট` : m ? `${bnNum(m)} মিনিট ${bnNum(s)} সেকেন্ড` : `${bnNum(s)} সেকেন্ড`,
  prayerNote: 'এই জায়গার জন্য সূর্যের অবস্থান থেকে হিসাব করা: ফজর ও এশায় ১৮°, আসরে হানাফি মত। মসজিদের সময়সূচির সঙ্গে কয়েক মিনিট এদিক-ওদিক হতে পারে।',
  ramadan: (s, i) => `সেহরির শেষ সময় ${s}। ইফতার ${i}।`, tickPrayer: (i, t) => `${LANG.bn.prayers[i]} ${t}`,
  qibla: 'কিবলা', sunName: 'সূর্য', calNames: ['ইংরেজি', 'বাংলা', 'হিজরি'],
  enDate: (t, doy, wk) => [`${BN_DAYS[t.getUTCDay()]}বার, ${bnNum(t.getUTCDate())} ${BN_MONTHS[t.getUTCMonth()]} ${bnNum(t.getUTCFullYear())}`, `বছরের ${bnNum(doy)}তম দিন, ${bnNum(wk)}তম সপ্তাহ`],
  enShort: t => `${BN_DAYS[t.getUTCDay()]}বার, ${bnNum(t.getUTCDate())} ${BN_MONTHS[t.getUTCMonth()]}`,
  bnDate: b => [`${bnNum(b.day)} ${BN_CAL[b.month]} ${bnNum(b.year)} বঙ্গাব্দ`, `${['গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত', 'শীত', 'বসন্ত'][b.season]}কাল`],
  hjDate: h => [`${bnNum(h.day)} ${HIJRI_BN[h.month]} ${bnNum(h.year)} হিজরি`, 'ঢাকার আকাশে চাঁদের হিসাব থেকে আনুমানিক। চাঁদ দেখা কমিটির ঘোষণা অনুযায়ী এক দিন এদিক-ওদিক হতে পারে।'],
  monthTitle: (m, y) => `${BN_MONTHS[m]} ${bnNum(y)}`, wk: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'],
  calLegend: 'ছোট সংখ্যা: নীল রঙে বাংলা তারিখ, হলুদ রঙে হিজরি তারিখ।',
  natHead: 'সামনের জাতীয় দিবস', inDays: n => n === 0 ? 'আজ' : n === 1 ? 'আগামীকাল' : `${bnNum(n)} দিন পর`,
  prevMonth: 'আগের মাস', nextMonth: 'পরের মাস', thisMonth: 'এই মাস',
  facing: (deg, dir) => `মুখ ${dir} দিকে, ${deg}°`, northUp: 'ওপরের দিকটা উত্তর।',
  compassOnBtn: 'সরাসরি কম্পাস চালু করুন', compassOffBtn: 'কম্পাস বন্ধ করুন',
  compassFor: mine => mine ? 'আপনার অবস্থান ধরে হিসাব করা।' : 'ঢাকার কেন্দ্র ধরে হিসাব করা। নিজের জায়গার জন্য “আমার এলাকা” চাপুন।',
  atQibla: 'আপনি এখন কিবলামুখী।', noSensor: 'এই যন্ত্র থেকে কম্পাসের দিক পাওয়া যায়নি।', flat: 'ফোনটা সমান করে ধরুন, ধাতব জিনিস থেকে দূরে রাখুন।',
  bearing: (name, deg, dir) => `${name}: ${deg}°, ${dir}`, share: 'পাতাটি শেয়ার করুন', copied: 'লিংক কপি হয়েছে',
  sunFacts2: ['সূর্য সবচেয়ে ওপরে', 'সোনালি আলোর সময়', 'গতকালের তুলনায়'], dayDiff: s => s === 0 ? 'সমান' : `${bnNum(Math.abs(s))} সেকেন্ড ${s < 0 ? 'ছোট' : 'বড়'}`,
  windFrom: (v, d) => `বাতাস ${d} দিক থেকে, ঘণ্টায় ${v} কিমি`
});

const dayNo = d => Math.floor(dhaka(d).getTime() / 864e5);          // Dhaka civil day number
const dayStart = n => new Date(n * 864e5 - 6 * 3600e3);              // its midnight, as an instant
const cityObs = () => new A.Observer(CENTER.lat, CENTER.lon, 8);

/* The Hijri date, estimated the way it is decided in Bangladesh: by whether the new crescent
   can be seen after sunset. Visibility uses Yallop's test at Dhaka. */
function crescentSeen(n) {
  const o = cityObs(), set = A.SearchRiseSet('Sun', o, -1, dayStart(n), 1);
  if (!set) return false;
  const mset = A.SearchRiseSet('Moon', o, -1, set.date, 1);
  if (!mset || mset.date - set.date > 6 * 3600e3 || mset.date <= set.date) return false;
  const best = A.MakeTime(new Date(set.date.getTime() + (mset.date - set.date) * 4 / 9));
  const m = A.Equator('Moon', best, o, true, true), s = A.Equator('Sun', best, o, true, true);
  const mh = A.Horizon(best, o, m.ra, m.dec, null), sh = A.Horizon(best, o, s.ra, s.dec, null);
  const arcv = mh.altitude - sh.altitude;
  const dot = (m.vec.x * s.vec.x + m.vec.y * s.vec.y + m.vec.z * s.vec.z) / (Math.hypot(m.vec.x, m.vec.y, m.vec.z) * Math.hypot(s.vec.x, s.vec.y, s.vec.z));
  const arcl = Math.acos(clamp(dot, -1, 1));
  const sd = Math.asin(1737.4 / (m.dist * 149597870.7)) * R2D * 60;   // Moon's semi-diameter, arcminutes
  const w = sd * (1 - Math.cos(arcl));
  const q = (arcv - (11.8371 - 6.3226 * w + 0.7319 * w * w - 0.1018 * w * w * w)) / 10;
  return q > -0.014;
}
let hijriFmt;
try {
  for (const cal of ['islamic-umalqura', 'islamic-civil', 'islamic']) {
    const f = new Intl.DateTimeFormat(`en-u-ca-${cal}-nu-latn`, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    if (f.resolvedOptions().calendar.startsWith('islamic')) { hijriFmt = f; break; }
  }
} catch (e) { /* no Hijri calendar in this browser: the line is simply left out */ }
let hijriWin = null;   // { lo, hi, starts: [{ n: first civil day of a month, month, year }] }
function hijriMonthStarting(newMoon) {
  let n = dayNo(newMoon.date);
  for (let i = 0; i < 4; i++, n++) {
    const set = A.SearchRiseSet('Sun', cityObs(), -1, dayStart(n), 1);
    if (set && set.date > newMoon.date && crescentSeen(n)) break;
  }
  const first = n + 1, parts = hijriFmt.formatToParts(new Date((first + 14) * 864e5));
  const get = k => +parts.find(p => p.type === k).value;
  return { n: first, month: get('month') - 1, year: get('year') };
}
function hijriDate(d) {
  if (!hijriFmt) return null;
  const n = dayNo(d);
  try {
    if (!hijriWin || n < hijriWin.lo || n > hijriWin.hi) {
      const starts = [];
      let nm = A.SearchMoonPhase(0, new Date(dayStart(n).getTime() - 64 * 864e5), 40), last = null;
      while (nm && nm.date < dayStart(n + 42)) { starts.push(hijriMonthStarting(nm)); last = nm; nm = A.SearchMoonPhase(0, new Date(nm.date.getTime() + 5 * 864e5), 40); }
      if (!starts.length) return null;
      hijriWin = { lo: starts[0].n, hi: dayNo(last.date) + 28, starts };
    }
    let hit = null;
    for (const s of hijriWin.starts) if (s.n <= n) hit = s;
    return hit ? { day: Math.min(30, n - hit.n + 1), month: hit.month, year: hit.year } : null;
  } catch (e) { return null; }
}

/* Prayer times for a civil day, from the Sun's position */
const prayerCache = new Map();
function prayerTimes(n) {
  const key = `${n}|${state.obs.lat.toFixed(3)}|${state.obs.lon.toFixed(3)}`;
  if (prayerCache.has(key)) return prayerCache.get(key);
  const o = observer(), t0 = dayStart(n), up = ms => new Date(Math.ceil(ms / 60000) * 60000);
  let out = null;
  try {
    const fajr = A.SearchAltitude('Sun', o, +1, t0, 1, -18), rise = A.SearchRiseSet('Sun', o, +1, t0, 1);
    const noon = A.SearchHourAngle('Sun', o, 0, t0), set = A.SearchRiseSet('Sun', o, -1, t0, 1);
    const dec = A.Equator('Sun', noon.time, o, true, true).dec;
    const asrAlt = Math.atan(1 / (2 + Math.tan(Math.abs(state.obs.lat - dec) * D2R))) * R2D;   // Hanafi: shadow twice the height
    const asr = A.SearchAltitude('Sun', o, -1, noon.time, 1, asrAlt), isha = A.SearchAltitude('Sun', o, -1, set.date, 1, -18);
    out = [up(fajr.date.getTime()), new Date(Math.floor(rise.date.getTime() / 60000) * 60000), up(noon.time.date.getTime() + 60000), up(asr.date.getTime()), up(set.date.getTime()), up(isha.date.getTime())];
    out.noon = noon.time.date;
  } catch (e) { out = null; }
  if (prayerCache.size > 12) prayerCache.clear();
  prayerCache.set(key, out);
  return out;
}
// which prayer's time it is, and which comes next
function prayerNow(now) {
  const n = dayNo(now), today = prayerTimes(n), tomorrow = prayerTimes(n + 1), yesterday = prayerTimes(n - 1);
  if (!today || !tomorrow || !yesterday) return null;
  const t = now.getTime(), [fajr, rise, zuhr, asr, maghrib, isha] = today;
  let cur, next, from, to;
  if (t < fajr) { cur = 5; next = 0; from = yesterday[5]; to = fajr; }
  else if (t < rise) { cur = 0; next = 2; from = fajr; to = zuhr; }
  else if (t < zuhr) { cur = -1; next = 2; from = rise; to = zuhr; }      // after sunrise no prayer is current until Zuhr
  else if (t < asr) { cur = 2; next = 3; from = zuhr; to = asr; }
  else if (t < maghrib) { cur = 3; next = 4; from = asr; to = maghrib; }
  else if (t < isha) { cur = 4; next = 5; from = maghrib; to = isha; }
  else { cur = 5; next = 0; from = isha; to = tomorrow[0]; }
  return { today, cur, next, to, frac: clamp((t - from) / (to - from), 0, 1) };
}
const leftText = ms => { const s = Math.max(0, Math.round(ms / 1000)); return T.left(Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60); };

function prayerSec() {
  const now = new Date(), p = prayerNow(now);
  if (!p) return '';
  const rows = p.today.map((t, i) => `<li class="${i === p.cur ? 'on' : ''}${i === 1 ? ' minor' : ''}"><span>${T.prayers[i]}</span><b>${T.time(t)}</b></li>`).join('');
  const h = hijriDate(now);
  return `<p class="small" id="p-live"></p><div class="bar"><i id="p-bar" style="width:${(p.frac * 100).toFixed(1)}%"></i></div>
    <ul class="rows pray">${rows}</ul>${h && h.month === 8 ? `<p class="small">${T.ramadan(T.time(p.today[0]), T.time(p.today[4]))}</p>` : ''}
    <p class="dim small">${T.prayerNote}</p>`;
}
function tickPrayer() {
  const el = $('#p-live');
  if (!el) return;
  const now = new Date(), p = prayerNow(now);
  if (!p) return;
  el.textContent = `${p.cur >= 0 ? T.prayerNow(p.cur) + ' ' : ''}${T.prayerNext(p.next, leftText(p.to - now))}`;
  const bar = $('#p-bar');
  if (bar) bar.style.width = `${(p.frac * 100).toFixed(1)}%`;
}

/* The month, in three calendars at once */
const isoWeek = t => { const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())); const day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
function calendarSec() {
  const now = new Date(), t = dhaka(now), todayN = dayNo(now);
  const doy = Math.round((Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()) - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5) + 1;
  const b = banglaDate(now), h = hijriDate(now);
  const lines = [[T.calNames[0], T.enDate(t, doy, isoWeek(t))], [T.calNames[1], T.bnDate(b)]];
  if (h) lines.push([T.calNames[2], T.hjDate(h)]);
  let html = `<dl class="dates">${lines.map(([k, v], i) => `<div class="d${i}"><dt>${k}</dt><dd>${v[0]}<small>${v[1]}</small></dd></div>`).join('')}</dl>`;

  const view = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + state.calShift, 1));
  const y = view.getUTCFullYear(), m = view.getUTCMonth(), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), lead = view.getUTCDay();
  const first = Math.floor(Date.UTC(y, m, 1) / 864e5);
  let cells = T.wk.map((w, i) => `<span class="wd${i >= 5 ? ' off' : ''}">${w}</span>`).join('') + '<span></span>'.repeat(lead);
  for (let d = 1; d <= days; d++) {
    const n = first + d - 1, at = new Date(n * 864e5 + 6 * 3600e3), bd = banglaDate(at), hd = hijriDate(at), col = (lead + d - 1) % 7;
    const nat = NATIONAL.some(x => x[0] === m + 1 && x[1] === d);
    cells += `<span data-day="${n}" class="day${n === todayN ? ' today' : ''}${col >= 5 ? ' off' : ''}${nat ? ' nat' : ''}"><b>${T.n(d)}</b><i>${T.n(bd.day)}</i>${hd ? `<em>${T.n(hd.day)}</em>` : ''}</span>`;
  }
  html += `<div class="cal-head"><button type="button" class="icon-btn" data-cal="-1" aria-label="${T.prevMonth}">${CHEVRON}</button><strong>${T.monthTitle(m, y)}</strong>${state.calShift ? `<button type="button" class="chip" data-cal="0">${T.thisMonth}</button>` : ''}<button type="button" class="icon-btn" data-cal="1" aria-label="${T.nextMonth}">${CHEVRON}</button></div>
    <div class="cal${state.calDir > 0 ? ' fwd' : state.calDir < 0 ? ' back' : ''}">${cells}</div><p class="dim small">${T.calLegend}</p>`;

  const nextUp = [];
  for (let k = 0; k < 400 && nextUp.length < 3; k++) {
    const at = new Date((todayN + k) * 864e5), hit = NATIONAL.find(x => x[0] === at.getUTCMonth() + 1 && x[1] === at.getUTCDate());
    if (hit) nextUp.push(`<li><span>${T === LANG.bn ? hit[3] : hit[2]}</span><b>${T.date(new Date(at.getTime() - 6 * 3600e3 + 12 * 3600e3))}, ${T.inDays(k)}</b></li>`);
  }
  return html + `<h4>${T.natHead}</h4><ul class="rows nat-list">${nextUp.join('')}</ul>`;
}

/* A compass: north, the Qibla, the Sun and the Moon, turning with the phone when it can */
const dial = { on: false, heading: null, turn: 0, hit: false, refused: false };
function compassMarks() {
  const from = state.here || state.obs, now = new Date(), o = new A.Observer(from.lat, from.lon, 8);
  const az = body => { const e = A.Equator(body, now, o, true, true), hz = A.Horizon(now, o, e.ra, e.dec, 'normal'); return { az: hz.azimuth, alt: hz.altitude }; };
  return { qibla: bearing(from, KAABA), sun: az('Sun'), moon: az('Moon'), mine: !!state.here };
}
function compassSec() {
  const mk = compassMarks(), pts = T.points;
  let ticks = '';
  for (let a = 0; a < 360; a += 15) ticks += `<line x1="0" y1="-92" x2="0" y2="${a % 90 === 0 ? -76 : a % 45 === 0 ? -82 : -86}" transform="rotate(${a})" class="${a % 90 === 0 ? 'tk big' : 'tk'}"/>`;
  const letters = [0, 2, 4, 6].map(i => `<text transform="rotate(${i * 45}) translate(0 -58) rotate(${-i * 45})" class="${i === 0 ? 'n' : ''}">${pts[i]}</text>`).join('');
  const mark = (az, cls, body) => `<g transform="rotate(${az.toFixed(1)})" class="${cls}">${body}</g>`;
  const svg = `<svg viewBox="-110 -110 220 220" class="compass" role="img" aria-label="${T.hCompass}">
    <circle r="100" class="rim"/><circle r="70" class="inner"/>
    <g id="dial" style="transform:rotate(${(-dial.turn).toFixed(1)}deg)">${ticks}${letters}
      ${mark(mk.qibla, 'q', '<line x1="0" y1="-8" x2="0" y2="-70"/><rect x="-7" y="-106" width="14" height="14" rx="2"/><path d="M-7 -101h14" />')}
      ${mk.sun.alt > -6 ? mark(mk.sun.az, 's', '<circle cx="0" cy="-99" r="6"/>') : ''}
      ${mk.moon.alt > -6 ? mark(mk.moon.az, 'm', '<path d="M3 -105a7 7 0 1 0 0 12a6 6 0 0 1 0 -12z"/>') : ''}
    </g>
    <path d="M0 -108l6 11h-12z" class="lub"/><circle r="3.5" class="hub"/>
  </svg>`;
  const list = [T.bearing(T.qibla, T.n(Math.round(mk.qibla)), dirWord(mk.qibla))];
  if (mk.sun.alt > -6) list.push(T.bearing(T.sunName, T.n(Math.round(mk.sun.az)), dirWord(mk.sun.az)));
  if (mk.moon.alt > -6) list.push(T.bearing(T.body('Moon'), T.n(Math.round(mk.moon.az)), dirWord(mk.moon.az)));
  return `<div class="comp-wrap">${svg}<div><p class="small" id="c-face">${dial.on && dial.heading != null ? T.facing(T.n(Math.round(dial.heading)), dirWord(dial.heading)) : T.northUp}</p>
    <ul class="marks"><li class="q">${list[0]}</li>${list.slice(1).map((x, i) => `<li class="${i === 0 && mk.sun.alt > -6 ? 's' : 'm'}">${x}</li>`).join('')}</ul></div></div>
    ${canOrient() ? `<div class="row"><button type="button" class="chip" id="dial-on" aria-pressed="${dial.on}">${dial.on ? T.compassOffBtn : T.compassOnBtn}</button></div>` : ''}
    <p class="dim small" id="c-note">${dial.refused ? T.noSensor + ' ' : dial.on ? T.flat + ' ' : ''}${T.compassFor(mk.mine, placeNow())}</p>`;
}
function onDial(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
  else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) h = (360 - e.alpha) % 360;
  if (h == null) return;
  dial.heading = dial.heading == null ? h : (dial.heading + azDiff(h, dial.heading) * 0.25 + 360) % 360;
  dial.turn += azDiff(dial.heading, ((dial.turn % 360) + 360) % 360);     // keep turning the short way round
  const g = $('#dial');
  if (g) g.style.transform = `rotate(${(-dial.turn).toFixed(1)}deg)`;
  const face = $('#c-face');
  if (face) {
    const q = bearing(state.here || state.obs, KAABA), hit = Math.abs(azDiff(q, dial.heading)) < 4;
    face.textContent = hit ? T.atQibla : T.facing(T.n(Math.round(dial.heading)), dirWord(dial.heading));
    face.classList.toggle('hit', hit);
    if (hit && !dial.hit && navigator.vibrate) { try { navigator.vibrate(40); } catch (err) { /* optional */ } }
    dial.hit = hit;
  }
}
async function setDial(on) {
  dial.refused = false;
  if (on) {
    try { if (typeof DeviceOrientationEvent.requestPermission === 'function' && await DeviceOrientationEvent.requestPermission() !== 'granted') on = false; } catch (e) { on = false; }
    if (!on) dial.refused = true;
  }
  dial.on = on;
  for (const ev of ['deviceorientationabsolute', 'deviceorientation']) window.removeEventListener(ev, onDial);
  if (on) { window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onDial); setTimeout(() => { if (dial.on && dial.heading == null) { const n = $('#c-note'); if (n) n.textContent = T.noSensor; } }, 3500); }
  else { dial.heading = null; dial.turn = 0; }
  moreSig = ''; fillMore();
}

/* the line under the clock turns through the three calendars and the next prayer */
let tickN = 0;
function tickerItems() {
  const now = new Date(), out = [T.enShort(dhaka(now)), T.bnDate(banglaDate(now))[0]];
  const h = hijriDate(now); if (h) out.push(T.hjDate(h)[0]);
  const p = prayerNow(now); if (p) out.push(T.tickPrayer(p.next, T.time(p.to)));
  return out;
}
function turnTicker(first) {
  const el = $('#ticker');
  if (!el) return;
  const items = tickerItems();
  if (!first) tickN++;
  const text = items[tickN % items.length];
  if (first || reduceMotion) { el.textContent = text; return; }
  el.classList.add('out');
  setTimeout(() => { el.textContent = text; el.classList.remove('out'); }, 320);
}

async function sharePage(btn) {
  const url = location.href.split('#')[0], title = document.title;
  try {
    if (navigator.share) { await navigator.share({ title, url }); return; }
    await navigator.clipboard.writeText(url);
    btn.textContent = T.copied; setTimeout(() => { btn.textContent = T.share; }, 2200);
  } catch (e) { /* the visitor closed the sheet, or the browser said no */ }
}

/* ------------------------------------------------------------------ */
/* Wording for the whole country                                       */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, {
  clock: d => `<b>${LANG.en.time(d)}</b> Bangladesh time`,
  area: a => a.name, areaAlt: a => a.bn, nearBtn: a => a.name, divOf: a => `${BD_DIV[a.div][0]} division`,
  skyLabel: 'The night sky. Drag to look around.',
  skyNow: p => `The sky over ${p.name} now`, skyNowYou: p => `The sky above you, in ${p.name}`,
  skyTonight: (p, d) => `This evening over ${p.name}, ${LANG.en.time(d)}`, skyTonightYou: (p, d) => `This evening above you, ${LANG.en.time(d)}`,
  hazeTypical: 'a typical city night', cityNow: 'Bangladesh right now', back: 'Back to the whole country',
  typical: 'Typical air across the 64 districts',
  metNote: 'Open-Meteo did not answer, so the weather is from MET Norway, the Norwegian Meteorological Institute, for the chosen district and the eight divisional cities only.', aqiShort: 'AQI', extremes: ['Hottest', 'Coldest', 'Cleanest air', 'Most polluted'],
  tap: 'Tap a district for its own reading.', nightNow: d => `It is night now; sunrise is at ${LANG.en.time(d)}.`,
  noRain: 'No rain in any district.', rainIn: (names, more) => `Raining in ${names.join(', ')}${more ? ` and ${more} more districts` : ''}.`,
  placeFor: p => p.mine ? `The forecast, Sun, prayer times and sky below are for where you are, in ${p.name} district.` : `The forecast, Sun, prayer times and sky below are for ${p.name}. Tap another district on the map, or tap My area, to change the place.`,
  youSky: a => `You are in ${a.name} district. This is the sky above your own roof. Your location never leaves this phone.`,
  youMap: a => `You are in ${a.name} district. The blue dot is you. Your location never leaves this phone.`,
  youAway: (km, diff) => `You are about ${LANG.en.big(km)} km from Dhaka. Bangladesh is ${diff === 0 ? 'on the same clock as you' : `${Math.abs(diff)} hours ${diff > 0 ? 'ahead of' : 'behind'} you`}. Inside Bangladesh, this page switches to your own district and sky.`,
  best: (a, v) => `Cleanest district now: ${a}, AQI ${v}.`, worst: (a, v) => `Most polluted: ${a}, AQI ${v}.`,
  eclipse: (kind, date) => `Next lunar eclipse visible from Bangladesh: ${kind}, ${date}.`,
  issFar: (km, p) => `The International Space Station is ${km} km from ${p.name} right now, below the horizon.`,
  issUp: (dir, alt, lit, p) => `The space station is above ${p.name} now: look ${dir}, ${alt}° up. ${lit ? 'It is in sunlight, so it may show as a steady moving light.' : "It is in Earth's shadow, so it cannot be seen."}`,
  compassFor: (mine, p) => mine ? 'Worked out for where you are.' : `Worked out for ${p.name}. Tap My area to use your own spot.`,
  creditMini: 'Imagery &copy; Esri, Maxar. Outlines: BBS via OCHA. Readings: Open-Meteo.',
  creditDay: '<span id="tile-credit">Imagery &copy; Esri, Maxar, Earthstar Geographics.</span> District and division outlines: Bangladesh Bureau of Statistics, published by OCHA (CC BY 3.0 IGO), through geoBoundaries. If Open-Meteo is unreachable, weather comes from <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> instead. Weather from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, which serves the forecast models of national weather services; air quality from the Copernicus Atmosphere Monitoring Service. Both are model estimates on a grid of several kilometres, not ground stations. Dust, cloud shadows and rain follow the live readings; the kites are decoration.'
});
Object.assign(LANG.bn, {
  clock: d => `বাংলাদেশে <b>${LANG.bn.time(d)}</b>`,
  area: a => a.bn, areaAlt: a => a.name, nearBtn: a => a.bn, divOf: a => `${BD_DIV[a.div][1]} বিভাগ`,
  skyLabel: 'রাতের আকাশ। আঙুল দিয়ে টেনে চারপাশ ঘুরে দেখুন।',
  skyNow: p => `${p.bn} জেলার আকাশে এখন`, skyNowYou: p => `আপনার মাথার ওপরের আকাশ, ${p.bn}`,
  skyTonight: (p, d) => `${p.bn} জেলায় আজ সন্ধ্যার আকাশ, ${LANG.bn.time(d)}`, skyTonightYou: (p, d) => `আজ সন্ধ্যায় আপনার আকাশ, ${LANG.bn.time(d)}`,
  hazeTypical: 'শহরের সাধারণ রাতের মতো', cityNow: 'বাংলাদেশ, এই মুহূর্তে', back: 'পুরো দেশে ফিরুন',
  typical: '৬৪ জেলার বাতাসের সাধারণ অবস্থা',
  metNote: 'Open-Meteo সাড়া দেয়নি। তাই আবহাওয়ার তথ্য এখন নরওয়ের আবহাওয়া সংস্থা MET Norway থেকে নেওয়া, শুধু বাছাই করা জেলা আর আট বিভাগীয় শহরের জন্য।', aqiShort: 'একিউআই', extremes: ['সবচেয়ে গরম', 'সবচেয়ে ঠান্ডা', 'সবচেয়ে ভালো বাতাস', 'সবচেয়ে দূষিত বাতাস'],
  tap: 'যেকোনো জেলায় চাপ দিলে সেখানকার তথ্য দেখাবে।', nightNow: d => `এখন রাত। সূর্য উঠবে ${LANG.bn.at(d)}।`,
  noRain: 'দেশের কোনো জেলায় বৃষ্টি নেই।', rainIn: (names, more) => `বৃষ্টি হচ্ছে ${names.join(', ')}${more ? ` আর আরও ${bnNum(more)} জেলায়` : ' জেলায়'}।`,
  placeFor: p => p.mine ? `নিচের পূর্বাভাস, সূর্য, নামাজের সময় আর আকাশ আপনার নিজের জায়গার জন্য (${p.bn} জেলা)।` : `নিচের পূর্বাভাস, সূর্য, নামাজের সময় আর আকাশ ${p.bn} জেলার জন্য। জায়গা বদলাতে মানচিত্রে অন্য জেলায় চাপ দিন, অথবা “আমার এলাকা” চাপুন।`,
  youSky: a => `আপনি এখন ${a.bn} জেলায়। এটা ঠিক আপনার ছাদের ওপরের আকাশ। আপনার অবস্থান এই ফোনের বাইরে যায় না।`,
  youMap: a => `আপনি এখন ${a.bn} জেলায়। নীল বিন্দুটা আপনি। আপনার অবস্থান এই ফোনের বাইরে যায় না।`,
  youAway: (km, diff) => `আপনি ঢাকা থেকে প্রায় ${LANG.bn.big(km)} কিলোমিটার দূরে। ${diff === 0 ? 'বাংলাদেশের ঘড়ি আর আপনার ঘড়ি একই সময় দেখাচ্ছে।' : `বাংলাদেশের ঘড়ি আপনার চেয়ে ${bnNum(Math.abs(diff))} ঘণ্টা ${diff > 0 ? 'এগিয়ে' : 'পিছিয়ে'}।`} বাংলাদেশের ভেতরে থাকলে এই পাতা আপনার নিজের জেলা আর আকাশ দেখায়।`,
  best: (a, v) => `এই মুহূর্তে সবচেয়ে ভালো বাতাস ${a} জেলায়, একিউআই ${v}।`, worst: (a, v) => `সবচেয়ে খারাপ ${a} জেলায়, একিউআই ${v}।`,
  eclipse: (kind, date) => `বাংলাদেশ থেকে দেখা যাবে এমন পরের চন্দ্রগ্রহণ: ${kind}, ${date}।`,
  issFar: (km, p) => `আন্তর্জাতিক মহাকাশ স্টেশন এই মুহূর্তে ${p.bn} থেকে ${km} কিলোমিটার দূরে, দিগন্তের নিচে।`,
  issUp: (dir, alt, lit, p) => `মহাকাশ স্টেশন এখন ${p.bn} জেলার আকাশে: ${dir} দিকে, দিগন্ত থেকে ${alt}° ওপরে। ${lit ? 'এটি এখন সূর্যের আলোয় আছে, তাই স্থির আলোর একটা চলন্ত বিন্দুর মতো চোখে পড়তে পারে।' : 'এটি এখন পৃথিবীর ছায়ায়, তাই দেখা যাবে না।'}`,
  compassFor: (mine, p) => mine ? 'আপনার অবস্থান ধরে হিসাব করা।' : `${p.bn} জেলা ধরে হিসাব করা। নিজের জায়গার জন্য “আমার এলাকা” চাপুন।`,
  creditMini: 'ছবি &copy; Esri, Maxar। সীমানা: বিবিএস (OCHA)। তথ্য: Open-Meteo।',
  creditDay: '<span id="tile-credit">স্যাটেলাইট ছবি &copy; Esri, Maxar, Earthstar Geographics।</span> জেলা ও বিভাগের সীমানা বাংলাদেশ পরিসংখ্যান ব্যুরোর, OCHA-র প্রকাশ করা (CC BY 3.0 IGO), geoBoundaries থেকে নেওয়া। Open-Meteo সাড়া না দিলে আবহাওয়ার তথ্য আসে <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> থেকে। আবহাওয়ার তথ্য <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> থেকে, যারা বিভিন্ন দেশের জাতীয় আবহাওয়া সংস্থার পূর্বাভাস মডেল পরিবেশন করে; বাতাসের মানের তথ্য কোপার্নিকাস অ্যাটমোস্ফিয়ার মনিটরিং সার্ভিসের। দুটোই কয়েক কিলোমিটার পরপর মডেলের হিসাব, মাটিতে বসানো যন্ত্রের মাপ নয়। ধুলো, মেঘের ছায়া আর বৃষ্টি চলে সরাসরি তথ্য ধরে; আকাশের চিলগুলো শুধুই সাজানোর জন্য।'
});

/* ------------------------------------------------------------------ */
/* Where the visitor is                                                */
/* ------------------------------------------------------------------ */
function haversine(a, b) {
  const dLat = (b.lat - a.lat) * D2R, dLon = (b.lon - a.lon) * D2R;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * D2R) * Math.cos(b.lat * D2R) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(s));
}
let watchId = null, firstFix = true;
function onPosition(pos) {
  const here = { lat: pos.coords.latitude, lon: pos.coords.longitude };
  here.km = haversine(here, CENTER);
  const idx = districtAt(here.lat, here.lon), inside = idx >= 0;
  const moved = !state.here || haversine(here, state.here) > 0.05 || inside !== state.inDhaka;
  state.here = here; state.inDhaka = inside;
  state.near = inside ? AREAS[idx] : null;
  $('#locate').classList.remove('busy'); $('#locate').classList.add('on');
  paintLocate();
  if (!moved) return;
  moreSig = '';
  if (firstFix && inside) state.selected = idx;
  syncPlace();
  paintPins();
  placeYou(firstFix && inside);
  firstFix = false;
  computeSky(); countStars(); skyDirty = true;
  renderCard();
}
function paintLocate() {
  $('#locate-t').textContent = $('#locate').classList.contains('busy') ? T.finding
    : !state.here ? T.findMe : state.inDhaka ? T.nearBtn(state.near) : T.awayBtn(Math.round(state.here.km));
}
function onPositionError(err) {
  $('#locate').classList.remove('busy');
  paintLocate();
  const was = state.dataError;
  state.dataError = err && err.code === 1 ? 'denied' : 'lost';
  renderCard();
  setTimeout(() => { state.dataError = was === 'denied' || was === 'lost' ? null : was; renderCard(); }, 9000);
}
function locate() {
  if (!('geolocation' in navigator)) { onPositionError(null); return; }
  if (watchId != null) { if (state.inDhaka) placeYou(true); return; }
  $('#locate').classList.add('busy');
  paintLocate();
  watchId = navigator.geolocation.watchPosition(onPosition, err => {
    navigator.geolocation.clearWatch(watchId); watchId = null; onPositionError(err);
  }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 25000 });
}
$('#locate').addEventListener('click', locate);

/* ------------------------------------------------------------------ */
/* Day and night                                                       */
/* ------------------------------------------------------------------ */
function updateSun() { state.sun = sunTimes(new Date()); }

function applyView() {
  const now = new Date();
  const want = state.mode === 'auto' ? (state.sun.night ? 'night' : 'day') : state.mode;
  // the sky runs live at night; in daylight it shows this evening instead
  const dark = state.sun.night || sunAltNow(now) < -6;
  if (dark) { state.skyLive = true; state.skyTime = now; }
  else {
    state.skyLive = false;
    const dusk = A.SearchAltitude('Sun', observer(), -1, now, 2, -13);
    state.skyTime = dusk ? dusk.date : now;
  }
  if (state.skyShift) { state.skyTime = new Date(state.skyTime.getTime() + state.skyShift * 3600e3); state.skyLive = false; }
  const changed = want !== state.view;
  if (changed) {
    state.view = want;
    document.body.classList.toggle('view-day', want === 'day');
    document.body.classList.toggle('view-night', want === 'night');
    try { paintUx(); } catch (e) { /* not built yet on the first pass */ }
    document.querySelector('meta[name="theme-color"]').content = want === 'day' ? '#0b1420' : '#070b1a';
  }
  computeSky(); countStars(); renderCard();
  if (changed) {
    if (want === 'day') {
      initMap(); resizeAir(); spaceIntro();
      requestAnimationFrame(() => { map.invalidateSize(); if (state.selected != null && shapeOf[state.selected]) map.fitBounds(shapeOf[state.selected].getBounds(), { ...mapPad(), maxZoom: 10.5, animate: false }); else fitCity(false); if (state.inDhaka) placeYou(false); });
    } else { resizeSky(); fx.introAt = performance.now(); }
    moveThumb();
  }
  paintVeil();
  skyDirty = true;
}
function sunAltNow(now) {
  const eq = A.Equator('Sun', now, observer(), true, true);
  return A.Horizon(now, observer(), eq.ra, eq.dec, 'normal').altitude;
}
document.querySelectorAll('.switch button').forEach(b => b.addEventListener('click', () => {
  state.mode = b.dataset.mode;
  document.querySelectorAll('.switch button').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
  moveThumb();
  updateSun(); applyView();
}));

function paintClock() { const h = T.clock(new Date()), el = $('#clock-t'); if (el._h !== h) { el._h = h; el.innerHTML = h; } }
function moveThumb() {
  const b = document.querySelector('.switch button[aria-pressed="true"]'), th = $('.thumb');
  if (!b || !th) return;
  th.style.width = `${b.offsetWidth}px`;
  th.style.transform = `translateX(${b.offsetLeft}px)`;
}

function applyLang() {
  T = LANG[lang];
  document.documentElement.lang = lang;
  document.body.classList.toggle('lang-bn', lang === 'bn');
  document.querySelectorAll('.switch button').forEach(b => { b.textContent = T[b.dataset.mode]; });
  $('.switch').setAttribute('aria-label', T.switchLabel);
  const lb = $('#lang');
  lb.textContent = T.other; lb.setAttribute('aria-label', T.otherLabel); lb.lang = lang === 'bn' ? 'en' : 'bn';
  canvas.setAttribute('aria-label', T.skyLabel);
  paintLocate(); paintClock(); moveThumb(); turnTicker(true);
  moreSig = '';
  const y = document.querySelector('.you');
  if (y) y.setAttribute('aria-label', T.youHere);
  cardView = null;
  paintPins(); renderCard();
  skyDirty = true;
}
$('#lang').addEventListener('click', () => {
  lang = lang === 'bn' ? 'en' : 'bn';
  try { localStorage.setItem('bangladesh-now-lang', lang); } catch (e) { /* storage is optional */ }
  applyLang();
});

/* ------------------------------------------------------------------ */
/* Loop                                                                */
/* ------------------------------------------------------------------ */
let lastFrame = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  if (state.view === 'night') {
    const due = reduceMotion ? skyDirty : (skyDirty || t - lastFrame > 30);
    if (due) { lastFrame = t; skyDirty = false; drawSky(t); }
  } else if (state.view === 'day') {
    if (t - lastFrame > 32) { lastFrame = t; drawAir(t); }
  }
}

window.addEventListener('resize', () => {
  resizeSky(); moveThumb();
  if (map) { resizeAir(); map.invalidateSize(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  updateSun(); applyView(); paintClock();
  if (!state.dataAt || Date.now() - state.dataAt > 5 * 60000) { refresh(); refreshOutlook(); refreshQuakes(); }
  refreshIss();
});

function start() {
  resizeSky();
  updateSun();
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && c.d && c.d.areas && c.d.areas.length === AREAS.length && Date.now() - c.at < 20 * 60000) { state.data = c.d; state.dataAt = new Date(c.at); setHaze(); }
    else if (c && c.d && c.d.areas && c.d.areas.length === AREAS.length && Date.now() - c.at < 48 * 3600e3) lastSaved = c;   // shown only if nothing newer can be fetched, with its time
  } catch (e) { /* storage is optional */ }
  applyView();
  applyLang();
  requestAnimationFrame(frame);
  const live = () => { refresh(); refreshOutlook(); refreshQuakes(); refreshIss(); };
  live();
  setInterval(refresh, 15 * 60000);          // weather for all 64 districts; air once an hour
  setInterval(refreshOutlook, 30 * 60000);   // hourly and daily outlook
  setInterval(refreshQuakes, 10 * 60000);    // tremors
  setInterval(refreshIss, 10000);            // the space station moves about 77 km in this time
  setInterval(() => { paintClock(); tickPrayer(); }, 1000);
  setInterval(() => turnTicker(false), 4500);
  setInterval(() => { updateSun(); applyView(); }, 10000);   // Sun, Moon, planets and stars
  window.addEventListener('online', live);
  // if this visitor has already allowed location here, pick it up quietly
  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted') locate(); }).catch(() => {});
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { skyDirty = true; moveThumb(); });
  requestAnimationFrame(() => document.body.classList.add('ready'));
}

/* ------------------------------------------------------------------ */
/* Tap anything in the sky for its details, and search                  */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, { i: {
  close: 'Close', show: 'Show it in the sky', below: 'Below the horizon now',
  star: 'Star', planet: 'Planet', moon: "Earth's Moon", cons: 'Constellation', iss: 'Space station', inCons: c => `in ${c}`,
  f: { where: 'In the sky now', bright: 'Brightness', dist: 'Distance', colour: 'Colour', temp: 'Surface temperature', type: 'Type', lum: 'Light output', rise: 'Rises', high: 'Highest', set: 'Sets', cat: 'Catalogue', cons: 'Constellation', lit: 'Sunlit part', age: 'Age', sunDist: 'From the Sun', size: 'Diameter', year: 'One orbit of the Sun', next: 'Coming up', speed: 'Speed', height: 'Height', over: 'Now above', stars: 'Stars drawn here', brightest: 'Brightest star', vari: 'Variable star', phase: 'Phase' },
  up: (alt, dir) => `${alt}° up in the ${dir}`, mag: (m, w) => `magnitude ${m}, ${w}`,
  magWords: ['among the very brightest in the sky', 'bright and easy to find', 'easy to see', 'needs a fairly dark sky', 'faint, needs a dark sky'],
  ly: v => `${v} light-years`, lightYear: (yrs, year) => year ? `The light you see left it around ${year}.` : `The light you see left it about ${yrs} years ago.`,
  colours: ['blue-white', 'white', 'yellow-white', 'yellow', 'orange', 'red'], temp: v => `about ${v} K, estimated from its colour`,
  cls: { O: 'very hot blue star', B: 'hot blue-white star', A: 'white star', F: 'yellow-white star', G: 'yellow star, like the Sun', K: 'orange star', M: 'cool red star' },
  lumCls: { I: 'supergiant', Ia: 'supergiant', Ib: 'supergiant', II: 'bright giant', III: 'giant', IV: 'subgiant', V: 'main-sequence star' },
  lum: v => `${v} times the Sun`, never: 'Never rises here', always: 'Never sets here',
  far: (mkm, min) => `${LANG.en.big(mkm)} million km; its light takes ${min} to arrive`, mins: v => `${v} minutes`, hrs: v => `${v} hours`,
  km: v => `${v} km`, kmh: v => `${v} km/h`, days: v => `${v} days`, years: v => `${v} years`, pct: v => `${v}%`,
  opp: d => `Closest and brightest (opposition) on ${d}`, elong: (d, when) => `Best seen ${when} around ${d}`, when: { morning: 'in the morning sky', evening: 'in the evening sky' },
  fullOn: d => `Full Moon on ${d}`, newOn: d => `New Moon on ${d}`, lit: 'in sunlight', dark: "in Earth's shadow",
  src: { star: 'Position and brightness: Hipparcos catalogue. Distance and type: HYG database.', planet: 'Worked out in this page with Astronomy Engine. Diameter and orbit: NASA planetary fact sheet.', moon: 'Worked out in this page with Astronomy Engine.', iss: 'Live position from wheretheiss.at.', cons: 'Stars counted from the Hipparcos catalogue, down to magnitude 5.6.' },
  tapHint: 'Tap any star, planet or constellation name for its details.',
  search: 'Search', searchPh: 'District, star, planet…', none: 'Nothing found.', kinds: { dist: 'District', star: 'Star', planet: 'Planet', cons: 'Constellation', moon: 'Moon' }
} });
Object.assign(LANG.bn, { i: {
  close: 'বন্ধ করুন', show: 'আকাশে দেখান', below: 'এখন দিগন্তের নিচে',
  star: 'তারা', planet: 'গ্রহ', moon: 'পৃথিবীর উপগ্রহ', cons: 'তারামণ্ডল', iss: 'মহাকাশ স্টেশন', inCons: c => `${c} মণ্ডলে`,
  f: { where: 'এখন আকাশে', bright: 'উজ্জ্বলতা', dist: 'দূরত্ব', colour: 'রং', temp: 'পৃষ্ঠের তাপমাত্রা', type: 'ধরন', lum: 'আলোর পরিমাণ', rise: 'ওঠে', high: 'সবচেয়ে উঁচুতে', set: 'ডোবে', cat: 'তালিকা নম্বর', cons: 'তারামণ্ডল', lit: 'আলোকিত অংশ', age: 'বয়স', sunDist: 'সূর্য থেকে', size: 'ব্যাস', year: 'সূর্যকে একবার ঘুরতে', next: 'সামনে', speed: 'গতি', height: 'উচ্চতা', over: 'এখন যার ওপরে', stars: 'এখানে আঁকা তারা', brightest: 'সবচেয়ে উজ্জ্বল তারা', vari: 'পরিবর্তনশীল তারা', phase: 'দশা' },
  up: (alt, dir) => `${dir} দিকে, দিগন্ত থেকে ${alt}° ওপরে`, mag: (m, w) => `মান ${m}, ${w}`,
  magWords: ['আকাশের সবচেয়ে উজ্জ্বলগুলোর একটি', 'উজ্জ্বল, সহজেই খুঁজে পাওয়া যায়', 'খালি চোখে সহজে দেখা যায়', 'দেখতে মোটামুটি অন্ধকার আকাশ লাগে', 'ক্ষীণ, বেশ অন্ধকার আকাশ লাগে'],
  ly: v => `${v} আলোকবর্ষ`, lightYear: (yrs, year) => year ? `যে আলো এখন দেখছেন, তা তারাটি ছেড়েছিল ${year} সালের দিকে।` : `যে আলো এখন দেখছেন, তা তারাটি ছেড়েছিল প্রায় ${yrs} বছর আগে।`,
  colours: ['নীলচে সাদা', 'সাদা', 'হলদে সাদা', 'হলুদ', 'কমলা', 'লাল'], temp: v => `প্রায় ${v} কেলভিন (রং থেকে হিসাব করা)`,
  cls: { O: 'অত্যন্ত উত্তপ্ত নীল তারা', B: 'উত্তপ্ত নীলচে সাদা তারা', A: 'সাদা তারা', F: 'হলদে সাদা তারা', G: 'সূর্যের মতো হলুদ তারা', K: 'কমলা তারা', M: 'অপেক্ষাকৃত শীতল লাল তারা' },
  lumCls: { I: 'অতিদানব', Ia: 'অতিদানব', Ib: 'অতিদানব', II: 'উজ্জ্বল দানব', III: 'দানব তারা', IV: 'উপদানব', V: 'প্রধান ধারার তারা' },
  lum: v => `সূর্যের ${v} গুণ`, never: 'এখান থেকে কখনো ওঠে না', always: 'এখান থেকে কখনো ডোবে না',
  far: (mkm, min) => `${bnNum((mkm / 10).toFixed(1))} কোটি কিলোমিটার; আলো আসতে লাগে ${min}`, mins: v => `${v} মিনিট`, hrs: v => `${v} ঘণ্টা`,
  km: v => `${v} কিমি`, kmh: v => `ঘণ্টায় ${v} কিমি`, days: v => `${v} দিন`, years: v => `${v} বছর`, pct: v => `${v}%`,
  opp: d => `${d} তারিখে পৃথিবীর সবচেয়ে কাছে, সবচেয়ে উজ্জ্বল`, elong: (d, when) => `${d} তারিখের দিকে ${when} সবচেয়ে ভালো দেখা যাবে`, when: { morning: 'ভোরের আকাশে', evening: 'সন্ধ্যার আকাশে' },
  fullOn: d => `পূর্ণিমা ${d}`, newOn: d => `অমাবস্যা ${d}`, lit: 'সূর্যের আলোয়', dark: 'পৃথিবীর ছায়ায়',
  src: { star: 'অবস্থান ও উজ্জ্বলতা: হিপারকস তালিকা। দূরত্ব ও ধরন: HYG ডেটাবেস।', planet: 'এই পাতাতেই Astronomy Engine দিয়ে হিসাব করা। ব্যাস ও কক্ষপথ: নাসার তথ্যপত্র।', moon: 'এই পাতাতেই Astronomy Engine দিয়ে হিসাব করা।', iss: 'সরাসরি অবস্থান: wheretheiss.at।', cons: 'হিপারকস তালিকা থেকে গোনা, ৫.৬ মান পর্যন্ত।' },
  tapHint: 'যেকোনো তারা, গ্রহ বা তারামণ্ডলের নামে চাপ দিলে তার বিস্তারিত দেখাবে।',
  search: 'খুঁজুন', searchPh: 'জেলা, তারা, গ্রহ…', none: 'কিছু পাওয়া যায়নি।', kinds: { dist: 'জেলা', star: 'তারা', planet: 'গ্রহ', cons: 'তারামণ্ডল', moon: 'চাঁদ' }
} });

const NAME_AT = new Map(SKY.N);
const GREEK = { Alp: 'α', Bet: 'β', Gam: 'γ', Del: 'δ', Eps: 'ε', Zet: 'ζ', Eta: 'η', The: 'θ', Iot: 'ι', Kap: 'κ', Lam: 'λ', Mu: 'μ', Nu: 'ν', Xi: 'ξ', Omi: 'ο', Pi: 'π', Rho: 'ρ', Sig: 'σ', Tau: 'τ', Ups: 'υ', Phi: 'φ', Chi: 'χ', Psi: 'ψ', Ome: 'ω' };
const KM_AU = 149597870.7;
// mean diameter in km and sidereal orbit in days, NASA planetary fact sheet
const PLANET_FACTS = { Mercury: [4879, 87.969], Venus: [12104, 224.701], Mars: [6779, 686.98], Jupiter: [139822, 4332.589], Saturn: [116464, 10759.22] };
const fmtDay = d => new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(d);
const one = v => T.n((+v).toFixed(1));
const constOf = (raDeg, dec) => { try { return A.Constellation(raDeg / 15, dec); } catch (e) { return null; } };
const constName = c => c ? (lang === 'bn' && BN_CONST[c.name] ? BN_CONST[c.name] : c.name) : '';
function starNames(i) {
  const x = STARX[i] || [], proper = NAME_AT.get(i) || x[9] || '';
  let des = '';
  if (x[2]) { const [g, sup] = x[2].split('-'); des = `${GREEK[g] || g}${sup ? `<sup>${sup}</sup>` : ''} ${x[4]}`; }
  else if (x[3]) des = `${x[3]} ${x[4]}`;
  else if (x[1]) des = `HD ${x[1]}`;
  else if (x[0]) des = `HIP ${x[0]}`;
  const bn = lang === 'bn' && proper && BN_STAR[proper] ? (Array.isArray(BN_STAR[proper]) ? BN_STAR[proper][0] : BN_STAR[proper]) : '';
  return { title: bn || proper || des, alt: bn ? proper : proper ? des : '' };
}
const hmAt = t => t ? T.time(t.date) : null;
function riseSet(body, pairs) {
  const o = observer(), now = A.MakeTime(new Date());
  let r = null, s = null, hi = null;
  try { r = A.SearchRiseSet(body, o, +1, now, 1); s = A.SearchRiseSet(body, o, -1, now, 1); hi = A.SearchHourAngle(body, o, 0, now); } catch (e) { /* leave the rows out */ }
  if (r && s) { pairs.push([T.i.f.rise, hmAt(r)]); if (hi) pairs.push([T.i.f.high, `${hmAt(hi.time)}, ${T.n(Math.round(hi.hor.altitude))}°`]); pairs.push([T.i.f.set, hmAt(s)]); }
  else if (hi) pairs.push([T.i.f.rise, hi.hor.altitude > 0 ? T.i.always : T.i.never]);
}
const whereNow = v => v.alt > 0 ? T.i.up(T.n(Math.round(v.alt)), dirWord(v.az)) : T.i.below;
const vecAA = (e, n, u) => ({ alt: Math.asin(clamp(u, -1, 1)) * R2D, az: (Math.atan2(e, n) * R2D + 360) % 360 });

function infoFor(sel) {
  if (sel.kind === 'day') return dayInfo(sel);
  if (sel.kind === 'hour') return hourInfo(sel);
  if (sel.kind === 'quake') return quakeInfo(sel);
  const F = T.i.f, pairs = [];
  if (sel.kind === 'star') {
    const i = sel.i, [ra, dec, mag, bv] = SKY.S[i], x = STARX[i] || [], nm = starNames(i), c = constOf(ra, dec);
    const v = vecAA(starHor[i * 3], starHor[i * 3 + 1], starHor[i * 3 + 2]);
    pairs.push([F.where, whereNow(v)]);
    pairs.push([F.bright, T.i.mag(one(mag), T.i.magWords[mag < 0.5 ? 0 : mag < 2 ? 1 : mag < 3.5 ? 2 : mag < 4.8 ? 3 : 4])]);
    if (x[5]) {
      const yr = new Date().getFullYear() - x[5];
      pairs.push([F.dist, `${T.i.ly(x[5] >= 100 ? T.big(Math.round(x[5])) : one(x[5]))}. ${T.i.lightYear(T.big(Math.round(x[5])), x[5] < 1500 && yr > 0 ? T.n(String(x[5] < 100 ? Math.round(yr) : Math.round(yr / 10) * 10)) : null)}`]);
    }
    if (bv != null) {
      pairs.push([F.colour, T.i.colours[bv < 0 ? 0 : bv < 0.3 ? 1 : bv < 0.58 ? 2 : bv < 0.81 ? 3 : bv < 1.4 ? 4 : 5]]);
      const k = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
      pairs.push([F.temp, T.i.temp(T.big(Math.round((k - 273) / 100) * 100))]);
    }
    const m = /^([OBAFGKM])[\d.]*\s*(Ia|Ib|III|II|IV|V|I)?/.exec(x[6] || '');
    if (m) pairs.push([F.type, `${T.i.cls[m[1]]}${m[2] ? `, ${T.i.lumCls[m[2]]}` : ''} <small>(${x[6]})</small>`]);
    if (x[8]) pairs.push([F.lum, T.i.lum(x[8] >= 100 ? T.big(Math.round(x[8])) : one(x[8]))]);
    A.DefineStar(A.Body.Star1, ra / 15, dec, 1000);
    riseSet(A.Body.Star1, pairs);
    if (x[10]) pairs.push([F.vari, `${GREEK[x[10]] || x[10]} ${x[4]}`]);
    pairs.push([F.cat, [x[0] ? `HIP ${x[0]}` : '', x[1] ? `HD ${x[1]}` : ''].filter(Boolean).join(' · ')]);
    return { title: nm.title, alt: nm.alt, kind: `${T.i.star}${c ? `, ${T.i.inCons(constName(c))}` : ''}`, pairs, src: T.i.src.star, look: v };
  }
  if (sel.kind === 'planet' || sel.kind === 'moon') {
    const name = sel.kind === 'moon' ? 'Moon' : sel.name, b = sel.kind === 'moon' ? sky.moon : sky.bodies.find(q => q.name === name);
    const now = A.MakeTime(new Date()), ill = A.Illumination(name, now), eq = A.Equator(name, now, observer(), false, true), c = constOf(eq.ra * 15, eq.dec);
    pairs.push([F.where, whereNow(b)]);
    if (sel.kind === 'moon') {
      const ph = A.MoonPhase(now), v = A.GeoMoon(now), km = Math.hypot(v.x, v.y, v.z) * KM_AU;
      pairs.push([F.lit, T.i.pct(T.n(Math.round(ill.phase_fraction * 100)))]);
      pairs.push([F.age, T.i.days(one(ph / 360 * 29.530588))]);
      pairs.push([F.dist, T.i.km(T.big(Math.round(km / 100) * 100))]);
      riseSet('Moon', pairs);
      const full = A.SearchMoonPhase(180, now, 40), nw = A.SearchMoonPhase(0, now, 40);
      const nx = [full && [full.date, T.i.fullOn(fmtDay(full.date))], nw && [nw.date, T.i.newOn(fmtDay(nw.date))]].filter(Boolean).sort((a, b) => a[0] - b[0]);
      pairs.push([F.next, nx.map(q => q[1]).join(lang === 'bn' ? '। ' : '. ') + (lang === 'bn' ? '।' : '.')]);
    } else {
      pairs.push([F.bright, T.i.mag(one(ill.mag), T.i.magWords[ill.mag < 0.5 ? 0 : ill.mag < 2 ? 1 : ill.mag < 3.5 ? 2 : ill.mag < 4.8 ? 3 : 4])]);
      const lm = ill.geo_dist * 8.316746;
      pairs.push([F.dist, T.i.far(Math.round(ill.geo_dist * KM_AU / 1e6), lm < 90 ? T.i.mins(T.n(Math.round(lm))) : T.i.hrs(one(lm / 60)))]);
      pairs.push([F.sunDist, T.i.far(Math.round(ill.helio_dist * KM_AU / 1e6), T.i.mins(T.n(Math.round(ill.helio_dist * 8.316746)))).split(';')[0]]);
      pairs.push([F.lit, T.i.pct(T.n(Math.round(ill.phase_fraction * 100)))]);
      riseSet(name, pairs);
      try {
        if (name === 'Mercury' || name === 'Venus') { const e = A.SearchMaxElongation(name, now); pairs.push([F.next, T.i.elong(fmtDay(e.time.date), T.i.when[e.visibility]) + '.']); }
        else { const o = A.SearchRelativeLongitude(name, 0, now); pairs.push([F.next, T.i.opp(fmtDay(o.date)) + '.']); }
      } catch (e) { /* leave it out */ }
      const pf = PLANET_FACTS[name];
      if (pf) { pairs.push([F.size, T.i.km(T.big(pf[0]))]); pairs.push([F.year, pf[1] < 800 ? T.i.days(T.n(String(Math.round(pf[1])))) : T.i.years(T.n((pf[1] / 365.25).toFixed(1)))]); }
    }
    const bn = BN_BODY[name];
    return { title: lang === 'bn' && bn ? bn : name, alt: lang === 'bn' && bn ? name : (bn || ''), kind: `${sel.kind === 'moon' ? T.i.moon : T.i.planet}${c ? `, ${T.i.inCons(constName(c))}` : ''}`, pairs, src: T.i.src[sel.kind], look: b };
  }
  if (sel.kind === 'iss' && state.iss) {
    const look = satLook(state.obs, state.iss);
    pairs.push([F.where, whereNow(look)]);
    pairs.push([F.height, T.i.km(T.n(String(Math.round(state.iss.alt))))]);
    if (state.iss.vel) pairs.push([F.speed, T.i.kmh(T.big(Math.round(state.iss.vel)))]);
    pairs.push([F.over, `${one(Math.abs(state.iss.lat))}° ${state.iss.lat >= 0 ? 'N' : 'S'}, ${one(Math.abs(state.iss.lon))}° ${state.iss.lon >= 0 ? 'E' : 'W'}`]);
    pairs.push([F.lit, state.iss.lit ? T.i.lit : T.i.dark]);
    return { title: lang === 'bn' ? 'আন্তর্জাতিক মহাকাশ স্টেশন' : 'International Space Station', alt: 'ISS', kind: T.i.iss, pairs, src: T.i.src.iss, look };
  }
  if (sel.kind === 'cons') {
    const [ra, dec, name] = SKY.C[sel.j], c = constOf(ra, dec), sym = c && c.symbol;
    const v = vecAA(labelHor[sel.j * 3], labelHor[sel.j * 3 + 1], labelHor[sel.j * 3 + 2]);
    pairs.push([F.where, whereNow(v)]);
    let n = 0, best = -1;
    for (let i = 0; i < N_STAR; i++) if (STARX[i] && STARX[i][4] === sym) { n++; if (best < 0 || SKY.S[i][2] < SKY.S[best][2]) best = i; }
    if (n) pairs.push([F.stars, T.n(String(n))]);
    if (best >= 0) { const nm = starNames(best); pairs.push([F.brightest, `<button type="button" class="lnk" data-star="${best}">${nm.title}</button>, ${T.i.mag(one(SKY.S[best][2]), '').replace(/, $/, '')}`]); }
    const bn = BN_CONST[name];
    return { title: lang === 'bn' && bn ? bn : name, alt: lang === 'bn' && bn ? name : (bn || ''), kind: `${T.i.cons}${sym ? ` (${sym})` : ''}`, pairs, src: T.i.src.cons, look: v };
  }
  return null;
}

const infoEl = document.createElement('aside');
infoEl.id = 'info'; infoEl.hidden = true; infoEl.setAttribute('aria-live', 'polite');
document.body.appendChild(infoEl);
let infoSel = null;
function fillInfo() {
  if (!infoSel) return;
  const d = infoFor(infoSel);
  if (!d) { closeInfo(); return; }
  if (state.skyShift && d.look && infoSel.kind !== 'iss' && d.pairs[0]) d.pairs[0][0] = T.tt.then;
  const top = infoEl.scrollTop;
  infoEl.innerHTML = `<div class="info-head"><div><h2>${d.title}${d.alt ? `<span class="alt">${d.alt}</span>` : ''}</h2><p class="small">${d.kind}</p></div><button type="button" class="x" id="info-x" aria-label="${T.i.close}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <ul class="inf">${d.pairs.filter(p => p && p[1]).map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul>
    ${d.look && d.look.alt > 0 ? `<button type="button" class="pill" id="info-show">${T.i.show}</button>` : ''}<p class="small src">${d.src}</p>`;
  infoEl.scrollTop = top;
}
function openInfo(sel, glide) {
  infoSel = sel;
  fillInfo();
  if (!infoSel) return;
  infoEl.hidden = false; document.body.classList.add('has-info');
  infoEl.classList.remove('in'); void infoEl.offsetWidth; infoEl.classList.add('in');
  if (glide) lookAt(sel);
  skyDirty = true;
}
// bring the chosen thing into the part of the sky the panel does not cover
function lookAt(sel) {
  const d = infoFor(sel);
  if (!d || !d.look || d.look.alt <= 0) return;
  const top = infoEl.getBoundingClientRect().top, lift = !isWide() ? Math.max(0, V.cy - Math.max(150, top * 0.56)) / V.f * R2D : 0;
  glideTo(d.look.az, d.look.alt - lift);
}
function closeInfo() { infoSel = null; infoEl.hidden = true; document.body.classList.remove('has-info'); skyDirty = true; }
infoEl.addEventListener('click', e => {
  if (e.target.closest('#info-x')) { closeInfo(); return; }
  if (e.target.closest('#info-show')) { lookAt(infoSel); return; }
  const s = e.target.closest('[data-star]');
  if (s) openInfo({ kind: 'star', i: +s.dataset.star }, true);
});
setInterval(() => { if (infoSel) fillInfo(); }, 20000);

// where the chosen thing is on the canvas right now
function selVec() {
  const s = infoSel;
  if (!s) return null;
  if (s.kind === 'star') return [starHor[s.i * 3], starHor[s.i * 3 + 1], starHor[s.i * 3 + 2]];
  if (s.kind === 'cons') return [labelHor[s.j * 3], labelHor[s.j * 3 + 1], labelHor[s.j * 3 + 2]];
  const b = s.kind === 'moon' ? sky.moon : s.kind === 'planet' ? sky.bodies.find(q => q.name === s.name) : null;
  if (b) return [b.e, b.n, b.u];
  if (s.kind === 'iss' && state.iss) { const l = satLook(state.obs, state.iss), a = l.az * D2R, h = l.alt * D2R; return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)]; }
  return null;
}
function drawPick(t) {
  const v = selVec();
  if (!v || v[2] < 0 || !proj(v[0], v[1], v[2])) return;
  const beat = reduceMotion ? 0.5 : (t % 1800) / 1800, r = infoSel.kind === 'moon' ? 26 : infoSel.kind === 'cons' ? 30 : 15;
  ctx.save();
  ctx.strokeStyle = 'rgba(233,196,106,.95)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, 6.2832); ctx.stroke();
  ctx.globalAlpha = 1 - beat; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(pt[0], pt[1], r + beat * 16, 0, 6.2832); ctx.stroke();
  ctx.restore();
  if (!reduceMotion) skyDirty = true;
}
function pickSky(x, y) {
  let best = null, bd = 24;
  const tryAt = (obj, e, n, u, bonus) => { if (u < 0.01 || !proj(e, n, u)) return; const d = Math.hypot(pt[0] - x, pt[1] - y) - bonus; if (d < bd) { bd = d; best = obj; } };
  tryAt({ kind: 'moon' }, sky.moon.e, sky.moon.n, sky.moon.u, 12);
  for (const b of sky.bodies) tryAt({ kind: 'planet', name: b.name }, b.e, b.n, b.u, 9);
  if (state.iss) { const l = satLook(state.obs, state.iss); if (l.alt > 0) { const a = l.az * D2R, h = l.alt * D2R; tryAt({ kind: 'iss' }, Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h), 8); } }
  const lim = limMag() + 0.5;
  for (let i = 0; i < N_STAR; i++) { const m = SKY.S[i][2]; if (m > lim) continue; tryAt({ kind: 'star', i }, starHor[i * 3], starHor[i * 3 + 1], starHor[i * 3 + 2], (6 - m) * 1.4); }
  if ((!best || bd > 8) && state.lines) for (let j = 0; j < SKY.C.length; j++) {
    const u = labelHor[j * 3 + 2];
    if (u < 0.05 || !proj(labelHor[j * 3], labelHor[j * 3 + 1], u)) continue;
    if (Math.abs(pt[0] - x) < 46 && Math.abs(pt[1] - y) < 16) { best = { kind: 'cons', j }; break; }
  }
  return best;
}
(() => {
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9 || performance.now() - down.t > 600) { down = null; return; }
    down = null;
    const r = canvas.getBoundingClientRect(), hit = pickSky(e.clientX - r.left, e.clientY - r.top);
    if (hit) openInfo(hit, false); else if (infoSel) closeInfo();
  });
})();

/* search: districts, divisions, named stars, planets, constellations */
const searchEl = document.createElement('div');
searchEl.id = 'search'; searchEl.hidden = true;
searchEl.innerHTML = '<div class="search-box"><input id="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="x" id="q-x"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul id="q-list"></ul>';
document.body.appendChild(searchEl);
let searchIndex = null;
function buildIndex() {
  const ix = [];
  AREAS.forEach(a => ix.push({ k: `${a.name} ${a.bn} ${BD_DIV[a.div][0]} ${BD_DIV[a.div][1]}`.toLowerCase(), en: a.name, bn: a.bn, sub: () => `${T.i.kinds.dist}, ${T.divOf(a)}`, go: () => selectArea(a.i), pri: a.major ? 0 : 1 }));
  if (UPZ) UPZ.u.forEach((r, k) => ix.push({ k: `${upzEn(r)} ${r[1]} ${r[6] || ''} ${(r[7] || '').split('.')[0]}`.toLowerCase(), en: upzEn(r), bn: upzBn(r), sub: () => `${r[7] ? T.i.kinds.upzOnly : T.i.kinds.thana}, ${T.distOf(AREAS[r[2]])}`, go: () => { selectArea(r[2]); if (r[8] === 2) { if (state.folded) $('#fold').click(); } else setTimeout(() => selectSub(k), 450); }, pri: r[7] ? 1.5 : 1.7 }));
  ix.push({ k: 'moon চাঁদ chand', en: 'Moon', bn: 'চাঁদ', sub: () => T.i.kinds.moon, sky: { kind: 'moon' }, pri: 0 });
  PLANETS.forEach(([name]) => ix.push({ k: `${name} ${BN_BODY[name] || ''}`.toLowerCase(), en: name, bn: BN_BODY[name] || name, sub: () => T.i.kinds.planet, sky: { kind: 'planet', name }, pri: 0 }));
  SKY.C.forEach(([, , name], j) => ix.push({ k: `${name} ${BN_CONST[name] || ''}`.toLowerCase(), en: name, bn: BN_CONST[name] || name, sub: () => T.i.kinds.cons, sky: { kind: 'cons', j }, pri: 2 }));
  for (let i = 0; i < N_STAR; i++) {
    const p = NAME_AT.get(i) || (STARX[i] && STARX[i][9]);
    if (!p) continue;
    const b = BN_STAR[p] ? (Array.isArray(BN_STAR[p]) ? BN_STAR[p][0] : BN_STAR[p]) : '';
    ix.push({ k: `${p} ${b}`.toLowerCase(), en: p, bn: b || p, sub: () => `${T.i.kinds.star}, ${T.i.mag(one(SKY.S[i][2]), '').replace(/, $/, '')}`, sky: { kind: 'star', i }, pri: 1 + SKY.S[i][2] / 10 });
  }
  return ix;
}
function runSearch() {
  const q = $('#q').value.trim().toLowerCase(), list = $('#q-list');
  if (!q) {   // nothing typed yet: say what can be typed and offer a few places to start from
    const sky = searchIndex.filter(r => r.sky && r.pri === 0), big = searchIndex.filter(r => r.go && r.pri === 0);
    const pick = state.view === 'night' ? sky.slice(0, 4).concat(big.slice(0, 4)) : big;
    list.innerHTML = `<li class="none">${T.ux.sTry}</li>` + pick.map(r => `<li><button type="button" data-hit="${searchIndex.indexOf(r)}"><b>${lang === 'bn' ? r.bn : r.en}</b><span>${r.sub()}</span></button></li>`).join('');
    return;
  }
  const hits = searchIndex.filter(r => r.k.includes(q)).sort((a, b) => (a.k.startsWith(q) ? 0 : 1) - (b.k.startsWith(q) ? 0 : 1) || a.pri - b.pri).slice(0, 8);
  list.innerHTML = hits.length ? hits.map(r => `<li><button type="button" data-hit="${searchIndex.indexOf(r)}"><b>${lang === 'bn' ? r.bn : r.en}</b><span>${r.sub()}</span></button></li>`).join('') : `<li class="none">${T.i.none}</li>`;
}
function openSearch(on) {
  searchEl.hidden = !on;
  if (!on) return;
  if (!searchIndex) searchIndex = buildIndex();
  loadUpz().catch(() => {});
  const q = $('#q'); q.placeholder = T.i.searchPh; q.setAttribute('aria-label', T.i.search); q.value = ''; runSearch();
  q.focus();
}
searchEl.addEventListener('input', runSearch);
searchEl.addEventListener('keydown', e => { if (e.key === 'Escape') openSearch(false); if (e.key === 'Enter') { const b = searchEl.querySelector('[data-hit]'); if (b) b.click(); } });
searchEl.addEventListener('click', e => {
  if (e.target === searchEl || e.target.closest('#q-x')) { openSearch(false); return; }
  const b = e.target.closest('[data-hit]');
  if (!b) return;
  const r = searchIndex[+b.dataset.hit];
  openSearch(false);
  if (r.go) { closeInfo(); r.go(); return; }
  if (state.view !== 'night') { document.querySelector('[data-mode="night"]').click(); setTimeout(() => openInfo(r.sky, true), 900); }
  else openInfo(r.sky, true);
});
$('#find').addEventListener('click', () => openSearch(true));

/* ------------------------------------------------------------------ */
/* The district itself: a live extract and lead picture from Wikipedia  */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, { wki: { about: a => `About ${a.name}`, from: 'From Wikipedia, loaded live.', more: 'Read the article', photo: 'Picture: Wikimedia Commons. Author and licence are on its file page.', code: 'BBS district code', div: 'Division', hq: 'District headquarters' } });
Object.assign(LANG.bn, { wki: { about: a => `${a.bn} জেলা সম্পর্কে`, from: 'উইকিপিডিয়া থেকে, সরাসরি আনা।', more: 'পুরো নিবন্ধ পড়ুন', photo: 'ছবি: উইকিমিডিয়া কমন্স। আলোকচিত্রী ও লাইসেন্স ছবির নিজের পাতায় আছে।', code: 'বিবিএস জেলা কোড', div: 'বিভাগ', hq: 'জেলা সদর' } });
const wikiStore = new Map();
async function wikiTry(host, title, must) {
  const res = await fetch(`https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`);
  if (!res.ok) return null;
  const j = await res.json();
  // only an article that is plainly about a place in Bangladesh is accepted
  if (!j || j.type !== 'standard' || !must.test(`${j.description || ''} ${j.extract || ''}`)) return null;
  const th = j.thumbnail && j.thumbnail.source, file = th && /\/commons\/thumb\/[^/]+\/[^/]+\/([^/]+)\//.exec(th);
  return { text: j.extract, url: j.content_urls && j.content_urls.desktop ? j.content_urls.desktop.page : null, img: null, img0: null, file: null };
}
const WIKI_EN = { Chapainababganj: 'Chapai Nawabganj District' };
function wikiTarget() {
  if (state.sub != null && UPZ) { const r = UPZ.u[state.sub], e = upzEn(r), b = upzBn(r), bnOk = /[\u0980-\u09ff]/.test(b); return { key: `u${state.sub}`, en: /[a-z]/i.test(e) ? [`${e} Upazila`, `${e} Thana`] : [], bn: bnOk ? [`${b} উপজেলা`, `${b} থানা`] : [] }; }
  if (state.selected != null) return distTarget(AREAS[state.selected]);
  return null;
}
const distTarget = a => ({ key: `d${a.i}`, en: [WIKI_EN[a.name] || `${a.name} District`, `${a.name} District, Bangladesh`], bn: [`${a.bn} জেলা`, `${a.bn} জেলা, বাংলাদেশ`] });
async function wikiGet(tg, lg) {
  const key = `${tg.key}|${lg}`;
  if (wikiStore.has(key)) return wikiStore.get(key);
  const must = lg === 'bn' ? /বাংলাদেশ/ : /Bangladesh/i, host = `${lg}.wikipedia.org`;
  let got = null;
  for (const t of tg[lg]) { try { got = await wikiTry(host, t, must); } catch (e) { got = null; } if (got) break; }
  wikiStore.set(key, got);
  return got;
}
function loadWiki(tg) {
  if (wikiStore.has(`${tg.key}|${lang}`)) return;
  wikiGet(tg, lang).then(() => { const now = wikiTarget(); if (now && now.key === tg.key) { moreSig = ''; renderCard(); } });
}
function aboutSec(a) {
  const tg = wikiTarget(), w = tg ? wikiStore.get(`${tg.key}|${lang}`) : null, d = BD_DIST[a.i], sp = state.sub != null && UPZ ? subPlace(state.sub) : null;
  const code = sp ? UPZ.u[sp.k][5] : String(d[5]);
  const ur = sp ? UPZ.u[sp.k] : null, host = ur ? ur[7] : UPZ && UPZ.dom ? UPZ.dom[a.i] : null, at = sp || a;
  const links = `<p class="links">${host ? `<a class="chip" href="https://${host}" target="_blank" rel="noopener">${T.u.site}: ${host}</a>` : ''}<a class="chip" href="${gmaps(at.lat, at.lon, sp ? 12 : 10)}" target="_blank" rel="noopener">${T.u.gmaps}</a></p>${ur && ur[8] === 1 ? `<p class="dim small">${T.u.noShape}</p>` : ''}`;
  const facts = kv([ur ? [T.u.kind, ur[7] ? T.u.upz : T.u.thana] : null, sp ? [T.dist, T.area(a)] : null, [T.wki.div, BD_DIV[a.div][lang === 'bn' ? 1 : 0]], code ? [sp ? 'BBS' : T.wki.code, code] : null, sp ? null : [T.wki.hq, `${T.n(a.lat.toFixed(2))}° N, ${T.n(a.lon.toFixed(2))}° E`]]);
  const txt = w && w.text ? `<p class="wk-text">${w.text.replace(/</g, '&lt;')}</p><p class="dim small">${T.wki.from}${w.url ? ` <a href="${w.url}" target="_blank" rel="noopener">${T.wki.more}</a>.` : ''}</p>` : '';
  return sec(sp ? (lang === 'bn' ? `${sp.bn} সম্পর্কে` : `About ${sp.name}`) : T.wki.about(a), facts + txt + links) + upzListSec(a);
}
if (/[?&]check=wiki/.test(location.search)) (async () => {
  const bad = [];
  for (const a of AREAS) for (const lg of ['en', 'bn']) { const w = await wikiGet(distTarget(a), lg); if (!w) bad.push(`${a.name}:${lg}`); }
  const pre = document.createElement('pre'); pre.id = 'chk'; pre.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000;color:#fff;padding:20px;white-space:pre-wrap;font-size:12px';
  pre.textContent = `WIKICHECK ${AREAS.length * 2 - bad.filter(b => !b.endsWith('noimg')).length}/${AREAS.length * 2} ok. Problems: ${bad.join(', ') || 'none'}`;
  document.body.appendChild(pre);
})();

/* ------------------------------------------------------------------ */
/* Upazilas and city thanas: outlines loaded when first needed          */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, { u: { kind: 'Type', upz: 'Upazila, on the government list', thana: 'City thana, from the 2015 BBS boundaries', site: 'Official website', gmaps: 'Open in Google Maps', noShape: 'The open boundary data (2015) has no outline for this upazila, so it is marked at its headquarters.', noPos: 'A name with a dashed edge has no outline or position in open data yet; it opens that upazila’s official website.', thanaList: n => `City thanas (${n})`, thanaSrc: 'Metropolitan thanas, from the Bangladesh Bureau of Statistics boundaries (2015). They are not on the upazila list.' } });
Object.assign(LANG.bn, { u: { kind: 'ধরন', upz: 'উপজেলা, সরকারি তালিকাভুক্ত', thana: 'মহানগর থানা, ২০১৫ সালের বিবিএস সীমানা অনুযায়ী', site: 'সরকারি ওয়েবসাইট', gmaps: 'গুগল ম্যাপে খুলুন', noShape: 'খোলা সীমানা-তথ্যে (২০১৫) এই উপজেলার সীমারেখা নেই, তাই উপজেলা সদরের জায়গায় চিহ্ন দেওয়া হয়েছে।', noPos: 'ড্যাশ-ঘেরা নামের উপজেলার সীমারেখা বা অবস্থান খোলা তথ্যে এখনো নেই; চাপ দিলে সেই উপজেলার সরকারি ওয়েবসাইট খুলবে।', thanaList: n => `মহানগর থানা (${n}টি)`, thanaSrc: 'মহানগর এলাকার থানা, বাংলাদেশ পরিসংখ্যান ব্যুরোর ২০১৫ সালের সীমানা থেকে। এগুলো উপজেলার তালিকায় নেই।' } });
Object.assign(LANG.en, { distOf: a => `${a.name} district`, tapUpz: 'Tap an upazila or thana inside the district for its own reading.', upzList: n => `Upazilas (${n})`, upzSrc: 'As listed on the National Portal, bangladesh.gov.bd.', upzLoad: 'Loading its readings…', dist: 'District', portal: 'Official list' });
Object.assign(LANG.bn, { distOf: a => `${a.bn} জেলা`, tapUpz: 'জেলার ভেতরের যেকোনো উপজেলা বা থানায় চাপ দিলে সেখানকার তথ্য দেখাবে।', upzList: n => `উপজেলা (${n}টি)`, upzSrc: 'জাতীয় তথ্য বাতায়ন bangladesh.gov.bd-এর তালিকা অনুযায়ী।', upzLoad: 'এখানকার তথ্য আনা হচ্ছে…', dist: 'জেলা', portal: 'সরকারি তালিকা' });
LANG.en.i.kinds.upz = 'Upazila or thana'; LANG.bn.i.kinds.upz = 'উপজেলা বা থানা';
LANG.en.i.kinds.upzOnly = 'Upazila'; LANG.bn.i.kinds.upzOnly = 'উপজেলা'; LANG.en.i.kinds.thana = 'City thana'; LANG.bn.i.kinds.thana = 'মহানগর থানা';
{ // in Bangla, a place inside a district is not itself a "জেলা"
  const swap = (s, p) => p && p.sub ? String(s).split(`${p.bn} জেলা`).join(`${p.bn} এলাকা`) : s;
  for (const k of ['skyNow', 'skyTonight', 'placeFor', 'issFar', 'issUp', 'compassFor']) { const f = LANG.bn[k]; LANG.bn[k] = (...a) => swap(f(...a), a.find(x => x && typeof x === 'object' && 'bn' in x)); }
}
const DHAKA_THANA_BN = { 'Adabor': 'আদাবর', 'Badda': 'বাড্ডা', 'Bangshal': 'বংশাল', 'Biman Bandar': 'বিমানবন্দর', 'Cantonment': 'ক্যান্টনমেন্ট', 'Chak Bazar': 'চকবাজার', 'Dakshinkhan': 'দক্ষিণখান', 'Darus Salam': 'দারুস সালাম', 'Demra': 'ডেমরা', 'Dhanmondi': 'ধানমন্ডি', 'Gendaria': 'গেন্ডারিয়া', 'Gulshan': 'গুলশান', 'Hazaribagh': 'হাজারীবাগ', 'Jatrabari': 'যাত্রাবাড়ী', 'Kadamtali': 'কদমতলী', 'Kafrul': 'কাফরুল', 'Kalabagan': 'কলাবাগান', 'Kamrangir Char': 'কামরাঙ্গীরচর', 'Khilgaon': 'খিলগাঁও', 'Khilkhet': 'খিলক্ষেত', 'Kotwali': 'কোতোয়ালি', 'Lalbagh': 'লালবাগ', 'Mirpur': 'মিরপুর', 'Mohammadpur': 'মোহাম্মদপুর', 'Motijheel': 'মতিঝিল', 'New Market': 'নিউ মার্কেট', 'Pallabi': 'পল্লবী', 'Paltan': 'পল্টন', 'Ramna': 'রমনা', 'Rampura': 'রামপুরা', 'Sabujbagh': 'সবুজবাগ', 'Shah Ali': 'শাহ আলী', 'Shahbagh': 'শাহবাগ', 'Sher-e-bangla Nagar': 'শেরেবাংলা নগর', 'Shyampur': 'শ্যামপুর', 'Sutrapur': 'সূত্রাপুর', 'Tejgaon': 'তেজগাঁও', 'Tejgaon Ind. Area': 'তেজগাঁও শিল্পাঞ্চল', 'Turag': 'তুরাগ', 'Uttar Khan': 'উত্তরখান', 'Uttara': 'উত্তরা' };
let UPZ = null, upzLoading = null, upzLayer = null, upzShown = -1;
const upzOf = [], subStore = new Map();
function loadUpz() {
  if (UPZ) return Promise.resolve(UPZ);
  if (!upzLoading) upzLoading = fetch(`upazilas.json?v=${BUILD}`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(`upazilas ${r.status}`); return r.json(); }).then(j => {
    j.u.forEach(r => { const v = !r[1] && (r[2] === CAPITAL.i ? DHAKA_THANA_BN[r[0]] : (MORE_BN[AREAS[r[2]].name] || {})[r[0]]); if (v) r[1] = v; });
    UPZ = j;
    if (searchIndex) { searchIndex = buildIndex(); if (!searchEl.hidden) runSearch(); }
    return j;
  }).catch(e => { upzLoading = null; throw e; });
  return upzLoading;
}
const EN_NEW = { 'ফটিকছড়ি উত্তর': 'Fatikchhari Uttar', 'বাঙ্গরা': 'Bangra', 'চন্দ্রগঞ্জ': 'Chandraganj', 'মোকামতলা': 'Mokamtala', 'ভূল্লী': 'Bhulli', 'রুহিয়া': 'Ruhia', 'দক্ষিণ গফরগাঁও': 'Dakshin Gafargaon' };
// r = [English, Bangla (outline source), district, lat, lon, BBS code, official Bangla name, official website, 1 = position only / 2 = no position]
const upzBn = r => r[6] || r[1] || r[0];
const upzEn = r => r[0] || EN_NEW[r[6]] || r[6];
const subPlace = k => { const r = UPZ.u[k], a = AREAS[r[2]]; return { ...a, name: upzEn(r), bn: upzBn(r), lat: r[3], lon: r[4], sub: true, k, dist: a, mine: false }; };
const ptStyle = k => state.sub === k ? { radius: 9, color: '#ffffff', weight: 2.5, opacity: 1, fillColor: '#e9c46a', fillOpacity: 1 } : { radius: 6, color: '#e9c46a', weight: 2, opacity: 1, fillColor: '#ffffff', fillOpacity: 0.95 };
const styleOf = k => (UPZ.u[k][8] === 1 ? ptStyle : upzStyle)(k);
const upzBounds = k => upzOf[k] && upzOf[k].getBounds ? upzOf[k].getBounds() : L.latLng(UPZ.u[k][3], UPZ.u[k][4]).toBounds(14000);
const gmaps = (lat, lon, z) => `https://www.google.com/maps/@?api=1&map_action=map&center=${lat}%2C${lon}&zoom=${z}&basemap=satellite`;
const upzName = k => lang === 'bn' ? upzBn(UPZ.u[k]) : upzEn(UPZ.u[k]);
const upzStyle = k => state.sub === k ? { color: '#e9c46a', weight: 2.6, opacity: 1, dashArray: null, fillColor: '#e9c46a', fillOpacity: 0.16 } : { color: '#ffffff', weight: 0.9, opacity: 0.8, dashArray: '3 3', fillColor: '#ffffff', fillOpacity: 0.01 };
function showUpz(i) {
  if (!map || upzShown === i) return;
  if (upzLayer) { map.removeLayer(upzLayer); upzLayer = null; }
  upzShown = i; upzOf.length = 0;
  if (i == null) return;
  loadUpz().then(() => {
    if (state.selected !== i || upzShown !== i || upzLayer) return;
    upzLayer = L.geoJSON({ type: 'FeatureCollection', features: UPZ.shapes.features.filter(f => UPZ.u[f.properties.k][2] === i) }, {
      style: f => upzStyle(f.properties.k),
      onEachFeature: (f, layer) => {
        const k = f.properties.k; upzOf[k] = layer; layer.upzK = k;
        layer.on('click', e => { L.DomEvent.stopPropagation(e); selectSub(k); });
        layer.bindTooltip(upzName(k), { permanent: true, direction: 'center', className: 'upz-t', interactive: false });
      }
    }).addTo(map);
    // upazilas the 2015 outlines do not have are marked at their headquarters
    UPZ.u.forEach((r, k) => {
      if (r[2] !== i || r[8] !== 1) return;
      const m = L.circleMarker([r[3], r[4]], ptStyle(k)); m.upzK = k; upzOf[k] = m;
      m.on('click', e => { L.DomEvent.stopPropagation(e); selectSub(k); });
      m.bindTooltip(upzName(k), { permanent: true, direction: 'bottom', offset: [0, 5], className: 'upz-t', interactive: false });
      upzLayer.addLayer(m);
    });
    upzLabels();
  }).catch(() => { upzShown = -1; });
}
// a name is shown only where its own outline is wide enough to hold it
function upzLabels() {
  if (!upzLayer) return;
  upzLayer.eachLayer(l => {
    if (!l.feature) return;
    const b = l.getBounds(), a = map.latLngToContainerPoint(b.getNorthWest()), c = map.latLngToContainerPoint(b.getSouthEast()), tip = l.getTooltip(), el = tip && tip.getElement();
    // a name that would sit on a district's pin or its label gives way to it
    const ctr = map.latLngToContainerPoint(tip.getLatLng() || b.getCenter());
    const onPin = AREAS.some(d => pinShown(d.i) && (() => { const q = map.latLngToContainerPoint([d.lat, d.lon]); return Math.abs(q.x - ctr.x) < 54 && ctr.y - q.y > -26 && ctr.y - q.y < 44; })());
    if (el) el.style.display = l.feature.properties.k === state.sub || (!onPin && c.x - a.x > 62 && c.y - a.y > 28) ? '' : 'none';
  });
}
function selectSub(k) {
  if (k != null && (!UPZ || UPZ.u[k][8] === 2)) return;
  userMoved = false;
  const was = state.sub;
  state.sub = k;
  if (was != null && upzOf[was]) upzOf[was].setStyle(styleOf(was));
  if (k != null && upzOf[k]) { upzOf[k].setStyle(styleOf(k)); upzOf[k].bringToFront(); }
  if (k != null) loadSub(k);
  syncPlace(); moreSig = ''; renderCard(); upzLabels();
  if (!map) return;
  if (k != null) map.flyToBounds(upzBounds(k), { ...mapPad(), maxZoom: 12.5, duration: reduceMotion ? 0 : 1.1 });
  else if (state.selected != null) map.flyToBounds(shapeOf[state.selected].getBounds(), { ...mapPad(), maxZoom: 10.5, duration: reduceMotion ? 0 : 1 });
}
// a single point's own weather and air, asked for only when someone opens it
async function loadSub(k) {
  const c = subStore.get(k);
  if (c && Date.now() - c.at < 14 * 60000) return;
  const p = subPlace(k), ll = `latitude=${p.lat}&longitude=${p.lon}`;
  const [w, q] = await Promise.allSettled([
    getJson(`https://api.open-meteo.com/v1/forecast?${ll}&current=${WX_BASE},pressure_msl,wind_gusts_10m&timezone=Asia%2FDhaka`).then(j => j[0].current).catch(() => metFor(`u${k}`, p.lat, p.lon, false).then(metCurrent)),
    getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${ll}&current=${AQ_BASE},sulphur_dioxide,carbon_monoxide&timezone=Asia%2FDhaka`).then(j => j[0].current)
  ]);
  subStore.set(k, { r: readingOf(w.status === 'fulfilled' ? w.value : null, q.status === 'fulfilled' ? q.value : null), at: Date.now() });
  if (state.sub === k) { setHaze(); moreSig = ''; renderCard(); skyDirty = true; }
}
setInterval(() => { if (state.sub != null) loadSub(state.sub); }, 15 * 60000);
$('#lang').addEventListener('click', () => setTimeout(() => { if (upzLayer) upzLayer.eachLayer(l => l.setTooltipContent(upzName(l.upzK))); }, 0));
// the official list of a district's upazilas, with the map's English spelling where the two agree
function upzListSec(a) {
  const names = GOV_UPZ[a.i];
  if (!names) return '';
  const src = `<p class="dim small">${T.upzSrc} <a href="https://bangladesh.gov.bd/views/upazila-list" target="_blank" rel="noopener">${T.portal}</a>.</p>`;
  if (!UPZ) return sec(T.upzList(T.n(String(names.length))), `<p class="wk-text">${names.join(', ')}</p>${src}`);
  const all = UPZ.u.map((r, k) => ({ r, k })).filter(o => o.r[2] === a.i), off = all.filter(o => o.r[7]), than = all.filter(o => !o.r[7]);
  const chip = ({ r, k }) => r[8] === 2 ? `<a class="chip ext" href="https://${r[7]}" target="_blank" rel="noopener">${upzName(k)}</a>` : `<button type="button" class="chip${state.sub === k ? ' on' : ''}" data-upz="${k}">${upzName(k)}</button>`;
  let html = sec(T.upzList(T.n(String(off.length))), `<div class="upz-list">${off.map(chip).join('')}</div>${off.some(o => o.r[8] === 2) ? `<p class="dim small">${T.u.noPos}</p>` : ''}${src}`);
  if (than.length) html += sec(T.u.thanaList(T.n(String(than.length))), `<div class="upz-list">${than.map(chip).join('')}</div><p class="dim small">${T.u.thanaSrc}</p>`);
  return html;
}

/* the page keeps itself current: when a newer build is published, it reloads once the visitor is idle */
const BUILD = '__BUILD__';
let lastTouch = Date.now();
for (const ev of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(ev, () => { lastTouch = Date.now(); }, { passive: true });
async function checkVersion(atStart) {
  try {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.build || j.build === BUILD || sessionStorage.getItem('bn-reloaded') === j.build) return;
    if (!atStart && document.visibilityState === 'visible' && Date.now() - lastTouch < 20000) { setTimeout(checkVersion, 30000); return; }
    sessionStorage.setItem('bn-reloaded', j.build);
    location.replace(`${location.pathname}?v=${j.build}`);
  } catch (e) { /* offline: try again later */ }
}
setInterval(checkVersion, 5 * 60000);
// the page itself is kept for use without a connection; online, the network copy always wins
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !location.hostname.endsWith('.test')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('offline', () => { if (state.data) state.dataError = 'stale'; renderCard(); });
window.addEventListener('online', () => { refresh(); refreshOutlook(); refreshQuakes(); checkVersion(true); });
// a copy the browser kept from an earlier visit checks for a newer one straight away
setTimeout(() => checkVersion(true), 1500);
window.addEventListener('pageshow', e => { if (e.persisted) checkVersion(true); });
// nothing saved by an older version is carried into a newer one
try {
  if (localStorage.getItem('bn-build') !== BUILD) {
    for (const k of Object.keys(localStorage)) if (k.startsWith('living-dhaka-') || k === CACHE_KEY || k === RAW_KEY) localStorage.removeItem(k);
    localStorage.setItem('bn-build', BUILD);
  }
} catch (e) { /* storage is optional */ }
if (/^\d{14}$/.test(BUILD)) {
  const at = new Date(Date.UTC(+BUILD.slice(0, 4), +BUILD.slice(4, 6) - 1, +BUILD.slice(6, 8), +BUILD.slice(8, 10), +BUILD.slice(10, 12)));
  const f = loc => new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(at);
  LANG.en.creditMini += ` Page version: ${f('en-GB')}.`;
  LANG.bn.creditMini += ` পাতার সংস্করণ: ${f('bn-BD')}।`;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });

/* ------------------------------------------------------------------ */
/* Details for a calendar day, a forecast hour and an earthquake;       */
/* world clocks, tithi, freshness panel, map colours, opening           */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, { tt: { label: 'Sky time', hrBack: '1 hour earlier', hrOn: '1 hour later', dayBack: '1 day earlier', dayOn: '1 day later', now: 'Back to now', then: 'In the sky then', title: d => `The sky at ${LANG.en.time(d)}, ${LANG.en.date(d)}` } });
Object.assign(LANG.bn, { tt: { label: 'আকাশের সময়', hrBack: '১ ঘণ্টা আগে', hrOn: '১ ঘণ্টা পরে', dayBack: '১ দিন আগে', dayOn: '১ দিন পরে', now: 'এখনকার সময়ে ফিরুন', then: 'সেই সময়ে আকাশে', title: d => `${LANG.bn.date(d)}, ${LANG.bn.time(d)}: তখনকার আকাশ` } });
Object.assign(LANG.en, { x: {
  day: 'Day', hour: 'Forecast hour', quake: 'Earthquake',
  f: { bangla: 'Bangla date', hijri: 'Hijri date', sunrise: 'Sunrise', sunset: 'Sunset', length: 'Daylight', moon: 'Moon that evening', tithi: 'Tithi at sunrise', nat: 'National day', wx: 'Weather', temp: 'Temperature', rain: 'Chance of rain', uv: 'UV index', vis: 'Visibility', dew: 'Dew point', aqi: 'Air quality', pm: 'PM2.5', mag: 'Magnitude', where: 'Where', when: 'When', far: 'From here', depth: 'Depth', pos: 'Position' },
  hm: (h, m) => `${h} h ${m} min`, lit: v => `${v}% lit`, fromHere: (km, dir) => `${km} km to the ${dir}`, km: v => `${v} km`,
  src: { day: 'Dates and Sun times are worked out in this page for the chosen place. The Hijri date is an estimate.', hourOm: 'Forecast: Open-Meteo. Air forecast: Copernicus (CAMS).', hourMet: 'Forecast: MET Norway.', quake: 'U.S. Geological Survey.' },
  layer: 'Map colours', layerAir: 'Air quality', layerTemp: 'Temperature',
  nightOnly: 'followed only while the night sky is showing', tmr: 'tomorrow',
  hWorld: 'Bangladesh time and the world', same: 'same time', ahead: h => `${h} h ahead`, behind: h => `${h} h behind`,
  cities: ['Kolkata', 'Riyadh', 'Dubai', 'Kuala Lumpur', 'Singapore', 'Tokyo', 'Sydney', 'London', 'New York', 'Toronto'],
  hTithi: 'Tithi (lunar day)', tithiNow: (n, t) => `${n}, until ${t}.`, tithiNote: 'Worked out from the angle between the Moon and the Sun at this moment. A printed panjika names the tithi at sunrise and can differ.',
  paksha: ['Shukla', 'Krishna'], tithis: ['Pratipad', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'], full: 'Purnima (full moon)', dark: 'Amavasya (new moon)',
  spark: (lo, hi) => `Temperature over the next 24 hours: low ${lo}°, high ${hi}°.`,
  hStatus: 'How fresh is this page', st: ['Weather', 'Air quality', 'Forecast', 'Earthquakes', 'Space station', 'Sun, Moon and stars', 'This page'], upd: (who, t) => `${who}, updated ${t}`, loaded: who => `${who}, loaded`, notYet: 'not loaded; trying again', sky10: 'recalculated every 10 seconds', ver: t => `version of ${t}`,
  stNote: 'Weather is asked for every 15 minutes, air every hour, earthquakes every 10 minutes and the space station every 10 seconds. The page reloads itself when a newer version is published.'
} });
Object.assign(LANG.bn, { x: {
  day: 'দিন', hour: 'পূর্বাভাসের ঘণ্টা', quake: 'ভূমিকম্প',
  f: { bangla: 'বাংলা তারিখ', hijri: 'হিজরি তারিখ', sunrise: 'সূর্যোদয়', sunset: 'সূর্যাস্ত', length: 'দিনের দৈর্ঘ্য', moon: 'সেই সন্ধ্যার চাঁদ', tithi: 'সূর্যোদয়ের সময়ের তিথি', nat: 'জাতীয় দিবস', wx: 'আবহাওয়া', temp: 'তাপমাত্রা', rain: 'বৃষ্টির সম্ভাবনা', uv: 'অতিবেগুনি সূচক', vis: 'দৃষ্টিসীমা', dew: 'শিশিরাঙ্ক', aqi: 'বাতাসের মান', pm: 'পিএম২.৫', mag: 'মাত্রা', where: 'কোথায়', when: 'কখন', far: 'এখান থেকে', depth: 'গভীরতা', pos: 'অবস্থান' },
  hm: (h, m) => `${h} ঘণ্টা ${m} মিনিট`, lit: v => `${v}% আলোকিত`, fromHere: (km, dir) => `${dir} দিকে ${km} কিমি`, km: v => `${v} কিমি`,
  src: { day: 'তারিখ আর সূর্যের সময় বাছাই করা জায়গার জন্য এই পাতাতেই হিসাব করা। হিজরি তারিখ আনুমানিক।', hourOm: 'পূর্বাভাস: Open-Meteo। বাতাসের পূর্বাভাস: কোপার্নিকাস (CAMS)।', hourMet: 'পূর্বাভাস: MET Norway।', quake: 'যুক্তরাষ্ট্রের ভূতাত্ত্বিক জরিপ সংস্থা (USGS)।' },
  layer: 'মানচিত্রের রং', layerAir: 'বাতাসের মান', layerTemp: 'তাপমাত্রা',
  nightOnly: 'শুধু রাতের আকাশ খোলা থাকলে অনুসরণ করা হয়', tmr: 'আগামীকাল',
  hWorld: 'বাংলাদেশের সময় আর বিশ্ব', same: 'একই সময়', ahead: h => `${h} ঘণ্টা এগিয়ে`, behind: h => `${h} ঘণ্টা পিছিয়ে`,
  cities: ['কলকাতা', 'রিয়াদ', 'দুবাই', 'কুয়ালালামপুর', 'সিঙ্গাপুর', 'টোকিও', 'সিডনি', 'লন্ডন', 'নিউ ইয়র্ক', 'টরন্টো'],
  hTithi: 'আজকের তিথি', tithiNow: (n, t) => `${n}, চলবে ${t} পর্যন্ত।`, tithiNote: 'এই মুহূর্তে চাঁদ আর সূর্যের কৌণিক দূরত্ব থেকে হিসাব করা। ছাপা পঞ্জিকায় সূর্যোদয়ের সময়ের তিথি ধরা হয়, তাই মিল না-ও হতে পারে।',
  paksha: ['শুক্লা', 'কৃষ্ণা'], tithis: ['প্রতিপদ', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী', 'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী'], full: 'পূর্ণিমা', dark: 'অমাবস্যা',
  spark: (lo, hi) => `সামনের ২৪ ঘণ্টায় তাপমাত্রা: সর্বনিম্ন ${lo}°, সর্বোচ্চ ${hi}°।`,
  hStatus: 'এই পাতার তথ্য কতটা টাটকা', st: ['আবহাওয়া', 'বাতাসের মান', 'পূর্বাভাস', 'ভূমিকম্প', 'মহাকাশ স্টেশন', 'সূর্য, চাঁদ ও তারা', 'এই পাতা'], upd: (who, t) => `${who}, হালনাগাদ ${t}`, loaded: who => `${who}, পাওয়া গেছে`, notYet: 'এখনো আসেনি; আবার চেষ্টা চলছে', sky10: 'প্রতি ১০ সেকেন্ডে নতুন করে হিসাব হয়', ver: t => `${t}-এর সংস্করণ`,
  stNote: 'আবহাওয়া আনা হয় প্রতি ১৫ মিনিটে, বাতাসের তথ্য প্রতি ঘণ্টায়, ভূমিকম্প প্রতি ১০ মিনিটে আর মহাকাশ স্টেশনের অবস্থান প্রতি ১০ সেকেন্ডে। নতুন সংস্করণ প্রকাশ হলে পাতা নিজেই নতুন করে খোলে।'
} });
const MORE_BN = {
  Chattogram: { 'Bakalia': 'বাকলিয়া', 'Bayejid Bostami': 'বায়েজিদ বোস্তামী', 'Chandgaon': 'চান্দগাঁও', 'Chittagong Port': 'বন্দর', 'Double Mooring': 'ডবলমুরিং', 'Halishahar': 'হালিশহর', 'Khulshi': 'খুলশী', 'Kotwali': 'কোতোয়ালী', 'Pahartali': 'পাহাড়তলী', 'Panchlaish': 'পাঁচলাইশ', 'Patenga': 'পতেঙ্গা' },
  Rajshahi: { 'Boalia': 'বোয়ালিয়া', 'Matihar': 'মতিহার', 'Rajpara': 'রাজপাড়া', 'Shah Makhdum': 'শাহ মখদুম' },
  Khulna: { 'Daulatpur': 'দৌলতপুর', 'Khalishpur': 'খালিশপুর', 'Khan Jahan Ali': 'খান জাহান আলী', 'Khulna Sadar': 'খুলনা সদর', 'Sonadanga': 'সোনাডাঙ্গা' },
  Cumilla: { 'Comilla Sadar Dakshin': 'সদর দক্ষিণ' }, Sunamganj: { 'Dakshin Sunamganj': 'দক্ষিণ সুনামগঞ্জ', 'Dharampasha': 'ধর্মপাশা', 'Sulla': 'শাল্লা' },
  Jashore: { 'Kotwali': 'যশোর সদর' }, Bhola: { 'Manpura': 'মনপুরা' }, Mymensingh: { 'Phulpur': 'ফুলপুর' }, Lakshmipur: { 'Roypur': 'রায়পুর' }, Bagerhat: { 'Sarankhola': 'শরণখোলা' }, Pirojpur: { 'Zianagar': 'জিয়ানগর' }
};
const TEMP_COL = t => t < 12 ? '#3b6fd4' : t < 17 ? '#35b6d6' : t < 22 ? '#4fb873' : t < 27 ? '#e9c46a' : t < 32 ? '#f08a3c' : '#e0453a';
function tithiAt(date) {
  const k = Math.floor(A.MoonPhase(A.MakeTime(date)) / 12) % 30;
  return { k, name: k === 14 ? T.x.full : k === 29 ? T.x.dark : `${T.x.paksha[k < 15 ? 0 : 1]} ${T.x.tithis[k % 15]}` };
}
function dayInfo(sel) {
  const X = T.x, n = sel.n, g = new Date(n * 864e5), noon = new Date(n * 864e5 + 6 * 3600e3), start = A.MakeTime(new Date(n * 864e5 - 6 * 3600e3)), pairs = [];
  const bd = T.bnDate(banglaDate(noon)), hd = hijriDate(noon);
  pairs.push([X.f.bangla, `${bd[0]} <small>${bd[1]}</small>`]);
  if (hd) pairs.push([X.f.hijri, T.hjDate(hd)[0]]);
  const hit = NATIONAL.find(q => q[0] === g.getUTCMonth() + 1 && q[1] === g.getUTCDate());
  if (hit) pairs.push([X.f.nat, lang === 'bn' ? hit[3] : hit[2]]);
  let rise = null, set = null;
  try { rise = A.SearchRiseSet('Sun', observer(), +1, start, 1); set = rise && A.SearchRiseSet('Sun', observer(), -1, rise, 1); } catch (e) { /* leave out */ }
  if (rise && set) {
    const mins = Math.round((set.date - rise.date) / 60000);
    pairs.push([X.f.sunrise, T.time(rise.date)], [X.f.sunset, T.time(set.date)], [X.f.length, X.hm(T.n(String(Math.floor(mins / 60))), T.n(String(mins % 60)))]);
    pairs.push([X.f.tithi, tithiAt(rise.date).name]);
  }
  const eve = A.MakeTime(new Date(n * 864e5 + 14 * 3600e3));
  pairs.push([X.f.moon, `${T.phases[Math.round(A.MoonPhase(eve) / 45) % 8]}, ${X.lit(T.n(String(Math.round(A.Illumination('Moon', eve).phase_fraction * 100))))}`]);
  return { title: new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(g), alt: '', kind: `${X.day}, ${lang === 'bn' ? placeNow().bn : placeNow().name}`, pairs, src: X.src.day, look: null };
}
function hourInfo(sel) {
  if (!state.fc) return null;
  const X = T.x, h = nearest(state.fc.hours, sel.t), q = nearest(state.aqh, sel.t), pairs = [];
  if (!h) return null;
  pairs.push([X.f.wx, wxText(h.code)], [X.f.temp, `${T.n(String(Math.round(h.temp)))}${T.degC}`]);
  if (h.pop != null) pairs.push([X.f.rain, `${T.n(String(Math.round(h.pop)))}%`]);
  if (h.uv != null) pairs.push([X.f.uv, T.n(h.uv.toFixed(1))]);
  if (h.vis != null) pairs.push([X.f.vis, X.km(T.n((h.vis / 1000).toFixed(h.vis < 10000 ? 1 : 0)))]);
  if (h.dew != null) pairs.push([X.f.dew, `${T.n(String(Math.round(h.dew)))}${T.degC}`]);
  if (q && Math.abs(q.t - h.t) < 2 * 3600e3) { pairs.push([X.f.aqi, `${T.n(String(Math.round(q.aqi)))}, ${aqiInfo(q.aqi).label}`]); if (q.pm != null) pairs.push([X.f.pm, `${T.n(q.pm.toFixed(0))} µg/m³`]); }
  return { title: `${T.hour(h.t)}, ${fmtDay(h.t)}`, alt: '', kind: `${X.hour}, ${lang === 'bn' ? placeNow().bn : placeNow().name}`, pairs, src: state.fc.src === 'met' ? X.src.hourMet : X.src.hourOm, look: null };
}
function quakeInfo(sel) {
  const q = Array.isArray(state.quakes) ? state.quakes[sel.q] : null;
  if (!q) return null;
  const X = T.x, p = placeNow();
  const pairs = [[X.f.mag, `${T.n(q.mag.toFixed(1))}, ${quakeCls(q.mag)}`], [X.f.where, `<span lang="en">${q.place.replace(/[<>&]/g, '')}</span>`], [X.f.when, `${fmtDay(q.t)}, ${T.time(q.t)}`], [X.f.far, X.fromHere(T.big(Math.round(haversine(p, q) / 10) * 10), dirWord(bearing(p, q)))]];
  if (q.depth != null) pairs.push([X.f.depth, X.km(T.n(String(Math.round(q.depth))))]);
  pairs.push([X.f.pos, `${T.n(Math.abs(q.lat).toFixed(2))}° ${q.lat >= 0 ? 'N' : 'S'}, ${T.n(Math.abs(q.lon).toFixed(2))}° ${q.lon >= 0 ? 'E' : 'W'}`]);
  return { title: `${T.mag(T.n(q.mag.toFixed(1)))}`, alt: '', kind: X.quake, pairs, src: X.src.quake, look: null };
}
card.addEventListener('click', e => {
  const uz = e.target.closest('[data-upz]');
  if (uz) { selectSub(+uz.dataset.upz); if (!isWide() && !state.folded) $('#fold').click(); return; }
  const tt = e.target.closest('[data-tt]');
  if (tt) { const v = +tt.dataset.tt; state.skyShift = v === 0 ? 0 : clamp((state.skyShift || 0) + v, -24 * 366, 24 * 366); applyView(); skyDirty = true; if (infoSel) fillInfo(); return; }
  const d = e.target.closest('[data-day]'), h = e.target.closest('[data-hr]'), q = e.target.closest('[data-quake]'), ly = e.target.closest('[data-layer]');
  if (d) openInfo({ kind: 'day', n: +d.dataset.day }, false);
  else if (h) openInfo({ kind: 'hour', t: +h.dataset.hr }, false);
  else if (q) openInfo({ kind: 'quake', q: +q.dataset.quake }, false);
  else if (ly) { state.layer = ly.dataset.layer; document.querySelectorAll('#d-layer [data-layer]').forEach(b => b.classList.toggle('on', b === ly)); paintPins(); $('#d-legend').innerHTML = legendHtml(); }
});

function spark24(now) {
  if (!state.fc) return '';
  const hs = state.fc.hours.filter(h => h.t.getTime() >= now.getTime() - 30 * 60000 && h.temp != null).slice(0, 25);
  if (hs.length < 8) return '';
  const lo = Math.min(...hs.map(h => h.temp)), hi = Math.max(...hs.map(h => h.temp)), span = Math.max(1, hi - lo);
  const pts = hs.map((h, i) => `${(i / (hs.length - 1) * 300).toFixed(1)},${(52 - (h.temp - lo) / span * 44).toFixed(1)}`);
  return `<svg class="spark" viewBox="0 0 300 58" preserveAspectRatio="none" role="img" aria-label="${T.x.spark(T.n(String(Math.round(lo))), T.n(String(Math.round(hi))))}"><path d="M${pts.join('L')}L300,58L0,58Z" class="fill"/><path d="M${pts.join('L')}" pathLength="1" class="line"/></svg><p class="dim small">${T.x.spark(T.n(String(Math.round(lo))), T.n(String(Math.round(hi))))}</p>`;
}
const zoneWall = (tz, now) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).map(v => [v.type, v.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute); };
const ZONES = ['Asia/Kolkata', 'Asia/Riyadh', 'Asia/Dubai', 'Asia/Kuala_Lumpur', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Europe/London', 'America/New_York', 'America/Toronto'];
function worldSec() {
  const now = new Date(), bd = zoneWall('Asia/Dhaka', now);
  const rows = ZONES.map((z, i) => { const w = zoneWall(z, now), d = (w - bd) / 3600e3, a = T.n(String(Math.abs(d))); return `<li><span>${T.x.cities[i]}</span><b>${T.time(new Date(w - 6 * 3600e3))} <small>${d === 0 ? T.x.same : d > 0 ? T.x.ahead(a) : T.x.behind(a)}</small></b></li>`; }).join('');
  return sec(T.x.hWorld, `<ul class="rows">${rows}</ul>`);
}
function tithiSec() {
  const now = new Date(), t = tithiAt(now);
  let end = null;
  try { end = A.SearchMoonPhase(((t.k + 1) * 12) % 360, A.MakeTime(now), 3); } catch (e) { /* leave out */ }
  return sec(T.x.hTithi, `<p class="wk-text">${end ? T.x.tithiNow(t.name, `${fmtDay(end.date)}, ${T.time(end.date)}`) : t.name}</p><p class="dim small">${T.x.tithiNote}</p>`);
}
function statusSec() {
  const X = T.x, tm = ms => T.time(new Date(ms)), wxWho = lastGood.src === 'met' ? 'MET Norway' : 'Open-Meteo';
  const built = /^\d{14}$/.test(BUILD) ? new Date(Date.UTC(+BUILD.slice(0, 4), +BUILD.slice(4, 6) - 1, +BUILD.slice(6, 8), +BUILD.slice(8, 10), +BUILD.slice(10, 12))) : null;
  const rows = [
    [X.st[0], lastGood.wx ? X.upd(wxWho, tm(lastGood.wxAt)) : X.notYet],
    [X.st[1], lastGood.aq ? X.upd('Copernicus (CAMS)', tm(lastGood.aqAt)) : X.notYet],
    [X.st[2], state.fc ? X.loaded(state.fc.src === 'met' ? 'MET Norway' : 'Open-Meteo') : X.notYet],
    [X.st[3], Array.isArray(state.quakes) ? X.loaded('USGS') : X.notYet],
    [X.st[4], state.iss ? X.upd('wheretheiss.at', tm(state.iss.at)) : state.view === 'night' ? X.notYet : X.nightOnly],
    [X.st[5], X.sky10],
    built ? [X.st[6], X.ver(`${fmtDay(built)}, ${T.time(built)}`)] : null
  ].filter(Boolean).map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
  return sec(X.hStatus, `<ul class="rows">${rows}</ul><p class="dim small">${X.stNote}</p>`);
}
{ const day0 = dayMore, night0 = nightMore; dayMore = () => day0() + tithiSec() + worldSec() + statusSec(); nightMore = () => night0() + tithiSec() + worldSec() + statusSec(); }

// the first look at the map: down from high above, as the country's outline is drawn
let spaceDone = false;
function spaceIntro() {
  if (spaceDone || reduceMotion || !map) return;
  spaceDone = true;
  setTimeout(() => { if (mapTouched || state.selected != null) return; map.setView([23.8, 90.3], 5.5, { animate: false }); map.flyToBounds(BOUNDS, { ...mapPad(), duration: 2.6, easeLinearity: 0.18 }); }, 140);
}
let userMoved = false;
// the whole country stays above the card, however tall the card grows, until the visitor moves the map
if (window.ResizeObserver) {
  let lastH = 0, timer = 0;
  new ResizeObserver(() => {
    const h = card.offsetHeight;
    if (Math.abs(h - lastH) < 24) return;
    lastH = h;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!map || state.view !== 'day' || userMoved || isWide() || !state.folded) return;
      const o = { ...mapPad(), animate: !reduceMotion };
      if (state.sub != null && UPZ) map.fitBounds(upzBounds(state.sub), { ...o, maxZoom: 12.5 });
      else if (state.selected != null && shapeOf[state.selected]) map.fitBounds(shapeOf[state.selected].getBounds(), { ...o, maxZoom: 10.5 });
      else if (!mapTouched) fitCity(!reduceMotion);
    }, state.selected == null ? 2900 : 1500);
  }).observe(card);
}
// a phone that cannot keep up gets a lighter page: fewer drifting specks, no blur behind panels
let liteK = 1;
if (!reduceMotion) setTimeout(() => {
  let n = 0; const t0 = performance.now();
  const tick = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(tick); else if (document.visibilityState === 'visible' && n / 4 < 22) { liteK = 0.4; document.body.classList.add('lite'); } };
  requestAnimationFrame(tick);
}, 3500);

/* ------------------------------------------------------------------ */
/* Ease of use: plain labels, tabs, map buttons, a first-visit guide    */
/* ------------------------------------------------------------------ */
Object.assign(LANG.en, { day: 'Map', night: 'Sky', more: 'Details', less: 'Close', findMe: 'My area', ux: {
  aqCap: 'Air quality', aqWhat: 'On the AQI scale, where lower is better', feels: v => `Feels like ${v}°`, hum: v => `humidity ${v}%`,
  myArea: 'Show my area', good: 'Good', bad: 'Hazardous', cool: 'Cool', hot: 'Hot',
  search: 'Search a district or upazila', help: 'How to use', zoomIn: 'Zoom in', zoomOut: 'Zoom out', home: 'Whole country',
  tabs: { now: 'Now', fc: 'Forecast', air: 'Air', area: 'About', pray: 'Prayer', cal: 'Calendar', sun: 'Sun', comp: 'Compass', night: 'Tonight', planets: 'Moon, planets', stars: 'Stars', opts: 'Options', more: 'More' },
  gTitle: 'How to use this page', gOk: 'Start',
  moon: 'Moon', findCap: 'Find in the sky', skyHint: 'Drag the sky to look around. Tap any star or planet to learn about it.',
  timeH: 'See the sky at another time', linesH: 'Constellation lines', searchSky: 'Search a star, planet or district', reset: 'Reset the view',
  tipsSky: ['This is the real sky over Bangladesh right now. Drag it with your finger to look around.', 'Tap “Moon” or a planet name on the card and the sky turns to it.', 'Tap any star or planet in the sky to learn about it.', 'Tap “Details” for tonight’s timeline, the planets and the bright stars.', 'For the map with weather and air quality, tap “Map” at the top.'],
  tips: ['Tap any district on the map to see its weather and air quality.', 'Tap “Show my area”, or the round target button at the top, to jump to where you are.', 'Use the search bar to find any district or upazila.', 'Tap “Details” for the forecast, prayer times and calendar.', 'After sunset the page shows the night sky. Switch any time with Map and Sky at the top.']
} });
Object.assign(LANG.bn, { day: 'মানচিত্র', night: 'আকাশ', more: 'বিস্তারিত', less: 'বন্ধ করুন', findMe: 'আমার এলাকা', ux: {
  aqCap: 'বাতাসের মান', aqWhat: 'একিউআই সূচকে, যত কম তত ভালো', feels: v => `অনুভূত হচ্ছে ${v}°`, hum: v => `আর্দ্রতা ${v}%`,
  myArea: 'আমার এলাকা দেখান', good: 'ভালো', bad: 'বিপজ্জনক', cool: 'ঠান্ডা', hot: 'গরম',
  search: 'জেলা বা উপজেলা খুঁজুন', help: 'ব্যবহারের নিয়ম', zoomIn: 'বড় করুন', zoomOut: 'ছোট করুন', home: 'পুরো দেশ',
  tabs: { now: 'এখন', fc: 'পূর্বাভাস', air: 'বাতাস', area: 'এলাকা', pray: 'নামাজ', cal: 'ক্যালেন্ডার', sun: 'সূর্য', comp: 'কম্পাস', night: 'আজ রাত', planets: 'চাঁদ ও গ্রহ', stars: 'তারা', opts: 'সেটিংস', more: 'অন্যান্য' },
  gTitle: 'এই পাতা যেভাবে ব্যবহার করবেন', gOk: 'শুরু করুন',
  moon: 'চাঁদ', findCap: 'আকাশে খুঁজে দেখুন', skyHint: 'আঙুল দিয়ে টেনে আকাশ ঘুরিয়ে দেখুন। যেকোনো তারা বা গ্রহে চাপ দিলে তার পরিচয় দেখাবে।',
  timeH: 'অন্য সময়ের আকাশ দেখুন', linesH: 'তারামণ্ডলের রেখা', searchSky: 'তারা, গ্রহ বা জেলা খুঁজুন', reset: 'আগের দৃশ্যে ফিরুন',
  tipsSky: ['এটা এই মুহূর্তে বাংলাদেশের সত্যিকারের আকাশ। আঙুল দিয়ে টেনে চারদিক ঘুরিয়ে দেখুন।', 'কার্ডে “চাঁদ” বা কোনো গ্রহের নামে চাপ দিলে আকাশ সেদিকে ঘুরে যাবে।', 'আকাশের যেকোনো তারা বা গ্রহে চাপ দিলে তার পরিচয় দেখাবে।', 'আজ রাতের সময়সূচি, গ্রহ আর উজ্জ্বল তারার তালিকা দেখতে “বিস্তারিত” চাপুন।', 'আবহাওয়া আর বাতাসের মানসহ মানচিত্র দেখতে ওপরের “মানচিত্র” চাপুন।'],
  tips: ['মানচিত্রে যেকোনো জেলায় চাপ দিলে সেখানকার আবহাওয়া আর বাতাসের মান দেখাবে।', '“আমার এলাকা দেখান” অথবা ওপরের গোল নিশানা-বোতাম চাপলে আপনি যেখানে আছেন সেখানকার তথ্য আসবে।', 'ওপরের ঘরে লিখে যেকোনো জেলা বা উপজেলা খুঁজে নিন।', 'পূর্বাভাস, নামাজের সময় আর ক্যালেন্ডার দেখতে “বিস্তারিত” চাপুন।', 'সূর্য ডোবার পর পাতায় রাতের আকাশ দেখা যায়। ওপরের “মানচিত্র” আর “আকাশ” চেপে যখন খুশি বদলে নিন।']
} });
const aqiPill = v => { const b = aqiInfo(v); return `<em class="aq-pill" style="background:${b.color};color:${b.dark ? '#fff' : '#10131c'}" aria-label="${T.aqiShort} ${T.n(Math.round(v))}">${T.n(Math.round(v))}</em>`; };
const capFirst = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const legendHtml = () => state.layer === 'temp'
  ? `<i style="background:linear-gradient(90deg,#3b6fd4,#35b6d6,#4fb873,#e9c46a,#f08a3c,#e0453a)"></i><span>${T.ux.cool}</span><span>${T.ux.hot}</span><em>${T.ux.mapTemp}</em>`
  : `<i style="background:linear-gradient(90deg,${AQI_SCALE.map(s => s[1]).join(',')})"></i><span>${T.ux.good}</span><span>${T.ux.bad}</span><em>${T.ux.mapAq}</em>`;

// details are shown one tab at a time instead of one long scroll
const TAB_OF = { h24: 'fc', week: 'fc', air: 'air', sun: 'sun', pray: 'pray', cal: 'cal', comp: 'comp', quake: 'more', night: 'night', soon: 'night', planets: 'planets', moon: 'planets', stars: 'stars', iss: 'stars' };
const TAB_ORDER = { day: ['now', 'fc', 'air', 'area', 'pray', 'cal', 'sun', 'comp', 'more'], night: ['night', 'planets', 'stars', 'opts', 'pray', 'cal', 'comp', 'more'] };
function applyTabs(box) {
  if (!box || !box.querySelector('.jump')) return;
  state.tab = state.tab || { day: 'now', night: 'night' };
  const kids = [...box.children].filter(el => !el.matches('.jump, .place-note'));
  let keyed = false; const have = new Set();
  for (const el of kids) {
    const k = el.id && el.id.startsWith('s-') ? el.id.slice(2) : null;
    let tab;
    if (k && TAB_OF[k]) { tab = TAB_OF[k]; keyed = true; }
    else if (el.matches('dl.facts')) { tab = 'now'; keyed = true; }
    else tab = keyed ? 'more' : 'area';
    el.dataset.tab = tab; have.add(tab);
  }
  const opts = state.view === 'night' ? $('#n-opts') : null;
  if (opts) have.add('opts');
  const order = TAB_ORDER[state.view] || TAB_ORDER.day;
  const tabs = order.filter(t => have.has(t)).concat([...have].filter(t => !order.includes(t)));
  let cur = state.tab[state.view];
  if (!tabs.includes(cur)) cur = tabs[0];
  box.querySelector('.jump').innerHTML = tabs.map(t => `<button type="button" data-tab="${t}" class="${t === cur ? 'on' : ''}" aria-pressed="${t === cur}">${T.ux.tabs[t]}</button>`).join('');
  for (const el of kids) el.hidden = el.dataset.tab !== cur;
  const note = box.querySelector('.place-note'); if (note) note.hidden = cur !== tabs[0];
  if (opts) opts.hidden = cur !== 'opts';
}
card.addEventListener('click', e => {
  const tb = e.target.closest('[data-tab]');
  if (tb) { state.tab[state.view] = tb.dataset.tab; const box = $('#more'); applyTabs(box); const nav = box.querySelector('.jump'); card.scrollTop = Math.min(card.scrollTop, nav.offsetTop); tickPrayer(); return; }
  if (e.target.closest('#d-me')) { locate(); return; }
  const sk = e.target.closest('[data-sky]');
  if (sk) { const [kind, v] = sk.dataset.sky.split(':'); if (!isWide() && !state.folded) $('#fold').click(); openInfo(kind === 'moon' ? { kind: 'moon' } : kind === 'planet' ? { kind: 'planet', name: v } : { kind: 'star', i: +v }, true); return; }
  if (e.target.closest('#help')) showGuide();
});

// plus, minus and whole-country buttons, for anyone who would rather not pinch
const zoomEl = document.createElement('div');
zoomEl.id = 'zoom';
zoomEl.innerHTML = '<button type="button" data-z="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button type="button" data-z="-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><button type="button" data-z="0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>';
document.body.appendChild(zoomEl);
zoomEl.addEventListener('click', e => {
  const b = e.target.closest('[data-z]');
  if (!b || (!map && state.view !== 'night')) return;
  const z = +b.dataset.z;
  if (state.view === 'night') {
    if (z) state.look.fov = clamp(state.look.fov * (z > 0 ? 0.82 : 1.22), 50, 125);
    else { state.look.fov = 96; glideTo(180, 30); }
    skyDirty = true; return;
  }
  if (z) { userMoved = true; mapTouched = true; map.setZoom(Math.round(map.getZoom()) + z); }
  else if (state.selected != null) selectArea(null);
  else { userMoved = false; fitCity(!reduceMotion); }
});
function paintUx() {
  const night = state.view === 'night', st = night ? T.ux.searchSky : T.ux.search;
  const ft = $('#find-t'); if (ft) ft.textContent = st;
  $('#find').setAttribute('aria-label', st);
  const zb = zoomEl.querySelectorAll('button'); [T.ux.zoomIn, T.ux.zoomOut, night ? T.ux.reset : T.ux.home].forEach((t, i) => { zb[i].setAttribute('aria-label', t); zb[i].title = t; });
}
paintUx();
$('#lang').addEventListener('click', () => setTimeout(paintUx, 0));

// a short guide, shown once
const guideEl = document.createElement('div');
guideEl.id = 'guide'; guideEl.hidden = true;
document.body.appendChild(guideEl);
function showGuide() {
  guideEl.innerHTML = `<div class="guide-box" role="dialog" aria-modal="true" aria-labelledby="g-h"><h2 id="g-h">${T.ux.gTitle}</h2><p class="g-intro">${T.ux.gIntro}</p><ol>${(state.view === 'night' ? T.ux.tipsSky : T.ux.tips).map(t => `<li>${t}</li>`).join('')}</ol><button type="button" class="cta" id="g-ok">${T.ux.gOk}</button></div>`;
  guideEl.hidden = false;
  $('#g-ok').focus();
}
guideEl.addEventListener('click', e => { if (e.target === guideEl || e.target.closest('#g-ok')) { guideEl.hidden = true; try { localStorage.setItem('bn-guide-v1', '1'); } catch (err) { /* storage is optional */ } } });
{ let seen = false; try { seen = !!localStorage.getItem('bn-guide-v1'); } catch (e) { /* storage is optional */ }
  if ((!seen && !location.hostname.endsWith('.test')) || /[?&]guide=1/.test(location.search)) setTimeout(showGuide, 3600); }

/* ------------------------------------------------------------------ */
/* Plain words: every term a first-time visitor might not know          */
/* ------------------------------------------------------------------ */
LANG.en.facts[5] = 'Fine dust (PM2.5)';
LANG.bn.facts[5] = 'সূক্ষ্ম ধুলো (পিএম ২.৫)';
Object.assign(LANG.en, {
  facts2: ['Strongest gusts', 'Air pressure', 'Cloud cover'], hAir: 'What is in the air', hQuake: 'Recent earthquakes near Bangladesh',
  legend24: 'Each column shows the time, the temperature, the chance of rain and the air quality (the coloured number). Tap a column for more.',
  who: x => `Fine dust (PM2.5) is about ${x} times the daily level the World Health Organization advises (15 µg/m³).`,
  whoOk: 'Fine dust (PM2.5) is within the daily level the World Health Organization advises (15 µg/m³).',
  sunFacts: ['Sunrise', 'Sunset', 'Day length', 'UV (sunburn strength) now', 'Strongest UV today', 'How far you can see', 'Dew point (dampness)', 'Sun above the horizon now'],
  sunFacts2: ['Sun at its highest', 'Golden hour (soft evening light) from', 'Compared with yesterday'],
  dayDiff: s => s === 0 ? 'same length' : `${Math.abs(s)} seconds ${s < 0 ? 'shorter' : 'longer'}`,
  moonFacts: ['Phase', 'Lit', 'Days since new Moon', 'Distance', 'Next full moon', 'Next new moon'],
  mag: v => `Magnitude ${v}`,
  prayerNote: 'Calculated for this place from the position of the Sun (Fajr and Isha at 18°, Asr by the Hanafi method). Your mosque’s timetable may differ by a few minutes.',
  placeFor: p => p.mine ? `These details are for where you are, in ${p.name} district.` : `These details are for ${p.name}. To see another place, tap a district on the map, or tap My area.`
});
Object.assign(LANG.bn, {
  hAir: 'বাতাসে কী কী আছে', hQuake: 'বাংলাদেশের আশপাশে সাম্প্রতিক ভূমিকম্প',
  legend24: 'প্রতি ঘরে আছে সময়, তাপমাত্রা, বৃষ্টির সম্ভাবনা আর বাতাসের মান (রঙিন সংখ্যা)। আরও জানতে ঘরে চাপ দিন।',
  who: x => `বিশ্ব স্বাস্থ্য সংস্থা দিনে গড়ে যতটা সূক্ষ্ম ধুলো (পিএম ২.৫) সহনীয় বলে (১৫ µg/m³), এখন আছে তার প্রায় ${x} গুণ।`,
  whoOk: 'সূক্ষ্ম ধুলো (পিএম ২.৫) এখন বিশ্ব স্বাস্থ্য সংস্থার দৈনিক গড় সীমার (১৫ µg/m³) মধ্যেই আছে।',
  sunFacts: ['সূর্যোদয়', 'সূর্যাস্ত', 'দিনের দৈর্ঘ্য', 'রোদের তেজ (ইউভি) এখন', 'আজ রোদের তেজ সবচেয়ে বেশি', 'কত দূর পর্যন্ত দেখা যায়', 'শিশিরাঙ্ক (বাতাসের ভেজা ভাব)', 'সূর্য এখন কত ওপরে'],
  sunFacts2: ['সূর্য সবচেয়ে ওপরে', 'বিকেলের সোনালি আলো শুরু', 'গতকালের তুলনায়'],
  moonFacts: ['দশা', 'আলোকিত', 'অমাবস্যার পর কত দিন', 'দূরত্ব', 'পরের পূর্ণিমা', 'পরের অমাবস্যা'],
  prayerNote: 'এই জায়গার জন্য সূর্যের অবস্থান থেকে হিসাব করা (ফজর ও এশা ১৮° ধরে, আসর হানাফি মতে)। আপনার মসজিদের সময়সূচির সঙ্গে কয়েক মিনিট এদিক-ওদিক হতে পারে।',
  placeFor: p => p.mine ? `নিচের তথ্য আপনার নিজের জায়গার (${p.bn} জেলা)।` : `নিচের তথ্য ${p.bn} জেলার। অন্য জায়গার তথ্য দেখতে মানচিত্রে সেই জেলায় চাপ দিন, অথবা “আমার এলাকা” চাপুন।`
});
Object.assign(LANG.en.i, {
  up: (alt, dir) => `${alt}° above the horizon, in the ${dir} (90° is straight overhead)`,
  mag: (m, w) => w ? `${w} (magnitude ${m}; a smaller number means brighter)` : `magnitude ${m}, `,
  temp: v => `about ${v} °C, estimated from its colour`
});
Object.assign(LANG.en.i.f, { age: 'Days since new Moon', cat: 'Catalogue numbers', high: 'Highest point', lum: 'Light it gives out' });
Object.assign(LANG.bn.i, {
  up: (alt, dir) => `${dir} দিকে, দিগন্ত থেকে ${alt}° ওপরে (৯০° মানে ঠিক মাথার ওপরে)`,
  mag: (m, w) => w ? `${w} (উজ্জ্বলতার মান ${m}; সংখ্যা যত ছোট, তত উজ্জ্বল)` : `মান ${m}, `,
  temp: v => `প্রায় ${v} °সে (রং থেকে হিসাব করা)`
});
Object.assign(LANG.bn.i.f, { age: 'অমাবস্যার পর কত দিন' });
LANG.en.x.hStatus = 'Where the information comes from'; LANG.bn.x.hStatus = 'তথ্য কোথা থেকে আসে';
Object.assign(LANG.en.wki, { code: 'Government area code (BBS)', hq: 'Headquarters, map position' });
Object.assign(LANG.bn.wki, { code: 'সরকারি এলাকা কোড (বিবিএস)', hq: 'জেলা সদরের অবস্থান' });
Object.assign(LANG.en.x.f, { pm: 'Fine dust (PM2.5)', dew: 'Dew point (dampness)', uv: 'UV (sunburn strength)', vis: 'How far you can see' });
Object.assign(LANG.bn.x.f, { pm: 'সূক্ষ্ম ধুলো (পিএম ২.৫)', dew: 'শিশিরাঙ্ক (বাতাসের ভেজা ভাব)', uv: 'রোদের তেজ (ইউভি)', vis: 'কত দূর পর্যন্ত দেখা যায়' });
Object.assign(LANG.en.ux, {
  aqWhat: 'Air quality index (AQI): 0 is clean, above 300 is hazardous',
  from: d => `from the ${d}`,
  poll: ['Fine dust (PM2.5)', 'Coarse dust (PM10)', 'Nitrogen dioxide (NO₂)', 'Ozone (O₃)', 'Sulphur dioxide (SO₂)', 'Carbon monoxide (CO)'],
  pollUnit: 'Each is measured in micrograms per cubic metre of air (µg/m³). Lower is cleaner.',
  aqiH: 'What the air quality number means',
  aqiWhat: 'The air quality index (AQI) is one number that sums up how polluted the air is. This page uses the US scale. Lower is cleaner.',
  aqiRange: ['0 to 50', '51 to 100', '101 to 150', '151 to 200', '201 to 300', 'Above 300'],
  quakeCls: ['minor', 'light', 'moderate', 'strong', 'major', 'great'],
  sTry: 'Type the name of a district, upazila, star or planet. Or pick one:', mapAq: 'The numbers on the map are air quality (AQI). Lower is cleaner.', mapTemp: 'The numbers on the map are the temperature in °C.',
  gIntro: 'Bangladesh Now shows live weather and air quality for every district and upazila, and the real night sky after dark.'
});
Object.assign(LANG.bn.ux, {
  aqWhat: 'একিউআই (বাতাসের মানের সূচক): ০ মানে পরিষ্কার, ৩০০-র ওপরে বিপজ্জনক',
  from: d => `${d} দিক থেকে`,
  poll: ['সূক্ষ্ম ধুলো (পিএম ২.৫)', 'মোটা ধুলো (পিএম ১০)', 'নাইট্রোজেন ডাই-অক্সাইড (NO₂)', 'ওজোন (O₃)', 'সালফার ডাই-অক্সাইড (SO₂)', 'কার্বন মনোক্সাইড (CO)'],
  pollUnit: 'সবগুলোই মাপা হয় প্রতি ঘনমিটার বাতাসে কত মাইক্রোগ্রাম (µg/m³) আছে, সেই হিসাবে। যত কম, তত ভালো।',
  aqiH: 'বাতাসের মানের সংখ্যাটা কী বোঝায়',
  aqiWhat: 'একিউআই (এয়ার কোয়ালিটি ইনডেক্স) একটা সংখ্যা, যা দেখে বোঝা যায় বাতাস কতটা দূষিত। এই পাতায় যুক্তরাষ্ট্রের মাপকাঠি ব্যবহার করা হয়েছে। সংখ্যা যত কম, বাতাস তত ভালো।',
  aqiRange: ['০ থেকে ৫০', '৫১ থেকে ১০০', '১০১ থেকে ১৫০', '১৫১ থেকে ২০০', '২০১ থেকে ৩০০', '৩০০-র বেশি'],
  quakeCls: ['খুব মৃদু', 'মৃদু', 'মাঝারি', 'শক্তিশালী', 'প্রবল', 'অতি প্রবল'],
  sTry: 'জেলা, উপজেলা, তারা বা গ্রহের নাম লিখুন। অথবা নিচ থেকে একটা বেছে নিন:', mapAq: 'মানচিত্রের সংখ্যাগুলো বাতাসের মান (একিউআই)। যত কম, তত ভালো।', mapTemp: 'মানচিত্রের সংখ্যাগুলো তাপমাত্রা (°সে)।',
  gIntro: 'বাংলাদেশ এখন-এ দেখবেন সব জেলা-উপজেলার এই মুহূর্তের আবহাওয়া আর বাতাসের মান, আর সন্ধ্যার পর সত্যিকারের রাতের আকাশ।'
});
const quakeCls = m => T.ux.quakeCls[m < 4 ? 0 : m < 5 ? 1 : m < 6 ? 2 : m < 7 ? 3 : m < 8 ? 4 : 5];
const aqiKey = () => `<h4 class="h4">${T.ux.aqiH}</h4><p class="small">${T.ux.aqiWhat}</p><ul class="aqi-key">${AQI_SCALE.map((s, i) => `<li><i style="background:${s[1]}"></i><b>${T.ux.aqiRange[i]}</b><span>${T.aqi[i]}</span></li>`).join('')}</ul>`;
// tapping the big readings opens the matching tab
card.addEventListener('click', e => {
  const to = e.target.closest('#d-wx') ? 'fc' : e.target.closest('.lead') ? 'air' : null;
  if (!to || state.view !== 'day' || e.target.closest('button, a')) return;
  state.tab = state.tab || { day: 'now', night: 'night' }; state.tab.day = to;
  if (state.folded) $('#fold').click();
  setTimeout(() => { const box = $('#more'); if (!box || !box.querySelector('.jump')) return; applyTabs(box); const nav = box.querySelector('.jump'); card.scrollTo({ top: nav.offsetTop - 8, behavior: reduceMotion ? 'auto' : 'smooth' }); }, 60);
});

window.__livingDhaka = { showGuide, selectSub, loadUpz, get UPZ() { return UPZ; },  xy: v => proj(v[0], v[1], v[2]) ? [pt[0], pt[1]] : null, SKY, openInfo, pickSky, infoFor,  get map() { return map; }, districtAt, placeNow, AREAS,  hijriDate, prayerTimes, prayerNow, dayNo, crescentSeen, KAABA, dial, onDial, fx, glideTo, state, sky, camDir, horVec, computeSky, onPosition, haversine, banglaDate, satLook, bearing, SKY_N: N_STAR };
start();
})();
