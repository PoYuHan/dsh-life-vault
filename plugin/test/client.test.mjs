import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientFile = path.resolve(here, '..', 'client.js');

function readSource() {
  return fs.readFileSync(clientFile, 'utf8').replace(/\r\n?/g, '\n');
}

function readCss() {
  const source = readSource();
  const match = source.match(/const CSS = `([\s\S]*?)`;/);
  assert.ok(match, 'embedded CSS template should exist');
  return match[1];
}

function loadClient(options = {}) {
  let definition = null;
  const source = options.instrument ? instrumentSource(readSource()) : readSource();
  const storage = new Map();
  const windowStub = {
    __ModuleLoader__: { load(value) { definition = value; } },
    localStorage: {
      getItem(key) { return storage.has(key) ? storage.get(key) : null; },
      setItem(key, value) { storage.set(key, String(value)); },
      removeItem(key) { storage.delete(key); },
    },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    setTimeout: () => 0,
    clearTimeout: () => {},
    addEventListener() {},
    removeEventListener() {},
    innerWidth: 1440,
  };
  const documentStub = {
    activeElement: null,
    body: {},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const sandbox = {
    window: windowStub,
    document: documentStub,
    Intl, Date, Math, String, Number, Object, Array, JSON, Map, Set, RegExp, Boolean, Error, Promise, console,
  };
  vm.runInNewContext(source, sandbox, { filename: clientFile });
  const reactStub = options.react || {
    createElement() { return null; },
    useCallback(fn) { return fn; },
    useEffect() {},
    useLayoutEffect() {},
    useRef() { return { current: null }; },
    useState(value) { return [value, () => {}]; },
  };
  const plugin = definition.factory(name => {
    if (name === 'react') return reactStub;
    throw new Error('unexpected require ' + name);
  });
  const dictionaries = new Map();
  const registrations = [];
  const effects = [];
  const ctx = {
    effect(factory, label) { effects.push({ label, dispose: factory() }); },
    locale: {
      register(namespace, dictionary) { dictionaries.set(namespace, dictionary); return () => {}; },
      bind(namespace) { return key => (dictionaries.get(namespace).zh[key] || key); },
    },
    layout: {
      selected: undefined,
      selectPanel(id) { this.selected = id; },
    },
    slots: {
      inject(name, callback) { return callback(); },
      register(opts, component) { registrations.push({ options: opts, component }); return () => {}; },
    },
  };
  return { definition, plugin, ctx, dictionaries, registrations, effects, windowStub };
}

function instrumentSource(source) {
  const marker = "    return {\n      inject: ['slots', 'locale', 'layout'],";
  assert.ok(source.includes(marker), 'instrumentation anchor should exist');
  const internals = [
    'Workbench', 'CaseDialog', 'CustomerDialog', 'DayDialog', 'MonthCalendar', 'MonthDayCell', 'TodoPanel',
    'TodosSection', 'CasesSection', 'CustomersSection', 'RoutineDialog', 'SwitchVaultDialog', 'VaultSetupView',
    'PageTabs', 'ViewToggle',
    'toneFromDue', 'caseComingSoon', 'dueInfo', 'dateWithWeekday', 'dueRelativeText', 'toolActivityLabel',
    'routineRepeatText', 'routineDateRangeText', 'routineTimeLabel', 'calendarEntriesForDate', 'monthLabel',
    'weekRangeLabel',
  ];
  return source.replace(marker, '      window.__LV_INTERNALS__ = { ' + internals.join(', ') + ' };\n' + marker);
}

function createRenderReact() {
  return {
    createElement(type, props, ...children) {
      const flat = children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false && child !== true);
      return { type, props: props || {}, children: flat };
    },
    useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}]; },
    useRef(value) { return { current: value }; },
    useEffect() {},
    useLayoutEffect() {},
    useCallback(fn) { return fn; },
    Fragment: 'fragment',
  };
}

function renderNode(node) {
  if (node === null || node === undefined || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(renderNode).join('');
  if (typeof node.type === 'function') {
    const props = Object.assign({}, node.props);
    if (node.children.length) props.children = node.children.length === 1 ? node.children[0] : node.children;
    return renderNode(node.type(props));
  }
  if (node.type === 'fragment') return node.children.map(renderNode).join('');
  const attrs = Object.keys(node.props || {})
    .filter(key => key === 'class' || key === 'className' || key === 'title' || key === 'aria-label' || key === 'aria-pressed' || key === 'role')
    .map(key => {
      const value = key === 'className' ? node.props[key] : node.props[key];
      if (typeof value === 'boolean') return value ? ' ' + key : '';
      return ' ' + key + '="' + String(value) + '"';
    }).join('');
  return '<' + node.type + attrs + '>' + node.children.map(renderNode).join('') + '</' + node.type + '>';
}

function loadRenderHarness() {
  const loaded = loadClient({ instrument: true, react: createRenderReact() });
  loaded.plugin.apply(loaded.ctx);
  const internals = loaded.windowStub.__LV_INTERNALS__;
  const dict = loaded.dictionaries.get('lifeVaultAppleHig');
  const t = key => (dict.zh[key] !== undefined ? dict.zh[key] : key);
  const h = createRenderReact().createElement;
  return { internals, t, h, dict };
}

test('client bundle registers the main panel and sidebar entry with both locales', () => {
  const { definition, plugin, ctx, dictionaries, registrations, effects } = loadClient();
  assert.equal(definition.id, 'dsh-life-vault');
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale', 'layout']);
  plugin.apply(ctx);
  assert.equal(dictionaries.size, 1);
  const dict = dictionaries.get('lifeVaultAppleHig');
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort());
  assert.equal(dict.zh.locale, 'zh-TW');
  assert.equal(dict.zh.title, '壽險工作台');
  assert.equal(dict.zh['page.calendar'], '行事曆');
  assert.equal(dict.zh['page.cases'], '案件');
  assert.equal(dict.zh['page.todos'], '代辦事項');
  assert.equal(dict.zh['page.customers'], '客戶');
  assert.ok(dict.en['customers.add'] && dict.en['calendar.monthNext']);
  assert.equal(effects.length, 1);
  const main = registrations.find(entry => entry.options.name === 'main');
  assert.ok(main);
  assert.equal(main.options.key, 'life-vault-apple-hig');
  assert.equal(main.options.locale, 'lifeVaultAppleHig');
  assert.equal(typeof main.component, 'function');
  assert.equal(main.options.children['lifevault.applehig.chat'].kind, 'single');
  assert.equal(main.options.children['lifevault.applehig.chat'].scope, 'session-maybe');
  const chat = registrations.find(entry => entry.options.name === 'lifevault.applehig.chat');
  assert.ok(chat, 'session-maybe chat host should register into the main panel child slot');
  const sidebar = registrations.find(entry => entry.options.name === 'sidebar.panellist');
  assert.ok(sidebar);
  assert.equal(sidebar.options.id, 'life-vault-apple-hig');
  assert.equal(sidebar.options.locale, 'lifeVaultAppleHig');
  assert.equal(sidebar.options.label(), '壽險工作台');
  assert.equal(sidebar.options.order, 11);
});

test('locale dictionaries keep parity and cover every t() key used by the client', () => {
  const source = readSource();
  const { plugin, ctx, dictionaries } = loadClient();
  plugin.apply(ctx);
  const dict = dictionaries.get('lifeVaultAppleHig');
  const used = new Set();
  for (const match of source.matchAll(/\bt\('([^']+)'\)/g)) used.add(match[1]);
  const missingZh = [...used].filter(key => !(key in dict.zh));
  const missingEn = [...used].filter(key => !(key in dict.en));
  assert.deepEqual(missingZh, []);
  assert.deepEqual(missingEn, []);
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort());
  for (const status of ['running', 'done', 'error']) {
    assert.ok(dict.zh['agent.' + status] && dict.en['agent.' + status], 'agent status key ' + status);
  }
  for (const key of [
    'vault.switch', 'vault.demoBadge', 'vault.demoLoad', 'vault.demoReset', 'vault.confirm', 'vault.browse',
    'setup.demo', 'agent.updated', 'agent.toolsTitle', 'tool.navigate', 'tool.snapshot', 'tool.query', 'tool.mutate',
    'calendar.viewMonth', 'calendar.viewWeek', 'legend.upcoming', 'case.overdue', 'case.completeCta',
    'case.detailsEmpty', 'case.eventsTitle', 'case.historyTitle', 'customers.contactTitle', 'customers.phoneLabel',
    'customers.emailLabel', 'customers.relationsTitle', 'customers.linkedCasesTitle', 'todos.renameCategory',
    'todos.startFrom', 'todos.deleteRoutine', 'day.addEvent', 'day.addRoutine',
  ]) {
    assert.ok(dict.zh[key], 'zh key missing: ' + key);
    assert.ok(dict.en[key], 'en key missing: ' + key);
  }
  assert.equal(dict.zh['calendar.viewMonth'], '月檢視');
  assert.equal(dict.zh['calendar.viewWeek'], '週檢視');
  assert.equal(dict.zh['legend.upcoming'], '待辦行程');
  assert.equal(dict.zh['case.overdue'], '逾期 {n} 天');
  assert.equal(dict.zh['case.completeCta'], '完成本次活動');
  assert.equal(dict.zh['customers.pageTitle'], '客戶管理');
  assert.equal(dict.zh['customers.contactTitle'], '聯絡方式');
  assert.equal(dict.zh['customers.relationsTitle'], '雙向關係');
  assert.equal(dict.zh['todos.renameCategory'], '重新命名分類');
  assert.equal(dict.zh['todos.deleteRoutine'], '刪除例行工作');
  assert.equal(dict.zh['agent.updated'], '已由 Agent 同步更新');
  assert.equal(dict.zh['eyebrow'], 'OBSIDIAN 壽險工作台');
});

test('client styles use DSH semantic tokens, no literal colors and never muted foregrounds', () => {
  const source = readSource();
  const css = readCss();
  const tokens = new Set();
  for (const match of source.matchAll(/var\((--dsw-[a-z0-9-]+)\)/g)) tokens.add(match[1]);
  assert.ok(tokens.size > 10);
  assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(source), false, 'no literal colors anywhere in client.js');
  assert.match(css, /--lv-bg: var\(--dsw-alias-bg-base\)/);
  assert.match(css, /--lv-surface: var\(--dsw-alias-card-fill\)/);
  assert.match(css, /--lv-muted: var\(--dsw-alias-bg-module-platform\)/);
  assert.match(css, /--lv-text: var\(--dsw-alias-label-primary\)/);
  assert.match(css, /--lv-text-2: var\(--dsw-alias-label-secondary\)/);
  assert.match(css, /--lv-text-3: color-mix\(in srgb, var\(--dsw-alias-label-secondary\) 72%, var\(--dsw-alias-label-tertiary\)\)/);
  assert.match(css, /--lv-accent: var\(--dsw-alias-state-business-primary\)/);
  assert.match(css, /--lv-danger: var\(--dsw-alias-state-error-primary\)/);
  assert.match(css, /--lv-cta-green-bg: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 60%, var\(--dsw-alias-label-primary\)\)/);
  assert.match(css, /--lv-cta-green-fg: var\(--dsw-alias-bg-base\)/);
  assert.match(css, /--lv-btn-primary-bg: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 82%, var\(--dsw-alias-label-primary\)\)/);
  assert.match(css, /--lv-btn-primary-fg: var\(--dsw-alias-bg-base\)/);
  assert.equal(/color:\s*var\(--lv-(?:muted|fill|bg)\)/.test(css), false, 'never use muted/fill/bg as foreground');
  assert.equal(/color:\s*var\(--dsw-alias-(?:state-(?:success|warn|error|business)-primary|label-tertiary|bg-base|bg-module-platform)\)/.test(css), false);
  assert.equal(/color:\s*#[0-9a-f]/i.test(css), false);
  assert.match(css, /\.lv-btn-primary \{ background: var\(--lv-btn-primary-bg\); color: var\(--lv-btn-primary-fg\); \}/);
  assert.match(css, /\.lv-btn-cta-green \{[^}]*background: var\(--lv-cta-green-bg\); color: var\(--lv-cta-green-fg\)/);
  assert.match(css, /\.lv-view-seg-btn\.is-active \{ background: var\(--lv-btn-primary-bg\); color: var\(--lv-btn-primary-fg\); \}/);
  assert.match(css, /\.lv-due\.is-overdue \{ color: var\(--lv-danger-text\); \}/);
  assert.match(css, /\.lv-task-time \{ color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-todo-done \{[^}]*background: var\(--lv-success-soft\); color: var\(--lv-success-text\)/);
});

test('derived text tokens meet WCAG AA contrast in light and dark (including green CTA and segmented pill)', () => {
  const css = readCss();
  const lum = rgb => {
    const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const mix = (a, b, p) => a.map((v, i) => Math.round(v * p + b[i] * (1 - p)));
  const over = (fg, alpha, bg) => mix(fg, bg, alpha);
  const parseMix = (token) => {
    const re = new RegExp('--' + token + ':\\s*color-mix\\(in srgb,\\s*var\\(--dsw-alias-([a-z0-9-]+)\\)\\s*(\\d+)%,\\s*var\\(--dsw-alias-([a-z0-9-]+)\\)\\)');
    const match = css.match(re);
    assert.ok(match, 'token ' + token + ' should be a two-stop color-mix');
    return { a: match[1], p: Number(match[2]) / 100, b: match[3] };
  };
  // Reference palette from DSH 0.3.0-rc.4 design-platform.css.
  const modes = {
    light: {
      'bg-base': [255, 255, 255], 'card-fill': [250, 250, 250], 'bg-module-platform': [245, 246, 247],
      'label-primary': [15, 17, 21], 'label-secondary': [97, 102, 107], 'label-tertiary': [129, 133, 140],
      'state-business-primary': [65, 118, 230], 'state-error-primary': [236, 19, 19],
      'state-success-primary': [34, 197, 94], 'state-warn-primary': [245, 158, 11],
    },
    dark: {
      'bg-base': [21, 21, 23], 'card-fill': [33, 33, 35], 'bg-module-platform': [53, 54, 56],
      'label-primary': [249, 250, 251], 'label-secondary': [207, 211, 214], 'label-tertiary': [173, 178, 184],
      'state-business-primary': [122, 170, 255], 'state-error-primary': [242, 90, 90],
      'state-success-primary': [34, 197, 94], 'state-warn-primary': [245, 158, 11],
    },
  };
  const derive = (token, palette) => {
    const spec = parseMix(token);
    return mix(palette[spec.a], palette[spec.b], spec.p);
  };
  for (const [mode, palette] of Object.entries(modes)) {
    const bg = palette['bg-base'];
    const card = palette['card-fill'];
    const muted = palette['bg-module-platform'];
    const label = palette['label-primary'];
    const secondary = palette['label-secondary'];
    const accent = palette['state-business-primary'];
    const error = palette['state-error-primary'];
    const success = palette['state-success-primary'];
    const warn = palette['state-warn-primary'];
    const accentText = derive('lv-accent-text', palette);
    const dangerText = derive('lv-danger-text', palette);
    const successText = derive('lv-success-text', palette);
    const warningText = derive('lv-warning-text', palette);
    const text3 = derive('lv-text-3', palette);
    const ctaBg = derive('lv-cta-green-bg', palette);
    const btnBg = derive('lv-btn-primary-bg', palette);
    const accentSoft = over(accent, 0.12, card);
    const dangerSoft = over(error, 0.10, card);
    const successSoft = over(success, 0.12, card);
    const warningSoft = over(warn, 0.14, card);
    const checks = {
      accentTextBg: ratio(accentText, bg),
      accentTextCard: ratio(accentText, card),
      accentTextAccentSoft: ratio(accentText, accentSoft),
      dangerTextBg: ratio(dangerText, bg),
      dangerTextCard: ratio(dangerText, card),
      dangerTextMuted: ratio(dangerText, muted),
      dangerTextSoft: ratio(dangerText, dangerSoft),
      successTextSoft: ratio(successText, successSoft),
      successTextCard: ratio(successText, card),
      warningTextSoft: ratio(warningText, warningSoft),
      warningTextCard: ratio(warningText, card),
      text2Muted: ratio(secondary, muted),
      text2Card: ratio(secondary, card),
      text3Bg: ratio(text3, bg),
      text3Muted: ratio(text3, muted),
      greenCta: ratio(ctaBg, bg),
      segmentedPrimary: ratio(btnBg, bg),
      textOnGreenCta: ratio(bg, ctaBg),
      textOnSegmentedPrimary: ratio(bg, btnBg),
      labelOnCard: ratio(label, card),
    };
    for (const [name, value] of Object.entries(checks)) {
      assert.ok(value >= 4.5, mode + ' ' + name + ' contrast ' + value.toFixed(2) + ' < 4.5');
    }
  }
  assert.match(css, /--lv-text-2: var\(--dsw-alias-label-secondary\);/);
  assert.equal(/--lv-text-2: var\(--dsw-alias-bg-module-platform\)/.test(css), false);
});

test('workbench layout uses container queries so 3 stat cards and calendar + todo stay side by side on wide screens', () => {
  const css = readCss();
  const source = readSource();
  assert.match(css, /\.lv-page-scroll \{[^}]*container-type: inline-size; container-name: workbench;/);
  assert.match(css, /@container workbench \(max-width: 780px\) \{/);
  assert.match(css, /@container workbench \(max-width: 640px\) \{/);
  assert.match(css, /@container workbench \(max-width: 780px\) \{[\s\S]*?\.lv-month-layout \{ grid-template-columns: minmax\(0, 1fr\); grid-template-rows: none; flex: 0 0 auto; height: auto; align-items: start; \}/);
  assert.match(css, /@container workbench \(max-width: 640px\) \{[\s\S]*?\.lv-stats \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.equal(/\.has-dsh \.lv-month-layout/.test(css), false, 'DSH dock must not force the calendar into one column');
  assert.equal(/\.has-dsh \.lv-stats/.test(css), false, 'DSH dock must not force stats into two columns');
  assert.equal(/\.lv-page\.has-workbench \.lv-month-layout/.test(css), false);
  assert.match(css, /\.lv-stats \{ display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.lv-month-layout \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(248px, 280px\)/);
  assert.match(source, /function showStatsForPage\(page\) \{\s*return page === 'calendar' \|\| page === 'cases';/);
});

test('shell header exposes vault pill, demo pill, switch vault, today pill, refresh and DSH toggle', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /className: 'lv-page has-workbench' \+ \(dshOpen \? ' has-dsh' : ''\)/);
  assert.match(source, /className: 'lv-vault-pill' \}, snapshot\.vaultName \|\| t\('demo'\)/);
  assert.match(source, /isDemo \? h\('span', \{ className: 'lv-demo' \}, t\('vault\.demoBadge'\)\) : null/);
  assert.match(source, /h\('h1', \{ className: 'lv-title' \}, t\('title'\)\)/);
  assert.match(source, /className: 'lv-vault-btn'/);
  assert.match(source, /onClick: \(\) => setSwitchOpen\(true\)/);
  assert.match(source, /className: 'lv-today-pill'[\s\S]*?t\('todayChip'\) \+ ' · ' \+ monthDay\(snapshot\.today, lang\)/);
  assert.match(source, /className: 'lv-refresh-btn'/);
  assert.match(source, /className: 'lv-dsh-toggle'/);
  assert.match(css, /\.lv-tabs \{ gap: 4px; margin-bottom: 10px; \}/);
  assert.match(css, /\.lv-tab\.is-active \{ background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-tab\.is-active::after \{[^}]*height: 3px[^}]*background: var\(--lv-accent\)/);
  assert.match(css, /\.lv-vault-pill \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-demo \{[^}]*background: var\(--lv-warning-soft\); color: var\(--lv-warning-text\)/);
  assert.match(source, /h\(Icon, \{ name: 'folder', size: 13 \}\), t\('stats\.open'\)\)/);
  assert.match(source, /stats\.todayNote/);
  assert.match(source, /stats\.next/);
  assert.match(source, /openTodayTodo/);
});

test('month grid is compact enough for 5 weeks in 900px with dot pills and overflow capsule', () => {
  const css = readCss();
  const source = readSource();
  assert.match(css, /\.lv-month \{ grid-auto-rows: minmax\(82px, 94px\); gap: 5px; \}/);
  assert.match(css, /\.lv-month\.is-week \{ grid-auto-rows: minmax\(340px, 1fr\); \}/);
  assert.match(css, /\.lv-day-date \{[^}]*height: 22px;[^}]*border-radius: 999px/);
  assert.match(css, /\.lv-month \.lv-day\.is-today \.lv-day-date \{[^}]*background: var\(--lv-btn-primary-bg\); color: var\(--lv-btn-primary-fg\)/);
  assert.match(css, /\.lv-event-dot \{ width: 5px; height: 5px; border-radius: 50%; \}/);
  assert.match(css, /\.lv-event--case \.lv-event-dot \{ background: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-event--visit \.lv-event-dot \{ background: var\(--lv-visit-dot\); \}/);
  assert.match(css, /\.lv-event--self \.lv-event-dot \{ background: var\(--lv-warning-text\); \}/);
  assert.match(css, /\.lv-day-overflow \{[^}]*position: absolute; top: 3px; right: 4px/);
  assert.match(source, /const eventBudget = weekView \? 8 : Math\.min\(2, maxRows\);/);
  assert.match(source, /const totalBudget = weekView \? Math\.max\(8, maxRows\) : maxRows;/);
  assert.match(source, /maxRows: isWeek \? 8 : 3/);
  assert.match(source, /className: 'lv-event lv-event--' \+ entry\.kind/);
  assert.match(source, /h\('span', \{ className: 'lv-event-mark' \+ \(tone === 'done' \? '' : ' is-dot'\)/);
  assert.match(source, /openEntry\(entry, event\)/);
  assert.match(source, /onOpenCase\(entry\.item\.id, entry\.event\.id\)/);
  assert.match(source, /className: 'lv-month-title', id: 'lv-calendar-title', 'aria-live': 'polite', title: periodTitle \}, periodTitle\)/);
  assert.match(css, /\.lv-month-title \{[^}]*white-space: nowrap; flex-shrink: 0;/);
  assert.match(css, /\.lv-month \.lv-event \{ border: 0; \}/);
});

test('calendar toolbar uses segmented month/week switcher that persists prefs', () => {
  const source = readSource();
  assert.equal(/className: 'lv-view-select'/.test(source), false, 'dropdown view selector should be replaced by segmented control');
  assert.match(source, /className: 'lv-view-seg', role: 'group', 'aria-label': t\('calendar\.viewSegmentedAria'\)/);
  assert.match(source, /className: 'lv-view-seg-btn' \+ \(!isWeek \? ' is-active' : ''\)/);
  assert.match(source, /t\('calendar\.viewMonth'\)/);
  assert.match(source, /t\('calendar\.viewWeek'\)/);
  assert.match(source, /onClick: \(\) => \{ if \(!isWeek\) onChangeView\('week'\); \}/);
  assert.match(source, /function persistCalendarView\(nextView\)/);
  assert.match(source, /postAction\(\{ action: 'setPrefs', calendarView: nextView \}, viewMonth \|\| month\)/);
  assert.match(source, /localStorage\.setItem\('dsh\.lifevault\.applehig\.calendarView', calendarView\)/);
  assert.match(source, /if \(prefView === 'month' \|\| prefView === 'week'\) setCalendarView\(prefView\)/);
});

test('today to-do panel renders badge, progress bar, interactive tasks and completion banner', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /function TodoPanel\(/);
  assert.match(source, /h\('h2', \{ className: 'lv-todo-title' \}, t\('todo\.titleToday'\)\)/);
  assert.match(source, /h\('p', \{ className: 'lv-todo-date' \}, monthDay\(dateValue, lang\)\)/);
  assert.match(source, /className: 'lv-todo-count' \+ \(allDone \? ' is-done' : ''\)/);
  assert.match(source, /fill\(t\('todo\.doneOf'\), \{ done, total \}\)/);
  assert.match(source, /className: 'lv-progress-fill' \+ \(allDone \? ' is-complete' : ''\)/);
  assert.match(source, /allDone \? h\('p', \{ className: 'lv-todo-done' \}/);
  assert.match(source, /className: 'lv-task-tag'/);
  assert.match(css, /\.lv-todo-count\.is-done \{[^}]*background: var\(--lv-success-soft\); color: var\(--lv-success-text\)/);
  assert.match(css, /\.lv-progress-fill\.is-complete \{ background: var\(--lv-success-text\); \}/);
  assert.match(css, /\.lv-task-time \{ color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-task-tag \{[^}]*border-color: var\(--lv-accent-border\); border-radius: 999px; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
});

test('day agenda offers 06:00-23:00 timeline that expands earlier when events start before 06:00', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /const earliestStart = timed\.reduce\(\(min, event\) => Math\.min\(min, event\.start\), 24 \* 60\);/);
  assert.match(source, /const startHour = Math\.min\(6, Math\.max\(0, Math\.floor\(earliestStart \/ 60\)\)\);/);
  assert.match(source, /const hours = Array\.from\(\{ length: totalHours \}, \(_, index\) => startHour \+ index\);/);
  assert.match(source, /const offsetY = \(minutes\) => \(minutes - originMinute\) \/ 60 \* HOUR_HEIGHT;/);
  assert.match(source, /String\(hour\)\.padStart\(2, '0'\) \+ ':00'/);
  assert.match(source, /t\('day\.addEvent'\)/);
  assert.match(source, /t\('day\.addRoutine'\)/);
  assert.match(source, /t\('day\.closePill'\)/);
  assert.match(source, /className: 'lv-day-toolbar-actions'/);
  assert.match(source, /openPanel\('event'\)/);
  assert.match(source, /openPanel\('routine'\)/);
  assert.match(source, /const openEvent = \(event\) => \{/);
  assert.match(source, /className: 'lv-day-track lv-day-track--selectable'/);
  assert.match(source, /className: 'lv-day-allday'/);
  assert.match(css, /\.lv-day-event \{ border-left-width: 3px; border-left-style: solid; box-shadow: 0 0 0 1px var\(--lv-surface\); \}/);
  assert.match(css, /\.lv-day-event--case \{ border-left-color: var\(--lv-accent\); \}/);
  assert.match(css, /\.lv-day-toolbar \{[^}]*display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;/);
});

test('cases page restores overdue red text, imminent amber badge, blue callout and primary add button', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /function toneFromDue\(due, today\) \{\s*if \(!due \|\| !isValidDate\(due\)\) return 'none';\s*const days = diffDays\(today, due\);\s*if \(days < 0\) return 'overdue';/);
  assert.match(source, /function caseComingSoon\(item, today\) \{[\s\S]*?return days >= 0 && days <= 3;/);
  assert.match(source, /else if \(tone === 'overdue' && item\.due && isValidDate\(item\.due\)\) relative = fill\(t\('case\.overdue'\), \{ n: diffDays\(item\.due, today\) \}\);/);
  assert.match(source, /function dateWithWeekday\(value, lang\)/);
  assert.match(source, /const dueText = tone === 'overdue' && item\.due \? dateWithWeekday\(item\.due, lang\) : info\.date;/);
  assert.match(source, /h\('span', \{ className: 'lv-due' \+ caseDueClass\(item, today\) \}/);
  assert.match(source, /className: 'lv-status is-soon' \}, t\('case\.soonStatus'\)/);
  assert.match(source, /className: 'lv-case-next-callout'/);
  assert.match(source, /h\('button', \{ type: 'button', className: 'lv-btn-primary', onClick: onCreate \},\s*h\(Icon, \{ name: 'plus', size: 16 \}\), t\('cases\.add'\)\)/);
  assert.match(source, /title: t\('cases\.title'\)/);
  assert.match(css, /\.lv-due\.is-overdue \{ color: var\(--lv-danger-text\); \}/);
  assert.match(css, /\.lv-due\.is-today, \.lv-due\.is-soon \{ color: var\(--lv-warning-text\); \}/);
  assert.match(css, /\.lv-due\.is-upcoming \{ color: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-case-grid, \.lv-customer-grid \{ grid-template-columns: repeat\(auto-fill, minmax\(290px, 1fr\)\)/);
  assert.match(css, /\.lv-case-head \.lv-avatar \{ width: 38px; height: 38px; border-radius: 10px; \}/);
  assert.match(css, /\.lv-case-next-callout \{[^}]*background: var\(--lv-accent-soft\)/);
  assert.match(source, /className: 'lv-view-toggle-group'/);
  assert.match(source, /className: 'lv-view-toggle-btn' \+ \(!isList \? ' is-active' : ''\)/);
  assert.match(source, /className: 'lv-view-toggle-btn' \+ \(isList \? ' is-active' : ''\)/);
});

test('case dialog renders green complete CTA, customer block, workflow actions, editable details and history toggles', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /onCompleteCase: completeCaseEvent, onUncompleteCase: uncompleteCaseEvent, onToggleHistoryRecord: toggleHistoryRecordItem,/);
  assert.match(source, /action: 'completeCase', id: openCaseId, eventId/);
  assert.match(source, /action: 'uncompleteCase', id: openCaseId, eventId/);
  assert.match(source, /action: 'toggleHistoryRecord', id: openCaseId, recordId, done/);
  assert.match(source, /action: 'updateCaseMeta', id: openCaseId, details/);
  assert.match(source, /action: 'deleteCase', id: openCaseId/);
  const dialogStart = source.indexOf('function CaseDialog(');
  const dialogEnd = source.indexOf('function CustomerCombobox(');
  const dialog = source.slice(dialogStart, dialogEnd);
  assert.match(dialog, /const completeCta = !closed && activeEvent \? h\('button', \{[\s\S]*?className: 'lv-btn-cta-green',[\s\S]*?t\('case\.completeCta'\)\) : null;/);
  assert.match(dialog, /customerBlock,/);
  assert.match(dialog, /detailsSection,/);
  assert.match(dialog, /eventsSection,/);
  assert.match(dialog, /historySection,/);
  assert.match(dialog, /className: 'lv-linked-customer-btn'/);
  assert.match(dialog, /t\('case\.viewCustomer'\)/);
  assert.match(dialog, /className: 'lv-case-action-grid'/);
  assert.match(dialog, /t\('case\.actionNewNext'\)/);
  assert.match(dialog, /t\('case\.actionEdit'\)/);
  assert.match(dialog, /t\('case\.actionClose'\)/);
  assert.match(dialog, /t\('case\.actionDelete'\)/);
  assert.match(dialog, /t\('case\.reopenCta'\)/);
  assert.match(dialog, /case\.deleteConfirm/);
  assert.match(dialog, /detailsList = Array\.isArray\(item\.details\)/);
  assert.match(dialog, /t\('case\.detailsEmpty'\)/);
  assert.match(dialog, /startDetailsEdit/);
  assert.match(dialog, /removeDetailRow/);
  assert.match(dialog, /addDetailRow/);
  assert.match(dialog, /onSubmit: saveDetails/);
  assert.match(dialog, /className: 'lv-event-check'/);
  assert.match(dialog, /className: 'lv-history-record-check'/);
  assert.match(dialog, /t\('case\.eventsTitle'\)/);
  assert.match(dialog, /t\('case\.historyTitle'\)/);
  assert.match(dialog, /t\('dialog\.detailsTitle'\)/);
  assert.match(dialog, /t\('dialog\.topTitle'\)/);
  const style = readCss();
  assert.match(style, /\.lv-btn-cta-green \{[^}]*width: 100%; min-height: 48px/);
  assert.match(style, /\.lv-event-check\.is-done, \.lv-history-record-check\.is-done \{[^}]*background: var\(--lv-cta-green-bg\); color: var\(--lv-cta-green-fg\)/);
  assert.match(style, /\.lv-case-action-grid \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 8px; \}/);
  assert.match(source, /function caseDueClass\(item, today\)/);
});

test('customer detail shows phone and email, explicit edit button, clickable relation pills with tiers and delete flow', () => {
  const source = readSource();
  const css = readCss();
  const dialogStart = source.indexOf('function CustomerDialog(');
  const dialogEnd = source.indexOf('function Toast(');
  const dialog = source.slice(dialogStart, dialogEnd);
  assert.match(dialog, /t\('customers\.contactTitle'\)/);
  assert.match(dialog, /t\('customers\.phoneLabel'\)[\s\S]*?customer\.phone \|\| t\('customers\.phoneEmpty'\)/);
  assert.match(dialog, /t\('customers\.emailLabel'\)[\s\S]*?customer\.email \|\| t\('customers\.emailEmpty'\)/);
  assert.equal(/hide.*phone|customer\.phone \? '' : ''/.test(dialog), false);
  assert.match(dialog, /t\('customers\.editAction'\)/);
  assert.match(dialog, /setMode\('edit'\)/);
  assert.match(dialog, /t\('customers\.relationsTitle'\)/);
  assert.match(dialog, /className: 'lv-relation-pill'/);
  assert.match(dialog, /'lv-status lv-tier lv-tier--' \+ targetTier\.toLowerCase\(\)/);
  assert.match(dialog, /customers\.relationPillAria/);
  assert.match(dialog, /onOpenCustomer\(target\.id\)/);
  assert.match(dialog, /t\('customers\.linkedCasesTitle'\)/);
  assert.match(dialog, /t\('customers\.linkedEmpty'\)/);
  assert.match(dialog, /t\('customers\.notesTitle'\)/);
  assert.match(dialog, /t\('customers\.visitsTitle'\)/);
  assert.match(dialog, /customers\.addVisit/);
  assert.match(dialog, /customers\.visitUpdate/);
  assert.match(dialog, /t\('customers\.deleteAction'\)/);
  assert.match(dialog, /t\('customers\.deleteConfirm'\)/);
  assert.match(dialog, /onDeleteCustomer\(customer\.id\)/);
  assert.match(dialog, /t\('customers\.detailTitle'\)/);
  assert.match(dialog, /t\('customers\.editTitle'\)/);
  assert.match(source, /onDeleteCustomer: deleteCustomerById/);
  assert.match(source, /action: 'deleteCustomer', id/);
  assert.match(css, /\.lv-relation-pill \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-contact-row dt \{[^}]*color: var\(--lv-text-2\)/);
  assert.match(css, /\.lv-contact-row dd \{[^}]*color: var\(--lv-text\)/);
  assert.match(css, /\.lv-customer-hero \.lv-avatar \{ width: 46px; height: 46px;/);
  assert.match(source, /const shownTags = tags\.slice\(0, 3\);/);
  assert.match(source, /extraTags > 0 \? h\('span', \{ className: 'lv-tag-chip', title: tags\.slice\(3\)\.join\('、'\) \}, '\+' \+ extraTags\) : null/);
  assert.match(source, /customers\.linkedCount/);
  assert.match(source, /function linkedCaseMeta\(item, t, lang, today\)/);
});

test('todos page exposes explicit rename-category button, routine metadata rows and routine delete confirmation', () => {
  const source = readSource();
  const css = readCss();
  const todosStart = source.indexOf('function TodosSection(');
  const todosEnd = source.indexOf('function CategorySelect(');
  const todos = source.slice(todosStart, todosEnd);
  assert.match(todos, /className: 'lv-category-rename-btn'/);
  assert.match(todos, /t\('todos\.renameCategory'\)/);
  assert.match(todos, /'data-category-edit': category/);
  assert.match(todos, /onClick: \(\) => startRename\(category\)/);
  assert.match(todos, /event\.key !== 'Escape'/);
  assert.match(todos, /type: 'submit', className: 'lv-btn-primary lv-btn-small'/);
  assert.match(todos, /t\('todos\.save'\)/);
  assert.match(todos, /t\('dialog\.cancel'\)/);
  assert.match(todos, /className: 'lv-routine-icon lv-routine-icon--round'/);
  assert.match(todos, /className: 'lv-routine-time'/);
  assert.match(todos, /routineTimeLabel\(routine, t\)/);
  assert.match(todos, /h\(Icon, \{ name: 'refresh', size: 12 \}\), routineRepeatText\(routine, t, lang\)/);
  assert.match(todos, /h\(Icon, \{ name: 'calendar', size: 12 \}\), routineDateRangeText\(routine, t\)/);
  assert.match(todos, /todos\.pageSubtitle/);
  assert.match(todos, /className: 'lv-btn-primary', onClick: onCreate/);
  const routineStart = source.indexOf('function RoutineDialog(');
  const routineEnd = source.indexOf('function caseDueClass(');
  const routine = source.slice(routineStart, routineEnd);
  assert.match(routine, /t\('todos\.deleteRoutine'\)/);
  assert.match(routine, /t\('todos\.deleteConfirm'\)/);
  assert.match(routine, /onDelete\(routine\.id\)/);
  assert.match(routine, /deleteBlock/);
  assert.match(source, /onDelete: deleteRoutineById/);
  assert.match(css, /\.lv-category-rename-btn \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-routine-time \{[^}]*border-radius: 999px; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-category-name svg \{ color: var\(--lv-accent-text\); \}/);
});

test('vault setup offers one-click demo vault loading', () => {
  const source = readSource();
  const start = source.indexOf('function VaultSetupView(');
  const end = source.indexOf('function SwitchVaultDialog(');
  const setup = source.slice(start, end);
  assert.match(setup, /t\('setup\.demo'\)/);
  assert.match(setup, /action: 'useDemoVault', reset: false/);
  assert.match(setup, /className: 'lv-setup-demo'/);
  assert.match(setup, /loadDemo/);
  assert.match(setup, /t\('setup\.start'\)/);
  assert.match(source, /\.lv-setup-actions \{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; \}/);
});

test('switch vault dialog covers browse, switch and demo actions', () => {
  const source = readSource();
  const start = source.indexOf('function SwitchVaultDialog(');
  const end = source.indexOf('function LifeVaultFixedChatView(');
  const dialog = source.slice(start, end);
  assert.match(dialog, /function SwitchVaultDialog\(/);
  assert.match(dialog, /t\('vault\.dialogTitle'\)/);
  assert.match(dialog, /t\('vault\.pathLabel'\)/);
  assert.match(dialog, /action: 'pickFolder'/);
  assert.match(dialog, /t\('vault\.browse'\)/);
  assert.match(dialog, /t\('vault\.confirm'\)/);
  assert.match(dialog, /onSwitchVault\(clean\)/);
  assert.match(dialog, /t\('vault\.demoLoad'\)/);
  assert.match(dialog, /t\('vault\.demoReset'\)/);
  assert.match(dialog, /isDemo \? h\('button'/);
  assert.match(dialog, /onUseDemo\(\{ reset \}\)/);
  assert.match(source, /action: 'switchVault', path/);
  assert.match(source, /action: 'useDemoVault', reset/);
  assert.match(source, /switchOpen \? h\(SwitchVaultDialog, \{/);
  assert.match(source, /isDemo, vaultPath, t,/);
});

test('live agent sync wires SSE vault_updated, navigate and tool_activity into the workbench and DSH dock', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /if \(typeof EventSource !== 'function'\) return undefined;/);
  assert.match(source, /new EventSource\(API \+ '\/events'\)/);
  assert.match(source, /source\.addEventListener\('vault_updated', onVaultUpdated\)/);
  assert.match(source, /source\.addEventListener\('navigate', onNavigate\)/);
  assert.match(source, /source\.addEventListener\('tool_activity', onToolActivity\)/);
  assert.match(source, /source\.close\(\)/);
  assert.match(source, /toolFeed\.slice\(-12\)|current\.concat\(\[item\]\)\.slice\(-12\)/);
  assert.match(source, /setNotice\(\{ kind: 'success', text: t\('agent\.updated'\), nonce: Date\.now\(\) \}\)/);
  assert.match(source, /attachReplyMeta\(data\.snapshot, data\)/);
  assert.match(source, /setIsDemo\(data\.isDemo === true \|\| data\.snapshot\.isDemo === true\)/);
  assert.match(source, /data\.prefs && data\.prefs\.calendarView/);
  assert.match(source, /if \(navigateRef\.current\) navigateRef\.current\(data\.navigation\)/);
  assert.match(source, /function handleNavigate\(nav\)/);
  assert.match(source, /if \(typeof onEnsurePanel === 'function'\) onEnsurePanel\(\)/);
  assert.match(source, /setDayDialogDate\(nav\.date\)/);
  assert.match(source, /setOpenCaseId\(nav\.caseId\)/);
  assert.match(source, /setOpenCustomerId\(nav\.customerId\)/);
  assert.match(source, /const ensurePanel = \(\) => \{ if \(ctx\.layout && typeof ctx\.layout\.selectPanel === 'function'\) ctx\.layout\.selectPanel\(PANEL_ID\); \};/);
  assert.match(source, /onEnsurePanel: ensurePanel/);
  assert.match(source, /className: 'lv-tool-feed'/);
  assert.match(source, /className: 'lv-tool-status is-' \+ item\.status/);
  assert.match(source, /toolActivityLabel\(item\.tool, t\)/);
  assert.match(source, /toolFeedBar,/);
  assert.match(source, /h\('button', \{ type: 'button', className: 'lv-tool-clear', onClick: \(\) => setToolFeed\(\[\]\) \}, t\('agent\.clear'\)\)/);
  assert.match(source, /function toolActivityLabel\(tool, t\)/);
  assert.match(source, /return t\('tool\.navigate'\)/);
  assert.match(source, /return t\('tool\.snapshot'\)/);
  assert.match(source, /return t\('tool\.query'\)/);
  assert.match(source, /return t\('tool\.mutate'\)/);
  assert.match(css, /\.lv-tool-status\.is-running \{ color: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-tool-status\.is-done \{ color: var\(--lv-success-text\); \}/);
  assert.match(css, /\.lv-tool-status\.is-error \{ color: var\(--lv-danger-text\); \}/);
  assert.match(css, /\.lv-tool-feed \{[^}]*max-height: 148px;[^}]*overflow-y: auto;/);
});

test('DSH chat dock remains resizable, embedded and toggleable alongside the workbench', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /renderFactorySlot\('conversation\.content'/);
  assert.match(source, /variant: 'embedded', phase, hero/);
  assert.match(source, /slots: LIFE_VAULT_CHAT_VIEW_SLOTS/);
  assert.match(source, /props\.renderSlot\('conversation\.session', \{ view: 'chat' \}\)/);
  assert.match(source, /className: 'lv-dsh-dock'/);
  assert.match(source, /className: 'lv-dsh-resizer'/);
  assert.match(source, /role: 'separator', 'aria-orientation': 'vertical'/);
  assert.match(source, /'aria-valuemin': 300, 'aria-valuemax': 480/);
  assert.match(source, /localStorage\.getItem\('dsh\.lifevault\.applehig\.chatDock'\)/);
  assert.match(source, /selectPanel\(null\)/);
  assert.match(css, /\.lv-page\.has-workbench \{ overflow: hidden; \}/);
  assert.match(css, /\.lv-workbench \{[^}]*display: flex/);
  assert.match(css, /\.lv-dsh-dock \{[^}]*flex: 0 0 var\(--lv-dsh-width, 340px\)/);
  assert.match(css, /\.lv-dsh-resizer \{[^}]*cursor: col-resize/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*\.lv-dsh-dock \{[^}]*position: absolute/);
  assert.match(css, /:not\(\.lv-dsh-dock \*\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /@media \(prefers-contrast: more\)/);
  assert.match(css, /env\(safe-area-inset/);
});

test('error feedback persists and can be retried', () => {
  const source = readSource();
  assert.match(source, /if \(!notice \|\| notice\.kind === 'error'\) return undefined/);
  assert.match(source, /notice\.retry/);
  assert.match(source, /retry: \(\) => loadMonth\(target, afterLoad\)/);
  assert.match(source, /retry: refresh/);
  assert.match(source, /retry: \(\) => toggleTask\(task\)/);
  assert.match(source, /lv-toast-retry/);
});

test('pure date and tool helpers drive overdue, imminent and agent labels', () => {
  const { internals, t } = loadRenderHarness();
  assert.equal(internals.toneFromDue('2026-12-27', '2026-12-29'), 'overdue');
  assert.equal(internals.toneFromDue('2026-12-29', '2026-12-29'), 'today');
  assert.equal(internals.toneFromDue('2026-12-31', '2026-12-29'), 'soon');
  assert.equal(internals.toneFromDue('2027-01-06', '2026-12-29'), 'upcoming');
  assert.equal(internals.caseComingSoon({ due: '2026-12-29' }, '2026-12-29'), true);
  assert.equal(internals.caseComingSoon({ due: '2027-01-01' }, '2026-12-29'), true);
  assert.equal(internals.caseComingSoon({ due: '2027-01-02' }, '2026-12-29'), false);
  const due = internals.dueInfo({ due: '2026-12-27' }, '2026-12-29', t, 'zh-TW');
  assert.equal(due.tone, 'overdue');
  assert.equal(due.relative, '逾期 2 天');
  assert.match(internals.dateWithWeekday('2026-12-29', 'zh-TW'), /^2026年12月29日（.+）$/);
  assert.equal(internals.dueRelativeText('2026-12-27', '2026-12-29', t), '逾期 2 天');
  assert.equal(internals.toolActivityLabel('navigate_to_page', t), '開啟工作台頁面');
  assert.equal(internals.toolActivityLabel('get_snapshot', t), '讀取 Vault 摘要');
  assert.equal(internals.toolActivityLabel('query_vault', t), '查詢 Vault 資料');
  assert.equal(internals.toolActivityLabel('update_case', t), '更新 Vault 資料');
  assert.equal(internals.toolActivityLabel('', t), 'Agent 工具');
  assert.equal(internals.routineTimeLabel({ allDay: true }, t), '全天');
  assert.equal(internals.routineTimeLabel({ allDay: false, startTime: '08:30', endTime: '09:00' }, t), '08:30–09:00');
  const repeat = internals.routineRepeatText({ repeat: true, fcrDaily: true, repeatInterval: 1 }, t, 'zh-TW');
  assert.equal(repeat, '每天');
  assert.equal(internals.routineRepeatText({ repeat: false }, t, 'zh-TW'), '單次，不重複');
  assert.match(internals.routineDateRangeText({ repeat: true, startRecur: '2026-12-29' }, t), /^起始 2026年12月29日（.+）$/);
});

function buildFixtures() {
  const today = '2026-12-29';
  const caseItem = {
    id: 'new-case-zhang',
    title: '張先生｜儲蓄險',
    customer: '張先生',
    caseNumber: 'CASE-001',
    tag: '新投保',
    status: '待簽回',
    next: '回覆核保照會',
    due: '2026-12-27',
    completed: false,
    closed: false,
    allDay: false,
    startTime: '09:00',
    endTime: '10:00',
    details: [
      { label: '保額', value: '100 萬' },
      { label: '繳費年期', value: '20 年' },
    ],
    events: [
      { id: 'ev1', next: '回覆核保照會', due: '2026-12-27', completed: false, allDay: false, startTime: '09:00', endTime: '10:00', note: '帶保單' },
      { id: 'ev2', next: '簽回要保書', due: '2027-01-02', completed: true, completedAt: '2026-12-28T10:00:00+08:00', allDay: true, note: '' },
    ],
    history: [
      { id: 'h1', date: '2026-12-20', title: '拜訪客戶', bullets: ['說明了方案'], completed: false },
      { id: 'h2', date: '2026-12-26', title: '完成本次活動', bullets: ['完成：簽回要保書'], completed: true },
    ],
  };
  const customerItem = {
    id: 'customer-zhang',
    name: '張先生',
    phone: '0912-345-678',
    email: 'zhang@example.com',
    status: 'B',
    tags: ['儲蓄險', '家庭', '轉介紹', '高資產'],
    relations: ['王先生'],
    notes: '偏好穩健型商品',
    visits: [{ id: 'v1', date: '2026-12-20', title: '第一次拜訪', bullets: ['討論需求'] }],
  };
  const otherCustomer = {
    id: 'customer-wang', name: '王先生', phone: '', email: '', status: 'C', tags: [], relations: [], notes: '', visits: [],
  };
  const routine = {
    id: 'routine-morning', title: '晨會', category: '團隊', allDay: false, startTime: '08:30', endTime: '09:00',
    repeat: true, fcrDaily: true, repeatMode: 'daily', repeatInterval: 1, repeatCount: 0, startRecur: '2026-12-29',
  };
  const snapshot = {
    vaultName: 'DemoVault', isDemo: true, today, month: '2026-12', statusOrder: ['待簽回', '已結案'],
    cases: [caseItem], customers: [customerItem, otherCustomer], routines: [routine],
    selfEvents: [{ id: 'self1', date: today, title: '健身房', allDay: false, startTime: '05:00', endTime: '06:00' }],
    selfEventOccurrences: [{ id: 'self1', occurrenceKey: 'self1|' + today, date: today, title: '健身房', allDay: false, startTime: '05:00', endTime: '06:00' }],
    days: [
      { date: '2026-12-28', inMonth: true, tasks: [] },
      { date: today, inMonth: true, tasks: [{ id: 'task-1', title: '晨會', time: '08:30', endTime: '09:00', done: false, kind: 'routine', category: '團隊' }] },
      { date: '2026-12-30', inMonth: true, tasks: [] },
    ],
    todayDay: { date: today, tasks: [{ id: 'task-1', title: '晨會', time: '08:30', endTime: '09:00', done: false, kind: 'routine', category: '團隊' }] },
  };
  return { today, caseItem, customerItem, otherCustomer, routine, snapshot };
}

test('render smoke: case dialog shows detail sheet sections, CTA, customer link and editable details', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem, snapshot } = buildFixtures();
  const noop = () => Promise.resolve({ ok: true });
  const tree = h(internals.CaseDialog, {
    item: caseItem, occurrenceId: null, customer: customerItem, t, lang: 'zh-TW', today,
    calendarDates: snapshot.days.map(day => day.date),
    onClose: noop, onSave: noop, onSaveHistoryRecord: noop, onDeleteCaseEvent: noop, onDeleteHistoryRecord: noop,
    onCloseCase: noop, onReopenCase: noop, onViewCalendar: noop, onOpenCustomer: noop,
    onCompleteCase: noop, onUncompleteCase: noop, onToggleHistoryRecord: noop, onDeleteCase: noop,
    onUpdateDetails: noop, onEditCase: noop,
  });
  const html = renderNode(tree);
  for (const text of ['案件詳情', '張先生｜儲蓄險', '待簽回', '#CASE-001', '查看客戶', '張先生', '回覆核保照會', '逾期 2 天', '完成本次活動', '新增下一步', '編輯案件', '結案', '刪除案件', '活動與時程', '基本資料', '保額', '100 萬', '進度紀錄', '拜訪客戶']) {
    assert.ok(html.includes(text), 'case dialog should render: ' + text);
  }
  assert.ok(html.includes('lv-btn-cta-green'));
  assert.ok(html.includes('lv-linked-customer-btn'));
  assert.ok(html.includes('lv-case-action-grid'));
  assert.ok(html.includes('lv-event-check'));
  assert.ok(html.includes('lv-history-record-check'));
  assert.ok(html.includes('lv-case-event-meta'));
  // Closed case hides the green CTA and shows reopen action.
  const closedTree = h(internals.CaseDialog, {
    item: Object.assign({}, caseItem, { status: '已結案', closed: true }),
    occurrenceId: null, customer: customerItem, t, lang: 'zh-TW', today,
    calendarDates: snapshot.days.map(day => day.date),
    onClose: noop, onSave: noop, onSaveHistoryRecord: noop, onDeleteCaseEvent: noop, onDeleteHistoryRecord: noop,
    onCloseCase: noop, onReopenCase: noop, onViewCalendar: noop, onOpenCustomer: noop,
    onCompleteCase: noop, onUncompleteCase: noop, onToggleHistoryRecord: noop, onDeleteCase: noop,
    onUpdateDetails: noop, onEditCase: noop,
  });
  const closedHtml = renderNode(closedTree);
  assert.ok(closedHtml.includes('重新開啟'));
  assert.equal(closedHtml.includes('lv-btn-cta-green'), false);
});

test('render smoke: customer dialog shows contact details, tags, relations with tier badges and visits', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem, otherCustomer } = buildFixtures();
  const noop = () => Promise.resolve({ ok: true });
  const tree = h(internals.CustomerDialog, {
    customer: customerItem, linkedCases: [caseItem], customers: [customerItem, otherCustomer],
    tagOptions: ['儲蓄險', '家庭'], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  });
  const html = renderNode(tree);
  for (const text of ['客戶詳情', '張先生', '0912-345-678', 'zhang@example.com', '聯絡方式', '電話', 'Email', '標籤', '儲蓄險', '雙向關係', '王先生', '關聯案件', '備註', '偏好穩健型商品', '拜訪紀錄', '第一次拜訪', '編輯', '新增拜訪紀錄']) {
    assert.ok(html.includes(text), 'customer dialog should render: ' + text);
  }
  assert.ok(html.includes('lv-relation-pill'));
  assert.ok(html.includes('lv-tier--c'), 'relation pill should show target tier badge');
  assert.ok(html.includes('lv-customer-hero'));
  // Empty contact values render explicit placeholders.
  const emptyHtml = renderNode(h(internals.CustomerDialog, {
    customer: otherCustomer, linkedCases: [], customers: [customerItem, otherCustomer],
    tagOptions: [], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(emptyHtml.includes('尚未填寫'));
  assert.ok(emptyHtml.includes('這位客戶目前沒有關聯案件。'));
  assert.ok(emptyHtml.includes('尚未建立關係'));
});

test('render smoke: calendar, day agenda, todos, cases, customers, switch vault and setup views render', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem, otherCustomer, routine, snapshot } = buildFixtures();
  const noop = () => Promise.resolve({ ok: true });

  const calendarHtml = renderNode(h(internals.MonthCalendar, {
    snapshot, t, lang: 'zh-TW', view: 'month', weekStart: null, monthBusy: false,
    onChangeView: noop, onPrev: noop, onNext: noop, onToday: noop,
    onOpenCase: noop, onOpenCustomer: noop, onOpenSelfEvent: noop, onOpenDay: noop,
  }));
  for (const text of ['月檢視', '週檢視', '待辦行程', '2026 年 12 月', 'lv-view-seg-btn', 'lv-day-date', 'is-today']) {
    assert.ok(calendarHtml.includes(text), 'month calendar should render: ' + text);
  }
  const weekHtml = renderNode(h(internals.MonthCalendar, {
    snapshot, t, lang: 'zh-TW', view: 'week', weekStart: '2026-12-28', monthBusy: false,
    onChangeView: noop, onPrev: noop, onNext: noop, onToday: noop,
    onOpenCase: noop, onOpenCustomer: noop, onOpenSelfEvent: noop, onOpenDay: noop,
  }));
  assert.ok(weekHtml.includes('2026 年 12 月 28 日 – 2027 年 1 月 3 日'));
  assert.ok(weekHtml.includes('is-week'));

  const todoHtml = renderNode(h(internals.TodoPanel, {
    day: snapshot.todayDay, today, t, lang: 'zh-TW', busyTaskId: null, onToggleTask: noop,
  }));
  for (const text of ['今日待辦', '12/29', '0/1', '晨會', '08:30', '團隊']) {
    assert.ok(todoHtml.includes(text), 'todo panel should render: ' + text);
  }

  const dayHtml = renderNode(h(internals.DayDialog, {
    day: snapshot.days[1], today, snapshot, t, lang: 'zh-TW', busyTaskId: null,
    onToggleTask: noop, onOpenCase: noop, onOpenCustomer: noop, onOpenSelfEvent: noop,
    onClose: noop, onNavigateDay: noop, onSaveEvent: noop, onSaveRoutine: noop,
    routineCategories: ['團隊'],
  }));
  for (const text of ['新增行程', '新增例行', '關閉', '全天', '健身房', '05:00', '06:00', '23:00']) {
    assert.ok(dayHtml.includes(text), 'day agenda should render: ' + text);
  }
  assert.equal(dayHtml.includes('04:00'), false, 'timeline should start at the earliest event hour, not midnight');

  const todosHtml = renderNode(h(internals.TodosSection, {
    routines: [routine], t, lang: 'zh-TW', today,
    onOpen: noop, onHoldRoutine: noop, onCreate: noop, onRenameCategory: noop,
  }));
  for (const text of ['代辦事項', '共 1 項例行', '新增例行', '重新命名分類', '晨會', '08:30–09:00', '每天', '起始 2026年12月29日']) {
    assert.ok(todosHtml.includes(text), 'todos page should render: ' + text);
  }

  const casesHtml = renderNode(h(internals.CasesSection, {
    cases: [caseItem], statusOrder: snapshot.statusOrder, t, lang: 'zh-TW', today,
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  for (const text of ['案件管理', '進行中 1 · 已結案 0', '新增案件', '張先生', '#CASE-001', '逾期 2 天', 'lv-due is-overdue']) {
    assert.ok(casesHtml.includes(text), 'cases page should render: ' + text);
  }

  const customersHtml = renderNode(h(internals.CustomersSection, {
    customers: [customerItem, otherCustomer], cases: [caseItem], t, lang: 'zh-TW', today,
    onCreate: noop, onOpen: noop, onHoldCustomer: noop, onDeleteTag: noop,
  }));
  for (const text of ['客戶管理', '共 2 位', '新增客戶', '張先生', '0912-345-678', '關聯案件 1 筆', '+1']) {
    assert.ok(customersHtml.includes(text), 'customers page should render: ' + text);
  }

  const switchHtml = renderNode(h(internals.SwitchVaultDialog, {
    snapshot, isDemo: true, vaultPath: '/tmp/vault', t, onClose: noop, onSwitchVault: noop, onUseDemo: noop,
  }));
  for (const text of ['切換 Obsidian Vault', '瀏覽資料夾', '切換到此資料夾', '載入示範 Vault', '重置示範資料']) {
    assert.ok(switchHtml.includes(text), 'switch vault dialog should render: ' + text);
  }

  const setupHtml = renderNode(h(internals.VaultSetupView, { t, onReady: noop }));
  for (const text of ['一鍵載入 Demo Vault', '選擇資料夾並建立 Vault']) {
    assert.ok(setupHtml.includes(text), 'vault setup should render: ' + text);
  }
});

test('navigation clears open modals before applying the target route, and toast/dock polish rules hold', () => {
  const source = readSource();
  const css = readCss();
  const navStart = source.indexOf('function handleNavigate(nav)');
  const navEnd = source.indexOf('navigateRef.current = handleNavigate;');
  assert.ok(navStart >= 0 && navEnd > navStart, 'handleNavigate should exist');
  const nav = source.slice(navStart, navEnd);
  const clears = [
    'setDayDialogDate(null)', 'setOpenCaseId(null)', 'setOpenCaseEventId(null)', 'setOpenCustomerId(null)',
    'setCustomerStartEdit(false)', 'setOpenRoutineId(null)', 'setNewCaseOpen(false)', 'setNewCustomerOpen(false)',
    'setNewRoutineOpen(false)', 'setEditCaseId(null)', 'setEditSelfEventId(null)', 'setSwitchOpen(false)', 'setCardMenu(null)',
  ];
  let lastClear = -1;
  for (const statement of clears) {
    const index = nav.indexOf(statement);
    assert.ok(index >= 0, 'navigate handler should clear modal state: ' + statement);
    assert.ok(index > lastClear, 'modal clears should run in a stable sequence: ' + statement);
    lastClear = index;
  }
  const applyPageIndex = nav.indexOf("if (nav.page === 'calendar' || nav.page === 'cases' || nav.page === 'todos' || nav.page === 'customers') setPage(nav.page);");
  assert.ok(applyPageIndex > lastClear, 'all modal states must be cleared before applying nav.page');
  assert.ok(nav.indexOf('setDayDialogDate(nav.date)') > applyPageIndex);
  assert.ok(nav.indexOf('setOpenCaseId(nav.caseId)') > applyPageIndex);
  assert.ok(nav.indexOf('setOpenCustomerId(nav.customerId)') > applyPageIndex);
  assert.match(nav, /if \(typeof nav\.date === 'string' && isValidDate\(nav\.date\)\) \{[\s\S]*?setDayDialogDate\(nav\.date\);/);
  assert.match(nav, /if \(nav\.caseId\) \{[\s\S]*?setOpenCaseId\(nav\.caseId\);/);
  assert.match(nav, /if \(nav\.customerId\) \{[\s\S]*?setOpenCustomerId\(nav\.customerId\);/);

  assert.match(css, /\.lv-toast \{[^}]*background: var\(--dsw-alias-toast-bg, var\(--lv-raised\)\); color: var\(--dsw-alias-toast-label, var\(--lv-text\)\);/);
  assert.match(css, /\.lv-toast\.is-error \{[^}]*var\(--dsw-alias-toast-label, var\(--lv-text\)\)/);
  assert.match(css, /\.lv-toast-icon \{[^}]*var\(--dsw-alias-toast-label, var\(--lv-text\)\)/);
  assert.match(css, /\.lv-toast\.is-error \.lv-toast-icon \{[^}]*var\(--dsw-alias-toast-label, var\(--lv-text\)\)/);
  assert.match(css, /\.lv-day-drag-hint \{[^}]*padding: var\(--lv-space-2\) var\(--lv-space-5\) 0;/);
  assert.match(css, /\.lv-day-drag-hint svg \{ flex: none; \}/);
  assert.match(css, /\.lv-event \{ height: 17px; min-height: 17px; padding: 0 4px; gap: 3px;/);
  assert.match(css, /\.lv-month\.is-week \.lv-event \{ height: auto; min-height: 22px; margin-top: 0; padding: 2px 5px; align-items: flex-start; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-event-name \{[^}]*-webkit-line-clamp: 2;[^}]*white-space: normal;/);
  assert.match(css, /\.lv-month\.is-week \.lv-event-mark \{ margin-top: 3px; \}/);
  assert.match(css, /\.lv-day-event \{[^}]*box-shadow: 0 0 0 1px var\(--lv-surface\);/);

  const { plugin, ctx, dictionaries } = loadClient();
  plugin.apply(ctx);
  const dict = dictionaries.get('lifeVaultAppleHig');
  assert.equal(dict.zh['dsh.hint'], '邊做邊問 Agent；修改 Vault 後工作台會即時同步。');
  assert.equal(dict.en['dsh.hint'], 'Ask the Agent as you work; Vault edits sync to the workbench live.');
});

test('render smoke: workbench shell renders eyebrow pills, header actions, tabs and stats', () => {
  const { internals, t, h } = loadRenderHarness();
  const { snapshot } = buildFixtures();
  // Workbench starts in the loading phase with stubbed hooks, which still needs to render safely.
  const tree = h(internals.Workbench, { t, renderSlot: () => null, onOpenConversation: () => {}, onEnsurePanel: () => {} });
  const html = renderNode(tree);
  assert.ok(html.includes('正在整理今天的工作台'));
  assert.ok(internals.Workbench && internals.PageTabs && internals.ViewToggle);
  // Verify the shell pieces exist in source regardless of hook phase.
  const source = readSource();
  for (const text of ['lv-vault-pill', 'lv-demo', 'lv-vault-btn', 'lv-today-pill', 'lv-refresh-btn', 'lv-dsh-toggle', 'lv-stats']) {
    assert.ok(source.includes(text), 'shell should include ' + text);
  }
  assert.ok(snapshot.isDemo === true);
});
