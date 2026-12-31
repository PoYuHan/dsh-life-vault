import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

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
const EVENT_DIR = '行程';
const BASE_FILE = '案件總覽.base';
const DEFAULT_TIMEZONE = 'Asia/Taipei';
const WEEKDAY_CODES = { U: 0, M: 1, T: 2, W: 3, R: 4, F: 5, S: 6 };
const FALLBACK_STATUS_ORDER = ['進行中', '已結案'];
const LEGACY_CASE_STAGE_STATUSES = new Set(['洽談中', '待體檢', '待簽回', '送件中', '待補件', '審核中']);
const LEGACY_CASE_KEYS = ['保單號', '類型', 'tags'];
const LEGACY_CUSTOMER_KEYS = ['tags', 'title'];
const LEGACY_ROUTINE_KEYS = ['endRecur'];
const DAY_MS = 86400000;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const REPEAT_MODES = ['daily', 'weekday', 'weekly', 'monthly', 'yearly'];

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
const ROC_DATE_CN_RE = /^民國\s*([0-9]{1,3})\s*年\s*([0-9]{1,2})\s*月\s*([0-9]{1,2})\s*日$/;
const DATE_CN_RE = /^([0-9]{1,4})\s*年\s*([0-9]{1,2})\s*月\s*([0-9]{1,2})\s*日$/;
const DATE_SEP_RE = /^([0-9]{1,4})\s*[/-]\s*([0-9]{1,2})\s*[/-]\s*([0-9]{1,2})$/;

function resolveRocYear(raw) {
  if (!Number.isInteger(raw)) return null;
  if (raw >= 1900 && raw <= 2199) return raw;
  if (raw >= 1 && raw <= 250) return raw + 1911;
  return null;
}

function makeIsoDate(year, month, day) {
  if (!Number.isInteger(year) || year < 1900 || year > 2199) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) {
    return null;
  }
  return String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

/**
 * Convert a Taiwan calendar date (ROC or Gregorian) into zero-padded YYYY-MM-DD.
 * Accepts 民國115年12月29日, 115年12月29日, 115/12/29, 115-1-5, 2026-12-29,
 * 2026/12/29 and variants with surrounding whitespace. Returns null when invalid.
 */
export function rocToIsoDate(input) {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  let match = ROC_DATE_CN_RE.exec(trimmed);
  if (match) {
    const rocYear = Number(match[1]);
    if (!Number.isInteger(rocYear) || rocYear < 1 || rocYear > 250) return null;
    return makeIsoDate(rocYear + 1911, Number(match[2]), Number(match[3]));
  }

  match = DATE_CN_RE.exec(trimmed);
  if (match) {
    const year = resolveRocYear(Number(match[1]));
    if (year === null) return null;
    return makeIsoDate(year, Number(match[2]), Number(match[3]));
  }

  match = DATE_SEP_RE.exec(trimmed);
  if (match) {
    const year = resolveRocYear(Number(match[1]));
    if (year === null) return null;
    return makeIsoDate(year, Number(match[2]), Number(match[3]));
  }

  return null;
}

/** Alias kept for callers that normalize user-provided date input. */
export function normalizeDateInput(input) {
  return rocToIsoDate(input);
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Taiwan insurance age (FSC 人壽保險單示範條款):
 * 「被保險人的投保年齡，以足歲計算，但未滿一歲的零數超過六個月者，加算一歲。」
 * Exact six months does not round up; strictly beyond six months does.
 */
export function computeInsuranceAge(birthday, referenceDate) {
  if (!isValidDate(birthday) || !isValidDate(referenceDate)) return null;
  if (birthday > referenceDate) return null;
  const [by, bm, bd] = birthday.split('-').map(Number);
  const [ry, rm, rd] = referenceDate.split('-').map(Number);
  let fullYears = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) fullYears -= 1;
  if (fullYears < 0) return null;
  const lastY = by + fullYears;
  const totalMonths = lastY * 12 + (bm - 1) + 6;
  const sixY = Math.floor(totalMonths / 12);
  const sixM = (totalMonths % 12) + 1;
  const sixD = Math.min(bd, daysInMonth(sixY, sixM));
  const beyondSixMonths = ry > sixY
    || (ry === sixY && (rm > sixM || (rm === sixM && rd > sixD)));
  return beyondSixMonths ? fullYears + 1 : fullYears;
}

function normalizeCustomerGender(raw) {
  if (raw === null || raw === undefined) return '';
  const text = (typeof raw === 'string' ? raw : String(raw)).trim();
  if (!text) return '';
  const key = text.toLowerCase();
  if (['男', '男性', 'm', 'male'].includes(key) || ['男', '男性', 'M', 'Male'].includes(text)) return '男';
  if (['女', '女性', 'f', 'female'].includes(key) || ['女', '女性', 'F', 'Female'].includes(text)) return '女';
  throw new VaultError('gender-invalid', '性別請選擇「男」、「女」或留空。');
}

function normalizeCustomerBirthday(raw) {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'string' && !raw.trim()) return '';
  if (typeof raw !== 'string') {
    throw new VaultError('birthday-invalid', '生日格式不正確，請使用 YYYY-MM-DD 或民國年日期。');
  }
  const iso = rocToIsoDate(raw);
  if (!iso || !isValidDate(iso)) {
    throw new VaultError('birthday-invalid', '生日格式不正確，請使用 YYYY-MM-DD 或民國年日期。');
  }
  const year = Number(iso.slice(0, 4));
  if (year < 1900 || year > 2100) {
    throw new VaultError('birthday-invalid', '生日格式不正確，請使用 YYYY-MM-DD 或民國年日期。');
  }
  return iso;
}

function normalizeCustomerAge(raw) {
  if (raw === null || raw === undefined) return null;
  let value;
  if (typeof raw === 'number') {
    value = raw;
  } else if (typeof raw === 'string') {
    const text = raw.trim();
    if (!text) return null;
    if (!/^\d+$/.test(text)) {
      throw new VaultError('age-invalid', '年齡請填寫 0 到 150 之間的整數。');
    }
    value = Number(text);
  } else {
    throw new VaultError('age-invalid', '年齡請填寫 0 到 150 之間的整數。');
  }
  if (!Number.isInteger(value) || value < 0 || value > 150) {
    throw new VaultError('age-invalid', '年齡請填寫 0 到 150 之間的整數。');
  }
  return value;
}

function normalizeCustomerAddress(raw) {
  if (raw === null || raw === undefined) return '';
  const text = (typeof raw === 'string' ? raw : String(raw)).trim();
  if (text.length > 200) throw new VaultError('address-too-long', '地址最多 200 個字。');
  return text;
}

function parseCustomerGenderLenient(raw) {
  try {
    return normalizeCustomerGender(raw);
  } catch {
    return '';
  }
}

function parseCustomerBirthdayLenient(raw) {
  try {
    return normalizeCustomerBirthday(raw);
  } catch {
    return '';
  }
}

function parseCustomerAgeLenient(raw) {
  try {
    return normalizeCustomerAge(raw);
  } catch {
    return null;
  }
}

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
  if (!match) return { attrs: {}, body: raw, raw, hasFrontmatter: false };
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
      let parsed = null;
      try { parsed = JSON.parse(rawValue); } catch {}
      attrs[key] = Array.isArray(parsed) ? parsed : splitInlineList(rawValue.slice(1, -1));
    } else {
      attrs[key] = parseScalar(rawValue);
    }
  }
  return { attrs, body: raw.slice(match[0].length), raw, hasFrontmatter: true };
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
  if (key === '標籤' && Array.isArray(value)) {
    return '標籤: ' + JSON.stringify(value);
  }
  if (key === '關係' && Array.isArray(value)) {
    return '關係: ' + JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (value.some(item => item && typeof item === 'object')) return key + ': ' + JSON.stringify(value);
    return key + ': [' + value.map(item => typeof item === 'string' && /^[A-Za-z0-9_]+$/.test(item) ? item : JSON.stringify(String(item))).join(', ') + ']';
  }
  if (key === 'completed') {
    if (value === false) return 'completed: false';
    if (value === true) return 'completed: true';
    return 'completed: ' + JSON.stringify(String(value));
  }
  if (key === 'due') return 'due: ' + (value === null || value === undefined ? '' : String(value));
  if (key === 'date') return 'date: ' + (value === null || value === undefined ? '' : String(value));
  if (typeof value === 'boolean') return key + ': ' + (value ? 'true' : 'false');
  if (typeof value === 'number') return key + ': ' + String(value);
  if (value === null || value === undefined) return key + ':';
  return key + ': ' + JSON.stringify(String(value));
}

function frontmatterFieldMatches(line, key) {
  return line === key + ':' || line.startsWith(key + ':');
}

function setFrontmatterFieldsOrdered(raw, entries, insertAfter = {}) {
  const normalized = String(raw).replace(/\r\n?/g, '\n');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(normalized);
  if (!match) throw new VaultError('invalid-note', '這份筆記缺少 frontmatter。');
  const lines = match[1].split('\n');
  for (const [key, value] of Object.entries(entries)) {
    const nextLine = formatFrontmatterLine(key, value);
    const index = lines.findIndex(line => frontmatterFieldMatches(line, key));
    if (index >= 0) {
      lines[index] = nextLine;
      let j = index + 1;
      while (j < lines.length && (/^[ \t]+/.test(lines[j]) || /^- /.test(lines[j]))) {
        lines.splice(j, 1);
      }
      continue;
    }
    const afterKey = insertAfter && typeof insertAfter[key] === 'string' ? insertAfter[key] : '';
    let insertAt = -1;
    if (afterKey) {
      const anchorIndex = lines.findIndex(line => frontmatterFieldMatches(line, afterKey));
      if (anchorIndex >= 0) {
        let end = anchorIndex + 1;
        while (end < lines.length && (/^[ \t]+/.test(lines[end]) || /^- /.test(lines[end]))) end++;
        insertAt = end;
      }
    }
    if (insertAt >= 0) lines.splice(insertAt, 0, nextLine);
    else lines.push(nextLine);
  }
  return '---\n' + lines.join('\n') + '\n---\n' + normalized.slice(match[0].length);
}

function setFrontmatterFields(raw, entries) {
  return setFrontmatterFieldsOrdered(raw, entries);
}

function removeFrontmatterField(raw, key) {
  const normalized = String(raw).replace(/\r\n?/g, '\n');
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(normalized);
  if (!match) return normalized;
  const lines = match[1].split('\n');
  const out = [];
  let skipping = false;
  for (const line of lines) {
    if (!skipping && frontmatterFieldMatches(line, key)) {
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

function stripLegacyBasicDetails(body) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const range = sectionRange(lines, '基本資料');
  if (!range) return { body: normalized, changed: false };
  let changed = false;
  const kept = [];
  const legacyPattern = /^[-*]\s*(?:險種|保單號|聯絡方式)[：:].*$/;
  for (let i = range.start + 1; i < range.end; i++) {
    const line = lines[i];
    if (legacyPattern.test(line.trim())) {
      changed = true;
      continue;
    }
    kept.push(line);
  }
  const hasKeptContent = kept.some(line => line.trim() !== '');
  let nextBody;
  if (!hasKeptContent) {
    const before = lines.slice(0, range.start);
    const after = lines.slice(range.end);
    while (before.length && before[before.length - 1].trim() === '') before.pop();
    while (after.length && after[0].trim() === '') after.shift();
    if (before.length && after.length) nextBody = [...before, '', ...after].join('\n');
    else if (before.length) nextBody = [...before, ''].join('\n');
    else if (after.length) nextBody = after.join('\n');
    else nextBody = '';
    changed = true;
  } else if (changed) {
    const before = lines.slice(0, range.start + 1);
    const cleanedKept = kept.slice();
    while (cleanedKept.length && cleanedKept[cleanedKept.length - 1].trim() === '') cleanedKept.pop();
    const after = lines.slice(range.end);
    const out = [...before, ...cleanedKept];
    if (after.length) out.push('', ...after);
    nextBody = out.join('\n');
  } else {
    nextBody = normalized;
  }
  return { body: nextBody, changed };
}

function normalizeDetailEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new VaultError('details-invalid', '基本資料格式不正確。');
  }
  const label = typeof raw.label === 'string'
    ? raw.label.trim().replace(/\s+/g, ' ')
    : '';
  const value = raw.value === undefined || raw.value === null
    ? ''
    : String(raw.value).trim().replace(/\s*\n\s*/g, ' ');
  if (!label) return null;
  if (label.length > 120) throw new VaultError('detail-label-too-long', '基本資料標籤最多 120 個字。');
  if (value.length > 500) throw new VaultError('detail-value-too-long', '基本資料內容最多 500 個字。');
  return { label, value };
}

function ensureTrailingNewline(text) {
  return text.endsWith('\n') ? text : text + '\n';
}

function replaceBasicDetails(body, details) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const rendered = details.map(item => '- ' + item.label + '：' + item.value);
  const range = sectionRange(lines, '基本資料');
  if (range) {
    const before = lines.slice(0, range.start + 1);
    const after = lines.slice(range.end);
    const out = [...before, ...rendered];
    if (after.length) out.push('', ...after);
    return ensureTrailingNewline(out.join('\n'));
  }
  const section = ['## 基本資料', ...rendered];
  const progressIndex = lines.findIndex(line => line.trim() === '## 進度紀錄');
  if (progressIndex >= 0) {
    const before = lines.slice(0, progressIndex);
    while (before.length && before[before.length - 1] === '') before.pop();
    const after = lines.slice(progressIndex);
    return ensureTrailingNewline([...before, '', ...section, '', ...after].join('\n'));
  }
  const trimmed = normalized.replace(/\s+$/, '');
  return trimmed + '\n\n' + section.join('\n') + '\n';
}

function hashString(value) {
  let hash = 5381;
  const text = String(value);
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash) ^ text.charCodeAt(i);
  return (hash >>> 0).toString(36);
}

function parseHistoryBlocks(body, sectionName = '進度紀錄', idPrefix = 'hist-') {
  const lines = String(body).split('\n');
  const range = sectionRange(lines, sectionName);
  if (!range) return [];
  const blocks = [];
  let current = null;
  for (let i = range.start + 1; i < range.end; i++) {
    const line = lines[i];
    const heading = /^###\s+(.+?)\s*$/.exec(line);
    if (heading) {
      if (current) { current.end = i; blocks.push(current); }
      const segments = heading[1].split(/\s*[｜|]\s*/);
      let date = '';
      let title = heading[1].trim();
      const headingDate = rocToIsoDate(segments[0]);
      if (headingDate) {
        date = headingDate;
        segments.shift();
        title = segments.join('｜') || sectionName;
      }
      current = { start: i, end: range.end, date, title, bullets: [], eventId: '', id: '', completed: true, allDay: true, startTime: '', endTime: '', binding: '' };
      continue;
    }
    if (!current) continue;
    const trimmed = line.trim();
    const eventMarker = /^<!--\s*lv-event:(.+?)\s*-->$/.exec(trimmed);
    if (eventMarker) { current.eventId = eventMarker[1].trim(); continue; }
    const recordMarker = /^<!--\s*lv-record:([^\s]+)(.*?)\s*-->$/.exec(trimmed);
    if (recordMarker) {
      current.id = recordMarker[1];
      const props = recordMarker[2] || '';
      const done = /\bdone:(true|false)\b/.exec(props);
      if (done) current.completed = done[1] === 'true';
      const allDay = /\ballDay:(true|false)\b/.exec(props);
      if (allDay) current.allDay = allDay[1] === 'true';
      const startTime = /\bstartTime:([0-9:]+)\b/.exec(props);
      if (startTime) current.startTime = startTime[1];
      const endTime = /\bendTime:([0-9:]+)\b/.exec(props);
      if (endTime) current.endTime = endTime[1];
      const binding = /\bbinding:(self|customer|case)\b/.exec(props);
      if (binding) current.binding = binding[1];
      continue;
    }
    if (/^<!--.*-->$/.test(trimmed)) continue;
    const bullet = /^[ \t]*[-*][ \t]+(.+)$/.exec(line);
    if (bullet) current.bullets.push(bullet[1].trim());
    else if (trimmed && !trimmed.startsWith('>')) current.bullets.push(trimmed);
  }
  if (current) { current.end = range.end; blocks.push(current); }
  for (const block of blocks) {
    if (!block.id) block.id = idPrefix + hashString(block.date + '|' + block.title + '|' + block.bullets.join('|'));
  }
  return blocks;
}

function historyBlockLines(block) {
  const lines = ['### ' + block.date + '｜' + block.title];
  if (block.eventId) lines.push('<!-- lv-event:' + block.eventId + ' -->');
  const timeProps = block.allDay === false
    ? ' allDay:false startTime:' + (block.startTime || '') + ' endTime:' + (block.endTime || '')
    : ' allDay:true';
  const bindingProps = block.binding ? ' binding:' + block.binding : '';
  lines.push('<!-- lv-record:' + block.id + ' done:' + (block.completed ? 'true' : 'false') + timeProps + bindingProps + ' -->');
  for (const bullet of block.bullets) lines.push('- ' + bullet);
  lines.push('');
  return lines;
}

function updateHistoryRecordInBody(body, recordId, changes) {
  const blocks = parseHistoryBlocks(body);
  const block = blocks.find(item => item.id === recordId);
  if (!block) return null;
  const lines = String(body).split('\n');
  const nextBlock = {
    id: block.id,
    date: changes.date !== undefined ? changes.date : block.date,
    title: changes.title !== undefined ? changes.title : block.title,
    bullets: changes.bullets !== undefined ? changes.bullets : block.bullets,
    completed: changes.completed !== undefined ? Boolean(changes.completed) : block.completed,
    allDay: changes.allDay !== undefined ? Boolean(changes.allDay) : block.allDay,
    startTime: changes.startTime !== undefined ? changes.startTime : block.startTime,
    endTime: changes.endTime !== undefined ? changes.endTime : block.endTime,
    eventId: block.eventId,
    binding: block.binding || '',
  };
  lines.splice(block.start, block.end - block.start, ...historyBlockLines(nextBlock));
  return lines.join('\n');
}

function updateVisitRecordInBody(body, visitId, date, title, bullets, meta) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const block = parseHistoryBlocks(normalized, '拜訪紀錄', 'visit-').find(item => item.id === visitId);
  if (!block) return null;
  const lines = normalized.split('\n');
  const time = meta || { allDay: block.allDay, startTime: block.startTime, endTime: block.endTime };
  const nextBlock = {
    id: block.id,
    date,
    title,
    bullets,
    completed: block.completed,
    allDay: time.allDay,
    startTime: time.allDay ? '' : (time.startTime || ''),
    endTime: time.allDay ? '' : (time.endTime || ''),
    eventId: block.eventId,
    binding: block.binding || 'customer',
  };
  lines.splice(block.start, block.end - block.start, ...historyBlockLines(nextBlock));
  return lines.join('\n');
}

function removeHistoryBlockInBody(body, sectionName, idPrefix, recordId) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const block = parseHistoryBlocks(normalized, sectionName, idPrefix).find(item => item.id === recordId);
  if (!block) return null;
  const lines = normalized.split('\n');
  lines.splice(block.start, block.end - block.start);
  return lines.join('\n');
}

function readHistory(body) {
  return parseHistoryBlocks(body).map(block => ({
    id: block.id,
    date: block.date,
    title: block.title,
    bullets: block.bullets,
    completed: block.completed,
    allDay: block.allDay,
    startTime: block.startTime,
    endTime: block.endTime,
    eventId: block.eventId,
  }));
}

function readCustomerVisits(body) {
  return parseHistoryBlocks(body, '拜訪紀錄', 'visit-').map(block => ({
    id: block.id,
    date: block.date,
    title: block.title,
    bullets: block.bullets,
    completed: block.completed !== false,
    allDay: block.allDay !== false,
    startTime: block.allDay === false ? (block.startTime || '') : '',
    endTime: block.allDay === false ? (block.endTime || '') : '',
    eventId: block.eventId || '',
    binding: block.binding || 'customer',
  }));
}

function newEventId() {
  return 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

function normalizeCaseEvent(raw, fallbackId) {
  if (!raw || typeof raw !== 'object') return null;
  const next = typeof raw.next === 'string' ? raw.next.trim() : '';
  const due = rocToIsoDate(raw.due === null || raw.due === undefined ? '' : String(raw.due));
  if (!next && !due) return null;
  const allDayRaw = raw.allDay;
  const allDay = allDayRaw === undefined || allDayRaw === '' ? true : isTrue(allDayRaw);
  const completedRaw = raw.completed;
  const completed = completedRaw === true || isDoneValue(completedRaw);
  let completedAt = typeof raw.completedAt === 'string' ? raw.completedAt.trim() : '';
  if (!completedAt && typeof completedRaw === 'string' && completedRaw !== 'true' && completedRaw !== 'false') {
    completedAt = completedRaw.trim();
  }
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : (fallbackId || newEventId()),
    next,
    due,
    allDay,
    startTime: typeof raw.startTime === 'string' ? raw.startTime.trim() : '',
    endTime: typeof raw.endTime === 'string' ? raw.endTime.trim() : '',
    completed,
    completedAt: completed ? completedAt : '',
    note: typeof raw.note === 'string' ? raw.note : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    binding: 'case',
  };
}

function parseCaseEvents(attrs) {
  let rawEvents = attrs.events;
  if (typeof rawEvents === 'string' && rawEvents.trim()) {
    try {
      const parsed = JSON.parse(rawEvents);
      rawEvents = Array.isArray(parsed) ? parsed : null;
    } catch { rawEvents = null; }
  }
  if (Array.isArray(rawEvents)) {
    const events = rawEvents.map((raw, index) => normalizeCaseEvent(raw, 'ev-' + index)).filter(Boolean);
    if (events.length) return events;
  }
  const nextRaw = attribute(attrs, '下一步');
  const dueRaw = attribute(attrs, 'due');
  const nextValue = nextRaw === '—' ? '' : nextRaw;
  const due = rocToIsoDate(dueRaw);
  const completed = isDoneValue(attrs.completed);
  if (!nextValue && !due) return [];
  const completedRaw = attrs.completed;
  const completedAt = typeof completedRaw === 'string' && completedRaw !== 'true' && completedRaw !== 'false' ? completedRaw : '';
  return [{
    id: 'legacy',
    next: nextValue,
    due,
    allDay: attrs.allDay === undefined || attrs.allDay === '' ? true : isTrue(attrs.allDay),
    startTime: attribute(attrs, 'startTime'),
    endTime: attribute(attrs, 'endTime'),
    completed,
    completedAt: completed ? completedAt : '',
    note: '',
    createdAt: '',
    binding: 'case',
  }];
}

function sortActiveEvents(events) {
  return events.filter(event => !event.completed).sort((a, b) =>
    (a.due || '9999-99-99').localeCompare(b.due || '9999-99-99')
    || (a.createdAt || '').localeCompare(b.createdAt || '')
    || a.id.localeCompare(b.id));
}

function latestCompletedEvent(events) {
  return events.filter(event => event.completed).sort((a, b) =>
    (b.completedAt || '').localeCompare(a.completedAt || '')
    || (b.due || '0000-00-00').localeCompare(a.due || '0000-00-00')
    || b.id.localeCompare(a.id))[0] || null;
}

function primaryCaseEvent(events) {
  return sortActiveEvents(events)[0] || latestCompletedEvent(events) || null;
}

function serializeCaseEvents(events) {
  return events.map(event => ({
    id: event.id,
    next: event.next || '',
    due: event.due || '',
    allDay: event.allDay !== false,
    startTime: event.allDay === false ? (event.startTime || '') : '',
    endTime: event.allDay === false ? (event.endTime || '') : '',
    completed: Boolean(event.completed),
    completedAt: event.completed ? (event.completedAt || '') : '',
    note: typeof event.note === 'string' ? event.note : '',
    createdAt: event.createdAt || '',
    binding: 'case',
  }));
}

function syncLegacyEventFields(raw, events) {
  let out = events.length
    ? setFrontmatterFields(raw, { events: serializeCaseEvents(events) })
    : removeFrontmatterField(raw, 'events');
  const primary = primaryCaseEvent(events);
  if (!primary) {
    out = setFrontmatterFields(out, { 下一步: '—' });
    out = removeFrontmatterField(out, 'due');
    out = removeFrontmatterField(out, 'completed');
    out = removeFrontmatterField(out, 'allDay');
    out = removeFrontmatterField(out, 'startTime');
    out = removeFrontmatterField(out, 'endTime');
    return out;
  }
  out = setFrontmatterFields(out, {
    下一步: primary.completed ? '—' : (primary.next || '—'),
    allDay: primary.allDay !== false,
  });
  if (primary.due) out = setFrontmatterFields(out, { due: primary.due });
  else out = removeFrontmatterField(out, 'due');
  if (primary.allDay === false) {
    out = setFrontmatterFields(out, { startTime: primary.startTime || '', endTime: primary.endTime || '' });
  } else {
    out = removeFrontmatterField(out, 'startTime');
    out = removeFrontmatterField(out, 'endTime');
  }
  if (primary.completed) out = setFrontmatterFields(out, { completed: primary.completedAt || true });
  else out = removeFrontmatterField(out, 'completed');
  return out;
}

function parseCase(name, text) {
  const doc = parseFrontmatter(text);
  const attrs = doc.attrs;
  const id = name.slice(0, -3);
  const textValue = key => typeof attrs[key] === 'string' ? attrs[key] : '';
  const events = parseCaseEvents(attrs);
  const primary = primaryCaseEvent(events);
  const due = primary && primary.due ? primary.due : null;
  const status = textValue('狀態').trim();
  const next = primary ? (primary.completed ? '—' : primary.next) : textValue('下一步').trim();
  const allDay = primary ? primary.allDay !== false : (attrs.allDay === undefined || attrs.allDay === '' ? true : isTrue(attrs.allDay));
  const customerLink = parseCustomerLink(textValue('客戶'));
  const details = readBasicDetails(doc.body);
  const hasLegacyStageStatus = Boolean(doc.hasFrontmatter && LEGACY_CASE_STAGE_STATUSES.has(status));
  const hasLegacyFrontmatterKeys = Boolean(
    doc.hasFrontmatter && LEGACY_CASE_KEYS.some(key => Object.prototype.hasOwnProperty.call(doc.attrs, key)),
  );
  const hasLegacyBasicDetails = Boolean(doc.hasFrontmatter && stripLegacyBasicDetails(doc.body).changed);
  return {
    id,
    file: name,
    hasFrontmatter: Boolean(doc.hasFrontmatter),
    hasLegacyBasicDetails,
    hasLegacyStageStatus,
    hasLegacyFrontmatterKeys,
    title: textValue('title').trim() || id,
    caseNumber: textValue('案件編號').trim(),
    customer: customerLink.alias,
    customerLinkTarget: customerLink.isWikilink ? customerLink.target : '',
    customerId: textValue('客戶ID').trim(),
    customerIsWikilink: Boolean(customerLink.isWikilink && customerLink.target),
    tag: textValue('標籤').trim(),
    status,
    next,
    due,
    completed: primary ? Boolean(primary.completed) : isDoneValue(attrs.completed),
    allDay,
    startTime: primary ? (primary.startTime || '') : attribute(attrs, 'startTime'),
    endTime: primary ? (primary.endTime || '') : attribute(attrs, 'endTime'),
    events,
    closed: status === '已結案',
    details,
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

export function newCustomerId(now = new Date()) {
  return 'cust-' + todayInTaipei(now).replace(/-/g, '') + '-' + crypto.randomBytes(3).toString('hex');
}

export function formatCustomerLink(fileStem, displayName) {
  const stem = typeof fileStem === 'string' ? fileStem.trim() : (fileStem == null ? '' : String(fileStem).trim());
  const name = typeof displayName === 'string' ? displayName.trim() : (displayName == null ? '' : String(displayName).trim());
  if (!stem) return name;
  if (!name || stem === name) return '[[' + stem + ']]';
  return '[[' + stem + '|' + name + ']]';
}

export function parseCustomerLink(raw) {
  let text = raw === null || raw === undefined ? '' : String(raw).trim();
  while (text.length >= 2
    && ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'")))) {
    text = text.slice(1, -1).trim();
  }
  const match = /^\[\[([\s\S]*?)\]\]$/.exec(text);
  if (match) {
    const inner = match[1];
    const pipeIndex = inner.indexOf('|');
    let targetPart = pipeIndex >= 0 ? inner.slice(0, pipeIndex) : inner;
    const aliasPart = pipeIndex >= 0 ? inner.slice(pipeIndex + 1).trim() : '';
    targetPart = targetPart.split('#')[0].trim();
    if (targetPart.startsWith('客戶/')) targetPart = targetPart.slice(3).trim();
    if (/\.md$/i.test(targetPart)) targetPart = targetPart.slice(0, -3).trim();
    const target = targetPart;
    const alias = aliasPart || target;
    return { target, alias, isWikilink: true };
  }
  return { target: '', alias: text, isWikilink: false };
}

export function resolveCustomer(customers, ref) {
  const list = Array.isArray(customers) ? customers : [];
  const input = ref && typeof ref === 'object' ? ref : {};
  const customerId = typeof input.customerId === 'string' ? input.customerId.trim() : '';
  if (customerId) {
    const match = list.find(customer => customer && customer.customerId && customer.customerId === customerId);
    if (match) return { customer: match, ambiguous: false };
  }
  const fileCandidates = [input.customerFileId, input.customerLinkTarget, input.customer]
    .filter(value => typeof value === 'string' && value.trim())
    .map(value => value.trim());
  for (const candidate of fileCandidates) {
    const match = list.find(customer => customer && customer.id === candidate);
    if (match) return { customer: match, ambiguous: false };
  }
  const rawName = typeof input.customer === 'string' ? input.customer.trim() : '';
  if (rawName) {
    const matches = list.filter(customer => customer && customer.name === rawName);
    if (matches.length === 1) return { customer: matches[0], ambiguous: false };
    if (matches.length > 1) return { customer: null, ambiguous: true, candidates: matches };
  }
  return { customer: null, ambiguous: false };
}

function relationEntryKey(entry) {
  if (!entry) return '';
  return entry.target ? 't:' + entry.target : 'n:' + entry.alias;
}

function relationEntries(raw) {
  let values = [];
  if (Array.isArray(raw)) values = raw;
  else if (typeof raw === 'string') {
    const text = raw.trim();
    if (!text) return [];
    if (text.startsWith('[')) {
      let parsed = null;
      try { parsed = JSON.parse(text); } catch {}
      if (Array.isArray(parsed)) values = parsed;
      else if (text.endsWith(']')) values = splitInlineList(text.slice(1, -1));
      else values = [text];
    } else {
      values = [text];
    }
  }
  const out = [];
  const seen = new Set();
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const token = value.trim();
    if (!token) continue;
    const parsed = parseCustomerLink(token);
    const target = parsed.isWikilink ? parsed.target : '';
    const alias = parsed.alias || target;
    if (!target && !alias) continue;
    const key = target ? 't:' + target : 'n:' + alias;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ token, target, alias });
  }
  return out;
}

function parseRelationList(raw) {
  return relationEntries(raw).map(entry => entry.alias);
}

function normalizeRelationLink(link) {
  if (typeof link === 'string') {
    const token = link.trim();
    if (!token) return null;
    const parsed = parseCustomerLink(token);
    const target = parsed.isWikilink ? parsed.target : '';
    const alias = parsed.alias || target;
    return { token, target, alias };
  }
  if (!link || typeof link !== 'object') return null;
  const target = typeof link.target === 'string' ? link.target.trim() : '';
  const alias = typeof link.alias === 'string' ? link.alias.trim() : target;
  if (!target && !alias) return null;
  const token = typeof link.token === 'string' && link.token.trim()
    ? link.token.trim()
    : formatCustomerLink(target, alias);
  return { token, target, alias: alias || target };
}

function readCustomerRelationEntries(text) {
  const { attrs } = parseFrontmatter(text);
  return relationEntries(attrs.關係);
}

function updateCustomerRelationFile(root, customerFileId, transform) {
  const directory = path.join(root, CUSTOMER_DIR);
  const fileId = String(customerFileId || '').trim();
  if (!fileId) return false;
  const file = path.join(directory, fileId + '.md');
  if (!fs.existsSync(file)) return false;
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const entries = readCustomerRelationEntries(text);
  const nextEntries = transform(entries.map(entry => ({ ...entry })));
  if (!nextEntries) return false;
  const before = entries.map(entry => entry.token);
  const after = nextEntries.map(entry => entry.token);
  if (before.length === after.length && before.every((value, index) => value === after[index])) return false;
  fs.writeFileSync(file, setFrontmatterFields(text, { 關係: nextEntries.map(entry => entry.token) }), 'utf8');
  return true;
}

function addRelationEntry(entries, link) {
  const next = normalizeRelationLink(link);
  if (!next) return entries;
  const key = relationEntryKey(next);
  if (entries.some(entry => relationEntryKey(entry) === key)) return entries;
  return [...entries, next];
}

function removeRelationEntry(entries, targetId, legacyName = '', allowLegacyName = false) {
  const id = String(targetId || '').trim();
  return entries.filter(entry => {
    if (entry.target) return entry.target !== id;
    if (!allowLegacyName || !legacyName) return true;
    return entry.alias !== legacyName;
  });
}

function replaceRelationEntry(entries, fromId, oldName, toLink, allowLegacyName = false) {
  const link = normalizeRelationLink(toLink);
  if (!link) return entries;
  const from = String(fromId || '').trim();
  const out = [];
  const seen = new Set();
  for (const entry of entries) {
    let next = entry;
    if (entry.target) {
      if (entry.target === from) next = { ...link };
    } else if (allowLegacyName && oldName && entry.alias === oldName) {
      next = { ...link };
    }
    const key = relationEntryKey(next);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(next);
  }
  return out;
}

function resolveExistingRelationTargets(entries, customers, selfId) {
  const out = [];
  const seen = new Set();
  for (const entry of entries || []) {
    let target = null;
    if (entry.target) {
      target = customers.find(customer => customer.id === entry.target || customer.customerId === entry.target) || null;
      if (!target) {
        const matches = customers.filter(customer => customer.name === entry.target || customer.name === entry.alias);
        if (matches.length === 1) target = matches[0];
      }
    } else {
      const matches = customers.filter(customer => customer.name === entry.alias);
      if (matches.length === 1) target = matches[0];
    }
    if (!target || (selfId && target.id === selfId)) continue;
    if (seen.has(target.id)) continue;
    seen.add(target.id);
    out.push(target);
  }
  return out;
}

function resolveCustomerRelations(raw, source, customers) {
  const entries = relationEntries(raw);
  const out = [];
  const seen = new Set();
  for (const entry of entries) {
    const parsed = parseCustomerLink(entry.token);
    const display = parsed.isWikilink ? (parsed.target || parsed.alias) : parsed.alias;
    let resolution;
    if (parsed.isWikilink) {
      resolution = resolveCustomer(customers, { customerId: parsed.target, customerFileId: parsed.target });
      if (!resolution.customer && !resolution.ambiguous && parsed.alias && parsed.alias !== parsed.target) {
        resolution = resolveCustomer(customers, { customer: parsed.alias });
      }
    } else {
      const nameMatches = customers.filter(customer => customer.name === parsed.alias);
      if (nameMatches.length > 1) {
        resolution = { customer: null, ambiguous: true, candidates: nameMatches };
      } else {
        resolution = resolveCustomer(customers, {
          customerId: parsed.alias,
          customerFileId: parsed.alias,
          customer: parsed.alias,
        });
      }
    }
    if (resolution.ambiguous) {
      throw new VaultError('relation-ambiguous', '有多位同名客戶「' + (parsed.alias || parsed.target) + '」，請改用客戶檔名或客戶ID。');
    }
    if (!resolution.customer) {
      const selfText = parsed.isWikilink ? parsed.target : parsed.alias;
      if ((source.selfId && selfText === source.selfId)
        || (source.selfCustomerId && selfText === source.selfCustomerId)
        || (!parsed.isWikilink && source.selfName && parsed.alias === source.selfName)
        || (!parsed.isWikilink && source.selfOldName && parsed.alias === source.selfOldName)) {
        throw new VaultError('relation-self', '不能把自己加入關係。');
      }
      throw new VaultError('relation-not-found', '找不到要連結的客戶：' + display);
    }
    const target = resolution.customer;
    if ((source.selfId && target.id === source.selfId)
      || (source.selfOldId && target.id === source.selfOldId)
      || (source.selfCustomerId && target.customerId && target.customerId === source.selfCustomerId)) {
      throw new VaultError('relation-self', '不能把自己加入關係。');
    }
    if (seen.has(target.id)) continue;
    seen.add(target.id);
    out.push(target);
  }
  return out;
}

function removeCustomerFromRelations(root, deletedCustomer, options = {}) {
  const allowLegacyName = options.allowLegacyName !== false;
  for (const customer of readCustomers(root)) {
    if (customer.id === deletedCustomer.id) continue;
    updateCustomerRelationFile(
      root,
      customer.id,
      entries => removeRelationEntry(entries, deletedCustomer.id, deletedCustomer.name, allowLegacyName),
    );
  }
}

function parseCustomer(name, text) {
  const doc = parseFrontmatter(text);
  const attrs = doc.attrs;
  const id = name.slice(0, -3);
  const textValue = key => typeof attrs[key] === 'string' ? attrs[key] : '';
  const displayName = textValue('姓名').trim() || textValue('title').trim() || id;
  const parsedRelations = relationEntries(attrs.關係);
  const relationIds = [];
  const relationIdSeen = new Set();
  for (const entry of parsedRelations) {
    const targetId = entry.target || entry.alias;
    if (!targetId || relationIdSeen.has(targetId)) continue;
    relationIdSeen.add(targetId);
    relationIds.push(targetId);
  }
  return {
    id,
    file: name,
    hasFrontmatter: Boolean(doc.hasFrontmatter),
    hasLegacyFrontmatterKeys: Boolean(
      doc.hasFrontmatter && LEGACY_CUSTOMER_KEYS.some(key => Object.prototype.hasOwnProperty.call(doc.attrs, key)),
    ),
    customerId: textValue('客戶ID').trim(),
    name: displayName,
    gender: parseCustomerGenderLenient(attrs.性別),
    birthday: parseCustomerBirthdayLenient(attrs.生日),
    age: parseCustomerAgeLenient(attrs.年齡),
    phone: textValue('電話').trim(),
    address: textValue('地址').trim(),
    email: textValue('Email').trim() || textValue('email').trim() || textValue('電郵').trim(),
    status: textValue('狀態').trim(),
    tags: parseCustomerTags(attrs.標籤),
    relations: parsedRelations.map(entry => entry.alias),
    relationIds,
    relationEntries: parsedRelations.map(entry => ({
      target: entry.target,
      alias: entry.alias,
      token: entry.token,
    })),
    notes: readSectionText(doc.body, '備註'),
    visits: readCustomerVisits(doc.body),
    body: doc.body,
    raw: doc.raw,
  };
}

function normalizeTagList(raw) {
  const values = Array.isArray(raw) ? raw : (typeof raw === 'string' ? [raw] : []);
  const out = [];
  const seen = new Set();
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const tag = value.trim();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

function parseCustomerTags(value) {
  if (Array.isArray(value)) return normalizeTagList(value);
  if (typeof value !== 'string') return [];
  const text = value.trim();
  if (!text) return [];
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) return normalizeTagList(parsed);
    } catch {}
  }
  return normalizeTagList([text]);
}

function normalizeCustomerTags(raw) {
  const tags = normalizeTagList(raw);
  if (tags.some(tag => tag.length > 40)) {
    throw new VaultError('tag-too-long', '標籤最多 40 個字。');
  }
  return tags;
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

function bodyAfterH1(body) {
  const lines = String(body).replace(/\r\n?/g, '\n').split('\n');
  const heading = lines.findIndex(line => /^#\s+/.test(line));
  const rest = heading >= 0 ? lines.slice(heading + 1) : lines;
  return rest.join('\n').trim();
}

function selfEventText(event) {
  const lines = [
    '---',
    formatFrontmatterLine('id', event.id),
    formatFrontmatterLine('title', event.title),
    formatFrontmatterLine('date', event.date),
    formatFrontmatterLine('allDay', Boolean(event.allDay)),
  ];
  if (!event.allDay) {
    lines.push(formatFrontmatterLine('startTime', event.startTime || ''));
    lines.push(formatFrontmatterLine('endTime', event.endTime || ''));
  }
  if (event.repeat) {
    lines.push(formatFrontmatterLine('repeat', true));
    lines.push(formatFrontmatterLine('repeatMode', event.repeatMode || 'daily'));
    if (event.repeatMode === 'weekly' || event.repeatMode === 'weekday') {
      lines.push(formatFrontmatterLine('daysOfWeek', Array.isArray(event.daysOfWeek) ? event.daysOfWeek : []));
    }
    lines.push(formatFrontmatterLine('repeatInterval', event.repeatInterval || 1));
    if (event.repeatCount > 0) lines.push(formatFrontmatterLine('repeatCount', event.repeatCount));
  }
  lines.push(formatFrontmatterLine('binding', 'self'));
  lines.push(formatFrontmatterLine('createdAt', event.createdAt || ''));
  lines.push('---', '', '# ' + event.title, '');
  const note = typeof event.note === 'string' ? event.note.trim() : '';
  if (note) lines.push(note, '');
  return lines.join('\n');
}

function parseSelfEventFile(name, text) {
  const doc = parseFrontmatter(text);
  const attrs = doc.attrs;
  const id = attribute(attrs, 'id');
  const title = attribute(attrs, 'title');
  const date = rocToIsoDate(attribute(attrs, 'date')) || '';
  if (!id || !title || !isValidDate(date)) return null;
  const allDay = attrs.allDay === undefined || attrs.allDay === '' ? true : isTrue(attrs.allDay);
  const repeat = isTrue(attrs.repeat);
  const rawRepeatMode = attribute(attrs, 'repeatMode');
  const repeatMode = REPEAT_MODES.includes(rawRepeatMode) ? rawRepeatMode : 'daily';
  const intervalRaw = Number(attrs.repeatInterval);
  const countRaw = Number(attrs.repeatCount);
  let daysOfWeek = [];
  if (repeat && repeatMode === 'weekday') daysOfWeek = ['M', 'T', 'W', 'R', 'F'];
  else if (repeat && repeatMode === 'weekly' && Array.isArray(attrs.daysOfWeek)) {
    daysOfWeek = attrs.daysOfWeek.map(value => String(value).trim()).filter(code => WEEKDAY_CODES[code] !== undefined);
  }
  return {
    id,
    title,
    date,
    allDay,
    startTime: allDay ? '' : attribute(attrs, 'startTime'),
    endTime: allDay ? '' : attribute(attrs, 'endTime'),
    repeat,
    repeatMode: repeat ? repeatMode : 'daily',
    repeatInterval: repeat && Number.isFinite(intervalRaw) && intervalRaw >= 1 ? Math.floor(intervalRaw) : 1,
    repeatCount: repeat && Number.isInteger(countRaw) && countRaw >= 1 ? countRaw : 0,
    daysOfWeek,
    note: bodyAfterH1(doc.body),
    binding: 'self',
    createdAt: attribute(attrs, 'createdAt'),
    file: name,
  };
}

function readSelfEvents(root) {
  const directory = path.join(root, EVENT_DIR);
  const out = [];
  for (const name of listFiles(directory, '.md')) {
    const parsed = parseSelfEventFile(name, fs.readFileSync(path.join(directory, name), 'utf8'));
    if (parsed) out.push(parsed);
  }
  return out.sort((a, b) =>
    a.date.localeCompare(b.date)
    || a.startTime.localeCompare(b.startTime)
    || a.title.localeCompare(b.title, 'zh-Hant')
    || a.file.localeCompare(b.file, 'zh-Hant'));
}

function selfEventRecurrenceConfig(event) {
  const parts = String(event.date || '').split('-').map(Number);
  const mode = REPEAT_MODES.includes(event.repeatMode) ? event.repeatMode : 'daily';
  const intervalRaw = Number(event.repeatInterval);
  const countRaw = Number(event.repeatCount);
  return {
    type: 'recurring',
    startRecur: event.date,
    repeat: Boolean(event.repeat),
    fcrDaily: mode === 'daily',
    daysOfWeek: mode === 'weekday'
      ? ['M', 'T', 'W', 'R', 'F']
      : (mode === 'weekly' && Array.isArray(event.daysOfWeek) ? event.daysOfWeek.slice() : []),
    dayOfMonth: mode === 'monthly' || mode === 'yearly' ? parts[2] : null,
    month: mode === 'yearly' ? parts[1] : null,
    repeatInterval: Number.isFinite(intervalRaw) && intervalRaw >= 1 ? Math.floor(intervalRaw) : 1,
    repeatCount: Number.isInteger(countRaw) && countRaw > 0 ? countRaw : 0,
    skipDates: [],
  };
}

function selfEventOccursOn(event, date) {
  if (!isValidDate(date)) return false;
  if (!event.repeat) return date === event.date;
  return appliesOnDate(selfEventRecurrenceConfig(event), date);
}

function expandSelfEventOccurrences(events, dates) {
  const uniqueDates = Array.from(new Set((Array.isArray(dates) ? dates : []).filter(isValidDate))).sort();
  const out = [];
  for (const event of events) {
    for (const date of uniqueDates) {
      if (!selfEventOccursOn(event, date)) continue;
      out.push({
        ...event,
        seriesId: event.id,
        baseDate: event.date,
        date,
        occurrenceDate: date,
        occurrenceKey: event.id + '|' + date,
        isRecurring: Boolean(event.repeat),
      });
    }
  }
  return out.sort((a, b) =>
    a.date.localeCompare(b.date)
    || (a.startTime || '').localeCompare(b.startTime || '')
    || (a.title || '').localeCompare(b.title || '', 'zh-Hant')
    || (a.file || '').localeCompare(b.file || '', 'zh-Hant'));
}

function normalizeSelfEventTitle(raw) {
  return typeof raw === 'string' ? raw.trim().replace(/\s+/g, ' ') : '';
}

function nextSelfEventPath(root, date, title, excludePath) {
  const directory = path.join(root, EVENT_DIR);
  const base = date + ' ' + safeFileStem(title, '行程');
  for (let suffix = 1; suffix < 1000; suffix++) {
    const name = base + (suffix === 1 ? '' : '-' + suffix) + '.md';
    const file = path.join(directory, name);
    if (excludePath && path.resolve(file) === path.resolve(excludePath)) return file;
    if (!fs.existsSync(file)) return file;
  }
  throw new VaultError('event-path-exhausted', '找不到可用的檔名，請調整行程標題。');
}

function newSelfEventId() {
  return 'self-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

const WINDOWS_RESERVED_STEM_RE = /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;

function safeFileStem(value, fallback) {
  let stem = String(value)
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '');
  if (!stem) return fallback;
  if (WINDOWS_RESERVED_STEM_RE.test(stem)) stem = stem + '_';
  return stem;
}

function allocateCustomerFileStem(directory, name, excludeFileName = '') {
  const base = safeFileStem(name, '客戶');
  let stem = base;
  let suffix = 2;
  while (fs.existsSync(path.join(directory, stem + '.md'))
    && (stem + '.md') !== excludeFileName) {
    stem = base + '-' + suffix;
    suffix++;
  }
  return stem;
}

function customerRelationTokens(relations) {
  const out = [];
  const seen = new Set();
  for (const relation of Array.isArray(relations) ? relations : []) {
    let entry = null;
    if (typeof relation === 'string') {
      entry = normalizeRelationLink(relation);
    } else if (relation && typeof relation === 'object') {
      if (typeof relation.token === 'string' && !relation.target && !relation.id && !relation.name) {
        entry = normalizeRelationLink(relation.token);
      } else {
        const target = relation.target || relation.id || relation.fileStem || '';
        const alias = relation.alias || relation.name || relation.displayName || target;
        if (target || alias) {
          entry = {
            token: formatCustomerLink(target, alias),
            target,
            alias,
          };
        }
      }
    }
    if (!entry) continue;
    const key = relationEntryKey(entry);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(entry.token);
  }
  return out;
}

function customerText(data) {
  const notes = data.notes ? String(data.notes).replace(/\s+$/, '') : '';
  const ageValue = data.birthday || data.age === null || data.age === undefined ? '' : String(data.age);
  const lines = [
    '---',
    '姓名: ' + JSON.stringify(data.name),
    '客戶ID: ' + JSON.stringify(data.customerId || ''),
    '性別: ' + JSON.stringify(data.gender || ''),
    '生日: ' + JSON.stringify(data.birthday || ''),
    '年齡: ' + (ageValue === '' ? '""' : ageValue),
    '電話: ' + JSON.stringify(data.phone || ''),
    '地址: ' + JSON.stringify(data.address || ''),
    'Email: ' + JSON.stringify(data.email || ''),
    '狀態: ' + JSON.stringify(data.status || 'C'),
    '標籤: ' + JSON.stringify(data.tags || []),
    formatFrontmatterLine('關係', customerRelationTokens(data.relations || [])),
    '---',
    '',
    '# ' + data.name,
    '',
    '## 備註',
    '',
  ];
  if (notes) lines.push(...notes.split('\n'), '');
  lines.push('## 拜訪紀錄', '', '## 關聯案件', '![[客戶案件.base#客戶案件]]', '');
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

export function initializeVault(root) {
  if (typeof root !== 'string' || !root.trim()) {
    throw new VaultError('bad-request', '請選擇 Vault 的資料夾路徑。');
  }
  const dir = path.resolve(root.trim());
  if (fs.existsSync(dir)) {
    if (!fs.statSync(dir).isDirectory()) {
      throw new VaultError('path-invalid', '選擇的路徑不是資料夾。');
    }
    const entries = fs.readdirSync(dir).filter(name => name !== '.DS_Store' && name !== 'Thumbs.db');
    if (entries.length > 0) {
      throw new VaultError('folder-not-empty', '這個資料夾不是空的，請選擇新的或空的資料夾來建立 Vault。');
    }
  } else {
    fs.mkdirSync(dir, { recursive: true });
  }
  for (const sub of [CASE_DIR, DAILY_DIR, ROUTINE_DIR, CUSTOMER_DIR, EVENT_DIR, '範本', '.obsidian']) {
    fs.mkdirSync(path.join(dir, sub), { recursive: true });
  }
  const appJson = path.join(dir, '.obsidian', 'app.json');
  if (!fs.existsSync(appJson)) fs.writeFileSync(appJson, '{}\n', 'utf8');
  return dir;
}

/**
 * Pure in-memory check (zero disk I/O) for whether any customer/case needs
 * identity backfill: missing 客戶ID, plain-text 關係 links, or cases that
 * need a [[wikilink]] / 客戶ID upgrade.
 */
function checkIdentityBackfillNeeded(rawCustomers, rawCases, rawRoutines) {
  const customers = Array.isArray(rawCustomers) ? rawCustomers : [];
  const cases = Array.isArray(rawCases) ? rawCases : [];
  const routines = Array.isArray(rawRoutines) ? rawRoutines : [];
  for (const customer of customers) {
    if (!customer || !customer.hasFrontmatter) continue;
    if (!customer.customerId) return true;
    if (customer.hasLegacyFrontmatterKeys) return true;
    const entries = Array.isArray(customer.relationEntries) ? customer.relationEntries : [];
    for (const entry of entries) {
      if (!entry || entry.target) continue;
      const resolved = resolveCustomer(customers, { customer: entry.alias });
      if (resolved.ambiguous) continue;
      if (resolved.customer && resolved.customer.id !== customer.id) return true;
    }
  }
  for (const item of cases) {
    if (!item || !item.hasFrontmatter) continue;
    if (item.hasLegacyBasicDetails || item.hasLegacyStageStatus || item.hasLegacyFrontmatterKeys) return true;
    if (!(item.customer || item.customerLinkTarget || item.customerId)) continue;
    const resolved = resolveCustomer(customers, item);
    if (resolved.ambiguous || !resolved.customer) continue;
    const target = resolved.customer;
    const linkNeeds = !item.customerIsWikilink
      || item.customerLinkTarget !== target.id
      || item.customer !== target.name;
    const idNeeds = !item.customerId || (target.customerId && item.customerId !== target.customerId);
    if (linkNeeds || idNeeds) return true;
  }
  for (const routine of routines) {
    if (routine && routine.hasLegacyEndRecur) return true;
  }
  return false;
}

/**
 * Idempotent background-friendly backfill of 客戶ID, case 客戶 wikilinks +
 * 客戶ID, and plain-text customer 關係 links, written in place.
 */
export function syncVaultIdentityLinks(root, now = new Date()) {
  const summary = {
    customersUpdated: 0,
    casesUpdated: 0,
    relationsUpdated: 0,
    routinesUpdated: 0,
    totalUpdated: 0,
    skippedAmbiguousCases: [],
    errors: [],
  };
  if (!root || !fs.existsSync(root)) return summary;
  const rootDir = path.resolve(String(root));
  const customerDir = path.join(rootDir, CUSTOMER_DIR);
  const caseDir = path.join(rootDir, CASE_DIR);
  const routineDir = path.join(rootDir, ROUTINE_DIR);
  const updatedFiles = new Set();
  const recordError = (relativeFile, error) => {
    summary.errors.push({
      file: relativeFile,
      message: error && error.message ? error.message : String(error),
    });
  };

  // Phase 1a: collect all existing non-empty customer IDs.
  const usedIds = new Set();
  const customerFileNames = listFiles(customerDir, '.md');
  for (const fileName of customerFileNames) {
    try {
      const filePath = path.join(customerDir, fileName);
      const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');
      const doc = parseFrontmatter(text);
      const existingId = attribute(doc.attrs, '客戶ID');
      if (existingId) usedIds.add(existingId);
    } catch {}
  }

  // Phase 1b: generate missing 客戶ID values directly after 姓名 and strip legacy keys.
  for (const fileName of customerFileNames) {
    const relativeFile = '客戶/' + fileName;
    try {
      const filePath = path.join(customerDir, fileName);
      const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');
      const doc = parseFrontmatter(text);
      if (!doc.hasFrontmatter) continue;
      let nextText = text;
      let changed = false;
      if (!attribute(doc.attrs, '客戶ID')) {
        let id = newCustomerId(now);
        let guard = 0;
        while (usedIds.has(id) && guard < 30) {
          id = newCustomerId(now);
          guard++;
        }
        usedIds.add(id);
        nextText = setFrontmatterFieldsOrdered(nextText, { 客戶ID: id }, { 客戶ID: '姓名' });
        changed = true;
      }
      for (const key of LEGACY_CUSTOMER_KEYS) {
        if (!Object.prototype.hasOwnProperty.call(doc.attrs, key)) continue;
        nextText = removeFrontmatterField(nextText, key);
        changed = true;
      }
      if (!changed) continue;
      fs.writeFileSync(filePath, nextText, 'utf8');
      summary.customersUpdated++;
      updatedFiles.add(relativeFile);
    } catch (error) {
      recordError(relativeFile, error);
    }
  }

  // Phase 2: backfill 客戶 wikilink / 客戶ID, normalize legacy statuses and clean legacy case attributes.
  const customers = readCustomers(rootDir);
  for (const fileName of listFiles(caseDir, '.md')) {
    const relativeFile = '案件/' + fileName;
    try {
      const filePath = path.join(caseDir, fileName);
      const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');
      const doc = parseFrontmatter(text);
      if (!doc.hasFrontmatter) continue;
      const stripped = stripLegacyBasicDetails(doc.body);
      const entries = {};
      if (LEGACY_CASE_STAGE_STATUSES.has(attribute(doc.attrs, '狀態'))) {
        entries['狀態'] = '進行中';
      }
      const legacyKeys = LEGACY_CASE_KEYS.filter(key => Object.prototype.hasOwnProperty.call(doc.attrs, key));
      const rawCustomer = attribute(doc.attrs, '客戶');
      const rawCustomerId = attribute(doc.attrs, '客戶ID');
      if (rawCustomer || rawCustomerId) {
        const link = parseCustomerLink(rawCustomer);
        const resolved = resolveCustomer(customers, {
          customerId: rawCustomerId,
          customerLinkTarget: link.isWikilink ? link.target : '',
          customer: link.alias,
        });
        if (resolved.ambiguous) {
          summary.skippedAmbiguousCases.push(relativeFile);
        } else if (resolved.customer) {
          const target = resolved.customer;
          const desiredLink = formatCustomerLink(target.id, target.name);
          const desiredId = target.customerId || '';
          const needsLink = !link.isWikilink || link.target !== target.id || link.alias !== target.name;
          const needsId = Boolean(desiredId && rawCustomerId !== desiredId);
          if (needsLink) entries['客戶'] = desiredLink;
          if (needsId) entries['客戶ID'] = desiredId;
        }
      }
      if (Object.keys(entries).length === 0 && legacyKeys.length === 0 && !stripped.changed) continue;
      let nextText = Object.keys(entries).length
        ? setFrontmatterFieldsOrdered(text, entries, { 客戶ID: '客戶' })
        : text;
      for (const key of legacyKeys) nextText = removeFrontmatterField(nextText, key);
      if (stripped.changed) {
        const updatedDoc = parseFrontmatter(nextText);
        nextText = nextText.slice(0, nextText.length - updatedDoc.body.length) + stripped.body;
      }
      fs.writeFileSync(filePath, nextText, 'utf8');
      summary.casesUpdated++;
      updatedFiles.add(relativeFile);
    } catch (error) {
      recordError(relativeFile, error);
    }
  }

  // Phase 3: upgrade unambiguous plain-text 關係 entries to [[wikilinks]].
  for (const fileName of listFiles(customerDir, '.md')) {
    const relativeFile = '客戶/' + fileName;
    try {
      const filePath = path.join(customerDir, fileName);
      const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');
      const doc = parseFrontmatter(text);
      if (!doc.hasFrontmatter) continue;
      const entries = relationEntries(doc.attrs.關係);
      if (!entries.some(entry => !entry.target)) continue;
      const currentCustomer = parseCustomer(fileName, text);
      const originalTokens = entries.map(entry => entry.token);
      const nextTokens = [];
      const seen = new Set();
      let changed = false;
      for (const entry of entries) {
        let token = entry.token;
        if (!entry.target) {
          const resolved = resolveCustomer(customers, { customer: entry.alias });
          if (!resolved.ambiguous && resolved.customer && resolved.customer.id !== currentCustomer.id) {
            token = formatCustomerLink(resolved.customer.id, resolved.customer.name);
            changed = true;
          }
        }
        if (!token || seen.has(token)) {
          changed = true;
          continue;
        }
        seen.add(token);
        nextTokens.push(token);
      }
      const unchanged = nextTokens.length === originalTokens.length
        && nextTokens.every((token, index) => token === originalTokens[index]);
      if (!changed && unchanged) continue;
      if (unchanged) continue;
      const nextText = setFrontmatterFields(text, { 關係: nextTokens });
      fs.writeFileSync(filePath, nextText, 'utf8');
      summary.relationsUpdated++;
      updatedFiles.add(relativeFile);
    } catch (error) {
      recordError(relativeFile, error);
    }
  }

  // Phase 4: strip legacy endRecur from routine masters (skip single-day overrides).
  for (const fileName of listFiles(routineDir, '.md')) {
    if (/^\d{4}-\d{2}-\d{2} /.test(fileName)) continue;
    const relativeFile = '例行/' + fileName;
    try {
      const filePath = path.join(routineDir, fileName);
      const text = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n');
      const doc = parseFrontmatter(text);
      if (!doc.hasFrontmatter) continue;
      const legacyKeys = LEGACY_ROUTINE_KEYS.filter(key => Object.prototype.hasOwnProperty.call(doc.attrs, key));
      if (!legacyKeys.length) continue;
      let nextText = text;
      for (const key of legacyKeys) nextText = removeFrontmatterField(nextText, key);
      fs.writeFileSync(filePath, nextText, 'utf8');
      summary.routinesUpdated++;
      updatedFiles.add(relativeFile);
    } catch (error) {
      recordError(relativeFile, error);
    }
  }

  summary.totalUpdated = updatedFiles.size;
  return summary;
}

/**
 * Pure read-only schema/spec inspection for a Life Vault directory.
 * Never writes, creates, deletes, or emits events.
 */
export function inspectVault(root) {
  const resolved = path.resolve(String(root));
  if (!fs.existsSync(resolved)) {
    throw new VaultError('path-not-found', '找不到這個資料夾路徑。');
  }
  if (!fs.statSync(resolved).isDirectory()) {
    throw new VaultError('path-invalid', '選擇的路徑不是資料夾。');
  }

  const EXPECTED_FOLDERS = ['客戶', '案件', '例行', '每日', '行程', '範本'];
  const EXPECTED_TEMPLATES = [
    '00_使用說明.md',
    '範本/客戶範本.md',
    '範本/案件範本.md',
    '範本/待辦事項範本.md',
    '範本/每日筆記範本.md',
  ];
  const legacyItems = [];
  const hasKey = (attrs, key) => Object.prototype.hasOwnProperty.call(attrs, key);
  const textValue = (attrs, key) => (typeof attrs[key] === 'string' ? attrs[key].trim() : '');
  const hasText = (attrs, key) => textValue(attrs, key) !== '';
  const addLegacy = message => { legacyItems.push(message); };

  // 1. Structure
  const missingFolders = EXPECTED_FOLDERS.filter(folder => {
    const target = path.join(resolved, folder);
    return !fs.existsSync(target) || !fs.statSync(target).isDirectory();
  });
  const structureItems = missingFolders.map(folder => ({
    file: folder,
    missing: [folder],
    notes: ['缺少資料夾：' + folder],
  }));

  // 2. Customers
  const customerDir = path.join(resolved, '客戶');
  const customerFileNames = listFiles(customerDir, '.md');
  const inspectCustomers = [];
  const customerMissingFields = {};
  const customerItems = [];
  let customerIssues = 0;
  const bumpCustomer = field => {
    customerMissingFields[field] = (customerMissingFields[field] || 0) + 1;
    customerIssues++;
  };
  for (const fileName of customerFileNames) {
    const file = path.join(customerDir, fileName);
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const doc = parseFrontmatter(text);
    const attrs = doc.attrs;
    inspectCustomers.push(parseCustomer(fileName, text));
    const missing = [];
    const notes = [];
    const addMissing = field => {
      missing.push(field);
      bumpCustomer(field);
    };

    if (!hasText(attrs, '姓名')) addMissing('姓名');
    if (!hasText(attrs, '客戶ID')) addMissing('客戶ID');

    const genderRaw = textValue(attrs, '性別');
    if (!genderRaw) {
      addMissing('性別');
    } else {
      try {
        normalizeCustomerGender(genderRaw);
      } catch {
        missing.push('性別格式不正確');
        notes.push('性別格式不正確');
        bumpCustomer('性別格式不正確');
      }
    }

    const birthdayRaw = textValue(attrs, '生日');
    const ageRaw = textValue(attrs, '年齡');
    if (birthdayRaw) {
      try {
        normalizeCustomerBirthday(birthdayRaw);
      } catch {
        missing.push('生日格式不正確');
        notes.push('生日格式不正確');
        bumpCustomer('生日格式不正確');
      }
    } else if (!ageRaw) {
      addMissing('生日 / 年齡');
    }

    if (!hasText(attrs, '地址')) addMissing('地址');

    const status = textValue(attrs, '狀態');
    if (!['A', 'B', 'C', 'D'].includes(status)) addMissing('狀態非 A–D 等級');

    if (!/^##\s+拜訪紀錄[ \t]*$/m.test(doc.body)) addMissing('## 拜訪紀錄');

    for (const legacyKey of ['tags', 'title']) {
      if (!hasKey(attrs, legacyKey)) continue;
      const message = `客戶/${fileName}：偵測到舊版欄位「${legacyKey}」`;
      addLegacy(message);
      notes.push(message);
    }

    if (missing.length || notes.length) {
      customerItems.push({ file: '客戶/' + fileName, missing, notes });
    }
  }

  // 3. Cases
  const caseDir = path.join(resolved, '案件');
  const caseFileNames = listFiles(caseDir, '.md');
  const caseMissingFields = {};
  const caseItems = [];
  let caseIssues = 0;
  const canCheckCustomerBinding = fs.existsSync(customerDir) && inspectCustomers.length > 0;
  for (const fileName of caseFileNames) {
    const file = path.join(caseDir, fileName);
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const doc = parseFrontmatter(text);
    const attrs = doc.attrs;
    const missing = [];
    const notes = [];
    const addMissing = field => {
      missing.push(field);
      caseMissingFields[field] = (caseMissingFields[field] || 0) + 1;
      caseIssues++;
    };

    for (const required of ['title', '客戶', '狀態', '標籤']) {
      if (!hasText(attrs, required)) addMissing(required);
    }
    if (!hasText(attrs, '客戶ID')) addMissing('客戶ID');
    const customerLink = parseCustomerLink(textValue(attrs, '客戶'));
    if (!customerLink.isWikilink || !customerLink.target) addMissing('客戶未使用 Obsidian 連結');

    const status = textValue(attrs, '狀態');
    const closed = status === '已結案' || status.toLowerCase() === 'closed';
    if (!closed) {
      const next = textValue(attrs, '下一步');
      if (!next || next === '—') addMissing('下一步');
      const dueRaw = textValue(attrs, 'due');
      if (!rocToIsoDate(dueRaw)) addMissing('due');
    }

    if (!/^##\s+進度紀錄[ \t]*$/m.test(doc.body)) addMissing('## 進度紀錄');

    const boundCustomer = textValue(attrs, '客戶');
    if (boundCustomer && canCheckCustomerBinding) {
      const boundLink = parseCustomerLink(boundCustomer);
      const resolved = resolveCustomer(inspectCustomers, {
        customerId: textValue(attrs, '客戶ID'),
        customerLinkTarget: boundLink.isWikilink ? boundLink.target : '',
        customer: boundLink.alias,
      });
      if (resolved.ambiguous) {
        addMissing('客戶無法唯一對應：' + (boundLink.alias || boundLink.target));
      } else if (!resolved.customer) {
        addMissing('客戶不存在：' + (boundLink.alias || boundLink.target));
      }
    }

    for (const legacyKey of ['類型', 'tags']) {
      if (!hasKey(attrs, legacyKey)) continue;
      const message = `案件/${fileName}：偵測到舊版欄位「${legacyKey}」`;
      addLegacy(message);
      notes.push(message);
    }

    if (missing.length || notes.length) {
      caseItems.push({ file: '案件/' + fileName, missing, notes });
    }
  }

  // 4. Routines (skip single-day overrides)
  const routineDir = path.join(resolved, '例行');
  const routineFileNames = listFiles(routineDir, '.md')
    .filter(fileName => !/^\d{4}-\d{2}-\d{2} /.test(fileName));
  const routineMissingFields = {};
  const routineItems = [];
  let routineIssues = 0;
  for (const fileName of routineFileNames) {
    const file = path.join(routineDir, fileName);
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const doc = parseFrontmatter(text);
    const attrs = doc.attrs;
    const missing = [];
    const notes = [];
    const addMissing = field => {
      missing.push(field);
      routineMissingFields[field] = (routineMissingFields[field] || 0) + 1;
      routineIssues++;
    };

    if (!hasText(attrs, 'title')) addMissing('title');
    if (textValue(attrs, 'type') !== 'recurring') addMissing('type');
    if (!isTrue(attrs.isTask)) addMissing('isTask');
    if (!hasText(attrs, '分類')) addMissing('分類');
    if (!rocToIsoDate(textValue(attrs, 'startRecur'))) addMissing('startRecur');

    if (hasKey(attrs, 'endRecur')) {
      const message = `例行/${fileName}：偵測到舊版欄位「endRecur」`;
      addLegacy(message);
      notes.push(message);
    }

    if (missing.length || notes.length) {
      routineItems.push({ file: '例行/' + fileName, missing, notes });
    }
  }

  // 5. Self events
  const eventDir = path.join(resolved, '行程');
  const eventFileNames = listFiles(eventDir, '.md');
  const eventMissingFields = {};
  const eventItems = [];
  let selfEventIssues = 0;
  for (const fileName of eventFileNames) {
    const file = path.join(eventDir, fileName);
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const doc = parseFrontmatter(text);
    const attrs = doc.attrs;
    const missing = [];
    const notes = [];
    const addMissing = field => {
      missing.push(field);
      eventMissingFields[field] = (eventMissingFields[field] || 0) + 1;
      selfEventIssues++;
    };

    if (!hasText(attrs, 'title')) addMissing('title');
    if (!rocToIsoDate(textValue(attrs, 'date'))) addMissing('date');

    if (missing.length || notes.length) {
      eventItems.push({ file: '行程/' + fileName, missing, notes });
    }
  }

  // 6. Templates and guide
  const missingTemplates = EXPECTED_TEMPLATES.filter(relative => {
    const target = path.join(resolved, relative);
    return !fs.existsSync(target) || !fs.statSync(target).isFile();
  });
  const templateItems = missingTemplates.map(relative => ({
    file: relative,
    missing: [relative],
    notes: ['缺少範本或說明檔案：' + relative],
  }));
  let templateIssues = missingTemplates.length;
  const legacyTemplatePath = path.join(resolved, '範本', '代辦事項範本.md');
  if (fs.existsSync(legacyTemplatePath) && fs.statSync(legacyTemplatePath).isFile()) {
    const message = '偵測到舊版範本「範本/代辦事項範本.md」，請改名為「範本/待辦事項範本.md」。';
    addLegacy(message);
    templateIssues++;
    templateItems.push({ file: '範本/代辦事項範本.md', missing: [], notes: [message] });
  }
  const customerTemplatePath = path.join(resolved, '範本', '客戶範本.md');
  if (fs.existsSync(customerTemplatePath) && fs.statSync(customerTemplatePath).isFile()) {
    let templateText = '';
    try { templateText = fs.readFileSync(customerTemplatePath, 'utf8'); } catch {}
    const requiredTemplateFields = ['客戶ID', '性別', '生日', '地址'];
    const absent = requiredTemplateFields.filter(field => !templateText.includes(field));
    if (absent.length) {
      const message = `偵測到舊版客戶範本「範本/客戶範本.md」，缺少：${absent.join('、')}。`;
      addLegacy(message);
      templateIssues++;
      templateItems.push({ file: '範本/客戶範本.md', missing: [], notes: [message] });
    }
  }
  const caseTemplatePath = path.join(resolved, '範本', '案件範本.md');
  if (fs.existsSync(caseTemplatePath) && fs.statSync(caseTemplatePath).isFile()) {
    let templateText = '';
    try { templateText = fs.readFileSync(caseTemplatePath, 'utf8'); } catch {}
    if (!templateText.includes('客戶ID')) {
      const message = '偵測到舊版案件範本「範本/案件範本.md」，缺少：客戶ID。';
      addLegacy(message);
      templateIssues++;
      templateItems.push({ file: '範本/案件範本.md', missing: [], notes: [message] });
    }
  }

  const categories = [
    {
      key: 'structure',
      label: '資料夾結構',
      checked: EXPECTED_FOLDERS.length,
      issueCount: missingFolders.length,
      missingFields: {},
      items: structureItems.slice(0, 20),
      truncated: missingFolders.length > 20,
    },
    {
      key: 'customers',
      label: '客戶檔案',
      checked: customerFileNames.length,
      issueCount: customerIssues,
      missingFields: customerMissingFields,
      items: customerItems.slice(0, 20),
      truncated: customerIssues > 20,
    },
    {
      key: 'cases',
      label: '案件檔案',
      checked: caseFileNames.length,
      issueCount: caseIssues,
      missingFields: caseMissingFields,
      items: caseItems.slice(0, 20),
      truncated: caseIssues > 20,
    },
    {
      key: 'routines',
      label: '待辦事項（例行）',
      checked: routineFileNames.length,
      issueCount: routineIssues,
      missingFields: routineMissingFields,
      items: routineItems.slice(0, 20),
      truncated: routineIssues > 20,
    },
    {
      key: 'selfEvents',
      label: '個人行程',
      checked: eventFileNames.length,
      issueCount: selfEventIssues,
      missingFields: eventMissingFields,
      items: eventItems.slice(0, 20),
      truncated: selfEventIssues > 20,
    },
    {
      key: 'templates',
      label: '範本與說明',
      checked: EXPECTED_TEMPLATES.length,
      issueCount: templateIssues,
      missingFields: {},
      items: templateItems.slice(0, 20),
      truncated: templateIssues > 20,
    },
  ];

  const warningCount = missingFolders.length
    + missingTemplates.length
    + legacyItems.length
    + customerIssues
    + caseIssues
    + routineIssues
    + selfEventIssues;
  const totalFilesChecked = customerFileNames.length
    + caseFileNames.length
    + routineFileNames.length
    + eventFileNames.length
    + EXPECTED_TEMPLATES.length;

  return {
    path: resolved,
    vaultName: path.basename(resolved),
    status: warningCount > 0 ? 'warnings' : 'ok',
    summary: {
      warningCount,
      totalFilesChecked,
      missingFoldersCount: missingFolders.length,
      missingTemplatesCount: missingTemplates.length,
      customers: { total: customerFileNames.length, issues: customerIssues },
      cases: { total: caseFileNames.length, issues: caseIssues },
      routines: { total: routineFileNames.length, issues: routineIssues },
      selfEvents: { total: eventFileNames.length, issues: selfEventIssues },
    },
    missingFolders,
    missingTemplates,
    legacyItems,
    categories,
  };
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
    const doc = parseFrontmatter(text);
    const { attrs } = doc;
    const id = name.slice(0, -3);
    const declaredType = attribute(attrs, 'type');
    const type = declaredType === 'recurring' || declaredType === 'rrule' ? declaredType : 'single';
    if (type === 'recurring' || type === 'rrule') {
      const repeatInterval = Number(attrs.repeatInterval);
      const repeatRaw = attrs.repeat;
      const repeat = repeatRaw === undefined || repeatRaw === '' ? true : isTrue(repeatRaw);
      const repeatCountRaw = Number(attrs.repeatCount);
      const repeatCount = Number.isInteger(repeatCountRaw) && repeatCountRaw >= 1 ? repeatCountRaw : 0;
      const dayOfMonth = attrs.dayOfMonth !== undefined && attrs.dayOfMonth !== '' ? Number(attrs.dayOfMonth) : null;
      const month = attrs.month !== undefined && attrs.month !== '' ? Number(attrs.month) : null;
      const daysOfWeek = Array.isArray(attrs.daysOfWeek) ? attrs.daysOfWeek.map(value => String(value).trim()) : [];
      let repeatMode = attribute(attrs, 'repeatMode');
      if (!['daily', 'weekday', 'weekly', 'monthly', 'yearly'].includes(repeatMode)) {
        if (dayOfMonth) repeatMode = month ? 'yearly' : 'monthly';
        else if (daysOfWeek.length) repeatMode = ['M', 'T', 'W', 'R', 'F'].every(code => daysOfWeek.includes(code)) && daysOfWeek.length === 5 ? 'weekday' : 'weekly';
        else repeatMode = 'daily';
      }
      const startRecurRaw = attribute(attrs, 'startRecur');
      const startDateRaw = attribute(attrs, 'startDate');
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
        startRecur: rocToIsoDate(startRecurRaw) || startRecurRaw,
        startDate: rocToIsoDate(startDateRaw) || startDateRaw,
        rrule: attribute(attrs, 'rrule'),
        fcrDaily: isTrue(attrs.fcrDaily),
        repeatInterval: Number.isFinite(repeatInterval) && repeatInterval >= 1 ? Math.floor(repeatInterval) : 1,
        repeat,
        repeatCount,
        repeatMode,
        daysOfWeek,
        dayOfMonth,
        month,
        skipDates: Array.isArray(attrs.skipDates)
          ? attrs.skipDates.map(value => rocToIsoDate(String(value))).filter(Boolean)
          : [],
        isTask: isTrue(attrs.isTask),
        hasLegacyEndRecur: Boolean(
          doc.hasFrontmatter && Object.prototype.hasOwnProperty.call(attrs, 'endRecur'),
        ),
      });
      continue;
    }
    if (attribute(attrs, 'recurringEventId')) {
      const dateFromName = /^(\d{4}-\d{2}-\d{2}) /.exec(name);
      const rawOverrideDate = attribute(attrs, 'date');
      const endDateRaw = attribute(attrs, 'endDate');
      overrides.push({
        id,
        file: path.join(ROUTINE_DIR, name),
        title: attribute(attrs, 'title') || id,
        date: rocToIsoDate(rawOverrideDate) || (dateFromName ? dateFromName[1] : ''),
        allDay: isTrue(attrs.allDay),
        startTime: attribute(attrs, 'startTime'),
        endTime: attribute(attrs, 'endTime'),
        endDate: rocToIsoDate(endDateRaw) || endDateRaw,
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

function matchesRecurrencePattern(master, date) {
  const start = isValidDate(master.startRecur) ? master.startRecur : '1970-01-01';
  if (date < start) return false;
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

function recurrenceOccurrenceCount(master, date) {
  const start = isValidDate(master.startRecur) ? master.startRecur : '1970-01-01';
  if (date < start) return 0;
  let count = 0;
  let cursor = start;
  let guard = 0;
  while (cursor <= date && guard < 36600) {
    if (matchesRecurrencePattern(master, cursor)) count++;
    cursor = addDays(cursor, 1);
    guard++;
  }
  return count;
}

function appliesOnDate(master, date) {
  if (!isValidDate(date)) return false;
  if (master.type === 'rrule') return rruleApplies(master, date);
  if (master.type !== 'recurring') return false;
  const start = isValidDate(master.startRecur) ? master.startRecur : '1970-01-01';
  if (!master.repeat) return date === start && !master.skipDates.includes(date);
  if (date < start) return false;
  if (master.skipDates.includes(date)) return false;
  if (!matchesRecurrencePattern(master, date)) return false;
  if (master.repeatCount > 0 && recurrenceOccurrenceCount(master, date) > master.repeatCount) return false;
  return true;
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
        category: master.category,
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
      category: master.category,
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

function buildSnapshot(root, now, requestedMonth, metaOut) {
  const cases = readCases(root);
  const today = todayInTaipei(now);
  const month = isMonth(requestedMonth) ? requestedMonth : today.slice(0, 7);
  const rawCustomers = readCustomers(root);
  const routines = readRoutines(root);
  if (metaOut && typeof metaOut === 'object') {
    metaOut.needsIdentityBackfill = checkIdentityBackfillNeeded(rawCustomers, cases, routines.masters);
  }
  const customers = rawCustomers.map(customer => ({
    id: customer.id,
    file: customer.file,
    customerId: customer.customerId,
    name: customer.name,
    gender: customer.gender,
    birthday: customer.birthday,
    age: customer.age,
    insuranceAge: customer.birthday ? computeInsuranceAge(customer.birthday, today) : customer.age,
    phone: customer.phone,
    address: customer.address,
    email: customer.email,
    status: customer.status,
    tags: customer.tags,
    relations: customer.relations.slice().sort((a, b) => a.localeCompare(b, 'zh-Hant')),
    relationIds: Array.isArray(customer.relationIds) ? customer.relationIds.slice() : [],
    relationRefs: Array.isArray(customer.relationEntries)
      ? customer.relationEntries.map(entry => {
          const resolved = resolveCustomer(rawCustomers, {
            customerFileId: entry.target,
            customer: entry.alias,
          });
          if (resolved.customer) {
            return {
              id: resolved.customer.id,
              customerId: resolved.customer.customerId || '',
              name: resolved.customer.name,
            };
          }
          return { id: entry.target || '', customerId: '', name: entry.alias };
        })
      : [],
    notes: customer.notes,
    visits: customer.visits,
    caseIds: [],
  }));
  for (const item of cases) {
    const resolved = resolveCustomer(customers, item);
    const customer = resolved.customer;
    item.customerFileId = customer ? customer.id : (item.customerLinkTarget || '');
    item.customerId = customer ? (customer.customerId || item.customerId) : item.customerId;
    item.customer = customer ? customer.name : item.customer;
    item.customerIsWikilink = Boolean(item.customerIsWikilink);
    delete item.hasFrontmatter;
    delete item.hasLegacyBasicDetails;
    delete item.hasLegacyStageStatus;
    delete item.hasLegacyFrontmatterKeys;
    if (customer) customer.caseIds.push(item.id);
  }

  const selfEvents = readSelfEvents(root);
  const dailyByDate = new Map(readDaily(root).map(entry => [entry.date, entry]));
  const overrideLookup = new Map();
  for (const override of routines.overrides) {
    if (override.masterId && isValidDate(override.date)) {
      overrideLookup.set(override.masterId + '|' + override.date, override);
    }
  }

  const dates = monthGridDates(month);
  const selfEventDates = Array.from(new Set(dates.concat(today)));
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
    version: 4,
    vaultName: path.basename(root),
    generatedAt: now.toISOString(),
    today,
    month,
    range: dates.length ? { start: dates[0], end: dates[dates.length - 1], month } : { start: null, end: null, month },
    statusOrder: readStatusOrder(root),
    cases,
    customers,
    selfEvents,
    selfEventOccurrences: expandSelfEventOccurrences(selfEvents, selfEventDates),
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
      repeat: master.repeat,
      repeatCount: master.repeatCount,
      repeatMode: master.repeatMode,
      daysOfWeek: master.daysOfWeek,
      dayOfMonth: master.dayOfMonth,
      month: master.month,
      startRecur: master.startRecur,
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

function replaceEmptyCallout(body) {
  const lines = body.split('\n');
  const start = lines.findIndex(isActionCalloutStart);
  const block = [
    '> [!info] 下一步',
    '> 尚未安排下一步。',
    '> 可從案件視窗選擇「輸入下一步」。',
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

function addHistoryRecord(body, date, title, bullets, eventId = '') {
  const lines = body.split('\n');
  const block = ['### ' + date + '｜' + title];
  if (eventId) block.push('<!-- lv-event:' + eventId + ' -->');
  block.push(...bullets.map(bullet => '- ' + bullet), '');
  const heading = lines.findIndex(line => line.trim() === '## 進度紀錄');
  if (heading < 0) {
    return body.replace(/\s+$/, '') + '\n\n## 進度紀錄\n\n' + block.join('\n').replace(/\n+$/, '') + '\n';
  }
  let insertAt = heading + 1;
  while (insertAt < lines.length && lines[insertAt].trim() === '') insertAt++;
  lines.splice(insertAt, 0, ...block);
  return lines.join('\n');
}

function addVisitRecord(body, date, title, bullets, meta) {
  const normalized = String(body).replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const block = meta && meta.id
    ? historyBlockLines({
        id: meta.id,
        date,
        title,
        bullets,
        completed: meta.completed !== undefined ? Boolean(meta.completed) : true,
        allDay: meta.allDay !== false,
        startTime: meta.startTime || '',
        endTime: meta.endTime || '',
        eventId: meta.eventId || '',
        binding: meta.binding || 'customer',
      })
    : ['### ' + date + '｜' + title, ...bullets.map(bullet => '- ' + bullet), ''];
  const heading = lines.findIndex(line => line.trim() === '## 拜訪紀錄');
  if (heading >= 0) {
    let insertAt = heading + 1;
    while (insertAt < lines.length && lines[insertAt].trim() === '') insertAt++;
    if (insertAt === heading + 1 && (insertAt >= lines.length || lines[insertAt].trim() !== '')) {
      lines.splice(insertAt, 0, '');
      insertAt++;
    }
    lines.splice(insertAt, 0, ...block);
    return lines.join('\n');
  }
  const related = lines.findIndex(line => line.trim() === '## 關聯案件');
  if (related >= 0) {
    const before = lines.slice(0, related);
    while (before.length && before[before.length - 1].trim() === '') before.pop();
    const after = lines.slice(related);
    const section = ['## 拜訪紀錄', '', ...block.slice(0, -1), ''];
    return [...before, '', ...section, ...after].join('\n');
  }
  return normalized.replace(/\s+$/, '') + '\n\n## 拜訪紀錄\n\n' + block.join('\n').replace(/\n+$/, '') + '\n';
}

function resolveCustomerFileRef(root, customerRef) {
  const customers = readCustomers(root);
  let ref = null;
  if (typeof customerRef === 'string') {
    const parsed = parseCustomerLink(customerRef);
    if (parsed.isWikilink) {
      ref = {
        customerFileId: parsed.target,
        customerLinkTarget: parsed.target,
        customer: parsed.alias,
      };
    } else {
      ref = { customer: parsed.alias };
    }
  } else if (customerRef && typeof customerRef === 'object') {
    ref = customerRef;
  }
  if (!ref) return null;
  const resolved = resolveCustomer(customers, ref);
  if (resolved.ambiguous || !resolved.customer) return null;
  return {
    file: path.join(root, CUSTOMER_DIR, resolved.customer.file),
    customer: resolved.customer,
  };
}

function caseCustomerRefFromAttrs(attrs) {
  const link = parseCustomerLink(attribute(attrs, '客戶'));
  return {
    customerId: attribute(attrs, '客戶ID'),
    customerLinkTarget: link.isWikilink ? link.target : '',
    customer: link.alias,
  };
}

function syncCaseEventToCustomerVisit(root, customerRef, caseTitle, event, options = {}) {
  const createIfMissing = Boolean(options.createIfMissing);
  if (!event || !event.id) return;
  const resolvedFile = resolveCustomerFileRef(root, customerRef);
  if (!resolvedFile) return;
  const file = resolvedFile.file;
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const noteLines = String(event.note || '')
    .split(/\r?\n/)
    .map(line => line.trim().replace(/^[-*]\s+/, ''))
    .filter(Boolean);
  const trimmedCaseTitle = String(caseTitle || '').trim();
  const bullets = trimmedCaseTitle ? ['案件：' + trimmedCaseTitle, ...noteLines] : noteLines;
  const allDay = event.allDay !== false;
  const startTime = allDay ? '' : (event.startTime || '');
  const endTime = allDay ? '' : (event.endTime || '');
  const title = String(event.next || '').trim() || '案件行程';
  const date = event.due || '';

  const existing = parseHistoryBlocks(text, '拜訪紀錄', 'visit-')
    .find(block => block.eventId === event.id);
  let nextText;
  if (existing) {
    const lines = text.split('\n');
    lines.splice(existing.start, existing.end - existing.start, ...historyBlockLines({
      id: existing.id,
      date,
      title,
      bullets,
      completed: Boolean(event.completed),
      allDay,
      startTime,
      endTime,
      eventId: event.id,
      binding: 'case',
    }));
    nextText = lines.join('\n');
  } else if (createIfMissing) {
    nextText = addVisitRecord(text, date, title, bullets, {
      id: 'visit-' + newEventId().slice(3),
      completed: Boolean(event.completed),
      allDay,
      startTime,
      endTime,
      eventId: event.id,
      binding: 'case',
    });
  } else {
    return;
  }
  if (nextText !== text) fs.writeFileSync(file, nextText, 'utf8');
}

function removeCaseEventFromCustomerVisit(root, customerRef, eventId) {
  if (!eventId) return;
  const resolvedFile = resolveCustomerFileRef(root, customerRef);
  if (!resolvedFile) return;
  const file = resolvedFile.file;
  let current = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  let changed = false;
  for (let guard = 0; guard < 100; guard++) {
    const block = parseHistoryBlocks(current, '拜訪紀錄', 'visit-')
      .find(item => item.eventId === eventId);
    if (!block) break;
    const next = removeHistoryBlockInBody(current, '拜訪紀錄', 'visit-', block.id);
    if (next === null) break;
    current = next;
    changed = true;
  }
  if (changed) fs.writeFileSync(file, current, 'utf8');
}

function updateEventHistoryRecord(body, eventId, bullets) {
  const lines = body.split('\n');
  const markerAt = lines.findIndex(line => {
    const match = /^<!--\s*lv-event:(.+?)\s*-->$/.exec(line.trim());
    return match && match[1].trim() === eventId;
  });
  if (markerAt < 0) return null;
  let headingAt = markerAt - 1;
  while (headingAt >= 0 && !/^###\s+/.test(lines[headingAt])) headingAt--;
  if (headingAt < 0) return null;
  let end = markerAt + 1;
  while (end < lines.length && !/^#{2,3}\s+/.test(lines[end])) end++;
  const block = [lines[headingAt], lines[markerAt], ...bullets.map(bullet => '- ' + bullet), ''];
  lines.splice(headingAt, end - headingAt, ...block);
  return lines.join('\n');
}

function removeHistoryRecordByMarker(body, markerValue) {
  const lines = body.split('\n');
  const markerAt = lines.findIndex(line => {
    const match = /^<!--\s*lv-event:(.+?)\s*-->$/.exec(line.trim());
    return match && match[1].trim() === markerValue;
  });
  if (markerAt < 0) return body;
  let headingAt = markerAt - 1;
  while (headingAt >= 0 && !/^###\s+/.test(lines[headingAt])) headingAt--;
  if (headingAt < 0) return body;
  let end = markerAt + 1;
  while (end < lines.length && !/^#{2,3}\s+/.test(lines[end])) end++;
  lines.splice(headingAt, end - headingAt);
  return lines.join('\n');
}

function removeHistoryRecordsByMarker(body, markerValue) {
  let current = body;
  for (let guard = 0; guard < 100; guard++) {
    const next = removeHistoryRecordByMarker(current, markerValue);
    if (next === current) return current;
    current = next;
  }
  return current;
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
  const current = Array.isArray(attrs.skipDates)
    ? attrs.skipDates.map(value => rocToIsoDate(String(value))).filter(Boolean)
    : [];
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

function createCustomerSync(root, input, now = new Date()) {
  const body = input && typeof input === 'object' ? input : {};
  const name = typeof body.name === 'string' ? body.name.trim().replace(/\s+/g, ' ') : '';
  const rawGender = body.gender !== undefined ? body.gender : body.性別;
  const rawBirthday = body.birthday !== undefined ? body.birthday : body.生日;
  const rawAge = body.age !== undefined ? body.age : body.年齡;
  const rawAddress = body.address !== undefined ? body.address : body.地址;
  const gender = normalizeCustomerGender(rawGender);
  const birthday = normalizeCustomerBirthday(rawBirthday);
  const age = normalizeCustomerAge(rawAge);
  const address = normalizeCustomerAddress(rawAddress);
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const status = typeof body.status === 'string' && body.status.trim() ? body.status.trim() : 'C';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  const rawTags = body.tags !== undefined ? body.tags : (body.tag !== undefined ? body.tag : body.標籤);
  const rawRelations = body.relations !== undefined ? body.relations : body.關係;
  if (!name) throw new VaultError('name-required', '請填寫客戶姓名。');
  if (name.length > 60) throw new VaultError('name-too-long', '客戶姓名最多 60 個字。');
  if (phone.length > 80) throw new VaultError('phone-too-long', '電話最多 80 個字。');
  if (email.length > 120) throw new VaultError('email-too-long', 'Email 最多 120 個字。');
  if (status.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  const tags = normalizeCustomerTags(rawTags);
  if (notes.length > 2000) throw new VaultError('notes-too-long', '備註最多 2000 個字。');
  const directory = path.join(root, CUSTOMER_DIR);
  const existingCustomers = readCustomers(root);
  fs.mkdirSync(directory, { recursive: true });
  const stem = allocateCustomerFileStem(directory, name);
  const providedId = typeof body.customerId === 'string' && body.customerId.trim()
    ? body.customerId.trim()
    : (typeof body.客戶ID === 'string' && body.客戶ID.trim() ? body.客戶ID.trim() : '');
  let customerId = providedId || newCustomerId(now);
  if (!providedId) {
    let guard = 0;
    while (existingCustomers.some(customer => customer.customerId === customerId) && guard < 20) {
      customerId = newCustomerId(now);
      guard++;
    }
  }
  const relations = resolveCustomerRelations(rawRelations, {
    selfId: stem,
    selfCustomerId: customerId,
    selfName: name,
    selfOldName: '',
  }, existingCustomers);
  const file = path.join(directory, stem + '.md');
  fs.writeFileSync(file, customerText({
    name, customerId, gender, birthday, age, phone, address, email, status, notes, tags, relations,
  }), 'utf8');
  const link = { target: stem, alias: name, token: formatCustomerLink(stem, name) };
  for (const target of relations) {
    updateCustomerRelationFile(root, target.id, entries => addRelationEntry(entries, link));
  }
}

function updateCustomerSync(root, input, now = new Date()) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const requestedCustomerId = typeof body.customerId === 'string' && body.customerId.trim()
    ? body.customerId.trim()
    : (typeof body.客戶ID === 'string' && body.客戶ID.trim() ? body.客戶ID.trim() : '');
  const directory = path.join(root, CUSTOMER_DIR);
  const allFiles = listFiles(directory, '.md');
  let fileName = id ? allFiles.find(file => file.slice(0, -3) === id) : '';
  let existingCustomers = null;
  if (!fileName) {
    const lookupId = requestedCustomerId || id;
    if (lookupId) {
      existingCustomers = readCustomers(root);
      const found = existingCustomers.find(customer => customer.id === lookupId
        || (customer.customerId && customer.customerId === lookupId));
      if (found) fileName = found.file;
    }
  }
  if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
  const oldFile = path.join(directory, fileName);
  const oldText = fs.readFileSync(oldFile, 'utf8').replace(/\r\n?/g, '\n');
  const existing = parseCustomer(fileName, oldText);
  const pick = (key, fallback, alias) => {
    const raw = body[key] !== undefined ? body[key] : (alias ? body[alias] : undefined);
    return raw === undefined ? fallback : (typeof raw === 'string' ? raw : fallback);
  };
  const name = pick('name', existing.name).trim().replace(/\s+/g, ' ');
  const rawGender = body.gender !== undefined ? body.gender : body.性別;
  const rawBirthday = body.birthday !== undefined ? body.birthday : body.生日;
  const rawAge = body.age !== undefined ? body.age : body.年齡;
  const rawAddress = body.address !== undefined ? body.address : body.地址;
  const hasGenderInput = rawGender !== undefined;
  const hasBirthdayInput = rawBirthday !== undefined;
  const hasAgeInput = rawAge !== undefined;
  const hasAddressInput = rawAddress !== undefined;
  const gender = hasGenderInput ? normalizeCustomerGender(rawGender) : existing.gender;
  const birthday = hasBirthdayInput ? normalizeCustomerBirthday(rawBirthday) : existing.birthday;
  const address = hasAddressInput ? normalizeCustomerAddress(rawAddress) : existing.address;
  let age;
  if (birthday) {
    if (hasAgeInput) normalizeCustomerAge(rawAge);
    age = null;
  } else if (hasAgeInput) {
    age = normalizeCustomerAge(rawAge);
  } else {
    age = existing.age;
  }
  const phone = pick('phone', existing.phone).trim();
  const email = pick('email', existing.email).trim();
  const status = pick('status', existing.status || 'C').trim() || 'C';
  const rawTags = body.tags !== undefined ? body.tags : (body.tag !== undefined ? body.tag : body.標籤);
  const hasTagInput = rawTags !== undefined;
  const hasRelationInput = body.relations !== undefined || body.關係 !== undefined;
  const rawRelations = body.relations !== undefined ? body.relations : body.關係;
  const notes = pick('notes', existing.notes).trim();
  if (!name) throw new VaultError('name-required', '請填寫客戶姓名。');
  if (name.length > 60) throw new VaultError('name-too-long', '客戶姓名最多 60 個字。');
  if (phone.length > 80) throw new VaultError('phone-too-long', '電話最多 80 個字。');
  if (email.length > 120) throw new VaultError('email-too-long', 'Email 最多 120 個字。');
  if (status.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  const tags = normalizeCustomerTags(hasTagInput ? rawTags : existing.tags);
  if (notes.length > 2000) throw new VaultError('notes-too-long', '備註最多 2000 個字。');

  existingCustomers = existingCustomers || readCustomers(root);
  const customerId = existing.customerId || newCustomerId(now);
  const oldRelationTargets = resolveExistingRelationTargets(existing.relationEntries, existingCustomers, existing.id);
  const desiredRelationTargets = hasRelationInput
    ? resolveCustomerRelations(rawRelations, {
        selfId: existing.id,
        selfOldId: existing.id,
        selfCustomerId: customerId,
        selfName: name,
        selfOldName: existing.name,
      }, existingCustomers)
    : oldRelationTargets;

  const newFileId = name !== existing.name
    ? allocateCustomerFileStem(directory, name, fileName)
    : existing.id;
  const newFile = path.join(directory, newFileId + '.md');
  const identityChanged = newFileId !== existing.id || name !== existing.name || customerId !== existing.customerId;
  const duplicateOldName = existingCustomers.some(customer => customer.id !== existing.id && customer.name === existing.name);
  const allowLegacyOldName = !duplicateOldName;
  const newLink = {
    target: newFileId,
    alias: name,
    token: formatCustomerLink(newFileId, name),
  };

  let targetFile = oldFile;
  if (newFileId !== existing.id) {
    fs.renameSync(oldFile, newFile);
    targetFile = newFile;
  }

  if (identityChanged) {
    for (const caseName of listFiles(path.join(root, CASE_DIR), '.md')) {
      const caseFile = path.join(root, CASE_DIR, caseName);
      const caseText = fs.readFileSync(caseFile, 'utf8').replace(/\r\n?/g, '\n');
      const caseDoc = parseFrontmatter(caseText);
      const caseAttrs = caseDoc.attrs;
      const caseLink = parseCustomerLink(typeof caseAttrs.客戶 === 'string' ? caseAttrs.客戶 : '');
      const caseCustomerId = typeof caseAttrs.客戶ID === 'string' ? caseAttrs.客戶ID.trim() : '';
      const matchesCustomerId = Boolean(existing.customerId && caseCustomerId && caseCustomerId === existing.customerId);
      const matchesLinkTarget = Boolean(caseLink.isWikilink && caseLink.target === existing.id);
      const matchesLegacyPlain = Boolean(!caseLink.isWikilink
        && !caseCustomerId
        && caseLink.alias === existing.name
        && !duplicateOldName);
      if (!matchesCustomerId && !matchesLinkTarget && !matchesLegacyPlain) continue;
      fs.writeFileSync(caseFile, setFrontmatterFields(caseText, {
        客戶: formatCustomerLink(newFileId, name),
        客戶ID: customerId,
      }), 'utf8');
    }
    if (newFileId !== existing.id || name !== existing.name) {
      for (const customer of existingCustomers) {
        if (customer.id === existing.id) continue;
        updateCustomerRelationFile(
          root,
          customer.id,
          entries => replaceRelationEntry(entries, existing.id, existing.name, newLink, allowLegacyOldName),
        );
      }
    }
  }

  if (hasRelationInput) {
    const desiredIds = new Set(desiredRelationTargets.map(target => target.id));
    const sourceLegacyAllowed = !existingCustomers.some(customer => customer.id !== existing.id && customer.name === name);
    for (const target of oldRelationTargets) {
      if (desiredIds.has(target.id) || target.id === existing.id) continue;
      updateCustomerRelationFile(root, target.id, entries => {
        let next = removeRelationEntry(entries, newFileId, name, sourceLegacyAllowed);
        if (existing.id !== newFileId) {
          next = removeRelationEntry(next, existing.id, existing.name, sourceLegacyAllowed);
        }
        return next;
      });
    }
    for (const target of desiredRelationTargets) {
      if (target.id === existing.id) continue;
      updateCustomerRelationFile(root, target.id, entries => addRelationEntry(entries, newLink));
    }
  }

  const relationTokens = hasRelationInput
    ? desiredRelationTargets.map(target => formatCustomerLink(target.id, target.name))
    : existing.relationEntries.map(entry => entry.token);
  let raw = targetFile === oldFile ? oldText : fs.readFileSync(targetFile, 'utf8').replace(/\r\n?/g, '\n');
  raw = setFrontmatterFields(raw, {
    姓名: name,
    客戶ID: customerId,
    性別: gender,
    生日: birthday,
    年齡: birthday ? '' : (age === null ? '' : age),
    電話: phone,
    地址: address,
    Email: email,
    狀態: status,
    標籤: tags,
    關係: relationTokens,
  });
  const doc = parseFrontmatter(raw);
  let nextBody = doc.body.replace(/^# .*$/m, '# ' + name);
  nextBody = replaceSectionText(nextBody, '備註', notes);
  raw = raw.slice(0, raw.length - doc.body.length) + nextBody;
  fs.writeFileSync(targetFile, raw, 'utf8');
}

function addCustomerVisitSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id : '';
  const directory = path.join(root, CUSTOMER_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
  const date = normalizeDateInput(typeof body.date === 'string' ? body.date : '') || '';
  const titleRaw = body.title !== undefined ? body.title : body.主題;
  const title = typeof titleRaw === 'string' ? titleRaw.trim().replace(/\s+/g, ' ') : '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (!isValidDate(date)) throw new VaultError('date-invalid', '請選擇有效的拜訪日期。');
  if (!title) throw new VaultError('title-required', '請填寫拜訪主題。');
  if (title.length > 160) throw new VaultError('title-too-long', '拜訪主題最多 160 個字。');
  if (note.length > 2000) throw new VaultError('note-too-long', '備忘最多 2000 個字。');
  const time = normalizeTimeInput(body);
  const file = path.join(directory, fileName);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const bullets = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
  const existingIds = new Set(parseHistoryBlocks(text, '拜訪紀錄', 'visit-').map(block => block.id));
  let visitId = '';
  do {
    visitId = 'visit-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  } while (existingIds.has(visitId));
  fs.writeFileSync(file, addVisitRecord(text, date, title, bullets, {
    id: visitId,
    allDay: time.allDay,
    startTime: time.startTime,
    endTime: time.endTime,
  }), 'utf8');
  return buildSnapshot(root, now, body.month, metaOut);
}

function updateCustomerVisitSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id : '';
  const directory = path.join(root, CUSTOMER_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
  const visitId = typeof body.visitId === 'string' ? body.visitId.trim() : '';
  if (!visitId) throw new VaultError('bad-request', '缺少拜訪紀錄編號。');
  const date = normalizeDateInput(typeof body.date === 'string' ? body.date : '') || '';
  const titleRaw = body.title !== undefined ? body.title : body.主題;
  const title = typeof titleRaw === 'string' ? titleRaw.trim().replace(/\s+/g, ' ') : '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (!isValidDate(date)) throw new VaultError('date-invalid', '請選擇有效的拜訪日期。');
  if (!title) throw new VaultError('title-required', '請填寫拜訪主題。');
  if (title.length > 160) throw new VaultError('title-too-long', '拜訪主題最多 160 個字。');
  if (note.length > 2000) throw new VaultError('note-too-long', '備忘最多 2000 個字。');
  const file = path.join(directory, fileName);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const bullets = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
  const existingBlock = parseHistoryBlocks(text, '拜訪紀錄', 'visit-').find(item => item.id === visitId);
  if (!existingBlock) throw new VaultError('visit-not-found', '找不到這筆拜訪紀錄。');
  const time = normalizeTimeInput({
    allDay: body.allDay === undefined ? existingBlock.allDay !== false : body.allDay,
    startTime: body.startTime === undefined ? existingBlock.startTime : body.startTime,
    endTime: body.endTime === undefined ? existingBlock.endTime : body.endTime,
  });
  const updated = updateVisitRecordInBody(text, visitId, date, title, bullets, time);
  if (updated === null) throw new VaultError('visit-not-found', '找不到這筆拜訪紀錄。');
  fs.writeFileSync(file, updated, 'utf8');
  return buildSnapshot(root, now, body.month, metaOut);
}

function deleteCustomerVisitSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id : '';
  const directory = path.join(root, CUSTOMER_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
  const visitId = typeof body.visitId === 'string' ? body.visitId.trim() : '';
  if (!visitId) throw new VaultError('bad-request', '缺少拜訪紀錄編號。');
  const file = path.join(directory, fileName);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const updated = removeHistoryBlockInBody(text, '拜訪紀錄', 'visit-', visitId);
  if (updated === null) throw new VaultError('visit-not-found', '找不到這筆拜訪紀錄。');
  fs.writeFileSync(file, updated, 'utf8');
  return buildSnapshot(root, now, body.month, metaOut);
}

function selfEventRepeatInput(body, existing) {
  const repeat = body.repeat === undefined ? Boolean(existing && existing.repeat) : Boolean(body.repeat);
  const rawMode = typeof body.repeatMode === 'string'
    ? body.repeatMode
    : (existing && existing.repeatMode ? existing.repeatMode : 'daily');
  const repeatMode = REPEAT_MODES.includes(rawMode) ? rawMode : 'daily';
  let daysOfWeek = [];
  if (repeat) {
    if (repeatMode === 'weekday') daysOfWeek = ['M', 'T', 'W', 'R', 'F'];
    else if (repeatMode === 'weekly') {
      daysOfWeek = Array.isArray(body.daysOfWeek)
        ? body.daysOfWeek.map(code => String(code).trim()).filter(code => WEEKDAY_CODES[code] !== undefined)
        : (existing && Array.isArray(existing.daysOfWeek) ? existing.daysOfWeek.slice() : []);
      if (!daysOfWeek.length) throw new VaultError('days-required', '請選擇每週重複的星期。');
    }
  }
  const intervalInput = body.repeatInterval === undefined ? (existing ? existing.repeatInterval : 1) : body.repeatInterval;
  const intervalRaw = repeat ? Number(intervalInput) : 1;
  if (!Number.isInteger(intervalRaw) || intervalRaw < 1 || intervalRaw > 365) {
    throw new VaultError('interval-invalid', '重複間隔必須是 1 到 365 的整數。');
  }
  const countInput = body.repeatCount === undefined ? (existing ? existing.repeatCount : 0) : body.repeatCount;
  const countRaw = countInput === '' || countInput === null || countInput === false ? 0 : Number(countInput);
  if (!Number.isInteger(countRaw) || countRaw < 0 || countRaw > 999) {
    throw new VaultError('repeat-count-invalid', '重複次數必須是 1 到 999 的整數（留空表示不限）。');
  }
  return {
    repeat,
    repeatMode: repeat ? repeatMode : 'daily',
    repeatInterval: repeat ? intervalRaw : 1,
    repeatCount: repeat ? countRaw : 0,
    daysOfWeek: repeat ? daysOfWeek : [],
  };
}

function addSelfEventSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const title = normalizeSelfEventTitle(body.title !== undefined ? body.title : body.主題);
  const date = normalizeDateInput(typeof body.date === 'string' ? body.date : '') || '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (!title) throw new VaultError('title-required', '請填寫行程標題。');
  if (title.length > 160) throw new VaultError('title-too-long', '行程標題最多 160 個字。');
  if (!isValidDate(date)) throw new VaultError('date-invalid', '請選擇有效的行程日期。');
  if (note.length > 2000) throw new VaultError('note-too-long', '行程備註最多 2000 個字。');
  const time = normalizeTimeInput(body);
  const repeat = selfEventRepeatInput(body, null);
  const existingIds = new Set(readSelfEvents(root).map(item => item.id));
  let id = '';
  do { id = newSelfEventId(); } while (existingIds.has(id));
  const event = {
    id,
    title,
    date,
    allDay: time.allDay,
    startTime: time.allDay ? '' : time.startTime,
    endTime: time.allDay ? '' : time.endTime,
    repeat: repeat.repeat,
    repeatMode: repeat.repeatMode,
    repeatInterval: repeat.repeatInterval,
    repeatCount: repeat.repeatCount,
    daysOfWeek: repeat.daysOfWeek,
    note,
    binding: 'self',
    createdAt: isoNowTaipei(now),
  };
  const directory = path.join(root, EVENT_DIR);
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(nextSelfEventPath(root, date, title), selfEventText(event), 'utf8');
  return buildSnapshot(root, now, body.month, metaOut);
}

function updateSelfEventSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const existing = id ? readSelfEvents(root).find(event => event.id === id) : null;
  if (!existing) throw new VaultError('event-not-found', '找不到這筆行程，請重新整理後再試。');
  const title = body.title !== undefined || body.主題 !== undefined
    ? normalizeSelfEventTitle(body.title !== undefined ? body.title : body.主題)
    : existing.title;
  const date = body.date !== undefined
    ? (normalizeDateInput(typeof body.date === 'string' ? body.date : '') || '')
    : existing.date;
  const note = body.note !== undefined ? (typeof body.note === 'string' ? body.note.trim() : '') : existing.note;
  if (!title) throw new VaultError('title-required', '請填寫行程標題。');
  if (title.length > 160) throw new VaultError('title-too-long', '行程標題最多 160 個字。');
  if (!isValidDate(date)) throw new VaultError('date-invalid', '請選擇有效的行程日期。');
  if (note.length > 2000) throw new VaultError('note-too-long', '行程備註最多 2000 個字。');
  const time = normalizeTimeInput({
    allDay: body.allDay === undefined ? existing.allDay : body.allDay,
    startTime: body.startTime === undefined ? existing.startTime : body.startTime,
    endTime: body.endTime === undefined ? existing.endTime : body.endTime,
  });
  const repeat = selfEventRepeatInput(body, existing);
  const next = {
    id: existing.id,
    title,
    date,
    allDay: time.allDay,
    startTime: time.allDay ? '' : time.startTime,
    endTime: time.allDay ? '' : time.endTime,
    repeat: repeat.repeat,
    repeatMode: repeat.repeatMode,
    repeatInterval: repeat.repeatInterval,
    repeatCount: repeat.repeatCount,
    daysOfWeek: repeat.daysOfWeek,
    note,
    binding: 'self',
    createdAt: existing.createdAt,
  };
  const directory = path.join(root, EVENT_DIR);
  const oldPath = path.join(directory, existing.file);
  fs.mkdirSync(directory, { recursive: true });
  const newPath = nextSelfEventPath(root, date, title, oldPath);
  fs.writeFileSync(newPath, selfEventText(next), 'utf8');
  if (path.resolve(newPath) !== path.resolve(oldPath)) fs.unlinkSync(oldPath);
  return buildSnapshot(root, now, body.month, metaOut);
}

function deleteSelfEventSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const existing = id ? readSelfEvents(root).find(event => event.id === id) : null;
  if (!existing) throw new VaultError('event-not-found', '找不到這筆行程，請重新整理後再試。');
  fs.unlinkSync(path.join(root, EVENT_DIR, existing.file));
  return buildSnapshot(root, now, body.month, metaOut);
}

function resolveCaseCustomerInput(body, customers) {
  const hasCustomer = body.customer !== undefined || body.客戶 !== undefined;
  const hasCustomerId = body.customerId !== undefined || body.客戶ID !== undefined;
  const hasFileId = body.customerFileId !== undefined;
  if (!hasCustomer && !hasCustomerId && !hasFileId) {
    return { provided: false, customer: null, ambiguous: false, cleanRef: '' };
  }
  const rawCustomer = body.customer !== undefined ? body.customer : body.客戶;
  const rawCustomerId = body.customerId !== undefined ? body.customerId : body.客戶ID;
  const rawFileId = body.customerFileId;
  const customerId = typeof rawCustomerId === 'string' ? rawCustomerId.trim() : '';
  const explicitFileId = typeof rawFileId === 'string' ? rawFileId.trim() : '';
  let customerName = '';
  let linkTarget = '';
  let cleanRef = '';
  if (rawCustomer !== undefined) {
    if (typeof rawCustomer === 'string') {
      const trimmed = rawCustomer.trim();
      const link = parseCustomerLink(trimmed);
      if (link.isWikilink) {
        linkTarget = link.target;
        customerName = link.alias;
        cleanRef = link.alias || link.target;
      } else {
        customerName = trimmed;
        cleanRef = trimmed;
      }
    }
  } else if (customerId) {
    cleanRef = customerId;
  } else if (explicitFileId) {
    cleanRef = explicitFileId;
  }
  const fileId = explicitFileId || linkTarget;
  let resolution;
  if (!customerId && !fileId && !linkTarget && customerName) {
    const nameMatches = customers.filter(customer => customer.name === customerName);
    if (nameMatches.length > 1) {
      resolution = { customer: null, ambiguous: true, candidates: nameMatches };
    } else if (nameMatches.length === 1) {
      resolution = { customer: nameMatches[0], ambiguous: false };
    }
  }
  if (!resolution) {
    resolution = resolveCustomer(customers, {
      customerId,
      customerFileId: fileId,
      customerLinkTarget: linkTarget,
      customer: customerName,
    });
  }
  return {
    provided: true,
    customer: resolution.customer || null,
    ambiguous: Boolean(resolution.ambiguous),
    cleanRef,
  };
}

function createCaseSync(root, input, now) {
  const body = input && typeof input === 'object' ? input : {};
  const allCustomers = readCustomers(root);
  const customerResolution = resolveCaseCustomerInput(body, allCustomers);
  const customTitle = typeof body.title === 'string' ? body.title.trim().replace(/\s+/g, ' ') : '';
  const rawCaseNumber = typeof body.caseNumber === 'string' ? body.caseNumber : (typeof body.案件編號 === 'string' ? body.案件編號 : '');
  const caseNumber = rawCaseNumber.trim().replace(/\s+/g, ' ');
  const type = typeof body.type === 'string' ? body.type.trim().replace(/\s+/g, ' ') : '';
  const category = typeof body.category === 'string' ? body.category.trim().replace(/\s+/g, ' ') : '';
  const rawStatus = typeof body.status === 'string' ? body.status.trim() : '';
  const status = rawStatus === '已結案' ? '已結案' : '進行中';
  const rawTag = body.tag !== undefined ? body.tag : body.標籤;
  const tag = typeof rawTag === 'string' ? rawTag.trim().replace(/\s+/g, ' ') : '';
  const next = typeof body.next === 'string' ? body.next.trim().replace(/\s+/g, ' ') : '';
  const due = normalizeDateInput(typeof body.due === 'string' ? body.due : '') || '';
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  const time = normalizeTimeInput(body);
  if (!customerResolution.provided) throw new VaultError('bad-request', '請選擇客戶。');
  if (customerResolution.ambiguous) {
    throw new VaultError(
      'customer-ambiguous',
      '有多位同名客戶「' + customerResolution.cleanRef + '」，請指定客戶編號或從清單選擇特定客戶。',
    );
  }
  if (!customTitle) {
    if (!type) throw new VaultError('type-required', '請填寫案件類型。');
    if (!category) throw new VaultError('category-required', '請填寫險種或方案。');
  }
  if (!next) throw new VaultError('next-required', '請填寫下一步要做什麼。');
  if (!due) throw new VaultError('due-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
  if (customTitle.length > 160) throw new VaultError('title-too-long', '案件標題最多 160 個字。');
  if (caseNumber.length > 60) throw new VaultError('case-number-too-long', '案件編號最多 60 個字。');
  if (type.length > 30) throw new VaultError('type-too-long', '案件類型最多 30 個字。');
  if (category.length > 60) throw new VaultError('category-too-long', '險種或方案最多 60 個字。');
  if (rawStatus.length > 30) throw new VaultError('status-too-long', '狀態最多 30 個字。');
  if (tag.length > 40) throw new VaultError('tag-too-long', '標籤最多 40 個字。');
  if (next.length > 160) throw new VaultError('next-too-long', '下一步最多 160 個字。');
  if (note.length > 2000) throw new VaultError('note-too-long', '行程敘述最多 2000 個字。');
  const customer = customerResolution.customer;
  if (!customer) throw new VaultError('customer-not-found', '找不到對應的客戶資料。');
  if (caseNumber) {
    const existingCases = readCases(root);
    if (existingCases.some(item => item.caseNumber === caseNumber)) {
      throw new VaultError('case-number-exists', '案件編號已存在：' + caseNumber);
    }
  }
  const directory = path.join(root, CASE_DIR);
  fs.mkdirSync(directory, { recursive: true });
  const title = customTitle || (customer.name + '｜' + type + '（' + category + '）');
  const base = (type || category)
    ? safeFileStem(type + '-' + customer.name + '-' + category, type + '-' + customer.name)
    : safeFileStem(title, customer.name);
  let fileName = base + '.md';
  let suffix = 2;
  while (fs.existsSync(path.join(directory, fileName))) {
    fileName = base + '-' + suffix + '.md';
    suffix++;
  }
  const today = todayInTaipei(now);
  const event = {
    id: newEventId(), next, due, allDay: time.allDay,
    startTime: time.allDay ? '' : time.startTime,
    endTime: time.allDay ? '' : time.endTime,
    completed: false, completedAt: '', note, createdAt: isoNowTaipei(now),
  };
  const lines = [
    '---',
    'title: ' + JSON.stringify(title),
    '案件編號: ' + JSON.stringify(caseNumber),
    '客戶: ' + JSON.stringify(formatCustomerLink(customer.id, customer.name)),
    '客戶ID: ' + JSON.stringify(customer.customerId || ''),
    '狀態: ' + JSON.stringify(status),
    '標籤: ' + JSON.stringify(tag),
    '---',
    '',
    '# ' + title,
    '',
    '> [!info] 下一步',
    '> **' + next + '**　·　到期日：' + due,
    '> 辦完後：改最上面的 `下一步` 和 `due`，再把新進度記在下面（最新放最上面）。',
    '',
    '## 進度紀錄',
    '',
    '### ' + today + '｜建立案件',
    '- 建立案件',
    '',
  ];
  let raw = lines.join('\n');
  raw = syncLegacyEventFields(raw, [event]);
  fs.writeFileSync(path.join(directory, fileName), raw, 'utf8');
}

function routineInput(root, body, existing, now) {
  const title = typeof body.title === 'string' ? body.title.trim().replace(/\s+/g, ' ') : (existing ? existing.title : '');
  if (!title) throw new VaultError('title-required', '請填寫待辦事項名稱。');
  if (title.length > 80) throw new VaultError('title-too-long', '待辦事項名稱最多 80 個字。');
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
  const repeat = body.repeat === undefined ? (existing ? existing.repeat !== false : true) : Boolean(body.repeat);
  const startRecurSource = body.startRecur === undefined
    ? (existing && existing.startRecur ? existing.startRecur : todayInTaipei(now))
    : String(body.startRecur);
  const startRecurRaw = normalizeDateInput(startRecurSource) || '';
  if (!isValidDate(startRecurRaw)) throw new VaultError('start-invalid', '請選擇有效的開始日期（YYYY-MM-DD）。');
  const modes = ['daily', 'weekday', 'weekly', 'monthly', 'yearly'];
  let repeatMode = typeof body.repeatMode === 'string' && modes.includes(body.repeatMode) ? body.repeatMode : '';
  if (!repeatMode) {
    if (body.dayOfMonth !== undefined || body.month !== undefined) repeatMode = body.month ? 'yearly' : 'monthly';
    else if (body.fcrDaily !== undefined) repeatMode = body.fcrDaily ? 'daily' : 'weekly';
    else if (existing && modes.includes(existing.repeatMode)) repeatMode = existing.repeatMode;
    else repeatMode = 'daily';
  }
  let fcrDaily = true;
  let daysOfWeek = [];
  let dayOfMonth = null;
  let month = null;
  if (repeat) {
    if (repeatMode === 'daily') {
      fcrDaily = true;
    } else if (repeatMode === 'weekday') {
      fcrDaily = false;
      daysOfWeek = ['M', 'T', 'W', 'R', 'F'];
    } else if (repeatMode === 'weekly') {
      fcrDaily = false;
      daysOfWeek = Array.isArray(body.daysOfWeek)
        ? body.daysOfWeek.map(code => String(code).trim()).filter(code => WEEKDAY_CODES[code] !== undefined)
        : (existing ? existing.daysOfWeek.slice() : []);
      if (!daysOfWeek.length) throw new VaultError('days-required', '請選擇每週重複的星期。');
    } else {
      fcrDaily = false;
      const startParts = startRecurRaw.split('-').map(Number);
      dayOfMonth = startParts[2];
      if (repeatMode === 'yearly') month = startParts[1];
    }
  }
  const intervalRaw = !repeat ? 1 : (body.repeatInterval === undefined ? (existing ? existing.repeatInterval : 1) : Number(body.repeatInterval));
  if (!Number.isInteger(intervalRaw) || intervalRaw < 1 || intervalRaw > 365) {
    throw new VaultError('interval-invalid', '重複間隔必須是 1 到 365 的整數。');
  }
  const countInput = body.repeatCount === undefined ? (existing ? existing.repeatCount : 0) : body.repeatCount;
  const countRaw = countInput === '' || countInput === null || countInput === false ? 0 : Number(countInput);
  if (!Number.isInteger(countRaw) || countRaw < 0 || countRaw > 999) {
    throw new VaultError('repeat-count-invalid', '重複次數必須是 1 到 999 的整數（留空表示不限）。');
  }
  return {
    title, category, allDay, startTime, endTime,
    repeat, repeatMode: repeat ? repeatMode : 'daily', fcrDaily, daysOfWeek, dayOfMonth, month,
    repeatInterval: intervalRaw, repeatCount: repeat ? countRaw : 1,
    startRecur: startRecurRaw,
  };
}

function createRoutineSync(root, body, now) {
  const data = routineInput(root, body, null, now);
  const directory = path.join(root, ROUTINE_DIR);
  fs.mkdirSync(directory, { recursive: true });
  const base = safeFileStem(data.title, '待辦事項');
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
  lines.push('repeat: ' + (data.repeat ? 'true' : 'false'));
  if (data.repeat) {
    lines.push('repeatMode: ' + data.repeatMode);
    if (data.repeatMode === 'daily') lines.push('fcrDaily: true');
    else if (data.repeatMode === 'monthly' || data.repeatMode === 'yearly') {
      lines.push('dayOfMonth: ' + data.dayOfMonth);
      if (data.month) lines.push('month: ' + data.month);
    } else lines.push('daysOfWeek: [' + data.daysOfWeek.join(', ') + ']');
    lines.push('repeatInterval: ' + data.repeatInterval);
    if (data.repeatCount > 0) lines.push('repeatCount: ' + data.repeatCount);
  }
  lines.push('startRecur: ' + data.startRecur);
  lines.push('---', '', '# ' + data.title, '');
  fs.writeFileSync(path.join(directory, fileName), lines.join('\n'), 'utf8');
}

function renameRoutineCategorySync(root, body) {
  const fromRaw = typeof body.from === 'string' ? body.from.trim().replace(/\s+/g, ' ') : '';
  const toRaw = typeof body.to === 'string' ? body.to.trim().replace(/\s+/g, ' ') : '';
  if (!fromRaw) throw new VaultError('category-required', '請選擇要修改的分類。');
  if (!toRaw) throw new VaultError('category-required', '請填寫新的分類名稱。');
  if (toRaw.length > 40) throw new VaultError('category-too-long', '分類最多 40 個字。');
  const routines = readRoutines(root);
  const targets = routines.masters.filter(master => (master.category || '未分類') === fromRaw);
  if (!targets.length) throw new VaultError('category-not-found', '找不到這個分類。');
  if (fromRaw === toRaw) return;
  for (const master of targets) {
    const file = path.join(root, ROUTINE_DIR, master.file);
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    fs.writeFileSync(file, setFrontmatterFields(text, { 分類: toRaw }), 'utf8');
  }
}

function deleteRoutineSync(root, input, now, metaOut) {
  const body = input && typeof input === 'object' ? input : {};
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) throw new VaultError('bad-request', '缺少待辦事項編號。');
  const directory = path.join(root, ROUTINE_DIR);
  const files = listFiles(directory, '.md');
  const masterFile = files.find(file => file.slice(0, -3) === id);
  if (!masterFile) throw new VaultError('task-not-found', '找不到這個待辦事項。');
  const overrides = [];
  for (const name of files) {
    if (name === masterFile) continue;
    const file = path.join(directory, name);
    const { attrs } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    const ref = attribute(attrs, 'recurringEventId');
    if (!ref) continue;
    const refFile = String(ref).replace(/\\/g, '/').split('/').pop();
    if (refFile === masterFile) overrides.push(name);
  }
  for (const name of overrides) fs.unlinkSync(path.join(directory, name));
  fs.unlinkSync(path.join(directory, masterFile));
  return buildSnapshot(root, now, body.month, metaOut);
}

function updateRoutineSync(root, body, now) {
  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) throw new VaultError('bad-request', '缺少待辦事項編號。');
  const directory = path.join(root, ROUTINE_DIR);
  const fileName = listFiles(directory, '.md').find(file => file.slice(0, -3) === id);
  if (!fileName) throw new VaultError('task-not-found', '找不到這個待辦事項。');
  const file = path.join(directory, fileName);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const routines = readRoutines(root);
  const existing = routines.masters.find(master => master.id === id);
  if (!existing) throw new VaultError('task-not-found', '找不到這個待辦事項。');
  const data = routineInput(root, body, existing, now);
  let raw = setFrontmatterFields(text, {
    title: data.title, 分類: data.category, allDay: data.allDay,
    repeat: data.repeat, startRecur: data.startRecur,
  });
  if (!data.allDay) raw = setFrontmatterFields(raw, { startTime: data.startTime, endTime: data.endTime });
  else {
    raw = removeFrontmatterField(raw, 'startTime');
    raw = removeFrontmatterField(raw, 'endTime');
  }
  if (!data.repeat) {
    raw = removeFrontmatterField(raw, 'repeatMode');
    raw = removeFrontmatterField(raw, 'fcrDaily');
    raw = removeFrontmatterField(raw, 'daysOfWeek');
    raw = removeFrontmatterField(raw, 'dayOfMonth');
    raw = removeFrontmatterField(raw, 'month');
    raw = removeFrontmatterField(raw, 'repeatInterval');
    raw = removeFrontmatterField(raw, 'repeatCount');
  } else {
    raw = setFrontmatterFields(raw, { repeatMode: data.repeatMode, repeatInterval: data.repeatInterval });
    if (data.repeatCount > 0) raw = setFrontmatterFields(raw, { repeatCount: data.repeatCount });
    else raw = removeFrontmatterField(raw, 'repeatCount');
    if (data.repeatMode === 'daily') {
      raw = setFrontmatterFields(raw, { fcrDaily: true });
      raw = removeFrontmatterField(raw, 'daysOfWeek');
      raw = removeFrontmatterField(raw, 'dayOfMonth');
      raw = removeFrontmatterField(raw, 'month');
    } else if (data.repeatMode === 'monthly' || data.repeatMode === 'yearly') {
      raw = removeFrontmatterField(raw, 'fcrDaily');
      raw = removeFrontmatterField(raw, 'daysOfWeek');
      raw = setFrontmatterFields(raw, { dayOfMonth: data.dayOfMonth });
      if (data.month) raw = setFrontmatterFields(raw, { month: data.month });
      else raw = removeFrontmatterField(raw, 'month');
    } else {
      raw = removeFrontmatterField(raw, 'fcrDaily');
      raw = removeFrontmatterField(raw, 'dayOfMonth');
      raw = removeFrontmatterField(raw, 'month');
      raw = setFrontmatterFields(raw, { daysOfWeek: data.daysOfWeek });
    }
  }
  raw = removeFrontmatterField(raw, 'endRecur');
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

  let lastSnapshotNeedsBackfill = false;

  function captureSnapshot(month) {
    const meta = {};
    const result = buildSnapshot(root, clock(), month, meta);
    lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
    return result;
  }

  function snapshot(options = {}) {
    if (!fs.existsSync(root)) throw new VaultError('vault/missing', '找不到 Vault 資料夾：' + root);
    return captureSnapshot(options && typeof options === 'object' ? options.month : undefined);
  }

  function findCaseName(id) {
    if (typeof id !== 'string' || !id) throw new VaultError('bad-request', '缺少案件編號。');
    const name = listFiles(path.join(root, CASE_DIR), '.md').find(file => file.slice(0, -3) === id);
    if (!name) throw new VaultError('case-not-found', '找不到這件案件，請重新整理後再試。');
    return name;
  }

  function parseEventInput(body) {
    const next = typeof body.next === 'string' ? body.next.trim().replace(/\s+/g, ' ') : '';
    const due = normalizeDateInput(typeof body.due === 'string' ? body.due : '') || '';
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (!next) throw new VaultError('next-required', '請填寫下一步要做什麼。');
    if (next.length > 160) throw new VaultError('next-too-long', '下一步最多 160 個字。');
    if (!due) throw new VaultError('due-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
    if (note.length > 2000) throw new VaultError('note-too-long', '進度紀錄最多 2000 個字。');
    const time = normalizeTimeInput(body);
    return { next, due, note, time };
  }

  function updateCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能再設定下一步。');
    }
    const customerRef = caseCustomerRefFromAttrs(original.attrs);
    const caseTitle = attribute(original.attrs, 'title') || path.basename(file, '.md');
    const { next, due, note, time } = parseEventInput(body);
    const events = parseCaseEvents(original.attrs);
    const requestedId = typeof body.eventId === 'string' ? body.eventId : '';
    let target = requestedId
      ? events.find(event => event.id === requestedId)
      : (sortActiveEvents(events)[0] || primaryCaseEvent(events));
    if (!target && requestedId) {
      throw new VaultError('event-not-found', '找不到這次活動，請重新整理後再試。');
    }
    if (!target) {
      target = {
        id: newEventId(), next, due, allDay: time.allDay,
        startTime: time.allDay ? '' : time.startTime,
        endTime: time.allDay ? '' : time.endTime,
        completed: false, completedAt: '', note, createdAt: isoNowTaipei(clock()),
      };
      events.push(target);
    } else {
      target.next = next;
      target.due = due;
      target.allDay = time.allDay;
      target.startTime = time.allDay ? '' : time.startTime;
      target.endTime = time.allDay ? '' : time.endTime;
      target.note = note;
    }

    let raw = syncLegacyEventFields(text, events);
    const updated = parseFrontmatter(raw);
    const date = todayInTaipei(clock());
    const primary = primaryCaseEvent(events);
    let newBody = primary && !primary.completed
      ? replaceNextCallout(updated.body, primary.next, primary.due)
      : replaceCompletedCallout(updated.body, target.completedAt ? target.completedAt.slice(0, 10) : date);
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    const historyBody = updateEventHistoryRecord(newBody, target.id, [...noteLines, '下一步：' + next + '（' + due + '）']);
    if (historyBody !== null) newBody = historyBody;
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    syncCaseEventToCustomerVisit(root, customerRef, caseTitle, target, { createIfMissing: body.syncToCustomer === true });
    return captureSnapshot(body.month);
  }

  function updateCaseMetaSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const pick = (english, chinese) => body[english] !== undefined ? body[english] : body[chinese];
    const titleRaw = pick('title', '標題');
    const customerRaw = pick('customer', '客戶');
    const caseNumberRaw = pick('caseNumber', '案件編號');
    const tagRaw = pick('tag', '標籤');

    let title;
    if (titleRaw !== undefined) {
      title = typeof titleRaw === 'string' ? titleRaw.trim().replace(/\s+/g, ' ') : '';
      if (!title) throw new VaultError('title-required', '請填寫案件標題。');
      if (title.length > 160) throw new VaultError('title-too-long', '案件標題最多 160 個字。');
    }
    let customer;
    if (customerRaw !== undefined) {
      customer = typeof customerRaw === 'string' ? customerRaw.trim() : '';
      if (!customer && body.customerId === undefined && body.客戶ID === undefined && body.customerFileId === undefined) {
        throw new VaultError('customer-required', '請選擇客戶。');
      }
    }
    let customerSelection = null;
    if (customerRaw !== undefined || body.customerId !== undefined || body.客戶ID !== undefined || body.customerFileId !== undefined) {
      const resolution = resolveCaseCustomerInput(body, readCustomers(root));
      if (resolution.ambiguous) {
        throw new VaultError(
          'customer-ambiguous',
          '有多位同名客戶「' + resolution.cleanRef + '」，請指定客戶編號或從清單選擇特定客戶。',
        );
      }
      if (!resolution.customer) throw new VaultError('customer-not-found', '找不到對應的客戶資料。');
      customerSelection = {
        客戶: formatCustomerLink(resolution.customer.id, resolution.customer.name),
        客戶ID: resolution.customer.customerId || '',
      };
    }
    let caseNumber;
    if (caseNumberRaw !== undefined) {
      caseNumber = typeof caseNumberRaw === 'string' ? caseNumberRaw.trim().replace(/\s+/g, ' ') : '';
      if (caseNumber.length > 60) throw new VaultError('case-number-too-long', '案件編號最多 60 個字。');
      if (caseNumber && readCases(root).some(item => item.id !== body.id && item.caseNumber === caseNumber)) {
        throw new VaultError('case-number-exists', '案件編號已存在：' + caseNumber);
      }
    }
    let tag;
    if (tagRaw !== undefined) {
      tag = typeof tagRaw === 'string' ? tagRaw.trim().replace(/\s+/g, ' ') : '';
      if (tag.length > 40) throw new VaultError('tag-too-long', '標籤最多 40 個字。');
    }
    let details;
    if (body.details !== undefined) {
      if (!Array.isArray(body.details)) throw new VaultError('details-invalid', '基本資料必須是陣列。');
      details = [];
      for (const item of body.details) {
        const normalized = normalizeDetailEntry(item);
        if (normalized) details.push(normalized);
      }
    }

    const entries = {};
    if (title !== undefined) entries.title = title;
    if (customerSelection) {
      entries['客戶'] = customerSelection['客戶'];
      entries['客戶ID'] = customerSelection['客戶ID'];
    }
    if (caseNumber !== undefined) entries['案件編號'] = caseNumber;
    if (tag !== undefined) entries['標籤'] = tag;
    let raw = Object.keys(entries).length ? setFrontmatterFields(text, entries) : text;
    const doc = parseFrontmatter(raw);
    let nextBody = title !== undefined ? doc.body.replace(/^# .*$/m, () => '# ' + title) : doc.body;
    if (details !== undefined) nextBody = replaceBasicDetails(nextBody, details);
    raw = raw.slice(0, raw.length - doc.body.length) + nextBody;
    fs.writeFileSync(file, raw, 'utf8');
    return captureSnapshot(body.month);
  }
  function deleteCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const name = findCaseName(body.id);
    fs.unlinkSync(path.join(root, CASE_DIR, name));
    return captureSnapshot(body.month);
  }

  function deleteCustomerSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const id = typeof body.id === 'string' ? body.id.trim() : '';
    const directory = path.join(root, CUSTOMER_DIR);
    let fileName = id ? listFiles(directory, '.md').find(file => file.slice(0, -3) === id) : '';
    if (!fileName && id) {
      const found = readCustomers(root).find(customer => customer.customerId === id || customer.id === id);
      if (found) fileName = found.file;
    }
    if (!fileName) throw new VaultError('customer-not-found', '找不到這位客戶，請重新整理後再試。');
    const file = path.join(directory, fileName);
    const customer = parseCustomer(fileName, fs.readFileSync(file, 'utf8'));
    fs.unlinkSync(file);
    const remaining = readCustomers(root);
    const allowLegacyName = !remaining.some(item => item.name === customer.name);
    removeCustomerFromRelations(root, customer, { allowLegacyName });
    return captureSnapshot(body.month);
  }

  function deleteTagSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const tag = typeof body.tag === 'string' ? body.tag.trim() : '';
    if (!tag) throw new VaultError('tag-required', '請選擇要刪除的標籤。');
    let changed = 0;
    for (const name of listFiles(path.join(root, CASE_DIR), '.md')) {
      const file = path.join(root, CASE_DIR, name);
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
      const { attrs } = parseFrontmatter(text);
      if (typeof attrs.標籤 !== 'string' || attrs.標籤.trim() !== tag) continue;
      fs.writeFileSync(file, setFrontmatterFields(text, { 標籤: '' }), 'utf8');
      changed++;
    }
    for (const name of listFiles(path.join(root, CUSTOMER_DIR), '.md')) {
      const file = path.join(root, CUSTOMER_DIR, name);
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
      const { attrs } = parseFrontmatter(text);
      const tags = parseCustomerTags(attrs.標籤);
      if (!tags.includes(tag)) continue;
      fs.writeFileSync(file, setFrontmatterFields(text, { 標籤: tags.filter(item => item !== tag) }), 'utf8');
      changed++;
    }
    if (!changed) throw new VaultError('tag-not-found', '找不到使用這個標籤的案件或客戶。');
    return captureSnapshot(body.month);
  }

  function deleteCaseEventSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const eventId = typeof body.eventId === 'string' ? body.eventId.trim() : '';
    if (!eventId) throw new VaultError('bad-request', '缺少活動編號。');
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (attribute(original.attrs, '狀態') === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能刪除活動。');
    }
    const customerRef = caseCustomerRefFromAttrs(original.attrs);
    const events = parseCaseEvents(original.attrs);
    if (!events.some(event => event.id === eventId)) {
      throw new VaultError('event-not-found', '找不到這次活動，請重新整理後再試。');
    }
    const remaining = events.filter(event => event.id !== eventId);
    let raw = syncLegacyEventFields(text, remaining);
    const updated = parseFrontmatter(raw);
    const active = sortActiveEvents(remaining);
    const completed = remaining.filter(event => event.completed);
    let newBody;
    if (active.length) {
      newBody = replaceNextCallout(updated.body, active[0].next, active[0].due);
    } else if (completed.length) {
      newBody = replaceCompletedCallout(updated.body, todayInTaipei(clock()));
    } else {
      newBody = replaceEmptyCallout(updated.body);
    }
    newBody = removeHistoryRecordsByMarker(newBody, eventId);
    newBody = removeHistoryRecordsByMarker(newBody, eventId + ':complete');
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    removeCaseEventFromCustomerVisit(root, customerRef, eventId);
    return captureSnapshot(body.month);
  }

  function addCaseEventSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能再新增下一步。');
    }
    const customerRef = caseCustomerRefFromAttrs(original.attrs);
    const caseTitle = attribute(original.attrs, 'title') || path.basename(file, '.md');
    const { next, due, note, time } = parseEventInput(body);
    const events = parseCaseEvents(original.attrs);
    const event = {
      id: newEventId(), next, due, allDay: time.allDay,
      startTime: time.allDay ? '' : time.startTime,
      endTime: time.allDay ? '' : time.endTime,
      completed: false, completedAt: '', note, createdAt: isoNowTaipei(clock()),
    };
    events.push(event);
    let raw = syncLegacyEventFields(text, events);
    const updated = parseFrontmatter(raw);
    const date = todayInTaipei(clock());
    const primary = primaryCaseEvent(events);
    let newBody = primary && !primary.completed
      ? replaceNextCallout(updated.body, primary.next, primary.due)
      : updated.body;
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    newBody = addHistoryRecord(newBody, date, '新增下一步',
      [...noteLines, '下一步：' + next + '（' + due + '）'], event.id);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    if (body.syncToCustomer !== false) {
      syncCaseEventToCustomerVisit(root, customerRef, caseTitle, event, { createIfMissing: true });
    }
    return captureSnapshot(body.month);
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
    const events = parseCaseEvents(original.attrs);
    const completedEvents = events.filter(event => event.completed);

    let raw = setFrontmatterFields(text, { 狀態: '已結案', 下一步: '—' });
    raw = removeFrontmatterField(raw, 'due');
    raw = removeFrontmatterField(raw, 'completed');
    raw = removeFrontmatterField(raw, 'allDay');
    raw = removeFrontmatterField(raw, 'startTime');
    raw = removeFrontmatterField(raw, 'endTime');
    raw = completedEvents.length
      ? setFrontmatterFields(raw, { events: serializeCaseEvents(completedEvents) })
      : removeFrontmatterField(raw, 'events');
    const updated = parseFrontmatter(raw);
    let newBody = replaceClosedCallout(updated.body, date, note);
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    newBody = addHistoryRecord(newBody, date, '結案', noteLines.length ? noteLines : ['案件結案']);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return captureSnapshot(body.month);
  }

  function completeCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，無法再完成下一步。');
    }
    const customerRef = caseCustomerRefFromAttrs(original.attrs);
    const caseTitle = attribute(original.attrs, 'title') || path.basename(file, '.md');
    const events = parseCaseEvents(original.attrs);
    const requestedId = typeof body.eventId === 'string' ? body.eventId : '';
    const target = requestedId
      ? events.find(event => event.id === requestedId)
      : sortActiveEvents(events)[0];
    if (!target) {
      throw new VaultError('no-current-step', '這件案件目前沒有待完成的下一步。');
    }
    if (target.completed) {
      throw new VaultError('no-current-step', '本次活動已完成，請輸入下一步或結案。');
    }
    const hasNext = Boolean(target.next && target.next !== '—');
    const hasDue = isValidDate(target.due);
    if (!hasNext && !hasDue) {
      throw new VaultError('no-current-step', '這件案件目前沒有待完成的下一步。');
    }
    const date = todayInTaipei(clock());
    const bullets = [];
    if (hasNext) bullets.push('完成：' + target.next);
    if (hasDue) bullets.push('原定日期：' + target.due);
    if (!bullets.length) bullets.push('完成本次活動');
    target.completed = true;
    target.completedAt = isoNowTaipei(clock());

    let raw = syncLegacyEventFields(text, events);
    const updated = parseFrontmatter(raw);
    const primary = primaryCaseEvent(events);
    let newBody = primary && !primary.completed
      ? replaceNextCallout(updated.body, primary.next, primary.due)
      : replaceCompletedCallout(updated.body, date);
    newBody = addHistoryRecord(newBody, date, '完成本次活動', bullets, target.id + ':complete');
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    syncCaseEventToCustomerVisit(root, customerRef, caseTitle, target, { createIfMissing: false });
    return captureSnapshot(body.month);
  }

  function uncompleteCaseSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，無法切換完成狀態。');
    }
    const customerRef = caseCustomerRefFromAttrs(original.attrs);
    const caseTitle = attribute(original.attrs, 'title') || path.basename(file, '.md');
    const events = parseCaseEvents(original.attrs);
    const requestedId = typeof body.eventId === 'string' ? body.eventId : '';
    const target = requestedId
      ? events.find(event => event.id === requestedId)
      : events.filter(event => event.completed).sort((a, b) =>
          (b.completedAt || '').localeCompare(a.completedAt || '') || b.id.localeCompare(a.id))[0];
    if (!target) throw new VaultError('event-not-found', '找不到這次行程。');
    if (!target.completed) throw new VaultError('not-completed', '這次行程尚未完成。');
    target.completed = false;
    target.completedAt = '';

    let raw = syncLegacyEventFields(text, events);
    const updated = parseFrontmatter(raw);
    const primary = primaryCaseEvent(events);
    let newBody = primary && !primary.completed
      ? replaceNextCallout(updated.body, primary.next, primary.due)
      : replaceCompletedCallout(updated.body, todayInTaipei(clock()));
    newBody = removeHistoryRecordByMarker(newBody, target.id + ':complete');
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    syncCaseEventToCustomerVisit(root, customerRef, caseTitle, target, { createIfMissing: false });
    return captureSnapshot(body.month);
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
    const openStatus = statusOrder.find(status => status && status !== '已結案') || '進行中';
    const next = '重新開啟案件';
    const events = parseCaseEvents(original.attrs);
    events.push({
      id: newEventId(), next, due: date, allDay: true,
      startTime: '', endTime: '', completed: false, completedAt: '', createdAt: isoNowTaipei(clock()),
    });
    let raw = setFrontmatterFields(text, { 狀態: openStatus });
    raw = syncLegacyEventFields(raw, events);
    const updated = parseFrontmatter(raw);
    let newBody = replaceNextCallout(updated.body, next, date);
    const noteLines = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    newBody = addHistoryRecord(newBody, date, '重新開啟', noteLines.length ? noteLines : ['重新開啟案件']);
    raw = raw.slice(0, raw.length - updated.body.length) + newBody;
    fs.writeFileSync(file, raw, 'utf8');
    return captureSnapshot(body.month);
  }

  function updateHistoryRecordSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能再修改進度紀錄。');
    }
    const recordId = typeof body.recordId === 'string' ? body.recordId.trim() : '';
    if (!recordId) throw new VaultError('bad-request', '缺少進度紀錄編號。');
    const date = normalizeDateInput(typeof body.date === 'string' ? body.date : '') || '';
    const title = typeof body.title === 'string' ? body.title.trim().replace(/\s+/g, ' ') : '';
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (!isValidDate(date)) throw new VaultError('date-invalid', '請選擇有效的日期（YYYY-MM-DD）。');
    if (!title) throw new VaultError('title-required', '請填寫主題。');
    if (title.length > 160) throw new VaultError('title-too-long', '主題最多 160 個字。');
    if (note.length > 4000) throw new VaultError('note-too-long', '備忘內容最多 4000 個字。');
    const existing = parseHistoryBlocks(text).find(block => block.id === recordId);
    if (!existing) throw new VaultError('record-not-found', '找不到這筆進度紀錄。');
    const time = normalizeTimeInput({
      allDay: body.allDay === undefined ? existing.allDay !== false : body.allDay,
      startTime: body.startTime === undefined ? existing.startTime : body.startTime,
      endTime: body.endTime === undefined ? existing.endTime : body.endTime,
    });
    const bullets = note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean);
    const updated = updateHistoryRecordInBody(text, recordId, {
      date, title, bullets,
      allDay: time.allDay,
      startTime: time.allDay ? '' : time.startTime,
      endTime: time.allDay ? '' : time.endTime,
    });
    if (updated === null) throw new VaultError('record-not-found', '找不到這筆進度紀錄。');
    fs.writeFileSync(file, updated, 'utf8');
    return captureSnapshot(body.month);
  }

  function deleteHistoryRecordSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能再刪除進度紀錄。');
    }
    const recordId = typeof body.recordId === 'string' ? body.recordId.trim() : '';
    if (!recordId) throw new VaultError('bad-request', '缺少進度紀錄編號。');
    const updated = removeHistoryBlockInBody(text, '進度紀錄', 'hist-', recordId);
    if (updated === null) throw new VaultError('record-not-found', '找不到這筆進度紀錄。');
    fs.writeFileSync(file, updated, 'utf8');
    return captureSnapshot(body.month);
  }

  function toggleHistoryRecordSync(input) {
    const body = input && typeof input === 'object' ? input : {};
    const file = path.join(root, CASE_DIR, findCaseName(body.id));
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const original = parseFrontmatter(text);
    if (original.attrs.狀態 === '已結案') {
      throw new VaultError('case-closed', '這件案件已結案，不能切換進度紀錄狀態。');
    }
    const recordId = typeof body.recordId === 'string' ? body.recordId.trim() : '';
    if (!recordId) throw new VaultError('bad-request', '缺少進度紀錄編號。');
    if (typeof body.done !== 'boolean') throw new VaultError('bad-request', '需要 done 狀態。');
    const updated = updateHistoryRecordInBody(text, recordId, { completed: body.done });
    if (updated === null) throw new VaultError('record-not-found', '找不到這筆進度紀錄。');
    fs.writeFileSync(file, updated, 'utf8');
    return captureSnapshot(body.month);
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
      return captureSnapshot(body.month);
    }
    if (kind === 'd') {
      if (!/^\d+$/.test(ref)) throw new VaultError('bad-request', '無法識別的待辦編號。');
      toggleDailySync(root, date, Number(ref), body.done);
      return captureSnapshot(body.month);
    }
    throw new VaultError('bad-request', '無法識別的待辦類型。');
  }

  return {
    root,
    snapshot,
    needsIdentityBackfill: () => lastSnapshotNeedsBackfill,
    syncIdentityLinks: () => enqueue(() => syncVaultIdentityLinks(root, clock())),
    updateCase: input => enqueue(() => updateCaseSync(input)),
    updateCaseMeta: input => enqueue(() => updateCaseMetaSync(input)),
    deleteCase: input => enqueue(() => deleteCaseSync(input)),
    deleteCustomer: input => enqueue(() => deleteCustomerSync(input)),
    deleteTag: input => enqueue(() => deleteTagSync(input)),
    deleteCaseEvent: input => enqueue(() => deleteCaseEventSync(input)),
    deleteRoutine: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = deleteRoutineSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    addCaseEvent: input => enqueue(() => addCaseEventSync(input)),
    completeCase: input => enqueue(() => completeCaseSync(input)),
    uncompleteCase: input => enqueue(() => uncompleteCaseSync(input)),
    updateHistoryRecord: input => enqueue(() => updateHistoryRecordSync(input)),
    deleteHistoryRecord: input => enqueue(() => deleteHistoryRecordSync(input)),
    toggleHistoryRecord: input => enqueue(() => toggleHistoryRecordSync(input)),
    closeCase: input => enqueue(() => closeCaseSync(input)),
    reopenCase: input => enqueue(() => reopenCaseSync(input)),
    toggleTask: input => enqueue(() => toggleTaskSync(input)),
    createCustomer: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createCustomerSync(root, body, clock());
      return captureSnapshot(body.month);
    }),
    updateCustomer: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      updateCustomerSync(root, body, clock());
      return captureSnapshot(body.month);
    }),
    addCustomerVisit: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = addCustomerVisitSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    updateCustomerVisit: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = updateCustomerVisitSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    deleteCustomerVisit: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = deleteCustomerVisitSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    addSelfEvent: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = addSelfEventSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    updateSelfEvent: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = updateSelfEventSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    deleteSelfEvent: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      const meta = {};
      const snapshot = deleteSelfEventSync(root, body, clock(), meta);
      lastSnapshotNeedsBackfill = Boolean(meta.needsIdentityBackfill);
      return snapshot;
    }),
    createCase: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createCaseSync(root, body, clock());
      return captureSnapshot(body.month);
    }),
    createRoutine: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      createRoutineSync(root, body, clock());
      return captureSnapshot(body.month);
    }),
    updateRoutine: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      updateRoutineSync(root, body, clock());
      return captureSnapshot(body.month);
    }),
    renameRoutineCategory: input => enqueue(() => {
      const body = input && typeof input === 'object' ? input : {};
      renameRoutineCategorySync(root, body);
      return captureSnapshot(body.month);
    }),
  };
}
