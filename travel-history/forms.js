// Driftlog Counter: what each application form asks for, for /travel-history/. Plain data and a few small functions.
// Every rule here was read in the official form, its instructions or the official guidance linked beside it, on
// 19 December 2026. The page never says "you qualify": it puts the person's own numbers next to the rule and sends
// them to the official source, because only the authority's own count decides.
//
//  label   the name in the menu
//  home    the country that counts as home (null: the person chooses)
//  years   the period the form looks back over
//  mode    how the form counts the days of a trip: 'between' | 'whole' | 'inclusive' (see /travel-history.js)
//  sameDay true when the form wants trips out and back on the same day listed too
//  cols    the form's own words for the three columns
//  asks    one short paragraph under the set-up (HTML)
//  detail  the entry in "What each form asks for" (HTML)
//  flag    (nights) -> a short warning for one trip, or ''. nights = date returned - date left
//  say     (sum, period, mode) -> [{ text | html, bad? }] shown under the totals. sum: summarize() of /travel-history.js
(function (root){
'use strict';
const T = root.DriftlogTravelHistory;
const fmt = n => n.toLocaleString('en-US');
const days = n => `${fmt(n)} ${n === 1 ? 'day' : 'days'}`;
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
// Is the period about n years long? (A person may move the dates by a few days.)
const about = (sum, n) => sum.periodDays != null && Math.abs(sum.periodDays - n * 365.25) < 45;
// Days in the home country in the period, taking every day that is not a whole day away as a day at home.
const present = sum => sum.periodDays == null ? null : sum.periodDays - sum.total;
const WHOLE = 'whole';
const counted = mode => mode === WHOLE ? '' : ' The form counts whole days away only: set “How days are counted” to that to compare.';
const missing = 'A trip that is missing from your list makes these numbers look better than they are.';

const URL = {
  n400: 'https://www.uscis.gov/n-400',
  n400instr: 'https://www.uscis.gov/sites/default/files/document/forms/n-400instr.pdf',
  uscisPresence: 'https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-4',
  uscisResidence: 'https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-3',
  caCalc: 'https://eservices.cic.gc.ca/rescalc/resCalcStartNew.do?&lang=en',
  caHow: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/adult-minor/how/physical-presence.html',
  ca0407: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/cit0407.html',
  caElig: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/canadian-citizenship/become-canadian-citizen/eligibility.html',
  ca5444: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5444.html',
  ca5562: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5562.html',
  ukAN: 'https://www.gov.uk/government/publications/form-an-guidance',
  ukCR: 'https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-continuous-residence',
  auReq: 'https://immi.homeaffairs.gov.au/citizenship/become-a-citizen/permanent-resident',
  auCalc: 'https://immi.homeaffairs.gov.au/help-support/tools/residence-calculator',
  auRecords: 'https://immi.homeaffairs.gov.au/entering-and-leaving-australia/request-movement-records',
  caRecords: 'https://www.cbsa-asfc.gc.ca/agency-agence/reports-rapports/pia-efvp/atip-aiprp/thr-rav-eng.html',
  ukRecords: 'https://www.gov.uk/government/publications/request-copies-of-your-personal-immigration-and-borders-information',
  jpNat: 'https://www.moj.go.jp/MINJI/minji78.html',
  jpRecords: 'https://www.moj.go.jp/isa/publications/privacy/record.html',
  i94: 'https://i94.cbp.dhs.gov/search/history-search',
};

const byKey = {
  general: {
    label: 'Any form: a plain list of trips',
    home: null, years: 5, mode: 'between', sameDay: false,
    cols: ['Left', 'Returned', 'Countries'],
    asks: 'A plain list: the date you left, the date you came back, where you went and how many days. Pick a form above for its own period, column names and way of counting days.',
    detail: null,
    flag: () => '',
    say: () => [],
  },

  'us-n400': {
    label: 'United States: naturalization (Form N-400)',
    home: 'US', years: 5, mode: WHOLE, sameDay: false,
    cols: ['Date you left the United States', 'Date you returned to the United States', 'Countries to which you traveled'],
    asks: `Form N-400 asks for every trip outside the United States in the last 5 years (3 years if you file as the spouse of a US citizen), most recent first, leaving out day trips completed within 24 hours. USCIS counts the day you leave and the day you return as days in the United States. If a trip on your list lasted under 24 hours, take it off. ${a(URL.n400, 'Form N-400 and its instructions')}`,
    detail: `Every trip outside the United States in the last 5 years (3 years for the spouse of a US citizen), except day trips completed within 24 hours: the date you left, the date you returned, the countries. You must have been physically present for at least 30 months (913 days) of the 5 years, or 18 months (548 days) of the 3. The day you leave and the day you return count as days in the United States. A trip of more than 6 months is presumed to break continuous residence unless you show otherwise; a trip of 1 year or more breaks it. Sources: the ${a(URL.n400instr, 'N-400 instructions')}, USCIS Policy Manual on ${a(URL.uscisPresence, 'physical presence')} and ${a(URL.uscisResidence, 'continuous residence')}.`,
    flag: n => n - 1 >= 365 ? '1 year or more outside: this breaks continuous residence' : n - 1 > 180 ? 'More than 6 months outside: USCIS presumes a break in continuous residence unless you show otherwise' : '',
    say: (sum, p, mode) => {
      const out = [], m = present(sum);
      if (m == null) return out;
      const three = about(sum, 3), need = three ? 548 : 913;
      out.push({ html: `By this list you were outside the United States for <b>${days(sum.total)}</b> of the period’s ${fmt(sum.periodDays)}, which leaves <b>${days(m)}</b> in the United States. The physical presence rule asks for at least ${fmt(need)} days in the last ${three ? 3 : 5} years${three ? '' : ' (548 in the last 3 for the spouse of a US citizen)'}. ${missing}${counted(mode)}`, bad: mode === WHOLE && (three || about(sum, 5)) && m < need });
      const long = sum.trips.filter(t => t.nights - 1 > 180).length;
      if (long) out.push({ text: `${long === 1 ? 'One trip is' : fmt(long) + ' trips are'} longer than 6 months. The form asks for evidence of continuous residence for those: read that part of the instructions.`, bad: true });
      return out;
    },
  },

  'ca-citizenship': {
    label: 'Canada: citizenship (physical presence)',
    home: 'CA', years: 5, mode: WHOLE, sameDay: true,
    cols: ['Date left Canada', 'Date returned to Canada', 'Destination'],
    asks: `The citizenship application asks for every absence from Canada in the 5 years before you sign, including trips where you left and came back on the same day or the next day (they count as 0 days, but must be listed). Only full days outside Canada are counted: the day you left and the day you returned are days in Canada. Enter the same dates in the official ${a(URL.caCalc, 'Physical Presence Calculator')}.`,
    detail: `Every absence in the 5 years before the date you sign, same-day and day trips to the United States included: the date left, the date returned, the destination, the reason. You need at least 1,095 days in Canada. Only full days outside count as absent (out on 1 December, back on 31 December: 29 days). Days in Canada as a temporary resident or protected person before you became a permanent resident count as half days, up to 365. Sources: ${a(URL.ca0407, 'CIT 0407, How to Calculate Physical Presence')}, the ${a(URL.caElig, 'eligibility page')} and the ${a(URL.caCalc, 'Physical Presence Calculator')}.`,
    flag: () => '',
    say: (sum, p, mode) => {
      const m = present(sum);
      if (m == null) return [];
      return [{ html: `By this list you were outside Canada for <b>${days(sum.total)}</b> of the period’s ${fmt(sum.periodDays)}, which leaves <b>${days(m)}</b> in Canada. The rule asks for at least 1,095. Days before you became a permanent resident count as half days (up to 365), which this page does not work out: the ${a(URL.caCalc, 'official calculator')} does. ${missing}${counted(mode)}`, bad: mode === WHOLE && about(sum, 5) && m < 1095 }];
    },
  },

  'ca-pr': {
    label: 'Canada: PR card or travel document (IMM 5444)',
    home: 'CA', years: 5, mode: WHOLE, sameDay: false,
    cols: ['From', 'To', 'Your location(s)'],
    asks: `Form IMM 5444 asks for every absence from Canada in the past 5 years (or since you became a permanent resident, if that is less), most recent first. A trip out and back on the same day need not be listed. The day you departed and the day you returned count as days in Canada. ${a(URL.ca5444, 'IMM 5444 and its instructions')}`,
    detail: `Every absence in the past 5 years, or since you became a permanent resident: from, to, where you were, the reason and the number of days. A permanent resident must be in Canada for at least 730 days in every 5 years; on the form, under 1,095 days outside appears to meet that. Same-day trips need not be listed, and the days of departure and return count as days in Canada. Some days abroad count as days in Canada (reasons A, B and C on the form), which this page does not work out. Source: ${a(URL.ca5444, 'IMM 5444 and its instructions')}.`,
    flag: () => '',
    say: (sum, p, mode) => [{ html: `By this list you were outside Canada for <b>${days(sum.total)}</b> in the period. The form says a total under 1,095 days appears to meet the residency obligation (730 days in Canada in 5 years). ${missing}${counted(mode)}`, bad: mode === WHOLE && sum.total >= 1095 }],
  },

  'ca-pr-app': {
    label: 'Canada: travel history for a PR application (IMM 5562)',
    home: null, years: 10, mode: 'between', sameDay: false,
    cols: ['From', 'To', 'Destination'],
    asks: `Form IMM 5562 asks for every trip outside your country of origin or of residence in the last 10 years (or since your 18th birthday, if that is less). There is no day-count rule on it. Choose the country you were living in as home; if you moved, make one list per country. ${a(URL.ca5562, 'IMM 5562')}`,
    detail: `Every trip outside your country of origin or of residence in the last 10 years, or since you turned 18, for the principal applicant, the spouse or partner and each dependent child over 18. No minimum trip length and no day count. Source: ${a(URL.ca5562, 'IMM 5562, Supplementary Information: Your Travels')}.`,
    flag: () => '',
    say: () => [],
  },

  'uk-naturalisation': {
    label: 'United Kingdom: naturalisation (Form AN)',
    home: 'GB', years: 5, mode: WHOLE, sameDay: false,
    cols: ['Date you left the UK', 'Date you returned to the UK', 'Where you went'],
    asks: `The application asks for all your absences from the UK in the 5 years before it is received (3 years if you are married to a British citizen). Only whole days away count: the dates you leave and enter the UK are not absences. ${a(URL.ukAN, 'Form AN guidance')}`,
    detail: `All absences in the qualifying period: 5 years, or 3 for the spouse or civil partner of a British citizen. You should not have been absent for more than 450 days in the 5 years (270 in the 3), nor more than 90 days in the final 12 months. Only whole days count, so leaving on 22 September and returning on the 23rd is no absence. The Home Office has discretion above those numbers in some cases. Source: ${a(URL.ukAN, 'Form AN guidance')}.`,
    flag: () => '',
    say: (sum, p, mode) => {
      const three = about(sum, 3), limit = three ? 270 : 450;
      return [{ html: `By this list you were absent from the UK for <b>${days(sum.total)}</b> in the period (the guidance says not more than ${limit} in ${three ? 3 : 5} years) and for <b>${days(sum.last12 || 0)}</b> in the final 12 months (not more than 90). ${missing}${counted(mode)}`, bad: mode === WHOLE && ((sum.last12 || 0) > 90 || ((three || about(sum, 5)) && sum.total > limit)) }];
    },
  },

  'uk-ilr': {
    label: 'United Kingdom: settlement (180 days in any 12 months)',
    home: 'GB', years: 5, mode: WHOLE, sameDay: false,
    cols: ['Date you left the UK', 'Date you returned to the UK', 'Where you went'],
    asks: `For the routes covered by Appendix Continuous Residence, you must not have been outside the UK for more than 180 days in any 12-month period. Only whole days count; part-day absences of less than 24 hours do not. Set the period to your route’s qualifying period. ${a(URL.ukCR, 'Appendix Continuous Residence')}`,
    detail: `Not more than 180 days outside the UK in any 12-month period of the qualifying period, for the routes the Appendix names (Skilled Worker and others). The 12 months roll: any 12 months can be looked at. Whole days only. Some absences do not count (for example travel disruption from a natural disaster or a pandemic), which this page does not work out. Source: ${a(URL.ukCR, 'Immigration Rules, Appendix Continuous Residence')}.`,
    flag: () => '',
    say: (sum, p, mode) => {
      const w = T.worst12(sum.trips, mode, p.from, p.to);
      if (!w) return [];
      return [{ html: `The 12 months with the most days outside the UK on this list: <b>${days(w.days)}</b>, from ${T.human(w.start)} to ${T.human(w.end)}. The rule is not more than 180 in any 12 months. ${missing}${counted(mode)}`, bad: mode === WHOLE && w.days > 180 }];
    },
  },

  'au-citizenship': {
    label: 'Australia: citizenship (general residence requirement)',
    home: 'AU', years: 4, mode: WHOLE, sameDay: false,
    cols: ['Date from', 'Date to', 'Country'],
    asks: `The residence requirement looks at the last 4 years: no more than 12 months outside Australia in the 4 years, and no more than 90 days in the last 12 months. The official ${a(URL.auCalc, 'Residence Calculator')} asks for every period outside Australia in those 4 years. The department counts from its own movement records; its public pages do not say how the days of travel are counted, and this page counts whole days away.`,
    detail: `No more than 12 months outside Australia in the last 4 years and no more than 90 days in the last 12 months, on the day you apply. The paper form (1300t) also asks for the countries you lived in or travelled to in the last 10 years. You can ask for your own ${a(URL.auRecords, 'international movement records')} free of charge. Sources: ${a(URL.auReq, 'the residence requirement')} and the ${a(URL.auCalc, 'Residence Calculator')}.`,
    flag: () => '',
    say: (sum, p, mode) => [{ html: `By this list you were outside Australia for <b>${days(sum.total)}</b> in the period (the rule: no more than 12 months in the last 4 years) and for <b>${days(sum.last12 || 0)}</b> in the last 12 months (no more than 90 days). ${missing}`, bad: (sum.last12 || 0) > 90 || (about(sum, 4) && sum.total > 365) }],
  },

  'jp-naturalisation': {
    label: 'Japan: naturalisation (出入国歴)',
    home: 'JP', years: 5, mode: 'between', sameDay: false,
    cols: ['期間（出国日）', '期間（帰国日）', '渡航先'],
    asks: `The naturalisation papers (履歴書 その２) have a table of departures and returns: the period of each trip, the number of days, the destination, the purpose and companions, and the total days outside Japan. The form does not say how to count the days of a trip: ask the Legal Affairs Bureau that takes your application. ${a(URL.jpNat, 'Ministry of Justice, 国籍Q&A')}`,
    detail: `A table of every departure and return in the period the Legal Affairs Bureau asks for (at least the last year): the dates, the number of days, the destination, the purpose and companions, and the total days outside Japan. No limit on days abroad is published. You can ask the Immigration Services Agency for ${a(URL.jpRecords, 'your own entry and departure record')} (300 yen; it takes weeks). Source: ${a(URL.jpNat, 'Ministry of Justice, 国籍Q&A')}.`,
    flag: () => '',
    say: () => [],
  },
};
const order = ['general', 'us-n400', 'ca-citizenship', 'ca-pr', 'ca-pr-app', 'uk-naturalisation', 'uk-ilr', 'au-citizenship', 'jp-naturalisation'];

// Official records a person can ask for, shown in the note under the list.
const records = `Official records to check against, each with gaps of its own: the United States’ ${a(URL.i94, 'I-94 travel history')} (made for visitors: it may not list a permanent resident’s trips), Canada’s ${a(URL.caRecords, 'CBSA Traveller History Report')}, the United Kingdom’s ${a(URL.ukRecords, 'copy of your immigration and borders information')}, Australia’s ${a(URL.auRecords, 'international movement records')} and Japan’s ${a(URL.jpRecords, 'entry and departure record')}.`;

root.DriftlogTravelForms = { order, byKey, records, URL };
})(typeof window !== 'undefined' ? window : globalThis);
