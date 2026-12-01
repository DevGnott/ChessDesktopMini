// Game analysis pipeline (pure apart from the queue's use of window.trainerApi) + background queue.
import { Chess } from 'chess.js';
import {
  winPercent, gameAccuracy, severity, phaseOf, parseClocks, baseSeconds, incrementSeconds,
  isTimeTrouble, scoreFromUci
} from './lib/chessmath.js';
import { classifyMistake, solutionsFrom } from './lib/classify.js';
import { puzzlesFromAnalysis } from './puzzles.js';

// 2: Lichess-style game accuracy (was a plain average of move accuracies).
const SUMMARY_VERSION = 2;

// Recomputes summaries of games analyzed with an older version from their stored plies (no engine
// needed). Returns how many games changed.
export async function upgradeSummaries(api) {
  let changed = 0;
  for (const game of await api.listGames()) {
    if (!game.summary || game.summary.version >= SUMMARY_VERSION) continue;
    const detail = await api.getAnalysis(game.id);
    if (!detail?.plies?.length) continue;
    const accuracy = gameAccuracy(detail.plies, game.color === 'black' ? 'b' : 'w');
    if (await api.saveAnalysis(game.id, { ...game.summary, version: SUMMARY_VERSION, accuracy }, detail)) changed += 1;
  }
  return changed;
}

export const DEPTHS = { fast: 10, normal: 13, deep: 16 };
const RECHECK_EXTRA_DEPTH = 3;
const RECHECK_LINES = 3;

const stopped = () => Object.assign(new Error('Analysis stopped'), { code: 'STOPPED' });
const uciOf = (m) => m.from + m.to + (m.promotion || '');

// Exact scores for finished positions, so the engine never sees them. Scores are White POV.
function terminalScore(chess) {
  if (chess.isCheckmate()) return scoreFromUci({ mate: 0 }, chess.turn());
  // Not isGameOver(): on a bare FEN it would also call 50-move/threefold draws.
  if (chess.isStalemate() || chess.isInsufficientMaterial()) return { cp: 0 };
  return null;
}

// engine.analyze() → { score (White POV), pv, bestmove } for a position.
async function evaluate(engine, fen, opts) {
  const chess = new Chess(fen);
  const exact = terminalScore(chess);
  if (exact) return { score: exact, pv: [], bestmove: null, lines: [] };
  const { lines, bestmove } = await engine.analyze(fen, opts);
  if (!lines.length) throw new Error(`Engine returned no evaluation for ${fen}`);
  const scored = lines.map((l) => ({ score: scoreFromUci(l, chess.turn()), pv: l.pv }));
  return { score: scored[0].score, pv: scored[0].pv, bestmove: bestmove || scored[0].pv[0], lines: scored };
}

function sanOf(fen, uci) {
  if (!uci) return null;
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return m.san;
  } catch {
    return null;
  }
}

export async function analyzeGame(game, { engine, depth = 13, onProgress = () => {}, isStopped = () => false }) {
  const chess = new Chess();
  chess.loadPgn(game.pgn);
  const moves = chess.history({ verbose: true });
  if (!moves.length) throw new Error('Game has no moves');

  const fens = [moves[0].before, ...moves.map((m) => m.after)];
  const evals = [];
  for (const [i, fen] of fens.entries()) {
    if (isStopped()) throw stopped();
    evals.push(await evaluate(engine, fen, { depth, multiPv: 1 }));
    onProgress({ done: i + 1, total: fens.length });
  }

  const me = game.color === 'black' ? 'b' : 'w';
  const clocks = parseClocks(game.pgn);
  const base = baseSeconds(game.timeControl);
  const inc = incrementSeconds(game.timeControl);
  const plies = [];

  for (const [i, m] of moves.entries()) {
    if (isStopped()) throw stopped();
    const ply = i + 1;
    const before = evals[i];
    const after = evals[i + 1];
    const uci = uciOf(m);
    const winBefore = winPercent(before.score, m.color);
    const winAfter = winPercent(after.score, m.color);
    const clock = clocks[i] ?? null;
    const prevOwn = i >= 2 ? clocks[i - 2] ?? null : base || null;
    const best = before.bestmove;

    let mistake = null;
    const drop = Math.max(0, winBefore - winAfter);
    const sev = severity(drop);
    if (m.color === me && sev && best !== uci) {
      const deep = await evaluate(engine, m.before, { depth: depth + RECHECK_EXTRA_DEPTH, multiPv: RECHECK_LINES });
      const solutions = solutionsFrom(deep.lines, m.color);
      if (solutions.length && !solutions.includes(uci)) {
        const { category, params } = classifyMistake({
          fenBefore: m.before,
          playedUci: uci,
          bestPv: deep.pv,
          bestScore: deep.score,
          replyPv: after.pv,
          replyScore: after.score
        });
        mistake = { severity: sev, drop: Math.round(drop * 10) / 10, category, params, solutions, solutionPv: deep.pv };
      }
    }

    plies.push({
      ply,
      san: m.san,
      uci,
      color: m.color,
      fenBefore: m.before,
      fenAfter: m.after,
      evalBefore: before.score,
      evalAfter: after.score,
      best: { uci: best, san: sanOf(m.before, best) },
      bestPv: before.pv,
      winBefore: Math.round(winBefore * 10) / 10,
      winAfter: Math.round(winAfter * 10) / 10,
      clock,
      timeSpent: clock !== null && prevOwn !== null ? Math.max(0, Math.round((prevOwn - clock + inc) * 10) / 10) : null,
      phase: phaseOf(m.before, ply),
      mistake
    });
  }

  const mine = plies.filter((p) => p.color === me);
  const count = (s) => mine.filter((p) => p.mistake?.severity === s).length;
  const summary = {
    version: SUMMARY_VERSION,
    accuracy: gameAccuracy(plies, me),
    blunders: count('blunder'),
    mistakes: count('mistake'),
    inaccuracies: count('inaccuracy'),
    analyzedAt: Date.now(),
    mistakeList: mine.filter((p) => p.mistake).map((p) => ({
      ply: p.ply,
      severity: p.mistake.severity,
      category: p.mistake.category,
      phase: p.phase,
      timeTrouble: isTimeTrouble(p.clock, game.timeControl)
    }))
  };
  return { summary, detail: { version: 1, depth, plies } };
}

// ---- background queue (browser only: uses window.trainerApi and the shared engine) ----

function createQueue() {
  const listeners = new Set();
  let env = null; // { api, engine }
  let ids = [];
  let paused = false;
  let running = null; // { id, done, total }
  let epoch = 0; // bumped by clear(): the interrupted job must not be re-queued
  let looping = false; // set synchronously: `running` only becomes set after awaits
  let finishedCount = 0;
  let batchTotal = 0;
  let failed = new Set();

  function snapshot(extra = {}) {
    const pending = ids.length + (running ? 1 : 0) > 0;
    return {
      state: paused && pending ? 'paused' : running ? 'running' : 'idle',
      gameId: running?.id ?? null,
      done: running?.done ?? 0,
      total: running?.total ?? 0,
      queued: ids.length,
      queue: [...ids],
      index: finishedCount + 1,
      count: Math.max(batchTotal, finishedCount + ids.length + (running ? 1 : 0)),
      ...extra
    };
  }

  function emit(extra = {}) {
    const event = snapshot(extra);
    for (const cb of listeners) cb(event);
  }

  async function runOne(id) {
    const { api, engine } = env;
    const games = await api.listGames();
    const game = games.find((g) => g.id === id);
    if (!game) return;
    const settings = await api.getSettings();
    running = { id, done: 0, total: 0 };
    emit();
    const { summary, detail } = await analyzeGame(game, {
      engine,
      depth: DEPTHS[settings.depth] ?? DEPTHS.normal,
      isStopped: () => paused,
      onProgress: ({ done, total }) => {
        running = { id, done, total };
        emit();
      }
    });
    if (!(await api.saveAnalysis(id, summary, detail))) return; // game was reset meanwhile
    await api.mergePuzzles(puzzlesFromAnalysis(game, detail));
  }

  async function loop() {
    if (looping || !env) return;
    looping = true;
    try {
      await drain();
    } finally {
      looping = false;
    }
  }

  async function drain() {
    while (ids.length && !paused) {
      const id = ids.shift();
      const startEpoch = epoch;
      try {
        await runOne(id);
        finishedCount += 1;
        const done = running?.id;
        running = null;
        emit({ finished: done });
      } catch (error) {
        const wasRunning = running?.id === id;
        running = null;
        if (error.code === 'STOPPED') {
          if (wasRunning && epoch === startEpoch && !ids.includes(id)) ids.unshift(id); // retry from scratch on resume
          if (!paused) { setTimeout(loop, 1000); emit(); return; } // somebody else stopped the engine
        } else {
          console.error(`Analysis of ${id} failed`, error);
          failed.add(id);
          finishedCount += 1;
          emit({ failed: id });
        }
      }
    }
    running = null;
    if (!ids.length) { finishedCount = 0; batchTotal = 0; }
    emit();
  }

  return {
    init(environment) { env = environment; },
    snapshot,
    subscribe(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    // front: analyze these next (user asked for them explicitly).
    enqueue(gameIds, { front = false } = {}) {
      const fresh = gameIds.filter((id) => id !== running?.id && !ids.includes(id));
      if (!fresh.length) return;
      for (const id of fresh) failed.delete(id);
      ids = front ? [...fresh, ...ids] : [...ids, ...fresh];
      batchTotal += fresh.length;
      emit();
      loop();
    },
    // Queues every unanalyzed game, newest first (games.json is already sorted that way).
    async autoEnqueue() {
      if (!env) return;
      const settings = await env.api.getSettings();
      if (!settings.autoAnalyze) return;
      const games = await env.api.listGames();
      this.enqueue(games.filter((g) => !g.summary && !failed.has(g.id)).map((g) => g.id));
    },
    pause() {
      paused = true;
      env?.engine.stop();
      emit();
    },
    resume() {
      if (!paused) return;
      paused = false;
      emit();
      loop();
    },
    // Stop the current job and drop everything queued (before the data is reset).
    clear() {
      epoch += 1;
      ids = [];
      batchTotal = 0;
      finishedCount = 0;
      env?.engine.stop();
      emit();
    },
    isQueued: (id) => ids.includes(id) || running?.id === id
  };
}

export const analysisQueue = createQueue();
