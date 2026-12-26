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
  assert.match(css, /\.lv-history-action-btn--status \{[^}]*inline-size: 9\.25rem/);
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
  assert.match(css, /is-today \.lv-day-date \{ background: var\(--lv-accent-text\); color: var\(--dsw-alias-label-primary-foreground\)/);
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
  assert.match(source, /searchMatches\(query, \[item\.title, item\.customer, item\.caseNumber\]\)/);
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
  assert.match(source, /lv-history-action-btn--status lv-history-action-btn--undo/);
  assert.match(source, /lv-history-action-btn--status lv-history-action-btn--done/);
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
  assert.doesNotMatch(source, /deleteCaseEvent|openEventMenu|onHoldEvent/);
  assert.doesNotMatch(source, /menu\.deleteEventTitle|notice\.eventDeleted/);
  assert.match(source, /menu\.kind === 'routine' \? 'checklist'/);
  assert.match(source, /function openRoutineMenu\(item, point\)/);
  assert.match(source, /onHoldRoutine: openRoutineMenu/);
  assert.match(source, /h\(HoldCard, \{[\s\S]{0,500}className: 'lv-routine-card'[\s\S]{0,500}onHold: onHoldRoutine && !leaving \? \(point\) => onHoldRoutine\(routine, point\) : undefined/);
  assert.match(source, /else if \(menu\.kind === 'customer'\) setOpenCustomerId\(menu\.item\.id\)/);
  assert.match(source, /action: 'updateCaseMeta'/);
  assert.match(source, /function EditCaseDialog\(/);
  assert.match(source, /cases\.editTitle/);
  assert.match(source, /onSave\(\{ id: item\.id, customer, title: cleanTitle, caseNumber: cleanCaseNumber \}\)/);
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

test('cases, customers and routines toggle between cards and lists; routines stay grouped by category in list view', () => {
  const source = readSource();
  assert.match(source, /function ViewToggle\(\{ view, onChange, t \}\)/);
  assert.match(source, /view\.listAria/);
  assert.match(source, /view\.cardsAria/);
  assert.match(source, /view\.list/);
  assert.match(source, /view\.cards/);
  assert.match(source, /onClick: \(\) => onChange\(isList \? 'cards' : 'list'\)/);
  assert.match(source, /grid: \[/);
  assert.match(source, /list: \[/);
  assert.equal((source.match(/h\(ViewToggle, \{ view, onChange: setView, t \}\)/g) || []).length, 3);
  assert.equal((source.match(/normalizeSearchText\(query\) \+ '\|' \+ view \+ '\|'/g) || []).length, 3);

  assert.match(source, /function CaseListRow\(\{ item, t, lang, today, onOpen, onHold, className \}\)/);
  assert.match(source, /className: 'lv-list-row lv-case-row'/);
  assert.match(source, /className: \(isList \? 'lv-list-view lv-case-list' : 'lv-case-grid'\)/);
  assert.match(source, /h\(CaseListRow, \{ key: item\.id, item, t, lang, today, onOpen: onOpenCase, onHold: onHoldCase, className: hitClass \}\)/);

  assert.match(source, /function CustomerListRow\(\{ item, cases, t, lang, today, onOpen, onHold, className \}\)/);
  assert.match(source, /className: 'lv-list-row lv-customer-row'/);
  assert.match(source, /className: \(isList \? 'lv-list-view lv-customer-list' : 'lv-customer-grid'\)/);
  assert.match(source, /h\(CustomerListRow, \{ key: item\.id, item, cases, t, lang, today, onOpen, onHold: onHoldCustomer, className: hitClass \}\)/);

  assert.match(source, /const renderRoutineRow = \(routine, extraClass, key\) => \{/);
  assert.match(source, /className: 'lv-list-row lv-routine-row'/);
  assert.match(source, /className: isList \? 'lv-list-view lv-todo-list' : 'lv-todo-routines'/);
  assert.match(source, /const renderRoutine = isList \? renderRoutineRow : renderRoutineCard;/);
  assert.match(source, /categories\.map\(category => \{/);
  assert.match(source, /className: 'lv-todo-category'/);
  assert.match(source, /items\.map\(routine => renderRoutine\(routine, hitClass, routine\.id\)\)/);
  assert.match(source, /renderRoutine\(routine, 'lv-search-leaving', 'out-' \+ routine\.id\)/);

  assert.match(source, /\.lv-view-toggle \{[^}]*flex: none/);
  assert.match(source, /\.lv-list-view \{[^}]*border-radius: var\(--lv-radius-l\)/);
  assert.match(source, /\.lv-list-row \{[^}]*grid-template-columns: auto minmax\(0, 1fr\) auto auto/);
  assert.match(source, /\.lv-list-row\.lv-hold-card \{ position: relative; \}/);
  assert.match(source, /\.lv-routine-row\.lv-list-row \{[^}]*grid-template-columns: minmax\(0, 1fr\) auto/);
  assert.match(source, /\.lv-list-side \{[^}]*align-items: flex-end/);
  assert.match(source, /\.lv-case-number--inline \{ display: inline; margin-top: 0; \}/);
  assert.match(source, /\.lv-routine-row \.lv-routine-repeat \{ justify-self: end; \}/);
  assert.match(source, /@media \(hover: hover\) \{\s*\.lv-list-row:hover \{ background: var\(--lv-surface-hover\); \}/);
  assert.match(source, /"view\.list":"清單"/);
  assert.match(source, /"view\.cards":"卡片"/);
  assert.match(source, /"view\.listAria":"切換為清單顯示"/);
  assert.match(source, /"view\.cardsAria":"切換為卡片顯示"/);
  assert.match(source, /"view\.list":"List"/);
  assert.match(source, /"view\.cards":"Cards"/);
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
