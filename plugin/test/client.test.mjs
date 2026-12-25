import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientFile = path.resolve(here, '..', 'client.js');

function loadClient() {
  let definition = null;
  const sandbox = {
    window: { __ModuleLoader__: { load(value) { definition = value; } } },
    Intl, Date, Math, String, Number, Object, Array, JSON,
  };
  vm.runInNewContext(fs.readFileSync(clientFile, 'utf8'), sandbox, { filename: clientFile });
  const reactStub = {
    createElement() { return null; }, useCallback(fn) { return fn; }, useEffect() {}, useRef() { return { current: null }; }, useState(value) { return [value, () => {}]; },
  };
  const plugin = definition.factory(name => { if (name === 'react') return reactStub; throw new Error('unexpected require ' + name); });
  return { definition, plugin };
}

test('client bundle registers the main panel and sidebar entry with both locales', () => {
  const { definition, plugin } = loadClient();
  assert.equal(definition.id, '@local/dsh-life-vault');
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale']);
  const dictionaries = new Map();
  const registrations = [];
  const effects = [];
  const ctx = {
    effect(factory, label) { effects.push({ label, dispose: factory() }); },
    locale: {
      register(namespace, dictionary) { dictionaries.set(namespace, dictionary); return () => {}; },
      bind(namespace) { return key => (dictionaries.get(namespace).zh[key] || key); },
    },
    slots: {
      inject(name, callback) { return callback(); },
      register(options, component) { registrations.push({ options, component }); return () => {}; },
    },
  };
  plugin.apply(ctx);
  assert.equal(dictionaries.size, 1);
  const dict = dictionaries.get('lifeVault');
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort());
  assert.equal(dict.zh.locale, 'zh-TW');
  assert.ok(dict.zh.title && dict.en.title);
  assert.ok(dict.zh['page.calendar'] && dict.zh['page.cases'] && dict.zh['page.customers']);
  assert.ok(dict.en['customers.add'] && dict.en['calendar.monthNext']);
  assert.equal(effects.length, 1);
  const main = registrations.find(entry => entry.options.name === 'main');
  assert.ok(main);
  assert.equal(main.options.key, 'life-vault');
  assert.equal(main.options.locale, 'lifeVault');
  assert.equal(typeof main.component, 'function');
  const sidebar = registrations.find(entry => entry.options.name === 'sidebar.panellist');
  assert.ok(sidebar);
  assert.equal(sidebar.options.id, 'life-vault');
  assert.equal(sidebar.options.locale, 'lifeVault');
  assert.equal(sidebar.options.label(), '壽險工作台');
  assert.equal(typeof sidebar.component, 'function');
});

test('client styles use DSH theme tokens and no literal colors', () => {
  const code = fs.readFileSync(clientFile, 'utf8');
  const tokens = new Set();
  for (const match of code.matchAll(/var\((--dsw-[a-z0-9-]+)\)/g)) tokens.add(match[1]);
  assert.ok([...tokens].length > 10);
  assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(code), false);
  assert.match(code, /--dsw-alias-bg-base/);
  assert.match(code, /--dsw-alias-label-primary/);
  assert.match(code, /grid-template-columns: repeat\(7, minmax\(118px, 1fr\)\)/);
  assert.match(code, /overflow-x: auto/);
  assert.match(code, /snapshot\.statusOrder/);
  assert.match(code, /role: 'tablist'/);
  assert.match(code, /lv-month-layout/);
  assert.match(code, /createCustomer/);
});
