/**
 * Host half of the life-vault workbench.
 *
 * The browser half cannot read local files, so this half exposes small
 * same-origin JSON endpoints plus an SSE stream backed by an Obsidian
 * life-insurance vault. The host service owns vault discovery, mutations,
 * config/prefs persistence and live sync events; DSH agent tools are
 * registered from the same service.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { VaultError, initializeVault } from './lib/vault.js';
import { ensureVaultAgents } from './lib/vault-agents.js';
import { seedVaultFiles } from './lib/vault-seeds.js';
import { createHostService } from './lib/host-service.js';
import { registerLifeVaultTools } from './lib/agent-tools.js';

const ROUTE = '/api/life-vault-apple-hig';
const EVENTS_ROUTE = '/api/life-vault-apple-hig/events';
const CONFIG_FILE = process.env.DSH_LIFE_VAULT_APPLE_HIG_CONFIG
  || path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'life-vault-apple-hig.json');
const LEGACY_CONFIG_FILE = process.env.DSH_LIFE_VAULT_CONFIG
  || path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'life-vault.json');
const MAX_BODY_BYTES = 128 * 1024;
const SSE_HEARTBEAT_MS = 25000;

function isDirectory(target) {
  try { return fs.statSync(target).isDirectory(); } catch { return false; }
}

/** Kept for first-run parity; the host service performs the same sequence. */
function prepareNewVault(target) {
  const initialized = initializeVault(target);
  seedVaultFiles(initialized);
  ensureVaultAgents(initialized);
  return initialized;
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

/** DSH starts this plugin when its webserver is available. */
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

function statusForErrorCode(code) {
  if (!code) return 400;
  if (code === 'internal') return 500;
  if (code === 'payload-too-large') return 413;
  if (code === 'forbidden') return 403;
  if (code === 'vault-not-configured' || code === 'vault-already-configured' || code === 'demo-vault-missing') return 409;
  if (code.endsWith('-not-found')) return 404;
  return 400;
}

async function readJsonBody(req, maximum = MAX_BODY_BYTES) {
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

function isOwner(peer) {
  return Boolean(peer && peer.principal && peer.principal.kind === 'owner');
}

/**
 * @param ctx Host context carrying webServer (and optionally tools).
 * @param config Optional row config:
 *   { vaultPath?, isDemo?, configFile?, legacyConfigFile?, demoVaultDir?, demoTargetDir?, clock?, discoverEnv? }.
 */
export function apply(ctx, config) {
  const cfg = config && typeof config === 'object' ? config : {};
  const configuredPath = (typeof cfg.vaultPath === 'string' && cfg.vaultPath.trim())
    ? cfg.vaultPath.trim()
    : ((process.env.DSH_LIFE_VAULT_APPLE_HIG_PATH || process.env.DSH_LIFE_VAULT_PATH || '').trim());
  const vaultPath = configuredPath;
  const store = vaultPath && isDirectory(vaultPath) ? vaultPath : null;
  if (store) ensureVaultAgents(path.resolve(vaultPath));

  const hostService = createHostService({
    vaultPath: configuredPath || undefined,
    isDemo: Boolean(cfg.isDemo),
    configFile: typeof cfg.configFile === 'string' && cfg.configFile.trim() ? cfg.configFile.trim() : CONFIG_FILE,
    legacyConfigFile: typeof cfg.legacyConfigFile === 'string' && cfg.legacyConfigFile.trim()
      ? cfg.legacyConfigFile.trim()
      : LEGACY_CONFIG_FILE,
    demoVaultDir: typeof cfg.demoVaultDir === 'string' && cfg.demoVaultDir.trim() ? cfg.demoVaultDir.trim() : undefined,
    demoTargetDir: typeof cfg.demoTargetDir === 'string' && cfg.demoTargetDir.trim() ? cfg.demoTargetDir.trim() : undefined,
    clock: typeof cfg.clock === 'function' ? cfg.clock : undefined,
    discoverEnv: cfg.discoverEnv === undefined ? undefined : Boolean(cfg.discoverEnv),
  });

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    handler: async (req, res, peer) => {
      if (!isOwner(peer)) {
        failure(res, 403, 'forbidden', '只有本機工作台擁有者可以存取資料。');
        return;
      }
      try {
        if (req.method === 'GET') {
          const url = new URL(req.url || ROUTE, 'http://localhost');
          if (url.searchParams.get('setup') === '1') {
            sendJson(res, 200, hostService.getSetup());
            return;
          }
          const month = url.searchParams.get('month') || undefined;
          if (url.searchParams.get('summary') === '1') {
            const summary = hostService.getSummary({ month });
            const status = summary && summary.ok === false
              ? statusForErrorCode(summary.error && summary.error.code)
              : 200;
            sendJson(res, status, summary);
            return;
          }
          sendJson(res, 200, hostService.getSnapshot(month));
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
            const requested = typeof body.path === 'string' ? expandHomePath(body.path) : '';
            if (!requested) {
              failure(res, 400, 'path-required', '請選擇要建立 Vault 的資料夾路徑。');
              return;
            }
          }
          const result = await hostService.dispatchMutation(body.action, body);
          if (result && result.ok === false) {
            const code = result.error && result.error.code ? result.error.code : 'bad-request';
            sendJson(res, statusForErrorCode(code), result);
            return;
          }
          sendJson(res, 200, result);
          return;
        }
        res.setHeader('allow', 'GET, POST');
        failure(res, 405, 'method-not-allowed', '只支援 GET 與 POST。');
      } catch (error) {
        if (error instanceof VaultError) {
          failure(res, statusForErrorCode(error.code), error.code, error.message);
          return;
        }
        if (ctx.logger && typeof ctx.logger.error === 'function') {
          ctx.logger.error('life-vault-apple-hig: request failed', error);
        }
        failure(res, 500, 'internal', '工作台發生未預期的錯誤。');
      }
    },
  }), 'life-vault-apple-hig: vault API');

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: EVENTS_ROUTE,
    auth: 'required',
    handler: (req, res, peer) => {
      if (!isOwner(peer)) {
        failure(res, 403, 'forbidden', '只有本機工作台擁有者可以存取資料。');
        return;
      }
      if (req.method !== 'GET') {
        res.setHeader('allow', 'GET');
        failure(res, 405, 'method-not-allowed', '只支援 GET。');
        return;
      }
      res.statusCode = 200;
      res.setHeader('content-type', 'text/event-stream; charset=utf-8');
      res.setHeader('cache-control', 'no-cache');
      res.setHeader('connection', 'keep-alive');
      res.setHeader('x-accel-buffering', 'no');
      res.write(': connected\n\n');
      if (typeof res.flushHeaders === 'function') {
        try { res.flushHeaders(); } catch {}
      }

      let closed = false;
      const send = event => {
        if (closed) return;
        try {
          res.write('event: ' + event.type + '\ndata: ' + JSON.stringify(event) + '\n\n');
        } catch {}
      };
      const unsubscribe = hostService.subscribe(send);
      const timer = setInterval(() => {
        if (closed) return;
        try { res.write(': ping\n\n'); } catch {}
      }, SSE_HEARTBEAT_MS);
      if (timer && typeof timer.unref === 'function') timer.unref();

      const cleanup = () => {
        if (closed) return;
        closed = true;
        unsubscribe();
        clearInterval(timer);
      };
      if (req && typeof req.on === 'function') req.on('close', cleanup);
      if (res && typeof res.on === 'function') res.on('close', cleanup);
    },
  }), 'life-vault-apple-hig: vault events');

  // Register the agent tools in a child fiber so profiles without the tools
  // service still activate the workbench.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['tools'], toolCtx => registerLifeVaultTools(toolCtx, hostService));
  } else {
    registerLifeVaultTools(ctx, hostService);
  }

  return hostService;
}
