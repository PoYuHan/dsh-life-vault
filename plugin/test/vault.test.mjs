import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createVaultStore, parseFrontmatter, todayInTaipei } from '../lib/vault.js';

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

test('updateCase rewrites the next step, due date, vault callout and prepends a progress record', async () => {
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
    assert.equal(updated.history.length, beforeHistory + 1);
    assert.equal(updated.history[0].date, '2026-12-22');
    assert.equal(updated.history[0].title, '更新下一步');
    assert.deepEqual(updated.history[0].bullets, [
      '已收齊光碟，下午送理賠部',
      '請追蹤收件編號',
      '下一步：送出 X 光片補件（2026-12-24）',
    ]);
    const markdown = fs.readFileSync(path.join(dir, '案件', '理賠-王先生-意外骨折.md'), 'utf8');
    assert.match(markdown, /下一步: "送出 X 光片補件"/);
    assert.match(markdown, /due: 2026-12-24\n/);
    assert.match(markdown, /> \*\*送出 X 光片補件\*\*　·　到期日：2026-12-24/);
    assert.match(markdown, /辦完後：改最上面的 \`下一步\` 和 \`due\`，再把新進度記在下面（最新放最上面）。/);
    assert.ok(markdown.indexOf('### 2026-12-22｜更新下一步') < markdown.indexOf('### 2026-12-19｜保險公司通知缺件'));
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

test('recurrence follows daysOfWeek, repeatInterval, skipDates and endRecur', () => {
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
    assert.ok(titles('2026-12-24').includes('晨會'));
    assert.equal(titles('2026-12-26').includes('晨會'), false);
    assert.equal(titles('2026-12-28').includes('晨會'), false);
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
    assert.equal(created.type, '新投保');
    assert.equal(created.next, '準備建議書');
    assert.equal(created.due, '2026-12-30');
    assert.equal(created.history[0].date, '2026-12-22');
    assert.equal(created.history[0].title, '建立案件');
    const customer = result.customers.find(item => item.name === '陳小姐');
    assert.ok(customer.caseIds.includes(created.id));
    const markdown = fs.readFileSync(path.join(dir, '案件', '新投保-陳小姐-重大疾病險.md'), 'utf8');
    assert.match(markdown, /客戶: "陳小姐"/);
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

    const nextResult = await store.updateCase({ id: target.id, next: '補件完成送審', due: '2026-12-30' });
    const nextCase = nextResult.cases.find(item => item.id === target.id);
    assert.equal(nextCase.next, '補件完成送審');
    assert.equal(nextCase.due, '2026-12-30');
    assert.equal(nextCase.completed, false);
    const nextMarkdown = fs.readFileSync(path.join(dir, '案件', target.id + '.md'), 'utf8');
    assert.doesNotMatch(nextMarkdown, /^completed:/m);
    assert.match(nextMarkdown, /> \[!info\] 下一步/);
    assert.doesNotMatch(nextMarkdown, /> \[!success\] 本次活動已完成/);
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
    assert.equal(created.endRecur, '2026-12-31');
    assert.equal(result.days.find(day => day.date === '2026-12-23').tasks.some(task => task.title === '週會'), true);
    assert.equal(result.days.find(day => day.date === '2026-12-24').tasks.some(task => task.title === '週會'), false);

    result = await store.updateRoutine({ id: created.id, title: '週會', category: '內部', allDay: true, fcrDaily: true, repeatInterval: 3, startRecur: '2026-12-21', endRecur: '' });
    const updated = result.routines.find(item => item.id === created.id);
    assert.equal(updated.category, '內部');
    assert.equal(updated.allDay, true);
    assert.equal(updated.fcrDaily, true);
    assert.equal(updated.repeatInterval, 3);
    assert.equal(updated.endRecur, '');
    assert.deepEqual(updated.daysOfWeek, []);
    const markdown = fs.readFileSync(path.join(dir, '例行', '週會.md'), 'utf8');
    assert.match(markdown, /分類: "內部"/);
    assert.doesNotMatch(markdown, /^startTime:/m);
    assert.doesNotMatch(markdown, /^daysOfWeek:/m);
    assert.match(markdown, /repeatInterval: 3/);

    await rejectsCode(store.createRoutine({ title: '', startRecur: '2026-12-21' }), 'title-required');
    await rejectsCode(store.createRoutine({ title: 'x', allDay: true, fcrDaily: false, daysOfWeek: [], startRecur: '2026-12-21' }), 'days-required');
    await rejectsCode(store.createRoutine({ title: 'x', allDay: false, startTime: '10:00', endTime: '09:00', startRecur: '2026-12-21' }), 'time-order');
  } finally { clean(dir); }
});
