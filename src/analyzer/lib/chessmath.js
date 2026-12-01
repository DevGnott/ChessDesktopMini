// Pure helpers: win%, accuracy, material, phase, clocks. No DOM.

export const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const povOf = (c) => (String(c)[0].toLowerCase() === 'b' ? 'b' : 'w');

// Score is White POV: { cp } | { mate } (mate > 0 = White mates).
export function winPercent(score, povColor = 'w') {
  let white;
  if (score.mate !== undefined) white = score.mate > 0 ? 100 : 0;
  else white = 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * score.cp)) - 1);
  return povOf(povColor) === 'w' ? white : 100 - white;
}

export function moveAccuracy(drop) {
  const a = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
  return Math.max(0, Math.min(100, a));
}

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const stdDev = (xs) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

// Game accuracy the way Lichess computes it: the mean of (a) per-move accuracy weighted by how
// volatile the position was around that move and (b) the harmonic mean, which lets single big
// mistakes count. plies: { color, winBefore, winAfter } with win% from the mover's point of view.
// ponytail: harmonic mean floors moves at 10% so one 0% move can't zero the whole game.
export function gameAccuracy(plies, color) {
  if (!plies.length) return 0;
  const white = (p, win) => (p.color === 'w' ? win : 100 - win);
  const series = [white(plies[0], plies[0].winBefore), ...plies.map((p) => white(p, p.winAfter))];
  const size = Math.max(2, Math.min(8, Math.floor(series.length / 10)));
  const windows = [];
  for (let i = 0; i < size - 2; i += 1) windows.push(series.slice(0, size));
  for (let i = 0; i + size <= series.length; i += 1) windows.push(series.slice(i, i + size));
  const own = [];
  plies.forEach((p, i) => {
    if (p.color !== color) return;
    const weight = Math.max(0.5, Math.min(12, stdDev(windows[Math.min(i, windows.length - 1)])));
    own.push({ accuracy: moveAccuracy(Math.max(0, p.winBefore - p.winAfter)), weight });
  });
  if (!own.length) return 0;
  const weighted = own.reduce((s, m) => s + m.accuracy * m.weight, 0) / own.reduce((s, m) => s + m.weight, 0);
  const harmonic = own.length / own.reduce((s, m) => s + 1 / Math.max(m.accuracy, 10), 0);
  return Math.round(((weighted + harmonic) / 2) * 10) / 10;
}

export function severity(drop) {
  if (drop >= 30) return 'blunder';
  if (drop >= 20) return 'mistake';
  if (drop >= 10) return 'inaccuracy';
  return null;
}

// Own minus opponent material, parsed straight from the FEN placement.
export function materialBalance(fen, color) {
  const me = povOf(color);
  let bal = 0;
  for (const ch of fen.split(' ')[0]) {
    const v = PIECE_VALUE[ch.toLowerCase()];
    if (v === undefined || !/[a-z]/i.test(ch)) continue;
    const isWhite = ch === ch.toUpperCase();
    bal += (isWhite === (me === 'w') ? 1 : -1) * v;
  }
  return bal;
}

export function phaseOf(fen, ply) {
  const side = { w: { n: 0, v: 0, q: 0 }, b: { n: 0, v: 0, q: 0 } };
  for (const ch of fen.split(' ')[0]) {
    const t = ch.toLowerCase();
    if (!'nbrq'.includes(t) || !/[a-z]/i.test(ch)) continue;
    const s = side[ch === t ? 'b' : 'w'];
    s.n++;
    s.v += PIECE_VALUE[t];
    if (t === 'q') s.q++;
  }
  const total = side.w.v + side.b.v;
  const endgame = total <= 13 || (!side.w.q && !side.b.q && side.w.n <= 2 && side.b.n <= 2);
  if (endgame) return 'endgame';
  return ply <= 20 ? 'opening' : 'middlegame';
}

// Seconds left after each ply (null if the move has no [%clk]). Works on chess.com movetext.
export function parseClocks(pgn) {
  const text = pgn.split('\n').filter((l) => !l.startsWith('[')).join(' ');
  const out = [];
  for (const [tok] of text.matchAll(/\{[^}]*\}|[()]|[^\s{}()]+/g)) {
    if (tok[0] === '{') {
      const m = tok.match(/\[%clk\s+(\d+):(\d{1,2}):(\d{1,2}(?:\.\d+)?)\]/);
      if (m && out.length && out[out.length - 1] === null) {
        out[out.length - 1] = +m[1] * 3600 + +m[2] * 60 + parseFloat(m[3]);
      }
      continue;
    }
    const san = tok.replace(/^\d+\.+/, '');
    if (!san || san === '(' || san === ')' || san[0] === '$' || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(san)) continue;
    out.push(null);
  }
  return out;
}

export function baseSeconds(timeControl) {
  const s = String(timeControl);
  return parseInt(s.includes('/') ? s.split('/')[1] : s.split('+')[0], 10) || 0;
}

export function incrementSeconds(timeControl) {
  const s = String(timeControl);
  return s.includes('/') ? 0 : parseInt(s.split('+')[1], 10) || 0;
}

export function isTimeTrouble(clockSec, timeControl) {
  if (clockSec === null || clockSec === undefined || String(timeControl).includes('/')) return false;
  return clockSec < Math.max(20, 0.1 * baseSeconds(timeControl));
}

// info: parsed UCI score ({cp}|{mate}, optionally nested under .score), from the side to move's POV.
export function scoreFromUci(info, sideToMove) {
  const s = info.score ?? info;
  const sign = povOf(sideToMove) === 'w' ? 1 : -1;
  if (s.mate !== undefined) {
    // "mate 0" = side to move is already mated; Score cannot encode it, so use a huge cp.
    if (s.mate === 0) return { cp: -10000 * sign };
    return { mate: s.mate * sign };
  }
  return { cp: s.cp * sign };
}
