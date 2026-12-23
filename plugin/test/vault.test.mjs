import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createVaultStore, todayInTaipei } from '../lib/vault.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const demoVault = path.resolve(here, '..', '..', 'demo-vault');
const FIXED_NOW = new Date('2026-12-22T15:00:00.000Z');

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

test('demo snapshot has six cases, a two-week workday range, and merged To-Dos', () => {
  const snapshot = makeStore(demoVault).snapshot();
  assert.equal(snapshot.cases.length, 6);
  assert.equal(snapshot.days.length, 10);
  assert.deepEqual(snapshot.days.map(day => day.date), [
    '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25',
    '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01',
  ]);
  assert.equal(snapshot.days.some(day => [0, 6].includes(new Date(day.date + 'T00:00:00Z').getUTCDay())), false);
  assert.equal(snapshot.cases.filter(item => item.closed).length, 1);
  for (const item of snapshot.cases) {
    assert.ok(item.history.length >= 4, item.id + ' has history');
    assert.ok(item.details.length >= 3, item.id + ' has details');
    if (!item.closed) {
      assert.ok(item.next && item.next !== '—', item.id + ' has a next action');
      assert.match(item.due, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(item.due >= snapshot.range.start && item.due <= snapshot.range.end, item.id + ' deadline is on the calendar');
    }
  }
  for (const day of snapshot.days) {
    const routines = day.tasks.filter(task => task.kind === 'routine');
    assert.equal(routines.length, 5, day.date + ' has five weekday routines');
    assert.ok(day.tasks.length >= 9, day.date + ' has daily work');
    assert.deepEqual(day.tasks.map(task => task.time), day.tasks.map(task => task.time).slice().sort());
  }
  const before = snapshot.days.find(day => day.date === '2026-12-21');
  assert.equal(before.tasks.every(task => task.done), true);
  const today = snapshot.days.find(day => day.date === '2026-12-22');
  assert.equal(today.tasks.filter(task => task.done).length, 6);
  assert.equal(today.tasks.length, 10);
});

test('updateCase rewrites the next step, due date, callout and prepends a progress record', async () => {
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
    assert.doesNotMatch(markdown, /到期日：2026-12-21/);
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

test('toggleTask checks off a one-off daily task and writes the Markdown checkbox', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-23');
    const target = day.tasks.find(task => task.kind === 'daily');
    assert.equal(target.done, false);
    let result = await store.toggleTask({ id: target.id, done: true });
    let updated = result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === target.id);
    assert.equal(updated.done, true);
    let markdown = fs.readFileSync(path.join(dir, '每日', '2026-12-23.md'), 'utf8');
    assert.match(markdown, /- \[x\] 09:40 抵達診所，先幫陳小姐報到/);
    result = await store.toggleTask({ id: target.id, done: false });
    updated = result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === target.id);
    assert.equal(updated.done, false);
    markdown = fs.readFileSync(path.join(dir, '每日', '2026-12-23.md'), 'utf8');
    assert.match(markdown, /- \[ \] 09:40 抵達診所，先幫陳小姐報到/);
    await rejectsCode(store.toggleTask({ id: target.id, done: 'yes' }), 'bad-request');
    await rejectsCode(store.toggleTask({ id: 'd|2026-12-23|99', done: true }), 'task-not-found');
  } finally { clean(dir); }
});

test('toggleTask tracks recurring routines separately for each workday', async () => {
  const dir = makeCopy();
  try {
    const store = makeStore(dir);
    const day = store.snapshot().days.find(entry => entry.date === '2026-12-23');
    const routine = day.tasks.find(task => task.kind === 'routine' && task.title === '晨會');
    assert.ok(routine);
    assert.equal(routine.done, false);
    let result = await store.toggleTask({ id: routine.id, done: true });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === routine.id).done, true);
    assert.equal(result.days.find(entry => entry.date === '2026-12-24').tasks.find(task => task.title === '晨會' && task.kind === 'routine').done, false);
    const state = JSON.parse(fs.readFileSync(path.join(dir, '.dsh-life-vault', 'state.json'), 'utf8'));
    assert.ok(state.routineCompletions['2026-12-23'].includes('晨會'));
    result = await store.toggleTask({ id: routine.id, done: false });
    assert.equal(result.days.find(entry => entry.date === '2026-12-23').tasks.find(task => task.id === routine.id).done, false);
    const nextState = JSON.parse(fs.readFileSync(path.join(dir, '.dsh-life-vault', 'state.json'), 'utf8'));
    assert.equal(nextState.routineCompletions['2026-12-23'].includes('晨會'), false);
  } finally { clean(dir); }
});
