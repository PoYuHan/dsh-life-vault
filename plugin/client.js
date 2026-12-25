window.__ModuleLoader__.load({
  id: '@local/dsh-life-vault',
  factory(require) {
    const React = require('react');
    const { useCallback, useEffect, useLayoutEffect, useRef, useState } = React;
    const h = React.createElement;
    const NS = 'lifeVault';
    const PANEL_ID = 'life-vault';
    const API = '/api/life-vault';
    const CSS = "\n.lv-page {\n  --lv-err: var(--dsw-alias-state-error-primary);\n  --lv-warn: var(--dsw-alias-state-warn-primary);\n  --lv-warn-text: var(--dsw-alias-state-warn-label);\n  --lv-blue: var(--dsw-alias-state-business-primary);\n  --lv-ok: var(--dsw-alias-state-success-primary);\n  --lv-blue-soft: color-mix(in srgb, var(--dsw-alias-state-business-primary) 11%, transparent);\n  --lv-amber-soft: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent);\n  --lv-err-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);\n  position: relative;\n  width: 100%;\n  height: 100%;\n  min-height: 100%;\n  overflow-y: auto;\n  overflow-x: hidden;\n  background:\n    radial-gradient(900px 420px at 92% -8%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent), transparent 68%),\n    radial-gradient(720px 360px at -8% 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent), transparent 70%),\n    var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.5;\n  text-align: left;\n  -webkit-font-smoothing: antialiased;\n}\n.lv-page *, .lv-page *::before, .lv-page *::after { box-sizing: border-box; }\n.lv-page button, .lv-page input, .lv-page textarea { font-family: inherit; }\n.lv-page button { -webkit-tap-highlight-color: transparent; }\n.lv-page :where(button, [tabindex]):focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }\n.lv-shell { width: 100%; max-width: 1320px; margin: 0 auto; padding: 30px 34px 30px; }\n\n/* Header */\n.lv-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px 26px; flex-wrap: wrap; margin-bottom: 24px; }\n.lv-heading { min-width: 0; flex: 1 1 360px; }\n.lv-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin: 0 0 9px; color: var(--dsw-alias-label-tertiary); font-size: 12px; font-weight: 600; letter-spacing: .03em; }\n.lv-eyebrow::before { content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-demo { display: inline-flex; align-items: center; gap: 4px; margin-left: 3px; padding: 1px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; letter-spacing: 0; }\n.lv-title { margin: 0; font-size: clamp(28px, 3vw, 36px); line-height: 1.18; font-weight: 650; letter-spacing: -.025em; }\n.lv-subtitle { max-width: 630px; margin: 9px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1.65; }\n.lv-head-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; padding-top: 3px; }\n.lv-date-chip { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; white-space: nowrap; }\n.lv-refresh-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; cursor: pointer; transition: background .14s ease, border-color .14s ease, color .14s ease; }\n.lv-refresh-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }\n.lv-refresh-btn:disabled { opacity: .6; cursor: progress; }\n.lv-spin { animation: lv-spin .8s linear infinite; }\n\n/* Stat strip */\n.lv-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; margin-bottom: 28px; }\n.lv-stat { position: relative; min-width: 0; min-height: 112px; display: flex; flex-direction: column; overflow: hidden; padding: 14px 16px 13px 19px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-stat::before { content: ''; position: absolute; left: 8px; top: 17px; bottom: 17px; width: 3px; border-radius: 99px; background: var(--dsw-alias-border-l3); }\n.lv-stat--blue::before { background: var(--dsw-alias-state-business-primary); }\n.lv-stat--error::before { background: var(--dsw-alias-state-error-primary); }\n.lv-stat--amber::before { background: var(--dsw-alias-state-warn-primary); }\n.lv-stat--ok::before { background: var(--dsw-alias-state-success-primary); }\n.lv-stat-label { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; letter-spacing: .015em; }\n.lv-stat-label svg { color: var(--dsw-alias-label-tertiary); }\n.lv-stat-value { display: flex; align-items: baseline; gap: 6px; margin-top: 7px; font-size: 28px; line-height: 1.12; font-weight: 650; letter-spacing: -.025em; font-variant-numeric: tabular-nums; }\n.lv-stat-value--date { font-size: 21px; letter-spacing: -.015em; padding-top: 3px; }\n.lv-stat-unit { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 500; letter-spacing: 0; }\n.lv-stat-note { margin: auto 0 0; padding-top: 10px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-stat--error .lv-stat-value { color: var(--lv-err); } .lv-stat--action { width: 100%; appearance: none; font: inherit; color: inherit; text-align: left; cursor: pointer; } .lv-stat--action:hover { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--dsw-alias-bg-layer-1)); } .lv-stat-go { display: inline-flex; margin-left: auto; color: var(--dsw-alias-label-tertiary); transform: rotate(90deg); }\n\n/* Section headings */\n.lv-sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px 22px; flex-wrap: wrap; margin-bottom: 13px; }\n.lv-sec-lead { min-width: 0; }\n.lv-sec-title { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin: 0; font-size: 20px; line-height: 1.3; font-weight: 650; letter-spacing: -.012em; }\n.lv-sec-sub { margin: 5px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-range-chip { display: inline-flex; align-items: center; height: 23px; padding: 0 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-1); font-size: 11px; font-weight: 550; letter-spacing: .01em; white-space: nowrap; }\n.lv-cal-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }\n.lv-legend { display: inline-flex; align-items: center; gap: 11px; margin: 0; padding: 0; list-style: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.lv-legend li { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }\n.lv-legend-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-legend-dot.is-overdue { background: var(--dsw-alias-state-error-primary); }\n.lv-legend-dot.is-today { background: var(--dsw-alias-state-warn-primary); }\n\n/* Two-week calendar */\n.lv-calendar { display: grid; grid-template-columns: repeat(7, minmax(118px, 1fr)); gap: 10px; margin-bottom: 26px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; overscroll-behavior-x: contain; }\n.lv-day { display: flex; flex-direction: column; min-width: 0; min-height: 128px; padding: 10px 10px 9px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-day:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 65%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-day.is-selected { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 1px var(--dsw-alias-state-business-primary), 0 7px 18px color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, var(--dsw-alias-bg-layer-1)); }\n.lv-day-head { display: flex; align-items: baseline; flex-wrap: wrap; row-gap: 2px; gap: 5px; width: 100%; padding: 0; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }\n.lv-day-head:focus-visible { outline-offset: 3px; border-radius: 5px; }\n.lv-day-weekday { color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 550; white-space: nowrap; }\n.lv-day-date { color: var(--dsw-alias-label-primary); font-size: 17px; font-weight: 650; letter-spacing: -.02em; line-height: 1.25; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-day-today { margin-left: auto; padding: 1px 6px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10px; font-weight: 650; white-space: nowrap; }\n.lv-day-events { display: flex; flex-direction: column; gap: 4px; min-height: 44px; margin-top: 8px; }\n.lv-event { display: flex; align-items: center; gap: 5px; width: 100%; min-width: 0; padding: 3px 6px; border: 0; border-radius: 7px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 600; line-height: 1.45; text-align: left; cursor: pointer; transition: box-shadow .12s ease; }\n.lv-event:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, transparent); }\n.lv-event.is-overdue { background: var(--lv-err-soft); }\n.lv-event.is-overdue:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent); }\n.lv-event.is-today { background: var(--lv-amber-soft); }\n.lv-event.is-today:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 48%, transparent); }\n.lv-event-dot { width: 6px; height: 6px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-business-primary); }\n.lv-event.is-overdue .lv-event-dot { background: var(--dsw-alias-state-error-primary); }\n.lv-event.is-today .lv-event-dot { background: var(--dsw-alias-state-warn-primary); } .lv-event-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 12px; height: 12px; } .lv-event.is-overdue .lv-event-mark { color: var(--dsw-alias-state-error-primary); } .lv-event.is-today .lv-event-mark { color: var(--dsw-alias-state-warn-primary); }\n.lv-event-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-event-more { padding: 1px 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-day-foot { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 9px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }\n.lv-day-progress { flex: 1; height: 4px; overflow: hidden; border-radius: 99px; background: var(--dsw-alias-bg-mask-2); }\n.lv-day-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-day-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-day-count { font-variant-numeric: tabular-nums; }\n\n/* Lower layout: cases + selected day's checklist */\n.lv-lower { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr); grid-template-areas: 'cases todo'; gap: 22px; align-items: start; }\n.lv-cases { min-width: 0; }\n.lv-case-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)); gap: 13px; }\n.lv-case { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: 14px 14px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-case:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 9px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }\n.lv-case.is-overdue { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l2)); }\n.lv-case.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 52%, var(--dsw-alias-border-l2)); }\n.lv-case.is-closed { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 42%, var(--dsw-alias-bg-layer-1)); box-shadow: none; }\n.lv-case-head { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.lv-avatar { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 650; line-height: 1; }\n.lv-avatar--claim { background: var(--lv-amber-soft); }\n.lv-avatar--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-case-titles { min-width: 0; flex: 1; }\n.lv-case-name, .lv-case-sub { display: block; }\n.lv-case-name { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.5px; line-height: 1.35; font-weight: 650; letter-spacing: -.005em; }\n.lv-case-sub { margin: 1px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.45; }\n.lv-status { flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 550; line-height: 1; white-space: nowrap; }\n.lv-case-head .lv-status { margin-left: auto; }\n.lv-status.is-closed { color: var(--dsw-alias-label-tertiary); background: transparent; }\n.lv-case-body { display: flex; flex-direction: column; gap: 3px; min-height: 69px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }\n.lv-case-label { color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 650; letter-spacing: .08em; line-height: 1.4; }\n.lv-case-next { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-case-closed { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }\n.lv-case-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; }\n.lv-due { display: inline-flex; align-items: center; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 550; line-height: 1.5; white-space: nowrap; }\n.lv-due strong { font-weight: 650; font-variant-numeric: tabular-nums; }\n.lv-due svg { flex: none; }\n.lv-due.is-overdue { color: var(--lv-err); }\n.lv-due.is-today { color: var(--dsw-alias-label-primary); }\n.lv-case-link { display: inline-flex; align-items: center; gap: 1px; flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.5; white-space: nowrap; }\n.lv-case:hover .lv-case-link { color: var(--dsw-alias-label-primary); }\n.lv-empty-card { display: flex; align-items: center; gap: 10px; padding: 18px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 14px; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }\n\n/* Daily checklist */\n.lv-todo-panel:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 3px; } .lv-todo-panel { min-width: 0; align-self: start; padding: 17px 16px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }\n.lv-todo-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n.lv-todo-eyebrow { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 650; letter-spacing: .07em; }\n.lv-todo-title { margin: 0; font-size: 19px; line-height: 1.32; font-weight: 650; letter-spacing: -.012em; }\n.lv-todo-count { flex: none; margin-top: 5px; padding: 2px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n.lv-progress-track { height: 5px; margin-top: 12px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); }\n.lv-progress-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-business-primary); transition: width .2s ease; }\n.lv-progress-fill.is-complete { background: var(--dsw-alias-state-success-primary); }\n.lv-todo-list { display: flex; flex-direction: column; gap: 1px; margin: 10px -6px 0; padding: 0; list-style: none; }\n.lv-task { display: flex; align-items: flex-start; gap: 8px; width: 100%; padding: 7px 6px; border: 0; border-radius: 9px; background: transparent; color: inherit; text-align: left; cursor: pointer; transition: background .12s ease; }\n.lv-task:hover:not([aria-disabled='true']) { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-task[aria-disabled='true'] { cursor: progress; opacity: .65; } .lv-task[aria-disabled='true']:hover { background: transparent; }\n.lv-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 18px; height: 18px; margin-top: 1px; border: 1.5px solid var(--dsw-alias-border-l3); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary-inverted); transition: background .12s ease, border-color .12s ease; }\n.lv-task[aria-checked='true'] .lv-check { border-color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-primary); }\n.lv-task-time { flex: none; width: 39px; padding-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.4; font-variant-numeric: tabular-nums; }\n.lv-task-body { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; flex: 1; min-width: 0; }\n.lv-task-title { color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-task[aria-checked='true'] .lv-task-title { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; text-decoration-thickness: 1px; }\n.lv-task-tag { display: inline-flex; align-items: center; height: 16px; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; color: var(--dsw-alias-label-tertiary); font-size: 9.5px; font-weight: 550; line-height: 1; }\n.lv-todo-done { display: flex; align-items: center; gap: 6px; margin: 10px 2px 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }\n.lv-todo-done svg { flex: none; color: var(--dsw-alias-state-success-primary); }\n.lv-todo-hint { margin: 10px 2px 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.55; }\n.lv-todo-empty { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 30px 14px 24px; text-align: center; }\n.lv-todo-empty-icon { display: grid; place-items: center; width: 40px; height: 40px; margin-bottom: 4px; border-radius: 13px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); }\n.lv-todo-empty-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 600; }\n.lv-todo-empty-text { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; }\n\n/* Footer */\n.lv-footer { display: flex; align-items: center; justify-content: space-between; gap: 6px 20px; flex-wrap: wrap; margin-top: 28px; padding-top: 14px; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n.lv-footer strong { font-weight: 600; color: var(--dsw-alias-label-secondary); }\n\n/* Dialog */\n.lv-overlay { position: fixed; inset: 0; z-index: 9000; display: flex; align-items: stretch; justify-content: flex-end; background: var(--dsw-alias-bg-mask-3); backdrop-filter: blur(2px); animation: lv-fade .16s ease-out; }\n.lv-icon-btn { display: grid; place-items: center; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; transition: background .14s ease, color .14s ease; }\n.lv-icon-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-dialog { position: relative; width: min(640px, 100vw); height: 100%; overflow-y: auto; overscroll-behavior: contain; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); box-shadow: -24px 0 70px var(--dsw-alias-bg-mask-1); animation: lv-slide .22s cubic-bezier(.22, .8, .3, 1); outline: none; }\n.lv-dialog:focus { outline: none; }\n.lv-dialog-close { position: absolute; top: 16px; right: 18px; z-index: 2; width: 34px; height: 34px; }\n.lv-dialog-head { padding: 26px 28px 18px; border-bottom: 1px solid var(--dsw-alias-border-l2); }\n.lv-dialog-eyebrow { display: flex; align-items: center; gap: 6px; margin: 0 44px 9px 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; font-weight: 600; letter-spacing: .02em; }\n.lv-dialog-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 10px; }\n.lv-tag { display: inline-flex; align-items: center; height: 21px; padding: 0 8px; border-radius: 999px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-weight: 600; line-height: 1; white-space: nowrap; }\n.lv-tag--claim { background: var(--lv-amber-soft); }\n.lv-tag--closed { background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-secondary); }\n.lv-dialog-title { margin: 0; padding-right: 36px; font-size: 25px; line-height: 1.32; font-weight: 650; letter-spacing: -.02em; overflow-wrap: anywhere; }\n.lv-dialog-body { display: flex; flex-direction: column; gap: 22px; padding: 20px 28px 34px; }\n\n.lv-next-card { display: flex; flex-direction: column; gap: 12px; padding: 17px 17px 15px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 32%, var(--dsw-alias-border-l2)); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-bg-layer-1)); }\n.lv-next-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }\n.lv-next-title { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 650; letter-spacing: -.005em; }\n.lv-next-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n.lv-next-badge { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-form-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(144px, .8fr); align-items: start; gap: 10px; }\n.lv-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 550; }\n.lv-field-label { display: flex; align-items: center; gap: 4px; }\n.lv-required { color: var(--dsw-alias-state-error-primary); font-style: normal; }\n.lv-input, .lv-textarea { width: 100%; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; outline: none; transition: border-color .12s ease, box-shadow .12s ease; }\n.lv-input { min-height: 38px; padding: 8px 11px; }\n.lv-input[type='date'] { font-variant-numeric: tabular-nums; }\n.lv-textarea { min-height: 64px; padding: 8px 11px; resize: vertical; }\n.lv-input::placeholder, .lv-textarea::placeholder { color: var(--dsw-alias-label-tertiary); opacity: .8; }\n.lv-input:hover, .lv-textarea:hover { border-color: var(--dsw-alias-border-l3); }\n.lv-input:focus, .lv-textarea:focus { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 15%, transparent); }\n.lv-input[aria-invalid='true'], .lv-textarea[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }\n.lv-form-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin-top: 1px; }\n.lv-form-error { flex: 1 1 190px; margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; }\n.lv-form-saved svg { color: var(--dsw-alias-state-success-primary); } .lv-date-help { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 500; line-height: 1.45; white-space: nowrap; } .lv-form-warning { display: flex; align-items: flex-start; gap: 6px; margin: 0; color: var(--dsw-alias-label-primary); font-size: 11.5px; line-height: 1.55; } .lv-form-warning svg { flex: none; margin-top: 2px; color: var(--dsw-alias-state-warn-label); } .lv-form-link { display: inline-flex; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 11.5px; font-weight: 600; line-height: 1.5; text-underline-offset: 2px; text-decoration: underline; cursor: pointer; } .lv-form-link:hover { text-decoration-thickness: 2px; }\n.lv-btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-left: auto; min-height: 36px; padding: 7px 14px; border: 1px solid transparent; border-radius: 10px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-inverted); font-size: 12.5px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, opacity .14s ease; }\n.lv-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }\n.lv-btn-primary:disabled { opacity: .55; cursor: progress; }\n.lv-closed-note { display: flex; align-items: flex-start; gap: 11px; padding: 15px 16px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }\n.lv-closed-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; background: var(--lv-amber-soft); color: var(--dsw-alias-label-primary); }\n.lv-closed-title { margin: 0; font-size: 13.5px; font-weight: 650; }\n.lv-closed-text { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.65; }\n\n.lv-mini-title { display: flex; align-items: center; gap: 7px; margin: 0 0 10px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 650; letter-spacing: .01em; }\n.lv-count-badge { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 999px; background: var(--dsw-alias-bg-mask-2); color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 550; font-variant-numeric: tabular-nums; }\n.lv-details-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin: 0; }\n.lv-detail { min-width: 0; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }\n.lv-detail dt { margin: 0 0 2px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.45; }\n.lv-detail dd { margin: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\n.lv-history-list { margin: 0; padding: 0; list-style: none; }\n.lv-history-item { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 12px; }\n.lv-history-date { display: flex; flex-direction: column; padding-top: 1px; line-height: 1.4; }\n.lv-history-date strong { color: var(--dsw-alias-label-secondary); font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }\n.lv-history-date span { color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }\n.lv-history-main { position: relative; padding: 0 0 19px 16px; border-left: 1px solid var(--dsw-alias-border-l2); }\n.lv-history-item:last-child .lv-history-main { padding-bottom: 0; border-left-color: transparent; }\n.lv-history-main::before { content: ''; position: absolute; top: 6px; left: -4px; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base); }\n.lv-history-item:first-child .lv-history-main::before { background: var(--dsw-alias-state-business-primary); }\n.lv-history-title { margin: 0 0 3px; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-history-bullets { display: flex; flex-direction: column; gap: 2px; margin: 0; padding-left: 15px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }\n.lv-history-bullets li { overflow-wrap: anywhere; }\n.lv-history-bullets li::marker { color: var(--dsw-alias-label-tertiary); }\n.lv-history-empty { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.lv-source-note { margin: -4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.6; }\n\n/* Loading, error, toast */\n.lv-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 7px; min-height: 58vh; padding: 48px 20px; text-align: center; }\n.lv-state-icon { display: grid; place-items: center; width: 54px; height: 54px; margin-bottom: 7px; border-radius: 17px; background: var(--lv-blue-soft); color: var(--dsw-alias-state-business-primary); }\n.lv-state-icon.is-error { background: var(--lv-err-soft); color: var(--dsw-alias-state-error-primary); }\n.lv-state-title { margin: 0; font-size: 18px; font-weight: 650; letter-spacing: -.01em; }\n.lv-state-text { max-width: 420px; margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; line-height: 1.65; }\n.lv-state-detail { max-width: 500px; margin: 3px 0 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.6; overflow-wrap: anywhere; }\n.lv-spinner { width: 23px; height: 23px; margin-bottom: 11px; border: 2.5px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-state-business-primary); border-radius: 50%; animation: lv-spin .8s linear infinite; }\n.lv-retry { display: inline-flex; align-items: center; gap: 6px; height: 35px; padding: 0 14px; margin-top: 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; cursor: pointer; }\n.lv-retry:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-toast { position: fixed; z-index: 10000; left: 50%; bottom: 24px; transform: translateX(-50%); display: flex; align-items: center; gap: 7px; max-width: min(520px, calc(100vw - 28px)); padding: 8px 8px 8px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-toast-bg); color: var(--dsw-alias-toast-label); box-shadow: 0 10px 32px var(--dsw-alias-bg-mask-1); font-size: 12px; line-height: 1.5; animation: lv-toast-in .18s ease-out; }\n.lv-toast.is-error { border-color: var(--dsw-alias-state-error-primary); }\n.lv-toast-icon { flex: none; display: inline-flex; }\n.lv-toast.is-error .lv-toast-icon { color: var(--dsw-alias-state-error-primary); }\n.lv-toast-close { display: grid; place-items: center; flex: none; padding: 4px; border: 0; border-radius: 50%; background: transparent; color: inherit; opacity: .65; cursor: pointer; }\n.lv-toast-close:hover { opacity: 1; background: var(--dsw-alias-bg-mask-2); }\n\n@keyframes lv-spin { to { transform: rotate(360deg); } }\n@keyframes lv-fade { from { opacity: 0; } to { opacity: 1; } }\n@keyframes lv-slide { from { opacity: .4; transform: translateX(26px); } to { opacity: 1; transform: translateX(0); } }\n@keyframes lv-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }\n\n@media (max-width: 1180px) {\n  .lv-lower { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'cases' 'todo'; }\n  .lv-case-grid { grid-template-columns: repeat(auto-fill, minmax(236px, 1fr)); }\n}\n@media (max-width: 900px) {\n  .lv-shell { padding: 24px 22px 28px; }\n  .lv-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-stat { min-height: 104px; }\n  .lv-dialog-head { padding: 24px 24px 16px; }\n  .lv-dialog-body { padding: 18px 24px 28px; }\n}\n@media (max-width: 720px) {\n  .lv-shell { padding: 20px 16px 24px; }\n  .lv-day { min-height: 120px; }\n  .lv-head-actions { justify-content: flex-start; }\n  .lv-refresh-btn { width: 34px; padding: 0; }\n  .lv-refresh-label { display: none; }\n  .lv-form-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .lv-cal-meta { align-items: flex-start; flex-direction: column; gap: 7px; }\n  .lv-dialog-head { padding: 22px 18px 14px; }\n  .lv-dialog-body { padding: 16px 18px 26px; gap: 18px; }\n  .lv-dialog-title { font-size: 22px; }\n  .lv-stat-note { white-space: normal; }\n}\n@media (max-width: 430px) {\n  .lv-stats { gap: 9px; }\n  .lv-stat { padding: 12px 12px 12px 18px; }\n  .lv-details-grid { grid-template-columns: minmax(0, 1fr); }\n  .lv-history-item { grid-template-columns: 50px minmax(0, 1fr); gap: 9px; }\n  .lv-case-grid { grid-template-columns: minmax(0, 1fr); }\n}\n@media (prefers-reduced-motion: reduce) {\n  .lv-page *, .lv-page *::before, .lv-page *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }\n}\n\n/* Page tabs and secondary controls */\n.lv-tabs { display: inline-flex; align-items: center; gap: 4px; margin: 0 0 22px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }\n.lv-tab { appearance: none; border: 0; border-radius: 10px; padding: 8px 16px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 600; line-height: 1.3; cursor: pointer; transition: background .14s ease, color .14s ease; }\n.lv-tab:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-tab.is-active { background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-label-primary-inverted); }\n.lv-btn-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; transition: background .14s ease, border-color .14s ease, color .14s ease; }\n.lv-btn-secondary:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }\n.lv-btn-secondary:disabled { opacity: .55; cursor: progress; }\n\n/* Month calendar page */\n.lv-month-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(268px, 312px); gap: 16px; align-items: start; }\n.lv-month-section { min-width: 0; }\n.lv-month-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px 16px; flex-wrap: wrap; margin-bottom: 12px; }\n.lv-month-nav { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }\n.lv-nav-btn { width: 34px; height: 34px; }\n.lv-month-title { margin: 0 4px; font-size: 19px; font-weight: 650; letter-spacing: -.01em; line-height: 1.3; }\n.lv-today-btn { height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 600; cursor: pointer; }\n.lv-today-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-today-btn:disabled { opacity: .55; cursor: progress; }\n.lv-month-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n.lv-month .lv-event-name { min-width: 0; }\n.lv-month-wrap { min-width: 0; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; overscroll-behavior-x: contain; }\n.lv-weekdays { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; min-width: 620px; margin: 0 0 6px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 600; text-align: center; }\n.lv-month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; min-width: 620px; }\n.lv-month .lv-day { min-width: 0; min-height: 108px; padding: 6px 7px; border-radius: 12px; cursor: default; }\n.lv-month .lv-day:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }\n.lv-month .lv-day.is-today { border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-month .lv-day.is-outside { opacity: .48; }\n.lv-month .lv-day-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; }\n.lv-month .lv-day-events { min-height: 24px; margin-top: 5px; gap: 3px; }\n.lv-month .lv-event { padding: 2px 5px; font-size: 10.5px; gap: 4px; }\n.lv-month .lv-day-foot { padding-top: 6px; gap: 5px; flex-wrap: wrap; white-space: normal; }\n.lv-month .lv-day-count { font-size: 10px; }\n.lv-month .lv-day-progress { flex-basis: 100%; }\n.lv-month .lv-event-more { padding: 0 2px; font-size: 10px; text-align: left; }\n.lv-todo-date { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n\n/* Customers page */\n.lv-customer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 13px; }\n.lv-customer { display: flex; flex-direction: column; width: 100%; min-width: 0; padding: 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; transition: border-color .14s ease, box-shadow .14s ease, background .14s ease; }\n.lv-customer:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); box-shadow: 0 9px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }\n.lv-customer-head { display: flex; align-items: center; gap: 9px; min-width: 0; }\n.lv-avatar--customer { background: var(--lv-amber-soft); }\n.lv-customer-body { display: flex; flex-direction: column; gap: 4px; min-height: 52px; margin-top: 11px; padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }\n.lv-customer-meta { color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 550; line-height: 1.5; }\n.lv-customer-next { color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }\n\n/* Customer links in dialogs */\n.lv-linked-customer { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }\n.lv-linked-customer-info { min-width: 0; }\n.lv-linked-customer-name { margin: 0; font-size: 13px; font-weight: 650; }\n.lv-linked-customer-contact { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.5; overflow-wrap: anywhere; }\n.lv-linked-cases { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }\n.lv-linked-case { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; font: inherit; }\n.lv-linked-case:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-linked-case-name { min-width: 0; font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }\n.lv-linked-case-meta { flex: none; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; white-space: nowrap; }\n\n/* Forms */\n.lv-form-stack { display: flex; flex-direction: column; gap: 12px; }\n.lv-form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }\n.lv-form-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }\n.lv-form-actions .lv-btn-primary { margin-left: 0; }\nselect.lv-input { appearance: auto; }\n.lv-cases-page, .lv-customers-page { min-width: 0; }\n\n@media (max-width: 980px) {\n  .lv-month-layout { grid-template-columns: minmax(0, 1fr); }\n  .lv-month .lv-day { min-height: 104px; }\n}\n@media (max-width: 720px) {\n  .lv-form-row { grid-template-columns: minmax(0, 1fr); }\n  .lv-customer-grid { grid-template-columns: minmax(0, 1fr); }\n}\n\n/* Close case card */\n.lv-close-card { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, var(--dsw-alias-border-l2)); border-radius: 16px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n.lv-close-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }\n.lv-close-copy { min-width: 0; flex: 1 1 220px; }\n.lv-close-title { margin: 0; font-size: 13.5px; font-weight: 650; }\n.lv-close-hint { margin: 4px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }\n.lv-btn-danger { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 34px; padding: 0 13px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2)); border-radius: 10px; background: var(--lv-err-soft); color: var(--dsw-alias-state-error-primary); font-size: 12px; font-weight: 600; line-height: 1.3; cursor: pointer; white-space: nowrap; }\n.lv-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }\n.lv-btn-danger:disabled { opacity: .55; cursor: progress; }\n.lv-close-form { display: flex; flex-direction: column; gap: 10px; }\n.lv-close-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }\n\n/* Case time controls */\n.lv-time-row { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }\n.lv-check-field { display: inline-flex; align-items: center; gap: 7px; min-height: 38px; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; cursor: pointer; }\n.lv-check-field input { width: 16px; height: 16px; accent-color: var(--dsw-alias-state-business-primary); }\n.lv-time-selects { display: grid; grid-template-columns: repeat(2, minmax(120px, 1fr)); gap: 10px; flex: 1 1 280px; }\n.lv-time-field { min-width: 0; }\n/* Day cell to-do previews */\n.lv-day-tasks { display: flex; flex-direction: column; gap: 2px; min-height: 14px; margin-top: 4px; min-width: 0; }\n.lv-day-task { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.45; }\n.lv-day-task.is-done { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; }\n.lv-day-more { color: var(--dsw-alias-label-tertiary); font-size: 10px; line-height: 1.4; }\n.lv-month .lv-day { cursor: pointer; }\n.lv-month .lv-day:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); }\n.lv-month .lv-day-head { padding: 0; border: 0; background: transparent; color: inherit; cursor: pointer; }\n.lv-day-dialog-list { margin: 0; }\n.lv-reopen-card { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 4%, var(--dsw-alias-bg-layer-1)); }\n\n/* To-dos management page */\n.lv-todos-page { min-width: 0; }\n.lv-todo-category { margin-bottom: 20px; }\n.lv-todo-category-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }\n.lv-todo-category-title { margin: 0; font-size: 15px; font-weight: 650; }\n.lv-todo-routines { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }\n.lv-routine-card { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 13px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); color: inherit; text-align: left; cursor: pointer; font: inherit; transition: border-color .14s ease, background .14s ease; }\n.lv-routine-card:hover { border-color: var(--dsw-alias-border-l3); background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 55%, var(--dsw-alias-bg-layer-1)); }\n.lv-routine-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n.lv-routine-title { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-routine-meta { font-size: 11px; color: var(--dsw-alias-label-tertiary); line-height: 1.5; }\n.lv-routine-repeat { flex: none; display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }\n.lv-weekday-picker { margin: 0; padding: 0; border: 0; }\n.lv-weekday-options { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }\n.lv-weekday-option { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; font-size: 11.5px; cursor: pointer; }\n/* Google-style day calendar modal */\n.lv-day-overlay { position: fixed; inset: 0; z-index: 9100; display: flex; align-items: center; justify-content: center; padding: 18px; background: var(--dsw-alias-bg-mask-3); backdrop-filter: blur(2px); }\n.lv-day-modal { width: min(960px, 96vw); max-height: 92vh; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-base); box-shadow: 0 24px 80px color-mix(in srgb, var(--dsw-alias-bg-mask-1) 85%, transparent); }\n.lv-day-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 13px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1); }\n.lv-day-nav { display: flex; align-items: center; gap: 4px; flex: 1 1 260px; justify-content: center; min-width: 0; }\n.lv-day-modal-title { margin: 0; font-size: 16px; font-weight: 650; text-align: center; }\n.lv-day-toolbar .lv-dialog-close { position: static; margin-left: auto; flex: none; }\n.lv-day-allday { display: flex; gap: 10px; align-items: flex-start; padding: 8px 14px; border-bottom: 1px solid var(--dsw-alias-border-l1); min-height: 42px; }\n.lv-day-allday-label { flex: none; width: 48px; padding-top: 4px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; text-align: right; }\n.lv-day-allday-list { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }\n.lv-day-allday-empty { color: var(--dsw-alias-label-tertiary); font-size: 11px; padding-top: 4px; }\n.lv-day-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border: 0; border-left: 3px solid var(--dsw-alias-state-business-primary); border-radius: 6px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; cursor: pointer; font-family: inherit; }\n.lv-day-chip--task { border-left-color: var(--dsw-alias-state-warn-primary); background: var(--lv-amber-soft); }\n.lv-day-chip.is-done { opacity: .55; text-decoration: line-through; }\n.lv-day-chip.is-overdue { border-left-color: var(--dsw-alias-state-error-primary); background: var(--lv-err-soft); }\n.lv-day-chip-check { font-size: 10px; }\n.lv-day-scroll { overflow-y: auto; overscroll-behavior: contain; }\n.lv-day-grid { display: flex; min-height: 0; }\n.lv-day-hours { flex: none; width: 58px; padding-top: 0; }\n.lv-day-hour-label { box-sizing: border-box; padding-right: 8px; text-align: right; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1; }\n.lv-day-track { position: relative; flex: 1; min-width: 0; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); }\n.lv-day-hour-line { position: absolute; left: 0; right: 0; border-top: 1px solid var(--dsw-alias-border-l1); pointer-events: none; }\n.lv-day-event { position: absolute; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; overflow: hidden; padding: 3px 6px; border: 0; border-left: 3px solid var(--dsw-alias-state-business-primary); border-radius: 6px; background: var(--lv-blue-soft); color: var(--dsw-alias-label-primary); text-align: left; cursor: pointer; font-family: inherit; z-index: 2; }\n.lv-day-event--routine { border-left-color: var(--dsw-alias-state-warn-primary); background: var(--lv-amber-soft); }\n.lv-day-event--daily { border-left-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); }\n.lv-day-event.is-overdue { border-left-color: var(--dsw-alias-state-error-primary); background: var(--lv-err-soft); }\n.lv-day-event.is-done { opacity: .55; }\n.lv-day-event-title { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 600; line-height: 1.3; }\n.lv-day-event-time { color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.3; white-space: nowrap; }\n.lv-day-now { position: absolute; left: 0; right: 0; border-top: 2px solid var(--dsw-alias-state-error-primary); z-index: 3; pointer-events: none; }\n\n.lv-day-more--button { display: inline-flex; align-items: center; gap: 4px; width: fit-content; padding: 1px 6px 1px 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10px; font-weight: 600; line-height: 1.5; cursor: pointer; }\n.lv-day-more--button:hover { border-color: var(--dsw-alias-border-l3); background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.lv-day-more-box { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 10px; height: 10px; border: 1px solid currentColor; border-radius: 2.5px; }\n.lv-day-more--button.is-complete { color: var(--dsw-alias-state-success-primary); }\n\n/* To-do badge matches case event chip but green */\n.lv-day-more--button { display: flex; align-items: center; gap: 4px; width: 100%; min-width: 0; padding: 2px 5px; border: 0; border-radius: 7px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 17%, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 10.5px; font-weight: 600; line-height: 1.45; text-align: left; cursor: pointer; transition: background .12s ease, box-shadow .12s ease; }\n.lv-day-more--button:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 25%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, transparent); }\n.lv-day-more-box { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 10px; height: 10px; border: 1px solid var(--dsw-alias-state-success-primary); border-radius: 2.5px; color: var(--dsw-alias-state-success-primary); }\n.lv-day-more--button.is-complete { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }\n.lv-day-more-count { flex: none; font-weight: 700; }\n.lv-day-more-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n\n/* Category dropdown */\n.lv-select { position: relative; min-width: 0; }\n.lv-select-trigger { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; text-align: left; cursor: pointer; }\n.lv-select-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.lv-select-caret { flex: none; color: var(--dsw-alias-label-tertiary); transition: transform .14s ease; }\n.lv-select.is-open .lv-select-caret { transform: rotate(90deg); }\n.lv-select-menu { position: absolute; z-index: 30; top: calc(100% + 4px); left: 0; right: 0; margin: 0; padding: 4px; list-style: none; max-height: 168px; overflow-y: auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); box-shadow: 0 12px 28px color-mix(in srgb, var(--dsw-alias-bg-mask-1) 60%, transparent); }\n.lv-select-option { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 9px; border-radius: 7px; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.4; cursor: pointer; }\n.lv-select-option:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-select-option.is-selected { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent); font-weight: 600; }\n.lv-select-option--new { color: var(--dsw-alias-label-tertiary); }\n.lv-select-option--new.is-selected { color: var(--dsw-alias-label-primary); }\n.lv-new-category-input { margin-top: 8px; }\n.lv-new-category-input::placeholder { color: var(--dsw-alias-label-tertiary); font-weight: 400; }\n\n.lv-select-option--input { padding: 0; }\n.lv-select-option--input:focus-within { background: var(--dsw-alias-interactive-bg-hover); }\n.lv-select-option-input { box-sizing: border-box; width: 100%; padding: 6px 9px; border: 0; border-radius: 7px; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; line-height: 1.4; }\n.lv-select-option-input::placeholder { color: var(--dsw-alias-label-tertiary); font-weight: 400; }\n\n/* v0.7 form + category tweaks */\n.lv-form-stack { gap: 14px; }\n.lv-next-card { gap: 14px; }\n.lv-time-row { min-height: 62px; align-items: flex-end; }\n.lv-input:disabled { opacity: .6; cursor: not-allowed; }\n.lv-select-option--input { padding: 0 4px 0 8px; gap: 5px; }\n.lv-select-option-input { width: auto; flex: 1 1 auto; min-width: 0; padding: 6px 2px; }\n.lv-select-input-icon { flex: none; opacity: .45; font-size: 12px; line-height: 1; }\n\n.lv-date-help--inline { margin-left: auto; }\n";
    const ZH = {"locale":"zh-TW","nav":"壽險工作台","eyebrow":"壽險案件・每日工作台","title":"壽險工作台","subtitle":"把案件進度、客戶資料與每日例行，收在同一張行事曆上。","demo":"Obsidian Vault","todayChip":"今天","refresh":"重新整理","refreshing":"整理中…","stats.open":"進行中案件","stats.openNote":"{total} 件案件・{closed} 件已結案","stats.overdue":"逾期未處理","stats.overdueNote":"有 {n} 件需要優先處理","stats.overdueNone":"目前沒有逾期案件","stats.today":"今日代辦","stats.todayUnit":"項未完成","stats.todayNote":"今日 {total} 項・已完成 {done} 項","stats.todayNone":"今天沒有排定例行","stats.next":"最近的期限","stats.nextNote":"{customer}・{next}","stats.nextNone":"目前沒有待追蹤的期限","stats.viewTodo":"查看今日代辦事項","calendar.title":"月曆","calendar.subtitle":"整月行事曆與今日例行","calendar.progress":"完成 {done}/{total}","calendar.noTasks":"沒有待辦","calendar.more":"另有 {n} 件","calendar.empty":"這個月沒有可顯示的資料。","legend.overdue":"逾期","legend.today":"今天","legend.upcoming":"待追蹤","cases.title":"案件","cases.empty":"還沒有案件。","cases.subtitle":"{open} 件進行中・{closed} 件已結案・依 Base 狀態順序，點開查看完整紀錄","case.next":"下一步","case.view":"查看紀錄","case.closedShort":"已結案，沒有待辦下一步","case.closedOn":"已於 {date} 結案","case.overdue":"逾期 {n} 天","case.today":"今天到期","case.upcoming":"{n} 天後到期","todo.eyebrow":"今日代辦事項","todo.titleToday":"今日代辦事項","todo.titleOther":"{date} 例行","todo.doneOf":"{done} / {total} 完成","todo.routine":"例行","todo.empty":"今天沒有排定例行","todo.emptyHint":"今天沒有例行任務，好好休息。","todo.allDone":"這天的例行全部完成了，辛苦了。","todo.hint":"點一下即可完成。例行任務會寫入當日 override 筆記並更新主筆記的 skipDates；取消時可能移除該 override。","dialog.eyebrow":"案件紀錄","dialog.close":"關閉案件視窗","dialog.nextTitle":"下一次重要時間點","dialog.nextHint":"決定下一步要做什麼、哪一天要提醒自己。儲存後會同步到案件筆記與行事曆。","dialog.nextLabel":"下一步","dialog.nextPlaceholder":"例如：追蹤要保書簽回","dialog.dateLabel":"日期","dialog.noteLabel":"本次進度（選填）","dialog.notePlaceholder":"記下剛剛發生的事、客戶回覆或要注意的地方","dialog.save":"儲存下一步","dialog.saving":"儲存中…","dialog.saved":"已儲存，行事曆已更新","dialog.errorRequired":"請填寫下一步與日期。","dialog.errorDate":"請選擇有效的日期。","dialog.error":"儲存失敗：{message}","dialog.closedTitle":"此案已結案","dialog.closedText":"這件案件已完成，沒有下一次時間點。過往紀錄仍完整保留在下方。","dialog.historyTitle":"進度紀錄","dialog.historyCount":"{n} 筆","dialog.historyEmpty":"還沒有進度紀錄。","dialog.detailsTitle":"基本資料","dialog.source":"資料來自 Obsidian Vault 的 Markdown 筆記；儲存後會寫回原檔。","dialog.viewCalendar":"查看行事曆","dialog.savedOffCalendar":"已儲存；此日期在目前顯示月份之外","dialog.noCalendarDate":"這個日期不在目前顯示的月份，儲存後仍會更新案件與最近期限，但不會出現在目前的月曆。","dialog.requiredAria":"必填","notice.taskFailed":"待辦更新失敗：{message}","notice.refreshFailed":"重新整理失敗：{message}","notice.refreshed":"已重新整理","notice.dismiss":"關閉通知","loading.title":"正在整理今天的工作台…","loading.hint":"讀取案件、待辦與行事曆","error.title":"無法載入工作台","error.hint":"請確認 DSH 外掛仍在執行，然後再試一次。","error.retry":"再試一次","footer.source":"資料來源：{vault}・個案與例行任務以 Obsidian 筆記為準","footer.local":"月曆與例行同步回 Markdown","page.calendar":"行事曆","page.cases":"案件","page.customers":"客戶","page.navAria":"工作台頁面","calendar.monthPrev":"上個月","calendar.monthNext":"下個月","calendar.thisMonth":"本月","calendar.routinesShort":"{done}/{total} 例行","calendar.monthLoading":"載入中…","calendar.daysCount":"{count} 天","dialog.cancel":"取消","dialog.customerTitle":"客戶","dialog.noCustomer":"尚未建立這位客戶的筆記","case.viewCustomer":"查看客戶","cases.add":"新增案件","cases.createTitle":"新增案件","cases.createEyebrow":"案件紀錄","cases.customerLabel":"客戶","cases.typeLabel":"類型","cases.categoryLabel":"險種／方案","cases.categoryPlaceholder":"例如：癌症險","cases.statusLabel":"狀態","cases.create":"建立案件","cases.creating":"建立中…","cases.errorRequired":"請填寫客戶、標題、下一步與日期。","cases.error":"建立失敗：{message}","cases.noCustomers":"請先到「客戶」頁新增客戶。","customers.title":"客戶","customers.subtitle":"{count} 位客戶・案件以姓名對應客戶","customers.add":"新增客戶","customers.empty":"還沒有客戶。","customers.view":"查看客戶","customers.casesCount":"{n} 件案件","customers.noCases":"尚未有案件","customers.noOpenCases":"目前沒有進行中案件","customers.noContact":"尚未填寫聯絡方式","customers.createEyebrow":"客戶資料","customers.editEyebrow":"客戶資料","customers.createTitle":"新增客戶","customers.nameLabel":"姓名","customers.statusLabel":"狀態","customers.phoneLabel":"電話","customers.emailLabel":"Email","customers.notesLabel":"備註","customers.notesPlaceholder":"記載客戶偏好、家庭成員或要注意的事","customers.save":"儲存客戶","customers.create":"建立客戶","customers.saving":"儲存中…","customers.errorRequired":"請填寫客戶姓名。","customers.error":"儲存失敗：{message}","customers.linkedTitle":"關聯案件","customers.linkedEmpty":"這位客戶目前沒有案件。","notice.monthFailed":"切換月份失敗：{message}","dialog.closeCase":"結案","dialog.closeCaseTitle":"將此案件標記為已結案","dialog.closeCaseHint":"結案後會把狀態改成「已結案」、下一步改成「—」、移除 due，行事曆不再顯示這件案件；仍可查看歷史紀錄。","dialog.closeNoteLabel":"結案說明（選填）","dialog.closeNotePlaceholder":"例如：理賠金已入帳，通知客戶確認","dialog.closeCaseCancel":"先不結案","dialog.closeCaseConfirm":"確認結案","dialog.closing":"結案中…","dialog.closeCaseError":"結案失敗：{message}","notice.caseClosed":"案件已結案","dialog.allDay":"全天","dialog.startTime":"開始時間","dialog.endTime":"結束時間","dialog.errorTime":"結束時間必須晚於開始時間。","dialog.reopenCase":"重新開啟案件","dialog.reopenCaseTitle":"將此案件重新開啟","dialog.reopenCaseHint":"案件會變回進行中，今天會重新出現在行事曆上。","dialog.reopenCaseConfirmHint":"重新開啟後，狀態會設為第一個未結案狀態、下一步為「重新開啟案件」、到期日為今天。","dialog.reopenCaseConfirm":"確認重新開啟","dialog.reopening":"重新開啟中…","dialog.reopenError":"重新開啟失敗：{message}","notice.caseReopened":"案件已重新開啟","day.eyebrow":"當日行程","day.tasksTitle":"代辦事項","day.casesTitle":"到期案件","day.noTasks":"這天沒有代辦事項。","day.noCases":"這天沒有到期案件。","day.notToday":"這不是今天；勾選代辦仍會寫回當日的例行完成狀態。","page.todos":"代辦事項","todos.title":"代辦事項","todos.subtitle":"{count} 個代辦事項・依分類整理","todos.add":"新增代辦事項","todos.empty":"還沒有代辦事項。","todos.everyDay":"每天","todos.everyDays":"每 {n} 天","todos.weeklyOn":"每週 {days}","todos.everyNWeeks":"每 {n} 週","todos.allDay":"全天","todos.fromDate":"{date} 起","todos.dateRange":"{start} ～ {end}","todos.nameLabel":"名稱","todos.categoryLabel":"分類","todos.repeatLabel":"重複方式","todos.repeatDaily":"每天","todos.repeatWeekly":"每週指定星期","todos.intervalLabel":"重複間隔","todos.intervalDailyHint":"每幾天重複一次（1 = 每天）","todos.intervalWeeklyHint":"每幾週重複一次（1 = 每週）","todos.weekdaysLabel":"重複星期","todos.startDateLabel":"開始日期","todos.endDateLabel":"結束日期","todos.endDateHint":"留空表示不設結束日期","todos.save":"儲存代辦事項","todos.create":"建立代辦事項","todos.saving":"儲存中…","todos.editEyebrow":"代辦事項設定","todos.createEyebrow":"代辦事項設定","todos.createTitle":"新增代辦事項","todos.errorTitle":"請填寫代辦事項名稱。","todos.errorDays":"請至少選擇一個重複星期。","todos.errorStart":"請選擇有效的開始日期。","todos.errorEnd":"結束日期必須有效且不早於開始日期。","todos.errorInterval":"重複間隔必須是 1 到 365 的整數。","todos.error":"儲存失敗：{message}","day.prev":"前一天","day.next":"後一天","day.allDay":"全天","day.noAllDay":"沒有全天行程","calendar.todoItems":"項代辦事項","todos.categoryNew":"新增分類","todos.categoryPlaceholder":"輸入新分類名稱","todos.repeatWeekday":"每個工作日","todos.everyWeekday":"每個工作日","todos.intervalWeekdayHint":"每個工作日重複（不套用間隔）","dialog.actionsAria":"案件操作","dialog.actionComplete":"完成","dialog.actionCompleting":"完成中…","dialog.actionCompleted":"已完成","dialog.actionNext":"新增下一步","dialog.actionClose":"結案","dialog.stepCompletedNote":"本次活動已完成。尚未安排下一步；可以選擇「輸入下一步」或「結案」。","dialog.completeError":"完成失敗：{message}","notice.stepCompleted":"本次活動已完成","case.noNext":"尚未安排下一步","case.completed":"本次活動已完成","dialog.actionEdit":"修改","dialog.editTitle":"修改本次活動","dialog.editHint":"修改行事曆上這次活動的內容；儲存後會更新這一次的行程。","dialog.editSave":"儲存修改","dialog.addTitle":"新增下一步","dialog.addHint":"為這個案件再新增一個預計事項或進度，不會修改目前的活動。","dialog.addSave":"新增下一步","case.completedAria":"已完成","case.closedStatus":"已結案","case.overdueStatus":"已過期","dialog.eventSummaryAria":"本次行程","dialog.eventNoteLabel":"本次進度備忘","dialog.eventNoNote":"尚未記錄本次進度","dialog.actionUncomplete":"設為未完成","dialog.confirmComplete":"確認完成","dialog.confirmCompleteText":"確定將這次行程標記為已完成？","dialog.historyShowMore":"展開其餘 {n} 筆","dialog.historyCollapse":"收合","dialog.uncompleteError":"切換失敗：{message}","dialog.historyTopicLabel":"主題","dialog.historyNoteLabel":"備忘內容","dialog.historyTitleRequired":"請填寫主題。","cases.titleLabel":"標題","cases.titlePlaceholder":"輸入這次案件的標題","cases.eventNoteLabel":"這次行程的敘述（選填）","dialog.hourLabel":"時","dialog.minuteLabel":"分","dialog.editHistoryTitle":"修改這筆進度紀錄","dialog.editHistoryHint":"修改時間軸上這筆紀錄的內容；儲存後直接覆寫原本這一筆。","todos.repeatToggle":"重複","todos.repeatCountLabel":"重複次數","todos.repeatCountPlaceholder":"留空表示不限","todos.repeatCountHint":"重複幾次（選填，留空表示持續重複）","todos.noRepeat":"單次，不重複","todos.repeatTimes":"共 {n} 次","todos.errorRepeatCount":"重複次數必須是 1 到 999 的整數（留空表示不限）。","todos.repeatMonthly":"每月","todos.repeatYearly":"每年","todos.intervalMonthlyHint":"每隔幾個月重複（1 = 每個月）","todos.intervalYearlyHint":"每隔幾年重複（1 = 每年）","todos.everyMonth":"每個月","todos.everyMonths":"每 {n} 個月","todos.everyYear":"每年","todos.everyNYears":"每 {n} 年","setup.eyebrow":"首次設定","setup.title":"先選一個資料夾，開始你的壽險工作台。","setup.lead":"這個 Vault 是你自己的 Obsidian 資料夾，案件、客戶、例行代辦與每日行程都會存放在這裡。","setup.start":"選擇資料夾並建立 Vault","setup.foot":"路徑只會儲存在這台電腦，之後不必再選一次。","setup.step1Title":"選擇位置","setup.step1Text":"挑一個新的或空的資料夾","setup.step2Title":"建立 Vault","setup.step2Text":"自動建立案件、客戶、例行與每日資料夾","setup.step3Title":"空白開始","setup.step3Text":"不預載示範資料，第一眼就是乾淨的工作台","setup.visualTitle":"我的壽險 Vault","setup.visualCaption":"建立後的空白工作台","setup.pickerEyebrow":"選擇 Vault 資料夾","setup.pickerTitle":"這個 Vault 要放在哪裡？","setup.pickerLead":"請選擇新的或空的資料夾，我們會在這裡建立 Obsidian Vault 的資料夾結構。","setup.pathLabel":"資料夾路徑","setup.pathPlaceholder":"C:\\Users\\你的名字\\壽險行事曆Vault","setup.browse":"瀏覽資料夾","setup.browsing":"開啟選擇視窗…","setup.cancel":"返回","setup.create":"建立 Vault 並開始","setup.creating":"正在建立 Vault…","setup.pathRequired":"請先選擇或輸入資料夾路徑。","setup.note":"會建立 .obsidian、案件、客戶、例行、每日與範本資料夾；不會放入任何範例案件。","setup.treeCase":"案件","setup.treeCustomer":"客戶","setup.treeRoutine":"例行","setup.treeDaily":"每日","setup.blankBadge":"空白","setup.previewPath":"建立位置","setup.previewPathEmpty":"尚未選擇資料夾","setup.errorNotEmpty":"這個資料夾不是空的，請選擇新的或空的資料夾。","setup.errorPathInvalid":"這個路徑不是資料夾，請重新選擇。","setup.errorPicker":"無法開啟資料夾選擇視窗，請直接輸入完整路徑。","setup.errorGeneric":"無法建立 Vault，請再試一次。","dialog.back":"返回","search.clear":"清除搜尋","cases.searchPlaceholder":"搜尋姓名或案件標題","customers.searchPlaceholder":"搜尋客戶姓名","todos.searchPlaceholder":"搜尋代辦事項標題","cases.searchEmpty":"找不到符合「{query}」的案件。","customers.searchEmpty":"找不到符合「{query}」的客戶。","todos.searchEmpty":"找不到符合「{query}」的代辦事項。","picker.addEvent":"新增行程","picker.title":"選擇要新增行程的案件","picker.hint":"選擇案件後，會直接開啟該案件的新增行程表單。"};
    const EN = {"locale":"en-US","nav":"Life vault","eyebrow":"Life insurance · daily workspace","title":"Life vault","subtitle":"Keep cases, customers and daily routines together on one calendar.","demo":"Obsidian Vault","todayChip":"Today","refresh":"Refresh","refreshing":"Refreshing…","stats.open":"Open cases","stats.openNote":"{total} cases · {closed} closed","stats.overdue":"Overdue","stats.overdueNote":"{n} need attention first","stats.overdueNone":"No overdue cases right now","stats.today":"Today’s to-dos","stats.todayUnit":"left","stats.todayNote":"{total} today · {done} done","stats.todayNone":"No routines scheduled for today","stats.next":"Nearest deadline","stats.nextNote":"{customer} · {next}","stats.nextNone":"No upcoming deadline","stats.viewTodo":"View today’s to-dos","calendar.title":"Month calendar","calendar.subtitle":"Full-month calendar and today’s routines","calendar.progress":"{done}/{total} done","calendar.noTasks":"No to-dos","calendar.more":"+{n} more","calendar.empty":"Nothing to show for this month.","legend.overdue":"Overdue","legend.today":"Today","legend.upcoming":"Upcoming","cases.title":"Cases","cases.empty":"No cases yet.","cases.subtitle":"{open} open · {closed} closed · Ordered by Base status; open a case for its full history","case.next":"Next step","case.view":"View history","case.closedShort":"Closed — no next step","case.closedOn":"Closed on {date}","case.overdue":"{n} days overdue","case.today":"Due today","case.upcoming":"Due in {n} days","todo.eyebrow":"Today’s to-do list","todo.titleToday":"Today’s to-dos","todo.titleOther":"Routines for {date}","todo.doneOf":"{done} / {total} done","todo.routine":"Routine","todo.empty":"No routines scheduled for today","todo.emptyHint":"No routines today. Enjoy the break.","todo.allDone":"All routines for this day are done. Nice work.","todo.hint":"Click to complete. Routine tasks write a per-day override note and update the master's skipDates; unchecking may remove that override.","dialog.eyebrow":"Case record","dialog.close":"Close case window","dialog.nextTitle":"Next important date","dialog.nextHint":"Choose the next action and the day you want to be reminded. Saving updates the case note and the calendar.","dialog.nextLabel":"Next step","dialog.nextPlaceholder":"e.g. Follow up on the signed application","dialog.dateLabel":"Date","dialog.noteLabel":"Progress note (optional)","dialog.notePlaceholder":"What just happened, what the client said, or anything to remember","dialog.save":"Save next step","dialog.saving":"Saving…","dialog.saved":"Saved — the calendar is updated","dialog.errorRequired":"Enter a next step and a date.","dialog.errorDate":"Choose a valid date.","dialog.error":"Could not save: {message}","dialog.closedTitle":"This case is closed","dialog.closedText":"This case is complete and has no next date. Its history stays below.","dialog.historyTitle":"Progress history","dialog.historyCount":"{n} entries","dialog.historyEmpty":"No progress entries yet.","dialog.detailsTitle":"Case details","dialog.source":"Stored as Markdown notes in the Obsidian vault; saving writes back to the original files.","dialog.viewCalendar":"View calendar","dialog.savedOffCalendar":"Saved — this date is outside the displayed month","dialog.noCalendarDate":"This date is outside the displayed month. Saving updates the case and nearest deadline, but no event appears in the current month.","dialog.requiredAria":"required","notice.taskFailed":"Could not update the to-do: {message}","notice.refreshFailed":"Could not refresh: {message}","notice.refreshed":"Refreshed","notice.dismiss":"Dismiss notification","loading.title":"Getting your workspace ready…","loading.hint":"Loading cases, to-dos and the calendar","error.title":"Could not load the workspace","error.hint":"Check that the DSH plugin is still running, then try again.","error.retry":"Try again","footer.source":"Source: {vault} · Cases and routines follow the Obsidian notes","footer.local":"Month calendar and routines sync back to Markdown","page.calendar":"Calendar","page.cases":"Cases","page.customers":"Customers","page.navAria":"Workbench pages","calendar.monthPrev":"Previous month","calendar.monthNext":"Next month","calendar.thisMonth":"This month","calendar.routinesShort":"{done}/{total} routines","calendar.monthLoading":"Loading…","calendar.daysCount":"{count} days","dialog.cancel":"Cancel","dialog.customerTitle":"Customer","dialog.noCustomer":"No customer note for this case","case.viewCustomer":"View customer","cases.add":"New case","cases.createTitle":"New case","cases.createEyebrow":"Case record","cases.customerLabel":"Customer","cases.typeLabel":"Type","cases.categoryLabel":"Product / plan","cases.categoryPlaceholder":"e.g. Cancer insurance","cases.statusLabel":"Status","cases.create":"Create case","cases.creating":"Creating…","cases.errorRequired":"Enter customer, title, next step and date.","cases.error":"Could not create: {message}","cases.noCustomers":"Add a customer on the Customers page first.","customers.title":"Customers","customers.subtitle":"{count} customers · cases link to customers by name","customers.add":"New customer","customers.empty":"No customers yet.","customers.view":"View customer","customers.casesCount":"{n} cases","customers.noCases":"No cases yet","customers.noOpenCases":"No open cases","customers.noContact":"No contact info","customers.createEyebrow":"Customer record","customers.editEyebrow":"Customer record","customers.createTitle":"New customer","customers.nameLabel":"Name","customers.statusLabel":"Status","customers.phoneLabel":"Phone","customers.emailLabel":"Email","customers.notesLabel":"Notes","customers.notesPlaceholder":"Preferences, family, or things to remember","customers.save":"Save customer","customers.create":"Create customer","customers.saving":"Saving…","customers.errorRequired":"Enter a customer name.","customers.error":"Could not save: {message}","customers.linkedTitle":"Linked cases","customers.linkedEmpty":"No cases linked to this customer yet.","notice.monthFailed":"Could not load month: {message}","dialog.closeCase":"Close case","dialog.closeCaseTitle":"Mark this case as closed","dialog.closeCaseHint":"Closing sets the status to closed, sets the next step to —, removes due, and hides the case from the calendar. History stays available.","dialog.closeNoteLabel":"Closing note (optional)","dialog.closeNotePlaceholder":"e.g. Claim paid; customer confirmed receipt","dialog.closeCaseCancel":"Not yet","dialog.closeCaseConfirm":"Confirm close","dialog.closing":"Closing…","dialog.closeCaseError":"Could not close: {message}","notice.caseClosed":"Case closed","dialog.allDay":"All day","dialog.startTime":"Start time","dialog.endTime":"End time","dialog.errorTime":"End time must be later than start time.","dialog.reopenCase":"Reopen case","dialog.reopenCaseTitle":"Reopen this case","dialog.reopenCaseHint":"The case becomes active again and returns to today’s calendar.","dialog.reopenCaseConfirmHint":"Reopening sets the first open status, the next step to “Reopen case”, and due to today.","dialog.reopenCaseConfirm":"Confirm reopen","dialog.reopening":"Reopening…","dialog.reopenError":"Could not reopen: {message}","notice.caseReopened":"Case reopened","day.eyebrow":"Day agenda","day.tasksTitle":"To-dos","day.casesTitle":"Due cases","day.noTasks":"No to-dos for this day.","day.noCases":"No cases due on this day.","day.notToday":"This is not today; toggling still writes the routine completion for that date.","page.todos":"To-dos","todos.title":"To-dos","todos.subtitle":"{count} to-dos · grouped by category","todos.add":"New to-do","todos.empty":"No to-dos yet.","todos.everyDay":"Every day","todos.everyDays":"Every {n} days","todos.weeklyOn":"Every week on {days}","todos.everyNWeeks":"every {n} weeks","todos.allDay":"All day","todos.fromDate":"From {date}","todos.dateRange":"{start} – {end}","todos.nameLabel":"Name","todos.categoryLabel":"Category","todos.repeatLabel":"Repeat","todos.repeatDaily":"Daily","todos.repeatWeekly":"Weekly on selected days","todos.intervalLabel":"Repeat interval","todos.intervalDailyHint":"Every N days (1 = daily)","todos.intervalWeeklyHint":"Every N weeks (1 = weekly)","todos.weekdaysLabel":"Repeat on","todos.startDateLabel":"Start date","todos.endDateLabel":"End date","todos.endDateHint":"Leave empty for no end date","todos.save":"Save to-do","todos.create":"Create to-do","todos.saving":"Saving…","todos.editEyebrow":"To-do settings","todos.createEyebrow":"To-do settings","todos.createTitle":"New to-do","todos.errorTitle":"Enter a to-do name.","todos.errorDays":"Select at least one weekday.","todos.errorStart":"Choose a valid start date.","todos.errorEnd":"End date must be valid and not earlier than start date.","todos.errorInterval":"Repeat interval must be a whole number from 1 to 365.","todos.error":"Could not save: {message}","day.prev":"Previous day","day.next":"Next day","day.allDay":"All day","day.noAllDay":"No all-day events","calendar.todoItems":"to-dos","todos.categoryNew":"New category","todos.categoryPlaceholder":"Enter a new category name","todos.repeatWeekday":"Every weekday","todos.everyWeekday":"Every weekday","todos.intervalWeekdayHint":"Repeats every weekday (interval not applied)","dialog.actionsAria":"Case actions","dialog.actionComplete":"Complete","dialog.actionCompleting":"Completing…","dialog.actionCompleted":"Completed","dialog.actionNext":"Add next step","dialog.actionClose":"Close case","dialog.stepCompletedNote":"This activity is complete. No next step is scheduled; choose “Enter next step” or “Close case”.","dialog.completeError":"Could not complete: {message}","notice.stepCompleted":"Activity completed","case.noNext":"No next step scheduled","case.completed":"Activity completed","dialog.actionEdit":"Edit","dialog.editTitle":"Edit this activity","dialog.editHint":"Update the content of this calendar occurrence; saving updates this event only.","dialog.editSave":"Save changes","dialog.addTitle":"Add next step","dialog.addHint":"Add another planned item or progress note to this case without changing the current activity.","dialog.addSave":"Add next step","case.completedAria":"Completed","case.closedStatus":"Closed","case.overdueStatus":"Overdue","dialog.eventSummaryAria":"This activity","dialog.eventNoteLabel":"Progress notes","dialog.eventNoNote":"No progress notes yet","dialog.actionUncomplete":"Mark incomplete","dialog.confirmComplete":"Confirm complete","dialog.confirmCompleteText":"Mark this activity as complete?","dialog.historyShowMore":"Show {n} more entries","dialog.historyCollapse":"Collapse","dialog.uncompleteError":"Could not toggle completion: {message}","dialog.historyTopicLabel":"Title","dialog.historyNoteLabel":"Notes","dialog.historyTitleRequired":"Enter a title.","cases.titleLabel":"Title","cases.titlePlaceholder":"Enter a title for this case","cases.eventNoteLabel":"Activity notes (optional)","dialog.hourLabel":"Hour","dialog.minuteLabel":"Minute","dialog.editHistoryTitle":"Edit this progress record","dialog.editHistoryHint":"Edit this timeline record; saving overwrites this entry in place.","todos.repeatToggle":"Repeat","todos.repeatCountLabel":"Repeat count","todos.repeatCountPlaceholder":"Leave empty for unlimited","todos.repeatCountHint":"How many times to repeat (optional; leave empty for unlimited)","todos.noRepeat":"One time only","todos.repeatTimes":"{n} times total","todos.errorRepeatCount":"Repeat count must be a whole number from 1 to 999 (leave empty for unlimited).","todos.repeatMonthly":"Monthly","todos.repeatYearly":"Yearly","todos.intervalMonthlyHint":"Repeat every N months (1 = monthly)","todos.intervalYearlyHint":"Repeat every N years (1 = yearly)","todos.everyMonth":"Every month","todos.everyMonths":"Every {n} months","todos.everyYear":"Every year","todos.everyNYears":"Every {n} years","setup.eyebrow":"First-time setup","setup.title":"Pick a folder to start your insurance workbench.","setup.lead":"This Vault is your own Obsidian folder for cases, customers, routines and daily schedules.","setup.start":"Choose a folder and create Vault","setup.foot":"The path stays on this computer; you only choose it once.","setup.step1Title":"Choose a location","setup.step1Text":"Pick a new or empty folder","setup.step2Title":"Create the Vault","setup.step2Text":"Cases, customers, routines and daily folders are created automatically","setup.step3Title":"Start blank","setup.step3Text":"No sample data, so your first view is a clean workbench","setup.visualTitle":"My insurance Vault","setup.visualCaption":"Blank workbench after setup","setup.pickerEyebrow":"Choose Vault folder","setup.pickerTitle":"Where should this Vault live?","setup.pickerLead":"Choose a new or empty folder. We will create the Obsidian Vault folder structure there.","setup.pathLabel":"Folder path","setup.pathPlaceholder":"C:\\Users\\YourName\\InsuranceVault","setup.browse":"Browse folders","setup.browsing":"Opening folder picker…","setup.cancel":"Back","setup.create":"Create Vault and start","setup.creating":"Creating Vault…","setup.pathRequired":"Choose or type a folder path first.","setup.note":"Creates .obsidian, cases, customers, routines, daily and template folders; no sample cases are added.","setup.treeCase":"Cases","setup.treeCustomer":"Customers","setup.treeRoutine":"Routines","setup.treeDaily":"Daily","setup.blankBadge":"Blank","setup.previewPath":"Location","setup.previewPathEmpty":"No folder selected yet","setup.errorNotEmpty":"This folder is not empty. Choose a new or empty folder.","setup.errorPathInvalid":"This path is not a folder. Choose another location.","setup.errorPicker":"Could not open the folder picker. Type the full path instead.","setup.errorGeneric":"Could not create the Vault. Please try again.","dialog.back":"Back","search.clear":"Clear search","cases.searchPlaceholder":"Search name or case title","customers.searchPlaceholder":"Search customer name","todos.searchPlaceholder":"Search todo title","cases.searchEmpty":"No cases match “{query}”.","customers.searchEmpty":"No customers match “{query}”.","todos.searchEmpty":"No todos match “{query}”.","picker.addEvent":"Add event","picker.title":"Choose a case to add an event","picker.hint":"Selecting a case opens its add-event form."};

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
      arrowUpRight: [['path', { d: 'M7 17L17 7M9 7h8v8' }]],
      plus: [['path', { d: 'M12 5v14M5 12h14' }]],
      user: [
        ['circle', { cx: 12, cy: 8, r: 4 }],
        ['path', { d: 'M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5' }],
      ],
      folder: [
        ['path', { d: 'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }],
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
.lv-event.is-done { border: 1px solid var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); color: var(--dsw-alias-label-primary); }
.lv-event.is-done .lv-event-mark { color: var(--dsw-alias-state-success-primary); }
.lv-case.is-today { border-color: var(--dsw-alias-border-l2); }
.lv-case.is-closed { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.lv-case.is-closed:hover { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 11%, var(--dsw-alias-bg-layer-1)); }
.lv-case.is-overdue { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.lv-case.is-overdue:hover { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, var(--dsw-alias-bg-layer-1)); }
.lv-case.is-closed .lv-status.is-closed, .lv-status.is-closed { border-color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); }
.lv-status.is-overdue { border-color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); color: var(--dsw-alias-state-error-primary); }
.lv-event-card { display: flex; flex-direction: column; gap: 10px; margin: 0 0 14px; padding: 14px 15px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-base); }
.lv-event-card.is-completed { border-color: var(--dsw-alias-state-success-primary); box-shadow: inset 0 0 0 1px var(--dsw-alias-state-success-primary); }
.lv-event-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.lv-event-card-eyebrow { display: flex; align-items: center; gap: 5px; margin: 0 0 5px; color: var(--dsw-alias-label-tertiary); font-size: 11px; font-weight: 650; letter-spacing: .04em; }
.lv-event-card-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 16px; font-weight: 650; line-height: 1.45; overflow-wrap: anywhere; }
.lv-event-card-meta { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.lv-event-card-done { display: inline-flex; align-items: center; gap: 4px; flex: none; color: var(--dsw-alias-state-success-primary); font-size: 11px; font-weight: 650; }
.lv-event-card-note { padding-top: 10px; border-top: 1px solid var(--dsw-alias-border-l2); }
.lv-event-card-note-label { margin: 0 0 6px; color: var(--dsw-alias-label-tertiary); font-size: 11px; font-weight: 650; letter-spacing: .04em; }
.lv-event-card-note-list { margin: 0; padding-left: 18px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.65; }
.lv-event-card-note-list li + li { margin-top: 3px; }
.lv-event-card-note-empty { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.5; }
.lv-history-events { display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; }
.lv-history-event { display: flex; flex-direction: column; gap: 8px; padding: 12px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-base); transition: border-color .14s ease, box-shadow .14s ease; }
.lv-history-event:hover, .lv-history-event:focus-within { border-color: var(--dsw-alias-border-l3); box-shadow: 0 4px 14px color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); }
.lv-history-event.is-selected { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-bg-base)); }
.lv-history-event.is-completed { border-color: var(--dsw-alias-state-success-primary); box-shadow: inset 0 0 0 1px var(--dsw-alias-state-success-primary); }
.lv-history-event-head { display: flex; align-items: flex-start; gap: 9px; }
.lv-history-event-status { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 20px; height: 20px; margin-top: 1px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 50%; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-state-success-primary); }
.lv-history-event.is-completed .lv-history-event-status { border-color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.lv-history-event-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-border-l3); }
.lv-history-event-titles { flex: 1; min-width: 0; }
.lv-history-event-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 650; line-height: 1.5; overflow-wrap: anywhere; }
.lv-history-event-meta { margin: 3px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.45; }
.lv-history-event-actions { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 6px; flex: none; opacity: 0; pointer-events: none; transition: opacity .14s ease; }
.lv-history-event:hover .lv-history-event-actions, .lv-history-event:focus-within .lv-history-event-actions { opacity: 1; pointer-events: auto; }
@media (hover: none) { .lv-history-event-actions { opacity: 1; pointer-events: auto; } }
.lv-history-action-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 28px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.lv-history-action-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lv-history-action-btn:disabled { opacity: .55; cursor: default; }
.lv-history-action-btn--done { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, var(--dsw-alias-border-l2)); color: var(--dsw-alias-state-success-primary); }
.lv-history-action-btn--undo { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l2)); color: var(--dsw-alias-state-warn-label); }
.lv-history-confirm-text { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.4; }
.lv-history-confirm-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 28px; padding: 0 10px; border: 1px solid var(--dsw-alias-state-success-primary); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); font-size: 11.5px; font-weight: 650; cursor: pointer; white-space: nowrap; }
.lv-history-confirm-btn:disabled { opacity: .55; cursor: default; }
.lv-history-event-notes { margin: 0; padding: 8px 0 0 29px; border-top: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.65; }
.lv-history-event-notes li + li { margin-top: 3px; }
.lv-btn-small { min-height: 28px; padding: 0 9px; font-size: 11.5px; }
.lv-history-toggle { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; margin-top: 10px; padding: 7px 10px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 9px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 550; cursor: pointer; }
.lv-history-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lv-history-toggle-icon { transition: transform .14s ease; transform: rotate(90deg); }
.lv-history-toggle.is-expanded .lv-history-toggle-icon { transform: rotate(-90deg); }
.lv-history-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.lv-history-main-head { flex: 1; min-width: 0; }
.lv-history-event-item:hover .lv-history-event-actions, .lv-history-event-item:focus-within .lv-history-event-actions { opacity: 1; pointer-events: auto; }
.lv-history-item:hover .lv-history-event-actions, .lv-history-item:focus-within .lv-history-event-actions { opacity: 1; pointer-events: auto; }
.lv-history-done-check { display: inline-block; vertical-align: -2px; margin-right: 5px; color: var(--dsw-alias-state-success-primary); }
.lv-history-item .lv-history-main::before, .lv-history-item:first-child .lv-history-main::before { background: var(--dsw-alias-label-tertiary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base); }
.lv-history-item.is-completed .lv-history-main::before, .lv-history-item.is-completed:first-child .lv-history-main::before { background: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px var(--dsw-alias-bg-base), 0 0 0 5px color-mix(in srgb, var(--dsw-alias-state-business-primary) 25%, transparent); }
.lv-history-inline-form { display: flex; flex-direction: column; gap: 14px; }
.lv-history-inline-actions { display: flex; justify-content: flex-end; gap: 6px; }
.lv-history-item .lv-next-card { margin: 0; padding: 12px; }
.lv-history-item .lv-next-card .lv-next-head { margin-bottom: 8px; }
.lv-history-event-item.is-editing .lv-history-main { padding-bottom: 10px; }
.lv-time-pair { display: flex; align-items: center; gap: 4px; min-width: 0; }
.lv-time-select { flex: 1; min-width: 0; padding-left: 8px; padding-right: 22px; }
.lv-time-colon { color: var(--dsw-alias-label-tertiary); font-weight: 600; }
.lv-repeat-check { margin-top: 2px; }
.lv-sec-actions { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; justify-content: flex-end; min-width: 0; }
.lv-case-picker .lv-dialog-body { padding-top: 16px; }
.lv-picker-search { margin-bottom: 12px; }
.lv-picker-search .lv-search-field { width: 100%; flex: 1 1 auto; max-width: none; }
.lv-picker-hint { margin: 0 0 12px; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }
.lv-case-picker .lv-case-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.lv-sec-actions > .lv-btn-secondary { flex: none; }
.lv-search-field { position: relative; display: flex; align-items: center; flex: 0 1 255px; width: 255px; min-width: 0; max-width: 100%; }
.lv-search-icon { position: absolute; left: 11px; z-index: 1; display: flex; align-items: center; color: var(--dsw-alias-label-tertiary); opacity: .55; pointer-events: none; }
.lv-search-input { width: 100%; height: 34px; padding: 0 30px 0 32px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.3; transition: border-color .14s ease, box-shadow .14s ease; }
.lv-search-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.lv-search-input:focus { outline: none; border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent); }
.lv-search-clear { position: absolute; right: 6px; display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
.lv-search-clear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lv-todo-leaving { margin-top: 10px; }
.is-search-hit { animation: lv-search-hit .22s cubic-bezier(.22, .8, .3, 1) both; }
.lv-search-leaving { pointer-events: none; animation: lv-search-leave .18s ease-in forwards; }
@keyframes lv-search-hit { 0% { opacity: .55; } 100% { opacity: 1; } }
@keyframes lv-search-leave { 0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); } 100% { opacity: 0; transform: translate3d(-16px, 0, 0) scale(.98); } }
@media (max-width: 640px) { .lv-sec-actions { width: 100%; justify-content: flex-start; flex-wrap: nowrap; } .lv-search-field { flex: 1 1 auto; width: auto; min-width: 0; } }
.lv-day-overlay { z-index: 9000; }
.lv-overlay { z-index: 9200; }
.lv-day-modal { position: relative; }
.lv-day-fabs { position: absolute; right: 18px; bottom: 18px; z-index: 5; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.lv-day-fab { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 38px; padding: 0 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 34%, var(--dsw-alias-border-l2)); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; font-weight: 650; cursor: pointer; box-shadow: 0 10px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 15%, transparent); transition: background .14s ease, border-color .14s ease, transform .14s ease; }
.lv-day-fab svg { flex: none; color: var(--dsw-alias-state-business-primary); }
.lv-day-fab:hover { background: var(--lv-blue-soft); border-color: var(--dsw-alias-state-business-primary); transform: translateY(-1px); }
.lv-dialog-back { display: inline-flex; align-items: center; gap: 2px; margin: 16px 0 0 24px; padding: 5px 10px 5px 5px; border: 0; border-radius: 999px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12.5px; font-weight: 650; cursor: pointer; }
.lv-dialog-back:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.lv-dialog-back + .lv-dialog-head { padding-top: 12px; }
.lv-setup-page { min-height: 100%; display: grid; place-items: center; padding: 36px 24px; background: radial-gradient(circle at 12% 12%, color-mix(in srgb, var(--dsw-alias-state-business-primary) 13%, transparent), transparent 42%), radial-gradient(circle at 90% 86%, color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent), transparent 38%); }
.lv-setup-panel { width: min(960px, 100%); display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr); border: 1px solid var(--dsw-alias-border-l2); border-radius: 28px; overflow: hidden; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 24px 60px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent); }
.lv-setup-copy { display: flex; flex-direction: column; align-items: flex-start; padding: 38px 40px 34px; }
.lv-setup-brand { display: flex; align-items: center; gap: 9px; margin-bottom: 32px; }
.lv-setup-mark { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 12px; background: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-bg-layer-1); }
.lv-setup-brand-name { color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 650; letter-spacing: .02em; }
.lv-setup-eyebrow { margin: 0 0 10px; color: var(--dsw-alias-state-business-primary); font-size: 11px; font-weight: 700; letter-spacing: .16em; }
.lv-setup-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: clamp(28px, 3.4vw, 38px); font-weight: 700; line-height: 1.25; letter-spacing: -.035em; }
.lv-setup-lead { max-width: 44ch; margin: 14px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1.75; }
.lv-setup-steps { display: flex; flex-direction: column; gap: 12px; width: 100%; margin: 26px 0 28px; padding: 0; list-style: none; }
.lv-setup-step { display: flex; align-items: flex-start; gap: 10px; }
.lv-setup-step-num { display: grid; place-items: center; flex: none; width: 22px; height: 22px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 999px; color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 700; line-height: 1; }
.lv-setup-step strong { display: block; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 650; line-height: 1.5; }
.lv-setup-step div > span { display: block; margin-top: 1px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.55; }
.lv-setup-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 18px; border: 1px solid var(--dsw-alias-label-primary); border-radius: 12px; background: var(--dsw-alias-label-primary); color: var(--dsw-alias-bg-layer-1); font: inherit; font-size: 13.5px; font-weight: 650; cursor: pointer; transition: transform .15s ease, opacity .15s ease; }
.lv-setup-primary:hover { transform: translateY(-1px); opacity: .92; }
.lv-setup-foot { margin: 14px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }
.lv-setup-visual { position: relative; display: flex; align-items: center; justify-content: center; padding: 34px 28px; border-left: 1px solid var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, var(--dsw-alias-bg-base)); }
.lv-setup-visual::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(color-mix(in srgb, var(--dsw-alias-state-business-primary) 22%, transparent) 1px, transparent 1px); background-size: 16px 16px; opacity: .35; pointer-events: none; }
.lv-setup-vault-window { position: relative; width: 100%; max-width: 310px; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 18px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent); }
.lv-setup-vault-bar { display: flex; align-items: center; gap: 7px; padding: 12px 14px; border-bottom: 1px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 650; }
.lv-setup-vault-bar svg { color: var(--dsw-alias-state-business-primary); }
.lv-setup-vault-body { display: flex; flex-direction: column; gap: 3px; padding: 12px 10px; }
.lv-setup-vault-row { display: flex; align-items: center; gap: 8px; padding: 8px 9px; border-radius: 10px; color: var(--dsw-alias-label-primary); font-size: 12px; }
.lv-setup-vault-row svg { flex: none; color: var(--dsw-alias-label-tertiary); }
.lv-setup-vault-row strong { flex: 1; font-weight: 550; }
.lv-setup-vault-count { min-width: 24px; padding: 2px 6px; border-radius: 999px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 650; text-align: center; }
.lv-setup-vault-caption { display: flex; align-items: center; gap: 6px; padding: 10px 14px; border-top: 1px solid var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 6%, transparent); color: var(--dsw-alias-label-tertiary); font-size: 10.5px; }
.lv-setup-blank-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.lv-setup-overlay { align-items: center; justify-content: center; }
.lv-setup-dialog { width: min(600px, calc(100vw - 32px)); max-height: calc(100vh - 40px); overflow: auto; padding: 26px 26px 22px; }
.lv-setup-dialog-lead { margin: 8px 0 18px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.65; }
.lv-setup-path-row { display: flex; align-items: stretch; gap: 8px; }
.lv-setup-path-input { flex: 1; min-width: 0; }
.lv-setup-browse { flex: none; min-height: 38px; white-space: nowrap; }
.lv-setup-target { margin-top: 14px; padding: 11px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-base); }
.lv-setup-target-label { display: block; margin-bottom: 3px; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; font-weight: 650; letter-spacing: .04em; }
.lv-setup-target-path { display: block; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.lv-setup-note { display: flex; align-items: flex-start; gap: 7px; margin: 14px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 11.5px; line-height: 1.6; }
.lv-setup-note svg { flex: none; margin-top: 2px; }
.lv-setup-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }
@media (max-width: 760px) {
  .lv-setup-page { padding: 20px 14px; }
  .lv-setup-panel { grid-template-columns: 1fr; border-radius: 22px; }
  .lv-setup-copy { padding: 28px 24px; }
  .lv-setup-brand { margin-bottom: 24px; }
  .lv-setup-visual { display: none; }
  .lv-setup-path-row { flex-direction: column; }
  .lv-setup-dialog-actions { flex-wrap: wrap; }
}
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
    function TimeSelect({ value, onChange, label, t }) {
      const normalized = timeSelectValue(value);
      const parts = normalized.split(':');
      const hourValue = HOUR_OPTIONS.includes(parts[0]) ? parts[0] : '09';
      const minuteValue = MINUTE_OPTIONS.includes(parts[1]) ? parts[1] : '00';
      return h('div', { className: 'lv-time-pair' },
        h('select', {
          className: 'lv-input lv-time-select', value: hourValue,
          'aria-label': label + ' ' + t('dialog.hourLabel'),
          onChange: (event) => onChange(event.target.value + ':' + minuteValue),
        }, HOUR_OPTIONS.map(option => h('option', { key: option, value: option }, option))),
        h('span', { className: 'lv-time-colon', 'aria-hidden': 'true' }, ':'),
        h('select', {
          className: 'lv-input lv-time-select', value: minuteValue,
          'aria-label': label + ' ' + t('dialog.minuteLabel'),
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
        return found ? found.label : code;
      }).join(lang.indexOf('zh') === 0 ? '、' : ', ');
      const base = fill(t('todos.weeklyOn'), { days });
      const text = interval > 1 ? base + ' · ' + fill(t('todos.everyNWeeks'), { n: interval }) : base;
      return withCount(text);
    }
    function routineTimeLabel(routine, t) {
      if (routine.allDay) return t('todos.allDay');
      return (routine.startTime || '--:--') + '–' + (routine.endTime || '--:--');
    }
    function routineDateRangeText(routine, t) {
      const start = routine.startRecur ? shortDate(routine.startRecur, t('locale')) : '—';
      if (routine.repeat === false) return start;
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
      return { name: raw || item.customer || '—', sub: item.type || '' };
    }
    function customerName(item) {
      return item.customer || splitTitle(item).name || '—';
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
    async function readReply(response) {
      const body = await readApi(response);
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
    async function postRaw(payload) {
      const response = await fetch(API, {
        method: 'POST', cache: 'no-store',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return readApi(response);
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

    function normalizeSearchText(value) {
      return String(value || '').normalize('NFKC').toLowerCase().trim();
    }
    function searchMatches(query, values) {
      const needle = normalizeSearchText(query);
      if (!needle) return true;
      return values.some(value => normalizeSearchText(value).includes(needle));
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
        if (!root) return;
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
      return h('div', { className: 'lv-search-field' },
        h('span', { className: 'lv-search-icon', 'aria-hidden': 'true' }, h(Icon, { name: 'search', size: 14 })),
        h('input', {
          type: 'text', className: 'lv-search-input', value,
          placeholder, 'aria-label': placeholder, autoComplete: 'off', spellCheck: false,
          onChange: (event) => onChange(event.target.value),
        }),
        value ? h('button', {
          type: 'button', className: 'lv-search-clear', 'aria-label': clearLabel,
          onClick: () => onChange(''),
        }, h(Icon, { name: 'close', size: 12 })) : null);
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
      const dueEvents = caseEventsForDate(cases, day.date);
      const shown = dueEvents.slice(0, 2);
      const rest = dueEvents.length - shown.length;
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
          shown.map(entry => {
            const item = entry.item;
            const caseEvent = entry.event;
            const tone = entry.completed ? 'done' : toneFromDue(caseEvent.due, today);
            const timePrefix = caseEvent.allDay === false && caseEvent.startTime ? caseEvent.startTime + ' ' : '';
            const nextLabel = caseEvent.next || '';
            return h('button', {
              key: entry.key, type: 'button', className: 'lv-event is-' + tone + (entry.completed ? ' is-done' : ''),
              title: timePrefix + nextLabel,
              'aria-label': timePrefix + customerName(item) + ' · ' + nextLabel,
              onClick: (event) => { event.stopPropagation(); onOpenCase(item.id, caseEvent.id); },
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
            title: customerName(dueEvents[2].item) + ' · ' + (dueEvents[2].event.next || ''),
            'aria-label': fill(t('calendar.more'), { n: rest }) + ' · ' + customerName(dueEvents[2].item),
            onClick: (event) => { event.stopPropagation(); onOpenCase(dueEvents[2].item.id, dueEvents[2].event.id); },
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

    function DayDialog({ day, today, cases, t, lang, busyTaskId, onToggleTask, onOpenCase, onClose, onNavigateDay, onCreateCase, onCreateEvent, onCreateRoutine }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      if (!day) return null;
      const tasks = Array.isArray(day.tasks) ? day.tasks : [];
      const dueEvents = caseEventsForDate(cases, day.date);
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
      for (const entry of dueEvents) {
        const item = entry.item;
        const caseEvent = entry.event;
        const start = minutesFromTime(caseEvent.startTime);
        if (caseEvent.allDay === false && start !== null) {
          const endRaw = minutesFromTime(caseEvent.endTime);
          const end = endRaw !== null && endRaw > start ? endRaw : Math.min(24 * 60, start + 30);
          timed.push({ key: entry.key, kind: 'case', item, caseEvent, title: customerName(item), done: entry.completed, start, end, tone: entry.completed ? 'done' : toneFromDue(caseEvent.due, today) });
        } else {
          allDay.push({ key: entry.key, kind: 'case', item, caseEvent, title: customerName(item), done: entry.completed, tone: entry.completed ? 'done' : toneFromDue(caseEvent.due, today) });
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
        if (event.kind === 'case') { onClose(); onOpenCase(event.item.id, event.caseEvent && event.caseEvent.id); return; }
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
        const startLabel = (event.task && event.task.time) || (event.caseEvent && event.caseEvent.startTime) || '';
        const endLabel = (event.task && event.task.endTime) || (event.caseEvent && event.caseEvent.endTime) || '';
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
      const fabs = h('div', { className: 'lv-day-fabs' },
        h('button', { type: 'button', className: 'lv-day-fab', onClick: onCreateCase },
          h(Icon, { name: 'plus', size: 14 }), t('cases.add')),
        h('button', { type: 'button', className: 'lv-day-fab', onClick: onCreateEvent },
          h(Icon, { name: 'plus', size: 14 }), t('picker.addEvent')),
        h('button', { type: 'button', className: 'lv-day-fab', onClick: onCreateRoutine },
          h(Icon, { name: 'plus', size: 14 }), t('todos.add')));
      return h('div', { className: 'lv-day-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', {
          className: 'lv-day-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-day-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          header,
          allDayRow,
          h('div', { className: 'lv-day-scroll' }, grid),
          fabs));
    }

    function CalendarPage({ snapshot, t, lang, monthBusy, onPrevMonth, onNextMonth, onToday, onOpenCase, onOpenDay, busyTaskId, onToggleTask }) {
      return h('div', { className: 'lv-month-layout' },
        h(MonthCalendar, { snapshot, t, lang, monthBusy, onPrevMonth, onNextMonth, onToday, onOpenCase, onOpenDay }),
        h(TodoPanel, { day: snapshot.todayDay, today: snapshot.today, t, lang, busyTaskId, onToggleTask }));
    }

    function TodosSection({ routines, t, lang, today, onOpen, onCreate }) {
      const list = routines || [];
      const [query, setQuery] = useState('');
      const containerRef = useRef(null);
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const visible = searching ? list.filter(routine => searchMatches(query, [routine.title, routine.category])) : list;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(list, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(routine => !visibleIds.has(itemId(routine))) : [];
      const signature = normalizeSearchText(query) + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(containerRef, signature);

      const grouped = new Map();
      for (const routine of visible) {
        const category = routine.category || '未分類';
        if (!grouped.has(category)) grouped.set(category, []);
        grouped.get(category).push(routine);
      }
      const categories = Array.from(grouped.keys()).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'));
      const renderRoutineCard = (routine, extraClass, key) => h('button', {
        key, type: 'button', className: 'lv-routine-card' + (extraClass ? ' ' + extraClass : ''),
        'data-flip-id': routine.id, onClick: () => onOpen(routine.id),
        'aria-label': routine.title + ' · ' + routineTimeLabel(routine, t) + ' · ' + routineRepeatText(routine, t, lang),
      },
        h('span', { className: 'lv-routine-main' },
          h('span', { className: 'lv-routine-title', title: routine.title }, routine.title),
          h('span', { className: 'lv-routine-meta' }, routineTimeLabel(routine, t) + ' · ' + routineDateRangeText(routine, t))),
        h('span', { className: 'lv-routine-repeat' }, routineRepeatText(routine, t, lang), h(Icon, { name: 'chevronRight', size: 12 })));
      const hitClass = searching ? 'is-search-hit' : '';
      const groupNodes = categories.map(category => {
        const items = visible.filter(routine => (routine.category || '未分類') === category);
        return h('section', { key: category, className: 'lv-todo-category', 'aria-label': category },
          h('div', { className: 'lv-todo-category-head' },
            h('h3', { className: 'lv-todo-category-title' }, category),
            h('span', { className: 'lv-count-badge' }, items.length)),
          h('div', { className: 'lv-todo-routines' }, items.map(routine => renderRoutineCard(routine, hitClass, routine.id))));
      });
      const leavingNode = leaving.length
        ? h('div', { className: 'lv-todo-routines lv-todo-leaving' }, leaving.map(routine => renderRoutineCard(routine, 'lv-search-leaving', 'out-' + routine.id)))
        : null;
      const content = (visible.length || leaving.length)
        ? h('div', { className: 'lv-todo-search-wrap', ref: containerRef }, groupNodes, leavingNode)
        : h('div', { className: 'lv-empty-card' },
            searching ? fill(t('todos.searchEmpty'), { query: trimmed }) : t('todos.empty'));
      return h('section', { className: 'lv-todos-page', 'aria-labelledby': 'lv-todos-title' },
        h(SectionHead, {
          titleId: 'lv-todos-title', title: t('todos.title'),
          subtitle: fill(t('todos.subtitle'), { count: list.length }),
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('todos.searchPlaceholder'), clearLabel: t('search.clear') }),
            h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 14 }), t('todos.add'))),
        }),
        content);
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

    function RoutineDialog({ routine, categories, t, lang, today, onClose, onSave, onBack }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const editing = Boolean(routine);
      const initial = routine || {
        title: '', category: '',
        allDay: false, startTime: '09:00', endTime: '09:30',
        repeat: false, repeatCount: 0,
        fcrDaily: true, daysOfWeek: ['M', 'T', 'W', 'R', 'F'], repeatInterval: 1, startRecur: today, endRecur: '',
      };
      const existingCategories = Array.isArray(categories)
        ? Array.from(new Set(categories.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), 'zh-Hant'))
        : [];
      const initialCategory = initial.category || '';
      const initialTime = timeFieldsFrom({ allDay: false, startTime: initial.startTime, endTime: initial.endTime });
      const [title, setTitle] = useState(initial.title || '');
      const [category, setCategory] = useState(initialCategory);
      const [startTime, setStartTime] = useState(timeSelectValue(initialTime.startTime));
      const [endTime, setEndTime] = useState(timeSelectValue(initialTime.endTime));
      const initialDays = Array.isArray(initial.daysOfWeek) ? initial.daysOfWeek : [];
      const initialRepeatMode = initial.repeatMode && ['daily', 'weekday', 'weekly', 'monthly', 'yearly'].includes(initial.repeatMode)
        ? initial.repeatMode
        : (initial.dayOfMonth ? (initial.month ? 'yearly' : 'monthly')
          : (initial.fcrDaily === false
            ? (['M', 'T', 'W', 'R', 'F'].every(code => initialDays.includes(code)) && initialDays.length === 5 ? 'weekday' : 'weekly')
            : 'daily'));
      const [repeatMode, setRepeatMode] = useState(initialRepeatMode);
      const [daysOfWeek, setDaysOfWeek] = useState(Array.isArray(initial.daysOfWeek) && initial.daysOfWeek.length ? initial.daysOfWeek.slice() : ['M', 'T', 'W', 'R', 'F']);
      const [repeatInterval, setRepeatInterval] = useState(String(initial.repeatInterval || 1));
      const [repeat, setRepeat] = useState(initial.repeat !== false);
      const [repeatCount, setRepeatCount] = useState(initial.repeatCount ? String(initial.repeatCount) : '');
      const [startRecur, setStartRecur] = useState(initial.startRecur || today);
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
        if (endTime <= startTime) { setError(t('dialog.errorTime')); return; }
        if (repeat && repeatMode === 'weekly' && !daysOfWeek.length) { setError(t('todos.errorDays')); return; }
        if (!isValidDate(startRecur)) { setError(t('todos.errorStart')); return; }
        const interval = Number(repeatInterval);
        if (repeat && repeatMode !== 'weekday' && (!Number.isInteger(interval) || interval < 1 || interval > 365)) { setError(t('todos.errorInterval')); return; }
        const countText = repeat ? repeatCount.trim() : '';
        const countValue = countText === '' ? 0 : Number(countText);
        if (repeat && (!Number.isInteger(countValue) || countValue < 1 || countValue > 999)) { setError(t('todos.errorRepeatCount')); return; }
        setBusy(true);
        setError('');
        const payload = {
          id: editing ? routine.id : undefined,
          title: cleanTitle, category: cleanCategory, allDay: false,
          startTime, endTime, startRecur,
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
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.dateLabel')),
          h('input', { className: 'lv-input', type: 'date', value: startRecur, lang, onChange: (event) => setStartRecur(event.target.value) })),
        h('div', { className: 'lv-time-row' },
          h('div', { className: 'lv-time-selects' },
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
              h(TimeSelect, { value: startTime, onChange: setStartTime, label: t('dialog.startTime'), t })),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: setEndTime, label: t('dialog.endTime'), t })))),
        h('label', { className: 'lv-check-field lv-repeat-check' },
          h('input', { type: 'checkbox', checked: repeat, onChange: (event) => { setRepeat(event.target.checked); if (error) setError(''); } }),
          h('span', null, t('todos.repeatToggle'))),
        repeat ? h('div', { className: 'lv-form-row' },
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('todos.repeatLabel')),
            h('select', { className: 'lv-input', value: repeatMode, onChange: (event) => setRepeatMode(event.target.value) },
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
              onChange: (event) => setRepeatInterval(event.target.value),
            }),
            h('span', { className: 'lv-date-help' }, repeatMode === 'daily' ? t('todos.intervalDailyHint') : (repeatMode === 'weekday' ? t('todos.intervalWeekdayHint') : (repeatMode === 'weekly' ? t('todos.intervalWeeklyHint') : (repeatMode === 'monthly' ? t('todos.intervalMonthlyHint') : t('todos.intervalYearlyHint'))))))) : null,
        repeat && repeatMode === 'weekly' ? h('fieldset', { className: 'lv-weekday-picker' },
          h('legend', { className: 'lv-field-label' }, t('todos.weekdaysLabel')),
          h('div', { className: 'lv-weekday-options' }, weekdayOptions.map(item => h('label', { key: item.code, className: 'lv-weekday-option' },
            h('input', { type: 'checkbox', checked: daysOfWeek.includes(item.code), onChange: () => toggleDay(item.code) }),
            h('span', null, lang.indexOf('zh') === 0 ? item.shortZh : item.shortEn)))) ) : null,
        repeat ? h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('todos.repeatCountLabel')),
          h('input', {
            className: 'lv-input', type: 'number', min: 1, max: 999, step: 1,
            value: repeatCount, placeholder: t('todos.repeatCountPlaceholder'),
            onChange: (event) => setRepeatCount(event.target.value),
          }),
          h('span', { className: 'lv-date-help' }, t('todos.repeatCountHint'))) : null);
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
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: onBack },
            h(Icon, { name: 'chevronLeft', size: 14 }), t('dialog.back')) : null,
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'check', size: 13 }), editing ? t('todos.editEyebrow') : t('todos.createEyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-routine-dialog-title' }, editing ? routine.title : t('todos.createTitle'))),
          h('div', { className: 'lv-dialog-body' },
            form,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function CaseCard({ item, t, lang, today, onOpen, className }) {
      const tone = caseTone(item, today);
      const info = dueInfo(item, today, t, lang);
      const title = splitTitle(item);
      const closed = isClosed(item);
      const avatarKind = closed ? 'closed' : (item.type === '理賠' ? 'claim' : 'new');
      const letter = (item.customer || title.name || '?').trim().charAt(0);
      const closedRecord = item.history.find(record => record.date && String(record.title || '').includes('結案')) || item.history.find(record => record.date);
      const closedDate = closedRecord ? fill(t('case.closedOn'), { date: shortDate(closedRecord.date, lang) }) : t('case.closedShort');
      const statusLabel = item.status || '—';
      const badge = closed
        ? h('span', { className: 'lv-status is-closed' }, t('case.closedStatus'))
        : (tone === 'overdue' ? h('span', { className: 'lv-status is-overdue' }, t('case.overdueStatus')) : null);
      const goalText = caseGoalText(item, t);
      const aria = closed
        ? item.title + ' · ' + statusLabel + ' · ' + t('case.closedShort') + ' · ' + t('case.view')
        : item.title + ' · ' + statusLabel + ' · ' + t('case.next') + '：' + goalText + (item.due ? ' · ' + info.date + ' · ' + info.relative : '') + ' · ' + t('case.view');
      const dueIcon = tone === 'overdue' ? 'alert' : (closed ? 'check' : 'calendar');
      return h('button', {
        type: 'button', className: 'lv-case' + (tone === 'overdue' ? ' is-overdue' : '') + (tone === 'today' ? ' is-today' : '') + (closed ? ' is-closed' : '') + (className ? ' ' + className : ''),
        'data-flip-id': item.id,
        onClick: () => onOpen(item.id), 'aria-haspopup': 'dialog', 'aria-label': aria,
      },
        h('span', { className: 'lv-case-head' },
          h('span', { className: 'lv-avatar lv-avatar--' + avatarKind, 'aria-hidden': 'true' }, letter),
          h('span', { className: 'lv-case-titles' },
            h('span', { className: 'lv-case-name', title: title.name }, title.name),
            h('span', { className: 'lv-case-sub' }, title.sub)),
          badge),
        h('span', { className: 'lv-case-body' },
          h('span', { className: 'lv-case-label' }, t('case.next')),
          closed
            ? h('span', { className: 'lv-case-closed' }, t('case.closedShort'))
            : h('span', { className: 'lv-case-next' }, goalText)),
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
      const [query, setQuery] = useState('');
      const gridRef = useRef(null);
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const visible = searching ? ordered.filter(item => searchMatches(query, [item.title, item.customer])) : ordered;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(ordered, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(item => !visibleIds.has(itemId(item))) : [];
      const signature = normalizeSearchText(query) + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(gridRef, signature);
      const openCount = cases.filter(item => !isClosed(item)).length;
      const closedCount = cases.length - openCount;
      const hitClass = searching ? 'is-search-hit' : '';
      const listNode = (visible.length || leaving.length)
        ? h('div', { className: 'lv-case-grid' + (searching ? ' is-searching' : ''), ref: gridRef },
            visible.map(item => h(CaseCard, { key: item.id, item, t, lang, today, onOpen: onOpenCase, className: hitClass })),
            leaving.map(item => h(CaseCard, { key: 'out-' + item.id, item, t, lang, today, onOpen: onOpenCase, className: 'lv-search-leaving' })))
        : h('div', { className: 'lv-empty-card' },
            searching ? fill(t('cases.searchEmpty'), { query: trimmed }) : t('cases.empty'));
      return h('section', { className: 'lv-cases-page', 'aria-labelledby': 'lv-cases-title' },
        h(SectionHead, {
          titleId: 'lv-cases-title', title: t('cases.title'),
          subtitle: cases.length ? fill(t('cases.subtitle'), { open: openCount, closed: closedCount }) : '',
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('cases.searchPlaceholder'), clearLabel: t('search.clear') }),
            h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 14 }), t('cases.add'))),
        }),
        listNode);
    }

    function CustomerCard({ item, cases, t, lang, today, onOpen, className }) {
      const linked = casesForCustomer(cases, item);
      const next = nextOpenCase(linked);
      const statusLabel = item.status || '—';
      const contact = [item.phone, item.email].filter(Boolean).join(' · ') || t('customers.noContact');
      const aria = item.name + ' · ' + statusLabel + ' · ' + contact + ' · ' + fill(t('customers.casesCount'), { n: linked.length });
      return h('button', {
        type: 'button', className: 'lv-customer' + (className ? ' ' + className : ''), 'data-flip-id': item.id, onClick: () => onOpen(item.id),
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
      const [query, setQuery] = useState('');
      const gridRef = useRef(null);
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const visible = searching ? ordered.filter(item => searchMatches(query, [item.name])) : ordered;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(ordered, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(item => !visibleIds.has(itemId(item))) : [];
      const signature = normalizeSearchText(query) + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(gridRef, signature);
      const hitClass = searching ? 'is-search-hit' : '';
      const listNode = (visible.length || leaving.length)
        ? h('div', { className: 'lv-customer-grid' + (searching ? ' is-searching' : ''), ref: gridRef },
            visible.map(item => h(CustomerCard, { key: item.id, item, cases, t, lang, today, onOpen, className: hitClass })),
            leaving.map(item => h(CustomerCard, { key: 'out-' + item.id, item, cases, t, lang, today, onOpen, className: 'lv-search-leaving' })))
        : h('div', { className: 'lv-empty-card' },
            searching ? fill(t('customers.searchEmpty'), { query: trimmed }) : t('customers.empty'));
      return h('section', { className: 'lv-customers-page', 'aria-labelledby': 'lv-customers-title' },
        h(SectionHead, {
          titleId: 'lv-customers-title', title: t('customers.title'),
          subtitle: fill(t('customers.subtitle'), { count: customers.length }),
          meta: h('div', { className: 'lv-sec-actions' },
            h(SearchField, { value: query, onChange: setQuery, placeholder: t('customers.searchPlaceholder'), clearLabel: t('search.clear') }),
            h('button', { type: 'button', className: 'lv-btn-secondary', onClick: onCreate },
              h(Icon, { name: 'plus', size: 14 }), t('customers.add'))),
        }),
        listNode);
    }

    function CasePickerDialog({ cases, statusOrder, t, lang, today, onSelect, onClose }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const ordered = sortCasesByStatus(cases || [], statusOrder);
      const [query, setQuery] = useState('');
      const gridRef = useRef(null);
      const trimmed = query.trim();
      const searching = Boolean(normalizeSearchText(trimmed));
      const visible = searching ? ordered.filter(item => searchMatches(query, [item.title, item.customer])) : ordered;
      const visibleIds = new Set(visible.map(itemId));
      const leavingRaw = useSearchLeaving(ordered, visible, query, itemId);
      const leaving = searching ? leavingRaw.filter(item => !visibleIds.has(itemId(item))) : [];
      const signature = normalizeSearchText(query) + '|' + visible.map(itemId).join(',') + '|' + leaving.map(itemId).join(',');
      useCardFlip(gridRef, signature);
      const hitClass = searching ? 'is-search-hit' : '';
      const listNode = (visible.length || leaving.length)
        ? h('div', { className: 'lv-case-grid' + (searching ? ' is-searching' : ''), ref: gridRef },
            visible.map(item => h(CaseCard, { key: item.id, item, t, lang, today, onOpen: onSelect, className: hitClass })),
            leaving.map(item => h(CaseCard, { key: 'out-' + item.id, item, t, lang, today, onOpen: onSelect, className: 'lv-search-leaving' })))
        : h('div', { className: 'lv-empty-card' },
            searching ? fill(t('cases.searchEmpty'), { query: trimmed }) : t('cases.empty'));
      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', {
          className: 'lv-dialog lv-case-picker', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-case-picker-title',
          tabIndex: -1, ref: panelRef,
        },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          h('button', { type: 'button', className: 'lv-dialog-back', onClick: onClose },
            h(Icon, { name: 'chevronLeft', size: 14 }), t('dialog.back')),
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'plus', size: 13 }), t('picker.addEvent')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-case-picker-title' }, t('picker.title'))),
          h('div', { className: 'lv-dialog-body' },
            h('div', { className: 'lv-picker-search' },
              h(SearchField, { value: query, onChange: setQuery, placeholder: t('cases.searchPlaceholder'), clearLabel: t('search.clear') })),
            h('p', { className: 'lv-picker-hint' }, t('picker.hint')),
            listNode,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function CaseDialog({ item, occurrenceId, customer, t, lang, today, calendarDates, onClose, onSave, onCompleteCase, onUncompleteCase, onSaveHistoryRecord, onToggleHistoryRecord, onCloseCase, onReopenCase, onViewCalendar, onOpenCustomer, initialFormMode, onAddSaved, onBack }) {
      const startingAdd = initialFormMode === 'add';
      const events = Array.isArray(item.events) ? item.events : [];
      const activeEvent = events.find(event => !event.completed) || null;
      const selectedEvent = (occurrenceId && events.find(event => event.id === occurrenceId))
        || activeEvent || events[events.length - 1] || null;
      const initialTime = timeFieldsFrom(startingAdd ? { allDay: true, startTime: '09:00', endTime: '10:00' } : (selectedEvent || item));
      const [next, setNext] = useState(startingAdd ? '' : (selectedEvent && selectedEvent.next && selectedEvent.next !== '—' ? selectedEvent.next : ''));
      const [due, setDue] = useState(startingAdd ? today : ((selectedEvent && selectedEvent.due) || today));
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
      const [formMode, setFormMode] = useState(startingAdd ? 'add' : 'none');
      const [completing, setCompleting] = useState(false);
      const [completeError, setCompleteError] = useState('');
      const [editingEventId, setEditingEventId] = useState(null);
      const [historyExpanded, setHistoryExpanded] = useState(false);
      const [confirmCompleteId, setConfirmCompleteId] = useState(null);
      const [historyEditId, setHistoryEditId] = useState(null);
      const [historyEditDate, setHistoryEditDate] = useState('');
      const [historyEditTitle, setHistoryEditTitle] = useState('');
      const [historyEditNote, setHistoryEditNote] = useState('');
      const [historyEditAllDay, setHistoryEditAllDay] = useState(true);
      const [historyEditStartTime, setHistoryEditStartTime] = useState('09:00');
      const [historyEditEndTime, setHistoryEditEndTime] = useState('10:00');
      const [historyBusy, setHistoryBusy] = useState(false);
      const [historyError, setHistoryError] = useState('');
      const [confirmHistoryId, setConfirmHistoryId] = useState(null);
      const panelRef = useRef(null);
      const closed = isClosed(item);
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
        const payload = { next: cleanNext, due, note, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime };
        if (formMode === 'add') payload.intent = 'add';
        else if (formMode === 'edit') payload.eventId = editingEventId || (selectedEvent && selectedEvent.id);
        try { result = await onSave(payload); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (result && result.ok) {
          setSaved(true);
          if (formMode === 'add') {
            if (onAddSaved) { onAddSaved(); return; }
            setNote(''); setNext(''); setDue(today);
          }
          else { setNote(note); setNext(cleanNext); }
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

      async function submitComplete(eventId) {
        const targetId = eventId || (selectedEvent && selectedEvent.id);
        const target = events.find(event => event.id === targetId) || selectedEvent;
        if (completing || !target || target.completed) return;
        setCompleting(true);
        setCompleteError('');
        let result;
        try { result = await onCompleteCase(target.id); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setCompleting(false);
        if (result && result.ok) {
          setConfirmCompleteId(null);
          setSaved(false);
          setError('');
          setCloseConfirm(false);
          if (!formMode || (editingEventId && editingEventId === target.id)) {
            setFormMode('none');
            setEditingEventId(null);
          }
        } else {
          setCompleteError(fill(t('dialog.completeError'), { message: result && result.error ? result.error : 'Unknown error' }));
        }
      }

      async function submitUncomplete(eventId) {
        if (completing || !eventId) return;
        setCompleting(true);
        setCompleteError('');
        let result;
        try { result = await onUncompleteCase(eventId); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setCompleting(false);
        if (result && result.ok) {
          setConfirmCompleteId(null);
          setCloseConfirm(false);
        } else {
          setCompleteError(fill(t('dialog.uncompleteError'), { message: result && result.error ? result.error : 'Unknown error' }));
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
        setConfirmHistoryId(null);
        setFormMode('none');
        setEditingEventId(null);
        setCloseConfirm(false);
      }

      async function submitHistoryEdit(event) {
        event.preventDefault();
        if (historyBusy) return;
        const cleanTitle = historyEditTitle.trim();
        if (!historyEditDate || !isValidDate(historyEditDate)) { setHistoryError(t('dialog.errorDate')); return; }
        if (!cleanTitle) { setHistoryError(t('dialog.historyTitleRequired')); return; }
        if (!historyEditAllDay && historyEditEndTime <= historyEditStartTime) { setHistoryError(t('dialog.errorTime')); return; }
        setHistoryBusy(true);
        setHistoryError('');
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
        } else {
          setHistoryError(fill(t('dialog.error'), { message: result && result.error ? result.error : 'Unknown error' }));
        }
      }

      async function toggleHistory(record, done) {
        if (historyBusy) return;
        setHistoryBusy(true);
        setHistoryError('');
        let result;
        try { result = await onToggleHistoryRecord(record.id, done); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setHistoryBusy(false);
        if (result && result.ok) setConfirmHistoryId(null);
        else setHistoryError(fill(t('dialog.uncompleteError'), { message: result && result.error ? result.error : 'Unknown error' }));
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

      function openEditForm(caseEvent) {
        const source = caseEvent || selectedEvent || item;
        setEditingEventId(source && source.id ? source.id : null);
        setHistoryEditId(null);
        const time = timeFieldsFrom(source);
        setNext(source && source.next && source.next !== '—' ? source.next : '');
        setDue(source && source.due ? source.due : today);
        setAllDay(time.allDay);
        setStartTime(timeSelectValue(time.startTime));
        setEndTime(timeSelectValue(time.endTime));
        setNote(source && typeof source.note === 'string' ? source.note : '');
        setError('');
        setSaved(false);
        setCloseConfirm(false);
        setFormMode('edit');
      }

      function openAddForm() {
        setEditingEventId(null);
        setHistoryEditId(null);
        setNext('');
        setDue(today);
        setAllDay(true);
        setStartTime('09:00');
        setEndTime('10:00');
        setNote('');
        setError('');
        setSaved(false);
        setCloseConfirm(false);
        setFormMode('add');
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
              h(TimeSelect, { value: startTime, onChange: (value) => { setStartTime(value); if (error) setError(''); }, label: t('dialog.startTime'), t })),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: (value) => { setEndTime(value); if (error) setError(''); }, label: t('dialog.endTime'), t }))) : null),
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
            busy ? t('dialog.saving') : (formMode === 'add' ? t('dialog.addSave') : t('dialog.editSave')),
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

      const historyRecords = (Array.isArray(item.history) ? item.history : []).filter(record => !record.eventId);
      const orderedEvents = selectedEvent
        ? [selectedEvent, ...events.filter(event => event.id !== selectedEvent.id)]
        : events.slice();
      const HISTORY_LIMIT = 5;

      const eventNodes = orderedEvents.map(caseEvent => {
        const notes = caseEvent.note
          ? caseEvent.note.split(/\r?\n/).map(line => line.trim().replace(/^[-*]\s+/, '')).filter(Boolean)
          : [];
        const timeRange = caseEvent.allDay === false && caseEvent.startTime
          ? caseEvent.startTime + (caseEvent.endTime ? '–' + caseEvent.endTime : '')
          : '';
        const isCompleted = Boolean(caseEvent.completed);
        const isSelected = Boolean(selectedEvent && caseEvent.id === selectedEvent.id);
        const isEditing = formMode === 'edit' && editingEventId === caseEvent.id;
        const dateCol = h('div', { className: 'lv-history-date' },
          h('strong', null, caseEvent.due ? monthDay(caseEvent.due, lang) : '—'),
          h('span', null, caseEvent.due ? weekdayShort(caseEvent.due, lang) : ''));
        if (isEditing) {
          return h('li', {
            key: 'event-' + caseEvent.id,
            className: 'lv-history-item lv-history-event-item is-editing' + (isCompleted ? ' is-completed' : '') + (isSelected ? ' is-selected' : ''),
          }, dateCol, h('div', { className: 'lv-history-main' }, form));
        }
        const confirming = confirmCompleteId === caseEvent.id;
        const actions = confirming
          ? [
              h('span', { key: 'confirm-text', className: 'lv-history-confirm-text' }, t('dialog.confirmCompleteText')),
              h('button', { key: 'cancel', type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: completing, onClick: () => setConfirmCompleteId(null) }, t('dialog.cancel')),
              h('button', { key: 'confirm', type: 'button', className: 'lv-history-confirm-btn', disabled: completing, onClick: () => submitComplete(caseEvent.id) },
                completing ? t('dialog.actionCompleting') : t('dialog.confirmComplete')),
            ]
          : [
              h('button', { key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: completing || closing, onClick: () => openEditForm(caseEvent) },
                h(Icon, { name: 'note', size: 13 }), t('dialog.actionEdit')),
              isCompleted
                ? h('button', { key: 'undo', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--undo', disabled: completing, onClick: () => submitUncomplete(caseEvent.id) },
                    h(Icon, { name: 'refresh', size: 13 }), t('dialog.actionUncomplete'))
                : h('button', { key: 'done', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--done', disabled: completing, onClick: () => setConfirmCompleteId(caseEvent.id) },
                    h(Icon, { name: 'check', size: 13 }), t('dialog.actionComplete')),
            ];
        return h('li', {
          key: 'event-' + caseEvent.id,
          className: 'lv-history-item lv-history-event-item' + (isCompleted ? ' is-completed' : '') + (isSelected ? ' is-selected' : ''),
        },
          dateCol,
          h('div', { className: 'lv-history-main' },
            h('div', { className: 'lv-history-row' },
              h('div', { className: 'lv-history-main-head' },
                h('h4', { className: 'lv-history-title' },
                  caseEvent.next || t('case.noNext'),
                  timeRange ? '（' + timeRange + '）' : null)),
              h('div', { className: 'lv-history-event-actions' }, ...actions)),
            notes.length ? h('ul', { className: 'lv-history-bullets' }, notes.map((line, index) => h('li', { key: index }, line))) : null));
      });

      const historyNodes = historyRecords.map(record => {
        const isCompleted = record.completed !== false;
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
                    h('input', { className: 'lv-input', type: 'date', value: historyEditDate, onChange: event => setHistoryEditDate(event.target.value) })),
                  h('label', { className: 'lv-field' },
                    h('span', { className: 'lv-field-label' }, t('dialog.historyTopicLabel')),
                    h('input', { className: 'lv-input', type: 'text', value: historyEditTitle, maxLength: 160, onChange: event => setHistoryEditTitle(event.target.value) }))),
                h('div', { className: 'lv-time-row' },
                  h('label', { className: 'lv-check-field' },
                    h('input', { type: 'checkbox', checked: historyEditAllDay, onChange: event => setHistoryEditAllDay(event.target.checked) }),
                    h('span', null, t('dialog.allDay'))),
                  !historyEditAllDay ? h('div', { className: 'lv-time-selects' },
                    h('label', { className: 'lv-field lv-time-field' },
                      h('span', { className: 'lv-field-label' }, t('dialog.startTime')),
                      h(TimeSelect, { value: historyEditStartTime, onChange: setHistoryEditStartTime, label: t('dialog.startTime'), t })),
                    h('label', { className: 'lv-field lv-time-field' },
                      h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
                      h(TimeSelect, { value: historyEditEndTime, onChange: setHistoryEditEndTime, label: t('dialog.endTime'), t }))) : null),
                h('label', { className: 'lv-field' },
                  h('span', { className: 'lv-field-label' }, t('dialog.historyNoteLabel')),
                  h('textarea', { className: 'lv-textarea', rows: 3, value: historyEditNote, maxLength: 4000, onChange: event => setHistoryEditNote(event.target.value) })),
                historyError ? h('p', { className: 'lv-form-error', role: 'alert' }, historyError) : null,
                h('div', { className: 'lv-history-inline-actions' },
                  h('button', { type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: historyBusy, onClick: () => { setHistoryEditId(null); setHistoryError(''); } }, t('dialog.cancel')),
                  h('button', { type: 'submit', className: 'lv-btn-primary lv-btn-small', disabled: historyBusy }, historyBusy ? t('dialog.saving') : t('dialog.editSave'))))));
        }
        const confirming = confirmHistoryId === record.id;
        const actions = confirming
          ? [
              h('span', { key: 'confirm-text', className: 'lv-history-confirm-text' }, t('dialog.confirmCompleteText')),
              h('button', { key: 'cancel', type: 'button', className: 'lv-btn-secondary lv-btn-small', disabled: historyBusy, onClick: () => setConfirmHistoryId(null) }, t('dialog.cancel')),
              h('button', { key: 'confirm', type: 'button', className: 'lv-history-confirm-btn', disabled: historyBusy, onClick: () => toggleHistory(record, true) },
                historyBusy ? t('dialog.actionCompleting') : t('dialog.confirmComplete')),
            ]
          : [
              h('button', { key: 'edit', type: 'button', className: 'lv-history-action-btn', disabled: historyBusy, onClick: () => openHistoryEdit(record) },
                h(Icon, { name: 'note', size: 13 }), t('dialog.actionEdit')),
              isCompleted
                ? h('button', { key: 'undo', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--undo', disabled: historyBusy, onClick: () => toggleHistory(record, false) },
                    h(Icon, { name: 'refresh', size: 13 }), t('dialog.actionUncomplete'))
                : h('button', { key: 'done', type: 'button', className: 'lv-history-action-btn lv-history-action-btn--done', disabled: historyBusy, onClick: () => setConfirmHistoryId(record.id) },
                    h(Icon, { name: 'check', size: 13 }), t('dialog.actionComplete')),
            ];
        return h('li', { className: 'lv-history-item' + (isCompleted ? ' is-completed' : ''), key: 'history-' + record.id },
          dateCol,
          h('div', { className: 'lv-history-main' },
            h('div', { className: 'lv-history-row' },
              h('div', { className: 'lv-history-main-head' },
                h('h4', { className: 'lv-history-title' },
                  record.title || t('dialog.historyTitle'))),
              h('div', { className: 'lv-history-event-actions' }, ...actions)),
            record.bullets.length ? h('ul', { className: 'lv-history-bullets' }, record.bullets.map((bullet, bulletIndex) => h('li', { key: bulletIndex }, bullet))) : null));
      });

      const timelineNodes = [...eventNodes, ...historyNodes];
      const visibleTimeline = historyExpanded ? timelineNodes : timelineNodes.slice(0, HISTORY_LIMIT);
      const hiddenHistoryCount = timelineNodes.length - visibleTimeline.length;

      const history = h('section', { className: 'lv-history-section', 'aria-labelledby': 'lv-history-title' },
        h('h3', { className: 'lv-mini-title', id: 'lv-history-title' },
          h(Icon, { name: 'clock', size: 13 }), t('dialog.historyTitle'),
          h('span', { className: 'lv-count-badge' }, fill(t('dialog.historyCount'), { n: timelineNodes.length }))),
        timelineNodes.length
          ? h('ol', { className: 'lv-history-list' }, visibleTimeline)
          : h('p', { className: 'lv-history-empty' }, t('dialog.historyEmpty')),
        hiddenHistoryCount > 0 ? h('button', {
          type: 'button', className: 'lv-history-toggle', 'aria-expanded': 'false',
          onClick: () => setHistoryExpanded(true),
        }, h(Icon, { name: 'chevronRight', size: 13, className: 'lv-history-toggle-icon' }), fill(t('dialog.historyShowMore'), { n: hiddenHistoryCount })) : null,
        historyExpanded && timelineNodes.length > HISTORY_LIMIT ? h('button', {
          type: 'button', className: 'lv-history-toggle is-expanded', 'aria-expanded': 'true',
          onClick: () => setHistoryExpanded(false),
        }, h(Icon, { name: 'chevronRight', size: 13, className: 'lv-history-toggle-icon' }), t('dialog.historyCollapse')) : null);

      const actionBar = closed ? null : h('section', { className: 'lv-case-actions', 'aria-label': t('dialog.actionsAria') },
        h('div', { className: 'lv-case-action-row' },
          h('button', {
            type: 'button', className: 'lv-case-action' + (formMode === 'add' ? ' is-active' : ''),
            disabled: completing || closing,
            'aria-pressed': formMode === 'add' ? 'true' : 'false',
            onClick: openAddForm,
          }, h(Icon, { name: 'plus', size: 14 }), t('dialog.actionNext')),
          h('button', {
            type: 'button', className: 'lv-case-action lv-case-action--danger' + (closeConfirm ? ' is-active' : ''),
            disabled: completing || closing,
            onClick: () => { setFormMode('none'); setCloseConfirm(true); setCloseError(''); setCloseNote(''); },
          }, h(Icon, { name: 'close', size: 14 }), t('dialog.actionClose'))),
        completeError ? h('p', { className: 'lv-form-error', role: 'alert' }, completeError) : null);

      return h('div', { className: 'lv-overlay', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('div', {
          className: 'lv-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'lv-dialog-title',
          tabIndex: -1, ref: panelRef,
        },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), onClick: onClose },
            h(Icon, { name: 'close', size: 17 })),
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: onBack },
            h(Icon, { name: 'chevronLeft', size: 14 }), t('dialog.back')) : null,
          h('header', { className: 'lv-dialog-head' },
            h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'note', size: 13 }), t('dialog.eyebrow')),
            h('h2', { className: 'lv-dialog-title', id: 'lv-dialog-title' }, item.title)),
          h('div', { className: 'lv-dialog-body' },
            closedBlock || actionBar,
            formMode === 'add' ? form : null,
            closeBlock,
            reopenBlock,
            history,
            h('p', { className: 'lv-source-note' }, t('dialog.source')))));
    }

    function NewCaseDialog({ customers, statusOrder, t, lang, today, onClose, onSave, onBack }) {
      const panelRef = useRef(null);
      useDialogLifecycle(panelRef, onClose);
      const statuses = Array.isArray(statusOrder) && statusOrder.length ? statusOrder : ['洽談中', '待體檢', '待簽回', '送件中', '待補件', '審核中', '已結案'];
      const [customer, setCustomer] = useState(customers.length ? customers[0].name : '');
      const [title, setTitle] = useState('');
      const [next, setNext] = useState('');
      const [note, setNote] = useState('');
      const [due, setDue] = useState(today);
      const [allDay, setAllDay] = useState(true);
      const [startTime, setStartTime] = useState('09:00');
      const [endTime, setEndTime] = useState('10:00');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');

      async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const cleanTitle = title.trim();
        const cleanNext = next.trim();
        if (!customers.length || !customer || !cleanTitle || !cleanNext || !isValidDate(due)) {
          setError(customers.length ? t('cases.errorRequired') : t('cases.noCustomers'));
          return;
        }
        if (!allDay && endTime <= startTime) { setError(t('dialog.errorTime')); return; }
        setBusy(true);
        setError('');
        let result;
        try { result = await onSave({ customer, title: cleanTitle, next: cleanNext, note, due, allDay, startTime: allDay ? '' : startTime, endTime: allDay ? '' : endTime }); }
        catch (caught) { result = { ok: false, error: caught && caught.message ? caught.message : String(caught) }; }
        setBusy(false);
        if (!result || !result.ok) setError(fill(t('cases.error'), { message: result && result.error ? result.error : 'Unknown error' }));
      }

      const fields = h('div', { className: 'lv-form-stack' },
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.customerLabel')),
          h('select', { className: 'lv-input', value: customer, disabled: !customers.length, onChange: (event) => setCustomer(event.target.value) },
            customers.map(item => h('option', { key: item.id, value: item.name }, item.name)))),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.titleLabel')),
          h('input', { className: 'lv-input', type: 'text', value: title, maxLength: 160, placeholder: t('cases.titlePlaceholder'), onChange: (event) => setTitle(event.target.value) })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('dialog.nextLabel')),
          h('input', { className: 'lv-input', type: 'text', value: next, maxLength: 160, placeholder: t('dialog.nextPlaceholder'), onChange: (event) => setNext(event.target.value) })),
        h('label', { className: 'lv-field' },
          h('span', { className: 'lv-field-label' }, t('cases.eventNoteLabel')),
          h('textarea', { className: 'lv-textarea', rows: 3, value: note, maxLength: 2000, placeholder: t('dialog.notePlaceholder'), onChange: (event) => setNote(event.target.value) })),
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
              h(TimeSelect, { value: startTime, onChange: setStartTime, label: t('dialog.startTime'), t })),
            h('label', { className: 'lv-field lv-time-field' },
              h('span', { className: 'lv-field-label' }, t('dialog.endTime')),
              h(TimeSelect, { value: endTime, onChange: setEndTime, label: t('dialog.endTime'), t }))) : null));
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
          onBack ? h('button', { type: 'button', className: 'lv-dialog-back', onClick: onBack },
            h(Icon, { name: 'chevronLeft', size: 14 }), t('dialog.back')) : null,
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

    function VaultSetupView({ t, onReady }) {
      const [picking, setPicking] = useState(false);
      const [folderPath, setFolderPath] = useState('');
      const [browsing, setBrowsing] = useState(false);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState('');
      const inputRef = useRef(null);

      useEffect(() => {
        if (picking && inputRef.current) inputRef.current.focus();
      }, [picking]);

      function setupMessage(caught) {
        const code = caught && caught.code;
        if (code === 'folder-not-empty') return t('setup.errorNotEmpty');
        if (code === 'path-invalid') return t('setup.errorPathInvalid');
        if (code === 'picker-failed' || code === 'picker-unavailable') return t('setup.errorPicker');
        return caught && caught.message ? caught.message : t('setup.errorGeneric');
      }

      async function browse() {
        if (browsing || busy) return;
        setBrowsing(true);
        setError('');
        try {
          const result = await postRaw({ action: 'pickFolder' });
          if (result && result.path) setFolderPath(result.path);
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
      return h('div', { className: 'lv-page lv-setup-page' },
        h('style', null, CSS + CASE_UI_CSS),
        h('div', { className: 'lv-setup-panel' },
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
            h('button', { type: 'button', className: 'lv-setup-primary', onClick: () => { setError(''); setPicking(true); } },
              t('setup.start'), h(Icon, { name: 'arrowUpRight', size: 16 })),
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
        picking ? h('div', {
          className: 'lv-overlay lv-setup-overlay',
          onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) { setPicking(false); setError(''); } },
        }, h('form', {
          className: 'lv-dialog lv-setup-dialog', role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': 'lv-setup-dialog-title', onSubmit: create, noValidate: true,
        },
          h('button', { type: 'button', className: 'lv-icon-btn lv-dialog-close', 'aria-label': t('dialog.close'), disabled: busy, onClick: () => { setPicking(false); setError(''); } },
            h(Icon, { name: 'close', size: 17 })),
          h('p', { className: 'lv-dialog-eyebrow' }, h(Icon, { name: 'folder', size: 13 }), t('setup.pickerEyebrow')),
          h('h2', { className: 'lv-dialog-title', id: 'lv-setup-dialog-title' }, t('setup.pickerTitle')),
          h('p', { className: 'lv-setup-dialog-lead' }, t('setup.pickerLead')),
          h('label', { className: 'lv-field' },
            h('span', { className: 'lv-field-label' }, t('setup.pathLabel')),
            h('div', { className: 'lv-setup-path-row' },
              h('input', {
                ref: inputRef, className: 'lv-input lv-setup-path-input', type: 'text',
                value: folderPath, placeholder: t('setup.pathPlaceholder'), spellCheck: false,
                autoComplete: 'off', disabled: busy,
                onChange: (event) => { setFolderPath(event.target.value); if (error) setError(''); },
              }),
              h('button', { type: 'button', className: 'lv-btn-secondary lv-setup-browse', disabled: busy || browsing, onClick: browse },
                h(Icon, { name: 'folder', size: 14 }), browsing ? t('setup.browsing') : t('setup.browse')))),
          h('div', { className: 'lv-setup-target' },
            h('span', { className: 'lv-setup-target-label' }, t('setup.previewPath')),
            h('code', { className: 'lv-setup-target-path' }, folderPath.trim() || t('setup.previewPathEmpty'))),
          h('p', { className: 'lv-setup-note' },
            h(Icon, { name: 'note', size: 13 }),
            h('span', null, t('setup.note'))),
          error ? h('p', { className: 'lv-form-error', role: 'alert' }, error) : null,
          h('div', { className: 'lv-setup-dialog-actions' },
            h('button', { type: 'button', className: 'lv-btn-secondary', disabled: busy, onClick: () => { setPicking(false); setError(''); } }, t('setup.cancel')),
            h('button', { type: 'submit', className: 'lv-btn-primary lv-setup-submit', disabled: busy || browsing },
              busy ? t('setup.creating') : t('setup.create'),
              busy ? null : h(Icon, { name: 'arrowUpRight', size: 13 }))))) : null);
    }

    function Workbench({ t }) {
      const lang = t('locale');
      const [state, setState] = useState({ phase: 'loading' });
      const [page, setPage] = useState('calendar');
      const [viewMonth, setViewMonth] = useState(null);
      const [monthBusy, setMonthBusy] = useState(false);
      const [reloadNonce, setReloadNonce] = useState(0);
      const [openCaseId, setOpenCaseId] = useState(null);
      const [openCaseEventId, setOpenCaseEventId] = useState(null);
      const [newCaseOpen, setNewCaseOpen] = useState(false);
      const [openCustomerId, setOpenCustomerId] = useState(null);
      const [newCustomerOpen, setNewCustomerOpen] = useState(false);
      const [openRoutineId, setOpenRoutineId] = useState(null);
      const [newRoutineOpen, setNewRoutineOpen] = useState(false);
      const [dayDialogDate, setDayDialogDate] = useState(null);
      const [returnDayDate, setReturnDayDate] = useState(null);
      const [casePickerOpen, setCasePickerOpen] = useState(false);
      const [caseDialogAddMode, setCaseDialogAddMode] = useState(false);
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
          if (cancelled) return;
          if (error && error.code === 'vault-not-configured') setState({ phase: 'setup' });
          else setState({ phase: 'error', message: error && error.message ? error.message : String(error) });
        });
        return () => { cancelled = true; };
      }, [reloadNonce]);

      useEffect(() => {
        if (!notice) return undefined;
        const timer = window.setTimeout(() => setNotice(null), 4200);
        return () => window.clearTimeout(timer);
      }, [notice]);

      const closeCase = useCallback(() => { setOpenCaseId(null); setOpenCaseEventId(null); setCaseDialogAddMode(false); setReturnDayDate(null); }, []);
      const closeCasePicker = useCallback(() => setCasePickerOpen(false), []);
      const closeNewCase = useCallback(() => { setNewCaseOpen(false); setReturnDayDate(null); }, []);
      const closeNewRoutine = useCallback(() => { setNewRoutineOpen(false); setReturnDayDate(null); }, []);
      const closeCustomer = useCallback(() => setOpenCustomerId(null), []);
      const closeNewCustomer = useCallback(() => setNewCustomerOpen(false), []);
      const retry = useCallback(() => { setState({ phase: 'loading' }); setReloadNonce(value => value + 1); }, []);

      if (state.phase === 'loading') return h(LoadingView, { t });
      if (state.phase === 'setup') return h(VaultSetupView, {
        t,
        onReady: (snapshot) => {
          setPage('calendar');
          setState({ phase: 'ready', snapshot });
          setViewMonth(snapshot.month);
        },
      });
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

      async function completeCaseStep(eventId) {
        if (!openCaseId) return { ok: false, error: '找不到要完成的案例。' };
        try {
          const payload = { action: 'completeCase', id: openCaseId };
          if (eventId) payload.eventId = eventId;
          const nextSnapshot = await postAction(payload, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNotice({ kind: 'success', text: t('notice.stepCompleted'), nonce: Date.now() });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      async function uncompleteCaseStep(eventId) {
        if (!openCaseId) return { ok: false, error: '找不到要切換的案例。' };
        try {
          const payload = { action: 'uncompleteCase', id: openCaseId };
          if (eventId) payload.eventId = eventId;
          const nextSnapshot = await postAction(payload, viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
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

      async function toggleHistoryRecord(recordId, done) {
        try {
          const nextSnapshot = await postAction({ action: 'toggleHistoryRecord', id: openCaseId, recordId, done }, viewMonth || month);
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
          setReturnDayDate(null);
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
        const fromDay = Boolean(dayDialogDate);
        try {
          const nextSnapshot = await postAction(Object.assign({ action: 'createCase' }, payload), viewMonth || month);
          setState({ phase: 'ready', snapshot: nextSnapshot });
          setNewCaseOpen(false);
          setReturnDayDate(null);
          if (!fromDay) setPage('cases');
          return { ok: true };
        } catch (error) {
          return { ok: false, error: error && error.message ? error.message : String(error) };
        }
      }

      function openDayCreate(kind) {
        if (!dayDialogDate) return;
        setReturnDayDate(dayDialogDate);
        if (kind === 'case') setNewCaseOpen(true);
        else setNewRoutineOpen(true);
      }

      function backToDay() {
        setNewCaseOpen(false);
        setNewRoutineOpen(false);
        setCasePickerOpen(false);
        setReturnDayDate(null);
      }

      function openCaseFromPicker(id) {
        setCasePickerOpen(false);
        setOpenCaseId(id);
        setOpenCaseEventId(null);
        setCaseDialogAddMode(true);
        setReturnDayDate(dayDialogDate || null);
      }

      function backToCasePicker() {
        setOpenCaseId(null);
        setOpenCaseEventId(null);
        setCaseDialogAddMode(false);
        setCasePickerOpen(true);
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
        setOpenCaseEventId(null);
        setCaseDialogAddMode(false);
        setPage('customers');
        setOpenCustomerId(id);
      }

      function showCase(id) {
        setOpenCustomerId(null);
        setPage('cases');
        setOpenCaseId(id);
        setOpenCaseEventId(null);
        setCaseDialogAddMode(false);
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
        setOpenCaseEventId(null);
        setCaseDialogAddMode(false);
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
            onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); setCaseDialogAddMode(false); },
            onOpenDay: (date) => showDay(date),
            busyTaskId,
            onToggleTask: toggleTask,
          }) : null,
          page === 'cases' ? h(CasesSection, {
            cases, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
            onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); setCaseDialogAddMode(false); },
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
          key: openCase.id + ':' + (openCaseEventId || '') + (caseDialogAddMode ? ':add' : ''), item: openCase, occurrenceId: openCaseEventId,
          customer: customers.find(item => String(item.name || '').trim() === String(openCase.customer || '').trim()) || null,
          t, lang, today: snapshot.today,
          calendarDates: (snapshot.days || []).map(day => day.date),
          initialFormMode: caseDialogAddMode ? 'add' : 'none',
          onAddSaved: caseDialogAddMode ? closeCase : undefined,
          onBack: caseDialogAddMode ? backToCasePicker : undefined,
          onClose: closeCase, onSave: saveCase, onCompleteCase: completeCaseStep, onUncompleteCase: uncompleteCaseStep, onSaveHistoryRecord: saveHistoryRecord, onToggleHistoryRecord: toggleHistoryRecord, onCloseCase: markCaseClosed, onReopenCase: markCaseReopened, onViewCalendar: viewCalendar, onOpenCustomer: showCustomer,
        }) : null,
        dayDialogDate ? h(DayDialog, {
          key: dayDialogDate,
          day: (snapshot.days || []).find(day => day.date === dayDialogDate) || { date: dayDialogDate, tasks: [] },
          today: snapshot.today, cases, t, lang, busyTaskId,
          onToggleTask: toggleTask,
          onOpenCase: (id, eventId) => { setOpenCaseId(id); setOpenCaseEventId(eventId || null); setCaseDialogAddMode(false); },
          onNavigateDay: (date) => showDay(date),
          onCreateCase: () => openDayCreate('case'),
          onCreateEvent: () => setCasePickerOpen(true),
          onCreateRoutine: () => openDayCreate('routine'),
          onClose: () => {
            if (newCaseOpen || newRoutineOpen || casePickerOpen || openCaseId) return;
            setDayDialogDate(null);
            setReturnDayDate(null);
            setCasePickerOpen(false);
          },
        }) : null,
        casePickerOpen ? h(CasePickerDialog, {
          cases, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
          onSelect: openCaseFromPicker, onClose: closeCasePicker,
        }) : null,
        openRoutine ? h(RoutineDialog, {
          key: openRoutine.id, routine: openRoutine, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: () => setOpenRoutineId(null), onSave: saveRoutine,
        }) : null,
        newRoutineOpen ? h(RoutineDialog, {
          key: 'new-routine', routine: null, categories: routineCategories, t, lang, today: snapshot.today,
          onClose: closeNewRoutine, onSave: saveRoutine, onBack: returnDayDate ? backToDay : undefined,
        }) : null,
        newCaseOpen ? h(NewCaseDialog, {
          key: 'new-case', customers, statusOrder: snapshot.statusOrder, t, lang, today: snapshot.today,
          onClose: closeNewCase, onSave: createCase, onBack: returnDayDate ? backToDay : undefined,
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
