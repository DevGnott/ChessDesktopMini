import test from 'node:test';
import assert from 'node:assert/strict';
import { grade, buildSession, stats, addDays, INTERVALS } from '../src/analyzer/srs.js';

const T = '2026-12-01';
const mk = (id, o = {}) => ({
  id, gameId: 'g', ply: 1, category: 'hungPiece', severity: 'mistake', endTime: 1,
  box: 0, due: T, introduced: null, history: [], ...o
});

test('addDays crosses month/year boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('grade: Leitner intervals, wrong resets, immutable', () => {
  let p = mk('a');
  const orig = JSON.stringify(p);
  for (let box = 0; box <= 6; box++) {
    const g = grade({ ...p, box }, true, T);
    assert.equal(g.box, Math.min(6, box + 1));
    assert.equal(g.due, addDays(T, INTERVALS[box]));
  }
  assert.deepEqual(INTERVALS, [1, 3, 7, 14, 30, 60, 120]);
  p = grade(p, true, T);
  assert.equal(p.introduced, T);
  assert.deepEqual(p.history, [{ date: T, correct: true }]);
  const w = grade({ ...p, box: 4, introduced: '2026-11-01' }, false, T);
  assert.equal(w.box, 0);
  assert.equal(w.due, '2026-12-02');
  assert.equal(w.introduced, '2026-11-01');
  assert.equal(orig, JSON.stringify(mk('a')));
});

test('buildSession: due first (oldest first), new limited by daily quota and session size', () => {
  const ps = [
    mk('new-mistake-old', { severity: 'mistake', endTime: 5 }),
    mk('new-blunder', { severity: 'blunder', endTime: 1 }),
    mk('new-mistake-new', { severity: 'mistake', endTime: 9 }),
    mk('due-late', { introduced: '2026-11-01', due: '2026-11-30' }),
    mk('due-early', { introduced: '2026-11-01', due: '2026-11-20' }),
    mk('future', { introduced: '2026-11-01', due: '2026-12-05' }),
    mk('today-done', { introduced: T, due: '2026-12-02' })
  ];
  const ids = (s) => buildSession(ps, s, T).map((p) => p.id);
  assert.deepEqual(ids({ dailyNewPuzzles: 10, sessionSize: 15 }),
    ['due-early', 'due-late', 'new-blunder', 'new-mistake-new', 'new-mistake-old']);
  assert.deepEqual(ids({ dailyNewPuzzles: 2, sessionSize: 15 }), ['due-early', 'due-late', 'new-blunder']);
  assert.deepEqual(ids({ dailyNewPuzzles: 10, sessionSize: 3 }), ['due-early', 'due-late', 'new-blunder']);
  ps.push(mk('fork', { category: 'allowedFork', introduced: '2026-11-01', due: T }));
  assert.deepEqual(buildSession(ps, { dailyNewPuzzles: 10, sessionSize: 15 }, T, { category: 'allowedFork' }).map((p) => p.id), ['fork']);
});

test('stats: counts, streak, per-category', () => {
  const h = (date, correct = true) => ({ date, correct });
  const ps = [
    mk('a', { introduced: '2026-11-29', box: 6, due: '2027-03-01', history: [h('2026-11-29'), h(T)] }),
    mk('b', { introduced: '2026-11-30', due: T, category: 'allowedFork', history: [h('2026-11-30', false), h(T, false)] }),
    mk('c')
  ];
  const s = stats(ps, T);
  assert.equal(s.dueToday, 1);
  assert.equal(s.newAvailable, 1);
  assert.equal(s.solvedToday, 2);
  assert.equal(s.correctToday, 1);
  assert.equal(s.streakDays, 3);
  assert.equal(s.mastered, 1);
  assert.equal(s.total, 3);
  assert.deepEqual(s.byCategory.hungPiece, { total: 2, mastered: 1, accuracy: 100 });
  assert.equal(s.byCategory.allowedFork.accuracy, 0);
  // Streak survives until the end of today even without an attempt yet.
  assert.equal(stats(ps, '2026-12-02').streakDays, 3);
  assert.equal(stats(ps, '2026-12-03').streakDays, 0);
});
