# Driftlog Counter

**How many countries have you been to?** A single static web page that reads the location stored in your photos, a Google Takeout folder or a Google Maps Timeline export, and counts the countries on a world map — entirely in your browser. Nothing is uploaded.

Live: **https://counter.getdriftlog.com** · Japanese: https://ja-counter.getdriftlog.com · Traditional Chinese (繁體中文): https://counter.getdriftlog.com/zh-hant/

How it works, and what went wrong on the way: [Singapore does not exist at 1:110m](https://getdriftlog.com/notes/counting-countries-in-the-browser/).

- No dependencies, no build step, no framework. One HTML file, three scripts (`kit.js`: the country list, result links, map drawing, sharing, the country picker and the passport page's drawing; `video.js`: the 9:16 video and the MP4 file it is saved in; `us/states.js`: the US states under a result) and two border files: the countries (890 KB) and the US states (`us/us.json`, 407 KB).
- No analytics, no cookies, no third-party requests (the fonts are self-hosted). The only requests are for the page and its scripts, its fonts, the two border files, the site icon and a short demo video of the app (opened from a result link, the page fetches the demo only once it is scrolled into view, so the shared map loads first). Every visitor's page asks for both border files, whatever is in their files, so the requests say nothing about where anyone has been. They are fetched as soon as the page is idle, so once they have loaded you can switch off the network and it keeps working.
- Works in iPhone Safari: the iOS photo picker passes the location along while it shows “Location Is Included”.

## What it reads

| Input | How |
|---|---|
| JPEG | EXIF in the APP1 segment. Reads the first 128 KB (1 MB if the segment is further in). |
| HEIC / HEIF / AVIF | Reads the first 512 KB to walk the ISO-BMFF boxes to `meta`, finds the `Exif` item in `iinf`, resolves its extent in `iloc`, then reads that extent. The image itself is never decoded. |
| TIFF-based RAW (DNG, NEF, ARW, CR2, ORF, RW2…) | The TIFF IFDs directly, including the Olympus and Panasonic header variants. |
| MOV / MP4 / M4V | The ISO 6709 location string (`+35.6812+139.7671/`) in the first or last megabyte. |
| Google Takeout (Google Photos) | The `geoData` / `geoDataExif` in the JSON next to each photo. A sidecar is skipped when a file with the same name already put the same country on the map. |
| Google Maps Timeline | Android `Timeline.json` (`"48.8584°, 2.2945°"`), iPhone `location-history.json` (`geo:48.8584,2.2945`), and the older `Records.json` (`latitudeE7`) and Semantic Location History. Read in 8 MB slices, carrying over from the end of the last coordinate read, so files of hundreds of megabytes are fine. |

Folders can be dropped whole; the page walks them with `webkitGetAsEntry`.

## How a coordinate becomes a country

- **Borders:** Natural Earth admin-0 at 1:50m, with about thirty small countries taken from 1:10m (Singapore, Malta, Hong Kong, the Caribbean and Pacific island states…), because at 1:110m — the usual choice for web maps — Singapore, Hong Kong, Monaco and Vatican City simply do not exist. Natural Earth draws Vatican City about a kilometre west of where it is, so it is hand-traced.
- **Lookup:** point-in-polygon (even–odd ray casting), features sorted smallest first so an enclave wins over the country around it, with a bounding-box test per feature and per polygon, and results cached per ~500 m cell.
- **Coastlines:** photos from a beach, a pier or a ferry often land just outside a simplified coastline. A point that is in no country snaps to the nearest coast within 0.12° (about 13 km); anything further out is reported, not counted.
- **The antimeridian:** rings that cross ±180° (Fiji, Russia, Kiribati) are split at build time, so neither the lookup nor the map draws a band across the world.
- **What counts:** the headline counts the 193 UN member states plus Taiwan. Other places (Vatican City, Kosovo, and territories such as Hong Kong, Puerto Rico or Greenland) are listed and filled in on the map, not counted. A few small outlying areas follow their parent in the border data (Christmas Island and the Cocos Islands with Australia, the UK Sovereign Base Areas with Cyprus).
- **The map:** France's outline includes French Guiana and Réunion, so only parts within 1,500 km of an actual hit are painted — a trip to Paris does not paint South America.

## The other pages

The same site has a few more pages, built on the same scripts and readers. Like the counter, they read files in the browser and upload nothing.

| Page | What it does | Files |
|---|---|---|
| `/us/` | Counts the 50 US states, with a map of the United States, the states' first years and a result link (`/us/#s=1.<list>`). Washington, D.C. is drawn and named but not counted. | `us/index.html`, `us/states.js`, `us/us.json` |
| `/2026/` | **Your 2026 in travel**: a 9:16 card of one year's countries, month by month, with the ones new that year marked. | `2026/index.html`, `year.js`, `scan.js` |
| `/us/2026/` | The same card for US states. | `us/2026/index.html` |
| `/ja/`, `/ja/2026/` | In Japanese: Japan's 47 prefectures, and the year card for trips at home. | `ja/index.html`, `ja/pref.js`, `ja/jp.json` |
| `/zh-hant/`, `/zh-hant/2026/` | The counter and the year card in Traditional Chinese, for Taiwan and Hong Kong. The same 194 countries, link format and readers, with its own `kit.js` (country names and search words in Chinese). The year card leaves out places in Taiwan. | `zh-hant/index.html`, `zh-hant/kit.js`, `zh-hant/2026/index.html` |
| `/travel-history/` | The list of trips abroad that citizenship and residence forms ask for (date left, date returned, countries, days), built from photo dates and locations or a Timeline export, laid out in the columns of the form you pick. Every row can be corrected by hand. Not legal advice. | `travel-history/index.html`, `travel-history.js`, `travel-history/forms.js` |
| `/rank/` | Where a number of countries ranks among adults in 24 countries, from Pew Research Center's spring 2023 survey. | `rank/index.html` |
| `/embed/` | Turns a counter link into an `<iframe>` with the map, for a blog or a Notion page. The list stays after the `#`. | `embed/index.html` |
| `/stamp-game/` | **Stamp of the Day**: guess the country from its passport stamp in six tries; each wrong guess shows the distance and the direction. | `stamp-game/index.html`, `stamp-game/game.js` |
| `/bingo/` | **Travel Bingo 2027**: a 3×3 or 5×5 card of travel goals to stamp off, kept in the browser and in the link you share. | `bingo/index.html`, `bingo/bingo.js` |
| `/schengen/` | A Schengen 90/180-day calculator: stays typed in or offered from the dates of photos taken in Schengen countries. The list stays in the browser's `localStorage`. Not legal advice. | `schengen/index.html`, `schengen.js` |

- `scan.js` is the counter's readers (JPEG, HEIC, RAW, video, Takeout sidecars, Timeline) with the month and the day kept as well as the year; `tests/pages/year.mjs` checks that it finds what the counter's own page finds.
- **US state lines:** the US Census Bureau's 1:500,000 cartographic boundary file (2024), simplified to about 65 m along the lines between states and the borders with Canada and Mexico and about 2 km along the rest of the coast. On the counter, a point inside a state's outline is counted in the United States whatever the 1:50m country borders say (downtown El Paso, the American side of Niagara Falls).
- **Prefectures:** GSI's Global Map Japan (地球地図日本), every island kept.
- `us/us.json` and `ja/jp.json` are generated files; the scripts that build them are not in this repository yet.
- Two guide pages are served from the same site: `/google-timeline-alternative/` (how to export a Google Maps Timeline) and `/tools/timeline-json-reader/`, an older, separate Timeline reader. The reader uses d3, topojson-client and the 1:110m world-atlas file, served from `tools/timeline-json-reader/vendor/`.

## Run it

```sh
python3 -m http.server 8000      # then open http://localhost:8000
node tests/run.mjs               # runs the page's own script against tests/fixtures (Node 20+)
node tests/share.mjs             # result links, the country table and comparing two lists
node tests/passport.mjs          # the passport page: stamps, grid, captions, links and the page's own script
node tests/video.mjs             # the video: timing, drawing, the MP4 writer (checked with ffmpeg when installed), routes
node tests/pages/year.mjs        # /2026/: scan.js against the counter's readers, months, the card, the page
node tests/pages/year-card.mjs   # the English year card, every canvas call compared with tests/pages/golden/
node tests/pages/states.mjs      # US states: the border file, 170 landmarks, /us/, /us/2026/, the line under a result
node tests/pages/year-pref.mjs   # /ja/2026/ against /ja/
node tests/pages/schengen.mjs    # the 90/180 count, under four time zones
```

The test also generates an old-style `Records.json` (with `timestampMs`) and 65 Timeline files just over one 8 MB slice, so a coordinate straddles the slice boundary at every possible offset.

The fixtures in `tests/fixtures` are tiny synthetic files with the coordinates of public landmarks, one per format and edge case: HEIC, a video, a Takeout sidecar, all three Timeline formats, a photo just offshore, one in the mid-Atlantic, Vatican City inside Rome, Hong Kong, Singapore.

## Rebuild the border file

```sh
tools/fetch-data.sh                 # world-atlas 50m + 10m, ISO codes
python3 tools/build_countries.py    # writes countries50.json (byte-identical to the committed one)
```

## Result links and comparing

A result can be shared as a link that carries the countries, and whoever opens it sees that map and can compare it with their own: pick countries by hand (search, or tap through the regions) or count them from photos.

```
https://counter.getdriftlog.com/c/37/#v=1.hADHYCgAAgBAgEwGSAA…
```

- **What the server sees.** Only the number is in the path (`/c/37/`), so the host, and any link preview, sees that number. The country list is after the `#`, which browsers never send to any server; the page reads it in the browser. Anyone who has the link can read the list, including the app it is sent with.
- **The list.** One bit per country for the 193 UN member states plus Taiwan, in ISO 3166-1 alpha-2 order, six bits per base64url character, trailing zero characters dropped: 33 characters at most. `v=1` is the version; a link with another version, bad characters or bits past the 194th country, or a `#` longer than 512 characters, is ignored and the plain counter opens. An optional `&y=` carries a first-visit year per country (one character each, 1976–2038); the share buttons do not add it. Unknown `key=value` parts are ignored.
- **The `/c/<N>/` pages** (N = 0–194) exist only for link previews, which fetch the page without the `#` and run no scripts: each has its own Open Graph tags and image (`/c/og/<N>.png`) and forwards to the counter with the `#`. They are `noindex` with a canonical to the top page and are not in the sitemap. They are generated, not committed: `python3 tools/build_share_pages.py .` (Pillow; uses `fonts/` and `countries50.json`).
- **The images** (the result and the comparison) say where the list came from: “photos” only when it was counted from photos. A Timeline count says “location history”, also once it has been edited by hand, and a pick says “picked by hand”.
- **The order is fixed.** Links already shared depend on the order of the table in `kit.js` (and `zh-hant/kit.js`, which has the same order) (generated from `countries50.json` by `tools/build_kit_table.py`), so it never changes within version 1. `tests/share.mjs` pins it.

## The passport page

`/passport/` makes a 9:16 image (1080 × 1920) with a passport-style stamp for each country, for a story or a camera roll.

- **The way in** is the same country picker (search, or tap through the regions). From the counter, **Make my passport page** under a result opens it with the list after the `#`: `/passport/#v=1.<mask>&y=<years>&s=<where it came from>`. It opens in the same tab, so none of that reaches a server; the page then keeps only `v=` in the address bar and holds the years and the source in this tab's `sessionStorage` for a reload.
- **The order** is the first year each country turns up in the photos or Timeline file; within a year, and without one, by region (Europe, Asia, North America, South America, Africa, Oceania), then by name. Picked by hand, there are no years.
- **The caption** says "counted from my photos" (or location history) only when the list was counted that way. A list picked by hand says only `194 = 193 UN members + Taiwan`.
- **The stamps** are four 7 × 7 sheets (`stamps/sheet-<k>.webp`, 240 px per stamp, about 520 KB in all) in the order of the table in `kit.js`. The page fetches all four once someone starts picking or arrives with a list, whichever countries they pick, so the requests say nothing about the list. They are drawn onto the one canvas the page has; the tilt of each stamp is the one the app gives it. For now Israel, North Korea and Armenia have plain stamps (the same frame, ink colour and name, with no drawing) while their drawings are being reviewed; `stamps/index.json` marks them `"plain": true`.
- **Saving:** the share sheet with the PNG where the browser has one, otherwise a download.
- `tools/build_passport_og.py` draws `passport/og.png` from the sheets and the site's fonts.

## The video

**Save video**, under a result (yours, or your own list when you compare with someone's), and on the passport page, makes a 9:16 clip for Reels, TikTok or Stories: the world map filling in country by country while the count goes from 0 to N, then the page's address, large, for the last two seconds.

- **1080 × 1920, 30 fps, 6–15 seconds** (longer with more countries), no sound. The order is the first year each country turns up in your files, otherwise region by region; the years only set the order and are never shown.
- **Made on the device.** Where the browser has WebCodecs with an H.264 encoder, each frame is drawn on a canvas and encoded faster than real time, and `video.js` writes the MP4 itself (ftyp, moov, mdat, one video track; no library, about 100 lines). Otherwise MediaRecorder records the canvas as it animates, as MP4 where the browser can and WebM where it can't. With neither, you get the last frame as a 9:16 PNG. An encoder that stops without an error (no frame back for 5 s of waiting, or a flush that does not finish in 10 s) counts as failed, and the next of these is tried. The panel says which one it used. WebCodecs needs a secure context (https, or localhost when testing).
- **Where the text goes:** the map sits above the column of buttons TikTok and Instagram put down the right-hand side, and every line of text stays between y 260 and 1480 and within x 140–940, clear of their top tabs and bottom captions.
- **The caption** follows the result image: "counted from my own photos" (or location history) only when the list was counted that way; a list picked by hand says "picked by hand". The last frame says `194 = 193 UN members + Taiwan`.
- **Saving:** the share sheet with the video file where the browser has one (on an iPhone, that is where "Save Video" is), otherwise a download.

## Limits

- Borders are accurate to roughly a kilometre; a photo taken right on a border can land on the wrong side.
- Photos taken in the air or at a connecting airport can add a country you only passed through.
- EXIF dates carry no time zone, so the page only reports years.
- Android browsers remove the location from photos picked in the browser, so on Android only Timeline exports work.

## Who made this

Akira Takashima ([Shiori Studio](https://getdriftlog.com)), a solo developer in Calgary. I make **Driftlog**, an app for iPhone and Android that keeps this map up to date on its own, and the page links to it. The page itself is free and will stay that way. Bugs and odd countries: open an issue, or email shiori.sutudio@gmail.com.

## License

- Code (the HTML pages, `kit.js`, `zh-hant/kit.js`, `video.js`, `scan.js`, `year.js`, `schengen.js`, `travel-history.js`, `travel-history/forms.js`, `stamp-game/game.js`, `bingo/bingo.js`, `us/states.js`, `ja/pref.js`, `tools/` except `tools/timeline-json-reader/vendor/`, `tests/`): MIT, see [LICENSE](LICENSE).
- `countries50.json`: derived from [Natural Earth](https://www.naturalearthdata.com/) (public domain) via [world-atlas](https://github.com/topojson/world-atlas) (ISC), with ISO codes from [i18n-iso-countries](https://github.com/michaelwittig/node-i18n-iso-countries) (MIT). Their notices are in [NOTICE](NOTICE).
- `us/us.json`: derived from the [US Census Bureau's cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) (public domain).
- `ja/jp.json`: 地球地図日本（国土地理院）を加工して作成 — derived from GSI's [Global Map Japan](https://www.gsi.go.jp/kankyochiri/gm_jpn.html). See [NOTICE](NOTICE).
- Fonts: [Inter](https://github.com/rsms/inter) and [Fraunces](https://github.com/undercasetype/Fraunces), SIL Open Font License 1.1 (`fonts/OFL-*.txt`).
- `app-demo.mp4`, `app-demo-poster.jpg`, `ja/jp-demo.mp4`, `ja/jp-demo-poster.jpg`, `img/` and `favicon.ico` show the Driftlog app or its icon, and the link-preview images (`og.png`, `og-ja.png`, `us/og.png`, `2026/og.png`, `us/2026/og.png`, `ja/2026/og.png`, `zh-hant/og.png`, `zh-hant/2026/og.png`) are the site's own; none of these is covered by the MIT license.
- `stamps/` and `passport/og.png`: the Driftlog app's stamp drawings, not covered by the MIT license. They are the stamps of the [194-stamp poster](https://getdriftlog.com/stamps/) (apart from the three plain ones above), which is free to use and to republish, credit optional.
