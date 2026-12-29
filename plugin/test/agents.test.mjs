import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureVaultAgents } from '../lib/vault-agents.js';
import { VAULT_SEED_FILES, seedVaultFiles } from '../lib/vault-seeds.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const template = fs.readFileSync(path.join(here, '..', 'lib', 'agents-template.md'), 'utf8');
const index = fs.readFileSync(path.join(here, '..', 'index.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8'));

function removeDirectory(target) {
  const resolved = path.resolve(target);
  if (!fs.existsSync(resolved)) return;
  if (process.platform === 'win32') {
    const result = spawnSync('cmd.exe', ['/d', '/s', '/c', 'rmdir', '/s', '/q', resolved], { windowsHide: true });
    if (result.status === 0 || !fs.existsSync(resolved)) return;
  }
  fs.rmSync(resolved, { recursive: true, force: true });
}

test('ensureVaultAgents writes AGENTS.md once and never overwrites an existing one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-agents-'));
  try {
    assert.equal(ensureVaultAgents(dir), true);
    const file = path.join(dir, 'AGENTS.md');
    assert.equal(fs.readFileSync(file, 'utf8'), template);
    fs.writeFileSync(file, '# custom\n', 'utf8');
    assert.equal(ensureVaultAgents(dir), false);
    assert.equal(fs.readFileSync(file, 'utf8'), '# custom\n');
  } finally {
    removeDirectory(dir);
  }
});

test('vault AGENTS template explains the insurance workflow and note formats', () => {
  assert.match(template, /壽險工作台/);
  assert.match(template, /115\/12\/28[\s\S]*2026-12-28/);
  assert.match(template, /客戶\/<姓名>\.md/);
  assert.match(template, /案件\/<名稱>\.md/);
  assert.match(template, /行程\/YYYY-MM-DD <標題>\.md/);
  assert.match(template, /lv-event:/);
  assert.match(template, /lv-record:visit-/);
  assert.match(template, /binding: "self"/);
  assert.match(template, /repeatMode/);
  assert.match(template, /重新整理/);
  assert.match(template, /00_使用說明\.md/);
  assert.match(template, /YAML 值含冒號/);
});

test('plugin host wires AGENTS.md creation into first-run setup and startup', () => {
  assert.match(index, /import \{ ensureVaultAgents \} from '\.\/lib\/vault-agents\.js';/);
  assert.match(index, /if \(store\) ensureVaultAgents\(path\.resolve\(vaultPath\)\);/);
  assert.match(index, /seedVaultFiles\(initialized\);\s*ensureVaultAgents\(initialized\);/);
  assert.ok(pkg.files.includes('lib/*.md'));
  assert.ok(pkg.files.includes('lib/vault-seeds/**'));
});

test('root package manifest exposes the plugin bundle for direct GitHub install', () => {
  const root = JSON.parse(fs.readFileSync(path.join(here, '..', '..', 'package.json'), 'utf8'));
  assert.equal(root.name, pkg.name);
  assert.equal(root.version, pkg.version);
  assert.equal(root.type, 'module');
  assert.equal(root.license, 'MIT');
  assert.equal(pkg.license, 'MIT');
  assert.ok(fs.existsSync(path.join(here, '..', '..', 'LICENSE')));
  assert.ok(!root.files.includes('plugin'), 'root files should not include plugin wholesale');
  assert.ok(!root.files.some(entry => entry.includes('plugin/test')), 'root files should exclude plugin/test');
  assert.equal(root.engines.dsh, pkg.engines.dsh);
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.4 || ^0.4.0-rc.1');
  assert.deepEqual(root.dsh.client, pkg.dsh.client);
  assert.equal(root.dsh.bundle.patch, './plugin/cordis.patch.yml');
  assert.deepEqual(root.exports, {
    '.': './plugin/index.js',
    './client': './plugin/client.js',
    './locale/*.json': './plugin/locale/*.json',
    './icon': './plugin/icon.svg',
  });
  for (const target of ['./plugin/cordis.patch.yml', root.exports['.'], root.exports['./client'], root.exports['./icon'], './plugin/locale/zh.json']) {
    assert.ok(fs.existsSync(path.join(here, '..', '..', target)), target);
  }
});

test('plugin host omits hardcoded local paths and internal error messages from 500 responses', () => {
  assert.doesNotMatch(index, /REAL_VAULT/);
  assert.doesNotMatch(index, /\/mnt\/hdd/);
  assert.match(index, /failure\(res, 500, 'internal', '工作台發生未預期的錯誤。'\);/);
  assert.doesNotMatch(index, /failure\(res, 500, 'internal', error/);
});

test('new vault seeds include the guide, templates and Base files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-life-vault-seeds-'));
  try {
    assert.equal(seedVaultFiles(dir), VAULT_SEED_FILES.length);
    const demo = path.join(here, '..', '..', 'demo-vault');
    for (const relative of VAULT_SEED_FILES) {
      const seeded = fs.readFileSync(path.join(dir, relative));
      const canonical = fs.readFileSync(path.join(demo, relative));
      assert.deepEqual(seeded, canonical, relative + ' should match demo-vault');
    }
    assert.equal(seedVaultFiles(dir), 0);
    fs.writeFileSync(path.join(dir, '00_使用說明.md'), 'custom', 'utf8');
    assert.equal(seedVaultFiles(dir), 0);
    assert.equal(fs.readFileSync(path.join(dir, '00_使用說明.md'), 'utf8'), 'custom');
  } finally {
    removeDirectory(dir);
  }
});
