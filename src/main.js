'use strict';

const { app, BrowserWindow, ipcMain, net, protocol, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const trainerStore = require('./trainer-store');
const updater = require('./updater');

const START_URL = 'https://www.chess.com/play/online';
const MIN_SIZE = 300;
const DEFAULT_SIZE = 540;
const DEFAULT_SHORTCUTS = Object.freeze({
  rematch: 'Control+Alt+KeyR',
  newGame: 'Control+Alt+KeyN',
  draw: 'Control+Alt+KeyD',
  resign: 'Control+Alt+KeyQ'
});

const TRAINER_PARTITION = 'persist:chess-mini-trainer';
const AUTO_IMPORT_DELAY_MS = 8000;
const VENDOR_PACKAGES = new Set(['stockfish', 'chess.js', 'cm-chessboard']);
const MIME_TYPES = Object.freeze({
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.html': 'text/html',
  '.json': 'application/json'
});

// Lets tests run against a throwaway profile.
if (process.env.CHESS_MINI_USER_DATA) app.setPath('userData', path.resolve(process.env.CHESS_MINI_USER_DATA));

protocol.registerSchemesAsPrivileged([
  { scheme: 'chessmini', privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

let mainWindow = null;
let trainerWindow = null;
let liveGameActive = false;
let autoImportTimer = null;
let saveBoundsTimer = null;
let dragState = null;
let availableUpdate = null; // result of the last update check

function settingsPath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function preferencesPath() {
  return path.join(app.getPath('userData'), 'preferences.json');
}

function sanitizeShortcuts(candidate) {
  const shortcuts = { ...DEFAULT_SHORTCUTS };
  if (!candidate || typeof candidate !== 'object') return shortcuts;

  for (const action of Object.keys(shortcuts)) {
    const value = candidate[action];
    if (typeof value === 'string' && value.length > 0 && value.length <= 80) {
      shortcuts[action] = value;
    }
  }
  return shortcuts;
}

function readShortcuts() {
  try {
    const parsed = JSON.parse(fs.readFileSync(preferencesPath(), 'utf8'));
    return sanitizeShortcuts(parsed.shortcuts);
  } catch {
    return { ...DEFAULT_SHORTCUTS };
  }
}

function writeShortcuts(candidate) {
  const shortcuts = sanitizeShortcuts(candidate);
  fs.writeFileSync(preferencesPath(), JSON.stringify({ shortcuts }, null, 2));
  return shortcuts;
}

function readWindowState() {
  try {
    const parsed = JSON.parse(fs.readFileSync(settingsPath(), 'utf8'));
    const width = Number(parsed.width);
    const height = Number(parsed.height);

    if (width >= MIN_SIZE && height >= MIN_SIZE) {
      return {
        width: Math.round(width),
        height: Math.round(height),
        ...(Number.isFinite(parsed.x) ? { x: Math.round(parsed.x) } : {}),
        ...(Number.isFinite(parsed.y) ? { y: Math.round(parsed.y) } : {})
      };
    }
  } catch {
    // There is no saved window state on the first launch.
  }

  return { width: DEFAULT_SIZE, height: DEFAULT_SIZE };
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;

  try {
    fs.writeFileSync(settingsPath(), JSON.stringify(mainWindow.getBounds()));
  } catch (error) {
    console.warn('Could not save the window position:', error.message);
  }
}

function queueWindowStateSave() {
  clearTimeout(saveBoundsTimer);
  saveBoundsTimer = setTimeout(saveWindowState, 250);
}

function isSafeWebUrl(rawUrl) {
  try {
    return new URL(rawUrl).protocol === 'https:';
  } catch {
    return false;
  }
}

async function runSmokeTest(win) {
  if (process.env.CHESS_MINI_SMOKE_TEST !== '1') return;

  await new Promise((resolve) => setTimeout(resolve, 1500));

  win.webContents.sendInputEvent({
    type: 'keyDown',
    keyCode: 'M',
    modifiers: ['control', 'shift']
  });
  win.webContents.sendInputEvent({
    type: 'keyUp',
    keyCode: 'M',
    modifiers: ['control', 'shift']
  });

  await new Promise((resolve) => setTimeout(resolve, 500));

  const clockScreenshot = await win.webContents.capturePage();
  const clockScreenshotPath = path.join(app.getPath('temp'), 'chess-desktop-mini-clocks.png');
  fs.writeFileSync(clockScreenshotPath, clockScreenshot.toPNG());

  const controls = await win.webContents.executeJavaScript(`(() => {
    const toolbar = document.getElementById('chess-desktop-mini-toolbar');
    const settings = toolbar?.querySelector('[data-action="settings"]')?.getBoundingClientRect();
    const grip = toolbar?.querySelector('.chess-mini-grip')?.getBoundingClientRect();
    const point = (rect) => rect ? {
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2)
    } : null;
    return { settings: point(settings), grip: point(grip) };
  })()`);

  win.webContents.sendInputEvent({ type: 'mouseMove', x: Math.round(win.getContentBounds().width / 2), y: 2 });
  await new Promise((resolve) => setTimeout(resolve, 200));

  const expandedControls = await win.webContents.executeJavaScript(`(() => {
    const toolbar = document.getElementById('chess-desktop-mini-toolbar');
    const point = (element) => {
      const rect = element?.getBoundingClientRect();
      return rect ? { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) } : null;
    };
    return {
      settings: point(toolbar?.querySelector('[data-action="settings"]')),
      grip: point(toolbar?.querySelector('.chess-mini-grip'))
    };
  })()`);

  if (expandedControls.settings) {
    win.webContents.sendInputEvent({ type: 'mouseDown', button: 'left', clickCount: 1, ...expandedControls.settings });
    win.webContents.sendInputEvent({ type: 'mouseUp', button: 'left', clickCount: 1, ...expandedControls.settings });
  }

  const boundsBeforeDrag = win.getBounds();
  if (expandedControls.grip) {
    win.webContents.sendInputEvent({ type: 'mouseDown', button: 'left', clickCount: 1, ...expandedControls.grip });
    win.webContents.sendInputEvent({
      type: 'mouseMove',
      button: 'left',
      x: expandedControls.grip.x + 18,
      y: expandedControls.grip.y + 12
    });
    win.webContents.sendInputEvent({
      type: 'mouseUp',
      button: 'left',
      clickCount: 1,
      x: expandedControls.grip.x + 18,
      y: expandedControls.grip.y + 12
    });
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  const boundsAfterDrag = win.getBounds();
  const dragMoved = boundsAfterDrag.x !== boundsBeforeDrag.x || boundsAfterDrag.y !== boundsBeforeDrag.y;
  if (dragMoved) win.setBounds(boundsBeforeDrag, false);

  const result = await win.webContents.executeJavaScript(`(() => {
    const board = document.querySelector('[data-chess-desktop-mini-board]');
    const toolbar = document.getElementById('chess-desktop-mini-toolbar');
    const clocks = [...document.querySelectorAll('#chess-desktop-mini-clocks .chess-mini-clock[data-present="true"]')]
      .map((clock) => {
        const rect = clock.getBoundingClientRect();
        const style = getComputedStyle(clock);
        return {
          position: clock.dataset.position,
          text: clock.textContent.trim(),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          visible: style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0,
          color: style.color,
          background: style.backgroundColor
        };
      });
    const rect = board?.getBoundingClientRect();
    return {
      url: location.href,
      toolbar: Boolean(toolbar),
      settingsButton: Boolean(toolbar?.querySelector('[data-action="settings"]')),
      settingsOpen: toolbar?.classList.contains('chess-mini-settings-open') || false,
      shortcutRows: toolbar?.querySelectorAll('[data-shortcut-action]').length || 0,
      board: Boolean(board),
      boardOnly: document.body.classList.contains('chess-desktop-mini-board-only'),
      boardWidth: Math.round(rect?.width || 0),
      boardHeight: Math.round(rect?.height || 0),
      clocks,
      viewport: [innerWidth, innerHeight]
    };
  })()`);
  result.dragMoved = dragMoved;
  result.controlsFound = Boolean(controls.settings && controls.grip);

  const screenshot = await win.webContents.capturePage();
  const screenshotPath = path.join(app.getPath('temp'), 'chess-desktop-mini-smoke.png');
  fs.writeFileSync(screenshotPath, screenshot.toPNG());

  const passed = result.toolbar && result.settingsButton && result.settingsOpen &&
    result.shortcutRows === 4 && result.dragMoved && result.controlsFound &&
    result.board && result.boardOnly &&
    result.boardWidth >= 180 && Math.abs(result.boardWidth - result.boardHeight) <= 2 &&
    result.clocks.length === 2 &&
    result.clocks.every((clock) => clock.text && clock.height >= 30 && clock.visible) &&
    new Set(result.clocks.map((clock) => clock.position)).size === 2;

  console.log(`CHESS_MINI_SMOKE ${JSON.stringify({
    ...result,
    screenshotPath,
    clockScreenshotPath,
    passed
  })}`);
  app.exit(passed ? 0 : 1);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    ...readWindowState(),
    minWidth: MIN_SIZE,
    minHeight: MIN_SIZE,
    frame: false,
    resizable: true,
    maximizable: true,
    fullscreenable: true,
    backgroundColor: '#20201f',
    title: 'Chess Desktop Mini',
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      partition: 'persist:chess-desktop-mini',
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      backgroundThrottling: false
    }
  });

  mainWindow.setAspectRatio(1);
  mainWindow.setMenuBarVisibility(false);

  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('resize', queueWindowStateSave);
  mainWindow.on('move', queueWindowStateSave);
  mainWindow.on('close', saveWindowState);
  mainWindow.on('blur', () => {
    dragState = null;
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
    setLiveState(false);
    // The Trainer is only reachable from the main window; close it too so the app can quit.
    if (trainerWindow && !trainerWindow.isDestroyed()) trainerWindow.close();
  });
  // A full page load drops the preload's state; its startup report re-establishes the truth.
  mainWindow.webContents.on('did-start-navigation', (details) => {
    if (details.isMainFrame && !details.isSameDocument) setLiveState(false);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!isSafeWebUrl(url)) return { action: 'deny' };

    return {
      action: 'allow',
      overrideBrowserWindowOptions: {
        width: 520,
        height: 700,
        parent: mainWindow,
        autoHideMenuBar: true,
        webPreferences: {
          partition: 'persist:chess-desktop-mini',
          nodeIntegration: false,
          contextIsolation: true,
          sandbox: true,
          webSecurity: true
        }
      }
    };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isSafeWebUrl(url)) event.preventDefault();
  });

  mainWindow.webContents.once('did-finish-load', () => {
    runSmokeTest(mainWindow).catch((error) => {
      console.error('CHESS_MINI_SMOKE_ERROR', error);
      app.exit(1);
    });
  });

  mainWindow.loadURL(START_URL);
}

// ---- updates
// Update self-test: CHESS_MINI_UPDATE_SELFTEST=1 pretends to be 0.0.0, installs the latest release over
// the running AppImage and restarts — exercises the real restart path.
const UPDATE_SELFTEST = process.env.CHESS_MINI_UPDATE_SELFTEST === '1';
const userAgent = () => `ChessDesktopMini/${app.getVersion()} (+https://github.com/DevGnott/ChessDesktopMini)`;

async function checkUpdate() {
  availableUpdate = await updater.checkForUpdate(UPDATE_SELFTEST ? '0.0.0' : app.getVersion(), userAgent());
  const { current, latest, newer } = availableUpdate;
  // Only the AppImage can replace itself; everything else opens the release page.
  return { current, latest, newer, canInstall: Boolean(newer && availableUpdate.asset && process.env.APPIMAGE) };
}

async function installUpdate(onProgress) {
  if (!availableUpdate?.newer) return 'none';
  if (liveGameActive) throw new Error('Finish your game first – the app restarts after the update.');
  if (!process.env.APPIMAGE || !availableUpdate.asset) {
    if (availableUpdate.pageUrl.startsWith('https://github.com/')) await shell.openExternal(availableUpdate.pageUrl);
    return 'opened';
  }
  await updater.downloadAppImage(availableUpdate.asset, process.env.APPIMAGE, userAgent(), onProgress);
  restartInto(process.env.APPIMAGE);
  return 'restarting';
}

// app.relaunch() starts its helper from inside the running AppImage's mount, which disappears when we
// quit ("Cannot mount AppImage"). A detached shell outside the mount waits until this process is gone
// and then starts the new file with a clean environment.
function restartInto(appImage) {
  const env = { ...process.env };
  for (const key of ['APPDIR', 'APPIMAGE', 'ARGV0', 'OWD', 'CHESS_MINI_UPDATE_SELFTEST']) delete env[key];
  const script = 'while kill -0 "$1" 2>/dev/null; do sleep 0.2; done; exec "$2"';
  spawn('/bin/sh', ['-c', script, 'chess-mini-restart', String(process.pid), appImage], {
    detached: true,
    stdio: 'ignore',
    env,
    cwd: os.homedir()
  }).unref();
  app.exit(0);
}

function registerIpc() {
  ipcMain.on('chess-mini:window-action', (event, action) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win !== mainWindow) return;

    switch (action) {
      case 'close':
        win.close();
        break;
      case 'minimize':
        win.minimize();
        break;
      case 'reload':
        win.webContents.reload();
        break;
      case 'new-game':
        win.loadURL(START_URL);
        break;
      case 'toggle-pin': {
        const next = !win.isAlwaysOnTop();
        win.setAlwaysOnTop(next, 'floating');
        win.webContents.send('chess-mini:pin-state', next);
        break;
      }
      case 'open-trainer':
        openTrainer();
        break;
      default:
        break;
    }
  });

  ipcMain.on('chess-mini:drag-start', (event, point) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win !== mainWindow || !point ||
      !Number.isFinite(point.screenX) || !Number.isFinite(point.screenY)) return;

    dragState = {
      senderId: event.sender.id,
      screenX: point.screenX,
      screenY: point.screenY,
      bounds: win.getBounds()
    };
  });

  ipcMain.on('chess-mini:drag-move', (event, point) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win !== mainWindow || !dragState ||
      dragState.senderId !== event.sender.id || !point ||
      !Number.isFinite(point.screenX) || !Number.isFinite(point.screenY)) return;

    const simulatedInput = dragState.screenX === 0 && dragState.screenY === 0 &&
      point.screenX === 0 && point.screenY === 0 &&
      Number.isFinite(point.deltaX) && Number.isFinite(point.deltaY);
    const deltaX = simulatedInput ? point.deltaX : point.screenX - dragState.screenX;
    const deltaY = simulatedInput ? point.deltaY : point.screenY - dragState.screenY;
    const x = Math.round(dragState.bounds.x + deltaX);
    const y = Math.round(dragState.bounds.y + deltaY);
    win.setPosition(x, y, false);
  });

  ipcMain.on('chess-mini:drag-end', (event) => {
    if (dragState?.senderId === event.sender.id) dragState = null;
  });

  const fromMainWindow = (event) => mainWindow && BrowserWindow.fromWebContents(event.sender) === mainWindow;

  ipcMain.handle('chess-mini:app-version', () => app.getVersion());

  ipcMain.handle('chess-mini:check-update', (event) => (fromMainWindow(event) ? checkUpdate() : null));

  ipcMain.handle('chess-mini:install-update', (event) => {
    if (!fromMainWindow(event)) return 'none';
    return installUpdate((progress) => event.sender.send('chess-mini:update-progress', progress));
  });

  ipcMain.handle('chess-mini:get-shortcuts', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    return win === mainWindow ? readShortcuts() : { ...DEFAULT_SHORTCUTS };
  });

  ipcMain.handle('chess-mini:save-shortcuts', (event, shortcuts) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win !== mainWindow) return { ...DEFAULT_SHORTCUTS };
    return writeShortcuts(shortcuts);
  });
}

// ---- Trainer ----

function resolveTrainerFile(pathname) {
  let rel;
  try {
    rel = decodeURIComponent(pathname).replace(/^\/+/, '');
  } catch {
    return null;
  }

  let root = path.join(__dirname, 'analyzer');
  if (rel.startsWith('vendor/')) {
    const [, pkg, ...rest] = rel.split('/');
    if (!VENDOR_PACKAGES.has(pkg)) return null;
    root = path.join(__dirname, '..', 'node_modules', pkg);
    rel = rest.join('/');
  }

  const file = path.resolve(root, rel || 'index.html');
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
}

async function handleTrainerRequest(request) {
  const url = new URL(request.url);
  const file = url.hostname === 'app' ? resolveTrainerFile(url.pathname) : null;
  if (!file) return new Response('Not found', { status: 404 });

  try {
    const response = await net.fetch(pathToFileURL(file).toString());
    if (!response.ok) return new Response('Not found', { status: 404 });
    const headers = new Headers(response.headers);
    const type = MIME_TYPES[path.extname(file).toLowerCase()];
    if (type) headers.set('Content-Type', type);
    return new Response(response.body, { status: 200, headers });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

function sendToTrainer(channel, payload) {
  if (trainerWindow && !trainerWindow.isDestroyed()) trainerWindow.webContents.send(channel, payload);
}

function openTrainer() {
  if (trainerWindow && !trainerWindow.isDestroyed()) {
    if (trainerWindow.isMinimized()) trainerWindow.restore();
    trainerWindow.focus();
    return;
  }

  trainerWindow = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    autoHideMenuBar: true,
    backgroundColor: '#1f1e1c',
    title: 'Chess Desktop Mini – Trainer',
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'trainer-preload.js'),
      partition: TRAINER_PARTITION,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true
    }
  });
  const win = trainerWindow;

  win.setMenuBarVisibility(false);
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => {
    trainerWindow = null;
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('chessmini://app/')) event.preventDefault();
  });
  win.loadURL('chessmini://app/index.html');
}

function isTrainerSender(event) {
  return Boolean(trainerWindow && !trainerWindow.isDestroyed() &&
    event.sender === trainerWindow.webContents);
}

function trainerHandle(channel, handler) {
  ipcMain.handle(channel, (event, ...args) => {
    if (!isTrainerSender(event)) throw new Error('Not allowed');
    return handler(event, ...args);
  });
}

async function runImport() {
  return trainerStore.importGames((progress) => sendToTrainer('trainer:import-progress', progress));
}

function scheduleAutoImport() {
  clearTimeout(autoImportTimer);
  autoImportTimer = setTimeout(async () => {
    const settings = trainerStore.getSettings();
    if (!settings.autoImport || !settings.username) return;
    try {
      await runImport();
    } catch (error) {
      console.warn('Auto-import failed:', error.message);
    }
    sendToTrainer('trainer:games-updated');
  }, AUTO_IMPORT_DELAY_MS);
}

function setLiveState(live) {
  if (live === liveGameActive) return;
  const ended = liveGameActive && !live;
  liveGameActive = live;
  sendToTrainer('trainer:live-state', live);
  if (live) clearTimeout(autoImportTimer);
  else if (ended) scheduleAutoImport();
}

function registerTrainerIpc() {
  ipcMain.on('chess-mini:live-state', (event, live) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win && win === mainWindow) setLiveState(live === true);
  });

  trainerHandle('trainer:get-settings', () => trainerStore.getSettings());
  trainerHandle('trainer:save-settings', (_event, partial) => trainerStore.saveSettings(partial));
  trainerHandle('trainer:list-games', () => trainerStore.listGames());
  trainerHandle('trainer:import-games', () => runImport());
  trainerHandle('trainer:get-analysis', (_event, id) => trainerStore.getAnalysis(id));
  trainerHandle('trainer:save-analysis', (_event, id, summary, detail) =>
    trainerStore.saveAnalysis(id, summary, detail));
  trainerHandle('trainer:add-bot-game', (_event, game) => trainerStore.addBotGame(game));
  trainerHandle('trainer:get-puzzles', () => trainerStore.getPuzzles());
  trainerHandle('trainer:merge-puzzles', (_event, fresh) => trainerStore.mergePuzzles(fresh));
  trainerHandle('trainer:update-puzzle', (_event, puzzle) => trainerStore.updatePuzzle(puzzle));
  trainerHandle('trainer:get-live-state', () => liveGameActive);
  trainerHandle('trainer:open-game-url', async (_event, url) => {
    if (typeof url !== 'string' || !/^https:\/\/www\.chess\.com\//.test(url)) return false;
    try {
      await shell.openExternal(url);
      return true;
    } catch (error) {
      console.warn('Could not open URL:', error.message);
      return false;
    }
  });
  trainerHandle('trainer:reset-data', () => trainerStore.resetData());
}

async function runTrainerSelfTest(win) {
  if (process.env.CHESS_MINI_TRAINER_SELFTEST !== '1') return;

  const messages = [];
  win.webContents.on('console-message', (event) => {
    const level = event.level ?? '';
    if (level === 'error' || level === 'warning' || level === 3 || level === 2) {
      messages.push(`${level}: ${event.message}`);
    }
  });

  try {
    await new Promise((resolve, reject) => {
      win.webContents.once('did-finish-load', resolve);
      win.webContents.once('did-fail-load', (_e, code, desc) => reject(new Error(desc)));
    });
    await new Promise((resolve) => setTimeout(resolve, 800));
    const result = await win.webContents.executeJavaScript(`(async () => {
      const { getEngine } = await import('chessmini://app/engine.js');
      const engine = getEngine();
      await engine.init();
      const analysis = await engine.analyze(
        'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', { depth: 10, multiPv: 2 });
      engine.terminate();
      const { createBoard } = await import('chessmini://app/board.js');
      const host = document.createElement('div');
      host.style.width = '320px';
      document.body.append(host);
      createBoard(host, { orientation: 'white' }).destroy();
      return {
        ...analysis,
        navItems: document.querySelectorAll('.nav-item').length,
        view: document.getElementById('view').textContent.slice(0, 60)
      };
    })()`);
    console.log(`CHESS_MINI_TRAINER_SELFTEST ${JSON.stringify({ result, messages, passed: Boolean(result?.bestmove) })}`);
    app.exit(result?.bestmove ? 0 : 1);
  } catch (error) {
    console.log(`CHESS_MINI_TRAINER_SELFTEST ${JSON.stringify({ error: String(error), messages, passed: false })}`);
    app.exit(1);
  }
}

// Screenshot tour for visual checks: CHESS_MINI_TRAINER_SHOTS=<dir> (use with CHESS_MINI_USER_DATA).
async function runTrainerShots(win, dir) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const errors = [];
  win.webContents.on('console-message', (event) => {
    if (event.level === 'error' || event.level === 3) errors.push(event.message);
  });
  const shot = async (name) => {
    await wait(700);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.png`), (await win.webContents.capturePage()).toPNG());
  };
  const js = (code) => win.webContents.executeJavaScript(code);
  const click = (selector, index = 0) => js(`document.querySelectorAll(${JSON.stringify(selector)})[${index}]?.click()`);
  const key = (name) => js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: ${JSON.stringify(name)}, bubbles: true }))`);
  try {
    await new Promise((resolve) => win.webContents.once('did-finish-load', resolve));
    await wait(1500);
    // Optional custom tour: CHESS_MINI_TRAINER_SHOTS_STEPS=<file.json> with [{ size:[w,h] } | { js } | { wait } | { shot }].
    const stepsFile = process.env.CHESS_MINI_TRAINER_SHOTS_STEPS;
    const steps = stepsFile ? JSON.parse(fs.readFileSync(stepsFile, 'utf8')) : [];
    for (const step of steps) {
      if (step.size) win.setSize(step.size[0], step.size[1]);
      if (step.js) await js(step.js);
      if (step.wait) await wait(step.wait);
      if (step.shot) await shot(step.shot);
    }
    for (const [w, h] of stepsFile ? [] : [[1240, 820], [960, 640]]) {
      win.setSize(w, h);
      await wait(400);
      await shot(`list-${w}`);
      await click('.gl-table tbody tr', 0);
      await shot(`review-${w}`);
      await key('ArrowDown');
      await shot(`mistake-${w}`);
      await js(`[...document.querySelectorAll('.rv-detail .btn-primary')].forEach((b) => b.click())`);
      await key('ArrowRight');
      await shot(`line-${w}`);
      await key('Escape');
      await click('.rv-right .row .btn', 0);
      await wait(300);
      await click('.gl-table tbody tr', 2);
      await shot(`unanalyzed-${w}`);
      await click('.rv-right .row .btn', 0);
      await wait(300);
    }
    console.log(`CHESS_MINI_TRAINER_SHOTS ${JSON.stringify({ errors })}`);
    app.exit(errors.length ? 1 : 0);
  } catch (error) {
    console.log(`CHESS_MINI_TRAINER_SHOTS ${JSON.stringify({ error: String(error), errors })}`);
    app.exit(1);
  }
}

app.whenReady().then(() => {
  if (UPDATE_SELFTEST) {
    checkUpdate()
      .then((info) => {
        console.log(`CHESS_MINI_UPDATE_SELFTEST ${JSON.stringify(info)}`);
        return info.canInstall ? installUpdate(() => {}) : app.exit(1);
      })
      .catch((error) => {
        console.log(`CHESS_MINI_UPDATE_SELFTEST error ${error.message}`);
        app.exit(1);
      });
  }
  const chessSession = session.fromPartition('persist:chess-desktop-mini');
  chessSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));

  trainerStore.init(app.getPath('userData'), app.getVersion());
  session.fromPartition(TRAINER_PARTITION).protocol.handle('chessmini', handleTrainerRequest);
  session.fromPartition(TRAINER_PARTITION)
    .setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));

  registerIpc();
  registerTrainerIpc();
  if (process.env.CHESS_MINI_TRAINER_SHOTS) {
    openTrainer();
    // Test hook: pretend a live game runs from N ms for M ms (CHESS_MINI_TRAINER_SIMULATE_LIVE=N,M).
    const [from, length] = (process.env.CHESS_MINI_TRAINER_SIMULATE_LIVE || '').split(',').map(Number);
    if (from >= 0 && length > 0) {
      setTimeout(() => setLiveState(true), from);
      setTimeout(() => setLiveState(false), from + length);
    }
    runTrainerShots(trainerWindow, process.env.CHESS_MINI_TRAINER_SHOTS).catch(() => app.exit(1));
  } else if (process.env.CHESS_MINI_TRAINER_SELFTEST === '1') {
    openTrainer();
    runTrainerSelfTest(trainerWindow).catch(() => app.exit(1));
  } else {
    createWindow();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
