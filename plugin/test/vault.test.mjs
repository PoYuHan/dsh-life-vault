import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createVaultStore, initializeVault, parseFrontmatter, todayInTaipei } from '../lib/vault.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const demoVault = path.resolve(here, '..', '..', 'demo-vault');
const FIXED_NOW = new Date('2026-12-22T15:00:00.000Z');
const FIXED_ISO = '2026-12-22T23:00:00.000+08:00';

function makeCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-test-'));
  fs.cpSync(demoVault, dir, { recursive: true });
  return dir;
}
function makeStore(dir) {
  return createVaultStore({ root: dir, clock: () => FIXED_NOW });
}
function clean(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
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
    for (const sub of ['.obsidian', '案件', '客戶', '例行', '每日', '範本']) {
      assert.ok(fs.statSync(path.join(root, sub)).isDirectory(), sub + ' folder created');
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'app.json'), 'utf8')).constructor, Object);
    const snapshot = createVaultStore({ root, clock: () => FIXED_NOW }).snapshot();
    assert.equal(snapshot.cases.length, 0);
    assert.equal(snapshot.customers.length, 0);
    assert.equal(snapshot.routines.length, 0);
    assert.equal(snapshot.todayDay.tasks.length, 0);
    assert.throws(() => initializeVault(root), /不是空的/);
  } finally { fs.rmSync(parent, { recursive: true, force: true }); }
});

test('snapshot is month-based and follows the vault format', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.month, '2026-12');
  assert.deepEqual(snapshot.range, { start: '2026-11-30', end: '2027-01-03', month: '2026-12' });
  assert.equal(snapshot.days.length, 35);
  assert.equal(snapshot.days.filter(day => day.inMonth).length, 31);
  assert.equal(snapshot.days[0].date, '2026-11-30');
  assert.equal(snapshot.days[snapshot.days.length - 1].date, '2027-01-03');
  assert.deepEqual(snapshot.statusOrder, ['洽談中', '待體檢', '待簽回', '送件中', '待補件', '審核中', '已結案']);
  assert.equal(snapshot.cases.length, 6);
  assert.equal(snapshot.customers.length, 6);
  const wang = snapshot.customers.find(customer => customer.name === '王先生');
  assert.ok(wang);
  assert.equal(wang.phone, '0912-000-000');
  assert.deepEqual(wang.caseIds, ['理賠-王先生-意外骨折']);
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
    const before = store.snapshot().cases.find(item => item.id === '新投保-陳小姐-醫療險');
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
    let morning = fs.readFileSync(morningFile, 'utf8');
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
    let text = fs.readFileSync(file, 'utf8');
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

    await rejectsCode(store.createCustomer({ name: '新客戶' }), 'customer-exists');
    await rejectsCode(store.createCustomer({ name: '' }), 'name-required');

    result = await store.updateCustomer({ id: created.id, phone: '0912-333-444', status: '活躍', notes: '更新備註' });
    created = result.customers.find(customer => customer.name === '新客戶');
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
    assert.match(caseText, /客戶: "王大明"/);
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
    assert.match(markdown, /客戶: "陳小姐"/);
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
      customer: '陳小姐', type: '新投保', category: '醫療險', status: '洽談中',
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
    assert.equal(reopened.status, '洽談中');
    assert.equal(reopened.next, '重新開啟案件');
    assert.equal(reopened.due, '2026-12-22');
    assert.equal(reopened.history.length, beforeHistory + 1);
    assert.equal(reopened.history[0].title, '重新開啟');
    const markdown = fs.readFileSync(path.join(dir, '案件', id + '.md'), 'utf8');
    assert.match(markdown, /狀態: "洽談中"/);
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

    snapshot = await store.createCase({ customer: '陳小姐', title: '鍾心滿福50萬', next: '夾資料下樓', due: '2026-12-26' });
    const first = snapshot.cases.find(item => item.title === '鍾心滿福50萬');
    assert.equal(first.caseNumber, '');
    const firstRaw = fs.readFileSync(path.join(dir, '案件', '鍾心滿福50萬.md'), 'utf8');
    assert.match(firstRaw, /^案件編號: ""$/m);
    assert.doesNotMatch(firstRaw, /^類型:/m);
    assert.doesNotMatch(firstRaw, /^tags:/m);
    assert.match(firstRaw, /^狀態: "洽談中"$/m);

    snapshot = await store.updateCase({ id: first.id, next: '更新下一步', due: '2026-12-27' });
    assert.equal(snapshot.cases.find(item => item.title === '鍾心滿福50萬').caseNumber, '');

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


test('updateCaseMeta edits basic info in place and preserves details, events and history', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-李小姐-癌症險';
    const caseFile = path.join(dir, '案件', id + '.md');
    const before = store.snapshot().cases.find(item => item.id === id);
    const beforeHistory = before.history;
    const beforeEvents = before.events;
    let markdown = fs.readFileSync(caseFile, 'utf8');
    markdown = markdown.replace(
      '- 保單號：申請編號 DEMO-0005（示範資料）\n',
      '- 業務員：小美\n- 保單號：申請編號 DEMO-0005（示範資料）\n',
    );
    fs.writeFileSync(caseFile, markdown, 'utf8');
    const historyBefore = markdown.slice(markdown.indexOf('## 進度紀錄'));

    const result = await store.updateCaseMeta({
      id,
      title: '  李小姐｜  癌症險規劃  ',
      customer: '王先生',
      caseNumber: '  CASE-42  ',
      status: '待補件',
      details: { 險種: ' 醫療險（實支實付） ', 保單號: 'P-123', 聯絡方式: '   ' },
    });
    const updated = result.cases.find(item => item.id === id);
    assert.equal(updated.id, id);
    assert.equal(updated.file, id + '.md');
    assert.equal(updated.title, '李小姐｜ 癌症險規劃');
    assert.equal(updated.customer, '王先生');
    assert.equal(updated.caseNumber, 'CASE-42');
    assert.equal(updated.status, '待補件');
    assert.deepEqual(updated.details, [
      { label: '險種', value: '醫療險（實支實付）' },
      { label: '業務員', value: '小美' },
      { label: '保單號', value: 'P-123' },
      { label: '聯絡方式', value: '' },
    ]);
    assert.deepEqual(updated.events, beforeEvents);
    assert.deepEqual(updated.history, beforeHistory);
    assert.ok(result.customers.find(customer => customer.name === '王先生').caseIds.includes(id));
    assert.equal(result.customers.find(customer => customer.name === '李小姐').caseIds.includes(id), false);
    assert.equal(fs.existsSync(caseFile), true);

    markdown = fs.readFileSync(caseFile, 'utf8');
    assert.match(markdown, /^title: "李小姐｜ 癌症險規劃"$/m);
    assert.match(markdown, /^# 李小姐｜ 癌症險規劃$/m);
    assert.match(markdown, /^案件編號: "CASE-42"$/m);
    assert.match(markdown, /^客戶: "王先生"$/m);
    assert.match(markdown, /^狀態: "待補件"$/m);
    assert.match(markdown, /## 基本資料\n- 險種：醫療險（實支實付）\n- 業務員：小美\n- 保單號：P-123\n- 聯絡方式：\n/);
    assert.doesNotMatch(markdown, /聯絡方式： +$/m);
    assert.doesNotMatch(markdown, /^events:/m);
    assert.match(markdown, /> \*\*回覆核保照會：補家族病史說明\*\*　·　到期日：2026-12-29/);
    assert.match(markdown, /### 2026-12-22｜收到核保照會/);
    assert.equal(markdown.slice(markdown.indexOf('## 進度紀錄')), historyBefore);

    // Blank case number is allowed and Chinese input keys are accepted.
    let blank = await store.updateCaseMeta({ id, caseNumber: '   ' });
    assert.equal(blank.cases.find(item => item.id === id).caseNumber, '');
    markdown = fs.readFileSync(caseFile, 'utf8');
    assert.match(markdown, /^案件編號: ""$/m);
    assert.deepEqual(blank.cases.find(item => item.id === id).details, updated.details);

    blank = await store.updateCaseMeta({ id, 案件編號: 'CASE-43', 客戶: '陳小姐', 狀態: '待體檢' });
    const chineseKeys = blank.cases.find(item => item.id === id);
    assert.equal(chineseKeys.caseNumber, 'CASE-43');
    assert.equal(chineseKeys.customer, '陳小姐');
    assert.equal(chineseKeys.status, '待體檢');
    assert.equal(chineseKeys.title, '李小姐｜ 癌症險規劃');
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

    snapshot = await store.updateCaseMeta({ id, title: '中繼資料測試（已改名）', details: { 險種: '醫療險' } });
    const after = snapshot.cases.find(item => item.id === id);
    assert.equal(after.title, '中繼資料測試（已改名）');
    assert.deepEqual(after.events, before.events);
    assert.deepEqual(after.history, historyBefore);
    const markdown = fs.readFileSync(file, 'utf8');
    assert.ok(markdown.includes(eventsLine));
    assert.match(markdown, /^title: "中繼資料測試（已改名）"$/m);
    assert.match(markdown, /## 基本資料\n- 保單號：\n- 聯絡方式：0912-000-002\n- 險種：醫療險\n/);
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
    await rejectsCode(store.updateCaseMeta({ id, status: '已結案' }), 'invalid-status');
    await rejectsCode(store.updateCaseMeta({ id, status: 'x'.repeat(31) }), 'status-too-long');
    await rejectsCode(store.updateCaseMeta({ id, status: '  ' }), 'bad-request');
    await rejectsCode(store.updateCaseMeta({ id, details: { 險種: 'x'.repeat(201) } }), 'detail-too-long');
    await rejectsCode(store.updateCaseMeta({ id: '不存在', title: 'x' }), 'case-not-found');
    assert.equal(fs.readFileSync(file, 'utf8'), before);

    let snapshot = await store.updateCaseMeta({ id, caseNumber: 'UNIQ-1' });
    assert.equal(snapshot.cases.find(item => item.id === id).caseNumber, 'UNIQ-1');
    await rejectsCode(store.updateCaseMeta({ id: otherId, caseNumber: 'UNIQ-1' }), 'case-number-exists');
    snapshot = await store.updateCaseMeta({ id, caseNumber: 'UNIQ-1', status: '待補件' });
    assert.equal(snapshot.cases.find(item => item.id === id).caseNumber, 'UNIQ-1');
    assert.equal(snapshot.cases.find(item => item.id === id).status, '待補件');

    const closedBefore = store.snapshot().cases.find(item => item.id === closedId);
    await rejectsCode(store.updateCaseMeta({ id: closedId, status: '洽談中' }), 'case-closed');
    assert.equal(store.snapshot().cases.find(item => item.id === closedId).status, '已結案');
    snapshot = await store.updateCaseMeta({
      id: closedId,
      title: '林太太｜理賠（住院醫療）結案',
      status: '已結案',
      details: { 保單號: 'CLOSED-1' },
    });
    const closed = snapshot.cases.find(item => item.id === closedId);
    assert.equal(closed.closed, true);
    assert.equal(closed.status, '已結案');
    assert.equal(closed.title, '林太太｜理賠（住院醫療）結案');
    assert.equal(closed.details.find(detail => detail.label === '保單號').value, 'CLOSED-1');
    assert.deepEqual(closed.history, closedBefore.history);
    const closedMarkdown = fs.readFileSync(path.join(dir, '案件', closedId + '.md'), 'utf8');
    assert.match(closedMarkdown, /^狀態: "已結案"$/m);
    assert.match(closedMarkdown, /> \[!success\] 已結案/);
  } finally { clean(dir); }
});

test('updateCaseMeta appends missing detail labels and inserts a missing 基本資料 section', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const id = '新投保-張先生-儲蓄險';
    const file = path.join(dir, '案件', id + '.md');
    let text = fs.readFileSync(file, 'utf8');
    text = text.replace(
      '- 險種：六年期儲蓄險\n- 保單號：尚未送件（示範資料）\n- 聯絡方式：0912-000-003（示範資料）\n',
      '- 險種：六年期儲蓄險\n- 業務員：小美\n',
    );
    fs.writeFileSync(file, text, 'utf8');
    let snapshot = await store.updateCaseMeta({ id, details: { 聯絡方式: '0912-999-999', 險種: '十年期儲蓄險', 保單號: 'POL-7' } });
    assert.equal(snapshot.cases.find(item => item.id === id).details.length, 4);
    let markdown = fs.readFileSync(file, 'utf8');
    assert.match(markdown, /## 基本資料\n- 險種：十年期儲蓄險\n- 業務員：小美\n- 保單號：POL-7\n- 聯絡方式：0912-999-999\n/);

    const bareId = '無基本資料';
    const bareFile = path.join(dir, '案件', bareId + '.md');
    fs.writeFileSync(bareFile, [
      '---',
      'title: "無基本資料"',
      '案件編號: ""',
      '客戶: 陳小姐',
      '狀態: 洽談中',
      '下一步: 追蹤',
      'due: 2026-12-25',
      '---',
      '',
      '# 無基本資料',
      '',
      '> [!info] 下一步',
      '> **追蹤**　·　到期日：2026-12-25',
      '',
      '## 進度紀錄',
      '',
      '### 2026-12-22｜建立案件',
      '- 建立案件',
      '',
    ].join('\n'), 'utf8');
    snapshot = await store.updateCaseMeta({ id: bareId, details: { 聯絡方式: 'LINE：test', 險種: '醫療險' } });
    const bare = snapshot.cases.find(item => item.id === bareId);
    assert.deepEqual(bare.details, [
      { label: '險種', value: '醫療險' },
      { label: '聯絡方式', value: 'LINE：test' },
    ]);
    markdown = fs.readFileSync(bareFile, 'utf8');
    assert.match(markdown, /## 基本資料\n- 險種：醫療險\n- 聯絡方式：LINE：test\n\n## 進度紀錄/);
    assert.ok(markdown.indexOf('## 基本資料') < markdown.indexOf('## 進度紀錄'));
    assert.match(markdown, /> \*\*追蹤\*\*　·　到期日：2026-12-25/);
    assert.match(markdown, /### 2026-12-22｜建立案件\n- 建立案件/);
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
