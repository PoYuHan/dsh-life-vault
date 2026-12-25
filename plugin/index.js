/**
 * Host half of the life-vault workbench.
 *
 * The browser half cannot read local files, so this half exposes a small
 * same-origin JSON endpoint backed by the Obsidian life-insurance vault.
 * Reads produce a normalized snapshot; two narrow write operations update
 * case notes and Full Calendar routine task instances in place.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createVaultStore, VaultError } from './lib/vault.js';

const ROUTE = '/api/life-vault';
const DEMO_VAULT = fileURLToPath(new URL('../demo-vault', import.meta.url));
const REAL_VAULT = '/mnt/hdd/壽險行事曆Vault';

/** Prefer the live Obsidian vault on this machine; demo-vault is the repo fallback. */
function defaultVaultPath() {
  return fs.existsSync(REAL_VAULT) ? REAL_VAULT : DEMO_VAULT;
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
  const vaultPath = (config && typeof config.vaultPath === 'string' && config.vaultPath.trim())
    ? config.vaultPath.trim()
    : (process.env.DSH_LIFE_VAULT_PATH || defaultVaultPath());
  const store = createVaultStore({ root: path.resolve(vaultPath) });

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
          if (body.action === 'updateCase') {
            const snapshot = await store.updateCase(body);
            sendJson(res, 200, { ok: true, snapshot });
            return;
          }
          if (body.action === 'completeCase') {
            const snapshot = await store.completeCase(body);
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
          ctx.logger.error('life-vault: request failed', error);
        }
        failure(res, 500, 'internal', error && error.message ? error.message : '工作台發生未預期的錯誤。');
      }
    },
  }), 'life-vault: vault API');
}
