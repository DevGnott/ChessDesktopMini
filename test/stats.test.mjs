import test from 'node:test';
import assert from 'node:assert/strict';
import { ratingSeries, goalStats, trends, leaks, weeklyFocus, openingStats, timeStats, byColor } from '../src/analyzer/stats.js';

const NOW = Date.parse('2026-12-01T12:00:00Z');
const day = (n) => NOW / 1000 - n * 86400;
let seq = 0;
const game = (o = {}) => ({
  id: `g${++seq}`, timeClass: 'rapid', rated: true, color: 'white', result: 'win', resultDetail: 'win',
  myRating: 700, oppRating: 700, opponent: 'x', endTime: day(1), opening: 'Italian Game', openingFamily: 'Italian Game', summary: null, ...o
});
const summary = (list, accuracy = 60, blunders = 0) => ({ accuracy, blunders, mistakes: 0, inaccuracies: 0, mistakeList: list });
const m = (category, severity = 'blunder', extra = {}) => ({ ply: 10, severity, category, phase: 'middlegame', timeTrouble: false, ...extra });

test('rating series filters rated + class and sorts ascending', () => {
  const s = ratingSeries([game({ endTime: day(1), myRating: 710 }), game({ endTime: day(5), myRating: 700 }), game({ rated: false }), game({ timeClass: 'blitz' })], 'rapid');
  assert.deepEqual(s.map((p) => p.rating), [700, 710]);
});

test('goal math: points, days, needed pace, trend, status', () => {
  const series = ratingSeries([game({ endTime: day(40), myRating: 700 }), game({ endTime: day(1), myRating: 730 })], 'rapid');
  const g = goalStats(series, { targetRating: 1300, targetDate: '2027-12-31' }, NOW);
  assert.equal(g.pointsLeft, 570);
  assert.equal(g.daysLeft, 396);
  assert.ok(Math.abs(g.neededPerMonth - 570 / (396 / 30.44)) < 1e-9);
  assert.equal(g.trend30, 30);
  assert.equal(g.status, 'behind');
  assert.equal(goalStats(series, { targetRating: 800, targetDate: '2027-12-31' }, NOW).status, 'onTrack');
  assert.equal(goalStats(series, { targetRating: 1300, targetDate: '2026-12-31' }, NOW).status, 'behind');
  assert.equal(goalStats(series, { targetRating: 700, targetDate: '2027-12-31' }, NOW).status, 'reached');
  assert.equal(goalStats([], { targetRating: 1300, targetDate: '2027-12-31' }, NOW).status, 'unknown');
});

test('trends compare last 20 analyzed with the previous 20', () => {
  const games = [];
  for (let i = 0; i < 40; i++) games.push(game({ endTime: day(i + 1), summary: summary([], i < 20 ? 70 : 60, i < 20 ? 1 : 2) }));
  const t = trends(games);
  assert.equal(t.accuracyDelta, 10);
  assert.equal(t.blundersDelta, -1);
  assert.equal(trends([game({ summary: summary([]) })]).accuracyDelta, null);
});

test('leaks count blunders+mistakes only', () => {
  const l = leaks([game({ summary: summary([m('hungPiece'), m('hungPiece', 'mistake'), m('positional', 'inaccuracy'), m('allowedFork')]) })]);
  assert.equal(l.total, 3);
  assert.equal(l.items[0].category, 'hungPiece');
  assert.ok(Math.abs(l.items[0].pct - 2 / 3) < 1e-9);
});

test('weekly focus: weighted top category', () => {
  const games = [game({ summary: summary([m('hungPiece', 'mistake'), m('hungPiece', 'mistake'), m('allowedFork')]) })];
  const f = weeklyFocus(games);
  assert.equal(f.kind, 'category');
  assert.equal(f.category, 'hungPiece'); // 4 vs 3
  assert.equal(f.catMistakes, 2);
  assert.equal(weeklyFocus([game()]), null);
});

test('weekly focus: time management wins on timeouts or time-trouble blunders', () => {
  const s = summary([m('hungPiece'), m('hungPiece')]);
  const timeouts = [game({ result: 'loss', resultDetail: 'timeout', summary: s }), game({ result: 'loss', resultDetail: 'timeout' }), ...Array.from({ length: 6 }, () => game())];
  assert.equal(weeklyFocus(timeouts).kind, 'time');
  const trouble = [game({ summary: summary([m('hungPiece', 'blunder', { timeTrouble: true }), m('hungPiece'), m('hungPiece')]) })];
  assert.equal(weeklyFocus(trouble).kind, 'time');
  const fine = [game({ result: 'loss', resultDetail: 'resigned', summary: s })];
  assert.equal(weeklyFocus(fine).kind, 'category');
});

test('time stats and colors', () => {
  const games = [game({ result: 'loss', resultDetail: 'timeout' }), game({ result: 'loss', resultDetail: 'resigned', color: 'black' }), game()];
  assert.equal(timeStats(games).timeoutLossShare, 0.5);
  const c = byColor(games);
  assert.equal(c.white.games, 2);
  assert.equal(c.black.scorePct, 0);
});

test('openings: score, first mistake, flags, grouping', () => {
  const lose = (ply, category) => game({ result: 'loss', openingFamily: 'Scotch', opening: 'Scotch Game', summary: summary([m(category, 'blunder', { ply }), m('positional', 'mistake', { ply: ply + 20 })]) });
  const games = [lose(13, 'hungPiece'), lose(15, 'hungPiece'), lose(9, 'allowedFork'), game({ color: 'black', openingFamily: 'Caro-Kann', opening: 'Caro-Kann Defense' })];
  const o = openingStats(games);
  assert.equal(o.white.length, 1);
  assert.equal(o.black[0].name, 'Caro-Kann');
  const s = o.white[0];
  assert.equal(s.games, 3);
  assert.equal(s.scorePct, 0);
  assert.equal(s.problem, true);
  assert.equal(s.avgFirstMistakeMove, (7 + 8 + 5) / 3);
  assert.equal(s.earlyTrouble, true);
  assert.equal(s.firstMistakeCategory, 'hungPiece');
  assert.equal(s.list[0].firstMistakePly !== null, true);
  assert.equal(o.black[0].avgFirstMistakeMove, null);
  assert.equal(o.black[0].problem, false);
});
