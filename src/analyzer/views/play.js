// Play against a Stockfish bot with a chosen strength and opening; finished games can be analyzed.
import { Chess } from 'chess.js';
import { addStrings, formatSan, getLanguage, t } from '../i18n.js';
import { createBoard } from '../board.js';
import { Engine } from '../engine.js';
import { analysisQueue } from '../analysis.js';
import {
  LEVELS, OPENINGS, bookMove, closestLevel, engineRequest, openingById, pickEngineMove, requiredFirstMoves
} from '../bot.js';

addStrings({
  en: {
    'p.title': 'Play the bot', 'p.sub': 'Pick a strength and the opening the bot should play.',
    'p.level': 'Strength', 'p.level.max': 'Max', 'p.level.rec': 'recommended',
    'p.level.d0': 'Makes big mistakes and often leaves pieces hanging.',
    'p.level.d1': 'Plays sensible moves but still blunders now and then.',
    'p.level.d2': 'Solid club player – punishes loose pieces.',
    'p.level.d3': 'Strong – you will need to play really well.',
    'p.level.d4': 'Full engine strength.',
    'p.opening': 'Bot opening', 'p.opening.any': 'Any (engine decides)',
    'p.opening.white': 'Bot plays White', 'p.opening.black': 'Bot plays Black',
    'p.opening.hintW': 'The bot plays White, you play Black.',
    'p.opening.hintB': 'The bot plays Black, you play White. It appears after 1.{moves}.',
    'p.color': 'Your color', 'p.color.white': 'White', 'p.color.random': 'Random', 'p.color.black': 'Black',
    'p.start': 'Start game',
    'p.vs': 'You vs. bot ≈{elo}', 'p.bot': 'Bot ≈{elo}', 'p.you': 'You',
    'p.turn.you': 'Your move', 'p.turn.bot': 'Bot is thinking…', 'p.check': 'Check!',
    'p.book': 'Opening: {name}', 'p.book.left': 'Out of book – from here on the bot plays on its own.',
    'p.book.youLeft': 'You left the {name} with {move}; the bot now plays on its own.',
    'p.moves': 'Moves', 'p.takeback': 'Take back', 'p.resign': 'Resign', 'p.new': 'New game',
    'p.resign.confirm': 'Resign this game?',
    'p.over.win': 'You won!', 'p.over.loss': 'You lost', 'p.over.draw': 'Draw',
    'p.reason.checkmated': 'by checkmate', 'p.reason.resigned': 'by resignation', 'p.reason.stalemate': 'by stalemate',
    'p.reason.repetition': 'by repetition', 'p.reason.insufficient': 'insufficient material', 'p.reason.50move': '50-move rule',
    'p.analyze': 'Analyze this game', 'p.rematch': 'Rematch', 'p.change': 'Change settings',
    'p.engineError': 'The bot could not move. Try again or start a new game.'
  },
  de: {
    'p.title': 'Gegen den Bot spielen', 'p.sub': 'Wähle die Spielstärke und die Eröffnung, die der Bot spielen soll.',
    'p.level': 'Spielstärke', 'p.level.max': 'Max', 'p.level.rec': 'empfohlen',
    'p.level.d0': 'Macht grobe Fehler und lässt oft Figuren hängen.',
    'p.level.d1': 'Spielt vernünftige Züge, patzt aber noch ab und zu.',
    'p.level.d2': 'Solider Vereinsspieler – bestraft ungedeckte Figuren.',
    'p.level.d3': 'Stark – du musst richtig gut spielen.',
    'p.level.d4': 'Volle Engine-Stärke.',
    'p.opening': 'Eröffnung des Bots', 'p.opening.any': 'Beliebig (Engine entscheidet)',
    'p.opening.white': 'Bot spielt Weiß', 'p.opening.black': 'Bot spielt Schwarz',
    'p.opening.hintW': 'Der Bot spielt Weiß, du spielst Schwarz.',
    'p.opening.hintB': 'Der Bot spielt Schwarz, du spielst Weiß. Sie entsteht nach 1.{moves}.',
    'p.color': 'Deine Farbe', 'p.color.white': 'Weiß', 'p.color.random': 'Zufall', 'p.color.black': 'Schwarz',
    'p.start': 'Partie starten',
    'p.vs': 'Du gegen Bot ≈{elo}', 'p.bot': 'Bot ≈{elo}', 'p.you': 'Du',
    'p.turn.you': 'Du bist am Zug', 'p.turn.bot': 'Bot denkt …', 'p.check': 'Schach!',
    'p.book': 'Eröffnung: {name}', 'p.book.left': 'Buch verlassen – ab hier spielt der Bot selbstständig.',
    'p.book.youLeft': 'Du hast die {name} mit {move} verlassen – der Bot spielt jetzt selbstständig.',
    'p.moves': 'Züge', 'p.takeback': 'Zug zurück', 'p.resign': 'Aufgeben', 'p.new': 'Neue Partie',
    'p.resign.confirm': 'Diese Partie aufgeben?',
    'p.over.win': 'Gewonnen!', 'p.over.loss': 'Verloren', 'p.over.draw': 'Remis',
    'p.reason.checkmated': 'durch Schachmatt', 'p.reason.resigned': 'durch Aufgabe', 'p.reason.stalemate': 'durch Patt',
    'p.reason.repetition': 'durch Zugwiederholung', 'p.reason.insufficient': 'zu wenig Material', 'p.reason.50move': '50-Züge-Regel',
    'p.analyze': 'Partie analysieren', 'p.rematch': 'Revanche', 'p.change': 'Einstellungen ändern',
    'p.engineError': 'Der Bot konnte nicht ziehen. Versuch es erneut oder starte eine neue Partie.'
  }
});

const MIN_THINK_MS = 450; // so instant replies at low depth still feel like a move
const levelLabel = (level) => (level.max ? t('p.level.max') : `≈${level.elo}`);
const openingName = (opening) => opening?.name[getLanguage()] ?? opening?.name.en ?? '';
const levelHint = (level) => t(`p.level.d${level.max ? 4 : level.elo < 1000 ? 0 : level.elo < 1400 ? 1 : level.elo < 2000 ? 2 : 3}`);

// Module state survives the view being unmounted (tab switch or fair-play lock).
const setup = { elo: null, openingId: 'any', color: 'white' };
let game = null; // { chess, me, level, opening, inBook, bookNote, over, saved }
let engine = null;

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

function botEngine() {
  if (!engine) engine = new Engine();
  return engine;
}

function newGame() {
  const level = LEVELS.find((l) => l.elo === setup.elo) ?? LEVELS[2];
  const opening = openingById(setup.openingId);
  let me = setup.color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : setup.color === 'black' ? 'b' : 'w';
  if (opening) me = opening.side === 'w' ? 'b' : 'w';
  game = { chess: new Chess(), me, level, opening, inBook: Boolean(opening), bookNote: null, over: null, saved: null };
}

function overState(chess) {
  if (!chess.isGameOver()) return null;
  if (chess.isCheckmate()) return { winner: chess.turn() === 'w' ? 'b' : 'w', reason: 'checkmated' };
  const reason = chess.isStalemate() ? 'stalemate' : chess.isInsufficientMaterial() ? 'insufficient'
    : chess.isThreefoldRepetition() ? 'repetition' : '50move';
  return { winner: null, reason };
}

function resultFor(over, me) {
  if (!over.winner) return 'draw';
  return over.winner === me ? 'win' : 'loss';
}

// ---------------------------------------------------------------- setup screen
function mountSetup(container, ctx, recommended) {
  const root = el('div', 'view-inner play-setup');
  root.append(el('h1', '', t('p.title')), el('p', 'card-help', t('p.sub')));

  const levelCard = el('section', 'card');
  levelCard.append(el('h3', '', t('p.level')));
  const levels = el('div', 'play-levels');
  const hint = el('p', 'gl-muted');
  for (const level of LEVELS) {
    const b = button(levelLabel(level), 'btn play-level', () => { setup.elo = level.elo; render(); });
    b.dataset.elo = level.elo;
    if (level.elo === recommended.elo) b.append(el('small', '', t('p.level.rec')));
    levels.append(b);
  }
  levelCard.append(levels, hint);

  const openingCard = el('section', 'card');
  openingCard.append(el('h3', '', t('p.opening')));
  const select = el('select', 'play-select');
  select.setAttribute('aria-label', t('p.opening'));
  select.append(new Option(t('p.opening.any'), 'any'));
  for (const side of ['w', 'b']) {
    const group = document.createElement('optgroup');
    group.label = t(side === 'w' ? 'p.opening.white' : 'p.opening.black');
    for (const opening of OPENINGS.filter((o) => o.side === side)) group.append(new Option(openingName(opening), opening.id));
    select.append(group);
  }
  select.value = setup.openingId;
  select.addEventListener('change', () => { setup.openingId = select.value; render(); });
  const openingHint = el('p', 'gl-muted');
  openingCard.append(select, openingHint);

  const colorCard = el('section', 'card');
  colorCard.append(el('h3', '', t('p.color')));
  const colors = el('div', 'play-colors');
  for (const color of ['white', 'random', 'black']) {
    const b = button(t(`p.color.${color}`), 'btn', () => { setup.color = color; render(); });
    b.dataset.color = color;
    colors.append(b);
  }
  colorCard.append(colors);

  const start = button(t('p.start'), 'btn btn-primary play-start', () => {
    newGame();
    ctx.navigate('play');
  });
  root.append(levelCard, openingCard, colorCard, start);
  container.append(root);

  function render() {
    const level = LEVELS.find((l) => l.elo === setup.elo);
    for (const b of levels.children) b.classList.toggle('active', Number(b.dataset.elo) === setup.elo);
    hint.textContent = levelHint(level);
    const opening = openingById(setup.openingId);
    openingHint.textContent = !opening ? ''
      : opening.side === 'w' ? t('p.opening.hintW')
        : t('p.opening.hintB', { moves: requiredFirstMoves(opening).map(formatSan).join(' / 1.') });
    for (const b of colors.children) {
      b.classList.toggle('active', !opening && b.dataset.color === setup.color);
      b.disabled = Boolean(opening);
    }
  }
  render();
  return undefined;
}

// ---------------------------------------------------------------- game screen
function mountGame(container, ctx) {
  const g = game;
  const myColor = g.me === 'w' ? 'white' : 'black';
  let thinking = false;
  let alive = true;

  const root = el('div', 'review');
  const left = el('div', 'rv-left');
  const right = el('div', 'rv-right');
  root.append(left, right);
  const topPlayer = el('div', 'rv-player');
  const bottomPlayer = el('div', 'rv-player');
  const boardRow = el('div', 'rv-boardrow');
  const spacer = el('div', 'evalbar');
  spacer.style.visibility = 'hidden';
  const boardHost = el('div', 'rv-board');
  boardRow.append(spacer, boardHost);
  const controls = el('div', 'rv-controls');
  left.append(topPlayer, boardRow, bottomPlayer, controls);

  const header = el('div', 'rv-header');
  const title = el('h2', 'rv-title', t('p.vs', { elo: levelLabel(g.level).replace('≈', '') }));
  header.append(title, el('div', 'gl-muted', g.opening ? openingName(g.opening) : t('p.opening.any')));
  const statusCard = el('section', 'card play-status');
  statusCard.setAttribute('aria-live', 'polite');
  const movesCard = el('section', 'card');
  const moveList = el('div', 'rv-moves');
  movesCard.append(el('h3', '', t('p.moves')), moveList);
  right.append(header, statusCard, movesCard);
  container.append(root);

  const takeback = button(t('p.takeback'), 'btn', () => {
    if (g.over) return;
    if (thinking) botEngine().stop();
    thinking = false;
    g.chess.undo();
    if (g.chess.turn() !== g.me) g.chess.undo();
    g.bookNote = null;
    g.inBook = Boolean(g.opening);
    update();
  });
  const resign = button(t('p.resign'), 'btn btn-danger', () => {
    if (g.over || !window.confirm(t('p.resign.confirm'))) return;
    if (thinking) botEngine().stop();
    thinking = false;
    g.over = { winner: g.me === 'w' ? 'b' : 'w', reason: 'resigned' };
    update();
  });
  const fresh = button(t('p.new'), 'btn', () => {
    if (thinking) botEngine().stop();
    game = null;
    ctx.navigate('play');
  });
  controls.append(takeback, resign, el('span', 'spacer'), fresh);

  const board = createBoard(boardHost, { orientation: myColor });

  function players() {
    const node = (name, color) => {
      const inner = el('div', 'rv-player-inner');
      inner.append(el('span', `dot ${color}`), el('b', '', name));
      return inner;
    };
    const botColor = myColor === 'white' ? 'black' : 'white';
    topPlayer.replaceChildren(node(t('p.bot', { elo: levelLabel(g.level).replace('≈', '') }), botColor));
    bottomPlayer.replaceChildren(node(t('p.you'), myColor));
  }

  function renderMoves() {
    moveList.replaceChildren();
    const history = g.chess.history();
    history.forEach((san, i) => {
      if (i % 2 === 0) moveList.append(el('span', 'mv-num', `${i / 2 + 1}.`));
      const b = el('span', `mv${(i % 2 === 0 ? 'w' : 'b') === g.me ? ' mine' : ''}${i === history.length - 1 ? ' current' : ''}`, formatSan(san));
      moveList.append(b);
    });
    moveList.scrollTop = moveList.scrollHeight;
  }

  function renderStatus() {
    statusCard.replaceChildren();
    if (g.over) {
      const result = resultFor(g.over, g.me);
      statusCard.classList.add(`over-${result}`);
      statusCard.append(el('h2', `play-result ${result}`, t(`p.over.${result}`)),
        el('p', 'gl-muted', t(`p.reason.${g.over.reason}`)));
      const row = el('div', 'row');
      row.append(button(t('p.analyze'), 'btn btn-primary', analyze),
        button(t('p.rematch'), 'btn', () => {
          setup.openingId = g.opening?.id ?? 'any';
          setup.elo = g.level.elo;
          setup.color = g.me === 'w' ? 'white' : 'black';
          newGame();
          ctx.navigate('play');
        }),
        button(t('p.change'), 'btn', () => { game = null; ctx.navigate('play'); }));
      statusCard.append(row);
      return;
    }
    statusCard.className = 'card play-status';
    const turn = g.chess.turn() === g.me ? t('p.turn.you') : t('p.turn.bot');
    statusCard.append(el('h3', 'play-turn', g.chess.isCheck() ? `${turn} · ${t('p.check')}` : turn));
    if (g.opening && g.inBook) statusCard.append(el('p', 'gl-muted', `📖 ${t('p.book', { name: openingName(g.opening) })}`));
    if (g.bookNote) statusCard.append(el('p', 'gl-muted', g.bookNote));
  }

  async function analyze() {
    if (!g.saved) {
      const chess = new Chess();
      for (const san of g.chess.history()) chess.move(san);
      const botName = `Bot ${levelLabel(g.level)}`;
      chess.setHeader('White', g.me === 'w' ? 'You' : botName);
      chess.setHeader('Black', g.me === 'b' ? 'You' : botName);
      const result = resultFor(g.over, g.me);
      chess.setHeader('Result', !g.over.winner ? '1/2-1/2' : g.over.winner === 'w' ? '1-0' : '0-1');
      try {
        g.saved = await ctx.api.addBotGame({
          id: `bot-${Date.now()}`,
          pgn: chess.pgn(),
          color: myColor,
          result,
          resultDetail: g.over.reason,
          botElo: g.level.elo,
          opponent: 'Bot', // the rating (botElo) is shown next to the name
          opening: g.opening ? openingName(g.opening) : ''
        });
      } catch (error) {
        ctx.toast(error.message, 'error');
        return;
      }
    }
    analysisQueue.enqueue([g.saved.id], { front: true });
    ctx.navigate('games', { gameId: g.saved.id });
  }

  function finishIfOver() {
    if (!g.over) g.over = overState(g.chess);
    return Boolean(g.over);
  }

  async function botMove() {
    if (!alive || g.over || g.chess.turn() === g.me || thinking) return;
    thinking = true;
    update();
    const started = Date.now();
    const startFen = g.chess.fen();
    let uci = null;
    let san = g.inBook ? bookMove(g.opening, g.chess.history()) : null;
    try {
      if (!san) {
        if (g.inBook) {
          g.inBook = false;
          g.bookNote = t('p.book.left');
        }
        const { lines } = await botEngine().analyze(startFen, engineRequest(g.level));
        if (!alive || g !== game || g.chess.fen() !== startFen) return;
        const legal = g.chess.moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion ?? ''));
        uci = pickEngineMove(lines, g.level, legal);
      }
      const wait = MIN_THINK_MS - (Date.now() - started);
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      if (!alive || g !== game || g.chess.fen() !== startFen) return; // taken back or left meanwhile
      if (san) g.chess.move(san);
      else g.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    } catch (error) {
      if (error?.code !== 'STOPPED') ctx.toast(t('p.engineError'), 'error');
      return;
    } finally {
      thinking = false;
    }
    finishIfOver();
    update();
  }

  function onUserMove(uci) {
    if (g.over || thinking || g.chess.turn() !== g.me) return false;
    try {
      const before = g.chess.history();
      g.chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      // Leaving the book line yourself is worth a word: the bot will improvise from here.
      if (g.inBook && !bookMove(g.opening, g.chess.history())) {
        g.inBook = false;
        const move = g.chess.history().slice(-1)[0];
        g.bookNote = before.length < 2 && g.opening.side === 'b'
          ? t('p.book.youLeft', { name: openingName(g.opening), move: formatSan(move) })
          : t('p.book.left');
      }
    } catch {
      return false;
    }
    finishIfOver();
    update();
    return true;
  }

  function update() {
    if (!alive) return;
    board.clearMarks();
    board.setPosition(g.chess.fen(), true);
    const last = g.chess.history({ verbose: true }).slice(-1)[0];
    if (last) {
      board.markSquare(last.from, 'last');
      board.markSquare(last.to, 'last');
    }
    if (!g.over && !thinking && g.chess.turn() === g.me) board.enableMoveInput(g.chess.fen(), onUserMove);
    else board.disableMoveInput();
    takeback.disabled = Boolean(g.over) || g.chess.history().length < (g.me === 'w' ? 1 : 2);
    resign.disabled = Boolean(g.over);
    players();
    renderMoves();
    renderStatus();
    if (!g.over && !thinking && g.chess.turn() !== g.me) botMove();
  }

  update();
  return {
    unmount() {
      alive = false;
      if (thinking) botEngine().stop(); // remount (e.g. after the fair-play lock) asks the bot again
      thinking = false;
      board.destroy();
    }
  };
}

export async function mount(container, ctx) {
  if (game) return mountGame(container, ctx);
  const games = await ctx.api.listGames().catch(() => []);
  const rated = games.filter((g) => g.rated && Number.isFinite(g.myRating)).sort((a, b) => b.endTime - a.endTime);
  const latest = rated.find((g) => g.timeClass === 'rapid') ?? rated[0];
  const recommended = closestLevel((latest?.myRating ?? 700) + 100); // a bit stronger than you
  if (setup.elo === null) setup.elo = recommended.elo;
  return mountSetup(container, ctx, recommended);
}
