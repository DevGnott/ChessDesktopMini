import { analysisQueue } from '../analysis.js';

const TIME_CLASSES = ['rapid', 'blitz', 'bullet', 'daily'];
const DEPTHS = ['fast', 'normal', 'deep'];
const LANGUAGES = ['auto', 'de', 'en'];
const USERNAME_RE = /^[A-Za-z0-9_-]{2,30}$/;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function card(title, ...children) {
  const section = node('section', 'card');
  section.append(node('h2', '', title), ...children);
  return section;
}

function field(label, input, help) {
  const wrapper = node('label', 'field');
  wrapper.append(node('span', '', label), input);
  if (help) wrapper.append(node('span', 'field-help', help));
  return wrapper;
}

function checkbox(label, checked, onChange) {
  const wrapper = node('label', 'check');
  const input = node('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked, input));
  wrapper.append(input, node('span', '', label));
  return wrapper;
}

export function mount(container, ctx) {
  const { api, t, toast } = ctx;
  let settings = ctx.settings;

  async function save(partial) {
    try {
      settings = await api.saveSettings(partial);
      await ctx.refreshSettings();
      toast(t('toast.saved'));
      return true;
    } catch (error) {
      toast(String(error.message).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''), 'error');
      return false;
    }
  }

  // ---- account ----
  const username = node('input');
  username.type = 'text';
  username.value = settings.username;
  username.maxLength = 30;
  username.autocomplete = 'off';
  username.spellcheck = false;
  const usernameError = node('div', 'field-error');
  usernameError.setAttribute('role', 'alert');
  const importNow = node('button', 'btn', t('settings.importNow'));

  async function saveUsername() {
    const value = username.value.trim();
    const valid = USERNAME_RE.test(value);
    username.setAttribute('aria-invalid', String(!valid));
    usernameError.textContent = valid ? '' : t('onboarding.invalid');
    if (!valid) return false;
    if (value === settings.username) return true;
    return save({ username: value });
  }

  username.addEventListener('change', saveUsername);
  importNow.addEventListener('click', async () => {
    if (await saveUsername()) document.querySelector('#topbar .btn-primary')?.click();
  });
  const accountRow = node('div', 'row');
  accountRow.append(field(t('settings.username'), username, t('settings.usernameHelp')), importNow);
  accountRow.firstChild.style.flex = '1 1 260px';
  accountRow.style.alignItems = 'flex-end';

  const classesError = node('div', 'field-error');
  const classes = node('div', 'row');
  for (const id of TIME_CLASSES) {
    classes.append(checkbox(t(`settings.timeClasses.${id}`), settings.timeClasses.includes(id), async (on, input) => {
      const next = TIME_CLASSES.filter((c) => (c === id ? on : settings.timeClasses.includes(c)));
      if (!next.length) {
        input.checked = true;
        classesError.textContent = t('settings.atLeastOne');
        return;
      }
      classesError.textContent = '';
      await save({ timeClasses: next });
    }));
  }
  const classesBox = node('div', 'stack');
  classesBox.append(node('strong', '', t('settings.timeClasses')), classes,
    node('div', 'field-help', t('settings.timeClassesHelp')), classesError);

  // ---- analysis depth ----
  const depthBox = node('div', 'stack');
  for (const id of DEPTHS) {
    const choice = node('label', 'choice');
    const radio = node('input');
    radio.type = 'radio';
    radio.name = 'depth';
    radio.checked = settings.depth === id;
    radio.addEventListener('change', () => save({ depth: id }));
    const text = node('div');
    text.append(node('b', '', t(`settings.depth.${id}`)), node('span', '', t(`settings.depth.${id}.help`)));
    choice.append(radio, text);
    depthBox.append(choice);
  }

  // ---- language ----
  const language = node('select');
  for (const id of LANGUAGES) {
    const option = node('option', '', t(`settings.language.${id}`));
    option.value = id;
    option.selected = settings.language === id;
    language.append(option);
  }
  language.addEventListener('change', async () => {
    if (await save({ language: language.value })) ctx.navigate('settings');
  });

  // ---- goal ----
  function numberInput(value, min, max, key) {
    const input = node('input');
    input.type = 'number';
    input.min = min;
    input.max = max;
    input.value = value;
    input.addEventListener('change', () => {
      if (!input.checkValidity() || input.value === '') {
        input.value = settings[key];
        return;
      }
      save({ [key]: Number(input.value) });
    });
    return input;
  }
  const targetDate = node('input');
  targetDate.type = 'date';
  targetDate.value = settings.targetDate;
  targetDate.addEventListener('change', () => {
    if (targetDate.value) save({ targetDate: targetDate.value });
  });
  const goal = node('div', 'grid-2');
  goal.append(
    field(t('settings.targetRating'), numberInput(settings.targetRating, 100, 3500, 'targetRating')),
    field(t('settings.targetDate'), targetDate)
  );

  // ---- automation + training ----
  const automation = node('div', 'stack');
  automation.append(
    checkbox(t('settings.autoImport'), settings.autoImport, (on) => save({ autoImport: on })),
    checkbox(t('settings.autoAnalyze'), settings.autoAnalyze, (on) => save({ autoAnalyze: on }))
  );
  const training = node('div', 'grid-2');
  training.append(
    field(t('settings.dailyNewPuzzles'), numberInput(settings.dailyNewPuzzles, 0, 100, 'dailyNewPuzzles')),
    field(t('settings.sessionSize'), numberInput(settings.sessionSize, 1, 100, 'sessionSize'))
  );

  // ---- reset (inline confirm, no blocking dialog) ----
  const reset = node('button', 'btn btn-danger', t('settings.reset'));
  const confirmText = node('span', 'card-help', t('settings.resetConfirm'));
  const confirmYes = node('button', 'btn btn-danger', t('common.confirm'));
  const confirmNo = node('button', 'btn', t('common.cancel'));
  const confirmRow = node('div', 'row');
  confirmRow.hidden = true;
  confirmRow.append(confirmText, confirmYes, confirmNo);
  reset.addEventListener('click', () => {
    reset.hidden = true;
    confirmRow.hidden = false;
    confirmNo.focus();
  });
  confirmNo.addEventListener('click', () => {
    confirmRow.hidden = true;
    reset.hidden = false;
    reset.focus();
  });
  confirmYes.addEventListener('click', async () => {
    try {
      analysisQueue.clear();
      await api.resetData();
      toast(t('settings.resetDone'));
    } catch (error) {
      toast(String(error.message), 'error');
    }
    confirmNo.click();
  });
  const data = node('div', 'stack');
  data.append(node('p', 'card-help', t('settings.resetHelp')), reset, confirmRow);

  container.append(
    node('h1', '', t('settings.title')),
    card(t('settings.account'), accountRow, classesBox),
    card(t('settings.depth'), depthBox),
    card(t('settings.language'), field(t('settings.language'), language)),
    card(t('settings.goal'), goal),
    card(t('settings.automation'), automation),
    card(t('settings.training'), training),
    card(t('settings.data'), data)
  );
}
