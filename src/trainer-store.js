'use strict';

const fs = require('node:fs');
const path = require('node:path');

const API = 'https://api.chess.com/pub/player';
const USERNAME_RE = /^[A-Za-z0-9_-]{2,30}$/;
const TIME_CLASSES = ['rapid', 'blitz', 'bullet', 'daily'];
const DEPTHS = ['fast', 'normal', 'deep'];
const LANGUAGES = ['auto', 'de', 'en'];
const FIRST_IMPORT_MONTHS = 6;
const DRAW_RESULTS = new Set([
  'agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'
]);
const OPENING_END_WORDS = new Set(['game', 'defense', 'defence', 'opening', 'attack', 'gambit', 'system']);
const DEFAULT_SETTINGS = Object.freeze({
  username: '',
  language: 'auto',
  timeClasses: ['rapid'],
  depth: 'normal',
  autoImport: true,
  autoAnalyze: true,
  targetRating: 1300,
  targetDate: '2027-12-31',
  dailyNewPuzzles: 10,
  sessionSize: 15
});

let baseDir = null;
let userAgent = 'ChessDesktopMini';

function init(userDataDir, version) {
  baseDir = path.join(userDataDir, 'trainer');
  userAgent = `ChessDesktopMini/${version} (+https://github.com/DevGnott/ChessDesktopMini)`;
  fs.mkdirSync(path.join(baseDir, 'analysis'), { recursive: true });
}

function fail(code, message) {
  return Object.assign(new Error(message), { code });
}

function filePath(...parts) {
  return path.join(baseDir, ...parts);
}

function readJson(file, fallback) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return fallback;
  }
  try {
    return JSON.parse(text);
  } catch {
    // Keep the unreadable file for recovery instead of silently overwriting it with defaults.
    const backup = `${file}.corrupt-${Date.now()}`;
    console.warn(`Corrupt JSON in ${file}; moved to ${backup}`);
    try { fs.renameSync(file, backup); } catch { /* best effort */ }
    return fallback;
  }
}

function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
}

function safeId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

function pickInt(value, min, max, fallback) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}

function sanitizeSettings(candidate) {
  const c = candidate && typeof candidate === 'object' ? candidate : {};
  const d = DEFAULT_SETTINGS;
  const username = typeof c.username === 'string' ? c.username.trim() : d.username;
  const timeClasses = Array.isArray(c.timeClasses)
    ? TIME_CLASSES.filter((tc) => c.timeClasses.includes(tc))
    : [...d.timeClasses];
  const date = typeof c.targetDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.targetDate) &&
    !Number.isNaN(Date.parse(c.targetDate)) ? c.targetDate : d.targetDate;

  return {
    username: username === '' || USERNAME_RE.test(username) ? username : d.username,
    language: LANGUAGES.includes(c.language) ? c.language : d.language,
    timeClasses,
    depth: DEPTHS.includes(c.depth) ? c.depth : d.depth,
    autoImport: typeof c.autoImport === 'boolean' ? c.autoImport : d.autoImport,
    autoAnalyze: typeof c.autoAnalyze === 'boolean' ? c.autoAnalyze : d.autoAnalyze,
    targetRating: pickInt(c.targetRating, 100, 3500, d.targetRating),
    targetDate: date,
    dailyNewPuzzles: pickInt(c.dailyNewPuzzles, 0, 100, d.dailyNewPuzzles),
    sessionSize: pickInt(c.sessionSize, 1, 100, d.sessionSize)
  };
}

function getSettings() {
  return sanitizeSettings(readJson(filePath('settings.json'), {}));
}

function saveSettings(partial) {
  if (!partial || typeof partial !== 'object') throw fail('INVALID', 'Invalid settings');
  const merged = { ...getSettings(), ...partial };
  if (typeof merged.username === 'string' && merged.username.trim() !== '' &&
    !USERNAME_RE.test(merged.username.trim())) {
    throw fail('INVALID_USERNAME', 'Invalid chess.com username (2-30 letters, digits, _ or -)');
  }
  const settings = sanitizeSettings(merged);
  writeJson(filePath('settings.json'), settings);
  return settings;
}

function listGames() {
  const games = readJson(filePath('games.json'), []);
  return Array.isArray(games) ? games : [];
}

function getAnalysis(id) {
  if (!safeId(id)) return null;
  return readJson(filePath('analysis', `${id}.json`), null);
}

function saveAnalysis(id, summary, detail) {
  if (!safeId(id)) throw fail('INVALID', 'Invalid game id');
  const games = listGames();
  const game = games.find((g) => g.id === id);
  if (!game) return false; // game was reset/removed meanwhile; don't resurrect its data
  writeJson(filePath('analysis', `${id}.json`), detail);
  game.summary = summary || null;
  writeJson(filePath('games.json'), games);
  return true;
}

function getPuzzles() {
  const puzzles = readJson(filePath('puzzles.json'), []);
  return Array.isArray(puzzles) ? puzzles : [];
}

// Puzzle read-modify-write lives here (synchronous) so concurrent callers can't lose updates.
// Existing puzzles win entirely, so re-analysis can never reset anybody's progress.
function mergePuzzles(fresh) {
  if (!Array.isArray(fresh)) throw fail('INVALID', 'Invalid puzzles');
  const puzzles = getPuzzles();
  const ids = new Set(puzzles.map((p) => p.id));
  for (const p of fresh) {
    if (p && typeof p.id === 'string' && !ids.has(p.id)) {
      ids.add(p.id);
      puzzles.push(p);
    }
  }
  writeJson(filePath('puzzles.json'), puzzles);
  return puzzles;
}

function updatePuzzle(puzzle) {
  if (!puzzle || typeof puzzle.id !== 'string') throw fail('INVALID', 'Invalid puzzle');
  const puzzles = getPuzzles();
  const index = puzzles.findIndex((p) => p.id === puzzle.id);
  if (index < 0) return false;
  puzzles[index] = puzzle;
  writeJson(filePath('puzzles.json'), puzzles);
  return true;
}

function resetData() {
  fs.rmSync(filePath('games.json'), { force: true });
  fs.rmSync(filePath('puzzles.json'), { force: true });
  fs.rmSync(filePath('meta.json'), { force: true });
  fs.rmSync(filePath('analysis'), { recursive: true, force: true });
  fs.mkdirSync(filePath('analysis'), { recursive: true });
  return true;
}

// ---- chess.com import ----

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(url, retried = false) {
  let response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': userAgent, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
  } catch {
    throw fail('NETWORK', 'Could not reach chess.com. Check your internet connection.');
  }

  if (response.status === 404) throw fail('USER_NOT_FOUND', 'chess.com user not found. Check the username.');
  if (response.status === 429) {
    if (retried) throw fail('RATE_LIMIT', 'chess.com is limiting requests. Try again in a minute.');
    await sleep(2000);
    return fetchJson(url, true);
  }
  if (!response.ok) throw fail('NETWORK', `chess.com answered with an error (${response.status}).`);

  try {
    return await response.json();
  } catch {
    throw fail('NETWORK', 'chess.com sent an unreadable answer.');
  }
}

function resultOf(code) {
  if (code === 'win') return 'win';
  return DRAW_RESULTS.has(code) ? 'draw' : 'loss';
}

function ecoUrlOf(game) {
  if (typeof game.eco === 'string') return game.eco;
  return /\[ECOUrl "([^"]+)"\]/.exec(game.pgn || '')?.[1] || '';
}

function openingName(ecoUrl) {
  const slug = ecoUrl.split('?')[0].split('/').filter(Boolean).pop() || '';
  if (!slug) return '';
  // Strip the trailing move list ("...-3.Nf3-d6") that chess.com appends.
  const words = slug.replace(/-\d+\..*$/, '').split('-').filter(Boolean);
  return words.join(' ');
}

function openingFamily(name) {
  if (!name) return '';
  const words = name.split(' ');
  const end = words.findIndex((w) => OPENING_END_WORDS.has(w.toLowerCase()));
  return words.slice(0, end >= 0 ? end + 1 : 3).join(' ');
}

function toGameMeta(game, username) {
  if (game.rules !== 'chess' || !game.url || !game.white || !game.black) return null;
  const isWhite = String(game.white.username).toLowerCase() === username;
  const me = isWhite ? game.white : game.black;
  const opp = isWhite ? game.black : game.white;
  const name = openingName(ecoUrlOf(game));

  return {
    id: String(game.url).split('/').filter(Boolean).pop(),
    url: game.url,
    pgn: game.pgn || '',
    timeClass: game.time_class,
    timeControl: game.time_control,
    endTime: game.end_time,
    rated: Boolean(game.rated),
    color: isWhite ? 'white' : 'black',
    result: resultOf(me.result),
    resultDetail: me.result,
    myRating: me.rating,
    oppRating: opp.rating,
    opponent: opp.username,
    opening: name,
    openingFamily: openingFamily(name),
    summary: null
  };
}

// importedClasses: time classes already fetched over the full first-import window. A newly enabled
// class has no history yet, so it gets the full window again (dedupe by id keeps that safe).
function monthsToFetch(archives, games, wanted, importedClasses) {
  const newest = games.reduce((max, g) => Math.max(max, g.endTime || 0), 0);
  if (!newest || [...wanted].some((tc) => !importedClasses.includes(tc))) return archives.slice(-FIRST_IMPORT_MONTHS);
  const d = new Date(newest * 1000);
  const key = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return archives.filter((url) => url.split('/').slice(-2).join('/') >= key);
}

async function importGames(onProgress = () => {}) {
  const settings = getSettings();
  if (!settings.username) throw fail('NO_USERNAME', 'Enter your chess.com username first.');
  const username = settings.username.toLowerCase();

  const { archives } = await fetchJson(`${API}/${username}/games/archives`);
  const wanted = new Set(settings.timeClasses);
  const meta = readJson(filePath('meta.json'), {});
  const importedClasses = Array.isArray(meta.importedClasses) ? meta.importedClasses : [];
  const months = monthsToFetch(Array.isArray(archives) ? archives : [], listGames(), wanted, importedClasses);
  const incoming = [];

  for (const [index, url] of months.entries()) {
    const month = url.split('/').slice(-2).join('-');
    onProgress({ done: index, total: months.length, month });
    const data = await fetchJson(url);
    for (const raw of data.games || []) {
      if (!wanted.has(raw.time_class)) continue;
      const meta = toGameMeta(raw, username);
      if (meta) incoming.push(meta);
    }
  }

  // Re-read after the network awaits: analyses saved meanwhile must not be overwritten.
  const games = listGames();
  const known = new Set(games.map((g) => g.id));
  let added = 0;
  for (const meta of incoming) {
    if (known.has(meta.id)) continue;
    known.add(meta.id);
    games.push(meta);
    added += 1;
  }
  games.sort((a, b) => b.endTime - a.endTime);
  writeJson(filePath('games.json'), games);
  writeJson(filePath('meta.json'), { importedClasses: [...new Set([...importedClasses, ...wanted])] });
  onProgress({ done: months.length, total: months.length, month: '' });
  return { added, total: games.length };
}

// A game played against the built-in bot, stored like an imported one so it can be analyzed.
function addBotGame(candidate) {
  const c = candidate && typeof candidate === 'object' ? candidate : {};
  const id = String(c.id ?? '');
  if (!/^bot-\d{1,16}$/.test(id) || typeof c.pgn !== 'string' || !c.pgn || c.pgn.length > 200000) {
    throw fail('INVALID', 'Invalid bot game');
  }
  const opening = String(c.opening ?? '').slice(0, 120);
  const meta = {
    id,
    url: '',
    pgn: c.pgn,
    timeClass: 'bot',
    timeControl: '-',
    endTime: Math.floor(Date.now() / 1000),
    rated: false,
    color: c.color === 'black' ? 'black' : 'white',
    result: ['win', 'loss', 'draw'].includes(c.result) ? c.result : 'draw',
    resultDetail: String(c.resultDetail ?? '').slice(0, 40),
    myRating: null,
    oppRating: pickInt(c.botElo, 100, 4000, null),
    opponent: String(c.opponent ?? 'Bot').slice(0, 60),
    opening,
    openingFamily: opening ? openingFamily(opening) : '',
    summary: null
  };
  const games = [meta, ...listGames().filter((g) => g.id !== id)].sort((a, b) => b.endTime - a.endTime);
  writeJson(filePath('games.json'), games);
  return meta;
}

module.exports = {
  init,
  addBotGame,
  getSettings,
  saveSettings,
  listGames,
  importGames,
  getAnalysis,
  saveAnalysis,
  getPuzzles,
  mergePuzzles,
  updatePuzzle,
  resetData,
  openingName,
  monthsToFetch,
  openingFamily,
  resultOf
};
