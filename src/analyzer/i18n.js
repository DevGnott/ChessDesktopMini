const dictionaries = {
  en: {
    'app.title': 'Trainer',
    'nav.games': 'Games',
    'nav.training': 'Training',
    'nav.play': 'Play bot',
    'nav.progress': 'Progress',
    'nav.openings': 'Openings',
    'nav.settings': 'Settings',
    'nav.label': 'Main navigation',
    'import.button': 'Import games',
    'import.running': 'Importing…',
    'import.progress': 'Importing {month} ({done}/{total})',
    'import.done': '{added} new games imported.',
    'import.none': 'No new games.',
    'import.failed': 'Import failed',
    'import.idle': 'Ready',
    'analysis.progress': 'Analyzing game {index} of {count} · {percent}%',
    'analysis.paused': 'Analysis paused ({queued} waiting)',
    'import.needUsername': 'Enter your chess.com username first.',
    'error.generic': 'Something went wrong.',
    'view.loadFailed': 'This view could not be loaded.',
    'lock.title': 'Game in progress',
    'lock.text': 'The trainer is locked until your game ends, so it can never help you during play (fair play).',
    'onboarding.title': 'Welcome to the Trainer',
    'onboarding.text': 'Enter your chess.com username. Your finished games are analyzed to find the mistakes you make most often, and turned into training puzzles.',
    'onboarding.username': 'chess.com username',
    'onboarding.start': 'Import my games',
    'onboarding.invalid': 'Usernames have 2-30 letters, digits, "_" or "-".',
    'empty.title': 'Nothing here yet',
    'empty.games': 'Import your games to see them here.',
    'empty.training': 'Your training puzzles will appear here after your games are analyzed.',
    'empty.progress': 'Your progress will appear here once you have analyzed games.',
    'empty.openings': 'Your opening statistics will appear here once you have imported games.',
    'toast.saved': 'Settings saved.',
    'settings.title': 'Settings',
    'settings.account': 'chess.com account',
    'settings.username': 'Username',
    'settings.usernameHelp': 'Only public games are read. Nothing is ever sent to chess.com.',
    'settings.importNow': 'Import now',
    'settings.timeClasses': 'Game types to import',
    'settings.timeClasses.rapid': 'Rapid',
    'settings.timeClasses.bot': 'Bot',
    'settings.timeClasses.blitz': 'Blitz',
    'settings.timeClasses.bullet': 'Bullet',
    'settings.timeClasses.daily': 'Daily',
    'settings.timeClassesHelp': 'Select at least one. Only these game types are imported.',
    'settings.depth': 'Analysis depth',
    'settings.depth.fast': 'Fast',
    'settings.depth.fast.help': 'Quickest. Finds big blunders, may miss subtle ones.',
    'settings.depth.normal': 'Normal',
    'settings.depth.normal.help': 'Good balance of speed and accuracy. Recommended.',
    'settings.depth.deep': 'Deep',
    'settings.depth.deep.help': 'Most accurate, but analysis takes noticeably longer.',
    'settings.language': 'Language',
    'settings.language.auto': 'Automatic',
    'settings.language.de': 'Deutsch',
    'settings.language.en': 'English',
    'settings.goal': 'Goal',
    'settings.targetRating': 'Target rating',
    'settings.targetDate': 'Target date',
    'settings.automation': 'Automation',
    'settings.autoImport': 'Import new games automatically after a game ends',
    'settings.autoAnalyze': 'Analyze new games automatically',
    'settings.training': 'Training',
    'settings.dailyNewPuzzles': 'New puzzles per day',
    'settings.sessionSize': 'Puzzles per session',
    'settings.data': 'Data',
    'settings.reset': 'Reset data',
    'settings.resetHelp': 'Deletes imported games, analyses and puzzles. Your settings stay.',
    'settings.resetConfirm': 'Delete all imported games, analyses and puzzles? This cannot be undone.',
    'settings.resetDone': 'Data deleted.',
    'settings.atLeastOne': 'Select at least one game type.',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm'
  },
  de: {
    'app.title': 'Trainer',
    'nav.games': 'Partien',
    'nav.training': 'Training',
    'nav.play': 'Gegen Bot',
    'nav.progress': 'Fortschritt',
    'nav.openings': 'Eröffnungen',
    'nav.settings': 'Einstellungen',
    'nav.label': 'Hauptnavigation',
    'import.button': 'Partien importieren',
    'import.running': 'Importiere…',
    'import.progress': 'Importiere {month} ({done}/{total})',
    'import.done': '{added} neue Partien importiert.',
    'import.none': 'Keine neuen Partien.',
    'import.failed': 'Import fehlgeschlagen',
    'import.idle': 'Bereit',
    'analysis.progress': 'Analysiere Partie {index} von {count} · {percent}%',
    'analysis.paused': 'Analyse pausiert ({queued} wartend)',
    'import.needUsername': 'Gib zuerst deinen chess.com-Benutzernamen ein.',
    'error.generic': 'Etwas ist schiefgelaufen.',
    'view.loadFailed': 'Diese Ansicht konnte nicht geladen werden.',
    'lock.title': 'Partie läuft',
    'lock.text': 'Der Trainer ist gesperrt, bis deine Partie endet – so kann er dir nie während des Spiels helfen (Fair Play).',
    'onboarding.title': 'Willkommen im Trainer',
    'onboarding.text': 'Gib deinen chess.com-Benutzernamen ein. Deine beendeten Partien werden analysiert, um deine häufigsten Fehler zu finden und daraus Trainingsaufgaben zu machen.',
    'onboarding.username': 'chess.com-Benutzername',
    'onboarding.start': 'Meine Partien importieren',
    'onboarding.invalid': 'Benutzernamen haben 2-30 Buchstaben, Ziffern, „_“ oder „-“.',
    'empty.title': 'Noch nichts da',
    'empty.games': 'Importiere deine Partien, um sie hier zu sehen.',
    'empty.training': 'Deine Trainingsaufgaben erscheinen hier, sobald deine Partien analysiert sind.',
    'empty.progress': 'Dein Fortschritt erscheint hier, sobald du Partien analysiert hast.',
    'empty.openings': 'Deine Eröffnungsstatistik erscheint hier, sobald du Partien importiert hast.',
    'toast.saved': 'Einstellungen gespeichert.',
    'settings.title': 'Einstellungen',
    'settings.account': 'chess.com-Konto',
    'settings.username': 'Benutzername',
    'settings.usernameHelp': 'Es werden nur öffentliche Partien gelesen. Es wird nichts an chess.com gesendet.',
    'settings.importNow': 'Jetzt importieren',
    'settings.timeClasses': 'Zu importierende Partiearten',
    'settings.timeClasses.rapid': 'Rapid',
    'settings.timeClasses.bot': 'Bot',
    'settings.timeClasses.blitz': 'Blitz',
    'settings.timeClasses.bullet': 'Bullet',
    'settings.timeClasses.daily': 'Tägliches Schach',
    'settings.timeClassesHelp': 'Wähle mindestens eine. Nur diese Partiearten werden importiert.',
    'settings.depth': 'Analysetiefe',
    'settings.depth.fast': 'Schnell',
    'settings.depth.fast.help': 'Am schnellsten. Findet grobe Patzer, übersieht evtl. feine Fehler.',
    'settings.depth.normal': 'Normal',
    'settings.depth.normal.help': 'Gute Balance aus Tempo und Genauigkeit. Empfohlen.',
    'settings.depth.deep': 'Tief',
    'settings.depth.deep.help': 'Am genauesten, dauert aber deutlich länger.',
    'settings.language': 'Sprache',
    'settings.language.auto': 'Automatisch',
    'settings.language.de': 'Deutsch',
    'settings.language.en': 'English',
    'settings.goal': 'Ziel',
    'settings.targetRating': 'Zielwertung',
    'settings.targetDate': 'Zieldatum',
    'settings.automation': 'Automatik',
    'settings.autoImport': 'Neue Partien automatisch importieren, wenn eine Partie endet',
    'settings.autoAnalyze': 'Neue Partien automatisch analysieren',
    'settings.training': 'Training',
    'settings.dailyNewPuzzles': 'Neue Aufgaben pro Tag',
    'settings.sessionSize': 'Aufgaben pro Einheit',
    'settings.data': 'Daten',
    'settings.reset': 'Daten zurücksetzen',
    'settings.resetHelp': 'Löscht importierte Partien, Analysen und Aufgaben. Deine Einstellungen bleiben.',
    'settings.resetConfirm': 'Alle importierten Partien, Analysen und Aufgaben löschen? Das kann nicht rückgängig gemacht werden.',
    'settings.resetDone': 'Daten gelöscht.',
    'settings.atLeastOne': 'Wähle mindestens eine Partieart.',
    'common.cancel': 'Abbrechen',
    'common.confirm': 'Bestätigen'
  }
};

let language = 'en';

export function detectLanguage(setting = 'auto') {
  if (setting === 'de' || setting === 'en') return setting;
  return (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function setLanguage(setting) {
  language = detectLanguage(setting);
  document.documentElement.lang = language;
  return language;
}

export function getLanguage() {
  return language;
}

// Other views add their strings with addStrings({ en: {...}, de: {...} }).
export function addStrings(extra) {
  for (const lang of Object.keys(dictionaries)) Object.assign(dictionaries[lang], extra[lang]);
}

const GERMAN_PIECES = { K: 'K', Q: 'D', R: 'T', B: 'L', N: 'S' };

// Display-only: stored SAN stays English. German uses D/T/L/S for Q/R/B/N (also in promotions).
export function formatSan(san) {
  if (language !== 'de' || !san) return san;
  return san.replace(/^[KQRBN]|(?<==)[QRBN]/g, (letter) => GERMAN_PIECES[letter]);
}

export function t(key, params = {}) {
  const text = dictionaries[language][key] ?? dictionaries.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_match, name) => params[name] ?? `{${name}}`);
}
