// Plain-language explanations of mistakes. Shared by the Games, Training and Progress views.
import { t, addStrings, getLanguage, formatSan } from './i18n.js';

addStrings({
  en: {
    'cat.hungPiece': 'Hanging piece',
    'cat.ignoredThreat': 'Threat ignored',
    'cat.allowedFork': 'Fork allowed',
    'cat.allowedMate': 'Mate allowed',
    'cat.missedMate': 'Mate missed',
    'cat.missedCapture': 'Capture missed',
    'cat.missedMaterial': 'Material missed',
    'cat.lostMaterial': 'Tactic missed',
    'cat.positional': 'Better move missed',
    'sev.blunder': 'Blunder',
    'sev.mistake': 'Mistake',
    'sev.inaccuracy': 'Inaccuracy',

    'tip.hungPiece': 'Before every move: which of my pieces are attacked or undefended?',
    'tip.ignoredThreat': 'Before your own plan, ask: what does my opponent\'s last move threaten?',
    'tip.allowedFork': 'Before moving, look for squares where one enemy piece could attack two of yours (knights love this).',
    'tip.allowedMate': 'Before every move, check all of your opponent\'s checks, especially towards your king.',
    'tip.missedMate': 'Check every check first: sometimes one of them leads straight to mate.',
    'tip.missedCapture': 'Before every move: did my opponent leave a piece undefended?',
    'tip.missedMaterial': 'Look at checks, captures and threats for both sides before you decide.',
    'tip.lostMaterial': 'After choosing a candidate move, ask: what is my opponent\'s strongest reply?',
    'tip.positional': 'When nothing is tactical: develop pieces, secure your king and improve your worst piece.',

    'ex.hung.moved': 'With {playedSan} you put {piece} on {square}, where it can be captured. After {replySan} it is gone.',
    'ex.hung.removedDefender': '{playedSan} gave up the protection of {piece} on {square}. After {replySan} it is gone.',
    'ex.hung.openedLine': '{playedSan} opened a line to {piece} on {square}. After {replySan} it is gone.',
    'ex.hung.plain': 'Your {piece} on {square} was undefended. After {replySan} it is gone.',
    'ex.ignored': '{Piece} on {square} was attacked by {attacker} on {attackerSquare}, but you did not react. After {replySan} it is gone.',
    'ex.fork': 'After {playedSan}, your opponent played {replySan}: {forker} on {square} attacks {targets} at once.',
    'ex.mate1': 'After {playedSan}, your opponent has checkmate: {replySan}.',
    'ex.mateN': 'After {playedSan}, your opponent has mate in {mateIn}: {replySan}.',
    'ex.missedMate': 'You had mate in {mateIn}: {bestSan}. Instead you played {playedSan}.',
    'ex.missedCapture': '{Piece} on {square} was free: {bestSan} would have won it.',
    'ex.missedMaterial.freePiece': '{bestSan} would have won an undefended piece (about {amount} points of material).',
    'ex.missedMaterial.fork': '{bestSan} forks two pieces and wins about {amount} points of material.',
    'ex.missedMaterial.tactic': '{bestSan} wins about {amount} points of material with a tactic you overlooked.',
    'ex.lost': '{playedSan} loses about {amount} points of material to a tactic: {replySan} starts it.',
    'ex.positional.big': 'A better move was {bestSan}. {playedSan} made your position clearly worse.',
    'ex.positional.small': 'A better move was {bestSan}. {playedSan} made your position slightly worse.',
    'ex.positional.nobest': '{playedSan} made your position worse.',
    'piece.p': 'pawn', 'piece.n': 'knight', 'piece.b': 'bishop', 'piece.r': 'rook', 'piece.q': 'queen', 'piece.k': 'king'
  },
  de: {
    'cat.hungPiece': 'Hängende Figur',
    'cat.ignoredThreat': 'Drohung übersehen',
    'cat.allowedFork': 'Gabel zugelassen',
    'cat.allowedMate': 'Matt zugelassen',
    'cat.missedMate': 'Matt verpasst',
    'cat.missedCapture': 'Figur nicht geschlagen',
    'cat.missedMaterial': 'Material verpasst',
    'cat.lostMaterial': 'Taktik übersehen',
    'cat.positional': 'Besseren Zug verpasst',
    'sev.blunder': 'Patzer',
    'sev.mistake': 'Fehler',
    'sev.inaccuracy': 'Ungenauigkeit',

    'tip.hungPiece': 'Vor jedem Zug: Welche meiner Figuren sind angegriffen oder ungedeckt?',
    'tip.ignoredThreat': 'Frage dich vor deinem eigenen Plan: Was droht der letzte Zug meines Gegners?',
    'tip.allowedFork': 'Suche vor dem Ziehen Felder, von denen eine gegnerische Figur zwei von deinen angreifen könnte (Springer lieben das).',
    'tip.allowedMate': 'Prüfe vor jedem Zug alle Schachgebote des Gegners, vor allem gegen deinen König.',
    'tip.missedMate': 'Prüfe zuerst jedes Schach: Manchmal führt eines direkt zum Matt.',
    'tip.missedCapture': 'Vor jedem Zug: Hat mein Gegner eine Figur ungedeckt stehen lassen?',
    'tip.missedMaterial': 'Schau dir vor der Entscheidung Schachs, Schlagzüge und Drohungen beider Seiten an.',
    'tip.lostMaterial': 'Frage dich nach jedem Kandidatenzug: Was ist die stärkste Antwort meines Gegners?',
    'tip.positional': 'Wenn nichts taktisch ist: Figuren entwickeln, König in Sicherheit bringen, die schlechteste Figur verbessern.',

    'ex.hung.moved': 'Mit {playedSan} hast du {piece} auf {square} gestellt, wo {it} geschlagen werden kann. Nach {replySan} ist {it} weg.',
    'ex.hung.removedDefender': '{playedSan} hat die Deckung von {pieceDat} auf {square} aufgegeben. Nach {replySan} ist {it} weg.',
    'ex.hung.openedLine': '{playedSan} hat eine Linie zu {pieceDat} auf {square} geöffnet. Nach {replySan} ist {it} weg.',
    'ex.hung.plain': '{Piece} auf {square} stand ungedeckt – nach {replySan} ist {it} weg.',
    'ex.ignored': '{Piece} auf {square} war von {attacker} auf {attackerSquare} angegriffen, aber du hast nicht reagiert. Nach {replySan} ist {it} weg.',
    'ex.fork': 'Nach {playedSan} spielte dein Gegner {replySan}: {forker} auf {square} greift {targets} gleichzeitig an.',
    'ex.mate1': 'Nach {playedSan} hat dein Gegner Matt: {replySan}.',
    'ex.mateN': 'Nach {playedSan} hat der Gegner Matt in {mateIn}: {replySan}.',
    'ex.missedMate': 'Du hattest Matt in {mateIn}: {bestSan}. Stattdessen hast du {playedSan} gespielt.',
    'ex.missedCapture': '{Piece} auf {square} stand frei – {bestSan} hätte {it} gewonnen.',
    'ex.missedMaterial.freePiece': 'Mit {bestSan} hättest du eine ungedeckte Figur gewonnen (etwa {amount} Punkte Material).',
    'ex.missedMaterial.fork': 'Mit {bestSan} hättest du zwei Figuren gegabelt und etwa {amount} Punkte Material gewonnen.',
    'ex.missedMaterial.tactic': 'Mit {bestSan} hättest du durch eine Taktik etwa {amount} Punkte Material gewonnen.',
    'ex.lost': '{playedSan} verliert durch eine Taktik etwa {amount} Punkte Material: {replySan} leitet sie ein.',
    'ex.positional.big': 'Besser war {bestSan} – dein Zug {playedSan} hat die Stellung deutlich verschlechtert.',
    'ex.positional.small': 'Besser war {bestSan} – dein Zug {playedSan} hat die Stellung etwas verschlechtert.',
    'ex.positional.nobest': 'Dein Zug {playedSan} hat die Stellung verschlechtert.',
    'piece.p': 'Bauer', 'piece.n': 'Springer', 'piece.b': 'Läufer', 'piece.r': 'Turm', 'piece.q': 'Dame', 'piece.k': 'König'
  }
});

const CATEGORIES = ['hungPiece', 'ignoredThreat', 'allowedFork', 'allowedMate', 'missedMate', 'missedCapture',
  'missedMaterial', 'lostMaterial', 'positional'];
const SYMBOLS = { blunder: '??', mistake: '?', inaccuracy: '?!' };
const FEMININE = new Set(['q']); // German grammatical gender: only "die Dame" is feminine

const known = (category) => (CATEGORIES.includes(category) ? category : 'positional');

export const categoryLabel = (category) => t(`cat.${known(category)}`);
export const categoryTip = (category) => t(`tip.${known(category)}`);
export const severityLabel = (severity) => t(`sev.${severity}`);
export const severitySymbol = (severity) => SYMBOLS[severity] ?? '';

// A noun phrase for a piece. kind: 'my' (your), 'the', 'their'; grammatical case matters in German.
// kase: 'nom' | 'acc' | 'dat'. Always lower case at the start; callers capitalize for sentence starts.
function phrase(type, kind, kase = 'nom') {
  const name = t(`piece.${type}`);
  if (getLanguage() !== 'de') return `${kind === 'my' ? 'your' : kind === 'their' ? 'their' : 'the'} ${name}`;
  const f = FEMININE.has(type);
  const forms = {
    my: { nom: ['dein', 'deine'], acc: ['deinen', 'deine'], dat: ['deinem', 'deiner'] },
    their: { nom: ['sein', 'seine'], acc: ['seinen', 'seine'], dat: ['seinem', 'seiner'] },
    the: { nom: ['der', 'die'], acc: ['den', 'die'], dat: ['dem', 'der'] }
  };
  return `${forms[kind][kase][f ? 1 : 0]} ${name}`;
}

const up = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function pronoun(type, kase) {
  if (getLanguage() !== 'de') return 'it';
  return FEMININE.has(type) ? 'sie' : kase === 'acc' ? 'ihn' : 'er';
}

function joinList(items) {
  if (items.length < 2) return items.join('');
  const and = getLanguage() === 'de' ? 'und' : 'and';
  return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;
}

export function explainMistake(mistake, _options = {}) {
  const { category, params: p = {}, severity } = mistake;
  const cat = known(category);
  const base = {
    playedSan: formatSan(p.playedSan ?? ''),
    bestSan: formatSan(p.bestSan ?? ''),
    replySan: formatSan(p.replySan ?? ''),
    square: p.square ?? ''
  };
  let text;

  switch (cat) {
    case 'hungPiece': {
      const key = p.movedPiece ? 'moved' : p.cause === 'removedDefender' ? 'removedDefender'
        : p.cause === 'openedLine' ? 'openedLine' : 'plain';
      text = t(`ex.hung.${key}`, {
        ...base,
        piece: phrase(p.piece, 'my', 'acc'),
        pieceDat: phrase(p.piece, 'my', 'dat'),
        Piece: up(phrase(p.piece, 'my')),
        it: pronoun(p.piece, 'nom')
      });
      break;
    }
    case 'ignoredThreat':
      text = t('ex.ignored', {
        ...base,
        Piece: up(phrase(p.piece, 'my')),
        attacker: phrase(p.attacker ?? 'p', 'the', 'dat'),
        attackerSquare: p.attackerSquare ?? '',
        it: pronoun(p.piece, 'nom')
      });
      break;
    case 'allowedFork':
      text = t('ex.fork', {
        ...base,
        forker: up(phrase(p.forker, 'their')),
        targets: joinList((p.targets ?? []).map((x) => `${phrase(x.piece, 'my', 'acc')} ${getLanguage() === 'de' ? 'auf' : 'on'} ${x.square}`))
      });
      break;
    case 'allowedMate':
      text = t(p.mateIn === 1 ? 'ex.mate1' : 'ex.mateN', { ...base, mateIn: p.mateIn });
      break;
    case 'missedMate':
      text = t('ex.missedMate', { ...base, mateIn: p.mateIn });
      break;
    case 'missedCapture':
      text = t('ex.missedCapture', { ...base, Piece: up(phrase(p.piece, 'the')), it: pronoun(p.piece, 'acc') });
      break;
    case 'missedMaterial':
      text = t(`ex.missedMaterial.${p.motif ?? 'tactic'}`, { ...base, amount: p.amount });
      break;
    case 'lostMaterial':
      text = t('ex.lost', { ...base, amount: p.amount });
      break;
    default:
      text = t(base.bestSan ? (severity === 'inaccuracy' ? 'ex.positional.small' : 'ex.positional.big') : 'ex.positional.nobest', base);
  }
  return { title: categoryLabel(cat), text, tip: categoryTip(cat) };
}
