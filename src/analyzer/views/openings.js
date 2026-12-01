import { addStrings, getLanguage, t } from '../i18n.js';
import { categoryLabel } from '../explain.js';
import { openingStats } from '../stats.js';
import { ensureCss } from './progress.js';

addStrings({
  en: {
    'o.title': 'Openings', 'o.sub': 'How your openings really perform',
    'o.empty.title': 'No openings yet', 'o.empty.text': 'Import your chess.com games to see how your openings perform.',
    'o.guide': 'Below 1200, openings matter less than not blundering: develop your pieces, castle, fight for the center. Fix openings flagged "early trouble" first, because there you already go wrong in the first 10 moves.',
    'o.white': 'As White', 'o.black': 'As Black',
    'o.none': 'No games with this color yet.',
    'o.col.name': 'Opening', 'o.col.games': 'Games', 'o.col.wdl': 'W / D / L', 'o.col.score': 'Score', 'o.col.acc': 'Accuracy',
    'o.col.first': '1st error', 'o.col.firstTip': 'Average move number of your first mistake or blunder',
    'o.col.cat': 'Typical first error', 'o.col.flags': 'Flags',
    'o.flag.problem': 'Problem', 'o.flag.problemTip': '3+ games and a score below 40%',
    'o.flag.early': 'Early trouble', 'o.flag.earlyTip': 'On average your first mistake comes by move 10',
    'o.move': 'Move {n}', 'o.na': '–', 'o.analyzedHint': '{n} of {total} analyzed',
    'o.games': 'Games in this opening, newest first. Open one to see the first mistake.',
    'o.res.win': 'Win', 'o.res.loss': 'Loss', 'o.res.draw': 'Draw', 'o.noMistake': 'no mistake found', 'o.notAnalyzed': 'not analyzed',
    'o.unknown': 'Unknown opening', 'o.open': 'Show details', 'o.close': 'Hide details'
  },
  de: {
    'o.title': 'Eröffnungen', 'o.sub': 'Wie deine Eröffnungen wirklich laufen',
    'o.empty.title': 'Noch keine Eröffnungen', 'o.empty.text': 'Importiere deine chess.com-Partien, um zu sehen, wie deine Eröffnungen laufen.',
    'o.guide': 'Unter 1200 sind Eröffnungen weniger wichtig als keine Patzer: Figuren entwickeln, rochieren, das Zentrum bekämpfen. Behebe zuerst Eröffnungen mit „Früher Ärger“, denn dort passieren schon in den ersten 10 Zügen Fehler.',
    'o.white': 'Mit Weiß', 'o.black': 'Mit Schwarz',
    'o.none': 'Noch keine Partien mit dieser Farbe.',
    'o.col.name': 'Eröffnung', 'o.col.games': 'Partien', 'o.col.wdl': 'S / R / N', 'o.col.score': 'Punkte', 'o.col.acc': 'Genauigkeit',
    'o.col.first': '1. Fehler', 'o.col.firstTip': 'Durchschnittliche Zugnummer deines ersten Fehlers oder Patzers',
    'o.col.cat': 'Typischer erster Fehler', 'o.col.flags': 'Hinweise',
    'o.flag.problem': 'Problem', 'o.flag.problemTip': '3+ Partien und weniger als 40% der Punkte',
    'o.flag.early': 'Früher Ärger', 'o.flag.earlyTip': 'Dein erster Fehler kommt im Schnitt bis Zug 10',
    'o.move': 'Zug {n}', 'o.na': '–', 'o.analyzedHint': '{n} von {total} analysiert',
    'o.games': 'Partien in dieser Eröffnung, neueste zuerst. Öffne eine, um den ersten Fehler zu sehen.',
    'o.res.win': 'Sieg', 'o.res.loss': 'Niederlage', 'o.res.draw': 'Remis', 'o.noMistake': 'kein Fehler gefunden', 'o.notAnalyzed': 'nicht analysiert',
    'o.unknown': 'Unbekannte Eröffnung', 'o.open': 'Details zeigen', 'o.close': 'Details verbergen'
  }
});

const expanded = new Set();
const moveNo = (ply) => Math.ceil(ply / 2);
const pct = (x) => `${Math.round(x * 100)}%`;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function wdlBar(s) {
  const bar = el('div', 'wdl');
  bar.title = `${s.win} / ${s.draw} / ${s.loss}`;
  for (const [cls, n] of [['w', s.win], ['d', s.draw], ['l', s.loss]]) {
    const part = el('span', cls);
    part.style.width = `${(n / s.games) * 100}%`;
    bar.append(part);
  }
  return bar;
}

function cell(content, className) {
  const td = el('td', className);
  if (content instanceof Node) td.append(content); else td.textContent = content;
  return td;
}

function flags(s) {
  const box = el('span');
  for (const [on, key, cls] of [[s.problem, 'problem', 'badge-blunder'], [s.earlyTrouble, 'early', 'badge-mistake']]) {
    if (!on) continue;
    const b = el('span', `badge op-flag ${cls}`, t(`o.flag.${key}`));
    b.title = t(`o.flag.${key}Tip`);
    box.append(b);
  }
  return box;
}

function dataCells(s) {
  return [
    cell(String(s.games), 'num'),
    cell(wdlBar(s)),
    cell(pct(s.scorePct), `num ${s.scorePct >= 0.5 ? 'win' : s.scorePct < 0.4 ? 'loss' : ''}`),
    cell(s.avgAccuracy === null ? t('o.na') : `${Math.round(s.avgAccuracy)}%`, 'num'),
    cell(s.avgFirstMistakeMove === null ? t('o.na') : String(Math.round(s.avgFirstMistakeMove)), 'num'),
    cell(s.firstMistakeCategory ? categoryLabel(s.firstMistakeCategory) : t('o.na'), 'col-cat'),
    cell(flags(s), 'c-flagcell')
  ];
}

function gamesRow(s, navigate, cols) {
  const tr = el('tr', 'op-games');
  const td = el('td');
  td.colSpan = cols;
  const list = el('ul');
  for (const g of s.list) {
    const li = el('li');
    const a = el('a');
    a.href = '#';
    a.addEventListener('click', (event) => {
      event.preventDefault();
      navigate('games', g.firstMistakePly ? { gameId: g.id, ply: g.firstMistakePly } : { gameId: g.id });
    });
    const when = new Date(g.endTime * 1000).toLocaleDateString(getLanguage(), { day: 'numeric', month: 'short', year: 'numeric' });
    const note = g.firstMistakePly ? `${t('o.move', { n: moveNo(g.firstMistakePly) })} · ${categoryLabel(g.category)}` : t(g.analyzed ? 'o.noMistake' : 'o.notAnalyzed');
    a.append(el('span', '', when), el('span', '', g.opponent ?? ''), el('span', g.result, t(`o.res.${g.result}`)), el('span', '', note));
    li.append(a);
    list.append(li);
  }
  td.append(list);
  tr.append(td);
  return tr;
}

function section(color, families, navigate) {
  const card = el('section', 'card op-card');
  card.append(el('h2', '', t(`o.${color}`)));
  if (!families.length) { card.append(Object.assign(el('p', 'card-help', t('o.none')), { style: 'padding:0 16px 14px' })); return card; }

  const table = el('table', 'op-table');
  const head = el('thead');
  const hr = el('tr');
  const cols = [['name', 'c-name'], ['games', 'c-games num'], ['wdl', 'c-wdl'], ['score', 'c-score num'], ['acc', 'c-acc num'], ['first', 'c-first num'], ['cat', 'c-cat col-cat'], ['flags', 'c-flags']];
  for (const [key, cls] of cols) {
    const th = el('th', cls, t(`o.col.${key}`));
    th.scope = 'col';
    if (key === 'first') th.title = t('o.col.firstTip');
    hr.append(th);
  }
  head.append(hr);
  table.append(head);
  const body = el('tbody');
  table.append(body);

  const rows = (s, id, level) => {
    const tr = el('tr', level ? 'op-sub' : 'op-fam');
    tr.tabIndex = 0;
    tr.dataset.id = id;
    tr.setAttribute('aria-expanded', String(expanded.has(id)));
    const first = el('td');
    const caret = el('span', 'op-caret', '▸');
    caret.setAttribute('aria-hidden', 'true');
    first.append(caret, document.createTextNode(s.name || t('o.unknown')));
    first.title = s.name;
    tr.append(first, ...dataCells(s));
    return tr;
  };

  const draw = () => {
    body.replaceChildren();
    for (const fam of families) {
      const famId = `${color}|${fam.name}`;
      const famRow = rows(fam, famId, 0);
      body.append(famRow);
      if (expanded.has(famId)) {
        // A single-opening family has nothing to split: show its games directly.
        if (fam.openings.length > 1) {
          for (const op of fam.openings) {
            const id = `${famId}|${op.name}`;
            body.append(rows(op, id, 1));
            if (expanded.has(id)) body.append(gamesRow(op, navigate, cols.length));
          }
        } else body.append(gamesRow(fam, navigate, cols.length));
      }
    }
  };
  const toggle = (event) => {
    const tr = event.target.closest('tr.op-fam, tr.op-sub');
    if (!tr || event.target.closest('a')) return;
    const id = tr.dataset.id;
    if (expanded.has(id)) expanded.delete(id); else expanded.add(id);
    draw();
    [...body.querySelectorAll('tr[data-id]')].find((r) => r.dataset.id === id)?.focus();
  };
  body.addEventListener('click', toggle);
  body.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('tr')) { event.preventDefault(); toggle(event); }
  });
  draw();
  card.append(table);
  return card;
}

export async function mount(container, ctx) {
  ensureCss();
  const games = await ctx.api.listGames();
  const head = el('div', 'pg-head');
  head.append(el('h1', '', t('o.title')), el('span', 'pg-sub', t('o.sub')));
  container.append(head);
  if (!games.length) {
    const empty = el('div', 'empty');
    empty.innerHTML = '<div class="empty-icon" aria-hidden="true">♗</div><h2></h2><p></p>';
    empty.querySelector('h2').textContent = t('o.empty.title');
    empty.querySelector('p').textContent = t('o.empty.text');
    container.append(empty);
    return;
  }
  const guide = el('div', 'card op-guide');
  guide.append(el('p', '', t('o.guide')));
  const stats = openingStats(games);
  container.append(guide, section('white', stats.white, ctx.navigate), section('black', stats.black, ctx.navigate));
}
