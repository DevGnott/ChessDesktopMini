import { addStrings, getLanguage, t } from '../i18n.js';
import { categoryLabel, categoryTip } from '../explain.js';
import {
  ratingSeries, timeClassesWithGames, goalStats, recentStats, trends, leaks, phases, timeStats, byColor, weeklyFocus
} from '../stats.js';

addStrings({
  en: {
    'p.title': 'Progress', 'p.sub': 'Where you stand and what to work on',
    'p.empty.title': 'No games yet', 'p.empty.text': 'Import your chess.com games with the button at the top. Your rating curve, your typical mistakes and a weekly focus appear here.',
    'p.few': 'Analyze more games for reliable stats ({n}/{min}). Showing what is available so far.',
    'p.noAnalysis': 'None of your games is analyzed yet. Analysis starts automatically; you can also start it in Games.',
    'p.focus.eyebrow': 'Your focus this week', 'p.focus.title': 'Focus: {label}', 'p.focus.time': 'Time management',
    'p.focus.why': 'Why', 'p.focus.habit': 'The habit', 'p.focus.plan': 'This week',
    'p.why.cat.blunder': '{n} of your {total} blunders in your last {games} analyzed games were of this type ({label}).',
    'p.why.cat.mistake': '{n} of your {total} mistakes in your last {games} analyzed games were of this type ({label}).',
    'p.why.timeouts': 'You lost {n} of your last {total} losses on time.',
    'p.why.trouble': '{n} of your {total} blunders happened with little time left on the clock.',
    'p.tip.time': 'Play the first 10 moves quickly and keep time for the middlegame. When the clock drops below a minute, make safe moves instead of searching for the perfect one.',
    'p.plan.1': 'Daily: one training round (≈10 min) on this theme',
    'p.plan.2': 'Play 3+ rapid games and use the habit before every move',
    'p.plan.3': 'Review each lost game in the Trainer',
    'p.plan.time.1': 'Daily: one training round (≈10 min), no need to rush',
    'p.plan.time.2': 'Play 3+ rapid games and glance at your clock every 5 moves',
    'p.plan.time.3': 'Review each lost game in the Trainer and note where your time went',
    'p.focus.train': 'Train this', 'p.focus.trainTime': 'Open training',
    'p.focus.none': 'No blunders or mistakes found in your analyzed games so far. Keep playing and analyzing.',
    'p.kpi.rating': 'Rating', 'p.kpi.goal': 'Goal', 'p.kpi.games': 'Games, 30 days', 'p.kpi.score': 'Score, 30 days',
    'p.kpi.accuracy': 'Accuracy', 'p.kpi.blunders': 'Blunders per game',
    'p.kpi.noRated': 'No rated games', 'p.kpi.points30': '{d} points in 30 days', 'p.kpi.noTrend': 'Not enough games for a trend',
    'p.kpi.goalTo': '{n} points to go', 'p.kpi.goalDays': '{days} days left', 'p.kpi.goalNeed': 'needed ≈{need}/month',
    'p.kpi.goalPace': 'current {now}/month', 'p.kpi.last20': 'last 20 vs previous 20', 'p.kpi.last20only': 'last 20 analyzed games',
    'p.status.onTrack': 'On track', 'p.status.behind': 'Behind pace', 'p.status.reached': 'Reached!', 'p.status.unknown': 'No trend yet',
    'p.kpi.goalReached': 'Target {target} reached', 'p.kpi.goalPast': 'Target date passed',
    'p.chart.title': 'Rating', 'p.chart.alt': '{tc} rating from {from} to {to}', 'p.chart.empty': 'No rated {tc} games yet.',
    'p.range.3m': '3M', 'p.range.6m': '6M', 'p.range.1y': '1Y', 'p.range.all': 'All',
    'p.chart.target': 'Goal {n}', 'p.chart.targetUp': 'Goal {n} by {date} ↑', 'p.chart.pace': 'needed pace',
    'p.legend.rating': 'Your rating', 'p.legend.target': 'Goal', 'p.legend.pace': 'Pace needed to reach the goal',
    'p.tip.vs': 'vs {opp} ({r})', 'p.tc.rapid': 'Rapid', 'p.tc.blitz': 'Blitz', 'p.tc.bullet': 'Bullet', 'p.tc.daily': 'Daily',
    'p.leaks.title': 'Your biggest leaks', 'p.leaks.help': 'Blunders and mistakes by type, last {games} analyzed games.',
    'p.leaks.none': 'No blunders or mistakes found yet.', 'p.train': 'Train',
    'p.count': '{n} ({pct}%)',
    'p.phase.title': 'Where mistakes happen', 'p.phase.help': 'Blunders and mistakes per game, last {games} analyzed games.',
    'p.phase.opening': 'Opening', 'p.phase.middlegame': 'Middlegame', 'p.phase.endgame': 'Endgame',
    'p.phase.insight': 'Most of your mistakes happen in the {phase}.', 'p.phase.perGame': '{n} per game',
    'p.time.title': 'Time', 'p.time.help': 'Your last 30 games.',
    'p.time.timeouts': 'Losses on time', 'p.time.timeoutsSub': '{n} of {total} losses',
    'p.time.trouble': 'Errors in time trouble', 'p.time.troubleSub': '{n} of {total} blunders and mistakes',
    'p.time.ok': 'Time does not look like your main problem.', 'p.time.bad': 'Running low on time costs you points. Move faster early on.',
    'p.color.title': 'Results by color', 'p.color.games': '{n} games · {w}W {d}D {l}L',
    'p.white': 'White', 'p.black': 'Black', 'p.na': '–'
  },
  de: {
    'p.title': 'Fortschritt', 'p.sub': 'Wo du stehst und woran du arbeiten solltest',
    'p.empty.title': 'Noch keine Partien', 'p.empty.text': 'Importiere deine chess.com-Partien über den Button oben. Danach siehst du hier Wertungskurve, typische Fehler und deinen Wochenfokus.',
    'p.few': 'Analysiere mehr Partien für verlässliche Werte ({n}/{min}). Gezeigt wird, was bisher da ist.',
    'p.noAnalysis': 'Noch keine deiner Partien ist analysiert. Die Analyse startet automatisch; du kannst sie auch unter Partien starten.',
    'p.focus.eyebrow': 'Dein Fokus diese Woche', 'p.focus.title': 'Fokus: {label}', 'p.focus.time': 'Zeitmanagement',
    'p.focus.why': 'Warum', 'p.focus.habit': 'Die Gewohnheit', 'p.focus.plan': 'Diese Woche',
    'p.why.cat.blunder': '{n} von {total} Patzern in deinen letzten {games} analysierten Partien waren von dieser Art ({label}).',
    'p.why.cat.mistake': '{n} von {total} Fehlern in deinen letzten {games} analysierten Partien waren von dieser Art ({label}).',
    'p.why.timeouts': 'Du hast {n} deiner letzten {total} Niederlagen durch Zeitüberschreitung verloren.',
    'p.why.trouble': '{n} von {total} Patzern passierten mit wenig Restzeit.',
    'p.tip.time': 'Spiele die ersten 10 Züge zügig und spare Zeit für das Mittelspiel. Wenn die Uhr unter eine Minute fällt, spiele sichere Züge statt den perfekten zu suchen.',
    'p.plan.1': 'Täglich: eine Trainingsrunde (≈10 Min.) zu diesem Thema',
    'p.plan.2': 'Spiele 3+ Rapid-Partien und nutze die Gewohnheit vor jedem Zug',
    'p.plan.3': 'Geh jede verlorene Partie im Trainer durch',
    'p.plan.time.1': 'Täglich: eine Trainingsrunde (≈10 Min.), ohne Hektik',
    'p.plan.time.2': 'Spiele 3+ Rapid-Partien und schau alle 5 Züge auf die Uhr',
    'p.plan.time.3': 'Geh jede verlorene Partie im Trainer durch und achte darauf, wo die Zeit blieb',
    'p.focus.train': 'Das trainieren', 'p.focus.trainTime': 'Training öffnen',
    'p.focus.none': 'In deinen analysierten Partien wurden bisher keine Patzer oder Fehler gefunden. Spiele und analysiere weiter.',
    'p.kpi.rating': 'Wertung', 'p.kpi.goal': 'Ziel', 'p.kpi.games': 'Partien, 30 Tage', 'p.kpi.score': 'Punkte, 30 Tage',
    'p.kpi.accuracy': 'Genauigkeit', 'p.kpi.blunders': 'Patzer pro Partie',
    'p.kpi.noRated': 'Keine Wertungspartien', 'p.kpi.points30': '{d} Punkte in 30 Tagen', 'p.kpi.noTrend': 'Zu wenige Partien für einen Trend',
    'p.kpi.goalTo': '{n} Punkte offen', 'p.kpi.goalDays': 'noch {days} Tage', 'p.kpi.goalNeed': 'nötig ≈{need}/Monat',
    'p.kpi.goalPace': 'aktuell {now}/Monat', 'p.kpi.last20': 'letzte 20 vs. 20 davor', 'p.kpi.last20only': 'letzte 20 analysierte Partien',
    'p.status.onTrack': 'Im Plan', 'p.status.behind': 'Hinter dem Plan', 'p.status.reached': 'Erreicht!', 'p.status.unknown': 'Noch kein Trend',
    'p.kpi.goalReached': 'Ziel {target} erreicht', 'p.kpi.goalPast': 'Zieldatum überschritten',
    'p.chart.title': 'Wertung', 'p.chart.alt': '{tc}-Wertung von {from} bis {to}', 'p.chart.empty': 'Noch keine {tc}-Wertungspartien.',
    'p.range.3m': '3 M', 'p.range.6m': '6 M', 'p.range.1y': '1 J', 'p.range.all': 'Alle',
    'p.chart.target': 'Ziel {n}', 'p.chart.targetUp': 'Ziel {n} bis {date} ↑', 'p.chart.pace': 'nötiges Tempo',
    'p.legend.rating': 'Deine Wertung', 'p.legend.target': 'Ziel', 'p.legend.pace': 'Tempo, das für das Ziel nötig ist',
    'p.tip.vs': 'gegen {opp} ({r})', 'p.tc.rapid': 'Rapid', 'p.tc.blitz': 'Blitz', 'p.tc.bullet': 'Bullet', 'p.tc.daily': 'Fernschach',
    'p.leaks.title': 'Deine größten Lecks', 'p.leaks.help': 'Patzer und Fehler nach Art, letzte {games} analysierte Partien.',
    'p.leaks.none': 'Bisher keine Patzer oder Fehler gefunden.', 'p.train': 'Trainieren',
    'p.count': '{n} ({pct}%)',
    'p.phase.title': 'Wo Fehler passieren', 'p.phase.help': 'Patzer und Fehler pro Partie, letzte {games} analysierte Partien.',
    'p.phase.opening': 'Eröffnung', 'p.phase.middlegame': 'Mittelspiel', 'p.phase.endgame': 'Endspiel',
    'p.phase.insight': 'Die meisten deiner Fehler passieren im {phase}.', 'p.phase.perGame': '{n} pro Partie',
    'p.time.title': 'Zeit', 'p.time.help': 'Deine letzten 30 Partien.',
    'p.time.timeouts': 'Niederlagen auf Zeit', 'p.time.timeoutsSub': '{n} von {total} Niederlagen',
    'p.time.trouble': 'Fehler in Zeitnot', 'p.time.troubleSub': '{n} von {total} Patzern und Fehlern',
    'p.time.ok': 'Zeit scheint nicht dein Hauptproblem zu sein.', 'p.time.bad': 'Zeitnot kostet dich Punkte. Spiele früh schneller.',
    'p.color.title': 'Ergebnisse nach Farbe', 'p.color.games': '{n} Partien · {w} S {d} R {l} N',
    'p.white': 'Weiß', 'p.black': 'Schwarz', 'p.na': '–'
  }
});

const MIN_ANALYZED = 5;
const RANGES = { '3m': 90, '6m': 182, '1y': 365, all: Infinity };
const DAY = 86400;
const SVGNS = 'http://www.w3.org/2000/svg';
const state = { range: 'all', timeClass: null };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function svg(tag, attrs = {}, text) {
  const node = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}
export function ensureCss() {
  if (document.getElementById('progress-css')) return;
  const link = document.createElement('link');
  link.id = 'progress-css';
  link.rel = 'stylesheet';
  link.href = 'chessmini://app/views/progress.css';
  document.head.append(link);
}

const pct = (x) => Math.round(x * 100);
const num1 = (x) => (Math.round(x * 10) / 10).toLocaleString(getLanguage());
const signed = (x) => `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(Math.round(x))}`;
const fmtDate = (sec, opts = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(sec * 1000).toLocaleDateString(getLanguage(), opts);

// Colored arrow for a delta; goodWhenUp says which direction is an improvement.
function delta(value, goodWhenUp, format) {
  if (value === null || Math.abs(value) < 0.05) return el('span', 'pg-flat', '→');
  const good = (value > 0) === goodWhenUp;
  return el('span', good ? 'pg-good' : 'pg-bad', `${value > 0 ? '▲' : '▼'} ${format(Math.abs(value))}`);
}

function kpi(label, value, sub, wide) {
  const card = el('div', `card pg-kpi${wide ? ' pg-kpi-wide' : ''}`);
  const v = el('div', 'pg-kpi-value');
  v.append(value);
  const s = el('div', 'pg-kpi-sub');
  s.append(sub);
  card.append(el('h3', '', label), v, s);
  return card;
}

function wdlBar(win, draw, loss) {
  const total = win + draw + loss || 1;
  const bar = el('div', 'wdl');
  bar.title = `${win} / ${draw} / ${loss}`;
  for (const [cls, n] of [['w', win], ['d', draw], ['l', loss]]) {
    const part = el('span', cls);
    part.style.width = `${(n / total) * 100}%`;
    bar.append(part);
  }
  return bar;
}

// ---------------------------------------------------------------- focus

function focusCard(focus, navigate) {
  const card = el('section', 'card pg-focus');
  card.setAttribute('aria-labelledby', 'pg-focus-title');
  card.append(el('p', 'pg-eyebrow', t('p.focus.eyebrow')));
  if (!focus) {
    const h = el('h2', '', t('p.focus.eyebrow'));
    h.id = 'pg-focus-title';
    card.firstChild.remove();
    card.append(h, el('p', 'card-help', t('p.focus.none')));
    return card;
  }
  const isTime = focus.kind === 'time';
  const label = isTime ? t('p.focus.time') : categoryLabel(focus.category);
  const h = el('h2', '', t('p.focus.title', { label }));
  h.id = 'pg-focus-title';

  const why = [];
  if (isTime) {
    if (focus.timeouts && focus.timeouts / focus.losses >= 0.2) why.push(t('p.why.timeouts', { n: focus.timeouts, total: focus.losses }));
    if (focus.blunders && focus.troubleBlunders / focus.blunders >= 0.3) why.push(t('p.why.trouble', { n: focus.troubleBlunders, total: focus.blunders }));
  } else {
    const useBlunders = focus.blunders > 0;
    why.push(t(useBlunders ? 'p.why.cat.blunder' : 'p.why.cat.mistake', {
      n: useBlunders ? focus.catBlunders : focus.catMistakes, total: useBlunders ? focus.blunders : focus.mistakes,
      games: focus.games, label: label.toLowerCase()
    }));
  }

  const grid = el('div', 'pg-focus-grid');
  const habit = el('div');
  habit.append(el('h3', '', t('p.focus.habit')), el('p', 'pg-habit', isTime ? t('p.tip.time') : categoryTip(focus.category)));
  const plan = el('div');
  const list = el('ul', 'pg-plan');
  const prefix = isTime ? 'p.plan.time.' : 'p.plan.';
  for (const n of [1, 2, 3]) list.append(el('li', '', t(prefix + n)));
  plan.append(el('h3', '', t('p.focus.plan')), list);
  grid.append(habit, plan);

  const train = el('button', 'btn btn-primary', t(isTime ? 'p.focus.trainTime' : 'p.focus.train'));
  train.type = 'button';
  train.addEventListener('click', () => navigate('training', focus.category ? { category: focus.category } : {}));
  card.append(h, el('p', 'pg-why', why.join(' ')), grid, train);
  return card;
}

// ---------------------------------------------------------------- KPIs

function kpiRow({ series, goal, recent, tr, tc }) {
  const row = el('div', 'pg-kpis');

  const rating = el('span', '', goal.current !== null ? String(goal.current) : t('p.na'));
  row.append(kpi(`${t('p.kpi.rating')} · ${t(`p.tc.${tc}`)}`, rating,
    goal.trend30 !== null
      ? (() => { const s = el('span'); s.append(delta(goal.trend30, true, (x) => String(Math.round(x))), ` ${t('p.kpi.points30', { d: '' }).trim()}`); return s; })()
      : t(series.length ? 'p.kpi.noTrend' : 'p.kpi.noRated')));

  const status = el('span', `badge pg-status ${{ onTrack: 'badge-best', reached: 'badge-best', behind: 'badge-mistake', unknown: '' }[goal.status]}`, t(`p.status.${goal.status}`));
  const goalValue = el('span');
  const goalSub = el('span');
  if (goal.status === 'reached') {
    goalValue.append(t('p.kpi.goalReached', { target: goal.target }));
    goalValue.style.fontSize = '18px';
  } else if (goal.pointsLeft !== null) {
    goalValue.append(`${goal.target}`, status);
    const toGo = t('p.kpi.goalTo', { n: goal.pointsLeft });
    if (goal.daysLeft) {
      goalSub.append(el('div', '', `${toGo} · ${t('p.kpi.goalDays', { days: goal.daysLeft })}`));
      const need = t('p.kpi.goalNeed', { need: Math.round(goal.neededPerMonth) });
      goalSub.append(el('div', '', goal.trend30 !== null ? `${need} · ${t('p.kpi.goalPace', { now: signed(goal.trend30) })}` : need));
    } else {
      goalSub.append(el('div', '', toGo), el('div', '', t('p.kpi.goalPast')));
    }
  } else goalValue.append(t('p.na'));
  row.append(kpi(t('p.kpi.goal'), goalValue, goalSub));

  row.append(kpi(t('p.kpi.games'), String(recent.games), ''));
  row.append(kpi(t('p.kpi.score'), recent.scorePct === null ? t('p.na') : `${pct(recent.scorePct)}%`, ''));

  const acc = tr.current.accuracy;
  row.append(kpi(t('p.kpi.accuracy'), acc === null ? t('p.na') : `${Math.round(acc)}%`,
    tr.accuracyDelta !== null ? (() => { const s = el('span'); s.append(delta(tr.accuracyDelta, true, (x) => num1(x)), ` ${t('p.kpi.last20')}`); return s; })() : t('p.kpi.last20only')));
  const bpg = tr.current.blundersPerGame;
  row.append(kpi(t('p.kpi.blunders'), bpg === null ? t('p.na') : num1(bpg),
    tr.blundersDelta !== null ? (() => { const s = el('span'); s.append(delta(tr.blundersDelta, false, (x) => num1(x)), ` ${t('p.kpi.last20')}`); return s; })() : t('p.kpi.last20only')));
  return row;
}

// ---------------------------------------------------------------- chart

function niceTicks(lo, hi, count = 5) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  const ticks = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) ticks.push(v);
  return { ticks, step };
}

function monthTicks(t0, t1, maxCount) {
  const out = [];
  const d = new Date(t0 * 1000);
  d.setDate(1); d.setHours(0, 0, 0, 0);
  d.setMonth(d.getMonth() + 1);
  while (d.getTime() / 1000 <= t1) { out.push({ time: d.getTime() / 1000, month: d.getMonth(), year: d.getFullYear() }); d.setMonth(d.getMonth() + 1); }
  const every = Math.ceil(out.length / maxCount) || 1;
  return out.filter((_x, i) => i % every === 0);
}

function drawChart(host, series, goal, range, tc, nowSec) {
  host.replaceChildren();
  if (!series.length) { host.append(el('p', 'empty', t('p.chart.empty', { tc: t(`p.tc.${tc}`) }))); return; }

  const rangeSec = RANGES[range] * DAY;
  let pts = series.filter((p) => p.time >= nowSec - rangeSec);
  if (!pts.length) pts = series.slice(-1);
  const first = pts[0];
  const last = series[series.length - 1];
  const t0 = Math.max(nowSec - rangeSec, first.time) - 2 * DAY;
  const targetTime = goal.target && goal.daysLeft ? nowSec + goal.daysLeft * DAY : null;
  const span = Math.max(nowSec - t0, 14 * DAY);
  const t1 = nowSec + (targetTime ? Math.min(targetTime - nowSec, span * 0.5) : span * 0.03);

  const hasPace = targetTime && goal.target > last.rating;
  const paceAt = (time) => last.rating + ((goal.target - last.rating) * (time - last.time)) / (targetTime - last.time);
  let lo = Math.min(...pts.map((p) => p.rating));
  let hi = Math.max(...pts.map((p) => p.rating), hasPace ? paceAt(t1) : -Infinity);
  const pad = Math.max(20, (hi - lo) * 0.12);
  lo -= pad; hi += pad;
  const targetVisible = goal.target && goal.target >= lo && goal.target <= hi;

  const W = Math.max(320, host.clientWidth || 640);
  const H = 300;
  const m = { l: 44, r: 16, t: 14, b: 26 };
  const x = (time) => m.l + ((time - t0) / (t1 - t0)) * (W - m.l - m.r);
  const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);

  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img',
    'aria-label': t('p.chart.alt', { tc: t(`p.tc.${tc}`), from: `${first.rating} (${fmtDate(first.time)})`, to: `${last.rating} (${fmtDate(last.time)})` }) });
  const clipId = `pgclip${Math.floor(Math.random() * 1e6)}`;
  const clip = svg('clipPath', { id: clipId });
  clip.append(svg('rect', { x: m.l, y: m.t - 6, width: W - m.l - m.r, height: H - m.t - m.b + 6 }));
  s.append(clip);

  const { ticks } = niceTicks(lo, hi);
  for (const v of ticks) {
    s.append(svg('line', { class: 'pg-grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }));
    s.append(svg('text', { class: 'pg-axis-text', x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, String(v)));
  }
  const months = monthTicks(t0, t1, Math.floor((W - m.l - m.r) / 70));
  months.forEach((mt, i) => {
    const label = new Date(mt.time * 1000).toLocaleDateString(getLanguage(), { month: 'short', ...(mt.month === 0 || i === 0 ? { year: '2-digit' } : {}) });
    s.append(svg('line', { class: 'pg-grid', x1: x(mt.time), x2: x(mt.time), y1: H - m.b, y2: H - m.b + 4 }));
    s.append(svg('text', { class: 'pg-axis-text', x: x(mt.time), y: H - 6, 'text-anchor': 'middle' }, label));
  });

  const g = svg('g', { 'clip-path': `url(#${clipId})` });
  if (targetVisible) {
    g.append(svg('line', { class: 'pg-target', x1: m.l, x2: W - m.r, y1: y(goal.target), y2: y(goal.target) }));
  }
  if (hasPace) {
    const end = Math.min(t1, targetTime);
    g.append(svg('path', { class: 'pg-pace', d: `M${x(last.time)},${y(last.rating)} L${x(end)},${y(paceAt(end))}` }));
  }
  if (targetTime && targetTime <= t1) g.append(svg('line', { class: 'pg-datemark', x1: x(targetTime), x2: x(targetTime), y1: m.t, y2: H - m.b }));
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.time).toFixed(1)},${y(p.rating).toFixed(1)}`).join(' ');
  g.append(svg('path', { class: 'pg-area', d: `${path} L${x(pts[pts.length - 1].time)},${H - m.b} L${x(first.time)},${H - m.b} Z` }));
  g.append(svg('path', { class: 'pg-line', d: path }));
  if (pts.length <= 60) for (const p of pts) g.append(svg('circle', { class: 'pg-dot', cx: x(p.time), cy: y(p.rating), r: 2.5 }));
  s.append(g);

  if (goal.target) {
    const label = targetVisible
      ? t('p.chart.target', { n: goal.target })
      : t('p.chart.targetUp', { n: goal.target, date: fmtDate(Date.parse(`${goal.targetDate}T12:00:00`) / 1000, { month: 'short', year: 'numeric' }) });
    s.append(svg('text', { class: 'pg-target-text', x: m.l + 8, y: (targetVisible ? y(goal.target) : m.t) + (targetVisible ? -6 : 10), 'text-anchor': 'start' }, label));
  }
  if (hasPace) {
    const end = Math.min(t1, targetTime);
    s.append(svg('text', { class: 'pg-pace-text', x: x(end) - 26, y: y(paceAt(end)) - 2, 'text-anchor': 'end' }, t('p.chart.pace')));
  }

  // hover
  const cursor = svg('line', { class: 'pg-cursor', y1: m.t, y2: H - m.b, visibility: 'hidden' });
  const dot = svg('circle', { class: 'pg-hover-dot', r: 5, visibility: 'hidden' });
  const overlay = svg('rect', { x: m.l, y: m.t, width: W - m.l - m.r, height: H - m.t - m.b, fill: 'transparent' });
  s.append(cursor, dot, overlay);
  const tip = el('div', 'pg-tip');
  tip.hidden = true;
  tip.setAttribute('role', 'presentation');
  overlay.addEventListener('mousemove', (event) => {
    const px = event.clientX - s.getBoundingClientRect().left;
    let best = pts[0];
    for (const p of pts) if (Math.abs(x(p.time) - px) < Math.abs(x(best.time) - px)) best = p;
    cursor.setAttribute('x1', x(best.time)); cursor.setAttribute('x2', x(best.time));
    dot.setAttribute('cx', x(best.time)); dot.setAttribute('cy', y(best.rating));
    cursor.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible');
    tip.replaceChildren(
      el('div', 'pg-sub', fmtDate(best.time)),
      Object.assign(el('b', '', String(best.rating)), {}),
      el('div', '', `${t('p.tip.vs', { opp: best.opponent ?? '?', r: best.oppRating ?? '?' })} · `)
    );
    tip.lastChild.append(el('span', best.result, t(`p.res.${best.result}`)));
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = `${Math.max(0, Math.min(W - w, x(best.time) + 12 + w > W ? x(best.time) - w - 12 : x(best.time) + 12))}px`;
    tip.style.top = `${Math.max(0, y(best.rating) - 64)}px`;
  });
  overlay.addEventListener('mouseleave', () => {
    tip.hidden = true;
    cursor.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden');
  });
  host.append(s, tip);
}

addStrings({
  en: { 'p.res.win': 'Win', 'p.res.loss': 'Loss', 'p.res.draw': 'Draw' },
  de: { 'p.res.win': 'Sieg', 'p.res.loss': 'Niederlage', 'p.res.draw': 'Remis' }
});

function chartCard(games, settings, nowSec, observers) {
  const classes = timeClassesWithGames(games);
  if (!classes.includes(state.timeClass)) state.timeClass = classes.includes('rapid') ? 'rapid' : classes[0] ?? 'rapid';
  const card = el('section', 'card');
  const head = el('div', 'pg-chart-head');
  head.append(el('h2', '', t('p.chart.title')));

  const host = el('div', 'pg-chart');
  const legend = el('div', 'pg-legend');
  legend.innerHTML = '<span><i></i></span><span><i class="t"></i></span><span><i class="p"></i></span>';
  [t('p.legend.rating'), t('p.legend.target'), t('p.legend.pace')].forEach((text, i) => legend.children[i].append(text));

  const redraw = () => drawChart(host, ratingSeries(games, state.timeClass), goalStats(ratingSeries(games, state.timeClass), settings, nowSec * 1000), state.range, state.timeClass, nowSec);

  if (classes.length > 1) {
    const select = el('select');
    select.setAttribute('aria-label', t('p.kpi.rating'));
    for (const c of classes) select.append(Object.assign(el('option', '', t(`p.tc.${c}`)), { value: c, selected: c === state.timeClass }));
    select.addEventListener('change', () => { state.timeClass = select.value; refresh?.(); });
    head.append(select);
  }
  const seg = el('div', 'pg-seg');
  seg.setAttribute('role', 'group');
  for (const key of Object.keys(RANGES)) {
    const b = el('button', '', t(`p.range.${key}`));
    b.type = 'button';
    b.setAttribute('aria-pressed', String(state.range === key));
    b.addEventListener('click', () => {
      state.range = key;
      for (const other of seg.children) other.setAttribute('aria-pressed', String(other === b));
      redraw();
    });
    seg.append(b);
  }
  head.append(seg);
  card.append(head, host, legend);

  let refresh = null; // set by mount: re-renders everything when the time class changes
  let width = 0;
  const observer = new ResizeObserver(() => {
    if (host.clientWidth && host.clientWidth !== width) { width = host.clientWidth; requestAnimationFrame(redraw); }
  });
  observer.observe(host);
  observers.push(observer);
  return { card, setRefresh: (fn) => { refresh = fn; } };
}

// ---------------------------------------------------------------- panels

function leaksCard(lk, navigate) {
  const card = el('section', 'card');
  card.append(el('h2', '', t('p.leaks.title')), el('p', 'card-help', t('p.leaks.help', { games: lk.games })));
  if (!lk.items.length) { card.append(el('p', 'card-help', t('p.leaks.none'))); return card; }
  const bars = el('div', 'pg-bars');
  const max = lk.items[0].count;
  lk.items.forEach((item, i) => {
    const row = el('div', 'pg-bar-row pg-leak-row');
    row.append(el('div', 'pg-bar-label', categoryLabel(item.category)), el('div', 'pg-bar-num', t('p.count', { n: item.count, pct: pct(item.pct) })));
    const track = el('div', 'pg-bar-track');
    const fill = el('div', `pg-bar-fill${i === 0 ? ' first' : ''}`);
    fill.style.width = `${(item.count / max) * 100}%`;
    track.append(fill);
    const train = el('button', 'btn btn-small', t('p.train'));
    train.type = 'button';
    train.setAttribute('aria-label', `${t('p.train')}: ${categoryLabel(item.category)}`);
    train.addEventListener('click', () => navigate('training', { category: item.category }));
    row.append(track, train);
    bars.append(row);
  });
  card.append(bars);
  return card;
}

function phaseCard(ph) {
  const card = el('section', 'card');
  card.append(el('h2', '', t('p.phase.title')), el('p', 'card-help', t('p.phase.help', { games: ph.games })));
  const names = ['opening', 'middlegame', 'endgame'];
  const max = Math.max(...names.map((n) => ph[n].perGame ?? 0)) || 1;
  const bars = el('div', 'pg-bars');
  for (const name of names) {
    const row = el('div', 'pg-bar-row');
    row.style.gridTemplateColumns = '1fr auto';
    row.append(el('div', 'pg-bar-label', t(`p.phase.${name}`)), el('div', 'pg-bar-num', t('p.phase.perGame', { n: num1(ph[name].perGame ?? 0) })));
    const track = el('div', 'pg-bar-track');
    track.style.gridColumn = '1 / span 2';
    const fill = el('div', `pg-bar-fill${ph[name].perGame === max ? ' first' : ''}`);
    fill.style.width = `${((ph[name].perGame ?? 0) / max) * 100}%`;
    track.append(fill);
    row.append(track);
    bars.append(row);
  }
  card.append(bars);
  const worst = names.find((n) => ph[n].perGame === max);
  if (worst && max > 0) card.append(el('p', 'pg-insight', t('p.phase.insight', { phase: t(`p.phase.${worst}`).toLowerCase() })));
  return card;
}

function timeCard(ts) {
  const card = el('section', 'card');
  card.append(el('h2', '', t('p.time.title')), el('p', 'card-help', t('p.time.help')));
  const stat = (label, value, sub) => {
    const row = el('div', 'pg-stat');
    const left = el('div');
    left.append(label, Object.assign(el('small', '', sub), {}));
    row.append(left, el('b', '', value));
    return row;
  };
  card.append(
    stat(t('p.time.timeouts'), ts.timeoutLossShare === null ? t('p.na') : `${pct(ts.timeoutLossShare)}%`, t('p.time.timeoutsSub', { n: ts.timeouts, total: ts.losses })),
    stat(t('p.time.trouble'), ts.troubleShare === null ? t('p.na') : `${pct(ts.troubleShare)}%`, t('p.time.troubleSub', { n: ts.troubled, total: ts.errors }))
  );
  const bad = (ts.timeoutLossShare ?? 0) >= 0.2 || (ts.troubleShare ?? 0) >= 0.3;
  if (ts.losses || ts.errors) card.append(el('p', 'pg-insight', t(bad ? 'p.time.bad' : 'p.time.ok')));
  return card;
}

function colorCard(colors) {
  const card = el('section', 'card');
  card.append(el('h2', '', t('p.color.title')));
  for (const color of ['white', 'black']) {
    const c = colors[color];
    const row = el('div', 'pg-color-row');
    row.append(el('b', '', t(`p.${color}`)), wdlBar(c.win, c.draw, c.loss), el('b', '', c.scorePct === null ? t('p.na') : `${pct(c.scorePct)}%`),
      el('small', '', t('p.color.games', { n: c.games, w: c.win, d: c.draw, l: c.loss })));
    card.append(row);
  }
  return card;
}

// ---------------------------------------------------------------- mount

export async function mount(container, ctx) {
  ensureCss();
  const { api, navigate } = ctx;
  const [games, settings] = await Promise.all([api.listGames(), api.getSettings()]);
  const observers = [];

  const render = () => {
    observers.splice(0).forEach((o) => o.disconnect());
    container.replaceChildren();
    const head = el('div', 'pg-head');
    head.append(el('h1', '', t('p.title')), el('span', 'pg-sub', t('p.sub')));
    container.append(head);

    if (!games.length) {
      const empty = el('div', 'empty');
      empty.innerHTML = '<div class="empty-icon" aria-hidden="true">📈</div><h2></h2><p></p>';
      empty.querySelector('h2').textContent = t('p.empty.title');
      empty.querySelector('p').textContent = t('p.empty.text');
      container.append(empty);
      return;
    }

    const nowMs = Date.now();
    const tr = trends(games);
    if (tr.analyzed < MIN_ANALYZED) {
      const notice = el('div', 'pg-notice');
      notice.setAttribute('role', 'status');
      notice.textContent = tr.analyzed ? t('p.few', { n: tr.analyzed, min: MIN_ANALYZED }) : t('p.noAnalysis');
      container.append(notice);
    }

    const chart = chartCard(games, settings, nowMs / 1000, observers);
    chart.setRefresh(render);
    const tc = state.timeClass;
    const series = ratingSeries(games, tc);
    const goal = goalStats(series, settings, nowMs);

    container.append(
      focusCard(tr.analyzed ? weeklyFocus(games) : null, navigate),
      kpiRow({ series, goal, recent: recentStats(games, nowMs), tr, tc }),
      chart.card
    );
    const cols = el('div', 'pg-cols');
    cols.append(leaksCard(leaks(games), navigate), (() => {
      const right = el('div', 'stack');
      right.append(phaseCard(phases(games)), timeCard(timeStats(games)), colorCard(byColor(games)));
      right.querySelectorAll('.card').forEach((c) => { c.style.marginBottom = '0'; });
      return right;
    })());
    container.append(cols);
  };

  render();
  return { unmount: () => observers.forEach((o) => o.disconnect()) };
}
