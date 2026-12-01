import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeGame } from '../src/analyzer/analysis.js';
import { puzzlesFromAnalysis } from '../src/analyzer/puzzles.js';
import { explainMistake } from '../src/analyzer/explain.js';
import { setLanguage } from '../src/analyzer/i18n.js';
import { NodeEngine } from './node-engine.mjs';

globalThis.document = { documentElement: {} }; // i18n.setLanguage touches document.documentElement.lang

export const GAMES = {
  // White puts the queen on e3 where the c5 bishop takes it.
  queenHang: {
    id: 'g1', color: 'white', timeControl: '600', opponent: 'bob', endTime: 1,
    pgn: `[Event "Live Chess"]
[TimeControl "600"]
[Result "0-1"]

1. e4 {[%clk 0:09:58.5]} 1... e5 {[%clk 0:09:57]} 2. Nf3 {[%clk 0:09:50]} 2... Nc6 {[%clk 0:09:55]} 3. Bc4 {[%clk 0:09:45]} 3... Bc5 {[%clk 0:09:50]} 4. Qe2 {[%clk 0:09:40]} 4... Nf6 {[%clk 0:09:46]} 5. Qe3 {[%clk 0:09:30]} 5... Bxe3 {[%clk 0:09:44]} 6. fxe3 {[%clk 0:09:20]} 0-1`
  },
  // Black walks into Scholar's mate.
  scholars: {
    id: 'g2', color: 'black', timeControl: '180+2', opponent: 'carl', endTime: 2,
    pgn: `[Event "Live Chess"]
[TimeControl "180+2"]
[Result "1-0"]

1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`
  }
};

const engine = new NodeEngine();
after(() => engine.terminate());
const run = (game) => analyzeGame(game, { engine, depth: 8 });

test('analyzeGame: queen hang is a blunder (hungPiece), clocks parsed', async () => {
  const { summary, detail } = await run(GAMES.queenHang);
  assert.equal(detail.plies.length, 11);
  const m = detail.plies[8]; // 5. Qe3
  assert.equal(m.san, 'Qe3');
  assert.equal(m.mistake?.severity, 'blunder');
  assert.equal(m.mistake.category, 'hungPiece');
  assert.equal(m.mistake.params.piece, 'q');
  assert.ok(m.mistake.solutions.length > 0 && !m.mistake.solutions.includes(m.uci));
  assert.equal(detail.plies[0].timeSpent, 1.5);
  assert.equal(detail.plies[2].timeSpent, 8.5);
  assert.ok(detail.plies.filter((p) => p.mistake).every((p) => p.color === 'w'), 'only the user\'s moves');
  assert.ok(summary.blunders >= 1 && summary.accuracy > 0 && summary.accuracy < 100);
  assert.ok(summary.mistakeList.some((x) => x.ply === 9 && x.severity === 'blunder'));

  const puzzles = puzzlesFromAnalysis(GAMES.queenHang, detail);
  assert.ok(puzzles.some((p) => p.id === 'g1-9' && p.box === 0 && p.introduced === null));

  setLanguage('de');
  assert.match(explainMistake(m.mistake, { color: 'w' }).text, /Mit De3 hast du deine Dame auf e3 gestellt, wo sie geschlagen werden kann\. Nach Lxe3 ist sie weg\./);
  setLanguage('en');
  assert.match(explainMistake(m.mistake, { color: 'w' }).text, /With Qe3 you put your queen on e3, where it can be captured\./);
});

test('analyzeGame: Scholar\'s mate loss allows mate in 1', async () => {
  const { summary, detail } = await run(GAMES.scholars);
  const m = detail.plies[5]; // 3... Nf6??
  assert.equal(m.san, 'Nf6');
  assert.equal(m.mistake?.severity, 'blunder');
  assert.equal(m.mistake.category, 'allowedMate');
  assert.equal(m.mistake.params.mateIn, 1);
  assert.deepEqual(detail.plies[6].evalAfter, { cp: 10000 }, 'checkmate position scored without the engine');
  assert.equal(summary.mistakeList[0].category, 'allowedMate');
  setLanguage('de');
  assert.match(explainMistake(m.mistake, { color: 'b' }).text, /Matt: Dxf7#/);
});

test('analyzeGame stops when isStopped says so', async () => {
  await assert.rejects(
    analyzeGame(GAMES.scholars, { engine, depth: 8, isStopped: () => true }),
    { code: 'STOPPED' }
  );
});

test('monthsToFetch: a newly enabled time class refetches the full first-import window', async () => {
  const { createRequire } = await import('node:module');
  const { monthsToFetch } = createRequire(import.meta.url)('../src/trainer-store.js');
  const archives = Array.from({ length: 12 }, (_, i) => `https://api.chess.com/pub/player/x/games/2026/${String(i + 1).padStart(2, '0')}`);
  const games = [{ endTime: Date.UTC(2026, 10, 15) / 1000 }]; // November
  assert.equal(monthsToFetch(archives, games, new Set(['rapid']), ['rapid']).length, 2);
  assert.equal(monthsToFetch(archives, games, new Set(['rapid', 'blitz']), ['rapid']).length, 6);
  assert.equal(monthsToFetch(archives, [], new Set(['rapid']), ['rapid']).length, 6);
});
