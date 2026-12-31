import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { computeInsuranceAge, createVaultStore, initializeVault, inspectVault, normalizeDateInput, parseFrontmatter, rocToIsoDate, syncVaultIdentityLinks, todayInTaipei } from '../lib/vault.js';
import { seedVaultFiles } from '../lib/vault-seeds.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const demoVault = path.resolve(here, '..', '..', 'demo-vault');
const FIXED_NOW = new Date('2026-12-22T15:00:00.000Z');
const FIXED_ISO = '2026-12-22T23:00:00.000+08:00';

function removeDirectory(target) {
  const resolved = path.resolve(target);
  if (!fs.existsSync(resolved)) return;
  if (process.platform === 'win32') {
    const result = spawnSync('cmd.exe', ['/d', '/s', '/c', 'rmdir', '/s', '/q', resolved], { windowsHide: true });
    if (result.status === 0 || !fs.existsSync(resolved)) return;
  }
  fs.rmSync(resolved, { recursive: true, force: true });
}

function makeCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-test-'));
  fs.cpSync(demoVault, dir, { recursive: true });
  return dir;
}
function makeStore(dir) {
  return createVaultStore({ root: dir, clock: () => FIXED_NOW });
}
function clean(dir) {
  removeDirectory(dir);
}
async function rejectsCode(promise, code) {
  await assert.rejects(promise, error => {
    assert.equal(error.code, code);
    return true;
  });
}

test('today uses the Asia/Taipei calendar date', () => {
  assert.equal(todayInTaipei(new Date('2026-12-22T15:59:00.000Z')), '2026-12-22');
  assert.equal(todayInTaipei(new Date('2026-12-22T16:01:00.000Z')), '2026-12-23');
});

test('initializeVault creates a blank Obsidian vault and rejects non-empty folders', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-new-'));
  const root = path.join(parent, '壽險行事曆Vault');
  try {
    assert.equal(initializeVault(root), path.resolve(root));
    for (const sub of ['.obsidian', '案件', '客戶', '例行', '每日', '行程', '範本']) {
      assert.ok(fs.statSync(path.join(root, sub)).isDirectory(), sub + ' folder created');
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'app.json'), 'utf8')).constructor, Object);
    const snapshot = createVaultStore({ root, clock: () => FIXED_NOW }).snapshot();
    assert.equal(snapshot.cases.length, 0);
    assert.equal(snapshot.customers.length, 0);
    assert.equal(snapshot.routines.length, 0);
    assert.equal(snapshot.todayDay.tasks.length, 0);
    assert.deepEqual(snapshot.selfEvents, []);
    assert.equal(snapshot.version, 4);
    assert.throws(() => initializeVault(root), /不是空的/);
  } finally { removeDirectory(parent); }
});

test('snapshot is month-based and follows the vault format', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.version, 4);
  assert.equal(snapshot.month, '2026-12');
  assert.deepEqual(snapshot.range, { start: '2026-11-30', end: '2027-01-03', month: '2026-12' });
  assert.equal(snapshot.days.length, 35);
  assert.equal(snapshot.days.filter(day => day.inMonth).length, 31);
  assert.equal(snapshot.days[0].date, '2026-11-30');
  assert.equal(snapshot.days[snapshot.days.length - 1].date, '2027-01-03');
  assert.deepEqual(snapshot.statusOrder, ['進行中', '已結案']);
  assert.equal(snapshot.cases.length, 6);
  assert.equal(snapshot.customers.length, 20, 'canonical demo vault ships 20 customers');
  const wang = snapshot.customers.find(customer => customer.name === '王先生');
  assert.ok(wang);
  assert.equal(wang.phone, '0912-000-000');
  assert.deepEqual(wang.caseIds, ['理賠-王先生-意外骨折']);
  assert.ok(Array.isArray(wang.relations));
  assert.ok(Array.isArray(snapshot.selfEvents));
  for (const customer of snapshot.customers) {
    assert.ok(Array.isArray(customer.relations), customer.name + ' relations is an array');
    for (const visit of customer.visits) {
      assert.equal(visit.binding, 'customer');
      assert.equal(typeof visit.allDay, 'boolean');
      assert.equal(typeof visit.startTime, 'string');
      assert.equal(typeof visit.endTime, 'string');
    }
  }
  for (const item of snapshot.cases) {
    for (const event of item.events) assert.equal(event.binding, 'case');
  }
  assert.equal(snapshot.todayDay.date, '2026-12-22');
  assert.equal(snapshot.todayDay.tasks.length, 5);
  for (const day of snapshot.days) {
    const routines = day.tasks.filter(task => task.kind === 'routine');
    if (day.date >= '2026-12-21') assert.equal(routines.length, 5, day.date + ' has five daily routines');
    else assert.equal(routines.length, 0, day.date + ' is before startRecur');
  }
  const monday = snapshot.days.find(day => day.date === '2026-12-21');
  const overridden = monday.tasks.filter(task => task.title === '看今天要追的案件');
  assert.equal(overridden.length, 1);
  assert.equal(overridden[0].done, false);
  assert.equal(overridden[0].overrideFile, path.join('例行', '2026-12-21 看今天要追的案件.md'));
});

test('snapshot can load previous and next months while todayDay stays today', () => {
  const store = makeStore(demoVault);
  const january = store.snapshot({ month: '2027-01' });
  assert.equal(january.month, '2027-01');
  assert.equal(january.days[0].date, '2026-12-28');
  assert.equal(january.days[january.days.length - 1].date, '2027-01-31');
  assert.equal(january.days.find(day => day.date === '2027-01-01').tasks.length, 5);
  assert.equal(january.todayDay.date, '2026-12-22');
  assert.equal(store.snapshot({ month: 'bad-month' }).month, '2026-12');
});

test('updateCase edits the selected event without adding a history record', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const beforeCase = before.cases.find(item => item.id === '理賠-王先生-意外骨折');
    const beforeHistory = beforeCase.history.length;
    const result = await store.updateCase({
      id: beforeCase.id,
      next: '送出 X 光片補件',
      due: '2026-12-24',
      note: '已收齊光碟，下午送理賠部\n請追蹤收件編號',
    });
    const updated = result.cases.find(item => item.id === beforeCase.id);
    assert.equal(updated.next, '送出 X 光片補件');
    assert.equal(updated.due, '2026-12-24');
    assert.equal(updated.history.length, beforeHistory);
    assert.equal(updated.history[0].title, beforeCase.history[0].title);
    assert.equal(updated.events[0].note, '已收齊光碟，下午送理賠部\n請追蹤收件編號');
    const markdown = fs.readFileSync(path.join(dir, '案件', '理賠-王先生-意外骨折.md'), 'utf8');
    assert.match(markdown, /下一步: "送出 X 光片補件"/);
    assert.match(markdown, /due: 2026-12-24\n/);
    assert.match(markdown, /> \*\*送出 X 光片補件\*\*　·　到期日：2026-12-24/);
    assert.match(markdown, /辦完後：改最上面的 \`下一步\` 和 \`due\`，再把新進度記在下面（最新放最上面）。/);
    assert.doesNotMatch(markdown, /更新下一步/);
  } finally { clean(dir); }
});

test('history records can be edited inline and toggled complete/incomplete', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const target = store.snapshot().cases.find(item => item.id === '新投保-李小姐-癌症險');
    const record = target.history.find(item => item.date === '2026-12-22' && item.title === '收到核保照會');
    assert.ok(record);
    assert.ok(record.id);
    assert.equal(record.completed, true);

    const toggled = await store.toggleHistoryRecord({ id: target.id, recordId: record.id, done: false });
    const toggledRecord = toggled.cases.find(item => item.id === target.id).history.find(item => item.id === record.id);
    assert.equal(toggledRecord.completed, false);

    const edited = await store.updateHistoryRecord({
      id: target.id, recordId: record.id, date: '2026-12-23', title: '補件照會已回覆', note: '已補家族病史\n等待核保回覆',
      allDay: false, startTime: '13:15', endTime: '14:45',
    });
    const editedRecord = edited.cases.find(item => item.id === target.id).history.find(item => item.id === record.id);
    assert.equal(editedRecord.date, '2026-12-23');
    assert.equal(editedRecord.title, '補件照會已回覆');
    assert.deepEqual(editedRecord.bullets, ['已補家族病史', '等待核保回覆']);
    assert.equal(editedRecord.completed, false);
    assert.equal(editedRecord.allDay, false);
    assert.equal(editedRecord.startTime, '13:15');
    assert.equal(editedRecord.endTime, '14:45');
    const markdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.match(markdown, /### 2026-12-23｜補件照會已回覆/);
    assert.match(markdown, /<!-- lv-record:hist-[a-z0-9]+ done:false allDay:false startTime:13:15 endTime:14:45 -->/);
    assert.doesNotMatch(markdown, /收到核保照會/);
  } finally { clean(dir); }
});

test('editing an added event overwrites its linked progress record in place', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const target = store.snapshot().cases.find(item => item.id === '新投保-李小姐-癌症險');
    const added = await store.addCaseEvent({ id: target.id, next: '安排補件', due: '2026-12-30', note: '第一次確認要補件' });
    const addedCase = added.cases.find(item => item.id === target.id);
    const event = addedCase.events.find(item => item.next === '安排補件');
    assert.ok(event);
    assert.equal(event.note, '第一次確認要補件');
    const linked = addedCase.history.find(record => record.eventId === event.id);
    assert.ok(linked);
    assert.equal(linked.title, '新增下一步');
    assert.deepEqual(linked.bullets, ['第一次確認要補件', '下一步：安排補件（2026-12-30）']);
    const historyCount = addedCase.history.length;
    let markdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 1);

    const edited = await store.updateCase({
      id: target.id, eventId: event.id, next: '安排補件完成', due: '2026-12-31', note: '改為 12/31 前補件',
    });
    const editedCase = edited.cases.find(item => item.id === target.id);
    assert.equal(editedCase.history.length, historyCount);
    const editedRecord = editedCase.history.find(record => record.eventId === event.id);
    assert.equal(editedRecord.date, linked.date);
    assert.equal(editedRecord.title, '新增下一步');
    assert.deepEqual(editedRecord.bullets, ['改為 12/31 前補件', '下一步：安排補件完成（2026-12-31）']);
    assert.equal(editedCase.events.find(item => item.id === event.id).note, '改為 12/31 前補件');
    markdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 1);
    assert.doesNotMatch(markdown, /第一次確認要補件/);
  } finally { clean(dir); }
});

test('updateCase without a note only moves the deadline and keeps the history count', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '陳小姐', title: '無備註更新', next: '第一步', due: '2026-12-24',
    });
    const before = created.cases.find(item => item.title === '無備註更新');
    const result = await store.updateCase({ id: before.id, next: '確認體檢報告已送核保', due: '2026-12-25', note: '' });
    const updated = result.cases.find(item => item.id === before.id);
    assert.equal(updated.next, '確認體檢報告已送核保');
    assert.equal(updated.due, '2026-12-25');
    assert.equal(updated.history.length, before.history.length);
    assert.equal(updated.history[0].title, before.history[0].title);
  } finally { clean(dir); }
});

test('updateCase validates input and refuses to reopen a closed case', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    await rejectsCode(store.updateCase({ id: '新投保-陳小姐-醫療險', next: '', due: '2026-12-25' }), 'next-required');
    await rejectsCode(store.updateCase({ id: '新投保-陳小姐-醫療險', next: 'OK', due: '2026-13-40' }), 'due-invalid');
    await rejectsCode(store.updateCase({ id: '不存在', next: 'OK', due: '2026-12-25' }), 'case-not-found');
    await rejectsCode(store.updateCase({ id: '理賠-林太太-住院醫療', next: '再追蹤', due: '2026-12-25' }), 'case-closed');
    await rejectsCode(store.updateCase({ id: '../../package', next: 'OK', due: '2026-12-25' }), 'case-not-found');
    const snapshot = store.snapshot();
    assert.equal(snapshot.cases.find(item => item.id === '新投保-陳小姐-醫療險').due, '2026-12-23');
  } finally { clean(dir); }
});

test('toggleTask completes a routine with a Full Calendar override note and removes it again', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-23');
    const routine = day.tasks.find(task => task.kind === 'routine' && task.title === '晨會');
    assert.ok(routine);
    assert.equal(routine.done, false);

    let result = await store.toggleTask({ id: routine.id, done: true });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === routine.id).done, true);
    assert.equal(result.days.find(entry => entry.date === '2026-12-24').tasks.find(task => task.title === '晨會').done, false);
    assert.equal(result.todayDay.tasks.find(task => task.title === '晨會').done, false);

    const overrideFile = path.join(dir, '例行', '2026-12-23 晨會.md');
    assert.equal(fs.existsSync(overrideFile), true);
    const override = parseFrontmatter(fs.readFileSync(overrideFile, 'utf8')).attrs;
    assert.equal(override.title, '晨會');
    assert.equal(override.timezone, 'Asia/Taipei');
    assert.equal(override.startTime, '09:00');
    assert.equal(override.endTime, '09:30');
    assert.equal(override.date, '2026-12-23');
    assert.equal(override.completed, FIXED_ISO);
    assert.equal(override.recurringEventId, '晨會.md');
    assert.equal(fs.existsSync(path.join(dir, '.dsh-life-vault')), false);
    const master = parseFrontmatter(fs.readFileSync(path.join(dir, '例行', '晨會.md'), 'utf8')).attrs;
    assert.deepEqual(master.skipDates, ['2026-12-23']);

    result = await store.toggleTask({ id: routine.id, done: false });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === routine.id).done, false);
    assert.equal(fs.existsSync(overrideFile), false);
    const masterAfter = parseFrontmatter(fs.readFileSync(path.join(dir, '例行', '晨會.md'), 'utf8')).attrs;
    assert.deepEqual(masterAfter.skipDates, []);
  } finally { clean(dir); }
});

test('toggling an existing uncompleted override reuses its file, then removes it on undo', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-21');
    const routine = day.tasks.find(task => task.title === '看今天要追的案件');
    assert.equal(routine.done, false);
    const overrideFile = path.join(dir, '例行', '2026-12-21 看今天要追的案件.md');
    assert.equal(fs.existsSync(overrideFile), true);

    let result = await store.toggleTask({ id: routine.id, done: true });
    assert.equal(result.days.find(entry => entry.date === '2026-12-21').tasks.find(task => task.id === routine.id).done, true);
    assert.equal(fs.readdirSync(path.join(dir, '例行')).filter(name => name.startsWith('2026-12-21 看今天要追的案件')).length, 1);
    assert.equal(parseFrontmatter(fs.readFileSync(overrideFile, 'utf8')).attrs.completed, FIXED_ISO);
    assert.deepEqual(parseFrontmatter(fs.readFileSync(path.join(dir, '例行', '看今天要追的案件.md'), 'utf8')).attrs.skipDates, ['2026-12-21']);

    result = await store.toggleTask({ id: routine.id, done: false });
    assert.equal(result.days.find(entry => entry.date === '2026-12-21').tasks.find(task => task.id === routine.id).done, false);
    assert.equal(result.days.find(entry => entry.date === '2026-12-21').tasks.filter(task => task.title === '看今天要追的案件').length, 1);
    assert.equal(fs.existsSync(overrideFile), false);
  } finally { clean(dir); }
});

test('optional daily checklist checkboxes still toggle in daily notes when present', async () => {
  const dir = makeCopy();
  try {
    const dailyFile = path.join(dir, '每日', '2026-12-23.md');
    fs.appendFileSync(dailyFile, '\n## 今日待辦\n- [ ] 09:40 抵達診所，先幫陳小姐報到\n- [ ] 10:00 陪陳小姐到診所體檢\n');
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-23');
    const target = day.tasks.find(task => task.kind === 'daily');
    assert.ok(target);
    assert.equal(day.tasks.length, 7);
    let result = await store.toggleTask({ id: target.id, done: true });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === target.id).done, true);
    let markdown = fs.readFileSync(dailyFile, 'utf8');
    assert.match(markdown, /- \[x\] 09:40 抵達診所，先幫陳小姐報到/);
    result = await store.toggleTask({ id: target.id, done: false });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === target.id).done, false);
    markdown = fs.readFileSync(dailyFile, 'utf8');
    assert.match(markdown, /- \[ \] 09:40 抵達診所，先幫陳小姐報到/);
    await rejectsCode(store.toggleTask({ id: target.id, done: 'yes' }), 'bad-request');
    await rejectsCode(store.toggleTask({ id: 'd|2026-12-23|99', done: true }), 'task-not-found');
  } finally { clean(dir); }
});

test('recurrence follows daysOfWeek and repeatInterval while ignoring legacy endRecur', () => {
  const dir = makeCopy();
  try {
    const morningFile = path.join(dir, '例行', '晨會.md');
    let morning = fs.readFileSync(morningFile, 'utf8').replace(/\r\n?/g, '\n');
    morning = morning.replace(/^fcrDaily: true\n/m, 'daysOfWeek: [M, T, W, R, F]\nendRecur: 2026-12-25\n');
    fs.writeFileSync(morningFile, morning, 'utf8');
    const everyTwoDays = [
      '---', 'title: "每隔兩天"', 'startTime: "12:00"', 'endTime: "12:30"', 'allDay: false',
      'type: recurring', 'fcrDaily: true', 'repeatInterval: 2', 'startRecur: 2026-12-21',
      'isTask: true', '---', '', '# 每隔兩天', '',
    ].join('\n');
    fs.writeFileSync(path.join(dir, '例行', '每隔兩天.md'), everyTwoDays, 'utf8');
    const snapshot = makeStore(dir).snapshot();
    const titles = date => snapshot.days.find(entry => entry.date === date).tasks.map(task => task.title);
    assert.equal('endRecur' in snapshot.routines.find(item => item.id === '晨會'), false);
    assert.ok(titles('2026-12-24').includes('晨會'));
    assert.equal(titles('2026-12-26').includes('晨會'), false);
    assert.equal(titles('2026-12-28').includes('晨會'), true);
    assert.equal(titles('2026-12-21').includes('每隔兩天'), true);
    assert.equal(titles('2026-12-22').includes('每隔兩天'), false);
    assert.equal(titles('2026-12-23').includes('每隔兩天'), true);
    assert.equal(titles('2026-12-27').includes('每隔兩天'), true);
  } finally { clean(dir); }
});

test('skipDates without an override removes only that occurrence', () => {
  const dir = makeCopy();
  try {
    const file = path.join(dir, '例行', '晨會.md');
    let text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    text = text.replace(/^skipDates:.*\n?/gm, '');
    text = text.replace(/^isTask: true\n/m, 'isTask: true\nskipDates: ["2026-12-24"]\n');
    fs.writeFileSync(file, text, 'utf8');
    const snapshot = makeStore(dir).snapshot();
    const tasks = snapshot.days.find(entry => entry.date === '2026-12-24').tasks;
    assert.equal(tasks.some(task => task.title === '晨會'), false);
    assert.equal(tasks.length, 4);
    assert.equal(snapshot.days.find(entry => entry.date === '2026-12-25').tasks.some(task => task.title === '晨會'), true);
  } finally { clean(dir); }
});

test('customers can be created and updated in 客戶 notes', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let result = await store.createCustomer({ name: '新客戶', phone: '0912-111-222', email: 'new@example.com', status: '潛在', notes: '第一次聯絡\n喜歡儲蓄險' });
    let created = result.customers.find(customer => customer.name === '新客戶');
    assert.ok(created);
    assert.equal(created.phone, '0912-111-222');
    assert.equal(created.email, 'new@example.com');
    assert.equal(created.status, '潛在');
    assert.equal(created.notes, '第一次聯絡\n喜歡儲蓄險');
    assert.equal(created.caseIds.length, 0);
    const createdFile = path.join(dir, '客戶', '新客戶.md');
    assert.equal(fs.existsSync(createdFile), true);
    const attrs = parseFrontmatter(fs.readFileSync(createdFile, 'utf8')).attrs;
    assert.equal(attrs.姓名, '新客戶');
    assert.equal(attrs.電話, '0912-111-222');
    assert.equal(attrs.狀態, '潛在');
    assert.equal(attrs.title, undefined);
    assert.equal(attrs.tags, undefined);
    assert.deepEqual(attrs.關係, []);
    assert.match(created.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    assert.equal(attrs.客戶ID, created.customerId);

    // Duplicate customer names are allowed with unique file stems and distinct customer IDs.
    const duplicateResult = await store.createCustomer({ name: '新客戶', phone: '0912-222-333' });
    const duplicates = duplicateResult.customers.filter(customer => customer.name === '新客戶');
    assert.equal(duplicates.length, 2);
    assert.deepEqual(duplicates.map(item => item.id).sort(), ['新客戶', '新客戶-2'].sort());
    assert.notEqual(duplicates[0].customerId, duplicates[1].customerId);
    assert.equal(fs.existsSync(path.join(dir, '客戶', '新客戶-2.md')), true);
    await rejectsCode(store.createCustomer({ name: '' }), 'name-required');

    result = await store.updateCustomer({ id: created.id, phone: '0912-333-444', status: '活躍', notes: '更新備註' });
    created = result.customers.find(customer => customer.id === created.id);
    assert.equal(created.phone, '0912-333-444');
    assert.equal(created.status, '活躍');
    assert.equal(created.notes, '更新備註');
    await rejectsCode(store.updateCustomer({ id: '不存在', phone: '1' }), 'customer-not-found');
  } finally { clean(dir); }
});

test('renaming a customer renames the note and updates linked cases', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const wang = before.customers.find(customer => customer.name === '王先生');
    const result = await store.updateCustomer({ id: wang.id, name: '王大明', phone: wang.phone });
    assert.equal(result.customers.some(customer => customer.name === '王先生'), false);
    const renamed = result.customers.find(customer => customer.name === '王大明');
    assert.ok(renamed);
    assert.deepEqual(renamed.caseIds, ['理賠-王先生-意外骨折']);
    assert.equal(result.cases.find(item => item.id === '理賠-王先生-意外骨折').customer, '王大明');
    assert.equal(fs.existsSync(path.join(dir, '客戶', '王先生.md')), false);
    assert.equal(fs.existsSync(path.join(dir, '客戶', '王大明.md')), true);
    const caseText = fs.readFileSync(path.join(dir, '案件', '理賠-王先生-意外骨折.md'), 'utf8');
    assert.match(caseText, /^客戶: "\[\[王大明\]\]"$/m);
    assert.match(caseText, new RegExp('^客戶ID: "' + wang.customerId + '"$', 'm'));
  } finally { clean(dir); }
});

test('createCase writes a vault case note and links it to the customer', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const result = await store.createCase({
      customer: '陳小姐', type: '新投保', category: '重大疾病險',
      status: '洽談中', next: '準備建議書', due: '2026-12-30',
    });
    const created = result.cases.find(item => item.id === '新投保-陳小姐-重大疾病險');
    assert.ok(created);
    assert.equal(created.customer, '陳小姐');
    assert.equal(created.caseNumber, '');
    assert.equal(created.next, '準備建議書');
    assert.equal(created.due, '2026-12-30');
    assert.equal(created.history[0].date, '2026-12-22');
    assert.equal(created.history[0].title, '建立案件');
    const customer = result.customers.find(item => item.name === '陳小姐');
    assert.ok(customer.caseIds.includes(created.id));
    const markdown = fs.readFileSync(path.join(dir, '案件', '新投保-陳小姐-重大疾病險.md'), 'utf8');
    assert.match(markdown, /^案件編號: ""$/m);
    assert.match(markdown, /^客戶: "\[\[陳小姐\]\]"$/m);
    assert.match(markdown, new RegExp('^客戶ID: "' + customer.customerId + '"$', 'm'));
    assert.doesNotMatch(markdown, /^類型:/m);
    assert.doesNotMatch(markdown, /^tags:/m);
    assert.match(markdown, /> \*\*準備建議書\*\*　·　到期日：2026-12-30/);

    await rejectsCode(store.createCase({ customer: '不存在', type: '新投保', category: '醫療險', next: '追蹤', due: '2026-12-30' }), 'customer-not-found');
    await rejectsCode(store.createCase({ customer: '陳小姐', type: '新投保', category: '', next: '追蹤', due: '2026-12-30' }), 'category-required');
    await rejectsCode(store.createCase({ customer: '陳小姐', type: '新投保', category: '醫療險', next: '', due: '2026-12-30' }), 'next-required');
  } finally { clean(dir); }
});

test('closeCase sets closed status, clears due, rewrites callout and appends a closing record', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const target = before.cases.find(item => item.id === '理賠-王先生-意外骨折');
    const beforeHistory = target.history.length;
    const result = await store.closeCase({ id: target.id, note: '理賠金入帳\n通知客戶確認' });
    const closed = result.cases.find(item => item.id === target.id);
    assert.equal(closed.closed, true);
    assert.equal(closed.status, '已結案');
    assert.equal(closed.next, '—');
    assert.equal(closed.due, null);
    assert.equal(closed.history.length, beforeHistory + 1);
    assert.equal(closed.history[0].date, '2026-12-22');
    assert.equal(closed.history[0].title, '結案');
    assert.deepEqual(closed.history[0].bullets, ['理賠金入帳', '通知客戶確認']);
    assert.equal(result.days.some(day => day.tasks.some(task => task.title === closed.title)), false);
    const markdown = fs.readFileSync(path.join(dir, '案件', '理賠-王先生-意外骨折.md'), 'utf8');
    assert.match(markdown, /狀態: "已結案"/);
    assert.match(markdown, /下一步: "—"/);
    assert.doesNotMatch(markdown, /^due:/m);
    assert.match(markdown, /> \[!success\] 已結案/);
    assert.match(markdown, /> 2026-12-22 案件已結案。/);
    assert.match(markdown, /> 理賠金入帳/);
    assert.doesNotMatch(markdown, /> \[!info\] 下一步/);
    assert.ok(markdown.indexOf('### 2026-12-22｜結案') < markdown.indexOf('### 2026-12-19｜保險公司通知缺件'));

    await rejectsCode(store.closeCase({ id: target.id }), 'case-closed');
    await rejectsCode(store.closeCase({ id: '不存在' }), 'case-not-found');
    await rejectsCode(store.updateCase({ id: target.id, next: '再追蹤', due: '2026-12-25' }), 'case-closed');
  } finally { clean(dir); }
});

test('completeCase completes the current activity without closing the case', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const target = before.cases.find(item => item.id === '新投保-李小姐-癌症險');
    const beforeHistory = target.history.length;
    const result = await store.completeCase({ id: target.id });
    const updated = result.cases.find(item => item.id === target.id);
    assert.equal(updated.closed, false);
    assert.equal(updated.status, target.status);
    assert.equal(updated.next, '—');
    assert.equal(updated.due, target.due);
    assert.equal(updated.completed, true);
    assert.equal(updated.history.length, beforeHistory + 1);
    assert.equal(updated.history[0].date, '2026-12-22');
    assert.equal(updated.history[0].title, '完成本次活動');
    assert.ok(updated.history[0].bullets.includes('完成：' + target.next));
    assert.ok(updated.history[0].bullets.includes('原定日期：' + target.due));

    const markdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.match(markdown, /下一步: "—"/);
    assert.match(markdown, /^due: 2026-12-29$/m);
    assert.match(markdown, /^completed: ".+"$/m);
    assert.match(markdown, /> \[!success\] 本次活動已完成/);

    await rejectsCode(store.completeCase({ id: target.id }), 'no-current-step');
    await rejectsCode(store.completeCase({ id: '理賠-林太太-住院醫療' }), 'case-closed');

    const nextResult = await store.addCaseEvent({ id: target.id, next: '補件完成送審', due: '2026-12-30' });
    const nextCase = nextResult.cases.find(item => item.id === target.id);
    assert.equal(nextCase.next, '補件完成送審');
    assert.equal(nextCase.due, '2026-12-30');
    assert.equal(nextCase.completed, false);
    assert.equal(nextCase.events.length, 2);
    const completedEvent = nextCase.events.find(event => event.completed);
    assert.ok(completedEvent);
    assert.equal(completedEvent.due, '2026-12-29');
    assert.equal(completedEvent.next, target.next);
    const nextMarkdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.doesNotMatch(nextMarkdown, /^completed:/m);
    assert.match(nextMarkdown, /> \[!info\] 下一步/);
    assert.doesNotMatch(nextMarkdown, /> \[!success\] 本次活動已完成/);

    const edited = await store.updateCase({ id: target.id, eventId: completedEvent.id, next: '調整完成的紀錄', due: '2026-12-29' });
    const editedCase = edited.cases.find(item => item.id === target.id);
    const editedEvent = editedCase.events.find(event => event.id === completedEvent.id);
    assert.equal(editedEvent.next, '調整完成的紀錄');
    assert.equal(editedEvent.completed, true);
    assert.equal(editedCase.events.find(event => event.next === '補件完成送審').completed, false);
  } finally { clean(dir); }
});

test('uncompleteCase reverts an event and removes its completion record', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const target = before.cases.find(item => item.id === '新投保-李小姐-癌症險');
    const beforeHistory = target.history.length;
    const completed = await store.completeCase({ id: target.id });
    const completedCase = completed.cases.find(item => item.id === target.id);
    const completedEvent = completedCase.events.find(event => event.completed);
    assert.ok(completedEvent);
    assert.equal(completedCase.history.length, beforeHistory + 1);
    assert.equal(completedCase.history[0].eventId, completedEvent.id + ':complete');

    const result = await store.uncompleteCase({ id: target.id, eventId: completedEvent.id });
    const reverted = result.cases.find(item => item.id === target.id);
    const revertedEvent = reverted.events.find(event => event.id === completedEvent.id);
    assert.equal(revertedEvent.completed, false);
    assert.equal(revertedEvent.completedAt, '');
    assert.equal(reverted.completed, false);
    assert.equal(reverted.next, target.next);
    assert.equal(reverted.due, target.due);
    assert.equal(reverted.history.length, beforeHistory);
    const markdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.doesNotMatch(markdown, /完成本次活動/);
    await rejectsCode(store.uncompleteCase({ id: target.id, eventId: completedEvent.id }), 'not-completed');
  } finally { clean(dir); }
});

test('updateCase supports all-day and 24h start/end times on case events', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-陳小姐-醫療險';
    const before = store.snapshot().cases.find(item => item.id === id);
    assert.equal(before.allDay, true);
    let result = await store.updateCase({ id, next: '陪客戶體檢', due: '2026-12-23', allDay: false, startTime: '09:15', endTime: '10:45' });
    let updated = result.cases.find(item => item.id === id);
    assert.equal(updated.allDay, false);
    assert.equal(updated.startTime, '09:15');
    assert.equal(updated.endTime, '10:45');
    let markdown = fs.readFileSync(path.join(dir, '案件', id + '.md'), 'utf8');
    assert.match(markdown, /allDay: false/);
    assert.match(markdown, /startTime: "09:15"/);
    assert.match(markdown, /endTime: "10:45"/);

    result = await store.updateCase({ id, next: '陪客戶體檢', due: '2026-12-23', allDay: true });
    updated = result.cases.find(item => item.id === id);
    assert.equal(updated.allDay, true);
    assert.equal(updated.startTime, '');
    assert.equal(updated.endTime, '');
    markdown = fs.readFileSync(path.join(dir, '案件', id + '.md'), 'utf8');
    assert.match(markdown, /allDay: true/);
    assert.doesNotMatch(markdown, /^startTime:/m);
    assert.doesNotMatch(markdown, /^endTime:/m);

    await rejectsCode(store.updateCase({ id, next: 'x', due: '2026-12-23', allDay: false, startTime: '10:00', endTime: '09:00' }), 'time-order');
    await rejectsCode(store.updateCase({ id, next: 'x', due: '2026-12-23', allDay: false, startTime: '9:00', endTime: '10:00' }), 'time-invalid');
  } finally { clean(dir); }
});

test('createCase accepts a custom title and activity note without type/category/status', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const result = await store.createCase({
      customer: '陳小姐', title: '陳小姐｜癌症險規劃', next: '準備建議書',
      note: '先確認預算\n再約時間', due: '2026-12-30',
    });
    const created = result.cases.find(item => item.title === '陳小姐｜癌症險規劃');
    assert.ok(created);
    assert.equal(created.customer, '陳小姐');
    assert.equal(created.next, '準備建議書');
    assert.equal(created.due, '2026-12-30');
    assert.equal(created.caseNumber, '');
    assert.equal(created.events.length, 1);
    assert.equal(created.events[0].note, '先確認預算\n再約時間');
    const markdown = fs.readFileSync(path.join(dir, '案件', created.file), 'utf8');
    assert.match(markdown, /title: "陳小姐｜癌症險規劃"/);
    await rejectsCode(store.createCase({ customer: '陳小姐', next: '準備', due: '2026-12-30' }), 'type-required');
  } finally { clean(dir); }
});

test('createCase stores optional event times', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const result = await store.createCase({
      customer: '陳小姐', type: '新投保', category: '醫療險', status: '進行中',
      next: '到診所體檢', due: '2026-12-28', allDay: false, startTime: '09:30', endTime: '11:00',
    });
    const created = result.cases.find(item => item.customer === '陳小姐' && item.due === '2026-12-28');
    assert.ok(created);
    assert.equal(created.allDay, false);
    assert.equal(created.startTime, '09:30');
    assert.equal(created.endTime, '11:00');
    const markdown = fs.readFileSync(path.join(dir, '案件', created.file), 'utf8');
    assert.match(markdown, /allDay: false/);
    assert.match(markdown, /startTime: "09:30"/);
    assert.match(markdown, /endTime: "11:00"/);
  } finally { clean(dir); }
});

test('reopenCase restores an open status, today due date, callout and history', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '理賠-林太太-住院醫療';
    const before = store.snapshot().cases.find(item => item.id === id);
    assert.equal(before.closed, true);
    const beforeHistory = before.history.length;
    const result = await store.reopenCase({ id });
    const reopened = result.cases.find(item => item.id === id);
    assert.equal(reopened.closed, false);
    assert.equal(reopened.status, '進行中');
    assert.equal(reopened.next, '重新開啟案件');
    assert.equal(reopened.due, '2026-12-22');
    assert.equal(reopened.history.length, beforeHistory + 1);
    assert.equal(reopened.history[0].title, '重新開啟');
    const markdown = fs.readFileSync(path.join(dir, '案件', id + '.md'), 'utf8');
    assert.match(markdown, /狀態: "進行中"/);
    assert.match(markdown, /due: 2026-12-22/);
    assert.match(markdown, /> \[!info\] 下一步/);
    assert.match(markdown, /> \*\*重新開啟案件\*\*　·　到期日：2026-12-22/);
    await rejectsCode(store.reopenCase({ id }), 'case-not-closed');
  } finally { clean(dir); }
});

test('routine repeat checkbox supports non-repeating items and repeat counts', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const singleResult = await store.createRoutine({
      title: '單次提醒', category: '聯絡', allDay: false, startTime: '09:00', endTime: '09:30', repeat: false,
    });
    const single = singleResult.routines.find(routine => routine.title === '單次提醒');
    assert.ok(single);
    assert.equal(single.repeat, false);
    assert.ok(singleResult.days.find(day => day.date === '2026-12-22').tasks.some(task => task.title === '單次提醒'));
    assert.equal(singleResult.days.find(day => day.date === '2026-12-23').tasks.some(task => task.title === '單次提醒'), false);

    const countedResult = await store.createRoutine({
      title: '重複兩次', category: '聯絡', allDay: true,
      repeat: true, fcrDaily: true, repeatInterval: 1, repeatCount: 2, startRecur: '2026-12-21',
    });
    const counted = countedResult.routines.find(routine => routine.title === '重複兩次');
    assert.ok(counted);
    assert.equal(counted.repeat, true);
    assert.equal(counted.repeatCount, 2);
    assert.ok(countedResult.days.find(day => day.date === '2026-12-21').tasks.some(task => task.title === '重複兩次'));
    assert.ok(countedResult.days.find(day => day.date === '2026-12-22').tasks.some(task => task.title === '重複兩次'));
    assert.equal(countedResult.days.find(day => day.date === '2026-12-23').tasks.some(task => task.title === '重複兩次'), false);
  } finally { clean(dir); }
});

test('routine monthly and yearly repeat modes follow the start date', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const monthly = await store.createRoutine({
      title: '每月提醒', category: '聯絡', allDay: false, startTime: '10:00', endTime: '10:30',
      repeat: true, repeatMode: 'monthly', repeatInterval: 1, startRecur: '2026-12-15',
    });
    const monthlyRoutine = monthly.routines.find(routine => routine.title === '每月提醒');
    assert.equal(monthlyRoutine.repeatMode, 'monthly');
    assert.equal(monthlyRoutine.dayOfMonth, 15);
    assert.ok(monthly.days.find(day => day.date === '2026-12-15').tasks.some(task => task.title === '每月提醒'));
    assert.equal(monthly.days.find(day => day.date === '2026-12-16').tasks.some(task => task.title === '每月提醒'), false);
    const january = await store.snapshot({ month: '2027-01' });
    assert.ok(january.days.find(day => day.date === '2027-01-15').tasks.some(task => task.title === '每月提醒'));

    const yearly = await store.createRoutine({
      title: '每年提醒', category: '聯絡', allDay: false, startTime: '11:00', endTime: '11:30',
      repeat: true, repeatMode: 'yearly', repeatInterval: 1, startRecur: '2026-12-15',
    });
    const yearlyRoutine = yearly.routines.find(routine => routine.title === '每年提醒');
    assert.equal(yearlyRoutine.repeatMode, 'yearly');
    assert.equal(yearlyRoutine.month, 12);
    const nextYear = await store.snapshot({ month: '2027-12' });
    assert.ok(nextYear.days.find(day => day.date === '2027-12-15').tasks.some(task => task.title === '每年提醒'));
    assert.equal(nextYear.days.find(day => day.date === '2027-12-16').tasks.some(task => task.title === '每年提醒'), false);
  } finally { clean(dir); }
});

test('snapshot exposes categorized routine masters', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.ok(Array.isArray(snapshot.routines));
  assert.equal(snapshot.routines.length, 5);
  const morning = snapshot.routines.find(item => item.id === '晨會');
  assert.ok(morning);
  assert.equal(morning.category, '每日例行');
  assert.equal(morning.fcrDaily, true);
  assert.equal(morning.startTime, '09:00');
  assert.equal(morning.endTime, '09:30');
  assert.equal(morning.repeatInterval, 1);
  assert.equal(morning.startRecur, '2026-12-21');
  assert.equal('endRecur' in morning, false);
});

test('createRoutine writes a Vault-format daily routine and exposes it on the calendar', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const result = await store.createRoutine({
      title: '整理保單', category: '行政', allDay: false,
      startTime: '14:15', endTime: '15:00', fcrDaily: true,
      repeatInterval: 2, startRecur: '2026-12-21',
    });
    const created = result.routines.find(item => item.title === '整理保單');
    assert.ok(created);
    assert.equal(created.category, '行政');
    assert.equal(created.fcrDaily, true);
    assert.equal(created.startTime, '14:15');
    assert.equal(created.endTime, '15:00');
    assert.equal(created.repeatInterval, 2);
    const markdown = fs.readFileSync(path.join(dir, '例行', '整理保單.md'), 'utf8');
    assert.match(markdown, /title: "整理保單"/);
    assert.match(markdown, /type: recurring/);
    assert.match(markdown, /分類: "行政"/);
    assert.match(markdown, /fcrDaily: true/);
    assert.match(markdown, /repeatInterval: 2/);
    assert.match(markdown, /isTask: true/);
    assert.equal(result.days.find(day => day.date === '2026-12-21').tasks.some(task => task.title === '整理保單'), true);
    assert.equal(result.days.find(day => day.date === '2026-12-22').tasks.some(task => task.title === '整理保單'), false);
    assert.equal(result.days.find(day => day.date === '2026-12-23').tasks.some(task => task.title === '整理保單'), true);
  } finally { clean(dir); }
});

test('createRoutine supports weekly days and updateRoutine edits time, repeat and category', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let result = await store.createRoutine({
      title: '週會', category: '會議', allDay: false,
      startTime: '10:00', endTime: '11:00', fcrDaily: false,
      daysOfWeek: ['W', 'F'], repeatInterval: 1, startRecur: '2026-12-21', endRecur: '2026-12-31',
    });
    let created = result.routines.find(item => item.title === '週會');
    assert.ok(created);
    assert.equal(created.fcrDaily, false);
    assert.deepEqual(created.daysOfWeek, ['W', 'F']);
    assert.equal('endRecur' in created, false);
    assert.equal(result.days.find(day => day.date === '2026-12-23').tasks.some(task => task.title === '週會'), true);
    assert.equal(result.days.find(day => day.date === '2026-12-24').tasks.some(task => task.title === '週會'), false);
    const routineFile = path.join(dir, '例行', '週會.md');
    let markdown = fs.readFileSync(routineFile, 'utf8');
    assert.doesNotMatch(markdown, /^endRecur:/m);
    fs.writeFileSync(routineFile, markdown.replace(/^startRecur: (.*)$/m, 'startRecur: $1\nendRecur: 2026-12-31'), 'utf8');

    result = await store.updateRoutine({ id: created.id, title: '週會', category: '內部', allDay: true, fcrDaily: true, repeatInterval: 3, startRecur: '2026-12-21' });
    const updated = result.routines.find(item => item.id === created.id);
    assert.equal(updated.category, '內部');
    assert.equal(updated.allDay, true);
    assert.equal(updated.fcrDaily, true);
    assert.equal(updated.repeatInterval, 3);
    assert.equal('endRecur' in updated, false);
    assert.deepEqual(updated.daysOfWeek, []);
    markdown = fs.readFileSync(routineFile, 'utf8');
    assert.match(markdown, /分類: "內部"/);
    assert.doesNotMatch(markdown, /^startTime:/m);
    assert.doesNotMatch(markdown, /^daysOfWeek:/m);
    assert.doesNotMatch(markdown, /^endRecur:/m);
    assert.match(markdown, /repeatInterval: 3/);

    await rejectsCode(store.createRoutine({ title: '', startRecur: '2026-12-21' }), 'title-required');
    await rejectsCode(store.createRoutine({ title: 'x', allDay: true, fcrDaily: false, daysOfWeek: [], startRecur: '2026-12-21' }), 'days-required');
    await rejectsCode(store.createRoutine({ title: 'x', allDay: false, startTime: '10:00', endTime: '09:00', startRecur: '2026-12-21' }), 'time-order');
    result = await store.createRoutine({ title: '舊結束日期欄位', allDay: true, fcrDaily: true, startRecur: '2026-12-21', endRecur: 'not-a-date' });
    const legacy = result.routines.find(item => item.title === '舊結束日期欄位');
    assert.ok(legacy);
    assert.equal('endRecur' in legacy, false);
  } finally { clean(dir); }
});

test('editing an all-day routine keeps allDay and removes a legacy endRecur field', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let result = await store.createRoutine({
      title: '全天提醒', category: '行政', allDay: true, fcrDaily: true,
      startRecur: '2026-12-21',
    });
    const created = result.routines.find(item => item.title === '全天提醒');
    assert.ok(created);
    assert.equal(created.allDay, true);
    assert.equal('endRecur' in created, false);
    const routineFile = path.join(dir, '例行', '全天提醒.md');
    let markdown = fs.readFileSync(routineFile, 'utf8');
    assert.doesNotMatch(markdown, /^endRecur:/m);
    fs.writeFileSync(routineFile, markdown.replace(/^startRecur: (.*)$/m, 'startRecur: $1\nendRecur: 2026-12-25'), 'utf8');
    result = store.snapshot();
    assert.equal('endRecur' in result.routines.find(item => item.id === created.id), false);
    assert.equal(result.days.find(day => day.date === '2026-12-25').tasks.some(task => task.title === '全天提醒'), true);
    assert.equal(result.days.find(day => day.date === '2026-12-28').tasks.some(task => task.title === '全天提醒'), true);

    result = await store.updateRoutine({ id: created.id, title: '全天提醒', category: '行政', fcrDaily: true, repeatInterval: 2, startRecur: '2026-12-21' });
    const updated = result.routines.find(item => item.id === created.id);
    assert.equal(updated.allDay, true);
    assert.equal(updated.repeatInterval, 2);
    assert.equal('endRecur' in updated, false);
    markdown = fs.readFileSync(routineFile, 'utf8');
    assert.match(markdown, /allDay: true/);
    assert.doesNotMatch(markdown, /^startTime:/m);
    assert.doesNotMatch(markdown, /^endTime:/m);
    assert.doesNotMatch(markdown, /^endRecur:/m);
  } finally { clean(dir); }
});

test('routine tasks carry category and renameRoutineCategory updates or merges the whole group', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = store.snapshot();
    const routineTasks = snapshot.todayDay.tasks.filter(task => task.kind === 'routine');
    assert.ok(routineTasks.length > 0);
    assert.ok(routineTasks.every(task => task.category === '每日例行'));
    assert.equal(snapshot.routines.filter(item => item.category === '每日例行').length, 5);

    snapshot = await store.renameRoutineCategory({ from: '每日例行', to: '晨間例行' });
    assert.equal(snapshot.routines.some(item => item.category === '每日例行'), false);
    assert.equal(snapshot.routines.filter(item => item.category === '晨間例行').length, 5);
    assert.equal(snapshot.todayDay.tasks.find(task => task.title === '晨會').category, '晨間例行');
    const markdown = fs.readFileSync(path.join(dir, '例行', '晨會.md'), 'utf8');
    assert.match(markdown, /分類:\s*"?晨間例行"?/);

    snapshot = await store.createRoutine({ title: '行政提醒', category: '行政', allDay: true, fcrDaily: true, startRecur: '2026-12-21' });
    assert.equal(snapshot.routines.filter(item => item.category === '行政').length, 1);
    snapshot = await store.renameRoutineCategory({ from: '行政', to: '晨間例行' });
    assert.equal(snapshot.routines.some(item => item.category === '行政'), false);
    assert.equal(snapshot.routines.filter(item => item.category === '晨間例行').length, 6);

    snapshot = await store.createRoutine({ title: '未分類提醒', allDay: true, fcrDaily: true, startRecur: '2026-12-21' });
    assert.equal(snapshot.routines.find(item => item.title === '未分類提醒').category, '未分類');
    snapshot = await store.renameRoutineCategory({ from: '未分類', to: '其他' });
    assert.equal(snapshot.routines.find(item => item.title === '未分類提醒').category, '其他');

    await rejectsCode(store.renameRoutineCategory({ from: '', to: 'x' }), 'category-required');
    await rejectsCode(store.renameRoutineCategory({ from: '不存在', to: 'x' }), 'category-not-found');
    await rejectsCode(store.renameRoutineCategory({ from: '其他', to: '' }), 'category-required');
    await rejectsCode(store.renameRoutineCategory({ from: '其他', to: 'x'.repeat(41) }), 'category-too-long');
  } finally { clean(dir); }
});
test('case numbers are optional, blank by default, and unique', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = store.snapshot();
    assert.equal('suggestedCaseNumber' in snapshot, false);
    assert.equal(snapshot.cases.some(item => item.caseNumber), false);

    snapshot = await store.createCase({ customer: '陳小姐', title: '醫療險新投保', next: '整理投保文件', due: '2026-12-26' });
    const first = snapshot.cases.find(item => item.title === '醫療險新投保');
    assert.equal(first.caseNumber, '');
    const firstRaw = fs.readFileSync(path.join(dir, '案件', '醫療險新投保.md'), 'utf8');
    assert.match(firstRaw, /^案件編號: ""$/m);
    assert.doesNotMatch(firstRaw, /^類型:/m);
    assert.doesNotMatch(firstRaw, /^tags:/m);
    assert.match(firstRaw, /^狀態: "進行中"$/m);

    snapshot = await store.updateCase({ id: first.id, next: '更新下一步', due: '2026-12-27' });
    assert.equal(snapshot.cases.find(item => item.title === '醫療險新投保').caseNumber, '');

    snapshot = await store.createCase({ customer: '王先生', title: '意外理賠', caseNumber: 'CLM-001', next: '送件', due: '2026-12-23' });
    const claim = snapshot.cases.find(item => item.title === '意外理賠');
    assert.equal(claim.caseNumber, 'CLM-001');
    snapshot = await store.updateCase({ id: claim.id, next: '補件', due: '2026-12-24' });
    assert.equal(snapshot.cases.find(item => item.title === '意外理賠').caseNumber, 'CLM-001');

    snapshot = await store.createCase({ customer: '林太太', title: '無編號案件', next: '聯絡', due: '2026-12-23' });
    assert.equal(snapshot.cases.find(item => item.title === '無編號案件').caseNumber, '');

    await rejectsCode(store.createCase({ customer: '李小姐', title: '重複編號', caseNumber: 'CLM-001', next: '跟進', due: '2026-12-24' }), 'case-number-exists');
    await rejectsCode(store.createCase({ customer: '李小姐', title: '長編號', caseNumber: 'x'.repeat(61), next: '跟進', due: '2026-12-24' }), 'case-number-too-long');

    fs.writeFileSync(path.join(dir, '案件', '舊案.md'), '---\ntitle: 舊案\n案件編號: "OLD-9"\n客戶: 陳小姐\n狀態: 洽談中\n下一步: 跟進\ndue: 2026-12-24\n---\n');
    snapshot = store.snapshot();
    assert.equal(snapshot.cases.find(item => item.title === '舊案').caseNumber, 'OLD-9');
    assert.equal('suggestedCaseNumber' in snapshot, false);

    snapshot = await store.createCase({ customer: '李小姐', title: '第三案', next: '跟進', due: '2026-12-24' });
    assert.equal(snapshot.cases.find(item => item.title === '第三案').caseNumber, '');
  } finally { clean(dir); }
});


test('updateCaseMeta edits title, customer and case number in place and preserves custom details, events and history', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-李小姐-癌症險';
    const caseFile = path.join(dir, '案件', id + '.md');
    const before = store.snapshot().cases.find(item => item.id === id);
    const beforeHistory = before.history;
    const beforeEvents = before.events;
    let markdown = fs.readFileSync(caseFile, 'utf8').replace(/\r\n?/g, '\n');
    markdown = markdown.replace(
      '## 進度紀錄',
      '## 基本資料\n- 業務員：小美\n\n## 進度紀錄',
    );
    fs.writeFileSync(caseFile, markdown, 'utf8');
    const historyBefore = markdown.slice(markdown.indexOf('## 進度紀錄'));
    const beforeWithExtra = store.snapshot().cases.find(item => item.id === id);

    const result = await store.updateCaseMeta({
      id,
      title: '  李小姐｜  癌症險規劃  ',
      customer: '王先生',
      caseNumber: '  CASE-42  ',
    });
    const updated = result.cases.find(item => item.id === id);
    assert.equal(updated.id, id);
    assert.equal(updated.file, id + '.md');
    assert.equal(updated.title, '李小姐｜ 癌症險規劃');
    assert.equal(updated.customer, '王先生');
    assert.equal(updated.caseNumber, 'CASE-42');
    assert.equal('policyNumber' in updated, false);
    assert.equal(updated.status, before.status);
    assert.deepEqual(updated.details, [{ label: '業務員', value: '小美' }]);
    assert.deepEqual(updated.details, beforeWithExtra.details);
    assert.deepEqual(updated.events, beforeEvents);
    assert.deepEqual(updated.history, beforeHistory);
    assert.ok(result.customers.find(customer => customer.name === '王先生').caseIds.includes(id));
    assert.equal(result.customers.find(customer => customer.name === '李小姐').caseIds.includes(id), false);
    assert.equal(fs.existsSync(caseFile), true);

    markdown = fs.readFileSync(caseFile, 'utf8');
    assert.match(markdown, /^title: "李小姐｜ 癌症險規劃"$/m);
    assert.match(markdown, /^# 李小姐｜ 癌症險規劃$/m);
    assert.match(markdown, /^案件編號: "CASE-42"$/m);
    assert.doesNotMatch(markdown, /^保單號:/m);
    assert.match(markdown, /^客戶: "\[\[王先生\]\]"$/m);
    assert.match(markdown, /^客戶ID: "cust-demo-\d{2}"$/m);
    assert.match(markdown, /^狀態: .+$/m);
    assert.match(markdown, /## 基本資料\n- 業務員：小美\n\n## 進度紀錄/);
    assert.match(markdown, /> \*\*回覆核保照會：補家族病史說明\*\*　·　到期日：2026-12-29/);
    assert.match(markdown, /### 2026-12-22｜收到核保照會/);
    assert.equal(markdown.slice(markdown.indexOf('## 進度紀錄')), historyBefore);

    // Blank case number is allowed and Chinese input keys are accepted.
    let blank = await store.updateCaseMeta({ id, caseNumber: '   ' });
    assert.equal(blank.cases.find(item => item.id === id).caseNumber, '');
    assert.equal('policyNumber' in blank.cases.find(item => item.id === id), false);
    markdown = fs.readFileSync(caseFile, 'utf8');
    assert.match(markdown, /^案件編號: ""$/m);
    assert.doesNotMatch(markdown, /^保單號:/m);
    assert.deepEqual(blank.cases.find(item => item.id === id).details, beforeWithExtra.details);

    blank = await store.updateCaseMeta({
      id, 案件編號: 'CASE-43', 客戶: '陳小姐', 標題: '癌症險追蹤',
    });
    const chineseKeys = blank.cases.find(item => item.id === id);
    assert.equal(chineseKeys.caseNumber, 'CASE-43');
    assert.equal('policyNumber' in chineseKeys, false);
    assert.equal(chineseKeys.customer, '陳小姐');
    assert.equal(chineseKeys.title, '癌症險追蹤');
  } finally { clean(dir); }
});
test('updateCaseMeta preserves an events array and linked history records', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({ customer: '陳小姐', title: '中繼資料測試', next: '第一步', due: '2026-12-24' });
    const id = created.cases.find(item => item.title === '中繼資料測試').id;
    let snapshot = await store.addCaseEvent({ id, next: '第二步', due: '2026-12-28', note: '第二步備註' });
    const before = snapshot.cases.find(item => item.id === id);
    const file = path.join(dir, '案件', id + '.md');
    const eventsLine = fs.readFileSync(file, 'utf8').split('\n').find(line => line.startsWith('events: '));
    assert.ok(eventsLine);
    const historyBefore = before.history;
    assert.equal(before.events.length, 2);

    snapshot = await store.updateCaseMeta({ id, title: '中繼資料測試（已改名）', caseNumber: 'EVT-1' });
    const after = snapshot.cases.find(item => item.id === id);
    assert.equal(after.title, '中繼資料測試（已改名）');
    assert.equal(after.caseNumber, 'EVT-1');
    assert.deepEqual(after.events, before.events);
    assert.deepEqual(after.history, historyBefore);
    assert.deepEqual(after.details, before.details);
    const markdown = fs.readFileSync(file, 'utf8');
    assert.ok(markdown.includes(eventsLine));
    assert.match(markdown, /^title: "中繼資料測試（已改名）"$/m);
    assert.match(markdown, /^# 中繼資料測試（已改名）$/m);
    assert.match(markdown, /^案件編號: "EVT-1"$/m);
  } finally { clean(dir); }
});
test('updateCaseMeta validates input, case-number uniqueness and closed-case rules', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-陳小姐-醫療險';
    const otherId = '理賠-王先生-意外骨折';
    const closedId = '理賠-林太太-住院醫療';
    const file = path.join(dir, '案件', id + '.md');
    const before = fs.readFileSync(file, 'utf8');

    await rejectsCode(store.updateCaseMeta({ id, title: '   ' }), 'title-required');
    await rejectsCode(store.updateCaseMeta({ id, title: 'x'.repeat(161) }), 'title-too-long');
    await rejectsCode(store.updateCaseMeta({ id, customer: '不存在' }), 'customer-not-found');
    await rejectsCode(store.updateCaseMeta({ id, customer: '  ' }), 'customer-required');
    await rejectsCode(store.updateCaseMeta({ id, caseNumber: 'x'.repeat(61) }), 'case-number-too-long');
    await rejectsCode(store.updateCaseMeta({ id: '不存在', title: 'x' }), 'case-not-found');
    assert.equal(fs.readFileSync(file, 'utf8'), before);

    let snapshot = await store.updateCaseMeta({ id, caseNumber: 'UNIQ-1' });
    assert.equal(snapshot.cases.find(item => item.id === id).caseNumber, 'UNIQ-1');
    await rejectsCode(store.updateCaseMeta({ id: otherId, caseNumber: 'UNIQ-1' }), 'case-number-exists');
    snapshot = await store.updateCaseMeta({ id, caseNumber: 'UNIQ-1', title: '保留編號' });
    assert.equal(snapshot.cases.find(item => item.id === id).caseNumber, 'UNIQ-1');
    assert.equal(snapshot.cases.find(item => item.id === id).title, '保留編號');

    const closedBefore = store.snapshot().cases.find(item => item.id === closedId);
    snapshot = await store.updateCaseMeta({
      id: closedId,
      title: '林太太｜理賠（住院醫療）結案',
      caseNumber: 'CLOSED-1',
    });
    const closed = snapshot.cases.find(item => item.id === closedId);
    assert.equal(closed.closed, true);
    assert.equal(closed.status, '已結案');
    assert.equal(closed.title, '林太太｜理賠（住院醫療）結案');
    assert.equal(closed.caseNumber, 'CLOSED-1');
    assert.deepEqual(closed.details, closedBefore.details);
    assert.deepEqual(closed.events, closedBefore.events);
    assert.deepEqual(closed.history, closedBefore.history);
    const closedMarkdown = fs.readFileSync(path.join(dir, '案件', closedId + '.md'), 'utf8');
    assert.match(closedMarkdown, /^狀態: "?已結案"?$/m);
    assert.match(closedMarkdown, /^案件編號: "CLOSED-1"$/m);
    assert.match(closedMarkdown, /> \[!success\] 已結案/);
  } finally { clean(dir); }
});
test('createCase writes 案件編號 and omits both 保單號 and the legacy 基本資料 section', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCase({
      customer: '陳小姐',
      title: '案件編號測試',
      caseNumber: '  CASE-9  ',
      status: '待補件',
      policyNumber: 'IGNORED',
      保單號: 'IGNORED2',
      next: '整理文件',
      due: '2026-12-26',
    });
    const created = snapshot.cases.find(item => item.title === '案件編號測試');
    assert.ok(created);
    assert.equal(created.caseNumber, 'CASE-9');
    assert.equal(created.status, '進行中');
    assert.equal('policyNumber' in created, false);
    const raw = fs.readFileSync(path.join(dir, '案件', created.id + '.md'), 'utf8');
    assert.match(raw, /^狀態: "進行中"$/m);
    assert.match(raw, /^案件編號: "CASE-9"$/m);
    assert.match(raw, /^案件編號: "CASE-9"\n客戶: /m);
    assert.doesNotMatch(raw, /^保單號:/m);
    assert.doesNotMatch(raw, /## 基本資料/);
    assert.doesNotMatch(raw, /- 險種：/);
    assert.doesNotMatch(raw, /- 保單號：/);
    assert.doesNotMatch(raw, /- 聯絡方式：/);
    assert.match(raw, /> 辦完後：[^\n]*\n\n## 進度紀錄/);

    snapshot = await store.createCase({
      customer: '陳小姐',
      title: '中文案件',
      案件編號: 'CASE-10',
      next: '追蹤',
      due: '2026-12-27',
    });
    const chinese = snapshot.cases.find(item => item.title === '中文案件');
    assert.ok(chinese);
    assert.equal(chinese.caseNumber, 'CASE-10');
    assert.equal('policyNumber' in chinese, false);
  } finally { clean(dir); }
});

test('updateCaseMeta edits and clears caseNumber and never exposes or writes policyNumber', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-陳小姐-醫療險';
    const file = path.join(dir, '案件', id + '.md');
    let snapshot = await store.updateCaseMeta({
      id,
      caseNumber: '  NEW   CASE-7 ',
      policyNumber: 'IGNORED',
      保單號: 'IGNORED2',
    });
    let item = snapshot.cases.find(entry => entry.id === id);
    assert.equal(item.caseNumber, 'NEW CASE-7');
    assert.equal('policyNumber' in item, false);
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /^案件編號: "NEW CASE-7"$/m);
    assert.doesNotMatch(markdown, /^保單號:/m);

    snapshot = await store.updateCaseMeta({ id, 案件編號: '' });
    item = snapshot.cases.find(entry => entry.id === id);
    assert.equal(item.caseNumber, '');
    assert.equal('policyNumber' in item, false);
    markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /^案件編號: ""$/m);
    assert.doesNotMatch(markdown, /^保單號:/m);
  } finally { clean(dir); }
});

test('all 6 canonical demo-vault cases have no 保單號 frontmatter and no 基本資料', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.cases.length, 6);
  for (const item of snapshot.cases) {
    assert.equal('policyNumber' in item, false, item.id + ' hides policyNumber');
    assert.equal('hasLegacyBasicDetails' in item, false, item.id + ' hides internal flag');
    assert.equal('hasLegacyPolicyField' in item, false, item.id + ' hides internal flag');
    const raw = fs.readFileSync(path.join(demoVault, '案件', item.file), 'utf8').replace(/\r\n?/g, '\n');
    assert.match(raw, /^案件編號: .*$/m);
    assert.doesNotMatch(raw, /^保單號:/m);
    assert.doesNotMatch(raw, /## 基本資料/);
    assert.doesNotMatch(raw, /- 險種：|- 保單號：|- 聯絡方式：/);
  }
});

test('deleteRoutine removes the master note and its linked overrides', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const master = before.routines.find(item => item.title === '晨會');
    assert.ok(master);
    const withOverride = await store.toggleTask({ id: 'r|2026-12-22|' + master.id, done: true });
    const overrideFile = path.join(dir, withOverride.days.find(day => day.date === '2026-12-22').tasks.find(task => task.routineId === master.id).overrideFile);
    assert.equal(fs.existsSync(overrideFile), true);
    assert.equal(fs.existsSync(path.join(dir, '例行', master.file)), true);
    const result = await store.deleteRoutine({ id: master.id });
    assert.equal(result.routines.some(item => item.id === master.id), false);
    assert.equal(result.routines.some(item => item.title === '晨會'), false);
    assert.equal(fs.existsSync(path.join(dir, '例行', master.file)), false);
    assert.equal(fs.existsSync(overrideFile), false);
    const untouched = result.routines.find(item => item.title === '看今天要追的案件');
    assert.ok(untouched);
    assert.equal(fs.existsSync(path.join(dir, '例行', untouched.file)), true);
    assert.equal(result.days.find(day => day.date === '2026-12-22').tasks.some(task => task.routineId === master.id), false);
    await rejectsCode(store.deleteRoutine({ id: 'not-a-routine' }), 'task-not-found');
    await rejectsCode(store.deleteRoutine({}), 'bad-request');
  } finally { clean(dir); }
});
test('deleteCase removes the case note and returns a snapshot without it', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const target = before.cases.find(item => item.id === '新投保-張先生-儲蓄險');
    const result = await store.deleteCase({ id: target.id });
    assert.equal(fs.existsSync(path.join(dir, '案件', target.id + '.md')), false);
    assert.equal(result.cases.some(item => item.id === target.id), false);
    assert.equal(result.cases.length, before.cases.length - 1);
    assert.equal(result.customers.find(customer => customer.name === '張先生').caseIds.includes(target.id), false);
    assert.equal(result.customers.length, before.customers.length);
    await rejectsCode(store.deleteCase({ id: target.id }), 'case-not-found');
    await rejectsCode(store.deleteCase({ id: '不存在' }), 'case-not-found');
  } finally { clean(dir); }
});

test('deleteCustomer removes only the customer note and keeps cases intact', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const target = before.customers.find(customer => customer.name === '王先生');
    const linkedCase = before.cases.find(item => item.customer === '王先生');
    assert.ok(linkedCase);
    const result = await store.deleteCustomer({ id: target.id });
    assert.equal(fs.existsSync(path.join(dir, '客戶', target.id + '.md')), false);
    assert.equal(result.customers.some(customer => customer.id === target.id), false);
    assert.equal(result.customers.length, before.customers.length - 1);
    assert.equal(result.cases.length, before.cases.length);
    assert.equal(result.cases.find(item => item.id === linkedCase.id).customer, '王先生');
    assert.equal(fs.existsSync(path.join(dir, '案件', linkedCase.id + '.md')), true);
    await rejectsCode(store.deleteCustomer({ id: target.id }), 'customer-not-found');
    await rejectsCode(store.deleteCustomer({ id: '不存在' }), 'customer-not-found');
  } finally { clean(dir); }
});

test('deleteCaseEvent removes an active primary event and recomputes the next step', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({ customer: '陳小姐', title: '事件測試', next: '第一步', due: '2026-12-24' });
    const id = created.cases.find(item => item.title === '事件測試').id;
    const file = path.join(dir, '案件', id + '.md');
    let snapshot = await store.addCaseEvent({ id, next: '提前處理', due: '2026-12-22', note: '先做這個' });
    let current = snapshot.cases.find(item => item.id === id);
    const early = current.events.find(event => event.next === '提前處理');
    assert.equal(current.next, '提前處理');
    assert.equal(current.due, '2026-12-22');
    assert.equal(current.history[0].eventId, early.id);
    let markdown = fs.readFileSync(file, 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 1);

    snapshot = await store.deleteCaseEvent({ id, eventId: early.id });
    current = snapshot.cases.find(item => item.id === id);
    assert.equal(current.events.length, 1);
    assert.equal(current.events[0].next, '第一步');
    assert.equal(current.next, '第一步');
    assert.equal(current.due, '2026-12-24');
    assert.equal(current.completed, false);
    assert.equal(current.history.length, 1);
    assert.equal(current.history[0].title, '建立案件');
    markdown = fs.readFileSync(file, 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 0);
    assert.doesNotMatch(markdown, /提前處理|先做這個/);
    assert.match(markdown, /^下一步: "第一步"$/m);
    assert.match(markdown, /^due: 2026-12-24$/m);
    assert.match(markdown, /> \*\*第一步\*\*　·　到期日：2026-12-24/);
    assert.doesNotMatch(markdown, /> \[!success\]/);
  } finally { clean(dir); }
});

test('deleteCaseEvent removes linked progress records and keeps the completed callout when only completed events remain', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({ customer: '陳小姐', title: '事件測試', next: '第一步', due: '2026-12-24' });
    const id = created.cases.find(item => item.title === '事件測試').id;
    const file = path.join(dir, '案件', id + '.md');
    let snapshot = await store.addCaseEvent({ id, next: '提前處理', due: '2026-12-22', note: '先做這個' });
    let current = snapshot.cases.find(item => item.id === id);
    const early = current.events.find(event => event.next === '提前處理');
    const first = current.events.find(event => event.next === '第一步');
    snapshot = await store.completeCase({ id, eventId: early.id });
    current = snapshot.cases.find(item => item.id === id);
    assert.equal(current.events.find(event => event.id === early.id).completed, true);
    assert.equal(current.next, '第一步');
    let markdown = fs.readFileSync(file, 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 2);

    // Removing the active event leaves the completed event, so the completed callout returns.
    snapshot = await store.deleteCaseEvent({ id, eventId: first.id });
    current = snapshot.cases.find(item => item.id === id);
    assert.equal(current.events.length, 1);
    assert.equal(current.events[0].id, early.id);
    assert.equal(current.next, '—');
    assert.equal(current.due, '2026-12-22');
    assert.equal(current.completed, true);
    assert.equal(current.history.length, 3);
    markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /> \[!success\] 本次活動已完成/);
    assert.match(markdown, /> 2026-12-22 完成本次下一步，尚未安排下一次時間點。/);
    assert.doesNotMatch(markdown, /> \[!info\] 下一步/);
    assert.match(markdown, /^下一步: "—"$/m);
    assert.match(markdown, /^due: 2026-12-22$/m);
    assert.match(markdown, /^completed: ".+"$/m);

    // Deleting the completed event also removes both its linked history records.
    snapshot = await store.deleteCaseEvent({ id, eventId: early.id });
    current = snapshot.cases.find(item => item.id === id);
    assert.deepEqual(current.events, []);
    assert.equal(current.history.length, 1);
    assert.equal(current.history[0].title, '建立案件');
    assert.equal(current.completed, false);
    markdown = fs.readFileSync(file, 'utf8');
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 0);
    assert.doesNotMatch(markdown, /提前處理/);
    assert.doesNotMatch(markdown, /完成本次活動/);
    assert.match(markdown, /> \[!info\] 下一步\n> 尚未安排下一步。\n> 可從案件視窗選擇「輸入下一步」。/);
  } finally { clean(dir); }
});

test('deleteCaseEvent deleting the only completed event clears events and shows the neutral callout', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({ customer: '陳小姐', title: '事件測試', next: '第一步', due: '2026-12-24' });
    const id = created.cases.find(item => item.title === '事件測試').id;
    const file = path.join(dir, '案件', id + '.md');
    const event = created.cases.find(item => item.id === id).events[0];
    let snapshot = await store.completeCase({ id, eventId: event.id });
    assert.equal(snapshot.cases.find(item => item.id === id).events[0].completed, true);

    snapshot = await store.deleteCaseEvent({ id, eventId: event.id });
    const current = snapshot.cases.find(item => item.id === id);
    assert.deepEqual(current.events, []);
    assert.equal(current.next, '—');
    assert.equal(current.due, null);
    assert.equal(current.completed, false);
    assert.equal(current.history.length, 1);
    assert.equal(current.history[0].title, '建立案件');
    const markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /^下一步: "—"$/m);
    assert.doesNotMatch(markdown, /^events:/m);
    assert.doesNotMatch(markdown, /^due:/m);
    assert.doesNotMatch(markdown, /^completed:/m);
    assert.doesNotMatch(markdown, /^allDay:/m);
    assert.doesNotMatch(markdown, /^startTime:/m);
    assert.doesNotMatch(markdown, /^endTime:/m);
    assert.doesNotMatch(markdown, /<!-- lv-event:/);
    assert.match(markdown, /> \[!info\] 下一步\n> 尚未安排下一步。\n> 可從案件視窗選擇「輸入下一步」。/);
    assert.doesNotMatch(markdown, /> \[!success\] 本次活動已完成/);
    assert.doesNotMatch(markdown, /完成本次活動/);
  } finally { clean(dir); }
});

test('deleteCaseEvent validates input, missing events and closed cases', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-陳小姐-醫療險';
    const closedId = '理賠-林太太-住院醫療';
    const file = path.join(dir, '案件', id + '.md');
    const before = fs.readFileSync(file, 'utf8');
    await rejectsCode(store.deleteCaseEvent({ id }), 'bad-request');
    await rejectsCode(store.deleteCaseEvent({ id, eventId: '' }), 'bad-request');
    await rejectsCode(store.deleteCaseEvent({ id, eventId: 42 }), 'bad-request');
    await rejectsCode(store.deleteCaseEvent({ id, eventId: 'missing-event' }), 'event-not-found');
    await rejectsCode(store.deleteCaseEvent({ id: '不存在', eventId: 'missing-event' }), 'case-not-found');
    await rejectsCode(store.deleteCaseEvent({ id: closedId, eventId: 'legacy' }), 'case-closed');
    assert.equal(fs.readFileSync(file, 'utf8'), before);
    assert.equal(store.snapshot().cases.find(item => item.id === closedId).closed, true);
  } finally { clean(dir); }
});

test('case tags are written to 標籤 frontmatter and edited through updateCaseMeta', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCase({
      customer: '陳小姐', title: '標籤測試一', next: '準備建議書', due: '2026-12-30',
      tag: '  重大   理賠  ',
    });
    const first = snapshot.cases.find(item => item.title === '標籤測試一');
    assert.ok(first);
    assert.equal(first.tag, '重大 理賠');
    let markdown = fs.readFileSync(path.join(dir, '案件', first.id + '.md'), 'utf8');
    assert.match(markdown, /^標籤: "重大 理賠"$/m);

    snapshot = await store.createCase({ customer: '陳小姐', title: '標籤測試二', next: '追蹤', due: '2026-12-30' });
    const blank = snapshot.cases.find(item => item.title === '標籤測試二');
    assert.equal(blank.tag, '');
    markdown = fs.readFileSync(path.join(dir, '案件', blank.id + '.md'), 'utf8');
    assert.match(markdown, /^標籤: ""$/m);

    snapshot = await store.createCase({ customer: '陳小姐', title: '標籤測試三', next: '追蹤', due: '2026-12-30', 標籤: 'VIP' });
    const chinese = snapshot.cases.find(item => item.title === '標籤測試三');
    assert.equal(chinese.tag, 'VIP');

    snapshot = await store.updateCaseMeta({ id: first.id, tag: '  優先   處理  ' });
    assert.equal(snapshot.cases.find(item => item.id === first.id).tag, '優先 處理');
    markdown = fs.readFileSync(path.join(dir, '案件', first.id + '.md'), 'utf8');
    assert.match(markdown, /^標籤: "優先 處理"$/m);
    assert.match(markdown, /^title: "標籤測試一"$/m);
    assert.equal(snapshot.cases.find(item => item.id === first.id).customer, '陳小姐');

    snapshot = await store.updateCaseMeta({ id: first.id, 標籤: '中文標籤' });
    assert.equal(snapshot.cases.find(item => item.id === first.id).tag, '中文標籤');
    snapshot = await store.updateCaseMeta({ id: first.id, title: '標籤測試一（改名）' });
    assert.equal(snapshot.cases.find(item => item.id === first.id).tag, '中文標籤');
    snapshot = await store.updateCaseMeta({ id: first.id, tag: '   ' });
    assert.equal(snapshot.cases.find(item => item.id === first.id).tag, '');
    markdown = fs.readFileSync(path.join(dir, '案件', first.id + '.md'), 'utf8');
    assert.match(markdown, /^標籤: ""$/m);

    const beforeTooLong = fs.readFileSync(path.join(dir, '案件', blank.id + '.md'), 'utf8');
    await rejectsCode(store.createCase({ customer: '陳小姐', title: '標籤過長', next: '追蹤', due: '2026-12-30', tag: 'x'.repeat(41) }), 'tag-too-long');
    await rejectsCode(store.updateCaseMeta({ id: blank.id, tag: 'x'.repeat(41) }), 'tag-too-long');
    assert.equal(fs.readFileSync(path.join(dir, '案件', blank.id + '.md'), 'utf8'), beforeTooLong);
    assert.equal(store.snapshot().cases.some(item => item.title === '標籤過長'), false);
  } finally { clean(dir); }
});

test('customer tags are stored as a 標籤 JSON array and accept tags/tag/標籤 aliases', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    // Isolate from demo sample tags: reset 王先生's 標籤 to empty.
    const wangFileForTags = path.join(dir, '客戶', '王先生.md');
    fs.writeFileSync(wangFileForTags, fs.readFileSync(wangFileForTags, 'utf8').replace(/^標籤:.*$/m, '標籤: []'), 'utf8');

    // Default: no tags -> empty array and inline JSON array in frontmatter.
    let snapshot = await store.createCustomer({ name: '標籤客戶一', phone: '0912-000-111' });
    let customer = snapshot.customers.find(item => item.name === '標籤客戶一');
    assert.ok(customer);
    assert.deepEqual(customer.tags, []);
    assert.equal(customer.tag, undefined);
    assert.deepEqual(customer.visits, []);
    let markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶一.md'), 'utf8');
    assert.match(markdown, /^標籤: \[\]$/m);
    assert.match(markdown, /## 拜訪紀錄\n\n## 關聯案件/);

    // `tags` array: trim each entry, drop empty ones and dedupe while preserving order.
    snapshot = await store.createCustomer({ name: '標籤客戶二', tags: [' 家族 ', '醫療', '家族', ''] });
    customer = snapshot.customers.find(item => item.name === '標籤客戶二');
    assert.deepEqual(customer.tags, ['家族', '醫療']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶二.md'), 'utf8');
    assert.match(markdown, /^標籤: \["家族","醫療"\]$/m);

    // Legacy single `tag` string becomes a one-element array.
    snapshot = await store.createCustomer({ name: '標籤客戶三', tag: '  VIP 客戶  ' });
    customer = snapshot.customers.find(item => item.name === '標籤客戶三');
    assert.deepEqual(customer.tags, ['VIP 客戶']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶三.md'), 'utf8');
    assert.match(markdown, /^標籤: \["VIP 客戶"\]$/m);

    // Chinese alias accepts an array too.
    snapshot = await store.createCustomer({ name: '標籤客戶四', 標籤: ['中文', ' 標籤 ', '中文'] });
    customer = snapshot.customers.find(item => item.name === '標籤客戶四');
    assert.deepEqual(customer.tags, ['中文', '標籤']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \["中文","標籤"\]$/m);
    const taggedId = customer.id;

    // `tags` replaces the whole list.
    snapshot = await store.updateCustomer({ id: taggedId, tags: ['新一', '新二'] });
    customer = snapshot.customers.find(item => item.name === '標籤客戶四');
    assert.deepEqual(customer.tags, ['新一', '新二']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \["新一","新二"\]$/m);

    // A single `tag` string normalizes to a one-element array.
    snapshot = await store.updateCustomer({ id: taggedId, tag: '  單一標籤  ' });
    customer = snapshot.customers.find(item => item.name === '標籤客戶四');
    assert.deepEqual(customer.tags, ['單一標籤']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \["單一標籤"\]$/m);

    // Chinese `標籤` alias supports arrays and strings.
    snapshot = await store.updateCustomer({ id: taggedId, 標籤: ['甲', '乙'] });
    assert.deepEqual(snapshot.customers.find(item => item.name === '標籤客戶四').tags, ['甲', '乙']);
    snapshot = await store.updateCustomer({ id: taggedId, 標籤: ' 中文單一 ' });
    customer = snapshot.customers.find(item => item.name === '標籤客戶四');
    assert.deepEqual(customer.tags, ['中文單一']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \["中文單一"\]$/m);

    // An update without any tag field preserves the existing tags.
    snapshot = await store.updateCustomer({ id: taggedId, phone: '0912-000-222' });
    customer = snapshot.customers.find(item => item.name === '標籤客戶四');
    assert.equal(customer.phone, '0912-000-222');
    assert.deepEqual(customer.tags, ['中文單一']);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \["中文單一"\]$/m);

    // Empty `tags` or an empty string clear the list.
    snapshot = await store.updateCustomer({ id: taggedId, tags: [] });
    assert.deepEqual(snapshot.customers.find(item => item.name === '標籤客戶四').tags, []);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \[\]$/m);
    snapshot = await store.updateCustomer({ id: taggedId, tags: ['甲'] });
    snapshot = await store.updateCustomer({ id: taggedId, tag: '' });
    assert.deepEqual(snapshot.customers.find(item => item.name === '標籤客戶四').tags, []);
    markdown = fs.readFileSync(path.join(dir, '客戶', '標籤客戶四.md'), 'utf8');
    assert.match(markdown, /^標籤: \[\]$/m);

    // Demo customers with a blank legacy 標籤 parse as [] and stay [] after other updates.
    const wang = snapshot.customers.find(item => item.name === '王先生');
    assert.deepEqual(wang.tags, []);
    snapshot = await store.updateCustomer({ id: wang.id, phone: wang.phone });
    assert.deepEqual(snapshot.customers.find(item => item.name === '王先生').tags, []);

    // Too-long tags are rejected on create and update without touching files.
    const beforeTooLong = fs.readFileSync(path.join(dir, '客戶', '標籤客戶一.md'), 'utf8');
    const wangBeforeTooLong = fs.readFileSync(path.join(dir, '客戶', '王先生.md'), 'utf8');
    await rejectsCode(store.createCustomer({ name: '標籤客戶五', tags: ['ok', 'x'.repeat(41)] }), 'tag-too-long');
    await rejectsCode(store.createCustomer({ name: '標籤客戶五', tag: 'x'.repeat(41) }), 'tag-too-long');
    await rejectsCode(store.updateCustomer({ id: taggedId, tags: ['x'.repeat(41)] }), 'tag-too-long');
    await rejectsCode(store.updateCustomer({ id: wang.id, 標籤: ['ok', 'x'.repeat(41)] }), 'tag-too-long');
    assert.equal(fs.existsSync(path.join(dir, '客戶', '標籤客戶五.md')), false);
    assert.equal(fs.readFileSync(path.join(dir, '客戶', '標籤客戶一.md'), 'utf8'), beforeTooLong);
    assert.equal(fs.readFileSync(path.join(dir, '客戶', '王先生.md'), 'utf8'), wangBeforeTooLong);
    assert.deepEqual(store.snapshot().customers.find(item => item.name === '標籤客戶四').tags, []);
  } finally { clean(dir); }
});

test('customer 標籤 parsing handles legacy text, inline JSON and invalid JSON-ish strings', async () => {
  const dir = makeCopy();
  try {
    const customersDir = path.join(dir, '客戶');
    const rawNote = (name, tagLine) => [
      '---',
      '姓名: ' + JSON.stringify(name),
      '電話: "0912-000-000"',
      'Email: ""',
      '狀態: "C"',
      tagLine,
      '---',
      '',
      '# ' + name,
      '',
      '## 備註',
      '',
      '## 拜訪紀錄',
      '',
      '## 關聯案件',
      '![[客戶案件.base#客戶案件]]',
      '',
    ].join('\n');
    fs.writeFileSync(path.join(customersDir, '舊式客戶.md'), rawNote('舊式客戶', '標籤: "VIP"'), 'utf8');
    fs.writeFileSync(path.join(customersDir, 'JSON客戶.md'), rawNote('JSON客戶', '標籤: ["家族", "醫療"]'), 'utf8');
    fs.writeFileSync(path.join(customersDir, '空白客戶.md'), rawNote('空白客戶', '標籤: ""'), 'utf8');
    fs.writeFileSync(path.join(customersDir, '破損客戶.md'), rawNote('破損客戶', '標籤: "[未完成"'), 'utf8');
    fs.writeFileSync(path.join(customersDir, '重複客戶.md'), rawNote('重複客戶', '標籤: [" 家族 ", "醫療", "家族", ""]'), 'utf8');

    const store = makeStore(dir);
    const snapshot = store.snapshot();
    const byName = name => snapshot.customers.find(item => item.name === name);
    assert.deepEqual(byName('舊式客戶').tags, ['VIP']);
    assert.equal(byName('舊式客戶').tag, undefined);
    assert.deepEqual(byName('JSON客戶').tags, ['家族', '醫療']);
    assert.deepEqual(byName('空白客戶').tags, []);
    assert.deepEqual(byName('破損客戶').tags, ['[未完成']);
    assert.deepEqual(byName('重複客戶').tags, ['家族', '醫療']);

    // Updating a legacy note without a tag field keeps its tags and rewrites them as an array.
    const result = await store.updateCustomer({ id: '舊式客戶', phone: '0912-000-999' });
    assert.deepEqual(result.customers.find(item => item.name === '舊式客戶').tags, ['VIP']);
    assert.match(fs.readFileSync(path.join(customersDir, '舊式客戶.md'), 'utf8'), /^標籤: \["VIP"\]$/m);
  } finally { clean(dir); }
});

test('customer visits are prepended to 拜訪紀錄 and parsed into the snapshot', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const wangFile = path.join(dir, '客戶', '王先生.md');
    // Isolate from the demo dummy visits: clear 王先生's visit section first.
    fs.writeFileSync(wangFile, fs.readFileSync(wangFile, 'utf8').replace(/\r\n?/g, '\n').replace(/(## 拜訪紀錄\n)[\s\S]*?(?=## 關聯案件)/, '$1\n'), 'utf8');
    const before = store.snapshot();
    const wangBefore = before.customers.find(item => item.name === '王先生');
    assert.deepEqual(wangBefore.visits, []);
    const caseHistoryBefore = before.cases.find(item => item.id === '理賠-王先生-意外骨折').history;
    // Simulate a legacy note without the section (demo notes ship an empty 拜訪紀錄 section).
    const legacy = fs.readFileSync(wangFile, 'utf8').replace(/\n## 拜訪紀錄\s*\n(?=## 關聯案件)/, '\n');
    fs.writeFileSync(wangFile, legacy, 'utf8');
    const existing = fs.readFileSync(wangFile, 'utf8');
    assert.doesNotMatch(existing, /## 拜訪紀錄/);

    let snapshot = await store.addCustomerVisit({
      id: '王先生',
      date: ' 2026-12-26 ',
      title: ' 首次   拜訪 ',
      note: '- 說明需求\n* 下次帶建議書\n\n  - 第三點  \n',
    });
    let wang = snapshot.customers.find(item => item.name === '王先生');
    assert.equal(wang.visits.length, 1);
    assert.match(wang.visits[0].id, /^visit-/);
    assert.equal(wang.visits[0].date, '2026-12-26');
    assert.equal(wang.visits[0].title, '首次 拜訪');
    assert.deepEqual(wang.visits[0].bullets, ['說明需求', '下次帶建議書', '第三點']);
    assert.equal(wang.visits[0].allDay, true);
    assert.equal(wang.visits[0].startTime, '');
    assert.equal(wang.visits[0].endTime, '');
    assert.equal(wang.visits[0].binding, 'customer');
    const firstVisitId = wang.visits[0].id;
    let markdown = fs.readFileSync(wangFile, 'utf8');
    assert.ok(markdown.indexOf('## 拜訪紀錄') < markdown.indexOf('## 關聯案件'));
    assert.match(markdown, /## 備註\n\n## 拜訪紀錄\n\n### 2026-12-26｜首次 拜訪\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 說明需求\n- 下次帶建議書\n- 第三點\n\n## 關聯案件\n!\[\[客戶案件\.base#客戶案件\]\]/);
    assert.deepEqual(snapshot.cases.find(item => item.id === '理賠-王先生-意外骨折').history, caseHistoryBefore);

    snapshot = await store.addCustomerVisit({ id: '王先生', date: '2026-12-28', 主題: '第二次拜訪', note: '* 簽約\n- 收保費' });
    wang = snapshot.customers.find(item => item.name === '王先生');
    assert.equal(wang.visits.length, 2);
    assert.equal(wang.visits[0].date, '2026-12-28');
    assert.equal(wang.visits[0].title, '第二次拜訪');
    assert.deepEqual(wang.visits[0].bullets, ['簽約', '收保費']);
    assert.equal(wang.visits[1].id, firstVisitId);
    assert.equal(wang.visits[1].date, '2026-12-26');
    assert.equal(wang.visits[1].title, '首次 拜訪');
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /## 拜訪紀錄\n\n### 2026-12-28｜第二次拜訪\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 簽約\n- 收保費\n\n### 2026-12-26｜首次 拜訪\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 說明需求/);
    assert.deepEqual(snapshot.cases.find(item => item.id === '理賠-王先生-意外骨折').history, caseHistoryBefore);
  } finally { clean(dir); }
});

test('new customers start with an empty 拜訪紀錄 section that visits fill in', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCustomer({ name: '拜訪測試客戶', phone: '0912-000-333' });
    const customer = snapshot.customers.find(item => item.name === '拜訪測試客戶');
    assert.ok(customer);
    assert.deepEqual(customer.visits, []);
    const file = path.join(dir, '客戶', '拜訪測試客戶.md');
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /## 拜訪紀錄\n\n## 關聯案件/);
    assert.match(markdown, /^關係: \[\]$/m);
    assert.ok(markdown.indexOf('## 拜訪紀錄') < markdown.indexOf('## 關聯案件'));

    snapshot = await store.addCustomerVisit({ id: customer.id, date: '2026-12-27', title: '電話關懷' });
    const visited = snapshot.customers.find(item => item.id === customer.id);
    assert.equal(visited.visits.length, 1);
    assert.equal(visited.visits[0].date, '2026-12-27');
    assert.equal(visited.visits[0].title, '電話關懷');
    assert.deepEqual(visited.visits[0].bullets, []);
    assert.match(visited.visits[0].id, /^visit-/);
    markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /## 拜訪紀錄\n\n### 2026-12-27｜電話關懷\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n\n## 關聯案件/);

    // A hand-written customer note without 關聯案件 gets the section appended.
    const bareFile = path.join(dir, '客戶', '純備註客戶.md');
    fs.writeFileSync(bareFile, '---\n姓名: "純備註客戶"\n---\n\n# 純備註客戶\n\n## 備註\n\n朋友介紹\n', 'utf8');
    snapshot = await store.addCustomerVisit({ id: '純備註客戶', date: '2026-12-29', title: '初次見面', note: '- 自我介紹' });
    const bare = snapshot.customers.find(item => item.name === '純備註客戶');
    assert.deepEqual(bare.tags, []);
    assert.deepEqual(bare.visits.map(item => [item.date, item.title, item.bullets]), [['2026-12-29', '初次見面', ['自我介紹']]]);
    markdown = fs.readFileSync(bareFile, 'utf8');
    assert.match(markdown, /朋友介紹\n\n## 拜訪紀錄\n\n### 2026-12-29｜初次見面\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 自我介紹\n$/);
  } finally { clean(dir); }
});

test('addCustomerVisit validates customer, date, title and note without touching the note', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const file = path.join(dir, '客戶', '王先生.md');
    // Isolate from the demo dummy visits: clear 王先生's visit section first.
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n').replace(/(## 拜訪紀錄\n)[\s\S]*?(?=## 關聯案件)/, '$1\n'), 'utf8');
    const before = fs.readFileSync(file, 'utf8');
    await rejectsCode(store.addCustomerVisit({ id: '不存在', date: '2026-12-26', title: '拜訪' }), 'customer-not-found');
    await rejectsCode(store.addCustomerVisit({ date: '2026-12-26', title: '拜訪' }), 'customer-not-found');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-13-40', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-02-30', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-26' }), 'title-required');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-26', title: '   ' }), 'title-required');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-26', 主題: '  ' }), 'title-required');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-26', title: 'x'.repeat(161) }), 'title-too-long');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-26', title: '拜訪', note: 'x'.repeat(2001) }), 'note-too-long');
    assert.equal(fs.readFileSync(file, 'utf8'), before);
    assert.deepEqual(store.snapshot().customers.find(item => item.name === '王先生').visits, []);
  } finally { clean(dir); }
});

test('customer visits can be updated and deleted in place', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const wangFile = path.join(dir, '客戶', '王先生.md');
    // Isolate from the demo dummy visits: clear 王先生's visit section first.
    fs.writeFileSync(wangFile, fs.readFileSync(wangFile, 'utf8').replace(/\r\n?/g, '\n').replace(/(## 拜訪紀錄\n)[\s\S]*?(?=## 關聯案件)/, '$1\n'), 'utf8');
    const before = store.snapshot();
    const chenFile = path.join(dir, '客戶', '陳小姐.md');
    const chenBefore = fs.readFileSync(chenFile, 'utf8');
    const otherVisitsBefore = before.customers.find(item => item.name === '陳小姐').visits;
    const casesBefore = before.cases.map(item => [item.id, item.events, item.history, item.next, item.due]);

    let snapshot = await store.addCustomerVisit({ id: '王先生', date: '2026-12-26', title: '首次拜訪', note: '- 說明需求\n- 下次帶建議書' });
    snapshot = await store.addCustomerVisit({ id: '王先生', date: '2026-12-28', title: '第二次拜訪', note: '* 簽約\n- 收保費' });
    let wang = snapshot.customers.find(item => item.name === '王先生');
    assert.deepEqual(wang.visits.map(item => [item.date, item.title, item.bullets]), [
      ['2026-12-28', '第二次拜訪', ['簽約', '收保費']],
      ['2026-12-26', '首次拜訪', ['說明需求', '下次帶建議書']],
    ]);
    const newest = wang.visits[0];
    const oldest = wang.visits[1];

    snapshot = await store.updateCustomerVisit({
      id: '王先生',
      visitId: newest.id,
      date: '2026-12-29',
      title: '  第二次  拜訪（更新） ',
      note: '- 簽約\n* 收保費\n\n  - 追加：保單健檢  ',
    });
    wang = snapshot.customers.find(item => item.name === '王先生');
    assert.equal(wang.visits.length, 2);
    assert.equal(wang.visits[0].date, '2026-12-29');
    assert.equal(wang.visits[0].title, '第二次 拜訪（更新）');
    assert.deepEqual(wang.visits[0].bullets, ['簽約', '收保費', '追加：保單健檢']);
    assert.match(wang.visits[0].id, /^visit-/);
    assert.deepEqual(wang.visits[1], oldest);
    let markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /## 拜訪紀錄\n\n### 2026-12-29｜第二次 拜訪（更新）\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 簽約\n- 收保費\n- 追加：保單健檢\n\n### 2026-12-26｜首次拜訪\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 說明需求\n- 下次帶建議書\n\n## 關聯案件\n!\[\[客戶案件\.base#客戶案件\]\]/);

    const updatedVisit = wang.visits[0];
    const unchangedMarkdown = markdown;
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: 'visit-missing', date: '2026-12-29', title: '拜訪' }), 'visit-not-found');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', date: '2026-12-29', title: '拜訪' }), 'bad-request');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: updatedVisit.id, date: '', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: updatedVisit.id, date: '2026-02-30', title: '拜訪' }), 'date-invalid');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: updatedVisit.id, date: '2026-12-29', title: '   ' }), 'title-required');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: updatedVisit.id, date: '2026-12-29', title: 'x'.repeat(161) }), 'title-too-long');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: updatedVisit.id, date: '2026-12-29', title: '拜訪', note: 'x'.repeat(2001) }), 'note-too-long');
    await rejectsCode(store.updateCustomerVisit({ id: '不存在', visitId: updatedVisit.id, date: '2026-12-29', title: '拜訪' }), 'customer-not-found');
    await rejectsCode(store.deleteCustomerVisit({ id: '王先生', visitId: 'visit-missing' }), 'visit-not-found');
    await rejectsCode(store.deleteCustomerVisit({ id: '王先生' }), 'bad-request');
    await rejectsCode(store.deleteCustomerVisit({ id: '不存在', visitId: updatedVisit.id }), 'customer-not-found');
    assert.equal(fs.readFileSync(wangFile, 'utf8'), unchangedMarkdown);

    snapshot = await store.deleteCustomerVisit({ id: '王先生', visitId: oldest.id });
    wang = snapshot.customers.find(item => item.name === '王先生');
    assert.deepEqual(wang.visits, [updatedVisit]);
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /## 拜訪紀錄\n\n### 2026-12-29｜第二次 拜訪（更新）\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:true binding:customer -->\n- 簽約\n- 收保費\n- 追加：保單健檢\n\n## 關聯案件\n!\[\[客戶案件\.base#客戶案件\]\]/);
    assert.doesNotMatch(markdown, /首次拜訪/);

    snapshot = await store.deleteCustomerVisit({ id: '王先生', visitId: updatedVisit.id });
    wang = snapshot.customers.find(item => item.name === '王先生');
    assert.deepEqual(wang.visits, []);
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /## 備註\n\n## 拜訪紀錄\n\n## 關聯案件\n!\[\[客戶案件\.base#客戶案件\]\]/);
    assert.doesNotMatch(markdown, /### /);
    await rejectsCode(store.deleteCustomerVisit({ id: '王先生', visitId: updatedVisit.id }), 'visit-not-found');

    const after = store.snapshot();
    assert.equal(fs.readFileSync(chenFile, 'utf8'), chenBefore);
    assert.deepEqual(after.customers.find(item => item.name === '陳小姐').visits, otherVisitsBefore);
    assert.deepEqual(after.cases.map(item => [item.id, item.events, item.history, item.next, item.due]), casesBefore);
    assert.equal(after.customers.find(item => item.name === '王先生').name, '王先生');
    assert.deepEqual(after.customers.find(item => item.name === '王先生').caseIds, ['理賠-王先生-意外骨折']);
  } finally { clean(dir); }
});

test('deleteHistoryRecord removes a plain progress record and keeps events, callout and other records', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    // A demo case with only plain, non-event progress records: delete a middle record in place.
    const demoId = '理賠-郭先生-門診手術';
    const demoFile = path.join(dir, '案件', demoId + '.md');
    const demoBefore = store.snapshot().cases.find(item => item.id === demoId);
    const middle = demoBefore.history.find(record => record.title === '送出理賠');
    assert.ok(middle);
    assert.equal(middle.eventId, '');
    const markdownBefore = fs.readFileSync(demoFile, 'utf8').replace(/\r\n?/g, '\n');
    const prefixBefore = markdownBefore.slice(0, markdownBefore.indexOf('## 進度紀錄'));
    let snapshot = await store.deleteHistoryRecord({ id: demoId, recordId: middle.id });
    let updated = snapshot.cases.find(item => item.id === demoId);
    assert.equal(updated.history.length, demoBefore.history.length - 1);
    assert.ok(!updated.history.some(record => record.id === middle.id));
    assert.deepEqual(updated.history, demoBefore.history.filter(record => record.id !== middle.id));
    let markdown = fs.readFileSync(demoFile, 'utf8');
    assert.equal(markdown.slice(0, markdown.indexOf('## 進度紀錄')), prefixBefore);
    assert.doesNotMatch(markdown, /送出理賠/);
    assert.doesNotMatch(markdown, /DEMO-R-1031/);
    assert.match(markdown, /### 2026-12-21｜保險公司通知補件\n- 收據為影本，需補正本與手術明細\n- 已通知郭先生，約 12\/22 前寄回或送交理賠部\n\n### 2026-12-15｜收到客戶資料\n/);
    assert.match(markdown, /### 2026-12-14｜客戶通知\n/);
    await rejectsCode(store.deleteHistoryRecord({ id: demoId, recordId: middle.id }), 'record-not-found');
    await rejectsCode(store.deleteHistoryRecord({ id: demoId }), 'bad-request');
    await rejectsCode(store.deleteHistoryRecord({ id: demoId, recordId: '   ' }), 'bad-request');
    await rejectsCode(store.deleteHistoryRecord({ id: '不存在', recordId: middle.id }), 'case-not-found');

    // A newly created case carries a linked event record and a plain 建立案件 record; deleting the plain one keeps events and the linked record.
    snapshot = await store.createCase({ customer: '陳小姐', title: '刪除進度測試', next: '第一步', due: '2026-12-24' });
    const createdId = snapshot.cases.find(item => item.title === '刪除進度測試').id;
    const createdFile = path.join(dir, '案件', createdId + '.md');
    snapshot = await store.addCaseEvent({ id: createdId, next: '第二步', due: '2026-12-26', note: '先做這個' });
    let current = snapshot.cases.find(item => item.id === createdId);
    const plain = current.history.find(record => record.title === '建立案件');
    const linked = current.history.find(record => record.eventId !== '');
    assert.ok(plain);
    assert.equal(plain.eventId, '');
    assert.ok(linked);
    assert.equal(linked.title, '新增下一步');
    const eventsBefore = current.events;
    const nextBefore = current.next;
    const dueBefore = current.due;
    assert.equal(eventsBefore.length, 2);

    snapshot = await store.deleteHistoryRecord({ id: createdId, recordId: plain.id });
    current = snapshot.cases.find(item => item.id === createdId);
    assert.equal(current.history.length, 1);
    assert.deepEqual(current.history[0], linked);
    assert.deepEqual(current.events, eventsBefore);
    assert.equal(current.next, nextBefore);
    assert.equal(current.due, dueBefore);
    markdown = fs.readFileSync(createdFile, 'utf8');
    assert.doesNotMatch(markdown, /建立案件/);
    assert.match(markdown, /^events:/m);
    assert.equal((markdown.match(/<!-- lv-event:/g) || []).length, 1);
    assert.match(markdown, /> \*\*第一步\*\*　·　到期日：2026-12-24/);
    assert.match(markdown, /### 2026-12-22｜新增下一步\n<!-- lv-event:ev-[a-z0-9-]+ -->\n- 先做這個\n- 下一步：第二步（2026-12-26）\n$/);
    await rejectsCode(store.deleteHistoryRecord({ id: createdId, recordId: plain.id }), 'record-not-found');

    // Closed cases refuse deletion and failed calls leave the note untouched.
    const closedRecord = store.snapshot().cases.find(item => item.id === '理賠-林太太-住院醫療').history[0];
    await rejectsCode(store.deleteHistoryRecord({ id: '理賠-林太太-住院醫療', recordId: closedRecord.id }), 'case-closed');
    await rejectsCode(store.deleteHistoryRecord({ id: createdId }), 'bad-request');
    assert.equal(fs.readFileSync(createdFile, 'utf8'), markdown);
  } finally { clean(dir); }
});

test('deleteTag removes one tag from cases and customers and rejects unknown or empty tags', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    await store.createCase({ customer: '陳小姐', title: '刪除標籤案件甲', next: '追蹤', due: '2026-12-30', tag: '舊標籤' });
    await store.createCase({ customer: '陳小姐', title: '刪除標籤案件乙', next: '追蹤', due: '2026-12-30', tag: '保留標籤' });
    await store.createCustomer({ name: '刪除標籤客戶甲', tags: ['舊標籤', '保留標籤'] });
    await store.createCustomer({ name: '刪除標籤客戶乙', tags: ['舊標籤'] });
    let snapshot = store.snapshot();
    const oldCase = snapshot.cases.find(item => item.title === '刪除標籤案件甲');
    const keepCase = snapshot.cases.find(item => item.title === '刪除標籤案件乙');
    const mixedCustomer = snapshot.customers.find(item => item.name === '刪除標籤客戶甲');
    const oldOnlyCustomer = snapshot.customers.find(item => item.name === '刪除標籤客戶乙');
    assert.ok(oldCase && keepCase && mixedCustomer && oldOnlyCustomer);
    assert.equal(oldCase.tag, '舊標籤');
    assert.equal(keepCase.tag, '保留標籤');
    assert.deepEqual(mixedCustomer.tags, ['舊標籤', '保留標籤']);
    assert.deepEqual(oldOnlyCustomer.tags, ['舊標籤']);
    // Store the only-old customer with the legacy single-string 標籤 form.
    const oldOnlyFile = path.join(dir, '客戶', oldOnlyCustomer.id + '.md');
    fs.writeFileSync(oldOnlyFile, fs.readFileSync(oldOnlyFile, 'utf8').replace(/^標籤: .*$/m, '標籤: "舊標籤"'), 'utf8');
    assert.deepEqual(store.snapshot().customers.find(item => item.id === oldOnlyCustomer.id).tags, ['舊標籤']);

    const readMarkdownFiles = () => {
      const files = new Map();
      const walk = current => {
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
          const full = path.join(current, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (entry.name.endsWith('.md')) files.set(path.relative(dir, full), fs.readFileSync(full, 'utf8'));
        }
      };
      walk(dir);
      return files;
    };
    const filesBefore = readMarkdownFiles();
    const routineFile = path.join(dir, '例行', '晨會.md');
    const routineBefore = fs.readFileSync(routineFile, 'utf8');
    const demoCaseFile = path.join(dir, '案件', '理賠-王先生-意外骨折.md');
    const demoCaseBefore = fs.readFileSync(demoCaseFile, 'utf8');
    const countsBefore = { cases: snapshot.cases.length, customers: snapshot.customers.length };

    snapshot = await store.deleteTag({ tag: '舊標籤' });
    assert.match(fs.readFileSync(path.join(dir, '案件', oldCase.id + '.md'), 'utf8'), /^標籤: ""$/m);
    assert.match(fs.readFileSync(path.join(dir, '案件', keepCase.id + '.md'), 'utf8'), /^標籤: "保留標籤"$/m);
    assert.match(fs.readFileSync(path.join(dir, '客戶', mixedCustomer.id + '.md'), 'utf8'), /^標籤: \["保留標籤"\]$/m);
    assert.match(fs.readFileSync(oldOnlyFile, 'utf8'), /^標籤: \[\]$/m);

    assert.equal(snapshot.cases.length, countsBefore.cases);
    assert.equal(snapshot.customers.length, countsBefore.customers);
    assert.equal(snapshot.cases.find(item => item.id === oldCase.id).tag, '');
    assert.equal(snapshot.cases.find(item => item.id === keepCase.id).tag, '保留標籤');
    assert.deepEqual(snapshot.customers.find(item => item.id === mixedCustomer.id).tags, ['保留標籤']);
    assert.deepEqual(snapshot.customers.find(item => item.id === oldOnlyCustomer.id).tags, []);
    assert.equal(snapshot.cases.find(item => item.id === '理賠-王先生-意外骨折').tag, '理賠');
    assert.deepEqual(snapshot.customers.find(item => item.name === '林太太').tags, ['理賠', '家族', '醫療']);

    const changed = new Set([
      path.join('案件', oldCase.id + '.md'),
      path.join('客戶', mixedCustomer.id + '.md'),
      path.join('客戶', oldOnlyCustomer.id + '.md'),
    ]);
    const filesAfter = readMarkdownFiles();
    assert.deepEqual([...filesAfter.keys()].sort(), [...filesBefore.keys()].sort());
    for (const [file, before] of filesBefore) {
      if (changed.has(file)) assert.notEqual(filesAfter.get(file), before, file + ' should change');
      else assert.equal(filesAfter.get(file), before, file + ' should stay unchanged');
    }
    assert.equal(fs.readFileSync(routineFile, 'utf8'), routineBefore);
    assert.equal(fs.readFileSync(demoCaseFile, 'utf8'), demoCaseBefore);

    const filesAfterDelete = readMarkdownFiles();
    await rejectsCode(store.deleteTag({ tag: '舊標籤' }), 'tag-not-found');
    await rejectsCode(store.deleteTag({ tag: '   ' }), 'tag-required');
    await rejectsCode(store.deleteTag({}), 'tag-required');
    const filesAfterRejected = readMarkdownFiles();
    assert.deepEqual([...filesAfterRejected.keys()].sort(), [...filesAfterDelete.keys()].sort());
    for (const [file, before] of filesAfterDelete) assert.equal(filesAfterRejected.get(file), before, file + ' should stay unchanged');
  } finally { clean(dir); }
});

test('customer relations are stored as wiki links and mirrored symmetrically', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const readRelation = name => fs.readFileSync(path.join(dir, '客戶', name + '.md'), 'utf8').match(/^關係: .*$/m)?.[0];
    await store.createCustomer({ name: '關係乙' });
    await store.createCustomer({ name: '關係丙' });
    await store.createCustomer({ name: '關係丁' });
    let snapshot = await store.createCustomer({
      name: '關係甲',
      relations: [' [[關係乙]] ', '[[客戶/關係丙|丙]]', '關係乙', '關係丙', '  '],
    });
    const jia = snapshot.customers.find(customer => customer.name === '關係甲');
    assert.deepEqual(jia.relations, ['關係乙', '關係丙'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
    assert.equal(readRelation('關係甲'), '關係: ["[[關係乙]]","[[關係丙]]"]');
    assert.equal(readRelation('關係乙'), '關係: ["[[關係甲]]"]');
    assert.equal(readRelation('關係丙'), '關係: ["[[關係甲]]"]');
    assert.equal(readRelation('關係丁'), '關係: []');

    // 丁 links 乙 and 丙: reciprocal links are added without touching 甲's other links.
    const ding = snapshot.customers.find(customer => customer.name === '關係丁');
    snapshot = await store.updateCustomer({ id: ding.id, relations: ['關係乙', '關係丙'] });
    assert.equal(readRelation('關係乙'), '關係: ["[[關係甲]]","[[關係丁]]"]');
    assert.equal(readRelation('關係丙'), '關係: ["[[關係甲]]","[[關係丁]]"]');
    assert.equal(readRelation('關係丁'), '關係: ["[[關係乙]]","[[關係丙]]"]');
    assert.equal(readRelation('關係甲'), '關係: ["[[關係乙]]","[[關係丙]]"]');

    // 甲 now links only 丁: 乙 and 丙 lose 甲 but keep 丁; 丁 gains 甲 and keeps 乙/丙.
    snapshot = await store.updateCustomer({ id: jia.id, relations: ['關係丁'] });
    assert.equal(readRelation('關係甲'), '關係: ["[[關係丁]]"]');
    assert.equal(readRelation('關係乙'), '關係: ["[[關係丁]]"]');
    assert.equal(readRelation('關係丙'), '關係: ["[[關係丁]]"]');
    assert.equal(readRelation('關係丁'), '關係: ["[[關係乙]]","[[關係丙]]","[[關係甲]]"]');

    // The Chinese alias works for creation and for full-list replacement.
    snapshot = await store.createCustomer({ name: '關係戊', 關係: ['[[關係乙]]'] });
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '關係戊').relations, ['關係乙']);
    assert.equal(readRelation('關係乙'), '關係: ["[[關係丁]]","[[關係戊]]"]');
    const wu = snapshot.customers.find(customer => customer.name === '關係戊');
    snapshot = await store.updateCustomer({ id: wu.id, 關係: ['關係甲'] });
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '關係戊').relations, ['關係甲']);
    assert.equal(readRelation('關係戊'), '關係: ["[[關係甲]]"]');
    assert.equal(readRelation('關係甲'), '關係: ["[[關係丁]]","[[關係戊]]"]');
    assert.equal(readRelation('關係乙'), '關係: ["[[關係丁]]"]');

    // Self and unknown targets are rejected with exact messages and leave files untouched.
    const before = fs.readFileSync(path.join(dir, '客戶', '關係甲.md'), 'utf8');
    await assert.rejects(store.createCustomer({ name: '關係己', relations: ['關係己'] }), error => {
      assert.equal(error.code, 'relation-self');
      assert.equal(error.message, '不能把自己加入關係。');
      return true;
    });
    await assert.rejects(store.createCustomer({ name: '關係己', relations: ['不存在'] }), error => {
      assert.equal(error.code, 'relation-not-found');
      assert.equal(error.message, '找不到要連結的客戶：不存在');
      return true;
    });
    await assert.rejects(store.updateCustomer({ id: jia.id, relations: ['關係甲'] }), error => {
      assert.equal(error.code, 'relation-self');
      assert.equal(error.message, '不能把自己加入關係。');
      return true;
    });
    await assert.rejects(store.updateCustomer({ id: jia.id, relations: ['不存在'] }), error => {
      assert.equal(error.code, 'relation-not-found');
      assert.equal(error.message, '找不到要連結的客戶：不存在');
      return true;
    });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '關係己.md')), false);
    assert.equal(fs.readFileSync(path.join(dir, '客戶', '關係甲.md'), 'utf8'), before);
  } finally { clean(dir); }
});

test('renaming and deleting a customer rewrites or removes its relations on other notes', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const readRelation = name => fs.readFileSync(path.join(dir, '客戶', name + '.md'), 'utf8').match(/^關係: .*$/m)?.[0];
    await store.createCustomer({ name: '關聯甲' });
    await store.createCustomer({ name: '關聯乙' });
    await store.createCustomer({ name: '關聯丙' });
    let snapshot = await store.createCustomer({ name: '關聯丁', relations: ['關聯甲', '關聯乙'] });
    await store.createCustomer({ name: '關聯戊', relations: ['關聯丙'] });
    // A hand-written note with labeled/heading links and no reciprocal links.
    const manualFile = path.join(dir, '客戶', '手動關係.md');
    fs.writeFileSync(manualFile, [
      '---', '姓名: "手動關係"', '電話: ""', 'Email: ""', '狀態: "C"', '標籤: []',
      '關係: ["[[客戶/關聯乙|乙]]","[[關聯丙#備註]]","[[關聯乙]]","關聯甲"]', '---', '',
      '# 手動關係', '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'));
    snapshot = store.snapshot();
    const manual = snapshot.customers.find(customer => customer.name === '手動關係');
    assert.deepEqual(manual.relations, ['乙', '關聯丙', '關聯甲'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
    // Reading normalizes in memory only: the raw file stays exactly as hand-written.
    assert.equal(readRelation('手動關係'), '關係: ["[[客戶/關聯乙|乙]]","[[關聯丙#備註]]","[[關聯乙]]","關聯甲"]');
    assert.equal(readRelation('關聯乙'), '關係: ["[[關聯丁]]"]');

    // Rename 甲 -> 甲二: other customers' links to 甲 are rewritten; labels on unrelated links survive.
    const jia = snapshot.customers.find(customer => customer.name === '關聯甲');
    snapshot = await store.updateCustomer({ id: jia.id, name: '關聯甲二', phone: '0912-555-000' });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '關聯甲.md')), false);
    assert.equal(fs.existsSync(path.join(dir, '客戶', '關聯甲二.md')), true);
    assert.equal(readRelation('關聯甲二'), '關係: ["[[關聯丁]]"]');
    assert.equal(readRelation('關聯丁'), '關係: ["[[關聯甲二]]","[[關聯乙]]"]');
    assert.equal(readRelation('關聯乙'), '關係: ["[[關聯丁]]"]');
    assert.equal(readRelation('關聯丙'), '關係: ["[[關聯戊]]"]');
    assert.equal(readRelation('關聯戊'), '關係: ["[[關聯丙]]"]');
    assert.equal(readRelation('手動關係'), '關係: ["[[客戶/關聯乙|乙]]","[[關聯丙#備註]]","[[關聯甲二]]"]');
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '手動關係').relations, ['乙', '關聯丙', '關聯甲二'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));

    // Delete 丙: it is removed from 戊 and from the hand-written note; the other links stay as written.
    const bing = snapshot.customers.find(customer => customer.name === '關聯丙');
    snapshot = await store.deleteCustomer({ id: bing.id });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '關聯丙.md')), false);
    assert.equal(readRelation('關聯戊'), '關係: []');
    assert.equal(readRelation('手動關係'), '關係: ["[[客戶/關聯乙|乙]]","[[關聯甲二]]"]');
    assert.equal(readRelation('關聯丁'), '關係: ["[[關聯甲二]]","[[關聯乙]]"]');

    // Delete 丁: the remaining links to it are cleared everywhere.
    const ding = snapshot.customers.find(customer => customer.name === '關聯丁');
    snapshot = await store.deleteCustomer({ id: ding.id });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '關聯丁.md')), false);
    assert.equal(readRelation('關聯甲二'), '關係: []');
    assert.equal(readRelation('關聯乙'), '關係: []');
    assert.equal(snapshot.customers.find(customer => customer.name === '關聯甲二').relations.length, 0);
    assert.equal(snapshot.customers.find(customer => customer.name === '關聯乙').relations.length, 0);
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '手動關係').relations, ['乙', '關聯甲二'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
  } finally { clean(dir); }
});

test('renaming a customer while removing relations updates the right note in one save', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const readRelation = name => fs.readFileSync(path.join(dir, '客戶', name + '.md'), 'utf8').match(/^關係: .*$/m)?.[0];
    await store.createCustomer({ name: '關係乙' });
    await store.createCustomer({ name: '關係丙' });
    await store.createCustomer({ name: '關係丁' });
    let snapshot = await store.createCustomer({ name: '關係源', relations: ['關係乙', '關係丙', '關係丁'] });
    const source = snapshot.customers.find(customer => customer.name === '關係源');

    // Rename 源 -> 源二 and drop 丙 in the same save: 丙 must lose the link, 乙/丁 must use the new name.
    snapshot = await store.updateCustomer({ id: source.id, name: '關係源二', relations: ['關係乙', '關係丁'] });
    assert.equal(readRelation('關係源二'), '關係: ["[[關係乙]]","[[關係丁]]"]');
    assert.equal(readRelation('關係乙'), '關係: ["[[關係源二]]"]');
    assert.equal(readRelation('關係丁'), '關係: ["[[關係源二]]"]');
    assert.equal(readRelation('關係丙'), '關係: []');
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '關係丙').relations, []);
    assert.equal(snapshot.customers.some(customer => customer.name === '關係源'), false);
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '關係源二').relations, ['關係乙', '關係丁'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));

    // Rename again while keeping the remaining relations: old-name links are rewritten, not duplicated.
    snapshot = await store.updateCustomer({ id: '關係源二', name: '關係源三', phone: '0912-777-000' });
    assert.equal(readRelation('關係源三'), '關係: ["[[關係乙]]","[[關係丁]]"]');
    assert.equal(readRelation('關係乙'), '關係: ["[[關係源三]]"]');
    assert.equal(readRelation('關係丁'), '關係: ["[[關係源三]]"]');
    assert.equal(readRelation('關係丙'), '關係: []');
    assert.deepEqual(snapshot.customers.find(customer => customer.name === '關係源三').relations, ['關係乙', '關係丁'].sort((a, b) => a.localeCompare(b, 'zh-Hant')));
  } finally { clean(dir); }
});

test('timed customer visits write binding metadata and legacy callers preserve existing times', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const wangFile = path.join(dir, '客戶', '王先生.md');
    fs.writeFileSync(wangFile, fs.readFileSync(wangFile, 'utf8').replace(/\r\n?/g, '\n').replace(/(## 拜訪紀錄\n)[\s\S]*?(?=## 關聯案件)/, '$1\n'), 'utf8');
    let snapshot = await store.addCustomerVisit({ id: '王先生', date: '2026-12-26', title: ' 定時   拜訪 ', note: '- 說明需求\n- 確認預算', allDay: false, startTime: '10:00', endTime: '11:00' });
    let visit = snapshot.customers.find(customer => customer.name === '王先生').visits[0];
    const visitId = visit.id;
    assert.match(visitId, /^visit-[a-z0-9]+-[a-z0-9]+$/);
    assert.equal(visit.title, '定時 拜訪');
    assert.equal(visit.allDay, false);
    assert.equal(visit.startTime, '10:00');
    assert.equal(visit.endTime, '11:00');
    assert.equal(visit.binding, 'customer');
    let markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /### 2026-12-26｜定時 拜訪\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:false startTime:10:00 endTime:11:00 binding:customer -->\n- 說明需求\n- 確認預算\n/);

    // A legacy caller that omits all time fields keeps the timed values and id.
    snapshot = await store.updateCustomerVisit({ id: '王先生', visitId, date: '2026-12-27', title: '定時 拜訪（更新）', note: '改成討論醫療險' });
    visit = snapshot.customers.find(customer => customer.name === '王先生').visits[0];
    assert.equal(visit.id, visitId);
    assert.equal(visit.date, '2026-12-27');
    assert.equal(visit.allDay, false);
    assert.equal(visit.startTime, '10:00');
    assert.equal(visit.endTime, '11:00');
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /### 2026-12-27｜定時 拜訪（更新）\n<!-- lv-record:visit-[a-z0-9]+-[a-z0-9]+ done:true allDay:false startTime:10:00 endTime:11:00 binding:customer -->\n- 改成討論醫療險\n/);

    // Switching to all-day drops the times and marker tails.
    snapshot = await store.updateCustomerVisit({ id: '王先生', visitId, date: '2026-12-27', title: '定時 拜訪（更新）', allDay: true });
    visit = snapshot.customers.find(customer => customer.name === '王先生').visits[0];
    assert.equal(visit.allDay, true);
    assert.equal(visit.startTime, '');
    assert.equal(visit.endTime, '');
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /done:true allDay:true binding:customer -->/);
    assert.doesNotMatch(markdown, /startTime:/);

    // Invalid time payloads are rejected without touching the note.
    const beforeBad = fs.readFileSync(wangFile, 'utf8');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-28', title: '壞時間', allDay: false, startTime: '9:00', endTime: '10:00' }), 'time-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-28', title: '壞時間', allDay: false, startTime: '10:00', endTime: '09:00' }), 'time-order');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '2026-12-28', title: '壞時間', allDay: false }), 'time-invalid');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId, date: '2026-12-27', title: '定時 拜訪（更新）', allDay: false }), 'time-invalid');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId, date: '2026-12-27', title: '定時 拜訪（更新）', allDay: false, startTime: '12:00', endTime: '11:00' }), 'time-order');
    assert.equal(fs.readFileSync(wangFile, 'utf8'), beforeBad);

    snapshot = await store.updateCustomerVisit({ id: '王先生', visitId, date: '2026-12-27', title: '定時 拜訪（更新）', allDay: false, startTime: '12:00', endTime: '13:00' });
    visit = snapshot.customers.find(customer => customer.name === '王先生').visits[0];
    assert.equal(visit.allDay, false);
    assert.equal(visit.startTime, '12:00');
    assert.equal(visit.endTime, '13:00');
    assert.equal(visit.binding, 'customer');
    markdown = fs.readFileSync(wangFile, 'utf8');
    assert.match(markdown, /done:true allDay:false startTime:12:00 endTime:13:00 binding:customer -->/);
  } finally { clean(dir); }
});

test('legacy markerless visits keep a derived id and can be updated and deleted', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const file = path.join(dir, '客戶', '舊拜訪.md');
    fs.writeFileSync(file, [
      '---', '姓名: "舊拜訪"', '電話: ""', 'Email: ""', '狀態: "C"', '標籤: []', '---', '',
      '# 舊拜訪', '', '## 備註', '', '## 拜訪紀錄', '',
      '### 2026-12-01｜舊拜訪紀錄', '- 舊項目', '',
      '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'));
    let snapshot = store.snapshot();
    let legacy = snapshot.customers.find(customer => customer.name === '舊拜訪');
    assert.deepEqual(legacy.relations, []);
    assert.equal(legacy.visits.length, 1);
    assert.match(legacy.visits[0].id, /^visit-[a-z0-9]+$/);
    assert.equal(legacy.visits[0].allDay, true);
    assert.equal(legacy.visits[0].startTime, '');
    assert.equal(legacy.visits[0].endTime, '');
    assert.equal(legacy.visits[0].binding, 'customer');
    const visitId = legacy.visits[0].id;

    // Updating without time fields writes an explicit marker with the same derived id and preserves all-day.
    snapshot = await store.updateCustomerVisit({ id: '舊拜訪', visitId, date: '2026-12-02', title: '舊拜訪（更新）', note: '補記' });
    legacy = snapshot.customers.find(customer => customer.name === '舊拜訪');
    assert.equal(legacy.visits.length, 1);
    assert.equal(legacy.visits[0].id, visitId);
    assert.equal(legacy.visits[0].date, '2026-12-02');
    assert.equal(legacy.visits[0].allDay, true);
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, new RegExp('### 2026-12-02｜舊拜訪（更新）\\n<!-- lv-record:' + visitId + ' done:true allDay:true binding:customer -->\\n- 補記'));

    snapshot = await store.deleteCustomerVisit({ id: '舊拜訪', visitId });
    legacy = snapshot.customers.find(customer => customer.name === '舊拜訪');
    assert.deepEqual(legacy.visits, []);
    markdown = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(markdown, /### 2026-12-02/);
    assert.match(markdown, /## 拜訪紀錄\n\n## 關聯案件/);
  } finally { clean(dir); }
});

test('self events are created in 行程, sorted, renamed and deleted', async () => {
  const dir = makeCopy();
  try {
    const eventDir = path.join(dir, '行程');
    removeDirectory(eventDir);
    const store = makeStore(dir);
    let snapshot = await store.addSelfEvent({ title: ' 年度   規劃 ', date: '2027-01-02', note: '第一行\n第二行', allDay: false, startTime: '09:30', endTime: '10:30' });
    assert.equal(snapshot.version, 4);
    let event = snapshot.selfEvents.find(item => item.title === '年度 規劃');
    assert.ok(event);
    assert.match(event.id, /^self-[a-z0-9]+-[a-z0-9]+$/);
    assert.equal(event.date, '2027-01-02');
    assert.equal(event.allDay, false);
    assert.equal(event.startTime, '09:30');
    assert.equal(event.endTime, '10:30');
    assert.equal(event.note, '第一行\n第二行');
    assert.equal(event.binding, 'self');
    assert.equal(event.createdAt, FIXED_ISO);
    assert.equal(event.file, '2027-01-02 年度 規劃.md');
    let raw = fs.readFileSync(path.join(eventDir, '2027-01-02 年度 規劃.md'), 'utf8');
    assert.match(raw, /^id: "self-[a-z0-9]+-[a-z0-9]+"$/m);
    assert.match(raw, /^title: "年度 規劃"$/m);
    assert.match(raw, /^date: 2027-01-02$/m);
    assert.match(raw, /^allDay: false$/m);
    assert.match(raw, /^startTime: "09:30"$/m);
    assert.match(raw, /^endTime: "10:30"$/m);
    assert.match(raw, /^binding: "self"$/m);
    assert.match(raw, /^createdAt: "2026-12-22T23:00:00\.000\+08:00"$/m);
    assert.match(raw, /^# 年度 規劃\n\n第一行\n第二行\n$/m);
    const attrs = parseFrontmatter(raw).attrs;
    assert.equal(attrs.binding, 'self');
    assert.equal(attrs.date, '2027-01-02');
    assert.equal(attrs.title, '年度 規劃');

    // Same date + title all-day event gets a -2 file suffix; snapshot sorts by date, then start time.
    snapshot = await store.addSelfEvent({ title: '年度 規劃', date: '2027-01-02' });
    const duplicate = snapshot.selfEvents.find(item => item.title === '年度 規劃' && item.allDay);
    assert.ok(duplicate);
    assert.equal(duplicate.file, '2027-01-02 年度 規劃-2.md');
    assert.equal(duplicate.startTime, '');
    assert.equal(duplicate.endTime, '');
    assert.equal(fs.readdirSync(eventDir).filter(name => name.startsWith('2027-01-02 年度 規劃')).length, 2);
    snapshot = await store.addSelfEvent({ title: '早鳥', date: '2027-01-02', allDay: false, startTime: '08:00', endTime: '08:30' });
    assert.deepEqual(snapshot.selfEvents.filter(item => item.date === '2027-01-02').map(item => [item.startTime, item.title]), [
      ['', '年度 規劃'],
      ['08:00', '早鳥'],
      ['09:30', '年度 規劃'],
    ]);

    // Occupy the rename target so the update has to pick a free -2 suffix.
    snapshot = await store.addSelfEvent({ title: '年度策略', date: '2027-01-03' });
    const blocker = snapshot.selfEvents.find(item => item.title === '年度策略');
    assert.ok(blocker);
    assert.equal(blocker.file, '2027-01-03 年度策略.md');

    // Updating title/date renames the file without overwriting the existing note, preserving id/createdAt/times.
    const timedId = event.id;
    snapshot = await store.updateSelfEvent({ id: timedId, title: '年度策略', date: '2027-01-03', note: '更新備註' });
    event = snapshot.selfEvents.find(item => item.id === timedId);
    assert.equal(event.title, '年度策略');
    assert.equal(event.date, '2027-01-03');
    assert.equal(event.note, '更新備註');
    assert.equal(event.allDay, false);
    assert.equal(event.startTime, '09:30');
    assert.equal(event.endTime, '10:30');
    assert.equal(event.binding, 'self');
    assert.equal(event.createdAt, FIXED_ISO);
    assert.equal(event.file, '2027-01-03 年度策略-2.md');
    assert.equal(fs.existsSync(path.join(eventDir, '2027-01-02 年度 規劃.md')), false);
    assert.equal(fs.existsSync(path.join(eventDir, '2027-01-03 年度策略.md')), true);
    assert.equal(snapshot.selfEvents.find(item => item.id === blocker.id).file, '2027-01-03 年度策略.md');
    raw = fs.readFileSync(path.join(eventDir, '2027-01-03 年度策略-2.md'), 'utf8');
    assert.match(raw, /^# 年度策略$/m);
    assert.match(raw, /^更新備註$/m);

    // Moving back to 年度 規劃 on 2027-01-02 reuses the freed base name; all-day drops the times.
    snapshot = await store.updateSelfEvent({ id: timedId, title: '年度 規劃', date: '2027-01-02', allDay: true });
    event = snapshot.selfEvents.find(item => item.id === timedId);
    assert.equal(event.allDay, true);
    assert.equal(event.startTime, '');
    assert.equal(event.endTime, '');
    assert.equal(event.file, '2027-01-02 年度 規劃.md');
    assert.equal(fs.existsSync(path.join(eventDir, '2027-01-03 年度策略-2.md')), false);
    raw = fs.readFileSync(path.join(eventDir, '2027-01-02 年度 規劃.md'), 'utf8');
    assert.match(raw, /^allDay: true$/m);
    assert.match(raw, /^id: "self-/m);
    assert.doesNotMatch(raw, /^startTime:/m);
    assert.doesNotMatch(raw, /^endTime:/m);

    // Validation rejects bad payloads and leaves all files untouched.
    const before = fs.readFileSync(path.join(eventDir, '2027-01-02 年度 規劃.md'), 'utf8');
    await rejectsCode(store.addSelfEvent({ title: '', date: '2027-01-05' }), 'title-required');
    await rejectsCode(store.addSelfEvent({ title: 'x'.repeat(161), date: '2027-01-05' }), 'title-too-long');
    await rejectsCode(store.addSelfEvent({ title: '缺日期' }), 'date-invalid');
    await rejectsCode(store.addSelfEvent({ title: '壞日期', date: '2027-02-30' }), 'date-invalid');
    await rejectsCode(store.addSelfEvent({ title: '長備註', date: '2027-01-05', note: 'x'.repeat(2001) }), 'note-too-long');
    await rejectsCode(store.addSelfEvent({ title: '壞時間', date: '2027-01-05', allDay: false, startTime: '25:00', endTime: '26:00' }), 'time-invalid');
    await rejectsCode(store.addSelfEvent({ title: '倒時間', date: '2027-01-05', allDay: false, startTime: '11:00', endTime: '10:00' }), 'time-order');
    await rejectsCode(store.updateSelfEvent({ id: 'self-missing' }), 'event-not-found');
    await rejectsCode(store.updateSelfEvent({}), 'event-not-found');
    await rejectsCode(store.updateSelfEvent({ id: timedId, title: '   ' }), 'title-required');
    await rejectsCode(store.updateSelfEvent({ id: timedId, date: '2027-13-01' }), 'date-invalid');
    await rejectsCode(store.updateSelfEvent({ id: timedId, note: 'x'.repeat(2001) }), 'note-too-long');
    await rejectsCode(store.updateSelfEvent({ id: timedId, allDay: false }), 'time-invalid');
    await rejectsCode(store.updateSelfEvent({ id: timedId, allDay: false, startTime: '10:00', endTime: '09:00' }), 'time-order');
    assert.equal(fs.readFileSync(path.join(eventDir, '2027-01-02 年度 規劃.md'), 'utf8'), before);
    assert.deepEqual(fs.readdirSync(eventDir).sort(), [
      '2027-01-02 年度 規劃-2.md',
      '2027-01-02 年度 規劃.md',
      '2027-01-02 早鳥.md',
      '2027-01-03 年度策略.md',
    ].sort());

    snapshot = await store.deleteSelfEvent({ id: timedId });
    assert.equal(snapshot.selfEvents.some(item => item.id === timedId), false);
    assert.equal(fs.existsSync(path.join(eventDir, '2027-01-02 年度 規劃.md')), false);
    assert.equal(snapshot.selfEvents.some(item => item.id === blocker.id), true);
    await rejectsCode(store.deleteSelfEvent({ id: timedId }), 'event-not-found');
    await rejectsCode(store.deleteSelfEvent({}), 'event-not-found');
  } finally { clean(dir); }
});

test('self event parsing skips malformed notes, forces binding self and initializeVault creates 行程', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-events-'));
  const root = path.join(parent, 'vault');
  try {
    initializeVault(root);
    const eventsDir = path.join(root, '行程');
    assert.ok(fs.statSync(eventsDir).isDirectory());
    fs.writeFileSync(path.join(eventsDir, '2027-02-03 手動全天.md'), [
      '---', 'id: "self-manual-1"', 'title: "手動全天"', 'date: 2027-02-03', 'allDay: true',
      'binding: "case"', 'createdAt: "2027-01-01T00:00:00.000+08:00"', '---', '',
      '# 手動全天', '', '備註第一行', '備註第二行', '',
    ].join('\n'));
    fs.writeFileSync(path.join(eventsDir, '2027-02-03 手動定時.md'), [
      '---', 'id: "self-manual-2"', 'title: "手動定時"', 'date: 2027-02-03', 'allDay: false',
      'startTime: "10:00"', 'endTime: "11:00"', 'binding: "self"', '---', '',
      '# 手動定時', '',
    ].join('\n'));
    fs.writeFileSync(path.join(eventsDir, '缺id.md'), ['---', 'title: "缺 id"', 'date: 2027-02-04', '---', '', '# 缺 id', ''].join('\n'));
    fs.writeFileSync(path.join(eventsDir, '缺標題.md'), ['---', 'id: "self-bad"', 'date: 2027-02-04', '---', '', '# 缺標題', ''].join('\n'));
    fs.writeFileSync(path.join(eventsDir, '壞日期.md'), ['---', 'id: "self-bad-date"', 'title: "壞日期"', 'date: 2027-13-40', '---', '', '# 壞日期', ''].join('\n'));
    fs.writeFileSync(path.join(eventsDir, 'not-markdown.txt'), 'ignored');
    const snapshot = createVaultStore({ root, clock: () => FIXED_NOW }).snapshot();
    assert.equal(snapshot.version, 4);
    assert.equal(snapshot.selfEvents.length, 2);
    assert.deepEqual(snapshot.selfEvents.map(item => [item.id, item.title, item.date, item.allDay, item.startTime, item.endTime, item.binding]), [
      ['self-manual-1', '手動全天', '2027-02-03', true, '', '', 'self'],
      ['self-manual-2', '手動定時', '2027-02-03', false, '10:00', '11:00', 'self'],
    ]);
    assert.equal(snapshot.selfEvents[0].note, '備註第一行\n備註第二行');
    assert.equal(snapshot.selfEvents[0].createdAt, '2027-01-01T00:00:00.000+08:00');
    assert.equal(snapshot.selfEvents[0].file, '2027-02-03 手動全天.md');
  } finally { removeDirectory(parent); }
});

test('self events can repeat with todo-style recurrence', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-event-repeat-'));
  const root = path.join(parent, 'vault');
  try {
    initializeVault(root);
    const store = createVaultStore({ root, clock: () => FIXED_NOW });
    const eventDir = path.join(root, '行程');
    let snapshot = await store.addSelfEvent({
      title: '每週例會', date: '2027-01-05', allDay: false, startTime: '09:00', endTime: '10:00',
      repeat: true, repeatMode: 'weekly', daysOfWeek: ['T', 'R'], repeatInterval: 1, repeatCount: 5, month: '2027-01',
    });
    const master = snapshot.selfEvents.find(item => item.title === '每週例會');
    assert.ok(master);
    assert.equal(master.repeat, true);
    assert.equal(master.repeatMode, 'weekly');
    assert.equal(master.repeatInterval, 1);
    assert.equal(master.repeatCount, 5);
    assert.deepEqual(master.daysOfWeek, ['T', 'R']);
    assert.equal(snapshot.selfEvents.length, 1);
    const raw = fs.readFileSync(path.join(eventDir, master.file), 'utf8');
    const attrs = parseFrontmatter(raw).attrs;
    assert.equal(attrs.repeat, 'true');
    assert.equal(attrs.repeatMode, 'weekly');
    assert.equal(attrs.repeatInterval, '1');
    assert.equal(attrs.repeatCount, '5');
    assert.deepEqual(attrs.daysOfWeek, ['T', 'R']);
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === master.id).map(item => item.date), [
      '2027-01-05', '2027-01-07', '2027-01-12', '2027-01-14', '2027-01-19',
    ]);
    assert.ok(snapshot.selfEventOccurrences.every(item => item.seriesId === item.id && item.baseDate === master.date && item.occurrenceKey === item.id + '|' + item.date));

    snapshot = await store.updateSelfEvent({ id: master.id, title: '每週例會 2', month: '2027-01' });
    assert.equal(snapshot.selfEvents.find(item => item.id === master.id).title, '每週例會 2');
    assert.equal(snapshot.selfEvents.find(item => item.id === master.id).repeat, true);
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === master.id).map(item => item.date), [
      '2027-01-05', '2027-01-07', '2027-01-12', '2027-01-14', '2027-01-19',
    ]);

    snapshot = await store.updateSelfEvent({ id: master.id, repeat: true, repeatMode: 'daily', repeatInterval: 2, repeatCount: 3, month: '2027-01' });
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === master.id).map(item => item.date), ['2027-01-05', '2027-01-07', '2027-01-09']);

    snapshot = await store.updateSelfEvent({ id: master.id, repeat: false, month: '2027-01' });
    assert.equal(snapshot.selfEvents.find(item => item.id === master.id).repeat, false);
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === master.id).map(item => item.date), ['2027-01-05']);
    assert.doesNotMatch(fs.readFileSync(path.join(eventDir, snapshot.selfEvents.find(item => item.id === master.id).file), 'utf8'), /^repeat:/m);

    await rejectsCode(store.addSelfEvent({ title: '壞', date: '2027-01-05', repeat: true, repeatMode: 'weekly', daysOfWeek: [] }), 'days-required');
    await rejectsCode(store.addSelfEvent({ title: '壞', date: '2027-01-05', repeat: true, repeatMode: 'daily', repeatInterval: 0 }), 'interval-invalid');
    await rejectsCode(store.addSelfEvent({ title: '壞', date: '2027-01-05', repeat: true, repeatMode: 'daily', repeatCount: 1000 }), 'repeat-count-invalid');

    snapshot = await store.addSelfEvent({ title: '月初檢視', date: '2027-01-31', repeat: true, repeatMode: 'monthly', repeatInterval: 1, month: '2027-03' });
    const monthly = snapshot.selfEvents.find(item => item.title === '月初檢視');
    assert.ok(monthly);
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === monthly.id).map(item => item.date), ['2027-03-31']);

    snapshot = await store.addSelfEvent({ title: '年度檢視', date: '2027-02-15', repeat: true, repeatMode: 'yearly', repeatInterval: 1, month: '2028-02' });
    const yearly = snapshot.selfEvents.find(item => item.title === '年度檢視');
    assert.ok(yearly);
    assert.deepEqual(snapshot.selfEventOccurrences.filter(item => item.id === yearly.id).map(item => item.date), ['2028-02-15']);

    snapshot = await store.deleteSelfEvent({ id: monthly.id, month: '2027-03' });
    assert.equal(snapshot.selfEvents.some(item => item.id === monthly.id), false);
    assert.equal(snapshot.selfEventOccurrences.some(item => item.id === monthly.id), false);
    assert.equal(fs.existsSync(path.join(eventDir, monthly.file)), false);
  } finally { removeDirectory(parent); }
});

test('case events expose binding case for legacy and serialized events', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    fs.writeFileSync(path.join(dir, '案件', '舊格式-binding.md'), [
      '---', 'title: "舊格式"', '案件編號: ""', '客戶: "陳小姐"', '狀態: "洽談中"',
      '下一步: "追蹤"', 'due: 2026-12-24', 'allDay: false', 'startTime: "10:00"', 'endTime: "11:00"',
      '---', '', '# 舊格式', '',
    ].join('\n'));
    let snapshot = store.snapshot();
    for (const item of snapshot.cases) {
      for (const event of item.events) assert.equal(event.binding, 'case', item.id + ' event binding');
    }
    const legacy = snapshot.cases.find(item => item.id === '舊格式-binding');
    assert.equal(legacy.events.length, 1);
    assert.equal(legacy.events[0].id, 'legacy');
    assert.equal(legacy.events[0].binding, 'case');
    assert.equal(legacy.events[0].startTime, '10:00');

    let result = await store.createCase({ customer: '陳小姐', title: 'binding 測試', next: '第一步', due: '2026-12-24' });
    const created = result.cases.find(item => item.title === 'binding 測試');
    assert.equal(created.events[0].binding, 'case');
    let raw = fs.readFileSync(path.join(dir, '案件', created.id + '.md'), 'utf8');
    let parsed = parseFrontmatter(raw);
    assert.ok(Array.isArray(parsed.attrs.events));
    assert.ok(parsed.attrs.events.every(event => event.binding === 'case'));

    result = await store.addCaseEvent({ id: created.id, next: '第二步', due: '2026-12-25', note: '備註' });
    const added = result.cases.find(item => item.id === created.id);
    assert.equal(added.events.length, 2);
    assert.ok(added.events.every(event => event.binding === 'case'));
    raw = fs.readFileSync(path.join(dir, '案件', created.id + '.md'), 'utf8');
    parsed = parseFrontmatter(raw);
    assert.ok(Array.isArray(parsed.attrs.events));
    assert.equal(parsed.attrs.events.length, 2);
    assert.ok(parsed.attrs.events.every(event => event.binding === 'case'));

    result = await store.updateCase({ id: created.id, eventId: added.events[1].id, next: '第二步更新', due: '2026-12-26' });
    const updated = result.cases.find(item => item.id === created.id);
    assert.ok(updated.events.every(event => event.binding === 'case'));
    assert.equal(updated.events[1].next, '第二步更新');
  } finally { clean(dir); }
});

test('safeFileStem avoids Windows reserved device names and leading or trailing dots', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    await store.createCustomer({ name: 'CON' });
    await store.createCustomer({ name: 'nul' });
    await store.createCustomer({ name: '...hidden.' });
    const files = fs.readdirSync(path.join(dir, '客戶'));
    assert.ok(files.includes('CON_.md'), 'CON should be suffixed');
    assert.ok(files.includes('nul_.md'), 'nul should be suffixed');
    assert.ok(files.includes('hidden.md'), 'leading/trailing dots should be stripped');
    assert.ok(!files.some(name => name.startsWith('.')), 'no dotfile should be created');
  } finally { clean(dir); }
});

test('rocToIsoDate converts Taiwan ROC and Gregorian date vectors like LifeVaultCore', () => {
  const valid = [
    ['115/12/29', '2026-12-29'],
    ['115-1-5', '2026-01-05'],
    ['民國115年12月29日', '2026-12-29'],
    ['民國 115 年 12 月 29 日', '2026-12-29'],
    ['115年12月29日', '2026-12-29'],
    ['115 年 12 月 29 日', '2026-12-29'],
    ['2026-12-29', '2026-12-29'],
    ['2026/12/29', '2026-12-29'],
    ['  115/12/29  ', '2026-12-29'],
    ['1/1/1', '1912-01-01'],
    ['2024-02-29', '2024-02-29'],
    ['2199-12-31', '2199-12-31'],
  ];
  for (const [input, expected] of valid) {
    assert.equal(rocToIsoDate(input), expected, input + ' should convert to ' + expected);
  }
  const invalid = [
    '115/13/40',
    'abc',
    '',
    '   ',
    '2026-02-30',
    '2026-00-10',
    '251/12/29',
    '1880-01-01',
    '2026-02-29',
    '民國0年1月1日',
    '民國251年1月1日',
    '民國115年13月29日',
    '115/12/29 extra',
    null,
    undefined,
    123,
    new Date(),
  ];
  for (const input of invalid) {
    assert.equal(rocToIsoDate(input), null, String(input) + ' should be rejected');
  }
  assert.equal(normalizeDateInput('民國 115 年 12 月 29 日'), '2026-12-29');
  assert.equal(normalizeDateInput('not a date'), null);
});

test('ROC dates are accepted and normalized by case, history, visit, self-event and routine mutations', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCase({
      customer: '陳小姐', title: '民國年測試', next: '第一步', due: '民國115年12月30日',
    });
    const created = snapshot.cases.find(item => item.title === '民國年測試');
    assert.ok(created);
    assert.equal(created.due, '2026-12-30');
    assert.equal(created.events[0].due, '2026-12-30');
    const caseFile = path.join(dir, '案件', created.id + '.md');
    assert.match(fs.readFileSync(caseFile, 'utf8'), /^due: 2026-12-30$/m);

    snapshot = await store.updateCase({ id: created.id, next: '第二步', due: '115/12/31' });
    assert.equal(snapshot.cases.find(item => item.id === created.id).due, '2026-12-31');

    snapshot = await store.addCaseEvent({ id: created.id, next: '第三步', due: '115-1-5' });
    const addedEvent = snapshot.cases.find(item => item.id === created.id).events.find(event => event.next === '第三步');
    assert.equal(addedEvent.due, '2026-01-05');

    const record = snapshot.cases.find(item => item.id === created.id).history.find(item => item.title === '建立案件');
    snapshot = await store.updateHistoryRecord({
      id: created.id, recordId: record.id, date: '民國115年12月25日', title: '民國日期紀錄', note: '補件',
    });
    const editedRecord = snapshot.cases.find(item => item.id === created.id).history.find(item => item.id === record.id);
    assert.equal(editedRecord.date, '2026-12-25');
    assert.match(fs.readFileSync(caseFile, 'utf8'), /### 2026-12-25｜民國日期紀錄/);

    snapshot = await store.addCustomerVisit({ id: '王先生', date: '115/12/26', title: '民國日期拜訪', note: 'ok' });
    let visit = snapshot.customers.find(item => item.name === '王先生').visits.find(item => item.title === '民國日期拜訪');
    assert.equal(visit.date, '2026-12-26');
    snapshot = await store.updateCustomerVisit({
      id: '王先生', visitId: visit.id, date: '民國 115 年 12 月 27 日', title: '民國日期拜訪（更新）', note: 'ok',
    });
    visit = snapshot.customers.find(item => item.name === '王先生').visits.find(item => item.id === visit.id);
    assert.equal(visit.date, '2026-12-27');

    snapshot = await store.addSelfEvent({ title: '民國行程', date: '115/12/28' });
    let event = snapshot.selfEvents.find(item => item.title === '民國行程');
    assert.equal(event.date, '2026-12-28');
    assert.equal(fs.existsSync(path.join(dir, '行程', '2026-12-28 民國行程.md')), true);
    snapshot = await store.updateSelfEvent({ id: event.id, date: '民國115年12月29日' });
    event = snapshot.selfEvents.find(item => item.id === event.id);
    assert.equal(event.date, '2026-12-29');
    assert.equal(fs.existsSync(path.join(dir, '行程', '2026-12-29 民國行程.md')), true);

    snapshot = await store.createRoutine({
      title: '民國待辦', allDay: true, fcrDaily: true, startRecur: '115/12/21',
    });
    let routine = snapshot.routines.find(item => item.title === '民國待辦');
    assert.equal(routine.startRecur, '2026-12-21');
    assert.equal(snapshot.days.find(day => day.date === '2026-12-21').tasks.some(task => task.title === '民國待辦'), true);
    snapshot = await store.updateRoutine({
      id: routine.id, title: '民國待辦', allDay: true, fcrDaily: true, startRecur: '民國115年12月23日',
    });
    routine = snapshot.routines.find(item => item.id === routine.id);
    assert.equal(routine.startRecur, '2026-12-23');
    assert.equal(snapshot.days.find(day => day.date === '2026-12-22').tasks.some(task => task.title === '民國待辦'), false);

    // Invalid ROC/Gregorian dates keep the original error codes.
    await rejectsCode(store.createCase({ customer: '陳小姐', title: '壞日期', next: 'x', due: '115/13/40' }), 'due-invalid');
    await rejectsCode(store.updateCase({ id: created.id, next: 'x', due: '2026-02-30' }), 'due-invalid');
    await rejectsCode(store.addCaseEvent({ id: created.id, next: 'x', due: '251/12/29' }), 'due-invalid');
    await rejectsCode(store.updateHistoryRecord({ id: created.id, recordId: record.id, date: '1880-01-01', title: 'x' }), 'date-invalid');
    await rejectsCode(store.addCustomerVisit({ id: '王先生', date: '115/13/40', title: 'x' }), 'date-invalid');
    await rejectsCode(store.updateCustomerVisit({ id: '王先生', visitId: visit.id, date: 'abc', title: 'x' }), 'date-invalid');
    await rejectsCode(store.addSelfEvent({ title: 'x', date: '251/12/29' }), 'date-invalid');
    await rejectsCode(store.updateSelfEvent({ id: event.id, date: '2026-02-30' }), 'date-invalid');
    await rejectsCode(store.createRoutine({ title: 'x', allDay: true, startRecur: '115/13/40' }), 'start-invalid');
    await rejectsCode(store.updateRoutine({ id: routine.id, startRecur: '251/12/29' }), 'start-invalid');
  } finally { clean(dir); }
});

test('ROC dates in frontmatter and history headings are parsed as ISO dates', () => {
  const dir = makeCopy();
  try {
    fs.writeFileSync(path.join(dir, '案件', '民國案件.md'), [
      '---', 'title: "民國案件"', '案件編號: ""', '客戶: "陳小姐"', '狀態: "洽談中"',
      '下一步: "追蹤"', 'due: 115/12/29', '---', '', '# 民國案件', '',
      '## 基本資料', '- 險種：醫療', '',
      '## 進度紀錄', '', '### 民國115年12月20日｜民國進度', '- 說明', '',
    ].join('\n'));
    fs.writeFileSync(path.join(dir, '行程', '手動民國.md'), [
      '---', 'id: "self-roc-1"', 'title: "民國自訂行程"', 'date: 民國115年12月30日', 'allDay: true',
      'binding: "self"', '---', '', '# 民國自訂行程', '',
    ].join('\n'));
    fs.writeFileSync(path.join(dir, '例行', '民國例行.md'), [
      '---', 'title: "民國例行"', 'type: recurring', 'isTask: true', 'fcrDaily: true',
      'repeatInterval: 1', 'startRecur: 115/12/21', 'skipDates: ["115/12/24"]', '---', '', '# 民國例行', '',
    ].join('\n'));
    fs.writeFileSync(path.join(dir, '客戶', '民國客戶.md'), [
      '---', '姓名: "民國客戶"', '電話: ""', 'Email: ""', '狀態: "C"', '標籤: []', '關係: []', '---', '',
      '# 民國客戶', '', '## 備註', '', '## 拜訪紀錄', '',
      '### 民國115年12月20日｜民國拜訪', '- 說明需求', '',
      '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'));
    const snapshot = makeStore(dir).snapshot();

    const caseItem = snapshot.cases.find(item => item.id === '民國案件');
    assert.ok(caseItem);
    assert.equal(caseItem.due, '2026-12-29');
    assert.equal(caseItem.events[0].due, '2026-12-29');
    assert.equal(caseItem.history[0].date, '2026-12-20');
    assert.equal(caseItem.history[0].title, '民國進度');

    const event = snapshot.selfEvents.find(item => item.id === 'self-roc-1');
    assert.ok(event);
    assert.equal(event.date, '2026-12-30');

    const routine = snapshot.routines.find(item => item.id === '民國例行');
    assert.ok(routine);
    assert.equal(routine.startRecur, '2026-12-21');
    assert.deepEqual(routine.skipDates, ['2026-12-24']);
    assert.equal(snapshot.days.find(day => day.date === '2026-12-21').tasks.some(task => task.title === '民國例行'), true);
    assert.equal(snapshot.days.find(day => day.date === '2026-12-24').tasks.some(task => task.title === '民國例行'), false);

    const customer = snapshot.customers.find(item => item.name === '民國客戶');
    assert.ok(customer);
    assert.equal(customer.visits.length, 1);
    assert.equal(customer.visits[0].date, '2026-12-20');
    assert.equal(customer.visits[0].title, '民國拜訪');
    assert.deepEqual(customer.visits[0].bullets, ['說明需求']);
  } finally { clean(dir); }
});

test('updateCaseMeta can rewrite 基本資料 details inline and leaves it untouched when omitted', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-李小姐-癌症險';
    const file = path.join(dir, '案件', id + '.md');
    const beforeMarkdown = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const progressBefore = beforeMarkdown.slice(beforeMarkdown.indexOf('## 進度紀錄'));

    let snapshot = await store.updateCaseMeta({
      id,
      details: [
        { label: '險種', value: ' 定期醫療險 ' },
        { label: ' 業務員 ', value: '小美' },
        { label: '保單號', value: '' },
        { label: '   ', value: 'ignored' },
      ],
    });
    let updated = snapshot.cases.find(item => item.id === id);
    assert.deepEqual(updated.details, [
      { label: '險種', value: '定期醫療險' },
      { label: '業務員', value: '小美' },
      { label: '保單號', value: '' },
    ]);
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /## 基本資料\n- 險種：定期醫療險\n- 業務員：小美\n- 保單號：\n\n## 進度紀錄/);
    assert.equal(markdown.slice(markdown.indexOf('## 進度紀錄')), progressBefore);
    assert.match(markdown, /^title: "李小姐｜新投保（癌症險）"$/m);

    // Omitting details must leave the 基本資料 section exactly as is.
    snapshot = await store.updateCaseMeta({ id, title: '李小姐｜癌症險（更新）' });
    updated = snapshot.cases.find(item => item.id === id);
    assert.deepEqual(updated.details, [
      { label: '險種', value: '定期醫療險' },
      { label: '業務員', value: '小美' },
      { label: '保單號', value: '' },
    ]);
    markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /## 基本資料\n- 險種：定期醫療險\n- 業務員：小美\n- 保單號：\n\n## 進度紀錄/);
    assert.match(markdown, /^title: "李小姐｜癌症險（更新）"$/m);

    // Validation errors reject without touching the note.
    const beforeInvalid = markdown;
    await rejectsCode(store.updateCaseMeta({ id, details: 'not-an-array' }), 'details-invalid');
    await rejectsCode(store.updateCaseMeta({ id, details: [{ label: '', value: 'v' }, 'bad'] }), 'details-invalid');
    await rejectsCode(store.updateCaseMeta({ id, details: [{ label: 'x'.repeat(121), value: 'v' }] }), 'detail-label-too-long');
    await rejectsCode(store.updateCaseMeta({ id, details: [{ label: 'ok', value: 'v'.repeat(501) }] }), 'detail-value-too-long');
    assert.equal(fs.readFileSync(file, 'utf8'), beforeInvalid);

    // A note without 基本資料 keeps omitting it untouched, and gains it before 進度紀錄 when details are supplied.
    const plainId = '無基本資料案件';
    const plainFile = path.join(dir, '案件', plainId + '.md');
    fs.writeFileSync(plainFile, [
      '---', 'title: "無基本資料案件"', '案件編號: ""', '客戶: "陳小姐"', '狀態: "洽談中"',
      '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 無基本資料案件', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'));
    snapshot = await store.updateCaseMeta({ id: plainId, title: '無基本資料案件（改名）' });
    assert.deepEqual(snapshot.cases.find(item => item.id === plainId).details, []);
    assert.doesNotMatch(fs.readFileSync(plainFile, 'utf8'), /## 基本資料/);

    snapshot = await store.updateCaseMeta({
      id: plainId,
      details: [{ label: '險種', value: '意外險' }, { label: '聯絡方式', value: '0912-000-001' }],
    });
    assert.deepEqual(snapshot.cases.find(item => item.id === plainId).details, [
      { label: '險種', value: '意外險' },
      { label: '聯絡方式', value: '0912-000-001' },
    ]);
    const plainMarkdown = fs.readFileSync(plainFile, 'utf8');
    assert.match(plainMarkdown, /## 基本資料\n- 險種：意外險\n- 聯絡方式：0912-000-001\n\n## 進度紀錄/);
    assert.ok(plainMarkdown.indexOf('## 基本資料') < plainMarkdown.indexOf('## 進度紀錄'));
  } finally { clean(dir); }
});

test('daily note 今日待辦 checkboxes toggle independently and preserve other lines', async () => {
  const dir = makeCopy();
  try {
    const file = path.join(dir, '每日', '2026-12-24.md');
    const original = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, original + '\n## 今日待辦\n- [ ] 09:00 晨會準備\n- [x] 已完成事項\n- 非待辦文字\n- [ ] 11:30 客戶回訪\n', 'utf8');
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-24');
    const daily = day.tasks.filter(task => task.kind === 'daily');
    assert.deepEqual(daily.map(task => [task.title, task.time, task.done]), [
      ['晨會準備', '09:00', false],
      ['客戶回訪', '11:30', false],
      ['已完成事項', null, true],
    ]);
    const byTitle = title => daily.find(task => task.title === title);

    let snapshot = await store.toggleTask({ id: byTitle('晨會準備').id, done: true });
    snapshot = await store.toggleTask({ id: byTitle('客戶回訪').id, done: true });
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /- \[x\] 09:00 晨會準備/);
    assert.match(markdown, /- \[x\] 已完成事項/);
    assert.match(markdown, /- 非待辦文字/);
    assert.match(markdown, /- \[x\] 11:30 客戶回訪/);
    assert.ok(snapshot.days.find(entry => entry.date === '2026-12-24').tasks.filter(task => task.kind === 'daily').every(task => task.done));

    snapshot = await store.toggleTask({ id: byTitle('已完成事項').id, done: false });
    assert.deepEqual(
      snapshot.days.find(entry => entry.date === '2026-12-24').tasks
        .filter(task => task.kind === 'daily')
        .map(task => [task.title, task.done]),
      [['晨會準備', true], ['客戶回訪', true], ['已完成事項', false]],
    );
    markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /- \[ \] 已完成事項/);
    assert.match(markdown, /- 非待辦文字/);
  } finally { clean(dir); }
});

test('routine single-day override and skipDates roundtrip on the canonical routine', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-22');
    const routine = day.tasks.find(task => task.kind === 'routine' && task.title === '晨會');
    assert.ok(routine);
    assert.equal(routine.done, false);

    let snapshot = await store.toggleTask({ id: routine.id, done: true });
    const overridePath = path.join(dir, '例行', '2026-12-22 晨會.md');
    assert.equal(fs.existsSync(overridePath), true);
    assert.equal(parseFrontmatter(fs.readFileSync(overridePath, 'utf8')).attrs.date, '2026-12-22');
    let master = parseFrontmatter(fs.readFileSync(path.join(dir, '例行', '晨會.md'), 'utf8')).attrs;
    assert.deepEqual(master.skipDates, ['2026-12-22']);
    let task = snapshot.days.find(entry => entry.date === '2026-12-22').tasks.find(item => item.title === '晨會');
    assert.equal(task.done, true);
    assert.equal(task.overrideFile, path.join('例行', '2026-12-22 晨會.md'));
    assert.equal(snapshot.days.find(entry => entry.date === '2026-12-23').tasks.find(item => item.title === '晨會').done, false);

    snapshot = await store.toggleTask({ id: routine.id, done: false });
    assert.equal(fs.existsSync(overridePath), false);
    master = parseFrontmatter(fs.readFileSync(path.join(dir, '例行', '晨會.md'), 'utf8')).attrs;
    assert.deepEqual(master.skipDates, []);
    task = snapshot.days.find(entry => entry.date === '2026-12-22').tasks.find(item => item.title === '晨會');
    assert.equal(task.done, false);
    assert.equal(task.overrideFile, undefined);
  } finally { clean(dir); }
});

test('renaming a customer syncs linked cases and bidirectional relation mirrors', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const before = store.snapshot();
    const lin = before.customers.find(customer => customer.name === '林太太');
    assert.ok(lin);
    assert.deepEqual(lin.caseIds, ['理賠-林太太-住院醫療']);
    const relationLine = name => fs.readFileSync(path.join(dir, '客戶', name + '.md'), 'utf8').match(/^關係: .*$/m)?.[0];
    assert.equal(relationLine('林太太'), '關係: ["[[林先生]]","[[林小妹]]"]');
    assert.equal(relationLine('林先生'), '關係: ["[[林太太]]","[[林小妹]]"]');
    assert.equal(relationLine('林小妹'), '關係: ["[[林太太]]","[[林先生]]"]');

    const result = await store.updateCustomer({ id: lin.id, name: '林夫人', phone: lin.phone });
    assert.equal(result.customers.some(customer => customer.name === '林太太'), false);
    const renamed = result.customers.find(customer => customer.name === '林夫人');
    assert.ok(renamed);
    assert.deepEqual(renamed.caseIds, ['理賠-林太太-住院醫療']);
    assert.deepEqual(renamed.relations.slice().sort(), ['林先生', '林小妹'].sort());
    assert.equal(result.cases.find(item => item.id === '理賠-林太太-住院醫療').customer, '林夫人');
    assert.equal(fs.existsSync(path.join(dir, '客戶', '林太太.md')), false);
    assert.equal(fs.existsSync(path.join(dir, '客戶', '林夫人.md')), true);
    const renamedCaseText = fs.readFileSync(path.join(dir, '案件', '理賠-林太太-住院醫療.md'), 'utf8');
    assert.match(renamedCaseText, /^客戶: "\[\[林夫人\]\]"$/m);
    assert.match(renamedCaseText, new RegExp('^客戶ID: "' + lin.customerId + '"$', 'm'));
    assert.equal(relationLine('林夫人'), '關係: ["[[林先生]]","[[林小妹]]"]');
    assert.equal(relationLine('林先生'), '關係: ["[[林夫人]]","[[林小妹]]"]');
    assert.equal(relationLine('林小妹'), '關係: ["[[林夫人]]","[[林先生]]"]');
    assert.equal(relationLine('王先生'), '關係: ["[[王太太]]","[[王小明]]"]');
  } finally { clean(dir); }
});

test('canonical DemoVault snapshot exposes the full expected dataset', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.cases.length, 6);
  assert.equal(snapshot.customers.length, 20);
  assert.equal(snapshot.routines.length, 5);
  assert.equal(snapshot.selfEvents.length, 6);
  assert.equal(snapshot.customers.every(customer => /^cust-demo-\d{2}$/.test(customer.customerId || '')), true);
  assert.equal(new Set(snapshot.customers.map(customer => customer.customerId)).size, 20);
  const demoIds = new Set(snapshot.customers.map(customer => customer.id));
  for (const caseItem of snapshot.cases) {
    assert.match(caseItem.customerLinkTarget || '', /^.+$/, caseItem.id + ' customer wikilink target');
    assert.equal(caseItem.customerIsWikilink, true, caseItem.id + ' uses wikilink');
    assert.match(caseItem.customerId || '', /^cust-demo-\d{2}$/, caseItem.id + ' customerId');
    assert.equal(demoIds.has(caseItem.customerFileId), true, caseItem.id + ' resolved customer file');
  }
  const markdownFiles = relative => fs.readdirSync(path.join(demoVault, relative)).filter(name => name.endsWith('.md'));
  assert.equal(markdownFiles('每日').length, 10);
  assert.equal(markdownFiles('範本').length, 4);
  assert.ok(markdownFiles('範本').includes('待辦事項範本.md'));
  assert.equal(markdownFiles('例行').length, 6);
  assert.deepEqual(markdownFiles('例行').filter(name => /^\d{4}-\d{2}-\d{2} /.test(name)), ['2026-12-21 看今天要追的案件.md']);
  assert.equal(markdownFiles('行程').length, 6);
  assert.equal(markdownFiles('案件').length, 6);
  assert.deepEqual(
    fs.readdirSync(demoVault).filter(name => name.endsWith('.base')).sort(),
    ['客戶案件.base', '案件總覽.base'].sort(),
  );
  assert.ok(fs.existsSync(path.join(demoVault, '00_使用說明.md')));
  assert.ok(fs.existsSync(path.join(demoVault, '首頁.md')));
  assert.ok(fs.existsSync(path.join(demoVault, '.obsidian', 'app.json')));
  assert.equal(fs.existsSync(path.join(demoVault, 'AGENTS.md')), false);
  assert.equal(fs.existsSync(path.join(demoVault, '案件', '新投保-林太太-癌症.md')), false);
  assert.equal(fs.existsSync(path.join(demoVault, '例行', '2026-12-23 晨會.md')), false);
  assert.equal(fs.existsSync(path.join(demoVault, '例行', '2026-12-23 看今天要追的案件.md')), false);
  assert.equal(snapshot.cases.filter(item => item.closed).length, 1);
  assert.equal(snapshot.todayDay.tasks.length, 5);
});

test('demo vault schema, base and cases use only binary 進行中 / 已結案 statuses', () => {
  const types = JSON.parse(fs.readFileSync(path.join(demoVault, '.obsidian', 'types.json'), 'utf8'));
  const keys = Object.keys(types.types || {});
  assert.equal(keys.some(key => key.startsWith('TQ_') || key === '類型'), false);
  for (const key of [
    '案件編號', '客戶', '客戶ID', '狀態', '標籤', '下一步', 'due', '姓名', '性別', '生日', '年齡',
    '電話', '地址', 'Email', '關係', '分類', 'date', 'allDay', 'startTime', 'endTime', 'repeat',
    'repeatMode', 'repeatInterval', 'repeatCount', 'startRecur', 'skipDates', 'isTask', 'type', 'binding',
  ]) {
    assert.ok(keys.includes(key), 'types.json includes ' + key);
  }
  const base = fs.readFileSync(path.join(demoVault, '案件總覽.base'), 'utf8');
  assert.match(base, /groupOrder:\n\s*- 進行中\n\s*- 已結案/);
  assert.doesNotMatch(base, /洽談中|待體檢|待簽回|送件中|待補件|審核中/);

  const snapshot = makeStore(demoVault).snapshot();
  assert.deepEqual(snapshot.statusOrder, ['進行中', '已結案']);
  let openCount = 0;
  for (const item of snapshot.cases) {
    assert.ok(['進行中', '已結案'].includes(item.status), item.id + ' status');
    assert.equal('hasLegacyStageStatus' in item, false, item.id + ' hides internal stage flag');
    assert.equal('hasLegacyFrontmatterKeys' in item, false, item.id + ' hides internal key flag');
    const raw = fs.readFileSync(path.join(demoVault, '案件', item.file), 'utf8').replace(/\r\n?/g, '\n');
    if (item.closed) {
      assert.match(raw, /^狀態: "已結案"$/m, item.id);
    } else {
      openCount++;
      assert.match(raw, /^狀態: "進行中"$/m, item.id);
    }
  }
  assert.equal(openCount, 5);
});

test('addCaseEvent mirrors the event into the bound customer 拜訪紀錄 with case metadata', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '李小姐', title: '鏡像案件', next: '聯絡客戶', due: '2026-12-24',
    });
    const caseItem = created.cases.find(item => item.title === '鏡像案件');
    assert.ok(caseItem);
    const beforeVisits = created.customers.find(customer => customer.name === '李小姐').visits.slice();
    const snapshot = await store.addCaseEvent({
      id: caseItem.id,
      next: '安排補件',
      due: '2026-12-30',
      allDay: false,
      startTime: '10:00',
      endTime: '11:00',
      note: '第一次確認要補件\n請準備文件',
    });
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '安排補件');
    assert.ok(event);
    const customer = snapshot.customers.find(item => item.name === '李小姐');
    assert.equal(customer.visits.length, beforeVisits.length + 1);
    const visit = customer.visits.find(item => item.eventId === event.id);
    assert.ok(visit);
    assert.equal(visit.binding, 'case');
    assert.equal(visit.completed, false);
    assert.equal(visit.date, '2026-12-30');
    assert.equal(visit.title, '安排補件');
    assert.equal(visit.allDay, false);
    assert.equal(visit.startTime, '10:00');
    assert.equal(visit.endTime, '11:00');
    assert.deepEqual(visit.bullets, ['案件：鏡像案件', '第一次確認要補件', '請準備文件']);
    assert.match(visit.id, /^visit-/);

    const markdown = fs.readFileSync(path.join(dir, '客戶', '李小姐.md'), 'utf8');
    assert.match(markdown, /### 2026-12-30｜安排補件/);
    assert.match(markdown, new RegExp('<!-- lv-event:' + event.id + ' -->'));
    assert.match(markdown, new RegExp('<!-- lv-record:' + visit.id + ' done:false allDay:false startTime:10:00 endTime:11:00 binding:case -->'));
  } finally { clean(dir); }
});

test('addCaseEvent with syncToCustomer false skips customer visit mirroring', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '郭先生', title: '不同步案件', next: '聯絡客戶', due: '2026-12-24',
    });
    const caseItem = created.cases.find(item => item.title === '不同步案件');
    assert.ok(caseItem);
    const beforeVisits = created.customers.find(customer => customer.name === '郭先生').visits.slice();
    const snapshot = await store.addCaseEvent({
      id: caseItem.id,
      next: '不同步下一步',
      due: '2026-12-28',
      note: '不應出現在客戶檔',
      syncToCustomer: false,
    });
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '不同步下一步');
    assert.ok(event);
    const customer = snapshot.customers.find(item => item.name === '郭先生');
    assert.deepEqual(customer.visits, beforeVisits);
    assert.equal(customer.visits.some(visit => visit.eventId === event.id), false);
    const markdown = fs.readFileSync(path.join(dir, '客戶', '郭先生.md'), 'utf8');
    assert.doesNotMatch(markdown, /不應出現在客戶檔|不同步下一步/);
  } finally { clean(dir); }
});

test('updateCase updates the mirrored customer visit in place without duplicating it', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '陳小姐', title: '更新鏡像案件', next: '第一步', due: '2026-12-24',
    });
    const caseItem = created.cases.find(item => item.title === '更新鏡像案件');
    assert.ok(caseItem);
    let snapshot = await store.addCaseEvent({
      id: caseItem.id, next: '安排補件', due: '2026-12-30', note: '原始備註',
    });
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '安排補件');
    assert.ok(event);
    const beforeVisits = snapshot.customers.find(item => item.name === '陳小姐').visits;
    const beforeVisit = beforeVisits.find(item => item.eventId === event.id);
    assert.ok(beforeVisit);
    assert.equal(beforeVisits.filter(item => item.eventId === event.id).length, 1);

    snapshot = await store.updateCase({
      id: caseItem.id,
      eventId: event.id,
      next: '補件完成送審',
      due: '2026-12-31',
      allDay: false,
      startTime: '14:00',
      endTime: '15:30',
      note: '更新備註\n第二行',
    });
    const visits = snapshot.customers.find(item => item.name === '陳小姐').visits;
    assert.equal(visits.length, beforeVisits.length);
    assert.equal(visits.filter(item => item.eventId === event.id).length, 1);
    const mirrored = visits.find(item => item.eventId === event.id);
    assert.ok(mirrored);
    assert.equal(mirrored.id, beforeVisit.id);
    assert.equal(mirrored.date, '2026-12-31');
    assert.equal(mirrored.title, '補件完成送審');
    assert.equal(mirrored.completed, false);
    assert.equal(mirrored.allDay, false);
    assert.equal(mirrored.startTime, '14:00');
    assert.equal(mirrored.endTime, '15:30');
    assert.equal(mirrored.binding, 'case');
    assert.deepEqual(mirrored.bullets, ['案件：更新鏡像案件', '更新備註', '第二行']);
  } finally { clean(dir); }
});

test('completeCase and uncompleteCase toggle completed on the mirrored customer visit', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '王先生', title: '完成鏡像案件', next: '第一步', due: '2026-12-24',
    });
    const caseItem = created.cases.find(item => item.title === '完成鏡像案件');
    assert.ok(caseItem);
    let snapshot = await store.addCaseEvent({
      id: caseItem.id, next: '送出文件', due: '2026-12-28', note: '備註',
    });
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '送出文件');
    assert.ok(event);
    let visit = snapshot.customers.find(item => item.name === '王先生').visits.find(item => item.eventId === event.id);
    assert.ok(visit);
    assert.equal(visit.completed, false);

    snapshot = await store.completeCase({ id: caseItem.id, eventId: event.id });
    visit = snapshot.customers.find(item => item.name === '王先生').visits.find(item => item.eventId === event.id);
    assert.ok(visit);
    assert.equal(visit.completed, true);
    assert.equal(visit.binding, 'case');
    assert.equal(visit.title, '送出文件');
    assert.equal(visit.date, '2026-12-28');

    snapshot = await store.uncompleteCase({ id: caseItem.id, eventId: event.id });
    visit = snapshot.customers.find(item => item.name === '王先生').visits.find(item => item.eventId === event.id);
    assert.ok(visit);
    assert.equal(visit.completed, false);
    assert.equal(visit.binding, 'case');
    assert.equal(visit.title, '送出文件');
  } finally { clean(dir); }
});

test('deleteCaseEvent removes the mirrored customer visit and preserves unrelated visits', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const created = await store.createCase({
      customer: '郭小妹', title: '刪除鏡像案件', next: '第一步', due: '2026-12-24',
    });
    const caseItem = created.cases.find(item => item.title === '刪除鏡像案件');
    assert.ok(caseItem);
    const beforeVisits = created.customers.find(item => item.name === '郭小妹').visits.slice();
    let snapshot = await store.addCaseEvent({
      id: caseItem.id, next: '會被刪除', due: '2026-12-28', note: '要刪的備註',
    });
    const event = snapshot.cases.find(item => item.id === caseItem.id).events.find(item => item.next === '會被刪除');
    assert.ok(event);
    assert.equal(snapshot.customers.find(item => item.name === '郭小妹').visits.length, beforeVisits.length + 1);

    snapshot = await store.deleteCaseEvent({ id: caseItem.id, eventId: event.id });
    const customer = snapshot.customers.find(item => item.name === '郭小妹');
    assert.equal(customer.visits.length, beforeVisits.length);
    assert.equal(customer.visits.some(item => item.eventId === event.id), false);
    assert.deepEqual(customer.visits, beforeVisits);
    const markdown = fs.readFileSync(path.join(dir, '客戶', '郭小妹.md'), 'utf8');
    assert.doesNotMatch(markdown, /會被刪除|要刪的備註/);
  } finally { clean(dir); }
});

test('computeInsuranceAge follows Taiwan FSC rounding and calendar edge cases', () => {
  assert.equal(computeInsuranceAge('1990-06-29', '2026-12-28'), 36);
  assert.equal(computeInsuranceAge('1990-06-29', '2026-12-29'), 36);
  assert.equal(computeInsuranceAge('1990-06-29', '2026-12-30'), 37);
  assert.equal(computeInsuranceAge('1996-05-10', '2026-11-11'), 31);
  assert.equal(computeInsuranceAge('1996-05-10', '2026-11-10'), 30);
  assert.equal(computeInsuranceAge('1996-05-10', '2026-05-10'), 30);
  assert.equal(computeInsuranceAge('1996-05-10', '2026-05-09'), 30);
  assert.equal(computeInsuranceAge('2000-02-29', '2025-08-29'), 25);
  assert.equal(computeInsuranceAge('2000-02-29', '2026-02-28'), 26);
  assert.equal(computeInsuranceAge('1990-08-31', '2026-02-28'), 35);
  assert.equal(computeInsuranceAge('1990-08-31', '2026-03-01'), 36);
  assert.equal(computeInsuranceAge('1990-08-31', '2024-02-29'), 33);
  assert.equal(computeInsuranceAge('1990-08-31', '2024-03-01'), 34);
  assert.equal(computeInsuranceAge('2026-06-01', '2026-12-01'), 0);
  assert.equal(computeInsuranceAge('2026-06-01', '2026-12-02'), 1);
  assert.equal(computeInsuranceAge('2026-12-22', '2026-12-22'), 0);
  assert.equal(computeInsuranceAge('2027-01-01', '2026-12-22'), null);
  assert.equal(computeInsuranceAge('abc', '2026-12-22'), null);
  assert.equal(computeInsuranceAge('2026-02-30', '2026-12-22'), null);
  assert.equal(computeInsuranceAge('1990-06-29', '2026-13-40'), null);
  assert.equal(computeInsuranceAge('1990-06-29', ''), null);
  assert.equal(computeInsuranceAge(null, '2026-12-22'), null);
});

test('customers support gender, birthday, age and address with insurance-age priority and validation', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCustomer({
      name: '新欄位客戶',
      gender: 'M',
      birthday: '75/05/12',
      age: 40,
      address: '  台北市信義區測試路 1 號  ',
      phone: '0912-555-666',
    });
    let customer = snapshot.customers.find(item => item.name === '新欄位客戶');
    assert.ok(customer);
    assert.equal(customer.gender, '男');
    assert.equal(customer.birthday, '1986-05-12');
    assert.equal(customer.age, null);
    assert.equal(customer.insuranceAge, computeInsuranceAge('1986-05-12', '2026-12-22'));
    assert.equal(customer.address, '台北市信義區測試路 1 號');
    let file = path.join(dir, '客戶', '新欄位客戶.md');
    let markdown = fs.readFileSync(file, 'utf8');
    let attrs = parseFrontmatter(markdown).attrs;
    assert.equal(attrs.性別, '男');
    assert.equal(attrs.生日, '1986-05-12');
    assert.equal(attrs.年齡, '');
    assert.equal(attrs.地址, '台北市信義區測試路 1 號');
    assert.ok(markdown.indexOf('姓名:') < markdown.indexOf('性別:'));
    assert.ok(markdown.indexOf('性別:') < markdown.indexOf('生日:'));
    assert.ok(markdown.indexOf('生日:') < markdown.indexOf('年齡:'));
    assert.ok(markdown.indexOf('年齡:') < markdown.indexOf('電話:'));
    assert.ok(markdown.indexOf('電話:') < markdown.indexOf('地址:'));
    assert.ok(markdown.indexOf('地址:') < markdown.indexOf('Email:'));

    snapshot = await store.createCustomer({
      name: '手動年齡客戶',
      性別: '女性',
      年齡: '35',
      地址: '台中市測試區',
    });
    let manual = snapshot.customers.find(item => item.name === '手動年齡客戶');
    assert.ok(manual);
    assert.equal(manual.gender, '女');
    assert.equal(manual.birthday, '');
    assert.equal(manual.age, 35);
    assert.equal(manual.insuranceAge, 35);
    assert.equal(manual.address, '台中市測試區');
    file = path.join(dir, '客戶', '手動年齡客戶.md');
    assert.equal(parseFrontmatter(fs.readFileSync(file, 'utf8')).attrs.年齡, '35');

    snapshot = await store.updateCustomer({ id: customer.id, address: '新北市板橋區新地址' });
    customer = snapshot.customers.find(item => item.id === customer.id);
    assert.equal(customer.gender, '男');
    assert.equal(customer.birthday, '1986-05-12');
    assert.equal(customer.age, null);
    assert.equal(customer.address, '新北市板橋區新地址');
    assert.equal(customer.insuranceAge, computeInsuranceAge('1986-05-12', '2026-12-22'));

    snapshot = await store.updateCustomer({ id: manual.id, 生日: '80/08/08', 年齡: 99 });
    manual = snapshot.customers.find(item => item.id === manual.id);
    assert.equal(manual.birthday, '1991-08-08');
    assert.equal(manual.age, null);
    assert.equal(manual.insuranceAge, computeInsuranceAge('1991-08-08', '2026-12-22'));
    assert.equal(parseFrontmatter(fs.readFileSync(file, 'utf8')).attrs.年齡, '');

    snapshot = await store.updateCustomer({ id: manual.id, birthday: '', age: 42 });
    manual = snapshot.customers.find(item => item.id === manual.id);
    assert.equal(manual.birthday, '');
    assert.equal(manual.age, 42);
    assert.equal(manual.insuranceAge, 42);

    const beforeFiles = fs.readdirSync(path.join(dir, '客戶')).sort();
    await rejectsCode(store.createCustomer({ name: '壞性別', gender: '外星人' }), 'gender-invalid');
    await rejectsCode(store.createCustomer({ name: '壞生日', birthday: '2026-02-30' }), 'birthday-invalid');
    await rejectsCode(store.createCustomer({ name: '壞生日2', 生日: 'foo' }), 'birthday-invalid');
    await rejectsCode(store.createCustomer({ name: '壞年齡', age: '35.5' }), 'age-invalid');
    await rejectsCode(store.createCustomer({ name: '壞年齡2', 年齡: 151 }), 'age-invalid');
    await rejectsCode(store.createCustomer({ name: '壞地址', address: 'x'.repeat(201) }), 'address-too-long');
    assert.deepEqual(fs.readdirSync(path.join(dir, '客戶')).sort(), beforeFiles);
    await rejectsCode(store.updateCustomer({ id: manual.id, gender: 'X' }), 'gender-invalid');
    await rejectsCode(store.updateCustomer({ id: manual.id, birthday: '1899-01-01' }), 'birthday-invalid');
    await rejectsCode(store.updateCustomer({ id: manual.id, age: -1 }), 'age-invalid');
    await rejectsCode(store.updateCustomer({ id: manual.id, address: 'x'.repeat(201) }), 'address-too-long');
  } finally { clean(dir); }
});

test('parseCustomer leniently handles malformed customer profile fields', () => {
  const dir = makeCopy();
  try {
    const file = path.join(dir, '客戶', '寬鬆客戶.md');
    fs.writeFileSync(file, [
      '---', '姓名: "寬鬆客戶"', '性別: "未知"', '生日: "not-a-date"', '年齡: "999"',
      '電話: ""', '地址: "  台北市測試路 9 號  "', 'Email: ""', '狀態: "C"', '標籤: []', '關係: []',
      '---', '', '# 寬鬆客戶', '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'), 'utf8');
    const customer = makeStore(dir).snapshot().customers.find(item => item.name === '寬鬆客戶');
    assert.ok(customer);
    assert.equal(customer.gender, '');
    assert.equal(customer.birthday, '');
    assert.equal(customer.age, null);
    assert.equal(customer.insuranceAge, null);
    assert.equal(customer.address, '台北市測試路 9 號');
  } finally { clean(dir); }
});

test('all 20 canonical demo customers expose gender, birthday, insuranceAge and address', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.customers.length, 20);
  for (const customer of snapshot.customers) {
    assert.ok(['男', '女'].includes(customer.gender), customer.name + ' gender');
    assert.match(customer.birthday, /^\d{4}-\d{2}-\d{2}$/, customer.name + ' birthday');
    assert.ok(Number.isInteger(customer.insuranceAge) && customer.insuranceAge >= 0, customer.name + ' insuranceAge');
    assert.equal(customer.age, null);
    assert.equal(customer.insuranceAge, computeInsuranceAge(customer.birthday, snapshot.today));
    assert.ok(typeof customer.address === 'string' && customer.address.length > 0, customer.name + ' address');
  }
  const wang = snapshot.customers.find(item => item.name === '王先生');
  assert.equal(wang.gender, '男');
  assert.equal(wang.birthday, '1983-05-12');
  assert.equal(wang.address, '台北市中山區民生東路二段 145 號 6 樓');
  assert.equal(wang.insuranceAge, computeInsuranceAge('1983-05-12', '2026-12-22'));
});

test('inspectVault reports a clean up-to-date vault with zero warnings', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-inspect-clean-'));
  const root = path.join(parent, 'CleanVault');
  try {
    initializeVault(root);
    seedVaultFiles(root);
    fs.writeFileSync(path.join(root, '客戶', '王先生.md'), [
      '---', '姓名: "王先生"', '客戶ID: "cust-clean-01"', '性別: "男"', '生日: "1983-05-12"', '年齡: ""',
      '電話: "0912-000-000"', '地址: "台北市中山區民生東路二段 145 號 6 樓"', 'Email: ""',
      '狀態: "C"', '標籤: []', '關係: []', '---', '', '# 王先生', '',
      '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '案件', '測試案件.md'), [
      '---', 'title: "測試案件"', '案件編號: ""', '客戶: "[[王先生]]"', '客戶ID: "cust-clean-01"',
      '狀態: "洽談中"', '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 測試案件', '',
      '## 基本資料', '- 險種：醫療', '', '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '例行', '晨會.md'), [
      '---', 'title: "晨會"', 'type: recurring', 'isTask: true', '分類: "每日例行"',
      'startRecur: 2026-12-21', '---', '', '# 晨會', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '行程', '2026-12-30 拜訪.md'), [
      '---', 'id: "self-1"', 'title: "拜訪"', 'date: 2026-12-30', 'allDay: true',
      'binding: "self"', '---', '', '# 拜訪', '',
    ].join('\n'), 'utf8');

    const report = inspectVault(root);
    assert.equal(report.status, 'ok');
    assert.equal(report.summary.warningCount, 0);
    assert.equal(report.path, path.resolve(root));
    assert.equal(report.vaultName, 'CleanVault');
    assert.deepEqual(report.missingFolders, []);
    assert.deepEqual(report.missingTemplates, []);
    assert.deepEqual(report.legacyItems, []);
    assert.deepEqual(report.categories.map(category => category.key), [
      'structure', 'customers', 'cases', 'routines', 'selfEvents', 'templates',
    ]);
    for (const category of report.categories) {
      assert.equal(category.issueCount, 0, category.key + ' issueCount');
      assert.deepEqual(category.missingFields, {}, category.key + ' missingFields');
      assert.deepEqual(category.items, [], category.key + ' items');
      assert.equal(category.truncated, false, category.key + ' truncated');
    }
    assert.deepEqual(report.summary.customers, { total: 1, issues: 0 });
    assert.deepEqual(report.summary.cases, { total: 1, issues: 0 });
    assert.deepEqual(report.summary.routines, { total: 1, issues: 0 });
    assert.deepEqual(report.summary.selfEvents, { total: 1, issues: 0 });

    const missingPath = path.join(parent, 'does-not-exist');
    assert.throws(() => inspectVault(missingPath), error => {
      assert.equal(error.code, 'path-not-found');
      return true;
    });
    const filePath = path.join(parent, 'not-a-directory.txt');
    fs.writeFileSync(filePath, 'x', 'utf8');
    assert.throws(() => inspectVault(filePath), error => {
      assert.equal(error.code, 'path-invalid');
      return true;
    });
  } finally { removeDirectory(parent); }
});

test('inspectVault reports missing folders, legacy fields, outdated templates and exact missing-field counts', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-inspect-legacy-'));
  const root = path.join(parent, 'LegacyVault');
  try {
    fs.mkdirSync(path.join(root, '客戶'), { recursive: true });
    fs.mkdirSync(path.join(root, '案件'), { recursive: true });
    fs.mkdirSync(path.join(root, '例行'), { recursive: true });
    fs.mkdirSync(path.join(root, '範本'), { recursive: true });

    for (let index = 1; index <= 5; index += 1) {
      fs.writeFileSync(path.join(root, '客戶', `客戶${index}.md`), [
        '---', `姓名: "客戶${index}"`, '電話: "0912-000-000"', 'Email: ""', '狀態: "C"',
        '標籤: []', '關係: []', 'tags: []', '---', '', `# 客戶${index}`, '', '## 拜訪紀錄', '',
      ].join('\n'), 'utf8');
    }

    fs.writeFileSync(path.join(root, '案件', '舊案件.md'), [
      '---', 'title: "舊案件"', '客戶: "客戶1"', '狀態: "洽談中"', '標籤: "醫療"',
      '下一步: "追蹤"', 'due: 2026-12-30', '類型: "新投保"', 'tags: []', '---', '',
      '# 舊案件', '', '## 進度紀錄', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '案件', '壞案件.md'), [
      '---', 'title: "壞案件"', '客戶: "不存在客戶"', '狀態: "洽談中"', '---', '',
      '# 壞案件', '',
    ].join('\n'), 'utf8');

    fs.writeFileSync(path.join(root, '例行', '舊例.md'), [
      '---', 'title: "舊例"', 'type: recurring', 'isTask: true', '分類: "每日例行"',
      'startRecur: 2026-12-21', 'endRecur: 2026-12-31', '---', '', '# 舊例', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '例行', '2026-12-21 舊例.md'), [
      '---', 'title: "舊例"', 'date: "2026-12-21"', 'recurringEventId: "舊例.md"', '---', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '例行', '壞例.md'), [
      '---', 'type: recurring', 'type2: "ignored"', 'startRecur: "not-a-date"', '---', '',
      '# 壞例', '',
    ].join('\n'), 'utf8');

    fs.mkdirSync(path.join(root, '行程'), { recursive: true });
    fs.writeFileSync(path.join(root, '行程', '2026-12-30 好行程.md'), [
      '---', 'id: "self-good"', 'title: "好行程"', 'date: 2026-12-30', '---', '',
    ].join('\n'), 'utf8');
    fs.writeFileSync(path.join(root, '行程', '壞行程.md'), [
      '---', 'id: "self-bad"', 'date: "not-a-date"', '---', '',
    ].join('\n'), 'utf8');

    fs.writeFileSync(path.join(root, '範本', '代辦事項範本.md'), '---\ntitle: "代辦事項名稱"\n---\n', 'utf8');
    fs.writeFileSync(path.join(root, '範本', '客戶範本.md'), '---\n姓名:\n電話:\n---\n', 'utf8');

    const report = inspectVault(root);
    assert.equal(report.status, 'warnings');
    assert.deepEqual(report.missingFolders, ['每日']);
    assert.deepEqual(report.missingTemplates, [
      '00_使用說明.md', '範本/案件範本.md', '範本/待辦事項範本.md', '範本/每日筆記範本.md',
    ]);

    const customers = report.categories.find(category => category.key === 'customers');
    assert.equal(customers.checked, 5);
    assert.equal(customers.issueCount, 20);
    assert.deepEqual(customers.missingFields, { '客戶ID': 5, '性別': 5, '生日 / 年齡': 5, '地址': 5 });
    assert.equal(customers.truncated, false);

    const cases = report.categories.find(category => category.key === 'cases');
    assert.equal(cases.checked, 2);
    assert.equal(cases.issueCount, 9);
    assert.deepEqual(cases.missingFields, {
      '客戶ID': 2, '客戶未使用 Obsidian 連結': 2,
      '標籤': 1, '下一步': 1, 'due': 1, '## 進度紀錄': 1, '客戶不存在：不存在客戶': 1,
    });

    const routines = report.categories.find(category => category.key === 'routines');
    assert.equal(routines.checked, 2);
    assert.equal(routines.issueCount, 4);
    assert.deepEqual(routines.missingFields, { title: 1, isTask: 1, '分類': 1, startRecur: 1 });

    const selfEvents = report.categories.find(category => category.key === 'selfEvents');
    assert.equal(selfEvents.checked, 2);
    assert.equal(selfEvents.issueCount, 2);
    assert.deepEqual(selfEvents.missingFields, { title: 1, date: 1 });

    assert.ok(report.legacyItems.includes('偵測到舊版範本「範本/代辦事項範本.md」，請改名為「範本/待辦事項範本.md」。'));
    assert.ok(report.legacyItems.some(item => item.includes('範本/客戶範本.md') && item.includes('性別')));
    assert.ok(report.legacyItems.some(item => item.includes('案件/舊案件.md') && item.includes('類型')));
    assert.ok(report.legacyItems.some(item => item.includes('案件/舊案件.md') && item.includes('tags')));
    assert.ok(report.legacyItems.some(item => item.includes('例行/舊例.md') && item.includes('endRecur')));
    assert.equal(report.legacyItems.length, 10);
    assert.equal(report.summary.warningCount, 50);
    assert.equal(report.summary.missingFoldersCount, 1);
    assert.equal(report.summary.missingTemplatesCount, 4);
  } finally { removeDirectory(parent); }
});

test('duplicate-named customers bind cases, mirror visits and isolate rename/delete', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    let snapshot = await store.createCustomer({ name: '同名客戶', phone: '0912-111-001' });
    snapshot = await store.createCustomer({ name: '同名客戶', phone: '0912-111-002' });
    const duplicates = snapshot.customers.filter(customer => customer.name === '同名客戶');
    assert.equal(duplicates.length, 2);
    const first = duplicates.find(customer => customer.id === '同名客戶');
    const second = duplicates.find(customer => customer.id === '同名客戶-2');
    assert.ok(first);
    assert.ok(second);
    assert.match(first.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    assert.match(second.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    assert.notEqual(first.customerId, second.customerId);

    await rejectsCode(
      store.createCase({ customer: '同名客戶', title: '模糊案件', next: '追蹤', due: '2026-12-30' }),
      'customer-ambiguous',
    );

    snapshot = await store.createCase({
      customerId: first.customerId, title: '同名案件一', next: '追蹤一', due: '2026-12-30',
    });
    snapshot = await store.createCase({
      customerFileId: second.id, title: '同名案件二', next: '追蹤二', due: '2026-12-31',
    });
    const caseOne = snapshot.cases.find(item => item.title === '同名案件一');
    const caseTwo = snapshot.cases.find(item => item.title === '同名案件二');
    assert.equal(caseOne.customerFileId, '同名客戶');
    assert.equal(caseOne.customerId, first.customerId);
    assert.equal(caseTwo.customerFileId, '同名客戶-2');
    assert.equal(caseTwo.customerId, second.customerId);
    const caseOneRaw = fs.readFileSync(path.join(dir, '案件', caseOne.id + '.md'), 'utf8');
    const caseTwoRaw = fs.readFileSync(path.join(dir, '案件', caseTwo.id + '.md'), 'utf8');
    assert.match(caseOneRaw, /^客戶: "\[\[同名客戶\]\]"$/m);
    assert.match(caseOneRaw, new RegExp('^客戶ID: "' + first.customerId + '"$', 'm'));
    assert.match(caseTwoRaw, /^客戶: "\[\[同名客戶-2\|同名客戶\]\]"$/m);
    assert.match(caseTwoRaw, new RegExp('^客戶ID: "' + second.customerId + '"$', 'm'));

    snapshot = await store.addCaseEvent({ id: caseOne.id, next: '事件一', due: '2027-01-02', note: '備註一' });
    snapshot = await store.addCaseEvent({ id: caseTwo.id, next: '事件二', due: '2027-01-03', note: '備註二' });
    const visitOne = snapshot.customers.find(item => item.id === '同名客戶').visits.find(visit => visit.title === '事件一');
    const visitTwo = snapshot.customers.find(item => item.id === '同名客戶-2').visits.find(visit => visit.title === '事件二');
    assert.ok(visitOne);
    assert.ok(visitTwo);
    assert.equal(snapshot.customers.find(item => item.id === '同名客戶').visits.some(visit => visit.title === '事件二'), false);
    assert.equal(snapshot.customers.find(item => item.id === '同名客戶-2').visits.some(visit => visit.title === '事件一'), false);

    snapshot = await store.createCustomer({
      name: '同名朋友',
      relations: [first.customerId, second.id],
    });
    const friend = snapshot.customers.find(item => item.name === '同名朋友');
    assert.deepEqual(friend.relationIds.slice().sort(), ['同名客戶', '同名客戶-2'].sort());
    assert.equal(
      fs.readFileSync(path.join(dir, '客戶', '同名客戶.md'), 'utf8').match(/^關係: .*$/m)?.[0],
      '關係: ["[[同名朋友]]"]',
    );
    assert.equal(
      fs.readFileSync(path.join(dir, '客戶', '同名客戶-2.md'), 'utf8').match(/^關係: .*$/m)?.[0],
      '關係: ["[[同名朋友]]"]',
    );

    // Renaming the second duplicate updates only its own case and relation mirrors.
    snapshot = await store.updateCustomer({ id: '同名客戶-2', name: '改名客戶' });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '同名客戶-2.md')), false);
    assert.equal(fs.existsSync(path.join(dir, '客戶', '改名客戶.md')), true);
    const caseOneAfterRename = snapshot.cases.find(item => item.id === caseOne.id);
    const caseTwoAfterRename = snapshot.cases.find(item => item.id === caseTwo.id);
    assert.equal(caseOneAfterRename.customer, '同名客戶');
    assert.equal(caseOneAfterRename.customerFileId, '同名客戶');
    assert.equal(caseOneAfterRename.customerId, first.customerId);
    assert.equal(caseTwoAfterRename.customer, '改名客戶');
    assert.equal(caseTwoAfterRename.customerFileId, '改名客戶');
    assert.equal(caseTwoAfterRename.customerId, second.customerId);
    assert.equal(
      fs.readFileSync(path.join(dir, '客戶', '同名朋友.md'), 'utf8').match(/^關係: .*$/m)?.[0],
      '關係: ["[[同名客戶]]","[[改名客戶]]"]',
    );

    // Deleting the first duplicate removes only its own relation mirror.
    snapshot = await store.deleteCustomer({ id: '同名客戶' });
    assert.equal(fs.existsSync(path.join(dir, '客戶', '同名客戶.md')), false);
    assert.equal(snapshot.customers.some(item => item.id === '同名客戶'), false);
    assert.ok(snapshot.customers.some(item => item.id === '改名客戶'));
    assert.equal(
      fs.readFileSync(path.join(dir, '客戶', '同名朋友.md'), 'utf8').match(/^關係: .*$/m)?.[0],
      '關係: ["[[改名客戶]]"]',
    );
    assert.equal(
      fs.readFileSync(path.join(dir, '客戶', '改名客戶.md'), 'utf8').match(/^關係: .*$/m)?.[0],
      '關係: ["[[同名朋友]]"]',
    );
  } finally { clean(dir); }
});

test('legacy plain-text cases read/link and inspectVault warns until lazily upgraded', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-legacy-case-'));
  const root = path.join(parent, 'LegacyCaseVault');
  try {
    initializeVault(root);
    seedVaultFiles(root);
    const customerFile = path.join(root, '客戶', '王先生.md');
    fs.writeFileSync(customerFile, [
      '---', '姓名: "王先生"', '性別: "男"', '生日: "1983-05-12"', '年齡: ""',
      '電話: "0912-000-000"', '地址: "台北市中山區民生東路二段 145 號 6 樓"', 'Email: ""',
      '狀態: "C"', '標籤: []', '關係: []', '---', '', '# 王先生', '',
      '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n'), 'utf8');
    const caseFile = path.join(root, '案件', '舊格式案件.md');
    fs.writeFileSync(caseFile, [
      '---', 'title: "舊格式案件"', '案件編號: ""', '客戶: 王先生', '狀態: "洽談中"',
      '標籤: "測試"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 舊格式案件', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');

    const store = createVaultStore({ root, clock: () => FIXED_NOW });
    let snapshot = store.snapshot();
    const legacyCase = snapshot.cases.find(item => item.id === '舊格式案件');
    assert.equal(legacyCase.customer, '王先生');
    assert.equal(legacyCase.customerFileId, '王先生');
    assert.equal(legacyCase.customerIsWikilink, false);
    assert.deepEqual(snapshot.customers.find(item => item.id === '王先生').caseIds, ['舊格式案件']);

    let report = inspectVault(root);
    const customersCategory = report.categories.find(category => category.key === 'customers');
    const casesCategory = report.categories.find(category => category.key === 'cases');
    assert.deepEqual(customersCategory.missingFields, { '客戶ID': 1 });
    assert.deepEqual(casesCategory.missingFields, { '客戶ID': 1, '客戶未使用 Obsidian 連結': 1 });
    assert.equal(report.summary.warningCount, 3);

    snapshot = await store.updateCustomer({ id: '王先生', phone: '0912-000-999' });
    const upgradedCustomer = snapshot.customers.find(item => item.id === '王先生');
    assert.match(upgradedCustomer.customerId, /^cust-\d{8}-[0-9a-f]{6}$/);
    const upgradedCase = snapshot.cases.find(item => item.id === '舊格式案件');
    assert.equal(upgradedCase.customerIsWikilink, true);
    assert.equal(upgradedCase.customerFileId, '王先生');
    assert.equal(upgradedCase.customerId, upgradedCustomer.customerId);
    const upgradedRaw = fs.readFileSync(caseFile, 'utf8');
    assert.match(upgradedRaw, /^客戶: "\[\[王先生\]\]"$/m);
    assert.match(upgradedRaw, new RegExp('^客戶ID: "' + upgradedCustomer.customerId + '"$', 'm'));
    report = inspectVault(root);
    assert.equal(report.summary.warningCount, 0);
    assert.equal(report.status, 'ok');
  } finally { removeDirectory(parent); }
});

test('syncVaultIdentityLinks strips legacy 基本資料 and residual 保單號 while staying idempotent', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-legacy-details-'));
  const root = path.join(parent, 'LegacyDetailsVault');
  try {
    fs.mkdirSync(path.join(root, '客戶'), { recursive: true });
    fs.mkdirSync(path.join(root, '案件'), { recursive: true });
    const customerNote = (name, id) => [
      '---', `姓名: "${name}"`, `客戶ID: "${id}"`, '電話: "0912-000-000"', 'Email: ""', '狀態: "C"',
      '標籤: []', '關係: []', '---', '', `# ${name}`, '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '',
    ].join('\n');
    fs.writeFileSync(path.join(root, '客戶', '王先生.md'), customerNote('王先生', 'cust-legacy-01'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '重複甲.md'), customerNote('重複人', 'cust-dup-01'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '重複乙.md'), customerNote('重複人', 'cust-dup-02'), 'utf8');

    const fullLegacyFile = path.join(root, '案件', '舊制基本資料案件.md');
    fs.writeFileSync(fullLegacyFile, [
      '---', 'title: "舊制基本資料案件"', '案件編號: "CASE-1"', '保單號: "POL-FM-1"',
      '客戶: "[[王先生]]"', '客戶ID: "cust-legacy-01"',
      '狀態: "洽談中"', '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 舊制基本資料案件', '',
      '> [!info] 下一步', '> **追蹤**　·　到期日：2026-12-30',
      '> 辦完後：改最上面的 `下一步` 和 `due`，再把新進度記在下面（最新放最上面）。', '',
      '## 基本資料', '- 險種：醫療', '- 保單號：POL-LEGACY-1', '- 聯絡方式：0912-000-000', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');

    // Non-legacy custom lines survive while legacy lines are stripped.
    const customFile = path.join(root, '案件', '自訂基本資料案件.md');
    fs.writeFileSync(customFile, [
      '---', 'title: "自訂基本資料案件"', '案件編號: ""', '客戶: "[[王先生]]"', '客戶ID: "cust-legacy-01"',
      '狀態: "洽談中"', '標籤: ""', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 自訂基本資料案件', '',
      '## 基本資料', '- 業務員：小美', '- 險種：意外險', '', '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');

    // Ambiguous customer: never guess link/ID, but still clean legacy 保單號 and 基本資料.
    const ambiguousFile = path.join(root, '案件', '模糊基本資料案件.md');
    fs.writeFileSync(ambiguousFile, [
      '---', 'title: "模糊基本資料案件"', '案件編號: "AMB-1"', '保單號: "POL-AMB-FM"',
      '客戶: 重複人', '狀態: "洽談中"',
      '標籤: ""', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', '# 模糊基本資料案件', '',
      '## 基本資料', '- 險種：醫療', '- 保單號：POL-AMB-9', '- 聯絡方式：0912-000-000', '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n'), 'utf8');

    const first = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(first.casesUpdated, 3);
    assert.equal(first.totalUpdated, 3);
    assert.deepEqual(first.errors, []);
    assert.deepEqual(first.skippedAmbiguousCases, ['案件/模糊基本資料案件.md']);

    const fullText = fs.readFileSync(fullLegacyFile, 'utf8');
    assert.match(fullText, /^案件編號: "CASE-1"\n客戶: /m);
    assert.doesNotMatch(fullText, /^保單號:/m);
    assert.doesNotMatch(fullText, /POL-FM-1|POL-LEGACY-1/);
    assert.doesNotMatch(fullText, /## 基本資料/);
    assert.doesNotMatch(fullText, /險種|聯絡方式/);
    assert.match(fullText, /> 辦完後：[^\n]*\n\n## 進度紀錄/);

    const customText = fs.readFileSync(customFile, 'utf8');
    assert.match(customText, /## 基本資料\n- 業務員：小美\n\n## 進度紀錄/);
    assert.doesNotMatch(customText, /險種/);
    assert.doesNotMatch(customText, /^保單號:/m);

    const ambiguousText = fs.readFileSync(ambiguousFile, 'utf8');
    assert.match(ambiguousText, /^案件編號: "AMB-1"\n客戶: 重複人$/m);
    assert.doesNotMatch(ambiguousText, /^保單號:/m);
    assert.doesNotMatch(ambiguousText, /POL-AMB-FM|POL-AMB-9/);
    assert.match(ambiguousText, /^客戶: 重複人$/m);
    assert.doesNotMatch(ambiguousText, /客戶ID:/);
    assert.doesNotMatch(ambiguousText, /## 基本資料/);
    assert.doesNotMatch(ambiguousText, /險種|聯絡方式/);

    const beforeSecond = new Map();
    for (const folder of ['客戶', '案件']) {
      for (const name of fs.readdirSync(path.join(root, folder))) {
        beforeSecond.set(folder + '/' + name, fs.readFileSync(path.join(root, folder, name), 'utf8'));
      }
    }
    const second = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(second.casesUpdated, 0);
    assert.equal(second.totalUpdated, 0);
    assert.deepEqual(second.skippedAmbiguousCases, ['案件/模糊基本資料案件.md']);
    for (const [relative, content] of beforeSecond) {
      assert.equal(fs.readFileSync(path.join(root, relative), 'utf8'), content, relative + ' unchanged');
    }
  } finally { removeDirectory(parent); }
});

test('syncVaultIdentityLinks normalizes legacy stage statuses and strips legacy frontmatter keys idempotently', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-legacy-statuses-'));
  const root = path.join(parent, 'LegacyStatusVault');
  try {
    for (const dir of ['客戶', '案件', '例行']) fs.mkdirSync(path.join(root, dir), { recursive: true });
    const customerNote = (name, id, extra = []) => [
      '---', `姓名: "${name}"`, `客戶ID: "${id}"`, '性別: "男"', '生日: "1983-05-12"', '年齡: ""',
      '電話: "0912-000-000"', '地址: "台北市測試路 1 號"', 'Email: ""', '狀態: "C"', '標籤: []', '關係: []',
      ...extra, '---', '', `# ${name}`, '', '## 備註', '', '## 拜訪紀錄', '', '## 關聯案件', '',
    ].join('\n');
    fs.writeFileSync(
      path.join(root, '客戶', '王先生.md'),
      customerNote('王先生', 'cust-status-01', ['tags: []', 'title: "舊客戶標題"']),
      'utf8',
    );
    fs.writeFileSync(path.join(root, '客戶', '陳小姐.md'), customerNote('陳小姐', 'cust-status-02'), 'utf8');

    const caseNote = (title, status, extra = []) => [
      '---', `title: "${title}"`, '案件編號: ""', '客戶: "[[王先生]]"', '客戶ID: "cust-status-01"',
      `狀態: "${status}"`, '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', ...extra, '---', '', `# ${title}`, '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n');
    const legacyStageFiles = {
      '洽談中案件.md': '洽談中',
      '待體檢案件.md': '待體檢',
      '待簽回案件.md': '待簽回',
      '送件中案件.md': '送件中',
      '待補件案件.md': '待補件',
      '審核中案件.md': '審核中',
    };
    for (const [file, status] of Object.entries(legacyStageFiles)) {
      fs.writeFileSync(path.join(root, '案件', file), caseNote(file.slice(0, -3), status), 'utf8');
    }
    fs.writeFileSync(path.join(root, '案件', '已結案案件.md'), caseNote('已結案案件', '已結案'), 'utf8');
    const openCanonical = caseNote('進行中案件', '進行中');
    fs.writeFileSync(path.join(root, '案件', '進行中案件.md'), openCanonical, 'utf8');
    fs.writeFileSync(path.join(root, '案件', '舊欄位案件.md'), caseNote('舊欄位案件', '進行中', [
      '保單號: "POL-OLD"', '類型: "新投保"', 'tags: []',
    ]), 'utf8');

    fs.writeFileSync(path.join(root, '例行', '舊例.md'), [
      '---', 'title: "舊例"', 'type: recurring', 'isTask: true', '分類: "每日例行"',
      'startRecur: 2026-12-21', 'endRecur: 2026-12-31', '---', '', '# 舊例', '',
    ].join('\n'), 'utf8');
    const overrideText = [
      '---', 'title: "舊例"', 'date: "2026-12-21"', 'recurringEventId: "舊例.md"', 'endRecur: 2026-12-21', '---', '',
    ].join('\n');
    fs.writeFileSync(path.join(root, '例行', '2026-12-21 舊例.md'), overrideText, 'utf8');

    const first = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(first.customersUpdated, 1);
    assert.equal(first.casesUpdated, 7);
    assert.equal(first.routinesUpdated, 1);
    assert.equal(first.totalUpdated, 9);
    assert.deepEqual(first.errors, []);

    for (const file of Object.keys(legacyStageFiles)) {
      const text = fs.readFileSync(path.join(root, '案件', file), 'utf8');
      assert.match(text, /^狀態: "進行中"$/m, file);
    }
    assert.match(
      fs.readFileSync(path.join(root, '案件', '已結案案件.md'), 'utf8'),
      /^狀態: "已結案"$/m,
    );
    assert.equal(fs.readFileSync(path.join(root, '案件', '進行中案件.md'), 'utf8'), openCanonical);

    const legacyCaseText = fs.readFileSync(path.join(root, '案件', '舊欄位案件.md'), 'utf8');
    assert.doesNotMatch(legacyCaseText, /^保單號:/m);
    assert.doesNotMatch(legacyCaseText, /^類型:/m);
    assert.doesNotMatch(legacyCaseText, /^tags:/m);
    assert.match(legacyCaseText, /^狀態: "進行中"$/m);

    const customerText = fs.readFileSync(path.join(root, '客戶', '王先生.md'), 'utf8');
    assert.doesNotMatch(customerText, /^tags:/m);
    assert.doesNotMatch(customerText, /^title:/m);
    assert.match(customerText, /^姓名: "王先生"$/m);

    const routineText = fs.readFileSync(path.join(root, '例行', '舊例.md'), 'utf8');
    assert.doesNotMatch(routineText, /^endRecur:/m);
    assert.equal(
      fs.readFileSync(path.join(root, '例行', '2026-12-21 舊例.md'), 'utf8'),
      overrideText,
      'single-day overrides are skipped',
    );

    const snapshotBeforeSecond = new Map();
    for (const folder of ['客戶', '案件', '例行']) {
      for (const name of fs.readdirSync(path.join(root, folder))) {
        snapshotBeforeSecond.set(folder + '/' + name, fs.readFileSync(path.join(root, folder, name), 'utf8'));
      }
    }
    const second = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(second.customersUpdated, 0);
    assert.equal(second.casesUpdated, 0);
    assert.equal(second.routinesUpdated, 0);
    assert.equal(second.totalUpdated, 0);
    for (const [relative, content] of snapshotBeforeSecond) {
      assert.equal(fs.readFileSync(path.join(root, relative), 'utf8'), content, relative + ' unchanged');
    }
  } finally { removeDirectory(parent); }
});

test('syncVaultIdentityLinks backfills ids, wikilinks and relations idempotently', () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-backfill-'));
  const root = path.join(parent, 'LegacyVault');
  try {
    fs.mkdirSync(path.join(root, '客戶'), { recursive: true });
    fs.mkdirSync(path.join(root, '案件'), { recursive: true });

    const customerNote = (name, relationLine) => [
      '---', `姓名: "${name}"`, '電話: "0912-000-000"', 'Email: ""', '狀態: "C"',
      '標籤: []', relationLine, '---', '', `# ${name}`, '', '## 備註', '', '## 拜訪紀錄', '',
      '## 關聯案件', '![[客戶案件.base#客戶案件]]', '',
    ].join('\n');
    fs.writeFileSync(path.join(root, '客戶', '王先生.md'), customerNote('王先生', '關係: ["林太太","重複人","未知人士"]'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '林太太.md'), customerNote('林太太', '關係: ["王先生","[[王先生]]"]'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '王小明.md'), customerNote('王小明', '關係: []'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '王小明-2.md'), customerNote('王小明', '關係: []'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '重複甲.md'), customerNote('重複人', '關係: []'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '重複乙.md'), customerNote('重複人', '關係: []'), 'utf8');
    fs.writeFileSync(path.join(root, '客戶', '無前言.md'), '# 無前言\n', 'utf8');

    const caseNote = (title, customerLine) => [
      '---', `title: "${title}"`, '案件編號: ""', customerLine, '狀態: "進行中"',
      '標籤: "醫療"', '下一步: "追蹤"', 'due: 2026-12-30', '---', '', `# ${title}`, '',
      '## 進度紀錄', '', '### 2026-12-22｜建立案件', '- 建立案件', '',
    ].join('\n');
    fs.writeFileSync(path.join(root, '案件', '舊格式案件.md'), caseNote('舊格式案件', '客戶: 王先生'), 'utf8');
    fs.writeFileSync(path.join(root, '案件', '重複案件.md'), caseNote('重複案件', '客戶: "[[王小明-2]]"'), 'utf8');
    fs.writeFileSync(path.join(root, '案件', '已有連結案件.md'), caseNote('已有連結案件', '客戶: "[[林太太]]"'), 'utf8');
    const ambiguousCaseText = caseNote('模糊案件', '客戶: 重複人');
    fs.writeFileSync(path.join(root, '案件', '模糊案件.md'), ambiguousCaseText, 'utf8');
    fs.writeFileSync(path.join(root, '案件', '無前言案件.md'), '# 無前言案件\n', 'utf8');

    const first = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(first.customersUpdated, 6);
    assert.equal(first.casesUpdated, 3);
    assert.equal(first.relationsUpdated, 2);
    assert.equal(first.totalUpdated, 9);
    assert.deepEqual(first.skippedAmbiguousCases, ['案件/模糊案件.md']);
    assert.deepEqual(first.errors, []);

    const idOf = relative => {
      const match = new RegExp('^客戶ID: "(cust-\\d{8}-[0-9a-f]{6})"$', 'm')
        .exec(fs.readFileSync(path.join(root, relative), 'utf8'));
      return match ? match[1] : '';
    };
    const wangId = idOf('客戶/王先生.md');
    const linId = idOf('客戶/林太太.md');
    const dupId = idOf('客戶/王小明.md');
    const dup2Id = idOf('客戶/王小明-2.md');
    for (const id of [wangId, linId, dupId, dup2Id]) {
      assert.match(id, /^cust-20261222-[0-9a-f]{6}$/);
      assert.equal(id.includes('demo'), false);
    }
    const wangText = fs.readFileSync(path.join(root, '客戶', '王先生.md'), 'utf8');
    assert.match(wangText, /^姓名: "王先生"\n客戶ID: "cust-\d{8}-[0-9a-f]{6}"$/m);

    assert.match(
      fs.readFileSync(path.join(root, '客戶', '王先生.md'), 'utf8'),
      /^關係: \["\[\[林太太\]\]","重複人","未知人士"\]$/m,
    );
    assert.match(
      fs.readFileSync(path.join(root, '客戶', '林太太.md'), 'utf8'),
      /^關係: \["\[\[王先生\]\]"\]$/m,
    );

    const oldCase = fs.readFileSync(path.join(root, '案件', '舊格式案件.md'), 'utf8');
    assert.match(oldCase, /^客戶: "\[\[王先生\]\]"\n客戶ID: "cust-\d{8}-[0-9a-f]{6}"$/m);
    assert.match(oldCase, new RegExp('^客戶ID: "' + wangId + '"$', 'm'));

    const dupCase = fs.readFileSync(path.join(root, '案件', '重複案件.md'), 'utf8');
    assert.match(dupCase, /^客戶: "\[\[王小明-2\|王小明\]\]"$/m);
    assert.match(dupCase, new RegExp('^客戶ID: "' + dup2Id + '"$', 'm'));

    const linkedCase = fs.readFileSync(path.join(root, '案件', '已有連結案件.md'), 'utf8');
    assert.match(linkedCase, /^客戶: "\[\[林太太\]\]"\n客戶ID: "cust-\d{8}-[0-9a-f]{6}"$/m);
    assert.match(linkedCase, new RegExp('^客戶ID: "' + linId + '"$', 'm'));

    assert.equal(fs.readFileSync(path.join(root, '案件', '模糊案件.md'), 'utf8'), ambiguousCaseText);
    assert.equal(fs.readFileSync(path.join(root, '客戶', '無前言.md'), 'utf8'), '# 無前言\n');
    assert.equal(fs.readFileSync(path.join(root, '案件', '無前言案件.md'), 'utf8'), '# 無前言案件\n');

    const snapshotBeforeSecond = new Map();
    for (const folder of ['客戶', '案件']) {
      for (const name of fs.readdirSync(path.join(root, folder))) {
        snapshotBeforeSecond.set(folder + '/' + name, fs.readFileSync(path.join(root, folder, name), 'utf8'));
      }
    }
    const second = syncVaultIdentityLinks(root, FIXED_NOW);
    assert.equal(second.customersUpdated, 0);
    assert.equal(second.casesUpdated, 0);
    assert.equal(second.relationsUpdated, 0);
    assert.equal(second.totalUpdated, 0);
    assert.deepEqual(second.errors, []);
    for (const [relative, content] of snapshotBeforeSecond) {
      assert.equal(fs.readFileSync(path.join(root, relative), 'utf8'), content, relative + ' unchanged');
    }

    // On a non-ambiguous vault, inspectVault no longer reports 客戶ID / wikilink issues.
    fs.unlinkSync(path.join(root, '案件', '模糊案件.md'));
    fs.unlinkSync(path.join(root, '客戶', '無前言.md'));
    fs.unlinkSync(path.join(root, '案件', '無前言案件.md'));
    const report = inspectVault(root);
    for (const key of ['customers', 'cases']) {
      const category = report.categories.find(item => item.key === key);
      assert.equal('客戶ID' in category.missingFields, false, key + ' no missing 客戶ID');
      assert.equal('客戶未使用 Obsidian 連結' in category.missingFields, false, key + ' no plain links');
    }
  } finally { removeDirectory(parent); }
});
