import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { detectPatterns } from '../src/analyzer/lib/patterns.js';

function ply(fenBefore, uci, extra = {}) {
  const chess = new Chess(fenBefore);
  chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return { fenBefore, uci, fenAfter: chess.fen(), ...extra };
}
// Patterns of a single move, with the engine reply line from the position after it.
const typesOf = (p, replyPv) => detectPatterns(replyPv ? [p, { bestPv: replyPv }] : [p])[0].map((x) => x.type);

const FORK_FEN = 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1';

test('knight fork of king and rook', () => {
  const [found] = detectPatterns([ply(FORK_FEN, 'b5c7'), { bestPv: ['e8d7', 'c7a8'] }]);
  assert.equal(found[0].type, 'fork');
  assert.deepEqual(found[0].targets.map((t) => t.square).sort(), ['a8', 'e8']);
  assert.equal(found[0].arrows.length, 2);
});

test('a "fork" that just loses the knight is not a fork', () => {
  assert.deepEqual(typesOf(ply('r3k3/1q6/8/1N6/8/8/8/4K3 w - - 0 1', 'b5c7'), ['b7c7']), []);
});

test('discovered check', () => {
  assert.deepEqual(typesOf(ply('4k3/8/8/8/4B3/8/8/4RK2 w - - 0 1', 'e4b7'), ['e8d8']), ['discoveredCheck']);
});

test('double check is reported instead of the discovered check', () => {
  assert.deepEqual(typesOf(ply('4k3/8/8/8/4N3/8/8/4RK2 w - - 0 1', 'e4d6'), ['e8d8']), ['doubleCheck']);
});

test('back-rank mate', () => {
  assert.deepEqual(typesOf(ply('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'a1a8')), ['backRankMate']);
});

test('free piece, but not a recapture', () => {
  const fen = '4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1';
  assert.deepEqual(typesOf(ply(fen, 'd1d5'), ['e8e7']), ['freePiece']);
  const prev = { uci: 'c3d5' }; // the opponent just captured on d5: taking back is a trade
  assert.deepEqual(detectPatterns([prev, ply(fen, 'd1d5')])[1], []);
});

test('missed fork', () => {
  const p = ply(FORK_FEN, 'b5d4', { best: { uci: 'b5c7' }, bestPv: ['b5c7', 'e8d7', 'c7a8'], winBefore: 85, winAfter: 55 });
  const [found] = detectPatterns([p]);
  assert.equal(found.length, 1);
  assert.equal(found[0].type, 'fork');
  assert.equal(found[0].missed, true);
  assert.equal(found[0].bestSan, 'Nc7+');
  assert.deepEqual(found[0].bestArrow, { from: 'b5', to: 'c7' });
});

test('missed patterns are reported for either side, but only when they mattered', () => {
  // Black could take the undefended rook on d4 for free but plays a waiting move.
  const fen = '4k3/8/8/3n4/3R4/8/8/4K3 b - - 0 1';
  const best = { best: { uci: 'd5c3' }, bestPv: ['d5c3'] };
  const p = (extra) => ply('3rk3/8/8/8/3R4/8/8/4K3 b - - 0 1', 'e8f8', extra);
  const [missed] = detectPatterns([p({ best: { uci: 'd8d4' }, bestPv: ['d8d4', 'e1f2'], winBefore: 70, winAfter: 30 })]);
  assert.deepEqual(missed.map((x) => [x.type, x.color, x.missed]), [['freePiece', 'b', true]]);
  // Same chance, but it barely mattered (win% almost unchanged): no noise.
  assert.deepEqual(detectPatterns([p({ best: { uci: 'd8d4' }, bestPv: ['d8d4', 'e1f2'], winBefore: 70, winAfter: 68 })])[0], []);
  // Best move gives no material (line ends level): not a missed pattern.
  assert.deepEqual(detectPatterns([ply(fen, 'e8f8', { ...best, winBefore: 70, winAfter: 40 })])[0], []);
});

test('malformed plies never throw', () => {
  assert.deepEqual(detectPatterns([{ fenBefore: 'garbage', uci: 'e2e4' }]), [[]]);
});
