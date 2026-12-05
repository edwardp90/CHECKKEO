#!/usr/bin/env node
// Check Kèo v8.8 (AI X+ · 22+ Social Sources · Smart Auto-Expiry) (Strict 3-Sport Balanced Memory) — 24/7 Autonomous 5-Bucket Intel Scraper (Zero External Dependencies, Node 20+)
// Runs via GitHub Actions every 30 min during active US sports hours (and every 2h overnight).
// Scrapes ESPN News + RotoWire RSS + ProFootballTalk RSS + CBS Sports RSS + Targeted Coach/Role/QB Google News RSS,
// classifies into 5 Homework Buckets (INJURY, COACH_QUOTE, COACH_HABIT, APPOINTED_ROLE, QB_HABIT),
// optionally distills top items with GEMINI_API_KEY repo secret, and updates intel-memory.json only on changes.

const fs = require('fs');
const path = require('path');

const OUT_FILE = path.join(process.cwd(), 'intel-memory.json');
const MAX_ITEMS_PER_SPORT = 75;
const MAX_ITEMS = 225;
const RETENTION_SOCIAL_INJURY_DAYS = 3;
const RETENTION_GENERAL_DAYS = 7;
const RETENTION_HABIT_DAYS = 14;

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'application/json, application/xml, text/xml, */*'
};

function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isFluffTitle(title) {
  return /\b(prediction|predictions|best bet|best bets|parlay|parlays|picks against the spread|ats picks|odds|spread pick|moneyline pick|betting preview|how to watch|live stream|fantasy rankings|start 'em|sit 'em|waiver wire rankings|mock draft|power rankings|player props to bet|prop bets|dfs picks|draftkings lineup|fanduel lineup|promo code|bonus bet|watch live|tv channel|live updates|game thread)\b/i.test(String(title || ''));
}

function classifyBuckets(title, summary) {
  const txt = `${title || ''} ${summary || ''}`;
  const buckets = [];
  if (/\b(ruled out|out for|will not play|won't play|did not travel|not traveling|inactive|placed on ir|off ir|activated from ir|injured reserve|ltir|scratched|healthy scratch|downgraded|dnp|did not practice|concussion|cleared protocol|protocol|acl|achilles|mcl|torn|fracture|sprain|strain|doubtful|questionable|gtd|game-time|elevated|practice squad|activated|cleared to play|off injury report|upgraded|limited practice|full practice|surgery|week-to-week|day-to-day|hamstring|ankle|knee|shoulder|groin|calf|quad|wrist|thumb|rib|foot|hip|back injury|illness|personal reasons|suspended|fined)\b/i.test(txt)) {
    buckets.push('INJURY');
  }
  if (/\b(coach|hc |oc |dc |coordinator|praised|more touches|get him the ball|get the ball|step up|larger role|bigger role|opportunities|uptick|featured|confidence|dependable|scratching the surface|said |says |told reporters|expects |expecting|excited to see|press conference|presser|on why|spoke about|happy with where)\b/i.test(txt)) {
    buckets.push('COACH_QUOTE');
  }
  if (/\b(12 personnel|13 personnel|21 personnel|play-action|play action|red zone|goal line|goal-line|short-yardage|short yardage|rotation|minutes limit|minute restriction|minutes cap|blowout|fourth quarter|q4|scheme|game plan|tendency|habit|run-heavy|pass-heavy|blitz|zone coverage|man coverage|committee|split carries|time share|workload management)\b/i.test(txt)) {
    buckets.push('COACH_HABIT');
  }
  if (/\b(step up|increased volume|more volume|snap|snaps|snap share|starter|starting|will start|starting goalie|promoted|top-6|top six|line 1|first line|pp1|power play 1|bellcow|lead back|slot role|wr1|te1|rb1|depth chart|carries|target share|vacated|takes over|next man up|sixth man|6th man|first-team reps|1st-team reps|morning skate|line rush)\b/i.test(txt)) {
    buckets.push('APPOINTED_ROLE');
  }
  if (/\b(check down|checkdown|scrambler|dual-threat|dual threat|pocket passer|favorite target|fav target|first-read|first read|qb |quarterback|backup qb|starting qb|under center|throws to|passing volume|air yards|deep ball|scramble|designed runs|rpo)\b/i.test(txt)) {
    buckets.push('QB_HABIT');
  }
  if (/\b(wind|gusts|heavy rain|rainstorm|snow|blizzard|freezing|mph|weather|storm|wet field)\b/i.test(txt)) {
    buckets.push('WEATHER');
  }
  if (!buckets.length) buckets.push('COACH_QUOTE');

  let signalQuality = 'NEUTRAL';
  const hasRealShift = /\b(ruled out|did not travel|placed on ir|dnp|inactive|elevated|snap|snaps|90%|80%|every-down|starting|will start|pp1|line 1|top-6|vacated|takes over|lead back|te1|wr1|rb1|more touches|get the ball|get him the ball)\b/i.test(txt);
  const hasTrapWatch = /\b(blocking|effort|ownership|maturing|rebuild|next six weeks|pass protecting|pass protection|committee|split|practice habits)\b/i.test(txt) && !/\b(90%|every-down|bellcow|wr1|te1|rb1|pp1)\b/i.test(txt);
  if (hasTrapWatch && buckets.includes('COACH_QUOTE')) signalQuality = 'TRAP_WATCH';
  else if (hasRealShift) signalQuality = 'REAL_SHIFT';

  let priority = 1;
  if (buckets.includes('INJURY') || buckets.includes('APPOINTED_ROLE') || buckets.includes('QB_HABIT')) priority += 1;
  if (buckets.includes('COACH_HABIT') || signalQuality === 'REAL_SHIFT' || /\b(ruled out|did not travel|inactive|dnp|will start|elevated)\b/i.test(txt)) priority += 1;
  return { buckets, signalQuality, priority: Math.min(3, priority) };
}

function makeId(sport, title) {
  const base = `${String(sport || 'ALL').toUpperCase()}:${norm(title).slice(0, 84)}`;
  let hash = 2166136261;
  for (let i = 0; i < base.length; i++) {
    hash ^= base.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `intel_${String(sport || 'all').toLowerCase()}_${(hash >>> 0).toString(36)}`;
}

async function safeFetch(url, forceJson = false, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: HEADERS, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return forceJson ? await res.json() : await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseRss(xml, defaultSource, sport, maxItems = 18) {
  const out = [];
  const nowMs = Date.now();
  const re = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(String(xml || ''))) !== null && out.length < 80) {
    const blk = m[1];
    const title = stripTags((blk.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i) || [])[1] || '');
    const summary = stripTags((blk.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || [])[1] || '').slice(0, 340);
    const url = stripTags((blk.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '');
    const pub = stripTags((blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) ||
                           blk.match(/<dc:date>([\s\S]*?)<\/dc:date>/i) ||
                           blk.match(/<published>([\s\S]*?)<\/published>/i) || [])[1] || '');
    const source = stripTags((blk.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || defaultSource) || defaultSource;
    if (!title || title.length < 10 || isFluffTitle(title)) continue;
    const parsedTs = pub ? new Date(pub).getTime() : (nowMs - 3600 * 1000);
    const ts = (!Number.isNaN(parsedTs) && parsedTs > 0) ? Math.min(nowMs, parsedTs) : (nowMs - 3600 * 1000);
    const entities = [];
    const cp = title.match(/^([A-Z][a-zA-Z'.\-]+(?:\s+[A-Z][a-zA-Z'.\-]+){1,2})\s*:/);
    if (cp && cp[1]) entities.push(cp[1].trim());
    const cls = classifyBuckets(title, summary);
    out.push({
      id: makeId(sport, title),
      sport,
      title,
      summary: summary && norm(summary) !== norm(title) ? summary : '',
      source,
      url,
      ts,
      buckets: cls.buckets,
      tags: cls.buckets,
      signalQuality: cls.signalQuality,
      priority: cls.priority,
      entities,
      pinned: false
    });
  }
  out.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return out.slice(0, maxItems);
}

async function fetchEspnNews(sportPath, leaguePath, label) {
  const data = await safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${sportPath}/${leaguePath}/news?limit=24`, true);
  const arts = (data && Array.isArray(data.articles)) ? data.articles : [];
  const out = [];
  for (const a of arts) {
    const title = stripTags(a.headline || '');
    const summary = stripTags(a.description || '').slice(0, 340);
    if (!title || isFluffTitle(title)) continue;
    const entities = [];
    (a.categories || []).forEach(c => {
      if (c && (c.type === 'athlete' || c.type === 'team') && c.description) entities.push(String(c.description).trim());
    });
    const ts = a.published ? (new Date(a.published).getTime() || Date.now()) : Date.now();
    const cls = classifyBuckets(title, summary);
    out.push({
      id: makeId(label, title),
      sport: label,
      title,
      summary: summary && norm(summary) !== norm(title) ? summary : '',
      source: 'ESPN News',
      url: (a.links && a.links.web && a.links.web.href) || '',
      ts,
      buckets: cls.buckets,
      tags: cls.buckets,
      signalQuality: cls.signalQuality,
      priority: cls.priority,
      entities: [...new Set(entities)].slice(0, 8),
      pinned: false
    });
  }
  return out;
}

async function fetchGoogleRss(q, label, sport, max = 12) {
  const xml = await safeFetch(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`, false);
  return parseRss(xml, label, sport, max);
}


const BSKY_PUBLIC_API = 'https://public.api.bsky.app/xrpc';
const BSKY_ACCOUNTS = [
  // NFL (8 verified social insider/beat channels)
  { sport: 'NFL', handle: 'rapsheet.bsky.social', label: '📱 Social · Ian Rapoport' },
  { sport: 'NFL', handle: 'tompelissero.bsky.social', label: '📱 Social · Tom Pelissero' },
  { sport: 'NFL', handle: 'adamscheftermirror.bsky.social', label: '📱 Social · Schefter Mirror' },
  { sport: 'NFL', handle: 'nflnewsreposterbot.bsky.social', label: '📱 Social · NFL Insiders Wire' },
  { sport: 'NFL', handle: '32beatwriters.com', label: '📱 Social · 32BeatWriters' },
  { sport: 'NFL', handle: 'rotowirenfl.bsky.social', label: '📱 Social · RotoWire NFL' },
  { sport: 'NFL', handle: 'insidenflnews.bsky.social', label: '📱 Social · Inside NFL Wire' },
  { sport: 'NFL', handle: 'fieldyates.bsky.social', label: '📱 Social · Field Yates' },
  // NBA (7 verified social insider/lineup channels)
  { sport: 'NBA', handle: 'shamsbot.bsky.social', label: '📱 Social · Shams Charania' },
  { sport: 'NBA', handle: 'underdognba.bsky.social', label: '📱 Social · Underdog NBA' },
  { sport: 'NBA', handle: 'insidenbanews.bsky.social', label: '📱 Social · NBA Insiders Wire' },
  { sport: 'NBA', handle: 'rotowirenba.bsky.social', label: '📱 Social · RotoWire NBA' },
  { sport: 'NBA', handle: 'thesteinline.bsky.social', label: '📱 Social · Marc Stein' },
  { sport: 'NBA', handle: 'jakelfischer.bsky.social', label: '📱 Social · Jake Fischer' },
  { sport: 'NBA', handle: 'hoopsrumors.bsky.social', label: '📱 Social · Hoops Rumors' },
  // NHL (7 verified social lines/goalies/insider channels)
  { sport: 'NHL', handle: 'lineslineslines.bsky.social', label: '📱 Social · NHL Lines & Goalies' },
  { sport: 'NHL', handle: 'puckpedia.com', label: '📱 Social · PuckPedia' },
  { sport: 'NHL', handle: 'prohockeyrumors.bsky.social', label: '📱 Social · ProHockeyRumors' },
  { sport: 'NHL', handle: 'rotowirenhl.bsky.social', label: '📱 Social · RotoWire NHL' },
  { sport: 'NHL', handle: 'nhlinjuryviz.bsky.social', label: '📱 Social · NHLInjuryViz' },
  { sport: 'NHL', handle: 'dfotoronto.bsky.social', label: '📱 Social · Daily Faceoff' },
  { sport: 'NHL', handle: 'wyshynski.bsky.social', label: '📱 Social · Greg Wyshynski' }
];

function isActionableSocialPost(text) {
  if (!text || text.length < 24 || isFluffTitle(text)) return false;
  if (/^(happy |merry |good morning|gm |rt if|giveaway|subscribe|podcast episode|watch live)/i.test(text.trim())) return false;
  return /\b(out|doubtful|questionable|probable|gtd|dnp|limited|full practice|ir|ltir|off ir|injured|injury|acl|achilles|mcl|torn|protocol|cleared|concussion|hamstring|ankle|knee|shoulder|groin|calf|quad|wrist|thumb|rib|foot|hip|illness|inactive|active|available|return|warmups|shootaround|scratched|healthy scratch|elevated|activated|practice squad|did not travel|will start|starting|starter|lineup|morning skate|line 1|pp1|power play|goalie|coach|oc |hc |coordinator|snaps|snap share|more touches|get him the ball|larger role|bigger role|step up|bellcow|committee|target|checkdown|12 personnel|13 personnel|red zone|minutes|rotation|waived|signed|traded|suspended|fined)\b/i.test(text);
}

function mapBskyPost(postObj, sport, sourceLabel) {
  const rec = (postObj && postObj.record) || {};
  const rawText = String(rec.text || '').replace(/\s+/g, ' ').trim();
  if (!isActionableSocialPost(rawText)) return null;
  const createdStr = rec.createdAt || (postObj && postObj.indexedAt) || '';
  const ts = createdStr ? (new Date(createdStr).getTime() || Date.now()) : Date.now();
  if ((Date.now() - ts) > (3 * 24 * 3600 * 1000)) return null;
  const title = rawText.length > 135 ? (rawText.slice(0, 132).trim() + '…') : rawText;
  const summary = rawText.length > 135 ? rawText.slice(0, 320) : '';
  const handle = (postObj && postObj.author && postObj.author.handle) || '';
  const rkey = String((postObj && postObj.uri) || '').split('/').pop() || '';
  const url = (handle && rkey) ? `https://bsky.app/profile/${handle}/post/${rkey}` : '';
  const cls = classifyBuckets(title, summary);
  return {
    id: makeId(sport, 'bsky_' + title),
    sport,
    title,
    summary,
    source: sourceLabel || (handle ? `📱 Bsky · @${handle}` : '📱 Bluesky Social'),
    url,
    ts,
    buckets: cls.buckets,
    tags: cls.buckets,
    signalQuality: cls.signalQuality,
    priority: Math.min(3, cls.priority + 1),
    isSocial: true,
    entities: [],
    pinned: false
  };
}

async function fetchBskyAuthor(acc) {
  const data = await safeFetch(`${BSKY_PUBLIC_API}/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(acc.handle)}&limit=12&filter=posts_no_replies`, true, 6500);
  return ((data && Array.isArray(data.feed)) ? data.feed : [])
    .map(r => mapBskyPost(r && r.post, acc.sport, acc.label))
    .filter(Boolean);
}

async function fetchBskySearch(q, label, sport) {
  const data = await safeFetch(`${BSKY_PUBLIC_API}/app.bsky.feed.searchPosts?q=${encodeURIComponent(q)}&sort=latest&limit=12`, true, 6500);
  return ((data && Array.isArray(data.posts)) ? data.posts : [])
    .map(p => mapBskyPost(p, sport, label))
    .filter(Boolean);
}

async function maybeAiDistillNewItems(newItems) {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || newItems.length < 3) return [];
  const sys = [
    'Distill the most actionable NFL/NBA/NHL sports betting homework items into 5 buckets: INJURY, COACH_QUOTE, COACH_HABIT, APPOINTED_ROLE, QB_HABIT.',
    'Flag signalQuality as REAL_SHIFT (vacated volume/snap spike/confirmed injury) or TRAP_WATCH (empty blocking/effort/rebuild coachspeak).',
    'Output strictly JSON: {"distilled":[{"sport":"NFL|NBA|NHL","buckets":["COACH_QUOTE"],"signalQuality":"REAL_SHIFT|TRAP_WATCH|NEUTRAL","title":"...","summary":"...","entities":["..."],"injuryOverride":"","priority":3}]}'
  ].join('\n');

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ parts: [{ text: JSON.stringify({ items: newItems.slice(0, 25).map(x => ({ sport: x.sport, title: x.title, summary: x.summary })) }) }] }],
        generationConfig: { temperature: 0.15, responseMimeType: 'application/json', thinkingConfig: { thinkingBudget: 0 } }
      })
    });
    if (!res.ok) return [];
    const j = await res.json();
    const rawTxt = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('').trim();
    const parsed = JSON.parse(rawTxt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim());
    return (Array.isArray(parsed.distilled) ? parsed.distilled : [])
      .filter(x => x && x.title)
      .slice(0, 8)
      .map(x => {
        const sp = String(x.sport || 'NFL').toUpperCase();
        const bks = Array.isArray(x.buckets) && x.buckets.length ? x.buckets : ['COACH_QUOTE'];
        return {
          id: makeId(sp, 'ai_' + x.title),
          sport: sp,
          title: String(x.title).trim(),
          summary: String(x.summary || '').trim(),
          source: '🤖 24/7 AI 5-Hộc',
          url: '',
          ts: Date.now(),
          buckets: bks,
          tags: bks,
          signalQuality: ['REAL_SHIFT', 'TRAP_WATCH', 'NEUTRAL'].includes(x.signalQuality) ? x.signalQuality : 'NEUTRAL',
          injuryOverride: String(x.injuryOverride || '').trim(),
          priority: 3,
          entities: Array.isArray(x.entities) ? x.entities.slice(0, 8) : [],
          pinned: false,
          distilled: true
        };
      });
  } catch (e) {
    console.warn('Optional AI distill skipped:', e.message);
    return [];
  }
}

function chronoSortV88(a, b) {
  const ta = a.ts || 0;
  const tb = b.ts || 0;
  if (Math.abs(tb - ta) <= 10 * 60 * 1000) {
    return ((b.priority || 1) - (a.priority || 1)) || (tb - ta);
  }
  return tb - ta;
}

async function main() {
  let existing = { version: 'v8.1', items: [] };
  if (fs.existsSync(OUT_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(OUT_FILE, 'utf8'));
      if (parsed && Array.isArray(parsed.items)) existing = parsed;
    } catch (e) {}
  }

  const jobs = [
    ['ESPN_NFL', () => fetchEspnNews('football', 'nfl', 'NFL')],
    ['Yahoo_NFL', () => safeFetch('https://sports.yahoo.com/nfl/rss.xml').then(x => parseRss(x, 'Yahoo Sports NFL', 'NFL', 20))],
    ['PFT_NFL', () => safeFetch('https://www.nbcsports.com/nfl/profootballtalk/rss').then(x => parseRss(x, 'ProFootballTalk', 'NFL', 20))],
    ['CBS_NFL', () => safeFetch('https://www.cbssports.com/rss/headlines/nfl/').then(x => parseRss(x, 'CBS Sports NFL', 'NFL', 16))],
    ['RotoWire_NFL', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NFL').then(x => parseRss(x, 'RotoWire NFL', 'NFL', 18))],
    ['Breaking6h_NFL', () => fetchGoogleRss('(NFL) AND (injury OR "ruled out" OR activated OR "injured reserve" OR concussion OR ACL OR questionable OR elevated OR starter OR coach) when:6h', 'Breaking NFL 6h', 'NFL', 18)],
    ['CoachPresser_NFL', () => fetchGoogleRss('(NFL) AND ("head coach" OR "offensive coordinator" OR "more touches" OR "get him the ball" OR "step up" OR "larger role" OR "12 personnel" OR "13 personnel" OR "red zone") when:1d', 'Coach Presser NFL', 'NFL', 14)],
    ['RoleAndQB_NFL', () => fetchGoogleRss('(NFL) AND ("ruled out" OR "did not travel" OR "elevated" OR "DNP" OR "starting QB" OR "checkdown" OR "snap share" OR "bellcow" OR "committee" OR "activated from IR") when:1d', 'Beat Role/QB NFL', 'NFL', 14)],
    ['ESPN_NBA', () => fetchEspnNews('basketball', 'nba', 'NBA')],
    ['Yahoo_NBA', () => safeFetch('https://sports.yahoo.com/nba/rss.xml').then(x => parseRss(x, 'Yahoo Sports NBA', 'NBA', 20))],
    ['CBS_NBA', () => safeFetch('https://www.cbssports.com/rss/headlines/nba/').then(x => parseRss(x, 'CBS Sports NBA', 'NBA', 16))],
    ['RotoWire_NBA', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NBA').then(x => parseRss(x, 'RotoWire NBA', 'NBA', 16))],
    ['Breaking6h_NBA', () => fetchGoogleRss('(NBA) AND (injury OR "ruled out" OR questionable OR "starting lineup" OR "will start" OR minutes OR rotation OR upgraded OR downgraded) when:6h', 'Breaking NBA 6h', 'NBA', 18)],
    ['CoachRole_NBA', () => fetchGoogleRss('(NBA) AND (coach OR "starting lineup" OR "minutes restriction" OR "ruled out" OR "questionable" OR "larger role" OR "rotation") when:1d', 'Beat Role NBA', 'NBA', 14)],
    ['ESPN_NHL', () => fetchEspnNews('hockey', 'nhl', 'NHL')],
    ['Yahoo_NHL', () => safeFetch('https://sports.yahoo.com/nhl/rss.xml').then(x => parseRss(x, 'Yahoo Sports NHL', 'NHL', 18))],
    ['CBS_NHL', () => safeFetch('https://www.cbssports.com/rss/headlines/nhl/').then(x => parseRss(x, 'CBS Sports NHL', 'NHL', 14))],
    ['RotoWire_NHL', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NHL').then(x => parseRss(x, 'RotoWire NHL', 'NHL', 16))],
    ['Breaking6h_NHL', () => fetchGoogleRss('(NHL) AND ("starting goalie" OR "morning skate" OR scratched OR "ruled out" OR PP1 OR "injured reserve" OR lineup) when:6h', 'Breaking NHL 6h', 'NHL', 16)],
    ...BSKY_ACCOUNTS.map(acc => [`Bsky_${acc.handle}`, () => fetchBskyAuthor(acc)]),
    ['BskySearch_NFL', () => fetchBskySearch('NFL ("ruled out" OR "DNP" OR "activated" OR "ACL" OR "concussion" OR "elevated" OR "will start" OR "snap share")', '📱 Social · NFL Live Search', 'NFL')],
    ['BskySearch_NBA', () => fetchBskySearch('NBA ("ruled out" OR "will start" OR "starting lineup" OR "minutes" OR "questionable" OR "available")', '📱 Social · NBA Live Search', 'NBA')],
    ['BskySearch_NHL', () => fetchBskySearch('NHL ("morning skate" OR "starting goalie" OR "PP1" OR "ruled out" OR "scratched" OR "line 1")', '📱 Social · NHL Live Search', 'NHL')],
    ['PFR_NFL', () => safeFetch('https://www.profootballrumors.com/feed').then(x => parseRss(x, 'ProFootballRumors', 'NFL', 16))],
    ['HoopsRumors_NBA', () => safeFetch('https://www.hoopsrumors.com/feed').then(x => parseRss(x, 'HoopsRumors', 'NBA', 16))],
    ['PHR_NHL', () => safeFetch('https://www.prohockeyrumors.com/feed').then(x => parseRss(x, 'ProHockeyRumors', 'NHL', 14))],
    ['LineRush_NHL', () => fetchGoogleRss('(NHL) AND ("morning skate" OR "line rush" OR "PP1" OR "power play" OR "starting goalie" OR "scratched" OR "ruled out") when:1d', 'Morning Skate NHL', 'NHL', 14)]
  ];

  const settled = await Promise.allSettled(jobs.map(([, fn]) => fn()));
  const sourcesOk = [];
  const byId = new Map();
  const byNormTitle = new Map();

  for (const rawOld of existing.items) {
    if (!rawOld || !rawOld.title) continue;
    const oldItem = { ...rawOld, pinned: false };
    byId.set(oldItem.id, oldItem);
    byNormTitle.set(norm(oldItem.title).slice(0, 72), oldItem);
  }

  const newlyDiscovered = [];
  settled.forEach((res, idx) => {
    if (res.status !== 'fulfilled' || !Array.isArray(res.value)) return;
    if (res.value.length > 0) sourcesOk.push(jobs[idx][0]);
    for (const item of res.value) {
      const nt = norm(item.title).slice(0, 72);
      if (!nt) continue;
      if (!byId.has(item.id) && !byNormTitle.has(nt)) {
        byId.set(item.id, item);
        byNormTitle.set(nt, item);
        newlyDiscovered.push(item);
      }
    }
  });

  if (newlyDiscovered.length >= 2) {
    const distilled = await maybeAiDistillNewItems(newlyDiscovered);
    const newestSourceTs = Math.max(...newlyDiscovered.map(x => x.ts || 0), Date.now() - 60000);
    for (const dItem of distilled) {
      dItem.ts = newestSourceTs;
      dItem.pinned = false;
      const nt = norm(dItem.title).slice(0, 72);
      if (!byId.has(dItem.id) && !byNormTitle.has(nt)) {
        byId.set(dItem.id, dItem);
        byNormTitle.set(nt, dItem);
        newlyDiscovered.push(dItem);
      }
    }
  }

  const nowMs = Date.now();
  const getItemMaxAgeMs = (it) => {
    const bks = Array.isArray(it.buckets) ? it.buckets : [];
    if (bks.includes('COACH_HABIT') || bks.includes('QB_HABIT')) return RETENTION_HABIT_DAYS * 24 * 3600 * 1000;
    if (it.isSocial || (bks.length === 1 && bks[0] === 'INJURY')) return RETENTION_SOCIAL_INJURY_DAYS * 24 * 3600 * 1000;
    return RETENTION_GENERAL_DAYS * 24 * 3600 * 1000;
  };
  const validItems = [...byId.values()]
    .filter(it => (nowMs - (it.ts || 0)) <= getItemMaxAgeMs(it))
    .sort(chronoSortV88);

  const perSportBuckets = { NBA: [], NHL: [], NFL: [], OTHER: [] };
  for (const it of validItems) {
    const sp = String(it.sport || '').toUpperCase();
    if (perSportBuckets[sp]) {
      if (perSportBuckets[sp].length < MAX_ITEMS_PER_SPORT) perSportBuckets[sp].push(it);
    } else if (perSportBuckets.OTHER.length < 20) {
      perSportBuckets.OTHER.push(it);
    }
  }
  const mergedItems = [
    ...perSportBuckets.NBA,
    ...perSportBuckets.NHL,
    ...perSportBuckets.NFL,
    ...perSportBuckets.OTHER
  ]
    .sort(chronoSortV88)
    .slice(0, MAX_ITEMS);

  if (newlyDiscovered.length === 0 && existing.version === 'v8.8' && fs.existsSync(OUT_FILE)) {
    console.log(`No new intel items found (${mergedItems.length} in memory). Skipping file write.`);
    return;
  }

  const updatedAtCst = new Date().toLocaleString('en-US', {
    timeZone: 'America/Chicago', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
  }) + ' CST';

  const payload = {
    version: 'v8.8',
    updatedAtIso: new Date().toISOString(),
    updatedAtCst,
    sourcesOk,
    countsBySport: { NBA: perSportBuckets.NBA.length, NHL: perSportBuckets.NHL.length, NFL: perSportBuckets.NFL.length },
    count: mergedItems.length,
    items: mergedItems
  };

  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Updated intel-memory.json: +${newlyDiscovered.length} new items (total ${mergedItems.length}, sources: ${sourcesOk.join(', ')}).`);
}

main().catch(err => {
  console.error('Intel scraper fatal error:', err);
  process.exit(1);
});
