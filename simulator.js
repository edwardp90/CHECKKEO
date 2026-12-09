// Check Kèo v8.8 — Dynamic 60FPS Gamecast Simulator & Monte Carlo 1,000 Sims Engine
// Auto-bridged directly into Check Kèo v8.8 (Zero Copy-Paste · 3-Sport Isolated: NBA · NHL · NFL)
(function () {
  'use strict';

  const SIM_VERSION = 'v8.8';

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
    PTS: 'Points', REB: 'Rebounds', AST: 'Assists', '3PM': '3PM',
    PRA: 'PRA', PR: 'P+R', PA: 'P+A', RA: 'R+A', DD: 'Double-Double',
    SOG: 'Shots on Goal', GOALS: 'Goals', ANYTIME_GOAL: 'Anytime Goal',
    PASS_YDS: 'Pass Yds', RUSH_YDS: 'Rush Yds', REC_YDS: 'Rec Yds',
    RUSH_REC_YDS: 'Rush+Rec Yds', REC: 'Receptions', RUSH_ATT: 'Carries',
    PASS_TD: 'Pass TDs', PASS_COMP: 'Completions', PASS_ATT: 'Pass Att',
    TACKLES: 'Tackles', SACKS: 'Sacks', ANYTIME_TD: 'Anytime TD',
    GAME_TOTAL: 'Game Total', TEAM_TOTAL: 'Team Total', TEAM: 'Spread/ML'
  };

  function bridge() {
    return window.CheckKeoBridge || null;
  }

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

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function randNorm(mean, sd) {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return mean + z * sd;
  }

  function randPoisson(lambda) {
    if (lambda <= 0) return 0;
    if (lambda > 22) return Math.max(0, Math.round(randNorm(lambda, Math.sqrt(lambda))));
    const L = Math.exp(-lambda);
    let k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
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
    return last.slice(0, 9);
  }

  function initialsOf(full) {
    const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return String(full || 'P').slice(0, 2).toUpperCase();
  }

  // ====== WEB AUDIO SFX (OPTIONAL · MUTED BY DEFAULT UNTIL USER TOGGLES) ======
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
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        if (type === 'score3' || type === 'goal' || type === 'td') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.16);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.start(now); osc.stop(now + 0.25);
        } else if (type === 'score2' || type === 'first') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(620, now + 0.1);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          osc.start(now); osc.stop(now + 0.15);
        } else if (type === 'foul' || type === 'whistle') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(920, now);
          osc.frequency.setValueAtTime(760, now + 0.06);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.start(now); osc.stop(now + 0.17);
        }
      } catch (e) {}
    }
  };

  // ====== SIMULATOR STATE ======
  const simState = {
    mounted: false,
    subTab: 'live', // 'live' | 'mc' | 'hw'
    sport: 'NBA',
    selectedGameKey: '',
    gamesList: [],
    activeGame: null,
    hwNotesText: '',
    autoSourceTag: 'Đang chờ dữ liệu Check Kèo...',
    loadingRoster: false,
    tuners: {
      pace: 1.0,
      awayDef: 1.0,
      homeDef: 1.0,
      blitzStar: 0, // 0..1
      blowoutQ4: true,
      tightRef: false,
      weatherPassMult: 1.0,
      weatherRushMult: 1.0,
      weatherLabel: ''
    },
    rosters: { away: [], home: [] },
    props: [],
    mcResults: null,
    live: {
      running: false,
      finished: false,
      speed: 2, // 1, 2, 5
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
      ball: { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, sx: 0.5, sy: 0.5, t: 1, arc: 0, kind: 'pass' },
      popups: [],
      assistLine: null,
      lastTickMs: 0,
      playAccumMs: 0,
      rafId: 0
    }
  };

  // ====== CSS INJECTION (MATCHING CHECK KÈO v8.8 RUBY-GOLD 24K THEME) ======
  function injectStyles() {
    if (document.getElementById('ckSimStylesV88')) return;
    const style = document.createElement('style');
    style.id = 'ckSimStylesV88';
    style.textContent = `
      .sim-shell-v88 { display:flex; flex-direction:column; gap:10px; }
      .sim-head-row { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:8px; }
      .sim-game-select {
        flex:1; min-width:190px; background:#fffdf5; color:#3b0a08;
        border:1.5px solid rgba(254,240,138,0.85); border-radius:11px;
        padding:8px 10px; font-size:12.5px; font-weight:800; font-family:inherit;
      }
      .sim-subtabs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:10px; }
      .sim-subtab {
        padding:8px 6px; border-radius:11px; font-size:11.8px; font-weight:800;
        background:rgba(82,10,14,0.65); color:#fef3c7; border:1px solid rgba(253,224,71,0.38);
      }
      .sim-subtab.active {
        background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3;
        box-shadow:0 4px 14px rgba(251,191,36,0.42);
      }
      .sim-sync-banner {
        display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;
        padding:7px 10px; border-radius:10px; margin-bottom:9px;
        background:rgba(74,10,14,0.68); border:1px solid rgba(253,224,71,0.42);
        font-size:11.2px; color:#fef3c7;
      }
      .sim-scoreboard {
        display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:8px;
        padding:10px 12px; border-radius:14px; margin-bottom:8px;
        background:linear-gradient(180deg, rgba(64,8,12,0.88), rgba(96,14,18,0.82));
        border:1.3px solid rgba(254,240,138,0.58);
      }
      .sim-sb-team { display:flex; align-items:center; gap:8px; }
      .sim-sb-team.home { justify-content:flex-end; text-align:right; }
      .sim-sb-badge {
        width:34px; height:34px; border-radius:10px; display:flex; align-items:center; justify-content:center;
        font-size:11px; font-weight:900; color:#fff; border:1.5px solid rgba(255,255,255,0.45);
        text-shadow:0 1px 3px rgba(0,0,0,0.65); flex:0 0 auto;
      }
      .sim-sb-score { font-size:24px; font-weight:900; color:#fef08a; line-height:1; }
      .sim-sb-abbr { font-size:11.5px; font-weight:800; color:#fff; }
      .sim-sb-rec { font-size:10px; color:#fde68a; }
      .sim-sb-center { text-align:center; padding:0 6px; }
      .sim-sb-clock { font-size:14px; font-weight:900; color:#ffffff; letter-spacing:0.4px; }
      .sim-sb-sub { font-size:10px; color:#fde68a; font-weight:700; margin-top:2px; }
      .sim-run-pill {
        display:inline-block; margin-top:3px; padding:1.5px 7px; border-radius:999px;
        background:rgba(250,204,21,0.28); border:1px solid #fde047; color:#fef08a;
        font-size:9.8px; font-weight:900;
      }
      .sim-canvas-wrap {
        position:relative; width:100%; aspect-ratio:16/9.6; border-radius:14px; overflow:hidden;
        border:1.5px solid rgba(254,240,138,0.65); background:#1c120d;
        box-shadow:inset 0 0 24px rgba(0,0,0,0.6), 0 8px 20px rgba(40,4,6,0.45);
      }
      .sim-canvas-wrap canvas { width:100%; height:100%; display:block; }
      .sim-controls {
        display:flex; flex-wrap:wrap; gap:6px; align-items:center; justify-content:space-between;
        margin-top:8px; margin-bottom:10px;
      }
      .sim-ctrl-grp { display:flex; gap:5px; flex-wrap:wrap; align-items:center; }
      .sim-btn {
        padding:7px 10px; border-radius:10px; font-size:11.8px; font-weight:800;
        background:rgba(82,10,14,0.72); color:#fffbeb; border:1px solid rgba(253,224,71,0.42);
      }
      .sim-btn.gold { background:var(--gold-btn); color:var(--crimson-ink); border-color:#fef9c3; }
      .sim-btn.active { background:var(--gold-grad); color:var(--crimson-ink); border-color:#fef9c3; }
      .sim-grid-2 { display:grid; grid-template-columns:1fr; gap:10px; }
      @media (min-width: 560px) { .sim-grid-2 { grid-template-columns:1.15fr 0.85fr; } }
      .sim-panel-title {
        font-size:11px; font-weight:900; color:#fef08a; text-transform:uppercase;
        letter-spacing:0.45px; margin:0 0 7px; display:flex; justify-content:space-between; align-items:center;
      }
      .sim-pbp-list {
        max-height:175px; overflow-y:auto; display:flex; flex-direction:column; gap:4px;
        padding:6px; border-radius:11px; background:rgba(56,6,10,0.72); border:1px solid rgba(253,224,71,0.28);
      }
      .sim-pbp-row {
        font-size:11.4px; line-height:1.35; padding:4px 6px; border-radius:7px;
        background:rgba(92,14,18,0.52); color:#fffbeb; border-left:2.5px solid #fde047;
      }
      .sim-pbp-row.hot { border-left-color:#4ade80; background:rgba(22,101,52,0.34); }
      .sim-pbp-row.warn { border-left-color:#f87171; background:rgba(153,27,27,0.42); }
      .sim-prop-list { display:flex; flex-direction:column; gap:6px; }
      .sim-prop-card {
        padding:8px 10px; border-radius:11px; background:rgba(68,10,14,0.78);
        border:1px solid rgba(253,224,71,0.35); font-size:11.6px;
      }
      .sim-prop-top { display:flex; justify-content:space-between; align-items:center; gap:6px; font-weight:800; color:#fff; }
      .sim-bar-bg { height:6px; border-radius:999px; background:rgba(255,255,255,0.12); overflow:hidden; margin-top:5px; }
      .sim-bar-fill { height:100%; border-radius:999px; transition:width 0.2s ease; }
      .sim-box-wrap { overflow-x:auto; border-radius:11px; border:1px solid rgba(253,224,71,0.34); background:rgba(56,6,10,0.78); }
      .sim-table { width:100%; border-collapse:collapse; font-size:11.3px; min-width:390px; }
      .sim-table th { background:#6b0f12; color:#fef08a; padding:6px 7px; text-align:left; font-size:10.2px; text-transform:uppercase; }
      .sim-table td { padding:5.5px 7px; border-bottom:1px solid rgba(253,224,71,0.16); color:#fffbeb; white-space:nowrap; }
      .sim-table tr.is-out td { opacity:0.48; text-decoration:line-through; }
      .sim-kpi-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:7px; margin-bottom:10px; }
      .sim-kpi {
        padding:9px 7px; border-radius:13px; text-align:center;
        background:rgba(74,10,14,0.78); border:1.2px solid rgba(253,224,71,0.48);
      }
      .sim-kpi strong { display:block; font-size:16px; color:#fef08a; line-height:1.15; }
      .sim-kpi span { display:block; font-size:10px; color:#fef3c7; font-weight:700; margin-top:2px; }
      .sim-hist { display:flex; align-items:flex-end; gap:2px; height:24px; margin-top:4px; }
      .sim-hist-bar { flex:1; border-radius:2px 2px 0 0; min-height:2px; }
      .sim-roster-grid { display:grid; grid-template-columns:1fr; gap:8px; }
      @media (min-width: 540px) { .sim-roster-grid { grid-template-columns:1fr 1fr; } }
      .sim-roster-row {
        display:flex; align-items:center; justify-content:space-between; gap:6px;
        padding:6px 8px; border-radius:9px; background:rgba(68,10,14,0.72);
        border:1px solid rgba(253,224,71,0.26); font-size:11.5px; margin-bottom:5px;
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
        display:grid; grid-template-columns:1.2fr 0.7fr 0.7fr 0.8fr auto; gap:5px; margin-top:8px;
      }
      @media (max-width: 500px) {
        .sim-add-prop-row { grid-template-columns:1fr 1fr; }
      }
      .sim-input {
        background:#fffdf5; color:#3b0a08; border:1px solid rgba(253,224,71,0.7);
        border-radius:8px; padding:6px 8px; font-size:11.8px; font-family:inherit; width:100%;
      }
      .sim-btn-open-inline {
        width:100%; margin-bottom:9px; padding:10px 12px; border-radius:12px;
        background:linear-gradient(135deg, #b45309, #f59e0b, #fef08a);
        color:#450a0a; border:1.4px solid #fef9c3; font-size:12.8px; font-weight:900;
        box-shadow:0 5px 16px rgba(251,191,36,0.35);
      }
      .sim-slate-mini-btn {
        margin-top:6px; padding:5.5px 10px; border-radius:9px; font-size:11.2px; font-weight:900;
        background:var(--gold-grad); color:var(--crimson-ink); border:1px solid #fef9c3;
      }
    `;
    document.head.appendChild(style);
  }

  // ====== ROSTER BUILDER FROM LIVE CHECK KÈO DATA (ZERO COPY-PASTE) ======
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
        { pos: 'PG', min: 34, pts: 21.5, reb: 4.5, ast: 7.2, tpm: 2.3, fga: 16.5, pf: 2.1, starter: true },
        { pos: 'SG', min: 32, pts: 18.2, reb: 4.2, ast: 3.8, tpm: 2.6, fga: 14.2, pf: 2.2, starter: true },
        { pos: 'SF', min: 31, pts: 16.4, reb: 5.8, ast: 3.1, tpm: 1.9, fga: 12.8, pf: 2.3, starter: true },
        { pos: 'PF', min: 30, pts: 15.2, reb: 7.4, ast: 2.6, tpm: 1.4, fga: 11.6, pf: 2.6, starter: true },
        { pos: 'C',  min: 29, pts: 13.8, reb: 10.2, ast: 2.2, tpm: 0.4, fga: 9.8,  pf: 3.0, starter: true },
        { pos: 'G',  min: 24, pts: 11.6, reb: 3.0, ast: 3.4, tpm: 1.7, fga: 9.5,  pf: 1.8, starter: false },
        { pos: 'F',  min: 22, pts: 9.4,  reb: 4.8, ast: 1.6, tpm: 1.2, fga: 7.6,  pf: 2.0, starter: false },
        { pos: 'C',  min: 18, pts: 7.2,  reb: 6.0, ast: 1.1, tpm: 0.2, fga: 5.5,  pf: 2.4, starter: false }
      ];
      let slotIdx = 0;
      while (list.filter(x => x.status !== 'OUT').length < 8 && slotIdx < templates.length) {
        const t = templates[slotIdx++];
        pushP({
          name: `${teamAbbr} ${t.pos}${slotIdx > 5 ? ' Bench' : ' Starter'}`,
          pos: t.pos,
          starter: t.starter,
          baseMin: t.min, min: t.min,
          basePts: t.pts, pts: t.pts,
          baseReb: t.reb, reb: t.reb,
          baseAst: t.ast, ast: t.ast,
          baseTpm: t.tpm, tpm: t.tpm,
          baseFga: t.fga, fga: t.fga,
          pfRate: t.pf,
          status: 'ACTIVE',
          isSynthetic: true
        });
      }
      // Scale team points slightly toward targetTeamPts (Check Kèo Zero-Bias Model)
      const activeList = list.filter(x => x.status !== 'OUT');
      const curSum = activeList.reduce((s, p) => s + (p.basePts || 0), 0);
      if (targetTeamPts > 85 && curSum > 40) {
        const ratio = clamp(targetTeamPts / curSum, 0.86, 1.16);
        activeList.forEach(p => {
          if (p.isSynthetic) {
            p.basePts = +(p.basePts * ratio).toFixed(1);
            p.pts = p.basePts;
          }
        });
      }
    } else if (sport === 'NHL') {
      const templates = [
        { pos: 'C',  min: 20.5, sog: 3.3, g: 0.44, a: 0.62, pp1: true,  line: 'L1', starter: true },
        { pos: 'LW', min: 19.6, sog: 3.0, g: 0.38, a: 0.48, pp1: true,  line: 'L1', starter: true },
        { pos: 'RW', min: 19.2, sog: 2.8, g: 0.34, a: 0.44, pp1: true,  line: 'L1', starter: true },
        { pos: 'C',  min: 18.0, sog: 2.5, g: 0.28, a: 0.38, pp1: false, line: 'L2', starter: true },
        { pos: 'W',  min: 17.4, sog: 2.3, g: 0.24, a: 0.32, pp1: true,  line: 'L2', starter: true },
        { pos: 'D',  min: 23.2, sog: 2.4, g: 0.14, a: 0.46, pp1: true,  line: 'D1', starter: true },
        { pos: 'D',  min: 20.8, sog: 1.7, g: 0.08, a: 0.26, pp1: false, line: 'D1', starter: false },
        { pos: 'F',  min: 14.0, sog: 1.4, g: 0.12, a: 0.18, pp1: false, line: 'L3', starter: false }
      ];
      let slotIdx = 0;
      while (list.filter(x => x.status !== 'OUT').length < 8 && slotIdx < templates.length) {
        const t = templates[slotIdx++];
        pushP({
          name: `${teamAbbr} ${t.line} ${t.pos}`,
          pos: t.pos, line: t.line, pp1: t.pp1, starter: t.starter,
          baseMin: t.min, min: t.min,
          baseSog: t.sog, sog: t.sog,
          baseGoals: t.g, goals: t.g,
          baseAst: t.a, ast: t.a,
          basePts: +(t.g + t.a).toFixed(2), pts: +(t.g + t.a).toFixed(2),
          status: 'ACTIVE', isSynthetic: true
        });
      }
    } else {
      // NFL
      const templates = [
        { pos: 'QB', passYds: 238, passTd: 1.6, passAtt: 33, passComp: 21.5, rushAtt: 4.0, rushYds: 18, rec: 0, recYds: 0, td: 0.15, tackles: 0, starter: true },
        { pos: 'RB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 16.5, rushYds: 74, rec: 3.1, recYds: 24, td: 0.65, tackles: 0, starter: true },
        { pos: 'WR', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0.4, rushYds: 3, rec: 5.8, recYds: 78, td: 0.55, tackles: 0, starter: true },
        { pos: 'WR', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0.2, rushYds: 1, rec: 4.1, recYds: 52, td: 0.35, tackles: 0, starter: true },
        { pos: 'TE', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0, rushYds: 0, rec: 4.2, recYds: 46, td: 0.38, tackles: 0, starter: true },
        { pos: 'RB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 6.2, rushYds: 28, rec: 1.5, recYds: 12, td: 0.22, tackles: 0, starter: false },
        { pos: 'LB', passYds: 0, passTd: 0, passAtt: 0, passComp: 0, rushAtt: 0, rushYds: 0, rec: 0, recYds: 0, td: 0, tackles: 8.2, starter: true }
      ];
      let slotIdx = 0;
      while (list.filter(x => x.status !== 'OUT').length < 7 && slotIdx < templates.length) {
        const t = templates[slotIdx++];
        pushP({
          name: `${teamAbbr} ${t.pos}${slotIdx}`,
          pos: t.pos, starter: t.starter,
          basePassYds: t.passYds, passYds: t.passYds,
          basePassTd: t.passTd, passTd: t.passTd,
          basePassAtt: t.passAtt, passAtt: t.passAtt,
          basePassComp: t.passComp, passComp: t.passComp,
          baseRushAtt: t.rushAtt, rushAtt: t.rushAtt,
          baseRushYds: t.rushYds, rushYds: t.rushYds,
          baseRec: t.rec, rec: t.rec,
          baseRecYds: t.recYds, recYds: t.recYds,
          baseTd: t.td, td: t.td,
          baseTackles: t.tackles, tackles: t.tackles,
          status: 'ACTIVE', isSynthetic: true
        });
      }
    }

    return list;
  }

  function rebalanceTeamUsage(teamArr, sport) {
    if (!teamArr || !teamArr.length) return;
    const outs = teamArr.filter(p => p.status === 'OUT');
    const actives = teamArr.filter(p => p.status !== 'OUT');
    if (!actives.length) return;

    if (sport === 'NBA') {
      const vacMin = outs.reduce((s, p) => s + (p.baseMin || 0), 0);
      const vacPts = outs.reduce((s, p) => s + (p.basePts || 0), 0);
      const vacReb = outs.reduce((s, p) => s + (p.baseReb || 0), 0);
      const vacAst = outs.reduce((s, p) => s + (p.baseAst || 0), 0);
      const totW = actives.reduce((s, p) => s + (p.baseMin || 18), 0) || 1;
      actives.forEach(p => {
        const gtdMult = p.status === 'GTD' ? 0.88 : 1.0;
        const w = (p.baseMin || 18) / totW;
        const isBig = /^(C|PF)$/i.test(p.pos || '') || (p.baseReb || 0) >= 8.0;
        const isGuard = /^(PG|SG|G)$/i.test(p.pos || '') || (p.baseAst || 0) >= 4.5;
        p.min = clamp(+((p.baseMin + vacMin * w * 0.52) * gtdMult).toFixed(1), 10, 39.5);
        p.pts = +((p.basePts + vacPts * w * 0.58) * gtdMult).toFixed(1);
        p.reb = +((p.baseReb + vacReb * (isBig ? w * 1.15 : w * 0.35)) * gtdMult).toFixed(1);
        p.ast = +((p.baseAst + vacAst * (isGuard ? w * 1.10 : w * 0.30)) * gtdMult).toFixed(1);
        p.tpm = +((p.baseTpm * (p.pts / Math.max(1, p.basePts))) * gtdMult).toFixed(2);
        p.fga = +((p.baseFga * (p.pts / Math.max(1, p.basePts))) * gtdMult).toFixed(1);
      });
    } else if (sport === 'NHL') {
      const vacSog = outs.reduce((s, p) => s + (p.baseSog || 0), 0);
      const vacPts = outs.reduce((s, p) => s + (p.basePts || 0), 0);
      const totW = actives.reduce((s, p) => s + (p.baseMin || 15), 0) || 1;
      actives.forEach(p => {
        const gtdMult = p.status === 'GTD' ? 0.9 : 1.0;
        const w = (p.baseMin || 15) / totW;
        p.min = clamp(+((p.baseMin + (outs.length ? 1.2 * w * 5 : 0)) * gtdMult).toFixed(1), 9, 25.5);
        p.sog = +((p.baseSog + vacSog * w * 0.45) * gtdMult).toFixed(2);
        p.goals = +((p.baseGoals + vacPts * w * 0.16) * gtdMult).toFixed(2);
        p.ast = +((p.baseAst + vacPts * w * 0.24) * gtdMult).toFixed(2);
        p.pts = +(p.goals + p.ast).toFixed(2);
      });
    } else {
      const vacRush = outs.filter(o => o.pos === 'RB').reduce((s, p) => s + (p.baseRushYds || 0), 0);
      const vacRec = outs.filter(o => o.pos === 'WR' || o.pos === 'TE').reduce((s, p) => s + (p.baseRecYds || 0), 0);
      const activeRbs = actives.filter(p => p.pos === 'RB');
      const activeCatchers = actives.filter(p => p.pos === 'WR' || p.pos === 'TE');
      actives.forEach(p => {
        const gtdMult = p.status === 'GTD' ? 0.88 : 1.0;
        p.passYds = +((p.basePassYds || 0) * gtdMult).toFixed(1);
        p.passTd = +((p.basePassTd || 0) * gtdMult).toFixed(2);
        p.passAtt = +((p.basePassAtt || 0) * gtdMult).toFixed(1);
        p.passComp = +((p.basePassComp || 0) * gtdMult).toFixed(1);
        const rbBoost = (p.pos === 'RB' && activeRbs.length) ? (vacRush * 0.55 / activeRbs.length) : 0;
        const recBoost = ((p.pos === 'WR' || p.pos === 'TE') && activeCatchers.length) ? (vacRec * 0.52 / activeCatchers.length) : 0;
        p.rushYds = +(((p.baseRushYds || 0) + rbBoost) * gtdMult).toFixed(1);
        p.rushAtt = +(((p.baseRushAtt || 0) + rbBoost / 4.4) * gtdMult).toFixed(1);
        p.recYds = +(((p.baseRecYds || 0) + recBoost) * gtdMult).toFixed(1);
        p.rec = +(((p.baseRec || 0) + recBoost / 11.5) * gtdMult).toFixed(1);
        p.td = +(((p.baseTd || 0) + (rbBoost + recBoost) / 140) * gtdMult).toFixed(2);
        p.tackles = +((p.baseTackles || 0) * gtdMult).toFixed(1);
      });
    }
  }

  function profileToSimPlayer(sport, rawName, pos, prof, extra = {}) {
    const a = (prof && prof.avgs) || {};
    if (sport === 'NBA') {
      const mpg = a.mpg || extra.min || (extra.starter ? 30.5 : 21.0);
      const ppg = a.ppg || extra.pts || (extra.starter ? 14.5 : 9.2);
      const rpg = a.rpg || extra.reb || (/^(C|PF)$/i.test(pos) ? 7.8 : 4.1);
      const apg = a.apg || extra.ast || (/^(PG|G)$/i.test(pos) ? 5.6 : 2.5);
      const tpm = (prof && prof.logs && prof.logs.length)
        ? +(prof.logs.slice(0, 10).reduce((s, g) => s + (g.tpm || 0), 0) / Math.min(10, prof.logs.length)).toFixed(2)
        : (extra.tpm || 1.4);
      const fga = a.fga || +(ppg * 0.78).toFixed(1);
      return {
        name: (prof && prof.name) || rawName,
        pos: String((prof && prof.pos) || pos || 'F').toUpperCase(),
        starter: !!extra.starter,
        baseMin: +mpg.toFixed(1), min: +mpg.toFixed(1),
        basePts: +ppg.toFixed(1), pts: +ppg.toFixed(1),
        baseReb: +rpg.toFixed(1), reb: +rpg.toFixed(1),
        baseAst: +apg.toFixed(1), ast: +apg.toFixed(1),
        baseTpm: +tpm, tpm: +tpm,
        baseFga: +fga.toFixed(1), fga: +fga.toFixed(1),
        pfRate: +(a.pf || 2.3).toFixed(1),
        status: extra.status || 'ACTIVE',
        isSynthetic: false
      };
    }
    if (sport === 'NHL') {
      const toi = a.mpg || extra.min || 17.5;
      const sog = a.sog || extra.sog || 2.3;
      const gAvg = (prof && prof.logs && prof.logs.length)
        ? +(prof.logs.slice(0, 10).reduce((s, x) => s + (x.goals || 0), 0) / Math.min(10, prof.logs.length)).toFixed(2)
        : 0.28;
      const aAvg = a.apg || 0.36;
      const ptsAvg = a.ppg || +(gAvg + aAvg).toFixed(2);
      return {
        name: (prof && prof.name) || rawName,
        pos: String((prof && prof.pos) || pos || 'F').toUpperCase(),
        line: extra.line || 'L2',
        pp1: !!extra.pp1,
        starter: !!(extra.starter || extra.line === 'L1' || extra.line === 'L2'),
        baseMin: +toi.toFixed(1), min: +toi.toFixed(1),
        baseSog: +sog.toFixed(2), sog: +sog.toFixed(2),
        baseGoals: +gAvg, goals: +gAvg,
        baseAst: +aAvg.toFixed(2), ast: +aAvg.toFixed(2),
        basePts: +ptsAvg.toFixed(2), pts: +ptsAvg.toFixed(2),
        status: extra.status || 'ACTIVE',
        isSynthetic: false
      };
    }
    // NFL
    const lgs = (prof && prof.logs) || [];
    const nL = Math.max(1, Math.min(8, lgs.length));
    const avgL = (fn, fb) => lgs.length ? +(lgs.slice(0, nL).reduce((s, g) => s + (fn(g) || 0), 0) / nL).toFixed(1) : fb;
    const pUp = String((prof && prof.pos) || pos || 'WR').toUpperCase();
    return {
      name: (prof && prof.name) || rawName,
      pos: pUp,
      starter: extra.starter !== false,
      basePassYds: +(a.passYds || (pUp === 'QB' ? 225 : 0)).toFixed(1),
      passYds: +(a.passYds || (pUp === 'QB' ? 225 : 0)).toFixed(1),
      basePassTd: avgL(g => g.passTd, pUp === 'QB' ? 1.5 : 0),
      passTd: avgL(g => g.passTd, pUp === 'QB' ? 1.5 : 0),
      basePassAtt: avgL(g => g.passAtt, pUp === 'QB' ? 32 : 0),
      passAtt: avgL(g => g.passAtt, pUp === 'QB' ? 32 : 0),
      basePassComp: avgL(g => g.passComp, pUp === 'QB' ? 21 : 0),
      passComp: avgL(g => g.passComp, pUp === 'QB' ? 21 : 0),
      baseRushAtt: avgL(g => g.rushAtt, pUp === 'RB' ? 14 : (pUp === 'QB' ? 4 : 0)),
      rushAtt: avgL(g => g.rushAtt, pUp === 'RB' ? 14 : (pUp === 'QB' ? 4 : 0)),
      baseRushYds: +(a.rushYds || (pUp === 'RB' ? 62 : (pUp === 'QB' ? 18 : 0))).toFixed(1),
      rushYds: +(a.rushYds || (pUp === 'RB' ? 62 : (pUp === 'QB' ? 18 : 0))).toFixed(1),
      baseRec: avgL(g => g.rec, (pUp === 'WR' || pUp === 'TE') ? 4.4 : (pUp === 'RB' ? 2.4 : 0)),
      rec: avgL(g => g.rec, (pUp === 'WR' || pUp === 'TE') ? 4.4 : (pUp === 'RB' ? 2.4 : 0)),
      baseRecYds: +(a.recYds || ((pUp === 'WR' || pUp === 'TE') ? 54 : (pUp === 'RB' ? 19 : 0))).toFixed(1),
      recYds: +(a.recYds || ((pUp === 'WR' || pUp === 'TE') ? 54 : (pUp === 'RB' ? 19 : 0))).toFixed(1),
      baseTd: avgL(g => g.anytimeTd, ['RB', 'WR', 'TE'].includes(pUp) ? 0.42 : 0.08),
      td: avgL(g => g.anytimeTd, ['RB', 'WR', 'TE'].includes(pUp) ? 0.42 : 0.08),
      baseTackles: +(a.tackles || (['LB', 'DB', 'S', 'CB'].includes(pUp) ? 7.5 : 0)).toFixed(1),
      tackles: +(a.tackles || (['LB', 'DB', 'S', 'CB'].includes(pUp) ? 7.5 : 0)).toFixed(1),
      status: extra.status || 'ACTIVE',
      isSynthetic: false
    };
  }

  async function fetchBackendSimRoster(sport, teamAbbr) {
    try {
      const res = await fetch(`/api/sim-roster?sport=${encodeURIComponent(sport)}&team=${encodeURIComponent(teamAbbr)}&_cb=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const j = await res.json();
      if (j && j.ok && Array.isArray(j.players) && j.players.length) return j.players;
    } catch (e) {}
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
      homework: { awayOut: [{ name: 'Tobias Harris' }], awayQ: [], homeOut: [{ name: 'Ty Jerome' }, { name: 'Cameron Boozer' }], homeQ: [], scriptRead: 'Hai hàng thủ top đầu giải; MEM vắng Jerome & Boozer dồn bóng vào Cam Spencer & Zach Edey.' },
      _v37Proj: { adjAway: 112.4, adjHome: 104.6, modelTotal: 217.0, modelSpreadHome: 7.8, blowoutLevel: 'MODERATE', predScoreStr: 'SAS 112 - 105 MEM' }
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
          origLight: l.status || 'yellow',
          mathProj: l.mathProjNum,
          raw: l.raw || ''
        });
      } else if (l.dir === 'GAME_TOTAL' && l.lineVal !== null) {
        out.push({
          id: l.id || ('gt_' + Math.random().toString(36).slice(2, 8)),
          player: `${gameObj.awayAbbr} vs ${gameObj.homeAbbr}`,
          side: 'game',
          metric: 'GAME_TOTAL',
          dir: l.totalDir || 'OVER',
          line: Number(l.lineVal),
          origLight: l.status || 'yellow',
          raw: l.raw || ''
        });
      } else if (l.dir === 'TEAM_TOTAL' && l.lineVal !== null) {
        out.push({
          id: l.id || ('tt_' + Math.random().toString(36).slice(2, 8)),
          player: l.teamAbbr || l.subject,
          side: l.teamAbbr === gameObj.awayAbbr ? 'away' : 'home',
          metric: 'TEAM_TOTAL',
          dir: l.totalDir || 'OVER',
          line: Number(l.lineVal),
          origLight: l.status || 'yellow',
          raw: l.raw || ''
        });
      }
    });
    return out;
  }

  function autoGenerateDefaultProps(sport, rosters) {
    const props = [];
    const a1 = rosters.away.find(p => p.status === 'ACTIVE');
    const a2 = rosters.away.filter(p => p.status === 'ACTIVE')[1];
    const h1 = rosters.home.find(p => p.status === 'ACTIVE');
    const h2 = rosters.home.filter(p => p.status === 'ACTIVE')[1];
    const half = (v) => Math.max(0.5, Math.floor(v) - 0.5);

    if (sport === 'NBA') {
      if (a1) props.push({ id: 'dp1', player: a1.name, side: 'away', metric: 'PRA', dir: 'OVER', line: half((a1.pts + a1.reb + a1.ast) * 0.92), origLight: 'green' });
      if (a2) props.push({ id: 'dp2', player: a2.name, side: 'away', metric: 'PTS', dir: 'OVER', line: half(a2.pts * 0.92), origLight: 'yellow' });
      if (h1) props.push({ id: 'dp3', player: h1.name, side: 'home', metric: 'PRA', dir: 'OVER', line: half((h1.pts + h1.reb + h1.ast) * 0.92), origLight: 'green' });
      if (h2) props.push({ id: 'dp4', player: h2.name, side: 'home', metric: 'REB', dir: 'OVER', line: half(h2.reb * 0.9), origLight: 'yellow' });
    } else if (sport === 'NHL') {
      [a1, a2, h1, h2].filter(Boolean).forEach((p, idx) => {
        props.push({ id: 'dpn' + idx, player: p.name, side: idx < 2 ? 'away' : 'home', metric: 'SOG', dir: 'OVER', line: 1.5, origLight: 'green' });
      });
    } else {
      const aQb = rosters.away.find(p => p.pos === 'QB' && p.status === 'ACTIVE') || a1;
      const hQb = rosters.home.find(p => p.pos === 'QB' && p.status === 'ACTIVE') || h1;
      const aWr = rosters.away.find(p => (p.pos === 'WR' || p.pos === 'TE') && p.status === 'ACTIVE');
      const hRb = rosters.home.find(p => p.pos === 'RB' && p.status === 'ACTIVE');
      if (aQb) props.push({ id: 'dpf1', player: aQb.name, side: 'away', metric: 'PASS_YDS', dir: 'OVER', line: Math.floor((aQb.passYds || 220) * 0.88 / 5) * 5 - 0.5, origLight: 'green' });
      if (aWr) props.push({ id: 'dpf2', player: aWr.name, side: 'away', metric: 'REC_YDS', dir: 'OVER', line: Math.floor((aWr.recYds || 55) * 0.88 / 5) * 5 - 0.5, origLight: 'yellow' });
      if (hQb) props.push({ id: 'dpf3', player: hQb.name, side: 'home', metric: 'PASS_YDS', dir: 'OVER', line: Math.floor((hQb.passYds || 220) * 0.88 / 5) * 5 - 0.5, origLight: 'green' });
      if (hRb) props.push({ id: 'dpf4', player: hRb.name, side: 'home', metric: 'RUSH_YDS', dir: 'OVER', line: Math.floor((hRb.rushYds || 65) * 0.88 / 5) * 5 - 0.5, origLight: 'yellow' });
    }
    return props;
  }

  async function hydrateGameData(gameObj, legs = [], gamesHomework = []) {
    const b = bridge();
    const sport = gameObj.league || simState.sport;
    simState.loadingRoster = true;
    renderHeaderOnly();

    let p37 = gameObj._v37Proj || null;
    if (b && b.ensureGameV37Ready && !gameObj._isDemo) {
      try { p37 = await b.ensureGameV37Ready(gameObj); } catch (e) {}
    }

    const hw = gameObj.homework || {};
    const hub = (b && b.getHubDB) ? b.getHubDB() : {};
    const gk = `${sport}:${gameObj.awayAbbr}@${gameObj.homeAbbr}`;
    const aiHw = (gamesHomework || []).find(gh => gh && (gh.gameKey === gk || normStr(gh.matchup).includes(normStr(gameObj.awayAbbr))));

    // Auto-calibrate tuners from Check Kèo Homework & Zero-Bias Model
    const lgAvg = sport === 'NBA' ? 227.6 : (sport === 'NHL' ? 6.16 : 44.8);
    const modTot = (p37 && p37.modelTotal) || gameObj.totalNum || lgAvg;
    simState.tuners.pace = clamp(+(modTot / lgAvg).toFixed(2), 0.86, 1.15);
    const std = (hub.espnStandings && hub.espnStandings[sport] && hub.espnStandings[sport].data) || {};
    const aOppg = std[gameObj.awayAbbr]?.oppg || (lgAvg / 2);
    const hOppg = std[gameObj.homeAbbr]?.oppg || (lgAvg / 2);
    simState.tuners.awayDef = clamp(+((lgAvg / 2) / Math.max(1, aOppg)).toFixed(2), 0.88, 1.14);
    simState.tuners.homeDef = clamp(+((lgAvg / 2) / Math.max(1, hOppg)).toFixed(2), 0.88, 1.14);
    simState.tuners.blowoutQ4 = !!(p37 && p37.blowoutLevel === 'HIGH') || (gameObj.spreadAbs >= 8.5);
    simState.tuners.blitzStar = (aiHw && /blitz|double[\s-]*team|kèm rát/i.test(`${aiHw.boxSchemeMatchup || ''} ${aiHw.boxCoachAndRotation || ''}`)) ? 0.5 : 0;
    simState.tuners.tightRef = false;
    simState.tuners.weatherPassMult = (p37 && p37.weather && p37.weather.passMult) ? p37.weather.passMult : 1.0;
    simState.tuners.weatherRushMult = (p37 && p37.weather && p37.weather.rushMult) ? p37.weather.rushMult : 1.0;
    simState.tuners.weatherLabel = (p37 && p37.weather && p37.weather.compactTag) ? p37.weather.compactTag : '';

    // Build Homework summary strip
    const hwLines = [];
    if (aiHw) {
      if (aiHw.boxEnvAndInjuries) hwLines.push(`🏥 ${aiHw.boxEnvAndInjuries}`);
      if (aiHw.boxGameScript) hwLines.push(`🎬 ${aiHw.boxGameScript}`);
    } else {
      if (hw.scriptRead) hwLines.push(`📖 ${hw.scriptRead}`);
      if (p37 && p37.predScoreStr) hwLines.push(`🎯 Model Check Kèo: ${p37.predScoreStr} (Total ${p37.modelTotal} · Blowout ${p37.blowoutLevel})`);
    }
    simState.hwNotesText = hwLines.join(' | ');

    // Build team rosters (from slip legs + starters/lines + backend /api/sim-roster + cached ESPN logs)
    const buildSide = async (teamAbbr, outsArr, qArr, targetPts) => {
      const outSet = new Set((outsArr || []).map(x => normStr(x.name)));
      const gtdSet = new Set((qArr || []).map(x => normStr(x.name)));
      const collected = [];
      const seen = new Set();

      const addPlayer = (pObj) => {
        const k = normStr(pObj.name);
        if (!k || seen.has(k)) return;
        seen.add(k);
        collected.push(pObj);
      };

      const findCachedProf = (pName) => {
        const logsMap = hub.espnAthleteLogs || {};
        const targetN = normStr(pName);
        for (const entry of Object.values(logsMap)) {
          if (entry && entry.profile && normStr(entry.profile.name) === targetN) return entry.profile;
        }
        return null;
      };

      // 1. Players explicitly in user's audited slip legs (highest fidelity!)
      const sideLegs = (legs || []).filter(l => l && l.teamAbbr === teamAbbr && l.dir !== 'TEAM' && l.dir !== 'GAME_TOTAL' && l.dir !== 'TEAM_TOTAL');
      for (const l of sideLegs) {
        const pName = (l.playersBrief && l.playersBrief[0] ? l.playersBrief[0].split(' (')[0] : l.subject);
        let prof = findCachedProf(pName);
        if (!prof && b && b.getAthleteSeasonProfileV37 && p37 && p37.teamRosters) {
          try { prof = await b.getAthleteSeasonProfileV37(sport, pName, p37.teamRosters[teamAbbr]); } catch (e) {}
        }
        const posM = (l.playersBrief && l.playersBrief[0] || '').match(/·\s*([A-Z]{1,3})\)/);
        const pos = posM ? posM[1] : '';
        const simP = profileToSimPlayer(sport, pName, pos, prof, { starter: true });
        // Anchor simulated stat gently to Check Kèo's Role-First projection if available
        if (l.mathProjNum && !Number.isNaN(l.mathProjNum) && l.mathProjNum > 0) {
          if (sport === 'NBA') {
            if (l.metric === 'PTS') { simP.basePts = +l.mathProjNum.toFixed(1); simP.pts = simP.basePts; }
            else if (l.metric === 'REB') { simP.baseReb = +l.mathProjNum.toFixed(1); simP.reb = simP.baseReb; }
            else if (l.metric === 'AST') { simP.baseAst = +l.mathProjNum.toFixed(1); simP.ast = simP.baseAst; }
            else if (l.metric === '3PM') { simP.baseTpm = +l.mathProjNum.toFixed(2); simP.tpm = simP.baseTpm; }
          } else if (sport === 'NHL' && l.metric === 'SOG') {
            simP.baseSog = +l.mathProjNum.toFixed(2); simP.sog = simP.baseSog;
          } else if (sport === 'NFL') {
            if (l.metric === 'PASS_YDS') simP.basePassYds = simP.passYds = +l.mathProjNum.toFixed(1);
            if (l.metric === 'RUSH_YDS') simP.baseRushYds = simP.rushYds = +l.mathProjNum.toFixed(1);
            if (l.metric === 'REC_YDS') simP.baseRecYds = simP.recYds = +l.mathProjNum.toFixed(1);
            if (l.metric === 'REC') simP.baseRec = simP.rec = +l.mathProjNum.toFixed(1);
          }
        }
        addPlayer(simP);
      }

      // 2. Backend /api/sim-roster live team rotation (if backend online)
      if (hub.backendOnline && !gameObj._isDemo) {
        const apiRoster = await fetchBackendSimRoster(sport, teamAbbr);
        if (apiRoster) {
          apiRoster.forEach(rp => {
            addPlayer(profileToSimPlayer(sport, rp.name, rp.pos, { name: rp.name, pos: rp.pos, avgs: rp.avgs || {}, logs: [] }, {
              starter: !!rp.starter,
              line: rp.line,
              pp1: !!rp.pp1,
              tpm: rp.avgs?.tpm
            }));
          });
        }
      }

      // 3. Starters / Lines already synced in hubDB
      if (sport === 'NBA' && hub.nbaStarters) {
        Object.values(hub.nbaStarters).filter(s => s && s.team === teamAbbr).forEach(s => {
          const prof = findCachedProf(s.name);
          addPlayer(profileToSimPlayer('NBA', s.name, s.pos || 'F', prof, { starter: true }));
        });
      } else if (sport === 'NHL' && hub.nhlLines) {
        Object.values(hub.nhlLines).filter(s => s && s.team === teamAbbr && /^(L1|L2|D1)$/.test(s.line || '')).slice(0, 8).forEach(s => {
          const prof = findCachedProf(s.name);
          const isPP = !!(hub.nhlPP1 && hub.nhlPP1[normStr(s.name)]);
          addPlayer(profileToSimPlayer('NHL', s.name, s.pos || 'F', prof, { starter: true, line: s.line, pp1: isPP }));
        });
      } else if (sport === 'NFL' && p37 && p37.teamDepthCharts && p37.teamDepthCharts[teamAbbr]) {
        (p37.teamDepthCharts[teamAbbr].offStarters || []).slice(0, 6).forEach(s => {
          const prof = findCachedProf(s.name);
          addPlayer(profileToSimPlayer('NFL', s.name, s.posGroup || s.slotPos, prof, { starter: true }));
        });
      }

      // 4. Add key OUT / GTD players so user can toggle them on/off interactively!
      const outProfs = (p37 && p37.outProfilesByTeam && p37.outProfilesByTeam[teamAbbr]) || [];
      (outsArr || []).slice(0, 4).forEach(o => {
        const op = outProfs.find(x => normStr(x.name) === normStr(o.name));
        addPlayer(profileToSimPlayer(sport, o.name, o.pos || (op && op.pos) || 'F', op ? { name: op.name, pos: op.pos, avgs: op } : null, { status: 'OUT', starter: true }));
      });
      (qArr || []).slice(0, 3).forEach(q => {
        const prof = findCachedProf(q.name);
        addPlayer(profileToSimPlayer(sport, q.name, q.pos || 'F', prof, { status: 'GTD', starter: true }));
      });

      const full = buildFallbackRotation(sport, teamAbbr, targetPts, collected, outSet, gtdSet);
      rebalanceTeamUsage(full, sport);
      return full;
    };

    const [awayRoster, homeRoster] = await Promise.all([
      buildSide(gameObj.awayAbbr, hw.awayOut, hw.awayQ, (p37 && p37.adjAway) || 112),
      buildSide(gameObj.homeAbbr, hw.homeOut, hw.homeQ, (p37 && p37.adjHome) || 112)
    ]);

    simState.rosters = { away: awayRoster, home: homeRoster };

    // Auto-populate props from Check Kèo legs (or smart defaults if no slip scanned yet)
    const slipProps = extractPropsFromLegs(legs, gameObj);
    if (slipProps.length > 0) {
      // Resolve side='auto' by matching roster
      slipProps.forEach(pr => {
        if (pr.side === 'auto') {
          if (awayRoster.some(p => normStr(p.name) === normStr(pr.player))) pr.side = 'away';
          else if (homeRoster.some(p => normStr(p.name) === normStr(pr.player))) pr.side = 'home';
          else pr.side = 'away';
        }
      });
      simState.props = slipProps;
      simState.autoSourceTag = `✅ Auto-Homework: Nạp thẳng ${slipProps.length} kèo từ vé ${sport} (${gameObj.awayAbbr} @ ${gameObj.homeAbbr})`;
    } else {
      simState.props = autoGenerateDefaultProps(sport, simState.rosters);
      simState.autoSourceTag = `📡 Auto-Slate Live: ${gameObj.awayAbbr} @ ${gameObj.homeAbbr} (${(hw.awayOut || []).length + (hw.homeOut || []).length} ca OUT tự động áp dụng)`;
    }

    simState.loadingRoster = false;
    resetLiveGame();
    runMonteCarlo(1000, true);
    renderAll();
  }

  // ====== SINGLE-GAME SIMULATION MODEL (USED BY BOTH MONTE CARLO 1,000 SIMS & LIVE PLAY-BY-PLAY) ======
  function getPropStatValue(box, side, playerName, metric, awayScore, homeScore) {
    if (metric === 'GAME_TOTAL') return awayScore + homeScore;
    if (metric === 'TEAM_TOTAL') return side === 'away' ? awayScore : homeScore;
    const targetSide = side === 'away' || side === 'home' ? side : null;
    const findIn = (sd) => {
      const m = box[sd] || {};
      const key = Object.keys(m).find(k => normStr(k) === normStr(playerName));
      return key ? m[key] : null;
    };
    const st = (targetSide ? findIn(targetSide) : null) || findIn('away') || findIn('home');
    if (!st) return 0;
    if (metric === 'PTS') return st.pts || 0;
    if (metric === 'REB') return st.reb || 0;
    if (metric === 'AST') return st.ast || 0;
    if (metric === '3PM') return st.tpm || 0;
    if (metric === 'PRA') return (st.pts || 0) + (st.reb || 0) + (st.ast || 0);
    if (metric === 'PR') return (st.pts || 0) + (st.reb || 0);
    if (metric === 'PA') return (st.pts || 0) + (st.ast || 0);
    if (metric === 'RA') return (st.reb || 0) + (st.ast || 0);
    if (metric === 'DD') return [(st.pts || 0), (st.reb || 0), (st.ast || 0)].filter(v => v >= 10).length >= 2 ? 1 : 0;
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

    if (sp === 'NBA') {
      const envPace = t.pace;
      const sideMult = {
        away: envPace / Math.max(0.8, t.homeDef),
        home: envPace / Math.max(0.8, t.awayDef)
      };
      // Pre-roll game-level team variance & blowout check
      const rawA = simState.rosters.away.filter(p => p.status !== 'OUT').reduce((s, p) => s + (p.pts || 0), 0) * sideMult.away;
      const rawH = simState.rosters.home.filter(p => p.status !== 'OUT').reduce((s, p) => s + (p.pts || 0), 0) * sideMult.home;
      const gameSwing = randNorm(0, 9.8);
      const estMargin = (rawA - rawH) + gameSwing;
      isBlowout = Math.abs(estMargin) >= 17;
      const blowoutMult = (isBlowout && t.blowoutQ4) ? 0.86 : 1.0;

      ['away', 'home'].forEach(sd => {
        const teamPerf = clamp(randNorm(1.0 + (sd === 'away' ? gameSwing : -gameSwing) / 240, 0.065), 0.78, 1.24);
        const actives = simState.rosters[sd].filter(p => p.status !== 'OUT');
        const starIdx = actives.reduce((best, p, i) => (p.pts > (actives[best]?.pts || 0) ? i : best), 0);

        actives.forEach((p, idx) => {
          const isStar = idx === starIdx;
          const foulProb = (t.tightRef ? 1.35 : 1.0) * ((p.pfRate || 2.3) / 16);
          const foulTrouble = Math.random() < foulProb ? 0.84 : 1.0;
          const minMult = (p.starter ? blowoutMult : (isBlowout && t.blowoutQ4 ? 1.18 : 1.0)) * foulTrouble;
          const blitzPtsMult = (isStar && t.blitzStar > 0) ? (1 - 0.14 * t.blitzStar) : 1.0;
          const blitzAstMult = (isStar && t.blitzStar > 0) ? (1 + 0.16 * t.blitzStar) : 1.0;

          const min = clamp(randNorm((p.min || 24) * minMult, 2.8), 6, 43);
          const minRatio = min / Math.max(12, p.min || 24);
          const ptsMean = Math.max(0.5, (p.pts || 8) * minRatio * sideMult[sd] * teamPerf * blitzPtsMult);
          const rebMean = Math.max(0.4, (p.reb || 3) * minRatio * envPace * (2 - teamPerf * 0.45));
          const astMean = Math.max(0.3, (p.ast || 2) * minRatio * sideMult[sd] * teamPerf * blitzAstMult);
          const tpmMean = Math.max(0.1, (p.tpm || 1) * minRatio * sideMult[sd] * teamPerf * blitzPtsMult);

          const pts = Math.max(0, Math.round(randNorm(ptsMean, Math.max(2.2, Math.sqrt(ptsMean) * 1.15))));
          const reb = Math.max(0, randPoisson(rebMean));
          const ast = Math.max(0, randPoisson(astMean));
          const tpm = Math.min(Math.floor(pts / 3), randPoisson(tpmMean));
          box[sd][p.name] = { min: +min.toFixed(1), pts, reb, ast, tpm };
          if (sd === 'away') awayScore += pts; else homeScore += pts;
        });
      });
      if (awayScore === homeScore) {
        if (Math.random() < 0.5) awayScore += 3; else homeScore += 3;
      }
    } else if (sp === 'NHL') {
      const sideMult = {
        away: t.pace / Math.max(0.8, t.homeDef),
        home: t.pace / Math.max(0.8, t.awayDef)
      };
      ['away', 'home'].forEach(sd => {
        const teamPerf = clamp(randNorm(1.0, 0.16), 0.65, 1.45);
        simState.rosters[sd].filter(p => p.status !== 'OUT').forEach(p => {
          const sog = randPoisson(Math.max(0.3, (p.sog || 2.0) * sideMult[sd] * teamPerf));
          const gLam = Math.max(0.04, (p.goals || 0.25) * sideMult[sd] * teamPerf);
          const goals = Math.min(sog, randPoisson(gLam));
          const ast = randPoisson(Math.max(0.05, (p.ast || 0.32) * sideMult[sd] * teamPerf));
          const pts = goals + ast;
          box[sd][p.name] = { min: p.min || 17, sog, goals, ast, pts };
          if (sd === 'away') awayScore += goals; else homeScore += goals;
        });
      });
      // Add occasional 4th-line goal so team scores sit naturally near 2.8-3.3
      awayScore += randPoisson(0.55 * t.pace);
      homeScore += randPoisson(0.60 * t.pace);
      if (awayScore === homeScore) { if (Math.random() < 0.5) awayScore += 1; else homeScore += 1; }
      isBlowout = Math.abs(awayScore - homeScore) >= 4;
    } else {
      // NFL
      const wxPass = t.weatherPassMult || 1.0;
      const wxRush = t.weatherRushMult || 1.0;
      const sideMult = {
        away: t.pace / Math.max(0.82, t.homeDef),
        home: t.pace / Math.max(0.82, t.awayDef)
      };
      ['away', 'home'].forEach(sd => {
        const teamPerf = clamp(randNorm(1.0, 0.14), 0.68, 1.38);
        let teamTds = 0;
        simState.rosters[sd].filter(p => p.status !== 'OUT').forEach(p => {
          const passYds = p.pos === 'QB' ? Math.max(60, Math.round(randNorm((p.passYds || 225) * sideMult[sd] * wxPass * teamPerf, 46))) : 0;
          const passAtt = p.pos === 'QB' ? Math.max(14, Math.round(randNorm((p.passAtt || 32) * t.pace * wxPass, 5.5))) : 0;
          const passComp = p.pos === 'QB' ? clamp(Math.round(passAtt * clamp(randNorm(0.65, 0.06), 0.45, 0.82)), 6, passAtt) : 0;
          const passTd = p.pos === 'QB' ? randPoisson(Math.max(0.3, (p.passTd || 1.5) * sideMult[sd] * wxPass * teamPerf)) : 0;
          const rushAtt = (p.rushAtt || 0) > 0 ? Math.max(0, Math.round(randNorm((p.rushAtt || 0) * wxRush * teamPerf, Math.max(1.5, (p.rushAtt || 1) * 0.25)))) : 0;
          const rushYds = (p.rushYds || 0) > 0 ? Math.max(0, Math.round(randNorm((p.rushYds || 0) * sideMult[sd] * wxRush * teamPerf, Math.max(10, (p.rushYds || 10) * 0.38)))) : 0;
          const rec = (p.rec || 0) > 0 ? randPoisson(Math.max(0.2, (p.rec || 0) * sideMult[sd] * wxPass * teamPerf)) : 0;
          const ypr = (p.rec || 0) > 0 ? ((p.recYds || 20) / Math.max(1, p.rec)) : 11;
          const recYds = rec > 0 ? Math.max(0, Math.round(randNorm(rec * ypr * wxPass, Math.max(8, rec * 3.8)))) : 0;
          const td = randPoisson(Math.max(0.02, (p.td || 0) * sideMult[sd] * teamPerf));
          const tackles = (p.tackles || 0) > 0 ? randPoisson(Math.max(1, (p.tackles || 0) * t.pace)) : 0;
          box[sd][p.name] = { passYds, passAtt, passComp, passTd, rushAtt, rushYds, rec, recYds, td, tackles };
          teamTds += td;
        });
        const fgs = randPoisson(1.7);
        const pts = Math.max(3, Math.min(48, Math.round(Math.max(1, teamTds) * 7 + fgs * 3)));
        if (sd === 'away') awayScore = pts; else homeScore = pts;
      });
      isBlowout = Math.abs(awayScore - homeScore) >= 17;
    }

    return { awayScore, homeScore, isBlowout, box };
  }

  function runMonteCarlo(nSims = 1000, silent = false) {
    if (!simState.activeGame) return;
    let awayWins = 0, homeWins = 0, sumA = 0, sumH = 0, blowouts = 0;
    const propBuckets = simState.props.map(() => []);

    for (let i = 0; i < nSims; i++) {
      const res = simulateOneFullGameFast();
      sumA += res.awayScore;
      sumH += res.homeScore;
      if (res.awayScore > res.homeScore) awayWins++; else homeWins++;
      if (res.isBlowout) blowouts++;
      simState.props.forEach((pr, idx) => {
        propBuckets[idx].push(getPropStatValue(res.box, pr.side, pr.player, pr.metric, res.awayScore, res.homeScore));
      });
    }

    const b = bridge();
    const cProf = (b && b.getCushionProfile) ? b.getCushionProfile() : { mode: 'mainline', lane1Floor: 10, label: 'Mainline 10%' };

    const propSummary = simState.props.map((pr, idx) => {
      const vals = propBuckets[idx];
      const sorted = [...vals].sort((a, b) => a - b);
      const mean = vals.reduce((s, v) => s + v, 0) / nSims;
      const p20 = sorted[Math.floor(nSims * 0.20)];
      const p50 = sorted[Math.floor(nSims * 0.50)];
      const p80 = sorted[Math.floor(nSims * 0.80)];
      const hits = vals.filter(v => pr.dir === 'UNDER' ? v < pr.line : v > pr.line).length;
      const hitPct = Math.round((hits / nSims) * 1000) / 10;
      const cushPct = pr.dir === 'UNDER'
        ? (pr.line > 0 ? ((pr.line - mean) / pr.line) * 100 : 0)
        : (mean > 0 ? ((mean - pr.line) / mean) * 100 : -50);

      // 8-bin mini histogram
      const mn = sorted[0], mx = Math.max(mn + 1, sorted[sorted.length - 1]);
      const bins = Array(8).fill(0);
      vals.forEach(v => {
        const bi = Math.min(7, Math.floor(((v - mn) / (mx - mn + 0.0001)) * 8));
        bins[bi]++;
      });
      const maxBin = Math.max(...bins, 1);
      const hist = bins.map((cnt, bi) => {
        const binMid = mn + ((bi + 0.5) / 8) * (mx - mn);
        const isHit = pr.dir === 'UNDER' ? binMid < pr.line : binMid > pr.line;
        return { pct: Math.round((cnt / maxBin) * 100), isHit };
      });

      const greenHitReq = cProf.mode === 'safe' ? 66 : 58;
      const greenCushReq = cProf.mode === 'safe' ? 16 : 9;
      let verdict = 'yellow';
      if (hitPct >= greenHitReq && cushPct >= greenCushReq) verdict = 'green';
      else if (hitPct < 46 || cushPct < -4) verdict = 'red';

      return {
        ...pr,
        mean: +mean.toFixed(1),
        p20, p50, p80,
        hitPct,
        cushPct: Math.round(cushPct),
        hist,
        verdict
      };
    });

    simState.mcResults = {
      nSims,
      awayWinPct: +(awayWins / nSims * 100).toFixed(1),
      homeWinPct: +(homeWins / nSims * 100).toFixed(1),
      avgAway: +(sumA / nSims).toFixed(1),
      avgHome: +(sumH / nSims).toFixed(1),
      avgTotal: +((sumA + sumH) / nSims).toFixed(1),
      blowoutPct: +(blowouts / nSims * 100).toFixed(1),
      modeLabel: cProf.label,
      props: propSummary
    };

    if (!silent) {
      renderMcTab();
      if (b && b.showToast) b.showToast(`📊 Đã chạy xong ${nSims.toLocaleString()} trận Monte Carlo!`);
    }
  }

  // ====== LIVE 60FPS ANIMATED GAMECAST ENGINE ======
  function initActors() {
    const sp = simState.sport;
    const mkSide = (side) => {
      const actives = simState.rosters[side].filter(p => p.status !== 'OUT').slice(0, 5);
      const isA = side === 'away';
      return actives.map((p, i) => {
        const bx = isA ? 0.24 + (i % 3) * 0.08 : 0.76 - (i % 3) * 0.08;
        const by = 0.20 + i * 0.15;
        return {
          name: p.name, label: initialsOf(p.name), short: shortLastName(p.name),
          x: bx, y: by, tx: bx, ty: by, hasBall: false, glow: 0
        };
      });
    };
    simState.live.animActors = { away: mkSide('away'), home: mkSide('home') };
    simState.live.ball = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, tx: 0.5, ty: 0.5, t: 1, arc: 0, kind: 'pass' };
    simState.live.popups = [];
    simState.live.assistLine = null;
    if (sp === 'NFL') {
      simState.live.yardLine = 25;
      simState.live.down = 1;
      simState.live.toGo = 10;
    }
  }

  function resetLiveGame() {
    const lv = simState.live;
    if (lv.rafId) { cancelAnimationFrame(lv.rafId); lv.rafId = 0; }
    lv.running = false;
    lv.finished = false;
    lv.period = 1;
    lv.clockSec = simState.sport === 'NBA' ? 720 : (simState.sport === 'NHL' ? 1200 : 900);
    lv.shotClock = 24;
    lv.possSide = 'away';
    lv.awayScore = 0;
    lv.homeScore = 0;
    lv.awayRun = 0;
    lv.homeRun = 0;
    lv.lastScorerSide = '';
    lv.pbp = [];
    lv.shotChart = [];
    lv.box = { away: {}, home: {} };

    ['away', 'home'].forEach(sd => {
      simState.rosters[sd].forEach(p => {
        lv.box[sd][p.name] = {
          name: p.name, pos: p.pos, status: p.status,
          min: 0, pts: 0, reb: 0, ast: 0, tpm: 0, pf: 0,
          sog: 0, goals: 0,
          passYds: 0, passTd: 0, passAtt: 0, passComp: 0,
          rushAtt: 0, rushYds: 0, rec: 0, recYds: 0, td: 0, tackles: 0
        };
      });
    });

    initActors();
    lv.pbp.unshift({ text: `🏟️ Sẵn sàng tip-off: ${simState.activeGame ? `${simState.activeGame.awayAbbr} @ ${simState.activeGame.homeAbbr}` : ''} — Bấm ▶ Chạy Live để xem sân động 60 FPS!`, cls: '' });
    drawCanvasFrame();
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function weightedPick(arr, weightFn) {
    if (!arr.length) return null;
    const weights = arr.map(x => Math.max(0.05, weightFn(x)));
    const tot = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot;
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

    const offSide = lv.possSide;
    const defSide = offSide === 'away' ? 'home' : 'away';
    const offAbbr = offSide === 'away' ? g.awayAbbr : g.homeAbbr;
    const defAbbr = defSide === 'away' ? g.awayAbbr : g.homeAbbr;
    const offRoster = simState.rosters[offSide].filter(p => p.status !== 'OUT');
    const defRoster = simState.rosters[defSide].filter(p => p.status !== 'OUT');
    if (!offRoster.length || !defRoster.length) { lv.finished = true; return; }

    const margin = Math.abs(lv.awayScore - lv.homeScore);
    const blowoutBenchActive = (sp === 'NBA' && lv.period >= 4 && margin >= 17 && t.blowoutQ4);

    if (sp === 'NBA') {
      const elapsed = Math.round(clamp(randNorm(14.5 / t.pace, 3.2), 7, 23));
      lv.clockSec = Math.max(0, lv.clockSec - elapsed);
      lv.shotClock = Math.max(2, 24 - Math.min(20, elapsed));

      // Credit minutes proportionally to active lineup
      const minDelta = elapsed / 60;
      const creditMin = (sd, rList) => {
        const pool = blowoutBenchActive ? rList.slice(-5) : rList.slice(0, 5);
        pool.forEach(p => {
          const bRow = lv.box[sd][p.name];
          if (bRow) bRow.min = +(bRow.min + minDelta * ((p.min || 28) / 33)).toFixed(1);
        });
      };
      creditMin('away', simState.rosters.away.filter(p => p.status !== 'OUT'));
      creditMin('home', simState.rosters.home.filter(p => p.status !== 'OUT'));

      const playPool = blowoutBenchActive ? offRoster.slice(-5) : offRoster;
      const shooter = weightedPick(playPool, p => (p.pts || 8) * (p.min || 20));
      const shooterRow = lv.box[offSide][shooter.name];
      const defFactor = offSide === 'away' ? t.homeDef : t.awayDef;

      // Move 10 actors into half-court offensive/defensive alignment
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
        a.tx = clamp(spPt[0] + (Math.random() - 0.5) * 0.06, 0.08, 0.92);
        a.ty = clamp(spPt[1] + (Math.random() - 0.5) * 0.08, 0.12, 0.88);
        a.hasBall = false;
      });
      defActors.forEach((d, i) => {
        const oa = offActors[i % offActors.length];
        d.tx = oa.tx + (hoopX - oa.tx) * 0.26;
        d.ty = oa.ty + (hoopY - oa.ty) * 0.26;
      });

      const shooterActor = offActors.find(a => a.name === shooter.name) || offActors[0];
      const passerPool = playPool.filter(p => p.name !== shooter.name);
      const passer = weightedPick(passerPool, p => (p.ast || 1.5) * 1.4);
      const passerActor = offActors.find(a => passer && a.name === passer.name) || offActors[1] || shooterActor;

      const roll = Math.random();
      const tovProb = 0.115 * defFactor;
      const foulProb = (t.tightRef ? 0.15 : 0.105);
      const tpaShare = clamp((shooter.tpm || 1.2) / Math.max(3, (shooter.fga || 10) * 0.42), 0.10, 0.56);

      if (roll < tovProb) {
        const stealer = weightedPick(defRoster, p => p.min || 20);
        addPopup(shooterActor.tx, shooterActor.ty - 0.05, 'STEAL!', '#f87171');
        lv.ball = { x: shooterActor.tx, y: shooterActor.ty, sx: shooterActor.tx, sy: shooterActor.ty, tx: defActors[0].tx, ty: defActors[0].ty, t: 0, arc: 0.04, kind: 'pass' };
        lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🔥 ${stealer.name} (${defAbbr}) cướp bóng từ ${shooter.name}!`, cls: 'warn' });
        lv.possSide = defSide;
      } else if (roll < tovProb + foulProb) {
        const fouler = weightedPick(defRoster, p => (p.pfRate || 2.3) * 1.3);
        if (lv.box[defSide][fouler.name]) lv.box[defSide][fouler.name].pf += 1;
        const fts = (Math.random() < 0.80 ? 1 : 0) + (Math.random() < 0.80 ? 1 : 0);
        shooterRow.pts += fts;
        if (offSide === 'away') lv.awayScore += fts; else lv.homeScore += fts;
        addPopup(hoopX, hoopY - 0.08, `FOUL +${fts} FT`, '#fde047');
        sfx.play('foul');
        lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 📣 Lỗi của ${fouler.name} (${lv.box[defSide][fouler.name]?.pf || 1} PF) — ${shooter.name} ném phạt +${fts}đ`, cls: '' });
        lv.possSide = defSide;
      } else {
        const is3P = Math.random() < tpaShare;
        const makeProb = (is3P ? 0.368 : 0.525) / Math.pow(defFactor, 0.65);
        const made = Math.random() < makeProb;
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
            lv.homeRun = 0;
            lv.lastScorerSide = 'away';
          } else {
            lv.homeScore += ptsAdd;
            lv.homeRun = lv.lastScorerSide === 'home' ? lv.homeRun + ptsAdd : ptsAdd;
            lv.awayRun = 0;
            lv.lastScorerSide = 'home';
          }
          let astTxt = '';
          if (passer && Math.random() < (is3P ? 0.78 : 0.56)) {
            lv.box[offSide][passer.name].ast += 1;
            astTxt = ` (AST: ${passer.name})`;
            lv.assistLine = { x1: passerActor.tx, y1: passerActor.ty, x2: shooterActor.tx, y2: shooterActor.ty, life: 1.0 };
          }
          addPopup(hoopX, hoopY - 0.08, is3P ? 'SWISH! +3' : 'BUCKET +2', is3P ? '#4ade80' : '#fef08a');
          sfx.play(is3P ? 'score3' : 'score2');
          lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🏀 ${shooter.name} (${offAbbr}) ${is3P ? 'ném 3 điểm cháy lưới!' : 'ghi 2 điểm'}${astTxt} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: is3P ? 'hot' : '' });
          lv.possSide = defSide;
        } else {
          const offReb = Math.random() < 0.24;
          const rebSide = offReb ? offSide : defSide;
          const rebPool = rebSide === offSide ? playPool : defRoster;
          const rebounder = weightedPick(rebPool, p => (p.reb || 3) * 1.4);
          if (rebounder && lv.box[rebSide][rebounder.name]) lv.box[rebSide][rebounder.name].reb += 1;
          addPopup(hoopX, hoopY + 0.08, offReb ? 'OREB!' : 'REB!', '#7dd3fc');
          lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ${shooter.name} ném hụt — ${rebounder ? rebounder.name : ''} (${rebSide === 'away' ? g.awayAbbr : g.homeAbbr}) bắt ${offReb ? 'OREB' : 'REB'}`, cls: '' });
          lv.possSide = offReb ? offSide : defSide;
        }
      }

      if (lv.clockSec <= 0) {
        if (lv.period < 4) {
          lv.period += 1;
          lv.clockSec = 720;
          lv.pbp.unshift({ text: `🔔 Bắt đầu Hiệp ${lv.period} — ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        } else if (lv.awayScore === lv.homeScore) {
          lv.period += 1;
          lv.clockSec = 300;
          lv.pbp.unshift({ text: `🔥 HÒA! Bước vào Hiệp Phụ OT (${lv.awayScore}-${lv.homeScore})`, cls: 'hot' });
        } else {
          lv.finished = true;
          lv.running = false;
          lv.pbp.unshift({ text: `🏁 HẾT GIỜ! ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        }
      }
    } else if (sp === 'NHL') {
      const elapsed = Math.round(clamp(randNorm(48 / t.pace, 14), 18, 95));
      lv.clockSec = Math.max(0, lv.clockSec - elapsed);
      const shooter = weightedPick(offRoster, p => (p.sog || 1.8) * 1.3);
      const sRow = lv.box[offSide][shooter.name];
      sRow.min = +(sRow.min + elapsed / 140).toFixed(1);

      const attackRight = offSide === 'away';
      const netX = attackRight ? 0.90 : 0.10;
      const offActors = lv.animActors[offSide];
      const defActors = lv.animActors[defSide];
      offActors.forEach((a, i) => {
        a.tx = attackRight ? 0.62 + (i % 3) * 0.09 : 0.38 - (i % 3) * 0.09;
        a.ty = 0.22 + i * 0.14;
      });
      defActors.forEach((d, i) => {
        d.tx = attackRight ? 0.76 + (i % 2) * 0.07 : 0.24 - (i % 2) * 0.07;
        d.ty = 0.25 + i * 0.12;
      });
      const act = offActors.find(a => a.name === shooter.name) || offActors[0];
      lv.ball = { x: act.tx, y: act.ty, sx: act.tx, sy: act.ty, tx: netX, ty: 0.5, t: 0, arc: 0.02, kind: 'shot' };

      sRow.sog += 1;
      const defFactor = offSide === 'away' ? t.homeDef : t.awayDef;
      const goalProb = clamp(0.098 / defFactor, 0.05, 0.18);
      if (Math.random() < goalProb) {
        sRow.goals += 1;
        sRow.pts += 1;
        if (offSide === 'away') lv.awayScore += 1; else lv.homeScore += 1;
        const helper = weightedPick(offRoster.filter(p => p.name !== shooter.name), p => (p.ast || 0.3) + 0.1);
        let aTxt = '';
        if (helper && Math.random() < 0.85) {
          lv.box[offSide][helper.name].ast += 1;
          lv.box[offSide][helper.name].pts += 1;
          aTxt = ` (A: ${helper.name})`;
        }
        addPopup(netX, 0.42, 'GOAL! 🚨', '#4ade80');
        sfx.play('goal');
        lv.pbp.unshift({ text: `[P${lv.period} ${fmtClock(lv.clockSec)}] 🚨 GOAL! ${shooter.name} (${offAbbr}) ghi bàn${aTxt} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
      } else {
        addPopup(netX, 0.46, 'SOG / SAVE', '#7dd3fc');
        lv.pbp.unshift({ text: `[P${lv.period} ${fmtClock(lv.clockSec)}] 🏒 ${shooter.name} (${offAbbr}) dứt điểm trúng đích (${sRow.sog} SOG) — Thủ môn ${defAbbr} cản phá`, cls: '' });
      }
      lv.possSide = Math.random() < 0.62 ? defSide : offSide;

      if (lv.clockSec <= 0) {
        if (lv.period < 3) {
          lv.period += 1;
          lv.clockSec = 1200;
          lv.pbp.unshift({ text: `🔔 Bắt đầu Hiệp ${lv.period} — ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        } else if (lv.awayScore === lv.homeScore) {
          lv.period += 1;
          lv.clockSec = 300;
          lv.pbp.unshift({ text: `🔥 HÒA! Bước vào Overtime (${lv.awayScore}-${lv.homeScore})`, cls: 'hot' });
        } else {
          lv.finished = true; lv.running = false;
          lv.pbp.unshift({ text: `🏁 HẾT GIỜ NHL! ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        }
      }
    } else {
      // NFL
      const elapsed = Math.round(clamp(randNorm(38 / t.pace, 10), 16, 60));
      lv.clockSec = Math.max(0, lv.clockSec - elapsed);
      const qb = offRoster.find(p => p.pos === 'QB') || offRoster[0];
      const rbs = offRoster.filter(p => p.pos === 'RB');
      const catchers = offRoster.filter(p => p.pos === 'WR' || p.pos === 'TE' || p.pos === 'RB');
      const lbs = defRoster.filter(p => p.pos === 'LB' || p.pos === 'DB');
      const isPass = Math.random() < clamp(0.57 * (t.weatherPassMult / Math.max(0.8, t.weatherRushMult)), 0.38, 0.72);
      const losX = 0.12 + (lv.yardLine / 100) * 0.76;

      let gained = 0;
      let playDesc = '';
      if (isPass && qb) {
        const qbRow = lv.box[offSide][qb.name];
        qbRow.passAtt += 1;
        const target = weightedPick(catchers, p => (p.rec || 2) + 0.5) || offRoster[0];
        const compProb = clamp(0.64 * t.weatherPassMult, 0.44, 0.76);
        if (Math.random() < compProb) {
          gained = Math.max(1, Math.min(100 - lv.yardLine, Math.round(randNorm(11.5 * t.weatherPassMult, 7))));
          qbRow.passComp += 1;
          qbRow.passYds += gained;
          const tRow = lv.box[offSide][target.name];
          tRow.rec += 1;
          tRow.recYds += gained;
          const tackler = lbs.length ? weightedPick(lbs, p => p.tackles || 5) : null;
          if (tackler && lv.box[defSide][tackler.name]) lv.box[defSide][tackler.name].tackles += 1;
          lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: Math.min(0.92, losX + gained * 0.0076), ty: 0.25 + Math.random() * 0.5, t: 0, arc: 0.16, kind: 'shot' };
          playDesc = `🏈 ${qb.name} chuyền trúng ${target.name} +${gained} yds (${offAbbr})`;
          addPopup(lv.ball.tx, lv.ball.ty - 0.06, `+${gained} YDS`, '#fef08a');
        } else {
          lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: Math.min(0.90, losX + 0.12), ty: 0.2 + Math.random() * 0.6, t: 0, arc: 0.15, kind: 'shot' };
          playDesc = `${qb.name} ném không trúng ${target.name} (Incomplete)`;
          addPopup(losX + 0.08, 0.44, 'INCOMP', '#fca5a5');
        }
      } else {
        const runner = (rbs.length ? weightedPick(rbs, p => (p.rushAtt || 6) + 1) : qb) || offRoster[0];
        gained = Math.max(-2, Math.min(100 - lv.yardLine, Math.round(randNorm(4.6 * t.weatherRushMult, 3.6))));
        const rRow = lv.box[offSide][runner.name];
        rRow.rushAtt += 1;
        rRow.rushYds += gained;
        const tackler = lbs.length ? weightedPick(lbs, p => p.tackles || 5) : null;
        if (tackler && lv.box[defSide][tackler.name]) lv.box[defSide][tackler.name].tackles += 1;
        lv.ball = { x: losX, y: 0.5, sx: losX, sy: 0.5, tx: clamp(losX + gained * 0.0076, 0.12, 0.92), ty: 0.42 + Math.random() * 0.16, t: 0, arc: 0.02, kind: 'pass' };
        playDesc = `🏃 ${runner.name} (${offAbbr}) đột phá +${gained} yds`;
        addPopup(lv.ball.tx, 0.44, `RUSH ${gained >= 0 ? '+' : ''}${gained}`, '#7dd3fc');
      }

      lv.yardLine = clamp(lv.yardLine + gained, 1, 100);
      if (lv.yardLine >= 100) {
        if (offSide === 'away') lv.awayScore += 7; else lv.homeScore += 7;
        if (isPass && qb) lv.box[offSide][qb.name].passTd += 1;
        const scorer = isPass ? (weightedPick(catchers, p => p.td || 0.3) || offRoster[0]) : (rbs[0] || offRoster[0]);
        if (scorer && lv.box[offSide][scorer.name]) lv.box[offSide][scorer.name].td += 1;
        addPopup(0.88, 0.45, 'TOUCHDOWN +7! 🔥', '#4ade80');
        sfx.play('td');
        lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🔥 TOUCHDOWN ${offAbbr}! ${playDesc} · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        lv.possSide = defSide; lv.yardLine = 25; lv.down = 1; lv.toGo = 10;
      } else {
        lv.toGo -= gained;
        if (lv.toGo <= 0) {
          lv.down = 1; lv.toGo = Math.min(10, 100 - lv.yardLine);
          lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ✅ 1ST DOWN! ${playDesc}`, cls: '' });
        } else {
          lv.down += 1;
          lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] ${playDesc} (${lv.down}&${lv.toGo})`, cls: '' });
          if (lv.down > 4) {
            if (lv.yardLine >= 64 && Math.random() < 0.78) {
              if (offSide === 'away') lv.awayScore += 3; else lv.homeScore += 3;
              addPopup(0.84, 0.50, 'FG GOOD +3!', '#fef08a');
              lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 🎯 FIELD GOAL +3 cho ${offAbbr}! · ${g.awayAbbr} ${lv.awayScore}-${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
            } else {
              lv.pbp.unshift({ text: `[Q${lv.period} ${fmtClock(lv.clockSec)}] 👟 ${offAbbr} đá Punt chuyển quyền kiểm soát bóng cho ${defAbbr}`, cls: '' });
            }
            lv.possSide = defSide; lv.yardLine = 25; lv.down = 1; lv.toGo = 10;
          }
        }
      }

      if (lv.clockSec <= 0) {
        if (lv.period < 4) {
          lv.period += 1; lv.clockSec = 900;
          lv.pbp.unshift({ text: `🔔 Sang Hiệp ${lv.period} — ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        } else {
          lv.finished = true; lv.running = false;
          lv.pbp.unshift({ text: `🏁 HẾT GIỜ NFL! ${g.awayAbbr} ${lv.awayScore} - ${lv.homeScore} ${g.homeAbbr}`, cls: 'hot' });
        }
      }
    }

    if (lv.pbp.length > 35) lv.pbp.length = 35;
    updateLiveDomFast();
  }

  // ====== 60FPS HTML5 CANVAS RENDERER (NBA / NHL / NFL) ======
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
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sp = simState.sport;
    const g = simState.activeGame || { awayAbbr: 'AWY', homeAbbr: 'HME' };
    const cAway = teamColor(sp, g.awayAbbr, '#38bdf8');
    const cHome = teamColor(sp, g.homeAbbr, '#fbbf24');
    const lv = simState.live;

    // 1. Draw Sport Field / Court / Rink
    if (sp === 'NBA') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#c28b52');
      grad.addColorStop(0.5, '#d49d63');
      grad.addColorStop(1, '#b67d44');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle wood planks
      ctx.strokeStyle = 'rgba(92,48,16,0.12)';
      ctx.lineWidth = 1;
      for (let y = 0; y < h; y += 14) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Paint areas
      ctx.fillStyle = 'rgba(127,29,29,0.58)';
      ctx.fillRect(w * 0.04, h * 0.34, w * 0.16, h * 0.32);
      ctx.fillRect(w * 0.80, h * 0.34, w * 0.16, h * 0.32);

      // Court lines
      ctx.strokeStyle = 'rgba(255,250,235,0.88)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.04, h * 0.05, w * 0.92, h * 0.90);
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.05); ctx.lineTo(w * 0.5, h * 0.95); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, h * 0.15, 0, Math.PI * 2); ctx.stroke();
      // 3-pt arcs
      ctx.beginPath(); ctx.arc(w * 0.095, h * 0.5, h * 0.37, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * 0.905, h * 0.5, h * 0.37, Math.PI * 0.58, Math.PI * 1.42); ctx.stroke();
      // Hoops
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(w * 0.095, h * 0.5, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(w * 0.905, h * 0.5, 6, 0, Math.PI * 2); ctx.stroke();

      // Shot Chart Dots
      lv.shotChart.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = s.made ? 'rgba(74,222,128,0.82)' : 'rgba(248,113,113,0.58)';
        ctx.fill();
      });
    } else if (sp === 'NHL') {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#dbeafe'); grad.addColorStop(0.5, '#eff6ff'); grad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.stroke();
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w * 0.33, 0); ctx.lineTo(w * 0.33, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.67, 0); ctx.lineTo(w * 0.67, h); ctx.stroke();
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.6;
      [[0.22, 0.28], [0.22, 0.72], [0.78, 0.28], [0.78, 0.72], [0.5, 0.5]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(w * cx, h * cy, h * 0.13, 0, Math.PI * 2); ctx.stroke();
      });
      // Goal creases
      ctx.fillStyle = 'rgba(56,189,248,0.45)';
      ctx.beginPath(); ctx.arc(w * 0.09, h * 0.5, 16, -Math.PI / 2, Math.PI / 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.91, h * 0.5, 16, Math.PI / 2, -Math.PI / 2); ctx.fill();
    } else {
      // NFL field
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
        ctx.fillRect(w * (0.12 + i * 0.076), 0, w * 0.076, h);
      }
      ctx.fillStyle = cAway; ctx.globalAlpha = 0.65; ctx.fillRect(0, 0, w * 0.12, h);
      ctx.fillStyle = cHome; ctx.fillRect(w * 0.88, 0, w * 0.12, h); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.5;
      for (let i = 0; i <= 10; i++) {
        const x = w * (0.12 + i * 0.076);
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      // Line of Scrimmage (blue) & 1st Down (yellow)
      const losX = w * (0.12 + (lv.yardLine / 100) * 0.76);
      const fdX = w * (0.12 + (Math.min(100, lv.yardLine + lv.toGo) / 100) * 0.76);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(losX, 0); ctx.lineTo(losX, h); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fdX, 0); ctx.lineTo(fdX, h); ctx.stroke();
    }

    // Center watermark
    ctx.fillStyle = sp === 'NHL' ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)';
    ctx.font = '900 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${g.awayAbbr} @ ${g.homeAbbr}`, w * 0.5, h * 0.52);

    // 2. Assist dashed yellow line
    if (lv.assistLine && lv.assistLine.life > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(254,240,138,${lv.assistLine.life.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(lv.assistLine.x1 * w, lv.assistLine.y1 * h);
      ctx.lineTo(lv.assistLine.x2 * w, lv.assistLine.y2 * h);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Animated Players (NBA & NHL 5v5)
    if (sp !== 'NFL') {
      const drawActor = (a, col) => {
        const px = a.x * w, py = a.y * h;
        ctx.beginPath();
        ctx.arc(px, py, 10.5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 8.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(a.label, px, py);
      };
      lv.animActors.away.forEach(a => drawActor(a, cAway));
      lv.animActors.home.forEach(a => drawActor(a, cHome));
    }

    // 4. Ball / Puck parabolic animation
    const bObj = lv.ball;
    const bt = clamp(bObj.t, 0, 1);
    const bx = (bObj.sx + (bObj.tx - bObj.sx) * bt) * w;
    const by = (bObj.sy + (bObj.ty - bObj.sy) * bt - Math.sin(bt * Math.PI) * bObj.arc) * h;
    ctx.beginPath();
    ctx.arc(bx, by, sp === 'NHL' ? 4.5 : 6.2, 0, Math.PI * 2);
    ctx.fillStyle = sp === 'NHL' ? '#0f172a' : (sp === 'NFL' ? '#92400e' : '#f97316');
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 5. Floating Action Popups
    lv.popups.forEach(pp => {
      ctx.save();
      ctx.globalAlpha = clamp(pp.life, 0, 1);
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillText(pp.text, pp.x * w + 1, pp.y * h + 1);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x * w, pp.y * h);
      ctx.restore();
    });
  }

  function liveRafLoop(nowMs) {
    const lv = simState.live;
    if (!lv.running) { lv.rafId = 0; return; }
    const dt = lv.lastTickMs ? Math.min(80, nowMs - lv.lastTickMs) : 16;
    lv.lastTickMs = nowMs;

    // Smoothly interpolate actor positions & ball
    const lerp = Math.min(1, dt * 0.009 * Math.max(1, lv.speed * 0.6));
    ['away', 'home'].forEach(sd => {
      lv.animActors[sd].forEach(a => {
        a.x += (a.tx - a.x) * lerp;
        a.y += (a.ty - a.y) * lerp;
      });
    });
    lv.ball.t = Math.min(1, lv.ball.t + dt * 0.0028 * Math.max(1, lv.speed * 0.7));
    if (lv.assistLine) lv.assistLine.life = Math.max(0, lv.assistLine.life - dt * 0.0014);
    lv.popups.forEach(p => { p.y -= dt * 0.00008; p.life -= dt * 0.0011; });
    lv.popups = lv.popups.filter(p => p.life > 0.02);

    const playInterval = lv.speed === 5 ? 160 : (lv.speed === 2 ? 480 : 950);
    lv.playAccumMs += dt;
    if (lv.playAccumMs >= playInterval) {
      lv.playAccumMs = 0;
      stepOneLivePlay();
    }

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
      lv.lastTickMs = performance.now();
      lv.playAccumMs = 999;
      lv.rafId = requestAnimationFrame(liveRafLoop);
    } else if (lv.rafId) {
      cancelAnimationFrame(lv.rafId);
      lv.rafId = 0;
    }
  }

  function simInstantFinish() {
    const lv = simState.live;
    if (lv.finished) resetLiveGame();
    lv.running = false;
    if (lv.rafId) { cancelAnimationFrame(lv.rafId); lv.rafId = 0; }
    let guard = 0;
    while (!lv.finished && guard < 450) {
      stepOneLivePlay();
      guard++;
    }
    drawCanvasFrame();
    updateLiveDomFast();
    const btn = document.getElementById('ckSimPlayBtn');
    if (btn) btn.textContent = '▶ Chạy Trận Mới';
  }

  function setLiveSpeed(spVal) {
    simState.live.speed = spVal;
    document.querySelectorAll('.sim-speed-btn').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.sp) === spVal);
    });
  }

  // ====== DOM RENDERERS ======
  function renderHeaderOnly() {
    const el = document.getElementById('ckSimSyncBanner');
    if (el) {
      el.innerHTML = simState.loadingRoster
        ? `<span>⏳ Đang kéo Roster & Homework Live cho trận đã chọn...</span>`
        : `<span>${esc(simState.autoSourceTag)}</span>
           <button type="button" class="sim-btn" style="padding:4px 9px;font-size:10.8px;" onclick="window.CheckKeoSimulator.syncFromCheckKeo({ force: true, manual: true })">🔄 Đồng bộ lại</button>`;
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
    if (pbpEl) {
      pbpEl.innerHTML = lv.pbp.slice(0, 18).map(row => `<div class="sim-pbp-row ${row.cls || ''}">${esc(row.text)}</div>`).join('');
    }

    const propEl = document.getElementById('ckSimLiveProps');
    if (propEl) {
      propEl.innerHTML = simState.props.map(pr => {
        const cur = getPropStatValue(lv.box, pr.side, pr.player, pr.metric, lv.awayScore, lv.homeScore);
        const pct = pr.line > 0 ? clamp(Math.round((cur / pr.line) * 100), 0, 100) : 0;
        const isHit = pr.dir === 'UNDER' ? (lv.finished ? cur < pr.line : cur < pr.line) : (cur > pr.line);
        const isBust = pr.dir === 'UNDER' && cur > pr.line;
        const barColor = isBust ? '#f87171' : (isHit && pr.dir === 'OVER' ? '#4ade80' : '#fbbf24');
        const badge = isBust ? '🔴 GÃY' : (isHit && (pr.dir === 'OVER' || lv.finished) ? '🟢 NỔ' : '⏳ LIVE');
        return `<div class="sim-prop-card">
          <div class="sim-prop-top">
            <span>${esc(pr.player)} · ${pr.dir} ${pr.line} ${esc(METRIC_LABELS[pr.metric] || pr.metric)}</span>
            <span style="color:${barColor};">${cur} / ${pr.line} · ${badge}</span>
          </div>
          <div class="sim-bar-bg"><div class="sim-bar-fill" style="width:${pct}%;background:${barColor};"></div></div>
        </div>`;
      }).join('') || '<div style="font-size:11.5px;color:#fde68a;">Chưa có kèo theo dõi.</div>';
    }

    const boxEl = document.getElementById('ckSimBoxScore');
    if (boxEl) {
      const renderSideBox = (sd, abbr) => {
        const rows = Object.values(lv.box[sd] || {}).filter(r => r.status !== 'OUT');
        if (simState.sport === 'NBA') {
          return `<div style="margin-bottom:8px;"><div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
            <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>3PM</th><th>PRA</th><th>PF</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.min.toFixed(0)}</td><td><strong>${r.pts}</strong></td><td>${r.reb}</td><td>${r.ast}</td><td>${r.tpm}</td><td style="color:#fef08a;font-weight:800;">${r.pts + r.reb + r.ast}</td><td>${r.pf}</td></tr>`).join('')}
            </tbody></table></div></div>`;
        }
        if (simState.sport === 'NHL') {
          return `<div style="margin-bottom:8px;"><div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
            <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>TOI</th><th>SOG</th><th>G</th><th>A</th><th>PTS</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${r.min.toFixed(1)}</td><td style="color:#fef08a;font-weight:800;">${r.sog}</td><td>${r.goals}</td><td>${r.ast}</td><td><strong>${r.pts}</strong></td></tr>`).join('')}
            </tbody></table></div></div>`;
        }
        return `<div style="margin-bottom:8px;"><div class="sim-panel-title"><span>${esc(abbr)} Live Box Score</span></div>
          <div class="sim-box-wrap"><table class="sim-table"><thead><tr><th>Cầu thủ</th><th>POS</th><th>PASS</th><th>RUSH</th><th>REC</th><th>TD</th><th>TCK</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td><strong>${esc(r.name)}</strong></td><td>${esc(r.pos)}</td><td>${r.passYds} (${r.passComp}/${r.passAtt})</td><td>${r.rushYds} (${r.rushAtt})</td><td>${r.recYds} (${r.rec})</td><td style="color:#4ade80;font-weight:800;">${r.td + r.passTd}</td><td>${r.tackles}</td></tr>`).join('')}
          </tbody></table></div></div>`;
      };
      boxEl.innerHTML = renderSideBox('away', g.awayAbbr) + renderSideBox('home', g.homeAbbr);
    }
  }

  function renderMcTab() {
    const host = document.getElementById('ckSimMcPane');
    if (!host || !simState.activeGame) return;
    const mc = simState.mcResults;
    const g = simState.activeGame;
    if (!mc) {
      host.innerHTML = `<button type="button" class="btn-scan" onclick="window.CheckKeoSimulator.runMonteCarlo(1000)">🎲 CHẠY MONTE CARLO 1,000 TRẬN</button>`;
      return;
    }

    const greens = mc.props.filter(p => p.verdict === 'green');
    const allPlayers = [...simState.rosters.away, ...simState.rosters.home].filter(p => p.status !== 'OUT');
    const metricOpts = simState.sport === 'NBA'
      ? ['PTS', 'REB', 'AST', '3PM', 'PRA', 'PR', 'PA', 'RA']
      : (simState.sport === 'NHL' ? ['SOG', 'PTS', 'AST', 'GOALS'] : ['PASS_YDS', 'RUSH_YDS', 'REC_YDS', 'RUSH_REC_YDS', 'REC', 'RUSH_ATT', 'PASS_TD', 'TACKLES']);

    host.innerHTML = `
      <div class="sim-kpi-3">
        <div class="sim-kpi"><strong>${g.awayAbbr} ${mc.avgAway} - ${mc.avgHome} ${g.homeAbbr}</strong><span>Tỉ số TB (${mc.nSims} trận)</span></div>
        <div class="sim-kpi"><strong>${mc.awayWinPct}% / ${mc.homeWinPct}%</strong><span>Tỷ lệ thắng ${g.awayAbbr} / ${g.homeAbbr}</span></div>
        <div class="sim-kpi"><strong>Tot ${mc.avgTotal} · ${mc.blowoutPct}%</strong><span>Tổng TB · Rủi ro Blowout</span></div>
      </div>

      <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
        <button type="button" class="sim-btn gold" style="flex:1;" onclick="window.CheckKeoSimulator.runMonteCarlo(1000)">🎲 Chạy lại 1,000 Trận</button>
        <button type="button" class="sim-btn" onclick="window.CheckKeoSimulator.copyGamblyGreen()">⚡ Copy ${greens.length} Kèo 🟢 Gambly</button>
      </div>

      <div class="sim-panel-title">
        <span>📊 Stress-Test Lưỡng Viện (${esc(mc.modeLabel)})</span>
        <span>${greens.length} 🟢 / ${mc.props.length} chân</span>
      </div>

      <div class="sim-prop-list">
        ${mc.props.map((pr, idx) => {
          const icon = pr.verdict === 'green' ? '🟢 GIỮ' : (pr.verdict === 'red' ? '🔴 CẮT' : '🟡 CHỈNH');
          const borderC = pr.verdict === 'green' ? '#4ade80' : (pr.verdict === 'red' ? '#f87171' : '#fde047');
          return `<div class="sim-prop-card" style="border-left:3.5px solid ${borderC};">
            <div class="sim-prop-top">
              <span>${esc(pr.player)} · <strong>${pr.dir} ${pr.line} ${esc(METRIC_LABELS[pr.metric] || pr.metric)}</strong></span>
              <span style="display:flex;align-items:center;gap:5px;">
                <span style="color:${borderC};">${icon}</span>
                <button type="button" class="del-btn" style="padding:1px 6px;font-size:10px;" onclick="window.CheckKeoSimulator.removeProp(${idx})">✕</button>
              </span>
            </div>
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:4px;font-size:11.2px;color:#fef3c7;">
              <span>Sim TB: <strong style="color:#fef08a;">${pr.mean}</strong> (Sàn-Trần P20–P80: ${pr.p20}–${pr.p80})</span>
              <span>Hit-Rate: <strong style="color:${borderC};">${pr.hitPct}%</strong> · Đệm: <strong>${pr.cushPct >= 0 ? '+' : ''}${pr.cushPct}%</strong></span>
            </div>
            <div class="sim-hist">${pr.hist.map(h => `<div class="sim-hist-bar" style="height:${Math.max(12, h.pct)}%;background:${h.isHit ? '#4ade80' : 'rgba(248,113,113,0.55)'};"></div>`).join('')}</div>
          </div>`;
        }).join('')}
      </div>

      <div style="margin-top:11px;padding-top:10px;border-top:1px dashed rgba(253,224,71,0.38);">
        <div class="sim-panel-title"><span>➕ Thêm nhanh 1 chân để Stress-Test 1,000 Sims</span></div>
        <div class="sim-add-prop-row">
          <select id="ckSimAddPlayer" class="sim-input">
            ${allPlayers.map(p => `<option value="${esc(p.name)}">${esc(p.name)} (${esc(p.pos)})</option>`).join('')}
          </select>
          <select id="ckSimAddMetric" class="sim-input">
            ${metricOpts.map(m => `<option value="${m}">${esc(METRIC_LABELS[m] || m)}</option>`).join('')}
          </select>
          <select id="ckSimAddDir" class="sim-input">
            <option value="OVER">Over</option>
            <option value="UNDER">Under</option>
          </select>
          <input id="ckSimAddLine" type="number" step="0.5" value="${simState.sport === 'NHL' ? '1.5' : (simState.sport === 'NFL' ? '45.5' : '15.5')}" class="sim-input" />
          <button type="button" class="sim-btn gold" onclick="window.CheckKeoSimulator.addCustomProp()">+ Test</button>
        </div>
      </div>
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
        <div class="sim-panel-title"><span>${esc(abbr)} (${list.filter(x => x.status !== 'OUT').length} Active)</span><span style="font-size:9.8px;color:#fde68a;">Chạm để đổi trạng thái</span></div>
        ${list.map((p, idx) => {
          const statSnap = simState.sport === 'NBA'
            ? `${p.min}p · ${p.pts}/${p.reb}/${p.ast}`
            : (simState.sport === 'NHL' ? `${p.min}p · ${p.sog} SOG · ${p.pts} PTS` : (p.pos === 'QB' ? `${p.passYds}pY` : `${p.rushYds}ru/${p.recYds}re`));
          return `<div class="sim-roster-row">
            <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              <strong>${esc(p.name)}</strong> <span style="color:#fde68a;font-size:10.3px;">(${esc(p.pos)} · ${statSnap})</span>
            </div>
            <button type="button" class="sim-status-pill sim-st-${p.status}" onclick="window.CheckKeoSimulator.cycleStatus('${sd}', ${idx})">${p.status}</button>
          </div>`;
        }).join('')}
      </div>`;
    };

    host.innerHTML = `
      ${simState.hwNotesText ? `<div style="padding:9px 10px;border-radius:11px;background:rgba(74,10,14,0.75);border:1px solid rgba(253,224,71,0.45);font-size:11.6px;color:#fffbeb;margin-bottom:10px;line-height:1.45;">${esc(simState.hwNotesText)}</div>` : ''}

      <div class="sim-panel-title"><span>🎛️ Tham Số Kịch Bản (Tự động nạp từ Homework Check Kèo)</span></div>
      <div style="padding:10px;border-radius:12px;background:rgba(64,8,12,0.72);border:1px solid rgba(253,224,71,0.34);margin-bottom:10px;">
        <div class="sim-slider-row"><span>⚡ Nhịp độ (Pace)</span><input type="range" min="0.86" max="1.15" step="0.01" value="${t.pace}" oninput="window.CheckKeoSimulator.setTuner('pace', this.value, this.nextElementSibling)" /><strong>${Math.round(t.pace * 100)}%</strong></div>
        <div class="sim-slider-row"><span>🛡️ Thủ ${esc(g.awayAbbr)}</span><input type="range" min="0.86" max="1.15" step="0.01" value="${t.awayDef}" oninput="window.CheckKeoSimulator.setTuner('awayDef', this.value, this.nextElementSibling)" /><strong>${Math.round(t.awayDef * 100)}%</strong></div>
        <div class="sim-slider-row"><span>🛡️ Thủ ${esc(g.homeAbbr)}</span><input type="range" min="0.86" max="1.15" step="0.01" value="${t.homeDef}" oninput="window.CheckKeoSimulator.setTuner('homeDef', this.value, this.nextElementSibling)" /><strong>${Math.round(t.homeDef * 100)}%</strong></div>
        ${simState.sport === 'NBA' ? `<div class="sim-slider-row"><span>🎯 Blitz Ngôi Sao</span><input type="range" min="0" max="1" step="0.1" value="${t.blitzStar}" oninput="window.CheckKeoSimulator.setTuner('blitzStar', this.value, this.nextElementSibling)" /><strong>${Math.round(t.blitzStar * 100)}%</strong></div>` : ''}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px;font-size:11.6px;color:#fef3c7;">
          <label style="cursor:pointer;"><input type="checkbox" ${t.blowoutQ4 ? 'checked' : ''} onchange="window.CheckKeoSimulator.setTuner('blowoutQ4', this.checked)" /> Luật rút trụ cột Q4 (Blowout)</label>
          <label style="cursor:pointer;"><input type="checkbox" ${t.tightRef ? 'checked' : ''} onchange="window.CheckKeoSimulator.setTuner('tightRef', this.checked)" /> Trọng tài thổi chặt (Foul Trouble)</label>
        </div>
        ${t.weatherLabel ? `<div style="margin-top:6px;font-size:11.2px;color:#fde047;">🌦️ Thời tiết tự nạp: ${esc(t.weatherLabel)}</div>` : ''}
      </div>

      <div class="sim-roster-grid">
        ${renderTeamRoster('away', g.awayAbbr)}
        ${renderTeamRoster('home', g.homeAbbr)}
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
          <div class="box-label" style="margin-bottom:8px;">
            <span>🎮 GAMECAST SIMULATOR · ${esc(sp)} · ${SIM_VERSION}</span>
            <span style="font-size:10.5px;color:#fef3c7;text-transform:none;">Auto-Homework Bridge</span>
          </div>

          <div class="sim-head-row">
            <select class="sim-game-select" id="ckSimGameSel" onchange="window.CheckKeoSimulator.selectGame(this.value)">
              ${simState.gamesList.map(gm => {
                const gk = `${gm.league}:${gm.awayAbbr}@${gm.homeAbbr}`;
                const sel = gk === simState.selectedGameKey ? 'selected' : '';
                return `<option value="${esc(gk)}" ${sel}>${esc(gm.awayAbbr)} @ ${esc(gm.homeAbbr)} · ${esc(gm.timeStr || '')}${gm.spreadDetails ? ' · ' + esc(gm.spreadDetails) : ''}</option>`;
              }).join('')}
            </select>
            <button type="button" class="sim-btn gold" onclick="window.CheckKeoSimulator.switchSubTab('mc');window.CheckKeoSimulator.runMonteCarlo(1000)">🎲 1,000 Sims</button>
          </div>

          <div class="sim-sync-banner" id="ckSimSyncBanner"></div>

          <div class="sim-subtabs">
            <button type="button" class="sim-subtab ${simState.subTab === 'live' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('live')">🏟️ Live 60FPS</button>
            <button type="button" class="sim-subtab ${simState.subTab === 'mc' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('mc')">📊 1,000 Sims</button>
            <button type="button" class="sim-subtab ${simState.subTab === 'hw' ? 'active' : ''}" onclick="window.CheckKeoSimulator.switchSubTab('hw')">⚙️ Đội Hình & Role</button>
          </div>

          <!-- PANE 1: LIVE GAMECAST -->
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
                <div class="sim-panel-title"><span>🎯 Live Prop Tracker (Tự nạp từ Check Kèo)</span></div>
                <div class="sim-prop-list" id="ckSimLiveProps"></div>
              </div>
              <div>
                <div class="sim-panel-title"><span>🎙️ Play-by-Play Trực Tiếp</span></div>
                <div class="sim-pbp-list" id="ckSimPbp"></div>
              </div>
            </div>

            <div style="margin-top:10px;" id="ckSimBoxScore"></div>
          </div>

          <!-- PANE 2: MONTE CARLO 1,000 SIMS -->
          <div id="ckSimMcPane" style="display:${simState.subTab === 'mc' ? 'block' : 'none'};"></div>

          <!-- PANE 3: HOMEWORK & ROSTER TUNERS -->
          <div id="ckSimHwPane" style="display:${simState.subTab === 'hw' ? 'block' : 'none'};"></div>
        </div>
      </div>
    `;

    renderHeaderOnly();
    if (simState.subTab === 'live') {
      updateLiveDomFast();
      setTimeout(drawCanvasFrame, 20);
    } else if (simState.subTab === 'mc') {
      renderMcTab();
    } else {
      renderHwTab();
    }
  }

  // ====== PUBLIC BRIDGE API ======
  async function syncFromCheckKeo(opts = {}) {
    injectStyles();
    const b = bridge();
    const sp = (b && b.getActiveSport) ? b.getActiveSport() : 'NBA';
    simState.sport = sp;

    const spGamesObj = (b && b.getSportGames) ? b.getSportGames(sp) : { today: [], all: [] };
    let list = sp === 'NFL' ? (spGamesObj.all || []) : ((spGamesObj.today && spGamesObj.today.length) ? spGamesObj.today : (spGamesObj.all || []));
    if (!list.length) {
      const demo = createDemoGameForSport(sp);
      demo._isDemo = true;
      list = [demo];
    }
    simState.gamesList = list;

    const legs = (b && b.getLegs) ? b.getLegs() : [];
    const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];

    let chosenKey = opts.gameKey || '';
    if (!chosenKey && legs.length) {
      // Pick the game with the most legs on the scanned slip
      const counts = {};
      legs.forEach(l => { if (l && l.gameKey && l.gameKey.startsWith(sp + ':')) counts[l.gameKey] = (counts[l.gameKey] || 0) + 1; });
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      if (top) chosenKey = top[0];
    }
    if (!chosenKey && simState.selectedGameKey && list.some(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === simState.selectedGameKey)) {
      chosenKey = simState.selectedGameKey;
    }
    const chosenGame = list.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === chosenKey) || list[0];
    simState.selectedGameKey = `${chosenGame.league}:${chosenGame.awayAbbr}@${chosenGame.homeAbbr}`;
    simState.activeGame = chosenGame;
    simState.mounted = true;

    await hydrateGameData(chosenGame, legs, gamesHw);
    if (opts.manual && b && b.showToast) {
      b.showToast(`🎮 Đã đổ Homework ${chosenGame.awayAbbr} @ ${chosenGame.homeAbbr} vào Gamecast Simulator!`);
    }
  }

  window.CheckKeoSimulator = {
    version: SIM_VERSION,
    syncFromCheckKeo,
    onTabOpen() {
      injectStyles();
      if (!simState.mounted || !simState.activeGame) {
        syncFromCheckKeo({ force: true });
      } else {
        renderAll();
      }
    },
    openFromHomework(opts = {}) {
      const b = bridge();
      if (opts.subTab) simState.subTab = opts.subTab;
      if (b && b.switchSubView) b.switchSubView('sim');
      syncFromCheckKeo({ force: true, gameKey: opts.gameKey || '', manual: true });
    },
    selectGame(gk) {
      const b = bridge();
      const gm = simState.gamesList.find(g => `${g.league}:${g.awayAbbr}@${g.homeAbbr}` === gk);
      if (!gm) return;
      simState.selectedGameKey = gk;
      simState.activeGame = gm;
      const legs = (b && b.getLegs) ? b.getLegs() : [];
      const gamesHw = (b && b.getGamesHomework) ? b.getGamesHomework() : [];
      hydrateGameData(gm, legs, gamesHw);
    },
    switchSubTab(tb) {
      simState.subTab = tb;
      renderAll();
    },
    toggleLivePlay,
    simInstantFinish,
    resetLiveGame() { resetLiveGame(); updateLiveDomFast(); },
    setLiveSpeed,
    toggleSfx() { sfx.enabled = !sfx.enabled; renderAll(); },
    runMonteCarlo(n) { runMonteCarlo(n || 1000, false); },
    cycleStatus(sd, idx) {
      const p = simState.rosters[sd] && simState.rosters[sd][idx];
      if (!p) return;
      p.status = p.status === 'ACTIVE' ? 'GTD' : (p.status === 'GTD' ? 'OUT' : 'ACTIVE');
      rebalanceTeamUsage(simState.rosters[sd], simState.sport);
      resetLiveGame();
      runMonteCarlo(1000, true);
      renderHwTab();
      const b = bridge();
      if (b && b.showToast) b.showToast(`🔄 ${p.name} -> ${p.status} (đã tự chia lại phút/usage & chạy 1,000 Sims!)`);
    },
    setTuner(key, val, labelEl) {
      if (typeof val === 'boolean') simState.tuners[key] = val;
      else {
        simState.tuners[key] = parseFloat(val);
        if (labelEl) labelEl.textContent = Math.round(simState.tuners[key] * 100) + '%';
      }
      runMonteCarlo(1000, true);
    },
    addCustomProp() {
      const pName = document.getElementById('ckSimAddPlayer')?.value;
      const metric = document.getElementById('ckSimAddMetric')?.value;
      const dir = document.getElementById('ckSimAddDir')?.value || 'OVER';
      const line = parseFloat(document.getElementById('ckSimAddLine')?.value);
      if (!pName || Number.isNaN(line)) return;
      const side = simState.rosters.away.some(p => p.name === pName) ? 'away' : 'home';
      simState.props.push({ id: 'cp_' + Date.now(), player: pName, side, metric, dir, line, origLight: 'yellow' });
      runMonteCarlo(1000, false);
    },
    removeProp(idx) {
      simState.props.splice(idx, 1);
      runMonteCarlo(1000, false);
    },
    copyGamblyGreen() {
      const b = bridge();
      const mc = simState.mcResults;
      if (!mc) return;
      const greens = mc.props.filter(p => p.verdict === 'green');
      if (!greens.length) {
        if (b && b.showToast) b.showToast('Chưa có kèo 🟢 nào đạt sàn Monte Carlo!');
        return;
      }
      const lines = greens.map(p => {
        const dirWord = p.dir === 'UNDER' ? 'Under' : 'Over';
        const mLbl = METRIC_LABELS[p.metric] || p.metric;
        return `- ${p.player} ${dirWord} ${p.line} ${mLbl}`;
      });
      const out = `EXACT LINES ONLY — DO NOT SWAP OR SUBSTITUTE:\n${lines.join('\n')}`;
      if (b && b.copyText) b.copyText(out, `⚡ Đã copy ${greens.length} kèo 🟢 từ Monte Carlo 1,000 Sims!`);
    }
  };

  window.addEventListener('resize', () => {
    if (simState.subTab === 'live' && simState.mounted) drawCanvasFrame();
  }, { passive: true });
})();
