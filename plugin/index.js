/**
 * Host half of the life-vault workbench.
 *
 * The browser half cannot read local files, so this half exposes a small
 * same-origin JSON endpoint backed by the workspace's demo Obsidian vault.
 * Reads produce a normalized snapshot; two narrow write operations update
 * the Markdown case notes or daily To-Do checkboxes in place.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createVaultStore, VaultError } from './lib/vault.js';

const ROUTE = '/api/life-vault';
const DEFAULT_VAULT = fileURLToPath(new URL('../demo-vault', import.meta.url));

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
    : (process.env.DSH_LIFE_VAULT_PATH || DEFAULT_VAULT);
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
          sendJson(res, 200, { ok: true, snapshot: store.snapshot() });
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
          if (body.action === 'toggleTask') {
            const snapshot = await store.toggleTask(body);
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
          failure(res, error.code === 'case-not-found' || error.code === 'task-not-found' ? 404 : 400, error.code, error.message);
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
