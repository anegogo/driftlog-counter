// Stamp of the Day: the rules of the game, as plain functions. Nothing here touches the page, the network, storage
// or the clock (a day is always passed in), so the same file runs in the browser (window.DriftlogStampGame, used by
// /stamp-game/index.html, which does the drawing, the storing and the sharing) and in Node (module.exports, used by
// tests/stamp-game-tests.mjs).
//
// BUILT FILE. tools/stamp-game/build.mjs writes it, once for each site, from tools/stamp-game/game.template.js and
// the tables in tools/stamp-game/data. The English and the Japanese copy differ only between @lang-start and
// @lang-end. To change something, change the template or the data and build again.
(function (root){
'use strict';

// @lang-start
const LANG = 'en';
const PAGE_URL = 'https://counter.getdriftlog.com/stamp-game/';
const SHARE_TITLE = 'Driftlog Stamp';                  // first line of a shared result: "Driftlog Stamp #12 3/6"
// What each stamp's drawing is, to finish the sentence "The drawing shows ...". Written from the comments in the
// app source (CountryStampArt*.swift). A country without a line here shows no such sentence.
const ABOUT = {
  AD: "the peaks of the Pyrenees, with a Romanesque church",
  AE: "the Burj Khalifa",
  AF: "the Minaret of Jam",
  AG: "a frigatebird in flight",
  AL: "the double-headed eagle",
  AO: "a giant sable antelope",
  AR: "the Obelisk of Buenos Aires",
  AU: "the Sydney Opera House",
  AZ: "the Flame Towers",
  BA: "Stari Most, the old stone bridge",
  BB: "the Broken Trident",
  BD: "a water lily, the shapla",
  BE: "the Atomium",
  BF: "a Mossi antelope mask with a tall crest",
  BG: "Alexander Nevsky Cathedral",
  BH: "the Bahrain World Trade Center",
  BI: "a karyenda, the ceremonial drum",
  BJ: "Ganvié, a village on stilts over the water",
  BN: "a grand mosque with a dome and a minaret, above the water",
  BO: "the Gate of the Sun at Tiwanaku",
  BR: "Christ the Redeemer on Corcovado",
  BS: "a flamingo standing on one leg",
  BT: "Paro Taktsang, the Tiger's Nest monastery",
  BW: "a zebra",
  BY: "the National Library, a building shaped like a cut diamond",
  BZ: "a keel-billed toucan",
  CA: "a maple leaf",
  CD: "an okapi",
  CF: "an African elephant",
  CG: "a river through the rainforest",
  CH: "the Matterhorn",
  CI: "the Basilica of Yamoussoukro",
  CL: "a moai of Easter Island",
  CM: "Mount Cameroon, a volcano by the sea",
  CN: "the Great Wall, with a watchtower",
  CO: "the wax palms of the Cocora Valley",
  CR: "a sloth hanging from a branch",
  CU: "a 1950s convertible with tail fins",
  CV: "Pico do Fogo, a volcano rising from the sea",
  CY: "Aphrodite's Rock",
  CZ: "the Gothic twin spires of St Vitus Cathedral",
  DE: "the Brandenburg Gate",
  DJ: "a dhow with a lateen sail, and the rising sun",
  DK: "the Little Mermaid on her rock",
  DM: "a Sisserou parrot",
  DO: "the Columbus Lighthouse, a monument in the shape of a cross",
  DZ: "Maqam Echahid, three curved blades that meet above a flame",
  EC: "a Galápagos giant tortoise",
  EE: "Fat Margaret, a round tower on the city wall",
  EG: "the pyramids",
  ER: "the Fiat Tagliero, a Futurist petrol station",
  ES: "the Sagrada Família",
  ET: "the Obelisk of Axum",
  FI: "Helsinki Cathedral",
  FJ: "a sea turtle, seen from above",
  FM: "a palm islet under four stars",
  FR: "the Eiffel Tower",
  GA: "a panther, the animal of the national emblem",
  GB: "Big Ben",
  GD: "a nutmeg, split open to show its seed",
  GE: "Gergeti Trinity Church on its hill",
  GH: "Independence Arch, the Black Star Gate",
  GM: "Arch 22",
  GN: "a djembe drum",
  GQ: "a modern basilica",
  GR: "the Parthenon",
  GT: "a Maya temple at Tikal",
  GW: "a carved ceremonial mask",
  GY: "Kaieteur Falls",
  HN: "a scarlet macaw",
  HR: "the walls and towers of Dubrovnik",
  HT: "the Citadelle Laferrière, a fortress",
  HU: "the Parliament building",
  ID: "Borobudur",
  IE: "a round tower and a Celtic high cross",
  IN: "the Taj Mahal",
  IQ: "the Malwiya, the spiral minaret of Samarra",
  IR: "the Azadi Tower",
  IS: "a mountain under the northern lights",
  IT: "the Colosseum",
  JM: "a doctor bird, a hummingbird with long tail streamers",
  JO: "the Treasury at Petra (Al-Khazneh)",
  JP: "a torii gate",
  KE: "an acacia tree on the savanna, and the sun",
  KG: "a tunduk, the crown of a yurt's roof",
  KH: "Angkor Wat",
  KI: "a frigatebird over the rising sun and the waves",
  KM: "a volcanic island with a crescent moon and palms",
  KN: "a green vervet monkey",
  KR: "the curved roof of a hanok, a traditional Korean house",
  KW: "the Kuwait Towers",
  KZ: "the Bayterek Tower",
  LA: "Pha That Luang",
  LB: "a cedar of Lebanon",
  LC: "the Pitons, rising from the sea",
  LI: "Vaduz Castle",
  LK: "Sigiriya, the Lion Rock",
  LR: "the Lone Star rising over ocean waves",
  LS: "a mokorotlo, the Basotho hat",
  LT: "Gediminas' Tower on its hill",
  LU: "a great stone viaduct",
  LV: "the spire of St Peter's Church in Riga",
  LY: "a camel beside a palm on a dune, under the sun",
  MA: "a Moroccan horseshoe arch",
  MC: "a luxury motor yacht",
  MD: "a grapevine, with a bunch of grapes and a leaf",
  ME: "Sveti Stefan, a fortified islet and its causeway",
  MG: "a ring-tailed lemur",
  MH: "an outrigger canoe on the waves",
  MK: "the Church of St John at Kaneo, on its cliff",
  ML: "the Great Mosque of Djenné",
  MM: "Shwedagon Pagoda",
  MN: "a ger, the round felt tent",
  MT: "the Maltese cross",
  MU: "the dodo",
  MV: "a small island with a palm and a bungalow",
  MW: "a cichlid, a fish of Lake Malawi",
  MX: "the stepped pyramid of Chichén Itzá",
  MY: "the Petronas Twin Towers",
  MZ: "a dhow with a lateen sail, and a palm on the beach",
  NA: "a dune at Sossusvlei, with a dead tree and the sun",
  NE: "a giraffe",
  NG: "Zuma Rock",
  NI: "a volcano rising from a lake, with its reflection",
  NL: "a windmill",
  NO: "a Viking longship",
  NP: "a stupa with the eyes of the Buddha, as at Boudhanath",
  NR: "coral limestone pinnacles under a twelve-pointed star",
  NZ: "a kiwi",
  OM: "a khanjar, the curved dagger",
  PA: "a ship in the locks of the Panama Canal",
  PE: "Machu Picchu, the peak and its terraces",
  PG: "a Raggiana bird-of-paradise",
  PH: "a bangka, an outrigger canoe with a sail",
  PK: "the Faisal Mosque",
  PL: "the Palace of Culture and Science",
  PT: "a caravel from the Age of Discovery",
  PW: "the Rock Islands, mushroom-shaped islets in a lagoon",
  PY: "a Paraguayan harp",
  QA: "the Pearl Monument, an open oyster shell with a pearl",
  RO: "Bran Castle on its crag",
  RS: "the Church of Saint Sava",
  RU: "St Basil's Cathedral",
  RW: "a mountain gorilla, sitting",
  SA: "a palm above two crossed swords, the national emblem",
  SB: "a war canoe with a nguzunguzu figurehead",
  SC: "granite boulders, a leaning palm and waves",
  SD: "the Nubian pyramids of Meroë",
  SE: "Tre Kronor, the three crowns",
  SG: "Marina Bay Sands",
  SI: "Lake Bled, with the church on its island",
  SK: "Bratislava Castle",
  SM: "the Three Towers of Monte Titano",
  SN: "a baobab tree",
  SO: "a five-pointed star above a minaret",
  SR: "the Cathedral of St Peter and St Paul, with its twin towers",
  SS: "a long-horned Ankole bull",
  ST: "Pico Cão Grande, a needle of rock",
  SV: "cone volcanoes under a radiant sun",
  SY: "the Roman monumental arch of Palmyra",
  SZ: "a Nguni shield with crossed spears",
  TD: "a natural rock arch of the Ennedi",
  TG: "Takienta tower-houses, mud towers with thatched caps",
  TH: "the spire of a Thai temple, a wat",
  TJ: "the Ismoili Somoni monument",
  TL: "a crocodile, from the island's origin legend",
  TM: "the Darvaza gas crater",
  TN: "the minaret of the Great Mosque of Kairouan",
  TO: "Haʻamonga ʻa Maui, a stone trilithon",
  TR: "a mosque with its dome and minarets",
  TT: "a steelpan on its stand",
  TV: "a low atoll with leaning palms and stars",
  TW: "Taipei 101",
  TZ: "Kilimanjaro, with an acacia tree",
  UA: "the Motherland Monument",
  UG: "a grey crowned crane",
  US: "the Statue of Liberty",
  UY: "La Mano, the hand rising from the sand at Punta del Este",
  UZ: "the Registan, an arched portal between two minarets",
  VC: "a breadfruit on its branch",
  VE: "Angel Falls, dropping from a tepui",
  VN: "a nón lá, the conical leaf hat",
  VU: "a land-diving tower (Naghol)",
  WS: "a fale, an open thatched house, beside a palm",
  YE: "a dragon's blood tree of Socotra",
  ZA: "Table Mountain under its tablecloth of cloud",
  ZM: "Victoria Falls",
  ZW: "the Zimbabwe Bird on its plinth",
};
// @lang-end

// ---------- the stamps ----------
// One row per country, in the order of the table in /kit.js, which is also the order on the sheets
// (/stamps/sheet-<k>.webp, 240 px cells, 7 across, 49 to a sheet). From /stamps/index.json:
//   code, frame (C circle, R rounded square, H hexagon), continent (E Europe, A Asia, F Africa, N North America,
//   S South America, O Oceania; it decides the ink), tilt in the app's passport in degrees (clockwise),
// then flags: 2 = the name is on two lines, so the drawing sits higher in the cell (measured, see CROP);
//             p = plain, a stamp with no drawing yet; r = its drawing is being redrawn.
// A stamp with p or r is never the answer. It can still be guessed.
const STAMP_TABLE = `
AD R E 6
AE H A 7 2
AF C A 8
AG R N -8 2
AL C E -3
AM R A -2 p
AO C F 0
AR C S 3
AT H E 5 r
AU C O 6
AZ H A -6
BA H E 4 2
BB C N 5
BD H A 7
BE C E 8
BF R F -8
BG H E -7
BH C A -6
BI R F -5
BJ H F -4
BN C A 0
BO R S 1
BR R S 4
BS H N 5
BT C A 6
BW C F -8
BY H E -6
BZ C N -5
CA C N 5
CD C F 8
CF H F -7 2
CG C F -6
CH R E -5
CI H F -4
CL H S -1
CM C F 0
CN R A 1
CO H S 2
CR H N 5
CU H N 8
CV C F -8
CY C E -5
CZ R E -4
DE H E -7
DJ R F -2
DK H E -1
DM R N 1
DO C N 3 2
DZ H F -3
EC R S -8
EE C E -6
EG H F -4
ER R F 7
ES H E 8
ET C F -8
FI H E -1
FJ C O 0
FM C O 3
FR H E 8
GA R F -8
GB H E -7
GD R N -5
GE H A -4
GH H F -1
GM R F 4
GN H F 5
GQ H F 8 2
GR C E -8
GT H N -6
GW H F -3
GY R S -1
HN C N 6
HR R E -7
HT C N -5
HU R E -4
ID C A -3
IE R E -2
IL H A 5 p
IN R A 7
IQ R A -7
IR H A -6
IS C E -5
IT R E -4
JM R N 7
JO C A -8
JP R A -7
KE C F 0
KG H A 2
KH C A 3
KI R O 4
KM H F 8
KN C N -8
KP H A -6 p
KR R A -4
KW C A 1
KZ C A 4
LA C A -3
LB R A -2
LC H N -1
LI H E 5
LK R A 7
LR H F -3
LS C F -2
LT R E -1
LU H E 0
LV C E 1
LY C F 4
MA R F -2
MC C E 0
MD R E 1
ME H E 2
MG R F 4
MH H O 5 2
MK H E 8 2
ML C F -8
MM R A -7
MN H A -6
MR C F -2 r
MT H E 0
MU C F 1
MV R A 2
MW H F 3
MX C N 4
MY R A 5
MZ H F 6
NA H F -1
NE C F 3
NG H F 5
NI R N 7
NL R E -7
NO R E -4
NP H A -3
NR R O -1
NZ C O 7
OM C A -5
PA R N 1
PE H S 5
PG R O 7 2
PH H A 8
PK H A -6
PL C E -5
PT H E 3
PW H O 6
PY R S 8
QA H A 2
RO H E 0
RS C E 4
RU H E 6
RW R F 8
SA R A 4
SB H O 5
SC C F 6
SD R F 7
SE H E 8
SG R A -7
SI C E -5
SK H E -3
SL C F -2 r
SM R E -1
SN H F 0
SO C F 1
SR C S 4
SS R F 5
ST H F 6 2
SV R N 8
SY R A -6
SZ H F -5
TD H F 8
TG H F -6
TH C A -5
TJ H A -3
TL R A -1
TM H A 0
TN C F 1
TO R O 2
TR R A 5
TT C N 7 2
TV H O -8
TW C A -7
TZ C F -4
UA C E 6
UG C F -5
US C N 7
UY C S -4
UZ R A -3
VC C N -8 2
VE H S -6
VN H A 3
VU C O -7
WS H O -8
YE H A -3
ZA H F -6
ZM H F 6
ZW C F -1
`;
const INKS = { E: '#D85A30', A: '#1D9E75', N: '#534AB7', F: '#BA7517', S: '#639922', O: '#D4537E' };
const CELL = 240, COLS = 7, PER_SHEET = 49;
const STAMPS = new Map(STAMP_TABLE.trim().split('\n').map((line, i) => {
  const [code, frame, continent, tilt, flags = ''] = line.split(' '), j = i % PER_SHEET;
  return [code, { code, i, frame, continent, ink: INKS[continent], tilt: +tilt, twoLine: flags.includes('2'),
    plain: flags.includes('p'), redrawn: flags.includes('r'),
    sheet: Math.floor(i / PER_SHEET), x: (j % COLS) * CELL, y: Math.floor(j / COLS) * CELL }];
}));
const isCountry = code => STAMPS.has(code);
const stampOf = code => STAMPS.get(code) || null;
const EXCLUDED = [...STAMPS.values()].filter(s => s.plain || s.redrawn).map(s => s.code);

// ---------- the crop: the drawing without the name ----------
// A cell holds the frame (two rings), a faint fill, the landmark drawing in the upper middle and the country's
// name in capitals below it. The game shows this rectangle of the cell and nothing else:
//     x 66 to 173, y 61 to 148 (108 x 88 px)         when the name is on one line (179 stamps)
//     x 66 to 173, y 52 to 139 (the same, 9 px up)   when the name is on two lines (12 stamps, flag 2 above)
// How the numbers were found and checked (tools/stamp-game/crop_check.py, on all 191 stamps with a drawing):
//   - In the sheets the name is the only thing at full alpha, the drawing is at 92%, the rings are the parts that
//     span the cell and the fill is at 7%, so a script can tell the four apart exactly.
//   - Measured: with a one-line name the drawings lie in x 69..170, y 64..145 and the names start at y 156 (the
//     accents of CÔTE D'IVOIRE and TÜRKIYE; 160 otherwise). With a two-line name the drawings lie in x 69..170,
//     y 61..130 and the names start at y 144 (the tilde of SÃO TOMÉ; 149 otherwise). The nearest name pixel is
//     5 px from the crop; the nearest frame pixel is 3 px from it (the inner ring of a hexagon, at the crop's
//     top corners, when the name is on two lines).
//   - Tested on every stamp: no pixel of a name or of a ring inside the crop or within 2 px of it, no pixel of a
//     drawing outside it, and nothing in the crop but the drawing and the faint fill. All 191 pass.
//   - Looked at: the script draws every crop, recoloured the way the page does it, on six contact sheets
//     (tools/stamp-game/out/crops-0.png to crops-5.png). All 191 were looked at on 2026-12-19: no letters, no
//     frame lines, no drawing cut off.
// Run the script again if the sheets are ever rebuilt; it stops with an error if a stamp no longer passes.
const CROP = { x: 66, y: 61, w: 108, h: 88, y2: 52 };
function cropOf(code){
  const s = STAMPS.get(code);
  return s ? { sheet: s.sheet, sx: s.x + CROP.x, sy: s.y + (s.twoLine ? CROP.y2 : CROP.y), sw: CROP.w, sh: CROP.h } : null;
}

// ---------- the day ----------
// One stamp per calendar day of the player's own clock, the same for everyone on that date. Days are counted as
// whole calendar days (never as elapsed hours), so a clock change can't move one.
const FIRST_DAY = [2026, 12, 20];                       // stamp #1
// The order of the answers: a list that is written out, not worked out when the page runs, so a day's stamp can
// never change. It was shuffled once (tools/stamp-game/make_order.mjs: fixed seed, the first ten days are stamps
// most people can place, and two days in a row are never on the same continent). It starts again after the last.
const ORDER = 'SG MX CN IT AU GR MY NZ DE EG BB PT FM VE SB ST MM MA KN BR CM BE YE SK GW GB DJ ME PK NL CU SO BA SN CR GE UA HT BG OM MT JP BS VN LS AZ US LY BT CY MZ CA MC MN NR LU GD LV TO MV BO BD RW SR FR ZW FI AO IR GA CL MG TR ZA ES NE KI SZ QA GQ HR GH SA DO PW ID SC FJ NI IE TG VU IS CD PY BH HN TZ SE KG AG ET IN JM SI PE TH RU SV TJ MW LB BI LC NP LT BN CI EC GM AE TN GT TM CF EE PG KH RO JO MH CV KZ AD KM SM GY ZM PA GN NO BW TW DM UG PH MU AR KR KE LA MK WS LI VC CO UZ DZ AF BF TL ER IQ BZ BY NG RS NA TV CH SS AL CG PL LK MD TT HU SD CZ UY TD SY ML DK BJ KW LR'.split(' ');
const DAY_MS = 86400000;
const dayNo = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
// A Date (its local year, month and day are used), [y, m, d] or 'YYYY-MM-DD'.
function ymd(when){
  if (when && typeof when.getFullYear === 'function') return [when.getFullYear(), when.getMonth() + 1, when.getDate()];
  if (Array.isArray(when)) return when;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(when));
  if (!m) throw new Error('not a day: ' + when);
  return [+m[1], +m[2], +m[3]];
}
// 1 on the first day, 2 the day after; 0 or less before the game starts.
function puzzleNumber(when){ const [y, m, d] = ymd(when); return dayNo(y, m, d) - dayNo(...FIRST_DAY) + 1; }
function puzzleDay(n){
  const t = new Date((dayNo(...FIRST_DAY) + n - 1) * DAY_MS);
  return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
}
const answerFor = n => ORDER[(((n - 1) % ORDER.length) + ORDER.length) % ORDER.length];

// ---------- distance and direction ----------
// One point per country, [latitude, longitude]: the centroid of its largest polygon in /countries50.json, worked
// out once by tools/stamp-game/centroids.mjs. So the United States is the lower 48, France is mainland France and
// Indonesia is its part of Borneo.
const CENTROIDS = {
  AD: [42.54, 1.56], AE: [23.9, 54.3], AF: [33.82, 65.93], AG: [17.07, -61.79], AL: [41.13, 20.05], AM: [40.29, 44.94],
  AO: [-12.31, 17.56], AR: [-34.54, -64.75], AT: [47.59, 14.11], AU: [-25.63, 134.21], AZ: [40.34, 47.67], BA: [44.17, 17.77],
  BB: [13.18, -59.56], BD: [23.89, 90.23], BE: [50.64, 4.65], BF: [12.27, -1.76], BG: [42.77, 25.21], BH: [26.05, 50.55],
  BI: [-3.36, 29.88], BJ: [9.64, 2.33], BN: [4.49, 114.59], BO: [-16.68, -64.7], BR: [-10.69, -53.24], BS: [24.7, -78.04],
  BT: [27.41, 90.4], BW: [-22.17, 23.81], BY: [53.52, 28.02], BZ: [17.19, -88.72], CA: [58.73, -98.81], CD: [-2.87, 23.64],
  CF: [6.57, 20.46], CG: [-0.84, 15.22], CH: [46.8, 8.21], CI: [7.63, -5.57], CL: [-34.36, -70.95], CM: [5.68, 12.73],
  CN: [36.76, 103.35], CO: [3.9, -73.08], CR: [9.98, -84.19], CU: [21.63, -78.91], CV: [15.08, -23.64], CY: [34.92, 33.01],
  CZ: [49.74, 15.32], DE: [51.03, 10.35], DJ: [11.75, 42.56], DK: [56.23, 9.35], DM: [15.44, -61.36], DO: [18.9, -70.51],
  DZ: [28.06, 2.63], EC: [-1.44, -78.39], EE: [58.68, 25.84], EG: [26.47, 29.88], ER: [15.36, 38.85], ES: [40.37, -3.57],
  ET: [8.61, 39.61], FI: [64.26, 26.21], FJ: [-17.82, 177.97], FM: [6.88, 158.23], FR: [46.57, 2.46], GA: [-0.59, 11.79],
  GB: [53.83, -2.41], GD: [12.12, -61.68], GE: [42.17, 43.52], GH: [7.95, -1.22], GM: [13.45, -15.4], GN: [10.44, -10.93],
  GQ: [1.57, 10.47], GR: [39.46, 22.57], GT: [15.69, -90.37], GW: [12.06, -14.92], GY: [4.79, -58.98], HN: [14.83, -86.62],
  HR: [45.16, 16.42], HT: [18.93, -72.68], HU: [47.17, 19.38], ID: [-0.19, 114.01], IE: [53.16, -8.14], IL: [31.45, 35],
  IN: [22.8, 79.53], IQ: [33.01, 43.77], IR: [32.53, 54.44], IS: [65, -18.58], IT: [43.49, 12.3], JM: [18.16, -77.32],
  JO: [31.24, 36.76], JP: [36.63, 137.88], KE: [0.6, 37.79], KG: [41.47, 74.51], KH: [12.72, 104.91], KI: [1.85, -157.37],
  KM: [-11.65, 43.34], KN: [17.33, -62.76], KP: [40.14, 127.16], KR: [36.45, 127.87], KW: [29.32, 47.56], KZ: [48.36, 67.25],
  LA: [18.49, 103.78], LB: [33.92, 35.88], LC: [13.89, -60.97], LI: [47.14, 9.54], LK: [7.61, 80.7], LR: [6.45, -9.32],
  LS: [-29.58, 28.23], LT: [55.32, 23.9], LU: [49.77, 6.07], LV: [56.86, 24.92], LY: [27.03, 18.06], MA: [29.77, -8.73],
  MC: [43.75, 7.41], MD: [47.19, 28.47], ME: [42.79, 19.24], MG: [-19.32, 46.74], MH: [7.1, 171.2], MK: [41.6, 21.68],
  ML: [17.32, -3.59], MM: [21.15, 96.49], MN: [46.96, 103.12], MR: [20.23, -10.37], MT: [35.89, 14.44], MU: [-20.28, 57.57],
  MV: [4.19, 73.51], MW: [-13.21, 34.28], MX: [23.92, -102.16], MY: [3.62, 114.72], MZ: [-17.2, 35.6], NA: [-22.07, 17.2],
  NE: [17.42, 9.33], NG: [9.59, 8.08], NI: [12.85, -85.03], NL: [52.28, 5.63], NO: [63.79, 12.16], NP: [28.26, 83.95],
  NR: [-0.52, 166.93], NZ: [-43.95, 170.61], OM: [20.56, 56.05], PA: [8.53, -80.11], PE: [-9.11, -74.42], PG: [-6.6, 144.23],
  PH: [15.95, 121.42], PK: [29.88, 69.17], PL: [52.11, 19.42], PT: [39.65, -7.98], PW: [7.52, 134.58], PY: [-23.21, -58.44],
  QA: [25.3, 51.18], RO: [45.85, 24.98], RS: [44.21, 20.81], RU: [65.74, 95.14], RW: [-1.99, 29.92], SA: [24.09, 44.66],
  SB: [-9.62, 160.17], SC: [-4.68, 55.47], SD: [15.98, 29.91], SE: [62.43, 16.25], SG: [1.36, 103.81], SI: [46.12, 14.8],
  SK: [48.71, 19.47], SL: [8.57, -11.78], SM: [43.94, 12.44], SN: [14.37, -14.47], SO: [4.74, 45.68], SR: [4.13, -55.91],
  SS: [7.31, 30.25], ST: [0.24, 6.61], SV: [13.74, -88.87], SY: [35.02, 38.49], SZ: [-26.56, 31.48], TD: [15.3, 18.64],
  TG: [8.52, 0.96], TH: [15.1, 101], TJ: [38.53, 71.03], TL: [-8.81, 125.92], TM: [39.13, 59.45], TN: [34.09, 9.55],
  TO: [-21.17, -175.21], TR: [39.06, 35.41], TT: [10.42, -61.29], TV: [-8.5, 179.21], TW: [23.75, 120.96], TZ: [-6.27, 34.79],
  UA: [49.2, 31.32], UG: [1.27, 32.37], US: [40.04, -98.95], UY: [-32.79, -56.03], UZ: [41.78, 63.29], VC: [13.26, -61.19],
  VE: [7.12, -66.18], VN: [16.55, 106.35], VU: [-15.23, 166.85], WS: [-13.63, -172.44], YE: [15.94, 47.52], ZA: [-28.97, 25.19],
  ZM: [-13.46, 27.81], ZW: [-19, 29.85],
};
const EARTH_KM = 6371.0088, RAD = Math.PI / 180, KM_PER_MILE = 1.609344;
const HALF_WAY_KM = Math.PI * EARTH_KM;                 // as far apart as two places can be: 20,015 km
// Great-circle distance between two [lat, lon] points, in km.
function distanceKm(a, b){
  const dLat = (b[0] - a[0]) * RAD, dLon = (b[1] - a[1]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
// The direction to set off in from a to reach b by the shortest way, in degrees clockwise from north (0 to 360).
function bearing(a, b){
  const p1 = a[0] * RAD, p2 = b[0] * RAD, dLon = (b[1] - a[1]) * RAD;
  const y = Math.sin(dLon) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLon);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
const compass = deg => Math.round(deg / 45) % 8;        // 0 north, 1 north-east, 2 east ... 7 north-west
// 100 at the place itself, 0 on the far side of the world.
const closeness = km => Math.max(0, Math.min(100, Math.floor((1 - km / HALF_WAY_KM) * 100)));
const NEAR_KM = 1500, MID_KM = 4000;                    // the yellow and the orange square
// One guess against the answer. tier: g correct, y within 1,500 km, o within 4,000 km, r farther.
function judge(guess, answer){
  if (guess === answer) return { code: guess, correct: true, km: 0, mi: 0, dir: -1, pct: 100, tier: 'g' };
  const a = CENTROIDS[guess], b = CENTROIDS[answer], d = distanceKm(a, b);
  return { code: guess, correct: false, km: Math.max(1, Math.round(d)), mi: Math.max(1, Math.round(d / KM_PER_MILE)),
    dir: compass(bearing(a, b)), pct: Math.min(99, closeness(d)), tier: d <= NEAR_KM ? 'y' : d <= MID_KM ? 'o' : 'r' };
}

// ---------- a game ----------
// { n: the day's number, or 0 for a practice stamp; answer: a code; guesses: codes, in the order they were made }.
const MAX_GUESSES = 6;
const HINT_INK = 2, HINT_FRAME = 4;                     // wrong guesses before each hint
const newGame = (answer, n = 0) => ({ n, answer, guesses: [] });
const dailyGame = n => newGame(answerFor(n), n);
function progress(game){
  const won = game.guesses.includes(game.answer), done = won || game.guesses.length >= MAX_GUESSES;
  const wrong = game.guesses.length - (won ? 1 : 0);
  return { won, lost: done && !won, done, wrong, left: done ? 0 : MAX_GUESSES - game.guesses.length,
    ink: wrong >= HINT_INK, frame: wrong >= HINT_FRAME };
}
const canGuess = (game, code) => isCountry(code) && !progress(game).done && !game.guesses.includes(code);
// The game after a guess; the same game if the guess can't be made (finished, unknown country, guessed before).
const guess = (game, code) => (canGuess(game, code) ? { n: game.n, answer: game.answer, guesses: [...game.guesses, code] } : game);
const rows = game => game.guesses.map(code => judge(code, game.answer));

// A practice stamp: any stamp but the ones the next two weeks will bring (no spoilers) and the one just played.
// rand: a function that returns a number from 0 up to 1, such as Math.random.
function practiceAnswer(n, rand, not){
  const soon = new Set();
  for (let k = 0; k < 14; k++) soon.add(answerFor(Math.max(1, n) + k));
  const pool = ORDER.filter(c => !soon.has(c) && c !== not);
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

// ---------- statistics ----------
// last: the number of the last finished day; lastWin: of the last day won; dist[k]: wins in k + 1 guesses.
const emptyStats = () => ({ played: 0, wins: 0, streak: 0, best: 0, last: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] });
// The statistics after a finished daily game. A practice game, an unfinished one or a day already counted
// changes nothing.
function record(stats, game){
  const p = progress(game);
  if (!(game.n >= 1) || !p.done || game.n <= stats.last) return stats;
  const s = { played: stats.played + 1, wins: stats.wins, streak: 0, best: stats.best, last: game.n, lastWin: stats.lastWin, dist: [...stats.dist] };
  if (p.won){
    s.wins++;
    s.streak = stats.lastWin === game.n - 1 ? stats.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak);
    s.lastWin = game.n;
    s.dist[game.guesses.length - 1]++;
  }
  return s;
}
// The streak as it stands on day n: a day missed or lost since the last win ends it.
const streakOn = (stats, n) => (stats.lastWin >= n - 1 ? stats.streak : 0);

// ---------- what the page keeps in local storage ----------
const toSave = (game, stats) => ({ v: 1, day: { n: game.n, guesses: game.guesses }, stats });
const count = x => (Number.isInteger(x) && x >= 0 ? x : 0);
// Today's game and the statistics out of whatever was stored (possibly nothing, another day, or not ours).
function restore(saved, n){
  let game = dailyGame(n);
  const stats = emptyStats();
  if (!saved || typeof saved !== 'object') return { game, stats };
  const st = saved.stats;
  if (st && typeof st === 'object'){
    for (const k of ['played', 'wins', 'streak', 'best', 'last', 'lastWin']) stats[k] = count(st[k]);
    if (Array.isArray(st.dist)) stats.dist = stats.dist.map((_, k) => count(st.dist[k]));
  }
  const day = saved.day;
  if (day && day.n === n && Array.isArray(day.guesses)) for (const code of day.guesses) game = guess(game, code);
  return { game, stats };
}

// ---------- sharing ----------
const SQUARES = { g: '\u{1F7E9}', y: '\u{1F7E8}', o: '\u{1F7E7}', r: '\u{1F7E5}' };
// Three lines with no spoilers: the day and the score, one square per guess, the address.
function shareText(game){
  const p = progress(game);
  return `${SHARE_TITLE} #${game.n} ${p.won ? game.guesses.length : 'X'}/${MAX_GUESSES}\n` +
    rows(game).map(r => SQUARES[r.tier]).join('') + `\n${PAGE_URL}`;
}

const G = {
  LANG, PAGE_URL, SHARE_TITLE, ABOUT, STAMPS, INKS, EXCLUDED, CELL, CROP, FIRST_DAY, ORDER, CENTROIDS,
  MAX_GUESSES, HINT_INK, HINT_FRAME, NEAR_KM, MID_KM, HALF_WAY_KM, SQUARES,
  isCountry, stampOf, cropOf, puzzleNumber, puzzleDay, answerFor,
  distanceKm, bearing, compass, closeness, judge,
  newGame, dailyGame, progress, canGuess, guess, rows, practiceAnswer,
  emptyStats, record, streakOn, toSave, restore, shareText,
};
if (typeof module !== 'undefined' && module.exports) module.exports = G;
if (root) root.DriftlogStampGame = G;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
