import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import * as cm from '../src/analyzer/lib/chessmath.js';
import { classifyMistake, solutionsFrom, describeMove } from '../src/analyzer/lib/classify.js';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const legal = (fen) => { new Chess(fen); return fen; }; // throws if illegal

// ---------- chessmath ----------
test('winPercent: symmetry and mate', () => {
  assert.equal(cm.winPercent({ cp: 0 }, 'w'), 50);
  const w = cm.winPercent({ cp: 150 }, 'w');
  assert.ok(Math.abs(w + cm.winPercent({ cp: 150 }, 'b') - 100) < 1e-9);
  assert.ok(Math.abs(cm.winPercent({ cp: -150 }, 'b') - w) < 1e-9);
  assert.equal(cm.winPercent({ mate: 3 }, 'w'), 100);
  assert.equal(cm.winPercent({ mate: 3 }, 'b'), 0);
  assert.equal(cm.winPercent({ mate: -2 }, 'w'), 0);
});

test('severity thresholds and accuracy bounds', () => {
  assert.equal(cm.severity(9.9), null);
  assert.equal(cm.severity(10), 'inaccuracy');
  assert.equal(cm.severity(20), 'mistake');
  assert.equal(cm.severity(30), 'blunder');
  assert.ok(cm.moveAccuracy(0) > 99.99);
  assert.equal(cm.moveAccuracy(100), 0);
  const a = cm.moveAccuracy(15);
  assert.ok(a > 0 && a < 100);
});

test('materialBalance and phaseOf', () => {
  assert.equal(cm.materialBalance(START, 'w'), 0);
  assert.equal(cm.materialBalance('4k3/8/8/8/8/8/8/QR2K3 w - - 0 1', 'w'), 14);
  assert.equal(cm.materialBalance('4k3/8/8/8/8/8/8/QR2K3 w - - 0 1', 'b'), -14);
  assert.equal(cm.phaseOf(START, 5), 'opening');
  assert.equal(cm.phaseOf(START, 30), 'middlegame');
  assert.equal(cm.phaseOf('4k3/pp6/8/8/8/8/PP6/R3K3 w - - 0 1', 5), 'endgame');
  assert.equal(cm.phaseOf('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1', 40), 'endgame'); // no queens, 2 rooks each
});

test('parseClocks on chess.com-style pgn', () => {
  const pgn = `[Event "Live Chess"]
[TimeControl "600"]

1. e4 {[%clk 0:09:57.5]} 1... e5 {[%clk 0:09:58.1]} 2. Nf3 {[%clk 0:09:50]} 2... Nc6 2... Nc6 {[%clk 1:00:00]} 1-0`;
  const c = cm.parseClocks(pgn);
  assert.deepEqual(c.slice(0, 3), [597.5, 598.1, 590]);
  assert.equal(c[3], null);
  assert.equal(c.length, 5);
  assert.equal(c[4], 3600);
});

test('time control helpers', () => {
  assert.equal(cm.baseSeconds('600'), 600);
  assert.equal(cm.baseSeconds('600+5'), 600);
  assert.equal(cm.baseSeconds('180+2'), 180);
  assert.equal(cm.baseSeconds('1/86400'), 86400);
  assert.equal(cm.incrementSeconds('180+2'), 2);
  assert.equal(cm.incrementSeconds('600'), 0);
  assert.equal(cm.isTimeTrouble(59, '600'), true);
  assert.equal(cm.isTimeTrouble(60, '600'), false);
  assert.equal(cm.isTimeTrouble(15, '60'), true);
  assert.equal(cm.isTimeTrouble(25, '60'), false);
  assert.equal(cm.isTimeTrouble(5, '1/86400'), false);
  assert.equal(cm.isTimeTrouble(null, '600'), false);
});

test('scoreFromUci flips for black', () => {
  assert.deepEqual(cm.scoreFromUci({ cp: 50 }, 'w'), { cp: 50 });
  assert.deepEqual(cm.scoreFromUci({ cp: 50 }, 'b'), { cp: -50 });
  assert.deepEqual(cm.scoreFromUci({ score: { mate: 2 } }, 'b'), { mate: -2 });
});

// ---------- classify ----------
const cls = (o) => classifyMistake({ bestScore: { cp: 0 }, replyScore: { cp: 0 }, bestPv: [], replyPv: [], ...o, fenBefore: legal(o.fenBefore) });

test('hungPiece: pawn push opens a line onto the queen', () => {
  const r = cls({ fenBefore: '7k/1b6/8/3P4/4Q3/8/8/4K3 w - - 0 1', playedUci: 'd5d6', bestPv: ['e4e3'], replyPv: ['b7e4'] });
  assert.equal(r.category, 'hungPiece');
  assert.equal(r.params.piece, 'q');
  assert.equal(r.params.square, 'e4');
  assert.equal(r.params.movedPiece, false);
  assert.equal(r.params.cause, 'openedLine');
  assert.equal(r.params.replySan, 'Bxe4');
  assert.equal(r.params.playedSan, 'd6');
});

test('hungPiece: moved piece lands on attacked square', () => {
  const r = cls({ fenBefore: '4k3/8/8/3p4/8/1B6/8/4K3 w - - 0 1', playedUci: 'b3c4', replyPv: ['d5c4'] });
  assert.equal(r.category, 'hungPiece');
  assert.equal(r.params.movedPiece, true);
  assert.equal(r.params.piece, 'b');
});

test('ignoredThreat: bishop already attacked by a pawn', () => {
  const r = cls({ fenBefore: '4k3/8/8/3p4/2B5/8/P7/4K3 w - - 0 1', playedUci: 'a2a3', bestPv: ['c4d5'], replyPv: ['d5c4'] });
  assert.equal(r.category, 'ignoredThreat');
  assert.equal(r.params.piece, 'b');
  assert.equal(r.params.square, 'c4');
  assert.equal(r.params.attacker, 'p');
  assert.equal(r.params.defended, false);
});

test('allowedFork: knight forks king and rook on c7', () => {
  const r = cls({ fenBefore: 'r3k3/7p/8/1N6/8/8/8/4K3 b - - 0 1', playedUci: 'h7h6', bestPv: ['e8d8'], replyPv: ['b5c7', 'e8d7', 'c7a8'] });
  assert.equal(r.category, 'allowedFork');
  assert.equal(r.params.forker, 'n');
  assert.equal(r.params.square, 'c7');
  assert.deepEqual(r.params.targets.map((t) => t.piece).sort(), ['k', 'r']);
  assert.equal(r.params.replySan, 'Nc7+');
});

test('allowedMate: back-rank mate', () => {
  const r = cls({
    fenBefore: '6k1/r4ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1', playedUci: 'a7a6',
    bestPv: ['a7e7'], replyPv: ['e1e8'], replyScore: { mate: 1 },
  });
  assert.equal(r.category, 'allowedMate');
  assert.equal(r.params.mateIn, 1);
  assert.equal(r.params.replySan, 'Re8#');
});

test('missedMate: Scholar-style Qxf7#', () => {
  const r = cls({
    fenBefore: legal('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4'),
    playedUci: 'd2d3', bestPv: ['h5f7'], bestScore: { mate: 1 }, replyPv: ['f6h5'], replyScore: { cp: -300 },
  });
  assert.equal(r.category, 'missedMate');
  assert.equal(r.params.mateIn, 1);
  assert.equal(r.params.bestSan, 'Qxf7#');
});

test('mate scores are judged from the mover side (black)', () => {
  // black had mate (negative) and missed it
  const r = cls({
    fenBefore: '6k1/5ppp/8/8/8/8/r4PPP/6K1 b - - 0 1', playedUci: 'g8f8', bestPv: ['a2a1'], bestScore: { mate: -1 },
    replyPv: [], replyScore: { cp: 0 },
  });
  assert.equal(r.category, 'missedMate');
});

test('lostMaterial: pinned knight falls to a quiet reply', () => {
  const r = cls({ fenBefore: '4k3/p3n3/8/8/8/8/8/2B1R1K1 b - - 0 1', playedUci: 'a7a6', replyPv: ['c1g5', 'a6a5', 'g5e7'] });
  assert.equal(r.category, 'lostMaterial');
  assert.equal(r.params.amount, 3);
  assert.equal(r.params.replySan, 'Bg5');
});

test('missedCapture: free rook left on the board', () => {
  const r = cls({ fenBefore: '4k3/6r1/8/8/8/8/1B6/4K3 w - - 0 1', playedUci: 'e1d1', bestPv: ['b2g7'], bestScore: { cp: 500 }, replyPv: ['g7a7'] });
  assert.equal(r.category, 'missedCapture');
  assert.equal(r.params.piece, 'r');
  assert.equal(r.params.square, 'g7');
  assert.equal(r.params.bestSan, 'Bxg7');
});

test('missedMaterial: fork available', () => {
  const r = cls({ fenBefore: 'r3k3/7p/8/1N6/8/8/8/4K3 w - - 0 1', playedUci: 'e1e2', bestPv: ['b5c7', 'e8d7', 'c7a8'], replyPv: ['h7h6'] });
  assert.equal(r.category, 'missedMaterial');
  assert.equal(r.params.motif, 'fork');
  assert.equal(r.params.amount, 5);
});

test('positional: quiet position', () => {
  const r = cls({ fenBefore: START, playedUci: 'a2a3', bestPv: ['e2e4'], replyPv: ['e7e5'] });
  assert.equal(r.category, 'positional');
  assert.equal(r.params.bestSan, 'e4');
});

test('empty pvs and illegal pv moves do not throw', () => {
  assert.equal(cls({ fenBefore: START, playedUci: 'a2a3' }).category, 'positional');
  assert.equal(cls({ fenBefore: START, playedUci: 'a2a3', replyPv: ['e2e4'] }).category, 'positional');
  assert.throws(() => cls({ fenBefore: START, playedUci: 'a2a5' }));
});

test('promotion is counted in the reply material swing', () => {
  // black to move plays a quiet move, white promotes and wins a queen's worth
  const r = cls({ fenBefore: '8/3P2k1/8/8/8/8/7r/4K3 b - - 0 1', playedUci: 'g7g6', replyPv: ['d7d8q'] });
  assert.equal(r.category, 'lostMaterial');
  assert.equal(r.params.amount, 8);
});

test('describeMove and solutionsFrom', () => {
  assert.deepEqual(describeMove(START, 'e2e4'), { san: 'e4', piece: 'p', from: 'e2', to: 'e4', captured: null });
  assert.equal(describeMove(START, 'e2e5'), null);
  const f = legal('4k3/8/8/3p4/2B5/8/P7/4K3 w - - 0 1');
  assert.equal(describeMove(f, 'c4d5').captured, 'p');
  const lines = [
    { score: { cp: 200 }, pv: ['c4d5'] },
    { score: { cp: 190 }, pv: ['e1d2'] },
    { score: { cp: -300 }, pv: ['a2a3'] },
  ];
  assert.deepEqual(solutionsFrom(lines, 'w'), ['c4d5', 'e1d2']);
  assert.deepEqual(solutionsFrom(lines, 'w', 0.1), ['c4d5']);
  assert.deepEqual(solutionsFrom([], 'w'), []);
});

test('game accuracy (Lichess style) punishes single big mistakes harder than a plain average', async () => {
  const { gameAccuracy, moveAccuracy } = await import('../src/analyzer/lib/chessmath.js');
  const ply = (color, before, after) => ({ color, winBefore: before, winAfter: after });
  // Alternating moves around equality; White plays perfectly, Black keeps it level.
  const quiet = Array.from({ length: 30 }, (_, i) => ply(i % 2 ? 'b' : 'w', 50, 50));
  assert.ok(gameAccuracy(quiet, 'w') > 99);
  // Same game, but White blunders once from 50% to 10%.
  const blunder = quiet.map((p, i) => (i === 14 ? ply('w', 50, 10) : i > 14 ? ply(p.color, p.color === 'w' ? 10 : 90, p.color === 'w' ? 10 : 90) : p));
  const own = blunder.filter((p) => p.color === 'w');
  const plain = own.reduce((s, p) => s + moveAccuracy(Math.max(0, p.winBefore - p.winAfter)), 0) / own.length;
  const lichess = gameAccuracy(blunder, 'w');
  assert.ok(lichess < plain - 5, `${lichess} vs ${plain}`);
  assert.equal(gameAccuracy([], 'w'), 0);
});
