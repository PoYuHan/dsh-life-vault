window.__ModuleLoader__.load({
  id: '@local/dsh-life-vault',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useRef, useState } = React;
    const h = React.createElement;
    const NS = 'lifeVault';
    const PANEL_ID = 'life-vault';
    const API = '/api/life-vault';
    const CSS = "\n.lv-page {\n  --lv-err: var(--dsw-alias-state-error-primary);\n  --lv-warn: var(--dsw-alias-state-warn-primary);\n  --lv-warn-text: var(--dsw-alias-state-warn-label);\n  --lv-blue: var(--dsw-alias-state-business-primary);\n  --lv-ok: var(--dsw-alias-state-success-primary);\n  --lv-blue-soft: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent);\n  --lv-amber-soft: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent);\n  --lv-err-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);\n  position: relative;\n  width: 100%;\n  height: 100%;\n  min-height: 100%;\n  overflow-y: auto;\n  overflow-x: hidden;\n  background:\n    radial-gradient(900px 420px at 92% -8%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent), transparent 68%),\n    radial-gradient(720px 360px at -8% 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent), transparent 70%),\n    var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.5;\n  text-align: left;\n  -webkit-font-smoothing: antialiased;\n}\n.lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }\n.lv-page button, .lv-page input, .lv-page textarea { font-family: inherit; }\n.lv-page button { -webkit-tap-highlight-color: transparent; }\n.lv-page :where(button, [tabindex]):focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }\n.lv-shell { width: 100%; max-width: 1320px; margin: 0 auto; padding: 30px 34px 30px; }\n\n/* Header */\n.lv-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px 26px; flex-wrap: wrap; margin-bottom: 24px; }\n.lv-heading { min-width: 0; flex: 1 1 360px; }\n.lv-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin: 0 0 9px; color: var(--dsw-alias-label-tertiary); font-size: 12px; font-weight: 600; letter-spacing: .03em; }\n.lv-eyebrow::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-demo { display: inline-flex; align-items: center; gap: 4px; margin-left: 3px; padding: 1px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; letter-spacing: 0; }\n.lv-title { margin: 0; font-size: clamp(28px, 3vw, 36px); line-height: 1.18; font-weight: 650; letter-spacing: -.025em; }\n.lv-subtitle { max-width: 630px; margin: 9px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1.65; }\n.lv-head-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; padding-top: 3px; }\n.lv-date-chip { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; white-space: nowrap; }\n.lv-refresh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; cursor: pointer; transition: background .14s ease, border-color .14s ease, color .14s ease; }\n.lv-refresh-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }\n.lv-refresh-btn:disabled { opacity: .6; cursor: progress; }\n.lv-spin { animation: lv-spin .8s linear infinite; }\n\n/* Stat strip */\n.lv-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; margin-bottom: 28px; }\n.lv-stat { position: relative; min-width: 0; min-height: 112px; display: flex; flex-direction: column; overflow: hidden; padding: 14px 16px 13px 19px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-stat::before { content: ''; position: absolute; left: 8px; top: 17px; bottom: 17px; width: 3px; border-radius: 99px; background: var(--dsw-alias-border-l3); }\n.lv-stat--blue::before { background: var(--dsw-alias-state-business-primary); }\n.lv-stat--error::before { background: var(--dsw-alias-state-error-primary); }\n.lv-stat--amber::before { background: var(--dsw-alias-state-warn-primary); }\n.lv-stat--ok::before { background: var(--dsw-alias-state-success-primary); }\n.lv-stat-label { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; letter-spacing: .015em; }\n.lv-stat-label svg { color: var(--dsw-alias-label-tertiary); }\n.lv-stat-value { display: flex; align-items: baseline; gap: 6px; margin-top: 7px; font-size: 28px; line-height: 1.12; font-weight: 650; letter-spacing: -.025em; font-variant-numeric: tabular-nums; }\n.lv-stat-value--date { font-size: 21px; letter-spacing: -.015em; padding-top: 3px; }\n.lv-stat-unit { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 500; letter-spacing: 0; }\n.lv-stat-note { margin: auto 0 0; padding-top: 10px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-stat--error .lv-stat-value { color: var(--lv-err); } .lv-stat--action { width: 100%; appearance: none; font: inherit; color: inherit; text-align: left; cursor: pointer; } .lv-stat--action:hover { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--dsw-alias-bg-layer-1)); } .lv-stat-go { display: inline-flex; margin-left: auto; color: var(--dsw-alias-label-tertiary); transform: rotate(90deg); }\n\n/* Section headings */\n.lv-sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px 22px; flex-wrap: wrap; margin-bottom: 13px; }\n.lv-sec-lead { min-width: 0; }\n.lv-sec-title { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin: 0; font-size: 20px; line-height: 1.3; font-weight: 650; letter-spacing: -.012em; }\n.lv-sec-sub { margin: 5px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-range-chip { display: inline-flex; align-items: center; height: 23px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); font-size: 11px; font-weight: 550; letter-spacing: .01em; white-space: nowrap; }\n.lv-cal-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }\n.lv-legend { display: inline-flex; align-items: center; gap: 11px; margin: 0; padding: 0; list-style: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.lv-legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }\n.lv-legend-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-legend-dot.is-overdue { background: var(--dsw-alias-state-error-primary); }\n.lv-legend-dot.is-today { background: var(--dsw-alias-state-warn-primary); }\n\n/* Two-week calendar */\n.lv-calendar { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-bottom: 26px; }\n.lv-day { display: flex; flex-direction: column; min-width: 0; min-height: 128px; padding: 10px 10px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-day:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 65%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-selected { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary), 0 7px 18px color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, var(--dsw-alias-bg-layer-1)); }\n.lv-day-head { display: flex; align-items: baseline; gap: 5px; width: 100%; padding: 0; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }\n.lv-day-head:focus-visible { outline-offset: 3px; border-radius: 5px; }\n.lv-day-weekday { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 550; white-space: nowrap; }\n.lv-day-date { color: var(--dsw-alias-label-primary); font-size: 17px; font-weight: 650; letter-spacing: -.02em; line-height: 1.25; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-day-today { margin-left: auto; padding: 1px 6px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10px; font-weight: 650; white-space: nowrap; }\n.lv-day-events { display: flex; flex-direction: column; gap: 4px; min-height: 44px; margin-top: 8px; }\n.lv-event { display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; padding: 3px 6px; border: 0; border-radius: 7px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; line-height: 1.45; text-align: left; cursor: pointer; transition: box-shadow .12s ease; }\n.lv-event:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, transparent); }\n.lv-event.is-overdue { background: var(--lv-err-soft); }\n.lv-event.is-overdue:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }\n.lv-event.is-today { background: var(--lv-amber-soft); }\n.lv-event.is-today:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 48%, transparent); }\n.lv-event-dot { width: 6px; height: 6px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-event.is-overdue .lv-event-dot { background: var(--dsw-alias-state-error-primary); }\n.lv-event.is-today .lv-event-dot { background: var(--dsw-alias-state-warn-primary); } .lv-event-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 12px; height: 12px; } .lv-event.is-overdue .lv-event-mark { color: var(--dsw-alias-state-error-primary); } .lv-event.is-today .lv-event-mark { color: var(--dsw-alias-state-warn-primary); }\n.lv-event-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-event-more { padding: 1px 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-day-foot { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 9px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }\n.lv-day-progress { flex: 1; height: 4px; overflow: hidden; border-radius: 99px; background: var(--dsw-alias-bg-mask-2); }\n.lv-day-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-day-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-day-count { font-variant-numeric: tabular-nums; }\n\n/* Lower layout: cases + selected day's checklist */\n.lv-lower { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr); grid-template-areas: 'cases todo'; gap: 22px; align-items: start; }\n.lv-cases { grid-area: cases; min-width: 0; }\n.lv-case-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)); gap: 13px; }\n.lv-case { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: 14px 14px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-case:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 9px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }\n.lv-case.is-overdue { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l2)); }\n.lv-case.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 52%, var(--dsw-alias-border-l2)); }\n.lv-case.is-closed { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 42%, var(--dsw-alias-bg-layer-1)); box-shadow: none; }\n.lv-case-head { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.lv-avatar { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 650; line-height: 1; }\n.lv-avatar--claim { background: var(--lv-amber-soft); }\n.lv-avatar--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-case-titles { min-width: 0; flex: 1; }\n.lv-case-name, .lv-case-sub { display: block; }\n.lv-case-name { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.5px; line-height: 1.35; font-weight: 650; letter-spacing: -.005em; }\n.lv-case-sub { margin: 1px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; }\n.lv-status { flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; line-height: 1; white-space: nowrap; }\n.lv-case-head .lv-status { margin-left: auto; }\n.lv-status.is-closed { color: var(--dsw-alias-label-tertiary); background: transparent; }\n.lv-case-body { display: flex; flex-direction: column; gap: 3px; min-height: 69px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }\n.lv-case-label { color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 650; letter-spacing: .08em; line-height: 1.4; }\n.lv-case-next { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-case-closed { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-case-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }\n.lv-due { display: inline-flex; align-items: center; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 550; line-height: 1.5; white-space: nowrap; }\n.lv-due strong { font-weight: 650; font-variant-numeric: tabular-nums; }\n.lv-due svg { flex: none; }\n.lv-due.is-overdue { color: var(--lv-err); }\n.lv-due.is-today { color: var(--dsw-alias-label-primary); }\n.lv-case-link { display: inline-flex; align-items: center; gap: 1px; flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.5; white-space: nowrap; }\n.lv-case:hover .lv-case-link { color: var(--dsw-alias-label-primary); }\n.lv-empty-card { display: flex; align-items: center; gap: 10px; padding: 18px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 14px; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }\n\n/* Daily checklist */\n.lv-todo-panel:focus { outline: none; } .lv-todo-panel { grid-area: todo; min-width: 0; padding: 17px 16px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }\n.lv-todo-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n.lv-todo-eyebrow { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 650; letter-spacing: .07em; }\n.lv-todo-title { margin: 0; font-size: 19px; line-height: 1.32; font-weight: 650; letter-spacing: -.012em; }\n.lv-todo-count { flex: none; margin-top: 5px; padding: 2px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-progress-track { height: 5px; margin-top: 12px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); }\n.lv-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-todo-list { display: flex; flex-direction: column; gap: 1px; margin: 10px -6px 0; padding: 0; list-style: none; }\n.lv-task { display: flex; align-items: flex-start; gap: 8px; width: 100%; padding: 7px 6px; border: 0; border-radius: 9px; background: transparent; color: inherit; text-align: left; cursor: pointer; transition: background .12s ease; }\n.lv-task:hover:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-task[aria-disabled='true'] { cursor: progress; opacity: .65; } .lv-task[aria-disabled='true']:hover { background: transparent; }\n.lv-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 18px; height: 18px; margin-top: 1px; border: 1.5px solid var(--dsw-alias-border-l3); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary-inverted); transition: background .12s ease, border-color .12s ease; }\n.lv-task[aria-checked='true'] .lv-check { border-color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-primary); }\n.lv-task-time { flex: none; width: 39px; padding-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; font-variant-numeric: tabular-nums; }\n.lv-task-body { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; min-width: 0; }\n.lv-task-title { color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-task[aria-checked='true'] .lv-task-title { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; text-decoration-thickness: 1px; }\n.lv-task-tag { display: inline-flex; align-items: center; height: 16px; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; font-weight: 550; line-height: 1; }\n.lv-todo-done { display: flex; align-items: center; gap: 6px; margin: 10px 2px 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }\n.lv-todo-done svg { flex: none; color: var(--dsw-alias-state-success-primary); }\n.lv-todo-hint { margin: 10px 2px 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.55; }\n.lv-todo-empty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 30px 14px 24px; text-align: center; }\n.lv-todo-empty-icon { display: grid; place-items: center; width: 40px; height: 40px; margin-bottom: 4px; border-radius: 13px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-todo-empty-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 600; }\n.lv-todo-empty-text { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }\n\n/* Footer */\n.lv-footer { display: flex; align-items: center; justify-content: space-between; gap: 6px 20px; flex-wrap: wrap; margin-top: 28px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n.lv-footer strong { font-weight: 600; color: var(--dsw-alias-label-secondary); }\n\n/* Dialog */\n.lv-overlay { position: fixed; inset: 0; z-index: 9000; display: flex; align-items: stretch; justify-content: flex-end; background: var(--dsw-alias-bg-mask-3); backdrop-filter: blur(2px); animation: lv-fade .16s ease-out; }\n.lv-icon-btn { display: grid; place-items: center; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; transition: background .14s ease, color .14s ease; }\n.lv-icon-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-dialog { position: relative; width: min(640px, 100vw); height: 100%; overflow-y: auto; overscroll-behavior: contain; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); box-shadow: -24px 0 70px var(--dsw-alias-bg-mask-1); animation: lv-slide .22s cubic-bezier(.22, .8, .3, 1); outline: none; }\n.lv-dialog:focus { outline: none; }\n.lv-dialog-close { position: absolute; top: 16px; right: 18px; z-index: 2; width: 34px; height: 34px; }\n.lv-dialog-head { padding: 26px 28px 18px; border-bottom: 1px solid var(--dsw-alias-border-l2); }\n.lv-dialog-eyebrow { display: flex; align-items: center; gap: 6px; margin: 0 44px 9px 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 600; letter-spacing: .02em; }\n.lv-dialog-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 10px; }\n.lv-tag { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-weight: 600; line-height: 1; white-space: nowrap; }\n.lv-tag--claim { background: var(--lv-amber-soft); }\n.lv-tag--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-secondary); }\n.lv-dialog-title { margin: 0; padding-right: 36px; font-size: 25px; line-height: 1.32; font-weight: 650; letter-spacing: -.02em; overflow-wrap: anywhere; }\n.lv-dialog-body { display: flex; flex-direction: column; gap: 22px; padding: 20px 28px 34px; }\n\n.lv-next-card { display: flex; flex-direction: column; gap: 12px; padding: 17px 17px 15px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 32%, var(--dsw-alias-border-l2)); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-bg-layer-1)); }\n.lv-next-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }\n.lv-next-title { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 650; letter-spacing: -.005em; }\n.lv-next-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n.lv-next-badge { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-form-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(144px, .8fr); align-items: start; gap: 10px; }\n.lv-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 550; }\n.lv-field-label { display: flex; align-items: center; gap: 4px; }\n.lv-required { color: var(--dsw-alias-state-error-primary); font-style: normal; }\n.lv-input, .lv-textarea { width: 100%; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; outline: none; transition: border-color .12s ease, box-shadow .12s ease; }\n.lv-input { min-height: 38px; padding: 8px 11px; }\n.lv-input[type='date'] { font-variant-numeric: tabular-nums; }\n.lv-textarea { min-height: 64px; padding: 8px 11px; resize: vertical; }\n.lv-input::placeholder, .lv-textarea::placeholder { color: var(--dsw-alias-label-tertiary); opacity: .8; }\n.lv-input:hover, .lv-textarea:hover { border-color: var(--dsw-alias-border-l3); }\n.lv-input:focus, .lv-textarea:focus { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 15%, transparent); }\n.lv-input[aria-invalid='true'], .lv-textarea[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }\n.lv-form-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin-top: 1px; }\n.lv-form-error { flex: 1 1 190px; margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved svg { color: var(--dsw-alias-state-success-primary); } .lv-date-help { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 500; line-height: 1.45; white-space: nowrap; } .lv-form-warning { display: flex; align-items: flex-start; gap: 6px; margin: 0; color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.55; } .lv-form-warning svg { flex: none; margin-top: 2px; color: var(--dsw-alias-state-warn-label); } .lv-form-link { display: inline-flex; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 11.5px; font-weight: 600; line-height: 1.5; text-underline-offset: 2px; text-decoration: underline; cursor: pointer; } .lv-form-link:hover { text-decoration-thickness: 2px; }\n.lv-btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-left: auto; min-height: 36px; padding: 7px 14px; border: 1px solid transparent; border-radius: 10px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, opacity .14s ease; }\n.lv-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }\n.lv-btn-primary:disabled { opacity: .55; cursor: progress; }\n.lv-closed-note { display: flex; align-items: flex-start; gap: 11px; padding: 15px 16px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-closed-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; background: var(--lv-amber-soft); color: var(--dsw-alias-label-primary); }\n.lv-closed-title { margin: 0; font-size: 13.5px; font-weight: 650; }\n.lv-closed-text { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n\n.lv-mini-title { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 650; letter-spacing: .01em; }\n.lv-count-badge { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 550; font-variant-numeric: tabular-nums; }\n.lv-details-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin: 0; }\n.lv-detail { min-width: 0; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }\n.lv-detail dt { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }\n.lv-detail dd { margin: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\n.lv-history-list { margin: 0; padding: 0; list-style: none; }\n.lv-history-item { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 12px; }\n.lv-history-date { display: flex; flex-direction: column; padding-top: 1px; line-height: 1.4; }\n.lv-history-date strong { color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.lv-history-date span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-history-main { position: relative; padding: 0 0 19px 16px; border-left: 1px solid var(--dsw-alias-border-l2); }\n.lv-history-item:last-child .lv-history-main { padding-bottom: 0; border-left-color: transparent; }\n.lv-history-main::before { content: ''; position: absolute; top: 6px; left: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base); }\n.lv-history-item:first-child .lv-history-main::before { background: var(--dsw-alias-state-business-primary); }\n.lv-history-title { margin: 0 0 3px; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-history-bullets { display: flex; flex-direction: column; gap: 2px; margin: 0; padding-left: 15px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }\n.lv-history-bullets li { overflow-wrap: anywhere; }\n.lv-history-bullets li::marker { color: var(--dsw-alias-label-tertiary); }\n.lv-history-empty { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.lv-source-note { margin: -4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n\n/* Loading, error, toast */\n.lv-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; min-height: 58vh; padding: 48px 20px; text-align: center; }\n.lv-state-icon { display: grid; place-items: center; width: 54px; height: 54px; margin-bottom: 7px; border-radius: 17px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-state-icon.is-error { background: var(--lv-err-soft); color: var(--dsw-alias-state-error-primary); }\n.lv-state-title { margin: 0; font-size: 18px; font-weight: 650; letter-spacing: -.01em; }\n.lv-state-text { max-width: 420px; margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; line-height: 1.65; }\n.lv-state-detail { max-width: 500px; margin: 3px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.6; overflow-wrap: anywhere; }\n.lv-spinner { width: 23px; height: 23px; margin-bottom: 11px; border: 2.5px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-state-business-primary); border-radius: 50%; animation: lv-spin .8s linear infinite; }\n.lv-retry { display: inline-flex; align-items: center; gap: 6px; height: 35px; padding: 0 14px; margin-top: 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; cursor: pointer; }\n.lv-retry:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-toast { position: fixed; z-index: 10000; left: 50%; bottom: 24px; transform: translateX(-50%); display: flex; align-items: center; gap: 7px; max-width: min(520px, calc(100vw - 28px)); padding: 8px 8px 8px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-toast-bg); color: var(--dsw-alias-toast-label); box-shadow: 0 10px 32px var(--dsw-alias-bg-mask-1); font-size: 12px; line-height: 1.5; animation: lv-toast-in .18s ease-out; }\n.lv-toast.is-error { border-color: var(--dsw-alias-state-error-primary); }\n.lv-toast-icon { flex: none; display: inline-flex; }\n.lv-toast.is-error .lv-toast-icon { color: var(--dsw-alias-state-error-primary); }\n.lv-toast-close { display: grid; place-items: center; flex: none; padding: 4px; border: 0; border-radius: 50%; background: transparent; color: inherit; opacity: .65; cursor: pointer; }\n.lv-toast-close:hover { opacity: 1; background: var(--dsw-alias-bg-mask-2); }\n\n@keyframes lv-spin { to { transform: rotate(360deg); } }\n@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }\n@keyframes lv-slide { from { opacity: .4; transform: translateX(26px); } to { opacity: 1; transform: translateX(0); } }\n@keyframes lv-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }\n\n@media (max-width: 1180px) {\n  .lv-lower { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'cases' 'todo'; }\n  .lv-case-grid { grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); }\n}\n@media (max-width: 900px) {\n  .lv-shell { padding: 24px 22px 28px; }\n  .lv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-stat { min-height: 104px; }\n  .lv-dialog-head { padding: 24px 24px 16px; }\n  .lv-dialog-body { padding: 18px 24px 28px; }\n}\n@media (max-width: 720px) {\n  .lv-shell { padding: 20px 16px 24px; }\n  .lv-calendar { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-day { min-height: 120px; }\n  .lv-head-actions { justify-content: flex-start; }\n  .lv-refresh-btn { width: 34px; padding: 0; }\n  .lv-refresh-label { display: none; }\n  .lv-form-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-cal-meta { align-items: flex-start; flex-direction: column; gap: 7px; }\n  .lv-dialog-head { padding: 22px 18px 14px; }\n  .lv-dialog-body { padding: 16px 18px 26px; gap: 18px; }\n  .lv-dialog-title { font-size: 22px; }\n  .lv-stat-note { white-space: normal; }\n}\n@media (max-width: 430px) {\n  .lv-calendar { grid-template-columns: minmax(0, 1fr); }\n  .lv-stats { gap: 9px; }\n  .lv-stat { padding: 12px 12px 12px 18px; }\n  .lv-details-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-history-item { grid-template-columns: 50px minmax(0, 1fr); gap: 9px; }\n  .lv-case-grid { grid-template-columns: minmax(0, 1fr); }\n}\n@media (prefers-reduced-motion: reduce) {\n  .lv-page *, .lv-page *::before, .lv-page *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }\n}\n";
    const ZH = {"locale":"zh-TW","nav":"壽險工作台","eyebrow":"壽險案件・每日工作台","title":"壽險工作台","subtitle":"把案件進度、下一步期限與每日待辦，收在同一張行事曆上。","demo":"示範資料","todayChip":"今天","refresh":"重新整理","refreshing":"整理中…","stats.open":"進行中案件","stats.openNote":"{total} 件案件・{closed} 件已結案","stats.overdue":"逾期未處理","stats.overdueNote":"有 {n} 件需要優先處理","stats.overdueNone":"目前沒有逾期案件","stats.today":"今日待辦","stats.todayUnit":"項未完成","stats.todayNote":"今日 {total} 項・已完成 {done} 項","stats.todayNone":"今天沒有排定待辦","stats.next":"最近的期限","stats.nextNote":"{customer}・{next}","stats.nextNone":"目前沒有待追蹤的期限","stats.viewTodo":"查看今日待辦","calendar.title":"接下來兩週","calendar.subtitle":"{count} 個工作日・點日期看當天待辦，點案件看進度","calendar.progress":"完成 {done}/{total}","calendar.noTasks":"沒有待辦","calendar.more":"另有 {n} 件","calendar.empty":"還沒有每日待辦筆記。","legend.overdue":"逾期","legend.today":"今天","legend.upcoming":"待追蹤","cases.title":"案件","cases.empty":"還沒有案件。","cases.subtitle":"{open} 件進行中・{closed} 件已結案・點開查看完整紀錄","case.next":"下一步","case.view":"查看紀錄","case.closedShort":"已結案，沒有待辦下一步","case.closedOn":"已於 {date} 結案","case.overdue":"逾期 {n} 天","case.today":"今天到期","case.upcoming":"{n} 天後到期","todo.eyebrow":"每日清單","todo.titleToday":"今日待辦","todo.titleOther":"{date} 待辦","todo.doneOf":"{done} / {total} 完成","todo.routine":"例行","todo.empty":"這天沒有待辦事項","todo.emptyHint":"好好休息，或點行事曆上的其他日期看看。","todo.allDone":"這天的待辦全部完成了，辛苦了。","todo.hint":"點一下即可完成，狀態會立刻同步。","dialog.eyebrow":"案件紀錄","dialog.close":"關閉案件視窗","dialog.nextTitle":"下一次重要時間點","dialog.nextHint":"決定下一步要做什麼、哪一天要提醒自己。儲存後會同步到案件筆記與行事曆。","dialog.nextLabel":"下一步","dialog.nextPlaceholder":"例如：追蹤要保書簽回","dialog.dateLabel":"日期","dialog.noteLabel":"本次進度（選填）","dialog.notePlaceholder":"記下剛剛發生的事、客戶回覆或要注意的地方","dialog.save":"儲存下一步","dialog.saving":"儲存中…","dialog.saved":"已儲存，行事曆已更新","dialog.errorRequired":"請填寫下一步與日期。","dialog.errorDate":"請選擇有效的日期。","dialog.error":"儲存失敗：{message}","dialog.closedTitle":"此案已結案","dialog.closedText":"這件案件已完成，沒有下一次時間點。過往紀錄仍完整保留在下方。","dialog.historyTitle":"進度紀錄","dialog.historyCount":"{n} 筆","dialog.historyEmpty":"還沒有進度紀錄。","dialog.detailsTitle":"基本資料","dialog.source":"資料來自 demo-vault 的 Markdown 筆記；儲存後會寫回原檔。","dialog.viewCalendar":"查看行事曆","dialog.savedOffCalendar":"已儲存；此日期不在兩週行事曆上","dialog.noCalendarDate":"這個日期不在目前兩週的工作行事曆上，儲存後仍會更新案件與最近期限，但不會出現在日曆。","dialog.requiredAria":"必填","notice.taskFailed":"待辦更新失敗：{message}","notice.refreshFailed":"重新整理失敗：{message}","notice.refreshed":"已重新整理","notice.dismiss":"關閉通知","loading.title":"正在整理今天的工作台…","loading.hint":"讀取案件、待辦與行事曆","error.title":"無法載入工作台","error.hint":"請確認 DSH 外掛仍在執行，然後再試一次。","error.retry":"再試一次","footer.source":"資料來源：{vault}・所有姓名與內容皆為示範資料","footer.local":"兩週工作日示範・變更會同步回 Markdown"};
    const EN = {"locale":"en-US","nav":"Life vault","eyebrow":"Life insurance · daily workspace","title":"Life vault","subtitle":"Keep case progress, next deadlines and daily to-dos together on one calendar.","demo":"Demo data","todayChip":"Today","refresh":"Refresh","refreshing":"Refreshing…","stats.open":"Open cases","stats.openNote":"{total} cases · {closed} closed","stats.overdue":"Overdue","stats.overdueNote":"{n} need attention first","stats.overdueNone":"No overdue cases right now","stats.today":"Today’s to-dos","stats.todayUnit":"left","stats.todayNote":"{total} today · {done} done","stats.todayNone":"No to-dos scheduled for today","stats.next":"Nearest deadline","stats.nextNote":"{customer} · {next}","stats.nextNone":"No upcoming deadline","stats.viewTodo":"View today’s to-dos","calendar.title":"Next two weeks","calendar.subtitle":"{count} workdays · Pick a date for its to-dos, or a case to see its progress","calendar.progress":"{done}/{total} done","calendar.noTasks":"No to-dos","calendar.more":"+{n} more","calendar.empty":"No daily to-do notes yet.","legend.overdue":"Overdue","legend.today":"Today","legend.upcoming":"Upcoming","cases.title":"Cases","cases.empty":"No cases yet.","cases.subtitle":"{open} open · {closed} closed · Open a case to see its full history","case.next":"Next step","case.view":"View history","case.closedShort":"Closed — no next step","case.closedOn":"Closed on {date}","case.overdue":"{n} days overdue","case.today":"Due today","case.upcoming":"Due in {n} days","todo.eyebrow":"Daily checklist","todo.titleToday":"Today’s to-dos","todo.titleOther":"To-dos for {date}","todo.doneOf":"{done} / {total} done","todo.routine":"Routine","todo.empty":"No to-dos for this day","todo.emptyHint":"Take a break, or pick another date on the calendar.","todo.allDone":"Everything for this day is done. Nice work.","todo.hint":"Click to complete — progress syncs right away.","dialog.eyebrow":"Case record","dialog.close":"Close case window","dialog.nextTitle":"Next important date","dialog.nextHint":"Choose the next action and the day you want to be reminded. Saving updates the case note and the calendar.","dialog.nextLabel":"Next step","dialog.nextPlaceholder":"e.g. Follow up on the signed application","dialog.dateLabel":"Date","dialog.noteLabel":"Progress note (optional)","dialog.notePlaceholder":"What just happened, what the client said, or anything to remember","dialog.save":"Save next step","dialog.saving":"Saving…","dialog.saved":"Saved — the calendar is updated","dialog.errorRequired":"Enter a next step and a date.","dialog.errorDate":"Choose a valid date.","dialog.error":"Could not save: {message}","dialog.closedTitle":"This case is closed","dialog.closedText":"This case is complete and has no next date. Its history stays below.","dialog.historyTitle":"Progress history","dialog.historyCount":"{n} entries","dialog.historyEmpty":"No progress entries yet.","dialog.detailsTitle":"Case details","dialog.source":"Stored as Markdown notes in demo-vault; saving writes back to the original files.","dialog.viewCalendar":"View calendar","dialog.savedOffCalendar":"Saved — this date is outside the two-week calendar","dialog.noCalendarDate":"This date is not on the two-week work calendar. Saving still updates the case and nearest deadline, but no calendar event appears.","dialog.requiredAria":"required","notice.taskFailed":"Could not update the to-do: {message}","notice.refreshFailed":"Could not refresh: {message}","notice.refreshed":"Refreshed","notice.dismiss":"Dismiss notification","loading.title":"Getting your workspace ready…","loading.hint":"Loading cases, to-dos and the calendar","error.title":"Could not load the workspace","error.hint":"Check that the DSH plugin is still running, then try again.","error.retry":"Try again","footer.source":"Source: {vault} · All names and content are demo data","footer.local":"Two-week workday demo · changes sync back to Markdown"};
    const DAY = 86400000;

    const ICONS = {
      calendar: [
        ['rect', { x: 3, y: 5, width: 18, height: 16, rx: 3.5 }],
        ['path', { d: 'M8 3v4M16 3v4M3 10h18' }],
      ],
      check: [['path', { d: 'M5 12.5l4.2 4.2L19 7' }]],
      chevronRight: [['path', { d: 'M9 5l7 7-7 7' }]],
      close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
      refresh: [
        ['path', { d: 'M20 11a8 8 0 1 0-2.3 6.3' }],
        ['path', { d: 'M20 4v7h-7' }],
      ],
      clock: [
        ['circle', { cx: 12, cy: 12, r: 9 }],
        ['path', { d: 'M12 7v5l3 2' }],
      ],
      alert: [
        ['path', { d: 'M10.3 4.5L2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0z' }],
        ['path', { d: 'M12 9v4M12 16.5v.2' }],
      ],
      note: [
        ['path', { d: 'M6 3h9l4 4v14H6z' }],
        ['path', { d: 'M15 3v4h4M9 12h7M9 16h5' }],
      ],
      arrowUpRight: [['path', { d: 'M7 17L17 7M9 7h8v8' }]],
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
    function rangeLabel(start, end, lang) {
      return fullDate(start, lang) + ' – ' + fullDate(end, lang);
    }

    function isClosed(item) {
      return item.closed === true || item.status === '已結案';
    }
    function toneFromDue(due, today) {
      if (!due) return 'none';
      const delta = diffDays(today, due);
      if (delta < 0) return 'overdue';
      if (delta === 0) return 'today';
      return 'upcoming';
    }
    function caseTone(item, today) {
      if (isClosed(item)) return 'closed';
      return toneFromDue(item.due, today);
    }
    function dueInfo(item, today, t, lang) {
      const tone = caseTone(item, today);
      let relative = '';
      if (tone === 'overdue') relative = fill(t('case.overdue'), { n: -diffDays(today, item.due) });
      else if (tone === 'today') relative = t('case.today');
      else if (tone === 'upcoming') relative = fill(t('case.upcoming'), { n: diffDays(today, item.due) });
      return { tone, relative, date: item.due ? shortDate(item.due, lang) : '' };
    }
    function splitTitle(item) {
      const raw = String(item.title || '').trim();
      const at = raw.indexOf('｜');
      if (at > 0) return { name: raw.slice(0, at).trim(), sub: raw.slice(at + 1).trim() };
      return { name: item.customer || raw, sub: item.type || '' };
    }
    function customerName(item) {
      return item.customer || splitTitle(item).name || '—';
    }
    function sortCases(cases) {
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
    function pickDefaultDate(snapshot) {
      const days = snapshot.days || [];
      if (days.some(day => day.date === snapshot.today)) return snapshot.today;
      const upcoming = sortCases(snapshot.cases.filter(item => !isClosed(item) && item.due && item.due >= snapshot.today))
        .find(item => days.some(day => day.date === item.due));
      if (upcoming) return upcoming.due;
      return days.length ? days[0].date : null;
    }

    async function readReply(response) {
      let body = null;
      try { body = await response.json(); } catch (error) {}
      if (!response.ok || !body || body.ok !== true) {
        const message = body && body.error && body.error.message ? body.error.message : 'HTTP ' + response.status;
        throw new Error(message);
      }
      return body.snapshot;
    }
    async function getSnapshot() {
      const response = await fetch(API, { method: 'GET', cache: 'no-store', headers: { accept: 'application/json' } });
      return readReply(response);
    }
    async function postAction(payload) {
      const response = await fetch(API, {
        method: 'POST', cache: 'no-store',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return readReply(response);
    }

    function SectionHead({ titleId, title, subtitle, titleAfter, meta }) {
      return h('div', { className: 'lv-sec-head' },
        h('div', { className: 'lv-sec-lead' },
          h('h2', { className: 'lv-sec-title', id: titleId }, title, titleAfter || null),
          subtitle ? h('p', { className: 'lv-sec-sub' }, subtitle) : null),
        meta || null);
    }

    function DayCell({ day, today, cases, selected, t, lang, onSelectDate, onOpenCase }) {
      const tasks = day.tasks || [];
      const done = tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const total = tasks.length;
      const isToday = day.date === today;
      const dueCases = cases.filter(item => !isClosed(item) && item.due === day.date);
      const shown = dueCases.slice(0, 2);
      const rest = dueCases.length - shown.length;
      const percent = total > 0 ? Math.round(done / total * 100) : 0;
      return h('div', {
        className: 'lv-day' + (isToday ? ' is-today' : '') + (selected ? ' is-selected' : ''),
        onClick: () => onSelectDate(day.date),
        role: 'group',
        'aria-label': longDate(day.date, lang),
      },
        h('button', {
          type: 'button', className: 'lv-day-head', 'aria-pressed': selected,
          onClick: (event) => { event.stopPropagation(); onSelectDate(day.date); },
        },
          h('span', { className: 'lv-day-weekday' }, weekdayShort(day.date, lang)),
          h('span', { className: 'lv-day-date' }, monthDay(day.date, lang)),
          isToday ? h('span', { className: 'lv-day-today' }, t('todayChip')) : null),
        h('div', { className: 'lv-day-events' },
          shown.map(item => {
            const tone = toneFromDue(item.due, today);
            const info = dueInfo(item, today, t, lang);
            return h('button', {
              key: item.id, type: 'button', className: 'lv-event is-' + tone,
              title: item.next + ' · ' + info.relative,
              'aria-label': customerName(item) + ' · ' + item.next + ' · ' + info.relative,
              onClick: (event) => { event.stopPropagation(); onOpenCase(item.id); },
            },
              h('span', { className: 'lv-event-mark' + (tone === 'upcoming' ? ' is-dot' : ''), 'aria-hidden': 'true' },
                tone === 'overdue' ? h(Icon, { name: 'alert', size: 11, strokeWidth: 2.1 })
                  : tone === 'today' ? h(Icon, { name: 'clock', size: 11, strokeWidth: 2.1 })
                  : h('span', { className: 'lv-event-dot' })),
              h('span', { className: 'lv-event-name' }, customerName(item)));
          }),
          rest > 0 ? h('span', { className: 'lv-event-more' }, fill(t('calendar.more'), { n: rest })) : null),
        h('div', { className: 'lv-day-foot' },
          total > 0 ? h('span', { className: 'lv-day-progress' },
            h('span', { className: 'lv-day-progress-fill' + (done === total ? ' is-complete' : ''), style: { width: percent + '%' } })) : null,
          h('span', { className: 'lv-day-count' }, total > 0 ? fill(t('calendar.progress'), { done, total }) : t('calendar.noTasks'))));
    }

    function CalendarSection({ snapshot, t, lang, selectedDate, onSelectDate, onOpenCase }) {
      const days = snapshot.days || [];
      const cases = sortCases(snapshot.cases || []);
      const legend = h('ul', { className: 'lv-legend', 'aria-hidden': 'true' },
        h('li', null, h('span', { className: 'lv-legend-dot is-overdue' }), t('legend.overdue')),
        h('li', null, h('span', { className: 'lv-legend-dot is-today' }), t('legend.today')),
        h('li', null, h('span', { className: 'lv-legend-dot' }), t('legend.upcoming')));
      return h('section', { 'aria-labelledby': 'lv-calendar-title' },
        h(SectionHead, {
          titleId: 'lv-calendar-title', title: t('calendar.title'),
          subtitle: days.length ? fill(t('calendar.subtitle'), { count: days.length }) : '',
          titleAfter: snapshot.range ? h('span', { className: 'lv-range-chip' }, rangeLabel(snapshot.range.start, snapshot.range.end, lang)) : null,
          meta: legend,
        }),
        days.length
          ? h('div', { className: 'lv-calendar' }, days.map(day => h(DayCell, {
              key: day.date, day, today: snapshot.today, cases, selected: selectedDate === day.date,
              t, lang, onSelectDate, onOpenCase,
            })))
          : h('div', { className: 'lv-empty-card' }, t('calendar.empty')));
    }

    function CaseCard({ item, t, lang, today, onOpen }) {
      const tone = caseTone(item, today);
      const info = dueInfo(item, today, t, lang);
      const title = splitTitle(item);
      const closed = isClosed(item);
      const avatarKind = closed ? 'closed' : (item.type === '理賠' ? 'claim' : 'new');
      const letter = (item.customer || title.name || '?').trim().charAt(0);
      const lastRecord = item.history.find(record => record.date);
      const closedDate = lastRecord ? fill(t('case.closedOn'), { date: shortDate(lastRecord.date, lang) }) : t('case.closedShort');
      const aria = closed
        ? item.title + ' · ' + t('case.closedShort') + ' · ' + t('case.view')
        : item.title + ' · ' + t('case.next') + '：' + item.next + ' · ' + info.date + ' · ' + info.relative + ' · ' + t('case.view');
      const dueIcon = tone === 'overdue' ? 'alert' : 'calendar';
      return h('button', {
        type: 'button', className: 'lv-case' + (tone === 'overdue' ? ' is-overdue' : '') + (tone === 'today' ? ' is-today' : '') + (closed ? ' is-closed' : ''),
        onClick: () => onOpen(item.id), 'aria-haspopup': 'dialog', 'aria-label': aria,
      },
        h('span', { className: 'lv-case-head' },
          h('span', { className: 'lv-avatar lv-avatar--' + avatarKind, 'aria-hidden': 'true' }, letter),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-case-name' }, title.name),
            h('span', { className: 'lv-case-sub' }, title.sub)),
          h('span', { className: 'lv-status' + (closed ? ' is-closed' : '') }, item.status || '—')),
        h('span', { className: 'lv-case-body' },
          h('span', { className: 'lv-case-label' }, t('case.next')),
          closed
            ? h('span', { className: 'lv-case-closed' }, t('case.closedShort'))
            : h('span', { className: 'lv-case-next' }, item.next || '—')),
        h('span', { className: 'lv-case-foot' },
          closed
            ? h('span', { className: 'lv-due' }, h(Icon, { name: 'check', size: 12 }), closedDate)
            : h('span', { className: 'lv-due is-' + tone },
                h(Icon, { name: dueIcon, size: 12 }),
                h('span', null, h('strong', null, info.date), info.relative ? '・' + info.relative : '')),
          h('span', { className: 'lv-case-link' }, t('case.view'), h(Icon, { name: 'chevronRight', size: 12 }))));
    }

    function CasesSection({ cases, t, lang, today, onOpenCase }) {
      const ordered = sortCases(cases);
      const openCount = cases.filter(item => !isClosed(item)).length;
      const closedCount = cases.length - openCount;
      return h('section', { className: 'lv-cases', 'aria-labelledby': 'lv-cases-title' },
        h(SectionHead, {
          titleId: 'lv-cases-title', title: t('cases.title'),
          subtitle: cases.length ? fill(t('cases.subtitle'), { open: openCount, closed: closedCount }) : '',
        }),
        ordered.length
          ? h('div', { className: 'lv-case-grid' }, ordered.map(item => h(CaseCard, { key: item.id, item, t, lang, today, onOpen: onOpenCase })))
          : h('div', { className: 'lv-empty-card' }, t('cases.empty')));
    }

    function TodoPanel({ day, selectedDate, today, t, lang, busyTaskId, onToggleTask }) {
      const tasks = day ? day.tasks : [];
      const done = tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const total = tasks.length;
      const allDone = total > 0 && done === total;
      const title = selectedDate
        ? (selectedDate === today ? t('todo.titleToday') : fill(t('todo.titleOther'), { date: shortDate(selectedDate, lang) }))
        : t('todo.empty');
      return h('aside', { id: 'lv-todo-panel', tabIndex: -1, className: 'lv-todo-panel', 'aria-label': t('todo.eyebrow') },
        h('div', { className: 'lv-todo-head' },
          h('div', null,
            h('p', { className: 'lv-todo-eyebrow' }, t('todo.eyebrow')),
            h('h2', { className: 'lv-todo-title' }, title)),
          total > 0 ? h('span', { className: 'lv-todo-count', 'aria-live': 'polite' }, fill(t('todo.doneOf'), { done, total })) : null),
        total > 0 ? h('div', { className: 'lv-progress-track', 'aria-hidden': 'true' },
          h('span', { className: 'lv-progress-fill' + (allDone ? ' is-complete' : ''), style: { width: Math.round(done / total * 100) + '%' } })) : null,
        total === 0
          ? h('div', { className: 'lv-todo-empty' },
              h('span', { className: 'lv-todo-empty-icon' }, h(Icon, { name: 'calendar', size: 18 })),
              h('p', { className: 'lv-todo-empty-title' }, t('todo.empty')),
              selectedDate ? h('p', { className: 'lv-todo-empty-text' }, t('todo.emptyHint')) : null)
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
                  task.kind === 'routine' ? h('span', { className: 'lv-task-tag' }, t('todo.routine')) : null))))),
        allDone ? h('p', { className: 'lv-todo-done' }, h(Icon, { name: 'check', size: 14, strokeWidth: 2.3 }), t('todo.allDone')) : null,
        total > 0 ? h('p', { className: 'lv-todo-hint' }, t('todo.hint')) : null);
    }

    function CaseDialog({ item, t, lang, today, calendarDates, onClose, onSave, onViewCalendar }) {
      const [next, setNext] = useState(item.next && item.next !== '—' ? item.next : '');
      const [due, setDue] = useState(item.due || today);
      const [note, setNote] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [saved, setSaved] = useState(false);
      const panelRef = useRef(null);
      const closed = isClosed(item);
      const dueIsValid = isValidDate(due);
      const dueInCalendar = dueIsValid && Array.isArray(calendarDates) && calendarDates.indexOf(due) !== -1;

      useEffect(() => {
        const previous = document.activeElement;
        const node = panelRef.current;
        if (node) node.focus();
        function onKeyDown(event) {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose();
            return;
          }
          if (event.key !== 'Tab') return;
          const root = panelRef.current;
          if (!root) return;
          const nodes = Array.from(root.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
          if (!nodes.length) { event.preventDefault(); root.focus(); return; }
          const first = nodes[0];
          const last = nodes[nodes.length - 1];
          if (event.shiftKey) {
            if (document.activeElement === root || document.activeElement === first) { event.preventDefault(); last.focus(); }
          } else if (document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          if (previous && typeof previous.focus === 'function') { try { previous.focus(); } catch (error) {} }
        };
      }, [onClose]);

      useEffect(() => {
        if (!saved) return undefined;
        const timer = window.setTimeout(() => setSaved(false), 3600);
        return () => window.clearTimeout(timer);
      }, [saved]);

      function editNext(value) { setNext(value); if (error) setError(''); if (saved) setSaved(false); }
      function editDue(value) { setDue(value); if (error) setError(''); if (saved) setSaved(false); }
      function editNote(value) { setNote(value); if (error) setError(''); if (saved) setSaved(false); }

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanNext = next.trim();
        if (!cleanNext) { setSaved(false); setError(t('dialog.errorRequired')); return; }
        if (!due || !isValidDate(due)) { setSaved(false); setError(t('dialog.errorDate')); return; }
        setBusy(true);
        setError('');
        setSaved(false);
        let result;
        try { result = await onSave({ next: cleanNext, due, note }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) {
          setSaved(true);
          setNote('');
          setNext(cleanNext);
        } else {
          setError(fill(t('dialog.error'), { message: result && result.error ? result.error : 'Unknown error' }));
        }
      }

      const typeClass = closed ? 'lv-tag lv-tag--closed' : (item.type === '理賠' ? 'lv-tag lv-tag--claim' : 'lv-tag');
      const form = closed ? null : h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        h('div', { className: 'lv-next-head' },
          h('div', null,
            h('h3', { className: 'lv-next-title' }, t('dialog.nextTitle')),
            h('p', { className: 'lv-next-hint' }, t('dialog.nextHint'))),
          h('span', { className: 'lv-next-badge', 'aria-hidden': 'true' }, h(Icon, { name: 'calendar', size: 18 }))),
        h('div', { className: 'lv-form-grid' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('dialog.nextLabel'), h('em', { className: 'lv-required', title: t('dialog.requiredAria'), 'aria-hidden': 'true' }, '*')),
            h('input', {
              className: 'lv-input', type: 'text', value: next, maxLength: 160, placeholder: t('dialog.nextPlaceholder'),
              autoComplete: 'off', 'aria-required': 'true', 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? 'lv-form-error' : undefined,
              onChange: (event) => editNext(event.target.value),
            })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('dialog.dateLabel'), h('em', { className: 'lv-required', title: t('dialog.requiredAria'), 'aria-hidden': 'true' }, '*')),
            h('input', {
              className: 'lv-input', type: 'date', value: due, lang, 'aria-required': 'true',
              'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? 'lv-form-error' : undefined,
              onChange: (event) => editDue(event.target.value),
            }),
            dueIsValid ? h('span', { className: 'lv-date-help' }, shortDate(due, lang)) : null)),
        dueIsValid && !dueInCalendar ? h('p', { className: 'lv-form-warning' },
          h(Icon, { name: 'alert', size: 13, strokeWidth: 2 }), h('span', null, t('dialog.noCalendarDate'))) : null,
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.noteLabel')),
          h('textarea', {
            className: 'lv-textarea', rows: 2, value: note, maxLength: 2000, placeholder: t('dialog.notePlaceholder'),
            onChange: (event) => editNote(event.target.value),
          })),
        h('div', { className: 'lv-form-foot' },
          error ? h('p', { className: 'lv-form-error', id: 'lv-form-error', role: 'alert' }, error) : null,
          saved ? h('span', { className: 'lv-form-saved', role: 'status' }, h(Icon, { name: 'check', size: 14, strokeWidth: 2.3 }), dueInCalendar ? t('dialog.saved') : t('dialog.savedOffCalendar')) : null,
          saved && dueInCalendar ? h('button', { type: 'button', className: 'lv-form-link', onClick: () => onViewCalendar(due) }, t('dialog.viewCalendar'), h(Icon, { name: 'chevronRight', size: 12 })) : null,
          h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy },
            busy ? t('dialog.saving') : t('dialog.save'),
            busy ? null : h(Icon, { name: 'arrowUpRight', size: 13 }))));

      const closedBlock = closed ? h('div', { className: 'lv-closed-note' },
        h('span', { className: 'lv-closed-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'check', size: 18, strokeWidth: 2.2 })),
        h('div', null,
          h('p', { className: 'lv-closed-title' }, t('dialog.closedTitle')),
          h('p', { className: 'lv-closed-text' }, t('dialog.closedText')))) : null;

      const details = item.details && item.details.length ? h('section', { 'aria-labelledby': 'lv-details-title' },
        h('h3', { className: 'lv-mini-title', id: 'lv-details-title' }, h(Icon, { name: 'note', size: 13 }), t('dialog.detailsTitle')),
        h('dl', { className: 'lv-details-grid' }, item.details.map((detail, index) => h('div', { className: 'lv-detail', key: index },
          h('dt', null, detail.label), h('dd', null, detail.value))))) : null;

      const history = h('section', { 'aria-labelledby': 'lv-history-title' },
        h('h3', { className: 'lv-mini-title', id: 'lv-history-title' },
          h(Icon, { name: 'clock', size: 13 }), t('dialog.historyTitle'),
          h('span', { className: 'lv-count-badge' }, fill(t('dialog.historyCount'), { n: item.history.length }))),
        item.history.length
          ? h('ol', { className: 'lv-history-list' }, item.history.map((record, index) => h('li', { className: 'lv-history-item', key: index },
              h('div', { className: 'lv-history-date' },
                h('strong', null, record.date ? monthDay(record.date, lang) : '—'),
                h('span', null, record.date ? weekdayShort(record.date, lang) : '')),
              h('div', { className: 'lv-history-main' },
                h('h4', { className: 'lv-history-title' }, record.title || t('dialog.historyTitle')),
                record.bullets.length ? h('ul', { className: 'lv-history-bullets' }, record.bullets.map((bullet, bulletIndex) => h('li', { key: bulletIndex }, bullet))) : null))))
          : h('p', { className: 'lv-history-empty' }, t('dialog.historyEmpty')));

      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', {
          className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'note', size: 13 }), t('dialog.eyebrow')),
            h('div', { className: 'lv-dialog-tags' },
              h('span', { className: typeClass }, item.type || '—'),
              h('span', { className: 'lv-status' + (closed ? ' is-closed' : '') }, item.status || '—')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-dialog-title' }, item.title)),
          h('div', { className: 'lv-dialog-body' },
            closedBlock || form,
            details,
            history,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function Toast({ notice, t, onDismiss }) {
      const isError = notice.kind === 'error';
      return h('div', { className: 'lv-toast' + (isError ? ' is-error' : ''), role: isError ? 'alert' : 'status' },
        h('span', { className: 'lv-toast-icon' }, h(Icon, { name: isError ? 'alert' : 'check', size: 15, strokeWidth: 2 })),
        h('span', null, notice.text),
        h('button', { type: 'button', className: 'lv-toast-close', 'aria-label': t('notice.dismiss'), onClick: onDismiss }, h(Icon, { name: 'close', size: 13 })));
    }

    function LoadingView({ t }) {
      return h('div', { className: 'lv-page' }, h('style', null, CSS),
        h('div', { className: 'lv-state', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'lv-spinner', 'aria-hidden': 'true' }),
          h('p', { className: 'lv-state-title' }, t('loading.title')),
          h('p', { className: 'lv-state-text' }, t('loading.hint'))));
    }

    function ErrorView({ message, t, onRetry }) {
      return h('div', { className: 'lv-page' }, h('style', null, CSS),
        h('div', { className: 'lv-state' },
          h('span', { className: 'lv-state-icon is-error' }, h(Icon, { name: 'alert', size: 24 })),
          h('h1', { className: 'lv-state-title' }, t('error.title')),
          h('p', { className: 'lv-state-text' }, t('error.hint')),
          message ? h('p', { className: 'lv-state-detail' }, message) : null,
          h('button', { type: 'button', className: 'lv-retry', onClick: onRetry },
            h(Icon, { name: 'refresh', size: 14 }), t('error.retry'))));
    }

    function Workbench({ t }) {
      const lang = t('locale');
      const [state, setState] = useState({ phase: 'loading' });
      const [reloadNonce, setReloadNonce] = useState(0);
      const [selectedDate, setSelectedDate] = useState(null);
      const [openCaseId, setOpenCaseId] = useState(null);
      const [busyTaskId, setBusyTaskId] = useState(null);
      const [notice, setNotice] = useState(null);
      const [refreshing, setRefreshing] = useState(false);

      useEffect(() => {
        let cancelled = false;
        setState({ phase: 'loading' });
        getSnapshot().then(snapshot => {
          if (cancelled) return;
          setState({ phase: 'ready', snapshot });
          setSelectedDate(previous => previous && snapshot.days.some(day => day.date === previous) ? previous : pickDefaultDate(snapshot));
        }).catch(error => {
          if (!cancelled) setState({ phase: 'error', message: error && error.message ? error.message : String(error) });
        });
        return () => { cancelled = true; };
      }, [reloadNonce]);

      useEffect(() => {
        if (!notice) return undefined;
        const timer = window.setTimeout(() => setNotice(null), 4200);
        return () => window.clearTimeout(timer);
      }, [notice]);

      const closeCase = useCallback(() => setOpenCaseId(null), []);
      const retry = useCallback(() => { setState({ phase: 'loading' }); setReloadNonce(value => value + 1); }, []);

      if (state.phase === 'loading') return h(LoadingView, { t });
      if (state.phase === 'error') return h(ErrorView, { message: state.message, t, onRetry: retry });

      const snapshot = state.snapshot;
      const cases = snapshot.cases || [];
      const openCases = cases.filter(item => !isClosed(item));
      const overdueCases = openCases.filter(item => item.due && item.due < snapshot.today);
      const todayDay = (snapshot.days || []).find(day => day.date === snapshot.today);
      const todayTasks = todayDay ? todayDay.tasks : [];
      const todayDone = todayTasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const todayTotal = todayTasks.length;
      const pendingToday = todayTotal - todayDone;
      const nextCase = sortCases(openCases.filter(item => item.due && item.due >= snapshot.today))[0] || null;
      const selectedDay = (snapshot.days || []).find(day => day.date === selectedDate) || null;
      const openCase = openCaseId ? cases.find(item => item.id === openCaseId) || null : null;

      async function refresh() {
        if (refreshing) return;
        setRefreshing(true);
        try {
          const nextSnapshot = await getSnapshot();
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setSelectedDate(previous => previous && nextSnapshot.days.some(day => day.date === previous) ? previous : pickDefaultDate(nextSnapshot));
          setNotice({ kind: 'success', text: t('notice.refreshed'), nonce: Date.now() });
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.refreshFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
        } finally {
          setRefreshing(false);
        }
      }

      async function toggleTask(task) {
        if (busyTaskId !== null) return;
        setBusyTaskId(task.id);
        try {
          const nextSnapshot = await postAction({ action: 'toggleTask', id: task.id, done: !task.done });
          setState({ phase: 'ready', snapshot: nextSnapshot });
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.taskFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
        } finally {
          setBusyTaskId(null);
        }
      }

      async function saveCase(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateCase', id: openCaseId }, payload));
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      function scrollToTodo() {
        const target = document.getElementById('lv-todo-panel');
        if (!target) return;
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
      }

      function viewCalendar(date) {
        setOpenCaseId(null);
        if (date) setSelectedDate(date);
        window.setTimeout(() => {
          const target = document.getElementById('lv-calendar-title');
          if (!target) return;
          const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }, 0);
      }

      const stats = h('div', { className: 'lv-stats' },
        h('div', { className: 'lv-stat lv-stat--blue' },
          h('p', { className: 'lv-stat-label' }, h(Icon, { name: 'note', size: 13 }), t('stats.open')),
          h('div', { className: 'lv-stat-value' }, openCases.length),
          h('p', { className: 'lv-stat-note' }, fill(t('stats.openNote'), { total: cases.length, closed: cases.length - openCases.length }))),
        h('div', { className: 'lv-stat ' + (overdueCases.length ? 'lv-stat--error' : 'lv-stat--ok') },
          h('p', { className: 'lv-stat-label' }, h(Icon, { name: 'alert', size: 13 }), t('stats.overdue')),
          h('div', { className: 'lv-stat-value' }, overdueCases.length),
          h('p', { className: 'lv-stat-note' }, overdueCases.length ? fill(t('stats.overdueNote'), { n: overdueCases.length }) : t('stats.overdueNone'))),
        h('button', {
          type: 'button', className: 'lv-stat lv-stat--amber lv-stat--action', onClick: scrollToTodo,
          title: t('stats.viewTodo'),
          'aria-label': t('stats.today') + ' ' + (todayTotal > 0 ? pendingToday + ' ' + t('stats.todayUnit') : t('stats.todayNone')) + ' · ' + t('stats.viewTodo'),
        },
          h('span', { className: 'lv-stat-label' }, h(Icon, { name: 'clock', size: 13 }), t('stats.today'), h('span', { className: 'lv-stat-go', 'aria-hidden': 'true' }, h(Icon, { name: 'chevronRight', size: 13 }))),
          h('span', { className: 'lv-stat-value' }, todayTotal > 0 ? String(pendingToday) : '—', todayTotal > 0 ? h('span', { className: 'lv-stat-unit' }, t('stats.todayUnit')) : null),
          h('span', { className: 'lv-stat-note' }, todayTotal > 0 ? fill(t('stats.todayNote'), { total: todayTotal, done: todayDone }) : t('stats.todayNone'))),
        h('div', { className: 'lv-stat lv-stat--blue' },
          h('p', { className: 'lv-stat-label' }, h(Icon, { name: 'calendar', size: 13 }), t('stats.next')),
          h('div', { className: 'lv-stat-value lv-stat-value--date' }, nextCase ? shortDate(nextCase.due, lang) : '—'),
          h('p', { className: 'lv-stat-note' }, nextCase ? fill(t('stats.nextNote'), { customer: customerName(nextCase), next: nextCase.next }) : t('stats.nextNone'))));

      const header = h('header', { className: 'lv-header' },
        h('div', { className: 'lv-heading' },
          h('p', { className: 'lv-eyebrow' }, t('eyebrow'), h('span', { className: 'lv-demo' }, t('demo'))),
          h('h1', { className: 'lv-title' }, t('title')),
          h('p', { className: 'lv-subtitle' }, t('subtitle'))),
        h('div', { className: 'lv-head-actions' },
          h('span', { className: 'lv-date-chip' }, h(Icon, { name: 'calendar', size: 14 }), t('todayChip') + ' · ' + longDate(snapshot.today, lang)),
          h('button', {
            type: 'button', className: 'lv-refresh-btn', onClick: refresh, disabled: refreshing,
            'aria-label': refreshing ? t('refreshing') : t('refresh'),
          }, h(Icon, { name: 'refresh', size: 14, className: refreshing ? 'lv-spin' : undefined }),
            h('span', { className: 'lv-refresh-label' }, refreshing ? t('refreshing') : t('refresh')))));

      return h('div', { className: 'lv-page' },
        h('style', null, CSS),
        h('div', { className: 'lv-shell' },
          header,
          stats,
          h(CalendarSection, {
            snapshot, t, lang, selectedDate,
            onSelectDate: (date) => setSelectedDate(date),
            onOpenCase: (id) => setOpenCaseId(id),
          }),
          h('div', { className: 'lv-lower' },
            h(CasesSection, { cases, t, lang, today: snapshot.today, onOpenCase: (id) => setOpenCaseId(id) }),
            h(TodoPanel, {
              day: selectedDay, selectedDate, today: snapshot.today, t, lang, busyTaskId, onToggleTask: toggleTask,
            })),
          h('footer', { className: 'lv-footer' },
            h('span', null, fill(t('footer.source'), { vault: snapshot.vaultName || 'demo-vault' })),
            h('span', null, t('footer.local')))),
        openCase ? h(CaseDialog, { key: openCase.id, item: openCase, t, lang, today: snapshot.today, calendarDates: (snapshot.days || []).map(day => day.date), onClose: closeCase, onSave: saveCase, onViewCalendar: viewCalendar }) : null,
        notice ? h(Toast, { key: notice.nonce, notice, t, onDismiss: () => setNotice(null) }) : null);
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
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'life-vault: dictionaries');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, Workbench));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 10, locale: NS, label: () => t('nav'),
        }, LifeVaultNavIcon));
      },
    };
  },
});
