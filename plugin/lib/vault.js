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
const CUSTOMER_DIR = '客戶';
const BASE_FILE = '案件總覽.base';
const DEFAULT_TIMEZONE = 'Asia/Taipei';
const WEEKDAY_CODES = { U: 0, M: 1, T: 2, W: 3, R: 4, F: 5, S: 6 };
const FALLBACK_STATUS_ORDER = ['洽談中', '待體檢', '待簽回', '送件中', '待補件', '審核中', '已結案'];
const DAY_MS = 86400000;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function todayInTaipei(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const pick = type => parts.find(part => part.type === type).value;
  return pick('year') + '-' + pick('month') + '-' + pick('day');
}

function parseDateUtc(value) {
  const parts = String(value).split('-').map(Number);
  return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
}
function formatDateUtc(date) {
  return date.toISOString().slice(0, 10);
}
function isValidDate(value) {
  if (!DATE_RE.test(value)) return false;
  const parsed = parseDateUtc(value);
  return !Number.isNaN(parsed.getTime()) && formatDateUtc(parsed) === value;
}
function addDays(date, count) {
  const parsed = parseDateUtc(date);
  parsed.setUTCDate(parsed.getUTCDate() + count);
  return formatDateUtc(parsed);
}
function diffDays(from, to) {
  return Math.round((parseDateUtc(to).getTime() - parseDateUtc(from).getTime()) / DAY_MS);
}
function weekdayOf(date) {
  return parseDateUtc(date).getUTCDay();
}
function mondayOf(date) {
  const parsed = parseDateUtc(date);
  const shift = (parsed.getUTCDay() + 6) % 7;
  parsed.setUTCDate(parsed.getUTCDate() - shift);
  return formatDateUtc(parsed);
}
function twoWeekDates(today) {
  const start = mondayOf(today);
  const out = [];
  for (let i = 0; i < 14; i++) out.push(addDays(start, i));
  return out;
}
function isMonth(value) {
  return typeof value === 'string' && MONTH_RE.test(value);
}
function monthGridDates(month) {
  if (!isMonth(month)) return [];
  const first = month + '-01';
  const parts = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(parts[0], parts[1], 0)).getUTCDate();
  const last = month + '-' + String(lastDay).padStart(2, '0');
  const start = mondayOf(first);
  const end = addDays(last, 6 - ((weekdayOf(last) + 6) % 7));
  const dates = [];
  let cursor = start;
  while (cursor <= end) {
    dates.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return dates;
}
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function normalizeTimeInput(body) {
  const allDay = body.allDay !== false && body.allDay !== 'false';
  const startTime = typeof body.startTime === 'string' ? body.startTime.trim() : '';
  const endTime = typeof body.endTime === 'string' ? body.endTime.trim() : '';
  if (allDay) return { allDay: true, startTime: '', endTime: '' };
  if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
    throw new VaultError('time-invalid', '請選擇有效的開始與結束時間（24 小時制 HH:MM）。');
  }
  if (endTime <= startTime) {
    throw new VaultError('time-order', '結束時間必須晚於開始時間。');
  }
  return { allDay: false, startTime, endTime };
}

function isoNowTaipei(now) {
  const shifted = new Date(now.getTime() + 8 * 3600000);
  return shifted.toISOString().slice(0, 23) + '+08:00';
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

function attribute(attrs, key) {
  const value = attrs[key];
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value.trim() : String(value).trim();
}
function isTrue(value) {
  return value === true || value === 'true';
}
function isDoneValue(value) {
  if (value === true) return true;
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text) return false;
  return text !== 'false' && text !== 'null' && text !== '~';
}

function formatFrontmatterLine(key, value) {
  if (key === 'skipDates') {
    const list = Array.isArray(value) ? value : [];
    return 'skipDates: [' + list.map(item => JSON.stringify(String(item))).join(', ') + ']';
  }
  if (Array.isArray(value)) {
    return key + ': [' + value.map(item => typeof item === 'string' && /^[A-Za-z0-9_]+$/.test(item) ? item : JSON.stringify(String(item))).join(', ') + ']';
  }
  if (key === 'completed') {
    if (value === false) return 'completed: false';
    if (value === true) return 'completed: true';
    return 'completed: ' + JSON.stringify(String(value));
  }
  if (key === 'due') return 'due: ' + (value === null || value === undefined ? '' : String(value));
  if (typeof value === 'boolean') return key + ': ' + (value ? 'true' : 'false');
  if (typeof value === 'number') return key + ': ' + String(value);
  if (value === null || value === undefined) return key + ':';
  return key + ': ' + JSON.stringify(String(value));
}

function setFrontmatterFields(raw, entries) {
  const normalized = String(raw).replace(/\r\n?/g, '\n');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(normalized);
  if (!match) throw new VaultError('invalid-note', '這份筆記缺少 frontmatter。');
  const lines = match[1].split('\n');
  for (const [key, value] of Object.entries(entries)) {
    const nextLine = formatFrontmatterLine(key, value);
    const index = lines.findIndex(line => line === key + ':' || line.startsWith(key + ': '));
    if (index >= 0) {
      lines[index] = nextLine;
      let j = index + 1;
      while (j < lines.length && (/^[ \t]+/.test(lines[j]) || /^- /.test(lines[j]))) {
        lines.splice(j, 1);
      }
    } else {
      lines.push(nextLine);
    }
  }
  return '---\n' + lines.join('\n') + '\n---\n' + normalized.slice(match[0].length);
}

function removeFrontmatterField(raw, key) {
  const normalized = String(raw).replace(/\r\n?/g, '\n');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(normalized);
  if (!match) return normalized;
  const lines = match[1].split('\n');
  const out = [];
  let skipping = false;
  for (const line of lines) {
    if (!skipping && (line === key + ':' || line.startsWith(key + ': '))) {
      skipping = true;
      continue;
    }
    if (skipping && (/^[ \t]+/.test(line) || /^- /.test(line))) continue;
    skipping = false;
    out.push(line);
  }
  return '---\n' + out.join('\n') + '\n---\n' + normalized.slice(match[0].length);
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
  const due = isValidDate(dueValue) ? dueValue : null;
  const status = textValue('狀態').trim();
  const next = textValue('下一步').trim();
  const allDayRaw = attrs.allDay;
  const allDay = allDayRaw === undefined || allDayRaw === '' ? true : isTrue(allDayRaw);
  return {
    id,
    file: name,
    title: textValue('title').trim() || id,
    type: textValue('類型').trim(),
    customer: textValue('客戶').trim(),
    status,
    next,
    due,
    completed: isDoneValue(attrs.completed),
    allDay,
    startTime: attribute(attrs, 'startTime'),
    endTime: attribute(attrs, 'endTime'),
    closed: status === '已結案',
    details: readBasicDetails(doc.body),
    history: readHistory(doc.body),
  };
}

function readCases(root) {
  const casesDirectory = path.join(root, CASE_DIR);
  const cases = [];
  for (const name of listFiles(casesDirectory, '.md')) {
    const file = path.join(casesDirectory, name);
    cases.push(parseCase(name, fs.readFileSync(file, 'utf8')));
  }
  return cases;
}

function readSectionText(body, name) {
  const lines = body.split('\n');
  const range = sectionRange(lines, name);
  if (!range) return '';
  const out = [];
  for (let i = range.start + 1; i < range.end; i++) out.push(lines[i]);
  return out.join('\n').trim();
}

function replaceSectionText(body, name, text) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const content = text ? String(text).trim().split('\n') : [];
  const range = sectionRange(lines, name);
  if (range) {
    const before = lines.slice(0, range.start + 1);
    const after = lines.slice(range.end);
    const middle = content.length ? ['', ...content, ''] : [''];
    while (before.length > 1 && before[before.length - 1] === '') before.pop();
    while (after.length && after[0] === '') after.shift();
    const joined = [...before, ...middle, ...after].join('\n');
    return joined.replace(/\n+$/, '') + '\n';
  }
  const trimmed = normalized.replace(/\s+$/, '');
  return trimmed + '\n\n## ' + name + '\n' + (content.length ? '\n' + content.join('\n') + '\n' : '');
}

function parseCustomer(name, text) {
  const doc = parseFrontmatter(text);
  const attrs = doc.attrs;
  const id = name.slice(0, -3);
  const textValue = key => typeof attrs[key] === 'string' ? attrs[key] : '';
  const displayName = textValue('姓名').trim() || textValue('title').trim() || id;
  return {
    id,
    file: name,
    name: displayName,
    phone: textValue('電話').trim(),
    email: textValue('Email').trim() || textValue('email').trim() || textValue('電郵').trim(),
    status: textValue('狀態').trim(),
    notes: readSectionText(doc.body, '備註'),
    body: doc.body,
    raw: doc.raw,
  };
}

function readCustomers(root) {
  const directory = path.join(root, CUSTOMER_DIR);
  const out = [];
  for (const name of listFiles(directory, '.md')) {
    const file = path.join(directory, name);
    out.push(parseCustomer(name, fs.readFileSync(file, 'utf8')));
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));
}

function safeFileStem(value, fallback) {
  const stem = String(value).replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim();
  return stem || fallback;
}

function customerText(data) {
  const notes = data.notes ? String(data.notes).replace(/\s+$/, '') : '';
  const lines = [
    '---',
    'title: ' + JSON.stringify(data.name),
    '姓名: ' + JSON.stringify(data.name),
    '電話: ' + JSON.stringify(data.phone || ''),
    'Email: ' + JSON.stringify(data.email || ''),
    '狀態: ' + JSON.stringify(data.status || '活躍'),
    'tags:',
    '  - 客戶',
    '---',
    '',
    '# ' + data.name,
    '',
    '## 備註',
    '',
  ];
  if (notes) lines.push(...notes.split('\n'), '');
  lines.push('## 關聯案件', '![[客戶案件.base#客戶案件]]', '');
  return lines.join('\n');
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

function readStatusOrder(root) {
  let text;
  try { text = fs.readFileSync(path.join(root, BASE_FILE), 'utf8'); }
  catch (error) {
    if (error && error.code === 'ENOENT') return FALLBACK_STATUS_ORDER.slice();
    throw error;
  }
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  const index = lines.findIndex(line => /^\s*groupOrder:\s*$/.test(line));
  if (index < 0) return FALLBACK_STATUS_ORDER.slice();
  const indent = (/^(\s*)/.exec(lines[index]) || ['', ''])[1].length;
  const out = [];
  for (let i = index + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const lineIndent = (/^(\s*)/.exec(line) || ['', ''])[1].length;
    if (lineIndent <= indent) break;
    const item = /^\s*-\s+(.+?)\s*$/.exec(line);
    if (item) out.push(parseScalar(item[1]));
  }
  return out.length ? out : FALLBACK_STATUS_ORDER.slice();
}

function readRoutines(root) {
  const routineDirectory = path.join(root, ROUTINE_DIR);
  const masters = [];
  const overrides = [];
  for (const name of listFiles(routineDirectory, '.md')) {
    const file = path.join(routineDirectory, name);
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const { attrs } = parseFrontmatter(text);
    const id = name.slice(0, -3);
    const declaredType = attribute(attrs, 'type');
    const type = declaredType === 'recurring' || declaredType === 'rrule' ? declaredType : 'single';
    if (type === 'recurring' || type === 'rrule') {
      const repeatInterval = Number(attrs.repeatInterval);
      masters.push({
        id,
        file: name,
        title: attribute(attrs, 'title') || id,
        category: attribute(attrs, '分類') || '未分類',
        type,
        timezone: attribute(attrs, 'timezone') || DEFAULT_TIMEZONE,
        allDay: isTrue(attrs.allDay),
        startTime: attribute(attrs, 'startTime'),
        endTime: attribute(attrs, 'endTime'),
        startRecur: attribute(attrs, 'startRecur'),
        endRecur: attribute(attrs, 'endRecur'),
        startDate: attribute(attrs, 'startDate'),
        rrule: attribute(attrs, 'rrule'),
        fcrDaily: isTrue(attrs.fcrDaily),
        repeatInterval: Number.isFinite(repeatInterval) && repeatInterval >= 1 ? Math.floor(repeatInterval) : 1,
        daysOfWeek: Array.isArray(attrs.daysOfWeek) ? attrs.daysOfWeek.map(value => String(value).trim()) : [],
        dayOfMonth: attrs.dayOfMonth !== undefined && attrs.dayOfMonth !== '' ? Number(attrs.dayOfMonth) : null,
        month: attrs.month !== undefined && attrs.month !== '' ? Number(attrs.month) : null,
        skipDates: Array.isArray(attrs.skipDates) ? attrs.skipDates.map(String).filter(isValidDate) : [],
        isTask: isTrue(attrs.isTask),
      });
      continue;
    }
    if (attribute(attrs, 'recurringEventId')) {
      const dateFromName = /^(\d{4}-\d{2}-\d{2}) /.exec(name);
      overrides.push({
        id,
        file: path.join(ROUTINE_DIR, name),
        title: attribute(attrs, 'title') || id,
        date: attribute(attrs, 'date') || (dateFromName ? dateFromName[1] : ''),
        allDay: isTrue(attrs.allDay),
        startTime: attribute(attrs, 'startTime'),
        endTime: attribute(attrs, 'endTime'),
        endDate: attribute(attrs, 'endDate'),
        timezone: attribute(attrs, 'timezone') || DEFAULT_TIMEZONE,
        completed: isDoneValue(attrs.completed),
        recurringEventId: attribute(attrs, 'recurringEventId'),
        masterId: null,
        masterFile: null,
      });
    }
  }
  const byFile = new Map(masters.map(master => [master.file, master]));
  const byId = new Map(masters.map(master => [master.id, master]));
  for (const override of overrides) {
    const ref = override.recurringEventId.replace(/\\/g, '/').split('/').pop();
    const master = byFile.get(ref) || byFile.get(ref + '.md') || byId.get(ref) || byId.get(ref.replace(/\.md$/, ''));
    if (master) {
      override.masterId = master.id;
      override.masterFile = master.file;
    }
  }
  masters.sort((a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title, 'zh-Hant'));
  return { masters, overrides };
}

function parseRRule(text) {
  const out = {};
  for (const part of String(text || '').split(';')) {
    const at = part.indexOf('=');
    if (at <= 0) continue;
    out[part.slice(0, at).trim().toUpperCase()] = part.slice(at + 1).trim();
  }
  return out;
}

function rruleApplies(master, date) {
  const rule = parseRRule(master.rrule);
  if (!rule.FREQ) return false;
  const start = isValidDate(master.startDate) ? master.startDate : '1970-01-01';
  if (date < start) return false;
  if (master.skipDates.includes(date)) return false;
  const interval = Math.max(1, Number(rule.INTERVAL) || 1);
  if (rule.UNTIL) {
    const compact = rule.UNTIL.replace(/[^0-9]/g, '');
    if (compact.length >= 8) {
      const untilDate = compact.slice(0, 4) + '-' + compact.slice(4, 6) + '-' + compact.slice(6, 8);
      if (isValidDate(untilDate) && date > untilDate) return false;
    }
  }
  const codeForWeekday = weekday => Object.keys(WEEKDAY_CODES).find(code => WEEKDAY_CODES[code] === weekday);
  if (rule.FREQ === 'DAILY') {
    return diffDays(start, date) % interval === 0;
  }
  if (rule.FREQ === 'WEEKLY') {
    const codeMap = { SU: 'U', MO: 'M', TU: 'T', WE: 'W', TH: 'R', FR: 'F', SA: 'S' };
    const byday = (rule.BYDAY || '').split(',').map(item => item.trim().toUpperCase()).filter(Boolean);
    const codes = byday.length ? byday.map(day => codeMap[day]) : [codeForWeekday(weekdayOf(start))];
    if (!codes.includes(codeForWeekday(weekdayOf(date)))) return false;
    if (interval > 1) {
      const weeks = Math.floor(diffDays(mondayOf(start), mondayOf(date)) / 7);
      if (weeks < 0 || weeks % interval !== 0) return false;
    }
    return true;
  }
  return false;
}

function appliesOnDate(master, date) {
  if (!isValidDate(date)) return false;
  if (master.type === 'rrule') return rruleApplies(master, date);
  if (master.type !== 'recurring') return false;
  const start = isValidDate(master.startRecur) ? master.startRecur : '1970-01-01';
  if (date < start) return false;
  if (isValidDate(master.endRecur) && date > master.endRecur) return false;
  if (master.skipDates.includes(date)) return false;
  const interval = Math.max(1, master.repeatInterval || 1);
  if (master.fcrDaily) {
    return diffDays(start, date) % interval === 0;
  }
  if (master.daysOfWeek.length > 0) {
    const weekday = weekdayOf(date);
    const codes = master.daysOfWeek.map(code => WEEKDAY_CODES[String(code).trim()]);
    if (!codes.includes(weekday)) return false;
    if (interval > 1) {
      const weeks = Math.floor(diffDays(mondayOf(start), mondayOf(date)) / 7);
      if (weeks < 0 || weeks % interval !== 0) return false;
    }
    return true;
  }
  if (Number.isInteger(master.dayOfMonth) && master.dayOfMonth >= 1) {
    const parsedDate = parseDateUtc(date);
    if (parsedDate.getUTCDate() !== master.dayOfMonth) return false;
    if (Number.isInteger(master.month) && master.month >= 1) {
      if (parsedDate.getUTCMonth() + 1 !== master.month) return false;
      if (interval > 1) {
        const years = parsedDate.getUTCFullYear() - parseDateUtc(start).getUTCFullYear();
        if (years < 0 || years % interval !== 0) return false;
      }
      return true;
    }
    if (interval > 1) {
      const startDate = parseDateUtc(start);
      const months = (parsedDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12
        + (parsedDate.getUTCMonth() - startDate.getUTCMonth());
      if (months < 0 || months % interval !== 0) return false;
    }
    return true;
  }
  return false;
}

function compareTasks(a, b) {
  const at = a.time || '99:99';
  const bt = b.time || '99:99';
  return at.localeCompare(bt) || a.title.localeCompare(b.title, 'zh-Hant') || a.id.localeCompare(b.id);
}

function tasksForDate(date, routines, overrideLookup, dailyByDate) {
  const tasks = [];
  for (const master of routines.masters) {
    if (!master.isTask) continue;
    const override = overrideLookup.get(master.id + '|' + date);
    if (override) {
      tasks.push({
        id: 'r|' + date + '|' + master.id,
        kind: 'routine',
        title: override.title || master.title,
        time: override.allDay ? null : (override.startTime || master.startTime || null),
        endTime: override.allDay ? null : (override.endTime || master.endTime || null),
        done: override.completed,
        routineId: master.id,
        routineFile: master.file,
        overrideFile: override.file,
      });
      continue;
    }
    if (!appliesOnDate(master, date)) continue;
    tasks.push({
      id: 'r|' + date + '|' + master.id,
      kind: 'routine',
      title: master.title,
      time: master.allDay ? null : (master.startTime || null),
      endTime: master.allDay ? null : (master.endTime || null),
      done: false,
      routineId: master.id,
      routineFile: master.file,
    });
  }
  const daily = dailyByDate.get(date);
  if (daily) {
    for (const task of daily.tasks) {
      tasks.push({
        id: 'd|' + date + '|' + task.index,
        kind: 'daily',
        title: task.title,
        time: task.time,
        endTime: null,
        done: task.done,
      });
    }
  }
  tasks.sort(compareTasks);
  return tasks;
}

function buildSnapshot(root, now, requestedMonth) {
  const cases = readCases(root);
  const today = todayInTaipei(now);
  const month = isMonth(requestedMonth) ? requestedMonth : today.slice(0, 7);
  const customers = readCustomers(root).map(customer => ({
    id: customer.id,
    file: customer.file,
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    status: customer.status,
    notes: customer.notes,
    caseIds: [],
  }));
  const byName = new Map(customers.map(customer => [customer.name, customer]));
  for (const item of cases) {
    const customer = byName.get((item.customer || '').trim());
    if (customer) customer.caseIds.push(item.id);
  }

  const routines = readRoutines(root);
  const dailyByDate = new Map(readDaily(root).map(entry => [entry.date, entry]));
  const overrideLookup = new Map();
  for (const override of routines.overrides) {
    if (override.masterId && isValidDate(override.date)) {
      overrideLookup.set(override.masterId + '|' + override.date, override);
    }
  }

  const dates = monthGridDates(month);
  const days = dates.map(date => ({
    date,
    inMonth: date.slice(0, 7) === month,
    tasks: tasksForDate(date, routines, overrideLookup, dailyByDate),
  }));
  const todayDay = {
    date: today,
    tasks: tasksForDate(today, routines, overrideLookup, dailyByDate),
  };

  return {
    version: 3,
    vaultName: path.basename(root),
    generatedAt: now.toISOString(),
    today,
    month,
    range: dates.length ? { start: dates[0], end: dates[dates.length - 1], month } : { start: null, end: null, month },
    statusOrder: readStatusOrder(root),
    cases,
    customers,
    routines: routines.masters.map(master => ({
      id: master.id,
      file: master.file,
      title: master.title,
      category: master.category,
      allDay: master.allDay,
      startTime: master.startTime,
      endTime: master.endTime,
      type: master.type,
      fcrDaily: master.fcrDaily,
      repeatInterval: master.repeatInterval,
      daysOfWeek: master.daysOfWeek,
      startRecur: master.startRecur,
      endRecur: master.endRecur,
      skipDates: master.skipDates,
      isTask: master.isTask,
    })),
    days,
    todayDay,
  };
}

function replaceNextCallout(body, next, due) {
  const lines = body.split('\n');
  const start = lines.findIndex(isActionCalloutStart);
  const block = [
    '> [!info] 下一步',
    '> **' + next + '**　·　到期日：' + due,
    '> 辦完後：改最上面的 \u0060下一步\u0060 和 \u0060due\u0060，再把新進度記在下面（最新放最上面）。',
  ];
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

function isActionCalloutStart(line) {
  return line.startsWith('> [!info] 下一步')
    || line.startsWith('> [!success] 已結案')
    || line.startsWith('> [!success] 本次活動已完成');
}

function replaceCompletedCallout(body, date) {
  const lines = body.split('\n');
  const start = lines.findIndex(isActionCalloutStart);
  const block = [
    '> [!success] 本次活動已完成',
    '> ' + date + ' 完成本次下一步，尚未安排下一次時間點。',
    '> 可從案件視窗選擇「輸入下一步」或「結案」。',
  ];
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

function replaceClosedCallout(body, date, note) {
  const lines = body.split('\n');
  const start = lines.findIndex(isActionCalloutStart);
  const block = ["> [!success] 已結案", '> ' + date + ' 案件已結案。'];
  const noteLines = String(note || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  for (const line of noteLines) block.push('> ' + line);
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

function createOverrideText(master, date, completed) {
  const lines = [
    '---',
    'title: ' + JSON.stringify(master.title),
    'timezone: ' + JSON.stringify(master.timezone || DEFAULT_TIMEZONE),
  ];
  if (!master.allDay) {
    lines.push('startTime: ' + JSON.stringify(master.startTime || ''));
    lines.push('endTime: ' + JSON.stringify(master.endTime || ''));
  }
  lines.push('date: ' + JSON.stringify(date));
  if (master.allDay) lines.push('allDay: true');
  lines.push('endDate:');
  lines.push('completed: ' + (completed === false ? 'false' : JSON.stringify(completed)));
  lines.push('recurringEventId: ' + JSON.stringify(master.file));
  lines.push('---', '');
  return lines.join('\n');
}

function sanitizeTitleForFilename(title) {
  return String(title).replace(/[\\/:"*?<>|]/g, ' ').replace(/\s+/g, ' ').trim() || 'routine';
}

function nextOverridePath(root, master, date) {
  const directory = path.join(root, ROUTINE_DIR);
  const base = date + ' ' + sanitizeTitleForFilename(master.title);
  let name = base + '.md';
  let suffix = 1;
  while (fs.existsSync(path.join(directory, name))) {
    name = base + '-_-_-' + suffix + '.md';
    suffix++;
  }
  return path.join(directory, name);
}

function updateMasterSkipDates(root, masterFile, date, add) {
  const file = path.join(root, ROUTINE_DIR, masterFile);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const { attrs } = parseFrontmatter(text);
  const current = Array.isArray(attrs.skipDates) ? attrs.skipDates.map(String).filter(isValidDate) : [];
  const set = new Set(current);
  const had = set.has(date);
  if (add) set.add(date); else set.delete(date);
  if (had === set.has(date)) return;
  const next = Array.from(set).sort();
  fs.writeFileSync(file, setFrontmatterFields(text, { skipDates: next }), 'utf8');
}

function timingMatchesMaster(master, override) {
  if (master.allDay !== override.allDay) return false;
  if (override.endDate && override.endDate !== override.date) return false;
  if (master.allDay) return true;
  return (master.startTime || '') === (override.startTime || '')
    && (master.endTime || '') === (override.endTime || '');
}

function toggleRoutineSync(root, date, ref, done, now) {
  const routines = readRoutines(root);
  const master = routines.masters.find(item =>
    item.id === ref || item.file === ref || item.id === ref.replace(/\.md$/, ''));
  if (!master) throw new VaultError('task-not-found', '找不到這個例行工作。');
  const existing = routines.overrides.find(item => item.masterId === master.id && item.date === date);
  if (done) {
    const completed = isoNowTaipei(now);
    if (existing) {
      const text = fs.readFileSync(path.join(root, existing.file), 'utf8');
      fs.writeFileSync(path.join(root, existing.file), setFrontmatterFields(text, { completed }), 'utf8');
    } else {
      if (!appliesOnDate(master, date)) throw new VaultError('task-not-found', '找不到這個例行工作。');
      const file = nextOverridePath(root, master, date);
      fs.writeFileSync(file, createOverrideText(master, date, completed), 'utf8');
    }
    updateMasterSkipDates(root, master.file, date, true);
    return;
  }
  if (!existing) return;
  if (!timingMatchesMaster(master, existing)) {
    const text = fs.readFileSync(path.join(root, existing.file), 'utf8');
    fs.writeFileSync(path.join(root, existing.file), setFrontmatterFields(text, { completed: false }), 'utf8');
    return;
  }
  fs.unlinkSync(path.join(root, existing.file));
  updateMasterSkipDates(root, master.file, date, false);
}

function toggleDailySync(root, date, index, done) {
  const day = readDaily(root).find(entry => entry.date === date);
  if (!day) throw new VaultError('task-not-found', '找不到這一天的待辦清單。');
  const tasks = readDailyCheckboxes(day.doc.body);
  const task = tasks.find(entry => entry.index === index);
  if (!task) throw new VaultError('task-not-found', '找不到這項待辦。');
  const lineIndex = findCheckboxLine(day, index);
  if (lineIndex < 0) throw new VaultError('task-not-found', '找不到這項待辦。');
  const line = day.lines[lineIndex];
  day.lines[lineIndex] = line.replace(/\[[ xX]\]/, done ? '[x]' : '[ ]');
  fs.writeFileSync(day.file, day.lines.join('\n'), 'utf8');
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

function createCustomerSync(root, input) {
  const body = input && typeof input === 'object' ? input : {};
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : '活躍';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (!name) throw new VaultError('name-required', '請填寫客戶姓名。');
  if (name.length > 60) throw new VaultError('name-too-long', '客戶姓名最多 60 個字。');
  if (phone.length > 80) throw new VaultError('phone-too-long', '電話最多 80 個字。');
  if (email.length > 120) throw new VaultError('email-too-long', 'Email 最多 120 個字。');
  if (status.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  if (notes.length > 2000) throw new VaultError('notes-too-long', '備註最多 2000 個字。');
  const directory = path.join(root, CUSTOMER_DIR);
  const file = path.join(directory, safeFileStem(name, '客戶') + '.md');
  if (fs.existsSync(file) || readCustomers(root).some(customer => customer.name === name)) {
    throw new VaultError('customer-exists', '已經有同名客戶。');
  }
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(file, customerText({ name, phone, email, status, notes }), 'utf8');
}

function updateCustomerSync(root, input) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id : '';
  const directory = path.join(root, CUSTOMER_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
  const oldFile = path.join(directory, fileName);
  const oldText = fs.readFileSync(oldFile, 'utf8').replace(/\r\n?/g, '\n');
  const existing = parseCustomer(fileName, oldText);
  const pick = (key, fallback) => body[key] === undefined ? fallback : (typeof body[key] === 'string' ? body[key] : fallback);
  const name = pick('name', existing.name).trim().replace(/\s+/g, ' ');
  const phone = pick('phone', existing.phone).trim();
  const email = pick('email', existing.email).trim();
  const status = pick('status', existing.status || '活躍').trim() || '活躍';
  const notes = pick('notes', existing.notes).trim();
  if (!name) throw new VaultError('name-required', '請填寫客戶姓名。');
  if (name.length > 60) throw new VaultError('name-too-long', '客戶姓名最多 60 個字。');
  if (phone.length > 80) throw new VaultError('phone-too-long', '電話最多 80 個字。');
  if (email.length > 120) throw new VaultError('email-too-long', 'Email 最多 120 個字。');
  if (status.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  if (notes.length > 2000) throw new VaultError('notes-too-long', '備註最多 2000 個字。');

  let targetFile = oldFile;
  if (name !== existing.name) {
    const candidate = path.join(directory, safeFileStem(name, '客戶') + '.md');
    if (candidate !== oldFile && fs.existsSync(candidate)) {
      throw new VaultError('customer-exists', '已經有同名客戶。');
    }
    if (readCustomers(root).some(customer => customer.id !== existing.id && customer.name === name)) {
      throw new VaultError('customer-exists', '已經有同名客戶。');
    }
    fs.renameSync(oldFile, candidate);
    targetFile = candidate;
    for (const caseName of listFiles(path.join(root, CASE_DIR), '.md')) {
      const caseFile = path.join(root, CASE_DIR, caseName);
      const caseText = fs.readFileSync(caseFile, 'utf8').replace(/\r\n?/g, '\n');
      const caseDoc = parseFrontmatter(caseText);
      if (typeof caseDoc.attrs.客戶 === 'string' && caseDoc.attrs.客戶.trim() === existing.name) {
        fs.writeFileSync(caseFile, setFrontmatterFields(caseText, { 客戶: name }), 'utf8');
      }
    }
  }

  let raw = targetFile === oldFile ? oldText : fs.readFileSync(targetFile, 'utf8').replace(/\r\n?/g, '\n');
  raw = setFrontmatterFields(raw, { title: name, 姓名: name, 電話: phone, Email: email, 狀態: status });
  const doc = parseFrontmatter(raw);
  let nextBody = doc.body.replace(/^# .*$/m, '# ' + name);
  nextBody = replaceSectionText(nextBody, '備註', notes);
  raw = raw.slice(0, raw.length - doc.body.length) + nextBody;
  fs.writeFileSync(targetFile, raw, 'utf8');
}

function createCaseSync(root, input, now) {
  const body = input && typeof input === 'object' ? input : {};
  const customerName = typeof body.customer === 'string' ? body.customer.trim() : '';
  const type = typeof body.type === 'string' ? body.type.trim().replace(/\s+/g, ' ') : '';
  const category = typeof body.category === 'string' ? body.category.trim().replace(/\s+/g, ' ') : '';
  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : '洽談中';
  const next = typeof body.next === 'string' ? body.next.trim().replace(/\s+/g, ' ') : '';
  const due = typeof body.due === 'string' ? body.due.trim() : '';
  const time = normalizeTimeInput(body);
  if (!customerName) throw new VaultError('bad-request', '請選擇客戶。');
  if (!type) throw new VaultError('type-required', '請填寫案件類型。');
  if (!category) throw new VaultError('category-required', '請填寫險種或方案。');
  if (!next) throw new VaultError('next-required', '請填寫下一步要做什麼。');
  if (!isValidDate(due)) throw new VaultError('due-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
  if (type.length > 30) throw new VaultError('type-too-long', '案件類型最多 30 個字。');
  if (category.length > 60) throw new VaultError('category-too-long', '險種或方案最多 60 個字。');
  if (status.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  if (next.length > 160) throw new VaultError('next-too-long', '下一步最多 160 個字。');
  const customer = readCustomers(root).find(item => item.name === customerName);
  if (!customer) throw new VaultError('customer-not-found', '找不到對應的客戶資料。');
  const directory = path.join(root, CASE_DIR);
  fs.mkdirSync(directory, { recursive: true });
  const base = safeFileStem(type + '-' + customerName + '-' + category, type + '-' + customerName);
  let fileName = base + '.md';
  let suffix = 2;
  while (fs.existsSync(path.join(directory, fileName))) {
    fileName = base + '-' + suffix + '.md';
    suffix++;
  }
  const title = customerName + '｜' + type + '（' + category + '）';
  const today = todayInTaipei(now);
  const lines = [
    '---',
    'title: ' + JSON.stringify(title),
    '類型: ' + JSON.stringify(type),
    '客戶: ' + JSON.stringify(customerName),
    '狀態: ' + JSON.stringify(status),
    '下一步: ' + JSON.stringify(next),
    'due: ' + due,
    ...(time.allDay
      ? ['allDay: true']
      : ['allDay: false', 'startTime: ' + JSON.stringify(time.startTime), 'endTime: ' + JSON.stringify(time.endTime)]),
    'tags:',
    '  - 案件',
    '---',
    '',
    '# ' + title,
    '',
    '> [!info] 下一步',
    '> **' + next + '**　·　到期日：' + due,
    '> 辦完後：改最上面的 \u0060下一步\u0060 和 \u0060due\u0060，再把新進度記在下面（最新放最上面）。',
    '',
    '## 基本資料',
    '- 險種：' + category,
    '- 保單號：',
    '- 聯絡方式：' + (customer.phone || ''),
    '',
    '## 進度紀錄',
    '',
    '### ' + today + '｜建立案件',
    '- 建立案件',
    '',
  ];
  fs.writeFileSync(path.join(directory, fileName), lines.join('\n'), 'utf8');
}

function routineInput(root, body, existing, now) {
  const title = typeof body.title === 'string' ? body.title.trim().replace(/\s+/g, ' ') : (existing ? existing.title : '');
  if (!title) throw new VaultError('title-required', '請填寫代辦事項名稱。');
  if (title.length > 80) throw new VaultError('title-too-long', '代辦事項名稱最多 80 個字。');
  const categoryRaw = typeof body.category === 'string' ? body.category.trim().replace(/\s+/g, ' ') : '';
  const category = categoryRaw || (existing ? existing.category : '未分類');
  if (category.length > 40) throw new VaultError('category-too-long', '分類最多 40 個字。');
  const allDay = body.allDay === undefined ? Boolean(existing && existing.allDay) : Boolean(body.allDay);
  let startTime = '';
  let endTime = '';
  if (!allDay) {
    startTime = typeof body.startTime === 'string' ? body.startTime.trim() : (existing ? existing.startTime : '');
    endTime = typeof body.endTime === 'string' ? body.endTime.trim() : (existing ? existing.endTime : '');
    if (!TIME_RE.test(startTime) || !TIME_RE.test(endTime)) {
      throw new VaultError('time-invalid', '請選擇有效的開始與結束時間（24 小時制 HH:MM）。');
    }
    if (endTime <= startTime) throw new VaultError('time-order', '結束時間必須晚於開始時間。');
  }
  const fcrDaily = body.fcrDaily === undefined ? (existing ? existing.fcrDaily : true) : Boolean(body.fcrDaily);
  let daysOfWeek = Array.isArray(body.daysOfWeek)
    ? body.daysOfWeek.map(code => String(code).trim()).filter(code => WEEKDAY_CODES[code] !== undefined)
    : (existing ? existing.daysOfWeek.slice() : []);
  if (fcrDaily) daysOfWeek = [];
  else if (!daysOfWeek.length) throw new VaultError('days-required', '請選擇每週重複的星期。');
  const intervalRaw = body.repeatInterval === undefined ? (existing ? existing.repeatInterval : 1) : Number(body.repeatInterval);
  if (!Number.isInteger(intervalRaw) || intervalRaw < 1 || intervalRaw > 365) {
    throw new VaultError('interval-invalid', '重複間隔必須是 1 到 365 的整數。');
  }
  const startRecurRaw = body.startRecur === undefined ? (existing && existing.startRecur ? existing.startRecur : todayInTaipei(now)) : String(body.startRecur).trim();
  if (!isValidDate(startRecurRaw)) throw new VaultError('start-invalid', '請選擇有效的開始日期（YYYY-MM-DD）。');
  const endRecurRaw = body.endRecur === undefined ? (existing ? existing.endRecur : '') : String(body.endRecur || '').trim();
  if (endRecurRaw && (!isValidDate(endRecurRaw) || endRecurRaw < startRecurRaw)) {
    throw new VaultError('end-invalid', '結束日期必須有效且不早於開始日期。');
  }
  return {
    title, category, allDay, startTime, endTime,
    fcrDaily, daysOfWeek, repeatInterval: intervalRaw,
    startRecur: startRecurRaw, endRecur: endRecurRaw,
  };
}

function createRoutineSync(root, body, now) {
  const data = routineInput(root, body, null, now);
  const directory = path.join(root, ROUTINE_DIR);
  fs.mkdirSync(directory, { recursive: true });
  const base = safeFileStem(data.title, '代辦事項');
  let fileName = base + '.md';
  let suffix = 2;
  while (fs.existsSync(path.join(directory, fileName))) {
    fileName = base + '-' + suffix + '.md';
    suffix++;
  }
  const lines = ['---', 'title: ' + JSON.stringify(data.title), 'type: recurring', 'isTask: true', '分類: ' + JSON.stringify(data.category), 'allDay: ' + (data.allDay ? 'true' : 'false')];
  if (!data.allDay) {
    lines.push('startTime: ' + JSON.stringify(data.startTime));
    lines.push('endTime: ' + JSON.stringify(data.endTime));
  }
  if (data.fcrDaily) lines.push('fcrDaily: true');
  else lines.push('daysOfWeek: [' + data.daysOfWeek.join(', ') + ']');
  lines.push('repeatInterval: ' + data.repeatInterval);
  lines.push('startRecur: ' + data.startRecur);
  if (data.endRecur) lines.push('endRecur: ' + data.endRecur);
  lines.push('---', '', '# ' + data.title, '');
  fs.writeFileSync(path.join(directory, fileName), lines.join('\n'), 'utf8');
}

function updateRoutineSync(root, body, now) {
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) throw new VaultError('bad-request', '缺少代辦事項編號。');
  const directory = path.join(root, ROUTINE_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('task-not-found', '找不到這個代辦事項。');
  const file = path.join(directory, fileName);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const routines = readRoutines(root);
  const existing = routines.masters.find(master => master.id === id);
  if (!existing) throw new VaultError('task-not-found', '找不到這個代辦事項。');
  const data = routineInput(root, body, existing, now);
  let raw = setFrontmatterFields(text, {
    title: data.title, 分類: data.category, allDay: data.allDay,
    repeatInterval: data.repeatInterval, startRecur: data.startRecur,
  });
  if (!data.allDay) raw = setFrontmatterFields(raw, { startTime: data.startTime, endTime: data.endTime });
  else {
    raw = removeFrontmatterField(raw, 'startTime');
    raw = removeFrontmatterField(raw, 'endTime');
  }
  if (data.fcrDaily) {
    raw = setFrontmatterFields(raw, { fcrDaily: true });
    raw = removeFrontmatterField(raw, 'daysOfWeek');
  } else {
    raw = removeFrontmatterField(raw, 'fcrDaily');
    raw = setFrontmatterFields(raw, { daysOfWeek: data.daysOfWeek });
  }
  if (data.endRecur) raw = setFrontmatterFields(raw, { endRecur: data.endRecur });
  else raw = removeFrontmatterField(raw, 'endRecur');
  const doc = parseFrontmatter(raw);
  let nextBody = doc.body;
  if (/^# .*$/m.test(nextBody)) nextBody = nextBody.replace(/^# .*$/m, '# ' + data.title);
  else nextBody = '# ' + data.title + '\n\n' + nextBody;
  raw = raw.slice(0, raw.length - doc.body.length) + nextBody;
  fs.writeFileSync(file, raw, 'utf8');
}

/**
 * Build a small file-backed store over an Obsidian life-insurance vault.
 * The vault's own Markdown files are the source of truth: cases, Full
 * Calendar recurring routine notes, their date overrides, and optional daily
 * checkboxes. Writes are synchronous and serialized through one promise chain.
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

  function snapshot(options = {}) {
    if (!fs.existsSync(root)) throw new VaultError('vault/missing', '找不到 Vault 資料夾：' + root);
    return buildSnapshot(root, clock(), options && typeof options === 'object' ? options.month : undefined);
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
    if (!isValidDate(due)) throw new VaultError('due-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
    if (note.length > 2000) throw new VaultError('note-too-long', '進度紀錄最多 2000 個字。');
    const time = normalizeTimeInput(body);

    let raw = setFrontmatterFields(text, { 下一步: next, due, allDay: time.allDay });
    raw = removeFrontmatterField(raw, 'completed');
    if (time.allDay) {
      raw = removeFrontmatterField(raw, 'startTime');
      raw = removeFrontmatterField(raw, 'endTime');
    } else {
      raw = setFrontmatterFields(raw, { startTime: time.startTime, endTime: time.endTime });
    }
    const updated = parseFrontmatter(raw);
    let newBody = replaceNextCallout(updated.body, next, due);
    if (note) {
      const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
      newBody = addHistoryRecord(newBody, todayInTaipei(clock()), '更新下一步',
        [...noteLines, '下一步：' + next + '（' + due + '）']);
    }
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return buildSnapshot(root, clock(), body.month);
  }

  function closeCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已經結案。');
    }
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (note.length > 2000) throw new VaultError('note-too-long', '結案說明最多 2000 個字。');
    const date = todayInTaipei(clock());

    let raw = setFrontmatterFields(text, { 狀態: '已結案', 下一步: '—' });
    raw = removeFrontmatterField(raw, 'due');
    raw = removeFrontmatterField(raw, 'completed');
    const updated = parseFrontmatter(raw);
    let newBody = replaceClosedCallout(updated.body, date, note);
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    newBody = addHistoryRecord(newBody, date, '結案', noteLines.length ? noteLines : ['案件結案']);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return buildSnapshot(root, clock(), body.month);
  }

  function completeCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，無法再完成下一步。');
    }
    if (isDoneValue(original.attrs.completed)) {
      throw new VaultError('no-current-step', '本次活動已完成，請輸入下一步或結案。');
    }
    const next = attribute(original.attrs, '下一步');
    const dueValue = attribute(original.attrs, 'due');
    const hasNext = Boolean(next && next !== '—');
    const hasDue = isValidDate(dueValue);
    if (!hasNext && !hasDue) {
      throw new VaultError('no-current-step', '這件案件目前沒有待完成的下一步。');
    }
    const date = todayInTaipei(clock());
    const bullets = [];
    if (hasNext) bullets.push('完成：' + next);
    if (hasDue) bullets.push('原定日期：' + dueValue);
    if (!bullets.length) bullets.push('完成本次活動');

    let raw = setFrontmatterFields(text, { 下一步: '—', completed: isoNowTaipei(clock()) });
    const updated = parseFrontmatter(raw);
    let newBody = replaceCompletedCallout(updated.body, date);
    newBody = addHistoryRecord(newBody, date, '完成本次活動', bullets);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return buildSnapshot(root, clock(), body.month);
  }

  function reopenCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 !== '已結案') {
      throw new VaultError('case-not-closed', '這件案件目前不是已結案狀態。');
    }
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (note.length > 2000) throw new VaultError('note-too-long', '說明最多 2000 個字。');
    const date = todayInTaipei(clock());
    const statusOrder = readStatusOrder(root);
    const openStatus = statusOrder.find(status => status && status !== '已結案') || '洽談中';
    const next = '重新開啟案件';

    let raw = setFrontmatterFields(text, { 狀態: openStatus, 下一步: next, due: date });
    raw = removeFrontmatterField(raw, 'completed');
    const updated = parseFrontmatter(raw);
    let newBody = replaceNextCallout(updated.body, next, date);
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    newBody = addHistoryRecord(newBody, date, '重新開啟', noteLines.length ? noteLines : ['重新開啟案件']);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return buildSnapshot(root, clock(), body.month);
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
    if (!isValidDate(date)) throw new VaultError('bad-request', '無法識別的待辦日期。');
    if (kind === 'r') {
      toggleRoutineSync(root, date, ref, body.done, clock());
      return buildSnapshot(root, clock(), body.month);
    }
    if (kind === 'd') {
      if (!/^\d+$/.test(ref)) throw new VaultError('bad-request', '無法識別的待辦編號。');
      toggleDailySync(root, date, Number(ref), body.done);
      return buildSnapshot(root, clock(), body.month);
    }
    throw new VaultError('bad-request', '無法識別的待辦類型。');
  }

  return {
    root,
    snapshot,
    updateCase: input => enqueue(() => updateCaseSync(input)),
    completeCase: input => enqueue(() => completeCaseSync(input)),
    closeCase: input => enqueue(() => closeCaseSync(input)),
    reopenCase: input => enqueue(() => reopenCaseSync(input)),
    toggleTask: input => enqueue(() => toggleTaskSync(input)),
    createCustomer: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createCustomerSync(root, body);
      return buildSnapshot(root, clock(), body.month);
    }),
    updateCustomer: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      updateCustomerSync(root, body);
      return buildSnapshot(root, clock(), body.month);
    }),
    createCase: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createCaseSync(root, body, clock());
      return buildSnapshot(root, clock(), body.month);
    }),
    createRoutine: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createRoutineSync(root, body, clock());
      return buildSnapshot(root, clock(), body.month);
    }),
    updateRoutine: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      updateRoutineSync(root, body, clock());
      return buildSnapshot(root, clock(), body.month);
    }),
  };
}
