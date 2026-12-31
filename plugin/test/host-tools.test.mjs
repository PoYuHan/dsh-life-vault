import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { fileURLToPath } from 'node:url';
import {
  createHostService,
  removeDirectory,
  normalizeRocOrIsoDate,
  MUTATION_ACTIONS,
  CALENDAR_VIEWS,
  DISPLAY_MODES,
  DEFAULT_PREFS,
} from '../lib/host-service.js';
import { createLifeVaultTools, registerLifeVaultTools } from '../lib/agent-tools.js';
import { apply } from '../index.js';
import { computeInsuranceAge, createVaultStore } from '../lib/vault.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const demoVault = path.resolve(here, '..', '..', 'demo-vault');
const FIXED_NOW = new Date('2026-12-22T15:00:00.000Z'); // Taipei 2026-12-22 23:00
const FIXED_TODAY = '2026-12-22';
const FIXED_MONTH = '2026-12';
const ROUTE = '/api/life-vault-apple-hig';
const EVENTS_ROUTE = '/api/life-vault-apple-hig/events';
const NAMES = ['open_life_vault', 'get_vault_summary', 'query_vault_items', 'manage_life_vault'];

function makeWorkspace() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-host-'));
  const vault = path.join(root, 'VaultCopy');
  fs.cpSync(demoVault, vault, { recursive: true });
  const configDir = path.join(root, 'config');
  return {
    root,
    vault,
    configFile: path.join(configDir, 'life-vault-apple-hig.json'),
    legacyFile: path.join(configDir, 'legacy.json'),
    demoTarget: path.join(configDir, 'life-vault-demo'),
  };
}

function makeService(ws, extra = {}) {
  return createHostService({
    vaultPath: ws.vault,
    configFile: ws.configFile,
    legacyConfigFile: ws.legacyFile,
    demoVaultDir: demoVault,
    demoTargetDir: ws.demoTarget,
    clock: () => FIXED_NOW,
    discoverEnv: false,
    ...extra,
  });
}

function writeLegacyVault(root) {
  fs.mkdirSync(path.join(root, '客戶'), { recursive: true });
  fs.mkdirSync(path.join(root, '案件'), { recursive: true });
  const customerNote = (name, relationLine) => [
    '---', `姓名: "${name}"`, '電話: "0912-000-000"', 'Email: ""', '狀態: "C"',
    '標籤: []', relationLine, '---', '', `# ${name}`, '', '## 備註', '', '## 拜訪紀錄', '',
    '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
  ].join('\n');
  fs.writeFileSync(path.join(root, '客戶', '王先生.md'), customerNote('王先生', '關係: ["林太太"]'), 'utf8');
  fs.writeFileSync(path.join(root, '客戶', '林太太.md'), customerNote('林太太', '關係: ["王先生"]'), 'utf8');
  fs.writeFileSync(path.join(root, '案件', '舊案.md'), [
    '---', 'title: "舊案"', '案件編號: ""', '客戶: 王先生', '狀態: "洽談中"',
    '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 舊案', '',
    '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
  ].join('\n'), 'utf8');
  return root;
}

function baselineSnapshot(vaultRoot = demoVault) {
  return createVaultStore({ root: vaultRoot, clock: () => FIXED_NOW }).snapshot({ month: FIXED_MONTH });
}

function createMockResponse() {
  const emitter = new EventEmitter();
  const res = {
    statusCode: 0,
    headers: {},
    chunks: [],
    ended: false,
    flushed: 0,
    setHeader(name, value) { this.headers[String(name).toLowerCase()] = value; },
    flushHeaders() { this.flushed++; },
    write(chunk) { this.chunks.push(String(chunk)); return true; },
    end(chunk) {
      if (chunk !== undefined && chunk !== null) this.chunks.push(String(chunk));
      this.ended = true;
      emitter.emit('close');
    },
    on(event, listener) { emitter.on(event, listener); return this; },
    emit(event, ...args) { return emitter.emit(event, ...args); },
  };
  return res;
}

function createMockRequest({ method = 'GET', url = ROUTE, body = null, headers = {} } = {}) {
  const emitter = new EventEmitter();
  return {
    method,
    url,
    headers: { ...headers },
    on(event, listener) { emitter.on(event, listener); return this; },
    emit(event, ...args) { return emitter.emit(event, ...args); },
    async *[Symbol.asyncIterator]() {
      if (body !== null) {
        const text = typeof body === 'string' ? body : JSON.stringify(body);
        yield Buffer.from(text, 'utf8');
      }
    },
  };
}

function parseJsonResponse(res) {
  return JSON.parse(res.chunks.join(''));
}

function parseSseFrames(chunks) {
  return chunks.join('')
    .split('\n\n')
    .map(block => {
      let event = null;
      let data = null;
      for (const line of block.split('\n')) {
        if (line.startsWith('event: ')) event = line.slice(7);
        else if (line.startsWith('data: ')) data = JSON.parse(line.slice(6));
      }
      return event ? { event, data, raw: block } : null;
    })
    .filter(Boolean);
}

function createMockCtx() {
  const routes = new Map();
  const tools = new Map();
  const labels = [];
  const ctx = {
    logger: { error() {}, warn() {}, info() {} },
    effect(factory, label) { labels.push(label); return factory(); },
    webServer: {
      register(route) {
        routes.set(route.path, route);
        return () => routes.delete(route.path);
      },
    },
    tools: {
      register(tool) {
        tools.set(tool.name, tool);
        return () => tools.delete(tool.name);
      },
    },
  };
  return { ctx, routes, tools, labels };
}

async function invoke(route, req, peer) {
  const res = createMockResponse();
  await route.handler(req, res, peer);
  return res;
}

const OWNER = { principal: { kind: 'owner' } };
const GUEST = { principal: { kind: 'guest' } };

test('host-service exports constants and normalizes ISO / ROC dates', () => {
  assert.equal(MUTATION_ACTIONS.length, 28);
  assert.ok(MUTATION_ACTIONS.includes('createCase'));
  assert.ok(MUTATION_ACTIONS.includes('updateCaseMeta'));
  assert.ok(MUTATION_ACTIONS.includes('renameRoutineCategory'));
  assert.deepEqual(CALENDAR_VIEWS, ['month', 'week']);
  assert.deepEqual(DISPLAY_MODES, ['cards', 'list']);
  assert.deepEqual(DEFAULT_PREFS, { calendarView: 'month', defaultDisplayMode: 'cards' });

  assert.equal(normalizeRocOrIsoDate('115/12/29'), '2026-12-29');
  assert.equal(normalizeRocOrIsoDate('115-1-5'), '2026-01-05');
  assert.equal(normalizeRocOrIsoDate('115年12月29日'), '2026-12-29');
  assert.equal(normalizeRocOrIsoDate('民國 115 年 12 月 29 日'), '2026-12-29');
  assert.equal(normalizeRocOrIsoDate('1/1/1'), '1912-01-01');
  assert.equal(normalizeRocOrIsoDate('2026-12-29'), '2026-12-29');
  assert.equal(normalizeRocOrIsoDate('2026/12/9'), '2026-12-09');
  assert.equal(normalizeRocOrIsoDate('2024-02-29'), '2024-02-29');
  assert.equal(normalizeRocOrIsoDate('2026-02-30'), null);
  assert.equal(normalizeRocOrIsoDate('2026-02-29'), null);
  assert.equal(normalizeRocOrIsoDate('251/12/29'), null);
  assert.equal(normalizeRocOrIsoDate('1880-01-01'), null);
  assert.equal(normalizeRocOrIsoDate('115/12/29 extra'), null);
  assert.equal(normalizeRocOrIsoDate('abc'), null);
  assert.equal(normalizeRocOrIsoDate(''), null);
  assert.equal(normalizeRocOrIsoDate(null), null);
});

test('removeDirectory removes nested trees and tolerates missing paths', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-rm-'));
  const nested = path.join(dir, 'a', 'b');
  fs.mkdirSync(nested, { recursive: true });
  fs.writeFileSync(path.join(nested, 'file.txt'), 'x', 'utf8');
  removeDirectory(dir);
  assert.equal(fs.existsSync(dir), false);
  removeDirectory(dir);
});

test('the four agent tools satisfy the DSH tool definition contract and register via ctx.effect', () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tools = createLifeVaultTools(service);
    assert.deepEqual(tools.map(tool => tool.name), NAMES);
    for (const tool of tools) {
      assert.equal(typeof tool.name, 'string');
      assert.equal(tool.host, 'independent');
      assert.equal(typeof tool.description, 'string');
      assert.ok(tool.description.length > 10);
      assert.equal(tool.parameters.type, 'object');
      assert.equal(typeof tool.parameters.properties, 'object');
      assert.equal(tool.output.schema.type, 'object');
      assert.equal(typeof tool.output.schema.properties, 'object');
      assert.equal(typeof tool.output.render, 'function');
      assert.equal(typeof tool.execute, 'function');
      assert.equal(typeof tool.presentCall, 'function');
      assert.equal(typeof tool.presentResult, 'function');

      const rendered = tool.output.render({}, { ok: false, error: { code: 'x', message: '錯誤訊息' } });
      assert.ok(Array.isArray(rendered) && rendered.length === 1);
      assert.equal(rendered[0].type, 'text');
      assert.equal(typeof rendered[0].text, 'string');

      const call = tool.presentCall({ action: 'getSetup' });
      assert.equal(call.card, 'generic');
      assert.equal(typeof call.title, 'string');
      assert.ok(['read', 'edit', 'other'].includes(call.kind));
      assert.equal(typeof call.rawInput, 'object');

      const presented = tool.presentResult({}, { ok: false, error: { code: 'x', message: 'x' } });
      assert.equal(typeof presented.title, 'string');
      assert.equal(presented.isError, true);
      assert.deepEqual(presented.rawOutput, { ok: false, error: { code: 'x', message: 'x' } });
    }

    assert.deepEqual(registerLifeVaultTools(null, service), []);
    assert.deepEqual(registerLifeVaultTools({}, service), []);
    assert.deepEqual(registerLifeVaultTools({ tools: {} }, service), []);

    const registered = [];
    const labels = [];
    const ctx = {
      tools: { register(tool) { registered.push(tool); return () => {}; } },
      effect(factory, label) { labels.push(label); return factory(); },
    };
    const names = registerLifeVaultTools(ctx, service);
    assert.deepEqual(names, NAMES);
    assert.deepEqual(registered.map(tool => tool.name), NAMES);
    assert.deepEqual(labels, NAMES.map(name => 'life-vault-apple-hig: tool ' + name));
  } finally {
    removeDirectory(ws.root);
  }
});

test('open_life_vault validates month/date, accepts ROC dates, and emits navigate + tool_activity events', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'open_life_vault');
    const events = [];
    const unsubscribe = service.subscribe(event => events.push(event));

    const badMonth = await tool.execute({ month: '2026-13' });
    assert.equal(badMonth.ok, false);
    assert.match(badMonth.message, /YYYY-MM/);
    assert.equal(badMonth.error.code, 'bad-request');

    const badDate = await tool.execute({ date: '2026-02-30' });
    assert.equal(badDate.ok, false);
    assert.equal(badDate.error.code, 'bad-request');

    const badPage = await tool.execute({ page: 'settings' });
    assert.equal(badPage.ok, false);

    assert.equal(events.filter(event => event.type === 'navigate').length, 0);
    assert.ok(events.some(event => event.type === 'tool_activity' && event.status === 'error'));

    const opened = await tool.execute({ page: 'calendar', date: '115/12/29' });
    assert.equal(opened.ok, true);
    assert.equal(opened.configured, true);
    assert.equal(opened.isDemo, false);
    assert.equal(opened.navigation.page, 'calendar');
    assert.equal(opened.navigation.date, '2026-12-29');
    assert.equal(opened.vaultPath, path.resolve(ws.vault));
    assert.match(opened.message, /開啟客戶管理工作台/);

    const navigations = events.filter(event => event.type === 'navigate');
    assert.equal(navigations.length, 1);
    assert.deepEqual(navigations[0].navigation, opened.navigation);
    assert.equal(typeof navigations[0].nonce, 'number');

    const activity = events.filter(event => event.type === 'tool_activity' && event.tool === 'open_life_vault');
    assert.ok(activity.some(event => event.status === 'running'));
    assert.ok(activity.some(event => event.status === 'done'));

    const rendered = tool.output.render({}, opened)[0].text;
    assert.match(rendered, /客戶管理工作台/);
    assert.match(rendered, /2026-12-29/);

    unsubscribe();
    const countBefore = events.length;
    const afterUnsubscribe = await tool.execute({ page: 'cases' });
    assert.equal(afterUnsubscribe.ok, true);
    assert.equal(afterUnsubscribe.navigation.page, 'cases');
    assert.equal(events.length, countBefore);
  } finally {
    removeDirectory(ws.root);
  }
});

test('get_vault_summary returns accurate counts and renders Traditional Chinese text', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'get_vault_summary');
    const baseline = baselineSnapshot(ws.vault);
    const summary = await tool.execute({});

    assert.equal(summary.ok, true);
    assert.equal(summary.configured, true);
    assert.equal(summary.vaultName, path.basename(ws.vault));
    assert.equal(summary.vaultPath, path.resolve(ws.vault));
    assert.equal(summary.isDemo, false);
    assert.equal(summary.today, FIXED_TODAY);
    assert.equal(summary.month, FIXED_MONTH);
    assert.deepEqual(summary.counts, {
      cases: baseline.cases.length,
      openCases: baseline.cases.filter(item => !item.closed).length,
      customers: baseline.customers.length,
      routines: baseline.routines.length,
      selfEvents: baseline.selfEvents.length,
      todayTasks: baseline.todayDay.tasks.length,
      todayPendingTodos: baseline.todayDay.tasks.filter(task => !task.done).length,
    });
    assert.ok(summary.counts.cases > 0);
    assert.ok(summary.counts.openCases > 0);
    assert.ok(summary.counts.customers > 0);
    assert.ok(summary.todayPendingTodos.length > 0);
    assert.ok(summary.todayPendingTodos.length <= 20);
    assert.ok(summary.activeCases.length <= 25);
    assert.ok(summary.upcomingEvents.length <= 25);

    const text = tool.output.render({}, summary)[0].text;
    assert.match(text, /客戶管理工作台摘要/);
    assert.match(text, new RegExp(`案件 ${baseline.cases.length}`));
    assert.match(text, new RegExp(FIXED_TODAY));

    const unconfigured = createHostService({
      configFile: path.join(ws.root, 'empty-config.json'),
      legacyConfigFile: path.join(ws.root, 'no-legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(ws.root, 'unused-demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const missing = await createLifeVaultTools(unconfigured)
      .find(item => item.name === 'get_vault_summary')
      .execute({});
    assert.equal(missing.ok, false);
    assert.equal(missing.configured, false);
    assert.equal(missing.error.code, 'vault-not-configured');
  } finally {
    removeDirectory(ws.root);
  }
});

test('query_vault_items filters cases, customers, events, todos, and self events', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'query_vault_items');

    const cases = await tool.execute({ kind: 'cases', query: '王先生' });
    assert.equal(cases.ok, true);
    assert.equal(cases.kind, 'cases');
    assert.ok(cases.total >= 1);
    assert.ok(cases.items.every(item => `${item.title} ${item.customer}`.includes('王先生')));

    const customers = await tool.execute({ kind: 'customers', query: '王' });
    assert.equal(customers.ok, true);
    assert.ok(customers.total >= 1);
    assert.ok(customers.items.every(item => item.name.includes('王')));

    const events = await tool.execute({ kind: 'events', month: FIXED_MONTH });
    assert.equal(events.ok, true);
    assert.ok(events.total >= 1);
    assert.ok(events.items.every(item => item.date.startsWith(FIXED_MONTH)));
    assert.ok(events.items.length <= 100);

    const todosPending = await tool.execute({ kind: 'todos', date: FIXED_TODAY, status: 'pending' });
    assert.equal(todosPending.ok, true);
    assert.ok(todosPending.total >= 1);
    assert.ok(todosPending.items.every(item => item.date === FIXED_TODAY && item.done === false));

    const todosDone = await tool.execute({ kind: 'todos', date: FIXED_TODAY, status: 'done' });
    assert.equal(todosDone.ok, true);
    assert.equal(todosDone.total, 0);

    const selfEvents = await tool.execute({ kind: 'selfEvents', month: FIXED_MONTH });
    assert.equal(selfEvents.ok, true);
    assert.ok(selfEvents.total >= 1);
    assert.ok(selfEvents.items.every(item => item.date.startsWith(FIXED_MONTH)));

    const rocDate = await tool.execute({ kind: 'events', date: '115/12/29' });
    assert.equal(rocDate.ok, true);
    assert.equal(rocDate.filters.date, '2026-12-29');
    assert.ok(rocDate.total >= 1);
    assert.ok(rocDate.items.every(item => item.date === '2026-12-29'));

    const all = await tool.execute({ kind: 'all', query: '王先生' });
    assert.equal(all.ok, true);
    assert.equal(all.kind, 'all');
    assert.ok(all.groups.cases && all.groups.customers && all.groups.events && all.groups.todos && all.groups.selfEvents);
    assert.ok(all.groups.cases.total >= 1);
    assert.ok(all.groups.events.total >= 1);
    assert.ok(all.groups.todos.total <= 100);

    assert.match(tool.output.render({}, events)[0].text, /查詢結果/);
    assert.match(tool.output.render({}, all)[0].text, /客戶管理工作台查詢/);

    const unconfigured = createHostService({
      configFile: path.join(ws.root, 'empty-config.json'),
      legacyConfigFile: path.join(ws.root, 'no-legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(ws.root, 'unused-demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const missing = await createLifeVaultTools(unconfigured)
      .find(item => item.name === 'query_vault_items')
      .execute({ kind: 'cases' });
    assert.equal(missing.ok, false);
    assert.equal(missing.error.code, 'vault-not-configured');
  } finally {
    removeDirectory(ws.root);
  }
});

test('manage_life_vault runs store mutations, keeps receipts compact, and broadcasts vault_updated', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    const events = [];
    const unsubscribe = service.subscribe(event => events.push(event));
    const baseline = baselineSnapshot(ws.vault);
    const customer = baseline.customers[0];

    const created = await tool.execute({
      action: 'create_case',
      payload: {
        customer: customer.name,
        title: '整合測試案件',
        status: '洽談中',
        next: '聯絡客戶確認需求',
        due: '2026-12-30',
        note: '整合測試',
      },
    });
    assert.equal(created.ok, true);
    assert.equal(created.action, 'createCase');
    assert.equal(created.counts.cases, baseline.cases.length + 1);
    assert.equal(created.counts.openCases, baseline.cases.filter(item => !item.closed).length + 1);
    assert.equal(created.isDemo, false);
    assert.equal(created.vaultPath, path.resolve(ws.vault));
    assert.equal('snapshot' in created, false, 'receipt must not include the full snapshot');

    const afterCreate = service.getSnapshot(FIXED_MONTH).snapshot;
    const createdCase = afterCreate.cases.find(item => item.title === '整合測試案件');
    assert.ok(createdCase);
    let updates = events.filter(event => event.type === 'vault_updated');
    assert.equal(updates.length, 1);
    assert.equal(updates[0].action, 'createCase');
    assert.equal(updates[0].source, 'agent');
    assert.equal(updates[0].isDemo, false);
    assert.equal(updates[0].vaultPath, path.resolve(ws.vault));
    assert.equal(updates[0].snapshot.isDemo, false);
    assert.equal(typeof updates[0].nonce, 'number');
    assert.ok(updates[0].snapshot.cases.some(item => item.id === createdCase.id));

    const completed = await tool.execute({ action: 'complete_case', payload: { id: createdCase.id } });
    assert.equal(completed.ok, true);
    assert.equal(completed.action, 'completeCase');
    const afterComplete = service.getSnapshot(FIXED_MONTH).snapshot;
    const completedCase = afterComplete.cases.find(item => item.id === createdCase.id);
    assert.ok(completedCase.events.some(event => event.completed === true));

    const pendingTask = afterComplete.todayDay.tasks.find(task => !task.done);
    assert.ok(pendingTask);
    const toggled = await tool.execute({ action: 'toggle_todo', id: pendingTask.id, done: true });
    assert.equal(toggled.ok, true);
    assert.equal(toggled.action, 'toggleTask');
    const afterToggle = service.getSnapshot(FIXED_MONTH).snapshot;
    assert.equal(afterToggle.todayDay.tasks.find(task => task.id === pendingTask.id).done, true);
    assert.equal(toggled.counts.todayPendingTodos, afterComplete.todayDay.tasks.filter(task => !task.done).length - 1);

    const visit = await tool.execute({
      action: 'add_customer_visit',
      payload: { id: customer.id, date: '2026-12-30', title: '整合測試拜訪', note: '測試備註' },
    });
    assert.equal(visit.ok, true);
    assert.equal(visit.action, 'addCustomerVisit');
    const afterVisit = service.getSnapshot(FIXED_MONTH).snapshot;
    const visited = afterVisit.customers.find(item => item.id === customer.id);
    assert.ok(visited.visits.some(item => item.title === '整合測試拜訪'));

    updates = events.filter(event => event.type === 'vault_updated');
    assert.deepEqual(updates.map(event => event.action), ['createCase', 'completeCase', 'toggleTask', 'addCustomerVisit']);
    for (const update of updates) {
      assert.ok(update.snapshot && Array.isArray(update.snapshot.cases));
      assert.equal(update.snapshot.isDemo, false);
      assert.equal(typeof update.vaultPath, 'string');
      assert.equal(typeof update.nonce, 'number');
      assert.equal(update.source, 'agent');
    }

    const activities = events.filter(event => event.type === 'tool_activity' && event.tool === 'manage_life_vault');
    assert.ok(activities.some(event => event.status === 'running'));
    assert.ok(activities.some(event => event.status === 'done'));

    const rendered = tool.output.render({ action: 'create_case' }, created)[0].text;
    assert.match(rendered, /操作成功/);
    assert.match(rendered, /createCase/);

    const unknown = await tool.execute({ action: 'explode_vault' });
    assert.equal(unknown.ok, false);
    assert.equal(unknown.error.code, 'bad-request');
    assert.equal(unknown.counts, null);

    const missingAction = await tool.execute({});
    assert.equal(missingAction.ok, false);
    assert.equal(missingAction.error.code, 'bad-request');

    const call = tool.presentCall({ action: 'createCase' });
    assert.equal(call.kind, 'edit');
    assert.equal(tool.presentCall({ action: 'getSetup' }).kind, 'read');
    const presented = tool.presentResult({ action: 'createCase' }, created);
    assert.equal(presented.isError, false);
    assert.equal(presented.rawOutput, created);

    unsubscribe();
  } finally {
    removeDirectory(ws.root);
  }
});

test('manage_life_vault exposes syncToCustomer and mirrors addCaseEvent into the customer 拜訪紀錄', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    assert.ok(tool.parameters.properties.syncToCustomer);
    assert.equal(tool.parameters.properties.syncToCustomer.type, 'boolean');
    assert.match(tool.parameters.properties.syncToCustomer.description, /拜訪紀錄/);

    const created = await tool.execute({
      action: 'create_case',
      payload: {
        customer: '李先生', title: '工具鏡像案件', next: '聯絡客戶', due: '2026-12-30',
      },
    });
    assert.equal(created.ok, true);
    let snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    const caseItem = snapshot.cases.find(item => item.title === '工具鏡像案件');
    assert.ok(caseItem);
    const beforeVisits = snapshot.customers.find(item => item.name === '李先生').visits.slice();

    const added = await tool.execute({
      action: 'add_case_event',
      payload: { id: caseItem.id, next: '工具新增下一步', due: '2026-12-31', note: '工具備註' },
    });
    assert.equal(added.ok, true);
    snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '工具新增下一步');
    assert.ok(event);
    let visits = snapshot.customers.find(item => item.name === '李先生').visits;
    assert.equal(visits.length, beforeVisits.length + 1);
    const mirrored = visits.find(item => item.eventId === event.id);
    assert.ok(mirrored);
    assert.equal(mirrored.binding, 'case');
    assert.equal(mirrored.completed, false);
    assert.equal(mirrored.date, '2026-12-31');
    assert.equal(mirrored.title, '工具新增下一步');
    assert.deepEqual(mirrored.bullets, ['案件：工具鏡像案件', '工具備註']);

    const skipped = await tool.execute({
      action: 'add_case_event',
      payload: {
        id: caseItem.id, next: '工具不同步下一步', due: '2027-01-02', note: '不應同步', syncToCustomer: false,
      },
    });
    assert.equal(skipped.ok, true);
    snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    const skippedEvent = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '工具不同步下一步');
    assert.ok(skippedEvent);
    visits = snapshot.customers.find(item => item.name === '李先生').visits;
    assert.equal(visits.length, beforeVisits.length + 1);
    assert.equal(visits.some(item => item.eventId === skippedEvent.id), false);
  } finally {
    removeDirectory(ws.root);
  }
});

test('setPrefs persists defaultDisplayMode alongside calendarView and validates through manage_life_vault', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const events = [];
    service.subscribe(event => events.push(event));
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    assert.equal(tool.parameters.properties.defaultDisplayMode.type, 'string');
    assert.deepEqual(tool.parameters.properties.defaultDisplayMode.enum, ['cards', 'list']);
    assert.deepEqual(service.getSetup().prefs, { calendarView: 'month', defaultDisplayMode: 'cards' });

    // Direct service.setPrefs: setting only defaultDisplayMode preserves calendarView.
    const direct = service.setPrefs({ defaultDisplayMode: 'list' });
    assert.equal(direct.ok, true);
    assert.deepEqual(direct.prefs, { calendarView: 'month', defaultDisplayMode: 'list' });
    assert.deepEqual(service.getSetup().prefs, { calendarView: 'month', defaultDisplayMode: 'list' });
    let saved = JSON.parse(fs.readFileSync(ws.configFile, 'utf8'));
    assert.deepEqual(saved.prefs, { calendarView: 'month', defaultDisplayMode: 'list' });
    assert.ok(events.some(event => event.type === 'vault_updated'
      && event.action === 'setPrefs'
      && event.prefs.calendarView === 'month'
      && event.prefs.defaultDisplayMode === 'list'));

    // Persisted prefs survive a fresh service reload.
    const reloaded = makeService(ws);
    assert.deepEqual(reloaded.getSetup().prefs, { calendarView: 'month', defaultDisplayMode: 'list' });

    // manage_life_vault: setting only calendarView preserves defaultDisplayMode.
    const viewResult = await tool.execute({ action: 'setPrefs', calendarView: 'week' });
    assert.equal(viewResult.ok, true);
    assert.deepEqual(viewResult.prefs, { calendarView: 'week', defaultDisplayMode: 'list' });
    assert.deepEqual(service.getSetup().prefs, { calendarView: 'week', defaultDisplayMode: 'list' });
    saved = JSON.parse(fs.readFileSync(ws.configFile, 'utf8'));
    assert.deepEqual(saved.prefs, { calendarView: 'week', defaultDisplayMode: 'list' });

    // manage_life_vault: setting only defaultDisplayMode preserves calendarView.
    const modeResult = await tool.execute({ action: 'set_prefs', defaultDisplayMode: 'cards' });
    assert.equal(modeResult.ok, true);
    assert.deepEqual(modeResult.prefs, { calendarView: 'week', defaultDisplayMode: 'cards' });
    assert.deepEqual(makeService(ws).getSetup().prefs, { calendarView: 'week', defaultDisplayMode: 'cards' });

    // Both fields at once through payload.
    const both = await tool.execute({
      action: 'setPrefs',
      payload: { calendarView: 'month', defaultDisplayMode: 'list' },
    });
    assert.equal(both.ok, true);
    assert.deepEqual(both.prefs, { calendarView: 'month', defaultDisplayMode: 'list' });

    // Invalid values and empty requests are rejected without changing state or config.
    const before = JSON.parse(fs.readFileSync(ws.configFile, 'utf8'));
    const badMode = await tool.execute({ action: 'setPrefs', defaultDisplayMode: 'grid' });
    assert.equal(badMode.ok, false);
    assert.equal(badMode.error.code, 'bad-request');
    const badView = await tool.execute({ action: 'setPrefs', calendarView: 'year' });
    assert.equal(badView.ok, false);
    assert.equal(badView.error.code, 'bad-request');
    const nothing = await tool.execute({ action: 'setPrefs' });
    assert.equal(nothing.ok, false);
    assert.equal(nothing.error.code, 'bad-request');
    const directBad = service.setPrefs({ defaultDisplayMode: 'grid' });
    assert.equal(directBad.ok, false);
    assert.equal(directBad.error.code, 'bad-request');
    const directNothing = service.setPrefs({});
    assert.equal(directNothing.ok, false);
    assert.equal(directNothing.error.code, 'bad-request');
    assert.deepEqual(service.getSetup().prefs, { calendarView: 'month', defaultDisplayMode: 'list' });
    assert.deepEqual(JSON.parse(fs.readFileSync(ws.configFile, 'utf8')), before);
  } finally {
    removeDirectory(ws.root);
  }
});

test('manage_life_vault switches vaults, resets the demo vault, and updates prefs', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    const events = [];
    service.subscribe(event => events.push(event));
    const baseline = baselineSnapshot(ws.vault);

    // setPrefs
    const prefResult = await tool.execute({ action: 'set_prefs', calendarView: 'week' });
    assert.equal(prefResult.ok, true);
    assert.equal(prefResult.action, 'setPrefs');
    assert.equal(prefResult.prefs.calendarView, 'week');
    assert.equal(service.getSetup().prefs.calendarView, 'week');
    const savedConfig = JSON.parse(fs.readFileSync(ws.configFile, 'utf8'));
    assert.equal(savedConfig.prefs.calendarView, 'week');

    const badPrefs = await tool.execute({ action: 'setPrefs', calendarView: 'year' });
    assert.equal(badPrefs.ok, false);
    assert.equal(badPrefs.error.code, 'bad-request');
    assert.equal(service.getSetup().prefs.calendarView, 'week');

    // setupVault rejects when already configured
    const freshSetupPath = path.join(ws.root, 'ShouldNotBeCreated');
    const rejected = await tool.execute({ action: 'setupVault', path: freshSetupPath });
    assert.equal(rejected.ok, false);
    assert.equal(rejected.error.code, 'vault-already-configured');
    assert.equal(fs.existsSync(freshSetupPath), false);
    await assert.rejects(
      () => service.setupVault({ path: freshSetupPath }),
      error => { assert.equal(error.code, 'vault-already-configured'); return true; },
    );

    // setupVault on an unconfigured service creates and seeds a fresh vault
    const freshRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-setup-'));
    try {
      const freshService = createHostService({
        configFile: path.join(freshRoot, 'config', 'host.json'),
        legacyConfigFile: path.join(freshRoot, 'config', 'legacy.json'),
        demoVaultDir: demoVault,
        demoTargetDir: path.join(freshRoot, 'config', 'life-vault-demo'),
        clock: () => FIXED_NOW,
        discoverEnv: false,
      });
      const freshEvents = [];
      freshService.subscribe(event => freshEvents.push(event));
      const setupPath = path.join(freshRoot, '壽險行事曆Vault');
      const setupResult = await freshService.setupVault({ path: setupPath });
      assert.equal(setupResult.ok, true);
      assert.equal(setupResult.isDemo, false);
      assert.equal(setupResult.vaultPath, path.resolve(setupPath));
      assert.equal(setupResult.snapshot.cases.length, 0);
      assert.ok(fs.existsSync(path.join(setupPath, 'AGENTS.md')));
      assert.ok(fs.existsSync(path.join(setupPath, '00_使用說明.md')));
      assert.ok(fs.statSync(path.join(setupPath, '案件')).isDirectory());
      const freshConfig = JSON.parse(fs.readFileSync(path.join(freshRoot, 'config', 'host.json'), 'utf8'));
      assert.equal(freshConfig.vaultPath, path.resolve(setupPath));
      assert.equal(freshConfig.isDemo, false);
      const setupUpdates = freshEvents.filter(event => event.type === 'vault_updated');
      assert.equal(setupUpdates.length, 1);
      assert.equal(setupUpdates[0].action, 'setupVault');
      assert.equal(setupUpdates[0].isDemo, false);
    } finally {
      removeDirectory(freshRoot);
    }

    // switchVault to an already populated copy attaches directly
    const populated = path.join(ws.root, 'PopulatedVault');
    fs.cpSync(demoVault, populated, { recursive: true });
    const switched = await tool.execute({ action: 'switch_vault', payload: { path: populated } });
    assert.equal(switched.ok, true);
    assert.equal(switched.action, 'switchVault');
    assert.equal(switched.isDemo, false);
    assert.equal(switched.vaultPath, path.resolve(populated));
    assert.equal(switched.counts.cases, baseline.cases.length);
    assert.ok(fs.existsSync(path.join(populated, 'AGENTS.md')));
    const afterSwitch = service.getSnapshot(FIXED_MONTH).snapshot;
    assert.equal(afterSwitch.cases.length, baseline.cases.length);
    let switchUpdates = events.filter(event => event.type === 'vault_updated' && event.action === 'switchVault');
    assert.equal(switchUpdates.length, 1);
    assert.equal(switchUpdates[0].vaultPath, path.resolve(populated));

    // switchVault to a missing folder initializes and seeds an empty vault
    const emptyPath = path.join(ws.root, 'NewVault');
    const switchedNew = await tool.execute({ action: 'switchVault', path: emptyPath });
    assert.equal(switchedNew.ok, true);
    assert.equal(switchedNew.vaultPath, path.resolve(emptyPath));
    assert.equal(switchedNew.counts.cases, 0);
    assert.ok(fs.statSync(path.join(emptyPath, '客戶')).isDirectory());
    assert.ok(fs.existsSync(path.join(emptyPath, 'AGENTS.md')));

    const missingPath = await tool.execute({ action: 'switchVault' });
    assert.equal(missingPath.ok, false);
    assert.equal(missingPath.error.code, 'path-required');

    // useDemoVault (snake_case alias) copies the bundled demo vault and resets on demand
    const demoResult = await tool.execute({ action: 'use_demo_vault', reset: true });
    assert.equal(demoResult.ok, true);
    assert.equal(demoResult.action, 'useDemoVault');
    assert.equal(demoResult.isDemo, true);
    assert.equal(demoResult.vaultPath, path.resolve(ws.demoTarget));
    assert.equal(demoResult.counts.cases, baseline.cases.length);
    assert.equal(service.getSetup().isDemo, true);
    assert.ok(fs.existsSync(path.join(ws.demoTarget, '案件')));
    const demoConfig = JSON.parse(fs.readFileSync(ws.configFile, 'utf8'));
    assert.equal(demoConfig.isDemo, true);
    assert.equal(demoConfig.vaultPath, path.resolve(ws.demoTarget));

    const removedFile = path.join(ws.demoTarget, '首頁.md');
    assert.ok(fs.existsSync(removedFile));
    fs.unlinkSync(removedFile);
    const reused = await tool.execute({ action: 'useDemoVault' });
    assert.equal(reused.ok, true);
    assert.equal(fs.existsSync(removedFile), false, 'without reset the existing demo copy is reused');
    const reset = await tool.execute({ action: 'useDemoVault', reset: 'true' });
    assert.equal(reset.ok, true);
    assert.equal(fs.existsSync(removedFile), true, 'reset restores the demo vault copy');

    switchUpdates = events.filter(event => event.type === 'vault_updated' && event.action === 'useDemoVault');
    assert.ok(switchUpdates.length >= 2);
    assert.equal(switchUpdates[switchUpdates.length - 1].isDemo, true);
    assert.equal(switchUpdates[switchUpdates.length - 1].snapshot.isDemo, true);

    const setupState = await tool.execute({ action: 'get_setup' });
    assert.equal(setupState.ok, true);
    assert.equal(setupState.configured, true);
    assert.equal(setupState.isDemo, true);
  } finally {
    removeDirectory(ws.root);
  }
});

test('HTTP routes enforce owner auth, dispatch actions, raise the body limit, and stream SSE live events', async () => {
  const ws = makeWorkspace();
  try {
    const { ctx, routes, tools, labels } = createMockCtx();
    apply(ctx, {
      configFile: ws.configFile,
      legacyConfigFile: ws.legacyFile,
      vaultPath: ws.vault,
      demoVaultDir: demoVault,
      demoTargetDir: ws.demoTarget,
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });

    assert.deepEqual(labels.sort(), [
      'life-vault-apple-hig: tool get_vault_summary',
      'life-vault-apple-hig: tool manage_life_vault',
      'life-vault-apple-hig: tool open_life_vault',
      'life-vault-apple-hig: tool query_vault_items',
      'life-vault-apple-hig: vault API',
      'life-vault-apple-hig: vault events',
    ].sort());
    assert.deepEqual(Array.from(tools.keys()).sort(), NAMES.slice().sort());

    const api = routes.get(ROUTE);
    const eventsRoute = routes.get(EVENTS_ROUTE);
    assert.ok(api, 'API route registered');
    assert.ok(eventsRoute, 'events route registered');
    assert.equal(api.kind, 'exact');
    assert.equal(api.auth, 'required');
    assert.equal(eventsRoute.kind, 'exact');
    assert.equal(eventsRoute.auth, 'required');

    // Owner-only auth on both routes
    const forbidden = await invoke(api, createMockRequest({ url: ROUTE + '?setup=1' }), GUEST);
    assert.equal(forbidden.statusCode, 403);
    assert.equal(parseJsonResponse(forbidden).error.code, 'forbidden');
    const forbiddenMissing = await invoke(api, createMockRequest({ url: ROUTE + '?setup=1' }), null);
    assert.equal(forbiddenMissing.statusCode, 403);
    const forbiddenEvents = await invoke(eventsRoute, createMockRequest({ url: EVENTS_ROUTE }), GUEST);
    assert.equal(forbiddenEvents.statusCode, 403);
    assert.equal(parseJsonResponse(forbiddenEvents).error.code, 'forbidden');

    // GET setup
    const setupRes = await invoke(api, createMockRequest({ url: ROUTE + '?setup=1' }), OWNER);
    assert.equal(setupRes.statusCode, 200);
    const setupBody = parseJsonResponse(setupRes);
    assert.equal(setupBody.ok, true);
    assert.equal(setupBody.configured, true);
    assert.equal(setupBody.vaultPath, path.resolve(ws.vault));
    assert.equal(setupBody.isDemo, false);
    assert.equal(setupBody.prefs.calendarView, 'month');

    // GET snapshot
    const snapshotRes = await invoke(api, createMockRequest({ url: ROUTE + '?month=' + FIXED_MONTH }), OWNER);
    assert.equal(snapshotRes.statusCode, 200);
    const snapshotBody = parseJsonResponse(snapshotRes);
    assert.equal(snapshotBody.ok, true);
    assert.equal(snapshotBody.snapshot.month, FIXED_MONTH);
    assert.equal(snapshotBody.snapshot.isDemo, false);
    assert.equal(snapshotBody.vaultPath, path.resolve(ws.vault));
    assert.equal(snapshotBody.isDemo, false);
    assert.equal(snapshotBody.prefs.calendarView, 'month');

    // GET summary
    const baseline = baselineSnapshot(ws.vault);
    const summaryRes = await invoke(api, createMockRequest({ url: ROUTE + '?summary=1&month=' + FIXED_MONTH }), OWNER);
    assert.equal(summaryRes.statusCode, 200);
    const summaryBody = parseJsonResponse(summaryRes);
    assert.equal(summaryBody.ok, true);
    assert.equal(summaryBody.counts.cases, baseline.cases.length);
    assert.equal(summaryBody.today, FIXED_TODAY);

    // POST getSummary / queryItems
    const postSummary = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'getSummary', month: FIXED_MONTH },
    }), OWNER);
    assert.equal(postSummary.statusCode, 200);
    assert.equal(parseJsonResponse(postSummary).counts.customers, baseline.customers.length);

    const postQuery = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'queryItems', kind: 'cases', query: '王先生' },
    }), OWNER);
    assert.equal(postQuery.statusCode, 200);
    const queryBody = parseJsonResponse(postQuery);
    assert.equal(queryBody.ok, true);
    assert.ok(queryBody.total >= 1);

    // POST setPrefs
    const postPrefs = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'setPrefs', calendarView: 'week' },
    }), OWNER);
    assert.equal(postPrefs.statusCode, 200);
    assert.equal(parseJsonResponse(postPrefs).prefs.calendarView, 'week');
    const setupAfterPrefs = parseJsonResponse(await invoke(api, createMockRequest({ url: ROUTE + '?setup=1' }), OWNER));
    assert.equal(setupAfterPrefs.prefs.calendarView, 'week');

    // POST toggleTask (one of the 28 store mutations)
    const taskId = baseline.todayDay.tasks.find(task => !task.done).id;
    const postToggle = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'toggleTask', id: taskId, done: true, month: FIXED_MONTH },
    }), OWNER);
    assert.equal(postToggle.statusCode, 200);
    const toggleBody = parseJsonResponse(postToggle);
    assert.equal(toggleBody.ok, true);
    assert.equal(toggleBody.action, 'toggleTask');
    assert.equal(toggleBody.snapshot.todayDay.tasks.find(task => task.id === taskId).done, true);

    // POST setupVault without path and when already configured
    const postNoPath = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'setupVault', path: '   ' },
    }), OWNER);
    assert.equal(postNoPath.statusCode, 400);
    assert.equal(parseJsonResponse(postNoPath).error.code, 'path-required');

    const postSetupAgain = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'setupVault', path: path.join(ws.root, 'AnotherVault') },
    }), OWNER);
    assert.equal(postSetupAgain.statusCode, 409);
    assert.equal(parseJsonResponse(postSetupAgain).error.code, 'vault-already-configured');

    const postUnknown = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'noSuchAction' },
    }), OWNER);
    assert.equal(postUnknown.statusCode, 400);
    assert.equal(parseJsonResponse(postUnknown).error.code, 'bad-request');

    // Body limit raised to 128 KB: 64 KB accepted, 140 KB rejected with 413
    const acceptedBody = JSON.stringify({ action: 'getSetup', filler: 'x'.repeat(64 * 1024) });
    const postBigOk = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' }, body: acceptedBody,
    }), OWNER);
    assert.equal(postBigOk.statusCode, 200);
    assert.equal(parseJsonResponse(postBigOk).ok, true);

    const tooBigBody = JSON.stringify({ action: 'getSetup', filler: 'x'.repeat(140 * 1024) });
    const postTooBig = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' }, body: tooBigBody,
    }), OWNER);
    assert.equal(postTooBig.statusCode, 413);
    assert.equal(parseJsonResponse(postTooBig).error.code, 'payload-too-large');

    // SSE stream
    const sseRes = createMockResponse();
    const sseReq = createMockRequest({ url: EVENTS_ROUTE });
    await eventsRoute.handler(sseReq, sseRes, OWNER);
    assert.equal(sseRes.statusCode, 200);
    assert.equal(sseRes.headers['content-type'], 'text/event-stream; charset=utf-8');
    assert.equal(sseRes.headers['cache-control'], 'no-cache');
    assert.equal(sseRes.headers['connection'], 'keep-alive');
    assert.equal(sseRes.headers['x-accel-buffering'], 'no');
    assert.equal(sseRes.chunks[0], ': connected\n\n');
    assert.ok(sseRes.flushed >= 1);

    // Live navigate event from the open_life_vault tool
    const openTool = tools.get('open_life_vault');
    assert.ok(openTool);
    const opened = await openTool.execute({ page: 'calendar', date: '115/12/29' });
    assert.equal(opened.ok, true);
    let frames = parseSseFrames(sseRes.chunks);
    const navigateFrame = frames.find(frame => frame.event === 'navigate');
    assert.ok(navigateFrame, 'navigate frame streamed');
    assert.equal(navigateFrame.data.navigation.date, '2026-12-29');
    assert.equal(navigateFrame.data.navigation.page, 'calendar');
    assert.equal(typeof navigateFrame.data.nonce, 'number');
    assert.ok(frames.some(frame => frame.event === 'tool_activity' && frame.data.tool === 'open_life_vault'));

    // Live vault_updated event from a mutation via manage_life_vault
    const manageTool = tools.get('manage_life_vault');
    assert.ok(manageTool);
    const created = await manageTool.execute({
      action: 'createCase',
      payload: {
        customer: baseline.customers[0].name,
        title: 'SSE 測試案件',
        status: '洽談中',
        next: '確認 SSE 更新',
        due: '2026-12-30',
      },
    });
    assert.equal(created.ok, true);
    assert.equal('snapshot' in created, false);
    frames = parseSseFrames(sseRes.chunks);
    const updatedFrame = frames.find(frame => frame.event === 'vault_updated');
    assert.ok(updatedFrame, 'vault_updated frame streamed');
    assert.equal(updatedFrame.data.action, 'createCase');
    assert.equal(updatedFrame.data.source, 'agent');
    assert.equal(updatedFrame.data.vaultPath, path.resolve(ws.vault));
    assert.equal(updatedFrame.data.isDemo, false);
    assert.equal(updatedFrame.data.snapshot.isDemo, false);
    assert.ok(updatedFrame.data.snapshot.cases.some(item => item.title === 'SSE 測試案件'));
    assert.equal(typeof updatedFrame.data.nonce, 'number');

    // HTTP /action setPrefs emits vault_updated with action setPrefs and source ui
    const setPrefsRes = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'setPrefs', calendarView: 'month' },
    }), OWNER);
    assert.equal(setPrefsRes.statusCode, 200);
    frames = parseSseFrames(sseRes.chunks);
    const setPrefsFrame = frames.find(frame => frame.event === 'vault_updated' && frame.data.action === 'setPrefs');
    assert.ok(setPrefsFrame, 'setPrefs vault_updated frame streamed');
    assert.equal(setPrefsFrame.data.source, 'ui');

    // Closing the response unsubscribes cleanly (no further writes)
    const writesBeforeClose = sseRes.chunks.length;
    sseRes.emit('close');
    await openTool.execute({ page: 'customers' });
    await manageTool.execute({ action: 'setPrefs', calendarView: 'month' });
    assert.equal(sseRes.chunks.length, writesBeforeClose);

    // Closing via the request also unsubscribes
    const secondRes = createMockResponse();
    const secondReq = createMockRequest({ url: EVENTS_ROUTE });
    await eventsRoute.handler(secondReq, secondRes, OWNER);
    assert.equal(secondRes.chunks[0], ': connected\n\n');
    const secondWrites = secondRes.chunks.length;
    secondReq.emit('close');
    await manageTool.execute({ action: 'useDemoVault', reset: true });
    assert.equal(secondRes.chunks.length, secondWrites);
  } finally {
    removeDirectory(ws.root);
  }
});

test('HTTP routes report vault-not-configured until a vault is set up', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-empty-'));
  try {
    const { ctx, routes } = createMockCtx();
    apply(ctx, {
      configFile: path.join(root, 'config', 'host.json'),
      legacyConfigFile: path.join(root, 'config', 'legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(root, 'config', 'life-vault-demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const api = routes.get(ROUTE);
    const setupRes = await invoke(api, createMockRequest({ url: ROUTE + '?setup=1' }), OWNER);
    assert.equal(setupRes.statusCode, 200);
    const setupBody = parseJsonResponse(setupRes);
    assert.equal(setupBody.ok, true);
    assert.equal(setupBody.configured, false);
    assert.equal(setupBody.vaultPath, null);

    const snapshotRes = await invoke(api, createMockRequest({ url: ROUTE }), OWNER);
    assert.equal(snapshotRes.statusCode, 409);
    assert.equal(parseJsonResponse(snapshotRes).error.code, 'vault-not-configured');

    const summaryRes = await invoke(api, createMockRequest({ url: ROUTE + '?summary=1' }), OWNER);
    assert.equal(summaryRes.statusCode, 409);
    const summaryBody = parseJsonResponse(summaryRes);
    assert.equal(summaryBody.ok, false);
    assert.equal(summaryBody.configured, false);

    const mutationRes = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'createCustomer', name: '測試客戶' },
    }), OWNER);
    assert.equal(mutationRes.statusCode, 409);
    assert.equal(parseJsonResponse(mutationRes).error.code, 'vault-not-configured');

    // useDemoVault works from an unconfigured state and starts emitting vault_updated
    const sseRes = createMockResponse();
    const eventsRoute = routes.get(EVENTS_ROUTE);
    await eventsRoute.handler(createMockRequest({ url: EVENTS_ROUTE }), sseRes, OWNER);
    const demoRes = await invoke(api, createMockRequest({
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: { action: 'useDemoVault', reset: true },
    }), OWNER);
    assert.equal(demoRes.statusCode, 200);
    const demoBody = parseJsonResponse(demoRes);
    assert.equal(demoBody.ok, true);
    assert.equal(demoBody.isDemo, true);
    const frames = parseSseFrames(sseRes.chunks);
    assert.ok(frames.some(frame => frame.event === 'vault_updated' && frame.data.action === 'useDemoVault' && frame.data.isDemo === true));
    sseRes.emit('close');

    const afterDemo = parseJsonResponse(await invoke(api, createMockRequest({ url: ROUTE }), OWNER));
    assert.equal(afterDemo.ok, true);
    assert.equal(afterDemo.isDemo, true);
  } finally {
    removeDirectory(root);
  }
});

test('query_vault_items searches customer addresses and returns gender, birthday, insuranceAge and address', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'query_vault_items');
    const family = await tool.execute({ kind: 'customers', query: '南京東路五段' });
    assert.equal(family.ok, true);
    assert.equal(family.total, 4);
    assert.deepEqual(
      family.items.map(item => item.name).sort(),
      ['陳父', '陳母', '陳小姐', '陳小弟'].sort(),
    );
    for (const item of family.items) {
      assert.ok(item.gender === '男' || item.gender === '女');
      assert.match(item.birthday, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(item.insuranceAge, computeInsuranceAge(item.birthday, FIXED_TODAY));
      assert.equal(item.address, '台北市松山區南京東路五段 210 號 4 樓');
    }
    const byBirthday = await tool.execute({ kind: 'customers', query: '1983-05-12' });
    assert.equal(byBirthday.ok, true);
    assert.ok(byBirthday.items.some(item => item.name === '王先生'));
    const rendered = tool.output.render({}, family)[0].text;
    assert.match(rendered, /男/);
    assert.match(rendered, /保險年齡 \d+ 歲/);
    assert.match(rendered, /南京東路五段/);
  } finally {
    removeDirectory(ws.root);
  }
});

test('manage_life_vault createCustomer and updateCustomer persist gender, birthday, age and address', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    const created = await tool.execute({
      action: 'create_customer',
      payload: {
        name: '欄位測試客戶',
        gender: 'female',
        birthday: '80/08/08',
        age: 40,
        address: '台北市內湖區測試路 8 號',
        phone: '0912-888-999',
      },
    });
    assert.equal(created.ok, true);
    let snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    let customer = snapshot.customers.find(item => item.name === '欄位測試客戶');
    assert.ok(customer);
    assert.equal(customer.gender, '女');
    assert.equal(customer.birthday, '1991-08-08');
    assert.equal(customer.age, null);
    assert.equal(customer.insuranceAge, computeInsuranceAge('1991-08-08', FIXED_TODAY));
    assert.equal(customer.address, '台北市內湖區測試路 8 號');
    assert.equal(customer.phone, '0912-888-999');

    const updated = await tool.execute({
      action: 'update_customer',
      payload: { id: customer.id, 性別: '男', 生日: '', 年齡: 33, 地址: '新竹市測試路 3 號' },
    });
    assert.equal(updated.ok, true);
    snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    customer = snapshot.customers.find(item => item.name === '欄位測試客戶');
    assert.equal(customer.gender, '男');
    assert.equal(customer.birthday, '');
    assert.equal(customer.age, 33);
    assert.equal(customer.insuranceAge, 33);
    assert.equal(customer.address, '新竹市測試路 3 號');

    const bad = await tool.execute({
      action: 'update_customer',
      payload: { id: customer.id, birthday: '2026-02-30' },
    });
    assert.equal(bad.ok, false);
    assert.equal(bad.error.code, 'birthday-invalid');
  } finally {
    removeDirectory(ws.root);
  }
});

test('manage_life_vault creates duplicate-named customers, rejects ambiguous createCase, and accepts explicit customerId', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const tool = createLifeVaultTools(service).find(item => item.name === 'manage_life_vault');
    const createdFirst = await tool.execute({
      action: 'create_customer',
      payload: { name: '重複名客戶', phone: '0912-333-001' },
    });
    assert.equal(createdFirst.ok, true);
    const createdSecond = await tool.execute({
      action: 'create_customer',
      payload: { name: '重複名客戶', phone: '0912-333-002' },
    });
    assert.equal(createdSecond.ok, true);
    let snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    const duplicates = snapshot.customers.filter(item => item.name === '重複名客戶');
    assert.equal(duplicates.length, 2);
    assert.deepEqual(duplicates.map(item => item.id).sort(), ['重複名客戶', '重複名客戶-2'].sort());
    const first = duplicates.find(item => item.id === '重複名客戶');
    const second = duplicates.find(item => item.id === '重複名客戶-2');
    assert.match(first.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    assert.match(second.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    assert.notEqual(first.customerId, second.customerId);

    const ambiguous = await tool.execute({
      action: 'create_case',
      payload: { customer: '重複名客戶', title: '模糊案件', next: '追蹤', due: '2026-12-30' },
    });
    assert.equal(ambiguous.ok, false);
    assert.equal(ambiguous.error.code, 'customer-ambiguous');

    const created = await tool.execute({
      action: 'create_case',
      payload: {
        customerId: first.customerId, title: '指定客戶案件', next: '追蹤', due: '2026-12-30',
      },
    });
    assert.equal(created.ok, true);
    snapshot = service.getSnapshot(FIXED_MONTH).snapshot;
    const caseItem = snapshot.cases.find(item => item.title === '指定客戶案件');
    assert.ok(caseItem);
    assert.equal(caseItem.customer, '重複名客戶');
    assert.equal(caseItem.customerId, first.customerId);
    assert.equal(caseItem.customerFileId, '重複名客戶');

    const caseQueryTool = createLifeVaultTools(service).find(item => item.name === 'query_vault_items');
    const caseQuery = await caseQueryTool.execute({ kind: 'cases', query: '指定客戶案件' });
    assert.equal(caseQuery.ok, true);
    assert.equal(caseQuery.items.length, 1);
    assert.equal(caseQuery.items[0].customerId, first.customerId);
    assert.equal(caseQuery.items[0].customerFileId, '重複名客戶');
    const customerQuery = await caseQueryTool.execute({ kind: 'customers', query: first.customerId });
    assert.equal(customerQuery.ok, true);
    assert.equal(customerQuery.total, 1);
    assert.equal(customerQuery.items[0].customerId, first.customerId);
  } finally {
    removeDirectory(ws.root);
  }
});

test('HTTP inspectVault reports schema and switchVault existingOnly validates existing folders', async () => {
  const ws = makeWorkspace();
  try {
    const { ctx, routes } = createMockCtx();
    apply(ctx, {
      configFile: ws.configFile,
      legacyConfigFile: ws.legacyFile,
      vaultPath: ws.vault,
      demoVaultDir: demoVault,
      demoTargetDir: ws.demoTarget,
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const api = routes.get(ROUTE);

    // Explicit path
    const explicitRes = await invoke(api, createMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { action: 'inspectVault', path: ws.vault },
    }), OWNER);
    assert.equal(explicitRes.statusCode, 200);
    const explicitBody = parseJsonResponse(explicitRes);
    assert.equal(explicitBody.ok, true);
    assert.equal(explicitBody.action, 'inspectVault');
    assert.equal(explicitBody.report.path, path.resolve(ws.vault));
    assert.equal(explicitBody.report.vaultName, 'VaultCopy');
    assert.ok(['ok', 'warnings'].includes(explicitBody.report.status));
    assert.equal(explicitBody.report.categories.length, 6);
    assert.equal(typeof explicitBody.report.summary.warningCount, 'number');

    // Current vault fallback when path is omitted
    const fallbackRes = await invoke(api, createMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { action: 'inspectVault' },
    }), OWNER);
    assert.equal(fallbackRes.statusCode, 200);
    const fallbackBody = parseJsonResponse(fallbackRes);
    assert.equal(fallbackBody.ok, true);
    assert.equal(fallbackBody.report.path, path.resolve(ws.vault));
    assert.equal(fallbackBody.report.vaultName, 'VaultCopy');

    // Missing path
    const missingPath = path.join(ws.root, 'missing-vault');
    const missingRes = await invoke(api, createMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { action: 'inspectVault', path: missingPath },
    }), OWNER);
    assert.equal(missingRes.statusCode, 404);
    const missingBody = parseJsonResponse(missingRes);
    assert.equal(missingBody.ok, false);
    assert.equal(missingBody.error.code, 'path-not-found');

    // Agent tool exposure + concise rendered summary
    const manageTool = createLifeVaultTools(makeService(ws)).find(item => item.name === 'manage_life_vault');
    const inspectToolResult = await manageTool.execute({ action: 'inspectVault', path: ws.vault });
    assert.equal(inspectToolResult.ok, true);
    assert.equal(inspectToolResult.action, 'inspectVault');
    assert.equal(inspectToolResult.report.path, path.resolve(ws.vault));
    const inspectText = manageTool.output.render({ action: 'inspectVault' }, inspectToolResult)[0].text;
    assert.match(inspectText, /Vault 檢查結果/);
    assert.match(inspectText, /警告 \d+ 項/);

    // switchVault existingOnly rejects a non-existent folder without creating it
    const existingOnlyMissingRes = await invoke(api, createMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { action: 'switchVault', path: missingPath, existingOnly: true },
    }), OWNER);
    assert.equal(existingOnlyMissingRes.statusCode, 404);
    const existingOnlyMissingBody = parseJsonResponse(existingOnlyMissingRes);
    assert.equal(existingOnlyMissingBody.ok, false);
    assert.equal(existingOnlyMissingBody.error.code, 'path-not-found');
    assert.equal(fs.existsSync(missingPath), false);

    // switchVault existingOnly accepts an existing folder and returns a report
    const existingVault = path.join(ws.root, 'ExistingVault');
    fs.mkdirSync(existingVault, { recursive: true });
    fs.writeFileSync(path.join(existingVault, '00_使用說明.md'), '# 使用說明\n', 'utf8');
    const switchedRes = await invoke(api, createMockRequest({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { action: 'switchVault', path: existingVault, existingOnly: 'true' },
    }), OWNER);
    assert.equal(switchedRes.statusCode, 200);
    const switchedBody = parseJsonResponse(switchedRes);
    assert.equal(switchedBody.ok, true);
    assert.equal(switchedBody.vaultPath, path.resolve(existingVault));
    assert.equal(switchedBody.report.path, path.resolve(existingVault));
    assert.equal(switchedBody.report.vaultName, 'ExistingVault');
    assert.equal(switchedBody.report.status, 'warnings');
    assert.ok(switchedBody.report.missingFolders.includes('案件'));
    assert.equal(fs.existsSync(path.join(existingVault, '案件')), false);
  } finally {
    removeDirectory(ws.root);
  }
});

test('background auto-backfill runs on startup and switchVault existingOnly', async () => {
  const ws = makeWorkspace();
  try {
    const legacyVault = writeLegacyVault(path.join(ws.root, 'LegacyVault'));
    const configDir = path.join(ws.root, 'legacy-config');
    const service = createHostService({
      vaultPath: legacyVault,
      configFile: path.join(configDir, 'host.json'),
      legacyConfigFile: path.join(configDir, 'legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(configDir, 'demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const events = [];
    service.subscribe(event => events.push(event));
    await service.waitForBackgroundSync();

    const wangText = fs.readFileSync(path.join(legacyVault, '客戶', '王先生.md'), 'utf8');
    const wangId = /^客戶ID: "(cust-\d{8}-[0-9a-f]{6})"$/m.exec(wangText)?.[1];
    assert.ok(wangId, 'startup backfill writes 客戶ID');
    assert.match(wangText, /^姓名: "王先生"\n客戶ID: "cust-\d{8}-[0-9a-f]{6}"$/m);
    assert.match(wangText, /^關係: \["\[\[林太太\]\]"\]$/m);
    assert.match(
      fs.readFileSync(path.join(legacyVault, '客戶', '林太太.md'), 'utf8'),
      /^關係: \["\[\[王先生\]\]"\]$/m,
    );
    const oldCase = fs.readFileSync(path.join(legacyVault, '案件', '舊案.md'), 'utf8');
    assert.match(oldCase, /^客戶: "\[\[王先生\]\]"$/m);
    assert.match(oldCase, new RegExp('^客戶ID: "' + wangId + '"$', 'm'));
    let autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.ok(autoEvents.length >= 1);
    assert.equal(autoEvents[0].source, 'background');
    assert.equal(autoEvents[0].snapshot.month, FIXED_MONTH);

    // switchVault({ existingOnly: true }) against another legacy vault also backfills.
    const secondLegacy = writeLegacyVault(path.join(ws.root, 'LegacyVault2'));
    events.length = 0;
    const switched = await service.switchVault({ path: secondLegacy, existingOnly: true });
    assert.equal(switched.ok, true);
    await service.waitForBackgroundSync();
    assert.match(
      fs.readFileSync(path.join(secondLegacy, '客戶', '王先生.md'), 'utf8'),
      /^客戶ID: "cust-\d{8}-[0-9a-f]{6}"$/m,
    );
    assert.match(
      fs.readFileSync(path.join(secondLegacy, '客戶', '王先生.md'), 'utf8'),
      /^關係: \["\[\[林太太\]\]"\]$/m,
    );
    assert.match(
      fs.readFileSync(path.join(secondLegacy, '案件', '舊案.md'), 'utf8'),
      /^客戶: "\[\[王先生\]\]"$/m,
    );
    autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.ok(autoEvents.length >= 1);
    assert.equal(autoEvents[0].source, 'background');
  } finally {
    removeDirectory(ws.root);
  }
});

test('clean demo vault copy emits no autoBackfill events', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    const events = [];
    service.subscribe(event => events.push(event));
    const result = await service.waitForBackgroundSync();
    assert.equal(result.totalUpdated, 0);
    assert.equal(events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill').length, 0);
    service.getSnapshot(FIXED_MONTH);
    await service.waitForBackgroundSync();
    assert.equal(events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill').length, 0);
  } finally {
    removeDirectory(ws.root);
  }
});

test('live legacy files trigger on-use background backfill once', async () => {
  const ws = makeWorkspace();
  try {
    const service = makeService(ws);
    await service.waitForBackgroundSync();
    const events = [];
    service.subscribe(event => events.push(event));
    const legacyCustomer = path.join(ws.vault, '客戶', '即時舊客戶.md');
    const legacyCase = path.join(ws.vault, '案件', '即時舊案件.md');
    fs.writeFileSync(legacyCustomer, [
      '---', '姓名: "即時舊客戶"', '電話: ""', 'Email: ""', '狀態: "C"', '標籤: []', '關係: []',
      '---', '', '# 即時舊客戶', '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(legacyCase, [
      '---', 'title: "即時舊案件"', '案件編號: ""', '客戶: 即時舊客戶', '狀態: "洽談中"',
      '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 即時舊案件', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');

    const snapshot = service.getSnapshot(FIXED_MONTH);
    assert.equal(snapshot.ok, true);
    await service.waitForBackgroundSync();
    let autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.equal(autoEvents.length, 1);
    assert.equal(autoEvents[0].source, 'background');
    assert.equal(autoEvents[0].snapshot.month, FIXED_MONTH);
    const customerText = fs.readFileSync(legacyCustomer, 'utf8');
    const customerId = /^客戶ID: "(cust-\d{8}-[0-9a-f]{6})"$/m.exec(customerText)?.[1];
    assert.ok(customerId);
    const caseText = fs.readFileSync(legacyCase, 'utf8');
    assert.match(caseText, /^客戶: "\[\[即時舊客戶\]\]"$/m);
    assert.match(caseText, new RegExp('^客戶ID: "' + customerId + '"$', 'm'));

    const again = service.getSnapshot(FIXED_MONTH);
    assert.equal(again.ok, true);
    await service.waitForBackgroundSync();
    autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.equal(autoEvents.length, 1);
  } finally {
    removeDirectory(ws.root);
  }
});

test('background auto-sync removes legacy 基本資料 and residual 保單號 automatically', async () => {
  const ws = makeWorkspace();
  try {
    const legacy = path.join(ws.root, 'LegacyDetailsVault');
    fs.mkdirSync(path.join(legacy, '客戶'), { recursive: true });
    fs.mkdirSync(path.join(legacy, '案件'), { recursive: true });
    fs.writeFileSync(path.join(legacy, '客戶', '王先生.md'), [
      '---', '姓名: "王先生"', '客戶ID: "cust-legacy-01"', '電話: "0912-000-000"', 'Email: ""', '狀態: "C"',
      '標籤: []', '關係: []', '---', '', '# 王先生', '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '',
    ].join('\n'), 'utf8');
    const caseFile = path.join(legacy, '案件', '舊版基本資料案件.md');
    fs.writeFileSync(caseFile, [
      '---', 'title: "舊版基本資料案件"', '案件編號: "BG-1"', '保單號: "POL-BG-FM"',
      '客戶: "[[王先生]]"', '客戶ID: "cust-legacy-01"',
      '狀態: "洽談中"', '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 舊版基本資料案件', '',
      '> [!info] 下一步', '> **追蹤**　·　到期日：2026-12-30',
      '> 辦完後：改最上面的 `下一步` 和 `due`，再把新進度記在下面（最新放最上面）。', '',
      '## 基本資料', '- 險種：醫療', '- 保單號：POL-BG-001', '- 聯絡方式：0912-000-000', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');
    const configDir = path.join(ws.root, 'legacy-details-config');
    const service = createHostService({
      vaultPath: legacy,
      configFile: path.join(configDir, 'host.json'),
      legacyConfigFile: path.join(configDir, 'legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(configDir, 'demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const events = [];
    service.subscribe(event => events.push(event));
    const result = await service.waitForBackgroundSync();
    assert.ok(result && result.casesUpdated >= 1);
    const autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.ok(autoEvents.length >= 1);
    assert.equal(autoEvents[0].source, 'background');

    const text = fs.readFileSync(caseFile, 'utf8');
    assert.match(text, /^案件編號: "BG-1"\n客戶: /m);
    assert.doesNotMatch(text, /^保單號:/m);
    assert.doesNotMatch(text, /POL-BG-FM|POL-BG-001/);
    assert.doesNotMatch(text, /## 基本資料/);
    assert.doesNotMatch(text, /險種|聯絡方式/);

    const snapshot = service.getSnapshot(FIXED_MONTH);
    const caseItem = snapshot.snapshot.cases.find(item => item.id === '舊版基本資料案件');
    assert.equal(caseItem.caseNumber, 'BG-1');
    assert.equal('policyNumber' in caseItem, false);
    await service.waitForBackgroundSync();
    assert.equal(
      events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill').length,
      autoEvents.length,
    );
  } finally {
    removeDirectory(ws.root);
  }
});

test('background auto-sync normalizes legacy stage status and strips legacy frontmatter keys', async () => {
  const ws = makeWorkspace();
  try {
    const legacy = path.join(ws.root, 'LegacyStatusVault');
    fs.mkdirSync(path.join(legacy, '客戶'), { recursive: true });
    fs.mkdirSync(path.join(legacy, '案件'), { recursive: true });
    fs.mkdirSync(path.join(legacy, '例行'), { recursive: true });
    const customerFile = path.join(legacy, '客戶', '王先生.md');
    fs.writeFileSync(customerFile, [
      '---', '姓名: "王先生"', '客戶ID: "cust-legacy-status-01"', '性別: "男"', '生日: "1983-05-12"', '年齡: ""',
      '電話: "0912-000-000"', '地址: "台北市測試路 1 號"', 'Email: ""', '狀態: "C"',
      '標籤: ["醫療"]', '關係: []', 'tags: ["舊標籤"]', 'title: "舊客戶標題"',
      '---', '', '# 王先生', '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '',
    ].join('\n'), 'utf8');
    const caseFile = path.join(legacy, '案件', '舊階段案件.md');
    fs.writeFileSync(caseFile, [
      '---', 'title: "舊階段案件"', '案件編號: "LEGACY-7"', '客戶: "[[王先生]]"', '客戶ID: "cust-legacy-status-01"',
      '狀態: "待補件"', '標籤: "醫療"', '類型: "理賠"', 'tags: ["舊案件標籤"]',
      '下一步: "補件"', 'due: 2026-12-30', '---', '', '# 舊階段案件', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');
    const routineFile = path.join(legacy, '例行', '舊例.md');
    fs.writeFileSync(routineFile, [
      '---', 'title: "舊例"', 'type: recurring', 'isTask: true', '分類: "每日例行"',
      'startRecur: 2026-12-21', 'endRecur: 2026-12-31', '---', '', '# 舊例', '',
    ].join('\n'), 'utf8');
    const configDir = path.join(ws.root, 'legacy-status-config');
    const service = createHostService({
      vaultPath: legacy,
      configFile: path.join(configDir, 'host.json'),
      legacyConfigFile: path.join(configDir, 'legacy.json'),
      demoVaultDir: demoVault,
      demoTargetDir: path.join(configDir, 'demo'),
      clock: () => FIXED_NOW,
      discoverEnv: false,
    });
    const events = [];
    service.subscribe(event => events.push(event));
    const result = await service.waitForBackgroundSync();
    assert.ok(result && result.casesUpdated >= 1);
    assert.ok(result.customersUpdated >= 1);
    assert.ok(result.routinesUpdated >= 1);
    const autoEvents = events.filter(event => event.type === 'vault_updated' && event.action === 'autoBackfill');
    assert.ok(autoEvents.length >= 1);
    assert.equal(autoEvents[0].source, 'background');

    const caseText = fs.readFileSync(caseFile, 'utf8');
    assert.match(caseText, /^狀態: "進行中"$/m);
    assert.doesNotMatch(caseText, /^類型:/m);
    assert.doesNotMatch(caseText, /^tags:/m);
    assert.match(caseText, /^案件編號: "LEGACY-7"$/m);
    assert.match(caseText, /^標籤: "醫療"$/m);

    const customerText = fs.readFileSync(customerFile, 'utf8');
    assert.doesNotMatch(customerText, /^tags:/m);
    assert.doesNotMatch(customerText, /^title:/m);
    assert.match(customerText, /^標籤: \["醫療"\]$/m);

    const routineText = fs.readFileSync(routineFile, 'utf8');
    assert.doesNotMatch(routineText, /^endRecur:/m);

    const snapshot = service.getSnapshot(FIXED_MONTH);
    const caseItem = snapshot.snapshot.cases.find(item => item.id === '舊階段案件');
    assert.equal(caseItem.status, '進行中');
    assert.equal(caseItem.closed, false);
    assert.equal('hasLegacyStageStatus' in caseItem, false);
    assert.equal('hasLegacyFrontmatterKeys' in caseItem, false);
  } finally {
    removeDirectory(ws.root);
  }
});

test('query_vault_items searches caseNumber and does not return policyNumber', async () => {
  const ws = makeWorkspace();
  try {
    const caseFile = path.join(ws.vault, '案件', '理賠-王先生-意外骨折.md');
    const original = fs.readFileSync(caseFile, 'utf8');
    fs.writeFileSync(caseFile, original.replace('案件編號: ""', '案件編號: "CLM-0042"'), 'utf8');
    const service = makeService(ws);
    const tools = createLifeVaultTools(service);
    const query = tools.find(item => item.name === 'query_vault_items');
    const found = await query.execute({ kind: 'cases', query: 'CLM-0042' });
    assert.equal(found.ok, true);
    assert.equal(found.total, 1);
    assert.equal(found.items[0].title, '王先生｜理賠（意外骨折）');
    assert.equal(found.items[0].caseNumber, 'CLM-0042');
    assert.equal('policyNumber' in found.items[0], false);
    const rendered = query.output.render({}, found)[0].text;
    assert.match(rendered, /王先生｜理賠（意外骨折）/);
    assert.doesNotMatch(rendered, /保單號/);

    const summary = await tools.find(item => item.name === 'get_vault_summary').execute({});
    assert.equal(summary.ok, true);
    const active = summary.activeCases.find(item => item.title === '王先生｜理賠（意外骨折）');
    assert.ok(active);
    assert.equal(active.caseNumber, 'CLM-0042');
    assert.equal('policyNumber' in active, false);
  } finally {
    removeDirectory(ws.root);
  }
});

test('inspectVault stays pure read-only on an unattached legacy folder', async () => {
  const ws = makeWorkspace();
  try {
    const legacy = writeLegacyVault(path.join(ws.root, 'UntouchedLegacy'));
    const beforeFiles = fs.readdirSync(legacy).sort();
    const beforeCustomers = fs.readdirSync(path.join(legacy, '客戶')).sort();
    const beforeCases = fs.readdirSync(path.join(legacy, '案件')).sort();
    const beforeWang = fs.readFileSync(path.join(legacy, '客戶', '王先生.md'), 'utf8');
    const beforeCase = fs.readFileSync(path.join(legacy, '案件', '舊案.md'), 'utf8');

    const service = makeService(ws);
    await service.waitForBackgroundSync();
    const inspected = service.inspectVault({ path: legacy });
    assert.equal(inspected.ok, true);
    assert.ok(inspected.report.summary.warningCount > 0);
    assert.equal(fs.readFileSync(path.join(legacy, '客戶', '王先生.md'), 'utf8'), beforeWang);
    assert.equal(fs.readFileSync(path.join(legacy, '案件', '舊案.md'), 'utf8'), beforeCase);
    assert.deepEqual(fs.readdirSync(legacy).sort(), beforeFiles);
    assert.deepEqual(fs.readdirSync(path.join(legacy, '客戶')).sort(), beforeCustomers);
    assert.deepEqual(fs.readdirSync(path.join(legacy, '案件')).sort(), beforeCases);
  } finally {
    removeDirectory(ws.root);
  }
});
