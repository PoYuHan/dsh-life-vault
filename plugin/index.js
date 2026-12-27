/**
 * Host half of the life-vault workbench.
 *
 * The browser half cannot read local files, so this half exposes a small
 * same-origin JSON endpoint backed by the Obsidian life-insurance vault.
 * Reads produce a normalized snapshot; two narrow write operations update
 * case notes and Full Calendar routine task instances in place.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createVaultStore, VaultError, initializeVault } from './lib/vault.js';
import { ensureVaultAgents } from './lib/vault-agents.js';

const ROUTE = '/api/life-vault-apple-hig';
const DEMO_VAULT = fileURLToPath(new URL('../demo-vault', import.meta.url));
const REAL_VAULT = '/mnt/hdd/壽險行事曆Vault';
const CONFIG_FILE = process.env.DSH_LIFE_VAULT_APPLE_HIG_CONFIG
  || path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'life-vault-apple-hig.json');
const LEGACY_CONFIG_FILE = process.env.DSH_LIFE_VAULT_CONFIG
  || path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'life-vault.json');

function isDirectory(target) {
  try { return fs.statSync(target).isDirectory(); } catch { return false; }
}

function readSavedVaultPath() {
  for (const file of [CONFIG_FILE, LEGACY_CONFIG_FILE]) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (data && typeof data.vaultPath === 'string' && data.vaultPath.trim()) return data.vaultPath.trim();
    } catch {}
  }
  return '';
}

function saveVaultPath(vaultPath) {
  fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ vaultPath }, null, 2) + '\n', 'utf8');
}

function seedVaultTemplates(root) {
  for (const name of ['案件總覽.base', '客戶案件.base']) {
    const source = path.join(DEMO_VAULT, name);
    const destination = path.join(root, name);
    try {
      if (fs.existsSync(source) && !fs.existsSync(destination)) fs.copyFileSync(source, destination);
    } catch {}
  }
}

function expandHomePath(value) {
  const trimmed = String(value || '').trim();
  if (trimmed === '~') return os.homedir();
  if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) return path.join(os.homedir(), trimmed.slice(2));
  return trimmed;
}

function normalizePickedPath(value) {
  const trimmed = String(value || '').trim();
  if (/^[a-zA-Z]:[\\/]$/.test(trimmed) || /^[\\/]$/.test(trimmed)) return trimmed;
  return trimmed.replace(/[\\/]+$/, '') || trimmed;
}

function runFolderPicker(command, args) {
  return new Promise(resolve => {
    execFile(command, args, {
      windowsHide: true, timeout: 180000, maxBuffer: 1024 * 1024,
    }, (error, stdout, stderr) => {
      const picked = String(stdout || '').trim();
      if (!error) {
        resolve(picked === '__LV_PICKER_CANCELLED__' ? { status: 'cancelled' } : { status: 'ok', path: picked });
        return;
      }
      if (error.code === 'ENOENT' || error.code === 'EACCES') {
        resolve({ status: 'missing' });
        return;
      }
      const errorText = String(stderr || '').trim();
      if (!picked && error.code === 1 && !errorText) {
        resolve({ status: 'cancelled' });
        return;
      }
      resolve({ status: 'failed' });
    });
  });
}

function pickerFailure(status) {
  return status === 'missing'
    ? { ok: false, reason: 'picker-unavailable', message: '這台系統找不到可用的原生資料夾選擇工具，請直接輸入完整路徑。' }
    : { ok: false, reason: 'picker-failed', message: '無法開啟資料夾選擇視窗，請直接輸入完整路徑。' };
}

async function pickFolderOnWindows() {
  const script = "Add-Type -AssemblyName System.Windows.Forms; $dialog = New-Object System.Windows.Forms.FolderBrowserDialog; $dialog.Description = '選擇要建立壽險 Vault 的資料夾'; $dialog.ShowNewFolderButton = $true; if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write($dialog.SelectedPath) }";
  const result = await runFolderPicker('powershell.exe', ['-NoProfile', '-STA', '-Command', script]);
  if (result.status === 'ok') return { ok: true, path: result.path };
  if (result.status === 'cancelled') return { ok: true, path: '' };
  return pickerFailure(result.status);
}

async function pickFolderOnMac() {
  const script = [
    'try',
    '  set chosen to choose folder with prompt "選擇要建立壽險 Vault 的資料夾"',
    '  return POSIX path of chosen',
    'on error number -128',
    '  return "__LV_PICKER_CANCELLED__"',
    'end try',
  ].join('\n');
  const result = await runFolderPicker('/usr/bin/osascript', ['-e', script]);
  if (result.status === 'ok') return { ok: true, path: result.path };
  if (result.status === 'cancelled') return { ok: true, path: '' };
  return pickerFailure(result.status);
}

async function pickFolderOnLinux() {
  const title = '選擇要建立壽險 Vault 的資料夾';
  const attempts = [
    ['zenity', ['--file-selection', '--directory', '--title=' + title]],
    ['kdialog', ['--title', title, '--getexistingdirectory', os.homedir()]],
    ['yad', ['--file', '--directory', '--title=' + title]],
  ];
  let sawFailure = false;
  for (const [command, args] of attempts) {
    const result = await runFolderPicker(command, args);
    if (result.status === 'ok') return { ok: true, path: result.path };
    if (result.status === 'cancelled') return { ok: true, path: '' };
    if (result.status === 'failed') sawFailure = true;
  }
  return pickerFailure(sawFailure ? 'failed' : 'missing');
}

async function pickFolderDialog() {
  const picked = process.platform === 'win32'
    ? await pickFolderOnWindows()
    : process.platform === 'darwin'
      ? await pickFolderOnMac()
      : await pickFolderOnLinux();
  if (picked.ok && picked.path) return { ok: true, path: normalizePickedPath(picked.path) };
  return picked;
}

/** DSH starts this plugin only when its webserver is available. */
export const inject = ['webServer'];

function sendJson(res, status, payload) {
  const data = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(data);
}

function failure(res, status, code, message) {
  sendJson(res, status, { ok: false, error: { code, message } });
}

async function readJsonBody(req, maximum = 32768) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maximum) {
      const error = new Error('request body too large');
      error.code = 'payload-too-large';
      throw error;
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text.trim()) throw new VaultError('bad-request', '請求內容是空的。');
  try { return JSON.parse(text); }
  catch { throw new VaultError('bad-request', '請求內容不是有效的 JSON。'); }
}

/**
 * @param ctx Host context carrying webServer.
 * @param config Optional row config: { vaultPath?: string }.
 */
export function apply(ctx, config) {
  const configuredPath = (config && typeof config.vaultPath === 'string' && config.vaultPath.trim())
    ? config.vaultPath.trim()
    : ((process.env.DSH_LIFE_VAULT_APPLE_HIG_PATH || process.env.DSH_LIFE_VAULT_PATH || '').trim());
  let vaultPath = configuredPath;
  if (!vaultPath) {
    const saved = readSavedVaultPath();
    if (saved && isDirectory(saved)) vaultPath = saved;
  }
  if (!vaultPath && isDirectory(REAL_VAULT)) vaultPath = REAL_VAULT;
  let store = vaultPath ? createVaultStore({ root: path.resolve(vaultPath) }) : null;
  if (store) ensureVaultAgents(path.resolve(vaultPath));

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (!peer || peer.principal.kind !== 'owner') {
        failure(res, 403, 'forbidden', '只有本機工作台擁有者可以存取資料。');
        return;
      }
      try {
        if (req.method === 'GET') {
          const url = new URL(req.url || ROUTE, 'http://localhost');
          if (url.searchParams.get('setup') === '1') {
            sendJson(res, 200, { ok: true, configured: Boolean(store), vaultPath: store ? vaultPath : null });
            return;
          }
          if (!store) {
            failure(res, 409, 'vault-not-configured', '尚未設定 Obsidian Vault。');
            return;
          }
          const month = url.searchParams.get('month') || undefined;
          sendJson(res, 200, { ok: true, snapshot: store.snapshot({ month }) });
          return;
        }
        if (req.method === 'POST') {
          const essence = String(req.headers['content-type'] || '').split(';', 1)[0].trim().toLowerCase();
          if (essence !== 'application/json') {
            failure(res, 415, 'unsupported-media-type', 'Content-Type 必須是 application/json。');
            return;
          }
          let body;
          try { body = await readJsonBody(req); }
          catch (error) {
            const tooLarge = error && error.code === 'payload-too-large';
            failure(res, tooLarge ? 413 : 400, tooLarge ? 'payload-too-large' : 'bad-request', error.message);
            return;
          }
          if (!body || typeof body !== 'object' || Array.isArray(body)) {
            failure(res, 400, 'bad-request', '請求格式不正確。');
            return;
          }
          if (body.action === 'pickFolder') {
            const picked = await pickFolderDialog();
            if (!picked.ok) {
              failure(res, 400, picked.reason || 'picker-failed', picked.message);
              return;
            }
            sendJson(res, 200, { ok: true, path: picked.path || '' });
            return;
          }
          if (body.action === 'setupVault') {
            if (store) {
              failure(res, 409, 'vault-already-configured', '已經設定過 Obsidian Vault。');
              return;
            }
            const requested = typeof body.path === 'string' ? expandHomePath(body.path) : '';
            if (!requested) {
              failure(res, 400, 'path-required', '請選擇要建立 Vault 的資料夾路徑。');
              return;
            }
            const resolved = path.isAbsolute(requested) ? path.resolve(requested) : path.resolve(os.homedir(), requested);
            const initialized = initializeVault(resolved);
            seedVaultTemplates(initialized);
            ensureVaultAgents(initialized);
            saveVaultPath(initialized);
            vaultPath = initialized;
            store = createVaultStore({ root: initialized });
            sendJson(res, 200, { ok: true, vaultPath: initialized, snapshot: store.snapshot() });
            return;
          }
          if (!store) {
            failure(res, 409, 'vault-not-configured', '尚未設定 Obsidian Vault。');
            return;
          }
          if (body.action === 'updateCase') {
            const snapshot = await store.updateCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateCaseMeta') {
            const snapshot = await store.updateCaseMeta(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteCase') {
            const snapshot = await store.deleteCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteCustomer') {
            const snapshot = await store.deleteCustomer(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteTag') {
            const snapshot = await store.deleteTag(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteRoutine') {
            const snapshot = await store.deleteRoutine(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteCaseEvent') {
            const snapshot = await store.deleteCaseEvent(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'addCaseEvent') {
            const snapshot = await store.addCaseEvent(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'completeCase') {
            const snapshot = await store.completeCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'uncompleteCase') {
            const snapshot = await store.uncompleteCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateHistoryRecord') {
            const snapshot = await store.updateHistoryRecord(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteHistoryRecord') {
            const snapshot = await store.deleteHistoryRecord(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'toggleHistoryRecord') {
            const snapshot = await store.toggleHistoryRecord(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'closeCase') {
            const snapshot = await store.closeCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'reopenCase') {
            const snapshot = await store.reopenCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'toggleTask') {
            const snapshot = await store.toggleTask(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'createCustomer') {
            const snapshot = await store.createCustomer(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateCustomer') {
            const snapshot = await store.updateCustomer(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'addCustomerVisit') {
            const snapshot = await store.addCustomerVisit(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateCustomerVisit') {
            const snapshot = await store.updateCustomerVisit(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteCustomerVisit') {
            const snapshot = await store.deleteCustomerVisit(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'addSelfEvent') {
            const snapshot = await store.addSelfEvent(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateSelfEvent') {
            const snapshot = await store.updateSelfEvent(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'deleteSelfEvent') {
            const snapshot = await store.deleteSelfEvent(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'createCase') {
            const snapshot = await store.createCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'createRoutine') {
            const snapshot = await store.createRoutine(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'updateRoutine') {
            const snapshot = await store.updateRoutine(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'renameRoutineCategory') {
            const snapshot = await store.renameRoutineCategory(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          failure(res, 400, 'bad-request', '不支援的操作。');
          return;
        }
        res.setHeader('allow', 'GET, POST');
        failure(res, 405, 'method-not-allowed', '只支援 GET 與 POST。');
      } catch (error) {
        if (error instanceof VaultError) {
          const notFound = error.code === 'case-not-found' || error.code === 'task-not-found'
            || error.code === 'customer-not-found';
          failure(res, notFound ? 404 : 400, error.code, error.message);
          return;
        }
        if (ctx.logger && typeof ctx.logger.error === 'function') {
          ctx.logger.error('life-vault-apple-hig: request failed', error);
        }
        failure(res, 500, 'internal', error && error.message ? error.message : '工作台發生未預期的錯誤。');
      }
    },
  }), 'life-vault-apple-hig: vault API');
}
