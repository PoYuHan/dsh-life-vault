/**
 * Host-side service shared by the workbench HTTP routes, the SSE stream and
 * the DSH agent tools.
 *
 * It owns config/vault discovery, prefs, the 28 vault store mutations, compact
 * model-facing read models, and a light pub/sub bus for live UI sync.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createVaultStore, VaultError, initializeVault, inspectVault as inspectVaultDir } from './vault.js';
import { ensureVaultAgents } from './vault-agents.js';
import { seedVaultFiles } from './vault-seeds.js';

const LIB_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(LIB_DIR, '..', '..');

export const CALENDAR_VIEWS = ['month', 'week'];
export const DISPLAY_MODES = ['cards', 'list'];
export const DEFAULT_PREFS = { calendarView: 'month', defaultDisplayMode: 'cards' };
export const QUERY_KINDS = ['all', 'cases', 'customers', 'events', 'todos', 'selfEvents'];
export const DEMO_VAULT_DIR_NAME = 'life-vault-demo';

/** All 28 store mutations forwarded from the host endpoint. */
export const MUTATION_ACTIONS = [
  'updateCase',
  'updateCaseMeta',
  'deleteCase',
  'deleteCustomer',
  'deleteTag',
  'deleteRoutine',
  'deleteCaseEvent',
  'addCaseEvent',
  'completeCase',
  'uncompleteCase',
  'updateHistoryRecord',
  'deleteHistoryRecord',
  'toggleHistoryRecord',
  'closeCase',
  'reopenCase',
  'toggleTask',
  'createCustomer',
  'updateCustomer',
  'addCustomerVisit',
  'updateCustomerVisit',
  'deleteCustomerVisit',
  'addSelfEvent',
  'updateSelfEvent',
  'deleteSelfEvent',
  'createCase',
  'createRoutine',
  'updateRoutine',
  'renameRoutineCategory',
];

const MUTATION_ACTION_SET = new Set(MUTATION_ACTIONS);
const SERVICE_ACTIONS = [
  'getSetup',
  'setupVault',
  'switchVault',
  'useDemoVault',
  'setPrefs',
  'getSnapshot',
  'getSummary',
  'queryItems',
  'inspectVault',
];
const MAX_TODAY_TODOS = 20;
const MAX_ACTIVE_CASES = 25;
const MAX_UPCOMING_EVENTS = 25;
const MAX_QUERY_ITEMS = 100;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isDirectory(target) {
  try { return fs.statSync(target).isDirectory(); } catch { return false; }
}

function isNonEmptyDirectory(target) {
  try {
    const entries = fs.readdirSync(target).filter(name => name !== '.DS_Store' && name !== 'Thumbs.db');
    return entries.length > 0;
  } catch {
    return false;
  }
}

function readJsonFile(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function homeBase() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

function defaultConfigFile() {
  return process.env.DSH_LIFE_VAULT_APPLE_HIG_CONFIG
    || path.join(homeBase(), 'life-vault-apple-hig.json');
}

function defaultLegacyConfigFiles() {
  return [
    process.env.DSH_LIFE_VAULT_CONFIG || path.join(homeBase(), 'life-vault.json'),
    path.join(homeBase(), 'life-vault-apple-hig.json'),
  ];
}

export function expandHomePath(value) {
  const trimmed = String(value || '').trim();
  if (trimmed === '~') return os.homedir();
  if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) return path.join(os.homedir(), trimmed.slice(2));
  return trimmed;
}

function resolveVaultPathInput(value) {
  const expanded = expandHomePath(value);
  if (!expanded) return '';
  return path.isAbsolute(expanded) ? path.resolve(expanded) : path.resolve(os.homedir(), expanded);
}

export function normalizePrefs(raw) {
  const input = isPlainObject(raw) ? raw : {};
  const view = CALENDAR_VIEWS.includes(input.calendarView)
    ? input.calendarView
    : DEFAULT_PREFS.calendarView;
  const displayMode = DISPLAY_MODES.includes(input.defaultDisplayMode)
    ? input.defaultDisplayMode
    : DEFAULT_PREFS.defaultDisplayMode;
  return { calendarView: view, defaultDisplayMode: displayMode };
}

/**
 * Normalize an ISO (`YYYY-MM-DD`, also accepts `YYYY/M/D` and `YYYY年M月D日`)
 * or Taiwan ROC (`115/12/29`, `115年12月29日`, `民國115年12月29日`) date into
 * `YYYY-MM-DD`. Mirrors the vault's `rocToIsoDate` vectors and returns `null`
 * when the input is absent, out of range, or not a real calendar date.
 */
export function normalizeRocOrIsoDate(input) {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw) return null;
  const resolveYear = value => {
    if (!Number.isInteger(value)) return null;
    if (value >= 1900 && value <= 2199) return value;
    if (value >= 1 && value <= 250) return value + 1911;
    return null;
  };
  const build = (year, month, day) => {
    if (!Number.isInteger(year) || year < 1900 || year > 2199) return null;
    if (!Number.isInteger(month) || month < 1 || month > 12) return null;
    if (!Number.isInteger(day) || day < 1 || day > 31) return null;
    const date = new Date(Date.UTC(year, month - 1, day));
    if (Number.isNaN(date.getTime())) return null;
    if (date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return null;
    const pad = value => String(value).padStart(2, '0');
    return `${year}-${pad(month)}-${pad(day)}`;
  };

  let match = /^民國\s*([0-9]{1,3})\s*年\s*([0-9]{1,2})\s*月\s*([0-9]{1,2})\s*日$/.exec(raw);
  if (match) {
    const rocYear = Number(match[1]);
    if (!Number.isInteger(rocYear) || rocYear < 1 || rocYear > 250) return null;
    return build(rocYear + 1911, Number(match[2]), Number(match[3]));
  }
  match = /^([0-9]{1,4})\s*年\s*([0-9]{1,2})\s*月\s*([0-9]{1,2})\s*日$/.exec(raw);
  if (match) {
    const year = resolveYear(Number(match[1]));
    if (year === null) return null;
    return build(year, Number(match[2]), Number(match[3]));
  }
  match = /^([0-9]{1,4})\s*[\/\-]\s*([0-9]{1,2})\s*[\/\-]\s*([0-9]{1,2})$/.exec(raw);
  if (match) {
    const year = resolveYear(Number(match[1]));
    if (year === null) return null;
    return build(year, Number(match[2]), Number(match[3]));
  }
  return null;
}

/**
 * Remove a directory tree.
 *
 * Node v24 on Windows aborts with 0xC0000409 (STATUS_STACK_BUFFER_OVERRUN)
 * inside `fs.rmSync`/`fs.rmdirSync` when the path itself contains non-ASCII
 * characters, so those removals are delegated to the OS shell instead.
 */
export function removeDirectory(target) {
  const raw = typeof target === 'string' ? target.trim() : '';
  if (!raw) return;
  const resolved = path.resolve(raw);
  if (!fs.existsSync(resolved)) return;
  if (process.platform === 'win32' && !/^[\x20-\x7E]+$/.test(resolved)) {
    spawnSync('cmd.exe', ['/d', '/s', '/c', 'rmdir', '/s', '/q', resolved], { windowsHide: true });
    if (!fs.existsSync(resolved)) return;
  }
  fs.rmSync(resolved, { recursive: true, force: true });
}

function normalizeActionKey(raw) {
  return String(raw == null ? '' : raw).trim().replace(/[\s_\-]+/g, '').toLowerCase();
}

const ACTION_LOOKUP = new Map();
for (const name of [...MUTATION_ACTIONS, ...SERVICE_ACTIONS]) {
  ACTION_LOOKUP.set(normalizeActionKey(name), name);
}
for (const [alias, target] of [
  ['createCaseEvent', 'addCaseEvent'],
  ['toggleTodo', 'toggleTask'],
  ['toggleTodoItem', 'toggleTask'],
  ['toggle_todo', 'toggleTask'],
  ['checkTask', 'toggleTask'],
]) {
  ACTION_LOOKUP.set(normalizeActionKey(alias), target);
}

export function resolveActionName(raw) {
  const key = normalizeActionKey(raw);
  return key ? (ACTION_LOOKUP.get(key) || '') : '';
}

function failure(code, message) {
  return { ok: false, error: { code, message } };
}

function snapshotCounts(snapshot) {
  if (!snapshot) return null;
  const cases = Array.isArray(snapshot.cases) ? snapshot.cases : [];
  const todayTasks = snapshot.todayDay && Array.isArray(snapshot.todayDay.tasks)
    ? snapshot.todayDay.tasks
    : [];
  return {
    cases: cases.length,
    openCases: cases.filter(item => !item.closed).length,
    customers: Array.isArray(snapshot.customers) ? snapshot.customers.length : 0,
    routines: Array.isArray(snapshot.routines) ? snapshot.routines.length : 0,
    selfEvents: Array.isArray(snapshot.selfEvents) ? snapshot.selfEvents.length : 0,
    todayTasks: todayTasks.length,
    todayPendingTodos: todayTasks.filter(task => !task.done).length,
  };
}

/**
 * @param options {
 *   vaultPath?: string, isDemo?: boolean, configFile?: string,
 *   legacyConfigFile?: string | string[], demoVaultDir?: string,
 *   demoTargetDir?: string, clock?: () => Date, discoverEnv?: boolean
 * }
 */
export function createHostService(options = {}) {
  const configFile = typeof options.configFile === 'string' && options.configFile.trim()
    ? path.resolve(options.configFile.trim())
    : path.resolve(defaultConfigFile());
  const legacyConfigFiles = options.legacyConfigFile !== undefined
    ? (Array.isArray(options.legacyConfigFile) ? options.legacyConfigFile : [options.legacyConfigFile])
      .filter(item => typeof item === 'string' && item.trim())
      .map(item => path.resolve(item.trim()))
    : defaultLegacyConfigFiles().map(item => path.resolve(item));
  const demoVaultDir = typeof options.demoVaultDir === 'string' && options.demoVaultDir.trim()
    ? path.resolve(options.demoVaultDir.trim())
    : path.join(ROOT_DIR, 'demo-vault');
  const demoTargetDir = typeof options.demoTargetDir === 'string' && options.demoTargetDir.trim()
    ? path.resolve(options.demoTargetDir.trim())
    : path.join(path.dirname(configFile), DEMO_VAULT_DIR_NAME);
  const clock = typeof options.clock === 'function' ? options.clock : () => new Date();
  const discoverEnv = options.discoverEnv !== false;

  const state = {
    vaultPath: '',
    isDemo: false,
    prefs: { ...DEFAULT_PREFS },
    store: null,
  };
  let backfillGeneration = 0;
  let backfillTimer = null;
  let backfillPromise = null;
  let backfillPendingMonth = undefined;
  let backfillNoopUntil = 0;
  let lastBackfillResult = null;
  const BACKFILL_NOOP_COOLDOWN_MS = 30000;

  const listeners = new Set();

  function subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }

  function emit(event) {
    for (const listener of Array.from(listeners)) {
      try { listener(event); } catch {}
    }
  }

  function prefsSnapshot() {
    return { ...state.prefs };
  }

  function withDemoFlag(snapshot) {
    if (!snapshot) return snapshot;
    return { ...snapshot, isDemo: state.isDemo };
  }

  function currentSnapshot(month) {
    if (!state.store) return null;
    const snapshot = withDemoFlag(state.store.snapshot({ month }));
    if (typeof state.store.needsIdentityBackfill === 'function' && state.store.needsIdentityBackfill()) {
      scheduleIdentityBackfill({ month: snapshot.month });
    }
    return snapshot;
  }

  function cancelScheduledBackfill() {
    backfillGeneration++;
    if (backfillTimer !== null) {
      clearImmediate(backfillTimer);
      backfillTimer = null;
    }
    backfillPendingMonth = undefined;
    backfillNoopUntil = 0;
    lastBackfillResult = null;
  }

  function scheduleIdentityBackfill({ month } = {}) {
    if (!state.store || !state.vaultPath) return;
    if (typeof month === 'string' && MONTH_RE.test(month)) backfillPendingMonth = month;
    if (Date.now() < backfillNoopUntil) return;
    if (backfillTimer || backfillPromise) return;
    const expectedGen = backfillGeneration;
    const expectedStore = state.store;
    const expectedVaultPath = state.vaultPath;
    backfillTimer = setImmediate(() => {
      backfillTimer = null;
      if (expectedGen !== backfillGeneration || state.store !== expectedStore || !fs.existsSync(expectedVaultPath)) {
        return;
      }
      backfillPromise = Promise.resolve()
        .then(() => expectedStore.syncIdentityLinks())
        .then(result => {
          if (expectedGen !== backfillGeneration || state.store !== expectedStore || !fs.existsSync(expectedVaultPath)) {
            return null;
          }
          lastBackfillResult = result || null;
          if (result && result.totalUpdated > 0) {
            backfillNoopUntil = 0;
            let fresh = null;
            try {
              fresh = withDemoFlag(expectedStore.snapshot({ month: backfillPendingMonth }));
            } catch {
              fresh = null;
            }
            backfillPendingMonth = undefined;
            if (fresh) emitVaultUpdated('autoBackfill', fresh, 'background');
          } else if (typeof expectedStore.needsIdentityBackfill === 'function' && expectedStore.needsIdentityBackfill()) {
            backfillNoopUntil = Date.now() + BACKFILL_NOOP_COOLDOWN_MS;
          }
          return result;
        })
        .catch(() => null)
        .finally(() => {
          backfillPromise = null;
        });
    });
    if (backfillTimer && typeof backfillTimer.unref === 'function') backfillTimer.unref();
  }

  async function waitForBackgroundSync() {
    for (let guard = 0; guard < 10; guard++) {
      if (backfillTimer) await new Promise(resolve => setImmediate(resolve));
      if (backfillPromise) await backfillPromise;
      if (!backfillTimer && !backfillPromise) break;
    }
    return lastBackfillResult;
  }

  function saveConfig() {
    const target = configFile;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    const payload = {
      vaultPath: state.vaultPath || '',
      isDemo: Boolean(state.vaultPath) && state.isDemo,
      prefs: prefsSnapshot(),
    };
    fs.writeFileSync(target, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  }

  function attachVault(vaultPath, isDemo, { save = true, ensureAgents = true } = {}) {
    cancelScheduledBackfill();
    const resolved = path.resolve(vaultPath);
    if (ensureAgents) ensureVaultAgents(resolved);
    state.vaultPath = resolved;
    state.isDemo = Boolean(vaultPath) && Boolean(isDemo);
    state.store = createVaultStore({ root: resolved, clock });
    if (save) saveConfig();
    scheduleIdentityBackfill();
  }

  function legacySavedPath() {
    for (const file of [configFile, ...legacyConfigFiles]) {
      const data = readJsonFile(file);
      const raw = isPlainObject(data) && typeof data.vaultPath === 'string' ? data.vaultPath.trim() : '';
      if (!raw) continue;
      const resolved = resolveVaultPathInput(raw);
      if (resolved && isDirectory(resolved)) {
        return { vaultPath: resolved, isDemo: Boolean(data.isDemo) };
      }
    }
    return null;
  }

  function discoverInitialVault() {
    if (discoverEnv) {
      for (const key of ['DSH_LIFE_VAULT_APPLE_HIG_PATH', 'DSH_LIFE_VAULT_PATH', 'ANTIGRAVITY_LIFE_VAULT_PATH']) {
        const raw = process.env[key];
        if (typeof raw !== 'string' || !raw.trim()) continue;
        const resolved = resolveVaultPathInput(raw);
        if (resolved && isDirectory(resolved)) return resolved;
      }
    }
    const saved = legacySavedPath();
    return saved ? saved.vaultPath : '';
  }

  function load() {
    const saved = readJsonFile(configFile);
    if (isPlainObject(saved)) state.prefs = normalizePrefs(saved.prefs);

    const optionPath = typeof options.vaultPath === 'string' ? options.vaultPath.trim() : '';
    if (optionPath) {
      const resolved = resolveVaultPathInput(optionPath);
      if (resolved && isDirectory(resolved)) {
        attachVault(resolved, Boolean(options.isDemo), { save: false, ensureAgents: true });
        return;
      }
    }

    const fromLegacy = legacySavedPath();
    if (fromLegacy) {
      attachVault(fromLegacy.vaultPath, fromLegacy.isDemo, { save: false, ensureAgents: true });
      return;
    }

    const discovered = discoverInitialVault();
    if (discovered) {
      attachVault(discovered, false, { save: true, ensureAgents: true });
    }
  }

  function isConfigured() {
    return Boolean(state.store);
  }

  function getSetup() {
    const configured = isConfigured();
    return {
      ok: true,
      configured,
      vaultPath: configured ? state.vaultPath : null,
      isDemo: configured ? state.isDemo : false,
      prefs: prefsSnapshot(),
    };
  }

  function getSnapshot(month) {
    if (!state.store) {
      throw new VaultError('vault-not-configured', '尚未設定 Obsidian Vault。');
    }
    const snapshot = currentSnapshot(month);
    return {
      ok: true,
      snapshot,
      vaultPath: state.vaultPath,
      isDemo: state.isDemo,
      prefs: prefsSnapshot(),
    };
  }

  function emitVaultUpdated(action, snapshot, source = 'ui') {
    emit({
      type: 'vault_updated',
      action: action || '',
      snapshot: snapshot || null,
      isDemo: state.isDemo,
      vaultPath: state.vaultPath,
      prefs: prefsSnapshot(),
      source: source === 'agent' ? 'agent' : (source === 'background' ? 'background' : 'ui'),
      nonce: Date.now(),
    });
  }

  async function setupVault(body = {}, source = 'ui') {
    const input = isPlainObject(body) ? body : {};
    if (state.store && !input.allowSwitch) {
      throw new VaultError('vault-already-configured', '已經設定過 Obsidian Vault。');
    }
    const requested = expandHomePath(input.path);
    if (!requested) {
      throw new VaultError('path-required', '請選擇要建立 Vault 的資料夾路徑。');
    }
    const resolved = path.isAbsolute(requested)
      ? path.resolve(requested)
      : path.resolve(os.homedir(), requested);
    const initialized = initializeVault(resolved);
    seedVaultFiles(initialized);
    ensureVaultAgents(initialized);
    attachVault(initialized, false, { save: true, ensureAgents: false });
    const snapshot = currentSnapshot();
    emitVaultUpdated('setupVault', snapshot, source);
    return {
      ok: true,
      vaultPath: state.vaultPath,
      isDemo: false,
      prefs: prefsSnapshot(),
      snapshot,
    };
  }

  async function switchVault(body = {}, source = 'ui') {
    const input = isPlainObject(body) ? body : {};
    const requested = expandHomePath(input.path);
    if (!requested) {
      throw new VaultError('path-required', '請選擇要切換的 Vault 資料夾路徑。');
    }
    const resolved = path.isAbsolute(requested)
      ? path.resolve(requested)
      : path.resolve(os.homedir(), requested);
    const existingOnly = input.existingOnly === true || input.existingOnly === 'true';
    if (existingOnly) {
      if (!fs.existsSync(resolved)) {
        throw new VaultError('path-not-found', '找不到這個現有 Vault 資料夾。');
      }
      if (!isDirectory(resolved)) {
        throw new VaultError('path-invalid', '選擇的路徑不是資料夾。');
      }
    } else {
      if (fs.existsSync(resolved) && !isDirectory(resolved)) {
        throw new VaultError('path-invalid', '選擇的路徑不是資料夾。');
      }
      if (!fs.existsSync(resolved) || !isNonEmptyDirectory(resolved)) {
        const initialized = initializeVault(resolved);
        seedVaultFiles(initialized);
      }
    }
    attachVault(resolved, false, { save: true, ensureAgents: true });
    const snapshot = currentSnapshot();
    const report = inspectVaultDir(resolved);
    emitVaultUpdated('switchVault', snapshot, source);
    return {
      ok: true,
      vaultPath: state.vaultPath,
      isDemo: false,
      prefs: prefsSnapshot(),
      snapshot,
      report,
    };
  }

  function inspectVault(body = {}) {
    const input = isPlainObject(body) ? body : {};
    const rawPath = typeof input.path === 'string' ? input.path.trim() : '';
    let resolved = '';
    if (rawPath) {
      const expanded = expandHomePath(rawPath);
      if (!expanded) return failure('path-required', '請選擇要檢查的 Vault 資料夾路徑。');
      resolved = path.isAbsolute(expanded)
        ? path.resolve(expanded)
        : path.resolve(os.homedir(), expanded);
    } else if (state.vaultPath) {
      resolved = path.resolve(state.vaultPath);
    } else {
      return failure('path-required', '請選擇要檢查的 Vault 資料夾路徑。');
    }
    if (!fs.existsSync(resolved)) {
      return failure('path-not-found', '找不到這個資料夾路徑。');
    }
    if (!isDirectory(resolved)) {
      return failure('path-invalid', '選擇的路徑不是資料夾。');
    }
    try {
      return { ok: true, action: 'inspectVault', report: inspectVaultDir(resolved) };
    } catch (error) {
      if (error instanceof VaultError) return failure(error.code, error.message);
      return failure('internal', '工作台發生未預期的錯誤。');
    }
  }

  function useDemoVault(body = {}, source = 'ui') {
    const input = isPlainObject(body) ? body : {};
    const reset = input.reset === true || input.reset === 'true';
    const sourceDir = demoVaultDir;
    if (!isDirectory(sourceDir)) {
      throw new VaultError('demo-vault-missing', '找不到內建示範 Vault。');
    }
    const target = demoTargetDir;
    const samePath = path.resolve(target) === path.resolve(sourceDir);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (reset && !samePath && fs.existsSync(target)) {
      removeDirectory(target);
    }
    if (!samePath && !fs.existsSync(target)) {
      fs.cpSync(sourceDir, target, { recursive: true });
    }
    attachVault(samePath ? sourceDir : target, true, { save: true, ensureAgents: true });
    const snapshot = currentSnapshot();
    emitVaultUpdated('useDemoVault', snapshot, source);
    return {
      ok: true,
      vaultPath: state.vaultPath,
      isDemo: true,
      prefs: prefsSnapshot(),
      snapshot,
    };
  }

  function setPrefs(body = {}, source = 'ui') {
    const input = isPlainObject(body) ? body : {};
    const hasCalendarView = input.calendarView !== undefined;
    const hasDisplayMode = input.defaultDisplayMode !== undefined;
    if (!hasCalendarView && !hasDisplayMode) {
      return failure('bad-request', '請提供要更新的設定（calendarView 或 defaultDisplayMode）。');
    }
    if (hasCalendarView && !CALENDAR_VIEWS.includes(input.calendarView)) {
      return failure('bad-request', 'calendarView 只能是 month 或 week。');
    }
    if (hasDisplayMode && !DISPLAY_MODES.includes(input.defaultDisplayMode)) {
      return failure('bad-request', 'defaultDisplayMode 只能是 cards 或 list。');
    }
    const next = { ...state.prefs };
    if (hasCalendarView) next.calendarView = input.calendarView;
    if (hasDisplayMode) next.defaultDisplayMode = input.defaultDisplayMode;
    state.prefs = next;
    saveConfig();
    emitVaultUpdated('setPrefs', currentSnapshot(), source);
    return { ok: true, prefs: prefsSnapshot() };
  }

  function getSummary(params = {}) {
    const args = isPlainObject(params) ? params : {};
    if (!state.store) {
      return {
        ok: false,
        configured: false,
        vaultName: null,
        vaultPath: null,
        isDemo: false,
        prefs: prefsSnapshot(),
        error: { code: 'vault-not-configured', message: '尚未設定 Obsidian Vault。' },
      };
    }
    try {
      const monthArg = typeof args.month === 'string' && MONTH_RE.test(args.month) ? args.month : undefined;
      const snapshot = currentSnapshot(monthArg);
      const today = snapshot.today;
      const cases = Array.isArray(snapshot.cases) ? snapshot.cases : [];
      const openCases = cases.filter(item => !item.closed);
      const todayDay = snapshot.todayDay || { date: today, tasks: [] };
      const todayTasks = Array.isArray(todayDay.tasks) ? todayDay.tasks : [];
      const todayPending = todayTasks.filter(task => !task.done);

      const todayPendingTodos = todayPending.slice(0, MAX_TODAY_TODOS).map(task => ({
        id: task.id,
        kind: task.kind,
        title: task.title,
        time: task.time || null,
        endTime: task.endTime || null,
        category: task.category || '',
      }));

      const activeCases = openCases.slice().sort((a, b) => {
        const ad = a.due || '9999-99-99';
        const bd = b.due || '9999-99-99';
        return ad.localeCompare(bd)
          || String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hant')
          || String(a.id).localeCompare(String(b.id));
      }).slice(0, MAX_ACTIVE_CASES).map(item => ({
        id: item.id,
        title: item.title,
        customer: item.customer,
        caseNumber: item.caseNumber || '',
        policyNumber: item.policyNumber || '',
        status: item.status,
        tag: item.tag || '',
        next: item.next || '',
        due: item.due || null,
        allDay: item.allDay !== false,
        startTime: item.startTime || '',
        endTime: item.endTime || '',
      }));

      const rangeEnd = snapshot.range && snapshot.range.end ? snapshot.range.end : today;
      const upcoming = [];
      for (const item of cases) {
        for (const event of Array.isArray(item.events) ? item.events : []) {
          if (!event || typeof event.due !== 'string') continue;
          if (event.due < today || event.due > rangeEnd) continue;
          upcoming.push({
            source: 'case',
            id: event.id,
            caseId: item.id,
            customer: item.customer,
            title: event.next || item.title,
            date: event.due,
            allDay: event.allDay !== false,
            startTime: event.startTime || '',
            endTime: event.endTime || '',
            completed: Boolean(event.completed),
          });
        }
      }
      for (const occurrence of Array.isArray(snapshot.selfEventOccurrences) ? snapshot.selfEventOccurrences : []) {
        if (!occurrence || typeof occurrence.date !== 'string') continue;
        if (occurrence.date < today || occurrence.date > rangeEnd) continue;
        upcoming.push({
          source: 'self',
          id: occurrence.id,
          title: occurrence.title,
          date: occurrence.date,
          allDay: occurrence.allDay !== false,
          startTime: occurrence.startTime || '',
          endTime: occurrence.endTime || '',
          completed: false,
        });
      }
      upcoming.sort((a, b) =>
        a.date.localeCompare(b.date)
        || (a.startTime || '99:99').localeCompare(b.startTime || '99:99')
        || String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hant'));

      return {
        ok: true,
        configured: true,
        vaultName: snapshot.vaultName || path.basename(state.vaultPath),
        vaultPath: state.vaultPath,
        isDemo: state.isDemo,
        today,
        month: snapshot.month,
        counts: {
          cases: cases.length,
          openCases: openCases.length,
          customers: Array.isArray(snapshot.customers) ? snapshot.customers.length : 0,
          routines: Array.isArray(snapshot.routines) ? snapshot.routines.length : 0,
          selfEvents: Array.isArray(snapshot.selfEvents) ? snapshot.selfEvents.length : 0,
          todayTasks: todayTasks.length,
          todayPendingTodos: todayPending.length,
        },
        todayPendingTodos,
        activeCases,
        upcomingEvents: upcoming.slice(0, MAX_UPCOMING_EVENTS),
      };
    } catch (error) {
      if (error instanceof VaultError) {
        return { ok: false, configured: Boolean(state.store), ...failure(error.code, error.message) };
      }
      return { ok: false, ...failure('internal', '工作台發生未預期的錯誤。') };
    }
  }

  function queryItems(params = {}) {
    const args = isPlainObject(params) ? params : {};
    if (!state.store) return failure('vault-not-configured', '尚未設定 Obsidian Vault。');
    try {
      const kind = QUERY_KINDS.includes(args.kind) ? args.kind : 'all';
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
      const status = typeof args.status === 'string' ? args.status.trim() : '';
      const customerFilter = typeof args.customer === 'string' ? args.customer.trim().toLowerCase() : '';
      const date = typeof args.date === 'string' && args.date.trim()
        ? normalizeRocOrIsoDate(args.date)
        : '';
      const month = typeof args.month === 'string' && MONTH_RE.test(args.month)
        ? args.month
        : (date ? date.slice(0, 7) : '');
      const snapshot = currentSnapshot(month || undefined);
      const filters = {
        query: query || '',
        status: status || '',
        customer: customerFilter || '',
        date: date || '',
        month: month || '',
      };

      const matchesQuery = parts => {
        if (!query) return true;
        return parts.some(part => typeof part === 'string' && part.toLowerCase().includes(query));
      };
      const matchesCustomer = value => {
        if (!customerFilter) return true;
        return typeof value === 'string' && value.toLowerCase().includes(customerFilter);
      };
      const statusToken = status.toLowerCase();
      const matchesDone = done => {
        if (!statusToken) return true;
        if (['done', 'completed', '已完成'].includes(statusToken)) return Boolean(done);
        if (['pending', 'open', 'undone', '未完成'].includes(statusToken)) return !done;
        return true;
      };
      const matchesCaseStatus = item => {
        if (!statusToken) return true;
        if (['open', '未結案'].includes(statusToken)) return !item.closed;
        if (['closed', '已結案'].includes(statusToken)) return item.closed;
        return String(item.status || '').toLowerCase() === statusToken;
      };

      const collectCases = () => {
        const cases = Array.isArray(snapshot.cases) ? snapshot.cases : [];
        const items = [];
        let total = 0;
        for (const item of cases) {
          if (!matchesCaseStatus(item)) continue;
          if (!matchesCustomer(item.customer)) continue;
          const events = Array.isArray(item.events) ? item.events : [];
          if (date && !(item.due === date || events.some(event => event.due === date))) continue;
          if (month && !((item.due || '').startsWith(month) || events.some(event => (event.due || '').startsWith(month)))) continue;
          if (!matchesQuery([
            item.id, item.title, item.customer, item.customerId, item.customerFileId,
            item.caseNumber, item.policyNumber, item.tag, item.next, item.status,
            ...events.map(event => event.next), ...events.map(event => event.id),
          ])) continue;
          total++;
          if (items.length >= MAX_QUERY_ITEMS) continue;
          items.push({
            id: item.id,
            title: item.title,
            customer: item.customer,
            customerId: item.customerId || '',
            customerFileId: item.customerFileId || '',
            caseNumber: item.caseNumber || '',
            policyNumber: item.policyNumber || '',
            status: item.status,
            tag: item.tag || '',
            next: item.next || '',
            due: item.due || null,
            allDay: item.allDay !== false,
            startTime: item.startTime || '',
            endTime: item.endTime || '',
            closed: Boolean(item.closed),
            events: events.map(event => ({
              id: event.id,
              next: event.next,
              due: event.due,
              allDay: event.allDay !== false,
              startTime: event.startTime || '',
              endTime: event.endTime || '',
              completed: Boolean(event.completed),
            })),
          });
        }
        return { total, items };
      };

      const collectCustomers = () => {
        const customers = Array.isArray(snapshot.customers) ? snapshot.customers : [];
        const items = [];
        let total = 0;
        for (const item of customers) {
          if (statusToken && String(item.status || '').toLowerCase() !== statusToken) continue;
          if (!matchesCustomer(item.name)) continue;
          const visits = Array.isArray(item.visits) ? item.visits : [];
          if (date && !visits.some(visit => visit.date === date)) continue;
          if (month && !visits.some(visit => (visit.date || '').startsWith(month))) continue;
          if (!matchesQuery([
            item.id, item.customerId, item.name, item.gender, item.birthday, item.address,
            item.phone, item.email, item.status,
            ...(Array.isArray(item.tags) ? item.tags : []),
            ...(Array.isArray(item.relations) ? item.relations : []),
          ])) continue;
          total++;
          if (items.length >= MAX_QUERY_ITEMS) continue;
          items.push({
            id: item.id,
            customerId: item.customerId || '',
            name: item.name,
            gender: item.gender || '',
            birthday: item.birthday || '',
            age: item.age === undefined ? null : item.age,
            insuranceAge: item.insuranceAge === undefined ? null : item.insuranceAge,
            phone: item.phone || '',
            address: item.address || '',
            email: item.email || '',
            status: item.status || '',
            tags: Array.isArray(item.tags) ? item.tags : [],
            relations: Array.isArray(item.relations) ? item.relations : [],
            caseIds: Array.isArray(item.caseIds) ? item.caseIds : [],
            visitCount: visits.length,
          });
        }
        return { total, items };
      };

      const collectEvents = () => {
        const items = [];
        let total = 0;
        const push = item => {
          total++;
          if (items.length < MAX_QUERY_ITEMS) items.push(item);
        };
        const cases = Array.isArray(snapshot.cases) ? snapshot.cases : [];
        for (const item of cases) {
          for (const event of Array.isArray(item.events) ? item.events : []) {
            if (!event || typeof event.due !== 'string') continue;
            if (date && event.due !== date) continue;
            if (month && !event.due.startsWith(month)) continue;
            if (!matchesCustomer(item.customer)) continue;
            if (statusToken) {
              if (['done', 'completed', '已完成'].includes(statusToken) && !event.completed) continue;
              if (['pending', 'open', 'undone', '未完成'].includes(statusToken) && event.completed) continue;
              const handled = ['done', 'completed', '已完成', 'pending', 'open', 'undone', '未完成'].includes(statusToken);
              if (!handled && String(item.status || '').toLowerCase() !== statusToken) continue;
            }
            if (!matchesQuery([event.id, event.next, event.note, item.title, item.customer, item.id])) continue;
            push({
              source: 'case',
              id: event.id,
              caseId: item.id,
              caseTitle: item.title,
              customer: item.customer,
              title: event.next || item.title,
              date: event.due,
              allDay: event.allDay !== false,
              startTime: event.startTime || '',
              endTime: event.endTime || '',
              completed: Boolean(event.completed),
            });
          }
        }
        const occurrences = Array.isArray(snapshot.selfEventOccurrences) ? snapshot.selfEventOccurrences : [];
        for (const occurrence of occurrences) {
          if (!occurrence || typeof occurrence.date !== 'string') continue;
          if (customerFilter) continue;
          if (date && occurrence.date !== date) continue;
          if (month && !occurrence.date.startsWith(month)) continue;
          if (statusToken && ['done', 'completed', '已完成'].includes(statusToken)) continue;
          if (!matchesQuery([occurrence.id, occurrence.title, occurrence.note])) continue;
          push({
            source: 'self',
            id: occurrence.id,
            title: occurrence.title,
            date: occurrence.date,
            allDay: occurrence.allDay !== false,
            startTime: occurrence.startTime || '',
            endTime: occurrence.endTime || '',
            completed: false,
          });
        }
        return { total, items };
      };

      const collectTodos = () => {
        if (customerFilter) return { total: 0, items: [] };
        const seen = new Set();
        const tasks = [];
        const days = Array.isArray(snapshot.days) ? snapshot.days : [];
        for (const day of days) {
          for (const task of Array.isArray(day.tasks) ? day.tasks : []) {
            if (seen.has(task.id)) continue;
            seen.add(task.id);
            tasks.push({ ...task, date: day.date });
          }
        }
        if (snapshot.todayDay && Array.isArray(snapshot.todayDay.tasks)) {
          for (const task of snapshot.todayDay.tasks) {
            if (seen.has(task.id)) continue;
            seen.add(task.id);
            tasks.push({ ...task, date: snapshot.todayDay.date });
          }
        }
        const items = [];
        let total = 0;
        for (const task of tasks) {
          if (date && task.date !== date) continue;
          if (month && !task.date.startsWith(month)) continue;
          if (!matchesDone(task.done)) continue;
          if (!matchesQuery([task.id, task.title, task.category])) continue;
          total++;
          if (items.length >= MAX_QUERY_ITEMS) continue;
          items.push({
            id: task.id,
            date: task.date,
            kind: task.kind,
            title: task.title,
            time: task.time || null,
            endTime: task.endTime || null,
            done: Boolean(task.done),
            category: task.category || '',
            routineId: task.routineId || '',
            routineFile: task.routineFile || '',
          });
        }
        return { total, items };
      };

      const collectSelfEvents = () => {
        if (customerFilter) return { total: 0, items: [] };
        if (statusToken && ['done', 'completed', '已完成'].includes(statusToken)) return { total: 0, items: [] };
        const selfEvents = Array.isArray(snapshot.selfEvents) ? snapshot.selfEvents : [];
        const items = [];
        let total = 0;
        for (const item of selfEvents) {
          if (date && item.date !== date) continue;
          if (month && !(item.date || '').startsWith(month)) continue;
          if (!matchesQuery([item.id, item.title, item.note])) continue;
          total++;
          if (items.length >= MAX_QUERY_ITEMS) continue;
          items.push({
            id: item.id,
            title: item.title,
            date: item.date,
            allDay: item.allDay !== false,
            startTime: item.startTime || '',
            endTime: item.endTime || '',
            repeat: Boolean(item.repeat),
            repeatMode: item.repeatMode || '',
          });
        }
        return { total, items };
      };

      if (kind === 'cases') return { ok: true, kind, filters, ...collectCases() };
      if (kind === 'customers') return { ok: true, kind, filters, ...collectCustomers() };
      if (kind === 'events') return { ok: true, kind, filters, ...collectEvents() };
      if (kind === 'todos') return { ok: true, kind, filters, ...collectTodos() };
      if (kind === 'selfEvents') return { ok: true, kind, filters, ...collectSelfEvents() };
      return {
        ok: true,
        kind: 'all',
        filters,
        groups: {
          cases: collectCases(),
          customers: collectCustomers(),
          events: collectEvents(),
          todos: collectTodos(),
          selfEvents: collectSelfEvents(),
        },
      };
    } catch (error) {
      if (error instanceof VaultError) return failure(error.code, error.message);
      return failure('internal', '工作台發生未預期的錯誤。');
    }
  }

  async function dispatchMutation(rawAction, rawBody, options = {}) {
    const source = options && options.source === 'agent' ? 'agent' : 'ui';
    if (isPlainObject(rawAction) && rawBody === undefined) {
      rawBody = rawAction;
      rawAction = typeof rawAction.action === 'string' ? rawAction.action : '';
    }
    const actionText = typeof rawAction === 'string'
      ? rawAction
      : (isPlainObject(rawBody) && typeof rawBody.action === 'string' ? rawBody.action : '');
    if (!actionText.trim()) return failure('bad-request', '缺少操作名稱。');
    const canonical = resolveActionName(actionText);
    if (!canonical) return failure('bad-request', '不支援的操作。');
    const raw = isPlainObject(rawBody) ? rawBody : {};
    const payload = isPlainObject(raw.payload) ? raw.payload : {};
    const body = {};
    for (const [key, value] of Object.entries(raw)) {
      if (key === 'action' || key === 'payload') continue;
      body[key] = value;
    }
    for (const [key, value] of Object.entries(payload)) body[key] = value;

    try {
      if (canonical === 'getSetup') return getSetup();
      if (canonical === 'inspectVault') return inspectVault(body);
      if (canonical === 'setPrefs') return setPrefs(body, source);
      if (canonical === 'setupVault') return { ...(await setupVault(body, source)), action: canonical };
      if (canonical === 'switchVault') return { ...(await switchVault(body, source)), action: canonical };
      if (canonical === 'useDemoVault') return { ...useDemoVault(body, source), action: canonical };
      if (canonical === 'getSnapshot') return getSnapshot(body.month);
      if (canonical === 'getSummary') return getSummary({ month: body.month });
      if (canonical === 'queryItems') return queryItems(body);
      if (MUTATION_ACTION_SET.has(canonical)) {
        backfillNoopUntil = 0;
        if (!state.store) throw new VaultError('vault-not-configured', '尚未設定 Obsidian Vault。');
        const rawSnapshot = await state.store[canonical](body);
        const snapshot = withDemoFlag(rawSnapshot);
        emitVaultUpdated(canonical, snapshot, source);
        return {
          ok: true,
          action: canonical,
          snapshot,
          vaultPath: state.vaultPath,
          isDemo: state.isDemo,
          prefs: prefsSnapshot(),
        };
      }
      return failure('bad-request', '不支援的操作。');
    } catch (error) {
      if (error instanceof VaultError) return failure(error.code, error.message);
      return failure('internal', '工作台發生未預期的錯誤。');
    }
  }

  function emitNavigate(nav) {
    const input = isPlainObject(nav) ? nav : {};
    const navigation = {
      page: typeof input.page === 'string' && input.page ? input.page : null,
      month: typeof input.month === 'string' && input.month ? input.month : null,
      date: typeof input.date === 'string' && input.date ? input.date : null,
      caseId: typeof input.caseId === 'string' && input.caseId ? input.caseId : null,
      customerId: typeof input.customerId === 'string' && input.customerId ? input.customerId : null,
    };
    emit({ type: 'navigate', navigation, nonce: Date.now() });
    return navigation;
  }

  function emitToolActivity(activity) {
    const input = isPlainObject(activity) ? activity : {};
    const event = {
      type: 'tool_activity',
      tool: typeof input.tool === 'string' ? input.tool : '',
      status: typeof input.status === 'string' ? input.status : '',
      summary: typeof input.summary === 'string' ? input.summary : '',
      args: isPlainObject(input.args) ? input.args : {},
      nonce: Date.now(),
    };
    emit(event);
    return event;
  }

  load();

  return {
    configFile,
    demoVaultDir,
    demoTargetDir,
    get vaultPath() { return state.vaultPath; },
    get isDemo() { return state.isDemo; },
    get store() { return state.store; },
    get prefs() { return prefsSnapshot(); },
    prefsSnapshot,
    subscribe,
    emit,
    isConfigured,
    getSetup,
    getSnapshot,
    waitForBackgroundSync,
    setupVault,
    switchVault,
    useDemoVault,
    setPrefs,
    getSummary,
    queryItems,
    inspectVault,
    dispatchMutation,
    emitNavigate,
    emitToolActivity,
    snapshotCounts,
    resolveActionName,
    MUTATION_ACTIONS,
    CALENDAR_VIEWS,
    DISPLAY_MODES,
    DEFAULT_PREFS,
    normalizeRocOrIsoDate,
    removeDirectory,
  };
}

export default createHostService;
