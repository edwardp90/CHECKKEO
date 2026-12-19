// Check Kèo v11.3.15 PRO — Trợ Lý Hỏi Sim (Long Alt-Floor SGP+ 15–20 Chân ~10k + Over/Under Pace Filter + Balanced Two-Team Pool + -180..-320 Floor Lock + Anti-Under-Suicide)
(function () {
'use strict';
const SIM_VERSION = 'v11.3.15';
const TEAM_COLORS = {
NBA: {
ATL: '#e03a3e', BOS: '#007a33', BKN: '#94a3b8', CHA: '#00788c', CHI: '#ce1141',
CLE: '#860038', DAL: '#00538c', DEN: '#fec524', DET: '#c8102e', GSW: '#1d428a',
HOU: '#ce1141', IND: '#fdbb30', LAC: '#c8102e', LAL: '#fdb927', MEM: '#5d76a9',
MIA: '#98002e', MIL: '#00471b', MIN: '#236192', NOP: '#b4975a', NYK: '#f58426',
OKC: '#007ac1', ORL: '#0077c0', PHI: '#006bb6', PHX: '#e56020', POR: '#e03a3e',
SAC: '#5a2d81', SAS: '#cbd5e1', TOR: '#ce1141', UTA: '#f9a01b', WAS: '#e31837'
},
NHL: {
ANA: '#f47a38', BOS: '#ffb81c', BUF: '#003087', CGY: '#d2001c', CAR: '#ce1126',
CHI: '#cf0a2c', COL: '#6f263d', CBJ: '#002654', DAL: '#006847', DET: '#ce1126',
EDM: '#ff4c00', FLA: '#c8102e', LAK: '#a2aaad', MIN: '#154734', MTL: '#af1e2d',
NSH: '#ffb81c', NJD: '#ce1126', NYI: '#f47d30', NYR: '#0038a8', OTT: '#da1a32',
PHI: '#f74902', PIT: '#fcb514', SJS: '#006d75', SEA: '#68a2b9', STL: '#002f87',
TBL: '#002868', TOR: '#00205b', UTA: '#71afe5', VAN: '#00843d', VGK: '#b4975a',
WSH: '#c8102e', WPG: '#041e42'
},
NFL: {
ARI: '#97233f', ATL: '#a71930', BAL: '#241773', BUF: '#00338d', CAR: '#0085ca',
CHI: '#c83803', CIN: '#fb4f14', CLE: '#ff3c00', DAL: '#869397', DEN: '#fb4f14',
DET: '#0076b6', GB: '#203731', HOU: '#a71930', IND: '#002c5f', JAX: '#006778',
KC: '#e31837', LV: '#a5acaf', LAC: '#0080c6', LAR: '#003594', MIA: '#008e97',
MIN: '#4f2683', NE: '#c60c30', NO: '#d3bc8d', NYG: '#0b2265', NYJ: '#125740',
PHI: '#004c54', PIT: '#ffb612', SF: '#aa0000', SEA: '#69be28', TB: '#d50a0a',
TEN: '#4b92db', WAS: '#773141'
}
};
const METRIC_LABELS = {
PTS: 'Points', REB: 'Rebounds', AST: 'Assists', '3PM': 'Three Pointers Made',
BLK: 'Blocks', STL: 'Steals', SB: 'Steals + Blocks',
PRA: 'Points + Rebounds + Assists', PR: 'Points + Rebounds', PA: 'Points + Assists', RA: 'Rebounds + Assists',
DD: 'Double-Double', SOG: 'Shots on Goal', GOALS: 'Goals', ANYTIME_GOAL: 'Anytime Goal',
PASS_YDS: 'Passing Yards', RUSH_YDS: 'Rushing Yards', REC_YDS: 'Receiving Yards',
RUSH_REC_YDS: 'Rushing + Receiving Yards', REC: 'Receptions', RUSH_ATT: 'Rushing Attempts',
PASS_TD: 'Passing Touchdowns', PASS_COMP: 'Completions', PASS_ATT: 'Pass Attempts',
TACKLES: 'Tackles + Assists', SACKS: 'Sacks', ANYTIME_TD: 'Anytime TD',
GAME_TOTAL: 'Game Total', TEAM_TOTAL: 'Team Total', SPREAD: 'Spread', ML: 'Moneyline'
};
function formatGamblyMetricLabel(metric, lineVal) {
const ln = Number(lineVal);
if (metric === 'GAME_TOTAL') return 'Total Points';
if (metric === 'ANYTIME_TD') {
return (Number.isFinite(ln) && ln >= 1.5) ? 'Touchdowns' : 'Anytime TD';
}
if (metric === 'ANYTIME_GOAL' || metric === 'GOALS') {
return (Number.isFinite(ln) && ln >= 1.5) ? 'Goals' : (METRIC_LABELS[metric] || 'Goals');
}
return METRIC_LABELS[metric] || metric;
}
function formatGamblyLegLineV109(lg) {
if (!lg) return '';
const dirW = lg.dir === 'UNDER' ? 'Under' : 'Over';
if (lg.metric === 'GAME_TOTAL') {
const mLbl = lg.matchup || lg.player || 'Game';
return `- ${mLbl} ${dirW} ${lg.line} Total Points`;
}
if (lg.metric === 'DD') {
return `- ${lg.player} Double-Double`;
}
const pPre = lg.periodScope ? ((typeof PERIOD_GAMBLY_PREFIX !== 'undefined' && PERIOD_GAMBLY_PREFIX[lg.periodScope]) || `${lg.periodScope} `) : '';
return `- ${lg.player} ${dirW} ${lg.line} ${pPre}${formatGamblyMetricLabel(lg.metric, lg.line)}`;
}
const SHORT_METRIC = {
PTS: 'PTS', REB: 'REB', AST: 'AST', '3PM': '3PM', BLK: 'BLK', STL: 'STL', SB: 'S+B',
PRA: 'PRA', PR: 'P+R', PA: 'P+A', RA: 'R+A',
SOG: 'SOG', GOALS: 'G', ANYTIME_GOAL: 'Goal',
PASS_YDS: 'Pass Yds', RUSH_YDS: 'Rush Yds', REC_YDS: 'Rec Yds',
RUSH_REC_YDS: 'Rush+Rec', REC: 'Rec', RUSH_ATT: 'Carries', PASS_TD: 'Pass TD',
PASS_COMP: 'Comp', PASS_ATT: 'Pass Att', TACKLES: 'Tackles', SACKS: 'Sacks', ANYTIME_TD: 'TD',
GAME_TOTAL: 'Total', TEAM_TOTAL: 'Team Tot', SPREAD: 'Spread', ML: 'ML', DD: 'DD'
};
function bridge() { return window.CheckKeoBridge || null; }
function esc(s) {
const b = bridge();
if (b && b.escapeHtml) return b.escapeHtml(s);
return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function normStr(s) {
const b = bridge();
if (b && b.norm) return b.norm(s);
return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
const SIM_ENGINE_TAG = 'v11.3.15-pro';
const SIM_COMPAT_ENGINE_TAGS = new Set([SIM_ENGINE_TAG, 'v11.3.14-pro', 'v11.3.13-pro', 'v11.3.11-pro', 'v11.3.10-pro']);
function clipWordSafeV1057(txt, maxLen = 460) {
const s = String(txt || '').replace(/\s+/g, ' ').trim();
if (s.length <= maxLen) return s;
const cut = s.slice(0, maxLen);
const spIdx = cut.lastIndexOf(' ');
return (spIdx > maxLen * 0.65 ? cut.slice(0, spIdx) : cut).replace(/[,;·\-–—]+$/, '') + '…';
}
function canonName(s) {
const b = bridge();
if (b && b.canonicalPlayerKey) return b.canonicalPlayerKey(s);
return normStr(s);
}
function canonTeam(sp, ab) {
const b = bridge();
if (b && b.canonTeamAbbr) return b.canonTeamAbbr(sp, ab);
return String(ab || '').toUpperCase().trim();
}
function isNhlGoalieObj(p, sport) {
if (sport !== 'NHL' || !p) return false;
const pos = String(p.pos || '').toUpperCase().trim();
if (pos === 'G' || pos === 'GOALIE') return true;
if (p.isGoalie) return true;
const st = p.stats || {};
if (p.hasRealStats && st.min && st.sog && st.min.mean === 0 && st.sog.mean === 0) return true;
return false;
}
function isNhlOffPp1D(p) {
if (!p || String(p.pos || '').toUpperCase() !== 'D') return false;
if (p.pp1) return true;
return p.line === 'D1' && (p.baseSog || 0) >= 2.4 && (p.basePts || 0) >= 0.65;
}
function normNflPos(rawPos) {
const p = String(rawPos || '').toUpperCase().trim();
if (!p) return '';
if (/^QB/.test(p)) return 'QB';
if (/^(RB|HB|FB)/.test(p)) return 'RB';
if (/WR/.test(p)) return 'WR';
if (/^TE/.test(p)) return 'TE';
if (/LB$|^(LB|ILB|OLB|MLB|EDGE)/.test(p)) return 'LB';
if (/^(FS|SS|S)$/.test(p)) return 'S';
if (/^(CB|LCB|RCB|NB|DB)/.test(p)) return 'CB';
return p;
}
function isNflOffSkillPos(rawPos) {
const p = normNflPos(rawPos);
return p === 'QB' || p === 'RB' || p === 'WR' || p === 'TE';
}
function isNflDefTacklerPos(rawPos) {
const p = normNflPos(rawPos);
return p === 'LB' || p === 'S' || p === 'CB';
}
function sanitizeRosterSide(arr, sport) {
const seen = new Set();
const out = [];
for (const p of (arr || [])) {
if (!p || !p.name) continue;
if (isNhlGoalieObj(p, sport)) continue;
const ck = canonName(p.name) || normStr(p.name);
if (!ck || seen.has(ck)) continue;
seen.add(ck);
out.push({ ...p, tags: [...(p.tags || [])] });
}
return out;
}
function dynReversionMult(actual, expected, mu, alpha, useZScore = true) {
const diff = actual - expected;
const scaled = useZScore ? (diff / Math.sqrt(Math.max(mu || 1, 1))) : diff;
return clamp(Math.exp(-alpha * scaled), 0.14, 3.6);
}
let activeRng = Math.random;
function hashSeedStr(str) {
let h = 2166136261 >>> 0;
const s = String(str || 'checkkeo');
for (let i = 0; i < s.length; i++) {
h ^= s.charCodeAt(i);
h = Math.imul(h, 16777619) >>> 0;
}
return h >>> 0;
}
function makeMulberry32(seed) {
let a = seed >>> 0;
return function () {
a |= 0;
a = (a + 0x6D2B79F5) | 0;
let t = Math.imul(a ^ (a >>> 15), 1 | a);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}
function randNorm(mean, sd) {
let u = 0, v = 0;
while (u <= 1e-12) u = activeRng();
while (v <= 1e-12) v = activeRng();
const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
return mean + z * sd;
}
function randLogNormal(mean, sd) {
const mu = Number(mean) || 0;
if (mu <= 0.01) return 0;
const cv = clamp((Number(sd) || 0) / mu, 0.05, 1.15);
const sig2 = Math.log(1 + cv * cv);
const sig = Math.sqrt(sig2);
const z = clamp(randNorm(0, 1), -3.2, 3.2);
return Math.exp(Math.log(mu) - 0.5 * sig2 + sig * z);
}
function randPoisson(lambda) {
if (lambda <= 0) return 0;
if (lambda > 22) return Math.max(0, Math.round(randNorm(lambda, Math.sqrt(lambda))));
const L = Math.exp(-lambda);
let k = 0, p = 1;
do { k++; p *= activeRng(); } while (p > L);
return k - 1;
}
function sampleCalibratedCount(meanVal, empSd, explainedCv = 0.115) {
const mu = Math.max(0.05, Number(meanVal) || 0);
const sd = Math.max(0.5, Number(empSd) || Math.sqrt(mu));
const explainedVar = (explainedCv * mu) * (explainedCv * mu);
const targetVar = Math.max(mu * 0.92, sd * sd);
const extraVar = Math.max(0, targetVar - mu - explainedVar);
if (extraVar > 0.05 && mu > 0.5) {
const cvExtra = Math.min(0.32, Math.sqrt(extraVar) / mu);
const rateMult = clamp(Math.exp(randNorm(-0.5 * cvExtra * cvExtra, cvExtra)), 0.45, 1.85);
return randPoisson(mu * rateMult);
}
return randPoisson(mu);
}
async function mapWithConcurrency(items, limit, workerFn) {
const arr = items || [];
const results = new Array(arr.length);
let cursor = 0;
const workers = Array.from({ length: Math.min(Math.max(1, limit), Math.max(1, arr.length)) }, async () => {
while (cursor < arr.length) {
const idx = cursor++;
results[idx] = await workerFn(arr[idx], idx);
}
});
await Promise.all(workers);
return results;
}
function teamColor(sport, abbr, fallback) {
const m = TEAM_COLORS[sport] || {};
return m[String(abbr || '').toUpperCase()] || fallback;
}
function shortLastName(full) {
const parts = String(full || '').trim().split(/\s+/);
if (!parts.length) return '?';
let last = parts[parts.length - 1];
if (/^(jr\.?|sr\.?|ii|iii|iv)$/i.test(last) && parts.length >= 2) last = parts[parts.length - 2];
return last.slice(0, 10);
}
function shortInitialName(full) {
const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
if (!parts.length) return '?';
if (parts.length === 1) return parts[0].slice(0, 12);
let lastIdx = parts.length - 1;
if (/^(jr\.?|sr\.?|ii|iii|iv|v)$/i.test(parts[lastIdx]) && lastIdx >= 2) lastIdx -= 1;
const firstClean = parts[0].replace(/[^A-Za-zÀ-ỹ]/g, '');
const last = parts[lastIdx].slice(0, 12);
return firstClean ? `${firstClean[0].toUpperCase()}. ${last}` : last;
}
function getNhlOutGoalieLabelsV1085(sport, side, tunersObj, gameObj, useFullName = false) {
if (sport !== 'NHL') return [];
const seen = new Set();
const out = [];
const addG = (nm) => {
if (!nm) return;
const ck = canonName(nm) || normStr(nm);
if (!ck || seen.has(ck)) return;
seen.add(ck);
out.push(useFullName ? `${nm} (G)` : `${shortInitialName(nm)}(G)`);
};
const fromTuners = tunersObj && tunersObj.outGoalies && tunersObj.outGoalies[side];
if (Array.isArray(fromTuners)) fromTuners.forEach(addG);
const hwOuts = gameObj && gameObj.homework && gameObj.homework[side === 'away' ? 'awayOut' : 'homeOut'];
if (Array.isArray(hwOuts)) {
hwOuts.forEach(o => {
if (o && o.name && String(o.pos || '').toUpperCase() === 'G') addG(o.name);
});
}
return out;
}
function initialsOf(full) {
const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
return String(full || 'P').slice(0, 2).toUpperCase();
}
function calcStd(vals, fallback) {
if (!vals || vals.length < 3) return fallback;
const m = vals.reduce((a, b) => a + b, 0) / vals.length;
const v = vals.reduce((s, x) => s + (x - m) * (x - m), 0) / vals.length;
return Math.max(fallback * 0.65, Math.min(fallback * 1.65, Math.sqrt(v)));
}
function blendRecentSeason(logs, fn, fallback, trimMaxL5 = false) {
if (!logs || !logs.length) return fallback;
const allVals = logs.map(fn).filter(v => typeof v === 'number' && !Number.isNaN(v));
if (!allVals.length) return fallback;
const sMean = allVals.reduce((a, b) => a + b, 0) / allVals.length;
let l5 = allVals.slice(0, 5);
if (trimMaxL5 && l5.length >= 4) {
const sortedL5 = [...l5].sort((a, b) => a - b);
const maxL5 = sortedL5[sortedL5.length - 1];
const secL5 = sortedL5[sortedL5.length - 2];
if (maxL5 >= sMean * 1.45 && (maxL5 - secL5) >= 2) {
l5 = sortedL5.slice(0, sortedL5.length - 1);
}
}
const l5Mean = l5.reduce((a, b) => a + b, 0) / l5.length;
return +(0.35 * l5Mean + 0.65 * sMean).toFixed(2);
}
const sfx = {
enabled: false,
ctx: null,
play(type) {
if (!this.enabled) return;
try {
if (!this.ctx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
}
if (this.ctx.state === 'suspended') this.ctx.resume();
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const gain = this.ctx.createGain();
osc.connect(gain); gain.connect(this.ctx.destination);
if (type === 'score3' || type === 'goal' || type === 'td') {
osc.type = 'triangle';
osc.frequency.setValueAtTime(523, now);
osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
gain.gain.setValueAtTime(0.08, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
osc.start(now); osc.stop(now + 0.25);
} else if (type === 'score2') {
osc.type = 'sine';
osc.frequency.setValueAtTime(440, now);
osc.frequency.exponentialRampToValueAtTime(620, now + 0.1);
gain.gain.setValueAtTime(0.05, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
osc.start(now); osc.stop(now + 0.15);
} else if (type === 'foul') {
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(900, now);
osc.frequency.setValueAtTime(740, now + 0.06);
gain.gain.setValueAtTime(0.03, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
osc.start(now); osc.stop(now + 0.16);
}
} catch (e) {}
}
};
const simState = {
mounted: false,
subTab: 'auto', // Default v9.4: 'auto' (⚡ Tự Lái 1 Bấm Toàn Ngày -> 3 Vé Sẵn Copy!)
sport: 'NBA',
selectedGameKey: '',
hydratedGameKey: '',
gamesList: [],
activeGame: null,
hwFactors: [],
hwNotesText: '',
activeAiHw: null,
autoSourceTag: 'Đang chờ lịch thi đấu Live...',
realStatsCount: 0,
loadingRoster: false,
hydrateSeq: 0,
lastRosterSig: '',
hasManualEdits: false,
tuners: {
pace: 1.0,
basePace: 1.0,
awayDef: 1.0,
baseAwayDef: 1.0,
homeDef: 1.0,
baseHomeDef: 1.0,
awayTargetPts: 112,
homeTargetPts: 112,
baseAwayTargetPts: 112,
baseHomeTargetPts: 112,
rvDeltaAway: 0,
rvDeltaHome: 0,
blitzStar: 0,
blowoutQ4: true,
tightRef: false,
weatherPassMult: 1.0,
weatherRushMult: 1.0,
weatherLabel: ''
},
rosters: { away: [], home: [] },
props: [], // User's Slip Builder legs (from 1-click boxscore picks or Check Kèo scanned slip)
mcResults: null,
live: {
running: false,
finished: false,
speed: 2,
period: 1,
clockSec: 720,
shotClock: 24,
possSide: 'away',
awayScore: 0,
homeScore: 0,
awayRun: 0,
homeRun: 0,
lastScorerSide: '',
yardLine: 25,
down: 1,
toGo: 10,
pbp: [],
box: { away: {}, home: {} },
shotChart: [],
animActors: { away: [], home: [] },
ball: { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, tx: 0.5, ty: 0.5, t: 1, arc: 0, kind: 'pass' },
popups: [],
assistLine: null,
lastTickMs: 0,
playAccumMs: 0,
rafId: 0
}
};
function isSyntheticPlayerRow(p) {
if (!p) return true;
if (p.isSynthetic) return true;
return /\b(?:PG|SG|SF|PF|C|G|F)\s+(?:Starter|Bench)$/i.test(String(p.name || ''));
}
function hasSyntheticRosters(rostersObj) {
if (!rostersObj) return true;
const all = [...(rostersObj.away || []), ...(rostersObj.home || [])].filter(p => p && p.status !== 'OUT');
if (!all.length) return true;
const realCount = all.filter(p => !isSyntheticPlayerRow(p)).length;
return realCount === 0;
}
function isMcForecastSynthetic(mc) {
if (!mc || !mc.boxForecast) return true;
const all = [...(mc.boxForecast.away || []), ...(mc.boxForecast.home || [])];
if (!all.length) return true;
const realCount = all.filter(p => !isSyntheticPlayerRow(p)).length;
return realCount === 0;
}
const simWorkspacesBySport = { NBA: null, NHL: null, NFL: null };
function saveCurrentSimWorkspace() {
const sp = simState.sport;
if (!sp || !['NBA', 'NHL', 'NFL'].includes(sp) || !simState.activeGame || simState.activeGame._isDemo) return;
const curGk = `${sp}:${simState.activeGame.awayAbbr}@${simState.activeGame.homeAbbr}`;
if (simState.hydratedGameKey !== curGk || hasSyntheticRosters(simState.rosters)) return;
if (simState.live.rafId) {
cancelAnimationFrame(simState.live.rafId);
simState.live.rafId = 0;
}
simState.live.running = false;
simWorkspacesBySport[sp] = {
subTab: simState.subTab,
selectedGameKey: simState.selectedGameKey,
hydratedGameKey: simState.hydratedGameKey,
gamesList: simState.gamesList,
activeGame: simState.activeGame,
hwFactors: simState.hwFactors,
hwNotesText: simState.hwNotesText,
activeAiHw: simState.activeAiHw || null,
autoSourceTag: simState.autoSourceTag,
realStatsCount: simState.realStatsCount,
tuners: { ...simState.tuners },
rosters: {
away: (simState.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (simState.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
},
props: (simState.props || []).map(p => ({ ...p })),
lastRosterSig: simState.lastRosterSig || '',
hasManualEdits: !!simState.hasManualEdits,
mcResults: simState.mcResults,
liveSnap: captureLiveSnap()
};
}
function restoreSimWorkspace(sp) {
const ws = simWorkspacesBySport[sp];
if (!ws || !ws.activeGame || ws.activeGame._isDemo || hasSyntheticRosters(ws.rosters)) return false;
simState.sport = sp;
simState.subTab = ws.subTab || 'auto';
simState.selectedGameKey = ws.selectedGameKey || '';
simState.hydratedGameKey = ws.hydratedGameKey || ws.selectedGameKey || '';
simState.gamesList = ws.gamesList || [];
simState.activeGame = ws.activeGame;
simState.hwFactors = ws.hwFactors || [];
simState.hwNotesText = ws.hwNotesText || '';
simState.activeAiHw = ws.activeAiHw || null;
simState.autoSourceTag = ws.autoSourceTag || '';
simState.realStatsCount = ws.realStatsCount || 0;
simState.tuners = { ...ws.tuners };
simState.rosters = {
away: (ws.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (ws.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
};
simState.props = (ws.props || []).map(p => ({ ...p }));
simState.lastRosterSig = ws.lastRosterSig || '';
simState.hasManualEdits = !!ws.hasManualEdits;
simState.mcResults = ws.mcResults || null;
simState.loadingRoster = false;
if (ws.liveSnap) {
restoreLiveFromSnap(ws.liveSnap);
} else {
resetLiveGame();
}
return true;
}
const SIM_HISTORY_KEY = 'checkkeo_sim_history_v88';
const SIM_HISTORY_MAX = 30;
const SIM_LOTTO_BASKET_KEY = 'checkkeo_lotto_basket_v88';
let simHistoryOpen = false;
let simHistoryShowAllSports = false;
let lottoMode = 'star'; // 'star' (Loto Sao P80) | 'bomb' (Bom Tấn P90)
let lottoFilterCat = 'ALL';
let lottoP80Only = true;
let lottoOnePerGameLock = true;
let lottoBasketBySport = { NBA: [], NHL: [], NFL: [] };
function loadLottoBasket() {
try {
const raw = JSON.parse(localStorage.getItem(SIM_LOTTO_BASKET_KEY) || 'null');
if (raw && typeof raw === 'object') {
['NBA', 'NHL', 'NFL'].forEach(sp => {
if (Array.isArray(raw[sp])) lottoBasketBySport[sp] = raw[sp].filter(x => x && x.player && x.metric);
});
}
} catch (e) {}
}
function saveLottoBasket() {
try {
localStorage.setItem(SIM_LOTTO_BASKET_KEY, JSON.stringify(lottoBasketBySport));
} catch (e) {}
}
function probToFairOddStr(probFrac) {
const raw = Number(probFrac);
const p = clamp((Number.isFinite(raw) && raw > 0) ? raw : 0.01, 0.000001, 0.995);
const num = p >= 0.5 ? -Math.round((p / (1 - p)) * 100) : Math.round(((1 - p) / p) * 100);
return num > 0 ? `+${num}` : `${num}`;
}
function parseAmericanToImplied(rawOdd) {
const n = parseInt(String(rawOdd || '').replace(/[^\d+-]/g, ''), 10);
if (!Number.isFinite(n) || (n > -100 && n < 100)) return null;
return n > 0 ? (100 / (n + 100)) : ((-n) / (-n + 100));
}
loadLottoBasket();
const SIM_SGPX_BASKET_KEY = 'checkkeo_sgpx_basket_v89';
const SIM_LOTTO_SGPX_BASKET_KEY = 'checkkeo_lotto_sgpx_basket_v89';
const SIM_AUTODRAFT_MODE_KEY = 'checkkeo_autodraft_mode_v89';
const SIM_AUTODRAFT_DIR_KEY = 'checkkeo_autodraft_dir_v89';
const SIM_SHOOTOUT_METRIC_KEY = 'checkkeo_shootout_metric_v89';
const SIM_ODDS_KEY_STORAGE = 'checkkeo_odds_api_key_v91';
const SIM_ODDS_BOOKS_STORAGE = 'checkkeo_odds_books_v91';
let autoDraftMode = 'market'; // 'sharp' (💎 Săn Odd 3-4 chân +110->+180) | 'market' (Chuẩn Sàn -110 -> -145) | 'mainline' (Odd Đẹp -135 -> -185) | 'safe' (An Toàn Đệm Dày)
let autoDraftDir = 'mix';       // 'mix' (Phối Hợp) | 'over' (Chỉ Over) | 'under' (Chỉ Under) | 'shootout' (Cặp 1-1)
let autoDraftShootMetric = '3PM'; // NBA: '3PM' | 'AST' | 'REB' (NHL auto GOALS, NFL auto ANYTIME_TD)
let boxPeriodView = 'FULL';     // NBA Quarter/Period Split: 'FULL' | 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'H1'
let q1DraftMode = 'sharp';      // 'sharp' (🎯 Ít chân Odd Cao 4-5 chân) | 'stack' (🎰 Chuỗi dài 8-10 chân kiểu FD)
let q1Include3pm = false;       // Công tắc tùy chọn 1Q 1+ 3PM (mặc định TẮT chống gãy phương sai ngắn)
let sgpxBasketUnified = [];       // Cross-sport REGULAR PROPS SGPx basket (Phối Hợp / Over / Under / Tự Chọn)
let lottoSgpxBasketUnified = [];  // Cross-sport SEPARATE LOTO (1-1) SGPx basket (NBA 3PM/AST/REB · NHL Goal · NFL TD)
let liveOddsBooks = ['draftkings', 'fanduel', 'fanatics'];
let liveOddsByGame = {}; // gameKey -> { loading, error, needsKey, props, evPicks, booksFound, fanaticsPaidNote, remainingQuota, fetchedAt }
function sportIconOf(sp) {
return sp === 'NHL' ? '🏒' : (sp === 'NFL' ? '🏈' : '🏀');
}
function loadSgpxAndDraftPrefs() {
try {
const m = localStorage.getItem(SIM_AUTODRAFT_MODE_KEY);
if (m === 'sharp' || m === 'market' || m === 'safe' || m === 'mainline') autoDraftMode = m;
const savedBooks = JSON.parse(localStorage.getItem(SIM_ODDS_BOOKS_STORAGE) || 'null');
if (Array.isArray(savedBooks) && savedBooks.length) {
const cleanB = savedBooks.filter(x => ['draftkings', 'fanduel', 'fanatics'].includes(x));
if (cleanB.length) liveOddsBooks = cleanB;
}
const d = localStorage.getItem(SIM_AUTODRAFT_DIR_KEY);
if (d === 'mix' || d === 'over' || d === 'under' || d === 'shootout') autoDraftDir = d;
const sm = localStorage.getItem(SIM_SHOOTOUT_METRIC_KEY);
if (sm === '3PM' || sm === 'AST' || sm === 'REB') autoDraftShootMetric = sm;
} catch (e) {}
try {
const rawLotto = JSON.parse(localStorage.getItem(SIM_LOTTO_SGPX_BASKET_KEY) || 'null');
if (Array.isArray(rawLotto)) {
lottoSgpxBasketUnified = rawLotto
.filter(g => g && g.gameKey && Array.isArray(g.legs) && g.legs.length > 0)
.map(g => ({ ...g, sport: g.sport || String(g.gameKey).split(':')[0] || 'NBA', dir: 'shootout' }));
}
} catch (e) {}
try {
const raw = JSON.parse(localStorage.getItem(SIM_SGPX_BASKET_KEY) || 'null');
let loaded = [];
if (Array.isArray(raw)) {
loaded = raw
.filter(g => g && g.gameKey && Array.isArray(g.legs) && g.legs.length > 0)
.map(g => ({ ...g, sport: g.sport || String(g.gameKey).split(':')[0] || 'NBA' }));
} else if (raw && typeof raw === 'object') {
['NBA', 'NHL', 'NFL'].forEach(sp => {
if (Array.isArray(raw[sp])) {
raw[sp].forEach(g => {
if (g && g.gameKey && Array.isArray(g.legs) && g.legs.length > 0) {
loaded.push({ ...g, sport: g.sport || sp });
}
});
}
});
}
const regularOnly = [];
let migrated = false;
loaded.forEach(item => {
if (item.dir === 'shootout') {
const exIdx = lottoSgpxBasketUnified.findIndex(x => x.gameKey === item.gameKey);
if (exIdx === -1) lottoSgpxBasketUnified.push(item);
migrated = true;
} else {
regularOnly.push(item);
}
});
sgpxBasketUnified = regularOnly;
if (migrated || (!Array.isArray(raw) && loaded.length)) {
saveSgpxBasket();
saveLottoSgpxBasket();
}
} catch (e) {}
}
function saveSgpxBasket() {
try {
localStorage.setItem(SIM_SGPX_BASKET_KEY, JSON.stringify(sgpxBasketUnified));
} catch (e) {}
}
function saveLottoSgpxBasket() {
try {
localStorage.setItem(SIM_LOTTO_SGPX_BASKET_KEY, JSON.stringify(lottoSgpxBasketUnified));
} catch (e) {}
}
function saveAutoDraftMode() {
try {
localStorage.setItem(SIM_AUTODRAFT_MODE_KEY, autoDraftMode);
localStorage.setItem(SIM_AUTODRAFT_DIR_KEY, autoDraftDir);
localStorage.setItem(SIM_SHOOTOUT_METRIC_KEY, autoDraftShootMetric);
} catch (e) {}
}
loadSgpxAndDraftPrefs();
const SIM_SNAP_MAX_AGE_MS = 20 * 60 * 1000; // Auto-refresh saved Box Score if >20 min old before tip-off
function computeGameRosterSig(gameObj, sp) {
if (!gameObj) return '';
const b = bridge();
const hub = (b && b.getHubDB) ? b.getHubDB() : {};
const hw = gameObj.homework || {};
const normList = (arr) => (arr || []).map(x => canonName(x && x.name) || normStr(x && x.name)).filter(Boolean).sort().join(',');
const aOut = normList(hw.awayOut);
const hOut = normList(hw.homeOut);
const aQ = normList(hw.awayQ);
const hQ = normList(hw.homeQ);
let stSig = '';
if (sp === 'NBA' && hub.nbaStarters) {
const aAb = canonTeam('NBA', gameObj.awayAbbr);
const hAb = canonTeam('NBA', gameObj.homeAbbr);
stSig = Object.values(hub.nbaStarters)
.filter(s => s && (canonTeam('NBA', s.team) === aAb || canonTeam('NBA', s.team) === hAb))
.map(s => `${canonTeam('NBA', s.team)}:${canonName(s.name)}:${s.confirmed ? 1 : 0}`)
.sort()
.join(',');
} else if (sp === 'NHL') {
stSig = `${hw.awayGoalie?.goalie || ''}|${hw.homeGoalie?.goalie || ''}`;
}
const ovSig = (b && b.getManualOverrideSig) ? b.getManualOverrideSig() : '';
return `${aOut}|${hOut}|${aQ}|${hQ}|${stSig}|${ovSig}`;
}
function makeSimSnapId(gameObj, sp) {
if (!gameObj) return '';
const lg = String(sp || gameObj.league || simState.sport || 'NBA').toUpperCase();
const dt = String(gameObj.gameDate || (document.getElementById('slateDate')?.value) || '').trim();
return `${lg}:${gameObj.awayAbbr}@${gameObj.homeAbbr}:${dt}`;
}
function compactMcForStorage(mc) {
if (!mc) return null;
const stripSide = (rows) => (rows || []).map(r => {
const compactStats = {};
Object.entries(r.stats || {}).forEach(([k, v]) => {
if (!v) return;
compactStats[k] = { mean: v.mean, p20: v.p20, p50: v.p50, p80: v.p80, p90: v.p90 ?? v.p80, p1Plus: v.p1Plus ?? 0 };
});
return {
name: r.name, pos: r.pos, posBucket: r.posBucket || '', starter: !!r.starter, status: r.status,
line: r.line || '', pp1: !!r.pp1, tags: r.tags || [],
hasRealStats: !!r.hasRealStats,
baseMin: r.baseMin || 0, basePts: r.basePts || 0, baseAst: r.baseAst || 0,
baseFta: r.baseFta || 0, baseFga: r.baseFga || 0, baseTpa: r.baseTpa || r.tpa || 0,
tpa: r.tpa || 0, isPrimaryHandler: !!r.isPrimaryHandler, coachStaggerQ1: !!r.coachStaggerQ1,
pfRate: r.pfRate || 0, isFoulRisk: !!r.isFoulRisk, isPriceLag: !!r.isPriceLag, isT30m: !!r.isT30m, isScoreFirstCombo: !!r.isScoreFirstCombo,
stats: compactStats
};
});
return {
engineTag: mc.engineTag || SIM_ENGINE_TAG,
jointSgp: mc.jointSgp || null,
nSims: mc.nSims,
seedLocked: !!mc.seedLocked,
seedCode: mc.seedCode || '',
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgSpreadHome: mc.avgSpreadHome,
avgTotal: mc.avgTotal,
blowoutPct: mc.blowoutPct,
closeGameAdvisory: mc.closeGameAdvisory || null,
modeLabel: mc.modeLabel || '',
gtdPlayers: mc.gtdPlayers || [],
boxForecast: {
away: stripSide(mc.boxForecast && mc.boxForecast.away),
home: stripSide(mc.boxForecast && mc.boxForecast.home)
},
autoPicks: mc.autoPicks || [],
autoDraftSlip: mc.autoDraftSlip || null,
autoDraftSafe: mc.autoDraftSafe || null,
autoDrafts: mc.autoDrafts || null,
q1AutoDraft: mc.q1AutoDraft || null,
sgpBomb: mc.sgpBomb || null,
lottoPicks: mc.lottoPicks || [],
lottoBombPicks: mc.lottoBombPicks || [],
v109: mc.v109 || null,
props: mc.props || []
};
}
function captureLiveSnap() {
const lv = simState.live;
if (!lv) return null;
const hasActivity = lv.finished || lv.awayScore > 0 || lv.homeScore > 0 || (lv.pbp && lv.pbp.length > 1);
if (!hasActivity) return null;
const cloneBoxSide = (sideObj) => {
const out = {};
Object.entries(sideObj || {}).forEach(([k, v]) => { out[k] = { ...v }; });
return out;
};
return {
finished: !!lv.finished,
period: lv.period,
clockSec: lv.clockSec,
awayScore: lv.awayScore,
homeScore: lv.homeScore,
possSide: lv.possSide,
yardLine: lv.yardLine,
down: lv.down,
toGo: lv.toGo,
pbp: (lv.pbp || []).slice(0, 25),
box: { away: cloneBoxSide(lv.box && lv.box.away), home: cloneBoxSide(lv.box && lv.box.home) }
};
}
function restoreLiveFromSnap(snap) {
resetLiveGame();
if (!snap) return;
const lv = simState.live;
lv.finished = !!snap.finished;
lv.running = false;
lv.period = snap.period || 1;
lv.clockSec = typeof snap.clockSec === 'number' ? snap.clockSec : lv.clockSec;
lv.awayScore = snap.awayScore || 0;
lv.homeScore = snap.homeScore || 0;
lv.possSide = snap.possSide || 'away';
lv.yardLine = snap.yardLine || 25;
lv.down = snap.down || 1;
lv.toGo = snap.toGo || 10;
if (Array.isArray(snap.pbp) && snap.pbp.length) lv.pbp = snap.pbp.map(x => ({ ...x }));
if (snap.box) {
['away', 'home'].forEach(sd => {
if (!snap.box[sd]) return;
lv.box[sd] = {};
Object.entries(snap.box[sd]).forEach(([k, v]) => { lv.box[sd][k] = { ...v }; });
});
}
}
function loadSimHistoryList() {
try {
const raw = localStorage.getItem(SIM_HISTORY_KEY);
if (!raw) return [];
const arr = JSON.parse(raw);
return Array.isArray(arr) ? arr.filter(x => x && x.id && x.game) : [];
} catch (e) {
return [];
}
}
function writeSimHistoryList(list) {
try {
const trimmed = (list || []).slice(0, SIM_HISTORY_MAX);
localStorage.setItem(SIM_HISTORY_KEY, JSON.stringify(trimmed));
return true;
} catch (e) {
try {
localStorage.setItem(SIM_HISTORY_KEY, JSON.stringify((list || []).slice(0, 12)));
return true;
} catch (e2) {
return false;
}
}
}
function isCrossSportOrWrongGameHwV1093(text, sp, awayAbbr, homeAbbr) {
const s = String(text || '').trim();
if (!s) return false;
const sportUp = String(sp || '').toUpperCase();
if (sportUp === 'NBA' && /(?:\bNFL_|\bNHL_|🏈\s*QB:|Goalies:|OL_CRISIS|RUN_FUNNEL|CHECKDOWN_FUNNEL|WR_DEPLETED|TE_WIPEOUT|NEW_PLAYCALLER|\bSOG\b)/.test(s)) return true;
if (sportUp === 'NHL' && /(?:\bNFL_|\bNBA_|🏈\s*QB:|Coach Brain:|Blowout Q4|OL_CRISIS|RUN_FUNNEL|WR_DEPLETED|NEW_PLAYCALLER)/.test(s)) return true;
if (sportUp === 'NFL' && /(?:\bNBA_|\bNHL_|Coach Brain:|Goalies:|Stagger Q1|\bSOG\b)/.test(s)) return true;
const modM = s.match(/Model:\s*([A-Z0-9]{2,4})\s+\d+(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?\s+([A-Z0-9]{2,4})/);
if (modM && awayAbbr && homeAbbr) {
const mA = canonTeam(sportUp, modM[1]);
const mH = canonTeam(sportUp, modM[2]);
const gA = canonTeam(sportUp, awayAbbr);
const gH = canonTeam(sportUp, homeAbbr);
if (!((mA === gA && mH === gH) || (mA === gH && mH === gA))) return true;
}
return false;
}
function sanitizeHwForGameV1093(hwFactorsArr, hwNotesStr, aiHwObj, sp, awayAbbr, homeAbbr) {
const expectedGk = (sp && awayAbbr && homeAbbr) ? `${sp}:${awayAbbr}@${homeAbbr}` : '';
const rawFactors = Array.isArray(hwFactorsArr) ? hwFactorsArr : [];
const anyFactorContam = rawFactors.some(f => f && isCrossSportOrWrongGameHwV1093(f.text || '', sp, awayAbbr, homeAbbr));
const cleanFactors = anyFactorContam
? []
: rawFactors.filter(f => f && f.text && !isCrossSportOrWrongGameHwV1093(f.text, sp, awayAbbr, homeAbbr));
const notesStr = String(hwNotesStr || '');
const cleanNotes = (anyFactorContam || isCrossSportOrWrongGameHwV1093(notesStr, sp, awayAbbr, homeAbbr)) ? '' : notesStr;
const cleanAiHw = (aiHwObj && expectedGk && aiHwObj.gameKey === expectedGk) ? aiHwObj : null;
return { hwFactors: cleanFactors, hwNotesText: cleanNotes, activeAiHw: cleanAiHw };
}
function buildCurrentSimSnapshot() {
const g = simState.activeGame;
if (!g || g._isDemo || !simState.mcResults) return null;
const sp = simState.sport;
const expectedGk = `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
if (simState.hydratedGameKey !== expectedGk || hasSyntheticRosters(simState.rosters) || isMcForecastSynthetic(simState.mcResults)) return null;
const id = makeSimSnapId(g, sp);
let savedAtStr = '';
try {
savedAtStr = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit' }) + ' CST';
} catch (e) {
savedAtStr = new Date().toTimeString().slice(0, 5);
}
return {
id,
sport: sp,
gameKey: `${sp}:${g.awayAbbr}@${g.homeAbbr}`,
gameDate: g.gameDate || (document.getElementById('slateDate')?.value) || '',
savedAt: Date.now(),
savedAtStr,
rosterSig: simState.lastRosterSig || computeGameRosterSig(g, sp),
game: {
league: sp,
awayAbbr: g.awayAbbr,
homeAbbr: g.homeAbbr,
awayName: g.awayName || g.awayAbbr,
homeName: g.homeName || g.homeAbbr,
awayRec: g.awayRec || '',
homeRec: g.homeRec || '',
timeStr: g.timeStr || '',
spreadDetails: g.spreadDetails || '',
totalNum: g.totalNum || 0,
gameDate: g.gameDate || (document.getElementById('slateDate')?.value) || ''
},
...sanitizeHwForGameV1093(simState.hwFactors, simState.hwNotesText, simState.activeAiHw, sp, g.awayAbbr, g.homeAbbr),
autoSourceTag: simState.autoSourceTag || '',
realStatsCount: simState.realStatsCount || 0,
tuners: { ...simState.tuners },
rosters: {
away: (simState.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (simState.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
},
props: (simState.props || []).map(p => ({ ...p })),
mcResults: compactMcForStorage(simState.mcResults),
liveSnap: captureLiveSnap()
};
}
function saveSimSnapshotToStorage(notify = false) {
const snap = buildCurrentSimSnapshot();
if (!snap) return false;
const list = loadSimHistoryList().filter(x => x.id !== snap.id);
list.unshift(snap);
const ok = writeSimHistoryList(list);
saveCurrentSimWorkspace();
updateHistoryCountBadge();
if (simHistoryOpen) renderHistoryDrawer();
if (notify) {
const b = bridge();
if (b && b.showToast) {
b.showToast(ok ? `💾 Đã lưu Box Score ${snap.game.awayAbbr} @ ${snap.game.homeAbbr} (${snap.savedAtStr})!` : '⚠️ Bộ nhớ trình duyệt đầy, hãy xóa bớt lịch sử cũ.');
}
}
return ok;
}
function findSavedSimSnapshot(sp, gameKey, gameDate) {
const list = loadSimHistoryList();
if (!list.length) return null;
if (gameDate) {
const exact = list.find(x => x.sport === sp && x.gameKey === gameKey && x.gameDate === gameDate);
if (exact) return exact;
}
return list.find(x => x.sport === sp && x.gameKey === gameKey) || null;
}
function applySavedSimSnapshot(snap) {
if (!snap || !snap.game) return false;
if (hasSyntheticRosters(snap.rosters) || isMcForecastSynthetic(snap.mcResults)) return false;
simState.sport = snap.sport || simState.sport;
simState.selectedGameKey = snap.gameKey;
simState.hydratedGameKey = snap.gameKey;
const liveMatch = (simState.gamesList || []).find(gm => `${gm.league}:${gm.awayAbbr}@${gm.homeAbbr}` === snap.gameKey);
simState.activeGame = liveMatch ? { ...liveMatch, gameDate: snap.gameDate || liveMatch.gameDate } : { ...snap.game };
const snapSpPre = snap.sport || simState.sport;
const sanSnapHw = sanitizeHwForGameV1093(snap.hwFactors, snap.hwNotesText, snap.activeAiHw || null, snapSpPre, snap.game.awayAbbr, snap.game.homeAbbr);
simState.hwFactors = sanSnapHw.hwFactors;
simState.hwNotesText = sanSnapHw.hwNotesText;
simState.activeAiHw = sanSnapHw.activeAiHw;
simState.realStatsCount = snap.realStatsCount || 0;
simState.autoSourceTag = `💾 Đã khôi phục Box Score lưu lúc ${snap.savedAtStr || ''} (${snap.game.awayAbbr} @ ${snap.game.homeAbbr})`;
simState.tuners = { ...simState.tuners, ...(snap.tuners || {}) };
const snapSp = snap.sport || simState.sport;
simState.rosters = {
away: sanitizeRosterSide((snap.rosters && snap.rosters.away) || [], snapSp),
home: sanitizeRosterSide((snap.rosters && snap.rosters.home) || [], snapSp)
};
simState.props = (snap.props || []).map(p => ({ ...p }));
if (snap.mcResults && snapSp === 'NHL' && snap.mcResults.boxForecast) {
snap.mcResults.boxForecast.away = (snap.mcResults.boxForecast.away || []).filter(r => !isNhlGoalieObj(r, 'NHL'));
snap.mcResults.boxForecast.home = (snap.mcResults.boxForecast.home || []).filter(r => !isNhlGoalieObj(r, 'NHL'));
}
simState.mcResults = snap.mcResults || null;
if (v109Prefs && v109Prefs.singleReroll) {
v109Prefs.singleReroll.under_floor = 0;
v109Prefs.singleReroll.sync_sat = 0;
}
simState.lastRosterSig = snap.rosterSig || computeGameRosterSig(simState.activeGame, snapSp);
simState.hasManualEdits = false;
simState.loadingRoster = false;
simState.mounted = true;
restoreLiveFromSnap(snap.liveSnap || null);
saveCurrentSimWorkspace();
return true;
}
function updateHistoryCountBadge() {
const list = loadSimHistoryList();
const spCnt = list.filter(x => x.sport === simState.sport).length;
const btn = document.getElementById('ckSimHistBtn');
if (btn) btn.textContent = `💾 Đã Lưu (${spCnt}/${list.length})`;
}
function renderHistoryDrawer() {
const box = document.getElementById('ckSimHistDrawer');
if (!box) return;
if (!simHistoryOpen) { box.style.display = 'none'; return; }
box.style.display = 'block';
const allList = loadSimHistoryList();
const list = simHistoryShowAllSports ? allList : allList.filter(x => x.sport === simState.sport);
if (!list.length) {
      box.innerHTML = `<div style="padding:9px;border-radius:11px;background:rgba(8, 39, 22, 0.84);border:1px solid rgba(253,224,71,0.42);margin-bottom:9px;font-size:11.3px;color:#fde68a;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <strong>💾 Lịch Sử Box Score Đã Lưu (${simHistoryShowAllSports ? 'Tất cả môn' : simState.sport})</strong>
          <div style="display:flex;gap:4px;">
            <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.toggleHistoryScope()">${simHistoryShowAllSports ? 'Chỉ ' + esc(simState.sport) : 'Xem 3 môn (' + allList.length + ')'}</button>
            <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.toggleHistoryDrawer()">✕</button>
          </div>
        </div>
        Chưa có trận ${esc(simState.sport)} nào được lưu. Mỗi khi chạy Dự Báo 3,000 Sims hoặc Live 60FPS, Box Score sẽ tự động lưu tại đây để không bao giờ bị xóa!
      </div>`;
return;
}
    box.innerHTML = `<div style="padding:9px;border-radius:11px;background:rgba(8, 39, 22, 0.88);border:1.2px solid rgba(254,240,138,0.6);margin-bottom:9px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
        <strong style="font-size:11.5px;color:#fef08a;">💾 LỊCH SỬ BOX SCORE ĐÃ LƯU (${list.length} trận · Tự lưu chống mất)</strong>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('saved', false)">📋 Copy Hết (${list.length})</button>
          <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.toggleHistoryScope()">${simHistoryShowAllSports ? 'Chỉ ' + esc(simState.sport) : '3 môn (' + allList.length + ')'}</button>
          <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.clearSimHistory()">🧹 Xóa hết</button>
          <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.toggleHistoryDrawer()">✕</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;max-height:220px;overflow-y:auto;">
        ${list.map(sn => {
const mc = sn.mcResults || {};
const lv = sn.liveSnap;
const liveTxt = lv ? ` · 🏟️ Live: ${lv.awayScore}-${lv.homeScore}${lv.finished ? ' FINAL' : ''}` : '';
const legsTxt = (sn.props && sn.props.length) ? ` · 🎫 ${sn.props.length} chân` : '';
const isCur = sn.id === makeSimSnapId(simState.activeGame, simState.sport);
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 8px;border-radius:9px;background:${isCur ? 'rgba(251,191,36,0.20)' : 'rgba(13, 60, 34, 0.68)'};border:1px solid ${isCur ? '#fde047' : 'rgba(253,224,71,0.28)'};font-size:11px;">
            <div style="min-width:0;flex:1;">
              <strong style="color:#fff;">[${esc(sn.sport)}] ${esc(sn.game.awayAbbr)} ${mc.avgAway ?? '?'} - ${mc.avgHome ?? '?'} ${esc(sn.game.homeAbbr)}</strong>
              <span style="color:#fde68a;font-size:10px;"> (${esc(sn.gameDate || '')} · ${esc(sn.savedAtStr || '')})</span>
              <div style="color:#fef3c7;font-size:10.3px;">Tổng ${mc.avgTotal ?? '?'}${liveTxt}${legsTxt}</div>
            </div>
            <div style="display:flex;gap:4px;flex:0 0 auto;">
              <button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.openSavedSnapshot('${esc(sn.id)}')">📂 Mở</button>
              <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.copySavedSnapshot('${esc(sn.id)}')">📋</button>
              <button type="button" class="del-btn" style="padding:2px 6px;font-size:10px;" onclick="window.CheckKeoSimulator.deleteSavedSnapshot('${esc(sn.id)}')">✕</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}
function injectStyles() {
if (document.getElementById('ckSimStylesV88')) return;
const style = document.createElement('style');
style.id = 'ckSimStylesV88';
    style.textContent = `
      .sim-shell-v88 { display:flex; flex-direction:column; gap:10px; }
      .sim-head-row { display:flex; align-items:center; justify-content:space-between; gap:7px; flex-wrap:wrap; margin-bottom:8px; }
      .sim-game-select {
        flex:1; min-width:190px; background:#fffdf5; color:#072415;
        border:1.5px solid rgba(254,240,138,0.85); border-radius:11px;
        padding:8px 10px; font-size:12.4px; font-weight:800; font-family:inherit;
      }
      .sim-subtabs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:10px; }
      .sim-ask-shell { display:flex; flex-direction:column; gap:8px; }
      .sim-ask-head {
        display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;
        padding:9px 11px; border-radius:13px;
        background:linear-gradient(135deg, rgba(14, 63, 36, 0.92), rgba(7, 33, 19, 0.95));
        border:1.3px solid rgba(254,240,138,0.62);
      }
      .sim-ask-chips { display:flex; gap:5px; flex-wrap:wrap; }
      .sim-ask-chip {
        padding:5px 9px; border-radius:999px; font-size:10.3px; font-weight:800;
        background:rgba(8, 39, 22, 0.85); color:#fef3c7; border:1px solid rgba(254,240,138,0.44);
        cursor:pointer; transition:all 0.14s;
      }
      .sim-ask-chip:hover { background:rgba(251,191,36,0.26); color:#fff; border-color:#fef08a; }
      .sim-ask-feed {
        display:flex; flex-direction:column; gap:9px;
        max-height:72vh; overflow-y:auto; padding:2px 1px 4px;
      }
      .sim-ask-msg-user {
        align-self:flex-end; max-width:88%; padding:9px 12px; border-radius:14px 14px 4px 14px;
        background:linear-gradient(135deg, rgba(251,191,36,0.28), rgba(217,119,6,0.34));
        border:1.2px solid rgba(254,240,138,0.72); color:#fff; font-size:11.8px; font-weight:700; line-height:1.42;
      }
      .sim-ask-msg-bot {
        align-self:stretch; padding:10px 11px; border-radius:14px 14px 14px 4px;
        background:linear-gradient(165deg, rgba(7, 34, 19, 0.94), rgba(4, 21, 12, 0.97));
        border:1.3px solid rgba(254,240,138,0.52); color:#fffbeb; font-size:11.4px; line-height:1.48;
      }
      .sim-ask-steps { display:flex; flex-direction:column; gap:3.5px; margin-bottom:8px; font-size:10.6px; color:#bbf7d0; }
      .sim-ask-card {
        padding:10px; border-radius:13px; margin:7px 0 9px;
        background:linear-gradient(165deg, rgba(10, 48, 28, 0.92), rgba(5, 24, 14, 0.98));
        border:1.5px solid rgba(254,240,138,0.78);
        box-shadow:0 8px 22px rgba(2,14,8,0.55);
      }
      .sim-ask-leg {
        display:flex; justify-content:space-between; align-items:center; gap:7px;
        padding:7px 8px; border-radius:10px; margin-bottom:5px;
        background:rgba(4, 21, 12, 0.88); border:1px solid rgba(254,240,138,0.18);
        border-left:3.5px solid #4ade80;
      }
      .sim-ask-leg.stretch { border-left-color:#fb923c; }
      .sim-ask-leg.altfloor { border-left-color:#38bdf8; }
      .sim-ask-leg.total { border-left-color:#facc15; background:rgba(24, 54, 34, 0.92); }
      .sim-ask-sgp-group {
        margin:7px 0 8px; padding:7px 7px 3px; border-radius:11px;
        background:rgba(3, 18, 10, 0.72); border:1px solid rgba(254,240,138,0.34);
      }
      .sim-ask-sgp-head {
        display:flex; justify-content:space-between; align-items:center; gap:6px;
        padding:2px 3px 6px; margin-bottom:5px; border-bottom:1px dashed rgba(254,240,138,0.28);
      }
      .sim-ask-edge-tag {
        display:inline-block; padding:1px 6px; border-radius:5px; font-size:9.3px; font-weight:900;
        background:rgba(56,189,248,0.22); color:#bae6fd; border:1px solid rgba(56,189,248,0.55);
      }
      .sim-ask-edge-tag.strong { background:rgba(34,197,94,0.26); color:#bbf7d0; border-color:#4ade80; }
      .sim-ask-edge-tag.warn { background:rgba(251,146,60,0.26); color:#fed7aa; border-color:#fb923c; }
      .sim-ask-composer {
        display:flex; gap:6px; align-items:center; padding:6px; border-radius:14px;
        background:rgba(5, 26, 15, 0.92); border:1.4px solid rgba(254,240,138,0.72);
      }
      .sim-ask-input {
        flex:1; background:#fffdf5; color:#072415; border:none; border-radius:10px;
        padding:9px 11px; font-size:12.2px; font-weight:600; font-family:inherit; outline:none;
      }
      .sim-ask-send {
        padding:9px 13px; border-radius:10px; font-size:12px; font-weight:900;
        background:var(--gold-btn); color:var(--crimson-ink); border:1px solid #fef9c3; white-space:nowrap;
      }
      .sim-slate-grid-v113 {
        display:grid; grid-template-columns:1fr; gap:6px; margin-bottom:9px;
      }
      @media (min-width: 520px) { .sim-slate-grid-v113 { grid-template-columns:1fr 1fr; } }
      .sim-slate-card-v113 {
        padding:8px 9px; border-radius:11px; background:rgba(6, 31, 17, 0.88);
        border:1px solid rgba(254,240,138,0.34); font-size:10.8px; color:#fffbeb;
        display:flex; flex-direction:column; gap:3.5px;
      }
      .sim-subtab {
        padding:8px 4px; border-radius:10px; font-size:10.8px; font-weight:800; white-space:nowrap;
        overflow:hidden; text-overflow:ellipsis;
        background:rgba(12, 54, 31, 0.65); color:#fef3c7; border:1px solid rgba(253,224,71,0.38);
      }
      .sim-lotto-pills { display:flex; gap:5px; flex-wrap:wrap; margin-bottom:9px; }
      .sim-lotto-pill {
        padding:4.5px 9px; border-radius:999px; font-size:10.8px; font-weight:800;
        background:rgba(12, 54, 31, 0.68); color:#fef3c7; border:1px solid rgba(253,224,71,0.36);
      }
      .sim-lotto-pill.active {
        background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3;
      }
      .sim-lotto-card {
        padding:8px 9px; border-radius:11px; background:rgba(10, 46, 26, 0.84);
        border:1px solid rgba(251,191,36,0.58); display:flex; flex-direction:column; gap:4px;
      }
      .sim-lotto-card.tier-hot { border-color:rgba(74,222,128,0.72); background:rgba(36,36,16,0.72); }
      .sim-lotto-odd-input {
        width:64px; background:#fffdf5; color:#072415; border:1px solid rgba(253,224,71,0.78);
        border-radius:7px; padding:2.5px 5px; font-size:11px; font-weight:800; font-family:inherit; text-align:center;
      }
      .sim-subtab.active {
        background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3;
        box-shadow:0 4px 14px rgba(251,191,36,0.42);
      }
      .sim-sync-banner {
        display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
        padding:7px 10px; border-radius:10px; margin-bottom:9px;
        background:rgba(11, 50, 28, 0.72); border:1px solid rgba(253,224,71,0.45);
        font-size:11.2px; color:#fef3c7;
      }
      .sim-hw-chips { display:flex; flex-wrap:wrap; gap:5px; margin-bottom:9px; }
      .sim-hw-chip {
        font-size:10.3px; font-weight:800; padding:3px 8px; border-radius:999px;
        background:rgba(13, 60, 34, 0.78); color:#fef08a; border:1px solid rgba(253,224,71,0.42);
      }
      .sim-hw-chip.hot { background:rgba(22,163,74,0.28); color:#bbf7d0; border-color:#4ade80; }
      .sim-hw-chip.warn { background:rgba(220,38,38,0.34); color:#fecaca; border-color:#f87171; }
      .sim-scoreboard {
        display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px;
        padding:10px 12px; border-radius:14px; margin-bottom:9px;
        background:linear-gradient(180deg, rgba(9, 44, 25, 0.90), rgba(14, 63, 36, 0.84));
        border:1.4px solid rgba(254,240,138,0.62);
      }
      .sim-sb-team { display:flex; align-items:center; gap:8px; }
      .sim-sb-team.home { justify-content:flex-end; text-align:right; }
      .sim-sb-badge {
        width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center;
        font-size:11px; font-weight:900; color:#fff; border:1.5px solid rgba(255,255,255,0.48);
        text-shadow:0 1px 3px rgba(0,0,0,0.65); flex:0 0 auto;
      }
      .sim-sb-score { font-size:24px; font-weight:900; color:#fef08a; line-height:1; }
      .sim-sb-rec { font-size:10.2px; color:#fde68a; margin-top:2px; }
      .sim-sb-center { text-align:center; padding:0 6px; }
      .sim-sb-clock { font-size:13.5px; font-weight:900; color:#ffffff; letter-spacing:0.3px; }
      .sim-sb-sub { font-size:10.2px; color:#fde68a; font-weight:700; margin-top:2px; }
      .sim-canvas-wrap {
        position:relative; width:100%; aspect-ratio:16/9.6; border-radius:14px; overflow:hidden;
        border:1.5px solid rgba(254,240,138,0.65); background:#071f13;
        box-shadow:inset 0 0 24px rgba(0,0,0,0.6), 0 8px 20px rgba(6, 30, 17, 0.45);
      }
      .sim-canvas-wrap canvas { width:100%; height:100%; display:block; }
      .sim-controls {
        display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;
        margin-top:8px; margin-bottom:10px;
      }
      .sim-ctrl-grp { display:flex; gap:5px; flex-wrap:wrap; align-items:center; }
      .sim-btn {
        padding:7px 10px; border-radius:10px; font-size:11.6px; font-weight:800;
        background:rgba(12, 54, 31, 0.74); color:#fffbeb; border:1px solid rgba(253,224,71,0.42);
      }
      .sim-btn.gold { background:var(--gold-btn); color:var(--crimson-ink); border-color:#fef9c3; }
      .sim-btn.active { background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3; }
      .sim-mini-pick-btn {
        padding:3px 7px; border-radius:7px; font-size:10.4px; font-weight:900;
        background:var(--gold-grad); color:var(--crimson-ink); border:1px solid #fef9c3;
      }
      .sim-step-btn {
        padding:2px 6px; border-radius:6px; font-size:10.5px; font-weight:900;
        background:rgba(255,255,255,0.16); color:#fef08a; border:1px solid rgba(253,224,71,0.45);
      }
      .sim-grid-2 { display:grid; grid-template-columns:1fr; gap:10px; }
      @media (min-width: 560px) { .sim-grid-2 { grid-template-columns:1.15fr 0.85fr; } }
      .sim-panel-title {
        font-size:11px; font-weight:900; color:#fef08a; text-transform:uppercase;
        letter-spacing:0.45px; margin:0 0 6px; display:flex; justify-content:space-between; align-items:center; gap:6px;
      }
      .sim-pbp-list {
        max-height:175px; overflow-y:auto; display:flex; flex-direction:column; gap:4px;
        padding:6px; border-radius:11px; background:rgba(8, 39, 22, 0.72); border:1px solid rgba(253,224,71,0.28);
      }
      .sim-pbp-row {
        font-size:11.3px; line-height:1.35; padding:4px 6px; border-radius:7px;
        background:rgba(13, 60, 34, 0.52); color:#fffbeb; border-left:2.5px solid #fde047;
      }
      .sim-pbp-row.hot { border-left-color:#4ade80; background:rgba(22,101,52,0.34); }
      .sim-pbp-row.warn { border-left-color:#f87171; background:rgba(153,27,27,0.42); }
      .sim-prop-list { display:flex; flex-direction:column; gap:6px; }
      .sim-prop-card {
        padding:8px 10px; border-radius:11px; background:rgba(10, 46, 26, 0.80);
        border:1px solid rgba(253,224,71,0.36); font-size:11.6px;
      }
      .sim-prop-top { display:flex; justify-content:space-between; align-items:center; gap:6px; font-weight:800; color:#fff; flex-wrap:wrap; }
      .sim-bar-bg { height:6px; border-radius:999px; background:rgba(255,255,255,0.12); overflow:hidden; margin-top:5px; }
      .sim-bar-fill { height:100%; border-radius:999px; transition:width 0.2s ease; }
      .sim-box-wrap { overflow-x:auto; -webkit-overflow-scrolling:touch; border-radius:11px; border:1px solid rgba(253,224,71,0.38); background:rgba(8, 37, 21, 0.84); margin-bottom:10px; }
      .sim-table { width:100%; border-collapse:collapse; font-size:11.3px; min-width:440px; }
      .sim-table th { background:#0d3c23; color:#fef08a; padding:6.5px 6px; text-align:left; font-size:10px; text-transform:uppercase; white-space:nowrap; }
      .sim-table td { padding:6px 6px; border-bottom:1px solid rgba(253,224,71,0.16); color:#fffbeb; white-space:nowrap; vertical-align:middle; }
      .sim-table td.sim-stat-tap { cursor:pointer; transition:background 0.12s; }
      .sim-table td.sim-stat-tap:hover { background:rgba(251,191,36,0.22); }
      .sim-p-sub { display:block; font-size:9.5px; color:#fde68a; font-weight:600; }
      .sim-badge-mini { display:inline-block; padding:1px 5px; border-radius:5px; font-size:9px; font-weight:900; margin-left:3px; background:rgba(34,197,94,0.28); color:#bbf7d0; border:1px solid #4ade80; }
      .sim-badge-mini.warn { background:rgba(245,158,11,0.28); color:#fef08a; border-color:#fde047; }
      .sim-kpi-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:9px; }
      .sim-kpi {
        padding:8px 6px; border-radius:12px; text-align:center;
        background:rgba(11, 50, 28, 0.82); border:1.2px solid rgba(253,224,71,0.48);
      }
      .sim-kpi strong { display:block; font-size:14.5px; color:#fef08a; line-height:1.15; }
      .sim-kpi span { display:block; font-size:9.8px; color:#fef3c7; font-weight:700; margin-top:2px; }
      .sim-hist { display:flex; align-items:flex-end; gap:2px; height:22px; margin-top:4px; }
      .sim-hist-bar { flex:1; border-radius:2px 2px 0 0; min-height:2px; }
      .sim-auto-grid { display:grid; grid-template-columns:1fr; gap:6px; margin-bottom:11px; }
      @media (min-width: 520px) { .sim-auto-grid { grid-template-columns:1fr 1fr; } }
      .sim-auto-card {
        padding:8px 9px; border-radius:11px; background:rgba(10, 46, 26, 0.82);
        border:1px solid rgba(74,222,128,0.52); display:flex; flex-direction:column; gap:4px;
      }
      .sim-roster-grid { display:grid; grid-template-columns:1fr; gap:8px; }
      @media (min-width: 540px) { .sim-roster-grid { grid-template-columns:1fr 1fr; } }
      .sim-roster-row {
        display:flex; align-items:center; justify-content:space-between; gap:6px;
        padding:6px 8px; border-radius:9px; background:rgba(10, 46, 26, 0.74);
        border:1px solid rgba(253,224,71,0.28); font-size:11.4px; margin-bottom:5px;
      }
      .sim-status-pill {
        padding:2.5px 7px; border-radius:999px; font-size:10px; font-weight:900; cursor:pointer;
        border:1px solid transparent;
      }
      .sim-st-ACTIVE { background:rgba(34,197,94,0.28); color:#bbf7d0; border-color:#4ade80; }
      .sim-st-GTD { background:rgba(250,204,21,0.28); color:#fef08a; border-color:#fde047; }
      .sim-st-OUT { background:rgba(239,68,68,0.34); color:#fecaca; border-color:#f87171; }
      .sim-slider-row {
        display:grid; grid-template-columns:125px 1fr 48px; align-items:center; gap:8px;
        margin-bottom:7px; font-size:11.5px; color:#fef3c7;
      }
      .sim-slider-row input[type="range"] { width:100%; accent-color:#fbbf24; }
      .sim-add-prop-row {
        display:grid; grid-template-columns:1.25fr 0.75fr 0.65fr 0.75fr auto; gap:5px; margin-top:7px;
      }
      @media (max-width: 500px) { .sim-add-prop-row { grid-template-columns:1fr 1fr; } }
      .sim-input {
        background:#fffdf5; color:#072415; border:1px solid rgba(253,224,71,0.72);
        border-radius:8px; padding:6px 8px; font-size:11.8px; font-family:inherit; width:100%;
      }
      .sim-btn-open-inline {
        width:100%; margin-bottom:9px; padding:10px 12px; border-radius:12px;
        background:linear-gradient(135deg, #b45309, #f59e0b, #fef08a);
        color:#052414; border:1.4px solid #fef9c3; font-size:12.6px; font-weight:900;
        box-shadow:0 5px 16px rgba(251,191,36,0.35);
      }
      .sim-slate-mini-btn {
        margin-top:6px; padding:5.5px 10px; border-radius:9px; font-size:11.2px; font-weight:900;
        background:var(--gold-grad); color:var(--crimson-ink); border:1px solid #fef9c3;
      }
      .sim-ladder-row { display:flex; gap:4px; flex-wrap:wrap; margin-top:4px; width:100%; }
      .sim-rung-btn {
        flex:1; min-width:86px; padding:3.5px 5px; border-radius:7px; font-size:9.8px; font-weight:800;
        background:rgba(12, 54, 31, 0.72); color:#fef3c7; border:1px solid rgba(253,224,71,0.34);
        text-align:center; cursor:pointer; transition:all 0.12s;
      }
      .sim-rung-btn.active {
        background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3;
        box-shadow:0 2px 8px rgba(251,191,36,0.35);
      }
      .sim-book-pill {
        padding:3px 7px; border-radius:999px; font-size:9.8px; font-weight:900; cursor:pointer;
        background:rgba(12, 54, 31, 0.68); color:#fde68a; border:1px solid rgba(253,224,71,0.34);
      }
      .sim-book-pill.active { background:rgba(34,197,94,0.30); color:#bbf7d0; border-color:#4ade80; }
      .sim-ev-badge {
        display:inline-block; padding:1px 5px; border-radius:5px; font-size:9.5px; font-weight:900;
        background:rgba(34,197,94,0.32); color:#bbf7d0; border:1px solid #4ade80;
      }
      .sim-ev-badge.neg { background:rgba(239,68,68,0.28); color:#fecaca; border-color:#f87171; }
      .sim-ap-card {
        position:relative; padding:12px 11px; border-radius:16px; margin-bottom:11px;
        background:linear-gradient(165deg, rgba(6, 32, 18, 0.94) 0%, rgba(3, 20, 11, 0.96) 100%);
        border:1.4px solid rgba(254,240,138,0.58);
        box-shadow:0 10px 26px rgba(2,14,8,0.58), inset 0 1px 0 rgba(254,249,195,0.28);
      }
      .sim-ap-card.v11-m1 {
        border-color:rgba(56,189,248,0.75);
        background:linear-gradient(165deg, rgba(10, 50, 56, 0.86) 0%, rgba(6, 28, 17, 0.96) 55%, rgba(4, 20, 12, 0.98) 100%);
      }
      .sim-ap-card.v11-m2 {
        border-color:rgba(251,146,60,0.82);
        background:linear-gradient(165deg, rgba(58, 44, 10, 0.84) 0%, rgba(7, 30, 18, 0.96) 55%, rgba(4, 20, 12, 0.98) 100%);
      }
      .sim-ap-card.ap-core { border-color:rgba(74,222,128,0.78); background:linear-gradient(180deg, rgba(20,83,45,0.36), rgba(5, 25, 14, 0.95)); }
      .sim-ap-card.ap-mid { border-color:rgba(192,132,252,0.82); background:linear-gradient(180deg, rgba(88,28,135,0.38), rgba(5, 25, 14, 0.95)); }
      .sim-ap-card.ap-bomb { border-color:rgba(249,115,22,0.88); background:linear-gradient(180deg, rgba(154,52,18,0.42), rgba(5, 25, 14, 0.96)); }
      .sim-odds-strip {
        display:inline-flex; align-items:center; gap:5px; flex-wrap:wrap;
      }
      .sim-odd-pill {
        display:inline-flex; align-items:center; gap:3px; padding:2.5px 8px; border-radius:999px;
        font-size:10.8px; font-weight:900; letter-spacing:0.2px;
        background:rgba(254,240,138,0.16); color:#fef08a; border:1px solid rgba(254,240,138,0.55);
      }
      .sim-odd-pill.book-est {
        background:linear-gradient(135deg, #fde047 0%, #f59e0b 100%);
        color:#052414; border-color:#fef9c3; box-shadow:0 2px 10px rgba(251,191,36,0.38);
      }
      .sim-ap-leg {
        display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;
        padding:7px 9px; border-radius:10px;
        background:linear-gradient(90deg, rgba(7, 33, 19, 0.90), rgba(4, 23, 13, 0.86));
        border:1px solid rgba(254,240,138,0.14);
        border-left:3.5px solid #4ade80; font-size:11.2px; color:#fffbeb;
        box-shadow:0 2px 6px rgba(0,0,0,0.22);
      }
      .sim-ap-leg.leg-arrow {
        background:linear-gradient(90deg, rgba(120,42,10,0.48), rgba(5, 25, 14, 0.92));
        border-color:rgba(251,146,60,0.42);
      }
      .sim-ap-prog-bg { width:100%; height:7px; border-radius:999px; background:rgba(255,255,255,0.12); overflow:hidden; margin-top:6px; }
      .sim-ap-prog-fill { height:100%; border-radius:999px; background:linear-gradient(90deg,#fbbf24,#4ade80); transition:width 0.22s ease; }
      details.sim-fold-v94 {
        margin-bottom:9px; border-radius:12px; background:rgba(9, 41, 23, 0.82);
        border:1.2px solid rgba(253,224,71,0.42); overflow:hidden;
      }
      details.sim-fold-v94 > summary {
        list-style:none; cursor:pointer; padding:8.5px 10px; font-size:11.2px; font-weight:800;
        color:#fef08a; display:flex; justify-content:space-between; align-items:center; gap:6px;
      }
      details.sim-fold-v94 > summary::-webkit-details-marker { display:none; }
      details.sim-fold-v94[open] > summary { border-bottom:1px solid rgba(253,224,71,0.22); }
      .sim-fold-body-v94 { padding:8px 9px 9px; }
      .sim-backtest-bar {
        display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;
        padding:6px 8px; border-radius:9px; margin-bottom:8px; cursor:pointer;
        background:rgba(6, 31, 17, 0.75); border:1px dashed rgba(253,224,71,0.45); font-size:10.7px; color:#fef3c7;
      }
      .sim-backtest-bar.on {
        background:rgba(217,119,6,0.28); border:1.2px solid #fbbf24; color:#fef08a;
      }
      .sim-grade-pill {
        display:inline-block; padding:1.5px 6px; border-radius:6px; font-size:9.8px; font-weight:900; margin-left:4px;
      }
      .sim-grade-win { background:rgba(34,197,94,0.32); color:#bbf7d0; border:1px solid #4ade80; }
      .sim-grade-loss { background:rgba(239,68,68,0.34); color:#fecaca; border:1px solid #f87171; }
      .sim-grade-live { background:rgba(250,204,21,0.28); color:#fef08a; border:1px solid #fde047; }
      .sim-grade-void { background:rgba(148,163,184,0.28); color:#e2e8f0; border:1px solid #94a3b8; }
      .sim-b-panel {
        padding:10px; border-radius:13px; margin-bottom:10px;
        background:rgba(8, 40, 23, 0.86); border:1.3px solid rgba(254,240,138,0.52);
      }
      .sim-b-filters {
        display:grid; grid-template-columns:repeat(2,1fr); gap:6px; margin-bottom:8px;
      }
      @media (min-width: 560px) { .sim-b-filters { grid-template-columns:repeat(4,1fr); } }
      .sim-b-select {
        background:#fffdf5; color:#072415; border:1px solid rgba(253,224,71,0.68);
        border-radius:8px; padding:5.5px 7px; font-size:11px; font-weight:700; font-family:inherit; width:100%;
      }
      .sim-b-textarea {
        width:100%; min-height:112px; border-radius:10px; padding:8px 9px;
        background:#fffdf5; color:#072415; border:1.3px solid rgba(253,224,71,0.72);
        font-size:11.5px; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; line-height:1.45; resize:vertical;
      }
      .sim-b-chip {
        display:inline-flex; align-items:center; gap:3px; padding:2px 6px; border-radius:6px;
        font-size:9.6px; font-weight:900; white-space:nowrap;
      }
      .sim-b-chip.soft { background:rgba(34,197,94,0.28); color:#bbf7d0; border:1px solid #4ade80; }
      .sim-b-chip.mid { background:rgba(250,204,21,0.24); color:#fef08a; border:1px solid #fde047; }
      .sim-b-chip.tough { background:rgba(239,68,68,0.30); color:#fecaca; border:1px solid #f87171; }
      .sim-b-row-card {
        display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;
        padding:7px 8px; border-radius:10px; background:rgba(6, 31, 17, 0.84);
        border:1px solid rgba(253,224,71,0.24); border-left:3px solid #fbbf24;
        margin-bottom:5px; font-size:11px; color:#fffbeb;
      }
      .sim-b-row-card.ev-pos { border-left-color:#4ade80; }
      .sim-b-row-card.ev-neg { border-left-color:#f87171; opacity:0.86; }
      .sim-b-row-card.ev-trash { border-left-color:#94a3b8; opacity:0.72; }
    `;
document.head.appendChild(style);
}
function profileToSimPlayer(sport, rawName, pos, prof, extra = {}) {
const a = (prof && prof.avgs) || {};
const allLogs = (prof && Array.isArray(prof.logs)) ? prof.logs : [];
const hasRealLogs = (sport === 'NFL') ? (allLogs.length >= 1 || (a.passYds || 0) > 0 || (a.rushYds || 0) > 0 || (a.recYds || 0) > 0 || (a.tackles || 0) > 0) : (allLogs.length >= 1 || (a.mpg > 0 && (a.ppg > 0 || a.sog > 0)));
if (sport === 'NBA') {
const isHeavyReg = !!extra.starter || (a.mpg || extra.min || 0) >= 24.0;
const minCleanFloor = isHeavyReg ? 14 : 3;
const cleanLogs = allLogs.filter(g => (g.min || 0) >= minCleanFloor);
const useLogs = cleanLogs.length >= 3 ? cleanLogs : allLogs;
const mpg = blendRecentSeason(useLogs, g => g.min, a.mpg || extra.min || (extra.starter ? 28.5 : 8.5));
const ppg = blendRecentSeason(useLogs, g => g.pts, a.ppg || extra.pts || (extra.starter ? 13.5 : 3.4));
const rpg = blendRecentSeason(useLogs, g => g.reb, a.rpg || extra.reb || (/^(C|PF)$/i.test(pos) ? (extra.starter ? 6.8 : 2.6) : (extra.starter ? 3.8 : 1.5)));
const apg = blendRecentSeason(useLogs, g => g.ast, a.apg || extra.ast || (/^(PG|G)$/i.test(pos) ? (extra.starter ? 4.8 : 1.1) : (extra.starter ? 2.1 : 0.7)), true);
const defaultTpm = /^(C|PF)$/i.test(pos || '') ? 0.0 : (/^F$/i.test(pos || '') ? 0.45 : 0.75);
const validTpaLogs = useLogs.filter(g => typeof g.tpa === 'number' && !Number.isNaN(g.tpa));
const rawLogTpaAvg = validTpaLogs.length >= 2 ? (validTpaLogs.reduce((s, g) => s + (g.tpa || 0), 0) / validTpaLogs.length) : null;
const rawLogTpmAvg = validTpaLogs.length >= 2 ? (validTpaLogs.reduce((s, g) => s + (g.tpm || 0), 0) / validTpaLogs.length) : null;
let tpm = blendRecentSeason(useLogs, g => g.tpm, extra.tpm !== undefined ? extra.tpm : defaultTpm);
let tpa = blendRecentSeason(useLogs, g => g.tpa, +(tpm * 2.75).toFixed(1));
if (rawLogTpaAvg !== null && rawLogTpaAvg < 0.35) {
tpm = 0;
tpa = +rawLogTpaAvg.toFixed(1);
} else if (rawLogTpmAvg !== null && rawLogTpmAvg < 0.08 && tpa < 0.35) {
tpm = 0;
}
const fga = blendRecentSeason(useLogs, g => g.fga, a.fga || +(ppg * 0.78).toFixed(1));
const fta = blendRecentSeason(useLogs, g => g.fta, +(ppg * 0.24).toFixed(1));
const blk = blendRecentSeason(useLogs, g => g.blk, a.bpg || extra.blk || (/^(C|PF)$/i.test(pos) ? 0.9 : 0.35));
const stl = blendRecentSeason(useLogs, g => g.stl, a.spg || extra.stl || (/^(PG|SG|G)$/i.test(pos) ? 1.0 : 0.65));
const pf = blendRecentSeason(useLogs, g => g.pf, a.pf || 2.3);
const ptsSd = calcStd(useLogs.slice(0, 12).map(g => g.pts), Math.max(3.2, Math.sqrt(Math.max(4, ppg)) * 1.45));
const rebSd = calcStd(useLogs.slice(0, 12).map(g => g.reb), Math.max(1.6, Math.sqrt(Math.max(2, rpg)) * 1.15));
const astSd = calcStd(useLogs.slice(0, 12).map(g => g.ast), Math.max(1.4, Math.sqrt(Math.max(1.5, apg)) * 1.15));
const validPtsLogs = useLogs.map(g => g.pts).filter(v => typeof v === 'number' && !Number.isNaN(v));
const seasonPtsVal = validPtsLogs.length >= 4 ? +(validPtsLogs.reduce((s, v) => s + v, 0) / validPtsLogs.length).toFixed(1) : +ppg.toFixed(1);
const l5PtsSlice = validPtsLogs.slice(0, 5);
const l5PtsVal = l5PtsSlice.length >= 3 ? +(l5PtsSlice.reduce((s, v) => s + v, 0) / l5PtsSlice.length).toFixed(1) : seasonPtsVal;
const validPraLogs = useLogs.map(g => (g.pts || 0) + (g.reb || 0) + (g.ast || 0)).filter(v => typeof v === 'number' && !Number.isNaN(v));
const seasonPraVal = validPraLogs.length >= 4 ? +(validPraLogs.reduce((s, v) => s + v, 0) / validPraLogs.length).toFixed(1) : +(ppg + rpg + apg).toFixed(1);
const l5PraSlice = validPraLogs.slice(0, 5);
const l5PraVal = l5PraSlice.length >= 3 ? +(l5PraSlice.reduce((s, v) => s + v, 0) / l5PraSlice.length).toFixed(1) : seasonPraVal;
const l3PtsSlice = validPtsLogs.slice(0, 3);
const l3PtsVal = l3PtsSlice.length === 3 ? +(l3PtsSlice.reduce((s, v) => s + v, 0) / 3).toFixed(1) : l5PtsVal;
const l3PraSlice = validPraLogs.slice(0, 3);
const l3PraVal = l3PraSlice.length === 3 ? +(l3PraSlice.reduce((s, v) => s + v, 0) / 3).toFixed(1) : l5PraVal;
const usageLogsV90 = useLogs.filter(g => (g.min || 0) >= 16).slice(0, 15);
const uPoolV90 = usageLogsV90.length >= 6 ? usageLogsV90 : useLogs.slice(0, 15);
const calcU90 = (g) => (g.fga || 0) + (0.44 * (g.fta || 0)) + (0.50 * (g.ast || 0));
let usageDropPctV90 = 0;
if (uPoolV90.length >= 6) {
const uSeason = uPoolV90.reduce((s, g) => s + calcU90(g), 0) / uPoolV90.length;
const uL3 = uPoolV90.slice(0, 3).reduce((s, g) => s + calcU90(g), 0) / 3;
if (uSeason > 4.0 && uL3 < uSeason) {
usageDropPctV90 = +((uSeason - uL3) / uSeason).toFixed(3);
}
}
const h2hByOppV90 = {};
allLogs.forEach(g => {
const oppCode = canonTeam('NBA', g.opp || '');
if (!oppCode || (g.min || 0) <= 0) return;
if (!h2hByOppV90[oppCode]) h2hByOppV90[oppCode] = [];
h2hByOppV90[oppCode].push(g);
});
const h2hSummaryByOppV90 = {};
Object.entries(h2hByOppV90).forEach(([oppC, arr]) => {
const nH = arr.length;
const avgFn = (fn) => +(arr.reduce((s, x) => s + fn(x), 0) / nH).toFixed(1);
h2hSummaryByOppV90[oppC] = {
n: nH,
PTS: avgFn(x => x.pts || 0),
REB: avgFn(x => x.reb || 0),
AST: avgFn(x => x.ast || 0),
'3PM': avgFn(x => x.tpm || 0),
PRA: avgFn(x => (x.pts || 0) + (x.reb || 0) + (x.ast || 0)),
PR: avgFn(x => (x.pts || 0) + (x.reb || 0)),
PA: avgFn(x => (x.pts || 0) + (x.ast || 0)),
RA: avgFn(x => (x.reb || 0) + (x.ast || 0))
};
});
const posUpV90 = String((prof && prof.pos) || pos || 'F').toUpperCase();
const astPer36V90 = (apg / Math.max(10, mpg || 18)) * 36;
const isPrimaryHandlerV90 = (apg >= 5.8) || (astPer36V90 >= 6.4 && mpg >= 24.0 && apg >= 4.5);
const posBucketV90 = (/^(C|PF)$/i.test(posUpV90) || rpg >= 8.0) ? 'BIG' : ((/^(PG|SG|G)$/i.test(posUpV90) || apg >= 4.8) ? 'GUARD' : 'WING');
// v11.3.10: Minute-Floor L5, Minute-Std L5 & 3P% quality filter
const l5MinsRawV1137 = allLogs.slice(0, 5).map(g => Number(g.min || 0)).filter(v => v > 0);
const minFloorL5V1137 = l5MinsRawV1137.length >= 3 ? +Math.min(...l5MinsRawV1137).toFixed(1) : +mpg.toFixed(1);
const minStdL5V1137 = l5MinsRawV1137.length >= 3 ? +calcStd(l5MinsRawV1137, 2.5).toFixed(2) : 2.5;
const threePctV1137 = tpa >= 1.5 ? +clamp(tpm / tpa, 0.15, 0.60).toFixed(3) : 0;
return {
minFloorL5: minFloorL5V1137,
minStdL5: minStdL5V1137,
threePct: threePctV1137,
seasonPts: seasonPtsVal,
l5Pts: l5PtsVal,
l3Pts: l3PtsVal,
seasonPra: seasonPraVal,
l5Pra: l5PraVal,
l3Pra: l3PraVal,
usageDropPct: usageDropPctV90,
h2hByOpp: h2hSummaryByOppV90,
isPrimaryHandler: isPrimaryHandlerV90,
posBucket: posBucketV90,
shotHabit: (() => {
const threeShare = fga >= 5 ? (tpa / fga) : 0;
const ftShare = fga >= 8 ? (fta / fga) : 0;
if (fga >= 6 && threeShare >= 0.50 && fta < 3.2) return 'THREE_POINT_MICROWAVE';
if (fta >= 5.5 || (fga >= 10 && ftShare >= 0.36)) return 'FT_PAINT_DRIVER';
if (posBucketV90 === 'GUARD' && rpg >= 5.5) return 'GLASS_GUARD';
return 'BALANCED';
})(),
name: (prof && prof.name) || rawName,
pos: String((prof && prof.pos) || pos || 'F').toUpperCase(),
starter: !!extra.starter,
hasRealStats: hasRealLogs,
baseMin: +mpg.toFixed(1), min: +mpg.toFixed(1),
basePts: +ppg.toFixed(1), pts: +ppg.toFixed(1),
baseReb: +rpg.toFixed(1), reb: +rpg.toFixed(1),
baseAst: +apg.toFixed(1), ast: +apg.toFixed(1),
baseTpm: +tpm.toFixed(2), tpm: +tpm.toFixed(2),
baseTpa: +tpa.toFixed(1), tpa: +tpa.toFixed(1),
baseFga: +fga.toFixed(1), fga: +fga.toFixed(1),
baseFta: +fta.toFixed(1), fta: +fta.toFixed(1),
baseBlk: +blk.toFixed(2), blk: +blk.toFixed(2),
baseStl: +stl.toFixed(2), stl: +stl.toFixed(2),
ptsSd: +ptsSd.toFixed(2), rebSd: +rebSd.toFixed(2), astSd: +astSd.toFixed(2),
pfRate: +pf.toFixed(1),
status: extra.status || 'ACTIVE',
initialStatus: extra.status || 'ACTIVE',
outWeight: extra.outWeight !== undefined ? extra.outWeight : (extra.status === 'OUT' ? 0.25 : 1.0),
tags: [],
isSynthetic: false
};
}
if (sport === 'NHL') {
const toi = blendRecentSeason(allLogs, g => g.min, a.mpg || extra.min || 17.5);
const sog = blendRecentSeason(allLogs, g => g.sog, a.sog || extra.sog || 2.2);
const gAvg = blendRecentSeason(allLogs, g => g.goals, a.goals !== undefined ? a.goals : 0.28);
const aAvg = blendRecentSeason(allLogs, g => g.ast, a.apg || 0.36);
const ptsAvg = a.ppg || +(gAvg + aAvg).toFixed(2);
const posUp = String((prof && prof.pos) || pos || 'F').toUpperCase();
const isDef = posUp === 'D';
let lineLbl = '';
if (isDef) {
lineLbl = (extra.line && /^D[1-3]$/.test(extra.line)) ? extra.line : (toi >= 20.5 ? 'D1' : (toi >= 17.0 ? 'D2' : 'D3'));
} else {
lineLbl = (extra.line && /^L[1-4]$/.test(extra.line)) ? extra.line : (toi >= 18.0 ? 'L1' : (toi >= 15.0 ? 'L2' : 'L3'));
}
return {
name: (prof && prof.name) || rawName,
pos: posUp,
line: lineLbl,
pp1: !!extra.pp1,
starter: isDef ? !!(extra.pp1 || lineLbl === 'D1' || toi >= 20.5) : !!(extra.starter || lineLbl === 'L1' || lineLbl === 'L2' || toi >= 15.5),
hasRealStats: hasRealLogs || (a.sog > 0),
baseMin: +toi.toFixed(1), min: +toi.toFixed(1),
baseSog: +sog.toFixed(2), sog: +sog.toFixed(2),
baseGoals: +gAvg.toFixed(2), goals: +gAvg.toFixed(2),
baseAst: +aAvg.toFixed(2), ast: +aAvg.toFixed(2),
basePts: +ptsAvg.toFixed(2), pts: +ptsAvg.toFixed(2),
status: extra.status || 'ACTIVE',
initialStatus: extra.status || 'ACTIVE',
outWeight: extra.outWeight !== undefined ? extra.outWeight : (extra.status === 'OUT' ? 0.25 : 1.0),
tags: [],
isSynthetic: false
};
}
const pUp = normNflPos((prof && prof.pos) || pos || 'WR') || 'WR';
const isSt = extra.starter === true;
const qbLogs = pUp === 'QB' ? allLogs.filter(g => (g.passAtt || 0) >= 8 || (g.passYds || 0) >= 50) : allLogs;
const uLogs = qbLogs.length >= 1 ? qbLogs : allLogs;
const fbPassYds = a.passYds || ((pUp === 'QB' && isSt) ? 215 : 0);
const fbPassTd = (pUp === 'QB' && isSt) ? 1.4 : 0;
const fbPassAtt = (pUp === 'QB' && isSt) ? 31 : 0;
const fbPassComp = (pUp === 'QB' && isSt) ? 20 : 0;
const fbRushAtt = (pUp === 'RB' && isSt) ? 13 : ((pUp === 'QB' && isSt) ? 3.5 : 0);
const fbRushYds = a.rushYds || ((pUp === 'RB' && isSt) ? 56 : ((pUp === 'QB' && isSt) ? 15 : 0));
const fbRec = ((pUp === 'WR' || pUp === 'TE') && isSt) ? 3.8 : ((pUp === 'RB' && isSt) ? 2.1 : 0);
const fbRecYds = a.recYds || (((pUp === 'WR' || pUp === 'TE') && isSt) ? 46 : ((pUp === 'RB' && isSt) ? 16 : 0));
const fbTd = (['RB', 'WR', 'TE'].includes(pUp) && isSt) ? 0.36 : ((pUp === 'QB' && isSt) ? 0.12 : 0);
const fbTackles = a.tackles || ((isNflDefTacklerPos(pUp) && isSt) ? 6.5 : 0);
const passYds = blendRecentSeason(uLogs, g => g.passYds, fbPassYds);
const passTd = blendRecentSeason(uLogs, g => g.passTd, fbPassTd);
const passInt = blendRecentSeason(uLogs, g => g.passInt, (pUp === 'QB' && isSt) ? 0.7 : 0);
const passAtt = blendRecentSeason(uLogs, g => g.passAtt, fbPassAtt);
const passComp = blendRecentSeason(uLogs, g => g.passComp, fbPassComp);
const rushAtt = blendRecentSeason(uLogs, g => g.rushAtt, fbRushAtt);
const rushYds = blendRecentSeason(uLogs, g => g.rushYds, fbRushYds);
const rec = blendRecentSeason(uLogs, g => g.rec, fbRec);
const recYds = blendRecentSeason(uLogs, g => g.recYds, fbRecYds);
const td = blendRecentSeason(uLogs, g => g.anytimeTd, fbTd);
const tackles = blendRecentSeason(uLogs, g => g.tackles, fbTackles);
const nflYpr = rec >= 1.0 ? +(recYds / rec).toFixed(1) : 11.0;
const nflCompPct = (pUp === 'QB' && passAtt >= 10) ? +clamp(passComp / passAtt, 0.50, 0.78).toFixed(3) : 0.65;
let nflHabit = 'BALANCED';
if (pUp === 'WR' || pUp === 'TE') {
if (pUp === 'TE' && rec < 1.8 && recYds < 18) nflHabit = 'BLOCKING_TE_TRAP';
else if (nflYpr >= 14.5 && rec >= 1.5) nflHabit = 'DEEP_THREAT';
else if (nflYpr <= 11.2 && rec >= 3.2) nflHabit = 'SLOT_POSSESSION';
else if (td >= 0.48 || (rec >= 1.5 && (td / rec) >= 0.14)) nflHabit = 'REDZONE_TARGET';
} else if (pUp === 'RB') {
if (rushAtt >= 15.0 && rec >= 2.0) nflHabit = 'BELLCOW_RB';
else if (rec >= 2.8 || (recYds >= 22 && rushAtt <= 14)) nflHabit = 'PASS_CATCHING_RB';
else if ((td >= 0.45 && rec < 2.0) || (rushAtt >= 12 && rec < 1.5)) nflHabit = 'POWER_GOAL_LINE_RB';
} else if (pUp === 'QB') {
if (rushAtt >= 5.0 || rushYds >= 28.0) nflHabit = 'DUAL_THREAT_QB';
else if (passAtt >= 24 && nflCompPct >= 0.665 && (passYds / Math.max(1, passAtt)) <= 6.95) nflHabit = 'CHECKDOWN_QB';
else if (passAtt >= 25 && (passYds / Math.max(1, passAtt)) >= 7.85) nflHabit = 'DEEP_GUN_QB';
else if (passAtt > 0 && passAtt < 25) nflHabit = 'LOW_VOL_QB';
}
return {
name: (prof && prof.name) || rawName,
pos: pUp,
nflHabit,
ypr: nflYpr,
compPct: nflCompPct,
starter: isSt,
hasRealStats: hasRealLogs,
baseMin: 1, min: 1,
basePassYds: +passYds.toFixed(1), passYds: +passYds.toFixed(1),
basePassTd: +passTd.toFixed(2), passTd: +passTd.toFixed(2),
basePassInt: +passInt.toFixed(2), passInt: +passInt.toFixed(2),
basePassAtt: +passAtt.toFixed(1), passAtt: +passAtt.toFixed(1),
basePassComp: +passComp.toFixed(1), passComp: +passComp.toFixed(1),
baseRushAtt: +rushAtt.toFixed(1), rushAtt: +rushAtt.toFixed(1),
baseRushYds: +rushYds.toFixed(1), rushYds: +rushYds.toFixed(1),
baseRec: +rec.toFixed(1), rec: +rec.toFixed(1),
baseRecYds: +recYds.toFixed(1), recYds: +recYds.toFixed(1),
baseTd: +td.toFixed(2), td: +td.toFixed(2),
baseTackles: +tackles.toFixed(1), tackles: +tackles.toFixed(1),
status: extra.status || 'ACTIVE',
outWeight: extra.outWeight !== undefined ? extra.outWeight : (extra.status === 'OUT' ? 0.25 : 1.0),
tags: [],
isSynthetic: false
};
}
function buildFallbackRotation(sport, teamAbbr, targetTeamPts, knownPlayers = [], outNamesSet = new Set(), gtdNamesSet = new Set()) {
const usedNorm = new Set();
const list = [];
const pushP = (p) => {
const k = normStr(p.name);
if (!k || usedNorm.has(k)) return;
usedNorm.add(k);
const isOut = outNamesSet.has(k) || p.status === 'OUT';
const isGtd = !isOut && (gtdNamesSet.has(k) || p.status === 'GTD');
list.push({ ...p, status: isOut ? 'OUT' : (isGtd ? 'GTD' : 'ACTIVE') });
};
knownPlayers.forEach(pushP);
if (sport === 'NBA') {
const templates = [
{ pos: 'PG', min: 33, pts: 19.5, reb: 4.4, ast: 6.8, tpm: 2.2, tpa: 6.0, fga: 15.2, fta: 4.5, pf: 2.1, starter: true },
{ pos: 'SG', min: 31, pts: 17.0, reb: 4.0, ast: 3.5, tpm: 2.4, tpa: 6.4, fga: 13.4, fta: 3.2, pf: 2.2, starter: true },
{ pos: 'SF', min: 30, pts: 15.2, reb: 5.5, ast: 2.9, tpm: 1.8, tpa: 4.8, fga: 11.8, fta: 3.0, pf: 2.3, starter: true },
{ pos: 'PF', min: 29, pts: 14.2, reb: 7.2, ast: 2.4, tpm: 1.3, tpa: 3.7, fga: 10.8, fta: 3.1, pf: 2.6, starter: true },
{ pos: 'C',  min: 28, pts: 13.0, reb: 9.8, ast: 2.1, tpm: 0.4, tpa: 1.2, fga: 9.2,  fta: 3.4, pf: 3.0, starter: true },
{ pos: 'G',  min: 22, pts: 10.6, reb: 2.8, ast: 3.1, tpm: 1.5, tpa: 4.2, fga: 8.6,  fta: 2.0, pf: 1.8, starter: false },
{ pos: 'F',  min: 20, pts: 8.6,  reb: 4.5, ast: 1.5, tpm: 1.1, tpa: 3.1, fga: 7.0,  fta: 1.6, pf: 2.0, starter: false },
{ pos: 'C',  min: 16, pts: 6.8,  reb: 5.4, ast: 1.0, tpm: 0.2, tpa: 0.6, fga: 5.2,  fta: 1.4, pf: 2.3, starter: false }
];
let slotIdx = 0;
while (list.filter(x => x.status !== 'OUT').length < 6 && slotIdx < templates.length) {
const t = templates[slotIdx++];
pushP({
name: `${teamAbbr} ${t.pos}${slotIdx > 5 ? ' Bench' : ' Starter'}`,
pos: t.pos, starter: t.starter, hasRealStats: false,
baseMin: t.min, min: t.min, basePts: t.pts, pts: t.pts,
baseReb: t.reb, reb: t.reb, baseAst: t.ast, ast: t.ast,
baseTpm: t.tpm, tpm: t.tpm, baseTpa: t.tpa, tpa: t.tpa,
baseFga: t.fga, fga: t.fga, baseFta: t.fta, fta: t.fta,
baseBlk: t.pos === 'C' ? 1.1 : 0.4, blk: t.pos === 'C' ? 1.1 : 0.4,
baseStl: t.pos === 'PG' ? 1.1 : 0.7, stl: t.pos === 'PG' ? 1.1 : 0.7,
ptsSd: 5.0, rebSd: 2.4, astSd: 2.0, pfRate: t.pf,
status: 'ACTIVE', initialStatus: 'ACTIVE', tags: [], isSynthetic: true
});
}
} else if (sport === 'NHL') {
const templates = [
{ pos: 'C',  min: 20.5, sog: 3.2, g: 0.42, a: 0.60, pp1: true,  line: 'L1', starter: true },
{ pos: 'LW', min: 19.5, sog: 2.9, g: 0.36, a: 0.46, pp1: true,  line: 'L1', starter: true },
{ pos: 'RW', min: 19.0, sog: 2.7, g: 0.32, a: 0.42, pp1: true,  line: 'L1', starter: true },
{ pos: 'C',  min: 17.8, sog: 2.4, g: 0.26, a: 0.36, pp1: false, line: 'L2', starter: true },
{ pos: 'W',  min: 17.2, sog: 2.2, g: 0.23, a: 0.30, pp1: true,  line: 'L2', starter: true },
{ pos: 'D',  min: 23.0, sog: 2.3, g: 0.13, a: 0.44, pp1: true,  line: 'D1', starter: true },
{ pos: 'D',  min: 20.5, sog: 1.6, g: 0.08, a: 0.24, pp1: false, line: 'D1', starter: false },
{ pos: 'F',  min: 14.0, sog: 1.4, g: 0.12, a: 0.18, pp1: false, line: 'L3', starter: false }
];
let slotIdx = 0;
while (list.filter(x => x.status !== 'OUT').length < 8 && slotIdx < templates.length) {
const t = templates[slotIdx++];
pushP({
name: `${teamAbbr} ${t.line} ${t.pos}`,
pos: t.pos, line: t.line, pp1: t.pp1, starter: t.starter, hasRealStats: false,
baseMin: t.min, min: t.min, baseSog: t.sog, sog: t.sog,
baseGoals: t.g, goals: t.g, baseAst: t.a, ast: t.a,
basePts: +(t.g + t.a).toFixed(2), pts: +(t.g + t.a).toFixed(2),
status: 'ACTIVE', tags: [], isSynthetic: true
});
}
} else {
const templates = [
{ pos: 'QB', passYds: 235, passTd: 1.6, passAtt: 33, passComp: 21.5, rushAtt: 4.0, rushYds: 18, rec: 0, recYds: 0, td: 0.15, tackles: 0, starter: true },
{ pos: 'RB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 16.5, rushYds: 72, rec: 3.0, recYds: 23, td: 0.62, tackles: 0, starter: true },
{ pos: 'WR', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0.4, rushYds: 3, rec: 5.6, recYds: 74, td: 0.52, tackles: 0, starter: true },
{ pos: 'WR', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0.2, rushYds: 1, rec: 4.0, recYds: 50, td: 0.34, tackles: 0, starter: true },
{ pos: 'TE', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0, rushYds: 0, rec: 4.1, recYds: 45, td: 0.36, tackles: 0, starter: true },
{ pos: 'RB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 6.0, rushYds: 26, rec: 1.4, recYds: 11, td: 0.20, tackles: 0, starter: false },
{ pos: 'LB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0, rushYds: 0, rec: 0, recYds: 0, td: 0, tackles: 8.0, starter: true }
];
let slotIdx = 0;
while (list.filter(x => x.status !== 'OUT').length < 7 && slotIdx < templates.length) {
const t = templates[slotIdx++];
pushP({
name: `${teamAbbr} ${t.pos}${slotIdx}`,
pos: t.pos, starter: t.starter, hasRealStats: false,
basePassYds: t.passYds, passYds: t.passYds, basePassTd: t.passTd, passTd: t.passTd,
basePassAtt: t.passAtt, passAtt: t.passAtt, basePassComp: t.passComp, passComp: t.passComp,
baseRushAtt: t.rushAtt, rushAtt: t.rushAtt, baseRushYds: t.rushYds, rushYds: t.rushYds,
baseRec: t.rec, rec: t.rec, baseRecYds: t.recYds, recYds: t.recYds,
baseTd: t.td, td: t.td, baseTackles: t.tackles, tackles: t.tackles,
status: 'ACTIVE', tags: [], isSynthetic: true
});
}
}
return list;
}
function matchCoachPlayerNameV102(targetName, candidateName) {
const tNorm = normStr(targetName);
const cNorm = normStr(candidateName);
if (!tNorm || !cNorm) return false;
if (tNorm === cNorm) return true;
const tCan = canonName(targetName);
const cCan = canonName(candidateName);
if (tCan && cCan && tCan === cCan) return true;
return cNorm.length >= 6 && (tNorm.includes(cNorm) || cNorm.includes(tNorm));
}
function applyHomeworkAndRebalance(teamArr, sport, side, context = {}) {
if (!teamArr || !teamArr.length) return;
const outs = teamArr.filter(p => p.status === 'OUT');
const actives = teamArr.filter(p => p.status !== 'OUT');
if (!actives.length) return;
const oppAlerts = context.oppRoomAlerts || [];
const intelItems = context.intelItems || [];
const aiHw = context.aiHw || null;
const coachPlan = (sport !== 'NFL' && aiHw && aiHw.coachPlan && typeof aiHw.coachPlan === 'object') ? aiHw.coachPlan : null;
const targetPts = context.targetPts || 0;
const paceEnv = (simState.tuners && simState.tuners.pace) || 1.0;
const hwPivotStr = aiHw && Array.isArray(aiHw.rolePivots) ? normStr(aiHw.rolePivots.join(' | ')) : '';
const hwCoachRaw = aiHw ? `${aiHw.boxCoachAndRotation || ''} ${aiHw.boxGameScript || ''}` : '';
const hwCoachNorm = normStr(hwCoachRaw);
const coachMinuteShifts = (coachPlan && Array.isArray(coachPlan.minuteShifts)) ? coachPlan.minuteShifts : [];
const coachUsageShifts = (coachPlan && Array.isArray(coachPlan.usageShifts)) ? coachPlan.usageShifts : [];
const coachStaggerQ1List = (coachPlan && Array.isArray(coachPlan.staggerQ1)) ? coachPlan.staggerQ1 : [];
const checkIntelMod = (pName) => {
const pn = normStr(pName);
if (!pn || pn.length < 4) return { roleBoost: 1.0, minCap: 1.0, minDelta: 0, hardCapMin: null, hardFloorMin: null, coachStaggerQ1: false, coachPromotedStarter: false, badge: '' };
let roleBoost = 1.0, minCap = 1.0, minDelta = 0, hardCapMin = null, hardFloorMin = null, coachStaggerQ1 = false, badge = '';
let coachPromotedStarter = false;
for (const ms of coachMinuteShifts) {
if (!ms || !ms.player || !matchCoachPlayerNameV102(pName, ms.player)) continue;
const dVal = Number(ms.delta);
if (Number.isFinite(dVal) && Math.abs(dVal) >= 0.5) {
minDelta = clamp(minDelta + dVal, -12.0, 14.0);
}
const cVal = Number(ms.cap);
if (Number.isFinite(cVal) && cVal >= 8 && cVal <= 38) {
hardCapMin = hardCapMin === null ? cVal : Math.min(hardCapMin, cVal);
}
const fVal = Number(ms.floor);
if (Number.isFinite(fVal) && fVal >= 12 && fVal <= 38) {
hardFloorMin = hardFloorMin === null ? fVal : Math.max(hardFloorMin, fVal);
}
if (hardCapMin !== null) badge = `🧠 Coach ≤${Math.round(hardCapMin)}p`;
else if (hardFloorMin !== null) badge = `🧠 Coach ≥${Math.round(hardFloorMin)}p`;
else if (minDelta >= 1.5) badge = `🧠 Coach +${Math.round(minDelta)}p`;
else if (minDelta <= -1.5) badge = `🧠 Coach ${Math.round(minDelta)}p`;
}
for (const us of coachUsageShifts) {
if (!us || !us.player || !matchCoachPlayerNameV102(pName, us.player)) continue;
const mVal = Number(us.mult);
if (Number.isFinite(mVal) && mVal >= 0.75 && mVal <= 1.25) {
roleBoost = clamp(roleBoost * mVal, 0.82, 1.18);
if (!badge) badge = mVal >= 1.03 ? `🧠 Coach +${Math.round((mVal - 1) * 100)}% Usg` : (mVal <= 0.97 ? `🧠 Coach ${Math.round((mVal - 1) * 100)}% Usg` : '');
}
}
if (coachStaggerQ1List.some(nm => matchCoachPlayerNameV102(pName, nm))) {
coachStaggerQ1 = true;
}
if (hwPivotStr && hwPivotStr.includes(pn)) {
roleBoost = Math.max(roleBoost, 1.05);
if (!badge) badge = '📘 HW Role';
}
if (hwCoachNorm && hwCoachNorm.includes(pn)) {
const coachClauses = String(hwCoachRaw || '').split(/[.!?;|\n]+/).filter(Boolean);
const myClauses = coachClauses.filter(cl => normStr(cl).includes(pn));
const myClauseTxt = myClauses.join(' | ');
if (myClauseTxt && /giới hạn phút|minute(?:s)?\s*(?:limit|cap|restriction)|cắt phút|hạn chế phút|ramp(?:ing)?\s*up/i.test(myClauseTxt)) {
minCap = Math.min(minCap, 0.85);
if (!badge || badge === '📘 HW Role') badge = '⏱️ HW Min Cap';
} else if (myClauseTxt) {
const mPush = myClauseTxt.match(/(?:đẩy|tăng|lên|cày|chơi|đánh|play|push(?:ed)?|log|logged|around|heavy|up to|at least|>=|≥)[^0-9]{0,24}(\d{2})(?:\s*[-–]\s*(\d{2})|\+)?\s*(?:phút|phut|min(?:ute)?s?|p\b)/i)
|| myClauseTxt.match(/\b(\d{2})\+\s*(?:phút|phut|min(?:ute)?s?|p\b)/i);
if (mPush) {
const fParsed = clamp(parseInt(mPush[1], 10), 18, 37);
if (Number.isFinite(fParsed) && fParsed >= 24) {
hardFloorMin = hardFloorMin === null ? fParsed : Math.max(hardFloorMin, fParsed);
badge = `🧠 13BOX ≥${Math.round(hardFloorMin)}p`;
}
}
if (/đôn lên đánh chính|đá chính|will start|starting in place|spot start|heavy minutes/i.test(myClauseTxt)) {
coachPromotedStarter = true;
}
}
if (myClauseTxt && /stagger|rút sớm q1|ngồi sớm q1|first sub|early sub|đội hình 2 đầu q2/i.test(myClauseTxt)) {
coachStaggerQ1 = true;
}
}
const nowMsIntel = Date.now();
for (const it of intelItems) {
const rawIt = `${it.title || ''}. ${it.summary || ''}`;
const hay = normStr(`${rawIt} ${(it.entities || []).join(' ')}`);
if (!hay.includes(pn)) continue;
const isFresh48h = !it.ts || (nowMsIntel - Number(it.ts)) <= (48 * 3600 * 1000);
const itClauses = rawIt.split(/[.!?;|\n]+/).filter(Boolean);
const myItClauses = itClauses.filter(cl => normStr(cl).includes(pn)).join(' | ');
if (isFresh48h && myItClauses && /minutes\s*(?:limit|restriction|cap)|limited\s*minutes|ramp(?:ing)?\s*up/i.test(myItClauses)) {
minCap = Math.min(minCap, 0.85);
if (!badge) badge = '⏱️ Min Limit';
} else if (it.signalQuality === 'REAL_SHIFT' && /\b(larger role|bigger role|more touches|get the ball|get him the ball|every-down|90%|will start|starting|bellcow|pp1|line 1|step up|featured)\b/i.test(myItClauses || rawIt)) {
roleBoost = Math.max(roleBoost, 1.06);
if (!badge) badge = '🧠 5 Hộc Boost';
}
}
return { roleBoost, minCap, minDelta, hardCapMin, hardFloorMin, coachStaggerQ1, coachPromotedStarter, badge };
};
if (sport === 'NBA') {
const activeStartersRaw = actives.filter(p => p.starter);
if (activeStartersRaw.length > 5) {
activeStartersRaw.sort((a, b) =>
(b.confirmed ? 1 : 0) - (a.confirmed ? 1 : 0) ||
((b.status === 'ACTIVE') ? 1 : 0) - ((a.status === 'ACTIVE') ? 1 : 0) ||
(b.baseMin || 0) - (a.baseMin || 0)
);
activeStartersRaw.slice(5).forEach(ex => { ex.starter = false; });
} else if (activeStartersRaw.length < 5 && actives.length >= 5) {
const needS = 5 - activeStartersRaw.length;
const poolInf = actives
.filter(p => !p.starter)
.sort((a, b) =>
((b.status === 'ACTIVE') ? 1 : 0) - ((a.status === 'ACTIVE') ? 1 : 0) ||
(a.isReturningStar ? 1 : 0) - (b.isReturningStar ? 1 : 0) ||
((b.playedInL5 || 0) >= 2 ? 1 : 0) - ((a.playedInL5 || 0) >= 2 ? 1 : 0) ||
(b.hasRealStats ? 1 : 0) - (a.hasRealStats ? 1 : 0) ||
((b.baseMin || 0) * 1.15 + (b.basePts || 0) * 0.45) - ((a.baseMin || 0) * 1.15 + (a.basePts || 0) * 0.45)
);
const pickedInf = [];
const hasPosGroup = (re) => activeStartersRaw.some(x => re.test(x.pos || '')) || pickedInf.some(x => re.test(x.pos || ''));
const tryPickPos = (re) => {
if (pickedInf.length >= needS || hasPosGroup(re)) return;
const hit = poolInf.find(x => !pickedInf.includes(x) && re.test(x.pos || '') && (x.baseMin || 0) >= 16.0);
if (hit) pickedInf.push(hit);
};
tryPickPos(/^(PG|SG|G)$/i);
tryPickPos(/^(C)$/i);
tryPickPos(/^(PF|SF|F)$/i);
for (const cand of poolInf) {
if (pickedInf.length >= needS) break;
if (!pickedInf.includes(cand)) pickedInf.push(cand);
}
pickedInf.forEach(p => { p.starter = true; p._inferredStarter = true; });
}
const starOuts = outs.filter(o => (o.basePts || 0) >= 20.0 || ((o.basePts || 0) >= 16.5 && (o.baseAst || 0) >= 5.5));
const starterOuts = outs.filter(o => o.starter && (o.baseMin || 0) >= 25.0);
const starOutCount = starOuts.length;
const hasStarDepletion = starOutCount >= 1 || starterOuts.length >= 2;
const starOutEffTax = starOutCount >= 2 ? 0.93 : (starOutCount === 1 ? 0.965 : (starterOuts.length >= 2 ? 0.975 : 1.0));
const thinRosterTaxV11312 = outs.length >= 5 ? 0.34 : (outs.length >= 4 ? 0.40 : 1.0);
const vacPtsEffMult = Math.min(thinRosterTaxV11312, starOutCount >= 2 ? 0.36 : (starOutCount === 1 ? 0.44 : (starterOuts.length >= 2 ? 0.48 : 0.58)));
const vacMin = Math.min(56, outs.reduce((s, p) => s + (p.baseMin || 0) * (p.outWeight ?? 0.35), 0));
const vacPts = Math.min(30, outs.reduce((s, p) => s + (p.basePts || 0) * (p.outWeight ?? 0.35), 0));
const vacReb = Math.min(8.0, outs.reduce((s, p) => s + (p.baseReb || 0) * (p.outWeight ?? 0.35), 0));
const vacAst = Math.min(7.5, outs.reduce((s, p) => s + (p.baseAst || 0) * (p.outWeight ?? 0.35), 0));
const totW = actives.reduce((s, p) => s + Math.max(8, p.baseMin || 18), 0) || 1;
const totFga = actives.reduce((s, p) => s + Math.max(3, p.baseFga || 8), 0) || 1;
const isBigProfile = (p) => {
const bMin = p.baseMin || 0;
const bReb = p.baseReb || 0;
const r36 = (bReb / Math.max(10, bMin || 18)) * 36;
const b36 = ((p.baseBlk || 0) / Math.max(10, bMin || 18)) * 36;
return /^(C|PF)$/i.test(p.pos || '') || bReb >= 7.8 || (/^F$/i.test(p.pos || '') && bMin >= 16.0 && bReb >= 5.2 && (r36 >= 9.0 || (r36 >= 7.8 && b36 >= 0.85)));
};
const oppBigWipeout = oppAlerts.some(a => a.tag === 'NBA_BIG_WIPEOUT');
const oppCenterOut = !!context.oppCenterOut;
const oppGuardThin = oppAlerts.some(a => a.tag === 'NBA_GUARD_THIN');
const oppWingThin = oppAlerts.some(a => a.tag === 'NBA_WING_THIN');
const activeCentersCount = actives.filter(p => /^C$/i.test(p.pos || '')).length;
const activeBigsCount = actives.filter(isBigProfile).length;
const ownBigOut = activeCentersCount <= 1 && activeBigsCount <= 2 && outs.some(o => (/^(C|PF)$/i.test(o.pos || '') && ((o.baseMin || 0) >= 22.0 || (o.baseReb || 0) >= 6.5)) || (o.baseReb || 0) >= 7.2);
const rawPlanDepth = coachPlan ? Number(side === 'away' ? coachPlan.awayRotationDepth : coachPlan.homeRotationDepth) : NaN;
let coachDepth = Number.isFinite(rawPlanDepth) && rawPlanDepth >= 7 && rawPlanDepth <= 11
? Math.round(rawPlanDepth)
: (context.playoffPace ? 8 : (outs.length >= 3 ? 10 : 9));
if (!Number.isFinite(rawPlanDepth) && hwCoachRaw) {
const mDepth = hwCoachRaw.match(/\b([789]|10)\s*(?:nguoi|người|man|player)\s*(?:rotation|xoay tua)?/i);
if (mDepth) coachDepth = clamp(parseInt(mDepth[1], 10), 7, 10);
}
actives.forEach(p => {
p.tags = [];
p._isBackupCProtected = false;
p.isDeepReserve = false;
p.coachStaggerQ1 = false;
const gtdMult = p.status === 'GTD' ? 0.90 : 1.0;
const intelMod = checkIntelMod(p.name);
p._intelMod = intelMod;
if (intelMod.coachStaggerQ1) p.coachStaggerQ1 = true;
if (intelMod.badge) p.tags.push(intelMod.badge);
const wMin = Math.max(8, p.baseMin || 18) / totW;
let retRamp = 1.0;
if (p.isReturningStar) {
retRamp = p.starter ? (p.status === 'GTD' ? 0.80 : 0.85) : (p.status === 'GTD' ? 0.64 : 0.72);
p.tags.push('🔄 Vừa trở lại');
} else if (p.missedLastGame) {
p.tags.push('⏸️ Nghỉ trận trước');
}
const vacWeight = p.isReturningStar && !p.starter ? 0.18 : 0.68;
let rawNewMin = (p.baseMin + vacMin * wMin * vacWeight) * gtdMult * intelMod.minCap * retRamp + (intelMod.minDelta || 0);
if (p.isReturningStar && !p.starter && actives.length >= 8 && intelMod.hardFloorMin === null) {
rawNewMin = Math.min(rawNewMin, 18.5);
}
if (p.isReturningStar && p.starter && intelMod.hardFloorMin === null) {
rawNewMin = Math.min(rawNewMin, 30.5);
}
if (intelMod.hardCapMin !== null) rawNewMin = Math.min(rawNewMin, intelMod.hardCapMin);
if (intelMod.hardFloorMin !== null) rawNewMin = Math.max(rawNewMin, intelMod.hardFloorMin);
const v11MinCeil = intelMod.hardCapMin !== null ? intelMod.hardCapMin : Math.max(p.starter ? 39.5 : 33.0, intelMod.hardFloorMin !== null ? (intelMod.hardFloorMin + 1.5) : 0);
p.min = clamp(+rawNewMin.toFixed(1), p.starter ? 18.5 : 3.5, v11MinCeil);
});
const pureCenters = actives
.filter(p => /^C$/i.test(p.pos || ''))
.sort((a, b) => (b.starter ? 1 : 0) - (a.starter ? 1 : 0) || ((b.playedInL5 || 0) >= 2 ? 1 : 0) - ((a.playedInL5 || 0) >= 2 ? 1 : 0) || (b.baseMin || 0) - (a.baseMin || 0));
if (pureCenters.length === 1) {
const cOnly = pureCenters[0];
if (cOnly.starter && cOnly.status === 'ACTIVE' && !cOnly.isReturningStar && (!cOnly._intelMod || (cOnly._intelMod.hardCapMin === null && (cOnly._intelMod.minCap || 1.0) >= 0.99))) {
const cOnlyFloor = clamp(Math.max(24.0, (cOnly.baseMin || 26.0) * 0.92), 23.0, 32.5);
if ((cOnly.pfRate || 2.5) < 3.8) cOnly.min = Math.max(cOnly.min, +cOnlyFloor.toFixed(1));
}
} else if (pureCenters.length >= 2) {
const c1 = pureCenters[0];
const c2 = pureCenters[1];
if (c1.starter && c1.status === 'ACTIVE' && !c1.isReturningStar && (!c1._intelMod || (c1._intelMod.hardCapMin === null && (c1._intelMod.minCap || 1.0) >= 0.99))) {
const c1MinFloor = clamp(Math.max(22.5, (c1.baseMin || 24.0) * 0.94), 22.0, 31.0);
if ((c1.pfRate || 2.5) < 3.7) c1.min = Math.max(c1.min, +c1MinFloor.toFixed(1));
}
if (!c2.starter && (c2.baseMin || 0) >= 13.0 && (c2.playedInL5 || 0) >= 2 && !c2.isReturningStar) {
c2._isBackupCProtected = true;
const c2Target = clamp(c2.baseMin, 13.5, Math.max(14.5, 48.0 - Math.min(34.5, c1.min)));
c2.min = Math.max(c2.min, +c2Target.toFixed(1));
}
pureCenters.slice(2).forEach(cExtra => {
if (!cExtra.starter) {
cExtra.min = Math.min(cExtra.min, 5.5);
cExtra.isDeepReserve = true;
}
});
const sumC12 = c1.min + c2.min;
if (sumC12 > 50.5 && !c2.starter) {
const cExcess = sumC12 - 50.5;
const c1FloorGuard = c1.starter ? Math.min(26.5, Math.max(22.5, (c1.baseMin || 25) * 0.90)) : 24.0;
const c1Cut = Math.min(cExcess * 0.40, Math.max(0, c1.min - c1FloorGuard));
c1.min = +(c1.min - c1Cut).toFixed(1);
const remC = cExcess - c1Cut;
if (remC > 0.1) c2.min = +Math.max(12.5, c2.min - remC).toFixed(1);
}
}
const coachRanked = [...actives].sort((a, b) =>
(b.starter ? 1 : 0) - (a.starter ? 1 : 0) ||
(b._isBackupCProtected ? 1 : 0) - (a._isBackupCProtected ? 1 : 0) ||
((b._intelMod && (b._intelMod.minDelta >= 1.5 || b._intelMod.hardFloorMin)) ? 1 : 0) - ((a._intelMod && (a._intelMod.minDelta >= 1.5 || a._intelMod.hardFloorMin)) ? 1 : 0) ||
(a.isReturningStar ? 1 : 0) - (b.isReturningStar ? 1 : 0) ||
((b.playedInL5 || 0) >= 2 ? 1 : 0) - ((a.playedInL5 || 0) >= 2 ? 1 : 0) ||
(b.min || 0) - (a.min || 0)
);
const starters = coachRanked.filter(p => p.starter).slice(0, 5);
const nonStarters = coachRanked.filter(p => !starters.includes(p));
const coreBenchSlots = Math.max(2, coachDepth - starters.length);
const coreBench = nonStarters.slice(0, coreBenchSlots);
const deepReserves = nonStarters.slice(coreBenchSlots);
deepReserves.forEach((p, idx) => {
if (p._isBackupCProtected || (p._intelMod && p._intelMod.hardFloorMin !== null)) return;
p.isDeepReserve = true;
const maxSpotMin = idx === 0 ? 5.5 : (idx === 1 ? 3.5 : 2.5);
p.min = Math.min(p.min, maxSpotMin);
});
const rotMinTarget = actives.length >= 10 ? 238.5 : (actives.length === 9 ? 236.0 : (actives.length === 8 ? 228.0 : Math.min(215.0, actives.length * 32.0)));
let sumRawMin = actives.reduce((s, p) => s + (p.min || 0), 0);
if (sumRawMin > rotMinTarget) {
let excess = sumRawMin - rotMinTarget;
if (deepReserves.length > 0 && excess > 0.1) {
const dFloors = deepReserves.map((p, idx) => Math.min(p.min, idx === 0 ? 3.0 : 1.5));
const dSlacks = deepReserves.map((p, idx) => Math.max(0, p.min - dFloors[idx]));
const totDSlack = dSlacks.reduce((a, b) => a + b, 0);
if (totDSlack > 0.1) {
const rD = Math.min(1.0, excess / totDSlack);
deepReserves.forEach((p, idx) => { p.min = +(p.min - dSlacks[idx] * rD).toFixed(1); });
excess = Math.max(0, excess - totDSlack * rD);
}
}
if (coreBench.length > 0 && excess > 0.1) {
const cFloors = coreBench.map((p, idx) => {
if (p._intelMod && p._intelMod.hardFloorMin !== null) return Math.min(p.min, p._intelMod.hardFloorMin);
if (p._isBackupCProtected) return Math.min(p.min, 14.5);
if (p.isReturningStar) return Math.min(p.min, 11.0);
if (idx === 0) return Math.min(p.min, 19.5);
if (idx === 1) return Math.min(p.min, 15.0);
if (idx === 2) return Math.min(p.min, 11.5);
return Math.min(p.min, 8.5);
});
const cSlacks = coreBench.map((p, idx) => Math.max(0, p.min - cFloors[idx]));
const totCSlack = cSlacks.reduce((a, b) => a + b, 0);
if (totCSlack > 0.1) {
const rC = Math.min(1.0, excess / totCSlack);
coreBench.forEach((p, idx) => { p.min = +(p.min - cSlacks[idx] * rC).toFixed(1); });
excess = Math.max(0, excess - totCSlack * rC);
}
}
if (excess > 0.2 && starters.length > 0) {
const stSlacks = starters.map(p => {
const baseStFloor = Math.min(30.5, Math.max(22.5, (p.baseMin || 27.0) - 1.5));
const coachFloor = (p._intelMod && p._intelMod.hardFloorMin !== null) ? p._intelMod.hardFloorMin : 0;
const stFloor = Math.min(p.min, Math.max(baseStFloor, coachFloor));
return Math.max(0, p.min - stFloor);
});
const totStSlack = stSlacks.reduce((a, b) => a + b, 0);
if (totStSlack > 0.1) {
const stRatio = Math.min(1.0, excess / totStSlack);
starters.forEach((p, idx) => {
p.min = +(p.min - stSlacks[idx] * stRatio).toFixed(1);
});
}
}
} else if (sumRawMin < rotMinTarget - 2.5 && starters.length > 0) {
let deficit = Math.min(38.0, rotMinTarget - sumRawMin);
const boostPool = [...starters, ...coreBench.slice(0, 3)].filter(p => p.status === 'ACTIVE' && !p.isReturningStar && (!p._intelMod || p._intelMod.hardCapMin === null));
const boostHeadrooms = boostPool.map(p => {
const capUp = p.starter ? Math.min(37.5, Math.max(31.5, (p.baseMin || 28.0) + 4.5)) : Math.min(28.5, Math.max(21.0, (p.baseMin || 19.0) + 4.0));
return Math.max(0, capUp - p.min);
});
const totHead = boostHeadrooms.reduce((a, b) => a + b, 0);
if (totHead > 0.2) {
const rUp = Math.min(1.0, deficit / totHead);
boostPool.forEach((p, idx) => { p.min = +(p.min + boostHeadrooms[idx] * rUp).toFixed(1); });
}
}
const mmAssign = new Map(); // playerName -> { tag, ptsM, rebM, astM }
const pickTopMismatch = (eligFn, tagLabel, ptsM, rebM, astM, maxPerRoom = 2) => {
const cands = actives
.filter(p => !p.isDeepReserve && (p.min || 0) >= 20.0 && eligFn(p) && !mmAssign.has(p.name))
.sort((a, b) =>
((b.starter ? 18 : 0) + (b.min || 0) * 0.6 + (b.basePts || 0) * 0.85) -
((a.starter ? 18 : 0) + (a.min || 0) * 0.6 + (a.basePts || 0) * 0.85)
);
for (const c of cands.slice(0, maxPerRoom)) {
if (mmAssign.size >= 3) break;
mmAssign.set(c.name, { tag: tagLabel, ptsM, rebM, astM });
}
};
if (oppBigWipeout) pickTopMismatch(isBigProfile, '🔥 Mismatch Big', 1.06, 1.07, 1.0, 2);
else if (oppCenterOut) pickTopMismatch(isBigProfile, '🔥 Mismatch C', 1.05, 1.06, 1.0, 2);
if (oppGuardThin) pickTopMismatch(p => /^(PG|SG|G)$/i.test(p.pos || ''), '🔥 Mismatch Guard', 1.04, 1.0, 1.05, 2);
if (oppWingThin) pickTopMismatch(p => !isBigProfile(p) && !/^(PG|SG|G)$/i.test(p.pos || ''), '🔥 Mismatch Wing', 1.04, 1.0, 1.0, 2);
const sumActMin = actives.reduce((s, x) => s + Math.max(3, x.min || 10), 0) || 1;
actives.forEach(p => {
const gtdMult = p.status === 'GTD' ? 0.90 : 1.0;
const intelMod = p._intelMod || { roleBoost: 1.0 };
const wMin = Math.max(3, p.min || 10) / sumActMin;
const wUsage = Math.max(2, p.baseFga || 6) / totFga;
const isBig = isBigProfile(p);
const isGuardPos = /^(PG|SG|G)$/i.test(p.pos || '');
const astToFga = (p.baseAst || 0) / Math.max(4, p.baseFga || 10);
const isPlaymaker = (p.baseAst || 0) >= 5.5 || (isGuardPos && (p.baseAst || 0) >= 4.2 && astToFga >= 0.35);
const isScoreFirstCombo = isGuardPos && !isPlaymaker;
p.isScoreFirstCombo = isScoreFirstCombo;
const rawMinRatio = p.min / Math.max(6.5, p.baseMin || 18);
const minScale = clamp(rawMinRatio <= 1.28 ? rawMinRatio : (1.28 + (rawMinRatio - 1.28) * 0.62), 0.18, 2.45);
let mmPts = 1.0, mmReb = 1.0, mmAst = 1.0;
const isSmallBallFrontcourt = ownBigOut && (isBig || (/^F$/i.test(p.pos || '') && p.starter && (p.baseReb || 0) >= 4.2));
p.bigOutRebRole = !!isSmallBallFrontcourt;
if (isSmallBallFrontcourt && vacReb < 1.8) {
mmReb *= 1.07;
if (p.starter) p.tags.push('🛡️ Gánh Board (Big OUT)');
}
const mmHit = mmAssign.get(p.name);
if (mmHit) {
mmPts *= mmHit.ptsM;
mmReb *= mmHit.rebM;
mmAst *= mmHit.astM;
p.tags.push(mmHit.tag);
}
const isGtdPlayer = p.status === 'GTD';
const isHighVolStar = (p.basePts || 0) >= 26.0 || (p.baseFga || 0) >= 18.0;
const isDepletedTeam = outs.length >= 2;
const isQualitySixthMan = !p.starter && !p.isDeepReserve && !p.isReturningStar && !isGtdPlayer && (p.basePts || 0) >= 10.5 && (p.min || 0) >= 18.0;
const vacGate = p.isDeepReserve ? 0.15 : (isGtdPlayer ? 0.45 : (isHighVolStar && isDepletedTeam ? 0.52 : 1.0));
const ptsVac = vacPts * wUsage * vacPtsEffMult * vacGate;
const rebVac = Math.min(isBig ? 1.3 : 0.7, vacReb * (isBig ? wMin * 0.60 : wMin * 0.20) * vacGate);
const astVacRaw = vacAst * (isPlaymaker ? wMin * 0.85 : wMin * 0.22) * vacGate;
const astVacCap = isPlaymaker
? Math.min(2.1, Math.max(0.60, (p.baseAst || 4.0) * 0.22))
: Math.min(0.45, Math.max(0.20, (p.baseAst || 1.5) * 0.12));
const astVac = Math.min(astVacCap, astVacRaw);
let effRoleBoost = isGtdPlayer ? Math.min(intelMod.roleBoost, 1.03) : intelMod.roleBoost;
if (isHighVolStar && effRoleBoost > 1.06) {
effRoleBoost = 1.06;
p.tags = (p.tags || []).map(tg => /^🧠 Coach \+\d+% Usg$/.test(tg) ? '🧠 Coach +6% Usg' : tg);
}
const sixthManThinBoost = (isQualitySixthMan && (oppGuardThin || oppWingThin)) ? 1.06 : 1.0;
const maxAttrCap = isGtdPlayer ? 1.05 : (isHighVolStar ? 1.09 : 1.18);
const nbaPtsAttr = clamp(effRoleBoost * mmPts * sixthManThinBoost, 0.82, maxAttrCap);
const nbaRebAttr = clamp(mmReb, 0.84, isGtdPlayer ? 1.05 : 1.16);
const astRoleMult = isScoreFirstCombo ? Math.min(1.0, effRoleBoost) : effRoleBoost;
const nbaAstAttr = clamp(astRoleMult * mmAst, 0.82, maxAttrCap);
const isLowUsageRole = (p.basePts || 0) < 8.0 || (p.baseFga || 0) < 5.5;
const ptsMinScale = isLowUsageRole
? clamp(minScale <= 1.20 ? minScale : (1.20 + (minScale - 1.20) * 0.40), 0.18, 1.65)
: minScale;
const ptsVacEff = isLowUsageRole ? (ptsVac * 0.45) : ptsVac;
let projPtsRaw = ((p.basePts * ptsMinScale) + ptsVacEff * gtdMult) * nbaPtsAttr;
if (isLowUsageRole && effRoleBoost < 1.10) {
const maxRoleGain = Math.min(2.6, Math.max(1.5, (p.basePts || 2.5) * 0.48));
projPtsRaw = Math.min(projPtsRaw, (p.basePts || 0) + maxRoleGain);
}
p.pts = +projPtsRaw.toFixed(1);
p.reb = +(((p.baseReb * minScale) + rebVac * gtdMult) * nbaRebAttr).toFixed(1);
p.ast = +(((p.baseAst * minScale) + astVac * gtdMult) * nbaAstAttr).toFixed(1);
if (!p.isDeepReserve && (p.min || 0) >= 24.0) {
const minPtsFloor = isLowUsageRole
? +(Math.max((p.basePts || 0) * 0.88, p.min * 0.14)).toFixed(1)
: +(p.min * (p.starter ? 0.24 : 0.20)).toFixed(1);
const minRebFloor = +(p.min * (isBig ? 0.16 : 0.08)).toFixed(1);
if (p.pts < minPtsFloor) p.pts = minPtsFloor;
if (p.reb < minRebFloor) p.reb = minRebFloor;
if (!isBig && p.ast < +(p.min * 0.055).toFixed(1)) p.ast = +(p.min * 0.055).toFixed(1);
}
});
const activePtsSum = actives.reduce((s, p) => s + (p.pts || 0), 0);
const rotPtsShare = clamp(sumActMin / 240.0, 0.945, 0.994);
const effTargetPts = targetPts >= 88 ? targetPts : 113.5;
const rotPtsTarget = effTargetPts * rotPtsShare;
if (activePtsSum > rotPtsTarget * 1.015) {
let ptsExcess = activePtsSum - rotPtsTarget;
const lowBenchPtsGrp = actives.filter(p => !p.starter && ((p.basePts || 0) < 10.5 || (p.min || 0) < 18.0));
const sixthManPtsGrp = actives.filter(p => !p.starter && (p.basePts || 0) >= 10.5 && (p.min || 0) >= 18.0);
const secStPtsGrp = actives.filter(p => p.starter && (p.basePts || 0) < 17.5);
const coreStarGrp = actives.filter(p => p.starter && (p.basePts || 0) >= 17.5);
const trimPtsTier = (grp, maxCutFrac) => {
if (!grp.length || ptsExcess <= 0.15) return;
const slack = grp.reduce((s, p) => s + Math.max(0, (p.pts || 0) * maxCutFrac), 0);
if (slack <= 0.1) return;
const r = Math.min(1.0, ptsExcess / slack);
grp.forEach(p => { p.pts = +(p.pts * (1 - maxCutFrac * r)).toFixed(1); });
ptsExcess = Math.max(0, ptsExcess - slack * r);
};
trimPtsTier(lowBenchPtsGrp, 0.36);
trimPtsTier(sixthManPtsGrp, 0.11);
trimPtsTier(secStPtsGrp, 0.08);
trimPtsTier(coreStarGrp, 0.05);
if (ptsExcess > 0.5) {
const remSum = actives.reduce((s, p) => s + (p.pts || 0), 0);
if (remSum > 20) {
const finalPull = clamp(rotPtsTarget / remSum, 0.88, 1.0);
actives.forEach(p => { p.pts = +(p.pts * finalPull).toFixed(1); });
}
}
} else if (activePtsSum > 20 && activePtsSum < rotPtsTarget * 0.992) {
const healthyPtsGrp = actives.filter(p => p.status !== 'GTD' && !p.isDeepReserve && ((p.basePts || 0) >= 8.0 || (p.baseFga || 0) >= 5.5));
const useScaleGrp = healthyPtsGrp.length >= 4 ? healthyPtsGrp : actives.filter(p => p.status !== 'GTD' && !p.isDeepReserve);
const lockedPtsSum = actives.filter(p => !useScaleGrp.includes(p)).reduce((s, p) => s + (p.pts || 0), 0);
const healthyPtsSum = useScaleGrp.reduce((s, p) => s + (p.pts || 0), 0);
const baseMaxScaleUp = starOutCount >= 3 ? 1.12 : (starOutCount >= 2 ? 1.18 : 1.26);
const maxPtsScaleUp = outs.length >= 5 ? Math.min(baseMaxScaleUp, 1.10) : (outs.length >= 4 ? Math.min(baseMaxScaleUp, 1.14) : baseMaxScaleUp);
if (useScaleGrp.length >= 4 && healthyPtsSum > 20) {
const ptsScaleUp = clamp((rotPtsTarget - lockedPtsSum) / healthyPtsSum, 1.0, maxPtsScaleUp);
useScaleGrp.forEach(p => { p.pts = +(p.pts * ptsScaleUp).toFixed(1); });
} else {
const ptsScaleUp = clamp(rotPtsTarget / activePtsSum, 1.0, Math.min(maxPtsScaleUp, 1.14));
actives.forEach(p => { p.pts = +(p.pts * (p.status === 'GTD' ? 1.0 : ptsScaleUp)).toFixed(1); });
}
}
const activeRebSum = actives.reduce((s, p) => s + (p.reb || 0), 0);
const defAvgEnv = (((simState.tuners && simState.tuners.awayDef) || 1.0) + ((simState.tuners && simState.tuners.homeDef) || 1.0)) / 2;
const brickBoost = 1 + Math.max(0, defAvgEnv - 1.0) * 0.25;
const teamRebTarget = 42.5 * (0.85 + 0.15 * paceEnv) * brickBoost;
const rotRebTarget = teamRebTarget * (actives.length >= 10 ? 0.97 : (actives.length === 9 ? 0.95 : 0.90));
if (activeRebSum > rotRebTarget * 1.04) {
let rebExcess = activeRebSum - rotRebTarget;
const nonBigRebGrp = actives.filter(p => !(p.starter && isBigProfile(p)));
const startBigGrp = actives.filter(p => p.starter && isBigProfile(p));
const nbSlack = nonBigRebGrp.reduce((s, p) => s + Math.max(0, (p.reb || 0) * 0.30), 0);
if (nbSlack > 0.1 && rebExcess > 0.1) {
const rNb = Math.min(1.0, rebExcess / nbSlack);
nonBigRebGrp.forEach(p => { p.reb = +(p.reb * (1 - 0.30 * rNb)).toFixed(1); });
rebExcess = Math.max(0, rebExcess - nbSlack * rNb);
}
if (rebExcess > 0.2 && startBigGrp.length > 0) {
// v11.3.10 Dual-Big REB Conservation: allow stronger trim when 2+ starting Bigs stack Mismatch REB bonuses
const bigCutFrac = startBigGrp.length >= 2 ? 0.16 : 0.11;
const bSlack = startBigGrp.reduce((s, p) => s + Math.max(0, (p.reb || 0) * bigCutFrac), 0);
if (bSlack > 0.05) {
const rB = Math.min(1.0, rebExcess / bSlack);
startBigGrp.forEach(p => { p.reb = +(p.reb * (1 - bigCutFrac * rB)).toFixed(1); });
}
}
const postRebSum = actives.reduce((s, p) => s + (p.reb || 0), 0);
if (postRebSum > rotRebTarget * 1.05) {
const rebPull = clamp(rotRebTarget / postRebSum, 0.88, 1.0);
actives.forEach(p => { p.reb = +(p.reb * rebPull).toFixed(1); });
}
} else if (activeRebSum > 10 && activeRebSum < rotRebTarget * 0.85) {
const rebScaleUp = clamp(rotRebTarget / Math.max(10, activeRebSum), 1.0, 1.16);
actives.forEach(p => { if (p.status !== 'GTD') p.reb = +(p.reb * rebScaleUp).toFixed(1); });
}
const activeAstSum = actives.reduce((s, p) => s + (p.ast || 0), 0);
const teamAstTarget = 26.2 * clamp(effTargetPts / 113.8, 0.84, 1.18);
const rotAstTarget = teamAstTarget * (actives.length >= 10 ? 0.97 : (actives.length === 9 ? 0.95 : 0.90));
if (activeAstSum > rotAstTarget * 1.05) {
let astExcess = activeAstSum - rotAstTarget;
const isPrimaryPm = (p) => p.starter && ((p.baseAst || 0) >= 4.8 || (/^(PG|G)$/i.test(p.pos || '') && (p.baseAst || 0) >= 4.0));
const nonPm = actives.filter(p => !isPrimaryPm(p));
const primPm = actives.filter(isPrimaryPm);
const nonPmSlack = nonPm.reduce((s, p) => s + Math.max(0, (p.ast || 0) * 0.32), 0);
if (nonPmSlack > 0.1 && astExcess > 0.1) {
const cutR = Math.min(1.0, astExcess / nonPmSlack);
nonPm.forEach(p => { p.ast = +(p.ast * (1 - 0.32 * cutR)).toFixed(1); });
astExcess = Math.max(0, astExcess - nonPmSlack * cutR);
}
if (astExcess > 0.2 && primPm.length > 0) {
const pmSlack = primPm.reduce((s, p) => s + Math.max(0, (p.ast || 0) * 0.06), 0);
if (pmSlack > 0.05) {
const pmCutR = Math.min(1.0, astExcess / pmSlack);
primPm.forEach(p => { p.ast = +(p.ast * (1 - 0.06 * pmCutR)).toFixed(1); });
}
}
} else if (activeAstSum < rotAstTarget * 0.80) {
const astScale = clamp(rotAstTarget / Math.max(6, activeAstSum), 1.0, 1.12);
actives.forEach(p => { if (p.status !== 'GTD' && !p.isScoreFirstCombo) p.ast = +(p.ast * astScale).toFixed(1); });
}
actives.forEach(p => {
const rawFinRatio = p.min / Math.max(6.5, p.baseMin || 20);
const mScale = clamp(rawFinRatio <= 1.28 ? rawFinRatio : (1.28 + (rawFinRatio - 1.28) * 0.62), 0.18, 2.35);
if (p.status === 'GTD' && (p.baseMin || 0) >= 12 && (p.basePts || 0) >= 4) {
const gtdPtsCeil = +(p.basePts * mScale * 1.10).toFixed(1);
if (p.pts > gtdPtsCeil) p.pts = gtdPtsCeil;
}
const ratio = clamp(p.pts / Math.max(1, p.basePts), 0.18, 1.85);
const tpmScale = p.status === 'GTD' ? Math.min(mScale * 1.06, Math.pow(ratio, 0.45)) : Math.pow(ratio, 0.45);
if ((p.baseTpa || 0) < 0.35 && (p.baseTpm || 0) < 0.15) {
p.tpm = 0;
p.tpa = +(p.baseTpa || 0).toFixed(1);
} else {
p.tpm = +(p.baseTpm * tpmScale).toFixed(2);
p.tpa = +(p.baseTpa * Math.pow(ratio, 0.45)).toFixed(1);
}
p.fga = +(p.baseFga * ratio).toFixed(1);
p.fta = +(p.baseFta * ratio).toFixed(1);
p.blk = +((p.baseBlk || 0.4) * mScale).toFixed(2);
p.stl = +((p.baseStl || 0.6) * mScale).toFixed(2);
if (p.pts - p.basePts >= 2.0 && !p.isDeepReserve) p.tags.push(`🚀 +${(p.pts - p.basePts).toFixed(1)}đ Role`);
const isFoulProne = (p.pfRate || 0) >= 3.25 || (isBigProfile(p) && (p.pfRate || 0) >= 2.95);
p.isFoulRisk = isFoulProne;
if (isFoulProne && !p.tags.includes('⚠️ Foul Risk')) p.tags.push('⚠️ Foul Risk');
const hasPriceLagNba = !p.isDeepReserve && (
(p.pts - (p.basePts || 0) >= 1.5) ||
((p.basePts || 0) >= 6 && p.pts / p.basePts >= 1.12) ||
((p.baseAst || 0) >= 2.5 && p.ast / p.baseAst >= 1.15) ||
((p.baseReb || 0) >= 3.5 && p.reb / p.baseReb >= 1.14) ||
((p.l5Pts || 0) > 0 && (p.seasonPts || 0) > 0 && p.l5Pts >= p.seasonPts * 1.14 && p.pts >= p.seasonPts * 1.08)
);
p.isPriceLag = !!hasPriceLagNba;
if (p.isPriceLag && !p.tags.includes('📈 Trễ Giá')) p.tags.push('📈 Trễ Giá');
const teamHasGtd = actives.some(x => x.status === 'GTD');
p.isT30m = (p.status === 'GTD') || (teamHasGtd && !p.isDeepReserve && (p.min || 0) >= 18);
if (p.status === 'GTD' && !p.tags.includes('⏳ T-30m')) p.tags.push('⏳ T-30m');
delete p._intelMod;
});
} else if (sport === 'NHL') {
const skatersOnly = actives.filter(p => String(p.pos || '').toUpperCase() !== 'G');
const vacSog = Math.min(6.0, outs.filter(p => String(p.pos || '').toUpperCase() !== 'G').reduce((s, p) => s + (p.baseSog || 0) * (p.outWeight ?? 0.2), 0));
const vacPts = Math.min(2.2, outs.filter(p => String(p.pos || '').toUpperCase() !== 'G').reduce((s, p) => s + (p.basePts || 0) * (p.outWeight ?? 0.2), 0));
const totW = skatersOnly.reduce((s, p) => s + (p.baseMin || 15), 0) || 1;
const oppThinD = oppAlerts.some(a => a.tag === 'NHL_DEFENSE_THIN_SOG');
skatersOnly.forEach(p => {
p.tags = [];
const gtdMult = p.status === 'GTD' ? 0.90 : 1.0;
const intelMod = checkIntelMod(p.name);
if (intelMod.badge) p.tags.push(intelMod.badge);
const w = (p.baseMin || 15) / totW;
const sogMm = (oppThinD && p.starter) ? 1.07 : 1.0;
if (oppThinD && p.starter) p.tags.push('🔥 Thủ Đối Thủ Mỏng');
const isStayHomeD = String(p.pos || '').toUpperCase() === 'D' && !isNhlOffPp1D(p);
const vacOffShare = isStayHomeD ? 0.25 : 1.0;
const nhlSogAttr = clamp(intelMod.roleBoost * sogMm, 0.85, 1.15);
const nhlOffAttr = clamp(intelMod.roleBoost, 0.85, 1.15);
p.min = clamp(+((p.baseMin + (vacSog > 1 ? 0.9 * w * 5 : 0)) * gtdMult * intelMod.minCap).toFixed(1), 9, 25.5);
p.sog = +((p.baseSog + vacSog * w * 0.35 * (isStayHomeD ? 0.50 : 1.0)) * gtdMult * nhlSogAttr).toFixed(2);
p.goals = +((p.baseGoals + vacPts * w * 0.14 * vacOffShare) * gtdMult * nhlOffAttr).toFixed(2);
p.ast = +((p.baseAst + vacPts * w * 0.20 * vacOffShare) * gtdMult * nhlOffAttr).toFixed(2);
p.pts = +(p.goals + p.ast).toFixed(2);
});
const activeSogSum = skatersOnly.reduce((s, p) => s + (p.sog || 0), 0);
const effNhlTgt = targetPts >= 1.5 ? targetPts : 3.05;
const sogRoomCap = clamp(
(21.2 + Math.max(0, effNhlTgt - 2.6) * 2.6) * (0.88 + 0.12 * paceEnv) * (oppThinD ? 1.05 : 1.0) * Math.min(1.0, skatersOnly.length / 10),
17.5,
27.5
);
if (skatersOnly.length >= 6 && activeSogSum > sogRoomCap * 1.03) {
const sogScale = clamp(sogRoomCap / activeSogSum, 0.82, 1.0);
skatersOnly.forEach(p => {
p.sog = +(p.sog * sogScale).toFixed(2);
});
}
const activeGoalsSum = skatersOnly.reduce((s, p) => s + (p.goals || 0), 0);
if (targetPts >= 1.1 && activeGoalsSum > 0.5) {
const rotGoalsTarget = targetPts * (skatersOnly.length >= 10 ? 0.88 : 0.85);
const gScale = clamp(rotGoalsTarget / activeGoalsSum, 0.55, 1.52);
skatersOnly.forEach(p => {
const isStayHomeD = String(p.pos || '').toUpperCase() === 'D' && !isNhlOffPp1D(p);
const gExp = isStayHomeD ? 0.55 : 1.0;
const aExp = isStayHomeD ? 0.30 : 0.45;
p.goals = +(p.goals * Math.pow(gScale, gExp)).toFixed(2);
p.ast = +(p.ast * Math.pow(gScale, aExp)).toFixed(2);
p.pts = +(p.goals + p.ast).toFixed(2);
});
}
} else {
const vacRush = Math.min(70, outs.filter(o => o.pos === 'RB').reduce((s, p) => s + (p.baseRushYds || 0) * (p.outWeight ?? 0.25), 0));
const vacRec = Math.min(85, outs.filter(o => o.pos === 'WR' || o.pos === 'TE').reduce((s, p) => s + (p.baseRecYds || 0) * (p.outWeight ?? 0.25), 0));
const activeRbs = actives.filter(p => p.pos === 'RB');
const activeCatchers = actives.filter(p => p.pos === 'WR' || p.pos === 'TE');
const ownAlerts = context.ownRoomAlerts || [];
const healthyActiveWrListV1137 = actives.filter(p => normNflPos(p.pos) === 'WR' && p.status === 'ACTIVE')
.sort((a, b) => ((b.baseRecYds || 0) + (b.baseRec || 0) * 10) - ((a.baseRecYds || 0) + (a.baseRec || 0) * 10));
const healthyActiveWrCntV113 = healthyActiveWrListV1137.length;
const healthyActiveTeCntV1137 = actives.filter(p => normNflPos(p.pos) === 'TE' && p.status === 'ACTIVE').length;
const nflWrOutsCntV1137 = outs.filter(o => normNflPos(o.pos) === 'WR').length;
const wr3CompressedSetV1137 = new Set(
(healthyActiveWrCntV113 >= 3 && healthyActiveTeCntV1137 >= 1 && nflWrOutsCntV1137 === 0)
? healthyActiveWrListV1137.slice(2).map(w => normStr(w.name))
: []
);
const ownWrDepleted = healthyActiveWrCntV113 < 3 && (ownAlerts.some(a => a.tag === 'NFL_WR_DEPLETED') || outs.filter(o => normNflPos(o.pos) === 'WR').length >= 2);
const ownOlCrisis = ownAlerts.some(a => a.tag === 'NFL_OL_CRISIS');
const oppRunFunnel = oppAlerts.some(a => a.tag === 'NFL_INTERIOR_RUN_FUNNEL');
const oppCheckdownFunnel = oppAlerts.some(a => a.tag === 'NFL_MIDDLE_CHECKDOWN_FUNNEL');
const myQbHabit = context.qbHabit || null;
const qbPlan = (aiHw && aiHw.qbPlan && typeof aiHw.qbPlan === 'object') ? aiHw.qbPlan : null;
const planStyle = qbPlan ? String(side === 'away' ? qbPlan.awayStyle : qbPlan.homeStyle || 'BALANCED').toUpperCase() : 'BALANCED';
const espnQbStyle = myQbHabit
? (myQbHabit.isRusher ? 'RUSHER' : (myQbHabit.isCheckdown ? 'CHECKDOWN' : (myQbHabit.isDeepGun ? 'DEEP_GUN' : (myQbHabit.isLowPassVol ? 'LOW_VOL' : 'BALANCED'))))
: 'BALANCED';
const resolvedQbStyle = (planStyle && planStyle !== 'BALANCED') ? planStyle : espnQbStyle;
const hasNewPlaycaller = !!context.hasNewPlaycaller;
const qbIsRusher = resolvedQbStyle === 'RUSHER';
const qbIsLowVol = !hasNewPlaycaller && resolvedQbStyle === 'LOW_VOL';
const qbIsCheckdown = resolvedQbStyle === 'CHECKDOWN';
const qbIsDeepGun = resolvedQbStyle === 'DEEP_GUN';
const favTargetsList = (qbPlan && Array.isArray(qbPlan.favTargets)) ? qbPlan.favTargets : [];
const fadeTargetsList = (qbPlan && Array.isArray(qbPlan.fadeTargets)) ? qbPlan.fadeTargets : [];
const rzVulturesList = (qbPlan && Array.isArray(qbPlan.redZoneVultures)) ? qbPlan.redZoneVultures : [];
const rolePromosList = (qbPlan && Array.isArray(qbPlan.rolePromotions)) ? qbPlan.rolePromotions : [];
const activeQbForCrisis = actives.find(x => normNflPos(x.pos) === 'QB') || null;
const isMobileQbSide = !!(qbIsRusher || (activeQbForCrisis && (
activeQbForCrisis.nflHabit === 'DUAL_THREAT_QB' ||
(activeQbForCrisis.baseRushYds || 0) >= 20 ||
(activeQbForCrisis.baseRushAtt || 0) >= 4.0
)));
const rawWrDepMult = ownWrDepleted ? 0.95 : 1.0;
const rawOlCrisisMult = ownOlCrisis ? (isMobileQbSide ? 0.99 : 0.96) : 1.0;
const qbCombinedCrisisMult = Math.max(isMobileQbSide ? 0.95 : 0.91, rawWrDepMult * rawOlCrisisMult);
actives.forEach(p => {
p.tags = [];
const gtdMult = p.status === 'GTD' ? 0.88 : 1.0;
const intelMod = checkIntelMod(p.name);
if (intelMod.badge) p.tags.push(intelMod.badge);
if (hasNewPlaycaller && p.pos === 'QB') p.tags.push('⚡ OC Mới');
if (ownWrDepleted && p.pos === 'QB') p.tags.push('⚠️ Thiếu WR');
if (ownOlCrisis && p.pos === 'QB') p.tags.push('⚠️ OL Mỏng');
if (p.pos === 'QB') {
if (qbIsRusher) p.tags.push('⚡ Dual-Threat');
else if (qbIsCheckdown) p.tags.push('🎯 Checkdown QB');
else if (qbIsDeepGun) p.tags.push('🚀 Deep Gun QB');
else if (qbIsLowVol) p.tags.push('🧊 Ít Ném');
if (myQbHabit && myQbHabit.isTurnoverProne) p.tags.push('⚠️ Hay INT');
}
const lowVolQbPassM = (p.pos === 'QB' && qbIsLowVol && planStyle === 'LOW_VOL' && !(myQbHabit && myQbHabit.isLowPassVol)) ? 0.94 : 1.0;
const qbPassTotalM = clamp(intelMod.roleBoost * qbCombinedCrisisMult * lowVolQbPassM, 0.86, 1.15);
p.passYds = +((p.basePassYds || 0) * gtdMult * qbPassTotalM).toFixed(1);
p.passTd = +((p.basePassTd || 0) * gtdMult * clamp(intelMod.roleBoost * qbCombinedCrisisMult, 0.86, 1.15)).toFixed(2);
p.passAtt = +((p.basePassAtt || 0) * gtdMult * (ownWrDepleted ? 0.96 : 1.0) * lowVolQbPassM).toFixed(1);
p.passComp = +((p.basePassComp || 0) * gtdMult * (ownWrDepleted ? 0.95 : 1.0) * (ownOlCrisis ? (isMobileQbSide ? 0.995 : 0.98) : 1.0) * lowVolQbPassM).toFixed(1);
let rushMm = 1.0, recMm = 1.0, recYdsExtraMm = 1.0, tdMm = 1.0;
if (oppRunFunnel && p.pos === 'RB') { rushMm *= 1.07; p.tags.push('🔥 Run Funnel'); }
if (ownWrDepleted && p.pos === 'RB' && p.starter) { rushMm *= 1.04; }
if (oppCheckdownFunnel && (p.pos === 'TE' || p.pos === 'RB')) { recMm *= 1.08; p.tags.push('🔥 Checkdown Funnel'); }
if (ownOlCrisis) {
if (p.pos === 'QB') {
const isMobileQb = qbIsRusher || p.nflHabit === 'DUAL_THREAT_QB' || (p.baseRushYds || 0) >= 12 || (p.baseRushAtt || 0) >= 2.5;
if (isMobileQb) {
const scrBoost = ((p.baseRushYds || 0) >= 20 || qbIsRusher) ? 1.22 : 1.16;
rushMm *= scrBoost;
tdMm *= 1.12;
p.tags.push(`⚡ OL→Scramble +${Math.round((scrBoost - 1) * 100)}%`);
}
}
if (p.pos === 'WR' && p.nflHabit === 'DEEP_THREAT' && !hasNewPlaycaller) recYdsExtraMm *= 0.95;
if (p.pos === 'TE' || (p.pos === 'RB' && (p.nflHabit === 'PASS_CATCHING_RB' || p.starter))) recMm *= 1.05;
if (p.pos === 'RB') rushMm *= 0.96;
}
if ((p.pos === 'WR' || p.pos === 'TE') && p.isReturningStar && p.status === 'ACTIVE') {
recMm *= 0.90;
recYdsExtraMm *= 0.92;
p.tags.push('🔄 Mới trở lại');
}
// v11.3.10 Healthy WR Room Penalty (WR3+ compressed when WR1+WR2+TE1 all healthy)
if (p.pos === 'WR' && wr3CompressedSetV1137.has(normStr(p.name)) && !favTargetsList.some(ft => ft && ft.player && matchCoachPlayerNameV102(p.name, ft.player))) {
recMm *= 0.84;
recYdsExtraMm *= 0.86;
p.tags.push('⚠️ WR3 Nén Target');
}
if (qbIsRusher && p.pos === 'RB') {
rushMm *= 0.93;
recMm *= 0.94;
tdMm *= 0.92;
p.tags.push('⚠️ QB Tự Chạy');
}
if (qbIsLowVol && (p.pos === 'WR' || p.pos === 'TE')) {
recMm *= 0.92;
p.tags.push('🧊 QB Ném Ít');
}
if (qbIsCheckdown) {
if (p.pos === 'TE' || (p.pos === 'RB' && (p.nflHabit === 'PASS_CATCHING_RB' || p.starter))) {
recMm *= 1.08;
p.tags.push('🎯 QB Checkdown');
} else if (p.pos === 'WR' && p.nflHabit === 'SLOT_POSSESSION') {
recMm *= 1.04;
} else if (p.pos === 'WR' && p.nflHabit === 'DEEP_THREAT') {
recYdsExtraMm *= 0.95;
}
}
if (qbIsDeepGun && p.pos === 'WR' && (p.nflHabit === 'DEEP_THREAT' || p.starter)) {
recYdsExtraMm *= 1.07;
p.tags.push('🚀 QB Ném Sâu');
}
if (p.nflHabit === 'DEEP_THREAT' && !p.tags.length) p.tags.push('🎯 Biên Sâu');
else if (p.nflHabit === 'SLOT_POSSESSION' && !p.tags.length) p.tags.push('🛡️ Slot Chắc');
else if (p.nflHabit === 'PASS_CATCHING_RB' && !p.tags.length) p.tags.push('🧤 RB Bắt Bóng');
else if (p.nflHabit === 'BELLCOW_RB' && !p.tags.length) p.tags.push('🐂 Bellcow');
else if (p.nflHabit === 'BLOCKING_TE_TRAP') p.tags.push('🧱 TE Chặn Bóng');
const favHit = favTargetsList.find(ft => ft && ft.player && matchCoachPlayerNameV102(p.name, ft.player));
if (favHit) {
const fm = clamp(Number(favHit.mult) || 1.09, 1.03, 1.15);
recMm *= fm;
tdMm *= 1.08;
p.tags.push('⭐ Fav Target');
}
const fadeHit = fadeTargetsList.find(fd => fd && fd.player && matchCoachPlayerNameV102(p.name, fd.player));
if (fadeHit) {
const fdm = clamp(Number(fadeHit.mult) || 0.90, 0.84, 0.96);
recMm *= fdm;
p.tags.push('🧊 Ít Target');
}
if (rzVulturesList.some(vn => matchCoachPlayerNameV102(p.name, vn))) {
tdMm *= 1.18;
p.tags.push('🦅 RZ Vulture');
}
const rbBoost = (p.pos === 'RB' && activeRbs.length) ? (vacRush * 0.45 / activeRbs.length) : 0;
const recBoost = ((p.pos === 'WR' || p.pos === 'TE') && activeCatchers.length) ? (vacRec * 0.45 / activeCatchers.length) : 0;
const maxRushCap = (p.pos === 'QB' && ownOlCrisis) ? 1.26 : 1.18;
const effRushAttr = clamp(intelMod.roleBoost * rushMm, 0.82, maxRushCap);
const effRecAttr = clamp(intelMod.roleBoost * recMm, 0.82, 1.18);
const effRecYdsAttr = clamp(intelMod.roleBoost * recMm * recYdsExtraMm, 0.80, 1.20);
const effTdAttr = clamp(intelMod.roleBoost * tdMm, 0.78, 1.24);
p.rushYds = +(((p.baseRushYds || 0) + rbBoost) * gtdMult * effRushAttr).toFixed(1);
p.rushAtt = +(((p.baseRushAtt || 0) + rbBoost / 4.4) * gtdMult * effRushAttr).toFixed(1);
p.recYds = +(((p.baseRecYds || 0) + recBoost) * gtdMult * effRecYdsAttr).toFixed(1);
p.rec = +(((p.baseRec || 0) + recBoost / 11.2) * gtdMult * effRecAttr).toFixed(1);
p.td = +(((p.baseTd || 0) + (rbBoost + recBoost) / 150) * gtdMult * effTdAttr).toFixed(2);
p.tackles = +((p.baseTackles || 0) * gtdMult).toFixed(1);
const promoHit = rolePromosList.find(pr => pr && pr.player && matchCoachPlayerNameV102(p.name, pr.player));
if (promoHit) {
if (p.pos === 'RB' && promoHit.rushFloor !== null && promoHit.rushFloor >= 20) {
const rf = clamp(Number(promoHit.rushFloor), 20, 68) * gtdMult;
if (p.rushYds < rf) {
p.rushYds = +rf.toFixed(1);
p.rushAtt = +Math.max(p.rushAtt, rf / 4.4).toFixed(1);
}
}
if ((p.pos === 'WR' || p.pos === 'TE' || p.pos === 'RB') && (promoHit.recFloor !== null || promoHit.recYdsFloor !== null)) {
if (promoHit.recFloor !== null && promoHit.recFloor >= 1.5) {
p.rec = +Math.max(p.rec, clamp(Number(promoHit.recFloor), 1.5, 5.0) * gtdMult).toFixed(1);
}
if (promoHit.recYdsFloor !== null && promoHit.recYdsFloor >= 15) {
p.recYds = +Math.max(p.recYds, clamp(Number(promoHit.recYdsFloor), 15, 54) * gtdMult).toFixed(1);
}
}
p.tags.push(`🚀 Đôn ${promoHit.role || p.pos + '1'}`);
}
});
if (activeRbs.length > 0) {
const healthyStarterRb = activeRbs.find(r => r.starter && r.status === 'ACTIVE');
const healthyBackupRbs = activeRbs.filter(r => r !== healthyStarterRb && r.status === 'ACTIVE');
if (healthyStarterRb && healthyBackupRbs.length > 0) {
const topBackup = [...healthyBackupRbs].sort((a, b) => (b.rushYds || 0) - (a.rushYds || 0))[0];
if (topBackup && (topBackup.rushYds || 0) > (healthyStarterRb.rushYds || 0) * 1.15 && (healthyStarterRb.baseRushYds || 0) >= 22) {
const combYds = (healthyStarterRb.rushYds || 0) + (topBackup.rushYds || 0);
const combAtt = (healthyStarterRb.rushAtt || 0) + (topBackup.rushAtt || 0);
healthyStarterRb.rushYds = +(combYds * 0.58).toFixed(1);
healthyStarterRb.rushAtt = +(combAtt * 0.58).toFixed(1);
topBackup.rushYds = +(combYds * 0.42).toFixed(1);
topBackup.rushAtt = +(combAtt * 0.42).toFixed(1);
if (!topBackup.tags.some(tg => /RB1 Trở Lại/i.test(tg))) topBackup.tags.push('⚠️ RB1 Trở Lại');
}
}
if (healthyStarterRb && healthyBackupRbs.length > 0) {
const isBellcowRb1 = healthyStarterRb.nflHabit === 'BELLCOW_RB'
|| (healthyStarterRb.baseRushYds || 0) >= 55
|| (healthyStarterRb.baseRushAtt || 0) >= 13.5;
if (isBellcowRb1) {
let shiftedYds = 0, shiftedAtt = 0;
healthyBackupRbs.forEach(rb2 => {
const isTrueCommittee = (rb2.baseRushAtt || 0) >= 9.5 || (rb2.tags || []).some(tg => /Đôn RB1/i.test(String(tg || '')));
if (!isTrueCommittee && (rb2.rushYds || 0) > 6) {
const cutY = rb2.rushYds * 0.38;
const cutA = rb2.rushAtt * 0.38;
rb2.rushYds = +(rb2.rushYds - cutY).toFixed(1);
rb2.rushAtt = +(rb2.rushAtt - cutA).toFixed(1);
shiftedYds += cutY * 0.45;
shiftedAtt += cutA * 0.45;
}
});
if (shiftedYds > 0.5) {
healthyStarterRb.rushYds = +(healthyStarterRb.rushYds + shiftedYds).toFixed(1);
healthyStarterRb.rushAtt = +(healthyStarterRb.rushAtt + shiftedAtt).toFixed(1);
}
}
}
const effTgtPts = targetPts >= 10 ? targetPts : 21.5;
const rbRoomCap = clamp(
(92 + Math.max(0, effTgtPts - 18) * 1.75) * (0.86 + 0.14 * paceEnv) * (oppRunFunnel ? 1.06 : 1.0) * (ownWrDepleted ? 1.04 : 1.0) * (ownOlCrisis ? 0.96 : 1.0),
76,
122
);
const activeRbRushSum = activeRbs.reduce((s, r) => s + (r.rushYds || 0), 0);
if (activeRbRushSum > rbRoomCap) {
const sortedRbs = [...activeRbs].sort((a, b) => (b.starter ? 1 : 0) - (a.starter ? 1 : 0) || (b.rushYds || 0) - (a.rushYds || 0));
const rbScale = clamp(rbRoomCap / activeRbRushSum, 0.56, 1.0);
sortedRbs.forEach((rb, idx) => {
const extraRb2Trim = (idx >= 1 && sortedRbs[0].status === 'ACTIVE' && (sortedRbs[0].baseRushYds || 0) >= 62) ? 0.82 : 1.0;
const effSc = clamp(rbScale * extraRb2Trim, 0.46, 1.0);
rb.rushYds = +(rb.rushYds * effSc).toFixed(1);
rb.rushAtt = +(rb.rushAtt * effSc).toFixed(1);
});
const newRbSum = sortedRbs.reduce((s, r) => s + (r.rushYds || 0), 0);
if (newRbSum < rbRoomCap * 0.96 && sortedRbs[0]) {
const leadBump = Math.min(rbRoomCap - newRbSum, sortedRbs[0].rushYds * 0.10);
sortedRbs[0].rushYds = +(sortedRbs[0].rushYds + leadBump).toFixed(1);
sortedRbs[0].rushAtt = +(sortedRbs[0].rushAtt + leadBump / 4.4).toFixed(1);
}
}
activeRbs.forEach(rb => {
if ((rb.rushYds || 0) > 92.0) {
const oldY = rb.rushYds;
const cappedY = +(92.0 + (oldY - 92.0) * 0.36).toFixed(1);
const rRatio = cappedY / Math.max(1, oldY);
rb.rushYds = cappedY;
rb.rushAtt = +(rb.rushAtt * Math.pow(rRatio, 0.70)).toFixed(1);
}
});
}
const nflTeamHasGtd = actives.some(x => x.status === 'GTD');
actives.forEach(p => {
p.isFoulRisk = false;
const hasLagNfl = (
((p.basePassYds || 0) >= 170 && (p.passYds || 0) >= (p.basePassYds || 0) * 1.07) ||
((p.baseRushYds || 0) >= 28 && (p.rushYds || 0) >= (p.baseRushYds || 0) * 1.12) ||
((p.baseRecYds || 0) >= 25 && (p.recYds || 0) >= (p.baseRecYds || 0) * 1.12)
);
p.isPriceLag = !!hasLagNfl;
if (p.isPriceLag && !p.tags.includes('📈 Trễ Giá')) p.tags.push('📈 Trễ Giá');
p.isT30m = (p.status === 'GTD') || nflTeamHasGtd;
if (p.status === 'GTD' && !p.tags.includes('⏳ T-30m')) p.tags.push('⏳ T-30m');
});
}
teamArr.sort((a, b) => {
if ((a.status === 'OUT') !== (b.status === 'OUT')) return a.status === 'OUT' ? 1 : -1;
if (sport === 'NBA') return (b.pts + b.reb * 0.8 + b.ast * 1.1) - (a.pts + a.reb * 0.8 + a.ast * 1.1);
if (sport === 'NHL') return (b.sog * 1.4 + b.pts * 3) - (a.sog * 1.4 + a.pts * 3);
const nflPosOrd = (p) => {
const up = normNflPos(p.pos);
if (up === 'QB') return 0;
if (up === 'RB') return 1;
if (up === 'WR') return 2;
if (up === 'TE') return 3;
return 4;
};
const oDiff = nflPosOrd(a) - nflPosOrd(b);
if (oDiff !== 0) return oDiff;
return ((b.passYds * 0.5) + b.rushYds + b.recYds + b.tackles * 5) - ((a.passYds * 0.5) + a.rushYds + a.recYds + a.tackles * 5);
});
}
async function fetchBackendSimRoster(sport, teamAbbr) {
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const t = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 3800) : null;
try {
const res = await fetch(`/api/sim-roster?sport=${encodeURIComponent(sport)}&team=${encodeURIComponent(teamAbbr)}&fresh=1&_cb=${Date.now()}`, {
cache: 'no-store',
signal: ctrl ? ctrl.signal : undefined
});
if (!res.ok) return null;
const j = await res.json();
if (j && j.ok && (Array.isArray(j.players) || Array.isArray(j.goalies))) {
return {
players: Array.isArray(j.players) ? j.players : [],
goalies: Array.isArray(j.goalies) ? j.goalies : [],
verifiedActiveRoster: !!j.verifiedActiveRoster,
activeRosterNames: Array.isArray(j.activeRosterNames) ? j.activeRosterNames : []
};
}
} catch (e) {} finally {
if (t) clearTimeout(t);
}
return null;
}
function createDemoGameForSport(sport) {
if (sport === 'NHL') {
return {
league: 'NHL', gameKey: 'NHL:EDM@CAR', awayAbbr: 'EDM', homeAbbr: 'CAR',
awayName: 'Edmonton Oilers', homeName: 'Carolina Hurricanes',
awayRec: '16-10-2', homeRec: '19-7-1', timeStr: '7:00 PM CST',
spreadDetails: 'CAR -145', totalNum: 6.5, awayB2B: false, homeB2B: false,
homework: { awayOut: [], awayQ: [], homeOut: [], homeQ: [], scriptRead: 'Demo NHL (Chưa có lịch live — chọn ngày có trận ở góc trên).' },
_v37Proj: { adjAway: 3.1, adjHome: 3.4, modelTotal: 6.5, modelSpreadHome: -0.3, blowoutLevel: 'LOW', predScoreStr: 'EDM 3 - 3 CAR (OT)' }
};
}
if (sport === 'NFL') {
return {
league: 'NFL', gameKey: 'NFL:GB@CHI', awayAbbr: 'GB', homeAbbr: 'CHI',
awayName: 'Green Bay Packers', homeName: 'Chicago Bears',
awayRec: '9-3', homeRec: '8-4', timeStr: '12:00 PM CST',
spreadDetails: 'GB -2.5', totalNum: 46.5, awayB2B: false, homeB2B: false,
homework: { awayOut: [], awayQ: [], homeOut: [], homeQ: [], scriptRead: 'Demo NFL (Chưa có lịch live — chọn ngày có trận ở góc trên).' },
_v37Proj: { adjAway: 24.2, adjHome: 21.8, modelTotal: 46.0, modelSpreadHome: 2.4, blowoutLevel: 'LOW', predScoreStr: 'GB 24 - 22 CHI' }
};
}
return {
league: 'NBA', gameKey: 'NBA:SAS@MEM', awayAbbr: 'SAS', homeAbbr: 'MEM',
awayName: 'San Antonio Spurs', homeName: 'Memphis Grizzlies',
awayRec: '19-5', homeRec: '16-8', timeStr: '8:30 PM CST',
spreadDetails: 'SAS -8.5', totalNum: 217.5, awayB2B: false, homeB2B: false,
homework: { awayOut: [], awayQ: [], homeOut: [], homeQ: [], scriptRead: 'Demo NBA — đồng bộ Live để tải đúng trận hôm nay.' },
_v37Proj: { adjAway: 114.5, adjHome: 106.5, modelTotal: 221.0, modelSpreadHome: 8.0, blowoutLevel: 'MODERATE', predScoreStr: 'SAS 115 - 107 MEM' }
};
}
function extractPropsFromLegs(legs, gameObj) {
if (!Array.isArray(legs) || !legs.length || !gameObj) return [];
const gk = `${gameObj.league}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
const matching = legs.filter(l => {
if (!l) return false;
if (l.gameKey && l.gameKey === gk) return true;
if (l.teamAbbr && (l.teamAbbr === gameObj.awayAbbr || l.teamAbbr === gameObj.homeAbbr)) return true;
return false;
});
const out = [];
matching.forEach(l => {
if ((l.dir === 'OVER' || l.dir === 'UNDER') && l.lineVal !== null && l.subject) {
const side = (l.teamAbbr === gameObj.awayAbbr) ? 'away' : (l.teamAbbr === gameObj.homeAbbr ? 'home' : 'auto');
out.push({
id: l.id || ('p_' + Math.random().toString(36).slice(2, 8)),
player: (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject),
side,
metric: l.metric || 'PTS',
dir: l.dir,
line: Number(l.lineVal),
source: 'slip'
});
} else if (l.dir === 'GAME_TOTAL' && l.lineVal !== null) {
out.push({
id: l.id || ('gt_' + Math.random().toString(36).slice(2, 8)),
player: `${gameObj.awayAbbr} vs ${gameObj.homeAbbr}`,
side: 'game',
metric: 'GAME_TOTAL',
dir: l.totalDir || 'OVER',
line: Number(l.lineVal),
source: 'slip'
});
}
});
return out;
}
async function hydrateGameData(gameObj, legs = [], gamesHomework = [], opts = {}) {
const seq = ++simState.hydrateSeq;
const b = bridge();
const sport = gameObj.league || simState.sport;
const hwInit = gameObj.homework || {};
const p37Init = gameObj._v37Proj || null;
const gKeyNow = `${sport}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
simState.hwFactors = [];
simState.hwNotesText = '';
simState.activeAiHw = null;
if (!opts.batchMode) try {
simState.loadingRoster = true;
const needsClear = !simState.rosters.away.length || !simState.rosters.home.length || simState.hydratedGameKey !== gKeyNow || hasSyntheticRosters(simState.rosters);
if (needsClear) {
simState.rosters = { away: [], home: [] };
simState.mcResults = null;
simState.hydratedGameKey = '';
simState.props = extractPropsFromLegs(legs, gameObj);
simState.autoSourceTag = `⏳ Đang kéo chỉ số thật ESPN/NHL & toàn bộ Homework cho ${gameObj.awayAbbr} @ ${gameObj.homeAbbr}...`;
resetLiveGame();
}
renderAll();
} catch (initErr) {}
try {
let p37 = p37Init;
if (b && b.ensureGameV37Ready && !gameObj._isDemo) {
try {
p37 = await Promise.race([
b.ensureGameV37Ready(gameObj),
new Promise(res => setTimeout(() => res(p37Init), 4800))
]);
} catch (e) {}
}
if (seq !== simState.hydrateSeq) return;
const hw = gameObj.homework || {};
const hub = (b && b.getHubDB) ? b.getHubDB() : {};
const gk = `${sport}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
const curRSig = computeGameRosterSig(gameObj, sport);
let aiHw = !opts.forceAiHw
? ((gamesHomework || []).find(gh => gh && (gh.gameKey === gk || (normStr(gh.matchup).includes(normStr(gameObj.awayAbbr)) && normStr(gh.matchup).includes(normStr(gameObj.homeAbbr)))))
|| (b && b.getCachedGameHomework ? b.getCachedGameHomework(gk, gameObj.gameDate, curRSig) : null))
: null;
if ((!aiHw || opts.forceAiHw) && !gameObj._isDemo && !opts.skipAiHw && b && b.ensureGameHomework13Box && b.hasAiKeyReady && b.hasAiKeyReady()) {
if (!opts.batchMode) {
simState.autoSourceTag = `🧠 Bước 1/2: Đang lập Master Homework 13 BOX + Search Live + ${sport === 'NFL' ? 'Coach/QB Plan' : (sport === 'NHL' ? 'Line/Goalie Plan' : 'Coach Rotation Plan')} cho ${gameObj.awayAbbr} @ ${gameObj.homeAbbr}...`;
renderHeaderOnly();
}
try {
const singleHwCtrl = new AbortController();
const singleHwTimer = setTimeout(() => { try { singleHwCtrl.abort(); } catch (e) {} }, 22000);
const hwArr = await b.ensureGameHomework13Box([gameObj], {
force: !!opts.forceAiHw,
skipSearch: !!opts.skipSearch,
abortCtrl: singleHwCtrl,
getRosterSig: (gm, sp2) => computeGameRosterSig(gm, sp2)
}).catch(() => []).finally(() => clearTimeout(singleHwTimer));
if (seq !== simState.hydrateSeq) return;
const freshHit = (hwArr || []).find(gh => gh && gh.gameKey === gk)
|| (b.getCachedGameHomework ? b.getCachedGameHomework(gk, gameObj.gameDate, curRSig) : null);
if (freshHit) aiHw = freshHit;
} catch (e) {}
}
simState.activeAiHw = aiHw || null;
const roomAlerts = (b && b.getGameRoomAlerts) ? b.getGameRoomAlerts(gameObj) : (hw.positionalRoomAlerts || []);
const allIntel = (b && b.getIntelMemory) ? b.getIntelMemory() : [];
const gameIntel = allIntel.filter(it => {
if (!it || it.archived || String(it.sport || '').toUpperCase() !== sport) return false;
const hay = ` ${normStr(`${it.title || ''} ${it.summary || ''} ${(it.entities || []).join(' ')}`)} `;
return [gameObj.awayAbbr, gameObj.homeAbbr, gameObj.awayName, gameObj.homeName].filter(Boolean).some(tok => {
const nt = normStr(tok);
return nt.length <= 3 ? hay.includes(` ${nt} `) : hay.includes(nt);
});
});
let awayApiBundlePre = null;
let homeApiBundlePre = null;
if (hub.backendOnline && !gameObj._isDemo) {
try {
[awayApiBundlePre, homeApiBundlePre] = await Promise.all([
fetchBackendSimRoster(sport, gameObj.awayAbbr),
fetchBackendSimRoster(sport, gameObj.homeAbbr)
]);
} catch (e) {}
}
if (seq !== simState.hydrateSeq) return;
const lgAvg = sport === 'NBA' ? 227.6 : (sport === 'NHL' ? 6.16 : 44.8);
const rawModTot = (p37 && p37.modelTotal && Number.isFinite(p37.modelTotal)) ? Number(p37.modelTotal) : lgAvg;
const minTotBound = sport === 'NBA' ? 190 : (sport === 'NHL' ? 4.4 : 30);
const maxTotBound = sport === 'NBA' ? 265 : (sport === 'NHL' ? 8.2 : 64);
const modTot = clamp(rawModTot, minTotBound, maxTotBound);
simState.tuners.pace = clamp(+(modTot / lgAvg).toFixed(2), 0.86, 1.15);
simState.tuners.basePace = simState.tuners.pace;
const std = (hub.espnStandings && hub.espnStandings[sport] && hub.espnStandings[sport].data) || {};
const aCanon = canonTeam(sport, gameObj.awayAbbr);
const hCanon = canonTeam(sport, gameObj.homeAbbr);
const aSeasonOppg = std[aCanon]?.oppg || std[gameObj.awayAbbr]?.oppg || gameObj.awayMetrics?.allowed || (lgAvg / 2);
const hSeasonOppg = std[hCanon]?.oppg || std[gameObj.homeAbbr]?.oppg || gameObj.homeMetrics?.allowed || (lgAvg / 2);
const aSchedPre = p37 && p37.teamSchedules && (p37.teamSchedules[gameObj.awayAbbr] || p37.teamSchedules[aCanon]);
const hSchedPre = p37 && p37.teamSchedules && (p37.teamSchedules[gameObj.homeAbbr] || p37.teamSchedules[hCanon]);
const aOppg = (sport === 'NFL' && aSchedPre && Number.isFinite(aSchedPre.l5Ga) && aSchedPre.l5Ga > 6)
? (0.72 * aSeasonOppg + 0.28 * aSchedPre.l5Ga)
: aSeasonOppg;
const hOppg = (sport === 'NFL' && hSchedPre && Number.isFinite(hSchedPre.l5Ga) && hSchedPre.l5Ga > 6)
? (0.72 * hSeasonOppg + 0.28 * hSchedPre.l5Ga)
: hSeasonOppg;
const defLo = sport === 'NFL' ? 0.86 : 0.88;
const defHi = sport === 'NFL' ? 1.10 : 1.14;
simState.tuners.awayDef = clamp(+((lgAvg / 2) / Math.max(1, aOppg)).toFixed(2), defLo, defHi);
simState.tuners.baseAwayDef = simState.tuners.awayDef;
simState.tuners.homeDef = clamp(+((lgAvg / 2) / Math.max(1, hOppg)).toFixed(2), defLo, defHi);
simState.tuners.baseHomeDef = simState.tuners.homeDef;
const sideMin = sport === 'NBA' ? 92 : (sport === 'NHL' ? 1.85 : 10);
const sideMax = sport === 'NBA' ? 140 : (sport === 'NHL' ? 4.45 : 40);
let rawAwayTgt = (p37 && Number.isFinite(p37.adjAway) && p37.adjAway > 0) ? p37.adjAway : (modTot / 2);
let rawHomeTgt = (p37 && Number.isFinite(p37.adjHome) && p37.adjHome > 0) ? p37.adjHome : (modTot / 2);
{
const mktTotRaw = Number(gameObj.totalNum) || 0;
let mktSpreadHomeVal = (p37 && typeof p37.marketSpreadHome === 'number') ? p37.marketSpreadHome : null;
if (mktSpreadHomeVal === null && gameObj.spreadDetails) {
const spM = String(gameObj.spreadDetails).match(/^([A-Z0-9]{2,4})\s*([+-]?\d+(?:\.\d+)?)$/);
if (spM) {
const favAb = canonTeam(sport, spM[1]);
const spNum = parseFloat(spM[2]);
if (sport !== 'NHL' && Number.isFinite(spNum) && Math.abs(spNum) <= 35) {
mktSpreadHomeVal = (favAb === hCanon) ? spNum : -spNum;
}
}
}
if (sport === 'NBA') {
let curTot = rawAwayTgt + rawHomeTgt;
let curSpH = rawAwayTgt - rawHomeTgt; // negative = home fav
if (mktTotRaw >= 180 && mktTotRaw <= 265) {
curTot = clamp(0.68 * mktTotRaw + 0.32 * curTot, mktTotRaw - 4.0, mktTotRaw + 4.0);
} else {
curTot = clamp(curTot, 208, 250);
}
if (mktSpreadHomeVal !== null && Math.abs(mktSpreadHomeVal) <= 24) {
curSpH = clamp(0.60 * mktSpreadHomeVal + 0.40 * curSpH, mktSpreadHomeVal - 3.8, mktSpreadHomeVal + 3.8);
} else {
curSpH = clamp(curSpH, -13.5, 13.5);
}
rawAwayTgt = (curTot + curSpH) / 2;
rawHomeTgt = (curTot - curSpH) / 2;
simState.tuners.pace = clamp(+(curTot / lgAvg).toFixed(2), 0.90, 1.13);
simState.tuners.basePace = simState.tuners.pace;
} else if (sport === 'NHL') {
let curTot = rawAwayTgt + rawHomeTgt;
let curDiffH = rawHomeTgt - rawAwayTgt; // positive = home better
if (mktTotRaw >= 4.5 && mktTotRaw <= 8.5) {
curTot = clamp(0.60 * mktTotRaw + 0.40 * curTot, mktTotRaw - 0.65, mktTotRaw + 0.65);
} else {
curTot = clamp(curTot, 5.2, 7.2);
}
let mktHomeProb = null;
const aMl = Number(gameObj.awayML);
const hMl = Number(gameObj.homeML);
if (Number.isFinite(aMl) && Number.isFinite(hMl) && Math.abs(aMl) >= 100 && Math.abs(hMl) >= 100) {
const pA = aMl < 0 ? (-aMl / (-aMl + 100)) : (100 / (aMl + 100));
const pH = hMl < 0 ? (-hMl / (-hMl + 100)) : (100 / (hMl + 100));
mktHomeProb = pH / Math.max(0.01, pA + pH);
} else if (gameObj.spreadDetails) {
const mlM = String(gameObj.spreadDetails).match(/^([A-Z0-9]{2,4})\s*([+-]\d{3,4})$/);
if (mlM) {
const favAb = canonTeam('NHL', mlM[1]);
const mlVal = parseInt(mlM[2], 10);
const rawP = mlVal < 0 ? (-mlVal / (-mlVal + 100)) : (100 / (mlVal + 100));
const noVigP = clamp(0.5 + (rawP - 0.5) * 0.90, 0.25, 0.75);
mktHomeProb = (favAb === hCanon) ? noVigP : (1 - noVigP);
}
}
if (mktHomeProb !== null) {
const mktGoalDiff = clamp((mktHomeProb - 0.5) * 2.8, -1.05, 1.05);
curDiffH = clamp(0.60 * mktGoalDiff + 0.40 * curDiffH, mktGoalDiff - 0.40, mktGoalDiff + 0.40);
}
curDiffH = clamp(curDiffH, -1.05, 1.05);
rawHomeTgt = (curTot + curDiffH) / 2;
rawAwayTgt = (curTot - curDiffH) / 2;
simState.tuners.pace = clamp(+(curTot / lgAvg).toFixed(2), 0.90, 1.12);
simState.tuners.basePace = simState.tuners.pace;
} else if (sport === 'NFL') {
let curTot = rawAwayTgt + rawHomeTgt;
let curSpH = rawAwayTgt - rawHomeTgt;
if (mktTotRaw >= 26 && mktTotRaw <= 65) {
curTot = clamp(0.55 * mktTotRaw + 0.45 * curTot, mktTotRaw - 4.5, mktTotRaw + 4.5);
}
if (mktSpreadHomeVal !== null && Math.abs(mktSpreadHomeVal) <= 21) {
curSpH = clamp(0.55 * mktSpreadHomeVal + 0.45 * curSpH, mktSpreadHomeVal - 3.5, mktSpreadHomeVal + 3.5);
}
rawAwayTgt = (curTot + curSpH) / 2;
rawHomeTgt = (curTot - curSpH) / 2;
}
}
simState.tuners.awayTargetPts = clamp(+rawAwayTgt.toFixed(2), sideMin, sideMax);
simState.tuners.homeTargetPts = clamp(+rawHomeTgt.toFixed(2), sideMin, sideMax);
simState.tuners.baseAwayTargetPts = simState.tuners.awayTargetPts;
simState.tuners.baseHomeTargetPts = simState.tuners.homeTargetPts;
if (opts.playoffPace && sport === 'NBA') {
simState.tuners.pace = clamp(+(simState.tuners.basePace * 0.92).toFixed(2), 0.78, 1.12);
simState.tuners.awayDef = clamp(+(simState.tuners.baseAwayDef * 1.03).toFixed(2), 0.88, 1.20);
simState.tuners.homeDef = clamp(+(simState.tuners.baseHomeDef * 1.03).toFixed(2), 0.88, 1.20);
}
const aiCoachPlan = (sport !== 'NFL' && aiHw && aiHw.coachPlan && typeof aiHw.coachPlan === 'object') ? aiHw.coachPlan : null;
if (aiCoachPlan && Number.isFinite(Number(aiCoachPlan.paceDelta)) && Math.abs(Number(aiCoachPlan.paceDelta)) >= 0.01) {
const maxPd = sport === 'NHL' ? 0.03 : 0.02;
const pDelta = clamp(Number(aiCoachPlan.paceDelta), -maxPd, maxPd);
simState.tuners.pace = clamp(+(simState.tuners.pace + pDelta).toFixed(2), 0.85, 1.15);
}
simState.tuners.rvDeltaAway = 0;
simState.tuners.rvDeltaHome = 0;
simState.tuners.blowoutQ4 = true;
const reconcileNhlGoalieSlot = (hwGoalie, p37SvPct, apiBundle) => {
const slot = { name: (hwGoalie && hwGoalie.goalie) || '', svPct: p37SvPct || null, gaa: null };
const apiG = (apiBundle && Array.isArray(apiBundle.goalies)) ? apiBundle.goalies : [];
if (apiG.length) {
const matched = slot.name
? apiG.find(gx => (canonName(gx.name) || normStr(gx.name)) === (canonName(slot.name) || normStr(slot.name)))
: null;
const picked = matched || ((apiBundle.verifiedActiveRoster && slot.name) ? apiG[0] : (slot.name ? null : apiG[0]));
if (picked) {
slot.name = picked.name;
if (picked.svPct) slot.svPct = picked.svPct;
if (picked.gaa) slot.gaa = picked.gaa;
}
}
return slot;
};
simState.tuners.awayGoalie = sport === 'NHL'
? reconcileNhlGoalieSlot(hw.awayGoalie, p37 && p37.awayGoalieSvPct, awayApiBundlePre)
: { name: '', svPct: null, gaa: null };
simState.tuners.homeGoalie = sport === 'NHL'
? reconcileNhlGoalieSlot(hw.homeGoalie, p37 && p37.homeGoalieSvPct, homeApiBundlePre)
: { name: '', svPct: null, gaa: null };
simState.tuners.outGoalies = { away: [], home: [] };
simState.tuners.awayGoalieInjury = roomAlerts.some(a => a.team === gameObj.awayAbbr && a.tag === 'NHL_GOALIE_INJURY');
simState.tuners.homeGoalieInjury = roomAlerts.some(a => a.team === gameObj.homeAbbr && a.tag === 'NHL_GOALIE_INJURY');
if (sport === 'NHL') {
const aHasRealSv = !!(simState.tuners.awayGoalie && simState.tuners.awayGoalie.svPct);
const hHasRealSv = !!(simState.tuners.homeGoalie && simState.tuners.homeGoalie.svPct);
const aPen = (!aHasRealSv && simState.tuners.awayGoalieInjury) ? -0.03 : 0;
const hPen = (!hHasRealSv && simState.tuners.homeGoalieInjury) ? -0.03 : 0;
simState.tuners.awayDef = clamp(+(simState.tuners.awayDef + aPen).toFixed(2), 0.88, 1.12);
simState.tuners.homeDef = clamp(+(simState.tuners.homeDef + hPen).toFixed(2), 0.88, 1.12);
simState.tuners.baseAwayDef = simState.tuners.awayDef;
simState.tuners.baseHomeDef = simState.tuners.homeDef;
}
simState.tuners.awayForm = (p37 && p37.teamSchedules && p37.teamSchedules[gameObj.awayAbbr]) || null;
simState.tuners.homeForm = (p37 && p37.teamSchedules && p37.teamSchedules[gameObj.homeAbbr]) || null;
simState.tuners.blitzStar = (aiHw && /blitz|double[\s-]*team|box[\s-]*and[\s-]*one|kèm rát|kèm chặt|khóa chặt|vây|đóng hộp/i.test(`${aiHw.boxSchemeMatchup || ''} ${aiHw.boxCoachAndRotation || ''} ${aiHw.boxGameScript || ''}`)) ? 0.5 : 0;
simState.tuners.tightRef = false;
simState.tuners.weatherPassMult = (p37 && p37.weather && p37.weather.passMult) ? p37.weather.passMult : 1.0;
simState.tuners.weatherRushMult = (p37 && p37.weather && p37.weather.rushMult) ? p37.weather.rushMult : 1.0;
simState.tuners.weatherLabel = (p37 && p37.weather && p37.weather.compactTag) ? p37.weather.compactTag : '';
simState.tuners.nflOlCrisisAway = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.awayAbbr && a.tag === 'NFL_OL_CRISIS');
simState.tuners.nflOlCrisisHome = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.homeAbbr && a.tag === 'NFL_OL_CRISIS');
simState.tuners.nflWrDepletedAway = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.awayAbbr && a.tag === 'NFL_WR_DEPLETED');
simState.tuners.nflWrDepletedHome = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.homeAbbr && a.tag === 'NFL_WR_DEPLETED');
simState.tuners.awayQbHabit = (sport === 'NFL' && p37 && p37.teamQbHabitMap) ? (p37.teamQbHabitMap[gameObj.awayAbbr] || null) : null;
simState.tuners.homeQbHabit = (sport === 'NFL' && p37 && p37.teamQbHabitMap) ? (p37.teamQbHabitMap[gameObj.homeAbbr] || null) : null;
simState.tuners.nflRunFunnelAway = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.awayAbbr && a.tag === 'NFL_INTERIOR_RUN_FUNNEL');
simState.tuners.nflRunFunnelHome = (sport === 'NFL') && roomAlerts.some(a => a.team === gameObj.homeAbbr && a.tag === 'NFL_INTERIOR_RUN_FUNNEL');
const detectNewPlaycallerV1059 = (tmAbbr, tmName, sideKey) => {
if (sport !== 'NFL') return false;
const qp = aiHw && aiHw.qbPlan;
if (qp && ((sideKey === 'away' && qp.newPlaycallerAway) || (sideKey === 'home' && qp.newPlaycallerHome))) return true;
const npRe = /\b(fired\s+oc|new\s+oc|new\s+play[\s-]?caller|interim\s+(?:oc|hc)|play[\s-]?calling\s+change|takes?\s+over\s+play[\s-]?calling|took\s+over\s+play[\s-]?calling|sa\s+thải\s+oc|đổi\s+oc|gọi\s+bài\s+mới|hlv\s+gọi\s+bài\s+mới|tạm\s+quyền)\b/i;
const tmToks = [tmAbbr, tmName, ...(String(tmName || '').split(/\s+/).slice(-1))].map(normStr).filter(x => x.length >= 2);
const matchesTeam = (rawTxt) => {
const nt = ` ${normStr(rawTxt)} `;
return tmToks.some(tk => tk.length <= 3 ? nt.includes(` ${tk} `) : nt.includes(tk));
};
const aiBlob = `${aiHw?.boxEnvAndInjuries || ''} ${aiHw?.boxCoachAndRotation || ''} ${aiHw?.boxGameScript || ''}`;
if (aiBlob && npRe.test(aiBlob)) {
const segs = aiBlob.split(/[.|;\n]+/);
if (segs.some(sg => npRe.test(sg) && matchesTeam(sg))) return true;
}
if (gameIntel.some(it => {
const txt = `${it.title || ''} ${it.summary || ''} ${(it.entities || []).join(' ')}`;
return npRe.test(txt) && matchesTeam(txt);
})) return true;
return false;
};
simState.tuners.newPlaycallerAway = detectNewPlaycallerV1059(gameObj.awayAbbr, gameObj.awayName, 'away');
simState.tuners.newPlaycallerHome = detectNewPlaycallerV1059(gameObj.homeAbbr, gameObj.homeName, 'home');
if (sport === 'NFL') {
const schemeTxt = normStr((aiHw && aiHw.boxSchemeMatchup) || '');
const calcSplitDef = (tmAbbr, baseDefVal) => {
let rushD = baseDefVal;
let passD = baseDefVal;
if (roomAlerts.some(a => a.team === tmAbbr && a.tag === 'NFL_INTERIOR_RUN_FUNNEL')) rushD -= 0.07;
if (roomAlerts.some(a => a.team === tmAbbr && a.tag === 'NFL_MIDDLE_CHECKDOWN_FUNNEL')) passD -= 0.05;
const tmLow = normStr(tmAbbr);
if (schemeTxt && schemeTxt.includes(tmLow)) {
if (/(?:top|elite|strong|#1|#2|#3|#4|#5|tough|stout|chặt|cứng)\s*(?:run|rushing|chạy)/i.test(schemeTxt)) rushD += 0.05;
if (/(?:weak|soft|bottom|poor|depleted|hở|mỏng)\s*(?:secondary|cb|pass|passing|biên|ném)/i.test(schemeTxt)) passD -= 0.05;
}
return {
rushDef: clamp(+rushD.toFixed(2), 0.84, 1.12),
passDef: clamp(+passD.toFixed(2), 0.84, 1.12)
};
};
const aSplit = calcSplitDef(gameObj.awayAbbr, simState.tuners.awayDef);
const hSplit = calcSplitDef(gameObj.homeAbbr, simState.tuners.homeDef);
simState.tuners.awayRushDef = aSplit.rushDef;
simState.tuners.awayPassDef = aSplit.passDef;
simState.tuners.homeRushDef = hSplit.rushDef;
simState.tuners.homePassDef = hSplit.passDef;
} else {
simState.tuners.awayRushDef = simState.tuners.awayDef;
simState.tuners.awayPassDef = simState.tuners.awayDef;
simState.tuners.homeRushDef = simState.tuners.homeDef;
simState.tuners.homePassDef = simState.tuners.homeDef;
}
const factors = [];
if (p37 && p37.predScoreStr) factors.push({ text: `🎯 Model: ${p37.predScoreStr} (Tot ${p37.modelTotal})`, cls: 'hot' });
if (gameObj.awayB2B) factors.push({ text: `⚡ ${gameObj.awayAbbr} Road B2B`, cls: 'warn' });
if (gameObj.homeB2B) factors.push({ text: `⚡ ${gameObj.homeAbbr} B2B`, cls: 'warn' });
const totOuts = (hw.awayOut || []).length + (hw.homeOut || []).length;
if (totOuts > 0) factors.push({ text: `🏥 ${totOuts} ca OUT (${gameObj.awayAbbr}:${(hw.awayOut || []).length} / ${gameObj.homeAbbr}:${(hw.homeOut || []).length})`, cls: 'warn' });
const seenAlertKeys = new Set();
roomAlerts.forEach(a => {
const ak = `${a.team || ''}:${a.tag || ''}`;
if (seenAlertKeys.has(ak) || seenAlertKeys.size >= 3) return;
seenAlertKeys.add(ak);
factors.push({ text: `🔥 ${a.team ? a.team + ' ' : ''}${a.tag}`, cls: 'hot' });
});
if (gameIntel.length) factors.push({ text: `🧠 ${gameIntel.length} tin 5 Hộc khớp trận`, cls: 'hot' });
if (sport === 'NBA' && aiCoachPlan) {
const aD = Number(aiCoachPlan.awayRotationDepth) || 9;
const hD = Number(aiCoachPlan.homeRotationDepth) || 9;
const mCnt = Array.isArray(aiCoachPlan.minuteShifts) ? aiCoachPlan.minuteShifts.length : 0;
const qCnt = Array.isArray(aiCoachPlan.staggerQ1) ? aiCoachPlan.staggerQ1.length : 0;
factors.push({ text: `🎙️ Coach Brain: ${aD}/${hD} người${mCnt ? ` · ${mCnt} chỉnh phút` : ''}${qCnt ? ` · ${qCnt} Stagger Q1` : ''}`, cls: 'hot' });
} else if (sport === 'NHL' && aiCoachPlan && Array.isArray(aiCoachPlan.usageShifts) && aiCoachPlan.usageShifts.length) {
factors.push({ text: `🏒 Line Shifts: ${aiCoachPlan.usageShifts.length} chỉnh line/PP`, cls: 'hot' });
}
if (sport === 'NFL' && (simState.tuners.awayQbHabit || simState.tuners.homeQbHabit)) {
const fmtQb = (ab, qh) => {
if (!qh || !qh.name) return `${ab}: ?`;
const stTag = qh.isRusher ? 'Chạy' : (qh.isCheckdown ? 'Checkdown' : (qh.isDeepGun ? 'Ném sâu' : (qh.isLowPassVol ? 'Ít ném' : 'Pocket')));
return `${ab} ${shortInitialName(qh.name)} (${stTag}${qh.isTurnoverProne ? '·⚠️INT' : ''})`;
};
factors.push({ text: `🏈 QB: ${fmtQb(gameObj.awayAbbr, simState.tuners.awayQbHabit)} vs ${fmtQb(gameObj.homeAbbr, simState.tuners.homeQbHabit)}`, cls: 'hot' });
}
const aiQbPlan = (aiHw && aiHw.qbPlan && typeof aiHw.qbPlan === 'object') ? aiHw.qbPlan : null;
if (aiHw) {
factors.push({ text: `📘 13 BOX AI${aiHw._usedSearch ? '+Search' : ''} → Đã bơm vào Sim`, cls: 'hot' });
} else if (b && b.hasAiKeyReady && !b.hasAiKeyReady()) {
factors.push({ text: '⚠️ Chưa gắn Gemini Key (Chỉ chạy Tầng 1)', cls: 'warn' });
}
if (aiQbPlan && ((aiQbPlan.favTargets && aiQbPlan.favTargets.length) || (aiQbPlan.redZoneVultures && aiQbPlan.redZoneVultures.length) || (aiQbPlan.rolePromotions && aiQbPlan.rolePromotions.length))) {
factors.push({ text: `🎯 QB Plan: ${aiQbPlan.favTargets?.length || 0} Fav${aiQbPlan.redZoneVultures?.length ? ` · ${aiQbPlan.redZoneVultures.length} RZ` : ''}${aiQbPlan.rolePromotions?.length ? ` · ${aiQbPlan.rolePromotions.length} Đôn vai` : ''}`, cls: 'hot' });
}
if (simState.tuners.newPlaycallerAway) factors.push({ text: `⚡ ${gameObj.awayAbbr} NEW_PLAYCALLER (Gỡ Ít Ném · Mở SD)`, cls: 'hot' });
if (simState.tuners.newPlaycallerHome) factors.push({ text: `⚡ ${gameObj.homeAbbr} NEW_PLAYCALLER (Gỡ Ít Ném · Mở SD)`, cls: 'hot' });
if (simState.tuners.weatherLabel) factors.push({ text: `🌦️ ${simState.tuners.weatherLabel}`, cls: '' });
simState.hwFactors = factors;
const hwLines = [];
if (aiHw) {
if (aiHw.boxEnvAndInjuries) hwLines.push(`🏥 ${aiHw.boxEnvAndInjuries}`);
if (aiHw.boxSchemeMatchup) hwLines.push(`♟️ ${aiHw.boxSchemeMatchup}`);
if (aiHw.boxCoachAndRotation) hwLines.push(`🎙️ ${aiHw.boxCoachAndRotation}`);
if (aiHw.boxGameScript) hwLines.push(`🎬 ${aiHw.boxGameScript}`);
} else if (hw.scriptRead) {
hwLines.push(`📖 ${hw.scriptRead}`);
}
if (roomAlerts.length) hwLines.push(`🚨 ${roomAlerts.map(a => a.read).join(' · ')}`);
simState.hwNotesText = hwLines.join(' | ');
const buildRealSide = async (side, teamAbbr, oppAbbr, outsArr, qArr, targetPts, preApiBundle = null) => {
const rosterMap = (p37 && p37.teamRosters && p37.teamRosters[teamAbbr]) || null;
const apiBundle = preApiBundle || ((hub.backendOnline && !gameObj._isDemo) ? await fetchBackendSimRoster(sport, teamAbbr) : null);
const apiVerifiedRoster = !!(apiBundle && apiBundle.verifiedActiveRoster && Array.isArray(apiBundle.activeRosterNames) && apiBundle.activeRosterNames.length >= 8);
const apiActiveSet = new Set(
(apiBundle && Array.isArray(apiBundle.activeRosterNames) ? apiBundle.activeRosterNames : [])
.flatMap(nm => [normStr(nm), canonName(nm)])
.filter(Boolean)
);
const hasEspnActiveRoster = !!(rosterMap && Object.keys(rosterMap).length >= 10);
const isOnApiActiveRoster = (nm) => !apiVerifiedRoster || apiActiveSet.has(normStr(nm)) || apiActiveSet.has(canonName(nm));
const isOnEspnRoster = (nm) => !hasEspnActiveRoster || !!resolveRosterPlayerV37(nm, rosterMap);
const isOnLiveActiveRoster = (nm) => {
if (apiVerifiedRoster) return isOnApiActiveRoster(nm);
if (hasEspnActiveRoster) return isOnEspnRoster(nm);
return true;
};
const dedupeArrByCanon = (arr) => {
const sc = new Set();
return (arr || []).filter(x => {
if (!x || !x.name) return false;
if (!x._manual && !isOnLiveActiveRoster(x.name)) return false;
const ck = canonName(x.name) || normStr(x.name);
if (!ck || sc.has(ck)) return false;
sc.add(ck);
return true;
});
};
const cleanOutsArr = dedupeArrByCanon(outsArr);
const cleanQArr = dedupeArrByCanon(qArr);
const outSet = new Set(cleanOutsArr.flatMap(x => [normStr(x.name), canonName(x.name)]).filter(Boolean));
const gtdSet = new Set(cleanQArr.flatMap(x => [normStr(x.name), canonName(x.name)]).filter(Boolean));
const candMap = new Map(); // canonKey -> { name, pos, starter, line, pp1, apiAvgs, status }
const upsertCand = (name, info = {}) => {
const k = normStr(name);
const ck = canonName(name) || k;
if (!ck || ck.length < 3) return;
const isOutHit = outSet.has(k) || outSet.has(ck);
const isGtdHit = !isOutHit && (gtdSet.has(k) || gtdSet.has(ck));
const prev = candMap.get(ck);
if (!prev) {
candMap.set(ck, {
name,
team: info.team || teamAbbr,
pos: info.pos || '',
athleteId: info.athleteId || '',
starter: !!info.starter,
confirmed: !!info.confirmed,
line: info.line || '',
pp1: !!info.pp1,
verifiedActiveRoster: !!info.verifiedActiveRoster,
newlyAcquired: !!info.newlyAcquired,
fromSlip: !!info.fromSlip,
apiAvgs: info.apiAvgs || null,
status: isOutHit ? 'OUT' : (isGtdHit ? 'GTD' : (info.status || 'ACTIVE'))
});
} else {
if (info.starter) prev.starter = true;
if (info.confirmed) prev.confirmed = true;
if (info.verifiedActiveRoster) prev.verifiedActiveRoster = true;
if (info.newlyAcquired) prev.newlyAcquired = true;
if (info.fromSlip) prev.fromSlip = true;
if (info.team) prev.team = info.team;
if (info.pos && !prev.pos) prev.pos = info.pos;
if (info.athleteId && !prev.athleteId) prev.athleteId = info.athleteId;
if (info.line && !prev.line) prev.line = info.line;
if (info.pp1) prev.pp1 = true;
if (info.apiAvgs && Object.keys(info.apiAvgs).length) prev.apiAvgs = info.apiAvgs;
}
};
const isNhlGoalieCand = (nm, posStr) => {
if (sport !== 'NHL') return false;
if (String(posStr || '').toUpperCase() === 'G') return true;
const rHit = rosterMap ? resolveRosterPlayerV37(nm, rosterMap) : null;
if (rHit && String(rHit.pos || '').toUpperCase() === 'G') return true;
const listedG = side === 'away' ? (simState.tuners.awayGoalie?.name || hw.awayGoalie?.goalie) : (simState.tuners.homeGoalie?.name || hw.homeGoalie?.goalie);
if (listedG && normStr(listedG) === normStr(nm)) return true;
return false;
};
if (apiBundle) {
const apiPlayers = Array.isArray(apiBundle) ? apiBundle : (Array.isArray(apiBundle.players) ? apiBundle.players : []);
const apiGoalies = Array.isArray(apiBundle.goalies) ? apiBundle.goalies : [];
if (sport === 'NHL' && apiGoalies.length) {
const gSlot = side === 'away' ? simState.tuners.awayGoalie : simState.tuners.homeGoalie;
const matchedG = (gSlot && gSlot.name)
? (apiGoalies.find(gx => (canonName(gx.name) || normStr(gx.name)) === (canonName(gSlot.name) || normStr(gSlot.name))) || apiGoalies[0])
: apiGoalies[0];
if (matchedG && gSlot) {
if (!gSlot.name) gSlot.name = matchedG.name;
if (matchedG.svPct && !gSlot.svPct) gSlot.svPct = matchedG.svPct;
if (matchedG.gaa) gSlot.gaa = matchedG.gaa;
}
}
let nflApiDefCnt = 0;
const orderedApiPlayers = sport === 'NFL'
? [...apiPlayers.filter(rp => isNflOffSkillPos(rp.pos)), ...apiPlayers.filter(rp => isNflDefTacklerPos(rp.pos))]
: apiPlayers;
orderedApiPlayers.forEach(rp => {
if (isNhlGoalieCand(rp.name, rp.pos)) return;
if (sport === 'NFL' && isNflDefTacklerPos(rp.pos)) {
if (nflApiDefCnt >= 4) return;
nflApiDefCnt += 1;
}
if (rp.team && canonTeam(sport, rp.team) !== canonTeam(sport, teamAbbr)) return;
if (!rp.verifiedActiveRoster && !isOnLiveActiveRoster(rp.name)) return;
upsertCand(rp.name, {
team: rp.team || teamAbbr,
pos: sport === 'NFL' ? normNflPos(rp.pos) : rp.pos,
athleteId: rp.athleteId || '',
starter: !!rp.starter, confirmed: !!rp.confirmed, line: rp.line, pp1: !!rp.pp1,
verifiedActiveRoster: !!rp.verifiedActiveRoster,
newlyAcquired: !!rp.newlyAcquired,
apiAvgs: (rp.avgs && Object.keys(rp.avgs).length) ? rp.avgs : null
});
});
}
const dcObjPre = (sport === 'NFL' && p37 && p37.teamDepthCharts) ? p37.teamDepthCharts[teamAbbr] : null;
const dcHealthyQb1 = (() => {
if (!dcObjPre) return '';
const qList = [];
const seenQ = new Set();
const pushQ = (s) => {
if (!s || !s.name || normNflPos(s.posGroup || s.slotPos) !== 'QB') return;
const qk = normStr(s.name);
const qck = canonName(s.name);
if (!qk || seenQ.has(qck || qk)) return;
seenQ.add(qck || qk);
if (outSet.has(qk) || (qck && outSet.has(qck))) return;
if (!isOnLiveActiveRoster(s.name)) return;
qList.push({ name: s.name, rank: Number(s.rank || 9) });
};
(dcObjPre.offStarters || []).forEach(pushQ);
Object.values(dcObjPre.byName || {}).forEach(pushQ);
qList.sort((a, b) => a.rank - b.rank);
return (qList[0] && qList[0].rank <= 2) ? qList[0].name : '';
})();
const habitNflQbName = (sport === 'NFL' && p37 && p37.teamQbHabitMap && p37.teamQbHabitMap[teamAbbr] && p37.teamQbHabitMap[teamAbbr].name)
? p37.teamQbHabitMap[teamAbbr].name
: '';
const verifiedNflQbName = dcHealthyQb1 || habitNflQbName;
if (sport === 'NBA' && hub.nbaStarters) {
Object.values(hub.nbaStarters).filter(s => s && canonTeam('NBA', s.team) === canonTeam('NBA', teamAbbr)).forEach(s => {
if (!isOnLiveActiveRoster(s.name)) return;
upsertCand(s.name, { team: teamAbbr, pos: s.pos || 'F', starter: true, confirmed: !!s.confirmed });
});
} else if (sport === 'NHL' && hub.nhlLines) {
Object.values(hub.nhlLines).filter(s => s && canonTeam('NHL', s.team) === canonTeam('NHL', teamAbbr) && /^(L1|L2|L3|D1|D2)$/.test(s.line || '') && !isNhlGoalieCand(s.name, s.pos)).slice(0, 14).forEach(s => {
if (!isOnLiveActiveRoster(s.name)) return;
const isPp1Hit = !!(hub.nhlPP1 && (hub.nhlPP1[normStr(s.name)] || hub.nhlPP1[canonName(s.name)]));
upsertCand(s.name, { team: teamAbbr, pos: s.pos || 'F', starter: /^(L1|L2|D1)$/.test(s.line || ''), line: s.line, pp1: isPp1Hit });
});
} else if (sport === 'NFL') {
if (verifiedNflQbName && isOnLiveActiveRoster(verifiedNflQbName)) {
upsertCand(verifiedNflQbName, { team: teamAbbr, pos: 'QB', starter: true, confirmed: true });
}
const dcObj = p37 && p37.teamDepthCharts && p37.teamDepthCharts[teamAbbr];
if (dcObj) {
(dcObj.offStarters || []).slice(0, 10).forEach(s => {
if (!isOnLiveActiveRoster(s.name)) return;
upsertCand(s.name, { team: teamAbbr, pos: normNflPos(s.posGroup || s.slotPos), starter: true });
});
const seenDc = new Set();
let dcDefCnt = 0;
Object.values(dcObj.byName || {}).forEach(s => {
if (!s || !s.name) return;
const dck = canonName(s.name) || normStr(s.name);
if (!dck || seenDc.has(dck) || !isOnLiveActiveRoster(s.name)) return;
seenDc.add(dck);
const gPos = normNflPos(s.posGroup || s.slotPos);
if (isNflOffSkillPos(gPos) && s.rank <= 2) {
upsertCand(s.name, { team: teamAbbr, pos: gPos, starter: s.rank === 1 });
} else if (isNflDefTacklerPos(gPos) && s.rank === 1 && dcDefCnt < 4) {
dcDefCnt += 1;
upsertCand(s.name, { team: teamAbbr, pos: gPos, starter: true });
}
});
}
}
(legs || []).filter(l => {
if (!l || l.dir === 'TEAM' || l.dir === 'GAME_TOTAL' || l.dir === 'TEAM_TOTAL') return false;
if (l.teamAbbr && canonTeam(sport, l.teamAbbr) === canonTeam(sport, teamAbbr)) return true;
if (l.gameKey === gk && rosterMap && l.subject) {
const nmCheck = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject);
return !!resolveRosterPlayerV37(nmCheck, rosterMap);
}
return false;
}).forEach(l => {
const pName = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject);
upsertCand(pName, { fromSlip: true });
});
if (rosterMap) {
const seenIds = new Set();
const uniqueRoster = [];
Object.values(rosterMap).forEach(r => {
if (!r || !r.athleteId || seenIds.has(r.athleteId)) return;
seenIds.add(r.athleteId);
uniqueRoster.push(r);
});
if (sport === 'NFL') {
const moveKwReV1082 = /\b(signed|signing|activated|elevated|practice\s*squad|debut|promoted|splits|committee|workload|touches|active\s+for|will\s+play|suit\s+up|kích\s+hoạt|mới\s+ký|tân\s+binh|chia\s+tải)\b/i;
const aiMoveBlobV1082 = aiHw
? `${aiHw.boxEnvAndInjuries || ''} ${aiHw.boxCoachAndRotation || ''} ${aiHw.boxGameScript || ''} ${(aiHw.qbPlan && Array.isArray(aiHw.qbPlan.rolePromotions) ? aiHw.qbPlan.rolePromotions.map(x => x && x.player).join(' ') : '')}`
: '';
const intelMoveBlobsV1082 = (gameIntel || [])
.map(it => `${it.title || ''} ${it.summary || ''} ${(it.entities || []).join(' ')}`)
.filter(txt => moveKwReV1082.test(txt));
const promoNamesV1082 = (aiHw && aiHw.qbPlan && Array.isArray(aiHw.qbPlan.rolePromotions))
? aiHw.qbPlan.rolePromotions.map(x => normStr(x && x.player)).filter(Boolean)
: [];
uniqueRoster.forEach(r => {
const rk = normStr(r.name);
const rck = canonName(r.name);
const np = normNflPos(r.pos);
if (!isNflOffSkillPos(np) || outSet.has(rk) || (rck && outSet.has(rck))) return;
const inPromo = promoNamesV1082.some(pn => pn === rk || (rck && pn === rck));
const inIntelMove = intelMoveBlobsV1082.some(txt => {
const nt = normStr(txt);
return nt.includes(rk) || (rck && nt.includes(rck));
});
const inAiMove = aiMoveBlobV1082 && moveKwReV1082.test(aiMoveBlobV1082) && (normStr(aiMoveBlobV1082).includes(rk) || (rck && normStr(aiMoveBlobV1082).includes(rck)));
if (inPromo || inIntelMove || inAiMove) {
upsertCand(r.name, { team: teamAbbr, pos: np, starter: false, newlyAcquired: true, verifiedActiveRoster: true });
}
});
const nflPosCaps = { QB: 3, RB: 4, WR: 6, TE: 3 };
const nflPosCnt = { QB: 0, RB: 0, WR: 0, TE: 0 };
for (const cVal of candMap.values()) {
const np = normNflPos(cVal.pos);
if (nflPosCnt[np] !== undefined && cVal.status !== 'OUT') nflPosCnt[np] += 1;
}
for (const r of uniqueRoster) {
const rk = normStr(r.name);
const rck = canonName(r.name);
if (outSet.has(rk) || (rck && outSet.has(rck))) continue;
const np = normNflPos(r.pos);
if (nflPosCaps[np] !== undefined && nflPosCnt[np] < nflPosCaps[np]) {
if (!candMap.has(rck || rk)) {
upsertCand(r.name, { pos: np, starter: false });
nflPosCnt[np] += 1;
}
}
}
let defTotal = [...candMap.values()].filter(c => c.status !== 'OUT' && isNflDefTacklerPos(c.pos)).length;
for (const r of uniqueRoster) {
if (defTotal >= 4) break;
const rk = normStr(r.name);
const rck = canonName(r.name);
if (outSet.has(rk) || (rck && outSet.has(rck))) continue;
const np = normNflPos(r.pos);
if (isNflDefTacklerPos(np) && !candMap.has(rck || rk)) {
upsertCand(r.name, { pos: np, starter: false });
defTotal += 1;
}
}
} else {
const maxCands = 22;
for (const r of uniqueRoster) {
if (candMap.size >= maxCands) break;
const rk = normStr(r.name);
const rck = canonName(r.name);
if (outSet.has(rk) || (rck && outSet.has(rck))) continue;
if (sport === 'NHL' && String(r.pos || '').toUpperCase() === 'G') continue;
upsertCand(r.name, { pos: r.pos || '', starter: false });
}
}
}
const teamSched = (p37 && p37.teamSchedules && p37.teamSchedules[teamAbbr]) || null;
const last5Ids = (teamSched && Array.isArray(teamSched.last5List)) ? teamSched.last5List : [];
const allActiveCandVals = [...candMap.values()]
.filter(c => c.status !== 'OUT')
.sort((a, b) => (b.fromSlip ? 1 : 0) - (a.fromSlip ? 1 : 0) || (b.starter ? 1 : 0) - (a.starter ? 1 : 0));
const activeCands = sport === 'NFL'
? [
...allActiveCandVals.filter(c => c.fromSlip || isNflOffSkillPos(c.pos)).slice(0, 15),
...allActiveCandVals.filter(c => !c.fromSlip && isNflDefTacklerPos(c.pos)).slice(0, 4)
]
: allActiveCandVals.slice(0, sport === 'NBA' ? 13 : 14);
const profResults = await mapWithConcurrency(activeCands, 8, async (c) => {
const hasUsefulApiAvgs = c.apiAvgs && (
sport === 'NFL'
? ((c.apiAvgs.passYds || 0) > 0 || (c.apiAvgs.rushYds || 0) > 0 || (c.apiAvgs.recYds || 0) > 0 || (c.apiAvgs.tackles || 0) > 0)
: (c.apiAvgs.sog > 0 || c.apiAvgs.ppg > 0)
);
if (b && b.getAthleteSeasonProfileV37 && !gameObj._isDemo) {
try {
const perPlayerTimeout = opts.batchMode ? (sport === 'NHL' ? 1800 : 2000) : (sport === 'NHL' ? 2200 : 2400);
const pr = await Promise.race([
b.getAthleteSeasonProfileV37(sport, c.name, rosterMap, {
athleteId: c.athleteId || '',
pos: c.pos || '',
timeoutMs: perPlayerTimeout,
skipBackendFallback: hasUsefulApiAvgs || (!c.starter && !c.fromSlip)
}),
new Promise(res => setTimeout(() => res(null), perPlayerTimeout + 300))
]);
if (pr && Array.isArray(pr.logs) && pr.logs.length >= 1) {
const mergedAvgs = hasUsefulApiAvgs ? { ...c.apiAvgs, ...(pr.avgs || {}) } : (pr.avgs || {});
return { cand: c, prof: { ...pr, avgs: mergedAvgs, fromApiAvgs: false } };
}
if (pr && !hasUsefulApiAvgs) return { cand: c, prof: pr };
} catch (e) {}
}
if (hasUsefulApiAvgs) {
return { cand: c, prof: { name: c.name, pos: c.pos, teamAbbr: c.team || teamAbbr, avgs: c.apiAvgs, logs: [], fromApiAvgs: true } };
}
return { cand: c, prof: null };
});
let collected = [];
const refDateMs = gameObj.gameDate ? new Date(gameObj.gameDate + 'T18:00:00Z').getTime() : Date.now();
profResults.forEach(({ cand, prof }) => {
let playedInL5 = cand.starter ? 5 : 0;
let hasRecencyEvidence = false;
let recentPersonalGame = false;
let lastGameDaysAgo = null;
let missedLastGame = false;
if (prof && !prof.fromApiAvgs) {
if (prof.logs && prof.logs.length > 0 && prof.logs[0].gameDate) {
const lastMs = new Date(prof.logs[0].gameDate).getTime();
if (!Number.isNaN(lastMs)) {
const daysAgo = (refDateMs - lastMs) / 86400000;
lastGameDaysAgo = daysAgo;
if (daysAgo <= 12) recentPersonalGame = true;
if (last5Ids.length >= 2 && prof.playedEvIds && prof.playedEvIds.size > 0) {
playedInL5 = last5Ids.filter(id => prof.playedEvIds.has(id)).length;
if (!cand.newlyAcquired && playedInL5 > 0 && !prof.playedEvIds.has(last5Ids[0])) {
missedLastGame = true;
}
if (playedInL5 === 0 && recentPersonalGame && (cand.verifiedActiveRoster || cand.newlyAcquired || isOnLiveActiveRoster(cand.name))) {
playedInL5 = 3;
}
hasRecencyEvidence = true;
} else {
playedInL5 = daysAgo <= 11 ? Math.min(5, prof.logs.length) : (daysAgo <= 16 ? 1 : 0);
const dnpGapThresh = sport === 'NFL' ? 12.5 : (sport === 'NHL' ? 6.5 : 5.5);
if (!cand.newlyAcquired && daysAgo > dnpGapThresh) missedLastGame = true;
hasRecencyEvidence = true;
}
}
} else if (last5Ids.length >= 2 && prof.playedEvIds && prof.playedEvIds.size > 0) {
playedInL5 = last5Ids.filter(id => prof.playedEvIds.has(id)).length;
if (!cand.newlyAcquired && !prof.playedEvIds.has(last5Ids[0])) missedLastGame = true;
hasRecencyEvidence = true;
}
} else if (prof && prof.fromApiAvgs) {
playedInL5 = 4;
}
if (sport === 'NHL') {
const pPosCheck = String((prof && prof.pos) || cand.pos || '').toUpperCase();
const hasGoalieLog = !!(prof && ((prof.avgs && prof.avgs.svPct != null) || (Array.isArray(prof.logs) && prof.logs.some(x => x.isGoalie))));
if (pPosCheck === 'G' || hasGoalieLog || isNhlGoalieCand(cand.name, pPosCheck)) return;
}
if (!cand.verifiedActiveRoster && !isOnLiveActiveRoster(cand.name)) return;
if (prof && prof.teamAbbr && canonTeam(sport, prof.teamAbbr) !== canonTeam(sport, teamAbbr)) {
if (!cand.verifiedActiveRoster && !cand.newlyAcquired) return;
}
let isReturningStar = false;
const pNormChk = normStr(cand.name);
const pCanonChk = canonName(cand.name) || pNormChk;
const intelClearedReturn = gameIntel.some(it => {
const hay = normStr(`${it.title || ''} ${it.summary || ''} ${(it.entities || []).join(' ')}`);
return (hay.includes(pNormChk) || hay.includes(pCanonChk)) &&
/\b(available|cleared|will play|upgraded to available|off injury report|returns|returning|activated|expected to play|starting)\b/i.test(`${it.title || ''} ${it.summary || ''}`);
});
const isNotOut = (cand.status !== 'OUT' && !outSet.has(pNormChk) && !outSet.has(pCanonChk));
const hasZeroInjuryFlag = (isNotOut && cand.status === 'ACTIVE' && !gtdSet.has(pNormChk) && !gtdSet.has(pCanonChk));
const hasCoreSeasonProfile = !!(prof && prof.avgs && (
(sport === 'NBA' && (prof.avgs.mpg || 0) >= 14.5 && ((prof.avgs.ppg || 0) >= 5.5 || (prof.avgs.rpg || 0) >= 4.0 || (prof.avgs.apg || 0) >= 2.5)) ||
(sport === 'NHL' && (prof.avgs.sog || 0) >= 2.0 && (prof.avgs.mpg || 0) >= 15.0) ||
(sport === 'NFL' && ((prof.avgs.passYds || 0) >= 150 || ((prof.avgs.rushYds || 0) + (prof.avgs.recYds || 0)) >= 45))
));
let returnedAfterLongLayoff = false;
if (sport === 'NBA' && isNotOut && prof && Array.isArray(prof.logs) && prof.logs.length >= 1 && playedInL5 <= 2 && hasCoreSeasonProfile) {
if (prof.logs.length >= 2 && prof.logs[0].gameDate && prof.logs[1].gameDate) {
const gapDays = (new Date(prof.logs[0].gameDate).getTime() - new Date(prof.logs[1].gameDate).getTime()) / 86400000;
if (!Number.isNaN(gapDays) && gapDays >= 14 && lastGameDaysAgo !== null && lastGameDaysAgo <= 8) {
returnedAfterLongLayoff = true;
}
} else if (prof.logs.length === 1 && lastGameDaysAgo !== null && lastGameDaysAgo <= 10) {
returnedAfterLongLayoff = true;
}
}
if (hasRecencyEvidence && playedInL5 === 0 && !cand.newlyAcquired) {
const allowReturnNow = isNotOut && (
cand.confirmed ||
cand.starter ||
cand.fromSlip ||
intelClearedReturn ||
(hasCoreSeasonProfile && isOnLiveActiveRoster(cand.name) && (lastGameDaysAgo === null || lastGameDaysAgo <= 65)) ||
(hasZeroInjuryFlag && hasCoreSeasonProfile && isOnLiveActiveRoster(cand.name))
);
if (allowReturnNow) {
isReturningStar = (lastGameDaysAgo === null || lastGameDaysAgo > 12);
playedInL5 = 2;
} else if (sport === 'NFL' && lastGameDaysAgo !== null && lastGameDaysAgo <= 18) {
playedInL5 = 2;
} else {
return;
}
} else if (returnedAfterLongLayoff) {
isReturningStar = true;
playedInL5 = Math.max(playedInL5, 2);
}
const spObj = profileToSimPlayer(sport, cand.name, cand.pos, prof, {
starter: cand.starter, line: cand.line, pp1: cand.pp1, status: cand.status
});
spObj.playedInL5 = cand.newlyAcquired ? Math.max(2, playedInL5) : playedInL5;
spObj.confirmed = !!cand.confirmed;
spObj.fromSlip = !!cand.fromSlip;
spObj.newlyAcquired = !!cand.newlyAcquired;
spObj.isReturningStar = isReturningStar;
spObj.missedLastGame = !!(missedLastGame || isReturningStar);
if (sport === 'NFL' && spObj.newlyAcquired && !spObj.hasRealStats && spObj.status !== 'OUT') {
const npNew = normNflPos(spObj.pos);
if (npNew === 'RB') {
spObj.baseRushAtt = 7.5; spObj.rushAtt = 7.5;
spObj.baseRushYds = 32.0; spObj.rushYds = 32.0;
spObj.baseRec = 1.3; spObj.rec = 1.3;
spObj.baseRecYds = 10.0; spObj.recYds = 10.0;
spObj.baseTd = 0.22; spObj.td = 0.22;
} else if (npNew === 'WR') {
spObj.baseRec = 2.5; spObj.rec = 2.5;
spObj.baseRecYds = 28.0; spObj.recYds = 28.0;
spObj.baseTd = 0.18; spObj.td = 0.18;
} else if (npNew === 'TE') {
spObj.baseRec = 2.0; spObj.rec = 2.0;
spObj.baseRecYds = 20.0; spObj.recYds = 20.0;
spObj.baseTd = 0.16; spObj.td = 0.16;
}
spObj.tags = [...(spObj.tags || []), '🆕 Tân binh/Kích hoạt'];
}
spObj.lowRecencyBench = !!(sport === 'NBA' && !cand.starter && !cand.fromSlip && !cand.newlyAcquired && !isReturningStar && hasRecencyEvidence && playedInL5 <= 1 && (lastGameDaysAgo === null || lastGameDaysAgo > 6));
if (sport === 'NBA' && spObj.hasRealStats && !spObj.starter && !spObj.fromSlip && spObj.baseMin < 10.5) return;
collected.push(spObj);
});
if (sport === 'NHL') {
const fwds = collected.filter(p => String(p.pos || '').toUpperCase() !== 'D');
const defs = collected.filter(p => String(p.pos || '').toUpperCase() === 'D');
const nhlFwdScore = (p) =>
(p.line === 'L1' ? 6 : (p.line === 'L2' ? 3.5 : 0)) +
(p.pp1 ? 3.5 : 0) +
((p.playedInL5 || 0) >= 2 ? 3 : 0) +
(p.hasRealStats ? 2 : 0) +
(p.baseSog || 0) * 1.6 +
(p.basePts || 0) * 4.5 +
(p.baseMin || 0) * 0.25;
const nhlDefScore = (p) =>
(p.pp1 ? 5.0 : 0) +
(p.line === 'D1' ? 3.0 : 0) +
((p.playedInL5 || 0) >= 2 ? 3 : 0) +
(p.hasRealStats ? 2 : 0) +
(p.baseSog || 0) * 2.0 +
(p.basePts || 0) * 4.0 +
(p.baseMin || 0) * 0.22;
fwds.sort((a, b) => nhlFwdScore(b) - nhlFwdScore(a));
defs.sort((a, b) => nhlDefScore(b) - nhlDefScore(a));
const pickF = fwds.slice(0, 7);
const pickD = defs.slice(0, 3);
const remSlots = Math.max(0, 10 - (pickF.length + pickD.length));
const extras = remSlots > 0 ? [...fwds.slice(pickF.length), ...defs.slice(pickD.length)].slice(0, remSlots) : [];
const baseNhl = [...pickF, ...pickD, ...extras];
const slipExtrasNhl = collected.filter(p => p.fromSlip && !baseNhl.includes(p));
collected = [...baseNhl, ...slipExtrasNhl];
} else if (sport === 'NFL') {
const dcQb1Canon = dcHealthyQb1 ? (canonName(dcHealthyQb1) || normStr(dcHealthyQb1)) : '';
const qbHabitCanon = verifiedNflQbName ? (canonName(verifiedNflQbName) || normStr(verifiedNflQbName)) : '';
const qbs = collected.filter(p => normNflPos(p.pos) === 'QB');
const rbs = collected.filter(p => normNflPos(p.pos) === 'RB');
const wrs = collected.filter(p => normNflPos(p.pos) === 'WR');
const tes = collected.filter(p => normNflPos(p.pos) === 'TE');
const defs = collected.filter(p => isNflDefTacklerPos(p.pos));
const qbScore = (p) => {
const pck = canonName(p.name) || normStr(p.name);
const isDc1 = dcQb1Canon && pck === dcQb1Canon;
const isHabitQb = qbHabitCanon && pck === qbHabitCanon;
return (isDc1 ? 700 : 0) + (isHabitQb ? 500 : 0) + (p.starter ? 80 : 0) + (p.hasRealStats ? 40 : 0) + ((p.basePassAtt || 0) >= 10 ? 90 : 0) + (p.playedInL5 || 0) * 22 + (p.basePassYds || 0) * 0.45 + (p.baseRushYds || 0) * 0.3;
};
const rbScore = (p) =>
(p.starter ? 35 : 0) + (p.hasRealStats ? 30 : 0) + (p.playedInL5 || 0) * 10 + (p.baseRushYds || 0) * 1.2 + (p.baseRushAtt || 0) * 3.5 + (p.baseRecYds || 0) * 0.9 + (p.baseTd || 0) * 25;
const recScore = (p) =>
(p.starter ? 30 : 0) + (p.hasRealStats ? 30 : 0) + (p.playedInL5 || 0) * 10 + (p.baseRecYds || 0) * 1.3 + (p.baseRec || 0) * 7.0 + (p.baseTd || 0) * 25;
const defScore = (p) =>
(p.starter ? 15 : 0) + (p.hasRealStats ? 20 : 0) + (p.playedInL5 || 0) * 6 + (p.baseTackles || 0) * 8.0;
qbs.sort((a, b) => qbScore(b) - qbScore(a));
rbs.sort((a, b) => rbScore(b) - rbScore(a));
wrs.sort((a, b) => recScore(b) - recScore(a));
tes.sort((a, b) => recScore(b) - recScore(a));
defs.sort((a, b) => defScore(b) - defScore(a));
const pickQb = qbs.slice(0, 1);
if (pickQb[0]) pickQb[0].starter = true;
const hasRbFluxV1082 = cleanOutsArr.some(o => normNflPos(o.pos) === 'RB')
|| rbs.some(p => p.newlyAcquired || p.isReturningStar || p.status === 'GTD');
const rbVultureBonus = rbs.filter(p => p.hasRealStats && (p.baseTd || 0) >= 0.14).length >= 3;
const pickRb = rbs.filter(p => p.hasRealStats || p.starter || p.newlyAcquired).slice(0, (hasRbFluxV1082 || rbVultureBonus) ? 3 : 2);
const pickWr = wrs.filter(p => p.hasRealStats || p.starter).slice(0, 3);
const teVultureBonus = tes.filter(p => p.hasRealStats && (p.baseTd || 0) >= 0.14).length >= 3;
const pickTe = tes.filter(p => p.hasRealStats || p.starter).slice(0, teVultureBonus ? 3 : 2);
const pickDef = defs.filter(p => (p.baseTackles || 0) >= 2.5).slice(0, 2);
const baseNfl = [...pickQb, ...pickRb, ...pickWr, ...pickTe, ...pickDef];
const slipExtrasNfl = collected.filter(p => p.fromSlip && !baseNfl.includes(p));
collected = [...baseNfl, ...slipExtrasNfl];
} else {
if (sport === 'NBA') {
const realLoggedCount = collected.filter(p => p.hasRealStats).length;
if (realLoggedCount >= 7) {
collected = collected.filter(p => p.hasRealStats || p.starter || p.fromSlip);
}
const regularCount = collected.filter(p => !p.lowRecencyBench && (p.playedInL5 || 0) >= 2).length;
if (regularCount >= 8) {
collected = collected.filter(p => p.fromSlip || p.isReturningStar || !(p.lowRecencyBench && !p.starter && (p.baseMin || 0) < 18));
}
const curStarters = collected.filter(p => p.starter);
if (curStarters.length > 5) {
curStarters.sort((a, b) =>
(b.confirmed ? 1 : 0) - (a.confirmed ? 1 : 0) ||
((b.status === 'ACTIVE') ? 1 : 0) - ((a.status === 'ACTIVE') ? 1 : 0) ||
(b.baseMin || 0) - (a.baseMin || 0)
);
curStarters.slice(5).forEach(ex => { ex.starter = false; });
} else if (curStarters.length < 5 && collected.length >= 5) {
const needEarly = 5 - curStarters.length;
const candsEarly = collected
.filter(p => !p.starter && p.status !== 'OUT')
.sort((a, b) =>
((b.status === 'ACTIVE') ? 1 : 0) - ((a.status === 'ACTIVE') ? 1 : 0) ||
(a.isReturningStar ? 1 : 0) - (b.isReturningStar ? 1 : 0) ||
((b.playedInL5 || 0) >= 2 ? 1 : 0) - ((a.playedInL5 || 0) >= 2 ? 1 : 0) ||
(b.hasRealStats ? 1 : 0) - (a.hasRealStats ? 1 : 0) ||
((b.baseMin || 0) * 1.15 + (b.basePts || 0) * 0.45) - ((a.baseMin || 0) * 1.15 + (a.basePts || 0) * 0.45)
);
const pickedEarly = [];
const hasGrpEarly = (re) => curStarters.some(x => re.test(x.pos || '')) || pickedEarly.some(x => re.test(x.pos || ''));
const tryEarly = (re) => {
if (pickedEarly.length >= needEarly || hasGrpEarly(re)) return;
const hit = candsEarly.find(x => !pickedEarly.includes(x) && re.test(x.pos || '') && (x.baseMin || 0) >= 16.0);
if (hit) pickedEarly.push(hit);
};
tryEarly(/^(PG|SG|G)$/i);
tryEarly(/^(C)$/i);
tryEarly(/^(PF|SF|F)$/i);
for (const c of candsEarly) {
if (pickedEarly.length >= needEarly) break;
if (!pickedEarly.includes(c)) pickedEarly.push(c);
}
pickedEarly.forEach(p => { p.starter = true; p._inferredStarter = true; });
}
}
collected.sort((a, b) =>
(b.starter ? 1 : 0) - (a.starter ? 1 : 0) ||
((b.playedInL5 || 0) >= 2 ? 1 : 0) - ((a.playedInL5 || 0) >= 2 ? 1 : 0) ||
(a.lowRecencyBench ? 1 : 0) - (b.lowRecencyBench ? 1 : 0) ||
((b.isReturningStar && (b.baseMin || 0) >= 14.5) ? 1 : 0) - ((a.isReturningStar && (a.baseMin || 0) >= 14.5) ? 1 : 0) ||
((b.playedInL5 || 0) >= 3 ? 1 : 0) - ((a.playedInL5 || 0) >= 3 ? 1 : 0) ||
(b.hasRealStats ? 1 : 0) - (a.hasRealStats ? 1 : 0) ||
(b.baseMin || 0) - (a.baseMin || 0) ||
(b.playedInL5 || 0) - (a.playedInL5 || 0)
);
const maxRot = sport === 'NBA' ? 12 : 9;
if (collected.length > maxRot) {
const topN = collected.slice(0, maxRot);
const slipKeep = collected.slice(maxRot).filter(p => p.fromSlip);
collected = [...topN, ...slipKeep];
}
}
const outProfs = (p37 && p37.outProfilesByTeam && p37.outProfilesByTeam[teamAbbr]) || [];
if (sport === 'NHL') {
const seenOutG = new Set();
const outGoaliesSide = [];
(outsArr || []).forEach(o => {
if (!o || !o.name) return;
if (o.team && canonTeam('NHL', o.team) !== canonTeam('NHL', teamAbbr)) return;
const oCanon = canonName(o.name) || normStr(o.name);
if (!oCanon || seenOutG.has(oCanon)) return;
const op = outProfs.find(x => (canonName(x.name) || normStr(x.name)) === oCanon);
const oPos = String(o.pos || (op && op.pos) || '').toUpperCase();
if (oPos === 'G' || isNhlGoalieCand(o.name, oPos)) {
seenOutG.add(oCanon);
outGoaliesSide.push(o.name);
}
});
if (!simState.tuners.outGoalies) simState.tuners.outGoalies = { away: [], home: [] };
simState.tuners.outGoalies[side] = outGoaliesSide;
}
cleanOutsArr.slice(0, 12).forEach(o => {
const oCanon = canonName(o.name) || normStr(o.name);
const op = outProfs.find(x => (canonName(x.name) || normStr(x.name)) === oCanon);
const oPos = String(o.pos || (op && op.pos) || '').toUpperCase();
if (sport === 'NHL' && (oPos === 'G' || isNhlGoalieCand(o.name, oPos))) return;
const outW = op ? (op.isLongTermOut ? 0.0 : clamp(op.playedRatio || 0, 0, 0.85)) : 0.15;
if (!collected.some(x => (canonName(x.name) || normStr(x.name)) === oCanon)) {
collected.push(profileToSimPlayer(sport, o.name, oPos || 'F', op ? { name: op.name, pos: oPos, avgs: op, logs: [] } : null, {
status: 'OUT', outWeight: outW, starter: true,
min: (op && op.mpg) || 18, pts: (op && op.ppg) || 8, reb: (op && op.rpg) || 3, ast: (op && op.apg) || 1.8
}));
}
});
const full = buildFallbackRotation(sport, teamAbbr, targetPts, collected, outSet, gtdSet);
const oppRoomAlerts = roomAlerts.filter(a => a.team === oppAbbr);
const oppOutRaw = side === 'away' ? (hw.homeOut || []) : (hw.awayOut || []);
const oppOutProfs = (p37 && p37.outProfilesByTeam && p37.outProfilesByTeam[oppAbbr]) || [];
const oppHasStartingCenterOut = sport === 'NBA' && oppOutRaw.some(o => {
if (!o || !o.name) return false;
const oc = canonName(o.name) || normStr(o.name);
const op = oppOutProfs.find(x => (canonName(x.name) || normStr(x.name)) === oc);
const oPos = String((op && op.pos) || o.pos || '').toUpperCase();
if (oPos !== 'C') return false;
return op ? ((op.mpg || 0) >= 20 || (op.rpg || 0) >= 6.5) : true;
});
applyHomeworkAndRebalance(full, sport, side, {
ownRoomAlerts: roomAlerts.filter(a => a.team === teamAbbr),
oppRoomAlerts,
oppCenterOut: oppHasStartingCenterOut,
intelItems: gameIntel,
aiHw,
playoffPace: !!opts.playoffPace,
targetPts,
hasNewPlaycaller: side === 'away' ? !!simState.tuners.newPlaycallerAway : !!simState.tuners.newPlaycallerHome,
qbHabit: p37 && p37.teamQbHabitMap ? p37.teamQbHabitMap[teamAbbr] : null
});
return full;
};
const [awayRoster, homeRoster] = await Promise.race([
Promise.all([
buildRealSide('away', gameObj.awayAbbr, gameObj.homeAbbr, hw.awayOut, hw.awayQ, simState.tuners.awayTargetPts, awayApiBundlePre),
buildRealSide('home', gameObj.homeAbbr, gameObj.awayAbbr, hw.homeOut, hw.homeQ, simState.tuners.homeTargetPts, homeApiBundlePre)
]),
new Promise((_, rej) => setTimeout(() => rej(new Error('Quá thời gian kéo chỉ số ESPN — bấm 🎲 Dự Báo để thử lại')), opts.batchMode ? 12000 : 16000))
]);
if (seq !== simState.hydrateSeq) return;
awayRoster.forEach(p => { p.initialStatus = p.status; });
homeRoster.forEach(p => { p.initialStatus = p.status; });
if (sport === 'NHL') {
const aG = simState.tuners.awayGoalie;
const hG = simState.tuners.homeGoalie;
if ((aG && (aG.name || aG.svPct)) || (hG && (hG.name || hG.svPct))) {
const fmtG = (ab, go) => `${ab}: ${go?.name ? shortInitialName(go.name) : '?'}${go?.svPct ? ` (.${String(Math.round(go.svPct * 1000)).padStart(3, '0')})` : ''}`;
simState.hwFactors.push({ text: `🥅 ${fmtG(gameObj.awayAbbr, aG)} vs ${fmtG(gameObj.homeAbbr, hG)}`, cls: 'hot' });
}
const aF = simState.tuners.awayForm;
const hF = simState.tuners.homeForm;
if (aF?.l5Gf != null && hF?.l5Gf != null) {
simState.hwFactors.push({ text: `📈 L5 GF: ${gameObj.awayAbbr} ${aF.l5Gf} (${aF.l5Wins}-${aF.l5Count - aF.l5Wins}) vs ${gameObj.homeAbbr} ${hF.l5Gf} (${hF.l5Wins}-${hF.l5Count - hF.l5Wins})`, cls: '' });
}
}
if (sport === 'NFL') {
const reconcileNflTarget = (rosterSide, curTgt, oppDefVal) => {
const act = (rosterSide || []).filter(p => p && p.status !== 'OUT');
const qb = act.find(p => normNflPos(p.pos) === 'QB');
const qbPass = qb ? (qb.passYds || 0) : 165;
const totRush = act.reduce((s, p) => s + (p.rushYds || 0), 0);
const totYds = qbPass + totRush;
if (totYds < 140) return curTgt;
const defAdj = clamp(1.0 / Math.max(0.84, oppDefVal || 1.0), 0.88, 1.14);
const impliedPts = clamp(((totYds * defAdj) - 92) / 11.4, 11.5, 33.5);
if (Math.abs(curTgt - impliedPts) >= 3.2) {
return +clamp(0.58 * curTgt + 0.42 * impliedPts, 10.5, 36.5).toFixed(1);
}
return curTgt;
};
simState.tuners.awayTargetPts = reconcileNflTarget(awayRoster, simState.tuners.awayTargetPts, simState.tuners.homeDef);
simState.tuners.homeTargetPts = reconcileNflTarget(homeRoster, simState.tuners.homeTargetPts, simState.tuners.awayDef);
simState.tuners.baseAwayTargetPts = simState.tuners.awayTargetPts;
simState.tuners.baseHomeTargetPts = simState.tuners.homeTargetPts;
}
simState.rosters = { away: awayRoster, home: homeRoster };
simState.hydratedGameKey = gKeyNow;
simState.realStatsCount = [...awayRoster, ...homeRoster].filter(p => p.hasRealStats && p.status !== 'OUT').length;
const slipProps = extractPropsFromLegs(legs, gameObj);
if (slipProps.length > 0) {
slipProps.forEach(pr => {
if (pr.side === 'auto') {
if (awayRoster.some(p => normStr(p.name) === normStr(pr.player))) pr.side = 'away';
else if (homeRoster.some(p => normStr(p.name) === normStr(pr.player))) pr.side = 'home';
else pr.side = 'away';
}
});
simState.props = slipProps;
} else if (!simState.props.some(p => p.source === 'builder' && p.gameKey === gk)) {
simState.props = [];
}
simState.lastRosterSig = computeGameRosterSig(gameObj, sport);
simState.hasManualEdits = false;
simState.autoSourceTag = `✅ Đã nạp ${simState.realStatsCount} cầu thủ chỉ số thật ESPN/NHL + Homework (${gameObj.awayAbbr} @ ${gameObj.homeAbbr})`;
simState.loadingRoster = false;
await runMonteCarloAsync(opts.nSims || 3000, true, 0, !!opts.batchMode);
if (seq !== simState.hydrateSeq) return;
if (!opts.batchMode) {
resetLiveGame();
renderAll();
}
} catch (hyErr) {
if (seq === simState.hydrateSeq) {
simState.loadingRoster = false;
const errTxt = String((hyErr && hyErr.message) || hyErr || 'Lỗi không xác định').slice(0, 120);
simState.autoSourceTag = `⚠️ Không nạp xong ${gameObj.awayAbbr} @ ${gameObj.homeAbbr}: ${errTxt}`;
if (!opts.batchMode) renderAll();
}
if (opts.batchMode) throw hyErr;
} finally {
if (seq === simState.hydrateSeq && simState.loadingRoster) {
simState.loadingRoster = false;
if (!opts.batchMode) renderAll();
}
}
}
function getPropStatValue(box, side, playerName, metric, awayScore, homeScore) {
if (metric === 'GAME_TOTAL') return awayScore + homeScore;
if (metric === 'TEAM_TOTAL') return side === 'away' ? awayScore : homeScore;
if (metric === 'SPREAD' || metric === 'ML') return side === 'away' ? (awayScore - homeScore) : (homeScore - awayScore);
const pNorm = normStr(playerName);
const pCanon = canonName(playerName);
const findIn = (sd) => {
const m = box[sd] || {};
const key = Object.keys(m).find(k => normStr(k) === pNorm || (pCanon && canonName(k) === pCanon));
return key ? m[key] : null;
};
const st = ((side === 'away' || side === 'home') ? findIn(side) : null) || findIn('away') || findIn('home');
if (!st) return 0;
if (metric === 'PTS') return st.pts || 0;
if (metric === 'REB') return st.reb || 0;
if (metric === 'AST') return st.ast || 0;
if (metric === '3PM') return st.tpm || 0;
if (metric === 'BLK') return st.blk || 0;
if (metric === 'STL') return st.stl || 0;
if (metric === 'SB') return (st.stl || 0) + (st.blk || 0);
if (metric === 'PRA') return (st.pts || 0) + (st.reb || 0) + (st.ast || 0);
if (metric === 'PR') return (st.pts || 0) + (st.reb || 0);
if (metric === 'PA') return (st.pts || 0) + (st.ast || 0);
if (metric === 'RA') return (st.reb || 0) + (st.ast || 0);
if (metric === 'DD') return [(st.pts || 0), (st.reb || 0), (st.ast || 0), (st.blk || 0), (st.stl || 0)].filter(v => v >= 10).length >= 2 ? 1 : 0;
if (metric === 'SOG') return st.sog || 0;
if (metric === 'GOALS' || metric === 'ANYTIME_GOAL') return st.goals || 0;
if (metric === 'PASS_YDS') return st.passYds || 0;
if (metric === 'RUSH_YDS') return st.rushYds || 0;
if (metric === 'REC_YDS') return st.recYds || 0;
if (metric === 'RUSH_REC_YDS') return (st.rushYds || 0) + (st.recYds || 0);
if (metric === 'REC') return st.rec || 0;
if (metric === 'RUSH_ATT') return st.rushAtt || 0;
if (metric === 'PASS_TD') return st.passTd || 0;
if (metric === 'PASS_COMP') return st.passComp || 0;
if (metric === 'PASS_ATT') return st.passAtt || 0;
if (metric === 'TACKLES') return st.tackles || 0;
if (metric === 'ANYTIME_TD') return st.td || 0;
return st.pts || 0;
}
function simulateOneFullGameFast() {
const sp = simState.sport;
const t = simState.tuners;
const box = { away: {}, home: {} };
let awayScore = 0, homeScore = 0;
let isBlowout = false;
const paceDelta = t.pace / Math.max(0.75, t.basePace || 1.0);
const awayDefDelta = (t.baseAwayDef || 1.0) / Math.max(0.75, t.awayDef || 1.0);
const homeDefDelta = (t.baseHomeDef || 1.0) / Math.max(0.75, t.homeDef || 1.0);
const sideDelta = {
away: Math.pow(paceDelta * homeDefDelta, 0.85),
home: Math.pow(paceDelta * awayDefDelta, 0.85)
};
if (sp === 'NBA') {
const sumA = simState.rosters.away.filter(p => p.status !== 'OUT').reduce((s, p) => s + (p.pts || 0), 0) * sideDelta.away;
const sumH = simState.rosters.home.filter(p => p.status !== 'OUT').reduce((s, p) => s + (p.pts || 0), 0) * sideDelta.home;
const rawModelMargin = sumA - sumH;
const awayOutCntNba = simState.rosters.away.filter(p => p && p.status === 'OUT').length;
const homeOutCntNba = simState.rosters.home.filter(p => p && p.status === 'OUT').length;
const maxOutSideNba = Math.max(awayOutCntNba, homeOutCntNba);
const nbaMarginSd = 8.2 + (maxOutSideNba >= 5 ? 0.45 : (maxOutSideNba >= 3 ? 0.20 : 0)) + (Math.abs(rawModelMargin) >= 8.5 ? 0.45 : 0);
const tailSpikeMult = activeRng() < 0.06 ? 1.15 : 1.0;
const gameSwing = randNorm(0, nbaMarginSd * tailSpikeMult);
const estMargin = rawModelMargin + gameSwing;
const absEstMargin = Math.abs(estMargin);
const flowBlowout = absEstMargin >= 18.0;
const normTailProb = (z) => 0.5 * (1 - Math.tanh(0.79788456 * (z + 0.044715 * z * z * z)));
const effBoSd = nbaMarginSd * 1.04;
const pBoEst = clamp(normTailProb((18.0 - rawModelMargin) / effBoSd) + normTailProb((18.0 + rawModelMargin) / effBoSd), 0.04, 0.52);
const starterCloseMult = t.blowoutQ4 ? clamp((1 - pBoEst * 0.79) / Math.max(0.45, 1 - pBoEst), 1.0, 1.065) : 1.0;
const benchCloseMult = t.blowoutQ4 ? clamp((1 - pBoEst * 1.16) / Math.max(0.45, 1 - pBoEst), 0.92, 1.0) : 1.0;
const teamPerfMap = {
away: clamp(randNorm(1.0 + gameSwing / 235, 0.022), 0.85, 1.16),
home: clamp(randNorm(1.0 - gameSwing / 235, 0.022), 0.85, 1.16)
};
const teamShootMap = {
away: clamp(randNorm(1.0, 0.022), 0.90, 1.11),
home: clamp(randNorm(1.0, 0.022), 0.90, 1.11)
};
['away', 'home'].forEach(sd => {
const oppSd = sd === 'away' ? 'home' : 'away';
const teamPerf = teamPerfMap[sd];
const teamShootingSwing = teamShootMap[sd];
const actives = simState.rosters[sd].filter(p => p.status !== 'OUT');
const starIdx = actives.reduce((best, p, i) => (p.pts > (actives[best]?.pts || 0) ? i : best), 0);
const starObj = actives[starIdx] || null;
const isStarBigBoxed = !!(starObj && (/^(C|PF|F|F-C|C-F)$/i.test(starObj.pos || '') || (starObj.baseReb || starObj.reb || 0) >= 7.5) && (starObj.baseAst || starObj.ast || 0) < 6.0);
let secondaryHandlerIdx = -1;
if (isStarBigBoxed && t.blitzStar > 0) {
let bestHScore = -1;
actives.forEach((ap, ai) => {
if (ai === starIdx || (ap.min || 0) < 22.0) return;
const isG = /^(PG|SG|G)$/i.test(ap.pos || '') || !!ap.isPrimaryHandler;
const hScore = (ap.ast || ap.baseAst || 0) * (isG ? 1.6 : 0.85) + (ap.starter ? 3.0 : 0) + (ap.pts || 0) * 0.12;
if (hScore > bestHScore) { bestHScore = hScore; secondaryHandlerIdx = ai; }
});
}
const targetPtsSide = (sd === 'away' ? t.awayTargetPts : t.homeTargetPts) * sideDelta[sd];
const sideSumBase = actives.reduce((s, p) => s + (p.pts || 0) * sideDelta[sd], 0);
const expectedRotTeamPts = Math.max(40, sideSumBase * teamPerf * teamShootingSwing);
const targetRotMin = actives.reduce((s, p) => s + (p.min || 0), 0);
const minDraws = actives.map((p, idx) => {
const isStar = idx === starIdx || (p.pts >= 20.5 || p.fga >= 15.0);
const pfRateEff = Number(p.pfRate) || 2.3;
const isFoulProneSim = !!(p.isFoulRisk || pfRateEff >= 3.0);
const foulProb = (t.tightRef ? 1.45 : 1.0) * (pfRateEff / 18.0);
const foulRoll = activeRng();
// v11.3.13 Foul-Trouble Fat-Tail: foul-prone bigs/wings (pfRate>=3.0) carry a realistic 16–20% early-foul collapse (0.62x minutes)
const severeFoulProb = isFoulProneSim ? clamp(0.16 + Math.max(0, pfRateEff - 3.0) * 0.04, 0.16, 0.22) * (t.tightRef ? 1.25 : 1.0) : (foulProb * 0.35);
const modFoulProb = Math.max(severeFoulProb + 0.06, foulProb);
const rawFoul = foulRoll < severeFoulProb ? (isFoulProneSim ? 0.62 : 0.76) : (foulRoll < modFoulProb ? 0.88 : 1.0);
const inFoulTrouble = rawFoul < 0.99;
const foulTrouble = (t.tightRef || isFoulProneSim) ? rawFoul : (rawFoul / Math.max(0.92, 1.0 - foulProb * 0.12));
const starterFlowMult = (flowBlowout && t.blowoutQ4) ? (absEstMargin >= 22.0 ? 0.73 : 0.78) : starterCloseMult;
const benchFlowMult = (flowBlowout && t.blowoutQ4) ? (absEstMargin >= 22.0 ? 1.24 : 1.17) : benchCloseMult;
const minMult = (p.starter ? starterFlowMult : benchFlowMult) * foulTrouble;
let blitzPtsMult = 1.0;
let blitzAstMult = 1.0;
if (t.blitzStar > 0) {
if (idx === starIdx) {
blitzPtsMult = 1 - 0.12 * t.blitzStar;
blitzAstMult = isStarBigBoxed ? 1.0 : (1 + 0.14 * t.blitzStar);
} else if (isStarBigBoxed && idx === secondaryHandlerIdx) {
blitzPtsMult = 1 + 0.06 * t.blitzStar;
blitzAstMult = 1 + 0.14 * t.blitzStar;
}
}
let min;
const maxCap = p.isDeepReserve && !p.starter ? (flowBlowout ? 20.0 : 10.5) : (p.starter ? 41.0 : 35.0);
const minFloor = p.isDeepReserve && !p.starter ? 0.0 : (p.starter ? 12.0 : 4.0);
if (p.isDeepReserve && !p.starter) {
const garbAdd = (flowBlowout && t.blowoutQ4) ? (absEstMargin >= 22.0 ? 8.0 : 4.5) : 0;
min = clamp(randNorm((p.min || 3.0) * (flowBlowout ? 1.15 : 0.88) + garbAdd, flowBlowout ? 3.2 : 2.1), minFloor, maxCap);
} else {
min = clamp(randNorm((p.min || 24) * minMult, 3.5), minFloor, maxCap);
}
return { p, idx, isStar, inFoulTrouble, min, minFloor, maxCap, blitzPtsMult, blitzAstMult };
});
if (targetRotMin >= 140 && minDraws.length >= 6) {
const simMinSum = minDraws.reduce((s, d) => s + d.min, 0);
const diffMin = targetRotMin - simMinSum;
if (diffMin > 2.0) {
const addPool = diffMin * 0.82;
const eligible = minDraws.filter(d => !d.inFoulTrouble && (d.maxCap - d.min) > 0.5 && (flowBlowout || !d.p.isDeepReserve || d.p.starter));
const totHeadroom = eligible.reduce((s, d) => s + (d.maxCap - d.min) * (d.p.starter ? 0.65 : 1.25), 0);
if (totHeadroom > 0.5) {
eligible.forEach(d => {
const w = ((d.maxCap - d.min) * (d.p.starter ? 0.65 : 1.25)) / totHeadroom;
d.min = Math.min(d.maxCap, d.min + addPool * w);
});
}
} else if (diffMin < -2.0) {
const cutPool = (-diffMin) * 0.82;
const eligible = minDraws.filter(d => (d.min - d.minFloor) > 0.5);
const totSlack = eligible.reduce((s, d) => s + (d.min - d.minFloor), 0);
if (totSlack > 0.5) {
eligible.forEach(d => {
const w = (d.min - d.minFloor) / totSlack;
d.min = Math.max(d.minFloor, d.min - cutPool * w);
});
}
}
}
const draws = minDraws.map(md => {
const { p, isStar, min, blitzPtsMult, blitzAstMult } = md;
const minRatio = clamp(min / Math.max(4, p.min || 24), 0.0, 2.6);
const hotRoll = activeRng();
const isMicrowave3p = p.shotHabit === 'THREE_POINT_MICROWAVE';
const isFtPaint = p.shotHabit === 'FT_PAINT_DRIVER';
const tailProb = isMicrowave3p ? 0.15 : (isStar ? 0.13 : 0.09);
const hotSwing = isMicrowave3p ? 0.15 : (isFtPaint ? 0.09 : 0.12);
const hotHandMult = hotRoll < tailProb ? (1 + hotSwing) : (hotRoll > (1 - tailProb) ? (1 - hotSwing) : 1.0);
const isLowMinReserve = !!(p.isDeepReserve && !p.starter);
const expPtsBase = isLowMinReserve
? Math.max(0.25, (p.pts || 1.2) * sideDelta[sd])
: Math.max(1.5, (p.pts || 8) * sideDelta[sd]);
const rawPtsMean = expPtsBase * minRatio * teamPerf * teamShootingSwing * blitzPtsMult * hotHandMult;
const ptsMean = isLowMinReserve ? Math.max(0, rawPtsMean) : Math.max(0.5, rawPtsMean);
let rawPts;
if (min < 0.25) {
rawPts = 0;
} else if (isLowMinReserve || ptsMean < 4.0) {
rawPts = randPoisson(ptsMean);
} else {
const empPtsSd = p.ptsSd || Math.max(2.6, Math.sqrt(Math.max(4, ptsMean)) * 1.25);
const explainedPtsVar = Math.pow(0.165 * expPtsBase, 2);
const shotDietSdMult = isMicrowave3p ? 1.13 : (isFtPaint ? 0.90 : 1.0);
const residualPtsSd = Math.sqrt(Math.max(Math.pow(empPtsSd * 0.52, 2), empPtsSd * empPtsSd - explainedPtsVar)) * shotDietSdMult;
rawPts = Math.max(0, randNorm(ptsMean, residualPtsSd));
}
return { p, min, minRatio, blitzPtsMult, blitzAstMult, hotHandMult, rawPts, expPts: expPtsBase };
});
const rawTeamPtsSum = Math.max(25, draws.reduce((s, d) => s + d.rawPts, 0));
const usagePull = clamp(Math.pow(expectedRotTeamPts / rawTeamPtsSum, 0.58), 0.82, 1.20);
const finalPtsArr = draws.map(d => Math.max(0, Math.round(d.rawPts * usagePull)));
const finalTeamPtsSum = finalPtsArr.reduce((a, b) => a + b, 0);
const oppMakeEnv = teamPerfMap[oppSd] * teamShootMap[oppSd];
const ownMakeEnv = teamPerf * teamShootingSwing;
const rebMissEnv = clamp(1.0 + (1.0 - oppMakeEnv) * 0.36 + (1.0 - ownMakeEnv) * 0.12, 0.84, 1.18);
draws.forEach((d, idx) => {
const p = d.p;
const pts = finalPtsArr[idx];
const otherRealPts = Math.max(15, finalTeamPtsSum - pts);
const otherExpPts = Math.max(15, sideSumBase - d.expPts);
const teammateMakeFactor = clamp(Math.pow(otherRealPts / otherExpPts, 0.65), 0.72, 1.30);
const rebMean = Math.max(0.2, (p.reb ?? 3) * d.minRatio * paceDelta * rebMissEnv);
const astMean = Math.max(0.1, (p.ast ?? 2) * d.minRatio * sideDelta[sd] * teammateMakeFactor * d.blitzAstMult);
const isNonThreeShooter = (p.tpm ?? 0) <= 0.02 || (p.hasRealStats && (p.baseTpa ?? 0) < 0.35);
const tpmMean = isNonThreeShooter
? 0
: Math.max(0.02, (p.tpm ?? 0) * d.minRatio * sideDelta[sd] * Math.pow(teamShootingSwing, 0.55) * d.blitzPtsMult * Math.pow(d.hotHandMult, 0.40));
const blkMean = (p.blk ?? 0) <= 0.01 ? 0 : Math.max(0.01, (p.blk ?? 0) * d.minRatio * paceDelta);
const stlMean = (p.stl ?? 0) <= 0.01 ? 0 : Math.max(0.01, (p.stl ?? 0) * d.minRatio * paceDelta);
const empRebSd = p.rebSd || Math.max(1.4, Math.sqrt(rebMean) * 1.05);
const reb = rebMean <= 7.5
? sampleCalibratedCount(rebMean, empRebSd, 0.095)
: Math.max(0, Math.round(randNorm(rebMean, Math.sqrt(Math.max(1.0, empRebSd * empRebSd - Math.pow(0.095 * rebMean, 2))))));
const empAstSd = p.astSd || Math.max(1.2, Math.sqrt(astMean) * 1.02);
const ast = sampleCalibratedCount(astMean, empAstSd, 0.115);
const tpm = tpmMean > 0 ? Math.min(Math.floor(pts / 3), randPoisson(tpmMean)) : 0;
const blk = blkMean > 0 ? randPoisson(blkMean) : 0;
const stl = stlMean > 0 ? randPoisson(stlMean) : 0;
box[sd][p.name] = { min: +d.min.toFixed(1), pts, reb, ast, tpm, blk, stl };
if (sd === 'away') awayScore += pts; else homeScore += pts;
});
const remBase = clamp(targetPtsSide - sideSumBase, 0.0, 14.0);
const benchExtra = remBase <= 0.3 ? 0 : Math.max(0, Math.round(randNorm(remBase * teamPerf, Math.max(1.2, remBase * 0.35))));
if (sd === 'away') awayScore += benchExtra; else homeScore += benchExtra;
});
if (awayScore === homeScore) {
if (activeRng() < 0.5) awayScore += 3; else homeScore += 3;
}
isBlowout = Math.abs(awayScore - homeScore) >= 18;
} else if (sp === 'NHL') {
const hasRealAwaySv = !!(t.awayGoalie && t.awayGoalie.svPct);
const hasRealHomeSv = !!(t.homeGoalie && t.homeGoalie.svPct);
const awayGoalieSv = hasRealAwaySv ? t.awayGoalie.svPct : (t.awayGoalieInjury ? 0.892 : 0.903);
const homeGoalieSv = hasRealHomeSv ? t.homeGoalie.svPct : (t.homeGoalieInjury ? 0.892 : 0.903);
const svGapHome = homeGoalieSv - awayGoalieSv;
const calcGoalieFinish = (oppSv, hasRealSv, oppInjFlag) => {
const diff = 0.903 - oppSv;
const slope = oppSv >= 0.908 ? 2.2 : 1.8;
const injMult = (!hasRealSv && oppInjFlag) ? 1.04 : 1.0;
return clamp((1.0 + diff * slope) * injMult, 0.86, 1.14);
};
const awayFinishVsHomeG = calcGoalieFinish(homeGoalieSv, hasRealHomeSv, !!t.homeGoalieInjury);
const homeFinishVsAwayG = calcGoalieFinish(awayGoalieSv, hasRealAwaySv, !!t.awayGoalieInjury);
const goalGap = clamp((t.homeTargetPts || 3.1) - (t.awayTargetPts || 3.1), -1.1, 1.1);
const meltdownOn = t.blowoutQ4 !== false;
const gameDomSwing = meltdownOn ? clamp(randNorm(0, 0.05), -0.15, 0.15) : 0;
const sideMeta = {};
['away', 'home'].forEach(sd => {
const oppGoalieFinish = sd === 'away' ? awayFinishVsHomeG : homeFinishVsAwayG;
const oppGoalieInj = sd === 'away' ? !!t.homeGoalieInjury : !!t.awayGoalieInjury;
const oppHasRealSv = sd === 'away' ? hasRealHomeSv : hasRealAwaySv;
const oppSv = sd === 'away' ? homeGoalieSv : awayGoalieSv;
const myAdv = sd === 'away' ? -goalGap : goalGap;
const domDir = sd === 'away' ? -gameDomSwing : gameDomSwing;
let finishingSwing = clamp(randNorm(0.98 + domDir * 0.18, 0.13), 0.65, 1.35);
let goalieMeltdown = false;
let goalieSteal = false;
if (meltdownOn) {
const weakGoalieBoost = ((!oppHasRealSv && oppGoalieInj) ? 0.03 : 0) + (oppSv < 0.898 ? (0.898 - oppSv) * 1.1 : 0);
const eliteGoalieBoost = (oppSv >= 0.908 ? (oppSv - 0.905) * 2.2 : 0);
const meltdownProb = clamp(0.035 + Math.max(0, myAdv) * 0.028 + Math.max(0, domDir) * 0.06 + weakGoalieBoost, 0.03, 0.14);
const hotGoalieStealProb = clamp(0.045 + Math.max(0, -myAdv) * 0.025 + Math.max(0, -domDir) * 0.05 + eliteGoalieBoost, 0.04, 0.15);
const tailRoll = activeRng();
if (tailRoll < meltdownProb) {
finishingSwing *= (1.10 + activeRng() * 0.15);
goalieMeltdown = true;
} else if (tailRoll > (1 - hotGoalieStealProb)) {
finishingSwing *= (oppSv >= 0.910 ? (0.64 + activeRng() * 0.16) : (0.70 + activeRng() * 0.15));
goalieSteal = true;
}
}
const shotVolSwing = clamp(randNorm(1.0 + domDir * 0.18, 0.11), 0.74, 1.30);
const lineSwings = {
L1: clamp(randNorm(1.0, 0.15), 0.70, 1.38),
L2: clamp(randNorm(1.0, 0.15), 0.70, 1.38),
L3: clamp(randNorm(1.0, 0.12), 0.74, 1.28),
D1: clamp(randNorm(1.0, 0.12), 0.76, 1.28),
D2: clamp(randNorm(1.0, 0.12), 0.76, 1.28)
};
const actives = simState.rosters[sd].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, 'NHL'));
const targetGoalsSide = (sd === 'away' ? t.awayTargetPts : t.homeTargetPts) * sideDelta[sd];
sideMeta[sd] = {
oppGoalieFinish, finishingSwing, goalieMeltdown, goalieSteal, shotVolSwing, lineSwings, actives, targetGoalsSide,
p12Goals: 0, baseGoalsSum: 0, goalScorers: [], p12PlayerState: {}
};
});
const allocateNhlAssistsForGoal = (sd, scorerMeta, candWeights, depthSinkW) => {
const rA = activeRng();
const nAst = rA < 0.08 ? 0 : (rA < 0.30 ? 1 : 2);
if (nAst === 0) return;
const picked = new Set();
if (scorerMeta && scorerMeta.name) picked.add(scorerMeta.name);
const effWeight = (cw) => {
let w = cw.w;
if (scorerMeta) {
if (!scorerMeta.isD && !cw.isD && scorerMeta.line && cw.line === scorerMeta.line) w *= 1.38;
if (scorerMeta.pp1 && cw.pp1) w *= 1.18;
if (!scorerMeta.isD && cw.isD && !cw.pp1) w *= 0.78;
} else if (cw.isD && !cw.pp1) {
w *= 0.85;
}
return w;
};
for (let aSlot = 0; aSlot < nAst; aSlot++) {
let totW = depthSinkW;
for (let ci = 0; ci < candWeights.length; ci++) {
const cw = candWeights[ci];
if (!picked.has(cw.name)) totW += effWeight(cw);
}
if (totW <= 0) break;
let rollW = activeRng() * totW;
if (rollW < depthSinkW) continue;
rollW -= depthSinkW;
for (let ci = 0; ci < candWeights.length; ci++) {
const cw = candWeights[ci];
if (picked.has(cw.name)) continue;
rollW -= effWeight(cw);
if (rollW <= 0) {
picked.add(cw.name);
const row = box[sd][cw.name];
if (row) { row.ast += 1; row.pts += 1; }
break;
}
}
}
};
['away', 'home'].forEach(sd => {
const sm = sideMeta[sd];
let baseGoalsSum = 0;
sm.actives.forEach(p => {
const lSw = sm.lineSwings[p.line] || 1.0;
const isD = String(p.pos || '').toUpperCase() === 'D';
baseGoalsSum += (p.goals || 0.2) * sideDelta[sd];
const baseSogLambda = Math.max(0.25, (p.sog || 2.0) * sideDelta[sd] * sm.shotVolSwing * Math.pow(lSw, 0.40));
const sog12 = randPoisson(Math.max(0.14, baseSogLambda * 0.67));
const rawShPct = (p.goals || 0.20) / Math.max(0.8, p.sog || 2.0);
const shLo = sm.goalieSteal ? 0.012 : (isD ? 0.02 : 0.03);
const shHi = isD ? (sm.goalieMeltdown ? 0.15 : 0.105) : (sm.goalieMeltdown ? 0.32 : 0.225);
const effShPct = clamp(rawShPct * sm.finishingSwing * sm.oppGoalieFinish * Math.pow(lSw, 0.5), shLo, shHi);
let goals12 = 0;
for (let sIdx = 0; sIdx < sog12; sIdx++) {
if (activeRng() < effShPct) goals12 += 1;
}
const hasPp1Role = !!(p.pp1 || isNhlOffPp1D(p));
const scMeta = { name: p.name, isD, pp1: hasPp1Role, line: p.line || '' };
for (let gIdx = 0; gIdx < goals12; gIdx++) sm.goalScorers.push(scMeta);
sm.p12PlayerState[p.name] = { baseSogLambda, sog12, goals12, rawShPct, shLo, shHi, lSw, isD, hasPp1Role, scMeta };
sm.p12Goals += goals12;
});
sm.baseGoalsSum = baseGoalsSum;
const remGoals = clamp(sm.targetGoalsSide - baseGoalsSum, 0.08, 1.85);
const bGoals12 = randPoisson(Math.max(0.03, remGoals * 0.67 * sm.finishingSwing * sm.oppGoalieFinish));
for (let bIdx = 0; bIdx < bGoals12; bIdx++) sm.goalScorers.push(null);
sm.p12Goals += bGoals12;
if (sd === 'away') awayScore += sm.p12Goals; else homeScore += sm.p12Goals;
});
const p12DiffHome = sideMeta.home.p12Goals - sideMeta.away.p12Goals;
const sideAssistMeta = {};
['away', 'home'].forEach(sd => {
const sm = sideMeta[sd];
const myP12Lead = sd === 'home' ? p12DiffHome : -p12DiffHome;
const rattleMult = (meltdownOn && sm.p12Goals >= 3) ? 1.09 : 1.0;
const candWeights = [];
sm.actives.forEach(p => {
const st = sm.p12PlayerState[p.name];
const isD = st.isD;
const isL1 = !isD && (p.line === 'L1');
let p3SogMult = 1.0;
let blowoutToiMult = 1.0;
if (myP12Lead >= 3) {
p3SogMult = isL1 ? 0.68 : (isD ? 0.90 : 0.84);
blowoutToiMult = isL1 ? 0.84 : (isD ? 0.95 : 0.90);
} else if (myP12Lead <= -3) {
p3SogMult = isD ? 1.16 : (isL1 ? 0.92 : 1.02);
blowoutToiMult = isD ? 0.97 : (isL1 ? 0.91 : 0.94);
} else if (myP12Lead <= -1) {
p3SogMult = 1.08;
}
const simToi = clamp(randNorm((p.min || 17) * blowoutToiMult, 1.35), 8.5, 28.5);
const sog3 = randPoisson(Math.max(0.06, st.baseSogLambda * 0.33 * p3SogMult));
const effShPct3 = clamp(st.rawShPct * sm.finishingSwing * sm.oppGoalieFinish * Math.pow(st.lSw, 0.5) * rattleMult, st.shLo, st.shHi);
let goals3 = 0;
for (let sIdx = 0; sIdx < sog3; sIdx++) {
if (activeRng() < effShPct3) goals3 += 1;
}
for (let gIdx = 0; gIdx < goals3; gIdx++) sm.goalScorers.push(st.scMeta);
const totalGoals = st.goals12 + goals3;
const totalSog = Math.max(totalGoals, st.sog12 + sog3);
box[sd][p.name] = { min: +simToi.toFixed(1), sog: totalSog, goals: totalGoals, ast: 0, pts: totalGoals };
const roleAstMult = isD
? (st.hasPp1Role ? 1.06 : (p.line === 'D2' || p.line === 'D3' ? 0.50 : 0.66))
: (st.hasPp1Role ? 1.16 : ((p.line === 'L1' || p.line === 'L2') ? 1.04 : 0.88));
const astW = Math.max(0.02, (p.ast || 0.15) * blowoutToiMult * st.lSw * roleAstMult);
candWeights.push({ name: p.name, w: astW, isD, pp1: st.hasPp1Role, line: p.line || '' });
if (sd === 'away') awayScore += goals3; else homeScore += goals3;
});
const remGoals = clamp(sm.targetGoalsSide - sm.baseGoalsSum, 0.08, 1.85);
const bGoals3 = randPoisson(Math.max(0.02, remGoals * 0.33 * sm.finishingSwing * sm.oppGoalieFinish * rattleMult));
for (let bIdx = 0; bIdx < bGoals3; bIdx++) sm.goalScorers.push(null);
if (sd === 'away') awayScore += bGoals3; else homeScore += bGoals3;
const sumCandW = candWeights.reduce((s, x) => s + x.w, 0) || 1;
const depthSinkTop9 = sumCandW * (sm.actives.length >= 10 ? 0.28 : 0.32);
const depthSinkBench = sumCandW * 1.15;
sideAssistMeta[sd] = { candWeights, depthSinkTop9 };
for (let gIdx = 0; gIdx < sm.goalScorers.length; gIdx++) {
const scMeta = sm.goalScorers[gIdx];
allocateNhlAssistsForGoal(sd, scMeta, candWeights, scMeta ? depthSinkTop9 : depthSinkBench);
}
});
const preEnDiff = awayScore - homeScore;
if (meltdownOn && (Math.abs(preEnDiff) === 1 || Math.abs(preEnDiff) === 2)) {
const enProb = Math.abs(preEnDiff) === 2 ? 0.35 : 0.24;
if (activeRng() < enProb) {
const enSide = preEnDiff > 0 ? 'away' : 'home';
if (enSide === 'away') awayScore += 1; else homeScore += 1;
const enAct = sideMeta[enSide].actives;
if (enAct && enAct.length) {
const enScorer = weightedPick(enAct, p => (String(p.pos || '').toUpperCase() === 'D' ? 0.25 : 1.0) * ((p.goals || 0.2) + 0.15), activeRng);
if (enScorer && box[enSide][enScorer.name]) {
box[enSide][enScorer.name].goals += 1;
box[enSide][enScorer.name].sog += 1;
box[enSide][enScorer.name].pts += 1;
const am = sideAssistMeta[enSide];
if (am) {
const enMeta = { name: enScorer.name, isD: String(enScorer.pos || '').toUpperCase() === 'D', pp1: !!(enScorer.pp1 || isNhlOffPp1D(enScorer)), line: enScorer.line || '' };
allocateNhlAssistsForGoal(enSide, enMeta, am.candWeights, am.depthSinkTop9);
}
}
}
}
}
if (awayScore === homeScore) {
const otHomeProb = clamp(0.5 + goalGap * 0.08 + svGapHome * 1.4, 0.30, 0.70);
if (activeRng() < otHomeProb) homeScore += 1; else awayScore += 1;
}
isBlowout = Math.abs(preEnDiff) >= 3;
} else {
const wxPass = t.weatherPassMult || 1.0;
const wxRush = t.weatherRushMult || 1.0;
const awayTarget = (t.awayTargetPts || 21.5) * sideDelta.away;
const homeTarget = (t.homeTargetPts || 22.5) * sideDelta.home;
const gameMarginSwing = randNorm(0, 8.2); // + favors away, - favors home
const paceTotalSwing = clamp(randNorm(1.0, 0.13), 0.70, 1.35);
let awayToShift = 0, homeToShift = 0;
if (t.blowoutQ4 !== false) {
const awayQbH = t.awayQbHabit || null;
const homeQbH = t.homeQbHabit || null;
const awayToProb = (awayQbH && awayQbH.isTurnoverProne) ? 0.135 : ((awayQbH && awayQbH.isBallSecure) ? 0.055 : 0.09);
const homeToProb = (homeQbH && homeQbH.isTurnoverProne) ? 0.135 : ((homeQbH && homeQbH.isBallSecure) ? 0.055 : 0.09);
const toRoll = activeRng();
if (toRoll < awayToProb) {
const sw = 5.5 + activeRng() * 5.0;
homeToShift += sw;
awayToShift -= sw * 0.55;
} else if (toRoll > (1.0 - homeToProb)) {
const sw = 5.5 + activeRng() * 5.0;
awayToShift += sw;
homeToShift -= sw * 0.55;
}
}
const rawAwayPts = awayTarget * paceTotalSwing + gameMarginSwing * 0.68 + awayToShift + randNorm(0, 4.2);
const rawHomePts = homeTarget * paceTotalSwing - gameMarginSwing * 0.68 + homeToShift + randNorm(0, 4.2);
const quantizeNflPts = (val) => {
const v = Math.round(clamp(val, 3, 52));
if (v === 4 || v === 5) return 3;
return v;
};
awayScore = quantizeNflPts(rawAwayPts);
homeScore = quantizeNflPts(rawHomePts);
if (awayScore === homeScore) {
const otHomeProb = clamp(0.5 + (homeTarget - awayTarget) * 0.025, 0.35, 0.65);
const otAdd = activeRng() < 0.55 ? 3 : 6;
if (activeRng() < otHomeProb) homeScore += otAdd; else awayScore += otAdd;
}
isBlowout = Math.abs(awayScore - homeScore) >= 17;
['away', 'home'].forEach(sd => {
const simPts = sd === 'away' ? awayScore : homeScore;
const targetPtsSide = sd === 'away' ? awayTarget : homeTarget;
const myLead = sd === 'away' ? (awayScore - homeScore) : (homeScore - awayScore);
const scoreFactor = clamp(simPts / Math.max(10, targetPtsSide), 0.48, 1.72);
const teamPerf = clamp(Math.pow(scoreFactor, 0.50) * randNorm(1.0, 0.08), 0.65, 1.42);
const ownOlCrisisSim = sd === 'away' ? !!t.nflOlCrisisAway : !!t.nflOlCrisisHome;
const oppPassDefSim = sd === 'away' ? (t.homePassDef || t.homeDef || 1.0) : (t.awayPassDef || t.awayDef || 1.0);
const oppRushDefSim = sd === 'away' ? (t.homeRushDef || t.homeDef || 1.0) : (t.awayRushDef || t.awayDef || 1.0);
const oppBaseDefSim = sd === 'away' ? (t.baseHomeDef || 1.0) : (t.baseAwayDef || 1.0);
const sidePassDelta = Math.pow(paceDelta * (oppBaseDefSim / Math.max(0.78, oppPassDefSim)), 0.85);
const sideRushDelta = Math.pow(paceDelta * (oppBaseDefSim / Math.max(0.78, oppRushDefSim)), 0.85);
const offStallMultV89 = simPts <= 10 ? 0.74 : (simPts <= 14 ? 0.86 : 1.0);
const scriptRushMult = myLead >= 14 ? 1.12 : (myLead >= 7 ? 1.05 : (myLead <= -14 ? 0.80 : (myLead <= -7 ? 0.91 : 1.0)));
const rawScriptPassMult = myLead <= -14 ? 1.16 : (myLead <= -7 ? 1.08 : (myLead >= 14 ? 0.85 : (myLead >= 7 ? 0.94 : 1.0)));
const scriptPassMult = rawScriptPassMult * (simPts <= 13 ? 0.87 : 1.0);
const actives = simState.rosters[sd].filter(p => p.status !== 'OUT');
let qbSimPassYds = 0, qbBasePassYds = 220, qbTotalRatio = 1.0, qbPerfRatio = 1.0, qbSimPassComp = 0;
const qb = actives.find(p => normNflPos(p.pos) === 'QB');
if (qb) {
const hasNewPcSim = sd === 'away' ? !!t.newPlaycallerAway : !!t.newPlaycallerHome;
qbBasePassYds = Math.max(115, (qb.passYds || 215) * sidePassDelta * wxPass * scriptPassMult);
qbSimPassYds = Math.max(65, Math.round(randNorm(qbBasePassYds * Math.pow(teamPerf, 0.72), hasNewPcSim ? 47 : 41)));
qbTotalRatio = clamp(qbSimPassYds / Math.max(115, (qb.passYds || 215) * sidePassDelta), 0.55, 1.52);
qbPerfRatio = clamp(qbSimPassYds / Math.max(95, qbBasePassYds), 0.58, 1.48);
}
const activeTesV89 = actives.filter(x => normNflPos(x.pos) === 'TE').sort((a, b) => (b.baseRec || b.rec || 0) - (a.baseRec || a.rec || 0));
const te1NameV89 = activeTesV89.length ? activeTesV89[0].name : '';
const activeRb1V106 = actives.find(x => normNflPos(x.pos) === 'RB' && x.starter) || null;
const activeWrsV89 = actives.filter(x => normNflPos(x.pos) === 'WR').sort((a, b) => (b.baseRec || b.rec || 0) - (a.baseRec || a.rec || 0));
const topWrSetV89 = new Set(activeWrsV89.slice(0, 2).map(x => x.name));
const primaryDomZ = clamp(randNorm(0, 1.0), -2.2, 2.2);
const rawRecMap = {};
let rawRecYdsSum = 0;
const sideQbH = sd === 'away' ? (t.awayQbHabit || null) : (t.homeQbHabit || null);
const qbRealCompPct = (qb && qb.compPct) ? qb.compPct : ((sideQbH && sideQbH.compPct) ? sideQbH.compPct : 0.65);
actives.forEach(p => {
const pPos = normNflPos(p.pos);
const pHabit = p.nflHabit || 'BALANCED';
const passYds = (p === qb) ? qbSimPassYds : 0;
const passAtt = (p === qb) ? Math.max(14, Math.round(randNorm((p.passAtt || 31) * paceDelta * wxPass * rawScriptPassMult * offStallMultV89 * Math.pow(qbPerfRatio, 0.30), 4.6))) : 0;
const passComp = (p === qb) ? clamp(Math.round(passAtt * clamp(randNorm(qbRealCompPct * Math.pow(qbPerfRatio, 0.16), 0.052), 0.45, 0.85)), 6, passAtt) : 0;
if (p === qb) qbSimPassComp = passComp;
const passTd = (p === qb) ? randPoisson(Math.max(0.25, (p.passTd || 1.4) * sideDelta[sd] * Math.pow(scoreFactor, 0.55) * Math.pow(qbTotalRatio, 0.45))) : 0;
let pRushScript = scriptRushMult;
if (pPos === 'RB') {
if (pHabit === 'BELLCOW_RB' && myLead <= -14) pRushScript = 0.88;
else if (pHabit === 'POWER_GOAL_LINE_RB') pRushScript = myLead >= 7 ? scriptRushMult * 1.07 : (myLead <= -14 ? 0.72 : scriptRushMult);
else if (pHabit === 'PASS_CATCHING_RB' && myLead <= -7) pRushScript = Math.max(0.84, scriptRushMult);
}
let rushAtt = 0;
let rushYds = 0;
if ((p.rushAtt || 0) > 0 || (p.rushYds || 0) > 0) {
const baseCar = (p.rushAtt || 0) > 0 ? p.rushAtt : Math.max(0.5, (p.rushYds || 0) / 4.4);
const isBackupRbV106 = (pPos === 'RB' && !p.starter && activeRb1V106 && activeRb1V106 !== p && (p.baseRushAtt || baseCar) < 10.5);
const expCar = baseCar * wxRush * pRushScript * Math.pow(teamPerf, 0.28);
if (isBackupRbV106) {
const rb2ZeroP = clamp(
0.42 - (baseCar * 0.022) + (myLead <= -7 ? 0.12 : (myLead < 7 ? 0.08 : -0.08)),
0.20,
0.58
);
if (activeRng() < rb2ZeroP) {
rushAtt = 0;
} else {
const condExpCar = expCar / Math.max(0.50, 1.0 - rb2ZeroP * 0.72);
rushAtt = randPoisson(Math.max(0.4, condExpCar));
}
} else {
rushAtt = expCar < 4.5
? randPoisson(Math.max(0.05, expCar))
: Math.max(0, Math.round(randNorm(expCar, Math.max(1.4, expCar * 0.23))));
}
if (rushAtt > 0 && (p.rushYds || 0) > 0) {
const baseYpc = clamp((p.rushYds || 0) / Math.max(0.8, baseCar), 2.4, 6.6);
const rushMean = rushAtt * baseYpc * Math.pow(sideRushDelta, 0.65) * Math.pow(teamPerf, 0.20);
const rushSd = Math.max(5.5, rushMean * (pPos === 'QB' ? 0.44 : (isBackupRbV106 ? 0.42 : 0.33)));
rushYds = Math.max(0, Math.round(randLogNormal(rushMean, rushSd)));
}
}
const isSecondaryTeV89 = (pPos === 'TE' && te1NameV89 && p.name !== te1NameV89);
const isSecondaryWrV89 = (pPos === 'WR' && !topWrSetV89.has(p.name));
const isLowVolTargetV89 = (pPos === 'TE' || pPos === 'WR') && ((p.baseRec || p.rec || 0) < 2.3 || (p.baseRecYds || p.recYds || 0) < 26);
const isSecondaryTargetV89 = isSecondaryTeV89 || isSecondaryWrV89 || isLowVolTargetV89 || pHabit === 'BLOCKING_TE_TRAP';
const isPrimaryTargetV89 = (pPos === 'TE' && p.name === te1NameV89) || (pPos === 'WR' && topWrSetV89.has(p.name));
const rbTrailCheckdownBoost = (pPos === 'RB' && myLead <= -7)
? (pHabit === 'PASS_CATCHING_RB' ? 1.16 : (pHabit === 'POWER_GOAL_LINE_RB' ? 0.94 : 1.07))
: 1.0;
const olQuickCheckBoost = (ownOlCrisisSim && (pPos === 'TE' || (pPos === 'RB' && pHabit !== 'POWER_GOAL_LINE_RB'))) ? 1.05 : 1.0;
const recCorr = Math.pow(qbTotalRatio, 0.78) * olQuickCheckBoost * (pPos === 'RB' ? (Math.pow(offStallMultV89, 0.42) * rbTrailCheckdownBoost) : Math.pow(offStallMultV89, 0.28));
let rec = 0;
let recYdsRaw = 0;
if ((p.rec || 0) > 0) {
if (isSecondaryTargetV89) {
const baseZeroP = clamp(0.32 - (p.rec || 0.8) * 0.075, 0.14, 0.44);
const blockTePen = pHabit === 'BLOCKING_TE_TRAP' ? 0.12 : 0;
const scriptZeroAdd = (myLead >= 7 ? 0.10 : 0) + (isSecondaryTeV89 ? 0.08 : 0) + blockTePen + (0.11 * primaryDomZ);
const adjZeroP = clamp(baseZeroP + scriptZeroAdd, 0.06, 0.78);
if (activeRng() >= adjZeroP) {
const secScale = clamp(1.0 - 0.14 * primaryDomZ, 0.65, 1.32);
rec = randPoisson(Math.max(0.18, (p.rec || 0) * sideDelta[sd] * recCorr * secScale));
}
} else {
const primScale = isPrimaryTargetV89 ? clamp(1.0 + 0.10 * primaryDomZ, 0.78, 1.24) : 1.0;
rec = randPoisson(Math.max(0.2, (p.rec || 0) * sideDelta[sd] * recCorr * primScale));
}
const ypr = (p.rec || 0) > 0 ? clamp((p.recYds || 20) / Math.max(0.8, p.rec), 4.5, 22.0) : 11;
const recSdFloor = pHabit === 'DEEP_THREAT' ? 9.5 : (pHabit === 'SLOT_POSSESSION' ? 5.0 : 6.5);
const recSdPerCatch = pHabit === 'DEEP_THREAT' ? 4.3 : (pHabit === 'SLOT_POSSESSION' ? 2.3 : 3.3);
const qbPassExp = pHabit === 'DEEP_THREAT' ? 0.24 : (pHabit === 'SLOT_POSSESSION' ? 0.10 : 0.16);
if (rec > 0) {
const recMeanYds = rec * ypr * Math.pow(qbPerfRatio, qbPassExp);
recYdsRaw = randLogNormal(recMeanYds, Math.max(recSdFloor, rec * recSdPerCatch));
}
}
rawRecMap[p.name] = recYdsRaw;
rawRecYdsSum += recYdsRaw;
const rzHabitMult = (pHabit === 'REDZONE_TARGET' || (pHabit === 'POWER_GOAL_LINE_RB' && myLead >= 7)) ? 1.08 : 1.0;
const tdDriveMult = pPos === 'RB' ? (Math.pow(scoreFactor, 0.72) * Math.pow(pRushScript, 0.5) * rzHabitMult) : (Math.pow(scoreFactor, 0.60) * Math.pow(qbTotalRatio, 0.45) * rzHabitMult);
const td = (p.td || 0) > 0 ? randPoisson(Math.max(0.02, (p.td || 0) * sideDelta[sd] * tdDriveMult)) : 0;
const defPlayMult = myLead <= -7 ? 1.10 : (myLead >= 10 ? 0.90 : 1.0);
const tackles = (p.tackles || 0) > 0 ? randPoisson(Math.max(1, (p.tackles || 0) * paceDelta * defPlayMult)) : 0;
box[sd][p.name] = { passYds, passAtt, passComp, passTd, rushAtt, rushYds, rec, recYds: Math.round(recYdsRaw), td, tackles };
});
if (qb && qbSimPassComp >= 6) {
const targetRecCnt = Math.max(4, Math.round(qbSimPassComp * 0.90));
const catchersNow = actives.filter(p => box[sd][p.name] && (p.rec || 0) > 0);
let curRecSum = catchersNow.reduce((s, p) => s + (box[sd][p.name].rec || 0), 0);
let guardLoops = 0;
while (curRecSum > targetRecCnt + 2 && guardLoops < 12) {
guardLoops++;
const withCatches = catchersNow.filter(p => box[sd][p.name].rec > 0);
if (!withCatches.length) break;
const pick = weightedPick(withCatches, p => box[sd][p.name].rec, activeRng);
if (!pick) break;
const row = box[sd][pick.name];
const oldR = row.rec;
row.rec = oldR - 1;
const scaledY = oldR > 1 ? rawRecMap[pick.name] * (row.rec / oldR) : 0;
rawRecYdsSum += (scaledY - rawRecMap[pick.name]);
rawRecMap[pick.name] = scaledY;
row.recYds = Math.round(scaledY);
curRecSum--;
}
guardLoops = 0;
while (curRecSum < targetRecCnt - 3 && guardLoops < 10) {
guardLoops++;
const elig = catchersNow.filter(p => (p.rec || 0) >= 1.2);
if (!elig.length) break;
const pick = weightedPick(elig, p => (p.rec || 0.5), activeRng);
if (!pick) break;
const row = box[sd][pick.name];
const oldR = row.rec;
row.rec = oldR + 1;
const yprP = clamp((pick.recYds || 18) / Math.max(0.8, pick.rec || 2), 5.0, 18.0);
const addY = randLogNormal(yprP, yprP * 0.45);
rawRecMap[pick.name] = (rawRecMap[pick.name] || 0) + addY;
rawRecYdsSum += addY;
row.recYds = Math.round(rawRecMap[pick.name]);
curRecSum++;
}
}
if (qb && qbSimPassYds > 0 && rawRecYdsSum > 25) {
const targetRecSum = qbSimPassYds * 0.88;
const recPull = clamp(Math.pow(targetRecSum / rawRecYdsSum, 0.60), 0.70, 1.32);
actives.forEach(p => {
if (box[sd][p.name] && box[sd][p.name].rec > 0 && rawRecMap[p.name] > 0) {
box[sd][p.name].recYds = Math.max(0, Math.round(rawRecMap[p.name] * recPull));
} else if (box[sd][p.name] && box[sd][p.name].rec === 0) {
box[sd][p.name].recYds = 0;
}
});
}
const maxOffTds = Math.floor(simPts / 6);
if (qb && box[sd][qb.name] && box[sd][qb.name].passTd > maxOffTds) {
box[sd][qb.name].passTd = maxOffTds;
}
const tdScorers = actives.filter(p => box[sd][p.name] && box[sd][p.name].td > 0);
let simTdSum = tdScorers.reduce((s, p) => s + box[sd][p.name].td, 0);
while (simTdSum > maxOffTds && tdScorers.length > 0) {
const rIdx = Math.floor(activeRng() * tdScorers.length);
const pickP = tdScorers[rIdx];
if (box[sd][pickP.name].td > 0) {
box[sd][pickP.name].td -= 1;
simTdSum -= 1;
}
if (box[sd][pickP.name].td <= 0) tdScorers.splice(rIdx, 1);
}
});
}
return { awayScore, homeScore, isBlowout, box };
}
function buildDeterministicSeedKey(salt = 0) {
const g = simState.activeGame || {};
const t = simState.tuners;
const statusSig = ['away', 'home'].map(sd =>
(simState.rosters[sd] || []).map(p => `${normStr(p.name)}:${p.status}`).join(',')
).join('|');
return `${SIM_VERSION}|${simState.sport}|${g.awayAbbr}@${g.homeAbbr}|${g.gameDate || ''}|p=${t.pace}|ad=${t.awayDef}|hd=${t.homeDef}|bz=${t.blitzStar}|bq=${t.blowoutQ4 ? 1 : 0}|tr=${t.tightRef ? 1 : 0}|${statusSig}|s=${salt}`;
}
function calcCorrelatedJointForLegs(legsArr, playerDist, effSims) {
if (!legsArr || !legsArr.length) return { jointHitPct: 0, indepHitPct: 0, corrDelta: 0, fairOddsStr: '—' };
const distArrays = legsArr.map(pk => {
if (pk.metric === 'GAME_TOTAL') {
return (playerDist && playerDist._gameTotal && playerDist._gameTotal.length >= effSims) ? playerDist._gameTotal : null;
}
const pMap = playerDist && playerDist[pk.side] && playerDist[pk.side][pk.player];
if (!pMap) return null;
if (pk.metric === 'DD') {
const ptsA = pMap.pts, rebA = pMap.reb, astA = pMap.ast, blkA = pMap.blk, stlA = pMap.stl;
if (!ptsA || ptsA.length < effSims) return null;
const ddArr = new Float32Array(effSims);
for (let k = 0; k < effSims; k++) {
let c10 = 0;
if ((ptsA[k] || 0) >= 10) c10++;
if ((rebA && rebA[k] || 0) >= 10) c10++;
if ((astA && astA[k] || 0) >= 10) c10++;
if ((blkA && blkA[k] || 0) >= 10) c10++;
if ((stlA && stlA[k] || 0) >= 10) c10++;
ddArr[k] = c10 >= 2 ? 1 : 0;
}
return ddArr;
}
const stKey = metricToBoxStatKey(pk.metric);
return (stKey && pMap[stKey]) ? pMap[stKey] : null;
});
const canComputeJoint = distArrays.every(a => a && a.length >= effSims);
let indepProb = 1.0;
legsArr.forEach(pk => { indepProb *= clamp((pk.hitPct || 60) / 100, 0.01, 0.99); });
const indepHitPct = +(indepProb * 100).toFixed(1);
let jointHitPct = indepHitPct;
if (canComputeJoint && effSims > 0) {
let hitsAll = 0;
for (let i = 0; i < effSims; i++) {
let ok = true;
for (let j = 0; j < legsArr.length; j++) {
const val = distArrays[j][i];
const hit = legsArr[j].dir === 'UNDER' ? (val < legsArr[j].line) : (val > legsArr[j].line);
if (!hit) { ok = false; break; }
}
if (ok) hitsAll++;
}
const rawJ = (hitsAll / effSims) * 100;
jointHitPct = +(rawJ >= 1 ? rawJ.toFixed(1) : rawJ.toFixed(2));
}
const corrDelta = +(jointHitPct - indepHitPct).toFixed(1);
const effJointProb = jointHitPct > 0 ? (jointHitPct / 100) : Math.max(0.0002, indepProb);
const fairOddsStr = probToFairOddStr(clamp(effJointProb, 0.0002, 0.99));
return { jointHitPct, indepHitPct, corrDelta, fairOddsStr };
}
function liftLegToMainlineV893(pk, playerDist, effSims, sp) {
if (!pk) return pk;
if (sp === 'NHL' && pk.metric === 'SOG') {
return { ...pk, fairOdd: probToFairOddStr(clamp((pk.hitPct || 65) / 100, 0.01, 0.98)) };
}
const stKey = metricToBoxStatKey(pk.metric);
const arr = playerDist && playerDist[pk.side] && playerDist[pk.side][pk.player] && stKey
? playerDist[pk.side][pk.player][stKey]
: null;
if (!arr || arr.length < effSims || (pk.hitPct || 0) <= 66.5) {
return { ...pk, fairOdd: probToFairOddStr(clamp((pk.hitPct || 60) / 100, 0.01, 0.98)) };
}
const step = (sp === 'NFL' && /YDS/.test(pk.metric)) ? 5 : 1;
const isSmallCountUnder = (sp === 'NBA' && pk.dir === 'UNDER' && (pk.metric === 'AST' || pk.metric === 'REB') && pk.line <= 7.5);
const minHitAfterLift = isSmallCountUnder ? 63.5 : 60.0;
const minCushAfterLift = isSmallCountUnder ? 10 : 7;
let bestLine = pk.line;
let bestHit = pk.hitPct;
let bestCush = pk.cushPct;
const candLine = pk.dir === 'UNDER'
? +(pk.line - step).toFixed(1)
: +(pk.line + step).toFixed(1);
const validRange = candLine >= 0.5 && (pk.dir === 'OVER' ? candLine < pk.mean : candLine > pk.mean);
if (validRange) {
let hits = 0;
for (let i = 0; i < effSims; i++) {
if (pk.dir === 'UNDER' ? (arr[i] < candLine) : (arr[i] > candLine)) hits++;
}
const candHit = +((hits / effSims) * 100).toFixed(1);
const candCush = pk.dir === 'UNDER'
? (candLine > 0 ? Math.round(((candLine - pk.mean) / candLine) * 100) : 0)
: (pk.mean > 0 ? Math.round(((pk.mean - candLine) / pk.mean) * 100) : 0);
if (candHit >= minHitAfterLift && candCush >= minCushAfterLift) {
bestLine = candLine;
bestHit = candHit;
bestCush = candCush;
}
}
return {
...pk,
line: bestLine,
hitPct: bestHit,
cushPct: bestCush,
liftedToMainline: bestLine !== pk.line,
fairOdd: probToFairOddStr(clamp(bestHit / 100, 0.01, 0.98))
};
}
const PERIOD_GAMBLY_PREFIX = {
Q1: '1st Quarter ', Q2: '2nd Quarter ', Q3: '3rd Quarter ', Q4: '4th Quarter ',
H1: '1st Half ', H2: '2nd Half ', P1: '1st Period '
};
function isStretchBigQ1TrapV1014(pObj) {
if (!pObj) return false;
if (pObj.coachStaggerQ1) return true;
const posStr = String(pObj.pos || '').toUpperCase();
const isBigLike = /^(C|PF|F|F-C|C-F)$/.test(posStr) || String(pObj.posBucket || '').toUpperCase() === 'BIG';
if (!isBigLike) return false;
const tpa = Number(pObj.baseTpa ?? pObj.tpa ?? 0);
const fga = Number(pObj.baseFga ?? pObj.fga ?? 0);
const fta = Number(pObj.baseFta ?? pObj.fta ?? 0);
const ast = Number(pObj.baseAst ?? pObj.ast ?? 0);
const threeRate = fga > 0 ? (tpa / fga) : 0;
const isPrimary = !!(pObj.isPrimaryHandler || ast >= 4.8);
return !isPrimary && fta < 4.5 && (tpa >= 4.8 || (tpa >= 3.5 && threeRate >= 0.42));
}
function getNbaPeriodShareV91(isStarter, periodCode, blowoutPct = 18, playerObj = null) {
const p = String(periodCode || 'FULL').toUpperCase();
if (p === 'FULL') return 1.0;
const boExtra = Math.max(0, Number(blowoutPct || 18) - 18);
if (isStarter) {
const bMin = Number(playerObj?.baseMin ?? playerObj?.min ?? playerObj?.stats?.min?.mean ?? 31);
const bFta = Number(playerObj?.baseFta ?? playerObj?.fta ?? 0);
const bPts = Number(playerObj?.basePts ?? playerObj?.pts ?? playerObj?.stats?.pts?.mean ?? 0);
const isStretchTrap = isStretchBigQ1TrapV1014(playerObj);
const isShortStarter = !!playerObj && bMin > 0 && bMin < 27.5;
const isWorkhorse = !!playerObj && bMin >= 33.0 && !isStretchTrap && (playerObj.isPrimaryHandler || bFta >= 4.5 || bPts >= 22.0);
const isBoxedStarH1 = !!(playerObj && bPts >= 22.0 && simState && simState.tuners && simState.tuners.blitzStar > 0);
if (p === 'Q1') {
if (isStretchTrap) return 0.240;   // v10.1.4: Stretch big hay bị rút sớm phút 5–6 Q1 (giảm từ 29.5% -> 24%)
if (isShortStarter) return 0.245;  // v10.1.4: Starter phút ngắn (<27.5p) giảm share Q1
if (isBoxedStarH1) return 0.255;   // v10.9.5: Sao bị vây H1 né bẫy Q1 Over
if (isWorkhorse) return 0.300;     // Trục cày phút nặng (AD/Trae/Franz/Maxey...) đứng sân 9.5–11p Q1
return 0.285;
}
if (p === 'Q2') {
if (isStretchTrap) return 0.275;   // Stretch big nghỉ sớm Q1 -> quay lại gánh đầu Q2 nhiều hơn
if (isShortStarter) return 0.255;
if (isBoxedStarH1) return 0.215;
return 0.225;
}
if (p === 'Q3') return isBoxedStarH1 ? 0.315 : 0.280; // Starts 2nd half fresh (+3.5% Q3 adjustment for boxed star)
if (p === 'Q4') return clamp((isBoxedStarH1 ? 0.215 : 0.200) - boExtra * 0.0022, 0.145, 0.225);
if (p === 'H1') return isBoxedStarH1 ? 0.470 : 0.520;
return 0.25;
}
if (p === 'Q1') return 0.180;
if (p === 'Q2') return 0.305;
if (p === 'Q3') return 0.220;
if (p === 'Q4') return clamp(0.295 + boExtra * 0.0028, 0.280, 0.360);
if (p === 'H1') return 0.485;
return 0.25;
}
function thinValForPeriodV91(fullVal, share, rngFn) {
const fv = Math.max(0, Math.round(Number(fullVal) || 0));
if (fv === 0 || share <= 0) return 0;
if (share >= 0.999) return fv;
if (fv <= 30) {
let c = 0;
for (let k = 0; k < fv; k++) { if (rngFn() < share) c++; }
return c;
}
const sdP = Math.sqrt(fv * share * (1 - share));
let u1 = 0, u2 = 0;
while (u1 <= 1e-12) u1 = rngFn();
while (u2 <= 1e-12) u2 = rngFn();
const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
return Math.max(0, Math.min(fv, Math.round(fv * share + z * sdP)));
}
function calcPeriodStatSummaryV91(fullStatObj, share, seedStr) {
if (!fullStatObj) return { mean: 0, p20: 0, p50: 0, p80: 0 };
if (share >= 0.999) return { mean: fullStatObj.mean, p20: fullStatObj.p20, p50: fullStatObj.p50, p80: fullStatObj.p80 };
const arr = fullStatObj.arr;
if (arr && arr.length >= 200) {
const pRng = makeMulberry32(hashSeedStr(seedStr));
const n = Math.min(arr.length, 600);
const stride = Math.max(1, Math.floor(arr.length / n));
const out = new Float32Array(n);
let sum = 0;
for (let i = 0; i < n; i++) {
const v = thinValForPeriodV91(arr[i * stride], share, pRng);
out[i] = v;
sum += v;
}
out.sort();
return {
mean: +(sum / n).toFixed(1),
p20: out[Math.floor(n * 0.20)],
p50: out[Math.floor(n * 0.50)],
p80: out[Math.floor(n * 0.80)]
};
}
const mu = +((fullStatObj.mean || 0) * share).toFixed(1);
const sd = Math.sqrt(Math.max(0.2, mu * 1.15));
return {
mean: mu,
p20: Math.max(0, Math.floor(mu - 0.84 * sd)),
p50: Math.max(0, Math.round(mu)),
p80: Math.max(0, Math.ceil(mu + 0.84 * sd))
};
}
function buildQ1AutoDraftV91(playerDist, effSims, activeGame, rosters, blowoutPct = 18) {
if (!activeGame || !playerDist || !effSims) return null;
const allRungs = [];
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
const list = (rosters[sd] || [])
.filter(p => p && p.status !== 'OUT' && p.status !== 'GTD' && p.starter && p.hasRealStats)
.sort((a, b) => (Number(b.baseMin || b.min || 0) - Number(a.baseMin || a.min || 0)))
.slice(0, 5); // v10.1.4: Khóa tối đa 5 Starter/đội (tránh lỗi ESPN gắn 6 starter)
list.forEach(p => {
const pMap = playerDist[sd] && playerDist[sd][p.name];
if (!pMap) return;
const share = getNbaPeriodShareV91(true, 'Q1', blowoutPct, p);
const evalMetricQ1 = (metricKey, statKey, lineList, weightBonus = 0, is3pmFlag = false) => {
const fullArr = pMap[statKey];
if (!fullArr || fullArr.length < effSims) return;
const pRng = makeMulberry32(hashSeedStr(`Q1|${p.name}|${metricKey}|${activeGame.awayAbbr}@${activeGame.homeAbbr}`));
const q1Arr = new Float32Array(effSims);
let sum = 0;
const hookProb = isStretchBigQ1TrapV1014(p) ? 0.24 : ((Number(p.baseMin || p.min || 30) < 31.5 && !p.isPrimaryHandler) ? 0.13 : 0.05);
for (let i = 0; i < effSims; i++) {
const effShare = pRng() < hookProb ? (share * 0.62) : share;
const v = thinValForPeriodV91(fullArr[i], effShare, pRng);
q1Arr[i] = v;
sum += v;
}
const qMean = +(sum / effSims).toFixed(1);
for (const ln of lineList) {
let hits = 0;
for (let i = 0; i < effSims; i++) { if (q1Arr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < 42.0 || hitPct > 86.5) continue;
allRungs.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '',
periodScope: 'Q1', metric: metricKey, dir: 'OVER', line: ln,
milestoneLabel: `Q1 ${Math.ceil(ln)}+ ${SHORT_METRIC[metricKey] || metricKey}`,
mean: qMean, hitPct, fairOdd: probToFairOddStr(clamp(hitPct / 100, 0.01, 0.98)),
is3pm: is3pmFlag, weightBonus, q1Arr
});
}
};
const isTrueQ1Creator = !!(p.isPrimaryHandler || (p.baseAst || 0) >= 5.2);
const q1BaseMin = Number(p.baseMin || p.min || 0);
const q1BaseFta = Number(p.baseFta || p.fta || 0);
const isStretchTrap = isStretchBigQ1TrapV1014(p);
const hasPaintOrBallPressure = !!(isTrueQ1Creator || q1BaseFta >= 4.2 || (p.basePts || 0) >= 20.0);
if (isTrueQ1Creator && q1BaseMin >= 29.0 && (p.baseAst || 0) >= 4.5) evalMetricQ1('AST', 'ast', [1.5, 2.5], 6.5, false);
if (q1BaseMin >= 28.0 && (p.baseReb || 0) >= 6.8) evalMetricQ1('REB', 'reb', [1.5, 2.5, 3.5], 5.5, false);
if (!isStretchTrap && q1BaseMin >= 30.0 && (p.basePts || 0) >= 15.0) {
evalMetricQ1('PTS', 'pts', [3.5, 5.5], hasPaintOrBallPressure ? 6.0 : 3.5, false);
}
if ((p.baseTpa || p.tpa || 0) >= 6.5 && q1BaseMin >= 29.0) evalMetricQ1('3PM', 'tpm', [0.5], 2, true);
});
});
if (!allRungs.length) return null;
const finalizeBundle = (chosen, modeKey) => {
if (!chosen.length) return null;
let jHits = 0;
let indepP = 1.0;
chosen.forEach(c => { indepP *= clamp(c.hitPct / 100, 0.01, 0.99); });
for (let i = 0; i < effSims; i++) {
let ok = true;
for (let j = 0; j < chosen.length; j++) {
if (!(chosen[j].q1Arr[i] > chosen[j].line)) { ok = false; break; }
}
if (ok) jHits++;
}
const jointHitPct = +((jHits / effSims) * 100).toFixed(1);
const indepHitPct = +(indepP * 100).toFixed(1);
const fairOddsStr = probToFairOddStr(clamp(jointHitPct / 100, 0.002, 0.99));
const calcTopN = (n) => {
if (chosen.length < n) return null;
let h = 0;
for (let i = 0; i < effSims; i++) {
let ok = true;
for (let j = 0; j < n; j++) { if (!(chosen[j].q1Arr[i] > chosen[j].line)) { ok = false; break; } }
if (ok) h++;
}
const jp = +((h / effSims) * 100).toFixed(1);
return { jointHitPct: jp, fairOddsStr: probToFairOddStr(clamp(jp / 100, 0.005, 0.99)) };
};
const gamblyLines = chosen.map(c => `- ${c.player} Over ${c.line} 1st Quarter ${formatGamblyMetricLabel(c.metric, c.line)}`);
return {
mode: modeKey,
matchup: `${activeGame.awayAbbr} @ ${activeGame.homeAbbr}`,
legCount: chosen.length,
jointHitPct,
indepHitPct,
fairOddsStr,
top2Joint: calcTopN(2),
legs: chosen.map(({ q1Arr, weightBonus, is3pm, ...rest }) => rest),
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
};
const buildSharp = (allow3pm) => {
const bestByPlayer = new Map();
allRungs.forEach(r => {
if (r.is3pm && !allow3pm) return;
if (r.metric === 'PTS' && (r.line <= 1.6 || r.line > 5.6)) return; // v9.6.3: Khóa Q1 PTS vùng 3.5–5.5 (cắt 1.5 rác & 7.5+ quá dốc)
if ((r.metric === 'AST' || r.metric === 'REB') && r.line <= 0.6) return;
if (r.hitPct < 43.0 || r.hitPct > 63.0) return;
const ideal = 52.5;
const sc = (24 - Math.abs(r.hitPct - ideal) * 1.15) + r.weightBonus + (r.line >= 5.5 && r.metric === 'PTS' ? 3.5 : (r.line >= 3.5 && r.metric === 'PTS' ? 2 : 0)) + (r.metric === 'REB' && r.line >= 2.5 ? 3 : 1.5) + (r.metric === 'AST' && r.line >= 1.5 ? 2.5 : 0);
const pk = normStr(r.player);
const prev = bestByPlayer.get(pk);
if (!prev || sc > prev.sc) bestByPlayer.set(pk, { r, sc });
});
const ranked = [...bestByPlayer.values()].sort((a, b) => b.sc - a.sc).map(x => x.r);
const chosen = [];
const teamCnt = {};
let tpmCnt = 0;
for (const c of ranked) {
if (chosen.length >= 5) break;
if ((teamCnt[c.teamAbbr] || 0) >= 3) continue;
if (c.is3pm && tpmCnt >= 1) continue;
teamCnt[c.teamAbbr] = (teamCnt[c.teamAbbr] || 0) + 1;
if (c.is3pm) tpmCnt++;
chosen.push(c);
}
return finalizeBundle(chosen, 'sharp');
};
const buildStack = (allow3pm) => {
const bestByPlayerMetric = new Map();
allRungs.forEach(r => {
if (r.is3pm && !allow3pm) return;
const minH = r.is3pm ? 46.0 : 60.0;
const maxH = r.is3pm ? 68.0 : 85.0;
if (r.hitPct < minH || r.hitPct > maxH) return;
const ideal = r.is3pm ? 56.0 : 73.5;
const sc = (24 - Math.abs(r.hitPct - ideal)) + r.weightBonus + (r.mean - r.line) * 2.0;
const pmk = `${normStr(r.player)}::${r.metric}`;
const prev = bestByPlayerMetric.get(pmk);
if (!prev || sc > prev.sc) bestByPlayerMetric.set(pmk, { r, sc });
});
const ranked = [...bestByPlayerMetric.values()].sort((a, b) => b.sc - a.sc).map(x => x.r);
const chosen = [];
const playerCnt = {};
const teamCnt = {};
let tpmCnt = 0;
for (const c of ranked) {
if (chosen.length >= 10) break;
const pk = normStr(c.player);
if ((playerCnt[pk] || 0) >= 2) continue;
if ((teamCnt[c.teamAbbr] || 0) >= 5) continue;
if (c.is3pm && tpmCnt >= 2) continue;
playerCnt[pk] = (playerCnt[pk] || 0) + 1;
teamCnt[c.teamAbbr] = (teamCnt[c.teamAbbr] || 0) + 1;
if (c.is3pm) tpmCnt++;
chosen.push(c);
}
return finalizeBundle(chosen, 'stack');
};
const sharp = buildSharp(false);
const sharp3 = buildSharp(true);
const stack = buildStack(false);
const stack3 = buildStack(true);
const def = sharp || stack || sharp3 || stack3;
if (!def) return null;
return {
...def,
variants: {
sharp,
sharp3,
stack,
stack3
}
};
}
function getActiveQ1DraftV92(mc) {
const qd = mc && mc.q1AutoDraft;
if (!qd) return null;
if (qd.variants) {
const k = (q1DraftMode === 'stack' ? 'stack' : 'sharp') + (q1Include3pm ? '3' : '');
return qd.variants[k] || qd.variants.sharp || qd.variants.stack || qd;
}
return qd;
}
function evalLineOnArrV91(arr, dir, line, meanVal, effSims) {
let hits = 0;
for (let i = 0; i < effSims; i++) {
if (dir === 'UNDER' ? (arr[i] < line) : (arr[i] > line)) hits++;
}
const hitPct = +((hits / effSims) * 100).toFixed(1);
const cushPct = dir === 'UNDER'
? (line > 0 ? Math.round(((line - meanVal) / line) * 100) : 0)
: (meanVal > 0 ? Math.round(((meanVal - line) / meanVal) * 100) : 0);
return { line, hitPct, cushPct, fairOdd: probToFairOddStr(clamp(hitPct / 100, 0.01, 0.98)) };
}
function buildLadderForLegV91(pk, playerDist, effSims, sp) {
if (!pk) return { ladder: [], ladderIdx: 0 };
if (sp === 'NHL' && pk.metric === 'SOG') {
const single = { line: pk.line, hitPct: pk.hitPct, cushPct: pk.cushPct, fairOdd: pk.fairOdd || probToFairOddStr(clamp((pk.hitPct || 65) / 100, 0.01, 0.98)), tag: 'Chuẩn' };
return { ladder: [single], ladderIdx: 0 };
}
const stKey = metricToBoxStatKey(pk.metric);
const arr = playerDist && playerDist[pk.side] && playerDist[pk.side][pk.player] && stKey
? playerDist[pk.side][pk.player][stKey]
: null;
if (!arr || arr.length < effSims) {
const single = { line: pk.line, hitPct: pk.hitPct, cushPct: pk.cushPct, fairOdd: pk.fairOdd || probToFairOddStr(clamp((pk.hitPct || 60) / 100, 0.01, 0.98)), tag: 'Chuẩn' };
return { ladder: [single], ladderIdx: 0 };
}
const step = (sp === 'NFL' && /YDS/.test(pk.metric)) ? 5 : 1;
const saferLine = pk.dir === 'UNDER' ? +(pk.line + step).toFixed(1) : +(pk.line - step).toFixed(1);
const sharperLine = pk.dir === 'UNDER' ? +(pk.line - step).toFixed(1) : +(pk.line + step).toFixed(1);
const rungs = [];
if (saferLine >= 0.5 && !(sp === 'NFL' && pk.metric === 'REC' && saferLine <= 2.5) && !(sp === 'NFL' && pk.metric === 'REC_YDS' && saferLine <= 20.5)) {
const evS = evalLineOnArrV91(arr, pk.dir, saferLine, pk.mean, effSims);
if (evS.hitPct <= 88.0) rungs.push({ ...evS, tag: 'Sàn' });
}
const evC = evalLineOnArrV91(arr, pk.dir, pk.line, pk.mean, effSims);
const midIdx = rungs.length;
rungs.push({ ...evC, tag: 'Chuẩn' });
if (sharperLine >= 0.5) {
const evH = evalLineOnArrV91(arr, pk.dir, sharperLine, pk.mean, effSims);
if (evH.hitPct >= 28.0) rungs.push({ ...evH, tag: 'Cao' });
}
return { ladder: rungs, ladderIdx: midIdx };
}
function liftLegToMarketV91(pk, playerDist, effSims, sp) {
if (!pk) return pk;
if (sp === 'NHL' && pk.metric === 'SOG') {
return { ...pk, liftedToMarket: false, fairOdd: probToFairOddStr(clamp((pk.hitPct || 65) / 100, 0.01, 0.98)) };
}
const stKey = metricToBoxStatKey(pk.metric);
const arr = playerDist && playerDist[pk.side] && playerDist[pk.side][pk.player] && stKey
? playerDist[pk.side][pk.player][stKey]
: null;
if (!arr || arr.length < effSims) {
return { ...pk, liftedToMarket: false, fairOdd: probToFairOddStr(clamp((pk.hitPct || 64) / 100, 0.01, 0.98)) };
}
const step = (sp === 'NFL' && /YDS/.test(pk.metric)) ? 5 : 1;
const minHitTarget = 62.0;
const idealHit = 66.5;
let bestEv = evalLineOnArrV91(arr, pk.dir, pk.line, pk.mean, effSims);
let bestDist = Math.abs(bestEv.hitPct - idealHit);
for (let st = 1; st <= 3; st++) {
const candLine = pk.dir === 'UNDER'
? +(pk.line - step * st).toFixed(1)
: +(pk.line + step * st).toFixed(1);
if (candLine < 0.5) break;
if (pk.dir === 'OVER' && candLine > pk.mean - 0.5) break;
if (pk.dir === 'UNDER' && candLine < pk.mean + 0.5) break;
const ev = evalLineOnArrV91(arr, pk.dir, candLine, pk.mean, effSims);
if (ev.hitPct < minHitTarget) break;
const dist = Math.abs(ev.hitPct - idealHit);
if (dist < bestDist || (bestEv.hitPct > 73.5 && ev.hitPct >= minHitTarget)) {
bestEv = ev;
bestDist = dist;
}
}
return {
...pk,
line: bestEv.line,
hitPct: bestEv.hitPct,
cushPct: bestEv.cushPct,
liftedToMarket: bestEv.line !== pk.line,
liftedToMainline: bestEv.line !== pk.line,
fairOdd: bestEv.fairOdd
};
}
function liftLegToSharpV93(pk, playerDist, effSims, sp) {
if (!pk) return pk;
if (sp === 'NHL' && pk.metric === 'SOG') {
return { ...pk, liftedToSharp: false, liftedToMarket: false, fairOdd: probToFairOddStr(clamp((pk.hitPct || 65) / 100, 0.01, 0.98)) };
}
const stKey = metricToBoxStatKey(pk.metric);
const arr = playerDist && playerDist[pk.side] && playerDist[pk.side][pk.player] && stKey
? playerDist[pk.side][pk.player][stKey]
: null;
if (!arr || arr.length < effSims) {
return { ...pk, liftedToSharp: false, fairOdd: probToFairOddStr(clamp((pk.hitPct || 63) / 100, 0.01, 0.98)) };
}
const step = (sp === 'NFL' && /YDS/.test(pk.metric)) ? 5 : 1;
const minHitSharp = 58.0;
const maxHitSharp = 63.5;
const idealHit = 60.2;
const minRealGap = Math.max(0.8, (Number(pk.mean) || 0) * 0.065);
const isPositiveSimCush = (lnVal) => pk.dir === 'UNDER' ? (lnVal >= pk.mean + minRealGap) : (lnVal <= pk.mean - minRealGap);
let bestEv = evalLineOnArrV91(arr, pk.dir, pk.line, pk.mean, effSims);
let bestValid = isPositiveSimCush(bestEv.line) && (bestEv.hitPct >= minHitSharp && bestEv.hitPct <= maxHitSharp);
let bestDist = Math.abs(bestEv.hitPct - idealHit);
for (let st = 1; st <= 5; st++) {
const candLine = pk.dir === 'UNDER'
? +(pk.line - step * st).toFixed(1)
: +(pk.line + step * st).toFixed(1);
if (candLine < 0.5) break;
if (!isPositiveSimCush(candLine)) break;
const ev = evalLineOnArrV91(arr, pk.dir, candLine, pk.mean, effSims);
if (ev.hitPct < minHitSharp) break;
const inBand = (ev.hitPct >= minHitSharp && ev.hitPct <= maxHitSharp);
const dist = Math.abs(ev.hitPct - idealHit);
if ((inBand && !bestValid) || (inBand === bestValid && dist < bestDist)) {
bestEv = ev;
bestValid = inBand;
bestDist = dist;
}
}
return {
...pk,
line: bestEv.line,
hitPct: bestEv.hitPct,
cushPct: bestEv.cushPct,
liftedToSharp: bestEv.line !== pk.line,
liftedToMarket: bestEv.line !== pk.line,
liftedToMainline: bestEv.line !== pk.line,
fairOdd: bestEv.fairOdd
};
}
function recalcDraftAfterRungChangeV91(draftObj) {
if (!draftObj || !Array.isArray(draftObj.legs) || !draftObj.legs.length) return;
const mc = simState.mcResults;
const pDist = mc && mc._playerDist;
const effSims = (mc && mc.nSims) || 3000;
const legs = draftObj.legs;
if (pDist) {
const jAll = calcCorrelatedJointForLegs(legs, pDist, effSims);
draftObj.jointHitPct = jAll.jointHitPct;
draftObj.indepHitPct = jAll.indepHitPct;
draftObj.corrDelta = jAll.corrDelta;
draftObj.fairOddsStr = jAll.fairOddsStr;
draftObj.top2Joint = legs.length >= 2 ? calcCorrelatedJointForLegs(legs.slice(0, 2), pDist, effSims) : null;
draftObj.top3Joint = legs.length >= 3 ? calcCorrelatedJointForLegs(legs.slice(0, 3), pDist, effSims) : null;
} else {
let indep = 1.0;
legs.forEach(l => { indep *= clamp((l.hitPct || 58) / 100, 0.01, 0.99); });
const pct = +(indep * 100).toFixed(1);
draftObj.jointHitPct = pct;
draftObj.indepHitPct = pct;
draftObj.fairOddsStr = probToFairOddStr(indep);
}
draftObj.gamblyText = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${legs.map(pk => `- ${pk.player} ${pk.dir === 'UNDER' ? 'Under' : 'Over'} ${pk.line} ${formatGamblyMetricLabel(pk.metric, pk.line)}`).join('\n')}`;
}
function shortBookLabelV91(bKey) {
if (bKey === 'draftkings') return 'DK';
if (bKey === 'fanduel') return 'FD';
if (bKey === 'fanatics') return 'FAN';
return String(bKey || '').toUpperCase().slice(0, 4);
}
function formatAmericanOddV91(n) {
const num = Number(n);
if (!Number.isFinite(num)) return '—';
return num > 0 ? `+${Math.round(num)}` : `${Math.round(num)}`;
}
function getSavedOddsApiKeyV91() {
try { return String(localStorage.getItem(SIM_ODDS_KEY_STORAGE) || '').trim(); } catch (e) { return ''; }
}
function evaluateLiveOddsAgainstSimsV91(rawOddsPayload, mc, rosters, sp) {
if (!rawOddsPayload || !Array.isArray(rawOddsPayload.props) || !mc) return { evPicks: [], lookup: {} };
const pDist = mc._playerDist;
const effSims = mc.nSims || 3000;
const lookup = {};
const evCands = [];
const coreEvCands = [];
const bombEvCands = [];
const allMatched = [];
const findPlayerDistAndMeta = (pName) => {
const ck = canonName(pName) || normStr(pName);
for (const sd of ['away', 'home']) {
const rObj = (rosters[sd] || []).find(p => p && ((canonName(p.name) || normStr(p.name)) === ck));
if (rObj) {
const dObj = pDist && pDist[sd] ? pDist[sd][rObj.name] : null;
const bfObj = mc.boxForecast && mc.boxForecast[sd] ? mc.boxForecast[sd].find(x => x.name === rObj.name) : null;
return { side: sd, rObj, dObj, bfObj };
}
}
return null;
};
rawOddsPayload.props.forEach(pr => {
const match = findPlayerDistAndMeta(pr.player);
if (!match || !match.rObj) return;
const { side, rObj, dObj, bfObj } = match;
if (rObj.status === 'OUT' || rObj.status === 'GTD') return;
const stKey = metricToBoxStatKey(pr.metric);
const arr = dObj && stKey ? dObj[stKey] : null;
const bfStat = bfObj && bfObj.stats && stKey ? bfObj.stats[stKey] : null;
if (!arr && !bfStat) return;
let simHitPct = null;
const meanVal = bfStat ? bfStat.mean : 0;
if (arr && arr.length >= 200) {
let hits = 0;
for (let i = 0; i < arr.length; i++) {
if (pr.dir === 'UNDER' ? (arr[i] < pr.line) : (arr[i] > pr.line)) hits++;
}
simHitPct = +((hits / arr.length) * 100).toFixed(1);
} else if (bfStat) {
const sdEst = Math.max(0.8, ((bfStat.p80 - bfStat.p20) / 1.68) || Math.sqrt(Math.max(1, meanVal)));
const z = (pr.line - meanVal) / sdEst;
const cdf = 0.5 * (1 + Math.tanh(0.79788456 * (z + 0.044715 * z * z * z)));
simHitPct = +((pr.dir === 'UNDER' ? cdf : (1 - cdf)) * 100).toFixed(1);
}
if (simHitPct === null) return;
const simProb = clamp(simHitPct / 100, 0.01, 0.99);
const bestDec = Number(pr.bestDec) || 1.9;
const evPct = Math.round(((simProb * bestDec) - 1) * 100);
const fairOdd = probToFairOddStr(simProb);
const teamAbbr = side === 'away' ? (simState.activeGame?.awayAbbr || '') : (simState.activeGame?.homeAbbr || '');
const secretInfoFlag = (evPct >= 24 && Math.abs(pr.bestOdd) <= 165);
const lkKey = `${canonName(rObj.name) || normStr(rObj.name)}::${pr.metric}::${pr.dir}::${pr.line}`;
const enriched = {
player: rObj.name,
side,
teamAbbr,
metric: pr.metric,
dir: pr.dir,
line: pr.line,
mean: meanVal,
p20: bfStat ? bfStat.p20 : 0,
p80: bfStat ? bfStat.p80 : 0,
p90: bfStat ? (bfStat.p90 !== undefined ? bfStat.p90 : bfStat.p80) : 0,
simHitPct,
impliedPct: pr.impliedPct,
bestBook: pr.bestBook,
bestBookLbl: shortBookLabelV91(pr.bestBook),
bestOdd: pr.bestOdd,
bestOddStr: formatAmericanOddV91(pr.bestOdd),
bestDec,
fairOdd,
evPct,
secretInfoFlag,
isAlt: !!pr.isAlt,
pos: String(rObj.pos || '').toUpperCase(),
starter: !!rObj.starter,
baseRushAtt: Number(rObj.baseRushAtt) || 0,
isRb2DecoyTrap: !!getTrashPropBlockReasonV1071(rObj, pr.metric, pr.dir, pr.line, meanVal, sp, rosters[side]),
trashBlockReason: getTrashPropBlockReasonV1071(rObj, pr.metric, pr.dir, pr.line, meanVal, sp, rosters[side]),
inP80: pr.dir === 'UNDER' ? (pr.line >= (bfStat ? bfStat.p20 : 0)) : (pr.line <= (bfStat ? bfStat.p80 : 0)),
inP90: pr.dir === 'UNDER' ? (pr.line >= (bfStat ? bfStat.p20 : 0)) : (pr.line <= (bfStat ? (bfStat.p90 ?? bfStat.p80) : 0)),
books: pr.books || {}
};
lookup[lkKey] = enriched;
allMatched.push(enriched);
if (sp === 'NHL' && (pr.metric !== 'SOG' || pr.dir !== 'OVER' || pr.line > 1.6 || Number(rObj.min || rObj.baseMin || 0) < 15.0 || /^(L[34]|D3)$/i.test(String(rObj.line || '')))) return;
const sanityOkV1082 = ((simHitPct - (Number(pr.impliedPct) || 50)) <= 18.0) && (evPct <= 35);
const inSimMeanEnvelope = (pr.dir === 'UNDER') ? (pr.line >= meanVal) : (pr.line <= meanVal);
const inSimBreakoutEnvelope = (pr.dir === 'OVER') && ((enriched.p90 || enriched.p80 || 0) > pr.line);
if (sanityOkV1082 && !enriched.isRb2DecoyTrap && evPct >= 2 && simHitPct >= 62.0 && inSimMeanEnvelope && pr.bestOdd >= -250 && pr.bestOdd <= 160) {
coreEvCands.push(enriched);
}
if (sanityOkV1082 && !enriched.isRb2DecoyTrap && evPct >= 5 && simHitPct >= 50.0 && inSimMeanEnvelope && pr.bestOdd >= -135 && pr.bestOdd <= 350) {
evCands.push(enriched);
}
if (evPct >= 6 && simHitPct >= 18.0 && simHitPct <= 40.0 && inSimBreakoutEnvelope && pr.bestOdd >= 180 && pr.bestOdd <= 900) {
bombEvCands.push(enriched);
}
});
const dedupeTop = (arr, limit) => {
arr.sort((a, b) => (b.evPct - a.evPct) || (b.bestOdd - a.bestOdd) || (b.simHitPct - a.simHitPct));
const out = [];
const seen = new Set();
for (const c of arr) {
const pk = normStr(c.player);
if (seen.has(pk)) continue;
seen.add(pk);
out.push(c);
if (out.length >= limit) break;
}
return out;
};
const evPicks = dedupeTop(evCands, 8);
const coreEvPicks = dedupeTop(coreEvCands, 6);
const bombEvPicks = dedupeTop(bombEvCands, 6);
return { evPicks, coreEvPicks, bombEvPicks, allMatched, lookup };
}
const SIM_MKT_PREFS_KEY = 'checkkeo_ev_scanner_v107';
const EV_TIERS_V107 = {
u1k:      { key: 'u1k',      label: '🎯 Dưới +1K',    sub: '+300→+950',    targetDec: 6.2,   minDec: 3.5,   maxDec: 10.5,   defLegs: 4, minHit: 60, maxHit: 85 },
'1k_10k': { key: '1k_10k',   label: '🔥 +1K→+10K',    sub: '+1K→+10K',     targetDec: 42.0,  minDec: 11.0,  maxDec: 101.0,  defLegs: 5, minHit: 45, maxHit: 80 },
'10k_25k':{ key: '10k_25k',  label: '💣 +10K→+25K',   sub: '+10K→+25K',    targetDec: 165.0, minDec: 101.0, maxDec: 260.0,  defLegs: 6, minHit: 22, maxHit: 76 },
'25k_plus':{ key: '25k_plus',label: '🚀 Trên +25K',   sub: '+25K→+100K+',  targetDec: 480.0, minDec: 251.0, maxDec: 5000.0, defLegs: 8, minHit: 15, maxHit: 74 },
kalshi_combo: { key: 'kalshi_combo', label: '🔥 Combo Sàn 8–10 Chân', sub: 'Kiểu Kalshi · 7 Sàn + 3 Trục', targetDec: 48.0, minDec: 15.0, maxDec: 450.0, defLegs: 10, minHit: 32, maxHit: 90, isKalshi: true }
};
const mktBuilderPrefs = {
sourceMode: 'auto',  // 'auto' (API nếu có, không thì 0đ Sim) | 'paste' (dán 0đ) | 'api' (live key)
book: 'best',        // 'best' | 'draftkings' | 'fanduel' | 'fanatics'
targetTier: '1k_10k',// 'u1k' | '1k_10k' | '10k_25k' | '25k_plus'
ceilMode: 'p80',     // 'mean' | 'p80' | 'p90'
legs: 0,             // 0 = Auto | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12
dir: 'all',          // 'all' | 'over' | 'under'
includeAlt: true,
onlyGoodEv: true,    // Lọc EV >= -3% (khi có giá sàn/dán)
showPasteBox: false,
pasteRaw: '',
rerollIdx: 0,
legSwaps: {}
};
const simFoldOpen = {
evScanner: false,
evBlocked: false,
hw13Box: false,
apOpts: false,
apCheat: false,
apScanned: false
};
function rerenderKeepScrollV1081(renderFn) {
const prevY = typeof window !== 'undefined' ? (window.scrollY || window.pageYOffset || 0) : 0;
renderFn();
if (typeof window !== 'undefined' && typeof requestAnimationFrame === 'function') {
requestAnimationFrame(() => {
try { window.scrollTo(0, prevY); } catch (e) {}
});
}
}
try {
const svM = JSON.parse(localStorage.getItem(SIM_MKT_PREFS_KEY) || 'null');
if (svM && typeof svM === 'object') {
if (['auto', 'paste', 'api'].includes(svM.sourceMode)) mktBuilderPrefs.sourceMode = svM.sourceMode;
if (['best', 'draftkings', 'fanduel', 'fanatics'].includes(svM.book)) mktBuilderPrefs.book = svM.book;
if (EV_TIERS_V107[String(svM.targetTier)]) mktBuilderPrefs.targetTier = String(svM.targetTier);
if (['mean', 'p80', 'p90'].includes(svM.ceilMode)) mktBuilderPrefs.ceilMode = svM.ceilMode;
if ([0, 3, 4, 5, 6, 7, 8, 10, 12].includes(Number(svM.legs))) mktBuilderPrefs.legs = Number(svM.legs);
if (['all', 'over', 'under'].includes(svM.dir)) mktBuilderPrefs.dir = svM.dir;
if (typeof svM.includeAlt === 'boolean') mktBuilderPrefs.includeAlt = svM.includeAlt;
if (typeof svM.onlyGoodEv === 'boolean') mktBuilderPrefs.onlyGoodEv = svM.onlyGoodEv;
}
} catch (e) {}
function saveMktBuilderPrefsV106() {
try {
localStorage.setItem(SIM_MKT_PREFS_KEY, JSON.stringify({
sourceMode: mktBuilderPrefs.sourceMode,
book: mktBuilderPrefs.book,
targetTier: mktBuilderPrefs.targetTier,
ceilMode: mktBuilderPrefs.ceilMode,
legs: mktBuilderPrefs.legs,
dir: mktBuilderPrefs.dir,
includeAlt: mktBuilderPrefs.includeAlt,
onlyGoodEv: mktBuilderPrefs.onlyGoodEv
}));
} catch (e) {}
}
function snapHalfLineV107(val, step, dir) {
const v = Number(val);
if (!Number.isFinite(v) || v <= 0) return 0.5;
if (step >= 5) {
const base = dir === 'UNDER' ? Math.ceil(v / 5) * 5 : Math.floor(v / 5) * 5;
return Math.max(4.5, +(base - 0.5).toFixed(1));
}
const base = dir === 'UNDER' ? Math.ceil(v) : Math.floor(v);
return Math.max(0.5, +(base - 0.5).toFixed(1));
}
function getTrashPropBlockReasonV1071(pObj, metric, dir, line, mean, sp, sideRoster) {
if (!pObj || dir !== 'OVER') return '';
const ln = Number(line) || 0;
const mu = Number(mean) || 0;
if (sp === 'NFL') {
const nflPos = normNflPos(pObj.pos || pObj.playerPos || '');
if (nflPos === 'RB') {
const activeRbs = (sideRoster || []).filter(x => x && x.status !== 'OUT' && normNflPos(x.pos) === 'RB');
const rb1 = activeRbs.find(x => x.starter)
|| [...activeRbs].sort((a, b) => ((b.stats?.rushYds?.mean || b.baseRushYds || 0) - (a.stats?.rushYds?.mean || a.baseRushYds || 0)))[0];
const rb1Rush = rb1 ? (rb1.stats?.rushYds?.mean || rb1.baseRushYds || 0) : 0;
const isBackupRb = !pObj.starter || (rb1 && normStr(rb1.name) !== normStr(pObj.name) && rb1Rush >= 35);
if (isBackupRb) {
if (metric === 'REC' && (ln <= 2.5 || mu < 3.0)) return 'Bẫy RB2 dự bị nhận bóng (≤2.5 Rec · dễ 0–2 catch)';
if (metric === 'REC_YDS' && (ln <= 25.5 || mu < 28)) return 'Bẫy RB2 dự bị nhận yard (dễ 0–2 touch)';
if (metric === 'RUSH_YDS' && (ln <= 29.5 || mu < 32)) return 'Bẫy RB2 dự bị chạy bộ (dễ 0–3 carries)';
if (metric === 'RUSH_ATT' && (ln <= 7.5 || mu < 8.0)) return 'Bẫy RB2 dự bị carries thấp';
if (metric === 'RUSH_REC_YDS' && mu < 48) return 'Bẫy RB2 dự bị tổng yard thấp';
if (metric === 'ANYTIME_TD' && mu < 0.30) return 'Bẫy RB2 dự bị TD thấp';
}
}
if (nflPos === 'WR' || nflPos === 'TE') {
if (metric === 'REC' && (ln <= 2.5 || (!pObj.starter && mu < 3.0))) return `Bẫy ${nflPos} phụ ≤2.5 Rec (dễ ăn trứng)`;
if (metric === 'REC_YDS' && (ln <= 20.5 || (!pObj.starter && mu < 30))) return `Bẫy ${nflPos} phụ mốc yard thấp (dễ ăn trứng)`;
if (metric === 'ANYTIME_TD' && !pObj.starter && mu < 0.28) return `Bẫy ${nflPos} dự bị TD thấp`;
}
} else if (sp === 'NBA') {
const pMin = Number(pObj.stats?.min?.mean ?? pObj.baseMin ?? pObj.min ?? 0);
if (!pObj.starter && pMin > 0 && pMin < 20.0) {
return `Dự bị NBA ít phút (${pMin.toFixed(1)}p < 20p) — chặn chân rác`;
}
} else if (sp === 'NHL') {
const pToiNhl = Number(pObj.stats?.min?.mean ?? pObj.baseMin ?? pObj.min ?? 0);
if (pToiNhl > 0 && pToiNhl < 15.0) {
return `TOI NHL thấp (${pToiNhl.toFixed(1)}p < 15p) — chặn cầu thủ tuyến dưới`;
}
if (/^(L[34]|D3)$/i.test(String(pObj.line || ''))) {
return `Tuyến dưới NHL (${pObj.line}) — chặn chân rác`;
}
if (metric !== 'SOG') {
return `Khóa kỷ luật NHL: chỉ đánh 2+ SOG (chặn ${metric} biến động cao)`;
}
if (metric === 'SOG' && ln > 1.6) {
return 'Khóa chuẩn NHL: chỉ đánh 2+ SOG (Over 1.5)';
}
if (String(pObj.pos || '').toUpperCase() === 'D' && !pObj.pp1 && mu < 2.2) {
return 'Hậu vệ NHL không PP1, volume sút thấp — chặn chân rác';
}
}
return '';
}
function generateSimRungsV107(mc, sp, activeGame) {
const rows = [];
const blocked = [];
if (!mc || !mc.boxForecast || !activeGame) return { rows, blocked };
const marketsCfg = sp === 'NFL'
? [
{ m: 'PASS_YDS', k: 'passYds', step: 5, minMean: 120, posOk: p => normNflPos(p.pos) === 'QB' },
{ m: 'RUSH_YDS', k: 'rushYds', step: 5, minMean: 22, posOk: p => ['RB', 'QB'].includes(normNflPos(p.pos)) },
{ m: 'REC_YDS',  k: 'recYds',  step: 5, minMean: 26, posOk: p => ['WR', 'TE', 'RB'].includes(normNflPos(p.pos)) },
{ m: 'REC',      k: 'rec',     step: 1, minMean: 2.8, posOk: p => ['WR', 'TE', 'RB'].includes(normNflPos(p.pos)) },
{ m: 'RUSH_REC_YDS', k: 'rushRecYds', step: 5, minMean: 48, posOk: p => normNflPos(p.pos) === 'RB' },
{ m: 'ANYTIME_TD', k: 'td', step: 1, minMean: 0.22, isBinary: true, posOk: p => ['RB', 'WR', 'TE', 'QB'].includes(normNflPos(p.pos)) }
]
: (sp === 'NHL'
? [
{ m: 'SOG', k: 'sog', step: 1, minMean: 1.9, nhlSogLock: true, posOk: p => (Number(p.stats?.min?.mean ?? p.baseMin ?? 0) >= 15.0) && !/^(L[34]|D3)$/i.test(String(p.line || '')) && !(String(p.pos || '').toUpperCase() === 'D' && !p.pp1 && Number(p.stats?.sog?.mean || 0) < 2.2) }
]
: [
{ m: 'PTS', k: 'pts', step: 1, minMean: 7.5, posOk: () => true },
{ m: 'REB', k: 'reb', step: 1, minMean: 3.5, posOk: () => true },
{ m: 'AST', k: 'ast', step: 1, minMean: 2.5, posOk: () => true },
{ m: '3PM', k: 'tpm', step: 1, minMean: 1.2, posOk: () => true },
{ m: 'PRA', k: 'pra', step: 1, minMean: 14.0, posOk: () => true },
{ m: 'PR',  k: 'pr',  step: 1, minMean: 11.0, posOk: () => true },
{ m: 'PA',  k: 'pa',  step: 1, minMean: 11.0, posOk: p => !(/^(C|PF)$/i.test(String(p.pos || '')) && (Number(p.baseAst) || 0) < 5.0) },
{ m: 'RA',  k: 'ra',  step: 1, minMean: 6.5,  posOk: () => true }
]);
const seenRung = new Set();
const seenBlockKey = new Set();
const pushBlockedOnce = (entry) => {
const bk = `${normStr(entry.player)}::${entry.metric}::${entry.dir}::${entry.line}`;
if (seenBlockKey.has(bk)) return;
seenBlockKey.add(bk);
blocked.push(entry);
};
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
const list = mc.boxForecast[sd] || [];
list.forEach(p => {
if (!p || !p.stats) return;
if (p.status === 'OUT' || p.status === 'GTD') {
pushBlockedOnce({
player: p.name, teamAbbr, metric: 'STATUS', dir: 'OVER', line: 0.5,
reason: `Cầu thủ đang ${p.status} — khóa tự động tránh DNP`
});
return;
}
marketsCfg.forEach(cfg => {
if (!cfg.posOk(p)) return;
const st = p.stats[cfg.k];
if (!st) return;
const mean = Number(st.mean) || 0;
const p20 = Number(st.p20) || 0;
const p80 = Number(st.p80) || mean;
const p90 = Number(st.p90 ?? st.p80) || p80;
if (mean > 0 && mean < cfg.minMean) {
const earlyTrash = getTrashPropBlockReasonV1071(p, cfg.m, 'OVER', snapHalfLineV107(Math.max(mean, cfg.step >= 5 ? 10 : 2.5), cfg.step, 'OVER'), mean, sp, list);
if (earlyTrash) {
pushBlockedOnce({
player: p.name, teamAbbr, metric: cfg.m, dir: 'OVER',
line: cfg.isBinary ? 0.5 : snapHalfLineV107(Math.max(mean, cfg.step >= 5 ? 10 : 2.5), cfg.step, 'OVER'),
reason: earlyTrash
});
}
return;
}
if (mean < cfg.minMean) return;
if (cfg.isBinary) {
const binTrash = getTrashPropBlockReasonV1071(p, cfg.m, 'OVER', 0.5, mean, sp, list);
if (binTrash) {
pushBlockedOnce({ player: p.name, teamAbbr, metric: cfg.m, dir: 'OVER', line: 0.5, reason: binTrash });
return;
}
const hitPct = evalHitPctFromStatV105(st, 'OVER', 0.5, cfg.m);
if (!hitPct || hitPct < 10 || hitPct > 86) return;
const prob = clamp(hitPct / 100, 0.05, 0.95);
const fairDec = +(1 / prob).toFixed(3);
const estDec = Math.max(1.12, +(fairDec * 0.96).toFixed(3));
const estOdd = Number(decToAmericanStrV105(estDec));
rows.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '', starter: !!p.starter,
metric: cfg.m, dir: 'OVER', line: 0.5, mean, p20, p80, p90,
simHitPct: hitPct, fairOdd: probToFairOddStr(prob),
useBook: 'sim', useBookLbl: 'Sim Fair', useOdd: estOdd, useOddStr: formatAmericanOddV91(estOdd),
useDec: estDec, useImpliedPct: +((1 / estDec) * 100).toFixed(1), useEvPct: 0,
isAlt: true, isSimSynth: true,
inMean: hitPct >= 50, inP80: true, inP90: true,
ceilTag: 'TD/Goal'
});
return;
}
if (cfg.nhlSogLock) {
const sogTrash = getTrashPropBlockReasonV1071(p, 'SOG', 'OVER', 1.5, mean, sp, list);
if (sogTrash) {
pushBlockedOnce({ player: p.name, teamAbbr, metric: 'SOG', dir: 'OVER', line: 1.5, reason: sogTrash });
return;
}
const hit15 = evalHitPctFromStatV105(st, 'OVER', 1.5, 'SOG');
if (hit15 && hit15 >= 48) {
const prob = clamp(hit15 / 100, 0.05, 0.95);
const estDec = Math.max(1.15, +((1 / prob) * 0.96).toFixed(3));
const estOdd = Number(decToAmericanStrV105(estDec));
rows.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '', starter: !!p.starter,
metric: 'SOG', dir: 'OVER', line: 1.5, mean, p20, p80, p90,
simHitPct: hit15, fairOdd: probToFairOddStr(prob),
useBook: 'sim', useBookLbl: 'Sim Fair', useOdd: estOdd, useOddStr: formatAmericanOddV91(estOdd),
useDec: estDec, useImpliedPct: +((1 / estDec) * 100).toFixed(1), useEvPct: 0,
isAlt: false, isSimSynth: true,
inMean: 1.5 <= mean + 0.01, inP80: 1.5 <= p80 + 0.01, inP90: 1.5 <= p90 + 0.01,
ceilTag: 1.5 <= mean + 0.01 ? '≤ Mean' : '≤ P80'
});
}
if (mean >= 2.2) {
pushBlockedOnce({
player: p.name, teamAbbr, metric: 'SOG', dir: 'OVER', line: 2.5,
reason: 'Khóa chuẩn NHL: chỉ đánh 2+ SOG (Over 1.5), chặn đẩy 2.5+'
});
}
return;
}
const overRawLines = [
snapHalfLineV107(mean * 0.85, cfg.step, 'OVER'),
snapHalfLineV107(mean, cfg.step, 'OVER'),
snapHalfLineV107((mean + p80) * 0.5, cfg.step, 'OVER'),
snapHalfLineV107(p80, cfg.step, 'OVER'),
snapHalfLineV107(p90, cfg.step, 'OVER')
];
const overUniq = [...new Set(overRawLines)].filter(ln => ln >= 0.5);
overUniq.forEach(ln => {
const rk = `${normStr(p.name)}::${cfg.m}::OVER::${ln}`;
if (seenRung.has(rk)) return;
seenRung.add(rk);
const trashWhy = getTrashPropBlockReasonV1071(p, cfg.m, 'OVER', ln, mean, sp, list);
if (trashWhy) {
pushBlockedOnce({ player: p.name, teamAbbr, metric: cfg.m, dir: 'OVER', line: ln, reason: trashWhy });
return;
}
const hitPct = evalHitPctFromStatV105(st, 'OVER', ln, cfg.m);
if (!hitPct || hitPct < 9.5 || hitPct > 86.0) return;
const prob = clamp(hitPct / 100, 0.05, 0.95);
const estDec = Math.max(1.14, +((1 / prob) * 0.96).toFixed(3));
const estOdd = Number(decToAmericanStrV105(estDec));
const inMean = ln <= mean + 0.01;
const inP80 = ln <= p80 + 0.01;
const inP90 = ln <= p90 + 0.01;
rows.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '', starter: !!p.starter,
metric: cfg.m, dir: 'OVER', line: ln, mean, p20, p80, p90,
simHitPct: hitPct, fairOdd: probToFairOddStr(prob),
useBook: 'sim', useBookLbl: 'Sim Fair', useOdd: estOdd, useOddStr: formatAmericanOddV91(estOdd),
useDec: estDec, useImpliedPct: +((1 / estDec) * 100).toFixed(1), useEvPct: 0,
isAlt: ln > mean + 0.01, isSimSynth: true,
inMean, inP80, inP90,
ceilTag: inMean ? '≤ Mean' : (inP80 ? '≤ P80' : '≤ P90')
});
});
if (p.starter && p90 > mean + cfg.step) {
const fantLn = snapHalfLineV107(p90 + cfg.step * 2, cfg.step, 'OVER');
if (fantLn > p90 + cfg.step) {
pushBlockedOnce({
player: p.name, teamAbbr, metric: cfg.m, dir: 'OVER', line: fantLn,
reason: `Vượt trần P90 (${p90}) — khóa kèo vô tưởng`
});
}
}
const underRawLines = [
snapHalfLineV107(mean + cfg.step, cfg.step, 'UNDER'),
snapHalfLineV107((mean + p80) * 0.5 + cfg.step, cfg.step, 'UNDER')
];
const underUniq = [...new Set(underRawLines)].filter(ln => ln > Math.max(1.5, p20));
underUniq.forEach(ln => {
const rk = `${normStr(p.name)}::${cfg.m}::UNDER::${ln}`;
if (seenRung.has(rk)) return;
seenRung.add(rk);
const hitPct = evalHitPctFromStatV105(st, 'UNDER', ln, cfg.m);
if (!hitPct || hitPct < 44.0 || hitPct > 84.0) return;
const prob = clamp(hitPct / 100, 0.05, 0.95);
const estDec = Math.max(1.16, +((1 / prob) * 0.96).toFixed(3));
const estOdd = Number(decToAmericanStrV105(estDec));
const inMean = ln >= mean - 0.01;
rows.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '', starter: !!p.starter,
metric: cfg.m, dir: 'UNDER', line: ln, mean, p20, p80, p90,
simHitPct: hitPct, fairOdd: probToFairOddStr(prob),
useBook: 'sim', useBookLbl: 'Sim Fair', useOdd: estOdd, useOddStr: formatAmericanOddV91(estOdd),
useDec: estDec, useImpliedPct: +((1 / estDec) * 100).toFixed(1), useEvPct: 0,
isAlt: false, isSimSynth: true,
inMean, inP80: ln >= p20 - 0.01, inP90: ln >= p20 - 0.01,
ceilTag: inMean ? '≤ Mean' : '≤ P80'
});
});
});
});
});
return { rows, blocked };
}
function matchPastedOddsToCurrentMcV107(rawText, mc, sp, activeGame) {
const rows = [];
const blocked = [];
if (!rawText || !mc || !mc.boxForecast || !activeGame) return { rows, blocked, totalParsed: 0 };
const parsed = parseSingleBookPasteV105(rawText, sp);
if (!parsed.length) return { rows, blocked, totalParsed: 0 };
const allBf = [];
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
(mc.boxForecast[sd] || []).forEach(p => {
allBf.push({ ...p, side: sd, teamAbbr, canon: canonName(p.name) || normStr(p.name) });
});
});
const stripSuf = s => s.replace(/\b(jr|sr|ii|iii|iv)\b/g, '').replace(/\s+/g, ' ').trim();
const findBf = (rawName) => {
const ck = canonName(rawName) || normStr(rawName);
if (!ck) return null;
let hit = allBf.find(p => p.canon === ck || normStr(p.name) === ck);
if (hit) return hit;
const cb = stripSuf(ck);
hit = allBf.find(p => stripSuf(p.canon) === cb || stripSuf(normStr(p.name)) === cb);
if (hit) return hit;
const pts = cb.split(' ').filter(Boolean);
if (pts.length >= 2) {
const fi = pts[0][0], ln = pts[pts.length - 1];
const ms = allBf.filter(p => {
const pp = stripSuf(p.canon).split(' ').filter(Boolean);
return pp.length >= 2 && pp[pp.length - 1] === ln && pp[0][0] === fi;
});
if (ms.length === 1) return ms[0];
}
return null;
};
const seen = new Set();
parsed.forEach(item => {
const pObj = findBf(item.rawPlayer);
if (!pObj) {
blocked.push({
player: item.rawPlayer, teamAbbr: '?', metric: item.metric, dir: item.dir, line: item.line,
oddStr: formatAmericanOddV91(item.odd),
reason: 'Không khớp cầu thủ trong trận đang mở (hoặc khác đội)'
});
return;
}
if (pObj.status === 'OUT' || pObj.status === 'GTD') {
blocked.push({
player: pObj.name, teamAbbr: pObj.teamAbbr, metric: item.metric, dir: item.dir, line: item.line,
oddStr: formatAmericanOddV91(item.odd),
reason: `Cầu thủ đang ${pObj.status} — khóa tự động`
});
return;
}
const stKey = metricToBoxStatKey(item.metric);
const st = pObj.stats && pObj.stats[stKey];
if (!st) return;
const dk = `${normStr(pObj.name)}::${item.metric}::${item.dir}::${item.line}`;
if (seen.has(dk)) return;
seen.add(dk);
const hitPct = evalHitPctFromStatV105(st, item.dir, item.line, item.metric);
if (!hitPct) return;
const useOdd = Number(item.odd) || -110;
const useDec = americanToDecV105(useOdd);
const simProb = clamp(hitPct / 100, 0.01, 0.99);
const evPct = Math.round(((simProb * useDec) - 1) * 100);
const mean = Number(st.mean) || 0;
const p20 = Number(st.p20) || 0;
const p80 = Number(st.p80) || mean;
const p90 = Number(st.p90 ?? st.p80) || p80;
const isBinary = ['ANYTIME_TD', 'GOALS'].includes(item.metric);
const inMean = isBinary ? (hitPct >= 48) : (item.dir === 'UNDER' ? item.line >= mean - 0.01 : item.line <= mean + 0.01);
const inP80 = isBinary ? true : (item.dir === 'UNDER' ? item.line >= p20 - 0.01 : item.line <= p80 + 0.01);
const inP90 = isBinary ? true : (item.dir === 'UNDER' ? item.line >= p20 - 0.01 : item.line <= p90 + 0.01);
const sideRos = (mc.boxForecast && mc.boxForecast[pObj.side]) || [];
const trashWhy = getTrashPropBlockReasonV1071(pObj, item.metric, item.dir, item.line, mean, sp, sideRos);
rows.push({
player: pObj.name, side: pObj.side, teamAbbr: pObj.teamAbbr, playerPos: pObj.pos || '', starter: !!pObj.starter,
metric: item.metric, dir: item.dir, line: item.line, mean, p20, p80, p90,
simHitPct: hitPct, fairOdd: probToFairOddStr(simProb),
useBook: 'paste', useBookLbl: item.hasExplicitOdd ? 'Sàn Dán' : 'Mặc định',
useOdd, useOddStr: formatAmericanOddV91(useOdd), useDec,
useImpliedPct: +((1 / useDec) * 100).toFixed(1), useEvPct: evPct,
isAlt: !inMean, isSimSynth: false, isRb2DecoyTrap: !!trashWhy, trashBlockReason: trashWhy,
inMean, inP80, inP90,
ceilTag: isBinary ? 'TD/Goal' : (inMean ? '≤ Mean' : (inP80 ? '≤ P80' : (inP90 ? '≤ P90' : '> P90')))
});
});
return { rows, blocked, totalParsed: parsed.length };
}
function evalNbaDoubleDoublePctV1083(mc, sd, pObj) {
if (!mc || !pObj) return 0;
const pDist = mc._playerDist && mc._playerDist[sd] && mc._playerDist[sd][pObj.name];
const effSims = (mc.nSims || (pDist && pDist.pts ? pDist.pts.length : 0)) || 0;
if (pDist && pDist.pts && effSims >= 200) {
let hits = 0;
const ptsA = pDist.pts, rebA = pDist.reb, astA = pDist.ast, blkA = pDist.blk, stlA = pDist.stl;
for (let i = 0; i < effSims; i++) {
let c10 = 0;
if ((ptsA[i] || 0) >= 10) c10++;
if ((rebA && rebA[i] || 0) >= 10) c10++;
if ((astA && astA[i] || 0) >= 10) c10++;
if ((blkA && blkA[i] || 0) >= 10) c10++;
if ((stlA && stlA[i] || 0) >= 10) c10++;
if (c10 >= 2) hits++;
}
return +((hits / effSims) * 100).toFixed(1);
}
const st = pObj.stats || {};
const pPts = st.pts ? (evalHitPctFromStatV105(st.pts, 'OVER', 9.5, 'PTS') || 0) / 100 : 0;
const pReb = st.reb ? (evalHitPctFromStatV105(st.reb, 'OVER', 9.5, 'REB') || 0) / 100 : 0;
const pAst = st.ast ? (evalHitPctFromStatV105(st.ast, 'OVER', 9.5, 'AST') || 0) / 100 : 0;
const approx = pPts * (pReb + pAst - pReb * pAst);
return +(clamp(approx, 0, 0.96) * 100).toFixed(1);
}
function canAddKalshiTeamStatV1084(cand, teamStatCnt, sp, maxPerTeam = 0) {
if (!cand) return false;
const tk = `${cand.gameKey || ''}::${cand.teamAbbr || cand.side || ''}`;
const st = teamStatCnt[tk] || { total: 0, REB: 0, AST: 0, PTS: 0, TPM: 0, RB_RUSH: 0, REC: 0 };
if (maxPerTeam > 0 && st.total >= maxPerTeam) return false;
if (sp === 'NBA') {
if (cand.metric === 'REB' && st.REB >= 2) return false;
if (cand.metric === 'DD') {
if (cand.ddBias === 'AST') {
if (st.AST >= 2 || st.PTS >= 3) return false;
} else {
if (st.REB >= 2 || st.PTS >= 3) return false;
}
}
if (cand.metric === 'AST' && st.AST >= 2) return false;
if (cand.metric === 'PTS' && st.PTS >= 2) return false;
if (cand.metric === 'PRA' && st.PTS >= 3) return false;
if (cand.metric === '3PM' && st.TPM >= 2) return false;
} else if (sp === 'NFL') {
const pPos = normNflPos(cand.playerPos || cand.pos || '');
if (pPos === 'RB' && ['RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(cand.metric) && st.RB_RUSH >= 1) return false;
if (['REC', 'REC_YDS'].includes(cand.metric) && st.REC >= 2) return false;
}
return true;
}
function commitKalshiTeamStatV1084(cand, teamStatCnt, sp) {
if (!cand) return;
const tk = `${cand.gameKey || ''}::${cand.teamAbbr || cand.side || ''}`;
if (!teamStatCnt[tk]) teamStatCnt[tk] = { total: 0, REB: 0, AST: 0, PTS: 0, TPM: 0, RB_RUSH: 0, REC: 0 };
const st = teamStatCnt[tk];
st.total += 1;
if (sp === 'NBA') {
if (cand.metric === 'REB') st.REB += 1;
else if (cand.metric === 'DD') {
st.PTS += 1;
if (cand.ddBias === 'AST') st.AST += 1;
else st.REB += 1;
} else if (cand.metric === 'AST') st.AST += 1;
else if (cand.metric === 'PTS') st.PTS += 1;
else if (cand.metric === 'PRA') st.PTS += 1;
else if (cand.metric === '3PM') st.TPM += 1;
} else if (sp === 'NFL') {
const pPos = normNflPos(cand.playerPos || cand.pos || '');
if (pPos === 'RB' && ['RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(cand.metric)) st.RB_RUSH += 1;
if (['REC', 'REC_YDS'].includes(cand.metric)) st.REC += 1;
}
}
function buildKalshiFloorComboTicketV1083(mc, sp, activeGame, tierCfg, opts = {}) {
if (!mc || !mc.boxForecast || !activeGame) return null;
const blockedLegs = [];
const targetLegs = Number(opts.forceTargetLegs) || Number(mktBuilderPrefs.legs) || (sp === 'NBA' ? 10 : (sp === 'NFL' ? 8 : 6));
const reroll = opts.rerollOverride !== undefined ? Number(opts.rerollOverride) : (Number(mktBuilderPrefs.rerollIdx) || 0);
const gKeyCur = `${sp}:${activeGame.awayAbbr}@${activeGame.homeAbbr}`;
const matchupCur = `${activeGame.awayAbbr} @ ${activeGame.homeAbbr}`;
if (sp === 'NHL') {
const sRes = generateSimRungsV107(mc, sp, activeGame);
const sogPool = (sRes.rows || [])
.filter(r => r && r.metric === 'SOG' && r.dir === 'OVER' && r.line <= 1.6 && r.simHitPct >= 56)
.map(r => ({ ...r, gameKey: gKeyCur, matchup: matchupCur, kalshiRole: 'floor', ceilTag: '🛡️ 2+ SOG', _kScore: r.simHitPct + (r.starter ? 5 : 0) }))
.sort((a, b) => b.simHitPct - a.simHitPct);
const chosenNhl = sogPool.slice(0, Math.min(targetLegs, sogPool.length));
if (!chosenNhl.length) {
return {
sourceMode: 'sim', sourceLabel: '🔥 Kalshi Combo (Khóa NHL 2+ SOG)', bookLabel: 'Sim 3,000 Fair (0đ)',
tierCfg, ceilMode: 'mean', isKalshiCombo: true, totalPool: 0, blockedLegs: sRes.blocked.slice(0, 15), legs: [],
_kalshiPool: opts.returnPool ? { anchors: [], floors: [] } : undefined,
emptyReason: 'NHL giữ kỷ luật cứng chỉ đánh 2+ SOG (Over 1.5 · TOI ≥ 15p) — trận này chưa đủ tay sút đạt chuẩn.'
};
}
const pDist = mc._playerDist;
const effSims = mc.nSims || 3000;
const jInfo = pDist ? calcCorrelatedJointForLegs(chosenNhl.map(l => ({ ...l, hitPct: l.simHitPct })), pDist, effSims) : { jointHitPct: 0, corrDelta: 0, fairOddsStr: '—' };
const gamblyLines = chosenNhl.map(l => `- ${l.player} Over 1.5 Shots on Goal`);
return {
sourceMode: 'sim', sourceLabel: '🔥 Kalshi Combo (Khóa NHL 2+ SOG)', hasRealOdds: false, bookKey: 'sim', bookLabel: 'Sim 3,000 Fair (0đ)',
tierCfg, ceilMode: 'mean', isKalshiCombo: true, legCount: chosenNhl.length, totalBookProps: sogPool.length,
blockedLegs: sRes.blocked.slice(0, 15), jointHitPct: jInfo.jointHitPct, corrDelta: jInfo.corrDelta,
fairOddsStr: jInfo.fairOddsStr, rawBookOddsStr: jInfo.fairOddsStr, sgpEstOddsStr: jInfo.fairOddsStr, jointEvPct: 0,
oddShortfallNote: 'Khóa kỷ luật NHL: chỉ gom tay sút Top-6/PP1 mốc Over 1.5 SOG (TOI ≥ 15p), không trộn Goals hay Tổng bàn.',
legs: chosenNhl,
_kalshiPool: opts.returnPool ? { anchors: [], floors: sogPool.slice(0, 10) } : undefined,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
const outCountBySide = {
away: (simState.rosters.away || []).filter(p => p && p.status === 'OUT').length,
home: (simState.rosters.home || []).filter(p => p && p.status === 'OUT').length
};
const isSevereWxNfl = sp === 'NFL' && (String(simState.tuners?.weatherLabel || '').includes('SEVERE_IMPACT') || (Number(simState.tuners?.weatherPassMult) || 1) <= 0.85);
const anchorCands = [];
const floorCands = [];
const seenCand = new Set();
const makeRow = (p, sd, teamAbbr, metric, line, mean, p20, p80, p90, hitPct, roleKind, tagLabel, vacBonus = 0, extra = {}) => {
const rk = `${roleKind}::${normStr(p.name)}::${metric}::${line}`;
if (seenCand.has(rk)) return null;
seenCand.add(rk);
const prob = clamp(hitPct / 100, 0.04, 0.95);
const estDec = Math.max(1.10, +((1 / prob) * 0.96).toFixed(3));
const estOdd = Number(decToAmericanStrV105(estDec));
return {
gameKey: gKeyCur, matchup: matchupCur,
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '', starter: !!p.starter,
metric, dir: 'OVER', line, mean, p20, p80, p90,
simHitPct: hitPct, hitPct, fairOdd: probToFairOddStr(prob),
useBook: 'sim', useBookLbl: 'Sim Fair', useOdd: estOdd, useOddStr: formatAmericanOddV91(estOdd),
useDec: estDec, useImpliedPct: +((1 / estDec) * 100).toFixed(1), useEvPct: 0,
isAlt: roleKind === 'floor', isSimSynth: true,
inMean: line <= mean + 0.01, inP80: line <= p80 + 0.01, inP90: line <= p90 + 0.01,
ceilTag: tagLabel,
kalshiRole: roleKind,
ddBias: extra.ddBias || '',
_kScore: +(((roleKind === 'floor' ? (hitPct * 0.85) : (58 - Math.abs(hitPct - 46) * 1.1)) + (p.starter ? 5 : 1) + vacBonus)).toFixed(2)
};
};
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
const list = mc.boxForecast[sd] || [];
const vacBonus = outCountBySide[sd] >= 2 ? 7.5 : 0;
list.forEach(p => {
if (!p || !p.stats) return;
if (p.status === 'OUT' || p.status === 'GTD') {
blockedLegs.push({ player: p.name, teamAbbr, metric: 'STATUS', dir: 'OVER', line: 0.5, reason: `Cầu thủ đang ${p.status} — bỏ khỏi Combo Sàn` });
return;
}
const stAll = p.stats;
if (sp === 'NBA') {
const pMin = Number(stAll.min?.mean ?? p.baseMin ?? 0);
if (pMin < 15.0) return;
const ptsM = Number(stAll.pts?.mean || 0);
const rebM = Number(stAll.reb?.mean || 0);
const astM = Number(stAll.ast?.mean || 0);
const tpmM = Number(stAll.tpm?.mean || 0);
const praM = Number(stAll.pra?.mean || 0);
if (ptsM >= 9.0 && (rebM >= 7.5 || astM >= 7.5)) {
const ddPct = evalNbaDoubleDoublePctV1083(mc, sd, p);
if (ddPct >= 28.0 && ddPct <= 70.0) {
const rDd = makeRow(p, sd, teamAbbr, 'DD', 0.5, +(ddPct / 100).toFixed(2), 0, 1, 1, ddPct, 'anchor', '🔥 Trục DD', vacBonus + 10, { ddBias: astM > rebM ? 'AST' : 'REB' });
if (rDd) anchorCands.push(rDd);
}
}
if (tpmM >= 1.9 && (Number(p.baseTpa ?? p.tpa ?? 0) >= 5.0 || tpmM >= 2.2)) {
const ln3 = tpmM >= 3.3 ? 3.5 : 2.5;
const h3 = evalHitPctFromStatV105(stAll.tpm, 'OVER', ln3, '3PM');
if (h3 >= 30.0 && h3 <= 60.0) {
const r3 = makeRow(p, sd, teamAbbr, '3PM', ln3, tpmM, stAll.tpm.p20, stAll.tpm.p80, stAll.tpm.p90 ?? stAll.tpm.p80, h3, 'anchor', '🔥 Trục 3PM', vacBonus + 6);
if (r3) anchorCands.push(r3);
}
}
if (praM >= 15.5) {
const lnPra = Math.max(14.5, Math.floor((praM * 0.92) / 5) * 5 - 0.5);
const hPra = evalHitPctFromStatV105(stAll.pra, 'OVER', lnPra, 'PRA');
if (hPra >= 38.0 && hPra <= 64.0) {
const rP = makeRow(p, sd, teamAbbr, 'PRA', lnPra, praM, stAll.pra.p20, stAll.pra.p80, stAll.pra.p90 ?? stAll.pra.p80, hPra, 'anchor', '🔥 Trục PRA', vacBonus + 3);
if (rP) anchorCands.push(rP);
}
}
if (rebM >= 5.8) {
const lnRebA = snapHalfLineV107(rebM, 1, 'OVER');
const hRebA = evalHitPctFromStatV105(stAll.reb, 'OVER', lnRebA, 'REB');
if (hRebA >= 38.0 && hRebA <= 62.0) {
const rRa = makeRow(p, sd, teamAbbr, 'REB', lnRebA, rebM, stAll.reb.p20, stAll.reb.p80, stAll.reb.p90 ?? stAll.reb.p80, hRebA, 'anchor', '🔥 Trục REB', vacBonus + 2);
if (rRa) anchorCands.push(rRa);
}
}
if (ptsM >= 12.0) {
const ptsFloorTargets = [24.5, 19.5, 14.5, 9.5].filter(ln => ln <= ptsM - 1.5);
for (const lnPt of ptsFloorTargets) {
const hPt = evalHitPctFromStatV105(stAll.pts, 'OVER', lnPt, 'PTS');
if (hPt >= 65.0 && hPt <= 90.0) {
const rPt = makeRow(p, sd, teamAbbr, 'PTS', lnPt, ptsM, stAll.pts.p20, stAll.pts.p80, stAll.pts.p90 ?? stAll.pts.p80, hPt, 'floor', '🛡️ Sàn PTS', vacBonus + 4);
if (rPt) floorCands.push(rPt);
break;
}
}
}
if (rebM >= 2.2) {
const rebFloorTargets = [5.5, 3.5, 1.5].filter(ln => ln <= rebM - 0.55);
for (const lnRb of rebFloorTargets) {
const hRb = evalHitPctFromStatV105(stAll.reb, 'OVER', lnRb, 'REB');
if (hRb >= 66.0 && hRb <= 91.0) {
const rRb = makeRow(p, sd, teamAbbr, 'REB', lnRb, rebM, stAll.reb.p20, stAll.reb.p80, stAll.reb.p90 ?? stAll.reb.p80, hRb, 'floor', '🛡️ Sàn REB', vacBonus + (lnRb === 1.5 ? 2 : 3));
if (rRb) floorCands.push(rRb);
break;
}
}
}
if (astM >= 3.2) {
const astFloorTargets = [3.5, 1.5].filter(ln => ln <= astM - 1.0);
for (const lnAs of astFloorTargets) {
const hAs = evalHitPctFromStatV105(stAll.ast, 'OVER', lnAs, 'AST');
if (hAs >= 67.0 && hAs <= 90.0) {
const rAs = makeRow(p, sd, teamAbbr, 'AST', lnAs, astM, stAll.ast.p20, stAll.ast.p80, stAll.ast.p90 ?? stAll.ast.p80, hAs, 'floor', '🛡️ Sàn AST', vacBonus + 2);
if (rAs) floorCands.push(rAs);
break;
}
}
}
} else if (sp === 'NFL') {
const nPos = normNflPos(p.pos || '');
if (stAll.td && Number(stAll.td.mean || 0) >= 0.28 && ['RB', 'WR', 'TE', 'QB'].includes(nPos)) {
const trashTd = getTrashPropBlockReasonV1071(p, 'ANYTIME_TD', 'OVER', 0.5, stAll.td.mean, sp, list);
if (!trashTd) {
const hTd = evalHitPctFromStatV105(stAll.td, 'OVER', 0.5, 'ANYTIME_TD');
if (hTd >= 28 && hTd <= 65) {
const rTd = makeRow(p, sd, teamAbbr, 'ANYTIME_TD', 0.5, stAll.td.mean, 0, 1, 1, hTd, 'anchor', '🔥 Trục TD', 8);
if (rTd) anchorCands.push(rTd);
}
}
}
const nflMkts = [
{ m: 'PASS_YDS', k: 'passYds', step: 5, ok: nPos === 'QB' && !isSevereWxNfl, minM: 145 },
{ m: 'RUSH_YDS', k: 'rushYds', step: 5, ok: nPos === 'RB' && (p.starter || Number(stAll.rushYds?.mean || 0) >= 34), minM: 32 },
{ m: 'REC_YDS',  k: 'recYds',  step: 5, ok: ['WR', 'TE'].includes(nPos) && !isSevereWxNfl, minM: 28 },
{ m: 'REC',      k: 'rec',     step: 1, ok: ['WR', 'TE', 'RB'].includes(nPos) && !isSevereWxNfl, minM: 3.2 }
];
nflMkts.forEach(cfg => {
if (!cfg.ok || !stAll[cfg.k]) return;
const st = stAll[cfg.k];
const mu = Number(st.mean || 0);
if (mu < cfg.minM) return;
const lnFloor = snapHalfLineV107(mu * 0.72, cfg.step, 'OVER');
const trashF = getTrashPropBlockReasonV1071(p, cfg.m, 'OVER', lnFloor, mu, sp, list);
if (trashF) return;
const hF = evalHitPctFromStatV105(st, 'OVER', lnFloor, cfg.m);
if (hF >= 68 && hF <= 89) {
const rF = makeRow(p, sd, teamAbbr, cfg.m, lnFloor, mu, st.p20, st.p80, st.p90 ?? st.p80, hF, 'floor', '🛡️ Sàn NFL', 3);
if (rF) floorCands.push(rF);
}
const lnAnch = snapHalfLineV107(mu, cfg.step, 'OVER');
const hA = evalHitPctFromStatV105(st, 'OVER', lnAnch, cfg.m);
if (hA >= 40 && hA <= 60) {
const rA = makeRow(p, sd, teamAbbr, cfg.m, lnAnch, mu, st.p20, st.p80, st.p90 ?? st.p80, hA, 'anchor', '🔥 Trục NFL', 2);
if (rA) anchorCands.push(rA);
}
});
}
});
});
anchorCands.sort((a, b) => b._kScore - a._kScore);
floorCands.sort((a, b) => b._kScore - a._kScore);
const rotArr = (arr, step) => (step > 0 && arr.length > 3) ? [...arr.slice(step % arr.length), ...arr.slice(0, step % arr.length)] : arr;
const aPool = rotArr(anchorCands, reroll);
const fPool = rotArr(floorCands, reroll * 2);
const nAnchorsTarget = Math.min(3, Math.max(2, Math.round(targetLegs * 0.30)));
const maxPerTeamSingle = Math.max(4, Math.ceil(targetLegs * 0.55));
const chosen = [];
const usedPlayers = new Set();
const teamStatCnt = {};
let correlatedPairUsed = false;
const usedAnchorMetrics = new Set();
for (const a of aPool) {
if (chosen.length >= nAnchorsTarget) break;
const pk = normStr(a.player);
if (usedPlayers.has(pk)) continue;
if (!canAddKalshiTeamStatV1084(a, teamStatCnt, sp, maxPerTeamSingle)) continue;
if (usedAnchorMetrics.has(a.metric) && aPool.some(x => !usedPlayers.has(normStr(x.player)) && !usedAnchorMetrics.has(x.metric) && canAddKalshiTeamStatV1084(x, teamStatCnt, sp, maxPerTeamSingle))) continue;
chosen.push(a);
usedPlayers.add(pk);
usedAnchorMetrics.add(a.metric);
commitKalshiTeamStatV1084(a, teamStatCnt, sp);
}
if (sp === 'NBA' && chosen.length < targetLegs && !correlatedPairUsed) {
const praAnchor = chosen.find(c => c.metric === 'PRA');
if (praAnchor) {
const pairReb = [...anchorCands, ...floorCands].find(c =>
normStr(c.player) === normStr(praAnchor.player) && c.metric === 'REB' && c.line >= 3.5 && c.simHitPct >= 44 &&
canAddKalshiTeamStatV1084(c, teamStatCnt, sp, maxPerTeamSingle)
);
if (pairReb) {
chosen.push({ ...pairReb, ceilTag: '🔗 Cặp Thuận' });
commitKalshiTeamStatV1084(pairReb, teamStatCnt, sp);
correlatedPairUsed = true;
}
}
}
for (const f of fPool) {
if (chosen.length >= targetLegs) break;
const pk = normStr(f.player);
if (usedPlayers.has(pk)) continue;
if (!canAddKalshiTeamStatV1084(f, teamStatCnt, sp, maxPerTeamSingle)) continue;
chosen.push(f);
usedPlayers.add(pk);
commitKalshiTeamStatV1084(f, teamStatCnt, sp);
}
for (const a of aPool) {
if (chosen.length >= targetLegs) break;
const pk = normStr(a.player);
if (usedPlayers.has(pk)) continue;
if (!canAddKalshiTeamStatV1084(a, teamStatCnt, sp, maxPerTeamSingle)) continue;
chosen.push(a);
usedPlayers.add(pk);
commitKalshiTeamStatV1084(a, teamStatCnt, sp);
}
if (!chosen.length) {
return {
sourceMode: 'sim', sourceLabel: '🔥 Kalshi Combo (Khóa Chống Tranh Stat)', bookLabel: 'Sim 3,000 Fair (0đ)',
tierCfg, ceilMode: 'p80', isKalshiCombo: true, totalPool: 0, blockedLegs: blockedLegs.slice(0, 15), legs: [],
_kalshiPool: opts.returnPool ? { anchors: anchorCands.slice(0, 6), floors: floorCands.slice(0, 10) } : undefined,
emptyReason: 'Chưa đủ cầu thủ Active trong trận này để ghép Combo Sàn 8–10 chân.'
};
}
const allSwappable = [...anchorCands, ...floorCands];
const swaps = opts.skipManualSwaps ? {} : (mktBuilderPrefs.legSwaps || {});
const finalLegs = [];
const finalUsedP = new Set();
for (let idx = 0; idx < chosen.length; idx++) {
const baseLg = chosen[idx];
const sw = Number(swaps[idx]) || 0;
let picked = baseLg;
if (sw > 0) {
const reserved = new Set(chosen.filter((_, i) => i !== idx).map(x => normStr(x.player)));
const sameRole = allSwappable.filter(c =>
c.kalshiRole === baseLg.kalshiRole &&
!(normStr(c.player) === normStr(baseLg.player) && c.metric === baseLg.metric && c.line === baseLg.line) &&
(normStr(c.player) === normStr(baseLg.player) || (!finalUsedP.has(normStr(c.player)) && !reserved.has(normStr(c.player))))
);
if (sameRole.length) {
const rotP = [baseLg, ...sameRole.slice(0, 14)];
picked = rotP[sw % rotP.length];
}
}
finalUsedP.add(normStr(picked.player));
finalLegs.push(picked);
}
const pDist = mc._playerDist;
const effSims = mc.nSims || 3000;
const jInfo = pDist
? calcCorrelatedJointForLegs(finalLegs.map(l => ({ ...l, hitPct: l.simHitPct })), pDist, effSims)
: (() => {
let p = 1.0;
finalLegs.forEach(l => { p *= clamp((l.simHitPct || 50) / 100, 0.005, 0.99); });
return { jointHitPct: +(p * 100).toFixed(2), indepHitPct: +(p * 100).toFixed(2), corrDelta: 0, fairOddsStr: probToFairOddStr(p) };
})();
const anchorCnt = finalLegs.filter(l => l.kalshiRole === 'anchor').length;
const floorCnt = finalLegs.length - anchorCnt;
const gamblyLines = finalLegs.map(l => {
if (l.metric === 'DD') return `- ${l.player} Double-Double`;
return `- ${l.player} Over ${l.line} ${formatGamblyMetricLabel(l.metric, l.line)}`;
});
return {
sourceMode: 'sim',
sourceLabel: `🔥 Kalshi Combo (${floorCnt} Sàn + ${anchorCnt} Trục · Chống Tranh Stat)`,
hasRealOdds: false,
bookKey: 'sim',
bookLabel: 'Sim 3,000 Fair (0đ)',
tierCfg,
ceilMode: 'p80',
isKalshiCombo: true,
legCount: finalLegs.length,
anchorCount: anchorCnt,
floorCount: floorCnt,
totalBookProps: anchorCands.length + floorCands.length,
blockedLegs: blockedLegs.slice(0, 15),
jointHitPct: jInfo.jointHitPct,
corrDelta: jInfo.corrDelta,
fairOddsStr: jInfo.fairOddsStr,
rawBookOddsStr: jInfo.fairOddsStr,
sgpEstOddsStr: jInfo.fairOddsStr,
jointEvPct: 0,
oddShortfallNote: '',
legs: finalLegs,
_kalshiPool: opts.returnPool ? { anchors: anchorCands.slice(0, 6), floors: floorCands.slice(0, 10) } : undefined,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function buildEvScannerTicketV107(gk) {
const mc = simState.mcResults;
const sp = simState.sport;
const activeGame = simState.activeGame;
if (!mc || !activeGame) return null;
const tierCfg = EV_TIERS_V107[String(mktBuilderPrefs.targetTier)] || EV_TIERS_V107['1k_10k'];
if (tierCfg.isKalshi) {
return buildKalshiFloorComboTicketV1083(mc, sp, activeGame, tierCfg);
}
const targetDec = tierCfg.targetDec;
const targetLegs = Number(mktBuilderPrefs.legs) || tierCfg.defLegs;
const ceilMode = mktBuilderPrefs.ceilMode || 'p80';
const bookKey = mktBuilderPrefs.book || 'best';
const lo = gk && liveOddsByGame[gk];
const hasLiveApi = !!(lo && Array.isArray(lo.allMatched) && lo.allMatched.length);
const hasPaste = !!(mktBuilderPrefs.pasteRaw && mktBuilderPrefs.pasteRaw.trim().length > 4);
let activeSource = 'sim'; // 'api' | 'paste' | 'sim'
if (mktBuilderPrefs.sourceMode === 'paste' && hasPaste) activeSource = 'paste';
else if (mktBuilderPrefs.sourceMode === 'api' && hasLiveApi) activeSource = 'api';
else if (mktBuilderPrefs.sourceMode === 'auto') {
if (hasPaste && mktBuilderPrefs.showPasteBox) activeSource = 'paste';
else if (hasLiveApi) activeSource = 'api';
else activeSource = 'sim';
}
let rawCandidates = [];
const blockedLegs = [];
if (activeSource === 'api') {
lo.allMatched.forEach(item => {
if (!item) return;
let useBook = item.bestBook, useOdd = item.bestOdd, useDec = item.bestDec;
if (bookKey !== 'best') {
const bSlot = item.books && item.books[bookKey];
if (!bSlot || !Number.isFinite(Number(bSlot.odd))) return;
useBook = bookKey;
useOdd = Number(bSlot.odd);
useDec = Number(bSlot.dec) || americanToDecV105(useOdd);
}
if (!Number.isFinite(useDec) || useDec <= 1.08) return;
const simProb = clamp((Number(item.simHitPct) || 0) / 100, 0.01, 0.99);
const evPct = Math.round(((simProb * useDec) - 1) * 100);
const isBinary = ['ANYTIME_TD', 'GOALS'].includes(item.metric);
const inMean = isBinary ? (item.simHitPct >= 48) : (item.dir === 'UNDER' ? item.line >= (item.mean || 0) - 0.01 : item.line <= (item.mean || 0) + 0.01);
const sideRos = (mc.boxForecast && mc.boxForecast[item.side]) || [];
const trashWhy = item.trashBlockReason || getTrashPropBlockReasonV1071(item, item.metric, item.dir, item.line, item.mean, sp, sideRos);
rawCandidates.push({
...item,
useBook, useBookLbl: shortBookLabelV91(useBook),
useOdd, useOddStr: formatAmericanOddV91(useOdd), useDec,
useImpliedPct: +((1 / useDec) * 100).toFixed(1), useEvPct: evPct,
isSimSynth: false, inMean, isRb2DecoyTrap: !!(item.isRb2DecoyTrap || trashWhy), trashBlockReason: trashWhy,
ceilTag: isBinary ? 'TD/Goal' : (inMean ? '≤ Mean' : (item.inP80 ? '≤ P80' : (item.inP90 ? '≤ P90' : '> P90')))
});
});
} else if (activeSource === 'paste') {
const pRes = matchPastedOddsToCurrentMcV107(mktBuilderPrefs.pasteRaw, mc, sp, activeGame);
rawCandidates = pRes.rows;
pRes.blocked.forEach(b => blockedLegs.push(b));
} else {
const sRes = generateSimRungsV107(mc, sp, activeGame);
rawCandidates = sRes.rows;
sRes.blocked.forEach(b => blockedLegs.push(b));
}
const hasRealOdds = activeSource !== 'sim';
const minEvReq = (hasRealOdds && mktBuilderPrefs.onlyGoodEv) ? -3 : -20;
const eligible = [];
rawCandidates.forEach(c => {
if (!c) return;
const isBinary = ['ANYTIME_TD', 'GOALS'].includes(c.metric);
if (c.isRb2DecoyTrap || c.trashBlockReason) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: c.trashBlockReason || 'Bẫy dự bị / RB2 mốc thấp' });
return;
}
if (sp === 'NHL' && (c.metric !== 'SOG' || c.dir !== 'OVER' || c.line > 1.6)) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: 'Khóa chuẩn NHL v10.8.2: chỉ đánh 2+ SOG (Over 1.5)' });
return;
}
if (sp === 'NHL' && hasRealOdds && c.useOdd < -265) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `Giá 2+ SOG quá sâu (${c.useOddStr} < -265) — ưu tiên vùng -120 đến -250` });
return;
}
if (sp === 'NFL') {
const isSevereWxEv = String(simState.tuners?.weatherLabel || '').includes('SEVERE_IMPACT') || (Number(simState.tuners?.weatherPassMult) || 1) <= 0.85;
if (isSevereWxEv && c.dir === 'OVER' && ['PASS_YDS', 'REC_YDS', 'REC', 'PASS_TD'].includes(c.metric)) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: '🌦️ Script Lock: Thời tiết bão/mưa lớn [SEVERE_IMPACT] — khóa cửa Over chuyền/bắt bóng' });
return;
}
const teamWrDepEv = c.side === 'away' ? !!simState.tuners?.nflWrDepletedAway : !!simState.tuners?.nflWrDepletedHome;
if (c.dir === 'UNDER' && c.metric === 'REC_YDS' && c.starter && normNflPos(c.playerPos || c.pos || '') === 'WR' && (teamWrDepEv || (Number(c.mean) || 0) >= 25)) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: '⚠️ Script Lock: Chặn bẫy Under Rec Yds cho WR1 chủ lực (dễ vỡ chỉ sau 1-2 pha big play)' });
return;
}
}
if (hasRealOdds && ((c.simHitPct - c.useImpliedPct) > 18.0 || c.useEvPct > 35)) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `⚠️ Sanity Cap: Sim (${c.simHitPct}%) lệch sàn (${c.useImpliedPct}%) quá sâu (+${c.useEvPct}% EV) — kiểm tra chấn thương / tân binh mới ký trước khi vào!` });
return;
}
if (mktBuilderPrefs.dir === 'over' && c.dir !== 'OVER') return;
if (mktBuilderPrefs.dir === 'under' && c.dir !== 'UNDER') return;
if (c.useOdd <= -420) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `Giá quá sâu (${c.useOddStr}) — không đáng rủi ro` });
return;
}
if (!isBinary) {
if (c.dir === 'OVER' && !c.inP90) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `Vượt trần P90 (${c.p90}) — chặn kèo vô tưởng` });
return;
}
if (ceilMode === 'mean' && !c.inMean) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `Vượt khóa ≤ Mean (${c.mean})` });
return;
}
if (ceilMode === 'p80' && !c.inP80) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `Vượt khóa ≤ P80 (${c.p80})` });
return;
}
}
if (hasRealOdds && c.useEvPct < minEvReq) {
blockedLegs.push({ player: c.player, teamAbbr: c.teamAbbr, metric: c.metric, dir: c.dir, line: c.line, oddStr: c.useOddStr, reason: `EV âm sâu (${c.useEvPct}%) — sàn trả thấp hơn Sim` });
return;
}
if (c.simHitPct < tierCfg.minHit || c.simHitPct > tierCfg.maxHit) return;
eligible.push(c);
});
const sourceLabel = activeSource === 'api'
? (bookKey === 'best' ? 'Sàn Live (DK/FD/FAN)' : shortBookLabelV91(bookKey))
: (activeSource === 'paste' ? 'Bảng Giá Dán (0đ)' : 'Sim 3,000 Fair (0đ)');
if (!eligible.length) {
return {
sourceMode: activeSource,
sourceLabel,
bookLabel: sourceLabel,
tierCfg,
ceilMode,
totalPool: rawCandidates.length,
blockedLegs: blockedLegs.slice(0, 20),
legs: [],
emptyReason: activeSource === 'paste'
? 'Chưa có chân dán nào qua bộ lọc — thử mở Khóa Trần (≤ P80/P90) hoặc tắt Lọc +EV.'
: 'Chưa đủ chân khớp mức Odd & Khóa Trần này — thử chuyển Khóa Trần lên ≤ P80 / ≤ P90 hoặc đổi mốc Odd.'
};
}
const needPerLegDec = Math.pow(targetDec, 1 / Math.max(2, targetLegs));
const scoredAll = eligible.map(r => {
const decDist = Math.abs(Math.log(r.useDec) - Math.log(needPerLegDec));
const ceilBonus = r.inMean ? 6 : (r.inP80 ? 8 : 3);
const evScore = hasRealOdds ? (clamp(r.useEvPct, -10, 38) * 1.5) : 0;
const hitAnchor = tierCfg.key === 'u1k' ? (r.simHitPct * 0.28) : (tierCfg.key === '1k_10k' ? (r.simHitPct * 0.14) : (r.simHitPct * 0.08));
const starterBonus = r.starter ? 5.0 : -2.5;
const sc = evScore + ceilBonus + hitAnchor + starterBonus - decDist * 19.5;
return { ...r, _mktScore: +sc.toFixed(2) };
}).sort((a, b) => b._mktScore - a._mktScore || b.useEvPct - a.useEvPct || b.simHitPct - a.simHitPct);
const reroll = Number(mktBuilderPrefs.rerollIdx) || 0;
const pool = reroll > 0 && scoredAll.length > targetLegs
? [...scoredAll.slice((reroll * 2) % scoredAll.length), ...scoredAll.slice(0, (reroll * 2) % scoredAll.length)]
: scoredAll;
const chosen = [];
const usedPlayers = new Set();
const qbUnderTeams = new Set();
const qbOverTeams = new Set();
const wrOverCountByTeam = {};
const teamLegCount = {};
const teamScoringOvers = {};
const tePerTeam = new Set();
const rbRushPerTeam = new Set();
const maxLegsOneTeam = targetLegs >= 4 ? Math.max(3, Math.ceil(targetLegs * 0.60)) : targetLegs;
const canAddMkt = (c, enforceTeamBalance = true) => {
const pk = normStr(c.player);
if (usedPlayers.has(pk)) return false;
if (enforceTeamBalance && (teamLegCount[c.teamAbbr] || 0) >= maxLegsOneTeam) return false;
if (sp === 'NFL') {
const pPos = normNflPos(c.playerPos || '');
const isRec = ['REC', 'REC_YDS'].includes(c.metric);
if (c.dir === 'UNDER' && c.metric === 'PASS_YDS' && (wrOverCountByTeam[c.teamAbbr] || 0) >= 1) return false;
if (c.dir === 'OVER' && isRec && qbUnderTeams.has(c.teamAbbr)) return false;
if (c.dir === 'UNDER' && isRec && qbOverTeams.has(c.teamAbbr)) return false;
if (c.dir === 'OVER' && isRec && (wrOverCountByTeam[c.teamAbbr] || 0) >= 2) return false; // Max 2 receiving Overs/team (anti-cannibalization!)
if (c.dir === 'OVER' && pPos === 'TE' && isRec && tePerTeam.has(c.teamAbbr)) return false;
if (c.dir === 'OVER' && pPos === 'RB' && ['RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(c.metric) && rbRushPerTeam.has(c.teamAbbr)) return false;
}
if (sp === 'NBA' && c.dir === 'OVER' && ['PTS', 'PRA', 'PR', 'PA', '3PM'].includes(c.metric) && (teamScoringOvers[c.teamAbbr] || 0) >= 3) return false;
return true;
};
const scoreWithSynergy = (c) => {
let s = c._mktScore;
if (chosen.length > 0) {
let curDec = 1.0;
chosen.forEach(x => { curDec *= (Number(x.useDec) || 1.9); });
const remSlots = Math.max(1, targetLegs - chosen.length);
const remNeedDec = Math.pow(Math.max(1.2, targetDec / curDec), 1 / remSlots);
const dynDist = Math.abs(Math.log(c.useDec) - Math.log(remNeedDec));
s -= dynDist * 9.0;
}
const myTeamCnt = teamLegCount[c.teamAbbr] || 0;
if (chosen.length >= 2 && myTeamCnt === 0) s += 3.0; // Nudge 2-way shootout balance
for (const ex of chosen) {
if (ex.side === c.side) {
if (sp === 'NFL' && (wrOverCountByTeam[c.teamAbbr] || 0) < 2 && ((ex.metric === 'PASS_YDS' && c.dir === 'OVER' && ['REC_YDS', 'REC', 'ANYTIME_TD'].includes(c.metric)) || (c.metric === 'PASS_YDS' && ex.dir === 'OVER' && ['REC_YDS', 'REC', 'ANYTIME_TD'].includes(ex.metric)))) {
s += 6.5;
}
if (sp === 'NBA' && ((ex.metric === 'AST' && ['PTS', '3PM'].includes(c.metric)) || (c.metric === 'AST' && ['PTS', '3PM'].includes(ex.metric)))) {
s += 6.0;
}
}
}
return s;
};
while (chosen.length < targetLegs) {
let nextBest = pool
.filter(c => canAddMkt(c, true))
.sort((a, b) => scoreWithSynergy(b) - scoreWithSynergy(a))[0];
if (!nextBest) {
nextBest = pool
.filter(c => canAddMkt(c, false))
.sort((a, b) => scoreWithSynergy(b) - scoreWithSynergy(a))[0];
}
if (!nextBest) break;
chosen.push(nextBest);
usedPlayers.add(normStr(nextBest.player));
teamLegCount[nextBest.teamAbbr] = (teamLegCount[nextBest.teamAbbr] || 0) + 1;
if (sp === 'NFL') {
const pPos = normNflPos(nextBest.playerPos || '');
if (nextBest.dir === 'UNDER' && nextBest.metric === 'PASS_YDS') qbUnderTeams.add(nextBest.teamAbbr);
if (nextBest.dir === 'OVER' && nextBest.metric === 'PASS_YDS') qbOverTeams.add(nextBest.teamAbbr);
if (nextBest.dir === 'OVER' && ['REC', 'REC_YDS'].includes(nextBest.metric)) wrOverCountByTeam[nextBest.teamAbbr] = (wrOverCountByTeam[nextBest.teamAbbr] || 0) + 1;
if (nextBest.dir === 'OVER' && pPos === 'TE' && ['REC', 'REC_YDS'].includes(nextBest.metric)) tePerTeam.add(nextBest.teamAbbr);
if (nextBest.dir === 'OVER' && pPos === 'RB' && ['RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(nextBest.metric)) rbRushPerTeam.add(nextBest.teamAbbr);
}
if (sp === 'NBA' && nextBest.dir === 'OVER' && ['PTS', 'PRA', 'PR', 'PA', '3PM'].includes(nextBest.metric)) {
teamScoringOvers[nextBest.teamAbbr] = (teamScoringOvers[nextBest.teamAbbr] || 0) + 1;
}
}
if (!chosen.length) return null;
const swaps = mktBuilderPrefs.legSwaps || {};
const finalLegs = [];
const finalUsedP = new Set();
for (let idx = 0; idx < chosen.length; idx++) {
const baseLg = chosen[idx];
const sw = Number(swaps[idx]) || 0;
let pick = baseLg;
if (sw > 0) {
const reserved = new Set(chosen.filter((_, i) => i !== idx).map(x => normStr(x.player)));
const alts = scoredAll.filter(c => {
const ck = normStr(c.player);
const sameExact = (ck === normStr(baseLg.player) && c.metric === baseLg.metric && c.dir === baseLg.dir && c.line === baseLg.line);
if (sameExact) return false;
if (ck !== normStr(baseLg.player) && (finalUsedP.has(ck) || reserved.has(ck))) return false;
return true;
});
if (alts.length) {
const rotP = [baseLg, ...alts.slice(0, 14)];
pick = rotP[sw % rotP.length];
}
}
finalUsedP.add(normStr(pick.player));
finalLegs.push(pick);
}
const pDist = mc._playerDist;
const effSims = mc.nSims || 3000;
const jInfo = pDist
? calcCorrelatedJointForLegs(finalLegs.map(l => ({ ...l, hitPct: l.simHitPct })), pDist, effSims)
: (() => {
let p = 1.0;
finalLegs.forEach(l => { p *= clamp((l.simHitPct || 40) / 100, 0.005, 0.99); });
return { jointHitPct: +(p * 100).toFixed(2), indepHitPct: +(p * 100).toFixed(2), corrDelta: 0, fairOddsStr: probToFairOddStr(p) };
})();
let rawBookDec = 1.0;
finalLegs.forEach(l => { rawBookDec *= (Number(l.useDec) || 1.9); });
const sgpEstDec = finalLegs.length >= 3 ? Math.max(1.2, 1 + (rawBookDec - 1) * 0.85) : rawBookDec;
const rawBookOddsStr = decToAmericanStrV105(rawBookDec);
const sgpEstOddsStr = decToAmericanStrV105(sgpEstDec);
const jointEvPct = hasRealOdds
? Math.round(((clamp(jInfo.jointHitPct / 100, 0.0001, 0.99) * sgpEstDec) - 1) * 100)
: 0;
const gamblyLines = finalLegs.map(l => `- ${l.player} ${l.dir === 'UNDER' ? 'Under' : 'Over'} ${l.line} ${formatGamblyMetricLabel(l.metric, l.line)}`);
const metBracket = sgpEstDec >= tierCfg.minDec * 0.85;
const oddShortfallNote = !metBracket
? (ceilMode !== 'p90'
? `1 trận khó chạm ${tierCfg.sub} ở khóa ${ceilMode === 'mean' ? '≤ Mean' : '≤ P80'} — mở khóa 🚀 ≤ P90, tăng số chân, hoặc bấm ➕ SGPx ghép thêm trận!`
: `1 trận hiện đạt ~${sgpEstOddsStr} — tăng số chân hoặc bấm ➕ SGPx ghép 2–3 trận để vượt mốc ${tierCfg.sub}!`)
: '';
return {
sourceMode: activeSource,
sourceLabel,
hasRealOdds,
bookKey,
bookLabel: sourceLabel,
tierCfg,
ceilMode,
legCount: finalLegs.length,
totalBookProps: eligible.length,
blockedLegs: blockedLegs.slice(0, 20),
jointHitPct: jInfo.jointHitPct,
corrDelta: jInfo.corrDelta,
fairOddsStr: jInfo.fairOddsStr,
rawBookOddsStr,
sgpEstOddsStr,
jointEvPct,
oddShortfallNote,
legs: finalLegs,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function buildMarketMatchedTicketV106(gk) {
return buildEvScannerTicketV107(gk);
}
function lookupLiveOddForLegV91(lg) {
const gk = simState.selectedGameKey;
const st = gk && liveOddsByGame[gk];
if (!st || !st.lookup || !lg || lg.periodScope) return null;
const ck = canonName(lg.player) || normStr(lg.player);
return st.lookup[`${ck}::${lg.metric}::${lg.dir}::${lg.line}`] || null;
}
function buildAutoDraftCleanSlipV89(autoPicks, playerDist, effSims, sp, activeGame, rosters, tierMode = 'safe', dirFilter = 'mix', blowoutPct = 20) {
if (!Array.isArray(autoPicks) || !autoPicks.length || !activeGame) return null;
const poolByDir = dirFilter === 'over'
? autoPicks.filter(pk => pk && pk.dir === 'OVER')
: (dirFilter === 'under' ? autoPicks.filter(pk => pk && pk.dir === 'UNDER') : autoPicks);
if (!poolByDir.length) return null;
const chosen = [];
const seenPlayers = new Set();
const tePerTeam = new Set();
const rbRushPerTeam = new Set();
const qbPassOverTeams = new Set();
const qbPassUnderTeams = new Set();
const teamScoringOverCounts = {};
const teamSupportOverCounts = {};
const teamTotalOverCounts = {};
let nflTacklesCount = 0;
const maxLegs = sp === 'NHL' ? 4 : (tierMode === 'sharp' ? 4 : (tierMode === 'market' ? 6 : 5));
const getRosterPlayer = (sd, name) => (rosters[sd] || []).find(p => normStr(p.name) === normStr(name)) || null;
const comboTieBoost = (m) => ['PRA', 'PR', 'PA', 'RA'].includes(m) ? 2.8 : (m === 'PTS' ? -1.0 : 0);
const ranked = [...poolByDir].sort((a, b) => {
const penA = (a.h2hColdWarn ? 12 : 0) + (a.usageDropWarn ? 10 : 0);
const penB = (b.h2hColdWarn ? 12 : 0) + (b.usageDropWarn ? 10 : 0);
return ((b.dir === 'OVER' ? 1 : 0) - (a.dir === 'OVER' ? 1 : 0)) * 0.4 +
((b.hitPct - penB + comboTieBoost(b.metric)) - (a.hitPct - penA + comboTieBoost(a.metric))) +
((b.score || 0) - (a.score || 0)) * 0.25;
});
for (const pk of ranked) {
if (chosen.length >= maxLegs) break;
const pKey = normStr(pk.player);
if (!pKey || seenPlayers.has(pKey)) continue;
const rObj = getRosterPlayer(pk.side, pk.player);
if (rObj && (rObj.status === 'OUT' || rObj.status === 'GTD')) continue;
if (sp === 'NFL') {
const pPos = normNflPos(pk.playerPos || (rObj && rObj.pos) || '');
const isRecMkt = (pk.metric === 'REC_YDS' || pk.metric === 'REC');
const isRushMkt = (pk.metric === 'RUSH_YDS' || pk.metric === 'RUSH_ATT' || pk.metric === 'RUSH_REC_YDS');
if (pk.dir === 'OVER' && isRecMkt && (pPos === 'TE' || pPos === 'WR')) {
const isLowLine = (pk.metric === 'REC_YDS' && pk.line <= 20.5) || (pk.metric === 'REC' && pk.line <= 2.5);
if (isLowLine) continue;
if (pPos === 'TE') {
const activeTes = (rosters[pk.side] || []).filter(x => x.status !== 'OUT' && normNflPos(x.pos) === 'TE')
.sort((a, b) => (b.baseRec || b.rec || 0) - (a.baseRec || a.rec || 0));
const isTe1 = !activeTes.length || normStr(activeTes[0].name) === pKey;
if (!isTe1 || tePerTeam.has(pk.teamAbbr)) continue;
tePerTeam.add(pk.teamAbbr);
}
}
if (pk.dir === 'UNDER' && (pk.metric === 'PASS_YDS' || pk.metric === 'PASS_ATT' || pk.metric === 'PASS_COMP')) {
if (rbRushPerTeam.has(pk.teamAbbr)) continue;
qbPassUnderTeams.add(pk.teamAbbr);
}
if (pk.dir === 'OVER' && pPos === 'RB' && isRushMkt) {
if (rbRushPerTeam.has(pk.teamAbbr) || qbPassUnderTeams.has(pk.teamAbbr)) continue;
rbRushPerTeam.add(pk.teamAbbr);
}
if (pk.dir === 'OVER' && (pk.metric === 'PASS_YDS' || pk.metric === 'PASS_COMP')) qbPassOverTeams.add(pk.teamAbbr);
if (pk.dir === 'UNDER' && isRecMkt && qbPassOverTeams.has(pk.teamAbbr)) continue;
if (pk.metric === 'TACKLES') {
if (nflTacklesCount >= 1) continue;
nflTacklesCount++;
}
}
if (sp === 'NBA' && pk.dir === 'OVER') {
const isPureRebDef = ['REB', 'BLK', 'STL', 'SB', 'RA'].includes(pk.metric);
const isCleanAstSupport = (pk.metric === 'AST') && (Number(blowoutPct) < 22.0) && !!(pk.isPrimaryHandler || (rObj && rObj.isPrimaryHandler));
const isSupportBucket = isPureRebDef || isCleanAstSupport;
if ((teamTotalOverCounts[pk.teamAbbr] || 0) >= 3) continue;
if (isSupportBucket) {
if ((teamSupportOverCounts[pk.teamAbbr] || 0) >= 1) continue;
teamSupportOverCounts[pk.teamAbbr] = (teamSupportOverCounts[pk.teamAbbr] || 0) + 1;
} else {
if ((teamScoringOverCounts[pk.teamAbbr] || 0) >= 2) continue;
teamScoringOverCounts[pk.teamAbbr] = (teamScoringOverCounts[pk.teamAbbr] || 0) + 1;
}
teamTotalOverCounts[pk.teamAbbr] = (teamTotalOverCounts[pk.teamAbbr] || 0) + 1;
}
if (sp === 'NBA' && pk.metric === 'PA' && pk.dir === 'OVER') {
const pPosChk = String(pk.playerPos || (rObj && rObj.pos) || '').toUpperCase();
const isBigP = /^(C|PF)$/i.test(pPosChk) || ((rObj && (rObj.reb || rObj.baseReb)) || 0) >= 8.2;
const isHubBig = ((rObj && (rObj.ast || rObj.baseAst)) || 0) >= 5.0;
if (isBigP && !isHubBig) continue;
}
if (sp === 'NHL' && (pk.metric !== 'SOG' || pk.dir !== 'OVER' || pk.line > 1.6)) continue;
if (tierMode === 'sharp' && (pk.h2hColdWarn || pk.usageDropWarn)) continue;
const reqFloor = (tierMode === 'market' || tierMode === 'sharp') ? 54.0 : 63.0;
if ((pk.hitPct || 0) < reqFloor) continue;
seenPlayers.add(pKey);
chosen.push(pk);
}
if (!chosen.length) return null;
const pricedLegs = tierMode === 'sharp'
? chosen.map(pk => liftLegToSharpV93(pk, playerDist, effSims, sp))
: (tierMode === 'market'
? chosen.map(pk => liftLegToMarketV91(pk, playerDist, effSims, sp))
: (tierMode === 'mainline'
? chosen.map(pk => liftLegToMainlineV893(pk, playerDist, effSims, sp))
: chosen.map(pk => ({ ...pk, liftedToMainline: false, fairOdd: probToFairOddStr(clamp((pk.hitPct || 65) / 100, 0.01, 0.98)) }))));
let finalLegs = pricedLegs.map(pk => {
const lad = buildLadderForLegV91(pk, playerDist, effSims, sp);
return { ...pk, ladder: lad.ladder, ladderIdx: lad.ladderIdx };
});
let jointAll = calcCorrelatedJointForLegs(finalLegs, playerDist, effSims);
if (tierMode === 'sharp' && finalLegs.length > 3 && jointAll.jointHitPct < 2.4) {
finalLegs = finalLegs.slice(0, 3);
jointAll = calcCorrelatedJointForLegs(finalLegs, playerDist, effSims);
}
const jointTop2 = finalLegs.length >= 2 ? calcCorrelatedJointForLegs(finalLegs.slice(0, 2), playerDist, effSims) : null;
const jointTop3 = finalLegs.length >= 3 ? calcCorrelatedJointForLegs(finalLegs.slice(0, 3), playerDist, effSims) : null;
const gamblyLines = finalLegs.map(pk => {
const dirW = pk.dir === 'UNDER' ? 'Under' : 'Over';
return `- ${pk.player} ${dirW} ${pk.line} ${formatGamblyMetricLabel(pk.metric, pk.line)}`;
});
return {
version: 'v9.1',
tierMode,
dirFilter,
matchup: `${activeGame.awayAbbr} @ ${activeGame.homeAbbr}`,
gameKey: `${sp}:${activeGame.awayAbbr}@${activeGame.homeAbbr}`,
legCount: finalLegs.length,
jointHitPct: jointAll.jointHitPct,
indepHitPct: jointAll.indepHitPct,
corrDelta: jointAll.corrDelta,
fairOddsStr: jointAll.fairOddsStr,
top2Joint: jointTop2,
top3Joint: jointTop3,
legs: finalLegs.map(pk => ({
player: pk.player,
side: pk.side,
teamAbbr: pk.teamAbbr,
playerPos: pk.playerPos || '',
metric: pk.metric,
dir: pk.dir,
line: pk.line,
mean: pk.mean,
p20: pk.p20,
p80: pk.p80,
hitPct: pk.hitPct,
cushPct: pk.cushPct,
fairOdd: pk.fairOdd || probToFairOddStr(clamp((pk.hitPct || 60) / 100, 0.01, 0.98)),
liftedToMainline: !!pk.liftedToMainline,
ladder: pk.ladder || [],
ladderIdx: pk.ladderIdx || 0
})),
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function buildAllAutoDraftsV894(draftPool, playerDist, effSims, sp, activeGame, rosters) {
const mkPair = (dFilter) => ({
mainline: buildAutoDraftCleanSlipV89(draftPool, playerDist, effSims, sp, activeGame, rosters, 'mainline', dFilter),
safe: buildAutoDraftCleanSlipV89(draftPool, playerDist, effSims, sp, activeGame, rosters, 'safe', dFilter)
});
return {
mix: mkPair('mix'),
over: mkPair('over'),
under: mkPair('under')
};
}
function buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, tierMode = 'mainline', nbaMetric = '3PM') {
if (!activeGame || !playerDist || !effSims) return null;
const effMetric = sp === 'NBA' ? (['3PM', 'AST', 'REB'].includes(nbaMetric) ? nbaMetric : '3PM') : (sp === 'NHL' ? 'GOALS' : 'ANYTIME_TD');
const buildSidePool = (sd) => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
const list = (rosters[sd] || []).filter(p => p && p.status !== 'OUT' && p.status !== 'GTD' && !isNhlGoalieObj(p, sp));
const realCntSide = list.filter(p => p.hasRealStats).length;
const cands = [];
list.forEach(p => {
if (!p.hasRealStats && realCntSide >= 4) return;
const pMap = playerDist[sd] && playerDist[sd][p.name];
if (!pMap) return;
if (sp === 'NBA') {
const minArr = pMap.min;
const projMin = minArr ? (minArr.reduce((a, b) => a + b, 0) / effSims) : (p.min || 0);
const hasMm = (p.tags || []).some(tg => /Mismatch|Gánh Board|5 Hộc/i.test(String(tg || '')));
const idealHit = tierMode === 'safe' ? 64.0 : 58.5;
const minHit = tierMode === 'safe' ? 58.0 : 54.0;
const maxHit = tierMode === 'safe' ? 78.0 : 72.0;
const minCushReqShoot = tierMode === 'safe' ? 14 : 10;
if (effMetric === '3PM') {
const tpmArr = pMap.tpm;
if (!tpmArr || tpmArr.length < effSims) return;
const baseTpa = p.baseTpa || p.tpa || 0;
const baseMinReal = p.baseMin || p.min || 0;
const strictPass = projMin >= 25.0 && baseTpa >= 4.5 && (p.starter || baseMinReal >= 25.5);
const fallbackPass = !strictPass && projMin >= 23.0 && baseTpa >= 3.8 && (p.starter || baseMinReal >= 23.5);
if (!strictPass && !fallbackPass) return;
const meanTpm = +(tpmArr.reduce((a, b) => a + b, 0) / effSims).toFixed(1);
const sortedTpm = new Float32Array(tpmArr).sort();
const p20 = sortedTpm[Math.floor(effSims * 0.20)];
const p80 = sortedTpm[Math.floor(effSims * 0.80)];
const lineConfigs = [
{ ln: 1.5, minTpa: 3.8 },
{ ln: 2.5, minTpa: 6.2 },
{ ln: 3.5, minTpa: 10.0 },
{ ln: 4.5, minTpa: 11.5 }
];
let bestCfg = null;
let bestCfgScore = -1e9;
for (const cfg of lineConfigs) {
if (baseTpa < cfg.minTpa) continue;
if (tierMode === 'safe' && cfg.ln >= 3.5 && baseTpa < 11.0) continue;
const cfgCush = meanTpm > 0 ? Math.round(((meanTpm - cfg.ln) / meanTpm) * 100) : 0;
if (cfgCush < minCushReqShoot) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (tpmArr[i] > cfg.ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < minHit || hitPct > maxHit) continue;
const closeness = 24 - Math.abs(hitPct - idealHit) * 1.15;
const volMatch = cfg.ln >= 2.5 ? Math.min(8, (baseTpa - cfg.minTpa) * 1.5) : 2.5;
const sc = closeness + volMatch + (cfg.ln === 1.5 && baseTpa < 6.8 ? 4 : 0);
if (sc > bestCfgScore) { bestCfgScore = sc; bestCfg = { ln: cfg.ln, hitPct }; }
}
if (!bestCfg) {
for (let ci = lineConfigs.length - 1; ci >= 0; ci--) {
const cfg = lineConfigs[ci];
if (baseTpa < cfg.minTpa) continue;
const cfgCush = meanTpm > 0 ? Math.round(((meanTpm - cfg.ln) / meanTpm) * 100) : 0;
if (cfgCush < 10) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (tpmArr[i] > cfg.ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct >= 54.0) { bestCfg = { ln: cfg.ln, hitPct }; break; }
}
}
if (!bestCfg) return;
const pfPen = (p.pfRate || 0) >= 3.1 ? 4.5 : 0;
const rolePen = (!p.starter && baseMinReal < 26.5) ? 5.0 : 0;
const tierBonus = strictPass ? 12 : 0;
const rankScore = tierBonus + (bestCfg.hitPct * 0.7) + (baseTpa * 3.1) + (p.starter ? 10 : 0) + (projMin >= 29 ? 4 : 0) + (hasMm ? 5 : 0) - pfPen - rolePen - Math.abs(bestCfg.hitPct - idealHit) * 0.6;
cands.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '',
metric: '3PM', dir: 'OVER', line: bestCfg.ln, mean: meanTpm, p20, p80,
hitPct: bestCfg.hitPct,
cushPct: meanTpm > 0 ? Math.round(((meanTpm - bestCfg.ln) / meanTpm) * 100) : 0,
fairOdd: probToFairOddStr(clamp(bestCfg.hitPct / 100, 0.01, 0.98)),
extraNote: `${baseTpa} 3PA${(p.pfRate || 0) >= 3.1 ? '·' + p.pfRate + 'PF' : ''}`, rankScore
});
} else if (effMetric === 'AST') {
const astArr = pMap.ast;
if (!astArr || astArr.length < effSims) return;
const baseAst = p.baseAst || p.ast || 0;
if (projMin < 23.0 || baseAst < 2.6 || (p.pfRate || 0) >= 3.5) return;
const meanAst = +(astArr.reduce((a, b) => a + b, 0) / effSims).toFixed(1);
const sortedAst = new Float32Array(astArr).sort();
const p20 = sortedAst[Math.floor(effSims * 0.20)];
const p80 = sortedAst[Math.floor(effSims * 0.80)];
const lineList = [3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5];
let bestCfg = null;
let bestCfgScore = -1e9;
for (const ln of lineList) {
const cfgCush = meanAst > 0 ? Math.round(((meanAst - ln) / meanAst) * 100) : 0;
if (cfgCush < minCushReqShoot) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (astArr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < minHit || hitPct > maxHit) continue;
const sc = 24 - Math.abs(hitPct - idealHit) * 1.15 + (ln >= 5.5 ? 2 : 0);
if (sc > bestCfgScore) { bestCfgScore = sc; bestCfg = { ln, hitPct }; }
}
if (!bestCfg) {
for (let ci = lineList.length - 1; ci >= 0; ci--) {
const ln = lineList[ci];
const cfgCush = meanAst > 0 ? Math.round(((meanAst - ln) / meanAst) * 100) : 0;
if (cfgCush < 10) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (astArr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct >= 54.0) { bestCfg = { ln, hitPct }; break; }
}
}
if (!bestCfg) return;
const isCreator = p.starter && baseAst >= 4.5;
const rankScore = (bestCfg.hitPct * 0.65) + (meanAst * 3.4) + (isCreator ? 11 : (p.starter ? 5 : 0)) + (projMin >= 29 ? 4 : 0) + (hasMm ? 4 : 0) - ((p.pfRate || 0) >= 3.0 ? 5 : 0) - Math.abs(bestCfg.hitPct - idealHit) * 0.5;
cands.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '',
metric: 'AST', dir: 'OVER', line: bestCfg.ln, mean: meanAst, p20, p80,
hitPct: bestCfg.hitPct,
cushPct: meanAst > 0 ? Math.round(((meanAst - bestCfg.ln) / meanAst) * 100) : 0,
fairOdd: probToFairOddStr(clamp(bestCfg.hitPct / 100, 0.01, 0.98)),
extraNote: `${p.pos}${isCreator ? '·Nhạc trưởng' : ''}`, rankScore
});
} else if (effMetric === 'REB') {
const rebArr = pMap.reb;
if (!rebArr || rebArr.length < effSims) return;
const baseReb = p.baseReb || p.reb || 0;
const pfNow = p.pfRate || 0;
const isEliteGlassStarter = !!(p.starter && baseReb >= 8.5);
if (projMin < 23.0 || baseReb < 3.4 || pfNow >= (isEliteGlassStarter ? 3.85 : 3.4)) return;
const meanReb = +(rebArr.reduce((a, b) => a + b, 0) / effSims).toFixed(1);
const sortedReb = new Float32Array(rebArr).sort();
const p20 = sortedReb[Math.floor(effSims * 0.20)];
const p80 = sortedReb[Math.floor(effSims * 0.80)];
const lineList = [4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5];
let bestCfg = null;
let bestCfgScore = -1e9;
for (const ln of lineList) {
const cfgCush = meanReb > 0 ? Math.round(((meanReb - ln) / meanReb) * 100) : 0;
if (cfgCush < minCushReqShoot) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (rebArr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < minHit || hitPct > maxHit) continue;
const sc = 24 - Math.abs(hitPct - idealHit) * 1.15 + (ln >= 6.5 ? 2 : 0);
if (sc > bestCfgScore) { bestCfgScore = sc; bestCfg = { ln, hitPct }; }
}
if (!bestCfg) {
for (let ci = lineList.length - 1; ci >= 0; ci--) {
const ln = lineList[ci];
const cfgCush = meanReb > 0 ? Math.round(((meanReb - ln) / meanReb) * 100) : 0;
if (cfgCush < 10) continue;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (rebArr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct >= 54.0) { bestCfg = { ln, hitPct }; break; }
}
}
if (!bestCfg) return;
const isFrontcourt = /^(C|PF)$/i.test(p.pos || '') || !!p.bigOutRebRole;
const isGuardPos = /^(PG|SG|G)$/i.test(p.pos || '');
const isAlphaGlass = baseReb >= 8.5 || meanReb >= 8.5;
const roleBonus = isAlphaGlass ? 11 : (isFrontcourt ? 8 : (baseReb >= 7.0 ? 5 : 0));
const guardPen = (isGuardPos && baseReb < 7.5 && !p.bigOutRebRole) ? 6 : 0;
const pfPen = pfNow >= 3.4 ? 5.5 : (pfNow >= 3.0 ? 3.5 : 0);
const rankScore = (bestCfg.hitPct * 0.65) + (meanReb * 3.2) + (p.starter ? 8 : 0) + roleBonus + (hasMm ? 5 : 0) - guardPen - pfPen - Math.abs(bestCfg.hitPct - idealHit) * 0.5;
cands.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '',
metric: 'REB', dir: 'OVER', line: bestCfg.ln, mean: meanReb, p20, p80,
hitPct: bestCfg.hitPct,
cushPct: meanReb > 0 ? Math.round(((meanReb - bestCfg.ln) / meanReb) * 100) : 0,
fairOdd: probToFairOddStr(clamp(bestCfg.hitPct / 100, 0.01, 0.98)),
extraNote: `${p.pos}${p.bigOutRebRole ? '·Gánh Board' : ''}${pfNow >= 3.0 ? '·' + pfNow + 'PF' : ''}`, rankScore
});
}
} else if (sp === 'NHL') {
const gArr = pMap.goals;
const minArr = pMap.min;
if (!gArr || gArr.length < effSims) return;
const projToi = minArr ? (minArr.reduce((a, b) => a + b, 0) / effSims) : (p.min || 0);
const isTopRole = !!(p.pp1 || p.line === 'L1' || p.line === 'L2');
if (projToi < 15.0 || !isTopRole || (p.baseSog || 0) < 2.0) return;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (gArr[i] > 0.5) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < 20.0) return;
const meanG = +(gArr.reduce((a, b) => a + b, 0) / effSims).toFixed(2);
const rankScore = hitPct + (p.pp1 ? 6 : 0) + (p.line === 'L1' ? 5 : 0) + (p.baseSog || 0) * 2.0;
cands.push({
player: p.name, side: sd, teamAbbr, playerPos: p.pos || '',
metric: 'GOALS', dir: 'OVER', line: 0.5, mean: meanG, p20: 0, p80: 1,
hitPct, cushPct: 0,
fairOdd: probToFairOddStr(clamp(hitPct / 100, 0.01, 0.98)),
extraNote: `${p.line || ''}${p.pp1 ? '·PP1' : ''}`, rankScore
});
} else if (sp === 'NFL') {
const tdArr = pMap.td;
if (!tdArr || tdArr.length < effSims) return;
const pos = normNflPos(p.pos);
if (!['RB', 'WR', 'TE', 'QB'].includes(pos)) return;
if (pos === 'QB' && (p.baseRushYds || 0) < 26 && (p.baseTd || 0) < 0.32) return;
if (pos === 'RB' && !p.starter && (p.baseRushAtt || 0) < 9 && (p.baseRushYds || 0) < 40) return;
if ((pos === 'WR' || pos === 'TE') && !p.starter && (p.baseRec || 0) < 3.4 && (p.baseRecYds || 0) < 40 && (p.baseTd || 0) < 0.35) return;
let hits = 0;
for (let i = 0; i < effSims; i++) { if (tdArr[i] > 0.5) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < 26.0) return;
const meanTd = +(tdArr.reduce((a, b) => a + b, 0) / effSims).toFixed(2);
const rankScore = hitPct + (p.starter ? 7 : 0) + (pos === 'RB' ? 3 : 0) + (p.baseTd || 0) * 12;
cands.push({
player: p.name, side: sd, teamAbbr, playerPos: pos,
metric: 'ANYTIME_TD', dir: 'OVER', line: 0.5, mean: meanTd, p20: 0, p80: 1,
hitPct, cushPct: 0,
fairOdd: probToFairOddStr(clamp(hitPct / 100, 0.01, 0.98)),
extraNote: `${pos}${p.starter ? '·#1' : ''}`, rankScore
});
}
});
cands.sort((a, b) => b.rankScore - a.rankScore || b.hitPct - a.hitPct);
return cands.slice(0, 3);
};
const awayPool = buildSidePool('away');
const homePool = buildSidePool('home');
if (!awayPool.length || !homePool.length) return null;
const pairJointTable = {};
awayPool.forEach((aLg, ai) => {
homePool.forEach((hLg, hi) => {
pairJointTable[`${ai}-${hi}`] = calcCorrelatedJointForLegs([aLg, hLg], playerDist, effSims);
});
});
const legs = [awayPool[0], homePool[0]];
const j0 = pairJointTable['0-0'];
const gamblyLines = legs.map(pk => `- ${pk.player} Over ${pk.line} ${formatGamblyMetricLabel(pk.metric, pk.line)}`);
return {
version: 'v8.9.11',
tierMode,
dirFilter: 'shootout',
shootMetric: effMetric,
matchup: `${activeGame.awayAbbr} @ ${activeGame.homeAbbr}`,
gameKey: `${sp}:${activeGame.awayAbbr}@${activeGame.homeAbbr}`,
legCount: 2,
jointHitPct: j0.jointHitPct,
indepHitPct: j0.indepHitPct,
corrDelta: j0.corrDelta,
fairOddsStr: j0.fairOddsStr,
top2Joint: j0,
top3Joint: null,
awayIdx: 0,
homeIdx: 0,
shootoutPools: { away: awayPool, home: homePool },
pairJointTable,
legs,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function applyShootoutIndices(draftObj) {
if (!draftObj || !draftObj.shootoutPools) return draftObj;
const ap = draftObj.shootoutPools.away || [];
const hp = draftObj.shootoutPools.home || [];
if (!ap.length || !hp.length) return draftObj;
const ai = clamp(Number(draftObj.awayIdx) || 0, 0, ap.length - 1);
const hi = clamp(Number(draftObj.homeIdx) || 0, 0, hp.length - 1);
const aLg = ap[ai];
const hLg = hp[hi];
const j = (draftObj.pairJointTable && draftObj.pairJointTable[`${ai}-${hi}`]) || (() => {
const p = clamp((aLg.hitPct / 100) * (hLg.hitPct / 100), 0.005, 0.99);
const jp = +(p * 100).toFixed(1);
return { jointHitPct: jp, indepHitPct: jp, corrDelta: 0, fairOddsStr: probToFairOddStr(p) };
})();
draftObj.awayIdx = ai;
draftObj.homeIdx = hi;
draftObj.legs = [aLg, hLg];
draftObj.legCount = 2;
draftObj.jointHitPct = j.jointHitPct;
draftObj.indepHitPct = j.indepHitPct;
draftObj.corrDelta = j.corrDelta;
draftObj.fairOddsStr = j.fairOddsStr;
draftObj.top2Joint = j;
draftObj.gamblyText = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n- ${aLg.player} Over ${aLg.line} ${formatGamblyMetricLabel(aLg.metric, aLg.line)}\n- ${hLg.player} Over ${hLg.line} ${formatGamblyMetricLabel(hLg.metric, hLg.line)}`;
return draftObj;
}
function buildShootoutBundleV898(playerDist, effSims, sp, activeGame, rosters) {
if (sp === 'NBA') {
const m3 = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'mainline', '3PM');
const s3 = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'safe', '3PM');
const mA = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'mainline', 'AST');
const sA = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'safe', 'AST');
const mR = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'mainline', 'REB');
const sR = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'safe', 'REB');
return {
byMetric: {
'3PM': { mainline: m3, safe: s3 },
'AST': { mainline: mA, safe: sA },
'REB': { mainline: mR, safe: sR }
},
mainline: m3 || mA || mR,
safe: s3 || sA || sR
};
}
const m1 = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'mainline');
const s1 = buildShootoutPairDraftV897(playerDist, effSims, sp, activeGame, rosters, 'safe');
const k = sp === 'NHL' ? 'GOALS' : 'ANYTIME_TD';
return {
byMetric: { [k]: { mainline: m1, safe: s1 } },
mainline: m1,
safe: s1
};
}
function buildSgpBombTicketV104(playerDist, effSims, sp, activeGame, rosters, blowoutPct = 18) {
if (!activeGame || !playerDist || !effSims) return null;
const gk = `${sp}:${activeGame.awayAbbr}@${activeGame.homeAbbr}`;
const matchup = `${activeGame.awayAbbr} @ ${activeGame.homeAbbr}`;
const allCands = [];
const addCandFromDist = (sd, teamAbbr, p, metricKey, statKey, lineList, opts = {}) => {
const pMap = playerDist[sd] && playerDist[sd][p.name];
const arr = pMap && pMap[statKey];
if (!arr || arr.length < effSims) return;
let sum = 0;
for (let i = 0; i < effSims; i++) sum += arr[i];
const mean = +(sum / effSims).toFixed(1);
if (opts.minMean !== undefined && mean < opts.minMean) return;
const sorted = new Float32Array(arr).sort();
const p20 = sorted[Math.floor(effSims * 0.20)];
const p80 = sorted[Math.floor(effSims * 0.80)];
const p90 = sorted[Math.floor(effSims * 0.90)];
const minHit = opts.minHit ?? 15.0;
const maxHit = opts.maxHit ?? 36.5;
const idealHit = opts.idealHit ?? 25.0;
let best = null;
let bestDist = 1e9;
for (const ln of lineList) {
if (opts.minLineByTpa && !opts.minLineByTpa(ln)) continue;
if (p90 <= ln && ln > 0.5) continue; // Ceiling P90 must actually clear the line!
let hits = 0;
for (let i = 0; i < effSims; i++) { if (arr[i] > ln) hits++; }
const hitPct = +((hits / effSims) * 100).toFixed(1);
if (hitPct < minHit || hitPct > maxHit) continue;
const d = Math.abs(hitPct - idealHit) - (p80 > ln ? 2.5 : 0);
if (d < bestDist) {
bestDist = d;
best = { ln, hitPct };
}
}
if (!best) return;
const isRoleBreakout = (sp === 'NBA' && metricKey === 'PTS' && (p.basePts || 0) >= 6.5 && (p.basePts || 0) <= 17.5);
const hasMm = (p.tags || []).some(tg => /Mismatch|Gánh Board|5 Hộc|HW Role|Role/i.test(String(tg || '')));
const roleTag = opts.roleTag
|| (isRoleBreakout ? '🔥 Role Bùng Nổ' : (hasMm ? '🔥 Mismatch' : (p.starter ? '⭐ Chủ Lực' : '⚡ Đột Biến')));
const rankScore = (28 - Math.abs(best.hitPct - idealHit) * 1.1)
+ (p80 > best.ln ? 6 : 2)
+ (p.starter ? 5 : 2)
+ (isRoleBreakout ? 5 : 0)
+ (hasMm ? 5 : 0)
+ (opts.bonus || 0);
allCands.push({
id: `${gk}::${normStr(p.name)}::${metricKey}::OVER::${best.ln}`,
gameKey: gk,
matchup,
player: p.name,
side: sd,
teamAbbr,
pos: String(p.pos || '').toUpperCase(),
starter: !!p.starter,
metric: metricKey,
dir: 'OVER',
line: best.ln,
milestoneLabel: `${Math.ceil(best.ln)}+ ${SHORT_METRIC[metricKey] || metricKey}`,
mean,
p20,
p80,
p90,
hitPct: best.hitPct,
cushPct: mean > 0 ? Math.round(((mean - best.ln) / mean) * 100) : 0,
fairOdd: probToFairOddStr(clamp(best.hitPct / 100, 0.01, 0.98)),
noteTag: roleTag,
rankScore
});
};
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? activeGame.awayAbbr : activeGame.homeAbbr;
const list = (rosters[sd] || []).filter(p => p && p.status !== 'OUT' && p.status !== 'GTD' && !isNhlGoalieObj(p, sp));
const realCnt = list.filter(p => p.hasRealStats).length;
list.forEach(p => {
if (!p.hasRealStats && realCnt >= 4) return;
const pMap = playerDist[sd] && playerDist[sd][p.name];
if (!pMap) return;
if (sp === 'NBA') {
const minArr = pMap.min;
const projMin = minArr ? (minArr.reduce((a, b) => a + b, 0) / effSims) : (p.min || 0);
if (projMin < 20.0) return;
if (p.isReturningStar || p.missedLastGame) return;
const baseTpa = p.baseTpa || p.tpa || 0;
const baseFta = p.baseFta || p.fta || 0;
const threePct = p.threePct || (baseTpa >= 1.5 ? ((p.baseTpm || p.tpm || 0) / baseTpa) : 0);
const isBigMan = /^(C|PF)$/i.test(p.pos || '') || String(p.posBucket || '').toUpperCase() === 'BIG';
const pfPen = (p.pfRate || 0) >= 3.4 ? -5 : 0;
// v11.3.10 Big Man FTA Floor: block high PTS (>=16.5) for C/PF without >= 4.0 FTA/game
const ptsLineLadder = (isBigMan && baseFta < 4.0)
? [12.5, 14.5]
: [12.5, 14.5, 16.5, 19.5, 22.5, 24.5, 27.5, 29.5, 32.5, 34.5];
addCandFromDist(sd, teamAbbr, p, 'PTS', 'pts', ptsLineLadder, {
minMean: 7.5, minHit: 15.0, maxHit: 36.0, idealHit: 25.0, bonus: pfPen
});
// v11.3.10 3PM Quality Filter: require >= 35.5% 3P% for 2.5+ 3PM lotto legs
if (baseTpa >= 3.5 && threePct >= 0.355) {
addCandFromDist(sd, teamAbbr, p, '3PM', 'tpm', [2.5, 3.5, 4.5], {
minMean: 1.4, minHit: 15.0, maxHit: 37.0, idealHit: 25.5,
minLineByTpa: (ln) => (ln <= 2.6 ? baseTpa >= 4.0 : (ln <= 3.6 ? baseTpa >= 5.5 : baseTpa >= 7.5)),
roleTag: `${baseTpa} 3PA · ${Math.round(threePct * 100)}%`, bonus: pfPen
});
}
// v11.3.10 Scoring-First Guard AST Lock: high pure AST (5.5+) strictly for Primary Creators
const astLineLadder = (p.isPrimaryHandler || (p.baseAst || 0) >= 5.5)
? [4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5]
: [4.5];
if ((p.baseAst || 0) >= 3.5 || p.isPrimaryHandler) {
addCandFromDist(sd, teamAbbr, p, 'AST', 'ast', astLineLadder, {
minMean: 3.0, minHit: 15.0, maxHit: 36.0, idealHit: 25.0,
roleTag: (p.isPrimaryHandler || (p.baseAst || 0) >= 5.5) ? '🎯 Nhạc trưởng' : '⚡ Kiến tạo phụ', bonus: pfPen
});
}
if ((p.pfRate || 0) < 3.4) {
addCandFromDist(sd, teamAbbr, p, 'REB', 'reb', [6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.5, 13.5], {
minMean: 4.5, minHit: 15.0, maxHit: 36.0, idealHit: 25.0,
roleTag: /^(C|PF)$/i.test(p.pos || '') ? '🏀 Big Bảng Rổ' : '🔥 Cánh Bắt Board', bonus: pfPen
});
}
} else if (sp === 'NHL') {
const minArr = pMap.min;
const projToi = minArr ? (minArr.reduce((a, b) => a + b, 0) / effSims) : (p.min || 0);
if (projToi < 13.5) return;
addCandFromDist(sd, teamAbbr, p, 'GOALS', 'goals', [0.5], { minMean: 0.16, minHit: 15.0, maxHit: 42.0, idealHit: 26.0, roleTag: `${p.line || ''}${p.pp1 ? '·PP1' : ''} Goal` });
addCandFromDist(sd, teamAbbr, p, 'AST', 'ast', [0.5, 1.5], { minMean: 0.25, minHit: 16.0, maxHit: 40.0, idealHit: 28.0, roleTag: `${p.line || ''}${p.pp1 ? '·PP1' : ''} Kiến tạo` });
addCandFromDist(sd, teamAbbr, p, 'PTS', 'pts', [1.5], { minMean: 0.55, minHit: 14.0, maxHit: 36.0, idealHit: 24.0, roleTag: '🔥 2+ Điểm' });
addCandFromDist(sd, teamAbbr, p, 'SOG', 'sog', [2.5, 3.5, 4.5], { minMean: 1.8, minHit: 18.0, maxHit: 38.0, idealHit: 27.0, roleTag: '🏒 Bắn phá SOG' });
} else if (sp === 'NFL') {
const nPos = normNflPos(p.pos);
if (['RB', 'WR', 'TE', 'QB'].includes(nPos)) {
if (nPos !== 'QB' || (p.baseRushYds || 0) >= 20) {
addCandFromDist(sd, teamAbbr, p, 'ANYTIME_TD', 'td', [0.5], { minMean: 0.18, minHit: 16.0, maxHit: 46.0, idealHit: 29.0, roleTag: `${nPos} TD` });
}
if (nPos === 'WR' || nPos === 'TE') {
addCandFromDist(sd, teamAbbr, p, 'REC_YDS', 'recYds', [49.5, 59.5, 69.5, 79.5, 89.5, 99.5], { minMean: 32, minHit: 16.0, maxHit: 36.0, idealHit: 26.0, roleTag: `${nPos} Nổ Yds` });
}
if (nPos === 'RB') {
addCandFromDist(sd, teamAbbr, p, 'RUSH_YDS', 'rushYds', [59.5, 69.5, 79.5, 89.5, 99.5], { minMean: 38, minHit: 16.0, maxHit: 36.0, idealHit: 26.0, roleTag: 'RB Bùng Nổ' });
}
if (nPos === 'QB') {
addCandFromDist(sd, teamAbbr, p, 'PASS_YDS', 'passYds', [239.5, 259.5, 279.5, 299.5], { minMean: 185, minHit: 16.0, maxHit: 36.0, idealHit: 26.0, roleTag: 'QB Ném Đột Biến' });
}
}
}
});
});
if (allCands.length < 3) return null;
allCands.sort((a, b) => b.rankScore - a.rankScore || b.hitPct - a.hitPct);
const reqMetrics = sp === 'NBA'
? ['PTS', '3PM', 'AST', 'REB']
: (sp === 'NHL' ? ['GOALS', 'AST', 'PTS', 'SOG'] : ['ANYTIME_TD', 'REC_YDS', 'RUSH_YDS', 'PASS_YDS']);
const poolByMetric = {};
reqMetrics.forEach(m => {
poolByMetric[m] = allCands.filter(c => c.metric === m).slice(0, 10);
});
const finalizeSgpCombo = (legsArr, comboScore = 0) => {
const joint = calcCorrelatedJointForLegs(legsArr, playerDist, effSims);
const legsClean = legsArr.map(x => ({ ...x }));
const gamblyLines = legsClean.map(lg => `- ${lg.player} Over ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
const awayCnt = legsClean.filter(l => l.side === 'away').length;
const homeCnt = legsClean.length - awayCnt;
return {
gameKey: gk,
matchup,
legCount: legsClean.length,
awayCount: awayCnt,
homeCount: homeCnt,
jointHitPct: joint.jointHitPct,
indepHitPct: joint.indepHitPct,
corrDelta: joint.corrDelta,
fairOddsStr: joint.fairOddsStr,
blowoutPct: Number(blowoutPct) || 18,
comboScore: +comboScore.toFixed(1),
legs: legsClean,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
};
const variants = [];
const seenCombos = new Set();
const usedPlayerFreq = {};
const usedPlayerMetricSet = new Set(); // v11.3.10 Cross-Slip De-duplication
const buildOneVariant = (attemptIdx) => {
const targetLegs = Math.min(4, new Set(allCands.map(c => normStr(c.player))).size);
if (targetLegs < 3) return null;
const mOrder = attemptIdx === 0
? [...reqMetrics]
: [...reqMetrics.slice(attemptIdx % reqMetrics.length), ...reqMetrics.slice(0, attemptIdx % reqMetrics.length)];
const picked = [];
const seenP = new Set();
const sideCnt = { away: 0, home: 0 };
const maxPerSide = targetLegs >= 4 ? 2 : 2;
const scoreWithSynergy = (c) => {
const pmKey = `${normStr(c.player)}::${c.metric}`;
const crossDupPen = (attemptIdx > 0 && usedPlayerMetricSet.has(pmKey)) ? 45 : 0;
let sc = c.rankScore - (usedPlayerFreq[normStr(c.player)] || 0) * (attemptIdx > 0 ? 18 : 0) - crossDupPen;
for (const ex of picked) {
if (ex.side === c.side) {
if (sp === 'NBA' && ((ex.metric === 'AST' && (c.metric === 'PTS' || c.metric === '3PM')) || (c.metric === 'AST' && (ex.metric === 'PTS' || ex.metric === '3PM')))) {
sc += 9.5; // Guard AST feeding Wing PTS/3PM synergy (like Anthony Black + Tristan da Silva!)
} else if (sp === 'NBA' && ex.metric === 'PTS' && c.metric === 'PTS') {
sc -= 8.0; // Avoid two pure PTS cannibalizing each other on same team
} else if (sp === 'NFL' && ((ex.metric === 'PASS_YDS' && (c.metric === 'REC_YDS' || c.metric === 'ANYTIME_TD')) || (c.metric === 'PASS_YDS' && (ex.metric === 'REC_YDS' || ex.metric === 'ANYTIME_TD')))) {
sc += 10.0;
} else if (sp === 'NHL' && ((ex.metric === 'GOALS' && c.metric === 'AST') || (c.metric === 'GOALS' && ex.metric === 'AST'))) {
sc += 9.0;
}
}
}
return sc;
};
for (const mKey of mOrder) {
if (picked.length >= targetLegs) break;
const candsM = (poolByMetric[mKey] || [])
.filter(c => !seenP.has(normStr(c.player)) && sideCnt[c.side] < maxPerSide)
.sort((a, b) => scoreWithSynergy(b) - scoreWithSynergy(a));
if (candsM.length) {
const pick = candsM[0];
picked.push(pick);
seenP.add(normStr(pick.player));
sideCnt[pick.side]++;
}
}
if (picked.length < targetLegs) {
const rem = allCands
.filter(c => !seenP.has(normStr(c.player)) && sideCnt[c.side] < maxPerSide)
.sort((a, b) => scoreWithSynergy(b) - scoreWithSynergy(a));
for (const c of rem) {
if (picked.length >= targetLegs) break;
if (seenP.has(normStr(c.player)) || sideCnt[c.side] >= maxPerSide) continue;
picked.push(c);
seenP.add(normStr(c.player));
sideCnt[c.side]++;
}
}
if (picked.length < targetLegs) {
const rem2 = allCands
.filter(c => !seenP.has(normStr(c.player)))
.sort((a, b) => scoreWithSynergy(b) - scoreWithSynergy(a));
for (const c of rem2) {
if (picked.length >= targetLegs) break;
if (seenP.has(normStr(c.player))) continue;
picked.push(c);
seenP.add(normStr(c.player));
sideCnt[c.side]++;
}
}
if (picked.length < 3) return null;
const mRank = (m) => { const idx = reqMetrics.indexOf(m); return idx === -1 ? 9 : idx; };
picked.sort((a, b) => mRank(a.metric) - mRank(b.metric));
const sig = picked.map(x => x.id).sort().join('|');
if (seenCombos.has(sig)) return null;
seenCombos.add(sig);
picked.forEach(x => {
usedPlayerFreq[normStr(x.player)] = (usedPlayerFreq[normStr(x.player)] || 0) + 1;
usedPlayerMetricSet.add(`${normStr(x.player)}::${x.metric}`);
});
const jRes = calcCorrelatedJointForLegs(picked, playerDist, effSims);
const distinctM = new Set(picked.map(x => x.metric)).size;
const inSweetOddBand = (jRes.jointHitPct >= 0.4 && jRes.jointHitPct <= 2.4) ? 14 : (jRes.jointHitPct > 0.2 ? 6 : 0);
const boPen = (sp === 'NBA' && Number(blowoutPct) >= 26) ? -14 : (Number(blowoutPct) <= 18 ? 6 : 0);
const comboScore = (picked.reduce((s, x) => s + x.rankScore, 0) / picked.length)
+ distinctM * 4.5
+ (sideCnt.away === 2 && sideCnt.home === 2 ? 6 : 0)
+ inSweetOddBand
+ (jRes.corrDelta * 5.0)
+ boPen;
return finalizeSgpCombo(picked, comboScore);
};
for (let a = 0; a < 8 && variants.length < 5; a++) {
const v = buildOneVariant(a);
if (v) variants.push(v);
}
if (!variants.length) return null;
variants.sort((a, b) => b.comboScore - a.comboScore);
return {
version: 'v10.4',
sport: sp,
gameKey: gk,
matchup,
blowoutPct: Number(blowoutPct) || 18,
activeIdx: 0,
variants,
poolByMetric,
allCands: allCands.slice(0, 28),
...variants[0],
legs: variants[0].legs.map(x => ({ ...x }))
};
}
function recomputeSgpBombActiveStatsV104(sgpObj) {
if (!sgpObj || !Array.isArray(sgpObj.legs) || !sgpObj.legs.length) return sgpObj;
const mc = simState.mcResults;
const pDist = mc && mc._playerDist;
const effSims = (mc && mc.nSims) || 3000;
const legs = sgpObj.legs;
if (pDist && mc && simState.selectedGameKey === sgpObj.gameKey) {
const j = calcCorrelatedJointForLegs(legs, pDist, effSims);
sgpObj.jointHitPct = j.jointHitPct;
sgpObj.indepHitPct = j.indepHitPct;
sgpObj.corrDelta = j.corrDelta;
sgpObj.fairOddsStr = j.fairOddsStr;
} else {
let indep = 1.0;
legs.forEach(lg => { indep *= clamp((Number(lg.hitPct) || 24) / 100, 0.01, 0.95); });
sgpObj.indepHitPct = +(indep * 100).toFixed(2);
sgpObj.jointHitPct = sgpObj.indepHitPct;
sgpObj.corrDelta = 0;
sgpObj.fairOddsStr = probToFairOddStr(indep);
}
sgpObj.legCount = legs.length;
sgpObj.awayCount = legs.filter(l => l.side === 'away').length;
sgpObj.homeCount = legs.length - sgpObj.awayCount;
sgpObj.gamblyText = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${legs.map(lg => `- ${lg.player} Over ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`).join('\n')}`;
return sgpObj;
}
function renderSgpBombCardHtmlV104(sgp, sp, opts = {}) {
if (!sgp || !Array.isArray(sgp.legs) || !sgp.legs.length) {
      return `<div style="padding:12px;border-radius:12px;background:rgba(8, 39, 22, 0.82);border:1.2px dashed rgba(249,115,22,0.55);font-size:11.3px;color:#fed7aa;text-align:center;">
        Chưa đủ dữ liệu tạo Vé SGP Bom Tấn 1 Trận — bấm <strong>🎲 Dự Báo</strong> để chạy 3,000 Sims cho trận này.
      </div>`;
}
const vCount = (sgp.variants && sgp.variants.length) || 1;
const curVNum = ((sgp.activeIdx || 0) % vCount) + 1;
const corrTxt = sgp.corrDelta > 0.05
? ` · 🔗 Thuận +${sgp.corrDelta}%`
: (sgp.corrDelta < -0.05 ? ` · Nghịch ${sgp.corrDelta}%` : '');
const subtitle = sp === 'NBA'
? `SGP 4 Chân (PTS · 3PM · AST · REB) · ${sgp.awayCount} Khách + ${sgp.homeCount} Nhà · Mở cả Role Player ≥18p (P80–P90)${corrTxt}`
: (sp === 'NHL'
? `SGP 1 Trận (Goal · AST · 2+ PTS · SOG) · ${sgp.awayCount} Khách + ${sgp.homeCount} Nhà${corrTxt}`
: `SGP 1 Trận (TD · Rec/Rush/Pass Yds) · ${sgp.awayCount} Khách + ${sgp.homeCount} Nhà${corrTxt}`);
    return `
      <div class="sim-ap-card ap-bomb" style="margin-bottom:${opts.compact ? '0' : '11px'};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
          <strong style="font-size:12px;color:#fff;">💣 SGP BOM TẤN 1 TRẬN · ${esc(sgp.matchup)} (${sgp.legCount} CHÂN)</strong>
          <span style="font-size:11.6px;font-weight:900;color:#fef08a;">Fair ${esc(sgp.fairOddsStr)} · Sim ${sgp.jointHitPct}%</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:10.3px;color:#fed7aa;margin-bottom:8px;">
          <span>${esc(subtitle)}</span>
          <span class="sim-badge-mini warn" style="margin-left:0;">Bộ ${curVNum}/${vCount} · Vốn nhỏ $3–$5</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:5.5px;margin-bottom:9px;">
          ${sgp.legs.map((lg, idx) => `
            <div class="sim-ap-leg" style="border-left-color:#fb923c;">
              <div style="min-width:0;flex:1;">
                <strong>${idx + 1}. ${esc(lg.player)}</strong>
                <span style="color:#fde68a;font-size:10px;"> (${esc(lg.teamAbbr)}·${esc(lg.pos)})</span>
                <div style="margin-top:1.5px;">
                  <strong style="color:#fef08a;">OVER ${lg.line} ${esc(SHORT_METRIC[lg.metric] || lg.metric)}</strong>
                  <span style="color:#fed7aa;font-size:10.2px;"> (${esc(lg.milestoneLabel)})</span>
                  <span style="color:#fef3c7;font-size:10px;"> · Proj ${lg.mean} (P80:${lg.p80}/P90:${lg.p90}) · Sim <strong style="color:#4ade80;">${lg.hitPct}%</strong> (${esc(lg.fairOdd)})${lg.noteTag ? ' · ' + esc(lg.noteTag) : ''}</span>
                </div>
              </div>
              <button type="button" class="sim-step-btn" style="padding:3px 7px;font-size:10px;" onclick="window.CheckKeoSimulator.swapSgpBombLeg(${idx})" title="Đổi riêng chân này sang cầu thủ khác cùng trận">⇄</button>
            </div>
          `).join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:6px;">
          <button type="button" class="sim-btn gold" style="padding:8.5px 10px;font-size:11.6px;" onclick="window.CheckKeoSimulator.copySgpBombGambly()">⚡ Copy Gambly SGP (.5 · ${sgp.legCount} Chân)</button>
          <button type="button" class="sim-btn" style="padding:8.5px 10px;font-size:11px;" onclick="window.CheckKeoSimulator.rerollSgpBomb()">🔄 Đổi bộ khác</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" class="sim-btn" style="padding:6.5px 8px;font-size:10.8px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.loadSgpBombToSlip()">🎫 Đưa vào Bộ Chỉnh Line</button>
          <button type="button" class="sim-btn" style="padding:6.5px 8px;font-size:10.8px;" onclick="window.CheckKeoSimulator.copySgpBombForGemini()">📋 Copy Gửi Gemini</button>
        </div>
      </div>
    `;
}
function getActiveAutoDraft(mc, dirOverride = null, modeOverride = null, shootMetricOverride = null) {
if (!mc) return null;
const useDir = dirOverride || autoDraftDir || 'mix';
const useMode = modeOverride || autoDraftMode || 'market';
if (mc.autoDrafts && mc.autoDrafts[useDir]) {
const slot = mc.autoDrafts[useDir];
if (useDir === 'shootout' && slot.byMetric) {
const sp = simState.sport || 'NBA';
const mk = shootMetricOverride || (sp === 'NBA' ? (autoDraftShootMetric || '3PM') : (sp === 'NHL' ? 'GOALS' : 'ANYTIME_TD'));
const pair = slot.byMetric[mk] || slot;
if (useMode === 'safe') return pair.safe || pair.mainline || null;
return pair.mainline || pair.safe || null;
}
if (useMode === 'sharp') return slot.sharp || slot.market || slot.mainline || slot.safe || null;
if (useMode === 'market') return slot.market || slot.mainline || slot.safe || null;
if (useMode === 'safe') return slot.safe || slot.mainline || slot.market || null;
return slot.mainline || slot.market || slot.safe || null;
}
if (useDir === 'mix') {
if (useMode === 'safe') return mc.autoDraftSafe || mc.autoDraftSlip || null;
return mc.autoDraftSlip || mc.autoDraftSafe || null;
}
return null;
}
function initMonteCarloCtxV97(effSims, sp) {
const playerDist = { away: {}, home: {} };
const statKeys = sp === 'NBA'
? ['min', 'pts', 'reb', 'ast', 'tpm', 'blk', 'stl', 'sb', 'pra', 'pr', 'pa', 'ra']
: (sp === 'NHL' ? ['min', 'sog', 'goals', 'ast', 'pts'] : ['passYds', 'passTd', 'passComp', 'passAtt', 'rushAtt', 'rushYds', 'rec', 'recYds', 'rushRecYds', 'td', 'tackles']);
['away', 'home'].forEach(sd => {
simState.rosters[sd].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, sp)).forEach(p => {
const obj = {};
statKeys.forEach(k => { obj[k] = new Float32Array(effSims); });
playerDist[sd][p.name] = obj;
});
});
return {
awayWins: 0, homeWins: 0, sumA: 0, sumH: 0, blowouts: 0, jointSlipHits: 0,
statKeys,
playerDist,
propBuckets: simState.props.map(() => new Float32Array(effSims)),
totScoresArr: new Float32Array(effSims),
simAwayScores: new Float32Array(effSims),
simHomeScores: new Float32Array(effSims),
repCandidates: [],
repStride: Math.max(1, Math.floor(effSims / 260))
};
}
function stepMonteCarloSampleV97(ctx, i, sp) {
const res = simulateOneFullGameFast();
ctx.sumA += res.awayScore;
ctx.sumH += res.homeScore;
ctx.totScoresArr[i] = res.awayScore + res.homeScore;
ctx.simAwayScores[i] = res.awayScore;
ctx.simHomeScores[i] = res.homeScore;
if (i % ctx.repStride === 0) {
ctx.repCandidates.push({ awayScore: res.awayScore, homeScore: res.homeScore, total: res.awayScore + res.homeScore, box: res.box });
}
if (res.awayScore > res.homeScore) ctx.awayWins++; else ctx.homeWins++;
if (res.isBlowout) ctx.blowouts++;
['away', 'home'].forEach(sd => {
const sideBox = res.box[sd] || {};
Object.entries(ctx.playerDist[sd]).forEach(([pName, buckets]) => {
const st = sideBox[pName];
if (!st) return;
if (sp === 'NBA') {
buckets.min[i] = st.min || 0;
buckets.pts[i] = st.pts || 0;
buckets.reb[i] = st.reb || 0;
buckets.ast[i] = st.ast || 0;
buckets.tpm[i] = st.tpm || 0;
buckets.blk[i] = st.blk || 0;
buckets.stl[i] = st.stl || 0;
buckets.sb[i] = (st.stl || 0) + (st.blk || 0);
buckets.pra[i] = (st.pts || 0) + (st.reb || 0) + (st.ast || 0);
buckets.pr[i] = (st.pts || 0) + (st.reb || 0);
buckets.pa[i] = (st.pts || 0) + (st.ast || 0);
buckets.ra[i] = (st.reb || 0) + (st.ast || 0);
} else if (sp === 'NHL') {
buckets.min[i] = st.min || 0;
buckets.sog[i] = st.sog || 0;
buckets.goals[i] = st.goals || 0;
buckets.ast[i] = st.ast || 0;
buckets.pts[i] = st.pts || 0;
} else {
buckets.passYds[i] = st.passYds || 0;
buckets.passTd[i] = st.passTd || 0;
buckets.passComp[i] = st.passComp || 0;
buckets.passAtt[i] = st.passAtt || 0;
buckets.rushAtt[i] = st.rushAtt || 0;
buckets.rushYds[i] = st.rushYds || 0;
buckets.rec[i] = st.rec || 0;
buckets.recYds[i] = st.recYds || 0;
buckets.rushRecYds[i] = (st.rushYds || 0) + (st.recYds || 0);
buckets.td[i] = st.td || 0;
buckets.tackles[i] = st.tackles || 0;
}
});
});
let allPropsHit = simState.props.length > 0;
simState.props.forEach((pr, idx) => {
let val = getPropStatValue(res.box, pr.side, pr.player, pr.metric, res.awayScore, res.homeScore);
if (pr.periodScope && sp === 'NBA') {
const rMatch = ((simState.rosters[pr.side] || []).find(rp => normStr(rp.name) === normStr(pr.player))) || null;
const share = getNbaPeriodShareV91(rMatch ? !!rMatch.starter : true, pr.periodScope, 18, rMatch);
val = thinValForPeriodV91(val, share, activeRng);
}
ctx.propBuckets[idx][i] = val;
if (allPropsHit) {
const legHit = pr.dir === 'UNDER' ? (val < pr.line) : (val > pr.line);
if (!legHit) allPropsHit = false;
}
});
if (allPropsHit) ctx.jointSlipHits++;
}
const V109_PREFS_KEY = 'checkkeo_v110_prefs';
let v109Prefs = {
singleMode: 'under_floor',   // 'under_floor' | 'sync_sat'
singleFloorLegs: 5,          // 5 | 7 | 9 (+1 Game Under = 6 | 8 | 10 chân)
excludeStars: true,          // 🌟 Bỏ Sao (mặc định BẬT!)
singleReroll: { under_floor: 0, sync_sat: 0 },
apM1TotalLegs: 16,           // 12 | 16 | 20 chân (SGP+ 2 trận sạch nhất — mặc định 16 để Odd sát 10K-20K)
apM2Games: 3,                // 2 (8 chân · ~+3K->+10K) | 3 (12 chân · ~+15K->+35K)
apExcludeStars: true,        // 🌟 Bỏ Sao cho Quét Toàn Ngày (mặc định BẬT!)
apReroll: { m1: 0, m2: 0 }
};
try {
const saved109 = JSON.parse(localStorage.getItem(V109_PREFS_KEY) || 'null');
if (saved109 && typeof saved109 === 'object') {
if (saved109.singleMode === 'under_floor' || saved109.singleMode === 'sync_sat') v109Prefs.singleMode = saved109.singleMode;
if ([5, 7, 9].includes(Number(saved109.singleFloorLegs))) v109Prefs.singleFloorLegs = Number(saved109.singleFloorLegs);
if (typeof saved109.excludeStars === 'boolean') v109Prefs.excludeStars = saved109.excludeStars;
if ([12, 16, 20].includes(Number(saved109.apM1TotalLegs))) v109Prefs.apM1TotalLegs = Number(saved109.apM1TotalLegs);
if ([2, 3].includes(Number(saved109.apM2Games))) v109Prefs.apM2Games = Number(saved109.apM2Games);
if (typeof saved109.apExcludeStars === 'boolean') v109Prefs.apExcludeStars = saved109.apExcludeStars;
}
} catch (e) {}
function saveV109Prefs() {
try {
localStorage.setItem(V109_PREFS_KEY, JSON.stringify({
singleMode: v109Prefs.singleMode,
singleFloorLegs: v109Prefs.singleFloorLegs,
excludeStars: v109Prefs.excludeStars,
apM1TotalLegs: v109Prefs.apM1TotalLegs,
apM2Games: v109Prefs.apM2Games,
apExcludeStars: v109Prefs.apExcludeStars
}));
} catch (e) {}
}
function snapHalfLineV109(val, step = 1) {
const n = Number(val) || 0;
if (step >= 5) {
const k = Math.max(1, Math.round(n / step));
return +(k * step - 0.5).toFixed(1);
}
return +(Math.max(0.5, Math.round(n - 0.5) + 0.5)).toFixed(1);
}
function isNbaStarProfileV109(row) {
if (!row) return false;
const ptsMean = (row.stats && row.stats.pts && row.stats.pts.mean) || row.basePts || 0;
const rebMean = (row.stats && row.stats.reb && row.stats.reb.mean) || row.baseReb || 0;
const astMean = (row.stats && row.stats.ast && row.stats.ast.mean) || row.baseAst || 0;
const basePts = row.basePts || ptsMean;
const baseMin = row.baseMin || ((row.stats && row.stats.min && row.stats.min.mean) || 0);
return basePts >= 21.0 || ptsMean >= 21.5 || (baseMin >= 34.0 && basePts >= 19.0) || (rebMean >= 10.5 && basePts >= 16.0) || (astMean >= 7.5 && basePts >= 16.0);
}
function isNflStarProfileV109(row) {
if (!row) return false;
const pos = normNflPos(row.pos);
const recM = (row.stats && row.stats.recYds && row.stats.recYds.mean) || row.baseRecYds || 0;
const rushM = (row.stats && row.stats.rushYds && row.stats.rushYds.mean) || row.baseRushYds || 0;
if (pos === 'WR' && recM >= 78) return true;
if (pos === 'RB' && rushM >= 82) return true;
return false;
}
function calcConditionalHitPctV109(arr, idxList, line, dir = 'OVER') {
if (!arr || !idxList || !idxList.length) return 0;
let hits = 0;
for (let i = 0; i < idxList.length; i++) {
const v = arr[idxList[i]] || 0;
if (dir === 'UNDER' ? (v < line) : (v > line)) hits++;
}
return +((hits / idxList.length) * 100).toFixed(1);
}
function calcUncondHitPctV109(arr, effSims, line, dir = 'OVER') {
if (!arr || !effSims) return 0;
let hits = 0;
for (let i = 0; i < effSims; i++) {
const v = arr[i] || 0;
if (dir === 'UNDER' ? (v < line) : (v > line)) hits++;
}
return +((hits / effSims) * 100).toFixed(1);
}
function estSingleLegBookDecV113(hitPct) {
const p = clamp((Number(hitPct) || 55) / 100, 0.04, 0.92);
const kVig = p >= 0.78 ? 1.11 : (p >= 0.65 ? 1.10 : 1.09);
const pBook = clamp((p * kVig) / (p * kVig + (1 - p)), 0.05, 0.94);
return 1 / pBook;
}
function estimateSingleGameSgpDecV113(gLegs, modeType = 'm2', sgpMultOverride = null) {
if (!Array.isArray(gLegs) || !gLegs.length) return 1.0;
let gDec = 1.0;
gLegs.forEach(lg => { gDec *= estSingleLegBookDecV113(lg.hitPct); });
const n = gLegs.length;
if (n < 2) return gDec;
let sgpFactor = 1.0;
if (sgpMultOverride !== null) {
sgpFactor = sgpMultOverride;
} else {
const hasUnderTotal = gLegs.some(x => x.metric === 'GAME_TOTAL' && x.dir === 'UNDER');
const hasOverTotal = gLegs.some(x => x.metric === 'GAME_TOTAL' && x.dir === 'OVER');
const playerLegs = gLegs.filter(x => x.metric !== 'GAME_TOTAL');
const overScoringCnt = playerLegs.filter(x => x.dir === 'OVER' && ['PTS', 'PR', 'PA', 'PRA', '3PM', 'PASS_YDS', 'REC_YDS', 'RUSH_REC_YDS'].includes(x.metric)).length;
const uniqPlayerCnt = new Set(playerLegs.map(x => normStr(x.player))).size;
const allDistinctPlayers = playerLegs.length > 0 && uniqPlayerCnt === playerLegs.length;
const byTm = {};
playerLegs.forEach(x => { if (x.teamAbbr) byTm[x.teamAbbr] = (byTm[x.teamAbbr] || 0) + 1; });
const teamKeys = Object.keys(byTm);
const balancedTwoTeams = teamKeys.length >= 2 && Math.min(...Object.values(byTm)) >= 2;
if (hasUnderTotal && overScoringCnt >= 3) {
// Negative correlation: diversified Player Alt Overs paired with Game Under Total reduces SGP tax dramatically on FanDuel/DK
sgpFactor = n <= 6 ? 0.97 : (n <= 10 ? 0.95 : 0.91);
if (allDistinctPlayers) sgpFactor += 0.06;
if (balancedTwoTeams) sgpFactor += 0.04;
} else {
sgpFactor = n === 2 ? 0.90 : (n === 3 ? 0.83 : (n === 4 ? 0.77 : (n === 5 ? 0.71 : (n === 6 ? 0.66 : (n <= 8 ? 0.62 : 0.58)))));
if (allDistinctPlayers && balancedTwoTeams && n >= 6) sgpFactor += 0.05;
if (hasOverTotal && overScoringCnt >= 3) sgpFactor *= 0.90;
const hasQb = gLegs.some(x => ['PASS_YDS', 'PASS_COMP', 'PASS_TD'].includes(x.metric));
const recCnt = gLegs.filter(x => ['REC_YDS', 'REC'].includes(x.metric)).length;
if (hasQb && recCnt >= 2) sgpFactor *= 0.88;
if (Math.max(0, ...Object.values(byTm)) >= 5 && !balancedTwoTeams) sgpFactor *= 0.90;
}
}
return 1.0 + Math.max(0.08, (gDec - 1.0) * sgpFactor);
}
function estimateBookSgpDecV11(legs, modeType = 'm2', sgpMultOverride = null) {
if (!Array.isArray(legs) || !legs.length) return 1.0;
const byGame = {};
legs.forEach(lg => {
const gk = lg.gameKey || lg.matchup || 'G1';
if (!byGame[gk]) byGame[gk] = [];
byGame[gk].push(lg);
});
let totalDec = 1.0;
Object.values(byGame).forEach(gLegs => {
totalDec *= estimateSingleGameSgpDecV113(gLegs, modeType, sgpMultOverride);
});
return totalDec;
}
function decToBookOddStrV11(decVal) {
const d = Number(decVal);
if (!Number.isFinite(d) || d <= 1.02) return '—';
if (d >= 2.0) return '+' + Math.round((d - 1) * 100).toLocaleString('en-US');
return '-' + Math.round(100 / (d - 1));
}
function isHardBlockedPlayerV112(r, sp) {
if (!r) return true;
if (r.status === 'OUT' || r.status === 'GTD') return true;
if (r.isReturningStar || r.missedLastGame) return true;
if (sp === 'NBA' && r.isFoulRisk) return true;
return false;
}
function hasReal13BoxV112(aiHw) {
if (!aiHw || typeof aiHw !== 'object') return false;
const textLen = String(aiHw.boxCoachAndRotation || '').trim().length + String(aiHw.boxGameScript || '').trim().length;
const hasPlan = !!(aiHw.coachPlan || aiHw.qbPlan);
return textLen >= 40 || hasPlan;
}
function findPureAltFloorLineV112(arr, effSims, metric, sp, minHitPct = 65.5, maxHitPct = 78.0, minCushPct = 12.0) {
if (!arr || !effSims) return null;
const step = (sp === 'NFL' && (metric === 'PASS_YDS' || metric === 'RUSH_YDS' || metric === 'REC_YDS' || metric === 'RUSH_REC_YDS')) ? 5 : 1;
const minLine = metric === 'PASS_YDS'
? 124.5
: (step === 5 ? 14.5 : (metric === 'PTS' ? 7.5 : (metric === 'PR' || metric === 'PRA' ? 11.5 : (metric === 'REB' ? (sp === 'NBA' ? 3.5 : 1.5) : (metric === 'AST' || metric === 'REC' ? 2.5 : 0.5)))));
let sum = 0;
for (let i = 0; i < effSims; i++) sum += (arr[i] || 0);
const mean = sum / effSims;
if (mean <= minLine + (step === 5 ? 4.0 : 0.9)) return null;
const effMinCush = (metric === 'AST' || metric === 'REB' || metric === 'REC') ? Math.min(minCushPct, 10.0) : minCushPct;
const startLine = step === 5
? (Math.floor((mean * (1 - effMinCush / 100)) / 5) * 5 - 0.5)
: (Math.floor(mean * (1 - effMinCush / 100)) + 0.5);
const hardUncondCeil = Math.min(maxHitPct, 78.0);
const sweet = (minHitPct + hardUncondCeil) / 2;
let best = null;
let bestDist = 999;
for (let ln = Math.max(minLine, startLine + step); ln >= minLine; ln = +(ln - step).toFixed(1)) {
const cushPct = mean > 0 ? ((mean - ln) / mean) * 100 : 0;
if (cushPct < effMinCush) continue;
const hp = calcUncondHitPctV109(arr, effSims, ln, 'OVER');
if (hp >= minHitPct && hp <= hardUncondCeil) {
const d = Math.abs(hp - sweet);
if (d < bestDist) {
bestDist = d;
best = { line: ln, hitPct: hp, condPct: hp, cushPct: Math.round(cushPct) };
}
}
if (hp > hardUncondCeil + 4) break;
}
return best;
}
function findHighestAltFloorLineV109(arr, underIdxList, effSims, metric, minCondPct, sp, maxUncondPct = 100) {
if (!arr || !underIdxList || !underIdxList.length) return null;
const step = (sp === 'NFL' && (metric === 'PASS_YDS' || metric === 'RUSH_YDS' || metric === 'REC_YDS' || metric === 'RUSH_REC_YDS')) ? 5 : 1;
const minLine = metric === 'PASS_YDS'
? 124.5
: (step === 5 ? 14.5 : (metric === 'PTS' ? 6.5 : (metric === 'PR' || metric === 'PRA' ? 10.5 : (metric === 'REB' ? (sp === 'NBA' ? 2.5 : 1.5) : (metric === 'AST' || metric === 'REC' ? 2.5 : 0.5)))));
let uSum = 0;
for (let i = 0; i < underIdxList.length; i++) uSum += (arr[underIdxList[i]] || 0);
const uMean = uSum / underIdxList.length;
if (uMean <= minLine + (step === 5 ? 2.0 : 0.6)) return null;
const startLine = step === 5
? (Math.ceil(uMean / 5) * 5 - 0.5)
: (Math.ceil(uMean) - 0.5);
const hardUncondCeil = Math.min(maxUncondPct, 78.5); // v11.1 Hard No-Heavy-Juice Guard (cấm chân sâu hơn -400!)
let best = null;
for (let ln = startLine; ln >= minLine; ln = +(ln - step).toFixed(1)) {
const condPct = calcConditionalHitPctV109(arr, underIdxList, ln, 'OVER');
if (condPct >= minCondPct) {
const uncondPct = calcUncondHitPctV109(arr, effSims, ln, 'OVER');
if (uncondPct <= hardUncondCeil) {
best = { line: ln, condPct, hitPct: uncondPct };
}
break;
}
}
return best;
}
function findValueLineV109(arr, effSims, metric, sp, targetMinPct = 56, targetMaxPct = 70, allowNearMean = false) {
if (!arr || !effSims) return null;
let sum = 0;
for (let i = 0; i < effSims; i++) sum += (arr[i] || 0);
const mean = sum / effSims;
const step = (sp === 'NFL' && (metric === 'PASS_YDS' || metric === 'RUSH_YDS' || metric === 'REC_YDS' || metric === 'RUSH_REC_YDS')) ? 5 : 1;
const minLine = metric === 'PASS_YDS' ? 149.5 : (step === 5 ? 19.5 : (metric === 'PTS' ? 7.5 : (metric === 'REB' ? 3.5 : (metric === '3PM' ? 1.5 : (metric === 'AST' || metric === 'REC' ? 2.5 : 0.5)))));
const maxAllowedLine = allowNearMean
? (mean - (step === 5 ? Math.max(1.5, mean * 0.03) : Math.max(0.25, mean * 0.03)))
: (mean - (step === 5 ? Math.max(3.0, mean * 0.05) : Math.max(0.45, mean * 0.05)));
if (maxAllowedLine < minLine) return null;
const minHitHard = allowNearMean ? Math.max(48.0, targetMinPct) : Math.max(54.0, targetMinPct);
const maxHitHard = allowNearMean ? Math.min(62.0, targetMaxPct) : Math.min(76.0, targetMaxPct);
const midTarget = (minHitHard + maxHitHard) / 2;
const baseMult = allowNearMean ? 0.94 : (midTarget <= 58 ? 0.91 : 0.86);
const baseTarget = Math.min(mean * baseMult, maxAllowedLine);
const startLn = step === 5
? Math.max(minLine, Math.floor((baseTarget + 2.5) / 5) * 5 - 0.5)
: Math.max(minLine, Math.floor(baseTarget) + 0.5);
let chosen = null;
let bestDist = 999;
for (let d = -4; d <= 4; d++) {
const ln = +(startLn + d * step).toFixed(1);
if (ln < minLine || ln > maxAllowedLine + 0.001) continue;
const cushPct = mean > 0 ? ((mean - ln) / mean) * 100 : 0;
if (!allowNearMean && cushPct < 5.0) continue;
if (allowNearMean && cushPct < 2.5) continue;
const hp = calcUncondHitPctV109(arr, effSims, ln, 'OVER');
if (hp >= minHitHard && hp <= maxHitHard) {
const dist = Math.abs(hp - midTarget);
if (dist < bestDist) {
bestDist = dist;
chosen = { line: ln, hitPct: hp };
}
}
}
if (!chosen) {
const fbHi = allowNearMean ? Math.min(64.0, maxHitHard + 4) : Math.min(77.5, maxHitHard + 4);
const fbLo = allowNearMean ? Math.max(48.0, minHitHard - 2) : Math.max(54.0, minHitHard - 2);
for (let d = -4; d <= 4; d++) {
const ln = +(startLn + d * step).toFixed(1);
if (ln < minLine || ln > maxAllowedLine + 0.001) continue;
const cushPct = mean > 0 ? ((mean - ln) / mean) * 100 : 0;
if (!allowNearMean && cushPct < 5.0) continue;
if (allowNearMean && cushPct < 2.5) continue;
const hp = calcUncondHitPctV109(arr, effSims, ln, 'OVER');
if (hp >= fbLo && hp <= fbHi) {
const dist = Math.abs(hp - midTarget);
if (dist < bestDist) {
bestDist = dist;
chosen = { line: ln, hitPct: hp };
}
}
}
}
return chosen;
}
function isComplementaryPairV11(m1, m2) {
if (m1 === m2) return false;
const pair = [m1, m2].sort().join('+');
return pair === 'PTS+REB' || pair === 'AST+PTS' || pair === 'AST+PR' || pair === 'AST+REB';
}
function buildMode1UnderAltFloorV109(mc, sp, gObj, playerDist, effSims, floorCount = 5, rerollOffset = 0) {
if (!mc || !gObj || !playerDist || !playerDist._gameTotal || (sp !== 'NBA' && sp !== 'NFL')) return null;
const targetLegs = floorCount + 1;
const matchup = `${gObj.awayAbbr} @ ${gObj.homeAbbr}`;
const gk = `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`;
const minCond = sp === 'NBA'
? (floorCount >= 9 ? 68.0 : (floorCount >= 7 ? 66.5 : 65.0))
: (floorCount >= 9 ? 67.0 : (floorCount >= 7 ? 65.5 : 64.0));
const maxUncond = sp === 'NBA'
? (floorCount >= 9 ? 78.0 : (floorCount >= 7 ? 77.5 : 76.5))
: (floorCount >= 9 ? 78.0 : (floorCount >= 7 ? 77.0 : 76.0));
const sweetSpot = sp === 'NBA'
? (floorCount >= 9 ? 74.0 : (floorCount >= 7 ? 72.5 : 71.0))
: 71.5;
const cands = [];
const fallbackCands = [];
const hasT30mTeam = (mc.gtdPlayers && mc.gtdPlayers.length > 0);
const outCountTotal = ['away', 'home'].reduce((s, sd) => s + (simState.rosters[sd] || []).filter(p => p && p.status === 'OUT').length, 0);
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
const rows = (mc.boxForecast && mc.boxForecast[sd]) || [];
rows.forEach(r => {
if (isHardBlockedPlayerV112(r, sp)) return;
const projMinM1 = (r.stats && r.stats.min && r.stats.min.mean) || 0;
if (sp === 'NBA' && projMinM1 < 21.0) return;
const isFallbackMin = (sp === 'NBA' && projMinM1 < 24.5);
const isWorkhorse = sp === 'NBA' && r.starter && projMinM1 >= 31.0;
const pMap = playerDist[sd] && playerDist[sd][r.name];
if (!pMap) return;
let markets = [];
if (sp === 'NBA') {
const isComboGuardM1 = !!(r.isScoreFirstCombo || (/^(PG|SG|G)$/i.test(String(r.pos || '')) && (r.baseAst || 0) < 5.5 && ((r.baseAst || 0) / Math.max(4, r.baseFga || 10)) < 0.35));
markets = isComboGuardM1 ? ['PTS', 'PR', 'PRA', 'REB'] : ['PTS', 'PR', 'AST', 'PRA', 'REB'];
} else {
const pos = normNflPos(r.pos);
if (pos === 'QB') markets = ['PASS_YDS', 'PASS_COMP'];
else if (pos === 'RB') markets = ['RUSH_REC_YDS', 'RUSH_YDS', 'REC'];
else if (pos === 'WR' || pos === 'TE') markets = ['REC_YDS', 'REC'];
else return;
}
const playerLegs = [];
markets.forEach(mKey => {
const stKey = metricToBoxStatKey(mKey);
const arr = stKey && pMap[stKey];
const stSum = r.stats && r.stats[stKey];
if (!arr || !stSum) return;
if (sp === 'NBA' && mKey === 'REB' && (stSum.mean < 4.8 || projMinM1 < 25.5)) return;
if (sp === 'NBA' && mKey === 'AST' && stSum.mean < 4.0) return;
if (sp === 'NBA' && mKey === 'PTS' && stSum.mean < 10.0) return;
if (stSum.mean < 2.5) return;
const found = findPureAltFloorLineV112(arr, effSims, mKey, sp, minCond, maxUncond, 12.0);
if (!found) return;
const cushPct = found.cushPct;
const sweetSpotBonus = sp === 'NBA' ? Math.max(0, 6.0 - Math.abs(found.hitPct - sweetSpot) * 0.65) : 0;
let score = found.hitPct * 1.45 + Math.min(26, cushPct) * 0.45 + sweetSpotBonus + (r.starter ? 6 : 0) + (isWorkhorse ? 4 : 0) + (r.isPriceLag ? 3.5 : 0);
if (sp === 'NBA') {
if (mKey === 'PR' || mKey === 'PRA') score += 3.2;
else if (mKey === 'PTS') score += 2.6;
else if (mKey === 'AST') score += 2.8;
else if (mKey === 'REB') score += 1.2;
} else {
if (mKey === 'PASS_YDS' || mKey === 'REC_YDS' || mKey === 'RUSH_REC_YDS') score += 3.2;
else score += 2.0;
}
const notes = [];
if (r.isPriceLag) notes.push('📈 Trễ Giá');
if (r.isT30m && hasT30mTeam) notes.push('⏳ T-30m');
notes.push(`🛡️ Đệm +${cushPct}%`);
playerLegs.push({
player: r.name,
side: sd,
teamAbbr,
gameKey: gk,
matchup,
metric: mKey,
dir: 'OVER',
line: found.line,
mean: stSum.mean,
p20: stSum.p20,
p80: stSum.p80,
hitPct: found.hitPct,
condHitPct: found.condPct,
cushPct,
fairOdd: probToFairOddStr(clamp(found.hitPct / 100, 0.02, 0.98)),
isFoulRisk: !!r.isFoulRisk,
isWorkhorse,
isBig: /^(C|PF)$/i.test(String(r.pos || '')) || String(r.posBucket || '').toUpperCase() === 'BIG',
isPriceLag: !!r.isPriceLag,
isT30m: !!r.isT30m,
noteTag: notes.join(' · '),
score
});
});
if (playerLegs.length) {
playerLegs.sort((a, b) => b.score - a.score);
const keepLegs = sp === 'NBA' ? playerLegs.slice(0, 3) : playerLegs.slice(0, 1);
keepLegs.forEach(leg => {
if (isFallbackMin) fallbackCands.push(leg);
else cands.push(leg);
});
}
});
});
cands.sort((a, b) => b.score - a.score);
if (cands.length < targetLegs && fallbackCands.length) {
fallbackCands.sort((a, b) => b.score - a.score);
cands.push(...fallbackCands);
}
if (!cands.length) return null;
const shift = rerollOffset > 0 && cands.length > targetLegs ? (rerollOffset % Math.max(1, cands.length - targetLegs + 1)) : 0;
const rotated = shift > 0 ? [...cands.slice(shift), ...cands.slice(0, shift)] : cands;
const picked = [];
const playerMetricsMap = {}; // playerName -> [metric1, ...]
let pairedWorkhorseCnt = 0;
let awayCnt = 0, homeCnt = 0;
const maxPerSide = Math.ceil(targetLegs / 2) + 1;
const rebBySide = { away: 0, home: 0 };
const astBySide = { away: 0, home: 0 };
let totalBigRebPicked = 0;
let totalRebPicked = 0;
const maxRebPerGame = 2;
const maxBigRebPerGame = 1;
const maxAstPerSide = 2;
const allowWorkhorsePair = sp === 'NBA' && targetLegs >= 8;
const canPickCandV11 = (c, allowSecondStat = false) => {
const existingMetrics = playerMetricsMap[c.player] || [];
if (existingMetrics.length >= 2) return false;
if (existingMetrics.length === 1) {
if (!allowSecondStat || !allowWorkhorsePair || !c.isWorkhorse || pairedWorkhorseCnt >= 2) return false;
if (!isComplementaryPairV11(existingMetrics[0], c.metric)) return false;
}
if (sp === 'NBA') {
if (c.metric === 'REB') {
if (totalRebPicked >= maxRebPerGame || rebBySide[c.side] >= 1) return false;
if (c.isBig && totalBigRebPicked >= maxBigRebPerGame) return false;
}
if (c.metric === 'AST' && astBySide[c.side] >= maxAstPerSide) return false;
}
return true;
};
const recordPick = (c) => {
const prevLen = (playerMetricsMap[c.player] || []).length;
if (!playerMetricsMap[c.player]) playerMetricsMap[c.player] = [];
playerMetricsMap[c.player].push(c.metric);
if (prevLen === 1) pairedWorkhorseCnt++;
picked.push(c);
if (c.side === 'away') awayCnt++; else homeCnt++;
if (sp === 'NBA') {
if (c.metric === 'REB') {
rebBySide[c.side]++;
totalRebPicked++;
if (c.isBig) totalBigRebPicked++;
}
if (c.metric === 'AST') astBySide[c.side]++;
}
};
for (const c of rotated) {
if (picked.length >= targetLegs) break;
if (!canPickCandV11(c, false)) continue;
if (c.side === 'away' && awayCnt >= maxPerSide && homeCnt < targetLegs - awayCnt) continue;
if (c.side === 'home' && homeCnt >= maxPerSide && awayCnt < targetLegs - homeCnt) continue;
recordPick(c);
}
if (picked.length < targetLegs && allowWorkhorsePair) {
for (const c of rotated) {
if (picked.length >= targetLegs) break;
if (!canPickCandV11(c, true)) continue;
recordPick(c);
}
}
if (picked.length < targetLegs) {
for (const c of rotated) {
if (picked.length >= targetLegs) break;
if (!canPickCandV11(c, false)) continue;
recordPick(c);
}
}
if (picked.length < 3) return null;
const legs = [...picked];
const corr = calcCorrelatedJointForLegs(legs, playerDist, effSims);
const estBookDec = estimateBookSgpDecV11(legs, 'm1');
const estBookOddsStr = decToBookOddStrV11(estBookDec);
const gamblyLines = legs.map(formatGamblyLegLineV109);
const avgHitM1 = picked.reduce((s, x) => s + (x.hitPct || 0), 0) / Math.max(1, picked.length);
const avgCushM1 = picked.reduce((s, x) => s + (x.cushPct || 0), 0) / Math.max(1, picked.length);
const chaosPen = outCountTotal >= 8 ? 8.0 : (outCountTotal >= 6 ? 4.0 : 0);
const cleanScore = +(
avgHitM1 * 0.85
+ Math.min(25, avgCushM1) * 0.70
+ corr.corrDelta * 1.4
+ Math.min(10, picked.length) * 1.6
- (mc.blowoutPct || 18) * 0.45
- (mc.gtdPlayers ? mc.gtdPlayers.length * 7.5 : 0)
- chaosPen
).toFixed(1);
return {
mode: 'under_floor',
sport: sp,
gameKey: gk,
matchup,
has13Box: !!mc.has13Box,
floorTarget: floorCount,
legCount: legs.length,
gameCount: 1,
underLine: null,
avgTotal: mc.avgTotal,
underHitPct: null,
minCondReq: minCond,
maxUncondCap: maxUncond,
blowoutPct: mc.blowoutPct || 0,
gtdCount: (mc.gtdPlayers || []).length,
cleanScore,
jointHitPct: corr.jointHitPct,
indepHitPct: corr.indepHitPct,
corrDelta: corr.corrDelta,
combPctStr: corr.jointHitPct >= 1 ? corr.jointHitPct.toFixed(1) : corr.jointHitPct.toFixed(2),
fairOddsStr: corr.fairOddsStr,
estBookDec,
estBookOddsStr,
legs,
      gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${gamblyLines.join('\n')}`
};
}
function buildMode2SyncSatV109(mc, sp, gObj, playerDist, effSims, excludeStars = true, rerollOffset = 0, targetLegCount = 6) {
if (!mc || !gObj || !playerDist || (sp !== 'NBA' && sp !== 'NFL')) return null;
const matchup = `${gObj.awayAbbr} @ ${gObj.homeAbbr}`;
const gk = `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`;
const hasT30mTeam = (mc.gtdPlayers && mc.gtdPlayers.length > 0);
const makeLeg = (r, sd, teamAbbr, mKey, roleLabel, lineObj, isArrow = false) => {
const stKey = metricToBoxStatKey(mKey);
const stSum = r.stats && r.stats[stKey];
const notes = [roleLabel];
if (r.isPriceLag) notes.push('📈 Trễ Giá');
if (r.isFoulRisk) notes.push('⚠️ Foul Risk');
if (r.isT30m && hasT30mTeam) notes.push('⏳ T-30m');
return {
player: r.name,
side: sd,
teamAbbr,
gameKey: gk,
matchup,
metric: mKey,
dir: 'OVER',
line: lineObj.line,
mean: stSum.mean,
p20: stSum.p20,
p80: stSum.p80,
hitPct: lineObj.hitPct,
fairOdd: probToFairOddStr(clamp(lineObj.hitPct / 100, 0.02, 0.98)),
isPriceLag: !!r.isPriceLag,
isFoulRisk: !!r.isFoulRisk,
isArrow: !!isArrow,
isStar: sp === 'NBA' ? isNbaStarProfileV109(r) : isNflStarProfileV109(r),
noteTag: notes.join(' · ')
};
};
const chosenLegs = [];
const playerMetrics = {}; // playerName -> [metric]
const ptsBySide = { away: 0, home: 0 };
const rebBySide = { away: 0, home: 0 };
const canUsePlayer = (name, metric, allowPair = false) => {
const arr = playerMetrics[name] || [];
if (arr.length === 0) return true;
if (!allowPair || arr.length >= 2) return false;
return isComplementaryPairV11(arr[0], metric);
};
const commitLeg = (legObj) => {
if (!playerMetrics[legObj.player]) playerMetrics[legObj.player] = [];
playerMetrics[legObj.player].push(legObj.metric);
if (legObj.metric === 'PTS') ptsBySide[legObj.side] = (ptsBySide[legObj.side] || 0) + 1;
if (legObj.metric === 'REB') rebBySide[legObj.side] = (rebBySide[legObj.side] || 0) + 1;
chosenLegs.push(legObj);
};
if (sp === 'NBA') {
const pmPool = [];
const satPool = [];
const rebPool = [];
const arrowPool = []; // v11.0 Ceiling Arrows (44%–53%, Fair -112 to +127, exact +3134 winning ticket blueprint!)
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
((mc.boxForecast && mc.boxForecast[sd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, sp)) return;
const minM = (r.stats && r.stats.min && r.stats.min.mean) || 0;
if (minM < 21.0) return;
const pMap = playerDist[sd] && playerDist[sd][r.name];
if (!pMap) return;
const star = isNbaStarProfileV109(r);
if (excludeStars && star) return;
const astM = (r.stats.ast && r.stats.ast.mean) || 0;
const isComboGuardM2 = !!(r.isScoreFirstCombo || (/^(PG|SG|G)$/i.test(String(r.pos || '')) && (r.baseAst || 0) < 5.5 && ((r.baseAst || 0) / Math.max(4, r.baseFga || 10)) < 0.35));
if (astM >= 4.2 && (!isComboGuardM2 || astM >= 5.8)) {
const lObj = findValueLineV109(pMap.ast, effSims, 'AST', sp, 55, 70, false)
|| findValueLineV109(pMap.ast, effSims, 'AST', sp, 54, 73, false);
if (lObj) {
const sc = astM * 4.6 + (r.isPriceLag ? 12 : 0) + (!star ? 10 : 2) + (62 - Math.abs(lObj.hitPct - 62)) * 0.25;
pmPool.push({ r, sd, teamAbbr, lObj, sc, star, minM });
}
}
const ptsM = (r.stats.pts && r.stats.pts.mean) || 0;
if (ptsM >= 9.5) {
const lObj = findValueLineV109(pMap.pts, effSims, 'PTS', sp, 58, 73, false);
if (lObj) {
const sc = (r.isPriceLag ? 16 : 0) + (!star ? 9 : -4) + ptsM * 0.55 + (r.starter ? 5 : 1) + (64 - Math.abs(lObj.hitPct - 64)) * 0.2;
satPool.push({ r, sd, teamAbbr, lObj, sc, star, minM });
}
}
const rebM = (r.stats.reb && r.stats.reb.mean) || 0;
if (minM >= 26.0 && rebM >= 6.5) {
const lObj = findValueLineV109(pMap.reb, effSims, 'REB', sp, 58, 73, false);
if (lObj) {
const sc = rebM * 2.5 + (r.isPriceLag ? 10 : 0) + (r.starter ? 6 : 0) + (minM >= 30 ? 4 : 0) + (64 - Math.abs(lObj.hitPct - 64)) * 0.2;
rebPool.push({ r, sd, teamAbbr, lObj, sc, star, minM });
}
}
if (minM >= 28.0 && r.starter) {
if (ptsM >= 14.0) {
const lArrP = findValueLineV109(pMap.pts, effSims, 'PTS', sp, 50, 58, true);
if (lArrP) {
const sc = ptsM * 0.9 + (r.isPriceLag ? 14 : 0) + ((r.tags || []).some(tg => /Mismatch|Role|Coach/i.test(String(tg))) ? 10 : 0) + (54.0 - Math.abs(lArrP.hitPct - 54.0)) * 1.1;
arrowPool.push({ r, sd, teamAbbr, metric: 'PTS', lObj: lArrP, sc, star, minM });
}
}
if (rebM >= 6.2) {
const lArrR = findValueLineV109(pMap.reb, effSims, 'REB', sp, 50, 58, true);
if (lArrR) {
const sc = rebM * 2.3 + (r.isPriceLag ? 12 : 0) + ((r.tags || []).some(tg => /Mismatch|Board/i.test(String(tg))) ? 9 : 0) + (54.0 - Math.abs(lArrR.hitPct - 54.0)) * 1.1;
arrowPool.push({ r, sd, teamAbbr, metric: 'REB', lObj: lArrR, sc, star, minM });
}
}
const tpmM = (r.stats.tpm && r.stats.tpm.mean) || 0;
if (tpmM >= 2.2 && (r.baseTpa || r.tpa || 0) >= 5.5) {
const lArr3 = findValueLineV109(pMap.tpm, effSims, '3PM', sp, 48, 58, true);
if (lArr3 && lArr3.line >= 2.5) {
const sc = tpmM * 6.5 + (r.isPriceLag ? 10 : 0) + (53.0 - Math.abs(lArr3.hitPct - 53.0)) * 1.1;
arrowPool.push({ r, sd, teamAbbr, metric: '3PM', lObj: lArr3, sc, star, minM });
}
}
}
});
});
pmPool.sort((a, b) => b.sc - a.sc);
satPool.sort((a, b) => b.sc - a.sc);
rebPool.sort((a, b) => b.sc - a.sc);
arrowPool.sort((a, b) => b.sc - a.sc);
const rot = (arr, k) => (k > 0 && arr.length > 2) ? [...arr.slice(k % arr.length), ...arr.slice(0, k % arr.length)] : arr;
const pms = rot(pmPool, rerollOffset);
const sats = rot(satPool, rerollOffset);
const rebs = rot(rebPool, rerollOffset);
const arrows = rot(arrowPool, rerollOffset);
const isCluster4 = targetLegCount <= 4;
const maxPm = isCluster4 ? 1 : 2;
const pmStrict = excludeStars ? pms.filter(x => !x.star) : pms;
const pmUse = pmStrict.length ? pmStrict : pms;
const pmSides = new Set();
for (const x of pmUse) {
if (chosenLegs.length >= maxPm) break;
if (!canUsePlayer(x.r.name, 'AST', false) || pmSides.has(x.sd)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, 'AST', '🎯 Nhạc trưởng', x.lObj, false));
pmSides.add(x.sd);
}
const targetArrows = isCluster4 ? 1 : 2;
let arrowsPicked = 0;
const arrowOrdered = [...arrows].sort((a, b) => {
const aOpp = (!pmSides.has(a.sd) && pmSides.size === 1) ? 4 : 0;
const bOpp = (!pmSides.has(b.sd) && pmSides.size === 1) ? 4 : 0;
return (b.sc + bOpp) - (a.sc + aOpp);
});
for (const x of arrowOrdered) {
if (arrowsPicked >= targetArrows || chosenLegs.length >= targetLegCount) break;
if (x.metric === 'PTS' && (ptsBySide[x.sd] || 0) >= 2) continue;
if (x.metric === 'REB' && (rebBySide[x.sd] || 0) >= 1) continue;
if (!canUsePlayer(x.r.name, x.metric, false)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, x.metric, '🏹 Mũi Tên Trần', x.lObj, true));
arrowsPicked++;
}
if (chosenLegs.length < targetLegCount) {
for (const x of rebs) {
if ((rebBySide[x.sd] || 0) >= 1) continue;
if (!canUsePlayer(x.r.name, 'REB', false)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, 'REB', '🧱 Trụ Board', x.lObj, false));
break;
}
}
const satRanked = [...sats].sort((a, b) => (b.sc + (pmSides.has(b.sd) ? 6 : 0)) - (a.sc + (pmSides.has(a.sd) ? 6 : 0)));
for (const x of satRanked) {
if (chosenLegs.length >= targetLegCount) break;
if ((ptsBySide[x.sd] || 0) >= 2) continue;
if (!canUsePlayer(x.r.name, 'PTS', false)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, 'PTS', '🛰️ Vệ tinh', x.lObj, false));
}
if (chosenLegs.length < targetLegCount) {
for (const x of satRanked) {
if (chosenLegs.length >= targetLegCount) break;
if ((ptsBySide[x.sd] || 0) >= 2 || x.minM < 31.0) continue;
if (!canUsePlayer(x.r.name, 'PTS', true)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, 'PTS', '🔗 Trục Kép', x.lObj, false));
}
}
if (chosenLegs.length < targetLegCount) {
for (const x of rebs) {
if (chosenLegs.length >= targetLegCount) break;
if (!canUsePlayer(x.r.name, 'REB', true)) continue;
commitLeg(makeLeg(x.r, x.sd, x.teamAbbr, 'REB', '🧱 Trụ Board', x.lObj, false));
}
}
} else {
const qbs = [];
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
((mc.boxForecast && mc.boxForecast[sd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, sp) || normNflPos(r.pos) !== 'QB') return;
const pMap = playerDist[sd] && playerDist[sd][r.name];
const passM = (r.stats && r.stats.passYds && r.stats.passYds.mean) || 0;
if (!pMap || passM < 165) return;
const lObj = findValueLineV109(pMap.passYds, effSims, 'PASS_YDS', sp, 55, 68, false);
if (lObj) qbs.push({ r, sd, teamAbbr, lObj, sc: passM + (r.isPriceLag ? 28 : 0) });
});
});
qbs.sort((a, b) => b.sc - a.sc);
if (qbs.length) {
const qbPick = qbs[rerollOffset % qbs.length];
const mainSd = qbPick.sd;
const oppSd = mainSd === 'away' ? 'home' : 'away';
const mainAbbr = mainSd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
const oppAbbr = oppSd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
commitLeg(makeLeg(qbPick.r, mainSd, mainAbbr, 'PASS_YDS', '🎯 QB Trục', qbPick.lObj, false));
const sameRecs = [];
((mc.boxForecast && mc.boxForecast[mainSd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, sp) || !canUsePlayer(r.name, 'REC_YDS', false)) return;
const pos = normNflPos(r.pos);
if (pos !== 'WR' && pos !== 'TE') return;
const pMap = playerDist[mainSd] && playerDist[mainSd][r.name];
const recM = (r.stats && r.stats.recYds && r.stats.recYds.mean) || 0;
if (!pMap || recM < 26) return;
const star = isNflStarProfileV109(r);
const lObj = findValueLineV109(pMap.recYds, effSims, 'REC_YDS', sp, 46, 56, true);
if (lObj) {
const sc = recM + (r.isPriceLag ? 18 : 0) + (excludeStars && star ? -20 : 6);
sameRecs.push({ r, lObj, sc });
}
});
sameRecs.sort((a, b) => b.sc - a.sc);
for (const x of sameRecs.slice(0, targetLegCount <= 4 ? 1 : 2)) {
commitLeg(makeLeg(x.r, mainSd, mainAbbr, 'REC_YDS', '🏹 Mũi Tên Bắt Bóng', x.lObj, true));
}
const rbCands = [];
[mainSd, oppSd].forEach(sd => {
const ab = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
((mc.boxForecast && mc.boxForecast[sd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, sp) || !canUsePlayer(r.name, 'RUSH_YDS', false) || normNflPos(r.pos) !== 'RB') return;
const pMap = playerDist[sd] && playerDist[sd][r.name];
const rushM = (r.stats && r.stats.rushYds && r.stats.rushYds.mean) || 0;
if (!pMap || rushM < 38) return;
const lObj = findValueLineV109(pMap.rushYds, effSims, 'RUSH_YDS', sp, 56, 68, false);
if (lObj) rbCands.push({ r, sd, ab, lObj, sc: rushM + (r.nflHabit === 'BELLCOW_RB' ? 18 : 0) + (sd === mainSd ? 8 : 0) + (r.isPriceLag ? 10 : 0) });
});
});
rbCands.sort((a, b) => b.sc - a.sc);
if (rbCands.length && chosenLegs.length < targetLegCount) {
const rb1 = rbCands[0];
commitLeg(makeLeg(rb1.r, rb1.sd, rb1.ab, 'RUSH_YDS', '🐂 RB1 Bellcow', rb1.lObj, false));
}
const oppRecs = [];
((mc.boxForecast && mc.boxForecast[oppSd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, sp) || !canUsePlayer(r.name, 'REC_YDS', false)) return;
const pos = normNflPos(r.pos);
if (pos !== 'WR' && pos !== 'TE') return;
const pMap = playerDist[oppSd] && playerDist[oppSd][r.name];
const recM = (r.stats && r.stats.recYds && r.stats.recYds.mean) || 0;
if (!pMap || recM < 28) return;
const star = isNflStarProfileV109(r);
const lObj = findValueLineV109(pMap.recYds, effSims, 'REC_YDS', sp, 54, 66, false);
if (lObj) oppRecs.push({ r, lObj, sc: recM + (r.isPriceLag ? 16 : 0) + (excludeStars && star ? -18 : 5) });
});
oppRecs.sort((a, b) => b.sc - a.sc);
for (const x of oppRecs) {
if (chosenLegs.length >= targetLegCount) break;
commitLeg(makeLeg(x.r, oppSd, oppAbbr, 'REC_YDS', '🔁 Đối ứng', x.lObj, false));
}
if (chosenLegs.length < targetLegCount && sameRecs[1] && canUsePlayer(sameRecs[1].r.name, 'REC_YDS', false)) {
commitLeg(makeLeg(sameRecs[1].r, mainSd, mainAbbr, 'REC_YDS', '🛰️ Vệ tinh 2', sameRecs[1].lObj, false));
}
}
}
if (chosenLegs.length < 3) return null;
const corr = calcCorrelatedJointForLegs(chosenLegs, playerDist, effSims);
const estBookDec = estimateBookSgpDecV11(chosenLegs, 'm2');
const estBookOddsStr = decToBookOddStrV11(estBookDec);
const gamblyLines = chosenLegs.map(formatGamblyLegLineV109);
const priceLagCount = chosenLegs.filter(x => x.isPriceLag).length;
const hasAstLeg = chosenLegs.some(x => x.metric === 'AST' || x.metric === 'PASS_YDS');
const hasRoadB2B = !!gObj.awayB2B;
const hasHomeB2B = !!gObj.homeB2B;
const b2bPen = (hasRoadB2B ? 10.5 : 0) + (hasHomeB2B ? 5.5 : 0);
const gtdArr = Array.isArray(mc.gtdPlayers) ? mc.gtdPlayers : [];
const starterGtdCount = gtdArr.filter(x => x && (x.starter || (x.basePts || 0) >= 14.0)).length;
const benchGtdCount = Math.max(0, gtdArr.length - starterGtdCount);
const gtdPen = starterGtdCount * 14.0 + benchGtdCount * 5.0;
const boVal = Number(mc.blowoutPct) || 18;
const parseWinRateV11 = (recStr) => {
const m = String(recStr || '').match(/(\d+)\s*-\s*(\d+)/);
if (!m) return null;
const w = parseInt(m[1], 10), l = parseInt(m[2], 10);
return (w + l >= 6) ? (w / (w + l)) : null;
};
const awayWr = parseWinRateV11(gObj.awayRecord || gObj.awayRec);
const homeWr = parseWinRateV11(gObj.homeRecord || gObj.homeRec);
const hasTankTeam = sp === 'NBA' && ((awayWr !== null && awayWr < 0.32) || (homeWr !== null && homeWr < 0.32));
const winGap = Math.abs((Number(mc.awayWinPct) || 50) - (Number(mc.homeWinPct) || 50));
const spreadAbs = Math.abs((Number(mc.avgAway) || 0) - (Number(mc.avgHome) || 0));
const tankBlowoutPen = sp === 'NBA'
? ((hasTankTeam ? 13.0 : 0) + (winGap >= 34 ? (winGap - 30) * 0.50 : 0) + (spreadAbs >= 8.0 ? (spreadAbs - 7.0) * 1.8 : 0))
: 0;
const blowoutPen = boVal * 0.32 + (boVal > 24 ? (boVal - 24) * 0.90 : 0) + tankBlowoutPen;
const simTotVal = Number(mc.avgTotal) || 0;
const slowPacePen = (sp === 'NBA' && simTotVal > 0 && simTotVal < 219) ? ((219 - simTotVal) * 0.85) : 0;
const fastPaceBonus = (sp === 'NBA' && simTotVal >= 225) ? Math.min(9.0, (simTotVal - 223) * 0.65) : 0;
const syncScore = +(corr.corrDelta * 4.0 + (hasAstLeg ? 8.0 : -6.0) + corr.jointHitPct * 0.45 + priceLagCount * 4.0 - blowoutPen - b2bPen - gtdPen - slowPacePen + fastPaceBonus).toFixed(1);
return {
mode: 'sync_sat',
sport: sp,
gameKey: gk,
matchup,
has13Box: !!mc.has13Box,
excludeStars: !!excludeStars,
legCount: chosenLegs.length,
gameCount: 1,
priceLagCount,
gtdCount: gtdArr.length,
starterGtdCount,
hasTankTeam,
blowoutPct: mc.blowoutPct || 0,
syncScore,
jointHitPct: corr.jointHitPct,
indepHitPct: corr.indepHitPct,
corrDelta: corr.corrDelta,
combPctStr: corr.jointHitPct >= 1 ? corr.jointHitPct.toFixed(1) : corr.jointHitPct.toFixed(2),
fairOddsStr: corr.fairOddsStr,
estBookDec,
estBookOddsStr,
legs: chosenLegs,
      gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${gamblyLines.join('\n')}`
};
}
function buildSingleNhlV11Bundle(mc, gObj, playerDist, effSims) {
if (!mc || !gObj || !playerDist) return null;
const matchup = `${gObj.awayAbbr} @ ${gObj.homeAbbr}`;
const gk = `NHL:${gObj.awayAbbr}@${gObj.homeAbbr}`;
const t = simState.tuners || {};
const awaySv = (t.awayGoalie && t.awayGoalie.svPct) || (t.awayGoalieInjury ? 0.892 : 0.903);
const homeSv = (t.homeGoalie && t.homeGoalie.svPct) || (t.homeGoalieInjury ? 0.892 : 0.903);
const boPct = Number(mc.blowoutPct) || 20;
const sogCands = [];
const syncCandsBySide = { away: [], home: [] };
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
const oppSv = sd === 'away' ? homeSv : awaySv;
const oppInjG = sd === 'away' ? !!t.homeGoalieInjury : !!t.awayGoalieInjury;
const goalieBonus = (oppSv < 0.900 ? (0.903 - oppSv) * 380 : 0) + (oppInjG ? 7 : 0);
((mc.boxForecast && mc.boxForecast[sd]) || []).forEach(r => {
if (isHardBlockedPlayerV112(r, 'NHL') || isNhlGoalieObj(r, 'NHL')) return;
const toi = (r.stats && r.stats.min && r.stats.min.mean) || 0;
const isD = String(r.pos || '').toUpperCase() === 'D';
const isTopRole = !!(r.pp1 || r.line === 'L1' || r.line === 'L2' || (isD && r.line === 'D1'));
const pMap = playerDist[sd] && playerDist[sd][r.name];
if (!pMap || toi < 16.0 || !isTopRole) return;
const sogM = (r.stats.sog && r.stats.sog.mean) || 0;
if (sogM >= 2.1 && pMap.sog && (!isD || r.pp1 || sogM >= 2.4)) {
const hit15 = calcUncondHitPctV109(pMap.sog, effSims, 1.5, 'OVER');
if (hit15 >= 55.0 && hit15 <= 74.0) {
const sc = (24 - Math.abs(hit15 - 64.5) * 0.9) + (r.pp1 ? 6 : 0) + (r.line === 'L1' ? 5 : 2) + (toi >= 18.5 ? 4 : 0) - (boPct > 30 ? 8 : 0);
sogCands.push({
player: r.name, side: sd, teamAbbr, gameKey: gk, matchup,
metric: 'SOG', dir: 'OVER', line: 1.5,
mean: sogM, p20: r.stats.sog.p20, p80: r.stats.sog.p80,
hitPct: hit15, fairOdd: probToFairOddStr(clamp(hit15 / 100, 0.05, 0.95)),
noteTag: `${r.line || ''}${r.pp1 ? '·PP1' : ''} · ${toi}p TOI`,
score: sc
});
}
}
const ptsM = (r.stats.pts && r.stats.pts.mean) || 0;
const gM = (r.stats.goals && r.stats.goals.mean) || 0;
if (pMap.pts && ptsM >= 0.65 && (r.pp1 || r.line === 'L1')) {
const hitP = calcUncondHitPctV109(pMap.pts, effSims, 0.5, 'OVER');
if (hitP >= 48.0 && hitP <= 74.0) {
syncCandsBySide[sd].push({
kind: 'pts', player: r.name, side: sd, teamAbbr, gameKey: gk, matchup,
metric: 'PTS', dir: 'OVER', line: 0.5,
mean: ptsM, p20: r.stats.pts.p20, p80: r.stats.pts.p80,
hitPct: hitP, fairOdd: probToFairOddStr(clamp(hitP / 100, 0.05, 0.95)),
noteTag: `🎯 ${r.line || ''}${r.pp1 ? '·PP1' : ''} Điểm${oppSv < 0.900 ? ` · vs .${String(Math.round(oppSv * 1000)).padStart(3, '0')}` : ''}`,
score: hitP * 0.7 + (r.pp1 ? 8 : 0) + goalieBonus
});
}
}
if (pMap.goals && gM >= 0.30 && (r.pp1 || r.line === 'L1') && !isD) {
const hitG = calcUncondHitPctV109(pMap.goals, effSims, 0.5, 'OVER');
if (hitG >= 25.0 && hitG <= 52.0) {
syncCandsBySide[sd].push({
kind: 'goal', player: r.name, side: sd, teamAbbr, gameKey: gk, matchup,
metric: 'GOALS', dir: 'OVER', line: 0.5,
mean: gM, p20: 0, p80: 1,
hitPct: hitG, fairOdd: probToFairOddStr(clamp(hitG / 100, 0.05, 0.95)),
isArrow: true,
noteTag: `🏹 Sát thủ ${r.line || ''}${r.pp1 ? '·PP1' : ''}${oppSv < 0.900 ? ` · Goalie yếu` : ''}`,
score: hitG * 1.1 + (r.pp1 ? 9 : 0) + sogM * 2.2 + goalieBonus
});
}
}
});
});
sogCands.sort((a, b) => b.score - a.score);
const singleM1Legs = sogCands.slice(0, 4);
let m1Single = null;
if (singleM1Legs.length >= 2) {
const c1 = calcCorrelatedJointForLegs(singleM1Legs, playerDist, effSims);
const bDec1 = estimateBookSgpDecV11(singleM1Legs, 'nhl_sog');
m1Single = {
mode: 'nhl_sog', sport: 'NHL', gameKey: gk, matchup,
legCount: singleM1Legs.length, gameCount: 1,
jointHitPct: c1.jointHitPct, indepHitPct: c1.indepHitPct, corrDelta: c1.corrDelta,
combPctStr: c1.jointHitPct >= 1 ? c1.jointHitPct.toFixed(1) : c1.jointHitPct.toFixed(2),
fairOddsStr: c1.fairOddsStr, estBookDec: bDec1, estBookOddsStr: decToBookOddStrV11(bDec1),
legs: singleM1Legs,
        gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${singleM1Legs.map(formatGamblyLegLineV109).join('\n')}`
};
}
const buildSideCluster = (sd) => {
const arr = syncCandsBySide[sd] || [];
const goals = arr.filter(x => x.kind === 'goal').sort((a, b) => b.score - a.score);
const pts = arr.filter(x => x.kind === 'pts').sort((a, b) => b.score - a.score);
const sideSogs = sogCands.filter(x => x.side === sd);
if (!goals.length) return null;
const picked = [goals[0]];
const used = new Set([goals[0].player]);
for (const p of pts) {
if (picked.length >= 2) break;
if (used.has(p.player)) continue;
picked.push(p); used.add(p.player);
}
for (const s of sideSogs) {
if (picked.length >= 3) break;
if (used.has(s.player)) continue;
picked.push(s); used.add(s.player);
}
if (picked.length < 2) return null;
const c2 = calcCorrelatedJointForLegs(picked, playerDist, effSims);
const bDec2 = estimateBookSgpDecV11(picked, 'm2', 0.86);
const syncSc = picked.reduce((acc, x) => acc + x.score, 0) / picked.length + (mc.avgTotal >= 6.0 ? 8 : 0) - boPct * 0.25;
return {
mode: 'nhl_sync', sport: 'NHL', gameKey: gk, matchup,
legCount: picked.length, gameCount: 1, syncScore: +syncSc.toFixed(1),
jointHitPct: c2.jointHitPct, indepHitPct: c2.indepHitPct, corrDelta: c2.corrDelta,
combPctStr: c2.jointHitPct >= 1 ? c2.jointHitPct.toFixed(1) : c2.jointHitPct.toFixed(2),
fairOddsStr: c2.fairOddsStr, estBookDec: bDec2, estBookOddsStr: decToBookOddStrV11(bDec2),
legs: picked,
        gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${picked.map(formatGamblyLegLineV109).join('\n')}`
};
};
const clA = buildSideCluster('away');
const clH = buildSideCluster('home');
const bestM2 = (clA && clH) ? (clA.syncScore >= clH.syncScore ? clA : clH) : (clA || clH);
return {
gameKey: gk, matchup, sport: 'NHL', has13Box: !!mc.has13Box,
avgAway: mc.avgAway, avgHome: mc.avgHome, avgTotal: mc.avgTotal, blowoutPct: boPct,
sogPool: sogCands.slice(0, 6),
m1Single,
m2Sync: bestM2
};
}
function buildSingleGameV109Bundle(mc, sp, gObj, playerDist, effSims) {
if (!mc || !gObj || !playerDist) return null;
if (sp === 'NHL') return buildSingleNhlV11Bundle(mc, gObj, playerDist, effSims);
if (sp !== 'NBA' && sp !== 'NFL') return null;
return {
gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`,
matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`,
sport: sp,
has13Box: !!mc.has13Box,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal,
blowoutPct: mc.blowoutPct,
gtdCount: (mc.gtdPlayers || []).length,
m1ByCount: {
5: buildMode1UnderAltFloorV109(mc, sp, gObj, playerDist, effSims, 5, 0),
7: buildMode1UnderAltFloorV109(mc, sp, gObj, playerDist, effSims, 7, 0),
9: buildMode1UnderAltFloorV109(mc, sp, gObj, playerDist, effSims, 9, 0)
},
m2NoStar: buildMode2SyncSatV109(mc, sp, gObj, playerDist, effSims, true, 0, 6),
m2All: buildMode2SyncSatV109(mc, sp, gObj, playerDist, effSims, false, 0, 6),
m2Cluster4NoStar: buildMode2SyncSatV109(mc, sp, gObj, playerDist, effSims, true, 0, 4),
m2Cluster4All: buildMode2SyncSatV109(mc, sp, gObj, playerDist, effSims, false, 0, 4)
};
}
function getActiveSingleV109Ticket(mc, sp, gObj) {
if (!mc || !gObj) return null;
const mode = v109Prefs.singleMode === 'sync_sat' ? 'sync_sat' : 'under_floor';
if (sp === 'NHL') {
if (!mc.v109) return null;
return mode === 'under_floor' ? (mc.v109.m1Single || null) : (mc.v109.m2Sync || null);
}
if (sp !== 'NBA' && sp !== 'NFL') return null;
const reroll = (v109Prefs.singleReroll && v109Prefs.singleReroll[mode]) || 0;
const hasDist = !!(mc._playerDist && mc._playerDist._gameTotal);
if (mode === 'under_floor') {
const fCnt = [5, 7, 9].includes(Number(v109Prefs.singleFloorLegs)) ? Number(v109Prefs.singleFloorLegs) : 5;
if (hasDist && (reroll > 0 || !mc.v109 || !mc.v109.m1ByCount || !mc.v109.m1ByCount[fCnt])) {
return buildMode1UnderAltFloorV109(mc, sp, gObj, mc._playerDist, mc.nSims || 3000, fCnt, reroll);
}
return (mc.v109 && mc.v109.m1ByCount && mc.v109.m1ByCount[fCnt]) || null;
}
const exStar = !!v109Prefs.excludeStars;
if (hasDist && (reroll > 0 || !mc.v109)) {
return buildMode2SyncSatV109(mc, sp, gObj, mc._playerDist, mc.nSims || 3000, exStar, reroll, 6);
}
return (mc.v109 && (exStar ? mc.v109.m2NoStar : mc.v109.m2All)) || null;
}
function buildAutoPilotV109Tickets(ap) {
if (!ap) return;
if (!ap.tickets) ap.tickets = {};
const sp = ap.sport;
const rawGames = (ap.pools && Array.isArray(ap.pools.v109Games)) ? ap.pools.v109Games : [];
const gamesWith13Box = rawGames.filter(g => g && g.has13Box);
const enforce13BoxGate = (ap.useAiHomework !== false) && gamesWith13Box.length > 0;
const games = enforce13BoxGate ? gamesWith13Box : rawGames;
const blockedNo13BoxCnt = enforce13BoxGate ? (rawGames.length - games.length) : 0;
if (sp === 'NHL') {
const allSog = games.flatMap(g => (g && Array.isArray(g.sogPool)) ? g.sogPool : []).sort((a, b) => b.score - a.score);
if (allSog.length) {
const shift1 = ((v109Prefs.apReroll && v109Prefs.apReroll.m1) || 0);
const rotSog = shift1 > 0 && allSog.length > 6 ? [...allSog.slice((shift1 * 2) % allSog.length), ...allSog.slice(0, (shift1 * 2) % allSog.length)] : allSog;
const picked = [];
const usedP = new Set();
const gCnt = {};
const targetNhlSog = Math.min(8, Math.max(4, games.length * 2));
for (const c of rotSog) {
if (picked.length >= targetNhlSog) break;
if (usedP.has(c.player) || (gCnt[c.gameKey] || 0) >= 2) continue;
picked.push(c); usedP.add(c.player); gCnt[c.gameKey] = (gCnt[c.gameKey] || 0) + 1;
}
if (picked.length) {
let prob = 1.0;
picked.forEach(x => { prob *= clamp((x.hitPct || 62) / 100, 0.05, 0.95); });
const bDec = estimateBookSgpDecV11(picked, 'nhl_sog');
const uniqG = [...new Set(picked.map(x => x.matchup))];
ap.tickets.m1 = {
mode: 'nhl_sog', legCount: picked.length, gameCount: uniqG.length, matchupsStr: uniqG.join(' + '),
jointHitPct: +(prob * 100).toFixed(2), indepHitPct: +(prob * 100).toFixed(2), corrDelta: 0,
combPctStr: (prob * 100) >= 1 ? (prob * 100).toFixed(1) : (prob * 100).toFixed(2),
fairOddsStr: probToFairOddStr(clamp(prob, 0.0002, 0.99)),
estBookDec: bDec, estBookOddsStr: decToBookOddStrV11(bDec),
legs: picked,
            gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${picked.map(formatGamblyLegLineV109).join('\n')}`
};
} else ap.tickets.m1 = ap.tickets.core || null;
} else {
ap.tickets.m1 = ap.tickets.core || null;
}
const nhlM2Pool = games.map(g => g && g.m2Sync).filter(x => x && x.legs && x.legs.length >= 2).sort((a, b) => (b.syncScore || 0) - (a.syncScore || 0));
if (nhlM2Pool.length) {
const pairs2 = [];
if (nhlM2Pool.length === 1) pairs2.push([nhlM2Pool[0]]);
else {
for (let i = 0; i < nhlM2Pool.length; i++) {
for (let j = i + 1; j < nhlM2Pool.length; j++) pairs2.push([nhlM2Pool[i], nhlM2Pool[j]]);
}
pairs2.sort((a, b) => ((b[0].syncScore || 0) + (b[1].syncScore || 0)) - ((a[0].syncScore || 0) + (a[1].syncScore || 0)));
}
const s2 = ((v109Prefs.apReroll && v109Prefs.apReroll.m2) || 0) % pairs2.length;
const chosen2 = pairs2[s2];
const legs2 = [];
let jp2 = 1.0, bDec2 = 1.0;
chosen2.forEach(tk => {
legs2.push(...tk.legs);
jp2 *= clamp((tk.jointHitPct || 10) / 100, 0.001, 0.99);
bDec2 *= (tk.estBookDec || estimateBookSgpDecV11(tk.legs, 'm2', 0.86));
});
ap.tickets.m2 = {
mode: 'nhl_sync', legCount: legs2.length, gameCount: chosen2.length,
matchupsStr: chosen2.map(x => x.matchup).join(' + '),
jointHitPct: +(jp2 * 100).toFixed(2), indepHitPct: +(jp2 * 100).toFixed(2), corrDelta: 0,
combPctStr: (jp2 * 100) >= 1 ? (jp2 * 100).toFixed(1) : (jp2 * 100).toFixed(2),
fairOddsStr: probToFairOddStr(clamp(jp2, 0.0002, 0.99)),
estBookDec: bDec2, estBookOddsStr: decToBookOddStrV11(bDec2),
legs: legs2,
          gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${legs2.map(formatGamblyLegLineV109).join('\n')}`
};
} else {
ap.tickets.m2 = ap.tickets.bomb || null;
}
return;
}
if (!games.length) {
ap.tickets.m1 = null;
ap.tickets.m2 = null;
return;
}
const targetTot = [12, 16, 20].includes(Number(v109Prefs.apM1TotalLegs)) ? Number(v109Prefs.apM1TotalLegs) : 16;
const perGameFloor = targetTot === 20 ? 9 : (targetTot === 16 ? 7 : 5);
const m1Ranked = games
.map(g => ({ g, tk: g && g.m1ByCount && g.m1ByCount[perGameFloor] }))
.filter(x => x.tk && x.tk.legs && x.tk.legs.length >= 2)
.sort((a, b) => (b.tk.cleanScore || 0) - (a.tk.cleanScore || 0));
if (m1Ranked.length) {
const m1Pairs = [];
if (m1Ranked.length === 1) {
m1Pairs.push([m1Ranked[0]]);
} else {
for (let i = 0; i < m1Ranked.length; i++) {
for (let j = i + 1; j < m1Ranked.length; j++) {
m1Pairs.push([m1Ranked[i], m1Ranked[j]]);
}
}
m1Pairs.sort((a, b) => ((b[0].tk.cleanScore || 0) + (b[1].tk.cleanScore || 0)) - ((a[0].tk.cleanScore || 0) + (a[1].tk.cleanScore || 0)));
}
const m1Shift = ((v109Prefs.apReroll && v109Prefs.apReroll.m1) || 0) % m1Pairs.length;
const pickedPairs = m1Pairs[m1Shift];
const allLegs = [];
let jointProb = 1.0;
let indepProb = 1.0;
let estBookDec = 1.0;
const matchups = [];
pickedPairs.forEach(x => {
matchups.push(x.tk.matchup);
allLegs.push(...x.tk.legs);
jointProb *= clamp((x.tk.jointHitPct || 5) / 100, 0.0005, 0.99);
indepProb *= clamp((x.tk.indepHitPct || 5) / 100, 0.0005, 0.99);
estBookDec *= (x.tk.estBookDec || estimateBookSgpDecV11(x.tk.legs, 'm1'));
});
const jointPct = +(jointProb * 100).toFixed(2);
const indepPct = +(indepProb * 100).toFixed(2);
const corrDelta = +(jointPct - indepPct).toFixed(1);
const gamblyLines = allLegs.map(formatGamblyLegLineV109);
ap.tickets.m1 = {
mode: 'under_floor',
legCount: allLegs.length,
targetTot,
gameCount: pickedPairs.length,
has13BoxGate: enforce13BoxGate,
blockedNo13BoxCnt,
matchupsStr: matchups.join(' + '),
minCondReq: pickedPairs[0].tk.minCondReq,
maxUncondCap: pickedPairs[0].tk.maxUncondCap,
isZeroSgpTax: false,
jointHitPct: jointPct,
indepHitPct: indepPct,
corrDelta,
combPctStr: jointPct >= 1 ? jointPct.toFixed(1) : jointPct.toFixed(2),
fairOddsStr: probToFairOddStr(clamp(jointProb, 0.0001, 0.99)),
estBookDec,
estBookOddsStr: decToBookOddStrV11(estBookDec),
legs: allLegs,
        gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${gamblyLines.join('\n')}`
};
} else {
ap.tickets.m1 = null;
}
const exStar = !!v109Prefs.apExcludeStars;
const m2GamesTarget = [2, 3].includes(Number(v109Prefs.apM2Games)) ? Number(v109Prefs.apM2Games) : 3;
const m2AllEligible = games
.map(g => ({
g,
tk: g && (exStar ? (g.m2Cluster4NoStar || g.m2NoStar) : (g.m2Cluster4All || g.m2All))
}))
.filter(x => x.tk && x.tk.legs && x.tk.legs.length >= 3)
.sort((a, b) => (b.tk.syncScore || 0) - (a.tk.syncScore || 0));
const m2Clean = m2AllEligible.filter(x => (Number(x.tk.starterGtdCount) || 0) < 2 && (Number(x.tk.blowoutPct) || 0) < 26.5 && !x.tk.hasTankTeam);
const m2Ranked = m2Clean.length >= Math.min(2, m2AllEligible.length) ? m2Clean : m2AllEligible;
if (m2Ranked.length) {
const nTake = Math.min(m2GamesTarget, m2Ranked.length);
const combos = [];
const topPool = m2Ranked.slice(0, Math.min(7, m2Ranked.length));
if (nTake === 1) {
topPool.forEach(x => combos.push([x]));
} else if (nTake === 2) {
for (let i = 0; i < topPool.length; i++) {
for (let j = i + 1; j < topPool.length; j++) combos.push([topPool[i], topPool[j]]);
}
} else {
for (let i = 0; i < topPool.length; i++) {
for (let j = i + 1; j < topPool.length; j++) {
for (let k = j + 1; k < topPool.length; k++) combos.push([topPool[i], topPool[j], topPool[k]]);
}
}
}
combos.sort((a, b) => b.reduce((s, x) => s + (x.tk.syncScore || 0), 0) - a.reduce((s, x) => s + (x.tk.syncScore || 0), 0));
const m2Shift = ((v109Prefs.apReroll && v109Prefs.apReroll.m2) || 0) % combos.length;
const pickedGrp = combos[m2Shift];
const allLegs2 = [];
let jp2 = 1.0, ip2 = 1.0, estBookDec2 = 1.0;
const matchups2 = [];
pickedGrp.forEach(x => {
matchups2.push(x.tk.matchup);
allLegs2.push(...x.tk.legs);
jp2 *= clamp((x.tk.jointHitPct || 10) / 100, 0.0005, 0.99);
ip2 *= clamp((x.tk.indepHitPct || 10) / 100, 0.0005, 0.99);
estBookDec2 *= (x.tk.estBookDec || estimateBookSgpDecV11(x.tk.legs, 'm2'));
});
const jointPct2 = +(jp2 * 100).toFixed(2);
const indepPct2 = +(ip2 * 100).toFixed(2);
ap.tickets.m2 = {
mode: 'sync_sat',
legCount: allLegs2.length,
gameCount: pickedGrp.length,
has13BoxGate: enforce13BoxGate,
blockedNo13BoxCnt,
matchupsStr: matchups2.join(' + '),
isZeroSgpTax: false,
jointHitPct: jointPct2,
indepHitPct: indepPct2,
corrDelta: +(jointPct2 - indepPct2).toFixed(1),
combPctStr: jointPct2 >= 1 ? jointPct2.toFixed(1) : jointPct2.toFixed(2),
fairOddsStr: probToFairOddStr(clamp(jp2, 0.0001, 0.99)),
estBookDec: estBookDec2,
estBookOddsStr: decToBookOddStrV11(estBookDec2),
legs: allLegs2,
        gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:
${allLegs2.map(formatGamblyLegLineV109).join('\n')}`
};
} else {
ap.tickets.m2 = null;
}
}
function finalizeMonteCarloV97(ctx, sp, effSims, seedNum, seedSalt, silent, skipSave) {
const {
awayWins, homeWins, sumA, sumH, blowouts, jointSlipHits,
statKeys,
playerDist, propBuckets, totScoresArr, simAwayScores, simHomeScores, repCandidates
} = ctx;
const summarizeArr = (arr) => {
if (!arr || !arr.length) return { mean: 0, p20: 0, p50: 0, p80: 0, p90: 0, p1Plus: 0, q21: [], arr: [] };
const sorted = new Float32Array(arr).sort();
const n = sorted.length;
const mean = +(arr.reduce((a, b) => a + b, 0) / n).toFixed(1);
let c1 = 0;
for (let i = 0; i < n; i++) { if (sorted[i] >= 1) c1++; }
const p1Plus = Math.round((c1 / n) * 100);
const q21 = [];
for (let qi = 0; qi <= 20; qi++) {
const idx = Math.min(n - 1, Math.floor((qi / 20) * (n - 1)));
q21.push(+(Number(sorted[idx]) || 0).toFixed(1));
}
return {
mean,
p20: sorted[Math.floor(n * 0.20)],
p50: sorted[Math.floor(n * 0.50)],
p80: sorted[Math.floor(n * 0.80)],
p90: sorted[Math.floor(n * 0.90)],
p1Plus,
q21,
arr
};
};
if (playerDist && totScoresArr) playerDist._gameTotal = totScoresArr;
const boxForecast = { away: [], home: [] };
const autoPicksCandidates = [];
const lottoCandidates = [];
const lottoBombCandidates = [];
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', lane1Floor: 10, label: 'Mainline 10%' };
['away', 'home'].forEach(sd => {
simState.rosters[sd].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, sp)).forEach(p => {
const d = playerDist[sd][p.name] || {};
const stats = {};
statKeys.forEach(k => { stats[k] = summarizeArr(d[k]); });
boxForecast[sd].push({
name: p.name, pos: p.pos, posBucket: p.posBucket || '', starter: p.starter, status: p.status,
line: p.line || '', pp1: !!p.pp1, tags: p.tags || [],
hasRealStats: !!p.hasRealStats,
baseMin: p.baseMin || p.min || 0, basePts: p.basePts || p.pts || 0,
baseAst: p.baseAst || p.ast || 0, baseFta: p.baseFta || p.fta || 0,
baseFga: p.baseFga || p.fga || 0, baseTpa: p.baseTpa || p.tpa || 0,
baseRushYds: p.baseRushYds || 0, baseRecYds: p.baseRecYds || 0,
l5Pts: p.l5Pts || 0, seasonPts: p.seasonPts || 0, l5Pra: p.l5Pra || 0, seasonPra: p.seasonPra || 0,
tpa: p.tpa || 0, isPrimaryHandler: !!p.isPrimaryHandler, coachStaggerQ1: !!p.coachStaggerQ1,
pfRate: p.pfRate || 0, isFoulRisk: !!p.isFoulRisk, isPriceLag: !!p.isPriceLag, isT30m: !!p.isT30m, isScoreFirstCombo: !!p.isScoreFirstCombo,
minFloorL5: p.minFloorL5 ?? (p.baseMin || p.min || 0), minStdL5: p.minStdL5 ?? 2.5, threePct: p.threePct || 0,
isReturningStar: !!p.isReturningStar, missedLastGame: !!p.missedLastGame,
nflHabit: p.nflHabit || '',
stats
});
if (isHardBlockedPlayerV112(p, sp)) return; // v11.2 Hard Block: OUT / GTD / Post-DNP / Returning / NBA Foul Risk!
if (!p.hasRealStats && simState.realStatsCount >= 6) return;
const evalCandidate = (metricKey, statKey, step = 1, fixedLine = null, minMean = 2.0) => {
const st = stats[statKey];
if (!st || st.mean < minMean || !st.arr.length) return;
const targetMult = cProf.mode === 'safe' ? 0.80 : 0.88;
const rawTarget = st.mean * targetMult;
let baseLine = fixedLine !== null
? fixedLine
: (step === 5 ? (Math.floor((rawTarget + 0.5) / 5) * 5 - 0.5) : (Math.floor(rawTarget - 0.45) + 0.5));
if (baseLine < 0.5) baseLine = 0.5;
if (baseLine >= st.mean) baseLine = Math.max(0.5, baseLine - step);
const isNhlFixedSog = (sp === 'NHL' && metricKey === 'SOG' && fixedLine === 1.5);
const isNflSmallCount = (sp === 'NFL' && (metricKey === 'REC' || metricKey === 'TACKLES'));
const isNflYards = (sp === 'NFL' && step === 5);
const isDiscreteSmall = (step === 1 && st.mean <= 8.5);
const maxCushAllowed = isNhlFixedSog
? 85
: (isNflSmallCount ? 34 : (isNflYards ? (cProf.mode === 'safe' ? 36 : 30) : (isDiscreteSmall ? 32 : (cProf.mode === 'safe' ? 30 : 24))));
const minCushReq = isNhlFixedSog ? 25 : (cProf.mode === 'safe' ? 16 : 9);
const maxStepDowns = (fixedLine !== null) ? 0 : (isNflYards ? 3 : (sp === 'NFL' ? 1 : 0));
for (let k = 0; k <= maxStepDowns; k++) {
const line = +(baseLine - k * step).toFixed(1);
if (line < 0.5) break;
if (sp === 'NFL' && metricKey === 'REC' && line <= 2.5) break;
if (sp === 'NFL' && metricKey === 'REC_YDS' && line <= 20.5) break;
const hits = st.arr.filter(v => v > line).length;
const hitPct = +(hits / effSims * 100).toFixed(1);
const cushPct = st.mean > 0 ? Math.round(((st.mean - line) / st.mean) * 100) : 0;
if (cushPct > maxCushAllowed) break;
const isMarketQual = (hitPct >= 54.0 && cushPct >= 2 && !(sp === 'NHL' && metricKey === 'SOG' && line > 1.6));
const isStrictQual = (hitPct >= 62 && cushPct >= minCushReq);
if (isStrictQual || isMarketQual) {
let v90Penalty = 0;
let usageDropWarn = false;
let h2hColdWarn = false;
if (sp === 'NBA' && ['PTS', 'PRA', 'PA', 'PR', 'RA', 'AST', '3PM'].includes(metricKey)) {
const uDrop = p.usageDropPct || 0;
if (uDrop >= 0.25) break; // v9.0: Chặn Over tự sinh khi đà cầm bóng L3 tụt >= 25% so với mùa!
if (uDrop >= 0.18) { usageDropWarn = true; v90Penalty -= 8.0; }
const oppAb = canonTeam('NBA', sd === 'away' ? simState.activeGame.homeAbbr : simState.activeGame.awayAbbr);
const h2hRec = p.h2hByOpp && p.h2hByOpp[oppAb];
if (h2hRec && h2hRec.n >= 1 && h2hRec[metricKey] !== undefined && line > 0) {
const h2hRatio = h2hRec[metricKey] / line;
if (h2hRatio <= 0.50 && (uDrop >= 0.15 || h2hRec.n >= 2)) break;
if (h2hRatio <= 0.65 && hitPct < 76) break;
if (h2hRatio <= 0.72 || (h2hRatio <= 0.88 && (h2hRec.n >= 2 || uDrop >= 0.15))) {
h2hColdWarn = true;
v90Penalty -= 10.0;
}
}
}
const nflRoleBonus = (sp === 'NFL' && metricKey === 'TACKLES') ? -3.5 : (sp === 'NFL' && ['REC', 'REC_YDS', 'PASS_YDS', 'RUSH_YDS', 'RUSH_REC_YDS'].includes(metricKey) ? 2.5 : 0);
const nbaComboBonus = (sp === 'NBA' && ['PRA', 'PR', 'PA', 'RA'].includes(metricKey)) ? 2.8 : (sp === 'NBA' && metricKey === 'PTS' ? -1.5 : 0);
autoPicksCandidates.push({
player: p.name, side: sd, teamAbbr: sd === 'away' ? simState.activeGame.awayAbbr : simState.activeGame.homeAbbr,
playerLine: p.line || '', playerPos: p.pos || '', posBucket: p.posBucket || '',
isStarter: !!p.starter,
isPrimaryHandler: !!p.isPrimaryHandler, usageDropWarn, h2hColdWarn,
metric: metricKey, dir: 'OVER', line, mean: st.mean, p20: st.p20, p80: st.p80,
isMarketOnly: !isStrictQual,
hitPct, cushPct, tags: p.tags || [], score: hitPct + (isNhlFixedSog ? 6 : 0) + (p.tags.length ? 3 : 0) + nflRoleBonus + nbaComboBonus + v90Penalty - k * 1.2
});
break;
}
}
};
const teamOutsNba = sp === 'NBA' ? simState.rosters[sd].filter(op => op.status === 'OUT') : [];
const teamOutCount = teamOutsNba.length;
const teamHasBigOut = teamOutsNba.some(op => (/^(C|PF)$/i.test(op.pos || '') && ((op.baseMin || 0) >= 22.0 || (op.baseReb || 0) >= 6.5)) || (op.baseReb || 0) >= 7.2);
const hasMismatchTag = (p.tags || []).some(tg => /Mismatch/i.test(String(tg || '')));
const simBlowoutPctNow = (blowouts / effSims) * 100;
const simSpreadAbsNow = Math.abs((sumA - sumH) / effSims);
const evalUnderCandidate = (metricKey, statKey, step = 1, minMean = 4.0) => {
const st = stats[statKey];
if (!st || st.mean < minMean || !st.arr.length) return;
const projMinMean = stats.min?.mean || p.min || 0;
if (sp === 'NBA' && hasMismatchTag && (metricKey === 'PTS' || metricKey === 'PRA')) return;
if (sp === 'NBA' && (metricKey === 'PRA' || metricKey === 'PTS') && p.starter && !p.isReturningStar && projMinMean >= 32.5 && simSpreadAbsNow < 9.5 && simBlowoutPctNow < 24.0) return;
if (sp === 'NBA' && (metricKey === 'PTS' || metricKey === 'PRA') && (
(p.starter && ((p.baseMin || 0) < 26.5 || (projMinMean - (p.baseMin || 0)) >= 3.5)) ||
((projMinMean - (p.baseMin || 0)) >= 4.5 && projMinMean >= 24.0)
)) return;
if (sp === 'NBA' && metricKey === 'PRA' && /^(C|PF)$/i.test(p.pos || '') && !p.isReturningStar && projMinMean >= 27.0 && ((p.seasonPra || ((p.basePts || 0) + (p.baseReb || 0) + (p.baseAst || 0))) >= 29.5)) return;
if (sp === 'NBA' && metricKey === 'PTS' && (p.seasonPts || 0) >= 6.0 && (p.l5Pts || 0) >= (p.seasonPts * 1.15)) return;
if (sp === 'NBA' && metricKey === 'PRA' && (p.seasonPra || 0) >= 10.0 && (p.l5Pra || 0) >= (p.seasonPra * 1.15)) return;
if (sp === 'NBA' && teamOutCount >= 4 && p.starter && (metricKey === 'PRA' || metricKey === 'PTS') && (
projMinMean < 27.5 ||
(projMinMean >= 28.0 && (/^C$/i.test(p.pos || '') || (p.baseReb || 0) >= 8.0))
)) return;
if (sp === 'NBA' && metricKey === 'REB' && (
(projMinMean >= 28.0 && (p.baseReb || 0) >= 7.0) ||
(teamHasBigOut && (p.bigOutRebRole || /^(C|PF|F)$/i.test(p.pos || '')) && (p.starter || projMinMean >= 22.0)) ||
(hasMismatchTag && projMinMean >= 26.0)
)) return;
if (sp === 'NBA' && metricKey === 'AST' && (
(p.baseAst || 0) >= 5.5 ||
(p.starter && /^(PG|G)$/i.test(p.pos || '') && ((p.baseAst || 0) >= 4.8 || (st.mean || 0) >= 4.8))
)) return;
if (sp === 'NFL' && metricKey === 'REC_YDS') {
const yprBase = (p.baseRec || 0) >= 1.0 ? ((p.baseRecYds || 0) / p.baseRec) : 0;
if (yprBase >= 14.8 || (p.baseTd || 0) >= 0.45 || (p.baseRecYds || 0) >= 62.0) return;
}
const oppDefVal = sd === 'away' ? simState.tuners.homeDef : simState.tuners.awayDef;
const realBlowoutTailwind = !!(simState.tuners.blowoutQ4 && p.starter && (simSpreadAbsNow >= 8.5 || simBlowoutPctNow >= 22.0));
const defUnderTailwind = (metricKey !== 'REB') && (oppDefVal >= 1.03);
const paceUnderTailwind = (metricKey === 'REB')
? (simState.tuners.pace <= 0.94 && oppDefVal < 1.03)
: (simState.tuners.pace <= 0.98);
const envUnderTailwind = paceUnderTailwind || defUnderTailwind || realBlowoutTailwind || (simState.tuners.weatherPassMult <= 0.92);
const underMult = cProf.mode === 'safe' ? 1.24 : 1.15;
const rawUnderTarget = st.mean * underMult;
let baseLineU = step === 5
? (Math.ceil((rawUnderTarget - 0.5) / 5) * 5 - 0.5)
: (Math.ceil(rawUnderTarget - 0.5) + 0.5);
if (baseLineU <= st.mean) baseLineU = step === 5 ? baseLineU + 5 : baseLineU + 1;
const maxStepsU = (sp === 'NFL' && step === 5) ? 3 : 0;
const maxCushU = (sp === 'NFL' && step === 5) ? 32 : 27;
const reqHitU = envUnderTailwind ? 65 : 70;
for (let k = 0; k <= maxStepsU; k++) {
const line = +(baseLineU + k * step).toFixed(1);
const hits = st.arr.filter(v => v < line).length;
const hitPct = +(hits / effSims * 100).toFixed(1);
const cushPct = line > 0 ? Math.round(((line - st.mean) / line) * 100) : 0;
if (cushPct > maxCushU) break;
if (sp === 'NBA' && ['PRA', 'PTS', 'PA', 'PR'].includes(metricKey) && p.isPrimaryHandler) {
const hasMinLimTag = (p.tags || []).some(tg => /Min Limit/i.test(String(tg || '')));
if (!hasMinLimTag) {
const sPra = p.seasonPra || ((p.basePts || 0) + (p.baseReb || 0) + (p.baseAst || 0));
const sPts = p.seasonPts || (p.basePts || 0);
const slumpPra = sPra >= 15 && Math.min(p.l3Pra || sPra, p.l5Pra || sPra) <= sPra * 0.85;
const slumpPts = sPts >= 10 && Math.min(p.l3Pts || sPts, p.l5Pts || sPts) <= sPts * 0.85;
const isReturningHandler = !!p.isReturningStar || (typeof p.playedInL5 === 'number' && p.playedInL5 <= 3);
const seasonRef = metricKey === 'PRA' ? sPra : (metricKey === 'PTS' ? sPts : (metricKey === 'PA' ? ((p.basePts || 0) + (p.baseAst || 0)) : ((p.basePts || 0) + (p.baseReb || 0))));
const seasonCush = line > 0 ? (((line - seasonRef) / line) * 100) : -50;
if ((slumpPra || slumpPts || isReturningHandler) && seasonCush < 25.0) continue;
if (projMinMean >= 28.0 && metricKey === 'PRA' && seasonCush < 12.0) continue;
}
}
const isStrictUnder = (hitPct >= reqHitU && cushPct >= 10);
const isMarketUnder = (hitPct >= 56.0 && cushPct >= 4);
if (isStrictUnder || isMarketUnder) {
autoPicksCandidates.push({
player: p.name, side: sd, teamAbbr: sd === 'away' ? simState.activeGame.awayAbbr : simState.activeGame.homeAbbr,
playerLine: p.line || '', playerPos: p.pos || '', posBucket: p.posBucket || '',
isPrimaryHandler: !!p.isPrimaryHandler, isMarketOnly: !isStrictUnder,
metric: metricKey, dir: 'UNDER', line, mean: st.mean, p20: st.p20, p80: st.p80,
hitPct, cushPct, tags: p.tags || [], score: hitPct + (envUnderTailwind ? 3.5 : 0) - k * 1.2
});
break;
}
}
};
if (sp === 'NBA' && (stats.min?.mean || 0) >= 22.0) {
const nbaOverMinEligible = (stats.min?.mean || 0) >= 24.0 && (p.starter || (p.baseMin || 0) >= 22.5);
if (nbaOverMinEligible) {
evalCandidate('PTS', 'pts', 1, null, 12.5);
evalCandidate('REB', 'reb', 1, null, 5.5);
evalCandidate('AST', 'ast', 1, null, 4.5);
if ((p.tpa || 0) >= 5.5) evalCandidate('3PM', 'tpm', 1, null, 2.0);
if ((stats.blk?.mean || 0) >= 2.0) evalCandidate('BLK', 'blk', 1, 1.5, 2.0);
if ((stats.stl?.mean || 0) >= 2.0) evalCandidate('STL', 'stl', 1, 1.5, 2.0);
evalCandidate('PRA', 'pra', 1, null, 18.0);
evalCandidate('PR', 'pr', 1, null, 14.0);
evalCandidate('PA', 'pa', 1, null, 14.0);
}
evalUnderCandidate('PTS', 'pts', 1, 9.5);
evalUnderCandidate('REB', 'reb', 1, 4.5);
evalUnderCandidate('AST', 'ast', 1, 3.8);
evalUnderCandidate('PRA', 'pra', 1, 15.0);
} else if (sp === 'NHL' && (stats.min?.mean || 0) >= 15.0 && !/^L[34]$/.test(p.line || '')) {
const isNonPp1Def = String(p.pos || '').toUpperCase() === 'D' && !isNhlOffPp1D(p);
if (!isNonPp1Def) {
evalCandidate('SOG', 'sog', 1, 1.5, 2.1);
}
} else if (sp === 'NFL') {
const teamOlCrisis = sd === 'away' ? !!simState.tuners.nflOlCrisisAway : !!simState.tuners.nflOlCrisisHome;
const teamWrDepleted = (sd === 'away' ? !!simState.tuners.nflWrDepletedAway : !!simState.tuners.nflWrDepletedHome)
|| simState.rosters[sd].filter(op => op.status === 'OUT' && normNflPos(op.pos) === 'WR').length >= 2;
const wxPassM = simState.tuners.weatherPassMult || 1.0;
const blockQbPassOver = teamWrDepleted || (wxPassM <= 0.85) || (wxPassM <= 0.92 && teamOlCrisis);
if (p.pos === 'QB') {
if (!blockQbPassOver) {
evalCandidate('PASS_YDS', 'passYds', 5, null, 180);
evalCandidate('PASS_COMP', 'passComp', 1, null, 16.5);
}
evalUnderCandidate('PASS_YDS', 'passYds', 5, 115);
}
if (p.pos === 'RB') {
evalCandidate('RUSH_YDS', 'rushYds', 5, null, 44);
evalCandidate('RUSH_REC_YDS', 'rushRecYds', 5, null, 58);
evalCandidate('RUSH_ATT', 'rushAtt', 1, null, 11.5);
evalUnderCandidate('RUSH_YDS', 'rushYds', 5, 35);
}
if (p.pos === 'WR' || p.pos === 'TE') {
const sideActiveTesV89 = simState.rosters[sd].filter(op => op.status !== 'OUT' && normNflPos(op.pos) === 'TE')
.sort((a, b) => (b.baseRec || b.rec || 0) - (a.baseRec || a.rec || 0));
const isSecondaryTeV89 = (p.pos === 'TE' && sideActiveTesV89.length > 0 && normStr(sideActiveTesV89[0].name) !== normStr(p.name));
const isLowVolCatcherV89 = (p.baseRec || p.rec || 0) < 2.8 || (p.baseRecYds || p.recYds || 0) < 32;
if (!isSecondaryTeV89 && !isLowVolCatcherV89) {
evalCandidate('REC_YDS', 'recYds', 5, null, 36);
evalCandidate('REC', 'rec', 1, null, 3.8);
}
evalUnderCandidate('REC_YDS', 'recYds', 5, 28);
}
if (isNflDefTacklerPos(p.pos)) {
evalCandidate('TACKLES', 'tackles', 1, null, 7.0);
}
}
const evalLotto = (cat, metricKey, statKey, line, minProb, maxProb, bonusScore = 0, noteTag = '') => {
const st = stats[statKey];
if (!st || !st.arr || !st.arr.length) return;
const hits = st.arr.filter(v => v > line).length;
const prob = clamp(hits / effSims, 0.005, 0.95);
const hitPct = +(prob * 100).toFixed(1);
if (hitPct < minProb || hitPct > maxProb) return;
const fairOdd = probToFairOddStr(prob);
const hasMm = (p.tags || []).some(tg => /Mismatch|Gánh Board|5 Hộc/i.test(String(tg || '')));
const milestoneInt = Math.ceil(line);
const p80Over = (sp === 'NBA' && metricKey === '3PM')
? (st.p80 > line && (st.mean || 0) >= (line - 0.55))
: (st.p80 > line);
const p90Val = st.p90 !== undefined ? st.p90 : st.p80;
const p90Over = p90Val > line;
const p80Gap = +(st.p80 - line).toFixed(1);
const isDiscreteSmall = ['GOALS', 'PTS', 'AST', 'ANYTIME_TD', 'PASS_TD', 'BLK', 'STL'].includes(metricKey) && line <= 2.5;
let roleBonus = 0;
let warnTag = '';
let finalNote = noteTag || ((p.tags || []).slice(0, 1).join(''));
if (sp === 'NBA') {
if (metricKey === 'AST') {
const isPrimaryCreator = p.starter && ((p.baseAst || 0) >= 5.0 || (st.mean || 0) >= 5.2);
if (isPrimaryCreator) {
roleBonus += 9;
finalNote = `🎯 Nhạc trưởng ${Math.ceil(line)}+ AST`;
} else {
roleBonus -= 9;
warnTag = p.starter ? '⚠️ Chia bóng AST' : '⚠️ Dự bị AST';
}
if ((p.pfRate || 0) >= 3.2) {
roleBonus -= 7;
warnTag = `⚠️ Hay lỗi (${p.pfRate} PF)`;
}
}
if (simBlowoutPctNow >= 26.0 && p.starter && !warnTag) {
roleBonus -= 5;
warnTag = `⚠️ Blowout ${Math.round(simBlowoutPctNow)}%`;
}
if (metricKey === '3PM') {
const rawBaseTpa = p.baseTpa || 0;
if (rawBaseTpa >= 7.5) roleBonus += 6;
if (!p.starter && (p.baseMin || 0) < 26.0 && !warnTag) {
roleBonus -= 6;
warnTag = `⚠️ Dự bị (${p.baseMin || 0}p gốc)`;
}
}
if (metricKey === 'REB') {
const pfVal = p.pfRate || 0;
if (pfVal >= 3.3) return;
if (pfVal >= 2.8) {
roleBonus -= 7;
warnTag = `⚠️ Dễ dính lỗi (${pfVal} PF)`;
}
const activeMates = simState.rosters[sd].filter(op => op.status !== 'OUT' && op.name !== p.name);
const alphaGlass = activeMates.filter(op => (op.baseReb || 0) >= 9.0);
const strongRebMates = activeMates.filter(op => (op.baseReb || 0) >= 6.8);
const isTopBoard = activeMates.every(op => (op.baseReb || 0) <= (p.baseReb || 0) + 0.5);
if (p.bigOutRebRole || teamHasBigOut) {
roleBonus += 6;
} else if (!isTopBoard && alphaGlass.length >= 1) {
if (strongRebMates.length >= 2 && line >= 7.5) {
if (hitPct < 26.0) return;
roleBonus -= 10;
warnTag = `⚠️ ${shortLastName(alphaGlass[0].name)} hút Board`;
} else if (line >= 7.5) {
roleBonus -= 6;
if (!warnTag) warnTag = `⚠️ Cạnh tranh Board (${shortLastName(alphaGlass[0].name)})`;
}
}
}
}
const p80Score = p80Over ? (14 + (p80Gap >= 1.5 ? 5 : 0)) : (isDiscreteSmall ? 2 : -8);
const score = hitPct * 0.68 + p80Score + (hasMm ? 8 : 0) + (p.starter ? 4 : 0) + roleBonus + bonusScore;
lottoCandidates.push({
mode: 'star',
cat,
player: p.name,
pos: p.pos || '',
starter: !!p.starter,
projMin: +(stats.min?.mean || p.min || 0).toFixed(1),
side: sd,
teamAbbr: sd === 'away' ? simState.activeGame.awayAbbr : simState.activeGame.homeAbbr,
gameKey: simState.selectedGameKey,
matchup: `${simState.activeGame.awayAbbr} @ ${simState.activeGame.homeAbbr}`,
metric: metricKey,
dir: 'OVER',
line,
milestoneLabel: `${milestoneInt}+ ${SHORT_METRIC[metricKey] || metricKey}`,
mean: st.mean,
p20: st.p20,
p80: st.p80,
p90: p90Val,
p80Over,
p90Over,
hitPct,
fairOdd,
noteTag: finalNote,
warnTag,
score
});
};
const evalBomb = (cat, metricKey, statKey, line, minProb, maxProb, bonusScore = 0, noteTag = '', isOffRole = false, catalystTag = '') => {
const st = stats[statKey];
if (!st || !st.arr || !st.arr.length) return;
const hits = st.arr.filter(v => v > line).length;
const prob = clamp(hits / effSims, 0.005, 0.95);
const hitPct = +(prob * 100).toFixed(1);
if (hitPct < minProb || hitPct > maxProb) return;
const fairOdd = probToFairOddStr(prob);
const milestoneInt = Math.ceil(line);
const p90Val = st.p90 !== undefined ? st.p90 : st.p80;
const p90Over = p90Val > line;
const p80Over = st.p80 > line;
const hasMm = (p.tags || []).some(tg => /Mismatch|Gánh Board|5 Hộc/i.test(String(tg || '')));
const projMinVal = +(stats.min?.mean || p.min || 0).toFixed(1);
let bombBonus = 0;
let warnTag = '';
let clutchTag = '';
if (sp === 'NBA') {
const pfVal = p.pfRate || 0;
if (pfVal >= 3.5) return;
if (pfVal >= 3.1) {
bombBonus -= 6;
warnTag = `⚠️ Hay lỗi (${pfVal} PF)`;
}
if (simBlowoutPctNow <= 16.0) {
bombBonus += 10;
clutchTag = '🔥 Trận cân';
} else if (simBlowoutPctNow <= 22.0) {
bombBonus += 4;
} else if (simBlowoutPctNow >= 26.0 && p.starter) {
bombBonus -= 14;
warnTag = `⚠️ Blowout ${Math.round(simBlowoutPctNow)}%`;
}
if (catalystTag) bombBonus += 10;
if (projMinVal >= 30.0) bombBonus += 5;
} else if (sp === 'NHL') {
if (simBlowoutPctNow <= 20.0) bombBonus += 5;
if (p.pp1) bombBonus += 6;
} else if (sp === 'NFL') {
if (simBlowoutPctNow <= 18.0) bombBonus += 5;
}
const p80Score = p80Over ? 14 : (p90Over ? 8 : -6);
const sweetSpotBonus = (hitPct >= 25.0 && hitPct <= 38.0) ? 10 : ((hitPct >= 20.0 && hitPct < 25.0) ? 4 : 0);
const score = hitPct * 0.65 + p80Score + sweetSpotBonus + (hasMm ? 6 : 0) + (p.starter ? 5 : 0) + bombBonus + bonusScore;
const combinedNote = [noteTag, catalystTag].filter(Boolean).join(' · ') || clutchTag || ((p.tags || []).slice(0, 1).join(''));
lottoBombCandidates.push({
mode: 'bomb',
cat,
player: p.name,
pos: p.pos || '',
starter: !!p.starter,
projMin: projMinVal,
side: sd,
teamAbbr: sd === 'away' ? simState.activeGame.awayAbbr : simState.activeGame.homeAbbr,
gameKey: simState.selectedGameKey,
matchup: `${simState.activeGame.awayAbbr} @ ${simState.activeGame.homeAbbr}`,
metric: metricKey,
dir: 'OVER',
line,
milestoneLabel: `${milestoneInt}+ ${SHORT_METRIC[metricKey] || metricKey}`,
mean: st.mean,
p20: st.p20,
p80: st.p80,
p90: p90Val,
p80Over,
p90Over,
isOffRole: !!isOffRole,
hasCatalyst: !!catalystTag,
catalystTag,
clutchTag,
hitPct,
fairOdd,
noteTag: combinedNote,
warnTag,
score
});
};
if (sp === 'NBA' && (stats.min?.mean || 0) >= 22.0) {
const isGuardOrWing = /^(PG|SG|G|SF|F)$/i.test(p.pos || '');
const isBigOrWing = /^(C|PF|SF|F)$/i.test(p.pos || '');
const isGuardOnly = /^(PG|SG|G)$/i.test(p.pos || '');
const isBigOnly = /^(C|PF)$/i.test(p.pos || '');
const hasRebTailwind = !!(teamHasBigOut || p.bigOutRebRole || hasMismatchTag || (simState.tuners && simState.tuners.pace >= 1.03));
const simMinMeanNow = stats.min?.mean || 0;
const realBaseTpa = p.baseTpa || 0;
const realBaseMin = p.baseMin || 0;
const has3pmRole = (p.starter || realBaseMin >= 24.0) && simMinMeanNow >= 24.0;
if (has3pmRole && realBaseTpa >= 3.8) {
[
{ ln: 1.5, reqTpa: 3.8, minMean: 1.15, minP: 24.0, needStarter28: false },
{ ln: 2.5, reqTpa: 5.8, minMean: 1.85, minP: 24.0, needStarter28: false },
{ ln: 3.5, reqTpa: 7.5, minMean: 2.65, minP: 22.0, needStarter28: true },
{ ln: 4.5, reqTpa: 8.5, minMean: 3.60, minP: 20.0, needStarter28: true }
].forEach(cfg => {
if (cfg.needStarter28 && (!p.starter || realBaseMin < 28.0 || simMinMeanNow < 27.5)) return;
if (realBaseTpa >= cfg.reqTpa && (stats.tpm?.mean || 0) >= cfg.minMean && (stats.tpm?.mean || 0) < (cfg.ln + 0.2)) {
evalLotto('3PM', '3PM', 'tpm', cfg.ln, cfg.minP, 44.0, cfg.ln >= 2.5 ? 7 : 5, `${Math.ceil(cfg.ln)}+ 3PM (${realBaseTpa} 3PA)`);
}
});
}
if (p.starter && realBaseMin >= 26.0 && simMinMeanNow >= 28.0 && (stats.ast?.mean || 0) >= 6.5) {
const astMinProb = simBlowoutPctNow >= 25.0 ? 26.0 : 24.0;
[7.5, 8.5, 9.5, 10.5].forEach(ln => {
const pushA = ln - (stats.ast?.mean || 0);
if (pushA >= 0.5 && pushA <= 1.55) {
evalLotto('AST', 'AST', 'ast', ln, astMinProb, 42.0, 6, `${Math.ceil(ln)}+ AST Trần`);
}
});
}
const teamHasActiveBigV962 = simState.rosters[sd].some(op => op.status !== 'OUT' && op.name !== p.name && ((op.baseReb || 0) >= 7.5));
const baseRebNow = p.baseReb || 0;
if (isGuardOrWing && !teamHasActiveBigV962 && (!isGuardOnly || p.bigOutRebRole || baseRebNow >= 4.8) && (stats.reb?.mean || 0) >= 3.8 && (stats.reb?.mean || 0) <= 5.6) {
evalLotto('REB', 'REB', 'reb', 5.5, hasRebTailwind ? 20.0 : 23.0, 44.0, hasRebTailwind ? 9 : 4, hasRebTailwind ? '🔥 Wing 6+ REB' : 'Wing 6+ REB');
}
if ((stats.reb?.mean || 0) >= 5.5 && (stats.reb?.mean || 0) < 8.0) {
const block75Reb = (isGuardOnly && baseRebNow < 6.5) || (!isBigOnly && teamHasActiveBigV962 && baseRebNow < 6.5);
if (!block75Reb) evalLotto('REB', 'REB', 'reb', 7.5, 22.0, 40.0, 5, '8+ REB Trần');
}
if ((stats.reb?.mean || 0) >= 7.8 && (stats.reb?.mean || 0) < 10.5 && simMinMeanNow >= 26.0 && realBaseMin >= 24.0) {
const block95Reb = (isGuardOnly && baseRebNow < 8.0) || (!isBigOnly && teamHasActiveBigV962 && baseRebNow < 7.5);
if (!block95Reb) evalLotto('REB', 'REB', 'reb', 9.5, 22.0, 40.0, 5, '10+ REB Nổ');
}
const blkM = stats.blk?.mean || 0;
if ((p.baseBlk || 0) >= 2.2 && blkM >= 2.0 && simMinMeanNow >= 26.0) {
[2.5, 3.5].forEach(ln => {
if (blkM >= (ln - 1.1) && blkM < (ln + 0.15)) {
evalLotto('BLK', 'BLK', 'blk', ln, 20.0, 42.0, 5 + (isBigOnly ? 4 : 0), `✋ ${Math.ceil(ln)}+ BLK (Mùa ${(p.baseBlk || 0).toFixed(1)} BPG)`);
}
});
}
const stlM = stats.stl?.mean || 0;
if ((p.baseStl || 0) >= 1.1 || stlM >= 1.1) {
[1.5, 2.5].forEach(ln => {
if (stlM >= (ln - 0.95) && stlM < (ln + 0.15)) {
evalLotto('STL', 'STL', 'stl', ln, 18.0, 44.0, (ln >= 2.5 ? 8 : 5) + (isGuardOrWing ? 3 : 0), `⚡ ${Math.ceil(ln)}+ STL (${(p.baseStl || stlM).toFixed(1)} SPG)`);
}
});
}
const hasMm = (p.tags || []).some(tg => /Mismatch|Gánh Board|5 Hộc|HW Role/i.test(String(tg || '')));
const oppDefV99 = sd === 'away' ? (simState.tuners.homeDef || 1.0) : (simState.tuners.awayDef || 1.0);
const paceV99 = (simState.tuners && simState.tuners.pace) || 1.0;
const estGameTotalV99 = (sumA + sumH) / effSims;
const effSpreadV99 = simSpreadAbsNow;
const teamHandlerOutV99 = teamOutsNba.some(op => (op.baseAst || 0) >= 4.0 || (op.basePts || 0) >= 16.0);
const oppSideKeyV99 = sd === 'away' ? 'home' : 'away';
const oppBigOutV99 = (simState.rosters[oppSideKeyV99] || []).some(op => op.status === 'OUT' && (/^(C|PF)$/i.test(op.pos || '') || (op.baseReb || 0) >= 7.0));
if (simMinMeanNow >= 28.0 && effSpreadV99 < 11.5) {
const tpmM = stats.tpm?.mean || 0;
if (realBaseTpa >= 6.5 && tpmM >= 2.6) {
const cat3pm = (oppDefV99 <= 0.99)
? '🔥 Đối thủ thủ vòng ngoài yếu'
: (estGameTotalV99 >= 228.0 ? `🔥 Total cao (${Math.round(estGameTotalV99)})` : (hasMm ? '🔥 Mismatch' : ''));
[
{ ln: 3.5, minTpa: 6.5, minM: 2.6, maxM: 3.45 },
{ ln: 4.5, minTpa: 8.5, minM: 3.3, maxM: 4.45 }
].forEach(cfg => {
if (realBaseTpa >= cfg.minTpa && tpmM >= cfg.minM && tpmM <= cfg.maxM) {
evalBomb('3PM', '3PM', 'tpm', cfg.ln, 20.0, 42.0, 8, `🔥 Xạ thủ ${Math.ceil(cfg.ln)}+ 3PM (${realBaseTpa} 3PA)`, false, cat3pm);
}
});
}
const astM = stats.ast?.mean || 0;
const isTrueAstCreatorV99 = !!(p.isPrimaryHandler || (p.baseAst || 0) >= 5.5) && astM >= 6.5;
if (isTrueAstCreatorV99) {
const catAst = teamHandlerOutV99
? '🔥 Cầm bóng chính khác OUT'
: ((effSpreadV99 <= 6.5 && paceV99 >= 1.00) ? '🔥 Trận cân nhịp nhanh' : (hasMm ? '🔥 Mismatch Guard' : ''));
[7.5, 8.5, 9.5, 10.5, 11.5].forEach(ln => {
const pushAst = ln - astM;
if (pushAst >= 0.5 && pushAst <= 1.55) {
evalBomb('AST', 'AST', 'ast', ln, 20.0, 42.0, 7, `🎯 Nhạc trưởng ${Math.ceil(ln)}+ AST`, false, catAst);
}
});
}
const rebM = stats.reb?.mean || 0;
const teamHasActiveAlphaBigV96 = teamHasActiveBigV962;
if (rebM >= 8.5 && (isBigOnly || (!isGuardOnly && baseRebNow >= 7.5 && !teamHasActiveAlphaBigV96))) {
const catReb = oppBigOutV99
? '🔥 Trung phong đối thủ OUT'
: ((teamHasBigOut || p.bigOutRebRole) ? '🔥 Gánh Board' : ((paceV99 >= 1.01 || oppDefV99 <= 1.00 || hasMm) ? '🔥 Nhịp nhanh/Small-ball' : ''));
[9.5, 10.5, 11.5, 12.5, 13.5].forEach(ln => {
const pushReb = ln - rebM;
if (pushReb >= 0.6 && pushReb <= 2.05) {
evalBomb('REB', 'REB', 'reb', ln, 20.0, 42.0, 7, `🏀 Big REB ${Math.ceil(ln)}+`, false, catReb);
}
});
}
const blkBombM = stats.blk?.mean || 0;
const seasonBpgV99 = p.baseBlk || 0;
if (isBigOrWing && seasonBpgV99 >= 2.2 && blkBombM >= 2.0) {
const catBlk = hasMm ? '🔥 Paint Matchup' : '✋ Chuyên gia rổ';
[2.5, 3.5].forEach(ln => {
if (blkBombM >= (ln - 1.2) && blkBombM <= (ln - 0.35)) {
evalBomb('BLK', 'BLK', 'blk', ln, 18.0, 40.0, 4, `✋ Chặn ${Math.ceil(ln)}+ BLK (Mùa ${seasonBpgV99.toFixed(1)} BPG)`, false, catBlk);
}
});
}
}
} else if (sp === 'NHL' && (stats.min?.mean || 0) >= 15.0) {
const nhlEliteRole = !!(p.pp1 || p.line === 'L1' || p.line === 'L2');
if (nhlEliteRole && (p.baseSog || 0) >= 2.1) {
evalLotto('GOAL', 'GOALS', 'goals', 0.5, 26.0, 56.0, 10 + (p.pp1 ? 4 : 0), `${p.line || ''}${p.pp1 ? '·PP1' : ''} Goal Scorer`);
}
if (p.pp1 || p.line === 'L1' || (String(p.pos || '').toUpperCase() === 'D' && (p.baseSog || 0) >= 2.3)) {
evalBomb('GOAL', 'GOALS', 'goals', 0.5, 12.0, 25.0, 7, `💣 Giá cao Goal (${p.pos} ${p.line || ''})`, String(p.pos || '').toUpperCase() === 'D');
evalBomb('GOAL', 'GOALS', 'goals', 1.5, 6.0, 18.0, 9, '💣 Cú đúp 2+ Goals', false);
}
} else if (sp === 'NFL') {
const nPos = normNflPos(p.pos);
if (['RB', 'WR', 'TE', 'QB'].includes(nPos)) {
const isRushingQbTd = (nPos === 'QB') && ((p.baseRushYds || 0) >= 28 || (p.baseTd || 0) >= 0.35);
const isEliteRbTd = (nPos === 'RB') && (p.starter || (p.baseRushAtt || 0) >= 11 || (p.baseRushYds || 0) >= 48);
const isEliteRecTd = (nPos === 'WR' || nPos === 'TE') && (
(p.starter && ((p.baseRec || 0) >= 3.6 || (p.baseRecYds || 0) >= 44 || (p.baseTd || 0) >= 0.38)) ||
(p.baseTd || 0) >= 0.45
);
if (isRushingQbTd || isEliteRbTd || isEliteRecTd) {
const tdRoleLbl = isRushingQbTd ? '🔥 QB Tự Chạy TD' : (nPos === 'RB' ? '🔥 RB1 Red-Zone TD' : (nPos === 'TE' ? '🔥 TE1 End-Zone TD' : '🔥 WR1 Mục Tiêu TD'));
evalLotto('TD', 'ANYTIME_TD', 'td', 0.5, 34.0, 68.0, 12 + (p.starter ? 5 : 0) + ((p.baseTd || 0) >= 0.55 ? 6 : 0), tdRoleLbl);
}
const hasRealBombTdRole = (nPos === 'QB' && (p.baseRushYds || 0) >= 22) ||
(nPos === 'RB' && ((p.baseRushAtt || 0) >= 7 || (p.baseTd || 0) >= 0.24)) ||
((nPos === 'WR' || nPos === 'TE') && ((p.baseRec || 0) >= 2.8 || (p.baseRecYds || 0) >= 34 || (p.baseTd || 0) >= 0.26));
if (hasRealBombTdRole) {
evalBomb('TD', 'ANYTIME_TD', 'td', 0.5, 16.0, 32.0, 7, `💣 Value TD (${nPos})`, nPos === 'QB' || nPos === 'TE');
}
if ((p.baseTd || 0) >= 0.50 || (stats.td?.mean || 0) >= 0.55) {
evalBomb('TD', 'ANYTIME_TD', 'td', 1.5, 8.0, 24.0, 10, '💣 Cú đúp 2+ TDs (Chủ công)', false);
}
}
}
});
});
const pickBalancedLotto = (cands, perCatMax = 3, totalMax = 9, maxPerTeamCat = 2) => {
cands.sort((a, b) => b.score - a.score || b.hitPct - a.hitPct);
const out = [];
const seenKey = new Set();
const catCnt = {};
const teamCatCnt = {};
for (const lc of cands) {
const lk = `${normStr(lc.player)}:${lc.metric}:${lc.line}`;
if (seenKey.has(lk)) continue;
const cc = catCnt[lc.cat] || 0;
if (cc >= perCatMax) continue;
const tcKey = `${lc.teamAbbr || lc.side}:${lc.cat}`;
const tcc = teamCatCnt[tcKey] || 0;
if (tcc >= maxPerTeamCat) continue;
seenKey.add(lk);
catCnt[lc.cat] = cc + 1;
teamCatCnt[tcKey] = tcc + 1;
out.push(lc);
if (out.length >= totalMax) break;
}
return out;
};
const lottoPicks = pickBalancedLotto(lottoCandidates, 3, sp === 'NBA' ? 15 : 9, 2);
const lottoBombPicks = pickBalancedLotto(lottoBombCandidates, sp === 'NBA' ? 2 : 3, sp === 'NBA' ? 10 : 6, sp === 'NBA' ? 1 : 2);
const allOverCands = autoPicksCandidates.filter(c => c.dir === 'OVER').sort((a, b) => b.score - a.score || b.hitPct - a.hitPct);
const allUnderCands = autoPicksCandidates.filter(c => c.dir === 'UNDER').sort((a, b) => b.score - a.score || b.hitPct - a.hitPct);
const overCands = allOverCands.filter(c => !c.isMarketOnly);
const underCands = allUnderCands.filter(c => !c.isMarketOnly);
const seenAutoP = new Set();
const nflRbOverTeams = new Set();
const nflQbPassOverTeams = new Set();
const simBlowoutPctFinal = (blowouts / effSims) * 100;
const autoPicks = [];
for (const c of overCands) {
const k = normStr(c.player);
if (seenAutoP.has(k)) continue;
if (sp === 'NBA' && simBlowoutPctFinal >= 35.0 && c.isStarter) continue;
if (sp === 'NFL' && normNflPos(c.playerPos) === 'RB' && ['RUSH_YDS', 'RUSH_REC_YDS', 'RUSH_ATT'].includes(c.metric)) {
if (nflRbOverTeams.has(c.teamAbbr)) continue;
nflRbOverTeams.add(c.teamAbbr);
}
if (sp === 'NFL' && c.metric === 'PASS_YDS') {
nflQbPassOverTeams.add(c.teamAbbr);
}
seenAutoP.add(k);
autoPicks.push(c);
if (autoPicks.length >= 6) break;
}
let underCount = 0;
for (const c of underCands) {
const k = normStr(c.player);
if (seenAutoP.has(k)) continue;
if (sp === 'NFL' && ['REC_YDS', 'REC'].includes(c.metric) && nflQbPassOverTeams.has(c.teamAbbr)) continue;
seenAutoP.add(k);
autoPicks.push(c);
underCount++;
if (underCount >= 3 || autoPicks.length >= 9) break;
}
if (sp === 'NHL') {
const lineCounts = {};
autoPicks.forEach(pk => {
if (pk.dir === 'OVER' && String(pk.playerPos || '').toUpperCase() !== 'D' && /^L[12]$/.test(pk.playerLine || '')) {
const lk = `${pk.teamAbbr}:${pk.playerLine}`;
lineCounts[lk] = (lineCounts[lk] || 0) + 1;
}
});
autoPicks.forEach(pk => {
if (pk.dir === 'OVER' && String(pk.playerPos || '').toUpperCase() !== 'D' && /^L[12]$/.test(pk.playerLine || '')) {
const cnt = lineCounts[`${pk.teamAbbr}:${pk.playerLine}`] || 0;
if (cnt >= 3) pk.lineStackTag = `⚠️ Cùng ${pk.playerLine} (${cnt} người)`;
else if (cnt === 2) pk.lineStackTag = `Cùng ${pk.playerLine}`;
}
});
}
const propSummary = simState.props.map((pr, idx) => {
const vals = propBuckets[idx];
const sorted = new Float32Array(vals).sort();
const mean = vals.reduce((s, v) => s + v, 0) / effSims;
const p20 = sorted[Math.floor(effSims * 0.20)];
const p50 = sorted[Math.floor(effSims * 0.50)];
const p80 = sorted[Math.floor(effSims * 0.80)];
const hits = vals.filter(v => pr.dir === 'UNDER' ? v < pr.line : v > pr.line).length;
const hitPct = Math.round((hits / effSims) * 1000) / 10;
const cushPct = pr.dir === 'UNDER'
? (pr.line > 0 ? ((pr.line - mean) / pr.line) * 100 : 0)
: (mean > 0 ? ((mean - pr.line) / mean) * 100 : -50);
const mn = sorted[0], mx = Math.max(mn + 1, sorted[sorted.length - 1]);
const bins = Array(8).fill(0);
vals.forEach(v => { bins[Math.min(7, Math.floor(((v - mn) / (mx - mn + 0.0001)) * 8))]++; });
const maxBin = Math.max(...bins, 1);
const hist = bins.map((cnt, bi) => {
const binMid = mn + ((bi + 0.5) / 8) * (mx - mn);
return { pct: Math.round((cnt / maxBin) * 100), isHit: pr.dir === 'UNDER' ? binMid < pr.line : binMid > pr.line };
});
const greenHitReq = cProf.mode === 'safe' ? 66 : 58;
const greenCushReq = cProf.mode === 'safe' ? 16 : 9;
const insideP80Env = pr.dir === 'UNDER' ? (pr.line >= p20) : (pr.line <= p80);
let verdict = 'yellow';
if (hitPct >= greenHitReq && cushPct >= greenCushReq) verdict = 'green';
else if (hitPct < 28 || (!insideP80Env && hitPct < 44)) verdict = 'red';
return { ...pr, mean: +mean.toFixed(1), p20, p50, p80, hitPct, cushPct: Math.round(cushPct), hist, verdict };
});
let jointSgp = null;
if (propSummary.length >= 2) {
const jointHitPct = +((jointSlipHits / effSims) * 100).toFixed(1);
const indepProb = propSummary.reduce((acc, p) => acc * clamp((p.hitPct || 0) / 100, 0.001, 0.999), 1.0);
const indepHitPct = +(indepProb * 100).toFixed(1);
const corrDelta = +(jointHitPct - indepHitPct).toFixed(1);
const jProb = clamp(jointHitPct / 100, 0.001, 0.995);
const fairOddsNum = jProb >= 0.5 ? -Math.round((jProb / (1 - jProb)) * 100) : Math.round(((1 - jProb) / jProb) * 100);
const fairOddsStr = fairOddsNum > 0 ? `+${fairOddsNum}` : `${fairOddsNum}`;
jointSgp = { legCount: propSummary.length, jointHitPct, indepHitPct, corrDelta, fairOddsStr };
}
const avgAway = +(sumA / effSims).toFixed(1);
const avgHome = +(sumH / effSims).toFixed(1);
const avgSpreadHome = +(avgAway - avgHome).toFixed(1);
const sortedTots = new Float32Array(totScoresArr).sort();
const p35Tot = sortedTots[Math.floor(sortedTots.length * 0.35)] ?? (avgAway + avgHome);
const p65Tot = sortedTots[Math.floor(sortedTots.length * 0.65)] ?? (avgAway + avgHome);
const primaryMetricKey = sp === 'NBA' ? 'pts' : (sp === 'NHL' ? 'sog' : 'recYds');
let bestRep = null;
let bestRepScore = -1e9;
for (const cand of repCandidates) {
const inTotBand = (cand.total >= p35Tot && cand.total <= p65Tot);
let inBandCnt = 0, totalPlayersCnt = 0;
['away', 'home'].forEach(sd => {
(boxForecast[sd] || []).forEach(bf => {
const cRow = cand.box[sd] && cand.box[sd][bf.name];
if (!cRow) return;
const mKey = (sp === 'NFL' && bf.pos === 'QB') ? 'passYds' : ((sp === 'NFL' && bf.pos === 'RB') ? 'rushYds' : primaryMetricKey);
const st = bf.stats && bf.stats[mKey];
if (!st) return;
totalPlayersCnt++;
const val = cRow[mKey] ?? 0;
if (val >= st.p20 && val <= st.p80) inBandCnt++;
});
});
const pctInBand = totalPlayersCnt > 0 ? (inBandCnt / totalPlayersCnt) : 0.75;
const spreadErr = Math.abs((cand.awayScore - cand.homeScore) - avgSpreadHome);
const totErr = Math.abs(cand.total - (avgAway + avgHome));
const scoreRep = (inTotBand ? 40 : 0) + (pctInBand * 60) - (spreadErr * (sp === 'NHL' ? 6 : 1.1)) - (totErr * (sp === 'NHL' ? 4 : 0.6));
if (scoreRep > bestRepScore) {
bestRepScore = scoreRep;
bestRep = { awayScore: cand.awayScore, homeScore: cand.homeScore, pctInBand: Math.round(pctInBand * 100), box: cand.box };
}
}
const draftOverPool = [];
const seenDO = new Set();
for (const c of overCands) {
const k = normStr(c.player);
if (seenDO.has(k)) continue;
seenDO.add(k);
draftOverPool.push(c);
if (draftOverPool.length >= 6) break;
}
const draftUnderPool = [];
const seenDU = new Set();
for (const c of underCands) {
const k = normStr(c.player);
if (seenDU.has(k)) continue;
seenDU.add(k);
draftUnderPool.push(c);
if (draftUnderPool.length >= 6) break;
}
const draftMarketOverPool = allOverCands.slice(0, 36);
const draftMarketUnderPool = allUnderCands.slice(0, 28);
const draftMarketMixPool = [...draftMarketOverPool, ...draftMarketUnderPool];
const simBlowoutPctForDraft = +(blowouts / effSims * 100).toFixed(1);
const allDraftsV894 = {
mix: {
sharp: buildAutoDraftCleanSlipV89(draftMarketMixPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'sharp', 'mix', simBlowoutPctForDraft),
market: buildAutoDraftCleanSlipV89(draftMarketMixPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'market', 'mix', simBlowoutPctForDraft),
mainline: buildAutoDraftCleanSlipV89(autoPicks, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'mainline', 'mix', simBlowoutPctForDraft),
safe: buildAutoDraftCleanSlipV89(autoPicks, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'safe', 'mix', simBlowoutPctForDraft)
},
over: {
sharp: buildAutoDraftCleanSlipV89(draftMarketOverPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'sharp', 'over', simBlowoutPctForDraft),
market: buildAutoDraftCleanSlipV89(draftMarketOverPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'market', 'over', simBlowoutPctForDraft),
mainline: buildAutoDraftCleanSlipV89(draftOverPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'mainline', 'over', simBlowoutPctForDraft),
safe: buildAutoDraftCleanSlipV89(draftOverPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'safe', 'over', simBlowoutPctForDraft)
},
under: {
sharp: buildAutoDraftCleanSlipV89(draftMarketUnderPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'sharp', 'under', simBlowoutPctForDraft),
market: buildAutoDraftCleanSlipV89(draftMarketUnderPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'market', 'under', simBlowoutPctForDraft),
mainline: buildAutoDraftCleanSlipV89(draftUnderPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'mainline', 'under', simBlowoutPctForDraft),
safe: buildAutoDraftCleanSlipV89(draftUnderPool, playerDist, effSims, sp, simState.activeGame, simState.rosters, 'safe', 'under', simBlowoutPctForDraft)
},
shootout: buildShootoutBundleV898(playerDist, effSims, sp, simState.activeGame, simState.rosters)
};
const q1AutoDraft = sp === 'NBA' ? buildQ1AutoDraftV91(playerDist, effSims, simState.activeGame, simState.rosters, simBlowoutPctForDraft) : null;
const sgpBomb = buildSgpBombTicketV104(playerDist, effSims, sp, simState.activeGame, simState.rosters, simBlowoutPctForDraft);
let closeGameAdvisory = null;
if ((sp === 'NFL' || sp === 'NBA') && simState.activeGame) {
const gA = simState.activeGame;
const simDiffAbs = Math.abs(avgAway - avgHome);
const favSideKey = avgAway >= avgHome ? 'away' : 'home';
const favAbbr = favSideKey === 'away' ? gA.awayAbbr : gA.homeAbbr;
const dogAbbr = favSideKey === 'away' ? gA.homeAbbr : gA.awayAbbr;
const p37Ref = gA._v37Proj || null;
const modelDiffAbs = (p37Ref && typeof p37Ref.modelSpreadHome === 'number') ? Math.abs(p37Ref.modelSpreadHome) : null;
const tRef = simState.tuners || {};
const favDoubleTrap = sp === 'NFL' && (
(favSideKey === 'away' && tRef.nflOlCrisisAway && tRef.nflRunFunnelAway) ||
(favSideKey === 'home' && tRef.nflOlCrisisHome && tRef.nflRunFunnelHome)
);
const reasonsCush = [];
if (sp === 'NFL') {
if (simDiffAbs <= 3.5) reasonsCush.push(`Sim sát nút (${simDiffAbs.toFixed(1)}đ ≤ 1 FG)`);
else if (modelDiffAbs !== null && modelDiffAbs <= 2.5 && simDiffAbs <= 5.5) reasonsCush.push(`Model cực sát (${modelDiffAbs.toFixed(1)}đ)`);
if (favDoubleTrap) reasonsCush.push(`${favAbbr} dính bẫy kép OL_CRISIS + INTERIOR_RUN_FUNNEL`);
} else if (sp === 'NBA' && simDiffAbs <= 4.0) {
reasonsCush.push(`Sim sát nút (${simDiffAbs.toFixed(1)}đ)`);
}
if (reasonsCush.length) {
const padStr = sp === 'NFL' ? '+3.5' : '+4.5';
closeGameAdvisory = {
active: true,
favAbbr,
dogAbbr,
cushionStr: padStr,
favDoubleTrap,
reasons: reasonsCush,
text: `🛡️ BỌC ĐỆM ${padStr} (${reasonsCush.join(' · ')}): Ưu tiên lót Alt Spread ${favAbbr} ${padStr} hoặc ${dogAbbr} ${padStr} thay vì đánh thẳng Moneyline!`
};
}
}
simState.mcResults = {
engineTag: SIM_ENGINE_TAG,
has13Box: hasReal13BoxV112(simState.activeAiHw),
_rawScores: { away: simAwayScores, home: simHomeScores },
_playerDist: playerDist,
q1AutoDraft,
representativeRun: bestRep,
jointSgp,
nSims: effSims,
seedLocked: seedSalt === 0,
seedCode: seedNum.toString(36).toUpperCase().slice(0, 6),
awayWinPct: +(awayWins / effSims * 100).toFixed(1),
homeWinPct: +(homeWins / effSims * 100).toFixed(1),
avgAway,
avgHome,
avgSpreadHome: +(avgAway - avgHome).toFixed(1),
avgTotal: +(avgAway + avgHome).toFixed(1),
blowoutPct: +(blowouts / effSims * 100).toFixed(1),
closeGameAdvisory,
modeLabel: cProf.label,
gtdPlayers: ['away', 'home'].flatMap(sd =>
simState.rosters[sd]
.filter(p => p.status === 'GTD')
.map(p => ({ name: p.name, side: sd, teamAbbr: sd === 'away' ? simState.activeGame.awayAbbr : simState.activeGame.homeAbbr, starter: !!p.starter, basePts: Number(p.basePts || p.pts || 0) }))
),
boxForecast,
autoPicks,
rawCandidates: { over: allOverCands.slice(0, 48), under: allUnderCands.slice(0, 36) },
autoDraftSlip: allDraftsV894.mix.mainline,
autoDraftSafe: allDraftsV894.mix.safe,
autoDrafts: allDraftsV894,
sgpBomb,
lottoPicks,
lottoBombPicks,
props: propSummary,
v109: null
};
try {
if ((sp === 'NBA' || sp === 'NFL' || sp === 'NHL') && simState.activeGame) {
simState.mcResults.v109 = buildSingleGameV109Bundle(simState.mcResults, sp, simState.activeGame, playerDist, effSims);
}
} catch (v109Err) {}
const curGkOdds = simState.selectedGameKey;
if (curGkOdds && liveOddsByGame[curGkOdds] && liveOddsByGame[curGkOdds].rawPayload) {
const evalRes = evaluateLiveOddsAgainstSimsV91(liveOddsByGame[curGkOdds].rawPayload, simState.mcResults, simState.rosters, sp);
liveOddsByGame[curGkOdds].evPicks = evalRes.evPicks;
liveOddsByGame[curGkOdds].allMatched = evalRes.allMatched || [];
liveOddsByGame[curGkOdds].lookup = evalRes.lookup;
}
try {
if (simState.activeGame && !simState.activeGame._isDemo && typeof captureLayer2FromMcV105 === 'function') {
captureLayer2FromMcV105(sp, simState.activeGame, simState.mcResults, simState.rosters, simState.tuners);
}
} catch (l2Err) {}
if (!skipSave && effSims >= 1000 && simState.activeGame && !simState.activeGame._isDemo) {
saveSimSnapshotToStorage(false);
}
if (!silent) {
const mcPaneEl = document.getElementById('ckSimMcPane');
if (simState.subTab === 'mc' && mcPaneEl && mcPaneEl.style.display === 'none') {
renderAll();
} else if (simState.subTab === 'builder') {
renderBuilderTabV105();
} else if (simState.subTab === 'lotto') {
renderLottoTab();
} else {
renderMcTab();
}
if (b && b.showToast) b.showToast(`🔒 Đã chốt & lưu Box Score ${effSims.toLocaleString()} Sims (Seed #${simState.mcResults.seedCode})!`);
}
}
function runMonteCarlo(nSims = 3000, silent = false, seedSalt = 0, skipSave = false) {
if (!simState.activeGame) return;
const effSims = Math.max(1000, Number(nSims) || 3000);
const sp = simState.sport;
const seedKey = buildDeterministicSeedKey(seedSalt);
const seedNum = hashSeedStr(seedKey);
const prevRng = activeRng;
activeRng = makeMulberry32(seedNum);
try {
const ctx = initMonteCarloCtxV97(effSims, sp);
for (let i = 0; i < effSims; i++) {
stepMonteCarloSampleV97(ctx, i, sp);
}
finalizeMonteCarloV97(ctx, sp, effSims, seedNum, seedSalt, silent, skipSave);
} finally {
activeRng = prevRng;
}
}
async function runMonteCarloAsync(nSims = 3000, silent = false, seedSalt = 0, skipSave = false) {
if (!simState.activeGame) return;
const effSims = Math.max(1000, Number(nSims) || 3000);
const sp = simState.sport;
const seedKey = buildDeterministicSeedKey(seedSalt);
const seedNum = hashSeedStr(seedKey);
const prevRng = activeRng;
const simRng = makeMulberry32(seedNum);
activeRng = simRng;
try {
const ctx = initMonteCarloCtxV97(effSims, sp);
const chunkSize = 300;
for (let cStart = 0; cStart < effSims; cStart += chunkSize) {
const cEnd = Math.min(effSims, cStart + chunkSize);
activeRng = simRng;
for (let i = cStart; i < cEnd; i++) {
stepMonteCarloSampleV97(ctx, i, sp);
}
activeRng = prevRng;
if (cEnd < effSims) await new Promise(r => setTimeout(r, 0));
}
activeRng = simRng;
finalizeMonteCarloV97(ctx, sp, effSims, seedNum, seedSalt, silent, skipSave);
} finally {
activeRng = prevRng;
}
}
function initActors() {
const mkSide = (side) => {
const actives = simState.rosters[side].filter(p => p.status !== 'OUT').slice(0, 5);
const isA = side === 'away';
return actives.map((p, i) => {
const bx = isA ? 0.24 + (i % 3) * 0.08 : 0.76 - (i % 3) * 0.08;
const by = 0.20 + i * 0.15;
return { name: p.name, label: initialsOf(p.name), short: shortLastName(p.name), x: bx, y: by, tx: bx, ty: by };
});
};
simState.live.animActors = { away: mkSide('away'), home: mkSide('home') };
simState.live.ball = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, tx: 0.5, ty: 0.5, t: 1, arc: 0, kind: 'pass' };
simState.live.popups = [];
simState.live.assistLine = null;
if (simState.sport === 'NFL') { simState.live.yardLine = 25; simState.live.down = 1; simState.live.toGo = 10; }
}
function getSimTargetRow(sd, playerName) {
const bf = simState.mcResults && simState.mcResults.boxForecast && simState.mcResults.boxForecast[sd];
if (!bf) return null;
return bf.find(r => r.name === playerName) || null;
}
function resetLiveGame() {
const lv = simState.live;
if (lv.rafId) { cancelAnimationFrame(lv.rafId); lv.rafId = 0; }
const sp = simState.sport;
lv.running = false; lv.finished = false; lv.period = 1;
lv.clockSec = sp === 'NBA' ? 720 : (sp === 'NHL' ? 1200 : 900);
lv.shotClock = 24; lv.possSide = 'away';
lv.awayScore = 0; lv.homeScore = 0; lv.awayRun = 0; lv.homeRun = 0; lv.lastScorerSide = '';
lv.pbp = []; lv.shotChart = []; lv.box = { away: {}, home: {} };
const seedStr = buildDeterministicSeedKey(77) + '|live60';
lv.rng = makeMulberry32(hashSeedStr(seedStr));
const lrng = () => (lv.rng ? lv.rng() : Math.random());
const lNorm = (mean, sd) => {
let u = 0, v = 0;
while (u <= 1e-12) u = lrng();
while (v <= 1e-12) v = lrng();
return mean + Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd;
};
['away', 'home'].forEach(sd => {
simState.rosters[sd].forEach(p => {
if (isNhlGoalieObj(p, sp)) return;
lv.box[sd][p.name] = {
name: p.name, pos: p.pos, status: p.status,
min: 0, fga: 0, tpa: 0, pts: 0, reb: 0, ast: 0, tpm: 0, blk: 0, stl: 0, pf: 0,
foulBenchedPeriod: 0,
sog: 0, goals: 0,
passYds: 0, passTd: 0, passAtt: 0, passComp: 0,
rushAtt: 0, rushYds: 0, rec: 0, targets: 0, recYds: 0, td: 0, tackles: 0
};
});
});
lv.nhlState = {
budget: { away: 26, home: 26 },
periodCap: { away: [9, 9, 8], home: [9, 9, 8] },
shotsTaken: { away: 0, home: 0 },
periodShots: { away: [0, 0, 0], home: [0, 0, 0] },
goalRateScale: { away: 1.0, home: 1.0 },
targetGoals: { away: 3.0, home: 3.0 },
meltdown: { away: false, home: false }
};
lv.nbaState = {
topStarNames: { away: new Set(), home: new Set() },
primaryHandler: { away: '', home: '' }
};
lv.nflState = {
away: { nRun: 0, nPass: 0, nScramble: 0, basePassRate: 0.56, carryShare: {}, targetShare: {}, rzCarryShare: {}, rzTargetShare: {}, qbScrambleRate: 0.07 },
home: { nRun: 0, nPass: 0, nScramble: 0, basePassRate: 0.56, carryShare: {}, targetShare: {}, rzCarryShare: {}, rzTargetShare: {}, qbScrambleRate: 0.07 }
};
if (sp === 'NHL') {
const mc = simState.mcResults;
const rep = mc && mc.representativeRun;
const t = simState.tuners;
['away', 'home'].forEach(sd => {
const oppSd = sd === 'away' ? 'home' : 'away';
const sk = simState.rosters[sd].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, 'NHL'));
let muTeam = 0, rawWeightedShNum = 0;
sk.forEach(p => {
const bf = getSimTargetRow(sd, p.name);
const simSog = (bf && bf.stats && bf.stats.sog && bf.stats.sog.mean > 0) ? bf.stats.sog.mean : (p.sog || 2.0);
const simG = (bf && bf.stats && bf.stats.goals && bf.stats.goals.mean >= 0) ? bf.stats.goals.mean : (p.goals || 0.22);
muTeam += simSog;
rawWeightedShNum += Math.max(0.05, simG);
});
const rawBudget = Math.round(lNorm(muTeam, Math.max(1.2, 0.12 * muTeam)));
const lockedBudget = Math.round(clamp(rawBudget, 0.80 * muTeam, 1.25 * muTeam));
const p1 = Math.round(lockedBudget * 0.33);
const p2 = Math.round(lockedBudget * 0.34);
const p3 = Math.max(2, lockedBudget - p1 - p2);
lv.nhlState.budget[sd] = lockedBudget;
lv.nhlState.periodCap[sd] = [p1, p2, p3];
const targetG = (mc && mc.avgAway > 0 && mc.avgHome > 0)
? (sd === 'away' ? mc.avgAway : mc.avgHome)
: (sd === 'away' ? (t.awayTargetPts || 3.0) : (t.homeTargetPts || 3.0));
const oppTargetG = (mc && mc.avgAway > 0 && mc.avgHome > 0)
? (oppSd === 'away' ? mc.avgAway : mc.avgHome)
: (oppSd === 'away' ? (t.awayTargetPts || 3.0) : (t.homeTargetPts || 3.0));
lv.nhlState.targetGoals[sd] = targetG;
const oppGoalieSv = sd === 'away'
? ((t.homeGoalie && t.homeGoalie.svPct) || (t.homeGoalieInjury ? 0.892 : 0.903))
: ((t.awayGoalie && t.awayGoalie.svPct) || (t.awayGoalieInjury ? 0.892 : 0.903));
const oppGoalieInj = sd === 'away' ? !!t.homeGoalieInjury : !!t.awayGoalieInjury;
const goalieMod = clamp((1.0 + (0.903 - oppGoalieSv) * 4.6) * (oppGoalieInj ? 1.09 : 1.0), 0.74, 1.32);
const baseExpGoalsFromSkaters = Math.max(0.55, rawWeightedShNum * (lockedBudget / Math.max(12, muTeam)) * goalieMod);
lv.nhlState.goalRateScale[sd] = clamp(targetG / baseExpGoalsFromSkaters, 0.65, 2.35);
const oppGoalsRep = rep ? (sd === 'away' ? rep.homeScore : rep.awayScore) : oppTargetG;
const myGoalieInj = sd === 'away' ? !!t.awayGoalieInjury : !!t.homeGoalieInjury;
lv.nhlState.meltdown[sd] = !!(t.blowoutQ4 !== false && (
oppGoalsRep >= 5 ||
oppTargetG >= 4.2 ||
(oppTargetG - targetG) >= 1.8 ||
(myGoalieInj && lrng() < 0.30)
));
});
} else if (sp === 'NBA') {
['away', 'home'].forEach(sd => {
const act = simState.rosters[sd].filter(p => p.status !== 'OUT');
const byUsage = [...act].sort((a, b) => ((b.fga || 8) + 0.44 * (b.fta || 2)) - ((a.fga || 8) + 0.44 * (a.fta || 2)));
byUsage.slice(0, 2).forEach(p => lv.nbaState.topStarNames[sd].add(p.name));
const handler = [...act].sort((a, b) => (b.ast || 0) - (a.ast || 0))[0];
if (handler) lv.nbaState.primaryHandler[sd] = handler.name;
});
} else if (sp === 'NFL') {
['away', 'home'].forEach(sd => {
const st = lv.nflState[sd];
const act = simState.rosters[sd].filter(p => p.status !== 'OUT');
const qb = act.find(p => p.pos === 'QB');
const rbs = act.filter(p => p.pos === 'RB');
const catchers = act.filter(p => p.pos === 'WR' || p.pos === 'TE' || p.pos === 'RB');
const totRbCar = rbs.reduce((s, p) => s + Math.max(0.5, p.rushAtt || 4), 0) || 1;
const totRec = catchers.reduce((s, p) => s + Math.max(0.5, p.rec || 1.5), 0) || 1;
const qbPassAtt = qb ? Math.max(20, qb.passAtt || 32) : 32;
const teamBasePass = clamp(qbPassAtt / Math.max(45, qbPassAtt + totRbCar), 0.44, 0.68);
st.basePassRate = clamp(teamBasePass * ((simState.tuners.weatherPassMult || 1.0) / Math.max(0.8, simState.tuners.weatherRushMult || 1.0)), 0.36, 0.72);
st.qbScrambleRate = qb ? clamp(((qb.rushAtt || 3.5) / Math.max(22, qbPassAtt)) * 0.85, 0.04, 0.12) : 0.05;
rbs.forEach(p => {
st.carryShare[p.name] = Math.max(0.5, p.rushAtt || 4) / totRbCar;
});
const totRzRb = rbs.reduce((s, p) => s + Math.max(0.4, (p.td || 0.2) * 10 + (p.rushAtt || 4) * 0.4), 0) || 1;
rbs.forEach(p => {
st.rzCarryShare[p.name] = Math.max(0.4, (p.td || 0.2) * 10 + (p.rushAtt || 4) * 0.4) / totRzRb;
});
catchers.forEach(p => {
st.targetShare[p.name] = Math.max(0.5, p.rec || 1.5) / totRec;
});
const totRzTgt = catchers.reduce((s, p) => {
const rzBoost = p.pos === 'TE' ? 1.45 : (p.pos === 'WR' ? 1.15 : 0.75);
return s + Math.max(0.3, ((p.td || 0.25) * 12 + (p.rec || 2) * 0.4) * rzBoost);
}, 0) || 1;
catchers.forEach(p => {
const rzBoost = p.pos === 'TE' ? 1.45 : (p.pos === 'WR' ? 1.15 : 0.75);
st.rzTargetShare[p.name] = Math.max(0.3, ((p.td || 0.25) * 12 + (p.rec || 2) * 0.4) * rzBoost) / totRzTgt;
});
});
}
initActors();
const repNote = (simState.mcResults && simState.mcResults.representativeRun)
? ` (Hồi quy động Z-Score · Đồng bộ Seed #${simState.mcResults.seedCode})`
: '';
lv.pbp.unshift({ text: `🏟️ Sẵn sàng tip-off: ${simState.activeGame ? `${simState.activeGame.awayAbbr} @ ${simState.activeGame.homeAbbr}` : ''}${repNote} — Bấm ▶ Chạy Live!`, cls: '' });
drawCanvasFrame();
}
function fmtClock(sec) {
const s = Math.max(0, Math.floor(sec));
return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function weightedPick(arr, weightFn, rngFn = Math.random) {
if (!arr.length) return null;
const weights = arr.map(x => Math.max(0.01, weightFn(x)));
const tot = weights.reduce((a, b) => a + b, 0);
if (tot <= 0) return arr[0];
let r = rngFn() * tot;
for (let i = 0; i < arr.length; i++) {
r -= weights[i];
if (r <= 0) return arr[i];
}
return arr[arr.length - 1];
}
function addPopup(x, y, text, color) {
simState.live.popups.push({ x, y, text, color, life: 1.0 });
if (simState.live.popups.length > 10) simState.live.popups.shift();
}
function stepOneLivePlay() {
const lv = simState.live;
const g = simState.activeGame;
if (!g || lv.finished) return;
const sp = simState.sport;
const t = simState.tuners;
const lrng = () => (lv.rng ? lv.rng() : Math.random());
const lNorm = (mean, sd) => {
let u = 0, v = 0;
while (u <= 1e-12) u = lrng();
while (v <= 1e-12) v = lrng();
return mean + Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * sd;
};
const offSide = lv.possSide;
const defSide = offSide === 'away' ? 'home' : 'away';
const offAbbr = offSide === 'away' ? g.awayAbbr : g.homeAbbr;
const defAbbr = defSide === 'away' ? g.awayAbbr : g.homeAbbr;
const offRoster = simState.rosters[offSide].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, sp));
const defRoster = simState.rosters[defSide].filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, sp));
if (!offRoster.length || !defRoster.length) { lv.finished = true; return; }
const margin = Math.abs(lv.awayScore - lv.homeScore);
if (sp === 'NBA') {
const elapsed = Math.round(clamp(lNorm(14.6 / Math.max(0.82, t.pace), 2.8), 8, 22));
lv.clockSec = Math.max(0, lv.clockSec - elapsed);
lv.shotClock = Math.max(2, 24 - Math.min(20, elapsed));
const isGarbageTime = !!(t.blowoutQ4 && (
(lv.period === 3 && lv.clockSec <= 180 && margin >= 18) ||
(lv.period === 4 && lv.clockSec <= 360 && margin >= 15)
));
const isClutchTime = (lv.period >= 4 && lv.clockSec <= 300 && margin <= 5);
const pickOnCourtFive = (sd, fullAct) => {
if (isGarbageTime && fullAct.length > 5) {
return fullAct.slice(-5);
}
const eligible = fullAct.filter(p => {
const r = lv.box[sd][p.name];
if (!r) return true;
if (r.pf >= 6) return false;
if (r.foulBenchedPeriod && r.foulBenchedPeriod === lv.period) return false;
return true;
});
const pool = eligible.length >= 5 ? eligible : fullAct;
const totalElapMin = ((Math.min(lv.period, 4) - 1) * 12) + ((720 - lv.clockSec) / 60);
const gameProgress = clamp(totalElapMin / 48, 0.02, 1.0);
const ranked = [...pool].sort((a, b) => {
const ra = lv.box[sd][a.name], rb = lv.box[sd][b.name];
const ta = Math.max(10, a.min || 24), tb = Math.max(10, b.min || 24);
const defA = (ta * gameProgress) - (ra ? ra.min : 0) + (isClutchTime && a.starter ? 6.0 : 0);
const defB = (tb * gameProgress) - (rb ? rb.min : 0) + (isClutchTime && b.starter ? 6.0 : 0);
return defB - defA;
});
return ranked.slice(0, Math.min(5, ranked.length));
};
const awayOnCourt = pickOnCourtFive('away', simState.rosters.away.filter(p => p.status !== 'OUT'));
const homeOnCourt = pickOnCourtFive('home', simState.rosters.home.filter(p => p.status !== 'OUT'));
const minDelta = elapsed / 60;
awayOnCourt.forEach(p => { const r = lv.box.away[p.name]; if (r) r.min = +(r.min + minDelta).toFixed(2); });
homeOnCourt.forEach(p => { const r = lv.box.home[p.name]; if (r) r.min = +(r.min + minDelta).toFixed(2); });
const playPool = offSide === 'away' ? awayOnCourt : homeOnCourt;
const defPool = defSide === 'away' ? awayOnCourt : homeOnCourt;
const topStars = lv.nbaState.topStarNames[offSide] || new Set();
const primaryHandler = lv.nbaState.primaryHandler[offSide] || '';
const shooter = weightedPick(playPool, p => {
if (isGarbageTime && p.starter && offRoster.length > 5) return 0.001;
const r = lv.box[offSide][p.name] || { min: 0, fga: 0 };
const muMin = Math.max(10, p.min || 24);
const muFga = Math.max(2.5, p.fga || (p.pts || 10) * 0.78);
const baseRate = muFga / muMin;
const expFgaSoFar = (r.min / muMin) * muFga;
const isStar = topStars.has(p.name) || muFga >= 15.0;
let alpha = isStar ? 0.38 : (muFga <= 10.0 ? 0.60 : 0.48);
let clutchBoost = 1.0;
if (isClutchTime && isStar) alpha = 0.15;
if (isClutchTime && p.name === primaryHandler) clutchBoost = 1.20;
const revMult = dynReversionMult(r.fga || 0, expFgaSoFar, muFga, alpha, true);
return Math.max(0.02, baseRate * revMult * clutchBoost);
}, lrng);
const shooterRow = lv.box[offSide][shooter.name];
const defFactor = offSide === 'away' ? t.homeDef : t.awayDef;
const attackRight = (offSide === 'away');
const hoopX = attackRight ? 0.905 : 0.095;
const hoopY = 0.50;
const offActors = lv.animActors[offSide];
const defActors = lv.animActors[defSide];
const offSpots = attackRight
? [[0.62, 0.50], [0.71, 0.16], [0.71, 0.84], [0.83, 0.24], [0.84, 0.66]]
: [[0.38, 0.50], [0.29, 0.16], [0.29, 0.84], [0.17, 0.24], [0.16, 0.66]];
offActors.forEach((a, i) => {
const spPt = offSpots[i % offSpots.length];
a.tx = clamp(spPt[0] + (lrng() - 0.5) * 0.06, 0.08, 0.92);
a.ty = clamp(spPt[1] + (lrng() - 0.5) * 0.08, 0.12, 0.88);
});
defActors.forEach((d, i) => {
const oa = offActors[i % offActors.length];
d.tx = oa.tx + (hoopX - oa.tx) * 0.26;
d.ty = oa.ty + (hoopY - oa.ty) * 0.26;
});
const shooterActor = offActors.find(a => a.name === shooter.name) || offActors[0];
const passerCandidates = playPool.filter(p => p.name !== shooter.name);
const passer = weightedPick(passerCandidates, p => {
const r = lv.box[offSide][p.name] || { min: 0, ast: 0 };
const muMin = Math.max(10, p.min || 24);
const muAst = Math.max(0.4, p.ast || 1.5);
const baseAstRate = muAst / muMin;
const expAst = (r.min / muMin) * muAst;
const revAst = dynReversionMult(r.ast || 0, expAst, muAst, 0.50, true);
return Math.max(0.01, baseAstRate * revAst);
}, lrng);
const passerActor = offActors.find(a => passer && a.name === passer.name) || offActors[1] || shooterActor;
const roll = lrng();
const tovProb = 0.115 * defFactor;
const foulProb = (t.tightRef ? 0.145 : 0.102) * clamp((shooter.fta || 3) / 3.5, 0.72, 1.55);
const isNonThreeLive = (shooter.tpm ?? 0) <= 0.02 || (shooter.hasRealStats && (shooter.baseTpa ?? shooter.tpa ?? 0) < 0.35);
const muMinSh = Math.max(10, shooter.min || 24);
const mu3pa = isNonThreeLive ? 0 : Math.max(0.4, shooter.tpa ?? ((shooter.tpm ?? 0) * 2.7));
const base3paShare = isNonThreeLive ? 0 : clamp(mu3pa / Math.max(3, shooter.fga || 10), 0.04, 0.64);
const exp3paSoFar = ((shooterRow.min || 0) / muMinSh) * mu3pa;
const tpaShare = isNonThreeLive ? 0 : clamp(base3paShare * dynReversionMult(shooterRow.tpa || 0, exp3paSoFar, mu3pa, 0.35, true), 0.03, 0.72);
if (roll < tovProb) {
const stealer = weightedPick(defPool, p => (p.stl || 0.7) / Math.max(10, p.min || 24), lrng);
if (stealer && lv.box[defSide][stealer.name]) lv.box[defSide][stealer.name].stl += 1;
addPopup(shooterActor.tx, shooterActor.ty - 0.05, 'STEAL!', '#f87171');
lv.ball = { x: shooterActor.tx, y: shooterActor.ty, sx: shooterActor.tx, sy: shooterActor.ty, tx: defActors[0].tx, ty: defActors[0].ty, t: 0, arc: 0.04, kind: 'pass' };
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🔥 ${stealer ? stealer.name : defAbbr} (${defAbbr}) cướp bóng từ ${shooter.name}!`, cls: 'warn' });
lv.possSide = defSide;
} else if (roll < tovProb + foulProb) {
const fouler = weightedPick(defPool, p => (p.pfRate || 2.3) / Math.max(10, p.min || 24), lrng);
if (fouler && lv.box[defSide][fouler.name]) {
const fRow = lv.box[defSide][fouler.name];
fRow.pf += 1;
if ((lv.period === 1 && fRow.pf >= 2) || (lv.period === 2 && fRow.pf >= 3)) {
fRow.foulBenchedPeriod = lv.period;
}
}
const fts = (lrng() < 0.81 ? 1 : 0) + (lrng() < 0.81 ? 1 : 0);
shooterRow.pts += fts;
if (offSide === 'away') lv.awayScore += fts; else lv.homeScore += fts;
addPopup(hoopX, hoopY - 0.08, `FOUL +${fts} FT`, '#fde047');
sfx.play('foul');
const pfNum = fouler ? (lv.box[defSide][fouler.name]?.pf || 1) : 1;
const ftNote = ((lv.period === 1 && pfNum >= 2) || (lv.period === 2 && pfNum >= 3)) ? ' · Ra nghỉ tránh Foul Trouble' : '';
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 📣 Lỗi ${fouler ? fouler.name : ''} (${pfNum} PF${ftNote}) — ${shooter.name} +${fts} FT`, cls: '' });
lv.possSide = defSide;
} else {
const is3P = lrng() < tpaShare;
shooterRow.fga = (shooterRow.fga || 0) + 1;
if (is3P) shooterRow.tpa = (shooterRow.tpa || 0) + 1;
const makeProb = (is3P ? 0.370 : 0.530) / Math.pow(defFactor, 0.65);
const made = lrng() < makeProb;
lv.ball = { x: shooterActor.tx, y: shooterActor.ty, sx: shooterActor.tx, sy: shooterActor.ty, tx: hoopX, ty: hoopY, t: 0, arc: is3P ? 0.18 : 0.11, kind: 'shot' };
lv.shotChart.push({ x: shooterActor.tx, y: shooterActor.ty, made, is3P, side: offSide });
if (lv.shotChart.length > 48) lv.shotChart.shift();
if (made) {
const ptsAdd = is3P ? 3 : 2;
shooterRow.pts += ptsAdd;
if (is3P) shooterRow.tpm += 1;
if (offSide === 'away') {
lv.awayScore += ptsAdd;
lv.awayRun = lv.lastScorerSide === 'away' ? lv.awayRun + ptsAdd : ptsAdd;
lv.homeRun = 0; lv.lastScorerSide = 'away';
} else {
lv.homeScore += ptsAdd;
lv.homeRun = lv.lastScorerSide === 'home' ? lv.homeRun + ptsAdd : ptsAdd;
lv.awayRun = 0; lv.lastScorerSide = 'home';
}
let astTxt = '';
const posAssistProb = is3P ? 0.80 : (/^(C|PF)$/i.test(shooter.pos || '') ? 0.68 : 0.48);
if (passer && lrng() < posAssistProb) {
lv.box[offSide][passer.name].ast += 1;
astTxt = ` (AST: ${passer.name})`;
lv.assistLine = { x1: passerActor.tx, y1: passerActor.ty, x2: shooterActor.tx, y2: shooterActor.ty, life: 1.0 };
}
addPopup(hoopX, hoopY - 0.08, is3P ? 'SWISH! +3' : 'BUCKET +2', is3P ? '#4ade80' : '#fef08a');
sfx.play(is3P ? 'score3' : 'score2');
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🏀 ${shooter.name} (${offAbbr}) ${is3P ? 'ném 3 điểm!' : 'ghi 2đ'}${astTxt} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: is3P ? 'hot' : '' });
lv.possSide = defSide;
} else {
if (!is3P && lrng() < 0.13) {
const blocker = weightedPick(defPool, p => (p.blk || 0.35) / Math.max(10, p.min || 24), lrng);
if (blocker && lv.box[defSide][blocker.name]) lv.box[defSide][blocker.name].blk += 1;
addPopup(hoopX, hoopY - 0.06, 'BLOCK! ✋', '#38bdf8');
}
const offReb = lrng() < 0.24;
const rebSide = offReb ? offSide : defSide;
const rebPool = offReb ? playPool : defPool;
const rebounder = weightedPick(rebPool, p => {
const r = lv.box[rebSide][p.name] || { min: 0, reb: 0 };
const muMin = Math.max(10, p.min || 24);
const muReb = Math.max(1.0, p.reb || 3.0);
const baseRebRate = muReb / muMin;
const expReb = (r.min / muMin) * muReb;
const revReb = dynReversionMult(r.reb || 0, expReb, muReb, 0.50, true);
return Math.max(0.01, baseRebRate * revReb);
}, lrng);
if (rebounder && lv.box[rebSide][rebounder.name]) lv.box[rebSide][rebounder.name].reb += 1;
addPopup(hoopX, hoopY + 0.08, offReb ? 'OREB!' : 'REB!', '#7dd3fc');
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ${shooter.name} ném hụt — ${rebounder ? rebounder.name : ''} (${rebSide === 'away' ? g.awayAbbr : g.homeAbbr}) bắt ${offReb ? 'OREB' : 'REB'}`, cls: '' });
lv.possSide = offReb ? offSide : defSide;
}
}
if (lv.clockSec <= 0) {
if (lv.period < 4) {
lv.period += 1; lv.clockSec = 720;
lv.pbp.unshift({ text: `🔔 Bắt đầu Hiệp ${lv.period} — ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
} else if (lv.awayScore === lv.homeScore) {
lv.period += 1; lv.clockSec = 300;
lv.pbp.unshift({ text: `🔥 HÒA! Bước vào OT (${lv.awayScore}-${lv.homeScore})`, cls: 'hot' });
} else {
lv.finished = true; lv.running = false;
lv.pbp.unshift({ text: `🏁 HẾT GIỜ! ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
saveSimSnapshotToStorage(false);
}
}
} else if (sp === 'NHL') {
const nSt = lv.nhlState;
const pIdx = Math.min(2, Math.max(0, lv.period - 1));
const awaySk = simState.rosters.away.filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, 'NHL'));
const homeSk = simState.rosters.home.filter(p => p.status !== 'OUT' && !isNhlGoalieObj(p, 'NHL'));
const getEffectivePeriodCap = (sd) => {
const baseCap = nSt.periodCap[sd][pIdx] || 8;
if (lv.period !== 3) return baseCap;
const lead = sd === 'away' ? (lv.awayScore - lv.homeScore) : (lv.homeScore - lv.awayScore);
if (lead >= 3) return Math.max(3, Math.round(baseCap * 0.70));
if (lead <= -2) return Math.round(baseCap * 1.14);
return baseCap;
};
const awayRem = Math.max(0, getEffectivePeriodCap('away') - nSt.periodShots.away[pIdx]);
const homeRem = Math.max(0, getEffectivePeriodCap('home') - nSt.periodShots.home[pIdx]);
let activeSide = offSide;
if (awayRem === 0 && homeRem > 0) activeSide = 'home';
else if (homeRem === 0 && awayRem > 0) activeSide = 'away';
else if (awayRem > 0 && homeRem > 0) {
activeSide = lrng() < (awayRem / (awayRem + homeRem)) ? 'away' : 'home';
}
const actDefSide = activeSide === 'away' ? 'home' : 'away';
const actOffAbbr = activeSide === 'away' ? g.awayAbbr : g.homeAbbr;
const skatersOff = activeSide === 'away' ? awaySk : homeSk;
const totRemThisPeriod = Math.max(1, awayRem + homeRem);
const targetStepSec = lv.clockSec / Math.max(1, totRemThisPeriod);
const elapsed = Math.min(lv.clockSec, Math.max(12, Math.round(lNorm(targetStepSec, targetStepSec * 0.18))));
lv.clockSec = Math.max(0, lv.clockSec - elapsed);
const elapsedTotalSec = ((Math.min(lv.period, 3) - 1) * 1200) + (1200 - lv.clockSec);
const progressP = clamp(elapsedTotalSec / 3600, 0.03, 1.0);
const myLead = activeSide === 'away' ? (lv.awayScore - lv.homeScore) : (lv.homeScore - lv.awayScore);
const shooter = weightedPick(skatersOff, p => {
const bf = getSimTargetRow(activeSide, p.name);
const muSog = (bf && bf.stats && bf.stats.sog && bf.stats.sog.mean > 0) ? bf.stats.sog.mean : Math.max(0.4, p.sog || 1.8);
const curSog = (lv.box[activeSide][p.name] && lv.box[activeSide][p.name].sog) || 0;
const isD = String(p.pos || '').toUpperCase() === 'D';
const isL1 = !isD && (p.line === 'L1');
let scriptMult = 1.0;
if (lv.period === 3 && myLead >= 3 && isL1) scriptMult = 0.52;
else if (lv.period === 3 && myLead <= -2 && isD) scriptMult = 1.30;
const revMult = dynReversionMult(curSog, progressP * muSog, muSog, 0.45, false);
return Math.max(0.02, muSog * scriptMult * revMult);
}, lrng);
const sRow = lv.box[activeSide][shooter.name];
nSt.shotsTaken[activeSide] += 1;
nSt.periodShots[activeSide][pIdx] += 1;
const toiStep = elapsed / 60;
const creditToi = (sd, list) => {
list.forEach(p => {
const r = lv.box[sd][p.name];
if (r) r.min = +(r.min + toiStep * ((p.min || 17) / 60)).toFixed(1);
});
};
creditToi('away', awaySk);
creditToi('home', homeSk);
const attackRight = activeSide === 'away';
const netX = attackRight ? 0.90 : 0.10;
const offActors = lv.animActors[activeSide];
const defActors = lv.animActors[actDefSide];
offActors.forEach((a, i) => { a.tx = attackRight ? 0.62 + (i % 3) * 0.09 : 0.38 - (i % 3) * 0.09; a.ty = 0.22 + i * 0.14; });
defActors.forEach((d, i) => { d.tx = attackRight ? 0.76 + (i % 2) * 0.07 : 0.24 - (i % 2) * 0.07; d.ty = 0.25 + i * 0.12; });
const act = offActors.find(a => a.name === shooter.name) || offActors[0];
lv.ball = { x: act.tx, y: act.ty, sx: act.tx, sy: act.ty, tx: netX, ty: 0.5, t: 0, arc: 0.02, kind: 'shot' };
sRow.sog += 1;
const isDShooter = String(shooter.pos || '').toUpperCase() === 'D';
const oppGoalieSv = activeSide === 'away'
? ((t.homeGoalie && t.homeGoalie.svPct) || (t.homeGoalieInjury ? 0.892 : 0.903))
: ((t.awayGoalie && t.awayGoalie.svPct) || (t.awayGoalieInjury ? 0.892 : 0.903));
const oppGoalieInj = activeSide === 'away' ? !!t.homeGoalieInjury : !!t.awayGoalieInjury;
const goalieMod = clamp((1.0 + (0.903 - oppGoalieSv) * 4.6) * (oppGoalieInj ? 1.09 : 1.0), 0.74, 1.32);
const isOppMeltdown = !!nSt.meltdown[actDefSide];
const isEmptyNetSpot = (lv.period === 3 && lv.clockSec <= 135 && (myLead === 1 || myLead === 2));
const bfShooter = getSimTargetRow(activeSide, shooter.name);
const muG = (bfShooter && bfShooter.stats && bfShooter.stats.goals) ? bfShooter.stats.goals.mean : (shooter.goals || 0.20);
const muS = (bfShooter && bfShooter.stats && bfShooter.stats.sog && bfShooter.stats.sog.mean > 0) ? bfShooter.stats.sog.mean : (shooter.sog || 2.0);
const rawPlayerSh = Math.max(0.03, muG / Math.max(0.9, muS));
const sideGoalScale = (nSt.goalRateScale && nSt.goalRateScale[activeSide]) || 1.0;
const myTargetG = (nSt.targetGoals && nSt.targetGoals[activeSide]) || 3.0;
const myCurGoals = activeSide === 'away' ? lv.awayScore : lv.homeScore;
const goalPaceRev = clamp(Math.exp(-0.28 * (myCurGoals - progressP * myTargetG)), 0.55, 1.85);
const shLo = isDShooter ? 0.025 : 0.04;
const shHi = isEmptyNetSpot ? 0.34 : (isDShooter ? (isOppMeltdown ? 0.16 : 0.11) : ((isOppMeltdown || sideGoalScale > 1.25) ? 0.29 : 0.22));
const repeatGoalBrake = (isDShooter && sRow.goals >= 1) ? 0.45 : (sRow.goals >= 2 ? 0.62 : 1.0);
const goalProb = clamp(rawPlayerSh * goalieMod * sideGoalScale * goalPaceRev * (isOppMeltdown ? 1.22 : 1.0) * (isEmptyNetSpot ? 1.85 : 1.0) * repeatGoalBrake, shLo, shHi);
if (lrng() < goalProb) {
sRow.goals += 1; sRow.pts += 1;
if (activeSide === 'away') lv.awayScore += 1; else lv.homeScore += 1;
const helper = weightedPick(skatersOff.filter(p => p.name !== shooter.name), p => {
const r = lv.box[activeSide][p.name] || { ast: 0 };
const isDHelper = String(p.pos || '').toUpperCase() === 'D';
const roleMult = isDHelper ? (isNhlOffPp1D(p) ? 1.05 : (p.line === 'D2' ? 0.50 : 0.65)) : ((!isDShooter && p.line === shooter.line) ? 1.35 : 1.05);
const muA = Math.max(0.08, (p.ast || 0.20) * roleMult);
return muA * dynReversionMult(r.ast, progressP * muA, muA, 0.40, false);
}, lrng);
let aTxt = '';
if (helper && lrng() < 0.85) { lv.box[activeSide][helper.name].ast += 1; lv.box[activeSide][helper.name].pts += 1; aTxt = ` (A: ${helper.name})`; }
addPopup(netX, 0.42, isEmptyNetSpot ? 'EMPTY NET! 🚨' : 'GOAL! 🚨', '#4ade80');
sfx.play('goal');
lv.pbp.unshift({ text: `[P${lv.period} ${fmtClock(lv.clockSec)}] 🚨 ${isEmptyNetSpot ? 'EN GOAL! ' : 'GOAL! '}${shooter.name} (${actOffAbbr}) ghi bàn${aTxt} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
} else {
addPopup(netX, 0.46, 'SOG / SAVE', '#7dd3fc');
lv.pbp.unshift({ text: `[P${lv.period} ${fmtClock(lv.clockSec)}] 🏒 ${shooter.name} (${actOffAbbr}) sút trúng đích (${sRow.sog} SOG)`, cls: '' });
}
const nextAwayRem = Math.max(0, getEffectivePeriodCap('away') - nSt.periodShots.away[pIdx]);
const nextHomeRem = Math.max(0, getEffectivePeriodCap('home') - nSt.periodShots.home[pIdx]);
lv.possSide = (nextAwayRem + nextHomeRem > 0)
? (lrng() < (nextAwayRem / (nextAwayRem + nextHomeRem)) ? 'away' : 'home')
: actDefSide;
if (lv.clockSec <= 0 || (lv.period <= 3 && nextAwayRem === 0 && nextHomeRem === 0)) {
lv.clockSec = 0;
if (lv.period < 3) {
lv.period += 1; lv.clockSec = 1200;
lv.pbp.unshift({ text: `🔔 Hiệp ${lv.period} — ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
} else if (lv.awayScore === lv.homeScore) {
lv.period += 1; lv.clockSec = 300;
nSt.periodCap.away[2] += 3; nSt.periodCap.home[2] += 3;
lv.pbp.unshift({ text: `🔥 Overtime (${lv.awayScore}-${lv.homeScore})`, cls: 'hot' });
} else {
lv.finished = true; lv.running = false;
lv.pbp.unshift({ text: `🏁 HẾT GIỜ NHL! ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
saveSimSnapshotToStorage(false);
}
}
} else {
const st = lv.nflState[offSide];
const elapsed = Math.round(clamp(lNorm(37 / Math.max(0.85, t.pace), 8.5), 16, 56));
lv.clockSec = Math.max(0, lv.clockSec - elapsed);
const qb = offRoster.find(p => p.pos === 'QB') || offRoster[0];
const rbs = offRoster.filter(p => p.pos === 'RB');
const catchers = offRoster.filter(p => p.pos === 'WR' || p.pos === 'TE' || p.pos === 'RB');
const lbs = defRoster.filter(p => p.pos === 'LB' || p.pos === 'DB' || p.pos === 'S' || p.pos === 'CB');
const offScore = offSide === 'away' ? lv.awayScore : lv.homeScore;
const oppScore = offSide === 'away' ? lv.homeScore : lv.awayScore;
const scoreDeficit = oppScore - offScore;
const betaQ = lv.period === 4 ? 0.020 : (lv.period === 3 ? 0.014 : 0.007);
const downPassAdj = (lv.down === 3 && lv.toGo >= 6) ? 0.14 : ((lv.down === 3 && lv.toGo <= 2) ? -0.14 : 0);
const pPass = clamp(st.basePassRate + betaQ * scoreDeficit + downPassAdj, 0.28, 0.82);
const isPassCall = lrng() < pPass;
const isRedZone = lv.yardLine >= 80;
const losX = 0.12 + (lv.yardLine / 100) * 0.76;
let gained = 0, playDesc = '', isPassPlayResult = false;
let playActor = null;
if (isPassCall && qb) {
const qbRow = lv.box[offSide][qb.name];
const totalPassCalls = Math.max(1, st.nPass + st.nScramble);
const expScrambles = st.qbScrambleRate * totalPassCalls;
const scrMult = dynReversionMult(st.nScramble, expScrambles, Math.max(1.5, qb.rushAtt || 3.5), 0.50, true);
const isQbScramble = lrng() < clamp(st.qbScrambleRate * scrMult, 0.02, 0.18);
if (isQbScramble) {
st.nScramble += 1;
gained = Math.max(-1, Math.min(100 - lv.yardLine, Math.round(lNorm(6.2, 4.2))));
qbRow.rushAtt += 1; qbRow.rushYds += gained;
playActor = qb;
const tackler = lbs.length ? weightedPick(lbs, p => p.tackles || 5, lrng) : null;
if (tackler && lv.box[defSide][tackler.name]) lv.box[defSide][tackler.name].tackles += 1;
lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: clamp(losX + gained * 0.0076, 0.12, 0.92), ty: 0.35 + lrng() * 0.3, t: 0, arc: 0.02, kind: 'pass' };
playDesc = `⚡ QB Scramble: ${qb.name} (${offAbbr}) tự chạy +${gained} yds`;
addPopup(lv.ball.tx, 0.42, `SCRAMBLE +${gained}`, '#fbbf24');
} else {
st.nPass += 1;
isPassPlayResult = true;
qbRow.passAtt += 1;
const shareMap = isRedZone ? st.rzTargetShare : st.targetShare;
const target = weightedPick(catchers, p => {
const sh = shareMap[p.name] || (1 / Math.max(1, catchers.length));
const muTgt = Math.max(1.5, (p.rec || 2.5) * 1.45);
const actualTgt = (lv.box[offSide][p.name] && lv.box[offSide][p.name].targets) || 0;
const expTgt = (st.targetShare[p.name] || sh) * st.nPass;
const isPrimary = (p.pos === 'WR' || p.pos === 'TE') && (st.targetShare[p.name] || 0) >= 0.22;
const alpha = isPrimary ? 0.42 : 0.55;
const revT = isRedZone ? 1.0 : dynReversionMult(actualTgt, expTgt, muTgt, alpha, true);
return Math.max(0.01, sh * revT);
}, lrng) || offRoster[0];
const tRow = lv.box[offSide][target.name];
if (tRow) tRow.targets = (tRow.targets || 0) + 1;
playActor = target;
if (lrng() < clamp(0.64 * (t.weatherPassMult || 1.0), 0.44, 0.76)) {
const avgYpr = target.rec > 0 ? clamp((target.recYds || 40) / Math.max(1, target.rec), 6.5, 16.5) : 11.0;
gained = Math.max(1, Math.min(100 - lv.yardLine, Math.round(lNorm(avgYpr * (t.weatherPassMult || 1.0), 6.2))));
qbRow.passComp += 1; qbRow.passYds += gained;
if (tRow) { tRow.rec += 1; tRow.recYds += gained; }
const tackler = lbs.length ? weightedPick(lbs, p => p.tackles || 5, lrng) : null;
if (tackler && lv.box[defSide][tackler.name]) lv.box[defSide][tackler.name].tackles += 1;
lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: Math.min(0.92, losX + gained * 0.0076), ty: 0.25 + lrng() * 0.5, t: 0, arc: 0.16, kind: 'shot' };
playDesc = `🏈 ${qb.name} → ${target.name} +${gained} yds (${offAbbr})${isRedZone ? ' [RZ]' : ''}`;
addPopup(lv.ball.tx, lv.ball.ty - 0.06, `+${gained} YDS`, '#fef08a');
} else {
lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: Math.min(0.90, losX + 0.12), ty: 0.2 + lrng() * 0.6, t: 0, arc: 0.15, kind: 'shot' };
playDesc = `${qb.name} ném trượt ${target.name}`;
addPopup(losX + 0.08, 0.44, 'INCOMP', '#fca5a5');
}
}
} else {
st.nRun += 1;
const shareMap = isRedZone ? st.rzCarryShare : st.carryShare;
const runner = (rbs.length ? weightedPick(rbs, p => {
const sh = shareMap[p.name] || (1 / rbs.length);
const muCar = Math.max(2.0, p.rushAtt || 8);
const actualCar = (lv.box[offSide][p.name] && lv.box[offSide][p.name].rushAtt) || 0;
const expCar = (st.carryShare[p.name] || sh) * st.nRun;
const revC = isRedZone ? 1.0 : dynReversionMult(actualCar, expCar, muCar, 0.60, true);
return Math.max(0.01, sh * revC);
}, lrng) : qb) || offRoster[0];
const ypc = runner.rushAtt > 0 ? clamp((runner.rushYds || 40) / Math.max(1, runner.rushAtt), 3.3, 5.6) : 4.4;
gained = Math.max(-2, Math.min(100 - lv.yardLine, Math.round(lNorm(ypc * (t.weatherRushMult || 1.0), 3.3))));
const rRow = lv.box[offSide][runner.name];
rRow.rushAtt += 1; rRow.rushYds += gained;
playActor = runner;
const tackler = lbs.length ? weightedPick(lbs, p => p.tackles || 5, lrng) : null;
if (tackler && lv.box[defSide][tackler.name]) lv.box[defSide][tackler.name].tackles += 1;
lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: clamp(losX + gained * 0.0076, 0.12, 0.92), ty: 0.42 + lrng() * 0.16, t: 0, arc: 0.02, kind: 'pass' };
playDesc = `🏃 ${runner.name} (${offAbbr}) chạy +${gained} yds${isRedZone ? ' [RZ]' : ''}`;
addPopup(lv.ball.tx, 0.44, `RUSH ${gained >= 0 ? '+' : ''}${gained}`, '#7dd3fc');
}
lv.yardLine = clamp(lv.yardLine + gained, 1, 100);
if (lv.yardLine >= 100) {
if (offSide === 'away') lv.awayScore += 7; else lv.homeScore += 7;
if (isPassPlayResult && qb) lv.box[offSide][qb.name].passTd += 1;
let scorer = playActor || (isPassPlayResult ? catchers[0] : rbs[0]) || offRoster[0];
if (scorer && lv.box[offSide][scorer.name] && lv.box[offSide][scorer.name].td >= 2 && lrng() < 0.55) {
const altPool = (isPassPlayResult ? catchers : rbs).filter(p => p.name !== scorer.name);
if (altPool.length) scorer = weightedPick(altPool, p => (p.td || 0.2) + 0.1, lrng) || scorer;
}
if (scorer && lv.box[offSide][scorer.name]) lv.box[offSide][scorer.name].td += 1;
addPopup(0.88, 0.45, 'TOUCHDOWN +7! 🔥', '#4ade80');
sfx.play('td');
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🔥 TD ${offAbbr}! ${playDesc} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
lv.possSide = defSide; lv.yardLine = 25; lv.down = 1; lv.toGo = 10;
} else {
lv.toGo -= gained;
if (lv.toGo <= 0) { lv.down = 1; lv.toGo = Math.min(10, 100 - lv.yardLine); lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ✅ 1ST DOWN! ${playDesc}`, cls: '' }); }
else {
lv.down += 1;
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ${playDesc} (${lv.down}&${lv.toGo})`, cls: '' });
if (lv.down > 4) {
if (lv.yardLine >= 64 && lrng() < 0.78) {
if (offSide === 'away') lv.awayScore += 3; else lv.homeScore += 3;
addPopup(0.84, 0.50, 'FG GOOD +3!', '#fef08a');
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🎯 FG +3 ${offAbbr}! · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
} else {
lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 👟 ${offAbbr} Punt chuyển quyền bóng cho ${defAbbr}`, cls: '' });
}
lv.possSide = defSide; lv.yardLine = 25; lv.down = 1; lv.toGo = 10;
}
}
}
if (lv.clockSec <= 0) {
if (lv.period < 4) { lv.period += 1; lv.clockSec = 900; lv.pbp.unshift({ text: `🔔 Sang Q${lv.period} — ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' }); }
else { lv.finished = true; lv.running = false; lv.pbp.unshift({ text: `🏁 HẾT GIỜ NFL! ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' }); saveSimSnapshotToStorage(false); }
}
}
if (lv.pbp.length > 35) lv.pbp.length = 35;
updateLiveDomFast();
}
function drawCanvasFrame() {
const cv = document.getElementById('ckSimCanvasV88');
if (!cv) return;
const ctx = cv.getContext('2d');
if (!ctx) return;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const rect = cv.getBoundingClientRect();
const w = Math.max(300, Math.round(rect.width || 560));
const h = Math.max(180, Math.round(rect.height || 330));
if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
}
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const sp = simState.sport;
const g = simState.activeGame || { awayAbbr: 'AWY', homeAbbr: 'HME' };
const cAway = teamColor(sp, g.awayAbbr, '#38bdf8');
const cHome = teamColor(sp, g.homeAbbr, '#fbbf24');
const lv = simState.live;
if (sp === 'NBA') {
const grad = ctx.createLinearGradient(0, 0, 0, h);
grad.addColorStop(0, '#c28b52'); grad.addColorStop(0.5, '#d49d63'); grad.addColorStop(1, '#b67d44');
ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
ctx.strokeStyle = 'rgba(92,48,16,0.12)'; ctx.lineWidth = 1;
for (let y = 0; y < h; y += 14) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
ctx.fillStyle = 'rgba(127,29,29,0.58)';
ctx.fillRect(w * 0.04, h * 0.34, w * 0.16, h * 0.32);
ctx.fillRect(w * 0.80, h * 0.34, w * 0.16, h * 0.32);
ctx.strokeStyle = 'rgba(255,250,235,0.88)'; ctx.lineWidth = 2;
ctx.strokeRect(w * 0.04, h * 0.05, w * 0.92, h * 0.90);
ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.05); ctx.lineTo(w * 0.5, h * 0.95); ctx.stroke();
ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, h * 0.15, 0, Math.PI * 2); ctx.stroke();
ctx.beginPath(); ctx.arc(w * 0.095, h * 0.5, h * 0.37, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
ctx.beginPath(); ctx.arc(w * 0.905, h * 0.5, h * 0.37, Math.PI * 0.58, Math.PI * 1.42); ctx.stroke();
ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.arc(w * 0.095, h * 0.5, 6, 0, Math.PI * 2); ctx.stroke();
ctx.beginPath(); ctx.arc(w * 0.905, h * 0.5, 6, 0, Math.PI * 2); ctx.stroke();
lv.shotChart.forEach(s => {
ctx.beginPath(); ctx.arc(s.x * w, s.y * h, 3.2, 0, Math.PI * 2);
ctx.fillStyle = s.made ? 'rgba(74,222,128,0.82)' : 'rgba(248,113,113,0.58)'; ctx.fill();
});
} else if (sp === 'NHL') {
const grad = ctx.createLinearGradient(0, 0, 0, h);
grad.addColorStop(0, '#dbeafe'); grad.addColorStop(0.5, '#eff6ff'); grad.addColorStop(1, '#cbd5e1');
ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
ctx.beginPath(); ctx.moveTo(w * 0.33, 0); ctx.lineTo(w * 0.33, h); ctx.stroke();
ctx.beginPath(); ctx.moveTo(w * 0.67, 0); ctx.lineTo(w * 0.67, h); ctx.stroke();
ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.6;
[[0.22, 0.28], [0.22, 0.72], [0.78, 0.28], [0.78, 0.72], [0.5, 0.5]].forEach(([cx, cy]) => {
ctx.beginPath(); ctx.arc(w * cx, h * cy, h * 0.13, 0, Math.PI * 2); ctx.stroke();
});
ctx.fillStyle = 'rgba(56,189,248,0.45)';
ctx.beginPath(); ctx.arc(w * 0.09, h * 0.5, 16, -Math.PI / 2, Math.PI / 2); ctx.fill();
ctx.beginPath(); ctx.arc(w * 0.91, h * 0.5, 16, Math.PI / 2, -Math.PI / 2); ctx.fill();
} else {
ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, w, h);
for (let i = 0; i < 10; i++) {
ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
ctx.fillRect(w * (0.12 + i * 0.076), 0, w * 0.076, h);
}
ctx.fillStyle = cAway; ctx.globalAlpha = 0.65; ctx.fillRect(0, 0, w * 0.12, h);
ctx.fillStyle = cHome; ctx.fillRect(w * 0.88, 0, w * 0.12, h); ctx.globalAlpha = 1;
ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.5;
for (let i = 0; i <= 10; i++) { const x = w * (0.12 + i * 0.076); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
const losX = w * (0.12 + (lv.yardLine / 100) * 0.76);
const fdX = w * (0.12 + (Math.min(100, lv.yardLine + lv.toGo) / 100) * 0.76);
ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(losX, 0); ctx.lineTo(losX, h); ctx.stroke();
ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fdX, 0); ctx.lineTo(fdX, h); ctx.stroke();
}
ctx.fillStyle = sp === 'NHL' ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)';
ctx.font = '900 18px system-ui, sans-serif'; ctx.textAlign = 'center';
ctx.fillText(`${g.awayAbbr} @ ${g.homeAbbr}`, w * 0.5, h * 0.52);
if (lv.assistLine && lv.assistLine.life > 0) {
ctx.save();
ctx.strokeStyle = `rgba(254,240,138,${lv.assistLine.life.toFixed(2)})`;
ctx.lineWidth = 2.2; ctx.setLineDash([5, 4]);
ctx.beginPath(); ctx.moveTo(lv.assistLine.x1 * w, lv.assistLine.y1 * h); ctx.lineTo(lv.assistLine.x2 * w, lv.assistLine.y2 * h); ctx.stroke();
ctx.restore();
}
if (sp !== 'NFL') {
const drawActor = (a, col) => {
const px = a.x * w, py = a.y * h;
ctx.beginPath(); ctx.arc(px, py, 10.5, 0, Math.PI * 2);
ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
ctx.fillStyle = '#ffffff'; ctx.font = '900 8.5px system-ui, sans-serif';
ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.label, px, py);
};
lv.animActors.away.forEach(a => drawActor(a, cAway));
lv.animActors.home.forEach(a => drawActor(a, cHome));
}
const bObj = lv.ball;
const bt = clamp(bObj.t, 0, 1);
const bx = (bObj.sx + (bObj.tx - bObj.sx) * bt) * w;
const by = (bObj.sy + (bObj.ty - bObj.sy) * bt - Math.sin(bt * Math.PI) * bObj.arc) * h;
ctx.beginPath(); ctx.arc(bx, by, sp === 'NHL' ? 4.5 : 6.2, 0, Math.PI * 2);
ctx.fillStyle = sp === 'NHL' ? '#0f172a' : (sp === 'NFL' ? '#92400e' : '#f97316');
ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
lv.popups.forEach(pp => {
ctx.save(); ctx.globalAlpha = clamp(pp.life, 0, 1);
ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillText(pp.text, pp.x * w + 1, pp.y * h + 1);
ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x * w, pp.y * h);
ctx.restore();
});
}
function liveRafLoop(nowMs) {
const lv = simState.live;
if (!lv.running) { lv.rafId = 0; return; }
const dt = lv.lastTickMs ? Math.min(80, nowMs - lv.lastTickMs) : 16;
lv.lastTickMs = nowMs;
const lerp = Math.min(1, dt * 0.009 * Math.max(1, lv.speed * 0.6));
['away', 'home'].forEach(sd => {
lv.animActors[sd].forEach(a => { a.x += (a.tx - a.x) * lerp; a.y += (a.ty - a.y) * lerp; });
});
lv.ball.t = Math.min(1, lv.ball.t + dt * 0.0028 * Math.max(1, lv.speed * 0.7));
if (lv.assistLine) lv.assistLine.life = Math.max(0, lv.assistLine.life - dt * 0.0014);
lv.popups.forEach(p => { p.y -= dt * 0.00008; p.life -= dt * 0.0011; });
lv.popups = lv.popups.filter(p => p.life > 0.02);
const playInterval = lv.speed === 5 ? 160 : (lv.speed === 2 ? 480 : 950);
lv.playAccumMs += dt;
if (lv.playAccumMs >= playInterval) { lv.playAccumMs = 0; stepOneLivePlay(); }
drawCanvasFrame();
if (lv.running) lv.rafId = requestAnimationFrame(liveRafLoop);
}
function toggleLivePlay() {
const lv = simState.live;
if (lv.finished) resetLiveGame();
lv.running = !lv.running;
const btn = document.getElementById('ckSimPlayBtn');
if (btn) btn.textContent = lv.running ? '⏸ Tạm Dừng' : '▶ Chạy Live';
if (lv.running) {
lv.lastTickMs = performance.now(); lv.playAccumMs = 999;
lv.rafId = requestAnimationFrame(liveRafLoop);
} else {
if (lv.rafId) { cancelAnimationFrame(lv.rafId); lv.rafId = 0; }
saveSimSnapshotToStorage(false);
}
}
function simInstantFinish() {
const lv = simState.live;
if (lv.finished) resetLiveGame();
lv.running = false;
if (lv.rafId) { cancelAnimationFrame(lv.rafId); lv.rafId = 0; }
let guard = 0;
while (!lv.finished && guard < 450) { stepOneLivePlay(); guard++; }
drawCanvasFrame();
updateLiveDomFast();
saveSimSnapshotToStorage(false);
const btn = document.getElementById('ckSimPlayBtn');
if (btn) btn.textContent = '▶ Chạy Trận Mới';
const b = bridge();
if (b && b.showToast) b.showToast('💾 Đã mô phỏng hết trận & tự động lưu Live Box Score!');
}
function setLiveSpeed(spVal) {
simState.live.speed = spVal;
document.querySelectorAll('.sim-speed-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.sp) === spVal));
}
let simToolsDrawerOpenV108 = false;
function renderToolsDrawerV108() {
const box = document.getElementById('ckSimToolsDrawer');
if (!box) return;
if (!simToolsDrawerOpenV108) { box.style.display = 'none'; return; }
box.style.display = 'block';
const histAll = loadSimHistoryList();
const spCnt = histAll.filter(x => x.sport === simState.sport).length;
    box.innerHTML = `
      <div style="padding:9px;border-radius:11px;background:rgba(8, 37, 21, 0.92);border:1.2px solid rgba(254,240,138,0.55);margin-bottom:9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:10.8px;color:#fef08a;font-weight:900;">
          <span>⚙️ CÔNG CỤ NÂNG CAO (${esc(simState.sport)})</span>
          <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.toggleToolsDrawer()">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
          <button type="button" class="sim-btn" style="padding:7px 6px;font-size:10.8px;" onclick="window.CheckKeoSimulator.toggleHistoryDrawer()">💾 Đã Lưu (${spCnt}/${histAll.length})</button>
          <button type="button" class="sim-btn" style="padding:7px 6px;font-size:10.8px;" onclick="window.CheckKeoSimulator.openSubTool('hw')">🩺 Chỉnh OUT &amp; Pace</button>
          <button type="button" class="sim-btn" style="padding:7px 6px;font-size:10.8px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.refreshGameHomework13Box()">🧠 Làm mới 13 BOX</button>
          <button type="button" class="sim-btn" style="padding:7px 6px;font-size:10.8px;" onclick="window.CheckKeoSimulator.syncFromCheckKeo({ force: true, manual: true })">🔄 Đồng bộ lại Live</button>
          <button type="button" class="sim-btn" style="padding:7px 6px;font-size:10.8px;border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.resetSimScan()">🧹 Xóa phiên quét</button>
        </div>
      </div>`;
}
function renderHeaderOnly() {
const el = document.getElementById('ckSimSyncBanner');
if (!el) return;
if (simState.loadingRoster) {
el.style.display = 'flex';
      el.innerHTML = `<span>⏳ Đang kéo chỉ số thật ESPN/NHL &amp; nạp toàn bộ Homework...</span>
         <button type="button" class="sim-btn" style="padding:4px 9px;font-size:10.6px;border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.resetSimScan()">⏹ Dừng</button>`;
} else if (String(simState.autoSourceTag || '').startsWith('⚠️')) {
el.style.display = 'flex';
      el.innerHTML = `<span style="flex:1;color:#fde047;">${esc(simState.autoSourceTag)}</span>
         <button type="button" class="sim-btn" style="padding:4px 8px;font-size:10.5px;" onclick="window.CheckKeoSimulator.syncFromCheckKeo({ force: true, manual: true })">🔄 Thử lại</button>`;
} else {
el.style.display = 'none';
el.innerHTML = '';
}
}
function updateLiveDomFast() {
const lv = simState.live;
const g = simState.activeGame;
if (!g) return;
const elA = document.getElementById('ckSimScoreA');
const elH = document.getElementById('ckSimScoreH');
const elClk = document.getElementById('ckSimClock');
const elSub = document.getElementById('ckSimClockSub');
if (elA) elA.textContent = lv.awayScore;
if (elH) elH.textContent = lv.homeScore;
if (elClk) {
const pPrefix = simState.sport === 'NHL' ? `P${lv.period}` : `Q${lv.period}`;
elClk.textContent = lv.finished ? 'FINAL' : `${pPrefix} · ${fmtClock(lv.clockSec)}`;
}
if (elSub) {
let subTxt = simState.sport === 'NBA' ? `24s: ${lv.shotClock}s` : (simState.sport === 'NFL' ? `${lv.down}&${lv.toGo} · Yard ${lv.yardLine}` : `Bóng: ${lv.possSide === 'away' ? g.awayAbbr : g.homeAbbr}`);
if (lv.awayRun >= 6) subTxt += ` · 🔥 ${g.awayAbbr} Run ${lv.awayRun}-0`;
else if (lv.homeRun >= 6) subTxt += ` · 🔥 ${g.homeAbbr} Run ${lv.homeRun}-0`;
elSub.textContent = subTxt;
}
const pbpEl = document.getElementById('ckSimPbp');
if (pbpEl) pbpEl.innerHTML = lv.pbp.slice(0, 18).map(row => `<div class="sim-pbp-row ${row.cls || ''}">${esc(row.text)}</div>`).join('');
const propEl = document.getElementById('ckSimLiveProps');
if (propEl) {
const trackList = simState.props.length ? simState.props : ((simState.mcResults && simState.mcResults.autoPicks) || []).slice(0, 4);
propEl.innerHTML = trackList.map(pr => {
const cur = getPropStatValue(lv.box, pr.side, pr.player, pr.metric, lv.awayScore, lv.homeScore);
const pct = pr.line > 0 ? clamp(Math.round((cur / pr.line) * 100), 0, 100) : 0;
const isHit = pr.dir === 'UNDER' ? cur < pr.line : cur > pr.line;
const isBust = pr.dir === 'UNDER' && cur > pr.line;
const barColor = isBust ? '#f87171' : (isHit && pr.dir === 'OVER' ? '#4ade80' : '#fbbf24');
const badge = isBust ? '🔴 GÃY' : (isHit && (pr.dir === 'OVER' || lv.finished) ? '🟢 NỔ' : '⏳ LIVE');
        return `<div class="sim-prop-card">
          <div class="sim-prop-top">
            <span>${esc(pr.player)} · ${pr.dir} ${pr.line} ${esc(SHORT_METRIC[pr.metric] || pr.metric)}</span>
            <span style="color:${barColor};">${cur} / ${pr.line} · ${badge}</span>
          </div>
          <div class="sim-bar-bg"><div class="sim-bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
        </div>`;
}).join('') || '<div style="font-size:11.4px;color:#fde68a;">Chọn kèo bên tab Dự Báo để theo dõi Live tại đây.</div>';
}
const boxEl = document.getElementById('ckSimBoxScore');
if (boxEl) {
const renderSideBox = (sd, abbr) => {
const rows = Object.values(lv.box[sd] || {}).filter(r => r.status !== 'OUT');
if (simState.sport === 'NBA') {
          return `<div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
            <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>3PM</th><th>BLK</th><th>STL</th><th>PRA</th><th>PF</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.min.toFixed(0)}</td><td><strong>${r.pts}</strong></td><td>${r.reb}</td><td>${r.ast}</td><td>${r.tpm}</td><td style="color:#7dd3fc;">${r.blk || 0}</td><td style="color:#86efac;">${r.stl || 0}</td><td style="color:#fef08a;font-weight:800;">${r.pts + r.reb + r.ast}</td><td>${r.pf}</td></tr>`).join('')}
            </tbody></table></div>`;
}
if (simState.sport === 'NHL') {
          return `<div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
            <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>TOI</th><th>SOG</th><th>G</th><th>A</th><th>PTS</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.min.toFixed(1)}</td><td style="color:#fef08a;font-weight:800;">${r.sog}</td><td>${r.goals}</td><td>${r.ast}</td><td><strong>${r.pts}</strong></td></tr>`).join('')}
            </tbody></table></div>`;
}
        return `<div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
          <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>POS</th><th>PASS</th><th>RUSH</th><th>REC</th><th>TD</th><th>TCK</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${esc(r.pos)}</td><td>${r.passYds} (${r.passComp}/${r.passAtt})</td><td>${r.rushYds} (${r.rushAtt})</td><td>${r.recYds} (${r.rec})</td><td style="color:#4ade80;font-weight:800;">${r.td + r.passTd}</td><td>${r.tackles}</td></tr>`).join('')}
          </tbody></table></div>`;
};
boxEl.innerHTML = renderSideBox('away', g.awayAbbr) + renderSideBox('home', g.homeAbbr);
}
}
const slipAuditBySport = { NBA: null, NHL: null, NFL: null };
const dismissedSlipSigBySport = { NBA: '', NHL: '', NFL: '' };
const simClearedBySport = { NBA: false, NHL: false, NFL: false };
let slipAuditFilter = 'ALL'; // 'ALL' | 'NEED_FIX' | 'GREEN'
let slipAuditSeq = 0;
function getActiveSlipAudit() {
return slipAuditBySport[simState.sport] || null;
}
function isSimValHit(val, dir, line) {
if (dir === 'SPREAD') return (val + line) > 0;
if (dir === 'ML') return val > 0;
if (dir === 'UNDER') return val < line;
return val > line;
}
function metricToBoxStatKey(metric) {
const map = {
PTS: 'pts', REB: 'reb', AST: 'ast', '3PM': 'tpm', BLK: 'blk', STL: 'stl', SB: 'sb',
PRA: 'pra', PR: 'pr', PA: 'pa', RA: 'ra',
SOG: 'sog', GOALS: 'goals', ANYTIME_GOAL: 'goals',
PASS_YDS: 'passYds', PASS_TD: 'passTd', PASS_COMP: 'passComp', PASS_ATT: 'passAtt',
RUSH_ATT: 'rushAtt', RUSH_YDS: 'rushYds', REC: 'rec', REC_YDS: 'recYds',
RUSH_REC_YDS: 'rushRecYds', YDS: 'recYds', ANYTIME_TD: 'td', TACKLES: 'tackles'
};
return map[metric] || '';
}
function getStepForSlipLeg(sLeg, sp) {
if (!sLeg) return 1;
if (sLeg.dir === 'SPREAD') return sp === 'NHL' ? 0.5 : 1;
if (sLeg.metric === 'GAME_TOTAL' || sLeg.metric === 'TEAM_TOTAL') return sp === 'NHL' ? 0.5 : 1;
if (sp === 'NFL' && /YDS/.test(sLeg.metric)) return 5;
if (sp === 'NHL' && ['GOALS', 'ANYTIME_GOAL', 'PTS', 'AST'].includes(sLeg.metric)) return 1;
return 1;
}
function formatSlipLegLabel(sLeg, sp) {
if (!sLeg) return '';
if (sLeg.dir === 'ML') return 'Moneyline';
if (sLeg.dir === 'SPREAD') {
const ln = Number(sLeg.line);
return `${ln > 0 ? '+' + ln : ln} Spread`;
}
if (sLeg.metric === 'DD') return 'Double-Double';
if (sLeg.metric === 'GAME_TOTAL') {
return `${sLeg.dir} ${sLeg.line} Total ${sp === 'NHL' ? 'Goals' : 'Points'}`;
}
if (sLeg.metric === 'TEAM_TOTAL') {
return `Team Tot ${sLeg.dir} ${sLeg.line}`;
}
const pPre = sLeg.periodScope ? `${sLeg.periodScope} ` : '';
return `${pPre}${sLeg.dir} ${sLeg.line} ${SHORT_METRIC[sLeg.metric] || sLeg.metric}`;
}
function formatSlipLegGambly(sLeg, sp) {
if (!sLeg) return '';
if (sLeg.unmapped && sLeg.origRaw) {
return sLeg.origRaw.replace(/\([+-]\d{3,4}\)/g, '').replace(/\s+[+-]\d{3,4}$/, '').trim();
}
if (sLeg.dir === 'ML') return `${sLeg.teamName || sLeg.player} Moneyline`;
if (sLeg.dir === 'SPREAD') {
const ln = Number(sLeg.line);
return `${sLeg.teamName || sLeg.player} ${ln > 0 ? '+' + ln : ln} Spread`;
}
if (sLeg.metric === 'DD') return `${sLeg.player} Double-Double`;
if (sLeg.metric === 'GAME_TOTAL') {
const dirW = sLeg.dir === 'UNDER' ? 'Under' : 'Over';
return `${sLeg.matchupFull || sLeg.matchup || sLeg.player} ${dirW} ${sLeg.line} Total ${sp === 'NHL' ? 'Goals' : 'Points'}`;
}
if (sLeg.metric === 'TEAM_TOTAL') {
const dirW = sLeg.dir === 'UNDER' ? 'Under' : 'Over';
return `${sLeg.teamName || sLeg.player} Team Total ${dirW} ${sLeg.line}`;
}
const dirW = sLeg.dir === 'UNDER' ? 'Under' : 'Over';
const mLbl = formatGamblyMetricLabel(sLeg.metric, sLeg.line);
const pMap = { Q1: '1st Quarter ', Q2: '2nd Quarter ', Q3: '3rd Quarter ', Q4: '4th Quarter ', H1: '1st Half ', H2: '2nd Half ', P1: '1st Period ' };
const pTxt = sLeg.periodScope ? (pMap[sLeg.periodScope] || `${sLeg.periodScope} `) : '';
return `${sLeg.player} ${dirW} ${sLeg.line} ${pTxt}${mLbl}`;
}
function convertCheckKeoLegToSimLeg(l, allGames, sp) {
const findGame = () => {
if (l.gameKey) {
const byGk = allGames.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === l.gameKey);
if (byGk) return byGk;
}
if (l.teamAbbr) {
const cAb = canonTeam(sp, l.teamAbbr);
const byTm = allGames.find(g => canonTeam(sp, g.awayAbbr) === cAb || canonTeam(sp, g.homeAbbr) === cAb);
if (byTm) return byTm;
}
if ((l.dir === 'TEAM' || l.dir === 'GAME_TOTAL' || l.dir === 'TEAM_TOTAL') && l.subject) {
const ns = normStr(l.subject);
const bySubj = allGames.find(g =>
normStr(g.awayName) === ns || normStr(g.homeName) === ns ||
normStr(g.awayAbbr) === ns || normStr(g.homeAbbr) === ns ||
(ns.length >= 4 && (normStr(g.awayName).includes(ns) || normStr(g.homeName).includes(ns)))
);
if (bySubj) return bySubj;
}
const pCheckName = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject) || '';
const pCheckNorm = normStr(pCheckName);
const pCheckCanon = canonName(pCheckName);
if (pCheckNorm.length >= 4) {
const bRef = bridge();
const hubRef = (bRef && bRef.getHubDB) ? bRef.getHubDB() : {};
if (sp === 'NBA' && hubRef.nbaStarters) {
const stHit = Object.values(hubRef.nbaStarters).find(s => s && (normStr(s.name) === pCheckNorm || (pCheckCanon && canonName(s.name) === pCheckCanon)));
if (stHit && stHit.team) {
const cAb = canonTeam(sp, stHit.team);
const gHit = allGames.find(g => canonTeam(sp, g.awayAbbr) === cAb || canonTeam(sp, g.homeAbbr) === cAb);
if (gHit) return gHit;
}
}
for (const g of allGames) {
const rm = g._v37Proj && g._v37Proj.teamRosters;
if (!rm) continue;
for (const ab of [g.awayAbbr, g.homeAbbr]) {
const sideMap = rm[ab];
if (sideMap && (sideMap[pCheckNorm] || Object.values(sideMap).some(r => r && (normStr(r.name) === pCheckNorm || (pCheckCanon && canonName(r.name) === pCheckCanon))))) {
return g;
}
}
}
}
return null;
};
const gObj = findGame();
const gk = gObj ? `${gObj.league}:${gObj.awayAbbr}@${gObj.homeAbbr}` : (l.gameKey || '');
const matchup = gObj ? `${gObj.awayAbbr} @ ${gObj.homeAbbr}` : (l.matchupLabel || '—');
const matchupFull = gObj ? `${gObj.awayName || gObj.awayAbbr} vs ${gObj.homeName || gObj.homeAbbr}` : matchup;
let side = 'auto';
let teamAbbr = l.teamAbbr || '';
let teamName = '';
if (gObj) {
if (teamAbbr) {
if (canonTeam(sp, teamAbbr) === canonTeam(sp, gObj.awayAbbr)) { side = 'away'; teamAbbr = gObj.awayAbbr; teamName = gObj.awayName || gObj.awayAbbr; }
else if (canonTeam(sp, teamAbbr) === canonTeam(sp, gObj.homeAbbr)) { side = 'home'; teamAbbr = gObj.homeAbbr; teamName = gObj.homeName || gObj.homeAbbr; }
} else if (l.dir === 'TEAM' || l.dir === 'TEAM_TOTAL') {
const ns = normStr(l.subject);
if (normStr(gObj.awayName).includes(ns) || normStr(gObj.awayAbbr) === ns) { side = 'away'; teamAbbr = gObj.awayAbbr; teamName = gObj.awayName || gObj.awayAbbr; }
else { side = 'home'; teamAbbr = gObj.homeAbbr; teamName = gObj.homeName || gObj.homeAbbr; }
}
}
const base = {
id: l.id || ('sl_' + Math.random().toString(36).slice(2, 8)),
origRaw: l.raw || '',
hwStatus: l.status || 'yellow',
gameKey: gk,
matchup,
matchupFull,
teamAbbr,
teamName,
side,
periodScope: l.periodScope || '',
isVoided: !!l.isVoided,
isMultiPlayer: !!l.isMultiPlayer,
unmapped: false,
unmappedReason: '',
isOut: false,
isGtd: false,
vals: null,
mean: 0, p20: 0, p50: 0, p80: 0,
hitPct: 0, cushPct: 0, cushPts: 0,
verdict: 'yellow',
hist: [],
needAdjustReason: '',
autoFix: null
};
if (l.isMultiPlayer || l.dir === 'NOVELTY') {
return {
...base,
player: l.subject || l.raw,
metric: l.metric || 'NOVELTY',
dir: 'OVER',
line: l.lineVal !== null ? Number(l.lineVal) : 0.5,
origLine: l.lineVal !== null ? Number(l.lineVal) : 0.5,
origDir: 'OVER',
unmapped: true,
unmappedReason: l.isMultiPlayer ? 'Kèo kép 2 cầu thủ — đối chiếu theo bảng Homework' : 'Kèo đặc biệt (Novelty) không có biến Sim trực tiếp',
verdict: l.status || 'yellow'
};
}
if (l.dir === 'GAME_TOTAL' && l.lineVal !== null) {
const dirT = (l.totalDir === 'UNDER') ? 'UNDER' : 'OVER';
return {
...base,
player: matchup,
side: 'game',
metric: 'GAME_TOTAL',
dir: dirT,
line: Number(l.lineVal),
origLine: Number(l.lineVal),
origDir: dirT
};
}
if (l.dir === 'TEAM_TOTAL' && l.lineVal !== null) {
const dirT = (l.totalDir === 'UNDER') ? 'UNDER' : 'OVER';
return {
...base,
player: teamName || l.subject,
metric: 'TEAM_TOTAL',
dir: dirT,
line: Number(l.lineVal),
origLine: Number(l.lineVal),
origDir: dirT
};
}
if (l.dir === 'TEAM') {
const hasSp = (l.spreadNum !== null && l.spreadNum !== undefined && !Number.isNaN(Number(l.spreadNum)));
return {
...base,
player: teamName || l.subject,
metric: hasSp ? 'SPREAD' : 'ML',
dir: hasSp ? 'SPREAD' : 'ML',
line: hasSp ? Number(l.spreadNum) : 0,
origLine: hasSp ? Number(l.spreadNum) : 0,
origDir: hasSp ? 'SPREAD' : 'ML'
};
}
if (l.dir === 'DD') {
const pName = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject);
return {
...base,
player: pName,
metric: 'DD',
dir: 'OVER',
line: 0.5,
origLine: 0.5,
origDir: 'OVER'
};
}
if ((l.dir === 'OVER' || l.dir === 'UNDER') && l.lineVal !== null && l.subject) {
const pName = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject);
return {
...base,
player: pName,
metric: l.metric || 'PTS',
dir: l.dir,
line: Number(l.lineVal),
origLine: Number(l.lineVal),
origDir: l.dir
};
}
return {
...base,
player: l.subject || l.raw,
metric: l.metric || 'TEAM',
dir: 'OVER',
line: l.lineVal !== null ? Number(l.lineVal) : 0.5,
origLine: l.lineVal !== null ? Number(l.lineVal) : 0.5,
origDir: 'OVER',
unmapped: true,
unmappedReason: 'Chưa nhận diện được chỉ số Sim cho chân này',
verdict: l.status || 'yellow'
};
}
function extractValsForSlipLeg(sLeg, mc, rosters, gameObj, sp) {
if (!sLeg || sLeg.unmapped) return;
if (sLeg.isVoided) {
sLeg.isOut = true;
sLeg.verdict = 'red';
sLeg.hitPct = 0;
sLeg.needAdjustReason = '🚨 Chân đã VOID trên vé — bấm ✕ để cắt bỏ!';
return;
}
if (!mc) {
sLeg.unmapped = true;
sLeg.unmappedReason = 'Chưa khớp lịch trận đấu trong ngày đang chọn';
sLeg.verdict = sLeg.hwStatus || 'yellow';
return;
}
const rawSc = mc._rawScores;
if (sLeg.metric === 'GAME_TOTAL') {
if (rawSc && rawSc.away && rawSc.away.length) {
sLeg.vals = rawSc.away.map((a, i) => a + (rawSc.home[i] || 0));
} else {
sLeg.unmapped = true;
sLeg.unmappedReason = 'Chưa có phân phối điểm trận';
}
return;
}
if (sLeg.metric === 'TEAM_TOTAL') {
if (rawSc && rawSc.away && rawSc.away.length) {
sLeg.vals = (sLeg.side === 'away' ? rawSc.away : rawSc.home).slice();
} else {
sLeg.unmapped = true;
sLeg.unmappedReason = 'Chưa có phân phối điểm đội';
}
return;
}
if (sLeg.metric === 'SPREAD' || sLeg.metric === 'ML') {
if (rawSc && rawSc.away && rawSc.away.length) {
sLeg.vals = rawSc.away.map((a, i) => sLeg.side === 'away' ? (a - rawSc.home[i]) : (rawSc.home[i] - a));
} else {
sLeg.unmapped = true;
sLeg.unmappedReason = 'Chưa có phân phối hiệu số trận';
}
return;
}
const pNorm = normStr(sLeg.player);
const pCanon = canonName(sLeg.player);
const matchP = (p) => p && (normStr(p.name) === pNorm || (pCanon && canonName(p.name) === pCanon));
const checkSides = (sLeg.side === 'away' || sLeg.side === 'home')
? [sLeg.side, sLeg.side === 'away' ? 'home' : 'away']
: ['away', 'home'];
let foundRosterP = null;
let foundSide = sLeg.side;
for (const sd of checkSides) {
const hit = (rosters[sd] || []).find(matchP);
if (hit) { foundRosterP = hit; foundSide = sd; break; }
}
if (foundSide === 'away' || foundSide === 'home') sLeg.side = foundSide;
if (foundRosterP) {
sLeg.player = foundRosterP.name;
if (foundRosterP.status === 'OUT') {
sLeg.isOut = true;
sLeg.verdict = 'red';
sLeg.hitPct = 0;
sLeg.needAdjustReason = `🚨 ${foundRosterP.name} đang OUT (chấn thương) — bấm ✕ cắt khỏi vé!`;
return;
}
if (foundRosterP.status === 'GTD') sLeg.isGtd = true;
}
let bfRow = null;
for (const sd of checkSides) {
const hit = ((mc.boxForecast && mc.boxForecast[sd]) || []).find(matchP);
if (hit) { bfRow = hit; sLeg.side = sd; break; }
}
if (!bfRow || !bfRow.stats) {
sLeg.unmapped = true;
sLeg.unmappedReason = `Không thấy ${sLeg.player} trong đội hình thi đấu trận ${sLeg.matchup}`;
sLeg.verdict = sLeg.hwStatus || 'yellow';
return;
}
if (sLeg.metric === 'DD') {
const ptsA = bfRow.stats.pts?.arr || [];
const rebA = bfRow.stats.reb?.arr || [];
const astA = bfRow.stats.ast?.arr || [];
const blkA = bfRow.stats.blk?.arr || [];
const stlA = bfRow.stats.stl?.arr || [];
if (ptsA.length) {
sLeg.vals = ptsA.map((v, i) => {
let c = 0;
if (v >= 10) c++;
if ((rebA[i] || 0) >= 10) c++;
if ((astA[i] || 0) >= 10) c++;
if ((blkA[i] || 0) >= 10) c++;
if ((stlA[i] || 0) >= 10) c++;
return c >= 2 ? 1 : 0;
});
} else {
sLeg.unmapped = true;
sLeg.unmappedReason = 'Chưa có phân phối DD cho cầu thủ này';
}
return;
}
const stKey = metricToBoxStatKey(sLeg.metric);
const stObj = stKey ? bfRow.stats[stKey] : null;
if (stObj && stObj.arr && stObj.arr.length) {
if (sLeg.periodScope) {
const isStP = !!(foundRosterP && foundRosterP.starter);
const pShare = /^Q[1-4]$/.test(sLeg.periodScope)
? (sp === 'NBA' ? (sLeg.periodScope === 'Q1' ? (isStP ? 0.295 : 0.20) : 0.25) : 0.25)
: (/^H[12]$/.test(sLeg.periodScope) ? 0.51 : (sLeg.periodScope === 'P1' ? 0.34 : 1.0));
const pRng = makeMulberry32(hashSeedStr(`${sLeg.player}|${sLeg.metric}|${sLeg.periodScope}`));
sLeg.vals = stObj.arr.map(fullV => {
const fv = Math.max(0, Math.round(fullV || 0));
if (fv === 0) return 0;
if (fv <= 25) {
let cnt = 0;
for (let k = 0; k < fv; k++) { if (pRng() < pShare) cnt++; }
return cnt;
}
const sdP = Math.sqrt(fv * pShare * (1 - pShare));
let u1 = 0, u2 = 0;
while (u1 <= 1e-12) u1 = pRng();
while (u2 <= 1e-12) u2 = pRng();
const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
return Math.max(0, Math.min(fv, Math.round(fv * pShare + z * sdP)));
});
} else {
sLeg.vals = stObj.arr.slice();
}
} else {
sLeg.unmapped = true;
sLeg.unmappedReason = `Chưa có mô phỏng chỉ số ${SHORT_METRIC[sLeg.metric] || sLeg.metric} cho ${sLeg.player}`;
sLeg.verdict = sLeg.hwStatus || 'yellow';
}
}
function scoreSlipLegFromVals(sLeg, cProf, sp) {
if (!sLeg || sLeg.unmapped || sLeg.isOut || !sLeg.vals || !sLeg.vals.length) return;
const vals = sLeg.vals;
const n = vals.length;
const sorted = new Float32Array(vals).sort();
const mean = +(vals.reduce((s, v) => s + v, 0) / n).toFixed(1);
const p20 = sorted[Math.floor(n * 0.20)];
const p50 = sorted[Math.floor(n * 0.50)];
const p80 = sorted[Math.floor(n * 0.80)];
const calcMetricsFor = (dir, line) => {
const hits = vals.filter(v => isSimValHit(v, dir, line)).length;
const hitPct = +((hits / n) * 100).toFixed(1);
let cushPct = 0;
let cushPts = 0;
if (dir === 'SPREAD') {
cushPts = +(mean + line).toFixed(1);
cushPct = Math.round((cushPts / (sp === 'NHL' ? 2.5 : (sp === 'NBA' ? 12 : 7))) * 100);
} else if (dir === 'ML') {
cushPts = +mean.toFixed(1);
cushPct = Math.round((mean / (sp === 'NHL' ? 2.5 : (sp === 'NBA' ? 12 : 7))) * 100);
} else if (sLeg.metric === 'GAME_TOTAL' || sLeg.metric === 'TEAM_TOTAL') {
cushPts = +(dir === 'UNDER' ? (line - mean) : (mean - line)).toFixed(1);
cushPct = mean > 0 ? Math.round((cushPts / mean) * 100) : 0;
} else {
cushPct = dir === 'UNDER'
? (line > 0 ? Math.round(((line - mean) / line) * 100) : 0)
: (mean > 0 ? Math.round(((mean - line) / mean) * 100) : -50);
}
return { hitPct, cushPct, cushPts };
};
const cur = calcMetricsFor(sLeg.dir, sLeg.line);
const isTeamMkt = (sLeg.dir === 'SPREAD' || sLeg.dir === 'ML' || sLeg.metric === 'GAME_TOTAL' || sLeg.metric === 'TEAM_TOTAL');
const isBinaryProp = (sLeg.metric === 'DD' || sLeg.metric === 'ANYTIME_TD' || sLeg.metric === 'ANYTIME_GOAL');
const greenHitReq = isTeamMkt ? 60 : (cProf.mode === 'safe' ? 66 : 58);
const greenCushReq = cProf.mode === 'safe' ? 16 : 9;
const insideP80Envelope = sLeg.dir === 'UNDER' ? (sLeg.line >= p20) : (sLeg.line <= p80);
const fairOddNow = probToFairOddStr(clamp(cur.hitPct / 100, 0.01, 0.99));
let verdict = 'yellow';
if (isTeamMkt) {
const minPts = sp === 'NHL' ? 0.45 : (sp === 'NFL' ? 2.0 : 2.5);
if (cur.hitPct >= 62 || (cur.hitPct >= 58 && cur.cushPts >= minPts)) verdict = 'green';
else if (cur.hitPct < 44) verdict = 'red';
} else if (isBinaryProp) {
if (cur.hitPct >= 52) verdict = 'green';
else if (cur.hitPct < 24) verdict = 'red';
} else {
if (cur.hitPct >= greenHitReq && cur.cushPct >= greenCushReq) verdict = 'green';
else if (cur.hitPct < 28 || (!insideP80Envelope && cur.hitPct < 44)) verdict = 'red';
}
if (sp === 'NHL' && sLeg.metric === 'SOG' && sLeg.dir === 'OVER' && sLeg.line > 1.6) {
verdict = sLeg.line > 2.6 ? 'red' : 'yellow';
}
if (sp === 'NHL' && sLeg.metric === 'GAME_TOTAL') {
verdict = 'red';
}
const mn = sorted[0], mx = Math.max(mn + 1, sorted[sorted.length - 1]);
const bins = Array(8).fill(0);
vals.forEach(v => { bins[Math.min(7, Math.floor(((v - mn) / (mx - mn + 0.0001)) * 8))]++; });
const maxBin = Math.max(...bins, 1);
const hist = bins.map((cnt, bi) => {
const binMid = mn + ((bi + 0.5) / 8) * (mx - mn);
return { pct: Math.round((cnt / maxBin) * 100), isHit: isSimValHit(binMid, sLeg.dir, sLeg.line) };
});
let autoFix = null;
let needAdjustReason = '';
if (verdict !== 'green') {
const step = getStepForSlipLeg(sLeg, sp);
if (sp === 'NHL' && sLeg.metric === 'SOG' && sLeg.dir === 'OVER' && sLeg.line > 1.5) {
const m15 = calcMetricsFor('OVER', 1.5);
if (m15.hitPct >= 58) {
autoFix = { dir: 'OVER', line: 1.5, hitPct: m15.hitPct, cushPct: m15.cushPct, label: `Hạ về chuẩn Over 1.5 SOG (${m15.hitPct}% · +${m15.cushPct}%)` };
}
} else if (sLeg.dir === 'OVER' && !isBinaryProp) {
const maxSteps = sLeg.metric === 'GAME_TOTAL' || sLeg.metric === 'TEAM_TOTAL' ? 8 : 6;
for (let st = 1; st <= maxSteps; st++) {
const candLine = +(sLeg.line - step * st).toFixed(1);
if (candLine < 0.5) break;
const m = calcMetricsFor('OVER', candLine);
const ok = isTeamMkt ? (m.hitPct >= 62) : (m.hitPct >= greenHitReq && m.cushPct >= greenCushReq);
if (ok) {
autoFix = {
dir: 'OVER', line: candLine, hitPct: m.hitPct, cushPct: m.cushPct,
label: `Hạ về Over ${candLine} (Ăn ${m.hitPct}% · ${isTeamMkt ? (m.cushPts >= 0 ? '+' : '') + m.cushPts + (sp === 'NHL' ? 'b' : 'đ') : '+' + m.cushPct + '%'})`
};
break;
}
}
} else if (sLeg.dir === 'UNDER' && !isBinaryProp) {
const maxSteps = sLeg.metric === 'GAME_TOTAL' || sLeg.metric === 'TEAM_TOTAL' ? 8 : 6;
for (let st = 1; st <= maxSteps; st++) {
const candLine = +(sLeg.line + step * st).toFixed(1);
const m = calcMetricsFor('UNDER', candLine);
const ok = isTeamMkt ? (m.hitPct >= 62) : (m.hitPct >= greenHitReq && m.cushPct >= greenCushReq);
if (ok) {
autoFix = {
dir: 'UNDER', line: candLine, hitPct: m.hitPct, cushPct: m.cushPct,
label: `Nâng lên Under ${candLine} (Ăn ${m.hitPct}% · ${isTeamMkt ? (m.cushPts >= 0 ? '+' : '') + m.cushPts + (sp === 'NHL' ? 'b' : 'đ') : '+' + m.cushPct + '%'})`
};
break;
}
}
} else if (sLeg.dir === 'SPREAD') {
const maxSteps = sp === 'NHL' ? 4 : 8;
for (let st = 1; st <= maxSteps; st++) {
const candLine = +(sLeg.line + step * st).toFixed(1);
const m = calcMetricsFor('SPREAD', candLine);
if (m.hitPct >= 62) {
autoFix = {
dir: 'SPREAD', line: candLine, hitPct: m.hitPct, cushPts: m.cushPts,
label: `Kéo đệm ${candLine > 0 ? '+' + candLine : candLine} Spread (Ăn ${m.hitPct}%)`
};
break;
}
}
} else if (sLeg.dir === 'ML') {
const spCands = sp === 'NHL' ? [1.5] : [2.5, 3.5, 4.5, 5.5, 6.5, 7.5];
for (const candSp of spCands) {
const m = calcMetricsFor('SPREAD', candSp);
if (m.hitPct >= 62) {
autoFix = {
dir: 'SPREAD', metric: 'SPREAD', line: candSp, hitPct: m.hitPct, cushPts: m.cushPts,
label: `Đổi sang +${candSp} Spread (Ăn ${m.hitPct}%)`
};
break;
}
}
}
if (sp === 'NHL' && sLeg.metric === 'GAME_TOTAL') {
autoFix = null;
needAdjustReason = '🚨 Luật cứng NHL cấm đánh Game Total — bấm ✕ cắt khỏi vé!';
} else if (verdict === 'red') {
needAdjustReason = autoFix
? `🔴 Vượt trần P80 / Ngược Sim (${cur.hitPct}% · Fair ${fairOddNow} · TB ${mean}) → Nên cắt bỏ hoặc hạ mốc`
: `🔴 Ngược Sim sâu (${cur.hitPct}% · TB ${mean}) → Nên bấm ✕ cắt khỏi vé!`;
} else if (!isTeamMkt && insideP80Envelope && cur.hitPct < 52) {
needAdjustReason = `⚡ Kèo Trần / Alt Value (${cur.hitPct}% · Fair ${fairOddNow} · P20–P80: ${p20}–${p80}) — hợp vé Odd cao nếu giá sàn trả cao hơn ${fairOddNow}, hoặc bấm hạ về đệm dày`;
} else {
needAdjustReason = autoFix
? `🟡 Mốc sát (${cur.hitPct}% · Fair ${fairOddNow} · Đệm ${isTeamMkt ? (cur.cushPts >= 0 ? '+' : '') + cur.cushPts : cur.cushPct + '%'}) → Giữ cho vé Odd cao hoặc bấm Chỉnh Chuẩn`
: `🟡 Cần cân nhắc (${cur.hitPct}% · Fair ${fairOddNow} · TB ${mean})${sLeg.isGtd ? ' · Cầu thủ đang GTD!' : ''}`;
}
}
sLeg.mean = mean;
sLeg.p20 = p20;
sLeg.p50 = p50;
sLeg.p80 = p80;
sLeg.hitPct = cur.hitPct;
sLeg.cushPct = cur.cushPct;
sLeg.cushPts = cur.cushPts;
sLeg.verdict = verdict;
sLeg.hist = hist;
sLeg.autoFix = autoFix;
sLeg.needAdjustReason = needAdjustReason;
sLeg.isAdjusted = (sLeg.line !== sLeg.origLine || sLeg.dir !== sLeg.origDir);
}
function applyNflSlipAuditGuardrailsV89(audit) {
if (!audit || audit.sport !== 'NFL' || !Array.isArray(audit.legs) || audit.legs.length < 2) return;
const legs = audit.legs;
const byGameTeam = {};
legs.forEach(lg => {
if (!lg || lg.isOut || !lg.gameKey || !lg.teamAbbr) return;
const key = `${lg.gameKey}::${lg.teamAbbr}`;
if (!byGameTeam[key]) byGameTeam[key] = [];
byGameTeam[key].push(lg);
});
Object.entries(byGameTeam).forEach(([, tLegs]) => {
const recOvers = tLegs.filter(l => l.dir === 'OVER' && (l.metric === 'REC_YDS' || l.metric === 'REC'));
const hasLeadOrRun = tLegs.some(l =>
(l.dir === 'SPREAD' && Number(l.line) <= -3.0) ||
(l.dir === 'OVER' && (l.metric === 'RUSH_ATT' || l.metric === 'RUSH_YDS'))
);
const hasPrimaryRec = recOvers.some(l =>
(l.metric === 'REC_YDS' && Number(l.line) >= 34.5) ||
(l.metric === 'REC' && Number(l.line) >= 3.5)
);
recOvers.forEach(rLeg => {
const isLowLine = (rLeg.metric === 'REC_YDS' && Number(rLeg.line) <= 20.5) ||
(rLeg.metric === 'REC' && Number(rLeg.line) <= 2.5);
if (isLowLine && hasPrimaryRec && hasLeadOrRun) {
const beyondCeiling = (rLeg.hitPct < 28) || (rLeg.p80 != null && rLeg.p80 < rLeg.line);
if (beyondCeiling) {
rLeg.verdict = 'red';
rLeg.autoFix = null;
rLeg.needAdjustReason = `🚨 BẪY CẦU THỦ PHỤ: ${rLeg.player} Over ${rLeg.line} vượt trần P80 (${rLeg.p80}) & dễ ăn trứng — nên cắt bỏ!`;
} else {
if (rLeg.verdict === 'green') rLeg.verdict = 'yellow';
rLeg.needAdjustReason = `⚠️ Role phụ (P80=${rLeg.p80} · Sim ${rLeg.hitPct}%): rủi ro ăn trứng cao hơn trụ cột, chỉ hợp làm chân kéo Odd SGP vốn nhỏ!`;
}
}
});
tLegs.filter(l => l.dir === 'OVER' && (l.metric === 'RUSH_YDS' || l.metric === 'RUSH_ATT')).forEach(rbLeg => {
const sideRos = (rbLeg.side === 'away' || rbLeg.side === 'home') ? (simState.rosters[rbLeg.side] || []) : [...(simState.rosters.away || []), ...(simState.rosters.home || [])];
const pHit = sideRos.find(p => p && (normStr(p.name) === normStr(rbLeg.player) || canonName(p.name) === canonName(rbLeg.player)));
const hasActiveRb1 = sideRos.some(p => p && p.status !== 'OUT' && normNflPos(p.pos) === 'RB' && p.starter && p !== pHit);
if (pHit && normNflPos(pHit.pos) === 'RB' && !pHit.starter && hasActiveRb1) {
const isLowRbLine = (rbLeg.metric === 'RUSH_YDS' && Number(rbLeg.line) <= 15.5) || (rbLeg.metric === 'RUSH_ATT' && Number(rbLeg.line) <= 4.5);
if (isLowRbLine) {
rbLeg.verdict = rbLeg.hitPct < 55 ? 'red' : 'yellow';
rbLeg.needAdjustReason = `⚠️ BẪY RB DỰ BỊ (v10.6): ${rbLeg.player} ngồi sau RB1 khỏe — dễ vào sân 1–2 snap làm mồi (0 carries, MẤT VOID)! Cân nhắc cắt bỏ.`;
}
}
});
const teamUnder = tLegs.find(l => l.metric === 'TEAM_TOTAL' && l.dir === 'UNDER');
if (teamUnder) {
const volOvers = tLegs.filter(l =>
l.dir === 'OVER' &&
['REC', 'REC_YDS', 'PASS_YDS', 'PASS_ATT', 'PASS_COMP', 'RUSH_YDS', 'RUSH_ATT', 'RUSH_REC_YDS'].includes(l.metric)
);
volOvers.forEach(sLeg => {
sLeg.verdict = 'red';
sLeg.autoFix = null;
sLeg.needAdjustReason = `🚨 V8.9 GUARDRAIL (XUNG ĐỘT TEAM UNDER): Đánh ${teamUnder.teamAbbr} Under ${teamUnder.line} làm cạn snap nhưng lại ghép ${sLeg.player} Over ${sLeg.line} — bấm ✕ cắt bỏ!`;
});
}
const rbMap = {};
tLegs.filter(l => l.dir === 'OVER' && (l.metric === 'RUSH_ATT' || l.metric === 'RUSH_YDS')).forEach(rLeg => {
const pk = canonName(rLeg.player) || normStr(rLeg.player);
if (!rbMap[pk]) rbMap[pk] = [];
rbMap[pk].push(rLeg);
});
Object.values(rbMap).forEach(arr => {
if (arr.length < 2) return;
const sorted = [...arr].sort((a, b) => (b.hitPct || 0) - (a.hitPct || 0));
const keeper = sorted[0];
sorted.slice(1).forEach(drop => {
drop.verdict = 'red';
drop.autoFix = null;
drop.needAdjustReason = `🚨 V8.9 GUARDRAIL (TRÙNG RB CHẠY BỘ): Trùng rủi ro với ${keeper.player} ${keeper.metric} (${keeper.hitPct}%) — chỉ giữ 1 chân tối ưu, bấm ✕ cắt chân thừa!`;
});
});
});
}
function applyNbaSlipAuditGuardrailsV90(audit) {
if (!audit || audit.sport !== 'NBA' || !Array.isArray(audit.legs) || !audit.legs.length) return;
const legs = audit.legs;
const scoringOverSet = new Set(['PTS', 'PRA', 'PR', 'PA', '3PM']);
const supportOverSet = new Set(['REB', 'BLK', 'STL', 'SB', 'RA']);
const byGameTeam = {};
const byGameAll = {};
legs.forEach(lg => {
if (!lg || lg.isOut || lg.unmapped || !lg.gameKey) return;
if (!byGameAll[lg.gameKey]) byGameAll[lg.gameKey] = [];
byGameAll[lg.gameKey].push(lg);
if (lg.dir === 'OVER' && lg.teamAbbr) {
const k = `${lg.gameKey}::${lg.teamAbbr}`;
if (!byGameTeam[k]) byGameTeam[k] = { scoring: [], support: [], ast: [] };
if (scoringOverSet.has(lg.metric)) byGameTeam[k].scoring.push(lg);
else if (supportOverSet.has(lg.metric)) byGameTeam[k].support.push(lg);
else if (lg.metric === 'AST') byGameTeam[k].ast.push(lg);
}
});
Object.entries(byGameTeam).forEach(([gtKey, grp]) => {
const gk = gtKey.split('::')[0];
const gMeta = audit.gameResults && audit.gameResults[gk];
const isBlowoutRisk = !!(gMeta && Number(gMeta.blowoutPct || 0) >= 22.0);
const effectiveScoring = [...grp.scoring];
const effectiveSupport = [...grp.support];
grp.ast.forEach(al => {
if (!isBlowoutRisk && effectiveSupport.length === 0) effectiveSupport.push(al);
else effectiveScoring.push(al);
});
if (effectiveScoring.length > 2) {
const sorted = [...effectiveScoring].sort((a, b) => (b.hitPct || 0) - (a.hitPct || 0));
sorted.slice(2).forEach(extra => {
if ((extra.hitPct || 0) < 58) {
extra.verdict = 'red';
extra.needAdjustReason = `🚨 V9.0.1 GUARDRAIL (CHỒNG CHÉO ${effectiveScoring.length} OVER GHI ĐIỂM/BÓNG CÙNG ĐỘI ${extra.teamAbbr}): Tự chia bánh điểm — chỉ giữ tối đa 2 chân rổ Ghi điểm (+ tối đa 1 chân REB/BLK/STL bổ trợ), bấm ✕ cắt ${extra.player}!`;
} else {
if (extra.verdict === 'green') extra.verdict = 'yellow';
extra.needAdjustReason = `⚠️ V9.0.1 GUARDRAIL (CHỒNG CHÉO ${effectiveScoring.length} OVER GHI ĐIỂM CÙNG ĐỘI ${extra.teamAbbr}): Nên giữ tối đa 2 chân Ghi điểm/đội (chỉ mở chân thứ 3 cho REB/BLK/STL hoặc AST thuần trận cân)!`;
}
});
}
});
legs.forEach(lg => {
if (!lg || lg.isOut || lg.unmapped || lg.dir !== 'UNDER' || !['PRA', 'PTS', 'PA', 'PR'].includes(lg.metric)) return;
if (lg.verdict !== 'green') return;
const sideList = (lg.side === 'away' || lg.side === 'home') ? (simState.rosters[lg.side] || []) : [...(simState.rosters.away || []), ...(simState.rosters.home || [])];
const pObj = sideList.find(p => p && (normStr(p.name) === normStr(lg.player) || canonName(p.name) === canonName(lg.player)));
if (!pObj || !pObj.isPrimaryHandler) return;
const hasMinLim = (pObj.tags || []).some(tg => /Min Limit/i.test(String(tg || '')));
if (hasMinLim) return;
const sPra = pObj.seasonPra || ((pObj.basePts || 0) + (pObj.baseReb || 0) + (pObj.baseAst || 0));
const sPts = pObj.seasonPts || (pObj.basePts || 0);
const slump = (sPra >= 15 && Math.min(pObj.l3Pra || sPra, pObj.l5Pra || sPra) <= sPra * 0.85) ||
(sPts >= 10 && Math.min(pObj.l3Pts || sPts, pObj.l5Pts || sPts) <= sPts * 0.85);
const ret = !!pObj.isReturningStar || (typeof pObj.playedInL5 === 'number' && pObj.playedInL5 <= 3);
const sRef = lg.metric === 'PRA' ? sPra : (lg.metric === 'PTS' ? sPts : lg.mean);
const sCush = lg.line > 0 ? (((lg.line - sRef) / lg.line) * 100) : 0;
if ((slump || ret) && sCush < 25.0) {
lg.verdict = 'yellow';
lg.needAdjustReason = `⚠️ V9.0.1 GUARDRAIL (BẪY UNDER CẦM BÓNG CHÍNH): ${lg.player} đang slump / mới trở lại (đệm nền mùa ${Math.round(sCush)}% < 25%) — dễ bật lại đột biến!`;
}
});
Object.values(byGameAll).forEach(gLegs => {
const defOvers = gLegs.filter(l => l.dir === 'OVER' && (l.metric === 'BLK' || l.metric === 'STL'));
const astOvers = gLegs.filter(l => l.dir === 'OVER' && l.metric === 'AST');
if (!defOvers.length || !astOvers.length) return;
defOvers.forEach(dl => {
astOvers.forEach(al => {
if (dl.teamAbbr && al.teamAbbr && dl.teamAbbr !== al.teamAbbr) {
if (al.verdict === 'green') al.verdict = 'yellow';
const msg = `⚔️ V9.0.1 TƯƠNG QUAN NGHỊCH SGP: Ghép ${al.player} (${al.teamAbbr} AST) chung với ${dl.player} (${dl.teamAbbr} ${dl.metric}) — mỗi pha block/steal đều cắt pha bóng & giảm cơ hội kiến tạo đối thủ!`;
al.needAdjustReason = al.needAdjustReason ? `${al.needAdjustReason} | ${msg}` : msg;
}
});
});
});
}
function recomputeSlipAuditJoint(audit) {
if (!audit) return;
applyNflSlipAuditGuardrailsV89(audit);
applyNbaSlipAuditGuardrailsV90(audit);
const active = (audit.legs || []).filter(l => !l.unmapped && !l.isOut && l.vals && l.vals.length > 0);
const byGame = {};
active.forEach(l => {
const k = l.gameKey || 'UNKNOWN';
if (!byGame[k]) byGame[k] = [];
byGame[k].push(l);
});
let totalJointProb = active.length > 0 ? 1.0 : 0;
let totalIndepProb = active.length > 0 ? 1.0 : 0;
Object.values(byGame).forEach(gLegs => {
const n = Math.min(...gLegs.map(l => l.vals.length));
if (n <= 0) return;
let jHits = 0;
for (let i = 0; i < n; i++) {
let ok = true;
for (let j = 0; j < gLegs.length; j++) {
if (!isSimValHit(gLegs[j].vals[i], gLegs[j].dir, gLegs[j].line)) { ok = false; break; }
}
if (ok) jHits++;
}
totalJointProb *= (jHits / n);
gLegs.forEach(l => { totalIndepProb *= clamp((l.hitPct || 0) / 100, 0.0005, 0.999); });
});
const hasOutLeg = (audit.legs || []).some(l => l.isOut);
if (hasOutLeg) totalJointProb = 0;
audit.jointHitPct = active.length ? +(totalJointProb * 100).toFixed(totalJointProb >= 0.01 ? 1 : 2) : 0;
audit.indepHitPct = active.length ? +(totalIndepProb * 100).toFixed(totalIndepProb >= 0.01 ? 1 : 2) : 0;
audit.corrDelta = +(audit.jointHitPct - audit.indepHitPct).toFixed(1);
audit.fairOddsStr = totalJointProb > 0 ? probToFairOddStr(totalJointProb) : '—';
audit.cntG = (audit.legs || []).filter(l => l.verdict === 'green').length;
audit.cntY = (audit.legs || []).filter(l => l.verdict === 'yellow').length;
audit.cntR = (audit.legs || []).filter(l => l.verdict === 'red').length;
audit.cntNeedFix = audit.cntY + audit.cntR;
}
function renderFullSlipAuditBox() {
const audit = getActiveSlipAudit();
if (!audit) return '';
const sp = simState.sport;
const legs = audit.legs || [];
if (!audit.running && !legs.length) return '';
const gameChips = Object.entries(audit.gameResults || {}).map(([gk, gr]) => {
const isActive = gk === simState.selectedGameKey;
return `<button type="button" class="sim-lotto-pill ${isActive ? 'active' : ''}" onclick="window.CheckKeoSimulator.slipFocusGame('${esc(gk)}')">${esc(gr.awayAbbr)} ${gr.avgAway} - ${gr.avgHome} ${esc(gr.homeAbbr)}</button>`;
}).join('');
const visibleLegs = legs
.map((lg, idx) => ({ lg, idx }))
.filter(({ lg }) => {
if (slipAuditFilter === 'NEED_FIX') return lg.verdict !== 'green';
if (slipAuditFilter === 'GREEN') return lg.verdict === 'green';
return true;
});
const fixableCnt = legs.filter(l => l.verdict !== 'green' && l.autoFix).length;
    return `
      <div id="ckSimFullSlipBox" style="padding:11px;border-radius:14px;margin-bottom:11px;background:linear-gradient(180deg, rgba(12, 56, 32, 0.92), rgba(8, 37, 21, 0.94));border:1.6px solid rgba(254,240,138,0.82);box-shadow:0 8px 24px rgba(6, 30, 17, 0.5);">
        <div class="sim-panel-title" style="margin-bottom:7px;flex-wrap:wrap;">
          <span style="font-size:11.8px;color:#fef08a;">🎫 CHẤM TOÀN VÉ 3,000 SIMS (${legs.length} CHÂN · ${Object.keys(audit.gameResults || {}).length} TRẬN)</span>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.openFromScannedSlip({ manual: true })" title="Chạy lại 3,000 Sims toàn vé">🔄</button>
            <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.clearSlipAudit()" title="Đóng khung chấm toàn vé">✕</button>
          </div>
        </div>

        ${audit.running ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:9px 10px;border-radius:10px;background:rgba(251,191,36,0.20);border:1px solid #fde047;color:#fef9c3;font-size:11.6px;font-weight:800;margin-bottom:8px;">
            <span>⏳ ${esc(audit.progressText || 'Đang chạy 3,000 Sims cho toàn bộ các trận trên vé...')}</span>
            <button type="button" class="sim-btn" style="padding:4px 9px;font-size:10.6px;border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.resetSimScan()">⏹ Dừng &amp; Xóa</button>
          </div>
        ` : ''}

        ${gameChips ? `<div class="sim-lotto-pills" style="margin-bottom:7px;">${gameChips}</div>` : ''}

        ${!audit.running && legs.length ? `
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-bottom:7px;">
            <button type="button" class="sim-lotto-pill ${slipAuditFilter === 'ALL' ? 'active' : ''}" onclick="window.CheckKeoSimulator.setSlipAuditFilter('ALL')">Tất cả (${legs.length})</button>
            <button type="button" class="sim-lotto-pill ${slipAuditFilter === 'NEED_FIX' ? 'active' : ''}" style="${slipAuditFilter === 'NEED_FIX' ? '' : 'border-color:rgba(250,204,21,0.65);color:#fef08a;'}" onclick="window.CheckKeoSimulator.setSlipAuditFilter('NEED_FIX')">⚠️ Cần chỉnh (${audit.cntNeedFix})</button>
            <button type="button" class="sim-lotto-pill ${slipAuditFilter === 'GREEN' ? 'active' : ''}" style="${slipAuditFilter === 'GREEN' ? '' : 'border-color:rgba(74,222,128,0.65);color:#bbf7d0;'}" onclick="window.CheckKeoSimulator.setSlipAuditFilter('GREEN')">🟢 Đã đạt (${audit.cntG})</button>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;padding:7px 9px;border-radius:10px;margin-bottom:8px;background:rgba(251,191,36,0.16);border:1px solid #fde047;font-size:11px;color:#fffbeb;">
            <span>🔗 <strong>Ăn GỘP (${legs.filter(l => !l.unmapped && !l.isOut).length} chân Sim):</strong> <strong style="color:#4ade80;font-size:12.6px;">${audit.jointHitPct}%</strong> (Fair <strong>${esc(audit.fairOddsStr)}</strong>)</span>
            <span style="color:#fef3c7;font-weight:800;">🟢${audit.cntG} · 🟡${audit.cntY} · 🔴${audit.cntR}</span>
          </div>

          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px;">
            ${fixableCnt > 0 ? `<button type="button" class="sim-btn gold" style="padding:6px 9px;font-size:11px;" onclick="window.CheckKeoSimulator.slipAutoFixAll()">✨ Tự Chỉnh (${fixableCnt})</button>` : ''}
            ${audit.cntR > 0 ? `<button type="button" class="sim-btn" style="padding:6px 9px;font-size:11px;border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.slipRemoveAllReds()">✂️ Cắt Hết 🔴 (${audit.cntR})</button>` : ''}
            <button type="button" class="sim-btn gold" style="padding:6px 10px;font-size:11.2px;flex:1;" onclick="window.CheckKeoSimulator.slipCopyGambly(false)">⚡ Copy Vé Đã Chỉnh (${legs.length})</button>
            ${audit.cntG > 0 && audit.cntG < legs.length ? `<button type="button" class="sim-btn" style="padding:6px 9px;font-size:11px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.slipCopyGambly(true)">🟢 Chỉ Copy 🟢 (${audit.cntG})</button>` : ''}
            <button type="button" class="sim-btn" style="padding:6px 9px;font-size:11px;" onclick="window.CheckKeoSimulator.slipCopyReportGemini(false)">📋 Gemini</button>
          </div>

          <div class="sim-prop-list">
            ${visibleLegs.map(({ lg, idx }) => {
const icon = lg.verdict === 'green' ? '🟢' : (lg.verdict === 'red' ? '🔴' : '🟡');
const borderC = lg.verdict === 'green' ? '#4ade80' : (lg.verdict === 'red' ? '#f87171' : '#fde047');
const stepSz = getStepForSlipLeg(lg, sp);
const canNudge = !lg.unmapped && !lg.isOut && lg.dir !== 'ML' && lg.metric !== 'DD';
const canFlip = !lg.unmapped && !lg.isOut && (lg.dir === 'OVER' || lg.dir === 'UNDER') && lg.metric !== 'DD' && lg.metric !== 'ANYTIME_TD' && lg.metric !== 'ANYTIME_GOAL';
const isTeamMkt = (lg.dir === 'SPREAD' || lg.dir === 'ML' || lg.metric === 'GAME_TOTAL' || lg.metric === 'TEAM_TOTAL');
const unitPt = sp === 'NHL' ? 'b' : 'đ';
const cushStr = isTeamMkt
? `${lg.cushPts >= 0 ? '+' : ''}${lg.cushPts}${unitPt}`
: `${lg.cushPct >= 0 ? '+' : ''}${lg.cushPct}%`;
const projTxt = (lg.dir === 'SPREAD' || lg.dir === 'ML')
? `Hiệu số TB: ${lg.mean >= 0 ? '+' : ''}${lg.mean} (P20–P80: ${lg.p20} → ${lg.p80})`
: `Dự phóng: ${lg.mean} (P20–P80: ${lg.p20}–${lg.p80})`;
              return `<div class="sim-prop-card" style="border-left:3.5px solid ${borderC};">
                <div class="sim-prop-top">
                  <span style="min-width:0;flex:1;">
                    ${icon} <strong>${esc(lg.player)}</strong>
                    <span style="color:#fde68a;font-size:10px;"> (${esc(lg.matchup)})</span>
                    ${lg.isGtd ? '<span class="sim-badge-mini warn">GTD</span>' : ''}
                    ${lg.isAdjusted ? '<span class="sim-badge-mini">✏️ Đã chỉnh</span>' : ''}
                    · <strong style="color:#fef08a;">${esc(formatSlipLegLabel(lg, sp))}</strong>
                  </span>
                  <span style="display:flex;align-items:center;gap:4px;flex:0 0 auto;">
                    ${canNudge ? `<button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.slipNudgeLeg(${idx}, -${stepSz})">-${stepSz}</button><button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.slipNudgeLeg(${idx}, ${stepSz})">+${stepSz}</button>` : ''}
                    ${canFlip ? `<button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.slipFlipDir(${idx})" title="Đổi Over/Under">⇄</button>` : ''}
                    ${lg.isAdjusted ? `<button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.slipResetLeg(${idx})" title="Về mốc gốc">↺</button>` : ''}
                    <button type="button" class="del-btn" style="padding:1px 6px;font-size:10px;" onclick="window.CheckKeoSimulator.slipRemoveLeg(${idx})">✕</button>
                  </span>
                </div>

                ${lg.unmapped || lg.isOut ? `
                  <div style="margin-top:4px;font-size:10.8px;color:${lg.isOut ? '#fca5a5' : '#fde68a'};">${esc(lg.isOut ? lg.needAdjustReason : lg.unmappedReason)}</div>
                ` : `
                  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:4px;font-size:11px;color:#fef3c7;">
                    <span>${esc(projTxt)}</span>
                    <span>Hit-Rate: <strong style="color:${borderC};">${lg.hitPct}%</strong> · Đệm: <strong>${esc(cushStr)}</strong></span>
                  </div>
                  <div class="sim-hist">${(lg.hist || []).map(h => `<div class="sim-hist-bar" style="height:${Math.max(12, h.pct)}%;background:${h.isHit ? '#4ade80' : 'rgba(248,113,113,0.55)'};"></div>`).join('')}</div>
                  ${lg.needAdjustReason ? `<div style="margin-top:4px;font-size:10.6px;color:${lg.verdict === 'red' ? '#fecaca' : '#fef08a'};">${esc(lg.needAdjustReason)}</div>` : ''}
                  ${lg.autoFix ? `<button type="button" class="sim-mini-pick-btn" style="margin-top:5px;width:100%;padding:5px 8px;text-align:left;" onclick="window.CheckKeoSimulator.slipApplyAutoFix(${idx})">✨ Chỉnh Chuẩn 1 Chạm: ${esc(lg.autoFix.label)}</button>` : ''}
                `}
              </div>`;
            }).join('') || `<div style="font-size:11.3px;color:#bbf7d0;text-align:center;padding:8px;">✅ Không có chân nào khớp bộ lọc này!</div>`}
          </div>
        ` : ''}
      </div>
    `;
}
function stripHeavyArraysFromMc(mc) {
if (!mc) return;
mc._rawScores = null;
mc._playerDist = null;
if (mc.boxForecast) {
['away', 'home'].forEach(sd => {
(mc.boxForecast[sd] || []).forEach(r => {
if (!r || !r.stats) return;
Object.values(r.stats).forEach(st => { if (st && st.arr) st.arr = null; });
});
});
}
}
async function openFromScannedSlip(opts = {}) {
injectStyles();
const b = bridge();
if (b && b.isAiRunning && b.isAiRunning()) {
if (opts.autoTriggered) return;
if (b.isSlipQueuedAfterAi && b.isSlipQueuedAfterAi()) {
if (b.abortAiAndRunSim) b.abortAiAndRunSim();
} else {
if (b.queueOpenSlipAfterAi) b.queueOpenSlipAfterAi();
if (b.showToast) b.showToast('⏳ Đã xếp hàng! AI xong sẽ tự chạy 3,000 Sims (chạm thêm 1 lần nữa để Dừng AI & chạy Sim ngay).');
}
return;
}
if (b && b.setComputeBusy) b.setComputeBusy(true);
try {
return await openFromScannedSlipInner(opts);
} finally {
if (b && b.setComputeBusy) b.setComputeBusy(false);
}
}
async function openFromScannedSlipInner(opts = {}) {
const b = bridge();
const sp = (b && b.getActiveSport) ? b.getActiveSport() : simState.sport;
const rawLegs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
const spGamesObj = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [], all: [] };
const allGames = (spGamesObj.all && spGamesObj.all.length) ? spGamesObj.all : (spGamesObj.today || []);
simState.sport = sp;
simState.subTab = 'mc';
simClearedBySport[sp] = false;
dismissedSlipSigBySport[sp] = '';
if (b && b.switchSubView) b.switchSubView('sim');
if (!rawLegs || !rawLegs.length) {
await syncFromCheckKeo({ force: true, manual: !!opts.manual });
return;
}
const mySeq = ++slipAuditSeq;
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
const simLegs = rawLegs.map(l => convertCheckKeoLegToSimLeg(l, allGames, sp));
const gameCounts = {};
const gameObjMap = {};
simLegs.forEach(sl => {
if (!sl.gameKey || sl.unmapped) return;
const gObj = allGames.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === sl.gameKey);
if (gObj) {
gameCounts[sl.gameKey] = (gameCounts[sl.gameKey] || 0) + 1;
gameObjMap[sl.gameKey] = gObj;
}
});
const uniqueGameKeys = Object.keys(gameCounts).sort((a, b2) => gameCounts[b2] - gameCounts[a]);
const audit = {
sport: sp,
slipSig: rawLegs.map(l => l && l.id).filter(Boolean).join(','),
running: true,
progressText: `Đang chạy 3,000 Sims cho ${simLegs.length} chân (${uniqueGameKeys.length} trận)...`,
gamesDone: 0,
gamesTotal: uniqueGameKeys.length,
gameResults: {},
legs: simLegs,
jointHitPct: 0, indepHitPct: 0, corrDelta: 0, fairOddsStr: '—',
cntG: 0, cntY: 0, cntR: 0, cntNeedFix: 0
};
slipAuditBySport[sp] = audit;
slipAuditFilter = 'ALL';
if (!simState.mounted || !simState.activeGame) {
const firstG = (uniqueGameKeys.length && gameObjMap[uniqueGameKeys[0]]) || allGames[0] || createDemoGameForSport(sp);
simState.gamesList = allGames.length ? allGames : [firstG];
simState.activeGame = firstG;
simState.selectedGameKey = `${firstG.league}:${firstG.awayAbbr}@${firstG.homeAbbr}`;
simState.mounted = true;
} else {
simState.gamesList = allGames.length ? allGames : simState.gamesList;
}
renderAll();
let primaryStateBackup = null;
for (let gi = 0; gi < uniqueGameKeys.length; gi++) {
if (mySeq !== slipAuditSeq) return;
const gk = uniqueGameKeys[gi];
const gObj = gameObjMap[gk];
audit.progressText = `Đang chạy 3,000 Sims (${gi + 1}/${uniqueGameKeys.length} trận: ${gObj.awayAbbr} @ ${gObj.homeAbbr})...`;
renderMcTab();
await new Promise(r => setTimeout(r, 25));
if (mySeq !== slipAuditSeq) return;
simState.selectedGameKey = gk;
simState.activeGame = gObj;
await hydrateGameData(gObj, rawLegs, gamesHw, { batchMode: true });
if (mySeq !== slipAuditSeq) return;
const mc = simState.mcResults;
if (mc) {
audit.gameResults[gk] = {
gameKey: gk,
awayAbbr: gObj.awayAbbr,
homeAbbr: gObj.homeAbbr,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal,
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
blowoutPct: mc.blowoutPct,
seedCode: mc.seedCode,
nSims: mc.nSims
};
simLegs.filter(sl => sl.gameKey === gk).forEach(sl => {
extractValsForSlipLeg(sl, mc, simState.rosters, gObj, sp);
scoreSlipLegFromVals(sl, cProf, sp);
});
}
if (gi > 0 && simState.mcResults) {
stripHeavyArraysFromMc(simState.mcResults);
}
if (gi === 0) {
primaryStateBackup = {
gameKey: gk,
gameObj: gObj,
tuners: { ...simState.tuners },
rosters: {
away: (simState.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (simState.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
},
hwFactors: [...(simState.hwFactors || [])],
hwNotesText: simState.hwNotesText,
autoSourceTag: simState.autoSourceTag,
realStatsCount: simState.realStatsCount,
props: (simState.props || []).map(p => ({ ...p })),
mcResults: simState.mcResults
};
}
audit.gamesDone = gi + 1;
}
simLegs.forEach(sl => {
if (!sl.unmapped && !sl.isOut && (!sl.vals || !sl.vals.length)) {
sl.unmapped = true;
sl.unmappedReason = sl.gameKey ? `Không tìm thấy dữ liệu trận ${sl.matchup} ở ngày đang chọn` : 'Chưa khớp được cặp đấu cho chân này';
sl.verdict = sl.hwStatus || 'yellow';
}
});
if (primaryStateBackup && uniqueGameKeys.length > 1) {
simState.selectedGameKey = primaryStateBackup.gameKey;
simState.activeGame = primaryStateBackup.gameObj;
simState.tuners = primaryStateBackup.tuners;
simState.rosters = primaryStateBackup.rosters;
simState.hydratedGameKey = primaryStateBackup.gameKey;
simState.hwFactors = primaryStateBackup.hwFactors;
simState.hwNotesText = primaryStateBackup.hwNotesText;
simState.autoSourceTag = primaryStateBackup.autoSourceTag;
simState.realStatsCount = primaryStateBackup.realStatsCount;
simState.props = primaryStateBackup.props;
simState.mcResults = primaryStateBackup.mcResults;
}
audit.running = false;
recomputeSlipAuditJoint(audit);
resetLiveGame();
saveCurrentSimWorkspace();
renderAll();
const simViewEl = document.getElementById('viewSimV8');
if (simViewEl && typeof simViewEl.scrollIntoView === 'function') {
try { simViewEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
}
if (b && b.showToast) {
b.showToast(`✅ Đã chấm 3,000 Sims đủ ${simLegs.length} chân (${uniqueGameKeys.length} trận): 🟢${audit.cntG} · 🟡${audit.cntY} · 🔴${audit.cntR}!`);
}
}
function renderSgpxBasketBoxImpl(isLotto = false) {
const basket = isLotto ? (lottoSgpxBasketUnified || []) : (sgpxBasketUnified || []);
if (!basket.length) return '';
let totalLegs = 0;
let combinedProb = 1.0;
const sportsSet = [];
basket.forEach(gEntry => {
const gSp = gEntry.sport || String(gEntry.gameKey || '').split(':')[0] || 'NBA';
if (!sportsSet.includes(gSp)) sportsSet.push(gSp);
totalLegs += (gEntry.legs || []).length;
const cp = clamp((Number(gEntry.clusterJointPct) || 50) / 100, 0.005, 0.99);
combinedProb *= cp;
});
const combPctStr = (combinedProb * 100 >= 1) ? (combinedProb * 100).toFixed(1) : (combinedProb * 100).toFixed(2);
const combFairOdd = probToFairOddStr(combinedProb);
const sportsLabel = sportsSet.join(' + ');
const boxBg = isLotto
? 'linear-gradient(180deg, rgba(154,52,18,0.48), rgba(8, 37, 21, 0.94))'
: 'linear-gradient(180deg, rgba(120,53,15,0.42), rgba(8, 37, 21, 0.92))';
const boxBorder = isLotto ? 'rgba(249,115,22,0.86)' : 'rgba(251,191,36,0.78)';
const titleColor = isLotto ? '#fed7aa' : '#fef08a';
const titleText = isLotto
? `🔥 GIỎ SGPx LOTO (1-1) RIÊNG [${esc(sportsLabel)}] (${basket.length} TRẬN · ${totalLegs} CHÂN)`
: `🧺 GIỎ SGPx PROPS THƯỜNG [${esc(sportsLabel)}] (${basket.length} TRẬN · ${totalLegs} CHÂN)`;
const subNote = isLotto
? '🎯 Giỏ SGP+ Loto tách riêng hoàn toàn khỏi Props thường — tự giữ qua NBA · NHL · NFL để gom vé 6–8 chân ăn to!'
: '🔗 Giỏ SGPx Props thường tách riêng khỏi Loto — tự giữ nguyên khi chuyển qua lại giữa NBA · NHL · NFL!';
const rmGameFn = isLotto ? 'removeLottoSgpxGame' : 'removeSgpxGame';
const rmLegFn = isLotto ? 'removeLottoSgpxLeg' : 'removeSgpxLeg';
const copyGamFn = isLotto ? 'copyLottoSgpxGambly' : 'copySgpxGambly';
const copyGemFn = isLotto ? 'copyLottoSgpxForGemini' : 'copySgpxForGemini';
const clearFn = isLotto ? 'clearLottoSgpxBasket' : 'clearSgpxBasket';
const copyBtnLbl = isLotto ? `⚡ Copy SGPx Loto (.5 · ${totalLegs})` : `⚡ Copy SGPx Props (.5 · ${totalLegs})`;
    return `
      <div style="padding:11px;border-radius:14px;margin-bottom:11px;background:${boxBg};border:1.5px solid ${boxBorder};box-shadow:0 6px 20px rgba(2,16,9,0.52);">
        <div class="sim-panel-title" style="margin-bottom:6px;flex-wrap:wrap;">
          <span style="color:${titleColor};font-size:11.5px;">${titleText}</span>
          <span style="font-size:10.5px;color:#4ade80;font-weight:900;">Ăn gộp ${combPctStr}% · Fair ${esc(combFairOdd)}</span>
        </div>
        <div style="font-size:10.4px;color:#fef3c7;margin-bottom:7px;">${subNote}</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px;">
          ${basket.map((gEntry, gIdx) => {
const gSp = gEntry.sport || String(gEntry.gameKey || '').split(':')[0] || 'NBA';
const modeIcon = gEntry.mode === 'manual' ? '✏️' : (gEntry.mode === 'sharp' ? '💎' : (gEntry.mode === 'market' ? '🔥' : (gEntry.mode === 'safe' ? '🛡️' : '🎯')));
const dirBadge = isLotto
? (gSp === 'NHL' ? '🚨 Goal 1-1' : (gSp === 'NFL' ? '🏈 TD 1-1' : (gEntry.shootMetric === 'AST' ? '🎯 AST 1-1' : (gEntry.shootMetric === 'REB' ? '🏀 REB 1-1' : '🔥 3PM 1-1'))))
: (gEntry.mode === 'manual' ? 'Tự Chọn' : (gEntry.dir === 'under' ? '🔽 Under' : (gEntry.dir === 'over' ? '🔼 Over' : '🔀 Mix')));
            return `
            <div style="padding:7px 8px;border-radius:10px;background:rgba(7, 34, 19, 0.82);border:1px solid ${isLotto ? 'rgba(249,115,22,0.42)' : 'rgba(253,224,71,0.34)'};">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;font-size:10.8px;">
                <strong style="color:${titleColor};">${sportIconOf(gSp)} [${esc(gSp)}] ${esc(gEntry.matchup)} (${gEntry.legs.length} chân · ${dirBadge} · ${modeIcon})</strong>
                <span style="display:flex;align-items:center;gap:5px;">
                  <span style="color:#86efac;font-weight:800;">Cụm ${gEntry.clusterJointPct}% (${esc(gEntry.clusterFairOdd || probToFairOddStr(gEntry.clusterJointPct / 100))})</span>
                  <button type="button" class="del-btn" style="padding:1px 6px;font-size:9.8px;" onclick="window.CheckKeoSimulator.${rmGameFn}(${gIdx})">✕</button>
                </span>
              </div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${gEntry.legs.map((lg, lIdx) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.9px;color:#fffbeb;padding-left:6px;border-left:2.5px solid ${isLotto ? '#fb923c' : (lg.dir === 'UNDER' ? '#38bdf8' : '#4ade80')};">
                    <span>${lg.metric === 'GAME_TOTAL' ? '🛡️ ' : ''}${esc(lg.player)} <strong style="color:${lg.dir === 'UNDER' ? '#7dd3fc' : '#fef08a'};">${lg.metric === 'DD' ? 'Double-Double' : `${lg.periodScope ? esc(lg.periodScope) + ' ' : ''}${lg.dir} ${lg.line} ${esc(SHORT_METRIC[lg.metric] || lg.metric)}`}</strong></span>
                    <span style="display:flex;align-items:center;gap:5px;font-size:10px;color:#fde68a;">
                      <span>${lg.hitPct}% (${esc(lg.fairOdd || probToFairOddStr((lg.hitPct || 60) / 100))})</span>
                      <button type="button" class="sim-step-btn" style="padding:0 5px;font-size:9.5px;" onclick="window.CheckKeoSimulator.${rmLegFn}(${gIdx}, ${lIdx})">✕</button>
                    </span>
                  </div>
                `).join('')}
              </div>
            </div>
            `;
          }).join('')}
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" class="sim-btn gold" style="flex:1;padding:7px 10px;font-size:11.3px;" onclick="window.CheckKeoSimulator.${copyGamFn}()">${copyBtnLbl}</button>
          <button type="button" class="sim-btn" style="padding:7px 9px;font-size:11px;" onclick="window.CheckKeoSimulator.${copyGemFn}()">📋 Gemini</button>
          <button type="button" class="sim-btn" style="padding:7px 9px;font-size:11px;border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.${clearFn}()">🧹 Xóa</button>
        </div>
      </div>
    `;
}
function renderSgpxBasketBox() {
return renderSgpxBasketBoxImpl(false);
}
function renderLottoSgpxBasketBox() {
return renderSgpxBasketBoxImpl(true);
}
const SIM_AUTOPILOT_KEY = 'checkkeo_autopilot_v110';
const SIM_AUTOPILOT_TTL_MS = 20 * 60 * 1000;
let autoPilotSeq = 0;
function makeEmptyAutoPilotState(sp) {
return {
sport: sp,
slateDate: '',
windowFilter: 'all', // 'all' | 'early' | 'late'
dirFilter: 'over',   // v9.6: 'over' (Mặc định Thuần Over!) | 'mix' (Phối Hợp) | 'under' (Thuần Under)
legMode: 'auto',     // v9.6: 'auto' (Điểm ngọt 4-4-3) | '3' | '4' | '5'
bombStyle: 'mix',    // NBA: 'mix' | 'reb' | '3pm'
nflBombMode: 'td',   // v10.5 NFL Vé 3: 'td' (Thuần TD) | 'alt_yards' (Trần Alt Yards P80–P90)
kalshiLegCount: sp === 'NBA' ? 10 : (sp === 'NFL' ? 8 : 6), // v10.8.4: Kalshi Combo Liên Trận (8/10/12 chân)
playoffPace: false,  // v9.6.2: Công tắc Nhịp Playoff / Siết Thủ (-8% Pace) cho chung kết / tâm điểm thủ chặt
wasPlayoffPace: false,
useAiHomework: true, // v10.5.3: Tự chạy Master Homework 13 BOX + Coach/QB Plan cho toàn bộ trận TRƯỚC khi chạy Sims!
hw13InjectedCount: 0,
testMode: false,     // v9.5: Mặc định TẮT để bảo vệ lúc đánh thật; bật lên để Backtest trận đã/đang đá
wasBacktest: false,
running: false,
aborted: false,
grading: false,
gradedAtStr: '',
gradeResults: {},
scannedAt: 0,
scannedAtStr: '',
progressText: '',
gamesDone: 0,
gamesTotal: 0,
skippedStarted: 0,
scannedGames: [],
failedGames: [],
pools: { core: [], mid: [], bomb: [], q1: [], sgpBombs: [], nflAltYards: [], kalshiGames: [], kalshiLegs: [], v109Games: [] },
reroll: { core: 0, mid: 0, bomb: 0, q1: 0, kalshi: 0 },
seenCooldown: { core: [], mid: [], bomb: [], q1: [], kalshi: [] },
legSwaps: { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {} },
tickets: { core: null, mid: null, bomb: null, q1: null, kalshi: null, m1: null, m2: null }
};
}
const autoPilotBySport = {
NBA: makeEmptyAutoPilotState('NBA'),
NHL: makeEmptyAutoPilotState('NHL'),
NFL: makeEmptyAutoPilotState('NFL')
};
function getNowCstPartsV94() {
try {
const now = new Date();
const dParts = new Intl.DateTimeFormat('en-CA', {
timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit'
}).formatToParts(now);
const tParts = new Intl.DateTimeFormat('en-US', {
timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', hour12: false
}).formatToParts(now);
const dateStr = `${dParts.find(p => p.type === 'year').value}-${dParts.find(p => p.type === 'month').value}-${dParts.find(p => p.type === 'day').value}`;
const hr = parseInt(tParts.find(p => p.type === 'hour').value, 10) % 24;
const mn = parseInt(tParts.find(p => p.type === 'minute').value, 10) || 0;
return { dateStr, minutes: hr * 60 + mn };
} catch (e) {
const d = new Date();
return { dateStr: d.toISOString().slice(0, 10), minutes: d.getHours() * 60 + d.getMinutes() };
}
}
function classifyGameTimeV94(gameObj, sp) {
if (!gameObj) return { isStarted: false, windowTag: 'early', startMin: 1140 };
const tStr = String(gameObj.timeStr || '').trim();
const gDate = String(gameObj.gameDate || (document.getElementById('slateDate')?.value) || '').trim();
const nowCst = getNowCstPartsV94();
if (/\b(final|live|in\s*progress|halftime|half|ot|end\s*of|q[1-4]|p[1-3]|1st|2nd|3rd|4th)\b/i.test(tStr)) {
return { isStarted: true, windowTag: 'early', startMin: 0 };
}
let startMin = sp === 'NFL' ? (12 * 60) : (19 * 60);
const m = tStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
if (m) {
let hr = parseInt(m[1], 10);
const mn = parseInt(m[2], 10);
const ap = m[3].toUpperCase();
if (ap === 'PM' && hr < 12) hr += 12;
if (ap === 'AM' && hr === 12) hr = 0;
startMin = hr * 60 + mn;
}
let isStarted = false;
if (gDate && nowCst.dateStr) {
if (gDate < nowCst.dateStr) isStarted = true;
else if (gDate === nowCst.dateStr && startMin <= nowCst.minutes + 2) isStarted = true;
}
const cutoffMin = sp === 'NFL' ? (14 * 60 + 30) : (19 * 60 + 45); // NFL: <2:30 PM CST; NBA/NHL: <7:45 PM CST
const windowTag = startMin < cutoffMin ? 'early' : 'late';
return { isStarted, windowTag, startMin };
}
function syncAutoPilotTestModeForDateV101(ap) {
if (!ap) return;
const curDate = String((document.getElementById('slateDate') && document.getElementById('slateDate').value) || '').trim();
const todayCst = getNowCstPartsV94().dateStr;
if (!curDate || !todayCst) return;
if (ap._lastAutoDateMode !== curDate) {
ap._lastAutoDateMode = curDate;
ap.testMode = (curDate < todayCst);
if (ap.slateDate && ap.slateDate !== curDate && !ap.running) {
ap.tickets = { core: null, mid: null, bomb: null, q1: null, kalshi: null, m1: null, m2: null };
ap.scannedGames = [];
ap.pools = { core: [], mid: [], bomb: [], q1: [], sgpBombs: [], nflAltYards: [], kalshiGames: [], kalshiLegs: [], v109Games: [] };
ap.gradeResults = {};
ap.gradedAtStr = '';
}
}
}
function getEligibleGamesForAutoPilotV94(sp, windowFilter = 'all', includeStarted = false) {
const b = bridge();
const spGamesObj = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [], all: [] };
const selDateStr = String((document.getElementById('slateDate') && document.getElementById('slateDate').value) || '').trim();
const todayOnly = (Array.isArray(spGamesObj.today) ? spGamesObj.today : []).filter(g => {
if (!g || g._isDemo || !g.awayAbbr || !g.homeAbbr) return false;
if (g.isNextDay || (Number(g.dayOffset) || 0) > 0) return false;
if (selDateStr && g.gameDate && g.gameDate !== selDateStr) return false;
return true;
});
const multiDayAll = (Array.isArray(spGamesObj.all) ? spGamesObj.all : []).filter(g => g && !g._isDemo && g.awayAbbr && g.homeAbbr);
const realList = todayOnly.length ? todayOnly : (includeStarted ? multiDayAll : todayOnly);
const openAll = [];
const openEarly = [];
const openLate = [];
let skippedStarted = 0;
let startedCount = 0;
realList.forEach(g => {
const info = classifyGameTimeV94(g, sp);
if (info.isStarted) {
startedCount++;
if (!includeStarted) {
skippedStarted++;
return;
}
}
const wrapped = { game: g, ...info };
openAll.push(wrapped);
if (info.windowTag === 'early') openEarly.push(wrapped);
else openLate.push(wrapped);
});
openAll.sort((a, b2) => a.startMin - b2.startMin);
openEarly.sort((a, b2) => a.startMin - b2.startMin);
openLate.sort((a, b2) => a.startMin - b2.startMin);
const selected = windowFilter === 'early'
? openEarly
: (windowFilter === 'late' ? openLate : openAll);
return {
totalSlate: realList.length,
skippedStarted,
startedCount,
openAll: openAll.map(x => x.game),
openEarly: openEarly.map(x => x.game),
openLate: openLate.map(x => x.game),
selected: selected.map(x => x.game)
};
}
function saveAutoPilotCacheV94(sp) {
try {
const ap = autoPilotBySport[sp];
if (!ap || !ap.scannedAt) return;
const allSaved = JSON.parse(localStorage.getItem(SIM_AUTOPILOT_KEY) || '{}');
allSaved[sp] = {
sport: ap.sport,
slateDate: ap.slateDate,
windowFilter: ap.windowFilter,
dirFilter: ap.dirFilter || 'over',
legMode: ap.legMode || 'auto',
bombStyle: ap.bombStyle,
nflBombMode: ap.nflBombMode || 'td',
kalshiLegCount: Number(ap.kalshiLegCount) || (sp === 'NBA' ? 10 : (sp === 'NFL' ? 8 : 6)),
playoffPace: !!ap.playoffPace,
wasPlayoffPace: !!ap.wasPlayoffPace,
useAiHomework: ap.useAiHomework !== false,
hw13InjectedCount: ap.hw13InjectedCount || 0,
wasBacktest: !!ap.wasBacktest,
scannedAt: ap.scannedAt,
scannedAtStr: ap.scannedAtStr,
skippedStarted: ap.skippedStarted,
scannedGames: ap.scannedGames,
failedGames: Array.isArray(ap.failedGames) ? ap.failedGames : [],
pools: ap.pools,
reroll: ap.reroll,
seenCooldown: ap.seenCooldown,
legSwaps: ap.legSwaps,
gradedAtStr: ap.gradedAtStr || '',
gradeResults: ap.gradeResults || {}
};
localStorage.setItem(SIM_AUTOPILOT_KEY, JSON.stringify(allSaved));
} catch (e) {}
}
function loadAutoPilotCacheV94() {
try {
const allSaved = JSON.parse(localStorage.getItem(SIM_AUTOPILOT_KEY) || '{}');
if (!allSaved || typeof allSaved !== 'object') return;
['NBA', 'NHL', 'NFL'].forEach(sp => {
const s = allSaved[sp];
if (!s || !s.scannedAt || (Date.now() - s.scannedAt) > SIM_AUTOPILOT_TTL_MS) return;
const ap = autoPilotBySport[sp];
ap.slateDate = s.slateDate || '';
ap.windowFilter = s.windowFilter || 'all';
ap.dirFilter = (s.dirFilter === 'mix' || s.dirFilter === 'under') ? s.dirFilter : 'over';
ap.legMode = ['auto', '3', '4', '5'].includes(String(s.legMode || '')) ? String(s.legMode) : 'auto';
ap.bombStyle = s.bombStyle || 'mix';
ap.nflBombMode = (s.nflBombMode === 'alt_yards') ? 'alt_yards' : 'td';
ap.kalshiLegCount = Number(s.kalshiLegCount) || (sp === 'NBA' ? 10 : (sp === 'NFL' ? 8 : 6));
ap.playoffPace = !!s.playoffPace;
ap.wasPlayoffPace = !!s.wasPlayoffPace;
ap.useAiHomework = s.useAiHomework !== false;
ap.hw13InjectedCount = s.hw13InjectedCount || 0;
ap.wasBacktest = !!s.wasBacktest;
ap.scannedAt = s.scannedAt;
ap.scannedAtStr = s.scannedAtStr || '';
ap.skippedStarted = s.skippedStarted || 0;
ap.scannedGames = Array.isArray(s.scannedGames) ? s.scannedGames : [];
ap.failedGames = Array.isArray(s.failedGames) ? s.failedGames : [];
ap.pools = (s.pools && typeof s.pools === 'object') ? {
core: Array.isArray(s.pools.core) ? s.pools.core : [],
mid: Array.isArray(s.pools.mid) ? s.pools.mid : [],
bomb: Array.isArray(s.pools.bomb) ? s.pools.bomb : [],
q1: Array.isArray(s.pools.q1) ? s.pools.q1 : [],
sgpBombs: Array.isArray(s.pools.sgpBombs) ? s.pools.sgpBombs : [],
nflAltYards: Array.isArray(s.pools.nflAltYards) ? s.pools.nflAltYards : [],
kalshiGames: Array.isArray(s.pools.kalshiGames) ? s.pools.kalshiGames : [],
kalshiLegs: Array.isArray(s.pools.kalshiLegs) ? s.pools.kalshiLegs : [],
v109Games: Array.isArray(s.pools.v109Games) ? s.pools.v109Games : []
} : { core: [], mid: [], bomb: [], q1: [], sgpBombs: [], nflAltYards: [], kalshiGames: [], kalshiLegs: [], v109Games: [] };
ap.reroll = { core: 0, mid: 0, bomb: 0, q1: 0, kalshi: 0, ...(s.reroll || {}) };
ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [], ...(s.seenCooldown || {}) };
ap.legSwaps = { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {}, ...(s.legSwaps || {}) };
ap.gradedAtStr = s.gradedAtStr || '';
ap.gradeResults = (s.gradeResults && typeof s.gradeResults === 'object') ? s.gradeResults : {};
buildAutoPilotTicketsV94(ap);
});
} catch (e) {}
}
function extractAutoPilotCandidatesFromMcV94(mc, gameObj, sp, liveEvBundle = null) {
if (!mc || !gameObj) return { core: [], mid: [], bomb: [], q1: [] };
const gk = `${sp}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
const matchup = `${gameObj.awayAbbr} @ ${gameObj.homeAbbr}${gameObj.isNextDay && gameObj.gameDate ? ` (${gameObj.gameDate.slice(5)})` : ''}`;
const boPct = Number(mc.blowoutPct) || 18;
const simSpreadAbs = Math.abs((Number(mc.avgAway) || 0) - (Number(mc.avgHome) || 0));
const simTotal = (Number(mc.avgAway) || 0) + (Number(mc.avgHome) || 0);
const isHardBlowoutSpread = (sp === 'NBA') && (simSpreadAbs >= 11.5 || boPct >= 30.0);
const isHighBlowoutGame = (sp === 'NBA') && (boPct >= 23.0 || simSpreadAbs >= 8.5);
const isSlowPaceGame = (sp === 'NBA') && simTotal > 0 && simTotal < 216.0;
const isVerySlowPaceGame = (sp === 'NBA') && simTotal > 0 && simTotal < 211.0;
const isFastPaceGame = (sp === 'NBA') && simTotal >= 226.0;
const liveCoreEvs = Array.isArray(liveEvBundle) ? [] : ((liveEvBundle && liveEvBundle.coreEvPicks) || []);
const liveValueEvs = Array.isArray(liveEvBundle) ? liveEvBundle : ((liveEvBundle && liveEvBundle.evPicks) || []);
const liveBombEvs = Array.isArray(liveEvBundle) ? [] : ((liveEvBundle && liveEvBundle.bombEvPicks) || []);
const core = [];
const mid = [];
const bomb = [];
const q1 = [];
const playerMetaMap = {};
['away', 'home'].forEach(sd => {
((mc.boxForecast && mc.boxForecast[sd]) || []).forEach(r => {
if (!r || !r.name) return;
playerMetaMap[normStr(r.name)] = {
projMin: +(r.stats?.min?.mean || 0).toFixed(1),
pos: String(r.pos || '').toUpperCase(),
projReb: +(r.stats?.reb?.mean || 0).toFixed(1),
projAst: +(r.stats?.ast?.mean || 0).toFixed(1)
};
});
});
const mkLeg = (lg, tierTag, rankBoost = 0) => {
const pMeta = playerMetaMap[normStr(lg.player)] || {};
const pMin = Number(lg.projMin) || pMeta.projMin || 0;
const pPos = String(lg.playerPos || lg.pos || pMeta.pos || '').toUpperCase();
return {
id: `${gk}::${normStr(lg.player)}::${lg.metric}::${lg.dir}::${lg.line}${lg.periodScope ? '::' + lg.periodScope : ''}`,
gameKey: gk,
matchup,
timeStr: gameObj.timeStr || '',
player: lg.player,
side: lg.side || 'away',
teamAbbr: lg.teamAbbr || '',
pos: pPos,
projMin: pMin,
metric: lg.metric,
dir: lg.dir || 'OVER',
line: lg.line,
periodScope: lg.periodScope || '',
mean: lg.mean,
p20: lg.p20,
p80: lg.p80,
p90: lg.p90 !== undefined ? lg.p90 : lg.p80,
hitPct: lg.hitPct,
cushPct: lg.cushPct || 0,
fairOdd: lg.fairOdd || probToFairOddStr(clamp((lg.hitPct || 50) / 100, 0.01, 0.98)),
cat: lg.cat || lg.metric,
hasCatalyst: !!lg.hasCatalyst,
noteTag: lg.noteTag || lg.extraNote || '',
warnTag: lg.warnTag || '',
blowoutPct: boPct,
spreadAbs: +simSpreadAbs.toFixed(1),
highBlowout: isHighBlowoutGame,
hardBlowout: isHardBlowoutSpread,
bestBookOdd: lg.bestOdd || null,
bestBookOddStr: lg.bestOddStr || '',
bestBookLbl: lg.bestBookLbl || '',
evPct: lg.evPct !== undefined ? lg.evPct : null,
tierTag,
rankScore: (lg.score || lg.hitPct || 0) + rankBoost
};
};
const hasPositiveCushion = (lg) => {
const m = Number(lg.mean);
const ln = Number(lg.line);
if (!Number.isFinite(m) || !Number.isFinite(ln)) return true;
return lg.dir === 'UNDER' ? (ln > m) : (ln < m);
};
const isBadBigManPA = (lg, pMeta, pPos) => {
if (sp !== 'NBA' || lg.metric !== 'PA' || lg.dir !== 'OVER') return false;
const isBig = /^(C|PF)$/i.test(pPos) || (pMeta.projReb || 0) >= 8.2;
const isHubBig = (pMeta.projAst || 0) >= 5.0;
return isBig && !isHubBig;
};
const calcPaceScoreAdj = (lg, isBombTier = false) => {
if (sp !== 'NBA' || simTotal <= 0) return 0;
if (lg.dir === 'OVER') {
if (isVerySlowPaceGame) {
const isHighLine = (['PRA', 'PR', 'PA'].includes(lg.metric) && (Number(lg.line) || 0) >= 24.5) || (lg.metric === 'PTS' && (Number(lg.line) || 0) >= 18.5);
return isHighLine ? -24 : (isBombTier ? -15 : -18);
}
if (isSlowPaceGame) return isBombTier ? -11 : -14;
if (isFastPaceGame) return isBombTier ? 6 : 7;
} else if (lg.dir === 'UNDER') {
if (isSlowPaceGame) return 7;
if (isFastPaceGame) return -10;
}
return 0;
};
const passesV99RealCushion = (lg) => {
const m = Number(lg.mean);
const ln = Number(lg.line);
if (!Number.isFinite(m) || !Number.isFinite(ln) || m <= 0) return false;
const isCombo = ['PRA', 'PR', 'PA', 'RA'].includes(lg.metric);
const minGap = isCombo ? 2.0 : 1.5;
const gap = lg.dir === 'UNDER' ? (ln - m) : (m - ln);
const cushPct = lg.dir === 'UNDER'
? (ln > 0 ? ((ln - m) / ln) * 100 : 0)
: ((m - ln) / m) * 100;
return gap >= minGap && cushPct >= 12.0;
};
const seenCore = new Set();
const pushCore = (lg, boost = 0, isLiveEv = false) => {
if (!lg || !lg.player) return;
if (sp === 'NHL' && (lg.metric !== 'SOG' || lg.dir !== 'OVER' || lg.line > 1.6)) return;
if (!isLiveEv && (lg.h2hColdWarn || lg.usageDropWarn)) return;
if (sp === 'NBA' && isHardBlowoutSpread && lg.dir === 'OVER') return;
const pMeta = playerMetaMap[normStr(lg.player)] || {};
const pPos = String(lg.playerPos || lg.pos || pMeta.pos || '').toUpperCase();
if (sp === 'NBA' && pMeta.projMin > 0 && pMeta.projMin < 26.5) return;
if (!isLiveEv && isBadBigManPA(lg, pMeta, pPos)) return;
if (sp !== 'NHL' && !hasPositiveCushion(lg)) return;
const hp = Number(lg.hitPct !== undefined ? lg.hitPct : lg.simHitPct) || 0;
if (hp < (sp === 'NHL' ? 60.0 : 63.5)) return;
const pk = `${normStr(lg.player)}::${lg.dir}::${lg.metric}`;
if (seenCore.has(pk)) return;
seenCore.add(pk);
const boPen = (isHighBlowoutGame && lg.dir === 'OVER') ? -34 : (boPct >= 19.0 && lg.dir === 'OVER' ? -6 : 0);
const paceAdj = calcPaceScoreAdj(lg, false);
const isBigPos = /^(C|PF)$/i.test(pPos) || (pMeta.projReb || 0) >= 8.2;
const bigPrBonus = (sp === 'NBA' && isBigPos && ['PR', 'PRA'].includes(lg.metric)) ? 4 : 0;
const comboBonus = ['PRA', 'PR', 'PA', 'RA'].includes(lg.metric) ? 5 : 0;
const evBonus = isLiveEv ? (20 + Math.min(18, Number(lg.evPct) || 0)) : 0;
const sweetCore = 22 - Math.abs(hp - 68.5) * 0.80;
const enrichedCore = isLiveEv
? { ...lg, hitPct: hp, fairOdd: lg.fairOdd || probToFairOddStr(clamp(hp / 100, 0.01, 0.98)), noteTag: `📡 ${lg.bestBookLbl} ${lg.bestOddStr} (+${lg.evPct}% EV)` }
: lg;
core.push(mkLeg(enrichedCore, 'core', boost + evBonus + sweetCore + comboBonus + bigPrBonus + paceAdj + Math.min(18, lg.cushPct || 0) * 0.35 + boPen));
};
liveCoreEvs.forEach((ev, i) => pushCore(ev, 18 - i * 1.0, true));
(mc.autoDrafts?.over?.market?.legs || []).forEach((lg, i) => pushCore(lg, 15 - i * 1.4));
(mc.autoDrafts?.mix?.market?.legs || []).forEach((lg, i) => pushCore(lg, 13 - i * 1.4));
(mc.autoDrafts?.over?.mainline?.legs || []).forEach((lg, i) => pushCore(lg, 12 - i * 1.2));
(mc.autoDrafts?.over?.safe?.legs || []).forEach((lg, i) => pushCore(lg, 10 - i * 1.1));
(mc.autoDrafts?.under?.market?.legs || []).forEach((lg, i) => pushCore(lg, 12 - i * 1.4));
(mc.autoDrafts?.under?.mainline?.legs || []).forEach((lg, i) => pushCore(lg, 9 - i * 1.2));
const pDistCore = mc._playerDist || null;
const effSimsCore = Number(mc.nSims) || 1500;
(mc.rawCandidates?.over || []).forEach((lg, i) => {
const lifted = pDistCore ? liftLegToMarketV91(lg, pDistCore, effSimsCore, sp) : lg;
pushCore(lifted, 8 - i * 0.25);
});
(mc.rawCandidates?.under || []).forEach((lg, i) => {
const lifted = pDistCore ? liftLegToMarketV91(lg, pDistCore, effSimsCore, sp) : lg;
pushCore(lifted, 7 - i * 0.25);
});
(mc.autoPicks || []).forEach((lg, i) => pushCore(lg, 6 - i * 0.6));
const seenMid = new Set();
const pushMid = (lg, boost = 0, isLiveEv = false) => {
if (!lg || !lg.player) return;
const hp = Number(lg.hitPct !== undefined ? lg.hitPct : lg.simHitPct) || 0;
const pMeta = playerMetaMap[normStr(lg.player)] || {};
const pPos = String(lg.playerPos || lg.pos || pMeta.pos || '').toUpperCase();
if (sp === 'NHL') {
if (lg.metric !== 'SOG' || lg.dir !== 'OVER' || lg.line > 1.6) return;
if (hp < 58.0) return;
} else {
if (sp === 'NBA' && isHardBlowoutSpread && lg.dir === 'OVER') return;
if (sp === 'NBA' && pMeta.projMin > 0 && pMeta.projMin < 27.0) return;
if (!isLiveEv && isBadBigManPA(lg, pMeta, pPos)) return;
if (!hasPositiveCushion(lg)) return;
if (isLiveEv) {
if (hp < 50.0 || (Number(lg.evPct) || 0) < 5) return;
} else {
if (hp < 57.5 || hp > 63.8) return;
const mVal = Number(lg.mean) || 0;
const lnVal = Number(lg.line) || 0;
const absGap = lg.dir === 'UNDER' ? (lnVal - mVal) : (mVal - lnVal);
const pctGap = mVal > 0 ? (absGap / mVal) * 100 : 0;
if (absGap < 0.8 || (mVal >= 12 && pctGap < 6.5)) return;
}
if (!isLiveEv && sp === 'NBA' && lg.metric === 'REB' && lg.dir === 'OVER') {
const isBigMan = /^(C|PF)$/i.test(pPos);
if (!isBigMan && (Number(lg.mean) || 0) < 8.5) return;
}
}
if (!isLiveEv && (lg.h2hColdWarn || lg.usageDropWarn)) return;
const pk = `${normStr(lg.player)}::${lg.dir}::${lg.metric}`;
if (seenMid.has(pk)) return;
seenMid.add(pk);
const isCombo = ['PRA', 'PR', 'PA', 'RA'].includes(lg.metric);
const isHighValSkill = ['3PM', 'AST', 'REB'].includes(lg.metric);
const isBigPos = /^(C|PF)$/i.test(pPos) || (pMeta.projReb || 0) >= 8.2;
const bigPrBonus = (sp === 'NBA' && isBigPos && ['PR', 'PRA'].includes(lg.metric)) ? 5 : 0;
const roleValBoost = isCombo ? 9 : (isHighValSkill ? 7 : 1);
const boPen = (isHighBlowoutGame && lg.dir === 'OVER') ? -28 : (boPct >= 19.0 && lg.dir === 'OVER' ? -5 : 0);
const paceAdj = calcPaceScoreAdj(lg, false);
const liveEvBoost = isLiveEv ? (45 + Math.min(30, Number(lg.evPct) || 0) * 1.2 + ((lg.bestOdd || 0) >= 100 ? 10 : 0)) : 0;
const sweetMid = sp === 'NHL' ? hp : (24 - Math.abs(hp - 60.2) * 1.15);
const enrichedLg = isLiveEv
? {
...lg,
hitPct: hp,
fairOdd: lg.fairOdd || probToFairOddStr(clamp(hp / 100, 0.01, 0.98)),
noteTag: `🎯 Sàn quên: ${lg.bestBookLbl || 'Sàn'} ${lg.bestOddStr || ''} (+${lg.evPct}% EV)${lg.secretInfoFlag ? ' ⚠️ Check tin' : ''}`
}
: lg;
mid.push(mkLeg(enrichedLg, 'mid', boost + liveEvBoost + sweetMid + roleValBoost + bigPrBonus + paceAdj + boPen));
};
liveValueEvs.forEach((ev, i) => pushMid(ev, 18 - i * 1.0, true));
(mc.autoDrafts?.over?.sharp?.legs || []).forEach((lg, i) => pushMid(lg, 14 - i * 1.1, false));
(mc.autoDrafts?.mix?.sharp?.legs || []).forEach((lg, i) => pushMid(lg, 12 - i * 1.1, false));
(mc.autoDrafts?.under?.sharp?.legs || []).forEach((lg, i) => pushMid(lg, 12 - i * 1.1, false));
(mc.rawCandidates?.over || []).forEach((lg, i) => {
const sharpL = pDistCore ? liftLegToSharpV93(lg, pDistCore, effSimsCore, sp) : lg;
pushMid(sharpL, 10 - i * 0.25, false);
});
(mc.rawCandidates?.under || []).forEach((lg, i) => {
const sharpL = pDistCore ? liftLegToSharpV93(lg, pDistCore, effSimsCore, sp) : lg;
pushMid(sharpL, 9 - i * 0.25, false);
});
const seenBomb = new Set();
const pushBomb = (lg, boost = 0, isLiveEv = false) => {
if (!lg || !lg.player) return;
if (sp === 'NBA' && lg.metric === 'STL') return;
if (sp === 'NBA' && isHardBlowoutSpread) return;
const pMeta = playerMetaMap[normStr(lg.player)] || {};
const effMin = Number(lg.projMin) || pMeta.projMin || 0;
if (sp === 'NBA' && effMin > 0 && effMin < 28.0) return;
if (!isLiveEv && sp === 'NBA' && lg.metric === 'AST') {
if ((Number(lg.mean) || 0) < 6.5 || ((Number(lg.line) || 0) - (Number(lg.mean) || 0)) > 1.6) return;
}
if (!isLiveEv && sp === 'NBA' && lg.metric === 'REB') {
if ((Number(lg.mean) || 0) < 8.5 || ((Number(lg.line) || 0) - (Number(lg.mean) || 0)) > 2.1) return;
}
if (!isLiveEv && sp === 'NBA' && lg.metric === '3PM') {
if ((Number(lg.mean) || 0) < 2.6 || (Number(lg.line) || 0) < 3.5) return;
}
const hp = Number(lg.hitPct !== undefined ? lg.hitPct : lg.simHitPct) || 0;
const minP = sp === 'NBA' ? 18.0 : (sp === 'NHL' ? 16.0 : 18.0);
const maxP = sp === 'NBA' ? 38.0 : (sp === 'NHL' ? 46.0 : 50.0);
if (hp < minP || hp > maxP) return;
const pk = `${normStr(lg.player)}::${lg.metric}::${lg.line}`;
if (seenBomb.has(pk)) return;
seenBomb.add(pk);
const idealBombP = sp === 'NBA' ? 27.5 : (sp === 'NHL' ? 25.0 : 28.0);
const sweetB = 26 - Math.abs(hp - idealBombP) * 0.95;
const catBonus = lg.hasCatalyst ? 10 : 0;
const evBombBonus = isLiveEv ? (38 + Math.min(25, Number(lg.evPct) || 0)) : 0;
const boPen = (isHighBlowoutGame && lg.starter) ? -14 : 0;
const paceAdj = calcPaceScoreAdj(lg, true);
const warnPen = lg.warnTag ? -6 : 0;
const enrichedBomb = isLiveEv
? { ...lg, hitPct: hp, fairOdd: lg.fairOdd || probToFairOddStr(clamp(hp / 100, 0.01, 0.98)), noteTag: `💣 Sàn quên: ${lg.bestBookLbl} ${lg.bestOddStr} (+${lg.evPct}% EV)` }
: lg;
bomb.push(mkLeg(enrichedBomb, 'bomb', boost + evBombBonus + sweetB + catBonus + paceAdj + boPen + warnPen));
};
liveBombEvs.forEach((ev, i) => pushBomb(ev, 18 - i * 0.9, true));
(mc.lottoBombPicks || []).forEach((lg, i) => pushBomb(lg, 15 - i * 0.9, false));
(mc.lottoPicks || []).forEach((lg, i) => pushBomb(lg, 13 - i * 0.9, false));
if (sp === 'NBA' && mc.q1AutoDraft) {
const seenQ1 = new Set();
const q1Sources = [
...(mc.q1AutoDraft.variants?.sharp?.legs || []),
...(mc.q1AutoDraft.variants?.sharp3?.legs || [])
];
q1Sources.forEach((ql, i) => {
if (!ql || !ql.player) return;
if (ql.metric === 'PTS' && (Number(ql.line) <= 1.6 || Number(ql.line) > 5.6)) return;
if ((ql.metric === 'AST' || ql.metric === 'REB') && Number(ql.line) <= 0.6) return;
const qHp = Number(ql.hitPct) || 0;
if (qHp < 42.0 || qHp > 63.5) return;
const pk = `${normStr(ql.player)}::${ql.metric}::${ql.line}`;
if (seenQ1.has(pk)) return;
seenQ1.add(pk);
const sweetQ1 = 24 - Math.abs(qHp - 52.5) * 1.05;
const boQ1Bonus = isHighBlowoutGame ? 5 : 0;
q1.push(mkLeg({ ...ql, periodScope: 'Q1', noteTag: ql.milestoneLabel || `Q1 ${ql.metric}` }, 'q1', sweetQ1 + boQ1Bonus + Math.max(0, 10 - i)));
});
}
core.sort((a, b) => b.rankScore - a.rankScore);
mid.sort((a, b) => b.rankScore - a.rankScore);
bomb.sort((a, b) => b.rankScore - a.rankScore);
q1.sort((a, b) => b.rankScore - a.rankScore);
return {
core: core.slice(0, 10),
mid: mid.slice(0, 10),
bomb: bomb.slice(0, 12),
q1: q1.slice(0, 8)
};
}
function buildOneAutoPilotTicketV94(pool, opts) {
const {
targetLegs, maxPerGame, allowRelaxCap = 2, rerollIdx = 0, swaps = {},
avoidIds = new Set(), avoidPlayers = new Set(), avoidGames = new Set(), cooldownPlayers = new Set(),
filterFn = null, strictFilter = false,
sp = 'NBA', maxPerMetric = 0, maxStocks = 0, blockHighBlowoutOver = false,
requireDistinctMetrics = false, requiredMetricsOrder = null
} = opts;
const rawPool = filterFn ? pool.filter(filterFn) : [...pool];
const usable = strictFilter ? rawPool : (rawPool.length >= Math.min(2, targetLegs) ? rawPool : [...pool]);
if (!usable.length) return null;
const bestByKey = new Map();
usable.forEach(c => {
if (!c || !c.player) return;
const k = `${normStr(c.player)}::${c.metric}::${c.dir}::${c.line}`;
const prev = bestByKey.get(k);
if (!prev || (c.rankScore || 0) > (prev.rankScore || 0)) bestByKey.set(k, c);
});
const sorted = [...bestByKey.values()].sort((a, b) => b.rankScore - a.rankScore || b.hitPct - a.hitPct);
const freshByCooldown = cooldownPlayers.size
? sorted.filter(x => !cooldownPlayers.has(normStr(x.player)))
: sorted;
const staleByCooldown = cooldownPlayers.size
? sorted.filter(x => cooldownPlayers.has(normStr(x.player)))
: [];
const rot = rerollIdx > 0 && freshByCooldown.length > targetLegs
? ((rerollIdx * targetLegs) % freshByCooldown.length)
: 0;
const orderedFresh = rot > 0 ? [...freshByCooldown.slice(rot), ...freshByCooldown.slice(0, rot)] : freshByCooldown;
const ordered = [...orderedFresh, ...staleByCooldown];
const prioritized = (avoidPlayers.size || avoidIds.size || avoidGames.size)
? [
...ordered.filter(x => !avoidPlayers.has(normStr(x.player)) && !avoidGames.has(x.gameKey) && !avoidIds.has(x.id)),
...ordered.filter(x => !avoidPlayers.has(normStr(x.player)) && avoidGames.has(x.gameKey) && !avoidIds.has(x.id)),
...ordered.filter(x => avoidPlayers.has(normStr(x.player)) && !avoidIds.has(x.id)),
...ordered.filter(x => avoidIds.has(x.id))
]
: ordered;
const chosen = [];
const seenP = new Set();
const gameCnt = {};
const metricCnt = {};
const teamScoringCnt = {};
const nflTeamRbCnt = {};
const nflTeamTeCnt = {};
const nflTeamTackleCnt = {};
const scoringM = new Set(['PTS', 'PRA', 'PR', 'PA', '3PM']);
const stockM = new Set(['BLK', 'STL']);
let stocksCnt = 0;
const getNflRoleKey = (cand) => {
if (sp !== 'NFL' || !cand || !cand.teamAbbr) return { pos: '', tk: '' };
return { pos: normNflPos(cand.pos || ''), tk: `${cand.gameKey}::${cand.teamAbbr}` };
};
const canTakeCand = (cand, capG, capM, capStocks, skipAvoidP, enforceBoGuard) => {
const pk = normStr(cand.player);
if (!pk || seenP.has(pk)) return false;
if (enforceBoGuard && blockHighBlowoutOver && (cand.highBlowout || cand.hardBlowout) && cand.dir === 'OVER' && !cand.periodScope) return false;
if (skipAvoidP && (avoidPlayers.has(pk) || avoidIds.has(cand.id))) return false;
if ((gameCnt[cand.gameKey] || 0) >= capG) return false;
if (capM > 0 && (metricCnt[cand.metric] || 0) >= capM) return false;
const isStockM = stockM.has(cand.metric);
if (capStocks > 0 && isStockM && stocksCnt >= capStocks) return false;
if (sp === 'NBA' && cand.dir === 'OVER' && scoringM.has(cand.metric) && cand.teamAbbr) {
const tkKey = `${cand.gameKey}::${cand.teamAbbr}`;
if ((teamScoringCnt[tkKey] || 0) >= 2) return false;
}
if (sp === 'NFL' && cand.dir === 'OVER' && cand.teamAbbr) {
const { pos: nPos, tk } = getNflRoleKey(cand);
if (nPos === 'RB' && (nflTeamRbCnt[tk] || 0) >= 1) return false;
if (nPos === 'TE' && (nflTeamTeCnt[tk] || 0) >= 1) return false;
if (cand.metric === 'TACKLES' && (nflTeamTackleCnt[tk] || 0) >= 1) return false;
}
return true;
};
const commitCand = (cand) => {
const pk = normStr(cand.player);
seenP.add(pk);
gameCnt[cand.gameKey] = (gameCnt[cand.gameKey] || 0) + 1;
metricCnt[cand.metric] = (metricCnt[cand.metric] || 0) + 1;
if (stockM.has(cand.metric)) stocksCnt++;
if (sp === 'NBA' && cand.dir === 'OVER' && scoringM.has(cand.metric) && cand.teamAbbr) {
const tkKey = `${cand.gameKey}::${cand.teamAbbr}`;
teamScoringCnt[tkKey] = (teamScoringCnt[tkKey] || 0) + 1;
}
if (sp === 'NFL' && cand.dir === 'OVER' && cand.teamAbbr) {
const { pos: nPos, tk } = getNflRoleKey(cand);
if (nPos === 'RB') nflTeamRbCnt[tk] = (nflTeamRbCnt[tk] || 0) + 1;
if (nPos === 'TE') nflTeamTeCnt[tk] = (nflTeamTeCnt[tk] || 0) + 1;
if (cand.metric === 'TACKLES') nflTeamTackleCnt[tk] = (nflTeamTackleCnt[tk] || 0) + 1;
}
chosen.push(cand);
};
const tryPickPass = (capG, capM, capStocks, skipAvoidP, enforceBoGuard = false, onlyMetric = null) => {
for (const cand of prioritized) {
if (chosen.length >= targetLegs) break;
if (onlyMetric && cand.metric !== onlyMetric) continue;
if (!canTakeCand(cand, capG, capM, capStocks, skipAvoidP, enforceBoGuard)) continue;
commitCand(cand);
if (onlyMetric) break;
}
};
const relaxCapG = Math.max(maxPerGame, allowRelaxCap);
if (Array.isArray(requiredMetricsOrder) && requiredMetricsOrder.length) {
requiredMetricsOrder.forEach(reqM => {
if (chosen.length < targetLegs) {
tryPickPass(maxPerGame, 1, maxStocks, avoidPlayers.size > 0 || avoidIds.size > 0, true, reqM);
}
});
if (chosen.length < targetLegs && relaxCapG > maxPerGame) {
requiredMetricsOrder.forEach(reqM => {
if (chosen.length < targetLegs && !(metricCnt[reqM] > 0)) {
tryPickPass(relaxCapG, 1, maxStocks, avoidPlayers.size > 0 || avoidIds.size > 0, true, reqM);
}
});
}
}
tryPickPass(maxPerGame, maxPerMetric, maxStocks, avoidPlayers.size > 0 || avoidIds.size > 0, true);
if (chosen.length < targetLegs && relaxCapG > maxPerGame) {
tryPickPass(relaxCapG, maxPerMetric, maxStocks, avoidPlayers.size > 0 || avoidIds.size > 0, true);
}
if (chosen.length < targetLegs && maxPerMetric > 0 && !requireDistinctMetrics) {
tryPickPass(relaxCapG, 0, maxStocks, avoidPlayers.size > 0 || avoidIds.size > 0, true);
}
if (chosen.length < targetLegs && (avoidPlayers.size > 0 || avoidIds.size > 0) && !requireDistinctMetrics) {
tryPickPass(relaxCapG, maxPerMetric, maxStocks, false, true);
}
if (!chosen.length) return null;
const finalLegs = [];
const usedFinalPlayers = new Set();
const usedFinalGames = new Set();
const usedFinalMetrics = {};
const usedFinalNflRbTeams = new Set();
const usedFinalNflTeTeams = new Set();
const baseOtherPlayersAt = (idx) => new Set(chosen.filter((_, i) => i !== idx).map(x => normStr(x.player)));
for (let slotIdx = 0; slotIdx < chosen.length; slotIdx++) {
const baseLg = chosen[slotIdx];
const swStep = Number(swaps[slotIdx]) || 0;
let picked = baseLg;
if (swStep > 0) {
const reservedFuture = baseOtherPlayersAt(slotIdx);
let alts = sorted.filter(c => {
const ck = normStr(c.player);
if (!ck || c.id === baseLg.id) return false;
if (usedFinalPlayers.has(ck) || reservedFuture.has(ck)) return false;
if (requireDistinctMetrics && (usedFinalMetrics[c.metric] || 0) >= 1) return false;
if (sp === 'NFL' && c.dir === 'OVER' && c.teamAbbr) {
const { pos: nPos, tk } = getNflRoleKey(c);
if (nPos === 'RB' && usedFinalNflRbTeams.has(tk)) return false;
if (nPos === 'TE' && usedFinalNflTeTeams.has(tk)) return false;
}
return true;
});
if (avoidPlayers.size) {
const freshAlts = alts.filter(c => !avoidPlayers.has(normStr(c.player)));
if (freshAlts.length) alts = freshAlts;
}
const diffGameAlts = alts.filter(c => !usedFinalGames.has(c.gameKey));
const swapPool = diffGameAlts.length ? [baseLg, ...diffGameAlts] : [baseLg, ...alts];
const candPick = swapPool[swStep % swapPool.length];
if (candPick && !usedFinalPlayers.has(normStr(candPick.player))) {
picked = candPick;
}
}
const pkFinal = normStr(picked.player);
if (!pkFinal || usedFinalPlayers.has(pkFinal)) continue;
usedFinalPlayers.add(pkFinal);
usedFinalGames.add(picked.gameKey);
usedFinalMetrics[picked.metric] = (usedFinalMetrics[picked.metric] || 0) + 1;
if (sp === 'NFL' && picked.dir === 'OVER' && picked.teamAbbr) {
const { pos: nPosF, tk: tkF } = getNflRoleKey(picked);
if (nPosF === 'RB') usedFinalNflRbTeams.add(tkF);
if (nPosF === 'TE') usedFinalNflTeTeams.add(tkF);
}
finalLegs.push(picked);
}
if (!finalLegs.length) return null;
let combProb = 1.0;
const uniqueGames = new Set();
finalLegs.forEach(lg => {
combProb *= clamp((Number(lg.hitPct) || 40) / 100, 0.005, 0.98);
uniqueGames.add(lg.gameKey);
});
const combPctNum = combProb * 100;
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const fairOddsStr = probToFairOddStr(combProb);
const isZeroSgpTax = uniqueGames.size === finalLegs.length;
const shortfallNote = finalLegs.length < targetLegs ? `Thiếu chân đạt chuẩn (${finalLegs.length}/${targetLegs})` : '';
const gamblyLines = finalLegs.map(lg => {
const pPre = lg.periodScope ? (PERIOD_GAMBLY_PREFIX[lg.periodScope] || `${lg.periodScope} `) : '';
return `- ${lg.player} ${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${pPre}${formatGamblyMetricLabel(lg.metric, lg.line)}`;
});
return {
legs: finalLegs,
legCount: finalLegs.length,
targetLegs,
shortfallNote,
gameCount: uniqueGames.size,
isZeroSgpTax,
combPctStr,
fairOddsStr,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function buildHybridMidTicketV1013(midPool, bombPool, opts) {
const {
sp = 'NBA', targetLegs = 5, maxPerGame = 1, allowRelaxCap = 2,
rerollIdx = 0, swaps = {}, avoidIds = new Set(), avoidPlayers = new Set(),
avoidGames = new Set(), cooldownPlayers = new Set(),
dirMode = 'over', filterFn = null, strictFilter = false, blockHighBlowoutOver = false
} = opts;
const eligibleBoomsRaw = (sp === 'NHL' || dirMode === 'under' || targetLegs < 3)
? []
: (bombPool || []).filter(x => {
if (!x || !x.player) return false;
if (sp === 'NBA' && !['3PM', 'REB', 'AST'].includes(x.metric)) return false;
const hp = Number(x.hitPct) || 0;
return hp >= 21.0 && hp <= 40.0;
});
if (!eligibleBoomsRaw.length) {
return buildOneAutoPilotTicketV94(midPool, {
sp, targetLegs, maxPerGame, allowRelaxCap, rerollIdx, swaps,
avoidIds, avoidPlayers, avoidGames, cooldownPlayers,
filterFn, strictFilter, blockHighBlowoutOver
});
}
const safeTarget = targetLegs - 1;
const safeSwaps = {};
Object.entries(swaps || {}).forEach(([k, v]) => {
const idx = parseInt(k, 10);
if (idx >= 0 && idx < safeTarget) safeSwaps[idx] = v;
});
const baseSafe = buildOneAutoPilotTicketV94(midPool, {
sp,
targetLegs: safeTarget,
maxPerGame,
allowRelaxCap,
rerollIdx,
swaps: safeSwaps,
avoidIds,
avoidPlayers,
avoidGames,
cooldownPlayers,
filterFn,
strictFilter,
blockHighBlowoutOver
});
if (!baseSafe || !baseSafe.legs || !baseSafe.legs.length) {
return buildOneAutoPilotTicketV94(midPool, {
sp, targetLegs, maxPerGame, allowRelaxCap, rerollIdx, swaps,
avoidIds, avoidPlayers, avoidGames, cooldownPlayers,
filterFn, strictFilter, blockHighBlowoutOver
});
}
const safeLegs = baseSafe.legs.map(lg => ({
...lg,
isHybridBoom: false,
noteTag: lg.noteTag || '🛡️ Đệm chắc'
}));
const safePlayers = new Set(safeLegs.map(x => normStr(x.player)));
const safeGames = new Set(safeLegs.map(x => x.gameKey));
const safeNflRbTeams = new Set(
sp === 'NFL'
? safeLegs
.filter(x => x && x.teamAbbr && normNflPos(x.pos || '') === 'RB')
.map(x => `${x.gameKey}::${x.teamAbbr}`)
: []
);
let safeProb = 1.0;
safeLegs.forEach(lg => { safeProb *= clamp((Number(lg.hitPct) || 58) / 100, 0.05, 0.98); });
const dedupBoom = new Map();
eligibleBoomsRaw.forEach(c => {
const k = `${normStr(c.player)}::${c.metric}::${c.line}`;
const prev = dedupBoom.get(k);
if (!prev || (c.rankScore || 0) > (prev.rankScore || 0)) dedupBoom.set(k, c);
});
const boomBaseList = [...dedupBoom.values()]
.filter(c => !safePlayers.has(normStr(c.player)) && !(blockHighBlowoutOver && (c.highBlowout || c.hardBlowout) && c.dir === 'OVER'));
const boomNoRbDup = (sp === 'NFL' && safeNflRbTeams.size > 0)
? boomBaseList.filter(c => !(normNflPos(c.pos || '') === 'RB' && c.teamAbbr && safeNflRbTeams.has(`${c.gameKey}::${c.teamAbbr}`)))
: boomBaseList;
let boomSorted = (boomNoRbDup.length ? boomNoRbDup : boomBaseList)
.sort((a, b) => {
const aOkCap = (safeProb * clamp((Number(a.hitPct) || 28) / 100, 0.05, 0.95)) >= 0.0196 ? 1 : 0;
const bOkCap = (safeProb * clamp((Number(b.hitPct) || 28) / 100, 0.05, 0.95)) >= 0.0196 ? 1 : 0;
const aFreshP = !avoidPlayers.has(normStr(a.player)) ? 1 : 0;
const bFreshP = !avoidPlayers.has(normStr(b.player)) ? 1 : 0;
const aDiffG = !safeGames.has(a.gameKey) ? 1 : 0;
const bDiffG = !safeGames.has(b.gameKey) ? 1 : 0;
const aNotCool = !cooldownPlayers.has(normStr(a.player)) ? 1 : 0;
const bNotCool = !cooldownPlayers.has(normStr(b.player)) ? 1 : 0;
return (bOkCap - aOkCap) || (bFreshP - aFreshP) || (bDiffG - aDiffG) || (bNotCool - aNotCool) || ((b.rankScore || 0) - (a.rankScore || 0));
});
if (!boomSorted.length) return baseSafe;
const boomSlotIdx = safeLegs.length;
const boomSwapStep = Number((swaps && swaps[boomSlotIdx]) || 0);
const pickIdx = (rerollIdx + boomSwapStep) % boomSorted.length;
const rawBoom = boomSorted[pickIdx];
const boomNote = rawBoom.noteTag
? (rawBoom.noteTag.includes('🔥 NỔ') ? rawBoom.noteTag : `🔥 NỔ · ${rawBoom.noteTag}`)
: `🔥 NỔ ${SHORT_METRIC[rawBoom.metric] || rawBoom.metric}`;
const chosenBoom = { ...rawBoom, isHybridBoom: true, noteTag: boomNote };
const finalLegs = [...safeLegs, chosenBoom];
let combProb = 1.0;
const uniqueGames = new Set();
finalLegs.forEach(lg => {
combProb *= clamp((Number(lg.hitPct) || 40) / 100, 0.005, 0.98);
uniqueGames.add(lg.gameKey);
});
const combPctNum = combProb * 100;
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const fairOddsStr = probToFairOddStr(combProb);
const isZeroSgpTax = uniqueGames.size === finalLegs.length;
const shortfallNote = finalLegs.length < targetLegs ? `Thiếu chân đạt chuẩn (${finalLegs.length}/${targetLegs})` : '';
const gamblyLines = finalLegs.map(lg => {
const pPre = lg.periodScope ? (PERIOD_GAMBLY_PREFIX[lg.periodScope] || `${lg.periodScope} `) : '';
return `- ${lg.player} ${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${pPre}${formatGamblyMetricLabel(lg.metric, lg.line)}`;
});
return {
legs: finalLegs,
legCount: finalLegs.length,
targetLegs,
isHybrid: true,
safeCount: safeLegs.length,
boomCount: 1,
shortfallNote,
gameCount: uniqueGames.size,
isZeroSgpTax,
combPctStr,
fairOddsStr,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function extractKalshiSlateFromMcV1084(mc, gameObj, sp) {
if (!mc || !gameObj || !mc.boxForecast) return { gameCard: null, legs: [] };
const gk = `${sp}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
const matchup = `${gameObj.awayAbbr} @ ${gameObj.homeAbbr}${gameObj.isNextDay && gameObj.gameDate ? ` (${gameObj.gameDate.slice(5)})` : ''}`;
const avgAway = Number(mc.avgAway) || 0;
const avgHome = Number(mc.avgHome) || 0;
const avgTotal = Number(mc.avgTotal) || +(avgAway + avgHome).toFixed(1);
const spreadAbs = +Math.abs(avgAway - avgHome).toFixed(1);
const boPct = Number(mc.blowoutPct) || 18;
const gtdCount = Array.isArray(mc.gtdPlayers) ? mc.gtdPlayers.length : 0;
const isSevereWx = sp === 'NFL' && (String(simState.tuners?.weatherLabel || '').includes('SEVERE_IMPACT') || (Number(simState.tuners?.weatherPassMult) || 1) <= 0.85);
const singleTarget = sp === 'NBA' ? 8 : (sp === 'NFL' ? 7 : 5);
const tk = buildKalshiFloorComboTicketV1083(mc, sp, gameObj, EV_TIERS_V107.kalshi_combo, {
forceTargetLegs: singleTarget,
rerollOverride: 0,
skipManualSwaps: true,
returnPool: true
});
const legsSingle = (tk && Array.isArray(tk.legs)) ? tk.legs : [];
const poolObj = (tk && tk._kalshiPool) ? tk._kalshiPool : { anchors: [], floors: [] };
let score = 0;
const tags = [];
if (sp === 'NBA') {
if (spreadAbs <= 4.5) { score += 36; tags.push(`Spread sát ${spreadAbs}đ`); }
else if (spreadAbs <= 6.5) { score += 30; tags.push(`Spread ổn ${spreadAbs}đ`); }
else if (spreadAbs <= 8.5) { score += 20; }
else if (spreadAbs <= 11.0) { score += 10; }
else { score += 2; tags.push(`⚠️ Dễ blowout (${spreadAbs}đ)`); }
if (boPct >= 26) score -= 9;
if (avgTotal >= 228) { score += 24; tags.push(`Total cao ${avgTotal}`); }
else if (avgTotal >= 222) { score += 20; tags.push(`Nhịp tốt ${avgTotal}`); }
else if (avgTotal >= 216) { score += 14; }
else { score += 7; }
} else if (sp === 'NFL') {
if (spreadAbs <= 4.5) { score += 36; tags.push(`Spread sát ${spreadAbs}đ`); }
else if (spreadAbs <= 7.0) { score += 28; tags.push(`Trận cân ${spreadAbs}đ`); }
else if (spreadAbs <= 10.0) { score += 16; }
else { score += 5; }
if (avgTotal >= 46) { score += 24; tags.push(`Total cao ${avgTotal}`); }
else if (avgTotal >= 42) { score += 18; }
else { score += 10; }
if (isSevereWx) { score -= 14; tags.push('🌧️ Bão/Gió lớn'); }
} else {
if (boPct <= 22) { score += 32; tags.push('Thế trận cân'); }
else { score += 20; }
if (avgTotal >= 6.2) { score += 24; tags.push(`Nhịp sút cao (${avgTotal})`); }
else if (avgTotal >= 5.8) { score += 18; }
else { score += 12; }
}
const hasDdAnchor = legsSingle.some(l => l.metric === 'DD');
const has3pmOrTd = legsSingle.some(l => l.metric === '3PM' || l.metric === 'ANYTIME_TD');
const bothSides = new Set(legsSingle.map(l => l.teamAbbr)).size >= 2;
if (legsSingle.length >= singleTarget) score += 16;
else if (legsSingle.length >= Math.max(4, singleTarget - 2)) score += 10;
else if (legsSingle.length >= 3) score += 5;
if (hasDdAnchor) { score += 6; tags.push('Có Trục DD'); }
else if (has3pmOrTd) { score += 4; }
if (bothSides) score += 6;
if (gtdCount === 0) { score += 12; tags.push('0 GTD'); }
else if (gtdCount === 1) score += 8;
else if (gtdCount === 2) score += 4;
else tags.push(`⚠️ ${gtdCount} GTD`);
const kalshiScore = clamp(Math.round(score), 10, 99);
const compactLeg = (l) => ({
id: `kl_${gk}_${normStr(l.player)}_${l.metric}_${l.line}`,
gameKey: gk,
matchup,
timeStr: gameObj.timeStr || '',
player: l.player,
side: l.side || 'away',
teamAbbr: l.teamAbbr || '',
playerPos: l.playerPos || '',
starter: !!l.starter,
metric: l.metric,
dir: 'OVER',
line: l.line,
mean: l.mean,
p20: l.p20,
p80: l.p80,
hitPct: l.simHitPct ?? l.hitPct ?? 50,
simHitPct: l.simHitPct ?? l.hitPct ?? 50,
fairOdd: l.fairOdd || probToFairOddStr(clamp((l.simHitPct || 50) / 100, 0.01, 0.98)),
ceilTag: l.ceilTag || '',
noteTag: l.ceilTag || '',
kalshiRole: l.kalshiRole || 'floor',
ddBias: l.ddBias || '',
blowoutPct: boPct,
spreadAbs,
kalshiGameScore: kalshiScore,
_kScore: +(((Number(l._kScore) || 50) + (kalshiScore - 60) * 0.35)).toFixed(2)
});
const gameCard = legsSingle.length >= 3 ? {
gameKey: gk,
matchup,
timeStr: gameObj.timeStr || '',
avgAway, avgHome, avgTotal, spreadAbs, blowoutPct: boPct, gtdCount,
kalshiScore,
tags: tags.slice(0, 4),
legCount: legsSingle.length,
anchorCount: tk ? (tk.anchorCount || 0) : 0,
floorCount: tk ? (tk.floorCount || legsSingle.length) : legsSingle.length,
fairOddsStr: tk ? tk.fairOddsStr : '—',
jointHitPct: tk ? tk.jointHitPct : 0,
gamblyText: tk ? tk.gamblyText : '',
legs: legsSingle.map(compactLeg)
} : null;
const extractedLegs = [];
const seenL = new Set();
const pushL = (rawL) => {
if (!rawL || !rawL.player) return;
const cl = compactLeg(rawL);
const dk = `${cl.kalshiRole}::${normStr(cl.player)}::${cl.metric}::${cl.line}`;
if (seenL.has(dk)) return;
seenL.add(dk);
extractedLegs.push(cl);
};
(poolObj.anchors || []).slice(0, 5).forEach(pushL);
(poolObj.floors || []).slice(0, 9).forEach(pushL);
return { gameCard, legs: extractedLegs };
}
function buildCrossGameKalshiTicketV1084(ap) {
if (!ap || !ap.pools) return null;
const sp = ap.sport;
const rawLegs = Array.isArray(ap.pools.kalshiLegs) ? ap.pools.kalshiLegs : [];
if (!rawLegs.length) return null;
const defaultLegs = sp === 'NBA' ? 10 : (sp === 'NFL' ? 8 : 6);
const targetLegs = Number(ap.kalshiLegCount) || defaultLegs;
const nGames = (ap.scannedGames || []).length || new Set(rawLegs.map(x => x.gameKey)).size;
const rerollIdx = Number(ap.reroll && ap.reroll.kalshi) || 0;
const swaps = (ap.legSwaps && ap.legSwaps.kalshi) || {};
const cdSet = new Set((ap.seenCooldown && Array.isArray(ap.seenCooldown.kalshi)) ? ap.seenCooldown.kalshi : []);
const sortWithCooldown = (arr, rotMult = 1) => {
const sorted = [...arr].sort((a, b) => (b._kScore || 0) - (a._kScore || 0) || (b.hitPct || 0) - (a.hitPct || 0));
const fresh = cdSet.size ? sorted.filter(x => !cdSet.has(normStr(x.player))) : sorted;
const stale = cdSet.size ? sorted.filter(x => cdSet.has(normStr(x.player))) : [];
const rot = (rerollIdx > 0 && fresh.length > 3) ? ((rerollIdx * rotMult) % fresh.length) : 0;
const rotFresh = rot > 0 ? [...fresh.slice(rot), ...fresh.slice(0, rot)] : fresh;
return [...rotFresh, ...stale];
};
const chosen = [];
const usedPlayers = new Set();
const gameCnt = {};
const teamStatCnt = {};
if (sp === 'NHL') {
const sogPool = sortWithCooldown(rawLegs.filter(x => x && x.metric === 'SOG' && x.line <= 1.6), 2);
const capG = nGames >= targetLegs ? 1 : (nGames >= 3 ? 2 : 4);
const tryNhl = (gCap) => {
for (const c of sogPool) {
if (chosen.length >= targetLegs) break;
const pk = normStr(c.player);
if (usedPlayers.has(pk) || (gameCnt[c.gameKey] || 0) >= gCap) continue;
chosen.push(c);
usedPlayers.add(pk);
gameCnt[c.gameKey] = (gameCnt[c.gameKey] || 0) + 1;
}
};
tryNhl(capG);
if (chosen.length < targetLegs) tryNhl(Math.max(capG + 1, 4));
} else {
const anchorPool = sortWithCooldown(rawLegs.filter(x => x && x.kalshiRole === 'anchor'), 2);
const floorPool = sortWithCooldown(rawLegs.filter(x => x && x.kalshiRole === 'floor'), 3);
const nAnchorsTarget = Math.min(4, Math.max(2, Math.round(targetLegs * 0.30)));
const maxPerGame = nGames >= 5 ? 2 : (nGames >= 3 ? 3 : 5);
const maxAnchorPerGame = nGames >= 3 ? 1 : 2;
const anchorGameCnt = {};
const usedAnchorMetrics = new Set();
for (const a of anchorPool) {
if (chosen.length >= nAnchorsTarget) break;
const pk = normStr(a.player);
if (usedPlayers.has(pk)) continue;
if ((anchorGameCnt[a.gameKey] || 0) >= maxAnchorPerGame) continue;
if ((gameCnt[a.gameKey] || 0) >= maxPerGame) continue;
if (!canAddKalshiTeamStatV1084(a, teamStatCnt, sp, 3)) continue;
if (usedAnchorMetrics.has(a.metric) && anchorPool.some(x =>
!usedPlayers.has(normStr(x.player)) && !usedAnchorMetrics.has(x.metric) &&
(anchorGameCnt[x.gameKey] || 0) < maxAnchorPerGame && canAddKalshiTeamStatV1084(x, teamStatCnt, sp, 3)
)) continue;
chosen.push(a);
usedPlayers.add(pk);
usedAnchorMetrics.add(a.metric);
gameCnt[a.gameKey] = (gameCnt[a.gameKey] || 0) + 1;
anchorGameCnt[a.gameKey] = (anchorGameCnt[a.gameKey] || 0) + 1;
commitKalshiTeamStatV1084(a, teamStatCnt, sp);
}
const tryFloors = (gCap, allowHighBo) => {
for (const f of floorPool) {
if (chosen.length >= targetLegs) break;
const pk = normStr(f.player);
if (usedPlayers.has(pk)) continue;
if (!allowHighBo && sp === 'NBA' && f.starter && Number(f.blowoutPct || 0) >= 28) continue;
if ((gameCnt[f.gameKey] || 0) >= gCap) continue;
if (!canAddKalshiTeamStatV1084(f, teamStatCnt, sp, Math.max(2, gCap))) continue;
chosen.push(f);
usedPlayers.add(pk);
gameCnt[f.gameKey] = (gameCnt[f.gameKey] || 0) + 1;
commitKalshiTeamStatV1084(f, teamStatCnt, sp);
}
};
tryFloors(maxPerGame, false);
if (chosen.length < targetLegs) tryFloors(maxPerGame, true);
if (chosen.length < targetLegs) tryFloors(maxPerGame + 1, true);
if (chosen.length < targetLegs) {
for (const a of anchorPool) {
if (chosen.length >= targetLegs) break;
const pk = normStr(a.player);
if (usedPlayers.has(pk)) continue;
if ((gameCnt[a.gameKey] || 0) >= maxPerGame + 1) continue;
if (!canAddKalshiTeamStatV1084(a, teamStatCnt, sp, maxPerGame + 1)) continue;
chosen.push(a);
usedPlayers.add(pk);
gameCnt[a.gameKey] = (gameCnt[a.gameKey] || 0) + 1;
commitKalshiTeamStatV1084(a, teamStatCnt, sp);
}
}
}
if (!chosen.length) return null;
const allSwappable = sortWithCooldown(rawLegs, 1);
const finalLegs = [];
const finalUsedP = new Set();
for (let idx = 0; idx < chosen.length; idx++) {
const baseLg = chosen[idx];
const sw = Number(swaps[idx]) || 0;
let picked = baseLg;
if (sw > 0) {
const reserved = new Set(chosen.filter((_, i) => i !== idx).map(x => normStr(x.player)));
const alts = allSwappable.filter(c =>
c.kalshiRole === baseLg.kalshiRole &&
!(normStr(c.player) === normStr(baseLg.player) && c.metric === baseLg.metric && c.line === baseLg.line) &&
!finalUsedP.has(normStr(c.player)) &&
!reserved.has(normStr(c.player))
);
if (alts.length) {
const rotP = [baseLg, ...alts.slice(0, 14)];
picked = rotP[sw % rotP.length];
}
}
finalUsedP.add(normStr(picked.player));
finalLegs.push(picked);
}
let combProb = 1.0;
const uniqGames = new Set();
finalLegs.forEach(lg => {
combProb *= clamp((Number(lg.hitPct) || 55) / 100, 0.005, 0.98);
uniqGames.add(lg.gameKey);
});
const combPctNum = combProb * 100;
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const fairOddsStr = probToFairOddStr(combProb);
const anchorCount = finalLegs.filter(l => l.kalshiRole === 'anchor').length;
const floorCount = finalLegs.length - anchorCount;
const gamblyLines = finalLegs.map(lg => {
if (lg.metric === 'DD') return `- ${lg.player} Double-Double`;
return `- ${lg.player} Over ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`;
});
return {
legs: finalLegs,
legCount: finalLegs.length,
targetLegs,
anchorCount,
floorCount,
gameCount: uniqGames.size,
isZeroSgpTax: uniqGames.size === finalLegs.length,
combPctStr,
fairOddsStr,
shortfallNote: finalLegs.length < targetLegs ? `Đạt ${finalLegs.length}/${targetLegs} chân sạch` : '',
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}
function buildAutoPilotTicketsV94(ap) {
if (!ap) return;
const sp = ap.sport;
const nGames = (ap.scannedGames || []).length;
const dirMode = sp === 'NHL' ? 'over' : (ap.dirFilter || 'over');
const dirFilterFn = dirMode === 'over'
? (x => x.dir === 'OVER')
: (dirMode === 'under' ? (x => x.dir === 'UNDER') : null);
const strictDir = (dirMode === 'over' || dirMode === 'under');
const fixedLegs = ['3', '4', '5'].includes(String(ap.legMode || '')) ? parseInt(ap.legMode, 10) : 0;
const relaxSmallSlate = nGames <= 1 ? 4 : (nGames === 2 ? 3 : 2);
const getCooldown = (k) => new Set((ap.seenCooldown && Array.isArray(ap.seenCooldown[k])) ? ap.seenCooldown[k] : []);
const coreTarget = fixedLegs || (nGames >= 4 ? 4 : 3);
ap.tickets.core = buildOneAutoPilotTicketV94(ap.pools.core || [], {
sp,
targetLegs: coreTarget,
maxPerGame: nGames >= coreTarget ? 1 : (nGames === 2 ? 2 : relaxSmallSlate),
allowRelaxCap: relaxSmallSlate,
rerollIdx: ap.reroll.core || 0,
swaps: ap.legSwaps.core || {},
cooldownPlayers: getCooldown('core'),
filterFn: dirFilterFn,
strictFilter: strictDir,
blockHighBlowoutOver: sp === 'NBA'
});
const usedInCore = new Set((ap.tickets.core?.legs || []).map(x => x.id));
const usedPlayersInCore = new Set((ap.tickets.core?.legs || []).map(x => normStr(x.player)));
const usedGamesInCore = nGames >= 6 ? new Set((ap.tickets.core?.legs || []).map(x => x.gameKey)) : new Set();
const midTarget = fixedLegs || (sp === 'NHL' ? (nGames >= 4 ? 4 : 3) : (nGames >= 5 ? 5 : (nGames >= 4 ? 4 : 3)));
ap.tickets.mid = buildHybridMidTicketV1013(ap.pools.mid || [], ap.pools.bomb || [], {
sp,
targetLegs: midTarget,
maxPerGame: nGames >= midTarget ? 1 : (nGames === 2 ? 2 : relaxSmallSlate),
allowRelaxCap: relaxSmallSlate,
rerollIdx: ap.reroll.mid || 0,
swaps: ap.legSwaps.mid || {},
avoidIds: usedInCore,
avoidPlayers: usedPlayersInCore,
avoidGames: usedGamesInCore,
cooldownPlayers: getCooldown('mid'),
dirMode,
filterFn: dirFilterFn,
strictFilter: strictDir,
blockHighBlowoutOver: sp === 'NBA'
});
const usedPlayers12 = new Set([...usedPlayersInCore, ...(ap.tickets.mid?.legs || []).map(x => normStr(x.player))]);
const sgpBombGames = (sp === 'NBA' && Array.isArray(ap.pools.sgpBombs)) ? ap.pools.sgpBombs.filter(x => x && Array.isArray(x.variants) && x.variants.length) : [];
if (sp === 'NBA' && sgpBombGames.length > 0) {
const allSgpOptions = [];
sgpBombGames.forEach(gb => {
(gb.variants || []).slice(0, 3).forEach((vr, vi) => {
allSgpOptions.push({ gb, vr, score: (vr.comboScore || 0) - vi * 4.5 });
});
});
allSgpOptions.sort((a, b) => b.score - a.score);
const pickOpt = allSgpOptions[(ap.reroll.bomb || 0) % allSgpOptions.length];
const baseGb = pickOpt.gb;
const baseVr = pickOpt.vr;
const swapsMap = ap.legSwaps.bomb || {};
const finalLegs = [];
const usedP = new Set();
const baseOtherAt = (idx) => new Set(baseVr.legs.filter((_, i) => i !== idx).map(x => normStr(x.player)));
for (let sIdx = 0; sIdx < baseVr.legs.length; sIdx++) {
const bLg = baseVr.legs[sIdx];
const swStep = Number(swapsMap[sIdx]) || 0;
let chosenLg = { ...bLg };
if (swStep > 0) {
const reserved = baseOtherAt(sIdx);
const sameMetricPool = ((baseGb.poolByMetric && baseGb.poolByMetric[bLg.metric]) || [])
.filter(c => c && c.id !== bLg.id && !usedP.has(normStr(c.player)) && !reserved.has(normStr(c.player)));
const fallbackPool = (baseGb.allCands || [])
.filter(c => c && c.id !== bLg.id && !usedP.has(normStr(c.player)) && !reserved.has(normStr(c.player)));
const alts = sameMetricPool.length ? sameMetricPool : fallbackPool;
if (alts.length) {
const rotPool = [bLg, ...alts];
chosenLg = { ...rotPool[swStep % rotPool.length] };
}
}
usedP.add(normStr(chosenLg.player));
finalLegs.push(chosenLg);
}
const anySwapped = Object.values(swapsMap).some(v => Number(v) > 0);
let combPctNum = Number(baseVr.jointHitPct) || 0;
let fairOddsStr = baseVr.fairOddsStr || '—';
if (anySwapped || combPctNum <= 0) {
let p = 1.0;
finalLegs.forEach(lg => { p *= clamp((Number(lg.hitPct) || 24) / 100, 0.01, 0.95); });
combPctNum = p * 100;
fairOddsStr = probToFairOddStr(p);
}
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const gamblyLines = finalLegs.map(lg => `- ${lg.player} Over ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
ap.tickets.bomb = {
legs: finalLegs,
legCount: finalLegs.length,
targetLegs: 4,
isSingleGameSgpBomb: true,
sgpMatchup: baseGb.matchup,
sgpCorrDelta: anySwapped ? 0 : (baseVr.corrDelta || 0),
sgpOptionCount: allSgpOptions.length,
shortfallNote: '',
gameCount: 1,
isZeroSgpTax: false,
combPctStr,
fairOddsStr,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
} else if (sp === 'NFL' && (ap.nflBombMode || 'td') === 'alt_yards') {
const altPool = Array.isArray(ap.pools.nflAltYards) ? ap.pools.nflAltYards : [];
const bombTarget = fixedLegs ? Math.min(5, Math.max(4, fixedLegs)) : (nGames >= 4 ? 4 : 3);
if (altPool.length >= 2) {
ap.tickets.bomb = buildOneAutoPilotTicketV94(altPool, {
sp,
targetLegs: bombTarget,
maxPerGame: nGames >= bombTarget ? 1 : (nGames === 2 ? 2 : 3),
allowRelaxCap: nGames <= 1 ? 3 : 2,
rerollIdx: ap.reroll.bomb || 0,
swaps: ap.legSwaps.bomb || {},
avoidPlayers: nGames >= 5 ? usedPlayers12 : new Set(),
cooldownPlayers: getCooldown('bomb'),
maxPerMetric: 2,
filterFn: (x) => ['PASS_YDS', 'RUSH_YDS', 'REC_YDS'].includes(x.metric),
strictFilter: true,
blockHighBlowoutOver: false
});
if (ap.tickets.bomb) ap.tickets.bomb.isNflAltYards = true;
} else {
ap.tickets.bomb = buildOneAutoPilotTicketV94(ap.pools.bomb || [], {
sp,
targetLegs: bombTarget,
maxPerGame: nGames >= bombTarget ? 1 : (nGames === 2 ? 2 : 3),
allowRelaxCap: nGames <= 1 ? 3 : 2,
rerollIdx: ap.reroll.bomb || 0,
swaps: ap.legSwaps.bomb || {},
avoidPlayers: nGames >= 5 ? usedPlayers12 : new Set(),
cooldownPlayers: getCooldown('bomb'),
filterFn: null,
strictFilter: false,
blockHighBlowoutOver: false
});
if (ap.tickets.bomb) ap.tickets.bomb.shortfallNote = 'Bấm Quét lại để nạp rổ Trần Alt Yards P80–P90';
}
} else {
const bombTarget = fixedLegs ? Math.min(5, Math.max(4, fixedLegs)) : (nGames >= 4 ? 4 : 3);
ap.tickets.bomb = buildOneAutoPilotTicketV94(ap.pools.bomb || [], {
sp,
targetLegs: bombTarget,
maxPerGame: nGames >= bombTarget ? 1 : (nGames === 2 ? 2 : 3),
allowRelaxCap: nGames <= 1 ? 3 : 2,
rerollIdx: ap.reroll.bomb || 0,
swaps: ap.legSwaps.bomb || {},
avoidPlayers: nGames >= 5 ? usedPlayers12 : new Set(),
cooldownPlayers: getCooldown('bomb'),
filterFn: null,
strictFilter: false,
blockHighBlowoutOver: sp === 'NBA'
});
}
if (sp === 'NBA' && Array.isArray(ap.pools.q1) && ap.pools.q1.length) {
const q1Target = fixedLegs || 3;
ap.tickets.q1 = buildOneAutoPilotTicketV94(ap.pools.q1, {
sp,
targetLegs: q1Target,
maxPerGame: nGames >= q1Target ? 1 : (nGames === 2 ? 2 : 4),
allowRelaxCap: nGames <= 1 ? 4 : 2,
rerollIdx: ap.reroll.q1 || 0,
swaps: ap.legSwaps.q1 || {},
cooldownPlayers: getCooldown('q1'),
filterFn: (x) => !(x.metric === 'PTS' && (Number(x.line) <= 1.6 || Number(x.line) > 5.6)),
strictFilter: true
});
} else {
ap.tickets.q1 = null;
}
ap.tickets.kalshi = buildCrossGameKalshiTicketV1084(ap);
buildAutoPilotV109Tickets(ap);
}
const ESPN_BOX_PATHS_V95 = {
NBA: { sport: 'basketball', league: 'nba' },
NHL: { sport: 'hockey', league: 'nhl' },
NFL: { sport: 'football', league: 'nfl' }
};
async function fetchJsonDirectV95(url, timeoutMs = 6000) {
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const t = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, timeoutMs) : null;
try {
const sep = url.includes('?') ? '&' : '?';
const res = await fetch(`${url}${sep}_cb=${Date.now()}`, {
mode: 'cors',
cache: 'no-store',
signal: ctrl ? ctrl.signal : undefined
});
if (!res.ok) return null;
return await res.json();
} catch (e) {
return null;
} finally {
if (t) clearTimeout(t);
}
}
function shiftIsoDateV95(isoDate, deltaDays) {
const parts = String(isoDate || '').split('-').map(Number);
if (parts.length !== 3) return isoDate;
const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}
function parseEspnSummaryToBoxV95(sum, sp) {
if (!sum) return null;
const comp = sum.header && Array.isArray(sum.header.competitions) ? sum.header.competitions[0] : null;
const stType = comp && comp.status && comp.status.type ? comp.status.type : {};
const state = String(stType.state || 'pre').toLowerCase(); // 'pre' | 'in' | 'post'
const completed = !!stType.completed || state === 'post';
const shortDetail = String(stType.shortDetail || stType.description || '').trim();
let awayAbbr = '', homeAbbr = '', awayScore = '', homeScore = '';
if (comp && Array.isArray(comp.competitors)) {
comp.competitors.forEach(c => {
const ab = canonTeam(sp, c.team && c.team.abbreviation);
const sc = c.score !== undefined && c.score !== null ? String(c.score) : '';
if (c.homeAway === 'away') { awayAbbr = ab; awayScore = sc; }
else if (c.homeAway === 'home') { homeAbbr = ab; homeScore = sc; }
});
}
const scoreStr = (awayAbbr && homeAbbr && (awayScore !== '' || homeScore !== ''))
? `${awayAbbr} ${awayScore}-${homeScore} ${homeAbbr}`
: '';
const inactiveSet = new Set();
(sum.injuries || []).forEach(tg => {
(tg.injuries || []).forEach(it => {
const st = String(it.status || '').toLowerCase();
if (/\b(out|inactive|ir|doubtful|scratched)\b/.test(st)) {
const nm = (it.athlete && (it.athlete.displayName || it.athlete.fullName)) || '';
if (nm) {
const ck = canonName(nm);
const nk = normStr(nm);
if (ck) inactiveSet.add(ck);
if (nk) inactiveSet.add(nk);
}
}
});
});
const players = {};
const putPlayer = (nm, obj) => {
const ck = canonName(nm);
const nk = normStr(nm);
if (ck) players[ck] = obj;
if (nk && nk !== ck) players[nk] = obj;
};
const getOrInitPlayer = (nm) => {
const ck = canonName(nm);
const nk = normStr(nm);
const ex = (ck && players[ck]) || (nk && players[nk]);
if (ex) return ex;
const fresh = {
name: nm, dnp: false,
min: 0, pts: 0, reb: 0, ast: 0, tpm: 0, blk: 0, stl: 0, sb: 0, pra: 0, pr: 0, pa: 0, ra: 0,
sog: 0, goals: 0,
passYds: 0, passTd: 0, passComp: 0, passAtt: 0,
rushAtt: 0, rushYds: 0, rec: 0, recYds: 0, rushRecYds: 0, td: 0, tackles: 0, sacks: 0
};
putPlayer(nm, fresh);
return fresh;
};
const parseMinNum = (raw) => {
const s = String(raw || '').trim();
if (!s || s === '--' || s === '-') return 0;
if (s.includes(':')) {
const [m, sec] = s.split(':');
return (parseFloat(m) || 0) + ((parseFloat(sec) || 0) / 60);
}
return parseFloat(s) || 0;
};
const blocks = (sum.boxscore && Array.isArray(sum.boxscore.players)) ? sum.boxscore.players : [];
for (const blk of blocks) {
for (const grp of (blk.statistics || [])) {
const gName = String(grp.name || grp.text || '').toLowerCase();
const labels = Array.isArray(grp.labels) ? grp.labels.map(x => String(x || '').toUpperCase().trim()) : [];
if (sp === 'NHL' && (gName.includes('goalie') || labels.includes('SV') || labels.includes('GAA') || labels.includes('SA'))) {
continue;
}
for (const row of (grp.athletes || [])) {
const ath = row.athlete || {};
const pName = String(ath.displayName || ath.fullName || '').trim();
if (!pName) continue;
const stArr = Array.isArray(row.stats) ? row.stats : [];
const pRec = getOrInitPlayer(pName);
if (row.didNotPlay === true || (!stArr.length && completed)) {
if (sp !== 'NFL') pRec.dnp = true;
continue;
}
const rowMap = {};
labels.forEach((lb, idx) => { rowMap[lb] = stArr[idx]; });
if (sp === 'NBA') {
const mVal = parseMinNum(rowMap.MIN);
if (mVal <= 0 && (parseFloat(rowMap.PTS) || 0) === 0 && (parseFloat(rowMap.REB) || 0) === 0 && (parseFloat(rowMap.AST) || 0) === 0) {
pRec.dnp = true;
continue;
}
pRec.dnp = false;
pRec.min = +mVal.toFixed(1);
pRec.pts = parseInt(rowMap.PTS, 10) || 0;
pRec.reb = parseInt(rowMap.REB, 10) || 0;
pRec.ast = parseInt(rowMap.AST, 10) || 0;
pRec.blk = parseInt(rowMap.BLK, 10) || 0;
pRec.stl = parseInt(rowMap.STL, 10) || 0;
const tptRaw = String(rowMap['3PT'] ?? rowMap['3P'] ?? rowMap['3PM'] ?? '0');
pRec.tpm = parseInt(tptRaw.split('-')[0], 10) || 0;
pRec.sb = pRec.stl + pRec.blk;
pRec.pra = pRec.pts + pRec.reb + pRec.ast;
pRec.pr = pRec.pts + pRec.reb;
pRec.pa = pRec.pts + pRec.ast;
pRec.ra = pRec.reb + pRec.ast;
} else if (sp === 'NHL') {
const toiVal = parseMinNum(rowMap.TOI || rowMap.MIN);
pRec.dnp = false;
pRec.min = +toiVal.toFixed(1);
pRec.goals = parseInt(rowMap.G, 10) || 0;
pRec.ast = parseInt(rowMap.A, 10) || 0;
pRec.sog = parseInt(rowMap.SOG ?? rowMap.S, 10) || 0;
pRec.pts = rowMap.PTS !== undefined ? (parseInt(rowMap.PTS, 10) || 0) : (pRec.goals + pRec.ast);
} else if (sp === 'NFL') {
pRec.dnp = false;
if (gName.includes('pass')) {
const catt = String(rowMap['C/ATT'] || '');
if (catt.includes('/')) {
const [c, a] = catt.split('/');
pRec.passComp = parseInt(c, 10) || 0;
pRec.passAtt = parseInt(a, 10) || 0;
} else {
pRec.passComp = parseInt(rowMap.CMP, 10) || pRec.passComp;
pRec.passAtt = parseInt(rowMap.ATT, 10) || pRec.passAtt;
}
pRec.passYds = parseInt(rowMap.YDS, 10) || 0;
pRec.passTd = parseInt(rowMap.TD, 10) || 0;
} else if (gName.includes('rush')) {
pRec.rushAtt = parseInt(rowMap.CAR ?? rowMap.ATT, 10) || 0;
pRec.rushYds = parseInt(rowMap.YDS, 10) || 0;
pRec.td += (parseInt(rowMap.TD, 10) || 0);
} else if (gName.includes('receiv')) {
pRec.rec = parseInt(rowMap.REC, 10) || 0;
pRec.recYds = parseInt(rowMap.YDS, 10) || 0;
pRec.td += (parseInt(rowMap.TD, 10) || 0);
} else if (gName.includes('defen')) {
pRec.tackles = parseInt(rowMap.TOT ?? rowMap.TACKLES, 10) || pRec.tackles;
pRec.sacks = parseFloat(rowMap.SACKS ?? rowMap.SACK) || pRec.sacks;
}
pRec.rushRecYds = pRec.rushYds + pRec.recYds;
}
}
}
}
const awayScoreNum = awayScore !== '' && !Number.isNaN(Number(awayScore)) ? Number(awayScore) : null;
const homeScoreNum = homeScore !== '' && !Number.isNaN(Number(homeScore)) ? Number(homeScore) : null;
const totalScore = (awayScoreNum !== null && homeScoreNum !== null) ? (awayScoreNum + homeScoreNum) : null;
return {
state,
completed,
shortDetail,
scoreStr,
awayScoreNum,
homeScoreNum,
totalScore,
inactiveList: [...inactiveSet],
players
};
}
function getActualValFromBoxRowV95(row, metric) {
if (!row) return 0;
const m = String(metric || '').toUpperCase();
if (m === 'PTS') return row.pts || 0;
if (m === 'REB') return row.reb || 0;
if (m === 'AST') return row.ast || 0;
if (m === '3PM') return row.tpm || 0;
if (m === 'BLK') return row.blk || 0;
if (m === 'STL') return row.stl || 0;
if (m === 'SB') return row.sb || ((row.stl || 0) + (row.blk || 0));
if (m === 'PRA') return row.pra || ((row.pts || 0) + (row.reb || 0) + (row.ast || 0));
if (m === 'PR') return row.pr || ((row.pts || 0) + (row.reb || 0));
if (m === 'PA') return row.pa || ((row.pts || 0) + (row.ast || 0));
if (m === 'RA') return row.ra || ((row.reb || 0) + (row.ast || 0));
if (m === 'DD') return [(row.pts || 0), (row.reb || 0), (row.ast || 0), (row.blk || 0), (row.stl || 0)].filter(v => v >= 10).length >= 2 ? 1 : 0;
if (m === 'SOG') return row.sog || 0;
if (m === 'GOALS' || m === 'ANYTIME_GOAL') return row.goals || 0;
if (m === 'PASS_YDS') return row.passYds || 0;
if (m === 'PASS_TD') return row.passTd || 0;
if (m === 'PASS_COMP') return row.passComp || 0;
if (m === 'PASS_ATT') return row.passAtt || 0;
if (m === 'RUSH_ATT') return row.rushAtt || 0;
if (m === 'RUSH_YDS') return row.rushYds || 0;
if (m === 'REC') return row.rec || 0;
if (m === 'REC_YDS') return row.recYds || 0;
if (m === 'RUSH_REC_YDS') return row.rushRecYds || ((row.rushYds || 0) + (row.recYds || 0));
if (m === 'ANYTIME_TD') return row.td || 0;
if (m === 'TACKLES') return row.tackles || 0;
if (m === 'SACKS') return row.sacks || 0;
return 0;
}
function evaluateLegAgainstRealBoxV95(lg, gradeResults, sp) {
if (!lg || !gradeResults || !lg.gameKey) return null;
if (lg.periodScope) return { status: 'live', badge: `⏱️ ${lg.periodScope} (Xem Box Q1)`, actualTxt: lg.periodScope };
const gBox = gradeResults[lg.gameKey];
if (!gBox) return null;
if (gBox.state === 'pre') {
return { status: 'pre', badge: '⏳ Chưa đá', actualTxt: 'Chưa đá' };
}
if (lg.metric === 'GAME_TOTAL') {
let actualTot = (typeof gBox.totalScore === 'number' && Number.isFinite(gBox.totalScore)) ? gBox.totalScore : null;
if (actualTot === null && gBox.scoreStr) {
const sm = String(gBox.scoreStr).match(/(\d+)\s*[-–]\s*(\d+)/);
if (sm) actualTot = Number(sm[1]) + Number(sm[2]);
}
if (actualTot === null) {
return { status: 'live', badge: '⏳ Live · Chờ tỉ số', actualTxt: 'Live' };
}
const hitTot = lg.dir === 'UNDER' ? (actualTot < lg.line) : (actualTot > lg.line);
if (gBox.completed) {
return {
status: hitTot ? 'win' : 'loss',
badge: hitTot ? `🟢 ĂN · Tổng thật: ${actualTot}` : `🔴 GÃY · Tổng thật: ${actualTot}`,
actualVal: actualTot,
actualTxt: `Tổng thật: ${actualTot}`
};
}
if (lg.dir === 'UNDER' && actualTot > lg.line) {
return { status: 'loss', badge: `🔴 GÃY SỚM · Live: ${actualTot}`, actualVal: actualTot, actualTxt: `Live: ${actualTot}` };
}
if (lg.dir === 'OVER' && actualTot > lg.line) {
return { status: 'win', badge: `🟢 NỔ SỚM · Live: ${actualTot}`, actualVal: actualTot, actualTxt: `Live: ${actualTot}` };
}
return { status: 'live', badge: `⏳ Live · Tổng ${actualTot}`, actualVal: actualTot, actualTxt: `Live: ${actualTot}` };
}
const ck = canonName(lg.player);
const nk = normStr(lg.player);
const pRow = (gBox.players && ((ck && gBox.players[ck]) || (nk && gBox.players[nk]))) || null;
const isMarkedInactive = Array.isArray(gBox.inactiveList) && (gBox.inactiveList.includes(ck) || gBox.inactiveList.includes(nk));
if (!pRow || pRow.dnp || isMarkedInactive) {
if (gBox.completed) {
if (sp === 'NFL' && !isMarkedInactive && !pRow) {
const hitZero = lg.dir === 'UNDER' ? (0 < lg.line) : (0 > lg.line);
return {
status: hitZero ? 'win' : 'loss',
badge: hitZero ? '🟢 ĂN · Thật: 0' : '🔴 GÃY · Thật: 0',
actualVal: 0,
actualTxt: 'Thật: 0'
};
}
return { status: 'void', badge: '⚪ DNP / Void', actualTxt: 'DNP' };
}
return { status: 'live', badge: '⏳ Live · 0', actualVal: 0, actualTxt: 'Live: 0' };
}
const actual = getActualValFromBoxRowV95(pRow, lg.metric);
const hit = lg.dir === 'UNDER' ? (actual < lg.line) : (actual > lg.line);
if (gBox.completed) {
return {
status: hit ? 'win' : 'loss',
badge: hit ? `🟢 ĂN · Thật: ${actual}` : `🔴 GÃY · Thật: ${actual}`,
actualVal: actual,
actualTxt: `Thật: ${actual}`
};
}
if (lg.dir === 'OVER' && actual > lg.line) {
return { status: 'win', badge: `🟢 NỔ SỚM · Live: ${actual}`, actualVal: actual, actualTxt: `Live: ${actual}` };
}
if (lg.dir === 'UNDER' && actual > lg.line) {
return { status: 'loss', badge: `🔴 GÃY SỚM · Live: ${actual}`, actualVal: actual, actualTxt: `Live: ${actual}` };
}
return { status: 'live', badge: `⏳ Live · ${actual}`, actualVal: actual, actualTxt: `Live: ${actual}` };
}
async function gradeAutoPilotBacktestV95() {
const b = bridge();
const sp = simState.sport;
const ap = autoPilotBySport[sp];
const cfg = ESPN_BOX_PATHS_V95[sp];
if (!ap || !cfg || ap.grading) return;
const neededMap = new Map(); // gameKey -> { gameKey, awayAbbr, homeAbbr, eventId, gameDate }
const addNeeded = (gk, evId, gDate) => {
if (!gk) return;
const m = String(gk).match(/^[A-Z]+:([A-Z0-9]+)@([A-Z0-9]+)$/);
if (!m) return;
const prev = neededMap.get(gk);
if (!prev) {
neededMap.set(gk, {
gameKey: gk,
awayAbbr: canonTeam(sp, m[1]),
homeAbbr: canonTeam(sp, m[2]),
eventId: evId || '',
gameDate: gDate || ap.slateDate || (document.getElementById('slateDate')?.value) || getNowCstPartsV94().dateStr
});
} else {
if (evId && !prev.eventId) prev.eventId = evId;
if (gDate && !prev.gameDate) prev.gameDate = gDate;
}
};
(ap.scannedGames || []).forEach(sg => addNeeded(sg.gameKey, sg.eventId, sg.gameDate));
['m1', 'm2', 'core', 'mid', 'bomb', 'q1', 'kalshi'].forEach(k => {
const tk = ap.tickets && ap.tickets[k];
if (tk && Array.isArray(tk.legs)) tk.legs.forEach(lg => addNeeded(lg.gameKey, '', ap.slateDate));
});
const askStGr = askSimStateBySportV113 && askSimStateBySportV113[sp];
if (askStGr && Array.isArray(askStGr.messages)) {
askStGr.messages.forEach(m => {
if (m && m.card && Array.isArray(m.card.legs)) m.card.legs.forEach(lg => addNeeded(lg.gameKey, '', ap.slateDate));
});
}
if (!neededMap.size) {
if (b && b.showToast) b.showToast('Chưa có vé để chấm — hãy chạy Quét Tự Lái trước!');
return;
}
ap.grading = true;
renderAutoPilotTab();
try {
const hub = (b && b.getHubDB) ? b.getHubDB() : {};
const spGamesObj = (b && b.getSportGames) ? b.getSportGames(sp) : { all: [] };
const allSlateGames = spGamesObj.all || [];
const missingDates = new Set();
neededMap.forEach(item => {
if (!item.eventId) {
const gMatch = allSlateGames.find(g =>
canonTeam(sp, g.awayAbbr) === item.awayAbbr && canonTeam(sp, g.homeAbbr) === item.homeAbbr
);
if (gMatch && gMatch.eventId) item.eventId = String(gMatch.eventId);
if (gMatch && gMatch.gameDate) item.gameDate = gMatch.gameDate;
}
if (!item.eventId && hub.espnScoreboardMap) {
const sbEntry = hub.espnScoreboardMap[`${sp}:${item.gameDate}`];
const sbData = sbEntry && sbEntry.data;
if (sbData) {
const hHit = sbData[item.homeAbbr] || sbData[item.awayAbbr];
if (hHit && hHit.eventId) item.eventId = String(hHit.eventId);
}
}
if (!item.eventId && item.gameDate) {
missingDates.add(item.gameDate);
if (sp === 'NFL') {
missingDates.add(shiftIsoDateV95(item.gameDate, 1));
missingDates.add(shiftIsoDateV95(item.gameDate, 2));
}
}
});
if (missingDates.size > 0) {
await mapWithConcurrency([...missingDates], 3, async (dtStr) => {
const ymd = String(dtStr).replace(/-/g, '');
const sb = await fetchJsonDirectV95(`https://site.api.espn.com/apis/site/v2/sports/${cfg.sport}/${cfg.league}/scoreboard?dates=${ymd}`, 6000);
if (!sb || !Array.isArray(sb.events)) return;
sb.events.forEach(ev => {
const comp = (ev.competitions || [])[0];
if (!comp || !Array.isArray(comp.competitors)) return;
let aw = '', hm = '';
comp.competitors.forEach(c => {
const ab = canonTeam(sp, c.team && c.team.abbreviation);
if (c.homeAway === 'away') aw = ab;
else if (c.homeAway === 'home') hm = ab;
});
if (!aw || !hm) return;
neededMap.forEach(item => {
if (!item.eventId && item.awayAbbr === aw && item.homeAbbr === hm) {
item.eventId = String(ev.id || '');
}
});
});
});
}
const toFetch = [...neededMap.values()].filter(x => x.eventId);
const nextGrades = { ...(ap.gradeResults || {}) };
await mapWithConcurrency(toFetch, 4, async (item) => {
const sum = await fetchJsonDirectV95(`https://site.api.espn.com/apis/site/v2/sports/${cfg.sport}/${cfg.league}/summary?event=${encodeURIComponent(item.eventId)}`, 6500);
const parsed = parseEspnSummaryToBoxV95(sum, sp);
if (parsed) nextGrades[item.gameKey] = parsed;
});
ap.gradeResults = nextGrades;
try {
ap.gradedAtStr = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit' }) + ' CST';
} catch (e) {
ap.gradedAtStr = new Date().toTimeString().slice(0, 5);
}
saveAutoPilotCacheV94(sp);
let wCnt = 0, lCnt = 0, vCnt = 0, liveCnt = 0;
const askStGr2 = askSimStateBySportV113 && askSimStateBySportV113[sp];
const gradeListLegs = (askStGr2 && askStGr2.lastCard && Array.isArray(askStGr2.lastCard.legs) && askStGr2.lastCard.legs.length)
? askStGr2.lastCard.legs
: ((ap.tickets && ap.tickets.m1 && ap.tickets.m1.legs) || []);
[{ legs: gradeListLegs }].forEach(tk => {
if (!tk || !tk.legs) return;
tk.legs.forEach(lg => {
const gr = evaluateLegAgainstRealBoxV95(lg, ap.gradeResults, sp);
if (!gr) return;
if (gr.status === 'win') wCnt++;
else if (gr.status === 'loss') lCnt++;
else if (gr.status === 'void') vCnt++;
else liveCnt++;
});
});
if (b && b.showToast) {
b.showToast(`📊 Đã chấm Box Score thật (${Object.keys(nextGrades).length} trận): 🟢 ${wCnt} Ăn · 🔴 ${lCnt} Gãy${vCnt ? ` · ⚪ ${vCnt} DNP` : ''}${liveCnt ? ` · ⏳ ${liveCnt} Chờ` : ''}!`);
}
} finally {
ap.grading = false;
renderAutoPilotTab();
}
}
async function runAutoPilotScanV94() {
const b = bridge();
const sp = simState.sport;
const ap = autoPilotBySport[sp];
if (!ap) return;
if (b && b.isAiRunning && b.isAiRunning()) {
if (b.showToast) b.showToast('⏳ Đợi AI bên Quét Vé chạy xong 2–3 giây rồi bấm Quét Tự Lái nhé!');
return;
}
syncAutoPilotTestModeForDateV101(ap);
let isTestRun = !!ap.testMode;
let elig = getEligibleGamesForAutoPilotV94(sp, ap.windowFilter, isTestRun);
if (!elig.selected.length && !isTestRun && elig.skippedStarted > 0) {
ap.testMode = true;
isTestRun = true;
elig = getEligibleGamesForAutoPilotV94(sp, ap.windowFilter, true);
}
if (!elig.selected.length) {
if (b && b.showToast) {
b.showToast(`⚠️ Chưa có lịch thi đấu ${sp} cho ngày đang chọn!`);
}
renderAutoPilotTab();
return;
}
const mySeq = ++autoPilotSeq;
const gamesToScan = elig.selected.slice(0, 16);
let gamesHw = (b && b.getGamesHomework) ? [...b.getGamesHomework()] : [];
const hub = (b && b.getHubDB) ? b.getHubDB() : {};
const prevActive = simState.activeGame;
const prevKey = simState.selectedGameKey;
const prevHydratedKey = simState.hydratedGameKey;
const prevMc = simState.mcResults;
const prevRosters = {
away: (simState.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (simState.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
};
const prevTuners = { ...simState.tuners };
const prevProps = (simState.props || []).map(p => ({ ...p }));
const prevHwFactors = (simState.hwFactors || []).map(f => ({ ...f }));
const prevHwNotesText = simState.hwNotesText || '';
const prevActiveAiHw = simState.activeAiHw || null;
const prevAutoSourceTag = simState.autoSourceTag || '';
const prevRealStatsCount = simState.realStatsCount || 0;
const prevLastRosterSig = simState.lastRosterSig || '';
ap.running = true;
ap.aborted = false;
ap.hwPhase = false;
ap._hwAbortCtrl = null;
ap._runAbortCtrl = new AbortController();
ap._wakeLock = null;
if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
navigator.wakeLock.request('screen').then(wl => { ap._wakeLock = wl; }).catch(() => {});
}
ap.wasBacktest = isTestRun;
ap.wasPlayoffPace = (sp === 'NBA') && !!ap.playoffPace;
ap.grading = false;
ap.gradedAtStr = '';
ap.gradeResults = {};
ap.slateDate = (document.getElementById('slateDate')?.value) || getNowCstPartsV94().dateStr;
ap.gamesDone = 0;
ap.gamesTotal = gamesToScan.length;
ap.skippedStarted = elig.skippedStarted;
ap.scannedGames = [];
ap.failedGames = [];
ap.pools = { core: [], mid: [], bomb: [], q1: [], sgpBombs: [], nflAltYards: [], kalshiGames: [], kalshiLegs: [], v109Games: [] };
if (layer2BySport[sp]) {
layer2BySport[sp].games = {};
layer2BySport[sp].slateDate = ap.slateDate;
}
ap.reroll = { core: 0, mid: 0, bomb: 0, q1: 0, kalshi: 0 };
ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [] };
ap.legSwaps = { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {} };
ap.tickets = { core: null, mid: null, bomb: null, q1: null, kalshi: null, m1: null, m2: null };
ap.progressText = `${isTestRun ? '🧪 Backtest ' : 'Đang quét '}0/${gamesToScan.length} trận (1,500 Sims/trận · xả RAM tức thì)...`;
renderAutoPilotTab();
if (b && b.setComputeBusy) b.setComputeBusy(true);
let lastScanErr = '';
let apOddsKeyAvailable = !isTestRun;
ap.liveEvMatchedCount = 0;
ap.hw13InjectedCount = 0;
try {
if (ap.useAiHomework !== false && b && b.ensureGameHomework13Box && b.hasAiKeyReady && b.hasAiKeyReady()) {
ap.hwPhase = true;
ap._hwAbortCtrl = new AbortController();
ap.progressText = `🧠 Bước 1/2: Đang làm Master Homework 13 BOX + Coach/QB cho ${gamesToScan.length} trận ${sp} (3 trận/nhóm · Nhanh & Đủ 100%)...`;
renderAutoPilotTab();
try {
const hwBatchRes = await b.ensureGameHomework13Box(gamesToScan, {
skipSearch: isTestRun,
abortCtrl: ap._hwAbortCtrl,
getRosterSig: (gm, sp2) => computeGameRosterSig(gm, sp2),
shouldAbort: () => (mySeq !== autoPilotSeq || ap.aborted || !!(ap._hwAbortCtrl && ap._hwAbortCtrl.signal.aborted)),
onProgress: (msg) => {
ap.progressText = msg;
renderAutoPilotTab();
}
});
if (Array.isArray(hwBatchRes) && hwBatchRes.length) {
hwBatchRes.forEach(gh => {
if (!gh || !gh.gameKey) return;
const idx = gamesHw.findIndex(x => x && x.gameKey === gh.gameKey);
if (idx !== -1) gamesHw[idx] = gh;
else gamesHw.push(gh);
});
ap.hw13InjectedCount = hwBatchRes.length;
}
} catch (hwErr) {} finally {
ap.hwPhase = false;
ap._hwAbortCtrl = null;
}
}
for (let i = 0; i < gamesToScan.length; i++) {
if (mySeq !== autoPilotSeq || ap.aborted) break;
const gObj = gamesToScan[i];
ap.progressText = `${isTestRun ? '🧪 Backtest ' : 'Đang quét '}${i + 1}/${gamesToScan.length}: ${gObj.awayAbbr} @ ${gObj.homeAbbr} (${gObj.timeStr || ''})...`;
renderAutoPilotTab();
await new Promise(r => setTimeout(r, 20));
if (mySeq !== autoPilotSeq || ap.aborted) break;
simState.selectedGameKey = `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`;
simState.activeGame = gObj;
let hydrateOk = false;
let gameFailErr = '';
for (let attempt = 1; attempt <= 2; attempt++) {
if (mySeq !== autoPilotSeq || ap.aborted) break;
if (attempt === 2) {
ap.progressText = `🔁 Thử lại lần 2 (${i + 1}/${gamesToScan.length}): ${gObj.awayAbbr} @ ${gObj.homeAbbr}...`;
renderAutoPilotTab();
await new Promise(r => setTimeout(r, 180));
}
try {
await hydrateGameData(gObj, [], gamesHw, { batchMode: true, skipAiHw: true, nSims: 1500, playoffPace: (sp === 'NBA') && !!ap.playoffPace });
hydrateOk = true;
break;
} catch (gErr) {
gameFailErr = String(gErr && gErr.message || gErr || 'Lỗi mô phỏng');
lastScanErr = gameFailErr;
}
}
if (!hydrateOk) {
ap.failedGames.push({
gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`,
matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`,
reason: clipWordSafeV1057(gameFailErr, 90)
});
ap.gamesDone = i + 1;
renderAutoPilotTab();
continue;
}
if (mySeq !== autoPilotSeq || ap.aborted) break;
const mc = simState.mcResults;
if (mc) {
const gDateStr = gObj.gameDate || ap.slateDate;
const sbData = hub.espnScoreboardMap && hub.espnScoreboardMap[`${sp}:${gDateStr}`] && hub.espnScoreboardMap[`${sp}:${gDateStr}`].data;
const evIdFound = String(
gObj.eventId ||
(sbData && ((sbData[canonTeam(sp, gObj.homeAbbr)] && sbData[canonTeam(sp, gObj.homeAbbr)].eventId) || (sbData[canonTeam(sp, gObj.awayAbbr)] && sbData[canonTeam(sp, gObj.awayAbbr)].eventId))) ||
''
);
const compactSideBoxV1055 = (sd) => {
const rows = (mc.boxForecast && mc.boxForecast[sd]) || [];
const maxR = sp === 'NFL' ? 8 : (sp === 'NBA' ? 9 : 8);
return rows.slice(0, maxR).map(r => {
const s = r.stats || {};
const tg = (r.tags && r.tags.length) ? `[${r.tags[0]}]` : '';
const gtd = r.status === 'GTD' ? '[GTD]' : '';
if (sp === 'NFL') {
const bits = [];
if ((s.passYds?.mean || 0) >= 60) bits.push(`${s.passYds.mean}pY(${s.passYds.p20}-${s.passYds.p80})/${s.passTd?.mean || 0}TD`);
if ((s.rushYds?.mean || 0) >= 12) bits.push(`${s.rushYds.mean}ru(${s.rushYds.p20}-${s.rushYds.p80})`);
if ((s.recYds?.mean || 0) >= 10) bits.push(`${s.rec?.mean || 0}r/${s.recYds.mean}re(${s.recYds.p20}-${s.recYds.p80})`);
if ((s.td?.mean || 0) >= 0.12) bits.push(`${s.td.mean}TD`);
if (!bits.length && (s.tackles?.mean || 0) >= 4) bits.push(`${s.tackles.mean}tck`);
if (!bits.length) return '';
return `${shortInitialName(r.name)}(${r.pos})${gtd}${tg}: ${bits.join('·')}`;
}
if (sp === 'NBA') {
return `${shortInitialName(r.name)}(${r.pos}${r.starter ? '·S' : ''})${gtd}${tg}: ${s.min?.mean || 0}p ${s.pts?.mean || 0}/${s.reb?.mean || 0}/${s.ast?.mean || 0} (3P:${s.tpm?.mean || 0},PRA:${s.pra?.mean || 0})`;
}
return `${shortInitialName(r.name)}(${r.pos}${r.line ? '·' + r.line : ''}${r.pp1 ? '·PP1' : ''})${gtd}: ${s.sog?.mean || 0}SOG/${s.goals?.mean || 0}G/${s.pts?.mean || 0}P`;
}).filter(Boolean);
};
const fmtOutShortV1055 = (sd, ab) => {
const gOuts = getNhlOutGoalieLabelsV1085(sp, sd, simState.tuners, gObj, false);
const sOuts = (simState.rosters[sd] || []).filter(p => p && p.status === 'OUT' && !isNhlGoalieObj(p, sp)).map(p => shortInitialName(p.name));
const arr = [...gOuts, ...sOuts];
return arr.length ? `${ab}(${arr.length}): ${arr.slice(0, 6).join(', ')}${arr.length > 6 ? '…' : ''}` : '';
};
const outShortV1055 = [fmtOutShortV1055('away', gObj.awayAbbr), fmtOutShortV1055('home', gObj.homeAbbr)].filter(Boolean).join(' | ');
const factorsShortV1055 = (simState.hwFactors || []).map(f => f.text).filter(Boolean).slice(0, 7).join(' · ');
const hwReadShortV1055 = simState.activeAiHw
? clipWordSafeV1057([simState.activeAiHw.boxCoachAndRotation, simState.activeAiHw.boxGameScript].filter(Boolean).join(' | '), 460)
: '';
ap.scannedGames.push({
gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`,
awayAbbr: gObj.awayAbbr,
homeAbbr: gObj.homeAbbr,
matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`,
timeStr: gObj.timeStr || '',
gameDate: gDateStr,
eventId: evIdFound,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal,
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
blowoutPct: mc.blowoutPct,
has13Box: !!mc.has13Box,
marketSpread: gObj.spreadDetails || '',
marketTotal: Number(gObj.totalNum) || 0,
weatherLabel: (simState.tuners && simState.tuners.weatherLabel) || '',
outShort: outShortV1055,
factorsShort: factorsShortV1055,
hwReadShort: hwReadShortV1055,
topBox: { away: compactSideBoxV1055('away'), home: compactSideBoxV1055('home') }
});
let gameLiveEvBundle = null;
if (apOddsKeyAvailable && !gObj._isDemo) {
try {
const userKeyAp = getSavedOddsApiKeyV91();
const booksAp = (liveOddsBooks && liveOddsBooks.length ? liveOddsBooks : ['draftkings', 'fanduel', 'fanatics']).join(',');
const oUrl = `/api/prop-odds?sport=${encodeURIComponent(sp)}&away=${encodeURIComponent(gObj.awayAbbr)}&home=${encodeURIComponent(gObj.homeAbbr)}&awayName=${encodeURIComponent(gObj.awayName || '')}&homeName=${encodeURIComponent(gObj.homeName || '')}&books=${encodeURIComponent(booksAp)}`;
const oHdr = userKeyAp ? { 'X-Odds-Api-Key': userKeyAp } : {};
const oRes = await fetch(oUrl, { headers: oHdr, cache: 'no-store' });
const oData = await oRes.json();
if (oData && oData.needsKey) {
apOddsKeyAvailable = false;
} else if (oData && oData.ok && Array.isArray(oData.props) && oData.props.length > 0) {
const evResAp = evaluateLiveOddsAgainstSimsV91(oData, mc, simState.rosters, sp);
gameLiveEvBundle = evResAp;
const foundCnt = (evResAp.evPicks || []).length + (evResAp.bombEvPicks || []).length;
ap.liveEvMatchedCount = (ap.liveEvMatchedCount || 0) + foundCnt;
liveOddsByGame[simState.selectedGameKey] = {
loading: false, error: '', needsKey: false, rawPayload: oData,
booksFound: oData.booksFound || [], fanaticsPaidNote: !!oData.fanaticsPaidNote,
remainingQuota: oData.remainingQuota, evPicks: evResAp.evPicks || [], lookup: evResAp.lookup, fetchedAt: Date.now()
};
}
} catch (oErr) {
apOddsKeyAvailable = false;
}
}
const cands = extractAutoPilotCandidatesFromMcV94(mc, gObj, sp, gameLiveEvBundle);
ap.pools.core.push(...cands.core);
ap.pools.mid.push(...cands.mid);
ap.pools.bomb.push(...cands.bomb);
if (mc.sgpBomb && mc.sgpBomb.legs && mc.sgpBomb.legs.length) {
if (!Array.isArray(ap.pools.sgpBombs)) ap.pools.sgpBombs = [];
ap.pools.sgpBombs.push(mc.sgpBomb);
}
if (sp === 'NFL' && mc.sgpBomb && Array.isArray(mc.sgpBomb.allCands)) {
if (!Array.isArray(ap.pools.nflAltYards)) ap.pools.nflAltYards = [];
mc.sgpBomb.allCands
.filter(c => c && ['PASS_YDS', 'RUSH_YDS', 'REC_YDS'].includes(c.metric))
.slice(0, 8)
.forEach(c => {
ap.pools.nflAltYards.push({
...c,
id: `nflalt_${gObj.awayAbbr}_${gObj.homeAbbr}_${normStr(c.player)}_${c.metric}_${c.line}`,
gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`,
matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`,
dir: 'OVER',
noteTag: c.roleTag || `📈 Trần P80–P90 (${SHORT_METRIC[c.metric] || c.metric})`
});
});
}
if (cands.q1 && cands.q1.length) ap.pools.q1.push(...cands.q1);
const kSlate = extractKalshiSlateFromMcV1084(mc, gObj, sp);
if (kSlate.gameCard) ap.pools.kalshiGames.push(kSlate.gameCard);
if (kSlate.legs && kSlate.legs.length) ap.pools.kalshiLegs.push(...kSlate.legs);
if (mc.v109) {
if (!Array.isArray(ap.pools.v109Games)) ap.pools.v109Games = [];
ap.pools.v109Games.push(mc.v109);
}
stripHeavyArraysFromMc(mc);
buildAutoPilotTicketsV94(ap);
}
ap.gamesDone = i + 1;
renderAutoPilotTab();
}
} finally {
ap.running = false;
ap.hwPhase = false;
ap._hwAbortCtrl = null;
ap._runAbortCtrl = null;
if (ap._wakeLock) {
try { ap._wakeLock.release(); } catch (e) {}
ap._wakeLock = null;
}
ap.scannedAt = Date.now();
try {
ap.scannedAtStr = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit' }) + ' CST';
} catch (e) {
ap.scannedAtStr = new Date().toTimeString().slice(0, 5);
}
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(sp);
const canRestorePrev = !!(prevActive && !prevActive._isDemo && prevMc && prevHydratedKey === prevKey && !hasSyntheticRosters(prevRosters) && !isMcForecastSynthetic(prevMc));
if (canRestorePrev) {
const sanPrev = sanitizeHwForGameV1093(prevHwFactors, prevHwNotesText, prevActiveAiHw, sp, prevActive.awayAbbr, prevActive.homeAbbr);
simState.activeGame = prevActive;
simState.selectedGameKey = prevKey;
simState.hydratedGameKey = prevHydratedKey;
simState.mcResults = prevMc;
simState.rosters = prevRosters;
simState.tuners = prevTuners;
simState.props = prevProps;
simState.hwFactors = sanPrev.hwFactors;
simState.hwNotesText = sanPrev.hwNotesText;
simState.activeAiHw = sanPrev.activeAiHw;
simState.autoSourceTag = prevAutoSourceTag;
simState.realStatsCount = prevRealStatsCount;
simState.lastRosterSig = prevLastRosterSig;
} else if (prevActive && !prevActive._isDemo) {
simState.activeGame = prevActive;
simState.selectedGameKey = prevKey;
simState.hydratedGameKey = '';
simState.mcResults = null;
simState.rosters = { away: [], home: [] };
simState.hwFactors = [];
simState.hwNotesText = '';
simState.activeAiHw = null;
}
simState.loadingRoster = false;
renderHeaderOnly();
if (b && b.setComputeBusy) b.setComputeBusy(false);
renderAutoPilotTab();
if (b && b.showToast) {
const tag = ap.wasBacktest ? '🧪 [BACKTEST] ' : '';
const tkCountLbl = 'kho dự phóng v11.3 (sẵn sàng cho 🤖 Hỏi Sim)';
if (ap.scannedGames.length === 0 && lastScanErr) {
b.showToast(`⚠️ ${tag}Không quét được trận nào (${lastScanErr})`);
} else {
const failNote = (ap.failedGames && ap.failedGames.length)
? ` (⚠️ Rớt ${ap.failedGames.length} trận: ${ap.failedGames.map(x => x.matchup).join(', ')})`
: '';
const hw13DoneCnt = (ap.scannedGames || []).filter(x => x && x.has13Box).length;
const hw13Note = ap.useAiHomework !== false ? ` · 🧠 13 BOX: ${hw13DoneCnt}/${ap.scannedGames.length}` : '';
b.showToast(ap.aborted
? `⏹ ${tag}Đã chốt ngay ${tkCountLbl} từ ${ap.scannedGames.length} trận vừa quét xong!${hw13Note}${failNote}`
: `✅ ${tag}Tự Lái xong ${ap.scannedGames.length}/${ap.gamesTotal} trận ${sp}${hw13Note}${failNote}${ap.wasBacktest ? ' — bấm 📊 Chấm Box Score Thật để kiểm chứng!' : ` — bấm 🤖 Hỏi Sim để yêu cầu lên vé theo dự phóng!`}`);
}
}
}
}
let cheatSheetTierV1055 = 'market'; // 'market' (🔥 Chuẩn Sàn ~62%) | 'floor' (🛡️ Sàn Cheat Sheet ~76%)
function getSavedCountForSportV1055(sp) {
const curDate = String((document.getElementById('slateDate')?.value) || '').trim();
const list = loadSimHistoryList().filter(x => x && x.sport === sp && x.mcResults && x.mcResults.boxForecast && !isMcForecastSynthetic(x.mcResults));
if (curDate) return list.filter(x => x.gameDate === curDate).length;
return list.length;
}
function getWholeSlateGameEntriesV1055(sp, preferSource = 'auto') {
const b = bridge();
const ap = autoPilotBySport[sp];
const curDate = String((document.getElementById('slateDate')?.value) || '').trim();
const spGamesTodayObj = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [] };
const validTodayKeys = new Set(
(spGamesTodayObj.today || [])
.filter(g => g && !g._isDemo && g.awayAbbr && g.homeAbbr && (!curDate || !g.gameDate || g.gameDate === curDate))
.map(g => `${sp}:${g.awayAbbr}@${g.homeAbbr}`)
);
const isAllowedGameKeyForDate = (gk, gDate) => {
if (!gk || !String(gk).startsWith(`${sp}:`)) return false;
if (curDate && gDate && gDate !== curDate) return false;
if (validTodayKeys.size > 0 && !validTodayKeys.has(gk)) return false;
return true;
};
const histAll = loadSimHistoryList().filter(x => x && x.sport === sp && x.mcResults && x.mcResults.boxForecast && !isMcForecastSynthetic(x.mcResults));
const histUse = curDate
? histAll.filter(x => x.gameDate === curDate && isAllowedGameKeyForDate(x.gameKey, x.gameDate))
: histAll;
const l2 = layer2BySport[sp];
const fmtFromBoxForecast = (bfRows, sport) => {
const maxR = 9;
return (bfRows || []).slice(0, maxR).map(r => {
const s = r.stats || {};
const tg = (r.tags && r.tags.length) ? `[${r.tags[0]}]` : '';
const gtd = r.status === 'GTD' ? '[GTD]' : '';
if (sport === 'NFL') {
const bits = [];
if ((s.passYds?.mean || 0) >= 60) bits.push(`${s.passYds.mean}pY(${s.passYds.p20}-${s.passYds.p80})/${s.passTd?.mean || 0}TD`);
if ((s.rushYds?.mean || 0) >= 12) bits.push(`${s.rushYds.mean}ru(${s.rushYds.p20}-${s.rushYds.p80})`);
if ((s.recYds?.mean || 0) >= 10) bits.push(`${s.rec?.mean || 0}r/${s.recYds.mean}re(${s.recYds.p20}-${s.recYds.p80})`);
if ((s.td?.mean || 0) >= 0.12) bits.push(`${s.td.mean}TD`);
if (!bits.length && (s.tackles?.mean || 0) >= 4) bits.push(`${s.tackles.mean}tck`);
if (!bits.length) return '';
return `${shortInitialName(r.name)}(${r.pos})${gtd}${tg}: ${bits.join('·')}`;
}
if (sport === 'NBA') {
return `${shortInitialName(r.name)}(${r.pos}${r.starter ? '·S' : ''})${gtd}${tg}: ${s.min?.mean || 0}p ${s.pts?.mean || 0}(${s.pts?.p20 ?? 0}-${s.pts?.p80 ?? 0})/${s.reb?.mean || 0}/${s.ast?.mean || 0} (3P:${s.tpm?.mean || 0},PRA:${s.pra?.mean || 0}[${s.pra?.p20 ?? 0}-${s.pra?.p80 ?? 0}])`;
}
return `${shortInitialName(r.name)}(${r.pos}${r.line ? '·' + r.line : ''}${r.pp1 ? '·PP1' : ''})${gtd}: ${s.sog?.mean || 0}(${s.sog?.p20 ?? 0}-${s.sog?.p80 ?? 0})SOG/${s.goals?.mean || 0}G/${s.pts?.mean || 0}P`;
}).filter(Boolean);
};
const fmtFromL2Players = (playersArr, sideKey, sport) => {
const sideP = (playersArr || []).filter(p => p && p.side === sideKey && p.status !== 'OUT');
const maxR = sport === 'NFL' ? 8 : (sport === 'NBA' ? 7 : 8);
return sideP.slice(0, maxR).map(p => {
const s = p.stats || {};
const gtd = p.status === 'GTD' ? '[GTD]' : '';
if (sport === 'NFL') {
const bits = [];
if ((s.passYds?.mean || 0) >= 60) bits.push(`${s.passYds.mean}pY(${s.passYds.p20}-${s.passYds.p80})/${s.passTd?.mean || 0}TD`);
if ((s.rushYds?.mean || 0) >= 12) bits.push(`${s.rushYds.mean}ru(${s.rushYds.p20}-${s.rushYds.p80})`);
if ((s.recYds?.mean || 0) >= 10) bits.push(`${s.rec?.mean || 0}r/${s.recYds.mean}re(${s.recYds.p20}-${s.recYds.p80})`);
if ((s.td?.mean || 0) >= 0.12) bits.push(`${s.td.mean}TD`);
if (!bits.length && (s.tackles?.mean || 0) >= 4) bits.push(`${s.tackles.mean}tck`);
if (!bits.length) return '';
return `${shortInitialName(p.name)}(${p.pos})${gtd}: ${bits.join('·')}`;
}
if (sport === 'NBA') {
return `${shortInitialName(p.name)}(${p.pos}${p.starter ? '·S' : ''})${gtd}: ${p.projMin || 0}p ${s.pts?.mean || 0}/${s.reb?.mean || 0}/${s.ast?.mean || 0} (3P:${s.tpm?.mean || 0},PRA:${s.pra?.mean || 0})`;
}
return `${shortInitialName(p.name)}(${p.pos})${gtd}: ${s.sog?.mean || 0}SOG/${s.goals?.mean || 0}G/${s.pts?.mean || 0}P`;
}).filter(Boolean);
};
const byKey = new Map();
const ingestAp = () => {
if (!ap || !Array.isArray(ap.scannedGames)) return;
ap.scannedGames.forEach(sg => {
if (!sg || !sg.gameKey) return;
if (!isAllowedGameKeyForDate(sg.gameKey, sg.gameDate || ap.slateDate)) return;
const m = String(sg.gameKey).match(/^[A-Z]+:([A-Z0-9]+)@([A-Z0-9]+)$/);
const awayAbbr = sg.awayAbbr || (m ? m[1] : '');
const homeAbbr = sg.homeAbbr || (m ? m[2] : '');
const l2G = l2 && l2.games && l2.games[sg.gameKey];
const cachedHw = (b && b.getCachedGameHomework) ? b.getCachedGameHomework(sg.gameKey, sg.gameDate || curDate) : null;
const topBox = (sg.topBox && (sg.topBox.away?.length || sg.topBox.home?.length))
? sg.topBox
: (l2G ? { away: fmtFromL2Players(l2G.players, 'away', sp), home: fmtFromL2Players(l2G.players, 'home', sp) } : { away: [], home: [] });
const hwRead = clipWordSafeV1057(sg.hwReadShort || (cachedHw ? [cachedHw.boxCoachAndRotation, cachedHw.boxGameScript].filter(Boolean).join(' | ') : ''), 460);
const cleanFactors = sp === 'NFL'
? String(sg.factorsShort || '').replace(/\s*·?\s*🎙️ Coach Brain:[^·]*/g, '').replace(/^\s*·\s*/, '')
: (sg.factorsShort || '');
byKey.set(sg.gameKey, {
gameKey: sg.gameKey,
awayAbbr, homeAbbr,
matchup: sg.matchup || `${awayAbbr} @ ${homeAbbr}`,
timeStr: sg.timeStr || '',
gameDate: sg.gameDate || curDate,
avgAway: sg.avgAway, avgHome: sg.avgHome,
avgTotal: sg.avgTotal ?? +(Number(sg.avgAway || 0) + Number(sg.avgHome || 0)).toFixed(1),
awayWinPct: sg.awayWinPct, homeWinPct: sg.homeWinPct,
blowoutPct: sg.blowoutPct,
marketSpread: sg.marketSpread || '',
marketTotal: Number(sg.marketTotal) || 0,
weatherLabel: sg.weatherLabel || '',
outShort: sg.outShort || '',
factorsShort: cleanFactors,
hwReadShort: hwRead,
topBox
});
});
};
const ingestSaved = () => {
histUse.forEach(sn => {
if (!sn || !sn.gameKey || !sn.game) return;
const mc = sn.mcResults || {};
const t = sn.tuners || {};
const fmtOutSnap = (sd, ab) => {
const gOuts = getNhlOutGoalieLabelsV1085(sp, sd, t, sn.game, false);
const sOuts = ((sn.rosters && sn.rosters[sd]) || []).filter(p => p && p.status === 'OUT' && !isNhlGoalieObj(p, sp)).map(p => shortInitialName(p.name));
const arr = [...gOuts, ...sOuts];
return arr.length ? `${ab}(${arr.length}): ${arr.slice(0, 6).join(', ')}${arr.length > 6 ? '…' : ''}` : '';
};
const outShort = [fmtOutSnap('away', sn.game.awayAbbr), fmtOutSnap('home', sn.game.homeAbbr)].filter(Boolean).join(' | ');
const sanSn = sanitizeHwForGameV1093(sn.hwFactors, sn.hwNotesText, sn.activeAiHw || null, sp, sn.game.awayAbbr, sn.game.homeAbbr);
const cachedHw = (b && b.getCachedGameHomework) ? b.getCachedGameHomework(sn.gameKey, sn.gameDate || curDate) : null;
const validCachedHw = (cachedHw && cachedHw.gameKey === sn.gameKey) ? cachedHw : sanSn.activeAiHw;
const hwRead = clipWordSafeV1057(
validCachedHw ? [validCachedHw.boxCoachAndRotation, validCachedHw.boxGameScript].filter(Boolean).join(' | ') : sanSn.hwNotesText,
460
);
const cleanFactorsSnap = sanSn.hwFactors.map(f => f.text).filter(tx => tx && !(sp === 'NFL' && tx.includes('Coach Brain'))).slice(0, 7).join(' · ');
const entry = {
gameKey: sn.gameKey,
awayAbbr: sn.game.awayAbbr,
homeAbbr: sn.game.homeAbbr,
matchup: `${sn.game.awayAbbr} @ ${sn.game.homeAbbr}`,
timeStr: sn.game.timeStr || '',
gameDate: sn.gameDate || curDate,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal ?? +(Number(mc.avgAway || 0) + Number(mc.avgHome || 0)).toFixed(1),
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
blowoutPct: mc.blowoutPct,
marketSpread: sn.game.spreadDetails || '',
marketTotal: Number(sn.game.totalNum) || 0,
weatherLabel: t.weatherLabel || '',
outShort,
factorsShort: cleanFactorsSnap,
hwReadShort: hwRead,
topBox: {
away: fmtFromBoxForecast(mc.boxForecast && mc.boxForecast.away, sp),
home: fmtFromBoxForecast(mc.boxForecast && mc.boxForecast.home, sp)
}
};
if (preferSource === 'saved' || !byKey.has(sn.gameKey)) {
byKey.set(sn.gameKey, entry);
}
});
};
const ingestL2 = () => {
if (!l2 || !l2.games) return;
if (curDate && l2.slateDate && l2.slateDate !== curDate) return;
Object.values(l2.games).forEach(lg => {
if (!lg || !lg.gameKey || byKey.has(lg.gameKey)) return;
if (!isAllowedGameKeyForDate(lg.gameKey, l2.slateDate)) return;
byKey.set(lg.gameKey, {
gameKey: lg.gameKey,
awayAbbr: lg.awayAbbr,
homeAbbr: lg.homeAbbr,
matchup: lg.matchup || `${lg.awayAbbr} @ ${lg.homeAbbr}`,
timeStr: '',
gameDate: l2.slateDate || curDate,
avgAway: lg.avgAway,
avgHome: lg.avgHome,
avgTotal: lg.avgTotal,
blowoutPct: lg.blowoutPct,
weatherLabel: '',
outShort: '',
factorsShort: '',
hwReadShort: '',
topBox: {
away: fmtFromL2Players(lg.players, 'away', sp),
home: fmtFromL2Players(lg.players, 'home', sp)
}
});
});
};
const ingestCurrentActive = () => {
if (simState.sport !== sp || !simState.activeGame || simState.activeGame._isDemo || !simState.mcResults || isMcForecastSynthetic(simState.mcResults)) return;
const gCur = simState.activeGame;
const gkCur = `${sp}:${gCur.awayAbbr}@${gCur.homeAbbr}`;
if (simState.hydratedGameKey !== gkCur) return;
if (!isAllowedGameKeyForDate(gkCur, gCur.gameDate)) return;
if (byKey.has(gkCur)) return;
const mcCur = simState.mcResults;
const tCur = simState.tuners || {};
const fmtOutCur = (sd, ab) => {
const gOuts = getNhlOutGoalieLabelsV1085(sp, sd, tCur, gCur, false);
const sOuts = ((simState.rosters && simState.rosters[sd]) || []).filter(p => p && p.status === 'OUT' && !isNhlGoalieObj(p, sp)).map(p => shortInitialName(p.name));
const arr = [...gOuts, ...sOuts];
return arr.length ? `${ab}(${arr.length}): ${arr.slice(0, 6).join(', ')}${arr.length > 6 ? '…' : ''}` : '';
};
const outShort = [fmtOutCur('away', gCur.awayAbbr), fmtOutCur('home', gCur.homeAbbr)].filter(Boolean).join(' | ');
const sanCur = sanitizeHwForGameV1093(simState.hwFactors, simState.hwNotesText, simState.activeAiHw, sp, gCur.awayAbbr, gCur.homeAbbr);
const hwRead = clipWordSafeV1057(
sanCur.activeAiHw ? [sanCur.activeAiHw.boxCoachAndRotation, sanCur.activeAiHw.boxGameScript].filter(Boolean).join(' | ') : sanCur.hwNotesText,
460
);
const cleanFactorsCur = sanCur.hwFactors.map(f => f.text).filter(tx => tx && !(sp === 'NFL' && tx.includes('Coach Brain'))).slice(0, 7).join(' · ');
byKey.set(gkCur, {
gameKey: gkCur,
awayAbbr: gCur.awayAbbr,
homeAbbr: gCur.homeAbbr,
matchup: `${gCur.awayAbbr} @ ${gCur.homeAbbr}`,
timeStr: gCur.timeStr || '',
gameDate: gCur.gameDate || curDate,
avgAway: mcCur.avgAway,
avgHome: mcCur.avgHome,
avgTotal: mcCur.avgTotal ?? +(Number(mcCur.avgAway || 0) + Number(mcCur.avgHome || 0)).toFixed(1),
awayWinPct: mcCur.awayWinPct,
homeWinPct: mcCur.homeWinPct,
blowoutPct: mcCur.blowoutPct,
marketSpread: gCur.spreadDetails || '',
marketTotal: Number(gCur.totalNum) || 0,
weatherLabel: tCur.weatherLabel || '',
outShort,
factorsShort: cleanFactorsCur,
hwReadShort: hwRead,
topBox: {
away: fmtFromBoxForecast(mcCur.boxForecast && mcCur.boxForecast.away, sp),
home: fmtFromBoxForecast(mcCur.boxForecast && mcCur.boxForecast.home, sp)
}
});
};
if (preferSource === 'saved') {
ingestSaved();
ingestCurrentActive();
ingestAp();
} else {
ingestAp();
ingestSaved();
ingestCurrentActive();
}
ingestL2();
return [...byKey.values()];
}
function buildPositionCheatSheetsV1055(sp, tier = 'market') {
const l2 = layer2BySport[sp];
const allPlayers = [];
const seenCanon = new Set();
const pushPlayerObj = (p) => {
if (!p || !p.name || isHardBlockedPlayerV112(p, sp)) return;
if (sp === 'NBA' && (Number(p.blowoutPct) || 0) >= 32.0) return;
const ck = `${p.gameKey || ''}::${canonName(p.name) || normStr(p.name)}`;
if (seenCanon.has(ck)) return;
seenCanon.add(ck);
allPlayers.push(p);
};
if (l2 && l2.games) {
Object.values(l2.games).forEach(gm => {
(gm.players || []).forEach(pushPlayerObj);
});
}
const curDate = String((document.getElementById('slateDate')?.value) || '').trim();
const hist = loadSimHistoryList().filter(x => x && x.sport === sp && x.mcResults && SIM_COMPAT_ENGINE_TAGS.has(x.mcResults.engineTag) && (!curDate || x.gameDate === curDate));
hist.forEach(sn => {
const bf = sn.mcResults && sn.mcResults.boxForecast;
if (!bf) return;
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? sn.game.awayAbbr : sn.game.homeAbbr;
const oppAbbr = sd === 'away' ? sn.game.homeAbbr : sn.game.awayAbbr;
(bf[sd] || []).forEach(r => {
pushPlayerObj({
gameKey: sn.gameKey,
matchup: `${sn.game.awayAbbr} @ ${sn.game.homeAbbr}`,
side: sd,
teamAbbr,
oppAbbr,
blowoutPct: Number(sn.mcResults?.blowoutPct || 18),
name: r.name,
pos: String(r.pos || '').toUpperCase(),
starter: !!r.starter,
status: r.status || 'ACTIVE',
isFoulRisk: !!r.isFoulRisk,
isReturningStar: !!r.isReturningStar,
missedLastGame: !!r.missedLastGame,
projMin: Number(r.stats?.min?.mean || r.baseMin || 0),
baseMin: Number(r.baseMin || r.stats?.min?.mean || 0),
isTeamB2B: !!(sd === 'away' ? (sn.game && sn.game.awayB2B) : (sn.game && sn.game.homeB2B)),
isRoadB2B: !!(sd === 'away' && sn.game && sn.game.awayB2B),
stats: r.stats || {}
});
});
});
});
if (!allPlayers.length) return [];
const isFloor = (tier === 'floor');
const targetHit = isFloor ? 76.5 : 63.0;
const minHit = isFloor ? 69.0 : 57.5;
const maxHit = isFloor ? 85.0 : 69.0; // v11.3.10: cap market sheet at 69% (blocks -264 juice traps)
const minCushPctReq = isFloor ? 14.0 : 10.0; // v11.3.10: require >= 10% cushion (blocks thin PTS/REB traps)
const pickBestLineForPlayer = (stObj, metric, step, minLine, fixedLine = null) => {
if (!stObj || !stObj.mean) return null;
if (fixedLine !== null) {
const hp = evalHitPctFromStatV105(stObj, 'OVER', fixedLine, metric);
if (hp === null || hp < 58.0) return null;
return { line: fixedLine, hitPct: hp, fairOdd: probToFairOddStr(clamp(hp / 100, 0.01, 0.98)) };
}
const loCand = step === 5
? Math.max(minLine, Math.floor((stObj.p20 || stObj.mean * 0.65) / 5) * 5 - 0.5)
: Math.max(minLine, Math.floor(stObj.p20 || stObj.mean * 0.65) - 0.5);
const hiCand = step === 5
? Math.floor((stObj.mean - 0.5) / 5) * 5 - 0.5
: Math.floor(stObj.mean - 0.5) + 0.5;
let best = null;
let bestDist = 1e9;
for (let ln = loCand; ln <= hiCand; ln = +(ln + step).toFixed(1)) {
if (ln < minLine || ln >= stObj.mean) continue;
const lnCushPct = stObj.mean > 0 ? (((stObj.mean - ln) / stObj.mean) * 100) : 0;
if (lnCushPct < minCushPctReq) continue;
const hp = evalHitPctFromStatV105(stObj, 'OVER', ln, metric);
if (hp === null || hp < minHit || hp > maxHit) continue;
const d = Math.abs(hp - targetHit);
if (d < bestDist) {
bestDist = d;
best = { line: ln, hitPct: hp, fairOdd: probToFairOddStr(clamp(hp / 100, 0.01, 0.98)) };
}
}
return best;
};
const buildGroup = (id, title, shortTitle, metric, statKey, step, minLine, minMean, eligFn, limit = 8, maxPerTeam = 1, fixedLine = null, noteFn = null) => {
const cands = [];
allPlayers.forEach(p => {
if (!eligFn(p)) return;
const stObj = p.stats && p.stats[statKey];
if (!stObj || (stObj.mean || 0) < minMean) return;
const picked = pickBestLineForPlayer(stObj, metric, step, minLine, fixedLine);
if (!picked) return;
const cushPct = stObj.mean > 0 ? Math.round(((stObj.mean - picked.line) / stObj.mean) * 100) : 0;
const boPenCs = (sp === 'NBA' && (Number(p.blowoutPct) || 0) > 22) ? ((Number(p.blowoutPct) - 22) * 1.1) : 0;
const rankScore = (picked.hitPct * 0.9) + (stObj.mean * (step === 5 ? 0.14 : 1.1)) + (p.starter ? 5 : 0) - boPenCs;
cands.push({
player: p.name,
teamAbbr: p.teamAbbr,
matchup: p.matchup,
gameKey: p.gameKey,
pos: p.pos,
metric,
line: picked.line,
plusNum: Math.ceil(picked.line),
mean: stObj.mean,
p20: stObj.p20,
p80: stObj.p80,
hitPct: picked.hitPct,
cushPct,
fairOdd: picked.fairOdd,
extraNote: noteFn ? noteFn(p) : '',
rankScore
});
});
cands.sort((a, b) => b.rankScore - a.rankScore);
const out = [];
const teamCnt = {};
for (const c of cands) {
const tk = c.teamAbbr || c.gameKey;
if ((teamCnt[tk] || 0) >= maxPerTeam) continue;
teamCnt[tk] = (teamCnt[tk] || 0) + 1;
out.push(c);
if (out.length >= limit) break;
}
return { id, title, shortTitle, metric, items: out };
};
const groups = [];
if (sp === 'NFL') {
groups.push(buildGroup(
'QB', '🏈 NFL QB PASS YARDS CHEAT SHEET', 'QB Pass', 'PASS_YDS', 'passYds', 5, 139.5, 165,
p => normNflPos(p.pos) === 'QB', 8, 1
));
groups.push(buildGroup(
'RB', '🏃 NFL RB RUSH YARDS CHEAT SHEET', 'RB Rush', 'RUSH_YDS', 'rushYds', 5, 29.5, 42,
p => normNflPos(p.pos) === 'RB', 8, 1, null,
p => ((p.stats?.recYds?.mean || 0) >= 20 ? `Rush+Rec ~${Math.round((p.stats.rushYds?.mean || 0) + (p.stats.recYds?.mean || 0))}` : '')
));
groups.push(buildGroup(
'WR', '🎯 NFL WR / TE REC YARDS CHEAT SHEET', 'WR/TE Rec', 'REC_YDS', 'recYds', 5, 29.5, 38,
p => (normNflPos(p.pos) === 'WR' || normNflPos(p.pos) === 'TE') && (p.stats?.rec?.mean || 0) >= 2.8, 8, 1
));
const tdCands = [];
allPlayers.forEach(p => {
const nPos = normNflPos(p.pos);
if (!['RB', 'WR', 'TE', 'QB'].includes(nPos)) return;
const stTd = p.stats && p.stats.td;
if (!stTd || (stTd.mean || 0) < 0.14) return;
const hp = evalHitPctFromStatV105(stTd, 'OVER', 0.5, 'ANYTIME_TD');
if (!hp || hp < 13.0) return;
const isVulture = !p.starter && (nPos === 'RB' || nPos === 'TE') && (stTd.mean || 0) >= 0.14;
tdCands.push({
player: p.name, teamAbbr: p.teamAbbr, matchup: p.matchup, gameKey: p.gameKey, pos: p.pos,
metric: 'ANYTIME_TD', line: 0.5, plusNum: 1, mean: stTd.mean, p20: 0, p80: 1,
hitPct: hp, cushPct: 0, fairOdd: probToFairOddStr(clamp(hp / 100, 0.02, 0.96)),
extraNote: isVulture ? '🦅 RZ Vulture' : `${nPos}${p.starter ? '·#1' : ''}`,
rankScore: hp + (p.starter ? 5 : 0)
});
});
tdCands.sort((a, b) => b.rankScore - a.rankScore);
if (tdCands.length) {
groups.push({ id: 'TD', title: '🦅 NFL ANYTIME TD & RED-ZONE VULTURE', shortTitle: 'TD / RZ', metric: 'ANYTIME_TD', items: tdCands.slice(0, 10) });
}
} else if (sp === 'NBA') {
groups.push(buildGroup('REB', '🏀 NBA GLASS (REB) CHEAT SHEET · ƯU TIÊN #1', 'REB', 'REB', 'reb', 1, 4.5, 6.8, p => (p.projMin || 0) >= 25, 8, 1));
groups.push(buildGroup('3PM', '👌 NBA 3-POINTERS (3PM) CHEAT SHEET · ƯU TIÊN #2', '3PM', '3PM', 'tpm', 1, 1.5, 2.2, p => (p.projMin || 0) >= 24 && !p.isRoadB2B, 8, 1));
groups.push(buildGroup('AST', '🎯 NBA PLAYMAKERS (AST) CHEAT SHEET', 'AST', 'AST', 'ast', 1, 3.5, 5.2, p => (p.projMin || 0) >= 25, 8, 1));
groups.push(buildGroup('PTS', '🔥 NBA SCORERS (PTS · LỌC B2B & TỤT PHÚT)', 'PTS', 'PTS', 'pts', 1, 12.5, 17.5, p => (p.projMin || 0) >= 27 && !p.isRoadB2B && ((p.baseMin || p.projMin || 0) - (p.projMin || 0) < 2.5), 8, 1));
} else {
groups.push(buildGroup('SOG', '🏒 NHL 2+ SOG VOLUME CHEAT SHEET', '2+ SOG', 'SOG', 'sog', 1, 1.5, 2.2, p => (p.projMin || 0) >= 15, 10, 2, 1.5));
}
return groups.filter(g => g.items.length > 0);
}
function buildWholeSlateGeminiPackTextV1055(sp, preferSource = 'auto') {
const games = getWholeSlateGameEntriesV1055(sp, preferSource);
const ap = autoPilotBySport[sp];
const dateStr = (document.getElementById('slateDate')?.value) || (ap && ap.slateDate) || '';
if (!games.length) return '';
const lines = [
`CHECK KÈO ${SIM_VERSION} · TỔNG HỢP TOÀN BỘ ${games.length} TRẬN [${sp}]${dateStr ? ` (${dateStr})` : ''} — DỰ BÁO PURE-MATH SIM + 13 BOX + BOXSCORE CHỦ LỰC`,
''
];
games.forEach((gm, idx) => {
const winPart = (gm.awayWinPct != null && gm.homeWinPct != null)
? ` (${gm.awayAbbr} ${gm.awayWinPct}% / ${gm.homeAbbr} ${gm.homeWinPct}%)`
: '';
const mktBits = [];
if (gm.marketSpread) mktBits.push(gm.marketSpread);
if (gm.marketTotal > 0) {
const dTot = +(Number(gm.avgTotal || 0) - gm.marketTotal).toFixed(1);
mktBits.push(`O/U ${gm.marketTotal} (ΔTot ${dTot >= 0 ? '+' : ''}${dTot})`);
}
const mktPart = mktBits.length ? ` | Mkt: ${mktBits.join(' · ')}` : '';
const closeTagV1059 = (sp === 'NFL' && Math.abs(Number(gm.avgAway || 0) - Number(gm.avgHome || 0)) <= 3.5) ? ' · 🛡️ Bọc +3.5' : '';
lines.push(`=== ${idx + 1}. ${gm.matchup}${gm.timeStr ? ` · ${gm.timeStr}` : ''} | Sim: **${gm.awayAbbr} ${gm.avgAway} - ${gm.avgHome} ${gm.homeAbbr}** (Tot ${gm.avgTotal}${winPart} · Blowout ${gm.blowoutPct}%${closeTagV1059})${mktPart} ===`);
if (sp === 'NFL' && gm.weatherLabel) lines.push(`🌦️ ${gm.weatherLabel}`);
if (gm.outShort) lines.push(`🏥 OUT: ${gm.outShort}`);
if (gm.factorsShort) lines.push(`📌 ${gm.factorsShort}`);
if (gm.hwReadShort) lines.push(`📘 13 BOX: ${gm.hwReadShort}`);
if (gm.topBox && gm.topBox.away && gm.topBox.away.length) {
lines.push(`  • ${gm.awayAbbr}: ${gm.topBox.away.join(' | ')}`);
}
if (gm.topBox && gm.topBox.home && gm.topBox.home.length) {
lines.push(`  • ${gm.homeAbbr}: ${gm.topBox.home.join(' | ')}`);
}
lines.push('');
});
const sheets = buildPositionCheatSheetsV1055(sp, cheatSheetTierV1055);
if (sheets.length) {
const tierLbl = cheatSheetTierV1055 === 'floor' ? '🛡️ Sàn ~76%' : '🔥 Chuẩn Sàn ~64%';
lines.push(`📋 CHEAT SHEET THEO VỊ TRÍ [${tierLbl}]:`);
sheets.forEach(gr => {
lines.push(`**${gr.title}:**`);
gr.items.forEach(it => {
lines.push(`  - ${it.player} (${it.teamAbbr} · ${it.matchup}) Over ${it.line} ${SHORT_METRIC[it.metric] || it.metric} | Proj ${it.mean} (${it.p20}-${it.p80}) · Sim ${it.hitPct}% (${it.fairOdd})${it.extraNote ? ` · ${it.extraNote}` : ''}`);
});
});
lines.push('');
}
const sportAuditCueV11 = sp === 'NFL'
? 'đối chiếu thời tiết, chấn thương, Coach/QB Plan, Boxscore từng cầu thủ & 2 chế độ vé'
: (sp === 'NHL'
? 'đối chiếu chấn thương, Goalie bắt chính (Confirmed Starter), Line/PP1, lịch B2B, Boxscore SOG/PTS & 2 chế độ vé'
: 'đối chiếu chấn thương, đội hình xuất phát (Starters), lịch B2B, Coach Rotation/Pace, Boxscore từng cầu thủ & 2 chế độ vé');
lines.push(`👉 Gemini hãy chấm tổng thể toàn bộ ${games.length} trận ${sp} trên (${sportAuditCueV11}), lọc kèo bẫy và chốt vé tối ưu kèm hộp EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE (.5 chuẩn Gambly).`);
return lines.join('\n');
}
function renderPositionCheatSheetCardHtmlV1055(sp) {
const sheets = buildPositionCheatSheetsV1055(sp, cheatSheetTierV1055);
if (!sheets.length) return '';
const isFloor = cheatSheetTierV1055 === 'floor';
    return `
      <details class="sim-fold-v94" style="margin-bottom:9px;" ${simFoldOpen.apCheat ? 'open' : ''} ontoggle="window.CheckKeoSimulator.setFoldOpen('apCheat', this.open)">
        <summary><span>📋 Cheat Sheet Theo Vị Trí (${sheets.map(g => `${g.shortTitle}: ${g.items.length}`).join(' · ')})</span><span>▾</span></summary>
        <div class="sim-fold-body-v94">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:7px;">
            <button type="button" class="sim-lotto-pill ${!isFloor ? 'active' : ''}" style="padding:5px 4px;text-align:center;font-size:10.3px;" onclick="window.CheckKeoSimulator.setCheatSheetTier('market')">🔥 Chuẩn Sàn (~60–68% · Odd đẹp)</button>
            <button type="button" class="sim-lotto-pill ${isFloor ? 'active' : ''}" style="padding:5px 4px;text-align:center;font-size:10.3px;" onclick="window.CheckKeoSimulator.setCheatSheetTier('floor')">🛡️ Sàn X-Sheet (~74–82% · Nhặt ghép)</button>
          </div>
          ${sheets.map(gr => `
            <div style="padding:7px 8px;border-radius:10px;background:rgba(6, 31, 17, 0.84);border:1px solid rgba(253,224,71,0.34);margin-bottom:7px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
                <strong style="font-size:11px;color:#fef08a;">${esc(gr.title)}</strong>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="sim-step-btn" style="padding:2px 6px;font-size:9.8px;" onclick="window.CheckKeoSimulator.copyPositionCheatSheet('${gr.id}', 'gambly')">⚡ .5</button>
                  <button type="button" class="sim-step-btn" style="padding:2px 6px;font-size:9.8px;" onclick="window.CheckKeoSimulator.copyPositionCheatSheet('${gr.id}', 'x')">🐦 X</button>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:3px;">
                ${gr.items.map(it => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:10.7px;color:#fffbeb;padding-left:6px;border-left:2.5px solid #4ade80;">
                    <span><strong>${esc(it.player)}</strong> <span style="color:#fde68a;font-size:9.8px;">(${esc(it.teamAbbr)})</span> · <strong style="color:#fef08a;">${isFloor ? it.plusNum + '+' : 'O' + it.line} ${esc(SHORT_METRIC[it.metric] || it.metric)}</strong>${it.extraNote ? ` <span style="color:#7dd3fc;font-size:9.6px;">(${esc(it.extraNote)})</span>` : ''}</span>
                    <span style="font-size:9.9px;color:#bbf7d0;white-space:nowrap;">Proj ${it.mean} · <strong>${it.hitPct}%</strong></span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            <button type="button" class="sim-btn gold" style="padding:6.5px 8px;font-size:10.8px;" onclick="window.CheckKeoSimulator.copyPositionCheatSheet('ALL', 'gambly')">⚡ Copy Hết Cheat Sheet (.5)</button>
            <button type="button" class="sim-btn" style="padding:6.5px 8px;font-size:10.8px;" onclick="window.CheckKeoSimulator.copyPositionCheatSheet('ALL', 'x')">🐦 Copy Đăng X (Eddie's picks)</button>
          </div>
        </div>
      </details>
    `;
}
const multiSportScanV108 = {
running: false,
aborted: false,
currentSport: '',
doneTotal: 0,
grandTotal: 0,
progressText: ''
};
function getAllSportsSummaryV108() {
const curAp = autoPilotBySport[simState.sport];
const useTest = !!(curAp && curAp.testMode);
const out = { totalEligible: 0, totalScanned: 0, bySport: {} };
['NBA', 'NHL', 'NFL'].forEach(sp => {
const el = getEligibleGamesForAutoPilotV94(sp, 'all', useTest);
const scannedEntries = getWholeSlateGameEntriesV1055(sp, 'auto');
out.bySport[sp] = {
eligible: el.selected.length,
startedCount: el.startedCount,
scanned: scannedEntries.length,
entries: scannedEntries
};
out.totalEligible += el.selected.length;
out.totalScanned += scannedEntries.length;
});
return out;
}
function buildAllSportsMlSpreadPackV108(includeBoxScore = false) {
const dateStr = (document.getElementById('slateDate')?.value) || getNowCstPartsV94().dateStr;
const sportMeta = [
{ sp: 'NFL', icon: '🏈', closePad: '+3.5', closeThresh: 3.5 },
{ sp: 'NBA', icon: '🏀', closePad: '+4.5', closeThresh: 4.0 },
{ sp: 'NHL', icon: '🏒', closePad: '+1.5 PL', closeThresh: 0.65 }
];
const sections = [];
let grandGames = 0;
const sportCountsTxt = [];
sportMeta.forEach(({ sp, icon, closePad, closeThresh }) => {
const entries = getWholeSlateGameEntriesV1055(sp, 'auto');
if (!entries.length) return;
grandGames += entries.length;
sportCountsTxt.push(`${sp}: ${entries.length}`);
const rows = [
`## ${icon} ${sp} (${entries.length} trận)`,
'| Trận (Giờ) | Sim Tỉ Số | Thắng % | Model Spread | Market | Tổng (Sim/Mkt) | Blowout | Lưu ý (OUT / Thời tiết / Đệm) |',
'|---|---|---|---|---|---|---|---|'
];
entries.forEach(gm => {
const aSc = Number(gm.avgAway) || 0;
const hSc = Number(gm.avgHome) || 0;
const diff = +(aSc - hSc).toFixed(1); // >0 away fav, <0 home fav
const absDiff = Math.abs(diff);
const favAbbr = diff >= 0 ? gm.awayAbbr : gm.homeAbbr;
const modSpStr = absDiff < 0.1 ? 'PK' : `${favAbbr} -${absDiff.toFixed(1)}`;
const winStr = (gm.awayWinPct != null && gm.homeWinPct != null)
? `${gm.awayAbbr} ${gm.awayWinPct}% / ${gm.homeAbbr} ${gm.homeWinPct}%`
: (diff >= 0 ? `${gm.awayAbbr} nhỉnh` : `${gm.homeAbbr} nhỉnh`);
const totStr = gm.marketTotal > 0
? `${gm.avgTotal} / ${gm.marketTotal} (${(gm.avgTotal - gm.marketTotal) >= 0 ? '+' : ''}${(gm.avgTotal - gm.marketTotal).toFixed(1)})`
: `${gm.avgTotal}`;
const notes = [];
if (absDiff <= closeThresh) notes.push(`🛡️ Sát nút → Bọc ${closePad}`);
if (gm.weatherLabel) notes.push(`🌦️ ${gm.weatherLabel}`);
if (gm.outShort) notes.push(`🏥 ${gm.outShort}`);
if (!notes.length && gm.factorsShort) notes.push(clipWordSafeV1057(gm.factorsShort, 85));
const safeCell = (s) => String(s || '—').replace(/\|/g, '·').replace(/\r?\n/g, ' ').trim();
rows.push(`| ${safeCell(gm.matchup)}${gm.timeStr ? ' (' + safeCell(gm.timeStr) + ')' : ''} | **${gm.awayAbbr} ${aSc} - ${hSc} ${gm.homeAbbr}** | ${safeCell(winStr)} | ${safeCell(modSpStr)} | ${safeCell(gm.marketSpread || '—')} | ${safeCell(totStr)} | ${gm.blowoutPct ?? '—'}% | ${safeCell(notes.join(' · ') || '—')} |`);
});
if (includeBoxScore) {
rows.push('');
entries.forEach(gm => {
const hasBox = gm.topBox && ((gm.topBox.away && gm.topBox.away.length) || (gm.topBox.home && gm.topBox.home.length));
if (!hasBox) return;
rows.push(`**${gm.matchup}** (${gm.awayAbbr} ${gm.avgAway} - ${gm.avgHome} ${gm.homeAbbr}):`);
if (gm.topBox.away && gm.topBox.away.length) rows.push(`- ${gm.awayAbbr}: ${gm.topBox.away.join(' | ')}`);
if (gm.topBox.home && gm.topBox.home.length) rows.push(`- ${gm.homeAbbr}: ${gm.topBox.home.join(' | ')}`);
});
}
sections.push(rows.join('\n'));
});
if (!grandGames) return '';
const header = includeBoxScore
? `CHECK KÈO ${SIM_VERSION} · TỔNG HỢP 3 MÔN FULL (ML + SPREAD + BOX SCORE) · ${dateStr} (${grandGames} trận · ${sportCountsTxt.join(' · ')})`
: `CHECK KÈO ${SIM_VERSION} · TỔNG HỢP 3 MÔN CHO ML & SPREAD · ${dateStr} (${grandGames} trận · ${sportCountsTxt.join(' · ')})`;
const footer = includeBoxScore
? `👉 Gemini hãy đọc toàn bộ ${grandGames} trận (${sportCountsTxt.join(' · ')}) cùng bảng dự tính chỉ số cầu thủ ở trên: lọc trận lệch kèo sáng nhất để lên vé **Moneyline + Alternate Spread** (ưu tiên bọc đệm **+3.5 / +4.5** cho trận dự phóng sát nút) và chốt thêm vé **Player Props** sạch nhất, kèm hộp \`EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE\`.`
: `👉 Gemini hãy đọc toàn bộ bảng Sim ${grandGames} trận (${sportCountsTxt.join(' · ')}) ở trên: lọc các trận có xác suất thắng & chênh lệch sạch nhất để lên vé **Moneyline + Alternate Spread** (ưu tiên bọc đệm **+3.5 NFL / +4.5 NBA / +1.5 PL NHL** cho các trận sát nút thay vì đánh thẳng ML), kèm hộp \`EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE\`.`;
return [header, '', ...sections, '', footer].join('\n');
}
async function runAllSportsScanV108() {
const b = bridge();
if (b && b.isAiRunning && b.isAiRunning()) {
if (b.showToast) b.showToast('⏳ Đợi AI bên Quét Vé chạy xong 2–3 giây rồi bấm Quét 3 Môn nhé!');
return;
}
if (multiSportScanV108.running) return;
const origSp = simState.sport;
const origAp = autoPilotBySport[origSp];
syncAutoPilotTestModeForDateV101(origAp);
let includeStarted = !!(origAp && origAp.testMode);
let queue = [];
const buildQueue = (incSt) => {
const q = [];
['NBA', 'NHL', 'NFL'].forEach(sp => {
const el = getEligibleGamesForAutoPilotV94(sp, 'all', incSt);
el.selected.slice(0, 16).forEach(gObj => q.push({ sp, game: gObj, skippedStarted: el.skippedStarted }));
});
return q;
};
queue = buildQueue(includeStarted);
if (!queue.length && !includeStarted) {
includeStarted = true;
['NBA', 'NHL', 'NFL'].forEach(sp => { if (autoPilotBySport[sp]) autoPilotBySport[sp].testMode = true; });
queue = buildQueue(true);
}
if (!queue.length) {
if (b && b.showToast) b.showToast('⚠️ Chưa có lịch thi đấu nào ở cả 3 môn cho ngày đang chọn!');
renderAutoPilotTab();
return;
}
const mySeq = ++autoPilotSeq;
const gamesHw = (b && b.getGamesHomework) ? [...b.getGamesHomework()] : [];
const hub = (b && b.getHubDB) ? b.getHubDB() : {};
const slateDateVal = (document.getElementById('slateDate')?.value) || getNowCstPartsV94().dateStr;
const prevActive = simState.activeGame;
const prevKey = simState.selectedGameKey;
const prevHydratedKey = simState.hydratedGameKey;
const prevMc = simState.mcResults;
const prevRosters = {
away: (simState.rosters.away || []).map(p => ({ ...p, tags: [...(p.tags || [])] })),
home: (simState.rosters.home || []).map(p => ({ ...p, tags: [...(p.tags || [])] }))
};
const prevTuners = { ...simState.tuners };
const prevProps = (simState.props || []).map(p => ({ ...p }));
const prevHwFactors = (simState.hwFactors || []).map(f => ({ ...f }));
const prevHwNotesText = simState.hwNotesText || '';
const prevActiveAiHw = simState.activeAiHw || null;
const prevAutoSourceTag = simState.autoSourceTag || '';
const prevRealStatsCount = simState.realStatsCount || 0;
const prevLastRosterSig = simState.lastRosterSig || '';
multiSportScanV108.running = true;
multiSportScanV108.aborted = false;
multiSportScanV108.doneTotal = 0;
multiSportScanV108.grandTotal = queue.length;
multiSportScanV108.currentSport = queue[0].sp;
multiSportScanV108.progressText = `Đang khởi động quét 3 môn (${queue.length} trận · Pure-Math 1,500 Sims/trận)...`;
const sportsInQueue = [...new Set(queue.map(q => q.sp))];
sportsInQueue.forEach(sp => {
const ap = autoPilotBySport[sp];
ap.running = true;
ap.aborted = false;
ap.wasBacktest = includeStarted;
ap.slateDate = slateDateVal;
ap.scannedGames = [];
ap.pools = { core: [], mid: [], bomb: [], q1: [], sgpBombs: [], nflAltYards: [], kalshiGames: [], kalshiLegs: [], v109Games: [] };
ap.reroll = { core: 0, mid: 0, bomb: 0, q1: 0, kalshi: 0 };
ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [] };
ap.legSwaps = { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {} };
ap.tickets = { core: null, mid: null, bomb: null, q1: null, kalshi: null, m1: null, m2: null };
if (layer2BySport[sp]) {
layer2BySport[sp].games = {};
layer2BySport[sp].slateDate = slateDateVal;
}
});
if (b && b.setComputeBusy) b.setComputeBusy(true);
renderAutoPilotTab();
let wakeLock = null;
if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
navigator.wakeLock.request('screen').then(wl => { wakeLock = wl; }).catch(() => {});
}
try {
for (let idx = 0; idx < queue.length; idx++) {
if (mySeq !== autoPilotSeq || multiSportScanV108.aborted) break;
const { sp, game: gObj } = queue[idx];
const ap = autoPilotBySport[sp];
multiSportScanV108.currentSport = sp;
multiSportScanV108.progressText = `[${sp}] Đang quét ${idx + 1}/${queue.length}: ${gObj.awayAbbr} @ ${gObj.homeAbbr}...`;
renderAutoPilotTab();
await new Promise(r => setTimeout(r, 15));
if (mySeq !== autoPilotSeq || multiSportScanV108.aborted) break;
simState.sport = sp;
simState.selectedGameKey = `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`;
simState.activeGame = gObj;
let okAll3 = false;
for (let att3 = 1; att3 <= 2; att3++) {
if (mySeq !== autoPilotSeq || multiSportScanV108.aborted) break;
if (att3 === 2) await new Promise(r => setTimeout(r, 350));
try {
await hydrateGameData(gObj, [], gamesHw, {
batchMode: true,
skipAiHw: true,
nSims: 1500,
playoffPace: (sp === 'NBA') && !!ap.playoffPace
});
okAll3 = true;
break;
} catch (errG) {}
}
if (!okAll3) {
if (!Array.isArray(ap.failedGames)) ap.failedGames = [];
ap.failedGames.push({ gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`, matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`, reason: 'Timeout kéo ESPN (18s)' });
multiSportScanV108.doneTotal = idx + 1;
continue;
}
if (mySeq !== autoPilotSeq || multiSportScanV108.aborted) break;
const mc = simState.mcResults;
if (mc) {
const gDateStr = gObj.gameDate || slateDateVal;
const sbData = hub.espnScoreboardMap && hub.espnScoreboardMap[`${sp}:${gDateStr}`] && hub.espnScoreboardMap[`${sp}:${gDateStr}`].data;
const evIdFound = String(
gObj.eventId ||
(sbData && ((sbData[canonTeam(sp, gObj.homeAbbr)] && sbData[canonTeam(sp, gObj.homeAbbr)].eventId) || (sbData[canonTeam(sp, gObj.awayAbbr)] && sbData[canonTeam(sp, gObj.awayAbbr)].eventId))) ||
''
);
const compactSideBox = (sd) => {
const rows = (mc.boxForecast && mc.boxForecast[sd]) || [];
const maxR = sp === 'NFL' ? 7 : (sp === 'NBA' ? 8 : 6);
return rows.slice(0, maxR).map(r => {
const s = r.stats || {};
const gtd = r.status === 'GTD' ? '[GTD]' : '';
if (sp === 'NFL') {
const bits = [];
if ((s.passYds?.mean || 0) >= 60) bits.push(`${s.passYds.mean}pY`);
if ((s.rushYds?.mean || 0) >= 15) bits.push(`${s.rushYds.mean}ru`);
if ((s.recYds?.mean || 0) >= 15) bits.push(`${s.rec?.mean || 0}r/${s.recYds.mean}re`);
if ((s.td?.mean || 0) >= 0.22) bits.push(`${s.td.mean}TD`);
return bits.length ? `${shortInitialName(r.name)}(${r.pos})${gtd}: ${bits.join('·')}` : '';
}
if (sp === 'NBA') {
return `${shortInitialName(r.name)}(${r.pos})${gtd}: ${s.pts?.mean || 0}/${s.reb?.mean || 0}/${s.ast?.mean || 0}`;
}
return `${shortInitialName(r.name)}(${r.pos})${gtd}: ${s.sog?.mean || 0}SOG/${s.pts?.mean || 0}P`;
}).filter(Boolean);
};
const fmtOutS = (sd, ab) => {
const gOuts = getNhlOutGoalieLabelsV1085(sp, sd, simState.tuners, gObj, false);
const sOuts = (simState.rosters[sd] || []).filter(p => p && p.status === 'OUT' && !isNhlGoalieObj(p, sp)).map(p => shortInitialName(p.name));
const arr = [...gOuts, ...sOuts];
return arr.length ? `${ab}(${arr.length}): ${arr.slice(0, 4).join(', ')}${arr.length > 4 ? '…' : ''}` : '';
};
const outShort = [fmtOutS('away', gObj.awayAbbr), fmtOutS('home', gObj.homeAbbr)].filter(Boolean).join(' | ');
const factorsShort = (simState.hwFactors || []).map(f => f.text).filter(Boolean).slice(0, 5).join(' · ');
ap.scannedGames.push({
gameKey: `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`,
awayAbbr: gObj.awayAbbr,
homeAbbr: gObj.homeAbbr,
matchup: `${gObj.awayAbbr} @ ${gObj.homeAbbr}`,
timeStr: gObj.timeStr || '',
gameDate: gDateStr,
eventId: evIdFound,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal,
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
blowoutPct: mc.blowoutPct,
has13Box: !!mc.has13Box,
marketSpread: gObj.spreadDetails || '',
marketTotal: Number(gObj.totalNum) || 0,
weatherLabel: (simState.tuners && simState.tuners.weatherLabel) || '',
outShort,
factorsShort,
hwReadShort: '',
topBox: { away: compactSideBox('away'), home: compactSideBox('home') }
});
const cands = extractAutoPilotCandidatesFromMcV94(mc, gObj, sp, null);
ap.pools.core.push(...cands.core);
ap.pools.mid.push(...cands.mid);
ap.pools.bomb.push(...cands.bomb);
if (mc.sgpBomb && mc.sgpBomb.legs && mc.sgpBomb.legs.length) ap.pools.sgpBombs.push(mc.sgpBomb);
if (cands.q1 && cands.q1.length) ap.pools.q1.push(...cands.q1);
const kSlateAll = extractKalshiSlateFromMcV1084(mc, gObj, sp);
if (kSlateAll.gameCard) ap.pools.kalshiGames.push(kSlateAll.gameCard);
if (kSlateAll.legs && kSlateAll.legs.length) ap.pools.kalshiLegs.push(...kSlateAll.legs);
stripHeavyArraysFromMc(mc);
}
multiSportScanV108.doneTotal = idx + 1;
renderAutoPilotTab();
}
} finally {
if (wakeLock) { try { wakeLock.release(); } catch (e) {} }
const nowStr = (() => {
try { return new Date().toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit' }) + ' CST'; }
catch (e) { return new Date().toTimeString().slice(0, 5); }
})();
sportsInQueue.forEach(sp => {
const ap = autoPilotBySport[sp];
ap.running = false;
ap.scannedAt = Date.now();
ap.scannedAtStr = nowStr;
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(sp);
});
simState.sport = origSp;
const canRestorePrev = !!(prevActive && !prevActive._isDemo && prevMc && prevHydratedKey === prevKey && !hasSyntheticRosters(prevRosters) && !isMcForecastSynthetic(prevMc));
if (canRestorePrev) {
const sanPrevAll = sanitizeHwForGameV1093(prevHwFactors, prevHwNotesText, prevActiveAiHw, origSp, prevActive.awayAbbr, prevActive.homeAbbr);
simState.activeGame = prevActive;
simState.selectedGameKey = prevKey;
simState.hydratedGameKey = prevHydratedKey;
simState.mcResults = prevMc;
simState.rosters = prevRosters;
simState.tuners = prevTuners;
simState.props = prevProps;
simState.hwFactors = sanPrevAll.hwFactors;
simState.hwNotesText = sanPrevAll.hwNotesText;
simState.activeAiHw = sanPrevAll.activeAiHw;
simState.autoSourceTag = prevAutoSourceTag;
simState.realStatsCount = prevRealStatsCount;
simState.lastRosterSig = prevLastRosterSig;
} else if (prevActive && !prevActive._isDemo) {
simState.activeGame = prevActive;
simState.selectedGameKey = prevKey;
simState.hydratedGameKey = '';
simState.mcResults = null;
simState.rosters = { away: [], home: [] };
simState.hwFactors = [];
simState.hwNotesText = '';
simState.activeAiHw = null;
}
multiSportScanV108.running = false;
simState.loadingRoster = false;
if (b && b.setComputeBusy) b.setComputeBusy(false);
renderAll();
const sumAll = getAllSportsSummaryV108();
if (b && b.showToast) {
b.showToast(`✅ Quét xong ${sumAll.totalScanned} trận (NBA ${sumAll.bySport.NBA.scanned} · NHL ${sumAll.bySport.NHL.scanned} · NFL ${sumAll.bySport.NFL.scanned}) — Bấm Copy gửi Gemini lên vé ML & Spread!`);
}
}
}
function renderAutoPilotTab() {
const host = document.getElementById('ckSimAutoPane');
if (!host) return;
const sp = simState.sport;
const ap = autoPilotBySport[sp];
syncAutoPilotTestModeForDateV101(ap);
const elig = getEligibleGamesForAutoPilotV94(sp, 'all', !!ap.testMode);
const pctDone = ap.gamesTotal > 0 ? Math.round((ap.gamesDone / ap.gamesTotal) * 100) : 0;
const wholeSlateGames = getWholeSlateGameEntriesV1055(sp, 'auto');
const wholeSlateCnt = wholeSlateGames.length;
const l2GamesCnt = Object.keys((layer2BySport[sp] && layer2BySport[sp].games) || {}).length;
const readyCnt = Math.max(wholeSlateCnt, l2GamesCnt);
const scanCnt = elig.selected.length > 0 ? elig.selected.length : elig.startedCount;
const all3Summary = getAllSportsSummaryV108();
const hasGrades = ap.gradeResults && Object.keys(ap.gradeResults).length > 0;
    const copyWholeSlateBarHtml = wholeSlateCnt > 0 ? `
      <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:7px;">
        <button type="button" class="btn-copy-table" style="padding:9px 10px;font-size:11.3px;" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', false)">📚 Copy Toàn Bộ Dự Phóng ${wholeSlateCnt} Trận ${esc(sp)}</button>
        <button type="button" class="sim-btn" style="padding:9px 11px;font-size:12px;" title="Share iOS" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', true)">📤</button>
      </div>
      ${all3Summary.totalScanned > wholeSlateCnt ? `
        <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:7px;">
          <button type="button" class="sim-btn" style="padding:7px 9px;font-size:10.6px;border-color:#fbbf24;color:#fef08a;" onclick="window.CheckKeoSimulator.copyAllSportsForGemini(true, false)">🌐 Copy Cả 3 Môn (${all3Summary.totalScanned} Trận)</button>
          <button type="button" class="sim-btn" style="padding:7px 10px;font-size:11px;" title="Share iOS" onclick="window.CheckKeoSimulator.copyAllSportsForGemini(true, true)">📤</button>
        </div>
      ` : ''}` : '';
    host.innerHTML = `
      <div style="padding:10px;border-radius:13px;margin-bottom:10px;background:rgba(9, 44, 25, 0.88);border:1.4px solid ${ap.testMode ? 'rgba(251,191,36,0.92)' : 'rgba(254,240,138,0.62)'};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
          <strong style="font-size:11.6px;color:#fef08a;">⚡ KHO DỮ LIỆU SIM · ${esc(sp)} (${SIM_VERSION})</strong>
          ${ap.scannedAtStr ? `<span style="font-size:10px;color:#bbf7d0;">${ap.wasBacktest ? '🧪 Backtest · ' : ''}${esc(ap.scannedAtStr)}</span>` : ''}
        </div>
        ${ap.running ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
            <span style="font-size:11.2px;color:#fef9c3;font-weight:800;flex:1;min-width:160px;">⏳ ${esc(ap.progressText)}</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              ${ap.hwPhase ? `<button type="button" class="sim-btn gold" style="padding:5px 9px;font-size:10.5px;" onclick="window.CheckKeoSimulator.skipAutoPilotHwToSim()">⏭️ Bỏ 13 BOX</button>` : ''}
              <button type="button" class="sim-btn" style="padding:5px 10px;font-size:10.8px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.stopAutoPilotScan()">⏹ Dừng &amp; Chốt</button>
            </div>
          </div>
          <div class="sim-ap-prog-bg"><div class="sim-ap-prog-fill" style="width:${pctDone}%;"></div></div>
        ` : `
          <button type="button" class="btn-scan" style="margin-top:0;padding:11px 12px;font-size:12.4px;" onclick="window.CheckKeoSimulator.runAutoPilotScan()">⚡ QUÉT TOÀN NGÀY ${esc(sp)} (${scanCnt} TRẬN)</button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px;">
            <button type="button" class="sim-lotto-pill ${ap.useAiHomework !== false ? 'active' : ''}" style="padding:6.5px 6px;text-align:center;font-size:10.7px;" onclick="window.CheckKeoSimulator.toggleAutoPilotAiHomework()">🧠 13 BOX AI: ${ap.useAiHomework !== false ? 'BẬT' : 'TẮT'}</button>
            <button type="button" class="sim-lotto-pill ${ap.testMode ? 'active' : ''}" style="padding:6.5px 6px;text-align:center;font-size:10.7px;" onclick="window.CheckKeoSimulator.toggleAutoPilotTestMode()">🧪 Backtest: ${ap.testMode ? 'BẬT' : 'TẮT'}</button>
          </div>
        `}
      </div>

      ${readyCnt > 0 ? `
        <button type="button" class="sim-btn-open-inline" style="margin-bottom:9px;padding:12px 12px;font-size:12.8px;" onclick="window.CheckKeoSimulator.switchSubTab('ask')">🤖 MỞ TRỢ LÝ HỎI SIM (${readyCnt} TRẬN SẴN SÀNG) →</button>
      ` : ''}

      ${(ap.failedGames && ap.failedGames.length) ? `
        <div style="padding:7.5px 10px;border-radius:10px;margin-bottom:8px;background:rgba(220,38,38,0.24);border:1.2px solid #f87171;font-size:10.6px;color:#fecaca;">
          <div style="font-weight:800;margin-bottom:4px;">⚠️ Rớt ${ap.failedGames.length} trận (chạm để mở Soi lẻ):</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${ap.failedGames.map(fg => `<button type="button" class="sim-lotto-pill" style="border-color:#f87171;color:#fecaca;" onclick="window.CheckKeoSimulator.openGameFromAutoPilot('${esc(fg.gameKey)}')">🔁 ${esc(fg.matchup)}</button>`).join('')}
          </div>
        </div>
      ` : ''}

      ${(() => {
const allSlateToday = getEligibleGamesForAutoPilotV94(sp, 'all', true).selected || [];
const scannedKeysSet = new Set(wholeSlateGames.map(x => x.gameKey));
const unscannedList = allSlateToday.filter(g => !scannedKeysSet.has(`${sp}:${g.awayAbbr}@${g.homeAbbr}`));
return (wholeSlateCnt > 0 && unscannedList.length > 0 && !ap.running)
? `<div style="padding:6.5px 9px;border-radius:10px;margin-bottom:8px;background:rgba(217,119,6,0.20);border:1px dashed rgba(251,191,36,0.68);font-size:10.5px;color:#fef3c7;">
            ⏳ <strong>Chưa quét (${unscannedList.length}/${allSlateToday.length} trận):</strong> ${esc(unscannedList.map(g => `${g.awayAbbr} @ ${g.homeAbbr}`).join(' · '))} — bấm nút vàng <strong>⚡ QUÉT TOÀN NGÀY</strong> phía trên để nạp đủ!
          </div>`
: '';
      })()}

      ${wholeSlateCnt > 0 ? `
        <div class="sim-panel-title" style="margin-bottom:6px;">
          <span>🏟️ BẢNG DỰ PHÓNG ${wholeSlateCnt}${scanCnt > wholeSlateCnt ? '/' + scanCnt : ''} TRẬN ${esc(sp)} (BẤM ĐỂ SOI CHI TIẾT)</span>
        </div>
        <div class="sim-slate-grid-v113">
          ${wholeSlateGames.map(gm => {
const gBox = hasGrades && ap.gradeResults[gm.gameKey];
const realSc = (gBox && gBox.scoreStr) ? `<span style="color:#4ade80;font-weight:800;"> · Thật ${esc(gBox.scoreStr)}</span>` : '';
const boCol = Number(gm.blowoutPct || 0) >= 35 ? '#fca5a5' : (Number(gm.blowoutPct || 0) >= 26 ? '#fde047' : '#86efac');
            return `<div class="sim-slate-card-v113">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;">
                <strong style="color:#fef08a;font-size:11.3px;">${esc(gm.awayAbbr)} ${gm.avgAway} - ${gm.avgHome} ${esc(gm.homeAbbr)}</strong>
                <span style="font-size:9.8px;color:#fde68a;">${esc(gm.timeStr || '')}</span>
              </div>
              <div style="font-size:10px;color:#fef3c7;">
                Tot <strong>${gm.avgTotal}</strong> · BO <strong style="color:${boCol};">${gm.blowoutPct ?? '—'}%</strong>${gm.awayWinPct != null ? ` · ${esc(gm.awayAbbr)} ${gm.awayWinPct}%` : ''}${realSc}
              </div>
              <div style="display:flex;gap:5px;margin-top:2px;">
                <button type="button" class="sim-step-btn" style="flex:1;padding:3.5px 5px;font-size:9.8px;" onclick="window.CheckKeoSimulator.openGameFromAutoPilot('${esc(gm.gameKey)}')">📊 Boxscore</button>
                <button type="button" class="sim-mini-pick-btn" style="flex:1;padding:3.5px 5px;font-size:9.8px;" onclick="window.CheckKeoSimulator.askAboutGameV113('${esc(gm.gameKey)}')">🤖 Hỏi Sim</button>
              </div>
            </div>`;
          }).join('')}
        </div>
        ${renderPositionCheatSheetCardHtmlV1055(sp)}
        ${copyWholeSlateBarHtml}
      ` : `
        <div style="padding:14px 12px;border-radius:13px;background:rgba(8, 39, 22, 0.78);border:1.2px dashed rgba(254,240,138,0.48);text-align:center;font-size:11.5px;color:#fef3c7;line-height:1.5;">
          <div style="font-size:12.6px;font-weight:900;color:#fef08a;margin-bottom:5px;">⚡ Bước 1: Quét Dự Phóng Toàn Ngày ${esc(sp)}</div>
          Bấm nút vàng phía trên để chạy <strong>Pure-Math Sims + 13 BOX</strong> nạp kho dữ liệu, sau đó chuyển sang <strong>🤖 Hỏi Sim</strong> để yêu cầu lên vé theo đúng ý bạn (căn hoàn toàn theo dự phóng, cấm nhồi chân rác!).
        </div>
      `}
    `;
}
loadAutoPilotCacheV94();
function renderMcTab() {
const host = document.getElementById('ckSimMcPane');
if (!host || !simState.activeGame) return;
const mc = simState.mcResults;
const g = simState.activeGame;
const sp = simState.sport;
const curGkCheck = `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
const isStaleOrSyntheticMc = !mc || isMcForecastSynthetic(mc) || (simState.hydratedGameKey && simState.hydratedGameKey !== curGkCheck);
if (isStaleOrSyntheticMc) {
if (simState.loadingRoster) {
        host.innerHTML = `
          ${renderFullSlipAuditBox()}
          <div style="padding:18px 14px;border-radius:13px;margin-bottom:10px;background:rgba(8, 39, 22, 0.84);border:1.4px solid rgba(254,240,138,0.68);text-align:center;">
            <div style="font-size:13px;font-weight:900;color:#fef08a;margin-bottom:6px;">⏳ Đang kéo đội hình thật &amp; chạy 3,000 Sims cho ${esc(g.awayAbbr)} @ ${esc(g.homeAbbr)}...</div>
            <div style="font-size:11.2px;color:#fef3c7;">Đang đồng bộ chỉ số thật ESPN/NHL, chấn thương sát giờ &amp; Master Homework (~2–3 giây).</div>
          </div>
        `;
return;
}
      host.innerHTML = `
        ${renderFullSlipAuditBox()}
        ${autoDraftDir === 'shootout' ? `${renderLottoSgpxBasketBox()}${renderSgpxBasketBox()}` : `${renderSgpxBasketBox()}${renderLottoSgpxBasketBox()}`}
        <div style="padding:14px 12px;border-radius:13px;margin-bottom:10px;background:rgba(8, 39, 22, 0.78);border:1.2px dashed rgba(254,240,138,0.52);text-align:center;">
          <div style="font-size:12.4px;font-weight:800;color:#fef08a;margin-bottom:5px;">📊 Sẵn sàng tải đội hình thật cho ${esc(g.awayAbbr)} @ ${esc(g.homeAbbr)}</div>
          <div style="font-size:11.2px;color:#fef3c7;margin-bottom:10px;">${String(simState.autoSourceTag || '').startsWith('⚠️') ? esc(simState.autoSourceTag) : 'Bấm nút bên dưới để kéo chỉ số thật ESPN/NHL &amp; chạy 3,000 Sims cho trận này.'}</div>
          <button type="button" class="btn-scan" onclick="window.CheckKeoSimulator.runMonteCarlo(3000)">🎲 CHẠY DỰ BÁO 3,000 TRẬN TỪ HOMEWORK</button>
        </div>
      `;
return;
}
const cAway = teamColor(sp, g.awayAbbr, '#38bdf8');
const cHome = teamColor(sp, g.homeAbbr, '#fbbf24');
const spHomeTxt = mc.avgSpreadHome <= 0 ? `${g.homeAbbr} ${mc.avgSpreadHome.toFixed(1)}` : `${g.awayAbbr} -${mc.avgSpreadHome.toFixed(1)}`;
const allPlayers = [...simState.rosters.away, ...simState.rosters.home].filter(p => p.status !== 'OUT');
const metricOpts = sp === 'NBA'
? ['PTS', 'REB', 'AST', '3PM', 'BLK', 'STL', 'SB', 'PRA', 'PR', 'PA', 'RA']
: (sp === 'NHL' ? ['SOG', 'PTS', 'AST', 'GOALS'] : ['PASS_YDS', 'RUSH_YDS', 'REC_YDS', 'RUSH_REC_YDS', 'REC', 'RUSH_ATT', 'PASS_TD', 'TACKLES']);
const renderProjectedBoxTable = (sd, abbr) => {
const rows = (mc.boxForecast && mc.boxForecast[sd]) || [];
if (!rows.length) return '';
const qEnc = (s) => esc(s).replace(/'/g, '&#39;');
if (sp === 'NBA') {
const curPer = 'FULL';
const perScopeArg = curPer === 'FULL' ? '' : curPer;
const perLabel = curPer === 'FULL' ? 'Cả Trận' : (curPer === 'H1' ? 'Hiệp 1 (H1)' : `Hiệp ${curPer}`);
        return `<div class="sim-panel-title">
          <span>🏀 Dự Báo ${esc(abbr)} · ${esc(perLabel)} (TB · P20–P80)</span>
          <button type="button" class="sim-step-btn" style="padding:2.5px 7px;font-size:9.8px;" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', false)">📋 Copy Gemini</button>
        </div>
        <div class="sim-box-wrap"><table class="sim-table">
          <thead><tr><th>Cầu thủ</th><th>MIN</th><th>PTS (P20–P80)</th><th>REB</th><th>AST</th><th>3PM</th><th>BLK</th><th>STL</th><th>PRA</th></tr></thead>
          <tbody>${rows.map(r => {
const st = r.stats;
const sh = getNbaPeriodShareV91(!!r.starter, curPer, mc.blowoutPct || 18, r);
const q1WarnBadge = (curPer === 'Q1' && r.starter && isStretchBigQ1TrapV1014(r)) ? '<span class="sim-badge-mini warn">⚠️ Xoay tua Q1</span>' : '';
const pMin = curPer === 'FULL' ? st.min.mean : +(Math.min(curPer === 'H1' ? 23.0 : 11.8, (st.min.mean || 0) * sh)).toFixed(1);
const ptsS = calcPeriodStatSummaryV91(st.pts, sh, `${r.name}|PTS|${curPer}`);
const rebS = calcPeriodStatSummaryV91(st.reb, sh, `${r.name}|REB|${curPer}`);
const astS = calcPeriodStatSummaryV91(st.ast, sh, `${r.name}|AST|${curPer}`);
const tpmS = calcPeriodStatSummaryV91(st.tpm, sh, `${r.name}|3PM|${curPer}`);
const blkS = st.blk ? calcPeriodStatSummaryV91(st.blk, sh, `${r.name}|BLK|${curPer}`) : { mean: 0 };
const stlS = st.stl ? calcPeriodStatSummaryV91(st.stl, sh, `${r.name}|STL|${curPer}`) : { mean: 0 };
const praS = calcPeriodStatSummaryV91(st.pra, sh, `${r.name}|PRA|${curPer}`);
const tagsHtml = (r.tags || []).slice(0, 2).map(tg => `<span class="sim-badge-mini ${tg.includes('Limit') ? 'warn' : ''}">${esc(tg)}</span>`).join('');
            return `<tr>
              <td><strong>${esc(r.name)}</strong>${r.status === 'GTD' ? '<span class="sim-badge-mini warn">⚠️ GTD</span>' : ''}${q1WarnBadge}${tagsHtml}<span class="sim-p-sub">${esc(r.pos)}${r.starter ? ' · Starter' : ' · Bench'}${curPer !== 'FULL' ? ` · ${Math.round(sh * 100)}%` : ''}</span></td>
              <td>${pMin}</td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','PTS',${ptsS.mean},'${perScopeArg}')"><strong style="color:#fef08a;">${ptsS.mean}</strong><span class="sim-p-sub">${ptsS.p20}–${ptsS.p80}</span></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','REB',${rebS.mean},'${perScopeArg}')"><strong>${rebS.mean}</strong><span class="sim-p-sub">${rebS.p20}–${rebS.p80}</span></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','AST',${astS.mean},'${perScopeArg}')"><strong>${astS.mean}</strong><span class="sim-p-sub">${astS.p20}–${astS.p80}</span></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','3PM',${tpmS.mean},'${perScopeArg}')">${tpmS.mean}</td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','BLK',${blkS.mean},'${perScopeArg}')"><strong style="color:#7dd3fc;">${blkS.mean}</strong></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','STL',${stlS.mean},'${perScopeArg}')"><strong style="color:#86efac;">${stlS.mean}</strong></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','PRA',${praS.mean},'${perScopeArg}')"><strong style="color:#4ade80;">${praS.mean}</strong><span class="sim-p-sub">${praS.p20}–${praS.p80}</span></td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>`;
}
if (sp === 'NHL') {
        return `<div class="sim-panel-title">
          <span>🏒 Dự Báo Chỉ Số ${esc(abbr)}</span>
          <button type="button" class="sim-step-btn" style="padding:2.5px 7px;font-size:9.8px;" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', false)">📋 Copy Gemini</button>
        </div>
        <div class="sim-box-wrap"><table class="sim-table">
          <thead><tr><th>Cầu thủ</th><th>TOI</th><th>SOG (P20–P80)</th><th>G</th><th>A</th><th>PTS</th></tr></thead>
          <tbody>${rows.map(r => {
const st = r.stats;
const badge = `${r.line || ''}${r.pp1 ? '·PP1' : ''}`;
            return `<tr>
              <td><strong>${esc(r.name)}</strong>${r.status === 'GTD' ? '<span class="sim-badge-mini warn">⚠️ GTD</span>' : ''}<span class="sim-p-sub">${esc(r.pos)} ${esc(badge)}</span></td>
              <td>${st.min.mean}p</td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','SOG',${st.sog.mean})"><strong style="color:#fef08a;">${st.sog.mean}</strong><span class="sim-p-sub">${st.sog.p20}–${st.sog.p80}</span></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','GOALS',${st.goals.mean})"><strong>${st.goals.mean}</strong><span class="sim-p-sub">${st.goals.p1Plus ?? Math.round((1 - Math.exp(-(st.goals.mean || 0))) * 100)}% 1+G</span></td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','AST',${st.ast.mean})">${st.ast.mean}</td>
              <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','PTS',${st.pts.mean})"><strong style="color:#4ade80;">${st.pts.mean}</strong><span class="sim-p-sub">${st.pts.p1Plus ?? Math.round((1 - Math.exp(-(st.pts.mean || 0))) * 100)}% 1+P</span></td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>`;
}
      return `<div class="sim-panel-title">
        <span>🏈 Dự Báo Chỉ Số ${esc(abbr)}</span>
        <button type="button" class="sim-step-btn" style="padding:2.5px 7px;font-size:9.8px;" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', false)">📋 Copy Gemini</button>
      </div>
      <div class="sim-box-wrap"><table class="sim-table">
        <thead><tr><th>Cầu thủ</th><th>PASS YDS</th><th>RUSH YDS</th><th>REC / YDS</th><th>TD</th><th>TCK</th></tr></thead>
        <tbody>${rows.map(r => {
const st = r.stats;
const tagsHtml = (r.tags || []).slice(0, 1).map(tg => `<span class="sim-badge-mini">${esc(tg)}</span>`).join('');
          return `<tr>
            <td><strong>${esc(r.name)}</strong>${r.status === 'GTD' ? '<span class="sim-badge-mini warn">⚠️ GTD</span>' : ''}${tagsHtml}<span class="sim-p-sub">${esc(r.pos)}</span></td>
            <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','PASS_YDS',${st.passYds.mean})">${st.passYds.mean > 0 ? `<strong style="color:#fef08a;">${st.passYds.mean}</strong><span class="sim-p-sub">${st.passYds.p20}–${st.passYds.p80}</span>` : '—'}</td>
            <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','RUSH_YDS',${st.rushYds.mean})">${st.rushYds.mean > 2 ? `<strong>${st.rushYds.mean}</strong><span class="sim-p-sub">${st.rushYds.p20}–${st.rushYds.p80}</span>` : '—'}</td>
            <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','REC_YDS',${st.recYds.mean})">${st.recYds.mean > 2 ? `<strong style="color:#4ade80;">${st.rec.mean} / ${st.recYds.mean}</strong><span class="sim-p-sub">${st.recYds.p20}–${st.recYds.p80}</span>` : '—'}</td>
            <td>${st.td.mean > 0.05 ? st.td.mean : '—'}</td>
            <td class="sim-stat-tap" onclick="window.CheckKeoSimulator.quickPickFromBox('${qEnc(r.name)}','${sd}','TACKLES',${st.tackles.mean})">${st.tackles.mean > 1 ? st.tackles.mean : '—'}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
};
    host.innerHTML = `
      ${renderFullSlipAuditBox()}
      <!-- 1. PREDICTED SCOREBOARD FROM 3,000 SIMS -->
      <div class="sim-scoreboard">
        <div class="sim-sb-team">
          <div class="sim-sb-badge" style="background:${cAway};">${esc(g.awayAbbr)}</div>
          <div>
            <div class="sim-sb-score">${mc.avgAway}</div>
            <div class="sim-sb-rec">Thắng ${mc.awayWinPct}%</div>
          </div>
        </div>
        <div class="sim-sb-center">
          <div class="sim-sb-clock">🔒 DỰ BÁO CHUẨN 3,000 SIMS</div>
          <div class="sim-sb-sub">${esc(spHomeTxt)} · Tổng ${mc.avgTotal}</div>
          <div class="sim-sb-sub" style="color:#fca5a5;">${sp === 'NHL' ? 'Blowout 3+ bàn (P1–P3)' : 'Blowout Q4'}: ${mc.blowoutPct}%</div>
        </div>
        <div class="sim-sb-team home">
          <div>
            <div class="sim-sb-score">${mc.avgHome}</div>
            <div class="sim-sb-rec">Thắng ${mc.homeWinPct}%</div>
          </div>
          <div class="sim-sb-badge" style="background:${cHome};">${esc(g.homeAbbr)}</div>
        </div>
      </div>

      ${simState.hwFactors.length ? `<div class="sim-hw-chips">${simState.hwFactors.map(f => `<span class="sim-hw-chip ${f.cls}">${esc(f.text)}</span>`).join('')}</div>` : ''}
      ${(mc.closeGameAdvisory && mc.closeGameAdvisory.active) ? `<div style="padding:7.5px 10px;border-radius:10px;margin-bottom:9px;background:rgba(251,191,36,0.20);border:1.2px solid #fde047;font-size:11px;color:#fef9c3;line-height:1.4;">${esc(mc.closeGameAdvisory.text)}</div>` : ''}
      ${(mc.gtdPlayers && mc.gtdPlayers.length) ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;border-radius:10px;margin-bottom:9px;background:rgba(245,158,11,0.22);border:1px solid #fde047;font-size:11px;color:#fef9c3;">
        <span>⚠️ <strong>${mc.gtdPlayers.length} ca GTD đã bị loại khỏi Kèo Sáng:</strong> ${esc(mc.gtdPlayers.map(x => `${x.name} (${x.teamAbbr})`).join(', '))} — trước tip-off bấm chuyển <strong>GTD → OUT</strong> nếu nghỉ!</span>
        <button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.switchSubTab('hw')">⚙️ Chỉnh GTD → OUT</button>
      </div>` : ''}

      <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:6px;">
        <button type="button" class="btn-copy-table" style="padding:9.5px 10px;font-size:11.8px;" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', false)">📋 COPY TỈ SỐ + FULL BOX SCORE TRẬN NÀY GỬI GEMINI</button>
        <button type="button" class="sim-btn" style="padding:9.5px 11px;font-size:12px;" title="Share iOS" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', true)">📤</button>
      </div>
      ${(() => {
const allSimCnt = getWholeSlateGameEntriesV1055(sp, 'auto').length;
        return allSimCnt >= 2 ? `
          <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:9px;">
            <button type="button" class="sim-btn" style="padding:8.5px 10px;font-size:11.2px;border-color:#fde047;color:#fef08a;background:rgba(120,53,15,0.42);" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', false)">📚 COPY TOÀN BỘ DỰ PHÓNG ${allSimCnt} TRẬN ${esc(sp)} ĐÃ SIM GỬI GEMINI</button>
            <button type="button" class="sim-btn" style="padding:8.5px 11px;font-size:11.5px;" title="Share iOS" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', true)">📤</button>
          </div>` : '<div style="margin-bottom:3px;"></div>';
      })()}
      ${simState.activeAiHw ? `
        <details class="sim-fold-v94" ${simFoldOpen.hw13Box ? 'open' : ''} ontoggle="window.CheckKeoSimulator.setFoldOpen('hw13Box', this.open)">
          <summary><span>📘 Master Homework 13 BOX &amp; Ý Đồ Coach/QB Đã Bơm Vào Sim</span><span>▾</span></summary>
          <div class="sim-fold-body-v94" style="font-size:10.9px;color:#fffbeb;line-height:1.45;">
            ${simState.activeAiHw.boxEnvAndInjuries ? `<div style="margin-bottom:4px;"><strong style="color:#fde047;">🏥 BOX 1–4:</strong> ${esc(simState.activeAiHw.boxEnvAndInjuries)}</div>` : ''}
            ${simState.activeAiHw.boxSchemeMatchup ? `<div style="margin-bottom:4px;"><strong style="color:#fde047;">♟️ BOX 5–8:</strong> ${esc(simState.activeAiHw.boxSchemeMatchup)}</div>` : ''}
            ${simState.activeAiHw.boxCoachAndRotation ? `<div style="margin-bottom:4px;"><strong style="color:#fde047;">🎙️ BOX 9–11 (Coach):</strong> ${esc(simState.activeAiHw.boxCoachAndRotation)}</div>` : ''}
            ${simState.activeAiHw.boxGameScript ? `<div style="margin-bottom:4px;"><strong style="color:#fde047;">🎬 BOX 12–13:</strong> ${esc(simState.activeAiHw.boxGameScript)}</div>` : ''}
            ${(simState.sport === 'NFL' && simState.activeAiHw.qbPlan) ? `<div style="margin-top:4px;color:#7dd3fc;"><strong>🎯 QB Plan:</strong> ${esc(simState.activeAiHw.qbPlan.awayStyle)}/${esc(simState.activeAiHw.qbPlan.homeStyle)}${simState.activeAiHw.qbPlan.favTargets?.length ? ` · ⭐ Fav: ${esc(simState.activeAiHw.qbPlan.favTargets.map(x => x.player).join(', '))}` : ''}${simState.activeAiHw.qbPlan.redZoneVultures?.length ? ` · 🦅 RZ: ${esc(simState.activeAiHw.qbPlan.redZoneVultures.join(', '))}` : ''}${simState.activeAiHw.qbPlan.rolePromotions?.length ? ` · 🚀 Đôn vai: ${esc(simState.activeAiHw.qbPlan.rolePromotions.map(x => x.player + ' (' + (x.role || '1') + ')').join(', '))}` : ''}</div>` : ''}
            ${(simState.sport === 'NBA' && simState.activeAiHw.coachPlan) ? `<div style="margin-top:4px;color:#fef08a;"><strong>🧠 Coach Brain:</strong> Xoay tua ${simState.activeAiHw.coachPlan.awayRotationDepth}/${simState.activeAiHw.coachPlan.homeRotationDepth}${simState.activeAiHw.coachPlan.minuteShifts?.length ? ` · Phút: ${esc(simState.activeAiHw.coachPlan.minuteShifts.map(m => m.player + (m.cap ? ' ≤' + m.cap + 'p' : (m.delta ? (m.delta > 0 ? ' +' : ' ') + m.delta + 'p' : ''))).join(', '))}` : ''}</div>` : ''}
            ${(simState.sport === 'NHL' && simState.activeAiHw.coachPlan && simState.activeAiHw.coachPlan.usageShifts?.length) ? `<div style="margin-top:4px;color:#fef08a;"><strong>🏒 Line Shifts:</strong> ${esc(simState.activeAiHw.coachPlan.usageShifts.map(u => u.player + ' (' + u.mult + 'x)').join(', '))}</div>` : ''}
          </div>
        </details>
      ` : ''}

      <!-- 1A. v11.3 PRO: DIRECT ASK SIM CTA FOR THIS MATCHUP (OLD AUTO-TICKETS REMOVED) -->
      <button type="button" class="sim-btn-open-inline" style="margin-bottom:9px;padding:10px 12px;font-size:12px;" onclick="window.CheckKeoSimulator.askAboutGameV113('${esc(simState.selectedGameKey || `${sp}:${g.awayAbbr}@${g.homeAbbr}`)}')">🤖 HỎI SIM LÊN VÉ CHO TRẬN ${esc(g.awayAbbr)} @ ${esc(g.homeAbbr)} →</button>

      <!-- 2. FULL PROJECTED BOXSCORE FOR EVERY PLAYER ON BOTH TEAMS -->
      ${renderProjectedBoxTable('away', g.awayAbbr)}
      ${renderProjectedBoxTable('home', g.homeAbbr)}

      <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:4px;margin-bottom:6px;">
        <button type="button" class="btn-copy-table" style="padding:10px 11px;font-size:11.8px;" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', false)">📋 COPY FULL BOX SCORE ${esc(g.awayAbbr)} @ ${esc(g.homeAbbr)} GỬI GEMINI</button>
        <button type="button" class="sim-btn" style="padding:10px 11px;font-size:12px;" title="Share iOS" onclick="window.CheckKeoSimulator.copySimReportForGemini('mc', true)">📤</button>
      </div>
      ${(() => {
const allSimCntB = getWholeSlateGameEntriesV1055(sp, 'auto').length;
        return allSimCntB >= 2 ? `
          <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-bottom:4px;">
            <button type="button" class="sim-btn" style="padding:9px 10px;font-size:11.3px;border-color:#fde047;color:#fef08a;background:rgba(120,53,15,0.42);" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', false)">📚 COPY TOÀN BỘ DỰ PHÓNG ${allSimCntB} TRẬN ${esc(sp)} ĐÃ SIM GỬI GEMINI</button>
            <button type="button" class="sim-btn" style="padding:9px 11px;font-size:11.5px;" title="Share iOS" onclick="window.CheckKeoSimulator.copyWholeSlatePackForGemini('auto', true)">📤</button>
          </div>` : '';
      })()}
    `;
}
function renderLottoTab() {
const host = document.getElementById('ckSimLottoPane');
if (!host || !simState.activeGame) return;
const mc = simState.mcResults;
const g = simState.activeGame;
const sp = simState.sport;
if (!mc) {
host.innerHTML = `<button type="button" class="btn-scan" onclick="window.CheckKeoSimulator.runMonteCarlo(3000)">💣 CHẠY 3,000 SIMS ĐỂ TỰ LÊN VÉ SGP BOM TẤN</button>`;
return;
}
const sgpHtml = renderSgpBombCardHtmlV104(mc.sgpBomb, sp);
if (sp === 'NBA') {
      host.innerHTML = `
        ${sgpHtml}
        <div style="padding:9px 10px;border-radius:11px;background:rgba(9, 44, 25, 0.78);border:1px solid rgba(254,240,138,0.42);font-size:11px;color:#fef3c7;line-height:1.45;">
          💡 <strong>Cơ chế SGP Bom Tấn v10.4:</strong> Chạy 3,000 Sims độc lập (không thêm luật làm nhiễu lõi Sim), tự tìm <strong>4 cầu thủ khác nhau (2 Khách + 2 Nhà)</strong> khớp đúng 4 trục <strong>PTS · 3PM · AST · REB</strong> trong vùng trần <strong>15%–36% (P80–P90)</strong> — mở khóa cả nhóm Role Player đánh ≥18 phút &amp; ưu tiên cặp tương quan thuận (Guard AST + đồng đội PTS/3PM). Đổi trận ở hộp chọn trên cùng để xem SGP từng trận, hoặc vào <strong>⚡ Tự Lái</strong> để Sim tự chọn trận nổ nhất cả ngày!
        </div>
      `;
return;
}
const activePool = Array.isArray(mc.lottoPicks) ? mc.lottoPicks : [];
const basket = lottoBasketBySport[sp] || [];
const gameCounts = {};
basket.forEach(item => {
const gk = item.gameKey || item.matchup || '';
if (gk) gameCounts[gk] = (gameCounts[gk] || 0) + 1;
});
let combProb = 1.0;
basket.forEach(item => { combProb *= clamp((Number(item.hitPct) || 20) / 100, 0.005, 0.95); });
const combPctStr = basket.length ? (combProb * 100 >= 1 ? (combProb * 100).toFixed(2) : (combProb * 100).toFixed(3)) : '0';
const combFairOdd = basket.length ? probToFairOddStr(combProb) : '—';
const oneInN = basket.length && combProb > 0 ? Math.round(1 / combProb) : 0;
    host.innerHTML = `
      ${sgpHtml}

      <div style="padding:10px;border-radius:13px;background:rgba(8, 39, 22, 0.88);border:1.3px solid rgba(254,240,138,0.58);margin-bottom:10px;">
        <div class="sim-panel-title" style="margin-bottom:6px;">
          <span>${sp === 'NHL' ? '🚨 SÁT THỦ GOAL SCORER TRẬN NÀY' : '🏈 CHỦ CÔNG TOUCHDOWN TRẬN NÀY'} (${activePool.length})</span>
        </div>
        ${activePool.length ? `
          <div class="sim-auto-grid" style="margin-bottom:0;">
            ${activePool.map((lk, idx) => {
const inBasket = basket.some(x => normStr(x.player) === normStr(lk.player) && x.metric === lk.metric && x.line === lk.line);
              return `<div class="sim-lotto-card tier-hot">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;">
                  <strong style="font-size:11.6px;color:#fff;">${esc(lk.player)} <span style="color:#fde68a;font-size:10px;">(${esc(lk.teamAbbr)}·${esc(lk.pos)})</span></strong>
                  <button type="button" class="sim-mini-pick-btn" style="${inBasket ? 'background:rgba(74,222,128,0.3);color:#bbf7d0;border-color:#4ade80;' : ''}" onclick="window.CheckKeoSimulator.toggleLottoBasketPick(${idx}, 'star')">${inBasket ? '✓ Trong Giỏ' : '+ Giỏ'}</button>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-size:11.4px;font-weight:900;color:#fef08a;">Over ${lk.line} ${esc(SHORT_METRIC[lk.metric] || lk.metric)}</span>
                  <span style="font-size:10.5px;font-weight:900;color:#4ade80;">Sim ${lk.hitPct}% (${esc(lk.fairOdd)})</span>
                </div>
                ${lk.noteTag ? `<div style="font-size:10.2px;color:#fef3c7;">${esc(lk.noteTag)}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
        ` : `<div style="font-size:11.2px;color:#fde68a;">Chưa có ứng viên ${sp === 'NHL' ? 'Goal' : 'TD'} nổi bật ở trận này.</div>`}
      </div>

      ${basket.length ? `
        <div style="padding:10px;border-radius:13px;background:rgba(8, 39, 22, 0.88);border:1.4px solid rgba(254,240,138,0.68);">
          <div class="sim-panel-title">
            <span>🧺 GIỎ ${sp === 'NHL' ? 'GOAL' : 'TD'} ĐA TRẬN ${esc(sp)} (${basket.length} chân)</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.copyLottoGambly()">⚡ Copy Gambly .5</button>
              <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.copyLottoReportGemini()">📋</button>
              <button type="button" class="sim-step-btn" onclick="window.CheckKeoSimulator.clearLottoBasket()">🧹</button>
            </div>
          </div>
          <div style="padding:6px 8px;border-radius:9px;margin-bottom:7px;background:rgba(251,191,36,0.16);border:1px solid #fde047;font-size:10.8px;color:#fffbeb;">
            🎯 Xác suất gộp: <strong style="color:#4ade80;">${combPctStr}%</strong> (1 ăn ${oneInN.toLocaleString()} · Fair <strong>${esc(combFairOdd)}</strong>)
          </div>
          <div class="sim-prop-list">
            ${basket.map((it, idx) => `
              <div class="sim-prop-card" style="border-left:3.5px solid #fbbf24;">
                <div class="sim-prop-top">
                  <span>${esc(it.player)} <span style="color:#fde68a;font-size:10px;">(${esc(it.matchup)})</span> · <strong style="color:#fef08a;">Over ${it.line} ${esc(SHORT_METRIC[it.metric] || it.metric)}</strong></span>
                  <span style="display:flex;align-items:center;gap:5px;">
                    <span style="font-size:10.4px;color:#4ade80;font-weight:800;">${it.hitPct}% (${esc(it.fairOdd)})</span>
                    <button type="button" class="del-btn" style="padding:2px 6px;font-size:10px;" onclick="window.CheckKeoSimulator.removeLottoBasketItem(${idx})">✕</button>
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
}
function renderHwTab() {
const host = document.getElementById('ckSimHwPane');
if (!host || !simState.activeGame) return;
const g = simState.activeGame;
const t = simState.tuners;
const renderTeamRoster = (sd, abbr) => {
const list = simState.rosters[sd] || [];
      return `<div>
        <div class="sim-panel-title"><span>${esc(abbr)} (${list.filter(x => x.status !== 'OUT').length} Active)</span><span style="font-size:9.6px;color:#fde68a;">Chạm để đổi OUT/GTD</span></div>
        ${list.map((p, idx) => {
const statSnap = simState.sport === 'NBA'
? `${p.min}p · ${p.pts}/${p.reb}/${p.ast}`
: (simState.sport === 'NHL' ? `${p.min}p · ${p.sog} SOG · ${p.pts} PTS` : (p.pos === 'QB' ? `${p.passYds}pY` : `${p.rushYds}ru/${p.recYds}re`));
          return `<div class="sim-roster-row">
            <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              <strong>${esc(p.name)}</strong> <span style="color:#fde68a;font-size:10.2px;">(${esc(p.pos)} · ${statSnap})</span>
            </div>
            <button type="button" class="sim-status-pill sim-st-${p.status}" onclick="window.CheckKeoSimulator.cycleStatus('${sd}', ${idx})">${p.status}</button>
          </div>`;
        }).join('')}
      </div>`;
};
    host.innerHTML = `
      ${simState.hwNotesText ? `<div style="padding:9px 10px;border-radius:11px;background:rgba(11, 50, 28, 0.75);border:1px solid rgba(253,224,71,0.45);font-size:11.5px;color:#fffbeb;margin-bottom:10px;line-height:1.45;">${esc(simState.hwNotesText)}</div>` : ''}
      ${(Math.abs(t.rvDeltaAway || 0) >= 0.05 || Math.abs(t.rvDeltaHome || 0) >= 0.05) ? `<div style="padding:7px 10px;border-radius:10px;margin-bottom:9px;background:rgba(245,158,11,0.22);border:1px solid #fde047;font-size:11.2px;color:#fef9c3;">📉 <strong>RV Chỉnh Tay đã cập nhật mục tiêu điểm đội:</strong> ${esc(g.awayAbbr)} ${t.awayTargetPts.toFixed(1)} (${(t.rvDeltaAway || 0) >= 0 ? '+' : ''}${(t.rvDeltaAway || 0).toFixed(1)}) · ${esc(g.homeAbbr)} ${t.homeTargetPts.toFixed(1)} (${(t.rvDeltaHome || 0) >= 0 ? '+' : ''}${(t.rvDeltaHome || 0).toFixed(1)})</div>` : ''}
      <div class="sim-panel-title"><span>🎛️ Tham Số Kịch Bản (Tự nạp từ Homework · Kéo để tái dự báo)</span></div>
      <div style="padding:10px;border-radius:12px;background:rgba(9, 44, 25, 0.74);border:1px solid rgba(253,224,71,0.36);margin-bottom:10px;">
        <div class="sim-slider-row"><span>⚡ Nhịp độ (Pace)</span><input type="range" min="0.86" max="1.15" step="0.01" value="${t.pace}" oninput="window.CheckKeoSimulator.setTuner('pace', this.value, this.nextElementSibling)" /><strong>${Math.round(t.pace * 100)}%</strong></div>
        <div class="sim-slider-row"><span>🛡️ Thủ ${esc(g.awayAbbr)}</span><input type="range" min="0.76" max="1.22" step="0.01" value="${t.awayDef}" oninput="window.CheckKeoSimulator.setTuner('awayDef', this.value, this.nextElementSibling)" /><strong>${Math.round(t.awayDef * 100)}%</strong></div>
        <div class="sim-slider-row"><span>🛡️ Thủ ${esc(g.homeAbbr)}</span><input type="range" min="0.76" max="1.22" step="0.01" value="${t.homeDef}" oninput="window.CheckKeoSimulator.setTuner('homeDef', this.value, this.nextElementSibling)" /><strong>${Math.round(t.homeDef * 100)}%</strong></div>
        ${simState.sport === 'NBA' ? `<div class="sim-slider-row"><span>🎯 Blitz Ngôi Sao</span><input type="range" min="0" max="1" step="0.1" value="${t.blitzStar}" oninput="window.CheckKeoSimulator.setTuner('blitzStar', this.value, this.nextElementSibling)" /><strong>${Math.round(t.blitzStar * 100)}%</strong></div>` : ''}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px;font-size:11.5px;color:#fef3c7;">
          <label style="cursor:pointer;"><input type="checkbox" ${t.blowoutQ4 ? 'checked' : ''} onchange="window.CheckKeoSimulator.setTuner('blowoutQ4', this.checked)" /> ${simState.sport === 'NHL' ? 'Vỡ trận sớm P1–P2 & Empty-Net P3 (NHL)' : 'Rút trụ cột Q4 khi Blowout'}</label>
          <label style="cursor:pointer;"><input type="checkbox" ${t.tightRef ? 'checked' : ''} onchange="window.CheckKeoSimulator.setTuner('tightRef', this.checked)" /> Trọng tài thổi chặt (Foul Trouble)</label>
        </div>
        ${t.weatherLabel ? `<div style="margin-top:6px;font-size:11.2px;color:#fde047;">🌦️ Thời tiết tự nạp: ${esc(t.weatherLabel)}</div>` : ''}
      </div>
      <div class="sim-roster-grid">
        ${renderTeamRoster('away', g.awayAbbr)}
        ${renderTeamRoster('home', g.homeAbbr)}
      </div>
      <div style="margin-top:10px;text-align:center;">
        <button type="button" class="sim-btn" style="font-size:10.8px;" onclick="window.CheckKeoSimulator.switchSubTab('live')">🏟️ Mở Mô Phỏng Sân 60FPS (Tùy chọn)</button>
      </div>
    `;
}
const SIM_LAYER2_KEY = 'checkkeo_layer2_v11312';
const SIM_LAYER2_FALLBACK_KEYS = ['checkkeo_layer2_v11311', 'checkkeo_layer2_v11310'];
const SIM_LAYER2_TTL_MS = 12 * 60 * 60 * 1000;
function makeEmptyLayer2State(sp) {
return {
sport: sp,
slateDate: '',
updatedAt: 0,
games: {},
ui: {
view: 'list',
market: sp === 'NBA' ? 'PTS' : (sp === 'NHL' ? 'SOG' : 'REC_YDS'),
gameFilter: 'all',
posFilter: 'all',
sideFilter: 'all',
defFilter: 'all',
minMin: sp === 'NBA' ? 20 : (sp === 'NHL' ? 14 : 0),
hideGtdOut: true,
search: '',
sortBy: 'mean',
bookName: 'Fanatics',
pasteText: '',
evGraded: [],
customBasket: [],
parlayLegs: 5,
maxPerGame: 1,
targetOddTier: '1k_10k',
blockTrash: true,
rerollIdx: 0,
builtTicket: null
}
};
}
const layer2BySport = {
NBA: makeEmptyLayer2State('NBA'),
NHL: makeEmptyLayer2State('NHL'),
NFL: makeEmptyLayer2State('NFL')
};
function saveLayer2CacheV105(sp) {
try {
const l2 = layer2BySport[sp];
if (!l2) return;
const saved = JSON.parse(localStorage.getItem(SIM_LAYER2_KEY) || '{}');
const gEntries = Object.entries(l2.games || {})
.sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
.slice(0, 16);
const compactGames = {};
gEntries.forEach(([k, v]) => { compactGames[k] = v; });
saved[sp] = {
sport: sp,
slateDate: l2.slateDate || '',
updatedAt: l2.updatedAt || Date.now(),
games: compactGames
};
localStorage.setItem(SIM_LAYER2_KEY, JSON.stringify(saved));
} catch (e) {}
}
function loadLayer2CacheV105() {
try {
let rawSaved = localStorage.getItem(SIM_LAYER2_KEY);
if (!rawSaved) {
for (const fk of SIM_LAYER2_FALLBACK_KEYS) {
const fb = localStorage.getItem(fk);
if (fb) { rawSaved = fb; break; }
}
}
const saved = JSON.parse(rawSaved || '{}');
if (!saved || typeof saved !== 'object') return;
['NBA', 'NHL', 'NFL'].forEach(sp => {
const s = saved[sp];
if (!s || !s.updatedAt || (Date.now() - s.updatedAt) > SIM_LAYER2_TTL_MS) return;
const l2 = layer2BySport[sp];
l2.slateDate = s.slateDate || '';
l2.updatedAt = s.updatedAt;
l2.games = (s.games && typeof s.games === 'object') ? s.games : {};
});
} catch (e) {}
}
loadLayer2CacheV105();
function captureLayer2FromMcV105(sp, gObj, mc, rosters, tuners) {
if (!sp || !gObj || !mc || !mc.boxForecast) return;
if (isMcForecastSynthetic(mc)) return;
const l2 = layer2BySport[sp];
if (!l2) return;
const gk = `${sp}:${gObj.awayAbbr}@${gObj.homeAbbr}`;
const matchup = `${gObj.awayAbbr} @ ${gObj.homeAbbr}`;
const t = tuners || {};
const awayDef = Number(t.awayDef) || 1.0;
const homeDef = Number(t.homeDef) || 1.0;
const pace = Number(t.pace) || 1.0;
const keepKeys = sp === 'NBA'
? ['min', 'pts', 'reb', 'ast', 'tpm', 'blk', 'stl', 'pra', 'pr', 'pa', 'ra']
: (sp === 'NHL'
? ['min', 'sog', 'goals', 'ast', 'pts']
: ['passYds', 'passTd', 'passComp', 'passAtt', 'rushAtt', 'rushYds', 'rec', 'recYds', 'rushRecYds', 'td', 'tackles']);
const players = [];
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? gObj.awayAbbr : gObj.homeAbbr;
const oppAbbr = sd === 'away' ? gObj.homeAbbr : gObj.awayAbbr;
const oppDef = sd === 'away' ? homeDef : awayDef;
const bfRows = (mc.boxForecast && mc.boxForecast[sd]) || [];
const rosRows = (rosters && rosters[sd]) || [];
const seenP = new Set();
bfRows.forEach(r => {
if (!r || !r.name) return;
const ck = canonName(r.name) || normStr(r.name);
if (!ck || seenP.has(ck)) return;
seenP.add(ck);
const stCompact = {};
keepKeys.forEach(k => {
const st = r.stats && r.stats[k];
if (!st) return;
stCompact[k] = {
mean: +(Number(st.mean) || 0).toFixed(1),
p20: +(Number(st.p20) || 0).toFixed(1),
p50: +(Number(st.p50) || 0).toFixed(1),
p80: +(Number(st.p80) || 0).toFixed(1),
p90: +(Number(st.p90) || 0).toFixed(1),
p1Plus: Number(st.p1Plus) || 0,
q21: Array.isArray(st.q21) ? st.q21.slice(0, 21) : []
};
});
const projMin = stCompact.min ? stCompact.min.mean : (Number(r.baseMin) || 0);
players.push({
gameKey: gk,
matchup,
side: sd,
teamAbbr,
oppAbbr,
oppDef: +oppDef.toFixed(2),
pace: +pace.toFixed(2),
blowoutPct: Number(mc.blowoutPct) || 18,
name: r.name,
canon: ck,
pos: String(r.pos || '').toUpperCase(),
posBucket: r.posBucket || '',
starter: !!r.starter,
status: r.status || 'ACTIVE',
isFoulRisk: !!r.isFoulRisk,
isReturningStar: !!r.isReturningStar,
missedLastGame: !!r.missedLastGame,
has13Box: !!mc.has13Box,
hasRealStats: !!r.hasRealStats,
tags: Array.isArray(r.tags) ? r.tags.slice(0, 2) : [],
projMin: +projMin.toFixed(1),
baseMin: Number(r.baseMin || projMin || 0),
basePts: Number(r.basePts ?? stCompact.pts?.mean ?? 0),
baseReb: Number(r.baseReb ?? stCompact.reb?.mean ?? 0),
baseAst: Number(r.baseAst ?? stCompact.ast?.mean ?? 0),
baseFga: Number(r.baseFga) || 0,
minFloorL5: Number(r.minFloorL5 ?? r.baseMin ?? projMin ?? 0),
minStdL5: Number(r.minStdL5 ?? 2.5),
threePct: Number(r.threePct) || 0,
baseFta: Number(r.baseFta) || 0,
baseTpa: Number(r.baseTpa ?? r.tpa ?? 0),
isPrimaryHandler: !!r.isPrimaryHandler,
isScoreFirstCombo: !!r.isScoreFirstCombo,
oppGoalieSv: sp === 'NHL' ? Number((sd === 'away' ? (t.homeGoalie && t.homeGoalie.svPct) : (t.awayGoalie && t.awayGoalie.svPct)) || 0.903) : 0,
isTeamB2B: !!(sd === 'away' ? gObj.awayB2B : gObj.homeB2B),
isRoadB2B: !!(sd === 'away' && gObj.awayB2B),
l5Pts: Number(r.l5Pts) || 0,
seasonPts: Number(r.seasonPts) || 0,
l5Pra: Number(r.l5Pra) || 0,
line: r.line || '',
pp1: !!r.pp1,
pfRate: Number(r.pfRate) || 0,
baseTd: Number(r.stats?.td?.mean ?? r.baseTd ?? 0),
isPriceLag: !!r.isPriceLag,
isT30m: !!r.isT30m,
stats: stCompact
});
});
rosRows.filter(p => p && p.status === 'OUT').forEach(p => {
const ck = canonName(p.name) || normStr(p.name);
if (!ck || seenP.has(ck)) return;
seenP.add(ck);
players.push({
gameKey: gk,
matchup,
side: sd,
teamAbbr,
oppAbbr,
oppDef: +oppDef.toFixed(2),
pace: +pace.toFixed(2),
blowoutPct: Number(mc.blowoutPct) || 18,
name: p.name,
canon: ck,
pos: String(p.pos || '').toUpperCase(),
posBucket: p.posBucket || '',
starter: !!p.starter,
status: 'OUT',
hasRealStats: !!p.hasRealStats,
tags: ['OUT'],
projMin: 0,
l5Pts: 0,
seasonPts: 0,
l5Pra: 0,
stats: {}
});
});
});
l2.slateDate = gObj.gameDate || (document.getElementById('slateDate')?.value) || getNowCstPartsV94().dateStr;
l2.updatedAt = Date.now();
const tmInfoL2 = classifyGameTimeV94(gObj, sp);
l2.games[gk] = {
gameKey: gk,
matchup,
awayAbbr: gObj.awayAbbr,
homeAbbr: gObj.homeAbbr,
awayName: gObj.awayName || gObj.awayAbbr,
homeName: gObj.homeName || gObj.homeAbbr,
timeStr: gObj.timeStr || '',
gameDate: gObj.gameDate || l2.slateDate || '',
startMin: tmInfoL2.startMin,
windowTag: tmInfoL2.windowTag,
isStarted: !!tmInfoL2.isStarted,
avgAway: mc.avgAway,
avgHome: mc.avgHome,
avgTotal: mc.avgTotal,
awayWinPct: mc.awayWinPct,
homeWinPct: mc.homeWinPct,
blowoutPct: mc.blowoutPct,
has13Box: !!mc.has13Box,
weatherLabel: String(t.weatherLabel || ''),
pace: +pace.toFixed(2),
awayDef: +awayDef.toFixed(2),
homeDef: +homeDef.toFixed(2),
updatedAt: Date.now(),
players
};
saveLayer2CacheV105(sp);
}
function evalHitPctFromStatV105(stObj, dir, lineVal, metric) {
if (!stObj) return null;
const ln = Number(lineVal);
if (!Number.isFinite(ln)) return null;
if (ln >= 0.45 && ln <= 0.55 && stObj.p1Plus !== undefined && stObj.p1Plus !== null && ['ANYTIME_TD', 'GOALS', 'ANYTIME_GOAL'].includes(metric)) {
const pOver = clamp(Number(stObj.p1Plus), 1.0, 98.5);
return +(dir === 'UNDER' ? (100 - pOver) : pOver).toFixed(1);
}
const q = Array.isArray(stObj.q21) ? stObj.q21 : [];
if (q.length === 21) {
if (ln < q[0]) return dir === 'UNDER' ? 1.5 : 98.5;
if (ln >= q[20]) {
const tailExtra = stObj.mean > 0 ? Math.max(0.5, (stObj.p90 - stObj.p50) * 0.45) : 1.0;
const pOver = clamp(2.5 * Math.exp(-(ln - q[20]) / Math.max(0.5, tailExtra)), 0.8, 4.5);
return +(dir === 'UNDER' ? (100 - pOver) : pOver).toFixed(1);
}
let loIdx = 0;
let hiIdx = 20;
for (let i = 0; i <= 20; i++) {
if (q[i] <= ln) loIdx = i;
if (q[i] > ln) { hiIdx = i; break; }
}
let cdf;
if (hiIdx <= loIdx) {
cdf = loIdx / 20;
} else {
const vLo = q[loIdx];
const vHi = q[hiIdx];
const frac = (vHi > vLo) ? clamp((ln - vLo) / (vHi - vLo), 0, 1) : 0.5;
cdf = (loIdx + frac * (hiIdx - loIdx)) / 20;
}
const pOver = clamp((1 - cdf) * 100, 1.0, 98.5);
return +(dir === 'UNDER' ? (100 - pOver) : pOver).toFixed(1);
}
const meanVal = Number(stObj.mean) || 0;
const sdEst = Math.max(0.8, ((Number(stObj.p80) - Number(stObj.p20)) / 1.68) || Math.sqrt(Math.max(1, meanVal)));
const z = (ln - meanVal) / sdEst;
const cdf = 0.5 * (1 + Math.tanh(0.79788456 * (z + 0.044715 * z * z * z)));
const pOver = clamp((1 - cdf) * 100, 1.0, 98.5);
return +(dir === 'UNDER' ? (100 - pOver) : pOver).toFixed(1);
}
function americanToDecV105(odd) {
const o = Number(odd);
if (!Number.isFinite(o) || o === 0) return 1.9091;
if (o > 0) return +(1 + o / 100).toFixed(4);
return +(1 + 100 / Math.abs(o)).toFixed(4);
}
function decToAmericanStrV105(dec) {
const d = Number(dec);
if (!Number.isFinite(d) || d <= 1.005) return '-10000';
if (d >= 2.0) return '+' + Math.round((d - 1) * 100);
return '-' + Math.round(100 / (d - 1));
}
function americanToImpliedPctV105(odd) {
const d = americanToDecV105(odd);
return +((1 / d) * 100).toFixed(1);
}
function normalizeMarketAliasV105(rawStr, sp) {
const s = normStr(rawStr);
if (!s) return '';
if (/\b(anytime\s*td|anytime\s*touchdown|touchdowns?|td\s*scorer|attd|td)\b/.test(s) && !/\bpass/.test(s)) return sp === 'NFL' ? 'ANYTIME_TD' : '';
if (/\b(pass\w*\s*td|passing\s*touchdowns?)\b/.test(s)) return 'PASS_TD';
if (/\b(pass\w*\s*comp\w*|completions?)\b/.test(s)) return 'PASS_COMP';
if (/\b(pass\w*\s*att\w*)\b/.test(s)) return 'PASS_ATT';
if (/\b(pass\w*\s*y\w*d\w*|pass\s*yds)\b/.test(s)) return 'PASS_YDS';
if (/\b(rush\w*\s*\+?\s*rec\w*|scrimmage|rush\s*rec)\b/.test(s)) return 'RUSH_REC_YDS';
if (/\b(rush\w*\s*att\w*|carries)\b/.test(s)) return 'RUSH_ATT';
if (/\b(rush\w*\s*y\w*d\w*|rush\s*yds)\b/.test(s)) return 'RUSH_YDS';
if (/\b(rec\w*\s*y\w*d\w*|rec\s*yds)\b/.test(s)) return 'REC_YDS';
if (/\b(receptions?|catches|\brec\b)\b/.test(s)) return 'REC';
if (/\b(tackles?|tck)\b/.test(s)) return 'TACKLES';
if (/\b(shots?\s*on\s*goal|\bsog\b)\b/.test(s)) return 'SOG';
if (/\b(anytime\s*goal|goals?)\b/.test(s)) return 'GOALS';
if (/\b(pts\s*\+\s*reb\s*\+\s*ast|points?\s*\+?\s*rebounds?\s*\+?\s*assists?|\bpra\b)\b/.test(s)) return 'PRA';
if (/\b(pts\s*\+\s*reb|points?\s*\+?\s*rebounds?|\bp\s*r\b|\bpr\b)\b/.test(s)) return 'PR';
if (/\b(pts\s*\+\s*ast|points?\s*\+?\s*assists?|\bp\s*a\b|\bpa\b)\b/.test(s)) return 'PA';
if (/\b(reb\s*\+\s*ast|rebounds?\s*\+?\s*assists?|\br\s*a\b|\bra\b)\b/.test(s)) return 'RA';
if (/\b(three\s*pointers?\s*made|3\s*pointers?\s*made|threes?|3pm|3ptm|3pt)\b/.test(s)) return '3PM';
if (/\b(rebounds?|\breb\b|\brbs\b)\b/.test(s)) return 'REB';
if (/\b(assists?|\bast\b|\basts\b)\b/.test(s)) return 'AST';
if (/\b(blocks?|\bblk\b)\b/.test(s)) return 'BLK';
if (/\b(steals?|\bstl\b)\b/.test(s)) return 'STL';
if (/\b(points?|\bpts\b)\b/.test(s)) return 'PTS';
return '';
}
function parseSingleBookPasteV105(rawText, sp) {
const lines = String(rawText || '')
.replace(/\r/g, '\n')
.split('\n')
.map(l => l.trim())
.filter(Boolean);
const parsed = [];
const skipNoise = /^(exact lines only|card\s*\d|place parlay|star all|odds are|wager|payout|share bet|hide wager|fanatics|draftkings|fanduel|caesars|betmgm|hard rock|novig|kalshi|betonline|thescore|model edge|receptions over value|alpha receivers|☆|★|📲)/i;
for (let i = 0; i < lines.length; i++) {
let ln = lines[i].replace(/^[-•*\d.)\]]+\s*/, '').trim();
if (!ln || skipNoise.test(ln)) continue;
let oddVal = null;
let hasExplicitOdd = false;
const oddMatch = ln.match(/(?:\(|\s|@|,|\|)\s*([+-]\d{3,5})\s*\)?\s*(?:[a-zA-Z\s]*)$/);
let work = ln;
if (oddMatch) {
const candOdd = parseInt(oddMatch[1], 10);
if (Math.abs(candOdd) >= 100 && Math.abs(candOdd) <= 50000) {
oddVal = candOdd;
hasExplicitOdd = true;
work = ln.slice(0, oddMatch.index).trim();
}
}
let player = '', dir = 'OVER', lineNum = null, metric = '';
work = work.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
const mOU = work.match(/^(.+?)\s+\b(over|under|o|u)\s*(\d+(?:\.\d+)?)\s+(.+)$/i);
const mPlus = !mOU ? work.match(/^(.+?)\s+(\d+)\+\s+(.+)$/i) : null;
const mAtd = (!mOU && !mPlus) ? work.match(/^(.+?)\s+(anytime\s*(?:td|touchdown|goal)|td\s*scorer)$/i) : null;
if (mOU) {
player = mOU[1].replace(/[-–—:|,]+$/, '').trim();
dir = /^u/i.test(mOU[2]) ? 'UNDER' : 'OVER';
lineNum = parseFloat(mOU[3]);
metric = normalizeMarketAliasV105(mOU[4], sp);
} else if (mPlus) {
player = mPlus[1].replace(/[-–—:|,]+$/, '').trim();
dir = 'OVER';
const intN = parseInt(mPlus[2], 10);
lineNum = +(Math.max(0.5, intN - 0.5)).toFixed(1);
metric = normalizeMarketAliasV105(mPlus[3], sp);
} else if (mAtd) {
player = mAtd[1].replace(/[-–—:|,]+$/, '').trim();
dir = 'OVER';
lineNum = 0.5;
metric = /goal/i.test(mAtd[2]) ? 'GOALS' : 'ANYTIME_TD';
} else if (i + 2 < lines.length) {
const next1 = lines[i + 1] || '';
const next2 = lines[i + 2] || '';
const next3 = lines[i + 3] || '';
const next4 = lines[i + 4] || '';
const comboProp = [next1, next2, next3].find(x => /^(over|under)\s+\d+|^\d+\+|anytime\s*(td|goal)/i.test(x));
if (comboProp && /^[A-Za-zÀ-ỹ.'\-\s]{3,32}$/.test(work) && !/\b(vs|at|@)\b/i.test(work)) {
const propIdx = [next1, next2, next3].indexOf(comboProp);
const afterOddLine = [next2, next3, next4][propIdx] || '';
const afterOddLine2 = [next3, next4, lines[i + 5] || ''][propIdx] || '';
const mO = afterOddLine.match(/^([+-]\d{3,5})$/) || afterOddLine2.match(/^([+-]\d{3,5})$/);
if (mO) { oddVal = parseInt(mO[1], 10); hasExplicitOdd = true; }
player = work;
const subOU = comboProp.match(/^(over|under)\s+(\d+(?:\.\d+)?)\s+(.+)$/i);
const subPlus = !subOU ? comboProp.match(/^(\d+)\+\s+(.+)$/i) : null;
if (subOU) {
dir = /^u/i.test(subOU[1]) ? 'UNDER' : 'OVER';
lineNum = parseFloat(subOU[2]);
metric = normalizeMarketAliasV105(subOU[3], sp);
} else if (subPlus) {
dir = 'OVER';
lineNum = +(Math.max(0.5, parseInt(subPlus[1], 10) - 0.5)).toFixed(1);
metric = normalizeMarketAliasV105(subPlus[2], sp);
} else if (/anytime\s*(td|goal)/i.test(comboProp)) {
dir = 'OVER';
lineNum = 0.5;
metric = /goal/i.test(comboProp) ? 'GOALS' : 'ANYTIME_TD';
}
if (metric) i += propIdx + 1;
}
}
if (!player || !metric || lineNum === null || !Number.isFinite(lineNum)) continue;
if (Math.abs(lineNum - Math.round(lineNum)) < 0.01) {
lineNum = dir === 'OVER' ? +(lineNum - 0.5).toFixed(1) : +(lineNum + 0.5).toFixed(1);
if (lineNum < 0.5) lineNum = 0.5;
}
parsed.push({
id: `evp_${i}_${normStr(player)}_${metric}_${dir}_${lineNum}`,
rawPlayer: player,
dir,
line: lineNum,
metric,
odd: hasExplicitOdd ? oddVal : -110,
hasExplicitOdd
});
}
return parsed;
}
function findLayer2PlayerV105(sp, rawName) {
const l2 = layer2BySport[sp];
if (!l2 || !l2.games) return null;
const ck = canonName(rawName) || normStr(rawName);
if (!ck) return null;
const allP = [];
Object.values(l2.games).forEach(gm => {
(gm.players || []).forEach(p => allP.push(p));
});
let hit = allP.find(p => p.canon === ck || normStr(p.name) === ck);
if (hit) return hit;
const stripSuf = (s) => s.replace(/\b(jr|sr|ii|iii|iv)\b/g, '').replace(/\s+/g, ' ').trim();
const ckBase = stripSuf(ck);
hit = allP.find(p => stripSuf(p.canon) === ckBase || stripSuf(normStr(p.name)) === ckBase);
if (hit) return hit;
const parts = ckBase.split(' ').filter(Boolean);
if (parts.length >= 2) {
const firstInit = parts[0][0];
const lastNm = parts[parts.length - 1];
const matches = allP.filter(p => {
const pp = stripSuf(p.canon).split(' ').filter(Boolean);
return pp.length >= 2 && pp[pp.length - 1] === lastNm && pp[0][0] === firstInit;
});
if (matches.length === 1) return matches[0];
}
return null;
}
function gradeLayer2PropsV105(parsedLegs, sp, bookLabel) {
const results = [];
const seenKey = new Set();
(parsedLegs || []).forEach(lg => {
const pObj = findLayer2PlayerV105(sp, lg.rawPlayer);
const dispName = pObj ? pObj.name : lg.rawPlayer;
const dedupK = `${normStr(dispName)}::${lg.metric}::${lg.dir}::${lg.line}`;
if (seenKey.has(dedupK)) return;
seenKey.add(dedupK);
const odd = Number(lg.odd) || -110;
const decOdd = americanToDecV105(odd);
const impliedPct = americanToImpliedPctV105(odd);
const oddStr = odd > 0 ? `+${odd}` : `${odd}`;
if (!pObj) {
results.push({
...lg,
player: dispName,
matched: false,
status: 'UNMAPPED',
bookLabel,
odd, oddStr, decOdd, impliedPct,
simHitPct: null, edgePct: null, evPct: null,
isTrash: true,
hardTrash: true,
trashReason: 'Chưa có trong dữ liệu đã quét (hãy chạy Tự Lái hoặc mở trận đó trước)',
selected: false
});
return;
}
const stKey = metricToBoxStatKey(lg.metric);
const stObj = (pObj.stats && stKey) ? pObj.stats[stKey] : null;
const trashReasons = [];
if (pObj.status === 'OUT') trashReasons.push('🚫 Cầu thủ đang OUT');
else if (pObj.status === 'GTD') trashReasons.push('⚠️ GTD / Questionable');
if (sp === 'NFL' && pObj.pos === 'QB' && lg.metric === 'RUSH_YDS' && lg.line <= 10.5) {
trashReasons.push('🚫 Bẫy QB Rush Yds ≤10.5 (dễ chết vì quỳ gối)');
}
if (odd <= -350) trashReasons.push(`🚫 Juice quá sâu (${oddStr})`);
if (sp === 'NHL' && lg.metric === 'SOG' && lg.dir === 'OVER' && lg.line > 1.6) {
trashReasons.push('⚠️ Quá mốc 2+ SOG chuẩn');
}
const simHitPct = stObj ? evalHitPctFromStatV105(stObj, lg.dir, lg.line, lg.metric) : null;
if (simHitPct === null) {
results.push({
...lg,
player: pObj.name,
gameKey: pObj.gameKey,
matchup: pObj.matchup,
teamAbbr: pObj.teamAbbr,
oppAbbr: pObj.oppAbbr,
oppDef: pObj.oppDef,
pos: pObj.pos,
status: pObj.status,
matched: true,
bookLabel,
odd, oddStr, decOdd, impliedPct,
simHitPct: null, edgePct: null, evPct: null,
mean: 0, p20: 0, p80: 0, p90: 0,
isTrash: true,
hardTrash: true,
trashReason: trashReasons.join(' · ') || 'Không có chỉ số này trong Sim',
selected: false
});
return;
}
const simProb = clamp(simHitPct / 100, 0.01, 0.99);
const edgePct = +(simHitPct - impliedPct).toFixed(1);
const evPct = Math.round(((simProb * decOdd) - 1) * 100);
const fairOdd = probToFairOddStr(simProb);
const isNegativeEv = evPct < 0;
if (isNegativeEv) trashReasons.push(`Âm EV (${evPct}%)`);
const hardTrash = (pObj.status === 'OUT' || pObj.status === 'GTD' || (sp === 'NFL' && pObj.pos === 'QB' && lg.metric === 'RUSH_YDS' && lg.line <= 10.5) || odd <= -350);
results.push({
...lg,
player: pObj.name,
gameKey: pObj.gameKey,
matchup: pObj.matchup,
teamAbbr: pObj.teamAbbr,
oppAbbr: pObj.oppAbbr,
oppDef: pObj.oppDef,
pos: pObj.pos,
status: pObj.status,
projMin: pObj.projMin,
matched: true,
bookLabel,
odd, oddStr, decOdd, impliedPct,
simHitPct, fairOdd, edgePct, evPct,
mean: stObj.mean, p20: stObj.p20, p80: stObj.p80, p90: stObj.p90,
isTrash: hardTrash || isNegativeEv,
hardTrash,
trashReason: trashReasons.join(' · '),
selected: !hardTrash && evPct >= 0
});
});
results.sort((a, b) => {
if (a.matched !== b.matched) return a.matched ? -1 : 1;
if (a.hardTrash !== b.hardTrash) return a.hardTrash ? 1 : -1;
return (b.evPct ?? -999) - (a.evPct ?? -999) || (b.edgePct ?? -999) - (a.edgePct ?? -999);
});
return results;
}
function buildCustomParlayV105(sp) {
const l2 = layer2BySport[sp];
if (!l2) return null;
const ui = l2.ui;
const targetLegs = clamp(parseInt(ui.parlayLegs, 10) || 5, 2, 12);
const maxPerGame = clamp(parseInt(ui.maxPerGame, 10) || 1, 1, 3);
const l2TierMap = { u1k: 650, '1k_10k': 4500, '10k_25k': 15000, '25k_plus': 35000, '1000': 1000, '5000': 5000, '10000': 10000 };
const targetOddNum = ui.targetOddTier === 'any' ? 0 : (l2TierMap[String(ui.targetOddTier)] || parseInt(ui.targetOddTier, 10) || 0);
const targetDec = targetOddNum > 0 ? (1 + targetOddNum / 100) : 0;
const evPool = (ui.evGraded || []).filter(x => x && x.matched && x.simHitPct !== null && x.selected);
const basketPool = (ui.customBasket || []).filter(x => x && x.simHitPct !== null);
let rawPool = evPool.length ? [...evPool, ...basketPool] : [...basketPool];
if (ui.blockTrash) {
rawPool = rawPool.filter(x => !x.hardTrash && x.status !== 'OUT' && x.status !== 'GTD');
}
const mapUniq = new Map();
rawPool.forEach(x => {
const k = `${normStr(x.player)}::${x.metric}::${x.dir}::${x.line}`;
if (!mapUniq.has(k) || ((x.evPct || 0) > (mapUniq.get(k).evPct || 0))) mapUniq.set(k, x);
});
let cands = [...mapUniq.values()];
if (!cands.length) {
ui.builtTicket = null;
return null;
}
const needPerLegDec = (targetDec > 0 && targetLegs > 0) ? Math.pow(targetDec, 1 / targetLegs) : 0;
cands.sort((a, b) => {
const sc = (x) => {
const ev = Number(x.evPct) || 0;
const ed = Number(x.edgePct) || 0;
const hp = Number(x.simHitPct) || 50;
const dec = Number(x.decOdd) || (100 / Math.max(5, hp));
const oddBoost = needPerLegDec > 0 ? Math.min(20, (dec - 1.7) * 9) : 0;
return ev * 1.4 + ed * 1.1 + hp * 0.15 + oddBoost;
};
return sc(b) - sc(a);
});
const rot = (ui.rerollIdx || 0) > 0 && cands.length > targetLegs
? ((ui.rerollIdx * 2) % cands.length)
: 0;
if (rot > 0) cands = [...cands.slice(rot), ...cands.slice(0, rot)];
const chosen = [];
const seenP = new Set();
const gameCnt = {};
const tryPick = (list, capG) => {
for (const c of list) {
if (chosen.length >= targetLegs) break;
const pk = normStr(c.player);
if (seenP.has(pk)) continue;
const gk = c.gameKey || c.matchup || 'UNK';
if ((gameCnt[gk] || 0) >= capG) continue;
seenP.add(pk);
gameCnt[gk] = (gameCnt[gk] || 0) + 1;
chosen.push(c);
}
};
tryPick(cands, maxPerGame);
if (chosen.length < Math.min(targetLegs, cands.length) && maxPerGame < 2) {
tryPick(cands, 2);
}
if (!chosen.length) {
ui.builtTicket = null;
return null;
}
let combSimProb = 1.0;
let combBookDec = 1.0;
let allHaveBookOdds = true;
chosen.forEach(c => {
const p = clamp((Number(c.simHitPct) || 50) / 100, 0.01, 0.99);
combSimProb *= p;
const d = Number(c.decOdd) || (1 / p);
combBookDec *= d;
if (!c.hasExplicitOdd) allHaveBookOdds = false;
});
const uniqGames = new Set(chosen.map(c => c.gameKey || c.matchup));
const isZeroSgpTax = uniqGames.size === chosen.length;
const combPctNum = combSimProb * 100;
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const fairOddsStr = probToFairOddStr(combSimProb);
const bookOddsStr = decToAmericanStrV105(combBookDec);
const gamblyLines = chosen.map(lg => `- ${lg.player} ${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
const ticket = {
legs: chosen,
legCount: chosen.length,
gameCount: uniqGames.size,
isZeroSgpTax,
combPctStr,
fairOddsStr,
bookOddsStr,
allHaveBookOdds,
bookName: ui.bookName || '1 Sàn',
metTargetOdd: targetDec <= 0 || combBookDec >= targetDec,
targetOddTier: ui.targetOddTier,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
ui.builtTicket = ticket;
return ticket;
}
function renderBuilderTabV105() {
const host = document.getElementById('ckSimBuilderPane');
if (!host) return;
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2) return;
const ui = l2.ui;
const gamesArr = Object.values(l2.games || {}).sort((a, b) => (a.matchup || '').localeCompare(b.matchup || ''));
const allPlayers = [];
gamesArr.forEach(gm => { (gm.players || []).forEach(p => allPlayers.push(p)); });
const marketsBySport = {
NBA: ['PTS', 'REB', 'AST', '3PM', 'PRA', 'PR', 'PA', 'RA', 'BLK', 'STL'],
NFL: ['REC_YDS', 'RUSH_YDS', 'PASS_YDS', 'RUSH_REC_YDS', 'REC', 'PASS_COMP', 'ANYTIME_TD', 'TACKLES'],
NHL: ['SOG', 'GOALS', 'PTS', 'AST']
};
const mList = marketsBySport[sp] || ['PTS'];
if (!mList.includes(ui.market)) ui.market = mList[0];
const posOpts = sp === 'NBA'
? [{ v: 'all', l: 'Tất cả vị trí' }, { v: 'GUARD', l: 'Guard (PG/SG)' }, { v: 'WING', l: 'Wing (SF/F)' }, { v: 'BIG', l: 'Big (PF/C)' }]
: (sp === 'NFL'
? [{ v: 'all', l: 'Tất cả vị trí' }, { v: 'QB', l: 'QB' }, { v: 'RB', l: 'RB' }, { v: 'WR', l: 'WR' }, { v: 'TE', l: 'TE' }, { v: 'DEF', l: 'DEF' }]
: [{ v: 'all', l: 'Tất cả vị trí' }, { v: 'F', l: 'Tiền đạo (C/LW/RW)' }, { v: 'D', l: 'Hậu vệ (D)' }]);
const minOpts = sp === 'NBA'
? [0, 18, 24, 28, 32]
: (sp === 'NHL' ? [0, 12, 15, 18] : [0]);
const defBadge = (d) => {
const v = Number(d) || 1.0;
const pct = Math.round(v * 100);
if (v <= 0.98) return `<span class="sim-b-chip soft">🟢 Thủ mềm ${pct}%</span>`;
if (v >= 1.02) return `<span class="sim-b-chip tough">🔴 Thủ chặt ${pct}%</span>`;
return `<span class="sim-b-chip mid">🟡 TB ${pct}%</span>`;
};
const stKey = metricToBoxStatKey(ui.market);
const searchNorm = normStr(ui.search || '');
const filteredRows = allPlayers.filter(p => {
if (!p || !p.stats) return false;
if (ui.hideGtdOut && (p.status === 'OUT' || p.status === 'GTD')) return false;
if (ui.gameFilter !== 'all' && p.gameKey !== ui.gameFilter) return false;
if (ui.sideFilter !== 'all' && p.side !== ui.sideFilter) return false;
if (ui.posFilter !== 'all') {
if (sp === 'NBA' && p.posBucket !== ui.posFilter) return false;
if (sp === 'NFL') {
const np = normNflPos(p.pos);
if (ui.posFilter === 'DEF') { if (['QB', 'RB', 'WR', 'TE', 'K'].includes(np)) return false; }
else if (np !== ui.posFilter) return false;
}
if (sp === 'NHL') {
if (ui.posFilter === 'D' && p.pos !== 'D') return false;
if (ui.posFilter === 'F' && p.pos === 'D') return false;
}
}
if (ui.defFilter === 'soft' && (p.oppDef || 1.0) > 0.98) return false;
if (ui.defFilter === 'mid' && ((p.oppDef || 1.0) <= 0.98 || (p.oppDef || 1.0) >= 1.02)) return false;
if (ui.defFilter === 'tough' && (p.oppDef || 1.0) < 1.02) return false;
if (ui.minMin > 0 && (p.projMin || 0) < ui.minMin) return false;
if (searchNorm && !p.canon.includes(searchNorm) && !normStr(p.teamAbbr).includes(searchNorm)) return false;
const st = p.stats[stKey];
if (!st || (st.mean <= 0 && st.p90 <= 0)) return false;
return true;
});
filteredRows.sort((a, b) => {
const sa = a.stats[stKey] || {};
const sb = b.stats[stKey] || {};
if (ui.sortBy === 'p80') return (sb.p80 || 0) - (sa.p80 || 0) || (sb.mean || 0) - (sa.mean || 0);
if (ui.sortBy === 'p20') return (sb.p20 || 0) - (sa.p20 || 0) || (sb.mean || 0) - (sa.mean || 0);
if (ui.sortBy === 'oppDef') return (a.oppDef || 1) - (b.oppDef || 1) || (sb.mean || 0) - (sa.mean || 0);
if (ui.sortBy === 'min') return (b.projMin || 0) - (a.projMin || 0) || (sb.mean || 0) - (sa.mean || 0);
return (sb.mean || 0) - (sa.mean || 0) || (sb.p80 || 0) - (sa.p80 || 0);
});
const hasCurMc = !!(simState.mcResults && simState.activeGame && !simState.activeGame._isDemo && !isMcForecastSynthetic(simState.mcResults));
const basketCount = (ui.customBasket || []).length;
const evPosCount = (ui.evGraded || []).filter(x => x.matched && !x.hardTrash && (x.evPct || 0) >= 0).length;
    const topBarHtml = `
      <div class="sim-b-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
          <strong style="font-size:11.8px;color:#fef08a;">🔎 TẦNG 2 · BỘ LỌC &amp; SO GIÁ +EV (${esc(sp)})</strong>
          <span style="font-size:10.2px;color:#bbf7d0;font-weight:800;">🛡️ 0% Nhiễu Sim · ${gamesArr.length} trận · ${allPlayers.length} cầu thủ</span>
        </div>
        ${gamesArr.length === 0 ? `
          <div style="padding:10px;border-radius:10px;background:rgba(6, 31, 17, 0.78);border:1px dashed rgba(254,240,138,0.52);text-align:center;font-size:11.2px;color:#fef3c7;margin-bottom:8px;">
            Chưa có dữ liệu Sim Tầng 2 cho <strong>${esc(sp)}</strong>. Hãy chạy <strong>⚡ Tự Lái</strong> (để nạp cả ngày) hoặc <strong>🎲 Dự Báo</strong> trận hiện tại trước!
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px;">
              <button type="button" class="sim-btn gold" onclick="window.CheckKeoSimulator.switchSubTab('auto')">⚡ Sang Tự Lái Quét Cả Ngày</button>
              ${hasCurMc ? `<button type="button" class="sim-btn" onclick="window.CheckKeoSimulator.captureCurrentMcToBuilder()">➕ Nạp Trận Đang Mở</button>` : ''}
            </div>
          </div>
        ` : `
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-bottom:8px;font-size:10.2px;color:#fef3c7;">
            <span>Đã nạp: ${gamesArr.slice(0, 6).map(g => `<strong>${esc(g.matchup)}</strong>`).join(' · ')}${gamesArr.length > 6 ? ` +${gamesArr.length - 6} trận` : ''}</span>
            <button type="button" class="sim-btn" style="margin-left:auto;padding:3px 7px;font-size:9.8px;" onclick="window.CheckKeoSimulator.clearLayer2Sport()">🧹 Xóa Rổ Tầng 2</button>
          </div>
        `}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" class="sim-lotto-pill ${ui.view === 'list' ? 'active' : ''}" style="padding:7px 4px;text-align:center;font-size:11px;" onclick="window.CheckKeoSimulator.setBuilderView('list')">📋 1. Bảng Lọc Cầu Thủ (${filteredRows.length})</button>
          <button type="button" class="sim-lotto-pill ${ui.view === 'ev' ? 'active' : ''}" style="padding:7px 4px;text-align:center;font-size:11px;" onclick="window.CheckKeoSimulator.setBuilderView('ev')">⚡ 2. So +EV &amp; Ghép Vé (${evPosCount + basketCount})</button>
        </div>
      </div>
    `;
let bodyHtml = '';
if (ui.view === 'list') {
      bodyHtml = `
        <div class="sim-b-panel">
          <div style="font-size:10.5px;color:#fde68a;font-weight:800;margin-bottom:5px;">1️⃣ CHỌN THỊ TRƯỜNG (MARKET)</div>
          <div class="sim-lotto-pills" style="margin-bottom:8px;">
            ${mList.map(m => `<button type="button" class="sim-lotto-pill ${ui.market === m ? 'active' : ''}" onclick="window.CheckKeoSimulator.setBuilderFilter('market','${m}')">${esc(SHORT_METRIC[m] || m)}</button>`).join('')}
          </div>

          <div class="sim-b-filters">
            <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('gameFilter', this.value)">
              <option value="all" ${ui.gameFilter === 'all' ? 'selected' : ''}>🏟️ Tất cả (${gamesArr.length} trận)</option>
              ${gamesArr.map(g => `<option value="${esc(g.gameKey)}" ${ui.gameFilter === g.gameKey ? 'selected' : ''}>${esc(g.matchup)} (${g.avgAway}-${g.avgHome})</option>`).join('')}
            </select>
            <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('posFilter', this.value)">
              ${posOpts.map(o => `<option value="${o.v}" ${ui.posFilter === o.v ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}
            </select>
            <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('sideFilter', this.value)">
              <option value="all" ${ui.sideFilter === 'all' ? 'selected' : ''}>✈️🏠 Cả Khách &amp; Nhà</option>
              <option value="away" ${ui.sideFilter === 'away' ? 'selected' : ''}>✈️ Đội Khách (Away)</option>
              <option value="home" ${ui.sideFilter === 'home' ? 'selected' : ''}>🏠 Đội Nhà (Home)</option>
            </select>
            <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('defFilter', this.value)">
              <option value="all" ${ui.defFilter === 'all' ? 'selected' : ''}>🛡️ Thủ đối thủ: Tất cả</option>
              <option value="soft" ${ui.defFilter === 'soft' ? 'selected' : ''}>🟢 Thủ mềm (≤98%)</option>
              <option value="mid" ${ui.defFilter === 'mid' ? 'selected' : ''}>🟡 Trung bình (99–101%)</option>
              <option value="tough" ${ui.defFilter === 'tough' ? 'selected' : ''}>🔴 Thủ chặt (≥102%)</option>
            </select>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
            ${minOpts.length > 1 ? `
              <select class="sim-b-select" style="width:auto;flex:0 0 auto;" onchange="window.CheckKeoSimulator.setBuilderFilter('minMin', Number(this.value))">
                ${minOpts.map(mv => `<option value="${mv}" ${ui.minMin === mv ? 'selected' : ''}>⏱️ ${mv === 0 ? 'Mọi phút' : `≥ ${mv}p`}</option>`).join('')}
              </select>
            ` : ''}
            <select class="sim-b-select" style="width:auto;flex:0 0 auto;" onchange="window.CheckKeoSimulator.setBuilderFilter('sortBy', this.value)">
              <option value="mean" ${ui.sortBy === 'mean' ? 'selected' : ''}>↕️ Xếp: Proj TB ↓</option>
              <option value="p80" ${ui.sortBy === 'p80' ? 'selected' : ''}>↕️ Xếp: Trần P80 ↓</option>
              <option value="p20" ${ui.sortBy === 'p20' ? 'selected' : ''}>↕️ Xếp: Sàn P20 ↓</option>
              <option value="oppDef" ${ui.sortBy === 'oppDef' ? 'selected' : ''}>↕️ Xếp: Thủ đối thủ mềm ↓</option>
              <option value="min" ${ui.sortBy === 'min' ? 'selected' : ''}>↕️ Xếp: Phút ↓</option>
            </select>
            <button type="button" class="sim-lotto-pill ${ui.hideGtdOut ? 'active' : ''}" style="font-size:10.2px;" onclick="window.CheckKeoSimulator.toggleBuilderFlag('hideGtdOut')">${ui.hideGtdOut ? '✅ Đang ẩn GTD/OUT' : '⚠️ Đang hiện GTD/OUT'}</button>
            <input type="text" class="sim-input" style="flex:1;min-width:120px;padding:5px 8px;font-size:11px;" placeholder="Tìm tên cầu thủ / đội..." value="${esc(ui.search || '')}" oninput="window.CheckKeoSimulator.setBuilderSearch(this.value)" />
          </div>

          <div style="font-size:10.3px;color:#fef3c7;margin-bottom:6px;">
            Hiển thị <strong>${Math.min(35, filteredRows.length)}/${filteredRows.length}</strong> cầu thủ khớp bộ lọc · Chạm <strong>+ Đệm</strong> hoặc <strong>+ Trần</strong> để đưa vào rổ ghép vé (${basketCount} chân trong rổ).
          </div>

          <div style="display:flex;flex-direction:column;gap:4px;">
            ${filteredRows.slice(0, 35).map(p => {
const st = p.stats[stKey];
const step = (sp === 'NFL' && /YDS/.test(ui.market)) ? 5 : 1;
let safeLn = ui.market === 'ANYTIME_TD' || ui.market === 'GOALS' ? 0.5 : (sp === 'NHL' && ui.market === 'SOG' ? 1.5 : (step === 5 ? Math.max(0.5, Math.floor((st.mean * 0.85) / 5) * 5 - 0.5) : Math.max(0.5, Math.floor(st.mean * 0.85) - 0.5)));
let ceilLn = ui.market === 'ANYTIME_TD' || ui.market === 'GOALS' ? 0.5 : (step === 5 ? Math.max(safeLn + 5, Math.floor(st.p80 / 5) * 5 - 0.5) : Math.max(safeLn + 1, Math.floor(st.p80) - 0.5));
if (ceilLn < 0.5) ceilLn = 0.5;
const safeHit = evalHitPctFromStatV105(st, 'OVER', safeLn, ui.market);
const ceilHit = evalHitPctFromStatV105(st, 'OVER', ceilLn, ui.market);
const l5Tag = (sp === 'NBA' && ui.market === 'PTS' && p.l5Pts > 0) ? ` · L5: ${p.l5Pts}` : ((sp === 'NBA' && ui.market === 'PRA' && p.l5Pra > 0) ? ` · L5: ${p.l5Pra}` : '');
const encG = esc(p.gameKey).replace(/'/g, '&#39;');
const encP = esc(p.name).replace(/'/g, '&#39;');
              return `
                <div class="sim-b-row-card">
                  <div style="min-width:0;flex:1;">
                    <div>
                      <strong>${esc(p.name)}</strong>
                      <span style="color:#fde68a;font-size:10px;"> (${esc(p.teamAbbr)} vs ${esc(p.oppAbbr)} · ${esc(p.pos)}${p.projMin > 0 ? ` · ${p.projMin}p` : ''})</span>
                      ${p.status === 'GTD' ? '<span class="sim-badge-mini warn">⚠️ GTD</span>' : ''}
                      ${defBadge(p.oppDef)}
                    </div>
                    <div style="margin-top:2px;font-size:10.4px;color:#fef3c7;">
                      <strong style="color:#fef08a;">Proj ${st.mean} ${esc(SHORT_METRIC[ui.market] || ui.market)}</strong>
                      · Sàn–Trần: <strong>${st.p20}–${st.p80}</strong> (P90: ${st.p90})${l5Tag}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button type="button" class="sim-step-btn" style="padding:4px 7px;font-size:9.8px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.addBuilderPickToBasket('${encG}','${encP}','${ui.market}','OVER',${safeLn})" title="Thêm mốc Đệm Chắc vào rổ ghép vé">+ Đệm O${safeLn} (${safeHit}%)</button>
                    ${ceilLn > safeLn ? `<button type="button" class="sim-step-btn" style="padding:4px 7px;font-size:9.8px;border-color:#fb923c;color:#fed7aa;" onclick="window.CheckKeoSimulator.addBuilderPickToBasket('${encG}','${encP}','${ui.market}','OVER',${ceilLn})" title="Thêm mốc Trần P80 vào rổ ghép vé">+ Trần O${ceilLn} (${ceilHit}%)</button>` : ''}
                  </div>
                </div>
              `;
            }).join('') || `<div style="padding:12px;text-align:center;font-size:11.2px;color:#fde68a;">Không có cầu thủ nào khớp bộ lọc hiện tại. Hãy nới lỏng điều kiện lọc hoặc chạy Tự Lái để nạp thêm trận.</div>`}
          </div>
        </div>
      `;
} else {
const books = ['Fanatics', 'FanDuel', 'DraftKings', 'Novig', 'Khác'];
const evList = ui.evGraded || [];
const basketList = ui.customBasket || [];
const tk = ui.builtTicket;
      bodyHtml = `
        <div class="sim-b-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <strong style="font-size:11.5px;color:#fef08a;">⚡ DÁN LINE 1 SÀN — CHẤM +EV TỪ LÕI SIM</strong>
            <span style="font-size:9.8px;color:#bbf7d0;">Ổ cắm chuẩn (sẵn sàng nối Odds API sau)</span>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;align-items:center;">
            <span style="font-size:10px;color:#fde68a;font-weight:800;">Sàn đánh:</span>
            ${books.map(bk => `<button type="button" class="sim-book-pill ${ui.bookName === bk ? 'active' : ''}" onclick="window.CheckKeoSimulator.setBuilderFilter('bookName','${bk}')">${bk}</button>`).join('')}
          </div>
          <textarea id="ckSimLayer2Paste" class="sim-b-textarea" placeholder="Dán danh sách kèo từ 1 sàn (FD/DK/Fanatics/Novig hoặc rổ RudeBets Builder) — mỗi dòng 1 kèo:&#10;James Cook Anytime TD -135&#10;Carnell Tate Over 5.5 Receptions -134&#10;Dillon Brooks 25+ Points +240&#10;Alperen Sengun Over 7.5 Assists +110" oninput="window.CheckKeoSimulator.setBuilderPasteRaw(this.value)">${esc(ui.pasteText || '')}</textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:7px;">
            <button type="button" class="sim-btn gold" style="flex:1;padding:8.5px 10px;font-size:11.8px;" onclick="window.CheckKeoSimulator.runLayer2EvScan()">⚡ Chấm +EV Với Lõi Sim</button>
            <button type="button" class="sim-btn" style="padding:8.5px 10px;font-size:11px;" onclick="window.CheckKeoSimulator.clearLayer2Ev()">🧹 Xóa Dán</button>
          </div>
        </div>

        ${evList.length ? `
          <div class="sim-b-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:7px;">
              <strong style="font-size:11.3px;color:#fef08a;">📊 KẾT QUẢ CHẤM +EV (${evList.length} chân · 🟢 ${evPosCount} chân +EV sạch)</strong>
              <span style="font-size:9.8px;color:#fef3c7;">Tích chọn chân muốn đưa vào máy ghép vé</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${evList.map((lg, idx) => {
const cls = !lg.matched || lg.hardTrash ? 'ev-trash' : ((lg.evPct || 0) >= 0 ? 'ev-pos' : 'ev-neg');
const evBadge = lg.evPct !== null
? `<span class="sim-ev-badge ${lg.evPct < 0 ? 'neg' : ''}">${lg.evPct >= 0 ? '+' : ''}${lg.evPct}% EV</span>`
: `<span class="sim-ev-badge neg">Chưa khớp</span>`;
                return `
                  <div class="sim-b-row-card ${cls}">
                    <label style="display:flex;align-items:flex-start;gap:7px;flex:1;min-width:0;cursor:pointer;">
                      <input type="checkbox" style="margin-top:3px;accent-color:#fbbf24;" ${lg.selected ? 'checked' : ''} ${!lg.matched ? 'disabled' : ''} onchange="window.CheckKeoSimulator.toggleEvLegSelect(${idx})" />
                      <div style="min-width:0;flex:1;">
                        <div>
                          <strong>${esc(lg.player)}</strong>
                          ${lg.matchup ? `<span style="color:#fde68a;font-size:9.8px;"> (${esc(lg.matchup)})</span>` : ''}
                          ${evBadge}
                          <span style="font-size:10px;color:#fef08a;font-weight:800;"> ${esc(lg.oddStr)}${lg.hasExplicitOdd ? '' : ' (mặc định)'}</span>
                        </div>
                        <div style="margin-top:1.5px;font-size:10.3px;color:#fef3c7;">
                          <strong>${lg.dir} ${lg.line} ${esc(SHORT_METRIC[lg.metric] || lg.metric)}</strong>
                          ${lg.simHitPct !== null ? ` · Sim <strong style="color:#4ade80;">${lg.simHitPct}%</strong> vs Sàn ${lg.impliedPct}% (Edge <strong style="color:${lg.edgePct >= 0 ? '#4ade80' : '#fca5a5'};">${lg.edgePct >= 0 ? '+' : ''}${lg.edgePct}%</strong>) · Proj ${lg.mean}` : ''}
                        </div>
                        ${lg.trashReason ? `<div style="margin-top:2px;font-size:9.8px;color:#fca5a5;font-weight:800;">${esc(lg.trashReason)}</div>` : ''}
                      </div>
                    </label>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${basketList.length ? `
          <div class="sim-b-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
              <strong style="font-size:11.2px;color:#fef08a;">🧺 RỔ CHÂN NHẶT TỪ BẢNG LỌC (${basketList.length} chân)</strong>
              <button type="button" class="sim-btn" style="padding:3px 7px;font-size:9.8px;" onclick="window.CheckKeoSimulator.clearBuilderBasket()">Xóa rổ</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;">
              ${basketList.map((bLg, bIdx) => `
                <span class="sim-lotto-pill active" style="font-size:10px;display:inline-flex;align-items:center;gap:5px;">
                  ${esc(bLg.player)} ${bLg.dir === 'UNDER' ? 'U' : 'O'}${bLg.line} ${esc(SHORT_METRIC[bLg.metric] || bLg.metric)} (${bLg.simHitPct}%)
                  <button type="button" style="background:none;border:none;color:#052414;font-weight:900;cursor:pointer;padding:0;" onclick="window.CheckKeoSimulator.removeBuilderBasketLeg(${bIdx})">✕</button>
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="sim-b-panel">
          <div style="font-size:11.4px;font-weight:900;color:#fef08a;margin-bottom:7px;">🎟️ BỘ GHÉP VÉ TÙY CHỈNH (${esc(ui.bookName)})</div>
          <div class="sim-b-filters">
            <div>
              <div style="font-size:9.6px;color:#fde68a;margin-bottom:2px;">Số chân tổng</div>
              <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('parlayLegs', Number(this.value))">
                ${[3, 4, 5, 6, 7, 8, 10, 12].map(n => `<option value="${n}" ${ui.parlayLegs === n ? 'selected' : ''}>${n} Chân</option>`).join('')}
              </select>
            </div>
            <div>
              <div style="font-size:9.6px;color:#fde68a;margin-bottom:2px;">Tối đa / Trận</div>
              <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('maxPerGame', Number(this.value))">
                <option value="1" ${ui.maxPerGame === 1 ? 'selected' : ''}>1 chân/trận (0% SGP)</option>
                <option value="2" ${ui.maxPerGame === 2 ? 'selected' : ''}>Tối đa 2 chân/trận</option>
                <option value="3" ${ui.maxPerGame === 3 ? 'selected' : ''}>Tối đa 3 chân/trận</option>
              </select>
            </div>
            <div>
              <div style="font-size:9.6px;color:#fde68a;margin-bottom:2px;">Mục tiêu Odd</div>
              <select class="sim-b-select" onchange="window.CheckKeoSimulator.setBuilderFilter('targetOddTier', this.value)">
                <option value="any" ${ui.targetOddTier === 'any' ? 'selected' : ''}>Tối ưu +EV nhất</option>
                <option value="u1k" ${ui.targetOddTier === 'u1k' ? 'selected' : ''}>🎯 Dưới +1K (+300→+950)</option>
                <option value="1k_10k" ${ui.targetOddTier === '1k_10k' ? 'selected' : ''}>🔥 +1K → +10K</option>
                <option value="10k_25k" ${ui.targetOddTier === '10k_25k' ? 'selected' : ''}>💣 +10K → +25K</option>
                <option value="25k_plus" ${ui.targetOddTier === '25k_plus' ? 'selected' : ''}>🚀 Trên +25K</option>
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <button type="button" class="sim-lotto-pill ${ui.blockTrash ? 'active' : ''}" style="width:100%;padding:6px 4px;text-align:center;font-size:10px;" onclick="window.CheckKeoSimulator.toggleBuilderFlag('blockTrash')">${ui.blockTrash ? '🚫 Chặn chân rác: BẬT' : '⚠️ Chặn rác: TẮT'}</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:4px;">
            <button type="button" class="btn-scan" style="margin-top:0;padding:10px;font-size:12px;" onclick="window.CheckKeoSimulator.buildCustomParlayClick()">🎟️ GHÉP VÉ TỪ CHÂN ĐÃ CHỌN</button>
            <button type="button" class="sim-btn" style="padding:10px 11px;font-size:11px;" onclick="window.CheckKeoSimulator.rerollCustomParlay()">🔄 Đổi bộ</button>
          </div>
        </div>

        ${tk && tk.legs && tk.legs.length ? `
          <div class="sim-ap-card ap-core">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
              <strong style="font-size:12px;color:#fff;">🎟️ VÉ TÙY CHỈNH 1 SÀN · ${esc(tk.bookName)} (${tk.legCount} CHÂN)</strong>
              <span style="font-size:11.6px;font-weight:900;color:#fef08a;">${tk.allHaveBookOdds ? `Sàn ${esc(tk.bookOddsStr)} · ` : ''}Fair ${esc(tk.fairOddsStr)} · ${tk.combPctStr}%</span>
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:7px;font-size:10.2px;color:#fef3c7;">
              ${tk.isZeroSgpTax ? '<span class="sim-badge-mini" style="margin-left:0;">0% Thuế SGP</span>' : `<span class="sim-badge-mini warn" style="margin-left:0;">${tk.gameCount} trận (SGPx)</span>`}
              ${!tk.metTargetOdd ? `<span class="sim-badge-mini warn" style="margin-left:0;">⚠️ Chưa đủ mốc ${esc((EV_TIERS_V107[tk.targetOddTier] && EV_TIERS_V107[tk.targetOddTier].sub) || ('+' + tk.targetOddTier))} — thêm chân hoặc tăng số chân</span>` : ''}
            </div>
            <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:8px;">
              ${tk.legs.map((lg, i) => `
                <div class="sim-ap-leg" style="border-left-color:${(lg.evPct || 0) >= 0 ? '#4ade80' : '#fbbf24'};">
                  <div style="min-width:0;flex:1;">
                    <strong>${i + 1}. ${esc(lg.player)}</strong>
                    <span style="color:#fde68a;font-size:10px;"> (${esc(lg.matchup || '')})</span>
                    <div style="margin-top:1px;">
                      <strong style="color:${lg.dir === 'UNDER' ? '#7dd3fc' : '#fef08a'};">${lg.dir} ${lg.line} ${esc(SHORT_METRIC[lg.metric] || lg.metric)}</strong>
                      <span style="color:#fef3c7;font-size:10px;"> · Proj ${lg.mean} · Sim <strong style="color:#4ade80;">${lg.simHitPct}%</strong>${lg.hasExplicitOdd ? ` · Sàn ${esc(lg.oddStr)} (${lg.evPct >= 0 ? '+' : ''}${lg.evPct}% EV)` : ` (Fair ${esc(lg.fairOdd || '')})`}</span>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="display:grid;grid-template-columns:1fr auto;gap:6px;">
              <button type="button" class="sim-btn gold" style="padding:8.5px 10px;font-size:11.6px;" onclick="window.CheckKeoSimulator.copyCustomParlayGambly()">⚡ Copy Gambly (.5 · ${tk.legCount} Chân)</button>
              <button type="button" class="sim-btn" style="padding:8.5px 10px;font-size:11px;" onclick="window.CheckKeoSimulator.copyCustomParlayGemini()">📋 Gửi Gemini</button>
            </div>
          </div>
        ` : ''}
      `;
}
host.innerHTML = topBarHtml + bodyHtml;
}

// ============================================================================
// v11.3 PRO: INTERACTIVE PROJECTION-FIRST SIM ASSISTANT ("🤖 HỎI SIM")
// Strictly builds tickets FROM 3,000-Sim projections -> derives honest book odds.
// NEVER chases plus-money odds by inserting low-projection / trash players!
// ============================================================================
const askSimStateBySportV113 = {
NBA: { messages: [], busy: false, steps: [], lastCard: null, lastIntent: null, draftText: '', gameUseCount: {}, recentCeilingPlayers: [] },
NHL: { messages: [], busy: false, steps: [], lastCard: null, lastIntent: null, draftText: '', gameUseCount: {}, recentCeilingPlayers: [] },
NFL: { messages: [], busy: false, steps: [], lastCard: null, lastIntent: null, draftText: '', gameUseCount: {}, recentCeilingPlayers: [] }
};

function recordAskSimHistoryV1133(st, card, intent) {
if (!st || !card) return;
if (!st.gameUseCount) st.gameUseCount = {};
if (!Array.isArray(st.recentCeilingPlayers)) st.recentCeilingPlayers = [];
const gks = [...new Set((card.legs || []).map(l => l && l.gameKey).filter(Boolean))];
gks.forEach(gk => { st.gameUseCount[gk] = (st.gameUseCount[gk] || 0) + 1; });
if (intent && intent.ceilingMode) {
const plNames = [...new Set((card.legs || []).filter(l => l && !l.isGameTotal && l.player).map(l => normStr(l.player)))];
st.recentCeilingPlayers.push(plNames);
if (st.recentCeilingPlayers.length > 3) st.recentCeilingPlayers.shift();
}
}

function getRecentCeilingCooldownSetV1133(st) {
const s = new Set();
if (!st || !Array.isArray(st.recentCeilingPlayers)) return s;
st.recentCeilingPlayers.slice(-2).forEach(arr => {
(arr || []).forEach(pk => { if (pk) s.add(pk); });
});
return s;
}

function getAskSimStateV113(sp = simState.sport) {
const key = ['NBA', 'NHL', 'NFL'].includes(sp) ? sp : 'NBA';
return askSimStateBySportV113[key];
}

function collectSimWarehouseGamesV113(sp) {
const byGk = new Map();
const curDate = String((document.getElementById('slateDate')?.value) || '').trim();
const b = bridge();
const spGames = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [], all: [] };
const slateMetaByGk = {};
(spGames.all || []).forEach(gm => {
if (!gm || gm._isDemo || !gm.awayAbbr || !gm.homeAbbr) return;
const gk = `${sp}:${gm.awayAbbr}@${gm.homeAbbr}`;
slateMetaByGk[gk] = gm;
});
const sanitizeGamePlayersV113 = (rawPlayers, gk, awayAbbr, homeAbbr) => {
const validTeams = new Set([String(awayAbbr || '').toUpperCase(), String(homeAbbr || '').toUpperCase()].filter(Boolean));
const seen = new Set();
const out = [];
(rawPlayers || []).forEach(p => {
if (!p || !p.name) return;
const tm = String(p.teamAbbr || (p.side === 'away' ? awayAbbr : (p.side === 'home' ? homeAbbr : ''))).toUpperCase();
if (validTeams.size && (!tm || !validTeams.has(tm))) return;
if (p.gameKey && p.gameKey !== gk) return;
const pk = normStr(p.name);
if (!pk || seen.has(pk)) return;
seen.add(pk);
out.push({ ...p, gameKey: gk, teamAbbr: tm, matchup: `${awayAbbr} @ ${homeAbbr}` });
});
return out;
};
const l2 = layer2BySport[sp];
if (l2 && l2.games && (!curDate || !l2.slateDate || l2.slateDate === curDate)) {
Object.values(l2.games).forEach(gm => {
if (!gm || !gm.gameKey || !Array.isArray(gm.players) || !gm.players.length) return;
const cleanPlayers = sanitizeGamePlayersV113(gm.players, gm.gameKey, gm.awayAbbr, gm.homeAbbr);
if (!cleanPlayers.length) return;
const meta = slateMetaByGk[gm.gameKey] || null;
const tmInfo = meta ? classifyGameTimeV94(meta, sp) : { startMin: gm.startMin ?? 1140, windowTag: gm.windowTag || 'early', isStarted: !!gm.isStarted };
byGk.set(gm.gameKey, {
...gm,
players: cleanPlayers,
awayName: gm.awayName || (meta && meta.awayName) || gm.awayAbbr,
homeName: gm.homeName || (meta && meta.homeName) || gm.homeAbbr,
timeStr: gm.timeStr || (meta && meta.timeStr) || '',
startMin: tmInfo.startMin,
windowTag: tmInfo.windowTag,
isStarted: !!tmInfo.isStarted,
spreadDetails: (meta && meta.spreadDetails) || '',
marketTotal: Number(meta && meta.totalNum) || Number(gm.marketTotal) || 0,
eventId: String((meta && meta.eventId) || '')
});
});
}
if (simState.sport === sp && simState.activeGame && !simState.activeGame._isDemo && simState.mcResults && !isMcForecastSynthetic(simState.mcResults)) {
const gCur = simState.activeGame;
const gkCur = `${sp}:${gCur.awayAbbr}@${gCur.homeAbbr}`;
if (simState.hydratedGameKey === gkCur && !byGk.has(gkCur)) {
captureLayer2FromMcV105(sp, gCur, simState.mcResults, simState.rosters, simState.tuners);
if (l2 && l2.games && l2.games[gkCur]) {
const gm2 = l2.games[gkCur];
const cleanP2 = sanitizeGamePlayersV113(gm2.players, gkCur, gCur.awayAbbr, gCur.homeAbbr);
const tmInfo = classifyGameTimeV94(gCur, sp);
if (cleanP2.length) {
byGk.set(gkCur, {
...gm2,
players: cleanP2,
awayName: gCur.awayName || gCur.awayAbbr,
homeName: gCur.homeName || gCur.homeAbbr,
timeStr: gCur.timeStr || '',
startMin: tmInfo.startMin,
windowTag: tmInfo.windowTag,
isStarted: !!tmInfo.isStarted,
spreadDetails: gCur.spreadDetails || '',
marketTotal: Number(gCur.totalNum) || 0,
eventId: String(gCur.eventId || '')
});
}
}
}
}
const histList = loadSimHistoryList().filter(sn => sn && sn.sport === sp && sn.mcResults && sn.mcResults.boxForecast && !isMcForecastSynthetic(sn.mcResults) && (!curDate || sn.gameDate === curDate));
histList.forEach(sn => {
if (!sn.gameKey || byGk.has(sn.gameKey) || !sn.game) return;
const meta = slateMetaByGk[sn.gameKey] || sn.game;
const tmInfo = classifyGameTimeV94(meta, sp);
const players = [];
['away', 'home'].forEach(sd => {
const teamAbbr = sd === 'away' ? sn.game.awayAbbr : sn.game.homeAbbr;
const oppAbbr = sd === 'away' ? sn.game.homeAbbr : sn.game.awayAbbr;
const oppDef = sd === 'away' ? Number(sn.tuners?.homeDef || 1.0) : Number(sn.tuners?.awayDef || 1.0);
((sn.mcResults.boxForecast && sn.mcResults.boxForecast[sd]) || []).forEach(r => {
if (!r || !r.name) return;
players.push({
gameKey: sn.gameKey, matchup: `${sn.game.awayAbbr} @ ${sn.game.homeAbbr}`,
side: sd, teamAbbr, oppAbbr, oppDef, pace: Number(sn.tuners?.pace || 1.0),
blowoutPct: Number(sn.mcResults.blowoutPct || 20),
name: r.name, canon: canonName(r.name) || normStr(r.name),
pos: String(r.pos || '').toUpperCase(), posBucket: r.posBucket || '',
starter: !!r.starter, status: r.status || 'ACTIVE',
isFoulRisk: !!r.isFoulRisk, isReturningStar: !!r.isReturningStar, missedLastGame: !!r.missedLastGame,
line: r.line || '', pp1: !!r.pp1, pfRate: Number(r.pfRate) || 0,
baseTd: Number(r.stats?.td?.mean || 0),
projMin: Number(r.stats?.min?.mean || r.baseMin || 0),
baseMin: Number(r.baseMin || r.stats?.min?.mean || 0),
basePts: Number(r.basePts ?? r.stats?.pts?.mean ?? 0),
baseReb: Number(r.baseReb ?? r.stats?.reb?.mean ?? 0),
baseAst: Number(r.baseAst ?? r.stats?.ast?.mean ?? 0),
baseFga: Number(r.baseFga) || 0,
minFloorL5: Number(r.minFloorL5 ?? r.baseMin ?? r.stats?.min?.mean ?? 0),
minStdL5: Number(r.minStdL5 ?? 2.5),
threePct: Number(r.threePct) || 0,
baseFta: Number(r.baseFta) || 0,
baseTpa: Number(r.baseTpa ?? r.tpa ?? 0),
isPrimaryHandler: !!r.isPrimaryHandler,
isScoreFirstCombo: !!r.isScoreFirstCombo,
isPriceLag: !!r.isPriceLag,
isT30m: !!r.isT30m,
oppGoalieSv: sp === 'NHL' ? Number((sd === 'away' ? (sn.tuners?.homeGoalie?.svPct) : (sn.tuners?.awayGoalie?.svPct)) || 0.903) : 0,
stats: r.stats || {}
});
});
});
const cleanHistP = sanitizeGamePlayersV113(players, sn.gameKey, sn.game.awayAbbr, sn.game.homeAbbr);
if (cleanHistP.length) {
byGk.set(sn.gameKey, {
gameKey: sn.gameKey, matchup: `${sn.game.awayAbbr} @ ${sn.game.homeAbbr}`,
awayAbbr: sn.game.awayAbbr, homeAbbr: sn.game.homeAbbr,
awayName: sn.game.awayName || sn.game.awayAbbr, homeName: sn.game.homeName || sn.game.homeAbbr,
timeStr: meta.timeStr || '', gameDate: sn.gameDate || curDate,
startMin: tmInfo.startMin, windowTag: tmInfo.windowTag, isStarted: !!tmInfo.isStarted,
avgAway: sn.mcResults.avgAway, avgHome: sn.mcResults.avgHome, avgTotal: sn.mcResults.avgTotal,
awayWinPct: sn.mcResults.awayWinPct, homeWinPct: sn.mcResults.homeWinPct,
blowoutPct: sn.mcResults.blowoutPct, has13Box: !!sn.mcResults.has13Box,
outCountAway: ((sn.rosters && sn.rosters.away) || []).filter(x => x && x.status === 'OUT').length,
outCountHome: ((sn.rosters && sn.rosters.home) || []).filter(x => x && x.status === 'OUT').length,
weatherLabel: String(sn.tuners?.weatherLabel || ''),
spreadDetails: meta.spreadDetails || '', marketTotal: Number(meta.totalNum) || 0,
eventId: String(meta.eventId || ''), players: cleanHistP
});
}
});
const arr = [...byGk.values()];
arr.sort((a, b) => (a.startMin - b.startMin) || String(a.matchup).localeCompare(String(b.matchup)));
return arr;
}

function approxNormalCdfV113(z) {
const t = 1 / (1 + 0.2316419 * Math.abs(z));
const d = 0.3989422804 * Math.exp(-0.5 * z * z);
const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
return z >= 0 ? (1 - p) : p;
}

function parseAskSimIntentLocalV113(rawPrompt, sp, games, prevIntent = null, prevCard = null) {
const raw = String(rawPrompt || '').trim();
const low = normStr(raw); // Pure ASCII lowercase (safe for \b word boundaries in JS!)
const intent = {
action: 'build', // 'build' | 'qa' | 'swap_remove'
rawPrompt: raw,
gameKeys: [],
gameScopeNote: '',
maxGames: 0,
lastN: 0,
firstN: 0,
windowFilter: '', // 'late' | 'early' | ''
includeStarted: false,
markets: [],
dir: 'OVER', // 'OVER' | 'UNDER' | 'MIX'
targetOdd: 1500, // default +1,500
targetOddExplicit: false,
legCount: 0, // 0 = auto
legCountMin: 0,
legCountMax: 0,
legsPerGameMin: 0,
legsPerGameMax: 0,
wantAllLegs: false,
unlimitedLegs: false,
altFloorMode: false,
ceilingMode: false,
includeUnderTotal: false,
excludePlayers: [],
includePlayers: [],
excludeStars: false,
avoidBlowout: true,
singleGameOnly: false,
sameTeamStack: false,
allowLongshotVulture: false,
qaPlayer: ''
};
const apCur = autoPilotBySport[sp];
if (apCur && apCur.testMode) intent.includeStarted = true;
if (/\b(backtest|da da|da xong|all games|tat ca tran)\b/.test(low)) intent.includeStarted = true;

// Follow-up carry-over if user says "bỏ X", "thay X", "đẩy odd lên...", "đổi sang 6 chân"
const isFollowUp = !!(prevIntent && prevCard && (
/\b(bo chan|bo |remove |drop |thay |swap |doi |day odd|tang odd|ha odd|them |giam |chi |khac)\b/.test(low)
));
if (isFollowUp && prevIntent) {
intent.gameKeys = [...(prevIntent.gameKeys || [])];
intent.maxGames = prevIntent.maxGames || 0;
intent.markets = [...(prevIntent.markets || [])];
intent.targetOdd = prevIntent.targetOdd || 1500;
intent.targetOddExplicit = !!prevIntent.targetOddExplicit;
intent.legCount = prevIntent.legCount || 0;
intent.legCountMin = prevIntent.legCountMin || 0;
intent.legCountMax = prevIntent.legCountMax || 0;
intent.legsPerGameMin = prevIntent.legsPerGameMin || 0;
intent.legsPerGameMax = prevIntent.legsPerGameMax || 0;
intent.wantAllLegs = !!prevIntent.wantAllLegs;
intent.unlimitedLegs = !!prevIntent.unlimitedLegs;
intent.altFloorMode = !!prevIntent.altFloorMode;
intent.ceilingMode = !!prevIntent.ceilingMode;
intent.includeUnderTotal = !!prevIntent.includeUnderTotal;
intent.dir = prevIntent.dir || 'OVER';
intent.excludePlayers = [...(prevIntent.excludePlayers || [])];
intent.includeStarted = !!prevIntent.includeStarted;
intent.singleGameOnly = !!prevIntent.singleGameOnly;
}

// Detect Q&A about a specific player or game (not asking to build/make/parlay/vé)
const wantsBuild = /\b(parlay|ve|len keo|len ve|build|make|create|slip|xien|chon|lua|ghep|bo chan|remove|swap|thay|odd|chan|longshot|sgp|alt)\b/.test(low);
const allKnownPlayers = games.flatMap(g => (g.players || []).map(p => ({ p, g })));

// Detect explicit excluded players ("bỏ Gobert", "không lấy Evans", "remove Kittle", "no stars")
if (/\b(bo sao|no star|exclude star|ve tinh)\b/.test(low)) intent.excludeStars = true;
const exRe = /(?:bỏ|bo|loại|loai|trừ|tru|không lấy|khong lay|remove|drop|exclude|no)\s+([A-Za-zÀ-ỹ'.\-]+(?:\s+[A-Za-zÀ-ỹ'.\-]+)?)/gi;
let em;
while ((em = exRe.exec(raw)) !== null) {
const cand = normStr(em[1]);
if (!cand || cand.length < 3) continue;
const hitP = allKnownPlayers.find(({ p }) => p.canon === cand || normStr(p.name).includes(cand));
if (hitP) intent.excludePlayers.push(hitP.p.name);
}
if (prevCard && Array.isArray(prevCard.legs) && /\b(bo |remove |drop |thay )/.test(low)) {
prevCard.legs.forEach(lg => {
const ln = normStr(shortLastName(lg.player));
const fn = normStr(lg.player);
if ((ln.length >= 4 && low.includes(ln)) || low.includes(fn)) {
if (!intent.excludePlayers.includes(lg.player)) intent.excludePlayers.push(lg.player);
}
});
}

// Detect explicit included players
if (/\b(co |them |with |include |phai co)\b/.test(low)) {
allKnownPlayers.forEach(({ p }) => {
const ln = normStr(shortLastName(p.name));
const fn = normStr(p.name);
if ((fn.length >= 5 && low.includes(fn)) || (ln.length >= 5 && new RegExp(`\\b${ln}\\b`).test(low))) {
if (!intent.excludePlayers.includes(p.name) && !intent.includePlayers.includes(p.name)) {
intent.includePlayers.push(p.name);
}
}
});
}

// If purely asking about a player without build verbs
if (!wantsBuild) {
const qaHit = allKnownPlayers.find(({ p }) => {
const fn = normStr(p.name);
const ln = normStr(shortLastName(p.name));
return (fn.length >= 5 && low.includes(fn)) || (ln.length >= 5 && new RegExp(`\\b${ln}\\b`).test(low));
});
if (qaHit) {
intent.action = 'qa';
intent.qaPlayer = qaHit.p.name;
return intent;
}
}

// Detect target odds ("10k", "+5000", "odd tổng cỡ 10k", "odd 2k", "odd 1500", "around 3k")
const oddKMatch = raw.match(/(?:odd|odds|around|tam|tầm|co|cỡ|khoang|khoảng|muc|mức|target|\+)\s*([0-9]+(?:\.[0-9]+)?)\s*k\b/i)
|| raw.match(/\b([0-9]+(?:\.[0-9]+)?)\s*k\b/i);
const oddNumMatch = !oddKMatch && (
raw.match(/(?:odd|odds|around|tam|tầm|co|cỡ|khoang|khoảng|muc|mức|target)\s*[+]?\s*([0-9]{3,5})\b/i)
|| raw.match(/\+\s*([0-9]{3,5})\b/)
);
if (oddKMatch) {
const kVal = parseFloat(oddKMatch[1]);
if (Number.isFinite(kVal) && kVal >= 0.3 && kVal <= 100) {
intent.targetOdd = Math.round(kVal * 1000);
intent.targetOddExplicit = true;
}
} else if (oddNumMatch) {
const nVal = parseInt(oddNumMatch[1], 10);
if (Number.isFinite(nVal) && nVal >= 150 && nVal <= 100000) {
intent.targetOdd = nVal;
intent.targetOddExplicit = true;
}
}
if (/\b(longshot|bom tan|vulture|an to|lo to|loto)\b/.test(low)) {
if (!intent.targetOddExplicit) intent.targetOdd = 5000;
intent.allowLongshotVulture = true;
}
if (/\b(an toan|chac|safe|de an)\b/.test(low) && !intent.targetOddExplicit) {
intent.targetOdd = 650;
}

// Detect unlimited legs / multi-leg Alt-Floor SGP+ vs explicit leg count (ASCII `low`!)
const hasUnlimitedKw = /\b(khong gioi han|ko gioi han|k gioi han|k0 gioi han|khong han che|ko han che|unlimited|no leg limit|no limit|bao nhieu chan|tuy so chan|thoai mai chan|nhieu chan)\b/.test(low);
const hasAllLegsKw = /\b(tat ca chan|tat ca cac chan|het chan|toi da chan|nhieu nhat|all legs?|all possible|max legs?|every leg|full slip|full chan)\b/.test(low);
if (hasUnlimitedKw) {
intent.unlimitedLegs = true;
intent.legCount = 0; // dynamic until estBookOdd hits targetOdd
if (!intent.targetOddExplicit && !isFollowUp) intent.targetOdd = 5000;
}
if (hasAllLegsKw) {
intent.wantAllLegs = true;
if (!intent.unlimitedLegs) intent.legCount = 24;
}
const perGameRangeM = low.match(/\b(\d{1,2})\s*(?:den|to|\s)\s*(\d{1,2})\s*(?:chan|legs?|picks?)\s*(?:moi|per)\s*(?:tran|game)\b/);
const perGameSingleM = !perGameRangeM && low.match(/\b(\d{1,2})\s*(?:chan|legs?|picks?)\s*(?:moi|per)\s*(?:tran|game)\b/);
if (perGameRangeM) {
const a = parseInt(perGameRangeM[1], 10);
const b = parseInt(perGameRangeM[2], 10);
if (a >= 1 && b >= a && b <= 12) {
intent.legsPerGameMin = a;
intent.legsPerGameMax = b;
intent.legCount = 0;
intent.unlimitedLegs = false;
}
} else if (perGameSingleM) {
const a = parseInt(perGameSingleM[1], 10);
if (a >= 1 && a <= 12) {
intent.legsPerGameMin = a;
intent.legsPerGameMax = a;
intent.legCount = 0;
intent.unlimitedLegs = false;
}
}
const totalRangeM = raw.match(/\b(\d{1,2})\s*(?:[-–—]|đến|den|to)\s*(\d{1,2})\s*(?:chân|chan|legs?|picks?)(?!\s*(?:mỗi|moi|per)\s*(?:trận|tran|game))/i);
if (totalRangeM) {
const a = parseInt(totalRangeM[1], 10);
const b = parseInt(totalRangeM[2], 10);
if (a >= 4 && b > a && b <= 24) {
intent.legCountMin = a;
intent.legCountMax = b;
intent.legCount = 0;
if (b >= 12) intent.unlimitedLegs = true;
}
}
if (!intent.legsPerGameMax && !intent.legCountMax) {
const legM = low.match(/\b(\d{1,2})\s*(?:chan|legs?|picks?)(?!\s*(?:moi|per)\s*(?:tran|game))\b/) || low.match(/\bxien\s*(\d{1,2})\b/);
if (legM) {
const n = parseInt(legM[1], 10);
if (n >= 2 && n <= 30) {
intent.legCount = n;
intent.unlimitedLegs = false;
if (n >= 15) intent.wantAllLegs = true;
}
}
}

const forceStretchMode = /\b(tran p80|p80|it chan|san tran|stretch)\b/.test(low);
const explicitAltFloor = /\b(alt\s*floor|san thap|alt\s*san|sgp|sgpx|nhieu chan|alt\s*line|san alt)\b/.test(low) || /sgp\+/i.test(raw);
if (forceStretchMode) {
intent.altFloorMode = false;
intent.ceilingMode = true;
} else if (explicitAltFloor || intent.unlimitedLegs || intent.wantAllLegs || intent.legCount >= 11 || intent.legCountMax >= 12) {
intent.altFloorMode = true;
intent.ceilingMode = false;
}

const explicitUnderTot = /\b(under\s*total|alt\s*under|tong diem|game\s*total|alt\s*total|under\s*tong)\b/.test(low);
const forbidTotal = /\b(khong total|ko total|bo total|no total|chi player|khong lay total|ko lay total|khong kep under|ko kep under|bo under total)\b/.test(low);
// v11.3.13 Anti-Script-Suicide: NEVER auto-enable Under Total for Alt-Floor Over slips; only allow if explicitly requested AND not conflicting with >=3 Player Overs!
if (forbidTotal) intent.includeUnderTotal = false;
else if (explicitUnderTot) intent.includeUnderTotal = true;
else intent.includeUnderTotal = false;

// Detect direction
if (/\b(chi under|only under|thuan under|toan under)\b/.test(low)) intent.dir = 'UNDER';
else if (/\b(mix|ca over va under|phoi hop|over under)\b/.test(low)) intent.dir = 'MIX';
else if (/\b(chi over|only over)\b/.test(low)) intent.dir = 'OVER';

// Detect game filters: "last 2 games", "2 trận cuối", "trận muộn", "2 trận bất kì", specific teams
const lastNM = low.match(/\b(?:last|final)\s*(\d{1,2})\s*(?:nhl|nba|nfl)?\s*games?\b/)
|| low.match(/\b(\d{1,2})\s*(?:nhl|nba|nfl)?\s*tran\s*(?:cuoi|muon)\b/);
if (lastNM) intent.lastN = Math.max(1, Math.min(8, parseInt(lastNM[1], 10)));
const firstNM = low.match(/\b(?:first|early)\s*(\d{1,2})\s*(?:nhl|nba|nfl)?\s*games?\b/)
|| low.match(/\b(\d{1,2})\s*(?:nhl|nba|nfl)?\s*tran\s*(?:dau|som)\b/);
if (firstNM) intent.firstN = Math.max(1, Math.min(8, parseInt(firstNM[1], 10)));
if (!intent.lastN && /\b(late games?|tran muon|khung muon|tran cuoi)\b/.test(low)) {
intent.windowFilter = 'late';
} else if (!intent.firstN && /\b(early games?|tran som|khung som)\b/.test(low)) {
intent.windowFilter = 'early';
}

// Match explicit teams / matchups mentioned in prompt FIRST
const matchedGameKeys = [];
const padLow = ` ${low} `;
games.forEach(gm => {
const toks = [gm.awayAbbr, gm.homeAbbr, gm.awayName, gm.homeName]
.map(normStr).filter(Boolean);
const hit = toks.some(tk => tk.length <= 3 ? padLow.includes(` ${tk} `) : padLow.includes(tk));
if (hit && !matchedGameKeys.includes(gm.gameKey)) matchedGameKeys.push(gm.gameKey);
});
if (matchedGameKeys.length) {
intent.gameKeys = matchedGameKeys;
intent.includeStarted = true;
}

// Detect explicit maxGames ("lên vé 2 trận bất kì", "lựa 2 trận", "chọn 2 trận", "2 games", "1 trận")
if (!intent.lastN && !intent.firstN) {
const mgMatch = low.match(/\b(?:lua|chon|lay|danh|chi|toi da|gop|ghep|ve|keo|pick|choose|select|any|max|only|top)\s*(\d{1,2})\s*(?:nhl|nba|nfl)?\s*(?:tran|games?)\b/)
|| low.match(/\b(\d{1,2})\s*(?:nhl|nba|nfl)?\s*(?:tran|games?)\s*(?:bat\s*k[iy]|ngau\s*nhien|bat\s*cu|thoi|sach|dep|tot|any|random|sgp)\b/)
|| (!matchedGameKeys.length ? low.match(/\b([1-6])\s*(?:nhl|nba|nfl)?\s*(?:tran|games?)\b/) : null);
if (mgMatch) {
const mgN = parseInt(mgMatch[1], 10);
if (Number.isFinite(mgN) && mgN >= 1 && mgN <= 10) {
intent.maxGames = mgN;
if (mgN === 1) intent.singleGameOnly = true;
}
}
}
if (/\b(1 tran|single game|same game)\b/.test(low) && !/\b([2-9])\s*(?:tran|games?)\b/.test(low) && !/sgp\+/i.test(raw)) {
intent.singleGameOnly = true;
if (!intent.maxGames) intent.maxGames = 1;
}

// Detect markets requested
const mkts = [];
const addM = (m) => { if (!mkts.includes(m)) mkts.push(m); };
if (sp === 'NHL') {
if (/\b(goal\s*scorer|anytime\s*goal|goals?|ghi ban)\b/.test(low)) addM('GOALS');
if (/\b(sog|shots?\s*on\s*goal|shots?|sut)\b/.test(low)) addM('SOG');
if (/\b(points?|pts|diem)\b/.test(low)) addM('PTS');
if (/\b(assists?|ast|kien tao)\b/.test(low)) addM('AST');
if (!mkts.length && !isFollowUp) {
if (intent.altFloorMode) ['SOG', 'PTS', 'AST', 'GOALS'].forEach(addM);
else if (intent.targetOdd >= 3000) ['GOALS', 'SOG', 'PTS', 'AST'].forEach(addM);
else ['SOG', 'PTS', 'GOALS'].forEach(addM);
}
} else if (sp === 'NFL') {
if (/\b(anytime\s*td|touchdowns?|td\s*scorer|td|tds)\b/.test(low)) addM('ANYTIME_TD');
if (/\b(pass\w*\s*y\w*d\w*|passing|nem|qb)\b/.test(low)) addM('PASS_YDS');
if (/\b(pass\w*\s*td|passing\s*td)\b/.test(low)) addM('PASS_TD');
if (/\b(rush\w*\s*rec|scrimmage|tong yard)\b/.test(low) || /rush\w*\s*\+\s*rec/i.test(raw)) addM('RUSH_REC_YDS');
if (/\b(rush\w*\s*y\w*d\w*|rushing|chay)\b/.test(low)) addM('RUSH_YDS');
if (/\b(rec\w*\s*y\w*d\w*|receiving|bat bong)\b/.test(low)) addM('REC_YDS');
if (/\b(receptions?|catches|rec)\b/.test(low)) addM('REC');
if (/\b(completions?|comp)\b/.test(low)) addM('PASS_COMP');
if (/\b(tackles?|tck)\b/.test(low)) addM('TACKLES');
if (!mkts.length && !isFollowUp) {
if (intent.altFloorMode) ['PASS_YDS', 'RUSH_REC_YDS', 'REC_YDS', 'REC', 'RUSH_YDS', 'PASS_COMP', 'ANYTIME_TD'].forEach(addM);
else if (intent.targetOdd >= 3000) ['ANYTIME_TD', 'PASS_YDS', 'REC_YDS', 'RUSH_REC_YDS', 'REC'].forEach(addM);
else ['PASS_YDS', 'RUSH_REC_YDS', 'REC_YDS', 'REC', 'ANYTIME_TD'].forEach(addM);
}
} else {
if (/\b(pra|p r a)\b/.test(low) || /p\+r\+a/i.test(raw)) addM('PRA');
if (/\b(pr|pts reb|points rebounds)\b/.test(low) || /p\+r|pts\+reb/i.test(raw)) addM('PR');
if (/\b(pa|pts ast|points assists)\b/.test(low) || /p\+a|pts\+ast/i.test(raw)) addM('PA');
if (/\b(ra|reb ast)\b/.test(low) || /r\+a|reb\+ast/i.test(raw)) addM('RA');
if (/\b(3pm|threes?|3\s*pointers?|ba diem|3 diem)\b/.test(low)) addM('3PM');
if (/\b(points?|pts|ghi diem|diem)\b/.test(low)) addM('PTS');
if (/\b(rebounds?|rebs?|bat bang|board)\b/.test(low)) addM('REB');
if (/\b(assists?|asts?|kien tao)\b/.test(low)) addM('AST');
if (/\b(blocks?|blk)\b/.test(low)) addM('BLK');
if (/\b(steals?|stl)\b/.test(low)) addM('STL');
if (/\b(double\s*double|dd)\b/.test(low)) addM('DD');
if (!mkts.length && !isFollowUp) {
if (intent.altFloorMode) ['PTS', 'PR', 'PA', 'PRA', 'REB', 'AST', '3PM'].forEach(addM);
else if (intent.targetOdd >= 4000) ['PTS', '3PM', 'AST', 'REB', 'PRA', 'PR'].forEach(addM);
else ['PTS', 'PR', 'PRA', 'AST', 'REB', '3PM'].forEach(addM);
}
}
if (mkts.length) intent.markets = mkts;
return intent;
}

// v11.3.15: Strictly isolates Long Alt-Floor SGP+ (unlimited / >=12 legs / >=7 legs per game / Alt-Floor Odd >= +4,500)
// Keeps 5-leg MODE B presets (Mainline, Bỏ Sao, Trần P80) and 6-8 leg (~2.5k) preset 100% untouched!
function isLongAltFloorIntentV113(intent) {
if (!intent || intent.ceilingMode) return false;
const isAltCtx = !!(intent.altFloorMode || intent.unlimitedLegs || intent.wantAllLegs || (Number(intent.legCount) || 0) >= 12 || (Number(intent.legCountMax) || 0) >= 12);
if (!isAltCtx) return false;
return !!(
intent.unlimitedLegs ||
intent.wantAllLegs ||
(Number(intent.legCount) || 0) >= 12 ||
(Number(intent.legCountMax) || 0) >= 12 ||
(Number(intent.legsPerGameMax) || 0) >= 7 ||
(intent.altFloorMode && (Number(intent.targetOdd) || 0) >= 4500)
);
}

// Build strictly PROJECTION-FIRST candidate rungs from 3,000-Sim Layer 2 warehouse
// Rule: ONLY projection-backed quality players & lines. Hard team-match & anti-trash gates!
function buildProjectionFirstCandidatesV113(games, sp, intent) {
const skippedStarted = [];
let scopedGames = [...games];
if (intent.gameKeys && intent.gameKeys.length) {
scopedGames = scopedGames.filter(g => intent.gameKeys.includes(g.gameKey));
} else {
if (intent.windowFilter === 'late') {
const lateG = scopedGames.filter(g => g.windowTag === 'late');
if (lateG.length) scopedGames = lateG;
} else if (intent.windowFilter === 'early') {
const earlyG = scopedGames.filter(g => g.windowTag === 'early');
if (earlyG.length) scopedGames = earlyG;
}
if (intent.lastN > 0 && scopedGames.length > intent.lastN) {
scopedGames = scopedGames.slice(-intent.lastN);
} else if (intent.firstN > 0 && scopedGames.length > intent.firstN) {
scopedGames = scopedGames.slice(0, intent.firstN);
}
}
const activeGames = [];
scopedGames.forEach(g => {
if (g.isStarted && !intent.includeStarted) {
skippedStarted.push(g.matchup);
} else {
activeGames.push(g);
}
});
const workingGames = activeGames.length ? activeGames : (intent.includeStarted ? scopedGames : []);
const excludeSet = new Set((intent.excludePlayers || []).map(normStr));
const includeSet = new Set((intent.includePlayers || []).map(normStr));
const isAltFloor = !!intent.altFloorMode;
const isLongAltFloor = isLongAltFloorIntentV113(intent);
const isCeilingMode = !!intent.ceilingMode;
const userExplicit3pm = /\b(3pm|threes?|3\s*pointers?|ba diem|3 diem)\b/.test(normStr(intent.rawPrompt || ''));
let reqMarkets = (intent.markets && intent.markets.length)
? [...intent.markets]
: (sp === 'NHL' ? ['SOG', 'PTS', 'GOALS', 'AST'] : (sp === 'NFL' ? ['PASS_YDS', 'RUSH_REC_YDS', 'REC_YDS', 'REC', 'ANYTIME_TD'] : (isAltFloor ? ['PA', 'PR', 'PTS', 'PRA', 'AST', 'REB', '3PM'] : ['PTS', 'PR', 'PA', 'PRA', 'AST', 'REB', '3PM'])));
// v11.3.12 Ceiling Engine: when 5-leg P80 asks for 4 markets [PTS,3PM,AST,REB], also open PA/PR so leg #5 uses high-hit combo instead of doubling AST!
if (sp === 'NBA' && isCeilingMode && (intent.legCount || 5) > reqMarkets.length) {
['PA', 'PR'].forEach(cm => { if (!reqMarkets.includes(cm)) reqMarkets.push(cm); });
}
const wantHighOdd = isCeilingMode || (intent.targetOdd || 1500) >= 2500 || !!intent.allowLongshotVulture;

const cands = [];
const totalCandsByGame = {};
const rejectedNotes = [];

workingGames.forEach(gm => {
const validTeams = new Set([String(gm.awayAbbr || '').toUpperCase(), String(gm.homeAbbr || '').toUpperCase()].filter(Boolean));
const isSevereWx = sp === 'NFL' && String(gm.weatherLabel || '').includes('SEVERE_IMPACT');
const boPct = Number(gm.blowoutPct || 20);
const simTotG = Number(gm.avgTotal) || (Number(gm.avgAway || 0) + Number(gm.avgHome || 0));
const isShootoutGame = (sp === 'NBA' && simTotG >= 225) || (sp === 'NFL' && simTotG >= 47);

// Smart Pace-Aware Game Under Total / Alt Under Total candidates (NBA/NFL) — strictly Under-Total / Pure Under only!
if (intent.includeUnderTotal && (sp === 'NBA' || sp === 'NFL')) {
const simTot = simTotG;
const mktTot = Number(gm.marketTotal) || 0;
const refTot = mktTot > 20 ? mktTot : simTot;
if (simTot > 15 && refTot > 15) {
const sdTot = sp === 'NBA' ? 16.8 : 10.6;
const totList = [];
const pushTotalUnder = (lnRaw, kindLbl, bonusQ) => {
const ln = Math.floor(lnRaw) + 0.5;
const z = (ln - simTot) / sdTot;
const hp = +(clamp(approxNormalCdfV113(z) * 100, 44.0, 84.5)).toFixed(1);
const prob = clamp(hp / 100, 0.10, 0.88);
const fairOdd = probToFairOddStr(prob);
const bookDec = estSingleLegBookDecV113(hp);
const bookOddStr = decToBookOddStrV11(bookDec);
const impliedBookPct = +((1 / bookDec) * 100).toFixed(1);
const cushPct = ln > 0 ? Math.round(((ln - simTot) / ln) * 100) : 0;
totList.push({
id: `${gm.gameKey}::GAME_TOTAL::UNDER::${ln}`,
gameKey: gm.gameKey, matchup: gm.matchup, timeStr: gm.timeStr || '',
side: 'game', teamAbbr: '', oppAbbr: '', oppDef: 1.0,
player: gm.matchup, pos: 'TOTAL', starter: true, projMin: 48,
nhlLine: '', pp1: false, archetype: 'TOTAL',
metric: 'GAME_TOTAL', dir: 'UNDER', line: ln,
mean: +simTot.toFixed(1), p20: +(simTot - sdTot * 0.84).toFixed(1), p50: +simTot.toFixed(1), p80: +(simTot + sdTot * 0.84).toFixed(1), p90: +(simTot + sdTot * 1.28).toFixed(1),
hitPct: hp, fairOdd, bookDec, bookOddStr, impliedBookPct, cushPct,
tierKind: kindLbl, isGameTotal: true, isShootoutGame,
isUserPinned: false, blowoutPct: boPct,
riskNote: `Sim tổng ${simTot.toFixed(1)}${mktTot > 0 ? ` vs Sàn ${mktTot}` : ''} · ${isShootoutGame ? 'trận nhịp cao → nới đệm Alt Under dày' : 'tương quan ngược giảm thuế SGP'}`,
projScore: +(hp * 0.9 + bonusQ).toFixed(2)
});
};
const mainLn = mktTot > 20 ? mktTot : simTot;
const topBase = Math.max(mainLn, simTot);
// Only allow Mainline Under on slow/controlled games; high-pace shootouts get wider Alt Under cushions!
if (!isShootoutGame) {
pushTotalUnder(mainLn, 'total_main', 6);
}
const midPad = sp === 'NBA' ? (simTot <= 219 ? 10 : (simTot < 225 ? 11 : 13)) : (simTot < 46 ? 5 : 7);
const safePad = sp === 'NBA' ? (simTot <= 219 ? 13 : (simTot < 225 ? 14 : 16)) : (simTot < 46 ? 8 : 10);
pushTotalUnder(topBase + midPad, 'total_alt', 12);
pushTotalUnder(topBase + safePad, 'total_safe', 15);
totalCandsByGame[gm.gameKey] = totList;
}
}

// v11.3.10: Count healthy high-usage NBA stars per team for Star Gravity Tax
const healthyHighUsgStarsByTeam = {};
if (sp === 'NBA') {
(gm.players || []).forEach(pl => {
if (!pl || !pl.stats || pl.status === 'OUT' || pl.status === 'GTD') return;
const tmCode = String(pl.teamAbbr || '').toUpperCase();
if (!tmCode) return;
const pM = Number(pl.stats.pts?.mean || 0);
const aM = Number(pl.stats.ast?.mean || 0);
if (pM >= 21.0 || (pM >= 18.0 && aM >= 5.5)) {
healthyHighUsgStarsByTeam[tmCode] = (healthyHighUsgStarsByTeam[tmCode] || 0) + 1;
}
});
}

(gm.players || []).forEach(p => {
if (!p || !p.stats) return;
// HARD TEAM & GAME MATCH GUARD (prevents cross-game cache contamination!)
const pTeam = String(p.teamAbbr || '').toUpperCase();
if (validTeams.size && (!pTeam || !validTeams.has(pTeam))) return;
if (p.gameKey && p.gameKey !== gm.gameKey) return;
if (excludeSet.has(normStr(p.name))) return;
const isUserPinned = includeSet.has(normStr(p.name));
// HARD PROJECTION-FIRST ANTI-TRASH GATE (v11.3.11: block returning/missed-last-game everywhere!)
if (p.status === 'OUT' || p.status === 'GTD' || p.isReturningStar || p.missedLastGame) return;
const isFoulProneNba = !!(sp === 'NBA' && (p.isFoulRisk || (Number(p.pfRate || 0) >= 3.4)));
if (isAltFloor && sp === 'NBA' && isFoulProneNba && !isUserPinned && (!p.starter || (p.projMin || 0) < (isLongAltFloor ? 24.5 : 28.0))) return;
const isSoftRiskAlt = !!(isAltFloor && sp === 'NBA' && isFoulProneNba);
if (!isAltFloor && isHardBlockedPlayerV112(p, sp)) return;
if (isAltFloor && sp !== 'NBA' && isHardBlockedPlayerV112(p, sp)) return;
if (sp === 'NBA') {
// v11.3.15 Minute-Floor Gate: standard 24.5p; Long Alt-Floor branch opens clean floor to 21.5p so favorites (e.g., OKC) retain 4-5 legs
const minFloorNba = isCeilingMode ? 28.0 : (isLongAltFloor ? 21.5 : (isAltFloor ? 24.5 : 25.0));
const baseMinChk = Number(p.baseMin ?? p.projMin ?? 0);
const minFlL5 = Number(p.minFloorL5 ?? baseMinChk);
const minSdL5 = Number(p.minStdL5 ?? 2.5);
if (!isUserPinned && (p.projMin || 0) < minFloorNba) return;
if (!isUserPinned && !p.starter && (baseMinChk < (isLongAltFloor ? 20.5 : 24.0) || (p.projMin || 0) < (isLongAltFloor ? 21.5 : 25.5))) return;
if (!isUserPinned && minFlL5 > 0 && ((minFlL5 < (isLongAltFloor ? 17.5 : 21.0) && !p.starter) || (minFlL5 < (isLongAltFloor ? 17.5 : 20.5) && minSdL5 > 4.2))) return;
if (isCeilingMode && !isUserPinned && (boPct >= 30.0 || p.isFoulRisk || (p.pfRate || 0) >= 3.3)) return;
if (intent.excludeStars && isNbaStarProfileV109(p)) return;
} else if (sp === 'NHL') {
if (isNhlGoalieObj(p, 'NHL')) return;
if ((p.projMin || 0) < (isAltFloor ? 13.5 : 14.5)) return;
if (/^(L[34]|D3)$/i.test(String(p.line || '')) && !p.pp1) return;
} else if (sp === 'NFL') {
const np = normNflPos(p.pos);
if (!['QB', 'RB', 'WR', 'TE', 'LB', 'S', 'CB'].includes(np)) return;
}

// Classify NBA Role Archetype & Strict Creator/Big Flags (v11.3.12)
let archetype = 'STANDARD';
let isTrueCreatorNba = false;
let isScoreFirstGuardNba = false;
let isEliteGlassBigNba = false;
if (sp === 'NBA') {
const ptsM = Number(p.stats.pts?.mean || p.basePts || 0);
const rebM = Number(p.stats.reb?.mean || p.baseReb || 0);
const astM = Number(p.stats.ast?.mean || p.baseAst || 0);
const tpmM = Number(p.stats.tpm?.mean || 0);
const effMinN = Math.max(18, Number(p.projMin || p.baseMin || 28));
const astPer36N = (astM / effMinN) * 36;
const isGuardP = /^(PG|SG|G)$/i.test(p.pos || '');
const isBigP = /^(C|PF)$/i.test(p.pos || '');
// True Primary Creator: elite APG or true ball-handling guard (excludes rebounding wings like Ausar Thompson & low-AST guards like Podziemski!)
isTrueCreatorNba = (astM >= 6.8) || (isGuardP && astM >= 5.4 && astPer36N >= 6.5 && rebM < astM * 1.35) || (astPer36N >= 7.2 && astM >= 5.8 && rebM < astM * 1.35);
// Score-First Guard: guard/handler with high scoring ratio (Mitchell, Brunson, Booker, Bane -> prefer P+A/PTS over pure AST!)
isScoreFirstGuardNba = (isGuardP && ptsM >= 17.5 && astM < 7.4 && (ptsM / Math.max(1.5, astM)) >= 3.15);
// Elite Glass Big: starting healthy frontcourt rebounder (blocks OG Anunoby, Amen, MPJ, Yves Missi, foul-prone Diabate!)
isEliteGlassBigNba = !!(p.starter && (p.projMin || 0) >= 27.5 && rebM >= 8.2 && !p.isFoulRisk && (p.pfRate || 0) < 3.2 && (isBigP || rebM >= 9.8));
if (isTrueCreatorNba && !isScoreFirstGuardNba) archetype = 'PLAYMAKER';
else if (isEliteGlassBigNba || (isBigP && rebM >= 7.2)) archetype = 'GLASS_BIG';
else if ((p.projMin || 0) >= 24.5 && ptsM <= 13.8 && (rebM + astM) >= 5.2) archetype = 'GLUE_WING';
else if (tpmM >= 2.2 && ptsM >= 12.0) archetype = 'SHOOTER';
}

const oppDef = Number(p.oppDef || 1.0);
const seenRungIds = new Set();

const pushRung = (mKey, dir, line, st, hitPct, tierKind, riskNote, baseQuality) => {
const rid = `${gm.gameKey}::${normStr(p.name)}::${mKey}::${dir}::${line}`;
if (seenRungIds.has(rid)) return;
seenRungIds.add(rid);
const prob = clamp(hitPct / 100, 0.04, 0.92);
const fairOdd = probToFairOddStr(prob);
const bookDec = estSingleLegBookDecV113(hitPct);
const bookOddStr = decToBookOddStrV11(bookDec);
const impliedBookPct = +((1 / bookDec) * 100).toFixed(1);
const cushPct = dir === 'UNDER'
? (line > 0 ? Math.round(((line - st.mean) / line) * 100) : 0)
: (st.mean > 0 ? Math.round(((st.mean - line) / st.mean) * 100) : 0);
cands.push({
id: rid,
gameKey: gm.gameKey, matchup: gm.matchup, timeStr: gm.timeStr || '',
side: p.side, teamAbbr: pTeam, oppAbbr: p.oppAbbr, oppDef,
player: p.name, pos: p.pos, starter: !!p.starter, projMin: p.projMin || 0,
nhlLine: p.line || '', pp1: !!p.pp1, archetype,
metric: mKey, dir, line,
mean: st.mean, p20: st.p20, p25: (Array.isArray(st.q21) && st.q21.length === 21) ? Number(st.q21[5]) : +(Number(st.p20 || 0) + (Number(st.p50 || st.mean || 0) - Number(st.p20 || 0)) * 0.17).toFixed(1), p50: st.p50, p80: st.p80, p90: st.p90 ?? st.p80,
hitPct, fairOdd, bookDec, bookOddStr, impliedBookPct, cushPct,
tierKind, // 'alt_floor' | 'anchor' | 'stretch'
isUserPinned, blowoutPct: boPct,
isDeepUnderdog: !!(sp === 'NBA' && ((p.side === 'away' ? (Number(gm.avgAway || 0) - Number(gm.avgHome || 0)) : (Number(gm.avgHome || 0) - Number(gm.avgAway || 0))) <= -7.5)),
starGravityCap: !!(sp === 'NBA' && (healthyHighUsgStarsByTeam[pTeam] || 0) >= 2 && (archetype === 'GLUE_WING' || Number(p.stats.pts?.mean || 0) <= 13.8) && ['PTS', 'PRA', 'PA', 'PR'].includes(mKey)),
riskNote: riskNote || (boPct >= 34 && sp === 'NBA' && p.starter ? `Rủi ro Blowout ${boPct}% có thể rút Q4` : (oppDef >= 1.04 ? `Đối thủ ${p.oppAbbr} thủ chặt (${Math.round(oppDef * 100)}%)` : '')),
projScore: +(baseQuality + (isUserPinned ? 45 : 0) + (p.starter ? 6 : 0) + (p.isPriceLag ? 4 : 0) + (oppDef <= 0.97 ? 5 : 0) - (oppDef >= 1.04 ? 4 : 0) - (isSoftRiskAlt ? 9 : 0) - (sp === 'NBA' && boPct >= 34 && p.starter && dir === 'OVER' ? 7 : 0)).toFixed(2)
});
};

reqMarkets.forEach(mKey => {
if (mKey === 'DD' && sp === 'NBA') {
const ptsM = p.stats.pts?.mean || 0;
const rebM = p.stats.reb?.mean || 0;
const astM = p.stats.ast?.mean || 0;
if (ptsM < 10.5 || (rebM < 8.2 && astM < 8.2)) return;
const pPts = (evalHitPctFromStatV105(p.stats.pts, 'OVER', 9.5, 'PTS') || 0) / 100;
const pReb = (evalHitPctFromStatV105(p.stats.reb, 'OVER', 9.5, 'REB') || 0) / 100;
const pAst = (evalHitPctFromStatV105(p.stats.ast, 'OVER', 9.5, 'AST') || 0) / 100;
const ddPct = +(clamp(pPts * (pReb + pAst - pReb * pAst), 0.10, 0.88) * 100).toFixed(1);
if (ddPct < 30.0) return;
pushRung('DD', 'OVER', 0.5, { mean: +(ddPct / 100).toFixed(2), p20: 0, p50: 0, p80: 1, p90: 1 }, ddPct, ddPct >= 52 ? 'anchor' : 'stretch',
`Dự phóng ${ptsM} PTS / ${rebM} REB / ${astM} AST`, ddPct * 0.95 + 14);
return;
}
const stKey = metricToBoxStatKey(mKey);
const st = stKey && p.stats[stKey];
if (!st) return;
const mu = Number(st.mean) || 0;
const p20 = Number(st.p20) || 0;
const p25 = (Array.isArray(st.q21) && st.q21.length === 21) ? Number(st.q21[5]) : +(p20 + ((Number(st.p50 || mu) - p20) * 0.17)).toFixed(1);
const p80 = Number(st.p80) || mu;
const sdEst = Math.max(1.0, (p80 - p20) / 1.68);

if (sp === 'NHL') {
const isD = String(p.pos || '').toUpperCase() === 'D';
if (mKey === 'GOALS') {
// v11.3.10 Elite Goalie / Low-Event Trap Filter (suppress GOALS vs hot/elite goalie SV% >= 0.912 or stifling defense)
const oppGsv = Number(p.oppGoalieSv || 0);
if (!isUserPinned && (oppGsv >= 0.912 || oppDef >= 1.04)) return;
if (mu < 0.24) return;
const hp = evalHitPctFromStatV105(st, 'OVER', 0.5, 'GOALS');
if (!hp || hp < 22.0) return;
pushRung('GOALS', 'OVER', 0.5, st, hp, 'stretch',
`Proj ${mu} bàn (${p.line || ''}${p.pp1 ? '·PP1' : ''} · ${p.projMin}p TOI)${isD ? ' — hậu vệ ghi bàn hiếm hơn tiền đạo' : ''}`,
mu * 110 + (p.pp1 ? 10 : 0) + (p.line === 'L1' ? 8 : 0));
return;
}
if (mKey === 'PTS') {
if (mu < 0.58) return;
const hp = evalHitPctFromStatV105(st, 'OVER', 0.5, 'PTS');
if (!hp || hp < 44.0) return;
pushRung('PTS', 'OVER', 0.5, st, hp, hp >= 54 ? 'anchor' : 'stretch',
`Proj ${mu} điểm (${p.line || ''}${p.pp1 ? '·PP1' : ''})`, mu * 55 + (p.pp1 ? 9 : 0) + (p.line === 'L1' ? 7 : 0));
return;
}
if (mKey === 'AST') {
if (mu < 0.40) return;
const hp = evalHitPctFromStatV105(st, 'OVER', 0.5, 'AST');
if (!hp || hp < 32.0) return;
pushRung('AST', 'OVER', 0.5, st, hp, hp >= 50 ? 'anchor' : 'stretch',
`Proj ${mu} kiến tạo (${p.line || ''}${p.pp1 ? '·PP1' : ''})`, mu * 75 + (p.pp1 ? 10 : 0) + (isD && p.pp1 ? 6 : 0));
return;
}
if (mKey === 'SOG') {
if (mu < 1.95) return;
const hp15 = evalHitPctFromStatV105(st, 'OVER', 1.5, 'SOG');
if (hp15 && hp15 >= 56.0 && hp15 <= 84.0) {
pushRung('SOG', 'OVER', 1.5, st, hp15, hp15 >= 68 ? 'alt_floor' : 'anchor', `Proj ${mu} SOG (${p.line || ''}${p.pp1 ? '·PP1' : ''})`, mu * 18 + hp15 * 0.45 + (p.pp1 ? 6 : 0));
}
if (wantHighOdd && !isAltFloor && mu >= 2.65 && p80 >= 3.0) {
const hp25 = evalHitPctFromStatV105(st, 'OVER', 2.5, 'SOG');
if (hp25 && hp25 >= 42.0 && hp25 <= 68.0) {
pushRung('SOG', 'OVER', 2.5, st, hp25, 'stretch', `Cần 3+ SOG (Proj ${mu}, P20–P80: ${p20}–${p80})`, mu * 16 + hp25 * 0.5 + (p.pp1 ? 6 : 0));
}
}
return;
}
return;
}

if (sp === 'NFL') {
const np = normNflPos(p.pos);
const teamExpMargin = p.side === 'away'
? ((Number(gm.avgAway) || 0) - (Number(gm.avgHome) || 0))
: ((Number(gm.avgHome) || 0) - (Number(gm.avgAway) || 0));
if (isSevereWx && intent.dir !== 'UNDER' && ['PASS_YDS', 'REC_YDS', 'REC', 'PASS_TD'].includes(mKey)) return;
// v11.3.10 Script Conflict Guard: block BOTH RUSH_YDS & RUSH_REC_YDS Over for deep-underdog RBs (pivot to REC / REC_YDS)
if (np === 'RB' && (mKey === 'RUSH_YDS' || mKey === 'RUSH_REC_YDS') && intent.dir !== 'UNDER' && teamExpMargin <= -7.0) return;
if (mKey === 'ANYTIME_TD') {
const minTdMean = intent.allowLongshotVulture ? 0.16 : 0.28;
if (!['RB', 'WR', 'TE', 'QB'].includes(np) || mu < minTdMean) return;
if (np === 'QB' && mu < 0.25) return;
const hp = evalHitPctFromStatV105(st, 'OVER', 0.5, 'ANYTIME_TD');
if (!hp || hp < (intent.allowLongshotVulture ? 15.0 : 25.0)) return;
const isVult = !p.starter && (np === 'RB' || np === 'TE');
pushRung('ANYTIME_TD', 'OVER', 0.5, st, hp, hp >= 50 ? 'anchor' : 'stretch',
isVult ? `🦅 Red-Zone Vulture (Proj ${mu} TD · snap ngắn nhưng hay ăn TD vạch vôi)` : `Proj ${mu} TD (${np}${p.starter ? '·#1' : ''})`,
mu * 85 + (p.starter ? 10 : 0));
return;
}
if (mKey === 'PASS_TD') {
// v11.3.10 Pass TD Variance Gate: strictly Lotto/stretch tier due to red-zone playcalling variance
if (np !== 'QB' || mu < 1.45) return;
const hp = evalHitPctFromStatV105(st, 'OVER', 1.5, 'PASS_TD');
if (hp && hp >= 42.0) pushRung('PASS_TD', 'OVER', 1.5, st, hp, 'stretch', `Proj ${mu} Pass TD (biến động red-zone · chỉ hợp Lotto)`, mu * 22 + hp * 0.35);
return;
}
const step = ['PASS_YDS', 'RUSH_YDS', 'REC_YDS', 'RUSH_REC_YDS'].includes(mKey) ? 5 : 1;
const minM = mKey === 'PASS_YDS' ? 165 : (mKey === 'RUSH_REC_YDS' ? (isAltFloor ? 42 : 52) : (mKey === 'RUSH_YDS' ? (isAltFloor ? 30 : 38) : (mKey === 'REC_YDS' ? (isAltFloor ? 26 : 32) : (mKey === 'REC' ? 3.0 : (mKey === 'PASS_COMP' ? 16.5 : 5.5)))));
if (mKey === 'PASS_YDS' && np !== 'QB') return;
if (mKey === 'PASS_COMP' && np !== 'QB') return;
if ((mKey === 'RUSH_YDS' || mKey === 'RUSH_REC_YDS') && np !== 'RB' && !(np === 'QB' && mKey === 'RUSH_YDS' && mu >= 26)) return;
if ((mKey === 'REC_YDS' || mKey === 'REC') && !['WR', 'TE', 'RB'].includes(np)) return;
if (mKey === 'TACKLES' && !isNflDefTacklerPos(np)) return;
if (mu < minM) return;
if (getTrashPropBlockReasonV1071(p, mKey, 'OVER', snapHalfLineV107(mu * 0.9, step, 'OVER'), mu, 'NFL', gm.players)) return;

const tryLineNfl = (dirTry, targetVal, tierKind, minH, maxH) => {
const ln = snapHalfLineV107(targetVal, step, dirTry);
if (ln < 2.5) return;
if (dirTry === 'OVER' && (tierKind === 'anchor' || tierKind === 'alt_floor') && ln > mu) return;
if (dirTry === 'OVER' && tierKind === 'stretch' && ln > p80) return;
// v11.3.10 Target Floor Guard for Receptions >= 3.5 (avoid 0.5-catch hook traps like McConkey 3 vs 3.5)
if (mKey === 'REC' && dirTry === 'OVER' && ln >= 3.5 && mu < ln + 1.0) return;
const hp = evalHitPctFromStatV105(st, dirTry, ln, mKey);
if (!hp || hp < minH || hp > maxH) return;
const bonusRushRec = mKey === 'RUSH_REC_YDS' ? 7 : 0;
// v11.3.10 Favorite TE Blocking Risk -> prefer Receptions over thin Alt Rec Yards
const isFavTeBlockRisk = (np === 'TE' && teamExpMargin >= 7.0 && dirTry === 'OVER');
const teScriptAdj = isFavTeBlockRisk ? (mKey === 'REC' ? 5.5 : (mKey === 'REC_YDS' ? -6.5 : 0)) : (mKey === 'REC' && (np === 'TE' || np === 'WR') ? 3.0 : 0);
const zCush = clamp((dirTry === 'OVER' ? (mu - ln) : (ln - mu)) / sdEst, -0.5, 2.2) * 10.5;
const floorSafeBonus = (dirTry === 'OVER' && p20 >= ln) || (dirTry === 'UNDER' && p80 <= ln) ? 5.0 : 0;
const extraNflNote = isFavTeBlockRisk && mKey === 'REC_YDS' ? ' · ⚠️ TE cửa trên dễ lùi block, ưu tiên Rec' : '';
pushRung(mKey, dirTry, ln, st, hp, tierKind,
`Proj ${mu} (P20–P80: ${p20}–${p80})${extraNflNote}`, hp * 0.65 + (p.starter ? 8 : 0) + bonusRushRec + teScriptAdj + zCush + floorSafeBonus);
};
if (intent.dir !== 'UNDER') {
if (isAltFloor) {
if (isLongAltFloor) {
tryLineNfl('OVER', mu * 0.74, 'alt_floor', 62.0, 74.5);
tryLineNfl('OVER', mu * 0.80, 'alt_floor', 62.0, 74.5);
tryLineNfl('OVER', mu * 0.86, 'alt_floor', 62.0, 74.5);
} else {
tryLineNfl('OVER', mu * 0.72, 'alt_floor', 68.0, 86.0);
tryLineNfl('OVER', mu * 0.82, 'alt_floor', 62.0, 78.0);
}
}
tryLineNfl('OVER', mu * 0.90, 'anchor', isLongAltFloor ? 62.0 : 54.0, isLongAltFloor ? 74.5 : 72.0);
if (wantHighOdd && !isLongAltFloor) tryLineNfl('OVER', (mu + p80) * 0.48, 'stretch', 36.0, 53.5);
}
if (intent.dir === 'UNDER' || intent.dir === 'MIX') {
tryLineNfl('UNDER', mu * 1.12, 'anchor', 56.0, 74.0);
}
return;
}

// NBA Markets — v11.3.15 Strict Role Routing + Long Alt-Floor Balanced Pool + -180..-320 Lock
const minMeanNba = isCeilingMode
? ({ PTS: 18.0, REB: 9.5, AST: 6.6, '3PM': 2.2, PRA: 24.0, PR: 20.0, PA: 20.0, RA: 10.5, BLK: 1.5, STL: 1.5 }[mKey] || 14.0)
: (isLongAltFloor
? ({ PTS: 9.5, REB: 6.8, AST: 3.8, '3PM': 1.80, PRA: 14.0, PR: 11.5, PA: 11.5, RA: 7.5, BLK: 1.25, STL: 1.25 }[mKey] || 9.0)
: (isAltFloor
? ({ PTS: 11.5, REB: 8.2, AST: 4.5, '3PM': 1.95, PRA: 16.5, PR: 13.5, PA: 13.5, RA: 8.5, BLK: 1.35, STL: 1.35 }[mKey] || 10.0)
: ({ PTS: 13.0, REB: 8.2, AST: 4.8, '3PM': 1.95, PRA: 18.5, PR: 15.0, PA: 14.5, RA: 9.0, BLK: 1.35, STL: 1.35 }[mKey] || 11.0)));
if (mu < minMeanNba) return;
if ((mKey === 'AST' || mKey === '3PM') && (p.projMin || 0) < (isLongAltFloor ? 21.5 : 25.0)) return;
// v11.3.13 Role-Matched Market Gates & Tier-1 Classification
const pAstMean = Number(p.stats.ast?.mean || p.baseAst || 0);
const pPtsMean = Number(p.stats.pts?.mean || p.basePts || 0);
const pRebMean = Number(p.stats.reb?.mean || p.baseReb || 0);
const isTier1Nba = (Math.max(Number(p.basePts || 0), pPtsMean) >= 23.0 || Number(p.baseFga || 0) >= 17.5);
const teamOutCountNba = p.side === 'away' ? Number(gm.outCountAway || 0) : Number(gm.outCountHome || 0);
if (mKey === 'PA' && ((/^(C|PF)$/i.test(p.pos) && pAstMean < 5.0) || (!/^(PG|SG|G)$/i.test(p.pos) && pAstMean < 3.5))) return;
if (mKey === 'REB' && intent.dir !== 'UNDER' && !isEliteGlassBigNba) return;
if (mKey === 'AST' && intent.dir !== 'UNDER' && !isTrueCreatorNba && pAstMean < 5.8) return;
if (isCeilingMode) {
// v11.3.13 Calibrated Ceiling Engine Gates (3PM + Playmaker AST priority; strict REB & secondary-player caps)
if ((mKey === 'PTS' || mKey === '3PM') && simTotG > 0 && simTotG < 216.0) return;
if (mKey === 'AST' && (!isTrueCreatorNba || isScoreFirstGuardNba || pAstMean < 6.6)) return;
if (mKey === 'REB' && (!isEliteGlassBigNba || pRebMean < 9.5 || boPct > 24.0 || (p.projMin || 0) < 30.0 || (p.pfRate || 0) >= 3.0)) return;
if (mKey === 'PTS' && ((p.projMin || 0) < 30.0 || (Number(p.baseFta || 0) > 0 && Number(p.baseFta || 0) < 4.0))) return;
if (mKey === '3PM' && ((Number(p.baseTpa || 0) > 0 && Number(p.baseTpa || 0) < 6.5) || (Number(p.threePct || 0) > 0 && Number(p.threePct || 0) < 0.355))) return;
}

// v11.3.13 Clean Bookable Minimum Lines
const minLineNbaMap = { PTS: 8.5, REB: 5.5, AST: 2.5, '3PM': 1.5, PRA: 12.5, PR: 10.5, PA: 10.5, RA: 6.5, BLK: 0.5, STL: 0.5 };
const tryLineNba = (dirTry, targetVal, tierKind, minH, maxH) => {
if (isSoftRiskAlt && tierKind !== 'alt_floor') return;
const ln = snapHalfLineV107(targetVal, 1, dirTry);
const floorMin = minLineNbaMap[mKey] || 0.5;
if (ln < floorMin) return;
// v11.3.13 Hard Foul-Risk Alt-Floor Gate: block foul-prone players unless pinned or empirical P25 >= line + 1.0!
if (isFoulProneNba && dirTry === 'OVER' && !isUserPinned) {
if (mKey === 'REB') return;
if (isAltFloor && p25 < ln + 1.0) return;
}
// v11.3.14 Balanced P25 Floor Gate: strict only on safe low-odd tickets (<= +800); otherwise P25 gives soft quality bonus
if (isAltFloor && dirTry === 'OVER' && tierKind === 'alt_floor' && (intent.targetOdd || 1500) <= 800) {
const p25ReqTol = ['PR', 'PRA', 'PA'].includes(mKey) && !isTier1Nba ? 0.2 : 0.8;
if (p25 < ln - p25ReqTol) return;
}
// v11.3.14 Balanced Non-Tier-1 P+R Cap: only cap low/mid-projection players (mu < 21.5) at 18.5; allow 22+ proj bigs/wings natural 12-20% cushions
if (mKey === 'PR' && dirTry === 'OVER' && ln > 18.5 && !isTier1Nba && !isUserPinned && mu < 21.5) return;
// v11.3.13 Lotto P80 Guards: cap REB <= 12.5 (blocks Giannis 16.5 REB) & block >=24.5 PTS/PA/PR on non-Tier-1 role players without star OUT!
if (isCeilingMode && dirTry === 'OVER') {
if (mKey === 'REB' && ln > 12.5) return;
if (!isTier1Nba && ['PTS', 'PA', 'PR'].includes(mKey) && ln >= 24.5 && teamOutCountNba < 2 && !isUserPinned) return;
}
// v11.3.13 Big Man High-PTS Free-Throw Floor
if (mKey === 'PTS' && dirTry === 'OVER' && ln >= 16.5 && (/^(C|PF)$/i.test(p.pos || '') || archetype === 'GLASS_BIG') && Number(p.baseFta || 0) > 0 && Number(p.baseFta || 0) < 4.0) return;
// v11.3.13 Strict Pure AST Guard
if (mKey === 'AST' && dirTry === 'OVER') {
if (ln >= 4.5 && (!isTrueCreatorNba || (isScoreFirstGuardNba && pAstMean < 7.5))) return;
if (ln >= 3.5 && isScoreFirstGuardNba && pAstMean < 6.5) return;
}
// v11.3.13 3PM Quality & Ceiling Cap (clean <= 3.5 3PM, strong shooters welcomed!)
if (mKey === '3PM' && dirTry === 'OVER') {
if (ln > 3.5) return;
if (ln >= 2.5 && ((Number(p.threePct || 0) > 0 && Number(p.threePct || 0) < 0.355) || mu < 2.5)) return;
}
if (dirTry === 'OVER' && tierKind === 'alt_floor' && ln > mu - 0.75) return;
if (dirTry === 'OVER' && tierKind === 'anchor' && ln > mu - 0.35) return;
if (dirTry === 'OVER' && tierKind === 'stretch' && ln > p80 + 0.01) return;
if (dirTry === 'UNDER' && ln < mu + 0.35) return;
// v11.3.15 Half-Point Hook Guard for Star-Gravity Low-Usage Wings (25.0% standard; 14.5% in isolated Long Alt-Floor branch)
const teamStarsChkV1137 = healthyHighUsgStarsByTeam[pTeam] || 0;
const starGravStrictV1137 = (dirTry === 'OVER' && teamStarsChkV1137 >= 2 && (archetype === 'GLUE_WING' || pPtsMean <= 13.8) && ['PTS', 'PRA', 'PA', 'PR'].includes(mKey));
const rawCushChkV1137 = mu > 0 ? ((mu - ln) / mu) * 100 : 0;
const starGravMinCush = isLongAltFloor ? 14.5 : 25.0;
if (starGravStrictV1137 && rawCushChkV1137 < starGravMinCush) return;
const hp = evalHitPctFromStatV105(st, dirTry, ln, mKey);
if (!hp || hp < minH || hp > maxH) return;

// Standardized IQR cushion + Empirical P25 safety bonus
const zCush = clamp((dirTry === 'OVER' ? (mu - ln) : (ln - mu)) / sdEst, -0.5, 2.2) * 11.0;
const floorSafeBonus = (dirTry === 'OVER' && p25 >= ln) ? 6.5 : ((dirTry === 'OVER' && p20 >= ln) || (dirTry === 'UNDER' && p80 <= ln) ? 5.5 : 0);

// Smart Role-Archetype Market Bonus (v11.3.13: Clean PA/PTS/3PM/Tier-1 PR, capped non-Tier-1 PR, no unfair 3PM penalty!)
const teamStarsHealthy = healthyHighUsgStarsByTeam[pTeam] || 0;
const hitStarGravity = (dirTry === 'OVER' && teamStarsHealthy >= 2 && (archetype === 'GLUE_WING' || pPtsMean <= 13.8));
let roleBonus = (mKey === 'PA') ? 7.8 : (mKey === 'PR' ? (isTier1Nba ? 7.2 : 3.8) : (['PRA', 'RA'].includes(mKey) ? 5.0 : (mKey === 'PTS' ? 4.4 : (mKey === '3PM' ? 4.2 : (mKey === 'REB' || mKey === 'AST' ? 2.8 : 0.8)))));
if (isScoreFirstGuardNba) {
if (mKey === 'PA') roleBonus += 5.0;
else if (mKey === 'PTS' || mKey === 'PRA') roleBonus += 2.5;
else if (mKey === 'AST') roleBonus -= 7.0;
} else if (archetype === 'GLUE_WING') {
if (hitStarGravity) {
if (mKey === 'PR' || mKey === 'RA') roleBonus += 2.5;
else if (mKey === 'PTS') roleBonus -= 7.5;
else if (['PRA', 'PA'].includes(mKey)) roleBonus -= 4.0;
} else {
if (['PR', 'PRA', 'RA'].includes(mKey)) roleBonus += 4.5;
else if (mKey === 'PTS') roleBonus -= 4.0;
}
} else if (hitStarGravity && ['PTS', 'PRA', 'PA', 'PR'].includes(mKey)) {
roleBonus -= (mKey === 'PTS' ? 6.0 : 3.5);
} else if (archetype === 'PLAYMAKER') {
if (mKey === 'PA') roleBonus += 5.5;
else if (mKey === 'AST') roleBonus += 3.5;
else if (mKey === 'PRA') roleBonus += 2.5;
} else if (archetype === 'GLASS_BIG') {
if (mKey === 'PR') roleBonus += (isTier1Nba ? 5.5 : 2.5);
else if (mKey === 'REB' && isEliteGlassBigNba) roleBonus += 4.5;
else if (mKey === 'PTS') roleBonus += 2.0;
} else if (archetype === 'SHOOTER' && mKey === '3PM') {
roleBonus += 3.5;
}
// v11.3.13: Clean volume 3PM Over (8/8 validated) gets boosted instead of penalized!
if (mKey === '3PM' && dirTry === 'OVER') {
const tpaVal = Number(p.baseTpa || 0);
const tPctVal = Number(p.threePct || 0);
if (mu >= 2.2 && (tpaVal === 0 || tpaVal >= 5.5) && (tPctVal === 0 || tPctVal >= 0.355)) roleBonus += 2.5;
}
const targetOddRef = Number(intent.targetOdd) || 1500;
const idealAltHpNba = isLongAltFloor ? 68.0 : (targetOddRef <= 800 ? 75.0 : (targetOddRef <= 2000 ? 69.5 : 65.5));
const sweetAltBonus = tierKind === 'alt_floor' ? Math.max(0, 7.5 - Math.abs(hp - idealAltHpNba) * 0.55) : 0;

// v11.3.13 Calibrated Ceiling Score for P80 Mode (prioritizes high-volume 3PM & true creator AST, caps fragile REB!)
let finalQuality;
if (isCeilingMode && tierKind === 'stretch') {
const paceCeilBonus = simTotG >= 228 ? 10 : (simTotG >= 222 ? 6 : (simTotG >= 218 ? 2 : -4));
const defCeilBonus = oppDef <= 0.98 ? 7 : (oppDef <= 1.00 ? 3 : -5);
const closeGameBonus = boPct <= 21 ? 6 : (boPct <= 25 ? 2 : -5);
const sweetCeilHit = Math.max(0, 14.0 - Math.abs(hp - 40.5) * 1.15);
const starMinBonus = (p.projMin >= 33 ? 9 : (p.projMin >= 30 ? 5 : 1));
const upsideMargin = (p80 - ln) >= 0.8 ? 5 : 1;
const ceilMktEdge = (mKey === '3PM' && (Number(p.baseTpa || 0) >= 6.5 || mu >= 2.6)) ? 8.0
: (mKey === 'AST' && isTrueCreatorNba && pAstMean >= 6.6 ? 7.0 : (mKey === 'REB' ? -3.0 : (isTier1Nba ? 3.0 : -2.0)));
finalQuality = 42 + sweetCeilHit + paceCeilBonus + defCeilBonus + closeGameBonus + starMinBonus + upsideMargin + ceilMktEdge + roleBonus * 0.55;
} else {
finalQuality = hp * 0.65 + (p.projMin >= 30 ? 7 : (p.projMin >= 25 ? 4 : 1)) + roleBonus + sweetAltBonus + zCush + floorSafeBonus;
}
const archNote = hitStarGravity && ['PTS', 'PR', 'PRA', 'PA'].includes(mKey)
? ' · ⚠️ 2 sao hút bóng (Star Gravity)'
: (isScoreFirstGuardNba && mKey === 'PA' ? ' · ghi điểm+chuyền (PA)' : (archetype === 'GLUE_WING' && ['PR', 'PRA'].includes(mKey) ? ' · combo chống tịt điểm' : (archetype === 'PLAYMAKER' && mKey === 'AST' ? ' · nhạc trưởng thuần' : (mKey === '3PM' && archetype === 'SHOOTER' ? ' · tay ném 3 ổn định' : ''))));
pushRung(mKey, dirTry, ln, st, hp, tierKind,
`Proj ${mu} · ${p.projMin}p (P25: ${p25} · P20–P80: ${p20}–${p80})${archNote}${isFoulProneNba ? ' · lưu ý Foul Risk' : ''}`,
finalQuality);
};

if (intent.dir !== 'UNDER') {
if (isAltFloor) {
if (isLongAltFloor) {
// v11.3.15 Long Alt-Floor (-180 to -320 => Sim 62.0%–74.5%): zero -379 juice & zero P80 stretch!
tryLineNba('OVER', mu * 0.74, 'alt_floor', 62.0, 74.5);
tryLineNba('OVER', mu * 0.79, 'alt_floor', 62.0, 74.5);
tryLineNba('OVER', mu * 0.84, 'alt_floor', 62.0, 74.5);
tryLineNba('OVER', mu * 0.88, 'alt_floor', 62.0, 74.5);
} else {
// v11.3.14 Balanced 3-rung Alt-Floor ladder (prevents -700/-1100 juice traps on +1.5k/+2.5k SGP+)
const maxAltHitNba = (intent.targetOdd || 1500) <= 800 ? 84.0 : 78.0;
tryLineNba('OVER', mu * 0.74, 'alt_floor', 67.5, maxAltHitNba);
tryLineNba('OVER', mu * 0.81, 'alt_floor', 62.0, 75.5);
tryLineNba('OVER', mu * 0.86, 'alt_floor', 57.5, 70.5);
}
}
if (!isCeilingMode) {
if (isLongAltFloor) {
tryLineNba('OVER', mu * 0.90, 'anchor', 62.0, 74.5);
} else {
tryLineNba('OVER', mu * 0.90, 'anchor', 54.0, 69.0);
}
}
if (wantHighOdd && !isLongAltFloor) {
// v11.3.12 Sweet-spot P65-P75 ceiling rungs (34–48% real hit rate -> ~+6.5k to +9.5k on 5 legs!)
tryLineNba('OVER', (mu + p80) * 0.50, 'stretch', 35.0, 50.0);
if (isCeilingMode) {
tryLineNba('OVER', mu + (p80 - mu) * 0.65, 'stretch', 32.0, 44.0);
} else if (!isAltFloor && (intent.targetOdd || 0) >= 6000 && ['PTS', '3PM', 'REB', 'AST'].includes(mKey)) {
tryLineNba('OVER', p80 - 0.1, 'stretch', 28.0, 39.0);
}
}
}
if (intent.dir === 'UNDER' || intent.dir === 'MIX') {
tryLineNba('UNDER', mu * 1.12, 'anchor', 56.0, 74.0);
}
});
});
});

return { workingGames, skippedStarted, cands, totalCandsByGame, rejectedNotes };
}

// Helper: choose exact K cleanest games when user asks "lựa 2 trận bất kì" / maxGames
// v11.3.15: Over/Under Script-Aligned Pace Filter + Two-Team Depth Reward + Blowout Guard + Cumulative Rotation
function selectScopedGamesV113(workingGames, cands, maxGames, rerollOffset = 0, intent = null, sp = 'NBA', gameUseCount = null) {
if (!maxGames || workingGames.length <= maxGames) return workingGames;
const isLongAltFloor = isLongAltFloorIntentV113(intent);
const isPureUnderScript = !!(intent && intent.dir === 'UNDER' && (sp === 'NBA' || sp === 'NFL'));
const isPureOverAltFloor = !!(intent && intent.altFloorMode && intent.dir !== 'UNDER' && (sp === 'NBA' || sp === 'NFL'));
const isStrictAuto = !(intent && intent.gameKeys && intent.gameKeys.length);

const scoreOneGame = (gm) => {
const gCands = cands.filter(c => c.gameKey === gm.gameKey);
const uniqP = new Map();
gCands.forEach(c => {
const pk = normStr(c.player);
if (!uniqP.has(pk) || c.projScore > uniqP.get(pk).projScore) uniqP.set(pk, c);
});
const topArr = [...uniqP.values()].sort((a, b) => b.projScore - a.projScore);
const awayDepth = topArr.filter(x => x.side === 'away').length;
const homeDepth = topArr.filter(x => x.side === 'home').length;
const minSideDepth = Math.min(awayDepth, homeDepth);
const coreStartersCnt = topArr.filter(x => x.starter && (x.projMin || 0) >= 27.0).length;
const topSum = topArr.slice(0, isLongAltFloor ? 10 : 8).reduce((s, x) => s + x.projScore, 0);
const boPct = Number(gm.blowoutPct || 20);
const spreadAbs = Math.abs((Number(gm.avgAway) || 0) - (Number(gm.avgHome) || 0));
const simTot = Number(gm.avgTotal) || (Number(gm.avgAway || 0) + Number(gm.avgHome || 0));

// Detect asymmetric thin-roster chaos (e.g., HOU 0 OUT vs MEM 5 OUT)
const awayOuts = gm.outCountAway !== undefined
? Number(gm.outCountAway)
: (gm.players || []).filter(p => p && p.status === 'OUT' && p.side === 'away').length;
const homeOuts = gm.outCountHome !== undefined
? Number(gm.outCountHome)
: (gm.players || []).filter(p => p && p.status === 'OUT' && p.side === 'home').length;
const maxOutSide = Math.max(awayOuts, homeOuts);
const outAsym = Math.abs(awayOuts - homeOuts);
const thinChaosPen = (sp === 'NBA')
? ((maxOutSide >= 5 && outAsym >= 3) ? 26 : (maxOutSide >= 5 ? 14 : (maxOutSide >= 4 && outAsym >= 3 ? 10 : 0)))
: 0;

const boPen = boPct * 2.4 + Math.max(0, spreadAbs - 5.5) * 4.2;
// v11.3.15 Over/Under Pace Alignment: Pure Player Over Alt-Floor rewards fast competitive shootouts; slow-pace filter runs ONLY on Pure Under!
let paceScore = 0;
if (isPureUnderScript && simTot > 0) {
paceScore = (sp === 'NBA')
? (simTot >= 212 && simTot <= 228 ? 18 : (simTot > 228 && simTot <= 233 ? 6 : (simTot > 233 ? -12 : -4)))
: (simTot <= 43 ? 14 : (simTot <= 46 ? 5 : -10));
} else if (isPureOverAltFloor && simTot > 0) {
paceScore = (sp === 'NBA')
? (simTot >= 230 ? 18 : (simTot >= 224 ? 12 : (simTot >= 218 ? 4 : -8)))
: (simTot >= 47 ? 15 : (simTot >= 43 ? 7 : -6));
}
const twoTeamDepthBonus = isPureOverAltFloor
? (Math.min(6, minSideDepth) * (isLongAltFloor ? 11 : 5) - (isLongAltFloor && minSideDepth < 3 ? 22 : 0))
: 0;
const score = Math.min(10, coreStartersCnt) * 14 + Math.min(12, topArr.length) * 6 + topSum * 0.28 + (gm.has13Box ? 12 : 0) + paceScore + twoTeamDepthBonus - boPen - thinChaosPen;
const isCleanCompetitive = (sp === 'NBA') ? (boPct < 28.0 && spreadAbs < 9.5) : (boPct < 30.0);
return { gm, score, depth: topArr.length, minSideDepth, isCleanCompetitive };
};

let scored = workingGames.map(scoreOneGame).sort((a, b) => b.score - a.score);
const minReqDepth = isLongAltFloor
? Math.max(8, Number(intent && intent.legsPerGameMin) || 7)
: Math.max(4, Number(intent && intent.legsPerGameMin) || 3);
const enoughDepthGames = scored.filter(x => x.depth >= minReqDepth && (!isLongAltFloor || x.minSideDepth >= 3));
if (enoughDepthGames.length >= maxGames) scored = enoughDepthGames;
if (isStrictAuto && (isPureUnderScript || isPureOverAltFloor)) {
const cleanOnly = scored.filter(x => x.isCleanCompetitive && x.depth >= Math.max(isLongAltFloor ? 8 : 5, minReqDepth));
if (cleanOnly.length >= maxGames) scored = cleanOnly;
}

const poolG = scored.slice(0, Math.min(scored.length, Math.max(maxGames + 4, 8))).map(x => x.gm);
const rawCombos = [];
const bt = (start, acc) => {
if (acc.length === maxGames) { rawCombos.push([...acc]); return; }
for (let i = start; i < poolG.length; i++) {
acc.push(poolG[i]);
bt(i + 1, acc);
acc.pop();
if (rawCombos.length >= 28) return;
}
};
bt(0, []);
if (!rawCombos.length) return scored.slice(0, maxGames).map(x => x.gm);

// v11.3.13 Cumulative Game-Usage Balancing: rotates cleanly across ALL competitive games before any game repeats!
const orderedCombos = [];
const remaining = [...rawCombos];
const cumUse = Object.assign({}, gameUseCount || {});
const lastUsedKeys = new Set();
while (remaining.length > 0 && orderedCombos.length < 24) {
let bestIdx = 0;
let bestCost = 1e9;
for (let i = 0; i < remaining.length; i++) {
const combo = remaining[i];
const ov = combo.filter(g => lastUsedKeys.has(g.gameKey)).length;
const sumUse = combo.reduce((s, g) => s + (cumUse[g.gameKey] || 0), 0);
const maxUse = combo.reduce((m, g) => Math.max(m, (cumUse[g.gameKey] || 0)), 0);
const cost = sumUse * 100 + maxUse * 40 + ov * 25 + i * 0.1;
if (cost < bestCost) {
bestCost = cost;
bestIdx = i;
}
}
const pickedCombo = remaining.splice(bestIdx, 1)[0];
orderedCombos.push(pickedCombo);
lastUsedKeys.clear();
pickedCombo.forEach(g => {
lastUsedKeys.add(g.gameKey);
cumUse[g.gameKey] = (cumUse[g.gameKey] || 0) + 1;
});
}
return orderedCombos[rerollOffset % orderedCombos.length];
}

// Assemble Parlay Card STRICTLY PROJECTION-FIRST (v11.3.13 Anti-Under-Suicide + Canonical Alt-Floor + 3-4 Legs/Game + Deep-Dog Cap + Lotto Cooldown)
function assembleProjectionFirstCardV113(poolObj, sp, intent, rerollOffset = 0, legSwaps = {}, historyCtx = null) {
const { workingGames, skippedStarted, cands, totalCandsByGame = {} } = poolObj;
if (!workingGames.length || !cands.length) return null;
const histGameUse = (historyCtx && historyCtx.gameUseCount) ? historyCtx.gameUseCount : null;
const histCeilCooldown = (historyCtx && historyCtx.recentCeilingPlayers instanceof Set) ? historyCtx.recentCeilingPlayers : new Set();

const targetOdd = Math.max(200, Number(intent.targetOdd) || 1500);
const targetDec = 1 + targetOdd / 100;
const reqMkts = (intent.markets && intent.markets.length) ? intent.markets : [];
const userExplicit3pm = /\b(3pm|threes?|3\s*pointers?|ba diem|3 diem)\b/.test(normStr(intent.rawPrompt || ''));

// Step 1: Strictly enforce maxGames / singleGameOnly BEFORE selecting legs!
const effectiveMaxGames = intent.singleGameOnly ? 1 : (Number(intent.maxGames) || 0);
const selectedGames = effectiveMaxGames > 0
? selectScopedGamesV113(workingGames, cands, effectiveMaxGames, rerollOffset, intent, sp, histGameUse)
: workingGames;
const allowedGameKeys = new Set(selectedGames.map(g => g.gameKey));
const scopedCands = cands.filter(c => allowedGameKeys.has(c.gameKey));
if (!scopedCands.length) return null;
const nGames = selectedGames.length;

const byPlayerAllRungs = new Map();
scopedCands.forEach(c => {
const pk = `${c.gameKey}::${normStr(c.player)}`;
if (!byPlayerAllRungs.has(pk)) byPlayerAllRungs.set(pk, []);
byPlayerAllRungs.get(pk).push(c);
});

const isLongAltFloor = isLongAltFloorIntentV113(intent);
const isAltFloorSgpMode = !!(intent.altFloorMode || intent.unlimitedLegs || (Number(intent.legCount) || 0) >= 11 || (Number(intent.legCountMax) || 0) >= 12);
let chosen = [];
let underTotalAutoBlocked = false;

if (isAltFloorSgpMode) {
// =========================================================================
// MODE A: SMART ALT-FLOOR SGP+ BUILDER (v11.3.15)
// - Standard 6-8 leg (~2.5k) preset isolated intact (3-4 legs/game)
// - Isolated Long Alt-Floor branch (isLongAltFloor): 7-10 legs/game (15-20 legs/2 games),
//   strict -180..-320 (Sim 62.0%–74.5%) floor band, balanced two-team picker, runs to +10,000!
// =========================================================================
const minPerGameReq = Number(intent.legsPerGameMin) || (isLongAltFloor ? 7 : 3);
const maxPerGameReq = Number(intent.legsPerGameMax) || (isLongAltFloor ? 10 : 4);
const explicitN = (Number(intent.legCount) || 0) >= 4 ? Number(intent.legCount) : 0;
const totalRangeMin = Number(intent.legCountMin) || (isLongAltFloor ? Math.min(nGames * maxPerGameReq, Math.max(15, nGames * minPerGameReq)) : (minPerGameReq * nGames));
const totalRangeMax = Number(intent.legCountMax) || 0;
const maxTotalLegs = explicitN > 0
? Math.min(isLongAltFloor ? 24 : 18, explicitN)
: (isLongAltFloor
? Math.min(24, totalRangeMax > 0 ? totalRangeMax : Math.max(minPerGameReq * nGames, nGames * maxPerGameReq))
: (intent.wantAllLegs ? Math.min(16, nGames * 6) : Math.min(16, Math.max(minPerGameReq * nGames, nGames * maxPerGameReq))));
const perGameTargetDec = Math.pow(targetDec, 1 / Math.max(1, nGames));
const estTargetLegsTotal = explicitN || (isLongAltFloor
? Math.min(maxTotalLegs, Math.max(totalRangeMin, Math.round(((minPerGameReq + maxPerGameReq) / 2) * nGames)))
: Math.max(minPerGameReq * nGames, Math.round(((minPerGameReq + maxPerGameReq) / 2) * nGames)));
const rawLegDecNeed = Math.pow(Math.max(2.0, targetDec * (isLongAltFloor ? 1.85 : 1.45)), 1 / Math.max(3, estTargetLegsTotal));
const idealAltHitPct = isLongAltFloor
? clamp((1 / rawLegDecNeed) * 100 - 1.5, 64.0, 71.5)
: clamp((1 / rawLegDecNeed) * 100 - 2.5, 58.0, 76.0);
const gamePlanMap = new Map();

selectedGames.forEach((gm) => {
const gk = gm.gameKey;
const gCands = scopedCands.filter(c => c.gameKey === gk);
const gPlayerMap = new Map();
gCands.forEach(c => {
const pk = normStr(c.player);
if (!gPlayerMap.has(pk)) gPlayerMap.set(pk, []);
gPlayerMap.get(pk).push(c);
});

// Sort each player's rungs cleanly aligned to target Odd (never auto-defaulting to -900/-1100 on +2.5k!)
const rankRungsForPlayer = (arr) => [...arr].sort((a, b) => {
const tA = a.tierKind === 'alt_floor' ? 14 : (a.tierKind === 'anchor' ? 11 : -20);
const tB = b.tierKind === 'alt_floor' ? 14 : (b.tierKind === 'anchor' ? 11 : -20);
const sweetA = -Math.abs((a.hitPct || 68) - idealAltHitPct) * 0.55;
const sweetB = -Math.abs((b.hitPct || 68) - idealAltHitPct) * 0.55;
return (b.projScore + tB + sweetB) - (a.projScore + tA + sweetA);
});

const playerEntries = [];
gPlayerMap.forEach((arr, pk) => {
const ranked = rankRungsForPlayer(arr);
playerEntries.push({ pk, side: ranked[0].side, teamAbbr: ranked[0].teamAbbr, best: ranked[0], rungs: ranked, isUserPinned: ranked[0].isUserPinned });
});

const awayEntries = playerEntries.filter(x => x.side === 'away').sort((a, b) => b.best.projScore - a.best.projScore);
const homeEntries = playerEntries.filter(x => x.side === 'home').sort((a, b) => b.best.projScore - a.best.projScore);
const interleavedEntries = [];
const maxLenSide = Math.max(awayEntries.length, homeEntries.length);
for (let i = 0; i < maxLenSide; i++) {
if (awayEntries[i]) interleavedEntries.push(awayEntries[i]);
if (homeEntries[i]) interleavedEntries.push(homeEntries[i]);
}
interleavedEntries.sort((a, b) => (b.isUserPinned ? 1 : 0) - (a.isUserPinned ? 1 : 0));

const gTotals = totalCandsByGame[gk] || [];
let totalLeg = null;
// v11.3.13 HARD ANTI-SCRIPT-SUICIDE LOCK: NEVER attach GAME_TOTAL UNDER to a game block stacked with >=3 Player Overs!
if (intent.includeUnderTotal && gTotals.length) {
if (intent.dir === 'UNDER') {
const safeT = gTotals.find(t => t.tierKind === 'total_safe');
const altT = gTotals.find(t => t.tierKind === 'total_alt');
const isFastG = (sp === 'NBA' && Number(gm.avgTotal || 0) >= 224) || (sp === 'NFL' && Number(gm.avgTotal || 0) >= 46);
totalLeg = (isFastG && safeT) ? safeT : (altT || safeT || gTotals[0]);
} else {
underTotalAutoBlocked = true;
}
}

const gPicked = [];
const gUsedPlayers = new Set();
const sideCountG = { away: 0, home: 0 };
const mktCountG = { '3PM': 0, REB: 0, AST: 0 };
const rebByTeamG = {};
const astByTeamG = {};
const ptsByTeamG = {};
const dogOversByTeamG = {};
const astTeamsG = new Set();
// v11.3.10 NFL Cannibalization trackers (blocks TE/TE, 2 RB rush, >2 rec Overs per team)
const nflTeRecByTeamG = {};
const nflRbRushByTeamG = {};
const nflRecByTeamG = {};

const selectSmartRungForEntry = (entry) => {
const tm = entry.teamAbbr || '';
const hasTeamAst = astTeamsG.has(tm);
const teamRebUsed = rebByTeamG[tm] || 0;
const teamAstUsed = astByTeamG[tm] || 0;
const teamPtsUsed = ptsByTeamG[tm] || 0;
const max3pmGame = userExplicit3pm ? 99 : (isLongAltFloor ? 3 : 2);
const maxDogOversTeam = isLongAltFloor ? 5 : 1;
const maxRebTeam = isLongAltFloor ? 2 : 1;
const maxRebGame = isLongAltFloor ? 3 : 2;
const maxAstTeam = isLongAltFloor ? 2 : 1;
const maxAstGame = isLongAltFloor ? 3 : 2;
const maxPtsTeamUnder = totalLeg ? 3 : 5;

let bestCand = null;
let bestEffScore = -1e9;
for (const r of entry.rungs) {
if (r.tierKind === 'stretch') continue;
// v11.3.15 Long Alt-Floor strict -180 to -320 (Sim 62.0%–74.5%) floor lock
if (isLongAltFloor && (r.hitPct < 62.0 || r.hitPct > 74.5)) continue;
// Hard Smart Caps inside game (NBA v11.3.15: Deep-Underdog <=1 standard, up to 5 in Long Alt-Floor for two-team balance!)
if (sp === 'NBA' && r.dir === 'OVER' && r.isDeepUnderdog && (dogOversByTeamG[tm] || 0) >= maxDogOversTeam && !r.isUserPinned) continue;
if (sp === 'NBA' && r.metric === '3PM' && mktCountG['3PM'] >= max3pmGame) continue;
if (sp === 'NBA' && r.metric === 'REB' && (teamRebUsed >= maxRebTeam || mktCountG.REB >= maxRebGame)) continue;
if (sp === 'NBA' && r.metric === 'AST' && (teamAstUsed >= maxAstTeam || mktCountG.AST >= maxAstGame)) continue;
// Hard Cannibalization Caps inside game (NFL v11.3.10)
if (sp === 'NFL' && r.dir === 'OVER') {
const npR = normNflPos(r.pos);
const isRecM = (r.metric === 'REC_YDS' || r.metric === 'REC');
const isRushM = (r.metric === 'RUSH_YDS' || r.metric === 'RUSH_REC_YDS' || r.metric === 'RUSH_ATT');
if (npR === 'TE' && isRecM && (nflTeRecByTeamG[tm] || 0) >= 1) continue;
if (npR === 'RB' && isRushM && (nflRbRushByTeamG[tm] || 0) >= 1) continue;
if (isRecM && (nflRecByTeamG[tm] || 0) >= 2) continue;
}

let sc = r.projScore + (r.tierKind === 'alt_floor' ? 14 : 11) - Math.abs((r.hitPct || 68) - idealAltHitPct) * 0.55;
// Positive Playmaker AST -> Teammate PTS/PR synergy
if (sp === 'NBA' && hasTeamAst && ['PTS', 'PR', 'PRA', '3PM'].includes(r.metric)) sc += 4.5;
// Under-Total balance: if team already has 3+ pure PTS legs, nudge next player to AST/REB/PR
if (sp === 'NBA' && totalLeg && r.metric === 'PTS' && teamPtsUsed >= maxPtsTeamUnder) sc -= 5.0;
if (sc > bestEffScore) {
bestEffScore = sc;
bestCand = r;
}
}
return bestCand;
};

const recordLegInGame = (lg) => {
gPicked.push(lg);
gUsedPlayers.add(normStr(lg.player));
if (lg.side === 'away' || lg.side === 'home') sideCountG[lg.side] = (sideCountG[lg.side] || 0) + 1;
if (lg.metric === '3PM') mktCountG['3PM'] = (mktCountG['3PM'] || 0) + 1;
if (lg.metric === 'REB') {
mktCountG.REB = (mktCountG.REB || 0) + 1;
rebByTeamG[lg.teamAbbr] = (rebByTeamG[lg.teamAbbr] || 0) + 1;
}
if (lg.metric === 'PTS') ptsByTeamG[lg.teamAbbr] = (ptsByTeamG[lg.teamAbbr] || 0) + 1;
if (sp === 'NBA' && lg.dir === 'OVER' && lg.isDeepUnderdog) dogOversByTeamG[lg.teamAbbr] = (dogOversByTeamG[lg.teamAbbr] || 0) + 1;
if (lg.metric === 'AST') {
astTeamsG.add(lg.teamAbbr);
mktCountG.AST = (mktCountG.AST || 0) + 1;
astByTeamG[lg.teamAbbr] = (astByTeamG[lg.teamAbbr] || 0) + 1;
}
if (sp === 'NFL' && lg.dir === 'OVER') {
const npL = normNflPos(lg.pos);
const isRecL = (lg.metric === 'REC_YDS' || lg.metric === 'REC');
const isRushL = (lg.metric === 'RUSH_YDS' || lg.metric === 'RUSH_REC_YDS' || lg.metric === 'RUSH_ATT');
if (npL === 'TE' && isRecL) nflTeRecByTeamG[lg.teamAbbr] = (nflTeRecByTeamG[lg.teamAbbr] || 0) + 1;
if (npL === 'RB' && isRushL) nflRbRushByTeamG[lg.teamAbbr] = (nflRbRushByTeamG[lg.teamAbbr] || 0) + 1;
if (isRecL) nflRecByTeamG[lg.teamAbbr] = (nflRecByTeamG[lg.teamAbbr] || 0) + 1;
}
};

const perGameCap = explicitN > 0
? Math.ceil(explicitN / Math.max(1, nGames))
: (isLongAltFloor ? maxPerGameReq : (intent.wantAllLegs ? 6 : maxPerGameReq));
const playerSlotCap = totalLeg ? Math.max(2, perGameCap - 1) : perGameCap;

// v11.3.15 Two-Team Balanced Picker: always fills the team with fewer legs first (4-5 per side)
const pickNextBalancedEntry = () => {
const pinnedAvail = interleavedEntries.filter(e => e.isUserPinned && !gUsedPlayers.has(e.pk));
for (const ent of pinnedAvail) {
const lg = selectSmartRungForEntry(ent);
if (lg) return { entry: ent, leg: lg };
}
const preferAway = (sideCountG.away || 0) <= (sideCountG.home || 0);
const primarySide = preferAway ? 'away' : 'home';
const secondarySide = preferAway ? 'home' : 'away';
const sideOrder = [primarySide, secondarySide];
for (const sd of sideOrder) {
const listSd = sd === 'away' ? awayEntries : homeEntries;
for (const ent of listSd) {
if (gUsedPlayers.has(ent.pk)) continue;
const lg = selectSmartRungForEntry(ent);
if (lg) return { entry: ent, leg: lg };
}
}
return null;
};

if (isLongAltFloor) {
for (let slotI = 0; slotI < playerSlotCap; slotI++) {
if (gPicked.length >= playerSlotCap) break;
const nextPair = pickNextBalancedEntry();
if (!nextPair) break;
recordLegInGame(nextPair.leg);
const testLegs = totalLeg ? [...gPicked, totalLeg] : gPicked;
const gDecNow = estimateSingleGameSgpDecV113(testLegs, 'ask');
if (!explicitN && !intent.wantAllLegs && gPicked.length >= minPerGameReq && gDecNow >= perGameTargetDec * 0.96) {
break;
}
}
} else {
for (const entry of interleavedEntries) {
if (gPicked.length >= playerSlotCap) break;
if (gUsedPlayers.has(entry.pk)) continue;
const smartLg = selectSmartRungForEntry(entry);
if (!smartLg) continue;
recordLegInGame(smartLg);
const testLegs = totalLeg ? [...gPicked, totalLeg] : gPicked;
const gDecNow = estimateSingleGameSgpDecV113(testLegs, 'ask');
if (!explicitN && !intent.wantAllLegs && gPicked.length >= minPerGameReq && gDecNow >= perGameTargetDec * 0.94) {
break;
}
}
}
// Secondary anti-conflict check: never append Under Total if game already holds >=3 Player Overs!
const playerOverCountBlock = gPicked.filter(x => !x.isGameTotal && x.dir === 'OVER').length;
if (totalLeg && playerOverCountBlock < 3) {
gPicked.push(totalLeg);
} else if (totalLeg && playerOverCountBlock >= 3) {
underTotalAutoBlocked = true;
}
gamePlanMap.set(gk, { gm, legs: gPicked, entries: interleavedEntries, usedPlayers: gUsedPlayers, sideCountG, pickNextBalancedEntry, gTotals, selectSmartRungForEntry, mktCountG, rebByTeamG, astByTeamG, ptsByTeamG, dogOversByTeamG, astTeamsG, nflTeRecByTeamG, nflRbRushByTeamG, nflRecByTeamG, perGameCap });
});

const flattenPlans = () => selectedGames.flatMap(g => (gamePlanMap.get(g.gameKey)?.legs || []));
let curLegs = flattenPlans();
let curDec = estimateBookSgpDecV11(curLegs, 'ask');

// Calibration Pass 1: Add remaining clean distinct players using Smart Rung Selection (balanced 2 teams in Long Alt-Floor)
if (!explicitN && (curDec < targetDec * 0.94 || (isLongAltFloor && curLegs.length < totalRangeMin))) {
const maxPass1Iters = isLongAltFloor ? 28 : 16;
for (let guard = 0; guard < maxPass1Iters && (curDec < targetDec * 0.95 || (isLongAltFloor && curLegs.length < totalRangeMin)) && curLegs.length < maxTotalLegs; guard++) {
const candidatesG = selectedGames
.map(g => {
const pl = gamePlanMap.get(g.gameKey);
let nextEntry = null;
let nextLeg = null;
if (isLongAltFloor && pl.pickNextBalancedEntry) {
const bp = pl.pickNextBalancedEntry();
if (bp) { nextEntry = bp.entry; nextLeg = bp.leg; }
} else {
for (const ent of pl.entries) {
if (pl.usedPlayers.has(ent.pk)) continue;
const lgTry = pl.selectSmartRungForEntry(ent);
if (lgTry) { nextEntry = ent; nextLeg = lgTry; break; }
}
}
const decG = estimateSingleGameSgpDecV113(pl.legs, 'ask');
return { gk: g.gameKey, pl, nextEntry, nextLeg, decG };
})
.filter(x => x.nextEntry && x.nextLeg && x.pl.legs.length < (x.pl.perGameCap || (isLongAltFloor ? 10 : 4)))
.sort((a, b) => (isLongAltFloor ? (a.pl.legs.length - b.pl.legs.length || a.decG - b.decG) : (a.decG - b.decG)));
if (!candidatesG.length) break;
const pickG = candidatesG[0];
const nextLeg = pickG.nextLeg;
const totIdx = pickG.pl.legs.findIndex(x => x.isGameTotal);
if (totIdx >= 0) pickG.pl.legs.splice(totIdx, 0, nextLeg);
else pickG.pl.legs.push(nextLeg);
pickG.pl.usedPlayers.add(pickG.nextEntry.pk);
if (pickG.pl.sideCountG && (nextLeg.side === 'away' || nextLeg.side === 'home')) {
pickG.pl.sideCountG[nextLeg.side] = (pickG.pl.sideCountG[nextLeg.side] || 0) + 1;
}
if (nextLeg.metric === '3PM') pickG.pl.mktCountG['3PM'] = (pickG.pl.mktCountG['3PM'] || 0) + 1;
if (nextLeg.metric === 'REB') {
pickG.pl.mktCountG.REB = (pickG.pl.mktCountG.REB || 0) + 1;
pickG.pl.rebByTeamG[nextLeg.teamAbbr] = (pickG.pl.rebByTeamG[nextLeg.teamAbbr] || 0) + 1;
}
if (nextLeg.metric === 'PTS') pickG.pl.ptsByTeamG[nextLeg.teamAbbr] = (pickG.pl.ptsByTeamG[nextLeg.teamAbbr] || 0) + 1;
if (sp === 'NBA' && nextLeg.dir === 'OVER' && nextLeg.isDeepUnderdog) pickG.pl.dogOversByTeamG[nextLeg.teamAbbr] = (pickG.pl.dogOversByTeamG[nextLeg.teamAbbr] || 0) + 1;
if (nextLeg.metric === 'AST') {
pickG.pl.astTeamsG.add(nextLeg.teamAbbr);
pickG.pl.mktCountG.AST = (pickG.pl.mktCountG.AST || 0) + 1;
pickG.pl.astByTeamG[nextLeg.teamAbbr] = (pickG.pl.astByTeamG[nextLeg.teamAbbr] || 0) + 1;
}
if (sp === 'NFL' && nextLeg.dir === 'OVER') {
const npN = normNflPos(nextLeg.pos);
const isRecN = (nextLeg.metric === 'REC_YDS' || nextLeg.metric === 'REC');
const isRushN = (nextLeg.metric === 'RUSH_YDS' || nextLeg.metric === 'RUSH_REC_YDS' || nextLeg.metric === 'RUSH_ATT');
if (npN === 'TE' && isRecN) pickG.pl.nflTeRecByTeamG[nextLeg.teamAbbr] = (pickG.pl.nflTeRecByTeamG[nextLeg.teamAbbr] || 0) + 1;
if (npN === 'RB' && isRushN) pickG.pl.nflRbRushByTeamG[nextLeg.teamAbbr] = (pickG.pl.nflRbRushByTeamG[nextLeg.teamAbbr] || 0) + 1;
if (isRecN) pickG.pl.nflRecByTeamG[nextLeg.teamAbbr] = (pickG.pl.nflRecByTeamG[nextLeg.teamAbbr] || 0) + 1;
}
curLegs = flattenPlans();
curDec = estimateBookSgpDecV11(curLegs, 'ask');
}
}

// Calibration Pass 2 (v11.3.15 SENSIBLE ALT-FLOOR STEP-UP):
// Long Alt-Floor NEVER steps up into P80 stretch & stays strictly inside -180..-320 (Sim 62.0%–74.5%)!
if (curDec < targetDec * 0.90) {
const allowStretchStep = !isLongAltFloor && targetOdd >= 6000;
const minStepHitPct = isLongAltFloor ? 62.0 : 55.0;
for (let stepIter = 0; stepIter < (isLongAltFloor ? 24 : 18) && curDec < targetDec * 0.94; stepIter++) {
let bestMove = null;
let bestEff = -1e9;
const stretchCountNow = curLegs.filter(x => x.tierKind === 'stretch').length;
const maxStretchAllowed = allowStretchStep ? Math.max(1, Math.floor(curLegs.length * 0.16)) : 0;

selectedGames.forEach(g => {
const pl = gamePlanMap.get(g.gameKey);
for (let i = 0; i < pl.legs.length; i++) {
const lg = pl.legs[i];
if (lg.isGameTotal) {
const playerOverCntG = pl.legs.filter(x => !x.isGameTotal && x.dir === 'OVER').length;
const nextT = (pl.gTotals || [])
.filter(t => t.bookDec > lg.bookDec * 1.03 && !(t.tierKind === 'total_main' && (lg.isShootoutGame || playerOverCntG >= 3)))
.sort((a, b) => a.bookDec - b.bookDec)[0];
if (nextT) {
const gain = Math.log(nextT.bookDec / lg.bookDec);
const loss = Math.max(0.02, (lg.hitPct - nextT.hitPct) / 100);
const eff = (gain / loss) * (nextT.tierKind === 'total_main' ? 0.65 : 0.92);
if (eff > bestEff) { bestEff = eff; bestMove = { pl, idx: i, nextLg: nextT }; }
}
continue;
}
if (!isLongAltFloor && lg.starGravityCap) continue;
const pk = `${lg.gameKey}::${normStr(lg.player)}`;
const upRungs = (byPlayerAllRungs.get(pk) || [])
.filter(x => x.metric === lg.metric && x.dir === lg.dir && x.bookDec > lg.bookDec * 1.03)
.filter(x => (x.dir === 'UNDER' ? x.line >= x.mean + 0.4 : x.line <= x.mean - 0.5) && x.hitPct >= minStepHitPct && (!isLongAltFloor || x.hitPct <= 74.5))
.filter(x => !(isLongAltFloor && x.tierKind === 'stretch'))
.filter(x => !(x.tierKind === 'stretch' && stretchCountNow >= maxStretchAllowed))
.sort((a, b) => a.bookDec - b.bookDec);
if (!upRungs.length) continue;
const nxt = upRungs[0];
const gain = Math.log(nxt.bookDec / lg.bookDec);
const loss = Math.max(0.015, (lg.hitPct - nxt.hitPct) / 100);
const mktWeight = (lg.metric === '3PM' && !userExplicit3pm) ? 0.55 : (['PR', 'PRA', 'AST', 'REB'].includes(lg.metric) ? 1.12 : 1.0);
const tierWeight = nxt.tierKind === 'stretch' ? 0.62 : 1.0;
const eff = (gain / loss) * mktWeight * tierWeight;
if (eff > bestEff) { bestEff = eff; bestMove = { pl, idx: i, nextLg: nxt }; }
}
});
if (!bestMove) break;
bestMove.pl.legs[bestMove.idx] = bestMove.nextLg;
curLegs = flattenPlans();
curDec = estimateBookSgpDecV11(curLegs, 'ask');
}
}

// Calibration Pass 3: If overshot targetDec (> 1.35x) and dynamic, soften rungs (capped <= 74.5% / -320 in Long Alt-Floor!) or trim excess leg
if (!explicitN && !intent.wantAllLegs && curDec > targetDec * 1.35) {
const maxSoftHitPct = isLongAltFloor ? 74.5 : 95.0;
for (const g of selectedGames) {
if (curDec <= targetDec * 1.25) break;
const pl = gamePlanMap.get(g.gameKey);
for (let i = 0; i < pl.legs.length; i++) {
if (curDec <= targetDec * 1.25) break;
const lg = pl.legs[i];
if (lg.isGameTotal) {
const saferT = (pl.gTotals || []).find(t => t.hitPct > lg.hitPct + 2.0);
if (saferT) { pl.legs[i] = saferT; curLegs = flattenPlans(); curDec = estimateBookSgpDecV11(curLegs, 'ask'); }
continue;
}
const pk = `${lg.gameKey}::${normStr(lg.player)}`;
const saferR = (byPlayerAllRungs.get(pk) || [])
.filter(x => x.metric === lg.metric && x.dir === lg.dir && x.hitPct > lg.hitPct + 1.8 && x.hitPct <= maxSoftHitPct)
.sort((a, b) => isLongAltFloor ? (a.hitPct - b.hitPct) : (b.hitPct - a.hitPct))[0];
if (saferR) {
pl.legs[i] = saferR;
curLegs = flattenPlans();
curDec = estimateBookSgpDecV11(curLegs, 'ask');
}
}
}
const minTotalKeep = isLongAltFloor ? Math.min(curLegs.length, Math.max(totalRangeMin, nGames * minPerGameReq)) : (nGames * 3);
const minPerGameKeep = isLongAltFloor ? minPerGameReq : 5;
for (let guard = 0; guard < 10 && curDec > targetDec * 1.35 && curLegs.length > minTotalKeep; guard++) {
const highG = selectedGames
.map(g => {
const pl = gamePlanMap.get(g.gameKey);
const trimmable = pl.legs.map((x, idx) => ({ x, idx })).filter(o => !o.x.isGameTotal && !o.x.isUserPinned);
return { pl, decG: estimateSingleGameSgpDecV113(pl.legs, 'ask'), trimmable };
})
.filter(o => o.pl.legs.length > minPerGameKeep && o.trimmable.length > 0)
.sort((a, b) => b.decG - a.decG)[0];
if (!highG) break;
if (isLongAltFloor && highG.pl.sideCountG) {
const awC = highG.pl.sideCountG.away || 0;
const hmC = highG.pl.sideCountG.home || 0;
const heavySide = awC > hmC ? 'away' : (hmC > awC ? 'home' : '');
highG.trimmable.sort((a, b) => ((b.x.side === heavySide ? 1 : 0) - (a.x.side === heavySide ? 1 : 0)) || (a.x.projScore - b.x.projScore));
} else {
highG.trimmable.sort((a, b) => a.x.projScore - b.x.projScore);
}
const dropIdx = highG.trimmable[0].idx;
const dropSide = highG.trimmable[0].x.side;
const testArr = highG.pl.legs.filter((_, idx) => idx !== dropIdx);
const testAll = selectedGames.flatMap(g => g.gameKey === highG.pl.gm.gameKey ? testArr : gamePlanMap.get(g.gameKey).legs);
const testDec = estimateBookSgpDecV11(testAll, 'ask');
if (testDec < targetDec * 0.90) break;
highG.pl.legs.splice(dropIdx, 1);
if (highG.pl.sideCountG && (dropSide === 'away' || dropSide === 'home')) {
highG.pl.sideCountG[dropSide] = Math.max(0, (highG.pl.sideCountG[dropSide] || 0) - 1);
}
curLegs = flattenPlans();
curDec = testDec;
}
}

if (explicitN > 0 && curLegs.length > explicitN) {
curLegs = curLegs.slice(0, explicitN);
}
chosen = curLegs;
} else {
// =========================================================================
// MODE B: STANDARD PROJECTION-FIRST MODE (3–10 legs, smart caps + estBookDec)
// =========================================================================
let desiredLegs = Number(intent.legCount) || 0;
if (!desiredLegs) {
if (targetOdd <= 700) desiredLegs = Math.min(4, Math.max(3, nGames));
else if (targetOdd <= 2500) desiredLegs = 5;
else if (targetOdd <= 6500) desiredLegs = Math.min(7, Math.max(5, reqMkts.length || 5));
else desiredLegs = Math.min(9, Math.max(6, reqMkts.length || 7));
}

const isCeilingSlip = !!intent.ceilingMode;
const preferStretch = isCeilingSlip || targetOdd >= 3200;
const bestPerPlayer = new Map();
byPlayerAllRungs.forEach((arr, pk) => {
const poolUse = isCeilingSlip
? (arr.some(x => x.tierKind === 'stretch') ? arr.filter(x => x.tierKind === 'stretch') : arr)
: arr;
poolUse.sort((a, b) => {
const tierPrefA = preferStretch ? (a.tierKind === 'stretch' ? 12 : 0) : (a.tierKind === 'anchor' ? 5 : 0);
const tierPrefB = preferStretch ? (b.tierKind === 'stretch' ? 12 : 0) : (b.tierKind === 'anchor' ? 5 : 0);
return (b.projScore + tierPrefB) - (a.projScore + tierPrefA);
});
bestPerPlayer.set(pk, poolUse[0]);
});

// v11.3.13 Lotto P80 Cross-Reroll Player Cooldown: prioritize fresh players not seen in recent 2 ceiling slips!
let rankedPlayers = [...bestPerPlayer.values()].sort((a, b) => {
if (isCeilingSlip && histCeilCooldown.size) {
const aCd = histCeilCooldown.has(normStr(a.player)) ? 1 : 0;
const bCd = histCeilCooldown.has(normStr(b.player)) ? 1 : 0;
if (aCd !== bCd) return aCd - bCd;
}
return b.projScore - a.projScore;
});
if (rerollOffset > 0 && rankedPlayers.length > desiredLegs) {
const freshOnly = isCeilingSlip && histCeilCooldown.size
? rankedPlayers.filter(x => !histCeilCooldown.has(normStr(x.player)))
: [];
if (isCeilingSlip && freshOnly.length >= desiredLegs) {
rankedPlayers = [...freshOnly, ...rankedPlayers.filter(x => histCeilCooldown.has(normStr(x.player)))];
} else {
const sh = (rerollOffset * Math.min(5, desiredLegs)) % rankedPlayers.length;
rankedPlayers = [...rankedPlayers.slice(sh), ...rankedPlayers.slice(0, sh)];
}
}

const isLargeSlip = !!(intent.wantAllLegs || desiredLegs >= 10);
const usedPlayers = new Set();
const playerMetricsPicked = {};
const gameCnt = {};
const teamCnt = {};
const mktCnt = {};
const maxPerGame = nGames === 1 || isLargeSlip ? desiredLegs : (nGames >= desiredLegs ? 2 : Math.ceil(desiredLegs / Math.max(1, nGames)) + 1);
const maxSameTeamScoring = isLargeSlip ? 5 : 2;
const maxSameTeamRec = isLargeSlip ? 4 : 2;

const isNonOverlappingPairV113 = (m1, m2) => {
if (m1 === m2) return false;
const pair = [m1, m2].sort().join('+');
if (sp === 'NBA') return ['AST+PTS', 'AST+REB', 'PTS+REB', '3PM+AST', '3PM+REB', 'AST+PR', 'BLK+PTS', 'PTS+STL', 'REB+STL'].includes(pair);
if (sp === 'NHL') return ['GOALS+SOG', 'AST+SOG', 'PTS+SOG'].includes(pair);
return ['ANYTIME_TD+REC_YDS', 'ANYTIME_TD+RUSH_YDS', 'ANYTIME_TD+RUSH_REC_YDS', 'PASS_TD+PASS_YDS', 'PASS_COMP+PASS_YDS', 'REC+RUSH_YDS'].includes(pair);
};

const canAdd = (c, capG, allowSecondStat = false) => {
const pk = normStr(c.player);
const prevMkts = playerMetricsPicked[pk] || [];
if (prevMkts.length >= 2) return false;
if (prevMkts.length === 1) {
if (!allowSecondStat) return false;
if (!isNonOverlappingPairV113(prevMkts[0], c.metric)) return false;
}
if ((gameCnt[c.gameKey] || 0) >= capG) return false;
if (sp === 'NBA' && !userExplicit3pm && c.metric === '3PM') {
const g3pm = chosen.filter(x => x.gameKey === c.gameKey && x.metric === '3PM').length;
if (g3pm >= 2) return false;
}
if (sp === 'NBA' && c.metric === 'REB') {
const tReb = chosen.filter(x => x.gameKey === c.gameKey && x.teamAbbr === c.teamAbbr && x.metric === 'REB').length;
if (tReb >= 1) return false;
if (isCeilingSlip && (mktCnt.REB || 0) >= 1) return false;
}
if (sp === 'NBA' && c.metric === 'AST') {
const tAst = chosen.filter(x => x.gameKey === c.gameKey && x.teamAbbr === c.teamAbbr && x.metric === 'AST').length;
if (tAst >= 1) return false;
if (isCeilingSlip && (mktCnt.AST || 0) >= 1) return false;
}
// v11.3.13 Deep Underdog Cap (<=1 Over leg for teams trailing by >=7.5 projected pts)
if (sp === 'NBA' && c.dir === 'OVER' && c.isDeepUnderdog && !c.isUserPinned) {
const sameDogCnt = chosen.filter(x => x.gameKey === c.gameKey && x.teamAbbr === c.teamAbbr && x.dir === 'OVER').length;
if (sameDogCnt >= 1) return false;
}
// v11.3.13 Lotto P80 allows up to 2 high-volume 3PM legs (3PM is strongest ceiling asset) while capping REB/AST to <=1
if (sp === 'NBA' && isCeilingSlip && c.metric === '3PM' && (mktCnt['3PM'] || 0) >= 2 && reqMkts.length >= 3) {
return false;
}
if (!allowSecondStat && sp === 'NBA' && c.dir === 'OVER' && ['PTS', 'PRA', 'PR'].includes(c.metric)) {
const sameTeamScoring = chosen.filter(x => x.gameKey === c.gameKey && x.teamAbbr === c.teamAbbr && ['PTS', 'PRA', 'PR'].includes(x.metric)).length;
if (sameTeamScoring >= maxSameTeamScoring) return false;
}
if (!allowSecondStat && sp === 'NFL' && c.dir === 'OVER') {
const np = normNflPos(c.pos);
if (np === 'TE' && ['REC_YDS', 'REC'].includes(c.metric) && chosen.some(x => x.teamAbbr === c.teamAbbr && normNflPos(x.pos) === 'TE' && ['REC_YDS', 'REC'].includes(x.metric))) return false;
if (!isLargeSlip && np === 'RB' && ['RUSH_YDS', 'RUSH_REC_YDS'].includes(c.metric) && chosen.some(x => x.teamAbbr === c.teamAbbr && normNflPos(x.pos) === 'RB' && ['RUSH_YDS', 'RUSH_REC_YDS'].includes(x.metric))) return false;
if (['REC_YDS', 'REC'].includes(c.metric) && chosen.filter(x => x.teamAbbr === c.teamAbbr && ['REC_YDS', 'REC'].includes(x.metric)).length >= maxSameTeamRec) return false;
// v11.3.10 NFL Shootout Script Lock: block RB Rush / Rush+Rec Over when team already stacked with QB Pass Yds + >=2 Receivers
if (np === 'RB' && ['RUSH_YDS', 'RUSH_REC_YDS'].includes(c.metric)) {
const hasTmPass = chosen.some(x => x.teamAbbr === c.teamAbbr && x.metric === 'PASS_YDS' && x.dir === 'OVER');
const tmRecOvers = chosen.filter(x => x.teamAbbr === c.teamAbbr && ['REC_YDS', 'REC'].includes(x.metric) && x.dir === 'OVER').length;
if (hasTmPass && tmRecOvers >= 2) return false;
}
}
// v11.3.10 NHL Low-Total Goal Stack Cap: max 1 GOALS scorer per team when game total <= 6.0 (blocks Hischier + Meier double stack)
if (sp === 'NHL' && c.metric === 'GOALS' && c.dir === 'OVER') {
const gObjNhl = selectedGames.find(gx => gx.gameKey === c.gameKey);
const nhlTot = gObjNhl ? (Number(gObjNhl.avgTotal) || (Number(gObjNhl.avgAway || 0) + Number(gObjNhl.avgHome || 0))) : 6.0;
const teamGoalsExp = gObjNhl ? (c.side === 'away' ? Number(gObjNhl.avgAway || 3.0) : Number(gObjNhl.avgHome || 3.0)) : 3.0;
if ((nhlTot <= 6.05 || teamGoalsExp < 3.2) && chosen.some(x => x.gameKey === c.gameKey && x.teamAbbr === c.teamAbbr && x.metric === 'GOALS')) return false;
}
return true;
};

const commit = (c) => {
const pk = normStr(c.player);
chosen.push(c);
usedPlayers.add(pk);
if (!playerMetricsPicked[pk]) playerMetricsPicked[pk] = [];
playerMetricsPicked[pk].push(c.metric);
gameCnt[c.gameKey] = (gameCnt[c.gameKey] || 0) + 1;
teamCnt[c.teamAbbr] = (teamCnt[c.teamAbbr] || 0) + 1;
mktCnt[c.metric] = (mktCnt[c.metric] || 0) + 1;
};

rankedPlayers.filter(c => c.isUserPinned).forEach(c => {
if (chosen.length < desiredLegs && canAdd(c, desiredLegs, false)) commit(c);
});
const explicitMkts = reqMkts.length >= 2 ? reqMkts : [];
explicitMkts.forEach((mk, mkIdx) => {
if (chosen.length >= desiredLegs) return;
// Dedupe by player inside each market so reroll rotates across distinct players!
const byP = new Map();
scopedCands.forEach(c => {
if (c.metric !== mk || !canAdd(c, maxPerGame, false)) return;
if (isCeilingSlip && c.tierKind !== 'stretch') return;
const pk = normStr(c.player);
if (!byP.has(pk) || c.projScore > byP.get(pk).projScore) byP.set(pk, c);
});
const sortMkPoolV1133 = (arr) => arr.sort((a, b) => {
if (isCeilingSlip && histCeilCooldown.size) {
const aCd = histCeilCooldown.has(normStr(a.player)) ? 1 : 0;
const bCd = histCeilCooldown.has(normStr(b.player)) ? 1 : 0;
if (aCd !== bCd) return aCd - bCd;
}
return b.projScore - a.projScore;
});
let mkPool = sortMkPoolV1133([...byP.values()]);
if (!mkPool.length && isCeilingSlip) {
scopedCands.forEach(c => {
if (c.metric !== mk || !canAdd(c, maxPerGame, false)) return;
const pk = normStr(c.player);
if (!byP.has(pk) || c.projScore > byP.get(pk).projScore) byP.set(pk, c);
});
mkPool = sortMkPoolV1133([...byP.values()]);
}
if (mkPool.length) {
const freshMk = isCeilingSlip && histCeilCooldown.size ? mkPool.filter(x => !histCeilCooldown.has(normStr(x.player))) : [];
if (freshMk.length) {
commit(freshMk[0]);
} else {
const maxWindow = Math.min(8, mkPool.length);
const pickIdx = (rerollOffset > 0 && maxWindow > 1) ? ((rerollOffset + mkIdx) % maxWindow) : 0;
commit(mkPool[pickIdx]);
}
}
});
for (const c of rankedPlayers) {
if (chosen.length >= desiredLegs) break;
if (canAdd(c, maxPerGame, false)) commit(c);
}
if (chosen.length < desiredLegs) {
for (const c of rankedPlayers) {
if (chosen.length >= desiredLegs) break;
if (canAdd(c, desiredLegs, false)) commit(c);
}
}
if (chosen.length < desiredLegs && isLargeSlip) {
const secPool = scopedCands.sort((a, b) => (b.tierKind === 'anchor' ? 3 : 0) - (a.tierKind === 'anchor' ? 3 : 0) || (b.projScore - a.projScore));
for (const c of secPool) {
if (chosen.length >= desiredLegs) break;
if (canAdd(c, desiredLegs, true)) commit(c);
}
}
if (!chosen.length) return null;

let curDec = estimateBookSgpDecV11(chosen, 'ask');
if (targetDec > curDec * 1.15) {
for (let i = 0; i < chosen.length; i++) {
const lg = chosen[i];
if (lg.tierKind === 'stretch') continue;
const pk = `${lg.gameKey}::${normStr(lg.player)}`;
const samePlayerStretch = (byPlayerAllRungs.get(pk) || [])
.filter(x => x.metric === lg.metric && x.dir === lg.dir && x.tierKind === 'stretch' && x.bookDec > lg.bookDec)
.sort((a, b) => b.projScore - a.projScore)[0];
if (samePlayerStretch) {
chosen[i] = samePlayerStretch;
curDec = estimateBookSgpDecV11(chosen, 'ask');
if (curDec >= targetDec * 0.90) break;
}
}
}
if (!intent.legCount && intent.targetOddExplicit && curDec < targetDec * 0.85) {
for (const c of rankedPlayers) {
if (chosen.length >= 12 || curDec >= targetDec * 0.92) break;
if (canAdd(c, 6, false)) {
commit(c);
curDec = estimateBookSgpDecV11(chosen, 'ask');
}
}
}
}

if (!chosen.length) return null;

// Apply per-leg manual swaps (strictly locked within allowedGameKeys & same game when multi-game SGP+)
const finalLegs = [];
const usedFinalIds = new Set();
const usedFinalPlayerMkts = new Set();
for (let idx = 0; idx < chosen.length; idx++) {
const baseLg = chosen[idx];
const sw = Number(legSwaps[idx]) || 0;
let picked = baseLg;
if (sw > 0) {
if (baseLg.isGameTotal) {
const gTots = totalCandsByGame[baseLg.gameKey] || [];
if (gTots.length > 1) picked = gTots[sw % gTots.length];
} else {
const reservedP = new Set(chosen.filter((_, i) => i !== idx && !chosen[i].isGameTotal).map(x => normStr(x.player)));
const alts = scopedCands
.filter(c => {
if (c.id === baseLg.id || usedFinalIds.has(c.id)) return false;
if (usedFinalPlayerMkts.has(`${normStr(c.player)}::${c.metric}`)) return false;
if (isAltFloorSgpMode && c.gameKey !== baseLg.gameKey) return false;
if (!isAltFloorSgpMode && c.metric !== baseLg.metric) return false;
if (isAltFloorSgpMode && c.tierKind === 'stretch' && baseLg.tierKind !== 'stretch') return false;
if (isLongAltFloor && (c.hitPct < 62.0 || c.hitPct > 74.5)) return false;
return !reservedP.has(normStr(c.player));
})
.sort((a, b) => b.projScore - a.projScore);
if (alts.length) {
const rotP = [baseLg, ...alts.slice(0, 12)];
picked = rotP[sw % rotP.length];
}
}
}
usedFinalIds.add(picked.id);
usedFinalPlayerMkts.add(`${normStr(picked.player)}::${picked.metric}`);
finalLegs.push(picked);
}

// Compute Honest Odds, Per-Game SGP Blocks & Probabilities
let indepProb = 1.0;
const uniqGames = new Set();
const uniqTeams = new Set();
const legsByGameIdx = new Map();
finalLegs.forEach((lg, idx) => {
indepProb *= clamp((lg.hitPct || 50) / 100, 0.01, 0.98);
uniqGames.add(lg.gameKey);
if (lg.teamAbbr) uniqTeams.add(lg.teamAbbr);
if (!legsByGameIdx.has(lg.gameKey)) legsByGameIdx.set(lg.gameKey, []);
legsByGameIdx.get(lg.gameKey).push(idx);
});

const gameBlocks = [];
legsByGameIdx.forEach((idxList, gk) => {
const gLegs = idxList.map(i => finalLegs[i]);
const gDec = estimateSingleGameSgpDecV113(gLegs, 'ask');
gameBlocks.push({
gameKey: gk,
matchup: gLegs[0]?.matchup || gk,
timeStr: gLegs[0]?.timeStr || '',
legCount: gLegs.length,
estSgpDec: gDec,
estSgpOddStr: decToBookOddStrV11(gDec),
hasUnderTotal: gLegs.some(x => x.metric === 'GAME_TOTAL' && x.dir === 'UNDER'),
legIndices: idxList
});
});

const estBookDec = estimateBookSgpDecV11(finalLegs, 'ask');
const estBookOddStr = decToBookOddStrV11(estBookDec);
const fairOddStr = probToFairOddStr(clamp(indepProb, 0.00001, 0.99));
const combPctNum = indepProb * 100;
const combPctStr = combPctNum >= 1 ? combPctNum.toFixed(1) : combPctNum.toFixed(2);
const oneInN = indepProb > 0 ? Math.round(1 / indepProb) : 0;
const estBookNum = Math.round((estBookDec - 1) * 100);
const legShortfallNote = (intent.legCount > 0 && !intent.wantAllLegs && finalLegs.length < intent.legCount)
? `Yêu cầu ${intent.legCount} chân nhưng kho ${uniqGames.size} trận hiện chỉ có tối đa ${finalLegs.length} chân sạch đạt chuẩn dự phóng (đã khóa cứng OUT/GTD/rác).`
: (intent.wantAllLegs ? `Đã gom toàn bộ ${finalLegs.length} chân sạch tối đa từ ${uniqGames.size} trận trong kho.` : '');
const underStripPart = (typeof underTotalAutoBlocked !== 'undefined' && underTotalAutoBlocked)
? `Đã tự GỠ Game Under Total khỏi các trận có ≥3 chân Player Over để tránh xung đột kịch bản tự giết vé (v11.3.13 Anti-Under-Suicide).`
: '';
const oddShortfallPart = (intent.targetOddExplicit && estBookNum < targetOdd * 0.72)
? `Sàn ước tính đạt ~${estBookOddStr} (dưới mục tiêu +${targetOdd.toLocaleString('en-US')} vì vẫn giữ toàn bộ chân nằm dưới Dự phóng — không đẩy lên mốc rủi ro cao).`
: '';
const shortfallNote = [underStripPart, legShortfallNote, oddShortfallPart].filter(Boolean).join(' ');
const hasNegCorrSgp = gameBlocks.some(gb => gb.hasUnderTotal);
const sgpTaxNote = uniqGames.size < finalLegs.length
? (hasNegCorrSgp
? `Cấu trúc SGP+ ${gameBlocks.length} trận (Under thuần đồng pha, không trộn ≥3 Player Over).`
: (isLongAltFloor
? `Cấu trúc Long Alt-Floor SGP+ ${finalLegs.length} chân / ${uniqGames.size} trận (dải -180 đến -320 · Sim 62–74.5% · chia đều 2 đội · không kẹp Under Total).`
: `Cấu trúc SGP+ cân bằng ${finalLegs.length} chân / ${uniqGames.size} trận (Alt-Floor dưới Dự phóng · chống xung đột Under Total · xoay trận không lặp).`))
: `0% Thuế SGP (${finalLegs.length} trận độc lập).`;

const gamblyLines = finalLegs.map(formatGamblyLegLineV109);
const matchupsUniq = gameBlocks.map(gb => gb.matchup);
const cardTitle = isAltFloorSgpMode
? `SGP+ ${finalLegs.length} CHÂN · ${matchupsUniq.length <= 2 ? matchupsUniq.join(' + ') : `${sp} ${matchupsUniq.length} TRẬN`}`
: `${matchupsUniq.length <= 2 ? matchupsUniq.join(' + ') : `${sp} ${matchupsUniq.length} TRẬN`} · ${[...new Set(finalLegs.map(x => SHORT_METRIC[x.metric] || x.metric))].join(', ')}`;

return {
id: 'card_' + Date.now(),
sport: sp,
modeTag: isAltFloorSgpMode ? 'alt_floor_sgp' : 'proj_first',
title: cardTitle.toUpperCase(),
legCount: finalLegs.length,
gameCount: uniqGames.size,
matchupsStr: matchupsUniq.join(' + '),
gameBlocks,
estBookDec,
estBookOddStr,
fairOddStr,
combPctStr,
oneInN,
shortfallNote,
sgpTaxNote,
skippedStarted,
legs: finalLegs,
gamblyText: `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gamblyLines.join('\n')}`
};
}

function buildLocalAnalysisForCardV113(card, sp, intent) {
const blockSummary = (card.gameBlocks && card.gameBlocks.length >= 2)
? ` (${card.gameBlocks.map(gb => `${gb.matchup}: ${gb.legCount} chân ~${gb.estSgpOddStr}`).join(' × ')})`
: '';
const introParts = [
`Đã dựng vé **${card.legCount} chân** trên **${card.gameCount} trận** (${card.matchupsStr})${blockSummary} với tổng Odd sàn ước tính **${card.estBookOddStr}** (Fair Sim **${card.fairOddStr}** · xác suất gộp **${card.combPctStr}%**, khoảng **1 ăn ${card.oneInN.toLocaleString('en-US')}**).`
];
if (card.skippedStarted && card.skippedStarted.length) {
introParts.push(`Đã tự bỏ qua ${card.skippedStarted.length} trận đã bắt đầu: **${card.skippedStarted.join(', ')}**.`);
}
if (card.shortfallNote) introParts.push(`⚠️ ${card.shortfallNote}`);
introParts.push(`🔒 **Nguyên tắc Projection-First v11.3.15:** ${isLongAltFloorIntentV113(intent) ? 'Nhánh Long Alt-Floor SGP+ thuần Over ưu tiên trận đôi công cân kèo, trải đều 2 đội và khóa chặt dải -180 đến -320 (Sim 62.0%–74.5%).' : 'Giữ toàn bộ chân Alt-Floor dưới Dự phóng, không kẹp ngược Under Total với ≥3 Player Over, cân Odd mềm theo mục tiêu và xoay trận cân bằng.'} ${card.sgpTaxNote}`);

const bullets = card.legs.map(lg => {
const mLbl = formatGamblyMetricLabel(lg.metric, lg.line);
const lineDesc = lg.metric === 'DD' ? 'Double-Double' : `${lg.dir} ${lg.line} ${mLbl}`;
const edgeVsLine = lg.dir === 'UNDER'
? (lg.line > lg.mean ? `dư đệm +${(lg.line - lg.mean).toFixed(1)}` : `sát Proj`)
: (lg.mean >= lg.line ? `Proj vượt mốc +${(lg.mean - lg.line).toFixed(1)}` : `mốc trần nằm trong P80 (${lg.p80})`);
const risk = lg.riskNote ? ` ⚠️ ${lg.riskNote}.` : '';
return `**${lg.player}** (${lg.matchup}) — **${lineDesc}** (~${lg.bookOddStr}): Dự phóng 3,000 Sims **${lg.mean}** (${edgeVsLine}; P20–P80: ${lg.p20}–${lg.p80}) · Sim chấm **${lg.hitPct}%** vs sàn ${lg.impliedBookPct}%.${risk}`;
});
return { intro: introParts.join(' '), bullets };
}

function answerPlayerQaV113(playerName, games, sp) {
let foundP = null, foundG = null;
for (const g of games) {
const hit = (g.players || []).find(p => normStr(p.name) === normStr(playerName));
if (hit) { foundP = hit; foundG = g; break; }
}
if (!foundP || !foundG) return { intro: `Chưa thấy dữ liệu Sim cho "${playerName}" trong kho ${sp} hôm nay. Hãy quét lại trận của cầu thủ này.`, bullets: [] };
const s = foundP.stats || {};
const stLines = [];
if (sp === 'NBA') {
stLines.push(`**Phút dự kiến:** ${foundP.projMin}p (${foundP.starter ? 'Starter' : 'Bench'} · Trạng thái: ${foundP.status})`);
stLines.push(`**Điểm (PTS):** TB **${s.pts?.mean || 0}** (P20–P80: ${s.pts?.p20 || 0}–${s.pts?.p80 || 0}) · **3PM:** ${s.tpm?.mean || 0}`);
stLines.push(`**REB / AST / PRA:** REB **${s.reb?.mean || 0}** (${s.reb?.p20 || 0}–${s.reb?.p80 || 0}) · AST **${s.ast?.mean || 0}** (${s.ast?.p20 || 0}–${s.ast?.p80 || 0}) · PRA **${s.pra?.mean || 0}** (${s.pra?.p20 || 0}–${s.pra?.p80 || 0})`);
} else if (sp === 'NHL') {
stLines.push(`**Vai trò:** ${foundP.pos} ${foundP.line || ''}${foundP.pp1 ? ' · PP1' : ''} · TOI **${foundP.projMin}p** (${foundP.status})`);
stLines.push(`**SOG / Goals / AST / PTS:** SOG **${s.sog?.mean || 0}** (${s.sog?.p20 || 0}–${s.sog?.p80 || 0}) · Goals **${s.goals?.mean || 0}** (${s.goals?.p1Plus || 0}% nổ 1+G) · AST **${s.ast?.mean || 0}** · PTS **${s.pts?.mean || 0}** (${s.pts?.p1Plus || 0}% nổ 1+P)`);
} else {
stLines.push(`**Vị trí:** ${foundP.pos} (${foundP.starter ? 'Starter' : 'Backup'} · ${foundP.status})`);
if (s.passYds?.mean > 10) stLines.push(`**Pass:** ${s.passYds.mean} yds (${s.passYds.p20}–${s.passYds.p80}) · ${s.passTd?.mean || 0} TD · ${s.passComp?.mean || 0} Comp`);
if (s.rushYds?.mean > 5) stLines.push(`**Rush:** ${s.rushYds.mean} yds (${s.rushYds.p20}–${s.rushYds.p80}) · ${s.rushAtt?.mean || 0} car`);
if (s.recYds?.mean > 5) stLines.push(`**Rec:** ${s.rec?.mean || 0} rec / ${s.recYds.mean} yds (${s.recYds.p20}–${s.recYds.p80})`);
if (s.td?.mean >= 0.10) stLines.push(`**Anytime TD:** Proj **${s.td.mean} TD** (~${evalHitPctFromStatV105(s.td, 'OVER', 0.5, 'ANYTIME_TD') || 0}% nổ 1+ TD)`);
}
const blockWarn = isHardBlockedPlayerV112(foundP, sp)
? `🚫 **Cảnh báo cứng v11.3.13:** Cầu thủ này đang bị khóa cứng (${foundP.status}${foundP.isFoulRisk ? ' · Foul Risk' : ''}${foundP.isReturningStar || foundP.missedLastGame ? ' · Mới nghỉ/trở lại' : ''}) — Sim không đưa vào vé tự động.`
: `✅ **Trạng thái sạch:** Đủ điều kiện đưa vào vé theo dự phóng.`;
return {
intro: `📊 Hồ sơ 3,000 Sims cho **${foundP.name}** (${foundP.teamAbbr} · trận **${foundG.matchup}**, Sim ${foundG.avgAway}–${foundG.avgHome}, BO ${foundG.blowoutPct}%): ${blockWarn}`,
bullets: stLines
};
}

async function submitAskSimPromptV113(promptText = null) {
const sp = simState.sport;
const st = getAskSimStateV113(sp);
if (st.busy) return;
const inputEl = document.getElementById('ckAskSimInputV113');
const raw = String(promptText !== null ? promptText : (inputEl ? inputEl.value : st.draftText)).trim();
if (!raw) return;
if (inputEl) inputEl.value = '';
st.draftText = '';

const games = collectSimWarehouseGamesV113(sp);
st.messages.push({ role: 'user', text: raw, ts: Date.now() });

if (!games.length) {
st.messages.push({
role: 'bot',
intro: `⚠️ Kho dự phóng **${sp}** đang trống. Hãy bấm **⚡ Quét Toàn Ngày** (hoặc chạy **🎲 Sim** 1 trận) trước để mình có số liệu 3,000 Sims rồi hỏi lại nhé!`,
bullets: [],
card: null,
steps: ['✗ Chưa có dữ liệu 3,000 Sims trong kho']
});
renderAskSimTabV113();
return;
}

st.busy = true;
st.steps = [
`✓ Đọc kho dự phóng ${games.length} trận ${sp} (3,000 Sims)`,
`• Đang lọc trận hợp lệ, kiểm đội & loại OUT/GTD/Rác...`
];
renderAskSimTabV113();
await new Promise(r => setTimeout(r, 80));

try {
const intent = parseAskSimIntentLocalV113(raw, sp, games, st.lastIntent, st.lastCard);
if (intent.action === 'qa' && intent.qaPlayer) {
const qaAns = answerPlayerQaV113(intent.qaPlayer, games, sp);
st.messages.push({
role: 'bot',
steps: [
`✓ Đọc kho dự phóng ${games.length} trận ${sp}`,
`✓ Tra cứu hồ sơ 3,000 Sims cho ${intent.qaPlayer}`
],
intro: qaAns.intro,
bullets: qaAns.bullets,
card: null
});
return;
}

const poolObj = buildProjectionFirstCandidatesV113(games, sp, intent);
const modeLabelStep = intent.altFloorMode ? 'Chế độ Nhiều Chân Alt-Floor SGP+' : 'Chế độ Projection-First';
st.steps = [
`✓ Đọc kho dự phóng ${games.length} trận ${sp} (${poolObj.workingGames.length} trận khớp${intent.maxGames ? ` → khóa cứng ${intent.maxGames} trận` : ''})`,
`✓ Lọc cứng đội/OUT/GTD (${poolObj.cands.length} mốc sạch · ${modeLabelStep})`,
`• Đang cân Odd sàn ước tính & dựng thẻ vé...`
];
renderAskSimTabV113();
await new Promise(r => setTimeout(r, 90));

if (!poolObj.workingGames.length) {
const stNote = poolObj.skippedStarted.length
? `Toàn bộ ${poolObj.skippedStarted.length} trận khớp yêu cầu (${poolObj.skippedStarted.join(', ')}) đều đã bắt đầu. Gõ thêm chữ **"backtest"** hoặc bật Backtest nếu muốn dựng vé thử trên các trận đã đá!`
: `Không tìm thấy trận nào khớp yêu cầu trong ${games.length} trận đã quét.`;
st.messages.push({
role: 'bot',
steps: [
`✓ Đọc kho dự phóng ${games.length} trận ${sp}`,
`✗ 0 trận chưa đá khớp bộ lọc`
],
intro: `⚠️ ${stNote}`,
bullets: [],
card: null
});
return;
}

const histCtxInit = { gameUseCount: st.gameUseCount || {}, recentCeilingPlayers: getRecentCeilingCooldownSetV1133(st) };
const card = assembleProjectionFirstCardV113(poolObj, sp, intent, 0, {}, histCtxInit);
if (!card) {
st.messages.push({
role: 'bot',
steps: [
`✓ Đọc ${poolObj.workingGames.length} trận ${sp}`,
`✗ Không đủ chân sạch đạt chuẩn dự phóng cho bộ lọc này`
],
intro: `⚠️ Không tìm thấy chân nào đạt chuẩn dự phóng sạch cho các thị trường bạn chọn (Sim khóa cứng không nhét chân rác/OUT/GTD). Hãy thử mở rộng thêm thị trường hoặc thêm trận!`,
bullets: [],
card: null
});
return;
}

const analysis = buildLocalAnalysisForCardV113(card, sp, intent);
const doneSteps = [
`✓ Đọc kho ${games.length} trận ${sp} → chọn cứng ${card.gameCount} trận (${card.matchupsStr})`,
`✓ Tối ưu v11.3.15 (${isLongAltFloorIntentV113(intent) ? 'Long Alt-Floor -180..-320 · Chia đều 2 đội · Lọc trận đôi công' : 'Alt-Floor cân bằng · Anti-Under-Suicide · Vig chuẩn sàn'}): ${intent.legsPerGameMin ? `${intent.legsPerGameMin}–${intent.legsPerGameMax} chân/trận` : (isLongAltFloorIntentV113(intent) ? '7–10 chân/trận' : '3–4 chân/trận')} · lọc ${poolObj.cands.length} mốc sạch`,
`✓ Cân Odd sàn SGP+ thực tế → ~${card.estBookOddStr} (Fair ${card.fairOddStr})`,
`✓ Đã dựng thẻ vé ${card.legCount} chân chuẩn Gambly (.5)`
];

// Optional Gemini prose polish (strictly READ-ONLY over locked card legs — NEVER alters legs or invents stats!)
const b = bridge();
if (b && b.runSimAssistantAi && b.hasAiKeyReady && b.hasAiKeyReady() && card.legs.length <= 12) {
st.steps = [...doneSteps.slice(0, 3), `• Đang viết nhận định ngắn gọn từ số liệu Sim...`];
renderAskSimTabV113();
try {
const aiSys = [
'Bạn là Trợ Lý Phân Tích Kèo nội bộ của Check Kèo v11.3.15 (phong cách ngắn gọn, thẳng thắn như Rudy).',
'QUY TẮC TUYỆT ĐỐI: Chỉ bình luận trên ĐÚNG danh sách `lockedLegs` đã được lõi 3,000 Sims khóa sẵn. TUYỆT ĐỐI KHÔNG đổi tên cầu thủ, KHÔNG đổi mốc line, KHÔNG bịa thêm số liệu ngoài input.',
'Viết tiếng Việt tự nhiên (hoặc tiếng Anh nếu user hỏi bằng tiếng Anh): 1 đoạn `intro` (2-3 câu nói rõ tổng Odd ước tính, tỷ lệ 1 ăn X, thuế SGP/shortfall nếu có) và mảng `bullets` (đúng số lượng `lockedLegs`, mỗi câu nêu rõ Proj vs Line, Sim % và 1 rủi ro thực tế ngắn gọn).',
'Trả về JSON: {"intro":"...","bullets":["..."]}'
].join('\n');
const aiRes = await b.runSimAssistantAi(aiSys, {
userPrompt: raw,
sport: sp,
cardSummary: {
title: card.title, legCount: card.legCount, matchups: card.matchupsStr,
estBookOdd: card.estBookOddStr, fairOdd: card.fairOddStr, combPct: card.combPctStr,
oneInN: card.oneInN, shortfallNote: card.shortfallNote, sgpTaxNote: card.sgpTaxNote,
skippedStarted: card.skippedStarted
},
lockedLegs: card.legs.map(l => ({
player: l.player, matchup: l.matchup, pos: l.pos, projMin: l.projMin,
bet: l.metric === 'DD' ? 'Double-Double' : `${l.dir} ${l.line} ${SHORT_METRIC[l.metric] || l.metric}`,
proj: l.mean, p20: l.p20, p80: l.p80, simHitPct: l.hitPct, estBookOdd: l.bookOddStr,
riskNote: l.riskNote
}))
}, 9500);
if (aiRes && typeof aiRes.intro === 'string' && aiRes.intro.trim().length >= 20) {
analysis.intro = aiRes.intro.trim();
if (Array.isArray(aiRes.bullets) && aiRes.bullets.length === card.legs.length) {
analysis.bullets = aiRes.bullets.map(x => String(x || '').trim()).filter(Boolean);
}
}
} catch (e) {}
}

st.lastCard = card;
st.lastIntent = intent;
recordAskSimHistoryV1133(st, card, intent);
st.messages.push({
role: 'bot',
steps: doneSteps,
intro: analysis.intro,
bullets: analysis.bullets,
card,
reroll: 0,
swaps: {},
intentSnap: intent
});
} catch (err) {
console.error('[CheckKeo AskSim v11.3.13]', err);
const errMsg = (err && err.message) ? err.message : String(err || 'Lỗi không xác định');
st.messages.push({
role: 'bot',
steps: [
`✓ Đọc kho dự phóng ${games.length} trận ${sp}`,
`✗ Gặp lỗi khi dựng vé: ${errMsg}`
],
intro: `⚠️ Trợ lý Hỏi Sim gặp lỗi xử lý nội bộ (**${errMsg}**). Bạn thử bấm gửi lại hoặc làm mới kho Sim nhé!`,
bullets: [],
card: null
});
} finally {
st.busy = false;
st.steps = [];
renderAskSimTabV113();
setTimeout(() => {
const feed = document.getElementById('ckAskSimFeedV113');
if (feed) feed.scrollTop = feed.scrollHeight;
}, 40);
}
}

function fmtAskRichTextV113(txt) {
return esc(txt || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function renderAskSimTabV113() {
const host = document.getElementById('ckSimAskPane');
if (!host) return;
const sp = simState.sport;
const st = getAskSimStateV113(sp);
const games = collectSimWarehouseGamesV113(sp);
const openCnt = games.filter(g => !g.isStarted).length;
const ap = autoPilotBySport[sp];
const slateEligAsk = getEligibleGamesForAutoPilotV94(sp, 'all', true);
const slateTotalAsk = slateEligAsk.totalSlate || 0;
const missingGamesCount = Math.max(0, slateTotalAsk - games.length);
const hasGrades = ap && ap.gradeResults && Object.keys(ap.gradeResults).length > 0;

const quickPrompts = sp === 'NHL'
? [
{ lbl: '🏒 2 trận cuối · Goal + SOG + PTS (~5k)', q: 'Lên vé 2 trận NHL cuối gồm Goal scorer, SOG, Points và Assists, Odd tầm 5k' },
{ lbl: '🎯 4 chân SOG + PTS chắc (~1k)', q: 'Lên vé 4 chân NHL SOG và Points sạch nhất, Odd tầm 1k' },
{ lbl: '🚨 Săn 3 Goal Scorer (~10k)', q: 'Chọn 3 tay săn Goal sáng nhất theo dự phóng, Odd tầm 10k' }
]
: (sp === 'NFL'
? [
{ lbl: '🛡️ Main SGP 6 chân (~+650)', q: 'Lựa 1 trận NFL sạch nhất, lên vé Main SGP 6 chân ưu tiên Pass Yds, Rush+Rec và Receptions, Odd tầm 650' },
{ lbl: '💣 Lotto SGP 8 chân (~+8k)', q: 'Lựa 1 trận NFL, build Alt-Floor SGP+ 8 chân gồm Core Script và trần P80, Odd tầm 8k' },
{ lbl: '🎟️ 2 Trận Alt-Floor SGP+ Sạch (6–8 chân)', q: 'Lựa 2 trận sạch nhất, 3-4 chân mỗi trận, build Alt-Floor SGP+ không kẹp Under Total, Odd tầm 2.5k' },
{ lbl: '🚀 2 Trận Alt-Floor SGP+ (~10k · 15–20 chân)', q: 'Lựa 2 trận NFL đôi công cân kèo nhất, 15-20 chân (7-10 chân mỗi trận), build Alt-Floor SGP+ không kẹp Under Total, Odd tầm 10k' },
{ lbl: '🦅 Săn Anytime TD + Vulture (~5k)', q: 'Lên vé 4 chân NFL Anytime TD gồm cả Red-Zone Vulture, Odd tầm 5k' }
]
: [
{ lbl: '🎟️ 2 Trận Alt-Floor SGP+ Sạch (6–8 chân)', q: 'Lựa 2 trận sạch nhất, 3-4 chân mỗi trận, build Alt-Floor SGP+ không kẹp Under Total, Odd tầm 2.5k' },
{ lbl: '🚀 2 Trận Alt-Floor SGP+ (~10k · 15–20 chân)', q: 'Lựa 2 trận đôi công cân kèo nhất, 15-20 chân (7-10 chân mỗi trận), build Alt-Floor SGP+ không kẹp Under Total, Odd tầm 10k' },
{ lbl: '🏀 5 chân Mainline sạch (~1.5k)', q: 'Lên vé 5 chân NBA PTS, PRA, AST, REB sạch nhất, không nhồi rác, Odd tầm 1.5k' },
{ lbl: '🔥 5 chân Bỏ Sao · Vệ Tinh (~3k)', q: 'Lên vé 5 chân NBA bỏ sao, ưu tiên vệ tinh PTS, AST, REB, 3PM, Odd tầm 3k' },
{ lbl: '💣 5 chân Trần P80 · Săn Odd (~8k)', q: 'Lên vé 5 chân NBA trần P80 gồm PTS, 3PM, AST, REB, Odd tầm 8k' }
]);

const renderSingleLegRow = (lg, mIdx, lIdx) => {
const gr = hasGrades ? evaluateLegAgainstRealBoxV95(lg, ap.gradeResults, sp) : null;
const gCls = gr ? (gr.status === 'win' ? 'sim-grade-win' : (gr.status === 'loss' ? 'sim-grade-loss' : (gr.status === 'void' ? 'sim-grade-void' : 'sim-grade-live'))) : '';
const lineTxt = lg.metric === 'DD'
? 'Double-Double'
: (lg.metric === 'GAME_TOTAL'
? `${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${lg.tierKind === 'total_alt' ? 'Alt Total Points' : 'Total Points'}`
: `${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
const edgeTag = lg.isGameTotal
? `<span class="sim-ask-edge-tag strong">Sim Tổng ${lg.mean} · Giảm Thuế SGP</span>`
: (lg.dir === 'OVER' && lg.mean >= lg.line
? `<span class="sim-ask-edge-tag strong">${lg.tierKind === 'alt_floor' ? 'Sàn Alt · ' : ''}Proj ${lg.mean} ≥ Line</span>`
: (lg.dir === 'UNDER' && lg.mean <= lg.line
? `<span class="sim-ask-edge-tag strong">Proj ${lg.mean} ≤ Line</span>`
: `<span class="sim-ask-edge-tag warn">Trần ≤ P80 (${lg.p80})</span>`));
const legCls = lg.isGameTotal ? 'total' : (lg.tierKind === 'stretch' ? 'stretch' : (lg.tierKind === 'alt_floor' ? 'altfloor' : ''));
return `
          <div class="sim-ask-leg ${legCls}">
            <div style="min-width:0;flex:1;">
              <div style="font-size:11.6px;color:#fff;">
                <strong>${esc(lg.isGameTotal ? '🎯 ' + lg.matchup : lg.player)}</strong> <span style="color:#fde68a;font-size:9.8px;">${esc(lg.isGameTotal ? 'GAME TOTAL' : (lg.teamAbbr ? lg.teamAbbr + ' · ' + lg.matchup : lg.matchup))}</span>
                ${gr ? `<span class="sim-grade-pill ${gCls}">${esc(gr.badge)}</span>` : ''}
              </div>
              <div style="font-size:10.9px;font-weight:800;color:#fef08a;margin-top:1px;">${esc(lineTxt)}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;margin-top:3px;">
                ${edgeTag}
                <span style="font-size:9.7px;color:#fef3c7;">Sim <strong>${lg.hitPct}%</strong> · Fair ${esc(lg.fairOdd)}</span>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:0 0 auto;">
              <strong style="font-size:11.6px;color:${String(lg.bookOddStr).startsWith('+') ? '#4ade80' : '#fef08a'};">${esc(lg.bookOddStr)}</strong>
              <button type="button" class="sim-step-btn" style="padding:2px 6px;font-size:9.8px;" title="Đổi chân này sang phương án sạch kế tiếp" onclick="window.CheckKeoSimulator.swapAskSimCardLeg(${mIdx}, ${lIdx})">⇄</button>
            </div>
          </div>`;
};

const renderCardHtml = (msg, mIdx) => {
const card = msg.card;
if (!card || !Array.isArray(card.legs) || !card.legs.length) return '';
const useSgpBlocks = Array.isArray(card.gameBlocks) && card.gameBlocks.length >= 2 && (card.modeTag === 'alt_floor_sgp' || card.legCount >= 8);
const legsBodyHtml = useSgpBlocks
? card.gameBlocks.map(gb => `
        <div class="sim-ask-sgp-group">
          <div class="sim-ask-sgp-head">
            <div>
              <span style="display:inline-block;padding:1px 6px;border-radius:5px;background:#facc15;color:#052e16;font-size:9.2px;font-weight:900;margin-right:4px;">SGP</span>
              <strong style="font-size:11.2px;color:#fef08a;">${esc(gb.matchup)}</strong>
              <span style="font-size:9.6px;color:#bbf7d0;"> · ${gb.legCount} chân${gb.timeStr ? ' · ' + esc(gb.timeStr) : ''}</span>
            </div>
            <strong style="font-size:12px;color:#4ade80;">~${esc(gb.estSgpOddStr)}</strong>
          </div>
          ${gb.legIndices.map(lIdx => renderSingleLegRow(card.legs[lIdx], mIdx, lIdx)).join('')}
        </div>`).join('')
: card.legs.map((lg, lIdx) => renderSingleLegRow(lg, mIdx, lIdx)).join('');

return `
      <div class="sim-ask-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;margin-bottom:6px;">
          <div style="min-width:0;flex:1;">
            <div style="font-size:10.5px;font-weight:900;color:#fef08a;letter-spacing:0.3px;">${esc(card.title)}</div>
            <div style="font-size:9.7px;color:#bbf7d0;margin-top:1px;">${card.legCount} chân · ${card.gameCount} trận · Sim ${card.combPctStr}% (1 ăn ${card.oneInN.toLocaleString('en-US')})</div>
          </div>
          <div style="text-align:right;flex:0 0 auto;">
            <div style="font-size:14.5px;font-weight:900;color:#fde047;line-height:1.05;">${esc(card.estBookOddStr)}</div>
            <div style="font-size:9.3px;color:#fde68a;">Sàn ước tính · Fair ${esc(card.fairOddStr)}</div>
          </div>
        </div>
        ${legsBodyHtml}
        <div style="display:grid;grid-template-columns:1fr auto auto;gap:5px;margin-top:7px;">
          <button type="button" class="sim-btn gold" style="padding:8.5px 10px;font-size:11.5px;" onclick="window.CheckKeoSimulator.copyAskSimCardGambly(${mIdx})">⚡ COPY GAMBLY (.5 · ${card.legCount} CHÂN)</button>
          <button type="button" class="sim-btn" style="padding:8.5px 9px;font-size:10.8px;" onclick="window.CheckKeoSimulator.rerollAskSimCard(${mIdx})" title="Đổi bộ / cặp trận khác từ cùng yêu cầu">🔄</button>
          <button type="button" class="sim-btn" style="padding:8.5px 9px;font-size:10.8px;border-color:#4ade80;color:#bbf7d0;" onclick="window.CheckKeoSimulator.gradeAskSimCards()" title="Chấm kết quả thật ESPN">📊</button>
        </div>
      </div>`;
};

host.innerHTML = `
      <div class="sim-ask-shell">
        <div class="sim-ask-head">
          <div>
            <strong style="font-size:11.8px;color:#fef08a;">🤖 TRỢ LÝ HỎI SIM · ${esc(sp)} (${SIM_VERSION})</strong>
            <div style="font-size:9.9px;color:#bbf7d0;">Kho Sim: <strong>${games.length}${slateTotalAsk > 0 ? '/' + slateTotalAsk : ''} trận đã quét</strong> (${openCnt} chưa đá) · 🔒 Projection-First &amp; Alt-Floor SGP+</div>
          </div>
          <div style="display:flex;gap:5px;">
            ${missingGamesCount > 0 ? `<button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.scanAllFromAskSim()">⚡ Quét Đủ ${slateTotalAsk} Trận</button>` : ''}
            ${st.messages.length ? `<button type="button" class="sim-step-btn" style="padding:4px 8px;font-size:10px;" onclick="window.CheckKeoSimulator.clearAskSimChat()">🧹 Mới</button>` : ''}
          </div>
        </div>
        ${missingGamesCount > 0 ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding:6.5px 9px;border-radius:10px;background:rgba(217,119,6,0.22);border:1px solid rgba(251,191,36,0.68);font-size:10.4px;color:#fef3c7;">
            <span>⚠️ Mới quét <strong>${games.length}/${slateTotalAsk} trận ${esc(sp)}</strong> — còn <strong>${missingGamesCount} trận</strong> chưa nạp vào kho!</span>
            <button type="button" class="sim-mini-pick-btn" onclick="window.CheckKeoSimulator.scanAllFromAskSim()">⚡ Quét Đủ Ngay</button>
          </div>
        ` : ''}

        <div class="sim-ask-chips">
          ${quickPrompts.map(qp => `<button type="button" class="sim-ask-chip" onclick="window.CheckKeoSimulator.submitAskSimPrompt('${esc(qp.q).replace(/'/g, '&#39;')}')">${esc(qp.lbl)}</button>`).join('')}
        </div>

        <div class="sim-ask-feed" id="ckAskSimFeedV113">
          ${!st.messages.length ? `
            <div class="sim-ask-msg-bot">
              <div style="font-weight:900;color:#fef08a;margin-bottom:4px;">👋 Hỏi bất kỳ kèo nào trên kho 3,000 Sims ${esc(sp)}!</div>
              <div style="font-size:11px;color:#fef3c7;">
                Gõ tự nhiên như: <em>"Lựa 2 trận bất kì, không giới hạn số chân, odd tầm 10k"</em>, <em>"5 chân PTS/AST/REB odd 2k"</em>, hoặc <em>"Soi kỹ Nikola Jokic"</em>.
                <br/>• <strong>Chế độ Nhiều Chân Alt-Floor SGP+:</strong> Tự khóa đúng số trận, trải đều 2 đội + kẹp Under Total giảm thuế SGP để chạm sát Odd sàn mục tiêu.
                <br/>• <strong>Khóa cứng đội/trận &amp; chống chân rác:</strong> Chặn tuyệt đối OUT/GTD/Foul Risk và kiểm tra đúng đội trước khi ghép vé.
              </div>
            </div>
          ` : st.messages.map((m, mIdx) => {
if (m.role === 'user') return `<div class="sim-ask-msg-user">${esc(m.text)}</div>`;
return `
              <div class="sim-ask-msg-bot">
                ${(m.steps && m.steps.length) ? `<div class="sim-ask-steps">${m.steps.map(s => `<div>${esc(s)}</div>`).join('')}</div>` : ''}
                ${renderCardHtml(m, mIdx)}
                ${m.intro ? `<div style="margin-bottom:6px;">${fmtAskRichTextV113(m.intro)}</div>` : ''}
                ${(m.bullets && m.bullets.length) ? `<div style="display:flex;flex-direction:column;gap:4.5px;padding-left:2px;">${m.bullets.map(bl => `<div style="font-size:10.9px;color:#fef3c7;line-height:1.45;">• ${fmtAskRichTextV113(bl)}</div>`).join('')}</div>` : ''}
              </div>`;
}).join('')}
          ${st.busy ? `
            <div class="sim-ask-msg-bot">
              <div class="sim-ask-steps">${(st.steps || []).map(s => `<div>${esc(s)}</div>`).join('')}</div>
            </div>
          ` : ''}
        </div>

        <form class="sim-ask-composer" onsubmit="event.preventDefault(); window.CheckKeoSimulator.submitAskSimPrompt();">
          <input type="text" id="ckAskSimInputV113" class="sim-ask-input" placeholder="VD: Lựa 2 trận bất kì, không giới hạn số chân, odd tầm 10k..." value="${esc(st.draftText || '')}" oninput="window.CheckKeoSimulator.setAskSimDraft(this.value)" ${st.busy ? 'disabled' : ''} />
          <button type="submit" class="sim-ask-send" ${st.busy ? 'disabled' : ''}>${st.busy ? '⏳' : '↑ Gửi'}</button>
        </form>
      </div>
    `;
}

function renderAll() {
const mount = document.getElementById('ckSimMountV88');
if (!mount) return;
const g = simState.activeGame;
if (!g) return;
const sp = simState.sport;
const cAway = teamColor(sp, g.awayAbbr, '#38bdf8');
const cHome = teamColor(sp, g.homeAbbr, '#fbbf24');
    mount.innerHTML = `
      <div class="sim-shell-v88">
        <div class="box" style="margin-bottom:0;">
          <div class="box-label" style="margin-bottom:7px;">
            <span>🎮 GIẢ LẬP · ${esc(sp)} · ${SIM_VERSION}</span>
            <span style="font-size:10px;color:#fef3c7;text-transform:none;">3,000 Sims · Pure-Math</span>
          </div>

          <div class="sim-head-row" style="margin-bottom:7px;">
            <select class="sim-game-select" id="ckSimGameSel" onchange="window.CheckKeoSimulator.selectGame(this.value)">
              ${(() => {
const optsList = [...(simState.gamesList || [])];
if (g && !optsList.some(gm => `${gm.league}:${gm.awayAbbr}@${gm.homeAbbr}` === simState.selectedGameKey)) {
optsList.unshift(g);
}
return optsList.map(gm => {
const gk = `${gm.league}:${gm.awayAbbr}@${gm.homeAbbr}`;
const sel = gk === simState.selectedGameKey ? 'selected' : '';
return `<option value="${esc(gk)}" ${sel}>${esc(gm.awayAbbr)} @ ${esc(gm.homeAbbr)} · ${esc(gm.timeStr || gm.gameDate || '')}${gm.spreadDetails ? ' · ' + esc(gm.spreadDetails) : ''}</option>`;
}).join('');
              })()}
            </select>
            <button type="button" class="sim-btn gold" onclick="window.CheckKeoSimulator.runMonteCarlo(3000)">🎲 Sim</button>
            <button type="button" class="sim-btn ${simToolsDrawerOpenV108 ? 'active' : ''}" id="ckSimToolsBtn" onclick="window.CheckKeoSimulator.toggleToolsDrawer()" title="Lưu · Chỉnh OUT/Pace · 13 BOX · Xóa">⚙️</button>
          </div>

          <div id="ckSimToolsDrawer" style="display:none;"></div>
          <div id="ckSimHistDrawer" style="display:none;"></div>
          <div class="sim-sync-banner" id="ckSimSyncBanner" style="display:none;"></div>

          <div class="sim-subtabs">
            <button type="button" class="sim-subtab ${simState.subTab === 'auto' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('auto')">⚡ Quét Ngày</button>
            <button type="button" class="sim-subtab ${simState.subTab === 'ask' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('ask')">🤖 Hỏi Sim</button>
            <button type="button" class="sim-subtab ${simState.subTab === 'mc' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('mc')">📊 Soi 1 Trận</button>
          </div>

          <!-- PANE 0: WAREHOUSE SCANNER -->
          <div id="ckSimAutoPane" style="display:${simState.subTab === 'auto' ? 'block' : 'none'};"></div>

          <!-- PANE 0B: v11.3 PRO RUDY-STYLE INTERACTIVE PROJECTION-FIRST SIM ASSISTANT -->
          <div id="ckSimAskPane" style="display:${simState.subTab === 'ask' ? 'block' : 'none'};"></div>

          <!-- PANE 1: FULL MATCH FORECAST, BOXSCORE & SLIP BUILDER -->
          <div id="ckSimMcPane" style="display:${simState.subTab === 'mc' ? 'block' : 'none'};"></div>

          <!-- PANE 1A: v10.5 LAYER 2 LIST BUILDER & SINGLE-BOOK +EV PARLAY BUILDER -->
          <div id="ckSimBuilderPane" style="display:${simState.subTab === 'builder' ? 'block' : 'none'};"></div>

          <!-- PANE 1B: MULTI-GAME LOTTO LONGSHOT HUNTER -->
          <div id="ckSimLottoPane" style="display:${simState.subTab === 'lotto' ? 'block' : 'none'};"></div>

          <!-- PANE 2: LIVE 60FPS GAMECAST -->
          <div style="display:${simState.subTab === 'live' ? 'block' : 'none'};">
            <div class="sim-scoreboard">
              <div class="sim-sb-team">
                <div class="sim-sb-badge" style="background:${cAway};">${esc(g.awayAbbr)}</div>
                <div>
                  <div class="sim-sb-score" id="ckSimScoreA">${simState.live.awayScore}</div>
                  <div class="sim-sb-rec">${esc(g.awayRec || '')}</div>
                </div>
              </div>
              <div class="sim-sb-center">
                <div class="sim-sb-clock" id="ckSimClock">Q1 · 12:00</div>
                <div class="sim-sb-sub" id="ckSimClockSub">Sẵn sàng</div>
              </div>
              <div class="sim-sb-team home">
                <div>
                  <div class="sim-sb-score" id="ckSimScoreH">${simState.live.homeScore}</div>
                  <div class="sim-sb-rec">${esc(g.homeRec || '')}</div>
                </div>
                <div class="sim-sb-badge" style="background:${cHome};">${esc(g.homeAbbr)}</div>
              </div>
            </div>

            <div class="sim-canvas-wrap"><canvas id="ckSimCanvasV88"></canvas></div>

            <div class="sim-controls">
              <div class="sim-ctrl-grp">
                <button type="button" class="sim-btn gold" id="ckSimPlayBtn" onclick="window.CheckKeoSimulator.toggleLivePlay()">${simState.live.running ? '⏸ Tạm Dừng' : '▶ Chạy Live'}</button>
                <button type="button" class="sim-btn" onclick="window.CheckKeoSimulator.simInstantFinish()">⚡ Chạy Nhanh Hết Trận</button>
                <button type="button" class="sim-btn" onclick="window.CheckKeoSimulator.resetLiveGame()">↺ Mới</button>
                <button type="button" class="sim-btn gold" onclick="window.CheckKeoSimulator.copySimReportForGemini('live', false)">📋 Copy Gửi Gemini</button>
              </div>
              <div class="sim-ctrl-grp">
                <button type="button" class="sim-btn sim-speed-btn ${simState.live.speed === 1 ? 'active' : ''}" data-sp="1" onclick="window.CheckKeoSimulator.setLiveSpeed(1)">1x</button>
                <button type="button" class="sim-btn sim-speed-btn ${simState.live.speed === 2 ? 'active' : ''}" data-sp="2" onclick="window.CheckKeoSimulator.setLiveSpeed(2)">2x</button>
                <button type="button" class="sim-btn sim-speed-btn ${simState.live.speed === 5 ? 'active' : ''}" data-sp="5" onclick="window.CheckKeoSimulator.setLiveSpeed(5)">5x</button>
                <button type="button" class="sim-btn ${sfx.enabled ? 'active' : ''}" onclick="window.CheckKeoSimulator.toggleSfx()">${sfx.enabled ? '🔊' : '🔇'}</button>
              </div>
            </div>

            <div class="sim-grid-2">
              <div>
                <div class="sim-panel-title"><span>🎯 Live Tracker (Vé Đang Lên)</span></div>
                <div class="sim-prop-list" id="ckSimLiveProps"></div>
              </div>
              <div>
                <div class="sim-panel-title"><span>🎙️ Play-by-Play Trực Tiếp</span></div>
                <div class="sim-pbp-list" id="ckSimPbp"></div>
              </div>
            </div>
            <div style="margin-top:10px;" id="ckSimBoxScore"></div>
          </div>

          <!-- PANE 3: HOMEWORK & ROSTER TUNERS -->
          <div id="ckSimHwPane" style="display:${simState.subTab === 'hw' ? 'block' : 'none'};"></div>
        </div>
      </div>
    `;
renderHeaderOnly();
updateHistoryCountBadge();
renderToolsDrawerV108();
renderHistoryDrawer();
if (simState.subTab === 'auto') renderAutoPilotTab();
else if (simState.subTab === 'ask') renderAskSimTabV113();
else if (simState.subTab === 'mc') renderMcTab();
else if (simState.subTab === 'builder') renderBuilderTabV105();
else if (simState.subTab === 'lotto') renderLottoTab();
else if (simState.subTab === 'live') { updateLiveDomFast(); setTimeout(drawCanvasFrame, 20); }
else renderHwTab();
}
function computeManualRvImpact(p, sport) {
if (!p) return { off: 0, def: 0 };
if (sport === 'NBA') {
const rawOff = (p.basePts || 0) + 0.65 * (p.baseAst || 0) - 0.38 * (p.baseMin || 18);
const off = clamp(Math.max(0.35, rawOff * 0.28), 0.35, 6.2);
const rawDef = 0.14 * (p.baseReb || 0) + 0.90 * (p.baseBlk || 0) + 1.00 * (p.baseStl || 0) - 0.08 * (p.baseMin || 18);
const def = clamp(Math.max(0, rawDef * 0.42), 0, 2.2);
return { off, def };
}
if (sport === 'NHL') {
const off = clamp(Math.max(0.05, ((p.basePts || 0.35) - 0.18) * 0.36), 0.05, 0.55);
const def = (p.pos === 'D' && (p.baseMin || 0) >= 19) ? 0.14 : 0.04;
return { off, def };
}
if (p.pos === 'QB') return { off: 4.8, def: 0 };
const scrim = (p.baseRushYds || 0) + (p.baseRecYds || 0);
return { off: clamp(scrim / 55, 0.3, 1.65), def: (p.pos === 'LB' || p.pos === 'CB' || p.pos === 'S') ? 0.55 : 0 };
}
function statusActiveFactor(st) {
return st === 'OUT' ? 0.0 : (st === 'GTD' ? 0.88 : 1.0);
}
function recalcManualRvTargets() {
const sp = simState.sport;
const t = simState.tuners;
let dAway = 0, dHome = 0;
['away', 'home'].forEach(sd => {
(simState.rosters[sd] || []).forEach(p => {
const initSt = p.initialStatus || 'ACTIVE';
const diffAct = statusActiveFactor(p.status) - statusActiveFactor(initSt); // negative when newly OUT, positive when OUT->ACTIVE
if (Math.abs(diffAct) < 0.01) return;
const rv = computeManualRvImpact(p, sp);
if (sd === 'away') {
dAway += rv.off * diffAct;
dHome -= rv.def * diffAct;
} else {
dHome += rv.off * diffAct;
dAway -= rv.def * diffAct;
}
});
});
const cap = sp === 'NBA' ? 11.5 : (sp === 'NHL' ? 1.15 : 8.5);
t.rvDeltaAway = +clamp(dAway, -cap, cap).toFixed(2);
t.rvDeltaHome = +clamp(dHome, -cap, cap).toFixed(2);
const minFloor = sp === 'NBA' ? 84 : (sp === 'NHL' ? 1.4 : 7);
t.awayTargetPts = +Math.max(minFloor, (t.baseAwayTargetPts || t.awayTargetPts) + t.rvDeltaAway).toFixed(1);
t.homeTargetPts = +Math.max(minFloor, (t.baseHomeTargetPts || t.homeTargetPts) + t.rvDeltaHome).toFixed(1);
}
async function syncFromCheckKeo(opts = {}) {
injectStyles();
const b = bridge();
const prevSp = simState.sport;
const sp = (b && b.getActiveSport) ? b.getActiveSport() : 'NBA';
const spGamesObj = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [], all: [] };
let list = (spGamesObj.today && spGamesObj.today.length) ? spGamesObj.today : (spGamesObj.all || []);
const hasRealSlate = list.length > 0;
if (opts.sportSwitch && !hasRealSlate && !simState.mounted) {
simState.sport = sp;
return;
}
if (!list.length) {
const demo = createDemoGameForSport(sp);
demo._isDemo = true;
list = [demo];
}
if (opts.background && simState.mounted && simState.activeGame && !simState.activeGame._isDemo && prevSp === sp) {
simState.gamesList = list;
updateHistoryCountBadge();
if (simState.subTab === 'auto') renderAutoPilotTab();
const freshGm = list.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === simState.selectedGameKey);
if (freshGm && !simState.live.running && !simState.hasManualEdits && !simState.loadingRoster) {
const nextSig = computeGameRosterSig(freshGm, sp);
if (nextSig && simState.lastRosterSig && nextSig !== simState.lastRosterSig) {
simState.activeGame = freshGm;
const curLegs = (b && b.getLegs) ? b.getLegs() : [];
const curHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
await hydrateGameData(freshGm, curLegs, curHw);
saveCurrentSimWorkspace();
if (b && b.showToast) b.showToast(`🔄 Đội hình/Chấn thương ${freshGm.awayAbbr} @ ${freshGm.homeAbbr} vừa cập nhật — Giả Lập đã tự tính lại 3,000 Sims!`);
}
}
return;
}
if (opts.background && !hasRealSlate && simState.mounted && simState.activeGame) {
return;
}
if (simState.mounted && simState.activeGame && !simState.activeGame._isDemo) {
saveSimSnapshotToStorage(false);
}
if (simState.live.rafId) {
cancelAnimationFrame(simState.live.rafId);
simState.live.rafId = 0;
simState.live.running = false;
}
simState.sport = sp;
simState.gamesList = list;
if (opts.manual || opts.gameKey) {
simClearedBySport[sp] = false;
}
if (!opts.manual && !opts.gameKey && simClearedBySport[sp]) {
const keepGame = list.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === simState.selectedGameKey) || list[0];
simState.activeGame = keepGame;
simState.selectedGameKey = `${keepGame.league}:${keepGame.awayAbbr}@${keepGame.homeAbbr}`;
simState.mcResults = null;
simState.rosters = { away: [], home: [] };
simState.props = [];
simState.hwFactors = [];
simState.hwNotesText = '';
simState.loadingRoster = false;
simState.autoSourceTag = '🧹 Đã xóa phiên quét — Chọn trận & bấm 🎲 Dự Báo để chạy mới.';
simState.mounted = true;
resetLiveGame();
renderAll();
return;
}
const savedWs = simWorkspacesBySport[sp];
if (!opts.manual && !opts.gameKey && savedWs && savedWs.activeGame && !savedWs.activeGame._isDemo) {
const liveMatchWs = list.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === savedWs.selectedGameKey);
const liveSigWs = liveMatchWs ? computeGameRosterSig(liveMatchWs, sp) : '';
if (!liveMatchWs || !liveSigWs || !savedWs.lastRosterSig || liveSigWs === savedWs.lastRosterSig) {
restoreSimWorkspace(sp);
simState.gamesList = list;
simState.mounted = true;
renderAll();
return;
}
}
const legs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
let chosenKey = opts.gameKey || '';
if (!chosenKey && legs.length) {
const counts = {};
legs.forEach(l => { if (l && l.gameKey && l.gameKey.startsWith(sp + ':')) counts[l.gameKey] = (counts[l.gameKey] || 0) + 1; });
const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
if (top) chosenKey = top[0];
}
if (!chosenKey && savedWs && savedWs.selectedGameKey && list.some(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === savedWs.selectedGameKey)) {
chosenKey = savedWs.selectedGameKey;
}
const chosenGame = list.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === chosenKey) || list[0];
const targetKey = `${chosenGame.league}:${chosenGame.awayAbbr}@${chosenGame.homeAbbr}`;
if (!opts.manual && !chosenGame._isDemo) {
const storedSnap = findSavedSimSnapshot(sp, targetKey, chosenGame.gameDate);
const curLiveSig = computeGameRosterSig(chosenGame, sp);
const snapFresh = storedSnap && ((Date.now() - (storedSnap.savedAt || 0)) <= SIM_SNAP_MAX_AGE_MS);
const sigMatches = storedSnap && storedSnap.rosterSig && storedSnap.rosterSig === curLiveSig;
if (storedSnap && storedSnap.mcResults && SIM_COMPAT_ENGINE_TAGS.has(storedSnap.mcResults.engineTag) && snapFresh && sigMatches && applySavedSimSnapshot(storedSnap)) {
renderAll();
return;
}
}
if (simState.hydratedGameKey !== targetKey || hasSyntheticRosters(simState.rosters)) {
simState.rosters = { away: [], home: [] };
simState.mcResults = null;
simState.hydratedGameKey = '';
}
simState.selectedGameKey = targetKey;
simState.activeGame = chosenGame;
simState.mounted = true;
try {
await hydrateGameData(chosenGame, legs, gamesHw);
saveCurrentSimWorkspace();
} catch (err) {
simState.loadingRoster = false;
simState.rosters = { away: [], home: [] };
simState.mcResults = null;
simState.hydratedGameKey = '';
simState.autoSourceTag = `⚠️ Tải dữ liệu ${chosenGame.awayAbbr} @ ${chosenGame.homeAbbr} bị gián đoạn — bấm 🎲 Dự Báo để tải lại.`;
renderAll();
}
if (opts.manual && b && b.showToast) {
b.showToast(`🎮 Đã nạp mới Homework & lưu Box Score ${chosenGame.awayAbbr} @ ${chosenGame.homeAbbr}!`);
}
}
window.CheckKeoSimulator = {
version: SIM_VERSION,
syncFromCheckKeo,
saveNow() {
saveSimSnapshotToStorage(true);
},
toggleHistoryDrawer() {
simHistoryOpen = !simHistoryOpen;
renderHistoryDrawer();
},
toggleHistoryScope() {
simHistoryShowAllSports = !simHistoryShowAllSports;
renderHistoryDrawer();
},
openSavedSnapshot(snapId) {
const list = loadSimHistoryList();
const snap = list.find(x => x.id === snapId);
if (!snap) return;
if (simState.mounted && simState.activeGame && !simState.activeGame._isDemo) {
saveSimSnapshotToStorage(false);
}
simClearedBySport[snap.sport || simState.sport] = false;
applySavedSimSnapshot(snap);
simHistoryOpen = false;
renderAll();
const b = bridge();
if (b && b.showToast) b.showToast(`📂 Đã mở lại Box Score lưu lúc ${snap.savedAtStr}: ${snap.game.awayAbbr} @ ${snap.game.homeAbbr}`);
},
copySavedSnapshot(snapId) {
const list = loadSimHistoryList();
const snap = list.find(x => x.id === snapId);
if (!snap) return;
const curBackup = buildCurrentSimSnapshot();
applySavedSimSnapshot(snap);
this.copySimReportForGemini(snap.liveSnap ? 'live' : 'mc', false);
if (curBackup && curBackup.id !== snap.id) {
applySavedSimSnapshot(curBackup);
}
},
deleteSavedSnapshot(snapId) {
const list = loadSimHistoryList().filter(x => x.id !== snapId);
writeSimHistoryList(list);
updateHistoryCountBadge();
renderHistoryDrawer();
const b = bridge();
if (b && b.showToast) b.showToast('🗑️ Đã xóa 1 trận khỏi lịch sử Box Score!');
},
clearSimHistory() {
if (simHistoryShowAllSports) {
writeSimHistoryList([]);
} else {
const rest = loadSimHistoryList().filter(x => x.sport !== simState.sport);
writeSimHistoryList(rest);
}
updateHistoryCountBadge();
renderHistoryDrawer();
const b = bridge();
if (b && b.showToast) b.showToast('🧹 Đã dọn lịch sử Box Score!');
},
onTabOpen() {
try {
injectStyles();
const b = bridge();
const sp = (b && b.getActiveSport) ? b.getActiveSport() : 'NBA';
const curLegsNow = (b && b.getLegs) ? b.getLegs() : [];
const slipSigNow = curLegsNow.map(l => l && l.id).filter(Boolean).join(',');
const curAuditNow = slipAuditBySport[sp];
const isDismissedSlip = !!(slipSigNow && dismissedSlipSigBySport[sp] === slipSigNow);
if (curLegsNow.length > 0 && !isDismissedSlip && (!curAuditNow || curAuditNow.slipSig !== slipSigNow) && !(b && b.isAiRunning && b.isAiRunning())) {
openFromScannedSlip({ autoTriggered: true });
return;
}
if (simClearedBySport[sp] && simState.mounted && simState.activeGame && simState.sport === sp) {
renderAll();
return;
}
const liveCnt = (b && b.getSportGames) ? ((b.getSportGames(sp).all || []).length) : 0;
if (!simState.mounted || !simState.activeGame || (simState.activeGame._isDemo && liveCnt > 0)) {
if (!liveCnt) {
const latestSp = loadSimHistoryList().find(x => x.sport === sp);
if (latestSp) {
applySavedSimSnapshot(latestSp);
renderAll();
return;
}
}
syncFromCheckKeo({ force: true });
} else {
renderAll();
}
} catch (err) {
const m = document.getElementById('ckSimMountV88');
if (m) m.innerHTML = `<div class="box" style="color:#fef08a;">⚠️ Lỗi khởi tạo Giả Lập: ${esc(String(err && err.message || err))}</div>`;
}
},
openFromHomework(opts = {}) {
const b = bridge();
if (opts.subTab) simState.subTab = opts.subTab;
if (b && b.switchSubView) b.switchSubView('sim');
syncFromCheckKeo({ force: true, gameKey: opts.gameKey || '', manual: true });
},
openFromScannedSlip,
setSlipAuditFilter(f) {
slipAuditFilter = f || 'ALL';
renderMcTab();
},
clearSlipAudit() {
const b = bridge();
const sp = simState.sport;
const curLegs = (b && b.getLegs) ? b.getLegs() : [];
dismissedSlipSigBySport[sp] = curLegs.map(l => l && l.id).filter(Boolean).join(',');
slipAuditSeq++;
slipAuditBySport[sp] = null;
renderMcTab();
},
resetSimScan() {
const b = bridge();
const sp = simState.sport;
const wasRunning = !!(simState.loadingRoster || (slipAuditBySport[sp] && slipAuditBySport[sp].running));
simState.hydrateSeq++;
slipAuditSeq++;
autoPilotSeq++;
if (autoPilotBySport[sp]) {
const apR = autoPilotBySport[sp];
apR.aborted = true;
apR.running = false;
apR.hwPhase = false;
if (apR._hwAbortCtrl) { try { apR._hwAbortCtrl.abort(); } catch (e) {} apR._hwAbortCtrl = null; }
if (apR._runAbortCtrl) { try { apR._runAbortCtrl.abort(); } catch (e) {} apR._runAbortCtrl = null; }
if (apR._wakeLock) { try { apR._wakeLock.release(); } catch (e) {} apR._wakeLock = null; }
}
simState.loadingRoster = false;
if (simState.live && simState.live.rafId) {
cancelAnimationFrame(simState.live.rafId);
simState.live.rafId = 0;
}
if (simState.live) simState.live.running = false;
if (b && b.setComputeBusy) b.setComputeBusy(false);
const curLegs = (b && b.getLegs) ? b.getLegs() : [];
dismissedSlipSigBySport[sp] = curLegs.map(l => l && l.id).filter(Boolean).join(',');
simClearedBySport[sp] = true;
slipAuditBySport[sp] = null;
simWorkspacesBySport[sp] = null;
if (simState.activeGame && !simState.activeGame._isDemo) {
const curSnapId = makeSimSnapId(simState.activeGame, sp);
if (curSnapId) {
const restHist = loadSimHistoryList().filter(x => x.id !== curSnapId);
writeSimHistoryList(restHist);
}
}
simState.mcResults = null;
simState.hydratedGameKey = '';
simState.props = [];
simState.rosters = { away: [], home: [] };
simState.hwFactors = [];
simState.hwNotesText = '';
simState.realStatsCount = 0;
simState.hasManualEdits = false;
simState.lastRosterSig = '';
simState.autoSourceTag = '🧹 Đã xóa phiên quét — Chọn trận & bấm 🎲 Dự Báo để chạy mới.';
resetLiveGame();
updateHistoryCountBadge();
renderAll();
if (b && b.showToast) {
b.showToast(wasRunning
? '⏹ Đã dừng & xóa sạch quá trình quét Giả Lập (Giỏ SGPx & Giỏ Loto vẫn giữ nguyên)!'
: '🧹 Đã xóa sạch phiên quét Giả Lập (Giỏ SGPx & Giỏ Loto vẫn giữ nguyên)!');
}
},
slipFocusGame(gk) {
this.selectGame(gk);
},
slipNudgeLeg(idx, delta) {
const audit = getActiveSlipAudit();
if (!audit || !audit.legs[idx]) return;
const lg = audit.legs[idx];
const nextLine = +(lg.line + delta).toFixed(1);
lg.line = (lg.dir === 'SPREAD') ? nextLine : Math.max(0.5, nextLine);
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
scoreSlipLegFromVals(lg, cProf, simState.sport);
recomputeSlipAuditJoint(audit);
renderMcTab();
},
slipFlipDir(idx) {
const audit = getActiveSlipAudit();
if (!audit || !audit.legs[idx]) return;
const lg = audit.legs[idx];
if (lg.dir !== 'OVER' && lg.dir !== 'UNDER') return;
lg.dir = lg.dir === 'OVER' ? 'UNDER' : 'OVER';
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
scoreSlipLegFromVals(lg, cProf, simState.sport);
recomputeSlipAuditJoint(audit);
renderMcTab();
},
slipResetLeg(idx) {
const audit = getActiveSlipAudit();
if (!audit || !audit.legs[idx]) return;
const lg = audit.legs[idx];
lg.line = lg.origLine;
lg.dir = lg.origDir;
if (lg.origDir === 'ML') lg.metric = 'ML';
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
scoreSlipLegFromVals(lg, cProf, simState.sport);
recomputeSlipAuditJoint(audit);
renderMcTab();
},
slipApplyAutoFix(idx) {
const audit = getActiveSlipAudit();
if (!audit || !audit.legs[idx] || !audit.legs[idx].autoFix) return;
const lg = audit.legs[idx];
const fx = lg.autoFix;
lg.dir = fx.dir;
lg.line = fx.line;
if (fx.metric) lg.metric = fx.metric;
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
scoreSlipLegFromVals(lg, cProf, simState.sport);
recomputeSlipAuditJoint(audit);
renderMcTab();
if (b && b.showToast) b.showToast(`✨ Đã chỉnh ${lg.player} → ${formatSlipLegLabel(lg, simState.sport)} (Ăn ${lg.hitPct}%)!`);
},
slipAutoFixAll() {
const audit = getActiveSlipAudit();
if (!audit) return;
const b = bridge();
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
let fixed = 0;
audit.legs.forEach(lg => {
if (lg.verdict !== 'green' && lg.autoFix) {
lg.dir = lg.autoFix.dir;
lg.line = lg.autoFix.line;
if (lg.autoFix.metric) lg.metric = lg.autoFix.metric;
scoreSlipLegFromVals(lg, cProf, simState.sport);
fixed++;
}
});
recomputeSlipAuditJoint(audit);
renderMcTab();
if (b && b.showToast) b.showToast(`✨ Đã tự động chỉnh chuẩn ${fixed} chân sang mốc đạt 🟢!`);
},
slipRemoveLeg(idx) {
const audit = getActiveSlipAudit();
if (!audit) return;
audit.legs.splice(idx, 1);
recomputeSlipAuditJoint(audit);
renderMcTab();
},
slipRemoveAllReds() {
const audit = getActiveSlipAudit();
if (!audit) return;
const before = audit.legs.length;
audit.legs = audit.legs.filter(l => l.verdict !== 'red');
const cut = before - audit.legs.length;
recomputeSlipAuditJoint(audit);
renderMcTab();
const b = bridge();
if (b && b.showToast) b.showToast(`✂️ Đã cắt bỏ ${cut} chân 🔴 khỏi vé!`);
},
slipCopyGambly(onlyGreen = false) {
const b = bridge();
const audit = getActiveSlipAudit();
if (!audit || !audit.legs.length) return;
const picked = onlyGreen ? audit.legs.filter(l => l.verdict === 'green') : audit.legs.filter(l => !l.isOut);
if (!picked.length) {
if (b && b.showToast) b.showToast('Không có chân nào đạt điều kiện để copy!');
return;
}
const sp = simState.sport;
const lines = picked.map(lg => '- ' + formatSlipLegGambly(lg, sp));
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
if (b && b.copyText) {
b.copyText(out, `⚡ Đã copy ${lines.length} chân${onlyGreen ? ' 🟢' : ' đã chỉnh'} (.5 chuẩn Gambly)!`);
}
},
slipCopyReportGemini(forceModal = false) {
const b = bridge();
const audit = getActiveSlipAudit();
if (!audit || !audit.legs.length) return;
const sp = simState.sport;
const gList = Object.values(audit.gameResults || {});
const lines = [
`CHECK KÈO ${SIM_VERSION} · CHẤM TOÀN VÉ 3,000 SIMS [${sp}] (${audit.legs.length} chân · ${gList.length} trận)`,
`🔗 Xác suất ăn gộp: **${audit.jointHitPct}%** (Fair ${audit.fairOddsStr} · Độc lập ${audit.indepHitPct}%) | 🟢${audit.cntG} · 🟡${audit.cntY} · 🔴${audit.cntR}`,
gList.length ? `🏟️ Tỉ số 3,000 Sims: ${gList.map(gr => `${gr.awayAbbr} ${gr.avgAway}-${gr.avgHome} ${gr.homeAbbr} (Tot ${gr.avgTotal})`).join(' | ')}` : '',
'',
...audit.legs.map((lg, i) => {
const ic = lg.verdict === 'green' ? '🟢' : (lg.verdict === 'red' ? '🔴' : '🟡');
const adj = lg.isAdjusted ? ` [Đã chỉnh từ ${lg.origDir} ${lg.origLine}]` : '';
if (lg.unmapped || lg.isOut) {
return `${i + 1}. ${ic} ${lg.player} (${lg.matchup}) ${formatSlipLegLabel(lg, sp)} — ${lg.isOut ? lg.needAdjustReason : lg.unmappedReason}`;
}
const isTm = (lg.dir === 'SPREAD' || lg.dir === 'ML' || lg.metric === 'GAME_TOTAL' || lg.metric === 'TEAM_TOTAL');
const cushTxt = isTm ? `${lg.cushPts >= 0 ? '+' : ''}${lg.cushPts}${sp === 'NHL' ? 'b' : 'đ'}` : `${lg.cushPct >= 0 ? '+' : ''}${lg.cushPct}%`;
return `${i + 1}. ${ic} ${lg.player} (${lg.matchup}) ${formatSlipLegLabel(lg, sp)}${adj} | Sim TB: ${lg.mean} (${lg.p20}-${lg.p80}) · Ăn ${lg.hitPct}% · Đệm ${cushTxt}`;
}),
'',
'EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:',
...audit.legs.filter(l => !l.isOut).map(lg => '- ' + formatSlipLegGambly(lg, sp))
].filter(x => x !== undefined);
const out = lines.join('\n');
const okMsg = `📋 Đã copy Báo Cáo Chấm Toàn Vé (${audit.legs.length} chân · 3,000 Sims) gửi Gemini!`;
if (forceModal && b && b.openCopyModal) b.openCopyModal(out, okMsg);
else if (b && b.copyText) b.copyText(out, okMsg);
},
selectGame(gk) {
const b = bridge();
if (simState.subTab === 'auto') simState.subTab = 'mc';
if (v109Prefs && v109Prefs.singleReroll) {
v109Prefs.singleReroll.under_floor = 0;
v109Prefs.singleReroll.sync_sat = 0;
}
simClearedBySport[simState.sport] = false;
if (simState.mounted && simState.activeGame && !simState.activeGame._isDemo && simState.mcResults) {
saveSimSnapshotToStorage(false);
}
const gm = simState.gamesList.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === gk);
if (!gm) return;
const saved = findSavedSimSnapshot(simState.sport, gk, gm.gameDate);
const curLiveSig = computeGameRosterSig(gm, simState.sport);
const snapFresh = saved && ((Date.now() - (saved.savedAt || 0)) <= SIM_SNAP_MAX_AGE_MS);
const sigMatches = saved && saved.rosterSig && saved.rosterSig === curLiveSig;
if (saved && saved.mcResults && SIM_COMPAT_ENGINE_TAGS.has(saved.mcResults.engineTag) && snapFresh && sigMatches && applySavedSimSnapshot(saved)) {
renderAll();
if (b && b.showToast) b.showToast(`📂 Đã mở Box Score mới nhất (${saved.savedAtStr}) · Bấm 🔄 Đồng bộ lại nếu muốn ép tải mới.`);
return;
}
simState.selectedGameKey = gk;
simState.activeGame = gm;
simState.hydratedGameKey = '';
simState.rosters = { away: [], home: [] };
simState.mcResults = null;
const legs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
hydrateGameData(gm, legs, gamesHw);
},
switchSubTab(tb) {
simState.subTab = tb;
const g = simState.activeGame;
const curGk = g ? `${simState.sport}:${g.awayAbbr}@${g.homeAbbr}` : '';
const needRealLoad = (tb === 'mc' || tb === 'lotto' || tb === 'live' || tb === 'hw') &&
g && !g._isDemo && !simState.loadingRoster &&
(!simState.mcResults || simState.hydratedGameKey !== curGk || hasSyntheticRosters(simState.rosters) || isMcForecastSynthetic(simState.mcResults));
if (needRealLoad) {
const b = bridge();
const legs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
hydrateGameData(g, legs, gamesHw);
return;
}
renderAll();
},
toggleLivePlay,
simInstantFinish,
resetLiveGame() { resetLiveGame(); updateLiveDomFast(); },
setLiveSpeed,
toggleSfx() { sfx.enabled = !sfx.enabled; renderAll(); },
async runMonteCarlo(n) {
const b = bridge();
const wasOtherTab = simState.subTab !== 'mc';
simState.subTab = 'mc';
simClearedBySport[simState.sport] = false;
const curGkRun = simState.activeGame ? `${simState.sport}:${simState.activeGame.awayAbbr}@${simState.activeGame.homeAbbr}` : '';
if (simState.loadingRoster && simState.selectedGameKey === curGkRun) {
renderAll();
return;
}
const needsHydrate = !simState.rosters.away.length || !simState.rosters.home.length || simState.hydratedGameKey !== curGkRun || hasSyntheticRosters(simState.rosters);
if (needsHydrate && simState.activeGame) {
const legs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
await hydrateGameData(simState.activeGame, legs, gamesHw);
saveCurrentSimWorkspace();
return;
}
if (wasOtherTab) renderAll();
const mcHost = document.getElementById('ckSimMcPane');
if (mcHost && simState.activeGame) {
mcHost.style.display = 'block';
        mcHost.innerHTML = `<div style="padding:16px 12px;border-radius:13px;background:rgba(8, 39, 22, 0.86);border:1.4px solid rgba(254,240,138,0.72);text-align:center;">
          <div style="font-size:13px;font-weight:900;color:#fef08a;margin-bottom:5px;">🎲 Đang chạy ${(n || 3000).toLocaleString()} Sims cho ${esc(simState.activeGame.awayAbbr)} @ ${esc(simState.activeGame.homeAbbr)}...</div>
          <div style="font-size:11px;color:#fef3c7;">Đang tính phân phối Box Score &amp; chốt tỉ số...</div>
        </div>`;
}
await new Promise(r => setTimeout(r, 20));
if (b && b.setComputeBusy) b.setComputeBusy(true);
try {
await runMonteCarloAsync(n || 3000, false);
renderAll();
} catch (err) {
if (b && b.showToast) b.showToast(`⚠️ Lỗi chạy Sims: ${String(err && err.message || err).slice(0, 80)}`);
renderAll();
} finally {
if (b && b.setComputeBusy) b.setComputeBusy(false);
}
},
cycleStatus(sd, idx) {
const p = simState.rosters[sd] && simState.rosters[sd][idx];
if (!p) return;
simState.hasManualEdits = true;
p.status = p.status === 'ACTIVE' ? 'GTD' : (p.status === 'GTD' ? 'OUT' : 'ACTIVE');
p.outWeight = (p.status === 'OUT' && p.initialStatus !== 'OUT') ? 0.85 : (p.status === 'OUT' ? 0.20 : 1.0);
const g = simState.activeGame;
const b = bridge();
recalcManualRvTargets();
const roomAlerts = (b && b.getGameRoomAlerts && g) ? b.getGameRoomAlerts(g) : [];
const intelItems = (b && b.getIntelMemory) ? b.getIntelMemory() : [];
['away', 'home'].forEach(sideKey => {
const oppSideKey = sideKey === 'away' ? 'home' : 'away';
const oppAbbr = sideKey === 'away' ? g.homeAbbr : g.awayAbbr;
const oppHasCenterOut = simState.sport === 'NBA' && (simState.rosters[oppSideKey] || []).some(op =>
op.status === 'OUT' && String(op.pos || '').toUpperCase() === 'C' && ((op.baseMin || 0) >= 20 || (op.baseReb || 0) >= 6.5)
);
const ownAbbrCyc = sideKey === 'away' ? g.awayAbbr : g.homeAbbr;
applyHomeworkAndRebalance(simState.rosters[sideKey], simState.sport, sideKey, {
ownRoomAlerts: roomAlerts.filter(a => a.team === ownAbbrCyc),
oppRoomAlerts: roomAlerts.filter(a => a.team === oppAbbr),
oppCenterOut: oppHasCenterOut,
intelItems,
aiHw: ((b && b.getGamesHomework) ? b.getGamesHomework() : []).find(gh => gh && (gh.gameKey === simState.selectedGameKey || normStr(gh.matchup).includes(normStr(g.awayAbbr)))),
targetPts: sideKey === 'away' ? simState.tuners.awayTargetPts : simState.tuners.homeTargetPts
});
});
runMonteCarlo(3000, true);
resetLiveGame();
saveCurrentSimWorkspace();
renderHwTab();
const myDelta = sd === 'away' ? simState.tuners.rvDeltaAway : simState.tuners.rvDeltaHome;
const myTgt = sd === 'away' ? simState.tuners.awayTargetPts : simState.tuners.homeTargetPts;
const teamLbl = sd === 'away' ? g.awayAbbr : g.homeAbbr;
if (b && b.showToast) b.showToast(`🔄 ${p.name} → ${p.status} | ${teamLbl} mục tiêu ${myTgt}đ (RV ${myDelta >= 0 ? '+' : ''}${myDelta}) · Đã chạy lại 3,000 Sims!`);
},
setTuner(key, val, labelEl) {
if (typeof val === 'boolean') simState.tuners[key] = val;
else {
simState.tuners[key] = parseFloat(val);
if (labelEl) labelEl.textContent = Math.round(simState.tuners[key] * 100) + '%';
}
runMonteCarlo(3000, true);
},
quickPickFromBox(pName, side, metric, meanVal, periodScope = '') {
const b = bridge();
const pSc = String(periodScope || '').trim();
if (!pName || meanVal <= (pSc ? 0.15 : 0.3)) return;
let line;
if (pSc) {
line = meanVal >= 5.2 ? Math.max(0.5, Math.floor(meanVal * 0.72) - 0.5) : (meanVal >= 2.2 ? 1.5 : 0.5);
} else if (simState.sport === 'NHL' && metric === 'SOG') line = 1.5;
else if (simState.sport === 'NHL' && (metric === 'PTS' || metric === 'GOALS' || metric === 'AST')) line = 0.5;
else if (simState.sport === 'NBA' && (metric === 'BLK' || metric === 'STL')) line = meanVal >= 1.9 ? 1.5 : 0.5;
else if (simState.sport === 'NFL' && /YDS/.test(metric)) line = Math.max(9.5, Math.floor((meanVal * 0.87) / 5) * 5 - 0.5);
else line = Math.max(0.5, Math.floor(meanVal * 0.88) - 0.5);
const exists = simState.props.find(x => normStr(x.player) === normStr(pName) && x.metric === metric && (x.periodScope || '') === pSc);
if (exists) {
if (b && b.showToast) b.showToast(`✅ Đã có ${pName} ${pSc ? pSc + ' ' : ''}${SHORT_METRIC[metric] || metric} trong Vé Đang Lên!`);
return;
}
simState.props.push({
id: 'qb_' + Date.now() + Math.random().toString(36).slice(2, 5),
player: pName, side, metric, dir: 'OVER', line,
periodScope: pSc || undefined,
source: 'builder', gameKey: simState.selectedGameKey
});
runMonteCarlo(3000, true);
renderMcTab();
if (b && b.showToast) b.showToast(`➕ Đã thêm ${pName} ${pSc ? pSc + ' ' : ''}Over ${line} ${SHORT_METRIC[metric] || metric} vào Vé!`);
},
addAutoPick(idx) {
const b = bridge();
const pk = simState.mcResults && simState.mcResults.autoPicks && simState.mcResults.autoPicks[idx];
if (!pk) return;
const dup = simState.props.find(x => normStr(x.player) === normStr(pk.player));
if (dup) {
if (b && b.showToast) b.showToast(`⚠️ ${pk.player} đã có trong Vé (tránh lặp cầu thủ)!`);
return;
}
const curAudit = getActiveSlipAudit();
if (curAudit && !curAudit.running && curAudit.legs.length > 0 && simState.activeGame && simState.mcResults) {
const g = simState.activeGame;
const gk = simState.selectedGameKey;
const dupInAudit = curAudit.legs.find(x => normStr(x.player) === normStr(pk.player) && x.metric === pk.metric);
if (dupInAudit) {
if (b && b.showToast) b.showToast(`⚠️ ${pk.player} đã có trong Vé Toàn Trận!`);
return;
}
const newSl = {
id: 'ap_' + Date.now() + idx,
origRaw: `${pk.player} ${pk.dir} ${pk.line} ${SHORT_METRIC[pk.metric] || pk.metric}`,
hwStatus: 'green', gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`, matchupFull: `${g.awayName || g.awayAbbr} vs ${g.homeName || g.homeAbbr}`,
teamAbbr: pk.teamAbbr || '', teamName: '', side: pk.side,
player: pk.player, metric: pk.metric, dir: pk.dir, line: pk.line, origLine: pk.line, origDir: pk.dir,
isVoided: false, isMultiPlayer: false, unmapped: false, unmappedReason: '', isOut: false, isGtd: false,
vals: null, hist: [], autoFix: null, needAdjustReason: ''
};
extractValsForSlipLeg(newSl, simState.mcResults, simState.rosters, g, simState.sport);
const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', label: 'Mainline 10%' };
scoreSlipLegFromVals(newSl, cProf, simState.sport);
curAudit.legs.push(newSl);
recomputeSlipAuditJoint(curAudit);
renderMcTab();
if (b && b.showToast) b.showToast(`➕ Đã thêm ${pk.player} ${pk.dir} ${pk.line} ${SHORT_METRIC[pk.metric] || pk.metric} vào Vé Toàn Trận (${curAudit.legs.length} chân)!`);
return;
}
simState.props.push({
id: 'ap_' + Date.now() + idx,
player: pk.player, side: pk.side, metric: pk.metric, dir: pk.dir, line: pk.line,
source: 'builder', gameKey: simState.selectedGameKey
});
runMonteCarlo(3000, true);
renderMcTab();
if (b && b.showToast) b.showToast(`➕ Đã lên kèo: ${pk.player} ${pk.dir} ${pk.line} ${SHORT_METRIC[pk.metric] || pk.metric}`);
},
addCustomProp() {
const pName = document.getElementById('ckSimAddPlayer')?.value;
const metric = document.getElementById('ckSimAddMetric')?.value;
const dir = document.getElementById('ckSimAddDir')?.value || 'OVER';
const line = parseFloat(document.getElementById('ckSimAddLine')?.value);
if (!pName || Number.isNaN(line)) return;
const side = simState.rosters.away.some(p => p.name === pName) ? 'away' : 'home';
simState.props.push({
id: 'cp_' + Date.now(), player: pName, side, metric, dir, line,
source: 'builder', gameKey: simState.selectedGameKey
});
runMonteCarlo(3000, false);
},
nudgePropLine(idx, delta) {
const pr = simState.props[idx];
if (!pr) return;
pr.line = Math.max(0.5, +(pr.line + delta).toFixed(1));
runMonteCarlo(3000, true);
renderMcTab();
},
removeProp(idx) {
simState.props.splice(idx, 1);
runMonteCarlo(3000, true);
renderMcTab();
},
copyGamblySlip() {
const b = bridge();
const mc = simState.mcResults;
if (!mc || !mc.props.length) return;
const lines = mc.props.map(p => {
const dirWord = p.dir === 'UNDER' ? 'Under' : 'Over';
const mLbl = formatGamblyMetricLabel(p.metric, p.line);
const pPre = p.periodScope ? (PERIOD_GAMBLY_PREFIX[p.periodScope] || `${p.periodScope} `) : '';
return `- ${p.player} ${dirWord} ${p.line} ${pPre}${mLbl}`;
});
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
if (b && b.copyText) b.copyText(out, `⚡ Đã copy ${lines.length} chân (.5 chuẩn Gambly) từ Dự Báo Giả Lập!`);
},
runAutoPilotScan: runAutoPilotScanV94,
gradeAutoPilotBacktest: gradeAutoPilotBacktestV95,
toggleAutoPilotTestMode() {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
ap.testMode = !ap.testMode;
renderAutoPilotTab();
const b = bridge();
if (b && b.showToast) {
b.showToast(ap.testMode
? '🧪 Đã BẬT Backtest — mở cả trận đã/đang đá & lịch nhiều ngày (T→T+2)!'
: '🔒 Đã TẮT Backtest — quay về Đánh Thật (chỉ quét đúng ngày đang chọn, khóa trận đã đá).');
}
},
toggleAutoPilotAiHomework() {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
simFoldOpen.apOpts = true;
ap.useAiHomework = !(ap.useAiHomework !== false);
saveAutoPilotCacheV94(simState.sport);
rerenderKeepScrollV1081(renderAutoPilotTab);
const b = bridge();
if (b && b.showToast) {
b.showToast(ap.useAiHomework
? '🧠 Đã BẬT tự làm Homework 13 BOX + Coach/QB trước khi chạy Sim!'
: '⚡ Đã TẮT AI 13 BOX — Tự Lái sẽ chạy nhanh bằng dữ liệu cứng Tầng 1.');
}
},
async refreshGameHomework13Box() {
const b = bridge();
const g = simState.activeGame;
if (!g || g._isDemo) return;
if (!b || !b.hasAiKeyReady || !b.hasAiKeyReady()) {
if (b && b.showToast) b.showToast('🔑 Chưa gắn Gemini API Key ở ⚙️ Cài đặt — gắn Key để chạy AI 13 BOX + Coach/QB!');
return;
}
if (b.showToast) b.showToast(`🧠 Đang chạy lại Master Homework 13 BOX + Search Live cho ${g.awayAbbr} @ ${g.homeAbbr}...`);
const legs = (b && b.getLegs) ? b.getLegs() : [];
const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
await hydrateGameData(g, legs, gamesHw, { forceAiHw: true });
saveCurrentSimWorkspace();
if (b.showToast) b.showToast(`✅ Đã bơm 13 BOX + Coach/QB mới nhất & chốt lại 3,000 Sims!`);
},
toggleAutoPilotPlayoffPace() {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
simFoldOpen.apOpts = true;
ap.playoffPace = !ap.playoffPace;
saveAutoPilotCacheV94(simState.sport);
rerenderKeepScrollV1081(renderAutoPilotTab);
const b = bridge();
if (b && b.showToast) {
b.showToast(ap.playoffPace
? '🛡️ Đã BẬT Nhịp Playoff (-8% Pace · +3% Thủ) — bấm Quét lại để áp dụng cho trận chung kết/thủ chặt!'
: '🏀 Đã TẮT Nhịp Playoff — quay về nhịp Regular Season chuẩn.');
}
},
skipAutoPilotHwToSim() {
const ap = autoPilotBySport[simState.sport];
if (ap && ap.running && ap.hwPhase) {
if (ap._hwAbortCtrl) {
try { ap._hwAbortCtrl.abort(); } catch (e) {}
}
ap.hwPhase = false;
ap.progressText = '⏭️ Đang chuyển thẳng sang Bước 2/2 (Pure Sim 1,500 sims/trận)...';
renderAutoPilotTab();
const b = bridge();
if (b && b.showToast) b.showToast('⏭️ Đã bỏ qua phần 13 BOX còn lại — chuyển thẳng sang chạy Sim!');
}
},
toggleToolsDrawer() {
simToolsDrawerOpenV108 = !simToolsDrawerOpenV108;
if (!simToolsDrawerOpenV108) simHistoryOpen = false;
renderToolsDrawerV108();
renderHistoryDrawer();
const btn = document.getElementById('ckSimToolsBtn');
if (btn) btn.classList.toggle('active', simToolsDrawerOpenV108);
},
openSubTool(tb) {
simToolsDrawerOpenV108 = false;
this.switchSubTab(tb);
},
runAllSportsScan: runAllSportsScanV108,
copyAllSportsForGemini(includeBoxScore = false, forceModal = false) {
const b = bridge();
const txt = buildAllSportsMlSpreadPackV108(!!includeBoxScore);
if (!txt) {
if (b && b.showToast) b.showToast('Chưa có trận nào được quét — bấm 🚀 Quét Cả 3 Môn trước!');
return;
}
const sum3 = getAllSportsSummaryV108();
const msg = includeBoxScore
? `📊 Đã copy FULL ${sum3.totalScanned} trận (ML + Spread + Box Score) gửi Gemini!`
: `📋 Đã copy ${sum3.totalScanned} trận 3 môn (ML + Spread) gửi Gemini!`;
if (forceModal && b && b.openCopyModal) b.openCopyModal(txt, msg);
else if (b && b.copyText) b.copyText(txt, msg);
},
stopAutoPilotScan() {
if (multiSportScanV108.running) {
multiSportScanV108.aborted = true;
autoPilotSeq++;
multiSportScanV108.progressText = '⏹ Đang dừng & chốt ngay kết quả đã quét...';
renderAutoPilotTab();
return;
}
const ap = autoPilotBySport[simState.sport];
if (ap && ap.running) {
ap.aborted = true;
autoPilotSeq++;
if (ap._hwAbortCtrl) { try { ap._hwAbortCtrl.abort(); } catch (e) {} }
if (ap._runAbortCtrl) { try { ap._runAbortCtrl.abort(); } catch (e) {} }
ap.progressText = '⏹ Đang dừng & chốt ngay kết quả đã quét...';
renderAutoPilotTab();
}
},
setAutoPilotWindow(win) {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
simFoldOpen.apOpts = true;
ap.windowFilter = (win === 'early' || win === 'late') ? win : 'all';
rerenderKeepScrollV1081(renderAutoPilotTab);
},
setAutoPilotDir(dir) {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
simFoldOpen.apOpts = true;
ap.dirFilter = (dir === 'mix' || dir === 'under') ? dir : 'over';
ap.reroll.core = 0; ap.reroll.mid = 0;
if (ap.seenCooldown) { ap.seenCooldown.core = []; ap.seenCooldown.mid = []; }
ap.legSwaps.core = {}; ap.legSwaps.mid = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
rerenderKeepScrollV1081(renderAutoPilotTab);
},
setAutoPilotLegMode(lm) {
const ap = autoPilotBySport[simState.sport];
if (!ap || ap.running) return;
simFoldOpen.apOpts = true;
ap.legMode = ['3', '4', '5'].includes(String(lm)) ? String(lm) : 'auto';
ap.legSwaps = { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {} };
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
rerenderKeepScrollV1081(renderAutoPilotTab);
},
setAutoPilotBombStyle(st) {
const ap = autoPilotBySport[simState.sport];
if (!ap) return;
ap.bombStyle = (st === 'reb' || st === '3pm' || st === 'blk') ? st : 'mix';
ap.reroll.bomb = 0;
if (!ap.seenCooldown) ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [] };
ap.seenCooldown.bomb = [];
ap.legSwaps.bomb = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
renderAutoPilotTab();
},
setAutoPilotNflBombMode(mode) {
const ap = autoPilotBySport[simState.sport];
if (!ap) return;
ap.nflBombMode = (mode === 'alt_yards') ? 'alt_yards' : 'td';
ap.reroll.bomb = 0;
if (!ap.seenCooldown) ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [] };
ap.seenCooldown.bomb = [];
ap.legSwaps.bomb = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
renderAutoPilotTab();
const b = bridge();
if (b && b.showToast) {
b.showToast(ap.nflBombMode === 'alt_yards'
? '📈 Đã chuyển Vé 3 NFL sang Trần Alt Yards (P80–P90 · 0% thuế SGP)!'
: '🏈 Đã chuyển Vé 3 NFL sang Thuần TD (4 chủ công Red-Zone)!');
}
},
setBuilderView(v) {
const l2 = layer2BySport[simState.sport];
if (!l2) return;
l2.ui.view = (v === 'ev') ? 'ev' : 'list';
renderBuilderTabV105();
},
setBuilderFilter(key, val) {
const l2 = layer2BySport[simState.sport];
if (!l2 || !key) return;
l2.ui[key] = val;
if (['parlayLegs', 'maxPerGame', 'targetOddTier'].includes(key) && l2.ui.builtTicket) {
buildCustomParlayV105(simState.sport);
}
renderBuilderTabV105();
},
setBuilderSearch(val) {
const l2 = layer2BySport[simState.sport];
if (!l2) return;
l2.ui.search = String(val || '');
renderBuilderTabV105();
},
toggleBuilderFlag(key) {
const l2 = layer2BySport[simState.sport];
if (!l2 || !key) return;
l2.ui[key] = !l2.ui[key];
if (key === 'blockTrash' && l2.ui.builtTicket) buildCustomParlayV105(simState.sport);
renderBuilderTabV105();
},
setBuilderPasteRaw(txt) {
const l2 = layer2BySport[simState.sport];
if (!l2) return;
l2.ui.pasteText = String(txt || '');
},
captureCurrentMcToBuilder() {
const sp = simState.sport;
if (simState.activeGame && simState.mcResults && !isMcForecastSynthetic(simState.mcResults)) {
captureLayer2FromMcV105(sp, simState.activeGame, simState.mcResults, simState.rosters, simState.tuners);
renderBuilderTabV105();
const b = bridge();
if (b && b.showToast) b.showToast(`✅ Đã nạp ${simState.activeGame.awayAbbr} @ ${simState.activeGame.homeAbbr} vào Tầng 2!`);
}
},
clearLayer2Sport() {
const sp = simState.sport;
layer2BySport[sp] = makeEmptyLayer2State(sp);
saveLayer2CacheV105(sp);
renderBuilderTabV105();
const b = bridge();
if (b && b.showToast) b.showToast(`🧹 Đã xóa dữ liệu Tầng 2 (${sp}).`);
},
addBuilderPickToBasket(gameKey, playerName, metric, dir, lineVal) {
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2) return;
const gm = l2.games && l2.games[gameKey];
const pObj = gm ? (gm.players || []).find(p => p.name === playerName) : findLayer2PlayerV105(sp, playerName);
if (!pObj) return;
const stKey = metricToBoxStatKey(metric);
const stObj = pObj.stats && stKey ? pObj.stats[stKey] : null;
if (!stObj) return;
const simHitPct = evalHitPctFromStatV105(stObj, dir, lineVal, metric);
if (simHitPct === null) return;
const simProb = clamp(simHitPct / 100, 0.01, 0.99);
const fairOdd = probToFairOddStr(simProb);
const item = {
id: `bsk_${normStr(pObj.name)}_${metric}_${dir}_${lineVal}`,
player: pObj.name,
gameKey: pObj.gameKey,
matchup: pObj.matchup,
teamAbbr: pObj.teamAbbr,
pos: pObj.pos,
status: pObj.status,
metric, dir, line: Number(lineVal),
simHitPct, fairOdd,
mean: stObj.mean, p20: stObj.p20, p80: stObj.p80,
odd: -110, oddStr: fairOdd, decOdd: +(1 / simProb).toFixed(4),
hasExplicitOdd: false, evPct: 0, edgePct: 0, hardTrash: false, selected: true
};
const exists = (l2.ui.customBasket || []).some(x => x.id === item.id);
if (!exists) {
l2.ui.customBasket.push(item);
const b = bridge();
if (b && b.showToast) b.showToast(`➕ Đã thêm ${pObj.name} ${dir} ${lineVal} ${SHORT_METRIC[metric] || metric} (${simHitPct}%) vào rổ ghép vé!`);
}
renderBuilderTabV105();
},
removeBuilderBasketLeg(idx) {
const l2 = layer2BySport[simState.sport];
if (!l2 || !Array.isArray(l2.ui.customBasket)) return;
l2.ui.customBasket.splice(idx, 1);
if (l2.ui.builtTicket) buildCustomParlayV105(simState.sport);
renderBuilderTabV105();
},
clearBuilderBasket() {
const l2 = layer2BySport[simState.sport];
if (!l2) return;
l2.ui.customBasket = [];
if (l2.ui.builtTicket) buildCustomParlayV105(simState.sport);
renderBuilderTabV105();
},
runLayer2EvScan() {
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2) return;
const ta = document.getElementById('ckSimLayer2Paste');
if (ta) l2.ui.pasteText = ta.value;
const parsed = parseSingleBookPasteV105(l2.ui.pasteText, sp);
l2.ui.evGraded = gradeLayer2PropsV105(parsed, sp, l2.ui.bookName);
l2.ui.rerollIdx = 0;
buildCustomParlayV105(sp);
renderBuilderTabV105();
const b = bridge();
const matchedCnt = l2.ui.evGraded.filter(x => x.matched && x.simHitPct !== null).length;
if (b && b.showToast) {
b.showToast(parsed.length
? `⚡ Đã chấm ${matchedCnt}/${parsed.length} kèo ${l2.ui.bookName} với lõi Sim (0% nhiễu)!`
: '⚠️ Chưa đọc được dòng kèo nào — hãy dán theo dạng "Tên Cầu Thủ Over 16.5 PTS -115" hoặc "Tên 25+ PTS +240".');
}
},
importOddsPayloadV105(propsArray, bookLabel = 'API') {
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2 || !Array.isArray(propsArray)) return [];
const normalized = propsArray.map((p, i) => ({
id: `api_${i}_${normStr(p.player)}_${p.metric}_${p.dir}_${p.line}`,
rawPlayer: p.player,
dir: p.dir === 'UNDER' ? 'UNDER' : 'OVER',
line: Number(p.line),
metric: p.metric,
odd: Number(p.odd || p.bestOdd) || -110,
hasExplicitOdd: true
}));
l2.ui.bookName = bookLabel;
l2.ui.evGraded = gradeLayer2PropsV105(normalized, sp, bookLabel);
l2.ui.view = 'ev';
buildCustomParlayV105(sp);
if (simState.subTab === 'builder') renderBuilderTabV105();
return l2.ui.evGraded;
},
clearLayer2Ev() {
const l2 = layer2BySport[simState.sport];
if (!l2) return;
l2.ui.pasteText = '';
l2.ui.evGraded = [];
l2.ui.builtTicket = null;
renderBuilderTabV105();
},
toggleEvLegSelect(idx) {
const l2 = layer2BySport[simState.sport];
if (!l2 || !l2.ui.evGraded || !l2.ui.evGraded[idx]) return;
l2.ui.evGraded[idx].selected = !l2.ui.evGraded[idx].selected;
renderBuilderTabV105();
},
buildCustomParlayClick() {
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2) return;
l2.ui.rerollIdx = 0;
const tk = buildCustomParlayV105(sp);
renderBuilderTabV105();
const b = bridge();
if (b && b.showToast) {
b.showToast(tk
? `🎟️ Đã ghép vé ${tk.legCount} chân (${tk.allHaveBookOdds ? `Sàn ${tk.bookOddsStr} · ` : ''}Fair ${tk.fairOddsStr})!`
: '⚠️ Chưa có chân hợp lệ — hãy tích chọn chân ở bảng +EV hoặc nhặt từ Bảng Lọc trước.');
}
},
rerollCustomParlay() {
const sp = simState.sport;
const l2 = layer2BySport[sp];
if (!l2) return;
l2.ui.rerollIdx = (l2.ui.rerollIdx || 0) + 1;
buildCustomParlayV105(sp);
renderBuilderTabV105();
},
copyCustomParlayGambly() {
const b = bridge();
const l2 = layer2BySport[simState.sport];
const tk = l2 && l2.ui && l2.ui.builtTicket;
if (!tk || !tk.gamblyText) return;
if (b && b.copyText) b.copyText(tk.gamblyText, `⚡ Đã copy Vé Tùy Chỉnh ${tk.bookName} (${tk.legCount} chân · .5 chuẩn Gambly)!`);
},
copyCustomParlayGemini() {
const b = bridge();
const sp = simState.sport;
const l2 = layer2BySport[sp];
const tk = l2 && l2.ui && l2.ui.builtTicket;
if (!tk || !tk.legs || !tk.legs.length) return;
const lines = [
`CHECK KÈO ${SIM_VERSION} · VÉ TÙY CHỈNH TẦNG 2 [${sp} · ${tk.bookName}] (${tk.legCount} chân · ${tk.gameCount} trận)`,
`${tk.allHaveBookOdds ? `Giá Sàn: ${tk.bookOddsStr} | ` : ''}Fair Sim: ${tk.fairOddsStr} (${tk.combPctStr}%)`,
...tk.legs.map((lg, i) => `${i + 1}. ${lg.player} (${lg.matchup || ''}) ${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Proj ${lg.mean} · Sim ${lg.simHitPct}%${lg.hasExplicitOdd ? ` · Sàn ${lg.oddStr} (Edge ${lg.edgePct >= 0 ? '+' : ''}${lg.edgePct}%, EV ${lg.evPct >= 0 ? '+' : ''}${lg.evPct}%)` : ''}`)
];
if (b && b.copyText) b.copyText(lines.join('\n'), '📋 Đã copy Báo Cáo +EV gửi Gemini!');
},
rerollAutoPilotTicket(tKey) {
const ap = autoPilotBySport[simState.sport];
if (!ap || !['core', 'mid', 'bomb', 'q1', 'kalshi'].includes(tKey)) return;
if (tKey === 'bomb' && simState.sport === 'NBA' && ap.tickets && ap.tickets.bomb && ap.tickets.bomb.isSingleGameSgpBomb) {
ap.reroll.bomb = (ap.reroll.bomb || 0) + 1;
ap.legSwaps.bomb = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
renderAutoPilotTab();
const b = bridge();
if (b && b.showToast) b.showToast(`🔄 Đã xoay sang SGP Bom Tấn mới (${ap.tickets.bomb?.sgpMatchup || ''} · Fair ${ap.tickets.bomb?.fairOddsStr || ''})!`);
return;
}
if (!ap.seenCooldown) ap.seenCooldown = { core: [], mid: [], bomb: [], q1: [], kalshi: [] };
const curTk = ap.tickets && ap.tickets[tKey];
const curPlayers = (curTk && Array.isArray(curTk.legs)) ? curTk.legs.map(lg => normStr(lg.player)).filter(Boolean) : [];
const cdSet = new Set(Array.isArray(ap.seenCooldown[tKey]) ? ap.seenCooldown[tKey] : []);
curPlayers.forEach(pk => cdSet.add(pk));
const poolList = (ap.pools && (tKey === 'kalshi' ? ap.pools.kalshiLegs : ap.pools[tKey])) || [];
const uniqPoolPlayers = new Set(poolList.map(x => normStr(x.player)).filter(Boolean));
const freshLeft = [...uniqPoolPlayers].filter(pk => !cdSet.has(pk)).length;
const needLegs = (curTk && curTk.targetLegs) || 3;
if (freshLeft < Math.min(2, needLegs)) {
ap.seenCooldown[tKey] = [...curPlayers];
} else {
ap.seenCooldown[tKey] = [...cdSet];
}
ap.reroll[tKey] = (ap.reroll[tKey] || 0) + 1;
ap.legSwaps[tKey] = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
renderAutoPilotTab();
const b = bridge();
if (b && b.showToast) b.showToast('🔄 Đã xoay sang cầu thủ mới (Cooldown chống lặp)!');
},
swapAutoPilotLeg(tKey, slotIdx) {
const ap = autoPilotBySport[simState.sport];
if (!ap || !['core', 'mid', 'bomb', 'q1', 'kalshi'].includes(tKey)) return;
if (!ap.legSwaps[tKey]) ap.legSwaps[tKey] = {};
ap.legSwaps[tKey][slotIdx] = (ap.legSwaps[tKey][slotIdx] || 0) + 1;
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
renderAutoPilotTab();
},
copyAutoPilotTicket(tKey) {
const b = bridge();
const ap = autoPilotBySport[simState.sport];
const tk = ap && ap.tickets && ap.tickets[tKey];
if (!tk || !tk.gamblyText) return;
const lbl = tKey === 'kalshi' ? 'Kalshi Liên Trận' : (tKey === 'bomb' ? 'Bom Tấn' : (tKey === 'mid' ? 'Săn +1.5K→+4K' : (tKey === 'q1' ? 'Q1 NBA' : 'Chuẩn Sàn')));
const btPrefix = ap.wasBacktest ? '🧪 [BACKTEST] ' : '⚡ ';
if (b && b.copyText) b.copyText(tk.gamblyText, `${btPrefix}Đã copy Vé ${lbl} (${tk.legCount} chân · Fair ${tk.fairOddsStr}) sang Gambly!`);
},
copyAutoPilotReportGemini() {
const b = bridge();
const sp = simState.sport;
const ap = autoPilotBySport[sp];
if (!ap) return;
const hasGr = ap.gradeResults && Object.keys(ap.gradeResults).length > 0;
const fmtTk = (name, tk) => {
if (!tk || !tk.legs || !tk.legs.length) return '';
return [
`${name} (${tk.legCount} chân · ${tk.gameCount} trận · Fair ${tk.fairOddsStr} · Sim ${tk.combPctStr}%):`,
...tk.legs.map((lg, i) => {
const gr = hasGr ? evaluateLegAgainstRealBoxV95(lg, ap.gradeResults, sp) : null;
const grTxt = gr ? ` => [${gr.badge}]` : '';
const perTxt = lg.periodScope ? `${lg.periodScope} ` : '';
return `  ${i + 1}. ${lg.player} (${lg.matchup}) ${perTxt}${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Proj ${lg.mean} · Sim ${lg.hitPct}% (${lg.fairOdd})${lg.noteTag ? ' · ' + lg.noteTag : ''}${grTxt}`;
}),
tk.gamblyText
].join('\n');
};
const btTag = ap.wasBacktest ? ' [🧪 BACKTEST]' : '';
const poTag = (sp === 'NBA' && ap.wasPlayoffPace) ? ' [🛡️ PLAYOFF -8%]' : '';
const out = [
`CHECK KÈO ${SIM_VERSION} · QUÉT TOÀN NGÀY${btTag} [${sp}] (${ap.scannedGames.length} trận · ${ap.scannedAtStr || ''})`,
fmtTk(sp === 'NHL' ? '🏒 VÉ 1 · NHL 2+ SOG VOLUME' : '🛡️ VÉ 1 · ALT-FLOOR ĐỒNG PHA (SGP+)', ap.tickets.m1 || ap.tickets.core),
'',
fmtTk(sp === 'NHL' ? '🚨 VÉ 2 · NHL GOAL SCORER' : `🔥 VÉ 2 · ĐỒNG PHA / VỆ TINH${v109Prefs.apExcludeStars ? ' [Bỏ Sao]' : ''}`, ap.tickets.m2 || ap.tickets.bomb)
].filter(Boolean).join('\n');
if (b && b.copyText) b.copyText(out, `📋 Đã copy trọn bộ Vé Tự Lái${btTag} [${sp}] gửi Gemini!`);
},
setV109SingleMode(mode) {
if (mode !== 'under_floor' && mode !== 'sync_sat') return;
v109Prefs.singleMode = mode;
saveV109Prefs();
rerenderKeepScrollV1081(renderMcTab);
},
setV109FloorCount(n) {
const val = Number(n);
if (![5, 7, 9].includes(val)) return;
v109Prefs.singleFloorLegs = val;
v109Prefs.singleReroll.under_floor = 0;
saveV109Prefs();
rerenderKeepScrollV1081(renderMcTab);
},
toggleV109ExcludeStars() {
v109Prefs.excludeStars = !v109Prefs.excludeStars;
v109Prefs.singleReroll.sync_sat = 0;
saveV109Prefs();
rerenderKeepScrollV1081(renderMcTab);
},
rerollV109Single() {
const b = bridge();
const mc = simState.mcResults;
const m = v109Prefs.singleMode === 'sync_sat' ? 'sync_sat' : 'under_floor';
if (mc && (!mc._playerDist || !mc._playerDist._gameTotal) && simState.activeGame && !simState.activeGame._isDemo) {
runMonteCarlo(mc.nSims || 3000, true, 0, true);
}
v109Prefs.singleReroll[m] = (v109Prefs.singleReroll[m] || 0) + 1;
rerenderKeepScrollV1081(renderMcTab);
if (b && b.showToast) b.showToast('🔄 Đã xoay sang bộ chân khác!');
},
copyV109SingleGambly() {
const b = bridge();
const tk = getActiveSingleV109Ticket(simState.mcResults, simState.sport, simState.activeGame);
if (!tk || !tk.gamblyText) return;
const lbl = tk.mode === 'under_floor' ? 'Chế độ 1 (Under + Alt-Floor)' : 'Chế độ 2 (Đồng Pha / Vệ Tinh)';
if (b && b.copyText) b.copyText(tk.gamblyText, `⚡ Đã copy ${lbl} (${tk.legCount} chân · Fair ${tk.fairOddsStr}) sang Gambly!`);
},
addV109SingleToSgpx() {
const b = bridge();
const sp = simState.sport;
const g = simState.activeGame;
const gk = simState.selectedGameKey || (g ? `${sp}:${g.awayAbbr}@${g.homeAbbr}` : '');
const tk = getActiveSingleV109Ticket(simState.mcResults, sp, g);
if (!tk || !tk.legs || !tk.legs.length || !g) return;
const entry = {
sport: sp,
gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
mode: tk.mode === 'under_floor' ? 'safe' : 'sharp',
dir: tk.mode === 'under_floor' ? 'mix' : 'over',
legs: tk.legs.map(l => ({
player: l.player, side: l.side, teamAbbr: l.teamAbbr, matchup: l.matchup || `${g.awayAbbr} @ ${g.homeAbbr}`,
metric: l.metric, dir: l.dir, line: l.line,
mean: l.mean, p20: l.p20, p80: l.p80,
hitPct: l.hitPct, fairOdd: l.fairOdd
})),
clusterJointPct: tk.jointHitPct,
clusterFairOdd: tk.fairOddsStr
};
const exIdx = sgpxBasketUnified.findIndex(x => x.gameKey === gk);
if (exIdx !== -1) sgpxBasketUnified[exIdx] = entry;
else sgpxBasketUnified.push(entry);
saveSgpxBasket();
rerenderKeepScrollV1081(renderMcTab);
if (b && b.showToast) b.showToast(`🧺 Đã thêm ${tk.legCount} chân (${entry.matchup}) vào Giỏ SGP+!`);
},
setAutoPilotM1LegsV109(n) {
const val = Number(n);
if (![12, 16, 20].includes(val)) return;
v109Prefs.apM1TotalLegs = val;
v109Prefs.apReroll.m1 = 0;
saveV109Prefs();
const ap = autoPilotBySport[simState.sport];
if (ap) {
buildAutoPilotV109Tickets(ap);
saveAutoPilotCacheV94(simState.sport);
}
renderAutoPilotTab();
},
setAutoPilotM2GamesV11(n) {
const val = Number(n);
if (![2, 3].includes(val)) return;
v109Prefs.apM2Games = val;
v109Prefs.apReroll.m2 = 0;
saveV109Prefs();
const ap = autoPilotBySport[simState.sport];
if (ap) {
buildAutoPilotV109Tickets(ap);
saveAutoPilotCacheV94(simState.sport);
}
renderAutoPilotTab();
},
toggleAutoPilotExcludeStarsV109() {
v109Prefs.apExcludeStars = !v109Prefs.apExcludeStars;
v109Prefs.apReroll.m2 = 0;
saveV109Prefs();
const ap = autoPilotBySport[simState.sport];
if (ap) {
buildAutoPilotV109Tickets(ap);
saveAutoPilotCacheV94(simState.sport);
}
renderAutoPilotTab();
},
rerollAutoPilotV109(tKey) {
const b = bridge();
const sp = simState.sport;
const ap = autoPilotBySport[sp];
if (!ap) return;
if (sp === 'NHL') {
if (tKey !== 'm1' && tKey !== 'm2') return;
v109Prefs.apReroll[tKey] = (v109Prefs.apReroll[tKey] || 0) + 1;
buildAutoPilotV109Tickets(ap);
saveAutoPilotCacheV94(sp);
renderAutoPilotTab();
if (b && b.showToast) b.showToast('🔄 Đã xoay bộ NHL mới!');
return;
}
if (tKey !== 'm1' && tKey !== 'm2') return;
const rawGamesR = (ap.pools && Array.isArray(ap.pools.v109Games)) ? ap.pools.v109Games : [];
const w13R = rawGamesR.filter(g => g && g.has13Box);
const games = (ap.useAiHomework !== false && w13R.length > 0) ? w13R : rawGamesR;
if (tKey === 'm1') {
const targetTot = [12, 16, 20].includes(Number(v109Prefs.apM1TotalLegs)) ? Number(v109Prefs.apM1TotalLegs) : 12;
const perGameFloor = targetTot === 20 ? 9 : (targetTot === 16 ? 7 : 5);
const eligibleM1 = games.filter(g => g && g.m1ByCount && g.m1ByCount[perGameFloor] && g.m1ByCount[perGameFloor].legs && g.m1ByCount[perGameFloor].legs.length >= 2);
if (eligibleM1.length <= 2) {
if (b && b.showToast) b.showToast(`ℹ️ Chỉ có ${eligibleM1.length} trận đủ chuẩn SGP+ Alt-Floor — chưa có cặp khác để xoay!`);
return;
}
} else {
const exStar = !!v109Prefs.apExcludeStars;
const allEligM2 = games.filter(g => {
const tk = g && (exStar ? (g.m2Cluster4NoStar || g.m2NoStar) : (g.m2Cluster4All || g.m2All));
return tk && tk.legs && tk.legs.length >= 3;
});
const cleanEligM2 = allEligM2.filter(g => {
const tk = g && (exStar ? (g.m2Cluster4NoStar || g.m2NoStar) : (g.m2Cluster4All || g.m2All));
return (Number(tk.starterGtdCount) || 0) < 2 && (Number(tk.blowoutPct) || 0) < 28.0;
});
const eligibleM2 = cleanEligM2.length ? cleanEligM2 : allEligM2;
if (eligibleM2.length <= 1) {
if (b && b.showToast) b.showToast('ℹ️ Chỉ có 1 trận đạt chuẩn Đồng Pha / Vệ Tinh — chưa có trận khác để xoay!');
return;
}
}
v109Prefs.apReroll[tKey] = (v109Prefs.apReroll[tKey] || 0) + 1;
buildAutoPilotV109Tickets(ap);
saveAutoPilotCacheV94(sp);
renderAutoPilotTab();
if (b && b.showToast) b.showToast('🔄 Đã đổi sang tổ hợp trận khác!');
},
copyAutoPilotV109(tKey) {
const b = bridge();
const sp = simState.sport;
const ap = autoPilotBySport[sp];
const tk = ap && ap.tickets && ap.tickets[tKey];
if (!tk || !tk.gamblyText) return;
const lbl = sp === 'NHL'
? (tKey === 'm1' ? 'Vé 1 (NHL 2+ SOG Volume)' : 'Vé 2 (NHL Goal Scorer)')
: (tKey === 'm1' ? 'Vé 1 (Alt-Floor Đồng Pha)' : 'Vé 2 (Đồng Pha / Vệ Tinh)');
const btPrefix = ap.wasBacktest ? '🧪 [BACKTEST] ' : '⚡ ';
if (b && b.copyText) b.copyText(tk.gamblyText, `${btPrefix}Đã copy ${lbl} (${tk.legCount} chân · Fair ${tk.fairOddsStr}) sang Gambly!`);
},
submitAskSimPrompt(q) { return submitAskSimPromptV113(q !== undefined ? q : null); },
setAskSimDraft(v) { const st = getAskSimStateV113(); if (st) st.draftText = String(v || ''); },
clearAskSimChat() {
const st = getAskSimStateV113();
if (!st) return;
st.messages = []; st.lastCard = null; st.lastIntent = null; st.steps = []; st.busy = false; st.gameUseCount = {}; st.recentCeilingPlayers = [];
renderAskSimTabV113();
},
askAboutGameV113(gk) {
const sp = simState.sport;
const games = collectSimWarehouseGamesV113(sp);
const gm = games.find(g => g.gameKey === gk);
simState.subTab = 'ask';
renderAll();
const label = gm ? gm.matchup : String(gk || '').split(':')[1] || '';
if (label) {
const st = getAskSimStateV113(sp);
st.draftText = `Lên vé 4 chân trận ${label}, Odd tầm 1.5k`;
renderAskSimTabV113();
const inp = document.getElementById('ckAskSimInputV113');
if (inp) inp.focus();
}
},
copyAskSimCardGambly(mIdx) {
const b = bridge();
const st = getAskSimStateV113();
const msg = st && st.messages && st.messages[mIdx];
if (!msg || !msg.card || !msg.card.gamblyText) return;
if (b && b.copyText) b.copyText(msg.card.gamblyText, `⚡ Đã copy Vé ${msg.card.legCount} chân (${msg.card.estBookOddStr} · .5 chuẩn Gambly)!`);
},
rerollAskSimCard(mIdx) {
try {
const sp = simState.sport;
const st = getAskSimStateV113(sp);
const msg = st && st.messages && st.messages[mIdx];
if (!msg || !msg.intentSnap) return;
const games = collectSimWarehouseGamesV113(sp);
const poolObj = buildProjectionFirstCandidatesV113(games, sp, msg.intentSnap);
msg.reroll = (msg.reroll || 0) + 1;
msg.swaps = {};
const histCtxRr = { gameUseCount: st.gameUseCount || {}, recentCeilingPlayers: getRecentCeilingCooldownSetV1133(st) };
const nextCard = assembleProjectionFirstCardV113(poolObj, sp, msg.intentSnap, msg.reroll, {}, histCtxRr);
if (nextCard) {
msg.card = nextCard;
st.lastCard = nextCard;
recordAskSimHistoryV1133(st, nextCard, msg.intentSnap);
const an = buildLocalAnalysisForCardV113(nextCard, sp, msg.intentSnap);
msg.intro = an.intro;
msg.bullets = an.bullets;
renderAskSimTabV113();
}
} catch (err) {
console.error('[CheckKeo rerollAskSimCard]', err);
const b = bridge();
if (b && b.showToast) b.showToast(`⚠️ Lỗi đổi vé Hỏi Sim: ${(err && err.message) || err}`);
}
},
swapAskSimCardLeg(mIdx, lIdx) {
try {
const sp = simState.sport;
const st = getAskSimStateV113(sp);
const msg = st && st.messages && st.messages[mIdx];
if (!msg || !msg.intentSnap) return;
const games = collectSimWarehouseGamesV113(sp);
const poolObj = buildProjectionFirstCandidatesV113(games, sp, msg.intentSnap);
if (!msg.swaps) msg.swaps = {};
msg.swaps[lIdx] = (msg.swaps[lIdx] || 0) + 1;
const histCtxSw = { gameUseCount: st.gameUseCount || {}, recentCeilingPlayers: getRecentCeilingCooldownSetV1133(st) };
const nextCard = assembleProjectionFirstCardV113(poolObj, sp, msg.intentSnap, msg.reroll || 0, msg.swaps, histCtxSw);
if (nextCard) {
msg.card = nextCard;
st.lastCard = nextCard;
const an = buildLocalAnalysisForCardV113(nextCard, sp, msg.intentSnap);
msg.intro = an.intro;
msg.bullets = an.bullets;
renderAskSimTabV113();
}
} catch (err) {
console.error('[CheckKeo swapAskSimCardLeg]', err);
const b = bridge();
if (b && b.showToast) b.showToast(`⚠️ Lỗi đổi chân Hỏi Sim: ${(err && err.message) || err}`);
}
},
async gradeAskSimCards() {
await gradeAutoPilotBacktestV95();
renderAskSimTabV113();
},
scanAllFromAskSim() {
simState.subTab = 'auto';
renderAll();
runAutoPilotScanV94();
},
openGameFromAutoPilot(gk) {
simState.subTab = 'mc';
this.selectGame(gk);
},
setAutoPilotKalshiLegs(n) {
const ap = autoPilotBySport[simState.sport];
if (!ap) return;
const val = Number(n);
if (![5, 6, 8, 10, 12].includes(val)) return;
ap.kalshiLegCount = val;
if (!ap.legSwaps) ap.legSwaps = { core: {}, mid: {}, bomb: {}, q1: {}, kalshi: {} };
ap.legSwaps.kalshi = {};
buildAutoPilotTicketsV94(ap);
saveAutoPilotCacheV94(simState.sport);
rerenderKeepScrollV1081(renderAutoPilotTab);
},
copyRankedKalshiGame(gk) {
const b = bridge();
const ap = autoPilotBySport[simState.sport];
const kg = ap && ap.pools && Array.isArray(ap.pools.kalshiGames)
? ap.pools.kalshiGames.find(x => x && x.gameKey === gk)
: null;
if (!kg || !kg.gamblyText) return;
if (b && b.copyText) b.copyText(kg.gamblyText, `🔥 Đã copy Kalshi Combo trận ${kg.matchup} (${kg.legCount} chân · Điểm ${kg.kalshiScore}/100 · Fair ${kg.fairOddsStr})!`);
},
openGameKalshiFromAutoPilot(gk) {
simFoldOpen.evScanner = true;
mktBuilderPrefs.targetTier = 'kalshi_combo';
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
saveMktBuilderPrefsV106();
simState.subTab = 'mc';
this.selectGame(gk);
},
setCheatSheetTier(tier) {
simFoldOpen.apCheat = true;
cheatSheetTierV1055 = (tier === 'floor') ? 'floor' : 'market';
rerenderKeepScrollV1081(renderAutoPilotTab);
},
copyWholeSlatePackForGemini(sourceMode = 'auto', forceModal = false) {
const b = bridge();
const sp = simState.sport;
const entries = getWholeSlateGameEntriesV1055(sp, sourceMode);
if (!entries.length) {
if (b && b.showToast) b.showToast(`Chưa có trận ${sp} nào được quét — vào ⚡ Tự Lái bấm Quét cả ngày trước!`);
return;
}
const txt = buildWholeSlateGeminiPackTextV1055(sp, sourceMode);
const okMsg = `📚 Đã copy trọn gói ${entries.length} trận ${sp} (Dự báo + Boxscore + 13 BOX + Cheat Sheet) gửi Gemini!`;
if (forceModal && b && b.openCopyModal) b.openCopyModal(txt, okMsg);
else if (b && b.copyText) b.copyText(txt, okMsg);
},
copyPositionCheatSheet(groupId = 'ALL', fmt = 'gambly') {
const b = bridge();
const sp = simState.sport;
const sheets = buildPositionCheatSheetsV1055(sp, cheatSheetTierV1055);
const picked = groupId === 'ALL' ? sheets : sheets.filter(g => g.id === groupId);
if (!picked.length) {
if (b && b.showToast) b.showToast('Chưa đủ dữ liệu Cheat Sheet — hãy quét nhiều trận ở ⚡ Tự Lái trước!');
return;
}
if (fmt === 'x') {
const blocks = picked.map(gr => [
`${gr.title} — Eddie's picks`,
...gr.items.map(it => `• ${it.player} ${it.plusNum}+ ${String(SHORT_METRIC[it.metric] || it.metric).toLowerCase()} (Sim ${it.hitPct}%)`)
].join('\n'));
if (b && b.copyText) b.copyText(blocks.join('\n\n'), `🐦 Đã copy Cheat Sheet (${picked.map(g => g.shortTitle).join(' · ')}) đăng X!`);
return;
}
const allItems = picked.flatMap(g => g.items);
const gLines = allItems.map(it => `- ${it.player} Over ${it.line} ${formatGamblyMetricLabel(it.metric, it.line)}`);
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${gLines.join('\n')}`;
if (b && b.copyText) b.copyText(out, `⚡ Đã copy ${gLines.length} kèo Cheat Sheet (.5 chuẩn Gambly)!`);
},
setAutoDraftMode(mode) {
autoDraftMode = (mode === 'sharp' || mode === 'safe' || mode === 'mainline' || mode === 'market') ? mode : 'market';
saveAutoDraftMode();
renderMcTab();
},
selectDraftLegRung(legIdx, rungIdx) {
const draft = getActiveAutoDraft(simState.mcResults);
if (!draft || !draft.legs || !draft.legs[legIdx]) return;
const lg = draft.legs[legIdx];
if (!Array.isArray(lg.ladder) || !lg.ladder[rungIdx]) return;
const rg = lg.ladder[rungIdx];
lg.ladderIdx = rungIdx;
lg.line = rg.line;
lg.hitPct = rg.hitPct;
lg.cushPct = rg.cushPct;
lg.fairOdd = rg.fairOdd;
recalcDraftAfterRungChangeV91(draft);
renderMcTab();
},
setBoxPeriodView(pCode) {
const allowed = ['FULL', 'Q1', 'Q2', 'Q3', 'Q4', 'H1'];
boxPeriodView = allowed.includes(pCode) ? pCode : 'FULL';
renderMcTab();
},
setQ1DraftMode(mode) {
q1DraftMode = mode === 'stack' ? 'stack' : 'sharp';
renderMcTab();
},
toggleQ1Include3pm() {
q1Include3pm = !q1Include3pm;
renderMcTab();
},
copyQ1DraftGambly() {
const b = bridge();
const qd = getActiveQ1DraftV92(simState.mcResults);
if (!qd || !qd.gamblyText) return;
if (b && b.copyText) b.copyText(qd.gamblyText, `⚡ Đã copy Vé Q1 ${qd.legCount} chân (Fair ${qd.fairOddsStr}) chuẩn Gambly!`);
},
addQ1DraftToSgpx(nLegs = 2) {
const b = bridge();
const qd = getActiveQ1DraftV92(simState.mcResults);
const g = simState.activeGame;
if (!qd || !Array.isArray(qd.legs) || !qd.legs.length || !g) return;
const take = Math.min(Math.max(1, Number(nLegs) || 2), qd.legs.length);
const picked = qd.legs.slice(0, take).map(lg => ({ ...lg, periodScope: 'Q1' }));
let clusterJointPct = (take === 2 && qd.top2Joint) ? qd.top2Joint.jointHitPct : 0;
if (!clusterJointPct) {
let p = 1.0;
picked.forEach(lg => { p *= clamp((lg.hitPct || 60) / 100, 0.01, 0.99); });
clusterJointPct = +(p * 100).toFixed(1);
}
const clusterFairOdd = (take === 2 && qd.top2Joint) ? qd.top2Joint.fairOddsStr : probToFairOddStr(clusterJointPct / 100);
const gk = `NBA:${g.awayAbbr}@${g.homeAbbr}:Q1`;
const entry = {
sport: 'NBA',
gameKey: gk,
matchup: `⚡Q1 ${g.awayAbbr} @ ${g.homeAbbr}`,
mode: q1DraftMode,
dir: 'over',
legs: picked,
clusterJointPct,
clusterFairOdd
};
const idx = sgpxBasketUnified.findIndex(x => x.gameKey === gk);
if (idx !== -1) sgpxBasketUnified[idx] = entry;
else sgpxBasketUnified.push(entry);
saveSgpxBasket();
renderMcTab();
const totalLegs = sgpxBasketUnified.reduce((s, x) => s + (x.legs ? x.legs.length : 0), 0);
if (b && b.showToast) b.showToast(`⚡ Đã gửi ${take} chân Q1 (${g.awayAbbr} @ ${g.homeAbbr}) vào Giỏ SGPx (${sgpxBasketUnified.length} trận · ${totalLegs} chân)!`);
},
loadQ1DraftToSlip() {
const b = bridge();
const qd = getActiveQ1DraftV92(simState.mcResults);
if (!qd || !Array.isArray(qd.legs) || !qd.legs.length) return;
simState.props = qd.legs.map((lg, idx) => ({
id: 'q1_' + Date.now() + '_' + idx,
player: lg.player, side: lg.side, metric: lg.metric, dir: 'OVER', line: lg.line,
periodScope: 'Q1', source: 'builder', gameKey: simState.selectedGameKey
}));
runMonteCarlo(3000, true);
renderMcTab();
if (b && b.showToast) b.showToast(`🎫 Đã nạp Vé Q1 ${qd.legCount} chân vào Bộ Chỉnh Line!`);
},
toggleOddsBook(bKey) {
if (!['draftkings', 'fanduel', 'fanatics'].includes(bKey)) return;
const idx = liveOddsBooks.indexOf(bKey);
if (idx !== -1) {
if (liveOddsBooks.length <= 1) return;
liveOddsBooks.splice(idx, 1);
} else {
liveOddsBooks.push(bKey);
}
try { localStorage.setItem(SIM_ODDS_BOOKS_STORAGE, JSON.stringify(liveOddsBooks)); } catch (e) {}
renderMcTab();
},
configureOddsApiKey() {
const b = bridge();
const cur = getSavedOddsApiKeyV91();
const val = window.prompt(
'Dán The Odds API Key (miễn phí tại the-odds-api.com — để trống rồi bấm OK để xóa key lưu trên máy, hoặc dùng ODDS_API_KEY trong Vercel Env):',
cur
);
if (val === null) return;
const clean = String(val || '').trim();
try {
if (clean) localStorage.setItem(SIM_ODDS_KEY_STORAGE, clean);
else localStorage.removeItem(SIM_ODDS_KEY_STORAGE);
} catch (e) {}
renderMcTab();
if (b && b.showToast) b.showToast(clean ? '🔑 Đã lưu The Odds API Key! Bấm 📡 Quét Giá Sàn để lấy kèo DK · FD · FAN.' : '🧹 Đã xóa key lưu trên máy (sẽ dùng Vercel Env nếu có).');
},
async fetchLivePropOdds(forceFresh = false) {
const b = bridge();
const g = simState.activeGame;
const sp = simState.sport;
if (!g || g._isDemo) {
if (b && b.showToast) b.showToast('Chọn trận đấu thật để quét giá sàn!');
return;
}
simFoldOpen.evScanner = true;
const gk = simState.selectedGameKey || `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
liveOddsByGame[gk] = { ...(liveOddsByGame[gk] || {}), loading: true, error: '', needsKey: false };
rerenderKeepScrollV1081(renderMcTab);
try {
const userKey = getSavedOddsApiKeyV91();
const booksParam = (liveOddsBooks && liveOddsBooks.length ? liveOddsBooks : ['draftkings', 'fanduel', 'fanatics']).join(',');
const altParam = mktBuilderPrefs.includeAlt ? '&includeAlt=1' : '';
const url = `/api/prop-odds?sport=${encodeURIComponent(sp)}&away=${encodeURIComponent(g.awayAbbr)}&home=${encodeURIComponent(g.homeAbbr)}&awayName=${encodeURIComponent(g.awayName || '')}&homeName=${encodeURIComponent(g.homeName || '')}&books=${encodeURIComponent(booksParam)}${altParam}${forceFresh ? '&fresh=1' : ''}`;
const headers = userKey ? { 'X-Odds-Api-Key': userKey } : {};
const res = await fetch(url, { headers, cache: 'no-store' });
const data = await res.json();
if (!data || !data.ok) {
liveOddsByGame[gk] = {
loading: false,
needsKey: !!(data && data.needsKey),
error: (data && (data.message || data.error)) || 'Không kéo được giá sàn.',
rawPayload: null, evPicks: [], lookup: {}
};
renderMcTab();
return;
}
const evalRes = evaluateLiveOddsAgainstSimsV91(data, simState.mcResults, simState.rosters, sp);
liveOddsByGame[gk] = {
loading: false,
error: '',
needsKey: false,
rawPayload: data,
booksFound: data.booksFound || [],
fanaticsPaidNote: !!data.fanaticsPaidNote,
remainingQuota: data.remainingQuota,
evPicks: evalRes.evPicks,
allMatched: evalRes.allMatched || [],
altLoaded: !!data.includeAlt,
lookup: evalRes.lookup,
fetchedAt: Date.now()
};
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
renderMcTab();
if (b && b.showToast) b.showToast(`📡 Đã khớp ${(evalRes.allMatched || []).length}/${data.propCount || 0} mốc thật (${data.includeAlt ? 'Mainline + Alt' : 'Mainline'}) & tự build vé theo Odd!`);
} catch (err) {
liveOddsByGame[gk] = {
loading: false,
error: `Lỗi kết nối /api/prop-odds: ${String(err && err.message || err)}`,
rawPayload: null, evPicks: [], lookup: {}
};
renderMcTab();
}
},
setFoldOpen(key, isOpen) {
if (key && Object.prototype.hasOwnProperty.call(simFoldOpen, key)) {
simFoldOpen[key] = !!isOpen;
}
},
setMktBuilderPref(key, val) {
if (!key) return;
simFoldOpen.evScanner = true;
mktBuilderPrefs[key] = val;
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
saveMktBuilderPrefsV106();
rerenderKeepScrollV1081(renderMcTab);
},
toggleMktBuilderFlag(key) {
if (!key) return;
simFoldOpen.evScanner = true;
mktBuilderPrefs[key] = !mktBuilderPrefs[key];
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
saveMktBuilderPrefsV106();
rerenderKeepScrollV1081(renderMcTab);
},
rerollMktBuilder() {
simFoldOpen.evScanner = true;
mktBuilderPrefs.rerollIdx = (Number(mktBuilderPrefs.rerollIdx) || 0) + 1;
mktBuilderPrefs.legSwaps = {};
rerenderKeepScrollV1081(renderMcTab);
},
swapMktBuilderLeg(idx) {
simFoldOpen.evScanner = true;
if (!mktBuilderPrefs.legSwaps) mktBuilderPrefs.legSwaps = {};
mktBuilderPrefs.legSwaps[idx] = (Number(mktBuilderPrefs.legSwaps[idx]) || 0) + 1;
rerenderKeepScrollV1081(renderMcTab);
},
copyMktBuilderGambly() {
const b = bridge();
const tk = buildMarketMatchedTicketV106(simState.selectedGameKey);
if (!tk || !tk.gamblyText) return;
if (b && b.copyText) b.copyText(tk.gamblyText, `⚡ Đã copy Vé ${tk.legCount} chân · ${tk.bookLabel} (${tk.hasRealOdds ? '~' + tk.sgpEstOddsStr : 'Fair ' + tk.fairOddsStr})!`);
},
addMktBuilderToSgpx() {
const b = bridge();
const sp = simState.sport;
const g = simState.activeGame;
const gk = simState.selectedGameKey || (g ? `${sp}:${g.awayAbbr}@${g.homeAbbr}` : '');
const tk = buildMarketMatchedTicketV106(gk);
if (!tk || !tk.legs || !tk.legs.length || !g) return;
const entry = {
sport: sp,
gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
mode: 'market',
dir: mktBuilderPrefs.dir === 'all' ? 'mix' : mktBuilderPrefs.dir,
legs: tk.legs.map(l => ({
player: l.player, side: l.side, teamAbbr: l.teamAbbr,
metric: l.metric, dir: l.dir, line: l.line,
mean: l.mean, p20: l.p20, p80: l.p80,
hitPct: l.simHitPct, fairOdd: l.useOddStr
})),
clusterJointPct: tk.jointHitPct,
clusterFairOdd: tk.sgpEstOddsStr
};
const exIdx = sgpxBasketUnified.findIndex(x => x.gameKey === gk);
if (exIdx !== -1) sgpxBasketUnified[exIdx] = entry;
else sgpxBasketUnified.push(entry);
simFoldOpen.evScanner = true;
saveSgpxBasket();
rerenderKeepScrollV1081(renderMcTab);
if (b && b.showToast) b.showToast(`🧺 Đã gửi ${tk.legCount} chân Đúng Mốc Sàn (${entry.matchup}) vào Giỏ SGPx!`);
},
toggleEvPasteBox() {
simFoldOpen.evScanner = true;
mktBuilderPrefs.showPasteBox = !mktBuilderPrefs.showPasteBox;
if (!mktBuilderPrefs.showPasteBox && mktBuilderPrefs.sourceMode === 'paste') {
mktBuilderPrefs.sourceMode = 'auto';
}
rerenderKeepScrollV1081(renderMcTab);
},
setEvPasteRaw(val) {
mktBuilderPrefs.pasteRaw = String(val || '');
},
applyEvPasteScan() {
const b = bridge();
simFoldOpen.evScanner = true;
const el = document.getElementById('ckEvInlinePaste');
if (el) mktBuilderPrefs.pasteRaw = el.value || '';
if (!mktBuilderPrefs.pasteRaw.trim()) {
if (b && b.showToast) b.showToast('⚠️ Hãy dán ít nhất 1 dòng kèo từ sàn trước khi quét!');
return;
}
mktBuilderPrefs.sourceMode = 'paste';
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
rerenderKeepScrollV1081(renderMcTab);
if (b && b.showToast) b.showToast('⚡ Đã chấm +EV bảng giá dán với 3,000 Sims!');
},
clearEvPasteRaw() {
simFoldOpen.evScanner = true;
mktBuilderPrefs.pasteRaw = '';
mktBuilderPrefs.sourceMode = 'auto';
mktBuilderPrefs.rerollIdx = 0;
mktBuilderPrefs.legSwaps = {};
rerenderKeepScrollV1081(renderMcTab);
},
openPasteEvMode() {
const sp = simState.sport;
if (simState.activeGame && simState.mcResults && !isMcForecastSynthetic(simState.mcResults)) {
captureLayer2FromMcV105(sp, simState.activeGame, simState.mcResults, simState.rosters, simState.tuners);
}
if (layer2BySport[sp]) layer2BySport[sp].ui.view = 'ev';
simState.subTab = 'builder';
renderAll();
},
addLiveEvPick(eIdx) {
const b = bridge();
const gk = simState.selectedGameKey;
const ev = gk && liveOddsByGame[gk] && liveOddsByGame[gk].evPicks && liveOddsByGame[gk].evPicks[eIdx];
if (!ev) return;
const dup = simState.props.find(x => normStr(x.player) === normStr(ev.player) && x.metric === ev.metric && !x.periodScope);
if (dup) {
if (b && b.showToast) b.showToast(`⚠️ ${ev.player} ${SHORT_METRIC[ev.metric] || ev.metric} đã có trong Vé!`);
return;
}
simState.props.push({
id: 'ev_' + Date.now() + '_' + eIdx,
player: ev.player, side: ev.side, metric: ev.metric, dir: ev.dir, line: ev.line,
source: 'builder', gameKey: gk
});
runMonteCarlo(3000, true);
renderMcTab();
if (b && b.showToast) b.showToast(`➕ Đã thêm ${ev.player} ${ev.dir} ${ev.line} ${SHORT_METRIC[ev.metric] || ev.metric} (${ev.bestBookLbl} ${ev.bestOddStr} · +${ev.evPct}% EV)!`);
},
setAutoDraftDir(dir) {
autoDraftDir = (dir === 'over' || dir === 'under' || dir === 'shootout') ? dir : 'mix';
saveAutoDraftMode();
renderMcTab();
},
setShootoutMetric(m) {
if (m === '3PM' || m === 'AST' || m === 'REB') {
autoDraftShootMetric = m;
saveAutoDraftMode();
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
}
},
cycleShootoutSide(sideKey) {
const draft = getActiveAutoDraft(simState.mcResults, 'shootout', autoDraftMode);
if (!draft || !draft.shootoutPools) return;
const pool = draft.shootoutPools[sideKey] || [];
if (pool.length <= 1) return;
if (sideKey === 'away') {
draft.awayIdx = ((draft.awayIdx || 0) + 1) % pool.length;
} else {
draft.homeIdx = ((draft.homeIdx || 0) + 1) % pool.length;
}
applyShootoutIndices(draft);
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
},
copyShootoutPairGambly() {
const b = bridge();
const draft = getActiveAutoDraft(simState.mcResults, 'shootout', autoDraftMode);
if (!draft || !draft.legs || !draft.legs.length) return;
if (b && b.copyText) {
b.copyText(draft.gamblyText, `⚡ Đã copy Cặp 2 Chân ${draft.shootMetric || ''} (Fair ${draft.fairOddsStr}) sang Gambly!`);
}
},
addShootoutPairToSgpx() {
const b = bridge();
const sp = simState.sport;
const draft = getActiveAutoDraft(simState.mcResults, 'shootout', autoDraftMode);
const g = simState.activeGame;
if (!draft || !draft.legs || !draft.legs.length || !g) return;
const pickedLegs = draft.legs.slice(0, 2).map(lg => ({ ...lg }));
const jObj = draft.top2Joint || null;
let clusterJointPct = jObj ? jObj.jointHitPct : (draft.jointHitPct || 0);
if (!clusterJointPct) {
let p = 1.0;
pickedLegs.forEach(lg => { p *= clamp((lg.hitPct || 40) / 100, 0.01, 0.99); });
clusterJointPct = +(p * 100).toFixed(1);
}
const clusterFairOdd = (jObj && jObj.fairOddsStr) ? jObj.fairOddsStr : (draft.fairOddsStr || probToFairOddStr(clusterJointPct / 100));
const gk = simState.selectedGameKey || `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
const shootMetric = draft.shootMetric || (sp === 'NBA' ? autoDraftShootMetric : (sp === 'NHL' ? 'GOALS' : 'ANYTIME_TD'));
const entry = {
sport: sp,
gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
mode: autoDraftMode,
dir: 'shootout',
shootMetric,
legs: pickedLegs,
clusterJointPct,
clusterFairOdd
};
const arr = lottoSgpxBasketUnified;
const existIdx = arr.findIndex(x => x.gameKey === gk);
if (existIdx !== -1) arr[existIdx] = entry;
else arr.push(entry);
saveLottoSgpxBasket();
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
const totalLegs = arr.reduce((s, x) => s + (x.legs ? x.legs.length : 0), 0);
if (b && b.showToast) {
b.showToast(`🔥 Đã thêm Cặp ${shootMetric} [${sp}] ${entry.matchup} vào Giỏ SGPx LOTO Riêng (${arr.length} trận · ${totalLegs} chân)!`);
}
},
copyAutoDraftGambly() {
const b = bridge();
const draft = getActiveAutoDraft(simState.mcResults);
if (!draft || !draft.legs || !draft.legs.length) {
if (b && b.showToast) b.showToast('Chưa có Vé Nháp tự lên — bấm Chốt Lại 3,000 Sims!');
return;
}
const modeLbl = autoDraftMode === 'sharp' ? 'Săn Odd' : (autoDraftMode === 'safe' ? 'An Toàn' : (autoDraftMode === 'market' ? 'Chuẩn Sàn' : 'Mainline'));
if (b && b.copyText) {
b.copyText(draft.gamblyText, `⚡ Đã copy Vé Nháp ${draft.legCount} chân (${modeLbl} · Fair ${draft.fairOddsStr}) sang Gambly!`);
}
},
copyAutoDraftTopN(nLegs = 2) {
const b = bridge();
const draft = getActiveAutoDraft(simState.mcResults);
if (!draft || !draft.legs || !draft.legs.length) return;
const take = Math.min(Math.max(2, Number(nLegs) || 2), draft.legs.length);
const subLegs = draft.legs.slice(0, take);
const lines = subLegs.map(lg => `- ${lg.player} ${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
const jInfo = take === 2 ? draft.top2Joint : (take === 3 ? draft.top3Joint : null);
if (b && b.copyText) {
b.copyText(out, `⚡ Đã copy Xiên ${take} Chân sáng nhất${jInfo ? ` (Ăn ${jInfo.jointHitPct}% · Fair ${jInfo.fairOddsStr})` : ''} sang Gambly!`);
}
},
loadAutoDraftToSlip() {
const b = bridge();
const draft = getActiveAutoDraft(simState.mcResults);
if (!draft || !draft.legs || !draft.legs.length) return;
simState.props = draft.legs.map((lg, idx) => ({
id: 'ad_' + Date.now() + '_' + idx,
player: lg.player,
side: lg.side,
metric: lg.metric,
dir: lg.dir,
line: lg.line,
source: 'builder',
gameKey: simState.selectedGameKey
}));
runMonteCarlo(3000, true);
renderMcTab();
if (b && b.showToast) b.showToast(`🎫 Đã nạp Vé Nháp ${draft.legCount} chân vào Bộ Chỉnh Line — chỉnh -1/+1 theo giá sàn!`);
},
copyAutoDraftForGemini() {
const b = bridge();
const draft = getActiveAutoDraft(simState.mcResults);
const g = simState.activeGame;
if (!draft || !draft.legs || !draft.legs.length || !g) return;
const sp = simState.sport;
const modeLbl = autoDraftMode === 'sharp' ? '💎 SĂN ODD (3–4 CHÂN · +110→+180)' : (autoDraftMode === 'safe' ? 'AN TOÀN ĐỆM DÀY' : (autoDraftMode === 'market' ? 'CHUẨN SÀN (-110→-145)' : 'MAINLINE ODD ĐẸP'));
const txt = [
`CHECK KÈO ${SIM_VERSION} · VÉ NHÁP ${modeLbl} 3,000 SIMS [${sp}] — ${draft.matchup}`,
`🛡️ Đã bọc Guardrails v9.1 (NBA+NFL) | Ăn gộp: **${draft.jointHitPct}%** (Fair ${draft.fairOddsStr} · Tương quan ${draft.corrDelta >= 0 ? '+' : ''}${draft.corrDelta}%)`,
...draft.legs.map((lg, i) => `${i + 1}. ${lg.player} (${lg.teamAbbr}) ${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Sim TB: ${lg.mean} (${lg.p20}-${lg.p80}) · Ăn ${lg.hitPct}% (Fair ${lg.fairOdd || ''}) · Đệm +${lg.cushPct}%`),
'',
draft.gamblyText,
'',
'👉 Đối chiếu giá sàn thực tế & tin chấn thương sát giờ: chân nào giá xấu hoặc có biến động đội hình thì cắt bỏ, còn lại giữ chốt vé.'
].join('\n');
if (b && b.copyText) b.copyText(txt, `📋 Đã copy Vé Nháp ${draft.legCount} chân gửi Gemini đối chiếu giá sàn!`);
},
addDraftToSgpx(nLegs = 2) {
if (autoDraftDir === 'shootout') {
this.addShootoutPairToSgpx();
return;
}
const b = bridge();
const sp = simState.sport;
const draft = getActiveAutoDraft(simState.mcResults);
const g = simState.activeGame;
if (!draft || !draft.legs || !draft.legs.length || !g) return;
const take = Math.min(Math.max(1, Number(nLegs) || 2), draft.legs.length);
const pickedLegs = draft.legs.slice(0, take).map(lg => ({ ...lg }));
const jObj = take === 2 ? draft.top2Joint : (take === 3 ? draft.top3Joint : null);
let clusterJointPct = jObj ? jObj.jointHitPct : 0;
if (!clusterJointPct) {
let p = 1.0;
pickedLegs.forEach(lg => { p *= clamp((lg.hitPct || 60) / 100, 0.01, 0.99); });
clusterJointPct = +(p * 100).toFixed(1);
}
const clusterFairOdd = (jObj && jObj.fairOddsStr) ? jObj.fairOddsStr : probToFairOddStr(clusterJointPct / 100);
const gk = simState.selectedGameKey || `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
const entry = {
sport: sp,
gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
mode: autoDraftMode,
dir: autoDraftDir,
shootMetric: autoDraftDir === 'shootout' ? (draft.shootMetric || (sp === 'NBA' ? autoDraftShootMetric : (sp === 'NHL' ? 'GOALS' : 'ANYTIME_TD'))) : '',
legs: pickedLegs,
clusterJointPct,
clusterFairOdd
};
const arr = sgpxBasketUnified;
const existIdx = arr.findIndex(x => x.gameKey === gk);
if (existIdx !== -1) arr[existIdx] = entry;
else arr.push(entry);
saveSgpxBasket();
renderMcTab();
const totalLegs = arr.reduce((s, x) => s + (x.legs ? x.legs.length : 0), 0);
if (b && b.showToast) {
b.showToast(`🧺 Đã thêm ${take} chân [${sp}] ${entry.matchup} vào Giỏ SGPx Liên Môn (${arr.length} trận · ${totalLegs} chân)!`);
}
},
addSlipBuilderToSgpx() {
const b = bridge();
const sp = simState.sport;
const mc = simState.mcResults;
const g = simState.activeGame;
if (!mc || !mc.props || !mc.props.length || !g) {
if (b && b.showToast) b.showToast('Chưa có chân nào trong Vé Đang Lên để gửi sang Giỏ SGPx!');
return;
}
const pickedLegs = mc.props.map(pr => ({
player: pr.player,
side: pr.side,
teamAbbr: pr.side === 'away' ? g.awayAbbr : (pr.side === 'home' ? g.homeAbbr : `${g.awayAbbr}/${g.homeAbbr}`),
metric: pr.metric,
dir: pr.dir,
line: pr.line,
mean: pr.mean,
p20: pr.p20,
p80: pr.p80,
hitPct: pr.hitPct,
cushPct: pr.cushPct,
fairOdd: probToFairOddStr(clamp((pr.hitPct || 60) / 100, 0.01, 0.98))
}));
let clusterJointPct = (mc.jointSgp && pickedLegs.length >= 2) ? mc.jointSgp.jointHitPct : 0;
if (!clusterJointPct) {
let p = 1.0;
pickedLegs.forEach(lg => { p *= clamp((lg.hitPct || 60) / 100, 0.01, 0.99); });
clusterJointPct = +(p * 100).toFixed(1);
}
const clusterFairOdd = (mc.jointSgp && pickedLegs.length >= 2) ? mc.jointSgp.fairOddsStr : probToFairOddStr(clusterJointPct / 100);
const gk = simState.selectedGameKey || `${sp}:${g.awayAbbr}@${g.homeAbbr}`;
const entry = {
sport: sp,
gameKey: gk,
matchup: `${g.awayAbbr} @ ${g.homeAbbr}`,
mode: 'manual',
dir: 'mix',
legs: pickedLegs,
clusterJointPct,
clusterFairOdd
};
const arr = sgpxBasketUnified;
const existIdx = arr.findIndex(x => x.gameKey === gk);
if (existIdx !== -1) arr[existIdx] = entry;
else arr.push(entry);
saveSgpxBasket();
renderMcTab();
const totalLegs = arr.reduce((s, x) => s + (x.legs ? x.legs.length : 0), 0);
if (b && b.showToast) {
b.showToast(`🧺 Đã gửi ${pickedLegs.length} chân tự chọn [${sp}] ${entry.matchup} vào Giỏ SGPx Liên Môn (${arr.length} trận · ${totalLegs} chân)!`);
}
},
removeSgpxGame(gIdx) {
sgpxBasketUnified.splice(gIdx, 1);
saveSgpxBasket();
renderMcTab();
},
removeSgpxLeg(gIdx, lIdx) {
const arr = sgpxBasketUnified;
if (!arr[gIdx] || !arr[gIdx].legs) return;
arr[gIdx].legs.splice(lIdx, 1);
if (!arr[gIdx].legs.length) {
arr.splice(gIdx, 1);
} else {
let p = 1.0;
arr[gIdx].legs.forEach(lg => { p *= clamp((lg.hitPct || 60) / 100, 0.01, 0.99); });
arr[gIdx].clusterJointPct = +(p * 100).toFixed(1);
arr[gIdx].clusterFairOdd = probToFairOddStr(p);
}
saveSgpxBasket();
renderMcTab();
},
clearSgpxBasket() {
sgpxBasketUnified = [];
saveSgpxBasket();
renderMcTab();
const b = bridge();
if (b && b.showToast) b.showToast('🧹 Đã dọn sạch Giỏ SGPx Props Thường!');
},
copySgpxGambly() {
const b = bridge();
const arr = sgpxBasketUnified;
const allLegs = arr.flatMap(g => g.legs || []);
if (!allLegs.length) return;
const lines = allLegs.map(lg => formatGamblyLegLineV109(lg));
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
if (b && b.copyText) b.copyText(out, `⚡ Đã copy Vé SGPx Liên Môn ${arr.length} trận (${lines.length} chân · .5 chuẩn Gambly)!`);
},
copySgpxForGemini() {
const b = bridge();
const arr = sgpxBasketUnified;
const allLegs = arr.flatMap(g => g.legs || []);
if (!allLegs.length) return;
let combProb = 1.0;
const sportsSet = [];
arr.forEach(g => {
const gSp = g.sport || String(g.gameKey || '').split(':')[0] || 'NBA';
if (!sportsSet.includes(gSp)) sportsSet.push(gSp);
combProb *= clamp((Number(g.clusterJointPct) || 50) / 100, 0.005, 0.99);
});
const combPctStr = (combProb * 100 >= 1) ? (combProb * 100).toFixed(1) : (combProb * 100).toFixed(2);
const combFairOdd = probToFairOddStr(combProb);
const bodyLines = [];
arr.forEach(g => {
const gSp = g.sport || String(g.gameKey || '').split(':')[0] || 'NBA';
bodyLines.push(`${sportIconOf(gSp)} [${gSp}] ${g.matchup} (Cụm ${g.legs.length} chân · Ăn ${g.clusterJointPct}% · Fair ${g.clusterFairOdd}):`);
g.legs.forEach((lg, idx) => {
bodyLines.push(`  ${idx + 1}. ${lg.player} (${lg.teamAbbr}) ${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Sim TB: ${lg.mean} · Ăn ${lg.hitPct}% (Fair ${lg.fairOdd || ''})`);
});
});
const gamblyLines = allLegs.map(lg => formatGamblyLegLineV109(lg));
const txt = [
`CHECK KÈO ${SIM_VERSION} · VÉ SGPx PROPS LIÊN MÔN [${sportsSet.join(' + ')}] (${arr.length} trận · ${allLegs.length} chân)`,
`🧺 Xác suất ăn gộp SGPx: **${combPctStr}%** (Fair Odd ${combFairOdd})`,
...bodyLines,
'',
'EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:',
...gamblyLines
].join('\n');
if (b && b.copyText) b.copyText(txt, `📋 Đã copy Báo Cáo SGPx Props ${arr.length} trận (${allLegs.length} chân) gửi Gemini!`);
},
removeLottoSgpxGame(gIdx) {
lottoSgpxBasketUnified.splice(gIdx, 1);
saveLottoSgpxBasket();
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
},
removeLottoSgpxLeg(gIdx, lIdx) {
const arr = lottoSgpxBasketUnified;
if (!arr[gIdx] || !arr[gIdx].legs) return;
arr[gIdx].legs.splice(lIdx, 1);
if (!arr[gIdx].legs.length) {
arr.splice(gIdx, 1);
} else {
let p = 1.0;
arr[gIdx].legs.forEach(lg => { p *= clamp((lg.hitPct || 40) / 100, 0.01, 0.99); });
arr[gIdx].clusterJointPct = +(p * 100).toFixed(1);
arr[gIdx].clusterFairOdd = probToFairOddStr(p);
}
saveLottoSgpxBasket();
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
},
clearLottoSgpxBasket() {
lottoSgpxBasketUnified = [];
saveLottoSgpxBasket();
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
const b = bridge();
if (b && b.showToast) b.showToast('🧹 Đã dọn sạch Giỏ SGPx Loto Riêng!');
},
copyLottoSgpxGambly() {
const b = bridge();
const arr = lottoSgpxBasketUnified;
const allLegs = arr.flatMap(g => g.legs || []);
if (!allLegs.length) return;
const lines = allLegs.map(lg => {
const dirW = lg.dir === 'UNDER' ? 'Under' : 'Over';
return `- ${lg.player} ${dirW} ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`;
});
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
if (b && b.copyText) b.copyText(out, `⚡ Đã copy Vé SGPx Loto Riêng ${arr.length} trận (${lines.length} chân · .5 chuẩn Gambly)!`);
},
copyLottoSgpxForGemini() {
const b = bridge();
const arr = lottoSgpxBasketUnified;
const allLegs = arr.flatMap(g => g.legs || []);
if (!allLegs.length) return;
let combProb = 1.0;
const sportsSet = [];
arr.forEach(g => {
const gSp = g.sport || String(g.gameKey || '').split(':')[0] || 'NBA';
if (!sportsSet.includes(gSp)) sportsSet.push(gSp);
combProb *= clamp((Number(g.clusterJointPct) || 30) / 100, 0.005, 0.99);
});
const combPctStr = (combProb * 100 >= 1) ? (combProb * 100).toFixed(1) : (combProb * 100).toFixed(2);
const combFairOdd = probToFairOddStr(combProb);
const bodyLines = [];
arr.forEach(g => {
const gSp = g.sport || String(g.gameKey || '').split(':')[0] || 'NBA';
bodyLines.push(`${sportIconOf(gSp)} [${gSp}] ${g.matchup} (Cặp ${g.shootMetric || '1-1'} · Cụm ${g.clusterJointPct}% · Fair ${g.clusterFairOdd}):`);
g.legs.forEach((lg, idx) => {
bodyLines.push(`  ${idx + 1}. ${lg.player} (${lg.teamAbbr}) ${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Sim TB: ${lg.mean} · Ăn ${lg.hitPct}% (Fair ${lg.fairOdd || ''})`);
});
});
const gamblyLines = allLegs.map(lg => `- ${lg.player} ${lg.dir === 'UNDER' ? 'Under' : 'Over'} ${lg.line} ${formatGamblyMetricLabel(lg.metric, lg.line)}`);
const txt = [
`CHECK KÈO ${SIM_VERSION} · VÉ SGPx LOTO (1-1) RIÊNG [${sportsSet.join(' + ')}] (${arr.length} trận · ${allLegs.length} chân)`,
`🔥 Xác suất ăn gộp SGPx Loto: **${combPctStr}%** (Fair Odd ${combFairOdd})`,
...bodyLines,
'',
'EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:',
...gamblyLines
].join('\n');
if (b && b.copyText) b.copyText(txt, `📋 Đã copy Báo Cáo SGPx Loto Riêng ${arr.length} trận (${allLegs.length} chân) gửi Gemini!`);
},
rerollSgpBomb() {
const mc = simState.mcResults;
const sgp = mc && mc.sgpBomb;
if (!sgp || !Array.isArray(sgp.variants) || !sgp.variants.length) return;
sgp.activeIdx = ((sgp.activeIdx || 0) + 1) % sgp.variants.length;
const v = sgp.variants[sgp.activeIdx];
sgp.legs = v.legs.map(x => ({ ...x }));
sgp.legCount = v.legCount;
sgp.awayCount = v.awayCount;
sgp.homeCount = v.homeCount;
sgp.jointHitPct = v.jointHitPct;
sgp.indepHitPct = v.indepHitPct;
sgp.corrDelta = v.corrDelta;
sgp.fairOddsStr = v.fairOddsStr;
sgp.gamblyText = v.gamblyText;
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
const b = bridge();
if (b && b.showToast) b.showToast(`🔄 Đã chuyển sang Bộ ${sgp.activeIdx + 1}/${sgp.variants.length} (Fair ${sgp.fairOddsStr})!`);
},
swapSgpBombLeg(slotIdx) {
const mc = simState.mcResults;
const sgp = mc && mc.sgpBomb;
if (!sgp || !Array.isArray(sgp.legs) || !sgp.legs[slotIdx]) return;
const curLg = sgp.legs[slotIdx];
const otherPlayers = new Set(sgp.legs.filter((_, i) => i !== slotIdx).map(x => normStr(x.player)));
const sameMetric = ((sgp.poolByMetric && sgp.poolByMetric[curLg.metric]) || [])
.filter(c => c && !otherPlayers.has(normStr(c.player)));
const allPool = (sgp.allCands || []).filter(c => c && !otherPlayers.has(normStr(c.player)));
const pool = sameMetric.length > 1 ? sameMetric : allPool;
if (pool.length <= 1) return;
const curPos = pool.findIndex(c => c.id === curLg.id);
const nextCand = pool[(curPos + 1) % pool.length];
sgp.legs[slotIdx] = { ...nextCand };
recomputeSgpBombActiveStatsV104(sgp);
if (simState.subTab === 'lotto') renderLottoTab();
else renderMcTab();
},
copySgpBombGambly() {
const b = bridge();
const sgp = simState.mcResults && simState.mcResults.sgpBomb;
if (!sgp || !sgp.gamblyText) return;
if (b && b.copyText) b.copyText(sgp.gamblyText, `⚡ Đã copy Vé SGP Bom Tấn ${sgp.legCount} chân (${sgp.matchup} · Fair ${sgp.fairOddsStr}) sang Gambly!`);
},
loadSgpBombToSlip() {
const b = bridge();
const sgp = simState.mcResults && simState.mcResults.sgpBomb;
if (!sgp || !Array.isArray(sgp.legs) || !sgp.legs.length) return;
simState.props = sgp.legs.map((lg, idx) => ({
id: 'sgpb_' + Date.now() + '_' + idx,
player: lg.player,
side: lg.side,
metric: lg.metric,
dir: 'OVER',
line: lg.line,
source: 'builder',
gameKey: simState.selectedGameKey
}));
simState.subTab = 'mc';
runMonteCarlo(3000, true);
renderAll();
if (b && b.showToast) b.showToast(`🎫 Đã nạp Vé SGP Bom Tấn ${sgp.legCount} chân vào Bộ Chỉnh Line!`);
},
copySgpBombForGemini() {
const b = bridge();
const sgp = simState.mcResults && simState.mcResults.sgpBomb;
if (!sgp || !Array.isArray(sgp.legs) || !sgp.legs.length) return;
const sp = simState.sport;
const txt = [
`CHECK KÈO ${SIM_VERSION} · VÉ SGP BOM TẤN 1 TRẬN [${sp}] — ${sgp.matchup} (${sgp.legCount} chân · ${sgp.awayCount} Khách + ${sgp.homeCount} Nhà)`,
`💣 Ăn gộp 3,000 Sims: **${sgp.jointHitPct}%** (Fair ${sgp.fairOddsStr} · Tương quan ${sgp.corrDelta >= 0 ? '+' : ''}${sgp.corrDelta}%)`,
...sgp.legs.map((lg, i) => `${i + 1}. ${lg.player} (${lg.teamAbbr}·${lg.pos}) OVER ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} (${lg.milestoneLabel}) | Proj ${lg.mean} (P80:${lg.p80}/P90:${lg.p90}) · Sim ${lg.hitPct}% (${lg.fairOdd})${lg.noteTag ? ' · ' + lg.noteTag : ''}`),
'',
sgp.gamblyText
].join('\n');
if (b && b.copyText) b.copyText(txt, `📋 Đã copy Báo Cáo SGP Bom Tấn (${sgp.matchup}) gửi Gemini!`);
},
setLottoMode(mode) {
lottoMode = mode === 'bomb' ? 'bomb' : 'star';
renderLottoTab();
},
setLottoFilter(cat) {
lottoFilterCat = cat || 'ALL';
renderLottoTab();
},
toggleLottoP80Only() {
lottoP80Only = !lottoP80Only;
renderLottoTab();
},
toggleLottoOnePerGameLock() {
lottoOnePerGameLock = !lottoOnePerGameLock;
renderLottoTab();
},
toggleLottoBasketPick(idx, modeOverride) {
const b = bridge();
const sp = simState.sport;
const useMode = modeOverride || lottoMode;
const pool = simState.mcResults
? (useMode === 'bomb' ? (simState.mcResults.lottoBombPicks || []) : (simState.mcResults.lottoPicks || []))
: [];
const pk = pool[idx];
if (!pk) return;
if (!Array.isArray(lottoBasketBySport[sp])) lottoBasketBySport[sp] = [];
const arr = lottoBasketBySport[sp];
const existIdx = arr.findIndex(x => normStr(x.player) === normStr(pk.player) && x.metric === pk.metric && x.line === pk.line);
if (existIdx !== -1) {
arr.splice(existIdx, 1);
saveLottoBasket();
renderLottoTab();
if (b && b.showToast) b.showToast(`🗑️ Đã gỡ ${pk.player} khỏi Giỏ Loto!`);
return;
}
const dupPlayer = arr.find(x => normStr(x.player) === normStr(pk.player));
if (dupPlayer) {
if (b && b.showToast) b.showToast(`⚠️ ${pk.player} đã có trong Giỏ Loto (tránh lặp cầu thủ)!`);
return;
}
const sameGameIdx = arr.findIndex(x => (x.gameKey && x.gameKey === pk.gameKey) || (x.matchup && x.matchup === pk.matchup));
const newEntry = {
player: pk.player, teamAbbr: pk.teamAbbr, matchup: pk.matchup, gameKey: pk.gameKey,
metric: pk.metric, dir: 'OVER', line: pk.line,
mean: pk.mean, p20: pk.p20, p80: pk.p80, p90: pk.p90 !== undefined ? pk.p90 : pk.p80,
lottoTier: useMode === 'bomb' ? 'bomb' : 'star',
hitPct: pk.hitPct, fairOdd: pk.fairOdd,
bookOdd: ''
};
let swappedName = '';
if (sameGameIdx !== -1 && lottoOnePerGameLock) {
swappedName = arr[sameGameIdx].player;
arr[sameGameIdx] = newEntry;
} else {
arr.push(newEntry);
}
saveLottoBasket();
renderLottoTab();
if (b && b.showToast) {
if (swappedName) {
b.showToast(`🔄 Khóa 1 chân/trận: Đã thay ${swappedName} bằng ${pk.player} (${pk.matchup})!`);
} else if (sameGameIdx !== -1) {
b.showToast(`⚠️ Đã thêm ${pk.player} (TRÙNG TRẬN ${pk.matchup} — dễ gãy chéo)!`);
} else {
b.showToast(`${useMode === 'bomb' ? '💣' : '🎰'} Đã thêm ${pk.player} Over ${pk.line} ${SHORT_METRIC[pk.metric] || pk.metric} vào Giỏ Loto (${arr.length} chân)!`);
}
}
},
setLottoBookOdd(idx, val) {
const arr = lottoBasketBySport[simState.sport] || [];
if (!arr[idx]) return;
arr[idx].bookOdd = String(val || '').trim();
saveLottoBasket();
renderLottoTab();
},
removeLottoBasketItem(idx) {
const arr = lottoBasketBySport[simState.sport] || [];
arr.splice(idx, 1);
saveLottoBasket();
renderLottoTab();
},
clearLottoBasket() {
lottoBasketBySport[simState.sport] = [];
saveLottoBasket();
renderLottoTab();
const b = bridge();
if (b && b.showToast) b.showToast(`🧹 Đã xóa Giỏ Loto ${simState.sport}!`);
},
copyLottoGambly() {
const b = bridge();
const arr = lottoBasketBySport[simState.sport] || [];
if (!arr.length) return;
const lines = arr.map(p => `- ${p.player} Over ${p.line} ${formatGamblyMetricLabel(p.metric, p.line)}`);
const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
if (b && b.copyText) b.copyText(out, `⚡ Đã copy Vé Loto ${lines.length} chân (.5 chuẩn Gambly)!`);
},
copyLottoReportGemini() {
const b = bridge();
const sp = simState.sport;
const arr = lottoBasketBySport[sp] || [];
if (!arr.length) return;
let combProb = 1.0;
arr.forEach(x => { combProb *= clamp((Number(x.hitPct) || 12) / 100, 0.005, 0.95); });
const fairComb = probToFairOddStr(combProb);
const combPctRep = (combProb * 100 >= 0.01 ? (combProb * 100).toFixed(3) : (combProb * 100).toFixed(4));
const hasBombLeg = arr.some(x => x.lottoTier === 'bomb');
const gcRep = {};
arr.forEach(x => { const gk = x.gameKey || x.matchup || ''; if (gk) gcRep[gk] = (gcRep[gk] || 0) + 1; });
const rows = arr.map((it, i) => {
const imp = parseAmericanToImplied(it.bookOdd);
const simP = clamp((Number(it.hitPct) || 12) / 100, 0.005, 0.99);
const evTxt = imp ? ` | Odd sàn ${it.bookOdd} (${Math.round(((simP / imp) - 1) * 100) >= 0 ? '+' : ''}${Math.round(((simP / imp) - 1) * 100)}% EV)` : '';
const dupTag = (gcRep[it.gameKey || it.matchup || ''] || 0) >= 2 ? ' [⚠️ Trùng trận]' : '';
const tierTag = it.lottoTier === 'bomb' ? ' [💣 Bom Tấn]' : '';
const p90Part = (it.lottoTier === 'bomb' && it.p90 !== undefined) ? ` · P90:${it.p90}` : '';
return `${i + 1}. ${it.player} (${it.matchup})${tierTag}${dupTag} OVER ${it.line} ${formatGamblyMetricLabel(it.metric, it.line)} | Sim TB: ${it.mean} (${it.p20}-${it.p80}${p90Part}) · Xác suất Sim: ${it.hitPct}% (Fair ${it.fairOdd})${evTxt}`;
});
const out = [
`CHECK KÈO ${SIM_VERSION} · VÉ LOTO${hasBombLeg ? ' BOM TẤN' : ''} ĐA TRẬN [${sp}] (${arr.length} chân)`,
`🎰 Xác suất gộp 3,000 Sims: **${combPctRep}%** (1 ăn ${Math.round(1 / combProb).toLocaleString()} · Fair Odd ${fairComb})`,
...rows,
'',
'EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:',
...arr.map(p => `- ${p.player} Over ${p.line} ${formatGamblyMetricLabel(p.metric, p.line)}`)
].join('\n');
if (b && b.copyText) b.copyText(out, `📋 Đã copy Báo Cáo Vé Loto ${arr.length} chân gửi Gemini!`);
},
copySimReportForGemini(mode = 'mc', forceModal = false) {
const b = bridge();
const g = simState.activeGame;
if (!g) {
if (b && b.showToast) b.showToast('Chưa chọn trận đấu để copy báo cáo giả lập!');
return;
}
if (!simState.mcResults) runMonteCarlo(3000, true);
const mc = simState.mcResults;
const sp = simState.sport;
const t = simState.tuners;
const lv = simState.live;
const dateStr = g.gameDate || (document.getElementById('slateDate')?.value) || '';
const spHomeTxt = mc.avgSpreadHome <= 0 ? `${g.homeAbbr} ${mc.avgSpreadHome.toFixed(1)}` : `${g.awayAbbr} -${mc.avgSpreadHome.toFixed(1)}`;
const fmtStatusList = (sd, abbr, stFilter) => {
const seenSt = new Set();
const gPrefix = stFilter === 'OUT' ? getNhlOutGoalieLabelsV1085(sp, sd, t, g, false) : [];
const sArr = (simState.rosters[sd] || [])
.filter(p => p.status === stFilter && !isNhlGoalieObj(p, sp))
.filter(p => {
const ck = canonName(p.name) || normStr(p.name);
if (!ck || seenSt.has(ck)) return false;
seenSt.add(ck);
return true;
})
.map(p => shortInitialName(p.name));
const arr = [...gPrefix, ...sArr];
return arr.length ? `${abbr}: ${arr.join(', ')}` : '';
};
const outLine = [fmtStatusList('away', g.awayAbbr, 'OUT'), fmtStatusList('home', g.homeAbbr, 'OUT')].filter(Boolean).join(' | ');
const gtdLine = [fmtStatusList('away', g.awayAbbr, 'GTD'), fmtStatusList('home', g.homeAbbr, 'GTD')].filter(Boolean).join(' | ');
const fmtBoxTable = (sd, abbr) => {
const rows = (mc.boxForecast && mc.boxForecast[sd]) || [];
if (!rows.length) return '';
if (sp === 'NBA') {
const head = `**🏀 ${abbr} — Dự Báo Chỉ Số (TB · Sàn P20–Trần P80):**\n| Cầu thủ | MIN | PTS (P20-P80) | REB | AST | 3PM | BLK | STL | PRA (P20-P80) |\n|---|---|---|---|---|---|---|---|---|`;
const body = rows.map(r => {
const s = r.stats;
const tg = (r.tags && r.tags.length) ? ` [${r.tags.slice(0, 1).join('')}]` : '';
const gtdTg = r.status === 'GTD' ? ' [⚠️ GTD]' : '';
return `| ${r.name} (${r.pos}${r.starter ? '·S' : ''})${gtdTg}${tg} | ${s.min.mean} | ${s.pts.mean} (${s.pts.p20}-${s.pts.p80}) | ${s.reb.mean} (${s.reb.p20}-${s.reb.p80}) | ${s.ast.mean} (${s.ast.p20}-${s.ast.p80}) | ${s.tpm.mean} | ${s.blk ? s.blk.mean : 0} | ${s.stl ? s.stl.mean : 0} | ${s.pra.mean} (${s.pra.p20}-${s.pra.p80}) |`;
}).join('\n');
return `${head}\n${body}`;
}
if (sp === 'NHL') {
const head = `**🏒 ${abbr} — Dự Báo Chỉ Số (TB · P20–P80 · % Nổ 1+G/1+P):**\n| Cầu thủ | TOI | SOG (P20-P80) | G (% 1+G) | A | PTS (% 1+P) |\n|---|---|---|---|---|---|`;
const body = rows.map(r => {
const s = r.stats;
const gPct = s.goals.p1Plus ?? Math.round((1 - Math.exp(-(s.goals.mean || 0))) * 100);
const pPct = s.pts.p1Plus ?? Math.round((1 - Math.exp(-(s.pts.mean || 0))) * 100);
return `| ${r.name} (${r.pos} ${r.line || ''}${r.pp1 ? '·PP1' : ''}) | ${s.min.mean}p | ${s.sog.mean} (${s.sog.p20}-${s.sog.p80}) | ${s.goals.mean} (${gPct}%) | ${s.ast.mean} | ${s.pts.mean} (${pPct}%) |`;
}).join('\n');
return `${head}\n${body}`;
}
const head = `**🏈 ${abbr} — Dự Báo Chỉ Số (TB · P20–P80):**\n| Cầu thủ (POS) | PASS YDS | RUSH YDS | REC / REC YDS | TD | TCK |\n|---|---|---|---|---|---|`;
const body = rows.map(r => {
const s = r.stats;
const pY = s.passYds.mean > 0 ? `${s.passYds.mean} (${s.passYds.p20}-${s.passYds.p80})` : '—';
const ruY = s.rushYds.mean > 2 ? `${s.rushYds.mean} (${s.rushYds.p20}-${s.rushYds.p80})` : '—';
const reY = s.recYds.mean > 2 ? `${s.rec.mean} / ${s.recYds.mean} (${s.recYds.p20}-${s.recYds.p80})` : '—';
const tdS = s.td.mean > 0.05 ? s.td.mean : '—';
const tkS = s.tackles.mean > 1 ? s.tackles.mean : '—';
return `| ${r.name} (${r.pos}) | ${pY} | ${ruY} | ${reY} | ${tdS} | ${tkS} |`;
}).join('\n');
return `${head}\n${body}`;
};
const lines = [
`CHECK KÈO ${SIM_VERSION} · BÁO CÁO GIẢ LẬP [${sp}] — ${g.awayAbbr} @ ${g.homeAbbr}${dateStr ? ` (${dateStr})` : ''}`,
`🔒 Dự báo Chuẩn ${mc.nSims.toLocaleString()} Sims (Seed #${mc.seedCode || 'STD'}): **${g.awayAbbr} ${mc.avgAway} - ${mc.avgHome} ${g.homeAbbr}** | Thắng: ${g.awayAbbr} ${mc.awayWinPct}% / ${g.homeAbbr} ${mc.homeWinPct}% | Spread: ${spHomeTxt} | Tổng: ${mc.avgTotal} | ${sp === 'NHL' ? 'Blowout 3+ bàn' : 'Blowout Q4'}: ${mc.blowoutPct}%`,
`⚙️ Tham số: Pace ${Math.round(t.pace * 100)}% · Thủ ${g.awayAbbr} ${Math.round(t.awayDef * 100)}% / ${g.homeAbbr} ${Math.round(t.homeDef * 100)}% · ${sp === 'NHL' ? `Meltdown/EN P1-P3=${t.blowoutQ4 ? 'Bật' : 'Tắt'}` : `Q4 Blowout=${t.blowoutQ4 ? 'Bật' : 'Tắt'}`}${sp === 'NHL' && (t.awayGoalie?.name || t.homeGoalie?.name) ? ` · Goalies: ${g.awayAbbr} ${t.awayGoalie?.name || '?'}${t.awayGoalie?.svPct ? ' (' + (t.awayGoalie.svPct * 100).toFixed(1) + '%)' : ''} vs ${g.homeAbbr} ${t.homeGoalie?.name || '?'}${t.homeGoalie?.svPct ? ' (' + (t.homeGoalie.svPct * 100).toFixed(1) + '%)' : ''}` : ''}${t.weatherLabel ? ` · Thời tiết: ${t.weatherLabel}` : ''}`,
outLine ? `🏥 OUT áp dụng: ${outLine}` : '',
gtdLine ? `⚠️ GTD áp dụng: ${gtdLine}` : '',
mc.closeGameAdvisory && mc.closeGameAdvisory.active ? mc.closeGameAdvisory.text : '',
simState.hwFactors.length ? `📌 Tín hiệu Homework: ${simState.hwFactors.map(f => f.text).join(' · ')}` : '',
simState.activeAiHw && simState.activeAiHw.boxCoachAndRotation ? `🎙️ Coach Read (13 BOX): ${simState.activeAiHw.boxCoachAndRotation}` : '',
'',
fmtBoxTable('away', g.awayAbbr),
'',
fmtBoxTable('home', g.homeAbbr)
];
if (sp === 'NBA' || sp === 'NFL') {
const fCntRep = [5, 7, 9].includes(Number(v109Prefs.singleFloorLegs)) ? Number(v109Prefs.singleFloorLegs) : 5;
const hasDistRep = !!(mc._playerDist && mc._playerDist._gameTotal);
const rM1 = (v109Prefs.singleReroll && v109Prefs.singleReroll.under_floor) || 0;
const rM2 = (v109Prefs.singleReroll && v109Prefs.singleReroll.sync_sat) || 0;
const tkM1Rep = (hasDistRep && (rM1 > 0 || !mc.v109 || !mc.v109.m1ByCount || !mc.v109.m1ByCount[fCntRep]))
? buildMode1UnderAltFloorV109(mc, sp, g, mc._playerDist, mc.nSims || 3000, fCntRep, rM1)
: (mc.v109 && mc.v109.m1ByCount && mc.v109.m1ByCount[fCntRep]);
const exStarRep = !!v109Prefs.excludeStars;
const tkM2Rep = (hasDistRep && (rM2 > 0 || !mc.v109))
? buildMode2SyncSatV109(mc, sp, g, mc._playerDist, mc.nSims || 3000, exStarRep, rM2)
: (mc.v109 && (exStarRep ? mc.v109.m2NoStar : mc.v109.m2All));
const pushV109RepBlock = (title, tkObj) => {
if (!tkObj || !tkObj.legs || !tkObj.legs.length) return;
const corrStr = typeof tkObj.corrDelta === 'number' ? ` · Đồng pha ${tkObj.corrDelta >= 0 ? '+' : ''}${tkObj.corrDelta}%` : '';
lines.push('', `${title} (${tkObj.legCount} chân · Ăn gộp ${tkObj.combPctStr}% · Fair ${tkObj.fairOddsStr}${corrStr}):`);
tkObj.legs.forEach((lg, idx) => {
const mTxt = lg.metric === 'DD' ? 'Double-Double' : `${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric}`;
lines.push(`${idx + 1}. ${lg.player}${lg.metric === 'GAME_TOTAL' ? '' : ` (${lg.teamAbbr})`} ${mTxt} | Proj ${lg.mean} · Sim ${lg.hitPct}% (${lg.fairOdd || ''})${lg.noteTag ? ` · ${lg.noteTag}` : ''}`);
});
if (tkObj.gamblyText) lines.push(tkObj.gamblyText);
};
pushV109RepBlock(`🛡️ CHẾ ĐỘ 1 · ALT-FLOOR ĐỒNG PHA (${fCntRep + 1} CHÂN)`, tkM1Rep);
pushV109RepBlock(`🔥 CHẾ ĐỘ 2 · ĐỒNG PHA / VỆ TINH${exStarRep ? ' [Bỏ Sao]' : ' [Gồm Sao]'}`, tkM2Rep);
}
const evScanRep = buildEvScannerTicketV107(simState.selectedGameKey);
if (evScanRep && evScanRep.legs && evScanRep.legs.length) {
lines.push('', `⚡ VÉ MÁY QUÉT EV ${SIM_VERSION} [${evScanRep.sourceLabel} · ${evScanRep.tierCfg.sub} · Trần ${evScanRep.ceilMode.toUpperCase()}] (${evScanRep.legCount} chân · Ăn gộp ${evScanRep.jointHitPct}% · Fair ${evScanRep.fairOddsStr}${evScanRep.hasRealOdds ? ' · Sàn ~' + evScanRep.sgpEstOddsStr : ''}):`);
evScanRep.legs.forEach((lg, idx) => {
const mTxt = lg.metric === 'DD' ? 'Double-Double' : `${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric}`;
lines.push(`${idx + 1}. ${lg.player} (${lg.teamAbbr}) ${mTxt} | Sim TB: ${lg.mean} (${lg.p20}-${lg.p80}) · Ăn ${lg.simHitPct}% (Fair ${lg.fairOdd})${evScanRep.hasRealOdds ? ` · ${lg.useBookLbl} ${lg.useOddStr} (${lg.useEvPct >= 0 ? '+' : ''}${lg.useEvPct}% EV)` : ''}`);
});
}
const activeDraftRep = getActiveAutoDraft(mc);
if (activeDraftRep && activeDraftRep.legs && activeDraftRep.legs.length) {
const d = activeDraftRep;
const mTag = autoDraftMode === 'sharp' ? 'Săn Odd' : (autoDraftMode === 'market' ? 'Chuẩn Sàn' : (autoDraftMode === 'safe' ? 'An Toàn' : 'Mainline'));
lines.push('', `🛡️ VÉ NHÁP TỰ LÊN GUARDRAILS ${SIM_VERSION} [${mTag}] (${d.legCount} chân · Ăn gộp ${d.jointHitPct}% · Fair ${d.fairOddsStr}):`);
d.legs.forEach((lg, idx) => {
lines.push(`${idx + 1}. ${lg.player} (${lg.teamAbbr}) ${lg.dir} ${lg.line} ${SHORT_METRIC[lg.metric] || lg.metric} | Sim TB: ${lg.mean} (${lg.p20}-${lg.p80}) · Ăn ${lg.hitPct}% (Fair ${lg.fairOdd || ''}) · Đệm +${lg.cushPct}%`);
});
}
if (mc.autoPicks && mc.autoPicks.length) {
lines.push('', `🎯 KÈO SÁNG TỰ SINH TỪ 3,000 SIMS (${mc.modeLabel}):`);
mc.autoPicks.forEach((pk, idx) => {
const stackSuffix = pk.lineStackTag ? ` [${pk.lineStackTag}]` : '';
lines.push(`${idx + 1}. ${pk.player} (${pk.teamAbbr})${stackSuffix} ${pk.dir} ${pk.line} ${SHORT_METRIC[pk.metric] || pk.metric} | Sim TB: ${pk.mean} (${pk.p20}-${pk.p80}) · Ăn ${pk.hitPct}% · Đệm +${pk.cushPct}%`);
});
}
if (mc.props && mc.props.length) {
const jTxt = mc.jointSgp
? ` | 🔗 Ăn GỘP: **${mc.jointSgp.jointHitPct}%** (Fair ~${mc.jointSgp.fairOddsStr} · Độc lập ${mc.jointSgp.indepHitPct}% · Tương quan ${mc.jointSgp.corrDelta >= 0 ? '+' : ''}${mc.jointSgp.corrDelta}%)`
: '';
lines.push('', `🎫 VÉ ĐANG LÊN TRONG GIẢ LẬP (${mc.props.length} chân)${jTxt}:`);
mc.props.forEach((pr, idx) => {
const ic = pr.verdict === 'green' ? '🟢' : (pr.verdict === 'red' ? '🔴' : '🟡');
lines.push(`${idx + 1}. ${ic} ${pr.player} ${pr.dir} ${pr.line} ${SHORT_METRIC[pr.metric] || pr.metric} | Sim TB: ${pr.mean} (${pr.p20}-${pr.p80}) · Ăn ${pr.hitPct}% · Đệm ${pr.cushPct >= 0 ? '+' : ''}${pr.cushPct}%`);
});
}
if ((mode === 'live' || lv.finished) && (lv.awayScore > 0 || lv.homeScore > 0)) {
const pPrefix = sp === 'NHL' ? `P${lv.period}` : `Q${lv.period}`;
const stLbl = lv.finished ? 'FINAL' : `${pPrefix} ${fmtClock(lv.clockSec)}`;
lines.push('', `🏟️ KẾT QUẢ MÔ PHỎNG LIVE 60FPS (${stLbl}): **${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}**`);
['away', 'home'].forEach(sd => {
const ab = sd === 'away' ? g.awayAbbr : g.homeAbbr;
const bRows = Object.values(lv.box[sd] || {}).filter(r => r.status !== 'OUT');
if (sp === 'NBA') {
lines.push(`- ${ab} Live: ` + bRows.map(r => `${shortInitialName(r.name)} ${r.pts}p/${r.reb}r/${r.ast}a/${r.tpm}t`).join(' · '));
} else if (sp === 'NHL') {
lines.push(`- ${ab} Live: ` + bRows.map(r => `${shortInitialName(r.name)} ${r.sog}SOG/${r.goals}G/${r.ast}A`).join(' · '));
} else {
lines.push(`- ${ab} Live: ` + bRows.map(r => `${shortInitialName(r.name)} ${r.passYds}pY/${r.rushYds}ru/${r.recYds}re/${r.td + r.passTd}TD`).join(' · '));
}
});
}
lines.push('', `👉 Hết trận chấm đối chiếu thực tế vs bảng Giả Lập ${SIM_VERSION} này: sai số tỉ số, cầu thủ nào nổ đúng khung P20–P80 hay lệch mạnh (tìm nguyên nhân chấn thương/phút/pace) để chỉnh lại trọng số cho trận sau.`);
const outText = lines.filter(x => x !== '').join('\n');
const okMsg = `📋 Đã copy Báo Cáo Dự Báo & Full Boxscore ${g.awayAbbr} @ ${g.homeAbbr} gửi Gemini chấm!`;
if (forceModal && b && b.openCopyModal) {
b.openCopyModal(outText, okMsg);
} else if (b && b.copyText) {
b.copyText(outText, okMsg);
}
}
};
try { injectStyles(); } catch (e) {}
window.addEventListener('resize', () => {
if (simState.subTab === 'live' && simState.mounted) drawCanvasFrame();
}, { passive: true });
const autoSaveOnHide = () => {
if (simState.mounted && simState.activeGame && !simState.activeGame._isDemo) {
saveSimSnapshotToStorage(false);
}
};
window.addEventListener('pagehide', autoSaveOnHide);
document.addEventListener('visibilitychange', () => {
if (document.visibilityState === 'hidden') autoSaveOnHide();
});
})();
