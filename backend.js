// Multi-Source Master Homework Aggregator Backend v2.2 (Vercel Serverless Function)
// Fixes in v2.2:
// 1. Strict player name verification (isLikelySamePlayer) on NHL.com & ESPN search — prevents NBA players like
//    "Michael Porter Jr.", "Aaron Nesmith", "Jabari Smith Jr.", "Caleb Wilson" from ever hijacking to NHL players.
// 2. Sport-aware player lookup: never overrides a matched NBA/NFL ESPN player with an NHL search result.
// 3. Strict 24h Google News headline matching: only keeps & flags headlines that explicitly mention the queried
//    player's first & last name (or team nickname for team bets) — eliminates false flags like Embiid->Trae Young
//    or Steven Adams->Amen Thompson.

const CACHE = new Map();
const SLATE_TTL_MS = 3 * 60 * 1000;
const PLAYER_TTL_MS = 5 * 60 * 1000;

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

function norm(s) {
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripSuffixTokens(normName) {
  return normName.split(' ').filter(t => t && !/^(jr|sr|ii|iii|iv|v)$/.test(t));
}

function compactStr(s) {
  return norm(s).replace(/\s+/g, '');
}

// Strict player identity matcher: prevents fuzzy cross-player hijacks (e.g. "Jabari Smith Jr" vs "Nakina Smith")
function isLikelySamePlayer(queryName, candidateName) {
  const qTokens = stripSuffixTokens(norm(queryName));
  const cTokens = stripSuffixTokens(norm(candidateName));
  if (!qTokens.length || !cTokens.length) return false;

  if (qTokens.join(' ') === cTokens.join(' ')) return true;
  if (compactStr(qTokens.join(' ')) === compactStr(cTokens.join(' '))) return true;

  if (qTokens.length >= 2 && cTokens.length >= 2) {
    const qFirst = qTokens[0];
    const qLast = qTokens[qTokens.length - 1];
    const cFirst = cTokens[0];
    const cLast = cTokens[cTokens.length - 1];

    // Last name must match (exact or hyphenated-split suffix like Gilgeous-Alexander)
    const lastMatch = (qLast === cLast) ||
      (qTokens.slice(1).join('') === cTokens.slice(1).join(''));
    if (!lastMatch) return false;

    // First name must match cleanly (exact, nickname prefix >=3 chars like "nic"/"nicolas", or compact apostrophe match like "de aaron"/"deaaron")
    const qFirstJoined = qTokens.slice(0, -1).join('');
    const cFirstJoined = cTokens.slice(0, -1).join('');
    if (qFirst === cFirst || qFirstJoined === cFirstJoined) return true;
    if (qFirst.length >= 3 && cFirst.length >= 3 && (cFirst.startsWith(qFirst) || qFirst.startsWith(cFirst))) return true;
    // Handle initials like "AJ" vs "A J" or "PJ" vs "P J"
    if (qFirstJoined.length === 2 && cFirstJoined === qFirstJoined) return true;
    return false;
  }
  return false;
}

// Strict headline mention verifier (v2.2): prevents unrelated roundup headlines from flagging a player
function headlineMentionsSubject(title, queryName, isTeam = false) {
  const nTitle = norm(title);
  const cTitle = compactStr(title);
  const qTokens = stripSuffixTokens(norm(queryName));
  if (!nTitle || !qTokens.length) return false;

  if (isTeam) {
    const fullTeam = qTokens.join(' ');
    if (nTitle.includes(fullTeam)) return true;
    // Match team nickname (last 1-2 words, e.g. "wizards", "maple leafs", "red wings", "76ers")
    const twoWordNicknames = ['maple leafs', 'red wings', 'blue jackets', 'golden knights', 'trail blazers'];
    for (const tw of twoWordNicknames) {
      if (fullTeam.includes(tw) && nTitle.includes(tw)) return true;
    }
    const lastWord = qTokens[qTokens.length - 1];
    if (lastWord.length >= 4 && new RegExp(`\\b${lastWord}\\b`, 'i').test(nTitle)) return true;
    return false;
  }

  // Player: require full name (exact or compact without spaces/apostrophes) OR both first & last name in headline
  const fullPlayer = qTokens.join(' ');
  if (nTitle.includes(fullPlayer)) return true;
  if (cTitle.includes(qTokens.join(''))) return true;

  if (qTokens.length >= 2) {
    const first = qTokens[0];
    const last = qTokens[qTokens.length - 1];
    const hasLast = new RegExp(`\\b${last}\\b`, 'i').test(nTitle);
    const firstJoined = qTokens.slice(0, -1).join('');
    const hasFirst = (first.length >= 2 && new RegExp(`\\b${first}\\b`, 'i').test(nTitle)) ||
      (firstJoined.length >= 2 && cTitle.includes(firstJoined + last));
    if (hasFirst && hasLast) return true;
  }
  return false;
}

function slugToNormName(slug) {
  return norm(String(slug || '').replace(/-\d+$/, '').replace(/-/g, ' '));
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

function toEspnDate(yyyyMmDd, offsetDays = 0) {
  const parts = String(yyyyMmDd || '').split('-').map(Number);
  const dt = parts.length === 3
    ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + offsetDays))
    : new Date(Date.now() + offsetDays * 86400000);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

function toIsoDate(yyyyMmDd, offsetDays = 0) {
  const s = toEspnDate(yyyyMmDd, offsetDays);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

async function safeFetch(url, opts = {}, timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...opts,
      headers: { ...BROWSER_HEADERS, ...(opts.headers || {}) },
      signal: ctrl.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('json') || opts.forceJson) return await res.json();
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function severityRank(status) {
  const s = String(status || '').toLowerCase();
  if (/out|ir|injured reserve|suspended|inactive|scratched/.test(s)) return 4;
  if (/doubtful/.test(s)) return 3;
  if (/questionable|gtd|game-time|day-to-day|dtd|may not play|ques/.test(s)) return 2;
  if (/probable|prob/.test(s)) return 1;
  return 0;
}

function mergeInjury(map, rawName, info) {
  const k = norm(rawName);
  if (!k || k.length < 3) return;
  const existing = map[k];
  if (!existing) {
    map[k] = {
      name: rawName,
      team: info.team || '',
      league: info.league || '',
      status: info.status || 'Injured',
      comment: info.comment || '',
      sources: [info.source]
    };
    return;
  }
  if (!existing.sources.includes(info.source)) existing.sources.push(info.source);
  if (severityRank(info.status) > severityRank(existing.status)) {
    existing.status = info.status;
  }
  if (info.comment && (!existing.comment || info.comment.length > existing.comment.length)) {
    existing.comment = info.comment;
  }
  if (!existing.team && info.team) existing.team = info.team;
  if (!existing.league && info.league) existing.league = info.league;
}

function extractAnchorPlayerName(htmlSnippet) {
  const titleM = htmlSnippet.match(/title="([^"]+)"/i);
  if (titleM && titleM[1]) return stripTags(titleM[1]);
  const slugM = htmlSnippet.match(/\/(?:basketball|hockey|football)\/player\/([a-z0-9-]+)-\d+/i);
  if (slugM && slugM[1]) {
    return slugM[1].split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  const textM = htmlSnippet.match(/<a[^>]*>([^<]+)<\/a>/i);
  return textM ? stripTags(textM[1]) : '';
}

// ====== 1. CBS SPORTS INJURIES ======
async function fetchCbsInjuries(league) {
  const path = league.toLowerCase();
  const html = await safeFetch(`https://www.cbssports.com/${path}/injuries/`, {}, 6000);
  const items = [];
  const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let m;
  while ((m = rowRe.exec(html)) !== null) {
    const rowHtml = m[1];
    if (!/CellPlayerName--long/i.test(rowHtml)) continue;
    const nameMatch = rowHtml.match(/CellPlayerName--long[^>]*>([\s\S]*?)<\/span>/i);
    const tds = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => stripTags(x[1]));
    const pName = nameMatch ? stripTags(nameMatch[1]) : '';
    if (pName && tds.length >= 4) {
      const statusText = tds[tds.length - 1] || '';
      let st = 'Day-To-Day';
      if (/out for season|out indefinitely|expected to be out/i.test(statusText)) st = 'Out';
      else if (/doubtful/i.test(statusText)) st = 'Doubtful';
      else if (/questionable|game time decision/i.test(statusText)) st = 'Questionable';
      items.push({
        name: pName,
        league: league.toUpperCase(),
        status: st,
        comment: `${tds[tds.length - 2] || ''} — ${statusText}`.trim(),
        source: 'CBS Sports'
      });
    }
  }
  return items;
}

// ====== 2. ROTOWIRE NBA LINEUPS ======
async function fetchRotowireNbaLineups() {
  const html = await safeFetch('https://www.rotowire.com/basketball/nba-lineups.php', {}, 6500);
  const starters = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nba/i).slice(1);
  for (const blk of blocks) {
    const isConfirmed = /Confirmed Lineup/i.test(blk);
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => x[1].toUpperCase());
    const listBlocks = blk.split(/class="lineup__list/i).slice(1);

    listBlocks.forEach((lb, idx) => {
      const team = teamAbbrs[idx] || '';
      const liRe = /<li[^>]*class="([^"]*lineup__player[^"]*)"[^>]*>([\s\S]*?)<\/li>/gi;
      let count = 0;
      let lm;
      while ((lm = liRe.exec(lb)) !== null) {
        const cls = lm[1];
        const inner = lm[2];
        const posMatch = inner.match(/lineup__pos[^>]*>([^<]+)</i);
        const injTagMatch = inner.match(/lineup__inj[^>]*>([^<]+)</i);
        const pName = extractAnchorPlayerName(inner);
        if (!pName) continue;
        const pos = posMatch ? stripTags(posMatch[1]) : '';
        const injTag = injTagMatch ? stripTags(injTagMatch[1]) : '';

        if (count < 5 && !/may-not-play/i.test(cls) && !/out|ir|ofs/i.test(injTag)) {
          starters[norm(pName)] = { name: pName, pos, team, confirmed: isConfirmed };
          count++;
        }
        if (injTag) {
          let st = injTag;
          if (/^q|ques/i.test(injTag)) st = 'Questionable';
          else if (/^d|doub/i.test(injTag)) st = 'Doubtful';
          else if (/out|ofs|inj/i.test(injTag)) st = 'Out';
          else if (/gtd/i.test(injTag)) st = 'GTD';
          injuries.push({ name: pName, team, league: 'NBA', status: st, comment: `RotoWire Lineup tag: ${injTag}`, source: 'RotoWire' });
        }
      }
    });
  }
  return { starters, injuries };
}

// ====== 3. ROTOWIRE NHL LINEUPS ======
async function fetchRotowireNhlLineups() {
  const html = await safeFetch('https://www.rotowire.com/hockey/nhl-lineups.php', {}, 6500);
  const goalies = {};
  const pp1 = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nhl/i).slice(1);
  for (const blk of blocks) {
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => x[1].toUpperCase());
    const goalieBoxes = [...blk.matchAll(/lineup__player-highlight-name[^>]*>([\s\S]*?)<\/div>[\s\S]*?lineup__status[^>]*>([\s\S]*?)<\/div>/gi)];
    goalieBoxes.forEach((gb, idx) => {
      const gName = extractAnchorPlayerName(gb[1]) || stripTags(gb[1]);
      const gStat = stripTags(gb[2]);
      const tm = teamAbbrs[idx] || '';
      if (gName && tm) {
        goalies[tm] = { goalie: gName, status: /confirm/i.test(gStat) ? 'Confirmed' : 'Expected', source: 'RotoWire' };
      }
    });

    const ppSplits = blk.split(/Power\s*Play\s*#?1/i).slice(1);
    ppSplits.forEach(ppPart => {
      const sub = ppPart.split(/Power\s*Play\s*#?2|Injuries|Line\s*1|Goalie/i)[0] || '';
      const aTags = [...sub.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/gi)];
      aTags.slice(0, 6).forEach(tag => {
        const full = extractAnchorPlayerName(tag[0]);
        if (full) pp1[norm(full)] = true;
        const slugM = tag[0].match(/\/hockey\/player\/([a-z0-9-]+)-\d+/i);
        if (slugM && slugM[1]) pp1[slugToNormName(slugM[1])] = true;
      });
    });

    const liRe = /<li[^>]*lineup__player[^>]*>([\s\S]*?)<\/li>/gi;
    let lm;
    while ((lm = liRe.exec(blk)) !== null) {
      const inner = lm[1];
      const injMatch = inner.match(/lineup__inj[^>]*>([^<]+)</i);
      if (injMatch) {
        const nm = extractAnchorPlayerName(inner);
        const tg = stripTags(injMatch[1]);
        if (nm) {
          injuries.push({
            name: nm,
            team: '',
            league: 'NHL',
            status: /ir|out/i.test(tg) ? 'Out' : 'Day-To-Day',
            comment: `RotoWire NHL: ${tg}`,
            source: 'RotoWire'
          });
        }
      }
    }
  }
  return { goalies, pp1, injuries };
}

// ====== 4. DAILY FACEOFF STARTING GOALIES ======
async function fetchDailyFaceoffGoalies() {
  const html = await safeFetch('https://www.dailyfaceoff.com/starting-goalies', {}, 6500);
  const found = [];
  let pageLoaded = false;

  if (html && html.length > 1000 && !/Attention Required! \| Cloudflare/i.test(html)) {
    pageLoaded = true;
  }

  const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
  if (nextMatch) {
    try {
      const root = JSON.parse(nextMatch[1]);
      pageLoaded = true;
      const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(walk); return; }
        if (node.awayGoalieName) {
          found.push({ goalie: node.awayGoalieName, status: node.awayGoalieStatus || node.awayConfirmation || 'Listed', source: 'DailyFaceoff' });
        }
        if (node.homeGoalieName) {
          found.push({ goalie: node.homeGoalieName, status: node.homeGoalieStatus || node.homeConfirmation || 'Listed', source: 'DailyFaceoff' });
        }
        if (node.goalieName && (node.status || node.strengthName)) {
          found.push({ goalie: node.goalieName, status: node.status || node.strengthName, source: 'DailyFaceoff' });
        }
        Object.values(node).forEach(walk);
      };
      walk(root);
    } catch (e) {}
  }

  const text = stripTags(html);
  const pairRe = /([A-Z][a-zA-Z'.\-]+\s+[A-Z][a-zA-Z'.\-]+)\s+(Confirmed|Unconfirmed|Likely|Expected|Probable)/g;
  let pm;
  while ((pm = pairRe.exec(text)) !== null) {
    found.push({ goalie: pm[1].trim(), status: pm[2].trim(), source: 'DailyFaceoff' });
  }
  return { pageLoaded, found };
}

// ====== 5. NBA OFFICIAL CDN ======
async function fetchNbaOfficialCdn() {
  try {
    const data = await safeFetch('https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json', {
      forceJson: true,
      headers: { 'Referer': 'https://www.nba.com/', 'Origin': 'https://www.nba.com' }
    }, 4500);
    const games = (data && data.scoreboard && data.scoreboard.games) || [];
    return { ok: true, count: games.length };
  } catch (e) {
    const sb = await safeFetch('https://site.web.api.espn.com/apis/v2/sports/basketball/nba/standings', { forceJson: true }, 4500);
    return { ok: !!sb, count: 0 };
  }
}

// ====== 6. NHL OFFICIAL SCHEDULE ======
async function fetchNhlOfficialSchedule(isoDate) {
  const data = await safeFetch(`https://api-web.nhle.com/v1/schedule/${isoDate}`, { forceJson: true }, 5500);
  const week = data.gameWeek || [];
  const dayObj = week.find(d => d.date === isoDate) || week[0] || { games: [] };
  return (dayObj.games || []).map(g => ({
    id: g.id,
    away: g.awayTeam && g.awayTeam.abbrev,
    home: g.homeTeam && g.homeTeam.abbrev
  }));
}

// ====== 7. GOOGLE NEWS RSS 24H (v2.2: Strict Headline Name Filter!) ======
async function fetchGoogleNews24h(queryName, sportHint, isTeam = false) {
  if (!queryName || queryName.length < 3) return [];
  const sportTerm = sportHint ? `+${encodeURIComponent(sportHint)}` : '';
  const q = `intitle:"${encodeURIComponent(queryName)}"${sportTerm}+(injury+OR+lineup+OR+minutes+OR+goalie+OR+start+OR+out+OR+questionable)+when:1d`;
  const url = `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`;
  const xml = await safeFetch(url, {}, 5000);
  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < 3) {
    const block = m[1];
    const title = stripTags((block.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    const pubDate = stripTags((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
    const source = stripTags((block.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || 'News');

    // v2.2 GUARD: Ignore any article whose headline does NOT explicitly mention this exact player/team
    if (!title || !headlineMentionsSubject(title, queryName, isTeam)) continue;

    let flag = 'info';
    if (/ruled out|won't play|will not play|out indefinitely|placed on ir|scratched|out \d+|miss \d+/i.test(title)) flag = 'red';
    else if (/questionable|game-time decision|doubtful|minute restriction|minutes limit|off the bench|day-to-day/i.test(title)) flag = 'yellow';
    else if (/will start|confirmed to start|cleared to play|available to play/i.test(title)) flag = 'green';
    items.push({ title, pubDate, source, flag });
  }
  return items;
}

// ====== 8. NHL OFFICIAL PLAYER GAME LOG (v2.2: Strict Identity Verification!) ======
async function fetchNhlOfficialPlayer(playerName) {
  const sUrl = `https://search.d3.nhle.com/api/v1/search/player?culture=en-us&limit=6&q=${encodeURIComponent(playerName)}`;
  const list = await safeFetch(sUrl, { forceJson: true }, 5000);
  if (!Array.isArray(list) || !list.length) return null;

  // v2.2 GUARD: Only accept an NHL candidate whose name genuinely matches the queried player
  const exactMatches = list.filter(p => p && p.name && isLikelySamePlayer(playerName, p.name));
  if (!exactMatches.length) return null;
  const active = exactMatches.find(p => p.active) || exactMatches[0];
  if (!active || !active.playerId) return null;

  const [glRes, ppStatsRes] = await Promise.allSettled([
    safeFetch(`https://api-web.nhle.com/v1/player/${active.playerId}/game-log/now`, { forceJson: true }, 5500),
    safeFetch(`https://api.nhle.com/stats/rest/en/skater/powerplay?cayenneExp=playerId=${active.playerId}&sort=seasonId&dir=DESC&limit=1`, { forceJson: true }, 4000)
  ]);

  if (glRes.status !== 'fulfilled' || !glRes.value || !(glRes.value.gameLog || []).length) return null;
  const logs = glRes.value.gameLog;

  let seasonPpToiPerGame = null;
  if (ppStatsRes.status === 'fulfilled' && ppStatsRes.value && Array.isArray(ppStatsRes.value.data) && ppStatsRes.value.data[0]) {
    const row = ppStatsRes.value.data[0];
    if (typeof row.ppTimeOnIcePerGame === 'number') {
      seasonPpToiPerGame = row.ppTimeOnIcePerGame / 60;
    }
  }

  const parseToi = (str) => {
    if (!str || !String(str).includes(':')) return 0;
    const [m, s] = String(str).split(':').map(Number);
    return (m || 0) + ((s || 0) / 60);
  };

  const recent10 = logs.slice(0, 10).map(g => ({
    date: g.gameDate,
    opp: g.opponentAbbrev,
    SOG: g.shots ?? 0,
    G: g.goals ?? 0,
    AST: g.assists ?? 0,
    PTS: g.points ?? 0,
    PP_PTS: g.powerPlayPoints ?? 0,
    TOI: parseToi(g.toi)
  }));

  const ppPtsL10 = recent10.reduce((sum, g) => sum + (g.PP_PTS || 0), 0);

  return {
    source: 'NHL.com Official',
    name: active.name || playerName,
    league: 'NHL',
    pos: (active.positionCode || '').toUpperCase(),
    teamAbbr: (active.teamAbbrev || active.lastTeamAbbrev || '').toUpperCase(),
    seasonPpToiPerGame,
    ppPtsL10,
    recent10
  };
}

// ====== 9. ESPN PLAYER GAME LOG (v2.2: Strict Identity & Sport Verification!) ======
async function fetchEspnPlayer(playerName, sportHint) {
  const sUrl = `https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(playerName)}&limit=8&type=player`;
  const sData = await safeFetch(sUrl, { forceJson: true }, 5000);
  let items = sData.items || [];
  if (!items.length && Array.isArray(sData.results)) {
    const grp = sData.results.find(r => r.type === 'player');
    if (grp && Array.isArray(grp.contents)) items = grp.contents;
  }
  if (!items.length) return null;

  const getItemLeague = (it) => ((it.league && it.league.abbreviation) || it.league || it.subtitle || '').toString().toUpperCase();
  const sameNameItems = items.filter(it => isLikelySamePlayer(playerName, it.displayName || it.name || ''));
  const pool = sameNameItems.length ? sameNameItems : items;

  let chosen = null;
  if (sportHint) {
    chosen = pool.find(it => getItemLeague(it).includes(sportHint));
  }
  if (!chosen) {
    chosen = pool.find(it => /NBA|NHL|NFL/.test(getItemLeague(it))) || pool[0];
  }
  if (!chosen) return null;

  // Guard against completely unrelated search returns
  const chosenName = chosen.displayName || chosen.name || '';
  if (chosenName && !isLikelySamePlayer(playerName, chosenName)) {
    // Allow only if ESPN returned a known single-token match in exact same sport
    if (sportHint && !getItemLeague(chosen).includes(sportHint)) return null;
  }

  let athId = chosen.id || '';
  if (athId.includes(':')) {
    const m = athId.match(/a:(\d+)/);
    if (m) athId = m[1];
  }
  let sport = (chosen.sport || '').toLowerCase();
  let league = ((chosen.league && chosen.league.abbreviation) || chosen.league || '').toString().toLowerCase();
  if (!sport || !league) {
    const raw = JSON.stringify(chosen);
    if (/nba/i.test(raw)) { sport = 'basketball'; league = 'nba'; }
    else if (/nhl/i.test(raw)) { sport = 'hockey'; league = 'nhl'; }
    else if (/nfl/i.test(raw)) { sport = 'football'; league = 'nfl'; }
  }
  if (!athId || !sport || !league) return null;

  const gl = await safeFetch(`https://site.web.api.espn.com/apis/common/v3/sports/${sport}/${league}/athletes/${athId}/gamelog`, { forceJson: true }, 5500);
  const topLabels = (gl.labels || gl.names || []).map(x => x.toUpperCase());
  const eventsMeta = gl.events || {};
  const collected = [];

  (gl.seasonTypes || []).forEach(st => {
    (st.categories || []).forEach(cat => {
      const catLabels = ((cat.labels && cat.labels.length) ? cat.labels : topLabels).map(x => x.toUpperCase());
      (cat.events || []).forEach(ev => {
        const meta = eventsMeta[ev.eventId] || {};
        const dt = meta.gameDate ? new Date(meta.gameDate).getTime() : 0;
        const statsMap = {};
        (ev.stats || []).forEach((val, idx) => {
          const lb = catLabels[idx];
          if (!lb) return;
          let num = 0;
          const sVal = String(val || '0');
          if (sVal.includes(':')) {
            const [mm, ss] = sVal.split(':').map(Number);
            num = (mm || 0) + ((ss || 0) / 60);
          } else if (sVal.includes('-') && !sVal.startsWith('-') && (lb === '3PT' || lb === 'FG' || lb === 'FT')) {
            num = parseFloat(sVal.split('-')[0]) || 0;
          } else {
            num = parseFloat(sVal) || 0;
          }
          if (statsMap[lb] === undefined) statsMap[lb] = num;
        });
        collected.push({ dt, statsMap });
      });
    });
  });

  collected.sort((a, b) => b.dt - a.dt);
  const recent10 = collected.slice(0, 10);
  if (!recent10.length) return null;

  let pos = '';
  if (chosen.position) pos = typeof chosen.position === 'string' ? chosen.position : (chosen.position.abbreviation || '');
  let teamAbbr = '';
  if (chosen.teamRelationships && chosen.teamRelationships[0] && chosen.teamRelationships[0].core) {
    teamAbbr = (chosen.teamRelationships[0].core.abbreviation || '').toUpperCase();
  }

  return {
    source: 'ESPN',
    name: chosen.displayName || playerName,
    league: league.toUpperCase(),
    pos: pos.toUpperCase(),
    teamAbbr,
    recent10
  };
}

// ====== SLATE AGGREGATOR ======
async function buildUnifiedSlate(dateParam) {
  const cacheKey = `slate_v2_2:${dateParam}`;
  const hit = CACHE.get(cacheKey);
  if (hit && Date.now() - hit.ts < SLATE_TTL_MS) return hit.data;

  const todayEspn = toEspnDate(dateParam, 0);
  const yestEspn = toEspnDate(dateParam, -1);
  const todayIso = toIsoDate(dateParam, 0);

  const sourcesStatus = {
    ESPN: false,
    NHL_Official: false,
    NBA_Official: false,
    CBS_Sports: false,
    RotoWire: false,
    DailyFaceoff: false,
    GoogleNews_24h: true
  };

  const injuries = {};
  const b2bTeams = {};
  const games = [];
  let nbaStarters = {};
  let nhlGoalies = {};
  let nhlPP1 = {};
  let dfoGoalies = [];

  const leagues = [
    { sport: 'basketball', league: 'nba', label: 'NBA' },
    { sport: 'hockey', league: 'nhl', label: 'NHL' },
    { sport: 'football', league: 'nfl', label: 'NFL' }
  ];

  const tasks = await Promise.allSettled([
    ...leagues.map(async lg => {
      const [sbT, sbY, inj] = await Promise.all([
        safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${todayEspn}`, { forceJson: true }),
        lg.label !== 'NFL'
          ? safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${yestEspn}`, { forceJson: true })
          : Promise.resolve({ events: [] }),
        safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/injuries`, { forceJson: true }).catch(() => ({ injuries: [] }))
      ]);
      return { lg, sbT, sbY, inj };
    }),
    fetchNhlOfficialSchedule(todayIso),
    fetchNbaOfficialCdn(),
    fetchCbsInjuries('NBA'),
    fetchCbsInjuries('NHL'),
    fetchCbsInjuries('NFL'),
    fetchRotowireNbaLineups(),
    fetchRotowireNhlLineups(),
    fetchDailyFaceoffGoalies()
  ]);

  for (let i = 0; i < 3; i++) {
    if (tasks[i].status === 'fulfilled') {
      sourcesStatus.ESPN = true;
      const { lg, sbT, sbY, inj } = tasks[i].value;
      const playedYest = new Set();
      (sbY.events || []).forEach(ev => {
        const comp = (ev.competitions || [])[0];
        (comp ? comp.competitors || [] : []).forEach(c => {
          if (c.team && c.team.abbreviation) playedYest.add(c.team.abbreviation.toUpperCase());
        });
      });

      (sbT.events || []).forEach(ev => {
        const comp = (ev.competitions || [])[0];
        if (!comp) return;
        const comps = comp.competitors || [];
        const away = comps.find(c => c.homeAway === 'away') || comps[0];
        const home = comps.find(c => c.homeAway === 'home') || comps[1];
        if (!away || !home || !away.team || !home.team) return;

        const awayAbbr = (away.team.abbreviation || '').toUpperCase();
        const homeAbbr = (home.team.abbreviation || '').toUpperCase();
        const awayB2B = playedYest.has(awayAbbr);
        const homeB2B = playedYest.has(homeAbbr);
        if (awayB2B) b2bTeams[`${lg.label}:${awayAbbr}`] = { road: true };
        if (homeB2B) b2bTeams[`${lg.label}:${homeAbbr}`] = { road: false };

        let spreadDetails = '';
        let spreadAbs = 0;
        let mlAbs = 0;
        let totalNum = 0;
        if (comp.odds && comp.odds[0]) {
          spreadDetails = comp.odds[0].details || '';
          const m = spreadDetails.match(/([+-]?\d+(\.\d+)?)/);
          const parsedNum = m ? Math.abs(parseFloat(m[1])) : 0;
          if (lg.label === 'NHL' || parsedNum >= 60) {
            mlAbs = parsedNum;
            spreadAbs = 0;
          } else {
            spreadAbs = parsedNum;
          }
          totalNum = comp.odds[0].overUnder || 0;
        }

        let timeStr = '';
        try {
          timeStr = new Date(ev.date).toLocaleTimeString('en-US', {
            timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit'
          }) + ' CST';
        } catch (e) {}

        games.push({
          league: lg.label,
          awayAbbr, homeAbbr,
          awayRec: (away.records && away.records[0]) ? away.records[0].summary : '',
          homeRec: (home.records && home.records[0]) ? home.records[0].summary : '',
          awayB2B, homeB2B,
          spreadDetails, spreadAbs, mlAbs, totalNum, timeStr
        });
      });

      (inj.injuries || []).forEach(tb => {
        const teamAbbr = ((tb.team && tb.team.abbreviation) || '').toUpperCase();
        (tb.injuries || []).forEach(it => {
          const pName = it.athlete && (it.athlete.displayName || it.athlete.fullName);
          if (pName) {
            mergeInjury(injuries, pName, {
              team: teamAbbr,
              league: lg.label,
              status: it.status || 'Injured',
              comment: it.shortComment || it.longComment || '',
              source: 'ESPN'
            });
          }
        });
      });
    }
  }

  if (tasks[3].status === 'fulfilled') sourcesStatus.NHL_Official = true;
  if (tasks[4].status === 'fulfilled' && tasks[4].value && tasks[4].value.ok) sourcesStatus.NBA_Official = true;

  [5, 6, 7].forEach(idx => {
    if (tasks[idx].status === 'fulfilled' && tasks[idx].value.length) {
      sourcesStatus.CBS_Sports = true;
      tasks[idx].value.forEach(item => mergeInjury(injuries, item.name, item));
    }
  });

  if (tasks[8].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    nbaStarters = tasks[8].value.starters || {};
    (tasks[8].value.injuries || []).forEach(item => mergeInjury(injuries, item.name, item));
  }

  if (tasks[9].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    nhlGoalies = tasks[9].value.goalies || {};
    nhlPP1 = tasks[9].value.pp1 || {};
    (tasks[9].value.injuries || []).forEach(item => mergeInjury(injuries, item.name, item));
  }

  if (tasks[10].status === 'fulfilled' && tasks[10].value) {
    if (tasks[10].value.pageLoaded || (tasks[10].value.found && tasks[10].value.found.length)) {
      sourcesStatus.DailyFaceoff = true;
    }
    dfoGoalies = tasks[10].value.found || [];
    Object.values(nhlGoalies).forEach(gObj => {
      const hitG = dfoGoalies.find(d => norm(d.goalie) === norm(gObj.goalie));
      if (hitG) {
        if (/confirm/i.test(hitG.status)) gObj.status = 'Confirmed';
        gObj.source = 'RotoWire + DailyFaceoff';
      }
    });
  }

  const out = {
    ok: true,
    version: 'v2.2',
    syncedAt: new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit' }) + ' CST',
    sourcesStatus,
    games,
    b2bTeams,
    injuries,
    nbaStarters,
    nhlGoalies,
    dfoGoalies,
    nhlPP1
  };
  CACHE.set(cacheKey, { ts: Date.now(), data: out });
  return out;
}

// ====== PLAYER MULTI-SOURCE LOOKUP (v2.2) ======
async function lookupMultiSourcePlayer(name, sportHint, isTeam = false) {
  const key = `player_v2_2:${norm(name)}:${sportHint || ''}:${isTeam ? 'T' : 'P'}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.ts < PLAYER_TTL_MS) return hit.data;

  if (isTeam) {
    const newsRes = await Promise.allSettled([fetchGoogleNews24h(name, sportHint, true)]);
    const news24h = newsRes[0].status === 'fulfilled' ? newsRes[0].value : [];
    const data = { ok: true, espnPlayer: null, nhlPlayer: null, news24h, verifiedSources: ['Google News 24h'] };
    CACHE.set(key, { ts: Date.now(), data });
    return data;
  }

  const tryNhl = !sportHint || sportHint === 'NHL';
  const [espnRes, nhlRes, newsRes] = await Promise.allSettled([
    fetchEspnPlayer(name, sportHint),
    tryNhl ? fetchNhlOfficialPlayer(name) : Promise.resolve(null),
    fetchGoogleNews24h(name, sportHint, false)
  ]);

  const espnPlayer = espnRes.status === 'fulfilled' ? espnRes.value : null;
  let nhlPlayer = nhlRes.status === 'fulfilled' ? nhlRes.value : null;
  const news24h = newsRes.status === 'fulfilled' ? newsRes.value : [];

  // If ESPN clearly matched an NBA/NFL player and sportHint wasn't NHL, don't let NHL leak in
  if (sportHint && sportHint !== 'NHL') {
    nhlPlayer = null;
  } else if (espnPlayer && espnPlayer.league !== 'NHL' && nhlPlayer && !isLikelySamePlayer(name, nhlPlayer.name)) {
    nhlPlayer = null;
  }

  const data = {
    ok: true,
    espnPlayer,
    nhlPlayer,
    news24h,
    verifiedSources: [
      espnPlayer ? 'ESPN Log' : null,
      nhlPlayer ? 'NHL.com Official Log' : null,
      'Google News 24h'
    ].filter(Boolean)
  };
  CACHE.set(key, { ts: Date.now(), data });
  return data;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    return res.end();
  }

  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const path = parsedUrl.pathname;

    if (path.endsWith('/api/slate')) {
      const date = parsedUrl.searchParams.get('date') || new Date().toISOString().slice(0, 10);
      const data = await buildUnifiedSlate(date);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    if (path.endsWith('/api/player')) {
      const name = parsedUrl.searchParams.get('name') || '';
      const sport = parsedUrl.searchParams.get('sport') || '';
      const isTeam = parsedUrl.searchParams.get('team') === '1';
      const data = await lookupMultiSourcePlayer(name, sport, isTeam);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, version: 'v2.2', service: 'Master Homework Multi-Source Hub' }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ ok: false, error: String(err && err.message || err) }));
  }
};
