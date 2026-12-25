window.__ModuleLoader__.load({
  id: '@local/dsh-life-vault',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useRef, useState } = React;
    const h = React.createElement;
    const NS = 'lifeVault';
    const PANEL_ID = 'life-vault';
    const API = '/api/life-vault';
    const CSS = "\n.lv-page {\n  --lv-err: var(--dsw-alias-state-error-primary);\n  --lv-warn: var(--dsw-alias-state-warn-primary);\n  --lv-warn-text: var(--dsw-alias-state-warn-label);\n  --lv-blue: var(--dsw-alias-state-business-primary);\n  --lv-ok: var(--dsw-alias-state-success-primary);\n  --lv-blue-soft: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent);\n  --lv-amber-soft: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent);\n  --lv-err-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);\n  position: relative;\n  width: 100%;\n  height: 100%;\n  min-height: 100%;\n  overflow-y: auto;\n  overflow-x: hidden;\n  background:\n    radial-gradient(900px 420px at 92% -8%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent), transparent 68%),\n    radial-gradient(720px 360px at -8% 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent), transparent 70%),\n    var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.5;\n  text-align: left;\n  -webkit-font-smoothing: antialiased;\n}\n.lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }\n.lv-page button, .lv-page input, .lv-page textarea { font-family: inherit; }\n.lv-page button { -webkit-tap-highlight-color: transparent; }\n.lv-page :where(button, [tabindex]):focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }\n.lv-shell { width: 100%; max-width: 1320px; margin: 0 auto; padding: 30px 34px 30px; }\n\n/* Header */\n.lv-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px 26px; flex-wrap: wrap; margin-bottom: 24px; }\n.lv-heading { min-width: 0; flex: 1 1 360px; }\n.lv-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin: 0 0 9px; color: var(--dsw-alias-label-tertiary); font-size: 12px; font-weight: 600; letter-spacing: .03em; }\n.lv-eyebrow::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-demo { display: inline-flex; align-items: center; gap: 4px; margin-left: 3px; padding: 1px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; letter-spacing: 0; }\n.lv-title { margin: 0; font-size: clamp(28px, 3vw, 36px); line-height: 1.18; font-weight: 650; letter-spacing: -.025em; }\n.lv-subtitle { max-width: 630px; margin: 9px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1.65; }\n.lv-head-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; padding-top: 3px; }\n.lv-date-chip { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; white-space: nowrap; }\n.lv-refresh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; cursor: pointer; transition: background .14s ease, border-color .14s ease, color .14s ease; }\n.lv-refresh-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }\n.lv-refresh-btn:disabled { opacity: .6; cursor: progress; }\n.lv-spin { animation: lv-spin .8s linear infinite; }\n\n/* Stat strip */\n.lv-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; margin-bottom: 28px; }\n.lv-stat { position: relative; min-width: 0; min-height: 112px; display: flex; flex-direction: column; overflow: hidden; padding: 14px 16px 13px 19px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-stat::before { content: ''; position: absolute; left: 8px; top: 17px; bottom: 17px; width: 3px; border-radius: 99px; background: var(--dsw-alias-border-l3); }\n.lv-stat--blue::before { background: var(--dsw-alias-state-business-primary); }\n.lv-stat--error::before { background: var(--dsw-alias-state-error-primary); }\n.lv-stat--amber::before { background: var(--dsw-alias-state-warn-primary); }\n.lv-stat--ok::before { background: var(--dsw-alias-state-success-primary); }\n.lv-stat-label { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; letter-spacing: .015em; }\n.lv-stat-label svg { color: var(--dsw-alias-label-tertiary); }\n.lv-stat-value { display: flex; align-items: baseline; gap: 6px; margin-top: 7px; font-size: 28px; line-height: 1.12; font-weight: 650; letter-spacing: -.025em; font-variant-numeric: tabular-nums; }\n.lv-stat-value--date { font-size: 21px; letter-spacing: -.015em; padding-top: 3px; }\n.lv-stat-unit { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 500; letter-spacing: 0; }\n.lv-stat-note { margin: auto 0 0; padding-top: 10px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-stat--error .lv-stat-value { color: var(--lv-err); } .lv-stat--action { width: 100%; appearance: none; font: inherit; color: inherit; text-align: left; cursor: pointer; } .lv-stat--action:hover { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--dsw-alias-bg-layer-1)); } .lv-stat-go { display: inline-flex; margin-left: auto; color: var(--dsw-alias-label-tertiary); transform: rotate(90deg); }\n\n/* Section headings */\n.lv-sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px 22px; flex-wrap: wrap; margin-bottom: 13px; }\n.lv-sec-lead { min-width: 0; }\n.lv-sec-title { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin: 0; font-size: 20px; line-height: 1.3; font-weight: 650; letter-spacing: -.012em; }\n.lv-sec-sub { margin: 5px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-range-chip { display: inline-flex; align-items: center; height: 23px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); font-size: 11px; font-weight: 550; letter-spacing: .01em; white-space: nowrap; }\n.lv-cal-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }\n.lv-legend { display: inline-flex; align-items: center; gap: 11px; margin: 0; padding: 0; list-style: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.lv-legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }\n.lv-legend-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-legend-dot.is-overdue { background: var(--dsw-alias-state-error-primary); }\n.lv-legend-dot.is-today { background: var(--dsw-alias-state-warn-primary); }\n\n/* Two-week calendar */\n.lv-calendar { display: grid; grid-template-columns: repeat(7, minmax(118px, 1fr)); gap: 10px; margin-bottom: 26px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; overscroll-behavior-x: contain; }\n.lv-day { display: flex; flex-direction: column; min-width: 0; min-height: 128px; padding: 10px 10px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-day:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 65%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-selected { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary), 0 7px 18px color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, var(--dsw-alias-bg-layer-1)); }\n.lv-day-head { display: flex; align-items: baseline; flex-wrap: wrap; row-gap: 2px; gap: 5px; width: 100%; padding: 0; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }\n.lv-day-head:focus-visible { outline-offset: 3px; border-radius: 5px; }\n.lv-day-weekday { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 550; white-space: nowrap; }\n.lv-day-date { color: var(--dsw-alias-label-primary); font-size: 17px; font-weight: 650; letter-spacing: -.02em; line-height: 1.25; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-day-today { margin-left: auto; padding: 1px 6px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10px; font-weight: 650; white-space: nowrap; }\n.lv-day-events { display: flex; flex-direction: column; gap: 4px; min-height: 44px; margin-top: 8px; }\n.lv-event { display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; padding: 3px 6px; border: 0; border-radius: 7px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; line-height: 1.45; text-align: left; cursor: pointer; transition: box-shadow .12s ease; }\n.lv-event:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, transparent); }\n.lv-event.is-overdue { background: var(--lv-err-soft); }\n.lv-event.is-overdue:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }\n.lv-event.is-today { background: var(--lv-amber-soft); }\n.lv-event.is-today:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 48%, transparent); }\n.lv-event-dot { width: 6px; height: 6px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-event.is-overdue .lv-event-dot { background: var(--dsw-alias-state-error-primary); }\n.lv-event.is-today .lv-event-dot { background: var(--dsw-alias-state-warn-primary); } .lv-event-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 12px; height: 12px; } .lv-event.is-overdue .lv-event-mark { color: var(--dsw-alias-state-error-primary); } .lv-event.is-today .lv-event-mark { color: var(--dsw-alias-state-warn-primary); }\n.lv-event-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-event-more { padding: 1px 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-day-foot { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 9px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }\n.lv-day-progress { flex: 1; height: 4px; overflow: hidden; border-radius: 99px; background: var(--dsw-alias-bg-mask-2); }\n.lv-day-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-day-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-day-count { font-variant-numeric: tabular-nums; }\n\n/* Lower layout: cases + selected day's checklist */\n.lv-lower { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr); grid-template-areas: 'cases todo'; gap: 22px; align-items: start; }\n.lv-cases { min-width: 0; }\n.lv-case-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)); gap: 13px; }\n.lv-case { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: 14px 14px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-case:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 9px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }\n.lv-case.is-overdue { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l2)); }\n.lv-case.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 52%, var(--dsw-alias-border-l2)); }\n.lv-case.is-closed { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 42%, var(--dsw-alias-bg-layer-1)); box-shadow: none; }\n.lv-case-head { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.lv-avatar { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 650; line-height: 1; }\n.lv-avatar--claim { background: var(--lv-amber-soft); }\n.lv-avatar--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-case-titles { min-width: 0; flex: 1; }\n.lv-case-name, .lv-case-sub { display: block; }\n.lv-case-name { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.5px; line-height: 1.35; font-weight: 650; letter-spacing: -.005em; }\n.lv-case-sub { margin: 1px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; }\n.lv-status { flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; line-height: 1; white-space: nowrap; }\n.lv-case-head .lv-status { margin-left: auto; }\n.lv-status.is-closed { color: var(--dsw-alias-label-tertiary); background: transparent; }\n.lv-case-body { display: flex; flex-direction: column; gap: 3px; min-height: 69px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }\n.lv-case-label { color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 650; letter-spacing: .08em; line-height: 1.4; }\n.lv-case-next { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-case-closed { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-case-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }\n.lv-due { display: inline-flex; align-items: center; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 550; line-height: 1.5; white-space: nowrap; }\n.lv-due strong { font-weight: 650; font-variant-numeric: tabular-nums; }\n.lv-due svg { flex: none; }\n.lv-due.is-overdue { color: var(--lv-err); }\n.lv-due.is-today { color: var(--dsw-alias-label-primary); }\n.lv-case-link { display: inline-flex; align-items: center; gap: 1px; flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.5; white-space: nowrap; }\n.lv-case:hover .lv-case-link { color: var(--dsw-alias-label-primary); }\n.lv-empty-card { display: flex; align-items: center; gap: 10px; padding: 18px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 14px; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }\n\n/* Daily checklist */\n.lv-todo-panel:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 3px; } .lv-todo-panel { min-width: 0; align-self: start; padding: 17px 16px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }\n.lv-todo-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n.lv-todo-eyebrow { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 650; letter-spacing: .07em; }\n.lv-todo-title { margin: 0; font-size: 19px; line-height: 1.32; font-weight: 650; letter-spacing: -.012em; }\n.lv-todo-count { flex: none; margin-top: 5px; padding: 2px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-progress-track { height: 5px; margin-top: 12px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); }\n.lv-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-todo-list { display: flex; flex-direction: column; gap: 1px; margin: 10px -6px 0; padding: 0; list-style: none; }\n.lv-task { display: flex; align-items: flex-start; gap: 8px; width: 100%; padding: 7px 6px; border: 0; border-radius: 9px; background: transparent; color: inherit; text-align: left; cursor: pointer; transition: background .12s ease; }\n.lv-task:hover:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-task[aria-disabled='true'] { cursor: progress; opacity: .65; } .lv-task[aria-disabled='true']:hover { background: transparent; }\n.lv-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 18px; height: 18px; margin-top: 1px; border: 1.5px solid var(--dsw-alias-border-l3); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary-inverted); transition: background .12s ease, border-color .12s ease; }\n.lv-task[aria-checked='true'] .lv-check { border-color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-primary); }\n.lv-task-time { flex: none; width: 39px; padding-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; font-variant-numeric: tabular-nums; }\n.lv-task-body { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; min-width: 0; }\n.lv-task-title { color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-task[aria-checked='true'] .lv-task-title { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; text-decoration-thickness: 1px; }\n.lv-task-tag { display: inline-flex; align-items: center; height: 16px; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; font-weight: 550; line-height: 1; }\n.lv-todo-done { display: flex; align-items: center; gap: 6px; margin: 10px 2px 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }\n.lv-todo-done svg { flex: none; color: var(--dsw-alias-state-success-primary); }\n.lv-todo-hint { margin: 10px 2px 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.55; }\n.lv-todo-empty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 30px 14px 24px; text-align: center; }\n.lv-todo-empty-icon { display: grid; place-items: center; width: 40px; height: 40px; margin-bottom: 4px; border-radius: 13px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-todo-empty-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 600; }\n.lv-todo-empty-text { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }\n\n/* Footer */\n.lv-footer { display: flex; align-items: center; justify-content: space-between; gap: 6px 20px; flex-wrap: wrap; margin-top: 28px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n.lv-footer strong { font-weight: 600; color: var(--dsw-alias-label-secondary); }\n\n/* Dialog */\n.lv-overlay { position: fixed; inset: 0; z-index: 9000; display: flex; align-items: stretch; justify-content: flex-end; background: var(--dsw-alias-bg-mask-3); backdrop-filter: blur(2px); animation: lv-fade .16s ease-out; }\n.lv-icon-btn { display: grid; place-items: center; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; transition: background .14s ease, color .14s ease; }\n.lv-icon-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-dialog { position: relative; width: min(640px, 100vw); height: 100%; overflow-y: auto; overscroll-behavior: contain; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); box-shadow: -24px 0 70px var(--dsw-alias-bg-mask-1); animation: lv-slide .22s cubic-bezier(.22, .8, .3, 1); outline: none; }\n.lv-dialog:focus { outline: none; }\n.lv-dialog-close { position: absolute; top: 16px; right: 18px; z-index: 2; width: 34px; height: 34px; }\n.lv-dialog-head { padding: 26px 28px 18px; border-bottom: 1px solid var(--dsw-alias-border-l2); }\n.lv-dialog-eyebrow { display: flex; align-items: center; gap: 6px; margin: 0 44px 9px 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 600; letter-spacing: .02em; }\n.lv-dialog-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 10px; }\n.lv-tag { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-weight: 600; line-height: 1; white-space: nowrap; }\n.lv-tag--claim { background: var(--lv-amber-soft); }\n.lv-tag--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-secondary); }\n.lv-dialog-title { margin: 0; padding-right: 36px; font-size: 25px; line-height: 1.32; font-weight: 650; letter-spacing: -.02em; overflow-wrap: anywhere; }\n.lv-dialog-body { display: flex; flex-direction: column; gap: 22px; padding: 20px 28px 34px; }\n\n.lv-next-card { display: flex; flex-direction: column; gap: 12px; padding: 17px 17px 15px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 32%, var(--dsw-alias-border-l2)); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-bg-layer-1)); }\n.lv-next-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }\n.lv-next-title { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 650; letter-spacing: -.005em; }\n.lv-next-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n.lv-next-badge { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-form-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(144px, .8fr); align-items: start; gap: 10px; }\n.lv-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 550; }\n.lv-field-label { display: flex; align-items: center; gap: 4px; }\n.lv-required { color: var(--dsw-alias-state-error-primary); font-style: normal; }\n.lv-input, .lv-textarea { width: 100%; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; outline: none; transition: border-color .12s ease, box-shadow .12s ease; }\n.lv-input { min-height: 38px; padding: 8px 11px; }\n.lv-input[type='date'] { font-variant-numeric: tabular-nums; }\n.lv-textarea { min-height: 64px; padding: 8px 11px; resize: vertical; }\n.lv-input::placeholder, .lv-textarea::placeholder { color: var(--dsw-alias-label-tertiary); opacity: .8; }\n.lv-input:hover, .lv-textarea:hover { border-color: var(--dsw-alias-border-l3); }\n.lv-input:focus, .lv-textarea:focus { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 15%, transparent); }\n.lv-input[aria-invalid='true'], .lv-textarea[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }\n.lv-form-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin-top: 1px; }\n.lv-form-error { flex: 1 1 190px; margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved svg { color: var(--dsw-alias-state-success-primary); } .lv-date-help { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 500; line-height: 1.45; white-space: nowrap; } .lv-form-warning { display: flex; align-items: flex-start; gap: 6px; margin: 0; color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.55; } .lv-form-warning svg { flex: none; margin-top: 2px; color: var(--dsw-alias-state-warn-label); } .lv-form-link { display: inline-flex; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 11.5px; font-weight: 600; line-height: 1.5; text-underline-offset: 2px; text-decoration: underline; cursor: pointer; } .lv-form-link:hover { text-decoration-thickness: 2px; }\n.lv-btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-left: auto; min-height: 36px; padding: 7px 14px; border: 1px solid transparent; border-radius: 10px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, opacity .14s ease; }\n.lv-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }\n.lv-btn-primary:disabled { opacity: .55; cursor: progress; }\n.lv-closed-note { display: flex; align-items: flex-start; gap: 11px; padding: 15px 16px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-closed-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; background: var(--lv-amber-soft); color: var(--dsw-alias-label-primary); }\n.lv-closed-title { margin: 0; font-size: 13.5px; font-weight: 650; }\n.lv-closed-text { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n\n.lv-mini-title { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 650; letter-spacing: .01em; }\n.lv-count-badge { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 550; font-variant-numeric: tabular-nums; }\n.lv-details-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin: 0; }\n.lv-detail { min-width: 0; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }\n.lv-detail dt { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }\n.lv-detail dd { margin: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\n.lv-history-list { margin: 0; padding: 0; list-style: none; }\n.lv-history-item { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 12px; }\n.lv-history-date { display: flex; flex-direction: column; padding-top: 1px; line-height: 1.4; }\n.lv-history-date strong { color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.lv-history-date span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-history-main { position: relative; padding: 0 0 19px 16px; border-left: 1px solid var(--dsw-alias-border-l2); }\n.lv-history-item:last-child .lv-history-main { padding-bottom: 0; border-left-color: transparent; }\n.lv-history-main::before { content: ''; position: absolute; top: 6px; left: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base); }\n.lv-history-item:first-child .lv-history-main::before { background: var(--dsw-alias-state-business-primary); }\n.lv-history-title { margin: 0 0 3px; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-history-bullets { display: flex; flex-direction: column; gap: 2px; margin: 0; padding-left: 15px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }\n.lv-history-bullets li { overflow-wrap: anywhere; }\n.lv-history-bullets li::marker { color: var(--dsw-alias-label-tertiary); }\n.lv-history-empty { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.lv-source-note { margin: -4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n\n/* Loading, error, toast */\n.lv-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; min-height: 58vh; padding: 48px 20px; text-align: center; }\n.lv-state-icon { display: grid; place-items: center; width: 54px; height: 54px; margin-bottom: 7px; border-radius: 17px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-state-icon.is-error { background: var(--lv-err-soft); color: var(--dsw-alias-state-error-primary); }\n.lv-state-title { margin: 0; font-size: 18px; font-weight: 650; letter-spacing: -.01em; }\n.lv-state-text { max-width: 420px; margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; line-height: 1.65; }\n.lv-state-detail { max-width: 500px; margin: 3px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.6; overflow-wrap: anywhere; }\n.lv-spinner { width: 23px; height: 23px; margin-bottom: 11px; border: 2.5px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-state-business-primary); border-radius: 50%; animation: lv-spin .8s linear infinite; }\n.lv-retry { display: inline-flex; align-items: center; gap: 6px; height: 35px; padding: 0 14px; margin-top: 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; cursor: pointer; }\n.lv-retry:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-toast { position: fixed; z-index: 10000; left: 50%; bottom: 24px; transform: translateX(-50%); display: flex; align-items: center; gap: 7px; max-width: min(520px, calc(100vw - 28px)); padding: 8px 8px 8px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-toast-bg); color: var(--dsw-alias-toast-label); box-shadow: 0 10px 32px var(--dsw-alias-bg-mask-1); font-size: 12px; line-height: 1.5; animation: lv-toast-in .18s ease-out; }\n.lv-toast.is-error { border-color: var(--dsw-alias-state-error-primary); }\n.lv-toast-icon { flex: none; display: inline-flex; }\n.lv-toast.is-error .lv-toast-icon { color: var(--dsw-alias-state-error-primary); }\n.lv-toast-close { display: grid; place-items: center; flex: none; padding: 4px; border: 0; border-radius: 50%; background: transparent; color: inherit; opacity: .65; cursor: pointer; }\n.lv-toast-close:hover { opacity: 1; background: var(--dsw-alias-bg-mask-2); }\n\n@keyframes lv-spin { to { transform: rotate(360deg); } }\n@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }\n@keyframes lv-slide { from { opacity: .4; transform: translateX(26px); } to { opacity: 1; transform: translateX(0); } }\n@keyframes lv-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }\n\n@media (max-width: 1180px) {\n  .lv-lower { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'cases' 'todo'; }\n  .lv-case-grid { grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); }\n}\n@media (max-width: 900px) {\n  .lv-shell { padding: 24px 22px 28px; }\n  .lv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-stat { min-height: 104px; }\n  .lv-dialog-head { padding: 24px 24px 16px; }\n  .lv-dialog-body { padding: 18px 24px 28px; }\n}\n@media (max-width: 720px) {\n  .lv-shell { padding: 20px 16px 24px; }\n  .lv-day { min-height: 120px; }\n  .lv-head-actions { justify-content: flex-start; }\n  .lv-refresh-btn { width: 34px; padding: 0; }\n  .lv-refresh-label { display: none; }\n  .lv-form-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-cal-meta { align-items: flex-start; flex-direction: column; gap: 7px; }\n  .lv-dialog-head { padding: 22px 18px 14px; }\n  .lv-dialog-body { padding: 16px 18px 26px; gap: 18px; }\n  .lv-dialog-title { font-size: 22px; }\n  .lv-stat-note { white-space: normal; }\n}\n@media (max-width: 430px) {\n  .lv-stats { gap: 9px; }\n  .lv-stat { padding: 12px 12px 12px 18px; }\n  .lv-details-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-history-item { grid-template-columns: 50px minmax(0, 1fr); gap: 9px; }\n  .lv-case-grid { grid-template-columns: minmax(0, 1fr); }\n}\n@media (prefers-reduced-motion: reduce) {\n  .lv-page *, .lv-page *::before, .lv-page *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }\n}\n\n/* Page tabs and secondary controls */\n.lv-tabs { display: inline-flex; align-items: center; gap: 4px; margin: 0 0 22px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }\n.lv-tab { appearance: none; border: 0; border-radius: 10px; padding: 8px 16px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 600; line-height: 1.3; cursor: pointer; transition: background .14s ease, color .14s ease; }\n.lv-tab:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-tab.is-active { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-label-primary-inverted); }\n.lv-btn-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, border-color .14s ease, color .14s ease; }\n.lv-btn-secondary:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }\n.lv-btn-secondary:disabled { opacity: .55; cursor: progress; }\n\n/* Month calendar page */\n.lv-month-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(268px, 312px); gap: 16px; align-items: start; }\n.lv-month-section { min-width: 0; }\n.lv-month-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px 16px; flex-wrap: wrap; margin-bottom: 12px; }\n.lv-month-nav { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.lv-nav-btn { width: 34px; height: 34px; }\n.lv-month-title { margin: 0 4px; font-size: 19px; font-weight: 650; letter-spacing: -.01em; line-height: 1.3; }\n.lv-today-btn { height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; cursor: pointer; }\n.lv-today-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-today-btn:disabled { opacity: .55; cursor: progress; }\n.lv-month-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n.lv-month .lv-event-name { min-width: 0; }\n.lv-month-wrap { min-width: 0; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; overscroll-behavior-x: contain; }\n.lv-weekdays { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; min-width: 620px; margin: 0 0 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 600; text-align: center; }\n.lv-month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; min-width: 620px; }\n.lv-month .lv-day { min-width: 0; min-height: 108px; padding: 6px 7px; border-radius: 12px; cursor: default; }\n.lv-month .lv-day:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }\n.lv-month .lv-day.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-month .lv-day.is-outside { opacity: .48; }\n.lv-month .lv-day-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; }\n.lv-month .lv-day-events { min-height: 24px; margin-top: 5px; gap: 3px; }\n.lv-month .lv-event { padding: 2px 5px; font-size: 10.5px; gap: 4px; }\n.lv-month .lv-day-foot { padding-top: 6px; gap: 5px; flex-wrap: wrap; white-space: normal; }\n.lv-month .lv-day-count { font-size: 10px; }\n.lv-month .lv-day-progress { flex-basis: 100%; }\n.lv-month .lv-event-more { padding: 0 2px; font-size: 10px; text-align: left; }\n.lv-todo-date { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n\n/* Customers page */\n.lv-customer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 13px; }\n.lv-customer { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-customer:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 9px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }\n.lv-customer-head { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.lv-avatar--customer { background: var(--lv-amber-soft); }\n.lv-customer-body { display: flex; flex-direction: column; gap: 4px; min-height: 52px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }\n.lv-customer-meta { color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 550; line-height: 1.5; }\n.lv-customer-next { color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\n\n/* Customer links in dialogs */\n.lv-linked-customer { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }\n.lv-linked-customer-info { min-width: 0; }\n.lv-linked-customer-name { margin: 0; font-size: 13px; font-weight: 650; }\n.lv-linked-customer-contact { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-linked-cases { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }\n.lv-linked-case { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; font: inherit; }\n.lv-linked-case:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-linked-case-name { min-width: 0; font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }\n.lv-linked-case-meta { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }\n\n/* Forms */\n.lv-form-stack { display: flex; flex-direction: column; gap: 12px; }\n.lv-form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }\n.lv-form-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }\n.lv-form-actions .lv-btn-primary { margin-left: 0; }\nselect.lv-input { appearance: auto; }\n.lv-cases-page, .lv-customers-page { min-width: 0; }\n\n@media (max-width: 980px) {\n  .lv-month-layout { grid-template-columns: minmax(0, 1fr); }\n  .lv-month .lv-day { min-height: 104px; }\n}\n@media (max-width: 720px) {\n  .lv-form-row { grid-template-columns: minmax(0, 1fr); }\n  .lv-customer-grid { grid-template-columns: minmax(0, 1fr); }\n}\n\n/* Close case card */\n.lv-close-card { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, var(--dsw-alias-border-l2)); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-close-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }\n.lv-close-copy { min-width: 0; flex: 1 1 220px; }\n.lv-close-title { margin: 0; font-size: 13.5px; font-weight: 650; }\n.lv-close-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }\n.lv-btn-danger { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2)); border-radius: 10px; background: var(--lv-err-soft); color: var(--dsw-alias-state-error-primary); font-size: 12px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; }\n.lv-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }\n.lv-btn-danger:disabled { opacity: .55; cursor: progress; }\n.lv-close-form { display: flex; flex-direction: column; gap: 10px; }\n.lv-close-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }\n\n/* Case time controls */\n.lv-time-row { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }\n.lv-check-field { display: inline-flex; align-items: center; gap: 7px; min-height: 38px; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; cursor: pointer; }\n.lv-check-field input { width: 16px; height: 16px; accent-color: var(--dsw-alias-state-business-primary); }\n.lv-time-selects { display: grid; grid-template-columns: repeat(2, minmax(120px, 1fr)); gap: 10px; flex: 1 1 280px; }\n.lv-time-field { min-width: 0; }\n/* Day cell to-do previews */\n.lv-day-tasks { display: flex; flex-direction: column; gap: 2px; min-height: 14px; margin-top: 4px; min-width: 0; }\n.lv-day-task { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.45; }\n.lv-day-task.is-done { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; }\n.lv-day-more { color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.4; }\n.lv-month .lv-day { cursor: pointer; }\n.lv-month .lv-day:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); }\n.lv-month .lv-day-head { padding: 0; border: 0; background: transparent; color: inherit; cursor: pointer; }\n.lv-day-dialog-list { margin: 0; }\n.lv-reopen-card { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n\n/* To-dos management page */\n.lv-todos-page { min-width: 0; }\n.lv-todo-category { margin-bottom: 20px; }\n.lv-todo-category-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }\n.lv-todo-category-title { margin: 0; font-size: 15px; font-weight: 650; }\n.lv-todo-routines { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }\n.lv-routine-card { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; font: inherit; transition: border-color .14s ease, background .14s ease; }\n.lv-routine-card:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); }\n.lv-routine-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n.lv-routine-title { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-routine-meta { font-size: 11px; color: var(--dsw-alias-label-tertiary); line-height: 1.5; }\n.lv-routine-repeat { flex: none; display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }\n.lv-weekday-picker { margin: 0; padding: 0; border: 0; }\n.lv-weekday-options { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }\n.lv-weekday-option { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; font-size: 11.5px; cursor: pointer; }\n/* Google-style day calendar modal */\n.lv-day-overlay { position: fixed; inset: 0; z-index: 9100; display: flex; align-items: center; justify-content: center; padding: 18px; background: var(--dsw-alias-bg-mask-3); backdrop-filter: blur(2px); }\n.lv-day-modal { width: min(960px, 96vw); max-height: 92vh; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-base); box-shadow: 0 24px 80px color-mix(in srgb, var(--dsw-alias-bg-mask-1) 85%, transparent); }\n.lv-day-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 13px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); }\n.lv-day-nav { display: flex; align-items: center; gap: 4px; flex: 1 1 260px; justify-content: center; min-width: 0; }\n.lv-day-modal-title { margin: 0; font-size: 16px; font-weight: 650; text-align: center; }\n.lv-day-toolbar .lv-dialog-close { position: static; margin-left: auto; flex: none; }\n.lv-day-allday { display: flex; gap: 10px; align-items: flex-start; padding: 8px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); min-height: 42px; }\n.lv-day-allday-label { flex: none; width: 48px; padding-top: 4px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; text-align: right; }\n.lv-day-allday-list { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }\n.lv-day-allday-empty { color: var(--dsw-alias-label-tertiary); font-size: 11px; padding-top: 4px; }\n.lv-day-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border: 0; border-left: 3px solid var(--dsw-alias-state-business-primary); border-radius: 6px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; cursor: pointer; font-family: inherit; }\n.lv-day-chip--task { border-left-color: var(--dsw-alias-state-warn-primary); background: var(--lv-amber-soft); }\n.lv-day-chip.is-done { opacity: .55; text-decoration: line-through; }\n.lv-day-chip.is-overdue { border-left-color: var(--dsw-alias-state-error-primary); background: var(--lv-err-soft); }\n.lv-day-chip-check { font-size: 10px; }\n.lv-day-scroll { overflow-y: auto; overscroll-behavior: contain; }\n.lv-day-grid { display: flex; min-height: 0; }\n.lv-day-hours { flex: none; width: 58px; padding-top: 0; }\n.lv-day-hour-label { box-sizing: border-box; padding-right: 8px; text-align: right; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1; }\n.lv-day-track { position: relative; flex: 1; min-width: 0; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }\n.lv-day-hour-line { position: absolute; left: 0; right: 0; border-top: 1px solid var(--dsw-alias-border-l1); pointer-events: none; }\n.lv-day-event { position: absolute; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; overflow: hidden; padding: 3px 6px; border: 0; border-left: 3px solid var(--dsw-alias-state-business-primary); border-radius: 6px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); text-align: left; cursor: pointer; font-family: inherit; z-index: 2; }\n.lv-day-event--routine { border-left-color: var(--dsw-alias-state-warn-primary); background: var(--lv-amber-soft); }\n.lv-day-event--daily { border-left-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); }\n.lv-day-event.is-overdue { border-left-color: var(--dsw-alias-state-error-primary); background: var(--lv-err-soft); }\n.lv-day-event.is-done { opacity: .55; }\n.lv-day-event-title { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 600; line-height: 1.3; }\n.lv-day-event-time { color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.3; white-space: nowrap; }\n.lv-day-now { position: absolute; left: 0; right: 0; border-top: 2px solid var(--dsw-alias-state-error-primary); z-index: 3; pointer-events: none; }\n\n.lv-day-more--button { display: inline-flex; align-items: center; gap: 4px; width: fit-content; padding: 1px 6px 1px 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10px; font-weight: 600; line-height: 1.5; cursor: pointer; }\n.lv-day-more--button:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-day-more-box { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 10px; height: 10px; border: 1px solid currentColor; border-radius: 2.5px; }\n.lv-day-more--button.is-complete { color: var(--dsw-alias-state-success-primary); }\n\n/* To-do badge matches case event chip but green */\n.lv-day-more--button { display: flex; align-items: center; gap: 4px; width: 100%; min-width: 0; padding: 2px 5px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 17%, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 10.5px; font-weight: 600; line-height: 1.45; text-align: left; cursor: pointer; transition: background .12s ease, box-shadow .12s ease; }\n.lv-day-more--button:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 25%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, transparent); }\n.lv-day-more-box { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 10px; height: 10px; border: 1px solid var(--dsw-alias-state-success-primary); border-radius: 2.5px; color: var(--dsw-alias-state-success-primary); }\n.lv-day-more--button.is-complete { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }\n.lv-day-more-count { flex: none; font-weight: 700; }\n.lv-day-more-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n/* Category dropdown */\n.lv-select { position: relative; min-width: 0; }\n.lv-select-trigger { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; text-align: left; cursor: pointer; }\n.lv-select-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-select-caret { flex: none; color: var(--dsw-alias-label-tertiary); transition: transform .14s ease; }\n.lv-select.is-open .lv-select-caret { transform: rotate(90deg); }\n.lv-select-menu { position: absolute; z-index: 30; top: calc(100% + 4px); left: 0; right: 0; margin: 0; padding: 4px; list-style: none; max-height: 168px; overflow-y: auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); box-shadow: 0 12px 28px color-mix(in srgb, var(--dsw-alias-bg-mask-1) 60%, transparent); }\n.lv-select-option { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 9px; border-radius: 7px; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.4; cursor: pointer; }\n.lv-select-option:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-select-option.is-selected { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent); font-weight: 600; }\n.lv-select-option--new { color: var(--dsw-alias-label-tertiary); }\n.lv-select-option--new.is-selected { color: var(--dsw-alias-label-primary); }\n.lv-new-category-input { margin-top: 8px; }\n.lv-new-category-input::placeholder { color: var(--dsw-alias-label-tertiary); font-weight: 400; }\n\n.lv-select-option--input { padding: 0; }\n.lv-select-option--input:focus-within { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-select-option-input { box-sizing: border-box; width: 100%; padding: 6px 9px; border: 0; border-radius: 7px; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; line-height: 1.4; }\n.lv-select-option-input::placeholder { color: var(--dsw-alias-label-tertiary); font-weight: 400; }\n\n/* v0.7 form + category tweaks */\n.lv-form-stack { gap: 14px; }\n.lv-next-card { gap: 14px; }\n.lv-time-row { min-height: 62px; align-items: flex-end; }\n.lv-input:disabled { opacity: .6; cursor: not-allowed; }\n.lv-select-option--input { padding: 0 4px 0 8px; gap: 5px; }\n.lv-select-option-input { width: auto; flex: 1 1 auto; min-width: 0; padding: 6px 2px; }\n.lv-select-input-icon { flex: none; opacity: .45; font-size: 12px; line-height: 1; }\n\n.lv-date-help--inline { margin-left: auto; }\n";
    const ZH = {"locale":"zh-TW","nav":"壽險工作台","eyebrow":"壽險案件・每日工作台","title":"壽險工作台","subtitle":"把案件進度、客戶資料與每日例行，收在同一張行事曆上。","demo":"Obsidian Vault","todayChip":"今天","refresh":"重新整理","refreshing":"整理中…","stats.open":"進行中案件","stats.openNote":"{total} 件案件・{closed} 件已結案","stats.overdue":"逾期未處理","stats.overdueNote":"有 {n} 件需要優先處理","stats.overdueNone":"目前沒有逾期案件","stats.today":"今日代辦","stats.todayUnit":"項未完成","stats.todayNote":"今日 {total} 項・已完成 {done} 項","stats.todayNone":"今天沒有排定例行","stats.next":"最近的期限","stats.nextNote":"{customer}・{next}","stats.nextNone":"目前沒有待追蹤的期限","stats.viewTodo":"查看今日代辦事項","calendar.title":"月曆","calendar.subtitle":"整月行事曆與今日例行","calendar.progress":"完成 {done}/{total}","calendar.noTasks":"沒有待辦","calendar.more":"另有 {n} 件","calendar.empty":"這個月沒有可顯示的資料。","legend.overdue":"逾期","legend.today":"今天","legend.upcoming":"待追蹤","cases.title":"案件","cases.empty":"還沒有案件。","cases.subtitle":"{open} 件進行中・{closed} 件已結案・依 Base 狀態順序，點開查看完整紀錄","case.next":"下一步","case.view":"查看紀錄","case.closedShort":"已結案，沒有待辦下一步","case.closedOn":"已於 {date} 結案","case.overdue":"逾期 {n} 天","case.today":"今天到期","case.upcoming":"{n} 天後到期","todo.eyebrow":"今日代辦事項","todo.titleToday":"今日代辦事項","todo.titleOther":"{date} 例行","todo.doneOf":"{done} / {total} 完成","todo.routine":"例行","todo.empty":"今天沒有排定例行","todo.emptyHint":"今天沒有例行任務，好好休息。","todo.allDone":"這天的例行全部完成了，辛苦了。","todo.hint":"點一下即可完成。例行任務會寫入當日 override 筆記並更新主筆記的 skipDates；取消時可能移除該 override。","dialog.eyebrow":"案件紀錄","dialog.close":"關閉案件視窗","dialog.nextTitle":"下一次重要時間點","dialog.nextHint":"決定下一步要做什麼、哪一天要提醒自己。儲存後會同步到案件筆記與行事曆。","dialog.nextLabel":"下一步","dialog.nextPlaceholder":"例如：追蹤要保書簽回","dialog.dateLabel":"日期","dialog.noteLabel":"本次進度（選填）","dialog.notePlaceholder":"記下剛剛發生的事、客戶回覆或要注意的地方","dialog.save":"儲存下一步","dialog.saving":"儲存中…","dialog.saved":"已儲存，行事曆已更新","dialog.errorRequired":"請填寫下一步與日期。","dialog.errorDate":"請選擇有效的日期。","dialog.error":"儲存失敗：{message}","dialog.closedTitle":"此案已結案","dialog.closedText":"這件案件已完成，沒有下一次時間點。過往紀錄仍完整保留在下方。","dialog.historyTitle":"進度紀錄","dialog.historyCount":"{n} 筆","dialog.historyEmpty":"還沒有進度紀錄。","dialog.detailsTitle":"基本資料","dialog.source":"資料來自 Obsidian Vault 的 Markdown 筆記；儲存後會寫回原檔。","dialog.viewCalendar":"查看行事曆","dialog.savedOffCalendar":"已儲存；此日期在目前顯示月份之外","dialog.noCalendarDate":"這個日期不在目前顯示的月份，儲存後仍會更新案件與最近期限，但不會出現在目前的月曆。","dialog.requiredAria":"必填","notice.taskFailed":"待辦更新失敗：{message}","notice.refreshFailed":"重新整理失敗：{message}","notice.refreshed":"已重新整理","notice.dismiss":"關閉通知","loading.title":"正在整理今天的工作台…","loading.hint":"讀取案件、待辦與行事曆","error.title":"無法載入工作台","error.hint":"請確認 DSH 外掛仍在執行，然後再試一次。","error.retry":"再試一次","footer.source":"資料來源：{vault}・個案與例行任務以 Obsidian 筆記為準","footer.local":"月曆與例行同步回 Markdown","page.calendar":"行事曆","page.cases":"案件","page.customers":"客戶","page.navAria":"工作台頁面","calendar.monthPrev":"上個月","calendar.monthNext":"下個月","calendar.thisMonth":"本月","calendar.routinesShort":"{done}/{total} 例行","calendar.monthLoading":"載入中…","calendar.daysCount":"{count} 天","dialog.cancel":"取消","dialog.customerTitle":"客戶","dialog.noCustomer":"尚未建立這位客戶的筆記","case.viewCustomer":"查看客戶","cases.add":"新增案件","cases.createTitle":"新增案件","cases.createEyebrow":"案件紀錄","cases.customerLabel":"客戶","cases.typeLabel":"類型","cases.categoryLabel":"險種／方案","cases.categoryPlaceholder":"例如：癌症險","cases.statusLabel":"狀態","cases.create":"建立案件","cases.creating":"建立中…","cases.errorRequired":"請填寫客戶、類型、險種、下一步與日期。","cases.error":"建立失敗：{message}","cases.noCustomers":"請先到「客戶」頁新增客戶。","customers.title":"客戶","customers.subtitle":"{count} 位客戶・案件以姓名對應客戶","customers.add":"新增客戶","customers.empty":"還沒有客戶。","customers.view":"查看客戶","customers.casesCount":"{n} 件案件","customers.noCases":"尚未有案件","customers.noOpenCases":"目前沒有進行中案件","customers.noContact":"尚未填寫聯絡方式","customers.createEyebrow":"客戶資料","customers.editEyebrow":"客戶資料","customers.createTitle":"新增客戶","customers.nameLabel":"姓名","customers.statusLabel":"狀態","customers.phoneLabel":"電話","customers.emailLabel":"Email","customers.notesLabel":"備註","customers.notesPlaceholder":"記載客戶偏好、家庭成員或要注意的事","customers.save":"儲存客戶","customers.create":"建立客戶","customers.saving":"儲存中…","customers.errorRequired":"請填寫客戶姓名。","customers.error":"儲存失敗：{message}","customers.linkedTitle":"關聯案件","customers.linkedEmpty":"這位客戶目前沒有案件。","notice.monthFailed":"切換月份失敗：{message}","dialog.closeCase":"結案","dialog.closeCaseTitle":"將此案件標記為已結案","dialog.closeCaseHint":"結案後會把狀態改成「已結案」、下一步改成「—」、移除 due，行事曆不再顯示這件案件；仍可查看歷史紀錄。","dialog.closeNoteLabel":"結案說明（選填）","dialog.closeNotePlaceholder":"例如：理賠金已入帳，通知客戶確認","dialog.closeCaseCancel":"先不結案","dialog.closeCaseConfirm":"確認結案","dialog.closing":"結案中…","dialog.closeCaseError":"結案失敗：{message}","notice.caseClosed":"案件已結案","dialog.allDay":"全天","dialog.startTime":"開始時間","dialog.endTime":"結束時間","dialog.errorTime":"結束時間必須晚於開始時間。","dialog.reopenCase":"重新開啟案件","dialog.reopenCaseTitle":"將此案件重新開啟","dialog.reopenCaseHint":"案件會變回進行中，今天會重新出現在行事曆上。","dialog.reopenCaseConfirmHint":"重新開啟後，狀態會設為第一個未結案狀態、下一步為「重新開啟案件」、到期日為今天。","dialog.reopenCaseConfirm":"確認重新開啟","dialog.reopening":"重新開啟中…","dialog.reopenError":"重新開啟失敗：{message}","notice.caseReopened":"案件已重新開啟","day.eyebrow":"當日行程","day.tasksTitle":"代辦事項","day.casesTitle":"到期案件","day.noTasks":"這天沒有代辦事項。","day.noCases":"這天沒有到期案件。","day.notToday":"這不是今天；勾選代辦仍會寫回當日的例行完成狀態。","page.todos":"代辦事項","todos.title":"代辦事項","todos.subtitle":"{count} 個代辦事項・依分類整理","todos.add":"新增代辦事項","todos.empty":"還沒有代辦事項。","todos.everyDay":"每天","todos.everyDays":"每 {n} 天","todos.weeklyOn":"每週 {days}","todos.everyNWeeks":"每 {n} 週","todos.allDay":"全天","todos.fromDate":"{date} 起","todos.dateRange":"{start} ～ {end}","todos.nameLabel":"名稱","todos.categoryLabel":"分類","todos.repeatLabel":"重複方式","todos.repeatDaily":"每天","todos.repeatWeekly":"每週指定星期","todos.intervalLabel":"重複間隔","todos.intervalDailyHint":"每幾天重複一次（1 = 每天）","todos.intervalWeeklyHint":"每幾週重複一次（1 = 每週）","todos.weekdaysLabel":"重複星期","todos.startDateLabel":"開始日期","todos.endDateLabel":"結束日期","todos.endDateHint":"留空表示不設結束日期","todos.save":"儲存代辦事項","todos.create":"建立代辦事項","todos.saving":"儲存中…","todos.editEyebrow":"代辦事項設定","todos.createEyebrow":"代辦事項設定","todos.createTitle":"新增代辦事項","todos.errorTitle":"請填寫代辦事項名稱。","todos.errorDays":"請至少選擇一個重複星期。","todos.errorStart":"請選擇有效的開始日期。","todos.errorEnd":"結束日期必須有效且不早於開始日期。","todos.errorInterval":"重複間隔必須是 1 到 365 的整數。","todos.error":"儲存失敗：{message}","day.prev":"前一天","day.next":"後一天","day.allDay":"全天","day.noAllDay":"沒有全天行程","calendar.todoItems":"項代辦事項","todos.categoryNew":"新增分類","todos.categoryPlaceholder":"輸入新分類名稱","todos.repeatWeekday":"每個工作日","todos.everyWeekday":"每個工作日","todos.intervalWeekdayHint":"每個工作日重複（不套用間隔）","dialog.actionsAria":"案件操作","dialog.actionComplete":"完成","dialog.actionCompleting":"完成中…","dialog.actionCompleted":"已完成","dialog.actionNext":"輸入下一步","dialog.actionClose":"結案","dialog.stepCompletedNote":"本次活動已完成。尚未安排下一步；可以選擇「輸入下一步」或「結案」。","dialog.completeError":"完成失敗：{message}","notice.stepCompleted":"本次活動已完成","case.noNext":"尚未安排下一步","case.completed":"本次活動已完成"};
    const EN = {"locale":"en-US","nav":"Life vault","eyebrow":"Life insurance · daily workspace","title":"Life vault","subtitle":"Keep cases, customers and daily routines together on one calendar.","demo":"Obsidian Vault","todayChip":"Today","refresh":"Refresh","refreshing":"Refreshing…","stats.open":"Open cases","stats.openNote":"{total} cases · {closed} closed","stats.overdue":"Overdue","stats.overdueNote":"{n} need attention first","stats.overdueNone":"No overdue cases right now","stats.today":"Today’s to-dos","stats.todayUnit":"left","stats.todayNote":"{total} today · {done} done","stats.todayNone":"No routines scheduled for today","stats.next":"Nearest deadline","stats.nextNote":"{customer} · {next}","stats.nextNone":"No upcoming deadline","stats.viewTodo":"View today’s to-dos","calendar.title":"Month calendar","calendar.subtitle":"Full-month calendar and today’s routines","calendar.progress":"{done}/{total} done","calendar.noTasks":"No to-dos","calendar.more":"+{n} more","calendar.empty":"Nothing to show for this month.","legend.overdue":"Overdue","legend.today":"Today","legend.upcoming":"Upcoming","cases.title":"Cases","cases.empty":"No cases yet.","cases.subtitle":"{open} open · {closed} closed · Ordered by Base status; open a case for its full history","case.next":"Next step","case.view":"View history","case.closedShort":"Closed — no next step","case.closedOn":"Closed on {date}","case.overdue":"{n} days overdue","case.today":"Due today","case.upcoming":"Due in {n} days","todo.eyebrow":"Today’s to-do list","todo.titleToday":"Today’s to-dos","todo.titleOther":"Routines for {date}","todo.doneOf":"{done} / {total} done","todo.routine":"Routine","todo.empty":"No routines scheduled for today","todo.emptyHint":"No routines today. Enjoy the break.","todo.allDone":"All routines for this day are done. Nice work.","todo.hint":"Click to complete. Routine tasks write a per-day override note and update the master's skipDates; unchecking may remove that override.","dialog.eyebrow":"Case record","dialog.close":"Close case window","dialog.nextTitle":"Next important date","dialog.nextHint":"Choose the next action and the day you want to be reminded. Saving updates the case note and the calendar.","dialog.nextLabel":"Next step","dialog.nextPlaceholder":"e.g. Follow up on the signed application","dialog.dateLabel":"Date","dialog.noteLabel":"Progress note (optional)","dialog.notePlaceholder":"What just happened, what the client said, or anything to remember","dialog.save":"Save next step","dialog.saving":"Saving…","dialog.saved":"Saved — the calendar is updated","dialog.errorRequired":"Enter a next step and a date.","dialog.errorDate":"Choose a valid date.","dialog.error":"Could not save: {message}","dialog.closedTitle":"This case is closed","dialog.closedText":"This case is complete and has no next date. Its history stays below.","dialog.historyTitle":"Progress history","dialog.historyCount":"{n} entries","dialog.historyEmpty":"No progress entries yet.","dialog.detailsTitle":"Case details","dialog.source":"Stored as Markdown notes in the Obsidian vault; saving writes back to the original files.","dialog.viewCalendar":"View calendar","dialog.savedOffCalendar":"Saved — this date is outside the displayed month","dialog.noCalendarDate":"This date is outside the displayed month. Saving updates the case and nearest deadline, but no event appears in the current month.","dialog.requiredAria":"required","notice.taskFailed":"Could not update the to-do: {message}","notice.refreshFailed":"Could not refresh: {message}","notice.refreshed":"Refreshed","notice.dismiss":"Dismiss notification","loading.title":"Getting your workspace ready…","loading.hint":"Loading cases, to-dos and the calendar","error.title":"Could not load the workspace","error.hint":"Check that the DSH plugin is still running, then try again.","error.retry":"Try again","footer.source":"Source: {vault} · Cases and routines follow the Obsidian notes","footer.local":"Month calendar and routines sync back to Markdown","page.calendar":"Calendar","page.cases":"Cases","page.customers":"Customers","page.navAria":"Workbench pages","calendar.monthPrev":"Previous month","calendar.monthNext":"Next month","calendar.thisMonth":"This month","calendar.routinesShort":"{done}/{total} routines","calendar.monthLoading":"Loading…","calendar.daysCount":"{count} days","dialog.cancel":"Cancel","dialog.customerTitle":"Customer","dialog.noCustomer":"No customer note for this case","case.viewCustomer":"View customer","cases.add":"New case","cases.createTitle":"New case","cases.createEyebrow":"Case record","cases.customerLabel":"Customer","cases.typeLabel":"Type","cases.categoryLabel":"Product / plan","cases.categoryPlaceholder":"e.g. Cancer insurance","cases.statusLabel":"Status","cases.create":"Create case","cases.creating":"Creating…","cases.errorRequired":"Enter customer, type, product, next step and date.","cases.error":"Could not create: {message}","cases.noCustomers":"Add a customer on the Customers page first.","customers.title":"Customers","customers.subtitle":"{count} customers · cases link to customers by name","customers.add":"New customer","customers.empty":"No customers yet.","customers.view":"View customer","customers.casesCount":"{n} cases","customers.noCases":"No cases yet","customers.noOpenCases":"No open cases","customers.noContact":"No contact info","customers.createEyebrow":"Customer record","customers.editEyebrow":"Customer record","customers.createTitle":"New customer","customers.nameLabel":"Name","customers.statusLabel":"Status","customers.phoneLabel":"Phone","customers.emailLabel":"Email","customers.notesLabel":"Notes","customers.notesPlaceholder":"Preferences, family, or things to remember","customers.save":"Save customer","customers.create":"Create customer","customers.saving":"Saving…","customers.errorRequired":"Enter a customer name.","customers.error":"Could not save: {message}","customers.linkedTitle":"Linked cases","customers.linkedEmpty":"No cases linked to this customer yet.","notice.monthFailed":"Could not load month: {message}","dialog.closeCase":"Close case","dialog.closeCaseTitle":"Mark this case as closed","dialog.closeCaseHint":"Closing sets the status to closed, sets the next step to —, removes due, and hides the case from the calendar. History stays available.","dialog.closeNoteLabel":"Closing note (optional)","dialog.closeNotePlaceholder":"e.g. Claim paid; customer confirmed receipt","dialog.closeCaseCancel":"Not yet","dialog.closeCaseConfirm":"Confirm close","dialog.closing":"Closing…","dialog.closeCaseError":"Could not close: {message}","notice.caseClosed":"Case closed","dialog.allDay":"All day","dialog.startTime":"Start time","dialog.endTime":"End time","dialog.errorTime":"End time must be later than start time.","dialog.reopenCase":"Reopen case","dialog.reopenCaseTitle":"Reopen this case","dialog.reopenCaseHint":"The case becomes active again and returns to today’s calendar.","dialog.reopenCaseConfirmHint":"Reopening sets the first open status, the next step to “Reopen case”, and due to today.","dialog.reopenCaseConfirm":"Confirm reopen","dialog.reopening":"Reopening…","dialog.reopenError":"Could not reopen: {message}","notice.caseReopened":"Case reopened","day.eyebrow":"Day agenda","day.tasksTitle":"To-dos","day.casesTitle":"Due cases","day.noTasks":"No to-dos for this day.","day.noCases":"No cases due on this day.","day.notToday":"This is not today; toggling still writes the routine completion for that date.","page.todos":"To-dos","todos.title":"To-dos","todos.subtitle":"{count} to-dos · grouped by category","todos.add":"New to-do","todos.empty":"No to-dos yet.","todos.everyDay":"Every day","todos.everyDays":"Every {n} days","todos.weeklyOn":"Every week on {days}","todos.everyNWeeks":"every {n} weeks","todos.allDay":"All day","todos.fromDate":"From {date}","todos.dateRange":"{start} – {end}","todos.nameLabel":"Name","todos.categoryLabel":"Category","todos.repeatLabel":"Repeat","todos.repeatDaily":"Daily","todos.repeatWeekly":"Weekly on selected days","todos.intervalLabel":"Repeat interval","todos.intervalDailyHint":"Every N days (1 = daily)","todos.intervalWeeklyHint":"Every N weeks (1 = weekly)","todos.weekdaysLabel":"Repeat on","todos.startDateLabel":"Start date","todos.endDateLabel":"End date","todos.endDateHint":"Leave empty for no end date","todos.save":"Save to-do","todos.create":"Create to-do","todos.saving":"Saving…","todos.editEyebrow":"To-do settings","todos.createEyebrow":"To-do settings","todos.createTitle":"New to-do","todos.errorTitle":"Enter a to-do name.","todos.errorDays":"Select at least one weekday.","todos.errorStart":"Choose a valid start date.","todos.errorEnd":"End date must be valid and not earlier than start date.","todos.errorInterval":"Repeat interval must be a whole number from 1 to 365.","todos.error":"Could not save: {message}","day.prev":"Previous day","day.next":"Next day","day.allDay":"All day","day.noAllDay":"No all-day events","calendar.todoItems":"to-dos","todos.categoryNew":"New category","todos.categoryPlaceholder":"Enter a new category name","todos.repeatWeekday":"Every weekday","todos.everyWeekday":"Every weekday","todos.intervalWeekdayHint":"Repeats every weekday (interval not applied)","dialog.actionsAria":"Case actions","dialog.actionComplete":"Complete","dialog.actionCompleting":"Completing…","dialog.actionCompleted":"Completed","dialog.actionNext":"Enter next step","dialog.actionClose":"Close case","dialog.stepCompletedNote":"This activity is complete. No next step is scheduled; choose “Enter next step” or “Close case”.","dialog.completeError":"Could not complete: {message}","notice.stepCompleted":"Activity completed","case.noNext":"No next step scheduled","case.completed":"Activity completed"};

    const DAY = 86400000;

    const ICONS = {
      calendar: [
        ['rect', { x: 3, y: 5, width: 18, height: 16, rx: 3.5 }],
        ['path', { d: 'M8 3v4M16 3v4M3 10h18' }],
      ],
      check: [['path', { d: 'M5 12.5l4.2 4.2L19 7' }]],
      chevronRight: [['path', { d: 'M9 5l7 7-7 7' }]],
      chevronLeft: [['path', { d: 'M15 5l-7 7 7 7' }]],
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
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      user: [
        ['circle', { cx: 12, cy: 8, r: 4 }],
        ['path', { d: 'M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5' }],
      ],
    };

    const CASE_UI_CSS = `
.lv-case-actions { display: flex; flex-direction: column; gap: 10px; margin: 0 0 16px; padding: 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
.lv-case-action-row { display: flex; flex-wrap: wrap; gap: 8px; }
.lv-case-action { display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: 1 1 0; min-height: 38px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 600; cursor: pointer; transition: background .14s ease, border-color .14s ease, color .14s ease; }
.lv-case-action:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.lv-case-action:disabled { opacity: .55; cursor: default; }
.lv-case-action--complete { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, var(--dsw-alias-border-l2)); color: var(--dsw-alias-state-success-primary); }
.lv-case-action--complete.is-done { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); opacity: 1; }
.lv-case-action.is-active { border-color: var(--dsw-alias-state-business-primary); background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }
.lv-case-action--danger { color: var(--dsw-alias-state-error-primary); }
.lv-case-action-note { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.55; }
.lv-event.is-done { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-label-tertiary); }
.lv-event.is-done .lv-event-mark { color: var(--dsw-alias-state-success-primary); }
.lv-event.is-done .lv-event-name { text-decoration: line-through; }
.lv-case.is-completed .lv-case-next { color: var(--dsw-alias-state-success-primary); }
.lv-case.is-completed .lv-due { color: var(--dsw-alias-state-success-primary); }
`;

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
    function dayNumber(value) {
      return Number(String(value).slice(8, 10));
    }
    function buildTimeOptions() {
      const options = [];
      for (let minutes = 0; minutes < 24 * 60; minutes += 15) {
        options.push(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
      }
      return options;
    }
    const TIME_OPTIONS = buildTimeOptions();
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
      const rounded = Math.min(1439, Math.max(0, Math.round(minutes / 15) * 15));
      return TIME_OPTIONS[Math.max(0, Math.floor(rounded / 15))];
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
      const interval = Number(routine.repeatInterval) || 1;
      if (routine.fcrDaily) {
        return interval > 1 ? fill(t('todos.everyDays'), { n: interval }) : t('todos.everyDay');
      }
      const options = weekdayOptionsLabel(lang);
      const codes = Array.isArray(routine.daysOfWeek) ? routine.daysOfWeek : [];
      if (['M', 'T', 'W', 'R', 'F'].every(code => codes.includes(code)) && codes.length === 5) {
        return t('todos.everyWeekday');
      }
      const days = (routine.daysOfWeek || []).map(code => {
        const found = options.find(item => item.code === code);
        return found ? found.label : code;
      }).join(lang.indexOf('zh') === 0 ? '、' : ', ');
      const base = fill(t('todos.weeklyOn'), { days });
      return interval > 1 ? base + ' · ' + fill(t('todos.everyNWeeks'), { n: interval }) : base;
    }
    function routineTimeLabel(routine, t) {
      if (routine.allDay) return t('todos.allDay');
      return (routine.startTime || '--:--') + '–' + (routine.endTime || '--:--');
    }
    function routineDateRangeText(routine, t) {
      const start = routine.startRecur ? shortDate(routine.startRecur, t('locale')) : '—';
      if (!routine.endRecur) return fill(t('todos.fromDate'), { date: start });
      return fill(t('todos.dateRange'), { start, end: shortDate(routine.endRecur, t('locale')) });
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
      if (item.completed) return 'done';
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
    function sortCasesByStatus(cases, statusOrder) {
      const order = new Map((statusOrder || []).map((status, index) => [status, index]));
      return cases.slice().sort((a, b) => {
        const aClosed = isClosed(a);
        const bClosed = isClosed(b);
        if (aClosed !== bClosed) return aClosed ? 1 : -1;
        const aOrder = order.has(a.status) ? order.get(a.status) : 9999;
        const bOrder = order.has(b.status) ? order.get(b.status) : 9999;
        if (aOrder !== bOrder) return aOrder - bOrder;
        const aDue = a.due || '9999-99-99';
        const bDue = b.due || '9999-99-99';
        return aDue.localeCompare(bDue) || String(a.title).localeCompare(String(b.title), 'zh-Hant');
      });
    }
    function casesForCustomer(cases, customer) {
      if (!customer) return [];
      const name = String(customer.name || '').trim();
      return cases.filter(item => String(item.customer || '').trim() === name);
    }
    function nextOpenCase(cases) {
      return sortCasesByDue(cases.filter(item => !isClosed(item) && !item.completed && item.due))[0] || null;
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

    function useDialogLifecycle(panelRef, onClose) {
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
          const nodes = Array.from(root.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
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
    }

    function SectionHead({ titleId, title, subtitle, titleAfter, meta }) {
      return h('div', { className: 'lv-sec-head' },
        h('div', { className: 'lv-sec-lead' },
          h('h2', { className: 'lv-sec-title', id: titleId }, title, titleAfter || null),
          subtitle ? h('p', { className: 'lv-sec-sub' }, subtitle) : null),
        meta || null);
    }

    function PageTabs({ page, onChange, t }) {
      const tabs = [
        { id: 'calendar', label: t('page.calendar') },
        { id: 'cases', label: t('page.cases') },
        { id: 'todos', label: t('page.todos') },
        { id: 'customers', label: t('page.customers') },
      ];
      return h('nav', { className: 'lv-tabs', role: 'tablist', 'aria-label': t('page.navAria') },
        tabs.map(tab => h('button', {
          key: tab.id, type: 'button', role: 'tab', 'aria-selected': page === tab.id,
          className: 'lv-tab' + (page === tab.id ? ' is-active' : ''),
          onClick: () => onChange(tab.id),
        }, tab.label)));
    }

    function MonthDayCell({ day, today, cases, t, lang, onOpenCase, onOpenDay }) {
      const tasks = day.tasks || [];
      const isToday = day.date === today;
      const dueCases = cases.filter(item => !isClosed(item) && item.due === day.date);
      const shown = dueCases.slice(0, 2);
      const rest = dueCases.length - shown.length;
      const compactTasks = tasks.length > 2;
      const remainingTasks = tasks.reduce((count, task) => count + (task.done ? 0 : 1), 0);
      const taskTitleText = tasks.map(task => (task.time ? task.time + ' ' : '') + task.title).join(' · ');
      return h('div', {
        className: 'lv-day lv-month-day' + (isToday ? ' is-today' : '') + (day.inMonth === false ? ' is-outside' : ''),
        role: 'group',
        'aria-label': longDate(day.date, lang),
        onClick: () => onOpenDay(day.date),
      },
        h('button', {
          type: 'button', className: 'lv-day-head',
          'aria-label': longDate(day.date, lang),
          onClick: (event) => { event.stopPropagation(); onOpenDay(day.date); },
        },
          h('span', { className: 'lv-day-date' }, dayNumber(day.date)),
          isToday ? h('span', { className: 'lv-day-today' }, t('todayChip')) : null),
        h('div', { className: 'lv-day-tasks' },
          compactTasks
            ? h('button', {
                type: 'button',
                className: 'lv-day-more lv-day-more--button' + (remainingTasks === 0 ? ' is-complete' : ''),
                title: taskTitleText,
                'aria-label': taskTitleText + ' · ' + remainingTasks + ' ' + t('stats.todayUnit'),
                onClick: (event) => { event.stopPropagation(); onOpenDay(day.date); },
              },
                h('span', { className: 'lv-day-more-box', 'aria-hidden': 'true' },
                  remainingTasks === 0 ? h(Icon, { name: 'check', size: 9, strokeWidth: 2.6 }) : null),
                h('span', { className: 'lv-day-more-count' }, '+' + remainingTasks),
                h('span', { className: 'lv-day-more-label' }, t('calendar.todoItems')))
            : tasks.map(task => h('span', {
                key: task.id, className: 'lv-day-task' + (task.done ? ' is-done' : ''),
                title: (task.time ? task.time + ' ' : '') + task.title,
              }, (task.time ? task.time + ' ' : '') + task.title))),
        h('div', { className: 'lv-day-events' },
          shown.map(item => {
            const tone = caseTone(item, today);
            const info = dueInfo(item, today, t, lang);
            const timePrefix = item.allDay === false && item.startTime ? item.startTime + ' ' : '';
            const nextLabel = item.completed ? t('case.completed') : item.next;
            return h('button', {
              key: item.id, type: 'button', className: 'lv-event is-' + tone + (item.completed ? ' is-done' : ''),
              title: timePrefix + nextLabel + (info.relative ? ' · ' + info.relative : ''),
              'aria-label': timePrefix + customerName(item) + ' · ' + nextLabel + (info.relative ? ' · ' + info.relative : ''),
              onClick: (event) => { event.stopPropagation(); onOpenCase(item.id); },
            },
              h('span', { className: 'lv-event-mark' + (tone === 'upcoming' ? ' is-dot' : ''), 'aria-hidden': 'true' },
                tone === 'overdue' ? h(Icon, { name: 'alert', size: 11, strokeWidth: 2.1 })
                  : tone === 'today' ? h(Icon, { name: 'clock', size: 11, strokeWidth: 2.1 })
                  : tone === 'done' ? h(Icon, { name: 'check', size: 11, strokeWidth: 2.2 })
                  : h('span', { className: 'lv-event-dot' })),
              h('span', { className: 'lv-event-name' }, timePrefix + customerName(item)));
          }),
          rest > 0 ? h('button', {
            type: 'button', className: 'lv-event-more',
            title: customerName(dueCases[2]) + ' · ' + (dueCases[2].completed ? t('case.completed') : dueCases[2].next),
            'aria-label': fill(t('calendar.more'), { n: rest }) + ' · ' + customerName(dueCases[2]),
            onClick: (event) => { event.stopPropagation(); onOpenCase(dueCases[2].id); },
          }, fill(t('calendar.more'), { n: rest })) : null));
    }

    function MonthCalendar({ snapshot, t, lang, monthBusy, onPrevMonth, onNextMonth, onToday, onOpenCase, onOpenDay }) {
      const days = snapshot.days || [];
      const cases = snapshot.cases || [];
      const month = snapshot.month;
      const currentMonth = snapshot.today.slice(0, 7);
      const weekdays = days.slice(0, 7);
      const inMonthCount = days.filter(day => day.inMonth !== false).length;
      const legend = h('ul', { className: 'lv-legend', 'aria-hidden': 'true' },
        h('li', null, h('span', { className: 'lv-legend-dot is-overdue' }), t('legend.overdue')),
        h('li', null, h('span', { className: 'lv-legend-dot is-today' }), t('legend.today')),
        h('li', null, h('span', { className: 'lv-legend-dot' }), t('legend.upcoming')));
      return h('section', { className: 'lv-month-section', 'aria-labelledby': 'lv-calendar-title' },
        h('div', { className: 'lv-month-toolbar' },
          h('div', { className: 'lv-month-nav' },
            h('button', {
              type: 'button', className: 'lv-icon-btn lv-nav-btn', onClick: onPrevMonth, disabled: monthBusy,
              'aria-label': t('calendar.monthPrev'), title: t('calendar.monthPrev'),
            }, h(Icon, { name: 'chevronLeft', size: 16 })),
            h('h2', { className: 'lv-month-title', id: 'lv-calendar-title', 'aria-live': 'polite' }, monthLabel(month, lang)),
            h('button', {
              type: 'button', className: 'lv-icon-btn lv-nav-btn', onClick: onNextMonth, disabled: monthBusy,
              'aria-label': t('calendar.monthNext'), title: t('calendar.monthNext'),
            }, h(Icon, { name: 'chevronRight', size: 16 })),
            month !== currentMonth ? h('button', {
              type: 'button', className: 'lv-today-btn', onClick: onToday, disabled: monthBusy,
            }, t('calendar.thisMonth')) : null),
          h('div', { className: 'lv-month-meta' }, legend,
            h('span', { className: 'lv-range-chip' }, monthBusy ? t('calendar.monthLoading') : fill(t('calendar.daysCount'), { count: inMonthCount })))),
        days.length
          ? h('div', { className: 'lv-month-wrap' },
              h('div', { className: 'lv-weekdays', 'aria-hidden': 'true' },
                weekdays.map(day => h('span', { key: day.date }, weekdayShort(day.date, lang)))),
              h('div', { className: 'lv-month' },
                days.map(day => h(MonthDayCell, {
                  key: day.date, day, today: snapshot.today, cases, t, lang, onOpenCase, onOpenDay,
                }))))
          : h('div', { className: 'lv-empty-card' }, t('calendar.empty')));
    }

    function TodoPanel({ day, today, t, lang, busyTaskId, onToggleTask }) {
      const tasks = day && Array.isArray(day.tasks) ? day.tasks : [];
      const done = tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const total = tasks.length;
      const allDone = total > 0 && done === total;
      return h('aside', { id: 'lv-todo-panel', tabIndex: -1, className: 'lv-todo-panel', 'aria-label': t('todo.eyebrow') },
        h('div', { className: 'lv-todo-head' },
          h('div', null,
            h('p', { className: 'lv-todo-eyebrow' }, t('todo.eyebrow')),
            h('h2', { className: 'lv-todo-title' }, t('todo.titleToday')),
            h('p', { className: 'lv-todo-date' }, shortDate(today, lang))),
          total > 0 ? h('span', { className: 'lv-todo-count', 'aria-live': 'polite' }, fill(t('todo.doneOf'), { done, total })) : null),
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
                  task.kind === 'routine' ? h('span', { className: 'lv-task-tag' }, t('todo.routine')) : null))))),
        allDone ? h('p', { className: 'lv-todo-done' }, h(Icon, { name: 'check', size: 14, strokeWidth: 2.3 }), t('todo.allDone')) : null,
        total > 0 ? h('p', { className: 'lv-todo-hint' }, t('todo.hint')) : null);
    }

    function DayDialog({ day, today, cases, t, lang, busyTaskId, onToggleTask, onOpenCase, onClose, onNavigateDay }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      if (!day) return null;
      const tasks = Array.isArray(day.tasks) ? day.tasks : [];
      const dueCases = cases.filter(item => !isClosed(item) && item.due === day.date);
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
      for (const item of dueCases) {
        const start = minutesFromTime(item.startTime);
        if (item.allDay === false && start !== null) {
          const endRaw = minutesFromTime(item.endTime);
          const end = endRaw !== null && endRaw > start ? endRaw : Math.min(24 * 60, start + 30);
          timed.push({ key: 'case-' + item.id, kind: 'case', item, title: customerName(item), done: Boolean(item.completed), start, end, tone: caseTone(item, today) });
        } else {
          allDay.push({ key: 'case-' + item.id, kind: 'case', item, title: customerName(item), done: Boolean(item.completed), tone: caseTone(item, today) });
        }
      }
      timed.sort((a, b) => a.start - b.start || a.end - b.end);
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
        clusterEnd = Math.max(clusterEnd, event.end);
      }
      if (current.length) clusters.push(current);
      for (const cluster of clusters) {
        const colEnds = [];
        for (const event of cluster) {
          let col = colEnds.findIndex(end => end <= event.start);
          if (col === -1) { col = colEnds.length; colEnds.push(event.end); }
          else colEnds[col] = event.end;
          event.col = col;
        }
        for (const event of cluster) event.cols = colEnds.length;
      }
      const HOUR_HEIGHT = 88;
      const hours = Array.from({ length: 24 }, (_, index) => index);
      const openEvent = (event) => {
        if (event.kind === 'case') { onClose(); onOpenCase(event.item.id); return; }
        if (event.task) onToggleTask(event.task);
      };
      const renderChip = (event) => {
        const cls = 'lv-day-chip lv-day-chip--' + event.kind + (event.done ? ' is-done' : '') + (event.tone ? ' is-' + event.tone : '');
        return h('button', {
          key: event.key, type: 'button', className: cls,
          title: event.title, 'aria-label': event.title,
          'aria-busy': event.task && busyTaskId === event.task.id ? 'true' : undefined,
          onClick: () => openEvent(event),
        }, event.kind === 'task' || event.done ? h('span', { className: 'lv-day-chip-check', 'aria-hidden': 'true' }, event.done ? '✓' : '') : null, event.title);
      };
      const renderTimed = (event) => {
        const top = event.start / 60 * HOUR_HEIGHT;
        const height = Math.max((event.end - event.start) / 60 * HOUR_HEIGHT, 22);
        const cls = 'lv-day-event lv-day-event--' + event.kind + (event.done ? ' is-done' : '') + (event.tone ? ' is-' + event.tone : '');
        const startLabel = (event.task && event.task.time) || (event.item && event.item.startTime) || '';
        const endLabel = (event.task && event.task.endTime) || (event.item && event.item.endTime) || '';
        const range = endLabel ? startLabel + '–' + endLabel : startLabel;
        return h('button', {
          key: event.key, type: 'button', className: cls,
          style: {
            top: top + 'px', height: height + 'px',
            left: 'calc(' + (event.col / event.cols * 100) + '% + 2px)',
            width: 'calc(' + (100 / event.cols) + '% - 4px)',
          },
          title: range + ' ' + event.title,
          'aria-label': range + ' ' + event.title,
          'aria-busy': event.task && busyTaskId === event.task.id ? 'true' : undefined,
          onClick: () => openEvent(event),
        },
          h('span', { className: 'lv-day-event-time' }, range),
          h('span', { className: 'lv-day-event-title' }, event.done ? '✓ ' : '', event.title));
      };
      const nowLine = day.date === today ? (() => {
        const now = new Date();
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false }).format(now).split(':');
        const minutes = Number(parts[0]) * 60 + Number(parts[1]);
        return h('div', { className: 'lv-day-now', style: { top: (minutes / 60 * HOUR_HEIGHT) + 'px' }, 'aria-hidden': 'true' });
      })() : null;
      const header = h('header', { className: 'lv-day-toolbar' },
        h('button', { type: 'button', className: 'lv-today-btn', onClick: () => onNavigateDay(today) }, t('todayChip')),
        h('div', { className: 'lv-day-nav' },
          h('button', { type: 'button', className: 'lv-icon-btn lv-nav-btn', 'aria-label': t('day.prev'), title: t('day.prev'), onClick: () => onNavigateDay(shiftDay(day.date, -1)) },
            h(Icon, { name: 'chevronLeft', size: 16 })),
          h('h2', { className: 'lv-day-modal-title', id: 'lv-day-dialog-title' }, longDate(day.date, lang)),
          h('button', { type: 'button', className: 'lv-icon-btn lv-nav-btn', 'aria-label': t('day.next'), title: t('day.next'), onClick: () => onNavigateDay(shiftDay(day.date, 1)) },
            h(Icon, { name: 'chevronRight', size: 16 }))),
        h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
          h(Icon, { name: 'close', size: 17 })));
      const allDayRow = h('div', { className: 'lv-day-allday' },
        h('span', { className: 'lv-day-allday-label' }, t('day.allDay')),
        h('div', { className: 'lv-day-allday-list' },
          allDay.length ? allDay.map(renderChip) : h('span', { className: 'lv-day-allday-empty' }, t('day.noAllDay'))));
      const hoursColumn = h('div', { className: 'lv-day-hours', 'aria-hidden': 'true' },
        hours.map(hour => h('div', { key: hour, className: 'lv-day-hour-label', style: { height: HOUR_HEIGHT + 'px' } }, String(hour).padStart(2, '0') + ':00')));
      const track = h('div', { className: 'lv-day-track', style: { height: (24 * HOUR_HEIGHT) + 'px' } },
        hours.map(hour => h('div', { key: hour, className: 'lv-day-hour-line', style: { top: (hour * HOUR_HEIGHT) + 'px' } })),
        nowLine,
        timed.map(renderTimed));
      const grid = h('div', { className: 'lv-day-grid' }, hoursColumn, track);
      return h('div', { className: 'lv-day-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', {
          className: 'lv-day-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-day-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          header,
          allDayRow,
          h('div', { className: 'lv-day-scroll' }, grid)));
    }

    function CalendarPage({ snapshot, t, lang, monthBusy, onPrevMonth, onNextMonth, onToday, onOpenCase, onOpenDay, busyTaskId, onToggleTask }) {
      return h('div', { className: 'lv-month-layout' },
        h(MonthCalendar, { snapshot, t, lang, monthBusy, onPrevMonth, onNextMonth, onToday, onOpenCase, onOpenDay }),
        h(TodoPanel, { day: snapshot.todayDay, today: snapshot.today, t, lang, busyTaskId, onToggleTask }));
    }

    function TodosSection({ routines, t, lang, today, onOpen, onCreate }) {
      const list = routines || [];
      const grouped = new Map();
      for (const routine of list) {
        const category = routine.category || '未分類';
        if (!grouped.has(category)) grouped.set(category, []);
        grouped.get(category).push(routine);
      }
      const categories = Array.from(grouped.keys()).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'));
      const cards = list.length
        ? categories.map(category => {
            const items = grouped.get(category).map(routine => h('button', {
              key: routine.id, type: 'button', className: 'lv-routine-card', onClick: () => onOpen(routine.id),
              'aria-label': routine.title + ' · ' + routineTimeLabel(routine, t) + ' · ' + routineRepeatText(routine, t, lang),
            },
              h('span', { className: 'lv-routine-main' },
                h('span', { className: 'lv-routine-title', title: routine.title }, routine.title),
                h('span', { className: 'lv-routine-meta' }, routineTimeLabel(routine, t) + ' · ' + routineDateRangeText(routine, t))),
              h('span', { className: 'lv-routine-repeat' }, routineRepeatText(routine, t, lang), h(Icon, { name: 'chevronRight', size: 12 }))));
            return h('section', { key: category, className: 'lv-todo-category', 'aria-label': category },
              h('div', { className: 'lv-todo-category-head' },
                h('h3', { className: 'lv-todo-category-title' }, category),
                h('span', { className: 'lv-count-badge' }, items.length)),
              h('div', { className: 'lv-todo-routines' }, items));
          })
        : h('div', { className: 'lv-empty-card' }, t('todos.empty'));
      return h('section', { className: 'lv-todos-page', 'aria-labelledby': 'lv-todos-title' },
        h(SectionHead, {
          titleId: 'lv-todos-title', title: t('todos.title'),
          subtitle: fill(t('todos.subtitle'), { count: list.length }),
          meta: h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
            h(Icon, { name: 'plus', size: 14 }), t('todos.add')),
        }),
        cards);
    }

    function CategorySelect({ value, categories, onChange, t }) {
      const [open, setOpen] = useState(false);
      const [draft, setDraft] = useState('');
      const rootRef = useRef(null);
      const inputRef = useRef(null);
      useEffect(() => {
        if (!open) return undefined;
        function onPointerDown(event) {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        }
        document.addEventListener('mousedown', onPointerDown);
        return () => document.removeEventListener('mousedown', onPointerDown);
      }, [open]);
      function toggleOpen() {
        if (!open) setDraft(categories.includes(value) ? '' : (value || ''));
        setOpen(!open);
      }
      function choose(next) {
        onChange(next);
        setDraft('');
        setOpen(false);
      }
      function onInput(valueText) {
        setDraft(valueText);
        onChange(valueText);
      }
      return h('div', { className: 'lv-select' + (open ? ' is-open' : ''), ref: rootRef },
        h('button', {
          type: 'button', className: 'lv-input lv-select-trigger',
          'aria-haspopup': 'listbox', 'aria-expanded': open,
          'aria-label': t('todos.categoryLabel'),
          onClick: toggleOpen,
        },
          h('span', { className: 'lv-select-value' }, value || t('todos.categoryNew')),
          h(Icon, { name: 'chevronRight', size: 13, className: 'lv-select-caret' })),
        open ? h('ul', { className: 'lv-select-menu', role: 'listbox' },
          h('li', {
            className: 'lv-select-option lv-select-option--input',
            role: 'presentation',
            onClick: (event) => {
              if (event.target !== inputRef.current && inputRef.current && typeof inputRef.current.focus === 'function') {
                inputRef.current.focus();
              }
            },
          },
            h('span', { className: 'lv-select-input-icon', 'aria-hidden': 'true' }, '✏️'),
            h('input', {
              ref: inputRef, className: 'lv-select-option-input', type: 'text',
              value: draft, maxLength: 40, placeholder: t('todos.categoryNew'),
              'aria-label': t('todos.categoryNew'),
              onChange: (event) => onInput(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') { event.preventDefault(); setOpen(false); }
                else if (event.key === 'Escape') { event.preventDefault(); setOpen(false); }
              },
            })),
          categories.map(item => h('li', {
            key: item, className: 'lv-select-option' + (value === item ? ' is-selected' : ''),
            role: 'option', 'aria-selected': value === item, onClick: () => choose(item),
          }, item))) : null);
    }

    function RoutineDialog({ routine, categories, t, lang, today, onClose, onSave }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const editing = Boolean(routine);
      const initial = routine || {
        title: '', category: '',
        allDay: false, startTime: '09:00', endTime: '09:30',
        fcrDaily: true, daysOfWeek: ['M', 'T', 'W', 'R', 'F'], repeatInterval: 1, startRecur: today, endRecur: '',
      };
      const existingCategories = Array.isArray(categories)
        ? Array.from(new Set(categories.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'))
        : [];
      const initialCategory = initial.category || '';
      const initialTime = timeFieldsFrom({ allDay: initial.allDay === true, startTime: initial.startTime, endTime: initial.endTime });
      const [title, setTitle] = useState(initial.title || '');
      const [category, setCategory] = useState(initialCategory);
      const [allDay, setAllDay] = useState(initialTime.allDay);
      const [startTime, setStartTime] = useState(timeSelectValue(initialTime.startTime));
      const [endTime, setEndTime] = useState(timeSelectValue(initialTime.endTime));
      const initialDays = Array.isArray(initial.daysOfWeek) ? initial.daysOfWeek : [];
      const initialRepeatMode = initial.fcrDaily === false
        ? (['M', 'T', 'W', 'R', 'F'].every(code => initialDays.includes(code)) && initialDays.length === 5 ? 'weekday' : 'weekly')
        : 'daily';
      const [repeatMode, setRepeatMode] = useState(initialRepeatMode);
      const [daysOfWeek, setDaysOfWeek] = useState(Array.isArray(initial.daysOfWeek) && initial.daysOfWeek.length ? initial.daysOfWeek.slice() : ['M', 'T', 'W', 'R', 'F']);
      const [repeatInterval, setRepeatInterval] = useState(String(initial.repeatInterval || 1));
      const [startRecur, setStartRecur] = useState(initial.startRecur || today);
      const [endRecur, setEndRecur] = useState(initial.endRecur || '');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const weekdayOptions = weekdayOptionsLabel(lang);

      function toggleDay(code) {
        setDaysOfWeek(current => current.includes(code) ? current.filter(item => item !== code) : [...current, code]);
        if (error) setError('');
      }

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim();
        const cleanCategory = category.trim() || '未分類';
        if (!cleanTitle) { setError(t('todos.errorTitle')); return; }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); return; }
        if (repeatMode === 'weekly' && !daysOfWeek.length) { setError(t('todos.errorDays')); return; }
        if (!isValidDate(startRecur)) { setError(t('todos.errorStart')); return; }
        if (endRecur && (!isValidDate(endRecur) || endRecur < startRecur)) { setError(t('todos.errorEnd')); return; }
        const interval = Number(repeatInterval);
        if (repeatMode !== 'weekday' && (!Number.isInteger(interval) || interval < 1 || interval > 365)) { setError(t('todos.errorInterval')); return; }
        setBusy(true);
        setError('');
        const payload = {
          id: editing ? routine.id : undefined,
          title: cleanTitle, category: cleanCategory, allDay,
          startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime,
          fcrDaily: repeatMode === 'daily',
          daysOfWeek: repeatMode === 'weekday' ? ['M', 'T', 'W', 'R', 'F'] : (repeatMode === 'weekly' ? daysOfWeek : []),
          repeatInterval: repeatMode === 'weekday' ? 1 : interval, startRecur, endRecur,
        };
        let result;
        try { result = await onSave(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('todos.error'), { message: result && result.error ? result.error : 'Unknown error' }));
      }

      const fields = h('div', { className: 'lv-form-stack' },
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.nameLabel')),
            h('input', { className: 'lv-input', type: 'text', value: title, maxLength: 80, onChange: (event) => setTitle(event.target.value) })),
          h('div', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.categoryLabel')),
            h(CategorySelect, { value: category, categories: existingCategories, onChange: setCategory, t })))
        ,
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => setAllDay(event.target.checked) }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h('select', { className: 'lv-input', value: startTime, 'aria-label': t('dialog.startTime'), onChange: (event) => setStartTime(event.target.value) },
                TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option)))),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h('select', { className: 'lv-input', value: endTime, 'aria-label': t('dialog.endTime'), onChange: (event) => setEndTime(event.target.value) },
                TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option))))) : null),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.repeatLabel')),
            h('select', { className: 'lv-input', value: repeatMode, onChange: (event) => setRepeatMode(event.target.value) },
              h('option', { value: 'daily' }, t('todos.repeatDaily')),
              h('option', { value: 'weekday' }, t('todos.repeatWeekday')),
              h('option', { value: 'weekly' }, t('todos.repeatWeekly')))),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.intervalLabel')),
            h('input', {
              className: 'lv-input', type: 'number', min: 1, max: 365, step: 1,
              value: repeatMode === 'weekday' ? '1' : repeatInterval,
              disabled: repeatMode === 'weekday',
              onChange: (event) => setRepeatInterval(event.target.value),
            }),
            h('span', { className: 'lv-date-help' }, repeatMode === 'daily' ? t('todos.intervalDailyHint') : (repeatMode === 'weekday' ? t('todos.intervalWeekdayHint') : t('todos.intervalWeeklyHint'))))),
        repeatMode === 'weekly' ? h('fieldset', { className: 'lv-weekday-picker' },
          h('legend', { className: 'lv-field-label' }, t('todos.weekdaysLabel')),
          h('div', { className: 'lv-weekday-options' }, weekdayOptions.map(item => h('label', { key: item.code, className: 'lv-weekday-option' },
            h('input', { type: 'checkbox', checked: daysOfWeek.includes(item.code), onChange: () => toggleDay(item.code) }),
            h('span', null, lang.indexOf('zh') === 0 ? item.shortZh : item.shortEn)))) ) : null,
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.startDateLabel')),
            h('input', { className: 'lv-input', type: 'date', value: startRecur, lang, onChange: (event) => setStartRecur(event.target.value) })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.endDateLabel')),
            h('input', { className: 'lv-input', type: 'date', value: endRecur, lang, onChange: (event) => setEndRecur(event.target.value) }),
            h('span', { className: 'lv-date-help' }, t('todos.endDateHint')))));
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onClose }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy },
          busy ? t('todos.saving') : (editing ? t('todos.save') : t('todos.create')),
          busy ? null : h(Icon, { name: 'check', size: 13 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', role: 'alert' }, error) : null,
        actions);
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-routine-dialog-title', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'check', size: 13 }), editing ? t('todos.editEyebrow') : t('todos.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-routine-dialog-title' }, editing ? routine.title : t('todos.createTitle'))),
          h('div', { className: 'lv-dialog-body' },
            form,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function CaseCard({ item, t, lang, today, onOpen }) {
      const tone = caseTone(item, today);
      const info = dueInfo(item, today, t, lang);
      const title = splitTitle(item);
      const closed = isClosed(item);
      const avatarKind = closed ? 'closed' : (item.type === '理賠' ? 'claim' : 'new');
      const letter = (item.customer || title.name || '?').trim().charAt(0);
      const closedRecord = item.history.find(record => record.date && String(record.title || '').includes('結案')) || item.history.find(record => record.date);
      const closedDate = closedRecord ? fill(t('case.closedOn'), { date: shortDate(closedRecord.date, lang) }) : t('case.closedShort');
      const statusLabel = item.status || '—';
      const aria = closed
        ? item.title + ' · ' + statusLabel + ' · ' + t('case.closedShort') + ' · ' + t('case.view')
        : item.title + ' · ' + statusLabel + ' · ' + t('case.next') + '：' + (item.completed ? t('case.completed') : (item.next && item.next !== '—' ? item.next : t('case.noNext'))) + (item.due ? ' · ' + info.date + ' · ' + info.relative : '') + ' · ' + t('case.view');
      const dueIcon = tone === 'overdue' ? 'alert' : (tone === 'done' ? 'check' : 'calendar');
      return h('button', {
        type: 'button', className: 'lv-case' + (tone === 'overdue' ? ' is-overdue' : '') + (tone === 'today' ? ' is-today' : '') + (closed ? ' is-closed' : '') + (item.completed ? ' is-completed' : ''),
        onClick: () => onOpen(item.id), 'aria-haspopup': 'dialog', 'aria-label': aria,
      },
        h('span', { className: 'lv-case-head' },
          h('span', { className: 'lv-avatar lv-avatar--' + avatarKind, 'aria-hidden': 'true' }, letter),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-case-name', title: title.name }, title.name),
            h('span', { className: 'lv-case-sub' }, title.sub)),
          h('span', { className: 'lv-status' + (closed ? ' is-closed' : '') }, statusLabel)),
        h('span', { className: 'lv-case-body' },
          h('span', { className: 'lv-case-label' }, t('case.next')),
          closed
            ? h('span', { className: 'lv-case-closed' }, t('case.closedShort'))
            : item.completed
              ? h('span', { className: 'lv-case-next' }, t('case.completed'))
              : h('span', { className: 'lv-case-next' }, item.next && item.next !== '—' ? item.next : t('case.noNext'))),
        h('span', { className: 'lv-case-foot' },
          closed
            ? h('span', { className: 'lv-due' }, h(Icon, { name: 'check', size: 12 }), closedDate)
            : item.due ? h('span', { className: 'lv-due is-' + tone },
                h(Icon, { name: dueIcon, size: 12 }),
                h('span', null, h('strong', null, info.date), info.relative ? '・' + info.relative : '')) : null,
          h('span', { className: 'lv-case-link' }, t('case.view'), h(Icon, { name: 'chevronRight', size: 12 }))));
    }

    function CasesSection({ cases, statusOrder, t, lang, today, onOpenCase, onCreate }) {
      const ordered = sortCasesByStatus(cases, statusOrder);
      const openCount = cases.filter(item => !isClosed(item)).length;
      const closedCount = cases.length - openCount;
      return h('section', { className: 'lv-cases-page', 'aria-labelledby': 'lv-cases-title' },
        h(SectionHead, {
          titleId: 'lv-cases-title', title: t('cases.title'),
          subtitle: cases.length ? fill(t('cases.subtitle'), { open: openCount, closed: closedCount }) : '',
          meta: h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
            h(Icon, { name: 'plus', size: 14 }), t('cases.add')),
        }),
        ordered.length
          ? h('div', { className: 'lv-case-grid' }, ordered.map(item => h(CaseCard, { key: item.id, item, t, lang, today, onOpen: onOpenCase })))
          : h('div', { className: 'lv-empty-card' }, t('cases.empty')));
    }

    function CustomerCard({ item, cases, t, lang, today, onOpen }) {
      const linked = casesForCustomer(cases, item);
      const next = nextOpenCase(linked);
      const statusLabel = item.status || '—';
      const contact = [item.phone, item.email].filter(Boolean).join(' · ') || t('customers.noContact');
      const aria = item.name + ' · ' + statusLabel + ' · ' + contact + ' · ' + fill(t('customers.casesCount'), { n: linked.length });
      return h('button', {
        type: 'button', className: 'lv-customer', onClick: () => onOpen(item.id),
        'aria-haspopup': 'dialog', 'aria-label': aria,
      },
        h('span', { className: 'lv-customer-head' },
          h('span', { className: 'lv-avatar lv-avatar--customer', 'aria-hidden': 'true' }, (item.name || '?').trim().charAt(0)),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-case-name', title: item.name }, item.name),
            h('span', { className: 'lv-case-sub' }, contact)),
          h('span', { className: 'lv-status' }, statusLabel)),
        h('span', { className: 'lv-customer-body' },
          h('span', { className: 'lv-customer-meta' }, fill(t('customers.casesCount'), { n: linked.length })),
          next
            ? h('span', { className: 'lv-customer-next' }, t('case.next') + '：' + next.next + ' · ' + shortDate(next.due, lang))
            : h('span', { className: 'lv-case-closed' }, linked.length ? t('customers.noOpenCases') : t('customers.noCases'))),
        h('span', { className: 'lv-case-foot' },
          h('span', { className: 'lv-case-link' }, t('customers.view'), h(Icon, { name: 'chevronRight', size: 12 }))));
    }

    function CustomersSection({ customers, cases, t, lang, today, onCreate, onOpen }) {
      const ordered = customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh-Hant'));
      return h('section', { className: 'lv-customers-page', 'aria-labelledby': 'lv-customers-title' },
        h(SectionHead, {
          titleId: 'lv-customers-title', title: t('customers.title'),
          subtitle: fill(t('customers.subtitle'), { count: customers.length }),
          meta: h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
            h(Icon, { name: 'plus', size: 14 }), t('customers.add')),
        }),
        ordered.length
          ? h('div', { className: 'lv-customer-grid' }, ordered.map(item => h(CustomerCard, { key: item.id, item, cases, t, lang, today, onOpen })))
          : h('div', { className: 'lv-empty-card' }, t('customers.empty')));
    }

    function CaseDialog({ item, customer, t, lang, today, calendarDates, onClose, onSave, onCompleteCase, onCloseCase, onReopenCase, onViewCalendar, onOpenCustomer }) {
      const initialTime = timeFieldsFrom(item);
      const [next, setNext] = useState(item.next && item.next !== '—' ? item.next : '');
      const [due, setDue] = useState(item.due || today);
      const [allDay, setAllDay] = useState(initialTime.allDay);
      const [startTime, setStartTime] = useState(timeSelectValue(initialTime.startTime));
      const [endTime, setEndTime] = useState(timeSelectValue(initialTime.endTime));
      const [note, setNote] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const [saved, setSaved] = useState(false);
      const [closeConfirm, setCloseConfirm] = useState(false);
      const [closeNote, setCloseNote] = useState('');
      const [closing, setClosing] = useState(false);
      const [closeError, setCloseError] = useState('');
      const [reopenConfirm, setReopenConfirm] = useState(false);
      const [reopening, setReopening] = useState(false);
      const [reopenError, setReopenError] = useState('');
      const [stepFormOpen, setStepFormOpen] = useState(false);
      const [completing, setCompleting] = useState(false);
      const [completeError, setCompleteError] = useState('');
      const panelRef = useRef(null);
      const closed = isClosed(item);
      const completedStep = !closed && Boolean(item.completed);
      const pending = !closed && !completedStep && Boolean((item.next && item.next !== '—') || item.due);
      const dueIsValid = isValidDate(due);
      const dueInCalendar = dueIsValid && Array.isArray(calendarDates) && calendarDates.indexOf(due) !== -1;
      useDialogLifecycle(panelRef, onClose);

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
        if (!allDay && endTime <= startTime) { setSaved(false); setError(t('dialog.errorTime')); return; }
        setBusy(true);
        setError('');
        setSaved(false);
        let result;
        try { result = await onSave({ next: cleanNext, due, note, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime }); }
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
          setCloseError(fill(t('dialog.closeCaseError'), { message: result && result.error ? result.error : 'Unknown error' }));
        }
      }

      async function submitComplete() {
        if (completing || !pending) return;
        setCompleting(true);
        setCompleteError('');
        let result;
        try { result = await onCompleteCase(); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setCompleting(false);
        if (result && result.ok) {
          setSaved(false);
          setError('');
          setNext('');
          setDue(today);
          setNote('');
          setStepFormOpen(false);
          setCloseConfirm(false);
        } else {
          setCompleteError(fill(t('dialog.completeError'), { message: result && result.error ? result.error : 'Unknown error' }));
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
          setReopenError(fill(t('dialog.reopenError'), { message: result && result.error ? result.error : 'Unknown error' }));
        }
      }

      const form = closed || !stepFormOpen ? null : h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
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
            h('span', { className: 'lv-field-label' },
              t('dialog.dateLabel'),
              h('em', { className: 'lv-required', title: t('dialog.requiredAria'), 'aria-hidden': 'true' }, '*'),
              dueIsValid ? h('span', { className: 'lv-date-help lv-date-help--inline' }, shortDate(due, lang)) : null),
            h('input', {
              className: 'lv-input', type: 'date', value: due, lang, 'aria-required': 'true',
              'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? 'lv-form-error' : undefined,
              onChange: (event) => editDue(event.target.value),
            }))),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => { setAllDay(event.target.checked); if (error) setError(''); } }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h('select', {
                className: 'lv-input', value: startTime, 'aria-label': t('dialog.startTime'),
                onChange: (event) => { setStartTime(event.target.value); if (error) setError(''); },
              }, TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option)))),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h('select', {
                className: 'lv-input', value: endTime, 'aria-label': t('dialog.endTime'),
                onChange: (event) => { setEndTime(event.target.value); if (error) setError(''); },
              }, TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option))))) : null),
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

      const details = item.details && item.details.length ? h('section', { 'aria-labelledby': 'lv-details-title' },
        h('h3', { className: 'lv-mini-title', id: 'lv-details-title' }, h(Icon, { name: 'note', size: 13 }), t('dialog.detailsTitle')),
        h('dl', { className: 'lv-details-grid' }, item.details.map((detail, index) => h('div', { className: 'lv-detail', key: index },
          h('dt', null, detail.label), h('dd', null, detail.value))))) : null;

      const customerBlock = h('section', { 'aria-labelledby': 'lv-customer-strip-title' },
        h('h3', { className: 'lv-mini-title', id: 'lv-customer-strip-title' }, h(Icon, { name: 'user', size: 13 }), t('dialog.customerTitle')),
        customer
          ? h('div', { className: 'lv-linked-customer' },
              h('div', { className: 'lv-linked-customer-info' },
                h('p', { className: 'lv-linked-customer-name' }, customer.name),
                h('p', { className: 'lv-linked-customer-contact' }, [customer.phone, customer.email].filter(Boolean).join(' · ') || t('customers.noContact'))),
              h('button', { type: 'button', className: 'lv-btn-secondary', onClick: () => onOpenCustomer(customer.id) },
                t('case.viewCustomer'), h(Icon, { name: 'chevronRight', size: 12 })))
          : h('p', { className: 'lv-history-empty' }, t('dialog.noCustomer')));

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

      const actionBar = closed ? null : h('section', { className: 'lv-case-actions', 'aria-label': t('dialog.actionsAria') },
        h('div', { className: 'lv-case-action-row' },
          h('button', {
            type: 'button',
            className: 'lv-case-action lv-case-action--complete' + (completedStep ? ' is-done' : ''),
            disabled: !pending || completing || closing,
            'aria-busy': completing ? 'true' : undefined,
            onClick: submitComplete,
          }, h(Icon, { name: completing ? 'refresh' : 'check', size: 14, className: completing ? 'lv-spin' : undefined }),
            completing ? t('dialog.actionCompleting') : (completedStep ? t('dialog.actionCompleted') : t('dialog.actionComplete'))),
          h('button', {
            type: 'button', className: 'lv-case-action' + (stepFormOpen ? ' is-active' : ''),
            disabled: completing || closing,
            'aria-expanded': stepFormOpen ? 'true' : 'false',
            onClick: () => { setCloseConfirm(false); setStepFormOpen(value => !value); if (error) setError(''); if (saved) setSaved(false); },
          }, h(Icon, { name: 'arrowUpRight', size: 14 }), t('dialog.actionNext')),
          h('button', {
            type: 'button', className: 'lv-case-action lv-case-action--danger' + (closeConfirm ? ' is-active' : ''),
            disabled: completing || closing,
            onClick: () => { setStepFormOpen(false); setCloseConfirm(true); setCloseError(''); setCloseNote(''); },
          }, h(Icon, { name: 'close', size: 14 }), t('dialog.actionClose'))),
        completedStep ? h('p', { className: 'lv-case-action-note', role: 'status' }, t('dialog.stepCompletedNote'))
          : (!pending ? h('p', { className: 'lv-case-action-note', role: 'status' }, t('case.noNext')) : null),
        completeError ? h('p', { className: 'lv-form-error', role: 'alert' }, completeError) : null);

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
              h('span', { className: 'lv-tag' + (closed ? ' lv-tag--closed' : (item.type === '理賠' ? ' lv-tag--claim' : '')) }, item.type || '—'),
              h('span', { className: 'lv-status' + (closed ? ' is-closed' : '') }, item.status || '—')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-dialog-title' }, item.title)),
          h('div', { className: 'lv-dialog-body' },
            closedBlock || actionBar,
            form,
            closeBlock,
            reopenBlock,
            details,
            customerBlock,
            history,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function NewCaseDialog({ customers, statusOrder, t, lang, today, onClose, onSave }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const statuses = Array.isArray(statusOrder) && statusOrder.length ? statusOrder : ['洽談中', '待體檢', '待簽回', '送件中', '待補件', '審核中', '已結案'];
      const [customer, setCustomer] = useState(customers.length ? customers[0].name : '');
      const [type, setType] = useState('新投保');
      const [category, setCategory] = useState('');
      const [status, setStatus] = useState(statuses[0]);
      const [next, setNext] = useState('');
      const [due, setDue] = useState(today);
      const [allDay, setAllDay] = useState(true);
      const [startTime, setStartTime] = useState('09:00');
      const [endTime, setEndTime] = useState('10:00');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanType = type.trim();
        const cleanCategory = category.trim();
        const cleanNext = next.trim();
        if (!customers.length || !customer || !cleanType || !cleanCategory || !cleanNext || !isValidDate(due)) {
          setError(customers.length ? t('cases.errorRequired') : t('cases.noCustomers'));
          return;
        }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); return; }
        setBusy(true);
        setError('');
        let result;
        try { result = await onSave({ customer, type: cleanType, category: cleanCategory, status, next: cleanNext, due, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('cases.error'), { message: result && result.error ? result.error : 'Unknown error' }));
      }

      const fields = h('div', { className: 'lv-form-stack' },
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('cases.customerLabel')),
            h('select', { className: 'lv-input', value: customer, disabled: !customers.length, onChange: (event) => setCustomer(event.target.value) },
              customers.map(item => h('option', { key: item.id, value: item.name }, item.name)))),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('cases.typeLabel')),
            h('select', { className: 'lv-input', value: type, onChange: (event) => setType(event.target.value) },
              ['新投保', '理賠'].map(value => h('option', { key: value, value }, value))))),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('cases.categoryLabel')),
            h('input', { className: 'lv-input', type: 'text', value: category, maxLength: 60, placeholder: t('cases.categoryPlaceholder'), onChange: (event) => setCategory(event.target.value) })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('cases.statusLabel')),
            h('select', { className: 'lv-input', value: status, onChange: (event) => setStatus(event.target.value) },
              statuses.map(value => h('option', { key: value, value }, value))))),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.nextLabel')),
          h('input', { className: 'lv-input', type: 'text', value: next, maxLength: 160, placeholder: t('dialog.nextPlaceholder'), onChange: (event) => setNext(event.target.value) })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel')),
          h('input', { className: 'lv-input', type: 'date', value: due, lang, onChange: (event) => setDue(event.target.value) })),
        h('div', { className: 'lv-time-row' },
          h('label', { className: 'lv-check-field' },
            h('input', { type: 'checkbox', checked: allDay, onChange: (event) => setAllDay(event.target.checked) }),
            h('span', null, t('dialog.allDay'))),
          !allDay ? h('div', { className: 'lv-time-selects' },
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h('select', { className: 'lv-input', value: startTime, 'aria-label': t('dialog.startTime'), onChange: (event) => setStartTime(event.target.value) },
                TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option)))),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h('select', { className: 'lv-input', value: endTime, 'aria-label': t('dialog.endTime'), onChange: (event) => setEndTime(event.target.value) },
                TIME_OPTIONS.map(option => h('option', { key: option, value: option }, option))))) : null));
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onClose }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy || !customers.length },
          busy ? t('cases.creating') : t('cases.create'),
          busy ? null : h(Icon, { name: 'plus', size: 13 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', role: 'alert' }, error) : null,
        actions);
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-new-case-title', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'plus', size: 13 }), t('cases.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-new-case-title' }, t('cases.createTitle'))),
          h('div', { className: 'lv-dialog-body' }, form)));
    }

    function CustomerDialog({ customer, linkedCases, t, lang, today, onClose, onSave, onOpenCase }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const editing = Boolean(customer);
      const [name, setName] = useState(customer ? customer.name : '');
      const [phone, setPhone] = useState(customer ? customer.phone : '');
      const [email, setEmail] = useState(customer ? customer.email : '');
      const [status, setStatus] = useState(customer ? (customer.status || '活躍') : '活躍');
      const [notes, setNotes] = useState(customer ? (customer.notes || '') : '');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanName = name.trim();
        if (!cleanName) { setError(t('customers.errorRequired')); return; }
        setBusy(true);
        setError('');
        let result;
        try { result = await onSave({ id: editing ? customer.id : undefined, name: cleanName, phone: phone.trim(), email: email.trim(), status: status.trim() || '活躍', notes }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('customers.error'), { message: result && result.error ? result.error : 'Unknown error' }));
      }

      const fields = h('div', { className: 'lv-form-stack' },
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.nameLabel')),
            h('input', { className: 'lv-input', type: 'text', value: name, maxLength: 60, onChange: (event) => setName(event.target.value) })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.statusLabel')),
            h('input', { className: 'lv-input', type: 'text', value: status, maxLength: 30, onChange: (event) => setStatus(event.target.value) }))),
        h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.phoneLabel')),
            h('input', { className: 'lv-input', type: 'text', value: phone, maxLength: 80, onChange: (event) => setPhone(event.target.value) })),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('customers.emailLabel')),
            h('input', { className: 'lv-input', type: 'email', value: email, maxLength: 120, onChange: (event) => setEmail(event.target.value) }))),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('customers.notesLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: notes, maxLength: 2000, placeholder: t('customers.notesPlaceholder'), onChange: (event) => setNotes(event.target.value) })));
      const actions = h('div', { className: 'lv-form-actions' },
        h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onClose }, t('dialog.cancel')),
        h('button', { type: 'submit', className: 'lv-btn-primary', disabled: busy },
          busy ? t('customers.saving') : (editing ? t('customers.save') : t('customers.create')),
          busy ? null : h(Icon, { name: 'check', size: 13 })));
      const form = h('form', { className: 'lv-next-card', onSubmit: submit, noValidate: true },
        fields,
        error ? h('p', { className: 'lv-form-error', role: 'alert' }, error) : null,
        actions);
      let linked = null;
      if (editing) {
        linked = h('section', { 'aria-labelledby': 'lv-linked-cases-title' },
          h('h3', { className: 'lv-mini-title', id: 'lv-linked-cases-title' }, h(Icon, { name: 'note', size: 13 }), t('customers.linkedTitle'),
            h('span', { className: 'lv-count-badge' }, linkedCases.length)),
          linkedCases.length
            ? h('ul', { className: 'lv-linked-cases' }, linkedCases.map(item => h('li', { key: item.id },
                h('button', { type: 'button', className: 'lv-linked-case', onClick: () => onOpenCase(item.id) },
                  h('span', { className: 'lv-linked-case-name' }, item.title),
                  h('span', { className: 'lv-linked-case-meta' }, (item.status || '—') + ' · ' + (item.due ? shortDate(item.due, lang) : ''))))))
            : h('p', { className: 'lv-history-empty' }, t('customers.linkedEmpty')));
      }
      const body = h('div', { className: 'lv-dialog-body' },
        form,
        linked,
        h('p', { className: 'lv-source-note' }, t('dialog.source')));
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', { className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-customer-dialog-title', tabIndex: -1, ref: panelRef },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'user', size: 13 }), editing ? t('customers.editEyebrow') : t('customers.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-customer-dialog-title' }, editing ? customer.name : t('customers.createTitle'))),
          body));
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
      const [page, setPage] = useState('calendar');
      const [viewMonth, setViewMonth] = useState(null);
      const [monthBusy, setMonthBusy] = useState(false);
      const [reloadNonce, setReloadNonce] = useState(0);
      const [openCaseId, setOpenCaseId] = useState(null);
      const [newCaseOpen, setNewCaseOpen] = useState(false);
      const [openCustomerId, setOpenCustomerId] = useState(null);
      const [newCustomerOpen, setNewCustomerOpen] = useState(false);
      const [openRoutineId, setOpenRoutineId] = useState(null);
      const [newRoutineOpen, setNewRoutineOpen] = useState(false);
      const [dayDialogDate, setDayDialogDate] = useState(null);
      const [busyTaskId, setBusyTaskId] = useState(null);
      const [notice, setNotice] = useState(null);
      const [refreshing, setRefreshing] = useState(false);

      useEffect(() => {
        let cancelled = false;
        setState({ phase: 'loading' });
        getSnapshot().then(snapshot => {
          if (cancelled) return;
          setState({ phase: 'ready', snapshot });
          setViewMonth(snapshot.month);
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
      const closeNewCase = useCallback(() => setNewCaseOpen(false), []);
      const closeCustomer = useCallback(() => setOpenCustomerId(null), []);
      const closeNewCustomer = useCallback(() => setNewCustomerOpen(false), []);
      const retry = useCallback(() => { setState({ phase: 'loading' }); setReloadNonce(value => value + 1); }, []);

      if (state.phase === 'loading') return h(LoadingView, { t });
      if (state.phase === 'error') return h(ErrorView, { message: state.message, t, onRetry: retry });

      const snapshot = state.snapshot;
      const cases = snapshot.cases || [];
      const customers = snapshot.customers || [];
      const openCases = cases.filter(item => !isClosed(item));
      const overdueCases = openCases.filter(item => !item.completed && item.due && item.due < snapshot.today);
      const todayDay = snapshot.todayDay || { date: snapshot.today, tasks: [] };
      const todayTasks = todayDay.tasks || [];
      const todayDone = todayTasks.reduce((count, task) => count + (task.done ? 1 : 0), 0);
      const todayTotal = todayTasks.length;
      const pendingToday = todayTotal - todayDone;
      const nextCase = sortCasesByDue(openCases.filter(item => !item.completed && item.due && item.due >= snapshot.today))[0] || null;
      const openCase = openCaseId ? cases.find(item => item.id === openCaseId) || null : null;
      const openCustomer = openCustomerId ? customers.find(item => item.id === openCustomerId) || null : null;
      const routines = Array.isArray(snapshot.routines) ? snapshot.routines : [];
      const openRoutine = openRoutineId ? routines.find(item => item.id === openRoutineId) || null : null;
      const routineCategories = Array.from(new Set(routines.map(item => item.category || '未分類')));
      const month = snapshot.month || (viewMonth || snapshot.today.slice(0, 7));

      async function loadMonth(target) {
        if (!target || monthBusy) return;
        setMonthBusy(true);
        try {
          const nextSnapshot = await getSnapshot(target);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setViewMonth(nextSnapshot.month);
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.monthFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
        } finally {
          setMonthBusy(false);
        }
      }

      function changeMonth(delta) {
        if (!viewMonth) return;
        loadMonth(shiftMonth(viewMonth, delta));
      }

      function goToday() {
        const currentMonth = snapshot.today.slice(0, 7);
        if (month !== currentMonth) loadMonth(currentMonth);
        else setPage('calendar');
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
          setNotice({ kind: 'error', text: fill(t('notice.refreshFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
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
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.taskFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
        } finally {
          setBusyTaskId(null);
        }
      }

      async function saveCase(payload) {
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'updateCase', id: openCaseId }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function completeCaseStep() {
        if (!openCaseId) return { ok: false, error: '找不到要完成的案例。' };
        try {
          const nextSnapshot = await postAction({ action: 'completeCase', id: openCaseId }, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.stepCompleted'), nonce: Date.now() });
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

      async function showDay(date) {
        const existing = (snapshot.days || []).find(day => day.date === date);
        if (existing) { setDayDialogDate(date); return; }
        setDayDialogDate(date);
        if (monthBusy) return;
        const targetMonth = date.slice(0, 7);
        if (targetMonth === month) return;
        setMonthBusy(true);
        try {
          const nextSnapshot = await getSnapshot(targetMonth);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setViewMonth(nextSnapshot.month);
        } catch (error) {
          setNotice({ kind: 'error', text: fill(t('notice.monthFailed'), { message: error && error.message ? error.message : String(error) }), nonce: Date.now() });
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
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function saveCustomer(payload) {
        try {
          const action = payload && payload.id ? 'updateCustomer' : 'createCustomer';
          const nextSnapshot = await postAction(Object.assign({ action }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setOpenCustomerId(null);
          setNewCustomerOpen(false);
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      function showCustomer(id) {
        setOpenCaseId(null);
        setPage('customers');
        setOpenCustomerId(id);
      }

      function showCase(id) {
        setOpenCustomerId(null);
        setPage('cases');
        setOpenCaseId(id);
      }

      function scrollToTodo() {
        const target = document.getElementById('lv-todo-panel');
        if (!target) return;
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
      }

      function scrollToCalendar() {
        const target = document.getElementById('lv-calendar-title');
        if (!target) return;
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }

      function openTodayTodo() {
        setPage('calendar');
        window.setTimeout(scrollToTodo, 30);
      }

      async function viewCalendar(date) {
        setOpenCaseId(null);
        setPage('calendar');
        const targetMonth = typeof date === 'string' && /^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : null;
        if (targetMonth && targetMonth !== month) await loadMonth(targetMonth);
        window.setTimeout(scrollToCalendar, 0);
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
          type: 'button', className: 'lv-stat lv-stat--amber lv-stat--action', onClick: openTodayTodo,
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
        h('style', null, CSS + CASE_UI_CSS),
        h('div', { className: 'lv-shell' },
          header,
          h(PageTabs, { page, onChange: setPage, t }),
          showStatsForPage(page) ? stats : null,
          page === 'calendar' ? h(CalendarPage, {
            snapshot, t, lang, monthBusy,
            onPrevMonth: () => changeMonth(-1),
            onNextMonth: () => changeMonth(1),
            onToday: goToday,
            onOpenCase: (id) => setOpenCaseId(id),
            onOpenDay: (date) => showDay(date),
            busyTaskId,
            onToggleTask: toggleTask,
          }) : null,
          page === 'cases' ? h(CasesSection, {
            cases, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
            onOpenCase: (id) => setOpenCaseId(id),
            onCreate: () => setNewCaseOpen(true),
          }) : null,
          page === 'todos' ? h(TodosSection, {
            routines, t, lang, today: snapshot.today,
            onOpen: (id) => setOpenRoutineId(id),
            onCreate: () => setNewRoutineOpen(true),
          }) : null,
          page === 'customers' ? h(CustomersSection, {
            customers, cases, t, lang, today: snapshot.today,
            onOpen: (id) => setOpenCustomerId(id),
            onCreate: () => setNewCustomerOpen(true),
          }) : null,
          h('footer', { className: 'lv-footer' },
            h('span', null, fill(t('footer.source'), { vault: snapshot.vaultName || 'Obsidian Vault' })),
            h('span', null, t('footer.local')))),
        openCase ? h(CaseDialog, {
          key: openCase.id, item: openCase,
          customer: customers.find(item => String(item.name || '').trim() === String(openCase.customer || '').trim()) || null,
          t, lang, today: snapshot.today,
          calendarDates: (snapshot.days || []).map(day => day.date),
          onClose: closeCase, onSave: saveCase, onCompleteCase: completeCaseStep, onCloseCase: markCaseClosed, onReopenCase: markCaseReopened, onViewCalendar: viewCalendar, onOpenCustomer: showCustomer,
        }) : null,
        dayDialogDate ? h(DayDialog, {
          key: dayDialogDate,
          day: (snapshot.days || []).find(day => day.date === dayDialogDate) || { date: dayDialogDate, tasks: [] },
          today: snapshot.today, cases, t, lang, busyTaskId,
          onToggleTask: toggleTask,
          onOpenCase: (id) => setOpenCaseId(id),
          onNavigateDay: (date) => showDay(date),
          onClose: () => setDayDialogDate(null),
        }) : null,
        openRoutine ? h(RoutineDialog, {
          key: openRoutine.id, routine: openRoutine, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: () => setOpenRoutineId(null), onSave: saveRoutine,
        }) : null,
        newRoutineOpen ? h(RoutineDialog, {
          key: 'new-routine', routine: null, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: () => setNewRoutineOpen(false), onSave: saveRoutine,
        }) : null,
        newCaseOpen ? h(NewCaseDialog, {
          key: 'new-case', customers, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
          onClose: closeNewCase, onSave: createCase,
        }) : null,
        openCustomer ? h(CustomerDialog, {
          key: openCustomer.id, customer: openCustomer, linkedCases: casesForCustomer(cases, openCustomer),
          t, lang, today: snapshot.today, onClose: closeCustomer, onSave: saveCustomer, onOpenCase: showCase,
        }) : null,
        newCustomerOpen ? h(CustomerDialog, {
          key: 'new-customer', customer: null, linkedCases: [], t, lang, today: snapshot.today,
          onClose: closeNewCustomer, onSave: saveCustomer, onOpenCase: showCase,
        }) : null,
        notice ? h(Toast, { key: notice.nonce, notice, t, onDismiss: () => setNotice(null) }) : null);
    }

    function showStatsForPage(page) {
      return page === 'calendar' || page === 'cases';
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
