// Driftlog Travel Bingo: one year's places and travel goals on a 3×3 or 5×5 card (/bingo/). Plain script, no
// dependencies. Nothing here fetches, stores or sends anything, and nothing runs against the page when it loads
// (drawing takes a canvas). This file is the rules: what fits in a square, what a line is, what a link holds and
// how the card is drawn. The page keeps the card (localStorage) and decides when a link is made.
// The same file sits on the English counter and on the Japanese one (ja-counter.getdriftlog.com); a page says
// which language it wants. Node runs it as it is: tests/bingo-tests.mjs.
(function (root){
'use strict';

const YEAR = 2027;
const SIZES = [3, 5];

// ---------- the squares ----------
// A card is { n, name, t, d }: n is 3 or 5; t the text of each square; d the day each was stamped ('YYYY-MM-DD')
// or null. t and d leave the free centre of a 5×5 card out, so both are 9 or 24 long ("goals"). A cell is a place
// on the grid, counted row by row from the top left (0 to n×n − 1); lines are made of cells.
const freeCell = n => n === 5 ? 12 : -1;
const goals = n => n * n - (freeCell(n) < 0 ? 0 : 1);
const cellOf = (n, g) => { const f = freeCell(n); return f >= 0 && g >= f ? g + 1 : g; };
const goalOf = (n, c) => { const f = freeCell(n); return c === f ? -1 : f >= 0 && c > f ? c - 1 : c; };

// ---------- what fits in a square ----------
// Counted in half-width units, so that a square holds as much in any script: a Latin letter is 1, a kana, a kanji
// or an emoji is 2. MAX_UNITS is the most any square may hold (and the most a link may carry); a page may let
// people type less (WORDS[lang].limit: 28 in English, 24 in Japanese, which is 12 full-width characters).
const MAX_UNITS = 28, NAME_UNITS = 24;
const hasIntl = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function';
let GSEG = null, WSEG = null;
try { if (hasIntl){ GSEG = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); WSEG = new Intl.Segmenter('ja', { granularity: 'word' }); } } catch (e){ GSEG = WSEG = null; }
const isWide = cp => (cp >= 0x1100 && cp <= 0x115F) || (cp >= 0x2600 && cp <= 0x27BF) || (cp >= 0x2B00 && cp <= 0x2BFF) ||
  (cp >= 0x2E80 && cp <= 0x303E) || (cp >= 0x3041 && cp <= 0x33FF) || (cp >= 0x3400 && cp <= 0x4DBF) || (cp >= 0x4E00 && cp <= 0xA4CF) ||
  (cp >= 0xAC00 && cp <= 0xD7A3) || (cp >= 0xF900 && cp <= 0xFAFF) || (cp >= 0xFE30 && cp <= 0xFE4F) || (cp >= 0xFF00 && cp <= 0xFF60) ||
  (cp >= 0xFFE0 && cp <= 0xFFE6) || (cp >= 0x1F000 && cp <= 0x1FAFF) || (cp >= 0x20000 && cp <= 0x3FFFD) || cp === 0xFE0F || cp === 0x20E3;
// Marks that sit on the character before them. Only used where the browser has no Intl.Segmenter.
const isMark = cp => (cp >= 0x0300 && cp <= 0x036F) || (cp >= 0x1AB0 && cp <= 0x1AFF) || (cp >= 0x1DC0 && cp <= 0x1DFF) ||
  (cp >= 0x20D0 && cp <= 0x20FF) || (cp >= 0xFE00 && cp <= 0xFE0F) || cp === 0x200D || cp === 0x200C || cp === 0x3099 || cp === 0x309A ||
  (cp >= 0x1F3FB && cp <= 0x1F3FF) || (cp >= 0xE0020 && cp <= 0xE007F) || (cp >= 0xE0100 && cp <= 0xE01EF);
const isFlagHalf = cp => cp >= 0x1F1E6 && cp <= 0x1F1FF;
// What a reader sees as one character: "é" typed as e + accent, a flag, a family emoji.
function graphemes(s){
  if (GSEG) return Array.from(GSEG.segment(s), x => x.segment);
  const out = [];
  let join = false;
  for (const ch of s){
    const cp = ch.codePointAt(0), prev = out.length ? out[out.length - 1] : '';
    const pair = isFlagHalf(cp) && prev.length === 2 && isFlagHalf(prev.codePointAt(0));
    if (out.length && (join || isMark(cp) || pair)) out[out.length - 1] += ch; else out.push(ch);
    join = cp === 0x200D;
  }
  return out;
}
const unitsOf = g => { for (const ch of g) if (isWide(ch.codePointAt(0))) return 2; return 1; };
const width = s => graphemes(String(s)).reduce((a, g) => a + unitsOf(g), 0);
// One line of plain text: line breaks, tabs and every other kind of space become one space; control characters,
// characters that change the direction of the text and halves of broken pairs go.
function clean(s){
  s = String(s == null ? '' : s);
  if (s.normalize) s = s.normalize('NFC');
  let out = '';
  for (const ch of s){
    const cp = ch.codePointAt(0);
    if (cp >= 0xD800 && cp <= 0xDFFF) continue;
    if (cp === 0x200B || cp === 0x00AD || cp === 0x2060 || cp === 0x200E || cp === 0x200F || (cp >= 0x202A && cp <= 0x202E) || (cp >= 0x2066 && cp <= 0x2069)) continue;
    if (cp < 0x20 || (cp >= 0x7F && cp <= 0x9F) || /\s/.test(ch)){ out += ' '; continue; }
    out += ch;
  }
  return out.replace(/ +/g, ' ').trim();
}
// The text as a square takes it: cleaned, then cut at `max` units without splitting a character. A second cap of
// two UTF-16 units per unit keeps a square (and so a link) short whatever is typed. clip(clip(s)) is clip(s).
function clip(s, max = MAX_UNITS){
  let out = '', units = 0;
  for (const g of graphemes(clean(s))){
    const u = unitsOf(g);
    if (units + u > max || out.length + g.length > max * 2) break;
    out += g; units += u;
  }
  return out.trim();
}

// ---------- lines ----------
// Rows, columns and the two diagonals, as lists of cells: 8 on a 3×3 card, 12 on a 5×5 card.
function lineSets(n){
  const out = [], idx = [...Array(n).keys()];
  for (const r of idx) out.push(idx.map(c => r * n + c));
  for (const c of idx) out.push(idx.map(r => r * n + c));
  out.push(idx.map(i => i * n + i), idx.map(i => i * n + (n - 1 - i)));
  return out;
}
// The complete lines. d: one entry per goal, truthy where the square is stamped. The free centre always counts.
function doneLines(n, d){
  return lineSets(n).filter(line => line.every(c => { const g = goalOf(n, c); return g < 0 || !!d[g]; }));
}

// ---------- days ----------
// A stamp carries the day it was made, as the device's own calendar had it. In a link a day is a whole number:
// days since 1 January 2026, up to the end of 2035.
const DAY_MS = 86400000, EPOCH = Date.UTC(2026, 0, 1), MAX_DAY = Math.round((Date.UTC(2035, 11, 31) - EPOCH) / DAY_MS);
function isoToDay(iso){
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), back = new Date(t);
  if (back.getUTCFullYear() !== +m[1] || back.getUTCMonth() !== +m[2] - 1 || back.getUTCDate() !== +m[3]) return null;
  const day = Math.round((t - EPOCH) / DAY_MS);
  return day >= 0 && day <= MAX_DAY ? day : null;
}
const dayToIso = day => new Date(EPOCH + day * DAY_MS).toISOString().slice(0, 10);
// Today on this device's calendar (not UTC). A clock set outside 2026–2035 gives the nearest day a link can hold.
function todayIso(now = new Date()){
  const p = n => String(n).padStart(2, '0'), iso = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  return isoToDay(iso) !== null ? iso : dayToIso(now.getFullYear() < 2026 ? 0 : MAX_DAY);
}

// ---------- the link: #b=1.<base64url of JSON> ----------
// The JSON is [n, name, [text of each goal], [goal, day, goal, day, …]]: the whole card and nothing else. It sits
// after the #, which browsers never send to a server. A card goes in a link only when it is finished: every square
// filled, every text as clip() leaves it. readLink() takes nothing else, so a link this page did not write (or one
// cut short on the way) is turned away rather than half shown.
const VERSION = '1';
// Longer than any link this version writes: 24 squares and a name at their longest, in three-byte characters, and
// every square stamped, come to a little under 6,000 characters (the tests build that card). A usual link is a few
// hundred. Anything longer is not ours.
const MAX_FRAGMENT = 6144;
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function toB64(bytes){
  let s = '';
  for (let i = 0; i < bytes.length; i += 3){
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    s += B64[a >> 2] + B64[((a & 3) << 4) | ((b || 0) >> 4)];
    if (i + 1 < bytes.length) s += B64[((b & 15) << 2) | ((c || 0) >> 6)];
    if (i + 2 < bytes.length) s += B64[c & 63];
  }
  return s;
}
function fromB64(s){
  if (!/^[A-Za-z0-9_-]*$/.test(s) || s.length % 4 === 1) return null;
  const out = new Uint8Array(Math.floor(s.length * 3 / 4));
  let k = 0;
  for (let i = 0; i < s.length; i += 4){
    const a = B64.indexOf(s[i]), b = B64.indexOf(s[i + 1]), c = i + 2 < s.length ? B64.indexOf(s[i + 2]) : 0, d = i + 3 < s.length ? B64.indexOf(s[i + 3]) : 0;
    out[k++] = (a << 2) | (b >> 4);
    if (i + 2 < s.length) out[k++] = ((b & 15) << 4) | (c >> 2);
    if (i + 3 < s.length) out[k++] = ((c & 3) << 6) | d;
  }
  return out;
}
// A finished card with nothing wrong in it, as a fresh copy; otherwise null.
function checkCard(card){
  if (!card || typeof card !== 'object' || !SIZES.includes(card.n)) return null;
  const k = goals(card.n);
  if (!Array.isArray(card.t) || card.t.length !== k || !Array.isArray(card.d) || card.d.length !== k) return null;
  if (typeof card.name !== 'string' || clip(card.name, NAME_UNITS) !== card.name) return null;
  for (const t of card.t) if (typeof t !== 'string' || !t || clip(t, MAX_UNITS) !== t) return null;
  for (const d of card.d) if (d !== null && isoToDay(d) === null) return null;
  return { n: card.n, name: card.name, t: card.t.slice(), d: card.d.slice() };
}
// The part after the #, or null for a card that is not finished (an empty square, a text over the limit).
function encode(card){
  const c = checkCard(card);
  if (!c) return null;
  const stamps = [];
  c.d.forEach((iso, g) => { if (iso) stamps.push(g, isoToDay(iso)); });
  return 'b=' + VERSION + '.' + toB64(new TextEncoder().encode(JSON.stringify([c.n, c.name, c.t, stamps])));
}
// Reads location.hash. null: not a bingo link at all (no hash, or someone else's). { error }: a bingo link that
// cannot be used: 'too-long', 'broken' or 'version' (written by a later version of the page). Otherwise { card }.
function readLink(hash){
  let h = String(hash == null ? '' : hash).replace(/^#/, '');
  // Some mail link-wrappers hand the link back as #b%3D1.… ; nothing we write needs a % itself.
  if (!/(^|&|%26)b(=|%3D)/i.test(h)) return null;
  if (h.length > MAX_FRAGMENT * 3) return { error: 'too-long' };
  if (/%[0-9A-Fa-f]{2}/.test(h)){ try { h = decodeURIComponent(h); } catch (e){} }
  if (!/(^|&)b=/.test(h)) return null;
  if (h.length > MAX_FRAGMENT) return { error: 'too-long' };
  let v = null;
  for (const part of h.split('&')) if (v === null && part.slice(0, 2) === 'b=') v = part.slice(2);
  const m = /^(\d{1,4})\.([A-Za-z0-9_-]+)$/.exec(v || '');
  if (!m) return { error: 'broken' };
  if (m[1] !== VERSION) return { error: 'version' };
  const bytes = fromB64(m[2]);
  if (!bytes) return { error: 'broken' };
  let a;
  try { a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch (e){ return { error: 'broken' }; }
  if (!Array.isArray(a) || a.length !== 4 || !SIZES.includes(a[0]) || !Array.isArray(a[2]) || !Array.isArray(a[3])) return { error: 'broken' };
  const k = goals(a[0]), stamps = a[3], d = new Array(k).fill(null);
  if (stamps.length % 2 || stamps.length > k * 2) return { error: 'broken' };
  for (let i = 0, last = -1; i < stamps.length; i += 2){
    const g = stamps[i], day = stamps[i + 1];
    if (!Number.isInteger(g) || !Number.isInteger(day) || g <= last || g >= k || day < 0 || day > MAX_DAY) return { error: 'broken' };
    d[g] = dayToIso(day); last = g;
  }
  const card = checkCard({ n: a[0], name: a[1], t: a[2], d });
  return card ? { card } : { error: 'broken' };
}
const sameCard = (a, b) => { const x = encode(a); return x !== null && x === encode(b); };

// ---------- words on the card ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Japanese is set as the Japanese counter sets it (its /kit.js and /year.js): the device's own Gothic and Mincho,
// in weights 400 and 600. Digits that stand alone and the address stay in Fraunces and Inter.
const JA_SANS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Meiryo, sans-serif';
const JA_SERIF = '"Hiragino Mincho ProN", "Yu Mincho", "YuMincho", "Noto Serif JP", serif';
const EN = {
  lang: 'en', limit: 28,
  brand: 'DRIFTLOG', title: `Travel Bingo ${YEAR}`, free: 'FREE', stampTop: 'DONE', url: 'counter.getdriftlog.com/bingo',
  lines: k => k === 1 ? '1 line' : `${k} lines`,
  stampDate: iso => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1].toUpperCase()}`,            // on the stamp: 14 MAR
  longDate: iso => `${+iso.slice(8)} ${MONTHS_LONG[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`,     // read out: 14 March 2027
  type: {
    brand: '600 24px Inter, sans-serif', title: [600, 76, 'Fraunces, Georgia, serif'], sub: [500, 30, 'Inter, sans-serif'],
    cell: px => `500 ${px}px Inter, sans-serif`, free: '500 19px Inter, sans-serif',
    stampTop: px => `600 ${px}px Inter, sans-serif`,
  },
};
const JA = {
  lang: 'ja', limit: 24,
  brand: 'ずぼ旅', title: `旅ビンゴ ${YEAR}`, free: 'フリー', stampTop: '済', yearFirst: true, url: 'ja-counter.getdriftlog.com/bingo',
  lines: k => `${k}ライン`,
  stampDate: iso => `${+iso.slice(5, 7)}.${+iso.slice(8)}`,                                       // 3.14
  longDate: iso => `${+iso.slice(0, 4)}年${+iso.slice(5, 7)}月${+iso.slice(8)}日`,
  type: {
    brand: `600 26px ${JA_SANS}`, title: [600, 72, `Fraunces, ${JA_SERIF}`], sub: [600, 30, JA_SANS],
    cell: px => `600 ${px}px ${JA_SANS}`, free: `600 20px ${JA_SANS}`,
    stampTop: px => `600 ${Math.round(px * 1.25)}px ${JA_SERIF}`,
  },
};
const WORDS = { en: EN, ja: JA };

// ---------- ideas ----------
// What the page offers for an empty square. Every one fits its language's limit (the tests check). The order means
// nothing: the page shuffles it.
const POOLS = {
  en: [
    "A country I've never been to", 'A national park', 'Sleep on a train', 'Swim in the sea', 'A solo trip', 'A city by bike',
    'Sunrise from a summit', 'A local market', 'A ferry ride', 'A place from a book', 'A new city', 'An island',
    'A capital city', 'A night in a tent', 'A hot spring', 'A swim in a lake', 'A hike over 10 km', 'A day with no plan',
    'A museum I keep putting off', 'A trip with no flights', 'Cross a border on foot', 'A small town', 'Where my family comes from',
    'A waterfall', 'A desert', 'A beach in winter', 'Snow', 'A road trip', 'A weekend away', 'Visit a friend far away',
    'A festival', "A dish I can't pronounce", 'Street food', 'A cooking class', 'Order in another language',
    'A sunset over water', 'Stars far from city lights', 'A lighthouse', 'A castle', 'A temple or a cathedral',
    'A World Heritage Site', 'A local brewery', 'Coffee in a new city', 'Tourist in my own town', 'A trip with a parent',
    'A trip with an old friend', 'A cabin in the woods', 'A mountain hut', 'A kayak or a canoe', 'A cable car', 'A tram ride',
    'A scenic train line', 'An old town on foot', 'A botanical garden', 'A boat on a river', 'A volcano', 'A cave', 'A glacier',
    'A forest walk', 'A coastal path', 'Send a postcard home', 'A day offline', 'Read a book on a beach', 'A new continent',
    'Go back to a place I love', 'A day trip by train', 'A walk from my front door', 'An animal in the wild',
    'A concert in another city', 'An art gallery', 'A swim before breakfast', 'A window seat', 'The northern lights',
    'A neighbouring country', 'A mountain pass', 'A vineyard', 'A night by a lake', 'The end of a train line',
    'A bus to the last stop', 'A harbour at dawn', 'A long lunch somewhere new', 'A bridge on foot',
  ],
  ja: [
    'はじめての県', '温泉に泊まる', '夜行列車に乗る', 'ひとり旅', '島へ行く', '海外へ行く', '朝日を見る', 'ご当地ラーメン', '城をひとつ',
    'フェリーに乗る', '日帰りで隣の県', '国立公園を歩く', '海で泳ぐ', '山に登る', '山頂でご来光', '朝市へ行く', '道の駅に寄る',
    '駅弁を食べる', '新幹線に乗る', 'ローカル線の旅', '各駅停車の旅', '世界遺産をひとつ', '御朱印をもらう', 'お祭りに行く', '花火大会',
    '桜の名所', '紅葉を見に行く', '雪景色を見る', '星空を見る', '夕日を見る', '滝を見に行く', '湖のほとりを歩く', 'キャンプで一泊',
    '車中泊', '自転車で一日走る', '路面電車に乗る', 'ロープウェイに乗る', '灯台へ行く', '岬の先まで行く', '離島に泊まる', '旅館に泊まる',
    '古い町並みを歩く', '商店街を歩く', '美術館へ行く', '水族館へ行く', '聖地巡礼', '本に出てきた場所', '映画のロケ地',
    '友だちに会いに行く', '親と旅行する', 'はじめての国', '飛行機に乗る', '窓側の席に座る', '地酒を飲む', '名物を食べる',
    '海鮮丼を食べる', '郷土料理を食べる', '喫茶店でひと休み', 'サウナに入る', '銭湯に入る', '秘湯へ行く', '足湯につかる',
    '露天風呂に入る', '日本海を見る', '富士山を見る', '北海道へ行く', '沖縄へ行く', '四国へ渡る', '県境を歩いて越える',
    '行き先を決めない旅', '一泊二日の旅', '冬の海を見る', 'スキーかスノボ', '川下り', 'カヤックに乗る', '釣りをする', '棚田を見る',
    '絵はがきを出す', '始発で出かける', '終点まで乗る', '知らない駅で降りる', '無人駅で降りる', '観光列車に乗る', '展望台にのぼる',
    '天守閣にのぼる', '10km歩く', '連休に遠出する',
  ],
};
// The 47 prefectures in the order of their JIS X 0401 codes, north to south, and the regions schoolbooks group
// them in ([label, first, last], counted from 1), as /ja/pref.js on the English counter has them.
const PREFECTURES = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県',
  '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
const PREF_REGIONS = [['北海道・東北', 1, 7], ['関東', 8, 14], ['中部', 15, 23], ['近畿', 24, 30], ['中国', 31, 35], ['四国', 36, 39], ['九州・沖縄', 40, 47]];
function shuffle(list, rnd = Math.random){
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// k ideas at random that are not on the card yet. taken: a Set of the texts already in squares.
const pickIdeas = (pool, taken, k, rnd) => shuffle(pool.filter(x => !taken.has(x)), rnd).slice(0, k);

// ---------- fitting a text into a square ----------
// Where a line may end. Words in Latin script break at their spaces. Japanese has none, so it is cut into words
// (Intl.Segmenter, or character by character without it) and a line may not start with a particle, the ending of
// a word, a small kana or a closing mark, nor end with an opening one; a run of kanji or of katakana stays whole.
const HAS_CJK = /[\u3005\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uFF00-\uFFEF]/;
const NO_START = /^[、。，．・：；？！）」』】〕｝〉》ー～…‥々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ゛゜,.!?:;)\]}%]/;
const NO_END = /[（「『【〔｛〈《(\[{]$/;
const TAILS = new Set(('を に へ で の が は と も や か から まで より って など ね よ な て た だ です ます する した して たい ない ば ので のに けど ' +
  'だけ しか こそ さ わ ぞ ず ん る く い う れる られる きた くる いる ある みる いく おく').split(' '));
function canBreak(prev, next){
  if (NO_START.test(next) || NO_END.test(prev) || TAILS.has(next)) return false;
  if (/[\u3400-\u4DBF\u4E00-\u9FFF\u3005]$/.test(prev) && /^[\u3041-\u3096\u3400-\u4DBF\u4E00-\u9FFF]/.test(next)) return false;     // 泊|まる, 駅|で, 夜行|列車
  if (/[\u30A1-\u30FA\u30FC]$/.test(prev) && /^[\u30A1-\u30FA\u30FC]/.test(next)) return false;           // ロープ|ウェイ
  if (/[A-Za-z0-9]$/.test(prev) && /^[A-Za-z0-9]/.test(next)) return false;
  if (!WSEG && /[\u3041-\u3096]$/.test(prev) && /^[\u3041-\u3096]/.test(next)) return false;           // no word list: a run of hiragana stays whole too
  return true;
}
// The text as pieces a line is built from: { s, sp: a space goes before it unless it starts a line, brk: a line
// may start here }. loose: every character may start a line (for a word too long to fit any other way).
function partsOf(text, loose){
  const parts = [];
  for (const word of text.split(' ')){
    if (!word) continue;
    const segs = loose ? graphemes(word) : HAS_CJK.test(word) ? (WSEG ? Array.from(WSEG.segment(word), x => x.segment) : graphemes(word)) : [word];
    segs.forEach((s, i) => parts.push({ s, sp: i === 0 && parts.length > 0, brk: i === 0 ? parts.length > 0 : loose || canBreak(segs[i - 1], s) }));
  }
  return parts;
}
// The best way to set the pieces in exactly k lines: the one whose longest line is shortest, so the lines come out
// even; of two as even, the one that breaks later (冬の海を / 見る, not 冬の / 海を見る). strict: no line of a
// single character.
// Returns { lines, worst: the longest line's width in em }, or null if there is no way.
function splitLines(parts, w, sp, k, strict){
  const n = parts.length, cuts = [];
  let best = null, bestCost = Infinity, bestWorst = 0;
  const span = (a, b) => { let x = 0; for (let i = a; i < b; i++) x += w[i] + (i > a && parts[i].sp ? sp : 0); return x; };
  const lone = (a, b) => b - a === 1 && graphemes(parts[a].s).length === 1;
  (function go(start, left, worst, squares){
    if (left === 1){
      if (strict && k > 1 && lone(start, n)) return;
      const x = span(start, n), cost = Math.max(worst, x) * 1e6 + squares + x * x;
      if (cost <= bestCost + 1e-9){ bestCost = cost; bestWorst = Math.max(worst, x); best = cuts.concat(n); }
      return;
    }
    for (let end = start + 1; end <= n - (left - 1); end++){
      if (!parts[end].brk || (strict && lone(start, end))) continue;
      const x = span(start, end);
      cuts.push(end); go(end, left - 1, Math.max(worst, x), squares + x * x); cuts.pop();
    }
  })(0, k, 0, 0);
  if (!best) return null;
  const lines = [];
  let a = 0;
  for (const b of best){
    let s = '';
    for (let i = a; i < b; i++) s += (i > a && parts[i].sp ? ' ' : '') + parts[i].s;
    lines.push(s); a = b;
  }
  return { lines, worst: bestWorst };
}
const LINE_H = 1.25, FEWER = 0.9;
// Sets the text in the box: on one, two or up to box.maxLines lines, each in the largest type that fits (from
// box.maxPx down to box.minPx), and of those the largest, except that a line fewer is worth a tenth of the size:
// two lines at 42px are kept over three at 46px. measure(s) is the width of s in em. A text that cannot be set
// that way (one very long word) is broken anywhere and may go smaller. Returns { px, lines, loose }.
function fitText(measure, text, box){
  const maxW = box.w * 0.98;
  for (const loose of [false, true]){
    const parts = partsOf(text, loose), w = parts.map(p => measure(p.s)), sp = measure(' ');
    if (!parts.length) return { px: box.maxPx, lines: [], loose };
    let best = null;
    for (let k = 1; k <= box.maxLines && k <= parts.length; k++){
      const split = splitLines(parts, w, sp, k, !loose);
      if (!split) continue;
      const px = Math.min(box.maxPx, Math.floor(box.h / (k * LINE_H)), Math.floor(maxW / split.worst));
      if (px < (loose ? 8 : box.minPx)) continue;
      const score = px * Math.pow(FEWER, k - 1);
      if (!best || score > best.score) best = { px, lines: split.lines, score };
    }
    if (best) return { px: best.px, lines: best.lines, loose };
  }
  return { px: 8, lines: [text], loose: true };
}

// ---------- the card: 1080 × 1350 (4:5) ----------
const CARD = { W: 1080, H: 1350 };
const COLORS = { paper: '#FAF6EF', edge: '#E6D8C6', ink: '#322014', muted: '#7A6555', accent: '#D6692E', url: '#8F7765',
  cell: '#FFFDFB', done: '#FFF1E6', line: '#FBE2D0' };
// Where the squares are, in the card's own pixels: cells[c] = { x, y, s }. The page lays its buttons over them.
function layout(n){
  const side = 958, x0 = (CARD.W - side) / 2, y0 = 276, gap = n === 3 ? 14 : 12, s = (side - gap * (n - 1)) / n;
  const cells = [];
  for (let c = 0; c < n * n; c++) cells.push({ x: x0 + (c % n) * (s + gap), y: y0 + Math.floor(c / n) * (s + gap), s });
  return { x0, y0, side, gap, s, cells, pad: n === 3 ? 22 : 13, radius: n === 3 ? 22 : 15 };
}
// The room a text has in a square, and the sizes of type it may be set in.
function textBox(n){
  const L = layout(n);
  return { w: L.s - L.pad * 2, h: L.s - L.pad * 2, maxPx: n === 3 ? 46 : 30, minPx: n === 3 ? 26 : 17, maxLines: 3 };
}
function roundRect(c, x, y, w, h, r){
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const spaced = (c, px) => { if ('letterSpacing' in c) c.letterSpacing = px; };
const fit = (c, str, weight, px, family, maxW) => { do { c.font = `${weight} ${px}px ${family}`; } while (c.measureText(str).width > maxW && --px > 12); };
// How a text was fitted is kept, so typing in one square does not measure the others again. The page empties
// this once its fonts have loaded: until then the widths are those of the fallback font.
let fitCache = new Map();
const resetFit = () => { fitCache = new Map(); };
function fitFor(c, text, box, font){
  const key = font(100) + '\n' + box.w + '\n' + box.h + '\n' + box.maxPx + '\n' + text;
  let f = fitCache.get(key);
  if (!f){
    c.font = font(100);
    f = fitText(s => c.measureText(s).width / 100, text, box);
    if (fitCache.size > 500) resetFit();
    fitCache.set(key, f);
  }
  return f;
}
// A date stamp set around the square's text, a little crooked, like a postmark: an arc on each side, the word
// for done above the text, the day and the year below it. The text itself stays as it is, so a stamped square can
// still be read. s is the side of the square; g picks the tilt, so a square's stamp sits the same way every time
// the card is drawn. STAMP_ROOM is the share of a square's height its text keeps once it is stamped.
const TILT = [-9, 6, -4, 11, -12, 4, 8, -6, 3, -10, 7, -3];
const STAMP_ROOM = 0.56;
function drawStamp(c, cx, cy, s, iso, T, g){
  const r = s * 0.46, px = Math.max(14, Math.round(s * 0.085)), open = Math.PI / 4;
  c.save();
  c.translate(cx, cy); c.rotate(TILT[(g * 7) % TILT.length] * Math.PI / 180);
  c.strokeStyle = COLORS.accent; c.fillStyle = COLORS.accent; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.globalAlpha = 0.6; c.lineCap = 'round'; c.lineWidth = Math.max(3, Math.round(s * 0.025)) + 0.5;
  c.beginPath(); c.arc(0, 0, r, -open, open); c.stroke();
  c.beginPath(); c.arc(0, 0, r, Math.PI - open, Math.PI + open); c.stroke();
  c.globalAlpha = 1;
  c.font = T.type.stampTop(px); spaced(c, Math.round(px * 0.12) + 'px');
  c.fillText(T.stampTop, 0, Math.round(-s * 0.3)); spaced(c, '0px');
  // the day and the year, side by side: "14 MAR 2027", or the year first where T.yearFirst says so: "2027.3.14"
  const date = T.stampDate(iso), year = iso.slice(0, 4), y = Math.round(s * 0.385);
  const bits = T.yearFirst ? [[year, 500], ['.', 500], [date, 600]] : [[date, 600], [year, 500]], gap = T.yearFirst ? 0 : px * 0.4;
  const font = w => `${w} ${px}px Inter, sans-serif`;
  const widths = bits.map(([str, w]) => { c.font = font(w); return c.measureText(str).width; });
  let x = -(widths.reduce((a, b) => a + b, 0) + gap * (bits.length - 1)) / 2;
  bits.forEach(([str, w], i) => { c.font = font(w); c.fillText(str, x + widths[i] / 2, y); x += widths[i] + gap; });
  c.restore();
}
// Draws the whole card into canvas (1080 × 1350). The card need not be finished: an empty square is drawn empty,
// and a stamp on an empty square is not drawn or counted. Returns what it drew, for the page and the tests:
// { title, sub, total, filled, done, lines, lineCells, squares: [{ text, iso, px, lines }] }.
function drawCard(canvas, card, lang){
  const T = WORDS[lang] || EN, F = T.type, { W, H } = CARD, c = canvas.getContext('2d');
  const n = SIZES.includes(card.n) ? card.n : 3, k = goals(n), L = layout(n), box = textBox(n);
  const texts = [], isos = [];
  for (let g = 0; g < k; g++){
    const t = typeof card.t[g] === 'string' ? card.t[g] : '';
    texts.push(t); isos.push(t && isoToDay(card.d[g]) !== null ? card.d[g] : null);
  }
  const lines = doneLines(n, isos), hot = new Set([].concat(...lines));
  const name = typeof card.name === 'string' ? card.name : '';
  const out = { title: T.title, sub: [name, lines.length ? T.lines(lines.length) : ''].filter(Boolean).join(' · '), total: k,
    filled: texts.filter(Boolean).length, done: isos.filter(Boolean).length, lines: lines.length, lineCells: lines, squares: [] };

  c.save();
  c.globalAlpha = 1;
  c.fillStyle = COLORS.paper; c.fillRect(0, 0, W, H);
  c.strokeStyle = COLORS.edge; c.lineWidth = 2; roundRect(c, 30, 30, W - 60, H - 60, 28); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = COLORS.accent; c.font = F.brand; spaced(c, '6px');
  c.fillText(T.brand, W / 2, 104); spaced(c, '0px');
  c.fillStyle = COLORS.ink; fit(c, T.title, ...F.title, 900);
  c.fillText(T.title, W / 2, 190);
  if (out.sub){ c.fillStyle = COLORS.muted; fit(c, out.sub, ...F.sub, 900); c.fillText(out.sub, W / 2, 244); }

  // the squares: plain, stamped, or stamped and part of a complete line
  L.cells.forEach((r, ci) => {
    const g = goalOf(n, ci);
    roundRect(c, r.x, r.y, r.s, r.s, L.radius);
    if (g < 0){ c.fillStyle = COLORS.accent; c.fill(); return; }
    const inLine = !!isos[g] && hot.has(ci);
    c.fillStyle = inLine ? COLORS.line : isos[g] ? COLORS.done : COLORS.cell; c.fill();
    c.strokeStyle = inLine ? COLORS.accent : COLORS.edge; c.lineWidth = inLine ? 4 : 2; c.stroke();
  });
  // a complete line is joined up: a short bar across each gap between its squares
  c.strokeStyle = COLORS.accent; c.lineCap = 'butt'; c.lineWidth = n === 3 ? 16 : 12;
  for (const line of lines){
    for (let i = 0; i + 1 < line.length; i++){
      const a = L.cells[line[i]], b = L.cells[line[i + 1]], h = L.s / 2;
      const ax = a.x + h, ay = a.y + h, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const reach = (dx && dy ? (h - L.radius * 0.2929) * Math.SQRT2 : h) - 2;     // from a centre to its edge, or to its rounded corner
      c.beginPath(); c.moveTo(ax + ux * reach, ay + uy * reach); c.lineTo(ax + ux * (len - reach), ay + uy * (len - reach)); c.stroke();
    }
  }
  // the texts; a stamped square keeps its text in full ink, set a little smaller where it must be to leave
  // room for the stamp's words above and below it
  L.cells.forEach((r, ci) => {
    const g = goalOf(n, ci), cx = r.x + r.s / 2, cy = r.y + r.s / 2;
    if (g < 0){
      c.fillStyle = '#fff'; c.font = '600 58px Fraunces, Georgia, serif'; c.fillText(String(YEAR), cx, cy + 10);
      c.font = F.free; spaced(c, '3px'); c.fillText(T.free, cx, cy + 46); spaced(c, '0px');
      return;
    }
    const text = texts[g];
    if (!text){ out.squares.push({ text: '', iso: null, px: 0, lines: [] }); return; }
    const f = fitFor(c, text, isos[g] ? Object.assign({}, box, { w: Math.round(box.w * 0.92), h: Math.round(box.h * STAMP_ROOM) }) : box, F.cell), lh = f.px * LINE_H, top = cy - f.lines.length * lh / 2;
    c.fillStyle = COLORS.ink; c.font = F.cell(f.px);
    f.lines.forEach((s, i) => c.fillText(s, cx, Math.round(top + i * lh + lh / 2 + f.px * 0.36)));
    out.squares.push({ text, iso: isos[g], px: f.px, lines: f.lines });
  });
  // the stamps
  L.cells.forEach((r, ci) => {
    const g = goalOf(n, ci);
    if (g >= 0 && isos[g]) drawStamp(c, r.x + r.s / 2, r.y + r.s / 2, r.s, isos[g], T, g);
  });
  c.textAlign = 'center';
  c.fillStyle = COLORS.url; c.font = '500 26px Inter, sans-serif';
  c.fillText(T.url, W / 2, 1292);
  c.restore();
  return out;
}

root.DriftlogBingo = {
  YEAR, SIZES, MAX_UNITS, NAME_UNITS, MAX_FRAGMENT, MAX_DAY, VERSION, WORDS, POOLS, PREFECTURES, PREF_REGIONS, CARD, COLORS, LINE_H,
  freeCell, goals, cellOf, goalOf, graphemes, width, clean, clip, lineSets, doneLines, isoToDay, dayToIso, todayIso,
  checkCard, encode, readLink, sameCard, shuffle, pickIdeas, canBreak, partsOf, splitLines, fitText, layout, textBox, resetFit, drawStamp, drawCard,
};
})(typeof window !== 'undefined' ? window : globalThis);
