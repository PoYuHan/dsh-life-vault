/**
 * DSH agent tools for the Life Vault workbench.
 *
 * Every tool is a plain object satisfying DSH's `assertToolDefinition`
 * contract: `{ name, host, description, parameters, output, execute,
 * presentCall, presentResult }`. No runtime import of `@deepseek-ai/dsh-tools`
 * is required.
 */
import { normalizeRocOrIsoDate } from './host-service.js';

const PAGES = ['calendar', 'cases', 'todos', 'customers'];
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const QUERY_KINDS = ['all', 'cases', 'customers', 'events', 'todos', 'selfEvents'];
const READ_ACTIONS = new Set(['getSetup', 'getSnapshot', 'getSummary', 'queryItems']);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function textResult(text) {
  return [{ type: 'text', text: String(text == null ? '' : text) }];
}

function messageOf(result, fallback) {
  if (result && typeof result === 'object') {
    if (result.error && typeof result.error.message === 'string' && result.error.message) return result.error.message;
    if (typeof result.message === 'string' && result.message) return result.message;
  }
  return fallback;
}

function formatOpenText(value) {
  if (!value || value.ok !== true) return '無法開啟客戶管理工作台：' + messageOf(value, '操作失敗。');
  const lines = [value.message || '已開啟客戶管理工作台。'];
  if (value.vaultPath) {
    lines.push(`Vault：${value.vaultPath}${value.isDemo ? '（示範 Vault）' : ''}`);
  } else if (!value.configured) {
    lines.push('尚未設定 Obsidian Vault。');
  }
  const nav = value.navigation;
  if (nav && typeof nav === 'object') {
    const parts = [];
    if (nav.page) parts.push(`頁面 ${nav.page}`);
    if (nav.month) parts.push(`月份 ${nav.month}`);
    if (nav.date) parts.push(`日期 ${nav.date}`);
    if (nav.caseId) parts.push(`案件 ${nav.caseId}`);
    if (nav.customerId) parts.push(`客戶 ${nav.customerId}`);
    if (parts.length) lines.push('導覽：' + parts.join('、'));
  }
  return lines.join('\n');
}

function formatSummaryText(summary) {
  if (!summary || summary.ok !== true) {
    return messageOf(summary, '尚未設定 Obsidian Vault。');
  }
  const lines = [];
  lines.push(`客戶管理工作台摘要（${summary.month}，今天 ${summary.today}）`);
  lines.push(`Vault：${summary.vaultPath}${summary.isDemo ? '（示範 Vault）' : ''}`);
  const counts = summary.counts || {};
  lines.push(
    `案件 ${counts.cases ?? 0}（進行中 ${counts.openCases ?? 0}）、客戶 ${counts.customers ?? 0}、`
    + `例行 ${counts.routines ?? 0}、個人行程 ${counts.selfEvents ?? 0}`,
  );
  lines.push(`今日待辦：${counts.todayPendingTodos ?? 0} 項未完成（共 ${counts.todayTasks ?? 0} 項）`);
  const todos = Array.isArray(summary.todayPendingTodos) ? summary.todayPendingTodos : [];
  for (const todo of todos.slice(0, 10)) {
    lines.push(`- [ ] ${todo.time ? todo.time + ' ' : ''}${todo.title}${todo.category ? '（' + todo.category + '）' : ''}`);
  }
  if (todos.length > 10) lines.push(`- …其餘 ${todos.length - 10} 項待辦請用 query_vault_items 查詢`);

  const cases = Array.isArray(summary.activeCases) ? summary.activeCases : [];
  if (cases.length) {
    lines.push('進行中案件：');
    for (const item of cases.slice(0, 10)) {
      const due = item.due ? `｜到期 ${item.due}` : '';
      lines.push(
        `- ${item.title}（${item.customer || '未指定客戶'}）`
        + `${item.status ? '｜' + item.status : ''}${due}${item.next ? '｜下一步：' + item.next : ''}`,
      );
    }
    if (cases.length > 10) lines.push(`- …其餘 ${cases.length - 10} 件請用 query_vault_items 查詢`);
  }

  const events = Array.isArray(summary.upcomingEvents) ? summary.upcomingEvents : [];
  if (events.length) {
    lines.push('近期行程：');
    for (const event of events.slice(0, 10)) {
      const time = event.allDay || !event.startTime ? '全天' : event.startTime;
      lines.push(`- ${event.date} ${time} ${event.title}${event.customer ? '（' + event.customer + '）' : ''}`);
    }
    if (events.length > 10) lines.push(`- …其餘 ${events.length - 10} 筆請用 query_vault_items 查詢`);
  }
  return lines.join('\n');
}

function formatCaseItem(item) {
  return `- ${item.title}（${item.customer || '未指定客戶'}）`
    + `${item.status ? '｜' + item.status : ''}`
    + `${item.policyNumber ? '｜保單號 ' + item.policyNumber : ''}`
    + `${item.due ? '｜到期 ' + item.due : ''}`
    + `${item.next ? '｜下一步：' + item.next : ''}`;
}

function formatCustomerItem(item) {
  const insuranceAge = item.insuranceAge !== null && item.insuranceAge !== undefined
    ? '保險年齡 ' + item.insuranceAge + ' 歲'
    : '';
  const manualAge = insuranceAge === '' && item.age !== null && item.age !== undefined
    ? '年齡 ' + item.age + ' 歲'
    : '';
  const ageText = insuranceAge || manualAge;
  return `- ${item.name}`
    + `${item.customerId ? '｜ID ' + item.customerId : ''}`
    + `${item.gender ? '｜' + item.gender : ''}`
    + `${item.birthday ? '｜生日 ' + item.birthday : ''}`
    + `${ageText ? '｜' + ageText : ''}`
    + `${item.status ? '｜等級 ' + item.status : ''}`
    + `${item.phone ? '｜' + item.phone : ''}`
    + `${item.address ? '｜' + item.address : ''}`
    + `${Array.isArray(item.tags) && item.tags.length ? '｜標籤 ' + item.tags.join('、') : ''}`;
}

function formatEventItem(item) {
  const time = item.allDay || !item.startTime ? '全天' : item.startTime;
  return `- ${item.date} ${time} ${item.title}`
    + `${item.customer ? '（' + item.customer + '）' : ''}`
    + `${item.completed ? '｜已完成' : ''}`;
}

function formatTodoItem(item) {
  return `- [${item.done ? 'x' : ' '}] ${item.date}${item.time ? ' ' + item.time : ''} ${item.title}`
    + `${item.category ? '（' + item.category + '）' : ''}`;
}

function formatSelfEventItem(item) {
  const time = item.allDay || !item.startTime ? '全天' : item.startTime;
  return `- ${item.date} ${time} ${item.title}${item.repeat ? '（重複）' : ''}`;
}

function formatItem(kind, item) {
  if (!isPlainObject(item)) return '- ' + String(item);
  if (kind === 'cases') return formatCaseItem(item);
  if (kind === 'customers') return formatCustomerItem(item);
  if (kind === 'events') return formatEventItem(item);
  if (kind === 'todos') return formatTodoItem(item);
  if (kind === 'selfEvents') return formatSelfEventItem(item);
  return '- ' + JSON.stringify(item);
}

const KIND_LABELS = {
  all: '全部',
  cases: '案件',
  customers: '客戶',
  events: '行程',
  todos: '待辦',
  selfEvents: '個人行程',
};

function formatQueryText(result) {
  if (!result || result.ok !== true) return '查詢失敗：' + messageOf(result, '無法查詢客戶管理工作台資料。');
  const filters = isPlainObject(result.filters) ? result.filters : {};
  const activeFilters = ['query', 'status', 'customer', 'date', 'month']
    .filter(key => typeof filters[key] === 'string' && filters[key])
    .map(key => `${key}=${filters[key]}`);
  const filterNote = activeFilters.length ? `｜條件：${activeFilters.join('、')}` : '';

  const lines = [];
  if (result.kind === 'all') {
    lines.push(`客戶管理工作台查詢（全部）${filterNote}`);
    const groups = isPlainObject(result.groups) ? result.groups : {};
    let wrote = false;
    for (const key of ['cases', 'customers', 'events', 'todos', 'selfEvents']) {
      const group = groups[key];
      if (!isPlainObject(group) || !group.total) continue;
      wrote = true;
      lines.push(`【${KIND_LABELS[key]}】共 ${group.total} 筆`);
      const items = Array.isArray(group.items) ? group.items : [];
      for (const item of items.slice(0, 10)) lines.push(formatItem(key, item));
      const shown = Math.min(items.length, 10);
      if (group.total > shown) lines.push(`- …其餘 ${group.total - shown} 筆`);
    }
    if (!wrote) lines.push('沒有符合條件的資料。');
    return lines.join('\n');
  }

  const kind = QUERY_KINDS.includes(result.kind) ? result.kind : 'all';
  lines.push(`${KIND_LABELS[kind]}查詢結果：共 ${result.total ?? 0} 筆${filterNote}`);
  const items = Array.isArray(result.items) ? result.items : [];
  for (const item of items.slice(0, 20)) lines.push(formatItem(kind, item));
  const shown = Math.min(items.length, 20);
  if ((result.total ?? 0) > shown) lines.push(`- …其餘 ${(result.total ?? 0) - shown} 筆`);
  return lines.join('\n');
}

function formatInspectText(report) {
  if (!report || typeof report !== 'object') return '';
  const summary = isPlainObject(report.summary) ? report.summary : {};
  const lines = [
    `Vault 檢查結果：${report.status === 'ok' ? '通過' : '有警告'}`,
  ];
  if (report.path) lines.push(`路徑：${report.path}`);
  lines.push(`警告 ${summary.warningCount ?? 0} 項｜已檢查 ${summary.totalFilesChecked ?? 0} 個檔案`);
  if (Array.isArray(report.missingFolders) && report.missingFolders.length) {
    lines.push(`缺少資料夾：${report.missingFolders.join('、')}`);
  }
  if (Array.isArray(report.missingTemplates) && report.missingTemplates.length) {
    lines.push(`缺少範本或說明：${report.missingTemplates.join('、')}`);
  }
  const categories = Array.isArray(report.categories) ? report.categories : [];
  for (const category of categories) {
    if (!category || !category.issueCount) continue;
    lines.push(`- ${category.label || category.key}：${category.issueCount} 項問題`);
    const items = Array.isArray(category.items) ? category.items : [];
    for (const item of items.slice(0, 5)) {
      const details = [];
      if (Array.isArray(item.missing) && item.missing.length) details.push('缺少 ' + item.missing.join('、'));
      if (Array.isArray(item.notes) && item.notes.length) details.push(item.notes.join('；'));
      lines.push(`  · ${item.file}${details.length ? '：' + details.join('；') : ''}`);
    }
    if (category.truncated) lines.push('  · …僅顯示前 20 筆');
  }
  if (Array.isArray(report.legacyItems) && report.legacyItems.length) {
    lines.push('舊版項目：');
    for (const legacy of report.legacyItems.slice(0, 10)) lines.push(`- ${legacy}`);
    if (report.legacyItems.length > 10) lines.push(`- …其餘 ${report.legacyItems.length - 10} 項`);
  }
  return lines.join('\n');
}

function formatManageText(action, receipt) {
  if (!receipt || receipt.ok === false) {
    const code = receipt && receipt.error && receipt.error.code ? receipt.error.code : 'error';
    const message = receipt && (receipt.message || (receipt.error && receipt.error.message))
      ? (receipt.message || receipt.error.message)
      : '操作失敗。';
    return `操作失敗（${code}）：${message}`;
  }
  const canonical = receipt.action || action || '';
  const lines = [`操作成功：${canonical || '操作'}`];
  if (receipt.message) lines.push(receipt.message);
  if (receipt.vaultPath) lines.push(`Vault：${receipt.vaultPath}${receipt.isDemo ? '（示範 Vault）' : ''}`);
  if (typeof receipt.configured === 'boolean') lines.push(receipt.configured ? '已設定 Vault' : '尚未設定 Vault');
  if (receipt.prefs && receipt.prefs.calendarView) lines.push(`日曆檢視：${receipt.prefs.calendarView}`);
  if (receipt.counts) {
    const counts = receipt.counts;
    lines.push(
      `案件 ${counts.cases ?? 0}（進行中 ${counts.openCases ?? 0}）、客戶 ${counts.customers ?? 0}、`
      + `例行 ${counts.routines ?? 0}、個人行程 ${counts.selfEvents ?? 0}、`
      + `今日待辦 ${counts.todayPendingTodos ?? 0}/${counts.todayTasks ?? 0}`,
    );
  }
  if (canonical === 'inspectVault' && receipt.report) {
    const summaryText = formatInspectText(receipt.report);
    if (summaryText) lines.push(summaryText);
  }
  return lines.join('\n');
}

function failureReceipt(action, code, message, hostService) {
  const configured = typeof hostService.isConfigured === 'function' ? hostService.isConfigured() : false;
  return {
    ok: false,
    action,
    message,
    counts: null,
    vaultPath: configured ? hostService.vaultPath : null,
    isDemo: configured ? hostService.isDemo : false,
    error: { code, message },
  };
}

function buildManageReceipt(hostService, requestedAction, result) {
  const canonical = (typeof result.action === 'string' && result.action)
    || (typeof hostService.resolveActionName === 'function' ? hostService.resolveActionName(requestedAction) : '')
    || requestedAction;
  const snapshot = isPlainObject(result.snapshot) ? result.snapshot : null;
  const counts = snapshot && typeof hostService.snapshotCounts === 'function'
    ? hostService.snapshotCounts(snapshot)
    : (isPlainObject(result.counts) ? result.counts : null);

  let message = '';
  if (canonical === 'setupVault') message = `已建立並設定 Vault：${result.vaultPath || ''}`;
  else if (canonical === 'switchVault') message = `已切換 Vault：${result.vaultPath || ''}`;
  else if (canonical === 'useDemoVault') message = `已載入示範 Vault：${result.vaultPath || ''}`;
  else if (canonical === 'setPrefs') message = `已更新日曆檢視：${result.prefs ? result.prefs.calendarView : ''}`;
  else if (canonical === 'getSetup') message = result.configured ? '已設定 Vault。' : '尚未設定 Vault。';
  else if (canonical === 'getSnapshot') message = '已取得 Vault 快照。';
  else if (canonical === 'getSummary') message = '已取得 Vault 摘要。';
  else if (canonical === 'queryItems') message = '已完成 Vault 查詢。';
  else if (canonical === 'inspectVault') message = '已檢查 Vault 規格。';
  else message = `已執行「${canonical}」`;

  const receipt = {
    ok: true,
    action: canonical,
    message,
    counts,
    vaultPath: result.vaultPath || (hostService.isConfigured() ? hostService.vaultPath : null),
    isDemo: typeof result.isDemo === 'boolean' ? result.isDemo : hostService.isDemo,
  };
  if (typeof result.configured === 'boolean') receipt.configured = result.configured;
  if (isPlainObject(result.prefs)) receipt.prefs = result.prefs;
  if (isPlainObject(result.report)) receipt.report = result.report;
  return receipt;
}

function presentResultFor(title) {
  return (args, result) => ({
    title: typeof title === 'function' ? title(args, result) : title,
    isError: Boolean(result && result.ok === false),
    rawOutput: result,
  });
}

/**
 * Build the four Life Vault DSH agent tools bound to a host service.
 */
export function createLifeVaultTools(hostService) {
  if (!hostService || typeof hostService.getSetup !== 'function') {
    throw new Error('createLifeVaultTools requires a host service');
  }

  const openTool = {
    name: 'open_life_vault',
    host: 'independent',
    description: 'Open the Life Vault workbench in the right-hand pane and optionally focus a page (calendar, cases, todos, customers), month (YYYY-MM), date (YYYY-MM-DD or ROC like 115/12/29), case, or customer.',
    parameters: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: PAGES,
          description: 'Workbench page to focus: calendar, cases, todos, or customers.',
        },
        month: {
          type: 'string',
          description: 'Month to show, formatted as YYYY-MM.',
        },
        date: {
          type: 'string',
          description: 'Date to focus, formatted as YYYY-MM-DD or Taiwan ROC (e.g. 115/12/29).',
        },
        caseId: {
          type: 'string',
          description: 'Case id (file stem under 案件/) to open.',
        },
        customerId: {
          type: 'string',
          description: 'Customer id (file stem under 客戶/) to open.',
        },
      },
      additionalProperties: true,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          message: { type: 'string' },
          configured: { type: 'boolean' },
          vaultPath: { type: ['string', 'null'] },
          isDemo: { type: 'boolean' },
          navigation: { type: ['object', 'null'] },
          error: { type: 'object' },
        },
        additionalProperties: true,
      },
      render(args, value) {
        return textResult(formatOpenText(value));
      },
    },
    async execute(rawArgs) {
      const args = isPlainObject(rawArgs) ? rawArgs : {};
      const setup = hostService.getSetup();
      const emit = (status, summary) => hostService.emitToolActivity({
        tool: 'open_life_vault', status, summary, args,
      });
      emit('running', '正在開啟客戶管理工作台');

      const fail = (code, message) => {
        emit('error', message);
        return {
          ok: false,
          message,
          navigation: null,
          configured: setup.configured,
          vaultPath: setup.vaultPath,
          isDemo: setup.isDemo,
          error: { code, message },
        };
      };

      let page = null;
      if (args.page !== undefined && args.page !== null && String(args.page).trim() !== '') {
        page = String(args.page).trim();
        if (!PAGES.includes(page)) {
          return fail('bad-request', '頁面必須是 calendar、cases、todos 或 customers。');
        }
      }

      let month = null;
      if (args.month !== undefined && args.month !== null && String(args.month).trim() !== '') {
        month = String(args.month).trim();
        if (!MONTH_RE.test(month)) {
          return fail('bad-request', '月份格式必須是 YYYY-MM（例如 2026-12）。');
        }
      }

      let date = null;
      if (args.date !== undefined && args.date !== null && String(args.date).trim() !== '') {
        date = normalizeRocOrIsoDate(String(args.date));
        if (!date) {
          return fail('bad-request', '日期格式不正確，請使用 YYYY-MM-DD 或民國年（例如 115/12/29）。');
        }
      }

      const caseId = typeof args.caseId === 'string' && args.caseId.trim() ? args.caseId.trim() : null;
      const customerId = typeof args.customerId === 'string' && args.customerId.trim() ? args.customerId.trim() : null;

      const navigation = { page, month, date, caseId, customerId };
      const message = setup.configured
        ? '已開啟客戶管理工作台。'
        : '已開啟客戶管理工作台，尚未設定 Obsidian Vault。';
      const navigationSummary = [page, month || date, caseId, customerId].filter(Boolean).join('・');
      hostService.emitNavigate(navigation);
      emit('done', navigationSummary ? `已開啟客戶管理工作台（${navigationSummary}）` : '已開啟客戶管理工作台');
      return {
        ok: true,
        message,
        navigation,
        configured: setup.configured,
        vaultPath: setup.vaultPath,
        isDemo: setup.isDemo,
      };
    },
    presentCall(args) {
      const input = isPlainObject(args) ? args : {};
      return { card: 'generic', title: '開啟客戶管理工作台', kind: 'read', rawInput: input };
    },
    presentResult: presentResultFor('開啟客戶管理工作台'),
  };

  const summaryTool = {
    name: 'get_vault_summary',
    host: 'independent',
    description: 'Get a compact summary of the Life Vault: counts, today\'s pending to-dos, active cases, and upcoming events. Use before answering questions about cases, customers, or the calendar.',
    parameters: {
      type: 'object',
      properties: {
        month: {
          type: 'string',
          description: 'Optional month (YYYY-MM) to summarize; defaults to the current month.',
        },
      },
      additionalProperties: true,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          configured: { type: 'boolean' },
          vaultName: { type: ['string', 'null'] },
          vaultPath: { type: ['string', 'null'] },
          isDemo: { type: 'boolean' },
          today: { type: 'string' },
          month: { type: 'string' },
          counts: { type: 'object' },
          todayPendingTodos: { type: 'array' },
          activeCases: { type: 'array' },
          upcomingEvents: { type: 'array' },
          error: { type: 'object' },
        },
        additionalProperties: true,
      },
      render(args, value) {
        return textResult(formatSummaryText(value));
      },
    },
    async execute(rawArgs) {
      const args = isPlainObject(rawArgs) ? rawArgs : {};
      const emit = (status, summary) => hostService.emitToolActivity({
        tool: 'get_vault_summary', status, summary, args,
      });
      emit('running', '正在整理客戶管理工作台摘要');
      const summary = hostService.getSummary({
        month: typeof args.month === 'string' ? args.month : undefined,
      });
      if (summary && summary.ok) {
        const counts = summary.counts || {};
        emit('done', `已取得摘要：案件 ${counts.cases ?? 0}、客戶 ${counts.customers ?? 0}、今日待辦 ${counts.todayPendingTodos ?? 0}`);
      } else {
        emit('error', messageOf(summary, '無法取得客戶管理工作台摘要。'));
      }
      return summary;
    },
    presentCall(args) {
      const input = isPlainObject(args) ? args : {};
      return { card: 'generic', title: '取得客戶管理工作台摘要', kind: 'read', rawInput: input };
    },
    presentResult: presentResultFor('客戶管理工作台摘要'),
  };

  const queryTool = {
    name: 'query_vault_items',
    host: 'independent',
    description: 'Search and filter Life Vault items (cases, customers, case/self events, to-dos) with compact results. Supports a free-text query plus status, customer, date (ISO or ROC), and month filters.',
    parameters: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: QUERY_KINDS,
          description: 'Which item kind to query; defaults to all.',
        },
        query: {
          type: 'string',
          description: 'Free-text search term matched against titles, names, tags, next steps, ids, phones, and addresses.',
        },
        status: {
          type: 'string',
          description: 'Filter by status (case status such as 待簽回/已結案, customer tier A/B/C/D, or done/pending for todos).',
        },
        customer: {
          type: 'string',
          description: 'Filter cases/events by customer name (substring match).',
        },
        date: {
          type: 'string',
          description: 'Filter by exact date (YYYY-MM-DD or ROC such as 115/12/29).',
        },
        month: {
          type: 'string',
          description: 'Filter by month (YYYY-MM).',
        },
      },
      additionalProperties: true,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          kind: { type: 'string' },
          filters: { type: 'object' },
          total: { type: 'number' },
          items: { type: 'array' },
          groups: { type: 'object' },
          error: { type: 'object' },
        },
        additionalProperties: true,
      },
      render(args, value) {
        return textResult(formatQueryText(value));
      },
    },
    async execute(rawArgs) {
      const args = isPlainObject(rawArgs) ? rawArgs : {};
      const emit = (status, summary) => hostService.emitToolActivity({
        tool: 'query_vault_items', status, summary, args,
      });
      emit('running', '正在查詢客戶管理工作台資料');
      const result = hostService.queryItems(args);
      if (result && result.ok) {
        const count = result.kind === 'all'
          ? Object.values(isPlainObject(result.groups) ? result.groups : {})
            .reduce((sum, group) => sum + (group && group.total ? group.total : 0), 0)
          : (result.total ?? 0);
        emit('done', `查詢完成：共 ${count} 筆資料`);
      } else {
        emit('error', messageOf(result, '無法查詢客戶管理工作台資料。'));
      }
      return result;
    },
    presentCall(args) {
      const input = isPlainObject(args) ? args : {};
      return { card: 'generic', title: '查詢客戶管理工作台資料', kind: 'read', rawInput: input };
    },
    presentResult: presentResultFor('客戶管理工作台查詢結果'),
  };

  const manageTool = {
    name: 'manage_life_vault',
    host: 'independent',
    description: 'Manage the Life Vault: setup or switch the vault, inspect vault schema/spec read-only (inspectVault), use/reset the demo vault, update prefs, and create/update/delete customers, cases, events, routines, and tasks. For createCase / updateCaseMeta use customerId or customerFileId to disambiguate duplicate customer names (customer may be a name or [[file|name]] wikilink). Cases support caseNumber (案件編號) and policyNumber (保單號) frontmatter fields. Pass `action` plus either top-level fields or a `payload` object. Returns a concise Traditional Chinese receipt without the full snapshot (the workbench UI refreshes live via SSE).',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          description: 'Action name, e.g. getSetup, inspectVault, setupVault, switchVault (supports existingOnly), useDemoVault, setPrefs, createCustomer, updateCustomer, addCustomerVisit, createCase, createCaseEvent, addCaseEvent, updateCase, toggleTask, createRoutine, updateRoutine, addSelfEvent.',
        },
        payload: {
          type: 'object',
          description: 'Action arguments (same fields as the workbench API body).',
        },
        syncToCustomer: {
          type: 'boolean',
          description: 'For addCaseEvent / updateCase: mirror the case event into the bound customer\'s 拜訪紀錄 (default true on addCaseEvent).',
        },
        defaultDisplayMode: {
          type: 'string',
          enum: ['cards', 'list'],
          description: 'For setPrefs: default list layout (cards or list).',
        },
      },
      required: ['action'],
      additionalProperties: true,
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          ok: { type: 'boolean' },
          action: { type: 'string' },
          message: { type: 'string' },
          counts: { type: ['object', 'null'] },
          vaultPath: { type: ['string', 'null'] },
          isDemo: { type: 'boolean' },
          prefs: { type: 'object' },
          configured: { type: 'boolean' },
          error: { type: 'object' },
        },
        additionalProperties: true,
      },
      render(args, value) {
        const action = args && typeof args.action === 'string' ? args.action : '';
        return textResult(formatManageText(action, value));
      },
    },
    async execute(rawArgs) {
      const args = isPlainObject(rawArgs) ? rawArgs : {};
      const requested = typeof args.action === 'string' ? args.action.trim() : '';
      const emit = (status, summary) => hostService.emitToolActivity({
        tool: 'manage_life_vault', status, summary, args,
      });
      emit('running', requested ? `正在執行操作：${requested}` : '正在執行操作');
      if (!requested) {
        const message = '缺少操作名稱。';
        emit('error', message);
        return failureReceipt('', 'bad-request', message, hostService);
      }
      let result;
      try {
        result = await hostService.dispatchMutation(requested, args, { source: 'agent' });
      } catch (error) {
        const message = error && error.message ? error.message : '操作失敗。';
        const code = error && error.code ? error.code : 'internal';
        emit('error', message);
        return failureReceipt(requested, code, message, hostService);
      }
      if (!result || result.ok !== true) {
        const code = result && result.error && result.error.code ? result.error.code : 'bad-request';
        const message = messageOf(result, '操作失敗。');
        emit('error', message);
        return failureReceipt(result && result.action ? result.action : requested, code, message, hostService);
      }
      const receipt = buildManageReceipt(hostService, requested, result);
      emit('done', receipt.message || `已執行「${receipt.action}」`);
      return receipt;
    },
    presentCall(args) {
      const input = isPlainObject(args) ? args : {};
      const action = typeof input.action === 'string' ? input.action.trim() : '';
      const canonical = typeof hostService.resolveActionName === 'function'
        ? hostService.resolveActionName(action)
        : action;
      const read = READ_ACTIONS.has(canonical);
      return {
        card: 'generic',
        title: action ? `客戶管理工作台操作：${action}` : '客戶管理工作台操作',
        kind: read ? 'read' : 'edit',
        rawInput: input,
      };
    },
    presentResult(args, result) {
      const action = result && typeof result.action === 'string' && result.action
        ? result.action
        : (args && typeof args.action === 'string' ? args.action : '');
      return {
        title: action ? `客戶管理工作台操作結果：${action}` : '客戶管理工作台操作結果',
        isError: Boolean(result && result.ok === false),
        rawOutput: result,
      };
    },
  };

  return [openTool, summaryTool, queryTool, manageTool];
}

/**
 * Register the Life Vault tools on a DSH context. Returns the registered tool
 * names, or an empty array when the tools service is unavailable.
 */
export function registerLifeVaultTools(ctx, hostService) {
  if (!ctx || !ctx.tools || typeof ctx.tools.register !== 'function') return [];
  const tools = createLifeVaultTools(hostService);
  const names = [];
  for (const tool of tools) {
    const label = 'life-vault-apple-hig: tool ' + tool.name;
    if (typeof ctx.effect === 'function') {
      ctx.effect(() => ctx.tools.register(tool), label);
    } else {
      ctx.tools.register(tool);
    }
    names.push(tool.name);
  }
  return names;
}

export default createLifeVaultTools;
