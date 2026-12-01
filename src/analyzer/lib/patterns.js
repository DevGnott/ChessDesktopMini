// Tactical patterns in an analyzed game (forks, discovered attacks, double checks, back-rank mates,
// free pieces), both played and missed (missed: true, bestSan, bestArrow). Computed from stored plies at render time, so older analyses get them too.
// Engine lines decide whether a pattern really won something; geometry only names it.
import { Chess } from 'chess.js';
import { PIECE_VALUE } from './chessmath.js';
import { forkTargets, pvMaterial } from './classify.js';

const other = (c) => (c === 'w' ? 'b' : 'w');
const MIN_GAIN = 2; // material (pawns) a pattern must win along the engine line to count
const SLIDERS = new Set(['b', 'r', 'q']);
const coords = (sq) => [sq.charCodeAt(0) - 97, Number(sq[1]) - 1];

function play(fen, uci) {
  if (!uci) return null;
  const chess = new Chess(fen);
  try {
    const move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return { chess, move };
  } catch {
    return null;
  }
}

// Is square c strictly between a and b on a rank, file or diagonal?
function between(a, b, c) {
  const [ax, ay] = coords(a);
  const [bx, by] = coords(b);
  const [cx, cy] = coords(c);
  const dx = Math.sign(bx - ax);
  const dy = Math.sign(by - ay);
  if (!(ax === bx || ay === by || Math.abs(bx - ax) === Math.abs(by - ay))) return false;
  for (let x = ax + dx, y = ay + dy; x !== bx || y !== by; x += dx, y += dy) {
    if (x === cx && y === cy) return true;
  }
  return false;
}

function pieces(chess, color) {
  return chess.board().flat().filter((p) => p && p.color === color);
}

const kingSquare = (chess, color) => pieces(chess, color).find((p) => p.type === 'k').square;

function forkAt(chess, square) {
  const piece = chess.get(square);
  if (!piece) return null;
  const targets = forkTargets(chess, square, other(piece.color));
  if (targets.length < 2) return null;
  return {
    piece: piece.type,
    square,
    targets,
    arrows: targets.map((target) => ({ from: square, to: target.square }))
  };
}

// Mover's sliders that now attack a king or valuable piece through the square the moved piece left.
function discoveries(before, after, move) {
  const mover = move.color;
  const out = [];
  for (const slider of pieces(after, mover)) {
    if (!SLIDERS.has(slider.type) || slider.square === move.to) continue;
    for (const target of pieces(after, other(mover))) {
      const valuable = target.type === 'k' || PIECE_VALUE[target.type] >= 3;
      if (!valuable || !between(slider.square, target.square, move.from)) continue;
      if (!after.attackers(target.square, mover).includes(slider.square)) continue;
      if (before.attackers(target.square, mover).includes(slider.square)) continue;
      out.push({ slider, target });
    }
  }
  return out;
}

// Did the side that just moved win material along the engine's best reply line?
function wins(fenAfter, replyPv, mover) {
  if (!replyPv?.length) return null; // unknown (e.g. the game ended right here)
  return pvMaterial(fenAfter, replyPv, mover) >= MIN_GAIN;
}

// Patterns created by playing uci in fenBefore. replyPv: engine best line after the move (or null).
function movePatterns(fenBefore, uci, replyPv, prevUci) {
  const before = new Chess(fenBefore);
  const played = play(fenBefore, uci);
  if (!played) return [];
  const { chess: after, move } = played;
  const mover = move.color;
  const won = wins(after.fen(), replyPv, mover);
  const out = [];

  if (after.isCheckmate()) {
    const king = kingSquare(after, other(mover));
    const backRank = other(mover) === 'w' ? '1' : '8';
    const maters = after.attackers(king, mover);
    const rankMate = king[1] === backRank &&
      maters.some((sq) => sq[1] === backRank && ['r', 'q'].includes(after.get(sq).type));
    if (rankMate) {
      out.push({ type: 'backRankMate', color: mover, square: king, arrows: maters.map((sq) => ({ from: sq, to: king })) });
    }
    return out; // mate says it all
  }

  if (after.isCheck()) {
    const king = kingSquare(after, other(mover));
    const checkers = after.attackers(king, mover);
    if (checkers.length >= 2) {
      out.push({ type: 'doubleCheck', color: mover, square: king, arrows: checkers.map((sq) => ({ from: sq, to: king })) });
    }
  }

  const fork = forkAt(after, move.to);
  if (fork && won !== false) out.push({ type: 'fork', color: mover, ...fork });

  for (const { slider, target } of discoveries(before, after, move)) {
    const check = target.type === 'k';
    if (!check && won === false) continue;
    if (check && out.some((p) => p.type === 'doubleCheck')) continue;
    out.push({
      type: check ? 'discoveredCheck' : 'discoveredAttack',
      color: mover,
      piece: slider.type,
      square: slider.square,
      targets: [{ piece: target.type, square: target.square }],
      arrows: [{ from: slider.square, to: target.square }]
    });
    break; // one discovery per move is plenty to explain
  }

  // Taking an undefended piece (not a recapture of a trade the opponent started).
  const captured = move.captured;
  const recapture = prevUci?.slice(2, 4) === move.to;
  if (captured && PIECE_VALUE[captured] >= 3 && !recapture && !move.flags.includes('e') &&
      before.attackers(move.to, other(mover)).length === 0 && !out.length) {
    out.push({
      type: 'freePiece',
      color: mover,
      piece: captured,
      square: move.to,
      arrows: [{ from: move.from, to: move.to }]
    });
  }
  return out;
}

// Patterns the engine's best move would have created when something else was played (for both
// sides). Only kept when they really mattered: the best line wins material, or it is mate.
function missedPatterns(ply, prevUci, playedTypes) {
  if (!ply.best?.uci || ply.best.uci === ply.uci || (ply.winBefore ?? 0) - (ply.winAfter ?? 0) < 5) return [];
  const best = play(ply.fenBefore, ply.best.uci);
  if (!best) return [];
  const bestPv = ply.bestPv?.length ? ply.bestPv : [ply.best.uci];
  const gains = pvMaterial(ply.fenBefore, bestPv, best.move.color) >= MIN_GAIN;
  return movePatterns(ply.fenBefore, ply.best.uci, bestPv.slice(1), prevUci)
    .filter((p) => (p.type === 'backRankMate' || gains) && !playedTypes.has(p.type))
    .map((p) => ({ ...p, missed: true, bestSan: best.move.san, bestArrow: { from: best.move.from, to: best.move.to } }));
}

// Returns one array of patterns per ply (same indexes as plies).
export function detectPatterns(plies) {
  return plies.map((ply, i) => {
    try {
      const prevUci = plies[i - 1]?.uci;
      const found = movePatterns(ply.fenBefore, ply.uci, plies[i + 1]?.bestPv, prevUci);
      return [...found, ...missedPatterns(ply, prevUci, new Set(found.map((p) => p.type)))];
    } catch {
      return []; // a malformed ply must never break the review
    }
  });
}
