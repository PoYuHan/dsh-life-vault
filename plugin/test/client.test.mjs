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
    'TodosSection', 'CasesSection', 'CustomersSection', 'RoutineDialog', 'SettingsDialog', 'SwitchVaultDialog',
    'AddEventDialog', 'VaultSetupView', 'VaultInspectReport',
    'PageTabs', 'ViewToggle',
    'toneFromDue', 'caseComingSoon', 'dueInfo', 'dateWithWeekday', 'dueRelativeText', 'linkedCaseMeta', 'computeInsuranceAge', 'daysInMonth', 'formatBirthday', 'toolActivityLabel',
    'parseSearchTokens', 'removeSearchToken', 'searchMatchesAllTokens', 'textMatchesAnyToken', 'highlightMatchText',
    'CustomerCard', 'CustomerListRow', 'CaseCard', 'CaseListRow',
    'readStoredViewMode', 'writeStoredViewMode', 'showStatsForPage', 'CalendarPage',
    'findCustomerForCase', 'casesForCustomer', 'duplicateCustomerNames', 'customerDisambigMeta', 'customerOptionLabel',
    'CustomerCombobox', 'CustomerMultiCombobox', 'NewCaseDialog', 'EditCaseDialog',
    'caseNextSchedule', 'compareCaseSchedule', 'sortCasesByProximity',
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
    .filter(key => key === 'class' || key === 'className' || key === 'id' || key === 'title' || key === 'aria-label' || key === 'aria-pressed' || key === 'aria-expanded' || key === 'aria-controls' || key === 'role' || key === 'value' || key === 'data-flip-id')
    .map(key => {
      const value = node.props[key];
      const name = key === 'className' ? 'class' : key;
      if (typeof value === 'boolean') return value ? ' ' + name : '';
      return ' ' + name + '="' + String(value) + '"';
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
  return { internals, t, h, dict, windowStub: loaded.windowStub };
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
  assert.equal(dict.zh.title, '客戶管理工作台');
  assert.equal(dict.zh['page.calendar'], '行事曆');
  assert.equal(dict.zh['page.cases'], '案件');
  assert.equal(dict.zh['page.todos'], '待辦事項');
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
  assert.equal(sidebar.options.label(), '客戶管理工作台');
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
    'calendar.viewMonth', 'calendar.viewWeek', 'legend.events', 'legend.tasks', 'case.overdue', 'case.completeCta',
    'case.detailsEmpty', 'case.historyTitle', 'customers.contactTitle', 'customers.phoneLabel',
    'customers.emailLabel', 'customers.relationsTitle', 'customers.linkedCasesTitle', 'todos.renameCategory',
    'todos.startFrom', 'todos.deleteRoutine', 'day.addEvent', 'day.addRoutine',
    'settings.open', 'settings.title', 'settings.lead', 'settings.vaultSection', 'settings.currentVault',
    'settings.pathEmpty', 'settings.displaySection', 'settings.calendarDefault', 'settings.dshToggle',
    'settings.dshWidthLabel', 'settings.dshWidthNarrow', 'settings.dshWidthMedium', 'settings.dshWidthWide',
    'settings.syncSection', 'settings.refreshNow', 'settings.close', 'event.syncToCustomer',
    'event.syncToCustomerCase', 'customers.visitCaseBadge', 'customers.editButton',
    'customers.linkedExpand', 'customers.linkedCollapse',
    'customers.genderLabel', 'customers.genderUnset', 'customers.genderMale', 'customers.genderFemale',
    'customers.birthdayLabel', 'customers.birthdayShort', 'customers.ageLabel', 'customers.ageShort',
    'customers.ageYears', 'customers.insuranceAge', 'customers.birthdayPriorityHint', 'customers.birthdayAgeHint',
    'customers.addressLabel', 'customers.addressEmpty', 'customers.addressPlaceholder', 'customers.agePlaceholder',
    'customers.ageInvalid', 'customers.searchTokensLabel', 'customers.searchTokensAria', 'customers.removeSearchToken',
    'setup.openExisting', 'setup.existingEyebrow', 'setup.existingTitle', 'setup.existingLead', 'setup.existingPathLabel',
    'setup.existingCheck', 'setup.existingRecheck', 'setup.existingChecking', 'setup.existingConfirm', 'setup.existingLoading',
    'setup.errorNotFound', 'inspect.title', 'inspect.statusOk', 'inspect.statusOkHint', 'inspect.statusWarn',
    'inspect.statusWarnHint', 'inspect.checkedFiles', 'inspect.issueCount', 'inspect.missingFolders',
    'inspect.missingTemplates', 'inspect.legacyTitle', 'inspect.missingFieldsPrefix', 'inspect.detailsToggle',
    'inspect.truncatedNote', 'inspect.checkPath', 'inspect.error',
    'stats.collapseTodo', 'stats.expandTodo', 'stats.collapseTodoAria', 'stats.expandTodoAria',
  ]) {
    assert.ok(dict.zh[key], 'zh key missing: ' + key);
    assert.ok(dict.en[key], 'en key missing: ' + key);
  }
  assert.equal(dict.zh['calendar.viewMonth'], '月檢視');
  assert.equal(dict.zh['calendar.viewWeek'], '週檢視');
  assert.equal(dict.zh['legend.events'], '行程');
  assert.equal(dict.en['legend.events'], 'Events');
  assert.equal(dict.zh['legend.tasks'], '待辦');
  assert.equal(dict.en['legend.tasks'], 'To-dos');
  assert.equal(source.includes('代辦'), false, 'no 代辦 typo anywhere in client.js');
  assert.equal(Object.values(dict.zh).some(value => typeof value === 'string' && value.includes('代辦')), false, 'no ZH locale value may contain 代辦');
  assert.equal(dict.zh['customers.linkedExpand'], '展開');
  assert.equal(dict.en['customers.linkedExpand'], 'Expand');
  assert.equal(dict.zh['customers.linkedCollapse'], '收合');
  assert.equal(dict.en['customers.linkedCollapse'], 'Collapse');
  assert.equal(dict.zh['customers.genderLabel'], '性別');
  assert.equal(dict.zh['customers.genderUnset'], '未填寫');
  assert.equal(dict.zh['customers.genderMale'], '男');
  assert.equal(dict.zh['customers.genderFemale'], '女');
  assert.equal(dict.zh['customers.birthdayLabel'], '生日（選填）');
  assert.equal(dict.zh['customers.birthdayShort'], '生日');
  assert.equal(dict.zh['customers.ageLabel'], '年齡（選填）');
  assert.equal(dict.zh['customers.ageShort'], '年齡');
  assert.equal(dict.zh['customers.ageYears'], '{age} 歲');
  assert.equal(dict.zh['customers.insuranceAge'], '保險年齡 {age} 歲');
  assert.equal(dict.en['customers.insuranceAge'], 'Ins. Age {age}');
  assert.equal(dict.zh['customers.birthdayPriorityHint'], '已填生日，優先以生日推算保險年齡（目前：{age} 歲）');
  assert.equal(dict.zh['customers.birthdayAgeHint'], '填寫生日時將自動依「足歲＋超過 6 個月進 1 歲」推算保險年齡');
  assert.equal(dict.zh['customers.addressLabel'], '地址');
  assert.equal(dict.zh['customers.addressEmpty'], '尚未填寫');
  assert.equal(dict.zh['customers.addressPlaceholder'], '例如：台北市大安區信義路四段 128 號 7 樓');
  assert.equal(dict.zh['customers.agePlaceholder'], '未填生日時可手動輸入');
  assert.equal(dict.zh['customers.ageInvalid'], '年齡請填寫 0 到 150 之間的整數。');
  assert.equal(dict.zh['customers.searchTokensLabel'], '搜尋條件');
  assert.equal(dict.en['customers.searchTokensLabel'], 'Filters');
  assert.equal(dict.zh['customers.searchTokensAria'], '目前的搜尋條件');
  assert.equal(dict.en['customers.searchTokensAria'], 'Active search keywords');
  assert.equal(dict.zh['customers.removeSearchToken'], '移除搜尋條件「{token}」');
  assert.equal(dict.en['customers.removeSearchToken'], 'Remove search filter "{token}"');
  assert.equal(dict.zh['setup.openExisting'], '開啟現有 Vault');
  assert.equal(dict.en['setup.openExisting'], 'Open existing Vault');
  assert.equal(dict.zh['setup.existingCheck'], '檢查規格');
  assert.equal(dict.zh['setup.existingConfirm'], '確認載入此 Vault');
  assert.equal(dict.zh['setup.errorNotFound'], '找不到這個資料夾，請確認路徑是否正確。');
  assert.equal(dict.zh['inspect.statusOk'], '規格完全符合');
  assert.equal(dict.zh['inspect.statusWarn'], '發現 {n} 項待補或規格差異');
  assert.equal(dict.zh['inspect.missingFolders'], '缺少資料夾');
  assert.equal(dict.zh['inspect.missingTemplates'], '缺少範本');
  assert.equal(dict.zh['inspect.legacyTitle'], '偵測到舊版格式');
  assert.equal(dict.zh['inspect.detailsToggle'], '檢視受影響檔案（{n}）');
  assert.equal(dict.zh['inspect.checkCurrent'], undefined, 'inspect.checkCurrent is removed from ZH');
  assert.equal(dict.en['inspect.checkCurrent'], undefined, 'inspect.checkCurrent is removed from EN');
  assert.equal(dict.zh['inspect.checkPath'], '檢查規格');
  assert.equal(dict.en['inspect.checkPath'], 'Check spec');
  assert.equal(dict.zh['inspect.error'], '規格檢查失敗：{message}');
  assert.equal(dict.zh['settings.open'], '設定');
  assert.equal(dict.zh['customers.editButton'], '編輯客戶');
  assert.equal(dict.en['customers.editButton'], 'Edit customer');
  assert.equal(dict.zh['event.syncToCustomer'], '同時寫入綁定客戶的拜訪紀錄');
  assert.equal(dict.zh['event.syncToCustomerCase'], '同時寫入客戶「{name}」的拜訪紀錄');
  assert.equal(dict.zh['customers.visitCaseBadge'], '案件行程');
  assert.equal(dict.zh['case.overdue'], '逾期 {n} 天');
  assert.equal(dict.zh['case.completeCta'], '完成本次活動');
  assert.equal(dict.zh['customers.pageTitle'], '客戶管理');
  assert.equal(dict.zh['customers.searchPlaceholder'], '搜尋姓名、電話或地址');
  assert.equal(dict.en['customers.searchPlaceholder'], 'Search name, phone or address');
  assert.equal(dict.zh['customers.contactTitle'], '聯絡方式');
  assert.equal(dict.zh['customers.relationsTitle'], '家庭關係');
  assert.equal(dict.en['customers.relationsTitle'], 'Family relations');
  assert.equal(dict.zh['customers.relationLabel'], '家庭關係（選填）');
  assert.equal(dict.zh['customers.noRelations'], '尚未建立家庭關係');
  assert.equal(dict.zh['dsh.open'], 'AI 助手');
  assert.equal(dict.zh['dsh.title'], 'AI 助手');
  assert.equal(dict.zh['dsh.close'], '收起 AI 助手');
  assert.equal(dict.zh['dsh.dockAria'], 'AI 助手面板');
  assert.equal(dict.zh['dsh.resizeAria'], '調整 AI 助手面板寬度');
  assert.equal(dict.zh['settings.dshToggle'], '顯示左側 AI 助手面板');
  assert.equal(dict.zh['settings.dshWidthLabel'], 'AI 助手面板寬度');
  assert.equal(dict.zh['settings.displayModeDefault'], undefined);
  assert.equal(dict.en['settings.displayModeDefault'], undefined);
  assert.equal(dict.zh['stats.collapseTodo'], '收起');
  assert.equal(dict.zh['stats.expandTodo'], '展開');
  assert.equal(dict.zh['stats.collapseTodoAria'], '收起右側今日待辦面板');
  assert.equal(dict.zh['stats.expandTodoAria'], '展開右側今日待辦面板');
  assert.equal(dict.en['stats.collapseTodo'], 'Hide');
  assert.equal(dict.en['stats.expandTodo'], 'Show');
  assert.equal(dict.en['stats.collapseTodoAria'], "Collapse today's to-dos panel");
  assert.equal(dict.en['stats.expandTodoAria'], "Expand today's to-dos panel");
  assert.equal(dict.zh['setup.title'], '先選一個資料夾，開始你的客戶管理工作台。');
  assert.equal(dict.zh['setup.visualTitle'], '我的客戶管理 Vault');
  assert.equal(dict.zh['nav'], '客戶管理工作台');
  assert.equal(dict.en['nav'], 'Client Workbench');
  assert.equal(dict.zh['todos.renameCategory'], '重新命名分類');
  assert.equal(dict.zh['todos.deleteRoutine'], '刪除例行工作');
  assert.equal(dict.zh['agent.updated'], '已由 Agent 同步更新');
  assert.equal(dict.zh['eyebrow'], '客戶管理工作台');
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
  assert.match(css, /\.lv-due\.is-past \{ color: var\(--lv-text-2\); \}/);
  assert.equal(css.includes('.lv-due.is-overdue'), false);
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
  assert.match(source, /function showStatsForPage\(page\) \{\s*return page === 'calendar';/);
});

test('shell header is clean with settings, today pill and refresh plus a bottom-left AI fab', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /className: 'lv-page has-workbench' \+ \(dshOpen \? ' has-dsh' : ''\)/);
  // Header no longer shows eyebrow, vault pill, demo badge or the AI/DSH toggle; demos live in SettingsDialog.
  const workbenchStart = source.indexOf('function Workbench(');
  const headerStart = source.indexOf("const header = h('header'", workbenchStart);
  const headerEnd = source.indexOf('const toolFeedBar =', headerStart);
  const header = source.slice(headerStart, headerEnd);
  assert.equal(header.includes('lv-vault-pill'), false, 'header should not render the vault name pill');
  assert.equal(header.includes('lv-demo'), false, 'header should not render the demo badge');
  assert.equal(header.includes('vault.demoBadge'), false);
  assert.equal(header.includes('lv-eyebrow'), false, 'header should not render the grey eyebrow');
  assert.equal(header.includes('t(\'eyebrow\')'), false, 'header should not render the eyebrow text');
  assert.equal(header.includes('lv-dsh-toggle'), false, 'header should not render the AI/DSH toggle button');
  // .lv-heading holds only the title; head actions hold today → refresh → settings → AI.
  assert.match(header, /h\('div', \{ className: 'lv-heading' \},\s*h\('h1', \{ className: 'lv-title' \}, t\('title'\)\)\),\s*h\('div', \{ className: 'lv-head-actions' \},/);
  const headingMatch = header.match(/h\('div', \{ className: 'lv-heading' \},([\s\S]*?)\),\s*h\('div', \{ className: 'lv-head-actions' \},/);
  assert.ok(headingMatch, 'lv-heading should be followed by lv-head-actions');
  assert.equal(headingMatch[1].includes('button'), false, '.lv-heading must not contain the AI button');
  const actionsStart = header.indexOf("h('div', { className: 'lv-head-actions' },");
  const actions = header.slice(actionsStart);
  const todayIdx = actions.indexOf('lv-today-pill');
  const refreshIdx = actions.indexOf('lv-refresh-btn');
  const settingsIdx = actions.indexOf('lv-vault-btn lv-settings-btn');
  const aiIdx = actions.indexOf('lv-head-ai-btn');
  assert.ok(todayIdx >= 0 && refreshIdx > todayIdx && settingsIdx > refreshIdx && aiIdx > settingsIdx, 'head-actions order must be today → refresh → settings → AI');
  assert.match(header, /className: 'lv-vault-btn lv-settings-btn'/);
  assert.match(header, /onClick: \(\) => setSwitchOpen\(true\), title: t\('settings\.open'\)/);
  assert.match(header, /h\(Icon, \{ name: 'settings', size: 15 \}\), t\('settings\.open'\)\)/);
  assert.match(source, /settings: \[\s*\['circle', \{ cx: 12, cy: 12, r: 3\.2 \}\]/);
  assert.match(header, /className: 'lv-today-pill'[\s\S]*?t\('todayChip'\) \+ ' · ' \+ monthDay\(snapshot\.today, lang\)/);
  assert.match(header, /className: 'lv-refresh-btn'/);
  // AI assistant toggle sits in .lv-head-actions; no floating fab, no footer.
  assert.match(header, /h\('button', \{\s*type: 'button',\s*className: 'lv-head-ai-btn' \+ \(dshOpen \? ' is-active' : ''\),\s*onClick: \(\) => setDshOpen\(open => !open\),\s*'aria-expanded': dshOpen \? 'true' : 'false',\s*'aria-controls': dshOpen \? 'lv-dsh-dock' : undefined,\s*title: dshOpen \? t\('dsh\.close'\) : t\('dsh\.open'\),\s*'aria-label': dshOpen \? t\('dsh\.close'\) : t\('dsh\.open'\),\s*\}, h\(Icon, \{ name: 'chat', size: 15 \}\), h\('span', null, t\('dsh\.open'\)\)\)/);
  assert.equal(source.includes('lv-ai-fab'), false, 'floating AI fab element and CSS should be removed');
  assert.equal(css.includes('lv-ai-fab'), false, 'no .lv-ai-fab CSS rules remain');
  assert.equal(css.includes('.lv-title-ai-btn'), false, 'old .lv-title-ai-btn class should be renamed');
  assert.equal(css.includes('.lv-heading { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }'), false, 'heading override rule should be removed');
  assert.match(css, /\.lv-heading \{ min-width: 0; flex: 1 1 360px; \}/);
  assert.match(css, /\.lv-head-ai-btn \{ display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 14px; border: 1px solid var\(--lv-accent-border\); border-radius: 999px; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\); font-size: var\(--lv-font-footnote\); font-weight: var\(--lv-weight-semibold\); white-space: nowrap; cursor: pointer;/);
  assert.match(css, /\.lv-head-ai-btn:active \{ background: color-mix\(in srgb, var\(--lv-accent\) 20%, transparent\); \}/);
  assert.match(css, /\.lv-head-ai-btn\.is-active \{ background: var\(--lv-btn-primary-bg\); color: var\(--lv-btn-primary-fg\); border-color: var\(--lv-accent-border\); \}/);
  const wbStart = source.indexOf('function Workbench(');
  const wbEnd = source.indexOf('function showStatsForPage(');
  const workbenchSource = source.slice(wbStart, wbEnd);
  assert.equal(workbenchSource.includes("h('footer'"), false, 'Workbench footer should be removed');
  assert.equal(workbenchSource.includes('footer.source'), false);
  assert.equal(workbenchSource.includes('footer.local'), false);
  assert.equal(css.includes('.lv-page.has-workbench:not(.has-dsh) .lv-footer'), false);
  assert.equal(/\.lv-footer \{[^}]*padding-left: 136px/.test(css), false);
  assert.match(css, /\.lv-tabs \{ gap: 4px; margin-bottom: 10px; \}/);
  assert.match(css, /\.lv-tab\.is-active \{ background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-tab\.is-active::after \{[^}]*height: 3px[^}]*background: var\(--lv-accent\)/);
  assert.match(css, /\.lv-demo \{[^}]*background: var\(--lv-warning-soft\); color: var\(--lv-warning-text\)/);
  assert.match(source, /h\(Icon, \{ name: 'folder', size: 13 \}\), t\('stats\.open'\)\)/);
  assert.match(source, /stats\.todayNote/);
  assert.match(source, /stats\.next/);
  assert.match(source, /toggleTodoPanel/);
  assert.match(source, /switchOpen \? h\(SettingsDialog, \{/);
});

test('month grid is compact enough for 5 weeks in 900px with tinted pills and overflow capsule', () => {
  const css = readCss();
  const source = readSource();
  assert.match(css, /\.lv-month \{ grid-auto-rows: minmax\(84px, 94px\); gap: 5px; \}/);
  assert.match(css, /\.lv-month\.is-week \{ grid-auto-rows: minmax\(340px, 1fr\); \}/);
  assert.match(css, /\.lv-day-date \{[^}]*height: 22px;[^}]*border-radius: 999px/);
  assert.match(css, /\.lv-month \.lv-day\.is-today \.lv-day-date \{[^}]*background: var\(--lv-btn-primary-bg\); color: var\(--lv-btn-primary-fg\)/);
  assert.match(css, /\.lv-month \.lv-day\.is-today \{ border-color: var\(--lv-accent\); background: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 5%, var\(--lv-surface\)\); \}/);
  assert.match(css, /\.lv-event \{ height: 18px; min-height: 18px; padding: 0 5px; gap: 4px; border: 1px solid transparent; border-radius: 5px; background: transparent; \}/);
  assert.match(css, /\.lv-event-dot \{ width: 5px; height: 5px; border-radius: 50%; \}/);
  assert.match(css, /\.lv-event--case \{ background: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 18%, transparent\); \}/);
  assert.match(css, /\.lv-event--visit \{ background: color-mix\(in srgb, var\(--lv-visit-dot\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--lv-visit-dot\) 18%, transparent\); \}/);
  assert.match(css, /\.lv-event--self \{ background: color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 18%, transparent\); \}/);
  assert.match(css, /\.lv-event--task \{ background: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 20%, transparent\); \}/);
  assert.match(css, /\.lv-event\.is-done \{ background: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 7%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 16%, transparent\); \}/);
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?\.lv-event--case:hover \{ background: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 15%, var\(--lv-surface\)\); \}/);
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?\.lv-event--visit:hover \{ background: color-mix\(in srgb, var\(--lv-visit-dot\) 15%, var\(--lv-surface\)\); \}/);
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?\.lv-event--self:hover \{ background: color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 15%, var\(--lv-surface\)\); \}/);
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?\.lv-event--task:hover \{ background: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 15%, var\(--lv-surface\)\); \}/);
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?\.lv-event\.is-done:hover \{ background: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 13%, var\(--lv-surface\)\); \}/);
  assert.match(css, /\.lv-day-events \+ \.lv-day-tasks \{ margin-top: 2px; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-event \{ height: auto; min-height: 24px; margin-top: 0; padding: 3px 6px; border-radius: 6px; align-items: flex-start; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-day-events, \.lv-month\.is-week \.lv-day-tasks \{ gap: 3px; \}/);
  assert.match(css, /@media \(max-width: 720px\) \{[\s\S]*?\.lv-month \.lv-event, \.lv-month\.is-week \.lv-event \{ border-color: transparent; background: transparent;/);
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
  assert.equal(/\.lv-month \.lv-event \{ border: 0; \}/.test(css), false, 'tinted pills replace the old transparent borderless rule');
});

test('month calendar legend distinguishes events from to-dos with tinted swatches', () => {
  const source = readSource();
  const css = readCss();
  const legendStart = source.indexOf("const legend = h('ul', { className: 'lv-legend'");
  const legendEnd = source.indexOf('const viewSwitcher =', legendStart);
  const legend = source.slice(legendStart, legendEnd);
  assert.match(legend, /lv-legend-swatch lv-legend-swatch--event/);
  assert.match(legend, /lv-legend-swatch lv-legend-swatch--task/);
  assert.match(legend, /t\('legend\.events'\)/);
  assert.match(legend, /t\('legend\.tasks'\)/);
  assert.match(css, /\.lv-legend-swatch--event \{[^}]*background: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-business-primary\) 18%, transparent\); \}/);
  assert.match(css, /\.lv-legend-swatch--task \{[^}]*background: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 9%, var\(--lv-surface\)\); border-color: color-mix\(in srgb, var\(--dsw-alias-state-success-primary\) 20%, transparent\); \}/);
  assert.match(css, /\.lv-legend-swatch--event \.lv-legend-dot \{ width: 5px; height: 5px; background: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-legend-swatch--task \.lv-legend-dot \{ width: 6px; height: 6px; border-radius: 1px; background: var\(--lv-success-text\); \}/);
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

test('cases page renders past due dates in neutral secondary text without overdue countdown, with imminent amber badge and blue callout', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /function toneFromDue\(due, today\) \{\s*if \(!due \|\| !isValidDate\(due\)\) return 'none';\s*const days = diffDays\(today, due\);\s*if \(days < 0\) return 'overdue';/);
  assert.match(source, /function caseComingSoon\(item, today\) \{[\s\S]*?return days >= 0 && days <= 3;/);
  assert.match(source, /function caseDueClass\(item, today\) \{\s*const tone = caseTone\(item, today\);\s*return tone === 'overdue' \? ' is-past' :/);
  assert.equal(source.includes("' is-overdue'"), false, 'no is-overdue class anywhere in client.js');
  const cardStart = source.indexOf('function CaseCard(');
  const cardEnd = source.indexOf('function CaseListRow(');
  const card = source.slice(cardStart, cardEnd);
  const rowStart = cardEnd;
  const rowEnd = source.indexOf('function CasesSection(');
  const row = source.slice(rowStart, rowEnd);
  for (const [label, block] of [['CaseCard', card], ['CaseListRow', row]]) {
    assert.match(block, /const relative = displayItem\.due && tone !== 'overdue' \? dueRelativeText\(displayItem\.due, today, t\) : '';/, label + ' must not show overdue relative text');
    assert.match(block, /const dueText = info\.date;/, label + ' must show clean info.date');
    assert.equal(block.includes('dateWithWeekday'), false, label + ' must not use dateWithWeekday for overdue');
    assert.equal(block.includes("t('case.overdue')"), false, label + ' must not render 逾期 N 天');
  }
  assert.match(card, /h\('span', \{ className: 'lv-due' \+ caseDueClass\(displayItem, today\) \}/);
  assert.match(row, /h\('span', \{ className: 'lv-due' \+ caseDueClass\(displayItem, today\) \}/);
  assert.match(source, /className: 'lv-status is-soon' \}, t\('case\.soonStatus'\)/);
  // Legacy case stage pills (待體檢 / 待補件 / 待簽回 / 洽談中 / 送件中 / 審核中) are removed from cards and rows.
  assert.equal(source.includes('statusLabel'), false, 'legacy statusLabel should be removed');
  assert.equal(card.includes('item.status'), false, 'CaseCard must not read legacy item.status');
  assert.equal(row.includes('item.status'), false, 'CaseListRow must not read legacy item.status');
  assert.match(card, /ariaName \+ ' · ' \+ t\('case\.closedShort'\) \+ ' · ' \+ t\('case\.view'\)/);
  assert.match(row, /ariaName \+ ' · ' \+ t\('case\.closedShort'\) \+ ' · ' \+ t\('case\.view'\)/);
  assert.match(card, /ariaName \+ \(soon \? ' · ' \+ t\('case\.soonStatus'\) : ''\)/);
  assert.match(row, /ariaName \+ \(soon \? ' · ' \+ t\('case\.soonStatus'\) : ''\)/);
  assert.match(card, /closed\s*\?\s*h\('span', \{ className: 'lv-status is-closed' \}, t\('case\.closedStatus'\)\)/);
  assert.match(row, /closed\s*\?\s*h\('span', \{ className: 'lv-status is-closed' \}, t\('case\.closedStatus'\)\)/);
  // CaseCombobox meta shows only closed state + case number, never legacy stage status.
  const comboStart = source.indexOf('function CaseCombobox(');
  const comboEnd = source.indexOf('function TagCombobox(', comboStart);
  const combobox = source.slice(comboStart, comboEnd);
  assert.match(combobox, /\[isClosed\(item\) \? t\('case\.closedStatus'\) : '', item\.caseNumber\]\.filter\(Boolean\)\.join\(' · '\) \|\| t\('event\.caseMeta'\)/);
  assert.equal(combobox.includes('item.status'), false, 'CaseCombobox must not render legacy item.status');
  assert.match(source, /className: 'lv-case-next-callout'/);
  assert.match(source, /h\('button', \{ type: 'button', className: 'lv-btn-primary', onClick: onCreate \},\s*h\(Icon, \{ name: 'plus', size: 16 \}\), t\('cases\.add'\)\)/);
  assert.match(source, /title: t\('cases\.title'\)/);
  assert.match(css, /\.lv-due\.is-past \{ color: var\(--lv-text-2\); \}/);
  assert.equal(css.includes('.lv-due.is-overdue'), false);
  assert.match(css, /\.lv-due\.is-today, \.lv-due\.is-soon \{ color: var\(--lv-warning-text\); \}/);
  assert.match(css, /\.lv-due\.is-upcoming \{ color: var\(--lv-accent-text\); \}/);
  assert.match(css, /\.lv-case-grid, \.lv-customer-grid \{ grid-template-columns: repeat\(auto-fill, minmax\(290px, 1fr\)\)/);
  assert.match(css, /\.lv-case-head \.lv-avatar \{ width: 38px; height: 38px; border-radius: 10px; \}/);
  assert.match(css, /\.lv-case-next-callout \{[^}]*background: var\(--lv-accent-soft\)/);
  assert.match(source, /className: 'lv-view-toggle-group'/);
  assert.match(source, /className: 'lv-view-toggle-btn' \+ \(!isList \? ' is-active' : ''\)/);
  assert.match(source, /className: 'lv-view-toggle-btn' \+ \(isList \? ' is-active' : ''\)/);
  // Section head centers the title row, keeps the subtitle inline on the baseline and uses a compact 36px toolbar.
  assert.match(source, /function SectionHead\(\{ titleId, title, subtitle, titleAfter, meta \}\) \{\s*return h\('div', \{ className: 'lv-sec-head' \},\s*h\('div', \{ className: 'lv-sec-lead' \},\s*h\('h2', \{ className: 'lv-sec-title', id: titleId \}, title, titleAfter \|\| null\),\s*subtitle \? h\('span', \{ className: 'lv-sec-sub' \}, subtitle\) : null\),\s*meta \|\| null\);/);
  assert.match(css, /\.lv-sec-head \{ display: flex; align-items: center;[^}]*margin: 4px 0 var\(--lv-space-4\); \}/);
  assert.match(css, /\.lv-sec-lead \{ display: flex; align-items: baseline; gap: var\(--lv-space-2\); flex-wrap: wrap; min-width: 0; \}/);
  assert.match(css, /\.lv-sec-sub \{ margin: 0; color: var\(--lv-text-2\); font-size: var\(--lv-font-footnote\); line-height: var\(--lv-leading-footnote\); white-space: nowrap; \}/);
  assert.match(css, /\.lv-sec-actions \{ display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; min-width: 0; \}/);
  assert.match(css, /\.lv-sec-actions \.lv-search-input \{ min-height: 36px; height: 36px; font-size: var\(--lv-font-footnote\); \}/);
  assert.match(css, /\.lv-sec-actions \.lv-search-clear \{[^}]*width: 32px; height: 32px;[^}]*\}/);
  assert.match(css, /\.lv-sec-actions \.lv-btn-primary, \.lv-sec-actions \.lv-btn-secondary \{ min-height: 36px; padding: 0 12px; font-size: var\(--lv-font-footnote\); \}/);
  assert.match(css, /\.lv-sec-actions \.lv-view-toggle-btn \{ width: 32px; min-height: 30px; \}/);
  // linkedCaseMeta always shows clean 下一個行程 without overdue text.
  const linkedStart = source.indexOf('function linkedCaseMeta(');
  const linkedEnd = source.indexOf('function caseCardSubtitle(', linkedStart);
  const linked = source.slice(linkedStart, linkedEnd);
  assert.match(linked, /if \(next\) return fill\(t\('customers\.nextEvent'\), \{ date: shortDate\(next\.date, lang\) \}\);/);
  assert.equal(linked.includes('case.overdue'), false, 'linkedCaseMeta must not render overdue text');
  assert.equal(linked.includes('diffDays'), false);
});

test('case dialog is a pure progress log with hero customer button, top 進度紀錄 and compact action bar', () => {
  const source = readSource();
  const css = readCss();
  assert.match(source, /action: 'updateCaseMeta', id: openCaseId, details/);
  assert.match(source, /action: 'deleteCase', id: openCaseId/);
  const dialogStart = source.indexOf('function CaseDialog(');
  const dialogEnd = source.indexOf('function CustomerCombobox(');
  const dialog = source.slice(dialogStart, dialogEnd);
  // Removed: green complete CTA, blue next callout, standalone customer block, checkmarks.
  assert.equal(dialog.includes('completeCta'), false, 'completeCta should be removed');
  assert.equal(dialog.includes('nextCallout'), false, 'nextCallout should be removed');
  assert.equal(dialog.includes('customerBlock'), false, 'standalone customerBlock should be removed');
  assert.equal(dialog.includes('lv-next-callout'), false);
  assert.equal(dialog.includes('lv-btn-cta-green'), false);
  assert.equal(dialog.includes("t('case.completeCta')"), false);
  assert.equal(dialog.includes('lv-linked-customer-btn'), false);
  assert.equal(dialog.includes('lv-history-record-check'), false, 'checklist checkmarks removed from timeline');
  assert.equal(dialog.includes("(caseEvent.completed ? ' is-done'"), false, 'event timeline rows no longer use is-done');
  assert.equal(dialog.includes("(record.completed ? ' is-done'"), false, 'history timeline rows no longer use is-done');
  assert.equal(dialog.includes('eventBusyId'), false);
  assert.equal(dialog.includes('recordBusyId'), false);
  assert.equal(dialog.includes('eventError'), false);
  assert.equal(dialog.includes('function completeEvent'), false);
  assert.equal(dialog.includes('function uncompleteEvent'), false);
  assert.equal(dialog.includes('function toggleRecord'), false);
  assert.equal(dialog.includes('eventsSection'), false, 'eventsSection should be removed from CaseDialog');
  assert.equal(dialog.includes('lv-case-events-title'), false, '活動與時程 section header should be removed');
  assert.equal(dialog.includes("t('case.eventsTitle')"), false, '活動與時程 title key should not be rendered');
  // Legacy case stage pills are removed; only closed cases render the 已結案 pill in the hero.
  assert.match(dialog, /closed \? h\('span', \{ className: 'lv-status is-closed' \}, t\('case\.closedStatus'\)\) : null,/);
  assert.match(dialog, /\(closed \|\| item\.tag \|\| item\.caseNumber\) \? h\('div', \{ className: 'lv-case-hero-pills' \},/);
  assert.equal(dialog.includes('item.status'), false, 'CaseDialog must not render legacy item.status');
  assert.equal(dialog.includes("className: 'lv-status' +"), false, 'no dynamic legacy lv-status pill');
  // Hero customer button on the right side of .lv-case-hero.
  assert.match(dialog, /className: 'lv-hero-customer-btn'/);
  assert.match(dialog, /h\('span', null, customer\.name\),\s*h\(Icon, \{ name: 'chevronRight', size: 13 \}\)\) : null\),/);
  assert.match(dialog, /title: t\('case\.viewCustomer'\) \+ '：' \+ customer\.name/);
  assert.match(dialog, /onClick: \(\) => guard\.request\(\(\) => onOpenCustomer\(customer\.id\)\)/);
  const heroStart = dialog.indexOf("h('section', { className: 'lv-case-hero' },");
  const heroEnd = dialog.indexOf('closedBlock,', heroStart);
  assert.ok(heroStart >= 0 && heroEnd > heroStart);
  assert.ok(dialog.slice(heroStart, heroEnd).includes('lv-hero-customer-btn'));
  // Unified timeline remains as pure progress records: no overdue meta, no selected tint, no check toggles.
  assert.match(dialog, /const isEditingProgress = formMode === 'edit' \|\| Boolean\(historyEditId\);/);
  assert.match(dialog, /const timelineNodes = \[\.\.\.eventNodes, \.\.\.historyNodes\];/);
  assert.match(dialog, /const HISTORY_LIMIT = 5;/);
  assert.match(dialog, /fill\(t\('dialog\.historyShowMore'\), \{ n: hiddenHistoryCount \}\)/);
  assert.match(dialog, /t\('dialog\.historyCollapse'\)/);
  assert.equal(dialog.includes('lv-history-meta'), false, 'eventNodes should not render due meta');
  assert.equal(dialog.includes('eventRelative'), false, 'eventNodes should not render overdue relative text');
  assert.equal(dialog.includes('eventDueClass'), false, 'eventNodes should not compute due badge classes');
  assert.equal(dialog.includes('dateWithWeekday'), false, 'eventNodes should not render overdue weekday dates');
  assert.equal(dialog.includes('is-selected'), false, 'timeline entries should render uniformly without selected tint');
  assert.match(dialog, /h\('h4', \{ className: 'lv-history-title' \},[\s\S]*?caseEvent\.next \|\| t\('case\.noNext'\)/);
  assert.match(dialog, /h\('h4', \{ className: 'lv-history-title' \}, record\.title \|\| t\('case\.historyTitle'\)\)/);
  assert.match(dialog, /historyError && !historyEditId \? h\('p', \{ className: 'lv-form-error', id: historyErrorId, role: 'alert' \}, historyError\) : null,/);
  // Action bar: 3 case-level buttons only (no duplicate 新增下一步).
  const actionStart = dialog.indexOf("const actionGrid = h('div', { className: 'lv-case-action-grid' },");
  const actionEnd = dialog.indexOf('const deleteCaseBlock =', actionStart);
  assert.ok(actionStart >= 0 && actionEnd > actionStart);
  const actionGridSource = dialog.slice(actionStart, actionEnd);
  assert.match(actionGridSource, /className: 'lv-case-action-grid' \},/);
  assert.equal(actionGridSource.includes('case.actionNewNext'), false, 'top action bar must not duplicate 新增下一步');
  assert.equal(actionGridSource.includes('openAddForm'), false, 'top action bar must not open add form');
  assert.match(actionGridSource, /t\('case\.actionEdit'\)/);
  assert.match(actionGridSource, /t\('case\.actionClose'\)/);
  assert.match(actionGridSource, /t\('case\.actionDelete'\)/);
  assert.match(actionGridSource, /t\('case\.reopenCta'\)/);
  // 進度紀錄 header keeps the only + 新增下一步 pill and hides it while editing a progress record.
  assert.match(dialog, /!closed && !isEditingProgress \? h\('button', \{ type: 'button', className: 'lv-pill-btn', disabled: closing, onClick: \(\) => guard\.request\(openAddForm\) \},\s*h\(Icon, \{ name: 'plus', size: 13 \}\), t\('case\.actionNewNext'\)\) : null\)/);
  const timelineEditButtons = dialog.match(/!isEditingProgress \? h\('button', \{ key: 'edit'/g) || [];
  assert.equal(timelineEditButtons.length, 2, 'both eventNodes and historyNodes hide the edit button while editing a progress record');
  assert.match(dialog, /case\.deleteConfirm/);
  // Legacy 基本資料 section, inline detail editing and bottom Obsidian source note are removed.
  assert.equal(dialog.includes('detailsSection'), false, 'detailsSection should be removed from CaseDialog');
  assert.equal(dialog.includes('lv-details-list'), false, 'lv-details-list should be removed from CaseDialog');
  assert.equal(dialog.includes('lv-details-edit'), false, 'inline details edit form should be removed from CaseDialog');
  assert.equal(dialog.includes("t('case.detailsEmpty')"), false);
  assert.equal(dialog.includes("t('dialog.detailsTitle')"), false, '基本資料 heading should not render');
  assert.equal(dialog.includes('startDetailsEdit'), false);
  assert.equal(dialog.includes('saveDetails'), false);
  assert.equal(dialog.includes('addDetailRow'), false);
  assert.equal(dialog.includes('removeDetailRow'), false);
  assert.equal((dialog.match(/onUpdateDetails/g) || []).length, 1, 'onUpdateDetails prop is accepted but ignored');
  assert.equal(dialog.includes('lv-source-note'), false, 'Obsidian source note should be removed from CaseDialog');
  assert.equal(dialog.includes("t('dialog.source')"), false);
  assert.match(dialog, /t\('dialog\.topTitle'\)/);
  // Progress form includes a full-size cancel button grouped with submit on the right.
  assert.match(dialog, /h\('div', \{ className: 'lv-form-actions lv-form-foot-actions' \},\s*h\('button', \{\s*type: 'button', className: 'lv-btn-secondary', disabled: busy,\s*onClick: \(\) => guard\.request\(\(\) => \{\s*setFormMode\('none'\); setEditingEventId\(null\); setFormDirty\(false\); setError\(''\); setErrorField\(''\);/);
  assert.match(dialog, /h\('div', \{ className: 'lv-form-actions lv-form-foot-actions' \},/);
  assert.match(dialog, /h\('button', \{ type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy \? 'true' : undefined \},\s*busy \? t\('dialog\.saving'\) : \(formMode === 'add' \? t\('dialog\.addSave'\) : t\('dialog\.editSave'\)\)/);
  assert.equal(/className: 'lv-form-actions lv-form-foot-actions' \},[\s\S]*?lv-btn-small/.test(dialog.slice(dialog.indexOf('lv-form-foot-actions'), dialog.indexOf('const closedBlock ='))), false, 'cancel and submit share the same full size');
  assert.match(css, /\.lv-form-foot-actions \{ margin-left: auto; \}/);
  assert.match(css, /\.lv-form-foot \.lv-form-foot-actions \.lv-btn-primary \{ margin-left: 0; \}/);
  // Dual-sync checkbox in the inline add form.
  assert.match(dialog, /const \[syncToCustomer, setSyncToCustomer\] = useState\(true\);/);
  assert.match(dialog, /payload\.syncToCustomer = syncToCustomer !== false;/);
  assert.match(dialog, /formMode === 'add' && customer \? h\('label', \{ className: 'lv-check-field lv-sync-check' \},/);
  assert.match(dialog, /fill\(t\('event\.syncToCustomerCase'\), \{ name: customer\.name \}\)/);
  // Hero keeps a clean title (no 保單號 / title row wrapper) and the 案件編號 pill in the pills row.
  assert.match(dialog, /h\('h2', \{ className: 'lv-case-hero-title', id: 'lv-dialog-title' \}, heroTitle\)/);
  assert.match(dialog, /item\.caseNumber \? h\('span', \{ className: 'lv-case-number', title: t\('dialog\.caseNumber'\) \}, '#' \+ item\.caseNumber\) : null/);
  assert.equal(dialog.includes('policyNumber'), false, 'CaseDialog must not handle 保單號');
  assert.equal(dialog.includes('保單號'), false, 'CaseDialog must not reference 保單號');
  assert.equal(dialog.includes('lv-case-hero-title-row'), false, 'hero title row wrapper should be removed');
  assert.equal(dialog.includes('lv-case-policy-num'), false, 'policy number chip should be removed');
  // Body order: hero → closed → action bar → history (no detailsSection, no lv-source-note).
  const closedIndex = dialog.indexOf('            closedBlock,');
  const actionIndex = dialog.indexOf("h('div', { className: 'lv-detail-section' }, actionGrid, deleteCaseBlock),");
  const historyIndex = dialog.indexOf('            historySection)));');
  assert.ok(heroStart > 0 && closedIndex > heroStart && actionIndex > closedIndex && historyIndex > actionIndex, 'CaseDialog body order should be hero → closed → actions → history');
  assert.equal(dialog.includes('            detailsSection,'), false, 'detailsSection must not render in CaseDialog body');
  const bodyTail = dialog.slice(historyIndex);
  assert.equal(bodyTail.includes('detailsSection'), false, 'nothing renders after historySection');
  assert.equal(bodyTail.includes('lv-source-note'), false, 'no source note after history');
  const style = readCss();
  assert.equal(style.includes('.lv-case-hero-title-row'), false, 'hero title row CSS should be removed');
  assert.equal(style.includes('.lv-case-policy-num'), false, 'policy number CSS should be removed');
  assert.match(style, /\.lv-case-hero \{[^}]*flex-wrap: wrap;/);
  assert.match(style, /\.lv-hero-customer-btn \{ flex: none; margin-left: auto; display: inline-flex; align-items: center; gap: 5px; min-height: 36px; padding: 0 12px; border: 1px solid var\(--lv-accent-border\); border-radius: 999px; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(style, /\.lv-hero-customer-btn:active \{ background: color-mix\(in srgb, var\(--lv-accent\) 20%, transparent\); \}/);
  assert.match(style, /\.lv-case-action-grid \{ display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); gap: 8px; \}/);
  assert.equal(style.includes('.lv-case-action-grid.is-closed'), false);
  assert.match(style, /\.lv-case-action-grid \.lv-btn-secondary, \.lv-case-action-grid \.lv-btn-danger, \.lv-case-action-grid \.lv-btn-primary \{ width: 100%; min-height: 40px; padding: 0 10px; font-size: var\(--lv-font-footnote\); \}/);
  assert.match(style, /@media \(max-width: 640px\) \{[\s\S]*?\.lv-case-action-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(style, /@container workbench \(max-width: 640px\) \{[\s\S]*?\.lv-case-action-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \}/);
  assert.match(style, /@media \(max-width: 560px\) \{[\s\S]*?\.lv-hero-customer-btn \{ margin-left: 0; \}/);
  assert.match(style, /@container workbench \(max-width: 520px\) \{[\s\S]*?\.lv-hero-customer-btn \{ margin-left: 0; \}/);
  assert.equal(style.includes('.lv-history-item.is-selected'), false);
  assert.match(source, /function caseDueClass\(item, today\)/);
});

test('customer detail shows phone and email, explicit edit button, clickable relation pills with tiers and delete flow', () => {
  const source = readSource();
  const css = readCss();
  const dialogStart = source.indexOf('function CustomerDialog(');
  const dialogEnd = source.indexOf('function Toast(');
  const dialog = source.slice(dialogStart, dialogEnd);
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
  // Contact, tags and 家庭關係 are integrated inside the hero card; standalone sections are removed.
  assert.equal(dialog.includes('contactSection'), false);
  assert.equal(dialog.includes('tagsSection'), false);
  assert.equal(dialog.includes('relationsSection'), false);
  assert.equal(dialog.includes('lv-customer-contact-title'), false);
  assert.equal(dialog.includes('lv-customer-tags-title'), false);
  assert.equal(dialog.includes('lv-customer-relations-title'), false);
  const heroStart = dialog.indexOf('const computedInsAge = customer && customer.birthday');
  const heroEnd = dialog.indexOf('const customerActionRow =', heroStart);
  const hero = dialog.slice(heroStart, heroEnd);
  assert.match(hero, /className: 'lv-customer-hero'/);
  assert.match(hero, /className: 'lv-customer-hero-top'/);
  assert.match(hero, /className: 'lv-tag-chips lv-customer-hero-tags'/);
  assert.match(hero, /className: 'lv-customer-hero-meta'/);
  assert.match(hero, /className: 'lv-customer-hero-relations'/);
  assert.match(hero, /t\('customers\.phoneLabel'\)/);
  assert.match(hero, /t\('customers\.emailLabel'\)/);
  assert.match(hero, /t\('customers\.addressLabel'\)/);
  assert.match(hero, /customer\.address \|\| t\('customers\.addressEmpty'\)/);
  assert.match(hero, /t\('customers\.relationsTitle'\)/);
  assert.match(hero, /t\('customers\.noRelations'\)/);
  assert.match(hero, /className: 'lv-relation-pill'/);
  assert.match(hero, /className: 'lv-customer-hero-name-row'/);
  assert.match(hero, /h\('h2', \{ className: 'lv-case-hero-title' \}, customer\.name\),\s*customer\.gender \? h\('span', \{ className: 'lv-gender-pill', 'aria-label': t\('customers\.genderLabel'\) \+ ' ' \+ customer\.gender \}, customer\.gender\) : null/);
  assert.match(hero, /const computedInsAge = customer && customer\.birthday \? computeInsuranceAge\(customer\.birthday, today\) : null;/);
  assert.match(hero, /className: 'lv-customer-hero-age'/);
  assert.match(hero, /t\('customers\.birthdayShort'\) \+ ' ' \+ formatBirthday\(customer\.birthday, lang\)/);
  assert.match(hero, /fill\(t\('customers\.insuranceAge'\), \{ age: computedInsAge \}\)/);
  assert.match(hero, /t\('customers\.ageShort'\) \+ ' ' \+ fill\(t\('customers\.ageYears'\), \{ age: manualAge \}\)/);
  const phoneIdx = hero.indexOf("t('customers.phoneLabel')");
  const addrIdx = hero.indexOf("t('customers.addressLabel')");
  const emailIdx = hero.indexOf("t('customers.emailLabel')");
  assert.ok(phoneIdx >= 0 && emailIdx > phoneIdx && addrIdx > emailIdx, 'contact strip order must be phone → email → address');
  assert.match(hero, /className: 'lv-customer-hero-meta-item lv-customer-hero-address'/);
  assert.match(css, /\.lv-customer-hero-address \{ flex: 1 0 100%; \}/);
  assert.match(css, /\.lv-customer-hero-name-row \{ display: flex; align-items: center; gap: 8px; flex-wrap: wrap; \}/);
  assert.match(css, /\.lv-gender-pill \{ display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 22px; padding: 0 7px; border: 1px solid var\(--lv-control-border\); border-radius: 6px; background: var\(--lv-raised\); color: var\(--lv-text\)/);
  assert.match(css, /\.lv-customer-hero-age \{ margin-top: 2px; color: var\(--lv-text-2\); font-size: var\(--lv-font-footnote\); font-variant-numeric: tabular-nums; \}/);
  assert.match(css, /\.lv-customer-name-row \{ display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; \}/);
  assert.equal(css.includes('.lv-form-row--phone-addr'), false, 'old phone/address split row class should be removed');
  // Form state + fields order + validation.
  assert.match(dialog, /gender: customer \? \(customer\.gender \|\| ''\) : ''/);
  assert.match(dialog, /birthday: customer \? \(customer\.birthday \|\| ''\) : ''/);
  assert.match(dialog, /address: customer \? \(customer\.address \|\| ''\) : ''/);
  assert.match(dialog, /const \[gender, setGender\] = useState\(initial\.gender\);/);
  assert.match(dialog, /const \[birthday, setBirthday\] = useState\(initial\.birthday\);/);
  assert.match(dialog, /const \[age, setAge\] = useState\(initial\.age\);/);
  assert.match(dialog, /const \[address, setAddress\] = useState\(initial\.address\);/);
  assert.match(dialog, /gender !== initial\.gender \|\| birthday !== initial\.birthday \|\| age !== initial\.age \|\| address !== initial\.address/);
  assert.match(dialog, /setName\(next\.name\); setGender\(next\.gender\); setBirthday\(next\.birthday\); setAge\(next\.age\); setAddress\(next\.address\);/);
  assert.match(dialog, /if \(!cleanBirthday && cleanAge !== ''\) \{\s*if \(!\/\^\\d\+\$\/\.test\(cleanAge\) \|\| Number\(cleanAge\) < 0 \|\| Number\(cleanAge\) > 150\) \{\s*setError\(t\('customers\.ageInvalid'\)\); setErrorField\('age'\); return;/);
  assert.match(dialog, /const ageValue = cleanBirthday \|\| cleanAge === '' \? '' : Number\(cleanAge\);/);
  assert.match(dialog, /gender: gender\.trim\(\), birthday: cleanBirthday, age: ageValue, address: address\.trim\(\)/);
  const fieldsStart = dialog.indexOf("const fields = h('div', { className: 'lv-form-stack' },");
  const fieldsEnd = dialog.indexOf("const actions = h('div', { className: 'lv-form-actions' },", fieldsStart);
  const formFields = dialog.slice(fieldsStart, fieldsEnd);
  const genderIdx = formFields.indexOf("t('customers.genderLabel')");
  const birthdayIdx = formFields.indexOf("t('customers.birthdayLabel')");
  const ageIdx = formFields.indexOf("t('customers.ageLabel')");
  const tierIdx = formFields.indexOf("t('customers.tierLabel')");
  const fPhoneIdx = formFields.indexOf("t('customers.phoneLabel')");
  const fAddrIdx = formFields.indexOf("t('customers.addressLabel')");
  const fEmailIdx = formFields.indexOf("t('customers.emailLabel')");
  const notesIdx2 = formFields.indexOf("t('customers.notesLabel')");
  assert.ok(genderIdx > 0 && birthdayIdx > genderIdx && ageIdx > birthdayIdx && tierIdx > ageIdx && fPhoneIdx > tierIdx && fEmailIdx > fPhoneIdx && fAddrIdx > fEmailIdx && notesIdx2 > fAddrIdx, 'form field order must be name/gender → birthday/age → tier → tags/relations → phone + email → address → notes');
  assert.match(formFields, /h\('option', \{ value: '' \}, t\('customers\.genderUnset'\)\),\s*h\('option', \{ value: '男' \}, t\('customers\.genderMale'\)\),\s*h\('option', \{ value: '女' \}, t\('customers\.genderFemale'\)\)/);
  assert.match(formFields, /type: 'date', value: birthday, lang/);
  assert.match(formFields, /type: 'number', min: 0, max: 150, step: 1, inputMode: 'numeric',\s*value: age, disabled: Boolean\(formBirthday\),/);
  assert.match(formFields, /placeholder: formInsAge !== null \? fill\(t\('customers\.insuranceAge'\), \{ age: formInsAge \}\) : t\('customers\.agePlaceholder'\)/);
  assert.match(formFields, /className: 'lv-field-hint' \}, formInsAge !== null \? fill\(t\('customers\.birthdayPriorityHint'\), \{ age: formInsAge \}\) : t\('customers\.birthdayAgeHint'\)/);
  assert.equal(formFields.includes('lv-form-row--phone-addr'), false, 'phone + email use a standard lv-form-row');
  assert.match(formFields, /h\('div', \{ className: 'lv-form-row' \},\s*h\('label', \{ className: 'lv-field' \},\s*h\('span', \{ className: 'lv-field-label' \}, t\('customers\.phoneLabel'\)\),/);
  assert.match(formFields, /t\('customers\.emailLabel'\)[\s\S]*?type: 'email'[\s\S]*?h\('label', \{ className: 'lv-field' \},\s*h\('span', \{ className: 'lv-field-label' \}, t\('customers\.addressLabel'\)\),/);
  assert.match(formFields, /placeholder: t\('customers\.addressPlaceholder'\)/);
  const viewStart = dialog.indexOf('} else {', dialog.indexOf('let body;'));
  const viewEnd = dialog.indexOf('let eyebrowIcon', viewStart);
  const viewBody = dialog.slice(viewStart, viewEnd);
  assert.match(viewBody, /heroCard,\s*customerActionRow,\s*deleteCustomerBlock,\s*visitsNode,\s*linked,\s*notesSection,\s*sourceNote/);
  const visitsIdx = viewBody.indexOf('visitsNode,');
  const linkedIdx = viewBody.indexOf('linked,');
  const notesIdx = viewBody.indexOf('notesSection,');
  assert.ok(visitsIdx >= 0 && linkedIdx > visitsIdx && notesIdx > linkedIdx, 'view body order should be visits → linked cases → notes');
  assert.equal(viewBody.includes('contactSection'), false);
  assert.equal(viewBody.includes('tagsSection'), false);
  assert.equal(viewBody.includes('relationsSection'), false);
  assert.match(css, /\.lv-customer-hero \{ display: flex; flex-direction: column; align-items: stretch; gap: 10px; padding: 12px 14px;/);
  assert.match(css, /\.lv-customer-hero-top \{ display: flex; align-items: center; gap: 12px; flex-wrap: wrap; \}/);
  assert.match(css, /\.lv-customer-hero-meta \{ border-top: 1px solid var\(--lv-divider\); padding-top: 8px; display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: var\(--lv-font-footnote\); \}/);
  assert.match(css, /\.lv-customer-hero-relations \{ border-top: 1px solid var\(--lv-divider\); padding-top: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; \}/);
  assert.match(dialog, /t\('customers\.linkedCasesTitle'\)/);
  assert.match(dialog, /t\('customers\.linkedEmpty'\)/);
  assert.match(dialog, /const \[linkedCasesOpen, setLinkedCasesOpen\] = useState\(false\);/);
  assert.match(dialog, /useEffect\(\(\) => \{ setLinkedCasesOpen\(false\); \}, \[customer \? customer\.id : ''\]\);/);
  assert.match(dialog, /className: 'lv-detail-section lv-collapsible-section', 'aria-labelledby': 'lv-linked-cases-title'/);
  assert.match(dialog, /h\('h3', \{ className: 'lv-collapse-heading', id: 'lv-linked-cases-title' \},/);
  assert.match(dialog, /className: 'lv-collapse-toggle',\s*'aria-expanded': linkedCasesOpen \? 'true' : 'false',\s*'aria-controls': 'lv-linked-cases-panel',\s*onClick: \(\) => setLinkedCasesOpen\(open => !open\)/);
  assert.match(dialog, /linkedCasesOpen \? t\('customers\.linkedCollapse'\) : t\('customers\.linkedExpand'\)/);
  assert.match(dialog, /h\('span', \{ className: 'lv-count-badge' \}, orderedLinked\.length\)/);
  assert.match(dialog, /linkedCasesOpen \? h\('div', \{ id: 'lv-linked-cases-panel', className: 'lv-collapse-body' \},/);
  assert.match(css, /\.lv-collapse-toggle \{ width: 100%; min-height: 44px; padding: 0; border: 0; border-radius: var\(--lv-radius-m\); background: transparent; color: var\(--lv-text\)/);
  assert.match(css, /\.lv-collapse-state \{ display: inline-flex; align-items: center; gap: 4px; color: var\(--lv-text-2\)/);
  assert.match(css, /\.lv-collapse-body \{ margin-top: var\(--lv-space-2\); \}/);
  assert.match(dialog, /t\('customers\.notesTitle'\)/);
  assert.match(dialog, /t\('customers\.visitsTitle'\)/);
  assert.match(dialog, /customers\.addVisit/);
  assert.match(dialog, /customers\.visitUpdate/);
  assert.match(dialog, /visit\.binding === 'case' \? h\('span', \{ className: 'lv-visit-badge' \}, t\('customers\.visitCaseBadge'\)\) : null/);
  assert.match(css, /\.lv-visit-badge \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(dialog, /t\('customers\.deleteAction'\)/);
  assert.match(dialog, /t\('customers\.deleteConfirm'\)/);
  assert.match(dialog, /onDeleteCustomer\(customer\.id\)/);
  assert.match(dialog, /t\('customers\.detailTitle'\)/);
  assert.match(dialog, /t\('customers\.editTitle'\)/);
  // Consistent topbar (title left, close pill right) and direct edit/delete action row in view mode.
  const topbarStart = dialog.indexOf("h('div', { className: 'lv-case-topbar' },");
  const topbarEnd = dialog.indexOf('backNode,', topbarStart);
  const topbar = dialog.slice(topbarStart, topbarEnd);
  assert.match(topbar, /h\('p', \{ className: 'lv-case-topbar-title', id: 'lv-customer-dialog-title' \}, topTitle\),/);
  assert.match(topbar, /className: 'lv-pill-btn', 'aria-label': t\('dialog\.close'\), onClick: \(\) => guard\.request\(onClose\) \}, t\('day\.closePill'\)\)/);
  assert.equal(topbar.includes('setMode'), false, 'topbar should not duplicate the edit button');
  assert.match(dialog, /const customerActionRow = customer \? h\('div', \{ className: 'lv-customer-action-row' \},/);
  assert.match(dialog, /h\('button', \{\s*type: 'button', className: 'lv-btn-secondary lv-btn-soft-blue',\s*onClick: enterEditMode,\s*\}, h\(Icon, \{ name: 'pencil', size: 15 \}\), t\('customers\.editButton'\)\)/);
  assert.match(dialog, /h\('button', \{\s*type: 'button', className: 'lv-btn-danger', disabled: deletingCustomer,\s*onClick: \(\) => \{ setConfirmDeleteCustomer\(true\); setDeleteCustomerError\(''\); \},\s*\}, h\(Icon, \{ name: 'trash', size: 15 \}\), t\('customers\.deleteAction'\)\)/);
  assert.match(dialog, /heroCard,\s*customerActionRow,\s*deleteCustomerBlock,/);
  assert.match(dialog, /function enterEditMode\(\)/);
  assert.match(css, /\.lv-customer-action-row \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); gap: 8px; \}/);
  assert.match(css, /\.lv-customer-action-row \.lv-btn-secondary, \.lv-customer-action-row \.lv-btn-danger \{ width: 100%; min-height: 40px; \}/);
  assert.match(source, /onDeleteCustomer: deleteCustomerById/);
  assert.match(source, /action: 'deleteCustomer', id/);
  assert.match(css, /\.lv-relation-pill \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-customer-hero-meta-label \{[^}]*color: var\(--lv-text-2\)/);
  assert.match(css, /\.lv-customer-hero-meta-value \{[^}]*color: var\(--lv-text\)/);
  assert.match(css, /\.lv-customer-hero \.lv-avatar \{ width: 46px; height: 46px;/);
  assert.match(source, /const matchedTags = tokens\.length \? tags\.filter\(tag => textMatchesAnyToken\(tag, tokens\)\) : \[\];/);
  assert.match(source, /const orderedTags = matchedTags\.length \? matchedTags\.concat\(tags\.filter\(tag => matchedTags\.indexOf\(tag\) === -1\)\) : tags;/);
  assert.match(source, /const shownTags = orderedTags\.slice\(0, Math\.max\(3, matchedTags\.length\)\);/);
  assert.match(source, /extraTags > 0 \? h\('span', \{ className: 'lv-tag-chip', title: orderedTags\.slice\(shownTags\.length\)\.join\('、'\) \}, '\+' \+ extraTags\) : null/);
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
  assert.equal(todos.includes('subtitle:'), false, 'Todos SectionHead should omit subtitle');
  assert.match(todos, /className: 'lv-btn-primary', onClick: onCreate/);
  const routineStart = source.indexOf('function RoutineDialog(');
  const routineEnd = source.indexOf('function caseDueClass(');
  const routine = source.slice(routineStart, routineEnd);
  assert.match(routine, /t\('todos\.deleteRoutine'\)/);
  assert.match(routine, /t\('todos\.deleteConfirm'\)/);
  assert.match(routine, /onDelete\(routine\.id\)/);
  assert.match(routine, /deleteBlock/);
  // Routine delete trigger sits in the split footer action bar; deleteBlock only shows after confirmation.
  const actionsStart = routine.indexOf("const actions = h('div', { className: 'lv-form-actions lv-form-actions--split' },");
  assert.ok(actionsStart >= 0, 'RoutineDialog should use a split footer action bar');
  const actionsEnd = routine.indexOf("const form = h('form'", actionsStart);
  const routineActions = routine.slice(actionsStart, actionsEnd);
  assert.match(routineActions, /editing && typeof onDelete === 'function'/);
  assert.match(routineActions, /const actions = h\('div', \{ className: 'lv-form-actions lv-form-actions--split' \},/);
  assert.match(routineActions, /h\('button', \{\s*type: 'button', className: 'lv-btn-danger', disabled: busy \|\| deleting,\s*onClick: \(\) => \{ setConfirmDelete\(true\); setDeleteError\(''\); \},\s*\}, h\(Icon, \{ name: 'trash', size: 15 \}\), t\('todos\.deleteRoutine'\)\)/);
  assert.match(routineActions, /h\('span', \{ className: 'lv-form-action-spacer', 'aria-hidden': 'true' \}\)/);
  assert.match(routineActions, /type: 'button', className: 'lv-btn-secondary', onClick: \(\) => guard\.request\(onClose\) \}, t\('dialog\.cancel'\)/);
  assert.match(routineActions, /type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy \? 'true' : undefined \},/);
  assert.match(routineActions, /busy \? t\('todos\.saving'\) : \(editing \? t\('todos\.save'\) : t\('todos\.create'\)\)/);
  assert.match(routine, /const deleteBlock = editing && typeof onDelete === 'function' && confirmDelete \? h\('div', \{ className: 'lv-close-card' \},/);
  assert.equal(routine.includes('lv-close-row'), false, 'redundant always-on delete box should be removed');
  assert.match(source, /onDelete: deleteRoutineById/);
  assert.match(css, /\.lv-category-rename-btn \{[^}]*background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-routine-time \{[^}]*border-radius: 999px; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-category-name svg \{ color: var\(--lv-accent-text\); \}/);
});

test('vault setup offers demo loading, create-new and open-existing vault inspection flows', () => {
  const source = readSource();
  const start = source.indexOf('function VaultSetupView(');
  const end = source.indexOf('function SettingsDialog(');
  const setup = source.slice(start, end);
  assert.match(setup, /t\('setup\.demo'\)/);
  assert.match(setup, /action: 'useDemoVault', reset: false/);
  assert.match(setup, /className: 'lv-setup-demo'/);
  assert.match(setup, /loadDemo/);
  assert.match(setup, /t\('setup\.start'\)/);
  assert.match(source, /\.lv-setup-actions \{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; \}/);
  // Open existing Vault button and flow.
  assert.match(setup, /className: 'lv-btn-secondary lv-setup-existing', onClick: \(\) => openPicker\('existing'\) \},\s*h\(Icon, \{ name: 'folder', size: 16 \}\), t\('setup\.openExisting'\)\)/);
  assert.match(setup, /const \[pickerMode, setPickerMode\] = useState\(null\);/);
  assert.match(setup, /const \[inspecting, setInspecting\] = useState\(false\);/);
  assert.match(setup, /const \[inspectReport, setInspectReport\] = useState\(null\);/);
  assert.match(setup, /const \[inspectPath, setInspectPath\] = useState\(''\);/);
  assert.match(setup, /if \(code === 'path-not-found'\) return t\('setup\.errorNotFound'\);/);
  assert.match(setup, /action: 'inspectVault'/);
  assert.match(setup, /postRaw\(cleanPath \? \{ action: 'inspectVault', path: cleanPath \} : \{ action: 'inspectVault' \}\)/);
  assert.match(setup, /if \(pickerMode === 'existing' && result && result\.path\) await runInspect\(result\.path\);/);
  assert.match(setup, /if \(pickerMode === 'existing' && inspectPath !== nextValue\.trim\(\)\) setInspectReport\(null\);/);
  assert.match(setup, /h\(VaultInspectReport, \{ report: inspectReport, t \}\)/);
  assert.match(setup, /action: 'switchVault', path: cleanPath, existingOnly: true/);
  assert.match(setup, /t\('setup\.existingEyebrow'\)/);
  assert.match(setup, /t\('setup\.existingTitle'\)/);
  assert.match(setup, /t\('setup\.existingLead'\)/);
  assert.match(setup, /t\('setup\.existingCheck'\)/);
  assert.match(setup, /t\('setup\.existingRecheck'\)/);
  assert.match(setup, /t\('setup\.existingConfirm'\)/);
  assert.match(setup, /t\('setup\.existingLoading'\)/);
  assert.match(setup, /t\('setup\.existingChecking'\)/);
  assert.match(setup, /inspectReport && inspectPath === folderPath\.trim\(\)/);
  assert.match(setup, /attachReplyMeta\(result\.snapshot, result\);\s*onReady\(result\.snapshot\);/);
});

test('VaultInspectReport renders ok and warnings states with missing folders, templates, legacy items and category fields', () => {
  const { internals, t, h } = loadRenderHarness();
  const okReport = {
    path: '/tmp/vault', vaultName: 'DemoVault', status: 'ok',
    summary: { warningCount: 0, totalFilesChecked: 12, missingFoldersCount: 0, missingTemplatesCount: 0 },
    missingFolders: [], missingTemplates: [], legacyItems: [], categories: [],
  };
  const okHtml = renderNode(h(internals.VaultInspectReport, { report: okReport, t }));
  assert.ok(okHtml.includes('lv-inspect-report is-ok'));
  assert.ok(okHtml.includes('規格完全符合'));
  assert.ok(okHtml.includes('已檢查 12 檔'));
  assert.ok(okHtml.includes('所有資料夾、範本與筆記欄位皆符合目前版本'));
  assert.equal(okHtml.includes('缺少資料夾'), false);

  const warnReport = {
    path: '/tmp/vault', vaultName: 'MyVault', status: 'warnings',
    summary: { warningCount: 3, totalFilesChecked: 20, missingFoldersCount: 1, missingTemplatesCount: 1 },
    missingFolders: ['行程'],
    missingTemplates: ['客戶範本'],
    legacyItems: ['old-case.md'],
    categories: [
      { key: 'structure', label: '結構', checked: 5, issueCount: 1, missingFields: {}, items: [], truncated: false },
      {
        key: 'customers', label: '客戶', checked: 8, issueCount: 2,
        missingFields: { '性別': 2 },
        items: [{ file: '王先生.md', missing: ['性別'], notes: ['舊版格式'] }],
        truncated: false,
      },
    ],
  };
  const warnHtml = renderNode(h(internals.VaultInspectReport, { report: warnReport, t }));
  assert.ok(warnHtml.includes('lv-inspect-report is-warn'));
  for (const text of ['發現 3 項待補或規格差異', '已檢查 20 檔', '缺少資料夾', '行程', '缺少範本', '客戶範本', '偵測到舊版格式', 'old-case.md', '性別 × 2', '檢視受影響檔案（1）', 'lv-inspect-details', 'lv-inspect-summary', '王先生.md', '缺少欄位：性別']) {
    assert.ok(warnHtml.includes(text), 'warning report should render: ' + text);
  }
  assert.equal(warnHtml.includes('結構'), false, 'structure category is skipped in the report');
  const css = readCss();
  assert.match(css, /\.lv-inspect-report \{[^}]*max-height: min\(46vh, 360px\);[^}]*overflow-y: auto;/);
  assert.match(css, /\.lv-inspect-report\.is-ok \{ border-color: var\(--lv-success-border\); \}/);
  assert.match(css, /\.lv-inspect-report\.is-warn \{ border-color: var\(--lv-warning-border\); \}/);
  assert.match(css, /\.lv-inspect-chip \{[^}]*color: var\(--lv-text\)/);
  assert.match(css, /\.lv-inspect-file-missing \{ color: var\(--lv-warning-text\)/);
});

test('settings dialog covers vault info, display preferences and sync sections', () => {
  const source = readSource();
  const start = source.indexOf('function SettingsDialog(');
  const end = source.indexOf('const SwitchVaultDialog = SettingsDialog;');
  assert.ok(start >= 0 && end > start, 'SettingsDialog should exist');
  const dialog = source.slice(start, end);
  assert.match(dialog, /function SettingsDialog\(\{ snapshot, isDemo, vaultPath, calendarView, dshOpen, dshWidth, refreshing, t, onClose, onSwitchVault, onUseDemo, onChangeView, onToggleDsh, onChangeDshWidth, onRefresh \}\)/);
  // Section 1: Vault settings, demo badge only inside Settings, path input + browse + switch, demo controls.
  assert.match(dialog, /t\('settings\.vaultSection'\)/);
  assert.match(dialog, /t\('settings\.currentVault'\)/);
  assert.match(dialog, /h\('strong', \{ className: 'lv-settings-vault-name' \}, vaultName\)/);
  assert.match(dialog, /h\('code', \{ className: 'lv-settings-vault-path' \}, displayPath \|\| t\('settings\.pathEmpty'\)\)/);
  assert.match(dialog, /isDemo \? h\('div', \{ className: 'lv-settings-vault-side' \},\s*h\('span', \{ className: 'lv-demo' \}, t\('vault\.demoBadge'\)\)\) : null/);
  assert.match(dialog, /t\('vault\.pathLabel'\)/);
  assert.match(dialog, /action: 'pickFolder'/);
  assert.match(dialog, /t\('vault\.browse'\)/);
  assert.match(dialog, /t\('vault\.confirm'\)/);
  assert.match(dialog, /onSwitchVault\(clean\)/);
  assert.match(dialog, /t\('vault\.demoLoad'\)/);
  assert.match(dialog, /t\('vault\.demoReset'\)/);
  assert.match(dialog, /confirmReset \? t\('menu\.confirmDelete'\) : t\('vault\.demoReset'\)/);
  assert.match(dialog, /isDemo \? h\('button'/);
  assert.match(dialog, /onUseDemo\(\{ reset \}\)/);
  // Section 2: Display preferences.
  assert.match(dialog, /t\('settings\.displaySection'\)/);
  assert.match(dialog, /t\('settings\.calendarDefault'\)/);
  assert.match(dialog, /t\('calendar\.viewMonth'\)/);
  assert.match(dialog, /t\('calendar\.viewWeek'\)/);
  assert.match(dialog, /onChangeView\('month'\)/);
  assert.match(dialog, /onChangeView\('week'\)/);
  assert.equal(dialog.includes('displayModeDefault'), false, '預設顯示方式 row/state removed from SettingsDialog');
  assert.equal(dialog.includes('defaultDisplayMode'), false);
  assert.equal(dialog.includes('onChangeDisplayMode'), false);
  assert.match(dialog, /t\('settings\.dshToggle'\)/);
  assert.match(dialog, /checked: Boolean\(dshOpen\)/);
  assert.match(dialog, /onToggleDsh/);
  assert.match(dialog, /t\('settings\.dshWidthLabel'\)/);
  assert.match(dialog, /h\('div', \{ className: 'lv-settings-row' \},\s*h\('span', \{ className: 'lv-settings-row-label' \}, t\('settings\.dshWidthLabel'\)\)/);
  assert.equal(dialog.includes('lv-settings-row--stack'), false, 'DSH width row should sit horizontally like the calendar view row');
  assert.match(dialog, /value: 320, label: t\('settings\.dshWidthNarrow'\)/);
  assert.match(dialog, /value: 360, label: t\('settings\.dshWidthMedium'\)/);
  assert.match(dialog, /value: 440, label: t\('settings\.dshWidthWide'\)/);
  assert.match(dialog, /onChangeDshWidth\(preset\.value\)/);
  // Section 3: Sync.
  assert.match(dialog, /t\('settings\.syncSection'\)/);
  assert.match(dialog, /t\('settings\.refreshNow'\)/);
  assert.match(dialog, /onRefresh/);
  assert.match(dialog, /t\('dialog\.source'\)/);
  // Close affordances.
  assert.match(dialog, /t\('settings\.close'\)/);
  assert.match(dialog, /useDialogLifecycle\(panelRef, onClose\)/);
  assert.match(dialog, /onMouseDown: \(event\) => \{ if \(event\.target === event\.currentTarget && !busyAll\) onClose\(\); \}/);
  assert.match(source, /const SwitchVaultDialog = SettingsDialog;/);
  assert.match(source, /action: 'switchVault', path/);
  assert.match(source, /action: 'useDemoVault', reset/);
  assert.match(source, /switchOpen \? h\(SettingsDialog, \{/);
  assert.match(source, /calendarView, dshOpen, dshWidth, refreshing,/);
  assert.equal(source.includes('defaultDisplayMode'), false, 'Workbench no longer tracks defaultDisplayMode');
  assert.equal(source.includes('changeDefaultDisplayMode'), false);
  const css = readCss();
  assert.match(css, /\.lv-settings-dialog \{ width: min\(640px, 100%\); \}/);
  assert.match(css, /\.lv-settings-section-title \{[^}]*color: var\(--lv-text-2\)/);
  assert.match(css, /\.lv-settings-card \{[^}]*background: var\(--lv-surface\)/);
  assert.match(css, /\.lv-settings-check input \{ width: 18px; height: 18px; accent-color: var\(--lv-accent\); \}/);
  // Vault spec inspection inside Vault settings.
  assert.match(dialog, /const \[inspecting, setInspecting\] = useState\(false\);/);
  assert.match(dialog, /const \[inspectReport, setInspectReport\] = useState\(null\);/);
  assert.match(dialog, /const \[inspectError, setInspectError\] = useState\(''\);/);
  assert.match(dialog, /async function runInspect\(targetPath\)/);
  assert.match(dialog, /postRaw\(clean \? \{ action: 'inspectVault', path: clean \} : \{ action: 'inspectVault' \}\)/);
  // Only the magnifying-glass 檢查規格 button remains; the top-right 檢查目前 Vault 規格 button is removed.
  assert.equal(dialog.includes("t('inspect.checkCurrent')"), false, 'top-right 檢查目前 Vault 規格 button is removed');
  assert.equal(dialog.includes('檢查目前 Vault 規格'), false);
  assert.equal(dialog.includes("runInspect('')"), false, 'no separate inspect-current action remains');
  assert.match(dialog, /h\(Icon, \{ name: 'search', size: 15 \}\), inspecting \? t\('setup\.existingChecking'\) : t\('inspect\.checkPath'\)/);
  assert.match(dialog, /t\('inspect\.checkPath'\)/);
  assert.equal(dialog.includes('lv-settings-vault-side'), true, 'vault side badge wrapper only renders when isDemo');
  assert.match(dialog, /isDemo \? h\('div', \{ className: 'lv-settings-vault-side' \}/);
  assert.match(dialog, /onClick: \(\) => runInspect\(path\.trim\(\)\)/);
  assert.match(dialog, /inspectError \? h\('p', \{ className: 'lv-switch-error', role: 'alert' \}, inspectError\) : null/);
  assert.match(dialog, /inspectReport \? h\(VaultInspectReport, \{ report: inspectReport, t \}\) : null/);
  assert.match(dialog, /fill\(t\('inspect\.error'\), \{ message: caught && caught\.message \? caught\.message : t\('error\.unknown'\) \}\)/);
  assert.match(css, /\.lv-setup-existing \{/);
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
  assert.match(source, /if \(data\.action !== 'setPrefs' && data\.source === 'agent'\) \{\s*setNotice\(\{ kind: 'success', text: t\('agent\.updated'\), nonce: Date\.now\(\) \}\);\s*\}/);
  const onVaultUpdatedStart = source.indexOf('const onVaultUpdated = (event) => {');
  const onVaultUpdatedEnd = source.indexOf('const onNavigate = (event) => {', onVaultUpdatedStart);
  const onVaultUpdated = source.slice(onVaultUpdatedStart, onVaultUpdatedEnd);
  assert.ok(onVaultUpdated.indexOf("data.action !== 'setPrefs' && data.source === 'agent'") >= 0 && onVaultUpdated.indexOf("data.action !== 'setPrefs' && data.source === 'agent'") < onVaultUpdated.indexOf("setNotice({ kind: 'success', text: t('agent.updated')"), 'toast must be guarded by setPrefs/agent check');
  assert.match(onVaultUpdated, /if \(data\.action !== 'setPrefs' && data\.source === 'agent'\) \{\s*setNotice\(\{ kind: 'success', text: t\('agent\.updated'\), nonce: Date\.now\(\) \}\);\s*\}/);
  assert.match(source, /attachReplyMeta\(data\.snapshot, data\)/);
  assert.match(source, /setIsDemo\(data\.isDemo === true \|\| data\.snapshot\.isDemo === true\)/);
  assert.match(source, /data\.prefs && data\.prefs\.calendarView/);
  assert.equal(source.includes('defaultDisplayMode'), false, 'defaultDisplayMode pref plumbing removed');
  assert.equal(source.includes('defaultView: defaultDisplayMode'), false);
  assert.match(source, /function readStoredViewMode\(pageKey, fallback = 'cards'\)/);
  assert.match(source, /function writeStoredViewMode\(pageKey, mode\)/);
  assert.match(source, /window\.localStorage\.getItem\('dsh\.lifevault\.applehig\.viewMode\.' \+ pageKey\)/);
  assert.match(source, /window\.localStorage\.setItem\('dsh\.lifevault\.applehig\.viewMode\.' \+ pageKey, mode === 'list' \? 'list' : 'cards'\)/);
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
  assert.equal(internals.linkedCaseMeta({ id: 'c1', title: '張先生｜儲蓄險', events: [{ id: 'e1', due: '2026-12-27', completed: false }] }, t, 'zh-TW', '2026-12-29').includes('逾期'), false);
  assert.match(internals.linkedCaseMeta({ id: 'c1', title: '張先生｜儲蓄險', events: [{ id: 'e1', due: '2026-12-27', completed: false }] }, t, 'zh-TW', '2026-12-29'), /^下一個行程 /);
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

test('Taiwan insurance age rounds up when the fractional year exceeds six months', () => {
  const { internals } = loadRenderHarness();
  const age = (birthday, reference) => internals.computeInsuranceAge(birthday, reference);
  // Under six months stays at full years.
  assert.equal(age('2026-01-01', '2026-06-15'), 0);
  // Exactly six months (1990-06-29 -> 2026-12-29) is not "over" six months: 36.
  assert.equal(age('1990-06-29', '2026-12-29'), 36);
  // Six months plus one day rounds up: 30 full years -> 31.
  assert.equal(age('1996-05-10', '2026-11-11'), 31);
  // Exact birthday stays at full years.
  assert.equal(age('1990-06-15', '2026-06-15'), 36);
  // Day before birthday drops a year then crosses six months -> rounds back up.
  assert.equal(age('1990-06-15', '2026-06-14'), 36);
  // Leap day birthday: 2000-02-29 + 6 months clamps to 2026-08-29.
  assert.equal(age('2000-02-29', '2026-08-28'), 26);
  assert.equal(age('2000-02-29', '2026-08-29'), 26);
  assert.equal(age('2000-02-29', '2026-08-30'), 27);
  assert.equal(age('2004-02-29', '2024-02-29'), 20);
  // Month-end clamping: 1990-08-31 + 6 months is 2026-02-28.
  assert.equal(age('1990-08-31', '2026-02-28'), 35);
  assert.equal(age('1990-08-31', '2026-03-01'), 36);
  // Invalid or future dates return null.
  assert.equal(age('2027-01-01', '2026-12-29'), null);
  assert.equal(age('2026-02-30', '2026-12-29'), null);
  assert.equal(age('1990-01-01', '2026-02-30'), null);
  assert.equal(age('bad-date', '2026-12-29'), null);
  assert.equal(age('1990-01-01', ''), null);
});

test('multi-keyword search helpers tokenize, dedupe, AND-match and merge overlapping highlights', () => {
  const { internals, h } = loadRenderHarness();
  assert.deepEqual(Array.from(internals.parseSearchTokens('  王  台北\u3000王  ')), ['王', '台北']);
  assert.deepEqual(Array.from(internals.parseSearchTokens('Abc abc ABC')), ['Abc']);
  assert.deepEqual(Array.from(internals.parseSearchTokens('')), []);
  assert.deepEqual(Array.from(internals.parseSearchTokens(null)), []);
  assert.equal(internals.removeSearchToken('王 台北 保險', 1), '王 保險');
  assert.equal(internals.removeSearchToken('王', 0), '');
  assert.equal(internals.removeSearchToken('', 0), '');
  assert.equal(internals.searchMatchesAllTokens([], ['張先生']), true);
  assert.equal(internals.searchMatchesAllTokens(['張', '台北'], ['張先生', '台北市大安區']), true);
  assert.equal(internals.searchMatchesAllTokens(['張', '台中'], ['張先生', '台北市大安區']), false);
  assert.equal(internals.searchMatchesAllTokens(['張'], ['張先生', null, undefined]), true);
  assert.equal(internals.textMatchesAnyToken('台北市大安區', ['台北', '台中']), true);
  assert.equal(internals.textMatchesAnyToken('台北市大安區', ['台中']), false);
  assert.equal(internals.textMatchesAnyToken('台北市大安區', []), false);
  assert.equal(internals.highlightMatchText('', ['x']), '');
  assert.equal(internals.highlightMatchText('張先生', []), '張先生');
  assert.equal(internals.highlightMatchText('張先生', ['無']), '張先生');
  const merged = internals.highlightMatchText('台北市大安區', ['台北', '北']);
  assert.equal(renderNode(h('span', null, merged)), '<span><mark class="lv-search-mark">台北</mark>市大安區</span>');
  const multiple = internals.highlightMatchText('王先生與王太太', ['王']);
  assert.ok(renderNode(h('span', null, multiple)).includes('<mark class="lv-search-mark">王</mark>先生與<mark class="lv-search-mark">王</mark>太太'));
});

test('ID-based customer linking disambiguates duplicate names without cross-linking cases', () => {
  const { internals, t, h } = loadRenderHarness();
  const dupCustomers = [
    { id: '王小明', customerId: 'cust-1', name: '王小明', gender: '男', birthday: '1980-01-15', phone: '0911-111-111', status: 'A', relations: [], relationIds: [], visits: [] },
    { id: '王小明-2', customerId: 'cust-2', name: '王小明', gender: '女', birthday: '1990-02-20', phone: '0922-222-222', status: 'B', relations: [], relationIds: [], visits: [] },
    { id: '王先生', customerId: 'cust-3', name: '王先生', gender: '男', birthday: '1970-03-03', phone: '0933-333-333', status: 'C', relations: [], relationIds: [], visits: [] },
  ];
  const caseFirst = { id: 'c1', title: '王小明｜醫療險', customer: '王小明', customerId: 'cust-1', customerFileId: '王小明', events: [] };
  const caseSecond = { id: 'c2', title: '王小明｜儲蓄險', customer: '王小明', customerId: 'cust-2', customerFileId: '王小明-2', events: [] };
  const caseLegacy = { id: 'c3', title: '王小明｜舊案件', customer: '王小明', events: [] };
  const caseStemOnly = { id: 'c4', title: '王小明｜檔名綁定', customer: '王小明', customerFileId: '王小明-2', events: [] };
  assert.equal(internals.findCustomerForCase(dupCustomers, caseFirst), dupCustomers[0]);
  assert.equal(internals.findCustomerForCase(dupCustomers, caseSecond), dupCustomers[1]);
  assert.equal(internals.findCustomerForCase(dupCustomers, caseStemOnly), dupCustomers[1]);
  assert.equal(internals.findCustomerForCase(dupCustomers, caseLegacy), dupCustomers[0]);
  assert.equal(internals.findCustomerForCase(dupCustomers, null), null);
  assert.equal(internals.findCustomerForCase(null, caseFirst), null);
  assert.deepEqual(internals.casesForCustomer([caseFirst, caseSecond, caseLegacy], dupCustomers[0]).map(item => item.id), ['c1', 'c3']);
  assert.deepEqual(internals.casesForCustomer([caseFirst, caseSecond, caseLegacy], dupCustomers[1]).map(item => item.id), ['c2', 'c3']);
  assert.deepEqual(internals.casesForCustomer([caseFirst, caseSecond, caseStemOnly], dupCustomers[1]).map(item => item.id), ['c2', 'c4']);
  assert.deepEqual(internals.casesForCustomer([caseFirst, caseSecond, caseStemOnly], dupCustomers[0]).map(item => item.id), ['c1']);
  const dupSet = internals.duplicateCustomerNames(dupCustomers);
  assert.equal(dupSet.has('王小明'), true);
  assert.equal(dupSet.has('王先生'), false);
  assert.equal(dupSet.size, 1);
  assert.equal(internals.customerDisambigMeta(dupCustomers[0]), '男 · 1980-01 · 0911-111-111 · A');
  assert.equal(internals.customerOptionLabel(dupCustomers[0], dupSet), '王小明（男 · 1980-01 · 0911-111-111）');
  assert.equal(internals.customerOptionLabel(dupCustomers[2], dupSet), '王先生');
  assert.equal(internals.customerOptionLabel(dupCustomers[0], new Set()), '王小明');
  // CustomerCombobox shows disambiguated label and option meta for duplicate names.
  const comboHtml = renderNode(h(internals.CustomerCombobox, {
    customers: dupCustomers, value: '王小明', valueId: '王小明-2', onChange: () => {}, onSelectCustomer: () => {},
    t, inputId: 'lv-test-customer',
  }));
  assert.ok(comboHtml.includes('value="王小明（女 · 1990-02 · 0922-222-222）"'), 'selected duplicate label is disambiguated in the input');
  // NewCaseDialog defaults to first customer id and submits customerId + customerFileId.
  const source = readSource();
  const newCaseStart = source.indexOf('function NewCaseDialog(');
  const newCaseEnd = source.indexOf('function EditCaseDialog(');
  const newCase = source.slice(newCaseStart, newCaseEnd);
  assert.match(newCase, /const initialCustomerId = safeCustomers\.length \? safeCustomers\[0\]\.id : '';/);
  assert.match(newCase, /customer: chosenCustomer\.name, customerId: chosenCustomer\.customerId \|\| '', customerFileId: chosenCustomer\.id,/);
  assert.match(newCase, /valueId: customerFileId,/);
  assert.match(newCase, /onSelectCustomer: \(item\) => \{ setCustomerFileId\(item \? item\.id : ''\); \}/);
  const editStart = source.indexOf('function EditCaseDialog(');
  const editEnd = source.indexOf('function CustomerDialog(');
  const editCase = source.slice(editStart, editEnd);
  assert.match(editCase, /const matchedCustomer = findCustomerForCase\(safeCustomers, item\);/);
  assert.match(editCase, /const initialCustomerId = matchedCustomer \? matchedCustomer\.id : \(safeCustomers\.length \? safeCustomers\[0\]\.id : ''\);/);
  assert.match(editCase, /customer: chosenCustomer\.name, customerId: chosenCustomer\.customerId \|\| '', customerFileId: chosenCustomer\.id,/);
  assert.match(editCase, /valueId: customerFileId,/);
  // 案件編號 stays; 保單號 is not used by cases at all.
  assert.match(newCase, /t\('cases\.caseNumberLabel'\)/);
  assert.match(newCase, /t\('cases\.caseNumberPlaceholder'\)/);
  assert.match(newCase, /t\('cases\.caseNumberHint'\)/);
  assert.equal(newCase.includes('policyNumber'), false, 'NewCaseDialog must not handle 保單號');
  assert.equal(newCase.includes('保單號'), false, 'NewCaseDialog must not reference 保單號');
  assert.match(editCase, /t\('cases\.caseNumberLabel'\)/);
  assert.match(editCase, /t\('cases\.caseNumberPlaceholder'\)/);
  assert.match(editCase, /t\('cases\.caseNumberHint'\)/);
  assert.equal(editCase.includes('policyNumber'), false, 'EditCaseDialog must not handle 保單號');
  assert.equal(editCase.includes('保單號'), false, 'EditCaseDialog must not reference 保單號');
  // Workbench resolves CaseDialog customer by ID-aware helper.
  assert.match(source, /customer: findCustomerForCase\(customers, openCase\),/);
  assert.equal(source.includes("customers.find(item => String(item.name || '').trim() === String(openCase.customer || '').trim())"), false);
  // CustomerDialog relations use relationIds/relationRefs and pass excludeIds.
  const customerStart = source.indexOf('function CustomerDialog(');
  const customerEnd = source.indexOf('function Toast(');
  const customerDialog = source.slice(customerStart, customerEnd);
  assert.match(customerDialog, /customer && Array\.isArray\(customer\.relationIds\) && customer\.relationIds\.length\s*\?\s*customer\.relationIds\.slice\(\)\s*:\s*\(customer && Array\.isArray\(customer\.relations\) \? customer\.relations\.slice\(\) : \[\]\)/);
  assert.match(customerDialog, /excludeIds: editing && customer \? \[customer\.id\] : \[\],/);
  assert.match(customerDialog, /Array\.isArray\(customer\.relationRefs\) && customer\.relationRefs\.length/);
  assert.match(customerDialog, /ref\.customerId && item\.customerId === ref\.customerId\) \|\| \(ref\.id && item\.id === ref\.id/);
  assert.match(customerDialog, /onClick: \(\) => guard\.request\(\(\) => onOpenCustomer\(target\.id\)\)/);
  assert.match(customerDialog, /duplicateNames\.has\(target\.name\)/);
  assert.match(customerDialog, /aria-label': targetTier \? fill\(t\('customers\.relationPillAria'\), \{ name: openName, tier: targetTier \}\) : openName/);
  // CustomerMultiCombobox tracks selected ids, excludes by excludeIds and disambiguates chips/options.
  const multiStart = source.indexOf('function CustomerMultiCombobox(');
  const multiEnd = source.indexOf('function CaseCombobox(');
  const multi = source.slice(multiStart, multiEnd);
  assert.match(multi, /const hasExcludeIds = Array\.isArray\(excludeIds\) && excludeIds\.length > 0;/);
  assert.match(multi, /const matchesSelectedKey = \(item, key\) => item\.id === key \|\| \(item\.customerId && item\.customerId === key\) \|\| item\.name === key;/);
  assert.match(multi, /const keyValue = item\.id \|\| item\.name;/);
  assert.match(multi, /const label = item \? customerOptionLabel\(item, dupSet\) : key;/);
  assert.match(multi, /const meta = customerDisambigMeta\(item\);/);
  const chipsHtml = renderNode(h(internals.CustomerMultiCombobox, {
    customers: dupCustomers, value: ['王小明-2'], onChange: () => {}, t, inputId: 'lv-test-relations',
  }));
  assert.ok(chipsHtml.includes('王小明（女 · 1990-02 · 0922-222-222）'));
  // CustomerDialog hero resolves relationRefs by id even with duplicate names.
  const relationOwner = {
    id: 'owner', customerId: 'cust-owner', name: '王太太', gender: '女', birthday: '1985-05-05', phone: '0955-555-555', status: 'A',
    relations: ['王小明'], relationIds: ['王小明-2'],
    relationRefs: [{ id: '王小明-2', customerId: 'cust-2', name: '王小明' }],
    visits: [],
  };
  const dialogHtml = renderNode(h(internals.CustomerDialog, {
    customer: relationOwner, linkedCases: [], customers: dupCustomers.concat([relationOwner]),
    tagOptions: [], t, lang: 'zh-TW', today: '2026-12-29',
    onClose: () => {}, onSave: () => {}, onAddVisit: () => {}, onUpdateVisit: () => {}, onDeleteVisit: () => {}, onDeleteCustomer: () => {},
    onOpenCase: () => {}, onOpenCustomer: () => {}, onDeleteTag: () => {},
  }));
  const relStart = dialogHtml.indexOf('lv-customer-hero-relations');
  const relSeg = dialogHtml.slice(relStart, dialogHtml.indexOf('lv-customer-action-row', relStart));
  assert.ok(relSeg.includes('lv-relation-pill'));
  assert.ok(relSeg.includes('王小明'));
  assert.ok(relSeg.includes('0922-222-222'), 'duplicate name relation shows compact disambig hint in title/aria');
});

test('stored per-page view modes, calendar-only stats and collapsible todo panel work', () => {
  const { internals, t, h, windowStub } = loadRenderHarness();
  const { snapshot } = buildFixtures();
  const storage = windowStub.localStorage;
  assert.equal(internals.showStatsForPage('calendar'), true);
  assert.equal(internals.showStatsForPage('cases'), false);
  assert.equal(internals.showStatsForPage('todos'), false);
  assert.equal(internals.showStatsForPage('customers'), false);
  assert.equal(internals.readStoredViewMode('cases'), 'cards');
  assert.equal(internals.readStoredViewMode('todos', 'list'), 'list');
  internals.writeStoredViewMode('cases', 'list');
  assert.equal(internals.readStoredViewMode('cases'), 'list');
  assert.equal(storage.getItem('dsh.lifevault.applehig.viewMode.cases'), 'list');
  assert.equal(internals.readStoredViewMode('todos'), 'cards');
  internals.writeStoredViewMode('todos', 'list');
  assert.equal(storage.getItem('dsh.lifevault.applehig.viewMode.todos'), 'list');
  internals.writeStoredViewMode('customers', 'list');
  assert.equal(storage.getItem('dsh.lifevault.applehig.viewMode.customers'), 'list');
  assert.equal(internals.readStoredViewMode('cases'), 'list', 'cases mode remains independent of todos/customers');
  storage.setItem('dsh.lifevault.applehig.viewMode.customers', 'weird');
  assert.equal(internals.readStoredViewMode('customers', 'cards'), 'cards');
  internals.writeStoredViewMode('customers', 'weird');
  assert.equal(storage.getItem('dsh.lifevault.applehig.viewMode.customers'), 'cards');
  // Workbench stats order + collapsible todo wiring.
  const source = readSource();
  const statsStart = source.indexOf("const stats = h('div', { className: 'lv-stats' }");
  const statsEnd = source.indexOf("const header = h('header'", statsStart);
  const statsSrc = source.slice(statsStart, statsEnd);
  const openIdx = statsSrc.indexOf("t('stats.open')");
  const nextIdx = statsSrc.indexOf("t('stats.next')");
  const todayIdx = statsSrc.indexOf("t('stats.today')");
  assert.ok(openIdx >= 0 && nextIdx > openIdx && todayIdx > nextIdx, 'stats order: open → next → today');
  assert.match(statsSrc, /onClick: toggleTodoPanel/);
  assert.match(statsSrc, /'aria-expanded': todoPanelOpen \? 'true' : 'false'/);
  assert.match(statsSrc, /'aria-controls': 'lv-todo-panel'/);
  assert.match(statsSrc, /lv-stat--amber lv-stat--action' \+ \(todoPanelOpen \? '' : ' is-collapsed'\)/);
  assert.match(statsSrc, /todoPanelOpen \? t\('stats\.collapseTodo'\) : t\('stats\.expandTodo'\)/);
  assert.match(statsSrc, /todoPanelOpen \? t\('stats\.collapseTodoAria'\) : t\('stats\.expandTodoAria'\)/);
  assert.match(source, /const \[todoPanelOpen, setTodoPanelOpen\] = useState/);
  assert.match(source, /localStorage\.getItem\('dsh\.lifevault\.applehig\.todoPanel'\) !== 'closed'/);
  assert.match(source, /localStorage\.setItem\('dsh\.lifevault\.applehig\.todoPanel', todoPanelOpen \? 'open' : 'closed'\)/);
  assert.match(source, /function toggleTodoPanel\(\) \{\s*setTodoPanelOpen\(open => !open\);\s*\}/);
  // CalendarPage shows/hides TodoPanel.
  const common = {
    snapshot, t, lang: 'zh-TW', view: 'month', weekStart: null, monthBusy: false,
    onChangeView: () => {}, onPrev: () => {}, onNext: () => {}, onToday: () => {},
    onOpenCase: () => {}, onOpenCustomer: () => {}, onOpenSelfEvent: () => {}, onOpenDay: () => {},
    busyTaskId: null, onToggleTask: () => {},
  };
  const openHtml = renderNode(h(internals.CalendarPage, Object.assign({}, common, { todoPanelOpen: true })));
  assert.ok(openHtml.includes('id="lv-todo-panel"'));
  assert.equal(openHtml.includes('is-todo-collapsed'), false);
  const closedHtml = renderNode(h(internals.CalendarPage, Object.assign({}, common, { todoPanelOpen: false })));
  assert.equal(closedHtml.includes('id="lv-todo-panel"'), false);
  assert.ok(closedHtml.includes('is-todo-collapsed'));
  assert.ok(closedHtml.includes('lv-month'));
  const defaultHtml = renderNode(h(internals.CalendarPage, common));
  assert.ok(defaultHtml.includes('id="lv-todo-panel"'));
  const css = readCss();
  assert.match(css, /\.lv-page \.lv-month-layout\.is-todo-collapsed \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.lv-stat-go \{ display: inline-flex; align-items: center; gap: 3px; margin-left: auto; color: var\(--lv-text-2\); font-size: var\(--lv-font-caption\); font-weight: var\(--lv-weight-medium\); \}/);
  assert.ok(css.lastIndexOf('.lv-month-layout.is-todo-collapsed') > css.lastIndexOf('@container workbench (max-width: 520px)'), 'collapse rule comes after container query overrides');
});

test('case schedule sorting puts upcoming first, then closest past, then undated, then closed', () => {
  const { internals, t, h } = loadRenderHarness();
  const today = '2026-12-30';
  const makeCase = (id, due, extra = {}) => Object.assign({
    id, title: id + '｜案件', customer: '客戶', caseNumber: '', tag: '', status: '待簽回',
    next: '下一步-' + id, due: due || '', completed: false, closed: false, allDay: true, startTime: '', endTime: '',
    events: [], history: [],
  }, extra);
  const cases = [
    makeCase('past-21', '2026-12-21'),
    makeCase('past-28', '2026-12-28'),
    makeCase('past-29', '2026-12-29'),
    makeCase('today-30', '2026-12-30'),
    makeCase('up-31', '2026-12-31'),
    makeCase('up-0101', '2027-01-01'),
    makeCase('up-0107', '2027-01-07'),
    makeCase('undated', ''),
    makeCase('closed', '2026-12-25', { status: '已結案', closed: true }),
  ];
  const sorted = internals.sortCasesByProximity(cases, today);
  assert.deepEqual(Array.from(sorted).map(item => item.id), [
    'today-30', 'up-31', 'up-0101', 'up-0107', 'past-29', 'past-28', 'past-21', 'undated', 'closed',
  ]);
  // Same-day tie-breaker: earlier startTime first, then title.
  const sameDay = [
    makeCase('late-b', '2026-12-31', { startTime: '09:00', title: 'B案件' }),
    makeCase('early-z', '2026-12-31', { startTime: '08:00', title: 'Z案件' }),
    makeCase('late-a', '2026-12-31', { startTime: '09:00', title: 'A案件' }),
  ];
  assert.deepEqual(Array.from(internals.sortCasesByProximity(sameDay, today)).map(item => item.id), ['early-z', 'late-a', 'late-b']);
  // Multi-event case with both past and upcoming events picks the upcoming event.
  const mixed = makeCase('mixed', '2026-12-20', {
    events: [
      { id: 'e-past', next: '過去行程', due: '2026-12-22', completed: false, allDay: true },
      { id: 'e-up', next: '未來行程', due: '2026-12-31', completed: false, allDay: true },
    ],
  });
  const mixedSchedule = internals.caseNextSchedule(mixed, today);
  assert.equal(mixedSchedule.date, '2026-12-31');
  assert.equal(mixedSchedule.next, '未來行程');
  assert.deepEqual(Array.from(internals.sortCasesByProximity([makeCase('past-29', '2026-12-29'), mixed, makeCase('undated', '')], today)).map(item => item.id), ['mixed', 'past-29', 'undated']);
  // Multi-event case with only past events uses the closest past date.
  const onlyPast = makeCase('only-past', '2026-12-01', {
    events: [
      { id: 'e-a', next: '較早', due: '2026-12-20', completed: false, allDay: true },
      { id: 'e-b', next: '較近', due: '2026-12-29', completed: false, allDay: true },
    ],
  });
  const pastSchedule = internals.caseNextSchedule(onlyPast, today);
  assert.equal(pastSchedule.date, '2026-12-29');
  assert.equal(pastSchedule.next, '較近');
  // linkedCaseMeta follows the same upcoming-first schedule.
  assert.match(internals.linkedCaseMeta(mixed, t, 'zh-TW', today), /下一個行程/);
  assert.ok(internals.linkedCaseMeta(mixed, t, 'zh-TW', today).includes('12/31'));
  // CaseCard / CaseListRow render the sorted schedule date and goal for multi-event cases.
  const noop = () => Promise.resolve({ ok: true });
  const cardHtml = renderNode(h(internals.CaseCard, { item: mixed, t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
  assert.ok(cardHtml.includes('12/31'));
  assert.ok(cardHtml.includes('未來行程'));
  assert.equal(cardHtml.includes('12/20'), false);
  const rowHtml = renderNode(h(internals.CaseListRow, { item: mixed, t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
  assert.ok(rowHtml.includes('12/31'));
  assert.ok(rowHtml.includes('未來行程'));
  // CaseCard / CaseListRow aria-labels never include legacy stage status text.
  assert.match(cardHtml, /aria-label="[^"]*"/);
  assert.equal(cardHtml.includes('待簽回'), false, 'CaseCard must not render legacy stage status');
  assert.equal(rowHtml.includes('待簽回'), false, 'CaseListRow must not render legacy stage status');
  for (const legacyStatus of ['待體檢', '待補件', '待簽回', '洽談中', '送件中', '審核中']) {
    const legacyCard = renderNode(h(internals.CaseCard, { item: Object.assign({}, mixed, { status: legacyStatus }), t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
    const legacyRow = renderNode(h(internals.CaseListRow, { item: Object.assign({}, mixed, { status: legacyStatus }), t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
    assert.equal(legacyCard.includes(legacyStatus), false, 'CaseCard aria-label must not include ' + legacyStatus);
    assert.equal(legacyRow.includes(legacyStatus), false, 'CaseListRow aria-label must not include ' + legacyStatus);
  }
  const closedCardHtml = renderNode(h(internals.CaseCard, { item: makeCase('closed-card', '2026-12-25', { status: '待簽回', closed: true }), t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
  assert.ok(closedCardHtml.includes('lv-status is-closed'), 'closed CaseCard keeps the 已結案 badge');
  assert.ok(closedCardHtml.includes('已結案'));
  assert.equal(closedCardHtml.includes('待簽回'), false, 'closed CaseCard ignores legacy stage status');
  const closedRowHtml = renderNode(h(internals.CaseListRow, { item: makeCase('closed-row', '2026-12-25', { status: '待簽回', closed: true }), t, lang: 'zh-TW', today, onOpen: noop, onHold: noop }));
  assert.ok(closedRowHtml.includes('lv-status is-closed'), 'closed CaseListRow keeps the 已結案 badge');
  assert.equal(closedRowHtml.includes('待簽回'), false, 'closed CaseListRow ignores legacy stage status');
  // CasesSection renders cards in the exact sorted DOM order.
  const sectionHtml = renderNode(h(internals.CasesSection, {
    cases, statusOrder: ['待簽回', '已結案'], t, lang: 'zh-TW', today,
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  const order = Array.from(sectionHtml.matchAll(/data-flip-id="([^"]+)"/g)).map(match => match[1]);
  assert.deepEqual(order, ['today-30', 'up-31', 'up-0101', 'up-0107', 'past-29', 'past-28', 'past-21', 'undated', 'closed']);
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
      { id: 'h2', date: '2026-12-26', title: '完成保單簽回', bullets: ['完成：簽回要保書'], completed: true },
    ],
  };
  const customerItem = {
    id: 'customer-zhang',
    name: '張先生',
    gender: '男',
    birthday: '1978-06-15',
    address: '台北市大安區信義路四段 128 號 7 樓',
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

test('render smoke: case dialog shows progress log, hero case number, customer link and no legacy details', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem, otherCustomer, snapshot } = buildFixtures();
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
  for (const text of ['案件詳情', '張先生｜儲蓄險', '#CASE-001', '張先生', '回覆核保照會', '新增下一步', '編輯案件', '結案', '刪除案件', '進度紀錄', '拜訪客戶', '簽回要保書']) {
    assert.ok(html.includes(text), 'case dialog should render: ' + text);
  }
  for (const removed of ['基本資料', '保額', '100 萬', 'lv-details-list', 'lv-details-row', 'detailsSection', 'lv-source-note', '資料來自 Obsidian Vault', 'Markdown']) {
    assert.equal(html.includes(removed), false, 'case dialog should not render: ' + removed);
  }
  // Legacy stage status pills are gone: the open case renders no lv-status pill at all.
  assert.equal(html.includes('待簽回'), false, 'open CaseDialog must not render legacy stage status');
  assert.equal(html.includes('lv-status'), false, 'open CaseDialog renders no legacy stage status pill');
  assert.equal(/<span class="lv-status/.test(html), false, 'hero pills carry no lv-status span for open cases');
  assert.ok(html.includes('lv-case-hero-pills'), 'hero pills still render for tag + caseNumber');
  assert.ok(html.includes('lv-tag-chip'));
  assert.equal(html.includes('活動與時程'), false, '活動與時程 section must be removed');
  assert.equal(html.includes('lv-case-events-title'), false);
  assert.equal(html.includes('完成本次活動'), false, 'green complete CTA should be removed from CaseDialog');
  assert.equal(html.includes('lv-btn-cta-green'), false);
  assert.equal(html.includes('lv-next-callout'), false, 'blue next-step callout should be removed');
  assert.equal(html.includes('lv-linked-customer-btn'), false, 'standalone customer block should be removed');
  assert.equal(html.includes('lv-history-record-check'), false, 'timeline checkmarks should be removed');
  assert.equal(html.includes('lv-history-meta'), false, 'pure progress records should not render due meta');
  assert.equal(html.includes('逾期'), false, 'CaseDialog timeline should not render overdue countdown text');
  assert.ok(html.includes('lv-hero-customer-btn'), 'hero should contain the right-side customer jump button');
  const heroIdx = html.indexOf('lv-case-hero');
  const heroCustomerIdx = html.indexOf('lv-hero-customer-btn');
  const heroEndIdx = html.indexOf('lv-case-action-grid');
  assert.ok(heroIdx >= 0 && heroCustomerIdx > heroIdx && heroCustomerIdx < heroEndIdx, 'customer button should sit inside the hero card');
  assert.ok(html.includes('<span>張先生</span>'), 'hero customer button should show the customer name');
  // Body order: hero → closed → actions → history, with no trailing details section or source note.
  const renderHeroIdx = html.indexOf('lv-case-hero');
  const renderActionIdx = html.indexOf('lv-case-action-grid');
  const renderHistoryIdx = html.indexOf('lv-history-section');
  assert.ok(renderHeroIdx >= 0 && renderActionIdx > renderHeroIdx && renderHistoryIdx > renderActionIdx, 'CaseDialog body order should be hero → actions → history');
  assert.ok(html.indexOf('進度紀錄') > renderActionIdx, '進度紀錄 renders below the action bar');
  const renderTail = html.slice(renderHistoryIdx);
  assert.equal(renderTail.includes('lv-details-list'), false, 'no details list after history');
  assert.equal(renderTail.includes('lv-source-note'), false, 'no source note after history');
  assert.equal(html.includes('lv-case-hero-title-row'), false, 'hero title row wrapper is removed');
  assert.equal(html.includes('lv-case-policy-num'), false, 'policy number chip is removed');
  assert.equal(html.includes('保單號'), false, 'CaseDialog never renders 保單號');
  assert.ok(html.includes('#CASE-001'), '案件編號 pill still renders in the hero pills');
  assert.ok(html.includes('lv-case-number'));
  assert.ok(html.includes('lv-case-action-grid'));
  // 新增下一步 appears only once, in the 進度紀錄 header, never in the top action bar.
  const actionBarStart = html.indexOf('lv-case-action-grid');
  const historyHeaderStart = html.indexOf('進度紀錄');
  assert.ok(historyHeaderStart > 0 && html.indexOf('新增下一步') > historyHeaderStart, '+ 新增下一步 should live in the 進度紀錄 header');
  assert.equal(html.slice(actionBarStart, historyHeaderStart).includes('新增下一步'), false, 'top action bar must not duplicate 新增下一步');
  assert.equal(html.includes('is-selected'), false, 'timeline entries should render uniformly without selected tint');
  assert.equal(html.includes('lv-due is-overdue'), false);
  assert.equal(html.includes('lv-event-check'), false);
  // Add mode renders the dual-sync checkbox plus a cancel button.
  const addTree = h(internals.CaseDialog, {
    item: caseItem, occurrenceId: null, customer: customerItem, t, lang: 'zh-TW', today,
    calendarDates: snapshot.days.map(day => day.date), initialFormMode: 'add',
    onClose: noop, onSave: noop, onSaveHistoryRecord: noop, onDeleteCaseEvent: noop, onDeleteHistoryRecord: noop,
    onCloseCase: noop, onReopenCase: noop, onViewCalendar: noop, onOpenCustomer: noop,
    onCompleteCase: noop, onUncompleteCase: noop, onToggleHistoryRecord: noop, onDeleteCase: noop,
    onUpdateDetails: noop, onEditCase: noop,
  });
  const addHtml = renderNode(addTree);
  assert.ok(addHtml.includes('同時寫入客戶「張先生」的拜訪紀錄'), 'add form should render the dual-sync checkbox');
  assert.ok(addHtml.includes('lv-sync-check'));
  assert.ok(addHtml.includes('取消'), 'progress edit form should include a cancel button');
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
  assert.ok(closedHtml.includes('lv-case-action-grid'));
  assert.equal(closedHtml.includes('lv-case-action-grid is-closed'), false);
  assert.equal(closedHtml.includes('lv-btn-cta-green'), false);
  assert.ok(closedHtml.includes('lv-status is-closed'), 'closed case renders the 已結案 pill in the hero');
  assert.ok(closedHtml.includes('>已結案<'), 'closed pill text is 已結案');
  assert.equal(closedHtml.includes('待簽回'), false, 'closed case never renders legacy stage status');
  // 保單號 is not used by cases at all — even legacy data carrying one is ignored.
  const legacyCaseProps = {
    occurrenceId: null, customer: customerItem, t, lang: 'zh-TW', today,
    calendarDates: snapshot.days.map(day => day.date),
    onClose: noop, onSave: noop, onSaveHistoryRecord: noop, onDeleteCaseEvent: noop, onDeleteHistoryRecord: noop,
    onCloseCase: noop, onReopenCase: noop, onViewCalendar: noop, onOpenCustomer: noop,
    onCompleteCase: noop, onUncompleteCase: noop, onToggleHistoryRecord: noop, onDeleteCase: noop,
    onUpdateDetails: noop, onEditCase: noop,
  };
  const legacyPolicyHtml = renderNode(h(internals.CaseDialog, Object.assign({
    item: Object.assign({}, caseItem, { policyNumber: 'DEMO-0001', details: caseItem.details.concat([{ label: '保單號', value: 'LEGACY-9' }]) }),
  }, legacyCaseProps)));
  assert.equal(legacyPolicyHtml.includes('保單號'), false, 'CaseDialog ignores 保單號 on the item and in legacy details');
  assert.equal(legacyPolicyHtml.includes('DEMO-0001'), false, 'item.policyNumber is never rendered');
  assert.equal(legacyPolicyHtml.includes('LEGACY-9'), false, 'legacy 保單號 detail row is not rendered');
  assert.equal(legacyPolicyHtml.includes('lv-case-policy-num'), false);
  assert.equal(legacyPolicyHtml.includes('lv-case-hero-title-row'), false);
  assert.equal(legacyPolicyHtml.includes('lv-details-list'), false, 'legacy details are no longer listed as a section');
  assert.ok(legacyPolicyHtml.includes('#CASE-001'), '案件編號 pill remains in the hero');
  // Legacy stage statuses never render in the hero, even when carried on the item.
  for (const legacyStatus of ['待體檢', '待補件', '待簽回', '洽談中', '送件中', '審核中', '進行中']) {
    const openStatusHtml = renderNode(h(internals.CaseDialog, Object.assign({
      item: Object.assign({}, caseItem, { status: legacyStatus }),
    }, legacyCaseProps)));
    assert.equal(openStatusHtml.includes(legacyStatus), false, 'CaseDialog must not render legacy stage status: ' + legacyStatus);
    assert.equal(openStatusHtml.includes('lv-status'), false, 'open CaseDialog renders no lv-status pill for: ' + legacyStatus);
  }
  // Hero pills container is omitted entirely when open with no tag and no caseNumber.
  const bareOpenHtml = renderNode(h(internals.CaseDialog, Object.assign({
    item: Object.assign({}, caseItem, { status: '待簽回', tag: '', caseNumber: '' }),
  }, legacyCaseProps)));
  assert.equal(bareOpenHtml.includes('待簽回'), false, 'legacy stage status is ignored on bare open cases');
  assert.equal(bareOpenHtml.includes('lv-case-hero-pills'), false, 'no empty hero pills container renders for bare open cases');
  assert.equal(bareOpenHtml.includes('lv-status'), false);
  // NewCaseDialog and EditCaseDialog expose only 案件編號, never 保單號.
  const newCaseHtml = renderNode(h(internals.NewCaseDialog, {
    customers: [customerItem, otherCustomer], tagOptions: [], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onBack: noop, onGoCustomers: noop, onDeleteTag: noop,
  }));
  assert.ok(newCaseHtml.includes('案件編號（選填）'), 'new case dialog renders 案件編號（選填）');
  assert.equal(newCaseHtml.includes('保單號'), false, 'new case dialog must not render 保單號');
  const editCaseHtml = renderNode(h(internals.EditCaseDialog, {
    item: caseItem, customers: [customerItem, otherCustomer], tagOptions: [],
    t, lang: 'zh-TW', onClose: noop, onSave: noop, onDeleteTag: noop,
  }));
  assert.ok(editCaseHtml.includes('案件編號（選填）'), 'edit case dialog renders 案件編號（選填）');
  assert.equal(editCaseHtml.includes('保單號'), false, 'edit case dialog must not render 保單號');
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
  for (const text of ['客戶詳情', '關閉', '編輯客戶', '刪除客戶', '張先生', '男', '生日 1978/06/15 · 保險年齡 49 歲', '0912-345-678', '台北市大安區信義路四段 128 號 7 樓', 'zhang@example.com', '電話', '地址', 'Email', '儲蓄險', '家庭關係', '王先生', '關聯案件', '備註', '偏好穩健型商品', '拜訪紀錄', '第一次拜訪', '編輯', '新增拜訪紀錄']) {
    assert.ok(html.includes(text), 'customer dialog should render: ' + text);
  }
  assert.ok(html.includes('lv-relation-pill'));
  assert.ok(html.includes('lv-tier--c'), 'relation pill should show target tier badge');
  assert.ok(html.includes('lv-status lv-tier lv-tier--b'), 'customer hero keeps the A–D tier badge');
  assert.ok(html.includes('lv-customer-hero'));
  assert.ok(html.includes('lv-customer-action-row'), 'view mode should render the edit/delete action row below hero');
  assert.ok(html.includes('lv-customer-hero-meta'), 'contact strip should be integrated in hero');
  assert.ok(html.includes('lv-customer-hero-relations'), '家庭關係 strip should be integrated in hero');
  assert.ok(html.includes('lv-customer-hero-tags'), 'tags should be integrated in hero');
  assert.ok(html.includes('lv-customer-hero-name-row'));
  assert.ok(html.includes('lv-gender-pill'));
  assert.ok(html.includes('lv-customer-hero-age'));
  const nameRowStart = html.indexOf('lv-customer-hero-name-row');
  const nameRowEnd = html.indexOf('lv-case-hero-pills', nameRowStart);
  const nameRow = html.slice(nameRowStart, nameRowEnd);
  assert.ok(nameRow.includes('張先生') && nameRow.includes('lv-gender-pill') && nameRow.includes('男'), 'gender pill sits beside customer name');
  const metaStart = html.indexOf('lv-customer-hero-meta');
  const metaEnd = html.indexOf('lv-customer-hero-relations', metaStart);
  const meta = html.slice(metaStart, metaEnd);
  assert.ok(meta.indexOf('電話') >= 0 && meta.indexOf('電話') < meta.indexOf('Email') && meta.indexOf('Email') < meta.indexOf('地址'), 'contact strip order must be 電話 → Email → 地址');
  assert.ok(meta.includes('lv-customer-hero-address'));
  assert.ok(html.indexOf('生日 1978/06/15 · 保險年齡 49 歲') > html.indexOf('lv-customer-hero') && html.indexOf('生日 1978/06/15 · 保險年齡 49 歲') < html.indexOf('lv-customer-action-row'), 'birthday + insurance age sits inside hero');
  const heroIdx = html.indexOf('lv-customer-hero');
  const actionIdx = html.indexOf('lv-customer-action-row');
  const visitsIdx = html.indexOf('lv-visit-section');
  const linkedHeadingIdx = html.indexOf('lv-collapse-heading');
  const notesIdx = html.indexOf('lv-customer-notes-title');
  assert.ok(heroIdx >= 0 && actionIdx > heroIdx && visitsIdx > actionIdx && linkedHeadingIdx > visitsIdx && notesIdx > linkedHeadingIdx, 'view order: hero → action row → visits → linked cases → notes');
  assert.ok(html.indexOf('0912-345-678') > heroIdx && html.indexOf('0912-345-678') < actionIdx, 'phone sits inside hero above action row');
  assert.ok(html.indexOf('家庭關係') > heroIdx && html.indexOf('家庭關係') < actionIdx, '家庭關係 sits inside hero above action row');
  assert.ok(html.indexOf('儲蓄險') > heroIdx && html.indexOf('儲蓄險') < actionIdx, 'tags sit inside hero above action row');
  assert.equal(html.includes('lv-customer-contact-title'), false);
  assert.equal(html.includes('lv-customer-tags-title'), false);
  assert.equal(html.includes('lv-customer-relations-title'), false);
  // 關聯案件 is collapsed by default: toggle heading shows count + 展開, panel content is absent.
  assert.ok(html.includes('lv-collapse-toggle'));
  assert.ok(html.includes('aria-expanded="false"'));
  assert.ok(html.includes('aria-controls="lv-linked-cases-panel"'));
  assert.ok(html.includes('展開'));
  assert.ok(html.includes('關聯案件'));
  assert.ok(html.includes('lv-collapse-state'));
  assert.equal(html.includes('id="lv-linked-cases-panel"'), false, 'collapsed panel should not render its body id');
  assert.equal(html.includes('下一個行程'), false, 'collapsed linked cases should not render linked case rows');
  assert.equal(html.includes('逾期'), false, 'linked cases must not render overdue countdown text');
  // Empty contact values render explicit placeholders.
  const emptyHtml = renderNode(h(internals.CustomerDialog, {
    customer: otherCustomer, linkedCases: [], customers: [customerItem, otherCustomer],
    tagOptions: [], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(emptyHtml.includes('尚未填寫'));
  assert.equal(emptyHtml.includes('這位客戶目前沒有關聯案件。'), false, 'collapsed linked cases hides the empty message until expanded');
  assert.ok(emptyHtml.includes('尚未建立家庭關係'));
  // Case-synced visits show the compact 案件行程 badge.
  const linkedVisitCustomer = Object.assign({}, customerItem, {
    visits: [
      { id: 'v-case', date: today, title: '回覆核保照會', bullets: [], binding: 'case', eventId: 'ev1' },
      { id: 'v-manual', date: '2026-12-20', title: '第一次拜訪', bullets: ['討論需求'] },
    ],
  });
  const linkedVisitHtml = renderNode(h(internals.CustomerDialog, {
    customer: linkedVisitCustomer, linkedCases: [caseItem], customers: [customerItem, otherCustomer],
    tagOptions: ['儲蓄險', '家庭'], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(linkedVisitHtml.includes('案件行程'), 'binding=case visit should show the case badge');
  assert.ok(linkedVisitHtml.includes('lv-visit-badge'));
  // Manual age fallback when birthday is empty.
  const manualAgeCustomer = Object.assign({}, customerItem, { birthday: '', age: 45 });
  const manualAgeHtml = renderNode(h(internals.CustomerDialog, {
    customer: manualAgeCustomer, linkedCases: [], customers: [manualAgeCustomer, otherCustomer],
    tagOptions: ['儲蓄險'], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(manualAgeHtml.includes('年齡 45 歲'), 'manual age fallback renders when birthday is empty');
  assert.equal(manualAgeHtml.includes('保險年齡'), false);
  // Birthday takes priority over a supplied manual age.
  const priorityCustomer = Object.assign({}, customerItem, { birthday: '1978-06-15', age: 99 });
  const priorityHtml = renderNode(h(internals.CustomerDialog, {
    customer: priorityCustomer, linkedCases: [], customers: [priorityCustomer, otherCustomer],
    tagOptions: ['儲蓄險'], t, lang: 'zh-TW', today,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(priorityHtml.includes('生日 1978/06/15 · 保險年齡 49 歲'));
  assert.equal(priorityHtml.includes('年齡 99 歲'), false, 'birthday wins over manual age');
  // Edit mode renders the new fields in order plus the live insurance-age hint.
  const editHtml = renderNode(h(internals.CustomerDialog, {
    customer: customerItem, linkedCases: [caseItem], customers: [customerItem, otherCustomer],
    tagOptions: ['儲蓄險', '家庭'], t, lang: 'zh-TW', today, startEditing: true,
    onClose: noop, onSave: noop, onAddVisit: noop, onUpdateVisit: noop, onDeleteVisit: noop,
    onDeleteCustomer: noop, onOpenCase: noop, onOpenCustomer: noop, onDeleteTag: noop,
  }));
  for (const text of ['編輯客戶', '性別', '生日（選填）', '年齡（選填）', '電話', '地址', 'Email', '已填生日，優先以生日推算保險年齡（目前：49 歲）']) {
    assert.ok(editHtml.includes(text), 'edit mode should render: ' + text);
  }
  assert.equal(editHtml.includes('lv-form-row--phone-addr'), false);
  const editGenderIdx = editHtml.indexOf('性別');
  const editBirthdayIdx = editHtml.indexOf('生日（選填）');
  const editAgeIdx = editHtml.indexOf('年齡（選填）');
  const editPhoneIdx = editHtml.indexOf('電話');
  const editAddrIdx = editHtml.indexOf('地址');
  const editEmailIdx = editHtml.indexOf('Email');
  assert.ok(editGenderIdx >= 0 && editBirthdayIdx > editGenderIdx && editAgeIdx > editBirthdayIdx && editPhoneIdx > editAgeIdx && editEmailIdx > editPhoneIdx && editAddrIdx > editEmailIdx, 'edit fields should follow gender → birthday → age → phone → email → address');
});

test('render smoke: customer search highlights names, swaps matched address and promotes matched tags', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem } = buildFixtures();
  const noop = () => Promise.resolve({ ok: true });
  const css = readCss();
  const card = tokens => h(internals.CustomerCard, { item: customerItem, cases: [caseItem], t, lang: 'zh-TW', today, onOpen: noop, onHold: noop, searchTokens: tokens });
  // Name match highlights inside .lv-case-name and keeps normal next-step body.
  const nameHtml = renderNode(card(['張']));
  const nameStart = nameHtml.indexOf('lv-case-name');
  const nameEnd = nameHtml.indexOf('lv-case-sub', nameStart);
  assert.ok(nameHtml.slice(nameStart, nameEnd).includes('<mark class="lv-search-mark">張</mark>'), 'name mark renders inside .lv-case-name');
  assert.ok(nameHtml.includes('lv-customer-next'));
  // Address match swaps .lv-customer-body content to the address hit strip.
  const addrHtml = renderNode(card(['台北']));
  assert.ok(addrHtml.includes('lv-customer-address-hit'));
  assert.ok(addrHtml.includes('lv-customer-address-label'));
  assert.ok(addrHtml.includes('<mark class="lv-search-mark">台北</mark>'));
  assert.equal(addrHtml.includes('lv-customer-next'), false);
  assert.equal(addrHtml.includes('尚未有案件'), false);
  assert.equal(addrHtml.includes('下一步'), false);
  // Multi-tag match highlights ALL matched tags and promotes them ahead of unmatched tags.
  const tagHtml = renderNode(card(['高資產', '家庭']));
  assert.ok((tagHtml.match(/lv-tag-chip is-search-match/g) || []).length >= 2);
  const tagStart = tagHtml.indexOf('lv-tag-chips');
  const tagSeg = tagHtml.slice(tagStart, tagHtml.indexOf('lv-status lv-tier', tagStart));
  assert.ok(tagSeg.indexOf('高資產') >= 0 && tagSeg.indexOf('高資產') < tagSeg.indexOf('儲蓄險'), 'matched tag is promoted ahead of unmatched tags');
  assert.ok(tagSeg.indexOf('家庭') < tagSeg.indexOf('儲蓄險'));
  // Empty tokens: no marks and normal next-step / closed body.
  const plainHtml = renderNode(card([]));
  assert.equal(plainHtml.includes('lv-search-mark'), false);
  assert.ok(plainHtml.includes('lv-customer-next'));
  // List row variant.
  const row = tokens => h(internals.CustomerListRow, { item: customerItem, cases: [caseItem], t, lang: 'zh-TW', today, onOpen: noop, onHold: noop, searchTokens: tokens });
  const rowName = renderNode(row(['張']));
  const titleStart = rowName.indexOf('lv-list-title');
  assert.ok(rowName.slice(titleStart, rowName.indexOf('lv-list-sub', titleStart)).includes('<mark class="lv-search-mark">張</mark>'));
  const rowAddr = renderNode(row(['台北']));
  assert.ok(rowAddr.includes('<mark class="lv-search-mark">台北</mark>'));
  assert.ok(rowAddr.includes('地址 台北市大安區信義路四段 128 號 7 樓'));
  assert.equal(rowAddr.includes('下一步'), false);
  assert.equal(rowAddr.includes('尚未有案件'), false);
  const rowTags = renderNode(row(['高資產', '家庭']));
  assert.ok((rowTags.match(/lv-tag-chip is-search-match/g) || []).length >= 2);
  const rowPlain = renderNode(row([]));
  assert.equal(rowPlain.includes('lv-search-mark'), false);
  assert.ok(rowPlain.includes('下一步'));
  // Highlight / token pill CSS uses semantic tokens only.
  assert.match(css, /--lv-highlight-bg: color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 26%, transparent\);/);
  assert.match(css, /--lv-highlight-border: color-mix\(in srgb, var\(--dsw-alias-state-warn-primary\) 58%, var\(--lv-border\)\);/);
  assert.match(css, /--lv-highlight-text: var\(--lv-text\);/);
  assert.match(css, /\.lv-search-mark \{[^}]*background: var\(--lv-highlight-bg\); color: var\(--lv-highlight-text\);/);
  assert.match(css, /\.lv-tag-chip\.is-search-match, \.lv-gender-pill\.is-search-match \{[^}]*background: var\(--lv-highlight-bg\); border-color: var\(--lv-highlight-border\); color: var\(--lv-highlight-text\);/);
  assert.match(css, /\.lv-customer-address-hit \{[^}]*color: var\(--lv-text\);/);
  assert.match(css, /\.lv-search-token-pill \{[^}]*background: var\(--lv-highlight-bg\); color: var\(--lv-highlight-text\);/);
  assert.match(css, /\.lv-search-token-remove \{[^}]*color: var\(--lv-text\);/);
});

test('render smoke: calendar, day agenda, todos, cases, customers, switch vault and setup views render', () => {
  const { internals, t, h } = loadRenderHarness();
  const { today, caseItem, customerItem, otherCustomer, routine, snapshot } = buildFixtures();
  const noop = () => Promise.resolve({ ok: true });
  const source = readSource();

  const calendarHtml = renderNode(h(internals.MonthCalendar, {
    snapshot, t, lang: 'zh-TW', view: 'month', weekStart: null, monthBusy: false,
    onChangeView: noop, onPrev: noop, onNext: noop, onToday: noop,
    onOpenCase: noop, onOpenCustomer: noop, onOpenSelfEvent: noop, onOpenDay: noop,
  }));
  for (const text of ['月檢視', '週檢視', '行程', '待辦', 'lv-legend-swatch--event', 'lv-legend-swatch--task', '2026 年 12 月', 'lv-view-seg-btn', 'lv-day-date', 'is-today']) {
    assert.ok(calendarHtml.includes(text), 'month calendar should render: ' + text);
  }
  assert.equal(calendarHtml.includes('待辦行程'), false, 'old single legend chip should be replaced');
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
  for (const text of ['待辦事項', '新增例行', '重新命名分類', '晨會', '08:30–09:00', '每天', '起始 2026年12月29日']) {
    assert.ok(todosHtml.includes(text), 'todos page should render: ' + text);
  }
  assert.equal(todosHtml.includes('lv-sec-sub'), false, 'Todos header should omit the subtitle');
  assert.ok(todosHtml.includes('lv-sec-lead'), 'Todos header keeps the title lead column');
  assert.equal(todosHtml.includes('共 1 項例行'), false);

  const casesHtml = renderNode(h(internals.CasesSection, {
    cases: [caseItem], statusOrder: snapshot.statusOrder, t, lang: 'zh-TW', today,
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  for (const text of ['案件管理', '新增案件', '張先生', '#CASE-001', '12/27', 'lv-due is-past']) {
    assert.ok(casesHtml.includes(text), 'cases page should render: ' + text);
  }
  assert.equal(casesHtml.includes('lv-sec-sub'), false, 'Cases header should omit the subtitle');
  assert.ok(casesHtml.includes('lv-sec-lead'), 'Cases header keeps the title lead column');
  assert.equal(casesHtml.includes('進行中 1 · 已結案 0'), false);
  assert.equal(casesHtml.includes('逾期'), false, 'cases page must not render overdue countdown text');
  assert.equal(casesHtml.includes('is-overdue'), false, 'cases page must not render overdue red styling');
  const casesSectionStart = source.indexOf('function CasesSection(');
  const casesSectionEnd = source.indexOf('function CustomerCard(', casesSectionStart);
  const casesSectionSource = source.slice(casesSectionStart, casesSectionEnd);
  assert.match(casesSectionSource, /searchMatches\(query, \[item\.title, item\.customer, item\.caseNumber, item\.tag\]\)/, 'CasesSection search stays on title, customer, caseNumber and tag');
  assert.equal(casesSectionSource.includes('policyNumber'), false, 'CasesSection search must not reference item.policyNumber');
  const casesListHtmlNoOverdue = renderNode(h(internals.CasesSection, {
    cases: [caseItem], statusOrder: snapshot.statusOrder, t, lang: 'zh-TW', today, defaultView: 'list',
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  assert.equal(casesListHtmlNoOverdue.includes('逾期'), false, 'case list rows must not render overdue countdown text');
  assert.equal(casesListHtmlNoOverdue.includes('is-overdue'), false);
  assert.ok(casesListHtmlNoOverdue.includes('lv-due is-past'));

  const customersHtml = renderNode(h(internals.CustomersSection, {
    customers: [customerItem, otherCustomer], cases: [caseItem], t, lang: 'zh-TW', today,
    onCreate: noop, onOpen: noop, onHoldCustomer: noop, onDeleteTag: noop,
  }));
  for (const text of ['客戶管理', '共 2 位', '新增客戶', '張先生', '0912-345-678', '關聯案件 1 筆', '+1', 'lv-gender-pill']) {
    assert.ok(customersHtml.includes(text), 'customers page should render: ' + text);
  }
  assert.ok(customersHtml.includes('lv-status lv-tier lv-tier--b'), 'CustomerCard keeps the A–D tier badge');
  // CustomersSection renders 共 N 位 inline beside the title inside .lv-sec-lead.
  const customersLeadStart = customersHtml.indexOf('lv-sec-lead');
  const customersLeadEnd = customersHtml.indexOf('lv-sec-actions', customersLeadStart);
  const customersLead = customersHtml.slice(customersLeadStart, customersLeadEnd);
  assert.ok(customersLead.includes('客戶管理'), 'Customers title lives inside .lv-sec-lead');
  assert.ok(customersLead.includes('共 2 位'), '共 N 位 lives inside .lv-sec-lead');
  assert.match(customersLead, /<span class="lv-sec-sub">共 2 位<\/span>/, '.lv-sec-sub renders as an inline span');
  assert.ok(customersLead.indexOf('客戶管理') < customersLead.indexOf('共 2 位'), '共 N 位 sits to the right of the title on the same baseline');
  assert.equal(customersLead.includes('<p class="lv-sec-sub"'), false, 'subtitle is no longer a block paragraph');
  assert.equal(casesHtml.includes('待簽回'), false, 'cases page cards must not render legacy stage status');
  assert.match(source, /const tokens = parseSearchTokens\(query\);\s*const searching = tokens\.length > 0;/);
  assert.match(source, /searchMatchesAllTokens\(tokens, \[item\.name, item\.phone, item\.email, item\.address, item\.gender, item\.birthday, \.\.\.customerTags\(item\)\]\)/);
  const customersSectionStart = source.indexOf('function CustomersSection(');
  const customersSectionEnd = source.indexOf('function CaseDialog(', customersSectionStart);
  const customersSection = source.slice(customersSectionStart, customersSectionEnd);
  assert.match(customersSection, /className: 'lv-search-tokens', role: 'group', 'aria-label': t\('customers\.searchTokensAria'\)/);
  assert.match(customersSection, /className: 'lv-search-tokens-label' \}, t\('customers\.searchTokensLabel'\)/);
  assert.match(customersSection, /className: 'lv-search-token-pill'/);
  assert.match(customersSection, /className: 'lv-search-token-remove'/);
  assert.match(customersSection, /onClick: \(\) => setQuery\(removeSearchToken\(query, index\)\)/);
  assert.match(customersSection, /fill\(t\('customers\.removeSearchToken'\), \{ token \}\)/);
  assert.match(customersSection, /h\(Icon, \{ name: 'close', size: 12 \}\)/);
  assert.match(customersSection, /tokens\.length > 1\s*\?\s*h\('button', \{ type: 'button', className: 'lv-search-tokens-clear', onClick: \(\) => setQuery\(''\) \}, t\('search\.clear'\)\)\s*:\s*null/);
  assert.match(customersSection, /searchTokens: tokens/);
  assert.match(customersSection, /searchTokens: \[\]/);
  assert.ok(customersSection.indexOf('tokensNode,') > customersSection.indexOf('h(SectionHead,') && customersSection.indexOf('tokensNode,') < customersSection.indexOf('listNode);'), 'token bar sits between SectionHead and listNode');

  // Default display mode ("cards" / "list") is respected by all three sections.
  const casesListHtml = renderNode(h(internals.CasesSection, {
    cases: [caseItem], statusOrder: snapshot.statusOrder, t, lang: 'zh-TW', today, defaultView: 'list',
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  assert.ok(casesListHtml.includes('lv-list-view lv-case-list'));
  assert.equal(casesListHtml.includes('lv-case-grid'), false);
  const casesCardsHtml = renderNode(h(internals.CasesSection, {
    cases: [caseItem], statusOrder: snapshot.statusOrder, t, lang: 'zh-TW', today, defaultView: 'cards',
    onOpenCase: noop, onHoldCase: noop, onCreate: noop, onDeleteTag: noop,
  }));
  assert.ok(casesCardsHtml.includes('lv-case-grid'));

  const todosListHtml = renderNode(h(internals.TodosSection, {
    routines: [routine], t, lang: 'zh-TW', today, defaultView: 'list',
    onOpen: noop, onHoldRoutine: noop, onCreate: noop, onRenameCategory: noop,
  }));
  assert.ok(todosListHtml.includes('lv-list-view lv-todo-group-list'));
  assert.ok(todosListHtml.includes('lv-todo-groups'));
  assert.equal(todosListHtml.includes('lv-todo-routines'), false);
  const todosCardsHtml = renderNode(h(internals.TodosSection, {
    routines: [routine], t, lang: 'zh-TW', today, defaultView: 'cards',
    onOpen: noop, onHoldRoutine: noop, onCreate: noop, onRenameCategory: noop,
  }));
  assert.ok(todosCardsHtml.includes('lv-todo-routines'));

  const customersListHtml = renderNode(h(internals.CustomersSection, {
    customers: [customerItem, otherCustomer], cases: [caseItem], t, lang: 'zh-TW', today, defaultView: 'list',
    onCreate: noop, onOpen: noop, onHoldCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(customersListHtml.includes('lv-list-view lv-customer-list'));
  assert.equal(customersListHtml.includes('lv-customer-grid'), false);
  const customersCardsHtml = renderNode(h(internals.CustomersSection, {
    customers: [customerItem, otherCustomer], cases: [caseItem], t, lang: 'zh-TW', today, defaultView: 'cards',
    onCreate: noop, onOpen: noop, onHoldCustomer: noop, onDeleteTag: noop,
  }));
  assert.ok(customersCardsHtml.includes('lv-customer-grid'));

  const settingsProps = {
    snapshot, isDemo: true, vaultPath: '/tmp/vault', calendarView: 'month', dshOpen: true, dshWidth: 340, refreshing: false,
    t, onClose: noop, onSwitchVault: noop, onUseDemo: noop, onChangeView: noop, onToggleDsh: noop, onChangeDshWidth: noop, onRefresh: noop,
  };
  const switchHtml = renderNode(h(internals.SettingsDialog, settingsProps));
  for (const text of [
    '設定', 'Vault 設定', '目前 Vault', 'DemoVault', '/tmp/vault', '示範資料', '瀏覽資料夾', '切換到此資料夾',
    '檢查規格',
    '載入示範 Vault', '重置示範資料', '工作台顯示與偏好', '行事曆預設檢視', '月檢視', '週檢視',
    '顯示左側 AI 助手面板', 'AI 助手面板寬度', '窄', '適中', '寬', '資料同步', '立即重新整理',
  ]) {
    assert.ok(switchHtml.includes(text), 'settings dialog should render: ' + text);
  }
  assert.equal(switchHtml.includes('預設顯示方式'), false, 'Settings should no longer render 預設顯示方式');
  assert.equal(switchHtml.includes('檢查目前 Vault 規格'), false, 'duplicate top-right 檢查目前 Vault 規格 button is removed');
  assert.ok(switchHtml.includes('檢查規格'), 'magnifying-glass 檢查規格 button stays next to 切換到此資料夾');
  assert.ok(switchHtml.indexOf('檢查規格') < switchHtml.indexOf('切換到此資料夾'), '檢查規格 sits before 切換到此資料夾');
  assert.ok(switchHtml.includes('lv-settings-dialog'));
  assert.ok(switchHtml.includes('lv-settings-section'));
  assert.ok(switchHtml.includes('lv-dialog-body lv-settings-body'));
  assert.ok(switchHtml.includes('lv-demo'));
  assert.ok(switchHtml.includes('lv-settings-vault-side'), 'demo badge wrapper renders for the demo vault');
  // Without demo mode the vault side badge wrapper is omitted from Settings.
  const settingsNoDemo = renderNode(h(internals.SettingsDialog, Object.assign({}, settingsProps, { isDemo: false, vaultPath: '' })));
  assert.equal(settingsNoDemo.includes('示範資料'), false);
  assert.equal(settingsNoDemo.includes('lv-settings-vault-side'), false, 'vault side block only renders when isDemo');
  assert.equal(settingsNoDemo.includes('檢查目前 Vault 規格'), false);
  assert.ok(settingsNoDemo.includes('尚未設定 Vault 路徑'));

  const addEventHtml = renderNode(h(internals.AddEventDialog, {
    customers: [customerItem], cases: [caseItem], t, lang: 'zh-TW',
    initial: { date: today, allDay: true }, onClose: noop, onSave: noop,
  }));
  assert.ok(addEventHtml.includes('新增行程') || addEventHtml.includes('案件行程') || addEventHtml.includes('行程'));
  assert.ok(addEventHtml.length > 0);

  const routineEditHtml = renderNode(h(internals.RoutineDialog, {
    routine, categories: ['團隊'], t, lang: 'zh-TW', today, onClose: noop, onSave: noop, onDelete: noop,
  }));
  for (const text of ['刪除例行工作', '取消', '儲存', 'lv-form-actions lv-form-actions--split', 'lv-form-action-spacer']) {
    assert.ok(routineEditHtml.includes(text), 'routine edit dialog should render: ' + text);
  }
  assert.equal(routineEditHtml.includes('lv-close-card'), false, 'delete confirmation box should stay hidden until triggered');

  const setupHtml = renderNode(h(internals.VaultSetupView, { t, onReady: noop }));
  for (const text of ['一鍵載入 Demo Vault', '選擇資料夾並建立 Vault', '開啟現有 Vault']) {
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
  assert.match(css, /\.lv-event \{ height: 18px; min-height: 18px; padding: 0 5px; gap: 4px; border: 1px solid transparent; border-radius: 5px; background: transparent; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-event \{ height: auto; min-height: 24px; margin-top: 0; padding: 3px 6px; border-radius: 6px; align-items: flex-start; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-event-name \{[^}]*-webkit-line-clamp: 2;[^}]*white-space: normal;/);
  assert.match(css, /\.lv-month\.is-week \.lv-event-time \{ margin-right: 4px; font-variant-numeric: tabular-nums; \}/);
  assert.match(css, /\.lv-month\.is-week \.lv-event-mark \{ margin-top: 3px; \}/);
  assert.match(css, /\.lv-day-event \{[^}]*box-shadow: 0 0 0 1px var\(--lv-surface\);/);

  const { plugin, ctx, dictionaries } = loadClient();
  plugin.apply(ctx);
  const dict = dictionaries.get('lifeVaultAppleHig');
  assert.equal(dict.zh['dsh.hint'], '邊做邊問 Agent；修改 Vault 後工作台會即時同步。');
  assert.equal(dict.en['dsh.hint'], 'Ask the Agent as you work; Vault edits sync to the workbench live.');
});

test('render smoke: workbench shell renders clean header actions, tabs and stats', () => {
  const { internals, t, h } = loadRenderHarness();
  const { snapshot } = buildFixtures();
  // Workbench starts in the loading phase with stubbed hooks, which still needs to render safely.
  const tree = h(internals.Workbench, { t, renderSlot: () => null, onOpenConversation: () => {}, onEnsurePanel: () => {} });
  const html = renderNode(tree);
  assert.ok(html.includes('正在整理今天的工作台'));
  assert.ok(internals.Workbench && internals.PageTabs && internals.ViewToggle);
  assert.ok(internals.SettingsDialog && internals.SwitchVaultDialog === internals.SettingsDialog);
  // Verify the shell pieces exist in source regardless of hook phase.
  const source = readSource();
  for (const text of ['lv-settings-btn', 'lv-vault-btn', 'lv-today-pill', 'lv-refresh-btn', 'lv-head-ai-btn', 'lv-stats']) {
    assert.ok(source.includes(text), 'shell should include ' + text);
  }
  assert.equal(source.includes('lv-ai-fab'), false);
  const workbenchStart = source.indexOf('function Workbench(');
  const headerStart = source.indexOf("const header = h('header'", workbenchStart);
  const headerEnd = source.indexOf('const toolFeedBar =', headerStart);
  const header = source.slice(headerStart, headerEnd);
  assert.equal(header.includes('lv-vault-pill'), false);
  assert.equal(header.includes('lv-demo'), false);
  assert.equal(header.includes('vault.demoBadge'), false);
  assert.equal(header.includes('lv-eyebrow'), false);
  assert.equal(header.includes('lv-dsh-toggle'), false);
  // The AI assistant toggle lives at the end of .lv-head-actions; no floating fab or footer.
  assert.match(header, /h\('div', \{ className: 'lv-heading' \},\s*h\('h1', \{ className: 'lv-title' \}, t\('title'\)\)\)/);
  assert.match(header, /className: 'lv-head-ai-btn' \+ \(dshOpen \? ' is-active' : ''\)/);
  assert.match(header, /h\(Icon, \{ name: 'chat', size: 15 \}\), h\('span', null, t\('dsh\.open'\)\)\)/);
  const headerActionsStart = header.indexOf("h('div', { className: 'lv-head-actions' },");
  const headerActions = header.slice(headerActionsStart);
  assert.ok(headerActions.indexOf('lv-today-pill') < headerActions.indexOf('lv-refresh-btn') && headerActions.indexOf('lv-refresh-btn') < headerActions.indexOf('lv-settings-btn') && headerActions.indexOf('lv-settings-btn') < headerActions.indexOf('lv-head-ai-btn'));
  const shellStart = source.indexOf('function Workbench(');
  const shellEnd = source.indexOf('function showStatsForPage(');
  assert.equal(source.slice(shellStart, shellEnd).includes('lv-ai-fab'), false);
  assert.equal(source.slice(shellStart, shellEnd).includes('lv-footer'), false);
  assert.ok(snapshot.isDemo === true);
});

test('dual-sync: AddEventDialog and Workbench forward syncToCustomer and calendar dedupes case visits', () => {
  const source = readSource();
  const addStart = source.indexOf('function AddEventDialog(');
  const addEnd = source.indexOf('function SelfEventDialog(');
  const addDialog = source.slice(addStart, addEnd);
  assert.match(addDialog, /const \[syncToCustomer, setSyncToCustomer\] = useState\(true\);/);
  assert.match(addDialog, /\.\.\.\(binding === 'case' \? \{ syncToCustomer: syncToCustomer !== false \} : \{\}\),/);
  assert.match(addDialog, /binding === 'case' \? h\('label', \{ className: 'lv-check-field lv-sync-check' \},/);
  assert.match(addDialog, /h\('span', null, t\('event\.syncToCustomer'\)\)/);
  assert.match(addDialog, /checked: syncToCustomer/);
  const submitStart = source.indexOf('async function submitAddEvent(payload)');
  const submitEnd = source.indexOf('async function saveSelfEvent(payload)');
  const submit = source.slice(submitStart, submitEnd);
  assert.match(submit, /action = 'addCaseEvent';[\s\S]*?syncToCustomer: payload\.syncToCustomer !== false/);

  const { internals } = loadRenderHarness();
  const today = '2026-12-29';
  const snapshot = {
    cases: [
      {
        id: 'case-a', title: '張先生｜儲蓄險', customer: '張先生', events: [
          { id: 'ev-shared', next: '回覆照會', due: today, allDay: true, completed: false },
        ],
      },
    ],
    customers: [
      {
        id: 'cust-zhang', name: '張先生', visits: [
          { id: 'v-case', date: today, title: '回覆照會', binding: 'case', eventId: 'ev-shared' },
          { id: 'v-case-noevent', date: today, title: '同步行程', binding: 'case' },
          { id: 'v-event-only', date: today, title: '重複事件', eventId: 'ev-shared' },
          { id: 'v-manual', date: today, title: '一般拜訪' },
        ],
      },
    ],
    selfEvents: [],
    selfEventOccurrences: [],
  };
  const entries = internals.calendarEntriesForDate(snapshot, today);
  assert.equal(entries.filter(entry => entry.kind === 'case').length, 1);
  assert.equal(entries.filter(entry => entry.kind === 'visit').length, 1, 'case-synced visits must not duplicate on calendar');
  assert.equal(entries.find(entry => entry.kind === 'visit').visit.id, 'v-manual');
});

test('tinted day-cell pills keep readable label contrast in light and dark surfaces', () => {
  const css = readCss();
  for (const token of ['lv-event--case', 'lv-event--visit', 'lv-event--self', 'lv-event--task']) {
    assert.match(css, new RegExp('\\.' + token + ' \\{[^}]*background: color-mix\\(in srgb, var\\(--(?:dsw-alias-state-(?:business|warn|success)-primary|lv-visit-dot)\\) (?:9|20)%, var\\(--lv-surface\\)\\); border-color: color-mix\\(in srgb, var\\(--(?:dsw-alias-state-(?:business|warn|success)-primary|lv-visit-dot)\\) (?:18|20)%, transparent\\); \\}'));
  }
  const lum = rgb => {
    const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const mix = (a, b, p) => a.map((v, i) => Math.round(v * p + b[i] * (1 - p)));
  const modes = {
    light: { card: [250, 250, 250], label: [15, 17, 21], secondary: [97, 102, 107], accent: [65, 118, 230], error: [236, 19, 19], success: [34, 197, 94], warn: [245, 158, 11] },
    dark: { card: [33, 33, 35], label: [249, 250, 251], secondary: [207, 211, 214], accent: [122, 170, 255], error: [242, 90, 90], success: [34, 197, 94], warn: [245, 158, 11] },
  };
  for (const [mode, palette] of Object.entries(modes)) {
    const visit = mix(palette.accent, palette.error, 0.55);
    const tints = {
      case: mix(palette.accent, palette.card, 0.09),
      visit: mix(visit, palette.card, 0.09),
      self: mix(palette.warn, palette.card, 0.09),
      task: mix(palette.success, palette.card, 0.09),
      done: mix(palette.success, palette.card, 0.07),
    };
    for (const [name, tint] of Object.entries(tints)) {
      assert.ok(ratio(palette.label, tint) >= 4.5, mode + ' label on ' + name + ' tint: ' + ratio(palette.label, tint).toFixed(2));
      assert.ok(ratio(palette.secondary, tint) >= 4.5, mode + ' secondary on ' + name + ' tint: ' + ratio(palette.secondary, tint).toFixed(2));
    }
  }
});
