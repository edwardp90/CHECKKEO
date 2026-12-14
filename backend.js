// Multi-Source Master Homework, 5-Bucket Memory & Social Media Radar Backend v8.9 (NFL Parlay Guardrails: Zero-Inflated TE2/WR3+ · Team Under vs Skill Over · Heavy Juice Cushion · RB Rushing Dedup) (Trade-Sync 3-Sport Roster + NBA Alias/Rotation Audit + NHL Blowout Calibrated) (AI X+ · 22+ Social Channels · 3-Sport Isolated) (Strict 3-Sport Isolation: NBA · NHL · NFL) (Vercel Serverless Function)
// v7.6 Additions: Deep /api/intel-radar (ESPN + RotoWire + PFT + CBS Sports + Targeted Coach/Role/QB Google News RSS), 5-Bucket Homework Classifier (INJURY / COACH_QUOTE / COACH_HABIT / APPOINTED_ROLE / QB_HABIT), /api/intel-distill AI auto-distiller, and v7.6 AI Homework Memory injection.
// Upgrades in v7.4:
// 1. Separated 3-Sport Positional Room Scanners (NBA / NFL / NHL) including full IR/OUT depth-chart wipeouts (TE 13-personnel vulture, OL crisis, DL run funnel, NBA Big/Guard wipeout, NHL D/F thin rooms).
// 2. Score Margin Tracking in ESPN player game logs for Clean L5 Coach Habit (blowout filtering).
// 3. Preserves all v7.0 Real-Time Injury & Lineup Sync, Confirmed-Active Reconciliation, and Role-First 2-Lane AI rules.

const fs = require('fs');
const path = require('path');

const CACHE = new Map();

function getCstDateIso() {
  try {
    const p = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    return `${p.find(x => x.type === 'year').value}-${p.find(x => x.type === 'month').value}-${p.find(x => x.type === 'day').value}`;
  } catch (e) {
    return new Date(Date.now() - 6 * 3600 * 1000).toISOString().slice(0, 10);
  }
}
const SLATE_TTL_MS = 35 * 1000;
const PLAYER_TTL_MS = 60 * 1000;
const MIN_FRESH_MS = 5 * 1000;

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
    'la clippers': 'LAC', 'los angeles clippers': 'LAC', 'la lakers': 'LAL', 'los angeles lakers': 'LAL', 'memphis grizzlies': 'MEM',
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

const TEAM_NICKNAME_ALIASES = {
  NBA: {
    'hawks': 'ATL', 'celtics': 'BOS', 'nets': 'BKN', 'hornets': 'CHA', 'bulls': 'CHI',
    'cavaliers': 'CLE', 'cavs': 'CLE', 'mavericks': 'DAL', 'mavs': 'DAL', 'nuggets': 'DEN',
    'pistons': 'DET', 'warriors': 'GSW', 'dubs': 'GSW', 'rockets': 'HOU', 'pacers': 'IND',
    'clippers': 'LAC', 'lakers': 'LAL', 'grizzlies': 'MEM', 'grizz': 'MEM', 'heat': 'MIA',
    'bucks': 'MIL', 'timberwolves': 'MIN', 'wolves': 'MIN', 'pelicans': 'NOP', 'pels': 'NOP',
    'knicks': 'NYK', 'thunder': 'OKC', 'magic': 'ORL', '76ers': 'PHI', 'sixers': 'PHI',
    'suns': 'PHX', 'trail blazers': 'POR', 'blazers': 'POR', 'kings': 'SAC', 'spurs': 'SAS',
    'raptors': 'TOR', 'jazz': 'UTA', 'wizards': 'WAS'
  },
  NHL: {
    'ducks': 'ANA', 'bruins': 'BOS', 'sabres': 'BUF', 'flames': 'CGY', 'hurricanes': 'CAR', 'canes': 'CAR',
    'blackhawks': 'CHI', 'avalanche': 'COL', 'avs': 'COL', 'blue jackets': 'CBJ', 'jackets': 'CBJ',
    'stars': 'DAL', 'red wings': 'DET', 'wings': 'DET', 'oilers': 'EDM', 'panthers': 'FLA', 'cats': 'FLA',
    'kings': 'LAK', 'wild': 'MIN', 'canadiens': 'MTL', 'habs': 'MTL', 'predators': 'NSH', 'preds': 'NSH',
    'devils': 'NJD', 'islanders': 'NYI', 'isles': 'NYI', 'rangers': 'NYR', 'senators': 'OTT', 'sens': 'OTT',
    'flyers': 'PHI', 'penguins': 'PIT', 'pens': 'PIT', 'sharks': 'SJS', 'kraken': 'SEA', 'blues': 'STL',
    'lightning': 'TBL', 'bolts': 'TBL', 'maple leafs': 'TOR', 'leafs': 'TOR', 'utah hockey club': 'UTA',
    'mammoth': 'UTA', 'canucks': 'VAN', 'golden knights': 'VGK', 'knights': 'VGK', 'capitals': 'WSH',
    'caps': 'WSH', 'jets': 'WPG'
  },
  NFL: {
    'cardinals': 'ARI', 'cards': 'ARI', 'falcons': 'ATL', 'ravens': 'BAL', 'bills': 'BUF',
    'panthers': 'CAR', 'bears': 'CHI', 'bengals': 'CIN', 'browns': 'CLE', 'cowboys': 'DAL',
    'broncos': 'DEN', 'lions': 'DET', 'packers': 'GB', 'texans': 'HOU', 'colts': 'IND',
    'jaguars': 'JAX', 'jags': 'JAX', 'chiefs': 'KC', 'raiders': 'LV', 'chargers': 'LAC',
    'rams': 'LAR', 'dolphins': 'MIA', 'vikings': 'MIN', 'patriots': 'NE', 'pats': 'NE',
    'saints': 'NO', 'giants': 'NYG', 'jets': 'NYJ', 'eagles': 'PHI', 'steelers': 'PIT',
    '49ers': 'SF', 'niners': 'SF', 'seahawks': 'SEA', 'buccaneers': 'TB', 'bucs': 'TB',
    'titans': 'TEN', 'commanders': 'WAS'
  }
};

function resolveTeamAbbrFromName(league, displayName) {
  const lg = String(league || '').toUpperCase();
  const n = norm(displayName);
  if (!n) return '';
  const rawUp = String(displayName || '').trim().toUpperCase();
  const dict = TEAM_NAME_TO_ABBR[lg] || {};
  const nick = TEAM_NICKNAME_ALIASES[lg] || {};
  if (dict[n]) return dict[n];
  if (nick[n]) return nick[n];
  if (/^[A-Z]{2,4}$/.test(rawUp)) {
    const can = canonTeamAbbr(lg, rawUp);
    if (Object.values(dict).includes(can)) return can;
  }
  for (const [k, v] of Object.entries(dict)) {
    if (k.endsWith(' ' + n) || n.includes(k)) return v;
  }
  for (const [k, v] of Object.entries(nick)) {
    if (n === k || n.endsWith(' ' + k)) return v;
  }
  return '';
}

function resolveTeamAnySport(displayName, preferredLeague = '') {
  const pref = String(preferredLeague || '').toUpperCase();
  const order = pref && ['NBA', 'NHL', 'NFL'].includes(pref)
    ? [pref, ...['NBA', 'NHL', 'NFL'].filter(x => x !== pref)]
    : ['NBA', 'NHL', 'NFL'];
  for (const lg of order) {
    const ab = resolveTeamAbbrFromName(lg, displayName);
    if (ab) return { league: lg, abbr: ab };
  }
  return null;
}

function parseMatchupFromTextV88(rawText, preferredLeague = '', slateGames = []) {
  const txt = String(rawText || '');
  if (!txt) return null;
  const codeM = txt.match(/\b([A-Z]{2,4})\s*(?:@|vs\.?|v)\s*([A-Z]{2,4})\b/);
  if (codeM) {
    const candLeagues = preferredLeague && ['NBA', 'NHL', 'NFL'].includes(preferredLeague)
      ? [preferredLeague, ...['NBA', 'NHL', 'NFL'].filter(x => x !== preferredLeague)]
      : ['NBA', 'NHL', 'NFL'];
    for (const lg of candLeagues) {
      const a = resolveTeamAbbrFromName(lg, codeM[1]);
      const b = resolveTeamAbbrFromName(lg, codeM[2]);
      if (a && b && a !== b) {
        const hitG = (slateGames || []).find(g => g.league === lg && ((g.awayAbbr === a && g.homeAbbr === b) || (g.awayAbbr === b && g.homeAbbr === a)));
        if (hitG) return { league: lg, awayAbbr: hitG.awayAbbr, homeAbbr: hitG.homeAbbr, matchup: `${hitG.awayAbbr} @ ${hitG.homeAbbr}`, game: hitG };
        return { league: lg, awayAbbr: a, homeAbbr: b, matchup: `${a} @ ${b}`, game: null };
      }
    }
  }
  const vsM = norm(txt).match(/^([a-z0-9\s]+?)\s+(?:vs|at|v)\s+([a-z0-9\s]+?)(?:\s+(?:over|under|alt|alternate|total|spread|moneyline|ml|points|goals|\d)|$)/i);
  if (vsM) {
    const candLeagues = preferredLeague && ['NBA', 'NHL', 'NFL'].includes(preferredLeague)
      ? [preferredLeague, ...['NBA', 'NHL', 'NFL'].filter(x => x !== preferredLeague)]
      : ['NBA', 'NHL', 'NFL'];
    for (const lg of candLeagues) {
      const a = resolveTeamAbbrFromName(lg, vsM[1].trim());
      const b = resolveTeamAbbrFromName(lg, vsM[2].trim());
      if (a && b && a !== b) {
        const hitG = (slateGames || []).find(g => g.league === lg && ((g.awayAbbr === a && g.homeAbbr === b) || (g.awayAbbr === b && g.homeAbbr === a)));
        if (hitG) return { league: lg, awayAbbr: hitG.awayAbbr, homeAbbr: hitG.homeAbbr, matchup: `${hitG.awayAbbr} @ ${hitG.homeAbbr}`, game: hitG };
        return { league: lg, awayAbbr: a, homeAbbr: b, matchup: `${a} @ ${b}`, game: null };
      }
    }
  }
  if (Array.isArray(slateGames) && slateGames.length) {
    const nTxt = ' ' + norm(txt) + ' ';
    for (const g of slateGames) {
      if (preferredLeague && ['NBA', 'NHL', 'NFL'].includes(preferredLeague) && g.league !== preferredLeague) continue;
      const awayTerms = [norm(g.awayName), norm(g.awayShort || ''), norm(g.awayLoc)].filter(x => x && x.length >= 4);
      const homeTerms = [norm(g.homeName), norm(g.homeShort || ''), norm(g.homeLoc)].filter(x => x && x.length >= 4);
      const hasAway = awayTerms.some(t => nTxt.includes(' ' + t + ' '));
      const hasHome = homeTerms.some(t => nTxt.includes(' ' + t + ' '));
      if (hasAway && hasHome) {
        return { league: g.league, awayAbbr: g.awayAbbr, homeAbbr: g.homeAbbr, matchup: `${g.awayAbbr} @ ${g.homeAbbr}`, game: g };
      }
    }
  }
  return null;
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

function parseScoreMarginV74(scoreStr) {
  if (!scoreStr) return 0;
  const m = String(scoreStr).match(/(\d+)\s*[-–]\s*(\d+)/);
  return m ? Math.abs(parseInt(m[1], 10) - parseInt(m[2], 10)) : 0;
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
  if (!s || /^(active|available|cleared|healthy|playing|normal|full|in)$/.test(s)) return 0;
  if (/^(o|out|ofs|ir|ltir|inj|il)$/.test(s) || /\b(out|ir|ltir|ofs|injured reserve|long-term injured reserve|pup|nfi|suspended|suspension|inactive|scratched|out-for-season|ruled out|will not play|won't play|resting|load management|dnp|sidelined|did not travel|not with team)\b/.test(s)) return 4;
  if (/^(d|doub)$/.test(s) || /\bdoubtful\b/.test(s)) return 3;
  if (/^(q|ques|gtd|dtd)$/.test(s) || /\b(questionable|gtd|game-time|day-to-day|dtd|may not play|ques|unspecified)\b/.test(s)) return 2;
  if (/^(p|prob)$/.test(s) || /\b(probable|prob)\b/.test(s)) return 1;
  return 0;
}

const FIRST_NAME_CANON_MAP = {
  johnny: 'john', jonny: 'john', jon: 'john', johnathan: 'john', jonathan: 'john',
  mike: 'michael', mikey: 'michael', mikhail: 'michael',
  matt: 'matthew', matty: 'matthew',
  alex: 'alexander', alexandre: 'alexander', aleksander: 'alexander', sasha: 'alexander',
  chris: 'christopher', kris: 'christopher',
  nick: 'nicholas', nic: 'nicholas', nicolas: 'nicholas', nicky: 'nicholas', nikolas: 'nicholas',
  cam: 'cameron', zach: 'zachary', zack: 'zachary',
  dan: 'daniel', danny: 'daniel', josh: 'joshua', sam: 'samuel', sammy: 'samuel',
  ben: 'benjamin', benny: 'benjamin', rob: 'robert', robby: 'robert', bobby: 'robert', bob: 'robert',
  will: 'william', billy: 'william', bill: 'william', liam: 'william',
  tom: 'thomas', tommy: 'thomas', joe: 'joseph', joey: 'joseph',
  jim: 'james', jimmy: 'james', dave: 'david',
  steve: 'steven', stephen: 'steven', stevie: 'steven',
  tony: 'anthony', andy: 'andrew', drew: 'andrew',
  jake: 'jacob', jakob: 'jacob', nate: 'nathan', nathaniel: 'nathan',
  pat: 'patrick', paddy: 'patrick', charlie: 'charles', chuck: 'charles',
  gabe: 'gabriel', max: 'maxwell', maxim: 'maxwell', mitch: 'mitchell',
  evgeny: 'evgeni', yegor: 'egor', ilya: 'ilia',
  brad: 'bradley', greg: 'gregory', herb: 'herbert',
  ken: 'kenneth', kenny: 'kenneth', tim: 'timothy', timmy: 'timothy',
  dom: 'dominic', phil: 'philip', phillip: 'philip',
  rick: 'richard', ricky: 'richard', rich: 'richard',
  ed: 'edward', eddie: 'edward', fred: 'frederick', freddie: 'frederick',
  vince: 'vincent', ollie: 'oliver', wes: 'wesley', tre: 'trey',
  mo: 'moritz', moe: 'moritz', gg: 'gregory', lukas: 'lucas', matias: 'mattias', bub: 'carlton'
};

function canonicalPlayerKey(rawName) {
  const toks = stripSuffixTokens(norm(rawName));
  if (!toks.length) return '';
  if (toks.length === 1) return toks[0];
  const first = FIRST_NAME_CANON_MAP[toks[0]] || toks[0];
  return `${first} ${toks.slice(1).join(' ')}`;
}

function areSamePlayerAlias(nameA, nameB) {
  const kA = canonicalPlayerKey(nameA);
  const kB = canonicalPlayerKey(nameB);
  if (!kA || !kB) return false;
  if (kA === kB) return true;
  const tA = kA.split(' ');
  const tB = kB.split(' ');
  if (tA.length >= 2 && tB.length >= 2 && tA[tA.length - 1] === tB[tB.length - 1]) {
    const fA = tA[0], fB = tB[0];
    if (fA.length >= 3 && fB.length >= 3 && (fA.startsWith(fB) || fB.startsWith(fA))) return true;
  }
  return false;
}

function mergeInjury(map, teamMap, rawName, info) {
  const k = norm(rawName);
  if (!k || k.length < 3) return;
  if (severityRank(info.status) === 0) return;
  const lg = (info.league || '').toUpperCase();
  const canonTeam = canonTeamAbbr(lg, info.team || '');
  const isAuthTeamSource = (info.source === 'ESPN' || info.source === 'RotoWire');

  let matchKey = map[k] ? k : '';
  if (!matchKey && lg && canonTeam && teamMap && teamMap[`${lg}:${canonTeam}`]) {
    const existingKeys = Object.keys(teamMap[`${lg}:${canonTeam}`]);
    for (const ek of existingKeys) {
      const ex = teamMap[`${lg}:${canonTeam}`][ek];
      if (ex && areSamePlayerAlias(rawName, ex.name)) {
        matchKey = ek;
        break;
      }
    }
  }
  if (!matchKey && lg) {
    for (const [ek, ex] of Object.entries(map)) {
      if (!ex || ex.league !== lg) continue;
      if (canonTeam && ex.team && ex.team !== canonTeam) continue;
      if (areSamePlayerAlias(rawName, ex.name)) {
        matchKey = ek;
        break;
      }
    }
  }

  const effectiveKey = matchKey || k;
  let entry = map[effectiveKey];
  if (!entry) {
    entry = {
      name: rawName,
      pos: info.pos || '',
      team: canonTeam,
      teamLocked: !!(canonTeam && isAuthTeamSource),
      league: lg,
      status: info.status || 'Injured',
      comment: info.comment || '',
      sources: [info.source]
    };
    map[effectiveKey] = entry;
  } else {
    if (isAuthTeamSource && rawName.length > (entry.name || '').length) entry.name = rawName;
    if (!entry.sources.includes(info.source)) entry.sources.push(info.source);
    if (severityRank(info.status) > severityRank(entry.status)) entry.status = info.status;
    if (info.comment && (!entry.comment || info.comment.length > entry.comment.length)) entry.comment = info.comment;
    if (!entry.league && lg) entry.league = lg;
    if (!entry.pos && info.pos) entry.pos = info.pos;

    // v3.5 STRICT TEAM OWNERSHIP LOCK: ESPN/RotoWire authoritative team always wins over CBS HTML scrape
    if (canonTeam) {
      if (!entry.team) {
        entry.team = canonTeam;
        if (isAuthTeamSource) entry.teamLocked = true;
      } else if (isAuthTeamSource && !entry.teamLocked && entry.team !== canonTeam) {
        const oldTk = `${entry.league}:${entry.team}`;
        if (teamMap && teamMap[oldTk]) delete teamMap[oldTk][effectiveKey];
        entry.team = canonTeam;
        entry.teamLocked = true;
      }
    }
  }

  // Only index into per-team injury roster under the verified entry.team
  if (entry.league && entry.team && teamMap) {
    const tk = `${entry.league}:${entry.team}`;
    if (!teamMap[tk]) teamMap[tk] = {};
    teamMap[tk][effectiveKey] = entry;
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
  if (['C1', 'LALIGA', 'EPL', 'SOCCER'].includes(league) && nums.length >= 3) {
    const w = nums[0], d = nums[1], l = nums[2];
    const gp = w + d + l;
    return gp > 0 ? (w + 0.5 * d) / gp : null;
  }
  const w = nums[0], l = nums[1], ot = nums[2] || 0;
  const gp = w + l + ot;
  if (gp <= 0) return null;
  return (w + 0.5 * ot) / gp;
}

function parseRecordGames(summary) {
  if (!summary) return 0;
  const nums = String(summary).split('-').map(x => parseInt(x, 10)).filter(n => !Number.isNaN(n));
  return nums.reduce((a, b) => a + b, 0);
}

// ====== 1. CBS SPORTS INJURIES (v3.5: Strict TableBaseWrapper + Header-Before-Table Team Isolation!) ======
async function fetchCbsInjuries(league) {
  const lg = league.toUpperCase();
  const path = league.toLowerCase();
  const html = await safeFetch(`https://www.cbssports.com/${path}/injuries/`, {}, 6000);
  const items = [];

  // Each team's injury table on CBS Sports is strictly enclosed in <div class="TableBaseWrapper">...</table>
  const wrappers = html.split(/<div[^>]*class="[^"]*TableBaseWrapper[^"]*"[^>]*>/i).slice(1);
  for (const rawWrap of wrappers) {
    const cardHtml = rawWrap.split(/<\/table>/i)[0] || '';
    const tblIdx = cardHtml.search(/<table\b/i);
    if (tblIdx === -1) continue;

    // Extract team ONLY from the card header BEFORE <table> so links inside comments/sidebars/next-teams never leak!
    const headerHtml = cardHtml.slice(0, tblIdx);
    const tableHtml = cardHtml.slice(tblIdx);

    let rawTeam = '';
    const tmMatch = headerHtml.match(new RegExp(`/${path}/teams/([A-Z]{2,4})/ `, 'i')) ||
                    headerHtml.match(new RegExp(`/${path}/teams/([A-Z]{2,4})/`, 'i'));
    if (tmMatch) {
      rawTeam = tmMatch[1].toUpperCase();
    } else {
      const tnMatch = headerHtml.match(/TeamName[^>]*>([\s\S]*?)<\/span>/i) ||
                      headerHtml.match(/TableBase-title[^>]*>([\s\S]*?)<\/h\d>/i);
      if (tnMatch) rawTeam = resolveTeamAbbrFromName(lg, stripTags(tnMatch[1]));
    }
    const cardTeam = canonTeamAbbr(lg, rawTeam);

    const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    let m;
    while ((m = rowRe.exec(tableHtml)) !== null) {
      const rowHtml = m[1];
      if (!/CellPlayerName--long/i.test(rowHtml)) continue;
      const nameMatch = rowHtml.match(/CellPlayerName--long[^>]*>([\s\S]*?)<\/span>/i);
      const tdsRaw = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => x[1]);
      const tds = tdsRaw.map(x => stripTags(x));
      const pName = nameMatch ? stripTags(nameMatch[1]) : '';
      if (!pName || tds.length < 4) continue;

      // If CBS ever renders a flat all-teams table where td[0] holds the team link, check td[0] first
      let rowTeam = cardTeam;
      if (!rowTeam && tdsRaw[0] && !/CellPlayerName/i.test(tdsRaw[0])) {
        const rTm = tdsRaw[0].match(new RegExp(`/${path}/teams/([A-Z]{2,4})/`, 'i'));
        if (rTm) rowTeam = canonTeamAbbr(lg, rTm[1].toUpperCase());
      }

      const posIdx = (!cardTeam && rowTeam) ? 2 : 1;
      const pos = tds[posIdx] && tds[posIdx].length <= 4 ? tds[posIdx] : '';
      const statusText = tds[tds.length - 1] || '';
      let st = 'Day-To-Day';
      if (/\b(out for season|out indefinitely|out through|out until|out at least|out \d+|out tonight|out today|out mon|out tue|out wed|out thu|out fri|out sat|out sun|expected to be out|ruled out|will not play|won't play|will sit|sitting out|resting|load management|placed on ir|injured reserve|ltir|ir|pup|nfi|suspended|suspension|inactive|scratched|sidelined|not with team|did not travel|dnp)\b|^out\b|:\s*out\b/i.test(statusText)) {
        st = 'Out';
      } else if (/\bdoubtful\b/i.test(statusText)) {
        st = 'Doubtful';
      } else if (/\b(questionable|game[\s-]*time decision|gtd|day[\s-]*to[\s-]*day|dtd)\b/i.test(statusText)) {
        st = 'Questionable';
      }

      items.push({
        name: pName,
        pos,
        team: rowTeam, // Strictly verified header/row team or '' (never guesses next team!)
        league: lg,
        status: st,
        comment: `${tds[tds.length - 2] || ''} — ${statusText}`.trim(),
        source: 'CBS Sports'
      });
    }
  }
  return items;
}

// ====== 2. ROTOWIRE NBA LINEUPS v7.0 (Bắt 100% MAY NOT PLAY, is-pct-play-0, tag O/D/Q/GTD & Confirmed từng đội!) ======
async function fetchRotowireNbaLineups() {
  const html = await safeFetch('https://www.rotowire.com/basketball/nba-lineups.php', {}, 6500);
  const starters = {};
  const teamStarters = {};
  const confirmedActive = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nba/i).slice(1);
  for (const rawBlk of blocks) {
    const blk = rawBlk.split(/class="lineup\s+(?!is-nba)|<footer\b/i)[0] || '';
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => canonTeamAbbr('NBA', x[1]));
    const listBlocks = blk.split(/class="lineup__list/i).slice(1, 3);

    listBlocks.forEach((rawLb, idx) => {
      const team = teamAbbrs[idx] || '';
      if (!team) return;
      const lb = rawLb.split(/<\/ul>/i)[0] || '';
      const isTeamConfirmed = /is-confirmed|Confirmed\s+Lineup/i.test(lb);
      if (!teamStarters[team]) teamStarters[team] = [];

      const liRe = /<li[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/li>/gi;
      let count = 0;
      let inMayNotPlay = false;
      let lm;
      while ((lm = liRe.exec(lb)) !== null) {
        const cls = lm[1] || '';
        const inner = lm[2] || '';
        if (/lineup__title/i.test(cls)) {
          if (/may\s*not\s*play|injur|out/i.test(stripTags(inner))) inMayNotPlay = true;
          continue;
        }
        if (!/lineup__player/i.test(cls)) continue;

        const posMatch = inner.match(/lineup__pos[^>]*>([^<]+)</i);
        const injTagMatch = inner.match(/lineup__inj[^>]*>([^<]+)</i);
        const pName = extractAnchorPlayerName(inner);
        if (!pName) continue;
        const pos = posMatch ? stripTags(posMatch[1]) : '';
        const injTag = injTagMatch ? stripTags(injTagMatch[1]).trim() : '';

        const isZeroPct = /is-pct-play-0\b/i.test(cls);
        const isPct25 = /is-pct-play-25\b/i.test(cls);
        const isPct50 = /is-pct-play-50\b/i.test(cls);
        const isPct75 = /is-pct-play-75\b/i.test(cls);
        const isOutTag = /^(o|out|ofs|ir|inj)$/i.test(injTag) || /out|ofs|ir/i.test(injTag);
        const isDoubtTag = /^(d|doub)$/i.test(injTag) || /doub/i.test(injTag);
        const isQTag = /^(q|ques|gtd|dtd)$/i.test(injTag) || /ques|gtd/i.test(injTag);

        if (!inMayNotPlay && count < 5 && !isZeroPct && !isOutTag) {
          const sObj = { name: pName, pos, team, confirmed: isTeamConfirmed };
          starters[norm(pName)] = sObj;
          teamStarters[team].push(sObj);
          count++;
          if (isTeamConfirmed && !isQTag && !isDoubtTag && !isPct25 && !isPct50) {
            confirmedActive[norm(pName)] = { name: pName, team, league: 'NBA', source: 'RotoWire Confirmed' };
          }
        }

        if (isZeroPct || isOutTag) {
          injuries.push({
            name: pName, pos, team, league: 'NBA', status: 'Out',
            comment: `RotoWire Lineup: ${injTag || 'OUT (0% play)'}`, source: 'RotoWire'
          });
        } else if (isDoubtTag || isPct25) {
          injuries.push({
            name: pName, pos, team, league: 'NBA', status: 'Doubtful',
            comment: `RotoWire Lineup: ${injTag || 'Doubtful (25%)'}`, source: 'RotoWire'
          });
        } else if (isQTag || isPct50 || (inMayNotPlay && !isPct75)) {
          injuries.push({
            name: pName, pos, team, league: 'NBA', status: 'Questionable',
            comment: `RotoWire Lineup: ${injTag || 'GTD (50%)'}`, source: 'RotoWire'
          });
        } else if (injTag && !/^(p|prob)$/i.test(injTag)) {
          injuries.push({
            name: pName, pos, team, league: 'NBA', status: injTag,
            comment: `RotoWire Lineup tag: ${injTag}`, source: 'RotoWire'
          });
        }
      }
    });
  }
  return { starters, teamStarters, confirmedActive, injuries };
}

// ====== 2B. ROTOWIRE LEAGUE-WIDE INJURY REPORT JSON v7.0 (Bắt sạch toàn bộ ca OUT/GTD/IR của cả giải!) ======
async function fetchRotowireInjuryReportJson(league) {
  const lg = String(league || '').toUpperCase();
  const sportPath = lg === 'NBA' ? 'basketball' : (lg === 'NHL' ? 'hockey' : (lg === 'NFL' ? 'football' : ''));
  if (!sportPath) return [];
  const raw = await safeFetch(
    `https://www.rotowire.com/${sportPath}/tables/injury-report.php?team=ALL&pos=ALL`,
    { forceJson: true, headers: { 'Referer': `https://www.rotowire.com/${sportPath}/injury-report.php` } },
    5500
  );
  if (!Array.isArray(raw)) return [];
  const items = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const pName = stripTags(row.player || `${row.firstname || ''} ${row.lastname || ''}`).trim();
    const rawTeam = String(row.team || '').toUpperCase().trim();
    const pos = String(row.position || '').toUpperCase().trim();
    const rawSt = stripTags(row.status || '').trim();
    const injPart = stripTags(row.injury || '').trim();
    const rDate = stripTags(row.rDate || '').trim();
    if (!pName || !rawSt) continue;

    let st = rawSt;
    if (/^(o|out|ofs|ir|ltir|ir-nr|ir-lt)$/i.test(rawSt) || /out\s+for\s+season|out\s+indefinitely|ruled\s+out/i.test(rawSt)) st = 'Out';
    else if (/^(d|doub)$/i.test(rawSt) || /doubtful/i.test(rawSt)) st = 'Doubtful';
    else if (/^(q|gtd|dtd|ques)$/i.test(rawSt) || /game\s*time|questionable|day-to-day/i.test(rawSt)) st = 'Questionable';
    else if (/^(p|prob)$/i.test(rawSt) || /probable/i.test(rawSt)) continue;

    items.push({
      name: pName,
      pos,
      team: canonTeamAbbr(lg, rawTeam),
      league: lg,
      status: st,
      comment: [injPart, rawSt, rDate ? `Est: ${rDate}` : ''].filter(Boolean).join(' — '),
      source: 'RotoWire'
    });
  }
  return items;
}

// ====== 2C. ESPN LIVE GAME-DAY SUMMARY SCRAPER v7.0 (Kéo trực tiếp inactives & confirmed starters từng trận hôm nay!) ======
async function fetchEspnGameDaySummaries(league, sport, eventIds = []) {
  const lg = String(league || '').toUpperCase();
  const ids = (eventIds || []).filter(Boolean).slice(0, 16);
  if (!ids.length) return { injuries: [], starters: {}, teamStarters: {}, confirmedActive: {} };

  const injuries = [];
  const starters = {};
  const teamStarters = {};
  const confirmedActive = {};

  const settled = await Promise.allSettled(
    ids.map(eid =>
      safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${sport}/${league.toLowerCase()}/summary?event=${encodeURIComponent(eid)}`, { forceJson: true }, 4200)
    )
  );

  for (const res of settled) {
    if (res.status !== 'fulfilled' || !res.value) continue;
    const sum = res.value;

    // 1. Official Game-Day Injuries array inside event summary
    (sum.injuries || []).forEach(teamGrp => {
      const tmAbbr = canonTeamAbbr(lg, (teamGrp.team && teamGrp.team.abbreviation) || '');
      (teamGrp.injuries || []).forEach(it => {
        const ath = it.athlete || {};
        const pName = ath.displayName || ath.fullName || '';
        const pos = (ath.position && ath.position.abbreviation) || '';
        const stRaw = String(it.status || '').trim();
        const detail = (it.details && (it.details.detail || it.details.type)) || '';
        const cmt = it.shortComment || it.longComment || detail || stRaw;
        if (!pName || !stRaw) return;
        if (/^(active|available|probable)$/i.test(stRaw)) return;
        injuries.push({
          name: pName,
          pos,
          team: tmAbbr,
          league: lg,
          status: stRaw,
          comment: `ESPN Game-Day: ${cmt}`,
          source: 'ESPN'
        });
      });
    });

    // 2. Confirmed Active Starters & Late DNP/Inactives from boxscore.players / rosters
    const rosterBlocks = (sum.boxscore && Array.isArray(sum.boxscore.players)) ? sum.boxscore.players : [];
    for (const blk of rosterBlocks) {
      const tmAbbr = canonTeamAbbr(lg, (blk.team && blk.team.abbreviation) || '');
      if (!tmAbbr) continue;
      for (const statGrp of (blk.statistics || [])) {
        for (const row of (statGrp.athletes || [])) {
          const ath = row.athlete || {};
          const pName = ath.displayName || ath.fullName || '';
          if (!pName) continue;
          const pos = (ath.position && ath.position.abbreviation) || '';
          const dnpReason = String(row.reason || '').trim();
          if (row.didNotPlay === true && dnpReason && !/coach/i.test(dnpReason)) {
            injuries.push({
              name: pName,
              pos,
              team: tmAbbr,
              league: lg,
              status: 'Out',
              comment: `ESPN Game-Day DNP: ${dnpReason}`,
              source: 'ESPN'
            });
          } else if (row.starter === true && row.didNotPlay !== true && lg === 'NBA') {
            const sObj = { name: pName, pos, team: tmAbbr, confirmed: true };
            starters[norm(pName)] = sObj;
            if (!teamStarters[tmAbbr]) teamStarters[tmAbbr] = [];
            if (!teamStarters[tmAbbr].some(x => norm(x.name) === norm(pName))) {
              teamStarters[tmAbbr].push(sObj);
            }
            confirmedActive[norm(pName)] = { name: pName, team: tmAbbr, league: lg, source: 'ESPN Game-Day Confirmed' };
          } else if (row.active === true && row.didNotPlay !== true) {
            confirmedActive[norm(pName)] = { name: pName, team: tmAbbr, league: lg, source: 'ESPN Game-Day Active' };
          }
        }
      }
    }
  }

  return { injuries, starters, teamStarters, confirmedActive };
}

// ====== 3. ROTOWIRE NHL LINEUPS (v3.5: Strict </ul> & 2-Team Card Boundary!) ======
async function fetchRotowireNhlLineups() {
  const html = await safeFetch('https://www.rotowire.com/hockey/nhl-lineups.php', {}, 6500);
  const goalies = {};
  const pp1 = {};
  const lines = {};
  const injuries = [];

  const blocks = html.split(/class="lineup\s+is-nhl/i).slice(1);
  for (const rawBlk of blocks) {
    const blk = rawBlk.split(/class="lineup\s+(?!is-nhl)|<footer\b/i)[0] || '';
    const teamAbbrs = [...blk.matchAll(/class="lineup__abbr"[^>]*>([A-Z]{2,4})</gi)].map(x => canonTeamAbbr('NHL', x[1]));
    const goalieBoxes = [...blk.matchAll(/lineup__player-highlight-name[^>]*>([\s\S]*?)<\/div>[\s\S]*?lineup__status[^>]*>([\s\S]*?)<\/div>/gi)];
    goalieBoxes.slice(0, 2).forEach((gb, idx) => {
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

    const listBlocks = blk.split(/class="lineup__list/i).slice(1, 3);
    listBlocks.forEach((rawLb, idx) => {
      const tm = teamAbbrs[idx] || '';
      if (!tm) return;
      const lb = rawLb.split(/<\/ul>/i)[0] || '';
      const itemRe = /<li\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/li>/gi;
      let curSection = 'FWD'; // 'FWD' | 'DEF' | 'PP' | 'INJ'
      let explicitLine = '';
      let fwdCount = 0;
      let defCount = 0;
      let im;
      while ((im = itemRe.exec(lb)) !== null) {
        const cls = im[1] || '';
        const inner = im[2] || '';
        if (/lineup__title/i.test(cls)) {
          const titleTxt = stripTags(inner).toLowerCase();
          const lineM = titleTxt.match(/\bline\s*([1-4])\b/i);
          const pairM = titleTxt.match(/\b(?:defense|defensive|d-?pair|pair)\s*([1-3])\b/i);
          if (/injur/i.test(titleTxt)) { curSection = 'INJ'; explicitLine = ''; }
          else if (/goalie|goaltender/i.test(titleTxt)) { curSection = 'GOALIE'; explicitLine = ''; }
          else if (/power\s*play|\bpp\b/i.test(titleTxt)) { curSection = 'PP'; explicitLine = ''; }
          else if (lineM) { curSection = 'FWD'; explicitLine = 'L' + lineM[1]; }
          else if (pairM) { curSection = 'DEF'; explicitLine = 'D' + pairM[1]; }
          else if (/defense/i.test(titleTxt)) { curSection = 'DEF'; explicitLine = ''; }
          else if (/forward/i.test(titleTxt)) { curSection = 'FWD'; explicitLine = ''; }
          continue;
        }
        if (/lineup__player/i.test(cls)) {
          const nm = extractAnchorPlayerName(inner);
          const injMatch = inner.match(/lineup__inj[^>]*>([^<]+)</i);
          if (injMatch && nm) {
            const tg = stripTags(injMatch[1]);
            injuries.push({
              name: nm,
              team: tm,
              league: 'NHL',
              status: /ir|out/i.test(tg) ? 'Out' : 'Day-To-Day',
              comment: `RotoWire NHL: ${tg}`,
              source: 'RotoWire'
            });
          }
          if (nm && (curSection === 'FWD' || curSection === 'DEF') && !/may-not-play/i.test(cls)) {
            const posM = inner.match(/lineup__pos[^>]*>([^<]+)</i);
            const posTxt = posM ? stripTags(posM[1]).toUpperCase() : '';
            if (posTxt === 'G' || (goalies[tm] && norm(goalies[tm].goalie) === norm(nm))) continue;
            if (curSection === 'FWD' && posTxt === 'D' && !explicitLine) {
              curSection = 'DEF';
            }
            let lineCode = explicitLine;
            if (!lineCode) {
              if (curSection === 'FWD') {
                lineCode = 'L' + Math.min(4, Math.floor(fwdCount / 3) + 1);
                fwdCount += 1;
              } else {
                lineCode = 'D' + Math.min(3, Math.floor(defCount / 2) + 1);
                defCount += 1;
              }
            }
            const infoObj = { name: nm, line: lineCode, team: tm, pos: posTxt };
            const nKey = norm(nm);
            if (nKey && !lines[nKey]) lines[nKey] = infoObj;
            const slugM = inner.match(/\/hockey\/player\/([a-z0-9-]+)-\d+/i);
            if (slugM && slugM[1]) {
              const sKey = slugToNormName(slugM[1]);
              if (sKey && !lines[sKey]) lines[sKey] = infoObj;
            }
          }
        }
      }
    });
  }
  return { goalies, pp1, lines, injuries };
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
    // v3.4 ZERO-BIAS FILTER: Strip all media predictions, expert picks, betting previews, fantasy & mock articles!
    if (/\b(prediction|predictions|picks|best bet|best bets|parlay|parlays|odds|spread|expert|experts|projection|projections|fantasy|mock|power rankings|how to watch|live stream|betting|wagering|prop bet|player props)\b/i.test(title)) continue;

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

  const mapNhlLog = (g) => ({
    date: g.gameDate,
    opp: canonTeamAbbr('NHL', g.opponentAbbrev),
    SOG: g.shots ?? 0,
    G: g.goals ?? 0,
    AST: g.assists ?? 0,
    PTS: g.points ?? 0,
    PP_PTS: g.powerPlayPoints ?? 0,
    TOI: parseToi(g.toi)
  });
  const seasonLogs = logs.slice(0, 35).map(mapNhlLog);
  const recent10 = seasonLogs.slice(0, 10);

  const ppPtsL10 = recent10.reduce((sum, g) => sum + (g.PP_PTS || 0), 0);
  const l5Nhl = recent10.slice(0, 5);
  const avgToi5 = l5Nhl.length ? +(l5Nhl.reduce((s, g) => s + (g.TOI || 0), 0) / l5Nhl.length).toFixed(1) : null;
  const avgSog5 = l5Nhl.length ? +(l5Nhl.reduce((s, g) => s + (g.SOG || 0), 0) / l5Nhl.length).toFixed(1) : null;

  return {
    source: 'NHL.com Official',
    name: active.name || playerName,
    league: 'NHL',
    pos: (active.positionCode || '').toUpperCase(),
    teamAbbr: canonTeamAbbr('NHL', active.teamAbbrev || active.lastTeamAbbrev || ''),
    seasonPpToiPerGame,
    ppPtsL10,
    usageTelemetry: `TOI L5 [${l5Nhl.map(g => (g.TOI || 0).toFixed(1)).join(', ')}]p (TB ${avgToi5 ?? 0}p/trận)${seasonPpToiPerGame !== null ? ` · PP TOI ${seasonPpToiPerGame.toFixed(1)}p/trận` : ''} · ${ppPtsL10} điểm PP/10 trận · TB ${avgSog5 ?? 0} SOG/trận`,
    recent10,
    seasonLogs
  };
}

// ====== 9. ESPN PLAYER GAME LOG & PROFILE RESOLVER (v3.3: NFL/NBA/NHL/NCAAF/Soccer + EventId Alignment!) ======
function mapSoccerLeagueLabel(slugOrAbbr) {
  const s = String(slugOrAbbr || '').toLowerCase();
  if (s.includes('uefa.champions') || s === 'ucl') return 'C1';
  if (s.includes('esp.1') || s === 'laliga') return 'LALIGA';
  if (s.includes('eng.1') || s === 'epl') return 'EPL';
  if (s.includes('ita.1')) return 'SERIEA';
  if (s.includes('ger.1')) return 'BUNDESLIGA';
  if (s.includes('fra.1')) return 'LIGUE1';
  return s ? s.toUpperCase() : 'SOCCER';
}

async function fetchEspnPlayer(playerName, sportHint) {
  const sUrl = `https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(playerName)}&limit=8&type=player`;
  const sData = await safeFetch(sUrl, { forceJson: true }, 5000);
  let items = sData.items || [];
  if (!items.length && Array.isArray(sData.results)) {
    const grp = sData.results.find(r => r.type === 'player');
    if (grp && Array.isArray(grp.contents)) items = grp.contents;
  }
  if (!items.length) return null;

  const getItemLeague = (it) => ((it.league && (it.league.abbreviation || it.league.slug)) || it.defaultLeagueSlug || it.league || it.subtitle || '').toString().toUpperCase();
  const getItemSport = (it) => (it.sport || '').toString().toLowerCase();
  const matchesHint = (it, hint) => {
    if (!hint) return false;
    if (hint === 'SOCCER') {
      return getItemSport(it) === 'soccer' || /SOCCER|ESP\.1|ENG\.1|ITA\.1|GER\.1|FRA\.1|UEFA|LALIGA|EPL/.test(getItemLeague(it));
    }
    return getItemLeague(it).includes(hint) || getItemSport(it).toUpperCase().includes(hint);
  };

  const sameNameItems = items.filter(it => isLikelySamePlayer(playerName, it.displayName || it.name || ''));
  const pool = sameNameItems.length ? sameNameItems : items;

  let chosen = null;
  if (sportHint) chosen = sameNameItems.find(it => matchesHint(it, sportHint)) || (!sameNameItems.length ? pool.find(it => matchesHint(it, sportHint)) : null);
  if (!chosen) chosen = pool.find(it => /^(NBA|NHL|NFL)$/.test(getItemLeague(it))) || pool.find(it => /NBA|NHL|NFL|NCAAF|COLLEGE-FOOTBALL/.test(getItemLeague(it)) || getItemSport(it) === 'soccer') || pool[0];
  if (!chosen) return null;

  const chosenName = chosen.displayName || chosen.name || '';
  if (chosenName && !isLikelySamePlayer(playerName, chosenName)) {
    if (!sportHint || !matchesHint(chosen, sportHint)) return null;
  }

  let athId = chosen.id || '';
  if (athId.includes(':')) {
    const m = athId.match(/a:(\d+)/);
    if (m) athId = m[1];
  }
  let sport = getItemSport(chosen);
  let leagueSlug = ((chosen.league && (chosen.league.slug || chosen.league.abbreviation)) || chosen.defaultLeagueSlug || chosen.league || '').toString().toLowerCase();

  if (!sport || !leagueSlug) {
    const raw = JSON.stringify(chosen);
    if (/nba/i.test(raw)) { sport = 'basketball'; leagueSlug = 'nba'; }
    else if (/nhl/i.test(raw)) { sport = 'hockey'; leagueSlug = 'nhl'; }
    else if (/nfl/i.test(raw)) { sport = 'football'; leagueSlug = 'nfl'; }
    else if (/college-football|ncaaf/i.test(raw)) { sport = 'football'; leagueSlug = 'college-football'; }
    else if (/soccer|esp\.1|eng\.1|uefa/i.test(raw)) { sport = 'soccer'; leagueSlug = leagueSlug || 'esp.1'; }
  }
  if (!athId || !sport) return null;

  let pos = '';
  if (chosen.position) pos = typeof chosen.position === 'string' ? chosen.position : (chosen.position.abbreviation || '');
  let rawTeamAbbr = '';
  let rawTeamName = '';
  if (chosen.teamRelationships && chosen.teamRelationships[0] && chosen.teamRelationships[0].core) {
    const core = chosen.teamRelationships[0].core;
    rawTeamAbbr = (core.abbreviation || '').toUpperCase();
    rawTeamName = core.displayName || core.shortDisplayName || '';
  }

  const lgUpper = sport === 'soccer'
    ? mapSoccerLeagueLabel(leagueSlug)
    : (leagueSlug === 'college-football' ? 'NCAAF' : leagueSlug.toUpperCase());

  const byEventMap = new Map();
  if (leagueSlug) {
    try {
      const gl = await safeFetch(`https://site.web.api.espn.com/apis/common/v3/sports/${sport}/${leagueSlug}/athletes/${athId}/gamelog`, { forceJson: true }, 5200);
      const topLabels = (gl.labels || gl.names || []).map(x => x.toUpperCase());
      const topNames = (gl.names || []).map(x => x.toLowerCase());
      const eventsMeta = gl.events || {};

      (gl.seasonTypes || []).forEach(st => {
        if (/preseason/i.test(st.displayName || st.name || '')) return;
        (st.categories || []).forEach(cat => {
          const catName = String(cat.name || cat.displayName || '').toLowerCase();
          const catLabels = ((cat.labels && cat.labels.length) ? cat.labels : topLabels).map(x => x.toUpperCase());
          const catNames = ((cat.names && cat.names.length) ? cat.names : topNames).map(x => x.toLowerCase());

          const joinedLabels = catLabels.join(',');
          const isPassCat = /pass/.test(catName) || (sport === 'football' && (joinedLabels.includes('CMP') || joinedLabels.includes('C/ATT') || joinedLabels.includes('QBR') || joinedLabels.includes('RTG')));
          const isRushCat = !isPassCat && (/rush/.test(catName) || (sport === 'football' && joinedLabels.includes('CAR')));
          const isRecCat = !isPassCat && !isRushCat && (/receiv/.test(catName) || (sport === 'football' && (joinedLabels.includes('REC') || joinedLabels.includes('TGTS'))));
          const isDefCat = /defens/.test(catName) || (sport === 'football' && (joinedLabels.includes('TOT') || joinedLabels.includes('SOLO')));

          (cat.events || []).forEach(ev => {
            const evId = String(ev.eventId || Math.random());
            const meta = eventsMeta[evId] || {};
            const dt = meta.gameDate ? new Date(meta.gameDate).getTime() : 0;
            const oppAbbr = canonTeamAbbr(lgUpper, (meta.opponent && meta.opponent.abbreviation) || '');
            const scoreStr = String(meta.score || '');
            const resultStr = String(meta.gameResult || '');
            if (!byEventMap.has(evId)) {
              byEventMap.set(evId, {
                evId,
                dt,
                opp: oppAbbr,
                score: scoreStr,
                result: resultStr,
                margin: parseScoreMarginV74(scoreStr),
                statsMap: {}
              });
            }
            const statsMap = byEventMap.get(evId).statsMap;
            let curSection = isPassCat ? 'PASS' : (isRushCat ? 'RUSH' : (isRecCat ? 'REC' : (isDefCat ? 'DEF' : '')));

            (ev.stats || []).forEach((val, idx) => {
              const lb = catLabels[idx];
              const nm = catNames[idx] || '';
              if (!lb) return;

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
                } else if (sport === 'basketball' && parts.length >= 2) {
                  if (lb === 'FG') { statsMap.FGM = parts[0]; statsMap.FGA = parts[1]; }
                  else if (lb === '3PT') { statsMap['3PM'] = parts[0]; statsMap['3PA'] = parts[1]; }
                  else if (lb === 'FT') { statsMap.FTM = parts[0]; statsMap.FTA = parts[1]; }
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
              } else if (sport === 'soccer') {
                if (lb === 'G' || /goals/i.test(nm)) statsMap.GOALS = num;
                else if (lb === 'A' || /assists/i.test(nm)) statsMap.AST = num;
                else if (lb === 'SH' || /shots$/i.test(nm)) statsMap.SHOTS = num;
                else if (lb === 'ST' || lb === 'SOG' || /on target|on goal/i.test(nm)) statsMap.SOT = num;
              }

              if (statsMap[lb] === undefined) statsMap[lb] = num;
            });
          });
        });
      });
    } catch (glErr) {
      // Keep verified player identity/team metadata even if gamelog endpoint is unavailable for this league
    }
  }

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

  // Build pure factual Usage & Playing-Time Telemetry for Independent Veteran Analyst
  let usageTelemetry = '';
  const l5 = recent10.slice(0, 5);
  const avgOf = (arr, key) => {
    const vals = arr.map(g => g.statsMap && g.statsMap[key]).filter(v => typeof v === 'number' && !Number.isNaN(v));
    return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
  };
  if (sport === 'basketball' && l5.length) {
    const minList = l5.map(g => Math.round(g.statsMap.MIN || 0));
    const avgMin = avgOf(l5, 'MIN');
    const avgFga = avgOf(l5, 'FGA');
    const avg3pa = avgOf(l5, '3PA');
    const avgFta = avgOf(l5, 'FTA');
    const avgPts = avgOf(l5, 'PTS');
    const avgReb = avgOf(l5, 'REB');
    const avgAst = avgOf(l5, 'AST');
    usageTelemetry = `Phút L5 [${minList.join(', ')}] (TB ${avgMin ?? 0}p) · Khối lượng dứt điểm L5: ${avgFga ?? 0} FGA, ${avg3pa ?? 0} 3PA, ${avgFta ?? 0} FTA · TB L5: ${avgPts ?? 0} PTS, ${avgReb ?? 0} REB, ${avgAst ?? 0} AST`;
  } else if (sport === 'football' && l5.length) {
    const pUp = pos.toUpperCase();
    if (pUp === 'QB') {
      usageTelemetry = `QB Khối lượng L5: TB ${avgOf(l5, 'PASS_ATT') ?? 0} lần ném (${avgOf(l5, 'PASS_YDS') ?? 0} Pass Yds, ${avgOf(l5, 'PASS_TD') ?? 0} Pass TD) + ${avgOf(l5, 'RUSH_ATT') ?? 0} lần chạy (${avgOf(l5, 'RUSH_YDS') ?? 0} Rush Yds)`;
    } else if (pUp === 'RB' || pUp === 'FB') {
      usageTelemetry = `RB Khối lượng chạm bóng L5: TB ${avgOf(l5, 'RUSH_ATT') ?? 0} carries (${avgOf(l5, 'RUSH_YDS') ?? 0} Rush Yds) + ${avgOf(l5, 'TARGETS') ?? avgOf(l5, 'REC') ?? 0} targets/${avgOf(l5, 'REC') ?? 0} rec (${avgOf(l5, 'REC_YDS') ?? 0} Rec Yds)`;
    } else if (pUp === 'WR' || pUp === 'TE') {
      usageTelemetry = `${pUp} Mục tiêu L5: TB ${avgOf(l5, 'TARGETS') ?? '—'} targets -> ${avgOf(l5, 'REC') ?? 0} rec (${avgOf(l5, 'REC_YDS') ?? 0} Rec Yds, ${avgOf(l5, 'ANYTIME_TD') ?? 0} TD)`;
    } else {
      usageTelemetry = `Phòng ngự L5: TB ${avgOf(l5, 'TACKLES') ?? 0} Tackles, ${avgOf(l5, 'SACKS') ?? 0} Sacks`;
    }
  } else if (sport === 'soccer' && l5.length) {
    usageTelemetry = `Bóng đá L5: TB ${avgOf(l5, 'SHOTS') ?? 0} cú sút (${avgOf(l5, 'SOT') ?? 0} trúng đích), ${avgOf(l5, 'GOALS') ?? 0} bàn/trận`;
  }

  return {
    source: 'ESPN',
    name: chosen.displayName || playerName,
    sport: sport.toUpperCase(),
    league: lgUpper,
    pos: pos.toUpperCase(),
    teamAbbr: canonTeamAbbr(lgUpper, rawTeamAbbr),
    teamName: rawTeamName,
    usageTelemetry,
    recent10
  };
}

// ====== 10. PRE-COMPUTE ZERO-BIAS FACTUAL DOSSIER PER GAME (v3.6) ======
function posPriorityForInjury(lg, pos) {
  const p = String(pos || '').toUpperCase();
  if (lg === 'NFL' || lg === 'NCAAF') {
    if (p === 'QB') return 5;
    if (['RB', 'WR', 'TE'].includes(p)) return 4;
    if (['CB', 'S', 'FS', 'SS', 'LB', 'ILB', 'OLB', 'MLB', 'DE', 'EDGE', 'DT'].includes(p)) return 3;
    if (['OT', 'OG', 'C', 'OL', 'T', 'G'].includes(p)) return 2;
    return 1;
  }
  if (lg === 'NHL') {
    if (p === 'G') return 4;
    if (['C', 'LW', 'RW', 'F'].includes(p)) return 3;
    if (p === 'D') return 2;
    return 1;
  }
  return 1;
}

// ====== v7.4 SEPARATED POSITIONAL ROOM ENGINES (NBA / NFL / NHL — INCLUDES IR/OUT) ======
const SPORT_ROOM_ENGINES = {
  NBA: {
    roomMap: { C: 'BIG', PF: 'BIG', SF: 'WING', SG: 'WING', PG: 'GUARD', G: 'GUARD', F: 'WING' },
    scan(outList, teamAbbr) {
      const rooms = { BIG: [], WING: [], GUARD: [] };
      (outList || []).forEach(p => {
        const r = this.roomMap[String(p.pos || '').toUpperCase()] || 'WING';
        rooms[r].push(p);
      });
      const alerts = [];
      if (rooms.BIG.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'BIG', tag: 'NBA_BIG_WIPEOUT',
          read: `${teamAbbr} rụng ${rooms.BIG.length} Big (${rooms.BIG.map(x => x.name).join(', ')}) -> Dễ bị ép double-team trung phong đối thủ (tăng kick-out AST & REB).`
        });
      }
      if (rooms.GUARD.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'GUARD', tag: 'NBA_GUARD_THIN',
          read: `${teamAbbr} rụng ${rooms.GUARD.length} Guard (${rooms.GUARD.map(x => x.name).join(', ')}) -> Hậu vệ cầm bóng chính gánh 36+ phút.`
        });
      }
      if (rooms.WING.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'WING', tag: 'NBA_WING_THIN',
          read: `${teamAbbr} rụng ${rooms.WING.length} Wing (${rooms.WING.map(x => x.name).join(', ')}) -> Dồn thêm FGA/3PA cho cánh còn lại.`
        });
      }
      return { rooms, alerts };
    }
  },
  NFL: {
    roomMap: {
      TE: 'TE', WR: 'WR', RB: 'RB', FB: 'RB',
      OT: 'OL', OG: 'OL', C: 'OL', G: 'OL', T: 'OL', OL: 'OL',
      DT: 'DL', DE: 'DL', NT: 'DL', EDGE: 'DL', DL: 'DL',
      LB: 'LB', ILB: 'LB', OLB: 'LB', MLB: 'LB',
      CB: 'DB', S: 'DB', FS: 'DB', SS: 'DB', DB: 'DB'
    },
    scan(outList, teamAbbr) {
      const rooms = { TE: [], WR: [], RB: [], OL: [], DL: [], LB: [], DB: [] };
      (outList || []).forEach(p => {
        const r = this.roomMap[String(p.pos || '').toUpperCase()];
        if (r) rooms[r].push(p);
      });
      const alerts = [];
      if (rooms.TE.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'TE', tag: 'NFL_TE_WIPEOUT_VULTURE',
          read: `${teamAbbr} mất ${rooms.TE.length} TE tính cả IR (${rooms.TE.map(x => x.name).join(', ')}) -> Soi ngay snap TE2/TE3 & bài 12/13 personnel (cảnh báo TD Vulture).`
        });
      }
      if (rooms.OL.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'OL', tag: 'NFL_OL_CRISIS',
          read: `${teamAbbr} mất ${rooms.OL.length} OL (${rooms.OL.map(x => x.name).join(', ')}) -> Ép TE lùi chip-block & chuyển bài xả bóng ngắn YAC.`
        });
      }
      if (rooms.WR.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'WR', tag: 'NFL_WR_DEPLETED',
          read: `${teamAbbr} mất ${rooms.WR.length} WR (${rooms.WR.map(x => x.name).join(', ')}) -> Tăng mạnh 12/13 personnel & khối lượng chạy bóng.`
        });
      }
      if (rooms.DL.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'DL', tag: 'NFL_INTERIOR_RUN_FUNNEL',
          read: `${teamAbbr} mất ${rooms.DL.length} DL (${rooms.DL.map(x => x.name).join(', ')}) -> Hở trục giữa, thuận lợi RB1 đối thủ Over Carries/Rush Yds.`
        });
      }
      if (rooms.LB.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'LB', tag: 'NFL_MIDDLE_CHECKDOWN_FUNNEL',
          read: `${teamAbbr} mất ${rooms.LB.length} LB (${rooms.LB.map(x => x.name).join(', ')}) -> Mở trung lộ cho TE và RB bắt checkdown phía đối thủ.`
        });
      }
      return { rooms, alerts };
    }
  },
  NHL: {
    scan(outList, teamAbbr) {
      const rooms = { F: [], D: [], G: [] };
      (outList || []).forEach(p => {
        const pos = String(p.pos || '').toUpperCase();
        if (['C', 'LW', 'RW', 'F'].includes(pos)) rooms.F.push(p);
        else if (pos === 'D') rooms.D.push(p);
        else if (pos === 'G') rooms.G.push(p);
      });
      const alerts = [];
      if (rooms.D.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'D', tag: 'NHL_DEFENSE_THIN_SOG',
          read: `${teamAbbr} vắng ${rooms.D.length} Hậu vệ (${rooms.D.map(x => x.name).join(', ')}) -> Thoát vùng kém, tăng lượng SOG cho đối thủ.`
        });
      }
      if (rooms.F.length >= 2) {
        alerts.push({
          team: teamAbbr, room: 'F', tag: 'NHL_TOP6_ELEVATION',
          read: `${teamAbbr} vắng ${rooms.F.length} Tiền đạo (${rooms.F.map(x => x.name).join(', ')}) -> Kiểm tra cầu thủ đôn lên L1/L2 & PP1.`
        });
      }
      if (rooms.G.length >= 1) {
        alerts.push({
          team: teamAbbr, room: 'G', tag: 'NHL_GOALIE_INJURY',
          read: `${teamAbbr} vắng thủ môn (${rooms.G.map(x => x.name).join(', ')}) -> Xác nhận lại thủ môn bắt chính sát giờ.`
        });
      }
      return { rooms, alerts };
    }
  }
};

function synthesizeGameHomework(g, teamInjuries, nbaTeamStarters, nhlGoalies) {
  const lg = g.league;
  const awayKey = `${lg}:${g.awayAbbr}`;
  const homeKey = `${lg}:${g.homeAbbr}`;

  const sortInj = (list) => list.sort((a, b) =>
    (severityRank(b.status) - severityRank(a.status)) ||
    (posPriorityForInjury(lg, b.pos) - posPriorityForInjury(lg, a.pos))
  );

  const awayInjList = sortInj(Object.values(teamInjuries[awayKey] || {}));
  const homeInjList = sortInj(Object.values(teamInjuries[homeKey] || {}));

  const mapInjItem = (x) => ({
    name: x.name,
    pos: x.pos || '',
    team: x.team || '',
    status: x.status,
    comment: x.comment || ''
  });

  const dedupeInjByCanon = (arr) => {
    const seenCanon = new Set();
    const out = [];
    for (const item of arr) {
      const ck = canonicalPlayerKey(item.name) || norm(item.name);
      if (!ck || seenCanon.has(ck)) continue;
      seenCanon.add(ck);
      out.push(item);
    }
    return out;
  };

  // Giữ đầy đủ tới 20 ca OUT/IR & 12 ca Q (đã khử trùng lặp tên/alias qua canonicalPlayerKey)
  const awayOut = dedupeInjByCanon(awayInjList.filter(x => severityRank(x.status) >= 3)).slice(0, 20).map(mapInjItem);
  const awayQ = dedupeInjByCanon(awayInjList.filter(x => severityRank(x.status) === 2)).slice(0, 12).map(mapInjItem);
  const homeOut = dedupeInjByCanon(homeInjList.filter(x => severityRank(x.status) >= 3)).slice(0, 20).map(mapInjItem);
  const homeQ = dedupeInjByCanon(homeInjList.filter(x => severityRank(x.status) === 2)).slice(0, 12).map(mapInjItem);

  const awayGoalie = lg === 'NHL' ? (nhlGoalies[g.awayAbbr] || null) : null;
  const homeGoalie = lg === 'NHL' ? (nhlGoalies[g.homeAbbr] || null) : null;
  const awayStarters = lg === 'NBA' ? (nbaTeamStarters[g.awayAbbr] || []).map(s => s.name) : [];
  const homeStarters = lg === 'NBA' ? (nbaTeamStarters[g.homeAbbr] || []).map(s => s.name) : [];

  // ZERO-BIAS SCRIPT READ: Chỉ tổng hợp dữ liệu thực địa (thể lực B2B, thành tích, thủ môn, OUT/IR) — không đọc Spread/O-U/ML nhà cái!
  const scriptParts = [];
  if (g.awayB2B && g.homeB2B) scriptParts.push(`Cả 2 đội cùng đánh B2B (${g.awayAbbr} Road B2B vs ${g.homeAbbr} Home B2B)`);
  else if (g.awayB2B) scriptParts.push(`${g.homeAbbr} nghỉ đủ vs ${g.awayAbbr} dính Road B2B`);
  else if (g.homeB2B) scriptParts.push(`${g.awayAbbr} nghỉ đủ vs ${g.homeAbbr} dính B2B`);

  if (g.awayWinPct !== null && g.homeWinPct !== null) {
    const diff = g.homeWinPct - g.awayWinPct;
    if (diff >= 0.20) scriptParts.push(`Chênh lệch thành tích nghiêng mạnh về ${g.homeAbbr} (${g.homeRec} vs ${g.awayRec})`);
    else if (diff <= -0.20) scriptParts.push(`Chênh lệch thành tích nghiêng mạnh về ${g.awayAbbr} (${g.awayRec} vs ${g.homeRec})`);
  }

  if (lg === 'NHL' && (awayGoalie || homeGoalie)) {
    const ag = awayGoalie ? `${g.awayAbbr}: ${awayGoalie.goalie} (${awayGoalie.status})` : `${g.awayAbbr}: Chưa chốt`;
    const hg = homeGoalie ? `${g.homeAbbr}: ${homeGoalie.goalie} (${homeGoalie.status})` : `${g.homeAbbr}: Chưa chốt`;
    scriptParts.push(`Thủ môn [${ag} | ${hg}]`);
  }

  if (awayOut.length || homeOut.length) {
    const shiftNotes = [];
    if (awayOut.length) shiftNotes.push(`${g.awayAbbr} vắng ${awayOut.length} ca (${awayOut.slice(0, 3).map(p => p.name).join(', ')})`);
    if (homeOut.length) shiftNotes.push(`${g.homeAbbr} vắng ${homeOut.length} ca (${homeOut.slice(0, 3).map(p => p.name).join(', ')})`);
    scriptParts.push(`Nhân sự OUT/IR: ${shiftNotes.join(' · ')}`);
  }

  const roomEng = SPORT_ROOM_ENGINES[lg === 'NCAAF' ? 'NFL' : lg] || null;
  const positionalRoomAlerts = roomEng
    ? [...roomEng.scan(awayOut, g.awayAbbr).alerts, ...roomEng.scan(homeOut, g.homeAbbr).alerts]
    : [];

  return {
    awayOut, awayQ, homeOut, homeQ,
    awayGoalie, homeGoalie,
    awayStarters, homeStarters,
    positionalRoomAlerts,
    scriptRead: scriptParts.join(' · ') || 'Cân bằng thể lực & nhân sự — đối chiếu thêm đội hình xuất phát trước giờ bóng lăn.'
  };
}

// ====== SLATE AGGREGATOR v3.0 ======
async function buildUnifiedSlate(dateParam, forceFresh = false) {
  const cacheKey = `slate_v88:${dateParam}`;
  const hit = CACHE.get(cacheKey);
  const ttl = forceFresh ? MIN_FRESH_MS : SLATE_TTL_MS;
  if (hit && Date.now() - hit.ts < ttl) return hit.data;

  const todayEspn = toEspnDate(dateParam, 0);
  const yestEspn = toEspnDate(dateParam, -1);
  const todayIso = toIsoDate(dateParam, 0);
  const cstTodayIso = (() => {
    try {
      const p = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      return `${p.find(x => x.type === 'year').value}-${p.find(x => x.type === 'month').value}-${p.find(x => x.type === 'day').value}`;
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  })();
  const isTodaySlate = (todayIso === cstTodayIso);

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
  let nhlLines = {};
  let dfoGoalies = [];

  const leagues = [
    { sport: 'basketball', league: 'nba', label: 'NBA' },
    { sport: 'hockey', league: 'nhl', label: 'NHL' },
    { sport: 'football', league: 'nfl', label: 'NFL' },
    { sport: 'football', league: 'college-football', label: 'NCAAF' },
    { sport: 'soccer', league: 'uefa.champions', label: 'C1' },
    { sport: 'soccer', league: 'esp.1', label: 'LALIGA' },
    { sport: 'soccer', league: 'eng.1', label: 'EPL' }
  ];
  const nLeagues = leagues.length;

  const tasks = await Promise.allSettled([
    ...leagues.map(async lg => {
      const extraLimit = lg.label === 'NCAAF' ? '&groups=80&limit=100' : '';
      const checkB2B = (lg.label === 'NBA' || lg.label === 'NHL');
      const hasInjEndpoint = (lg.label === 'NBA' || lg.label === 'NHL' || lg.label === 'NFL');
      const [sbT, sbY, inj] = await Promise.all([
        safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${todayEspn}${extraLimit}`, { forceJson: true }),
        checkB2B
          ? safeFetch(`https://site.api.espn.com/apis/site/v2/sports/${lg.sport}/${lg.league}/scoreboard?dates=${yestEspn}`, { forceJson: true }).catch(() => ({ events: [] }))
          : Promise.resolve({ events: [] }),
        hasInjEndpoint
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
    fetchDailyFaceoffGoalies(),
    fetchRotowireInjuryReportJson('NBA'),
    fetchRotowireInjuryReportJson('NHL'),
    fetchRotowireInjuryReportJson('NFL')
  ]);

  for (let i = 0; i < nLeagues; i++) {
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

        const extractSideMetrics = (side) => {
          const stats = side.statistics || [];
          const out = {};
          stats.forEach(s => {
            const k = String(s.name || s.abbreviation || '').toLowerCase();
            const val = parseFloat(s.displayValue);
            if (!Number.isNaN(val)) {
              if (k === 'avgpoints' || k === 'points' || k === 'goals' || k === 'avggoals') out.scoring = val;
              else if (k === 'fieldgoalpct') out.fgPct = val;
              else if (k === 'rebounds' || k === 'avgrebounds') out.reb = val;
              else if (k === 'assists' || k === 'avgassists') out.ast = val;
            }
          });
          return out;
        };

        const awayShort = away.team.shortDisplayName || away.team.name || '';
        const homeShort = home.team.shortDisplayName || home.team.name || '';
        games.push({
          eventId: String(ev.id || ''),
          gameDate: todayIso,
          league: lg.label,
          matchup: `${awayAbbr} @ ${homeAbbr}`,
          awayAbbr, homeAbbr,
          awayShort, homeShort,
          awayName: away.team.displayName || awayShort || '',
          homeName: home.team.displayName || homeShort || '',
          awayLoc: away.team.location || awayShort || '',
          homeLoc: home.team.location || homeShort || '',
          aliases: [awayAbbr, homeAbbr, awayShort, homeShort, away.team.displayName || '', home.team.displayName || ''].filter(Boolean),
          awayRec: awayOverall,
          homeRec: homeOverall,
          awaySplit: awayRoadSplit,
          homeSplit: homeHomeSplit,
          awayWinPct: parseRecordWinPct(awayOverall, lg.label),
          homeWinPct: parseRecordWinPct(homeOverall, lg.label),
          awayRoadPct: parseRecordGames(awayRoadSplit) >= 4 ? parseRecordWinPct(awayRoadSplit, lg.label) : null,
          homeHomePct: parseRecordGames(homeHomeSplit) >= 4 ? parseRecordWinPct(homeHomeSplit, lg.label) : null,
          awayMetrics: extractSideMetrics(away),
          homeMetrics: extractSideMetrics(home),
          awayRank, homeRank,
          awayB2B, homeB2B,
          favAbbr, spreadDetails, spreadAbs, mlAbs, awayML, homeML, totalNum, timeStr
        });
      });

      // Parse ESPN injuries (resolving team abbr from tb.team.abbreviation, tb.displayName, tb.team.displayName, or athlete.team!)
      (inj.injuries || []).forEach(tb => {
        let rawAbbr = (tb.team && tb.team.abbreviation) || tb.abbreviation || '';
        if (!rawAbbr) {
          const tName = tb.displayName || (tb.team && (tb.team.displayName || tb.team.name)) || '';
          rawAbbr = resolveTeamAbbrFromName(lg.label, tName);
        }
        const teamAbbr = canonTeamAbbr(lg.label, rawAbbr);
        (tb.injuries || []).forEach(it => {
          const pName = it.athlete && (it.athlete.displayName || it.athlete.fullName);
          const pos = (it.athlete && it.athlete.position && it.athlete.position.abbreviation) || '';
          const athTeam = (it.athlete && it.athlete.team && it.athlete.team.abbreviation)
            ? canonTeamAbbr(lg.label, it.athlete.team.abbreviation)
            : teamAbbr;
          if (pName) {
            mergeInjury(injuries, teamInjuries, pName, {
              pos,
              team: athTeam,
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

  if (tasks[nLeagues].status === 'fulfilled') sourcesStatus.NHL_Official = true;
  if (tasks[nLeagues + 1].status === 'fulfilled' && tasks[nLeagues + 1].value && tasks[nLeagues + 1].value.ok) sourcesStatus.NBA_Official = true;

  const confirmedActive = {};

  // Merge RotoWire Lineups BEFORE CBS Sports so authoritative lineup teams lock first!
  // Only bind today's starters/goalies when requesting today's CST slate (avoid leaking today's goalie into T+1/T+2!)
  if (tasks[nLeagues + 5].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    if (isTodaySlate) {
      nbaStarters = tasks[nLeagues + 5].value.starters || {};
      nbaTeamStarters = tasks[nLeagues + 5].value.teamStarters || {};
      Object.assign(confirmedActive, tasks[nLeagues + 5].value.confirmedActive || {});
    }
    (tasks[nLeagues + 5].value.injuries || []).forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
  }

  if (tasks[nLeagues + 6].status === 'fulfilled') {
    sourcesStatus.RotoWire = true;
    if (isTodaySlate) {
      nhlGoalies = tasks[nLeagues + 6].value.goalies || {};
      nhlPP1 = tasks[nLeagues + 6].value.pp1 || {};
      nhlLines = tasks[nLeagues + 6].value.lines || {};
    }
    (tasks[nLeagues + 6].value.injuries || []).forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
  }

  // Merge RotoWire League-Wide Injury Report JSON (NBA/NHL/NFL) — catches full team injury lists!
  [nLeagues + 8, nLeagues + 9, nLeagues + 10].forEach(idx => {
    if (tasks[idx] && tasks[idx].status === 'fulfilled' && Array.isArray(tasks[idx].value) && tasks[idx].value.length) {
      sourcesStatus.RotoWire = true;
      tasks[idx].value.forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
    }
  });

  // v7.0: Fetch ESPN Live Game-Day Summaries for today's NBA & NHL games (catches late scratches & confirmed starters!)
  if (isTodaySlate) {
    const nbaEventIds = games.filter(g => g.league === 'NBA' && g.eventId).map(g => g.eventId);
    const nhlEventIds = games.filter(g => g.league === 'NHL' && g.eventId).map(g => g.eventId);
    const [nbaSumRes, nhlSumRes] = await Promise.allSettled([
      fetchEspnGameDaySummaries('NBA', 'basketball', nbaEventIds),
      fetchEspnGameDaySummaries('NHL', 'hockey', nhlEventIds)
    ]);
    [nbaSumRes, nhlSumRes].forEach(sr => {
      if (sr.status !== 'fulfilled' || !sr.value) return;
      (sr.value.injuries || []).forEach(item => mergeInjury(injuries, teamInjuries, item.name, item));
      Object.assign(confirmedActive, sr.value.confirmedActive || {});
      Object.entries(sr.value.starters || {}).forEach(([k, sObj]) => {
        nbaStarters[k] = sObj;
      });
      Object.entries(sr.value.teamStarters || {}).forEach(([tm, arr]) => {
        if (arr && arr.length >= 5) nbaTeamStarters[tm] = arr;
      });
    });
  }

  [nLeagues + 2, nLeagues + 3, nLeagues + 4].forEach(idx => {
    if (tasks[idx].status === 'fulfilled' && tasks[idx].value.length) {
      sourcesStatus.CBS_Sports = true;
      tasks[idx].value.forEach(item => {
        // Extra guard: if NBA player is a known RotoWire/ESPN starter on team X, ignore conflicting CBS team Y
        const stHit = nbaStarters[norm(item.name)];
        if (stHit && stHit.team && item.team && stHit.team !== item.team) {
          item.team = stHit.team;
        }
        mergeInjury(injuries, teamInjuries, item.name, item);
      });
    }
  });

  // v7.0 CONFIRMED-ACTIVE RECONCILIATION: Xóa ngay nhãn OUT/Q cũ nếu cầu thủ đã chính thức Confirmed Active/Starting hôm nay!
  Object.entries(confirmedActive).forEach(([kNorm, actObj]) => {
    if (injuries[kNorm]) {
      const tk = `${injuries[kNorm].league}:${injuries[kNorm].team}`;
      if (teamInjuries[tk]) delete teamInjuries[tk][kNorm];
      delete injuries[kNorm];
    }
    const baseK = stripSuffixTokens(kNorm).join(' ');
    if (baseK && injuries[baseK]) {
      const tk2 = `${injuries[baseK].league}:${injuries[baseK].team}`;
      if (teamInjuries[tk2]) delete teamInjuries[tk2][baseK];
      delete injuries[baseK];
    }
  });

  if (tasks[nLeagues + 7].status === 'fulfilled' && tasks[nLeagues + 7].value) {
    if (tasks[nLeagues + 7].value.pageLoaded || (tasks[nLeagues + 7].value.found && tasks[nLeagues + 7].value.found.length)) {
      sourcesStatus.DailyFaceoff = true;
    }
    dfoGoalies = isTodaySlate ? (tasks[nLeagues + 7].value.found || []) : [];
    if (isTodaySlate) {
      Object.values(nhlGoalies).forEach(gObj => {
        const hitG = dfoGoalies.find(d => norm(d.goalie) === norm(gObj.goalie));
        if (hitG) {
          if (/confirm/i.test(hitG.status)) gObj.status = 'Confirmed';
          gObj.source = 'RotoWire + DailyFaceoff';
        }
      });
    }
  }

  // Attach full Two-Team Master Homework Dossier to every game on the slate!
  games.forEach(g => {
    g.homework = synthesizeGameHomework(g, teamInjuries, nbaTeamStarters, nhlGoalies);
  });

  const injuriesBySport = { NBA: {}, NHL: {}, NFL: {} };
  Object.entries(injuries || {}).forEach(([k, v]) => {
    if (!v) return;
    const sp = String(v.league || '').toUpperCase();
    if (injuriesBySport[sp]) injuriesBySport[sp][k] = v;
  });

  const out = {
    ok: true,
    version: 'v8.9',
    date: todayIso,
    serverTs: Date.now(),
    aiServerReady: !!process.env.GEMINI_API_KEY,
    syncedAt: new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' CST',
    sourcesStatus,
    games,
    b2bTeams,
    injuries,
    injuriesBySport,
    nbaStarters,
    nhlGoalies,
    dfoGoalies,
    nhlPP1,
    nhlLines
  };
  CACHE.set(cacheKey, { ts: Date.now(), data: out });
  return out;
}

// ====== PLAYER MULTI-SOURCE LOOKUP ======
async function lookupMultiSourcePlayer(name, sportHint, isTeam = false, forceFresh = false) {
  const key = `player_v88:${norm(name)}:${sportHint || ''}:${isTeam ? 'T' : 'P'}`;
  const hit = CACHE.get(key);
  const ttl = forceFresh ? MIN_FRESH_MS : PLAYER_TTL_MS;
  if (hit && Date.now() - hit.ts < ttl) return hit.data;

  if (isTeam) {
    const resolvedTeam = resolveTeamAnySport(name, sportHint);
    let matchedGame = null;
    try {
      const slate = await buildUnifiedSlate(getCstDateIso(), false);
      if (resolvedTeam) {
        matchedGame = (slate.games || []).find(g => g.league === resolvedTeam.league && (g.awayAbbr === resolvedTeam.abbr || g.homeAbbr === resolvedTeam.abbr)) || null;
      } else {
        const pm = parseMatchupFromTextV88(name, sportHint, slate.games || []);
        if (pm) matchedGame = pm.game || null;
      }
    } catch (e) {}
    const newsRes = await Promise.allSettled([fetchGoogleNews24h(name, (resolvedTeam && resolvedTeam.league) || sportHint, true)]);
    const news24h = newsRes[0].status === 'fulfilled' ? newsRes[0].value : [];
    const data = {
      ok: true,
      teamAbbr: resolvedTeam ? resolvedTeam.abbr : (matchedGame ? matchedGame.awayAbbr : ''),
      league: resolvedTeam ? resolvedTeam.league : (matchedGame ? matchedGame.league : (sportHint || '')),
      matchup: matchedGame ? `${matchedGame.awayAbbr} @ ${matchedGame.homeAbbr}` : '',
      matchedGame,
      espnPlayer: null,
      nhlPlayer: null,
      news24h,
      verifiedSources: ['ESPN Slate', 'Google News 24h']
    };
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

  if (!nhlPlayer && espnPlayer && espnPlayer.league === 'NHL') {
    try { nhlPlayer = await fetchNhlOfficialPlayer(name); } catch (e) {}
  }
  if (sportHint && sportHint !== 'NHL' && (!espnPlayer || espnPlayer.league !== 'NHL')) {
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

// ====== HIGH-SPEED GEMINI MODEL DISCOVERY & INDEPENDENT VETERAN ANALYST ENGINE (v3.5 — ~3s Speed & Zero 429!) ======
const MODEL_LIST_CACHE = new Map();
const MODEL_TTL_MS = 30 * 60 * 1000;

function scoreGeminiModelName(fullName) {
  const id = String(fullName || '').replace(/^models\//, '').toLowerCase();
  if (!id.startsWith('gemini-')) return -999;
  if (/tts|image|imagen|veo|embedding|aqa|robotics|computer-use|audio|learnlm|gemma|bisheng|thinking|\bpro\b|-pro|gemini-1\.5|gemini-1\.0|8b|live|native-audio/.test(id)) return -999;
  if (id === 'gemini-2.5-flash') return 265;
  if (id === 'gemini-flash-latest') return 260;
  if (id === 'gemini-3-flash' || id === 'gemini-3.0-flash') return 258;
  if (/^gemini-3.*flash(?!-lite)/.test(id)) return 252;
  if (/^gemini-2\.5-flash(?!-lite)/.test(id) && !/exp/.test(id)) return 242;
  if (id === 'gemini-2.0-flash') return 228;
  if (/^gemini-2\.0-flash(?!-lite)/.test(id) && !/exp/.test(id)) return 215;
  if (id === 'gemini-flash-lite-latest') return 180;
  if (/^gemini-2\.5-flash-lite/.test(id)) return 165;
  if (id.includes('flash')) return 135;
  return -999;
}

async function discoverGeminiModels(apiKey) {
  const cleanKey = String(apiKey || '').replace(/\s+/g, '').trim();
  const cacheKey = `v35:${cleanKey}`;
  const hit = MODEL_LIST_CACHE.get(cacheKey);
  if (hit && Date.now() - hit.ts < MODEL_TTL_MS) return hit.models;

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`;
  const data = await safeFetch(url, { forceJson: true }, 4500);
  const rawModels = (data && Array.isArray(data.models)) ? data.models : [];

  const ranked = rawModels
    .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
    .map(m => ({ id: String(m.name || '').replace(/^models\//, ''), score: scoreGeminiModelName(m.name) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(x => x.id);

  const finalModels = ranked.length
    ? ranked.slice(0, 5)
    : ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];

  MODEL_LIST_CACHE.set(cacheKey, { ts: Date.now(), models: finalModels });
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

function sanitizeIndependentText(str) {
  return String(str || '')
    .replace(/\b(theo\s+(?:các\s+)?chuyên\s+gia(?:\s+trên\s+mạng)?|giới\s+chuyên\s+môn\s+(?:đánh\s+giá|nhận\s+định|dự\s+đoán)|theo\s+dự\s+đoán\s+trên\s+mạng|theo\s+truyền\s+thông|theo\s+đám\s+đông|dư\s+luận\s+cho\s+rằng|theo\s+nhận\s+định\s+chung)\b[:,]?\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeActionByLight(light, rawAction) {
  const cleanBody = sanitizeIndependentText(rawAction)
    .replace(/^(?:🟢|🟡|🔴|➡️|\s)*(?:giữ\s*nguyên(?:\s*(?:red|yellow|green|đỏ|vàng|xanh|kèo))?|giữ\s*kèo|cắt\s*bỏ(?:\s*hoàn\s*toàn)?|loại\s*bỏ|chỉnh\s*đệm(?:\s*\/\s*tối\s*ưu)?|hạ\s*đệm(?:\s*\/\s*đổi\s*combo)?|sửa\s*kèo)\s*[-–—:|.]*\s*/i, '')
    .trim();

  if (light === 'green') {
    return `🟢 GIỮ KÈO — ${cleanBody || 'Đúng kịch bản trận & đạt lớp đệm an toàn.'}`;
  }
  if (light === 'red') {
    return `🔴 CẮT BỎ — ${cleanBody || 'Ngược kịch bản hoặc thiếu đệm an toàn, loại khỏi vé.'}`;
  }
  const usableYellow = (cleanBody && !/^(?:giữ\s*nguyên|hợp\s*lý|đạt\s*chuẩn|tốt|ổn)$/i.test(cleanBody))
    ? cleanBody
    : 'Xoay ngang sang cửa Combo (PRA / P+A / P+R / R+A) hoặc giữ đúng mốc Mainline có đệm >= 10%.';
  return `🟡 XOAY COMBO / CHỈNH KÈO — ${usableYellow}`;
}


// ====== 11. v7.6 DEEP 5-BUCKET LIVE INTEL RADAR & AI DISTILLER ======
const INTEL_TTL_MS = 90 * 1000;

function isNoisyBettingFluffTitleV76(title) {
  return /\b(prediction|predictions|best bet|best bets|parlay|parlays|picks against the spread|ats picks|odds|spread pick|moneyline pick|betting preview|how to watch|live stream|fantasy rankings|start 'em|sit 'em|waiver wire rankings|mock draft|power rankings|player props to bet|prop bets|dfs picks|draftkings lineup|fanduel lineup|promo code|bonus bet|watch live|tv channel|live updates|game thread)\b/i.test(String(title || ''));
}

function classifyIntelBucketsV76(title, summary) {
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
  const hasRealVolumeShift = /\b(ruled out|did not travel|placed on ir|dnp|inactive|elevated|snap|snaps|90%|80%|every-down|starting|will start|pp1|line 1|top-6|vacated|takes over|lead back|te1|wr1|rb1|more touches|get the ball|get him the ball)\b/i.test(txt);
  const hasEmptyCoachspeakTrap = /\b(blocking|effort|ownership|maturing|rebuild|next six weeks|pass protecting|pass protection|committee|split|practice habits)\b/i.test(txt) && !/\b(90%|every-down|bellcow|wr1|te1|rb1|pp1)\b/i.test(txt);
  if (hasEmptyCoachspeakTrap && buckets.includes('COACH_QUOTE')) signalQuality = 'TRAP_WATCH';
  else if (hasRealVolumeShift) signalQuality = 'REAL_SHIFT';

  let priority = 1;
  if (buckets.includes('INJURY') || buckets.includes('APPOINTED_ROLE') || buckets.includes('QB_HABIT')) priority += 1;
  if (buckets.includes('COACH_HABIT') || signalQuality === 'REAL_SHIFT' || /\b(ruled out|did not travel|inactive|dnp|will start|elevated)\b/i.test(txt)) priority += 1;
  return { buckets, tags: buckets, signalQuality, priority: Math.min(3, priority) };
}

function makeIntelIdV76(sport, title) {
  const base = `${String(sport || 'ALL').toUpperCase()}:${norm(title).slice(0, 84)}`;
  let hash = 2166136261;
  for (let i = 0; i < base.length; i++) {
    hash ^= base.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `intel_${String(sport || 'all').toLowerCase()}_${(hash >>> 0).toString(36)}`;
}

function extractRssItemsV76(xml, defaultSource, sport, maxItems = 18) {
  const items = [];
  const nowMs = Date.now();
  const itemRe = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(String(xml || ''))) !== null && items.length < 80) {
    const blk = m[1];
    const rawTitle = (blk.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i) || [])[1] || '';
    const rawDesc = (blk.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || [])[1] || '';
    const rawLink = (blk.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '';
    const rawPub = (blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) ||
                    blk.match(/<dc:date>([\s\S]*?)<\/dc:date>/i) ||
                    blk.match(/<published>([\s\S]*?)<\/published>/i) || [])[1] || '';
    const rawSrc = (blk.match(/<source[^>]*>([\s\S]*?)<\/source>/i) || [])[1] || defaultSource;

    const title = stripTags(rawTitle);
    const summary = stripTags(rawDesc).slice(0, 340);
    const source = stripTags(rawSrc) || defaultSource;
    const url = stripTags(rawLink);
    if (!title || title.length < 10 || isNoisyBettingFluffTitleV76(title)) continue;

    let ts = nowMs - 3600 * 1000;
    if (rawPub) {
      const parsedTs = new Date(stripTags(rawPub)).getTime();
      if (!Number.isNaN(parsedTs) && parsedTs > 0) ts = Math.min(nowMs, parsedTs);
    }

    const entities = [];
    const colonPrefix = title.match(/^([A-Z][a-zA-Z'.\-]+(?:\s+[A-Z][a-zA-Z'.\-]+){1,2})\s*:/);
    if (colonPrefix && colonPrefix[1]) entities.push(colonPrefix[1].trim());

    const cls = classifyIntelBucketsV76(title, summary);
    items.push({
      id: makeIntelIdV76(sport, title),
      sport,
      title,
      summary: summary && norm(summary) !== norm(title) ? summary : '',
      source,
      url,
      ts,
      buckets: cls.buckets,
      tags: cls.tags,
      signalQuality: cls.signalQuality,
      priority: cls.priority,
      entities
    });
  }
  items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return items.slice(0, maxItems);
}

async function fetchEspnSportNewsV76(sportPath, leaguePath, label) {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/${leaguePath}/news?limit=24`;
  const data = await safeFetch(url, { forceJson: true }, 5200);
  const arts = (data && Array.isArray(data.articles)) ? data.articles : [];
  const out = [];
  for (const a of arts) {
    const title = stripTags(a.headline || '');
    const summary = stripTags(a.description || '').slice(0, 340);
    if (!title || isNoisyBettingFluffTitleV76(title)) continue;
    const entities = [];
    (a.categories || []).forEach(c => {
      if (!c) return;
      if (c.type === 'athlete' && c.description) entities.push(String(c.description).trim());
      else if (c.type === 'team' && c.description) {
        const desc = String(c.description).trim();
        entities.push(desc);
        const ab = resolveTeamAbbrFromName(label, desc);
        if (ab) entities.push(ab);
      }
    });
    const ts = a.published ? (new Date(a.published).getTime() || Date.now()) : Date.now();
    const cls = classifyIntelBucketsV76(title, summary);
    out.push({
      id: makeIntelIdV76(label, title),
      sport: label,
      title,
      summary: summary && norm(summary) !== norm(title) ? summary : '',
      source: 'ESPN News',
      url: (a.links && a.links.web && a.links.web.href) || '',
      ts,
      buckets: cls.buckets,
      tags: cls.tags,
      signalQuality: cls.signalQuality,
      priority: cls.priority,
      entities: [...new Set(entities)].slice(0, 8)
    });
  }
  return out;
}

async function fetchTargetedGoogleNewsV76(query, sourceLabel, sport, maxItems = 12) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
  const xml = await safeFetch(url, {}, 5200);
  return extractRssItemsV76(xml, sourceLabel, sport, maxItems);
}


// ====== 11A-SOCIAL. v7.7 FREE LIVE BLUESKY SOCIAL WIRE (NO API KEY REQUIRED) ======
const BSKY_PUBLIC_API = 'https://public.api.bsky.app/xrpc';
const BSKY_SPORTS_ACCOUNTS_V77 = {
  NFL: [
    { handle: 'rapsheet.bsky.social', label: '📱 Social · Ian Rapoport' },
    { handle: 'tompelissero.bsky.social', label: '📱 Social · Tom Pelissero' },
    { handle: 'adamscheftermirror.bsky.social', label: '📱 Social · Schefter Mirror' },
    { handle: 'nflnewsreposterbot.bsky.social', label: '📱 Social · NFL Insiders Wire' },
    { handle: '32beatwriters.com', label: '📱 Social · 32BeatWriters' },
    { handle: 'rotowirenfl.bsky.social', label: '📱 Social · RotoWire NFL' },
    { handle: 'insidenflnews.bsky.social', label: '📱 Social · Inside NFL Wire' },
    { handle: 'fieldyates.bsky.social', label: '📱 Social · Field Yates' }
  ],
  NBA: [
    { handle: 'shamsbot.bsky.social', label: '📱 Social · Shams Charania' },
    { handle: 'underdognba.bsky.social', label: '📱 Social · Underdog NBA' },
    { handle: 'insidenbanews.bsky.social', label: '📱 Social · NBA Insiders Wire' },
    { handle: 'rotowirenba.bsky.social', label: '📱 Social · RotoWire NBA' },
    { handle: 'thesteinline.bsky.social', label: '📱 Social · Marc Stein' },
    { handle: 'jakelfischer.bsky.social', label: '📱 Social · Jake Fischer' },
    { handle: 'hoopsrumors.bsky.social', label: '📱 Social · Hoops Rumors' }
  ],
  NHL: [
    { handle: 'lineslineslines.bsky.social', label: '📱 Social · NHL Lines & Goalies' },
    { handle: 'puckpedia.com', label: '📱 Social · PuckPedia' },
    { handle: 'prohockeyrumors.bsky.social', label: '📱 Social · ProHockeyRumors' },
    { handle: 'rotowirenhl.bsky.social', label: '📱 Social · RotoWire NHL' },
    { handle: 'nhlinjuryviz.bsky.social', label: '📱 Social · NHLInjuryViz' },
    { handle: 'dfotoronto.bsky.social', label: '📱 Social · Daily Faceoff' },
    { handle: 'wyshynski.bsky.social', label: '📱 Social · Greg Wyshynski' }
  ]
};

function isActionableSocialPostV77(text) {
  if (!text || text.length < 24) return false;
  if (isNoisyBettingFluffTitleV76(text)) return false;
  if (/^(happy |merry |good morning|gm |rt if|giveaway|subscribe|podcast episode|watch live)/i.test(text.trim())) return false;
  return /\b(out|doubtful|questionable|probable|gtd|dnp|limited|full practice|ir|ltir|off ir|injured|injury|acl|achilles|mcl|torn|protocol|cleared|concussion|hamstring|ankle|knee|shoulder|groin|calf|quad|wrist|thumb|rib|foot|hip|illness|inactive|active|available|return|warmups|shootaround|scratched|healthy scratch|elevated|activated|practice squad|did not travel|will start|starting|starter|lineup|morning skate|line 1|pp1|power play|goalie|coach|oc |hc |coordinator|snaps|snap share|more touches|get him the ball|larger role|bigger role|step up|bellcow|committee|target|checkdown|12 personnel|13 personnel|red zone|minutes|rotation|waived|signed|traded|suspended|fined)\b/i.test(text);
}

function bskyPostToIntelItemV77(postObj, sport, sourceLabel) {
  const rec = (postObj && postObj.record) || {};
  const rawText = String(rec.text || '').replace(/\s+/g, ' ').trim();
  if (!isActionableSocialPostV77(rawText)) return null;

  const createdStr = rec.createdAt || (postObj && postObj.indexedAt) || '';
  const ts = createdStr ? (new Date(createdStr).getTime() || Date.now()) : Date.now();
  if ((Date.now() - ts) > (3 * 24 * 3600 * 1000)) return null;

  const title = rawText.length > 135 ? (rawText.slice(0, 132).trim() + '…') : rawText;
  const summary = rawText.length > 135 ? rawText.slice(0, 320) : '';
  const handle = (postObj && postObj.author && postObj.author.handle) || '';
  const rkey = String((postObj && postObj.uri) || '').split('/').pop() || '';
  const url = (handle && rkey) ? `https://bsky.app/profile/${handle}/post/${rkey}` : '';
  const cls = classifyIntelBucketsV76(title, summary);

  return {
    id: makeIntelIdV76(sport, 'bsky_' + title),
    sport,
    title,
    summary,
    source: sourceLabel || (handle ? `📱 Bsky · @${handle}` : '📱 Bluesky Social'),
    url,
    ts,
    buckets: cls.buckets,
    tags: cls.tags,
    signalQuality: cls.signalQuality,
    priority: Math.min(3, cls.priority + 1),
    isSocial: true,
    entities: []
  };
}

async function fetchBlueskyAuthorFeedV77(handle, sourceLabel, sport, limit = 12) {
  const url = `${BSKY_PUBLIC_API}/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(handle)}&limit=${limit}&filter=posts_no_replies`;
  const data = await safeFetch(url, { forceJson: true }, 4600);
  const feed = (data && Array.isArray(data.feed)) ? data.feed : [];
  const out = [];
  for (const row of feed) {
    const it = bskyPostToIntelItemV77(row && row.post, sport, sourceLabel);
    if (it) out.push(it);
  }
  return out;
}

async function fetchBlueskySearchV77(query, sourceLabel, sport, limit = 12) {
  const url = `${BSKY_PUBLIC_API}/app.bsky.feed.searchPosts?q=${encodeURIComponent(query)}&sort=latest&limit=${limit}`;
  const data = await safeFetch(url, { forceJson: true }, 4600);
  const posts = (data && Array.isArray(data.posts)) ? data.posts : [];
  const out = [];
  for (const p of posts) {
    const it = bskyPostToIntelItemV77(p, sport, sourceLabel);
    if (it) out.push(it);
  }
  return out;
}

function chronoIntelSortV88(a, b) {
  const ta = a.ts || 0;
  const tb = b.ts || 0;
  if (Math.abs(tb - ta) <= 10 * 60 * 1000) {
    return ((b.priority || 1) - (a.priority || 1)) || (tb - ta);
  }
  return tb - ta;
}

async function buildLiveIntelRadar(sportFilter = 'ALL', forceFresh = false) {
  const sp = String(sportFilter || 'ALL').toUpperCase();
  const cacheKey = `intel_radar_v88:${sp}`;
  const hit = CACHE.get(cacheKey);
  const ttl = forceFresh ? MIN_FRESH_MS : INTEL_TTL_MS;
  if (hit && Date.now() - hit.ts < ttl) return hit.data;

  const wantNfl = (sp === 'ALL' || sp === 'NFL');
  const wantNba = (sp === 'ALL' || sp === 'NBA');
  const wantNhl = (sp === 'ALL' || sp === 'NHL');

  const jobs = [];
  const pushJob = (name, fn) => jobs.push({ name, promise: fn() });

  if (wantNfl) {
    pushJob('ESPN_NFL', () => fetchEspnSportNewsV76('football', 'nfl', 'NFL'));
    pushJob('Yahoo_NFL', () => safeFetch('https://sports.yahoo.com/nfl/rss.xml', {}, 5000).then(x => extractRssItemsV76(x, 'Yahoo Sports NFL', 'NFL', 20)));
    pushJob('PFT_NFL', () => safeFetch('https://www.nbcsports.com/nfl/profootballtalk/rss', {}, 5000).then(x => extractRssItemsV76(x, 'ProFootballTalk', 'NFL', 20)));
    pushJob('CBS_NFL', () => safeFetch('https://www.cbssports.com/rss/headlines/nfl/', {}, 4800).then(x => extractRssItemsV76(x, 'CBS Sports NFL', 'NFL', 16)));
    pushJob('RotoWire_NFL', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NFL', {}, 5000).then(x => extractRssItemsV76(x, 'RotoWire NFL', 'NFL', 18)));
    pushJob('PFR_NFL', () => safeFetch('https://www.profootballrumors.com/feed', {}, 4800).then(x => extractRssItemsV76(x, 'ProFootballRumors', 'NFL', 16)));
    pushJob('Breaking6h_NFL', () => fetchTargetedGoogleNewsV76(
      '(NFL) AND (injury OR "ruled out" OR activated OR "injured reserve" OR concussion OR ACL OR questionable OR elevated OR starter OR coach) when:6h',
      'Breaking NFL 6h', 'NFL', 18
    ));
    pushJob('CoachPresser_NFL', () => fetchTargetedGoogleNewsV76(
      '(NFL) AND ("head coach" OR "offensive coordinator" OR "more touches" OR "get him the ball" OR "step up" OR "larger role" OR "12 personnel" OR "13 personnel" OR "red zone") when:1d',
      'Coach Presser NFL', 'NFL', 14
    ));
    pushJob('RoleAndQB_NFL', () => fetchTargetedGoogleNewsV76(
      '(NFL) AND ("ruled out" OR "did not travel" OR "elevated" OR "DNP" OR "starting QB" OR "checkdown" OR "snap share" OR "bellcow" OR "committee" OR "activated from IR") when:1d',
      'Beat Role/QB NFL', 'NFL', 14
    ));
    BSKY_SPORTS_ACCOUNTS_V77.NFL.forEach(acc => pushJob(`Bsky_${acc.handle}`, () => fetchBlueskyAuthorFeedV77(acc.handle, acc.label, 'NFL', 10)));
    pushJob('BskySearch_NFL', () => fetchBlueskySearchV77('NFL ("ruled out" OR "DNP" OR "activated" OR "ACL" OR "concussion" OR "elevated" OR "will start" OR "snap share")', '📱 Social · NFL Live Search', 'NFL', 12));
  }
  if (wantNba) {
    pushJob('ESPN_NBA', () => fetchEspnSportNewsV76('basketball', 'nba', 'NBA'));
    pushJob('Yahoo_NBA', () => safeFetch('https://sports.yahoo.com/nba/rss.xml', {}, 5000).then(x => extractRssItemsV76(x, 'Yahoo Sports NBA', 'NBA', 20)));
    pushJob('CBS_NBA', () => safeFetch('https://www.cbssports.com/rss/headlines/nba/', {}, 4800).then(x => extractRssItemsV76(x, 'CBS Sports NBA', 'NBA', 16)));
    pushJob('RotoWire_NBA', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NBA', {}, 5000).then(x => extractRssItemsV76(x, 'RotoWire NBA', 'NBA', 16)));
    pushJob('HoopsRumors_NBA', () => safeFetch('https://www.hoopsrumors.com/feed', {}, 4800).then(x => extractRssItemsV76(x, 'HoopsRumors', 'NBA', 16)));
    pushJob('Breaking6h_NBA', () => fetchTargetedGoogleNewsV76(
      '(NBA) AND (injury OR "ruled out" OR questionable OR "starting lineup" OR "will start" OR "minutes" OR rotation OR upgraded OR downgraded) when:6h',
      'Breaking NBA 6h', 'NBA', 18
    ));
    pushJob('CoachRole_NBA', () => fetchTargetedGoogleNewsV76(
      '(NBA) AND (coach OR "starting lineup" OR "minutes restriction" OR "ruled out" OR "questionable" OR "larger role" OR "rotation" OR "downgraded" OR "upgraded") when:1d',
      'Beat Role NBA', 'NBA', 14
    ));
    BSKY_SPORTS_ACCOUNTS_V77.NBA.forEach(acc => pushJob(`Bsky_${acc.handle}`, () => fetchBlueskyAuthorFeedV77(acc.handle, acc.label, 'NBA', 10)));
    pushJob('BskySearch_NBA', () => fetchBlueskySearchV77('NBA ("ruled out" OR "will start" OR "starting lineup" OR "minutes" OR "questionable" OR "available")', '📱 Social · NBA Live Search', 'NBA', 12));
  }
  if (wantNhl) {
    pushJob('ESPN_NHL', () => fetchEspnSportNewsV76('hockey', 'nhl', 'NHL'));
    pushJob('Yahoo_NHL', () => safeFetch('https://sports.yahoo.com/nhl/rss.xml', {}, 5000).then(x => extractRssItemsV76(x, 'Yahoo Sports NHL', 'NHL', 18)));
    pushJob('CBS_NHL', () => safeFetch('https://www.cbssports.com/rss/headlines/nhl/', {}, 4800).then(x => extractRssItemsV76(x, 'CBS Sports NHL', 'NHL', 14)));
    pushJob('RotoWire_NHL', () => safeFetch('https://www.rotowire.com/rss/news.php?sport=NHL', {}, 5000).then(x => extractRssItemsV76(x, 'RotoWire NHL', 'NHL', 16)));
    pushJob('PHR_NHL', () => safeFetch('https://www.prohockeyrumors.com/feed', {}, 4800).then(x => extractRssItemsV76(x, 'ProHockeyRumors', 'NHL', 14)));
    pushJob('Breaking6h_NHL', () => fetchTargetedGoogleNewsV76(
      '(NHL) AND ("starting goalie" OR "morning skate" OR scratched OR "ruled out" OR PP1 OR "injured reserve" OR lineup) when:6h',
      'Breaking NHL 6h', 'NHL', 16
    ));
    pushJob('LineRush_NHL', () => fetchTargetedGoogleNewsV76(
      '(NHL) AND ("morning skate" OR "line rush" OR "PP1" OR "power play" OR "starting goalie" OR "scratched" OR "ruled out" OR "top line" OR "week-to-week") when:1d',
      'Morning Skate NHL', 'NHL', 14
    ));
    BSKY_SPORTS_ACCOUNTS_V77.NHL.forEach(acc => pushJob(`Bsky_${acc.handle}`, () => fetchBlueskyAuthorFeedV77(acc.handle, acc.label, 'NHL', 10)));
    pushJob('BskySearch_NHL', () => fetchBlueskySearchV77('NHL ("morning skate" OR "starting goalie" OR "PP1" OR "ruled out" OR "scratched" OR "line 1")', '📱 Social · NHL Live Search', 'NHL', 12));
  }

  // Also pull latest GitHub raw intel-memory.json (+ local fallback) so 24/7 cron items merge seamlessly
  pushJob('GitHub_Memory', async () => {
    try {
      const gh = await safeFetch(`https://raw.githubusercontent.com/edwardp90/CHECKKEO/main/intel-memory.json?t=${Date.now()}`, { forceJson: true }, 3800);
      if (gh && Array.isArray(gh.items)) return gh.items;
    } catch (e) {}
    try {
      const p = path.join(process.cwd(), 'intel-memory.json');
      if (fs.existsSync(p)) {
        const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
        if (parsed && Array.isArray(parsed.items)) return parsed.items;
      }
    } catch (e) {}
    return [];
  });

  const settled = await Promise.allSettled(jobs.map(j => j.promise));
  const sourcesOk = [];
  const byId = new Map();
  const seenNormTitles = new Set();
  const maxAgeMs = 7 * 24 * 3600 * 1000;
  const nowMs = Date.now();

  settled.forEach((res, idx) => {
    if (res.status !== 'fulfilled' || !Array.isArray(res.value)) return;
    if (res.value.length > 0) sourcesOk.push(jobs[idx].name);
    for (const rawItem of res.value) {
      if (!rawItem || !rawItem.title) continue;
      const itemSport = String(rawItem.sport || '').toUpperCase();
      if (sp !== 'ALL' && itemSport !== sp) continue;
      if ((nowMs - (rawItem.ts || 0)) > maxAgeMs) continue;
      const item = { ...rawItem, pinned: false };
      const nt = norm(item.title).slice(0, 72);
      if (!nt || seenNormTitles.has(nt)) continue;
      seenNormTitles.add(nt);
      if (!byId.has(item.id)) byId.set(item.id, item);
    }
  });

  const allSorted = [...byId.values()].sort(chronoIntelSortV88);
  const bySport = { NBA: [], NHL: [], NFL: [] };
  allSorted.forEach(it => {
    const s = String(it.sport || '').toUpperCase();
    if (bySport[s] && bySport[s].length < 75) bySport[s].push(it);
  });
  const items = sp === 'ALL'
    ? [...bySport.NBA, ...bySport.NHL, ...bySport.NFL].sort(chronoIntelSortV88)
    : (bySport[sp] || allSorted.slice(0, 60));

  const out = {
    ok: true,
    version: 'v8.9',
    sport: sp,
    syncedAt: new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' CST',
    sourcesOk,
    countsBySport: { NBA: bySport.NBA.length, NHL: bySport.NHL.length, NFL: bySport.NFL.length },
    count: items.length,
    bySport,
    items
  };
  CACHE.set(cacheKey, { ts: Date.now(), data: out });
  return out;
}

// ====== 11B. v7.6 AI 5-BUCKET HOMEWORK MEMORY DISTILLER (/api/intel-distill) ======
async function distillIntelTo5Buckets(payload) {
  const rawKey = (payload && payload.clientApiKey) || process.env.GEMINI_API_KEY || '';
  const apiKey = String(rawKey).replace(/\s+/g, '').trim();
  if (!apiKey) {
    return { ok: false, needKey: true, error: 'Chưa có Gemini API Key để AI tự chắt lọc 5 hộc bộ nhớ.' };
  }
  const rawItems = Array.isArray(payload && payload.items) ? payload.items.slice(0, 45) : [];
  if (!rawItems.length) return { ok: false, error: 'Không có tin thô để chắt lọc.' };

  const candidates = await discoverGeminiModels(apiKey);
  const sys = [
    'Bạn là Chuyên gia Chắt Lọc Trí Nhớ Master Homework 5 Hộc (NFL, NBA, NHL).',
    'Nhiệm vụ: Từ danh sách tin thô (họp báo HLV, beat reporter, chấn thương, snap/lineup), rút trích TỐI ĐA 15 thẻ tri thức cốt lõi, sắc bén nhất phục vụ chấm kèo prop & game script.',
    'Phân loại mỗi thẻ vào 1–2 hộc chính xác nhất trong 5 hộc:',
    '1. INJURY: Chấn thương OUT/IR/DNP/không lên máy bay/elevated từ practice squad (kèm trường `injuryOverride`: "OUT: Tên" hoặc "Q: Tên" nếu rõ trạng thái).',
    '2. COACH_QUOTE: Quote trực tiếp của HC/OC — BẮT BUỘC đánh giá `signalQuality`: "REAL_SHIFT" (có khoảng trống chấn thương/snap tăng thật) hoặc "TRAP_WATCH" (coachspeak khen effort/blocking/rebuild rỗng).',
    '3. COACH_HABIT: Thói quen gọi bài & xoay tua của HLV (12/13 personnel, red-zone trust, chia carry 50/50, giới hạn phút, rút trụ cột Q4).',
    '4. APPOINTED_ROLE: Vai trò thực tế HLV giao (TE1 90% snap, WR1/slot, bellcow RB, Starter mới lên, PP1/Line 1, Goalie confirmed).',
    '5. QB_HABIT: Thói quen QB xuất phát (tự chạy ăn carry RB, xả checkdown cho RB/TE, Top 2 Fav Targets, QB dự bị đá chính).',
    'Bỏ qua tin rác, tin không có tác động kèo. Viết ngắn gọn, rõ tên cầu thủ & mã đội (VD: CHI, GB, SF, LAL, EDM).',
    'Trả về ĐÚNG JSON: {"distilled": [{"sport": "NFL|NBA|NHL", "buckets": ["COACH_QUOTE","APPOINTED_ROLE"], "signalQuality": "REAL_SHIFT|TRAP_WATCH|NEUTRAL", "title": "Tiêu đề ngắn chuẩn Homework", "summary": "1-2 câu chốt bản chất & tác động prop/script", "entities": ["Tên Cầu Thủ","Mã Đội"], "injuryOverride": "", "priority": 3}]}'
  ].join('\n');

  const compactInput = rawItems.map(it => ({
    sport: it.sport || 'ALL',
    source: it.source || '',
    title: String(it.title || '').slice(0, 150),
    summary: String(it.summary || '').slice(0, 220)
  }));

  let lastErr = 'Distill AI failed';
  for (const modelId of candidates.slice(0, 3)) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const genCfg = { temperature: 0.15, responseMimeType: 'application/json' };
      if (/^gemini-2\.5-flash/.test(modelId)) genCfg.thinkingConfig = { thinkingBudget: 0 };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: [{ parts: [{ text: JSON.stringify({ items: compactInput }) }] }],
          generationConfig: genCfg
        }),
        signal: ctrl.signal
      });
      if (!res.ok) { lastErr = `${modelId} HTTP ${res.status}`; continue; }
      const j = await res.json();
      const txt = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('').trim();
      const parsed = extractJsonObject(txt);
      const list = Array.isArray(parsed && parsed.distilled) ? parsed.distilled : [];
      const normalized = list.filter(x => x && x.title).map(x => {
        const sp = String(x.sport || 'NFL').toUpperCase();
        const bks = Array.isArray(x.buckets) && x.buckets.length ? x.buckets : ['COACH_QUOTE'];
        return {
          id: makeIntelIdV76(sp, 'ai_' + x.title),
          sport: sp,
          title: sanitizeIndependentText(x.title),
          summary: sanitizeIndependentText(x.summary || ''),
          source: '🧠 AI 5-Hộc Chắt Lọc',
          ts: Date.now(),
          buckets: bks,
          tags: bks,
          signalQuality: ['REAL_SHIFT', 'TRAP_WATCH', 'NEUTRAL'].includes(x.signalQuality) ? x.signalQuality : 'NEUTRAL',
          priority: Math.max(2, Math.min(3, Number(x.priority || 3))),
          entities: Array.isArray(x.entities) ? x.entities.slice(0, 8) : [],
          injuryOverride: String(x.injuryOverride || '').trim(),
          pinned: false,
          distilled: true
        };
      });
      return { ok: true, modelUsed: modelId, distilled: normalized };
    } catch (e) {
      lastErr = `${modelId} -> ${String(e && e.message || e)}`;
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, error: lastErr };
}

function detectLegSportV88(lp, slateGames = []) {
  const explicit = String(lp.legSport || lp.league || lp.sport || '').toUpperCase().trim();
  if (['NBA', 'NHL', 'NFL'].includes(explicit)) return explicit;
  const blob = `${lp.bet || ''} ${lp.statLog || ''} ${lp.matchupDossier || ''} ${lp.scannerFlags || ''}`;
  if (/\b(NBA_SGP|NBA_BIG|NBA_GUARD|NBA_WING|FGA|3PA|FTA|Pts\s*\+\s*Ast|Pts\s*\+\s*Reb|Reb\s*\+\s*Ast|PRA|Three[-\s]*Pointers|Threes|Rebounds|Assists)\b/i.test(blob)) return 'NBA';
  if (/\b(Shots on Goal|SOG|Power Play|PP1|Starting Goalie|TOI|Puck Line|Anytime Goal|Saves)\b/i.test(blob)) return 'NHL';
  if (/\b(Passing|Rushing|Receiving|Touchdown|Anytime TD|Receptions|Targets|Carries|Pass Yds|Rush Yds|Rec Yds|12 personnel|13 personnel|Tackles|Sacks)\b/i.test(blob)) return 'NFL';
  const pm = parseMatchupFromTextV88(blob, '', slateGames);
  if (pm && pm.league) return pm.league;
  if (/\b(Points|Total Points)\b/i.test(blob)) {
    const anyTm = resolveTeamAnySport(blob, 'NBA');
    if (anyTm) return anyTm.league;
  }
  return '';
}

function resolveLegMatchupV88(lp, legSport, slate) {
  const games = (slate && Array.isArray(slate.games)) ? slate.games : [];
  const existing = String(lp.matchup || lp.matchupLabel || lp.game || '').trim();
  if (existing && !/UNMAPPED|AWAY\s*@\s*HOME|N\/A|UNKNOWN/i.test(existing) && /^[A-Z]{2,4}\s*@\s*[A-Z]{2,4}$/.test(existing)) {
    return existing;
  }
  const fromBet = parseMatchupFromTextV88(lp.bet || '', legSport, games);
  if (fromBet && fromBet.matchup) return fromBet.matchup;
  const fromDossier = parseMatchupFromTextV88(`${lp.matchupDossier || ''} ${lp.statLog || ''}`, legSport, games);
  if (fromDossier && fromDossier.matchup) return fromDossier.matchup;

  // Infer from H2H vs OPP + slate games
  const h2hM = String(lp.statLog || '').match(/H2H\s+vs\s+([A-Z]{2,4})\b/i);
  if (h2hM) {
    const opp = canonTeamAbbr(legSport || 'NBA', h2hM[1].toUpperCase());
    const hitG = games.find(g => (!legSport || g.league === legSport) && (g.awayAbbr === opp || g.homeAbbr === opp));
    if (hitG) return `${hitG.awayAbbr} @ ${hitG.homeAbbr}`;
  }
  // Infer from NBA starters / injury maps
  const betPlayer = norm(String(lp.bet || '').split(/\b(?:Over|Under|\d+\+|Anytime)\b/i)[0] || '');
  if (betPlayer && slate) {
    const st = (slate.nbaStarters || {})[betPlayer];
    if (st && st.team) {
      const hitG = games.find(g => g.league === 'NBA' && (g.awayAbbr === st.team || g.homeAbbr === st.team));
      if (hitG) return `${hitG.awayAbbr} @ ${hitG.homeAbbr}`;
    }
    const nhlL = (slate.nhlLines || {})[betPlayer];
    if (nhlL && nhlL.team) {
      const hitG = games.find(g => g.league === 'NHL' && (g.awayAbbr === nhlL.team || g.homeAbbr === nhlL.team));
      if (hitG) return `${hitG.awayAbbr} @ ${hitG.homeAbbr}`;
    }
  }
  return existing && !/UNMAPPED/i.test(existing) ? existing : '';
}


// ====== 11C. v8.9 NFL PARLAY GUARDRAILS ENGINE (POST-GAME AUDIT HARD LOCKS) ======
function parseOddsNumV89(rawVal, betText = '') {
  if (rawVal !== null && rawVal !== undefined && rawVal !== '' && !Number.isNaN(Number(rawVal))) {
    return Number(rawVal);
  }
  const m = String(betText || '').match(/\(([+-]\d{3,4})\)|(?:^|\s)([+-]\d{3,4})(?:\s|$)/);
  if (m) return Number(m[1] || m[2]);
  return null;
}

function inferMetricV89(lp) {
  const m = String(lp.metric || '').toUpperCase().trim();
  if (m && m !== 'TEAM') return m;
  const txt = `${lp.bet || ''}`.toLowerCase();
  if (/\bteam\s+total\b|\btotal\s+points\b/.test(txt) && !/\bvs\.?\b|\s@\s/.test(txt)) return 'TEAM_TOTAL';
  if (/\bspread\b/.test(txt)) return 'SPREAD';
  if (/\brush(?:ing)?\s+attempts\b|\bcarries\b/.test(txt)) return 'RUSH_ATT';
  if (/\brush(?:ing)?\s+(?:yards|yds)\b/.test(txt)) return 'RUSH_YDS';
  if (/\brec(?:eiving)?\s+(?:yards|yds)\b/.test(txt)) return 'REC_YDS';
  if (/\breceptions\b|\brec\b/.test(txt)) return 'REC';
  if (/\bpass(?:ing)?\s+(?:yards|yds)\b/.test(txt)) return 'PASS_YDS';
  return m || 'TEAM';
}

function inferDirV89(lp) {
  const d = String(lp.dir || '').toUpperCase().trim();
  if (d.includes('TEAM_TOTAL_UNDER')) return 'TEAM_TOTAL_UNDER';
  if (d.includes('UNDER')) return 'UNDER';
  if (d.includes('OVER')) return 'OVER';
  const txt = String(lp.bet || '').toLowerCase();
  if (/\bunder\b/.test(txt)) return 'UNDER';
  if (/\bover\b|\d+\+/.test(txt)) return 'OVER';
  return d || 'TEAM';
}

function inferLineValV89(lp) {
  if (lp.lineVal !== null && lp.lineVal !== undefined && !Number.isNaN(Number(lp.lineVal))) {
    return Number(lp.lineVal);
  }
  const txt = String(lp.bet || '');
  const ou = txt.match(/\b(?:over|under)\s+(\d+(?:\.\d+)?)/i);
  if (ou) return parseFloat(ou[1]);
  const pl = txt.match(/(?:^|\s)(\d+)\+(?=\s|$)/);
  if (pl) return parseInt(pl[1], 10) - 0.5;
  const sp = txt.match(/(?:^|\s)([+-]\d+(?:\.\d+)?)(?=\s|$)/);
  if (sp) return parseFloat(sp[1]);
  return null;
}

function auditNFLParlayGuardrailsV89(rawLegs = []) {
  const violationsByIndex = new Map();
  const warningsByIndex = new Map();
  const summaryAlerts = [];

  const addFlag = (map, idx, obj) => {
    if (!map.has(idx)) map.set(idx, []);
    map.get(idx).push(obj);
  };

  const nflLegs = rawLegs.map((lp, idx) => {
    const sport = String(lp.legSport || lp.league || lp.sport || '').toUpperCase();
    const metric = inferMetricV89(lp);
    const dir = inferDirV89(lp);
    const lineVal = inferLineValV89(lp);
    const odds = parseOddsNumV89(lp.odds, lp.raw || lp.bet || '');
    const team = canonTeamAbbr('NFL', lp.teamAbbr || lp.team || '');
    const subject = String(lp.subject || lp.player || '').trim();
    const profileStr = String(lp.playersProfile || lp.predRole || '').toUpperCase();
    const posMatch = profileStr.match(/\b(QB|RB|FB|WR|TE)\b/);
    const pos = String(lp.pos || (posMatch ? posMatch[1] : '')).toUpperCase();
    const depthRank = Number(lp.depthRank || (/\b(TE2|TE3|WR3|WR4|RB2)\b/.test(profileStr) ? 2 : 0)) || null;
    const cushionPct = (lp.mathCushionPct !== null && lp.mathCushionPct !== undefined && !Number.isNaN(Number(lp.mathCushionPct)))
      ? Number(lp.mathCushionPct)
      : ((lp.mathProjNum !== null && lp.mathProjNum !== undefined && lineVal && lineVal > 0)
        ? Math.round((dir === 'UNDER' ? ((lineVal - Number(lp.mathProjNum)) / lineVal) : ((Number(lp.mathProjNum) - lineVal) / Math.max(0.1, Number(lp.mathProjNum)))) * 100)
        : null);
    return { idx, lp, sport, metric, dir, lineVal, odds, team, subject, pos, depthRank, cushionPct };
  }).filter(x => !x.sport || x.sport === 'NFL' || x.sport === 'NCAAF');

  if (!nflLegs.length) {
    return { violationsByIndex, warningsByIndex, summaryAlerts };
  }

  // Group by team for Rule 1 & Rule 2
  const byTeam = {};
  for (const x of nflLegs) {
    if (!x.team) continue;
    if (!byTeam[x.team]) byTeam[x.team] = [];
    byTeam[x.team].push(x);
  }

  // RULE 1: Zero-Inflated TE2/WR3+ Cannibalization Guard
  for (const [tm, tLegs] of Object.entries(byTeam)) {
    const recOvers = tLegs.filter(x => x.dir === 'OVER' && (x.metric === 'REC_YDS' || x.metric === 'REC'));
    const hasLeadRunScript = tLegs.some(x =>
      (x.metric === 'SPREAD' && x.lineVal !== null && x.lineVal <= -3.0) ||
      (x.dir === 'OVER' && (x.metric === 'RUSH_ATT' || x.metric === 'RUSH_YDS'))
    );
    const teOvers = recOvers.filter(x => x.pos === 'TE');
    const maxTeLine = teOvers.reduce((mx, x) => Math.max(mx, x.lineVal || 0), 0);
    const hasPrimaryTarget = recOvers.some(x =>
      (x.metric === 'REC_YDS' && (x.lineVal || 0) >= 34.5) ||
      (x.metric === 'REC' && (x.lineVal || 0) >= 3.5) ||
      x.depthRank === 1
    );

    for (const x of recOvers) {
      const isLowLine = (x.metric === 'REC_YDS' && x.lineVal !== null && x.lineVal <= 20.5) ||
                        (x.metric === 'REC' && x.lineVal !== null && x.lineVal <= 2.5);
      if (!isLowLine) continue;
      const isTeCannibal = (x.pos === 'TE' && teOvers.length >= 2 && (x.lineVal || 0) < maxTeLine);
      const isSecondarySqueeze = (x.pos === 'TE' || x.pos === 'WR' || (x.depthRank && x.depthRank >= 2)) && hasPrimaryTarget && hasLeadRunScript;
      if (isTeCannibal || isSecondarySqueeze) {
        const msg = `🚨 V8.9 TE_WR_CANNIBALIZATION_BAN (${tm}): Bẫy cầu thủ phụ ăn trứng (${x.subject} Over ${x.lineVal} ${x.metric}) đi chung trụ cột nhận bóng cùng đội & kịch bản chạy cày giờ — KHÓA ĐỎ CẮT BỎ!`;
        addFlag(violationsByIndex, x.idx, { rule: 'V8.9_SECONDARY_TARGET_BAN', light: 'red', reason: msg });
        summaryAlerts.push(msg);
      }
    }

    // RULE 2: Team Total Under vs Same-Team Offensive Volume Over Conflict Lock
    const teamUnderLeg = tLegs.find(x =>
      x.dir === 'TEAM_TOTAL_UNDER' ||
      (x.metric === 'TEAM_TOTAL' && x.dir === 'UNDER')
    );
    if (teamUnderLeg) {
      const offVolOvers = tLegs.filter(x =>
        x.dir === 'OVER' &&
        ['REC', 'REC_YDS', 'PASS_YDS', 'PASS_ATT', 'PASS_COMP', 'RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(x.metric)
      );
      for (const sLeg of offVolOvers) {
        if (sLeg.odds !== null && sLeg.odds >= 100) {
          const msg = `⚠️ V8.9 TEAM_UNDER_VS_SKILL_OVER (${tm}): Xung đột nhẹ với ${tm} Team Total Under ${teamUnderLeg.lineVal} (được bù bằng giá dương +${sLeg.odds}) — khóa trần 🟡!`;
          addFlag(warningsByIndex, sLeg.idx, { rule: 'V8.9_TEAM_UNDER_CONFLICT', light: 'yellow', reason: msg });
        } else {
          const msg = `🚨 V8.9 TEAM_UNDER_VS_SKILL_OVER (${tm}): Xung đột kịch bản ẩn — đánh ${tm} Team Total Under ${teamUnderLeg.lineVal} (mong đội tắc công, tụt snap) nhưng lại ghép ${sLeg.subject} Over ${sLeg.lineVal} ${sLeg.metric}${sLeg.odds !== null ? ` (${sLeg.odds})` : ''} — KHÓA ĐỎ CẮT BỎ!`;
          addFlag(violationsByIndex, sLeg.idx, { rule: 'V8.9_TEAM_UNDER_CONFLICT', light: 'red', reason: msg });
          summaryAlerts.push(msg);
        }
      }
    }
  }

  // RULE 3A: Heavy Juice Cushion Enforcer (-200 to -264)
  for (const x of nflLegs) {
    if (x.odds === null || x.odds > -200 || x.odds <= -265) continue;
    const reqCush = x.odds <= -250 ? 25 : 20;
    if (x.cushionPct !== null && x.cushionPct < reqCush) {
      const severeChalk = (x.odds <= -245 && x.cushionPct < 15);
      const msg = `${severeChalk ? '🚨' : '⚠️'} V8.9 HEAVY_JUICE_THIN_CUSHION (Odds ${x.odds}): Đệm dự phóng chỉ +${x.cushionPct}% (< ${reqCush}%) — kèo giá sâu lời ít nhưng dễ rượt sát nút cuối trận!`;
      if (severeChalk) {
        addFlag(violationsByIndex, x.idx, { rule: 'V8.9_HEAVY_JUICE_CUSHION', light: 'red', reason: msg });
        summaryAlerts.push(msg);
      } else {
        addFlag(warningsByIndex, x.idx, { rule: 'V8.9_HEAVY_JUICE_CUSHION', light: 'yellow', reason: msg });
      }
    }
  }

  // RULE 3B: Same-Player RB Rushing Redundancy (Attempts + Yards)
  const rbByPlayer = {};
  for (const x of nflLegs) {
    if (x.dir !== 'OVER' || (x.metric !== 'RUSH_ATT' && x.metric !== 'RUSH_YDS')) continue;
    const pk = canonicalPlayerKey(x.subject) || norm(x.subject);
    if (!pk) continue;
    if (!rbByPlayer[pk]) rbByPlayer[pk] = [];
    rbByPlayer[pk].push(x);
  }
  for (const arr of Object.values(rbByPlayer)) {
    if (arr.length < 2) continue;
    const ranked = [...arr].sort((a, b) => {
      const probA = a.odds !== null ? (a.odds < 0 ? Math.abs(a.odds) / (Math.abs(a.odds) + 100) : 100 / (a.odds + 100)) : 0.55;
      const probB = b.odds !== null ? (b.odds < 0 ? Math.abs(b.odds) / (Math.abs(b.odds) + 100) : 100 / (b.odds + 100)) : 0.55;
      const scA = (a.cushionPct !== null ? a.cushionPct : 10) - probA * 40;
      const scB = (b.cushionPct !== null ? b.cushionPct : 10) - probB * 40;
      return scB - scA;
    });
    const keeper = ranked[0];
    for (let i = 1; i < ranked.length; i++) {
      const drop = ranked[i];
      const msg = `🚨 V8.9 RB_RUSH_REDUNDANCY_DROP (${drop.subject}): Trùng rủi ro chạy bộ cùng 1 RB (${drop.metric}${drop.odds !== null ? ' ' + drop.odds : ''}) — cắt chân thừa, chỉ giữ 1 chân tối ưu nhất (${keeper.metric}${keeper.odds !== null ? ' ' + keeper.odds : ''})!`;
      addFlag(violationsByIndex, drop.idx, { rule: 'V8.9_RB_RUSH_REDUNDANCY', light: 'red', reason: msg });
      summaryAlerts.push(msg);
    }
  }

  return { violationsByIndex, warningsByIndex, summaryAlerts };
}

async function runDeepAiHomework(payload) {
  const rawKey = (payload && payload.clientApiKey) || process.env.GEMINI_API_KEY || '';
  const apiKey = String(rawKey).replace(/\s+/g, '').trim();
  if (!apiKey) {
    return { ok: false, needKey: true, error: 'Chưa có Gemini API Key (dán key miễn phí trong ⚙️ Cài đặt).' };
  }

  const slateDate = (payload && payload.date) || getCstDateIso();
  let slate = null;
  try { slate = await buildUnifiedSlate(slateDate, false); } catch (e) {}
  const slateGames = (slate && Array.isArray(slate.games)) ? slate.games : [];

  const stripMarketLeak = (txt) => String(txt || '')
    .replace(/\s*\(?[+-]\d{3,4}\)?/g, '')
    .replace(/Thị trường:\s*[^·)]+/gi, '')
    .replace(/so với gốc\s+[^)·|]+/gi, '')
    .replace(/Market\s+O\/U[^·|]+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const rawLegs = (payload && payload.legs) || [];
  const sportCounts = { NBA: 0, NHL: 0, NFL: 0 };
  const legsPayload = rawLegs.map(lp => {
    const legSport = detectLegSportV88(lp, slateGames);
    if (sportCounts[legSport] !== undefined) sportCounts[legSport] += 1;
    const resolvedMatchup = resolveLegMatchupV88(lp, legSport, slate);
    return {
      ...lp,
      legSport: legSport || undefined,
      matchup: resolvedMatchup || lp.matchup || '',
      odds: null,
      scannerLight: undefined,
      bet: stripMarketLeak(lp.bet),
      statLog: stripMarketLeak(lp.statLog).replace(/Chưa tìm thấy lịch cặp đấu\.?/gi, resolvedMatchup ? `Lịch cặp đấu xác thực: ${resolvedMatchup}.` : ''),
      matchupDossier: stripMarketLeak(lp.matchupDossier),
      scannerFlags: stripMarketLeak(lp.scannerFlags).replace(/Kèo unmapped\/không đủ dữ liệu NFL\.?/gi, ''),
      verifiedAltSuggestion: stripMarketLeak(lp.verifiedAltSuggestion)
    };
  });
  if (!legsPayload.length) return { ok: false, error: 'Không có chân kèo để phân tích.' };

  const candidates = await discoverGeminiModels(apiKey);

  const nonZeroSports = Object.entries(sportCounts).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
  let activeSport = String((payload && payload.sport) || '').toUpperCase();
  if (nonZeroSports.length === 1) {
    activeSport = nonZeroSports[0][0];
  } else if (nonZeroSports.length > 1) {
    activeSport = 'MULTI';
  } else if (!['NBA', 'NHL', 'NFL'].includes(activeSport)) {
    activeSport = 'MULTI';
  }

  const sportSpecificRules = activeSport === 'NBA'
    ? [
        'CHUYÊN BIỆT NBA (TUYỆT ĐỐI KHÔNG NHẮC NHL/NFL/QB):',
        '- Phòng vị trí (IR/OUT): NBA_BIG_WIPEOUT (rụng >=2 Big), NBA_GUARD_THIN, NBA_WING_THIN; đối chiếu cleanL5CoachHabit (bỏ blowout >=16đ) & comparableOpponents.',
        '- Role-First 2-Lane: Phân biệt Primary Creator (AST/36 >= 6.2) vs Combo/Scoring Guard (AST/36 < 5.4 — cấm bơm AST đơn chỉ vì đồng đội OUT).',
        '- Loại cầu thủ < 21p ("red") và khóa trần < 24p ("yellow") khỏi xiên; kiểm tra sàn 3PA (>= 5.5 3PA cho Over 1.5 3PM); tách riêng Elite Playmaker (APG >= 8.0) khỏi Spread đội.',
        '- Trụ cột trở lại chỉ nén chỉ số cùng nhóm vị trí (PG trở lại không nén REB của Center).'
      ]
    : (activeSport === 'NHL'
      ? [
          'CHUYÊN BIỆT NHL (TUYỆT ĐỐI KHÔNG NHẮC NBA/NFL/QB):',
          '- Khóa ĐỎ ("red") mọi kèo chấp -1.5 Puck Line, mọi kèo NHL Total, và mọi cửa SOG của tiền đạo Line 3/Line 4 hoặc TOI < 16.5p (kể cả đá PP1).',
          '- Kỷ luật NHL SOG: Chỉ đánh Over 1.5 Shots on Goal (2+ SOG, giá -120 đến -250); mọi Pivot NHL SOG chỉ dùng Over 1.5 SOG (KHÔNG đẩy lên Over 2.5 SOG).',
          '- Đối chiếu Starting Goalie SV%, phòng vị trí NHL_DEFENSE_THIN_SOG / NHL_TOP6_ELEVATION, cleanL5CoachHabit (TOI bỏ blowout >=4 bàn) & H2H.'
        ]
      : (activeSport === 'NFL'
        ? [
            'CHUYÊN BIỆT NFL (TUYỆT ĐỐI KHÔNG NHẮC NBA/NHL/SOG):',
            '- Đối chiếu QB Habit (scrambler vs pocket, Top 2 Fav Targets), RB Committee vs Bellcow, 12/13 personnel TE Vulture, phòng vị trí (TE/OL/WR/DL/LB tính cả IR).',
            '- Kiểm tra Open-Meteo Kickoff Weather (Sân mái vòm kín cấm bịa mưa gió; mưa gió nặng tách Favorite chạy đốt giờ vs Underdog buộc ném đuổi).',
            '- QB1 OUT/IR -> cấm Đỏ mọi RB Receiving Under. Không trộn kịch bản xung đột trên NFL SGP.',
            '- LUẬT CHẶN CỨNG v8.9 (POST-GAME AUDIT): (1) Khóa ĐỎ mọi kèo Over nhận bóng mốc thấp (<=20.5 rec yds / <=2.5 rec) của TE2/WR3+ khi vé đã có trụ cột nhận bóng cùng đội (đặc biệt TE1+TE2) & kịch bản chạy cày giờ; (2) Khóa ĐỎ mọi xung đột ghép Team Total Under với kèo Over số lần bắt bóng/yards của cầu thủ cùng đội (trừ giá dương >= +100); (3) Chân giá sâu -200 đến -249 bắt buộc đệm >=20%, từ -250 bắt buộc >=25% và chỉ giữ tối đa 1 chân Rushing (Attempts hoặc Yards) cho cùng 1 RB.'
          ]
        : [
            'CHẾ ĐỘ ĐA MÔN (NBA / NHL / NFL — XÉT ĐÚNG `legSport` TỪNG CHÂN, TUYỆT ĐỐI KHÔNG BÁO UNMAPPED):',
            '- Chân NBA: Role-First 2-Lane, giữ 🟢 Mainline khi đệm >= 10%, xoay 🟡 sang Combo (PRA/P+A/P+R/R+A), cắt 🔴 nếu <21p hoặc xung đột Tổng trận Under với dàn Over.',
            '- Chân NHL: Chỉ giữ Over 1.5 SOG (2+ SOG) cho Top-6/D1 TOI >= 16.5p; khóa 🔴 mọi NHL Total, Puck Line -1.5 và tiền đạo L3/L4.',
            '- Chân NFL: Bám QB Habit, RB Role, 12/13 personnel TE Vulture, thời tiết sân đấu và cấm trộn kịch bản SGP xung đột.'
          ]));

  const slateContextGames = slateGames
    .filter(g => activeSport === 'MULTI' || g.league === activeSport)
    .slice(0, 20)
    .map(g => ({
      league: g.league,
      matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
      teams: `${g.awayName} @ ${g.homeName}`,
      awayOut: (g.homework && g.homework.awayOut || []).slice(0, 6).map(x => x.name),
      homeOut: (g.homework && g.homework.homeOut || []).slice(0, 6).map(x => x.name),
      roomAlerts: (g.homework && g.homework.positionalRoomAlerts || []).map(x => x.read)
    }));

  const systemInstruction = [
    `Bạn là Hệ Thống Kiểm Định Master Homework 13 BOX Độc Lập v8.9 — CHUYÊN KHOA ${activeSport === 'MULTI' ? 'ĐA MÔN (NBA · NHL · NFL)' : activeSport}.`,
    'NGUYÊN TẮC ĐỘC LẬP TUYỆT ĐỐI (ZERO-BIAS · MAINLINE 10%): Phân tích trực tiếp từ dữ liệu thực tế trong JSON, không neo theo kèo nhà cái hay chuyên gia mạng, TUYỆT ĐỐI KHÔNG tự ý gắn UNMAPPED hay khóa trần yellow cả phiếu khi đã có số liệu L5/L10/Role.',
    'QUY TRÌNH 2 GIAI ĐOẠN:',
    '1. Dựng `gamesHomework` (13 BOX theo từng trận trong `slateGames` / `legs`): chốt `predScore` thống nhất cùng `boxEnvAndInjuries`, `boxSchemeMatchup`, `boxCoachAndRotation`, `boxGameScript`.',
    '2. Thẩm định từng chân trong `results` (trả đúng `legId`, `bet` gốc, và `matchupLabel` dạng `AWAY @ HOME` chuẩn như `BOS @ DET`):',
    '   - "green": "🟢 GIỮ KÈO — ..." (khi đúng kịch bản + Role thật + đệm dự phóng >= 10% so với mốc đang xét; giữ thẳng Mainline không hạ sâu mất odd).',
    '   - "yellow": "🟡 XOAY COMBO / CHỈNH KÈO — ..." (khi đệm mỏng < 10% hoặc rủi ro lệch chỉ số đơn -> xoay ngang sang Combo PRA, P+A, P+R, R+A).',
    '   - "red": "🔴 CẮT BỎ — ..." (khi ngược kịch bản, tụt phút/role, hoặc XUNG ĐỘT KỊCH BẢN SGP như đánh Tổng trận UNDER nhưng nhồi nhiều chân Over tấn công cùng trận). Giữ `hardRedLock=true` là "red".',
    ...sportSpecificRules,
    '   - CẤM gợi ý đổi sang cửa giá rác <= -265; khi khuyên Alt Spread an toàn, số điểm Spread phải dịch tăng lên (-3.5 -> -1.5; +4.5 -> +6.5).',
    'Trả về ĐÚNG JSON: {"slipOverview": "...", "gamesHomework": [{"gameKey": "...", "matchup": "AWAY @ HOME", "predScore": "AWAY X - Y HOME", "boxEnvAndInjuries": "...", "boxSchemeMatchup": "...", "boxCoachAndRotation": "...", "boxGameScript": "..."}], "results": [{"index": 0, "legId": "leg_xxx", "bet": "Exact bet text", "aiLight": "green|yellow|red", "scriptFit": "KHỚP HOMEWORK", "matchupLabel": "AWAY @ HOME", "predScore": "AWAY X - Y HOME", "predScript": "...", "predRole": "...", "predMinutes": "...", "aiProjNum": null, "projNote": "...", "blindProj": "...", "aiAction": "..."}]}'
  ].join('\n');

  let lastErr = 'Không gọi được Gemini model';
  for (const modelId of candidates.slice(0, 4)) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const genCfg = {
        temperature: 0.15,
        responseMimeType: 'application/json'
      };
      // Disable hidden thinking delay on gemini-2.5-flash* so response finishes in ~2.5-3.5s!
      if (/^gemini-2\.5-flash/.test(modelId)) {
        genCfg.thinkingConfig = { thinkingBudget: 0 };
      }
      const body = {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: JSON.stringify({ date: slateDate, activeSport, slateGames: slateContextGames, liveIntelMemory: Array.isArray(payload.liveIntelMemory) ? payload.liveIntelMemory : [], legs: legsPayload }) }] }],
        generationConfig: genCfg
      };
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      if (!res.ok) {
        lastErr = `${modelId} -> HTTP ${res.status}`;
        if (res.status === 429 || res.status === 503) {
          await new Promise(r => setTimeout(r, 350));
        }
        continue;
      }
      const j = await res.json();
      const txt = (((j.candidates || [])[0] || {}).content?.parts || []).map(p => p.text || '').join('').trim();
      const parsed = extractJsonObject(txt);
      const v89Audit = auditNFLParlayGuardrailsV89(rawLegs);
      if (parsed && Array.isArray(parsed.results)) {
        parsed.slipOverview = sanitizeIndependentText(parsed.slipOverview);
        if (v89Audit.summaryAlerts.length) {
          parsed.slipOverview = `${parsed.slipOverview ? parsed.slipOverview + ' | ' : ''}🛡️ Guardrails v8.9 đã chặn ${v89Audit.summaryAlerts.length} lỗi cấu trúc vé NFL.`;
        }
        parsed.results = parsed.results.map(r => {
          const origIdx = rawLegs.findIndex((lp, i) => (r.legId && lp.legId === r.legId) || i === r.index);
          const origLeg = origIdx >= 0 ? legsPayload[origIdx] : legsPayload.find(lp => (r.legId && lp.legId === r.legId) || lp.index === r.index);
          const v89Reds = origIdx >= 0 ? (v89Audit.violationsByIndex.get(origIdx) || []) : [];
          const v89Warns = origIdx >= 0 ? (v89Audit.warningsByIndex.get(origIdx) || []) : [];
          let finalLight = (origLeg && origLeg.hardRedLock) || v89Reds.length > 0
            ? 'red'
            : (['green', 'yellow', 'red'].includes(r.aiLight) ? r.aiLight : 'yellow');
          if (finalLight === 'green' && v89Warns.length > 0) finalLight = 'yellow';
          const cleanMatchup = (r.matchupLabel && !/UNMAPPED|AWAY\s*@\s*HOME|UNKNOWN/i.test(r.matchupLabel))
            ? r.matchupLabel
            : ((origLeg && origLeg.matchup) || r.matchupLabel || '');
          const actionText = v89Reds.length > 0
            ? v89Reds[0].reason
            : (v89Warns.length > 0 && finalLight === 'yellow' ? v89Warns[0].reason : r.aiAction);
          return {
            ...r,
            legId: r.legId || (origLeg && origLeg.legId) || '',
            matchupLabel: cleanMatchup,
            aiLight: finalLight,
            v89GuardrailFlags: [...v89Reds, ...v89Warns].map(x => x.reason),
            predScore: sanitizeIndependentText(r.predScore),
            predScript: sanitizeIndependentText(r.predScript),
            predRole: sanitizeIndependentText(r.predRole),
            predMinutes: sanitizeIndependentText(r.predMinutes),
            blindProj: sanitizeIndependentText(r.blindProj),
            aiAction: normalizeActionByLight(finalLight, actionText)
          };
        });
      }
      return { ok: true, version: 'v8.9', modelUsed: modelId, nflGuardrailsSummary: v89Audit.summaryAlerts, ...parsed };
    } catch (e) {
      lastErr = `${modelId} -> ${String(e && e.message || e)}`;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, error: lastErr };
}


// ====== v10.6.0 LIVE PROP ODDS ENGINE (Mainline + Alternate Lines + Anytime TD/Goal · DK · FanDuel · Fanatics) ======
const ODDS_SPORT_KEY_MAP_V10 = {
  NBA: 'basketball_nba',
  NHL: 'icehockey_nhl',
  NFL: 'americanfootball_nfl'
};

const ODDS_MARKETS_BY_SPORT_V10 = {
  NBA: [
    'player_points', 'player_rebounds', 'player_assists', 'player_threes',
    'player_points_rebounds_assists', 'player_points_rebounds',
    'player_points_assists', 'player_rebounds_assists',
    'player_blocks', 'player_steals'
  ],
  NHL: [
    'player_shots_on_goal', 'player_points', 'player_assists',
    'player_goal_scorer_anytime'
  ],
  NFL: [
    'player_pass_yds', 'player_pass_tds', 'player_pass_completions', 'player_pass_attempts',
    'player_rush_yds', 'player_rush_attempts', 'player_reception_yds', 'player_receptions',
    'player_rush_reception_yds', 'player_anytime_td', 'player_tackles_assists'
  ]
};

const ODDS_ALT_MARKETS_BY_SPORT_V106 = {
  NBA: [
    'player_points_alternate', 'player_rebounds_alternate', 'player_assists_alternate',
    'player_threes_alternate', 'player_points_rebounds_assists_alternate'
  ],
  NHL: [
    'player_shots_on_goal_alternate', 'player_points_alternate', 'player_assists_alternate'
  ],
  NFL: [
    'player_pass_yds_alternate', 'player_rush_yds_alternate',
    'player_reception_yds_alternate', 'player_receptions_alternate'
  ]
};

const ODDS_MARKET_TO_METRIC_V10 = {
  player_points: 'PTS',
  player_points_alternate: 'PTS',
  player_rebounds: 'REB',
  player_rebounds_alternate: 'REB',
  player_assists: 'AST',
  player_assists_alternate: 'AST',
  player_threes: '3PM',
  player_threes_alternate: '3PM',
  player_points_rebounds_assists: 'PRA',
  player_points_rebounds_assists_alternate: 'PRA',
  player_points_rebounds: 'PR',
  player_points_assists: 'PA',
  player_rebounds_assists: 'RA',
  player_blocks: 'BLK',
  player_steals: 'STL',
  player_shots_on_goal: 'SOG',
  player_shots_on_goal_alternate: 'SOG',
  player_goals: 'GOALS',
  player_goal_scorer_anytime: 'GOALS',
  player_pass_yds: 'PASS_YDS',
  player_pass_yds_alternate: 'PASS_YDS',
  player_pass_tds: 'PASS_TD',
  player_pass_completions: 'PASS_COMP',
  player_pass_attempts: 'PASS_ATT',
  player_rush_yds: 'RUSH_YDS',
  player_rush_yds_alternate: 'RUSH_YDS',
  player_rush_attempts: 'RUSH_ATT',
  player_reception_yds: 'REC_YDS',
  player_reception_yds_alternate: 'REC_YDS',
  player_receptions: 'REC',
  player_receptions_alternate: 'REC',
  player_rush_reception_yds: 'RUSH_REC_YDS',
  player_anytime_td: 'ANYTIME_TD',
  player_tackles_assists: 'TACKLES'
};

function resolveOddsTeamAbbrV10(sport, rawTeamName) {
  const sp = String(sport || 'NBA').toUpperCase();
  const n = norm(rawTeamName);
  if (!n) return '';
  const exactMap = TEAM_NAME_TO_ABBR[sp] || {};
  if (exactMap[n]) return exactMap[n];
  const nickMap = TEAM_NICKNAME_ALIASES[sp] || {};
  for (const [k, v] of Object.entries(exactMap)) {
    if (n.includes(k) || k.includes(n)) return v;
  }
  const tokens = n.split(' ');
  const lastTok = tokens[tokens.length - 1];
  if (lastTok && nickMap[lastTok]) return nickMap[lastTok];
  const lastTwo = tokens.slice(-2).join(' ');
  if (lastTwo && nickMap[lastTwo]) return nickMap[lastTwo];
  return canonTeamAbbr(sp, rawTeamName);
}

function matchOddsTeamNameV106(eventTeamName, abbr, fullName) {
  const et = norm(eventTeamName);
  if (!et) return false;
  const fn = norm(fullName);
  if (fn && (et === fn || et.includes(fn) || fn.includes(et))) return true;
  if (fn) {
    const lastWord = fn.split(' ').pop();
    if (lastWord && lastWord.length >= 4 && et.includes(lastWord)) return true;
  }
  const ab = norm(abbr);
  if (ab && ab.length >= 2 && et.split(' ').includes(ab)) return true;
  return false;
}

function americanToDecimalV10(odd) {
  const n = Number(odd);
  if (!Number.isFinite(n) || n === 0) return 1.9091;
  return n > 0 ? +(1 + n / 100).toFixed(4) : +(1 + 100 / Math.abs(n)).toFixed(4);
}

async function fetchOddsApiJsonV10(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: ctrl.signal
    });
    const remHdr = res.headers.get('x-requests-remaining');
    const remainingQuota = remHdr !== null && remHdr !== '' ? Number(remHdr) : null;
    let body = null;
    try { body = await res.json(); } catch (e) {}
    if (!res.ok) {
      const msg = (body && (body.message || body.error)) || `HTTP ${res.status}`;
      return { ok: false, status: res.status, error: msg, remainingQuota };
    }
    return { ok: true, status: res.status, data: body, remainingQuota };
  } catch (err) {
    return { ok: false, status: 0, error: String(err && err.message || err), remainingQuota: null };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLivePropOddsV10(sport, awayRaw, homeRaw, awayNameRaw, homeNameRaw, booksParam, apiKey, forceFresh = false, includeAlt = false) {
  const sp = String(sport || 'NBA').toUpperCase();
  const sportKey = ODDS_SPORT_KEY_MAP_V10[sp];
  if (!sportKey) {
    return { ok: false, error: `Môn ${sp} chưa hỗ trợ quét giá sàn.` };
  }
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    return {
      ok: false,
      needsKey: true,
      message: 'Chưa có The Odds API Key — bấm 🔑 Gắn Key (miễn phí tại the-odds-api.com), cấu hình ODDS_API_KEY trên Vercel, hoặc bấm 📋 Dán (0đ)!'
    };
  }

  const awayAbbr = canonTeamAbbr(sp, awayRaw || resolveOddsTeamAbbrV10(sp, awayNameRaw));
  const homeAbbr = canonTeamAbbr(sp, homeRaw || resolveOddsTeamAbbrV10(sp, homeNameRaw));
  const allowedBooks = ['draftkings', 'fanduel', 'fanatics', 'betmgm', 'espnbet'];
  const requestedBooks = String(booksParam || 'draftkings,fanduel,fanatics')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(s => allowedBooks.includes(s));
  const booksList = requestedBooks.length ? requestedBooks : ['draftkings', 'fanduel', 'fanatics'];

  const oddsCacheKey = `prop_odds_v106:${sp}:${awayAbbr}@${homeAbbr}:${booksList.join(',')}:alt=${includeAlt ? 1 : 0}`;
  if (!forceFresh && CACHE.has(oddsCacheKey)) {
    const cached = CACHE.get(oddsCacheKey);
    if (Date.now() - cached.ts < 3 * 60 * 1000) {
      return { ...cached.data, cached: true };
    }
  }

  // Step 1: Fetch sport events list (0 quota cost on /events, cached 5 min)
  const evCacheKey = `odds_events_v10:${sportKey}`;
  let eventsList = null;
  let lastQuota = null;
  if (!forceFresh && CACHE.has(evCacheKey)) {
    const cEv = CACHE.get(evCacheKey);
    if (Date.now() - cEv.ts < 5 * 60 * 1000) eventsList = cEv.data;
  }
  if (!eventsList) {
    const evUrl = `https://api.the-odds-api.com/v4/sports/${sportKey}/events?apiKey=${encodeURIComponent(cleanKey)}`;
    const evRes = await fetchOddsApiJsonV10(evUrl, 6500);
    if (evRes.remainingQuota !== null) lastQuota = evRes.remainingQuota;
    if (!evRes.ok || !Array.isArray(evRes.data)) {
      const isAuth = evRes.status === 401 || evRes.status === 403;
      return {
        ok: false,
        needsKey: isAuth,
        remainingQuota: lastQuota,
        message: isAuth
          ? 'The Odds API Key không hợp lệ hoặc đã hết hạn.'
          : `Không lấy được danh sách trận The Odds API (${evRes.error || 'lỗi mạng'}).`
      };
    }
    eventsList = evRes.data;
    CACHE.set(evCacheKey, { ts: Date.now(), data: eventsList });
  }

  // Match event by canonical abbreviations OR team name fallback
  const matchedEv = eventsList.find(ev => {
    const evAway = resolveOddsTeamAbbrV10(sp, ev.away_team);
    const evHome = resolveOddsTeamAbbrV10(sp, ev.home_team);
    if ((evAway === awayAbbr && evHome === homeAbbr) || (evAway === homeAbbr && evHome === awayAbbr)) return true;
    return (matchOddsTeamNameV106(ev.away_team, awayAbbr, awayNameRaw) && matchOddsTeamNameV106(ev.home_team, homeAbbr, homeNameRaw)) ||
           (matchOddsTeamNameV106(ev.home_team, awayAbbr, awayNameRaw) && matchOddsTeamNameV106(ev.away_team, homeAbbr, homeNameRaw));
  });

  if (!matchedEv || !matchedEv.id) {
    return {
      ok: true,
      version: 'v10.6.0',
      sport: sp,
      away: awayAbbr,
      home: homeAbbr,
      includeAlt: false,
      booksFound: [],
      fanaticsPaidNote: false,
      remainingQuota: lastQuota,
      propCount: 0,
      props: [],
      message: `Nhà cái chưa mở hoặc đã khóa bảng kèo Player Props cho ${awayAbbr} @ ${homeAbbr}.`
    };
  }

  // Step 2: Fetch Mainline (+ Alternate if requested), graceful fallback to Mainline-only if Alt fails (e.g. HTTP 422)
  const regions = booksList.includes('fanatics') ? 'us,us2' : 'us';
  const baseMarkets = ODDS_MARKETS_BY_SPORT_V10[sp] || [];
  const altMarkets = includeAlt ? (ODDS_ALT_MARKETS_BY_SPORT_V106[sp] || []) : [];
  const allMarkets = [...baseMarkets, ...altMarkets];

  const buildOddsUrl = (mkts) =>
    `https://api.the-odds-api.com/v4/sports/${sportKey}/events/${encodeURIComponent(matchedEv.id)}/odds` +
    `?apiKey=${encodeURIComponent(cleanKey)}&regions=${regions}&markets=${encodeURIComponent(mkts.join(','))}` +
    `&oddsFormat=american&bookmakers=${encodeURIComponent(booksList.join(','))}`;

  let usedAlt = includeAlt && altMarkets.length > 0;
  let oddsRes = await fetchOddsApiJsonV10(buildOddsUrl(allMarkets), 8500);
  if ((!oddsRes.ok || !oddsRes.data) && usedAlt) {
    usedAlt = false;
    oddsRes = await fetchOddsApiJsonV10(buildOddsUrl(baseMarkets), 8000);
  }
  if (oddsRes.remainingQuota !== null) lastQuota = oddsRes.remainingQuota;
  if (!oddsRes.ok || !oddsRes.data) {
    return {
      ok: false,
      remainingQuota: lastQuota,
      message: `Lỗi kéo giá Prop từ The Odds API (${oddsRes.error || 'HTTP ' + oddsRes.status}).`
    };
  }

  const bookmakers = Array.isArray(oddsRes.data.bookmakers) ? oddsRes.data.bookmakers : [];
  const booksFoundSet = new Set();
  const propAgg = new Map();

  for (const bm of bookmakers) {
    const bKey = String(bm.key || '').toLowerCase();
    if (!bKey) continue;
    booksFoundSet.add(bKey);
    const markets = Array.isArray(bm.markets) ? bm.markets : [];
    for (const mkt of markets) {
      const mKey = String(mkt.key || '').toLowerCase();
      const metric = ODDS_MARKET_TO_METRIC_V10[mKey];
      if (!metric) continue;
      const isAlt = mKey.endsWith('_alternate');
      const isYesNoScorer = (mKey === 'player_anytime_td' || mKey === 'player_goal_scorer_anytime');
      const outcomes = Array.isArray(mkt.outcomes) ? mkt.outcomes : [];
      for (const oc of outcomes) {
        const price = Number(oc.price);
        if (!Number.isFinite(price) || price === 0) continue;

        let player = '';
        let dir = 'OVER';
        let lineVal = null;

        if (isYesNoScorer) {
          const nm = String(oc.name || '').trim();
          const desc = String(oc.description || '').trim();
          if (/^no$/i.test(nm)) continue;
          player = desc || nm;
          dir = 'OVER';
          lineVal = 0.5;
        } else {
          const rawDir = String(oc.name || '').toLowerCase().trim();
          if (rawDir === 'over' || rawDir === 'yes') dir = 'OVER';
          else if (rawDir === 'under') dir = 'UNDER';
          else continue;
          player = String(oc.description || '').trim();
          lineVal = Number(oc.point);
        }

        if (!player || lineVal === null || !Number.isFinite(lineVal) || lineVal < 0.5) continue;
        const cleanLine = +lineVal.toFixed(1);
        const dec = americanToDecimalV10(price);
        const aggKey = `${norm(player)}::${metric}::${dir}::${cleanLine}`;

        let entry = propAgg.get(aggKey);
        if (!entry) {
          entry = {
            player,
            metric,
            dir,
            line: cleanLine,
            isAlt,
            bestBook: bKey,
            bestOdd: price,
            bestDec: dec,
            impliedPct: +((1 / dec) * 100).toFixed(1),
            books: {}
          };
          propAgg.set(aggKey, entry);
        } else if (!isAlt) {
          entry.isAlt = false;
        }

        const prevBook = entry.books[bKey];
        if (!prevBook || dec > prevBook.dec) {
          entry.books[bKey] = { odd: price, dec };
        }
        if (dec > entry.bestDec) {
          entry.bestDec = dec;
          entry.bestOdd = price;
          entry.bestBook = bKey;
          entry.impliedPct = +((1 / dec) * 100).toFixed(1);
        }
      }
    }
  }

  const props = [...propAgg.values()];
  const booksFound = [...booksFoundSet];
  const fanaticsPaidNote = booksList.includes('fanatics') && !booksFoundSet.has('fanatics');
  const payload = {
    ok: true,
    version: 'v10.6.0',
    sport: sp,
    away: awayAbbr,
    home: homeAbbr,
    eventId: matchedEv.id,
    includeAlt: usedAlt,
    booksFound,
    fanaticsPaidNote,
    remainingQuota: lastQuota,
    propCount: props.length,
    props
  };
  CACHE.set(oddsCacheKey, { ts: Date.now(), data: payload });
  return payload;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Odds-Api-Key');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    return res.end();
  }

  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const path = parsedUrl.pathname;
    const forceFresh = parsedUrl.searchParams.get('fresh') === '1';

    if (path.endsWith('/api/slate')) {
      const date = parsedUrl.searchParams.get('date') || getCstDateIso();
      const data = await buildUnifiedSlate(date, forceFresh);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    if (path.endsWith('/api/player')) {
      const name = parsedUrl.searchParams.get('name') || '';
      const sport = parsedUrl.searchParams.get('sport') || '';
      const isTeam = parsedUrl.searchParams.get('team') === '1';
      const data = await lookupMultiSourcePlayer(name, sport, isTeam, forceFresh);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    if (path.endsWith('/api/intel-radar')) {
      const sport = parsedUrl.searchParams.get('sport') || 'ALL';
      const data = await buildLiveIntelRadar(sport, forceFresh);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    if (path.endsWith('/api/intel-distill') && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const out = await distillIntelTo5Buckets(payload);
      res.statusCode = 200;
      return res.end(JSON.stringify(out));
    }

    if (path.endsWith('/api/ai-homework') && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const out = await runDeepAiHomework(payload);
      res.statusCode = 200;
      return res.end(JSON.stringify(out));
    }

    if (path.endsWith('/api/audit-nfl-slip') && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const legs = Array.isArray(payload && payload.legs) ? payload.legs : [];
      const audit = auditNFLParlayGuardrailsV89(legs);
      const violations = [];
      const warnings = [];
      audit.violationsByIndex.forEach((arr, idx) => arr.forEach(v => violations.push({ index: idx, ...v })));
      audit.warningsByIndex.forEach((arr, idx) => arr.forEach(w => warnings.push({ index: idx, ...w })));
      res.statusCode = 200;
      return res.end(JSON.stringify({ ok: true, version: 'v8.9', approved: violations.length === 0, violations, warnings, summaryAlerts: audit.summaryAlerts }));
    }

    if (path.endsWith('/api/prop-odds')) {
      const sp = String(parsedUrl.searchParams.get('sport') || 'NBA').toUpperCase();
      const away = parsedUrl.searchParams.get('away') || '';
      const home = parsedUrl.searchParams.get('home') || '';
      const awayName = parsedUrl.searchParams.get('awayName') || '';
      const homeName = parsedUrl.searchParams.get('homeName') || '';
      const books = parsedUrl.searchParams.get('books') || 'draftkings,fanduel,fanatics';
      const includeAltParam = parsedUrl.searchParams.get('includeAlt');
      const includeAlt = includeAltParam === '1' || includeAltParam === 'true';
      const headerKey = String(req.headers['x-odds-api-key'] || '').trim();
      const envKey = String(process.env.ODDS_API_KEY || process.env.THE_ODDS_API_KEY || '').trim();
      const apiKey = headerKey || envKey;
      const data = await fetchLivePropOddsV10(sp, away, home, awayName, homeName, books, apiKey, forceFresh, includeAlt);
      res.statusCode = 200;
      return res.end(JSON.stringify(data));
    }

    if (path.endsWith('/api/sim-roster')) {
      const sp = String(parsedUrl.searchParams.get('sport') || 'NBA').toUpperCase();
      const team = canonTeamAbbr(sp, parsedUrl.searchParams.get('team') || '');
      const date = parsedUrl.searchParams.get('date') || getCstDateIso();
      const simCacheKey = `sim_roster_v88_p3_bal:${sp}:${team}:${date}`;
      const simHit = CACHE.get(simCacheKey);
      if (!forceFresh && simHit && Date.now() - simHit.ts < 5 * 60 * 1000) {
        res.statusCode = 200;
        return res.end(JSON.stringify(simHit.data));
      }

      const toEspnTeamSlug = (league, abbr) => {
        const lg = String(league || '').toUpperCase();
        const a = String(abbr || '').toUpperCase().trim();
        if (lg === 'NBA') {
          const m = { GSW: 'gs', NOP: 'no', NYK: 'ny', SAS: 'sa', UTA: 'utah', WAS: 'wsh' };
          return (m[a] || a).toLowerCase();
        }
        if (lg === 'NFL') {
          const m = { WAS: 'wsh' };
          return (m[a] || a).toLowerCase();
        }
        if (lg === 'NHL') {
          const m = { NJD: 'nj', TBL: 'tb', LAK: 'la', SJS: 'sj', UTA: 'utah', WSH: 'wsh' };
          return (m[a] || a).toLowerCase();
        }
        return a.toLowerCase();
      };

      const parseToiMinutes = (rawToi) => {
        if (typeof rawToi === 'number' && !Number.isNaN(rawToi)) {
          return rawToi > 60 ? +(rawToi / 60).toFixed(1) : +rawToi.toFixed(1);
        }
        const s = String(rawToi || '').trim();
        const m = s.match(/^(\d+):(\d{2})$/);
        if (m) return +(parseInt(m[1], 10) + parseInt(m[2], 10) / 60).toFixed(1);
        const f = parseFloat(s);
        return (!Number.isNaN(f) && f > 0) ? +f.toFixed(1) : 0;
      };

      const fetchNhlPlayerSeasonLanding = async (playerId) => {
        if (!playerId) return null;
        const j = await safeFetch(`https://api-web.nhle.com/v1/player/${encodeURIComponent(playerId)}/landing`, { forceJson: true }, 2800);
        if (!j) return null;
        const sub = j.featuredStats && j.featuredStats.regularSeason && j.featuredStats.regularSeason.subSeason;
        let rec = sub || null;
        if ((!rec || !(rec.gamesPlayed > 0)) && Array.isArray(j.seasonTotals)) {
          const nhlRegs = j.seasonTotals.filter(s => s && String(s.leagueAbbrev || '').toUpperCase() === 'NHL' && Number(s.gameTypeId) === 2 && (s.gamesPlayed || 0) > 0);
          if (nhlRegs.length) {
            const latestSeason = Math.max(...nhlRegs.map(s => Number(s.season) || 0));
            const curRows = nhlRegs.filter(s => Number(s.season) === latestSeason);
            if (curRows.length > 1) {
              const totGp = curRows.reduce((a, r) => a + (r.gamesPlayed || 0), 0);
              const totGoals = curRows.reduce((a, r) => a + (r.goals || 0), 0);
              const totAst = curRows.reduce((a, r) => a + (r.assists || 0), 0);
              const totPts = curRows.reduce((a, r) => a + (r.points || 0), 0);
              const totShots = curRows.reduce((a, r) => a + (r.shots || 0), 0);
              const totPp = curRows.reduce((a, r) => a + (r.powerPlayGoals || 0) + (r.powerPlayPoints || 0), 0);
              const wToi = curRows.reduce((a, r) => a + parseToiMinutes(r.avgToi) * (r.gamesPlayed || 0), 0);
              const totWins = curRows.reduce((a, r) => a + (r.wins || 0), 0);
              const totLosses = curRows.reduce((a, r) => a + (r.losses || 0), 0);
              const wSv = curRows.reduce((a, r) => a + (Number(r.savePctg || 0) * (r.gamesPlayed || 0)), 0);
              const wGaa = curRows.reduce((a, r) => a + (Number(r.goalsAgainstAvg || 0) * (r.gamesPlayed || 0)), 0);
              rec = {
                gamesPlayed: totGp, goals: totGoals, assists: totAst, points: totPts, shots: totShots,
                powerPlayPoints: totPp, avgToi: totGp > 0 ? +(wToi / totGp).toFixed(1) : 0,
                wins: totWins, losses: totLosses,
                savePctg: totGp > 0 && wSv > 0 ? wSv / totGp : null,
                goalsAgainstAvg: totGp > 0 && wGaa > 0 ? wGaa / totGp : null
              };
            } else {
              rec = curRows[0];
            }
          }
        }
        if (!rec || !(rec.gamesPlayed > 0)) return null;
        return {
          gp: rec.gamesPlayed || 0,
          goals: rec.goals || 0,
          assists: rec.assists || 0,
          points: rec.points || 0,
          shots: rec.shots || 0,
          ppPts: (rec.powerPlayGoals || 0) + (rec.powerPlayPoints || 0),
          toiMin: parseToiMinutes(rec.avgToi || j.avgToi || 0),
          wins: rec.wins || 0,
          losses: rec.losses || 0,
          svPct: typeof rec.savePctg === 'number' ? rec.savePctg : (typeof rec.savePercentage === 'number' ? rec.savePercentage : null),
          gaa: typeof rec.goalsAgainstAvg === 'number' ? rec.goalsAgainstAvg : (typeof rec.goalsAgainstAverage === 'number' ? rec.goalsAgainstAverage : null)
        };
      };

      const slate = await buildUnifiedSlate(date, false);
      const players = [];
      const goalies = [];
      const activeRosterNames = [];
      let verifiedActiveRoster = false;
      const seen = new Set();

      if (sp === 'NHL' && team) {
        const lineByNorm = {};
        Object.values(slate.nhlLines || {})
          .filter(s => s && canonTeamAbbr('NHL', s.team) === team && String(s.pos || '').toUpperCase() !== 'G')
          .forEach(s => {
            const nk = norm(s.name);
            const ck = canonicalPlayerKey(s.name);
            if (nk) lineByNorm[nk] = s;
            if (ck) lineByNorm[ck] = s;
          });

        try {
          const [rosterRes, statsRes] = await Promise.allSettled([
            safeFetch(`https://api-web.nhle.com/v1/roster/${encodeURIComponent(team)}/current`, { forceJson: true }, 4500),
            safeFetch(`https://api-web.nhle.com/v1/club-stats/${encodeURIComponent(team)}/now`, { forceJson: true }, 4500)
          ]);

          const activeSkaterIds = new Set();
          const activeSkaterNorms = new Set();
          const activeSkaterCanon = new Set();
          const activeGoalieIds = new Set();
          const activeGoalieNorms = new Set();
          const activeGoalieCanon = new Set();
          const rosterSkatersList = [];
          const rosterGoaliesList = [];

          if (rosterRes.status === 'fulfilled' && rosterRes.value) {
            const rv = rosterRes.value;
            [...(rv.forwards || []), ...(rv.defensemen || [])].forEach(rp => {
              if (!rp) return;
              const posUp = String(rp.positionCode || 'F').toUpperCase();
              if (posUp === 'G') return;
              const nm = `${rp.firstName?.default || ''} ${rp.lastName?.default || ''}`.trim();
              const nNm = norm(nm);
              const cNm = canonicalPlayerKey(nm);
              const pid = rp.id ? Number(rp.id) : 0;
              if (pid) activeSkaterIds.add(pid);
              if (nm) {
                activeSkaterNorms.add(nNm);
                activeSkaterCanon.add(cNm);
                activeRosterNames.push(nm);
                rosterSkatersList.push({ id: pid, name: nm, nNm, cNm, pos: posUp });
              }
            });
            (rv.goalies || []).forEach(gpObj => {
              if (!gpObj) return;
              const nm = `${gpObj.firstName?.default || ''} ${gpObj.lastName?.default || ''}`.trim();
              const nNm = norm(nm);
              const cNm = canonicalPlayerKey(nm);
              const pid = gpObj.id ? Number(gpObj.id) : 0;
              if (pid) activeGoalieIds.add(pid);
              if (nm) {
                activeGoalieNorms.add(nNm);
                activeGoalieCanon.add(cNm);
                activeRosterNames.push(nm);
                rosterGoaliesList.push({ id: pid, name: nm, nNm, cNm });
              }
            });
          }

          const hasVerifiedActiveRoster = activeSkaterIds.size >= 8;
          verifiedActiveRoster = hasVerifiedActiveRoster;
          const clubStats = statsRes.status === 'fulfilled' ? statsRes.value : null;
          const skaters = (clubStats && Array.isArray(clubStats.skaters)) ? clubStats.skaters : [];
          const seenClubIds = new Set();
          const seenClubCanon = new Set();

          const validSkaters = skaters
            .filter(sk => {
              if (!sk || (sk.gamesPlayed || 0) < 1) return false;
              if (String(sk.positionCode || '').toUpperCase() === 'G') return false;
              const nm = `${sk.firstName?.default || ''} ${sk.lastName?.default || ''}`.trim();
              const nNm = norm(nm);
              const cNm = canonicalPlayerKey(nm);
              const pid = Number(sk.playerId || sk.id || 0);
              if (activeGoalieIds.has(pid) || activeGoalieNorms.has(nNm) || activeGoalieCanon.has(cNm)) return false;
              if (hasVerifiedActiveRoster) {
                if (!activeSkaterIds.has(pid) && !activeSkaterNorms.has(nNm) && !activeSkaterCanon.has(cNm)) return false;
              }
              if (pid) seenClubIds.add(pid);
              if (cNm) seenClubCanon.add(cNm);
              return true;
            })
            .map(sk => {
              const nm = `${sk.firstName?.default || ''} ${sk.lastName?.default || ''}`.trim();
              const k = norm(nm);
              const ck = canonicalPlayerKey(nm);
              const gp = Math.max(1, sk.gamesPlayed || 1);
              const lineRec = lineByNorm[k] || lineByNorm[ck] || null;
              const pos = String(sk.positionCode || (lineRec && lineRec.pos) || 'F').toUpperCase();
              const isD = pos === 'D';
              const toiMin = +(((sk.avgTimeOnIcePerGame || 960) / 60)).toFixed(1);
              const sogPg = +((sk.shots || 0) / gp).toFixed(2);
              const gPg = +((sk.goals || 0) / gp).toFixed(2);
              const aPg = +((sk.assists || 0) / gp).toFixed(2);
              const ptsPg = +((sk.points || 0) / gp).toFixed(2);
              const isPp1 = !!(slate.nhlPP1 && (slate.nhlPP1[k] || slate.nhlPP1[ck])) || ((sk.powerPlayGoals || 0) + (sk.powerPlayPoints || 0)) >= 4;
              const lineScore = lineRec ? (/^(L1|D1)$/.test(lineRec.line || '') ? 6 : (/^(L2|D2)$/.test(lineRec.line || '') ? 3 : (/^(L3|D3)$/.test(lineRec.line || '') ? 1.2 : 0))) : 0;
              const rankScore = isD
                ? (lineScore + (isPp1 ? 4.5 : 0) + sogPg * 2.4 + ptsPg * 5.0 + toiMin * 0.35)
                : (lineScore + (isPp1 ? 4.0 : 0) + ptsPg * 6.0 + sogPg * 2.2 + toiMin * 0.40);
              return { nm, k, ck, pos, isD, lineRec, toiMin, sogPg, gPg, aPg, ptsPg, isPp1, rankScore, newlyAcquired: false };
            });

          // v8.9 TRADE-SYNC RESCUE: Hydrate newly traded / IR-returning active roster skaters who have 0 GP in club-stats!
          if (hasVerifiedActiveRoster) {
            const missingFromClub = rosterSkatersList.filter(rs =>
              (!rs.id || !seenClubIds.has(rs.id)) && !seenClubCanon.has(rs.cNm)
            );
            // Prioritize skaters already slotted in RotoWire lines (L1/L2/L3/D1/D2), then remaining newly added active roster skaters
            missingFromClub.sort((a, b) => {
              const la = lineByNorm[a.nNm] || lineByNorm[a.cNm];
              const lb = lineByNorm[b.nNm] || lineByNorm[b.cNm];
              const sa = la ? (/^(L1|D1)$/.test(la.line || '') ? 4 : (/^(L2|D2)$/.test(la.line || '') ? 3 : 2)) : 0;
              const sb = lb ? (/^(L1|D1)$/.test(lb.line || '') ? 4 : (/^(L2|D2)$/.test(lb.line || '') ? 3 : 2)) : 0;
              return sb - sa;
            });
            const toHydrate = missingFromClub.slice(0, 6);
            const hydrated = await Promise.allSettled(toHydrate.map(async (rs) => {
              const land = rs.id ? await fetchNhlPlayerSeasonLanding(rs.id) : null;
              return { rs, land };
            }));
            hydrated.forEach(h => {
              if (h.status !== 'fulfilled' || !h.value) return;
              const { rs, land } = h.value;
              const lineRec = lineByNorm[rs.nNm] || lineByNorm[rs.cNm] || null;
              const pos = String(rs.pos || (lineRec && lineRec.pos) || 'F').toUpperCase();
              const isD = pos === 'D';
              const gp = land ? Math.max(1, land.gp || 1) : 0;
              const toiMin = (land && land.toiMin > 0) ? land.toiMin : (isD ? 18.5 : 15.5);
              const sogPg = gp > 0 ? +((land.shots || 0) / gp).toFixed(2) : 0;
              const gPg = gp > 0 ? +((land.goals || 0) / gp).toFixed(2) : 0;
              const aPg = gp > 0 ? +((land.assists || 0) / gp).toFixed(2) : 0;
              const ptsPg = gp > 0 ? +((land.points || 0) / gp).toFixed(2) : 0;
              const isPp1 = !!(slate.nhlPP1 && (slate.nhlPP1[rs.nNm] || slate.nhlPP1[rs.cNm])) || !!(land && land.ppPts >= 4);
              const lineScore = lineRec ? (/^(L1|D1)$/.test(lineRec.line || '') ? 6.5 : (/^(L2|D2)$/.test(lineRec.line || '') ? 3.5 : (/^(L3|D3)$/.test(lineRec.line || '') ? 1.5 : 0))) : 0;
              // Include if slotted on a line OR has meaningful current-season NHL stats (newly traded regular!)
              if (!lineRec && (!land || land.gp < 3 || (ptsPg < 0.20 && sogPg < 1.3 && toiMin < 13.5))) return;
              const rankScore = isD
                ? (lineScore + (isPp1 ? 4.5 : 0) + sogPg * 2.4 + ptsPg * 5.0 + toiMin * 0.35)
                : (lineScore + (isPp1 ? 4.0 : 0) + ptsPg * 6.0 + sogPg * 2.2 + toiMin * 0.40);
              validSkaters.push({
                nm: rs.name, k: rs.nNm, ck: rs.cNm, pos, isD, lineRec,
                toiMin, sogPg, gPg, aPg, ptsPg, isPp1, rankScore, newlyAcquired: true
              });
            });
          }

          // Balanced NHL selection: Top 10 Forwards + Top 4 Defensemen so Defensemen TOI NEVER crowds out Line 2 Forwards!
          const topForwards = validSkaters.filter(x => !x.isD).sort((a, b) => b.rankScore - a.rankScore).slice(0, 10);
          const topDefense = validSkaters.filter(x => x.isD).sort((a, b) => b.rankScore - a.rankScore).slice(0, 4);

          topForwards.forEach((x, idx) => {
            if (!x.k || seen.has(x.ck || x.k)) return;
            seen.add(x.ck || x.k);
            const assignedLine = (x.lineRec && /^L[1-4]$/.test(x.lineRec.line || ''))
              ? x.lineRec.line
              : (idx < 3 ? 'L1' : (idx < 6 ? 'L2' : 'L3'));
            players.push({
              name: x.nm,
              team,
              pos: x.pos,
              line: assignedLine,
              pp1: x.isPp1,
              starter: /^L[12]$/.test(assignedLine) || x.isPp1,
              verifiedActiveRoster: hasVerifiedActiveRoster,
              newlyAcquired: !!x.newlyAcquired,
              avgs: (x.sogPg > 0 || x.ptsPg > 0) ? { mpg: x.toiMin, sog: x.sogPg, goals: x.gPg, apg: x.aPg, ppg: x.ptsPg } : {}
            });
          });

          topDefense.forEach((x, idx) => {
            if (!x.k || seen.has(x.ck || x.k)) return;
            seen.add(x.ck || x.k);
            const assignedLine = (x.lineRec && /^D[1-3]$/.test(x.lineRec.line || ''))
              ? x.lineRec.line
              : (idx < 2 ? 'D1' : 'D2');
            players.push({
              name: x.nm,
              team,
              pos: 'D',
              line: assignedLine,
              pp1: x.isPp1,
              starter: assignedLine === 'D1' || x.isPp1,
              verifiedActiveRoster: hasVerifiedActiveRoster,
              newlyAcquired: !!x.newlyAcquired,
              avgs: (x.sogPg > 0 || x.ptsPg > 0) ? { mpg: x.toiMin, sog: x.sogPg, goals: x.gPg, apg: x.aPg, ppg: x.ptsPg } : {}
            });
          });

          // Extract active goalies separately for the NHL Goalie Matchup Engine (NEVER mixed into skaters!)
          const seenGoalieCanon = new Set();
          const rawGoalies = (clubStats && Array.isArray(clubStats.goalies)) ? clubStats.goalies : [];
          rawGoalies
            .filter(gk => {
              if (!gk || (gk.gamesPlayed || 0) < 1) return false;
              const nm = `${gk.firstName?.default || ''} ${gk.lastName?.default || ''}`.trim();
              if (activeGoalieIds.size >= 1) {
                const pid = Number(gk.playerId || gk.id || 0);
                if (!activeGoalieIds.has(pid) && !activeGoalieNorms.has(norm(nm)) && !activeGoalieCanon.has(canonicalPlayerKey(nm))) return false;
              }
              return true;
            })
            .sort((a, b) => (b.gamesPlayed || 0) - (a.gamesPlayed || 0))
            .forEach((gk, idx) => {
              const nm = `${gk.firstName?.default || ''} ${gk.lastName?.default || ''}`.trim();
              const cNm = canonicalPlayerKey(nm);
              if (cNm) seenGoalieCanon.add(cNm);
              const sv = typeof gk.savePercentage === 'number' ? gk.savePercentage : (typeof gk.savePctg === 'number' ? gk.savePctg : null);
              const gaa = typeof gk.goalsAgainstAverage === 'number' ? gk.goalsAgainstAverage : (typeof gk.goalsAgainstAvg === 'number' ? gk.goalsAgainstAvg : null);
              goalies.push({
                name: nm,
                team,
                gp: gk.gamesPlayed || 0,
                wins: gk.wins || 0,
                losses: gk.losses || 0,
                svPct: sv !== null ? +(sv > 1 ? sv / 100 : sv).toFixed(4) : null,
                gaa: gaa !== null ? +gaa.toFixed(2) : null,
                starter: idx === 0,
                verifiedActiveRoster: activeGoalieIds.size >= 1
              });
            });

          // v8.9 TRADE-SYNC RESCUE (Goalies): Add any newly acquired goalie on roster/current with 0 club GP!
          const missingGoalies = rosterGoaliesList.filter(rg => !seenGoalieCanon.has(rg.cNm)).slice(0, 2);
          if (missingGoalies.length) {
            const gHydrated = await Promise.allSettled(missingGoalies.map(async (rg) => {
              const land = rg.id ? await fetchNhlPlayerSeasonLanding(rg.id) : null;
              return { rg, land };
            }));
            gHydrated.forEach(gh => {
              if (gh.status !== 'fulfilled' || !gh.value) return;
              const { rg, land } = gh.value;
              const sv = land && typeof land.svPct === 'number' ? land.svPct : null;
              const gaa = land && typeof land.gaa === 'number' ? land.gaa : null;
              goalies.push({
                name: rg.name,
                team,
                gp: (land && land.gp) || 0,
                wins: (land && land.wins) || 0,
                losses: (land && land.losses) || 0,
                svPct: sv !== null ? +(sv > 1 ? sv / 100 : sv).toFixed(4) : null,
                gaa: gaa !== null ? +gaa.toFixed(2) : null,
                starter: goalies.length === 0,
                verifiedActiveRoster: true,
                newlyAcquired: true
              });
            });
          }

          // Fill any remaining verified L1/L2/L3/D1/D2 skaters from lineByNorm not yet added
          Object.values(lineByNorm)
            .filter(s => /^(L1|L2|L3|D1|D2)$/.test(s.line || '') && String(s.pos || '').toUpperCase() !== 'G')
            .forEach(s => {
              const k = norm(s.name);
              const ck = canonicalPlayerKey(s.name);
              if (!k || seen.has(ck || k)) return;
              if (activeGoalieNorms.has(k) || activeGoalieCanon.has(ck)) return;
              if (hasVerifiedActiveRoster && !activeSkaterNorms.has(k) && !activeSkaterCanon.has(ck)) return;
              seen.add(ck || k);
              players.push({
                name: s.name,
                team,
                pos: s.pos || 'F',
                line: s.line,
                pp1: !!(slate.nhlPP1 && (slate.nhlPP1[k] || slate.nhlPP1[ck])),
                starter: /^(L1|L2|D1)$/.test(s.line || ''),
                verifiedActiveRoster: hasVerifiedActiveRoster,
                newlyAcquired: true,
                avgs: {}
              });
            });
        } catch (e) {}
      } else if (sp === 'NBA' && team) {
        const espnSlug = toEspnTeamSlug('NBA', team);
        const espnActiveCanon = new Set();
        const espnRosterList = [];
        try {
          const rJson = await safeFetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${encodeURIComponent(espnSlug)}/roster`, { forceJson: true }, 4000);
          if (rJson && Array.isArray(rJson.athletes)) {
            const ingest = (a) => {
              if (!a) return;
              const nm = String(a.fullName || a.displayName || '').trim();
              if (!nm) return;
              const pos = String((a.position && a.position.abbreviation) || 'F').toUpperCase();
              const ck = canonicalPlayerKey(nm);
              const aid = a.id ? String(a.id) : '';
              if (ck) espnActiveCanon.add(ck);
              activeRosterNames.push(nm);
              espnRosterList.push({ name: nm, pos, ck, nNm: norm(nm), athleteId: aid });
            };
            rJson.athletes.forEach(item => {
              if (Array.isArray(item.items)) item.items.forEach(ingest);
              else ingest(item);
            });
          }
        } catch (e) {}
        verifiedActiveRoster = espnActiveCanon.size >= 8;

        const espnAidByCanon = {};
        espnRosterList.forEach(r => { if (r.ck && r.athleteId) espnAidByCanon[r.ck] = r.athleteId; });
        Object.values(slate.nbaStarters || {})
          .filter(s => s && canonTeamAbbr('NBA', s.team) === team)
          .forEach(s => {
            const ck = canonicalPlayerKey(s.name) || norm(s.name);
            if (!ck || seen.has(ck)) return;
            if (verifiedActiveRoster && !espnActiveCanon.has(ck)) return;
            seen.add(ck);
            players.push({ name: s.name, team, pos: s.pos || 'F', athleteId: espnAidByCanon[ck] || '', starter: true, confirmed: !!s.confirmed, verifiedActiveRoster, avgs: {} });
          });

        // Fill remaining active rotation candidates from live ESPN NBA roster (catches newly traded bench & sixth-man players!)
        for (const r of espnRosterList) {
          if (players.length >= 22) break;
          if (!r.ck || seen.has(r.ck)) continue;
          seen.add(r.ck);
          players.push({ name: r.name, team, pos: r.pos || 'F', athleteId: r.athleteId || '', starter: false, confirmed: false, verifiedActiveRoster, avgs: {} });
        }
      } else if (sp === 'NFL' && team) {
        const espnSlug = toEspnTeamSlug('NFL', team);
        const espnActiveCanon = new Set();
        const espnRosterList = [];
        const depthStarters = [];
        try {
          const [rRes, dRes] = await Promise.allSettled([
            safeFetch(`https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${encodeURIComponent(espnSlug)}/roster`, { forceJson: true }, 4000),
            safeFetch(`https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/${encodeURIComponent(espnSlug)}/depthcharts`, { forceJson: true }, 4000)
          ]);
          if (rRes.status === 'fulfilled' && rRes.value && Array.isArray(rRes.value.athletes)) {
            const ingest = (a) => {
              if (!a) return;
              const nm = String(a.fullName || a.displayName || '').trim();
              if (!nm) return;
              const pos = String((a.position && a.position.abbreviation) || '').toUpperCase();
              const ck = canonicalPlayerKey(nm);
              if (ck) espnActiveCanon.add(ck);
              activeRosterNames.push(nm);
              if (/^(QB|RB|WR|TE|LB|ILB|OLB|MLB|S|FS|SS|CB)$/.test(pos)) {
                espnRosterList.push({ name: nm, pos, ck });
              }
            };
            rRes.value.athletes.forEach(item => {
              if (Array.isArray(item.items)) item.items.forEach(ingest);
              else ingest(item);
            });
          }
          if (dRes.status === 'fulfilled' && dRes.value && Array.isArray(dRes.value.depthchart)) {
            for (const form of dRes.value.depthchart) {
              if (String(form.name || '').toLowerCase().includes('special')) continue;
              for (const posObj of Object.values(form.positions || {})) {
                if (!posObj || !Array.isArray(posObj.athletes)) continue;
                const rawP = String((posObj.position && posObj.position.abbreviation) || '').toUpperCase();
                const posGroup = /^QB/.test(rawP) ? 'QB' : (/^(RB|HB|FB)/.test(rawP) ? 'RB' : (/WR/.test(rawP) ? 'WR' : (/^TE/.test(rawP) ? 'TE' : (/LB/.test(rawP) ? 'LB' : (/^(CB|NB|LCB|RCB)/.test(rawP) ? 'CB' : (/^(S|FS|SS)$/.test(rawP) ? 'S' : ''))))));
                if (!posGroup) continue;
                posObj.athletes.slice(0, posGroup === 'WR' ? 3 : 2).forEach((ath, idx) => {
                  const nm = String((ath && (ath.fullName || ath.displayName)) || '').trim();
                  if (!nm) return;
                  depthStarters.push({ name: nm, pos: posGroup, starter: idx === 0, ck: canonicalPlayerKey(nm) });
                });
              }
            }
          }
        } catch (e) {}
        verifiedActiveRoster = espnActiveCanon.size >= 15;

        depthStarters.forEach(s => {
          if (!s.ck || seen.has(s.ck)) return;
          if (verifiedActiveRoster && !espnActiveCanon.has(s.ck)) return;
          seen.add(s.ck);
          players.push({ name: s.name, team, pos: s.pos, starter: !!s.starter, verifiedActiveRoster, avgs: {} });
        });
        for (const r of espnRosterList) {
          if (players.length >= 16) break;
          if (!r.ck || seen.has(r.ck)) continue;
          seen.add(r.ck);
          players.push({ name: r.name, team, pos: r.pos, starter: false, verifiedActiveRoster, avgs: {} });
        }
      }

      const payload = { ok: true, version: 'v8.9', sport: sp, team, players, goalies, verifiedActiveRoster, activeRosterNames };
      if (players.length || goalies.length) CACHE.set(simCacheKey, { ts: Date.now(), data: payload });
      res.statusCode = 200;
      return res.end(JSON.stringify(payload));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, version: 'v10.6.0', service: 'Check Kèo v10.6.0 Pure Sim & Live Market-Matched Prop Odds Engine' }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(JSON.stringify({ ok: false, error: String(err && err.message || err) }));
  }
};
