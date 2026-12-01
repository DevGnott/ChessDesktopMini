import { t, setLanguage } from './i18n.js';
import { getEngine } from './engine.js';
import { analysisQueue, upgradeSummaries } from './analysis.js';

const api = window.trainerApi;
const TABS = [
  { id: 'games', icon: '♟' },
  { id: 'training', icon: '♞' },
  { id: 'play', icon: '⚔' },
  { id: 'progress', icon: '📈' },
  { id: 'openings', icon: '♗' },
  { id: 'settings', icon: '⚙' }
];
const USERNAME_RE = /^[A-Za-z0-9_-]{2,30}$/;

const els = {
  sidebar: document.getElementById('sidebar'),
  topbar: document.getElementById('topbar'),
  view: document.getElementById('view'),
  lock: document.getElementById('lock'),
  app: document.getElementById('app'),
  toasts: document.getElementById('toasts')
};

let settings = null;
let currentTab = 'games';
let currentParams = {};
let unmountView = null;
let renderToken = 0;
let live = false;
let importing = false;
let topbar = null;

function errorText(error) {
  const message = String(error?.message || '');
  return message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') || t('error.generic');
}

function toast(message, kind = 'info') {
  const node = document.createElement('div');
  node.className = `toast ${kind === 'error' ? 'error' : ''}`;
  node.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  node.textContent = message;
  els.toasts.append(node);
  setTimeout(() => node.remove(), kind === 'error' ? 6000 : 3500);
}

async function refreshSettings() {
  settings = await api.getSettings();
  ctx.settings = settings;
  setLanguage(settings.language);
  buildChrome();
  return settings;
}

function navigate(tab, params = {}) {
  if (!TABS.some((entry) => entry.id === tab)) return;
  currentTab = tab;
  currentParams = params;
  renderView();
  for (const button of els.sidebar.querySelectorAll('.nav-item')) {
    button.setAttribute('aria-current', button.dataset.tab === tab ? 'page' : 'false');
  }
}

const ctx = {
  api,
  t,
  settings: null,
  refreshSettings,
  toast,
  engine: getEngine(),
  navigate,
  importGames: () => runImport()
};

// ---- chrome (sidebar + top bar) ----

function buildChrome() {
  els.sidebar.setAttribute('aria-label', t('nav.label'));
  els.sidebar.replaceChildren();

  const brand = document.createElement('div');
  brand.className = 'brand';
  brand.innerHTML = '<span aria-hidden="true">♞</span><span></span>';
  brand.lastChild.textContent = t('app.title');
  els.sidebar.append(brand);

  for (const tab of TABS) {
    const button = document.createElement('button');
    button.className = 'nav-item';
    button.dataset.tab = tab.id;
    button.setAttribute('aria-current', tab.id === currentTab ? 'page' : 'false');
    button.innerHTML = '<span class="nav-icon" aria-hidden="true"></span><span></span>';
    button.firstChild.textContent = tab.icon;
    button.lastChild.textContent = t(`nav.${tab.id}`);
    button.addEventListener('click', () => navigate(tab.id));
    els.sidebar.append(button);
  }

  els.topbar.replaceChildren();
  const spacer = document.createElement('div');
  spacer.className = 'spacer';
  const status = document.createElement('div');
  status.className = 'status';
  status.setAttribute('role', 'status');
  const bar = document.createElement('div');
  bar.className = 'progress topbar-progress';
  bar.hidden = true;
  bar.innerHTML = '<div style="width:0%"></div>';
  const button = document.createElement('button');
  button.className = 'btn btn-primary';
  button.textContent = importing ? t('import.running') : t('import.button');
  button.disabled = importing;
  button.addEventListener('click', () => runImport());
  els.topbar.append(status, spacer, bar, button);
  topbar = { status, bar, button };
  if (!importing) setStatus(t('import.idle'));
}

function setStatus(text, isError = false) {
  if (!topbar) return;
  topbar.status.textContent = text;
  topbar.status.classList.toggle('error', isError);
}

function showProgress({ done, total, month }) {
  if (!topbar) return;
  topbar.bar.hidden = false;
  topbar.bar.firstChild.style.width = `${total ? Math.round((done / total) * 100) : 0}%`;
  setStatus(t('import.progress', { month, done, total }));
}

// Import status wins over analysis status in the top bar.
function showAnalysis(event) {
  if (!topbar || importing) return;
  if (event.state === 'idle') {
    topbar.bar.hidden = true;
    setStatus(t('import.idle'));
    return;
  }
  if (event.state === 'paused') {
    topbar.bar.hidden = true;
    setStatus(t('analysis.paused', { queued: event.queued + (event.gameId ? 1 : 0) }));
    return;
  }
  const percent = event.total ? Math.round((event.done / event.total) * 100) : 0;
  topbar.bar.hidden = false;
  topbar.bar.firstChild.style.width = `${percent}%`;
  setStatus(t('analysis.progress', { index: event.index, count: event.count, percent }));
}

function setImporting(value) {
  importing = value;
  if (!topbar) return;
  topbar.button.disabled = value;
  topbar.button.textContent = value ? t('import.running') : t('import.button');
  if (!value) {
    topbar.bar.hidden = true;
    showAnalysis(analysisQueue.snapshot());
  }
}

async function runImport() {
  if (importing) return;
  if (!settings.username) {
    toast(t('import.needUsername'), 'error');
    navigate('settings');
    return;
  }
  setImporting(true);
  setStatus(t('import.running'));
  try {
    const { added } = await api.importGames();
    const message = added ? t('import.done', { added }) : t('import.none');
    setStatus(message);
    toast(message);
    renderView();
    analysisQueue.autoEnqueue();
  } catch (error) {
    setStatus(`${t('import.failed')}: ${errorText(error)}`, true);
    toast(errorText(error), 'error');
  } finally {
    setImporting(false);
  }
}

// ---- views ----

function renderOnboarding(container) {
  const card = document.createElement('div');
  card.className = 'card onboarding';
  card.innerHTML = `
    <h1></h1>
    <p class="card-help"></p>
    <form class="stack" novalidate>
      <label class="field"><span></span>
        <input type="text" name="username" autocomplete="off" spellcheck="false" maxlength="30">
        <span class="field-error" role="alert"></span>
      </label>
      <button class="btn btn-primary" type="submit"></button>
    </form>`;
  const [title, text, label, error, submit] = [
    card.querySelector('h1'), card.querySelector('p'), card.querySelector('label > span'),
    card.querySelector('.field-error'), card.querySelector('button')
  ];
  title.textContent = t('onboarding.title');
  text.textContent = t('onboarding.text');
  label.textContent = t('onboarding.username');
  submit.textContent = t('onboarding.start');

  card.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const input = card.querySelector('input');
    const username = input.value.trim();
    input.setAttribute('aria-invalid', String(!USERNAME_RE.test(username)));
    if (!USERNAME_RE.test(username)) {
      error.textContent = t('onboarding.invalid');
      return;
    }
    error.textContent = '';
    try {
      await api.saveSettings({ username });
      await refreshSettings();
      renderView();
      runImport();
    } catch (err) {
      error.textContent = errorText(err);
    }
  });
  container.append(card);
  card.querySelector('input').focus();
}

async function renderView() {
  const token = ++renderToken;
  if (unmountView) {
    try { unmountView(); } catch (error) { console.error(error); }
    unmountView = null;
  }
  els.view.replaceChildren();
  if (live) return;

  const container = document.createElement('div');
  container.className = 'view-inner';
  els.view.append(container);

  if (!settings.username && currentTab !== 'settings') {
    renderOnboarding(container);
    return;
  }

  try {
    const module = await import(`./views/${currentTab}.js`);
    if (token !== renderToken) return;
    const result = await module.mount(container, { ...ctx, params: currentParams });
    if (token !== renderToken) {
      if (typeof result?.unmount === 'function') result.unmount();
      return;
    }
    unmountView = typeof result?.unmount === 'function' ? result.unmount : null;
  } catch (error) {
    console.error(error);
    if (token !== renderToken) return;
    container.textContent = '';
    const card = document.createElement('div');
    card.className = 'card';
    card.textContent = `${t('view.loadFailed')} ${errorText(error)}`;
    container.append(card);
  }
}

// ---- fair play lock ----

function applyLock(value) {
  if (value === live) return;
  live = value;
  els.lock.hidden = !live;
  els.app.inert = live;
  document.getElementById('lock-title').textContent = t('lock.title');
  document.getElementById('lock-text').textContent = t('lock.text');
  if (live) {
    analysisQueue.pause();
    ctx.engine.stop();
    els.view.replaceChildren(); // no boards or evals stay in the DOM while locked
    renderToken += 1;
    if (unmountView) {
      try { unmountView(); } catch (error) { console.error(error); }
      unmountView = null;
    }
  } else {
    analysisQueue.resume();
    renderView();
  }
}

// ---- boot ----

async function boot() {
  await refreshSettings();
  els.sidebar.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const items = [...els.sidebar.querySelectorAll('.nav-item')];
    const index = items.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    items[(index + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
  });

  analysisQueue.init({ api, engine: ctx.engine });
  // Older analyses get the current accuracy formula; refresh the view if anything changed.
  upgradeSummaries(api).then((changed) => { if (changed && !live) renderView(); }).catch((error) => console.warn('Summary upgrade failed', error));
  analysisQueue.subscribe(showAnalysis);
  api.onImportProgress(showProgress);
  api.onGamesUpdated(() => {
    if (topbar && !importing) {
      topbar.bar.hidden = true;
      setStatus(t('import.idle'));
    }
    if (!live) {
      renderView();
      analysisQueue.autoEnqueue();
    }
  });
  api.onLiveState(applyLock);
  applyLock(await api.getLiveState());
  if (live) analysisQueue.pause();
  else {
    navigate(currentTab);
    analysisQueue.autoEnqueue();
  }
}

boot().catch((error) => {
  console.error(error);
  els.view.textContent = String(error?.message || error);
});
