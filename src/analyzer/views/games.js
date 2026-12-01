import { Chess } from 'chess.js';
import { addStrings, formatSan, getLanguage, t } from '../i18n.js';
import { createBoard } from '../board.js';
import { winPercent } from '../lib/chessmath.js';
import { explainMistake, categoryLabel, severityLabel, severitySymbol } from '../explain.js';
import { analysisQueue } from '../analysis.js';

addStrings({
  en: {
    'g.filter.result': 'Result', 'g.filter.all': 'All', 'g.filter.win': 'Wins', 'g.filter.loss': 'Losses',
    'g.filter.draw': 'Draws', 'g.filter.tc': 'Game type', 'g.search': 'Search opponent…',
    'g.count': '{n} games', 'g.col.date': 'Date', 'g.col.opponent': 'Opponent', 'g.col.result': 'Result',
    'g.col.time': 'Time', 'g.col.opening': 'Opening', 'g.col.analysis': 'Analysis',
    'g.result.win': 'Win', 'g.result.loss': 'Loss', 'g.result.draw': 'Draw',
    'g.white': 'White', 'g.black': 'Black',
    'g.queued': 'Queued', 'g.analyzing': 'Analyzing {p}%', 'g.analyze': 'Analyze',
    'g.accuracy': 'Accuracy',
    'g.noMatch': 'No games match your filters.', 'g.resetFilters': 'Reset filters',
    'g.empty.title': 'No games yet', 'g.empty.text': 'Import your chess.com games to review and analyze them here.',
    'g.tc.min': '{n} min', 'g.tc.sec': '{n} sec', 'g.tc.day': '{n} d',
    'g.back': 'Back to games', 'g.open': 'Open on chess.com', 'g.you': 'You',
    'g.flip': 'Flip board (F)', 'g.first': 'First move (Home)', 'g.prev': 'Previous move (←)',
    'g.next': 'Next move (→)', 'g.last': 'Last move (End)',
    'g.graph': 'Evaluation graph (White’s winning chances)', 'g.graph.tip': '{move}: {eval}',
    'g.keyMoments': 'Key moments', 'g.nextMistake': 'Next mistake', 'g.prevMistake': 'Previous mistake',
    'g.noMistakes': 'No mistakes found in this game. Well played!',
    'g.moves': 'Moves', 'g.eval': 'Evaluation',
    'g.detail.start': 'Step through the game with ← and →. Press ↓ to jump to your next mistake.',
    'g.detail.best': 'Best move', 'g.detail.good': 'Good move', 'g.detail.opp': 'Opponent’s move',
    'g.detail.win': 'Winning chances: {a}% → {b}%', 'g.detail.tip': 'Habit',
    'g.showBest': 'Show best line', 'g.backToGame': 'Back to game (Esc)', 'g.line.title': 'Best line',
    'g.line.hint': 'Use ← and → to step through the line.',
    'g.analyze.title': 'This game has not been analyzed yet',
    'g.analyze.text': 'Analyze it to see your mistakes, explanations and training puzzles. You can already browse the moves.',
    'g.analyze.button': 'Analyze this game', 'g.analyze.queued': 'Waiting in the analysis queue…',
    'g.analyze.paused': 'Analysis is paused.', 'g.analyze.running': 'Analyzing… {p}%',
    'g.missing': 'This game could not be found.', 'g.badPgn': 'The moves of this game could not be read.'
  },
  de: {
    'g.filter.result': 'Ergebnis', 'g.filter.all': 'Alle', 'g.filter.win': 'Siege', 'g.filter.loss': 'Niederlagen',
    'g.filter.draw': 'Remis', 'g.filter.tc': 'Partieart', 'g.search': 'Gegner suchen…',
    'g.count': '{n} Partien', 'g.col.date': 'Datum', 'g.col.opponent': 'Gegner', 'g.col.result': 'Ergebnis',
    'g.col.time': 'Zeit', 'g.col.opening': 'Eröffnung', 'g.col.analysis': 'Analyse',
    'g.result.win': 'Sieg', 'g.result.loss': 'Niederlage', 'g.result.draw': 'Remis',
    'g.white': 'Weiß', 'g.black': 'Schwarz',
    'g.queued': 'Wartet', 'g.analyzing': 'Analysiere {p}%', 'g.analyze': 'Analysieren',
    'g.accuracy': 'Genauigkeit',
    'g.noMatch': 'Keine Partie passt zu deinen Filtern.', 'g.resetFilters': 'Filter zurücksetzen',
    'g.empty.title': 'Noch keine Partien', 'g.empty.text': 'Importiere deine chess.com-Partien, um sie hier anzusehen und zu analysieren.',
    'g.tc.min': '{n} Min.', 'g.tc.sec': '{n} Sek.', 'g.tc.day': '{n} Tg.',
    'g.back': 'Zurück zu den Partien', 'g.open': 'Auf chess.com öffnen', 'g.you': 'Du',
    'g.flip': 'Brett drehen (F)', 'g.first': 'Erster Zug (Pos1)', 'g.prev': 'Voriger Zug (←)',
    'g.next': 'Nächster Zug (→)', 'g.last': 'Letzter Zug (Ende)',
    'g.graph': 'Bewertungsverlauf (Gewinnchancen von Weiß)', 'g.graph.tip': '{move}: {eval}',
    'g.keyMoments': 'Schlüsselmomente', 'g.nextMistake': 'Nächster Fehler', 'g.prevMistake': 'Voriger Fehler',
    'g.noMistakes': 'Keine Fehler in dieser Partie gefunden. Gut gespielt!',
    'g.moves': 'Züge', 'g.eval': 'Bewertung',
    'g.detail.start': 'Mit ← und → gehst du durch die Partie. ↓ springt zu deinem nächsten Fehler.',
    'g.detail.best': 'Bester Zug', 'g.detail.good': 'Guter Zug', 'g.detail.opp': 'Zug des Gegners',
    'g.detail.win': 'Gewinnchance: {a}% → {b}%', 'g.detail.tip': 'Gewohnheit',
    'g.showBest': 'Beste Variante zeigen', 'g.backToGame': 'Zurück zur Partie (Esc)', 'g.line.title': 'Beste Variante',
    'g.line.hint': 'Mit ← und → gehst du durch die Variante.',
    'g.analyze.title': 'Diese Partie ist noch nicht analysiert',
    'g.analyze.text': 'Analysiere sie, um deine Fehler, Erklärungen und Trainingsaufgaben zu sehen. Die Züge kannst du schon jetzt durchgehen.',
    'g.analyze.button': 'Diese Partie analysieren', 'g.analyze.queued': 'Wartet in der Analyse-Warteschlange…',
    'g.analyze.paused': 'Die Analyse ist pausiert.', 'g.analyze.running': 'Analysiere… {p}%',
    'g.missing': 'Diese Partie wurde nicht gefunden.', 'g.badPgn': 'Die Züge dieser Partie konnten nicht gelesen werden.'
  }
});

const SEVERITIES = ['blunder', 'mistake', 'inaccuracy'];
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const MAX_LINE_PLIES = 8;
const listState = { result: 'all', timeClass: 'all', query: '', scroll: 0 };

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className, onClick, title) {
  const b = el('button', className, label);
  b.type = 'button';
  if (title) { b.title = title; b.setAttribute('aria-label', title); }
  b.addEventListener('click', onClick);
  return b;
}

function formatTimeControl(tc) {
  const [main, inc] = String(tc).split('+');
  if (String(tc).includes('/')) return t('g.tc.day', { n: Math.round(Number(String(tc).split('/')[1]) / 86400) || 1 });
  const base = Number(main);
  if (inc) return `${base / 60}|${inc}`;
  return base >= 60 ? t('g.tc.min', { n: base / 60 }) : t('g.tc.sec', { n: base });
}

function formatDate(endTime) {
  const d = new Date(endTime * 1000);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(getLanguage(), { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

function formatEval(score) {
  if (!score) return '';
  if (score.mate !== undefined) return `${score.mate < 0 ? '-' : ''}M${Math.abs(score.mate)}`;
  if (Math.abs(score.cp) >= 9000) return score.cp > 0 ? '1-0' : '0-1';
  const v = score.cp / 100;
  return `${v > 0 ? '+' : ''}${v.toFixed(1)}`;
}

const moveNumber = (m) => `${Math.ceil(m.ply / 2)}${m.color === 'w' ? '.' : '…'}`;
const moveLabel = (m) => `${moveNumber(m)} ${formatSan(m.san)}`;

function chip(result) {
  return el('span', `chip ${result}`, t(`g.result.${result}`));
}

function severityBadge(severity, text) {
  const b = el('span', `sym sev-${severity}`, text ?? severitySymbol(severity));
  b.title = severityLabel(severity);
  return b;
}

// ---------------------------------------------------------------- list

function mountList(container, ctx) {
  const { api } = ctx;
  let games = [];
  let last = analysisQueue.snapshot();
  const view = document.getElementById('view');

  const head = el('div', 'gl-toolbar');
  const result = el('select');
  result.setAttribute('aria-label', t('g.filter.result'));
  for (const value of ['all', 'win', 'loss', 'draw']) {
    const o = el('option', '', value === 'all' ? `${t('g.filter.result')}: ${t('g.filter.all')}` : t(`g.filter.${value}`));
    o.value = value;
    result.append(o);
  }
  const timeClass = el('select');
  timeClass.setAttribute('aria-label', t('g.filter.tc'));
  const search = el('input');
  search.type = 'text';
  search.placeholder = t('g.search');
  search.setAttribute('aria-label', t('g.search'));
  const count = el('span', 'gl-count');
  count.setAttribute('role', 'status');
  head.append(result, timeClass, search, el('span', 'spacer'), count);

  const tableWrap = el('div', 'card gl-card');
  container.append(head, tableWrap);

  const rows = new Map(); // id -> status <td>

  function statusContent(game) {
    const frag = document.createDocumentFragment();
    const s = game.summary;
    if (s) {
      frag.append(el('span', 'gl-acc', `${s.accuracy.toFixed(1)}%`));
      for (const sev of SEVERITIES) {
        const n = s[sev === 'inaccuracy' ? 'inaccuracies' : `${sev}s`];
        if (n) frag.append(severityBadge(sev, `${severitySymbol(sev)} ${n}`));
      }
    } else if (last.gameId === game.id) {
      const p = last.total ? Math.round((last.done / last.total) * 100) : 0;
      frag.append(el('span', 'gl-muted', t('g.analyzing', { p })));
    } else if (last.queue.includes(game.id)) {
      frag.append(el('span', 'gl-muted', t('g.queued')));
    } else {
      frag.append(button(t('g.analyze'), 'btn btn-small', (event) => {
        event.stopPropagation();
        analysisQueue.enqueue([game.id], { front: true });
      }));
    }
    return frag;
  }

  function refreshStatus() {
    for (const [id, cell] of rows) {
      const game = games.find((g) => g.id === id);
      cell.replaceChildren(statusContent(game));
    }
  }

  function open(game) {
    ctx.navigate('games', { gameId: game.id });
  }

  function renderRows() {
    const q = listState.query.trim().toLowerCase();
    const shown = games.filter((g) =>
      (listState.result === 'all' || g.result === listState.result) &&
      (listState.timeClass === 'all' || g.timeClass === listState.timeClass) &&
      (!q || g.opponent.toLowerCase().includes(q)));
    count.textContent = t('g.count', { n: shown.length });
    rows.clear();
    tableWrap.replaceChildren();

    if (!shown.length) {
      const empty = el('div', 'empty');
      empty.append(el('p', '', t('g.noMatch')), button(t('g.resetFilters'), 'btn', () => {
        Object.assign(listState, { result: 'all', timeClass: 'all', query: '' });
        syncControls();
        renderRows();
      }));
      tableWrap.append(empty);
      return;
    }

    const table = el('table', 'gl-table');
    const cols = ['date', 'opponent', 'result', 'time', 'opening', 'analysis'];
    const thead = el('thead');
    const hr = el('tr');
    for (const c of cols) hr.append(el('th', `col-${c}`, t(`g.col.${c}`)));
    thead.append(hr);
    const tbody = el('tbody');

    for (const game of shown) {
      const tr = el('tr');
      tr.tabIndex = 0;
      const openIt = () => open(game);
      tr.addEventListener('click', openIt);
      tr.addEventListener('keydown', (event) => {
        if (event.target === tr && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          openIt();
        }
      });
      tr.setAttribute('aria-label', `${game.opponent}, ${t(`g.result.${game.result}`)}, ${formatDate(game.endTime)}`);

      const opp = el('td', 'col-opponent');
      const dot = el('span', `dot ${game.color}`);
      dot.title = t(game.color === 'white' ? 'g.white' : 'g.black');
      opp.append(dot, el('span', 'opp-name', game.opponent), el('span', 'gl-muted', ` (${game.oppRating})`));
      const opening = el('td', 'col-opening', game.opening || '–');
      opening.title = game.opening || '';
      const status = el('td', 'col-analysis');
      status.append(statusContent(game));
      rows.set(game.id, status);

      const res = el('td', 'col-result');
      res.append(chip(game.result));
      tr.append(el('td', 'col-date', formatDate(game.endTime)), opp, res,
        el('td', 'col-time', formatTimeControl(game.timeControl)), opening, status);
      tbody.append(tr);
    }
    table.append(thead, tbody);
    tableWrap.append(table);
  }

  function syncControls() {
    result.value = listState.result;
    timeClass.value = listState.timeClass;
    search.value = listState.query;
  }

  async function load() {
    games = await api.listGames();
    const classes = [...new Set(games.map((g) => g.timeClass))];
    timeClass.replaceChildren();
    for (const value of ['all', ...classes]) {
      const o = el('option', '', value === 'all'
        ? `${t('g.filter.tc')}: ${t('g.filter.all')}` : t(`settings.timeClasses.${value}`));
      o.value = value;
      timeClass.append(o);
    }
    if (!['all', ...classes].includes(listState.timeClass)) listState.timeClass = 'all';
    syncControls();
    renderRows();
  }

  result.addEventListener('change', () => { listState.result = result.value; renderRows(); });
  timeClass.addEventListener('change', () => { listState.timeClass = timeClass.value; renderRows(); });
  search.addEventListener('input', () => { listState.query = search.value; renderRows(); });

  const unsubscribe = analysisQueue.subscribe((event) => {
    last = event;
    if (event.finished) load();
    else refreshStatus();
  });

  return load().then(() => {
    requestAnimationFrame(() => { view.scrollTop = listState.scroll; });
    return {
      unmount() {
        listState.scroll = view.scrollTop;
        unsubscribe();
      }
    };
  });
}

function mountEmpty(container, ctx) {
  const empty = el('div', 'empty');
  empty.append(el('div', 'empty-icon', '♟'), el('h2', '', t('g.empty.title')), el('p', '', t('g.empty.text')),
    button(t('import.button'), 'btn btn-primary', () => ctx.importGames()));
  container.append(empty);
}

// ---------------------------------------------------------------- review

function parseMoves(pgn) {
  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    return chess.history({ verbose: true }).map((m, i) => ({
      ply: i + 1, san: m.san, uci: m.from + m.to + (m.promotion || ''), color: m.color,
      fenBefore: m.before, fenAfter: m.after, mistake: null
    }));
  } catch {
    return [];
  }
}

// SAN + FEN for each ply of a pv, starting at fen. Stops at the first illegal move.
function expandLine(fen, pv) {
  const chess = new Chess(fen);
  const steps = [{ fen, san: null, uci: null }];
  for (const uci of pv.slice(0, MAX_LINE_PLIES)) {
    try {
      const m = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      steps.push({ fen: chess.fen(), san: m.san, uci });
    } catch {
      break;
    }
  }
  return { steps, startsWhite: new Chess(fen).turn() === 'w', startNumber: Number(fen.split(' ')[5]) || 1 };
}

async function mountReview(container, ctx) {
  const { api } = ctx;
  const gameId = ctx.params.gameId;
  const game = (await api.listGames()).find((g) => g.id === gameId);
  if (!game) {
    const card = el('div', 'card', t('g.missing'));
    card.append(el('br'), button(t('g.back'), 'btn', () => ctx.navigate('games')));
    container.append(card);
    return undefined;
  }

  const detail = game.summary ? await api.getAnalysis(gameId) : null;
  const analyzed = Boolean(detail);
  const moves = analyzed ? detail.plies : parseMoves(game.pgn);
  const me = game.color === 'black' ? 'b' : 'w';
  const mistakes = moves.filter((m) => m.mistake);

  if (!moves.length) {
    const card = el('div', 'card', t('g.badPgn'));
    card.append(el('br'), button(t('g.back'), 'btn', () => ctx.navigate('games')));
    container.append(card);
    return undefined;
  }

  let cur = Math.min(Math.max(Number(ctx.params.ply) || 0, 0), moves.length);
  let line = null; // { ply, steps, idx, startsWhite, startNumber }
  let orientation = game.color;

  // ---- skeleton
  const root = el('div', 'review');
  const left = el('div', 'rv-left');
  const right = el('div', 'rv-right');
  root.append(left, right);

  const topPlayer = el('div', 'rv-player');
  const bottomPlayer = el('div', 'rv-player');
  const boardRow = el('div', 'rv-boardrow');
  const evalBar = el('div', 'evalbar');
  const evalFill = el('div', 'evalbar-fill');
  evalBar.append(evalFill);
  const boardHost = el('div', 'rv-board');
  boardRow.append(evalBar, boardHost);

  const controls = el('div', 'rv-controls');
  const evalText = el('span', 'rv-eval');
  evalText.title = t('g.eval');
  const nav = (label, title, fn) => button(label, 'btn btn-icon', fn, title);
  controls.append(
    nav('⏮', t('g.first'), () => goTo(0)),
    nav('◀', t('g.prev'), () => step(-1)),
    nav('▶', t('g.next'), () => step(1)),
    nav('⏭', t('g.last'), () => goTo(moves.length)),
    nav('⇅', t('g.flip'), () => flip()),
    el('span', 'spacer'),
    evalText
  );
  left.append(topPlayer, boardRow, bottomPlayer, controls);

  // ---- right panel
  const header = el('div', 'rv-header');
  const topRow = el('div', 'row between');
  topRow.style.flexWrap = 'nowrap';
  topRow.append(button(`← ${t('g.back')}`, 'btn btn-small', () => ctx.navigate('games')),
    button(`${t('g.open')} ↗`, 'btn btn-small', () => api.openGameUrl(game.url)));
  const title = el('h2', 'rv-title');
  title.append(el('span', '', `${t('g.you')} – ${game.opponent}`), chip(game.result));
  const sub = el('div', 'gl-muted', [
    formatDate(game.endTime), formatTimeControl(game.timeControl), game.opening || ''
  ].filter(Boolean).join(' · '));
  header.append(topRow, title, sub);
  right.append(header);

  let graphHost = null;
  let graphRefs = null;
  const detailCard = el('div', 'card rv-detail');
  detailCard.setAttribute('aria-live', 'polite');
  const momentsList = el('div', 'rv-moments');
  const momentButtons = new Map();
  const moveList = el('div', 'rv-moves');
  const moveButtons = new Map();
  let analyzeCardUpdate = null;

  if (analyzed) {
    graphHost = el('div', 'rv-graph');
    graphHost.setAttribute('role', 'img');
    graphHost.setAttribute('aria-label', t('g.graph'));
    right.append(graphHost, detailCard);

    const moments = el('section', 'card');
    const mh = el('div', 'row between');
    mh.append(el('h3', '', t('g.keyMoments')), (() => {
      const wrap = el('div', 'row');
      wrap.append(button('↑', 'btn btn-icon btn-small', () => jumpMistake(-1), t('g.prevMistake')),
        button(`${t('g.nextMistake')} ↓`, 'btn btn-small', () => jumpMistake(1)));
      return wrap;
    })());
    moments.append(mh);
    if (!mistakes.length) moments.append(el('p', 'gl-muted', t('g.noMistakes')));
    for (const m of mistakes) {
      const b = el('button', 'moment');
      b.type = 'button';
      b.append(severityBadge(m.mistake.severity), el('b', '', moveLabel(m)), el('span', 'gl-muted', categoryLabel(m.mistake.category)));
      b.addEventListener('click', () => goTo(m.ply));
      momentButtons.set(m.ply, b);
      momentsList.append(b);
    }
    moments.append(momentsList);
    right.append(moments);
  } else {
    right.append(buildAnalyzeCard());
  }

  const movesCard = el('section', 'card');
  movesCard.append(el('h3', '', t('g.moves')), moveList);
  for (let i = 0; i < moves.length; i += 1) {
    const m = moves[i];
    if (m.color === 'w') moveList.append(el('span', 'mv-num', `${moveNumber(m)}`));
    else if (i === 0) moveList.append(el('span', 'mv-num', `${moveNumber(m)}`), el('span'));
    const b = el('button', `mv${m.color === me ? ' mine' : ''}`);
    b.type = 'button';
    b.append(document.createTextNode(formatSan(m.san)));
    if (m.mistake) b.append(severityBadge(m.mistake.severity));
    b.addEventListener('click', () => goTo(m.ply));
    moveButtons.set(m.ply, b);
    moveList.append(b);
  }
  right.append(movesCard);
  container.append(root);

  // ---- board
  const board = createBoard(boardHost, { orientation });

  function buildAnalyzeCard() {
    const card = el('section', 'card analyze-card');
    const status = el('div', 'gl-muted');
    const bar = el('div', 'progress');
    bar.append(el('div'));
    bar.firstChild.style.width = '0%';
    bar.hidden = true;
    const go = button(t('g.analyze.button'), 'btn btn-primary', () => analysisQueue.enqueue([gameId], { front: true }));
    card.append(el('h2', '', t('g.analyze.title')), el('p', 'card-help', t('g.analyze.text')), go, bar, status);
    analyzeCardUpdate = (event) => {
      const running = event.gameId === gameId;
      const queued = event.queue.includes(gameId);
      go.hidden = running || queued;
      bar.hidden = !running;
      const p = event.total ? Math.round((event.done / event.total) * 100) : 0;
      bar.firstChild.style.width = `${p}%`;
      status.textContent = running ? t('g.analyze.running', { p })
        : queued ? t(event.state === 'paused' ? 'g.analyze.paused' : 'g.analyze.queued') : '';
    };
    analyzeCardUpdate(analysisQueue.snapshot());
    return card;
  }

  // ---- graph
  function drawGraph() {
    const W = Math.max(graphHost.clientWidth, 200);
    const H = 84;
    const n = moves.length;
    const pts = [winPercent(moves[0].evalBefore, 'w'), ...moves.map((m) => winPercent(m.evalAfter, 'w'))];
    const x = (i) => (i / n) * W;
    const y = (v) => H - (v / 100) * H;
    const line = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const dots = mistakes.map((m) =>
      `<circle class="g-dot sev-${m.mistake.severity}" cx="${x(m.ply).toFixed(1)}" cy="${y(pts[m.ply]).toFixed(1)}" r="4.5"/>`).join('');
    graphHost.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
        <path class="g-area" d="${line} L${W},${H} L0,${H} Z"/>
        <line class="g-mid" x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}"/>
        <path class="g-line" d="${line}"/>
        ${dots}
        <line class="g-cur" y1="0" y2="${H}"/>
      </svg>
      <div class="g-tip" hidden></div>`;
    graphRefs = { cur: graphHost.querySelector('.g-cur'), tip: graphHost.querySelector('.g-tip'), W, x, n };
    positionGraphCursor();
  }

  function positionGraphCursor() {
    if (!graphRefs) return;
    const px = graphRefs.x(cur).toFixed(1);
    graphRefs.cur.setAttribute('x1', px);
    graphRefs.cur.setAttribute('x2', px);
  }

  function plyAtPointer(event) {
    const rect = graphHost.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    return Math.round(ratio * moves.length);
  }

  let resizeObserver = null;
  if (analyzed) {
    drawGraph();
    resizeObserver = new ResizeObserver(() => {
      if (Math.abs(graphHost.clientWidth - graphRefs.W) > 2) drawGraph();
    });
    resizeObserver.observe(graphHost);
    graphHost.addEventListener('click', (event) => goTo(plyAtPointer(event)));
    graphHost.addEventListener('pointermove', (event) => {
      const ply = plyAtPointer(event);
      const m = ply ? moves[ply - 1] : null;
      graphRefs.tip.hidden = false;
      graphRefs.tip.textContent = m
        ? t('g.graph.tip', { move: moveLabel(m), eval: formatEval(m.evalAfter) }) : formatEval(moves[0].evalBefore);
      const w = graphHost.clientWidth;
      graphRefs.tip.style.left = `${Math.min(Math.max((ply / moves.length) * w, 40), w - 40)}px`;
    });
    graphHost.addEventListener('pointerleave', () => { graphRefs.tip.hidden = true; });
  }

  // ---- state transitions
  function currentFen() {
    if (line) return line.steps[line.idx].fen;
    return cur === 0 ? moves[0].fenBefore ?? START_FEN : moves[cur - 1].fenAfter;
  }

  function stepsLastMove() {
    if (line) return line.steps[line.idx].uci;
    return cur ? moves[cur - 1].uci : null;
  }

  function goTo(ply) {
    const next = Math.min(Math.max(ply, 0), moves.length);
    line = null;
    if (next === cur && !line) { update(); return; }
    cur = next;
    update();
  }

  function step(dir) {
    if (line) {
      line.idx = Math.min(Math.max(line.idx + dir, 0), line.steps.length - 1);
      update();
    } else {
      goTo(cur + dir);
    }
  }

  function jumpMistake(dir) {
    if (line) line = null;
    const target = dir > 0 ? mistakes.find((m) => m.ply > cur) : [...mistakes].reverse().find((m) => m.ply < cur);
    if (target) goTo(target.ply);
  }

  function flip() {
    orientation = orientation === 'white' ? 'black' : 'white';
    board.setOrientation(orientation, true);
    update();
  }

  function showBestLine(m) {
    const { steps, startsWhite, startNumber } = expandLine(m.fenBefore, m.mistake.solutionPv);
    line = { ply: m.ply, steps, idx: 0, startsWhite, startNumber };
    update();
  }

  function leaveLine() {
    if (!line) return;
    line = null;
    update();
  }

  function renderPlayers() {
    const mine = el('div', 'rv-player-inner');
    const them = el('div', 'rv-player-inner');
    const fill = (node, name, rating, color) => {
      node.append(el('span', `dot ${color}`), el('b', '', name), el('span', 'gl-muted rating', rating ? `(${rating})` : ''));
    };
    const oppColor = game.color === 'white' ? 'black' : 'white';
    fill(mine, t('g.you'), game.myRating, game.color);
    fill(them, game.opponent, game.oppRating, oppColor);
    const [top, bottom] = orientation === game.color ? [them, mine] : [mine, them];
    topPlayer.replaceChildren(top);
    bottomPlayer.replaceChildren(bottom);
  }

  function renderDetail() {
    detailCard.replaceChildren();
    if (line) {
      const m = moves[line.ply - 1];
      detailCard.append(el('h3', '', `${t('g.line.title')} – ${moveLabel(m)}`));
      const seq = el('div', 'rv-line');
      let number = line.startNumber;
      let white = line.startsWhite;
      for (const [i, s] of line.steps.entries()) {
        if (!i) continue;
        const prefix = white ? `${number}.` : (i === 1 ? `${number}…` : '');
        const b = el('button', `mv${i === line.idx ? ' current' : ''}`, `${prefix} ${formatSan(s.san)}`.trim());
        b.type = 'button';
        b.addEventListener('click', () => { line.idx = i; update(); });
        seq.append(b);
        if (!white) number += 1;
        white = !white;
      }
      detailCard.append(seq, el('p', 'gl-muted', t('g.line.hint')),
        button(t('g.backToGame'), 'btn', leaveLine));
      return;
    }

    if (!cur) {
      detailCard.append(el('p', 'gl-muted', t('g.detail.start')));
      return;
    }
    const m = moves[cur - 1];
    const headRow = el('div', 'rv-detail-head');
    const label = el('b', 'rv-move', moveLabel(m));
    if (m.mistake) {
      const { title: cat, text, tip } = explainMistake(m.mistake, { color: m.color });
      headRow.append(severityBadge(m.mistake.severity), label, el('span', `badge badge-${m.mistake.severity}`, cat));
      detailCard.append(headRow, el('p', 'rv-text', text));
      detailCard.append(el('p', 'gl-muted rv-win', t('g.detail.win', { a: Math.round(m.winBefore), b: Math.round(m.winAfter) })));
      const tipBox = el('div', 'tip-box');
      tipBox.append(el('b', '', `${t('g.detail.tip')}: `), document.createTextNode(tip));
      detailCard.append(tipBox);
      if (m.mistake.solutionPv?.length) {
        detailCard.append(button(`${t('g.showBest')} (${formatSan(m.best.san)})`, 'btn btn-primary', () => showBestLine(m)));
      }
    } else if (m.color === me && analyzed) {
      const best = m.best?.uci === m.uci;
      headRow.append(label, el('span', 'badge badge-best', t(best ? 'g.detail.best' : 'g.detail.good')));
      detailCard.append(headRow);
    } else {
      headRow.append(label, el('span', 'gl-muted', t('g.detail.opp')));
      detailCard.append(headRow);
    }
  }

  function update() {
    const fen = currentFen();
    board.clearMarks();
    board.setPosition(fen, true);
    const uci = stepsLastMove();
    if (uci) {
      board.markSquare(uci.slice(0, 2), 'last');
      board.markSquare(uci.slice(2, 4), 'last');
    }
    if (line) {
      if (uci) board.showArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), kind: 'best' }]);
    } else if (cur && moves[cur - 1].mistake) {
      const m = moves[cur - 1];
      const arrows = [{ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), kind: 'played' }];
      if (m.best?.uci) arrows.push({ from: m.best.uci.slice(0, 2), to: m.best.uci.slice(2, 4), kind: 'best' });
      board.showArrows(arrows);
    }

    renderPlayers();
    renderDetail();

    // eval bar: White POV, white fill grows from White's side of the board
    const score = analyzed ? (cur ? moves[cur - 1].evalAfter : moves[0].evalBefore) : null;
    evalBar.hidden = !analyzed;
    evalBar.classList.toggle('flipped', orientation === 'black');
    evalFill.style.height = `${score ? winPercent(score, 'w') : 50}%`;
    evalText.textContent = analyzed ? formatEval(score) : '';

    for (const [ply, b] of moveButtons) {
      const active = !line && ply === cur;
      b.classList.toggle('current', active);
      if (active) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      if (active) scrollIntoList(moveList, b);
    }
    for (const [ply, b] of momentButtons) b.classList.toggle('current', !line && ply === cur);
    positionGraphCursor();
  }

  function scrollIntoList(list, node) {
    const top = node.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top - 4;
    else if (top + node.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + node.offsetHeight - list.clientHeight + 4;
  }

  // ---- keyboard
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target.closest?.('#sidebar, input, select, textarea')) return;
    switch (event.key) {
      case 'ArrowLeft': step(-1); break;
      case 'ArrowRight': step(1); break;
      case 'Home': if (line) { line.idx = 0; update(); } else goTo(0); break;
      case 'End': if (line) { line.idx = line.steps.length - 1; update(); } else goTo(moves.length); break;
      case 'ArrowUp': if (analyzed) jumpMistake(-1); break;
      case 'ArrowDown': if (analyzed) jumpMistake(1); break;
      case 'Escape': if (!line) return; leaveLine(); break;
      case 'f': case 'F': flip(); break;
      default: return;
    }
    event.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  // ---- analysis progress (not yet analyzed)
  const unsubscribe = analyzeCardUpdate
    ? analysisQueue.subscribe((event) => {
      analyzeCardUpdate(event);
      if (event.finished === gameId) ctx.navigate('games', { gameId, ply: cur });
    })
    : null;

  update();
  return {
    unmount() {
      document.removeEventListener('keydown', onKey);
      unsubscribe?.();
      resizeObserver?.disconnect();
      board.destroy();
    }
  };
}

export async function mount(container, ctx) {
  if (ctx.params?.gameId) return mountReview(container, ctx);
  const games = await ctx.api.listGames();
  if (!games.length) {
    mountEmpty(container, ctx);
    return undefined;
  }
  return mountList(container, ctx);
}
