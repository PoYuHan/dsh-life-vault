import fs from 'node:fs';
import path from 'node:path';

/** An error whose message is safe to show in the workbench. */
export class VaultError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'VaultError';
    this.code = code;
  }
}

const CASE_DIR = '案件';
const DAILY_DIR = '每日';
const ROUTINE_DIR = '例行';
const STATE_DIR = '.dsh-life-vault';
const STATE_FILE = 'state.json';
const WEEKDAY_CODES = { M: 1, T: 2, W: 3, R: 4, F: 5, S: 6, U: 0 };

export function todayInTaipei(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const pick = type => parts.find(part => part.type === type).value;
  return pick('year') + '-' + pick('month') + '-' + pick('day');
}

function parseScalar(raw) {
  const value = String(raw).trim();
  if (value === '') return '';
  if (value.startsWith('"') && value.endsWith('"')) {
    try { return JSON.parse(value); } catch { return value.slice(1, -1); }
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

function splitInlineList(raw) {
  const out = [];
  let current = '';
  let quote = '';
  for (const ch of raw) {
    if (quote) {
      current += ch;
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === ',') {
      if (current.trim()) out.push(parseScalar(current));
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) out.push(parseScalar(current));
  return out;
}

/** A deliberately small YAML subset for the vault's flat frontmatter fields. */
export function parseFrontmatter(text) {
  const raw = String(text).replace(/\r\n?/g, '\n');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(raw);
  if (!match) return { attrs: {}, body: raw, raw };
  const attrs = {};
  const lines = match[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const found = /^([^\s#][^:]*):(?:[ \t]*(.*))?$/.exec(line);
    if (!found) continue;
    const key = found[1].trim();
    const rawValue = (found[2] || '').trim();
    if (rawValue === '') {
      const list = [];
      let j = i + 1;
      while (j < lines.length && /^[ \t]*-[ \t]+/.test(lines[j])) {
        list.push(parseScalar(lines[j].replace(/^[ \t]*-[ \t]+/, '')));
        j++;
      }
      if (list.length) {
        attrs[key] = list;
        i = j - 1;
      } else {
        attrs[key] = '';
      }
    } else if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      attrs[key] = splitInlineList(rawValue.slice(1, -1));
    } else {
      attrs[key] = parseScalar(rawValue);
    }
  }
  return { attrs, body: raw.slice(match[0].length), raw };
}

function isTrue(value) {
  return value === true || value === 'true';
}

function setFrontmatterFields(raw, entries) {
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(raw);
  if (!match) throw new VaultError('invalid-note', '這份筆記缺少 frontmatter。');
  const lines = match[1].split('\n');
  for (const [key, value] of Object.entries(entries)) {
    const nextLine = key + ': ' + (key === 'due' ? value : JSON.stringify(value));
    const index = lines.findIndex(line => line.startsWith(key + ':'));
    if (index >= 0) lines[index] = nextLine;
    else lines.push(nextLine);
  }
  return '---\n' + lines.join('\n') + '\n---\n' + raw.slice(match[0].length);
}

function sectionRange(lines, name) {
  const start = lines.findIndex(line => line.trim() === '## ' + name);
  if (start < 0) return null;
  let end = start + 1;
  while (end < lines.length && !/^##\s+/.test(lines[end])) end++;
  return { start, end };
}

function readBasicDetails(body) {
  const lines = body.split('\n');
  const range = sectionRange(lines, '基本資料');
  if (!range) return [];
  const details = [];
  for (let i = range.start + 1; i < range.end; i++) {
    const line = lines[i].trim();
    if (!line.startsWith('- ')) continue;
    const text = line.slice(2).trim();
    const at = text.indexOf('：');
    if (at < 0) continue;
    details.push({ label: text.slice(0, at).trim(), value: text.slice(at + 1).trim() });
  }
  return details;
}

function readHistory(body) {
  const lines = body.split('\n');
  const range = sectionRange(lines, '進度紀錄');
  if (!range) return [];
  const records = [];
  let current = null;
  const flush = () => {
    if (current) records.push(current);
    current = null;
  };
  for (let i = range.start + 1; i < range.end; i++) {
    const line = lines[i];
    const heading = /^###\s+(.+?)\s*$/.exec(line);
    if (heading) {
      flush();
      const segments = heading[1].split(/\s*[｜|]\s*/);
      let date = '';
      let title = heading[1].trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(segments[0])) {
        date = segments.shift();
        title = segments.join('｜') || '進度紀錄';
      }
      current = { date, title, bullets: [] };
      continue;
    }
    if (!current) continue;
    const bullet = /^[ \t]*[-*][ \t]+(.+)$/.exec(line);
    if (bullet) current.bullets.push(bullet[1].trim());
    else if (line.trim() && !line.trim().startsWith('>')) current.bullets.push(line.trim());
  }
  flush();
  return records;
}

function parseCase(name, text) {
  const doc = parseFrontmatter(text);
  const attrs = doc.attrs;
  const id = name.slice(0, -3);
  const textValue = key => typeof attrs[key] === 'string' ? attrs[key] : '';
  const dueValue = textValue('due').trim();
  const due = /^\d{4}-\d{2}-\d{2}$/.test(dueValue) ? dueValue : null;
  const status = textValue('狀態').trim();
  const next = textValue('下一步').trim();
  return {
    id,
    file: name,
    title: textValue('title').trim() || id,
    type: textValue('類型').trim(),
    customer: textValue('客戶').trim(),
    status,
    next,
    due,
    closed: status === '已結案',
    details: readBasicDetails(doc.body),
    history: readHistory(doc.body),
  };
}

function readDailyCheckboxes(body) {
  const bodyLines = body.split('\n');
  const range = sectionRange(bodyLines, '今日待辦');
  if (!range) return [];
  const tasks = [];
  for (let i = range.start + 1; i < range.end; i++) {
    const match = /^[ \t]*[-*] \[([ xX])\][ \t]+(.+)$/.exec(bodyLines[i]);
    if (!match) continue;
    const raw = match[2].trim();
    const timed = /^(\d{1,2}:\d{2})[ \t]+(.+)$/.exec(raw);
    tasks.push({
      index: tasks.length,
      time: timed ? timed[1] : null,
      title: timed ? timed[2].trim() : raw,
      done: match[1].toLowerCase() === 'x',
    });
  }
  return tasks;
}

function listFiles(directory, suffix) {
  let entries;
  try { entries = fs.readdirSync(directory, { withFileTypes: true }); }
  catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }
  return entries.filter(entry => entry.isFile() && entry.name.endsWith(suffix))
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
}

function readDaily(root) {
  const dailyDirectory = path.join(root, DAILY_DIR);
  const out = [];
  for (const name of listFiles(dailyDirectory, '.md')) {
    if (!/^\d{4}-\d{2}-\d{2}\.md$/.test(name)) continue;
    const file = path.join(dailyDirectory, name);
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const doc = parseFrontmatter(text);
    const lines = text.split('\n');
    out.push({ date: name.slice(0, -3), file, text, lines, doc, tasks: readDailyCheckboxes(doc.body) });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

function readRoutines(root) {
  const routineDirectory = path.join(root, ROUTINE_DIR);
  const out = [];
  for (const name of listFiles(routineDirectory, '.md')) {
    const text = fs.readFileSync(path.join(routineDirectory, name), 'utf8');
    const { attrs } = parseFrontmatter(text);
    if (attrs.type !== 'recurring') continue;
    out.push({
      id: name.slice(0, -3),
      title: typeof attrs.title === 'string' ? attrs.title : name.slice(0, -3),
      startTime: typeof attrs.startTime === 'string' ? attrs.startTime : '',
      endTime: typeof attrs.endTime === 'string' ? attrs.endTime : '',
      startRecur: typeof attrs.startRecur === 'string' ? attrs.startRecur : '',
      fcrDaily: isTrue(attrs.fcrDaily),
      repeatInterval: Number(attrs.repeatInterval) || 1,
      isTask: isTrue(attrs.isTask) || attrs.isTask === undefined,
      daysOfWeek: Array.isArray(attrs.daysOfWeek) ? attrs.daysOfWeek : [],
      skipDates: Array.isArray(attrs.skipDates) ? attrs.skipDates : [],
    });
  }
  return out.sort((a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title, 'zh-Hant'));
}

function appliesOnDate(routine, date) {
  if (!routine.isTask) return false;
  if (routine.startRecur && date < routine.startRecur) return false;
  if (routine.skipDates.includes(date)) return false;
  if (routine.daysOfWeek.length) {
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
    return routine.daysOfWeek.some(code => WEEKDAY_CODES[String(code).trim()] === weekday);
  }
  if (!routine.fcrDaily) return false;
  if (routine.repeatInterval === 1) return true;
  const start = routine.startRecur || date;
  const days = (Date.parse(date + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000;
  return days % routine.repeatInterval === 0;
}

function emptyState() {
  return { version: 1, routineCompletions: {} };
}

function statePath(root) {
  return path.join(root, STATE_DIR, STATE_FILE);
}

function readState(root) {
  try {
    const parsed = JSON.parse(fs.readFileSync(statePath(root), 'utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyState();
    if (!parsed.routineCompletions || typeof parsed.routineCompletions !== 'object' || Array.isArray(parsed.routineCompletions)) {
      parsed.routineCompletions = {};
    }
    return parsed;
  } catch (error) {
    if (error && error.code === 'ENOENT') return emptyState();
    throw error;
  }
}

function writeState(root, state) {
  fs.mkdirSync(path.join(root, STATE_DIR), { recursive: true });
  fs.writeFileSync(statePath(root), JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function completionList(state, date) {
  const list = state.routineCompletions[date];
  return Array.isArray(list) ? list : [];
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function compareTasks(a, b) {
  const at = a.time || '99:99';
  const bt = b.time || '99:99';
  return at.localeCompare(bt) || a.title.localeCompare(b.title, 'zh-Hant') || a.id.localeCompare(b.id);
}

function buildSnapshot(root, now) {
  const casesDirectory = path.join(root, CASE_DIR);
  const cases = [];
  for (const name of listFiles(casesDirectory, '.md')) {
    const file = path.join(casesDirectory, name);
    cases.push(parseCase(name, fs.readFileSync(file, 'utf8')));
  }

  const routines = readRoutines(root);
  const state = readState(root);
  const daily = readDaily(root);
  const days = daily.map(note => {
    const tasks = [];
    for (const routine of routines) {
      if (!appliesOnDate(routine, note.date)) continue;
      tasks.push({
        id: 'r|' + note.date + '|' + routine.id,
        kind: 'routine',
        title: routine.title,
        time: routine.startTime || null,
        endTime: routine.endTime || null,
        done: completionList(state, note.date).includes(routine.id),
      });
    }
    for (const task of note.tasks) {
      tasks.push({
        id: 'd|' + note.date + '|' + task.index,
        kind: 'daily',
        title: task.title,
        time: task.time,
        endTime: null,
        done: task.done,
      });
    }
    tasks.sort(compareTasks);
    return { date: note.date, tasks };
  });

  return {
    version: 1,
    vaultName: path.basename(root),
    generatedAt: now.toISOString(),
    today: todayInTaipei(now),
    range: days.length ? { start: days[0].date, end: days[days.length - 1].date } : null,
    cases,
    days,
  };
}

function nextCallout(next, due) {
  return [
    '> [!info] 下一步',
    '> **' + next + '**　·　到期日：' + due,
    '> 辦完後：到工作台更新「下一步」與日期，再把新進度記在下面（最新放最上面）。',
  ];
}

function replaceNextCallout(body, next, due) {
  const lines = body.split('\n');
  const start = lines.findIndex(line => line.startsWith('> [!info] 下一步'));
  const block = nextCallout(next, due);
  if (start >= 0) {
    let end = start + 1;
    while (end < lines.length && lines[end].startsWith('>')) end++;
    lines.splice(start, end - start, ...block);
    return lines.join('\n');
  }
  const h1 = lines.findIndex(line => line.startsWith('# '));
  if (h1 >= 0) {
    lines.splice(h1 + 1, 0, '', ...block);
    return lines.join('\n');
  }
  return block.join('\n') + '\n\n' + body;
}

function addHistoryRecord(body, date, title, bullets) {
  const lines = body.split('\n');
  const block = ['### ' + date + '｜' + title, ...bullets.map(bullet => '- ' + bullet), ''];
  const heading = lines.findIndex(line => line.trim() === '## 進度紀錄');
  if (heading < 0) {
    return body.replace(/\s+$/, '') + '\n\n## 進度紀錄\n\n' + block.join('\n').replace(/\n+$/, '') + '\n';
  }
  let insertAt = heading + 1;
  while (insertAt < lines.length && lines[insertAt].trim() === '') insertAt++;
  lines.splice(insertAt, 0, ...block);
  return lines.join('\n');
}

/**
 * Build a small file-backed store over the demo vault.
 * Writes are synchronous and serialized through one promise chain; the demo
 * vault contains a few dozen notes, so re-reading after a write is cheap.
 */
export function createVaultStore(options = {}) {
  const root = path.resolve(options.root || path.resolve('demo-vault'));
  const clock = typeof options.clock === 'function' ? options.clock : () => new Date();
  let tail = Promise.resolve();

  function enqueue(operation) {
    const result = tail.then(operation, operation);
    tail = result.then(() => undefined, () => undefined);
    return result;
  }

  function snapshot() {
    if (!fs.existsSync(root)) throw new VaultError('vault/missing', '找不到 Vault 資料夾：' + root);
    return buildSnapshot(root, clock());
  }

  function findCaseName(id) {
    if (typeof id !== 'string' || !id) throw new VaultError('bad-request', '缺少案件編號。');
    const name = listFiles(path.join(root, CASE_DIR), '.md').find(file => file.slice(0, -3) === id);
    if (!name) throw new VaultError('case-not-found', '找不到這件案件，請重新整理後再試。');
    return name;
  }

  function updateCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能再設定下一步。');
    }
    const next = typeof body.next === 'string' ? body.next.trim().replace(/\s+/g, ' ') : '';
    const due = typeof body.due === 'string' ? body.due.trim() : '';
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (!next) throw new VaultError('next-required', '請填寫下一步要做什麼。');
    if (next.length > 160) throw new VaultError('next-too-long', '下一步最多 160 個字。');
    if (!isDate(due)) throw new VaultError('due-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
    if (note.length > 2000) throw new VaultError('note-too-long', '進度紀錄最多 2000 個字。');

    let raw = setFrontmatterFields(text, { 下一步: next, due });
    let updated = parseFrontmatter(raw);
    let newBody = replaceNextCallout(updated.body, next, due);
    if (note) {
      const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
      newBody = addHistoryRecord(newBody, clockForTaipei(clock()), '更新下一步',
        [...noteLines, '下一步：' + next + '（' + due + '）']);
    }
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return snapshot();
  }

  function toggleTaskSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    if (typeof body.id !== 'string' || typeof body.done !== 'boolean') {
      throw new VaultError('bad-request', '需要 task id 與 done 狀態。');
    }
    const parts = body.id.split('|');
    if (parts.length !== 3) throw new VaultError('bad-request', '無法識別的待辦編號。');
    const kind = parts[0];
    const date = parts[1];
    const ref = parts[2];
    const day = readDaily(root).find(entry => entry.date === date);
    if (!day) throw new VaultError('task-not-found', '找不到這一天的待辦清單。');

    if (kind === 'r') {
      const routine = readRoutines(root).find(entry => entry.id === ref);
      if (!routine || !appliesOnDate(routine, date)) throw new VaultError('task-not-found', '找不到這個例行工作。');
      const state = readState(root);
      const list = completionList(state, date).filter(item => item !== routine.id);
      if (body.done) list.push(routine.id);
      state.routineCompletions[date] = list;
      writeState(root, state);
      return snapshot();
    }
    if (kind === 'd') {
      if (!/^\d+$/.test(ref)) throw new VaultError('bad-request', '無法識別的待辦編號。');
      const index = Number(ref);
      const tasks = readDailyCheckboxes(day.doc.body);
      const task = tasks.find(entry => entry.index === index);
      if (!task) throw new VaultError('task-not-found', '找不到這項待辦。');
      const lineIndex = findCheckboxLine(day, index);
      if (lineIndex < 0) throw new VaultError('task-not-found', '找不到這項待辦。');
      const line = day.lines[lineIndex];
      day.lines[lineIndex] = line.replace(/\[[ xX]\]/, body.done ? '[x]' : '[ ]');
      fs.writeFileSync(day.file, day.lines.join('\n'), 'utf8');
      return snapshot();
    }
    throw new VaultError('bad-request', '無法識別的待辦類型。');
  }

  return {
    root,
    snapshot,
    updateCase: input => enqueue(() => updateCaseSync(input)),
    toggleTask: input => enqueue(() => toggleTaskSync(input)),
  };
}

function clockForTaipei(now) {
  return todayInTaipei(now);
}

function findCheckboxLine(day, wantedIndex) {
  const bodyLines = day.doc.body.split('\n');
  const range = sectionRange(bodyLines, '今日待辦');
  if (!range) return -1;
  const bodyOffset = day.lines.length - bodyLines.length;
  let index = 0;
  for (let i = range.start + 1; i < range.end; i++) {
    if (/^[ \t]*[-*] \[([ xX])\][ \t]+(.+)$/.test(bodyLines[i])) {
      if (index === wantedIndex) return bodyOffset + i;
      index++;
    }
  }
  return -1;
}
