window.__ModuleLoader__.load({
  id: 'dsh-life-vault',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useLayoutEffect, useRef, useState } = React;
    const h = React.createElement;
    const NS = 'lifeVaultAppleHig';
    const PANEL_ID = 'life-vault-apple-hig';
    const API = '/api/life-vault-apple-hig';
    const CSS = `
/* Life Vault — Apple HIG refit for DSH Web
   Tokens are host --dsw-alias-* approximations; this is not a native Apple UI kit. */
.lv-page {
  --lv-font-sans: var(--dsw-font-family, var(--dsh-font-family-text-default, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang TC", "PingFang SC", "Noto Sans TC", "Segoe UI", "Helvetica Neue", Arial, sans-serif));
  --lv-bg: var(--dsw-alias-bg-base);
  --lv-surface: var(--dsw-alias-card-fill);
  --lv-surface-hover: var(--dsw-alias-card-fill-hover);
  --lv-raised: var(--dsw-alias-bg-layer-1);
  --lv-muted: var(--dsw-alias-bg-module-platform);
  --lv-border: var(--dsw-alias-border-l2);
  --lv-border-strong: var(--dsw-alias-border-l3);
  --lv-control-border: color-mix(in srgb, var(--dsw-alias-label-primary) 48%, transparent);
  --lv-divider: var(--dsw-alias-border-l1);
  --lv-text: var(--dsw-alias-label-primary);
  --lv-text-2: var(--dsw-alias-label-secondary);
  --lv-text-3: color-mix(in srgb, var(--dsw-alias-label-secondary) 72%, var(--dsw-alias-label-tertiary));
  --lv-accent: var(--dsw-alias-state-business-primary);
  --lv-accent-text: color-mix(in srgb, var(--dsw-alias-state-business-primary) 80%, var(--dsw-alias-label-primary));
  --lv-accent-soft: color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent);
  --lv-accent-border: color-mix(in srgb, var(--dsw-alias-state-business-primary) 55%, var(--dsw-alias-label-primary));
  --lv-danger: var(--dsw-alias-state-error-primary);
  --lv-danger-text: color-mix(in srgb, var(--dsw-alias-state-error-primary) 70%, var(--dsw-alias-label-primary));
  --lv-danger-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  --lv-danger-border: color-mix(in srgb, var(--dsw-alias-state-error-primary) 55%, var(--dsw-alias-label-primary));
  --lv-success-text: color-mix(in srgb, var(--dsw-alias-state-success-primary) 58%, var(--dsw-alias-label-primary));
  --lv-success-soft: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
  --lv-success-border: color-mix(in srgb, var(--dsw-alias-state-success-primary) 38%, var(--lv-border));
  --lv-warning-text: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 52%, var(--dsw-alias-label-primary));
  --lv-warning-soft: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent);
  --lv-warning-border: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--lv-border));
  --lv-fill: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  --lv-fill-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
  --lv-shadow-card: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
  --lv-shadow-sheet: 0 24px 64px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
  --lv-radius-s: 8px;
  --lv-radius-m: 12px;
  --lv-radius-l: 16px;
  --lv-radius-xl: 20px;
  --lv-touch: 44px;
  --lv-space-1: 4px;
  --lv-space-2: 8px;
  --lv-space-3: 12px;
  --lv-space-4: 16px;
  --lv-space-5: 20px;
  --lv-space-6: 24px;
  --lv-space-8: 32px;
  --lv-space-10: 40px;
  --lv-font-display: 2rem;
  --lv-font-large-title: 2.125rem;
  --lv-leading-large-title: 1.2;
  --lv-font-title-2: 1.375rem;
  --lv-leading-title-2: 1.3;
  --lv-font-title-3: 1.25rem;
  --lv-leading-title-3: 1.32;
  --lv-font-headline: 1.0625rem;
  --lv-leading-headline: 1.4;
  --lv-font-body: 0.9375rem;
  --lv-leading-body: 1.55;
  --lv-history-line: 1.453125rem;
  --lv-font-callout: 0.875rem;
  --lv-leading-callout: 1.45;
  --lv-font-footnote: 0.8125rem;
  --lv-leading-footnote: 1.45;
  --lv-font-caption: 0.75rem;
  --lv-leading-caption: 1.35;
  --lv-font-input: 1rem;
  --lv-weight-regular: 400;
  --lv-weight-medium: 500;
  --lv-weight-semibold: 600;
  --lv-weight-bold: 700;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--lv-bg);
  color: var(--lv-text);
  font-family: var(--lv-font-sans);
  font-size: var(--lv-font-body);
  line-height: var(--lv-leading-body);
  text-align: left;
  -webkit-font-smoothing: antialiased;
  text-size-adjust: 100%;
}
.lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }
.lv-page :is(button, input, textarea, select):not(.lv-dsh-dock *) { font-family: inherit; }
.lv-page button:not(.lv-dsh-dock *) { font-size: inherit; line-height: inherit; }
.lv-page button { -webkit-tap-highlight-color: transparent; }
.lv-page :where(button, a, input, select, textarea, [tabindex]):not(.lv-dsh-dock *):focus-visible { outline: 3px solid var(--lv-accent); outline-offset: 2px; }
.lv-page :where(button, input, select, textarea):not(.lv-dsh-dock *):disabled { cursor: not-allowed; opacity: .45; }
.lv-page [aria-busy='true']:not(.lv-dsh-dock *) { cursor: progress; }
.lv-sr-only { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.lv-skip-link { position: fixed; top: 8px; left: 8px; z-index: 11000; transform: translateY(-180%); display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); text-decoration: none; box-shadow: var(--lv-shadow-card); }
.lv-skip-link:focus { transform: translateY(0); }
.lv-shell { display: flex; flex-direction: column; width: 100%; max-width: 1280px; height: 100%; min-height: 0; margin: 0 auto; overflow: hidden; --lv-gutter: 32px; padding: max(28px, env(safe-area-inset-top)) max(var(--lv-gutter), env(safe-area-inset-right)) max(40px, env(safe-area-inset-bottom)) max(var(--lv-gutter), env(safe-area-inset-left)); }
.lv-header, .lv-tabs, .lv-stats, .lv-footer { flex: none; }
.lv-tabpanel { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; overflow: hidden; border-radius: var(--lv-radius-l); }
.lv-page-slot { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.lv-page-slot--calendar { overflow: hidden; }
.lv-page-slot[hidden] { display: none !important; }

/* Header */
.lv-header { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--lv-space-4) var(--lv-space-6); flex-wrap: wrap; margin-bottom: var(--lv-space-5); }
.lv-heading { min-width: 0; flex: 1 1 360px; }
.lv-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2); margin: 0 0 var(--lv-space-2); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .03em; }
.lv-demo { display: inline-flex; align-items: center; min-height: 24px; padding: 0 var(--lv-space-2); border: 1px solid var(--lv-border); border-radius: 999px; background: transparent; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); letter-spacing: 0; }
.lv-title { margin: 0; font-size: var(--lv-font-large-title); line-height: var(--lv-leading-large-title); font-weight: var(--lv-weight-bold); letter-spacing: -.02em; }
.lv-head-actions { display: flex; align-items: center; gap: var(--lv-space-3); flex-wrap: wrap; }
.lv-date-chip { display: inline-flex; align-items: center; gap: var(--lv-space-2); min-height: 44px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); }
.lv-date-chip svg { flex: none; }
.lv-refresh-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); min-height: 44px; padding: 0 var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); cursor: pointer; transition: background .14s ease, border-color .14s ease; }
.lv-refresh-btn:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-refresh-btn:disabled { cursor: progress; opacity: .6; }
.lv-spin { animation: lv-spin .8s linear infinite; }

/* Tabs */
.lv-tabs { display: flex; align-items: stretch; gap: var(--lv-space-1); margin: 0 0 var(--lv-space-5); border-bottom: 1px solid var(--lv-border); overflow-x: auto; scrollbar-width: none; }
.lv-tabs::-webkit-scrollbar { display: none; }
.lv-tab { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); flex: none; min-height: 48px; padding: 0 var(--lv-space-4); border: 0; border-radius: var(--lv-radius-m) var(--lv-radius-m) 0 0; background: transparent; color: var(--lv-text-2); font-size: var(--lv-font-body); font-weight: var(--lv-weight-medium); cursor: pointer; transition: background .14s ease, color .14s ease; }
.lv-tab:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-tab:focus-visible { outline-offset: -3px; }
.lv-tab.is-active { color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); background: var(--lv-accent-soft); }
.lv-tab.is-active::after { content: ''; position: absolute; left: 12px; right: 12px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--lv-accent); }

/* Summary cards */
.lv-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--lv-space-3); margin-bottom: var(--lv-space-6); }
.lv-stat { display: flex; flex-direction: column; min-width: 0; min-height: 116px; padding: var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); color: inherit; text-align: left; }
.lv-stat-label { display: flex; align-items: center; gap: var(--lv-space-2); margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-stat-label svg { flex: none; color: var(--lv-text-2); }
.lv-stat--blue .lv-stat-label svg { color: var(--lv-accent-text); }
.lv-stat--amber .lv-stat-label svg { color: var(--lv-warning-text); }
.lv-stat-value { display: flex; align-items: baseline; gap: var(--lv-space-2); margin-top: var(--lv-space-2); font-size: var(--lv-font-display); line-height: 1.1; font-weight: var(--lv-weight-bold); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.lv-stat-value--date { font-size: var(--lv-font-title-3); line-height: var(--lv-leading-title-3); }
.lv-stat-unit { color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); letter-spacing: 0; }
.lv-stat-note { margin: auto 0 0; padding-top: var(--lv-space-3); color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-stat--action { appearance: none; font: inherit; color: inherit; cursor: pointer; border-color: var(--lv-control-border); transition: border-color .14s ease, background .14s ease; }
.lv-stat--action:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-stat-go { display: inline-flex; margin-left: auto; color: var(--lv-text-2); }

/* Section headings */
.lv-sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--lv-space-3) var(--lv-space-6); flex-wrap: wrap; margin-bottom: var(--lv-space-4); }
.lv-sec-lead { min-width: 0; }
.lv-sec-title { display: flex; align-items: center; gap: var(--lv-space-2); flex-wrap: wrap; margin: 0; font-size: var(--lv-font-title-2); line-height: var(--lv-leading-title-2); font-weight: var(--lv-weight-semibold); letter-spacing: -.01em; }
.lv-sec-sub { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-sec-actions { display: flex; align-items: center; justify-content: flex-end; gap: var(--lv-space-3); flex-wrap: wrap; min-width: 0; }
.lv-view-select-wrap { position: relative; display: inline-flex; align-items: center; flex: none; }
.lv-view-select { appearance: none; -webkit-appearance: none; min-height: var(--lv-touch); min-width: 96px; padding: 0 34px 0 var(--lv-space-3); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); line-height: 1.2; cursor: pointer; transition: border-color .14s ease, background .14s ease; }
.lv-view-select:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-view-select-icon { position: absolute; right: var(--lv-space-2); color: var(--lv-text-2); pointer-events: none; }
.lv-legend { display: inline-flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-3); margin: 0; padding: 0; list-style: none; color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-legend li { display: inline-flex; align-items: center; gap: var(--lv-space-1); white-space: nowrap; }
.lv-legend-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--lv-accent-text); }

/* Month calendar */
.lv-month-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 340px); grid-template-rows: minmax(0, 1fr); flex: 1 1 auto; min-height: 0; gap: var(--lv-space-5); align-items: stretch; }
.lv-month-section { min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.lv-month-toolbar { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3) var(--lv-space-4); flex-wrap: wrap; margin-bottom: var(--lv-space-3); }
.lv-month-nav { display: flex; align-items: center; gap: var(--lv-space-2); flex-wrap: wrap; }
.lv-nav-btn { width: var(--lv-touch); height: var(--lv-touch); }
.lv-month-title { margin: 0 var(--lv-space-1); font-size: var(--lv-font-title-3); line-height: var(--lv-leading-title-3); font-weight: var(--lv-weight-semibold); letter-spacing: -.01em; }
.lv-today-btn { display: inline-flex; align-items: center; justify-content: center; min-height: var(--lv-touch); padding: 0 var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-today-btn:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-month-meta { display: flex; align-items: center; gap: var(--lv-space-3); flex-wrap: wrap; }
.lv-month-wrap { min-width: 0; overflow: visible; }
.lv-weekdays { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; min-width: 0; margin: 0 0 4px; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); text-align: center; }
/* Fixed row height keeps every month day cell the same near-square size regardless of event or task count. */
.lv-month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: 114px; gap: 6px; min-width: 0; }
.lv-month.is-week { grid-auto-rows: clamp(260px, 40vh, 420px); }
.lv-day { display: flex; flex-direction: column; gap: 2px; min-width: 0; height: 100%; min-height: 0; overflow: hidden; padding: 2px 5px; border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); color: var(--lv-text); cursor: pointer; transition: border-color .14s ease, background .14s ease; }
.lv-day:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-month .lv-day.is-today { border-color: var(--lv-accent); background: var(--lv-surface); }
.lv-month .lv-day.is-outside { background: transparent; border-color: var(--lv-divider); }
.lv-month .lv-day.is-outside .lv-day-date { color: var(--lv-text-3); }
.lv-day-overflow { flex: none; display: inline-flex; align-items: center; justify-content: center; margin-left: auto; min-height: 18px; padding: 0 5px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-fill); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lv-month .lv-day-head:focus-visible { outline-offset: -3px; }
.lv-day-head { flex: none; display: flex; align-items: center; justify-content: flex-start; gap: var(--lv-space-1); width: 100%; min-height: 28px; padding: 0; border: 0; border-radius: var(--lv-radius-s); background: transparent; color: inherit; text-align: left; cursor: pointer; }
.lv-day-date { color: var(--lv-text); font-size: var(--lv-font-headline); font-weight: var(--lv-weight-semibold); line-height: 1.25; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lv-month .lv-day.is-today .lv-day-date { display: inline-grid; place-items: center; min-width: 28px; height: 28px; padding: 0 5px; border-radius: 999px; background: var(--lv-accent-text); color: var(--dsw-alias-label-primary-foreground); }
.lv-day-tasks { flex: none; display: flex; flex-direction: column; gap: 2px; min-height: 0; margin-top: 0; min-width: 0; }
.lv-day-events { flex: none; display: flex; flex-direction: column; gap: 2px; min-height: 0; margin-top: 0; min-width: 0; }
.lv-event { display: flex; align-items: center; gap: 3px; width: 100%; height: 18px; min-width: 0; min-height: 18px; padding: 0 5px; border: 0; border-radius: var(--lv-radius-s); background: var(--lv-fill); color: var(--lv-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-caption); text-align: left; cursor: pointer; }
.lv-event--task { background: var(--lv-success-soft); }
.lv-event--task .lv-event-mark { color: var(--lv-success-text); }
.lv-day-task-title { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text); font-weight: var(--lv-weight-medium); }
.lv-day-task.is-done .lv-day-task-title { color: var(--lv-success-text); text-decoration: line-through; }
.lv-task-box { display: inline-block; width: 10px; height: 10px; border: 1px solid var(--lv-success-text); border-radius: 2px; background: transparent; }
.lv-event:active { background: var(--lv-fill-strong); }
.lv-event.is-done { background: var(--lv-success-soft); }
.lv-event-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 12px; height: 12px; color: var(--lv-accent-text); }
.lv-event.is-done .lv-event-mark { color: var(--lv-success-text); }
.lv-event-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--lv-accent-text); }
.lv-event-name { display: flex; align-items: baseline; gap: 3px; flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; }
.lv-event-customer { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text); font-weight: var(--lv-weight-semibold); }
.lv-event-sep { flex: none; color: var(--lv-text-3); font-weight: var(--lv-weight-regular); }
.lv-event-title { flex: 1 1 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-regular); }

/* Today to-do panel */
.lv-todo-panel { display: flex; flex-direction: column; min-width: 0; align-self: stretch; min-height: 0; overflow: hidden; padding: var(--lv-space-5); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-todo-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--lv-space-3); }
.lv-todo-title { margin: 0; font-size: var(--lv-font-title-3); line-height: var(--lv-leading-title-3); font-weight: var(--lv-weight-semibold); letter-spacing: -.01em; }
.lv-todo-date { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-todo-count { flex: none; margin-top: var(--lv-space-1); padding: 2px var(--lv-space-2); border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-bg); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-variant-numeric: tabular-nums; white-space: nowrap; }
.lv-progress-track { height: 6px; margin-top: var(--lv-space-4); overflow: hidden; border-radius: 999px; background: var(--lv-fill); }
.lv-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--lv-accent); transition: width .2s ease; }
.lv-progress-fill.is-complete { background: var(--lv-success-text); }
.lv-todo-list { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; gap: 2px; margin: var(--lv-space-3) calc(var(--lv-space-2) * -1) 0; padding: 0; list-style: none; }
.lv-task { display: flex; align-items: flex-start; gap: var(--lv-space-2); width: 100%; min-height: var(--lv-touch); padding: var(--lv-space-2); border: 0; border-radius: var(--lv-radius-m); background: transparent; color: inherit; text-align: left; cursor: pointer; transition: background .12s ease; }
.lv-task:active:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-active); }
.lv-task[aria-disabled='true'] { cursor: progress; opacity: .65; }
.lv-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 20px; height: 20px; margin-top: 2px; border: 1.5px solid var(--lv-control-border); border-radius: 6px; background: var(--lv-bg); color: var(--dsw-alias-label-primary-inverted); transition: background .12s ease, border-color .12s ease; }
.lv-task[aria-checked='true'] .lv-check { border-color: var(--lv-accent); background: var(--lv-accent); }
.lv-task-time { flex: none; min-width: 44px; padding-top: 1px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
.lv-task-body { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; min-width: 0; }
.lv-task-title { color: var(--lv-text); font-size: var(--lv-font-body); line-height: var(--lv-leading-body); overflow-wrap: anywhere; }
.lv-task[aria-checked='true'] .lv-task-title { color: var(--lv-text-2); text-decoration: line-through; text-decoration-thickness: 1px; }
.lv-task-tag { display: inline-flex; align-items: center; max-inline-size: 100%; height: 20px; padding: 0 var(--lv-space-1); overflow: hidden; border: 1px solid var(--lv-border); border-radius: 5px; color: var(--lv-text-2); font-size: var(--lv-font-caption); text-overflow: ellipsis; white-space: nowrap; font-weight: var(--lv-weight-medium); line-height: 1; }
.lv-todo-done { display: flex; align-items: center; gap: var(--lv-space-2); margin: var(--lv-space-3) 0 0; color: var(--lv-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-todo-done svg { flex: none; color: var(--lv-success-text); }
.lv-todo-empty { display: flex; flex-direction: column; align-items: center; gap: var(--lv-space-1); padding: var(--lv-space-8) var(--lv-space-4); text-align: center; }
.lv-todo-empty-icon { display: grid; place-items: center; width: 44px; height: 44px; margin-bottom: var(--lv-space-1); border-radius: 12px; background: var(--lv-muted); color: var(--lv-text-2); }
.lv-todo-empty-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); }
.lv-todo-empty-text { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }

/* Empty states */
.lv-empty-card { display: flex; align-items: flex-start; gap: var(--lv-space-3); padding: var(--lv-space-5); border: 1px dashed var(--lv-border-strong); border-radius: var(--lv-radius-l); background: transparent; color: var(--lv-text-2); }
.lv-empty-icon { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 10px; background: var(--lv-muted); color: var(--lv-text-2); }
.lv-empty-copy { min-width: 0; }
.lv-empty-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-body); }
.lv-empty-hint { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }

/* Footer */
.lv-footer { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2) var(--lv-space-5); flex-wrap: wrap; margin-top: var(--lv-space-8); padding-top: var(--lv-space-4); border-top: 1px solid var(--lv-border); color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-footer strong { color: var(--lv-text); font-weight: var(--lv-weight-semibold); }

/* Buttons */
.lv-btn-primary, .lv-btn-secondary, .lv-btn-danger { display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); min-height: var(--lv-touch); padding: 0 var(--lv-space-4); border: 1px solid transparent; border-radius: var(--lv-radius-m); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, border-color .14s ease, opacity .14s ease; }
.lv-btn-primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); }
.lv-btn-primary:active:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.lv-btn-secondary { border-color: var(--lv-control-border); background: var(--lv-raised); color: var(--lv-text); }
.lv-btn-secondary:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-btn-danger { border-color: var(--lv-danger-border); background: var(--lv-danger-soft); color: var(--lv-danger-text); }
.lv-btn-danger:active:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }
.lv-btn-small { min-height: var(--lv-touch); padding: 0 var(--lv-space-3); font-size: var(--lv-font-footnote); }
.lv-icon-btn { display: grid; place-items: center; flex: none; width: var(--lv-touch); height: var(--lv-touch); padding: 0; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--lv-text-2); cursor: pointer; transition: background .14s ease, color .14s ease; }
.lv-icon-btn:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); color: var(--lv-text); }
.lv-icon-btn:disabled { opacity: .45; cursor: not-allowed; }

/* Search */
.lv-search-field { position: relative; display: flex; align-items: center; flex: 0 1 280px; width: 280px; min-width: 0; max-width: 100%; }
.lv-search-icon { position: absolute; left: 12px; z-index: 1; display: flex; align-items: center; color: var(--lv-text-2); pointer-events: none; }
.lv-search-input { width: 100%; min-height: var(--lv-touch); padding: 0 44px 0 40px; border: 1px solid var(--lv-control-border); appearance: none; -webkit-appearance: none; border-radius: var(--lv-radius-m); background: var(--lv-bg); color: var(--lv-text); font: inherit; font-size: var(--lv-font-input); line-height: 1.4; transition: border-color .14s ease, box-shadow .14s ease; }
.lv-search-input::placeholder { color: var(--lv-text-2); opacity: 1; }
.lv-search-input::-webkit-search-cancel-button { display: none; }
.lv-search-input:focus-visible { outline: none; border-color: var(--lv-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--lv-accent) 22%, transparent); }
.lv-search-clear { position: absolute; right: 0; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--lv-text-2); cursor: pointer; }
.lv-search-clear:active { background: var(--dsw-alias-interactive-bg-active); }

/* Month layout used by the calendar */
.lv-cases-page, .lv-customers-page, .lv-todos-page { min-width: 0; }
.lv-case-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--lv-space-3); }
.lv-case { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, background .14s ease; }
.lv-case:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-case.is-closed { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, var(--lv-surface)); }
.lv-case-head { display: flex; align-items: center; gap: var(--lv-space-3); min-width: 0; }
.lv-avatar { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: var(--lv-radius-m); background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: 1; }
.lv-avatar--claim { background: var(--lv-muted); color: var(--lv-text); }
.lv-avatar--closed { background: var(--lv-muted); color: var(--lv-text-2); }
.lv-avatar--customer { background: var(--lv-muted); color: var(--lv-text); }
.lv-case-titles { min-width: 0; flex: 1; }
.lv-case-name, .lv-case-sub { display: block; }
.lv-case-name { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--lv-font-headline); line-height: 1.35; font-weight: var(--lv-weight-semibold); letter-spacing: -.005em; }
.lv-case-sub { margin: 2px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-case-number { display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); font-variant-numeric: tabular-nums; }
.lv-status { flex: none; display: inline-flex; align-items: center; min-height: 24px; padding: 0 var(--lv-space-2); border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-bg); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); line-height: 1; white-space: nowrap; }
.lv-case-head .lv-status { margin-left: auto; }
.lv-status.is-closed { border-color: var(--lv-success-border); background: var(--lv-success-soft); color: var(--lv-success-text); }
.lv-status.is-soon { border-color: var(--lv-warning-border); background: var(--lv-warning-soft); color: var(--lv-warning-text); }
.lv-tier { min-inline-size: 28px; justify-content: center; font-weight: var(--lv-weight-semibold); }
.lv-status.lv-tier--a { border-color: var(--lv-success-border); background: var(--lv-success-soft); color: var(--lv-success-text); }
.lv-status.lv-tier--b { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-status.lv-tier--c { border-color: var(--lv-warning-border); background: var(--lv-warning-soft); color: var(--lv-warning-text); }
.lv-status.lv-tier--d { border-color: var(--lv-border-strong); background: var(--lv-fill); color: var(--lv-text-2); }
.lv-case-body { display: flex; flex-direction: column; gap: var(--lv-space-1); min-height: 68px; margin-top: var(--lv-space-3); padding-top: var(--lv-space-3); border-top: 1px solid var(--lv-divider); }
.lv-case-label { color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .04em; line-height: var(--lv-leading-caption); }
.lv-case-next { margin: 0; color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-body); overflow-wrap: anywhere; }
.lv-case-closed { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); }
.lv-case-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2); margin-top: var(--lv-space-3); }
.lv-due { display: inline-flex; align-items: center; gap: var(--lv-space-1); min-width: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-footnote); }
.lv-due strong { color: var(--lv-text); font-weight: var(--lv-weight-semibold); font-variant-numeric: tabular-nums; }
.lv-due svg { flex: none; }
.lv-case-link { display: inline-flex; align-items: center; gap: 2px; flex: none; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); white-space: nowrap; }

/* Customers */
.lv-customer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--lv-space-3); }
.lv-customer { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, background .14s ease; }
.lv-customer:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-customer-head { display: flex; align-items: center; gap: var(--lv-space-3); min-width: 0; }
.lv-customer-body { display: flex; flex-direction: column; gap: var(--lv-space-1); min-height: 52px; margin-top: var(--lv-space-3); padding-top: var(--lv-space-3); border-top: 1px solid var(--lv-divider); }
.lv-customer-meta { color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-footnote); }
.lv-customer-next { color: var(--lv-text); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); overflow-wrap: anywhere; }

/* To-dos management */
.lv-todo-category { margin-bottom: var(--lv-space-6); }
.lv-todo-category-head { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2); margin-bottom: var(--lv-space-3); }
.lv-category-rename { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2); flex: 1 1 260px; min-width: 0; }
.lv-category-rename-input { flex: 1 1 160px; min-width: 0; max-inline-size: 340px; }
.lv-category-trigger { position: relative; display: inline-flex; align-items: center; gap: var(--lv-space-1); min-height: var(--lv-touch); margin: 0; padding: 0 var(--lv-space-1); border: 0; border-radius: var(--lv-radius-s); background: transparent; color: inherit; font: inherit; line-height: inherit; text-align: left; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
.lv-category-trigger:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-category-trigger.is-pressing { background: var(--lv-fill); }
.lv-category-trigger.is-pressing .lv-category-pencil { opacity: 1; }
.lv-hold-ring { position: absolute; left: -3px; top: -3px; width: calc(100% + 6px); height: calc(100% + 6px); overflow: visible; pointer-events: none; opacity: 0; }
.lv-hold-ring rect { fill: none; stroke: var(--lv-accent); stroke-width: 2; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: 100; }
.lv-category-trigger.is-pressing .lv-hold-ring { opacity: 1; }
.lv-category-trigger.is-pressing .lv-hold-ring rect { animation: lv-hold-ring .5s linear forwards; }
@keyframes lv-hold-ring { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
.lv-category-pencil { flex: none; color: var(--lv-text-3); opacity: 0; transition: opacity .12s ease; }
.lv-category-trigger:focus-visible .lv-category-pencil, .lv-category-trigger:active .lv-category-pencil { opacity: 1; }
.lv-category-error { margin: calc(-1 * var(--lv-space-2)) 0 var(--lv-space-3); }
.lv-todo-category-title { margin: 0; font-size: var(--lv-font-headline); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-headline); }
.lv-todo-routines { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--lv-space-3); }
.lv-routine-card { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3); min-height: 68px; padding: var(--lv-space-3) var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); color: inherit; text-align: left; cursor: pointer; font: inherit; transition: border-color .14s ease, background .14s ease; }
.lv-routine-card:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-routine-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lv-routine-title { font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-body); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-routine-meta { font-size: var(--lv-font-footnote); color: var(--lv-text-2); line-height: var(--lv-leading-footnote); }
.lv-routine-repeat { flex: none; display: inline-flex; align-items: center; gap: var(--lv-space-1); color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); white-space: nowrap; }
.lv-todo-search-wrap { min-width: 0; }
.lv-todo-leaving { margin-top: var(--lv-space-3); }
.is-search-hit { animation: lv-search-hit .18s ease-out both; }
.lv-search-leaving { pointer-events: none; animation: lv-search-leave .16s ease-in forwards; }
@keyframes lv-search-hit { from { opacity: .55; } to { opacity: 1; } }
@keyframes lv-search-leave { from { opacity: 1; transform: translate3d(0, 0, 0); } to { opacity: 0; transform: translate3d(-12px, 0, 0); } }

/* Card long-press, action menu and edit-case details */
.lv-case.lv-hold-card, .lv-customer.lv-hold-card, .lv-routine-card.lv-hold-card { position: relative; }
.lv-hold-card { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; touch-action: manipulation; }
.lv-hold-card.is-holding { animation: lv-card-shake .1s linear .07s infinite alternate; }
.lv-hold-card.is-holding .lv-hold-ring { opacity: 0; animation: lv-ring-appear 0s linear .2s forwards; }
.lv-hold-card.is-holding .lv-hold-ring rect { animation: lv-hold-ring .3s linear .2s forwards; }
@keyframes lv-card-shake { from { transform: translateX(-1.4px) rotate(-.35deg); } to { transform: translateX(1.4px) rotate(.35deg); } }
.lv-hold-line { position: absolute; left: var(--lv-space-4); right: var(--lv-space-4); bottom: 1px; height: 2px; overflow: hidden; border-radius: 999px; pointer-events: none; opacity: 0; }
.lv-hold-line-fill { display: block; width: 100%; height: 100%; border-radius: inherit; background: var(--lv-accent); transform-origin: left center; transform: scaleX(0); }
.lv-hold-card.is-holding .lv-hold-line { opacity: 1; }
.lv-hold-card.is-holding .lv-hold-line-fill { animation: lv-hold-line .5s linear forwards; }
@keyframes lv-hold-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes lv-ring-appear { to { opacity: 1; } }
.lv-routine-toggles { align-self: end; min-height: var(--lv-touch); }
.lv-menu-layer { position: fixed; inset: 0; z-index: 9700; }
.lv-card-menu { position: fixed; box-sizing: border-box; display: flex; flex-direction: column; gap: var(--lv-space-2); max-block-size: calc(100vh - 16px); overflow-y: auto; padding: var(--lv-space-3); border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-l); background: var(--lv-bg); color: var(--lv-text); box-shadow: var(--lv-shadow-sheet); outline: none; }
.lv-card-menu:focus { outline: none; }
.lv-menu-eyebrow { display: flex; align-items: center; gap: var(--lv-space-1); margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-caption); letter-spacing: .02em; }
.lv-menu-title { margin: 0; font-size: var(--lv-font-headline); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-headline); overflow-wrap: anywhere; }
.lv-menu-text { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-menu-actions { display: flex; flex-direction: column; gap: 2px; margin-top: var(--lv-space-1); }
.lv-menu-item { display: flex; align-items: center; gap: var(--lv-space-2); width: 100%; min-height: var(--lv-touch); padding: var(--lv-space-2) var(--lv-space-3); border: 0; border-radius: var(--lv-radius-m); background: transparent; color: var(--lv-text); font: inherit; font-size: var(--lv-font-callout); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-callout); text-align: left; cursor: pointer; }
.lv-menu-item svg { flex: none; color: var(--lv-text-2); }
.lv-menu-item:hover, .lv-menu-item:active { background: var(--lv-fill); }
.lv-menu-item:focus-visible { outline: 3px solid var(--lv-accent); outline-offset: 2px; }
.lv-menu-item.is-danger { color: var(--lv-danger-text); }
.lv-menu-item.is-danger svg { color: var(--lv-danger-text); }
.lv-menu-item.is-danger:hover, .lv-menu-item.is-danger:active { background: var(--lv-danger-soft); }
.lv-menu-item:disabled { opacity: .55; cursor: default; }

.lv-view-toggle { flex: none; gap: var(--lv-space-1); padding: 0 var(--lv-space-3); white-space: nowrap; }

/* Tag chips */
.lv-tag-chip { display: inline-flex; align-items: center; flex: none; max-width: 150px; height: 20px; padding: 0 var(--lv-space-2); border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-caption); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lv-case-meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-1); min-width: 0; margin-top: 2px; }
.lv-case-meta-row .lv-case-number { margin-top: 0; flex: none; }

/* Vertical list views: compact two-line HIG inset rows */
.lv-list-view { display: flex; flex-direction: column; border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-list-row { display: flex; align-items: center; gap: var(--lv-space-3); width: 100%; min-height: 64px; min-width: 0; padding: var(--lv-space-3) var(--lv-space-4); border: 0; border-bottom: 1px solid var(--lv-divider); border-radius: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.lv-list-row:first-child { border-top-left-radius: calc(var(--lv-radius-l) - 1px); border-top-right-radius: calc(var(--lv-radius-l) - 1px); }
.lv-list-row:last-child { border-bottom: 0; border-bottom-left-radius: calc(var(--lv-radius-l) - 1px); border-bottom-right-radius: calc(var(--lv-radius-l) - 1px); }
.lv-list-row.lv-hold-card { position: relative; }
.lv-list-row:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-list-row .lv-avatar { width: 36px; height: 36px; border-radius: 50%; font-size: var(--lv-font-footnote); }
.lv-list-main { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; min-width: 0; }
.lv-list-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2); row-gap: 4px; min-width: 0; }
.lv-list-title { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-callout); letter-spacing: -.005em; }
.lv-list-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-list-side { display: flex; align-items: center; flex: none; gap: var(--lv-space-2); }
.lv-list-side .lv-due { white-space: nowrap; }
.lv-list-chevron { flex: none; color: var(--lv-text-3); }
.lv-case-row.is-closed .lv-list-title { color: var(--lv-text-2); }
.lv-routine-row .lv-list-main { flex: 1 1 auto; }
@media (hover: hover) {
  .lv-list-row:hover { background: var(--lv-surface-hover); }
}

/* To-do list view: Apple-style inset grouped list, vertical sections by category */
.lv-todo-groups { display: flex; flex-direction: column; gap: var(--lv-space-6); min-width: 0; }
.lv-todo-groups > .lv-todo-category { min-width: 0; margin-bottom: 0; }
.lv-todo-group-head { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2); margin-bottom: var(--lv-space-1); padding: 0 var(--lv-space-2); }
.lv-todo-group-head .lv-todo-category-title { color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); font-weight: var(--lv-weight-semibold); letter-spacing: .02em; }
.lv-todo-group-head .lv-category-trigger { color: var(--lv-text-2); }
.lv-todo-group-head .lv-count-badge { border-color: transparent; background: transparent; padding: 0; color: var(--lv-text-3); }
.lv-todo-group-list { border-color: var(--lv-border); box-shadow: var(--lv-shadow-card); }
.lv-todo-group-list .lv-list-row { border-bottom: 0; }
.lv-todo-group-list .lv-list-row:not(:last-child)::after { content: ''; position: absolute; left: 64px; right: 0; bottom: 0; height: 1px; background: var(--lv-divider); pointer-events: none; }
.lv-todo-group .lv-category-error { margin: calc(-1 * var(--lv-space-1)) var(--lv-space-2) var(--lv-space-2); }
.lv-routine-icon { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; background: var(--lv-accent-soft); color: var(--lv-accent-text); }
@media (max-width: 430px) {
  .lv-list-row { gap: var(--lv-space-2); min-height: 60px; padding: var(--lv-space-2) var(--lv-space-3); }
  .lv-list-row .lv-avatar { width: 32px; height: 32px; }
  .lv-list-side .lv-status { min-height: 22px; font-size: var(--lv-font-caption); }
  .lv-list-sub { font-size: var(--lv-font-caption); }
  .lv-todo-group-list .lv-list-row:not(:last-child)::after { left: 52px; }
  .lv-routine-icon { width: 32px; height: 32px; }
}

/* Customer read-only detail, visit records and tag combobox */
.lv-tag-chips { display: inline-flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-1); min-width: 0; }
.lv-visit-head, .lv-customer-info-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--lv-space-2) var(--lv-space-3); margin-bottom: var(--lv-space-3); }
.lv-visit-head .lv-mini-title, .lv-customer-info-head .lv-mini-title { margin: 0; }
.lv-visit-add { flex: none; box-sizing: border-box; height: var(--lv-history-line); min-height: 0; padding: 0 var(--lv-space-2); border-radius: 999px; line-height: 1; }
.lv-customer-edit { flex: none; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-1); height: var(--lv-history-line); min-height: 0; padding: 0 var(--lv-space-2); border: 1px solid var(--lv-control-border); border-radius: 999px; background: var(--lv-raised); color: var(--lv-text); font: inherit; font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1; white-space: nowrap; cursor: pointer; }
.lv-customer-edit:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-visit-section { min-width: 0; }
.lv-visit-body { display: flex; flex-direction: column; gap: 2px; margin-top: var(--lv-space-1); }
.lv-visit-line { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); overflow-wrap: anywhere; }
.lv-multi-tags { display: flex; flex-wrap: wrap; gap: var(--lv-space-2); margin-bottom: var(--lv-space-2); }
.lv-tag-selected { display: inline-flex; align-items: center; gap: 2px; height: 32px; padding: 0 4px 0 var(--lv-space-3); border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); line-height: var(--lv-leading-footnote); }
.lv-tag-selected-text { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-tag-remove { position: relative; display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; cursor: pointer; }
.lv-tag-remove::after { content: ''; position: absolute; inset: -6px; }
.lv-tag-remove:hover { background: var(--lv-fill-strong); }
.lv-tag-filter { position: relative; flex: 0 1 auto; min-width: 0; }
.lv-tag-filter.is-open { z-index: 8; }
.lv-tag-filter-btn { max-width: 240px; justify-content: flex-start; gap: var(--lv-space-1); }
.lv-tag-filter.has-selection .lv-tag-filter-btn { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-tag-filter-btn:disabled { cursor: default; opacity: .55; }
.lv-tag-filter-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-filter-chevron { flex: none; transform: rotate(90deg); transition: transform .14s ease; }
.lv-tag-filter.is-open .lv-filter-chevron { transform: rotate(-90deg); }
.lv-tag-filter-panel { position: absolute; z-index: 40; top: calc(100% + 4px); right: 0; width: 264px; max-width: calc(100vw - 32px); padding: 4px; border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-m); background: var(--lv-raised); box-shadow: var(--lv-shadow-card); }
.lv-tag-filter-list { max-height: 264px; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.lv-tag-filter-option { display: flex; align-items: center; gap: var(--lv-space-2); min-height: var(--lv-touch); padding: 0 var(--lv-space-3); border-radius: var(--lv-radius-s); color: var(--lv-text); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); cursor: pointer; }
.lv-tag-filter-option.is-active { background: var(--lv-accent-soft); }
.lv-tag-filter-option.is-selected .lv-tag-filter-option-name { font-weight: var(--lv-weight-semibold); }
.lv-tag-filter-option-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lv-tag-filter-option-count { flex: none; color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); font-variant-numeric: tabular-nums; }
.lv-tag-filter-note { margin: var(--lv-space-1) 0 0; padding: var(--lv-space-2) var(--lv-space-3) var(--lv-space-1); border-top: 1px solid var(--lv-divider); color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); }
@media (max-width: 560px) { .lv-tag-filter-panel { right: auto; left: 0; } }
.lv-detail--wide { grid-column: 1 / -1; }
.lv-detail--notes dd { white-space: pre-wrap; overflow-wrap: anywhere; }
.lv-customer-details { margin: 0; }
.lv-combobox-option.is-create { border-top: 1px solid var(--lv-divider); margin-top: 2px; }
.lv-combobox-option.is-create .lv-combobox-option-name { color: var(--lv-accent-text); }

/* Dialogs and sheets */
.lv-overlay, .lv-day-overlay { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; padding: max(24px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left)); background: var(--dsw-alias-bg-mask-3); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); animation: lv-fade .18s ease-out; }
.lv-overlay { z-index: 9200; }
.lv-dialog { position: relative; display: flex; flex-direction: column; width: min(760px, 100%); max-height: min(88vh, 880px); max-height: min(88dvh, 880px); overflow: hidden; border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-xl); background: var(--lv-bg); box-shadow: var(--lv-shadow-sheet); animation: lv-sheet-in .22s cubic-bezier(.22, .8, .3, 1); outline: none; overscroll-behavior: contain; }
.lv-dialog:focus { outline: none; }
.lv-dialog-close { position: absolute; top: 12px; right: 12px; z-index: 3; width: var(--lv-touch); height: var(--lv-touch); background: var(--lv-fill); }
.lv-dialog-back { display: inline-flex; align-items: center; gap: var(--lv-space-1); align-self: flex-start; flex: none; min-height: var(--lv-touch); margin: var(--lv-space-3) 0 0 var(--lv-space-3); padding: 0 var(--lv-space-3); border: 0; border-radius: 999px; background: transparent; color: var(--lv-text-2); font: inherit; font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-dialog-back:active { background: var(--dsw-alias-interactive-bg-active); color: var(--lv-text); }
.lv-dialog-back + .lv-dialog-head { padding-top: var(--lv-space-2); }
.lv-dialog-head { flex: none; padding: var(--lv-space-6) var(--lv-space-6) var(--lv-space-4); padding-right: 72px; border-bottom: 1px solid var(--lv-divider); }
.lv-dialog-eyebrow { display: flex; align-items: center; gap: var(--lv-space-1); margin: 0 0 var(--lv-space-2); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .03em; }
.lv-dialog-title { margin: 0; font-size: var(--lv-font-title-2); line-height: var(--lv-leading-title-2); font-weight: var(--lv-weight-semibold); letter-spacing: -.015em; overflow-wrap: anywhere; }
.lv-dialog-title--case { display: flex; align-items: center; flex-wrap: wrap; column-gap: var(--lv-space-2); row-gap: 2px; }
.lv-dialog-title-customer, .lv-dialog-title-case { min-width: 0; overflow-wrap: anywhere; }
.lv-dialog-title-sep { flex: none; inline-size: 1px; block-size: 1.05em; border-radius: 1px; background: var(--lv-control-border); }
.lv-dialog-desc { margin: var(--lv-space-2) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); }
.lv-dialog-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column; gap: var(--lv-space-5); padding: var(--lv-space-5) var(--lv-space-6) var(--lv-space-8); }
.lv-source-note { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-case-picker .lv-dialog-body { padding-top: var(--lv-space-4); }
.lv-picker-search { margin-bottom: 0; }
.lv-picker-search .lv-search-field { width: 100%; flex: 1 1 auto; max-width: none; }
.lv-picker-hint { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-case-picker .lv-case-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }

/* Day agenda */
.lv-day-overlay { z-index: 9100; }
.lv-day-modal { position: relative; display: flex; flex-direction: column; width: min(960px, 100%); max-height: min(90vh, 900px); max-height: min(90dvh, 900px); overflow: hidden; border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-xl); background: var(--lv-bg); box-shadow: var(--lv-shadow-sheet); outline: none; }
.lv-day-toolbar { flex: none; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--lv-space-2); padding: var(--lv-space-3) var(--lv-space-4); border-bottom: 1px solid var(--lv-divider); }
.lv-day-nav { display: flex; align-items: center; justify-content: center; gap: var(--lv-space-2); min-width: 0; }
.lv-day-modal-title { margin: 0; font-size: var(--lv-font-headline); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-headline); text-align: center; overflow-wrap: anywhere; }
.lv-day-close { width: var(--lv-touch); height: var(--lv-touch); }
.lv-day-actions { flex: none; display: flex; flex-wrap: wrap; gap: var(--lv-space-3); padding: var(--lv-space-3) var(--lv-space-4); border-bottom: 1px solid var(--lv-divider); }
.lv-day-action { flex: 1 1 auto; min-height: var(--lv-touch); padding: 0 var(--lv-space-3); font-size: var(--lv-font-footnote); }
.lv-day-allday { flex: none; display: flex; align-items: flex-start; gap: var(--lv-space-3); min-height: 56px; padding: var(--lv-space-3) var(--lv-space-4); border-bottom: 1px solid var(--lv-divider); }
.lv-day-allday-label { flex: none; min-width: 48px; padding-top: var(--lv-space-2); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); text-align: right; white-space: nowrap; }
.lv-day-allday-body { display: flex; flex-direction: column; flex: 1 1 auto; gap: var(--lv-space-1); min-width: 0; }
.lv-day-allday-list { display: flex; flex-wrap: wrap; gap: var(--lv-space-2); min-width: 0; }
.lv-day-allday-list.is-collapsed { max-height: calc(var(--lv-touch) * 2 + var(--lv-space-2)); overflow: hidden; }
.lv-day-allday-toggle { align-self: flex-start; display: inline-flex; align-items: center; min-height: var(--lv-touch); padding: 0 var(--lv-space-2); border: 0; border-radius: var(--lv-radius-s); background: transparent; color: var(--lv-accent-text); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-day-allday-toggle:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-day-allday-empty { padding-top: var(--lv-space-2); color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-day-chip { display: inline-flex; align-items: center; gap: var(--lv-space-1); min-height: var(--lv-touch); padding: 0 var(--lv-space-3); border: 1px solid var(--lv-control-border); border-left: 3px solid var(--lv-accent); border-radius: var(--lv-radius-s); background: var(--lv-accent-soft); color: var(--lv-text); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-day-chip:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-day-chip--task { border-left-color: var(--lv-warning-text); background: var(--lv-warning-soft); }
.lv-day-chip.is-done { color: var(--lv-text-2); text-decoration: line-through; }
.lv-day-chip-check { display: inline-flex; align-items: center; color: var(--lv-success-text); }
.lv-day-chip--task .lv-day-chip-check { color: var(--lv-warning-text); }
.lv-day-chip.is-done .lv-day-chip-check { color: var(--lv-success-text); }
.lv-day-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.lv-day-grid { position: relative; display: flex; min-height: 0; }
.lv-day-hours { flex: none; min-width: 56px; width: auto; padding-top: 0; }
.lv-day-hour-label { box-sizing: border-box; padding-right: var(--lv-space-2); text-align: right; color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: 1; font-variant-numeric: tabular-nums; }
.lv-day-track { position: relative; flex: 1; min-width: 0; border-left: 1px solid var(--lv-border); background: var(--lv-raised); }
.lv-day-track--selectable { cursor: crosshair; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.lv-day-track--selectable .lv-day-hour-line { pointer-events: none; }
.lv-day-drag { position: absolute; left: 0; right: 0; z-index: 4; border: 1.5px solid var(--lv-accent); border-radius: var(--lv-radius-s); background: var(--lv-accent-soft); pointer-events: none; }
.lv-day-drag-hint { display: flex; align-items: center; gap: var(--lv-space-1); margin: 0 0 var(--lv-space-2); padding: var(--lv-space-2) var(--lv-space-5) 0; color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); }
.lv-day-drag-hint svg { flex: none; }
.lv-binding-fieldset { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; border: 0; min-width: 0; }
.lv-binding-options { display: flex; flex-direction: column; gap: 8px; }
.lv-binding-card { display: flex; align-items: flex-start; gap: 10px; min-height: var(--lv-touch); padding: 10px 12px; border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); cursor: pointer; }
.lv-binding-card.is-selected { border-color: var(--lv-accent); background: var(--lv-accent-soft); }
.lv-binding-card input[type="radio"] { flex: none; width: 16px; height: 16px; margin: 4px 0 0; accent-color: var(--lv-accent); }
.lv-binding-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 28px; height: 28px; border-radius: 50%; background: var(--lv-fill); color: var(--lv-text-2); }
.lv-binding-card.is-selected .lv-binding-icon { color: var(--lv-accent-text); }
.lv-binding-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lv-binding-name { color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-callout); }
.lv-binding-desc { color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-event-derived, .lv-self-event-note { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-self-event-note { padding: 10px 12px; border-radius: var(--lv-radius-m); background: var(--lv-fill); }
.lv-form-actions--split { justify-content: flex-start; flex-wrap: wrap; }
.lv-form-action-spacer { flex: 1 1 auto; }
.lv-danger-text-btn { border-color: var(--lv-danger-border); color: var(--lv-danger-text); }
.lv-inline-confirm { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border: 1px solid var(--lv-danger-border); border-radius: var(--lv-radius-m); background: var(--lv-danger-soft); }
.lv-inline-confirm p { margin: 0; color: var(--lv-danger-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-inline-confirm-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--lv-space-2); }
.lv-relation-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.lv-relation-link, .lv-relation-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; padding: 0 12px; border: 1px solid var(--lv-control-border); border-radius: 999px; background: var(--lv-surface); color: var(--lv-text); font: inherit; font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-relation-link { border-color: var(--lv-accent-border); color: var(--lv-accent-text); cursor: pointer; }
.lv-relation-link:hover { background: var(--lv-accent-soft); }
.lv-relation-link:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-event--self .lv-event-customer { color: var(--lv-text-2); }
.lv-day-hour-line { position: absolute; left: 0; right: 0; border-top: 1px solid var(--lv-divider); pointer-events: none; }
.lv-day-event { position: absolute; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-height: 28px; overflow: hidden; padding: var(--lv-space-1) var(--lv-space-2); border: 1px solid var(--lv-control-border); border-left: 3px solid var(--lv-accent); border-radius: var(--lv-radius-s); background: var(--lv-accent-soft); color: var(--lv-text); text-align: left; cursor: pointer; font-family: inherit; }
.lv-day-event:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-day-event--task { border-left-color: var(--lv-warning-text); background: var(--lv-warning-soft); }
.lv-day-event.is-done { border-left-color: var(--lv-success-text); background: var(--lv-success-soft); }
.lv-day-event.is-done .lv-day-event-title { color: var(--lv-text-2); text-decoration: line-through; }
.lv-day-event-title { display: flex; align-items: center; gap: var(--lv-space-1); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); line-height: 1.35; }
.lv-day-event-title svg { flex: none; color: var(--lv-success-text); }
.lv-day-event--task .lv-day-event-title svg { color: var(--lv-warning-text); }
.lv-day-event.is-done .lv-day-event-title svg { color: var(--lv-success-text); }
.lv-day-event.is-short { justify-content: center; }
.lv-day-event-time { color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: 1.3; white-space: nowrap; font-variant-numeric: tabular-nums; }
.lv-day-now { position: absolute; left: 0; right: 0; z-index: 3; border-top: 2px solid var(--lv-danger); pointer-events: none; }

/* Fields and forms */
.lv-form-stack { display: flex; flex-direction: column; gap: var(--lv-space-4); }
.lv-form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--lv-space-3); }
.lv-form-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: var(--lv-space-3); }
.lv-form-actions .lv-btn-primary { margin-left: 0; }
.lv-form-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(144px, .8fr); align-items: start; gap: var(--lv-space-3); }
.lv-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-field-label { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-1); min-height: 18px; }
.lv-field-hint { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-required { color: var(--lv-danger-text); font-style: normal; }
.lv-category-field { min-width: 0; }
.lv-input, .lv-textarea { width: 100%; border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-bg); color: var(--lv-text); font-size: var(--lv-font-input); line-height: 1.45; outline: none; transition: border-color .12s ease, box-shadow .12s ease; }
.lv-input { min-height: var(--lv-touch); padding: 8px var(--lv-space-3); }
.lv-input[type='date'] { font-variant-numeric: tabular-nums; }
.lv-textarea { min-height: 88px; padding: 10px var(--lv-space-3); resize: vertical; }
.lv-input::placeholder, .lv-textarea::placeholder { color: var(--lv-text-2); opacity: 1; }
.lv-input:focus-visible, .lv-textarea:focus-visible { outline: none; border-color: var(--lv-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--lv-accent) 22%, transparent); }
.lv-input[aria-invalid='true'], .lv-textarea[aria-invalid='true'] { border-color: var(--lv-danger); }
.lv-input:disabled, .lv-textarea:disabled { opacity: .6; cursor: not-allowed; }
select.lv-input { appearance: auto; }
.lv-combobox { position: relative; }
.lv-combobox.is-open { z-index: 6; }
.lv-combobox-control { position: relative; display: flex; align-items: center; }
.lv-combobox-input { padding-inline-end: 40px; }
.lv-combobox-chevron { position: absolute; right: var(--lv-space-3); display: inline-flex; color: var(--lv-text-3); pointer-events: none; transform: rotate(90deg); transition: transform .14s ease; }
.lv-combobox.is-open .lv-combobox-chevron { transform: rotate(-90deg); }
.lv-combobox-list { position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 4px); max-block-size: 220px; margin: 0; padding: 4px; overflow-y: auto; list-style: none; border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-m); background: var(--lv-raised); box-shadow: var(--lv-shadow-card); }
.lv-combobox-option { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2); min-height: var(--lv-touch); padding: 6px var(--lv-space-3); border-radius: var(--lv-radius-s); color: var(--lv-text); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); cursor: pointer; }
.lv-combobox-option.is-active { background: var(--lv-accent-soft); }
.lv-combobox-option-main { display: flex; flex-direction: column; gap: 1px; flex: 1 1 auto; min-width: 0; }
.lv-combobox-option-side, .lv-tag-filter-option-side { display: flex; align-items: center; gap: 2px; flex: none; }
.lv-combobox-option-delete, .lv-tag-filter-option-delete { position: relative; display: inline-grid; place-items: center; flex: none; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--lv-text-3); cursor: pointer; }
.lv-combobox-option-delete::after, .lv-tag-filter-option-delete::after { content: ''; position: absolute; inset: -6px; }
.lv-combobox-option-delete:hover, .lv-tag-filter-option-delete:hover { background: var(--lv-danger-soft); color: var(--lv-danger-text); }
.lv-tag-confirm-panel { padding: 8px; }
.lv-tag-confirm { display: flex; flex-direction: column; gap: 6px; padding: 4px; min-width: 0; }
.lv-tag-confirm-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-callout); overflow-wrap: anywhere; }
.lv-tag-confirm-desc { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-tag-confirm-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--lv-space-2); margin-top: 2px; }
.lv-tag-confirm-btn { flex: 1 1 auto; min-height: var(--lv-touch); padding: 0 var(--lv-space-3); }
.lv-combobox-option-name { font-weight: var(--lv-weight-medium); overflow-wrap: anywhere; }
.lv-combobox-option.is-selected .lv-combobox-option-name { font-weight: var(--lv-weight-semibold); }
.lv-combobox-option-meta { color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); }
.lv-combobox-option-check { flex: none; color: var(--lv-accent-text); }
.lv-combobox-empty { display: flex; align-items: center; min-height: var(--lv-touch); padding: 0 var(--lv-space-3); color: var(--lv-text-2); font-size: var(--lv-font-callout); }
.lv-time-row { display: flex; align-items: flex-end; gap: var(--lv-space-3); flex-wrap: wrap; }
.lv-time-selects { display: grid; grid-template-columns: repeat(2, minmax(128px, 1fr)); gap: var(--lv-space-3); flex: 1 1 280px; }
.lv-time-field { min-width: 0; }
.lv-time-pair { display: flex; align-items: center; gap: var(--lv-space-1); min-width: 0; }
.lv-time-select { flex: 1; min-width: 0; padding-left: var(--lv-space-2); padding-right: var(--lv-space-2); }
.lv-time-colon { color: var(--lv-text-2); font-weight: var(--lv-weight-semibold); }
.lv-check-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2) var(--lv-space-4); }
.lv-check-field { display: inline-flex; align-items: center; gap: var(--lv-space-2); min-height: var(--lv-touch); color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-medium); cursor: pointer; }
.lv-check-field input { width: 20px; height: 20px; accent-color: var(--lv-accent); }
.lv-check-field input:focus-visible { outline: 3px solid var(--lv-accent); outline-offset: 2px; }
.lv-date-help { color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-regular); line-height: var(--lv-leading-caption); }
.lv-date-help--inline { margin-left: auto; }
.lv-form-error { margin: 0; color: var(--lv-danger-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-form-saved { display: inline-flex; align-items: center; gap: var(--lv-space-1); color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-form-saved svg { color: var(--lv-success-text); }
.lv-form-warning { display: flex; align-items: flex-start; gap: var(--lv-space-2); margin: 0; color: var(--lv-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-form-warning svg { flex: none; margin-top: 2px; color: var(--lv-warning-text); }
.lv-form-link { display: inline-flex; align-items: center; gap: 2px; min-height: var(--lv-touch); padding: 0 var(--lv-space-1); border: 0; background: transparent; color: var(--lv-accent-text); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.lv-form-link:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-form-foot { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-2) var(--lv-space-3); }
.lv-form-foot .lv-form-error { flex: 1 1 190px; }
.lv-form-foot .lv-btn-primary { margin-left: auto; }
.lv-form-foot-actions { margin-left: auto; }
.lv-form-foot .lv-form-foot-actions .lv-btn-primary { margin-left: 0; }
.lv-category-field .lv-input { min-height: var(--lv-touch); }

/* Weekday picker */
.lv-weekday-picker { margin: 0; padding: 0; border: 0; }
.lv-weekday-options { display: flex; flex-wrap: wrap; gap: var(--lv-space-3); margin-top: var(--lv-space-2); }
.lv-weekday-option { display: inline-flex; align-items: center; gap: var(--lv-space-1); min-height: var(--lv-touch); padding: 0 var(--lv-space-3); border: 1px solid var(--lv-control-border); border-radius: 999px; font-size: var(--lv-font-footnote); cursor: pointer; }
.lv-weekday-option input { width: 18px; height: 18px; accent-color: var(--lv-accent); }
.lv-weekday-option:has(input:checked) { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); }

/* Discard confirmation */
.lv-discard { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3); flex-wrap: wrap; padding: var(--lv-space-4); border: 1px solid var(--lv-danger-border); border-radius: var(--lv-radius-m); background: var(--lv-danger-soft); }
.lv-discard-copy { min-width: 0; flex: 1 1 220px; }
.lv-discard-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); }
.lv-discard-text { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-discard-actions { display: flex; align-items: center; flex-wrap: wrap; gap: var(--lv-space-3); }

/* Cards inside dialogs */
.lv-next-card { display: flex; flex-direction: column; gap: var(--lv-space-4); padding: var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-muted); }
.lv-next-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--lv-space-3); }
.lv-next-title { margin: 0; font-size: var(--lv-font-headline); line-height: var(--lv-leading-headline); font-weight: var(--lv-weight-semibold); letter-spacing: -.005em; }
.lv-next-hint { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-next-badge { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: var(--lv-radius-m); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-case-actions { display: flex; flex-direction: column; gap: var(--lv-space-2); padding: var(--lv-space-3); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-muted); }
.lv-case-action-row { display: flex; flex-wrap: wrap; gap: var(--lv-space-3); }
.lv-case-action { display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); flex: 1 1 0; min-height: var(--lv-touch); padding: 0 var(--lv-space-3); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font: inherit; font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); cursor: pointer; transition: background .14s ease, border-color .14s ease; }
.lv-case-action:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-case-action.is-active { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-case-action--danger { color: var(--lv-danger-text); }

/* Details and history */
.lv-mini-title { display: flex; align-items: center; gap: var(--lv-space-2); margin: 0 0 var(--lv-space-3); color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); }
.lv-count-badge { display: inline-flex; align-items: center; min-height: 22px; padding: 0 var(--lv-space-2); border-radius: 999px; background: var(--lv-fill); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); font-variant-numeric: tabular-nums; }
.lv-details-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--lv-space-2); margin: 0; }
.lv-detail { min-width: 0; padding: var(--lv-space-3); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); }
.lv-detail dt { margin: 0 0 2px; color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: var(--lv-leading-caption); }
.lv-detail dd { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); overflow-wrap: anywhere; }
.lv-linked-customer { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3); flex-wrap: wrap; padding: var(--lv-space-3) var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); }
.lv-linked-customer-info { min-width: 0; }
.lv-linked-customer-name { margin: 0; font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); }
.lv-linked-customer-contact { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-linked-cases { display: flex; flex-direction: column; gap: var(--lv-space-2); margin: 0; padding: 0; list-style: none; }
.lv-linked-case { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3); width: 100%; min-height: 48px; padding: var(--lv-space-3); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); color: inherit; text-align: left; cursor: pointer; font: inherit; }
.lv-linked-case:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-linked-case-name { min-width: 0; font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); overflow-wrap: anywhere; }
.lv-linked-case-meta { flex: none; color: var(--lv-text-2); font-size: var(--lv-font-caption); white-space: nowrap; }
.lv-history-section { min-width: 0; }
.lv-history-list { margin: 0; padding: 0; list-style: none; }
.lv-history-item { display: grid; grid-template-columns: minmax(44px, auto) minmax(0, 1fr); gap: var(--lv-space-3); }
.lv-history-date { display: flex; flex-direction: column; padding-top: 2px; line-height: 1.4; }
.lv-history-date strong { color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); font-variant-numeric: tabular-nums; }
.lv-history-date span { color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-history-main { position: relative; padding: 0 0 var(--lv-space-5) var(--lv-space-4); border-left: 1px solid var(--lv-border); }
.lv-history-item:last-child .lv-history-main { padding-bottom: 0; border-left-color: transparent; }
.lv-history-main::before { content: ''; position: absolute; top: 7px; left: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--lv-text-2); box-shadow: 0 0 0 3px var(--lv-bg); }
.lv-history-item:first-child .lv-history-main::before { background: var(--lv-accent); }
.lv-history-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: var(--lv-space-2) var(--lv-space-3); }
.lv-history-main-head { min-width: 0; }
.lv-history-title { display: flex; align-items: center; gap: var(--lv-space-1); margin: 0 0 var(--lv-space-1); color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-body); overflow-wrap: anywhere; }
.lv-history-body { display: flex; flex-direction: column; gap: 2px; margin-top: var(--lv-space-1); }
.lv-history-line { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); overflow-wrap: anywhere; }
.lv-history-empty { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); }
.lv-history-event-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: nowrap; gap: var(--lv-space-2); flex: none; }
.lv-history-event-actions.is-confirming { flex-wrap: wrap; }
@media (hover: hover) and (pointer: fine) {
  .lv-history-event-item .lv-history-event-actions:not(.is-confirming) { opacity: 0; pointer-events: none; transition: opacity .12s ease; }
  .lv-history-event-item:hover .lv-history-event-actions,
  .lv-history-event-item:focus-within .lv-history-event-actions { opacity: 1; pointer-events: auto; }
}
.lv-history-action-btn, .lv-history-confirm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; box-sizing: border-box; height: var(--lv-history-line); min-height: 0; padding: 0 var(--lv-space-2); border: 1px solid var(--lv-control-border); border-radius: 999px; background: var(--lv-raised); color: var(--lv-text); font: inherit; font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1; cursor: pointer; white-space: nowrap; }
.lv-history-event-actions .lv-btn-small { box-sizing: border-box; height: var(--lv-history-line); min-height: 0; padding: 0 var(--lv-space-2); border-radius: 999px; font-size: var(--lv-font-caption); line-height: 1; }
.lv-history-action-btn:active:not(:disabled), .lv-history-confirm-btn:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }
.lv-history-action-btn--delete { border-color: var(--lv-danger-border); color: var(--lv-danger-text); }
.lv-history-confirm-btn { border-color: var(--lv-danger-border); background: var(--lv-danger-soft); color: var(--lv-danger-text); }
.lv-history-confirm-text { align-self: center; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-history-toggle { display: flex; align-items: center; justify-content: center; gap: var(--lv-space-1); width: 100%; min-height: var(--lv-touch); margin-top: var(--lv-space-3); padding: 0 var(--lv-space-3); border: 1px dashed var(--lv-border-strong); border-radius: var(--lv-radius-m); background: transparent; color: var(--lv-text-2); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); cursor: pointer; }
.lv-history-toggle:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-history-toggle-icon { transition: transform .14s ease; transform: rotate(90deg); }
.lv-history-toggle.is-expanded .lv-history-toggle-icon { transform: rotate(-90deg); }
.lv-history-inline-form { display: flex; flex-direction: column; gap: var(--lv-space-3); }
.lv-history-inline-actions { display: flex; justify-content: flex-end; gap: var(--lv-space-2); flex-wrap: wrap; }
.lv-history-item .lv-next-card { margin: 0; padding: var(--lv-space-3); }
.lv-history-item .lv-next-card .lv-next-head { margin-bottom: var(--lv-space-1); }
.lv-history-event-item.is-editing .lv-history-main { padding-bottom: var(--lv-space-3); }

/* Close / reopen cards */
.lv-closed-note { display: flex; align-items: flex-start; gap: var(--lv-space-3); padding: var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-closed-icon { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: var(--lv-radius-m); background: var(--lv-success-soft); color: var(--lv-success-text); }
.lv-closed-title { margin: 0; font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); }
.lv-closed-text { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-close-card { display: flex; flex-direction: column; gap: var(--lv-space-3); padding: var(--lv-space-4); border: 1px solid var(--lv-danger-border); border-radius: var(--lv-radius-l); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 5%, var(--lv-surface)); }
.lv-close-row { display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-3); flex-wrap: wrap; }
.lv-close-copy { min-width: 0; flex: 1 1 220px; }
.lv-close-title { margin: 0; font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); }
.lv-close-hint { margin: var(--lv-space-1) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-close-form { display: flex; flex-direction: column; gap: var(--lv-space-3); }
.lv-close-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--lv-space-3); }
.lv-reopen-card { border-color: var(--lv-success-border); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 5%, var(--lv-surface)); }

/* State views */
.lv-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--lv-space-2); min-height: 60vh; padding: var(--lv-space-10) var(--lv-space-5); text-align: center; }
.lv-state-icon { display: grid; place-items: center; width: 56px; height: 56px; margin-bottom: var(--lv-space-2); border-radius: var(--lv-radius-l); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-state-icon.is-error { background: var(--lv-danger-soft); color: var(--lv-danger-text); }
.lv-state-title { margin: 0; font-size: var(--lv-font-title-3); line-height: var(--lv-leading-title-3); font-weight: var(--lv-weight-semibold); }
.lv-state-text { max-width: 420px; margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-body); line-height: var(--lv-leading-body); }
.lv-state-detail { max-width: 520px; margin: var(--lv-space-1) 0 var(--lv-space-3); color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-spinner { width: 28px; height: 28px; margin-bottom: var(--lv-space-3); border: 3px solid var(--lv-border); border-top-color: var(--lv-accent); border-radius: 50%; animation: lv-spin .9s linear infinite; }
.lv-retry { display: inline-flex; align-items: center; gap: var(--lv-space-2); min-height: var(--lv-touch); margin-top: var(--lv-space-2); padding: 0 var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-retry:active { background: var(--dsw-alias-interactive-bg-active); }

/* Toast / transient feedback */
.lv-toast { position: fixed; z-index: 10000; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; align-items: center; gap: var(--lv-space-2); max-width: min(640px, calc(100vw - 32px)); min-height: 56px; padding: var(--lv-space-2) var(--lv-space-2) var(--lv-space-2) var(--lv-space-4); border: 1px solid var(--lv-border-strong); border-radius: var(--lv-radius-l); background: var(--dsw-alias-toast-bg, var(--lv-raised)); color: var(--dsw-alias-toast-label, var(--lv-text)); box-shadow: var(--lv-shadow-sheet); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); animation: lv-toast-in .2s ease-out; }
.lv-toast.is-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, var(--dsw-alias-toast-label, var(--lv-text))); }
.lv-toast-icon { flex: none; display: inline-flex; color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, var(--dsw-alias-toast-label, var(--lv-text))); }
.lv-toast.is-error .lv-toast-icon { color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 50%, var(--dsw-alias-toast-label, var(--lv-text))); }
.lv-toast-text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.lv-toast-retry { flex: none; min-height: var(--lv-touch); padding: 0 var(--lv-space-3); border: 1px solid color-mix(in srgb, var(--dsw-alias-toast-label, var(--lv-text)) 42%, transparent); border-radius: var(--lv-radius-m); background: transparent; color: var(--dsw-alias-toast-label, var(--lv-text)); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-toast-retry:active { background: color-mix(in srgb, var(--dsw-alias-toast-label) 14%, transparent); }
.lv-toast-close { display: grid; place-items: center; flex: none; width: var(--lv-touch); height: var(--lv-touch); padding: 0; border: 0; border-radius: 999px; background: transparent; color: inherit; opacity: .75; cursor: pointer; }
.lv-toast-close:active { background: color-mix(in srgb, var(--dsw-alias-toast-label) 14%, transparent); opacity: 1; }

/* Setup */
.lv-setup-page { min-height: 100%; display: grid; place-items: center; padding: max(40px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(40px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left)); background: var(--lv-bg); }
.lv-setup-panel { width: min(960px, 100%); display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr); overflow: hidden; border: 1px solid var(--lv-border); border-radius: 24px; background: var(--lv-surface); box-shadow: var(--lv-shadow-card); }
.lv-setup-copy { display: flex; flex-direction: column; align-items: flex-start; padding: var(--lv-space-10); }
.lv-setup-brand { display: flex; align-items: center; gap: var(--lv-space-2); margin-bottom: var(--lv-space-8); }
.lv-setup-mark { display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--lv-radius-m); background: var(--lv-accent-text); color: var(--dsw-alias-label-primary-foreground); }
.lv-setup-brand-name { color: var(--lv-text-2); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); letter-spacing: .02em; }
.lv-setup-eyebrow { margin: 0 0 var(--lv-space-2); color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .1em; }
.lv-setup-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-large-title); line-height: var(--lv-leading-large-title); font-weight: var(--lv-weight-bold); letter-spacing: -.02em; }
.lv-setup-lead { max-width: 44ch; margin: var(--lv-space-4) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-body); line-height: var(--lv-leading-body); }
.lv-setup-steps { display: flex; flex-direction: column; gap: var(--lv-space-3); width: 100%; margin: var(--lv-space-6) 0; padding: 0; list-style: none; }
.lv-setup-step { display: flex; align-items: flex-start; gap: var(--lv-space-3); }
.lv-setup-step-num { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border: 1px solid var(--lv-border-strong); border-radius: 999px; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-bold); line-height: 1; }
.lv-setup-step strong { display: block; color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-body); }
.lv-setup-step div > span { display: block; margin-top: 2px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-setup-primary { display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); min-height: 48px; padding: 0 var(--lv-space-5); border: 1px solid transparent; border-radius: var(--lv-radius-m); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font: inherit; font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); cursor: pointer; transition: background .14s ease; }
.lv-setup-primary:active { background: var(--dsw-alias-button-primary-hover); }
.lv-setup-foot { margin: var(--lv-space-4) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-setup-visual { display: flex; align-items: center; justify-content: center; padding: var(--lv-space-8); border-left: 1px solid var(--lv-border); background: var(--lv-muted); }
.lv-setup-vault-window { width: 100%; max-width: 310px; overflow: hidden; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-raised); box-shadow: var(--lv-shadow-card); }
.lv-setup-vault-bar { display: flex; align-items: center; gap: var(--lv-space-2); padding: var(--lv-space-3) var(--lv-space-4); border-bottom: 1px solid var(--lv-divider); color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-setup-vault-bar svg { color: var(--lv-accent-text); }
.lv-setup-vault-body { display: flex; flex-direction: column; gap: 2px; padding: var(--lv-space-3) var(--lv-space-2); }
.lv-setup-vault-row { display: flex; align-items: center; gap: var(--lv-space-2); padding: var(--lv-space-2) var(--lv-space-3); border-radius: var(--lv-radius-s); color: var(--lv-text); font-size: var(--lv-font-footnote); }
.lv-setup-vault-row svg { flex: none; color: var(--lv-text-2); }
.lv-setup-vault-row strong { flex: 1; font-weight: var(--lv-weight-medium); }
.lv-setup-vault-count { min-width: 24px; padding: 2px var(--lv-space-1); border-radius: 999px; background: var(--lv-bg); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); text-align: center; }
.lv-setup-vault-caption { display: flex; align-items: center; gap: var(--lv-space-2); padding: var(--lv-space-3) var(--lv-space-4); border-top: 1px solid var(--lv-divider); color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-setup-blank-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--lv-success-text); }
.lv-setup-overlay { align-items: center; justify-content: center; }
.lv-setup-dialog { width: min(600px, 100%); max-height: min(90vh, 90dvh); overflow-y: auto; padding: 56px var(--lv-space-6) var(--lv-space-6); }
.lv-setup-dialog .lv-dialog-close { top: 12px; right: 12px; }
.lv-setup-dialog-lead { margin: var(--lv-space-2) 0 var(--lv-space-5); color: var(--lv-text-2); font-size: var(--lv-font-callout); line-height: var(--lv-leading-callout); }
.lv-setup-path-row { display: flex; align-items: stretch; gap: var(--lv-space-2); }
.lv-setup-path-input { flex: 1; min-width: 0; }
.lv-setup-browse { flex: none; }
.lv-setup-target { margin-top: var(--lv-space-3); padding: var(--lv-space-3) var(--lv-space-4); border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); }
.lv-setup-target-label { display: block; margin-bottom: 2px; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .03em; }
.lv-setup-target-path { display: block; color: var(--lv-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); overflow-wrap: anywhere; }
.lv-setup-note { display: flex; align-items: flex-start; gap: var(--lv-space-2); margin: var(--lv-space-3) 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-setup-note svg { flex: none; margin-top: 2px; }
.lv-setup-dialog-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--lv-space-2); margin-top: var(--lv-space-5); }

/* Motion */
@keyframes lv-spin { to { transform: rotate(360deg); } }
@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes lv-sheet-in { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: none; } }
@keyframes lv-sheet-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
@keyframes lv-toast-in { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }

/* Hover only on pointer devices */
@media (hover: hover) {
  .lv-refresh-btn:hover, .lv-today-btn:hover, .lv-btn-secondary:hover, .lv-icon-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--lv-text); }
  .lv-view-select:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
  .lv-category-trigger:hover { background: var(--lv-fill); }
  .lv-category-trigger:hover .lv-category-pencil { opacity: 1; }
  .lv-icon-btn:hover { border-color: var(--lv-border); }
  .lv-tab:hover { background: var(--lv-fill); color: var(--lv-text); }
  .lv-tab.is-active:hover { background: var(--lv-accent-soft); color: var(--lv-accent-text); }
  .lv-stat--action:hover { border-color: var(--lv-border-strong); background: var(--lv-surface-hover); }
  .lv-day:hover { border-color: var(--lv-border-strong); background: var(--lv-surface-hover); }
  .lv-month .lv-day.is-today:hover { background: var(--lv-accent-soft); }
  .lv-month .lv-day.is-outside:hover { background: var(--lv-surface-hover); }
  .lv-event:hover { background: var(--lv-fill-strong); }
  .lv-event.is-done:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, transparent); }
  .lv-event--task:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent); }
  .lv-task:hover:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }
  .lv-case:hover, .lv-customer:hover, .lv-routine-card:hover { border-color: var(--lv-border-strong); background: var(--lv-surface-hover); }
  .lv-case.is-closed:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, var(--lv-surface)); }
  .lv-search-clear:hover, .lv-history-action-btn:hover:not(:disabled), .lv-history-confirm-btn:hover:not(:disabled), .lv-history-toggle:hover, .lv-linked-case:hover,
  .lv-dialog-back:hover, .lv-form-link:hover { background: var(--dsw-alias-interactive-bg-hover); }
  .lv-toast-close:hover, .lv-toast-retry:hover { opacity: 1; background: color-mix(in srgb, var(--dsw-alias-toast-label) 14%, transparent); }
  .lv-case:hover .lv-case-link { color: var(--lv-text); }
  .lv-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
  .lv-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); }
  .lv-case-action:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
  .lv-case-action.is-active:hover { background: var(--lv-accent-soft); }
  .lv-weekday-option:hover { border-color: var(--lv-border-strong); }
  .lv-stat--action:hover .lv-stat-go { color: var(--lv-text); }
}

/* Responsive: compact calendar becomes a tappable month strip, no horizontal page scroll */
@media (max-width: 1180px) {
  .lv-month-layout { grid-template-columns: minmax(0, 1fr) minmax(260px, 300px); }
}
@media (max-width: 980px) {
  .lv-month-layout { grid-template-columns: minmax(0, 1fr); }
  .lv-page-slot--calendar { overflow-y: auto; }
  .lv-month-layout { flex: 0 0 auto; height: auto; grid-template-rows: none; align-items: start; }
  .lv-month-section { overflow: visible; }
  .lv-todo-panel { max-height: min(60vh, 520px); }
}
@media (max-width: 900px) {
  .lv-shell { --lv-gutter: 24px; padding-top: 24px; padding-bottom: 32px; }
  .lv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lv-stat { min-height: 108px; }
  .lv-dialog-head { padding: 24px 24px 16px; padding-right: 72px; }
  .lv-dialog-body { padding: 20px 24px 28px; }
}
@media (max-width: 720px) {
  .lv-shell { --lv-gutter: 16px; padding-top: 20px; padding-bottom: 28px; }
  .lv-title { font-size: 1.75rem; }
  .lv-head-actions { width: 100%; }
  .lv-date-chip { flex: 1 1 auto; }
  .lv-tabs { gap: 2px; }
  .lv-tab { padding: 0 var(--lv-space-3); font-size: var(--lv-font-callout); }
  .lv-form-row, .lv-form-grid { grid-template-columns: minmax(0, 1fr); }
  .lv-details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lv-sec-actions { width: 100%; justify-content: flex-start; }
  .lv-sec-actions .lv-search-field { flex: 1 1 200px; width: auto; }
  .lv-month-meta { align-items: flex-start; }
  .lv-month { grid-auto-rows: 96px; gap: var(--lv-space-1); }
  .lv-month.is-week { grid-auto-rows: clamp(200px, 32vh, 300px); }
  .lv-weekdays { gap: var(--lv-space-1); }
  .lv-month .lv-day { height: 100%; min-height: 0; padding: 2px; border-radius: var(--lv-radius-s); align-items: center; }
  .lv-month .lv-day-head { min-height: var(--lv-touch); justify-content: center; gap: 0; }
  .lv-month .lv-day-date { display: inline-grid; place-items: center; min-width: 32px; height: 32px; border-radius: 999px; font-size: var(--lv-font-headline); }
  .lv-month .lv-day.is-today .lv-day-date { min-width: 32px; height: 32px; padding: 0; background: var(--lv-accent-text); color: var(--dsw-alias-label-primary-foreground); }
  .lv-month .lv-day-tasks { display: none; }
  .lv-month .lv-day-overflow { display: none; }
  .lv-month .lv-day-events { flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 4px; margin-top: 0; }
  .lv-month .lv-event { width: auto; height: 20px; min-height: 20px; padding: 2px; border: 0; background: transparent; pointer-events: none; }
  .lv-month .lv-event .lv-event-name { display: none; }
  .lv-month .lv-event .lv-event-mark { width: 16px; height: 16px; }
  .lv-month .lv-event.is-done { background: transparent; }
  .lv-toast { bottom: max(12px, env(safe-area-inset-bottom)); }
  .lv-setup-panel { grid-template-columns: minmax(0, 1fr); border-radius: var(--lv-radius-xl); }
  .lv-setup-copy { padding: var(--lv-space-6); }
  .lv-setup-brand { margin-bottom: var(--lv-space-5); }
  .lv-setup-visual { display: none; }
}
@media (max-width: 640px) {
  .lv-overlay { align-items: flex-end; padding: 0; }
  .lv-dialog { width: 100%; max-height: min(92vh, 92dvh); border-radius: var(--lv-radius-xl) var(--lv-radius-xl) 0 0; border-left: 0; border-right: 0; border-bottom: 0; animation: lv-sheet-up .24s cubic-bezier(.22, .8, .3, 1); }
  .lv-dialog-head { padding: 16px 20px 12px; padding-right: 64px; }
  .lv-dialog-body { padding: 16px 20px calc(24px + env(safe-area-inset-bottom)); gap: var(--lv-space-4); }
  .lv-dialog-close { top: 8px; right: 8px; }
  .lv-dialog-back { margin: 8px 0 0 8px; }
  .lv-dialog-title { font-size: var(--lv-font-title-3); }
  .lv-day-overlay { align-items: flex-end; padding: 0; }
  .lv-day-modal { width: 100%; max-height: min(94vh, 94dvh); border-radius: var(--lv-radius-xl) var(--lv-radius-xl) 0 0; border-left: 0; border-right: 0; border-bottom: 0; animation: lv-sheet-up .24s cubic-bezier(.22, .8, .3, 1); }
  .lv-day-toolbar { padding: 12px 12px 8px; }
  .lv-day-actions { padding: 8px 12px 12px; }
  .lv-day-allday { padding: 8px 12px; }
  .lv-day-nav { justify-content: center; }
  .lv-day-modal-title { font-size: var(--lv-font-body); }
  .lv-setup-overlay { align-items: center; padding: 16px; }
  .lv-setup-dialog { width: 100%; max-height: min(90vh, 90dvh); border-radius: var(--lv-radius-xl); border: 1px solid var(--lv-border-strong); }
  .lv-setup-dialog { border-radius: var(--lv-radius-xl); }
  .lv-toast { border-radius: var(--lv-radius-m); }
  .lv-empty-card { padding: var(--lv-space-4); }
}
@media (max-width: 430px) {
  .lv-month { grid-auto-rows: 120px; }
  .lv-month.is-week { grid-auto-rows: clamp(180px, 30vh, 260px); }
  .lv-tab { padding: 0 var(--lv-space-2); gap: var(--lv-space-1); font-size: var(--lv-font-footnote); }
  .lv-tab svg { width: 16px; height: 16px; }
  .lv-stats { gap: var(--lv-space-2); }
  .lv-stat { padding: var(--lv-space-3); }
  .lv-stat-value { font-size: 1.625rem; }
  .lv-details-grid { grid-template-columns: minmax(0, 1fr); }
  .lv-history-item { grid-template-columns: minmax(44px, auto) minmax(0, 1fr); gap: var(--lv-space-2); }
  .lv-history-main { padding-left: var(--lv-space-3); }
  .lv-case-grid, .lv-customer-grid, .lv-todo-routines { grid-template-columns: minmax(0, 1fr); }
  .lv-day-actions { flex-direction: column; }
  .lv-day-action { width: 100%; }
  .lv-time-selects { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lv-setup-page { padding: var(--lv-space-4); }
  .lv-setup-copy { padding: var(--lv-space-5); }
  .lv-setup-title { font-size: 1.625rem; }
  .lv-toast { flex-wrap: wrap; }
  .lv-toast-text { flex-basis: 100%; }
}
@media (max-width: 360px) {
  .lv-stats { grid-template-columns: minmax(0, 1fr); }
  .lv-stat { min-height: 96px; }
  .lv-tab span { font-size: var(--lv-font-caption); }
}
@media (max-width: 560px) {
  .lv-history-item { gap: var(--lv-space-2); }
  .lv-history-row { gap: var(--lv-space-1) var(--lv-space-2); }
  .lv-history-event-actions { gap: var(--lv-space-1); }
}
@media (max-width: 360px) {
  .lv-history-event-actions { flex-wrap: wrap; }
}

/* Accessibility settings */
@media (pointer: coarse) {
  .lv-day-event { min-height: 44px; }
}
@media (prefers-contrast: more) {
  .lv-page { --lv-text-2: var(--dsw-alias-label-primary); --lv-text-3: var(--dsw-alias-label-primary); --lv-border: var(--dsw-alias-border-l3); --lv-border-strong: var(--dsw-alias-border-l4); --lv-divider: var(--dsw-alias-border-l2); --lv-fill: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent); --lv-accent-soft: color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent); --lv-control-border: var(--dsw-alias-label-primary); --lv-danger-text: color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, var(--dsw-alias-label-primary)); --lv-success-text: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, var(--dsw-alias-label-primary)); --lv-warning-text: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-label-primary)); --lv-accent-text: color-mix(in srgb, var(--dsw-alias-state-business-primary) 65%, var(--dsw-alias-label-primary)); }
  .lv-page :where(button, a, input, select, textarea, [tabindex]):focus-visible { outline-width: 4px; }
  .lv-dialog, .lv-day-modal { border-color: var(--lv-border-strong); }
  .lv-event { border: 1px solid var(--lv-control-border); }
  .lv-overlay, .lv-day-overlay { -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--dsw-alias-bg-mask-3); }
}
@media (prefers-reduced-transparency: reduce) {
  .lv-overlay, .lv-day-overlay { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .lv-overlay, .lv-day-overlay { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
/* Day side panel + FAB + preview */
.lv-day-main { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
.lv-day-modal.has-sidepanel { flex-direction: row; width: min(1260px, 100%); height: min(90vh, 900px); height: min(90dvh, 900px); }
.lv-day-sidepanel { flex: 0 0 400px; width: 400px; max-width: 45%; display: flex; flex-direction: column; min-width: 0; min-height: 0; border-left: 1px solid var(--lv-divider); background: var(--lv-surface); animation: lv-panel-in .22s cubic-bezier(.22, .8, .3, 1); }
.lv-day-sidepanel-head { flex: none; display: flex; align-items: center; gap: var(--lv-space-2); padding: 10px 12px; border-bottom: 1px solid var(--lv-divider); }
.lv-segmented { flex: 1 1 auto; display: inline-flex; align-items: center; gap: 2px; min-width: 0; padding: 2px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-muted); }
.lv-segmented-btn { flex: 1 1 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; min-height: var(--lv-touch); padding: 0 10px; border: 0; border-radius: 999px; background: transparent; color: var(--lv-text-2); font-family: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); line-height: 1.2; white-space: nowrap; cursor: pointer; }
.lv-segmented-btn.is-selected { background: var(--lv-surface); color: var(--lv-text); box-shadow: 0 1px 3px color-mix(in srgb, var(--lv-text) 16%, transparent); }
.lv-segmented-btn:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-day-panel-close { flex: none; }
.lv-day-sidepanel-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--lv-space-4); }
.lv-day-sidepanel-body .lv-next-card { padding: 0; border: 0; border-radius: 0; background: transparent; }
.lv-day-panel-form { display: flex; flex-direction: column; gap: var(--lv-space-3); min-width: 0; }
.lv-day-panel-form:focus { outline: none; }
.lv-day-fab { position: absolute; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); z-index: 6; display: inline-grid; place-items: center; width: 56px; height: 56px; padding: 0; border: 1px solid var(--lv-accent-border); border-radius: 50%; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); box-shadow: 0 6px 18px color-mix(in srgb, var(--lv-accent) 34%, transparent); cursor: pointer; transition: transform .14s ease, background-color .14s ease; }
.lv-day-fab:hover { background: var(--dsw-alias-button-primary-hover); }
.lv-day-fab:active { transform: scale(.94); }
.lv-day-preview { position: absolute; left: 0; right: 0; z-index: 3; box-sizing: border-box; border: 1.5px dashed var(--lv-accent); border-radius: var(--lv-radius-s); background: color-mix(in srgb, var(--lv-accent) 14%, transparent); pointer-events: none; }
.lv-day-preview-handle { position: absolute; left: 0; right: 0; z-index: 5; height: 14px; pointer-events: auto; cursor: ns-resize; touch-action: none; }
.lv-day-preview-handle--start { top: -5px; }
.lv-day-preview-handle--end { bottom: -5px; }
.lv-day-preview-handle::after { content: ''; position: absolute; left: 50%; top: 50%; width: 28px; height: 3px; border-radius: 999px; background: var(--lv-accent); opacity: 0; transform: translate(-50%, -50%); transition: opacity .12s ease; }
.lv-day-preview-handle:hover::after, .lv-day-preview-handle:active::after { opacity: 1; }
.lv-day-axis-callout { position: absolute; left: 0; z-index: 6; display: inline-flex; align-items: center; justify-content: center; min-height: 22px; max-width: none; padding: 2px 8px; border: 1px solid var(--lv-control-border); border-radius: 999px; background: var(--lv-surface); color: var(--lv-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1.2; font-variant-numeric: tabular-nums; white-space: nowrap; pointer-events: none; transform: translateY(-50%); box-shadow: 0 2px 6px color-mix(in srgb, var(--lv-text) 16%, transparent); transition: font-size .12s ease, padding .12s ease, background-color .12s ease; }
.lv-day-axis-callout.is-active { min-height: 32px; padding: 4px 12px; border-color: var(--lv-accent-border); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font-size: var(--lv-font-headline); box-shadow: 0 4px 14px color-mix(in srgb, var(--lv-accent) 42%, transparent); }
@keyframes lv-panel-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
@media (max-width: 900px) {
  .lv-day-modal.has-sidepanel { flex-direction: column; width: 100%; height: min(94vh, 94dvh); max-height: min(94vh, 94dvh); }
  .lv-day-sidepanel { position: absolute; inset: 0; z-index: 7; flex: none; width: auto; max-width: none; border-left: 0; animation: lv-sheet-up .24s cubic-bezier(.22, .8, .3, 1); }
  .lv-day-sidepanel-head { padding: 12px 12px 10px; }
  .lv-day-sidepanel-body { padding: 16px 16px calc(24px + env(safe-area-inset-bottom)); }
  .lv-day-fab { right: 16px; bottom: calc(16px + env(safe-area-inset-bottom)); }
}

/* Workbench + embedded DSH chat dock */
.lv-workbench { position: relative; display: flex; align-items: stretch; width: 100%; height: 100%; min-height: 0; }
.lv-page.has-workbench { overflow: hidden; }
.lv-page-scroll { flex: 1 1 auto; min-width: 0; min-height: 0; height: 100%; overflow: hidden; }
.lv-dsh-dock { flex: 0 0 var(--lv-dsh-width, 340px); width: var(--lv-dsh-width, 340px); height: 100%; min-height: 0; display: flex; flex-direction: column; position: relative; z-index: 1; border-right: 1px solid var(--lv-divider); background: var(--lv-surface); font-size: var(--dsh-content-font-size, 0.875rem); line-height: 1.5; }
.lv-dsh-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2); min-height: 52px; padding: 6px 6px 6px 14px; border-bottom: 1px solid var(--lv-divider); }
.lv-dsh-title { display: inline-flex; align-items: center; gap: 6px; min-width: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-callout); white-space: nowrap; }
.lv-dsh-actions { flex: none; display: inline-flex; align-items: center; gap: 2px; }
.lv-dsh-hint { flex: none; margin: 0; padding: 8px 14px 10px; border-bottom: 1px solid var(--lv-divider); color: var(--lv-text-2); font-size: var(--lv-font-caption); line-height: 1.5; }
.lv-dsh-chat { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.lv-dsh-chat > * { min-height: 0; }
.lv-dsh-chat > [data-slot-factory] { display: flex !important; flex-direction: column; flex: 1 1 0; min-height: 0; }
.lv-dsh-chat > [data-slot-factory] > * { flex: 1 1 auto; min-height: 0; }
.lv-dsh-empty { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--lv-space-2); padding: var(--lv-space-6) var(--lv-space-4); text-align: center; color: var(--lv-text-2); }
.lv-dsh-empty > svg { color: var(--lv-text-3); }
.lv-dsh-empty-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-body); }
.lv-dsh-empty-text { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-dsh-toggle { display: inline-flex; align-items: center; justify-content: center; gap: var(--lv-space-2); min-height: var(--lv-touch); padding: 0 var(--lv-space-4); border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); background: var(--lv-raised); color: var(--lv-text); font: inherit; font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); line-height: 1.2; white-space: nowrap; cursor: pointer; }
.lv-dsh-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); }
.lv-dsh-toggle.is-active { background: var(--lv-accent-soft); border-color: var(--lv-accent-border); color: var(--lv-accent-text); }
.lv-dsh-toggle:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-dsh-resizer { flex: 0 0 11px; align-self: stretch; position: relative; z-index: 4; margin: 0 -5px; cursor: col-resize; touch-action: none; }
.lv-dsh-resizer::after { content: ''; position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; transform: translateX(-50%); background: var(--lv-divider); transition: width .12s ease, background-color .12s ease; }
.lv-dsh-resizer:hover::after, .lv-dsh-resizer:focus-visible::after, .lv-dsh-resizer:active::after { width: 2px; background: var(--lv-accent); }
.lv-dsh-scrim { display: none; }
@media (max-width: 900px) {
  .lv-dsh-dock { position: absolute; left: 0; top: 0; bottom: 0; z-index: 41; flex: none; width: min(var(--lv-dsh-width, 340px), 88vw); height: 100%; border-right: 1px solid var(--lv-border-strong); box-shadow: var(--lv-shadow-sheet); }
  .lv-dsh-resizer { display: none; }
  .lv-dsh-scrim { display: block; position: absolute; inset: 0; z-index: 40; width: 100%; height: 100%; padding: 0; border: 0; background: var(--dsw-alias-bg-mask-3); cursor: pointer; }
}

@media (prefers-reduced-motion: reduce) {
  .lv-page *, .lv-page *::before, .lv-page *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; scroll-behavior: auto !important; }
  .lv-page .lv-spin, .lv-page .lv-spinner { animation: none; }
  .lv-page .lv-hold-card.is-holding { animation: none; }
  .lv-page .lv-search-leaving { display: none; }
}

/* ==== iPad Benchmark Parity Upgrade (container-query responsive workbench) ==== */
.lv-page {
  --lv-visit-dot: color-mix(in srgb, var(--dsw-alias-state-business-primary) 55%, var(--dsw-alias-state-error-primary));
  --lv-highlight-bg: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 26%, transparent);
  --lv-highlight-border: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 58%, var(--lv-border));
  --lv-highlight-text: var(--lv-text);
  --lv-cta-green-bg: color-mix(in srgb, var(--dsw-alias-state-success-primary) 60%, var(--dsw-alias-label-primary));
  --lv-cta-green-fg: var(--dsw-alias-bg-base);
  --lv-btn-primary-bg: color-mix(in srgb, var(--dsw-alias-state-business-primary) 82%, var(--dsw-alias-label-primary));
  --lv-btn-primary-fg: var(--dsw-alias-bg-base);
}
.lv-page-scroll { container-type: inline-size; container-name: workbench; }
.lv-shell { --lv-gutter: 24px; max-width: none; padding: max(16px, env(safe-area-inset-top)) max(var(--lv-gutter), env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(var(--lv-gutter), env(safe-area-inset-left)); }

/* Header */
.lv-header { margin-bottom: 10px; align-items: center; gap: 8px 16px; }
.lv-eyebrow { margin: 0 0 4px; gap: 6px; }
.lv-vault-pill { display: inline-flex; align-items: center; min-height: 22px; padding: 0 9px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: 0; white-space: nowrap; }
.lv-demo { min-height: 22px; padding: 0 9px; border: 1px solid var(--lv-warning-border); border-radius: 999px; background: var(--lv-warning-soft); color: var(--lv-warning-text); font-weight: var(--lv-weight-semibold); letter-spacing: 0; white-space: nowrap; }
.lv-title { font-size: 1.75rem; line-height: 1.15; }
.lv-head-actions { gap: 8px; }
.lv-vault-btn, .lv-today-pill, .lv-refresh-btn, .lv-dsh-toggle { min-height: 36px; padding: 0 12px; border-radius: 999px; font-size: var(--lv-font-footnote); }
.lv-today-pill { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-surface); color: var(--lv-text); font-weight: var(--lv-weight-semibold); white-space: nowrap; }
.lv-today-pill svg { color: var(--lv-accent-text); }
.lv-vault-btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; }
.lv-vault-btn:active { background: color-mix(in srgb, var(--lv-accent) 20%, transparent); }
.lv-head-ai-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 14px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; transition: background .14s ease, color .14s ease, border-color .14s ease; }
.lv-head-ai-btn:active { background: color-mix(in srgb, var(--lv-accent) 20%, transparent); }
.lv-head-ai-btn.is-active { background: var(--lv-btn-primary-bg); color: var(--lv-btn-primary-fg); border-color: var(--lv-accent-border); }
.lv-tabs { gap: 4px; margin-bottom: 10px; }
.lv-tab { min-height: 40px; padding: 0 14px; font-size: var(--lv-font-footnote); }
.lv-tab.is-active { background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-stats { gap: 10px; margin-bottom: 10px; }
.lv-stat { min-height: 82px; padding: 10px 14px; border-radius: var(--lv-radius-l); }
.lv-stat-value { margin-top: 2px; font-size: 1.35rem; }
.lv-stat-note { padding-top: 4px; }
.lv-stat-go { display: inline-flex; align-items: center; gap: 3px; margin-left: auto; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); }

/* Primary + soft action buttons */
.lv-btn-primary { background: var(--lv-btn-primary-bg); color: var(--lv-btn-primary-fg); }
.lv-btn-primary:active:not(:disabled) { background: color-mix(in srgb, var(--lv-btn-primary-bg) 88%, var(--lv-text)); }
.lv-btn-soft-blue { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-btn-soft-amber { border-color: var(--lv-warning-border); background: var(--lv-warning-soft); color: var(--lv-warning-text); }
.lv-btn-soft-red { border-color: var(--lv-danger-border); background: var(--lv-danger-soft); color: var(--lv-danger-text); }
.lv-btn-cta-green { width: 100%; min-height: 48px; border: 1px solid var(--lv-cta-green-bg); border-radius: var(--lv-radius-m); background: var(--lv-cta-green-bg); color: var(--lv-cta-green-fg); font-size: var(--lv-font-body); font-weight: var(--lv-weight-bold); }
.lv-btn-cta-green:active:not(:disabled) { background: color-mix(in srgb, var(--lv-cta-green-bg) 88%, var(--lv-text)); }

/* Calendar */
.lv-month-layout { grid-template-columns: minmax(0, 1fr) minmax(248px, 280px); gap: 14px; }
.lv-month-section { padding-right: 2px; }
.lv-month-toolbar { margin-bottom: 6px; gap: 6px 10px; flex-wrap: nowrap; }
.lv-month-nav { gap: 4px; flex-wrap: nowrap; min-width: 0; }
.lv-nav-btn { width: 34px; height: 34px; }
.lv-month-title { margin: 0 4px; font-size: 1.25rem; white-space: nowrap; flex-shrink: 0; }
.lv-today-btn { min-height: 32px; padding: 0 12px; border-radius: 999px; font-size: var(--lv-font-caption); }
.lv-month-meta { gap: 8px; flex-wrap: nowrap; }
.lv-legend { gap: 6px; padding: 0; font-size: var(--lv-font-caption); }
.lv-view-seg { display: inline-flex; flex: none; padding: 2px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-muted); }
.lv-view-seg-btn { min-height: 30px; padding: 0 12px; border: 0; border-radius: 999px; background: transparent; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; }
.lv-view-seg-btn.is-active { background: var(--lv-btn-primary-bg); color: var(--lv-btn-primary-fg); }
.lv-weekdays { margin: 0 0 2px; }
.lv-month { grid-auto-rows: minmax(84px, 94px); gap: 5px; }
.lv-month.is-week { grid-auto-rows: minmax(340px, 1fr); }
.lv-day { position: relative; padding: 3px 5px; gap: 1px; border-radius: 10px; }
.lv-month .lv-day.is-today { border-color: var(--lv-accent); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--lv-surface)); }
.lv-day-head { min-height: 22px; gap: 2px; }
.lv-day-date { display: inline-grid; place-items: center; min-width: 22px; height: 22px; padding: 0 4px; border-radius: 999px; font-size: var(--lv-font-footnote); }
.lv-month .lv-day.is-today .lv-day-date { min-width: 22px; height: 22px; padding: 0 4px; background: var(--lv-btn-primary-bg); color: var(--lv-btn-primary-fg); }
.lv-day-overflow { position: absolute; top: 3px; right: 4px; min-height: 16px; padding: 0 5px; border: 0; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-caption); }
.lv-event { height: 18px; min-height: 18px; padding: 0 5px; gap: 4px; border: 1px solid transparent; border-radius: 5px; background: transparent; }
.lv-event:active { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, var(--lv-surface)); }
.lv-event .lv-event-mark { width: 7px; height: 7px; }
.lv-event-dot { width: 5px; height: 5px; border-radius: 50%; }
.lv-event--case { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent); }
.lv-event--visit { background: color-mix(in srgb, var(--lv-visit-dot) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--lv-visit-dot) 18%, transparent); }
.lv-event--self { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 18%, transparent); }
.lv-event--task { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent); }
.lv-event.is-done { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 7%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 16%, transparent); }
.lv-event--case .lv-event-dot { background: var(--lv-accent-text); }
.lv-event--visit .lv-event-dot { background: var(--lv-visit-dot); }
.lv-event--self .lv-event-dot { background: var(--lv-warning-text); }
.lv-event--task .lv-event-mark { color: var(--lv-success-text); width: 8px; height: 8px; }
.lv-task-box { width: 7px; height: 7px; border-radius: 2px; border-color: var(--lv-success-text); }
.lv-event.is-done .lv-event-name { color: var(--lv-text-2); text-decoration: line-through; }
@media (hover: hover) {
  .lv-event--case:hover { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 15%, var(--lv-surface)); }
  .lv-event--visit:hover { background: color-mix(in srgb, var(--lv-visit-dot) 15%, var(--lv-surface)); }
  .lv-event--self:hover { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, var(--lv-surface)); }
  .lv-event--task:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, var(--lv-surface)); }
  .lv-event.is-done:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, var(--lv-surface)); }
}
.lv-day-events, .lv-day-tasks { flex: 0 1 auto; overflow: hidden; }
.lv-day-events + .lv-day-tasks { margin-top: 2px; }
.lv-month.is-week .lv-day { padding: 6px; }
.lv-month.is-week .lv-event { height: auto; min-height: 24px; margin-top: 0; padding: 3px 6px; border-radius: 6px; align-items: flex-start; }
.lv-month.is-week .lv-event-name { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; white-space: normal; line-height: 1.2; }
.lv-month.is-week .lv-event-time { margin-right: 4px; font-variant-numeric: tabular-nums; }
.lv-month.is-week .lv-event-customer, .lv-month.is-week .lv-event-title { display: inline; overflow: visible; text-overflow: clip; white-space: normal; }
.lv-month.is-week .lv-event-mark { margin-top: 3px; }
.lv-month.is-week .lv-day-events, .lv-month.is-week .lv-day-tasks { gap: 3px; }
.lv-month.is-week .lv-day-overflow { top: 6px; right: 6px; }
.lv-legend-swatch { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 12px; padding: 0 3px; border: 1px solid transparent; border-radius: 4px; }
.lv-legend-swatch--event { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent); }
.lv-legend-swatch--task { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, var(--lv-surface)); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 20%, transparent); }
.lv-legend-swatch--event .lv-legend-dot { width: 5px; height: 5px; background: var(--lv-accent-text); }
.lv-legend-swatch--task .lv-legend-dot { width: 6px; height: 6px; border-radius: 1px; background: var(--lv-success-text); }
@media (max-width: 720px) {
  .lv-month .lv-event, .lv-month.is-week .lv-event { border-color: transparent; background: transparent; padding: 0 2px; gap: 3px; }
}

/* Today to-do panel */
.lv-todo-panel { padding: 14px; }
.lv-todo-title { font-size: var(--lv-font-headline); }
.lv-todo-count { border-color: var(--lv-accent-border); background: var(--lv-accent-soft); color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); }
.lv-todo-count.is-done { border-color: var(--lv-success-border); background: var(--lv-success-soft); color: var(--lv-success-text); }
.lv-progress-track { margin-top: 10px; }
.lv-task-time { color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); }
.lv-task-tag { padding: 0 7px; border-color: var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-todo-done { padding: 8px 10px; border: 1px solid var(--lv-success-border); border-radius: var(--lv-radius-m); background: var(--lv-success-soft); color: var(--lv-success-text); font-weight: var(--lv-weight-semibold); }
.lv-todo-done svg { color: var(--lv-success-text); }

/* Cases & customers cards */
.lv-case-grid, .lv-customer-grid { grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 12px; }
.lv-case-head .lv-avatar { width: 38px; height: 38px; border-radius: 10px; }
.lv-case-body { min-height: 0; margin-top: 10px; padding-top: 0; border-top: 0; gap: 6px; }
.lv-case-next-callout { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid var(--lv-accent-border); border-radius: var(--lv-radius-m); background: var(--lv-accent-soft); }
.lv-case-next-callout .lv-case-label { color: var(--lv-accent-text); }
.lv-case-next-callout .lv-case-next { font-weight: var(--lv-weight-semibold); }
.lv-due { color: var(--lv-accent-text); }
.lv-due strong { color: inherit; }
.lv-due.is-past { color: var(--lv-text-2); }
.lv-due.is-today, .lv-due.is-soon { color: var(--lv-warning-text); }
.lv-due.is-upcoming { color: var(--lv-accent-text); }
.lv-due.is-closed, .lv-due.is-done { color: var(--lv-text-2); }
.lv-view-toggle-group { display: inline-flex; flex: none; padding: 2px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-muted); }
.lv-view-toggle-btn { display: inline-grid; place-items: center; width: 38px; min-height: 36px; padding: 0; border: 0; border-radius: var(--lv-radius-s); background: transparent; color: var(--lv-text-2); cursor: pointer; }
.lv-view-toggle-btn.is-active { background: var(--lv-btn-primary-bg); color: var(--lv-btn-primary-fg); }

/* Case detail sheet */
.lv-case-dialog { width: min(820px, 100%); }
.lv-case-topbar { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px 0; }
.lv-case-topbar-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-headline); font-weight: var(--lv-weight-bold); }
.lv-pill-btn { display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 0 12px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-surface); color: var(--lv-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; }
.lv-pill-btn:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-case-hero { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-hero-customer-btn { flex: none; margin-left: auto; display: inline-flex; align-items: center; gap: 5px; min-height: 36px; padding: 0 12px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; }
.lv-hero-customer-btn:active { background: color-mix(in srgb, var(--lv-accent) 20%, transparent); }
.lv-case-hero .lv-avatar { width: 40px; height: 40px; border-radius: 10px; }
.lv-case-hero-main { flex: 1 1 auto; min-width: 0; }
.lv-case-hero-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-headline); font-weight: var(--lv-weight-bold); overflow-wrap: anywhere; }
.lv-case-hero-pills { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.lv-linked-customer-btn { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 48px; padding: 8px 12px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); color: var(--lv-text); text-align: left; cursor: pointer; }
.lv-linked-customer-btn:active { background: var(--dsw-alias-interactive-bg-active); }
.lv-linked-customer-info { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--lv-text); font-weight: var(--lv-weight-semibold); }
.lv-linked-customer-info svg { color: var(--lv-accent-text); }
.lv-linked-customer-go { display: inline-flex; align-items: center; gap: 2px; flex: none; color: var(--lv-accent-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-next-callout { display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; border: 1px solid var(--lv-accent-border); border-radius: var(--lv-radius-m); background: var(--lv-accent-soft); }
.lv-next-callout-label { color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .03em; }
.lv-next-callout-text { color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-semibold); }
.lv-next-callout-due { font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); color: var(--lv-accent-text); }
.lv-next-callout-due.is-today, .lv-next-callout-due.is-soon { color: var(--lv-warning-text); }
.lv-case-action-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.lv-case-action-grid .lv-btn-secondary, .lv-case-action-grid .lv-btn-danger, .lv-case-action-grid .lv-btn-primary { width: 100%; min-height: 40px; padding: 0 10px; font-size: var(--lv-font-footnote); }
@media (max-width: 640px) {
  .lv-case-action-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .lv-hero-customer-btn { margin-left: 0; }
}
.lv-mini-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.lv-mini-head .lv-mini-title { margin: 0; }
.lv-section-stack { display: flex; flex-direction: column; gap: 12px; }
.lv-case-event-row { display: flex; align-items: flex-start; gap: 10px; padding: 8px 2px; border-bottom: 1px solid var(--lv-divider); }
.lv-case-event-row:last-child { border-bottom: 0; }
.lv-event-check, .lv-history-record-check { display: inline-grid; place-items: center; flex: none; width: 24px; height: 24px; margin-top: 1px; padding: 0; border: 1.5px solid var(--lv-control-border); border-radius: 999px; background: transparent; color: var(--lv-btn-primary-fg); cursor: pointer; }
.lv-event-check.is-done, .lv-history-record-check.is-done { border-color: var(--lv-cta-green-bg); background: var(--lv-cta-green-bg); color: var(--lv-cta-green-fg); }
.lv-case-event-main { flex: 1 1 auto; min-width: 0; }
.lv-case-event-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); }
.lv-case-event-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: 2px 0 0; color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-case-event-actions { flex: none; display: inline-flex; align-items: center; gap: 2px; }
.lv-details-list { display: flex; flex-direction: column; gap: 2px; margin: 0; }
.lv-details-row { display: flex; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--lv-divider); }
.lv-details-row dt { flex: 0 0 118px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-details-row dd { margin: 0; color: var(--lv-text); font-size: var(--lv-font-footnote); overflow-wrap: anywhere; }
.lv-details-empty { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-details-edit { display: flex; flex-direction: column; gap: 6px; }
.lv-details-edit-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto; gap: 6px; align-items: center; }
.lv-details-edit-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.lv-details-edit-error { margin: 0; color: var(--lv-danger-text); font-size: var(--lv-font-footnote); }
.lv-history-item.is-done .lv-history-title { color: var(--lv-text-2); text-decoration: line-through; }
.lv-history-record-main { display: flex; align-items: flex-start; gap: 8px; flex: 1 1 auto; min-width: 0; }
.lv-history-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 2px; }
.lv-history-record-main .lv-due { font-size: var(--lv-font-caption); }
.lv-visit-badge { display: inline-flex; align-items: center; min-height: 20px; padding: 0 7px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1; white-space: nowrap; }
.lv-visit-badge { margin-left: 6px; }
.lv-sync-check { margin-top: 2px; }

/* Customer detail sheet */
.lv-customer-dialog { width: min(820px, 100%); }
.lv-customer-hero { display: flex; flex-direction: column; align-items: stretch; gap: 10px; padding: 12px 14px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-customer-hero-name-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.lv-gender-pill { display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 22px; padding: 0 7px; border: 1px solid var(--lv-control-border); border-radius: 6px; background: var(--lv-raised); color: var(--lv-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); line-height: 1; flex: none; }
.lv-customer-hero-age { margin-top: 2px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-variant-numeric: tabular-nums; }
.lv-customer-name-row { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }
.lv-search-mark { padding: 0 2px; border-radius: 4px; background: var(--lv-highlight-bg); color: var(--lv-highlight-text); font-weight: var(--lv-weight-semibold); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.lv-tag-chip.is-search-match, .lv-gender-pill.is-search-match { background: var(--lv-highlight-bg); border-color: var(--lv-highlight-border); color: var(--lv-highlight-text); font-weight: var(--lv-weight-semibold); }
.lv-customer-address-hit { display: flex; align-items: baseline; gap: 6px; font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); color: var(--lv-text); }
.lv-customer-address-label { flex: none; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-customer-address-text { min-width: 0; overflow-wrap: anywhere; }
.lv-search-tokens { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: -6px 0 var(--lv-space-4); }
.lv-search-tokens-label { color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-search-token-pill { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; padding: 0 6px 0 10px; border: 1px solid var(--lv-highlight-border); border-radius: 999px; background: var(--lv-highlight-bg); color: var(--lv-highlight-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-search-token-remove { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 999px; background: transparent; color: var(--lv-text); cursor: pointer; }
.lv-search-token-remove:hover, .lv-search-token-remove:active { background: var(--lv-fill-strong); }
.lv-search-tokens-clear { min-height: 28px; padding: 0 10px; border: 1px solid var(--lv-border); border-radius: 999px; background: transparent; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); cursor: pointer; }
.lv-collapsible-section { }
.lv-collapse-heading { margin: 0; }
.lv-collapse-toggle { width: 100%; min-height: 44px; padding: 0; border: 0; border-radius: var(--lv-radius-m); background: transparent; color: var(--lv-text); display: flex; align-items: center; justify-content: space-between; gap: var(--lv-space-2); cursor: pointer; text-align: left; }
.lv-collapse-state { display: inline-flex; align-items: center; gap: 4px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-medium); }
.lv-collapse-body { margin-top: var(--lv-space-2); }
.lv-customer-hero .lv-avatar { width: 46px; height: 46px; border-radius: 12px; }
.lv-customer-hero-top { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.lv-customer-hero-tags { margin-left: auto; justify-content: flex-end; }
.lv-customer-hero-meta { border-top: 1px solid var(--lv-divider); padding-top: 8px; display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: var(--lv-font-footnote); }
.lv-customer-hero-address { flex: 1 0 100%; }
.lv-customer-hero-meta-item { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; }
.lv-customer-hero-meta-label { color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-customer-hero-meta-value { color: var(--lv-text); overflow-wrap: anywhere; }
.lv-customer-hero-relations { border-top: 1px solid var(--lv-divider); padding-top: 8px; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; }
.lv-customer-hero-empty { color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-customer-action-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.lv-customer-action-row .lv-btn-secondary, .lv-customer-action-row .lv-btn-danger { width: 100%; min-height: 40px; }
.lv-contact-list { display: flex; flex-direction: column; gap: 2px; margin: 0; }
.lv-contact-row { display: flex; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--lv-divider); }
.lv-contact-row dt { flex: 0 0 84px; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-contact-row dd { margin: 0; color: var(--lv-text); font-size: var(--lv-font-footnote); overflow-wrap: anywhere; }
.lv-detail-section { display: flex; flex-direction: column; gap: 6px; }
.lv-relation-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.lv-relation-pill { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 10px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-relation-pill:active { background: color-mix(in srgb, var(--lv-accent) 20%, transparent); }
.lv-relation-pill .lv-tier { min-inline-size: 20px; min-height: 20px; padding: 0 4px; }
.lv-detail-notes-text { margin: 0; color: var(--lv-text); font-size: var(--lv-font-footnote); white-space: pre-wrap; overflow-wrap: anywhere; }

/* To-dos */
.lv-todo-category-head .lv-category-trigger { min-height: 36px; padding: 0 8px; border-radius: var(--lv-radius-m); }
.lv-category-head-actions { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; }
.lv-category-rename-btn { display: inline-flex; align-items: center; gap: 4px; min-height: 34px; padding: 0 10px; border: 1px solid var(--lv-accent-border); border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); white-space: nowrap; cursor: pointer; }
.lv-routine-card { align-items: flex-start; justify-content: flex-start; gap: 10px; min-height: 76px; padding: 10px 12px; }
.lv-routine-icon--round { display: grid; place-items: center; flex: none; width: 38px; height: 38px; border-radius: 12px; background: var(--lv-accent-soft); color: var(--lv-accent-text); }
.lv-routine-body { display: flex; flex-direction: column; gap: 3px; flex: 1 1 auto; min-width: 0; }
.lv-routine-title { font-weight: var(--lv-weight-bold); }
.lv-routine-meta-row { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-routine-meta-row svg { flex: none; color: var(--lv-text-2); }
.lv-routine-time { display: inline-flex; align-items: center; min-height: 20px; padding: 0 8px; border-radius: 999px; background: var(--lv-accent-soft); color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); }
.lv-routine-chevron { flex: none; align-self: center; color: var(--lv-text-3); }

/* Day agenda toolbar + timeline */
.lv-day-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; padding: 10px 14px; }
.lv-day-nav { flex: 1 1 auto; justify-content: flex-start; gap: 6px; min-width: 0; }
.lv-day-toolbar-actions { display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: wrap; }
.lv-day-modal-title { white-space: nowrap; }
.lv-day-toolbar-actions .lv-btn-secondary, .lv-day-toolbar-actions .lv-btn-primary, .lv-day-toolbar-actions .lv-pill-btn { min-height: 34px; padding: 0 12px; border-radius: 999px; font-size: var(--lv-font-footnote); }
.lv-day-event { border-left-width: 3px; border-left-style: solid; box-shadow: 0 0 0 1px var(--lv-surface); }
.lv-day-event--case { border-left-color: var(--lv-accent); }
.lv-day-event--visit { border-left-color: var(--lv-visit-dot); }
.lv-day-event--self { border-left-color: var(--lv-warning-text); }
.lv-day-event--task { border-left-color: var(--lv-success-text); }

/* Live agent tool feed inside the DSH dock */
.lv-tool-feed { flex: none; display: flex; flex-direction: column; gap: 4px; max-height: 148px; overflow-y: auto; padding: 6px 10px; border-bottom: 1px solid var(--lv-divider); background: var(--lv-surface); }
.lv-tool-feed-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-tool-clear { min-height: 26px; padding: 0 8px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-surface); color: var(--lv-text-2); font-size: var(--lv-font-caption); cursor: pointer; }
.lv-tool-item { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--lv-text); font-size: var(--lv-font-caption); }
.lv-tool-status { display: inline-grid; place-items: center; flex: none; width: 16px; height: 16px; }
.lv-tool-status.is-running { color: var(--lv-accent-text); }
.lv-tool-status.is-done { color: var(--lv-success-text); }
.lv-tool-status.is-error { color: var(--lv-danger-text); }
.lv-tool-name { flex: none; font-weight: var(--lv-weight-semibold); white-space: nowrap; }
.lv-tool-summary { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lv-text-2); }

/* Settings dialog + setup demo */
.lv-settings-dialog { width: min(640px, 100%); }
.lv-settings-body { gap: 14px; padding: 0 20px 20px; }
.lv-settings-section { display: flex; flex-direction: column; gap: 8px; }
.lv-settings-section-title { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); letter-spacing: .04em; }
.lv-settings-card { display: flex; flex-direction: column; gap: 12px; padding: 12px 14px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-l); background: var(--lv-surface); }
.lv-settings-vault-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.lv-settings-vault-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lv-settings-label { color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-settings-vault-name { color: var(--lv-text); font-size: var(--lv-font-body); font-weight: var(--lv-weight-bold); }
.lv-settings-vault-path { color: var(--lv-text-2); font-size: var(--lv-font-caption); overflow-wrap: anywhere; }
.lv-settings-form { display: flex; flex-direction: column; gap: 8px; }
.lv-settings-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.lv-settings-row--stack { flex-direction: column; align-items: flex-start; gap: 6px; }
.lv-settings-row-label { color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-medium); }
.lv-settings-check { cursor: pointer; }
.lv-settings-check input { width: 18px; height: 18px; accent-color: var(--lv-accent); }
.lv-settings-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.lv-switch-dialog { width: min(560px, 100%); }
.lv-switch-body { display: flex; flex-direction: column; gap: 12px; padding: 0 20px 20px; }
.lv-switch-field-row { display: flex; align-items: stretch; gap: 8px; }
.lv-switch-field-row .lv-input { flex: 1 1 auto; min-width: 0; }
.lv-switch-divider { display: flex; align-items: center; gap: 8px; color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-switch-divider::before, .lv-switch-divider::after { content: ''; flex: 1 1 auto; height: 1px; background: var(--lv-divider); }
.lv-switch-demo { display: flex; flex-direction: column; gap: 6px; padding: 12px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); }
.lv-switch-demo-title { margin: 0; display: inline-flex; align-items: center; gap: 6px; color: var(--lv-text); font-weight: var(--lv-weight-semibold); }
.lv-switch-demo-note { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); }
.lv-switch-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.lv-switch-error { margin: 0; color: var(--lv-danger-text); font-size: var(--lv-font-footnote); }
.lv-setup-demo { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: var(--lv-touch); padding: 0 16px; border: 1px solid var(--lv-accent-border); border-radius: var(--lv-radius-m); background: var(--lv-accent-soft); color: var(--lv-accent-text); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-setup-demo:disabled { opacity: .6; cursor: progress; }
.lv-setup-existing { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: var(--lv-touch); padding: 0 16px; border: 1px solid var(--lv-control-border); border-radius: var(--lv-radius-m); font-weight: var(--lv-weight-semibold); }
.lv-setup-inspect-status { margin: 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-settings-vault-side { display: inline-flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
.lv-inspect-report { display: flex; flex-direction: column; gap: 10px; padding: 12px; border: 1px solid var(--lv-border); border-radius: var(--lv-radius-m); background: var(--lv-surface); color: var(--lv-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); max-height: min(46vh, 360px); overflow-y: auto; overscroll-behavior: contain; }
.lv-inspect-report.is-ok { border-color: var(--lv-success-border); }
.lv-inspect-report.is-warn { border-color: var(--lv-warning-border); }
.lv-inspect-head { display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; }
.lv-inspect-icon { display: inline-grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 999px; }
.lv-inspect-report.is-ok .lv-inspect-icon { background: var(--lv-success-soft); color: var(--lv-success-text); }
.lv-inspect-report.is-warn .lv-inspect-icon { background: var(--lv-warning-soft); color: var(--lv-warning-text); }
.lv-inspect-head-main { flex: 1 1 200px; min-width: 0; }
.lv-inspect-title { margin: 0; color: var(--lv-text); font-size: var(--lv-font-callout); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-callout); }
.lv-inspect-hint { margin: 2px 0 0; color: var(--lv-text-2); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-inspect-checked { flex: none; display: inline-flex; align-items: center; min-height: 22px; padding: 0 8px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-bg); color: var(--lv-text-2); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); white-space: nowrap; }
.lv-inspect-group { display: flex; flex-direction: column; gap: 4px; }
.lv-inspect-group-title { margin: 0; color: var(--lv-warning-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-inspect-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.lv-inspect-chip { display: inline-flex; align-items: center; min-height: 22px; padding: 0 8px; border: 1px solid var(--lv-border); border-radius: 999px; background: var(--lv-bg); color: var(--lv-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-medium); white-space: nowrap; }
.lv-inspect-list { margin: 0; padding-left: 18px; color: var(--lv-text); font-size: var(--lv-font-footnote); line-height: var(--lv-leading-footnote); }
.lv-inspect-list-item { margin: 0; color: var(--lv-text); }
.lv-inspect-cat { display: flex; flex-direction: column; gap: 6px; padding-top: 8px; border-top: 1px solid var(--lv-divider); }
.lv-inspect-cat-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.lv-inspect-cat-title { color: var(--lv-text); font-size: var(--lv-font-footnote); font-weight: var(--lv-weight-semibold); }
.lv-inspect-cat-checked { color: var(--lv-text-2); font-size: var(--lv-font-caption); }
.lv-inspect-cat-badge { display: inline-flex; align-items: center; min-height: 20px; padding: 0 7px; border: 1px solid var(--lv-warning-border); border-radius: 999px; background: var(--lv-warning-soft); color: var(--lv-warning-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); }
.lv-inspect-details { margin: 0; }
.lv-inspect-summary { color: var(--lv-accent-text); font-size: var(--lv-font-caption); font-weight: var(--lv-weight-semibold); cursor: pointer; }
.lv-inspect-file-list { margin: 6px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
.lv-inspect-file-row { display: flex; flex-direction: column; gap: 2px; padding: 6px 8px; border: 1px solid var(--lv-divider); border-radius: var(--lv-radius-s); background: var(--lv-bg); color: var(--lv-text); font-size: var(--lv-font-caption); }
.lv-inspect-file-name { color: var(--lv-text); font-weight: var(--lv-weight-semibold); overflow-wrap: anywhere; }
.lv-inspect-file-missing { color: var(--lv-warning-text); overflow-wrap: anywhere; }
.lv-inspect-file-note { color: var(--lv-text-2); overflow-wrap: anywhere; }
.lv-inspect-truncated { margin: 4px 0 0; color: var(--lv-text-2); font-size: var(--lv-font-caption); }

.lv-setup-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.lv-tool-spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: lv-spin .8s linear infinite; }
.lv-category-title-group { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 8px; flex: 1 1 auto; min-width: 0; }
.lv-category-title-group .lv-todo-category-title { margin: 0; }
.lv-category-name { display: inline-flex; align-items: center; gap: 6px; color: var(--lv-text); font-size: var(--lv-font-headline); font-weight: var(--lv-weight-semibold); line-height: var(--lv-leading-headline); }
.lv-category-name svg { color: var(--lv-accent-text); }
.lv-category-title-group .lv-category-rename-btn { margin-left: auto; }

/* Container queries keep stats + calendar/todo side by side on wide workbenches */
@container workbench (max-width: 780px) {
  .lv-month-layout { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; flex: 0 0 auto; height: auto; align-items: start; }
  .lv-month-section { overflow: visible; }
  .lv-page-slot--calendar { overflow-y: auto; }
  .lv-todo-panel { max-height: min(60vh, 520px); }
}
@container workbench (max-width: 640px) {
  .lv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lv-shell { --lv-gutter: 14px; }
  .lv-month-toolbar { flex-wrap: wrap; }
  .lv-month-meta { flex-wrap: wrap; }
  .lv-case-action-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .lv-details-edit-row { grid-template-columns: minmax(0, 1fr); }
}
@container workbench (max-width: 520px) {
  .lv-hero-customer-btn { margin-left: 0; }
}
.lv-page .lv-month-layout.is-todo-collapsed { grid-template-columns: minmax(0, 1fr); }
`;
    const ZH = {"locale":"zh-TW","nav":"客戶管理工作台","skipToContent":"跳至主要內容","eyebrow":"客戶管理工作台","title":"客戶管理工作台","demo":"Obsidian Vault","todayChip":"今天","refresh":"重新整理","refreshing":"整理中…","stats.open":"進行中案件","stats.openNote":"共 {total} 件 · 已結案 {closed}","stats.today":"今日待辦","stats.todayUnit":"項","stats.todayNote":"今日共 {total} · 已完成 {done}","stats.todayNone":"今日沒有待辦","stats.next":"最近到期","stats.nextNote":"{customer}・{next}","stats.nextNone":"目前沒有待追蹤的期限","stats.viewTodo":"查看今日待辦","calendar.more":"另有 {n} 件","calendar.openDay":"開啟 {date} 的當日行程","calendar.empty":"這個月沒有可顯示的資料。","legend.upcoming":"待辦行程","cases.title":"案件管理","cases.empty":"還沒有案件","cases.emptyHint":"新增第一筆案件，開始追蹤下一步。","cases.goCustomers":"前往客戶頁","cases.noCustomersHint":"需要先建立客戶，才能新增案件。","cases.subtitle":"進行中 {open} · 已結案 {closed}","case.next":"下一步","case.view":"查看紀錄","case.closedShort":"已結案，沒有待辦下一步","case.closedOn":"已於 {date} 結案","case.today":"今天到期","case.upcoming":"{n} 天後到期","todo.eyebrow":"今日待辦事項","todo.titleToday":"今日待辦","todo.doneOf":"{done}/{total}","todo.empty":"今天沒有排定例行","todo.emptyHint":"今天沒有例行任務，好好休息。","todo.allDone":"今日例行全部完成！","dialog.eyebrow":"案件紀錄","dialog.close":"關閉視窗","dialog.nextLabel":"下一步","dialog.nextPlaceholder":"例如：追蹤要保書簽回","dialog.dateLabel":"日期","dialog.noteLabel":"本次進度（選填）","dialog.notePlaceholder":"記下剛剛發生的事、客戶回覆或要注意的地方","dialog.saving":"儲存中…","dialog.saved":"已儲存，行事曆已更新","dialog.errorRequired":"請填寫下一步與日期。","dialog.errorDate":"請選擇有效的日期。","dialog.error":"儲存失敗：{message}","dialog.closedTitle":"此案已結案","dialog.closedText":"這件案件已完成，沒有下一次時間點。過往紀錄仍完整保留在下方。","dialog.historyTitle":"進度紀錄","dialog.historyCount":"{n} 筆","dialog.historyEmpty":"還沒有進度紀錄。","dialog.detailsTitle":"基本資料","dialog.source":"資料來自 Obsidian Vault 的 Markdown 筆記；儲存後會寫回原檔。","dialog.viewCalendar":"查看行事曆","dialog.savedOffCalendar":"已儲存；此日期在目前顯示月份之外","dialog.noCalendarDate":"這個日期不在目前顯示的月份，儲存後仍會更新案件與最近期限，但不會出現在目前的月曆。","dialog.requiredAria":"必填","notice.taskFailed":"待辦更新失敗：{message}","notice.caseMissing":"找不到案件，請重新整理後再試。","notice.refreshFailed":"重新整理失敗：{message}","notice.refreshed":"已重新整理","notice.dismiss":"關閉通知","loading.title":"正在整理今天的工作台…","loading.hint":"讀取案件、待辦與行事曆","error.title":"無法載入工作台","error.hint":"請確認 DSH 外掛仍在執行，然後再試一次。","error.retry":"再試一次","error.unknown":"未知錯誤","footer.source":"資料來源：{vault}・個案與例行任務以 Obsidian 筆記為準","footer.local":"月曆與例行同步回 Markdown","page.calendar":"行事曆","page.cases":"案件","page.customers":"客戶","page.navAria":"工作台頁面","calendar.monthPrev":"上個月","calendar.monthNext":"下個月","calendar.thisMonth":"本月","calendar.monthLoading":"載入中…","dialog.discardTitle":"要放棄未儲存的變更嗎？","dialog.discardText":"你在這個表單裡的修改尚未儲存。","dialog.discardKeep":"繼續編輯","dialog.discardConfirm":"放棄變更","dialog.cancel":"取消","dialog.customerTitle":"客戶","dialog.noCustomer":"尚未建立這位客戶的筆記","case.viewCustomer":"查看客戶","cases.add":"新增案件","cases.createTitle":"新增案件","cases.createEyebrow":"案件紀錄","cases.customerLabel":"客戶","cases.create":"建立案件","cases.creating":"建立中…","cases.errorCustomer":"請選擇客戶。","cases.errorTitle":"請填寫案件標題。","cases.errorNext":"請填寫下一步。","cases.errorDate":"請選擇有效的日期。","cases.createHint":"建立後會寫入案件筆記與行事曆。","cases.error":"建立失敗：{message}","customers.title":"客戶","customers.subtitle":"共 {count} 位","customers.add":"新增客戶","customers.empty":"還沒有客戶","customers.emptyHint":"新增第一位客戶，之後就能關聯案件。","customers.view":"查看客戶","customers.casesCount":"{n} 件案件","customers.noCases":"尚未有案件","customers.noOpenCases":"目前沒有進行中案件","customers.noContact":"尚未填寫聯絡方式","customers.createEyebrow":"客戶資料","customers.editEyebrow":"客戶資料","customers.createHint":"建立後會新增客戶筆記。","customers.editHint":"修改會直接寫回客戶筆記；改名時同步更新關聯案件。","customers.createTitle":"新增客戶","customers.nameLabel":"姓名","customers.phoneLabel":"電話","customers.emailLabel":"Email","customers.notesLabel":"備註","customers.notesPlaceholder":"記載客戶偏好、家庭成員或要注意的事","customers.save":"儲存客戶","customers.create":"建立客戶","customers.saving":"儲存中…","customers.errorRequired":"請填寫客戶姓名。","customers.error":"儲存失敗：{message}","customers.linkedTitle":"關聯案件","customers.linkedEmpty":"這位客戶目前沒有關聯案件。","notice.monthFailed":"切換月份失敗：{message}","dialog.closeCaseTitle":"將此案件標記為已結案","dialog.closeCaseHint":"結案後會把狀態改成「已結案」、下一步改成「—」、移除 due，行事曆不再顯示這件案件；仍可查看歷史紀錄。","dialog.closeNoteLabel":"結案說明（選填）","dialog.closeNotePlaceholder":"例如：理賠金已入帳，通知客戶確認","dialog.closeCaseCancel":"先不結案","dialog.closeCaseConfirm":"確認結案","dialog.closing":"結案中…","dialog.closeCaseError":"結案失敗：{message}","notice.caseClosed":"案件已結案","dialog.allDay":"全天","dialog.startTime":"開始時間","dialog.endTime":"結束時間","dialog.errorTime":"結束時間必須晚於開始時間。","dialog.reopenCase":"重新開啟案件","dialog.reopenCaseTitle":"將此案件重新開啟","dialog.reopenCaseHint":"案件會變回進行中，今天會重新出現在行事曆上。","dialog.reopenCaseConfirmHint":"重新開啟後，狀態會設為第一個未結案狀態、下一步為「重新開啟案件」、到期日為今天。","dialog.reopenCaseConfirm":"確認重新開啟","dialog.reopening":"重新開啟中…","dialog.reopenError":"重新開啟失敗：{message}","notice.caseReopened":"案件已重新開啟","page.todos":"待辦事項","todos.title":"待辦事項","todos.subtitle":"{count} 個待辦事項・依分類整理","todos.add":"新增例行","todos.empty":"還沒有待辦事項","todos.emptyHint":"新增第一個待辦事項，安排每日例行。","todos.everyDay":"每天","todos.everyDays":"每 {n} 天","todos.weeklyOn":"每週 {days}","todos.everyNWeeks":"每 {n} 週","todos.allDay":"全天","todos.fromDate":"{date} 起","todos.nameLabel":"名稱","todos.categoryLabel":"分類","todos.repeatLabel":"重複方式","todos.repeatDaily":"每天","todos.repeatWeekly":"每週指定星期","todos.intervalLabel":"重複間隔","todos.intervalDailyHint":"每幾天重複一次（1 = 每天）","todos.intervalWeeklyHint":"每幾週重複一次（1 = 每週）","todos.weekdaysLabel":"重複星期","todos.startDateLabel":"開始日期","todos.save":"儲存","todos.create":"建立待辦事項","todos.saving":"儲存中…","todos.editEyebrow":"待辦事項設定","todos.createEyebrow":"待辦事項設定","todos.editHint":"修改後會直接寫回 Obsidian 的例行主筆記。","todos.createHint":"建立後會新增一個例行主筆記，行事曆與當日行程同步更新。","todos.createTitle":"新增待辦事項","todos.errorTitle":"請填寫待辦事項名稱。","todos.errorDays":"請至少選擇一個重複星期。","todos.errorStart":"請選擇有效的開始日期。","todos.errorInterval":"重複間隔必須是 1 到 365 的整數。","todos.error":"儲存失敗：{message}","day.prev":"前一天","day.next":"後一天","day.allDay":"全天","day.noAllDay":"沒有全天行程","day.showAll":"顯示全部","todos.uncategorized":"未分類","todos.categoryPlaceholder":"選擇或輸入分類","todos.repeatWeekday":"每個工作日","todos.everyWeekday":"每個工作日","todos.intervalWeekdayHint":"每個工作日重複（不套用間隔）","dialog.actionsAria":"案件操作","dialog.actionCompleted":"已完成","dialog.actionNext":"新增下一步","dialog.actionClose":"結案","case.noNext":"尚未安排下一步","dialog.actionEdit":"編輯","dialog.editTitle":"修改本次活動","dialog.editHint":"修改行事曆上這次活動的內容；儲存後會更新這一次的行程。","dialog.editSave":"儲存修改","dialog.addTitle":"新增下一步","dialog.addHint":"為這個案件再新增一個預計事項或進度，不會修改目前的活動。","dialog.addSave":"新增下一步","case.closedStatus":"已結案","dialog.historyShowMore":"展開其餘 {n} 筆","dialog.historyCollapse":"收合","dialog.historyTopicLabel":"主題","dialog.historyNoteLabel":"備忘內容","dialog.historyTitleRequired":"請填寫主題。","cases.titleLabel":"標題","cases.titlePlaceholder":"輸入這次案件的標題","cases.eventNoteLabel":"這次行程的敘述（選填）","dialog.hourLabel":"時","dialog.minuteLabel":"分","dialog.editHistoryTitle":"修改這筆進度紀錄","dialog.editHistoryHint":"修改時間軸上這筆紀錄的內容；儲存後直接覆寫原本這一筆。","todos.repeatToggle":"重複","todos.repeatCountLabel":"重複次數","todos.repeatCountPlaceholder":"留空表示不限","todos.repeatCountHint":"重複幾次（選填，留空表示持續重複）","todos.noRepeat":"單次，不重複","todos.repeatTimes":"共 {n} 次","todos.errorRepeatCount":"重複次數必須是 1 到 999 的整數（留空表示不限）。","todos.repeatMonthly":"每月","todos.repeatYearly":"每年","todos.intervalMonthlyHint":"每隔幾個月重複（1 = 每個月）","todos.intervalYearlyHint":"每隔幾年重複（1 = 每年）","todos.everyMonth":"每個月","todos.everyMonths":"每 {n} 個月","todos.everyYear":"每年","todos.everyNYears":"每 {n} 年","setup.eyebrow":"首次設定","setup.title":"先選一個資料夾，開始你的客戶管理工作台。","setup.lead":"這個 Vault 是你自己的 Obsidian 資料夾，案件、客戶、例行待辦與每日行程都會存放在這裡。","setup.start":"選擇資料夾並建立 Vault","setup.foot":"路徑只會儲存在這台電腦，之後不必再選一次。","setup.step1Title":"選擇位置","setup.step1Text":"挑一個新的或空的資料夾","setup.step2Title":"建立 Vault","setup.step2Text":"自動建立案件、客戶、例行與每日資料夾","setup.step3Title":"空白開始","setup.step3Text":"不預載示範資料，第一眼就是乾淨的工作台","setup.visualTitle":"我的客戶管理 Vault","setup.visualCaption":"建立後的空白工作台","setup.pickerEyebrow":"選擇 Vault 資料夾","setup.pickerTitle":"這個 Vault 要放在哪裡？","setup.pickerLead":"請選擇新的或空的資料夾，我們會在這裡建立 Obsidian Vault 的資料夾結構。","setup.pathLabel":"資料夾路徑","setup.pathPlaceholder":"選擇想要放置檔案的位置（或直接輸入完整路徑）","setup.browse":"瀏覽資料夾","setup.browsing":"開啟選擇視窗…","setup.cancel":"返回","setup.create":"建立 Vault 並開始","setup.creating":"正在建立 Vault…","setup.pathRequired":"請先選擇或輸入資料夾路徑。","setup.note":"會建立 .obsidian、案件、客戶、例行、每日與範本資料夾；不會放入任何範例案件。","setup.treeCase":"案件","setup.treeCustomer":"客戶","setup.treeRoutine":"例行","setup.treeDaily":"每日","setup.previewPath":"建立位置","setup.previewPathEmpty":"尚未選擇資料夾","setup.errorNotEmpty":"這個資料夾不是空的，請選擇新的或空的資料夾。","setup.errorPathInvalid":"這個路徑不是資料夾，請重新選擇。","setup.errorPicker":"無法開啟資料夾選擇視窗，請直接輸入完整路徑。","setup.errorGeneric":"無法建立 Vault，請再試一次。","dialog.back":"返回","search.clear":"清除搜尋","cases.searchPlaceholder":"搜尋案件、客戶或案件編號","customers.searchPlaceholder":"搜尋姓名、電話或地址","todos.searchPlaceholder":"搜尋待辦事項或分類","cases.searchEmpty":"找不到符合「{query}」的案件。","customers.searchEmpty":"找不到符合「{query}」的客戶。","todos.searchEmpty":"找不到符合「{query}」的待辦事項。","picker.addEvent":"新增行程","search.results":"找到 {n} 筆結果","todos.renameCategoryAria":"修改分類「{category}」","todos.renameCategoryLabel":"分類名稱","todos.errorCategory":"請填寫分類名稱。","todos.errorCategoryRename":"分類改名失敗：{message}","todos.categoryRenamed":"已將分類「{from}」改名為「{to}」","cases.customerPlaceholder":"輸入姓名搜尋客戶","cases.customerNoMatches":"找不到符合的客戶","customers.tierLabel":"客戶等級","customers.tierA":"A","customers.tierB":"B","customers.tierC":"C","customers.tierD":"D","todos.renameCategoryHold":"按住 0.5 秒修改分類「{category}」","cases.caseNumberLabel":"案件編號（選填）","cases.caseNumberPlaceholder":"例如 20261226-001","cases.caseNumberHint":"選填；留空表示尚未編號。","dialog.caseNumber":"案件編號","card.holdHint":"按住 0.5 秒或按右鍵開啟選項","customers.nextEvent":"下一個行程 {date}","customers.noNextEvent":"尚未安排下一個行程","customers.closedCase":"已結案","menu.aria":"卡片選項","menu.confirmEyebrow":"請確認","menu.edit":"修改","menu.delete":"刪除","menu.cancel":"取消","menu.confirmDelete":"刪除","menu.deleting":"刪除中…","menu.error":"操作失敗：{message}","menu.deleteCaseTitle":"刪除這個案件？","menu.deleteCaseText":"將刪除案件筆記與所有進度紀錄，無法復原。","menu.deleteCustomerTitle":"刪除這位客戶？","menu.deleteCustomerText":"將刪除客戶筆記；{n} 件關聯案件不會被刪除，但會失去客戶資料，無法復原。","cases.editTitle":"修改案件","cases.editEyebrow":"案件基本資訊","cases.editHint":"修改會直接寫回案件筆記；不改動行程與進度紀錄。","cases.save":"儲存案件","cases.saving":"儲存中…","cases.errorUpdate":"儲存失敗：{message}","notice.caseUpdated":"案件已更新","notice.caseDeleted":"案件已刪除","notice.customerDeleted":"客戶已刪除","menu.deleteRoutineTitle":"刪除這個待辦事項？","menu.deleteRoutineText":"將刪除這個待辦事項與所有已對應的單日完成紀錄，無法復原。","notice.routineDeleted":"待辦事項已刪除","view.list":"清單","view.listAria":"切換為清單顯示","view.cards":"卡片","view.cardsAria":"切換為卡片顯示","tags.label":"標籤","tags.placeholder":"選擇現有標籤或輸入新標籤","tags.hint":"點一下欄位會列出既有標籤；也可直接輸入新標籤，儲存後即成為選項。既有標籤可按垃圾桶或 Delete 刪除（會先確認）。","tags.create":"建立新標籤「{tag}」","tags.createHint":"輸入的名稱會存成新標籤","tags.listAria":"既有標籤","tags.empty":"還沒有標籤，直接輸入即可新增","customers.viewEyebrow":"客戶資料","customers.viewHint":"檢視客戶資訊、拜訪紀錄與關聯案件；按「修改」或長按客戶卡片／清單列即可修改。","customers.addVisit":"新增拜訪紀錄","customers.infoTitle":"客戶資料","customers.visitsTitle":"拜訪紀錄","customers.visitsEmpty":"還沒有拜訪紀錄。","customers.visitEyebrow":"拜訪紀錄","customers.visitCreateTitle":"新增拜訪紀錄","customers.visitCreateDesc":"客戶：{name}。記錄這次拜訪的日期、主題與重點。","customers.visitTitleLabel":"拜訪主題","customers.visitTitlePlaceholder":"例如：首次拜訪、電話追蹤","customers.visitNoteLabel":"拜訪重點","customers.visitNotePlaceholder":"每行一點，會存成一行文字（例如：說明需求、下次帶建議書）","customers.visitNoteHint":"每行會保存為一行文字；可留空。","customers.visitErrorDate":"請選擇有效的拜訪日期。","customers.visitErrorTitle":"請填寫拜訪主題。","customers.visitError":"無法儲存拜訪紀錄：{message}","customers.visitSaving":"儲存中…","customers.visitSave":"新增拜訪紀錄","customers.visitSourceNote":"拜訪紀錄會寫入客戶筆記的「拜訪紀錄」段；設定時段後會標記時間，並會顯示在行事曆上。","notice.visitAdded":"已新增拜訪紀錄","notice.visitMissing":"找不到客戶，無法新增拜訪紀錄。","tags.multiHint":"可選多個標籤；已選的會顯示在最上方，點選項可加入或移除，也可直接輸入新標籤。既有標籤可按垃圾桶或 Delete 刪除（會先確認）。","tags.multiPlaceholder":"搜尋或輸入新標籤","tags.remove":"移除標籤「{tag}」","filter.label":"標籤篩選","filter.all":"全部標籤","filter.buttonAria":"依標籤篩選：{summary}","filter.noTags":"還沒有標籤可篩選","filter.multiHint":"可多選；符合任一已選標籤；垃圾桶可刪除標籤（會先確認）","filter.singleHint":"單選；垃圾桶可刪除標籤（會先確認）","filter.empty":"沒有符合所選標籤的項目","filter.emptyHint":"調整或清除標籤篩選後再試。","filter.results":"符合標籤篩選：{n} 筆","customers.visitEditTitle":"修改拜訪紀錄","customers.visitEditDesc":"客戶：{name}。修改這次拜訪的日期、主題與重點。","customers.visitUpdate":"儲存變更","customers.visitNotFound":"找不到這筆拜訪紀錄，請重新整理後再試。","customers.confirmDeleteVisit":"確定刪除這筆拜訪紀錄？","customers.visitDeleteError":"無法刪除拜訪紀錄：{message}","notice.visitUpdated":"已更新拜訪紀錄","notice.visitDeleted":"已刪除拜訪紀錄","dialog.confirmDeleteRecord":"確定刪除這筆進度紀錄？","dialog.deleteError":"刪除失敗：{message}","tags.deleteAction":"刪除標籤「{tag}」","tags.deleteTitle":"刪除標籤「{tag}」？","tags.deleteDesc":"會從所有案件與客戶移除這個標籤；案件與客戶本身不會被刪除。","tags.notFound":"找不到使用這個標籤的案件或客戶，請重新整理後再試。","notice.tagDeleted":"已刪除標籤「{tag}」","event.selfName":"個人","day.dragHint":"在時間格拖曳可框選時段（右側面板開啟時也可直接拖曳重新選取）；點一下空白處預設 1 小時。","customers.relationLabel":"家庭關係（選填）","customers.relationRemove":"移除關係「{name}」","customers.relationPlaceholder":"搜尋並加入其他客戶","customers.relationHint":"可選多位；雙向連結，儲存後對方也會看到你。","customers.relationListAria":"其他客戶","customers.relationNoMatches":"沒有符合的客戶","customers.relationsLabel":"關係","customers.relationOpen":"開啟客戶「{name}」","event.caseLabel":"案件","event.casePlaceholder":"搜尋客戶或案件標題","event.caseDerived":"客戶：{customer}（由案件帶入）","event.caseHint":"客戶會依所選案件自動帶入。","event.caseMeta":"案件","event.caseNoMatches":"沒有符合的案件","event.errorCustomer":"請選擇客戶。","event.errorCase":"請選擇案件。","event.errorTitle":"請填寫行程標題。","event.errorDate":"請選擇有效的日期。","event.bindingLabel":"綁定對象","event.bindingSelf":"自己","event.bindingSelfDesc":"留給自己的時間（行政、整理資料），不建立拜訪紀錄或案件進度。","event.bindingCustomer":"客戶","event.bindingCustomerDesc":"拜訪客戶；建立一筆拜訪紀錄，不加入案件進度。","event.bindingCase":"案件","event.bindingCaseDesc":"既有案件行程；客戶由案件帶入，並加入案件進度追蹤。","event.caseCustomer":"客戶：{customer}","event.titleLabel":"行程標題","event.titlePlaceholder":"例如：送禮、拜訪、整理文件","event.titleHint":"只填一次；行事曆與關聯頁面共用這個標題。","event.noteLabel":"備註（選填）","event.notePlaceholder":"行程的補充說明","event.saving":"儲存中…","event.submit":"新增行程","event.sourceNote":"綁定會標記在行程資料中：自己＝不需拜訪紀錄或案件進度；客戶＝只需拜訪紀錄；案件＝同時加入案件進度追蹤。","event.title":"新增行程","event.desc":"先選擇綁定對象；行程標題只需要填一次。","event.deleteError":"無法刪除行程：{message}","event.selfSourceNote":"這是留給自己的時間；不會建立拜訪紀錄或案件進度。","event.confirmDelete":"確定刪除這筆行程？","event.confirmDeleteSeries":"確定刪除這整個重複行程？所有重複日期都會一起移除。","event.repeatHint":"重複行程會從上方日期起，依設定顯示在多個日期；之後修改或刪除會套用到整個系列。","event.delete":"刪除行程","event.save":"儲存變更","event.editTitle":"修改行程","event.editDesc":"修改這筆個人行程的標題、日期、時間與備註。","notice.selfEventAdded":"已新增個人行程","notice.eventAdded":"已新增案件行程","notice.selfEventUpdated":"已更新個人行程","notice.selfEventDeleted":"已刪除個人行程","day.fabAria":"新增行程或待辦事項","panel.aria":"新增項目面板","panel.switchAria":"切換新增行程或待辦事項","panel.closeAria":"關閉新增面板","dsh.open":"AI 助手","dsh.close":"收起 AI 助手","dsh.title":"AI 助手","dsh.dockAria":"AI 助手面板","dsh.hint":"邊做邊問 Agent；修改 Vault 後工作台會即時同步。","dsh.expand":"展開完整對話","dsh.expandAria":"在完整對話頁開啟目前 Session","dsh.emptyTitle":"尚未選取 Session","dsh.emptyText":"請先到 DSH 對話頁選擇或開始一個 Session，再回來這裡邊做邊問 Agent。","dsh.openFull":"開啟完整對話","dsh.resizeAria":"調整 AI 助手面板寬度","case.soonStatus":"即將到期","calendar.viewLabel":"行事曆檢視：月或週","calendar.viewMonth":"月檢視","calendar.viewWeek":"週檢視","calendar.weekPrev":"上一週","calendar.weekNext":"下一週","calendar.thisWeek":"本週","vault.demoBadge":"示範資料","vault.switch":"切換 Vault","vault.dialogTitle":"切換 Obsidian Vault","vault.dialogLead":"切換到另一個 Obsidian Vault 資料夾，或載入內建示範資料。","vault.pathLabel":"Vault 資料夾路徑","vault.pathPlaceholder":"/Users/you/Documents/LifeVault","vault.browse":"瀏覽資料夾","vault.browsing":"開啟中…","vault.confirm":"切換到此資料夾","vault.switching":"切換中…","vault.demoTitle":"示範 Vault","vault.demoNote":"內含 20 位客戶、範例案件與待辦事項，可立即體驗完整工作台。","vault.demoLoad":"載入示範 Vault","vault.demoReset":"重置示範資料","vault.demoLoading":"載入中…","vault.errorPath":"請輸入 Vault 資料夾路徑。","vault.error":"切換失敗：{message}","vault.close":"關閉","vault.noticeSwitched":"已切換 Vault","vault.noticeDemo":"已載入示範 Vault","vault.noticeDemoReset":"已重置示範資料","agent.updated":"已由 Agent 同步更新","agent.toolsTitle":"Agent 工具狀態","agent.clear":"清除","agent.running":"執行中","agent.done":"完成","agent.error":"失敗","agent.genericTool":"Agent 工具","tool.navigate":"開啟工作台頁面","tool.snapshot":"讀取 Vault 摘要","tool.query":"查詢 Vault 資料","tool.mutate":"更新 Vault 資料","setup.demo":"一鍵載入 Demo Vault","setup.demoLoading":"載入示範資料中…","setup.demoError":"載入示範 Vault 失敗：{message}","calendar.viewSegmentedAria":"切換月檢視或週檢視","case.overdue":"逾期 {n} 天","case.completeCta":"完成本次活動","case.reopenCta":"重新開啟","case.actionNewNext":"新增下一步","case.actionEdit":"編輯案件","case.actionClose":"結案","case.actionDelete":"刪除案件","case.deleteConfirm":"確定要刪除這件案件？此操作無法復原。","case.deleting":"刪除中…","case.deleteError":"刪除失敗：{message}","case.detailsEmpty":"尚未填寫基本資料","case.detailsAdd":"新增欄位","case.detailsRemove":"移除","case.detailsLabelPh":"欄位名稱","case.detailsValuePh":"內容","case.detailsSave":"儲存基本資料","case.detailsSaving":"儲存中…","case.detailsError":"儲存失敗：{message}","case.detailsAria":"編輯基本資料第 {n} 列","case.eventsTitle":"活動與時程","case.eventsAdd":"新增","case.eventsEmpty":"還沒有活動與時程。","case.historyTitle":"進度紀錄","case.historyEmpty":"還沒有進度紀錄。","case.historyDone":"標記為完成","case.historyUndone":"標記為未完成","case.completeError":"無法更新活動狀態：{message}","case.completing":"更新中…","dialog.topTitle":"案件詳情","dialog.topClose":"關閉","customers.pageTitle":"客戶管理","customers.detailTitle":"客戶詳情","customers.editTitle":"編輯客戶","customers.editAction":"編輯","customers.deleteAction":"刪除客戶","customers.deleteConfirm":"確定要刪除這位客戶？","customers.deleting":"刪除中…","customers.deleteError":"刪除失敗：{message}","customers.contactTitle":"聯絡方式","customers.tagsTitle":"標籤","customers.relationsTitle":"家庭關係","customers.notesTitle":"備註","customers.linkedCasesTitle":"關聯案件","customers.phoneEmpty":"尚未填寫","customers.emailEmpty":"尚未填寫","customers.notesEmpty":"尚未填寫備註","customers.noRelations":"尚未建立家庭關係","customers.tierPlatform":"客戶等級","customers.tierSuffix":"{tier} 級","customers.linkedCount":"關聯案件 {n} 筆","customers.relationPillAria":"開啟客戶 {name}（{tier} 級）","todos.pageSubtitle":"共 {count} 項例行","todos.renameCategory":"重新命名分類","todos.startFrom":"起始 {date}","todos.deleteRoutine":"刪除例行工作","todos.deleteConfirm":"確定要刪除這項例行工作？","todos.deleteError":"刪除失敗：{message}","todos.deleting":"刪除中…","day.addEvent":"新增行程","day.addRoutine":"新增例行","day.closePill":"關閉","case.detailsTitle":"基本資料","case.newCase":"新增案件","customers.tagsEmpty":"尚未建立標籤","notice.caseCompleted":"已完成本次活動","notice.caseUncompleted":"已取消完成狀態","todos.cancel":"取消","vault.resetConfirm":"重置示範資料會還原示範 Vault 的內容，確定繼續？","legend.events":"行程","legend.tasks":"待辦","settings.open":"設定","settings.title":"設定","settings.lead":"管理 Vault、工作台顯示偏好與資料同步。","settings.vaultSection":"Vault 設定","settings.currentVault":"目前 Vault","settings.pathEmpty":"尚未設定 Vault 路徑","settings.displaySection":"工作台顯示與偏好","settings.calendarDefault":"行事曆預設檢視","settings.dshToggle":"顯示左側 AI 助手面板","settings.dshWidthLabel":"AI 助手面板寬度","settings.dshWidthNarrow":"窄","settings.dshWidthMedium":"適中","settings.dshWidthWide":"寬","settings.syncSection":"資料同步","settings.refreshNow":"立即重新整理","settings.close":"關閉","event.syncToCustomer":"同時寫入綁定客戶的拜訪紀錄","event.syncToCustomerCase":"同時寫入客戶「{name}」的拜訪紀錄","customers.visitCaseBadge":"案件行程","customers.editButton":"編輯客戶","customers.linkedExpand":"展開","customers.linkedCollapse":"收合","customers.genderLabel":"性別","customers.genderUnset":"未填寫","customers.genderMale":"男","customers.genderFemale":"女","customers.birthdayLabel":"生日（選填）","customers.birthdayShort":"生日","customers.ageLabel":"年齡（選填）","customers.ageShort":"年齡","customers.ageYears":"{age} 歲","customers.insuranceAge":"保險年齡 {age} 歲","customers.birthdayPriorityHint":"已填生日，優先以生日推算保險年齡（目前：{age} 歲）","customers.birthdayAgeHint":"填寫生日時將自動依「足歲＋超過 6 個月進 1 歲」推算保險年齡","customers.addressLabel":"地址","customers.addressEmpty":"尚未填寫","customers.addressPlaceholder":"例如：台北市大安區信義路四段 128 號 7 樓","customers.agePlaceholder":"未填生日時可手動輸入","customers.ageInvalid":"年齡請填寫 0 到 150 之間的整數。","customers.searchTokensLabel":"搜尋條件","customers.searchTokensAria":"目前的搜尋條件","customers.removeSearchToken":"移除搜尋條件「{token}」","setup.openExisting":"開啟現有 Vault","setup.existingEyebrow":"現有資料夾","setup.existingTitle":"選擇現有的 Obsidian Vault","setup.existingLead":"選擇現有資料夾後，會先比對目前版本的資料夾、範本與檔案欄位規格，提醒缺少的項目，不會修改你的原始筆記。","setup.existingPathLabel":"現有 Vault 資料夾路徑","setup.existingCheck":"檢查規格","setup.existingRecheck":"重新檢查","setup.existingChecking":"正在檢查檔案規格…","setup.existingConfirm":"確認載入此 Vault","setup.existingLoading":"載入中…","setup.errorNotFound":"找不到這個資料夾，請確認路徑是否正確。","inspect.title":"版本規格檢查報告","inspect.statusOk":"規格完全符合","inspect.statusOkHint":"所有資料夾、範本與筆記欄位皆符合目前版本，可直接載入使用。","inspect.statusWarn":"發現 {n} 項待補或規格差異","inspect.statusWarnHint":"仍可直接載入使用；建議依以下提醒補齊缺少欄位或更新舊版檔案，以獲得完整功能。","inspect.checkedFiles":"已檢查 {n} 檔","inspect.issueCount":"{n} 項提醒","inspect.missingFolders":"缺少資料夾","inspect.missingTemplates":"缺少範本","inspect.legacyTitle":"偵測到舊版格式","inspect.missingFieldsPrefix":"缺少欄位：","inspect.detailsToggle":"檢視受影響檔案（{n}）","inspect.truncatedNote":"僅顯示前 {shown} 筆，共 {total} 筆。","inspect.checkCurrent":"檢查目前 Vault 規格","inspect.checkPath":"檢查規格","inspect.error":"規格檢查失敗：{message}","stats.collapseTodo":"收起","stats.expandTodo":"展開","stats.collapseTodoAria":"收起右側今日待辦面板","stats.expandTodoAria":"展開右側今日待辦面板"};
    const EN = {"locale":"en-US","nav":"Client Workbench","skipToContent":"Skip to main content","eyebrow":"Client Workbench","title":"Client Workbench","demo":"Obsidian Vault","todayChip":"Today","refresh":"Refresh","refreshing":"Refreshing…","stats.open":"Open cases","stats.openNote":"{closed} closed · {total} total","stats.today":"Today's to-dos","stats.todayUnit":"left","stats.todayNote":"{done} of {total} done","stats.todayNone":"Nothing due today","stats.next":"Next due","stats.nextNote":"{customer} · {next}","stats.nextNone":"No upcoming deadline","stats.viewTodo":"View today's to-dos","calendar.more":"+{n} more","calendar.openDay":"Open agenda for {date}","calendar.empty":"Nothing to show for this month.","legend.upcoming":"Scheduled","cases.title":"Cases","cases.empty":"No cases yet","cases.emptyHint":"Add your first case to start tracking next steps.","cases.goCustomers":"Go to Customers","cases.noCustomersHint":"Create a customer before adding a case.","cases.subtitle":"{open} open · {closed} closed","case.next":"Next step","case.view":"View history","case.closedShort":"Closed — no next step","case.closedOn":"Closed on {date}","case.today":"Due today","case.upcoming":"Due in {n}d","todo.eyebrow":"Today’s to-do list","todo.titleToday":"Today's to-dos","todo.doneOf":"{done}/{total}","todo.empty":"No routines scheduled for today","todo.emptyHint":"No routines today. Enjoy the break.","todo.allDone":"All of today’s routines are done!","dialog.eyebrow":"Case record","dialog.close":"Close window","dialog.nextLabel":"Next step","dialog.nextPlaceholder":"e.g. Follow up on the signed application","dialog.dateLabel":"Date","dialog.noteLabel":"Progress note (optional)","dialog.notePlaceholder":"What just happened, what the client said, or anything to remember","dialog.saving":"Saving…","dialog.saved":"Saved — the calendar is updated","dialog.errorRequired":"Enter a next step and a date.","dialog.errorDate":"Choose a valid date.","dialog.error":"Could not save: {message}","dialog.closedTitle":"This case is closed","dialog.closedText":"This case is complete and has no next date. Its history stays below.","dialog.historyTitle":"Progress history","dialog.historyCount":"{n} entries","dialog.historyEmpty":"No progress entries yet.","dialog.detailsTitle":"Case details","dialog.source":"Stored as Markdown notes in the Obsidian vault; saving writes back to the original files.","dialog.viewCalendar":"View calendar","dialog.savedOffCalendar":"Saved — this date is outside the displayed month","dialog.noCalendarDate":"This date is outside the displayed month. Saving updates the case and nearest deadline, but no event appears in the current month.","dialog.requiredAria":"required","notice.taskFailed":"Could not update the to-do: {message}","notice.caseMissing":"Case not found. Refresh and try again.","notice.refreshFailed":"Could not refresh: {message}","notice.refreshed":"Refreshed","notice.dismiss":"Dismiss notification","loading.title":"Getting your workspace ready…","loading.hint":"Loading cases, to-dos and the calendar","error.title":"Could not load the workspace","error.hint":"Check that the DSH plugin is still running, then try again.","error.retry":"Try again","error.unknown":"Unknown error","footer.source":"Source: {vault} · Cases and routines follow the Obsidian notes","footer.local":"Month calendar and routines sync back to Markdown","page.calendar":"Calendar","page.cases":"Cases","page.customers":"Customers","page.navAria":"Workbench pages","calendar.monthPrev":"Previous month","calendar.monthNext":"Next month","calendar.thisMonth":"This month","calendar.monthLoading":"Loading…","dialog.discardTitle":"Discard unsaved changes?","dialog.discardText":"Your edits in this form have not been saved.","dialog.discardKeep":"Keep editing","dialog.discardConfirm":"Discard changes","dialog.cancel":"Cancel","dialog.customerTitle":"Customer","dialog.noCustomer":"No customer note for this case","case.viewCustomer":"View customer","cases.add":"New case","cases.createTitle":"New case","cases.createEyebrow":"Case record","cases.customerLabel":"Customer","cases.create":"Create case","cases.creating":"Creating…","cases.errorCustomer":"Choose a customer.","cases.errorTitle":"Enter a case title.","cases.errorNext":"Enter the next step.","cases.errorDate":"Choose a valid date.","cases.createHint":"Creates a case note and adds it to the calendar.","cases.error":"Could not create: {message}","customers.title":"Customers","customers.subtitle":"{count} customers","customers.add":"New customer","customers.empty":"No customers yet","customers.emptyHint":"Add your first customer to link cases.","customers.view":"View customer","customers.casesCount":"{n} cases","customers.noCases":"No cases yet","customers.noOpenCases":"No open cases","customers.noContact":"No contact info","customers.createEyebrow":"Customer record","customers.editEyebrow":"Customer record","customers.createHint":"Creates a customer note.","customers.editHint":"Saves to the customer note; renaming updates linked cases.","customers.createTitle":"New customer","customers.nameLabel":"Name","customers.phoneLabel":"Phone","customers.emailLabel":"Email","customers.notesLabel":"Notes","customers.notesPlaceholder":"Preferences, family, or things to remember","customers.save":"Save customer","customers.create":"Create customer","customers.saving":"Saving…","customers.errorRequired":"Enter a customer name.","customers.error":"Could not save: {message}","customers.linkedTitle":"Linked cases","customers.linkedEmpty":"No linked cases yet.","notice.monthFailed":"Could not load month: {message}","dialog.closeCaseTitle":"Mark this case as closed","dialog.closeCaseHint":"Closing sets the status to closed, sets the next step to —, removes due, and hides the case from the calendar. History stays available.","dialog.closeNoteLabel":"Closing note (optional)","dialog.closeNotePlaceholder":"e.g. Claim paid; customer confirmed receipt","dialog.closeCaseCancel":"Not yet","dialog.closeCaseConfirm":"Confirm close","dialog.closing":"Closing…","dialog.closeCaseError":"Could not close: {message}","notice.caseClosed":"Case closed","dialog.allDay":"All day","dialog.startTime":"Start time","dialog.endTime":"End time","dialog.errorTime":"End time must be later than start time.","dialog.reopenCase":"Reopen case","dialog.reopenCaseTitle":"Reopen this case","dialog.reopenCaseHint":"The case becomes active again and returns to today’s calendar.","dialog.reopenCaseConfirmHint":"Reopening sets the first open status, the next step to “Reopen case”, and due to today.","dialog.reopenCaseConfirm":"Confirm reopen","dialog.reopening":"Reopening…","dialog.reopenError":"Could not reopen: {message}","notice.caseReopened":"Case reopened","page.todos":"To-dos","todos.title":"To-dos","todos.subtitle":"{count} to-dos · grouped by category","todos.add":"Add routine","todos.empty":"No to-dos yet","todos.emptyHint":"Add your first to-do to plan your routines.","todos.everyDay":"Every day","todos.everyDays":"Every {n} days","todos.weeklyOn":"Every week on {days}","todos.everyNWeeks":"every {n} weeks","todos.allDay":"All day","todos.fromDate":"From {date}","todos.nameLabel":"Name","todos.categoryLabel":"Category","todos.repeatLabel":"Repeat","todos.repeatDaily":"Daily","todos.repeatWeekly":"Weekly on selected days","todos.intervalLabel":"Repeat interval","todos.intervalDailyHint":"Every N days (1 = daily)","todos.intervalWeeklyHint":"Every N weeks (1 = weekly)","todos.weekdaysLabel":"Repeat on","todos.startDateLabel":"Start date","todos.save":"Save","todos.create":"Create to-do","todos.saving":"Saving…","todos.editEyebrow":"To-do settings","todos.createEyebrow":"To-do settings","todos.editHint":"Saving writes back to the routine note in Obsidian.","todos.createHint":"Creates a new routine note and updates the calendar and day agenda.","todos.createTitle":"New to-do","todos.errorTitle":"Enter a to-do name.","todos.errorDays":"Select at least one weekday.","todos.errorStart":"Choose a valid start date.","todos.errorInterval":"Repeat interval must be a whole number from 1 to 365.","todos.error":"Could not save: {message}","day.prev":"Previous day","day.next":"Next day","day.allDay":"All day","day.noAllDay":"No all-day events","day.showAll":"Show all","todos.uncategorized":"Uncategorized","todos.categoryPlaceholder":"Choose or type a category","todos.repeatWeekday":"Every weekday","todos.everyWeekday":"Every weekday","todos.intervalWeekdayHint":"Repeats every weekday (interval not applied)","dialog.actionsAria":"Case actions","dialog.actionCompleted":"Completed","dialog.actionNext":"Add next step","dialog.actionClose":"Close case","case.noNext":"No next step scheduled","dialog.actionEdit":"Edit","dialog.editTitle":"Edit this activity","dialog.editHint":"Update the content of this calendar occurrence; saving updates this event only.","dialog.editSave":"Save changes","dialog.addTitle":"Add next step","dialog.addHint":"Add another planned item or progress note to this case without changing the current activity.","dialog.addSave":"Add next step","case.closedStatus":"Closed","dialog.historyShowMore":"Show {n} more entries","dialog.historyCollapse":"Collapse","dialog.historyTopicLabel":"Title","dialog.historyNoteLabel":"Notes","dialog.historyTitleRequired":"Enter a title.","cases.titleLabel":"Title","cases.titlePlaceholder":"Enter a title for this case","cases.eventNoteLabel":"Activity notes (optional)","dialog.hourLabel":"Hour","dialog.minuteLabel":"Minute","dialog.editHistoryTitle":"Edit this progress record","dialog.editHistoryHint":"Edit this timeline record; saving overwrites this entry in place.","todos.repeatToggle":"Repeat","todos.repeatCountLabel":"Repeat count","todos.repeatCountPlaceholder":"Leave empty for unlimited","todos.repeatCountHint":"How many times to repeat (optional; leave empty for unlimited)","todos.noRepeat":"One-off","todos.repeatTimes":"{n} times total","todos.errorRepeatCount":"Repeat count must be a whole number from 1 to 999 (leave empty for unlimited).","todos.repeatMonthly":"Monthly","todos.repeatYearly":"Yearly","todos.intervalMonthlyHint":"Repeat every N months (1 = monthly)","todos.intervalYearlyHint":"Repeat every N years (1 = yearly)","todos.everyMonth":"Every month","todos.everyMonths":"Every {n} months","todos.everyYear":"Every year","todos.everyNYears":"Every {n} years","setup.eyebrow":"First-time setup","setup.title":"Pick a folder to start your client workbench.","setup.lead":"This Vault is your own Obsidian folder for cases, customers, routines and daily schedules.","setup.start":"Choose a folder and create Vault","setup.foot":"The path stays on this computer; you only choose it once.","setup.step1Title":"Choose a location","setup.step1Text":"Pick a new or empty folder","setup.step2Title":"Create the Vault","setup.step2Text":"Cases, customers, routines and daily folders are created automatically","setup.step3Title":"Start blank","setup.step3Text":"No sample data, so your first view is a clean workbench","setup.visualTitle":"My Client Vault","setup.visualCaption":"Blank workbench after setup","setup.pickerEyebrow":"Choose Vault folder","setup.pickerTitle":"Where should this Vault live?","setup.pickerLead":"Choose a new or empty folder. We will create the Obsidian Vault folder structure there.","setup.pathLabel":"Folder path","setup.pathPlaceholder":"Choose where to store the files (or type a full path)","setup.browse":"Browse folders","setup.browsing":"Opening folder picker…","setup.cancel":"Back","setup.create":"Create Vault and start","setup.creating":"Creating Vault…","setup.pathRequired":"Choose or type a folder path first.","setup.note":"Creates .obsidian, cases, customers, routines, daily and template folders; no sample cases are added.","setup.treeCase":"Cases","setup.treeCustomer":"Customers","setup.treeRoutine":"Routines","setup.treeDaily":"Daily","setup.previewPath":"Location","setup.previewPathEmpty":"No folder selected yet","setup.errorNotEmpty":"This folder is not empty. Choose a new or empty folder.","setup.errorPathInvalid":"This path is not a folder. Choose another location.","setup.errorPicker":"Could not open the folder picker. Type the full path instead.","setup.errorGeneric":"Could not create the Vault. Please try again.","dialog.back":"Back","search.clear":"Clear search","cases.searchPlaceholder":"Search cases, customers or case number","customers.searchPlaceholder":"Search name, phone or address","todos.searchPlaceholder":"Search todo or category","cases.searchEmpty":"No cases match “{query}”.","customers.searchEmpty":"No customers match “{query}”.","todos.searchEmpty":"No todos match “{query}”.","picker.addEvent":"Add event","search.results":"{n} results","todos.renameCategoryAria":"Rename category “{category}”","todos.renameCategoryLabel":"Category name","todos.errorCategory":"Enter a category name.","todos.errorCategoryRename":"Could not rename category: {message}","todos.categoryRenamed":"Renamed category “{from}” to “{to}”","cases.customerPlaceholder":"Type a name to search customers","cases.customerNoMatches":"No matching customers","customers.tierLabel":"Customer tier","customers.tierA":"A","customers.tierB":"B","customers.tierC":"C","customers.tierD":"D","todos.renameCategoryHold":"Hold for 0.5 seconds to rename category “{category}”","cases.caseNumberLabel":"Case number (optional)","cases.caseNumberPlaceholder":"e.g. 20261226-001","cases.caseNumberHint":"Optional; leave blank if not numbered yet.","dialog.caseNumber":"Case number","card.holdHint":"Hold 0.5 seconds or right-click for options","customers.nextEvent":"Next event {date}","customers.noNextEvent":"No upcoming event scheduled","customers.closedCase":"Closed","menu.aria":"Card options","menu.confirmEyebrow":"Confirm","menu.edit":"Edit","menu.delete":"Delete","menu.cancel":"Cancel","menu.confirmDelete":"Delete","menu.deleting":"Deleting…","menu.error":"Could not complete: {message}","menu.deleteCaseTitle":"Delete this case?","menu.deleteCaseText":"This deletes the case note and all progress history. This cannot be undone.","menu.deleteCustomerTitle":"Delete this customer?","menu.deleteCustomerText":"This deletes the customer note. {n} linked cases stay, but lose their customer details. This cannot be undone.","cases.editTitle":"Edit case","cases.editEyebrow":"Case details","cases.editHint":"Saving writes to the case note; events and history stay unchanged.","cases.save":"Save case","cases.saving":"Saving…","cases.errorUpdate":"Could not save: {message}","notice.caseUpdated":"Case updated","notice.caseDeleted":"Case deleted","notice.customerDeleted":"Customer deleted","menu.deleteRoutineTitle":"Delete this to-do?","menu.deleteRoutineText":"This deletes the to-do and all linked single-day completion notes. This cannot be undone.","notice.routineDeleted":"To-do deleted","view.list":"List","view.listAria":"Switch to list view","view.cards":"Cards","view.cardsAria":"Switch to card view","tags.label":"Tag","tags.placeholder":"Choose a tag or type a new one","tags.hint":"Click the field to list existing tags; type a new tag to add it on save. Use the trash button or Delete to remove an existing tag (with confirmation).","tags.create":"Create tag “{tag}”","tags.createHint":"Your text will be saved as a new tag","tags.listAria":"Existing tags","tags.empty":"No tags yet — type to add one","customers.viewEyebrow":"Customer record","customers.viewHint":"Review customer details, visit records and linked cases. Choose Edit here or long-press the customer card or list row to edit.","customers.addVisit":"Add visit record","customers.infoTitle":"Customer info","customers.visitsTitle":"Visit records","customers.visitsEmpty":"No visit records yet.","customers.visitEyebrow":"Visit record","customers.visitCreateTitle":"Add visit record","customers.visitCreateDesc":"Customer: {name}. Record the date, topic and key points.","customers.visitTitleLabel":"Visit topic","customers.visitTitlePlaceholder":"e.g. First visit, follow-up call","customers.visitNoteLabel":"Visit notes","customers.visitNotePlaceholder":"One point per line; each line is saved as plain text (e.g. needs, next materials)","customers.visitNoteHint":"Each line is saved as one line of text; optional.","customers.visitErrorDate":"Choose a valid visit date.","customers.visitErrorTitle":"Enter a visit topic.","customers.visitError":"Could not save visit record: {message}","customers.visitSaving":"Saving…","customers.visitSave":"Add visit record","customers.visitSourceNote":"The visit is written under 拜訪紀錄 in the customer note; timed visits are marked with a time and shown on the calendar.","notice.visitAdded":"Visit record added","notice.visitMissing":"Customer not found; the visit record was not added.","tags.multiHint":"Pick multiple tags; selected tags appear at the top. Click to add or remove, or type a new tag. Use the trash button or Delete to remove an existing tag (with confirmation).","tags.multiPlaceholder":"Search or type a new tag","tags.remove":"Remove tag “{tag}”","filter.label":"Filter by tag","filter.all":"All tags","filter.buttonAria":"Filter by tag: {summary}","filter.noTags":"No tags to filter yet","filter.multiHint":"Multi-select; matches any selected tag; trash deletes a tag (with confirmation)","filter.singleHint":"Single-select; trash deletes a tag (with confirmation)","filter.empty":"No items match the selected tags","filter.emptyHint":"Adjust or clear the tag filter and try again.","filter.results":"Tag filter matches: {n}","customers.visitEditTitle":"Edit visit record","customers.visitEditDesc":"Customer: {name}. Edit this visit date, topic and key points.","customers.visitUpdate":"Save changes","customers.visitNotFound":"Visit record not found. Refresh and try again.","customers.confirmDeleteVisit":"Delete this visit record?","customers.visitDeleteError":"Could not delete visit record: {message}","notice.visitUpdated":"Visit record updated","notice.visitDeleted":"Visit record deleted","dialog.confirmDeleteRecord":"Delete this progress record?","dialog.deleteError":"Delete failed: {message}","tags.deleteAction":"Delete tag “{tag}”","tags.deleteTitle":"Delete tag “{tag}”?","tags.deleteDesc":"This removes the tag from all cases and customers; the cases and customers themselves are not deleted.","tags.notFound":"No case or customer uses this tag. Refresh and try again.","notice.tagDeleted":"Deleted tag “{tag}”","event.selfName":"Personal","day.dragHint":"Drag on the time grid to select a slot (works even with the side panel open); click empty time for a 1-hour block.","customers.relationLabel":"Family relations (optional)","customers.relationRemove":"Remove relationship with “{name}”","customers.relationPlaceholder":"Search and add other customers","customers.relationHint":"Select multiple; links are bidirectional and the other customer sees you too.","customers.relationListAria":"Other customers","customers.relationNoMatches":"No matching customers","customers.relationsLabel":"Relationships","customers.relationOpen":"Open customer “{name}”","event.caseLabel":"Case","event.casePlaceholder":"Search by customer or case title","event.caseDerived":"Customer: {customer} (from the case)","event.caseHint":"The customer is derived from the selected case.","event.caseMeta":"Case","event.caseNoMatches":"No matching cases","event.errorCustomer":"Choose a customer.","event.errorCase":"Choose a case.","event.errorTitle":"Enter an appointment title.","event.errorDate":"Choose a valid date.","event.bindingLabel":"Linked to","event.bindingSelf":"Self","event.bindingSelfDesc":"Personal time for admin and planning; creates no visit record or case progress.","event.bindingCustomer":"Customer","event.bindingCustomerDesc":"A customer visit; creates a visit record only, not case progress.","event.bindingCase":"Case","event.bindingCaseDesc":"An existing case appointment; the customer comes from the case and it also joins case progress tracking.","event.caseCustomer":"Customer: {customer}","event.titleLabel":"Appointment title","event.titlePlaceholder":"e.g. Gift visit, follow-up, paperwork","event.titleHint":"Enter once; the calendar and linked pages share this title.","event.noteLabel":"Notes (optional)","event.notePlaceholder":"Extra details for this appointment","event.saving":"Saving…","event.submit":"Add appointment","event.sourceNote":"The link is stored with the appointment: Self = no visit record or case progress; Customer = visit record only; Case = also joins case progress tracking.","event.title":"Add appointment","event.desc":"Choose what it is linked to; enter the appointment title only once.","event.deleteError":"Could not delete appointment: {message}","event.selfSourceNote":"This is personal time; no visit record or case progress will be created.","event.confirmDelete":"Delete this appointment?","event.confirmDeleteSeries":"Delete this entire repeating event? Every matching date will be removed.","event.repeatHint":"Repeating events start from the date above and appear on every matching date; later edits or deletion apply to the whole series.","event.delete":"Delete appointment","event.save":"Save changes","event.editTitle":"Edit appointment","event.editDesc":"Edit the title, date, time and notes of this personal appointment.","notice.selfEventAdded":"Personal appointment added","notice.eventAdded":"Case appointment added","notice.selfEventUpdated":"Personal appointment updated","notice.selfEventDeleted":"Personal appointment deleted","day.fabAria":"Add event or to-do","panel.aria":"Add item panel","panel.switchAria":"Switch between new event and new to-do","panel.closeAria":"Close add panel","dsh.open":"AI Assistant","dsh.close":"Collapse AI Assistant","dsh.title":"AI Assistant","dsh.dockAria":"AI Assistant panel","dsh.hint":"Ask the Agent as you work; Vault edits sync to the workbench live.","dsh.expand":"Open full chat","dsh.expandAria":"Open the current Session in the full conversation view","dsh.emptyTitle":"No Session selected","dsh.emptyText":"Choose or start a Session in DSH first, then come back to work and ask the agent here.","dsh.openFull":"Open full conversation","dsh.resizeAria":"Resize AI Assistant panel","case.soonStatus":"Due soon","calendar.viewLabel":"Calendar view: month or week","calendar.viewMonth":"Month","calendar.viewWeek":"Week","calendar.weekPrev":"Previous week","calendar.weekNext":"Next week","calendar.thisWeek":"This week","vault.demoBadge":"Demo data","vault.switch":"Switch Vault","vault.dialogTitle":"Switch Obsidian Vault","vault.dialogLead":"Switch to another Obsidian vault folder, or load the built-in demo data.","vault.pathLabel":"Vault folder path","vault.pathPlaceholder":"/Users/you/Documents/LifeVault","vault.browse":"Browse folder","vault.browsing":"Opening…","vault.confirm":"Switch to this folder","vault.switching":"Switching…","vault.demoTitle":"Demo Vault","vault.demoNote":"Ships with 20 customers, sample cases and routines so you can explore the workbench immediately.","vault.demoLoad":"Load demo Vault","vault.demoReset":"Reset demo data","vault.demoLoading":"Loading…","vault.errorPath":"Enter a vault folder path.","vault.error":"Switch failed: {message}","vault.close":"Close","vault.noticeSwitched":"Vault switched","vault.noticeDemo":"Demo Vault loaded","vault.noticeDemoReset":"Demo data reset","agent.updated":"Synced by Agent","agent.toolsTitle":"Agent activity","agent.clear":"Clear","agent.running":"Running","agent.done":"Done","agent.error":"Failed","agent.genericTool":"Agent tool","tool.navigate":"Open workbench page","tool.snapshot":"Read vault snapshot","tool.query":"Query vault data","tool.mutate":"Update vault data","setup.demo":"Load Demo Vault","setup.demoLoading":"Loading demo data…","setup.demoError":"Failed to load demo Vault: {message}","calendar.viewSegmentedAria":"Switch month or week view","case.overdue":"{n}d overdue","case.completeCta":"Complete this event","case.reopenCta":"Reopen case","case.actionNewNext":"Add next step","case.actionEdit":"Edit case","case.actionClose":"Close case","case.actionDelete":"Delete case","case.deleteConfirm":"Delete this case? This cannot be undone.","case.deleting":"Deleting…","case.deleteError":"Delete failed: {message}","case.detailsEmpty":"No details yet","case.detailsAdd":"Add row","case.detailsRemove":"Remove","case.detailsLabelPh":"Label","case.detailsValuePh":"Value","case.detailsSave":"Save details","case.detailsSaving":"Saving…","case.detailsError":"Save failed: {message}","case.detailsAria":"Edit detail row {n}","case.eventsTitle":"Events & schedule","case.eventsAdd":"Add","case.eventsEmpty":"No events yet.","case.historyTitle":"Progress records","case.historyEmpty":"No progress records yet.","case.historyDone":"Mark as done","case.historyUndone":"Mark as not done","case.completeError":"Could not update event: {message}","case.completing":"Updating…","dialog.topTitle":"Case details","dialog.topClose":"Close","customers.pageTitle":"Customers","customers.detailTitle":"Customer details","customers.editTitle":"Edit customer","customers.editAction":"Edit","customers.deleteAction":"Delete customer","customers.deleteConfirm":"Delete this customer?","customers.deleting":"Deleting…","customers.deleteError":"Delete failed: {message}","customers.contactTitle":"Contact","customers.tagsTitle":"Tags","customers.relationsTitle":"Family relations","customers.notesTitle":"Notes","customers.linkedCasesTitle":"Linked cases","customers.phoneEmpty":"Not provided","customers.emailEmpty":"Not provided","customers.notesEmpty":"No notes yet","customers.noRelations":"No family relations yet","customers.tierPlatform":"Customer tier","customers.tierSuffix":"Tier {tier}","customers.linkedCount":"{n} linked cases","customers.relationPillAria":"Open customer {name} (Tier {tier})","todos.pageSubtitle":"{count} routines","todos.renameCategory":"Rename category","todos.startFrom":"Starts {date}","todos.deleteRoutine":"Delete routine","todos.deleteConfirm":"Delete this routine?","todos.deleteError":"Delete failed: {message}","todos.deleting":"Deleting…","day.addEvent":"Add event","day.addRoutine":"Add routine","day.closePill":"Close","case.detailsTitle":"Details","case.newCase":"Add case","customers.tagsEmpty":"No tags yet","notice.caseCompleted":"Event completed","notice.caseUncompleted":"Event reopened","todos.cancel":"Cancel","vault.resetConfirm":"Resetting demo data restores the demo vault. Continue?","legend.events":"Events","legend.tasks":"To-dos","settings.open":"Settings","settings.title":"Settings","settings.lead":"Manage your vault, workbench display preferences and data sync.","settings.vaultSection":"Vault","settings.currentVault":"Current vault","settings.pathEmpty":"No vault path configured","settings.displaySection":"Workbench display & preferences","settings.calendarDefault":"Default calendar view","settings.dshToggle":"Show left AI Assistant panel","settings.dshWidthLabel":"AI Assistant width","settings.dshWidthNarrow":"Narrow","settings.dshWidthMedium":"Medium","settings.dshWidthWide":"Wide","settings.syncSection":"Data sync","settings.refreshNow":"Refresh now","settings.close":"Close","event.syncToCustomer":"Also add to the linked customer’s visits","event.syncToCustomerCase":"Also add to {name}’s visits","customers.visitCaseBadge":"Case","customers.editButton":"Edit customer","customers.linkedExpand":"Expand","customers.linkedCollapse":"Collapse","customers.genderLabel":"Gender","customers.genderUnset":"Not specified","customers.genderMale":"Male","customers.genderFemale":"Female","customers.birthdayLabel":"Birthday (optional)","customers.birthdayShort":"Birthday","customers.ageLabel":"Age (optional)","customers.ageShort":"Age","customers.ageYears":"{age} yrs","customers.insuranceAge":"Ins. Age {age}","customers.birthdayPriorityHint":"Birthday takes priority; calculated insurance age: {age}","customers.birthdayAgeHint":"When birthday is set, insurance age is calculated automatically (over 6 months rounds up)","customers.addressLabel":"Address","customers.addressEmpty":"Not set","customers.addressPlaceholder":"e.g. 128 Sec. 4 Xinyi Rd., Taipei","customers.agePlaceholder":"Optional if birthday is empty","customers.ageInvalid":"Age must be a whole number between 0 and 150.","customers.searchTokensLabel":"Filters","customers.searchTokensAria":"Active search keywords","customers.removeSearchToken":"Remove search filter \"{token}\"","setup.openExisting":"Open existing Vault","setup.existingEyebrow":"Existing Vault","setup.existingTitle":"Choose an existing Obsidian Vault","setup.existingLead":"Pick an existing folder to scan its folders, templates, and frontmatter against the current spec before loading. Your notes are not modified.","setup.existingPathLabel":"Existing Vault folder path","setup.existingCheck":"Check spec","setup.existingRecheck":"Re-check","setup.existingChecking":"Checking Vault spec…","setup.existingConfirm":"Load this Vault","setup.existingLoading":"Loading…","setup.errorNotFound":"Folder not found. Check the path and try again.","inspect.title":"Vault Spec Check Report","inspect.statusOk":"All specs matched","inspect.statusOkHint":"Folders, templates, and note fields match the current version.","inspect.statusWarn":"{n} spec warning(s) found","inspect.statusWarnHint":"You can still load this Vault. Fill in missing fields or update legacy files for full functionality.","inspect.checkedFiles":"{n} files checked","inspect.issueCount":"{n} warnings","inspect.missingFolders":"Missing folders","inspect.missingTemplates":"Missing templates","inspect.legacyTitle":"Legacy items detected","inspect.missingFieldsPrefix":"Missing fields: ","inspect.detailsToggle":"View affected files ({n})","inspect.truncatedNote":"Showing first {shown} of {total}.","inspect.checkCurrent":"Check current Vault spec","inspect.checkPath":"Check spec","inspect.error":"Spec check failed: {message}","stats.collapseTodo":"Hide","stats.expandTodo":"Show","stats.collapseTodoAria":"Collapse today's to-dos panel","stats.expandTodoAria":"Expand today's to-dos panel"};

    const DAY = 86400000;

    const ICONS = {
      calendar: [
        ['rect', { x: 3, y: 5, width: 18, height: 16, rx: 3.5 }],
        ['path', { d: 'M8 3v4M16 3v4M3 10h18' }],
      ],
      chat: [['path', { d: 'M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 3v-3H7a2.5 2.5 0 0 1-2.5-2.5v-7Z' }]],
      check: [['path', { d: 'M5 12.5l4.2 4.2L19 7' }]],
      chevronRight: [['path', { d: 'M9 5l7 7-7 7' }]],
      chevronLeft: [['path', { d: 'M15 5l-7 7 7 7' }]],
      chevronDown: [['path', { d: 'M6 9l6 6 6-6' }]],
      close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
      refresh: [
        ['path', { d: 'M20 11a8 8 0 1 0-2.3 6.3' }],
        ['path', { d: 'M20 4v7h-7' }],
      ],
      clock: [
        ['circle', { cx: 12, cy: 12, r: 9 }],
        ['path', { d: 'M12 7v5l3 2' }],
      ],
      search: [
        ['circle', { cx: 11, cy: 11, r: 7 }],
        ['path', { d: 'M20 20l-4.2-4.2' }],
      ],
      alert: [
        ['path', { d: 'M10.3 4.5L2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0z' }],
        ['path', { d: 'M12 9v4M12 16.5v.2' }],
      ],
      note: [
        ['path', { d: 'M6 3h9l4 4v14H6z' }],
        ['path', { d: 'M15 3v4h4M9 12h7M9 16h5' }],
      ],
      pencil: [
        ['path', { d: 'M4 20l4.4-1.1L19 8.3a2 2 0 0 0-2.8-2.8L5.6 16.1 4 20Z' }],
        ['path', { d: 'M14.8 7l2.8 2.8' }],
      ],
      trash: [
        ['path', { d: 'M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6' }],
      ],
      arrowUpRight: [['path', { d: 'M7 17L17 7M9 7h8v8' }]],
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      user: [
        ['circle', { cx: 12, cy: 8, r: 4 }],
        ['path', { d: 'M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5' }],
      ],
      folder: [
        ['path', { d: 'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }],
      ],
      briefcase: [
        ['rect', { x: 3, y: 7, width: 18, height: 13, rx: 2.5 }],
        ['path', { d: 'M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12.5h18' }],
      ],
      checklist: [
        ['path', { d: 'M9 6h11M9 12h11M9 18h11' }],
        ['path', { d: 'M3.5 6.2l1.3 1.3 2.2-2.4M3.5 12.2l1.3 1.3 2.2-2.4M3.5 18.2l1.3 1.3 2.2-2.4' }],
      ],
      users: [
        ['circle', { cx: 9, cy: 8, r: 3.5 }],
        ['path', { d: 'M2.5 20c0-3.4 2.9-5.5 6.5-5.5s6.5 2.1 6.5 5.5' }],
        ['path', { d: 'M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .7 3.5 2.4 3.5 5.2' }],
      ],
      trash: [
        ['path', { d: 'M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2' }],
        ['path', { d: 'M6 7l1 13h10l1-13M10 11v5M14 11v5' }],
      ],
      grid: [
        ['rect', { x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.5 }],
        ['rect', { x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.5 }],
        ['rect', { x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.5 }],
        ['rect', { x: 13.5, y: 13.5, width: 7, height: 7, rx: 1.5 }],
      ],
      list: [
        ['path', { d: 'M9 6h11M9 12h11M9 18h11' }],
        ['path', { d: 'M4 6h.01M4 12h.01M4 18h.01', strokeWidth: 2.6 }],
      ],
      filter: [
        ['path', { d: 'M4 5h16l-6 7v5l-4 2v-7z' }],
      ],
      settings: [
        ['circle', { cx: 12, cy: 12, r: 3.2 }],
        ['path', { d: 'M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.09a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z' }],
      ],
    };


    function Icon({ name, size = 16, strokeWidth = 1.8, className }) {
      const shapes = ICONS[name] || [];
      return h('svg', {
        className, width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false',
      }, shapes.map((shape, index) => h(shape[0], Object.assign({ key: index }, shape[1]))));
    }

    function fill(template, values) {
      let result = String(template);
      for (const key of Object.keys(values)) {
        result = result.split('{' + key + '}').join(String(values[key]));
      }
      return result;
    }

    function parseDate(value) {
      const parts = String(value).split('-').map(Number);
      return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    }
    function isValidDate(value) {
      return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseDate(value).getTime());
    }
    function diffDays(from, to) {
      return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY);
    }
    function weekdayShort(value, lang) {
      return new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' }).format(parseDate(value));
    }
    function monthDay(value, lang) {
      if (lang.indexOf('zh') === 0) {
        const date = parseDate(value);
        return (date.getUTCMonth() + 1) + '/' + date.getUTCDate();
      }
      return new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(parseDate(value));
    }
    function shortDate(value, lang) {
      if (!value || !isValidDate(value)) return '';
      if (lang.indexOf('zh') === 0) return monthDay(value, lang) + '（' + weekdayShort(value, lang) + '）';
      return new Intl.DateTimeFormat(lang, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(parseDate(value));
    }
    function weekdayHeaderLabel(value, lang) {
      if (!value || !isValidDate(value)) return '';
      if (lang.indexOf('zh') === 0) return new Intl.DateTimeFormat(lang, { weekday: 'narrow', timeZone: 'UTC' }).format(parseDate(value));
      return weekdayShort(value, lang);
    }
    function fullDate(value, lang) {
      const date = parseDate(value);
      if (lang.indexOf('zh') === 0) {
        return date.getUTCFullYear() + '/' + (date.getUTCMonth() + 1) + '/' + date.getUTCDate();
      }
      return new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
    }
    function longDate(value, lang) {
      const date = parseDate(value);
      if (lang.indexOf('zh') === 0) {
        return date.getUTCFullYear() + ' 年 ' + (date.getUTCMonth() + 1) + ' 月 ' + date.getUTCDate() + ' 日（' + weekdayShort(value, lang) + '）';
      }
      return new Intl.DateTimeFormat(lang, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date);
    }
    function monthLabel(month, lang) {
      const parts = String(month).split('-').map(Number);
      const date = new Date(Date.UTC(parts[0], parts[1] - 1, 1));
      if (lang.indexOf('zh') === 0) return parts[0] + ' 年 ' + parts[1] + ' 月';
      return new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
    }
    function shiftMonth(month, delta) {
      const parts = String(month).split('-').map(Number);
      const date = new Date(Date.UTC(parts[0], parts[1] - 1 + delta, 1));
      return date.getUTCFullYear() + '-' + String(date.getUTCMonth() + 1).padStart(2, '0');
    }
    function addDays(value, days) {
      const date = parseDate(value);
      date.setUTCDate(date.getUTCDate() + days);
      return date.toISOString().slice(0, 10);
    }
    function mondayOf(value) {
      const date = parseDate(value);
      return addDays(value, -((date.getUTCDay() + 6) % 7));
    }
    function weekRangeLabel(start, end, lang) {
      if (!isValidDate(start) || !isValidDate(end)) return '';
      const a = parseDate(start);
      const b = parseDate(end);
      const aY = a.getUTCFullYear();
      const aM = a.getUTCMonth() + 1;
      const aD = a.getUTCDate();
      const bY = b.getUTCFullYear();
      const bM = b.getUTCMonth() + 1;
      const bD = b.getUTCDate();
      if (lang.indexOf('zh') === 0) {
        if (aY === bY && aM === bM) return aY + ' 年 ' + aM + ' 月 ' + aD + ' 日 – ' + bD + ' 日';
        if (aY === bY) return aY + ' 年 ' + aM + ' 月 ' + aD + ' 日 – ' + bM + ' 月 ' + bD + ' 日';
        return aY + ' 年 ' + aM + ' 月 ' + aD + ' 日 – ' + bY + ' 年 ' + bM + ' 月 ' + bD + ' 日';
      }
      const shortFmt = new Intl.DateTimeFormat(lang, { month: 'short', day: 'numeric', timeZone: 'UTC' });
      const fullFmt = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      if (aY === bY && aM === bM) return shortFmt.format(a) + ' – ' + bD + ', ' + aY;
      if (aY === bY) return shortFmt.format(a) + ' – ' + fullFmt.format(b);
      return fullFmt.format(a) + ' – ' + fullFmt.format(b);
    }
    function weekStartForMonth(month, today) {
      const anchor = month === String(today).slice(0, 7) ? today : month + '-01';
      return mondayOf(anchor);
    }
    function snapshotHasWeek(snapshot, start) {
      const days = snapshot && Array.isArray(snapshot.days) ? snapshot.days : [];
      const end = addDays(start, 6);
      return days.some(day => day.date === start) && days.some(day => day.date === end);
    }
    function dayNumber(value) {
      return Number(String(value).slice(8, 10));
    }
    function daysInMonth(year, month) {
      return new Date(Date.UTC(year, month, 0)).getUTCDate();
    }
    function computeInsuranceAge(birthday, referenceDate) {
      if (!isValidDate(birthday) || !isValidDate(referenceDate)) return null;
      if (parseDate(birthday).toISOString().slice(0, 10) !== birthday) return null;
      if (parseDate(referenceDate).toISOString().slice(0, 10) !== referenceDate) return null;
      if (birthday > referenceDate) return null;
      const [by, bm, bd] = String(birthday).split('-').map(Number);
      const [ry, rm, rd] = String(referenceDate).split('-').map(Number);
      let fullYears = ry - by;
      if (rm < bm || (rm === bm && rd < bd)) fullYears -= 1;
      if (fullYears < 0) return null;
      const lastY = by + fullYears;
      const totalMonths = lastY * 12 + (bm - 1) + 6;
      const sixY = Math.floor(totalMonths / 12);
      const sixM = (totalMonths % 12) + 1;
      const sixD = Math.min(bd, daysInMonth(sixY, sixM));
      if (ry > sixY || (ry === sixY && (rm > sixM || (rm === sixM && rd > sixD)))) return fullYears + 1;
      return fullYears;
    }
    function formatBirthday(isoDate, lang) {
      if (!isoDate || typeof isoDate !== 'string') return '';
      return String(lang || '').indexOf('zh') === 0 ? isoDate.replace(/-/g, '/') : isoDate;
    }
    function buildTimeOptions() {
      const options = [];
      for (let minutes = 0; minutes < 24 * 60; minutes += 5) {
        options.push(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
      }
      return options;
    }
    const TIME_OPTIONS = buildTimeOptions();
    const HOUR_OPTIONS = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'));
    const MINUTE_OPTIONS = Array.from({ length: 12 }, (_, index) => String(index * 5).padStart(2, '0'));
    function timeFieldsFrom(item) {
      return {
        allDay: item && item.allDay !== false,
        startTime: (item && item.startTime) || '09:00',
        endTime: (item && item.endTime) || '10:00',
      };
    }
    function timeSelectValue(value) {
      if (TIME_OPTIONS.indexOf(value) !== -1) return value;
      const match = /^(\d{2}):(\d{2})$/.exec(String(value || ''));
      if (!match) return TIME_OPTIONS[0];
      const minutes = Number(match[1]) * 60 + Number(match[2]);
      const rounded = Math.min(1439, Math.max(0, Math.round(minutes / 5) * 5));
      return TIME_OPTIONS[Math.max(0, Math.floor(rounded / 5))];
    }
    function timeAfterOneHour(value) {
      const normalized = timeSelectValue(value);
      const minutes = minutesFromTime(normalized);
      if (minutes === null) return '10:00';
      const end = Math.min(23 * 60 + 55, minutes + 60);
      return String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0');
    }
    function TimeSelect({ value, onChange, label, t, invalid, describedBy }) {
      const normalized = timeSelectValue(value);
      const parts = normalized.split(':');
      const hourValue = HOUR_OPTIONS.includes(parts[0]) ? parts[0] : '09';
      const minuteValue = MINUTE_OPTIONS.includes(parts[1]) ? parts[1] : '00';
      return h('div', { className: 'lv-time-pair' },
        h('select', {
          className: 'lv-input lv-time-select', value: hourValue,
          'aria-label': label + ' ' + t('dialog.hourLabel'),
          'aria-invalid': invalid ? 'true' : undefined, 'aria-describedby': describedBy,
          onChange: (event) => onChange(event.target.value + ':' + minuteValue),
        }, HOUR_OPTIONS.map(option => h('option', { key: option, value: option }, option))),
        h('span', { className: 'lv-time-colon', 'aria-hidden': 'true' }, ':'),
        h('select', {
          className: 'lv-input lv-time-select', value: minuteValue,
          'aria-label': label + ' ' + t('dialog.minuteLabel'),
          'aria-invalid': invalid ? 'true' : undefined, 'aria-describedby': describedBy,
          onChange: (event) => onChange(hourValue + ':' + event.target.value),
        }, MINUTE_OPTIONS.map(option => h('option', { key: option, value: option }, option))));
    }
    function minutesFromTime(value) {
      const match = /^(\d{2}):(\d{2})$/.exec(String(value || ''));
      if (!match) return null;
      const minutes = Number(match[1]) * 60 + Number(match[2]);
      return Number.isFinite(minutes) ? minutes : null;
    }
    function shiftDay(date, delta) {
      const parsed = parseDate(date);
      parsed.setUTCDate(parsed.getUTCDate() + delta);
      return parsed.toISOString().slice(0, 10);
    }
    const WEEKDAY_OPTIONS = [
      { code: 'M', zh: '週一', en: 'Mon', shortZh: '一', shortEn: 'Mon' },
      { code: 'T', zh: '週二', en: 'Tue', shortZh: '二', shortEn: 'Tue' },
      { code: 'W', zh: '週三', en: 'Wed', shortZh: '三', shortEn: 'Wed' },
      { code: 'R', zh: '週四', en: 'Thu', shortZh: '四', shortEn: 'Thu' },
      { code: 'F', zh: '週五', en: 'Fri', shortZh: '五', shortEn: 'Fri' },
      { code: 'S', zh: '週六', en: 'Sat', shortZh: '六', shortEn: 'Sat' },
      { code: 'U', zh: '週日', en: 'Sun', shortZh: '日', shortEn: 'Sun' },
    ];
    function weekdayOptionsLabel(lang) {
      return lang.indexOf('zh') === 0 ? WEEKDAY_OPTIONS.map(item => ({ ...item, label: item.zh }))
        : WEEKDAY_OPTIONS.map(item => ({ ...item, label: item.en }));
    }
    function routineRepeatText(routine, t, lang) {
      if (routine.repeat === false) return t('todos.noRepeat');
      const interval = Number(routine.repeatInterval) || 1;
      const withCount = (text) => routine.repeatCount > 0 ? text + ' · ' + fill(t('todos.repeatTimes'), { n: routine.repeatCount }) : text;
      if (routine.fcrDaily) {
        return withCount(interval > 1 ? fill(t('todos.everyDays'), { n: interval }) : t('todos.everyDay'));
      }
      if (routine.dayOfMonth) {
        const text = routine.month
          ? (interval > 1 ? fill(t('todos.everyNYears'), { n: interval }) : t('todos.everyYear'))
          : (interval > 1 ? fill(t('todos.everyMonths'), { n: interval }) : t('todos.everyMonth'));
        return withCount(text);
      }
      const options = weekdayOptionsLabel(lang);
      const codes = Array.isArray(routine.daysOfWeek) ? routine.daysOfWeek : [];
      if (['M', 'T', 'W', 'R', 'F'].every(code => codes.includes(code)) && codes.length === 5) {
        return withCount(t('todos.everyWeekday'));
      }
      const days = (routine.daysOfWeek || []).map(code => {
        const found = options.find(item => item.code === code);
        if (!found) return code;
        return lang.indexOf('zh') === 0 ? found.shortZh : found.label;
      }).join(lang.indexOf('zh') === 0 ? '、' : ', ');
      const base = fill(t('todos.weeklyOn'), { days });
      const text = interval > 1 ? base + ' · ' + fill(t('todos.everyNWeeks'), { n: interval }) : base;
      return withCount(text);
    }
    const WEEKDAY_CODES_BY_INDEX = ['U', 'M', 'T', 'W', 'R', 'F', 'S'];
    function weekdayCodeOf(date) {
      return isValidDate(date) ? WEEKDAY_CODES_BY_INDEX[parseDate(date).getUTCDay()] : 'M';
    }
    function useRepeatFields(initial) {
      const source = initial || {};
      const initialMode = ['daily', 'weekday', 'weekly', 'monthly', 'yearly'].includes(source.repeatMode) ? source.repeatMode : 'daily';
      const fallbackDay = weekdayCodeOf(source.date || source.startRecur);
      const initialDays = Array.isArray(source.daysOfWeek) && source.daysOfWeek.length ? source.daysOfWeek.slice() : [fallbackDay];
      const initialInterval = String(source.repeatInterval || 1);
      const initialCount = source.repeatCount ? String(source.repeatCount) : '';
      const initialRepeat = Boolean(source.repeat);
      const [repeat, setRepeat] = useState(initialRepeat);
      const [repeatMode, setRepeatMode] = useState(initialMode);
      const [repeatInterval, setRepeatInterval] = useState(initialInterval);
      const [daysOfWeek, setDaysOfWeek] = useState(initialDays);
      const [repeatCount, setRepeatCount] = useState(initialCount);
      const dirty = repeat !== initialRepeat || repeatMode !== initialMode || repeatInterval !== initialInterval
        || repeatCount !== initialCount || daysOfWeek.slice().sort().join(',') !== initialDays.slice().sort().join(',');
      function toggleDay(code) {
        setDaysOfWeek(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
      }
      return { repeat, setRepeat, repeatMode, setRepeatMode, repeatInterval, setRepeatInterval, daysOfWeek, setDaysOfWeek, repeatCount, setRepeatCount, dirty, toggleDay };
    }
    function validateRepeatDraft(draft, t) {
      if (!draft.repeat) return null;
      if (draft.repeatMode === 'weekly' && !draft.daysOfWeek.length) return { message: t('todos.errorDays'), field: 'days' };
      const interval = Number(draft.repeatInterval);
      if (draft.repeatMode !== 'weekday' && (!Number.isInteger(interval) || interval < 1 || interval > 365)) {
        return { message: t('todos.errorInterval'), field: 'interval' };
      }
      const countText = draft.repeatCount.trim();
      const countValue = countText === '' ? 0 : Number(countText);
      if (countText !== '' && (!Number.isInteger(countValue) || countValue < 1 || countValue > 999)) {
        return { message: t('todos.errorRepeatCount'), field: 'repeatCount' };
      }
      return null;
    }
    function repeatPayloadFromDraft(draft) {
      const repeat = Boolean(draft.repeat);
      return {
        repeat,
        repeatMode: repeat ? draft.repeatMode : 'daily',
        daysOfWeek: repeat ? (draft.repeatMode === 'weekday' ? ['M', 'T', 'W', 'R', 'F'] : (draft.repeatMode === 'weekly' ? draft.daysOfWeek.slice() : [])) : [],
        repeatInterval: repeat ? (draft.repeatMode === 'weekday' ? 1 : Number(draft.repeatInterval)) : 1,
        repeatCount: repeat ? (draft.repeatCount.trim() === '' ? 0 : Number(draft.repeatCount)) : 0,
      };
    }
    function RepeatFields({ draft, t, lang, errorField, errorId, clearError }) {
      const weekdayOptions = weekdayOptionsLabel(lang);
      const invalid = (field) => errorField === field ? 'true' : undefined;
      const described = (field) => errorField === field ? errorId : undefined;
      const clearOn = (setter) => (event) => { setter(event.target.value); clearError(); };
      return h(React.Fragment, null,
        h('div', { className: 'lv-check-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: draft.repeat, onChange: (event) => { draft.setRepeat(event.target.checked); clearError(); } }),
            h('span', null, t('todos.repeatToggle')))),
        draft.repeat ? h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.repeatLabel')),
            h('select', { className: 'lv-input', value: draft.repeatMode, onChange: (event) => { draft.setRepeatMode(event.target.value); clearError(); } },
              h('option', { value: 'daily' }, t('todos.repeatDaily')),
              h('option', { value: 'weekday' }, t('todos.repeatWeekday')),
              h('option', { value: 'weekly' }, t('todos.repeatWeekly')),
              h('option', { value: 'monthly' }, t('todos.repeatMonthly')),
              h('option', { value: 'yearly' }, t('todos.repeatYearly')))),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.intervalLabel')),
            h('input', {
              className: 'lv-input', type: 'number', min: 1, max: 365, step: 1,
              value: draft.repeatMode === 'weekday' ? '1' : draft.repeatInterval,
              disabled: draft.repeatMode === 'weekday',
              'aria-invalid': invalid('interval'), 'aria-describedby': described('interval'),
              onChange: clearOn(draft.setRepeatInterval),
            }),
            h('span', { className: 'lv-date-help' }, draft.repeatMode === 'daily' ? t('todos.intervalDailyHint') : (draft.repeatMode === 'weekday' ? t('todos.intervalWeekdayHint') : (draft.repeatMode === 'weekly' ? t('todos.intervalWeeklyHint') : (draft.repeatMode === 'monthly' ? t('todos.intervalMonthlyHint') : t('todos.intervalYearlyHint'))))))) : null,
        draft.repeat && draft.repeatMode === 'weekly' ? h('fieldset', { className: 'lv-weekday-picker', tabIndex: -1, 'aria-invalid': invalid('days'), 'aria-describedby': described('days') },
          h('legend', { className: 'lv-field-label' }, t('todos.weekdaysLabel')),
          h('div', { className: 'lv-weekday-options' }, weekdayOptions.map(item => h('label', { key: item.code, className: 'lv-weekday-option' },
            h('input', { type: 'checkbox', checked: draft.daysOfWeek.includes(item.code), onChange: () => { draft.toggleDay(item.code); clearError(); } }),
            h('span', null, lang.indexOf('zh') === 0 ? item.shortZh : item.shortEn))))) : null,
        draft.repeat ? h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('todos.repeatCountLabel')),
          h('input', {
            className: 'lv-input', type: 'number', min: 1, max: 999, step: 1,
            value: draft.repeatCount, placeholder: t('todos.repeatCountPlaceholder'),
            'aria-invalid': invalid('repeatCount'), 'aria-describedby': described('repeatCount'),
            onChange: clearOn(draft.setRepeatCount),
          }),
          h('span', { className: 'lv-date-help' }, t('todos.repeatCountHint')),
          h('span', { className: 'lv-field-hint' }, t('event.repeatHint'))) : null);
    }
    function routineTimeLabel(routine, t) {
      if (routine.allDay) return t('todos.allDay');
      return (routine.startTime || '--:--') + '–' + (routine.endTime || '--:--');
    }
    function routineDateRangeText(routine, t) {
      const start = routine.startRecur ? dateWithWeekday(routine.startRecur, t('locale')) : '—';
      if (routine.repeat === false) return start;
      return fill(t('todos.startFrom'), { date: start });
    }

    function isClosed(item) {
      return item.closed === true || item.status === '已結案';
    }
    function toneFromDue(due, today) {
      if (!due || !isValidDate(due)) return 'none';
      const days = diffDays(today, due);
      if (days < 0) return 'overdue';
      if (days === 0) return 'today';
      if (days <= 3) return 'soon';
      return 'upcoming';
    }
    function caseTone(item, today) {
      if (isClosed(item)) return 'closed';
      if (item.completed) return 'done';
      return toneFromDue(item.due, today);
    }
    function caseComingSoon(item, today) {
      if (!item || isClosed(item) || item.completed || !item.due || !isValidDate(item.due)) return false;
      const days = diffDays(today, item.due);
      return days >= 0 && days <= 3;
    }
    function dueInfo(item, today, t, lang) {
      const tone = caseTone(item, today);
      let relative = '';
      if (tone === 'today') relative = t('case.today');
      else if (tone === 'overdue' && item.due && isValidDate(item.due)) relative = fill(t('case.overdue'), { n: diffDays(item.due, today) });
      else if ((tone === 'soon' || tone === 'upcoming') && item.due && isValidDate(item.due)) {
        const days = diffDays(today, item.due);
        if (days > 0) relative = fill(t('case.upcoming'), { n: days });
      }
      return { tone, relative, date: item.due ? shortDate(item.due, lang) : '' };
    }
    function dateWithWeekday(value, lang) {
      if (!value || !isValidDate(value)) return '';
      const date = parseDate(value);
      if (lang.indexOf('zh') === 0) {
        return date.getUTCFullYear() + '年' + (date.getUTCMonth() + 1) + '月' + date.getUTCDate() + '日（' + weekdayShort(value, lang) + '）';
      }
      return new Intl.DateTimeFormat(lang, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
    }
    function dueRelativeText(due, today, t) {
      if (!due || !isValidDate(due)) return '';
      const days = diffDays(today, due);
      if (days < 0) return fill(t('case.overdue'), { n: -days });
      if (days === 0) return t('case.today');
      return fill(t('case.upcoming'), { n: days });
    }
    function toolActivityLabel(tool, t) {
      const name = String(tool || '').toLowerCase();
      if (/navigat|open|goto|focus/.test(name)) return t('tool.navigate');
      if (/snapshot|summary/.test(name)) return t('tool.snapshot');
      if (/query|search|read|list|get|find|lookup/.test(name)) return t('tool.query');
      if (/update|write|create|delete|mutate|complete|toggle|set|switch|use|rename|add/.test(name)) return t('tool.mutate');
      return tool ? String(tool) : t('agent.genericTool');
    }
    function toolActivitySummary(activity) {
      if (!activity) return '';
      if (activity.summary) return String(activity.summary);
      const args = activity.args;
      if (args && typeof args === 'object') {
        const keys = Object.keys(args);
        if (keys.length) return keys.slice(0, 3).map(key => key + ': ' + String(args[key])).join(' · ');
      }
      return '';
    }
    function splitTitle(item) {
      const raw = String(item.title || '').trim();
      const at = raw.indexOf('｜');
      if (at > 0) return { name: raw.slice(0, at).trim(), sub: raw.slice(at + 1).trim() };
      return { name: raw || item.customer || '—', sub: '' };
    }
    function customerName(item) {
      return item.customer || splitTitle(item).name || '—';
    }
    const CUSTOMER_TIERS = ['A', 'B', 'C', 'D'];
    function customerTier(value) {
      const raw = String(value == null ? '' : value).trim().toUpperCase();
      return CUSTOMER_TIERS.indexOf(raw) >= 0 ? raw : 'C';
    }
    function customerTags(customer) {
      if (!customer) return [];
      const raw = Array.isArray(customer.tags) ? customer.tags : (typeof customer.tag === 'string' && customer.tag ? [customer.tag] : []);
      return raw.map(tag => String(tag || '').trim()).filter(Boolean);
    }

    function customerTierLabel(tier, t) {
      if (tier === 'A') return t('customers.tierA');
      if (tier === 'B') return t('customers.tierB');
      if (tier === 'C') return t('customers.tierC');
      return t('customers.tierD');
    }

    function caseNextSchedule(item, today) {
      if (!item || isClosed(item)) return null;
      const events = Array.isArray(item.events) ? item.events : [];
      if (events.length) {
        const active = events.filter(event => !event.completed && event.due && isValidDate(event.due));
        if (!active.length) return null;
        if (today && isValidDate(today)) {
          const upcoming = active.filter(event => event.due >= today);
          if (upcoming.length) {
            const picked = upcoming
              .slice()
              .sort((a, b) => a.due.localeCompare(b.due) || String(a.startTime || '').localeCompare(String(b.startTime || '')))[0];
            return { date: picked.due, time: picked.startTime || '', next: picked.next || '' };
          }
          const picked = active
            .slice()
            .sort((a, b) => b.due.localeCompare(a.due) || String(b.startTime || '').localeCompare(String(a.startTime || '')))[0];
          return { date: picked.due, time: picked.startTime || '', next: picked.next || '' };
        }
        const picked = active
          .slice()
          .sort((a, b) => a.due.localeCompare(b.due) || String(a.startTime || '').localeCompare(String(b.startTime || '')))[0];
        return { date: picked.due, time: picked.startTime || '', next: picked.next || '' };
      }
      if (item.due && !item.completed && isValidDate(item.due)) {
        return { date: item.due, time: item.startTime || '', next: item.next || '' };
      }
      return null;
    }
    function caseTitleCompare(a, b) {
      return String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hant');
    }
    function compareCaseSchedule(a, b, today, scheduleOf) {
      const aClosed = isClosed(a);
      const bClosed = isClosed(b);
      if (aClosed !== bClosed) return aClosed ? 1 : -1;
      if (aClosed) return caseTitleCompare(a, b);
      const aNext = scheduleOf(a, today);
      const bNext = scheduleOf(b, today);
      if (!aNext && !bNext) return caseTitleCompare(a, b);
      if (!aNext) return 1;
      if (!bNext) return -1;
      const aDiff = diffDays(today, aNext.date);
      const bDiff = diffDays(today, bNext.date);
      const aUpcoming = aDiff >= 0;
      const bUpcoming = bDiff >= 0;
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
      if (aUpcoming && bUpcoming) {
        if (aDiff !== bDiff) return aDiff - bDiff;
      } else if (!aUpcoming && !bUpcoming) {
        if (aDiff !== bDiff) return bDiff - aDiff;
      }
      if (aNext.time !== bNext.time) return String(aNext.time).localeCompare(String(bNext.time));
      return caseTitleCompare(a, b);
    }
    function linkedCaseMeta(item, t, lang, today) {
      if (isClosed(item)) return t('customers.closedCase');
      const next = caseNextSchedule(item, today);
      if (next) return fill(t('customers.nextEvent'), { date: shortDate(next.date, lang) });
      return t('customers.noNextEvent');
    }
    function caseCardSubtitle(item, customer) {
      const raw = String(item.title || '').trim();
      const title = splitTitle(item);
      if (raw && raw.indexOf('｜') !== -1 && title.sub) return title.sub;
      if (raw && raw !== customer) return raw;
      return '';
    }

    function caseCardText(item) {
      const customer = customerName(item);
      const raw = String(item.title || '').trim();
      return { name: customer || raw || '—', subtitle: caseCardSubtitle(item, customer) };
    }

    function caseGoalText(item, t) {
      if (item.completed) {
        const events = Array.isArray(item.events) ? item.events : [];
        const completed = events.filter(event => event.completed)
          .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || '')
            || (b.due || '').localeCompare(a.due || ''))[0];
        if (completed && completed.next && completed.next !== '—') return completed.next;
      }
      return item.next && item.next !== '—' ? item.next : t('case.noNext');
    }
    function sortCasesByDue(cases) {
      return cases.slice().sort((a, b) => {
        const aClosed = isClosed(a);
        const bClosed = isClosed(b);
        if (aClosed !== bClosed) return aClosed ? 1 : -1;
        if (aClosed) return String(a.title).localeCompare(String(b.title), 'zh-Hant');
        const aDue = a.due || '9999-99-99';
        const bDue = b.due || '9999-99-99';
        return aDue.localeCompare(bDue) || String(a.title).localeCompare(String(b.title), 'zh-Hant');
      });
    }
    function sortCasesByProximity(cases, today) {
      return cases.slice().sort((a, b) => compareCaseSchedule(a, b, today, caseNextSchedule));
    }
    function findCustomerForCase(customers, caseItem) {
      if (!caseItem || !Array.isArray(customers)) return null;
      if (caseItem.customerId) {
        const byCustomerId = customers.find(item => item && item.customerId && item.customerId === caseItem.customerId);
        if (byCustomerId) return byCustomerId;
      }
      if (caseItem.customerFileId) {
        const byStem = customers.find(item => item && item.id === caseItem.customerFileId);
        if (byStem) return byStem;
      }
      if (caseItem.customer) {
        const name = String(caseItem.customer).trim();
        const byName = customers.filter(item => item && String(item.name || '').trim() === name);
        if (byName.length) return byName[0];
      }
      return null;
    }
    function casesForCustomer(cases, customer) {
      if (!customer) return [];
      const list = Array.isArray(cases) ? cases : [];
      const name = String(customer.name || '').trim();
      return list.filter(item => {
        if (!item) return false;
        if (item.customerId && customer.customerId && item.customerId === customer.customerId) return true;
        if (item.customerFileId && customer.id && item.customerFileId === customer.id) return true;
        if (!item.customerId && !item.customerFileId) return String(item.customer || '').trim() === name;
        return false;
      });
    }
    function duplicateCustomerNames(customers) {
      const counts = new Map();
      for (const item of Array.isArray(customers) ? customers : []) {
        const name = item && item.name ? String(item.name).trim() : '';
        if (!name) continue;
        counts.set(name, (counts.get(name) || 0) + 1);
      }
      const duplicates = new Set();
      counts.forEach((count, name) => { if (count >= 2) duplicates.add(name); });
      return duplicates;
    }
    function customerDisambigMeta(item) {
      if (!item) return '';
      return [
        item.gender,
        item.birthday ? String(item.birthday).slice(0, 7) : '',
        item.phone,
        item.status,
      ].filter(Boolean).join(' · ');
    }
    function customerOptionLabel(item, dupSet) {
      if (!item) return '';
      if (dupSet && dupSet.has(item.name)) {
        const meta = [
          item.gender,
          item.birthday ? String(item.birthday).slice(0, 7) : '',
          item.phone,
        ].filter(Boolean).join(' · ');
        if (meta) return item.name + '（' + meta + '）';
      }
      return item.name;
    }
    function nextOpenCase(cases) {
      return sortCasesByDue(cases.filter(item => !isClosed(item) && !item.completed && item.due))[0] || null;
    }
    function caseEventsForDate(cases, date) {
      const out = [];
      for (const item of cases) {
        const events = Array.isArray(item.events) ? item.events : [];
        for (const caseEvent of events) {
          if (caseEvent.due !== date) continue;
          if (isClosed(item) && !caseEvent.completed) continue;
          out.push({ item, event: caseEvent, key: item.id + '|' + caseEvent.id, completed: Boolean(caseEvent.completed) });
        }
      }
      return out;
    }

    function calendarEntriesForDate(snapshot, date) {
      const out = [];
      const cases = (snapshot && snapshot.cases) || [];
      const customers = (snapshot && snapshot.customers) || [];
      const selfEvents = (snapshot && (snapshot.selfEventOccurrences || snapshot.selfEvents)) || [];
      const caseEventIds = new Set();
      for (const item of cases) {
        const events = Array.isArray(item.events) ? item.events : [];
        for (const caseEvent of events) {
          if (caseEvent && caseEvent.id) caseEventIds.add(caseEvent.id);
          if (caseEvent.due !== date) continue;
          if (isClosed(item) && !caseEvent.completed) continue;
          out.push({
            kind: 'case', key: 'case|' + item.id + '|' + caseEvent.id, item, event: caseEvent,
            customer: customerName(item),
            title: caseEvent.next && caseEvent.next !== '—' ? caseEvent.next : (item.title || ''),
            date, allDay: caseEvent.allDay !== false, startTime: caseEvent.startTime || '', endTime: caseEvent.endTime || '',
            completed: Boolean(caseEvent.completed), binding: 'case',
          });
        }
      }
      for (const customer of customers) {
        const visits = Array.isArray(customer.visits) ? customer.visits : [];
        for (const visit of visits) {
          if (visit.date !== date) continue;
          if (visit.binding === 'case' || (visit.eventId && caseEventIds.has(visit.eventId))) continue;
          out.push({
            kind: 'visit', key: 'visit|' + customer.id + '|' + visit.id, customerItem: customer, visit,
            customer: customer.name, title: visit.title || '', date,
            allDay: visit.allDay !== false, startTime: visit.startTime || '', endTime: visit.endTime || '',
            completed: false, binding: 'customer',
          });
        }
      }
      for (const selfEvent of selfEvents) {
        if (selfEvent.date !== date) continue;
        out.push({
          kind: 'self', key: 'self|' + (selfEvent.occurrenceKey || (selfEvent.id + '|' + date)), event: selfEvent, customer: '', title: selfEvent.title || '',
          date, allDay: selfEvent.allDay !== false, startTime: selfEvent.startTime || '', endTime: selfEvent.endTime || '',
          completed: false, binding: 'self',
        });
      }
      const order = { case: 0, visit: 1, self: 2 };
      out.sort((a, b) => (Number(b.allDay) - Number(a.allDay))
        || String(a.startTime || '99:99').localeCompare(String(b.startTime || '99:99'))
        || (order[a.kind] - order[b.kind])
        || String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hant'));
      return out;
    }

    function calendarEntryTone(entry, today) {
      return entry.kind === 'case' && entry.completed ? 'done' : 'upcoming';
    }

    function calendarEntryLabel(entry, t) {
      return entry.kind === 'self' ? t('event.selfName') : (entry.customer || '');
    }
    async function readApi(response) {
      let body = null;
      try { body = await response.json(); } catch (error) {}
      if (!response.ok || !body || body.ok !== true) {
        const message = body && body.error && body.error.message ? body.error.message : 'HTTP ' + response.status;
        const error = new Error(message);
        if (body && body.error && body.error.code) error.code = body.error.code;
        throw error;
      }
      return body;
    }
    function attachReplyMeta(snapshot, body) {
      if (!snapshot || typeof snapshot !== 'object') return snapshot;
      const source = body && typeof body === 'object' ? body : {};
      const isDemo = source.isDemo === true || snapshot.isDemo === true;
      const vaultPath = source.vaultPath || snapshot.vaultPath || '';
      const prefs = source.prefs && typeof source.prefs === 'object' ? source.prefs : (snapshot.prefs && typeof snapshot.prefs === 'object' ? snapshot.prefs : null);
      try {
        Object.defineProperty(snapshot, '__reply', {
          value: { isDemo, vaultPath, prefs },
          enumerable: false,
          configurable: true,
          writable: true,
        });
      } catch (error) {}
      if (snapshot.isDemo === undefined) {
        try { snapshot.isDemo = isDemo; } catch (error) {}
      }
      return snapshot;
    }
    async function readReply(response) {
      const body = await readApi(response);
      return attachReplyMeta(body.snapshot, body);
    }
    async function getSnapshot(month) {
      const url = month ? API + '?month=' + encodeURIComponent(month) : API;
      const response = await fetch(url, { method: 'GET', cache: 'no-store', headers: { accept: 'application/json' } });
      return readReply(response);
    }
    async function postAction(payload, month) {
      const body = Object.assign({}, payload);
      if (month) body.month = month;
      const response = await fetch(API, {
        method: 'POST', cache: 'no-store',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      return readReply(response);
    }
    async function postRaw(payload) {
      const response = await fetch(API, {
        method: 'POST', cache: 'no-store',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return readApi(response);
    }

    const dialogFocusReturn = { current: null };
    const CATEGORY_HOLD_MS = 500;
    const CARD_HOLD_MS = 500;

    function prefersReducedMotion() {
      return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function useDialogLifecycle(panelRef, onClose, active = true, lockScroll = true) {
      const onCloseRef = useRef(onClose);
      onCloseRef.current = onClose;
      useEffect(() => {
        if (!active) return undefined;
        const previous = document.activeElement;
        if (previous && previous !== document.body && previous.isConnected !== false
          && !(previous.closest && previous.closest('[role="dialog"][aria-modal="true"]'))) {
          dialogFocusReturn.current = previous;
        }
        const node = panelRef.current;
        if (node) {
          const initial = node.querySelector('[data-autofocus]');
          if (initial && typeof initial.focus === 'function') initial.focus();
          else if (typeof node.focus === 'function') node.focus();
        }
        function onKeyDown(event) {
          if (document.querySelector('.lv-card-menu')) return;
          if (event.key === 'Escape') {
            const target = event.target;
            if (target && target.tagName === 'INPUT' && target.type === 'search' && target.value) return;
            if (target && target.getAttribute && target.getAttribute('role') === 'combobox' && target.getAttribute('aria-expanded') === 'true') return;
            event.preventDefault();
            event.stopPropagation();
            if (typeof onCloseRef.current === 'function') onCloseRef.current();
            return;
          }
          if (event.key !== 'Tab') return;
          const root = panelRef.current;
          if (!root) return;
          const rootNodes = Array.from(root.querySelectorAll('button:not([disabled]):not([tabindex="-1"]):not([aria-hidden="true"]), input:not([disabled]):not([tabindex="-1"]):not([aria-hidden="true"]), textarea:not([disabled]):not([tabindex="-1"]):not([aria-hidden="true"]), select:not([disabled]):not([tabindex="-1"]):not([aria-hidden="true"]), [href]:not([tabindex="-1"]):not([aria-hidden="true"]), [tabindex]:not([tabindex="-1"]):not([aria-hidden="true"])'));
          // Error toasts live outside the dialog so their live region stays exposed; include their controls in the tab cycle.
          const toast = document.querySelector('.lv-toast');
          const toastNodes = toast ? Array.from(toast.querySelectorAll('button:not([disabled]):not([tabindex="-1"]):not([aria-hidden="true"])')) : [];
          const nodes = rootNodes.concat(toastNodes);
          if (!nodes.length) { event.preventDefault(); root.focus(); return; }
          const first = nodes[0];
          const last = nodes[nodes.length - 1];
          if (event.shiftKey) {
            if (document.activeElement === root || document.activeElement === first) { event.preventDefault(); last.focus(); }
          } else if (document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
        document.addEventListener('keydown', onKeyDown, true);
        function preventBackgroundScroll(event) {
          const root = panelRef.current;
          if (root && root.contains(event.target)) return;
          event.preventDefault();
        }
        if (lockScroll) {
          document.addEventListener('wheel', preventBackgroundScroll, { passive: false });
          document.addEventListener('touchmove', preventBackgroundScroll, { passive: false });
        }
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          if (lockScroll) {
            document.removeEventListener('wheel', preventBackgroundScroll);
            document.removeEventListener('touchmove', preventBackgroundScroll);
          }
          window.setTimeout(() => {
            if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
            const target = dialogFocusReturn.current;
            const main = document.getElementById('lv-main-panel');
            if (target && target.isConnected !== false && typeof target.focus === 'function'
              && (typeof target.getClientRects !== 'function' || target.getClientRects().length > 0)) {
              dialogFocusReturn.current = null;
              try { target.focus(); } catch (error) {}
            } else if (main && typeof main.focus === 'function') {
              dialogFocusReturn.current = null;
              main.focus();
            }
          }, 0);
        };
      }, [active]);
    }

    function useDirtyClose(dirty) {
      const [confirming, setConfirming] = useState(false);
      const confirmingRef = useRef(false);
      const dirtyRef = useRef(dirty);
      dirtyRef.current = dirty;
      const pendingRef = useRef(null);
      const returnFocusRef = useRef(null);
      const keepRef = useRef(null);
      useEffect(() => {
        if (confirming && keepRef.current && typeof keepRef.current.focus === 'function') keepRef.current.focus();
      }, [confirming]);
      useEffect(() => {
        if (!dirty && confirming) { confirmingRef.current = false; pendingRef.current = null; returnFocusRef.current = null; setConfirming(false); }
      }, [dirty, confirming]);
      const request = useCallback((action) => {
        if (confirmingRef.current) return;
        if (dirtyRef.current) {
          const active = document.activeElement;
          if (active && active !== document.body && active.closest && active.closest('[role="dialog"][aria-modal="true"]')) {
            returnFocusRef.current = active;
          }
          pendingRef.current = action || null;
          confirmingRef.current = true;
          setConfirming(true);
          return;
        }
        if (typeof action === 'function') action();
      }, []);
      const keepEditing = useCallback(() => {
        pendingRef.current = null;
        confirmingRef.current = false;
        setConfirming(false);
        window.setTimeout(() => {
          const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
          if (!dialog) return;
          const remembered = returnFocusRef.current;
          returnFocusRef.current = null;
          const visible = remembered && remembered.isConnected !== false
            && (typeof remembered.getClientRects !== 'function' || remembered.getClientRects().length > 0);
          const target = visible ? remembered : (dialog.querySelector('[data-autofocus]') || dialog);
          if (target && typeof target.focus === 'function') target.focus();
        }, 0);
      }, []);
      const discard = useCallback(() => {
        const action = pendingRef.current;
        pendingRef.current = null;
        confirmingRef.current = false;
        returnFocusRef.current = null;
        setConfirming(false);
        if (typeof action === 'function') action();
      }, []);
      return { confirming, request, keepEditing, discard, keepRef };
    }

    function DiscardConfirm({ t, guard }) {
      return h('section', { className: 'lv-discard', role: 'alert', 'aria-live': 'assertive' },
        h('div', { className: 'lv-discard-copy' },
          h('p', { className: 'lv-discard-title' }, t('dialog.discardTitle')),
          h('p', { className: 'lv-discard-text' }, t('dialog.discardText'))),
        h('div', { className: 'lv-discard-actions' },
          h('button', { type: 'button', className: 'lv-btn-secondary', ref: guard.keepRef, onClick: guard.keepEditing }, t('dialog.discardKeep')),
          h('button', { type: 'button', className: 'lv-btn-danger', onClick: guard.discard }, t('dialog.discardConfirm'))));
    }

    function HoldCard({ onHold, onClick, className, holdRadius = 17, holdVariant = 'ring', children, onKeyDown, ...rest }) {
      const [holding, setHolding] = useState(false);
      const lineHold = holdVariant === 'line';
      const timerRef = useRef(null);
      const startRef = useRef(null);
      const pointRef = useRef({ x: 0, y: 0 });
      const firedRef = useRef(false);
      useEffect(() => () => { if (timerRef.current) window.clearTimeout(timerRef.current); }, []);
      function cancelHold() {
        if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
        setHolding(false);
      }
      function beginHold(event) {
        if (!onHold) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const nested = event.target && typeof event.target.closest === 'function' ? event.target.closest('button, a, input, select, textarea') : null;
        if (nested && nested !== event.currentTarget) return;
        firedRef.current = false;
        startRef.current = { x: event.clientX, y: event.clientY };
        pointRef.current = { x: event.clientX, y: event.clientY };
        cancelHold();
        setHolding(true);
        const trigger = event.currentTarget;
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          startRef.current = null;
          firedRef.current = true;
          setHolding(false);
          onHold({ x: pointRef.current.x, y: pointRef.current.y, trigger });
        }, CARD_HOLD_MS);
      }
      function moveHold(event) {
        if (!timerRef.current || !startRef.current) return;
        if (Math.hypot(event.clientX - startRef.current.x, event.clientY - startRef.current.y) > 10) {
          startRef.current = null;
          cancelHold();
        } else {
          pointRef.current = { x: event.clientX, y: event.clientY };
        }
      }
      function endHold() {
        startRef.current = null;
        cancelHold();
      }
      function handleClick(event) {
        if (firedRef.current && event.detail !== 0) {
          firedRef.current = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        firedRef.current = false;
        if (onClick) onClick(event);
      }
      function handleContextMenu(event) {
        if (!onHold) return;
        event.preventDefault();
        event.stopPropagation();
        if (firedRef.current) return;
        cancelHold();
        firedRef.current = true;
        window.setTimeout(() => { firedRef.current = false; }, 350);
        onHold({ x: event.clientX, y: event.clientY, trigger: event.currentTarget });
      }
      function handleKeyDown(event) {
        if (onHold && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
          event.preventDefault();
          const rect = event.currentTarget.getBoundingClientRect();
          onHold({ x: rect.left + Math.min(rect.width / 2, 240), y: rect.top + 24, trigger: event.currentTarget });
          return;
        }
        if (onKeyDown) onKeyDown(event);
      }
      return h('button', Object.assign({}, rest, {
        type: rest.type || 'button',
        className: 'lv-hold-card' + (holding ? ' is-holding' : '') + (className ? ' ' + className : ''),
        onPointerDown: beginHold,
        onPointerMove: moveHold,
        onPointerUp: endHold,
        onPointerCancel: endHold,
        onPointerLeave: endHold,
        onContextMenu: handleContextMenu,
        onKeyDown: handleKeyDown,
        onClick: handleClick,
      }),
        children,
        holding
          ? (lineHold
              ? h('span', { className: 'lv-hold-line', 'aria-hidden': 'true' }, h('span', { className: 'lv-hold-line-fill' }))
              : h('svg', { className: 'lv-hold-ring lv-card-ring', 'aria-hidden': 'true', focusable: 'false' },
                  h('rect', { x: 0, y: 0, width: '100%', height: '100%', rx: holdRadius, ry: holdRadius, pathLength: 100 })))
          : null);
    }

    function CardActionMenu({ menu, t, onClose, onEdit, onDelete }) {
      const panelRef = useRef(null);
      const [confirming, setConfirming] = useState(false);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const canEdit = (menu.kind === 'case' || menu.kind === 'customer') && typeof onEdit === 'function';
      const icon = menu.kind === 'routine' ? 'checklist' : menu.kind === 'customer' ? 'user' : 'briefcase';
      const copy = menu.kind === 'case'
        ? { title: t('menu.deleteCaseTitle'), text: t('menu.deleteCaseText') }
        : menu.kind === 'customer'
          ? { title: t('menu.deleteCustomerTitle'), text: fill(t('menu.deleteCustomerText'), { n: menu.linkedCount || 0 }) }
          : { title: t('menu.deleteRoutineTitle'), text: t('menu.deleteRoutineText') };
      useEffect(() => {
        const previous = document.activeElement;
        const node = panelRef.current;
        const first = node ? node.querySelector('[data-menu-autofocus]') : null;
        if (first && typeof first.focus === 'function') first.focus();
        else if (node && typeof node.focus === 'function') node.focus();
        return () => {
          const candidates = [menu.trigger, previous, document.querySelector('[role="dialog"][aria-modal="true"]'), document.getElementById('lv-main-panel')];
          for (const candidate of candidates) {
            if (candidate && candidate !== document.body && candidate.isConnected !== false && typeof candidate.focus === 'function'
              && (typeof candidate.getClientRects !== 'function' || candidate.getClientRects().length > 0)) {
              try { candidate.focus(); } catch (caught) {}
              break;
            }
          }
        };
      }, []);
      useEffect(() => {
        if (!panelRef.current) return;
        const target = confirming ? panelRef.current.querySelector('[data-menu-cancel]') : panelRef.current.querySelector('[role="menuitem"]:not([disabled])');
        if (target && typeof target.focus === 'function') target.focus();
      }, [confirming]);
      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          if (busy) return;
          if (confirming) { setConfirming(false); setError(''); } else onClose();
          return;
        }
        const node = panelRef.current;
        if (!node) return;
        const items = Array.from(node.querySelectorAll('[role="menuitem"]:not([disabled])'));
        if (!items.length) return;
        const index = items.indexOf(document.activeElement);
        if (event.key === 'ArrowDown') { event.preventDefault(); items[(index + 1 + items.length) % items.length].focus(); return; }
        if (event.key === 'ArrowUp') { event.preventDefault(); items[(index - 1 + items.length) % items.length].focus(); return; }
        if (event.key === 'Home') { event.preventDefault(); items[0].focus(); return; }
        if (event.key === 'End') { event.preventDefault(); items[items.length - 1].focus(); return; }
        if (event.key === 'Tab') {
          event.preventDefault();
          const next = index < 0 ? (event.shiftKey ? items.length - 1 : 0) : (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
          items[next].focus();
        }
      }
      async function runDelete() {
        if (busy) return;
        setBusy(true);
        setError('');
        let result;
        try { result = await onDelete(menu); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        if (result && result.ok) { setBusy(false); onClose(); return; }
        setBusy(false);
        setError(fill(t('menu.error'), { message: result && result.error ? result.error : t('error.unknown') }));
      }
      const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
      const viewportH = typeof window !== 'undefined' ? window.innerHeight : 768;
      const width = Math.min(272, Math.max(180, viewportW - 16));
      const estimate = confirming ? 270 : (canEdit ? 205 : 160);
      const anchorX = typeof menu.x === 'number' ? menu.x : 16;
      const anchorY = typeof menu.y === 'number' ? menu.y : 16;
      const left = Math.max(8, Math.min(anchorX, viewportW - width - 8));
      const top = anchorY + estimate > viewportH - 8 ? Math.max(8, anchorY - estimate) : Math.max(8, anchorY);
      const maxHeight = Math.max(160, viewportH - top - 8);
      const actionButton = (action, index) => h('button', {
        key: action.id, type: 'button', role: 'menuitem', className: 'lv-menu-item' + (action.danger ? ' is-danger' : ''),
        'data-menu-autofocus': index === 0 ? 'true' : undefined,
        onClick: action.onSelect,
      }, h(Icon, { name: action.icon, size: 17 }), h('span', null, action.label));
      return h('div', { className: 'lv-menu-layer', onContextMenu: (event) => event.preventDefault(), onClick: (event) => { if (event.target === event.currentTarget && !busy) onClose(); } },
        h('div', {
          className: 'lv-card-menu' + (confirming ? ' is-confirming' : ''), role: 'menu', 'aria-label': t('menu.aria'),
          'aria-labelledby': confirming ? 'lv-menu-confirm-title' : 'lv-menu-title', tabIndex: -1, ref: panelRef,
          style: { left: left + 'px', top: top + 'px', width: width + 'px', maxHeight: maxHeight + 'px' },
          onClick: (event) => event.stopPropagation(), onKeyDown: handleKeyDown,
        },
          confirming
            ? [
                h('p', { key: 'eyebrow', className: 'lv-menu-eyebrow' }, h(Icon, { name: 'alert', size: 13 }), t('menu.confirmEyebrow')),
                h('p', { key: 'title', className: 'lv-menu-title', id: 'lv-menu-confirm-title' }, copy.title),
                h('p', { key: 'text', className: 'lv-menu-text' }, copy.text),
                error ? h('p', { key: 'error', className: 'lv-form-error', role: 'alert' }, error) : null,
                h('div', { key: 'actions', className: 'lv-menu-actions' },
                  h('button', { type: 'button', role: 'menuitem', className: 'lv-menu-item', 'data-menu-cancel': 'true', disabled: busy, onClick: () => { if (!busy) { setConfirming(false); setError(''); } } }, t('menu.cancel')),
                  h('button', { type: 'button', role: 'menuitem', className: 'lv-menu-item is-danger', disabled: busy, 'aria-busy': busy ? 'true' : undefined, onClick: runDelete }, h(Icon, { name: 'trash', size: 17 }), h('span', null, busy ? t('menu.deleting') : t('menu.confirmDelete')))),
              ]
            : [
                h('p', { key: 'eyebrow', className: 'lv-menu-eyebrow' }, h(Icon, { name: icon, size: 13 }), t('menu.aria')),
                h('p', { key: 'title', className: 'lv-menu-title', id: 'lv-menu-title' }, menu.label),
                h('div', { key: 'actions', className: 'lv-menu-actions' },
                  canEdit ? actionButton({ id: 'edit', label: t('menu.edit'), icon: 'pencil', onSelect: () => { onClose(); onEdit(menu); } }, 0) : null,
                  actionButton({ id: 'delete', label: t('menu.delete'), icon: 'trash', danger: true, onSelect: () => { setConfirming(true); setError(''); } }, canEdit ? 1 : 0)),
              ]));
    }

    function EmptyState({ icon = 'note', title, hint }) {
      return h('div', { className: 'lv-empty-card' },
        h('span', { className: 'lv-empty-icon', 'aria-hidden': 'true' }, h(Icon, { name: icon, size: 20 })),
        h('div', { className: 'lv-empty-copy' },
          h('p', { className: 'lv-empty-title' }, title),
          hint ? h('p', { className: 'lv-empty-hint' }, hint) : null));
    }

    function normalizeSearchText(value) {
      return String(value || '').normalize('NFKC').toLowerCase().trim();
    }
    function searchMatches(query, values) {
      const needle = normalizeSearchText(query);
      if (!needle) return true;
      return values.some(value => normalizeSearchText(value).includes(needle));
    }
    function parseSearchTokens(query) {
      const raw = String(query || '').normalize('NFKC').trim();
      if (!raw) return [];
      const seen = new Set();
      const tokens = [];
      for (const part of raw.split(/[\s\u3000]+/)) {
        if (!part) continue;
        const key = part.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        tokens.push(part);
      }
      return tokens;
    }
    function removeSearchToken(query, targetIndex) {
      return parseSearchTokens(query).filter((_, index) => index !== targetIndex).join(' ');
    }
    function searchMatchesAllTokens(tokens, values) {
      if (!tokens || !tokens.length) return true;
      const normalizedValues = (Array.isArray(values) ? values : [values]).map(value => normalizeSearchText(value));
      return tokens.every(token => {
        const needle = normalizeSearchText(token);
        return normalizedValues.some(value => value.includes(needle));
      });
    }
    function textMatchesAnyToken(text, tokens) {
      if (!tokens || !tokens.length) return false;
      const haystack = normalizeSearchText(text);
      return tokens.some(token => {
        const needle = normalizeSearchText(token);
        return needle !== '' && haystack.includes(needle);
      });
    }
    function highlightMatchText(text, tokens) {
      if (!text || !tokens || !tokens.length) return text;
      const display = String(text).normalize('NFKC');
      const lower = display.toLowerCase();
      const needles = Array.from(new Set(tokens.map(token => normalizeSearchText(token)).filter(Boolean)));
      const ranges = [];
      for (const needle of needles) {
        let from = 0;
        while (from <= lower.length - needle.length) {
          const at = lower.indexOf(needle, from);
          if (at === -1) break;
          ranges.push([at, at + needle.length]);
          from = at + Math.max(1, needle.length);
        }
      }
      if (!ranges.length) return display;
      ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const merged = [];
      for (const range of ranges) {
        const last = merged[merged.length - 1];
        if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
        else merged.push([range[0], range[1]]);
      }
      const out = [];
      let cursor = 0;
      merged.forEach(([start, end], index) => {
        if (start > cursor) out.push(display.slice(cursor, start));
        out.push(h('mark', { key: 'm-' + index, className: 'lv-search-mark' }, display.slice(start, end)));
        cursor = end;
      });
      if (cursor < display.length) out.push(display.slice(cursor));
      return out;
    }
    function readStoredViewMode(pageKey, fallback = 'cards') {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const saved = window.localStorage.getItem('dsh.lifevault.applehig.viewMode.' + pageKey);
          if (saved === 'list' || saved === 'cards') return saved;
        }
      } catch (error) {}
      return fallback === 'list' ? 'list' : 'cards';
    }
    function writeStoredViewMode(pageKey, mode) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('dsh.lifevault.applehig.viewMode.' + pageKey, mode === 'list' ? 'list' : 'cards');
        }
      } catch (error) {}
    }
    function itemId(item) { return item && item.id; }
    function useSearchLeaving(allItems, visibleItems, query, getId) {
      const [leaving, setLeaving] = useState([]);
      const previousRef = useRef(allItems);
      const timerRef = useRef(null);
      const visibleKey = visibleItems.map(getId).join('|');
      useEffect(() => {
        const trimmed = String(query || '').trim();
        const previous = previousRef.current || [];
        previousRef.current = visibleItems;
        if (!trimmed) {
          if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
          setLeaving([]);
          return undefined;
        }
        if (prefersReducedMotion()) {
          if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
          setLeaving([]);
          return undefined;
        }
        const visibleIds = new Set(visibleItems.map(getId));
        const nextLeaving = previous.filter(item => !visibleIds.has(getId(item)));
        setLeaving(current => {
          const map = new Map();
          for (const item of current) map.set(getId(item), item);
          for (const item of nextLeaving) map.set(getId(item), item);
          for (const item of visibleItems) map.delete(getId(item));
          return Array.from(map.values());
        });
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          setLeaving([]);
          timerRef.current = null;
        }, 190);
        return () => {
          if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
        };
      }, [query, visibleKey]);
      useEffect(() => () => {
        if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
      }, []);
      return leaving;
    }
    function useCardFlip(containerRef, signature) {
      const previousRef = useRef(new Map());
      useLayoutEffect(() => {
        const root = containerRef.current;
        if (!root || prefersReducedMotion()) return;
        const nodes = Array.from(root.querySelectorAll('[data-flip-id]'));
        const next = new Map();
        for (const node of nodes) {
          const id = node.getAttribute('data-flip-id');
          if (!id || node.classList.contains('lv-search-leaving')) continue;
          const rect = node.getBoundingClientRect();
          next.set(id, rect);
          const old = previousRef.current.get(id);
          if (!old) continue;
          const dx = old.left - rect.left;
          const dy = old.top - rect.top;
          if ((Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) && typeof node.animate === 'function') {
            node.animate([
              { transform: 'translate(' + dx + 'px, ' + dy + 'px)' },
              { transform: 'translate(0, 0)' },
            ], { duration: 260, easing: 'cubic-bezier(.22, .8, .3, 1)' });
          }
        }
        previousRef.current = next;
      }, [signature]);
    }
    function SearchField({ value, onChange, placeholder, clearLabel }) {
      return h('div', { className: 'lv-search-field', role: 'search', 'aria-label': placeholder },
        h('span', { className: 'lv-search-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'search', size: 18 })),
        h('input', {
          type: 'search', className: 'lv-search-input', value,
          placeholder, 'aria-label': placeholder, autoComplete: 'off', spellCheck: false, enterKeyHint: 'search',
          onChange: (event) => onChange(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Escape' && value) {
              event.preventDefault();
              event.stopPropagation();
              onChange('');
            }
          },
        }),
        value ? h('button', {
          type: 'button', className: 'lv-search-clear', 'aria-label': clearLabel,
          onClick: () => { onChange(''); },
        }, h(Icon, { name: 'close', size: 14 })) : null);
    }

    function SectionHead({ titleId, title, subtitle, titleAfter, meta }) {
      return h('div', { className: 'lv-sec-head' },
        h('div', { className: 'lv-sec-lead' },
          h('h2', { className: 'lv-sec-title', id: titleId }, title, titleAfter || null),
          subtitle ? h('p', { className: 'lv-sec-sub' }, subtitle) : null),
        meta || null);
    }

    function ViewToggle({ view, onChange, t }) {
      const isList = view === 'list';
      return h('div', { className: 'lv-view-toggle-group', role: 'group', 'aria-label': t('view.listAria') + ' / ' + t('view.cardsAria') },
        h('button', {
          type: 'button', className: 'lv-view-toggle-btn' + (!isList ? ' is-active' : ''),
          'aria-label': t('view.cardsAria'), title: t('view.cardsAria'),
          'aria-pressed': !isList ? 'true' : 'false',
          onClick: () => onChange('cards'),
        }, h(Icon, { name: 'grid', size: 16 })),
        h('button', {
          type: 'button', className: 'lv-view-toggle-btn' + (isList ? ' is-active' : ''),
          'aria-label': t('view.listAria'), title: t('view.listAria'),
          'aria-pressed': isList ? 'true' : 'false',
          onClick: () => onChange('list'),
        }, h(Icon, { name: 'list', size: 16 })));
    }

    function TagDeleteConfirm({ tag, t, busy, error, onCancel, onConfirm, idPrefix }) {
      const cancelRef = useRef(null);
      const titleId = idPrefix + '-delete-title';
      const descId = idPrefix + '-delete-desc';
      useEffect(() => {
        const node = cancelRef.current;
        if (!node || typeof node.focus !== 'function') return;
        if (node.disabled) return;
        node.focus();
      }, []);
      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          if (!busy) onCancel();
          return;
        }
        if (event.key !== 'Tab') return;
        const buttons = Array.from(event.currentTarget.querySelectorAll('button:not(:disabled)'));
        if (!buttons.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      return h('div', { className: 'lv-tag-confirm', role: 'alertdialog', 'aria-modal': 'false', 'aria-labelledby': titleId, 'aria-describedby': descId, onKeyDown: handleKeyDown },
        h('p', { className: 'lv-tag-confirm-title', id: titleId }, fill(t('tags.deleteTitle'), { tag })),
        h('p', { className: 'lv-tag-confirm-desc', id: descId }, t('tags.deleteDesc')),
        error ? h('p', { className: 'lv-form-error', role: 'alert' }, error) : null,
        h('div', { className: 'lv-tag-confirm-actions' },
          h('button', { ref: cancelRef, type: 'button', className: 'lv-btn-secondary lv-tag-confirm-btn', disabled: busy, onClick: onCancel }, t('dialog.cancel')),
          h('button', { type: 'button', className: 'lv-btn-danger lv-tag-confirm-btn', disabled: busy, 'aria-busy': busy ? 'true' : undefined, onClick: onConfirm },
            busy ? t('menu.deleting') : t('menu.confirmDelete'))));
    }

    function useTagDelete(onDeleteTag, t, onDeleted) {
      const [target, setTarget] = useState(null);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const targetRef = useRef(null);
      function begin(tag) {
        targetRef.current = tag;
        setTarget(tag);
        setBusy(false);
        setError('');
      }
      function cancel() {
        targetRef.current = null;
        setTarget(null);
        setBusy(false);
        setError('');
      }
      async function confirm() {
        const tag = targetRef.current;
        if (!tag || busy || !onDeleteTag) return;
        setBusy(true);
        setError('');
        let result;
        try { result = await onDeleteTag(tag); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) {
          targetRef.current = null;
          setTarget(null);
          setError('');
          if (onDeleted) onDeleted(tag);
        } else {
          setError(result && result.error ? result.error : t('error.unknown'));
        }
      }
      return { target, ref: targetRef, busy, error, begin, cancel, confirm };
    }

    function TagFilter({ tags, selected, onChange, counts, multi, t, inputId, onDeleteTag }) {
      const wrapRef = useRef(null);
      const triggerRef = useRef(null);
      const listRef = useRef(null);
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = inputId + '-listbox';
      const selectedList = Array.isArray(selected) ? selected.filter(Boolean) : [];
      const allTags = Array.from(new Set([...(Array.isArray(tags) ? tags : []), ...selectedList])).filter(Boolean);
      const ordered = [...selectedList, ...allTags.filter(tag => !selectedList.includes(tag))];
      const countsMap = counts || {};
      const options = [{ kind: 'all', value: '' }, ...ordered.map(tag => ({ kind: 'tag', value: tag, count: Number(countsMap[tag] || 0) }))];
      const hasTags = ordered.length > 0;
      const summary = selectedList.length ? selectedList.join('、') : t('filter.all');
      const ariaLabel = hasTags ? fill(t('filter.buttonAria'), { summary }) : t('filter.noTags');
      const del = useTagDelete(onDeleteTag, t, (tag) => {
        if (selectedList.includes(tag)) onChange(selectedList.filter(item => item !== tag));
        setOpen(false);
        setActive(-1);
      });
      const activeId = open && !del.target && active >= 0 && options[active] ? inputId + '-option-' + active : undefined;

      function cancelDelete() {
        del.cancel();
        const node = triggerRef.current;
        if (node && typeof node.focus === 'function') node.focus();
      }

      useEffect(() => {
        if (!open) return undefined;
        function handleOutside(event) {
          if (wrapRef.current && wrapRef.current.contains(event.target)) return;
          del.cancel();
          setOpen(false);
          setActive(-1);
        }
        document.addEventListener('mousedown', handleOutside, true);
        return () => document.removeEventListener('mousedown', handleOutside, true);
      }, [open]);

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      function openMenu() {
        if (!hasTags) return;
        setOpen(true);
        setActive(selectedList.length ? 1 : 0);
      }

      function closeMenu() {
        del.cancel();
        setOpen(false);
        setActive(-1);
      }

      function chooseOption(option) {
        if (option.kind === 'all') {
          onChange([]);
          closeMenu();
          return;
        }
        if (multi) {
          const exists = selectedList.includes(option.value);
          const next = exists ? selectedList.filter(tag => tag !== option.value) : [...selectedList, option.value];
          onChange(next);
          setActive(-1);
          return;
        }
        onChange(selectedList[0] === option.value ? [] : [option.value]);
        closeMenu();
      }

      function handleKeyDown(event) {
        if (del.target) {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancelDelete(); }
          return;
        }
        if (event.key === 'Delete' && open && active >= 1 && options[active] && options[active].kind === 'tag' && onDeleteTag) {
          event.preventDefault();
          del.begin(options[active].value);
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openMenu(); return; }
          if (options.length) setActive(current => current < 0 ? 0 : (current + 1) % options.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openMenu(); return; }
          if (options.length) setActive(current => current <= 0 ? options.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!open) { openMenu(); return; }
          const option = options[active];
          if (option) chooseOption(option);
          return;
        }
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          closeMenu();
          return;
        }
        if (event.key === 'Tab' && open) {
          closeMenu();
        }
      }

      return h('div', { className: 'lv-tag-filter' + (open ? ' is-open' : '') + (selectedList.length ? ' has-selection' : ''), ref: wrapRef },
        h('button', {
          type: 'button', id: inputId, ref: triggerRef, className: 'lv-btn-secondary lv-tag-filter-btn', disabled: !hasTags,
          'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': open && !del.target ? listboxId : undefined,
          'aria-activedescendant': activeId, 'aria-label': ariaLabel, title: ariaLabel,
          onClick: () => { if (open) closeMenu(); else openMenu(); }, onKeyDown: handleKeyDown,
        },
          h(Icon, { name: 'filter', size: 16 }),
          h('span', { className: 'lv-tag-filter-label' }, summary),
          h(Icon, { name: 'chevronRight', size: 14, className: 'lv-filter-chevron' })),
        open ? h('div', { className: 'lv-tag-filter-panel' },
          del.target
            ? h(TagDeleteConfirm, { tag: del.target, t, busy: del.busy, error: del.error, onCancel: cancelDelete, onConfirm: del.confirm, idPrefix: inputId })
            : [
                h('ul', { key: 'list', id: listboxId, role: 'listbox', 'aria-multiselectable': multi ? 'true' : undefined, 'aria-label': t('filter.label'), className: 'lv-tag-filter-list', ref: listRef },
                  options.map((option, index) => {
                    const isAll = option.kind === 'all';
                    const isSelected = isAll ? selectedList.length === 0 : selectedList.includes(option.value);
                    return h('li', {
                      key: isAll ? 'all' : option.value, id: inputId + '-option-' + index, role: 'option', 'aria-selected': isSelected ? 'true' : 'false',
                      className: 'lv-tag-filter-option' + (index === active ? ' is-active' : '') + (isSelected ? ' is-selected' : ''),
                      onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index), onClick: () => chooseOption(option),
                    },
                      h('span', { className: 'lv-tag-filter-option-name' }, isAll ? t('filter.all') : option.value),
                      h('span', { className: 'lv-tag-filter-option-side' },
                        isAll ? null : h('span', { className: 'lv-tag-filter-option-count' }, String(option.count)),
                        isSelected ? h(Icon, { name: 'check', size: 15, className: 'lv-combobox-option-check' }) : null,
                        !isAll && onDeleteTag ? h('button', {
                          type: 'button', tabIndex: -1, className: 'lv-tag-filter-option-delete',
                          'aria-label': fill(t('tags.deleteAction'), { tag: option.value }), title: fill(t('tags.deleteAction'), { tag: option.value }),
                          onMouseDown: (event) => { event.preventDefault(); event.stopPropagation(); },
                          onClick: (event) => { event.preventDefault(); event.stopPropagation(); del.begin(option.value); },
                        }, h(Icon, { name: 'trash', size: 14 })) : null));
                  })),
                h('p', { key: 'note', className: 'lv-tag-filter-note' }, multi ? t('filter.multiHint') : t('filter.singleHint')),
              ]) : null);
    }

    function PageTabs({ page, onChange, t }) {
      const tabs = [
        { id: 'calendar', icon: 'calendar', label: t('page.calendar') },
        { id: 'cases', icon: 'briefcase', label: t('page.cases') },
        { id: 'todos', icon: 'checklist', label: t('page.todos') },
        { id: 'customers', icon: 'users', label: t('page.customers') },
      ];
      const refs = useRef({});
      function move(event, index) {
        let next = index;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        onChange(tabs[next].id);
        const node = refs.current[tabs[next].id];
        if (node && typeof node.focus === 'function') node.focus();
      }
      return h('nav', { className: 'lv-tabs', role: 'tablist', 'aria-label': t('page.navAria') },
        tabs.map((tab, index) => h('button', {
          key: tab.id, id: 'lv-tab-' + tab.id, type: 'button', role: 'tab',
          'aria-selected': page === tab.id, 'aria-controls': 'lv-main-panel',
          tabIndex: page === tab.id ? 0 : -1,
          ref: (node) => { refs.current[tab.id] = node; },
          className: 'lv-tab' + (page === tab.id ? ' is-active' : ''),
          onClick: () => onChange(tab.id),
          onKeyDown: (event) => move(event, index),
        }, h(Icon, { name: tab.icon, size: 18 }), h('span', null, tab.label))));
    }

﻿    function MonthDayCell({ day, today, snapshot, t, lang, onOpenCase, onOpenCustomer, onOpenSelfEvent, onOpenDay, focusDate, onFocusDay, onDayKeyDown, weekView = false, maxRows = 3 }) {
      const tasks = day.tasks || [];
      const isToday = day.date === today;
      const entries = calendarEntriesForDate(snapshot, day.date);
      const eventBudget = weekView ? 8 : Math.min(2, maxRows);
      const totalBudget = weekView ? Math.max(8, maxRows) : maxRows;
      const shownEvents = entries.slice(0, eventBudget);
      const shownTasks = tasks.slice(0, Math.max(0, totalBudget - shownEvents.length));
      const hiddenEvents = entries.slice(shownEvents.length);
      const hiddenTasks = tasks.slice(shownTasks.length);
      const hiddenCount = hiddenEvents.length + hiddenTasks.length;
      const hiddenSummary = [
        ...hiddenTasks.map(task => task.title),
        ...hiddenEvents.map(entry => calendarEntryLabel(entry, t) + (entry.title ? ' · ' + entry.title : '')),
      ].join(' / ');
      const dayLabel = longDate(day.date, lang) + (isToday ? (lang.indexOf('zh') === 0 ? '，' : ', ') + t('todayChip') : '');
      const overflowLabel = hiddenCount ? fill(t('calendar.more'), { n: hiddenCount }) + (hiddenSummary ? ' · ' + hiddenSummary : '') : '';
      function openEntry(entry, event) {
        event.stopPropagation();
        if (entry.kind === 'case') onOpenCase(entry.item.id, entry.event.id);
        else if (entry.kind === 'visit') onOpenCustomer(entry.customerItem.id);
        else onOpenSelfEvent(entry.event.id);
      }
      function openDay(event) {
        event.stopPropagation();
        onOpenDay(day.date);
      }
      const eventNodes = shownEvents.map(entry => {
        const tone = calendarEntryTone(entry, today);
        const label = calendarEntryLabel(entry, t);
        const titleText = entry.title || '';
        const timePrefix = weekView && entry.allDay === false && entry.startTime ? entry.startTime : '';
        const toneLabel = tone === 'done' ? t('dialog.actionCompleted') : '';
        const fullLabel = label + (titleText ? ' · ' + titleText : '');
        return h('button', {
          key: entry.key, type: 'button', tabIndex: -1,
          className: 'lv-event lv-event--' + entry.kind + ' is-' + tone + (entry.completed ? ' is-done' : ''),
          title: (timePrefix ? timePrefix + ' ' : '') + fullLabel,
          'aria-label': fullLabel + (timePrefix ? ' · ' + timePrefix : '') + (toneLabel ? ' · ' + toneLabel : ''),
          onClick: (event) => openEntry(entry, event),
        },
          h('span', { className: 'lv-event-mark' + (tone === 'done' ? '' : ' is-dot'), 'aria-hidden': 'true' },
            tone === 'done' ? h(Icon, { name: 'check', size: 9, strokeWidth: 2.6 }) : h('span', { className: 'lv-event-dot' })),
          h('span', { className: 'lv-event-name' },
            timePrefix ? h('span', { className: 'lv-event-time' }, timePrefix) : null,
            h('span', { className: 'lv-event-customer' }, label),
            titleText ? h('span', { className: 'lv-event-sep', 'aria-hidden': 'true' }, '·') : null,
            titleText ? h('span', { className: 'lv-event-title' }, titleText) : null));
      });
      const taskNodes = shownTasks.map(task => {
        const timePrefix = weekView && task.time ? task.time : '';
        const doneLabel = task.done ? t('dialog.actionCompleted') : '';
        const taskLabel = (timePrefix ? timePrefix + ' ' : '') + task.title + (doneLabel ? ' · ' + doneLabel : '');
        return h('button', {
          key: task.id, type: 'button', tabIndex: -1,
          className: 'lv-event lv-event--task lv-day-task' + (task.done ? ' is-done' : ''),
          title: taskLabel, 'aria-label': taskLabel, onClick: openDay,
        },
          h('span', { className: 'lv-event-mark', 'aria-hidden': 'true' },
            task.done ? h(Icon, { name: 'check', size: 9, strokeWidth: 2.6 }) : h('span', { className: 'lv-task-box' })),
          h('span', { className: 'lv-event-name' },
            timePrefix ? h('span', { className: 'lv-event-time' }, timePrefix) : null,
            h('span', { className: 'lv-day-task-title' }, task.title)));
      });
      return h('div', {
        className: 'lv-day lv-month-day' + (isToday ? ' is-today' : '') + (day.inMonth === false && !weekView ? ' is-outside' : ''),
        role: 'group',
        'aria-label': dayLabel,
        onClick: () => onOpenDay(day.date),
      },
        h('button', {
          type: 'button', className: 'lv-day-head', id: 'lv-day-' + day.date,
          tabIndex: day.date === focusDate ? 0 : -1,
          'aria-label': fill(t('calendar.openDay'), { date: dayLabel }) + (overflowLabel ? ' · ' + overflowLabel : ''),
          title: overflowLabel || undefined,
          onFocus: () => onFocusDay(day.date),
          onKeyDown: (event) => onDayKeyDown(event, day.date),
          onClick: openDay,
        },
          h('span', { className: 'lv-day-date' }, dayNumber(day.date)),
          hiddenCount ? h('span', { className: 'lv-day-overflow', 'aria-hidden': 'true' }, '+' + hiddenCount) : null),
        eventNodes.length ? h('div', { className: 'lv-day-events' }, eventNodes) : null,
        taskNodes.length ? h('div', { className: 'lv-day-tasks' }, taskNodes) : null);
    }

    function MonthCalendar({ snapshot, t, lang, view = 'month', weekStart, monthBusy, onChangeView, onPrev, onNext, onToday, onOpenCase, onOpenCustomer, onOpenSelfEvent, onOpenDay }) {
      const days = snapshot.days || [];
      const month = snapshot.month;
      const currentMonth = snapshot.today.slice(0, 7);
      const isWeek = view === 'week';
      const weekStartDate = isWeek ? (weekStart || weekStartForMonth(month, snapshot.today)) : '';
      const weekEndDate = isWeek ? addDays(weekStartDate, 6) : '';
      const calendarDays = isWeek ? days.filter(day => day.date >= weekStartDate && day.date <= weekEndDate) : days;
      const weekdays = isWeek ? calendarDays : days.slice(0, 7);
      const currentWeekStart = mondayOf(snapshot.today);
      const isCurrentPeriod = isWeek ? weekStartDate === currentWeekStart : month === currentMonth;
      const periodTitle = isWeek ? weekRangeLabel(weekStartDate, weekEndDate, lang) : monthLabel(month, lang);
      const prevLabel = isWeek ? t('calendar.weekPrev') : t('calendar.monthPrev');
      const nextLabel = isWeek ? t('calendar.weekNext') : t('calendar.monthNext');
      const [focusDate, setFocusDate] = useState(snapshot.today);
      const activeDate = calendarDays.some(day => day.date === focusDate)
        ? focusDate
        : ((calendarDays.find(day => day.date === snapshot.today) || calendarDays.find(day => day.inMonth !== false) || calendarDays[0] || {}).date || '');
      function focusDay(date) {
        setFocusDate(date);
        const node = document.getElementById('lv-day-' + date);
        if (node && typeof node.focus === 'function') node.focus();
      }
      function onDayKeyDown(event, date) {
        const index = calendarDays.findIndex(day => day.date === date);
        if (index < 0) return;
        let nextIndex = index;
        if (event.key === 'ArrowLeft') nextIndex = index - 1;
        else if (event.key === 'ArrowRight') nextIndex = index + 1;
        else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          if (isWeek) { event.preventDefault(); return; }
          nextIndex = index + (event.key === 'ArrowUp' ? -7 : 7);
        }
        else if (event.key === 'Home') nextIndex = index - (index % 7);
        else if (event.key === 'End') nextIndex = index - (index % 7) + 6;
        else return;
        event.preventDefault();
        const target = calendarDays[Math.max(0, Math.min(calendarDays.length - 1, nextIndex))];
        if (target) focusDay(target.date);
      }
      const legend = h('ul', { className: 'lv-legend', 'aria-hidden': 'true' },
        h('li', null, h('span', { className: 'lv-legend-swatch lv-legend-swatch--event' }, h('span', { className: 'lv-legend-dot' })), t('legend.events')),
        h('li', null, h('span', { className: 'lv-legend-swatch lv-legend-swatch--task' }, h('span', { className: 'lv-legend-dot' })), t('legend.tasks')));
      const viewSwitcher = h('div', { className: 'lv-view-seg', role: 'group', 'aria-label': t('calendar.viewSegmentedAria') },
        h('button', {
          type: 'button', className: 'lv-view-seg-btn' + (!isWeek ? ' is-active' : ''),
          'aria-pressed': !isWeek ? 'true' : 'false', 'aria-label': t('calendar.viewMonth'),
          onClick: () => { if (isWeek) onChangeView('month'); },
        }, t('calendar.viewMonth')),
        h('button', {
          type: 'button', className: 'lv-view-seg-btn' + (isWeek ? ' is-active' : ''),
          'aria-pressed': isWeek ? 'true' : 'false', 'aria-label': t('calendar.viewWeek'),
          onClick: () => { if (!isWeek) onChangeView('week'); },
        }, t('calendar.viewWeek')));
      return h('section', { className: 'lv-month-section', 'aria-labelledby': 'lv-calendar-title', 'aria-busy': monthBusy ? 'true' : undefined },
        monthBusy ? h('span', { className: 'lv-sr-only', role: 'status' }, t('calendar.monthLoading')) : null,
        h('div', { className: 'lv-month-toolbar' },
          h('div', { className: 'lv-month-nav' },
            h('button', {
              type: 'button', className: 'lv-icon-btn lv-nav-btn', onClick: onPrev, disabled: monthBusy,
              'aria-label': prevLabel, title: prevLabel,
            }, h(Icon, { name: 'chevronLeft', size: 16 })),
            h('h2', { className: 'lv-month-title', id: 'lv-calendar-title', 'aria-live': 'polite', title: periodTitle }, periodTitle),
            h('button', {
              type: 'button', className: 'lv-icon-btn lv-nav-btn', onClick: onNext, disabled: monthBusy,
              'aria-label': nextLabel, title: nextLabel,
            }, h(Icon, { name: 'chevronRight', size: 16 })),
            !isCurrentPeriod ? h('button', {
              type: 'button', className: 'lv-today-btn', onClick: onToday, disabled: monthBusy,
            }, isWeek ? t('calendar.thisWeek') : t('calendar.thisMonth')) : null),
          h('div', { className: 'lv-month-meta' }, legend, viewSwitcher)),
        calendarDays.length
          ? h('div', { className: 'lv-month-wrap' },
              h('div', { className: 'lv-weekdays', 'aria-hidden': 'true' },
                weekdays.map(day => h('span', { key: day.date }, weekdayHeaderLabel(day.date, lang)))),
              h('div', { className: 'lv-month' + (isWeek ? ' is-week' : '') },
                calendarDays.map(day => h(MonthDayCell, {
                  key: day.date, day, today: snapshot.today, snapshot, t, lang,
                  onOpenCase, onOpenCustomer, onOpenSelfEvent, onOpenDay,
                  weekView: isWeek, maxRows: isWeek ? 8 : 3,
                  focusDate: activeDate, onFocusDay: setFocusDate, onDayKeyDown,
                }))))
          : h(EmptyState, { icon: 'calendar', title: t('calendar.empty') }));
    }

    function TodoPanel({ day, today, t, lang, busyTaskId, onToggleTask }) {
      const tasks = day && Array.isArray(day.tasks) ? day.tasks : [];
      const dateValue = (day && day.date) || today;
      const done = tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const total = tasks.length;
      const allDone = total > 0 && done === total;
      return h('aside', { id: 'lv-todo-panel', tabIndex: -1, className: 'lv-todo-panel', 'aria-label': t('todo.eyebrow') },
        h('div', { className: 'lv-todo-head' },
          h('div', null,
            h('h2', { className: 'lv-todo-title' }, t('todo.titleToday')),
            h('p', { className: 'lv-todo-date' }, monthDay(dateValue, lang))),
          total > 0 ? h('span', { className: 'lv-todo-count' + (allDone ? ' is-done' : ''), 'aria-live': 'polite' }, fill(t('todo.doneOf'), { done, total })) : null),
        total > 0 ? h('div', { className: 'lv-progress-track', 'aria-hidden': 'true' },
          h('span', { className: 'lv-progress-fill' + (allDone ? ' is-complete' : ''), style: { width: Math.round(done / total * 100) + '%' } })) : null,
        total === 0
          ? h('div', { className: 'lv-todo-empty' },
              h('span', { className: 'lv-todo-empty-icon' }, h(Icon, { name: 'calendar', size: 18 })),
              h('p', { className: 'lv-todo-empty-title' }, t('todo.empty')),
              h('p', { className: 'lv-todo-empty-text' }, t('todo.emptyHint')))
          : h('ul', { className: 'lv-todo-list', 'aria-busy': busyTaskId !== null }, tasks.map(task => h('li', { key: task.id },
              h('button', {
                type: 'button', role: 'checkbox', 'aria-checked': task.done, className: 'lv-task',
                'aria-disabled': busyTaskId !== null ? 'true' : undefined, 'aria-busy': busyTaskId === task.id ? 'true' : undefined,
                onClick: () => onToggleTask(task),
              },
                h('span', { className: 'lv-check', 'aria-hidden': 'true' }, task.done ? h(Icon, { name: 'check', size: 12, strokeWidth: 2.5 }) : null),
                h('span', { className: 'lv-task-time' }, task.time || ''),
                h('span', { className: 'lv-task-body' },
                  h('span', { className: 'lv-task-title' }, task.title),
                  task.kind === 'routine' ? h('span', { className: 'lv-task-tag', title: task.category || t('todos.uncategorized') }, task.category || t('todos.uncategorized')) : null))))),
        allDone ? h('p', { className: 'lv-todo-done' }, h(Icon, { name: 'check', size: 14, strokeWidth: 2.3 }), t('todo.allDone')) : null);
    }

    function DayDialog({ day, today, snapshot, t, lang, busyTaskId, onToggleTask, onOpenCase, onOpenCustomer, onOpenSelfEvent, onClose, onNavigateDay, onSaveEvent, onSaveRoutine, routineCategories }) {
      const panelRef = useRef(null);
      const trackRef = useRef(null);
      const dragRef = useRef(null);
      const scrollRef = useRef(null);
      const previewRef = useRef(null);
      const fabRef = useRef(null);
      const panelGuardRef = useRef(null);
      const sidePanelRef = useRef(null);
      const hadPanelRef = useRef(false);
      const resizeRef = useRef(null);
      const scrollLoopRef = useRef(null);
      const pointerRef = useRef({ y: 0, t: 0, vy: 0, frameT: 0 });
      const timeSyncNonceRef = useRef(0);
      const [drag, setDrag] = useState(null);
      const [resizeEdge, setResizeEdge] = useState(null);
      const [timeSync, setTimeSync] = useState(null);
      const [panelMode, setPanelMode] = useState(null);
      const [panelInitial, setPanelInitial] = useState(null);
      const [preview, setPreview] = useState(null);
      const [allDayExpanded, setAllDayExpanded] = useState(false);
      const [allDayOverflow, setAllDayOverflow] = useState(false);
      const allDayListRef = useRef(null);
      const dayDateKey = day && day.date;
      const handleTimePreview = useCallback((next) => {
        setPreview(current => {
          if (current && current.date === next.date && current.allDay === next.allDay && current.startTime === next.startTime && current.endTime === next.endTime) return current;
          return next;
        });
      }, []);
      useDialogLifecycle(panelRef, onClose, !panelMode);
      useLayoutEffect(() => {
        setAllDayExpanded(false);
        setAllDayOverflow(false);
      }, [dayDateKey]);
      useLayoutEffect(() => {
        const node = allDayListRef.current;
        if (!node) { setAllDayOverflow(false); return undefined; }
        const measure = () => setAllDayOverflow(current => {
          if (allDayExpanded) return current;
          const overflowing = node.scrollHeight > node.clientHeight + 1;
          return current === overflowing ? current : overflowing;
        });
        measure();
        if (allDayExpanded) return undefined;
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(measure);
          observer.observe(node);
          return () => observer.disconnect();
        }
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
          window.addEventListener('resize', measure);
          return () => window.removeEventListener('resize', measure);
        }
        return undefined;
      }, [dayDateKey, snapshot, allDayExpanded]);
      useEffect(() => () => {
        if (scrollLoopRef.current) cancelAnimationFrame(scrollLoopRef.current);
        scrollLoopRef.current = null;
        resizeRef.current = null;
        dragRef.current = null;
      }, []);
      useEffect(() => {
        if (panelMode) { hadPanelRef.current = true; return; }
        if (!hadPanelRef.current) return;
        hadPanelRef.current = false;
        const fab = fabRef.current;
        if (fab && typeof fab.focus === 'function') fab.focus();
      }, [panelMode]);
      useEffect(() => {
        if (!panelMode || !day || !preview || preview.date !== day.date || preview.allDay !== false) return;
        if (dragRef.current || resizeRef.current) return;
        const scroller = scrollRef.current;
        const block = previewRef.current;
        if (!scroller || !block) return;
        const sRect = scroller.getBoundingClientRect();
        const bRect = block.getBoundingClientRect();
        if (!sRect.height || !bRect.height) return;
        const target = scroller.scrollTop + (bRect.top - sRect.top) - Math.max(0, (sRect.height - bRect.height) / 2);
        if (Math.abs(target - scroller.scrollTop) < 12) return;
        scroller.scrollTo({ top: Math.max(0, target), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }, [panelMode, day && day.date, preview && preview.date, preview && preview.allDay, preview && preview.startTime, preview && preview.endTime]);
      if (!day) return null;
      const HOUR_HEIGHT = 88;
      const DRAG_SNAP = 15;
      const tasks = Array.isArray(day.tasks) ? day.tasks : [];
      const entries = calendarEntriesForDate(snapshot, day.date);
      const allDay = [];
      const timed = [];
      for (const task of tasks) {
        const start = minutesFromTime(task.time);
        if (start === null) {
          allDay.push({ key: 'task-' + task.id, kind: 'task', task, title: task.title, done: task.done });
          continue;
        }
        const endRaw = minutesFromTime(task.endTime);
        const end = endRaw !== null && endRaw > start ? endRaw : Math.min(24 * 60, start + 30);
        timed.push({ key: 'task-' + task.id, kind: 'task', task, title: task.title, done: task.done, start, end });
      }
      for (const entry of entries) {
        const start = minutesFromTime(entry.startTime);
        const done = entry.kind === 'case' ? Boolean(entry.completed) : false;
        const tone = calendarEntryTone(entry, today);
        const label = calendarEntryLabel(entry, t);
        const titleText = entry.kind === 'case' ? label : (entry.title ? label + ' · ' + entry.title : label);
        if (entry.allDay === false && start !== null) {
          const endRaw = minutesFromTime(entry.endTime);
          const end = endRaw !== null && endRaw > start ? endRaw : Math.min(24 * 60, start + 30);
          timed.push({ key: entry.key, kind: entry.kind, entry, title: titleText, done, start, end, tone });
        } else {
          allDay.push({ key: entry.key, kind: entry.kind, entry, title: titleText, done, tone });
        }
      }
      timed.sort((a, b) => a.start - b.start || a.end - b.end);
      const coarsePointer = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(pointer: coarse)').matches;
      const visualEnd = (event) => Math.max(event.end, event.start + (coarsePointer ? 30 : 21));
      const clusters = [];
      let current = [];
      let clusterEnd = -1;
      for (const event of timed) {
        if (current.length && event.start >= clusterEnd) {
          clusters.push(current);
          current = [];
          clusterEnd = -1;
        }
        current.push(event);
        clusterEnd = Math.max(clusterEnd, visualEnd(event));
      }
      if (current.length) clusters.push(current);
      for (const cluster of clusters) {
        const colEnds = [];
        for (const event of cluster) {
          let col = colEnds.findIndex(end => end <= event.start);
          if (col === -1) { col = colEnds.length; colEnds.push(visualEnd(event)); }
          else colEnds[col] = visualEnd(event);
          event.col = col;
        }
        for (const event of cluster) event.cols = colEnds.length;
      }
      const earliestStart = timed.reduce((min, event) => Math.min(min, event.start), 24 * 60);
      const startHour = Math.min(6, Math.max(0, Math.floor(earliestStart / 60)));
      const originMinute = startHour * 60;
      const totalHours = 24 - startHour;
      const timelineHeight = totalHours * HOUR_HEIGHT;
      const hours = Array.from({ length: totalHours }, (_, index) => startHour + index);
      const offsetY = (minutes) => (minutes - originMinute) / 60 * HOUR_HEIGHT;
      const openEvent = (event) => {
        if (event.kind === 'task') { if (event.task) onToggleTask(event.task); return; }
        const entry = event.entry;
        if (!entry) return;
        runWithPanelGuard(() => {
          onClose();
          if (entry.kind === 'case') onOpenCase(entry.item.id, entry.event.id);
          else if (entry.kind === 'visit') onOpenCustomer(entry.customerItem.id);
          else if (entry.kind === 'self') onOpenSelfEvent(entry.event.id);
        });
      };
      const iconFor = (event) => {
        if (event.done) return 'check';
        if (event.kind === 'task') return 'checklist';
        if (event.kind === 'visit') return 'users';
        if (event.kind === 'self') return 'clock';
        return null;
      };
      const renderChip = (event) => {
        const cls = 'lv-day-chip lv-day-chip--' + event.kind + (event.done ? ' is-done' : '') + (event.tone ? ' is-' + event.tone : '');
        const statusPrefix = event.done ? t('dialog.actionCompleted') : '';
        const iconName = iconFor(event);
        return h('button', {
          key: event.key, type: 'button', className: cls,
          title: event.title, 'aria-label': (statusPrefix ? statusPrefix + ' · ' : '') + event.title,
          'aria-pressed': event.kind === 'task' ? Boolean(event.done) : undefined,
          'aria-busy': event.task && busyTaskId === event.task.id ? 'true' : undefined,
          onClick: () => openEvent(event),
        }, iconName ? h('span', { className: 'lv-day-chip-check', 'aria-hidden': 'true' }, h(Icon, { name: iconName, size: 13, strokeWidth: 2.2 })) : null, event.title);
      };
      const renderTimed = (event) => {
        const top = offsetY(event.start);
        const short = event.end - event.start < 30;
        const height = Math.max((event.end - event.start) / 60 * HOUR_HEIGHT, 30);
        const cls = 'lv-day-event lv-day-event--' + event.kind + (event.done ? ' is-done' : '') + (event.tone ? ' is-' + event.tone : '') + (short ? ' is-short' : '');
        const startLabel = (event.entry && event.entry.startTime) || (event.task && event.task.time) || '';
        const endLabel = (event.entry && event.entry.endTime) || (event.task && event.task.endTime) || '';
        const range = endLabel ? startLabel + '–' + endLabel : startLabel;
        const statusPrefix = event.done ? t('dialog.actionCompleted') : '';
        const iconName = iconFor(event);
        return h('button', {
          key: event.key, type: 'button', className: cls,
          style: {
            top: top + 'px', height: height + 'px',
            left: 'calc(' + (event.col / event.cols * 100) + '% + 2px)',
            width: 'calc(' + (100 / event.cols) + '% - 4px)',
          },
          title: range + ' ' + event.title,
          'aria-label': range + (statusPrefix ? ' · ' + statusPrefix : '') + ' · ' + event.title,
          'aria-pressed': event.kind === 'task' ? Boolean(event.done) : undefined,
          'aria-busy': event.task && busyTaskId === event.task.id ? 'true' : undefined,
          onClick: () => openEvent(event),
        },
          short ? null : h('span', { className: 'lv-day-event-time' }, range),
          h('span', { className: 'lv-day-event-title' }, iconName ? h(Icon, { name: iconName, size: 12, strokeWidth: 2.2 }) : null, event.title));
      };
      const nowLine = day.date === today ? (() => {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false }).format(now).split(':');
        const minutes = Number(parts[0]) * 60 + Number(parts[1]);
        if (minutes < originMinute) return null;
        return h('div', { className: 'lv-day-now', style: { top: offsetY(minutes) + 'px' }, 'aria-hidden': 'true' });
      })() : null;
      function minuteFromClientYRaw(clientY) {
        const node = trackRef.current;
        if (!node) return 9 * 60;
        const rect = node.getBoundingClientRect();
        if (!rect.height) return 9 * 60;
        const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        return originMinute + ratio * totalHours * 60;
      }
      function minuteFromClientY(clientY) {
        return Math.min(23 * 60 + 45, Math.max(0, Math.round(minuteFromClientYRaw(clientY) / DRAG_SNAP) * DRAG_SNAP));
      }
      function minuteFromPointer(event) {
        return minuteFromClientY(event.clientY);
      }
      function nowMs() {
        return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
      }
      function recordPointer(clientY) {
        const now = nowMs();
        const state = pointerRef.current;
        if (state.t) {
          const dt = Math.max(1, now - state.t);
          const vy = (clientY - state.y) / dt;
          state.vy = state.vy * 0.65 + vy * 0.35;
        }
        state.y = clientY;
        state.t = now;
      }
      function edgeScrollSpeed(clientY) {
        const scroller = scrollRef.current;
        if (!scroller) return 0;
        const rect = scroller.getBoundingClientRect();
        if (!rect.height) return 0;
        const zone = Math.min(72, Math.max(40, rect.height * 0.22));
        const topDist = clientY - rect.top;
        const bottomDist = rect.bottom - clientY;
        let direction = 0;
        let factor = 0;
        if (topDist < zone) { direction = -1; factor = (zone - topDist) / zone; }
        else if (bottomDist < zone) { direction = 1; factor = (zone - bottomDist) / zone; }
        if (!direction) return 0;
        const inside = Math.min(1, factor);
        const base = factor <= 1
          ? 5.5 * Math.pow(inside, 1.8)
          : Math.min(46, 5.5 + (factor - 1) * 24);
        const boost = 1 + Math.min(2.4, Math.abs(pointerRef.current.vy || 0) * 0.55);
        return direction * base * boost;
      }
      function applyCreateAtPointer(clientY) {
        const current = dragRef.current;
        if (!current) return;
        current.end = minuteFromClientY(clientY);
        setDrag({ start: current.start, end: current.end });
      }
      function applyResizeAtPointer(clientY) {
        const current = resizeRef.current;
        if (!current) return;
        const raw = minuteFromClientYRaw(clientY) + current.offset;
        const snapped = Math.round(raw / 5) * 5;
        if (current.edge === 'start') current.start = Math.max(0, Math.min(current.end - 5, snapped));
        else current.end = Math.min(23 * 60 + 55, Math.max(current.start + 5, snapped));
        setPreview(prev => prev ? Object.assign({}, prev, {
          startTime: formatMinute(current.start),
          endTime: formatMinute(current.end),
        }) : prev);
      }
      function applyPointerTime() {
        if (dragRef.current) applyCreateAtPointer(pointerRef.current.y);
        else if (resizeRef.current) applyResizeAtPointer(pointerRef.current.y);
      }
      function autoScrollStep(now) {
        scrollLoopRef.current = null;
        if (!dragRef.current && !resizeRef.current) return;
        const scroller = scrollRef.current;
        const state = pointerRef.current;
        if (scroller) {
          if (state.t && now - state.t > 40) state.vy *= 0.86;
          const dt = state.frameT ? Math.min(40, Math.max(8, now - state.frameT)) : 16.67;
          state.frameT = now;
          const speed = edgeScrollSpeed(state.y);
          if (speed) {
            const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
            const before = scroller.scrollTop;
            const next = Math.max(0, Math.min(max, before + speed * (dt / 16.67)));
            if (next !== before) {
              scroller.scrollTop = next;
              applyPointerTime();
            }
          }
        }
        scrollLoopRef.current = requestAnimationFrame(autoScrollStep);
      }
      function startAutoScroll() {
        if (scrollLoopRef.current) return;
        pointerRef.current.frameT = nowMs();
        scrollLoopRef.current = requestAnimationFrame(autoScrollStep);
      }
      function stopAutoScroll() {
        if (scrollLoopRef.current) cancelAnimationFrame(scrollLoopRef.current);
        scrollLoopRef.current = null;
      }
      function formatMinute(minutes) {
        const safe = Math.min(23 * 60 + 55, Math.max(0, minutes));
        return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
      }
      function handleTrackPointerDown(event) {
        if (event.button !== undefined && event.button !== 0) return;
        if (event.pointerType === 'touch') return;
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('button')) return;
        const start = minuteFromPointer(event);
        dragRef.current = { start, pointerId: event.pointerId };
        pointerRef.current = { y: event.clientY, t: nowMs(), vy: 0, frameT: 0 };
        setDrag({ start, end: start });
        startAutoScroll();
        if (event.currentTarget && typeof event.currentTarget.setPointerCapture === 'function') {
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) {}
        }
        event.preventDefault();
      }
      function handleTrackPointerMove(event) {
        if (!dragRef.current || event.pointerId !== dragRef.current.pointerId) return;
        recordPointer(event.clientY);
        applyCreateAtPointer(event.clientY);
      }
      function handleTrackPointerUp(event) {
        const currentDrag = dragRef.current;
        if (!currentDrag || event.pointerId !== currentDrag.pointerId) return;
        stopAutoScroll();
        dragRef.current = null;
        setDrag(null);
        const pointerMinute = minuteFromPointer(event);
        let start = Math.min(currentDrag.start, pointerMinute);
        let end = Math.max(currentDrag.start, pointerMinute);
        if (end - start < DRAG_SNAP) { start = currentDrag.start; end = Math.min(23 * 60 + 55, start + 60); }
        end = Math.min(23 * 60 + 55, Math.max(end, start + 5));
        if (end <= start) start = Math.max(0, end - 60);
        if (event.currentTarget && typeof event.currentTarget.releasePointerCapture === 'function') {
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (error) {}
        }
        runWithPanelGuard(() => openPanel('event', { allDay: false, startTime: formatMinute(start), endTime: formatMinute(end) }));
      }
      function handleTrackPointerCancel() {
        stopAutoScroll();
        dragRef.current = null;
        setDrag(null);
      }
      function startResize(event, edge) {
        if (event.pointerType === 'touch') return;
        if (!hasPreview) return;
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const start = previewStartMin;
        const end = previewEndMin;
        if (start === null || end === null || end <= start) return;
        const pointerExact = minuteFromClientYRaw(event.clientY);
        const edgeMinute = edge === 'start' ? start : end;
        resizeRef.current = {
          pointerId: event.pointerId, edge, offset: edgeMinute - pointerExact,
          start, end, origStart: start, origEnd: end,
        };
        pointerRef.current = { y: event.clientY, t: nowMs(), vy: 0, frameT: 0 };
        setResizeEdge(edge);
        startAutoScroll();
        if (event.currentTarget && typeof event.currentTarget.setPointerCapture === 'function') {
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) {}
        }
      }
      function handleResizePointerMove(event) {
        if (!resizeRef.current || event.pointerId !== resizeRef.current.pointerId) return;
        event.preventDefault();
        recordPointer(event.clientY);
        applyResizeAtPointer(event.clientY);
      }
      function handleResizePointerUp(event) {
        const current = resizeRef.current;
        if (!current || event.pointerId !== current.pointerId) return;
        event.preventDefault();
        event.stopPropagation();
        recordPointer(event.clientY);
        applyResizeAtPointer(event.clientY);
        stopAutoScroll();
        resizeRef.current = null;
        setResizeEdge(null);
        if (event.currentTarget && typeof event.currentTarget.releasePointerCapture === 'function') {
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (error) {}
        }
        if (current.start !== current.origStart || current.end !== current.origEnd) {
          timeSyncNonceRef.current += 1;
          setTimeSync({ nonce: timeSyncNonceRef.current, startTime: formatMinute(current.start), endTime: formatMinute(current.end) });
        }
      }
      function handleResizePointerCancel() {
        const current = resizeRef.current;
        stopAutoScroll();
        resizeRef.current = null;
        setResizeEdge(null);
        if (current && (current.start !== current.origStart || current.end !== current.origEnd)) {
          setPreview(prev => prev ? Object.assign({}, prev, { startTime: formatMinute(current.origStart), endTime: formatMinute(current.origEnd) }) : prev);
        }
      }
      function runWithPanelGuard(action) {
        if (!panelMode) { action(); return; }
        const guard = panelGuardRef.current;
        if (guard && typeof guard.request === 'function') guard.request(action);
        else action();
      }
      function openPanel(mode, range) {
        const start = range && range.startTime ? timeSelectValue(range.startTime) : '09:00';
        const rangeAllDay = range && range.allDay !== undefined ? Boolean(range.allDay) : true;
        setPreview(null);
        setTimeSync(null);
        setPanelInitial({
          date: (range && range.date) || day.date,
          allDay: rangeAllDay,
          startTime: start,
          endTime: range && range.endTime ? timeSelectValue(range.endTime) : timeAfterOneHour(start),
        });
        setPanelMode(mode);
      }
      function closePanel() {
        stopAutoScroll();
        resizeRef.current = null;
        setResizeEdge(null);
        panelGuardRef.current = null;
        setPanelMode(null);
        setPreview(null);
        setTimeSync(null);
      }
      function requestPanelMode(mode) {
        if (mode === panelMode) return;
        const run = () => { stopAutoScroll(); resizeRef.current = null; setResizeEdge(null); setPreview(null); setTimeSync(null); setPanelMode(mode); };
        const guard = panelGuardRef.current;
        if (guard && typeof guard.request === 'function') guard.request(run);
        else run();
      }
      function requestPanelClose() {
        const guard = panelGuardRef.current;
        if (guard && typeof guard.request === 'function') guard.request(closePanel);
        else closePanel();
      }
      const header = h('header', { className: 'lv-day-toolbar' },
        h('div', { className: 'lv-day-nav' },
          h('button', { type: 'button', className: 'lv-icon-btn lv-nav-btn', 'aria-label': t('day.prev'), title: t('day.prev'), onClick: () => runWithPanelGuard(() => onNavigateDay(shiftDay(day.date, -1))) },
            h(Icon, { name: 'chevronLeft', size: 16 })),
          h('h2', { className: 'lv-day-modal-title', id: 'lv-day-dialog-title' }, longDate(day.date, lang)),
          h('button', { type: 'button', className: 'lv-icon-btn lv-nav-btn', 'aria-label': t('day.next'), title: t('day.next'), onClick: () => runWithPanelGuard(() => onNavigateDay(shiftDay(day.date, 1))) },
            h(Icon, { name: 'chevronRight', size: 16 }))),
        h('div', { className: 'lv-day-toolbar-actions' },
          h('button', { type: 'button', className: 'lv-today-btn', onClick: () => runWithPanelGuard(() => onNavigateDay(today)) }, t('todayChip')),
          h('button', { type: 'button', className: 'lv-btn-primary', onClick: () => runWithPanelGuard(() => openPanel('event')) },
            h(Icon, { name: 'plus', size: 14 }), t('day.addEvent')),
          h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-soft-blue', onClick: () => runWithPanelGuard(() => openPanel('routine')) },
            h(Icon, { name: 'check', size: 14 }), t('day.addRoutine')),
          h('button', { type: 'button', className: 'lv-pill-btn', 'aria-label': t('dialog.close'), onClick: () => runWithPanelGuard(onClose) }, t('day.closePill'))));
      const dragHint = h('p', { className: 'lv-day-drag-hint' },
        h(Icon, { name: 'calendar', size: 13 }), t('day.dragHint'));
      const allDayRow = h('div', { className: 'lv-day-allday' },
        h('span', { className: 'lv-day-allday-label' }, t('day.allDay')),
        h('div', { className: 'lv-day-allday-body' },
          h('div', {
            className: 'lv-day-allday-list' + (allDayExpanded ? ' is-expanded' : ' is-collapsed'),
            id: 'lv-day-allday-list', ref: allDayListRef,
          }, allDay.length ? allDay.map(renderChip) : h('span', { className: 'lv-day-allday-empty' }, t('day.noAllDay'))),
          allDayOverflow ? h('button', {
            type: 'button', className: 'lv-day-allday-toggle',
            'aria-expanded': allDayExpanded ? 'true' : 'false', 'aria-controls': 'lv-day-allday-list',
            onClick: () => setAllDayExpanded(open => !open),
          }, allDayExpanded ? t('dialog.historyCollapse') : t('day.showAll')) : null));
      const hoursColumn = h('div', { className: 'lv-day-hours', 'aria-hidden': 'true' },
        hours.map(hour => h('div', { key: hour, className: 'lv-day-hour-label', style: { height: HOUR_HEIGHT + 'px' } }, String(hour).padStart(2, '0') + ':00')));
      const dragTop = drag ? offsetY(Math.min(drag.start, drag.end)) : 0;
      const dragHeight = drag ? Math.max(12, Math.abs(drag.end - drag.start) / 60 * HOUR_HEIGHT) : 0;
      const previewStartMin = preview && preview.date === day.date && preview.allDay === false ? minutesFromTime(preview.startTime) : null;
      const previewEndMin = preview && preview.date === day.date && preview.allDay === false ? minutesFromTime(preview.endTime) : null;
      const hasPreview = !drag && previewStartMin !== null && previewEndMin !== null && previewEndMin > previewStartMin;
      const calloutRange = drag
        ? { start: Math.min(drag.start, drag.end), end: Math.max(drag.start, drag.end) }
        : (hasPreview ? { start: previewStartMin, end: previewEndMin } : null);
      const calloutActive = Boolean(drag || resizeEdge);
      let calloutEdgeMin = 0;
      if (drag) calloutEdgeMin = drag.end;
      else if (resizeEdge === 'start') calloutEdgeMin = previewStartMin;
      else if (resizeEdge === 'end') calloutEdgeMin = previewEndMin;
      else if (hasPreview) calloutEdgeMin = (previewStartMin + previewEndMin) / 2;
      const calloutTop = calloutRange ? Math.max(20, Math.min(timelineHeight - 20, offsetY(calloutEdgeMin))) : 0;
      const axisCallout = calloutRange ? h('div', {
        className: 'lv-day-axis-callout' + (calloutActive ? ' is-active' : ''),
        style: { top: calloutTop + 'px' },
        'aria-hidden': 'true',
      }, h('span', { className: 'lv-day-axis-callout-time' }, formatMinute(calloutRange.start) + '–' + formatMinute(calloutRange.end))) : null;
      const track = h('div', {
        className: 'lv-day-track lv-day-track--selectable',
        ref: trackRef,
        style: { height: timelineHeight + 'px' },
        onPointerDown: handleTrackPointerDown,
        onPointerMove: handleTrackPointerMove,
        onPointerUp: handleTrackPointerUp,
        onPointerCancel: handleTrackPointerCancel,
      },
        hours.map(hour => h('div', { key: hour, className: 'lv-day-hour-line', style: { top: offsetY(hour * 60) + 'px' } })),
        nowLine,
        hasPreview ? h('div', {
          className: 'lv-day-preview', ref: previewRef,
          style: { top: offsetY(previewStartMin) + 'px', height: Math.max(24, (previewEndMin - previewStartMin) / 60 * HOUR_HEIGHT) + 'px' },
          'aria-hidden': 'true',
        },
          h('div', { key: 'handle-start', className: 'lv-day-preview-handle lv-day-preview-handle--start', 'data-edge': 'start',
            onPointerDown: (event) => startResize(event, 'start'), onPointerMove: handleResizePointerMove, onPointerUp: handleResizePointerUp, onPointerCancel: handleResizePointerCancel }),
          h('div', { key: 'handle-end', className: 'lv-day-preview-handle lv-day-preview-handle--end', 'data-edge': 'end',
            onPointerDown: (event) => startResize(event, 'end'), onPointerMove: handleResizePointerMove, onPointerUp: handleResizePointerUp, onPointerCancel: handleResizePointerCancel })) : null,
        drag ? h('div', { className: 'lv-day-drag', style: { top: dragTop + 'px', height: dragHeight + 'px' }, 'aria-hidden': 'true' }) : null,
        timed.map(renderTimed));
      const grid = h('div', { className: 'lv-day-grid' }, hoursColumn, track, axisCallout);
      const fab = !panelMode ? h('button', {
        type: 'button', ref: fabRef, className: 'lv-day-fab',
        'aria-label': t('day.fabAria'), title: t('day.fabAria'),
        onClick: () => openPanel('event'),
      }, h(Icon, { name: 'plus', size: 24, strokeWidth: 2.2 })) : null;
      const sidePanel = panelMode ? h('aside', { className: 'lv-day-sidepanel', ref: sidePanelRef, 'aria-label': t('panel.aria'), 'data-panel-mode': panelMode },
        h('div', { className: 'lv-day-sidepanel-head' },
          h('div', { className: 'lv-segmented', role: 'group', 'aria-label': t('panel.switchAria') },
            h('button', { type: 'button', className: 'lv-segmented-btn' + (panelMode === 'event' ? ' is-selected' : ''), 'aria-pressed': panelMode === 'event' ? 'true' : 'false', onClick: () => requestPanelMode('event') },
              h(Icon, { name: 'plus', size: 14 }), t('picker.addEvent')),
            h('button', { type: 'button', className: 'lv-segmented-btn' + (panelMode === 'routine' ? ' is-selected' : ''), 'aria-pressed': panelMode === 'routine' ? 'true' : 'false', onClick: () => requestPanelMode('routine') },
              h(Icon, { name: 'check', size: 14 }), t('todos.add'))),
          h('button', { type: 'button', className: 'lv-icon-btn lv-day-panel-close', 'aria-label': t('panel.closeAria'), title: t('panel.closeAria'), onClick: requestPanelClose },
            h(Icon, { name: 'close', size: 16 }))),
        h('div', { className: 'lv-day-sidepanel-body' },
          panelMode === 'event'
            ? h(AddEventDialog, {
                key: 'panel-event:' + panelInitial.date + ':' + panelInitial.allDay + ':' + panelInitial.startTime + ':' + panelInitial.endTime,
                embedded: true, guardRef: panelGuardRef, focusRootRef: sidePanelRef,
                customers: (snapshot && snapshot.customers) || [], cases: (snapshot && snapshot.cases) || [],
                t, lang, initial: panelInitial, onClose: closePanel, onSave: onSaveEvent,
                onTimePreview: handleTimePreview, timeSync,
              })
            : h(RoutineDialog, {
                key: 'panel-routine:' + day.date,
                embedded: true, guardRef: panelGuardRef, focusRootRef: sidePanelRef,
                routine: null, categories: Array.isArray(routineCategories) ? routineCategories : [], t, lang, today: day.date,
                onClose: closePanel,
                onSave: async (payload) => { const result = await onSaveRoutine(payload); if (result && result.ok) closePanel(); return result; },
                onTimePreview: handleTimePreview, timeSync,
              }))) : null;
      return h('div', { className: 'lv-day-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) runWithPanelGuard(onClose); } },
        h('div', {
          className: 'lv-day-modal' + (panelMode ? ' has-sidepanel' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-day-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          h('div', { className: 'lv-day-main' },
            header,
            dragHint,
            allDayRow,
            h('div', { className: 'lv-day-scroll', ref: scrollRef }, grid),
            fab),
          sidePanel));
    }
    function CalendarPage({ snapshot, t, lang, view, weekStart, monthBusy, onChangeView, onPrev, onNext, onToday, onOpenCase, onOpenCustomer, onOpenSelfEvent, onOpenDay, busyTaskId, onToggleTask, todoPanelOpen = true }) {
      return h('div', { className: 'lv-month-layout' + (todoPanelOpen ? '' : ' is-todo-collapsed') },
        h(MonthCalendar, { snapshot, t, lang, view, weekStart, monthBusy, onChangeView, onPrev, onNext, onToday, onOpenCase, onOpenCustomer, onOpenSelfEvent, onOpenDay }),
        todoPanelOpen ? h(TodoPanel, { day: snapshot.todayDay, today: snapshot.today, t, lang, busyTaskId, onToggleTask }) : null);
    }

﻿    function TodosSection({ routines, t, lang, today, onOpen, onHoldRoutine, onCreate, onRenameCategory, defaultView }) {
      const list = routines || [];
      const [query, setQuery] = useState('');
      const [view, setView] = useState(() => (defaultView === 'cards' || defaultView === 'list') ? defaultView : readStoredViewMode('todos'));
      const isList = view === 'list';
      function handleViewChange(nextView) {
        setView(nextView);
        writeStoredViewMode('todos', nextView);
      }
      const containerRef = useRef(null);
      const [editingCategory, setEditingCategory] = useState(null);
      const [categoryDraft, setCategoryDraft] = useState('');
      const [categoryBusy, setCategoryBusy] = useState(false);
      const [categoryError, setCategoryError] = useState('');
      const categoryInputRef = useRef(null);
      const categorySkipBlurRef = useRef(false);
      const editingCategoryRef = useRef(null);
      editingCategoryRef.current = editingCategory;
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const visible = searching ? list.filter(routine => searchMatches(query, [routine.title, routine.category])) : list;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(list, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(routine => !visibleIds.has(itemId(routine))) : [];
      const signature = normalizeSearchText(query) + '|' + view + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(containerRef, signature);

      useEffect(() => {
        if (editingCategory === null) return;
        const input = categoryInputRef.current;
        if (input && typeof input.focus === 'function') input.focus();
      }, [editingCategory]);

      function startRename(category) {
        categorySkipBlurRef.current = false;
        setEditingCategory(category);
        setCategoryDraft(category);
        setCategoryError('');
      }

      function cancelRename() {
        setEditingCategory(null);
        setCategoryDraft('');
        setCategoryError('');
      }

      async function commitCategoryRename(returnFocus) {
        if (categoryBusy || editingCategory === null) return;
        const original = editingCategory;
        const to = categoryDraft.trim().replace(/\s+/g, ' ');
        if (!to) {
          if (!returnFocus) { cancelRename(); return; }
          setCategoryError(t('todos.errorCategory'));
          if (categoryInputRef.current && typeof categoryInputRef.current.focus === 'function') categoryInputRef.current.focus();
          return;
        }
        if (to === original) {
          if (editingCategoryRef.current !== original) return;
          cancelRename();
          return;
        }
        setCategoryBusy(true);
        setCategoryError('');
        let result;
        try { result = await onRenameCategory(original, to); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setCategoryBusy(false);
        if (editingCategoryRef.current !== original) return;
        if (result && result.ok) {
          cancelRename();
        } else {
          setCategoryError(fill(t('todos.errorCategoryRename'), { message: result && result.error ? result.error : t('error.unknown') }));
          if (categoryInputRef.current && typeof categoryInputRef.current.focus === 'function') categoryInputRef.current.focus();
        }
      }

      const grouped = new Map();
      for (const routine of visible) {
        const category = routine.category || t('todos.uncategorized');
        if (!grouped.has(category)) grouped.set(category, []);
        grouped.get(category).push(routine);
      }
      const categories = Array.from(grouped.keys()).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'));
      const renderRoutineCard = (routine, extraClass, key) => {
        const leaving = Boolean(extraClass && extraClass.indexOf('lv-search-leaving') !== -1);
        return h(HoldCard, {
          key, type: 'button', className: 'lv-routine-card' + (extraClass ? ' ' + extraClass : ''),
          'data-flip-id': routine.id, onClick: () => onOpen(routine.id),
          'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
          'aria-label': routine.title + ' · ' + routineTimeLabel(routine, t) + ' · ' + routineRepeatText(routine, t, lang),
          title: onHoldRoutine && !leaving ? t('card.holdHint') : undefined,
          onHold: onHoldRoutine && !leaving ? (point) => onHoldRoutine(routine, point) : undefined,
        },
          h('span', { className: 'lv-routine-icon lv-routine-icon--round', 'aria-hidden': 'true' }, h(Icon, { name: 'checklist', size: 18 })),
          h('span', { className: 'lv-routine-body' },
            h('span', { className: 'lv-routine-title', title: routine.title }, routine.title),
            h('span', { className: 'lv-routine-meta-row' },
              h('span', { className: 'lv-routine-time' }, routineTimeLabel(routine, t))),
            h('span', { className: 'lv-routine-meta-row' }, h(Icon, { name: 'refresh', size: 12 }), routineRepeatText(routine, t, lang)),
            h('span', { className: 'lv-routine-meta-row' }, h(Icon, { name: 'calendar', size: 12 }), routineDateRangeText(routine, t))),
          h(Icon, { name: 'chevronRight', size: 15, className: 'lv-routine-chevron' }));
      };
      const renderRoutineRow = (routine, extraClass, key) => {
        const leaving = Boolean(extraClass && extraClass.indexOf('lv-search-leaving') !== -1);
        const metaText = [routineTimeLabel(routine, t), routineDateRangeText(routine, t), routineRepeatText(routine, t, lang)].filter(Boolean).join(' · ');
        return h(HoldCard, {
          key, type: 'button', className: 'lv-list-row lv-routine-row' + (extraClass ? ' ' + extraClass : ''),
          'data-flip-id': routine.id, onClick: () => onOpen(routine.id),
          'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
          'aria-label': routine.title + ' · ' + metaText,
          title: onHoldRoutine && !leaving ? t('card.holdHint') : undefined,
          onHold: onHoldRoutine && !leaving ? (point) => onHoldRoutine(routine, point) : undefined,
          holdRadius: 14,
          holdVariant: 'line',
        },
          h('span', { className: 'lv-routine-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'checklist', size: 18 })),
          h('span', { className: 'lv-list-main' },
            h('span', { className: 'lv-list-title', title: routine.title }, routine.title),
            h('span', { className: 'lv-list-sub', title: metaText }, metaText)),
          h(Icon, { name: 'chevronRight', size: 16, className: 'lv-list-chevron' }));
      };
      const renderRoutine = isList ? renderRoutineRow : renderRoutineCard;
      const hitClass = searching ? 'is-search-hit' : '';
      const groupNodes = categories.map(category => {
        const items = visible.filter(routine => (routine.category || t('todos.uncategorized')) === category);
        const isEditing = editingCategory === category;
        const renameButton = h('button', {
          type: 'button', className: 'lv-category-rename-btn',
          'aria-label': fill(t('todos.renameCategoryAria'), { category }),
          title: fill(t('todos.renameCategoryAria'), { category }),
          'data-category-edit': category,
          onClick: () => startRename(category),
        }, h(Icon, { name: 'pencil', size: 13 }), t('todos.renameCategory'));
        const head = isEditing
          ? h('form', {
              className: 'lv-category-rename', noValidate: true, 'aria-busy': categoryBusy ? 'true' : undefined,
              onSubmit: (event) => {
                event.preventDefault();
                if (categoryBusy) return;
                categorySkipBlurRef.current = true;
                if (categoryInputRef.current && typeof categoryInputRef.current.blur === 'function') categoryInputRef.current.blur();
                commitCategoryRename(true);
              },
            },
              h('label', { className: 'lv-sr-only', htmlFor: 'lv-category-rename-input' }, t('todos.renameCategoryLabel')),
              h('input', {
                id: 'lv-category-rename-input', ref: categoryInputRef, className: 'lv-input lv-category-rename-input',
                type: 'text', value: categoryDraft, maxLength: 40, autoComplete: 'off', spellCheck: false,
                'aria-invalid': categoryError ? 'true' : undefined, 'aria-describedby': categoryError ? 'lv-category-rename-error' : undefined,
                'aria-busy': categoryBusy ? 'true' : undefined,
                onChange: (event) => { setCategoryDraft(event.target.value); if (categoryError) setCategoryError(''); },
                onBlur: () => {
                  if (categorySkipBlurRef.current) { categorySkipBlurRef.current = false; return; }
                  commitCategoryRename(false);
                },
                onKeyDown: (event) => {
                  if (event.key !== 'Escape') return;
                  event.preventDefault();
                  event.stopPropagation();
                  if (categoryBusy) return;
                  categorySkipBlurRef.current = true;
                  if (categoryInputRef.current && typeof categoryInputRef.current.blur === 'function') categoryInputRef.current.blur();
                  cancelRename();
                },
              }),
              h('button', { type: 'submit', className: 'lv-btn-primary lv-btn-small', disabled: categoryBusy }, categoryBusy ? t('dialog.saving') : t('todos.save')),
              h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: categoryBusy, onClick: cancelRename }, t('dialog.cancel')))
          : h('div', { className: 'lv-category-title-group' },
              h('h3', { className: 'lv-todo-category-title', 'aria-label': category },
                h('span', { className: 'lv-category-name' }, h(Icon, { name: 'folder', size: 15 }), category)),
              h('span', { className: 'lv-count-badge' }, items.length),
              renameButton);
        return h('section', { key: category, className: 'lv-todo-category' + (isList ? ' lv-todo-group' : ''), 'aria-label': category, 'aria-busy': isEditing && categoryBusy ? 'true' : undefined },
          h('div', { className: 'lv-todo-category-head' + (isList ? ' lv-todo-group-head' : '') }, head),
          isEditing && categoryError ? h('p', { className: 'lv-form-error lv-category-error', id: 'lv-category-rename-error', role: 'alert' }, categoryError) : null,
          h('div', { className: isList ? 'lv-list-view lv-todo-group-list' : 'lv-todo-routines' }, items.map(routine => renderRoutine(routine, hitClass, routine.id))));
      });
      const leavingNode = leaving.length
        ? h('div', { className: (isList ? 'lv-list-view lv-todo-group-list' : 'lv-todo-routines') + ' lv-todo-leaving' }, leaving.map(routine => renderRoutine(routine, 'lv-search-leaving', 'out-' + routine.id)))
        : null;
      const content = (visible.length || leaving.length)
        ? h('div', {
            className: 'lv-todo-search-wrap' + (isList ? ' lv-todo-groups' : ''), ref: containerRef,
          }, groupNodes, leavingNode)
        : h(EmptyState, {
            icon: searching ? 'search' : 'checklist',
            title: searching ? fill(t('todos.searchEmpty'), { query: trimmed }) : t('todos.empty'),
            hint: searching ? null : t('todos.emptyHint'),
          });
      const searchStatus = h('p', { className: 'lv-sr-only', role: 'status', 'aria-live': 'polite' },
        searching ? fill(t('search.results'), { n: visible.length }) : '');
      return h('section', { className: 'lv-todos-page', 'aria-labelledby': 'lv-todos-title' },
        h(SectionHead, {
          titleId: 'lv-todos-title', title: t('todos.title'),
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('todos.searchPlaceholder'), clearLabel: t('search.clear') }),
            h(ViewToggle, { view, onChange: handleViewChange, t }),
            h('button', { type: 'button', className: 'lv-btn-primary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 16 }), t('todos.add'))),
        }),
        searchStatus,
        content);
    }

    function CategorySelect({ value, categories, onChange, t, id }) {
      const listId = 'lv-category-options-' + id;
      return h('div', { className: 'lv-category-field' },
        h('input', {
          id, className: 'lv-input', type: 'text', value, list: listId, maxLength: 40,
          placeholder: t('todos.categoryPlaceholder'), autoComplete: 'off', spellCheck: false,
          onChange: (event) => onChange(event.target.value),
        }),
        h('datalist', { id: listId }, categories.map(item => h('option', { key: item, value: item }))));
    }

    function RoutineDialog({ routine, categories, t, lang, today, onClose, onSave, onBack, embedded, guardRef, focusRootRef, onTimePreview, timeSync, onDelete }) {
      const panelRef = useRef(null);
      const editing = Boolean(routine);
      const initial = routine || {
        title: '', category: '',
        allDay: false, startTime: '09:00', endTime: '10:00',
        repeat: false, repeatCount: 0,
        fcrDaily: true, daysOfWeek: ['M', 'T', 'W', 'R', 'F'], repeatInterval: 1, startRecur: today,
      };
      const existingCategories = Array.isArray(categories)
        ? Array.from(new Set(categories.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'))
        : [];
      const initialCategory = initial.category || '';
      const initialTime = timeFieldsFrom({ allDay: false, startTime: initial.startTime, endTime: initial.endTime });
      const initialStartTime = timeSelectValue(initialTime.startTime);
      const initialEndTime = timeSelectValue(initialTime.endTime);
      const [title, setTitle] = useState(initial.title || '');
      const [category, setCategory] = useState(initialCategory);
      const [startTime, setStartTime] = useState(initialStartTime);
      const [endTime, setEndTime] = useState(initialEndTime);
      const initialDays = Array.isArray(initial.daysOfWeek) ? initial.daysOfWeek : [];
      const initialRepeatMode = initial.repeatMode && ['daily', 'weekday', 'weekly', 'monthly', 'yearly'].includes(initial.repeatMode)
        ? initial.repeatMode
        : (initial.dayOfMonth ? (initial.month ? 'yearly' : 'monthly')
          : (initial.fcrDaily === false
            ? (['M', 'T', 'W', 'R', 'F'].every(code => initialDays.includes(code)) && initialDays.length === 5 ? 'weekday' : 'weekly')
            : 'daily'));
      const initialDayList = Array.isArray(initial.daysOfWeek) && initial.daysOfWeek.length ? initial.daysOfWeek.slice() : ['M', 'T', 'W', 'R', 'F'];
      const initialAllDay = Boolean(initial.allDay);
      const initialRepeat = initial.repeat !== false;
      const initialRepeatCount = initial.repeatCount ? String(initial.repeatCount) : '';
      const initialRepeatInterval = String(initial.repeatInterval || 1);
      const initialStartRecur = initial.startRecur || today;
      const [allDay, setAllDay] = useState(initialAllDay);
      const [repeatMode, setRepeatMode] = useState(initialRepeatMode);
      const [daysOfWeek, setDaysOfWeek] = useState(initialDayList);
      const [repeatInterval, setRepeatInterval] = useState(initialRepeatInterval);
      const [repeat, setRepeat] = useState(initialRepeat);
      const [repeatCount, setRepeatCount] = useState(initialRepeatCount);
      const [startRecur, setStartRecur] = useState(initialStartRecur);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const [confirmDelete, setConfirmDelete] = useState(false);
      const [deleting, setDeleting] = useState(false);
      const [deleteError, setDeleteError] = useState('');
      const weekdayOptions = weekdayOptionsLabel(lang);
      const dirty = title !== (initial.title || '') || category !== initialCategory || allDay !== initialAllDay || startTime !== initialStartTime || endTime !== initialEndTime || repeat !== initialRepeat || repeatMode !== initialRepeatMode || daysOfWeek.slice().sort().join(',') !== initialDayList.slice().sort().join(',') || repeatInterval !== initialRepeatInterval || repeatCount !== initialRepeatCount || startRecur !== initialStartRecur;
      const guard = useDirtyClose(dirty);
      if (guardRef) guardRef.current = guard;
      useDialogLifecycle(focusRootRef || panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)), true, !embedded);
      useEffect(() => { if (onTimePreview) onTimePreview({ date: startRecur, allDay, startTime, endTime }); }, [startRecur, allDay, startTime, endTime, onTimePreview]);
      useEffect(() => {
        if (!timeSync || !timeSync.startTime) return;
        setStartTime(timeSelectValue(timeSync.startTime));
        setEndTime(timeSelectValue(timeSync.endTime || timeAfterOneHour(timeSync.startTime)));
        setError('');
        setErrorField('');
      }, [timeSync && timeSync.nonce]);

      function clearError() {
        if (error) { setError(''); setErrorField(''); }
      }

      function toggleDay(code) {
        setDaysOfWeek(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
        clearError();
      }

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim();
        const cleanCategory = category.trim() || t('todos.uncategorized');
        if (!cleanTitle) { setError(t('todos.errorTitle')); setErrorField('title'); return; }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); setErrorField('time'); return; }
        if (repeat && repeatMode === 'weekly' && !daysOfWeek.length) { setError(t('todos.errorDays')); setErrorField('days'); return; }
        if (!isValidDate(startRecur)) { setError(t('todos.errorStart')); setErrorField('start'); return; }
        const interval = Number(repeatInterval);
        if (repeat && repeatMode !== 'weekday' && (!Number.isInteger(interval) || interval < 1 || interval > 365)) { setError(t('todos.errorInterval')); setErrorField('interval'); return; }
        const countText = repeat ? repeatCount.trim() : '';
        const countValue = countText === '' ? 0 : Number(countText);
        if (repeat && countText !== '' && (!Number.isInteger(countValue) || countValue < 1 || countValue > 999)) { setError(t('todos.errorRepeatCount')); setErrorField('repeatCount'); return; }
        setBusy(true);
        setError('');
        setErrorField('');
        const payload = {
          id: editing ? routine.id : undefined,
          title: cleanTitle, category: cleanCategory, allDay,
          startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime, startRecur,
          repeat,
          repeatMode: repeat ? repeatMode : 'daily',
          daysOfWeek: repeat ? (repeatMode === 'weekday' ? ['M', 'T', 'W', 'R', 'F'] : (repeatMode === 'weekly' ? daysOfWeek : [])) : [],
          repeatInterval: repeat ? (repeatMode === 'weekday' ? 1 : interval) : 1,
          repeatCount: repeat ? countValue : 1,
        };
        let result;
        try { result = await onSave(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('todos.error'), { message: result && result.error ? result.error : t('error.unknown') }));
      }

      async function submitDelete() {
        if (deleting || !editing || typeof onDelete !== 'function') return;
        setDeleting(true);
        setDeleteError('');
        let result;
        try { result = await onDelete(routine.id); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeleting(false);
        if (!result || !result.ok) setDeleteError(fill(t('todos.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
      }
      const deleteBlock = editing && typeof onDelete === 'function' && confirmDelete ? h('div', { className: 'lv-close-card' },
        h('div', { className: 'lv-close-form' },
          h('p', { className: 'lv-close-title' }, t('todos.deleteRoutine')),
          h('p', { className: 'lv-close-hint' }, t('todos.deleteConfirm')),
          deleteError ? h('p', { className: 'lv-form-error', role: 'alert' }, deleteError) : null,
          h('div', { className: 'lv-close-actions' },
            h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: deleting, onClick: () => { setConfirmDelete(false); setDeleteError(''); } }, t('dialog.cancel')),
            h('button', { type: 'button', className: 'lv-btn-danger lv-btn-small', disabled: deleting, onClick: submitDelete }, deleting ? t('todos.deleting') : t('menu.confirmDelete'))))) : null;
      const errorId = 'lv-routine-error';
      const invalid = (field) => errorField === field ? 'true' : undefined;
      const described = (field) => errorField === field ? errorId : undefined;
      const clearOn = (setter) => (event) => { setter(event.target.value); clearError(); };
      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="' + errorId + '"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField, errorId]);
      const fields = h('div', { className: 'lv-form-stack' },
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.nameLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
            h('input', {
              className: 'lv-input', type: 'text', value: title, maxLength: 80, 'data-autofocus': 'true',
              'aria-required': 'true', 'aria-invalid': invalid('title'), 'aria-describedby': described('title'),
              onChange: clearOn(setTitle),
            })),
          h('div', { className: 'lv-field' },
            h('label', { className: 'lv-field-label', htmlFor: 'lv-routine-category' }, t('todos.categoryLabel')),
            h(CategorySelect, { id: 'lv-routine-category', value: category, categories: existingCategories, onChange: (value) => { setCategory(value); clearError(); }, t }))),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.startDateLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
            h('input', {
              className: 'lv-input', type: 'date', value: startRecur, lang, 'aria-required': 'true',
              'aria-invalid': invalid('start'), 'aria-describedby': described('start'),
              onChange: clearOn(setStartRecur),
            })),
          h('div', { className: 'lv-check-row lv-routine-toggles' },
            h('label', { className: 'lv-check-field' },
              h('input', { type: 'checkbox', checked: allDay, onChange: (event) => { setAllDay(event.target.checked); clearError(); } }),
              h('span', null, t('todos.allDay'))),
            h('label', { className: 'lv-check-field lv-repeat-check' },
              h('input', { type: 'checkbox', checked: repeat, onChange: (event) => { setRepeat(event.target.checked); clearError(); } }),
              h('span', null, t('todos.repeatToggle'))))),
        !allDay ? h('div', { className: 'lv-time-row' },
          h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); setEndTime(timeAfterOneHour(value)); clearError(); }, label: t('dialog.startTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); clearError(); }, label: t('dialog.endTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined })))) : null,
        repeat ? h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.repeatLabel')),
            h('select', { className: 'lv-input', value: repeatMode, onChange: (event) => { setRepeatMode(event.target.value); clearError(); } },
              h('option', { value: 'daily' }, t('todos.repeatDaily')),
              h('option', { value: 'weekday' }, t('todos.repeatWeekday')),
              h('option', { value: 'weekly' }, t('todos.repeatWeekly')),
              h('option', { value: 'monthly' }, t('todos.repeatMonthly')),
              h('option', { value: 'yearly' }, t('todos.repeatYearly')))),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.intervalLabel')),
            h('input', {
              className: 'lv-input', type: 'number', min: 1, max: 365, step: 1,
              value: repeatMode === 'weekday' ? '1' : repeatInterval,
              disabled: repeatMode === 'weekday',
              'aria-invalid': invalid('interval'), 'aria-describedby': described('interval'),
              onChange: clearOn(setRepeatInterval),
            }),
            h('span', { className: 'lv-date-help' }, repeatMode === 'daily' ? t('todos.intervalDailyHint') : (repeatMode === 'weekday' ? t('todos.intervalWeekdayHint') : (repeatMode === 'weekly' ? t('todos.intervalWeeklyHint') : (repeatMode === 'monthly' ? t('todos.intervalMonthlyHint') : t('todos.intervalYearlyHint'))))))) : null,
        repeat && repeatMode === 'weekly' ? h('fieldset', { className: 'lv-weekday-picker', tabIndex: -1, 'aria-invalid': invalid('days'), 'aria-describedby': described('days') },
          h('legend', { className: 'lv-field-label' }, t('todos.weekdaysLabel')),
          h('div', { className: 'lv-weekday-options' }, weekdayOptions.map(item => h('label', { key: item.code, className: 'lv-weekday-option' },
            h('input', { type: 'checkbox', checked: daysOfWeek.includes(item.code), onChange: () => toggleDay(item.code) }),
            h('span', null, lang.indexOf('zh') === 0 ? item.shortZh : item.shortEn)))) ) : null,
        repeat ? h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('todos.repeatCountLabel')),
          h('input', {
            className: 'lv-input', type: 'number', min: 1, max: 999, step: 1,
            value: repeatCount, placeholder: t('todos.repeatCountPlaceholder'),
            'aria-invalid': invalid('repeatCount'), 'aria-describedby': described('repeatCount'),
            onChange: clearOn(setRepeatCount),
          }),
          h('span', { className: 'lv-date-help' }, t('todos.repeatCountHint'))) : null);
      const actions = h('div', { className: 'lv-form-actions lv-form-actions--split' },
        editing && typeof onDelete === 'function'
          ? h('button', {
              type: 'button', className: 'lv-btn-danger', disabled: busy || deleting,
              onClick: () => { setConfirmDelete(true); setDeleteError(''); },
            }, h(Icon, { name: 'trash', size: 15 }), t('todos.deleteRoutine'))
          : null,
        h('span', { className: 'lv-form-action-spacer', 'aria-hidden': 'true' }),
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => guard.request(onClose) }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy ? 'true' : undefined },
          busy ? t('todos.saving') : (editing ? t('todos.save') : t('todos.create')),
          busy ? null : h(Icon, { name: 'check', size: 16 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        h('p', { className: 'lv-source-note' }, t('dialog.source')),
        actions,
        deleteBlock);
      if (embedded) {
        return h('div', { className: 'lv-day-panel-form', ref: panelRef, tabIndex: -1, 'data-panel': 'routine' },
          guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
          form);
      }
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-routine-dialog-title', 'aria-describedby': 'lv-routine-dialog-desc', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) },
            h(Icon, { name: 'close', size: 18 })),
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: () => guard.request(onBack) },
            h(Icon, { name: 'chevronLeft', size: 16 }), t('dialog.back')) : null,
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'check', size: 14 }), editing ? t('todos.editEyebrow') : t('todos.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-routine-dialog-title' }, editing ? routine.title : t('todos.createTitle')),
            h('p', { className: 'lv-dialog-desc', id: 'lv-routine-dialog-desc' }, editing ? t('todos.editHint') : t('todos.createHint'))),
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            form)));
    }

﻿    function caseDueClass(item, today) {
      const tone = caseTone(item, today);
      return tone === 'overdue' ? ' is-past' : (tone === 'today' ? ' is-today' : (tone === 'done' ? ' is-done' : ' is-upcoming'));
    }

    function CaseCard({ item, t, lang, today, onOpen, onHold, className }) {
      const closed = isClosed(item);
      const schedule = closed ? null : caseNextSchedule(item, today);
      const displayItem = schedule ? Object.assign({}, item, { due: schedule.date, next: schedule.next || item.next }) : item;
      const tone = caseTone(displayItem, today);
      const info = dueInfo(displayItem, today, t, lang);
      const heading = caseCardText(item);
      const soon = caseComingSoon(displayItem, today);
      const avatarKind = closed ? 'closed' : (/理賠/.test(String(item.title || '')) ? 'claim' : 'new');
      const letter = (heading.name || '?').trim().charAt(0);
      const closedRecord = item.history.find(record => record.date && String(record.title || '').includes('結案')) || item.history.find(record => record.date);
      const closedDate = closedRecord ? fill(t('case.closedOn'), { date: shortDate(closedRecord.date, lang) }) : t('case.closedShort');
      const statusLabel = item.status || '—';
      const badge = closed
        ? h('span', { className: 'lv-status is-closed' }, t('case.closedStatus'))
        : (soon ? h('span', { className: 'lv-status is-soon' }, t('case.soonStatus')) : null);
      const goalText = caseGoalText(displayItem, t);
      const caseNumber = item.caseNumber || '';
      const tag = item.tag || '';
      const ariaName = heading.name + (heading.subtitle ? ' · ' + heading.subtitle : '') + (tag ? ' · ' + t('tags.label') + ' ' + tag : '') + (caseNumber ? ' · ' + t('dialog.caseNumber') + ' ' + caseNumber : '');
      const relative = displayItem.due && tone !== 'overdue' ? dueRelativeText(displayItem.due, today, t) : '';
      const dueText = info.date;
      const aria = closed
        ? ariaName + ' · ' + statusLabel + ' · ' + t('case.closedShort') + ' · ' + t('case.view')
        : ariaName + ' · ' + statusLabel + (soon ? ' · ' + t('case.soonStatus') : '') + ' · ' + t('case.next') + ' · ' + goalText + (displayItem.due ? ' · ' + dueText + (relative ? ' · ' + relative : '') : '') + ' · ' + t('case.view');
      const dueIcon = closed ? 'check' : 'calendar';
      const leaving = Boolean(className && className.indexOf('lv-search-leaving') !== -1);
      return h(HoldCard, {
        type: 'button', className: 'lv-case' + (closed ? ' is-closed' : '') + (className ? ' ' + className : ''),
        'data-flip-id': item.id, 'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
        onClick: () => onOpen(item.id), 'aria-haspopup': 'dialog', 'aria-label': aria,
        title: onHold ? t('card.holdHint') : undefined,
        onHold: onHold && !leaving ? (point) => onHold(item, point) : undefined,
      },
        h('span', { className: 'lv-case-head' },
          h('span', { className: 'lv-avatar lv-avatar--' + avatarKind, 'aria-hidden': 'true' }, letter),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-case-name', title: heading.name }, heading.name),
            heading.subtitle ? h('span', { className: 'lv-case-sub', title: heading.subtitle }, heading.subtitle) : null,
            tag || caseNumber ? h('span', { className: 'lv-case-meta-row' },
              tag ? h('span', { className: 'lv-tag-chip', title: tag }, tag) : null,
              caseNumber ? h('span', { className: 'lv-case-number', title: t('dialog.caseNumber') + ' ' + caseNumber }, '#' + caseNumber) : null) : null),
          badge),
        h('span', { className: 'lv-case-body' },
          closed
            ? h('span', { className: 'lv-case-closed' }, t('case.closedShort'))
            : h('span', { className: 'lv-case-next-callout' },
                h('span', { className: 'lv-case-label' }, t('case.next')),
                h('span', { className: 'lv-case-next' }, goalText))),
        h('span', { className: 'lv-case-foot' },
          closed
            ? h('span', { className: 'lv-due is-closed' }, h(Icon, { name: 'check', size: 12 }), closedDate)
            : displayItem.due ? h('span', { className: 'lv-due' + caseDueClass(displayItem, today) },
                h(Icon, { name: dueIcon, size: 12 }),
                h('span', null, h('strong', null, dueText), relative ? ' · ' + relative : '')) : null,
          h('span', { className: 'lv-case-link' }, t('case.view'), h(Icon, { name: 'chevronRight', size: 12 }))));
    }

    function CaseListRow({ item, t, lang, today, onOpen, onHold, className }) {
      const closed = isClosed(item);
      const schedule = closed ? null : caseNextSchedule(item, today);
      const displayItem = schedule ? Object.assign({}, item, { due: schedule.date, next: schedule.next || item.next }) : item;
      const tone = caseTone(displayItem, today);
      const info = dueInfo(displayItem, today, t, lang);
      const heading = caseCardText(item);
      const soon = caseComingSoon(displayItem, today);
      const avatarKind = closed ? 'closed' : (/理賠/.test(String(item.title || '')) ? 'claim' : 'new');
      const letter = (heading.name || '?').trim().charAt(0);
      const closedRecord = item.history.find(record => record.date && String(record.title || '').includes('結案')) || item.history.find(record => record.date);
      const closedDate = closedRecord ? fill(t('case.closedOn'), { date: shortDate(closedRecord.date, lang) }) : t('case.closedShort');
      const statusLabel = item.status || '—';
      const goalText = caseGoalText(displayItem, t);
      const caseNumber = item.caseNumber || '';
      const tag = item.tag || '';
      const titleText = heading.subtitle ? heading.name + '｜' + heading.subtitle : heading.name;
      const ariaName = heading.name + (heading.subtitle ? ' · ' + heading.subtitle : '') + (tag ? ' · ' + t('tags.label') + ' ' + tag : '') + (caseNumber ? ' · ' + t('dialog.caseNumber') + ' ' + caseNumber : '');
      const relative = displayItem.due && tone !== 'overdue' ? dueRelativeText(displayItem.due, today, t) : '';
      const dueText = info.date;
      const aria = closed
        ? ariaName + ' · ' + statusLabel + ' · ' + t('case.closedShort') + ' · ' + t('case.view')
        : ariaName + ' · ' + statusLabel + (soon ? ' · ' + t('case.soonStatus') : '') + ' · ' + t('case.next') + ' · ' + goalText + (displayItem.due ? ' · ' + dueText + (relative ? ' · ' + relative : '') : '') + ' · ' + t('case.view');
      const leaving = Boolean(className && className.indexOf('lv-search-leaving') !== -1);
      const trailing = closed
        ? h('span', { className: 'lv-status is-closed' }, t('case.closedStatus'))
        : (soon
          ? h('span', { className: 'lv-status is-soon' }, t('case.soonStatus'))
          : (displayItem.due ? h('span', { className: 'lv-due' + caseDueClass(displayItem, today) }, h(Icon, { name: 'calendar', size: 13 }), h('strong', null, dueText)) : null));
      const subText = closed
        ? [closedDate, caseNumber ? '#' + caseNumber : ''].filter(Boolean).join(' · ')
        : [t('case.next') + ' · ' + goalText, caseNumber ? '#' + caseNumber : ''].filter(Boolean).join(' · ');
      return h(HoldCard, {
        type: 'button', className: 'lv-list-row lv-case-row' + (closed ? ' is-closed' : '') + (className ? ' ' + className : ''),
        'data-flip-id': item.id, 'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
        onClick: () => onOpen(item.id), 'aria-haspopup': 'dialog', 'aria-label': aria,
        title: onHold && !leaving ? t('card.holdHint') : undefined,
        onHold: onHold && !leaving ? (point) => onHold(item, point) : undefined,
        holdRadius: 14,
        holdVariant: 'line',
      },
        h('span', { className: 'lv-avatar lv-avatar--' + avatarKind, 'aria-hidden': 'true' }, letter),
        h('span', { className: 'lv-list-main' },
          h('span', { className: 'lv-list-title-row' },
            h('span', { className: 'lv-list-title', title: titleText }, titleText),
            tag ? h('span', { className: 'lv-tag-chip', title: tag }, tag) : null),
          h('span', { className: 'lv-list-sub', title: subText }, subText)),
        trailing ? h('span', { className: 'lv-list-side' }, trailing) : null,
        h(Icon, { name: 'chevronRight', size: 16, className: 'lv-list-chevron' }));
    }

    function CasesSection({ cases, statusOrder, t, lang, today, onOpenCase, onHoldCase, onCreate, onDeleteTag, defaultView }) {
      const ordered = sortCasesByProximity(cases, today);
      const [query, setQuery] = useState('');
      const [tagFilter, setTagFilter] = useState('');
      const [view, setView] = useState(() => (defaultView === 'cards' || defaultView === 'list') ? defaultView : readStoredViewMode('cases'));
      const isList = view === 'list';
      function handleViewChange(nextView) {
        setView(nextView);
        writeStoredViewMode('cases', nextView);
      }
      const gridRef = useRef(null);
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const tagCounts = {};
      cases.forEach(item => { const tag = String(item.tag || '').trim(); if (tag) tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
      const availableTags = Object.keys(tagCounts).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
      const tagActive = Boolean(tagFilter);
      const tagBase = tagActive ? ordered.filter(item => String(item.tag || '').trim() === tagFilter) : ordered;
      const visible = searching ? tagBase.filter(item => searchMatches(query, [item.title, item.customer, item.caseNumber, item.tag])) : tagBase;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(tagBase, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(item => !visibleIds.has(itemId(item))) : [];
      const signature = normalizeSearchText(query) + '|' + tagFilter + '|' + view + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(gridRef, signature);
      const hitClass = searching ? 'is-search-hit' : '';
      const listNode = (visible.length || leaving.length)
        ? h('div', { className: (isList ? 'lv-list-view lv-case-list' : 'lv-case-grid') + (searching ? ' is-searching' : ''), ref: gridRef },
            visible.map(item => (isList
              ? h(CaseListRow, { key: item.id, item, t, lang, today, onOpen: onOpenCase, onHold: onHoldCase, className: hitClass })
              : h(CaseCard, { key: item.id, item, t, lang, today, onOpen: onOpenCase, onHold: onHoldCase, className: hitClass }))),
            leaving.map(item => (isList
              ? h(CaseListRow, { key: 'out-' + item.id, item, t, lang, today, onOpen: onOpenCase, className: 'lv-search-leaving' })
              : h(CaseCard, { key: 'out-' + item.id, item, t, lang, today, onOpen: onOpenCase, className: 'lv-search-leaving' }))))
        : h(EmptyState, {
            icon: searching ? 'search' : (tagActive ? 'filter' : 'briefcase'),
            title: searching ? fill(t('cases.searchEmpty'), { query: trimmed }) : (tagActive ? t('filter.empty') : t('cases.empty')),
            hint: tagActive ? t('filter.emptyHint') : (searching ? null : t('cases.emptyHint')),
          });
      const searchStatus = h('p', { className: 'lv-sr-only', role: 'status', 'aria-live': 'polite' },
        searching ? fill(t('search.results'), { n: visible.length }) : (tagActive ? fill(t('filter.results'), { n: visible.length }) : ''));
      return h('section', { className: 'lv-cases-page', 'aria-labelledby': 'lv-cases-title' },
        h(SectionHead, {
          titleId: 'lv-cases-title', title: t('cases.title'),
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('cases.searchPlaceholder'), clearLabel: t('search.clear') }),
            h(TagFilter, { tags: availableTags, selected: tagFilter ? [tagFilter] : [], onChange: (next) => setTagFilter(next[0] || ''), counts: tagCounts, multi: false, t, inputId: 'lv-case-tag-filter', onDeleteTag }),
            h(ViewToggle, { view, onChange: handleViewChange, t }),
            h('button', { type: 'button', className: 'lv-btn-primary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 16 }), t('cases.add'))),
        }),
        searchStatus,
        listNode);
    }

﻿    function CustomerCard({ item, cases, t, lang, today, onOpen, onHold, className, searchTokens = [] }) {
      const linked = casesForCustomer(cases, item);
      const next = nextOpenCase(linked);
      const tier = customerTier(item.status);
      const tierLabel = customerTierLabel(tier, t);
      const tokens = Array.isArray(searchTokens) ? searchTokens : [];
      const contact = [item.phone, item.email].filter(Boolean).join(' · ') || t('customers.noContact');
      const tags = customerTags(item);
      const matchedTags = tokens.length ? tags.filter(tag => textMatchesAnyToken(tag, tokens)) : [];
      const orderedTags = matchedTags.length ? matchedTags.concat(tags.filter(tag => matchedTags.indexOf(tag) === -1)) : tags;
      const shownTags = orderedTags.slice(0, Math.max(3, matchedTags.length));
      const extraTags = orderedTags.length - shownTags.length;
      const genderMatched = Boolean(item.gender && textMatchesAnyToken(item.gender, tokens));
      const addressMatched = Boolean(tokens.length && item.address && textMatchesAnyToken(item.address, tokens));
      const aria = item.name + ' · ' + tierLabel + (tags.length ? ' · ' + t('tags.label') + ' ' + tags.join('、') : '') + ' · ' + contact + ' · ' + fill(t('customers.linkedCount'), { n: linked.length });
      const leaving = Boolean(className && className.indexOf('lv-search-leaving') !== -1);
      return h(HoldCard, {
        type: 'button', className: 'lv-customer' + (className ? ' ' + className : ''), 'data-flip-id': item.id, onClick: () => onOpen(item.id),
        'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
        'aria-haspopup': 'dialog', 'aria-label': aria,
        title: onHold ? t('card.holdHint') : undefined,
        onHold: onHold && !leaving ? (point) => onHold(item, point) : undefined,
      },
        h('span', { className: 'lv-customer-head' },
          h('span', { className: 'lv-avatar lv-avatar--customer', 'aria-hidden': 'true' }, (item.name || '?').trim().charAt(0)),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-customer-name-row' },
              h('span', { className: 'lv-case-name', title: item.name }, highlightMatchText(item.name, tokens)),
              item.gender ? h('span', { className: 'lv-gender-pill' + (genderMatched ? ' is-search-match' : '') }, item.gender) : null),
            h('span', { className: 'lv-case-sub', title: contact }, highlightMatchText(contact, tokens)),
            tags.length ? h('span', { className: 'lv-case-meta-row lv-tag-chips' },
              shownTags.map(tag => h('span', { key: tag, className: 'lv-tag-chip' + (tokens.length && textMatchesAnyToken(tag, tokens) ? ' is-search-match' : ''), title: tag }, tag)),
              extraTags > 0 ? h('span', { className: 'lv-tag-chip', title: orderedTags.slice(shownTags.length).join('、') }, '+' + extraTags) : null) : null),
          h('span', { className: 'lv-status lv-tier lv-tier--' + tier.toLowerCase(), title: tierLabel }, tier)),
        h('span', { className: 'lv-customer-body' },
          addressMatched
            ? h('span', { className: 'lv-customer-address-hit', title: item.address },
                h('span', { className: 'lv-customer-address-label' }, t('customers.addressLabel')),
                h('span', { className: 'lv-customer-address-text' }, highlightMatchText(item.address, tokens)))
            : (next
              ? h('span', { className: 'lv-customer-next' }, t('case.next') + ' · ' + next.next + ' · ' + shortDate(next.due, lang))
              : h('span', { className: 'lv-case-closed' }, linked.length ? t('customers.noOpenCases') : t('customers.noCases')))),
        h('span', { className: 'lv-case-foot' },
          h('span', { className: 'lv-customer-meta' }, fill(t('customers.linkedCount'), { n: linked.length })),
          h('span', { className: 'lv-case-link' }, h(Icon, { name: 'chevronRight', size: 14 }))));
    }
    function CustomerListRow({ item, cases, t, lang, today, onOpen, onHold, className, searchTokens = [] }) {
      const linked = casesForCustomer(cases, item);
      const next = nextOpenCase(linked);
      const tier = customerTier(item.status);
      const tierLabel = customerTierLabel(tier, t);
      const tokens = Array.isArray(searchTokens) ? searchTokens : [];
      const contact = [item.phone, item.email].filter(Boolean).join(' · ') || t('customers.noContact');
      const tags = customerTags(item);
      const matchedTags = tokens.length ? tags.filter(tag => textMatchesAnyToken(tag, tokens)) : [];
      const orderedTags = matchedTags.length ? matchedTags.concat(tags.filter(tag => matchedTags.indexOf(tag) === -1)) : tags;
      const shownTags = orderedTags.slice(0, Math.max(3, matchedTags.length));
      const extraTags = orderedTags.length - shownTags.length;
      const genderMatched = Boolean(item.gender && textMatchesAnyToken(item.gender, tokens));
      const addressMatched = Boolean(tokens.length && item.address && textMatchesAnyToken(item.address, tokens));
      const aria = item.name + ' · ' + tierLabel + (tags.length ? ' · ' + t('tags.label') + ' ' + tags.join('、') : '') + ' · ' + contact + ' · ' + fill(t('customers.linkedCount'), { n: linked.length });
      const statusSegment = next
        ? (t('case.next') + ' · ' + next.next + ' · ' + shortDate(next.due, lang))
        : (linked.length ? t('customers.noOpenCases') : t('customers.noCases'));
      const subText = [
        contact,
        addressMatched ? (t('customers.addressLabel') + ' ' + item.address) : statusSegment,
        fill(t('customers.linkedCount'), { n: linked.length }),
      ].join(' · ');
      const leaving = Boolean(className && className.indexOf('lv-search-leaving') !== -1);
      return h(HoldCard, {
        type: 'button', className: 'lv-list-row lv-customer-row' + (className ? ' ' + className : ''), 'data-flip-id': item.id, onClick: () => onOpen(item.id),
        'aria-hidden': leaving ? 'true' : undefined, tabIndex: leaving ? -1 : undefined,
        'aria-haspopup': 'dialog', 'aria-label': aria,
        title: onHold && !leaving ? t('card.holdHint') : undefined,
        onHold: onHold && !leaving ? (point) => onHold(item, point) : undefined,
        holdRadius: 14,
        holdVariant: 'line',
      },
        h('span', { className: 'lv-avatar lv-avatar--customer', 'aria-hidden': 'true' }, (item.name || '?').trim().charAt(0)),
        h('span', { className: 'lv-list-main' },
          h('span', { className: 'lv-list-title-row' },
            h('span', { className: 'lv-customer-name-row' },
              h('span', { className: 'lv-list-title', title: item.name }, highlightMatchText(item.name, tokens)),
              item.gender ? h('span', { className: 'lv-gender-pill' + (genderMatched ? ' is-search-match' : '') }, item.gender) : null),
            tags.length ? h('span', { className: 'lv-tag-chips' },
              shownTags.map(tag => h('span', { key: tag, className: 'lv-tag-chip' + (tokens.length && textMatchesAnyToken(tag, tokens) ? ' is-search-match' : ''), title: tag }, tag)),
              extraTags > 0 ? h('span', { className: 'lv-tag-chip', title: orderedTags.slice(shownTags.length).join('、') }, '+' + extraTags) : null) : null),
          h('span', { className: 'lv-list-sub', title: subText }, highlightMatchText(subText, tokens))),
        h('span', { className: 'lv-list-side' }, h('span', { className: 'lv-status lv-tier lv-tier--' + tier.toLowerCase(), title: tierLabel }, tier)),
        h(Icon, { name: 'chevronRight', size: 16, className: 'lv-list-chevron' }));
    }

    function CustomersSection({ customers, cases, t, lang, today, onCreate, onOpen, onHoldCustomer, onDeleteTag, defaultView }) {
      const ordered = customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh-Hant'));
      const [query, setQuery] = useState('');
      const [tagFilters, setTagFilters] = useState([]);
      const [view, setView] = useState(() => (defaultView === 'cards' || defaultView === 'list') ? defaultView : readStoredViewMode('customers'));
      const isList = view === 'list';
      function handleViewChange(nextView) {
        setView(nextView);
        writeStoredViewMode('customers', nextView);
      }
      const gridRef = useRef(null);
      const trimmed = query.trim();
      const tokens = parseSearchTokens(query);
      const searching = tokens.length > 0;
      const tagCounts = {};
      customers.forEach(item => customerTags(item).forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; }));
      const availableTags = Object.keys(tagCounts).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
      const tagActive = tagFilters.length > 0;
      const tagBase = tagActive ? ordered.filter(item => { const tags = customerTags(item); return tagFilters.some(tag => tags.includes(tag)); }) : ordered;
      const visible = searching ? tagBase.filter(item => searchMatchesAllTokens(tokens, [item.name, item.phone, item.email, item.address, item.gender, item.birthday, ...customerTags(item)])) : tagBase;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(tagBase, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(item => !visibleIds.has(itemId(item))) : [];
      const signature = normalizeSearchText(query) + '|' + tagFilters.join('|') + '|' + view + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(gridRef, signature);
      const hitClass = searching ? 'is-search-hit' : '';
      const listNode = (visible.length || leaving.length)
        ? h('div', { className: (isList ? 'lv-list-view lv-customer-list' : 'lv-customer-grid') + (searching ? ' is-searching' : ''), ref: gridRef },
            visible.map(item => (isList
              ? h(CustomerListRow, { key: item.id, item, cases, t, lang, today, onOpen, onHold: onHoldCustomer, className: hitClass, searchTokens: tokens })
              : h(CustomerCard, { key: item.id, item, cases, t, lang, today, onOpen, onHold: onHoldCustomer, className: hitClass, searchTokens: tokens }))),
            leaving.map(item => (isList
              ? h(CustomerListRow, { key: 'out-' + item.id, item, cases, t, lang, today, onOpen, className: 'lv-search-leaving', searchTokens: [] })
              : h(CustomerCard, { key: 'out-' + item.id, item, cases, t, lang, today, onOpen, className: 'lv-search-leaving', searchTokens: [] }))))
        : h(EmptyState, {
            icon: searching ? 'search' : (tagActive ? 'filter' : 'users'),
            title: searching ? fill(t('customers.searchEmpty'), { query: trimmed }) : (tagActive ? t('filter.empty') : t('customers.empty')),
            hint: tagActive ? t('filter.emptyHint') : (searching ? null : t('customers.emptyHint')),
          });
      const tokensNode = tokens.length > 0
        ? h('div', { className: 'lv-search-tokens', role: 'group', 'aria-label': t('customers.searchTokensAria') },
            h('span', { className: 'lv-search-tokens-label' }, t('customers.searchTokensLabel')),
            tokens.map((token, index) => h('span', { key: token + ':' + index, className: 'lv-search-token-pill' },
              h('span', null, token),
              h('button', {
                type: 'button', className: 'lv-search-token-remove',
                'aria-label': fill(t('customers.removeSearchToken'), { token }),
                title: fill(t('customers.removeSearchToken'), { token }),
                onClick: () => setQuery(removeSearchToken(query, index)),
              }, h(Icon, { name: 'close', size: 12 })))),
            tokens.length > 1
              ? h('button', { type: 'button', className: 'lv-search-tokens-clear', onClick: () => setQuery('') }, t('search.clear'))
              : null)
        : null;
      const searchStatus = h('p', { className: 'lv-sr-only', role: 'status', 'aria-live': 'polite' },
        searching ? fill(t('search.results'), { n: visible.length }) : (tagActive ? fill(t('filter.results'), { n: visible.length }) : ''));
      return h('section', { className: 'lv-customers-page', 'aria-labelledby': 'lv-customers-title' },
        h(SectionHead, {
          titleId: 'lv-customers-title', title: t('customers.pageTitle'),
          subtitle: fill(t('customers.subtitle'), { count: customers.length }),
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('customers.searchPlaceholder'), clearLabel: t('search.clear') }),
            h(TagFilter, { tags: availableTags, selected: tagFilters, onChange: setTagFilters, counts: tagCounts, multi: true, t, inputId: 'lv-customer-tag-filter', onDeleteTag }),
            h(ViewToggle, { view, onChange: handleViewChange, t }),
            h('button', { type: 'button', className: 'lv-btn-primary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 16 }), t('customers.add'))),
        }),
        tokensNode,
        searchStatus,
        listNode);
    }

    function CaseDialog({ item, occurrenceId, customer, t, lang, today, calendarDates, onClose, onSave, onSaveHistoryRecord, onDeleteCaseEvent, onDeleteHistoryRecord, onCloseCase, onReopenCase, onViewCalendar, onOpenCustomer, onCompleteCase, onUncompleteCase, onToggleHistoryRecord, onDeleteCase, onUpdateDetails, onEditCase, initialFormMode, onAddSaved, onBack }) {
      const startingAdd = initialFormMode === 'add';
      const events = Array.isArray(item.events) ? item.events : [];
      const activeEvent = events.find(event => !event.completed) || null;
      const selectedEvent = (occurrenceId && events.find(event => event.id === occurrenceId))
        || activeEvent || events[events.length - 1] || null;
      const heading = caseCardText(item);
      const initialTime = timeFieldsFrom(startingAdd ? { allDay: true, startTime: '09:00', endTime: '10:00' } : (selectedEvent || item));
      const [next, setNext] = useState(startingAdd ? '' : (selectedEvent && selectedEvent.next && selectedEvent.next !== '—' ? selectedEvent.next : ''));
      const [due, setDue] = useState(startingAdd ? today : ((selectedEvent && selectedEvent.due) || today));
      const [allDay, setAllDay] = useState(initialTime.allDay);
      const [startTime, setStartTime] = useState(timeSelectValue(initialTime.startTime));
      const [endTime, setEndTime] = useState(timeSelectValue(initialTime.endTime));
      const [note, setNote] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const [saved, setSaved] = useState(false);
      const [closeConfirm, setCloseConfirm] = useState(false);
      const [closeNote, setCloseNote] = useState('');
      const [closing, setClosing] = useState(false);
      const [closeError, setCloseError] = useState('');
      const [reopenConfirm, setReopenConfirm] = useState(false);
      const [reopening, setReopening] = useState(false);
      const [reopenError, setReopenError] = useState('');
      const [formMode, setFormMode] = useState(startingAdd ? 'add' : 'none');
      const [editingEventId, setEditingEventId] = useState(null);
      const [syncToCustomer, setSyncToCustomer] = useState(true);
      const [historyExpanded, setHistoryExpanded] = useState(false);
      const [confirmDeleteId, setConfirmDeleteId] = useState(null);
      const [deletingRecord, setDeletingRecord] = useState(false);
      const [historyEditId, setHistoryEditId] = useState(null);
      const [historyEditDate, setHistoryEditDate] = useState('');
      const [historyEditTitle, setHistoryEditTitle] = useState('');
      const [historyEditNote, setHistoryEditNote] = useState('');
      const [historyEditAllDay, setHistoryEditAllDay] = useState(true);
      const [historyEditStartTime, setHistoryEditStartTime] = useState('09:00');
      const [historyEditEndTime, setHistoryEditEndTime] = useState('10:00');
      const [historyBusy, setHistoryBusy] = useState(false);
      const [historyError, setHistoryError] = useState('');
      const [historyErrorField, setHistoryErrorField] = useState('');
      const [formDirty, setFormDirty] = useState(false);
      const [historyDirty, setHistoryDirty] = useState(false);
      const [confirmDeleteCase, setConfirmDeleteCase] = useState(false);
      const [deletingCase, setDeletingCase] = useState(false);
      const [deleteCaseError, setDeleteCaseError] = useState('');
      const [detailsEditing, setDetailsEditing] = useState(false);
      const [detailsDraft, setDetailsDraft] = useState([]);
      const [detailsBusy, setDetailsBusy] = useState(false);
      const [detailsError, setDetailsError] = useState('');
      const panelRef = useRef(null);
      const editFieldRef = useRef(null);
      const closed = isClosed(item);
      const dueIsValid = isValidDate(due);
      const dueInCalendar = dueIsValid && Array.isArray(calendarDates) && calendarDates.indexOf(due) !== -1;
      const dirty = formDirty || historyDirty || (closeConfirm && closeNote.trim() !== '');
      const guard = useDirtyClose(dirty);
      useDialogLifecycle(panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)));

      useEffect(() => {
        if (!saved) return undefined;
        const timer = window.setTimeout(() => setSaved(false), 3600);
        return () => window.clearTimeout(timer);
      }, [saved]);

      useEffect(() => {
        if (formMode !== 'none' && editFieldRef.current && typeof editFieldRef.current.focus === 'function') editFieldRef.current.focus();
      }, [formMode, editingEventId]);

      useEffect(() => {
        if (!error || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="lv-form-error"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField]);

      useEffect(() => {
        if (!historyEditId || !panelRef.current) return;
        const node = panelRef.current.querySelector('.lv-history-inline-form [aria-invalid="true"]') || panelRef.current.querySelector('.lv-history-inline-form input');
        if (node && typeof node.focus === 'function') node.focus();
      }, [historyEditId]);

      useEffect(() => {
        if (!historyErrorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('.lv-history-inline-form [aria-invalid="true"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [historyErrorField, historyError]);

      function clearError() { if (error) { setError(''); setErrorField(''); } }
      function clearHistoryError() { if (historyError || historyErrorField) { setHistoryError(''); setHistoryErrorField(''); } }
      function editNext(value) { setNext(value); setFormDirty(true); clearError(); if (saved) setSaved(false); }
      function editDue(value) { setDue(value); setFormDirty(true); clearError(); if (saved) setSaved(false); }
      function editNote(value) { setNote(value); setFormDirty(true); clearError(); if (saved) setSaved(false); }

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanNext = next.trim();
        if (!cleanNext) { setSaved(false); setError(t('dialog.errorRequired')); setErrorField('next'); return; }
        if (!due || !isValidDate(due)) { setSaved(false); setError(t('dialog.errorDate')); setErrorField('due'); return; }
        if (!allDay && endTime <= startTime) { setSaved(false); setError(t('dialog.errorTime')); setErrorField('time'); return; }
        setBusy(true);
        setError('');
        setErrorField('');
        setSaved(false);
        let result;
        const payload = { next: cleanNext, due, note, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime };
        if (formMode === 'add') { payload.intent = 'add'; payload.syncToCustomer = syncToCustomer !== false; }
        else if (formMode === 'edit') payload.eventId = editingEventId || (selectedEvent && selectedEvent.id);
        try { result = await onSave(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) {
          setSaved(true);
          setFormDirty(false);
          if (formMode === 'add') {
            if (onAddSaved) { onAddSaved(); return; }
            setNote(''); setNext(''); setDue(today);
          } else {
            setFormMode('none');
            setEditingEventId(null);
            setError('');
            setErrorField('');
            setNote(note); setNext(cleanNext);
          }
        } else {
          setError(fill(t('dialog.error'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      async function submitClose(event) {
        event.preventDefault();
        if (closing) return;
        setClosing(true);
        setCloseError('');
        let result;
        try { result = await onCloseCase(closeNote); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setClosing(false);
        if (!result || !result.ok) {
          setCloseError(fill(t('dialog.closeCaseError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      function startDeleteRecord(key) {
        guard.request(() => {
          setFormMode('none');
          setFormDirty(false);
          setEditingEventId(null);
          setHistoryEditId(null);
          setHistoryDirty(false);
          setConfirmDeleteId(key);
          setHistoryError('');
          setHistoryErrorField('');
          setError('');
          setErrorField('');
          setCloseConfirm(false);
        });
      }

      async function submitDeleteEvent(eventId) {
        if (deletingRecord) return;
        setDeletingRecord(true);
        setHistoryError('');
        setHistoryErrorField('');
        let result;
        try { result = await onDeleteCaseEvent(eventId); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeletingRecord(false);
        setConfirmDeleteId(null);
        if (result && result.ok) {
          setSaved(false);
          if (editingEventId === eventId) { setFormMode('none'); setEditingEventId(null); setFormDirty(false); }
        } else {
          setHistoryError(fill(t('dialog.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      async function submitDeleteHistory(recordId) {
        if (deletingRecord) return;
        setDeletingRecord(true);
        setHistoryError('');
        setHistoryErrorField('');
        let result;
        try { result = await onDeleteHistoryRecord(recordId); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeletingRecord(false);
        setConfirmDeleteId(null);
        if (result && result.ok) {
          if (historyEditId === recordId) { setHistoryEditId(null); setHistoryDirty(false); }
        } else {
          setHistoryError(fill(t('dialog.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      function openHistoryEdit(record) {
        const recordTime = timeFieldsFrom(record);
        setHistoryEditId(record.id);
        setHistoryEditDate(record.date || today);
        setHistoryEditTitle(record.title || '');
        setHistoryEditNote((record.bullets || []).join('\n'));
        setHistoryEditAllDay(recordTime.allDay);
        setHistoryEditStartTime(timeSelectValue(recordTime.startTime));
        setHistoryEditEndTime(timeSelectValue(recordTime.endTime));
        setHistoryError('');
        setHistoryErrorField('');
        setHistoryDirty(false);
        setFormDirty(false);
        setConfirmDeleteId(null);
        setFormMode('none');
        setEditingEventId(null);
        setCloseConfirm(false);
      }

      async function submitHistoryEdit(event) {
        event.preventDefault();
        if (historyBusy) return;
        const cleanTitle = historyEditTitle.trim();
        if (!historyEditDate || !isValidDate(historyEditDate)) { setHistoryError(t('dialog.errorDate')); setHistoryErrorField('date'); return; }
        if (!cleanTitle) { setHistoryError(t('dialog.historyTitleRequired')); setHistoryErrorField('title'); return; }
        if (!historyEditAllDay && historyEditEndTime <= historyEditStartTime) { setHistoryError(t('dialog.errorTime')); setHistoryErrorField('time'); return; }
        setHistoryBusy(true);
        setHistoryError('');
        setHistoryErrorField('');
        let result;
        try {
          result = await onSaveHistoryRecord({
            recordId: historyEditId, date: historyEditDate, title: cleanTitle, note: historyEditNote,
            allDay: historyEditAllDay,
            startTime: historyEditAllDay ? '' : historyEditStartTime,
            endTime: historyEditAllDay ? '' : historyEditEndTime,
          });
        }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setHistoryBusy(false);
        if (result && result.ok) {
          setHistoryEditId(null);
          setHistoryDirty(false);
        } else {
          setHistoryError(fill(t('dialog.error'), { message: result && result.error ? result.error : t('error.unknown') }));
          setHistoryErrorField('');
        }
      }

      async function submitReopen(event) {
        event.preventDefault();
        if (reopening) return;
        setReopening(true);
        setReopenError('');
        let result;
        try { result = await onReopenCase(); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setReopening(false);
        if (!result || !result.ok) {
          setReopenError(fill(t('dialog.reopenError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      function openEditForm(caseEvent) {
        const source = caseEvent || selectedEvent || item;
        setEditingEventId(source && source.id ? source.id : null);
        setHistoryEditId(null);
        setConfirmDeleteId(null);
        const time = timeFieldsFrom(source);
        setNext(source && source.next && source.next !== '—' ? source.next : '');
        setDue(source && source.due ? source.due : today);
        setAllDay(time.allDay);
        setStartTime(timeSelectValue(time.startTime));
        setEndTime(timeSelectValue(time.endTime));
        setNote(source && typeof source.note === 'string' ? source.note : '');
        setError('');
        setErrorField('');
        setHistoryError('');
        setHistoryErrorField('');
        setSaved(false);
        setCloseConfirm(false);
        setFormDirty(false);
        setHistoryDirty(false);
        setFormMode('edit');
      }

      function openAddForm() {
        setEditingEventId(null);
        setHistoryEditId(null);
        setConfirmDeleteId(null);
        setNext('');
        setDue(today);
        setAllDay(true);
        setStartTime('09:00');
        setEndTime('10:00');
        setNote('');
        setSyncToCustomer(true);
        setError('');
        setErrorField('');
        setHistoryError('');
        setHistoryErrorField('');
        setSaved(false);
        setCloseConfirm(false);
        setFormDirty(false);
        setHistoryDirty(false);
        setFormMode('add');
      }

      async function submitDeleteCase() {
        if (deletingCase) return;
        setDeletingCase(true);
        setDeleteCaseError('');
        let result;
        try { result = await onDeleteCase(); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeletingCase(false);
        if (!result || !result.ok) {
          setDeleteCaseError(fill(t('case.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      function startDetailsEdit() {
        const rows = (Array.isArray(item.details) ? item.details : []).map(entry => ({ label: entry.label || '', value: entry.value || '' }));
        setDetailsDraft(rows.length ? rows : [{ label: '', value: '' }]);
        setDetailsError('');
        setDetailsEditing(true);
      }

      function updateDetailRow(index, key, value) {
        setDetailsDraft(rows => rows.map((row, rowIndex) => rowIndex === index ? Object.assign({}, row, { [key]: value }) : row));
      }

      function addDetailRow() {
        setDetailsDraft(rows => rows.concat([{ label: '', value: '' }]));
      }

      function removeDetailRow(index) {
        setDetailsDraft(rows => rows.filter((row, rowIndex) => rowIndex !== index));
      }

      async function saveDetails(event) {
        event.preventDefault();
        if (detailsBusy) return;
        const clean = detailsDraft
          .map(row => ({ label: String(row.label || '').trim(), value: String(row.value || '').trim() }))
          .filter(row => row.label && row.value);
        setDetailsBusy(true);
        setDetailsError('');
        let result;
        try { result = await onUpdateDetails(clean); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDetailsBusy(false);
        if (result && result.ok) {
          setDetailsEditing(false);
          setSaved(true);
        } else {
          setDetailsError(fill(t('case.detailsError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      const form = closed || formMode === 'none' ? null : h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        h('div', { className: 'lv-next-head' },
          h('div', null,
            h('h3', { className: 'lv-next-title' }, formMode === 'add' ? t('dialog.addTitle') : t('dialog.editTitle')),
            h('p', { className: 'lv-next-hint' }, formMode === 'add' ? t('dialog.addHint') : t('dialog.editHint'))),
          h('span', { className: 'lv-next-badge', 'aria-hidden': 'true' }, h(Icon, { name: 'calendar', size: 18 }))),
        h('div', { className: 'lv-form-grid' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('dialog.nextLabel'), h('em', { className: 'lv-required', title: t('dialog.requiredAria'), 'aria-hidden': 'true' }, '*')),
            h('input', {
              ref: editFieldRef, className: 'lv-input', type: 'text', value: next, maxLength: 160, placeholder: t('dialog.nextPlaceholder'),
              autoComplete: 'off', 'aria-required': 'true', 'aria-invalid': errorField === 'next' ? 'true' : undefined, 'aria-describedby': errorField === 'next' ? 'lv-form-error' : undefined,
              onChange: (event) => editNext(event.target.value),
            })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' },
              t('dialog.dateLabel'),
              h('em', { className: 'lv-required', title: t('dialog.requiredAria'), 'aria-hidden': 'true' }, '*'),
              dueIsValid ? h('span', { className: 'lv-date-help lv-date-help--inline' }, shortDate(due, lang)) : null),
            h('input', {
              className: 'lv-input', type: 'date', value: due, lang, 'aria-required': 'true',
              'aria-invalid': errorField === 'due' ? 'true' : undefined, 'aria-describedby': errorField === 'due' ? 'lv-form-error' : undefined,
              onChange: (event) => editDue(event.target.value),
            }))),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => { setAllDay(event.target.checked); setFormDirty(true); clearError(); if (saved) setSaved(false); } }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); setEndTime(timeAfterOneHour(value)); setFormDirty(true); clearError(); if (saved) setSaved(false); }, label: t('dialog.startTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? 'lv-form-error' : undefined })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); setFormDirty(true); clearError(); if (saved) setSaved(false); }, label: t('dialog.endTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? 'lv-form-error' : undefined }))) : null),
        dueIsValid && !dueInCalendar ? h('p', { className: 'lv-form-warning' },
          h(Icon, { name: 'alert', size: 13, strokeWidth: 2 }), h('span', null, t('dialog.noCalendarDate'))) : null,
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.noteLabel')),
          h('textarea', {
            className: 'lv-textarea', rows: 2, value: note, maxLength: 2000, placeholder: t('dialog.notePlaceholder'),
            onChange: (event) => editNote(event.target.value),
          })),
        formMode === 'add' && customer ? h('label', { className: 'lv-check-field lv-sync-check' },
          h('input', {
            type: 'checkbox', checked: syncToCustomer,
            onChange: (event) => { setSyncToCustomer(event.target.checked); setFormDirty(true); },
          }),
          h('span', null, fill(t('event.syncToCustomerCase'), { name: customer.name }))) : null,
        h('div', { className: 'lv-form-foot' },
          error ? h('p', { className: 'lv-form-error', id: 'lv-form-error', role: 'alert' }, error) : null,
          saved ? h('span', { className: 'lv-form-saved', role: 'status' }, h(Icon, { name: 'check', size: 14, strokeWidth: 2.3 }), dueInCalendar ? t('dialog.saved') : t('dialog.savedOffCalendar')) : null,
          saved && dueInCalendar ? h('button', { type: 'button', className: 'lv-form-link', onClick: () => guard.request(() => onViewCalendar(due)) }, t('dialog.viewCalendar'), h(Icon, { name: 'chevronRight', size: 12 })) : null,
          h('div', { className: 'lv-form-actions lv-form-foot-actions' },
            h('button', {
              type: 'button', className: 'lv-btn-secondary', disabled: busy,
              onClick: () => guard.request(() => {
                setFormMode('none'); setEditingEventId(null); setFormDirty(false); setError(''); setErrorField('');
              }),
            }, t('dialog.cancel')),
            h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy ? 'true' : undefined },
              busy ? t('dialog.saving') : (formMode === 'add' ? t('dialog.addSave') : t('dialog.editSave')),
              busy ? null : h(Icon, { name: 'arrowUpRight', size: 16 })))));

﻿      const closedBlock = closed ? h('div', { className: 'lv-closed-note' },
        h('span', { className: 'lv-closed-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'check', size: 18, strokeWidth: 2.2 })),
        h('div', null,
          h('p', { className: 'lv-closed-title' }, t('dialog.closedTitle')),
          h('p', { className: 'lv-closed-text' }, t('dialog.closedText')))) : null;

      const closeBlock = closed || !closeConfirm ? null : h('section', { className: 'lv-close-card', 'aria-label': t('dialog.closeCaseTitle') },
          h('form', { className: 'lv-close-form', onSubmit: submitClose, noValidate: true },
              h('p', { className: 'lv-close-title' }, t('dialog.closeCaseTitle')),
              h('p', { className: 'lv-close-hint' }, t('dialog.closeCaseHint')),
              h('label', { className: 'lv-field' },
                h('span', { className: 'lv-field-label' }, t('dialog.closeNoteLabel')),
                h('textarea', {
                  className: 'lv-textarea', rows: 2, value: closeNote, maxLength: 2000,
                  placeholder: t('dialog.closeNotePlaceholder'),
                  onChange: (event) => { setCloseNote(event.target.value); if (closeError) setCloseError(''); },
                })),
              closeError ? h('p', { className: 'lv-form-error', role: 'alert' }, closeError) : null,
              h('div', { className: 'lv-close-actions' },
                h('button', {
                  type: 'button', className: 'lv-btn-secondary', disabled: closing,
                  onClick: () => { setCloseConfirm(false); setCloseNote(''); setCloseError(''); },
                }, t('dialog.closeCaseCancel')),
                h('button', { type: 'submit', className: 'lv-btn-danger', disabled: closing },
                  closing ? t('dialog.closing') : t('dialog.closeCaseConfirm'),
                  closing ? null : h(Icon, { name: 'check', size: 13 })))));

      const reopenBlock = closed ? h('section', { className: 'lv-close-card lv-reopen-card', 'aria-label': t('dialog.reopenCaseTitle') },
        !reopenConfirm
          ? h('div', { className: 'lv-close-row' },
              h('div', { className: 'lv-close-copy' },
                h('p', { className: 'lv-close-title' }, t('dialog.reopenCaseTitle')),
                h('p', { className: 'lv-close-hint' }, t('dialog.reopenCaseHint'))),
              h('button', {
                type: 'button', className: 'lv-btn-secondary',
                onClick: () => { setReopenConfirm(true); setReopenError(''); },
              }, t('dialog.reopenCase')))
          : h('form', { className: 'lv-close-form', onSubmit: submitReopen, noValidate: true },
              h('p', { className: 'lv-close-title' }, t('dialog.reopenCaseTitle')),
              h('p', { className: 'lv-close-hint' }, t('dialog.reopenCaseConfirmHint')),
              reopenError ? h('p', { className: 'lv-form-error', role: 'alert' }, reopenError) : null,
              h('div', { className: 'lv-close-actions' },
                h('button', {
                  type: 'button', className: 'lv-btn-secondary', disabled: reopening,
                  onClick: () => { setReopenConfirm(false); setReopenError(''); },
                }, t('dialog.cancel')),
                h('button', { type: 'submit', className: 'lv-btn-primary', disabled: reopening },
                  reopening ? t('dialog.reopening') : t('dialog.reopenCaseConfirm'),
                  reopening ? null : h(Icon, { name: 'refresh', size: 13 }))))) : null;

      const detailsList = Array.isArray(item.details) ? item.details.filter(entry => entry && (entry.label || entry.value)) : [];
      const detailsBody = detailsEditing
        ? h('form', { className: 'lv-details-edit', onSubmit: saveDetails, noValidate: true },
            detailsDraft.map((row, index) => h('div', { className: 'lv-details-edit-row', key: index },
              h('input', {
                className: 'lv-input', type: 'text', value: row.label, maxLength: 60,
                placeholder: t('case.detailsLabelPh'), 'aria-label': fill(t('case.detailsAria'), { n: index + 1 }) + ' ' + t('case.detailsLabelPh'),
                onChange: (event) => updateDetailRow(index, 'label', event.target.value),
              }),
              h('input', {
                className: 'lv-input', type: 'text', value: row.value, maxLength: 200,
                placeholder: t('case.detailsValuePh'), 'aria-label': fill(t('case.detailsAria'), { n: index + 1 }) + ' ' + t('case.detailsValuePh'),
                onChange: (event) => updateDetailRow(index, 'value', event.target.value),
              }),
              h('button', {
                type: 'button', className: 'lv-btn-secondary lv-btn-small',
                'aria-label': fill(t('case.detailsAria'), { n: index + 1 }) + ' ' + t('case.detailsRemove'),
                onClick: () => removeDetailRow(index),
              }, h(Icon, { name: 'trash', size: 13 })))),
            detailsError ? h('p', { className: 'lv-details-edit-error', role: 'alert' }, detailsError) : null,
            h('div', { className: 'lv-details-edit-actions' },
              h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', onClick: addDetailRow }, h(Icon, { name: 'plus', size: 13 }), t('case.detailsAdd')),
              h('span', { className: 'lv-form-action-spacer', 'aria-hidden': 'true' }),
              h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: detailsBusy, onClick: () => { setDetailsEditing(false); setDetailsError(''); } }, t('dialog.cancel')),
              h('button', { type: 'submit', className: 'lv-btn-primary lv-btn-small', disabled: detailsBusy, 'aria-busy': detailsBusy ? 'true' : undefined }, detailsBusy ? t('case.detailsSaving') : t('case.detailsSave'))))
        : detailsList.length
          ? h('dl', { className: 'lv-details-list' }, detailsList.map((detail, index) => h('div', { className: 'lv-details-row', key: index },
              h('dt', null, detail.label), h('dd', null, detail.value))))
          : h('p', { className: 'lv-details-empty' }, t('case.detailsEmpty'));

      const detailsSection = h('section', { className: 'lv-detail-section', 'aria-labelledby': 'lv-details-title' },
        h('div', { className: 'lv-mini-head' },
          h('h3', { className: 'lv-mini-title', id: 'lv-details-title' }, h(Icon, { name: 'note', size: 14 }), t('dialog.detailsTitle')),
          !detailsEditing ? h('button', { type: 'button', className: 'lv-pill-btn', onClick: startDetailsEdit }, h(Icon, { name: 'pencil', size: 13 }), t('dialog.actionEdit')) : null),
        detailsBody);

      const actionGrid = h('div', { className: 'lv-case-action-grid' },
        h('button', {
          type: 'button', className: 'lv-btn-secondary lv-btn-soft-blue', disabled: closing,
          onClick: () => guard.request(() => { if (typeof onEditCase === 'function') onEditCase(); }),
        }, h(Icon, { name: 'pencil', size: 15 }), t('case.actionEdit')),
        !closed ? h('button', {
          type: 'button', className: 'lv-btn-secondary lv-btn-soft-amber' + (closeConfirm ? ' is-active' : ''),
          disabled: closing,
          onClick: () => guard.request(() => {
            setFormMode('none');
            setFormDirty(false);
            setHistoryEditId(null);
            setHistoryDirty(false);
            setEditingEventId(null);
            setConfirmDeleteId(null);
            setError('');
            setErrorField('');
            setCloseConfirm(true);
            setCloseError('');
            setCloseNote('');
            setConfirmDeleteCase(false);
            setDeleteCaseError('');
          }),
        }, h(Icon, { name: 'check', size: 15 }), t('case.actionClose'))
          : h('button', {
              type: 'button', className: 'lv-btn-secondary lv-btn-soft-amber',
              onClick: () => { setReopenConfirm(true); setReopenError(''); setConfirmDeleteCase(false); },
            }, h(Icon, { name: 'refresh', size: 15 }), t('case.reopenCta')),
        h('button', {
          type: 'button', className: 'lv-btn-danger' + (confirmDeleteCase ? ' is-active' : ''),
          disabled: deletingCase || closing,
          onClick: () => {
            setConfirmDeleteCase(true);
            setDeleteCaseError('');
            setCloseConfirm(false);
            setReopenConfirm(false);
            setConfirmDeleteId(null);
          },
        }, h(Icon, { name: 'trash', size: 15 }), t('case.actionDelete')));

      const deleteCaseBlock = confirmDeleteCase ? h('div', { className: 'lv-close-card' },
        h('p', { className: 'lv-close-title' }, t('case.actionDelete')),
        h('p', { className: 'lv-close-hint' }, t('case.deleteConfirm')),
        deleteCaseError ? h('p', { className: 'lv-form-error', role: 'alert' }, deleteCaseError) : null,
        h('div', { className: 'lv-close-actions' },
          h('button', { type: 'button', className: 'lv-btn-secondary', disabled: deletingCase, onClick: () => { setConfirmDeleteCase(false); setDeleteCaseError(''); } }, t('dialog.cancel')),
          h('button', { type: 'button', className: 'lv-btn-danger', disabled: deletingCase, onClick: submitDeleteCase }, deletingCase ? t('case.deleting') : t('menu.confirmDelete')))) : null;

      const historyErrorId = 'lv-history-error';
      const historyRecords = (Array.isArray(item.history) ? item.history : []).filter(record => !record.eventId);
      const orderedEvents = selectedEvent
        ? [selectedEvent, ...events.filter(event => event.id !== selectedEvent.id)]
        : events.slice();

﻿      const isEditingProgress = formMode === 'edit' || Boolean(historyEditId);
      const eventNodes = orderedEvents.map(caseEvent => {
        const notes = caseEvent.note
          ? caseEvent.note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean)
          : [];
        const timeRange = caseEvent.allDay === false && caseEvent.startTime
          ? caseEvent.startTime + (caseEvent.endTime ? '–' + caseEvent.endTime : '')
          : '';
        const isEditing = formMode === 'edit' && editingEventId === caseEvent.id;
        const dateCol = h('div', { className: 'lv-history-date' },
          h('strong', null, caseEvent.due ? monthDay(caseEvent.due, lang) : '—'),
          h('span', null, caseEvent.due ? weekdayShort(caseEvent.due, lang) : ''));
        if (isEditing) {
          return h('li', {
            key: 'event-' + caseEvent.id,
            className: 'lv-history-item lv-history-event-item is-editing',
          }, dateCol, h('div', { className: 'lv-history-main' }, form));
        }
        const confirming = confirmDeleteId === 'event:' + caseEvent.id;
        const actions = closed ? [] : confirming
          ? [
              h('span', { key: 'confirm-text', className: 'lv-history-confirm-text' }, t('dialog.confirmDeleteRecord')),
              h('button', { key: 'cancel', type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: deletingRecord, onClick: () => { setConfirmDeleteId(null); setHistoryError(''); } }, t('dialog.cancel')),
              h('button', { key: 'confirm', type: 'button', className: 'lv-history-confirm-btn', disabled: deletingRecord, onClick: () => submitDeleteEvent(caseEvent.id) },
                deletingRecord ? t('menu.deleting') : t('menu.confirmDelete')),
            ]
          : [
              !isEditingProgress ? h('button', { key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: deletingRecord || closing, onClick: () => guard.request(() => openEditForm(caseEvent)) },
                h(Icon, { name: 'pencil', size: 13 }), t('dialog.actionEdit')) : null,
              h('button', { key: 'delete', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--delete', disabled: deletingRecord || closing, onClick: () => startDeleteRecord('event:' + caseEvent.id) },
                h(Icon, { name: 'trash', size: 13 }), t('menu.delete')),
            ];
        return h('li', {
          key: 'event-' + caseEvent.id,
          className: 'lv-history-item lv-history-event-item',
        },
          dateCol,
          h('div', { className: 'lv-history-main' },
            h('div', { className: 'lv-history-row' },
              h('div', { className: 'lv-history-main-head' },
                h('h4', { className: 'lv-history-title' },
                  caseEvent.next || t('case.noNext'),
                  timeRange ? (lang.indexOf('zh') === 0 ? '（' + timeRange + '）' : ' (' + timeRange + ')') : null)),
              actions.length ? h('div', { className: 'lv-history-event-actions' + (confirming ? ' is-confirming' : '') }, ...actions) : null),
            notes.length ? h('div', { className: 'lv-history-body' }, notes.map((line, index) => h('p', { key: index, className: 'lv-history-line' }, line))) : null));
      });

      const historyNodes = historyRecords.map(record => {
        const editing = historyEditId === record.id;
        const dateCol = h('div', { className: 'lv-history-date' },
          h('strong', null, record.date ? monthDay(record.date, lang) : '—'),
          h('span', null, record.date ? weekdayShort(record.date, lang) : ''));
        if (editing) {
          return h('li', { className: 'lv-history-item is-editing', key: 'history-' + record.id }, dateCol,
            h('div', { className: 'lv-history-main' },
              h('form', { className: 'lv-next-card lv-history-inline-form', onSubmit: submitHistoryEdit, noValidate: true },
                h('div', { className: 'lv-next-head' },
                  h('div', null,
                    h('h3', { className: 'lv-next-title' }, t('dialog.editHistoryTitle')),
                    h('p', { className: 'lv-next-hint' }, t('dialog.editHistoryHint'))),
                  h('span', { className: 'lv-next-badge', 'aria-hidden': 'true' }, h(Icon, { name: 'calendar', size: 18 }))),
                h('div', { className: 'lv-form-grid' },
                  h('label', { className: 'lv-field' },
                    h('span', { className: 'lv-field-label' }, t('dialog.dateLabel')),
                    h('input', { className: 'lv-input', type: 'date', value: historyEditDate, 'aria-invalid': historyErrorField === 'date' ? 'true' : undefined, 'aria-describedby': historyErrorField === 'date' ? historyErrorId : undefined, onChange: event => { setHistoryEditDate(event.target.value); setHistoryDirty(true); clearHistoryError(); } })),
                  h('label', { className: 'lv-field' },
                    h('span', { className: 'lv-field-label' }, t('dialog.historyTopicLabel')),
                    h('input', { className: 'lv-input', type: 'text', value: historyEditTitle, maxLength: 160, 'aria-invalid': historyErrorField === 'title' ? 'true' : undefined, 'aria-describedby': historyErrorField === 'title' ? historyErrorId : undefined, onChange: event => { setHistoryEditTitle(event.target.value); setHistoryDirty(true); clearHistoryError(); } }))),
                h('div', { className: 'lv-time-row' },
                  h('label', { className: 'lv-check-field' },
                    h('input', { type: 'checkbox', checked: historyEditAllDay, onChange: event => { setHistoryEditAllDay(event.target.checked); setHistoryDirty(true); clearHistoryError(); } }),
                    h('span', null, t('dialog.allDay'))),
                  !historyEditAllDay ? h('div', { className: 'lv-time-selects' },
                    h('div', { className: 'lv-field lv-time-field' },
                      h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
                      h(TimeSelect, { value: historyEditStartTime, onChange: (value) => { setHistoryEditStartTime(value); setHistoryEditEndTime(timeAfterOneHour(value)); setHistoryDirty(true); clearHistoryError(); }, label: t('dialog.startTime'), t, invalid: historyErrorField === 'time', describedBy: historyErrorField === 'time' ? historyErrorId : undefined })),
                    h('div', { className: 'lv-field lv-time-field' },
                      h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
                      h(TimeSelect, { value: historyEditEndTime, onChange: (value) => { setHistoryEditEndTime(value); setHistoryDirty(true); clearHistoryError(); }, label: t('dialog.endTime'), t, invalid: historyErrorField === 'time', describedBy: historyErrorField === 'time' ? historyErrorId : undefined }))) : null),
                h('label', { className: 'lv-field' },
                  h('span', { className: 'lv-field-label' }, t('dialog.historyNoteLabel')),
                  h('textarea', { className: 'lv-textarea', rows: 3, value: historyEditNote, maxLength: 4000, onChange: event => { setHistoryEditNote(event.target.value); setHistoryDirty(true); clearHistoryError(); } })),
                historyError ? h('p', { className: 'lv-form-error', id: historyErrorId, role: 'alert' }, historyError) : null,
                h('div', { className: 'lv-history-inline-actions' },
                  h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: historyBusy, onClick: () => guard.request(() => { setHistoryEditId(null); setHistoryError(''); setHistoryErrorField(''); setHistoryDirty(false); }) }, t('dialog.cancel')),
                  h('button', { type: 'submit', className: 'lv-btn-primary lv-btn-small', disabled: historyBusy, 'aria-busy': historyBusy ? 'true' : undefined }, historyBusy ? t('dialog.saving') : t('dialog.editSave'))))));
        }
        const confirming = confirmDeleteId === 'history:' + record.id;
        const actions = closed ? [] : confirming
          ? [
              h('span', { key: 'confirm-text', className: 'lv-history-confirm-text' }, t('dialog.confirmDeleteRecord')),
              h('button', { key: 'cancel', type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: deletingRecord, onClick: () => { setConfirmDeleteId(null); setHistoryError(''); } }, t('dialog.cancel')),
              h('button', { key: 'confirm', type: 'button', className: 'lv-history-confirm-btn', disabled: deletingRecord, onClick: () => submitDeleteHistory(record.id) },
                deletingRecord ? t('menu.deleting') : t('menu.confirmDelete')),
            ]
          : [
              !isEditingProgress ? h('button', { key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: historyBusy || deletingRecord || closing, onClick: () => guard.request(() => openHistoryEdit(record)) },
                h(Icon, { name: 'pencil', size: 13 }), t('dialog.actionEdit')) : null,
              h('button', { key: 'delete', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--delete', disabled: historyBusy || deletingRecord || closing, onClick: () => startDeleteRecord('history:' + record.id) },
                h(Icon, { name: 'trash', size: 13 }), t('menu.delete')),
            ];
        return h('li', { className: 'lv-history-item lv-history-event-item', key: 'history-' + record.id },
          dateCol,
          h('div', { className: 'lv-history-main' },
            h('div', { className: 'lv-history-row' },
              h('div', { className: 'lv-history-main-head' },
                h('h4', { className: 'lv-history-title' }, record.title || t('case.historyTitle'))),
              actions.length ? h('div', { className: 'lv-history-event-actions' + (confirming ? ' is-confirming' : '') }, ...actions) : null),
            record.bullets && record.bullets.length ? h('div', { className: 'lv-history-body' }, record.bullets.map((bullet, bulletIndex) => h('p', { key: bulletIndex, className: 'lv-history-line' }, bullet))) : null));
      });

﻿      const timelineNodes = [...eventNodes, ...historyNodes];
      const HISTORY_LIMIT = 5;
      const visibleTimeline = historyExpanded ? timelineNodes : timelineNodes.slice(0, HISTORY_LIMIT);
      const hiddenHistoryCount = timelineNodes.length - visibleTimeline.length;
      const historySection = h('section', { className: 'lv-history-section lv-detail-section', 'aria-labelledby': 'lv-history-title' },
        h('div', { className: 'lv-mini-head' },
          h('h3', { className: 'lv-mini-title', id: 'lv-history-title' }, h(Icon, { name: 'clock', size: 14 }), t('case.historyTitle'),
            h('span', { className: 'lv-count-badge' }, fill(t('dialog.historyCount'), { n: timelineNodes.length }))),
          !closed && !isEditingProgress ? h('button', { type: 'button', className: 'lv-pill-btn', disabled: closing, onClick: () => guard.request(openAddForm) },
            h(Icon, { name: 'plus', size: 13 }), t('case.actionNewNext')) : null),
        historyError && !historyEditId ? h('p', { className: 'lv-form-error', id: historyErrorId, role: 'alert' }, historyError) : null,
        timelineNodes.length
          ? h('ol', { className: 'lv-history-list' }, visibleTimeline)
          : h('p', { className: 'lv-history-empty' }, t('case.historyEmpty')),
        hiddenHistoryCount > 0 ? h('button', {
          type: 'button', className: 'lv-history-toggle', 'aria-expanded': 'false',
          onClick: () => setHistoryExpanded(true),
        }, h(Icon, { name: 'chevronRight', size: 13, className: 'lv-history-toggle-icon' }), fill(t('dialog.historyShowMore'), { n: hiddenHistoryCount })) : null,
        historyExpanded && timelineNodes.length > HISTORY_LIMIT ? h('button', {
          type: 'button', className: 'lv-history-toggle is-expanded', 'aria-expanded': 'true',
          onClick: () => setHistoryExpanded(false),
        }, h(Icon, { name: 'chevronRight', size: 13, className: 'lv-history-toggle-icon' }), t('dialog.historyCollapse')) : null);

      const heroAvatarKind = closed ? 'closed' : (/理賠/.test(String(item.title || '')) ? 'claim' : 'new');
      const heroTitle = heading.subtitle ? heading.name + '｜' + heading.subtitle : heading.name;
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', {
          className: 'lv-dialog lv-case-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          h('div', { className: 'lv-case-topbar' },
            h('p', { className: 'lv-case-topbar-title' }, t('dialog.topTitle')),
            h('button', { type: 'button', className: 'lv-pill-btn', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) }, t('dialog.topClose'))),
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: () => guard.request(onBack) },
            h(Icon, { name: 'chevronLeft', size: 16 }), t('dialog.back')) : null,
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            h('section', { className: 'lv-case-hero' },
              h('span', { className: 'lv-avatar lv-avatar--' + heroAvatarKind, 'aria-hidden': 'true' }, (heading.name || '?').trim().charAt(0)),
              h('div', { className: 'lv-case-hero-main' },
                h('h2', { className: 'lv-case-hero-title', id: 'lv-dialog-title' }, heroTitle),
                h('div', { className: 'lv-case-hero-pills' },
                  item.status ? h('span', { className: 'lv-status' + (closed ? ' is-closed' : '') }, item.status) : null,
                  item.tag ? h('span', { className: 'lv-tag-chip', title: item.tag }, item.tag) : null,
                  item.caseNumber ? h('span', { className: 'lv-case-number', title: t('dialog.caseNumber') }, '#' + item.caseNumber) : null)),
              customer ? h('button', {
                type: 'button',
                className: 'lv-hero-customer-btn',
                onClick: () => guard.request(() => onOpenCustomer(customer.id)),
                title: t('case.viewCustomer') + '：' + customer.name,
                'aria-label': t('case.viewCustomer') + '：' + customer.name,
              },
                h(Icon, { name: 'user', size: 14 }),
                h('span', null, customer.name),
                h(Icon, { name: 'chevronRight', size: 13 })) : null),
            closedBlock,
            h('div', { className: 'lv-detail-section' }, actionGrid, deleteCaseBlock),
            formMode === 'add' ? form : null,
            closeBlock,
            reopenBlock,
            historySection,
            detailsSection,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function CustomerCombobox({ customers, value, valueId, onChange, onSelectCustomer, t, invalid, describedBy, disabled, inputId, onClearError }) {
      const wrapRef = useRef(null);
      const inputRef = useRef(null);
      const listRef = useRef(null);
      const safeCustomers = Array.isArray(customers) ? customers : [];
      const dupSet = duplicateCustomerNames(safeCustomers);
      const hasValueId = valueId !== undefined && valueId !== null && valueId !== '';
      const selected = hasValueId
        ? (safeCustomers.find(item => item && item.id === valueId) || null)
        : (value ? (safeCustomers.find(item => item && item.name === value) || null) : null);
      const currentLabel = selected ? customerOptionLabel(selected, dupSet) : (value || '');
      const lastSelectedRef = useRef(selected || null);
      const [query, setQuery] = useState(currentLabel);
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = 'lv-customer-listbox';
      const typed = query.trim();
      const filterText = typed && typed !== currentLabel && typed !== value ? typed : '';
      const matches = filterText
        ? safeCustomers.filter(item => searchMatches(filterText, [item.name, item.customerId, item.phone, item.email, item.address, item.birthday]))
        : safeCustomers;
      const activeId = open && active >= 0 && matches[active] ? inputId + '-option-' + active : undefined;

      useEffect(() => {
        if (selected) lastSelectedRef.current = selected;
        if (hasValueId || value) setQuery(currentLabel);
      }, [value, valueId]);

      function isSelectedItem(item) {
        if (hasValueId) return item.id === valueId;
        return item.name === value;
      }

      function openList() {
        if (disabled || !safeCustomers.length) return;
        const list = matches;
        const index = list.findIndex(item => isSelectedItem(item));
        setOpen(true);
        setActive(index >= 0 ? index : (list.length ? 0 : -1));
      }

      function selectCustomer(item) {
        if (!item) return;
        const label = customerOptionLabel(item, dupSet);
        lastSelectedRef.current = item;
        setQuery(label);
        setOpen(false);
        setActive(-1);
        if (onSelectCustomer) onSelectCustomer(item);
        if (onChange) onChange(item.name);
        if (onClearError) onClearError();
      }

      function settle(commitExact, restoreFallback) {
        setOpen(false);
        setActive(-1);
        const trimmed = query.trim();
        if (commitExact && !hasValueId && !value && trimmed) {
          const exactMatches = safeCustomers.filter(item => {
            const label = customerOptionLabel(item, dupSet);
            return item.name === trimmed || label === trimmed || (item.customerId && item.customerId === trimmed);
          });
          if (exactMatches.length === 1) {
            selectCustomer(exactMatches[0]);
            return;
          }
        }
        if (currentLabel) {
          if (query !== currentLabel) setQuery(currentLabel);
          return;
        }
        if (restoreFallback && lastSelectedRef.current) {
          const restored = lastSelectedRef.current;
          const label = customerOptionLabel(restored, dupSet);
          if (query !== label) setQuery(label);
          if (!hasValueId && !value) {
            if (onSelectCustomer) onSelectCustomer(restored);
            if (onChange) onChange(restored.name);
          }
          return;
        }
        if (restoreFallback && query) setQuery('');
      }

      function handleFocus() {
        if (disabled) return;
        openList();
        if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select();
      }

      function handleChange(event) {
        const nextQuery = event.target.value;
        setQuery(nextQuery);
        const text = nextQuery.trim();
        const nextList = text
          ? safeCustomers.filter(item => searchMatches(text, [item.name, item.customerId, item.phone, item.email, item.address, item.birthday]))
          : safeCustomers;
        if (nextQuery !== currentLabel && nextQuery !== value) {
          if (hasValueId || value) {
            if (onSelectCustomer) onSelectCustomer(null);
            if (onChange) onChange('');
          }
          setOpen(true);
          setActive(nextList.length ? 0 : -1);
        } else {
          setOpen(true);
          const index = nextList.findIndex(item => isSelectedItem(item));
          setActive(index >= 0 ? index : (nextList.length ? 0 : -1));
        }
        if (onClearError) onClearError();
      }

      function handleKeyDown(event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current < 0 ? 0 : (current + 1) % matches.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current <= 0 ? matches.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter') {
          if (!open) return;
          event.preventDefault();
          const picked = matches[active];
          if (picked) selectCustomer(picked);
          else settle(true);
          return;
        }
        if (event.key === 'Escape') {
          if (!open) return;
          event.preventDefault();
          event.stopPropagation();
          settle(false, true);
          return;
        }
        if (event.key === 'Tab' && open) settle(true);
      }

      useEffect(() => {
        if (!open) return undefined;
        function handleOutside(event) {
          const wrap = wrapRef.current;
          if (wrap && wrap.contains(event.target)) return;
          settle(true);
        }
        document.addEventListener('mousedown', handleOutside, true);
        return () => document.removeEventListener('mousedown', handleOutside, true);
      }, [open, query, value, valueId, customers, onClearError]);

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      return h('div', { className: 'lv-field lv-combobox' + (open ? ' is-open' : ''), ref: wrapRef },
        h('label', { className: 'lv-field-label', htmlFor: inputId }, t('cases.customerLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
        h('div', { className: 'lv-combobox-control' },
          h('input', {
            id: inputId, ref: inputRef, className: 'lv-input lv-combobox-input', type: 'text', role: 'combobox',
            value: query, disabled, placeholder: t('cases.customerPlaceholder'), autoComplete: 'off', spellCheck: false,
            'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false',
            'aria-controls': open ? listboxId : undefined, 'aria-autocomplete': 'list',
            'aria-activedescendant': activeId, 'aria-required': 'true',
            'aria-invalid': invalid, 'aria-describedby': describedBy,
            onFocus: handleFocus,
            onClick: () => {
              if (!open) openList();
              if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select();
            },
            onChange: handleChange, onKeyDown: handleKeyDown,
          }),
          h('span', { className: 'lv-combobox-chevron', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 14 }))),
        open ? h('ul', { id: listboxId, role: 'listbox', className: 'lv-combobox-list', 'aria-label': t('cases.customerLabel'), ref: listRef },
          matches.length
            ? matches.map((item, index) => {
                const meta = customerDisambigMeta(item);
                const itemSelected = isSelectedItem(item);
                return h('li', {
                  key: item.id || (item.customerId || item.name) + ':' + index, id: inputId + '-option-' + index, role: 'option',
                  'aria-selected': itemSelected ? 'true' : 'false',
                  className: 'lv-combobox-option' + (index === active ? ' is-active' : '') + (itemSelected ? ' is-selected' : ''),
                  onMouseDown: (event) => event.preventDefault(),
                  onMouseEnter: () => setActive(index),
                  onClick: () => selectCustomer(item),
                },
                  h('span', { className: 'lv-combobox-option-main' },
                    h('span', { className: 'lv-combobox-option-name' }, item.name),
                    meta ? h('span', { className: 'lv-combobox-option-meta' }, meta) : null),
                  itemSelected ? h(Icon, { name: 'check', size: 15, className: 'lv-combobox-option-check' }) : null);
              })
            : h('li', { key: 'empty', className: 'lv-combobox-empty', role: 'option', 'aria-disabled': 'true' }, t('cases.customerNoMatches'))) : null);
    }

    function CustomerMultiCombobox({ customers, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, excludeNames, excludeIds }) {
      const wrapRef = useRef(null);
      const inputRef = useRef(null);
      const listRef = useRef(null);
      const safeCustomers = Array.isArray(customers) ? customers : [];
      const dupSet = duplicateCustomerNames(safeCustomers);
      const [query, setQuery] = useState('');
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = inputId + '-listbox';
      const hintId = inputId + '-hint';
      const selectedKeys = Array.isArray(value) ? value.filter(Boolean) : [];
      const hasExcludeIds = Array.isArray(excludeIds) && excludeIds.length > 0;
      const excludedIdSet = new Set(hasExcludeIds ? excludeIds.filter(Boolean) : []);
      const excludedNameSet = new Set((Array.isArray(excludeNames) ? excludeNames : []).filter(Boolean));
      const isExcludedItem = item => hasExcludeIds ? excludedIdSet.has(item.id) : excludedNameSet.has(item.name);
      const matchesSelectedKey = (item, key) => item.id === key || (item.customerId && item.customerId === key) || item.name === key;
      const isSelectedItem = item => selectedKeys.some(key => matchesSelectedKey(item, key));
      const candidates = safeCustomers.filter(item => item && item.name && !isExcludedItem(item));
      const available = candidates.filter(item => !isSelectedItem(item));
      const typed = query.trim();
      const matches = typed ? available.filter(item => searchMatches(typed, [item.name, item.customerId, item.phone, item.email, item.address, item.birthday])) : available;
      const activeId = open && active >= 0 && matches[active] ? inputId + '-option-' + active : undefined;

      useEffect(() => {
        if (!open) return undefined;
        function handleOutside(event) {
          if (wrapRef.current && wrapRef.current.contains(event.target)) return;
          setOpen(false);
          setActive(-1);
          setQuery('');
        }
        document.addEventListener('mousedown', handleOutside, true);
        return () => document.removeEventListener('mousedown', handleOutside, true);
      }, [open]);

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      function openList() {
        if (disabled) return;
        setOpen(true);
        setActive(-1);
      }

      function toggle(item) {
        if (!item) return;
        const exists = selectedKeys.some(key => matchesSelectedKey(item, key));
        const keyValue = item.id || item.name;
        const next = exists
          ? selectedKeys.filter(key => !matchesSelectedKey(item, key))
          : [...selectedKeys, keyValue];
        onChange(next);
        if (onClearError) onClearError();
        setQuery('');
        setActive(-1);
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      }

      function handleKeyDown(event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current < 0 ? 0 : (current + 1) % matches.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current <= 0 ? matches.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter') {
          if (!open) return;
          const picked = matches[active];
          if (picked) { event.preventDefault(); toggle(picked); }
          return;
        }
        if (event.key === 'Backspace' && !query && selectedKeys.length) {
          event.preventDefault();
          const lastKey = selectedKeys[selectedKeys.length - 1];
          const lastItem = safeCustomers.find(item => matchesSelectedKey(item, lastKey));
          if (lastItem) toggle(lastItem);
          else onChange(selectedKeys.slice(0, -1));
          return;
        }
        if (event.key === 'Escape') {
          if (!open) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          setActive(-1);
          setQuery('');
          return;
        }
        if (event.key === 'Tab' && open) {
          setOpen(false);
          setActive(-1);
          setQuery('');
        }
      }

      const described = describedBy ? hintId + ' ' + describedBy : hintId;
      return h('div', { className: 'lv-field lv-combobox lv-tag-multi lv-relation-field' + (open ? ' is-open' : ''), ref: wrapRef },
        h('label', { className: 'lv-field-label', htmlFor: inputId }, t('customers.relationLabel')),
        selectedKeys.length ? h('div', { className: 'lv-multi-tags' }, selectedKeys.map((key, index) => {
          const item = safeCustomers.find(candidate => matchesSelectedKey(candidate, key)) || null;
          const label = item ? customerOptionLabel(item, dupSet) : key;
          return h('span', { key: key + ':' + index, className: 'lv-tag-selected' },
            h('span', { className: 'lv-tag-selected-text', title: label }, label),
            h('button', {
              type: 'button', className: 'lv-tag-remove', 'aria-label': fill(t('customers.relationRemove'), { name: label }), title: fill(t('customers.relationRemove'), { name: label }),
              onMouseDown: (event) => event.preventDefault(),
              onClick: () => { if (item) toggle(item); else onChange(selectedKeys.filter((_, idx) => idx !== index)); },
            }, h(Icon, { name: 'close', size: 12 })));
        })) : null,
        h('div', { className: 'lv-combobox-control' },
          h('input', {
            id: inputId, ref: inputRef, className: 'lv-input lv-combobox-input', type: 'text', role: 'combobox',
            value: query, disabled, placeholder: t('customers.relationPlaceholder'), autoComplete: 'off', spellCheck: false,
            'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false',
            'aria-controls': open ? listboxId : undefined, 'aria-autocomplete': 'list',
            'aria-activedescendant': activeId, 'aria-invalid': invalid, 'aria-describedby': described,
            onFocus: openList,
            onClick: () => { if (!open) openList(); },
            onChange: (event) => { setQuery(event.target.value); setOpen(true); setActive(event.target.value.trim() ? 0 : -1); if (onClearError) onClearError(); },
            onKeyDown: handleKeyDown,
          }),
          h('span', { className: 'lv-combobox-chevron', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 14 }))),
        h('span', { className: 'lv-field-hint', id: hintId }, t('customers.relationHint')),
        open ? h('ul', { id: listboxId, role: 'listbox', 'aria-multiselectable': 'true', 'aria-label': t('customers.relationListAria'), className: 'lv-combobox-list', ref: listRef },
          matches.length
            ? matches.map((item, index) => {
                const meta = customerDisambigMeta(item);
                return h('li', {
                  key: item.id || item.name + ':' + index, id: inputId + '-option-' + index, role: 'option', 'aria-selected': 'false',
                  className: 'lv-combobox-option' + (index === active ? ' is-active' : ''),
                  onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index),
                  onClick: () => toggle(item),
                },
                  h('span', { className: 'lv-combobox-option-main' },
                    h('span', { className: 'lv-combobox-option-name' }, item.name),
                    meta ? h('span', { className: 'lv-combobox-option-meta' }, meta) : null),
                  h(Icon, { name: 'plus', size: 15, className: 'lv-combobox-option-check' }));
              })
            : h('li', { key: 'empty', className: 'lv-combobox-empty', role: 'option', 'aria-disabled': 'true' }, t('customers.relationNoMatches'))) : null);
    }

    function CaseCombobox({ cases, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError }) {
      const wrapRef = useRef(null);
      const inputRef = useRef(null);
      const listRef = useRef(null);
      const safeCases = (Array.isArray(cases) ? cases : []).slice().sort((a, b) => {
        const ca = String(customerName(a) || '');
        const cb = String(customerName(b) || '');
        return ca.localeCompare(cb, 'zh-Hant') || String(a.title || '').localeCompare(String(b.title || ''), 'zh-Hant');
      });
      const selectedCase = safeCases.find(item => item.id === value) || null;
      const labelFor = (item) => customerName(item) + '｜' + String(item.title || '');
      const [query, setQuery] = useState(selectedCase ? labelFor(selectedCase) : '');
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = inputId + '-listbox';
      const hintId = inputId + '-hint';
      const typed = query.trim();
      const matches = typed && (!selectedCase || typed !== labelFor(selectedCase))
        ? safeCases.filter(item => searchMatches(typed, [customerName(item), item.title, item.caseNumber]))
        : safeCases;
      const activeId = open && active >= 0 && matches[active] ? inputId + '-option-' + active : undefined;

      useEffect(() => {
        setQuery(selectedCase ? labelFor(selectedCase) : '');
      }, [value]);

      useEffect(() => {
        if (!open) return undefined;
        function handleOutside(event) {
          if (wrapRef.current && wrapRef.current.contains(event.target)) return;
          setOpen(false);
          setActive(-1);
          setQuery(selectedCase ? labelFor(selectedCase) : '');
        }
        document.addEventListener('mousedown', handleOutside, true);
        return () => document.removeEventListener('mousedown', handleOutside, true);
      }, [open, value, safeCases.length]);

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      function openList() {
        if (disabled || !safeCases.length) return;
        const index = safeCases.findIndex(item => item.id === value);
        setOpen(true);
        setActive(index >= 0 ? index : 0);
      }

      function selectCase(item) {
        setQuery(labelFor(item));
        setOpen(false);
        setActive(-1);
        onChange(item.id);
        if (onClearError) onClearError();
      }

      function handleKeyDown(event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current < 0 ? 0 : (current + 1) % matches.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (matches.length) setActive(current => current <= 0 ? matches.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter') {
          if (!open) return;
          event.preventDefault();
          if (matches[active]) selectCase(matches[active]);
          return;
        }
        if (event.key === 'Escape') {
          if (!open) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          setActive(-1);
          setQuery(selectedCase ? labelFor(selectedCase) : '');
          return;
        }
        if (event.key === 'Tab' && open) {
          setOpen(false);
          setActive(-1);
        }
      }

      const described = describedBy ? hintId + ' ' + describedBy : hintId;
      return h('div', { className: 'lv-field lv-combobox' + (open ? ' is-open' : ''), ref: wrapRef },
        h('label', { className: 'lv-field-label', htmlFor: inputId }, t('event.caseLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
        h('div', { className: 'lv-combobox-control' },
          h('input', {
            id: inputId, ref: inputRef, className: 'lv-input lv-combobox-input', type: 'text', role: 'combobox',
            value: query, disabled, placeholder: t('event.casePlaceholder'), autoComplete: 'off', spellCheck: false,
            'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false',
            'aria-controls': open ? listboxId : undefined, 'aria-autocomplete': 'list',
            'aria-activedescendant': activeId, 'aria-required': 'true', 'aria-invalid': invalid, 'aria-describedby': described,
            onFocus: openList,
            onClick: () => { if (!open) openList(); if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select(); },
            onChange: (event) => {
              const nextQuery = event.target.value;
              setQuery(nextQuery);
              if (value) onChange('');
              setOpen(true);
              const text = nextQuery.trim();
              const nextList = text ? safeCases.filter(item => searchMatches(text, [customerName(item), item.title, item.caseNumber])) : safeCases;
              setActive(nextList.length ? 0 : -1);
              if (onClearError) onClearError();
            },
            onKeyDown: handleKeyDown,
          }),
          h('span', { className: 'lv-combobox-chevron', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 14 }))),
        h('span', { className: 'lv-field-hint', id: hintId }, selectedCase ? fill(t('event.caseDerived'), { customer: customerName(selectedCase) }) : t('event.caseHint')),
        open ? h('ul', { id: listboxId, role: 'listbox', 'aria-label': t('event.caseLabel'), className: 'lv-combobox-list', ref: listRef },
          matches.length
            ? matches.map((item, index) => h('li', {
                key: item.id, id: inputId + '-option-' + index, role: 'option',
                'aria-selected': item.id === value ? 'true' : 'false',
                className: 'lv-combobox-option' + (index === active ? ' is-active' : '') + (item.id === value ? ' is-selected' : ''),
                onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index),
                onClick: () => selectCase(item),
              },
                h('span', { className: 'lv-combobox-option-main' },
                  h('span', { className: 'lv-combobox-option-name' }, customerName(item) + '｜' + String(item.title || '')),
                  h('span', { className: 'lv-combobox-option-meta' }, [item.status, item.caseNumber].filter(Boolean).join(' · ') || t('event.caseMeta'))),
                item.id === value ? h(Icon, { name: 'check', size: 15, className: 'lv-combobox-option-check' }) : null))
            : h('li', { key: 'empty', className: 'lv-combobox-empty', role: 'option', 'aria-disabled': 'true' }, t('event.caseNoMatches'))) : null);
    }
    function TagCombobox({ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag }) {
      const wrapRef = useRef(null);
      const inputRef = useRef(null);
      const listRef = useRef(null);
      const [query, setQuery] = useState(value || '');
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = inputId + '-listbox';
      const hintId = inputId + '-hint';
      const typed = query.trim().replace(/\s+/g, ' ');
      const needle = normalizeSearchText(typed);
      const safeTags = Array.isArray(tags) ? tags : [];
      const matches = needle ? safeTags.filter(tag => normalizeSearchText(tag).includes(needle)) : safeTags;
      const exact = matches.some(tag => tag === typed);
      const options = matches.map(tag => ({ kind: 'tag', value: tag }));
      if (typed && !exact) options.push({ kind: 'create', value: typed });
      const del = useTagDelete(onDeleteTag, t, (tag) => {
        if ((value || '') === tag) onChange('');
        if (query.trim().replace(/\s+/g, ' ') === tag) setQuery('');
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      });
      const activeId = open && !del.target && active >= 0 && options[active] ? inputId + '-option-' + active : undefined;

      useEffect(() => {
        setQuery(value || '');
      }, [value]);

      function cancelDelete() {
        del.cancel();
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      }

      function openList() {
        if (disabled) return;
        if (del.ref.current) del.cancel();
        setOpen(true);
        setActive(-1);
      }

      function selectTag(nextTag) {
        setQuery(nextTag);
        setOpen(false);
        setActive(-1);
        onChange(nextTag);
        if (onClearError) onClearError();
      }

      function commitTyped() {
        setOpen(false);
        setActive(-1);
        const clean = typed;
        if (query !== clean) setQuery(clean);
        if (clean !== (value || '')) onChange(clean);
      }

      function handleBlur() {
        if (del.ref.current) return;
        commitTyped();
      }

      function handleFocus() {
        if (disabled) return;
        openList();
        if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select();
      }

      function handleChange(event) {
        const nextQuery = event.target.value;
        setQuery(nextQuery);
        onChange(nextQuery);
        setOpen(true);
        setActive(-1);
        if (onClearError) onClearError();
      }

      function handleKeyDown(event) {
        if (del.target) {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancelDelete(); }
          return;
        }
        if (event.key === 'Delete' && open && active >= 0 && options[active] && options[active].kind === 'tag' && onDeleteTag) {
          event.preventDefault();
          del.begin(options[active].value);
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (options.length) setActive(current => current < 0 ? 0 : (current + 1) % options.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (options.length) setActive(current => current <= 0 ? options.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter') {
          if (!open) return;
          if (active >= 0 && options[active]) {
            event.preventDefault();
            selectTag(options[active].value);
          } else if (typed) {
            event.preventDefault();
            selectTag(typed);
          } else {
            setOpen(false);
            setActive(-1);
          }
          return;
        }
        if (event.key === 'Escape') {
          if (!open) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          setActive(-1);
          return;
        }
        if (event.key === 'Tab' && open) {
          setOpen(false);
          setActive(-1);
        }
      }

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      const described = describedBy ? hintId + ' ' + describedBy : hintId;
      return h('div', { className: 'lv-field lv-combobox' + (open ? ' is-open' : ''), ref: wrapRef },
        h('label', { className: 'lv-field-label', htmlFor: inputId }, t('tags.label')),
        h('div', { className: 'lv-combobox-control' },
          h('input', {
            id: inputId, ref: inputRef, className: 'lv-input lv-combobox-input', type: 'text', role: 'combobox',
            value: query, disabled, placeholder: t('tags.placeholder'), autoComplete: 'off', spellCheck: false, maxLength: 40,
            'aria-haspopup': 'listbox', 'aria-expanded': open && !del.target ? 'true' : 'false',
            'aria-controls': open && !del.target ? listboxId : undefined, 'aria-autocomplete': 'list',
            'aria-activedescendant': activeId, 'aria-invalid': invalid, 'aria-describedby': described,
            onFocus: handleFocus,
            onClick: () => {
              if (!open) openList();
              if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select();
            },
            onBlur: handleBlur,
            onChange: handleChange, onKeyDown: handleKeyDown,
          }),
          h('span', { className: 'lv-combobox-chevron', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 14 }))),
        h('span', { className: 'lv-field-hint', id: hintId }, t('tags.hint')),
        open ? (del.target
          ? h('div', { className: 'lv-combobox-list lv-tag-confirm-panel' }, h(TagDeleteConfirm, { tag: del.target, t, busy: del.busy, error: del.error, onCancel: cancelDelete, onConfirm: del.confirm, idPrefix: inputId }))
          : h('ul', { id: listboxId, role: 'listbox', className: 'lv-combobox-list', 'aria-label': t('tags.listAria'), ref: listRef },
          options.length
            ? options.map((option, index) => {
                if (option.kind === 'create') {
                  return h('li', {
                    key: 'create', id: inputId + '-option-' + index, role: 'option', 'aria-selected': 'false',
                    className: 'lv-combobox-option is-create' + (index === active ? ' is-active' : ''),
                    onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index),
                    onClick: () => selectTag(option.value),
                  },
                    h('span', { className: 'lv-combobox-option-main' },
                      h('span', { className: 'lv-combobox-option-name' }, fill(t('tags.create'), { tag: option.value })),
                      h('span', { className: 'lv-combobox-option-meta' }, t('tags.createHint'))),
                    h(Icon, { name: 'plus', size: 15, className: 'lv-combobox-option-check' }));
                }
                return h('li', {
                  key: option.value, id: inputId + '-option-' + index, role: 'option',
                  'aria-selected': option.value === value ? 'true' : 'false',
                  className: 'lv-combobox-option' + (index === active ? ' is-active' : '') + (option.value === value ? ' is-selected' : ''),
                  onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index),
                  onClick: () => selectTag(option.value),
                },
                  h('span', { className: 'lv-combobox-option-main' },
                    h('span', { className: 'lv-combobox-option-name' }, option.value)),
                  h('span', { className: 'lv-combobox-option-side' },
                    option.value === value ? h(Icon, { name: 'check', size: 15, className: 'lv-combobox-option-check' }) : null,
                    onDeleteTag ? h('button', {
                      type: 'button', tabIndex: -1, className: 'lv-combobox-option-delete',
                      'aria-label': fill(t('tags.deleteAction'), { tag: option.value }), title: fill(t('tags.deleteAction'), { tag: option.value }),
                      onMouseDown: (event) => { event.preventDefault(); event.stopPropagation(); },
                      onClick: (event) => { event.preventDefault(); event.stopPropagation(); del.begin(option.value); },
                    }, h(Icon, { name: 'trash', size: 14 })) : null));
              })
            : h('li', { key: 'empty', className: 'lv-combobox-empty', role: 'option', 'aria-disabled': 'true' }, t('tags.empty')))) : null);
    }

    function TagMultiCombobox({ tags, value, onChange, t, invalid, describedBy, disabled, inputId, onClearError, onDeleteTag }) {
      const wrapRef = useRef(null);
      const inputRef = useRef(null);
      const listRef = useRef(null);
      const [query, setQuery] = useState('');
      const [open, setOpen] = useState(false);
      const [active, setActive] = useState(-1);
      const listboxId = inputId + '-listbox';
      const hintId = inputId + '-hint';
      const selected = Array.isArray(value) ? value.filter(Boolean) : [];
      const typed = query.trim().replace(/\s+/g, ' ');
      const needle = normalizeSearchText(typed);
      const existingTags = Array.isArray(tags) ? tags : [];
      const allTags = Array.from(new Set([...existingTags, ...selected])).filter(Boolean);
      const selectedSet = new Set(selected);
      const unselected = allTags.filter(tag => !selectedSet.has(tag));
      const matching = needle ? unselected.filter(tag => normalizeSearchText(tag).includes(needle)) : unselected;
      const options = [
        ...selected.map(tag => ({ kind: 'selected', value: tag })),
        ...matching.map(tag => ({ kind: 'tag', value: tag })),
      ];
      if (typed && !allTags.includes(typed)) options.push({ kind: 'create', value: typed });
      const del = useTagDelete(onDeleteTag, t, (tag) => {
        const next = selected.filter(item => item !== tag);
        if (next.length !== selected.length) setSelected(next);
        if (query.trim().replace(/\s+/g, ' ') === tag) setQuery('');
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      });
      const activeId = open && !del.target && active >= 0 && options[active] ? inputId + '-option-' + active : undefined;

      useEffect(() => {
        if (!open || active < 0 || !listRef.current) return;
        const node = listRef.current.children[active];
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, active]);

      function cancelDelete() {
        del.cancel();
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      }

      function openList() {
        if (disabled) return;
        if (del.ref.current) del.cancel();
        setOpen(true);
        setActive(-1);
      }

      function setSelected(next) {
        onChange(next);
        if (onClearError) onClearError();
      }

      function addTag(rawTag) {
        const clean = String(rawTag || '').trim().replace(/\s+/g, ' ');
        if (!clean || selected.includes(clean)) return;
        setSelected([...selected, clean]);
      }

      function removeTag(tag) {
        setSelected(selected.filter(item => item !== tag));
      }

      function chooseOption(option) {
        if (option.kind === 'selected') removeTag(option.value);
        else addTag(option.value);
        setQuery('');
        setOpen(true);
        setActive(-1);
        if (inputRef.current && typeof inputRef.current.focus === 'function') inputRef.current.focus();
      }

      function handleFocus() {
        if (disabled) return;
        openList();
        if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select();
      }

      function handleChange(event) {
        setQuery(event.target.value);
        setOpen(true);
        setActive(-1);
        if (onClearError) onClearError();
      }

      function handleKeyDown(event) {
        if (del.target) {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancelDelete(); }
          return;
        }
        if (event.key === 'Delete' && open && active >= 0 && options[active] && options[active].kind !== 'create' && existingTags.includes(options[active].value) && onDeleteTag) {
          event.preventDefault();
          del.begin(options[active].value);
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (options.length) setActive(current => current < 0 ? 0 : (current + 1) % options.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (!open) { openList(); return; }
          if (options.length) setActive(current => current <= 0 ? options.length - 1 : current - 1);
          return;
        }
        if (event.key === 'Enter') {
          if (!open) return;
          if (active >= 0 && options[active]) {
            event.preventDefault();
            chooseOption(options[active]);
            return;
          }
          if (typed) {
            event.preventDefault();
            addTag(typed);
            setQuery('');
            setActive(-1);
            return;
          }
          setOpen(false);
          setActive(-1);
          return;
        }
        if (event.key === 'Backspace' && !query && selected.length) {
          event.preventDefault();
          removeTag(selected[selected.length - 1]);
          return;
        }
        if (event.key === 'Escape') {
          if (open) {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            setActive(-1);
            setQuery('');
          } else if (query) {
            event.preventDefault();
            event.stopPropagation();
            setQuery('');
          }
          return;
        }
        if (event.key === 'Tab' && open) {
          setOpen(false);
          setActive(-1);
        }
      }

      function handleBlur() {
        if (del.ref.current) return;
        setOpen(false);
        setActive(-1);
        if (typed && !selected.includes(typed)) addTag(typed);
        setQuery('');
      }

      const described = describedBy ? hintId + ' ' + describedBy : hintId;
      return h('div', { className: 'lv-field lv-combobox lv-tag-multi' + (open ? ' is-open' : ''), ref: wrapRef },
        h('label', { className: 'lv-field-label', htmlFor: inputId }, t('tags.label')),
        selected.length ? h('div', { className: 'lv-multi-tags' }, selected.map(tag => h('span', { key: tag, className: 'lv-tag-selected' },
          h('span', { className: 'lv-tag-selected-text', title: tag }, tag),
          h('button', {
            type: 'button', className: 'lv-tag-remove', 'aria-label': fill(t('tags.remove'), { tag }), title: fill(t('tags.remove'), { tag }),
            onMouseDown: (event) => event.preventDefault(), onClick: () => removeTag(tag),
          }, h(Icon, { name: 'close', size: 12 }))))) : null,
        h('div', { className: 'lv-combobox-control' },
          h('input', {
            id: inputId, ref: inputRef, className: 'lv-input lv-combobox-input', type: 'text', role: 'combobox',
            value: query, disabled, placeholder: t('tags.multiPlaceholder'), autoComplete: 'off', spellCheck: false, maxLength: 40,
            'aria-haspopup': 'listbox', 'aria-expanded': open && !del.target ? 'true' : 'false',
            'aria-controls': open && !del.target ? listboxId : undefined, 'aria-autocomplete': 'list',
            'aria-activedescendant': activeId, 'aria-invalid': invalid, 'aria-describedby': described,
            onFocus: handleFocus,
            onClick: () => { if (!open) openList(); if (inputRef.current && typeof inputRef.current.select === 'function') inputRef.current.select(); },
            onBlur: handleBlur, onChange: handleChange, onKeyDown: handleKeyDown,
          }),
          h('span', { className: 'lv-combobox-chevron', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 14 }))),
        h('span', { className: 'lv-field-hint', id: hintId }, t('tags.multiHint')),
        open ? (del.target
          ? h('div', { className: 'lv-combobox-list lv-tag-confirm-panel' }, h(TagDeleteConfirm, { tag: del.target, t, busy: del.busy, error: del.error, onCancel: cancelDelete, onConfirm: del.confirm, idPrefix: inputId }))
          : h('ul', { id: listboxId, role: 'listbox', className: 'lv-combobox-list', 'aria-label': t('tags.listAria'), ref: listRef },
          options.length
            ? options.map((option, index) => {
                const isSelected = option.kind === 'selected';
                const isCreate = option.kind === 'create';
                return h('li', {
                  key: (isCreate ? 'create:' : 'tag:') + option.value, id: inputId + '-option-' + index, role: 'option',
                  'aria-selected': isSelected ? 'true' : 'false',
                  className: 'lv-combobox-option' + (isCreate ? ' is-create' : '') + (index === active ? ' is-active' : '') + (isSelected ? ' is-selected' : ''),
                  onMouseDown: (event) => event.preventDefault(), onMouseEnter: () => setActive(index),
                  onClick: () => chooseOption(option),
                },
                  h('span', { className: 'lv-combobox-option-main' },
                    h('span', { className: 'lv-combobox-option-name' }, isCreate ? fill(t('tags.create'), { tag: option.value }) : option.value),
                    isCreate ? h('span', { className: 'lv-combobox-option-meta' }, t('tags.createHint')) : null),
                  h('span', { className: 'lv-combobox-option-side' },
                    h(Icon, { name: isSelected ? 'check' : 'plus', size: 15, className: 'lv-combobox-option-check' }),
                    !isCreate && onDeleteTag && existingTags.includes(option.value) ? h('button', {
                      type: 'button', tabIndex: -1, className: 'lv-combobox-option-delete',
                      'aria-label': fill(t('tags.deleteAction'), { tag: option.value }), title: fill(t('tags.deleteAction'), { tag: option.value }),
                      onMouseDown: (event) => { event.preventDefault(); event.stopPropagation(); },
                      onClick: (event) => { event.preventDefault(); event.stopPropagation(); del.begin(option.value); },
                    }, h(Icon, { name: 'trash', size: 14 })) : null));
              })
            : h('li', { key: 'empty', className: 'lv-combobox-empty', role: 'option', 'aria-disabled': 'true' }, t('tags.empty')))) : null);
    }

    function AddEventDialog({ customers, cases, t, lang, initial, onClose, onSave, embedded, guardRef, focusRootRef, onTimePreview, timeSync }) {
      const panelRef = useRef(null);
      const initialDate = initial && initial.date ? initial.date : '';
      const initialAllDay = initial && initial.allDay !== undefined ? Boolean(initial.allDay) : true;
      const initialStart = timeSelectValue(initial && initial.startTime ? initial.startTime : '09:00');
      const initialEnd = timeSelectValue(initial && initial.endTime ? initial.endTime : timeAfterOneHour(initialStart));
      const [binding, setBinding] = useState('self');
      const [customerId, setCustomerId] = useState('');
      const [caseId, setCaseId] = useState('');
      const [title, setTitle] = useState('');
      const [date, setDate] = useState(initialDate);
      const [allDay, setAllDay] = useState(initialAllDay);
      const [startTime, setStartTime] = useState(initialStart);
      const [endTime, setEndTime] = useState(initialEnd);
      const [note, setNote] = useState('');
      const [syncToCustomer, setSyncToCustomer] = useState(true);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const repeatDraft = useRepeatFields({ repeat: false, repeatMode: 'daily', date: initialDate });
      const safeCustomers = Array.isArray(customers) ? customers : [];
      const safeCases = Array.isArray(cases) ? cases : [];
      const dirty = binding !== 'self' || Boolean(customerId) || Boolean(caseId) || Boolean(title) || date !== initialDate
        || allDay !== initialAllDay || startTime !== initialStart || endTime !== initialEnd || Boolean(note)
        || (binding === 'self' && repeatDraft.dirty);
      const guard = useDirtyClose(dirty);
      if (guardRef) guardRef.current = guard;
      useDialogLifecycle(focusRootRef || panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)), true, !embedded);
      useEffect(() => { if (onTimePreview) onTimePreview({ date, allDay, startTime, endTime }); }, [date, allDay, startTime, endTime, onTimePreview]);
      useEffect(() => {
        if (!timeSync || !timeSync.startTime) return;
        setStartTime(timeSelectValue(timeSync.startTime));
        setEndTime(timeSelectValue(timeSync.endTime || timeAfterOneHour(timeSync.startTime)));
        setError('');
        setErrorField('');
      }, [timeSync && timeSync.nonce]);
      const errorId = 'lv-event-error';
      const clearError = () => { if (error) { setError(''); setErrorField(''); } };
      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField]);

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim().replace(/\s+/g, ' ');
        const customer = safeCustomers.find(item => item.id === customerId) || null;
        const pickedCase = safeCases.find(item => item.id === caseId) || null;
        if (binding === 'customer' && !customer) { setError(t('event.errorCustomer')); setErrorField('customer'); return; }
        if (binding === 'case' && !pickedCase) { setError(t('event.errorCase')); setErrorField('case'); return; }
        if (!cleanTitle) { setError(t('event.errorTitle')); setErrorField('title'); return; }
        if (!date || !isValidDate(date)) { setError(t('event.errorDate')); setErrorField('date'); return; }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); setErrorField('time'); return; }
        if (binding === 'self') {
          const repeatError = validateRepeatDraft(repeatDraft, t);
          if (repeatError) { setError(repeatError.message); setErrorField(repeatError.field); return; }
        }
        setBusy(true);
        setError('');
        setErrorField('');
        let result;
        try {
          result = await onSave({
            binding, customerId: customer ? customer.id : '', customerName: customer ? customer.name : '',
            caseId: pickedCase ? pickedCase.id : '', title: cleanTitle, date, allDay,
            startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime, note,
            ...(binding === 'self' ? repeatPayloadFromDraft(repeatDraft) : {}),
            ...(binding === 'case' ? { syncToCustomer: syncToCustomer !== false } : {}),
          });
        } catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) { onClose(); return; }
        setError(result && result.error ? result.error : t('error.unknown'));
      }

      const bindingCard = (value, label, desc, iconName) => h('label', { className: 'lv-binding-card' + (binding === value ? ' is-selected' : '') },
        h('input', { type: 'radio', name: 'lv-event-binding', value, checked: binding === value, 'data-autofocus': value === 'self' ? 'true' : undefined, onChange: () => { setBinding(value); clearError(); } }),
        h('span', { className: 'lv-binding-icon', 'aria-hidden': 'true' }, h(Icon, { name: iconName, size: 16 })),
        h('span', { className: 'lv-binding-copy' }, h('span', { className: 'lv-binding-name' }, label), h('span', { className: 'lv-binding-desc' }, desc)));
      const selectedCase = safeCases.find(item => item.id === caseId) || null;
      const selectedCustomer = safeCustomers.find(item => item.id === customerId) || null;
      const fields = h('div', { className: 'lv-form-stack' },
        h('fieldset', { className: 'lv-binding-fieldset' },
          h('legend', { className: 'lv-field-label' }, t('event.bindingLabel')),
          h('div', { className: 'lv-binding-options' },
            bindingCard('self', t('event.bindingSelf'), t('event.bindingSelfDesc'), 'user'),
            bindingCard('customer', t('event.bindingCustomer'), t('event.bindingCustomerDesc'), 'users'),
            bindingCard('case', t('event.bindingCase'), t('event.bindingCaseDesc'), 'briefcase'))),
        binding === 'customer' ? h(CustomerCombobox, {
          customers: safeCustomers,
          value: selectedCustomer ? selectedCustomer.name : '',
          valueId: selectedCustomer ? selectedCustomer.id : '',
          onChange: (nextName) => { if (!nextName) setCustomerId(''); },
          onSelectCustomer: (item) => { setCustomerId(item ? item.id : ''); },
          t, onClearError: clearError,
          inputId: 'lv-add-event-customer', invalid: errorField === 'customer' ? 'true' : undefined,
          describedBy: errorField === 'customer' ? errorId : undefined,
        }) : null,
        binding === 'case' ? h('div', { className: 'lv-form-stack' },
          h(CaseCombobox, {
            cases: safeCases.filter(item => !isClosed(item)), value: caseId, onChange: setCaseId, t, onClearError: clearError,
            inputId: 'lv-add-event-case', invalid: errorField === 'case' ? 'true' : undefined,
            describedBy: errorField === 'case' ? errorId : undefined,
          }),
          selectedCase ? h('p', { className: 'lv-event-derived', role: 'status' }, h(Icon, { name: 'user', size: 13 }), fill(t('event.caseCustomer'), { customer: customerName(selectedCase) })) : null) : null,
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('event.titleLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            id: 'lv-event-title', className: 'lv-input', type: 'text', value: title, maxLength: 160,
            placeholder: t('event.titlePlaceholder'), autoComplete: 'off', 'aria-required': 'true',
            'aria-invalid': errorField === 'title' ? 'true' : undefined, 'aria-describedby': errorField === 'title' ? errorId : undefined,
            onChange: (event) => { setTitle(event.target.value); clearError(); },
          }),
          h('span', { className: 'lv-field-hint' }, t('event.titleHint'))),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            id: 'lv-event-date', className: 'lv-input', type: 'date', value: date, lang,
            'aria-required': 'true', 'aria-invalid': errorField === 'date' ? 'true' : undefined,
            onChange: (event) => { setDate(event.target.value); clearError(); },
          })),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => { setAllDay(event.target.checked); clearError(); } }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); setEndTime(timeAfterOneHour(value)); clearError(); }, label: t('dialog.startTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); clearError(); }, label: t('dialog.endTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined }))) : null),
        binding === 'self' ? h(RepeatFields, { draft: repeatDraft, t, lang, errorField, errorId, clearError }) : null,
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('event.noteLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: note, maxLength: 2000, placeholder: t('event.notePlaceholder'), onChange: (event) => { setNote(event.target.value); clearError(); } })),
        binding === 'case' ? h('label', { className: 'lv-check-field lv-sync-check' },
          h('input', { type: 'checkbox', checked: syncToCustomer, onChange: (event) => { setSyncToCustomer(event.target.checked); clearError(); } }),
          h('span', null, t('event.syncToCustomer'))) : null);
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => guard.request(onClose) }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy ? 'true' : undefined },
          busy ? t('event.saving') : t('event.submit'), busy ? null : h(Icon, { name: 'plus', size: 16 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        h('p', { className: 'lv-source-note' }, t('event.sourceNote')),
        actions);
      if (embedded) {
        return h('div', { className: 'lv-day-panel-form', ref: panelRef, tabIndex: -1, 'data-panel': 'event' },
          guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
          form);
      }
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog' + (allDay ? ' lv-event-dialog--all-day' : ' lv-event-dialog--timed'), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-event-dialog-title', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) }, h(Icon, { name: 'close', size: 18 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'plus', size: 14 }), t('picker.addEvent')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-event-dialog-title' }, t('event.title')),
            h('p', { className: 'lv-dialog-desc' }, t('event.desc'))),
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            form)));
    }

    function SelfEventDialog({ event, t, lang, onClose, onSave, onDelete }) {
      const panelRef = useRef(null);
      const initialAllDay = event.allDay !== false;
      const initialStart = timeSelectValue(event.startTime || '09:00');
      const initialEnd = timeSelectValue(event.endTime || timeAfterOneHour(initialStart));
      const [title, setTitle] = useState(event.title || '');
      const [date, setDate] = useState(event.date || '');
      const [allDay, setAllDay] = useState(initialAllDay);
      const [startTime, setStartTime] = useState(initialStart);
      const [endTime, setEndTime] = useState(initialEnd);
      const [note, setNote] = useState(event.note || '');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const [confirmDelete, setConfirmDelete] = useState(false);
      const [deleting, setDeleting] = useState(false);
      const [deleteError, setDeleteError] = useState('');
      const repeatDraft = useRepeatFields(event);
      const dirty = title !== (event.title || '') || date !== (event.date || '') || allDay !== initialAllDay
        || startTime !== initialStart || endTime !== initialEnd || note !== (event.note || '') || repeatDraft.dirty;
      const guard = useDirtyClose(dirty);
      useDialogLifecycle(panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)));
      const errorId = 'lv-self-event-error';
      const clearError = () => { if (error) { setError(''); setErrorField(''); } };
      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField]);

      async function submit(e) {
        e.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim().replace(/\s+/g, ' ');
        if (!cleanTitle) { setError(t('event.errorTitle')); setErrorField('title'); return; }
        if (!date || !isValidDate(date)) { setError(t('event.errorDate')); setErrorField('date'); return; }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); setErrorField('time'); return; }
        const repeatError = validateRepeatDraft(repeatDraft, t);
        if (repeatError) { setError(repeatError.message); setErrorField(repeatError.field); return; }
        setBusy(true);
        setError('');
        setErrorField('');
        let result;
        const payload = { id: event.id, title: cleanTitle, date, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime, note, ...repeatPayloadFromDraft(repeatDraft) };
        try { result = await onSave(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) { onClose(); return; }
        setError(result && result.error ? result.error : t('error.unknown'));
      }

      async function submitDelete() {
        if (deleting) return;
        setDeleting(true);
        setDeleteError('');
        let result;
        try { result = await onDelete(event.id); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeleting(false);
        if (result && result.ok) { onClose(); return; }
        setDeleteError(fill(t('event.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
      }

      const fields = h('div', { className: 'lv-form-stack' },
        h('p', { className: 'lv-self-event-note' }, h(Icon, { name: 'user', size: 14 }), t('event.selfSourceNote')),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('event.titleLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            id: 'lv-self-event-title', className: 'lv-input', type: 'text', value: title, maxLength: 160,
            placeholder: t('event.titlePlaceholder'), autoComplete: 'off', 'aria-required': 'true',
            'aria-invalid': errorField === 'title' ? 'true' : undefined, 'aria-describedby': errorField === 'title' ? errorId : undefined,
            onChange: (e) => { setTitle(e.target.value); clearError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            id: 'lv-self-event-date', className: 'lv-input', type: 'date', value: date, lang,
            'aria-required': 'true', 'aria-invalid': errorField === 'date' ? 'true' : undefined,
            onChange: (e) => { setDate(e.target.value); clearError(); },
          })),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (e) => { setAllDay(e.target.checked); clearError(); } }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); setEndTime(timeAfterOneHour(value)); clearError(); }, label: t('dialog.startTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); clearError(); }, label: t('dialog.endTime'), t, invalid: errorField === 'time', describedBy: errorField === 'time' ? errorId : undefined }))) : null),
        h(RepeatFields, { draft: repeatDraft, t, lang, errorField, errorId, clearError }),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('event.noteLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: note, maxLength: 2000, placeholder: t('event.notePlaceholder'), onChange: (e) => { setNote(e.target.value); clearError(); } })));
      const deleteBlock = confirmDelete ? h('div', { className: 'lv-inline-confirm' },
        h('p', null, (event.repeat || repeatDraft.repeat) ? t('event.confirmDeleteSeries') : t('event.confirmDelete')),
        h('div', { className: 'lv-inline-confirm-actions' },
          h('button', { type: 'button', className: 'lv-btn-secondary', disabled: deleting, onClick: () => { setConfirmDelete(false); setDeleteError(''); } }, t('dialog.cancel')),
          h('button', { type: 'button', className: 'lv-btn-danger', disabled: deleting, 'aria-busy': deleting ? 'true' : undefined, onClick: submitDelete }, deleting ? t('menu.deleting') : t('menu.confirmDelete')))) : null;
      const actions = h('div', { className: 'lv-form-actions lv-form-actions--split' },
        confirmDelete ? null : h('button', { type: 'button', className: 'lv-btn-secondary lv-danger-text-btn', onClick: () => { setConfirmDelete(true); setDeleteError(''); } }, h(Icon, { name: 'trash', size: 15 }), t('event.delete')),
        h('span', { className: 'lv-form-action-spacer' }),
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => guard.request(onClose) }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy || confirmDelete, 'aria-busy': busy ? 'true' : undefined }, busy ? t('event.saving') : t('event.save')));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        deleteBlock,
        deleteError ? h('p', { className: 'lv-form-error', role: 'alert' }, deleteError) : null,
        actions);
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-self-event-dialog-title', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) }, h(Icon, { name: 'close', size: 18 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'user', size: 14 }), t('event.selfName')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-self-event-dialog-title' }, t('event.editTitle')),
            h('p', { className: 'lv-dialog-desc' }, t('event.editDesc'))),
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            form)));
    }
    function NewCaseDialog({ customers, tagOptions, t, lang, today, onClose, onSave, onBack, onGoCustomers, onDeleteTag }) {
      const panelRef = useRef(null);
      const safeCustomers = Array.isArray(customers) ? customers : [];
      const initialCustomerId = safeCustomers.length ? safeCustomers[0].id : '';
      const [customerFileId, setCustomerFileId] = useState(initialCustomerId);
      const [caseNumber, setCaseNumber] = useState('');
      const [tag, setTag] = useState('');
      const [title, setTitle] = useState('');
      const [next, setNext] = useState('');
      const [note, setNote] = useState('');
      const [due, setDue] = useState(today);
      const [allDay, setAllDay] = useState(true);
      const [startTime, setStartTime] = useState('09:00');
      const [endTime, setEndTime] = useState('10:00');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const selectedCustomer = safeCustomers.find(item => item.id === customerFileId) || null;
      const dirty = customerFileId !== initialCustomerId || caseNumber !== '' || tag !== '' || title !== '' || next !== '' || note !== '' || due !== today || !allDay || startTime !== '09:00' || endTime !== '10:00';
      const guard = useDirtyClose(dirty);
      useDialogLifecycle(panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)));
      const errorId = 'lv-new-case-error';
      const invalid = (field) => errorField === field ? 'true' : undefined;
      const described = (field) => errorField === field ? errorId : undefined;
      const clearError = () => { if (error) { setError(''); setErrorField(''); } };
      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="' + errorId + '"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField, errorId]);

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim();
        const cleanCaseNumber = caseNumber.trim().replace(/\s+/g, ' ');
        const cleanTag = tag.trim().replace(/\s+/g, ' ');
        const cleanNext = next.trim();
        const chosenCustomer = safeCustomers.find(item => item.id === customerFileId) || null;
        if (!safeCustomers.length || !chosenCustomer || !chosenCustomer.name) { setError(t('cases.errorCustomer')); setErrorField('customer'); return; }
        if (!cleanTitle) { setError(t('cases.errorTitle')); setErrorField('title'); return; }
        if (!cleanNext) { setError(t('cases.errorNext')); setErrorField('next'); return; }
        if (!due || !isValidDate(due)) { setError(t('cases.errorDate')); setErrorField('due'); return; }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); setErrorField('time'); return; }
        setBusy(true);
        setError('');
        setErrorField('');
        let result;
        try { result = await onSave({ customer: chosenCustomer.name, customerId: chosenCustomer.customerId || '', customerFileId: chosenCustomer.id, caseNumber: cleanCaseNumber, tag: cleanTag, title: cleanTitle, next: cleanNext, note, due, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) {
          setError(fill(t('cases.error'), { message: result && result.error ? result.error : t('error.unknown') }));
          if (result && (result.code === 'case-number-exists' || result.code === 'case-number-too-long')) setErrorField('caseNumber');
          else if (result && result.code === 'tag-too-long') setErrorField('tag');
          else if (result && (result.code === 'customer-not-found' || result.code === 'customer-required' || result.code === 'customer-ambiguous')) setErrorField('customer');
        }
      }

      const fields = h('div', { className: 'lv-form-stack' },
        !safeCustomers.length ? h('div', { className: 'lv-form-warning' },
          h(Icon, { name: 'alert', size: 16, strokeWidth: 2 }),
          h('span', null, t('cases.noCustomersHint'), ' ',
            onGoCustomers ? h('button', { type: 'button', className: 'lv-form-link', onClick: () => guard.request(onGoCustomers) }, t('cases.goCustomers')) : null)) : null,
        h(CustomerCombobox, {
          customers: safeCustomers,
          value: selectedCustomer ? selectedCustomer.name : '',
          valueId: customerFileId,
          onChange: (nextName) => { if (!nextName) setCustomerFileId(''); },
          onSelectCustomer: (item) => { setCustomerFileId(item ? item.id : ''); },
          onClearError: clearError,
          t, disabled: !safeCustomers.length, invalid: invalid('customer'), describedBy: described('customer'),
          inputId: 'lv-new-case-customer',
        }),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.titleLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            className: 'lv-input', type: 'text', value: title, maxLength: 160, placeholder: t('cases.titlePlaceholder'),
            'data-autofocus': 'true', autoComplete: 'off', 'aria-required': 'true',
            'aria-invalid': invalid('title'), 'aria-describedby': described('title'),
            onChange: (event) => { setTitle(event.target.value); clearError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.caseNumberLabel')),
          h('input', {
            className: 'lv-input', type: 'text', value: caseNumber, maxLength: 60, placeholder: t('cases.caseNumberPlaceholder'),
            autoComplete: 'off', spellCheck: false,
            'aria-invalid': invalid('caseNumber'), 'aria-describedby': described('caseNumber'),
            onChange: (event) => { setCaseNumber(event.target.value); clearError(); },
          }),
          h('span', { className: 'lv-field-hint' }, t('cases.caseNumberHint'))),
        h(TagCombobox, {
          tags: tagOptions || [], value: tag, onChange: setTag, t,
          invalid: invalid('tag'), describedBy: described('tag'), inputId: 'lv-new-case-tag', onClearError: clearError, onDeleteTag,
        }),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.nextLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            className: 'lv-input', type: 'text', value: next, maxLength: 160, placeholder: t('dialog.nextPlaceholder'),
            autoComplete: 'off', 'aria-required': 'true', 'aria-invalid': invalid('next'), 'aria-describedby': described('next'),
            onChange: (event) => { setNext(event.target.value); clearError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.eventNoteLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: note, maxLength: 2000, placeholder: t('dialog.notePlaceholder'), onChange: (event) => setNote(event.target.value) })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            className: 'lv-input', type: 'date', value: due, lang, 'aria-required': 'true',
            'aria-invalid': invalid('due'), 'aria-describedby': described('due'),
            onChange: (event) => { setDue(event.target.value); clearError(); },
          })),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => { setAllDay(event.target.checked); clearError(); } }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); setEndTime(timeAfterOneHour(value)); clearError(); }, label: t('dialog.startTime'), t, invalid: errorField === 'time', describedBy: described('time') })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); clearError(); }, label: t('dialog.endTime'), t, invalid: errorField === 'time', describedBy: described('time') }))) : null));
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => guard.request(onClose) }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy || !customers.length, 'aria-busy': busy ? 'true' : undefined },
          busy ? t('cases.creating') : t('cases.create'),
          busy ? null : h(Icon, { name: 'plus', size: 16 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        actions);
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-new-case-title', 'aria-describedby': 'lv-new-case-desc', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) },
            h(Icon, { name: 'close', size: 18 })),
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: () => guard.request(onBack) },
            h(Icon, { name: 'chevronLeft', size: 16 }), t('dialog.back')) : null,
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'plus', size: 14 }), t('cases.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-new-case-title' }, t('cases.createTitle')),
            h('p', { className: 'lv-dialog-desc', id: 'lv-new-case-desc' }, t('cases.createHint'))),
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            form)));
    }

    function EditCaseDialog({ item, customers, tagOptions, t, lang, onClose, onSave, onDeleteTag }) {
      const panelRef = useRef(null);
      const safeCustomers = Array.isArray(customers) ? customers : [];
      const matchedCustomer = findCustomerForCase(safeCustomers, item);
      const initialCustomerId = matchedCustomer ? matchedCustomer.id : (safeCustomers.length ? safeCustomers[0].id : '');
      const initialTitle = item.title || '';
      const initialCaseNumber = item.caseNumber || '';
      const initialTag = item.tag || '';
      const [customerFileId, setCustomerFileId] = useState(initialCustomerId);
      const [title, setTitle] = useState(initialTitle);
      const [caseNumber, setCaseNumber] = useState(initialCaseNumber);
      const [tag, setTag] = useState(initialTag);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const selectedCustomer = safeCustomers.find(candidate => candidate.id === customerFileId) || null;
      const dirty = customerFileId !== initialCustomerId || title !== initialTitle || caseNumber !== initialCaseNumber || tag !== initialTag;
      const guard = useDirtyClose(dirty);
      useDialogLifecycle(panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)));
      const errorId = 'lv-edit-case-error';
      const invalid = (field) => errorField === field ? 'true' : undefined;
      const described = (field) => errorField === field ? errorId : undefined;
      const clearError = () => { if (error) { setError(''); setErrorField(''); } };
      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="' + errorId + '"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField, errorId]);
      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim().replace(/\s+/g, ' ');
        const cleanCaseNumber = caseNumber.trim().replace(/\s+/g, ' ');
        const cleanTag = tag.trim().replace(/\s+/g, ' ');
        const chosenCustomer = safeCustomers.find(candidate => candidate.id === customerFileId) || null;
        if (!safeCustomers.length || !chosenCustomer || !chosenCustomer.name) { setError(t('cases.errorCustomer')); setErrorField('customer'); return; }
        if (!cleanTitle) { setError(t('cases.errorTitle')); setErrorField('title'); return; }
        setBusy(true);
        setError('');
        setErrorField('');
        let result;
        try { result = await onSave({ id: item.id, customer: chosenCustomer.name, customerId: chosenCustomer.customerId || '', customerFileId: chosenCustomer.id, title: cleanTitle, caseNumber: cleanCaseNumber, tag: cleanTag }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) {
          const code = result && result.code;
          setError(fill(t('cases.errorUpdate'), { message: result && result.error ? result.error : t('error.unknown') }));
          if (code === 'case-number-exists' || code === 'case-number-too-long') setErrorField('caseNumber');
          else if (code === 'title-required' || code === 'title-too-long') setErrorField('title');
          else if (code === 'customer-not-found' || code === 'customer-required' || code === 'customer-ambiguous') setErrorField('customer');
          else if (code === 'tag-too-long') setErrorField('tag');
        }
      }
      const fields = h('div', { className: 'lv-form-stack' },
        !safeCustomers.length ? h('div', { className: 'lv-form-warning' },
          h(Icon, { name: 'alert', size: 16, strokeWidth: 2 }), h('span', null, t('cases.noCustomersHint'))) : null,
        h(CustomerCombobox, {
          customers: safeCustomers,
          value: selectedCustomer ? selectedCustomer.name : '',
          valueId: customerFileId,
          onChange: (nextName) => { if (!nextName) setCustomerFileId(''); },
          onSelectCustomer: (customerItem) => { setCustomerFileId(customerItem ? customerItem.id : ''); },
          onClearError: clearError,
          t, disabled: !safeCustomers.length, invalid: invalid('customer'), describedBy: described('customer'),
          inputId: 'lv-edit-case-customer',
        }),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.titleLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            className: 'lv-input', type: 'text', value: title, maxLength: 160, placeholder: t('cases.titlePlaceholder'),
            'data-autofocus': 'true', autoComplete: 'off', 'aria-required': 'true',
            'aria-invalid': invalid('title'), 'aria-describedby': described('title'),
            onChange: (event) => { setTitle(event.target.value); clearError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.caseNumberLabel')),
          h('input', {
            className: 'lv-input', type: 'text', value: caseNumber, maxLength: 60, placeholder: t('cases.caseNumberPlaceholder'),
            autoComplete: 'off', spellCheck: false,
            'aria-invalid': invalid('caseNumber'), 'aria-describedby': described('caseNumber'),
            onChange: (event) => { setCaseNumber(event.target.value); clearError(); },
          }),
          h('span', { className: 'lv-field-hint' }, t('cases.caseNumberHint'))),
        h(TagCombobox, {
          tags: tagOptions || [], value: tag, onChange: setTag, t,
          invalid: invalid('tag'), describedBy: described('tag'), inputId: 'lv-edit-case-tag', onClearError: clearError, onDeleteTag,
        }));
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => guard.request(onClose) }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy || !customers.length, 'aria-busy': busy ? 'true' : undefined },
          busy ? t('cases.saving') : t('cases.save'),
          busy ? null : h(Icon, { name: 'check', size: 16 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        actions);
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-edit-case-title', 'aria-describedby': 'lv-edit-case-desc', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) },
            h(Icon, { name: 'close', size: 18 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'pencil', size: 14 }), t('cases.editEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-edit-case-title' }, t('cases.editTitle')),
            h('p', { className: 'lv-dialog-desc', id: 'lv-edit-case-desc' }, t('cases.editHint'))),
          h('div', { className: 'lv-dialog-body' },
            guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
            form)));
    }
    function CustomerDialog({ customer, linkedCases, customers, tagOptions, t, lang, today, startEditing, onClose, onSave, onAddVisit, onUpdateVisit, onDeleteVisit, onDeleteCustomer, onOpenCase, onOpenCustomer, onDeleteTag }) {
      const panelRef = useRef(null);
      const editing = Boolean(customer);
      const [mode, setMode] = useState(editing ? (startEditing ? 'edit' : 'view') : 'edit');
      const initial = {
        name: customer ? customer.name : '',
        gender: customer ? (customer.gender || '') : '',
        birthday: customer ? (customer.birthday || '') : '',
        age: customer && customer.age !== null && customer.age !== undefined && customer.age !== '' ? String(customer.age) : '',
        address: customer ? (customer.address || '') : '',
        phone: customer ? customer.phone : '',
        email: customer ? customer.email : '',
        status: customerTier(customer ? customer.status : 'C'),
        tags: customerTags(customer),
        relations: customer && Array.isArray(customer.relationIds) && customer.relationIds.length
          ? customer.relationIds.slice()
          : (customer && Array.isArray(customer.relations) ? customer.relations.slice() : []),
        notes: customer ? (customer.notes || '') : '',
      };
      const [name, setName] = useState(initial.name);
      const [gender, setGender] = useState(initial.gender);
      const [birthday, setBirthday] = useState(initial.birthday);
      const [age, setAge] = useState(initial.age);
      const [address, setAddress] = useState(initial.address);
      const [phone, setPhone] = useState(initial.phone);
      const [email, setEmail] = useState(initial.email);
      const [status, setStatus] = useState(initial.status);
      const [tags, setTags] = useState(initial.tags);
      const [relations, setRelations] = useState(initial.relations);
      const [notes, setNotes] = useState(initial.notes);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [errorField, setErrorField] = useState('');
      const [visitDate, setVisitDate] = useState(today);
      const [visitAllDay, setVisitAllDay] = useState(true);
      const [visitStartTime, setVisitStartTime] = useState('09:00');
      const [visitEndTime, setVisitEndTime] = useState('10:00');
      const [visitTitle, setVisitTitle] = useState('');
      const [visitNote, setVisitNote] = useState('');
      const [visitBusy, setVisitBusy] = useState(false);
      const [visitError, setVisitError] = useState('');
      const [visitErrorField, setVisitErrorField] = useState('');
      const [visitInitial, setVisitInitial] = useState({ date: today, title: '', note: '', allDay: true, startTime: '09:00', endTime: '10:00' });
      const [editingVisitId, setEditingVisitId] = useState(null);
      const [confirmDeleteVisitId, setConfirmDeleteVisitId] = useState(null);
      const [deletingVisit, setDeletingVisit] = useState(false);
      const [visitActionError, setVisitActionError] = useState('');
      const [confirmDeleteCustomer, setConfirmDeleteCustomer] = useState(false);
      const [deletingCustomer, setDeletingCustomer] = useState(false);
      const [deleteCustomerError, setDeleteCustomerError] = useState('');
      const [linkedCasesOpen, setLinkedCasesOpen] = useState(false);
      const editDirty = name !== initial.name || gender !== initial.gender || birthday !== initial.birthday || age !== initial.age || address !== initial.address || phone !== initial.phone || email !== initial.email || status !== initial.status || tags.join('\u0001') !== initial.tags.join('\u0001') || relations.join('\u0001') !== initial.relations.join('\u0001') || notes !== initial.notes;
      const visitDirty = mode === 'visit' && (visitDate !== visitInitial.date || visitTitle !== visitInitial.title || visitNote !== visitInitial.note || visitAllDay !== visitInitial.allDay || visitStartTime !== visitInitial.startTime || visitEndTime !== visitInitial.endTime);
      const dirty = mode === 'edit' ? editDirty : (mode === 'visit' ? visitDirty : false);
      const guard = useDirtyClose(dirty);
      useDialogLifecycle(panelRef, () => (guard.confirming ? guard.keepEditing() : guard.request(onClose)));
      const errorId = 'lv-customer-error';
      const visitErrorId = 'lv-visit-error';
      const clearError = () => { if (error) { setError(''); setErrorField(''); } };
      const clearVisitError = () => { if (visitError) { setVisitError(''); setVisitErrorField(''); } };
      const visits = customer && Array.isArray(customer.visits) ? customer.visits : [];
      const viewTier = customerTier(customer ? customer.status : 'C');
      const viewTierLabel = customerTierLabel(viewTier, t);
      const viewTags = customerTags(customer);
      const editingVisit = Boolean(editingVisitId);
      const visitActionErrorId = 'lv-visit-action-error';
      useEffect(() => { setLinkedCasesOpen(false); }, [customer ? customer.id : '']);

      useEffect(() => {
        if (!errorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="' + errorId + '"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [error, errorField, errorId]);

      useEffect(() => {
        if (!visitErrorField || !panelRef.current) return;
        const node = panelRef.current.querySelector('[aria-invalid="true"], [aria-describedby="' + visitErrorId + '"]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [visitError, visitErrorField, visitErrorId]);

      useEffect(() => {
        if (mode !== 'visit' || !panelRef.current) return;
        const node = panelRef.current.querySelector('#lv-visit-title');
        if (node && typeof node.focus === 'function') node.focus();
      }, [mode]);

      useEffect(() => {
        if (mode !== 'edit' || !panelRef.current) return;
        const node = panelRef.current.querySelector('[data-autofocus]');
        if (node && typeof node.focus === 'function') node.focus();
      }, [mode]);

      function resetForm() {
        const next = {
          name: customer ? customer.name : '',
          gender: customer ? (customer.gender || '') : '',
          birthday: customer ? (customer.birthday || '') : '',
          age: customer && customer.age !== null && customer.age !== undefined && customer.age !== '' ? String(customer.age) : '',
          address: customer ? (customer.address || '') : '',
          phone: customer ? customer.phone : '',
          email: customer ? customer.email : '',
          status: customerTier(customer ? customer.status : 'C'),
          tags: customerTags(customer),
          relations: customer && Array.isArray(customer.relationIds) && customer.relationIds.length
            ? customer.relationIds.slice()
            : (customer && Array.isArray(customer.relations) ? customer.relations.slice() : []),
          notes: customer ? (customer.notes || '') : '',
        };
        setName(next.name); setGender(next.gender); setBirthday(next.birthday); setAge(next.age); setAddress(next.address);
        setPhone(next.phone); setEmail(next.email); setStatus(next.status); setTags(next.tags); setRelations(next.relations); setNotes(next.notes);
        setError(''); setErrorField('');
      }

      function resetVisit(next) {
        const base = next || { date: today, title: '', note: '', allDay: true, startTime: '09:00', endTime: '10:00' };
        setVisitDate(base.date); setVisitAllDay(base.allDay !== false); setVisitStartTime(timeSelectValue(base.startTime || '09:00')); setVisitEndTime(timeSelectValue(base.endTime || timeAfterOneHour(base.startTime || '09:00'))); setVisitTitle(base.title); setVisitNote(base.note);
        setVisitInitial(base); setVisitError(''); setVisitErrorField(''); setVisitActionError('');
      }

      function enterEditMode() {
        setConfirmDeleteCustomer(false);
        setDeleteCustomerError('');
        setMode('edit');
      }

      function cancelEdit() {
        guard.request(() => {
          if (editing) { resetForm(); setMode('view'); } else onClose();
        });
      }

      function openVisit() {
        setEditingVisitId(null);
        setConfirmDeleteVisitId(null);
        resetVisit();
        setMode('visit');
      }

      function openVisitEdit(visit) {
        setEditingVisitId(visit.id);
        setConfirmDeleteVisitId(null);
        const visitAllDay = visit.allDay !== false;
        const visitStart = timeSelectValue(visit.startTime || '09:00');
        resetVisit({ date: visit.date || today, allDay: visitAllDay, startTime: visitStart, endTime: timeSelectValue(visit.endTime || timeAfterOneHour(visitStart)), title: visit.title || '', note: (visit.bullets || []).join('\n') });
        setMode('visit');
      }

      function cancelVisit() {
        guard.request(() => { resetVisit(); setEditingVisitId(null); setMode('view'); });
      }

      function startDeleteVisit(visit) {
        setEditingVisitId(null);
        resetVisit();
        setConfirmDeleteVisitId(visit.id);
      }

      async function submitDeleteVisit(visitId) {
        if (deletingVisit) return;
        setDeletingVisit(true);
        setVisitActionError('');
        let result;
        try { result = await onDeleteVisit({ id: customer.id, visitId }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeletingVisit(false);
        setConfirmDeleteVisitId(null);
        if (!result || !result.ok) {
          setVisitActionError(fill(t('customers.visitDeleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
        } else if (editingVisitId === visitId) {
          setEditingVisitId(null);
        }
      }

      function handleBack() {
        if (mode === 'visit') cancelVisit();
        else if (mode === 'edit' && editing) cancelEdit();
      }

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanName = name.trim();
        if (!cleanName) { setError(t('customers.errorRequired')); setErrorField('name'); return; }
        const cleanBirthday = birthday.trim();
        const cleanAge = age.trim();
        if (!cleanBirthday && cleanAge !== '') {
          if (!/^\d+$/.test(cleanAge) || Number(cleanAge) < 0 || Number(cleanAge) > 150) {
            setError(t('customers.ageInvalid')); setErrorField('age'); return;
          }
        }
        setBusy(true);
        setError('');
        setErrorField('');
        const ageValue = cleanBirthday || cleanAge === '' ? '' : Number(cleanAge);
        let result;
        try { result = await onSave({ id: editing ? customer.id : undefined, name: cleanName, gender: gender.trim(), birthday: cleanBirthday, age: ageValue, address: address.trim(), phone: phone.trim(), email: email.trim(), status: customerTier(status), tags: tags.map(tag => tag.trim()).filter(Boolean), relations: relations.map(rel => rel.trim()).filter(Boolean), notes }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) {
          setError(fill(t('customers.error'), { message: result && result.error ? result.error : t('error.unknown') }));
          if (result && result.code === 'tag-too-long') setErrorField('tag');
          else if (result && (result.code === 'relation-not-found' || result.code === 'relation-self')) setErrorField('relation');
        }
      }

      async function submitVisit(event) {
        event.preventDefault();
        if (visitBusy) return;
        const cleanTitle = visitTitle.trim().replace(/\s+/g, ' ');
        if (!visitDate || !isValidDate(visitDate)) { setVisitError(t('customers.visitErrorDate')); setVisitErrorField('date'); return; }
        if (!cleanTitle) { setVisitError(t('customers.visitErrorTitle')); setVisitErrorField('title'); return; }
        if (!visitAllDay && visitEndTime <= visitStartTime) { setVisitError(t('dialog.errorTime')); setVisitErrorField('time'); return; }
        setVisitBusy(true);
        setVisitError('');
        setVisitErrorField('');
        const payload = { id: customer.id, date: visitDate, title: cleanTitle, note: visitNote, allDay: visitAllDay, startTime: visitAllDay ? '' : visitStartTime, endTime: visitAllDay ? '' : visitEndTime };
        let result;
        try { result = editingVisitId ? await onUpdateVisit(Object.assign({ visitId: editingVisitId }, payload)) : await onAddVisit(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setVisitBusy(false);
        if (!result || !result.ok) {
          setVisitError(fill(t('customers.visitError'), { message: result && result.error ? result.error : t('error.unknown') }));
          if (result && (result.code === 'title-required' || result.code === 'title-too-long')) setVisitErrorField('title');
          else if (result && result.code === 'date-invalid') setVisitErrorField('date');
          else if (result && (result.code === 'time-invalid' || result.code === 'time-order')) setVisitErrorField('time');
          return;
        }
        resetVisit();
        setEditingVisitId(null);
        setMode('view');
      }

      async function submitDeleteCustomer() {
        if (deletingCustomer || !customer) return;
        setDeletingCustomer(true);
        setDeleteCustomerError('');
        let result;
        try { result = await onDeleteCustomer(customer.id); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDeletingCustomer(false);
        if (!result || !result.ok) {
          setDeleteCustomerError(fill(t('customers.deleteError'), { message: result && result.error ? result.error : t('error.unknown') }));
        }
      }

      const deleteCustomerBlock = editing && confirmDeleteCustomer ? h('div', { className: 'lv-close-card' },
        h('p', { className: 'lv-close-title' }, t('customers.deleteAction')),
        h('p', { className: 'lv-close-hint' }, t('customers.deleteConfirm')),
        deleteCustomerError ? h('p', { className: 'lv-form-error', role: 'alert' }, deleteCustomerError) : null,
        h('div', { className: 'lv-close-actions' },
          h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: deletingCustomer, onClick: () => { setConfirmDeleteCustomer(false); setDeleteCustomerError(''); } }, t('dialog.cancel')),
          h('button', { type: 'button', className: 'lv-btn-danger lv-btn-small', disabled: deletingCustomer, onClick: submitDeleteCustomer }, deletingCustomer ? t('customers.deleting') : t('menu.confirmDelete')))) : null;

      const formBirthday = birthday.trim();
      const formInsAge = formBirthday && isValidDate(formBirthday) ? computeInsuranceAge(formBirthday, today) : null;
      const fields = h('div', { className: 'lv-form-stack' },
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.nameLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
            h('input', {
              className: 'lv-input', type: 'text', value: name, maxLength: 60, 'data-autofocus': 'true', autoComplete: 'name',
              'aria-required': 'true', 'aria-invalid': errorField === 'name' ? 'true' : undefined,
              'aria-describedby': errorField === 'name' ? errorId : undefined,
              onChange: (event) => { setName(event.target.value); clearError(); },
            })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.genderLabel')),
            h('select', { className: 'lv-input', value: gender, onChange: (event) => { setGender(event.target.value); clearError(); } },
              h('option', { value: '' }, t('customers.genderUnset')),
              h('option', { value: '男' }, t('customers.genderMale')),
              h('option', { value: '女' }, t('customers.genderFemale'))))),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.birthdayLabel')),
            h('input', {
              className: 'lv-input', type: 'date', value: birthday, lang,
              onChange: (event) => { setBirthday(event.target.value); clearError(); },
            })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.ageLabel')),
            h('input', {
              className: 'lv-input', type: 'number', min: 0, max: 150, step: 1, inputMode: 'numeric',
              value: age, disabled: Boolean(formBirthday),
              placeholder: formInsAge !== null ? fill(t('customers.insuranceAge'), { age: formInsAge }) : t('customers.agePlaceholder'),
              'aria-invalid': errorField === 'age' ? 'true' : undefined,
              'aria-describedby': errorField === 'age' ? errorId : undefined,
              onChange: (event) => { setAge(event.target.value); clearError(); },
            }))),
        h('p', { className: 'lv-field-hint' }, formInsAge !== null ? fill(t('customers.birthdayPriorityHint'), { age: formInsAge }) : t('customers.birthdayAgeHint')),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.tierLabel')),
          h('select', { className: 'lv-input', value: status, onChange: (event) => { setStatus(event.target.value); clearError(); } },
            CUSTOMER_TIERS.map(code => h('option', { key: code, value: code }, customerTierLabel(code, t))))),
        h(TagMultiCombobox, {
          tags: tagOptions || [], value: tags, onChange: setTags, t,
          invalid: errorField === 'tag' ? 'true' : undefined,
          describedBy: errorField === 'tag' ? errorId : undefined,
          inputId: 'lv-customer-tag', onClearError: clearError, onDeleteTag,
        }),
        h(CustomerMultiCombobox, {
          customers, value: relations, onChange: (next) => { setRelations(next); clearError(); }, t,
          excludeIds: editing && customer ? [customer.id] : [],
          excludeNames: [name.trim(), customer ? customer.name : ''].filter(Boolean),
          invalid: errorField === 'relation' ? 'true' : undefined,
          describedBy: errorField === 'relation' ? errorId : undefined,
          inputId: 'lv-customer-relation',
        }),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.phoneLabel')),
            h('input', {
              className: 'lv-input', type: 'tel', inputMode: 'tel', autoComplete: 'tel', value: phone, maxLength: 80,
              onChange: (event) => setPhone(event.target.value),
            })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.emailLabel')),
            h('input', {
              className: 'lv-input', type: 'email', inputMode: 'email', autoComplete: 'email', spellCheck: false,
              value: email, maxLength: 120, onChange: (event) => setEmail(event.target.value),
            }))),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.addressLabel')),
          h('input', {
            className: 'lv-input', type: 'text', value: address, maxLength: 200, autoComplete: 'street-address',
            placeholder: t('customers.addressPlaceholder'),
            onChange: (event) => { setAddress(event.target.value); clearError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.notesLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: notes, maxLength: 2000, placeholder: t('customers.notesPlaceholder'), onChange: (event) => setNotes(event.target.value) })));
      const actions = h('div', { className: 'lv-form-actions' },
        editing ? h('button', {
          type: 'button', className: 'lv-btn-danger', disabled: busy || deletingCustomer,
          onClick: () => { setConfirmDeleteCustomer(true); setDeleteCustomerError(''); },
        }, h(Icon, { name: 'trash', size: 15 }), t('customers.deleteAction')) : null,
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: cancelEdit }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy, 'aria-busy': busy ? 'true' : undefined },
          busy ? t('customers.saving') : (editing ? t('customers.save') : t('customers.create')),
          busy ? null : h(Icon, { name: 'check', size: 16 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', id: errorId, role: 'alert' }, error) : null,
        actions,
        deleteCustomerBlock);

      const visitFields = h('div', { className: 'lv-form-stack' },
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel')),
          h('input', {
            id: 'lv-visit-date', className: 'lv-input', type: 'date', value: visitDate, lang, 'aria-required': 'true',
            'aria-invalid': visitErrorField === 'date' ? 'true' : undefined,
            'aria-describedby': visitErrorField === 'date' ? visitErrorId : undefined,
            onChange: (event) => { setVisitDate(event.target.value); clearVisitError(); },
          })),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: visitAllDay, onChange: (event) => { setVisitAllDay(event.target.checked); clearVisitError(); } }),
            h('span', null, t('dialog.allDay'))),
          !visitAllDay ? h('div', { className: 'lv-time-selects' },
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: visitStartTime, onChange: (value) => { setVisitStartTime(value); setVisitEndTime(timeAfterOneHour(value)); clearVisitError(); }, label: t('dialog.startTime'), t, invalid: visitErrorField === 'time', describedBy: visitErrorField === 'time' ? visitErrorId : undefined })),
            h('div', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: visitEndTime, onChange: (value) => { setVisitEndTime(value); clearVisitError(); }, label: t('dialog.endTime'), t, invalid: visitErrorField === 'time', describedBy: visitErrorField === 'time' ? visitErrorId : undefined }))) : null),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.visitTitleLabel'), h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
          h('input', {
            id: 'lv-visit-title', className: 'lv-input', type: 'text', value: visitTitle, maxLength: 160,
            placeholder: t('customers.visitTitlePlaceholder'), autoComplete: 'off', 'aria-required': 'true',
            'aria-invalid': visitErrorField === 'title' ? 'true' : undefined,
            'aria-describedby': visitErrorField === 'title' ? visitErrorId : undefined,
            onChange: (event) => { setVisitTitle(event.target.value); clearVisitError(); },
          })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.visitNoteLabel')),
          h('textarea', {
            className: 'lv-textarea', rows: 4, value: visitNote, maxLength: 2000, placeholder: t('customers.visitNotePlaceholder'),
            onChange: (event) => { setVisitNote(event.target.value); clearVisitError(); },
          }),
          h('span', { className: 'lv-field-hint' }, t('customers.visitNoteHint'))));
      const visitActions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: cancelVisit }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: visitBusy, 'aria-busy': visitBusy ? 'true' : undefined },
          visitBusy ? t('customers.visitSaving') : (editingVisit ? t('customers.visitUpdate') : t('customers.visitSave')),
          visitBusy ? null : h(Icon, { name: editingVisit ? 'check' : 'plus', size: 16 })));
      const visitForm = h('form', { className: 'lv-next-card', onSubmit: submitVisit, noValidate: true },
        visitFields,
        visitError ? h('p', { className: 'lv-form-error', id: visitErrorId, role: 'alert' }, visitError) : null,
        h('p', { className: 'lv-source-note' }, t('customers.visitSourceNote')),
        visitActions);

      function detailCell(key, label, value, extraClass) {
        return h('div', { key, className: 'lv-detail' + (extraClass ? ' ' + extraClass : '') },
          h('dt', null, label),
          h('dd', null, value));
      }
      const allCustomers = Array.isArray(customers) ? customers : [];
      const relationTargets = (() => {
        if (!customer) return [];
        const entries = [];
        if (Array.isArray(customer.relationRefs) && customer.relationRefs.length) {
          for (const ref of customer.relationRefs) {
            if (!ref) continue;
            const target = allCustomers.find(item => (ref.customerId && item.customerId === ref.customerId) || (ref.id && item.id === ref.id)) || null;
            entries.push({ label: ref.name || (target && target.name) || ref.id || '', target });
          }
        } else if (Array.isArray(customer.relationIds) && customer.relationIds.length) {
          for (const id of customer.relationIds) {
            const target = allCustomers.find(item => item.id === id) || null;
            entries.push({ label: (target && target.name) || id, target });
          }
        } else if (Array.isArray(customer.relations) && customer.relations.length) {
          for (const relName of customer.relations) {
            const matches = allCustomers.filter(item => item.name === relName);
            entries.push({ label: relName, target: matches.length ? matches[0] : null });
          }
        }
        const seen = new Set();
        const out = [];
        for (const entry of entries) {
          if (!entry.label) continue;
          const key = entry.target ? ('id:' + entry.target.id) : ('name:' + entry.label);
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(entry);
        }
        return out;
      })();
      const duplicateNames = duplicateCustomerNames(allCustomers);
      const computedInsAge = customer && customer.birthday ? computeInsuranceAge(customer.birthday, today) : null;
      const manualAge = customer && customer.age !== null && customer.age !== undefined && customer.age !== '' ? Number(customer.age) : null;
      const ageDisplay = customer
        ? (customer.birthday
          ? t('customers.birthdayShort') + ' ' + formatBirthday(customer.birthday, lang) + (computedInsAge !== null ? ' · ' + fill(t('customers.insuranceAge'), { age: computedInsAge }) : '')
          : (manualAge !== null && Number.isFinite(manualAge) ? t('customers.ageShort') + ' ' + fill(t('customers.ageYears'), { age: manualAge }) : ''))
        : '';
      const heroCard = customer ? h('section', { className: 'lv-customer-hero', 'aria-label': t('customers.infoTitle') },
        h('div', { className: 'lv-customer-hero-top' },
          h('span', { className: 'lv-avatar lv-avatar--customer', 'aria-hidden': 'true' }, (customer.name || '?').trim().charAt(0)),
          h('div', { className: 'lv-case-hero-main' },
            h('div', { className: 'lv-customer-hero-name-row' },
              h('h2', { className: 'lv-case-hero-title' }, customer.name),
              customer.gender ? h('span', { className: 'lv-gender-pill', 'aria-label': t('customers.genderLabel') + ' ' + customer.gender }, customer.gender) : null),
            h('div', { className: 'lv-case-hero-pills' },
              h('span', { className: 'lv-status lv-tier lv-tier--' + viewTier.toLowerCase(), title: viewTierLabel }, viewTier),
              h('span', { className: 'lv-case-sub' }, t('customers.tierPlatform') + ' ' + viewTier + ' · ' + fill(t('customers.linkedCount'), { n: Array.isArray(linkedCases) ? linkedCases.length : 0 }))),
            ageDisplay ? h('div', { className: 'lv-customer-hero-age' }, ageDisplay) : null),
          viewTags.length ? h('span', { className: 'lv-tag-chips lv-customer-hero-tags' }, viewTags.map(tag => h('span', { key: tag, className: 'lv-tag-chip', title: tag }, tag))) : null),
        h('div', { className: 'lv-customer-hero-meta' },
          h('span', { className: 'lv-customer-hero-meta-item' },
            h('span', { className: 'lv-customer-hero-meta-label' }, t('customers.phoneLabel')),
            h('span', { className: 'lv-customer-hero-meta-value' }, customer.phone || t('customers.phoneEmpty'))),
          h('span', { className: 'lv-customer-hero-meta-item' },
            h('span', { className: 'lv-customer-hero-meta-label' }, t('customers.emailLabel')),
            h('span', { className: 'lv-customer-hero-meta-value' }, customer.email || t('customers.emailEmpty'))),
          h('span', { className: 'lv-customer-hero-meta-item lv-customer-hero-address' },
            h('span', { className: 'lv-customer-hero-meta-label' }, t('customers.addressLabel')),
            h('span', { className: 'lv-customer-hero-meta-value' }, customer.address || t('customers.addressEmpty')))),
        h('div', { className: 'lv-customer-hero-relations' },
          h('span', { className: 'lv-customer-hero-meta-label' }, t('customers.relationsTitle')),
          relationTargets.length
            ? h('span', { className: 'lv-relation-pills' }, relationTargets.map(({ label, target }) => {
                const targetTier = target ? customerTier(target.status) : null;
                const targetLabel = targetTier ? customerTierLabel(targetTier, t) : '';
                const disambig = target && duplicateNames.has(target.name)
                  ? [target.phone, target.birthday ? String(target.birthday).slice(0, 7) : ''].filter(Boolean).join(' · ')
                  : '';
                const openName = disambig ? label + '（' + disambig + '）' : label;
                if (target && onOpenCustomer) {
                  return h('button', {
                    key: target.id || label, type: 'button', className: 'lv-relation-pill',
                    title: fill(t('customers.relationOpen'), { name: openName }),
                    'aria-label': targetTier ? fill(t('customers.relationPillAria'), { name: openName, tier: targetTier }) : openName,
                    onClick: () => guard.request(() => onOpenCustomer(target.id)),
                  },
                    h(Icon, { name: 'user', size: 13 }),
                    h('span', null, label),
                    targetTier ? h('span', { className: 'lv-status lv-tier lv-tier--' + targetTier.toLowerCase(), title: targetLabel }, targetTier) : null,
                    h(Icon, { name: 'chevronRight', size: 13 }));
                }
                return h('span', { key: label, className: 'lv-relation-chip' }, label);
              }))
            : h('span', { className: 'lv-customer-hero-empty' }, t('customers.noRelations')))) : null;

      const customerActionRow = customer ? h('div', { className: 'lv-customer-action-row' },
        h('button', {
          type: 'button', className: 'lv-btn-secondary lv-btn-soft-blue',
          onClick: enterEditMode,
        }, h(Icon, { name: 'pencil', size: 15 }), t('customers.editButton')),
        h('button', {
          type: 'button', className: 'lv-btn-danger', disabled: deletingCustomer,
          onClick: () => { setConfirmDeleteCustomer(true); setDeleteCustomerError(''); },
        }, h(Icon, { name: 'trash', size: 15 }), t('customers.deleteAction'))) : null;

      const notesSection = customer ? h('section', { className: 'lv-detail-section', 'aria-labelledby': 'lv-customer-notes-title' },
        h('div', { className: 'lv-mini-head' },
          h('h3', { className: 'lv-mini-title', id: 'lv-customer-notes-title' }, h(Icon, { name: 'note', size: 14 }), t('customers.notesTitle')),
          h('button', { type: 'button', className: 'lv-pill-btn', onClick: enterEditMode },
            h(Icon, { name: 'pencil', size: 13 }), t('customers.editAction'))),
        customer.notes ? h('p', { className: 'lv-detail-notes-text' }, customer.notes) : h('p', { className: 'lv-history-empty' }, t('customers.notesEmpty'))) : null;

      const visitsNode = customer ? h('section', { className: 'lv-history-section lv-visit-section', 'aria-labelledby': 'lv-customer-visits-title' },
        h('div', { className: 'lv-visit-head' },
          h('h3', { className: 'lv-mini-title', id: 'lv-customer-visits-title' }, h(Icon, { name: 'clock', size: 14 }), t('customers.visitsTitle'),
            h('span', { className: 'lv-count-badge' }, visits.length)),
          h('button', { type: 'button', className: 'lv-btn-primary lv-visit-add', onClick: openVisit },
            h(Icon, { name: 'plus', size: 14 }), t('customers.addVisit'))),
        visitActionError ? h('p', { className: 'lv-form-error', id: visitActionErrorId, role: 'alert' }, visitActionError) : null,
        visits.length
          ? h('ol', { className: 'lv-history-list' }, visits.map((visit, index) => {
              const date = visit.date || '';
              const key = visit.id || ('visit-' + index);
              const confirming = confirmDeleteVisitId === visit.id;
              const actions = confirming
                ? [
                    h('span', { key: 'confirm-text', className: 'lv-history-confirm-text' }, t('customers.confirmDeleteVisit')),
                    h('button', { key: 'cancel', type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: deletingVisit, onClick: () => { setConfirmDeleteVisitId(null); setVisitActionError(''); } }, t('dialog.cancel')),
                    h('button', { key: 'confirm', type: 'button', className: 'lv-history-confirm-btn', disabled: deletingVisit, onClick: () => submitDeleteVisit(visit.id) },
                      deletingVisit ? t('menu.deleting') : t('menu.confirmDelete')),
                  ]
                : [
                    h('button', { key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: deletingVisit, onClick: () => guard.request(() => openVisitEdit(visit)) },
                      h(Icon, { name: 'pencil', size: 13 }), t('dialog.actionEdit')),
                    h('button', { key: 'delete', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--delete', disabled: deletingVisit, onClick: () => startDeleteVisit(visit) },
                      h(Icon, { name: 'trash', size: 13 }), t('menu.delete')),
                  ];
              return h('li', { key, className: 'lv-history-item lv-history-event-item lv-visit-item' },
                h('div', { className: 'lv-history-date' },
                  h('strong', null, date ? monthDay(date, lang) : '—'),
                  h('span', null, date ? weekdayShort(date, lang) : '')),
                h('div', { className: 'lv-history-main' },
                  h('div', { className: 'lv-history-row' },
                    h('div', { className: 'lv-history-main-head' },
                      h('h4', { className: 'lv-history-title' }, visit.title || t('dialog.historyTitle'),
                        visit.binding === 'case' ? h('span', { className: 'lv-visit-badge' }, t('customers.visitCaseBadge')) : null)),
                    h('div', { className: 'lv-history-event-actions' + (confirming ? ' is-confirming' : '') }, ...actions)),
                  visit.bullets && visit.bullets.length
                    ? h('div', { className: 'lv-visit-body' }, visit.bullets.map((bullet, bulletIndex) => h('p', { key: bulletIndex, className: 'lv-visit-line' }, bullet)))
                    : null));
            }))
          : h('p', { className: 'lv-history-empty' }, t('customers.visitsEmpty'))) : null;

      const orderedLinked = sortCasesByProximity(linkedCases || [], today);
      const linked = customer ? h('section', { className: 'lv-detail-section lv-collapsible-section', 'aria-labelledby': 'lv-linked-cases-title' },
        h('h3', { className: 'lv-collapse-heading', id: 'lv-linked-cases-title' },
          h('button', {
            type: 'button',
            className: 'lv-collapse-toggle',
            'aria-expanded': linkedCasesOpen ? 'true' : 'false',
            'aria-controls': 'lv-linked-cases-panel',
            onClick: () => setLinkedCasesOpen(open => !open),
          },
            h('span', { className: 'lv-mini-title' },
              h(Icon, { name: 'note', size: 14 }),
              t('customers.linkedCasesTitle'),
              h('span', { className: 'lv-count-badge' }, orderedLinked.length)),
            h('span', { className: 'lv-collapse-state' },
              h('span', { className: 'lv-collapse-label' }, linkedCasesOpen ? t('customers.linkedCollapse') : t('customers.linkedExpand')),
              h(Icon, { name: linkedCasesOpen ? 'chevronDown' : 'chevronRight', size: 15, className: 'lv-collapse-chevron' })))),
        linkedCasesOpen ? h('div', { id: 'lv-linked-cases-panel', className: 'lv-collapse-body' },
          orderedLinked.length
            ? h('ul', { className: 'lv-linked-cases' }, orderedLinked.map(item => h('li', { key: item.id },
                h('button', { type: 'button', className: 'lv-linked-case', onClick: () => guard.request(() => onOpenCase(item.id)) },
                  h('span', { className: 'lv-linked-case-name' }, item.title),
                  h('span', { className: 'lv-linked-case-meta' }, linkedCaseMeta(item, t, lang, today))))))
            : h('p', { className: 'lv-history-empty' }, t('customers.linkedEmpty'))) : null) : null;

      const backNode = (mode === 'visit' || (mode === 'edit' && editing))
        ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: handleBack },
            h(Icon, { name: 'chevronLeft', size: 16 }), t('dialog.back'))
        : null;
      const sourceNote = h('p', { className: 'lv-source-note' }, t('dialog.source'));
      let body;
      if (mode === 'edit') {
        body = h('div', { className: 'lv-dialog-body' },
          guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
          form,
          sourceNote);
      } else if (mode === 'visit') {
        body = h('div', { className: 'lv-dialog-body' },
          guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
          visitForm);
      } else {
        body = h('div', { className: 'lv-dialog-body' },
          guard.confirming ? h(DiscardConfirm, { t, guard }) : null,
          heroCard,
          customerActionRow,
          deleteCustomerBlock,
          visitsNode,
          linked,
          notesSection,
          sourceNote);
      }

      let eyebrowIcon = 'user';
      let eyebrow = editing ? t('customers.viewEyebrow') : t('customers.createEyebrow');
      let title = customer ? customer.name : t('customers.createTitle');
      let desc = editing ? t('customers.viewHint') : t('customers.createHint');
      if (mode === 'edit') {
        eyebrowIcon = editing ? 'pencil' : 'user';
        eyebrow = editing ? t('customers.editEyebrow') : t('customers.createEyebrow');
        title = editing ? customer.name : t('customers.createTitle');
        desc = editing ? t('customers.editHint') : t('customers.createHint');
      } else if (mode === 'visit') {
        eyebrowIcon = 'clock';
        eyebrow = t('customers.visitEyebrow');
        title = editingVisit ? t('customers.visitEditTitle') : t('customers.visitCreateTitle');
        desc = editingVisit
          ? fill(t('customers.visitEditDesc'), { name: customer ? customer.name : '' })
          : fill(t('customers.visitCreateDesc'), { name: customer ? customer.name : '' });
      }

      const topTitle = mode === 'edit'
        ? (editing ? t('customers.editTitle') : t('customers.createTitle'))
        : (mode === 'visit' ? (editingVisit ? t('customers.visitEditTitle') : t('customers.visitCreateTitle')) : t('customers.detailTitle'));
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) guard.request(onClose); } },
        h('div', { className: 'lv-dialog lv-customer-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-customer-dialog-title', tabIndex: -1, ref: panelRef },
          h('div', { className: 'lv-case-topbar' },
            h('p', { className: 'lv-case-topbar-title', id: 'lv-customer-dialog-title' }, topTitle),
            h('button', { type: 'button', className: 'lv-pill-btn', 'aria-label': t('dialog.close'), onClick: () => guard.request(onClose) }, t('day.closePill'))),
          backNode,
          body));
    }
    function Toast({ notice, t, onDismiss }) {
      const isError = notice.kind === 'error';
      const toastRef = useRef(null);
      useEffect(() => () => {
        const node = toastRef.current;
        if (!node || !document.activeElement || !node.contains(document.activeElement)) return;
        const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
        if (dialog && typeof dialog.focus === 'function') { dialog.focus(); return; }
        const main = document.getElementById('lv-main-panel');
        if (main && typeof main.focus === 'function') main.focus();
      }, []);
      return h('div', { className: 'lv-toast' + (isError ? ' is-error' : ''), ref: toastRef, role: isError ? 'alert' : 'status' },
        h('span', { className: 'lv-toast-icon', 'aria-hidden': 'true' }, h(Icon, { name: isError ? 'alert' : 'check', size: 16, strokeWidth: 2 })),
        h('span', { className: 'lv-toast-text' }, notice.text),
        notice.retry ? h('button', {
          type: 'button', className: 'lv-toast-retry',
          onClick: () => { const retry = notice.retry; onDismiss(); retry(); },
        }, t('error.retry')) : null,
        h('button', { type: 'button', className: 'lv-toast-close', 'aria-label': t('notice.dismiss'), onClick: onDismiss }, h(Icon, { name: 'close', size: 16 })));
    }

    function LoadingView({ t }) {
      return h('div', { className: 'lv-page', lang: t('locale') }, h('style', null, CSS),
        h('div', { className: 'lv-state', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'lv-spinner', 'aria-hidden': 'true' }),
          h('p', { className: 'lv-state-title' }, t('loading.title')),
          h('p', { className: 'lv-state-text' }, t('loading.hint'))));
    }

    function ErrorView({ message, t, onRetry }) {
      return h('div', { className: 'lv-page', lang: t('locale') }, h('style', null, CSS),
        h('div', { className: 'lv-state', role: 'alert' },
          h('span', { className: 'lv-state-icon is-error' }, h(Icon, { name: 'alert', size: 24 })),
          h('h1', { className: 'lv-state-title' }, t('error.title')),
          h('p', { className: 'lv-state-text' }, t('error.hint')),
          message ? h('p', { className: 'lv-state-detail' }, message) : null,
          h('button', { type: 'button', className: 'lv-retry', onClick: onRetry },
            h(Icon, { name: 'refresh', size: 14 }), t('error.retry'))));
    }

    function VaultInspectReport({ report, t }) {
      if (!report || typeof report !== 'object') return null;
      const summary = report.summary || {};
      const warningCount = Number(summary.warningCount || 0);
      const isOk = report.status === 'ok';
      const missingFolders = Array.isArray(report.missingFolders) ? report.missingFolders : [];
      const missingTemplates = Array.isArray(report.missingTemplates) ? report.missingTemplates : [];
      const legacyItems = Array.isArray(report.legacyItems) ? report.legacyItems : [];
      const categories = Array.isArray(report.categories)
        ? report.categories.filter(cat => cat && cat.key !== 'structure' && Number(cat.issueCount || 0) > 0)
        : [];
      const chipGroup = (labelKey, items) => h('div', { className: 'lv-inspect-group' },
        h('p', { className: 'lv-inspect-group-title' }, t(labelKey)),
        h('div', { className: 'lv-inspect-chips' }, items.map((item, index) => h('span', { key: String(item) + ':' + index, className: 'lv-inspect-chip' }, item))));
      return h('section', { className: 'lv-inspect-report ' + (isOk ? 'is-ok' : 'is-warn'), 'aria-label': t('inspect.title') },
        h('div', { className: 'lv-inspect-head' },
          h('span', { className: 'lv-inspect-icon', 'aria-hidden': 'true' }, h(Icon, { name: isOk ? 'check' : 'alert', size: 18, strokeWidth: 2.1 })),
          h('div', { className: 'lv-inspect-head-main' },
            h('p', { className: 'lv-inspect-title' }, isOk ? t('inspect.statusOk') : fill(t('inspect.statusWarn'), { n: warningCount })),
            h('p', { className: 'lv-inspect-hint' }, isOk ? t('inspect.statusOkHint') : t('inspect.statusWarnHint'))),
          h('span', { className: 'lv-inspect-checked' }, fill(t('inspect.checkedFiles'), { n: summary.totalFilesChecked || 0 }))),
        missingFolders.length ? chipGroup('inspect.missingFolders', missingFolders) : null,
        missingTemplates.length ? chipGroup('inspect.missingTemplates', missingTemplates) : null,
        legacyItems.length ? h('div', { className: 'lv-inspect-group' },
          h('p', { className: 'lv-inspect-group-title' }, t('inspect.legacyTitle')),
          h('ul', { className: 'lv-inspect-list' }, legacyItems.map((item, index) => h('li', { key: index, className: 'lv-inspect-list-item' }, item)))) : null,
        categories.map(cat => {
          const missingFields = Object.entries(cat.missingFields || {});
          const items = Array.isArray(cat.items) ? cat.items : [];
          return h('section', { key: cat.key, className: 'lv-inspect-cat' },
            h('div', { className: 'lv-inspect-cat-head' },
              h('span', { className: 'lv-inspect-cat-title' }, cat.label || cat.key),
              h('span', { className: 'lv-inspect-cat-checked' }, fill(t('inspect.checkedFiles'), { n: cat.checked || 0 })),
              h('span', { className: 'lv-inspect-cat-badge' }, fill(t('inspect.issueCount'), { n: cat.issueCount }))),
            missingFields.length ? h('div', { className: 'lv-inspect-chips' }, missingFields.map(([field, count]) => h('span', { key: field, className: 'lv-inspect-chip' }, field + ' × ' + count))) : null,
            items.length ? h('details', { className: 'lv-inspect-details' },
              h('summary', { className: 'lv-inspect-summary' }, fill(t('inspect.detailsToggle'), { n: items.length })),
              h('ul', { className: 'lv-inspect-file-list' }, items.map((item, index) => h('li', { key: String(item.file) + ':' + index, className: 'lv-inspect-file-row' },
                h('span', { className: 'lv-inspect-file-name' }, item.file),
                item.missing && item.missing.length ? h('span', { className: 'lv-inspect-file-missing' }, t('inspect.missingFieldsPrefix') + item.missing.join('、')) : null,
                item.notes && item.notes.length ? h('span', { className: 'lv-inspect-file-note' }, item.notes.join(' ')) : null))),
              cat.truncated ? h('p', { className: 'lv-inspect-truncated' }, fill(t('inspect.truncatedNote'), { shown: items.length, total: cat.issueCount || items.length })) : null) : null);
        }));
    }

    function VaultSetupView({ t, onReady }) {
      const [pickerMode, setPickerMode] = useState(null);
      const [folderPath, setFolderPath] = useState('');
      const [browsing, setBrowsing] = useState(false);
      const [busy, setBusy] = useState(false);
      const [demoBusy, setDemoBusy] = useState(false);
      const [inspecting, setInspecting] = useState(false);
      const [inspectReport, setInspectReport] = useState(null);
      const [inspectPath, setInspectPath] = useState('');
      const [error, setError] = useState('');
      const inputRef = useRef(null);
      const dialogRef = useRef(null);
      const panelRef = useRef(null);
      const pickerOpen = pickerMode !== null;
      function closePicker() {
        if (busy) return;
        setPickerMode(null);
        setError('');
        setInspectReport(null);
        setInspectPath('');
        setInspecting(false);
      }
      useDialogLifecycle(dialogRef, closePicker, pickerOpen);
      useEffect(() => {
        const node = panelRef.current;
        if (!node) return;
        if (pickerOpen) {
          node.setAttribute('inert', '');
          node.setAttribute('aria-hidden', 'true');
        } else {
          node.removeAttribute('inert');
          node.removeAttribute('aria-hidden');
        }
      }, [pickerOpen]);

      function setupMessage(caught) {
        const code = caught && caught.code;
        if (code === 'folder-not-empty') return t('setup.errorNotEmpty');
        if (code === 'path-not-found') return t('setup.errorNotFound');
        if (code === 'path-invalid') return t('setup.errorPathInvalid');
        if (code === 'picker-failed' || code === 'picker-unavailable') return t('setup.errorPicker');
        return caught && caught.message ? caught.message : t('setup.errorGeneric');
      }

      async function runInspect(targetPath) {
        if (inspecting) return;
        const cleanPath = String(targetPath == null ? '' : targetPath).trim();
        setInspecting(true);
        setError('');
        try {
          const result = await postRaw(cleanPath ? { action: 'inspectVault', path: cleanPath } : { action: 'inspectVault' });
          const report = result && result.report ? result.report : null;
          setInspectReport(report);
          setInspectPath(cleanPath);
          if (!report) setError(t('setup.errorGeneric'));
        } catch (caught) {
          setInspectReport(null);
          setInspectPath(cleanPath);
          setError(setupMessage(caught));
        }
        setInspecting(false);
      }

      async function confirmExisting() {
        if (busy || browsing) return;
        const cleanPath = folderPath.trim();
        if (!cleanPath) { setError(t('setup.pathRequired')); return; }
        setBusy(true);
        setError('');
        try {
          const result = await postRaw({ action: 'switchVault', path: cleanPath, existingOnly: true });
          if (result && result.snapshot) {
            attachReplyMeta(result.snapshot, result);
            onReady(result.snapshot);
          } else {
            setBusy(false);
            setError(t('setup.errorGeneric'));
          }
        } catch (caught) {
          setBusy(false);
          setError(setupMessage(caught));
        }
      }

      function submitPicker(event) {
        event.preventDefault();
        if (pickerMode === 'existing') {
          if (inspectReport && inspectPath === folderPath.trim()) confirmExisting();
          else runInspect(folderPath.trim());
          return;
        }
        create(event);
      }

      async function browse() {
        if (browsing || busy || inspecting) return;
        setBrowsing(true);
        setError('');
        try {
          const result = await postRaw({ action: 'pickFolder' });
          if (result && result.path) setFolderPath(result.path);
          if (pickerMode === 'existing' && result && result.path) await runInspect(result.path);
        } catch (caught) {
          setError(setupMessage(caught));
        }
        setBrowsing(false);
      }

      async function create(event) {
        event.preventDefault();
        if (busy || browsing) return;
        const cleanPath = folderPath.trim();
        if (!cleanPath) { setError(t('setup.pathRequired')); return; }
        setBusy(true);
        setError('');
        try {
          const result = await postRaw({ action: 'setupVault', path: cleanPath });
          if (result && result.snapshot) onReady(result.snapshot);
          else { setBusy(false); setError(t('setup.errorGeneric')); }
        } catch (caught) {
          setBusy(false);
          setError(setupMessage(caught));
        }
      }

      function openPicker(mode) {
        setError('');
        setInspectReport(null);
        setInspectPath('');
        setInspecting(false);
        setPickerMode(mode);
      }

      async function loadDemo() {
        if (demoBusy || busy || browsing) return;
        setDemoBusy(true);
        setError('');
        try {
          const result = await postRaw({ action: 'useDemoVault', reset: false });
          if (result && result.snapshot) {
            attachReplyMeta(result.snapshot, result);
            onReady(result.snapshot);
          } else {
            setDemoBusy(false);
            setError(t('setup.errorGeneric'));
          }
        } catch (caught) {
          setDemoBusy(false);
          setError(fill(t('setup.demoError'), { message: caught && caught.message ? caught.message : t('error.unknown') }));
        }
      }

      const steps = [
        { title: t('setup.step1Title'), text: t('setup.step1Text') },
        { title: t('setup.step2Title'), text: t('setup.step2Text') },
        { title: t('setup.step3Title'), text: t('setup.step3Text') },
      ];
      const vaultRows = [
        { key: 'case', icon: 'note', label: t('setup.treeCase') },
        { key: 'customer', icon: 'user', label: t('setup.treeCustomer') },
        { key: 'routine', icon: 'check', label: t('setup.treeRoutine') },
        { key: 'daily', icon: 'calendar', label: t('setup.treeDaily') },
      ];
      return h('div', { className: 'lv-page lv-setup-page', lang: t('locale') },
        h('style', null, CSS),
        h('div', { className: 'lv-setup-panel', ref: panelRef },
          h('section', { className: 'lv-setup-copy' },
            h('div', { className: 'lv-setup-brand' },
              h('span', { className: 'lv-setup-mark' }, h(Icon, { name: 'calendar', size: 20 })),
              h('span', { className: 'lv-setup-brand-name' }, t('nav'))),
            h('p', { className: 'lv-setup-eyebrow' }, t('setup.eyebrow')),
            h('h1', { className: 'lv-setup-title' }, t('setup.title')),
            h('p', { className: 'lv-setup-lead' }, t('setup.lead')),
            h('ol', { className: 'lv-setup-steps' }, steps.map((step, index) => h('li', { className: 'lv-setup-step', key: step.title },
              h('span', { className: 'lv-setup-step-num', 'aria-hidden': 'true' }, String(index + 1)),
              h('div', null, h('strong', null, step.title), h('span', null, step.text))))),
            h('div', { className: 'lv-setup-actions' },
              h('button', { type: 'button', className: 'lv-setup-primary', onClick: () => openPicker('create') },
                t('setup.start'), h(Icon, { name: 'arrowUpRight', size: 16 })),
              h('button', { type: 'button', className: 'lv-btn-secondary lv-setup-existing', onClick: () => openPicker('existing') },
                h(Icon, { name: 'folder', size: 16 }), t('setup.openExisting')),
              h('button', {
                type: 'button', className: 'lv-setup-demo', disabled: demoBusy, 'aria-busy': demoBusy ? 'true' : undefined,
                onClick: loadDemo,
              }, h(Icon, { name: 'folder', size: 16 }), demoBusy ? t('setup.demoLoading') : t('setup.demo'))),
            h('p', { className: 'lv-setup-foot' }, t('setup.foot'))),
          h('aside', { className: 'lv-setup-visual', 'aria-hidden': 'true' },
            h('div', { className: 'lv-setup-vault-window' },
              h('div', { className: 'lv-setup-vault-bar' },
                h(Icon, { name: 'folder', size: 15 }), h('span', null, t('setup.visualTitle'))),
              h('div', { className: 'lv-setup-vault-body' }, vaultRows.map(row => h('div', { className: 'lv-setup-vault-row', key: row.key },
                h(Icon, { name: row.icon, size: 13 }),
                h('strong', null, row.label),
                h('span', { className: 'lv-setup-vault-count' }, '0')))),
              h('div', { className: 'lv-setup-vault-caption' },
                h('span', { className: 'lv-setup-blank-dot' }),
                h('span', null, t('setup.visualCaption')))))),
        pickerOpen ? h('div', {
          className: 'lv-overlay lv-setup-overlay',
          onMouseDown: (event) => { if (event.target === event.currentTarget) closePicker(); },
        }, h('form', {
          ref: dialogRef, className: 'lv-dialog lv-setup-dialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'lv-setup-dialog-title', 'aria-describedby': 'lv-setup-dialog-desc', onSubmit: submitPicker, noValidate: true,
        },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), disabled: busy || inspecting, onClick: closePicker },
            h(Icon, { name: 'close', size: 18 })),
          h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'folder', size: 14 }), pickerMode === 'existing' ? t('setup.existingEyebrow') : t('setup.pickerEyebrow')),
          h('h2', { className: 'lv-dialog-title', id: 'lv-setup-dialog-title' }, pickerMode === 'existing' ? t('setup.existingTitle') : t('setup.pickerTitle')),
          h('p', { className: 'lv-setup-dialog-lead', id: 'lv-setup-dialog-desc' }, pickerMode === 'existing' ? t('setup.existingLead') : t('setup.pickerLead')),
          h('div', { className: 'lv-field' },
            h('label', { className: 'lv-field-label', htmlFor: 'lv-setup-path' }, pickerMode === 'existing' ? t('setup.existingPathLabel') : t('setup.pathLabel'), pickerMode === 'existing' ? null : h('em', { className: 'lv-required', 'aria-hidden': 'true' }, '*')),
            h('div', { className: 'lv-setup-path-row' },
              h('input', {
                id: 'lv-setup-path', ref: inputRef, className: 'lv-input lv-setup-path-input', type: 'text',
                value: folderPath, placeholder: t('setup.pathPlaceholder'), spellCheck: false,
                autoComplete: 'off', disabled: busy || inspecting, 'data-autofocus': 'true', 'aria-required': pickerMode === 'existing' ? undefined : 'true',
                'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? 'lv-setup-error' : undefined,
                onChange: (event) => {
                  const nextValue = event.target.value;
                  setFolderPath(nextValue);
                  if (pickerMode === 'existing' && inspectPath !== nextValue.trim()) setInspectReport(null);
                  if (error) setError('');
                },
              }),
              h('button', { type: 'button', className: 'lv-btn-secondary lv-setup-browse', disabled: busy || browsing || inspecting, onClick: browse },
                h(Icon, { name: 'folder', size: 16 }), browsing ? t('setup.browsing') : t('setup.browse')))),
          pickerMode === 'existing' ? null : h('div', { className: 'lv-setup-target' },
            h('span', { className: 'lv-setup-target-label' }, t('setup.previewPath')),
            h('code', { className: 'lv-setup-target-path' }, folderPath.trim() || t('setup.previewPathEmpty'))),
          pickerMode === 'existing' ? null : h('p', { className: 'lv-setup-note' },
            h(Icon, { name: 'note', size: 14 }),
            h('span', null, t('setup.note'))),
          pickerMode === 'existing' && inspecting ? h('p', { className: 'lv-setup-inspect-status', role: 'status' }, t('setup.existingChecking')) : null,
          pickerMode === 'existing' && inspectReport ? h(VaultInspectReport, { report: inspectReport, t }) : null,
          error ? h('p', { className: 'lv-form-error', id: 'lv-setup-error', role: 'alert' }, error) : null,
          h('div', { className: 'lv-setup-dialog-actions' },
            h('button', { type: 'button', className: 'lv-btn-secondary', disabled: busy || inspecting, onClick: closePicker }, t('setup.cancel')),
            pickerMode === 'existing'
              ? (inspectReport && inspectPath === folderPath.trim()
                ? [
                    h('button', { key: 'recheck', type: 'button', className: 'lv-btn-secondary', disabled: busy || browsing || inspecting, onClick: () => runInspect(folderPath.trim()) },
                      inspecting ? t('setup.existingChecking') : t('setup.existingRecheck')),
                    h('button', { key: 'confirm', type: 'submit', className: 'lv-btn-primary lv-setup-submit', disabled: busy || browsing || inspecting, 'aria-busy': busy ? 'true' : undefined },
                      busy ? t('setup.existingLoading') : t('setup.existingConfirm'),
                      busy ? null : h(Icon, { name: 'arrowUpRight', size: 16 })),
                  ]
                : h('button', { key: 'check', type: 'submit', className: 'lv-btn-primary lv-setup-submit', disabled: busy || browsing || inspecting, 'aria-busy': inspecting ? 'true' : undefined },
                    inspecting ? t('setup.existingChecking') : t('setup.existingCheck'),
                    inspecting ? null : h(Icon, { name: 'check', size: 16 })))
              : h('button', { type: 'submit', className: 'lv-btn-primary lv-setup-submit', disabled: busy || browsing, 'aria-busy': busy ? 'true' : undefined },
                  busy ? t('setup.creating') : t('setup.create'),
                  busy ? null : h(Icon, { name: 'arrowUpRight', size: 16 }))))) : null);
    }

﻿﻿    function SettingsDialog({ snapshot, isDemo, vaultPath, calendarView, dshOpen, dshWidth, refreshing, t, onClose, onSwitchVault, onUseDemo, onChangeView, onToggleDsh, onChangeDshWidth, onRefresh }) {
      const panelRef = useRef(null);
      const [path, setPath] = useState(vaultPath || '');
      const [browsing, setBrowsing] = useState(false);
      const [busy, setBusy] = useState(false);
      const [demoBusy, setDemoBusy] = useState(false);
      const [error, setError] = useState('');
      const [confirmReset, setConfirmReset] = useState(false);
      const [inspecting, setInspecting] = useState(false);
      const [inspectReport, setInspectReport] = useState(null);
      const [inspectError, setInspectError] = useState('');
      useDialogLifecycle(panelRef, onClose);
      const busyAll = busy || demoBusy || browsing;
      const vaultName = (snapshot && snapshot.vaultName) || t('demo');
      const displayPath = vaultPath || '';
      const widthPresets = [
        { value: 320, label: t('settings.dshWidthNarrow') },
        { value: 360, label: t('settings.dshWidthMedium') },
        { value: 440, label: t('settings.dshWidthWide') },
      ];
      const currentWidth = Number(dshWidth) || 360;
      const activeWidthPreset = widthPresets.reduce((best, preset) => {
        return Math.abs(currentWidth - preset.value) < Math.abs(currentWidth - best.value) ? preset : best;
      }, widthPresets[0]).value;

      async function browse() {
        if (busyAll) return;
        setBrowsing(true);
        setError('');
        try {
          const result = await postRaw({ action: 'pickFolder' });
          if (result && result.path) setPath(result.path);
        } catch (caught) {
          setError(fill(t('vault.error'), { message: caught && caught.message ? caught.message : t('error.unknown') }));
        }
        setBrowsing(false);
      }

      async function submit(event) {
        event.preventDefault();
        if (busyAll) return;
        const clean = path.trim();
        if (!clean) { setError(t('vault.errorPath')); return; }
        setBusy(true);
        setError('');
        let result;
        try { result = await onSwitchVault(clean); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('vault.error'), { message: result && result.error ? result.error : t('error.unknown') }));
      }

      async function demo(reset) {
        if (busyAll) return;
        if (reset && !confirmReset) { setConfirmReset(true); return; }
        setDemoBusy(true);
        setError('');
        setConfirmReset(false);
        let result;
        try { result = await onUseDemo({ reset }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setDemoBusy(false);
        if (!result || !result.ok) setError(fill(t('vault.error'), { message: result && result.error ? result.error : t('error.unknown') }));
      }

      async function runInspect(targetPath) {
        if (inspecting || busyAll) return;
        const clean = String(targetPath == null ? '' : targetPath).trim();
        setInspecting(true);
        setInspectError('');
        try {
          const result = await postRaw(clean ? { action: 'inspectVault', path: clean } : { action: 'inspectVault' });
          const report = result && result.report ? result.report : null;
          setInspectReport(report);
          if (!report) setInspectError(t('error.unknown'));
        } catch (caught) {
          setInspectReport(null);
          setInspectError(fill(t('inspect.error'), { message: caught && caught.message ? caught.message : t('error.unknown') }));
        }
        setInspecting(false);
      }

      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget && !busyAll) onClose(); } },
        h('div', { className: 'lv-dialog lv-switch-dialog lv-settings-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-settings-title', tabIndex: -1, ref: panelRef },
          h('div', { className: 'lv-case-topbar' },
            h('p', { className: 'lv-case-topbar-title', id: 'lv-settings-title' }, t('settings.title')),
            h('button', { type: 'button', className: 'lv-pill-btn', disabled: busyAll, onClick: onClose }, t('settings.close'))),
          h('div', { className: 'lv-dialog-body lv-settings-body' },
            h('p', { className: 'lv-dialog-desc' }, t('settings.lead')),
            h('section', { className: 'lv-settings-section', 'aria-labelledby': 'lv-settings-vault-title' },
              h('h3', { className: 'lv-settings-section-title', id: 'lv-settings-vault-title' }, t('settings.vaultSection')),
              h('div', { className: 'lv-settings-card' },
                h('div', { className: 'lv-settings-vault-head' },
                  h('div', { className: 'lv-settings-vault-info' },
                    h('span', { className: 'lv-settings-label' }, t('settings.currentVault')),
                    h('strong', { className: 'lv-settings-vault-name' }, vaultName),
                    h('code', { className: 'lv-settings-vault-path' }, displayPath || t('settings.pathEmpty'))),
                  h('div', { className: 'lv-settings-vault-side' },
                    isDemo ? h('span', { className: 'lv-demo' }, t('vault.demoBadge')) : null,
                    h('button', {
                      type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: inspecting, 'aria-busy': inspecting ? 'true' : undefined,
                      onClick: () => runInspect(''),
                    }, h(Icon, { name: 'check', size: 13 }), t('inspect.checkCurrent')))),
                h('form', { className: 'lv-settings-form', onSubmit: submit, noValidate: true },
                  h('label', { className: 'lv-field' },
                    h('span', { className: 'lv-field-label' }, t('vault.pathLabel')),
                    h('div', { className: 'lv-switch-field-row' },
                      h('input', {
                        className: 'lv-input', type: 'text', value: path, placeholder: t('vault.pathPlaceholder'),
                        spellCheck: false, autoComplete: 'off', disabled: busyAll, 'aria-label': t('vault.pathLabel'),
                        onChange: (event) => { setPath(event.target.value); if (error) setError(''); },
                      }),
                      h('button', { type: 'button', className: 'lv-btn-secondary', disabled: busyAll, onClick: browse },
                        h(Icon, { name: 'folder', size: 15 }), browsing ? t('vault.browsing') : t('vault.browse')))),
                  h('div', { className: 'lv-switch-actions' },
                    h('button', { type: 'button', className: 'lv-btn-secondary', disabled: busyAll || inspecting, 'aria-busy': inspecting ? 'true' : undefined, onClick: () => runInspect(path.trim()) },
                      h(Icon, { name: 'search', size: 15 }), inspecting ? t('setup.existingChecking') : t('inspect.checkPath')),
                    h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busyAll, 'aria-busy': busy ? 'true' : undefined },
                      h(Icon, { name: 'refresh', size: 15 }), busy ? t('vault.switching') : t('vault.confirm'))))),
              inspectError ? h('p', { className: 'lv-switch-error', role: 'alert' }, inspectError) : null,
              inspectReport ? h(VaultInspectReport, { report: inspectReport, t }) : null,
              error ? h('p', { className: 'lv-switch-error', role: 'alert' }, error) : null,
              h('div', { className: 'lv-switch-demo' },
                h('p', { className: 'lv-switch-demo-title' }, h(Icon, { name: 'folder', size: 15 }), t('vault.demoTitle')),
                h('p', { className: 'lv-switch-demo-note' }, t('vault.demoNote')),
                h('div', { className: 'lv-switch-actions' },
                  h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-soft-blue', disabled: busyAll, onClick: () => demo(false) },
                    h(Icon, { name: 'calendar', size: 15 }), demoBusy ? t('vault.demoLoading') : t('vault.demoLoad')),
                  isDemo ? h('button', { type: 'button', className: 'lv-btn-danger', disabled: busyAll, onClick: () => demo(true) },
                    h(Icon, { name: 'refresh', size: 15 }), confirmReset ? t('menu.confirmDelete') : t('vault.demoReset')) : null),
                confirmReset ? h('p', { className: 'lv-switch-demo-note' }, t('vault.resetConfirm')) : null)),
            h('section', { className: 'lv-settings-section', 'aria-labelledby': 'lv-settings-display-title' },
              h('h3', { className: 'lv-settings-section-title', id: 'lv-settings-display-title' }, t('settings.displaySection')),
              h('div', { className: 'lv-settings-card' },
                h('div', { className: 'lv-settings-row' },
                  h('span', { className: 'lv-settings-row-label' }, t('settings.calendarDefault')),
                  h('div', { className: 'lv-view-seg', role: 'group', 'aria-label': t('settings.calendarDefault') },
                    h('button', {
                      type: 'button', className: 'lv-view-seg-btn' + (calendarView !== 'week' ? ' is-active' : ''),
                      'aria-pressed': calendarView !== 'week' ? 'true' : 'false',
                      onClick: () => { if (typeof onChangeView === 'function') onChangeView('month'); },
                    }, t('calendar.viewMonth')),
                    h('button', {
                      type: 'button', className: 'lv-view-seg-btn' + (calendarView === 'week' ? ' is-active' : ''),
                      'aria-pressed': calendarView === 'week' ? 'true' : 'false',
                      onClick: () => { if (typeof onChangeView === 'function') onChangeView('week'); },
                    }, t('calendar.viewWeek')))),
                h('label', { className: 'lv-settings-row lv-settings-check' },
                  h('span', { className: 'lv-settings-row-label' }, t('settings.dshToggle')),
                  h('input', {
                    type: 'checkbox', checked: Boolean(dshOpen), 'aria-label': t('settings.dshToggle'),
                    onChange: () => { if (typeof onToggleDsh === 'function') onToggleDsh(); },
                  })),
                h('div', { className: 'lv-settings-row' },
                  h('span', { className: 'lv-settings-row-label' }, t('settings.dshWidthLabel')),
                  h('div', { className: 'lv-view-seg', role: 'group', 'aria-label': t('settings.dshWidthLabel') },
                    widthPresets.map(preset => h('button', {
                      key: preset.value, type: 'button',
                      className: 'lv-view-seg-btn' + (activeWidthPreset === preset.value ? ' is-active' : ''),
                      'aria-pressed': activeWidthPreset === preset.value ? 'true' : 'false',
                      onClick: () => { if (typeof onChangeDshWidth === 'function') onChangeDshWidth(preset.value); },
                    }, preset.label)))))),
            h('section', { className: 'lv-settings-section', 'aria-labelledby': 'lv-settings-sync-title' },
              h('h3', { className: 'lv-settings-section-title', id: 'lv-settings-sync-title' }, t('settings.syncSection')),
              h('div', { className: 'lv-settings-card' },
                h('div', { className: 'lv-settings-actions' },
                  h('button', {
                    type: 'button', className: 'lv-btn-secondary', disabled: Boolean(refreshing),
                    onClick: () => { if (typeof onRefresh === 'function') onRefresh(); },
                  }, h(Icon, { name: 'refresh', size: 15, className: refreshing ? 'lv-spin' : undefined }), refreshing ? t('refreshing') : t('settings.refreshNow'))),
                h('p', { className: 'lv-switch-demo-note' }, t('dialog.source')))))));
    }
    const SwitchVaultDialog = SettingsDialog;

    function LifeVaultFixedChatView(props) {
      return props.renderSlot('conversation.session', { view: 'chat' });
    }
    const LIFE_VAULT_CHAT_VIEW_SLOTS = { views: LifeVaultFixedChatView };

    function LifeVaultDshChatHost({ sessionId, useSession, useConversation, useSessions, renderFactorySlot, openConversation, t }) {
      const session = useSession(value => value);
      const conversation = useConversation(value => value);
      const active = Boolean(conversation && conversation.activeTargets && conversation.activeTargets.size > 0)
        || Boolean(session && ((!session.blank && !session.awaitingFirstTurn) || session.running));
      const shellPhase = active ? 'active' : (session && session.promptAttempted ? 'engaging' : 'blank');
      const summaryBlank = useSessions(state => sessionId === undefined ? undefined : (state.byId[sessionId] ? state.byId[sessionId].blank : undefined));
      const settling = Boolean(session && shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true);
      const hero = Boolean(session) && shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true);
      if (!session) {
        return h('div', { className: 'lv-dsh-empty' },
          h(Icon, { name: 'chat', size: 24 }),
          h('p', { className: 'lv-dsh-empty-title' }, t('dsh.emptyTitle')),
          h('p', { className: 'lv-dsh-empty-text' }, t('dsh.emptyText')),
          h('button', { type: 'button', className: 'lv-btn-primary', onClick: () => { if (typeof openConversation === 'function') openConversation(); } }, t('dsh.openFull')));
      }
      const phase = settling ? 'settling' : hero ? 'hero' : 'active';
      return renderFactorySlot('conversation.content', {
        variant: 'embedded', phase, hero,
        onWorkspaceSelected: async () => { if (typeof openConversation === 'function') openConversation(); },
      }, { slots: LIFE_VAULT_CHAT_VIEW_SLOTS });
    }

    function Workbench({ t, renderSlot, onOpenConversation, onEnsurePanel }) {
      const lang = t('locale');
      const [state, setState] = useState({ phase: 'loading' });
      const [isDemo, setIsDemo] = useState(false);
      const [vaultPath, setVaultPath] = useState('');
      const [switchOpen, setSwitchOpen] = useState(false);
      const [toolFeed, setToolFeed] = useState([]);
      const navigateRef = useRef(null);
      const [page, setPage] = useState('calendar');
      const [viewMonth, setViewMonth] = useState(null);
      const [monthBusy, setMonthBusy] = useState(false);
      const [calendarView, setCalendarView] = useState(() => {
        if (typeof window === 'undefined') return 'month';
        try {
          return window.localStorage.getItem('dsh.lifevault.applehig.calendarView') === 'week' ? 'week' : 'month';
        } catch (error) {
          return 'month';
        }
      });
      const [weekStart, setWeekStart] = useState(null);
      const [reloadNonce, setReloadNonce] = useState(0);
      const [openCaseId, setOpenCaseId] = useState(null);
      const [openCaseEventId, setOpenCaseEventId] = useState(null);
      const [newCaseOpen, setNewCaseOpen] = useState(false);
      const [openCustomerId, setOpenCustomerId] = useState(null);
      const [customerStartEdit, setCustomerStartEdit] = useState(false);
      const [newCustomerOpen, setNewCustomerOpen] = useState(false);
      const [openRoutineId, setOpenRoutineId] = useState(null);
      const [newRoutineOpen, setNewRoutineOpen] = useState(false);
      const [dayDialogDate, setDayDialogDate] = useState(null);
      const [editSelfEventId, setEditSelfEventId] = useState(null);
      const [cardMenu, setCardMenu] = useState(null);
      const [editCaseId, setEditCaseId] = useState(null);
      const [busyTaskId, setBusyTaskId] = useState(null);
      const [notice, setNotice] = useState(null);
      const [refreshing, setRefreshing] = useState(false);
      const [dshOpen, setDshOpen] = useState(() => {
        if (typeof window === 'undefined') return true;
        try {
          const saved = window.localStorage.getItem('dsh.lifevault.applehig.chatDock');
          if (saved === 'open') return true;
          if (saved === 'closed') return false;
        } catch (error) {}
        return window.innerWidth >= 1180;
      });
      const [dshWidth, setDshWidth] = useState(() => {
        if (typeof window === 'undefined') return 340;
        try {
          const saved = Number(window.localStorage.getItem('dsh.lifevault.applehig.chatDockWidth'));
          if (Number.isFinite(saved) && saved >= 300 && saved <= 480) return Math.round(saved);
        } catch (error) {}
        return 340;
      });
      const [todoPanelOpen, setTodoPanelOpen] = useState(() => {
        try { return window.localStorage.getItem('dsh.lifevault.applehig.todoPanel') !== 'closed'; }
        catch (error) { return true; }
      });
      const shellRef = useRef(null);
      const dshResizeRef = useRef(null);
      useEffect(() => {
        try { window.localStorage.setItem('dsh.lifevault.applehig.chatDock', dshOpen ? 'open' : 'closed'); } catch (error) {}
      }, [dshOpen]);
      useEffect(() => {
        try { window.localStorage.setItem('dsh.lifevault.applehig.calendarView', calendarView); } catch (error) {}
      }, [calendarView]);
      useEffect(() => {
        try { window.localStorage.setItem('dsh.lifevault.applehig.chatDockWidth', String(dshWidth)); } catch (error) {}
      }, [dshWidth]);
      useEffect(() => {
        try { window.localStorage.setItem('dsh.lifevault.applehig.todoPanel', todoPanelOpen ? 'open' : 'closed'); }
        catch (error) {}
      }, [todoPanelOpen]);
      function handleDshResizeDown(event) {
        if (event.button !== undefined && event.button !== 0) return;
        dshResizeRef.current = { pointerId: event.pointerId, startX: event.clientX, startWidth: dshWidth };
        if (event.currentTarget && typeof event.currentTarget.setPointerCapture === 'function') {
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) {}
        }
        event.preventDefault();
      }
      function handleDshResizeMove(event) {
        const current = dshResizeRef.current;
        if (!current || event.pointerId !== current.pointerId) return;
        const next = Math.max(300, Math.min(480, Math.round(current.startWidth + (event.clientX - current.startX))));
        setDshWidth(next);
      }
      function handleDshResizeUp(event) {
        const current = dshResizeRef.current;
        if (!current || event.pointerId !== current.pointerId) return;
        dshResizeRef.current = null;
        if (event.currentTarget && typeof event.currentTarget.releasePointerCapture === 'function') {
          try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (error) {}
        }
      }
      function handleDshResizeCancel() {
        dshResizeRef.current = null;
      }
      function handleDshResizeKey(event) {
        if (event.key === 'ArrowLeft' || event.key === 'Home') {
          event.preventDefault();
          setDshWidth(width => event.key === 'Home' ? 300 : Math.max(300, width - 16));
        } else if (event.key === 'ArrowRight' || event.key === 'End') {
          event.preventDefault();
          setDshWidth(width => event.key === 'End' ? 480 : Math.min(480, width + 16));
        }
      }
      const modalOpen = Boolean(openCaseId || openCustomerId || openRoutineId || newCaseOpen || newCustomerOpen || newRoutineOpen || dayDialogDate || editSelfEventId || editCaseId || switchOpen);

      useEffect(() => {
        const node = shellRef.current;
        if (!node) return;
        if (modalOpen) {
          node.setAttribute('inert', '');
          node.setAttribute('aria-hidden', 'true');
        } else {
          node.removeAttribute('inert');
          node.removeAttribute('aria-hidden');
        }
      }, [modalOpen]);

      useEffect(() => {
        let cancelled = false;
        setState({ phase: 'loading' });
        getSnapshot().then(snapshot => {
          if (cancelled) return;
          setState({ phase: 'ready', snapshot });
          setViewMonth(snapshot.month);
          const reply = snapshot.__reply || {};
          setIsDemo(reply.isDemo === true || snapshot.isDemo === true);
          setVaultPath(reply.vaultPath || '');
          const prefView = reply.prefs && reply.prefs.calendarView;
          if (prefView === 'month' || prefView === 'week') setCalendarView(prefView);
        }).catch(error => {
          if (cancelled) return;
          if (error && error.code === 'vault-not-configured') setState({ phase: 'setup' });
          else setState({ phase: 'error', message: error && error.message ? error.message : String(error) });
        });
        return () => { cancelled = true; };
      }, [reloadNonce]);

      useEffect(() => {
        if (typeof EventSource !== 'function') return undefined;
        let source;
        try { source = new EventSource(API + '/events'); } catch (error) { return undefined; }
        const parseEvent = (event) => { try { return JSON.parse(event.data); } catch (error) { return null; } };
        const onVaultUpdated = (event) => {
          const data = parseEvent(event);
          if (!data || !data.snapshot) return;
          attachReplyMeta(data.snapshot, data);
          setState({ phase: 'ready', snapshot: data.snapshot });
          setIsDemo(data.isDemo === true || data.snapshot.isDemo === true);
          if (data.vaultPath) setVaultPath(data.vaultPath);
          const prefView = data.prefs && data.prefs.calendarView;
          if (prefView === 'month' || prefView === 'week') setCalendarView(prefView);
          if (data.action !== 'setPrefs' && data.source === 'agent') {
            setNotice({ kind: 'success', text: t('agent.updated'), nonce: Date.now() });
          }
        };
        const onNavigate = (event) => {
          const data = parseEvent(event);
          if (!data || !data.navigation) return;
          if (navigateRef.current) navigateRef.current(data.navigation);
        };
        const onToolActivity = (event) => {
          const data = parseEvent(event);
          if (!data) return;
          const item = {
            key: String(data.nonce || Date.now()) + ':' + String(data.tool || '') + ':' + String(data.status || '') + ':' + Date.now() + ':' + Math.round(Math.random() * 100000),
            tool: data.tool || '',
            status: data.status === 'error' ? 'error' : (data.status === 'running' ? 'running' : 'done'),
            summary: data.summary || '',
            args: data.args || null,
            time: Date.now(),
          };
          setToolFeed(current => current.concat([item]).slice(-12));
        };
        source.addEventListener('vault_updated', onVaultUpdated);
        source.addEventListener('navigate', onNavigate);
        source.addEventListener('tool_activity', onToolActivity);
        return () => {
          try {
            source.removeEventListener('vault_updated', onVaultUpdated);
            source.removeEventListener('navigate', onNavigate);
            source.removeEventListener('tool_activity', onToolActivity);
            source.close();
          } catch (error) {}
        };
      }, [t]);

      useEffect(() => {
        if (!notice || notice.kind === 'error') return undefined;
        const timer = window.setTimeout(() => setNotice(null), 4200);
        return () => window.clearTimeout(timer);
      }, [notice]);

      const closeCase = useCallback(() => { setOpenCaseId(null); setOpenCaseEventId(null); }, []);
      const closeNewCase = useCallback(() => { setNewCaseOpen(false); }, []);
      const closeNewRoutine = useCallback(() => { setNewRoutineOpen(false); }, []);
      const closeCustomer = useCallback(() => { setOpenCustomerId(null); setCustomerStartEdit(false); }, []);
      const closeNewCustomer = useCallback(() => setNewCustomerOpen(false), []);
      const retry = useCallback(() => { setState({ phase: 'loading' }); setReloadNonce(value => value + 1); }, []);

      if (state.phase === 'loading') return h(LoadingView, { t });
      if (state.phase === 'setup') return h(VaultSetupView, {
        t,
        onReady: (snapshot) => {
          setPage('calendar');
          setState({ phase: 'ready', snapshot });
          setViewMonth(snapshot.month);
          const reply = snapshot.__reply || {};
          setIsDemo(reply.isDemo === true || snapshot.isDemo === true);
          setVaultPath(reply.vaultPath || '');
          const prefView = reply.prefs && reply.prefs.calendarView;
          if (prefView === 'month' || prefView === 'week') setCalendarView(prefView);
        },
      });
      if (state.phase === 'error') return h(ErrorView, { message: state.message, t, onRetry: retry });

      const snapshot = state.snapshot;
      const cases = snapshot.cases || [];
      const customers = snapshot.customers || [];
      const openCases = cases.filter(item => !isClosed(item));
      const todayDay = snapshot.todayDay || { date: snapshot.today, tasks: [] };
      const todayTasks = todayDay.tasks || [];
      const todayDone = todayTasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const todayTotal = todayTasks.length;
      const pendingToday = todayTotal - todayDone;
      const nextCase = sortCasesByDue(openCases.filter(item => !item.completed && item.due && item.due >= snapshot.today))[0] || null;
      const openCase = openCaseId ? cases.find(item => item.id === openCaseId) || null : null;
      const editCase = editCaseId ? cases.find(item => item.id === editCaseId) || null : null;
      const openCustomer = openCustomerId ? customers.find(item => item.id === openCustomerId) || null : null;
      const editSelfEvent = editSelfEventId ? (snapshot.selfEvents || []).find(item => item.id === editSelfEventId) || null : null;
      const tagOptions = Array.from(new Set([
        ...cases.map(item => String(item.tag || '').trim()),
        ...customers.flatMap(item => customerTags(item)),
      ].filter(Boolean))).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
      const routines = Array.isArray(snapshot.routines) ? snapshot.routines : [];
      const openRoutine = openRoutineId ? routines.find(item => item.id === openRoutineId) || null : null;
      const routineCategories = Array.from(new Set(routines.map(item => item.category || t('todos.uncategorized'))));
      const month = snapshot.month || (viewMonth || snapshot.today.slice(0, 7));

      function applyReply(nextSnapshot, meta) {
        if (!nextSnapshot || typeof nextSnapshot !== 'object') return;
        const reply = meta || nextSnapshot.__reply || {};
        setState({ phase: 'ready', snapshot: nextSnapshot });
        setIsDemo(reply.isDemo === true || nextSnapshot.isDemo === true);
        if (reply.vaultPath) setVaultPath(reply.vaultPath);
        const prefView = reply.prefs && reply.prefs.calendarView;
        if (prefView === 'month' || prefView === 'week') setCalendarView(prefView);
      }

      async function switchVaultTo(path) {
        try {
          const body = await postRaw({ action: 'switchVault', path });
          if (!body || !body.snapshot) return { ok: false, error: t('error.unknown') };
          attachReplyMeta(body.snapshot, body);
          applyReply(body.snapshot, body);
          setViewMonth(body.snapshot.month);
          setSwitchOpen(false);
          setOpenCaseId(null);
          setOpenCustomerId(null);
          setDayDialogDate(null);
          setOpenRoutineId(null);
          setNotice({ kind: 'success', text: t('vault.noticeSwitched'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function useDemoVaultAction(options) {
        const reset = Boolean(options && options.reset);
        try {
          const body = await postRaw({ action: 'useDemoVault', reset });
          if (!body || !body.snapshot) return { ok: false, error: t('error.unknown') };
          attachReplyMeta(body.snapshot, body);
          applyReply(body.snapshot, body);
          setViewMonth(body.snapshot.month);
          setSwitchOpen(false);
          setOpenCaseId(null);
          setOpenCustomerId(null);
          setDayDialogDate(null);
          setOpenRoutineId(null);
          setNotice({ kind: 'success', text: reset ? t('vault.noticeDemoReset') : t('vault.noticeDemo'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function completeCaseEvent(eventId) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'completeCase', id: openCaseId, eventId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.caseCompleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function uncompleteCaseEvent(eventId) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'uncompleteCase', id: openCaseId, eventId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.caseUpdated'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function toggleHistoryRecordItem(recordId, done) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'toggleHistoryRecord', id: openCaseId, recordId, done }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function updateCaseDetails(details) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'updateCaseMeta', id: openCaseId, details }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.caseUpdated'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function deleteOpenCase() {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'deleteCase', id: openCaseId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenCaseId(null);
          setOpenCaseEventId(null);
          setNotice({ kind: 'success', text: t('notice.caseDeleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function deleteCustomerById(id) {
        try {
          const nextSnapshot = await postAction({ action: 'deleteCustomer', id }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          if (openCustomerId === id) { setOpenCustomerId(null); setCustomerStartEdit(false); }
          if (newCustomerOpen) setNewCustomerOpen(false);
          setNotice({ kind: 'success', text: t('notice.customerDeleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function deleteRoutineById(id) {
        try {
          const nextSnapshot = await postAction({ action: 'deleteRoutine', id }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          if (openRoutineId === id) setOpenRoutineId(null);
          setNotice({ kind: 'success', text: t('notice.routineDeleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function loadMonth(target, afterLoad) {
        if (!target || monthBusy) return false;
        setMonthBusy(true);
        try {
          const nextSnapshot = await getSnapshot(target);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setViewMonth(nextSnapshot.month);
          if (typeof afterLoad === 'function') afterLoad(nextSnapshot);
          setNotice(null);
          return true;
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.monthFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now(), retry: () => loadMonth(target, afterLoad) });
          return false;
        } finally {
          setMonthBusy(false);
        }
      }

      function changeMonth(delta) {
        if (!viewMonth) return;
        loadMonth(shiftMonth(viewMonth, delta));
      }

      function activeWeekStart() {
        const monthValue = snapshot.month || month;
        return weekStart || weekStartForMonth(monthValue, snapshot.today);
      }

      function stepWeek(delta) {
        if (monthBusy) return;
        const target = addDays(activeWeekStart(), delta * 7);
        if (snapshotHasWeek(snapshot, target)) {
          setWeekStart(target);
          return;
        }
        loadMonth(target.slice(0, 7), () => setWeekStart(target));
      }

      function stepPeriod(delta) {
        if (calendarView === 'week') stepWeek(delta);
        else changeMonth(delta);
      }

      function persistCalendarView(nextView) {
        setCalendarView(nextView);
        try {
          const request = postAction({ action: 'setPrefs', calendarView: nextView }, viewMonth || month);
          if (request && typeof request.catch === 'function') request.catch(() => {});
        } catch (error) {}
      }

      function changeCalendarView(nextView) {
        if (nextView !== 'month' && nextView !== 'week') return;
        if (nextView === calendarView) return;
        if (nextView === 'month') {
          persistCalendarView('month');
          return;
        }
        const targetMonth = snapshot.month || month;
        const start = weekStartForMonth(targetMonth, snapshot.today);
        if (snapshotHasWeek(snapshot, start)) {
          setWeekStart(start);
          persistCalendarView('week');
        } else {
          loadMonth(start.slice(0, 7), () => { setWeekStart(start); persistCalendarView('week'); });
        }
      }

      function goToday() {
        const currentMonth = snapshot.today.slice(0, 7);
        setPage('calendar');
        if (calendarView === 'week') {
          const target = mondayOf(snapshot.today);
          if (snapshotHasWeek(snapshot, target)) setWeekStart(target);
          else loadMonth(currentMonth, () => setWeekStart(target));
          return;
        }
        if (month !== currentMonth) loadMonth(currentMonth);
      }

      async function refresh() {
        if (refreshing) return;
        setRefreshing(true);
        try {
          const nextSnapshot = await getSnapshot(viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setViewMonth(nextSnapshot.month);
          setNotice({ kind: 'success', text: t('notice.refreshed'), nonce: Date.now() });
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.refreshFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now(), retry: refresh });
        } finally {
          setRefreshing(false);
        }
      }

      async function toggleTask(task) {
        if (busyTaskId !== null) return;
        setBusyTaskId(task.id);
        try {
          const nextSnapshot = await postAction({ action: 'toggleTask', id: task.id, done: !task.done }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice(null);
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.taskFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now(), retry: () => toggleTask(task) });
        } finally {
          setBusyTaskId(null);
        }
      }

      async function saveCase(payload) {
        try {
          const data = Object.assign({}, payload);
          const intent = data.intent;
          delete data.intent;
          const action = intent === 'add' ? 'addCaseEvent' : 'updateCase';
          const nextSnapshot = await postAction(Object.assign({ action, id: openCaseId }, data), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function saveCaseMeta(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateCaseMeta' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setEditCaseId(null);
          setNotice({ kind: 'success', text: t('notice.caseUpdated'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
        }
      }

      async function deleteFromMenu(menu) {
        try {
          let payload;
          let text;
          if (menu.kind === 'case') { payload = { action: 'deleteCase', id: menu.item.id }; text = t('notice.caseDeleted'); }
          else if (menu.kind === 'customer') { payload = { action: 'deleteCustomer', id: menu.item.id }; text = t('notice.customerDeleted'); }
          else if (menu.kind === 'routine') { payload = { action: 'deleteRoutine', id: menu.item.id }; text = t('notice.routineDeleted'); }
          else return { ok: false, error: t('error.unknown') };
          const nextSnapshot = await postAction(payload, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text, nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      function openCaseMenu(item, point) {
        const heading = caseCardText(item);
        setCardMenu({
          kind: 'case', item, x: point.x, y: point.y, trigger: point.trigger,
          label: [heading.name, heading.subtitle].filter(Boolean).join('｜'),
        });
      }
      function openCustomerMenu(item, point) {
        setCardMenu({
          kind: 'customer', item, x: point.x, y: point.y, trigger: point.trigger,
          label: item.name, linkedCount: casesForCustomer(cases, item).length,
        });
      }
      function openRoutineMenu(item, point) {
        setCardMenu({
          kind: 'routine', item, x: point.x, y: point.y, trigger: point.trigger,
          label: item.title,
        });
      }

      async function saveHistoryRecord(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateHistoryRecord', id: openCaseId }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function deleteCaseEvent(eventId) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'deleteCaseEvent', id: openCaseId, eventId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function deleteHistoryRecord(recordId) {
        if (!openCaseId) return { ok: false, error: t('notice.caseMissing') };
        try {
          const nextSnapshot = await postAction({ action: 'deleteHistoryRecord', id: openCaseId, recordId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function markCaseClosed(note) {
        try {
          const nextSnapshot = await postAction({ action: 'closeCase', id: openCaseId, note }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenCaseId(null);
          setOpenCaseEventId(null);
          setNotice({ kind: 'success', text: t('notice.caseClosed'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function markCaseReopened() {
        try {
          const nextSnapshot = await postAction({ action: 'reopenCase', id: openCaseId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenCaseId(null);
          setOpenCaseEventId(null);
          setNotice({ kind: 'success', text: t('notice.caseReopened'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function saveRoutine(payload) {
        try {
          const action = payload && payload.id ? 'updateRoutine' : 'createRoutine';
          const nextSnapshot = await postAction(Object.assign({ action }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenRoutineId(null);
          setNewRoutineOpen(false);
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function renameRoutineCategory(from, to) {
        try {
          const nextSnapshot = await postAction({ action: 'renameRoutineCategory', from, to }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: fill(t('todos.categoryRenamed'), { from, to }), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function showDay(date) {
        if (monthBusy) return;
        const existing = (snapshot.days || []).find(day => day.date === date);
        if (existing) { setDayDialogDate(date); return; }
        const targetMonth = date.slice(0, 7);
        if (targetMonth === month) { setDayDialogDate(date); return; }
        setMonthBusy(true);
        try {
          const nextSnapshot = await getSnapshot(targetMonth);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setViewMonth(nextSnapshot.month);
          setNotice(null);
          setDayDialogDate(date);
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.monthFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now(), retry: () => showDay(date) });
        } finally {
          setMonthBusy(false);
        }
      }

      async function createCase(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'createCase' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNewCaseOpen(false);
          setPage('cases');
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
        }
      }

      async function submitAddEvent(payload) {
        try {
          let action; let body; let text;
          if (payload.binding === 'self') {
            action = 'addSelfEvent';
            body = { title: payload.title, date: payload.date, allDay: payload.allDay, startTime: payload.startTime, endTime: payload.endTime, note: payload.note,
              repeat: Boolean(payload.repeat), repeatMode: payload.repeatMode, daysOfWeek: payload.daysOfWeek, repeatInterval: payload.repeatInterval, repeatCount: payload.repeatCount };
            text = t('notice.selfEventAdded');
          } else if (payload.binding === 'customer') {
            action = 'addCustomerVisit';
            body = { id: payload.customerId, date: payload.date, title: payload.title, note: payload.note, allDay: payload.allDay, startTime: payload.startTime, endTime: payload.endTime };
            text = t('notice.visitAdded');
          } else {
            action = 'addCaseEvent';
            body = { id: payload.caseId, next: payload.title, due: payload.date, allDay: payload.allDay, startTime: payload.startTime, endTime: payload.endTime, note: payload.note, syncToCustomer: payload.syncToCustomer !== false };
            text = t('notice.eventAdded');
          }
          const nextSnapshot = await postAction(Object.assign({ action }, body), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text, nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
        }
      }

      async function saveSelfEvent(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateSelfEvent' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setEditSelfEventId(null);
          setNotice({ kind: 'success', text: t('notice.selfEventUpdated'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
        }
      }

      async function deleteSelfEvent(id) {
        try {
          const nextSnapshot = await postAction({ action: 'deleteSelfEvent', id }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setEditSelfEventId(null);
          setNotice({ kind: 'success', text: t('notice.selfEventDeleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
        }
      }

      async function saveCustomer(payload) {
        try {
          const action = payload && payload.id ? 'updateCustomer' : 'createCustomer';
          const nextSnapshot = await postAction(Object.assign({ action }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenCustomerId(null);
          setCustomerStartEdit(false);
          setNewCustomerOpen(false);
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      function visitFailure(error) {
        if (error && error.code === 'customer-not-found') return { ok: false, error: t('notice.visitMissing'), code: error.code };
        if (error && error.code === 'visit-not-found') return { ok: false, error: t('customers.visitNotFound'), code: error.code };
        return { ok: false, error: error && error.message ? error.message : String(error), code: error && error.code ? error.code : undefined };
      }

      async function addCustomerVisit(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'addCustomerVisit' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.visitAdded'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return visitFailure(error);
        }
      }

      async function updateCustomerVisit(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateCustomerVisit' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.visitUpdated'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return visitFailure(error);
        }
      }

      async function deleteCustomerVisit(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'deleteCustomerVisit' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.visitDeleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return visitFailure(error);
        }
      }

      async function deleteTag(tag) {
        try {
          const nextSnapshot = await postAction({ action: 'deleteTag', tag }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: fill(t('notice.tagDeleted'), { tag }), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return {
            ok: false,
            error: error && error.code === 'tag-not-found' ? t('tags.notFound') : (error && error.message ? error.message : String(error)),
            code: error && error.code ? error.code : undefined,
          };
        }
      }

      function openCustomerDialog(id) {
        setOpenCaseId(null);
        setOpenCaseEventId(null);
        setCustomerStartEdit(false);
        setOpenCustomerId(id);
      }

      function showCustomer(id) {
        openCustomerDialog(id);
        setPage('customers');
      }

      function showCase(id) {
        setOpenCustomerId(null);
        setPage('cases');
        setOpenCaseId(id);
        setOpenCaseEventId(null);
      }

      function handleNavigate(nav) {
        if (!nav || typeof nav !== 'object') return;
        if (typeof onEnsurePanel === 'function') onEnsurePanel();
        setDayDialogDate(null);
        setOpenCaseId(null);
        setOpenCaseEventId(null);
        setOpenCustomerId(null);
        setCustomerStartEdit(false);
        setOpenRoutineId(null);
        setNewCaseOpen(false);
        setNewCustomerOpen(false);
        setNewRoutineOpen(false);
        setEditCaseId(null);
        setEditSelfEventId(null);
        setSwitchOpen(false);
        setCardMenu(null);
        if (nav.page === 'calendar' || nav.page === 'cases' || nav.page === 'todos' || nav.page === 'customers') setPage(nav.page);
        if (typeof nav.month === 'string' && /^\d{4}-\d{2}$/.test(nav.month) && nav.month !== month) {
          loadMonth(nav.month);
        }
        if (typeof nav.date === 'string' && isValidDate(nav.date)) {
          setPage('calendar');
          setDayDialogDate(nav.date);
        }
        if (nav.caseId) {
          setOpenCustomerId(null);
          setPage('cases');
          setOpenCaseId(nav.caseId);
          setOpenCaseEventId(null);
        }
        if (nav.customerId) {
          setOpenCaseId(null);
          setOpenCaseEventId(null);
          setCustomerStartEdit(false);
          setPage('customers');
          setOpenCustomerId(nav.customerId);
        }
      }
      navigateRef.current = handleNavigate;

      function scrollToCalendar() {
        const target = document.getElementById('lv-calendar-title');
        if (!target) return;
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }

      function toggleTodoPanel() {
        setTodoPanelOpen(open => !open);
      }

      async function viewCalendar(date) {
        setOpenCaseId(null);
        setOpenCaseEventId(null);
        setDayDialogDate(null);
        setPage('calendar');
        const targetMonth = typeof date === 'string' && /^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : null;
        if (targetMonth && targetMonth !== month) await loadMonth(targetMonth);
        window.setTimeout(() => {
          const node = typeof date === 'string' ? document.getElementById('lv-day-' + date) : null;
          if (node && typeof node.focus === 'function' && (typeof node.getClientRects !== 'function' || node.getClientRects().length > 0)) node.focus();
          else scrollToCalendar();
        }, 0);
      }

      const stats = h('div', { className: 'lv-stats' },
        h('div', { className: 'lv-stat lv-stat--blue' },
          h('p', { className: 'lv-stat-label' }, h(Icon, { name: 'folder', size: 13 }), t('stats.open')),
          h('div', { className: 'lv-stat-value' }, openCases.length),
          h('p', { className: 'lv-stat-note' }, fill(t('stats.openNote'), { total: cases.length, closed: cases.length - openCases.length }))),
        h('div', { className: 'lv-stat lv-stat--blue' },
          h('p', { className: 'lv-stat-label' }, h(Icon, { name: 'calendar', size: 13 }), t('stats.next')),
          h('div', { className: 'lv-stat-value lv-stat-value--date' }, nextCase ? shortDate(nextCase.due, lang) : '—'),
          h('p', { className: 'lv-stat-note' }, nextCase ? fill(t('stats.nextNote'), { customer: customerName(nextCase), next: nextCase.next }) : t('stats.nextNone'))),
        h('button', {
          type: 'button', className: 'lv-stat lv-stat--amber lv-stat--action' + (todoPanelOpen ? '' : ' is-collapsed'),
          onClick: toggleTodoPanel,
          'aria-expanded': todoPanelOpen ? 'true' : 'false',
          'aria-controls': 'lv-todo-panel',
          title: todoPanelOpen ? t('stats.collapseTodoAria') : t('stats.expandTodoAria'),
          'aria-label': t('stats.today') + ' ' + (todayTotal > 0 ? pendingToday + ' ' + t('stats.todayUnit') : t('stats.todayNone')) + ' · ' + (todoPanelOpen ? t('stats.collapseTodoAria') : t('stats.expandTodoAria')),
        },
          h('span', { className: 'lv-stat-label' }, h(Icon, { name: 'clock', size: 13 }), t('stats.today'),
            h('span', { className: 'lv-stat-go', 'aria-hidden': 'true' },
              h('span', null, todoPanelOpen ? t('stats.collapseTodo') : t('stats.expandTodo')),
              h(Icon, { name: todoPanelOpen ? 'chevronRight' : 'chevronLeft', size: 13 }))),
          h('span', { className: 'lv-stat-value' }, todayTotal > 0 ? String(pendingToday) : '—', todayTotal > 0 ? h('span', { className: 'lv-stat-unit' }, t('stats.todayUnit')) : null),
          h('span', { className: 'lv-stat-note' }, todayTotal > 0 ? fill(t('stats.todayNote'), { total: todayTotal, done: todayDone }) : t('stats.todayNone'))));

      const header = h('header', { className: 'lv-header' },
        h('div', { className: 'lv-heading' },
          h('h1', { className: 'lv-title' }, t('title'))),
        h('div', { className: 'lv-head-actions' },
          h('span', { className: 'lv-today-pill', title: longDate(snapshot.today, lang) },
            h(Icon, { name: 'calendar', size: 14 }), t('todayChip') + ' · ' + monthDay(snapshot.today, lang)),
          h('button', {
            type: 'button', className: 'lv-refresh-btn', onClick: refresh, disabled: refreshing,
            'aria-label': refreshing ? t('refreshing') : t('refresh'),
          }, h(Icon, { name: 'refresh', size: 14, className: refreshing ? 'lv-spin' : undefined }),
            h('span', { className: 'lv-refresh-label' }, refreshing ? t('refreshing') : t('refresh'))),
          h('button', {
            type: 'button', className: 'lv-vault-btn lv-settings-btn',
            onClick: () => setSwitchOpen(true), title: t('settings.open'), 'aria-label': t('settings.open'),
          }, h(Icon, { name: 'settings', size: 15 }), t('settings.open')),
          h('button', {
            type: 'button',
            className: 'lv-head-ai-btn' + (dshOpen ? ' is-active' : ''),
            onClick: () => setDshOpen(open => !open),
            'aria-expanded': dshOpen ? 'true' : 'false',
            'aria-controls': dshOpen ? 'lv-dsh-dock' : undefined,
            title: dshOpen ? t('dsh.close') : t('dsh.open'),
            'aria-label': dshOpen ? t('dsh.close') : t('dsh.open'),
          }, h(Icon, { name: 'chat', size: 15 }), h('span', null, t('dsh.open')))));

      const toolFeedBar = toolFeed.length ? h('div', { className: 'lv-tool-feed', role: 'status', 'aria-live': 'polite', 'aria-label': t('agent.toolsTitle') },
        h('div', { className: 'lv-tool-feed-head' },
          h('span', null, t('agent.toolsTitle')),
          h('button', { type: 'button', className: 'lv-tool-clear', onClick: () => setToolFeed([]) }, t('agent.clear'))),
        toolFeed.map(item => h('div', { key: item.key, className: 'lv-tool-item is-' + item.status },
          h('span', { className: 'lv-tool-status is-' + item.status, 'aria-hidden': 'true' },
            item.status === 'running'
              ? h('span', { className: 'lv-spinner lv-tool-spinner' })
              : h(Icon, { name: item.status === 'error' ? 'alert' : 'check', size: 13, strokeWidth: 2.2 })),
          h('span', { className: 'lv-tool-name' }, toolActivityLabel(item.tool, t)),
          h('span', { className: 'lv-tool-summary', title: toolActivitySummary(item) }, toolActivitySummary(item) || t('agent.' + item.status))))) : null;

      const dshDock = dshOpen ? h('aside', { id: 'lv-dsh-dock', className: 'lv-dsh-dock', 'aria-label': t('dsh.dockAria') },
        h('div', { className: 'lv-dsh-head' },
          h('div', { className: 'lv-dsh-title' }, h(Icon, { name: 'chat', size: 16 }), h('span', null, t('dsh.title'))),
          h('div', { className: 'lv-dsh-actions' },
            h('button', { type: 'button', className: 'lv-icon-btn', title: t('refresh'), 'aria-label': refreshing ? t('refreshing') : t('refresh'), disabled: refreshing, onClick: refresh },
              h(Icon, { name: 'refresh', size: 15, className: refreshing ? 'lv-spin' : undefined })),
            h('button', { type: 'button', className: 'lv-icon-btn', title: t('dsh.expand'), 'aria-label': t('dsh.expandAria'), onClick: () => { if (typeof onOpenConversation === 'function') onOpenConversation(); } },
              h(Icon, { name: 'arrowUpRight', size: 15 })),
            h('button', { type: 'button', className: 'lv-icon-btn', title: t('dsh.close'), 'aria-label': t('dsh.close'), onClick: () => setDshOpen(false) },
              h(Icon, { name: 'close', size: 16 })))),
        toolFeedBar,
        h('p', { className: 'lv-dsh-hint' }, t('dsh.hint')),
        h('div', { className: 'lv-dsh-chat' }, typeof renderSlot === 'function'
          ? renderSlot('lifevault.applehig.chat', { t, openConversation: onOpenConversation })
          : h('p', { className: 'lv-dsh-empty-text' }, t('dsh.emptyText')))) : null;
      const dshResizer = dshOpen ? h('div', {
        className: 'lv-dsh-resizer', role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('dsh.resizeAria'),
        'aria-valuemin': 300, 'aria-valuemax': 480, 'aria-valuenow': Math.round(dshWidth), tabIndex: 0,
        onPointerDown: handleDshResizeDown, onPointerMove: handleDshResizeMove, onPointerUp: handleDshResizeUp, onPointerCancel: handleDshResizeCancel, onKeyDown: handleDshResizeKey,
      }) : null;
      const dshScrim = dshOpen ? h('button', { type: 'button', className: 'lv-dsh-scrim', tabIndex: -1, 'aria-hidden': 'true', onClick: () => setDshOpen(false) }) : null;
      return h('div', { className: 'lv-page has-workbench' + (dshOpen ? ' has-dsh' : ''), lang },
        h('style', null, CSS),
        h('a', { className: 'lv-skip-link', href: '#lv-main-panel' }, t('skipToContent')),
        h('div', { className: 'lv-workbench', ref: shellRef, style: { '--lv-dsh-width': dshWidth + 'px' } },
          dshScrim,
          dshDock,
          dshResizer,
          h('div', { className: 'lv-page-scroll' },
            h('div', { className: 'lv-shell' },
          header,
          h(PageTabs, { page, onChange: setPage, t }),
          h('div', { className: 'lv-tabpanel', id: 'lv-main-panel', role: 'tabpanel', 'aria-labelledby': 'lv-tab-' + page, tabIndex: -1 },
            showStatsForPage(page) ? stats : null,
            h('div', { className: 'lv-page-slot lv-page-slot--calendar', hidden: page !== 'calendar' }, h(CalendarPage, {
              snapshot, t, lang, monthBusy,
              view: calendarView,
              weekStart,
              onChangeView: changeCalendarView,
              onPrev: () => stepPeriod(-1),
              onNext: () => stepPeriod(1),
              onToday: goToday,
              onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); },
              onOpenCustomer: (id) => { setDayDialogDate(null); openCustomerDialog(id); },
              onOpenSelfEvent: (id) => { setDayDialogDate(null); setEditSelfEventId(id); },
              onOpenDay: (date) => showDay(date),
              busyTaskId,
              onToggleTask: toggleTask,
              todoPanelOpen,
            })),
            h('div', { className: 'lv-page-slot lv-page-slot--cases', hidden: page !== 'cases' }, h(CasesSection, {
              cases, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
              onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); },
              onHoldCase: openCaseMenu,
              onCreate: () => setNewCaseOpen(true),
              onDeleteTag: deleteTag,
            })),
            h('div', { className: 'lv-page-slot lv-page-slot--todos', hidden: page !== 'todos' }, h(TodosSection, {
              routines, t, lang, today: snapshot.today,
              onOpen: (id) => setOpenRoutineId(id),
              onHoldRoutine: openRoutineMenu,
              onCreate: () => setNewRoutineOpen(true),
              onRenameCategory: renameRoutineCategory,
            })),
            h('div', { className: 'lv-page-slot lv-page-slot--customers', hidden: page !== 'customers' }, h(CustomersSection, {
              customers, cases, t, lang, today: snapshot.today,
              onOpen: (id) => { setCustomerStartEdit(false); setOpenCustomerId(id); },
              onHoldCustomer: openCustomerMenu,
              onCreate: () => setNewCustomerOpen(true),
              onDeleteTag: deleteTag,
            })))))),
        openCase ? h(CaseDialog, {
          key: openCase.id + ':' + (openCaseEventId || ''), item: openCase, occurrenceId: openCaseEventId,
          customer: findCustomerForCase(customers, openCase),
          t, lang, today: snapshot.today,
          calendarDates: (snapshot.days || []).map(day => day.date),
          onClose: closeCase, onSave: saveCase, onSaveHistoryRecord: saveHistoryRecord, onDeleteCaseEvent: deleteCaseEvent, onDeleteHistoryRecord: deleteHistoryRecord, onCloseCase: markCaseClosed, onReopenCase: markCaseReopened, onViewCalendar: viewCalendar, onOpenCustomer: showCustomer,
          onCompleteCase: completeCaseEvent, onUncompleteCase: uncompleteCaseEvent, onToggleHistoryRecord: toggleHistoryRecordItem,
          onDeleteCase: deleteOpenCase, onUpdateDetails: updateCaseDetails, onEditCase: () => setEditCaseId(openCase.id),
        }) : null,
        editCase ? h(EditCaseDialog, {
          key: editCase.id, item: editCase, customers, tagOptions, t, lang,
          onClose: () => setEditCaseId(null), onSave: saveCaseMeta, onDeleteTag: deleteTag,
        }) : null,
        dayDialogDate && !editSelfEventId && !newCaseOpen && !newRoutineOpen && !openCaseId && !openCustomerId ? h(DayDialog, {
          key: dayDialogDate,
          day: (snapshot.days || []).find(day => day.date === dayDialogDate) || { date: dayDialogDate, tasks: [] },
          today: snapshot.today, snapshot, t, lang, busyTaskId,
          onToggleTask: toggleTask,
          onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); },
          onOpenCustomer: (id) => { setDayDialogDate(null); openCustomerDialog(id); },
          onOpenSelfEvent: (id) => { setDayDialogDate(null); setEditSelfEventId(id); },
          onNavigateDay: (date) => showDay(date),
          onSaveEvent: submitAddEvent,
          onSaveRoutine: saveRoutine,
          routineCategories,
          onClose: () => { setDayDialogDate(null); },
        }) : null,
        openRoutine ? h(RoutineDialog, {
          key: openRoutine.id, routine: openRoutine, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: () => setOpenRoutineId(null), onSave: saveRoutine, onDelete: deleteRoutineById,
        }) : null,
        newRoutineOpen ? h(RoutineDialog, {
          key: 'new-routine', routine: null, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: closeNewRoutine, onSave: saveRoutine,
        }) : null,
        newCaseOpen ? h(NewCaseDialog, {
          key: 'new-case', customers, tagOptions, t, lang, today: snapshot.today,
          onClose: closeNewCase, onSave: createCase, onDeleteTag: deleteTag,
          onGoCustomers: () => { setNewCaseOpen(false); setDayDialogDate(null); setPage('customers'); },
        }) : null,
        editSelfEvent ? h(SelfEventDialog, { key: editSelfEvent.id, event: editSelfEvent, t, lang, onClose: () => setEditSelfEventId(null), onSave: saveSelfEvent, onDelete: deleteSelfEvent }) : null,
        openCustomer ? h(CustomerDialog, {
          key: openCustomer.id + (customerStartEdit ? ':edit' : ':view'), customer: openCustomer, linkedCases: casesForCustomer(cases, openCustomer), customers,
          onOpenCustomer: (id) => { setOpenCustomerId(id); setCustomerStartEdit(false); },
          tagOptions, startEditing: customerStartEdit, t, lang, today: snapshot.today,
          onClose: closeCustomer, onSave: saveCustomer, onAddVisit: addCustomerVisit, onUpdateVisit: updateCustomerVisit, onDeleteVisit: deleteCustomerVisit, onDeleteCustomer: deleteCustomerById, onOpenCase: showCase, onDeleteTag: deleteTag,
        }) : null,
        newCustomerOpen ? h(CustomerDialog, {
          key: 'new-customer', customer: null, linkedCases: [], customers, tagOptions, t, lang, today: snapshot.today,
          onClose: closeNewCustomer, onSave: saveCustomer, onAddVisit: addCustomerVisit, onUpdateVisit: updateCustomerVisit, onDeleteVisit: deleteCustomerVisit, onDeleteCustomer: deleteCustomerById, onOpenCase: showCase, onDeleteTag: deleteTag,
        }) : null,
        switchOpen ? h(SettingsDialog, {
          key: 'settings',
          snapshot, isDemo, vaultPath, t,
          calendarView, dshOpen, dshWidth, refreshing,
          onClose: () => setSwitchOpen(false), onSwitchVault: switchVaultTo, onUseDemo: useDemoVaultAction,
          onChangeView: changeCalendarView, onToggleDsh: () => setDshOpen(open => !open), onChangeDshWidth: setDshWidth,
          onRefresh: refresh,
        }) : null,
        cardMenu ? h(CardActionMenu, {
          key: cardMenu.kind + ':' + (cardMenu.item && cardMenu.item.id) + ':' + cardMenu.x + ':' + cardMenu.y,
          menu: cardMenu, t, onDelete: deleteFromMenu, onClose: () => setCardMenu(null),
          onEdit: (menu) => { if (menu.kind === 'case') setEditCaseId(menu.item.id); else if (menu.kind === 'customer') { setCustomerStartEdit(true); setOpenCustomerId(menu.item.id); } },
        }) : null,
        notice ? h(Toast, { key: notice.nonce, notice, t, onDismiss: () => setNotice(null) }) : null);
    }

    function showStatsForPage(page) {
      return page === 'calendar';
    }

    function LifeVaultNavIcon({ size = 20 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true', focusable: 'false', style: { display: 'block' },
      },
        h('rect', { x: 3.5, y: 4.8, width: 17, height: 15.8, rx: 3.5, stroke: 'currentColor', strokeWidth: 1.6 }),
        h('path', { d: 'M8 3v3.4M16 3v3.4M3.5 9.4h17', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { d: 'M12 17.6c-2.1-1.3-3.6-2.5-3.6-4.2a1.85 1.85 0 0 1 3.6-.8 1.85 1.85 0 0 1 3.6.8c0 1.7-1.5 2.9-3.6 4.2Z', fill: 'currentColor' }));
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'life-vault-apple-hig: dictionaries');
        const t = ctx.locale.bind(NS);
        const openConversation = () => { if (ctx.layout && typeof ctx.layout.selectPanel === 'function') ctx.layout.selectPanel(null); };
        const ensurePanel = () => { if (ctx.layout && typeof ctx.layout.selectPanel === 'function') ctx.layout.selectPanel(PANEL_ID); };
        const LifeVaultMain = props => h(Workbench, Object.assign({}, props, { onOpenConversation: openConversation, onEnsurePanel: ensurePanel }));
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
          children: { 'lifevault.applehig.chat': { kind: 'single', scope: 'session-maybe' } },
        }, LifeVaultMain));
        ctx.slots.inject('lifevault.applehig.chat', () => ctx.slots.register({
          name: 'lifevault.applehig.chat',
        }, LifeVaultDshChatHost));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 11, locale: NS, label: () => t('nav'),
        }, LifeVaultNavIcon));
      },
    };
  },
});
