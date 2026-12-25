// Driftlog Counter: trips abroad out of dated places, for /travel-history/. Plain script, no dependencies, nothing
// fetched, nothing drawn. The page passes dated places in (a day and a country code for each photo or Timeline
// point) and gets trips and day counts back; the tests (tests/travel-history-tests.mjs) load this same file.
//
// What a photo can and cannot say. A photo taken in Japan on 3 March says: this person was in Japan on 3 March.
// It does not say when they crossed a border. So a trip found here has two windows, not two dates:
//   left     between the last day seen at home (homeBefore) and the first day seen abroad (firstAbroad)
//   returned between the last day seen abroad (lastAbroad) and the next day seen at home (homeAfter)
// A day with places on both sides of the border is a travel day, and pins that end of the trip to the day.
// The page shows the windows and lets the person correct the dates from tickets or passport stamps.
//
// Days are whole calendar days, held as integers: days since 1970-01-01, worked out with Date.UTC only, as in
// /schengen.js. No local time, so no time zone or daylight-saving change can move a day.
(function (root){
'use strict';

const MS = 86400000;
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad2 = n => (n < 10 ? '0' : '') + n;

// ---------- days ----------
function parseDay(s){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const t = Date.UTC(y, mo - 1, d), back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return Math.round(t / MS);
}
const fromYMD = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / MS);
function isoDay(n){ const t = new Date(n * MS); return `${t.getUTCFullYear()}-${pad2(t.getUTCMonth() + 1)}-${pad2(t.getUTCDate())}`; }
function human(n){ const t = new Date(n * MS); return `${t.getUTCDate()} ${MON[t.getUTCMonth()]} ${t.getUTCFullYear()}`; }
const yearOf = n => new Date(n * MS).getUTCFullYear();
function today(now){ const t = now || new Date(); return fromYMD(t.getFullYear(), t.getMonth() + 1, t.getDate()); }
// The same calendar date n years earlier (29 Feb goes to 28 Feb). Used for "the last 5 years".
function yearsBefore(day, n){
  const t = new Date(day * MS), y = t.getUTCFullYear() - n, m = t.getUTCMonth(), d = t.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fromYMD(y, m + 1, Math.min(d, last));
}

// ---------- what counts as home ----------
// Places with their own outline in the border file that a form treats as part of the home country.
//  US: Puerto Rico, Guam, the US Virgin Islands and the Northern Mariana Islands are part of "the United States" in
//      the Immigration and Nationality Act, section 101(a)(38). American Samoa is not.
//  GB: the Channel Islands and the Isle of Man are part of "the United Kingdom" in the British Nationality Act 1981,
//      section 50(1). (For the Immigration Rules they are not: the page lets the person switch them off.)
//  FI: Åland is part of Finland.
const HOME_PARTS = { US: ['PR', 'GU', 'VI', 'MP'], GB: ['JE', 'GG', 'IM'], FI: ['AX'] };
// Outlines in the border file that are not among the counter's 194: their names, for the lists.
const OTHER_NAMES = { VA: 'Vatican City', GI: 'Gibraltar', BL: 'St. Barthélemy', MF: 'St. Martin', PN: 'Pitcairn Islands', SX: 'Sint Maarten',
  CK: 'Cook Islands', NF: 'Norfolk Island', MO: 'Macao', MS: 'Montserrat', GG: 'Guernsey', AI: 'Anguilla', JE: 'Jersey', BM: 'Bermuda',
  AS: 'American Samoa', NU: 'Niue', IO: 'British Indian Ocean Territory', AW: 'Aruba', PM: 'St. Pierre & Miquelon', GU: 'Guam',
  HM: 'Heard & McDonald Islands', CW: 'Curaçao', TC: 'Turks & Caicos Islands', VG: 'British Virgin Islands', IM: 'Isle of Man',
  HK: 'Hong Kong', VI: 'US Virgin Islands', AX: 'Åland Islands', KY: 'Cayman Islands', FO: 'Faroe Islands', PR: 'Puerto Rico',
  PS: 'Palestine', WF: 'Wallis & Futuna', XK: 'Kosovo', MP: 'Northern Mariana Islands', FK: 'Falkland Islands', NC: 'New Caledonia',
  GS: 'South Georgia', EH: 'Western Sahara', TF: 'French Southern Territories', SH: 'St. Helena', PF: 'French Polynesia',
  GL: 'Greenland', AQ: 'Antarctica' };

// ---------- dated places -> trips ----------
// points: [{ day: day number, code: 'JP' }]. home: 'US'. parts: codes counted as home too.
// Returns trips, oldest first:
//  { firstAbroad, lastAbroad,           the first and last day seen abroad
//    homeBefore, homeAfter,             the last day seen at home before, the first after (null: none in the files)
//    leftExact, backExact,              true when that day has places on both sides (a travel day)
//    dayTrip,                           true when everything abroad is on one day that also has a place at home
//    places: [{ code, first, last, days }]   in order of first appearance; days = days seen there
//    seenDays }                         days of the trip with at least one place abroad
function findTrips(points, { home, parts = [] } = {}){
  if (!home) return [];
  const isHome = c => c === home || parts.includes(c);
  const byDay = new Map();
  for (const p of points || []){
    if (p == null || !Number.isInteger(p.day) || !p.code) continue;
    let d = byDay.get(p.day);
    if (!d){ d = { home: false, abroad: new Set() }; byDay.set(p.day, d); }
    if (isHome(p.code)) d.home = true; else d.abroad.add(p.code);
  }
  const days = [...byDay.keys()].sort((a, b) => a - b), trips = [];
  let cur = null, lastHome = null;
  const open = (day, leftExact) => ({ firstAbroad: day, lastAbroad: day, homeBefore: leftExact ? day : lastHome, homeAfter: null,
    leftExact, backExact: false, dayTrip: false, places: new Map(), seenDays: 0 });
  const see = (trip, day, codes) => {
    trip.lastAbroad = day; trip.seenDays++;
    for (const c of codes){
      const pl = trip.places.get(c);
      if (pl){ pl.last = day; pl.days++; } else trip.places.set(c, { code: c, first: day, last: day, days: 1 });
    }
  };
  const close = (day, exact) => { cur.homeAfter = day; cur.backExact = exact; trips.push(cur); cur = null; };
  days.forEach((day, i) => {
    const d = byDay.get(day);
    if (!d.abroad.size){                       // a day at home
      if (cur) close(day, false);
      lastHome = day;
    } else if (!d.home){                       // a day abroad
      if (!cur) cur = open(day, false);
      see(cur, day, d.abroad);
    } else {                                   // both: a travel day
      if (cur){ see(cur, day, d.abroad); close(day, true); }
      else {
        const next = i + 1 < days.length ? byDay.get(days[i + 1]) : null;
        if (next && next.abroad.size){ cur = open(day, true); see(cur, day, d.abroad); }      // leaving
        else { const t = open(day, true); see(t, day, d.abroad); t.homeAfter = day; t.backExact = true; t.dayTrip = true; trips.push(t); }
      }
      lastHome = day;
    }
  });
  if (cur) trips.push(cur);                    // still abroad at the end of the files
  for (const t of trips) t.places = [...t.places.values()];
  return trips;
}

// ---------- counting the days of a trip ----------
// Forms count differently, so the page asks which way. a = the day left, b = the day returned.
//  between:   b - a          the days from one date to the other (leave on the 1st, back on the 4th: 3)
//  whole:     b - a - 1      whole days away: neither the day of leaving nor the day of return (the same trip: 2)
//  inclusive: b - a + 1      every calendar day touched (the same trip: 4)
const COUNT = {
  between: (a, b) => Math.max(0, b - a),
  whole: (a, b) => Math.max(0, b - a - 1),
  inclusive: (a, b) => b - a + 1,
};
// The days away as a set, so that rows that overlap count each day once and a period can cut a trip in two.
// between: the day of return is the one left out (the day of leaving counts as away).
function awayDays(rows, mode, from, to){
  const set = new Set();
  for (const r of rows || []){
    if (r == null || !Number.isInteger(r.left) || !Number.isInteger(r.back) || r.back < r.left) continue;
    let a = r.left, b = r.back;
    if (mode === 'whole'){ a++; b--; } else if (mode === 'between') b--;
    if (from != null && a < from) a = from;
    if (to != null && b > to) b = to;
    for (let d = a; d <= b; d++) set.add(d);
  }
  return set;
}
// rows: [{ left, back }] (day numbers; back null = not back yet, counted up to `to`).
// Returns what the summary shows for the period from..to (both included).
function summarize(rows, { mode = 'between', from, to, minNights = 1 } = {}){
  const list = [];
  for (const r of rows || []){
    if (r == null || !Number.isInteger(r.left)) continue;
    const back = Number.isInteger(r.back) ? r.back : to;
    if (back == null || back < r.left) continue;
    if (to != null && r.left > to) continue;
    if (from != null && back < from) continue;
    list.push({ left: r.left, back, open: !Number.isInteger(r.back), nights: back - r.left, days: COUNT[mode](r.left, back), row: r });
  }
  const listed = list.filter(t => t.nights >= minNights);
  const total = awayDays(listed, mode, from, to).size;
  const last12 = to != null ? awayDays(listed, mode, Math.max(from != null ? from : -Infinity, yearsBefore(to, 1) + 1), to).size : null;
  let longest = null;
  for (const t of listed) if (!longest || t.days > longest.days) longest = t;
  return { trips: listed, skipped: list.length - listed.length, total, last12, longest,
    periodDays: from != null && to != null ? to - from + 1 : null };
}

// The 12 months with the most days away, for rules like "no more than 180 days in any 12-month period". A window
// runs from a date to the day before the same date a year later. The worst window always starts on a day away
// (moving its start forward to the first day away loses nothing), so only those are tried.
// Returns { days, start, end } (day numbers), or null when no day is away.
function worst12(rows, mode, from, to){
  const set = awayDays(rows, mode, from, to);
  if (!set.size) return null;
  const days = [...set].sort((x, y) => x - y);
  const firstAtLeast = v => { let lo = 0, hi = days.length; while (lo < hi){ const m = (lo + hi) >> 1; if (days[m] < v) lo = m + 1; else hi = m; } return lo; };
  let best = null;
  for (let i = 0; i < days.length; i++){
    let start = days[i], end = yearsBefore(start, -1) - 1;
    // A window that would run past the end of the period is moved back to end with it: it holds the same days
    // away and perhaps more, and it never names a day that has not come yet.
    if (to != null && end > to){ end = to; start = yearsBefore(to, 1) + 1; if (from != null && start < from) start = from; }
    const n = firstAtLeast(end + 1) - firstAtLeast(start);
    if (!best || n > best.days) best = { days: n, start, end };
  }
  return best;
}

// ---------- days in each country, year by year ----------
// points as above. gap: days with no place between two days in the same country are filled in when they are at
// most `gap` apart and no place in between was somewhere else (nobody photographs every day).
// Returns { years: [2026, 2025, …], rows: [{ code, byYear: Map year -> { seen, filled } , seen, filled }] } with the
// country seen on the most days first. A day with places in two countries counts for both.
function daysByYear(points, { gap = 7, from = null, to = null } = {}){
  const byCode = new Map(), all = new Map();
  for (const p of points || []){
    if (p == null || !Number.isInteger(p.day) || !p.code) continue;
    if (!byCode.has(p.code)) byCode.set(p.code, new Set());
    byCode.get(p.code).add(p.day);
    if (!all.has(p.day)) all.set(p.day, new Set());
    all.get(p.day).add(p.code);
  }
  const allDays = [...all.keys()].sort((a, b) => a - b);
  const lower = x => { let lo = 0, hi = allDays.length; while (lo < hi){ const m = (lo + hi) >> 1; if (allDays[m] < x) lo = m + 1; else hi = m; } return lo; };
  const inPeriod = d => (from == null || d >= from) && (to == null || d <= to);
  const rows = [], yearSet = new Set();
  for (const [code, set] of byCode){
    const days = [...set].sort((a, b) => a - b), byYear = new Map();
    const add = (d, k) => {
      if (!inPeriod(d)) return;
      const y = yearOf(d); yearSet.add(y);
      if (!byYear.has(y)) byYear.set(y, { seen: 0, filled: 0 });
      byYear.get(y)[k]++;
    };
    days.forEach((d, i) => {
      add(d, 'seen'); add(d, 'filled');
      const next = days[i + 1];
      if (next == null || next - d <= 1 || next - d - 1 > gap) return;
      if (lower(next) - lower(d + 1) > 0) return;          // a day in between was seen somewhere else
      for (let x = d + 1; x < next; x++) add(x, 'filled');
    });
    let seen = 0, filled = 0;
    for (const v of byYear.values()){ seen += v.seen; filled += v.filled; }
    if (seen) rows.push({ code, byYear, seen, filled });
  }
  rows.sort((a, b) => b.filled - a.filled || a.code.localeCompare(b.code));
  return { years: [...yearSet].sort((a, b) => b - a), rows };
}

// ---------- text out ----------
const csvCell = s => { const t = String(s == null ? '' : s); return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
// table: array of arrays. sep ',' for a CSV file, '\t' for pasting into a spreadsheet or a document.
function toDelimited(table, sep){
  return table.map(row => row.map(c => sep === '\t' ? String(c == null ? '' : c).replace(/[\t\n\r]+/g, ' ') : csvCell(c)).join(sep)).join(sep === '\t' ? '\n' : '\r\n');
}

root.DriftlogTravelHistory = { parseDay, isoDay, human, yearOf, today, yearsBefore, fromYMD, HOME_PARTS, OTHER_NAMES,
  findTrips, COUNT, awayDays, summarize, worst12, daysByYear, toDelimited };
})(typeof window !== 'undefined' ? window : globalThis);
