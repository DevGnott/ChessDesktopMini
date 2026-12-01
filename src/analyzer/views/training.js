import { Chess } from 'chess.js';
import { addStrings, formatSan, getLanguage, t } from '../i18n.js';
import { createBoard } from '../board.js';
import { explainMistake, categoryLabel, categoryTip, severityLabel, severitySymbol } from '../explain.js';
import { today } from '../puzzles.js';
import { addDays, buildSession, grade, stats, MASTERED_BOX } from '../srs.js';

addStrings({
  en: {
    'tr.title': 'Training', 'tr.loading': 'Loading…',
    'tr.how': 'Puzzles from your own games. Wrong answers come back tomorrow, right ones later.',
    'tr.stat.due': 'Due today', 'tr.stat.new': 'New available', 'tr.stat.solved': 'Solved today',
    'tr.stat.streak': 'Day streak', 'tr.stat.mastered': 'Mastered',
    'tr.stat.days': '{n} d', 'tr.cat.title': 'Focus on', 'tr.cat.all': 'All mistakes',
    'tr.start': 'Start training ({n} puzzles)', 'tr.start.one': 'Start training (1 puzzle)',
    'tr.nothing.title': 'Nothing due today', 'tr.done.title': 'All done for today – well done!',
    'tr.nothing.text': 'Your next reviews are scheduled. You can still practice, answers count as normal.',
    'tr.practice': 'Practice anyway',
    'tr.empty.user.title': 'Enter your chess.com username', 'tr.empty.user.text': 'The trainer builds puzzles from your own games.',
    'tr.empty.user.button': 'Open settings',
    'tr.empty.games.title': 'No analyzed games yet', 'tr.empty.games.text': 'Import and analyze some games first. Your mistakes then become training puzzles here.',
    'tr.empty.games.button': 'Go to games',
    'tr.empty.clean.title': 'No puzzles yet', 'tr.empty.clean.text': 'No blunders or mistakes were found in your analyzed games. Analyze more games to get puzzles.',
    'tr.side.w': 'Find the best move for White', 'tr.side.b': 'Find the best move for Black',
    'tr.context': 'From your game vs {opponent}, {date}. You played {playedSan} here.',
    'tr.progress': 'Puzzle {n} / {total}',
    'tr.hint': 'Hint', 'tr.solution': 'Show solution', 'tr.skip': 'Skip', 'tr.home': 'Back (Esc)',
    'tr.hint.theme': 'Hint: {tip}', 'tr.hint.square': 'The piece to move is on {square}.',
    'tr.msg.start': 'Drag a piece to play your move.', 'tr.msg.wrong': 'Not quite – try again', 'tr.msg.right': 'Correct!',
    'tr.msg.next': 'Good – keep going.',
    'tr.fb.right': 'Correct!', 'tr.fb.wrong': 'Not this time', 'tr.fb.revealed': 'Solution shown',
    'tr.fb.late': 'Solved on a retry',
    'tr.fb.best': 'Best move: {san}', 'tr.fb.habit': 'Habit',
    'tr.fb.generic': 'You played {playedSan}; the better move was {bestSan}.',
    'tr.fb.when.tomorrow': 'Comes back tomorrow.', 'tr.fb.when.days': 'Comes back in {n} days.',
    'tr.fb.when.mastered': 'Mastered! It comes back in {n} days.',
    'tr.fb.game': 'View in game', 'tr.fb.next': 'Next (Enter)', 'tr.fb.finish': 'Finish (Enter)',
    'tr.sum.title': 'Session complete', 'tr.sum.score': '{ok} of {n} solved on the first try',
    'tr.sum.skipped': '{n} skipped', 'tr.sum.cats': 'By mistake type', 'tr.sum.next': 'Next reviews',
    'tr.sum.tomorrow': '{n} tomorrow', 'tr.sum.week': '{n} this week', 'tr.sum.none': 'Nothing scheduled for the next week.',
    'tr.sum.done': 'Done', 'tr.sum.again': 'Another round', 'tr.sum.empty': 'No puzzles were played.',
    'tr.saveFailed': 'Could not save your training progress.'
  },
  de: {
    'tr.title': 'Training', 'tr.loading': 'Lädt…',
    'tr.how': 'Aufgaben aus deinen eigenen Partien. Falsche Antworten kommen morgen wieder, richtige später.',
    'tr.stat.due': 'Heute fällig', 'tr.stat.new': 'Neu verfügbar', 'tr.stat.solved': 'Heute gelöst',
    'tr.stat.streak': 'Tage in Folge', 'tr.stat.mastered': 'Gemeistert',
    'tr.stat.days': '{n} T.', 'tr.cat.title': 'Schwerpunkt', 'tr.cat.all': 'Alle Fehler',
    'tr.start': 'Training starten ({n} Aufgaben)', 'tr.start.one': 'Training starten (1 Aufgabe)',
    'tr.nothing.title': 'Heute ist nichts fällig', 'tr.done.title': 'Für heute alles erledigt – gut gemacht!',
    'tr.nothing.text': 'Deine nächsten Wiederholungen sind eingeplant. Du kannst trotzdem üben, die Antworten zählen normal.',
    'tr.practice': 'Trotzdem üben',
    'tr.empty.user.title': 'Gib deinen chess.com-Namen ein', 'tr.empty.user.text': 'Der Trainer baut Aufgaben aus deinen eigenen Partien.',
    'tr.empty.user.button': 'Einstellungen öffnen',
    'tr.empty.games.title': 'Noch keine analysierten Partien', 'tr.empty.games.text': 'Importiere und analysiere zuerst ein paar Partien. Deine Fehler werden dann hier zu Trainingsaufgaben.',
    'tr.empty.games.button': 'Zu den Partien',
    'tr.empty.clean.title': 'Noch keine Aufgaben', 'tr.empty.clean.text': 'In deinen analysierten Partien wurden keine Patzer oder Fehler gefunden. Analysiere mehr Partien, um Aufgaben zu bekommen.',
    'tr.side.w': 'Finde den besten Zug für Weiß', 'tr.side.b': 'Finde den besten Zug für Schwarz',
    'tr.context': 'Aus deiner Partie gegen {opponent}, {date}. Du hast hier {playedSan} gespielt.',
    'tr.progress': 'Aufgabe {n} / {total}',
    'tr.hint': 'Hinweis', 'tr.solution': 'Lösung zeigen', 'tr.skip': 'Überspringen', 'tr.home': 'Zurück (Esc)',
    'tr.hint.theme': 'Hinweis: {tip}', 'tr.hint.square': 'Die Figur, die ziehen soll, steht auf {square}.',
    'tr.msg.start': 'Ziehe eine Figur, um deinen Zug zu spielen.', 'tr.msg.wrong': 'Nicht ganz – versuch es nochmal', 'tr.msg.right': 'Richtig!',
    'tr.msg.next': 'Gut – weiter so.',
    'tr.fb.right': 'Richtig!', 'tr.fb.wrong': 'Diesmal nicht', 'tr.fb.revealed': 'Lösung gezeigt',
    'tr.fb.late': 'Im zweiten Anlauf gelöst',
    'tr.fb.best': 'Bester Zug: {san}', 'tr.fb.habit': 'Gewohnheit',
    'tr.fb.generic': 'Du hast {playedSan} gespielt; besser war {bestSan}.',
    'tr.fb.when.tomorrow': 'Kommt morgen wieder.', 'tr.fb.when.days': 'Kommt in {n} Tagen wieder.',
    'tr.fb.when.mastered': 'Gemeistert! Kommt in {n} Tagen wieder.',
    'tr.fb.game': 'In der Partie ansehen', 'tr.fb.next': 'Weiter (Enter)', 'tr.fb.finish': 'Abschließen (Enter)',
    'tr.sum.title': 'Runde geschafft', 'tr.sum.score': '{ok} von {n} im ersten Versuch gelöst',
    'tr.sum.skipped': '{n} übersprungen', 'tr.sum.cats': 'Nach Fehlerart', 'tr.sum.next': 'Nächste Wiederholungen',
    'tr.sum.tomorrow': '{n} morgen', 'tr.sum.week': '{n} diese Woche', 'tr.sum.none': 'Für die nächste Woche ist nichts eingeplant.',
    'tr.sum.done': 'Fertig', 'tr.sum.again': 'Noch eine Runde', 'tr.sum.empty': 'Es wurden keine Aufgaben gespielt.',
    'tr.saveFailed': 'Dein Trainingsfortschritt konnte nicht gespeichert werden.'
  }
});

const REPLY_DELAY = 450;
const WRONG_MARK_MS = 1100;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className, onClick) {
  const b = el('button', className, label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}

function ensureCss() {
  if (document.head.querySelector('link[data-training-css]')) return;
  const link = el('link');
  link.rel = 'stylesheet';
  link.href = 'chessmini://app/views/training.css';
  link.dataset.trainingCss = '';
  document.head.append(link);
}

const fromTo = (uci) => ({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
const formatDate = (endTime) =>
  new Date(endTime * 1000).toLocaleDateString(getLanguage(), { day: 'numeric', month: 'short', year: 'numeric' });

export async function mount(container, ctx) {
  const { api } = ctx;
  ensureCss();

  let alive = true;
  let screen = 'home';
  let puzzles = [];
  let games = [];
  let category = ctx.params?.category || null;
  let session = null;
  let cur = null;
  let ui = null;
  let board = null;
  let replyTimer = null;
  let markTimer = null;
  let saveChain = Promise.resolve();
  const details = new Map();
  const root = el('div', 'tr-root');
  container.append(root);

  const settings = () => ctx.settings;

  // ---------------------------------------------------------------- persistence

  // main replaces the puzzle by id, so puzzles added by a background analysis are never overwritten.
  // Runs even if the view is unmounted meanwhile (fair-play lock).
  function save(graded) {
    saveChain = saveChain
      .then(() => api.updatePuzzle(graded))
      .catch((error) => {
        console.warn(error);
        ctx.toast(t('tr.saveFailed'), 'error');
      });
  }

  function getDetail(gameId) {
    if (!details.has(gameId)) details.set(gameId, api.getAnalysis(gameId).catch(() => null));
    return details.get(gameId);
  }

  // ---------------------------------------------------------------- home

  function destroyBoard() {
    clearTimeout(replyTimer);
    clearTimeout(markTimer);
    if (board) {
      try { board.destroy(); } catch (error) { console.warn(error); }
      board = null;
    }
    ui = null;
    cur = null;
  }

  async function showHome() {
    screen = 'home';
    destroyBoard();
    root.replaceChildren(el('p', 'gl-muted', t('tr.loading')));
    [puzzles, games] = await Promise.all([api.getPuzzles(), api.listGames()]);
    if (alive && screen === 'home') renderHome();
  }

  function emptyState(icon, titleKey, textKey, buttonKey, onClick) {
    const box = el('div', 'empty');
    const iconEl = el('div', 'empty-icon', icon);
    iconEl.setAttribute('aria-hidden', 'true');
    box.append(iconEl, el('h2', '', t(titleKey)), el('p', '', t(textKey)));
    if (buttonKey) box.append(button(t(buttonKey), 'btn btn-primary', onClick));
    root.replaceChildren(box);
  }

  function practiceList() {
    return puzzles
      .filter((p) => !category || p.category === category)
      .sort((a, b) => (a.introduced ? 1 : 0) - (b.introduced ? 1 : 0) || a.due.localeCompare(b.due))
      .slice(0, settings().sessionSize);
  }

  function renderHome() {
    if (!settings().username) {
      return emptyState('♞', 'tr.empty.user.title', 'tr.empty.user.text', 'tr.empty.user.button', () => ctx.navigate('settings'));
    }
    if (!puzzles.length) {
      return games.some((g) => g.summary)
        ? emptyState('✓', 'tr.empty.clean.title', 'tr.empty.clean.text')
        : emptyState('♟', 'tr.empty.games.title', 'tr.empty.games.text', 'tr.empty.games.button', () => ctx.navigate('games'));
    }

    const day = today();
    const st = stats(puzzles, day);
    if (category && !st.byCategory[category]) category = null;
    const introducedToday = puzzles.filter((p) => p.introduced === day).length;
    const newLeft = Math.max(0, Math.min(st.newAvailable, settings().dailyNewPuzzles - introducedToday));
    const list = buildSession(puzzles, settings(), day, { category });
    const unlimited = { ...settings(), sessionSize: Infinity };

    const page = el('div', 'tr-home');
    page.append(el('h1', '', t('tr.title')));

    const cards = el('div', 'tr-stats');
    const stat = (label, value, extra = '') => {
      const c = el('div', `card tr-stat ${extra}`);
      c.append(el('div', 'tr-stat-value', value), el('div', 'tr-stat-label', label));
      cards.append(c);
    };
    stat(t('tr.stat.due'), String(st.dueToday), st.dueToday ? 'is-due' : '');
    stat(t('tr.stat.new'), String(newLeft));
    stat(t('tr.stat.solved'), `${st.solvedToday} / ${settings().sessionSize}`);
    stat(t('tr.stat.streak'), `🔥 ${st.streakDays}`);
    stat(t('tr.stat.mastered'), `${st.mastered} / ${st.total}`);
    page.append(cards);

    const card = el('section', 'card tr-start');
    card.append(el('h3', '', t('tr.cat.title')));
    const chips = el('div', 'tr-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', t('tr.cat.title'));
    const addChip = (value, label, count) => {
      const b = el('button', 'tr-chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(category === value));
      b.append(label, el('span', 'tr-chip-n', String(count)));
      b.addEventListener('click', () => {
        category = value;
        renderHome();
      });
      chips.append(b);
    };
    addChip(null, t('tr.cat.all'), buildSession(puzzles, unlimited, day).length);
    for (const cat of Object.keys(st.byCategory).sort((a, b) => st.byCategory[b].total - st.byCategory[a].total)) {
      addChip(cat, categoryLabel(cat), buildSession(puzzles, unlimited, day, { category: cat }).length);
    }
    card.append(chips);

    const action = el('div', 'tr-action');
    if (list.length) {
      const go = button(t(list.length === 1 ? 'tr.start.one' : 'tr.start', { n: list.length }), 'btn btn-primary tr-big', () => startSession(list));
      action.append(go);
    } else {
      action.append(
        el('h2', '', t(st.solvedToday ? 'tr.done.title' : 'tr.nothing.title')),
        el('p', 'card-help', t('tr.nothing.text')),
        button(t('tr.practice'), 'btn btn-primary tr-big', () => startSession(practiceList()))
      );
    }
    card.append(action, el('p', 'card-help tr-how', t('tr.how')));
    page.append(card);
    root.replaceChildren(page);
    (action.querySelector('.btn') || chips.firstChild).focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- session

  function startSession(list) {
    if (!list.length) return;
    session = { list, index: 0, results: [] };
    screen = 'play';
    buildPlay();
    loadPuzzle();
  }

  function buildPlay() {
    const play = el('div', 'tr-play');
    const left = el('div', 'tr-left');
    const boardHost = el('div', 'tr-board');
    left.append(boardHost);

    const right = el('div', 'tr-right');
    const top = el('div', 'tr-top');
    const progressText = el('span', 'tr-progress-text');
    top.append(progressText, button(t('tr.home'), 'btn btn-small', showHome));
    const bar = el('div', 'progress tr-bar');
    const fill = el('div');
    bar.append(fill);
    const title = el('h2', 'tr-heading');
    const context = el('p', 'gl-muted tr-context');
    const msg = el('div', 'tr-msg');
    msg.setAttribute('role', 'status');
    msg.setAttribute('aria-live', 'polite');
    const hint = el('div', 'tip-box tr-hint');
    hint.hidden = true;
    const hintBtn = button(`${t('tr.hint')} (H)`, 'btn', () => hintPress());
    const solBtn = button(`${t('tr.solution')} (S)`, 'btn', () => reveal());
    const skipBtn = button(t('tr.skip'), 'btn', () => skip());
    const actions = el('div', 'tr-buttons');
    actions.append(hintBtn, solBtn, skipBtn);
    const feedback = el('section', 'card tr-feedback');
    feedback.hidden = true;
    right.append(top, bar, title, context, msg, hint, actions, feedback);
    play.append(left, right);
    root.replaceChildren(play);

    board = createBoard(boardHost, { orientation: 'white' });
    ui = { progressText, fill, title, context, msg, hint, actions, hintBtn, solBtn, skipBtn, feedback };
  }

  function setMsg(text, kind = '') {
    ui.msg.textContent = text;
    ui.msg.className = `tr-msg ${kind}`;
  }

  function loadPuzzle() {
    clearTimeout(replyTimer);
    clearTimeout(markTimer);
    const p = session.list[session.index];
    const line = p.category === 'missedMate' && p.solutionPv?.length > 1 ? p.solutionPv : null;
    cur = { p, line, game: new Chess(p.fen), step: 0, failed: false, hints: 0, done: false, busy: false };
    getDetail(p.gameId); // prefetch for the feedback card
    const color = p.color === 'b' ? 'black' : 'white';
    board.clearMarks();
    board.setOrientation(color);
    board.setPosition(p.fen);
    const n = session.index + 1;
    ui.progressText.textContent = t('tr.progress', { n, total: session.list.length });
    ui.fill.style.width = `${((n - 1) / session.list.length) * 100}%`;
    ui.title.textContent = t(`tr.side.${p.color}`);
    ui.context.textContent = t('tr.context', { opponent: p.opponent, date: formatDate(p.endTime), playedSan: formatSan(p.playedSan) });
    ui.hint.hidden = true;
    ui.feedback.hidden = true;
    ui.actions.hidden = false;
    setMsg(t('tr.msg.start'));
    board.enableMoveInput(p.fen, onMove);
  }

  const expectedUci = () => (cur.step === 0 ? cur.p.solutions[0] : cur.line[cur.step]);

  function onMove(uci) {
    const c = cur;
    if (!c || c.done || c.busy) return false;
    const { from, to } = fromTo(uci);
    const trial = new Chess(c.game.fen());
    try {
      trial.move({ from, to, promotion: uci[4] });
    } catch {
      return false;
    }
    const mates = trial.isCheckmate();
    const line = c.line;
    const ok = !line
      ? c.p.solutions.includes(uci)
      : c.step === 0 ? c.p.solutions.includes(uci) || mates : uci === line[c.step] || mates;

    if (!ok) {
      c.failed = true;
      board.markSquare(to, 'bad');
      clearTimeout(markTimer);
      markTimer = setTimeout(() => {
        if (!alive || cur !== c || c.done) return;
        board.clearMarks();
        if (c.hints >= 2) board.markSquare(fromTo(expectedUci()).from, 'last');
      }, WRONG_MARK_MS);
      setMsg(t('tr.msg.wrong'), 'bad');
      return false;
    }

    c.game = trial;
    board.clearMarks();
    board.setPosition(trial.fen(), true);
    const last = c.step;
    const offLine = line && last === 0 && uci !== line[0] && !mates;
    if (!line || mates || offLine || last + 1 >= line.length) {
      finish('solved', to);
      return true;
    }
    // Forced mating line: the opponent answers, then the user continues.
    c.busy = true;
    board.disableMoveInput();
    setMsg(t('tr.msg.next'), 'good');
    replyTimer = setTimeout(() => {
      if (!alive || cur !== c || c.done) return;
      const reply = fromTo(line[last + 1]);
      trial.move({ ...reply, promotion: line[last + 1][4] });
      board.setPosition(trial.fen(), true);
      c.step = last + 2;
      c.busy = false;
      if (c.step >= line.length) return finish('solved', reply.to);
      board.enableMoveInput(trial.fen(), onMove);
    }, REPLY_DELAY);
    return true;
  }

  function hintPress() {
    const c = cur;
    if (!c || c.done || c.busy) return;
    c.hints += 1;
    ui.hint.hidden = false;
    if (c.hints === 1) {
      ui.hint.textContent = t('tr.hint.theme', { tip: categoryTip(c.p.category) });
    } else {
      const { from } = fromTo(expectedUci());
      clearTimeout(markTimer);
      board.clearMarks();
      board.markSquare(from, 'last');
      ui.hint.textContent = t('tr.hint.square', { square: from });
    }
  }

  function reveal() {
    const c = cur;
    if (!c || c.done || c.busy) return;
    c.failed = true;
    board.clearMarks();
    const uci = expectedUci();
    const alternatives = c.step === 0 ? c.p.solutions.slice(0, 3) : [uci];
    board.showArrows(alternatives.map((u) => ({ ...fromTo(u), kind: 'best' })));
    finish('revealed');
  }

  function skip() {
    const c = cur;
    if (!c || c.done || c.busy) return;
    session.results.push({ puzzle: c.p, correct: null });
    advance();
  }

  function finish(how, lastSquare) {
    const c = cur;
    c.done = true;
    board.disableMoveInput();
    clearTimeout(markTimer);
    if (how === 'solved' && lastSquare) board.markSquare(lastSquare, 'best');
    const correct = how === 'solved' && !c.failed;
    const graded = grade(c.p, correct, today());
    session.results.push({ puzzle: graded, correct });
    puzzles = puzzles.map((p) => (p.id === graded.id ? graded : p));
    save(graded);
    showFeedback(c, correct, how, graded);
  }

  async function explanation(p) {
    try {
      const detail = await getDetail(p.gameId);
      const mistake = detail?.plies.find((x) => x.ply === p.ply)?.mistake;
      if (mistake) return explainMistake(mistake);
    } catch (error) {
      console.warn(error);
    }
    return {
      title: categoryLabel(p.category),
      text: t('tr.fb.generic', { playedSan: formatSan(p.playedSan), bestSan: formatSan(p.bestSan) }),
      tip: categoryTip(p.category)
    };
  }

  async function showFeedback(c, correct, how, graded) {
    const info = await explanation(c.p);
    if (!alive || cur !== c) return;
    const last = session.index + 1 >= session.list.length;
    const card = ui.feedback;
    ui.actions.hidden = true;
    ui.hint.hidden = true;
    const head = el('div', `tr-fb-head ${correct ? 'ok' : 'bad'}`);
    const symbol = el('span', 'tr-fb-symbol', correct ? '✓' : '✗');
    symbol.setAttribute('aria-hidden', 'true');
    head.append(symbol, el('span', '', t(correct ? 'tr.fb.right' : how === 'revealed' ? 'tr.fb.revealed' : c.failed ? 'tr.fb.late' : 'tr.fb.wrong')));

    const days = Math.round((new Date(`${graded.due}T00:00`) - new Date(`${today()}T00:00`)) / 86400000);
    const when = graded.box >= MASTERED_BOX && correct
      ? t('tr.fb.when.mastered', { n: days })
      : days <= 1 ? t('tr.fb.when.tomorrow') : t('tr.fb.when.days', { n: days });

    const sev = c.p.severity;
    const badges = el('div', 'tr-fb-badges');
    const sym = el('span', `sym sev-${sev}`, severitySymbol(sev));
    sym.title = severityLabel(sev);
    badges.append(sym, el('span', `badge badge-${sev}`, info.title));

    const actions = el('div', 'tr-buttons');
    const next = button(t(last ? 'tr.fb.finish' : 'tr.fb.next'), 'btn btn-primary', advance);
    actions.append(next, button(t('tr.fb.game'), 'btn', () => ctx.navigate('games', { gameId: c.p.gameId, ply: c.p.ply })));
    card.replaceChildren(head, el('p', 'tr-fb-best', t('tr.fb.best', { san: formatSan(c.p.bestSan) })), badges,
      el('p', 'tr-fb-text', info.text), el('p', 'tip-box', `${t('tr.fb.habit')}: ${info.tip}`), el('p', 'gl-muted', when), actions);
    card.hidden = false;
    setMsg('');
    next.focus({ preventScroll: true });
  }

  function advance() {
    if (session.index + 1 >= session.list.length) return showSummary();
    session.index += 1;
    loadPuzzle();
  }

  // ---------------------------------------------------------------- summary

  function showSummary() {
    screen = 'summary';
    destroyBoard();
    const graded = session.results.filter((r) => r.correct !== null);
    const ok = graded.filter((r) => r.correct).length;
    const skipped = session.results.length - graded.length;
    const day = today();
    const inDays = (from, to) => puzzles.filter((p) => p.introduced && p.due >= addDays(day, from) && p.due <= addDays(day, to)).length;
    const tomorrow = inDays(1, 1);
    const week = inDays(2, 7);

    const card = el('section', 'card tr-summary');
    card.append(el('h1', '', t('tr.sum.title')));
    if (!graded.length) {
      card.append(el('p', '', t('tr.sum.empty')));
    } else {
      const score = el('div', 'tr-score');
      score.append(el('span', 'tr-score-n', `${ok} / ${graded.length}`), el('span', '', t('tr.sum.score', { ok, n: graded.length })));
      card.append(score);
      if (skipped) card.append(el('p', 'gl-muted', t('tr.sum.skipped', { n: skipped })));
      const byCat = new Map();
      for (const r of graded) {
        const e = byCat.get(r.puzzle.category) ?? { ok: 0, n: 0 };
        e.n += 1;
        if (r.correct) e.ok += 1;
        byCat.set(r.puzzle.category, e);
      }
      card.append(el('h3', '', t('tr.sum.cats')));
      const rows = el('div', 'tr-cats');
      for (const [cat, e] of byCat) {
        const row = el('div', 'tr-cat-row');
        const barEl = el('div', 'progress');
        const f = el('div');
        f.style.width = `${(e.ok / e.n) * 100}%`;
        barEl.append(f);
        row.append(el('span', '', categoryLabel(cat)), barEl, el('b', '', `${e.ok} / ${e.n}`));
        rows.append(row);
      }
      card.append(rows);
    }
    card.append(el('h3', '', t('tr.sum.next')));
    card.append(el('p', '', tomorrow || week
      ? [tomorrow && t('tr.sum.tomorrow', { n: tomorrow }), week && t('tr.sum.week', { n: week })].filter(Boolean).join(', ')
      : t('tr.sum.none')));
    const actions = el('div', 'tr-buttons');
    const done = button(t('tr.sum.done'), 'btn btn-primary', showHome);
    actions.append(done, button(t('tr.sum.again'), 'btn', async () => {
      const fresh = await api.getPuzzles();
      if (!alive) return;
      puzzles = fresh;
      startSession(buildSession(puzzles, settings(), today(), { category }).length
        ? buildSession(puzzles, settings(), today(), { category })
        : practiceList());
    }));
    card.append(actions);
    root.replaceChildren(card);
    done.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- keyboard

  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input, select, textarea')) return;
    const key = event.key.toLowerCase();
    if (key === 'escape' && screen !== 'home') {
      event.preventDefault();
      showHome();
    } else if (screen === 'play' && cur) {
      if (key === 'enter' && cur.done && !ui.feedback.hidden) {
        event.preventDefault();
        advance();
      } else if (key === 'h') hintPress();
      else if (key === 's') reveal();
    }
  }
  document.addEventListener('keydown', onKey);

  await showHome();
  return {
    unmount() {
      alive = false;
      document.removeEventListener('keydown', onKey);
      destroyBoard();
    }
  };
}
