// Pure aggregation for the Progress and Openings views (no DOM, importable in Node).
const DAY = 86400;
const WEIGHT = { blunder: 3, mistake: 2, inaccuracy: 0.5 };
const WINDOW = { leaks: 30, focus: 20, trend: 20 };
const FOCUS = { timeoutLossShare: 0.2, timeTroubleBlunderShare: 0.3, minTimeouts: 2, minBlunders: 3 };

const avg = (values) => {
  const v = values.filter((x) => typeof x === 'number' && Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};
const byEndDesc = (a, b) => b.endTime - a.endTime;
const analyzedGames = (games) => games.filter((g) => g.summary).sort(byEndDesc);
const isError = (m) => m.severity === 'blunder' || m.severity === 'mistake';
const score = (w, d, n) => (n ? (w + d / 2) / n : null);

export function ratingSeries(games, timeClass) {
  return games
    .filter((g) => g.rated && g.timeClass === timeClass && Number.isFinite(g.myRating))
    .sort((a, b) => a.endTime - b.endTime)
    .map((g) => ({ id: g.id, time: g.endTime, rating: g.myRating, opponent: g.opponent, oppRating: g.oppRating, result: g.result }));
}

export function timeClassesWithGames(games) {
  const counts = {};
  for (const g of games) if (g.rated && Number.isFinite(g.myRating)) counts[g.timeClass] = (counts[g.timeClass] || 0) + 1;
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
}

export function goalStats(series, { targetRating, targetDate }, nowMs = Date.now()) {
  const now = nowMs / 1000;
  const target = Number(targetRating) || null;
  const end = Date.parse(`${targetDate}T23:59:59`);
  const daysLeft = Number.isFinite(end) ? Math.max(0, Math.ceil((end / 1000 - now) / DAY)) : null;
  const current = series.length ? series[series.length - 1].rating : null;
  let trend30 = null;
  if (series.length > 1) {
    const before = series.filter((p) => p.time <= now - 30 * DAY);
    const inWindow = series.filter((p) => p.time > now - 30 * DAY);
    const base = before.length ? before[before.length - 1] : inWindow[0];
    trend30 = current - base.rating;
  }
  const pointsLeft = target && current !== null ? Math.max(0, target - current) : null;
  const neededPerMonth = pointsLeft !== null && daysLeft ? pointsLeft / (daysLeft / 30.44) : null;
  let status = 'unknown';
  if (pointsLeft === 0) status = 'reached';
  else if (neededPerMonth !== null && trend30 !== null) status = trend30 >= neededPerMonth ? 'onTrack' : 'behind';
  return { current, target, targetDate, pointsLeft, daysLeft, neededPerMonth, trend30, status };
}

// Games in the last `days` days (by endTime).
export const lastDays = (games, days, nowMs = Date.now()) => games.filter((g) => g.endTime > nowMs / 1000 - days * DAY);

export function recentStats(games, nowMs = Date.now()) {
  const recent = lastDays(games, 30, nowMs);
  const w = recent.filter((g) => g.result === 'win').length;
  const d = recent.filter((g) => g.result === 'draw').length;
  return { games: recent.length, scorePct: score(w, d, recent.length) };
}

export function trends(games) {
  const list = analyzedGames(games);
  const cur = list.slice(0, WINDOW.trend);
  const prev = list.slice(WINDOW.trend, WINDOW.trend * 2);
  const stat = (set) => ({
    accuracy: avg(set.map((g) => g.summary.accuracy)),
    blundersPerGame: avg(set.map((g) => g.summary.blunders))
  });
  const a = stat(cur);
  const b = stat(prev);
  const diff = (x, y) => (x !== null && y !== null ? x - y : null);
  return {
    analyzed: list.length, current: a, previous: prev.length ? b : null,
    accuracyDelta: diff(a.accuracy, b.accuracy), blundersDelta: diff(a.blundersPerGame, b.blundersPerGame)
  };
}

const errorsOf = (list) => list.flatMap((g) => g.summary.mistakeList.filter(isError));

export function leaks(games) {
  const list = analyzedGames(games).slice(0, WINDOW.leaks);
  const errors = errorsOf(list);
  const counts = {};
  for (const m of errors) counts[m.category] = (counts[m.category] || 0) + 1;
  const items = Object.entries(counts)
    .map(([category, count]) => ({ category, count, pct: count / errors.length }))
    .sort((a, b) => b.count - a.count);
  return { games: list.length, total: errors.length, items };
}

export function phases(games) {
  const list = analyzedGames(games).slice(0, WINDOW.leaks);
  const errors = errorsOf(list);
  const out = {};
  for (const phase of ['opening', 'middlegame', 'endgame']) {
    const count = errors.filter((m) => m.phase === phase).length;
    out[phase] = { count, perGame: list.length ? count / list.length : null };
  }
  return { games: list.length, ...out };
}

export function timeStats(games) {
  const recent = [...games].sort(byEndDesc).slice(0, WINDOW.leaks);
  const losses = recent.filter((g) => g.result === 'loss');
  const timeouts = losses.filter((g) => g.resultDetail === 'timeout').length;
  const errors = errorsOf(analyzedGames(games).slice(0, WINDOW.leaks));
  const troubled = errors.filter((m) => m.timeTrouble).length;
  return {
    losses: losses.length, timeouts, timeoutLossShare: losses.length ? timeouts / losses.length : null,
    errors: errors.length, troubled, troubleShare: errors.length ? troubled / errors.length : null
  };
}

export function byColor(games) {
  const out = {};
  for (const color of ['white', 'black']) {
    const set = games.filter((g) => g.color === color);
    const w = set.filter((g) => g.result === 'win').length;
    const d = set.filter((g) => g.result === 'draw').length;
    out[color] = { games: set.length, win: w, draw: d, loss: set.length - w - d, scorePct: score(w, d, set.length) };
  }
  return out;
}

// What to work on this week: weighted category over the last 20 analyzed games,
// or time management if timeouts / time-trouble blunders dominate.
export function weeklyFocus(games) {
  const list = analyzedGames(games).slice(0, WINDOW.focus);
  if (!list.length) return null;
  const all = list.flatMap((g) => g.summary.mistakeList);
  const recent = [...games].sort(byEndDesc).slice(0, WINDOW.focus);
  const losses = recent.filter((g) => g.result === 'loss');
  const timeouts = losses.filter((g) => g.resultDetail === 'timeout').length;
  const blunders = all.filter((m) => m.severity === 'blunder');
  const troubleBlunders = blunders.filter((m) => m.timeTrouble).length;
  const base = { games: list.length, losses: losses.length, timeouts, blunders: blunders.length, troubleBlunders };

  if (
    (timeouts >= FOCUS.minTimeouts && timeouts / losses.length >= FOCUS.timeoutLossShare) ||
    (blunders.length >= FOCUS.minBlunders && troubleBlunders / blunders.length >= FOCUS.timeTroubleBlunderShare)
  ) return { kind: 'time', category: null, ...base };

  const weights = {};
  for (const m of all) weights[m.category] = (weights[m.category] || 0) + (WEIGHT[m.severity] || 0);
  const top = Object.entries(weights).sort((a, b) => b[1] - a[1])[0];
  if (!top) return null;
  const inCat = (m) => m.category === top[0];
  return {
    kind: 'category', category: top[0], ...base,
    catBlunders: blunders.filter(inCat).length,
    mistakes: all.filter((m) => m.severity === 'mistake').length,
    catMistakes: all.filter((m) => m.severity === 'mistake' && inCat(m)).length
  };
}

// ---- openings ----

function group(games) {
  const w = games.filter((g) => g.result === 'win').length;
  const d = games.filter((g) => g.result === 'draw').length;
  const analyzed = games.filter((g) => g.summary);
  const rows = games.map((g) => {
    const first = g.summary?.mistakeList.filter(isError).sort((a, b) => a.ply - b.ply)[0] ?? null;
    return { id: g.id, endTime: g.endTime, opponent: g.opponent, result: g.result, analyzed: !!g.summary, firstMistakePly: first?.ply ?? null, category: first?.category ?? null };
  }).sort(byEndDesc);
  const firsts = rows.filter((r) => r.firstMistakePly !== null);
  const cats = {};
  for (const r of firsts) cats[r.category] = (cats[r.category] || 0) + 1;
  const avgFirst = avg(firsts.map((r) => Math.ceil(r.firstMistakePly / 2)));
  const scorePct = score(w, d, games.length);
  return {
    games: games.length, win: w, draw: d, loss: games.length - w - d, scorePct,
    analyzed: analyzed.length,
    avgAccuracy: avg(analyzed.map((g) => g.summary.accuracy)),
    avgFirstMistakeMove: avgFirst,
    firstMistakeCategory: Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    problem: games.length >= 3 && scorePct < 0.4,
    earlyTrouble: avgFirst !== null && avgFirst <= 10,
    list: rows
  };
}

export function openingStats(games) {
  const out = {};
  for (const color of ['white', 'black']) {
    const families = new Map();
    for (const g of games.filter((x) => x.color === color)) {
      const family = g.openingFamily || g.opening || '';
      if (!families.has(family)) families.set(family, []);
      families.get(family).push(g);
    }
    out[color] = [...families].map(([name, list]) => {
      const sub = new Map();
      for (const g of list) {
        const key = g.opening || '';
        if (!sub.has(key)) sub.set(key, []);
        sub.get(key).push(g);
      }
      return {
        name, ...group(list),
        openings: [...sub].map(([n, l]) => ({ name: n, ...group(l) })).sort((a, b) => b.games - a.games)
      };
    }).sort((a, b) => b.games - a.games);
  }
  return out;
}
