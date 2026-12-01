// Turns analyzed mistakes into spaced-repetition puzzles (see ARCHITECTURE.md "Puzzle").
const PUZZLE_SEVERITIES = new Set(['blunder', 'mistake']);

export function today(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Puzzle.color is the side to move (= the user's color): 'w' | 'b'.
export function puzzlesFromAnalysis(game, detail) {
  return detail.plies
    .filter((p) => p.mistake && PUZZLE_SEVERITIES.has(p.mistake.severity) && p.mistake.solutions.length)
    .map((p) => ({
      id: `${game.id}-${p.ply}`,
      gameId: game.id,
      ply: p.ply,
      fen: p.fenBefore,
      color: p.color,
      solutions: p.mistake.solutions,
      solutionPv: p.mistake.solutionPv,
      category: p.mistake.category,
      severity: p.mistake.severity,
      playedSan: p.san,
      bestSan: p.best.san,
      opponent: game.opponent,
      endTime: game.endTime,
      box: 0,
      due: today(),
      introduced: null,
      history: []
    }));
}
