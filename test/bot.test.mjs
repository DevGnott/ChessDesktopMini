import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import {
  OPENINGS, LEVELS, bookMove, pickEngineMove, engineRequest, closestLevel, requiredFirstMoves
} from '../src/analyzer/bot.js';

test('every book line is legal and written exactly as chess.js writes SAN', () => {
  for (const opening of OPENINGS) {
    for (const line of opening.lines) {
      const chess = new Chess();
      for (const san of line.split(' ')) {
        let move = null;
        try { move = chess.move(san); } catch { /* reported below */ }
        assert.ok(move, `${opening.id}: illegal ${san} in "${line}"`);
        assert.equal(move.san, san, `${opening.id}: write ${move.san} instead of ${san}`);
      }
      // The bot side gets the last word in each line, or at least has moves in it.
      assert.ok(line.split(' ').length >= 6, `${opening.id}: line too short`);
    }
  }
});

test('book follows the history and leaves the book on deviation', () => {
  const italian = OPENINGS.find((o) => o.id === 'italian');
  assert.equal(bookMove(italian, []), 'e4');
  assert.equal(bookMove(italian, ['e4', 'e5', 'Nf3', 'Nc6']), 'Bc4');
  assert.equal(bookMove(italian, ['e4', 'c5']), null);
  const sicilian = OPENINGS.find((o) => o.id === 'sicilian');
  assert.equal(bookMove(sicilian, ['e4']), 'c5');
  assert.equal(bookMove(sicilian, ['d4']), null);
  assert.deepEqual(requiredFirstMoves(sicilian), ['e4']);
  assert.deepEqual(requiredFirstMoves(italian), []);
});

test('weak levels prefer good moves but sometimes play worse ones', () => {
  const lines = [
    { score: { cp: 50 }, pv: ['e2e4'] },
    { score: { cp: 30 }, pv: ['d2d4'] },
    { score: { cp: -400 }, pv: ['f2f3'] }
  ];
  const level = LEVELS.find((l) => l.elo === 800);
  let seed = 1;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const counts = {};
  for (let i = 0; i < 2000; i++) {
    const uci = pickEngineMove(lines, level, ['e2e4', 'd2d4', 'f2f3', 'a2a3'], rng);
    counts[uci] = (counts[uci] || 0) + 1;
  }
  assert.ok(counts.e2e4 > counts.d2d4 && counts.d2d4 > counts.f2f3, JSON.stringify(counts));
  assert.ok(counts.a2a3 > 0, 'random blunders happen');
  // Full strength always plays the top move; mates beat any centipawn score.
  const max = LEVELS[LEVELS.length - 1];
  assert.equal(pickEngineMove([{ score: { cp: 900 }, pv: ['a2a3'] }, { score: { mate: 2 }, pv: ['h5f7'] }], max, []), 'h5f7');
});

test('engine requests and level lookup', () => {
  assert.deepEqual(engineRequest(LEVELS.find((l) => l.elo === 1700)).options, { UCI_LimitStrength: 'true', UCI_Elo: 1700 });
  assert.equal(engineRequest(LEVELS[0]).options.UCI_LimitStrength, 'false');
  assert.equal(closestLevel(830).elo, 800);
  assert.equal(closestLevel(5000).elo, 3000);
});
