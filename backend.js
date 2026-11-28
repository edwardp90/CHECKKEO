// Multi-Source Master Homework & Matchup Intelligence Backend v3.0 (Vercel Serverless Function)
// Upgrades in v3.0:
// 1. Canonical Team Abbreviation Resolver across all 7 sources (fixes GS/GSW, NO/NOP, NY/NYK, NJ/NJD, TB/TBL, SJ/SJS, LA/LAK, UTAH/UTA, WAS/WSH).
// 2. Full Two-Team Matchup Homework Dossier attached to every game on the slate:
//    - Overall + Home/Road venue splits, Win%/Pts%, NCAAF Top-25 ranks, live Market Moneyline & Spread/Total.
//    - Per-team grouped Injuries (OUT/Doubtful vs Questionable/GTD) merged across ESPN + CBS Sports + RotoWire.
//    - NBA RotoWire 5 Projected/Confirmed Starters per team & NHL Confirmed/Expected Starting Goalies per team.
//    - Deterministic Vietnamese Game Script & Usage-Shift synthesis per matchup.
// 3. Optional /api/ai-homework endpoint (Gemini 2.5 Flash grounded on live 7-source dossier) for deep Game Script & SGP correlation reads.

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

// Canonicalize team abbreviations across ESPN / RotoWire / CBS / NHL.com
function canonTeamAbbr(league, rawAbbr) {
  const lg = String(league || '').toUpperCase();
  const a = String(rawAbbr || '').toUpperCase().trim();
  if (!a) return '';
  if (lg === 'NBA') {
    const m = {
      'GS': 'GSW', 'NO': 'NOP', 'NOR': 'NOP', 'NY': 'NYK', 'SA': 'SAS',
      'UTAH': 'UTA', 'WSH': 'WAS', 'PHO': 'PHX', 'BK': 'BKN', 'BRK': 'BKN', 'CHO': 'CHA'
    };
    return m[a] || a;
  }
  if (lg === 'NHL') {
    const m = {
      'NJ': 'NJD', 'TB': 'TBL', 'LA': 'LAK', 'SJ': 'SJS', 'UTAH': 'UTA',
      'WAS': 'WSH', 'MON': 'MTL', 'CAL': 'CGY', 'NAS': 'NSH', 'VEG': 'VGK'
    };
    return m[a] || a;
  }
  if (lg === 'NFL') {
    const m = {
      'WSH': 'WAS', 'JAC': 'JAX', 'ARZ': 'ARI', 'BLT': 'BAL', 'CLV': 'CLE', 'HST': 'HOU', 'LA': 'LAR'
    };
    return m[a] || a;
  }
  return a;
}

const TEAM_NAME_TO_ABBR = {
  NBA: {
    'atlanta hawks': 'ATL', 'boston celtics': 'BOS', 'brooklyn nets': 'BKN', 'charlotte hornets': 'CHA',
    'chicago bulls': 'CHI', 'cleveland cavaliers': 'CLE', 'dallas mavericks': 'DAL', 'denver nuggets': 'DEN',
    'detroit pistons': 'DET', 'golden state warriors': 'GSW', 'houston rockets': 'HOU', 'indiana pacers': 'IND',
    'la clippers': 'LAC', 'los angeles clippers': 'LAC', 'los angeles lakers': 'LAL', 'memphis grizzlies': 'MEM',
    'miami heat': 'MIA', 'milwaukee bucks': 'MIL', 'minnesota timberwolves': 'MIN', 'new orleans pelicans': 'NOP',
    'new york knicks': 'NYK', 'oklahoma city thunder': 'OKC', 'orlando magic': 'ORL', 'philadelphia 76ers': 'PHI',
    'phoenix suns': 'PHX', 'portland trail blazers': 'POR', 'sacramento kings': 'SAC', 'san antonio spurs': 'SAS',
    'toronto raptors': 'TOR', 'utah jazz': 'UTA', 'washington wizards': 'WAS'
  },
  NHL: {
    'anaheim ducks': 'ANA', 'boston bruins': 'BOS', 'buffalo sabres': 'BUF', 'calgary flames': 'CGY',
    'carolina hurricanes': 'CAR', 'chicago blackhawks': 'CHI', 'colorado avalanche': 'COL', 'columbus blue jackets': 'CBJ',
    'dallas stars': 'DAL', 'detroit red wings': 'DET', 'edmonton oilers': 'EDM', 'florida panthers': 'FLA',
    'los angeles kings': 'LAK', 'minnesota wild': 'MIN', 'montreal canadiens': 'MTL', 'nashville predators': 'NSH',
    'new jersey devils': 'NJD', 'new york islanders': 'NYI', 'new york rangers': 'NYR', 'ottawa senators': 'OTT',
    'philadelphia flyers': 'PHI', 'pittsburgh penguins': 'PIT', 'san jose sharks': 'SJS', 'seattle kraken': 'SEA',
    'st louis blues': 'STL', 'tampa bay lightning': 'TBL', 'toronto maple leafs': 'TOR', 'utah hockey club': 'UTA',
    'utah mammoth': 'UTA', 'vancouver canucks': 'VAN', 'vegas golden knights': 'VGK', 'washington capitals': 'WSH',
    'winnipeg jets': 'WPG'
  },
  NFL: {
    'arizona cardinals': 'ARI', 'atlanta falcons': 'ATL', 'baltimore ravens': 'BAL', 'buffalo bills': 'BUF',
    'carolina panthers': 'CAR', 'chicago bears': 'CHI', 'cincinnati bengals': 'CIN', 'cleveland browns': 'CLE',
    'dallas cowboys': 'DAL', 'denver broncos': 'DEN', 'detroit lions': 'DET', 'green bay packers': 'GB',
    'houston texans': 'HOU', 'indianapolis colts': 'IND', 'jacksonville jaguars': 'JAX', 'kansas city chiefs': 'KC',
    'las vegas raiders': 'LV', 'los angeles chargers': 'LAC', 'los angeles rams': 'LAR', 'miami dolphins': 'MIA',
    'minnesota vikings': 'MIN', 'new england patriots': 'NE', 'new orleans saints': 'NO', 'new york giants': 'NYG',
    'new york jets': 'NYJ', 'philadelphia eagles': 'PHI', 'pittsburgh steelers': 'PIT', 'san francisco 49ers': 'SF',
    'seattle seahawks': 'SEA', 'tampa bay buccaneers': 'TB', 'tennessee titans': 'TEN', 'washington commanders': 'WAS'
  }
};

function resolveTeamAbbrFromName(league, displayName) {
  const lg = String(league || '').toUpperCase();
  const n = norm(displayName);
  if (!n) return '';
  const dict = TEAM_NAME_TO_ABBR[lg] || {};
  if (dict[n]) return dict[n];
  for (const [k, v] of Object.entries(dict)) {
    if (k.endsWith(' ' + n) || n.includes(k)) return v;
  }
  return '';
}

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

    const lastMatch = (qLast === cLast) || (qTokens.slice(1).join('') === cTokens.slice(1).join(''));
    if (!lastMatch) return false;

    const qFirstJoined = qTokens.slice(0, -1).join('');
    const cFirstJoined = cTokens.slice(0, -1).join('');
    if (qFirst === cFirst || qFirstJoined === cFirstJoined) return true;
    if (qFirst.length >= 3 && cFirst.length >= 3 && (cFirst.startsWith(qFirst) || qFirst.startsWith(cFirst))) return true;
    if (qFirstJoined.length === 2 && cFirstJoined === qFirstJoined) return true;
    return false;
  }
  return false;
}

function headlineMentionsSubject(title, queryName, isTeam = false) {
  const nTitle = norm(title);
  const cTitle = compactStr(title);
  const qTokens = stripSuffixTokens(norm(queryName));
  if (!nTitle || !qTokens.length) return false;

  if (isTeam) {
    const fullTeam = qTokens.join(' ');
    if (nTitle.includes(fullTeam)) return true;
    const twoWordNicknames = ['maple leafs', 'red wings', 'blue jackets', 'golden knights', 'trail blazers'];
    for (const tw of twoWordNicknames) {
      if (fullTeam.includes(tw) && nTitle.includes(tw)) return true;
    }
    const lastWord = qTokens[qTokens.length - 1];
    if (lastWord.length >= 4 && new RegExp(`\\b${lastWord}\\b`, 'i').test(nTitle)) return true;
    return false;
  }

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
  const s = String(status || '').toLowerCase().trim();
  if (!s || /^(active|available|cleared|healthy|playing|normal|full)$/.test(s)) return 0;
  if (/\b(out|ir|injured reserve|pup|nfi|suspended|inactive|scratched)\b/.test(s)) return 4;
  if (/\bdoubtful\b/.test(s)) return 3;
  if (/\b(questionable|gtd|game-time|day-to-day|dtd|may not play|ques|unspecified)\b/.test(s)) return 2;
  if (/\b(probable|prob)\b/.test(s)) return 1;
  return 0;
}

function mergeInjury(map, teamMap, rawName, info) {
  const k = norm(rawName);
  if (!k || k.length < 3) return;
  // v3.2 FIX: Never flag players whose status is "Active" / healthy (rank 0) as injured!
  if (severityRank(info.status) === 0) return;
  const lg = (info.league || '').toUpperCase();
  const canonTeam = canonTeamAbbr(lg, info.team || '');

  let entry = map[k];
  if (!entry) {
    entry = {
      name: rawName,
      pos: info.pos || '',
      team: canonTeam,
      league: lg,
      status: info.status || 'Injured',
      comment: info.comment || '',
      sources: [info.source]
    };
    map[k] = entry;
  } else {
    if (!entry.sources.includes(info.source)) entry.sources.push(info.source);
    if (severityRank(info.status) > severityRank(entry.status)) entry.status = info.status;
    if (info.comment && (!entry.comment || info.comment.length > entry.comment.length)) entry.comment = info.comment;
    if (!entry.team && canonTeam) entry.team = canonTeam;
    if (!entry.league && lg) entry.league = lg;
    if (!entry.pos && info.pos) entry.pos = info.pos;
  }

  // Also index into per-team injury roster if team & league are known
  if (entry.league && entry.team && teamMap) {
    const tk = `${entry.league}:${entry.team}`;
    if (!teamMap[tk]) teamMap[tk] = {};
    teamMap[tk][k] = entry;
  }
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

function parseRecordWinPct(summary, league) {
  if (!summary) return null;
  const nums = String(summary).split('-').map(x => parseInt(x, 10)).filter(n => !Number.isNaN(n));
  if (nums.length < 2) return null;
  const w = nums[0], l = nums[1], ot = nums[2] || 0;
  const gp = w + l + ot;
  if (gp <= 0) return null;
  if (league === 'NHL' && nums.length >= 3) return (w + 0.5 * ot) / gp;
  return (w + 0.5 * ot) / gp;
}

function parseRecordGames(summary) {
  if (!summary) return 0;
  const nums = String(summary).split('-').map(x => parseInt(x, 10)).filter(n => !Number.isNaN(n));
  return nums.reduce((a, b) => a + b, 0);
}

// ====== 1. CBS SPORTS INJURIES (v3.0: Team-Aware!) ======
async function fetchCbsInjuries(league) {
  const lg = league.toUpperCase();
  const path = league.toLowerCase();
  const html = await safeFetch(`https://www.cbssports.com/${path}/injuries/`, {}, 6000);
  const items = [];

  // Split by team blocks so we capture the team abbreviation from /nba/teams/ORL/...
  const chunks = html.split(/class="TeamLogoNameLockup/i);
  for (let cIdx = 1; cIdx < chunks.length; cIdx++) {
    const blk = chunks[cIdx];
    const tmMatch = blk.match(new RegExp(`/${path}/teams/([A-Z]{2,4})/`, 'i'));
    const rawTeam = tmMatch ? tmMatch[1].toUpperCase() : '';
    const team = canonTeamAbbr(lg, rawTeam);

    const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let m;
    while ((m = rowRe.exec(blk)) !== null) {
      const rowHtml = m[1];
      if (!/CellPlayerName--long/i.test(rowHtml)) continue;
      const nameMatch = rowHtml.match(/CellPlayerName--long[^>]*>([\s\S]*?)<\/span>/i);
      const tds = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => stripTags(x[1]));
      const pName = nameMatch ? stripTags(nameMatch[1]) : '';
      if (pName && tds.length >= 4) {
        const pos = tds[1] && tds[1].length <= 4 ? tds[1] : '';
        const statusText = tds[tds.length - 1] || '';
        let st = 'Day-To-Day';
        if (/out for season|out indefinitely|expected to be out|ir|injured reserve/i.test(statusText)) st = 'Out';
        else if (/doubtful/i.test(statusText)) st = 'Doubtful';
        else if (/questionable|game time decision/i.test(statusText)) st = 'Questionable';
        items.push({
          name: pName,
          pos,
          team,
          league: lg,
          status: st,
          comment: `${tds[tds.length - 2] || ''} — ${statusText}`.trim(),
          source: 'CBS Sports'
        });
      }
    }
  }
  return items;
}

// ====== 2. ROTOWIRE NBA LINEUPS ======
async function fetchRotowireNbaLineups() {
  const html = await safeFetch('https://www.rotowire.com/basketball/nba-lineups.php', {}, 6500);
  const starters = {};
  const teamStarters = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nba/i).slice(1);
  for (const blk of blocks) {
    const isConfirmed = /Confirmed Lineup/i.test(blk);
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => canonTeamAbbr('NBA', x[1]));
    const listBlocks = blk.split(/class="lineup__list/i).slice(1);

    listBlocks.forEach((lb, idx) => {
      const team = teamAbbrs[idx] || '';
      if (team && !teamStarters[team]) teamStarters[team] = [];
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
          const sObj = { name: pName, pos, team, confirmed: isConfirmed };
          starters[norm(pName)] = sObj;
          if (team) teamStarters[team].push(sObj);
          count++;
        }
        if (injTag) {
          let st = injTag;
          if (/^q|ques/i.test(injTag)) st = 'Questionable';
          else if (/^d|doub/i.test(injTag)) st = 'Doubtful';
          else if (/out|ofs|inj/i.test(injTag)) st = 'Out';
          else if (/gtd/i.test(injTag)) st = 'GTD';
          injuries.push({ name: pName, pos, team, league: 'NBA', status: st, comment: `RotoWire Lineup tag: ${injTag}`, source: 'RotoWire' });
        }
      }
    });
  }
  return { starters, teamStarters, injuries };
}

// ====== 3. ROTOWIRE NHL LINEUPS (v3.0: Canonical Abbr + Team-Linked Injuries!) ======
async function fetchRotowireNhlLineups() {
  const html = await safeFetch('https://www.rotowire.com/hockey/nhl-lineups.php', {}, 6500);
  const goalies = {};
  const pp1 = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nhl/i).slice(1);
  for (const blk of blocks) {
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => canonTeamAbbr('NHL', x[1]));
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

    const listBlocks = blk.split(/class="lineup__list/i).slice(1);
    listBlocks.forEach((lb, idx) => {
      const tm = teamAbbrs[idx] || '';
      const liRe = /<li[^>]*lineup__player[^>]*>([\s\S]*?)<\/li>/gi;
      let lm;
      while ((lm = liRe.exec(lb)) !== null) {
        const inner = lm[1];
        const injMatch = inner.match(/lineup__inj[^>]*>([^<]+)</i);
        if (injMatch) {
          const nm = extractAnchorPlayerName(inner);
          const tg = stripTags(injMatch[1]);
          if (nm) {
            injuries.push({
              name: nm,
              team: tm,
              league: 'NHL',
              status: /ir|out/i.test(tg) ? 'Out' : 'Day-To-Day',
              comment: `RotoWire NHL: ${tg}`,
              source: 'RotoWire'
            });
          }
        }
      }
    });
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
    away: canonTeamAbbr('NHL', g.awayTeam && g.awayTeam.abbrev),
    home: canonTeamAbbr('NHL', g.homeTeam && g.homeTeam.abbrev)
  }));
}

// ====== 7. GOOGLE NEWS RSS 24H ======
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

    if (!title || !headlineMentionsSubject(title, queryName, isTeam)) continue;

    let flag = 'info';
    if (/ruled out|won't play|will not play|out indefinitely|placed on ir|scratched|out \d+|miss \d+/i.test(title)) flag = 'red';
    else if (/questionable|game-time decision|doubtful|minute restriction|minutes limit|off the bench|day-to-day/i.test(title)) flag = 'yellow';
    else if (/will start|confirmed to start|cleared to play|available to play/i.test(title)) flag = 'green';
    items.push({ title, pubDate, source, flag });
  }
  return items;
}

// ====== 8. NHL OFFICIAL PLAYER GAME LOG ======
async function fetchNhlOfficialPlayer(playerName) {
  const sUrl = `https://search.d3.nhle.com/api/v1/search/player?culture=en-us&limit=6&q=${encodeURIComponent(playerName)}`;
  const list = await safeFetch(sUrl, { forceJson: true }, 5000);
  if (!Array.isArray(list) || !list.length) return null;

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
    opp: canonTeamAbbr('NHL', g.opponentAbbrev),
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
    teamAbbr: canonTeamAbbr('NHL', active.teamAbbrev || active.lastTeamAbbrev || ''),
    seasonPpToiPerGame,
    ppPtsL10,
    recent10
  };
}

// ====== 9. ESPN PLAYER GAME LOG ======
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
  if (sportHint) chosen = pool.find(it => getItemLeague(it).includes(sportHint));
  if (!chosen) chosen = pool.find(it => /NBA|NHL|NFL|NCAAF|COLLEGE-FOOTBALL/.test(getItemLeague(it))) || pool[0];
  if (!chosen) return null;

  const chosenName = chosen.displayName || chosen.name || '';
  if (chosenName && !isLikelySamePlayer(playerName, chosenName)) {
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
  const topNames = (gl.names || []).map(x => x.toLowerCase());
  const eventsMeta = gl.events || {};
  const byEventMap = new Map();

  (gl.seasonTypes || []).forEach(st => {
    // Skip preseason logs if regular/postseason logs exist
    if (/preseason/i.test(st.displayName || st.name || '')) return;
    (st.categories || []).forEach(cat => {
      const catName = String(cat.name || cat.displayName || '').toLowerCase();
      const catLabels = ((cat.labels && cat.labels.length) ? cat.labels : topLabels).map(x => x.toUpperCase());
      const catNames = ((cat.names && cat.names.length) ? cat.names : topNames).map(x => x.toLowerCase());

      // Detect NFL stat category even when ESPN nests passing/rushing/receiving inside a single stats array or separate categories
      const joinedLabels = catLabels.join(',');
      const isPassCat = /pass/.test(catName) || (sport === 'football' && (joinedLabels.includes('CMP') || joinedLabels.includes('C/ATT') || joinedLabels.includes('QBR') || joinedLabels.includes('RTG')));
      const isRushCat = !isPassCat && (/rush/.test(catName) || (sport === 'football' && joinedLabels.includes('CAR')));
      const isRecCat = !isPassCat && !isRushCat && (/receiv/.test(catName) || (sport === 'football' && (joinedLabels.includes('REC') || joinedLabels.includes('TGTS'))));
      const isDefCat = /defens/.test(catName) || (sport === 'football' && (joinedLabels.includes('TOT') || joinedLabels.includes('SOLO')));

      (cat.events || []).forEach(ev => {
        const evId = String(ev.eventId || Math.random());
        const meta = eventsMeta[evId] || {};
        const dt = meta.gameDate ? new Date(meta.gameDate).getTime() : 0;
        if (!byEventMap.has(evId)) {
          byEventMap.set(evId, { dt, statsMap: {} });
        }
        const statsMap = byEventMap.get(evId).statsMap;

        let curSection = isPassCat ? 'PASS' : (isRushCat ? 'RUSH' : (isRecCat ? 'REC' : (isDefCat ? 'DEF' : '')));

        (ev.stats || []).forEach((val, idx) => {
          const lb = catLabels[idx];
          const nm = catNames[idx] || '';
          if (!lb) return;

          // If ESPN flattens multiple football sections into one row (e.g. WR/RB has REC..TD then CAR..TD, or QB has CMP..TD then CAR..TD), switch section dynamically!
          if (sport === 'football') {
            if (lb === 'CMP' || lb === 'C/ATT' || /passing/i.test(nm)) curSection = 'PASS';
            else if (lb === 'CAR' || /rushing/i.test(nm)) curSection = 'RUSH';
            else if (lb === 'REC' || lb === 'TGTS' || /receiving/i.test(nm)) curSection = 'REC';
            else if (lb === 'TOT' || lb === 'SOLO' || /tackles/i.test(nm)) curSection = 'DEF';
          }

          let num = 0;
          const sVal = String(val ?? '0');
          if (sVal.includes(':')) {
            const [mm, ss] = sVal.split(':').map(Number);
            num = (mm || 0) + ((ss || 0) / 60);
          } else if ((sVal.includes('-') || sVal.includes('/')) && !sVal.startsWith('-') && (lb === '3PT' || lb === 'FG' || lb === 'FT' || lb === 'C/ATT')) {
            const parts = sVal.split(/[-/]/).map(x => parseFloat(x) || 0);
            num = parts[0];
            if (lb === 'C/ATT' && parts.length >= 2) {
              statsMap.PASS_COMP = parts[0];
              statsMap.PASS_ATT = parts[1];
            }
          } else {
            num = parseFloat(sVal) || 0;
          }

          if (sport === 'football') {
            if (curSection === 'PASS') {
              if (lb === 'CMP') statsMap.PASS_COMP = num;
              else if (lb === 'ATT') statsMap.PASS_ATT = num;
              else if (lb === 'YDS') statsMap.PASS_YDS = num;
              else if (lb === 'TD') statsMap.PASS_TD = num;
              else if (lb === 'INT') statsMap.PASS_INT = num;
            } else if (curSection === 'RUSH') {
              if (lb === 'CAR' || lb === 'ATT') statsMap.RUSH_ATT = num;
              else if (lb === 'YDS') statsMap.RUSH_YDS = num;
              else if (lb === 'TD') statsMap.RUSH_TD = num;
            } else if (curSection === 'REC') {
              if (lb === 'REC') statsMap.REC = num;
              else if (lb === 'TGTS' || lb === 'TGT') statsMap.TARGETS = num;
              else if (lb === 'YDS') statsMap.REC_YDS = num;
              else if (lb === 'TD') statsMap.REC_TD = num;
            } else if (curSection === 'DEF') {
              if (lb === 'TOT' || lb === 'COMB') statsMap.TACKLES = num;
              else if (lb === 'SACK' || lb === 'SACKS') statsMap.SACKS = num;
              else if (lb === 'INT') statsMap.DEF_INT = num;
            }
          }

          if (statsMap[lb] === undefined) statsMap[lb] = num;
        });
      });
    });
  });

  // Compute NFL combo & Anytime TD totals per game
  const collected = [...byEventMap.values()];
  if (sport === 'football') {
    collected.forEach(g => {
      const m = g.statsMap;
      if (m.RUSH_YDS !== undefined || m.REC_YDS !== undefined) {
        m.RUSH_REC_YDS = (m.RUSH_YDS || 0) + (m.REC_YDS || 0);
      }
      m.ANYTIME_TD = (m.RUSH_TD || 0) + (m.REC_TD || 0);
    });
  }

  collected.sort((a, b) => b.dt - a.dt);
  const recent10 = collected.slice(0, 10);
  if (!recent10.length) return null;

  let pos = '';
  if (chosen.position) pos = typeof chosen.position === 'string' ? chosen.position : (chosen.position.abbreviation || '');
  let rawTeamAbbr = '';
  if (chosen.teamRelationships && chosen.teamRelationships[0] && chosen.teamRelationships[0].core) {
    rawTeamAbbr = (chosen.teamRelationships[0].core.abbreviation || '').toUpperCase();
  }
  const lgUpper = league.toUpperCase();

  return {
    source: 'ESPN',
    name: chosen.displayName || playerName,
    league: lgUpper,
    pos: pos.toUpperCase(),
    teamAbbr: canonTeamAbbr(lgUpper, rawTeamAbbr),
    recent10
  };
}

// ====== 10. PRE-COMPUTE MASTER HOMEWORK DOSSIER PER GAME (v3.0) ======
function synthesizeGameHomework(g, teamInjuries, nbaTeamStarters, nhlGoalies) {
  const lg = g.league;
  const awayKey = `${lg}:${g.awayAbbr}`;
  const homeKey = `${lg}:${g.homeAbbr}`;

  const awayInjList = Object.values(teamInjuries[awayKey] || {}).sort((a, b) => severityRank(b.status) - severityRank(a.status));
  const homeInjList = Object.values(teamInjuries[homeKey] || {}).sort((a, b) => severityRank(b.status) - severityRank(a.status));

  const awayOut = awayInjList.filter(x => severityRank(x.status) >= 3).slice(0, 5).map(x => ({ name: x.name, pos: x.pos, status: x.status }));
  const awayQ = awayInjList.filter(x => severityRank(x.status) === 2).slice(0, 4).map(x => ({ name: x.name, pos: x.pos, status: x.status }));
  const homeOut = homeInjList.filter(x => severityRank(x.status) >= 3).slice(0, 5).map(x => ({ name: x.name, pos: x.pos, status: x.status }));
  const homeQ = homeInjList.filter(x => severityRank(x.status) === 2).slice(0, 4).map(x => ({ name: x.name, pos: x.pos, status: x.status }));

  const awayGoalie = lg === 'NHL' ? (nhlGoalies[g.awayAbbr] || null) : null;
  const homeGoalie = lg === 'NHL' ? (nhlGoalies[g.homeAbbr] || null) : null;
  const awayStarters = lg === 'NBA' ? (nbaTeamStarters[g.awayAbbr] || []).map(s => s.name) : [];
  const homeStarters = lg === 'NBA' ? (nbaTeamStarters[g.homeAbbr] || []).map(s => s.name) : [];

  // Build deterministic Game Script & Usage Shift read
  const scriptParts = [];
  if (lg === 'NBA') {
    if (g.totalNum >= 233) scriptParts.push(`Nhịp nhanh/điểm cao (O/U ${g.totalNum})`);
    else if (g.totalNum > 0 && g.totalNum <= 216.5) scriptParts.push(`Nhịp chậm/thiên thủ (O/U ${g.totalNum})`);
    else if (g.totalNum > 0) scriptParts.push(`Nhịp tiêu chuẩn (O/U ${g.totalNum})`);

    if (g.spreadAbs >= 10.5) scriptParts.push(`Chênh lệch sâu (${g.spreadDetails}) -> rủi ro Blowout rút starter Q4; ưu tiên Alt Spread vừa phải & Under chỉ số phụ`);
    else if (g.spreadAbs > 0 && g.spreadAbs <= 5.5) scriptParts.push(`Thế trận giằng co (${g.spreadDetails}) -> trụ cột dự kiến cày trọn 34–37p`);
    else if (g.spreadDetails) scriptParts.push(`Cửa trên cầm nhịp (${g.spreadDetails})`);
  } else if (lg === 'NHL') {
    if (g.totalNum >= 6.5) scriptParts.push(`Thế trận cởi mở nhiều SOG (O/U ${g.totalNum})`);
    else if (g.totalNum > 0 && g.totalNum <= 5.5) scriptParts.push(`Đấu thủ môn chặt chẽ (O/U ${g.totalNum})`);
    else if (g.totalNum > 0) scriptParts.push(`Nhịp cân bằng (O/U ${g.totalNum})`);

    if (g.mlAbs >= 240) scriptParts.push(`Cửa trên sâu (${g.spreadDetails}) -> dễ dẫn sớm giảm sút hiệp 3 (Score Effects)`);
    else if (g.spreadDetails) scriptParts.push(`Tỷ lệ thị trường: ${g.spreadDetails}`);
  } else {
    // NFL & NCAAF
    if (g.spreadAbs >= 10) scriptParts.push(`Chấp sâu (${g.spreadDetails}) -> đội dẫn chạy bóng đốt giờ hiệp 2, đội thua buộc ném đuổi`);
    else if (g.spreadAbs > 0) scriptParts.push(`Thế trận bám đuổi (${g.spreadDetails}) -> số khóa 3 & 7 quyết định`);
    if (g.totalNum >= 51.5) scriptParts.push(`Kịch bản đôi công điểm cao (O/U ${g.totalNum})`);
    else if (g.totalNum > 0 && g.totalNum <= 40.5) scriptParts.push(`Kịch bản Low-scoring thiên thủ/chạy bộ (O/U ${g.totalNum})`);
  }

  if (awayOut.length || homeOut.length) {
    const shiftNotes = [];
    if (awayOut.length) shiftNotes.push(`${g.awayAbbr} vắng ${awayOut.slice(0, 2).map(p => p.name).join(', ')}`);
    if (homeOut.length) shiftNotes.push(`${g.homeAbbr} vắng ${homeOut.slice(0, 2).map(p => p.name).join(', ')}`);
    scriptParts.push(`Dịch chuyển Usage: ${shiftNotes.join(' · ')}`);
  }

  return {
    awayOut, awayQ, homeOut, homeQ,
    awayGoalie, homeGoalie,
    awayStarters, homeStarters,
    scriptRead: scriptParts.join(' · ') || 'Đối chiếu đội hình xuất phát & biến động line trước giờ bóng lăn.'
  };
}

// ====== SLATE AGGREGATOR v3.0 ======
async function buildUnifiedSlate(dateParam) {
  const cacheKey = `slate_v3_2:${dateParam}`;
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
  const teamInjuries = {};
  const b2bTeams = {};
  const games = [];
  let nbaStarters = {};
  let nbaTeamStarters = {};
  let nhlGoalies = {};
  let nhlPP1 = {};
  let dfoGoalies = [];

  const leagues = [
    { sport: 'basketball', league: 'nba', label: 'NBA' },
    { sport: 'hockey', league: 'nhl', label: 'NHL' },
    { sport: 'football', league: 'nfl', label: 'NFL' },
    { sport: 'football', league: 'college-football', label: 'NCAAF' }
  ];

  const tasks = await Promise.allSettled([
    ...leagues.map(async lg => {
      const extraLimit = lg.label === 'NCAAF' ? '&groups=80&limit=100' : '';
      const checkB2B = (lg.label === 'NBA' || lg.label === 'NHL');
      const [sbT, sbY, inj] = await Promise.all([
        safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${todayEspn}${extraLimit}`, { forceJson: true }),
        checkB2B
          ? safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${yestEspn}`, { forceJson: true })
          : Promise.resolve({ events: [] }),
        lg.label !== 'NCAAF'
          ? safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/injuries`, { forceJson: true }).catch(() => ({ injuries: [] }))
          : Promise.resolve({ injuries: [] })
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

  for (let i = 0; i < 4; i++) {
    if (tasks[i].status === 'fulfilled') {
      sourcesStatus.ESPN = true;
      const { lg, sbT, sbY, inj } = tasks[i].value;
      const playedYest = new Set();
      (sbY.events || []).forEach(ev => {
        const comp = (ev.competitions || [])[0];
        (comp ? comp.competitors || [] : []).forEach(c => {
          if (c.team && c.team.abbreviation) {
            playedYest.add(canonTeamAbbr(lg.label, c.team.abbreviation));
          }
        });
      });

      (sbT.events || []).forEach(ev => {
        const comp = (ev.competitions || [])[0];
        if (!comp) return;
        const comps = comp.competitors || [];
        const away = comps.find(c => c.homeAway === 'away') || comps[0];
        const home = comps.find(c => c.homeAway === 'home') || comps[1];
        if (!away || !home || !away.team || !home.team) return;

        const awayAbbr = canonTeamAbbr(lg.label, away.team.abbreviation || '');
        const homeAbbr = canonTeamAbbr(lg.label, home.team.abbreviation || '');
        const awayB2B = playedYest.has(awayAbbr);
        const homeB2B = playedYest.has(homeAbbr);
        if (awayB2B) b2bTeams[`${lg.label}:${awayAbbr}`] = { road: true };
        if (homeB2B) b2bTeams[`${lg.label}:${homeAbbr}`] = { road: false };

        // Extract overall + venue records (Road split for away, Home split for home)
        const awayRecs = away.records || [];
        const homeRecs = home.records || [];
        const awayOverall = (awayRecs.find(r => r.type === 'total') || awayRecs[0] || {}).summary || '';
        const homeOverall = (homeRecs.find(r => r.type === 'total') || homeRecs[0] || {}).summary || '';
        const awayRoadSplit = (awayRecs.find(r => /road|away/i.test(r.type || r.name || '')) || {}).summary || '';
        const homeHomeSplit = (homeRecs.find(r => /home/i.test(r.type || r.name || '')) || {}).summary || '';

        const awayRank = (away.curatedRank && away.curatedRank.current && away.curatedRank.current <= 25) ? away.curatedRank.current : null;
        const homeRank = (home.curatedRank && home.curatedRank.current && home.curatedRank.current <= 25) ? home.curatedRank.current : null;

        let spreadDetails = '';
        let spreadAbs = 0;
        let mlAbs = 0;
        let totalNum = 0;
        let favAbbr = '';
        let awayML = null;
        let homeML = null;

        if (comp.odds && comp.odds[0]) {
          const oddObj = comp.odds[0];
          spreadDetails = oddObj.details || '';
          const m = spreadDetails.match(/([+-]?\d+(\.\d+)?)/);
          const parsedNum = m ? Math.abs(parseFloat(m[1])) : 0;
          const fm = spreadDetails.match(/^([A-Z]{2,5})\s+[+-]?\d/i);
          if (fm) favAbbr = canonTeamAbbr(lg.label, fm[1]);

          if (oddObj.awayTeamOdds && typeof oddObj.awayTeamOdds.moneyLine === 'number') awayML = oddObj.awayTeamOdds.moneyLine;
          if (oddObj.homeTeamOdds && typeof oddObj.homeTeamOdds.moneyLine === 'number') homeML = oddObj.homeTeamOdds.moneyLine;

          if (lg.label === 'NHL' || parsedNum >= 60) {
            mlAbs = parsedNum;
            spreadAbs = 0;
            if (favAbbr && mlAbs >= 100) {
              if (favAbbr === awayAbbr && awayML === null) awayML = -mlAbs;
              if (favAbbr === homeAbbr && homeML === null) homeML = -mlAbs;
            }
          } else {
            spreadAbs = parsedNum;
          }
          totalNum = oddObj.overUnder || 0;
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
          awayName: away.team.displayName || away.team.shortDisplayName || '',
          homeName: home.team.displayName || home.team.shortDisplayName || '',
          awayLoc: away.team.location || away.team.shortDisplayName || '',
          homeLoc: home.team.location || home.team.shortDisplayName || '',
          awayRec: awayOverall,
          homeRec: homeOverall,
          awaySplit: awayRoadSplit,
          homeSplit: homeHomeSplit,
          awayWinPct: parseRecordWinPct(awayOverall, lg.label),
          homeWinPct: parseRecordWinPct(homeOverall, lg.label),
          awayRoadPct: parseRecordGames(awayRoadSplit) >= 4 ? parseRecordWinPct(awayRoadSplit, lg.label) : null,
          homeHomePct: parseRecordGames(homeHomeSplit) >= 4 ? parseRecordWinPct(homeHomeSplit, lg.label) : null,
          awayRank, homeRank,
          awayB2B, homeB2B,
          favAbbr, spreadDetails, spreadAbs, mlAbs, awayML, homeML, totalNum, timeStr
        });
      });

      // Parse ESPN injuries (resolving team abbr from tb.team.abbreviation OR tb.displayName!)
      (inj.injuries || []).forEach(tb => {
        let rawAbbr = (tb.team && tb.team.abbreviation) || '';
        if (!rawAbbr && tb.displayName) {
          rawAbbr = resolveTeamAbbrFromName(lg.label, tb.displayName);
        }
        const teamAbbr = canonTeamAbbr(lg.label, rawAbbr);
        (tb.injuries || []).forEach(it => {
          const pName = it.athlete && (it.athlete.displayName || it.athlete.fullName);
          const pos = (it.athlete && it.athlete.position && it.athlete.position.abbreviation) || '';
          if (pName) {
            mergeInjury(injuries, teamInjuries, pName, {
              pos,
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

  if (tasks[4].status === 'fulfilled') sourcesStatus.NHL_Official = true;
  if (tasks[5].status === 'fulfilled' && tasks[5].value && tasks[5].value.ok) sourcesStatus.NBA_Official = true;

  [6, 7, 8].forEach(idx => {
    if (tasks[idx].status === 'fulfilled' && tasks[idx].value.length) {
      sourcesStatus.CBS_Sports = true;
      tasks[idx].value.forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
    }
  });

  if (tasks[9].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    nbaStarters = tasks[9].value.starters || {};
    nbaTeamStarters = tasks[9].value.teamStarters || {};
    (tasks[9].value.injuries || []).forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
  }

  if (tasks[10].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    nhlGoalies = tasks[10].value.goalies || {};
    nhlPP1 = tasks[10].value.pp1 || {};
    (tasks[10].value.injuries || []).forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
  }

  if (tasks[11].status === 'fulfilled' && tasks[11].value) {
    if (tasks[11].value.pageLoaded || (tasks[11].value.found && tasks[11].value.found.length)) {
      sourcesStatus.DailyFaceoff = true;
    }
    dfoGoalies = tasks[11].value.found || [];
    Object.values(nhlGoalies).forEach(gObj => {
      const hitG = dfoGoalies.find(d => norm(d.goalie) === norm(gObj.goalie));
      if (hitG) {
        if (/confirm/i.test(hitG.status)) gObj.status = 'Confirmed';
        gObj.source = 'RotoWire + DailyFaceoff';
      }
    });
  }

  // Attach full Two-Team Master Homework Dossier to every game on the slate!
  games.forEach(g => {
    g.homework = synthesizeGameHomework(g, teamInjuries, nbaTeamStarters, nhlGoalies);
  });

  const out = {
    ok: true,
    version: 'v3.2',
    aiServerReady: !!process.env.GEMINI_API_KEY,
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

// ====== PLAYER MULTI-SOURCE LOOKUP ======
async function lookupMultiSourcePlayer(name, sportHint, isTeam = false) {
  const key = `player_v3_2:${norm(name)}:${sportHint || ''}:${isTeam ? 'T' : 'P'}`;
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

// ====== DYNAMIC GEMINI MODEL DISCOVERY & DEEP AI HOMEWORK ENGINE (v3.1 — Zero 404!) ======
const MODEL_LIST_CACHE = new Map();
const MODEL_TTL_MS = 30 * 60 * 1000;

function scoreGeminiModelName(fullName) {
  const id = String(fullName || '').replace(/^models\//, '').toLowerCase();
  if (!id.startsWith('gemini-')) return -999;
  if (/tts|image|imagen|veo|embedding|aqa|robotics|computer-use|audio|learnlm|gemma|bisheng/.test(id)) return -999;

  let score = 0;
  // Prefer standard Flash models first (fast + multimodal + generous Free Tier quota)
  if (id.includes('flash') && !id.includes('lite') && !id.includes('8b')) score += 100;
  else if (id.includes('flash-lite') || id.includes('lite')) score += 75;
  else if (id.includes('pro')) score += 50;
  else score += 20;

  // Version bonus: 3.x > 2.5 > 2.0 > latest > 1.5
  if (/gemini-3(\.\d+)?-/.test(id)) score += 35;
  else if (/gemini-2\.5-/.test(id)) score += 30;
  else if (/gemini-flash-latest/.test(id)) score += 28;
  else if (/gemini-2\.0-/.test(id)) score += 22;
  else if (/gemini-1\.5-/.test(id)) score += 10;

  // Prefer stable release names over exp/001 snapshots when same version
  if (!/exp|preview-\d{2}-\d{2}/.test(id)) score += 4;
  if (/thinking/.test(id)) score -= 15;
  return score;
}

async function discoverGeminiModels(apiKey) {
  const cleanKey = String(apiKey || '').replace(/\s+/g, '').trim();
  const hit = MODEL_LIST_CACHE.get(cleanKey);
  if (hit && Date.now() - hit.ts < MODEL_TTL_MS) return hit.models;

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`;
  const data = await safeFetch(url, { forceJson: true }, 5000);
  const rawModels = (data && Array.isArray(data.models)) ? data.models : [];

  const ranked = rawModels
    .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map(m => ({ id: String(m.name || '').replace(/^models\//, ''), score: scoreGeminiModelName(m.name) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(x => x.id);

  const finalModels = ranked.length
    ? ranked.slice(0, 5)
    : ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

  MODEL_LIST_CACHE.set(cleanKey, { ts: Date.now(), models: finalModels });
  return finalModels;
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first !== -1 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw e;
  }
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    if (typeof req.body === 'string') {
      try { return resolve(JSON.parse(req.body)); } catch (e) { return resolve({}); }
    }
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

async function runDeepAiHomework(payload) {
  const rawKey = (payload && payload.clientApiKey) || process.env.GEMINI_API_KEY || '';
  const apiKey = String(rawKey).replace(/\s+/g, '').trim();
  if (!apiKey) {
    return { ok: false, needKey: true, error: 'Chưa có Gemini API Key (dán key miễn phí trong ⚙️ Cài đặt).' };
  }

  const legsPayload = (payload && payload.legs) || [];
  if (!legsPayload.length) return { ok: false, error: 'Không có chân kèo để phân tích.' };

  const candidates = await discoverGeminiModels(apiKey);

  const systemInstruction = [
    'Bạn là Kiểm Toán Viên Master Homework Thể Thao chuyên nghiệp (NBA, NHL, NFL, NCAAF).',
    'TUYỆT ĐỐI chỉ dựa trên dữ liệu thực tế 7 nguồn được cung cấp trong JSON (hồ sơ trận đấu 2 đội, chấn thương OUT/Q 2 đầu, lịch B2B, thủ môn, game log L5/L10). Cấm bịa số liệu.',
    'Quy tắc Master Homework cốt lõi:',
    '1. Kèo Moneyline ĐƯỢC PHÉP GIỮ XANH (green) nếu có lợi thế kịch bản thật (nghỉ đủ vs B2B, sân nhà mạnh, đối thủ vắng trụ cột, thủ môn Confirmed) VÀ không bị ép juice quá nặng (tốt hơn -280). Chỉ hạ VÀNG nếu kèo 50/50 thiếu lợi thế hoặc juice quá nặng (<= -280), hạ ĐỎ nếu đi ngược kịch bản.',
    '2. Kèo Alt Spread / Puck Line +1.5: XANH khi có đệm an toàn và không đi ngược kịch bản nặng; nếu chọn đội đang bất lợi kép (Road B2B + thủng đội hình) thì dù có Spread vẫn phải cảnh báo VÀNG/ĐỎ.',
    '3. Prop cầu thủ: ưu tiên cửa Combo (PRA, P+R, R+A, DD) hoặc Under chỉ số trái sở trường có đệm 20-25% và sàn L5 >= 4/5; NHL khóa cứng 2+ SOG (Over 1.5).',
    '4. Kèo phụ / Novelty (VD: Team To Score In Every Quarter - Yes, Anytime TD, Parlay nhiều điều kiện phụ): cảnh báo VÀNG/ĐỎ vì xác suất nhân 4 hiệp rất thấp so với giá âm nặng và dễ gãy hiệp 4 khi dẫn sâu đốt giờ.',
    '5. Không bao giờ nâng chân có hardRedLock=true lên green.',
    'Trả về đúng JSON hợp lệ theo cấu trúc: {"slipOverview": "1-2 câu nhận xét tổng thể tương quan & rủi ro cả vé", "results": [{"index": 0, "aiLight": "green|yellow|red", "aiScript": "2 câu đọc sâu Game Script, Usage/Minutes & đối chiếu dự phóng mù vs mốc kèo", "aiAction": "Giữ nguyên hoặc phương án sửa cụ thể chuẩn Master Homework"}]}'
  ].join('\n');

  let lastErr = 'Không gọi được Gemini model';
  for (const modelId of candidates.slice(0, 3)) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: JSON.stringify({ date: payload.date, legs: legsPayload }) }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      if (!res.ok) {
        lastErr = `${modelId} -> HTTP ${res.status}`;
        continue;
      }
      const j = await res.json();
      const txt = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('').trim();
      const parsed = extractJsonObject(txt);
      return { ok: true, modelUsed: modelId, ...parsed };
    } catch (e) {
      lastErr = `${modelId} -> ${String(e && e.message || e)}`;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastErr };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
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

    if (path.endsWith('/api/ai-homework') && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const out = await runDeepAiHomework(payload);
      res.statusCode = 200;
      return res.end(JSON.stringify(out));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, version: 'v3.2', service: 'Master Homework Multi-Source & Matchup Engine' }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ ok: false, error: String(err && err.message || err) }));
  }
};
