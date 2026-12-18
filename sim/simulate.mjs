// Puddle Derby pacing simulator.
//   node sim/simulate.mjs                 current rules (read from index.html)
//   node sim/simulate.mjs --baseline main also runs the rules from that git ref, for before/after
//   options: --races 2000  --seed 1
//
// It plays races with no human decisions: bets are a random duck for 1–5 feathers, give-outs go to
// random players, the Quack Off loser is random, nobody uses Golden Eggs or makes duckling calls.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const RACES = +arg('races', 2000), SEED = +arg('seed', 1), BASELINE = arg('baseline', null);
const SIZES = [2, 4, 6, 8], CAP = 5000; // CAP only guards against a race that never ends

// Seedable RNG (mulberry32): returns floats in [0, 1).
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---- current rules: the RULES block of index.html ---- */
function loadRules(html) {
  const m = /\/\* RULES:BEGIN[\s\S]*?\*\/([\s\S]*?)\/\* RULES:END \*\//.exec(html);
  if (!m) throw new Error('RULES:BEGIN / RULES:END block not found in index.html');
  return new Function(m[1] + '\nreturn Rules;')();
}
function currentEngine() {
  const R = loadRules(readFileSync(join(ROOT, 'index.html'), 'utf8'));
  return {
    name: 'current', cfg: R.CFG,
    newGame(n, rng) {
      const S = { phase: 'setup', race: 1, players: [], deck: [], log: [], queue: [], dl: false, call: null };
      for (let i = 0; i < n; i++) S.players.push({ id: i + 1, name: 'P' + (i + 1), c: i, bd: null, bet: 1, f: 0, t: 0, eggs: 0, pos: 0, stuck: 0, hit: {} });
      return S;
    },
    start: (S, rng) => R.start(S, rng), flip: (S, rng) => R.flip(S, rng),
    giveTo: (S, id) => R.giveTo(S, id), quackLost: (S, id) => R.quackLost(S, id),
  };
}

/* ---- baseline: the old in-page rules from a git ref, run unchanged with a few shims ---- */
function baselineEngine(ref) {
  const html = execFileSync('git', ['show', ref + ':index.html'], { cwd: ROOT, encoding: 'utf8' });
  const consts = /const FIN=15,HZ=.*\n.*const EVN=.*\n/.exec(html)?.[0];
  const a = html.indexOf('function mkP('), b = html.indexOf('\n', html.indexOf('function useEgg('));
  if (!consts || a < 0 || b < 0) throw new Error(`can't find the old rules in ${ref}:index.html`);
  const code = `let S;let rnd;const COL=Array(8).fill(0);const clean=s=>s;const render=()=>{};\n${consts}${html.slice(a, b)}
    return{setS:x=>{S=x},setRng:r=>{rnd=n=>Math.floor(r()*n)},mkP,start,flip,giveTo,quackLost};`;
  let shadowRng = Math.random; // the old Quack Off draws from Math.random: route it to the seeded rng
  const M = Object.create(Math); M.random = () => shadowRng();
  const O = new Function('Math', code)(M);
  const bind = (S, rng) => { O.setS(S); O.setRng(rng); shadowRng = rng; };
  return {
    name: 'baseline (' + ref + ')',
    newGame(n, rng) {
      const S = { phase: 'setup', race: 1, nid: 1, players: [], deck: [], log: [], queue: [], dl: false, call: null, card: null, cap: '', turn: 0, result: null };
      bind(S, rng); for (let i = 0; i < n; i++) { const p = O.mkP('P' + (i + 1), i); S.players.push(p); }
      return S;
    },
    start: (S, rng) => { bind(S, rng); O.start(); },
    flip: (S, rng) => { bind(S, rng); if (S.phase !== 'race' || S.queue.length) return false; O.flip(); return true; },
    giveTo: (S, id) => O.giveTo(id), quackLost: (S, id) => O.quackLost(id),
  };
}

/* ---- one race ---- */
function playRace(E, n, rng) {
  const S = E.newGame(n, rng);
  const pick = a => a[Math.floor(rng() * a.length)];
  S.players.forEach(p => { p.bd = pick(S.players).id; p.bet = 1 + Math.floor(rng() * 5); });
  E.start(S, rng);
  let flips = 0, rapids = false;
  const resolve = () => {
    while (S.queue.length) {
      const q = S.queue[0];
      if (q.type === 'give') { const to = pick(S.players.filter(p => p.id !== q.from)); E.giveTo(S, to.id); }
      else if (q.type === 'quack') E.quackLost(S, pick([q.a, q.b]));
      else S.queue.shift();
    }
  };
  while (S.phase === 'race' && flips < CAP) { resolve(); if (S.phase !== 'race') break; E.flip(S, rng); flips++; rapids ||= !!S.rapids; }
  resolve(); // the winner's hand-out
  return { flips, feathers: S.players.map(p => p.f), rapids, capped: flips >= CAP };
}

/* ---- stats ---- */
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
function run(E) {
  const rows = [];
  for (const n of SIZES) {
    const rng = mulberry32(SEED * 1000 + n), flips = [], feathers = [];
    let rapids = 0, capped = 0;
    for (let i = 0; i < RACES; i++) { const r = playRace(E, n, rng); flips.push(r.flips); feathers.push(...r.feathers); rapids += r.rapids; capped += r.capped; }
    rows.push({ players: n, 'flips median': q(flips, .5), 'flips p90': q(flips, .9), 'flips max': Math.max(...flips),
      'feathers/player median': q(feathers, .5), 'feathers/player p90': q(feathers, .9), 'rapids %': +(100 * rapids / RACES).toFixed(1), ...(capped ? { 'hit cap': capped } : {}) });
  }
  return rows;
}

const engines = [currentEngine()];
if (BASELINE) engines.unshift(baselineEngine(BASELINE));
const results = {};
for (const E of engines) {
  console.log(`\n${E.name}: ${RACES} races per table size, seed ${SEED}`);
  console.table(results[E.name] = run(E));
}

// Pacing targets (4 players) for the current rules.
const r4 = results.current.find(r => r.players === 4);
const checks = [
  ['median race 25–40 flips', r4['flips median'] >= 25 && r4['flips median'] <= 40],
  ['90th percentile under 60 flips', r4['flips p90'] < 60],
  ['median feathers per player per race 4–8', r4['feathers/player median'] >= 4 && r4['feathers/player median'] <= 8],
  ['no race over 100 flips', r4['flips max'] <= 100],
];
console.log('\nTargets, 4 players:');
for (const [k, ok] of checks) console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${k}`);
process.exitCode = checks.every(c => c[1]) ? 0 : 1;
