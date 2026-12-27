import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(path.join(here, '..', 'index.js'), 'utf8');
const client = fs.readFileSync(path.join(here, '..', 'client.js'), 'utf8');

test('folder picker uses native dialogs on Windows, macOS and Linux', () => {
  assert.match(source, /process\.platform === 'win32'/);
  assert.match(source, /powershell\.exe/);
  assert.match(source, /process\.platform === 'darwin'/);
  assert.match(source, /'\/usr\/bin\/osascript'/);
  assert.match(source, /choose folder with prompt/);
  assert.match(source, /__LV_PICKER_CANCELLED__/);
  assert.match(source, /\['zenity', \['--file-selection', '--directory', '--title=' \+ title\]\]/);
  assert.match(source, /\['kdialog', \['--title', title, '--getexistingdirectory', os\.homedir\(\)\]\]/);
  assert.match(source, /\['yad', \['--file', '--directory', '--title=' \+ title\]\]/);
  assert.match(source, /picker-unavailable/);
  assert.match(source, /picker-failed/);
});

test('folder picker tolerates cancellation and expands tilde paths', () => {
  assert.match(source, /status: 'cancelled'/);
  assert.match(source, /\{ ok: true, path: '' \}/);
  assert.match(source, /function expandHomePath/);
  assert.match(source, /trimmed === '~'/);
  assert.match(source, /trimmed\.startsWith\('~\/'\)/);
  assert.match(source, /const requested = typeof body\.path === 'string' \? expandHomePath\(body\.path\) : '';/);
});

test('client setup ignores an empty picker result and reports picker errors', () => {
  assert.match(client, /if \(result && result\.path\) setFolderPath\(result\.path\);/);
  assert.match(client, /code === 'picker-failed' \|\| code === 'picker-unavailable'/);
});

test('setup path field placeholder explains where to place the files', () => {
  assert.match(client, /"setup\.pathPlaceholder":"選擇想要放置檔案的位置（或直接輸入完整路徑）"/);
  assert.match(client, /"setup\.pathPlaceholder":"Choose where to store the files \(or type a full path\)"/);
  assert.match(client, /id: 'lv-setup-path', ref: inputRef, className: 'lv-input lv-setup-path-input', type: 'text',\s*value: folderPath, placeholder: t\('setup\.pathPlaceholder'\)/);
});
