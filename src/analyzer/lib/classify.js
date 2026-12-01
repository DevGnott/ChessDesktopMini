// Explains WHY a move was a mistake. Engine lines are the source of truth that material/mate is
// really lost; the static checks here (SEE-lite, fork geometry) only pick the motif to name.
import { Chess } from 'chess.js';
import { PIECE_VALUE, materialBalance, winPercent } from './chessmath.js';

const MAX_PLIES = 8;
const SEE_VALUE = { ...PIECE_VALUE, k: 100 };
const other = (c) => (c === 'w' ? 'b' : 'w');

function tryMove(chess, uci) {
  try {
    return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  } catch {
    return null;
  }
}

// Plays uci on a copy of fen; returns { move, chess } or null if illegal.
function peek(fen, uci) {
  if (!uci) return null;
  const chess = new Chess(fen);
  const move = tryMove(chess, uci);
  return move ? { move, chess } : null;
}

export function describeMove(fen, uci) {
  const p = peek(fen, uci);
  if (!p) return null;
  const { san, piece, from, to, captured } = p.move;
  return { san, piece, from, to, captured: captured ?? null };
}

const sanOf = (fen, uci) => describeMove(fen, uci)?.san ?? null;

// Square of the piece a move captured (differs from `to` for en passant).
const capturedSquare = (m) => (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to);

// Static exchange (no x-rays): net material the side attacking `square` can win.
function see(val, attackers, defenders) {
  if (!attackers.length) return 0;
  return Math.max(0, val - see(attackers[0], defenders, attackers.slice(1)));
}

export function seeGain(chess, square) {
  const piece = chess.get(square);
  if (!piece || piece.type === 'k') return 0;
  const vals = (color) =>
    chess.attackers(square, color).map((s) => SEE_VALUE[chess.get(s).type]).sort((a, b) => a - b);
  return see(SEE_VALUE[piece.type], vals(other(piece.color)), vals(piece.color));
}

// Balance change (for `color`) at the first quiet point of the pv. Quiet = side to move not in
// check and no capture in the next two plies (two, so quiet forks/pins that win material next move count).
export function pvMaterial(fen, pv, color) {
  const chess = new Chess(fen);
  const start = materialBalance(fen, color);
  const steps = [];
  for (const uci of pv.slice(0, MAX_PLIES + 2)) {
    const m = tryMove(chess, uci);
    if (!m) break;
    steps.push({ bal: materialBalance(chess.fen(), color), check: chess.isCheck(), cap: !!m.captured, over: chess.isGameOver() });
  }
  if (!steps.length) return 0;
  let i = 0;
  for (; i < Math.min(steps.length, MAX_PLIES) - 1; i++) {
    const s = steps[i];
    if (s.over || (!s.check && !steps[i + 1].cap && !steps[i + 2]?.cap)) break;
  }
  return steps[i].bal - start;
}

// Pieces of victimColor that the piece on `square` forks (king, more valuable, or undefended non-pawns).
export function forkTargets(chess, square, victimColor) {
  const forker = chess.get(square);
  if (!forker || forker.type === 'k') return [];
  const out = [];
  for (const row of chess.board()) {
    for (const p of row) {
      if (!p || p.color !== victimColor || p.type === 'p') continue;
      if (!chess.attackers(p.square, forker.color).includes(square)) continue;
      const undefended = chess.attackers(p.square, victimColor).length === 0;
      if (p.type === 'k' || SEE_VALUE[p.type] > SEE_VALUE[forker.type] || undefended) {
        out.push({ piece: p.type, square: p.square });
      }
    }
  }
  return out;
}

// Does the mover's first capture in the pv (first 3 plies) take a piece that was statically hanging?
function firstCaptureIsLoose(fen, pv) {
  const chess = new Chess(fen);
  for (const [i, uci] of pv.slice(0, 3).entries()) {
    const m = chess.moves({ verbose: true }).find((x) => x.from + x.to + (x.promotion ?? '') === uci);
    if (!m) return false;
    if (i % 2 === 0 && m.captured) return seeGain(chess, m.to) > 0;
    chess.move(m);
  }
  return false;
}

const mateFor = (s, color) => s?.mate !== undefined && (color === 'w' ? s.mate > 0 : s.mate < 0);

export function classifyMistake({ fenBefore, playedUci, bestPv = [], bestScore, replyPv = [], replyScore }) {
  const before = new Chess(fenBefore);
  const me = before.turn();
  const opp = other(me);
  const playedP = peek(fenBefore, playedUci);
  if (!playedP) throw new Error(`illegal move ${playedUci} in ${fenBefore}`);
  const after = playedP.chess;
  const fenAfter = after.fen();
  const played = playedP.move;

  const bestSan = sanOf(fenBefore, bestPv[0]);
  const base = { playedSan: played.san, bestSan };
  const done = (category, params) => ({ category, params: { ...base, ...params } });

  const replyP = after.isGameOver() ? null : peek(fenAfter, replyPv[0]);
  const reply = replyP?.move ?? null;
  const replySan = reply?.san ?? null;

  // 1/2. Mates
  if (mateFor(replyScore, opp) && !mateFor(bestScore, opp)) {
    return done('allowedMate', { mateIn: Math.abs(replyScore.mate), replySan });
  }
  if (mateFor(bestScore, me) && !mateFor(replyScore, me)) {
    return done('missedMate', { mateIn: Math.abs(bestScore.mate), bestSan });
  }

  // Net loss vs. the position BEFORE the user's move, so a trade (capture, then recapture) isn't a "hung" piece.
  const loss = reply ? -pvMaterial(fenAfter, replyPv, me) - (materialBalance(fenAfter, me) - materialBalance(fenBefore, me)) : 0;

  // Candidate: reply captures a user piece that was statically hanging.
  let hang = null;
  if (reply?.captured && loss >= 1) {
    const sq = capturedSquare(reply);
    if (seeGain(after, sq) > 0) hang = { sq, piece: reply.captured };
  }
  // Candidate: reply forks.
  let fork = null;
  if (reply && loss >= 1) {
    const targets = forkTargets(replyP.chess, reply.to, me);
    const check = replyP.chess.isCheck();
    const real = targets.length >= 2 && (loss >= 2 || (check && targets.some((t) => t.piece !== 'k')));
    if (real) fork = { forker: replyP.chess.get(reply.to).type, square: reply.to, targets };
  }

  const pawnGrab = hang?.piece === 'p';
  if (hang && !(fork && pawnGrab)) {
    const { sq, piece } = hang;
    const attacker = reply.piece;
    const common = { piece, square: sq, replySan, attacker, attackerSquare: reply.from };
    const wasThere = before.get(sq);
    if (sq !== played.to && wasThere?.color === me && wasThere.type === piece && seeGain(before, sq) > 0) {
      return done('ignoredThreat', { ...common, defended: before.attackers(sq, me).length > 0 });
    }
    let cause = 'moved';
    if (sq !== played.to) {
      cause = after.attackers(sq, me).length < before.attackers(sq, me).length ? 'removedDefender' : 'openedLine';
    }
    return done('hungPiece', { ...common, movedPiece: sq === played.to, cause });
  }
  if (fork) return done('allowedFork', { ...fork, replySan });
  if (loss >= 2) return done('lostMaterial', { amount: loss, replySan });

  // What the best line would have won over what the played line actually yields.
  const bestGain = pvMaterial(fenBefore, bestPv, me);
  const playedNet = -loss;
  const amount = bestGain - playedNet;
  const best = peek(fenBefore, bestPv[0]);
  if (best && amount >= 2) {
    const m = best.move;
    if (m.captured && SEE_VALUE[m.captured] >= 3 && seeGain(before, m.to) > 0) {
      return done('missedCapture', { bestSan, piece: m.captured, square: m.to, amount });
    }
    let motif = 'tactic';
    if (forkTargets(best.chess, m.to, opp).length >= 2) motif = 'fork';
    else if (firstCaptureIsLoose(fenBefore, bestPv)) motif = 'freePiece';
    return done('missedMaterial', { amount, bestSan, motif });
  }
  return done('positional', {});
}

// Moves within `toleranceWin` win% of the best, so alternative puzzle solutions are accepted.
// lines: [{ score (White POV), pv }] from MultiPV at fenBefore.
export function solutionsFrom(lines, moverColor, toleranceWin = 5) {
  const scored = lines.filter((l) => l.pv?.length).map((l) => ({ uci: l.pv[0], w: winPercent(l.score, moverColor) }));
  if (!scored.length) return [];
  const top = Math.max(...scored.map((s) => s.w));
  return [...new Set(scored.filter((s) => s.w >= top - toleranceWin).map((s) => s.uci))];
}
