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

// ---- Tactical patterns (lib/patterns.js)
addStrings({
  en: {
    'pat.fork': 'Fork', 'pat.discoveredCheck': 'Discovered check',
    'pat.discoveredAttack': 'Discovered attack', 'pat.doubleCheck': 'Double check',
    'pat.backRankMate': 'Back-rank mate', 'pat.freePiece': 'Free piece', 'pat.on': 'on',
    'pat.title': 'Patterns', 'pat.byYou': 'by you', 'pat.byOpp': 'by your opponent', 'pat.none': 'No forks or other tactical patterns in this game.',
    'patx.fork.me': 'Fork! {who} on {square} attacks {targets} at once.',
    'patx.fork.opp': 'Your opponent forks: {who} on {square} attacks {targets} at once.',
    'pat.missed': '{label} missed',
    'patm.fork.me': '{best} would have forked {targets}.',
    'patm.fork.opp': 'Your opponent missed {best}, a fork of {targets}.',
    'patm.discoveredCheck.me': '{best} would have been a discovered check that wins material.',
    'patm.discoveredCheck.opp': 'Your opponent missed the discovered check {best}.',
    'patm.discoveredAttack.me': '{best} would have opened the line for a discovered attack on {targets}.',
    'patm.discoveredAttack.opp': 'Your opponent missed {best}, a discovered attack on {targets}.',
    'patm.doubleCheck.me': '{best} would have been a double check that wins material.',
    'patm.doubleCheck.opp': 'Your opponent missed the double check {best}.',
    'patm.backRankMate.me': '{best} would have been back-rank mate!',
    'patm.backRankMate.opp': 'Lucky: your opponent missed the back-rank mate {best}.',
    'patm.freePiece.me': '{best} would have won {who} on {square} for free – it was undefended.',
    'patm.freePiece.opp': 'Lucky: your opponent missed that {who} on {square} was undefended ({best}).',
    'patx.discoveredCheck.me': 'Discovered check: your move opened the line for {who} on {square}.',
    'patx.discoveredCheck.opp': 'Discovered check by your opponent: {who} on {square} suddenly gives check.',
    'patx.discoveredAttack.me': 'Discovered attack: your move opened the line, now {who} on {square} attacks {targets}.',
    'patx.discoveredAttack.opp': 'Discovered attack by your opponent: {who} on {square} now attacks {targets}.',
    'patx.doubleCheck.me': 'Double check – your opponent can only answer with a king move.',
    'patx.doubleCheck.opp': 'Double check against you – only a king move helps.',
    'patx.backRankMate.me': 'Back-rank mate! The king was trapped behind its own pawns.',
    'patx.backRankMate.opp': 'Back-rank mate against you: your king was trapped behind your own pawns.',
    'patx.freePiece.me': 'You picked up {who} on {square} for free – it was undefended.',
    'patx.freePiece.opp': 'Your opponent took {who} on {square} for free – it was undefended.',
    'pattip.fork': 'Knights and queens fork best. Before each move, check which of your pieces stand a knight jump apart.',
    'pattip.discoveredCheck': 'When a piece stands between an enemy rook/bishop/queen and your king, expect it to move away with tempo.',
    'pattip.discoveredAttack': 'Watch out when an enemy piece stands in front of their rook, bishop or queen – moving it can attack twice.',
    'pattip.doubleCheck': 'Keep your king off lines that the enemy queen, rooks and bishops can open.',
    'pattip.backRankMate': 'Make a little escape square for your king in time (h3/h6 or g3/g6) once the queens and rooks are active.',
    'pattip.freePiece': 'Before every move, ask: which of my pieces is undefended?'
  },
  de: {
    'pat.fork': 'Gabel', 'pat.discoveredCheck': 'Abzugsschach',
    'pat.discoveredAttack': 'Abzugsangriff', 'pat.doubleCheck': 'Doppelschach',
    'pat.backRankMate': 'Grundreihenmatt', 'pat.freePiece': 'Freie Figur', 'pat.on': 'auf',
    'pat.title': 'Muster', 'pat.byYou': 'von dir', 'pat.byOpp': 'vom Gegner', 'pat.none': 'In dieser Partie gab es keine Gabeln oder anderen taktischen Muster.',
    'patx.fork.me': 'Gabel! {who} auf {square} greift {targets} gleichzeitig an.',
    'patx.fork.opp': 'Gabel des Gegners: {who} auf {square} greift {targets} gleichzeitig an.',
    'pat.missed': '{label} verpasst',
    'patm.fork.me': 'Mit {best} hättest du {targets} gleichzeitig angegriffen (Gabel).',
    'patm.fork.opp': 'Der Gegner hat {best} übersehen – eine Gabel gegen {targets}.',
    'patm.discoveredCheck.me': 'Mit {best} hättest du ein Abzugsschach gehabt, das Material gewinnt.',
    'patm.discoveredCheck.opp': 'Der Gegner hat das Abzugsschach {best} übersehen.',
    'patm.discoveredAttack.me': 'Mit {best} hättest du die Linie geöffnet – ein Abzugsangriff auf {targets}.',
    'patm.discoveredAttack.opp': 'Der Gegner hat {best} übersehen – einen Abzugsangriff auf {targets}.',
    'patm.doubleCheck.me': 'Mit {best} hättest du Doppelschach geben und Material gewinnen können.',
    'patm.doubleCheck.opp': 'Der Gegner hat das Doppelschach {best} übersehen.',
    'patm.backRankMate.me': 'Mit {best} hättest du Grundreihenmatt gesetzt!',
    'patm.backRankMate.opp': 'Glück gehabt: Der Gegner hat das Grundreihenmatt {best} übersehen.',
    'patm.freePiece.me': 'Mit {best} hättest du {who} auf {square} gratis schlagen können – die Figur war ungedeckt.',
    'patm.freePiece.opp': 'Glück gehabt: Der Gegner hat übersehen, dass {who} auf {square} ungedeckt war ({best}).',
    'patx.discoveredCheck.me': 'Abzugsschach: Dein Zug hat die Linie für {who} auf {square} geöffnet.',
    'patx.discoveredCheck.opp': 'Abzugsschach des Gegners: {who} auf {square} gibt plötzlich Schach.',
    'patx.discoveredAttack.me': 'Abzugsangriff: Dein Zug hat die Linie geöffnet, jetzt greift {who} auf {square} {targets} an.',
    'patx.discoveredAttack.opp': 'Abzugsangriff des Gegners: {who} auf {square} greift jetzt {targets} an.',
    'patx.doubleCheck.me': 'Doppelschach – der Gegner kann nur mit dem König ziehen.',
    'patx.doubleCheck.opp': 'Doppelschach gegen dich – da hilft nur ein Königszug.',
    'patx.backRankMate.me': 'Grundreihenmatt! Der König war hinter seinen eigenen Bauern eingesperrt.',
    'patx.backRankMate.opp': 'Grundreihenmatt gegen dich: Dein König war hinter deinen eigenen Bauern eingesperrt.',
    'patx.freePiece.me': 'Du hast {who} auf {square} gratis geschlagen – die Figur war ungedeckt.',
    'patx.freePiece.opp': 'Der Gegner hat {who} auf {square} gratis geschlagen – die Figur war ungedeckt.',
    'pattip.fork': 'Springer und Damen gabeln am liebsten. Prüfe vor jedem Zug, ob zwei deiner Figuren einen Springersprung auseinander stehen.',
    'pattip.discoveredCheck': 'Steht eine gegnerische Figur zwischen seinem Turm/Läufer/Dame und deinem König, rechne damit, dass sie mit Tempo wegzieht.',
    'pattip.discoveredAttack': 'Vorsicht, wenn eine gegnerische Figur vor seinem Turm, Läufer oder seiner Dame steht – wegziehen kann doppelt angreifen.',
    'pattip.doubleCheck': 'Halte deinen König von Linien fern, die Dame, Türme und Läufer des Gegners öffnen können.',
    'pattip.backRankMate': 'Schaffe deinem König rechtzeitig ein Luftloch (h3/h6 oder g3/g6), sobald Damen und Türme aktiv sind.',
    'pattip.freePiece': 'Frag dich vor jedem Zug: Welche meiner Figuren ist ungedeckt?'
  }
});

// Accepts a pattern object (missed ones get "… missed") or a bare type.
export function patternLabel(p) {
  const label = t(`pat.${typeof p === 'string' ? p : p.type}`);
  return p?.missed ? t('pat.missed', { label }) : label;
}

// Pattern p from lib/patterns.js; me = the user's color ('w'|'b'). Returns { title, text, tip|null }.
export function explainPattern(p, me) {
  const mine = p.color === me;
  const on = t('pat.on');
  // Pieces of the side that made the pattern are "your"/"their"; their targets belong to the other side.
  // A free piece names the captured piece, which belongs to the other side.
  const who = !p.piece ? '' : p.type === 'freePiece'
    ? phrase(p.piece, mine ? 'the' : 'my', p.missed && !mine ? 'nom' : 'acc') : phrase(p.piece, mine ? 'my' : 'their');
  const targets = joinList((p.targets ?? []).map((x) => `${phrase(x.piece, mine ? 'the' : 'my', 'acc')} ${on} ${x.square}`));
  const params = { who, square: p.square, targets, best: formatSan(p.bestSan ?? '') };
  const key = `${p.missed ? 'patm' : 'patx'}.${p.type}.${mine ? 'me' : 'opp'}`;
  let text = t(key, params);
  // German capitalizes a full sentence after "!" or ":"; English only at the start.
  if (getLanguage() === 'de') text = text.replace(/([.:!]\s+)([a-zäöü])/g, (_m, pre, ch) => pre + ch.toUpperCase());
  text = up(text);
  // A lesson whenever it went against you or you let it slip; not for your own successes.
  const lesson = !mine || p.missed;
  return { title: patternLabel(p), text, tip: lesson ? t(`pattip.${p.type}`) : null };
}
