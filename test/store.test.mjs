import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { formatSan, setLanguage } from '../src/analyzer/i18n.js';
import { NodeEngine } from './node-engine.mjs';

const store = createRequire(import.meta.url)('../src/trainer-store.js');
globalThis.document = { documentElement: {} };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trainer-store-'));
store.init(dir, 'test');
const file = (...p) => path.join(dir, 'trainer', ...p);
const puzzle = (id, box = 0) => ({ id, box });

test('mergePuzzles dedupes by id and never resets progress; updatePuzzle replaces by id', () => {
  store.mergePuzzles([puzzle('a'), puzzle('b')]);
  store.updatePuzzle(puzzle('a', 3));
  const merged = store.mergePuzzles([puzzle('a'), puzzle('c')]);
  assert.deepEqual(merged.map((p) => [p.id, p.box]), [['a', 3], ['b', 0], ['c', 0]]);
  assert.equal(store.updatePuzzle(puzzle('zzz')), false);
});

test('saveAnalysis refuses unknown game ids and keeps summaries otherwise', () => {
  fs.writeFileSync(file('games.json'), JSON.stringify([{ id: 'g1', summary: null }]));
  assert.equal(store.saveAnalysis('nope', { x: 1 }, { plies: [] }), false);
  assert.ok(!fs.existsSync(file('analysis', 'nope.json')));
  assert.equal(store.saveAnalysis('g1', { x: 1 }, { plies: [] }), true);
  assert.deepEqual(store.listGames()[0].summary, { x: 1 });
});

test('corrupt JSON is renamed aside and defaults are used', () => {
  fs.writeFileSync(file('puzzles.json'), '{broken');
  assert.deepEqual(store.getPuzzles(), []);
  assert.ok(fs.readdirSync(file()).some((f) => f.startsWith('puzzles.json.corrupt-')));
});

test('formatSan: German piece letters, identity for English', () => {
  setLanguage('de');
  assert.equal(formatSan('Qxe5+'), 'Dxe5+');
  assert.equal(formatSan('Nbd7'), 'Sbd7');
  assert.equal(formatSan('e8=Q#'), 'e8=D#');
  assert.equal(formatSan('bxc3'), 'bxc3');
  assert.equal(formatSan('O-O'), 'O-O');
  assert.equal(formatSan('Rf1'), 'Tf1');
  assert.equal(formatSan('Bb5'), 'Lb5');
  setLanguage('en');
  assert.equal(formatSan('Qxe5+'), 'Qxe5+');
});

test('engine.stop() cancels a job still awaiting init()', async () => {
  const engine = new NodeEngine();
  const job = engine.analyze('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { depth: 4 });
  engine.stop();
  await assert.rejects(job, { code: 'STOPPED' });
  engine.terminate();
});

test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
