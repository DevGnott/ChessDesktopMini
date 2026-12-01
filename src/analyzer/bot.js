// Bot opponent: strength levels for Stockfish, an opening book, and move choice. Pure (no DOM, no
// engine) so it can be tested in Node; views/play.js runs the engine.

// Below ~1350 Stockfish's own UCI_Elo can't go, so weaker levels pick from the top engine moves
// with a softmax over centipawn loss (temp) plus an occasional random move (blunder).
// ponytail: Elo labels are rough estimates, calibrate temp/blunder from real games if they feel off.
export const LEVELS = [
  { elo: 400, depth: 1, multiPv: 12, temp: 350, blunder: 0.22 },
  { elo: 600, depth: 2, multiPv: 10, temp: 220, blunder: 0.13 },
  { elo: 800, depth: 3, multiPv: 8, temp: 140, blunder: 0.07 },
  { elo: 1000, depth: 5, multiPv: 6, temp: 85, blunder: 0.035 },
  { elo: 1200, depth: 7, multiPv: 5, temp: 50, blunder: 0.015 },
  { elo: 1400, limit: 1400, movetime: 400 },
  { elo: 1700, limit: 1700, movetime: 500 },
  { elo: 2000, limit: 2000, movetime: 600 },
  { elo: 2500, limit: 2500, movetime: 800 },
  { elo: 3000, depth: 16, max: true }
];

// UCI search request for a level (options are re-sent every search, so nothing leaks between levels).
export function engineRequest(level) {
  if (level.limit) {
    return { movetime: level.movetime, multiPv: 1, options: { UCI_LimitStrength: 'true', UCI_Elo: level.limit } };
  }
  return { depth: level.depth, multiPv: level.multiPv ?? 1, options: { UCI_LimitStrength: 'false' } };
}

// Level whose label is closest to the given rating (e.g. the user's rating + 100).
export function closestLevel(rating) {
  return LEVELS.reduce((best, level) => (Math.abs(level.elo - rating) < Math.abs(best.elo - rating) ? level : best));
}

// Side-to-move centipawns; mates map far beyond any cp score, sooner mates being better.
function toCp(score) {
  if (score?.mate !== undefined) return score.mate > 0 ? 100000 - score.mate : -100000 - score.mate;
  return score?.cp ?? 0;
}

// lines: engine MultiPV lines (scores from the bot's point of view). legal: all legal uci moves.
export function pickEngineMove(lines, level, legal, rng = Math.random) {
  if (level.blunder && legal.length && rng() < level.blunder) return legal[Math.floor(rng() * legal.length)];
  const scored = lines.filter((line) => line.pv?.length).map((line) => ({ uci: line.pv[0], cp: toCp(line.score) }));
  if (!scored.length) return legal[0] ?? null;
  if (!level.temp) return scored.reduce((a, b) => (b.cp > a.cp ? b : a)).uci;
  const best = Math.max(...scored.map((s) => s.cp));
  const weights = scored.map((s) => Math.exp(-Math.min(best - s.cp, 5000) / level.temp));
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (const [i, w] of weights.entries()) {
    r -= w;
    if (r <= 0) return scored[i].uci;
  }
  return scored[scored.length - 1].uci;
}

// side = the color the BOT plays in this opening. Lines are full SAN sequences (both sides), exactly as
// chess.js writes them (checked by test/bot.test.mjs).
export const OPENINGS = [
  {
    id: 'italian', side: 'w', name: { en: 'Italian Game', de: 'Italienische Partie' },
    lines: [
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5',
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6',
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3',
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O',
      'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 h3 Nf6 Nc3 O-O',
      'e4 e5 Nf3 d6 Bc4 Nf6 d3 Be7 O-O O-O',
      'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3'
    ]
  },
  {
    id: 'ruy', side: 'w', name: { en: 'Ruy Lopez', de: 'Spanische Partie' },
    lines: [
      'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3',
      'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8',
      'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4',
      'e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O'
    ]
  },
  {
    id: 'scotch', side: 'w', name: { en: 'Scotch Game', de: 'Schottische Partie' },
    lines: [
      'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4',
      'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4',
      'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nxd4 Qxd4 d6 Nc3 Nf6'
    ]
  },
  {
    id: 'vienna', side: 'w', name: { en: 'Vienna Game', de: 'Wiener Partie' },
    lines: [
      'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7',
      'e4 e5 Nc3 Nc6 Bc4 Nf6 d3 Bc5 f4 d6 Nf3',
      'e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4 Nf6'
    ]
  },
  {
    id: 'kingsgambit', side: 'w', name: { en: "King's Gambit", de: 'Königsgambit' },
    lines: [
      'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6',
      'e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1',
      'e4 e5 f4 d5 exd5 exf4 Nf3 Nf6 c4',
      'e4 e5 f4 Bc5 Nf3 d6 c3 Nf6 d4 exd4 cxd4 Bb4+'
    ]
  },
  {
    id: 'queensgambit', side: 'w', name: { en: "Queen's Gambit", de: 'Damengambit' },
    lines: [
      'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4',
      'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6',
      'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4',
      'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3',
      'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O'
    ]
  },
  {
    id: 'london', side: 'w', name: { en: 'London System', de: 'London-System' },
    lines: [
      'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3',
      'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3',
      'd4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nd2 e6 Ngf3 Bd6 Bg3',
      'd4 e6 Bf4 d5 e3 Nf6 Nf3 Bd6 Bg3 O-O Bd3'
    ]
  },
  {
    id: 'english', side: 'w', name: { en: 'English Opening', de: 'Englische Eröffnung' },
    lines: [
      'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7',
      'c4 Nf6 Nc3 e6 Nf3 d5 d4 Be7 Bg5',
      'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7'
    ]
  },
  {
    id: 'sicilian', side: 'b', name: { en: 'Sicilian Defence', de: 'Sizilianische Verteidigung' },
    lines: [
      'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6',
      'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6',
      'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O',
      'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 a6',
      'e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6',
      'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 f4 e6 Nf3 Nge7',
      'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6',
      'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6',
      'e4 c5 Bc4 e6 Nc3 a6 a4 Nc6 d3 Nge7'
    ]
  },
  {
    id: 'french', side: 'b', name: { en: 'French Defence', de: 'Französische Verteidigung' },
    lines: [
      'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5',
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4',
      'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6 O-O O-O',
      'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6',
      'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7',
      'e4 e6 Nf3 d5 Nc3 Nf6 e5 Nfd7 d4 c5',
      'e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6 Bg2 Be7'
    ]
  },
  {
    id: 'carokann', side: 'b', name: { en: 'Caro-Kann Defence', de: 'Caro-Kann-Verteidigung' },
    lines: [
      'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7',
      'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6',
      'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4',
      'e4 c6 Nc3 d5 Nf3 Bg4 h3 Bxf3 Qxf3 e6 d4 Nf6',
      'e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5 Ng3 Bg6',
      'e4 c6 Nf3 d5 exd5 cxd5 d4 Nc6 c3 Nf6',
      'e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nf6 d4 Nc6'
    ]
  },
  {
    id: 'scandinavian', side: 'b', name: { en: 'Scandinavian Defence', de: 'Skandinavische Verteidigung' },
    lines: [
      'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6',
      'e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 O-O O-O-O',
      'e4 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 O-O Nc6',
      'e4 d5 e5 Bf5 d4 e6 Nf3 c5 c3 Nc6',
      'e4 d5 Nc3 d4 Nce2 e5 Ng3 Be6'
    ]
  },
  {
    id: 'pirc', side: 'b', name: { en: 'Pirc Defence', de: 'Pirc-Verteidigung' },
    lines: [
      'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6',
      'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6',
      'e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 b5',
      'e4 d6 Nf3 Nf6 Nc3 g6 d4 Bg7'
    ]
  },
  {
    id: 'classicale5', side: 'b', name: { en: '1…e5 (classical)', de: '1…e5 (klassisch)' },
    lines: [
      'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O',
      'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6',
      'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6',
      'e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4',
      'e4 e5 Nc3 Nf6 Nf3 Nc6 Bb5 Bb4',
      'e4 e5 Bc4 Nf6 d3 Bc5 Nf3 d6',
      'e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6',
      'e4 e5 f4 exf4 Nf3 d6'
    ]
  },
  {
    id: 'qgd', side: 'b', name: { en: "Queen's Gambit Declined", de: 'Abgelehntes Damengambit' },
    lines: [
      'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6',
      'd4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4',
      'd4 d5 c4 e6 cxd5 exd5 Nc3 Nf6 Bg5 Be7 e3 O-O',
      'd4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O',
      'd4 d5 Bf4 Nf6 e3 e6 Nf3 Bd6 Bg3 O-O',
      'd4 d5 e3 Nf6 Bd3 e6 Nf3 c5 c3 Nc6'
    ]
  },
  {
    id: 'kingsindian', side: 'b', name: { en: "King's Indian Defence", de: 'Königsindische Verteidigung' },
    lines: [
      'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7',
      'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5',
      'd4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6 c4 Nbd7',
      'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 O-O Nbd7',
      'd4 Nf6 c4 g6 g3 Bg7 Bg2 O-O Nc3 d6 Nf3 Nbd7 O-O e5'
    ]
  },
  {
    id: 'dutch', side: 'b', name: { en: 'Dutch Defence', de: 'Holländische Verteidigung' },
    lines: [
      'd4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6',
      'd4 f5 c4 Nf6 Nc3 e6 Nf3 Be7 g3 O-O Bg2 d6',
      'd4 f5 Bg5 h6 Bh4 g5 Bg3 Nf6',
      'd4 f5 Nf3 Nf6 g3 e6 Bg2 Be7'
    ]
  }
];

export const openingById = (id) => OPENINGS.find((o) => o.id === id) ?? null;

// First move(s) the opening needs from the user when the bot plays Black (e.g. ['e4']), else [].
export function requiredFirstMoves(opening) {
  return opening?.side === 'b' ? [...new Set(opening.lines.map((line) => line.split(' ')[0]))] : [];
}

// Next book move for the bot given the game's SAN history, or null when out of book.
// A random matching line is chosen, so moves played in more lines are picked more often.
export function bookMove(opening, history, rng = Math.random) {
  if (!opening) return null;
  const n = history.length;
  const matches = opening.lines
    .map((line) => line.split(' '))
    .filter((moves) => moves.length > n && history.every((san, i) => moves[i] === san));
  return matches.length ? matches[Math.floor(rng() * matches.length)][n] : null;
}
