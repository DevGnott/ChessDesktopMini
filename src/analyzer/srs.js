// Leitner spaced repetition for puzzles (pure, no DOM). Dates are local 'YYYY-MM-DD' strings.
import { today as formatDate } from './puzzles.js';

export const MASTERED_BOX = 6;
// Days until the next review after a correct answer, indexed by the box the puzzle was in.
export const INTERVALS = [1, 3, 7, 14, 30, 60, 120];

export function addDays(date, days) {
  const [y, m, d] = date.split('-').map(Number);
  return formatDate(new Date(y, m - 1, d + days));
}

export function grade(puzzle, correct, today) {
  const box = correct ? Math.min(MASTERED_BOX, puzzle.box + 1) : 0;
  const days = correct ? INTERVALS[Math.min(MASTERED_BOX, puzzle.box)] : 1;
  return {
    ...puzzle,
    box,
    due: addDays(today, days),
    introduced: puzzle.introduced ?? today,
    history: [...puzzle.history, { date: today, correct }]
  };
}

export function buildSession(puzzles, settings, today, { category } = {}) {
  const introducedToday = puzzles.filter((p) => p.introduced === today).length;
  const pool = category ? puzzles.filter((p) => p.category === category) : puzzles;
  const due = pool
    .filter((p) => p.introduced && p.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due));
  const rank = (p) => (p.severity === 'blunder' ? 0 : 1);
  const fresh = pool
    .filter((p) => !p.introduced)
    .sort((a, b) => rank(a) - rank(b) || b.endTime - a.endTime || a.ply - b.ply)
    .slice(0, Math.max(0, settings.dailyNewPuzzles - introducedToday));
  return [...due, ...fresh].slice(0, settings.sessionSize);
}

export function stats(puzzles, today) {
  const days = new Set();
  let solvedToday = 0;
  let correctToday = 0;
  const byCategory = {};
  const attempts = {};
  for (const p of puzzles) {
    const c = (byCategory[p.category] ??= { total: 0, mastered: 0, accuracy: null });
    c.total += 1;
    if (p.box >= MASTERED_BOX) c.mastered += 1;
    const a = (attempts[p.category] ??= { n: 0, ok: 0 });
    for (const h of p.history) {
      days.add(h.date);
      a.n += 1;
      if (h.correct) a.ok += 1;
      if (h.date === today) {
        solvedToday += 1;
        if (h.correct) correctToday += 1;
      }
    }
  }
  for (const [cat, a] of Object.entries(attempts)) {
    if (a.n) byCategory[cat].accuracy = Math.round((a.ok / a.n) * 100);
  }
  let streakDays = 0;
  let day = days.has(today) ? today : addDays(today, -1);
  while (days.has(day)) {
    streakDays += 1;
    day = addDays(day, -1);
  }
  return {
    dueToday: puzzles.filter((p) => p.introduced && p.due <= today).length,
    newAvailable: puzzles.filter((p) => !p.introduced).length,
    solvedToday,
    correctToday,
    streakDays,
    mastered: puzzles.filter((p) => p.box >= MASTERED_BOX).length,
    total: puzzles.length,
    byCategory
  };
}
