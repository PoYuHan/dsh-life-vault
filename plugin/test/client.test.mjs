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
    createElement() { return null; }, useCallback(fn) { return fn; }, useEffect() {}, useLayoutEffect() {}, useRef() { return { current: null }; }, useState(value) { return [value, () => {}]; },
  };
  const plugin = definition.factory(name => { if (name === 'react') return reactStub; throw new Error('unexpected require ' + name); });
  return { definition, plugin };
}

function readSource() {
  return fs.readFileSync(clientFile, 'utf8');
}

function readCss() {
  const source = readSource();
  const match = source.match(/const CSS = `([\s\S]*?)`;/);
  assert.ok(match, 'embedded CSS template should exist');
  return match[1];
}

test('client bundle registers the main panel and sidebar entry with both locales', () => {
  const { definition, plugin } = loadClient();
  assert.equal(definition.id, '@local/dsh-life-vault-apple-hig');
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
  const dict = dictionaries.get('lifeVaultAppleHig');
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort());
  assert.equal(dict.zh.locale, 'zh-TW');
  assert.ok(dict.zh.title && dict.en.title);
  assert.ok(dict.zh['page.calendar'] && dict.zh['page.cases'] && dict.zh['page.customers']);
  assert.ok(dict.en['customers.add'] && dict.en['calendar.monthNext']);
  assert.equal(effects.length, 1);
  const main = registrations.find(entry => entry.options.name === 'main');
  assert.ok(main);
  assert.equal(main.options.key, 'life-vault-apple-hig');
  assert.equal(main.options.locale, 'lifeVaultAppleHig');
  assert.equal(typeof main.component, 'function');
  const sidebar = registrations.find(entry => entry.options.name === 'sidebar.panellist');
  assert.ok(sidebar);
  assert.equal(sidebar.options.id, 'life-vault-apple-hig');
  assert.equal(sidebar.options.locale, 'lifeVaultAppleHig');
  assert.equal(sidebar.options.label(), '壽險工作台-apple-hig');
  assert.equal(sidebar.options.order, 11);
  assert.equal(typeof sidebar.component, 'function');
});

test('client styles use DSH theme tokens and no literal colors', () => {
  const source = readSource();
  const tokens = new Set();
  for (const match of source.matchAll(/var\((--dsw-[a-z0-9-]+)\)/g)) tokens.add(match[1]);
  assert.ok(tokens.size > 10);
  assert.equal(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(source), false);
  assert.match(source, /--dsw-alias-bg-base/);
  assert.match(source, /--dsw-alias-label-primary/);
  assert.match(source, /snapshot\.statusOrder/);
  assert.match(source, /role: 'tablist'/);
  assert.match(source, /lv-month-layout/);
  assert.match(source, /createCustomer/);
  const css = readCss();
  assert.match(css, /grid-template-columns: repeat\(7, minmax\(0, 1fr\)\)/);
  assert.doesNotMatch(css, /min-width: 620px|grid-template-columns: repeat\(7, minmax\(118px, 1fr\)\)/);
});

test('HIG tokens keep text readable, touch targets 44px and typography on a ramp', () => {
  const css = readCss();
  assert.match(css, /--lv-touch: 44px/);
  assert.match(css, /min-height: var\(--lv-touch\)/);
  assert.match(css, /--lv-font-body: 0\.9375rem/);
  assert.match(css, /--lv-font-caption: 0\.75rem/);
  assert.match(css, /--lv-font-input: 1rem/);
  assert.match(css, /font-weight: var\(--lv-weight-semibold\)/);
  assert.doesNotMatch(css, /font-weight:\s*(?:550|650)/);
  assert.doesNotMatch(css, /font-size:\s*(?:[0-9]|1[01])px/);
  assert.doesNotMatch(css, /color:\s*var\(--dsw-alias-state-(?:success|warn|error|business)-primary\)/);
  assert.match(css, /--lv-success-text: color-mix/);
  assert.match(css, /--lv-danger-text: color-mix/);
  assert.match(css, /--lv-accent-text: color-mix/);
  assert.match(css, /--lv-warning-text: color-mix/);
  assert.match(css, /--lv-danger-text: color-mix\(in srgb, var\(--dsw-alias-state-error-primary\) 70%/);
  assert.match(css, /\.lv-history-row \{[^}]*grid-template-columns: minmax\(0, 1fr\) auto/);
  assert.match(css, /\.lv-history-action-btn--delete \{[^}]*color: var\(--lv-danger-text\)/);
  assert.match(css, /\.lv-history-confirm-btn \{[^}]*background: var\(--lv-danger-soft\); color: var\(--lv-danger-text\)/);
  assert.match(css, /\.lv-category-rename \{/);
  assert.match(css, /\.lv-category-trigger \{[^}]*min-height: var\(--lv-touch\)/);
  assert.match(css, /\.lv-category-pencil \{[^}]*opacity: 0/);
  assert.match(css, /\.lv-case-number \{[^}]*font-variant-numeric: tabular-nums/);
  assert.match(css, /\.lv-field-hint \{[^}]*color: var\(--lv-text-2\)/);
  assert.match(css, /\.lv-hold-ring \{[^}]*position: absolute/);
  assert.match(css, /\.lv-hold-ring rect \{[^}]*stroke-dasharray: 100/);
  assert.match(css, /\.lv-category-trigger\.is-pressing \.lv-hold-ring rect \{[^}]*animation: lv-hold-ring \.5s linear/);
  assert.match(css, /@keyframes lv-hold-ring/);
  assert.doesNotMatch(css, /lv-hold-progress/);
  assert.match(css, /\.lv-category-trigger \{[^}]*touch-action: manipulation/);
  assert.match(css, /\.lv-category-trigger \{[^}]*user-select: none/);
  assert.match(css, /\.lv-category-trigger:hover \.lv-category-pencil/);
  assert.match(css, /\.lv-dialog-title--case \{[^}]*display: flex/);
  assert.match(css, /\.lv-dialog-title-sep \{[^}]*inline-size: 1px/);
  assert.match(css, /\.lv-combobox-list \{[^}]*position: absolute/);
  assert.match(css, /\.lv-combobox-option \{[^}]*min-height: var\(--lv-touch\)/);
  assert.match(css, /\.lv-status\.lv-tier--a \{[^}]*--lv-success-soft/);
  assert.match(css, /\.lv-status\.lv-tier--b \{[^}]*--lv-accent-soft/);
  assert.match(css, /\.lv-status\.lv-tier--c \{[^}]*--lv-warning-soft/);
  assert.match(css, /\.lv-status\.lv-tier--d \{[^}]*--lv-fill/);
  assert.match(css, /\.lv-tier \{[^}]*min-inline-size: 28px/);
  assert.doesNotMatch(css, /\.lv-category-edit/);
  assert.match(css, /@media \(prefers-contrast: more\)/);
  assert.match(css, /--lv-control-border: var\(--dsw-alias-label-primary\)/);
  assert.match(css, /\.lv-case \{[^}]*border: 1px solid var\(--lv-control-border\)/);
  assert.match(css, /is-today \.lv-day-date \{[^}]*background: var\(--lv-accent-text\); color: var\(--dsw-alias-label-primary-foreground\)/);
  assert.match(css, /--lv-setup-mark|\.lv-setup-mark \{[^}]*background: var\(--lv-accent-text\)/);
  assert.match(css, /\.lv-month \.lv-event \{[^}]*border: 0/);
  assert.doesNotMatch(css, /lv-dialog::before/);
  assert.match(css, /@media \(prefers-reduced-transparency: reduce\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /@media \(hover: hover\)/);
  assert.match(css, /:active/);
  assert.match(css, /env\(safe-area-inset/);
  assert.doesNotMatch(css, /lv-day-fab|opacity: 0; pointer-events: none/);
});

test('navigation, dialogs and forms implement HIG interaction and accessibility', () => {
  const source = readSource();
  assert.match(source, /role: 'tabpanel'/);
  assert.match(source, /'aria-controls': 'lv-main-panel'/);
  assert.match(source, /ArrowLeft/);
  assert.match(source, /aria-selected/);
  assert.match(source, /data-autofocus/);
  assert.match(source, /function useDirtyClose/);
  assert.match(source, /function DiscardConfirm/);
  assert.match(source, /guard\.request\(onClose\)/);
  assert.match(source, /'aria-modal': 'true'/);
  assert.match(source, /setAttribute\('inert'/);
  assert.match(source, /dayDialogDate && !newCaseOpen && !newRoutineOpen && !casePickerOpen/);
  assert.match(source, /onCloseRef/);
  assert.match(source, /prefersReducedMotion/);
  assert.match(source, /role: 'search'/);
  assert.match(source, /type: 'search'/);
  assert.match(source, /aria-describedby/);
  assert.match(source, /aria-invalid/);
  assert.match(source, /type: 'tel'/);
  assert.match(source, /autoComplete: 'tel'/);
  assert.match(source, /data-autofocus': 'true'/);
  assert.match(source, /countText !== ''/);
  assert.match(source, /extraClass\.indexOf\('lv-search-leaving'\) !== -1/);
  assert.match(source, /dialogFocusReturn/);
  assert.match(source, /confirmingRef/);
  assert.match(source, /not\(\[tabindex="-1"\]\)/);
  assert.match(source, /const visualEnd = /);
  assert.match(source, /coarsePointer \? 30 : 21/);
  assert.match(source, /tabIndex: -1, 'aria-invalid': invalid\('days'\)/);
  assert.match(source, /node\.contains\(document\.activeElement\)/);
  assert.match(source, /const toastNodes = toast \? Array\.from/);
  assert.match(source, /historyErrorField/);
  assert.match(source, /short \? null : h\('span', \{ className: 'lv-day-event-time'/);
  assert.match(source, /const toast = document\.querySelector\('\.lv-toast'\)/);
  assert.match(source, /historyErrorId/);
  assert.match(source, /today: returnDayDate \|\| snapshot\.today/);
  assert.match(source, /iconName = event\.done \? 'check'/);
  assert.match(source, /task\.kind === 'routine' \? h\('span', \{ className: 'lv-task-tag', title: task\.category \|\| t\('todos\.uncategorized'\) \}, task\.category \|\| t\('todos\.uncategorized'\)\)/);
  assert.match(source, /function TodosSection\(\{ routines, t, lang, today, onOpen, onHoldRoutine, onCreate, onRenameCategory \}\)/);
  assert.match(source, /'data-category-edit': category/);
  assert.match(source, /className: 'lv-category-trigger'/);
  assert.match(source, /name: 'pencil', size: 14, className: 'lv-category-pencil'/);
  assert.match(source, /pencil: \[\s*\['path'/);
  assert.doesNotMatch(source, /lv-icon-btn lv-category-edit/);
  assert.match(source, /className: 'lv-dialog-title lv-dialog-title--case'/);
  assert.match(source, /h\('span', \{ className: 'lv-dialog-title-sep', 'aria-hidden': 'true' \}\)/);
  assert.match(source, /const heading = caseCardText\(item\);/);
  assert.match(source, /className: 'lv-dialog-title-case'/);
  assert.doesNotMatch(source, /headerEventTitle/);
  assert.match(source, /function caseCardText\(item\)/);
  assert.match(source, /function caseCardSubtitle\(item, customer\)/);
  assert.match(source, /raw\.indexOf\('｜'\) !== -1 && title\.sub/);
  assert.match(source, /className: 'lv-case-name', title: heading\.name/);
  assert.match(source, /heading\.subtitle \? h\('span', \{ className: 'lv-case-sub', title: heading\.subtitle \}/);
  assert.match(source, /searchMatches\(query, \[item\.title, item\.customer, item\.caseNumber, item\.tag\]\)/);
  assert.match(source, /const \[caseNumber, setCaseNumber\] = useState\(''\);/);
  assert.doesNotMatch(source, /suggestedCaseNumber/);
  assert.doesNotMatch(source, /item\.type/);
  assert.doesNotMatch(source, /legacyType/);
  assert.match(source, /caseNumber: cleanCaseNumber/);
  assert.match(source, /setErrorField\('caseNumber'\)/);
  assert.match(source, /'aria-invalid': invalid\('caseNumber'\)/);
  assert.match(source, /cases\.caseNumberLabel/);
  assert.match(source, /cases\.caseNumberHint/);
  assert.match(source, /dialog\.caseNumber/);
  assert.match(source, /className: 'lv-case-number'/);
  assert.match(source, /if \(item\.caseNumber\) detailEntries\.push/);
  assert.doesNotMatch(source, /title\.name/);
  assert.match(source, /function CustomerCombobox\(/);
  assert.match(source, /role: 'combobox'/);
  assert.match(source, /'aria-activedescendant': activeId/);
  assert.match(source, /'aria-controls': open \? listboxId : undefined/);
  assert.match(source, /cases\.customerPlaceholder/);
  assert.match(source, /cases\.customerNoMatches/);
  assert.match(source, /getAttribute\('role'\) === 'combobox' && target\.getAttribute\('aria-expanded'\) === 'true'/);
  assert.doesNotMatch(source, /customers\.map\(item => h\('option', \{ key: item\.id, value: item\.name \}/);
  assert.match(source, /renameRoutineCategory/);
  assert.match(source, /lv-history-event-actions' \+ \(confirming \? ' is-confirming' : ''\)/);
  assert.match(source, /lv-history-action-btn--delete/);
  assert.doesNotMatch(source, /t\('todo\.routine'\)/);
  assert.match(source, /const CATEGORY_HOLD_MS = 500;/);
  assert.match(source, /className: 'lv-hold-ring'/);
  assert.match(source, /pathLength: 100/);
  assert.doesNotMatch(source, /按住 1 秒/);
  assert.match(source, /categoryPressTimerRef/);
  assert.match(source, /onPointerDown: \(event\) => beginCategoryPress\(event, category\)/);
  assert.match(source, /onPointerMove: handleCategoryPressMove/);
  assert.match(source, /onClick: \(event\) => \{ if \(event\.detail === 0\) startRename\(category\); \}/);
  assert.match(source, /event\.key !== 'Enter' && event\.key !== ' '/);
  assert.match(source, /' is-pressing'/);
  assert.match(source, /todos\.renameCategoryHold/);
  assert.match(source, /const CUSTOMER_TIERS = \['A', 'B', 'C', 'D'\]/);
  assert.match(source, /function customerTier\(value\)/);
  assert.match(source, /className: 'lv-status lv-tier lv-tier--' \+ tier\.toLowerCase\(\)/);
  assert.match(source, /t\('customers\.tierLabel'\)/);
  assert.match(source, /CUSTOMER_TIERS\.map\(code => h\('option', \{ key: code, value: code \}, customerTierLabel\(code, t\)\)\)/);
  assert.match(source, /function customerTierLabel\(tier, t\)/);
  assert.match(source, /status: customerTier\(customer \? customer\.status : 'C'\)/);
  assert.match(source, /status: customerTier\(status\)/);
  assert.doesNotMatch(source, /customers\.statusLabel/);
  assert.match(source, /categorySkipBlurRef/);
  assert.match(source, /onBlur: \(\) => \{\s*if \(categorySkipBlurRef\.current\)/);
  assert.match(source, /commitCategoryRename\(false\)/);
  assert.match(source, /commitCategoryRename\(true\)/);
  assert.doesNotMatch(source, /renameCategorySave|renamingCategory|submitCategoryRename/);
});

test('routine editor keeps allDay/repeat toggles where end date was and drops endRecur', () => {
  const source = readSource();
  assert.match(source, /allDay, startTime: allDay \? '' : startTime/);
  assert.doesNotMatch(source, /endRecur/);
  assert.match(source, /todos\.repeatToggle/);
  assert.match(source, /className: 'lv-check-row lv-routine-toggles'/);
  assert.match(source, /lv-routine-toggles[\s\S]{0,700}todos\.repeatToggle/);
  assert.doesNotMatch(source, /todos\.endDateLabel|todos\.endDateHint|todos\.errorEnd/);
  assert.match(source, /h\('datalist'/);
  assert.match(source, /todos\.uncategorized/);
  const categorySelectStart = source.indexOf('function CategorySelect');
  const afterCategory = source.indexOf('\n    function ', categorySelectStart + 10);
  assert.ok(categorySelectStart >= 0 && afterCategory > categorySelectStart);
  assert.doesNotMatch(source.slice(categorySelectStart, afterCategory), /role: 'listbox'/);
});

test('cards support 0.5s long-press options, edit/delete and tier/next-event labels', () => {
  const source = readSource();
  assert.match(source, /const CARD_HOLD_MS = 500;/);
  assert.match(source, /function HoldCard\(/);
  assert.match(source, /onPointerDown: beginHold/);
  assert.match(source, /onPointerMove: moveHold/);
  assert.match(source, /Math\.hypot\(event\.clientX - startRef\.current\.x/);
  assert.match(source, /className: 'lv-hold-card' \+ \(holding \? ' is-holding' : ''\)/);
  assert.match(source, /className: 'lv-hold-ring lv-card-ring'/);
  assert.match(source, /onContextMenu: handleContextMenu/);
  assert.match(source, /event\.key === 'ContextMenu'/);
  assert.match(source, /event\.shiftKey && event\.key === 'F10'/);
  assert.match(source, /\.lv-hold-card\.is-holding \{ animation: lv-card-shake \.1s linear \.07s infinite alternate; \}/);
  assert.match(source, /\.lv-hold-card\.is-holding \.lv-hold-ring \{ opacity: 0; animation: lv-ring-appear 0s linear \.2s forwards; \}/);
  assert.match(source, /\.lv-hold-card\.is-holding \.lv-hold-ring rect \{ animation: lv-hold-ring \.3s linear \.2s forwards; \}/);
  assert.match(source, /@keyframes lv-ring-appear/);
  assert.match(source, /\.lv-routine-card\.lv-hold-card \{ position: relative; \}/);
  assert.match(source, /\.lv-card-menu \{[^}]*background: var\(--lv-bg\)/);
  assert.match(source, /function CardActionMenu\(/);
  assert.match(source, /role: 'menu'/);
  assert.match(source, /role: 'menuitem'/);
  assert.match(source, /onEdit: \(menu\) => \{ if \(menu\.kind === 'case'\) setEditCaseId\(menu\.item\.id\)/);
  assert.match(source, /action: 'deleteCase', id: menu\.item\.id/);
  assert.match(source, /action: 'deleteCustomer', id: menu\.item\.id/);
  assert.match(source, /action: 'deleteRoutine', id: menu\.item\.id/);
  assert.match(source, /else if \(menu\.kind === 'routine'\)/);
  assert.doesNotMatch(source, /openEventMenu|onHoldEvent/);
  assert.doesNotMatch(source, /menu\.deleteEventTitle|notice\.eventDeleted/);
  assert.match(source, /menu\.kind === 'routine' \? 'checklist'/);
  assert.match(source, /function openRoutineMenu\(item, point\)/);
  assert.match(source, /onHoldRoutine: openRoutineMenu/);
  assert.match(source, /h\(HoldCard, \{[\s\S]{0,500}className: 'lv-routine-card'[\s\S]{0,500}onHold: onHoldRoutine && !leaving \? \(point\) => onHoldRoutine\(routine, point\) : undefined/);
  assert.match(source, /else if \(menu\.kind === 'customer'\) \{ setCustomerStartEdit\(true\); setOpenCustomerId\(menu\.item\.id\); \}/);
  assert.match(source, /action: 'updateCaseMeta'/);
  assert.match(source, /function EditCaseDialog\(/);
  assert.match(source, /cases\.editTitle/);
  assert.match(source, /onSave\(\{ id: item\.id, customer, title: cleanTitle, caseNumber: cleanCaseNumber, tag: cleanTag \}\)/);
  assert.doesNotMatch(source, /cases\.statusLabel|cases\.errorStatus|cases\.closedStatusHint|cases\.detailsTitle|cases\.planLabel|cases\.policyLabel|cases\.contactLabel/);
  assert.doesNotMatch(source, /statusChoices|details: \{ 險種: plan/);
  assert.match(source, /h\(HoldCard, \{[\s\S]{0,700}onHold: onHold && !leaving \? \(point\) => onHold\(item, point\) : undefined/);
  assert.match(source, /onHoldCase: openCaseMenu/);
  assert.match(source, /onHoldCustomer: openCustomerMenu/);
  assert.match(source, /function linkedCaseMeta\(item, t, lang\)/);
  assert.match(source, /customers\.nextEvent/);
  assert.match(source, /customers\.closedCase/);
  assert.match(source, /customers\.noNextEvent/);
  assert.doesNotMatch(source, /\(item\.status \|\| '—'\) \+ ' · '/);
  assert.match(source, /"customers\.tierA":"A"/);
  assert.match(source, /"customers\.tierB":"B"/);
  assert.match(source, /"customers\.tierC":"C"/);
  assert.match(source, /"customers\.tierD":"D"/);
  assert.doesNotMatch(source, /最有機會成交|關係最遠|Most likely to close|Distant relationship/);
});

test('cases, customers and routines toggle between compact list views; list rows use an underline hold; todo list is an Apple grouped inset list', () => {
  const source = readSource();
  assert.match(source, /function ViewToggle\(\{ view, onChange, t \}\)/);
  assert.match(source, /view\.listAria/);
  assert.match(source, /view\.cardsAria/);
  assert.match(source, /onClick: \(\) => onChange\(isList \? 'cards' : 'list'\)/);
  assert.match(source, /grid: \[/);
  assert.match(source, /list: \[/);
  assert.equal((source.match(/h\(ViewToggle, \{ view, onChange: setView, t \}\)/g) || []).length, 3);
  assert.equal((source.match(/normalizeSearchText\(query\) \+ '\|' \+ tagFilter \+ '\|' \+ view \+ '\|'/g) || []).length, 1);
  assert.equal((source.match(/normalizeSearchText\(query\) \+ '\|' \+ tagFilters\.join\('\|'\) \+ '\|' \+ view \+ '\|'/g) || []).length, 1);
  assert.equal((source.match(/normalizeSearchText\(query\) \+ '\|' \+ view \+ '\|'/g) || []).length, 1);

  assert.match(source, /function CaseListRow\(\{ item, t, lang, today, onOpen, onHold, className \}\)/);
  assert.match(source, /const titleText = heading\.subtitle \? heading\.name \+ '｜' \+ heading\.subtitle : heading\.name;/);
  assert.match(source, /h\('span', \{ className: 'lv-list-title-row' \},\s*h\('span', \{ className: 'lv-list-title', title: titleText \}, titleText\),\s*tag \? h\('span', \{ className: 'lv-tag-chip', title: tag \}, tag\) : null\)/);
  assert.match(source, /h\('span', \{ className: 'lv-list-sub', title: subText \}, subText\)\)/);
  assert.match(source, /trailing \? h\('span', \{ className: 'lv-list-side' \}, trailing\) : null/);
  assert.match(source, /h\(Icon, \{ name: 'chevronRight', size: 16, className: 'lv-list-chevron' \}\)\);/);
  assert.match(source, /className: \(isList \? 'lv-list-view lv-case-list' : 'lv-case-grid'\)/);

  assert.match(source, /function CustomerListRow\(\{ item, cases, t, lang, today, onOpen, onHold, className \}\)/);
  assert.match(source, /const subText = \[\s*contact,\s*next \? \(t\('case\.next'\)/);
  assert.match(source, /h\('span', \{ className: 'lv-list-side' \}, h\('span', \{ className: 'lv-status lv-tier lv-tier--' \+ tier\.toLowerCase\(\), title: tierLabel \}, tier\)\)/);
  assert.match(source, /className: \(isList \? 'lv-list-view lv-customer-list' : 'lv-customer-grid'\)/);

  assert.match(source, /const renderRoutineRow = \(routine, extraClass, key\) => \{/);
  assert.match(source, /const metaText = \[routineTimeLabel\(routine, t\), routineDateRangeText\(routine, t\), routineRepeatText\(routine, t, lang\)\]\.filter\(Boolean\)\.join\(' · '\)/);
  assert.match(source, /h\('span', \{ className: 'lv-list-main' \},\s*h\('span', \{ className: 'lv-list-title', title: routine\.title \}, routine\.title\),\s*h\('span', \{ className: 'lv-list-sub', title: metaText \}, metaText\)\)/);
  assert.match(source, /className: isList \? 'lv-list-view lv-todo-group-list' : 'lv-todo-routines'/);
  assert.match(source, /h\('span', \{ className: 'lv-routine-icon', 'aria-hidden': 'true' \}, h\(Icon, \{ name: 'checklist', size: 18 \}\)\)/);
  assert.equal((source.match(/holdVariant: 'line'/g) || []).length, 3);
  assert.match(source, /categories\.map\(category => \{/);
  assert.match(source, /className: 'lv-todo-category' \+ \(isList \? ' lv-todo-group' : ''\)/);
  assert.match(source, /className: 'lv-todo-category-head' \+ \(isList \? ' lv-todo-group-head' : ''\)/);
  assert.match(source, /items\.map\(routine => renderRoutine\(routine, hitClass, routine\.id\)\)/);
  assert.match(source, /renderRoutine\(routine, 'lv-search-leaving', 'out-' \+ routine\.id\)/);

  assert.match(source, /className: 'lv-todo-search-wrap' \+ \(isList \? ' lv-todo-groups' : ''\)/);
  assert.doesNotMatch(source, /lv-todo-board|handleBoardKey|todos\.boardAria|boardAria/);

  assert.match(source, /function HoldCard\(\{ onHold, onClick, className, holdRadius = 17, holdVariant = 'ring', children, onKeyDown, \.\.\.rest \}\)/);
  assert.match(source, /const lineHold = holdVariant === 'line';/);
  assert.match(source, /h\('span', \{ className: 'lv-hold-line', 'aria-hidden': 'true' \}, h\('span', \{ className: 'lv-hold-line-fill' \}\)\)/);
  assert.match(source, /\.lv-hold-line \{[^}]*position: absolute; left: var\(--lv-space-4\); right: var\(--lv-space-4\); bottom: 1px; height: 2px/);
  assert.match(source, /\.lv-hold-line-fill \{[^}]*background: var\(--lv-accent\); transform-origin: left center; transform: scaleX\(0\)/);
  assert.match(source, /\.lv-hold-card\.is-holding \.lv-hold-line \{ opacity: 1; \}/);
  assert.match(source, /\.lv-hold-card\.is-holding \.lv-hold-line-fill \{ animation: lv-hold-line \.5s linear forwards; \}/);
  assert.match(source, /@keyframes lv-hold-line \{ from \{ transform: scaleX\(0\); \} to \{ transform: scaleX\(1\); \} \}/);

  assert.match(source, /\.lv-view-toggle \{[^}]*flex: none/);
  assert.match(source, /\.lv-list-view \{[^}]*border-radius: var\(--lv-radius-l\)/);
  assert.match(source, /\.lv-list-row \{[^}]*display: flex; align-items: center/);
  assert.match(source, /\.lv-list-row \{[^}]*min-height: 64px/);
  assert.match(source, /\.lv-list-row \.lv-avatar \{[^}]*width: 36px; height: 36px; border-radius: 50%/);
  assert.match(source, /\.lv-list-row\.lv-hold-card \{ position: relative; \}/);
  assert.match(source, /\.lv-list-title-row \{[^}]*display: flex; align-items: center; flex-wrap: wrap/);
  assert.match(source, /\.lv-list-side \{[^}]*display: flex; align-items: center; flex: none/);
  assert.match(source, /\.lv-list-chevron \{ flex: none; color: var\(--lv-text-3\); \}/);
  assert.match(source, /\.lv-tag-chip \{[^}]*border-radius: 999px/);
  assert.match(source, /\.lv-case-meta-row \{[^}]*display: flex/);
  assert.match(source, /@media \(hover: hover\) \{\s*\.lv-list-row:hover \{ background: var\(--lv-surface-hover\); \}/);
  assert.match(source, /\.lv-todo-groups \{[^}]*display: flex; flex-direction: column; gap: var\(--lv-space-6\); min-width: 0/);
  assert.match(source, /\.lv-todo-group-head \{[^}]*display: flex; align-items: center; justify-content: space-between/);
  assert.match(source, /\.lv-todo-group-head \.lv-todo-category-title \{[^}]*color: var\(--lv-text-2\); font-size: var\(--lv-font-footnote\)/);
  assert.match(source, /\.lv-todo-group-list \{[^}]*border-color: var\(--lv-border\); box-shadow: var\(--lv-shadow-card\)/);
  assert.match(source, /\.lv-todo-group-list \.lv-list-row \{ border-bottom: 0; \}/);
  assert.match(source, /\.lv-todo-group-list \.lv-list-row:not\(:last-child\)::after \{[^}]*left: 64px; right: 0; bottom: 0; height: 1px; background: var\(--lv-divider\)/);
  assert.match(source, /\.lv-routine-icon \{[^}]*width: 36px; height: 36px; border-radius: 50%; background: var\(--lv-accent-soft\); color: var\(--lv-accent-text\)/);
  assert.match(source, /@media \(max-width: 430px\) \{[\s\S]*?\.lv-todo-group-list \.lv-list-row:not\(:last-child\)::after \{ left: 52px; \}/);
  assert.match(source, /@media \(max-width: 430px\) \{[\s\S]*?\.lv-routine-icon \{ width: 32px; height: 32px; \}/);
  assert.doesNotMatch(source, /\.lv-todo-board/);
});

test('cases use a single free-text tag; customers use a multi-tag combobox; both share existing tags', () => {
  const source = readSource();
  assert.match(source, /function TagCombobox\(\{ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag \}\)/);
  assert.match(source, /function TagMultiCombobox\(\{ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag \}\)/);
  assert.match(source, /role: 'combobox'/);
  assert.match(source, /'aria-autocomplete': 'list'/);
  assert.match(source, /'aria-controls': open \? listboxId : undefined/);
  assert.match(source, /const options = matches\.map\(tag => \(\{ kind: 'tag', value: tag \}\)\);/);
  assert.match(source, /if \(typed && !exact\) options\.push\(\{ kind: 'create', value: typed \}\);/);
  assert.match(source, /function handleBlur\(\) \{\s*if \(del\.ref\.current\) return;\s*commitTyped\(\);\s*\}/);
  assert.match(source, /onChange\(nextQuery\)/);
  assert.match(source, /maxLength: 40/);
  assert.match(source, /fill\(t\('tags\.create'\), \{ tag: option\.value \}\)/);
  assert.match(source, /t\('tags\.empty'\)/);
  assert.match(source, /tags\.placeholder/);
  assert.match(source, /tags\.hint/);
  assert.match(source, /tags\.listAria/);
  assert.equal((source.match(/h\(TagCombobox, \{/g) || []).length, 2);
  assert.equal((source.match(/h\(TagMultiCombobox, \{/g) || []).length, 1);

  assert.match(source, /const selected = Array\.isArray\(value\) \? value\.filter\(Boolean\) : \[\];/);
  assert.match(source, /const options = \[\s*\.\.\.selected\.map\(tag => \(\{ kind: 'selected', value: tag \}\)\),\s*\.\.\.matching\.map\(tag => \(\{ kind: 'tag', value: tag \}\)\),\s*\];/);
  assert.match(source, /if \(typed && !allTags\.includes\(typed\)\) options\.push\(\{ kind: 'create', value: typed \}\);/);
  assert.match(source, /\.lv-multi-tags \{[^}]*display: flex; flex-wrap: wrap/);
  assert.match(source, /\.lv-tag-selected \{[^}]*border-radius: 999px/);
  assert.match(source, /\.lv-tag-remove \{[^}]*width: 32px; height: 32px/);
  assert.match(source, /h\('label', \{ className: 'lv-field-label', htmlFor: inputId \}, t\('tags\.label'\)\),\s*selected\.length \? h\('div', \{ className: 'lv-multi-tags' \}/);
  assert.match(source, /onClick: \(\) => removeTag\(tag\)/);
  assert.match(source, /onBlur: handleBlur, onChange: handleChange, onKeyDown: handleKeyDown/);
  assert.match(source, /function handleBlur\(\) \{/);
  assert.match(source, /event\.key === 'Backspace' && !query && selected\.length/);
  assert.match(source, /tags\.multiHint/);
  assert.match(source, /tags\.multiPlaceholder/);
  assert.match(source, /tags\.remove/);

  assert.match(source, /function NewCaseDialog\(\{ customers, tagOptions, t, lang, today, onClose, onSave, onBack, onGoCustomers, onDeleteTag \}\)/);
  assert.match(source, /const \[tag, setTag\] = useState\(''\);/);
  assert.match(source, /const cleanTag = tag\.trim\(\)\.replace\(\/\\s\+\/g, ' '\);/);
  assert.match(source, /tag: cleanTag, title: cleanTitle/);
  assert.match(source, /result\.code === 'tag-too-long'\) setErrorField\('tag'\)/);
  assert.match(source, /inputId: 'lv-new-case-tag'/);
  assert.match(source, /function EditCaseDialog\(\{ item, customers, tagOptions, t, lang, onClose, onSave, onDeleteTag \}\)/);
  assert.match(source, /const initialTag = item\.tag \|\| '';/);
  assert.match(source, /inputId: 'lv-edit-case-tag'/);
  assert.match(source, /inputId: 'lv-customer-tag'/);
  assert.match(source, /const tagOptions = Array\.from\(new Set\(\[\s*\.\.\.cases\.map\(item => String\(item\.tag \|\| ''\)\.trim\(\)\),\s*\.\.\.customers\.flatMap\(item => customerTags\(item\)\),\s*\]\.filter\(Boolean\)\)\)\.sort/);
  assert.match(source, /newCaseOpen \? h\(NewCaseDialog, \{\s*key: 'new-case', customers, tagOptions,/);
  assert.match(source, /editCase \? h\(EditCaseDialog, \{\s*key: editCase\.id, item: editCase, customers, tagOptions,/);
  assert.match(source, /tagOptions, startEditing: customerStartEdit/);
  assert.match(source, /newCustomerOpen \? h\(CustomerDialog, \{\s*key: 'new-customer', customer: null, linkedCases: \[\], tagOptions,/);

  assert.match(source, /function customerTags\(customer\) \{/);
  assert.match(source, /tags: customerTags\(customer\),/);
  assert.match(source, /const \[tags, setTags\] = useState\(initial\.tags\);/);
  assert.match(source, /tags\.join\('\\u0001'\) !== initial\.tags\.join\('\\u0001'\)/);
  assert.match(source, /tags: tags\.map\(tag => tag\.trim\(\)\)\.filter\(Boolean\), notes/);
  assert.match(source, /tags\.length \? h\('span', \{ className: 'lv-case-meta-row lv-tag-chips' \}, tags\.map\(tag => h\('span', \{ key: tag, className: 'lv-tag-chip', title: tag \}, tag\)\)\) : null/);
  assert.match(source, /tags\.length \? h\('span', \{ className: 'lv-tag-chips' \}, tags\.map\(tag => h\('span', \{ key: tag, className: 'lv-tag-chip', title: tag \}, tag\)\)\) : null/);
  assert.match(source, /tags\.length \? ' · ' \+ t\('tags\.label'\) \+ ' ' \+ tags\.join\('、'\) : ''/);
  assert.match(source, /tag \? h\('span', \{ className: 'lv-tag-chip', title: tag \}, tag\) : null/);
  assert.match(source, /tag \? h\('span', \{ className: 'lv-tag-chip', title: tag \}, tag\) : null,\s*caseNumber \? h\('span', \{ className: 'lv-case-number'/);
  assert.match(source, /if \(item\.tag\) detailEntries\.push\(\{ label: t\('tags\.label'\), value: item\.tag \}\);/);
  assert.match(source, /searchMatches\(query, \[item\.title, item\.customer, item\.caseNumber, item\.tag\]\)/);
  assert.match(source, /searchMatches\(query, \[item\.name, item\.phone, item\.email, \.\.\.customerTags\(item\)\]\)/);
  assert.match(source, /\.lv-tag-chips \{[^}]*display: inline-flex/);
  assert.match(source, /\.lv-case-meta-row \.lv-case-number \{ margin-top: 0; flex: none; \}/);
  assert.match(source, /"tags\.label":"標籤"/);
  assert.match(source, /"tags\.label":"Tag"/);
  assert.match(source, /"tags\.create":"建立新標籤「\{tag\}」"/);
  assert.match(source, /"tags\.multiHint"/);
  assert.match(source, /"tags\.remove":"移除標籤「\{tag\}」"/);
});

test('customer view hides phone/email, puts add-visit in the visits header, and keeps visits above linked cases', () => {
  const source = readSource();
  assert.match(source, /function CustomerDialog\(\{ customer, linkedCases, tagOptions, t, lang, today, startEditing, onClose, onSave, onAddVisit, onUpdateVisit, onDeleteVisit, onOpenCase, onDeleteTag \}\)/);
  assert.match(source, /const \[mode, setMode\] = useState\(editing \? \(startEditing \? 'edit' : 'view'\) : 'edit'\);/);
  assert.match(source, /const editDirty = name !== initial\.name/);
  assert.match(source, /const visitDirty = mode === 'visit' && \(visitDate !== visitInitial\.date \|\| visitTitle !== visitInitial\.title \|\| visitNote !== visitInitial\.note\);/);
  assert.match(source, /const dirty = mode === 'edit' \? editDirty : \(mode === 'visit' \? visitDirty : false\);/);
  assert.match(source, /const \[visitDate, setVisitDate\] = useState\(today\);/);
  assert.match(source, /const \[visitTitle, setVisitTitle\] = useState\(''\);/);
  assert.match(source, /const \[visitNote, setVisitNote\] = useState\(''\);/);
  assert.match(source, /function submitVisit\(event\) \{/);
  assert.match(source, /const payload = \{ id: customer\.id, date: visitDate, title: cleanTitle, note: visitNote \};/);
  assert.match(source, /try \{ result = editingVisitId \? await onUpdateVisit\(Object\.assign\(\{ visitId: editingVisitId \}, payload\)\) : await onAddVisit\(payload\); \}/);
  assert.match(source, /async function addCustomerVisit\(payload\) \{/);
  assert.match(source, /Object\.assign\(\{ action: 'addCustomerVisit' \}, payload\)/);
  assert.match(source, /setNotice\(\{ kind: 'success', text: t\('notice\.visitAdded'\), nonce: Date\.now\(\) \}\)/);
  assert.match(source, /async function updateCustomerVisit\(payload\) \{/);
  assert.match(source, /Object\.assign\(\{ action: 'updateCustomerVisit' \}, payload\)/);
  assert.match(source, /setNotice\(\{ kind: 'success', text: t\('notice\.visitUpdated'\), nonce: Date\.now\(\) \}\)/);
  assert.match(source, /async function deleteCustomerVisit\(payload\) \{/);
  assert.match(source, /Object\.assign\(\{ action: 'deleteCustomerVisit' \}, payload\)/);
  assert.match(source, /setNotice\(\{ kind: 'success', text: t\('notice\.visitDeleted'\), nonce: Date\.now\(\) \}\)/);

  assert.doesNotMatch(source, /function openEdit\(\)/);
  assert.doesNotMatch(source, /customers\.editAction/);
  assert.doesNotMatch(source, /onClick: openEdit/);
  assert.doesNotMatch(source, /viewActions/);
  assert.doesNotMatch(source, /lv-customer-actions/);
  assert.match(source, /else if \(menu\.kind === 'customer'\) \{ setCustomerStartEdit\(true\); setOpenCustomerId\(menu\.item\.id\); \}/);
  assert.match(source, /function openVisit\(\) \{\s*setEditingVisitId\(null\);\s*setConfirmDeleteVisitId\(null\);\s*resetVisit\(\);\s*setMode\('visit'\);/);
  assert.match(source, /function openVisitEdit\(visit\) \{/);
  assert.match(source, /resetVisit\(\{ date: visit\.date \|\| today, title: visit\.title \|\| '', note: \(visit\.bullets \|\| \[\]\)\.join\('\\n'\) \}\);/);
  assert.match(source, /function startDeleteVisit\(visit\) \{/);
  assert.match(source, /async function submitDeleteVisit\(visitId\) \{/);
  assert.match(source, /await onDeleteVisit\(\{ id: customer\.id, visitId \}\)/);
  assert.match(source, /function cancelEdit\(\) \{\s*guard\.request\(\(\) => \{\s*if \(editing\) \{ resetForm\(\); setMode\('view'\); \} else onClose\(\);/);
  assert.match(source, /function cancelVisit\(\) \{\s*guard\.request\(\(\) => \{ resetVisit\(\); setEditingVisitId\(null\); setMode\('view'\); \}\);/);
  assert.match(source, /function handleBack\(\) \{/);

  assert.match(source, /h\('div', \{ key, className: 'lv-detail' \+ \(extraClass \? ' ' \+ extraClass : ''\) \},\s*h\('dt', null, label\),\s*h\('dd', null, value\)\)/);
  assert.match(source, /className: 'lv-details-grid lv-customer-details'/);
  assert.doesNotMatch(source, /detailCell\('phone'/);
  assert.doesNotMatch(source, /detailCell\('email'/);
  assert.match(source, /detailCell\('tag', t\('tags\.label'\), viewTags\.length \? h\('span', \{ className: 'lv-tag-chips' \}, viewTags\.map\(tag => h\('span', \{ key: tag, className: 'lv-tag-chip', title: tag \}, tag\)\)\) : '—'\)/);
  assert.match(source, /const viewTags = customerTags\(customer\);/);
  assert.match(source, /detailCell\('notes', t\('customers\.notesLabel'\), customer\.notes \|\| '—', 'lv-detail--wide lv-detail--notes'\)/);
  assert.match(source, /t\('customers\.infoTitle'\)/);
  assert.match(source, /className: 'lv-history-section lv-visit-section'/);
  assert.match(source, /h\('ol', \{ className: 'lv-history-list' \}, visits\.map\(\(visit, index\) => \{/);
  assert.match(source, /h\('div', \{ className: 'lv-history-date' \},\s*h\('strong', null, date \? monthDay\(date, lang\) : '—'\),\s*h\('span', null, date \? weekdayShort\(date, lang\) : ''\)\)/);
  assert.match(source, /h\('div', \{ className: 'lv-history-main' \},\s*h\('div', \{ className: 'lv-history-row' \},\s*h\('div', \{ className: 'lv-history-main-head' \},\s*h\('h4', \{ className: 'lv-history-title' \}, visit\.title \|\| t\('dialog\.historyTitle'\)\)\)/);
  assert.match(source, /h\('li', \{ key, className: 'lv-history-item lv-visit-item' \},/);
  assert.match(source, /h\('div', \{ className: 'lv-visit-body' \}, visit\.bullets\.map\(\(bullet, bulletIndex\) => h\('p', \{ key: bulletIndex, className: 'lv-visit-line' \}, bullet\)\)\)/);
  assert.match(source, /h\('button', \{ key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: deletingVisit, onClick: \(\) => guard\.request\(\(\) => openVisitEdit\(visit\)\) \},\s*h\(Icon, \{ name: 'pencil', size: 13 \}\), t\('dialog\.actionEdit'\)\)/);
  assert.match(source, /h\('button', \{ key: 'delete', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--delete', disabled: deletingVisit, onClick: \(\) => startDeleteVisit\(visit\) \},\s*h\(Icon, \{ name: 'trash', size: 13 \}\), t\('menu\.delete'\)\)/);
  const visitsStart = source.indexOf('const visitsNode =');
  const visitsEnd = source.indexOf('const orderedLinked', visitsStart);
  const visitsSrc = visitsStart >= 0 && visitsEnd > visitsStart ? source.slice(visitsStart, visitsEnd) : '';
  assert.match(visitsSrc, /lv-history-item lv-visit-item/);
  assert.match(visitsSrc, /lv-history-main/);
  assert.match(visitsSrc, /lv-history-title/);
  assert.doesNotMatch(visitsSrc, /lv-history-bullets/);
  assert.doesNotMatch(visitsSrc, /lv-visit-date|lv-visit-title|lv-visit-record|lv-visit-list/);
  assert.match(source, /h\('div', \{ className: 'lv-visit-head' \},\s*h\('h3', \{ className: 'lv-mini-title', id: 'lv-customer-visits-title' \}, h\(Icon, \{ name: 'clock', size: 14 \}\), t\('customers\.visitsTitle'\)/);
  assert.match(source, /h\('button', \{ type: 'button', className: 'lv-btn-primary lv-visit-add', onClick: openVisit \},\s*h\(Icon, \{ name: 'plus', size: 16 \}\), t\('customers\.addVisit'\)\)\)/);
  assert.match(source, /t\('customers\.visitsEmpty'\)/);
  assert.match(source, /else \{\s*body = h\('div', \{ className: 'lv-dialog-body' \},\s*guard\.confirming \? h\(DiscardConfirm, \{ t, guard \}\) : null,\s*info,\s*visitsNode,\s*linked,\s*sourceNote\);/);
  assert.match(source, /if \(mode === 'edit'\) \{\s*body = h\('div', \{ className: 'lv-dialog-body' \},\s*guard\.confirming \? h\(DiscardConfirm, \{ t, guard \}\) : null,\s*form,\s*sourceNote\);/);
  assert.match(source, /const backNode = \(mode === 'visit' \|\| \(mode === 'edit' && editing\)\)/);

  assert.match(source, /onOpen: \(id\) => \{ setCustomerStartEdit\(false\); setOpenCustomerId\(id\); \}/);
  assert.match(source, /key: openCustomer\.id \+ \(customerStartEdit \? ':edit' : ':view'\)/);
  assert.match(source, /tagOptions, startEditing: customerStartEdit, t, lang, today: snapshot\.today,/);
  assert.match(source, /onClose: closeCustomer, onSave: saveCustomer, onAddVisit: addCustomerVisit, onUpdateVisit: updateCustomerVisit, onDeleteVisit: deleteCustomerVisit, onOpenCase: showCase, onDeleteTag: deleteTag/);
  assert.match(source, /h\('button', \{ type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t\('dialog\.close'\)/);

  assert.match(source, /\.lv-visit-head \{[^}]*display: flex; align-items: center; justify-content: space-between/);
  assert.match(source, /\.lv-visit-head \.lv-mini-title \{ margin: 0; \}/);
  assert.match(source, /\.lv-visit-add \{ flex: none; \}/);
  assert.match(source, /\.lv-visit-section \{ min-width: 0; \}/);
  assert.match(source, /\.lv-visit-body \{[^}]*display: flex; flex-direction: column/);
  assert.match(source, /\.lv-visit-line \{[^}]*color: var\(--lv-text-2\)/);
  assert.match(source, /\.lv-detail--wide \{ grid-column: 1 \/ -1; \}/);
  assert.match(source, /\.lv-detail--notes dd \{ white-space: pre-wrap; overflow-wrap: anywhere; \}/);
  assert.match(source, /"customers\.viewHint":"檢視客戶資訊、拜訪紀錄與關聯案件；要修改請長按客戶卡片或清單列，選「修改」。"/);
  assert.match(source, /"customers\.addVisit":"新增拜訪紀錄"/);
  assert.match(source, /"customers\.addVisit":"Add visit record"/);
  assert.match(source, /"customers\.visitsTitle":"拜訪紀錄"/);
  assert.match(source, /"customers\.visitsTitle":"Visit records"/);
  assert.match(source, /"notice\.visitAdded":"已新增拜訪紀錄"/);
});

test('tag filters: cases single-select; customers multi-select with selected tags pinned above unselected', () => {
  const source = readSource();
  assert.match(source, /function TagFilter\(\{ tags, selected, onChange, counts, multi, t, inputId, onDeleteTag \}\)/);
  assert.match(source, /'aria-haspopup': 'listbox'/);
  assert.match(source, /'aria-expanded': open \? 'true' : 'false'/);
  assert.match(source, /'aria-activedescendant': activeId/);
  assert.match(source, /'aria-multiselectable': multi \? 'true' : undefined/);
  assert.match(source, /const ordered = \[\.\.\.selectedList, \.\.\.allTags\.filter\(tag => !selectedList\.includes\(tag\)\)\];/);
  assert.match(source, /const options = \[\{ kind: 'all', value: '' \}, \.\.\.ordered\.map\(tag => \(\{ kind: 'tag', value: tag, count: Number\(countsMap\[tag\] \|\| 0\) \}\)\)\];/);
  assert.match(source, /if \(multi\) \{\s*const exists = selectedList\.includes\(option\.value\);\s*const next = exists \? selectedList\.filter\(tag => tag !== option\.value\) : \[\.\.\.selectedList, option\.value\];\s*onChange\(next\);/);
  assert.match(source, /onChange\(selectedList\[0\] === option\.value \? \[\] : \[option\.value\]\);/);
  assert.match(source, /onClick: \(\) => \{ if \(open\) closeMenu\(\); else openMenu\(\); \}/);
  assert.match(source, /setActive\(selectedList\.length \? 1 : 0\);/);
  assert.match(source, /filter\.buttonAria/);
  assert.match(source, /filter\.noTags/);
  assert.match(source, /filter\.multiHint/);
  assert.match(source, /filter\.singleHint/);
  assert.match(source, /filter\.empty/);
  assert.match(source, /filter\.results/);

  assert.match(source, /const \[tagFilter, setTagFilter\] = useState\(''\);/);
  assert.match(source, /const tagBase = tagActive \? ordered\.filter\(item => String\(item\.tag \|\| ''\)\.trim\(\) === tagFilter\) : ordered;/);
  assert.match(source, /h\(TagFilter, \{ tags: availableTags, selected: tagFilter \? \[tagFilter\] : \[\], onChange: \(next\) => setTagFilter\(next\[0\] \|\| ''\), counts: tagCounts, multi: false, t, inputId: 'lv-case-tag-filter', onDeleteTag \}\)/);
  assert.match(source, /const \[tagFilters, setTagFilters\] = useState\(\[\]\);/);
  assert.match(source, /customers\.forEach\(item => customerTags\(item\)\.forEach\(tag => \{ tagCounts\[tag\] = \(tagCounts\[tag\] \|\| 0\) \+ 1; \}\)\);/);
  assert.match(source, /const tagBase = tagActive \? ordered\.filter\(item => \{ const tags = customerTags\(item\); return tagFilters\.some\(tag => tags\.includes\(tag\)\); \}\) : ordered;/);
  assert.match(source, /h\(TagFilter, \{ tags: availableTags, selected: tagFilters, onChange: setTagFilters, counts: tagCounts, multi: true, t, inputId: 'lv-customer-tag-filter', onDeleteTag \}\)/);
  assert.match(source, /tagActive \? fill\(t\('filter\.results'\), \{ n: visible\.length \}\) : ''/);
  assert.match(source, /hint: tagActive \? t\('filter\.emptyHint'\) : \(searching \? null : t\('cases\.emptyHint'\)\)/);
  assert.match(source, /hint: tagActive \? t\('filter\.emptyHint'\) : \(searching \? null : t\('customers\.emptyHint'\)\)/);

  assert.match(source, /\.lv-tag-filter \{[^}]*position: relative/);
  assert.match(source, /\.lv-tag-filter\.has-selection \.lv-tag-filter-btn \{[^}]*border-color: var\(--lv-accent-border\); background: var\(--lv-accent-soft\)/);
  assert.match(source, /\.lv-tag-filter-panel \{[^}]*position: absolute; z-index: 40; top: calc\(100% \+ 4px\); right: 0; width: 264px/);
  assert.match(source, /\.lv-tag-filter-option \{[^}]*min-height: var\(--lv-touch\)/);
  assert.match(source, /\.lv-tag-filter-option\.is-selected \.lv-tag-filter-option-name \{[^}]*font-weight: var\(--lv-weight-semibold\)/);
  assert.match(source, /@media \(max-width: 560px\) \{ \.lv-tag-filter-panel \{ right: auto; left: 0; \} \}/);
  assert.match(source, /"filter\.label":"標籤篩選"/);
  assert.match(source, /"filter\.all":"全部標籤"/);
  assert.match(source, /"filter\.all":"All tags"/);
  assert.match(source, /"filter\.multiHint":"可多選；符合任一已選標籤；垃圾桶可刪除標籤（會先確認）"/);
  assert.match(source, /"filter\.singleHint":"單選；垃圾桶可刪除標籤（會先確認）"/);
  assert.match(source, /"filter\.empty":"沒有符合所選標籤的項目"/);
  assert.match(source, /"filter\.noTags":"還沒有標籤可篩選"/);
});
test('case cards and linked cases list closed cases last; open cases sort by nearest schedule to today', () => {
  const source = readSource();
  assert.match(source, /function caseNextSchedule\(item\) \{/);
  assert.match(source, /const next = events\s*\.filter\(event => !event\.completed && event\.due && isValidDate\(event\.due\)\)/);
  assert.match(source, /return next \? \{ date: next\.due, time: next\.startTime \|\| '' \} : null;/);
  assert.match(source, /function compareCaseSchedule\(a, b, today, scheduleOf\) \{/);
  assert.match(source, /const aClosed = isClosed\(a\);\s*const bClosed = isClosed\(b\);\s*if \(aClosed !== bClosed\) return aClosed \? 1 : -1;\s*if \(aClosed\) return caseTitleCompare\(a, b\);/);
  assert.match(source, /const aDist = Math\.abs\(diffDays\(today, aNext\.date\)\);/);
  assert.match(source, /const bDist = Math\.abs\(diffDays\(today, bNext\.date\)\);/);
  assert.match(source, /if \(aDist !== bDist\) return aDist - bDist;/);
  assert.match(source, /if \(aNext\.date !== bNext\.date\) return aNext\.date\.localeCompare\(bNext\.date\);/);
  assert.match(source, /function sortCasesByProximity\(cases, today\) \{\s*return cases\.slice\(\)\.sort\(\(a, b\) => compareCaseSchedule\(a, b, today, caseNextSchedule\)\);/);
  assert.match(source, /function linkedCaseMeta\(item, t, lang\) \{\s*if \(isClosed\(item\)\) return t\('customers\.closedCase'\);\s*const next = caseNextSchedule\(item\);/);
  assert.match(source, /function CasesSection\(\{ cases, statusOrder, t, lang, today, onOpenCase, onHoldCase, onCreate, onDeleteTag \}\) \{\s*const ordered = sortCasesByProximity\(cases, today\);/);
  assert.match(source, /const ordered = sortCasesByProximity\(cases \|\| \[\], today\);/);
  assert.match(source, /const orderedLinked = sortCasesByProximity\(linkedCases \|\| \[\], today\);/);
  assert.match(source, /h\('span', \{ className: 'lv-count-badge' \}, orderedLinked\.length\)/);
  assert.match(source, /orderedLinked\.length\s*\? h\('ul', \{ className: 'lv-linked-cases' \}, orderedLinked\.map\(item => h\('li', \{ key: item\.id \},/);
  assert.doesNotMatch(source, /sortCasesByStatus/);
  assert.match(source, /const ordered = sortCasesByProximity\(cases, today\);/);
});
test('progress records expose only edit/delete; visits can be edited and deleted; completion controls removed', () => {
  const source = readSource();
  assert.doesNotMatch(source, /dialog\.actionComplete['"]|dialog\.actionUncomplete|dialog\.confirmComplete|dialog\.completeError|dialog\.uncompleteError|dialog\.actionCompleting|notice\.stepCompleted/);
  assert.doesNotMatch(source, /completeCaseStep|uncompleteCaseStep|toggleHistoryRecord|onCompleteCase|onUncompleteCase|onToggleHistoryRecord/);
  assert.doesNotMatch(source, /lv-history-action-btn--status|lv-history-action-btn--done|lv-history-action-btn--undo|lv-history-done-check/);
  assert.match(source, /function CaseDialog\(\{ item, occurrenceId, customer, t, lang, today, calendarDates, onClose, onSave, onSaveHistoryRecord, onDeleteCaseEvent, onDeleteHistoryRecord, onCloseCase, onReopenCase,/);
  assert.match(source, /function startDeleteRecord\(key\) \{/);
  assert.match(source, /setConfirmDeleteId\(key\);\s*setHistoryError\(''\);/);
  assert.match(source, /async function submitDeleteEvent\(eventId\) \{/);
  assert.match(source, /await onDeleteCaseEvent\(eventId\)/);
  assert.match(source, /async function submitDeleteHistory\(recordId\) \{/);
  assert.match(source, /await onDeleteHistoryRecord\(recordId\)/);
  assert.match(source, /const confirming = confirmDeleteId === 'event:' \+ caseEvent\.id;/);
  assert.match(source, /const confirming = confirmDeleteId === 'history:' \+ record\.id;/);
  assert.match(source, /const actions = closed \? \[\] : confirming/);
  assert.match(source, /onClick: \(\) => submitDeleteEvent\(caseEvent\.id\)/);
  assert.match(source, /onClick: \(\) => submitDeleteHistory\(record\.id\)/);
  assert.match(source, /t\('dialog\.confirmDeleteRecord'\)/);
  assert.match(source, /h\(Icon, \{ name: 'trash', size: 13 \}\), t\('menu\.delete'\)/);
  assert.match(source, /setHistoryError\(fill\(t\('dialog\.deleteError'\)/);
  assert.match(source, /async function deleteCaseEvent\(eventId\) \{/);
  assert.match(source, /action: 'deleteCaseEvent', id: openCaseId, eventId/);
  assert.match(source, /async function deleteHistoryRecord\(recordId\) \{/);
  assert.match(source, /action: 'deleteHistoryRecord', id: openCaseId, recordId/);
  assert.match(source, /onDeleteCaseEvent: deleteCaseEvent, onDeleteHistoryRecord: deleteHistoryRecord/);
  assert.match(source, /trash: \[/);
  assert.match(source, /\.lv-history-action-btn--delete \{[^}]*border-color: var\(--lv-danger-border\); color: var\(--lv-danger-text\)/);
  assert.match(source, /\.lv-history-confirm-btn \{[^}]*background: var\(--lv-danger-soft\); color: var\(--lv-danger-text\)/);

  assert.match(source, /const \[visitInitial, setVisitInitial\] = useState\(\{ date: today, title: '', note: '' \}\);/);
  assert.match(source, /const \[editingVisitId, setEditingVisitId\] = useState\(null\);/);
  assert.match(source, /const \[confirmDeleteVisitId, setConfirmDeleteVisitId\] = useState\(null\);/);
  assert.match(source, /const \[deletingVisit, setDeletingVisit\] = useState\(false\);/);
  assert.match(source, /const \[visitActionError, setVisitActionError\] = useState\(''\);/);
  assert.match(source, /function resetVisit\(next\) \{/);
  assert.match(source, /const base = next \|\| \{ date: today, title: '', note: '' \};/);
  assert.match(source, /function openVisitEdit\(visit\) \{/);
  assert.match(source, /setEditingVisitId\(visit\.id\);\s*setConfirmDeleteVisitId\(null\);\s*resetVisit\(\{ date: visit\.date \|\| today, title: visit\.title \|\| '', note: \(visit\.bullets \|\| \[\]\)\.join\('\\n'\) \}\);/);
  assert.match(source, /function startDeleteVisit\(visit\) \{/);
  assert.match(source, /setConfirmDeleteVisitId\(visit\.id\);\s*\}/);
  assert.match(source, /async function submitDeleteVisit\(visitId\) \{/);
  assert.match(source, /const payload = \{ id: customer\.id, date: visitDate, title: cleanTitle, note: visitNote \};/);
  assert.match(source, /editingVisitId \? await onUpdateVisit\(Object\.assign\(\{ visitId: editingVisitId \}, payload\)\) : await onAddVisit\(payload\)/);
  assert.match(source, /setEditingVisitId\(null\);\s*setMode\('view'\);/);
  assert.match(source, /editingVisit \? t\('customers\.visitUpdate'\) : t\('customers\.visitSave'\)/);
  assert.match(source, /title = editingVisit \? t\('customers\.visitEditTitle'\) : t\('customers\.visitCreateTitle'\);/);
  assert.match(source, /fill\(t\('customers\.visitEditDesc'\), \{ name: customer \? customer\.name : '' \}\)/);
  assert.match(source, /const actions = confirming\s*\? \[\s*h\('span', \{ key: 'confirm-text', className: 'lv-history-confirm-text' \}, t\('customers\.confirmDeleteVisit'\)\)/);
  assert.match(source, /t\('customers\.visitDeleteError'\)/);
  assert.match(source, /async function updateCustomerVisit\(payload\) \{/);
  assert.match(source, /action: 'updateCustomerVisit'/);
  assert.match(source, /function visitFailure\(error\) \{/);
  assert.match(source, /error\.code === 'visit-not-found'\) return \{ ok: false, error: t\('customers\.visitNotFound'\)/);
  assert.match(source, /async function deleteCustomerVisit\(payload\) \{/);
  assert.match(source, /action: 'deleteCustomerVisit'/);
  assert.match(source, /onAddVisit: addCustomerVisit, onUpdateVisit: updateCustomerVisit, onDeleteVisit: deleteCustomerVisit/);
  assert.match(source, /h\(Icon, \{ name: 'pencil', size: 13 \}\), t\('dialog\.actionEdit'\)\)/);
  assert.match(source, /"customers\.visitEditTitle":"修改拜訪紀錄"/);
  assert.match(source, /"customers\.confirmDeleteVisit":"確定刪除這筆拜訪紀錄？"/);
  assert.match(source, /"customers\.visitDeleteError":"無法刪除拜訪紀錄：\{message\}"/);
  assert.match(source, /"notice\.visitUpdated":"已更新拜訪紀錄"/);
  assert.match(source, /"notice\.visitDeleted":"已刪除拜訪紀錄"/);
  assert.match(source, /"dialog\.confirmDeleteRecord":"確定刪除這筆進度紀錄？"/);
  assert.match(source, /"dialog\.deleteError":"刪除失敗：\{message\}"/);
});
test('progress details are plain text lines; saving an edited event closes the form and returns to the detail view', () => {
  const source = readSource();
  assert.match(source, /notes\.length \? h\('div', \{ className: 'lv-history-body' \}, notes\.map\(\(line, index\) => h\('p', \{ key: index, className: 'lv-history-line' \}, line\)\)\) : null\)\);/);
  assert.match(source, /record\.bullets\.length \? h\('div', \{ className: 'lv-history-body' \}, record\.bullets\.map\(\(bullet, bulletIndex\) => h\('p', \{ key: bulletIndex, className: 'lv-history-line' \}, bullet\)\)\) : null\)\);/);
  assert.doesNotMatch(source, /lv-history-bullets/);
  assert.match(source, /\.lv-history-body \{[^}]*display: flex; flex-direction: column; gap: 2px/);
  assert.match(source, /\.lv-history-line \{[^}]*color: var\(--lv-text-2\); font-size: var\(--lv-font-callout\)/);
  assert.match(source, /if \(result && result\.ok\) \{\s*setSaved\(true\);\s*setFormDirty\(false\);\s*if \(formMode === 'add'\) \{\s*if \(onAddSaved\) \{ onAddSaved\(\); return; \}\s*setNote\(''\); setNext\(''\); setDue\(today\);\s*\} else \{\s*setFormMode\('none'\);\s*setEditingEventId\(null\);\s*setError\(''\);\s*setErrorField\(''\);\s*setNote\(note\); setNext\(cleanNext\);\s*\}/);
  assert.match(source, /setEditingEventId\(source && source\.id \? source\.id : null\);\s*setHistoryEditId\(null\);\s*setConfirmDeleteId\(null\);/);
  assert.match(source, /setFormMode\('edit'\);/);
  assert.match(source, /if \(result && result\.ok\) \{\s*setHistoryEditId\(null\);\s*setHistoryDirty\(false\);\s*\}/);
});
test('month calendar leads chips with customer name, shows title when space allows, and uses compact Apple-style cells', () => {
  const source = readSource();
  assert.match(source, /const shown = dueEvents\.slice\(0, 3\);/);
  assert.match(source, /const hiddenEvents = dueEvents\.slice\(shown\.length\);/);
  assert.match(source, /const hiddenSummary = hiddenEvents\.map\(entry => customerName\(entry\.item\) \+ \(entry\.event\.next && entry\.event\.next !== '—' \? ' · ' \+ entry\.event\.next : ''\)\)\.join\(' \/ '\);/);
  assert.match(source, /const nextLabel = caseEvent\.next && caseEvent\.next !== '—' \? caseEvent\.next : \(item\.title \|\| ''\);/);
  assert.match(source, /const customer = customerName\(item\);/);
  assert.match(source, /title: timePrefix \+ customer \+ \(nextLabel \? ' · ' \+ nextLabel : ''\)/);
  assert.match(source, /'aria-label': customer \+ \(nextLabel \? ' · ' \+ nextLabel : ''\) \+ \(timePrefix \? ' · ' \+ timePrefix\.trim\(\) : ''\) \+ \(toneLabel \? ' · ' \+ toneLabel : ''\)/);
  assert.match(source, /h\('span', \{ className: 'lv-event-name' \},\s*h\('span', \{ className: 'lv-event-customer' \}, customer\),\s*nextLabel \? h\('span', \{ className: 'lv-event-sep', 'aria-hidden': 'true' \}, '·'\) : null,\s*nextLabel \? h\('span', \{ className: 'lv-event-title' \}, nextLabel\) : null\)/);
  assert.doesNotMatch(source, /h\('span', \{ className: 'lv-event-name' \}, timePrefix \+ customerName\(item\)\)/);
  assert.doesNotMatch(source, /dueEvents\[2\]/);
  assert.doesNotMatch(source, /lv-day-today/);
  assert.match(source, /const dayLabel = longDate\(day\.date, lang\) \+ \(isToday \? \(lang\.indexOf\('zh'\) === 0 \? '，' : ', '\) \+ t\('todayChip'\) : ''\);/);
  assert.match(source, /tasks\.length \? h\('div', \{ className: 'lv-day-tasks' \},/);
  assert.match(source, /dueEvents\.length \? h\('div', \{ className: 'lv-day-events' \},/);
  assert.match(source, /onClick: \(event\) => \{ event\.stopPropagation\(\); onOpenDay\(day\.date\); \},\s*\},\s*fill\(t\('calendar\.more'\), \{ n: rest \}\)\)/);

  assert.match(source, /\.lv-weekdays \{[^}]*gap: 6px;[^}]*margin: 0 0 4px/);
  assert.match(source, /\.lv-month \{[^}]*gap: 6px/);
  assert.match(source, /\.lv-day \{[^}]*min-height: 112px; padding: 4px 6px 6px/);
  assert.match(source, /\.lv-month \.lv-day\.is-today \{ border-color: var\(--lv-accent\); background: var\(--lv-surface\); \}/);
  assert.match(source, /\.lv-day-head \{[^}]*justify-content: flex-start;[^}]*min-height: 30px/);
  assert.match(source, /\.lv-month \.lv-day\.is-today \.lv-day-date \{[^}]*background: var\(--lv-accent-text\); color: var\(--dsw-alias-label-primary-foreground\)/);
  assert.match(source, /\.lv-day-tasks \{[^}]*gap: 1px; min-height: 0; margin-top: 0/);
  assert.match(source, /\.lv-day-more--button \{[^}]*min-height: 22px/);
  assert.match(source, /\.lv-day-events \{[^}]*gap: 3px; min-height: 0; margin-top: 2px; \}/);
  assert.match(source, /\.lv-event \{[^}]*min-height: 26px; padding: 2px 6px; border: 0; border-radius: var\(--lv-radius-s\)/);
  assert.match(source, /\.lv-event-mark \{[^}]*width: 12px; height: 12px/);
  assert.match(source, /\.lv-event-dot \{ width: 6px; height: 6px/);
  assert.match(source, /\.lv-event-name \{ display: flex; align-items: baseline; gap: 3px; flex: 1 1 auto/);
  assert.match(source, /\.lv-event-customer \{[^}]*flex: 0 1 auto;[^}]*font-weight: var\(--lv-weight-semibold\)/);
  assert.match(source, /\.lv-event-sep \{[^}]*color: var\(--lv-text-3\)/);
  assert.match(source, /\.lv-event-title \{[^}]*flex: 1 1 0;[^}]*color: var\(--lv-text-2\); font-size: var\(--lv-font-caption\)/);
  assert.match(source, /\.lv-event-more \{[^}]*min-height: 20px/);
  assert.match(source, /@media \(prefers-contrast: more\) \{[\s\S]*?\.lv-event \{ border: 1px solid var\(--lv-control-border\); \}/);
  assert.match(source, /@media \(max-width: 720px\) \{[\s\S]*?\.lv-month \.lv-day\.is-today \.lv-day-date \{ min-width: 32px; height: 32px; padding: 0;/);
});
test('tag selectors allow deleting an existing tag with a double-check confirmation', () => {
  const source = readSource();
  assert.match(source, /function TagDeleteConfirm\(\{ tag, t, busy, error, onCancel, onConfirm, idPrefix \}\)/);
  assert.match(source, /role: 'alertdialog', 'aria-modal': 'false', 'aria-labelledby': titleId, 'aria-describedby': descId/);
  assert.match(source, /fill\(t\('tags\.deleteTitle'\), \{ tag \}\)/);
  assert.match(source, /t\('tags\.deleteDesc'\)/);
  assert.match(source, /if \(event\.key === 'Escape'\) \{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*if \(!busy\) onCancel\(\);/);
  assert.match(source, /className: 'lv-btn-secondary lv-tag-confirm-btn', disabled: busy, onClick: onCancel/);
  assert.match(source, /className: 'lv-btn-danger lv-tag-confirm-btn', disabled: busy, 'aria-busy': busy \? 'true' : undefined, onClick: onConfirm/);
  assert.match(source, /busy \? t\('menu\.deleting'\) : t\('menu\.confirmDelete'\)/);
  assert.match(source, /function useTagDelete\(onDeleteTag, t, onDeleted\) \{/);
  assert.match(source, /function begin\(tag\) \{\s*targetRef\.current = tag;\s*setTarget\(tag\);/);
  assert.match(source, /async function confirm\(\) \{\s*const tag = targetRef\.current;\s*if \(!tag \|\| busy \|\| !onDeleteTag\) return;/);
  assert.match(source, /try \{ result = await onDeleteTag\(tag\); \}/);
  assert.match(source, /if \(result && result\.ok\) \{\s*targetRef\.current = null;\s*setTarget\(null\);\s*setError\(''\);\s*if \(onDeleted\) onDeleted\(tag\);/);
  assert.match(source, /setError\(result && result\.error \? result\.error : t\('error\.unknown'\)\);/);

  assert.match(source, /function TagCombobox\(\{ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag \}\)/);
  assert.match(source, /function TagMultiCombobox\(\{ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag \}\)/);
  assert.match(source, /function TagFilter\(\{ tags, selected, onChange, counts, multi, t, inputId, onDeleteTag \}\)/);
  assert.match(source, /if \(event\.key === 'Delete' && open && active >= 0 && options\[active\] && options\[active\]\.kind === 'tag' && onDeleteTag\)/);
  assert.match(source, /if \(event\.key === 'Delete' && open && active >= 0 && options\[active\] && options\[active\]\.kind !== 'create' && existingTags\.includes\(options\[active\]\.value\) && onDeleteTag\)/);
  assert.match(source, /if \(event\.key === 'Delete' && open && active >= 1 && options\[active\] && options\[active\]\.kind === 'tag' && onDeleteTag\)/);
  assert.match(source, /const existingTags = Array\.isArray\(tags\) \? tags : \[\];/);
  assert.match(source, /!isCreate && onDeleteTag && existingTags\.includes\(option\.value\) \? h\('button', \{/);

  // TagCombobox: confirm panel replaces list; deleting the selected tag clears local value; blur guard.
  const cbStart = source.indexOf('function TagCombobox(');
  const cbEnd = source.indexOf('function TagMultiCombobox(', cbStart);
  const cbSrc = source.slice(cbStart, cbEnd);
  assert.match(cbSrc, /open \? \(del\.target\s*\? h\('div', \{ className: 'lv-combobox-list lv-tag-confirm-panel' \}, h\(TagDeleteConfirm, \{ tag: del\.target, t, busy: del\.busy, error: del\.error, onCancel: cancelDelete, onConfirm: del\.confirm, idPrefix: inputId \}\)\)/);
  assert.match(cbSrc, /if \(\(value \|\| ''\) === tag\) onChange\(''\);/);
  assert.match(cbSrc, /function handleBlur\(\) \{\s*if \(del\.ref\.current\) return;\s*commitTyped\(\);/);
  assert.match(cbSrc, /className: 'lv-combobox-option-delete',\s*'aria-label': fill\(t\('tags\.deleteAction'\), \{ tag: option\.value \}\)/);
  assert.match(cbSrc, /onClick: \(event\) => \{ event\.preventDefault\(\); event\.stopPropagation\(\); del\.begin\(option\.value\); \}/);
  assert.match(cbSrc, /'aria-expanded': open && !del\.target \? 'true' : 'false'/);
  assert.match(cbSrc, /'aria-controls': open && !del\.target \? listboxId : undefined/);

  // TagMultiCombobox: only existing global tags get delete; removing selected after success; blur guard.
  const multiStart = source.indexOf('function TagMultiCombobox(');
  const multiEnd = source.indexOf('function NewCaseDialog(', multiStart);
  const multiSrc = source.slice(multiStart, multiEnd);
  assert.match(multiSrc, /const del = useTagDelete\(onDeleteTag, t, \(tag\) => \{\s*const next = selected\.filter\(item => item !== tag\);\s*if \(next\.length !== selected\.length\) setSelected\(next\);/);
  assert.match(multiSrc, /function handleBlur\(\) \{\s*if \(del\.ref\.current\) return;/);
  assert.match(multiSrc, /className: 'lv-combobox-option-delete',/);
  assert.match(multiSrc, /!isCreate && onDeleteTag && existingTags\.includes\(option\.value\)/);

  // TagFilter: delete button only on real tags; success clears that filter and closes; outside click cancels.
  const filterStart = source.indexOf('function TagFilter(');
  const filterEnd = source.indexOf('function PageTabs(', filterStart);
  const filterSrc = source.slice(filterStart, filterEnd);
  assert.match(filterSrc, /if \(selectedList\.includes\(tag\)\) onChange\(selectedList\.filter\(item => item !== tag\)\);\s*setOpen\(false\);/);
  assert.match(filterSrc, /!isAll && onDeleteTag \? h\('button', \{\s*type: 'button', tabIndex: -1, className: 'lv-tag-filter-option-delete'/);
  assert.match(filterSrc, /function closeMenu\(\) \{\s*del\.cancel\(\);/);
  assert.match(filterSrc, /function handleOutside\(event\) \{\s*if \(wrapRef\.current && wrapRef\.current\.contains\(event\.target\)\) return;\s*del\.cancel\(\);/);
  assert.match(filterSrc, /del\.target\s*\? h\(TagDeleteConfirm, \{ tag: del\.target, t, busy: del\.busy, error: del\.error, onCancel: cancelDelete, onConfirm: del\.confirm, idPrefix: inputId \}\)/);

  // Workbench handler, wiring and notifications.
  assert.match(source, /async function deleteTag\(tag\) \{/);
  assert.match(source, /await postAction\(\{ action: 'deleteTag', tag \}, viewMonth \|\| month\)/);
  assert.match(source, /setNotice\(\{ kind: 'success', text: fill\(t\('notice\.tagDeleted'\), \{ tag \}\), nonce: Date\.now\(\) \}\)/);
  assert.match(source, /error\.code === 'tag-not-found' \? t\('tags\.notFound'\)/);
  assert.match(source, /onDeleteTag: deleteTag/);
  assert.match(source, /onCreate: \(\) => setNewCaseOpen\(true\),\s*onDeleteTag: deleteTag,/);
  assert.match(source, /onCreate: \(\) => setNewCustomerOpen\(true\),\s*onDeleteTag: deleteTag,/);
  assert.match(source, /onSave: saveCaseMeta, onDeleteTag: deleteTag/);
  assert.match(source, /onBack: returnDayDate \? backToDay : undefined, onDeleteTag: deleteTag/);
  assert.match(source, /onDeleteVisit: deleteCustomerVisit, onOpenCase: showCase, onDeleteTag: deleteTag/);

  // CSS: delete affordances, 44px hit area, confirmation panel and buttons.
  assert.match(source, /\.lv-combobox-option-side, \.lv-tag-filter-option-side \{ display: flex; align-items: center; gap: 2px; flex: none; \}/);
  assert.match(source, /\.lv-combobox-option-delete, \.lv-tag-filter-option-delete \{[^}]*width: 32px; height: 32px/);
  assert.match(source, /\.lv-combobox-option-delete::after, \.lv-tag-filter-option-delete::after \{ content: ''; position: absolute; inset: -6px; \}/);
  assert.match(source, /\.lv-combobox-option-delete:hover, \.lv-tag-filter-option-delete:hover \{ background: var\(--lv-danger-soft\); color: var\(--lv-danger-text\); \}/);
  assert.match(source, /\.lv-tag-confirm \{ display: flex; flex-direction: column; gap: 6px; padding: 4px; min-width: 0; \}/);
  assert.match(source, /\.lv-tag-confirm-title \{[^}]*font-weight: var\(--lv-weight-semibold\)/);
  assert.match(source, /\.lv-tag-confirm-btn \{ flex: 1 1 auto; min-height: var\(--lv-touch\); padding: 0 var\(--lv-space-3\); \}/);
  assert.match(source, /"tags\.deleteAction":"刪除標籤「\{tag\}」"/);
  assert.match(source, /"tags\.deleteTitle":"刪除標籤「\{tag\}」？"/);
  assert.match(source, /"tags\.deleteDesc":"會從所有案件與客戶移除這個標籤；案件與客戶本身不會被刪除。"/);
  assert.match(source, /"tags\.notFound":"找不到使用這個標籤的案件或客戶，請重新整理後再試。"/);
  assert.match(source, /"notice\.tagDeleted":"已刪除標籤「\{tag\}」"/);
  assert.match(source, /"tags\.hint":"[^"]*垃圾桶或 Delete 刪除[^"]*會先確認/);
  assert.match(source, /"tags\.multiHint":"[^"]*垃圾桶或 Delete 刪除[^"]*會先確認/);
  assert.match(source, /"filter\.multiHint":"可多選；符合任一已選標籤；垃圾桶可刪除標籤（會先確認）"/);
});
test('error feedback persists and can be retried', () => {
  const source = readSource();
  assert.match(source, /if \(!notice \|\| notice\.kind === 'error'\) return undefined/);
  assert.match(source, /notice\.retry/);
  assert.match(source, /retry: \(\) => loadMonth\(target\)/);
  assert.match(source, /retry: refresh/);
  assert.match(source, /retry: \(\) => toggleTask\(task\)/);
  assert.match(source, /lv-toast-retry/);
});

// Reference palette from DSH 0.3.0-rc.4 design-platform.css. This guards the
// contrast math used by the --lv-* color-mix tokens; re-check if DSH tokens change.
test('derived text tokens meet WCAG contrast in light and dark', () => {
  const lum = rgb => {
    const a = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const mix = (a, b, p) => a.map((v, i) => Math.round(v * p + b[i] * (1 - p)));
  const over = (fg, alpha, bg) => mix(fg, bg, alpha);
  const modes = {
    light: { bg: [255, 255, 255], card: [250, 250, 250], muted: [245, 246, 247], fg: [255, 255, 255], label: [15, 17, 21], secondary: [97, 102, 107], tertiary: [129, 133, 140], accent: [65, 118, 230], error: [236, 19, 19], success: [34, 197, 94], warn: [245, 158, 11] },
    dark: { bg: [21, 21, 23], card: [33, 33, 35], muted: [53, 54, 56], fg: [15, 17, 21], label: [249, 250, 251], secondary: [207, 211, 214], tertiary: [173, 178, 184], accent: [122, 170, 255], error: [242, 90, 90], success: [34, 197, 94], warn: [245, 158, 11] },
  };
  for (const [mode, t] of Object.entries(modes)) {
    const text3 = mix(t.secondary, t.tertiary, 0.72);
    const accentText = mix(t.accent, t.label, 0.80);
    const dangerText = mix(t.error, t.label, 0.70);
    const successText = mix(t.success, t.label, 0.58);
    const warningText = mix(t.warn, t.label, 0.52);
    const controlBorder = over(t.label, 0.48, t.bg);
    const accentSoft = over(t.accent, 0.12, t.card);
    const dangerSoft = over(t.error, 0.10, t.card);
    const successSoft = over(t.success, 0.12, t.card);
    const warningSoft = over(t.warn, 0.14, t.card);
    const fill = over(t.label, 0.06, t.card);
    for (const [name, color] of Object.entries({ accentText, dangerText, successText, warningText })) {
      assert.ok(ratio(color, t.bg) >= 4.5, mode + ' ' + name + ' on bg: ' + ratio(color, t.bg).toFixed(2));
      assert.ok(ratio(color, t.card) >= 4.5, mode + ' ' + name + ' on card: ' + ratio(color, t.card).toFixed(2));
    }
    assert.ok(ratio(accentText, accentSoft) >= 4.5, mode + ' accentText on accent-soft: ' + ratio(accentText, accentSoft).toFixed(2));
    assert.ok(ratio(dangerText, dangerSoft) >= 4.5, mode + ' dangerText on danger-soft: ' + ratio(dangerText, dangerSoft).toFixed(2));
    assert.ok(ratio(dangerText, t.muted) >= 4.5, mode + ' dangerText on muted: ' + ratio(dangerText, t.muted).toFixed(2));
    assert.ok(ratio(t.fg, accentText) >= 4.5, mode + ' today chip foreground on accent-text: ' + ratio(t.fg, accentText).toFixed(2));
    assert.ok(ratio(successText, successSoft) >= 4.5, mode + ' successText on success-soft: ' + ratio(successText, successSoft).toFixed(2));
    assert.ok(ratio(warningText, warningSoft) >= 4.5, mode + ' warningText on warning-soft: ' + ratio(warningText, warningSoft).toFixed(2));
    assert.ok(ratio(t.secondary, fill) >= 4.5, mode + ' tier D text on fill: ' + ratio(t.secondary, fill).toFixed(2));
    assert.ok(ratio(text3, t.bg) >= 4.5, mode + ' tertiary text on bg: ' + ratio(text3, t.bg).toFixed(2));
    assert.ok(ratio(text3, t.card) >= 4.5, mode + ' tertiary text on card: ' + ratio(text3, t.card).toFixed(2));
    assert.ok(ratio(controlBorder, t.bg) >= 3, mode + ' control border on bg: ' + ratio(controlBorder, t.bg).toFixed(2));
    assert.ok(ratio(controlBorder, t.card) >= 3, mode + ' control border on card: ' + ratio(controlBorder, t.card).toFixed(2));
    assert.ok(ratio(controlBorder, t.muted) >= 3, mode + ' control border on muted: ' + ratio(controlBorder, t.muted).toFixed(2));
  }
});
