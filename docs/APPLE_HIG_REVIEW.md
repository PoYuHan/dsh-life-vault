# Apple HIG 評審與 Refit 報告：壽險工作台

- **日期**：2026-12-25–26（Asia/Taipei）
- **後續版本編號（2026-12-27）**：repo 版本重設為 **0.1.0**（首次公開發布），相容修正與 UI 修正後為 **0.1.1**；本文審查時的 0.7.0 是當時的開發版版本號。
- **後續 UI 修正（2026-12-27，第 37 輪）**：移除月曆滾輪切換、日 sheet 全天事項 2 列折疊、工作台各頁面與今日代辦獨立捲動、客戶詳情基本資料加入與標題同高的修改按鈕；本報告內相關的滾輪／「唯讀沒有修改按鈕」描述保留為當時審查狀態。
- **對象**：`@local/dsh-life-vault-apple-hig` 0.7.0（顯示名稱 **壽險工作台**／`Life vault`）的 DSH Web 外掛（`plugin/client.js`、`plugin/test/`、README 與 DEV_NOTES）
- **分支／工作區**：`dsh-life-vault-apple-hig`，isolated worktree `/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig`；live checkout `/mnt/hdd/dsh-plugin/dsh-life-vault` 的 `main` 未被改動。本版本以獨立 bundle（獨立 package／route／panel／locale namespace／設定檔）安裝在 DSH web profile，與既有 `@local/dsh-life-vault` 並存；安裝結果與證據見第 9 節。
- **後續狀態（2026-12-27）**：`dsh-life-vault-apple-hig` 分支已合併回 `main` 並連同 worktree 移除；DSH web profile 現在直接 link main checkout 的 `plugin/`（bundle 名稱仍為 `@local/dsh-life-vault-apple-hig`）。以下第 3、4 行與第 9 節保留為當時的審查與安裝歷史紀錄。
- **評審方法**：Apple HIG skill（`apple-hig`）的 Plugin Refit 三步驟（基線評審 → 修正 → 重審），採 Agent Teams：`hig-auditor` 做基線、`hig-reauditor` 做獨立重審、`logic-reviewer` 做程式碼邏輯審查、`dsh-runtime` 調查實際 DSH 載入環境。
- **平台定位**：DSH Web 面板（React + 行內 CSS），**不是** Apple 原生 App。SF Symbols、Liquid Glass API、Dynamic Type、VoiceOver、haptics 等原生能力以 Web/DSH 等價方案替代；本文所有 Apple 用語都是設計目標，不宣稱官方相容或認證。

## 1. 假設與範圍

- 以現行 HIG（Liquid Glass 世代、iOS 26 基準）與其 Web/非 Apple fallback 原則評估；DSH 桌面與窄版 Web 皆需可用。
- 不新增第三方字體、圖示庫或 UI 套件；沿用 DSH 的 React、`--dsw-alias-*` token 與 `--dsw-font-family`。不打包 SF Pro／SF Symbols。
- 保留原本功能與資料格式：月曆、當日行程、案件完成／結案／重開、客戶、例行代辦、Obsidian Markdown 寫回與 Host API。此次不改後端資料格式。
- 範圍外：RTL、多語系（僅 zh/en）、完整 Base 查詢、`repeatOn`／`rrule COUNT`、編輯每日自由筆記。（刪除案件／客戶於第九輪加入。）

## 2. 平台策略與替代方案

| Apple 原生能力 | 本外掛的 Web/DSH 做法 | 是否宣稱官方 |
| --- | --- | --- |
| SF Pro／SF Compact、Dynamic Type、text styles | 繼承 DSH `--dsw-font-family`（Apple 平台由 `-apple-system` 解析為系統字體；非 Apple 用系統／PingFang／Noto 等 fallback）；以 `rem` 與 7 級 text-style token 建立層級；輸入 ≥16px；支援瀏覽器 200% 縮放 | 否；host 系統堆疊與近似 ramp |
| 語意色彩（label、systemBackground、systemBlue…） | 全部透過 DSH `--dsw-alias-*` 語意 token；本地 `--lv-*` 只做 `color-mix` 語意推導（文字色加深、tinted 狀態色）；無 literal hex/rgb/hsl；light/dark 由 host 切換 | 否；DSH token 近似值 |
| Liquid Glass | **不**在內容層使用玻璃；卡片、列表、表單皆用不透明表面＋hairline border。只有 modal overlay 用 scrim＋backdrop-filter，並提供純色 fallback（Reduce Transparency／不支援時） | 否；沒有假裝透鏡折射 |
| SF Symbols | 沿用並補齊自製 inline SVG（24 格、1.7–1.8 圓端 stroke），統一樣式；不使用 emoji／文字符號代替圖示；裝飾 icon 一律 `aria-hidden` | 否；自製替代 |
| 系統元件（tab bar、sheet、search、text field、switch、popover…） | 語意 HTML＋自訂 CSS：tabs 用 `tablist/tab/tabpanel`；sheet 用 `role="dialog" aria-modal`；搜尋用 `role="search"`＋`type="search"`；表單用原生 input/select/checkbox/datalist；確認用 inline `role="alert"` 區塊而非 alert 彈窗 | 否；以 HIG 行為與可及性為準 |
| 觸控目標、safe area | `--lv-touch: 44px`；主要按鈕、icon button、tabs、事件 chip、列表列、搜尋清除、toast close 等 ≥44px；fixed 元素加 `env(safe-area-inset-*)` 與 `dvh` | Web 等效 |
| Reduce Motion／Transparency／Contrast | CSS media：停用／縮短動畫、關閉 backdrop blur、提高文字與邊框對比；JS 的 WAAPI FLIP 與平滑捲動也檢查 `prefers-reduced-motion` | Web 等效；無 Bold Text 系統設定等效 |

## 3. 基線評審（修正前）

由 `hig-auditor` 針對原 0.7.0（live checkout v0.7.0，262 KB 版本）靜態審查；視覺實拍因登入／relay 不可用而未執行（見第 7 節）。

| 區域 | PASS | PARTIAL | FAIL | N/A | 合規率 |
| --- | ---: | ---: | ---: | ---: | ---: |
| P 設計原則 | 4 | 4 | 0 | 0 | 75% |
| T Typography | 3 | 5 | 4 | 0 | 46% |
| C Color | 3 | 5 | 1 | 3 | 61% |
| M Materials | 2 | 3 | 0 | 3 | 70% |
| L Layout | 3 | 7 | 3 | 1 | 50% |
| N Navigation/Patterns | 8 | 7 | 1 | 0 | 72% |
| K Components | 4 | 7 | 4 | 3 | 50% |
| I Interaction/Motion | 5 | 6 | 1 | 0 | 67% |
| A Accessibility | 1 | 8 | 3 | 2 | 42% |
| W Writing | 5 | 3 | 0 | 0 | 81% |
| F Fallback | 3 | 3 | 0 | 2 | 75% |
| D Deliverable | 0 | 2 | 0 | 6 | 50% |
| **合計** | **41** | **60** | **17** | **20** | **60.2%** |

**結論（修正前）**：不符合，2 個 Blocker、多個 Major。主要問題：

### Blocker

- **B1 Light 對比不足**：小字大量使用 `label-tertiary`（light 約 3.71:1）；success／warn 直接當文字（2.28／2.79:1）；tinted 卡片上的紅字降到 3.9:1 以下；active tab 白字藍底 4.23:1；輸入框與 checkbox 邊界低於 3:1。
- **B2 觸控目標普遍 <44px**：搜尋清除 24px、history actions 28px、nav/close 34px、日格 `+N` 約 19px、event chip 約 23px、weekday option 約 24px、day FAB 38px 等。

### Major（節錄）

- **M1/M2 字體**：149 個固定 px 字級、21 種尺寸、最小 9.5px；沒有 text-style ramp；未使用 `rem`，200% 放大易破版。
- **M3 Material FAB + Google Calendar 模式**：日檢視右下 3 個浮動 FAB 遮內容，與 Apple 模式不符；`package.json` 仍寫 Google-style。
- **M4 Tabs 不完整**：只有 `tablist/tab/aria-selected`，沒有 tabpanel、`aria-controls`、方向鍵與 roving tabindex；頁籤沒有 icon；切頁會丟搜尋狀態。
- **M5 模態堆疊**：DayDialog 未關閉就疊 CasePicker／CaseDialog／NewCase／Routine，多個 `aria-modal` 同時存在；背景未 inert，wheel 可滾動背後頁面。
- **M6 未儲存資料**：所有關閉途徑直接丟棄表單；RoutineDialog payload 固定 `allDay:false`，編輯全天例行會被靜默改成 09:00–09:30；`endRecur` 無 UI。
- **M7 焦點生命週期**：`useDialogLifecycle` 依賴 inline `onClose`，DayDialog 每次 re-render 都重跑 cleanup／focus；月曆 42 顆按鈕造成 40+ tab stops。
- **M8 自訂分類選單**：`role=listbox/option` 只有 onClick，鍵盤無法操作。
- **M9 無 pressed 狀態**：CSS 0 個 `:active`，卻有 42 個 `:hover`。
- **M10 表單可及性**：NewCase／Routine／Customer 未標 required／aria-invalid／aria-describedby；輸入 13px 易觸發 iOS zoom；phone 無 `type=tel`。
- **M11 錯誤 toast**：唯一錯誤提示 4.2 秒自動消失、無 Retry、close 約 21px。
- **M12 Safe area／dvh**：全檔 0 個 `env(safe-area-inset-*)`。
- **M13 手機月曆**：固定 7 欄 `min-width:620px`＋水平捲動，無 compact 替代。
- **M14 系統偏好**：WAAPI FLIP 不尊重 Reduce Motion；無 `prefers-contrast: more`／`prefers-reduced-transparency`。
- **m1–m6**：搜尋缺 role／live count／Esc；通用 close aria-label 誤用「關閉案件視窗」；硬編碼中文 fallback；amber 濫用；40+ dead CSS；README／DEV_NOTES 與實作不一致（15 vs 5 分鐘、allDay、endRecur、搜尋）。

## 4. 修正內容（Refit）

### 4.1 設計 token 與視覺

- 新 CSS 以 `--lv-*` 建立語意層：`--lv-text / -2 / -3`、`--lv-accent-text`、`--lv-danger-text`、`--lv-success-text`、`--lv-warning-text`，文字色以 `color-mix(state, label-primary)` 加深；`--lv-control-border` 48% label-primary 提供 ≥3:1 控制邊界。
- 移除裝飾性 radial gradient；頁面為單一 `--dsw-alias-bg-base`；卡片用 `--dsw-alias-card-fill`＋hairline border；表單／分組用 `--dsw-alias-bg-module-platform`；狀態 tint 只用於小面積。
- 黑色／白色 `button-primary-fill` 作唯一 prominent 樣式；secondary 用 raised fill＋3:1 border；danger 用 danger-soft＋danger-text；每個互動元素補 `:active`；hover 只在 `@media (hover: hover)`。
- 字級 token（rem）：Large Title 2.125、Title 2 1.375、Title 3 1.25、Headline 1.0625、Body 0.9375、Callout 0.875、Footnote 0.8125、Caption 0.75、Input 1；字重收斂到 400/500/600/700；最小字級 12px；input 16px。
- 圓角 8/12/16/20、間距 4/8/12/16/20/24/32/40；移除 5/7/9/11/13/14/18/22/26 等零散節奏。

### 4.2 版面與元件

- **Header**：Large Title、calm subtitle、日期 chip、44px refresh；移除 eyebrow 裝飾點。
- **頁籤**：`tablist/tab/tabpanel`＋`aria-controls`＋roving tabindex＋左右／Home／End；icon＋label；active 用 accent-soft＋3px indicator＋accent-text；頁面保持 mounted，切頁保留搜尋狀態。
- **摘要卡**：4 欄 → 2 欄 → 1 欄；移除左側裝飾條與漸層；金額／日期 tabular-nums；語意 icon 著色。
- **月曆**：7 欄 `minmax(0,1fr)`，無水平捲動；roving date header（方向鍵／Home/End）＋aria-label 含今天與事件狀態；R3 時事件 chip 44px；**第十八／十九輪依回饋改為 26px 緊湊單行 chip、最多 3 筆＋「另有 N 件」，今天改為 accent 實心圓，見 item 21**（compact 為 16px 圖示，整格可點）；legend 改 icon/形狀輔助。
- **窄版月曆（≤720px）**：精簡為日期＋事件記號，無水平捲動；今天以實心圓＋日期呈現（不只顏色，第十九輪起桌面也採同一實心圓）；點日期開當日行程。
- **當日行程**：移除 3 個 Material FAB；改 sheet toolbar；**第二十一輪起動作列只剩「新增行程」與「新增代辦事項」（移除新增案件）**；新增行程改三選一（自己／客戶／案件）；時間格支援滑鼠／觸控筆拖曳框選時段（`.lv-day-track--selectable`、`.lv-day-drag`）；全天 chip、事件、nav、關閉皆 44px；sheet 桌面居中、手機底部；背景 inert＋scroll lock。
- **案件／客戶／代辦**：卡片、空狀態、搜尋、sheet 表單；搜尋 `role=search`＋`type=search`＋44px clear＋Esc＋live result count；分類改原生 datalist。
- **Setup**：簡化視覺、safe area、focus trap、必填與錯誤關聯。

### 4.3 狀態、資料安全與可及性

- **單一模態**：DayDialog 在 NewCase／NewRoutine／Picker／Case／Customer 開啟時不渲染；背景 `.lv-shell` 以 `inert`＋`aria-hidden` 隔離；modal 內 wheel／touchmove 不滾背景；`useDialogLifecycle` 以 `onCloseRef` 穩定 callback、Escape、Tab trap、focus 還原（等 modal 關閉後才還原）與搜尋 Esc 例外。
- **Dirty-close**：`useDirtyClose`＋`DiscardConfirm`；NewCase／Customer／Routine／Case 表單與 close-note、inline history edit 都追蹤；X／Esc／背景／取消／Back 均先確認；「繼續編輯」把焦點放回表單。
- **表單**：必填標記＋`aria-required`；逐欄 `aria-invalid`／`aria-describedby`；error 出現時 focus 第一個錯誤欄位；phone `type=tel`、email `type=email`、autocomplete；錯誤訊息用 `role=alert`；成功提示 `lv-form-saved`。
- **代辦**：`allDay` 與 `endRecur` 進 UI 與 payload；編輯既有全天 routine 保留 `allDay:true`；分類用 input+datalist（可選／可輸入）；Routine 表單保留 dirty 檢查。
- **Toast**：錯誤不自動消失，提供 Retry＋44px close；成功 4.2 秒；role=alert/status。
- **Keyboard／SR**：focus-visible 3px accent；所有 icon-only 按鈕有 aria-label；當日／月曆 grid roving；tabs 方向鍵；dialog label／description；checkbox role／aria-checked；完成狀態加打勾圖示＋sr-only 文字；事件 aria-label 含時間、案件、狀態。
- **系統偏好**：`prefers-reduced-motion`（CSS＋WAAPI＋smooth scroll）、`prefers-reduced-transparency`、`prefers-contrast: more`、backdrop-filter fallback、safe area、`dvh`。
- **i18n**：通用 `dialog.close`、`notice.caseMissing`、`error.unknown`、`todos.uncategorized` 等補齊；英文半形分隔；`.lv-page`／狀態頁加 `lang`；未實作 RTL（列入限制）。

### 4.4 文件、測試與清理

- 清理舊 `CASE_UI_CSS` 與 dead CSS；新 CSS 以可讀 template literal 集中於 `plugin/client.js` 的 `CSS` 常數。
- `package.json` 描述移除 Google-style；`npm test` 加入 `node --check`。
- 測試新增 7 項 client／HIG 守則（含 light/dark WCAG 對比計算）與 1 項 all-day routine 保留測試（vault 30 項、client 7 項）。
- README／DEV_NOTES 對齊：5 分鐘步進、`allDay`／`endRecur`、搜尋、sheet、測試數與驗證限制；`plugin/README` 與根 README 都連結本報告。

### 4.5 邏輯審查追加修正（logic-reviewer）

- **Critical**：RoutineDialog 重複次數留空（不限次數）原本被驗證成 <1 而必失敗；改為空白視為 0 放行，僅非空值驗 1–999。既有 demo/正式例行全部未填 repeatCount，原 bug 會讓任何例行編輯都存不回去。
- **Major**：Routine 搜尋結果誤用 `extraClass` 判斷 leaving，導致可見結果也被 `aria-hidden`／不可 Tab；改為只判斷 `lv-search-leaving`。
- **Major**：modal 切換焦點還原改為模組級 `dialogFocusReturn` 記錄真正觸發元素，關閉最後一個 modal 後還原，否則 fallback 到 `#lv-main-panel`；Tab trap 排除 `tabindex=-1`／`aria-hidden` 元素。
- **Major**：補完 dirty-close 漏網：Case「結案」discard 同時收合 history 編輯；完成其他事件不再清掉正在編輯的草稿 dirty；NewCase「前往客戶頁」走 guard；DiscardConfirm 期間忽略新的 request（Esc 不覆寫 pending action）；「繼續編輯」記住原焦點。
- **Minor**：Setup picker 開啟時背景 panel inert；成功重試後清舊 error toast；英文標點；Case edit→edit 焦點；`showDay` 在 monthBusy 時不再開空白日；dirty 的星期集合改排序比較。
- 保留（已記錄）：error toast 在 modal overlay 外（R2 已納入 Tab trap；SR 仍待實測）、retry 捕獲當下 task.done、英文排序仍用 zh-Hant collation、月曆事件 chip 以日期格為單一鍵盤入口（事件可從當日行程操作）。

## 5. 重審結果（獨立 HIG Re-audit）

## 5. 重審結果（獨立 HIG Re-audit）

### 5.1 第一次獨立重審（2026-12-26 00:02 版；R1）

由 `hig-reauditor` 以最新 `plugin/client.js`（約 3698 行）重新逐區審查；138 項有效（N/A 不計）。對比為 DSH 0.3.0-rc.4 light/dark token 推導值，非瀏覽器 computed style；UI 實拍仍不可用（見第 7 節）。

| 區域 | PASS | PARTIAL | FAIL | N/A | 合規率 | 基線 → 重審 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| P 設計原則 | 6 | 2 | 0 | 0 | 87.5% | 75% → 87.5% |
| T Typography | 7 | 3 | 1 | 1 | 77.3% | 46% → 77.3% |
| C Color | 5 | 3 | 1 | 3 | 72.2% | 61% → 72.2% |
| M Materials | 5 | 1 | 0 | 2 | 91.7% | 70% → 91.7% |
| L Layout | 9 | 5 | 0 | 0 | 82.1% | 50% → 82.1% |
| N Navigation/Patterns | 12 | 4 | 0 | 0 | 87.5% | 72% → 87.5% |
| K Components | 12 | 4 | 0 | 2 | 87.5% | 50% → 87.5% |
| I Interaction/Motion | 11 | 1 | 0 | 0 | 95.8% | 67% → 95.8% |
| A Accessibility | 3 | 8 | 1 | 2 | 58.3% | 42% → 58.3% |
| W Writing | 6 | 1 | 0 | 1 | 92.9% | 81% → 92.9% |
| F Fallback | 7 | 0 | 0 | 1 | 100% | 75% → 100% |
| D Deliverable | 4 | 4 | 0 | 0 | 75.0% | 50% → 75.0% |
| **合計** | **87** | **36** | **3** | **12** | **83.3%** | **60.2% → 83.3%** |

- **合規率**：`(87 + 0.5×36) / (87 + 36 + 3) = 105/126 = 83.3%`。3 個 FAIL 同源：C5／T11／A2 的殘留對比。
- **結論（R1）**：落在 75–89%「大致符合」帶，但仍有 1 個廣義 Blocker 未閉合，嚴格來說**尚未達可交付**，需先修 Top 1–5。
- **B2 觸控目標**：已解（code 層）：`--lv-touch: 44px`；tab 48、按鈕／輸入／搜尋清除／導覽／關閉／chip／列／checkbox 外層 label ≥44；`.lv-day-event` 28→44px（coarse）；compact 月曆事件 icon 為裝飾，可點區為 44px day-head。無 live touch 實測。
- **B1 Light 對比**：主症狀全數改善（tertiary 5.07/4.86、success-text 5.45、warning-text 6.00、active tab accent-text on accent-soft 4.79；原 3.71／2.28／2.79／4.23），但 R1 指出殘留並列 Blocker：
  1. **Compact 月曆今日日期**：白字 on accent，light 4.23、dark 2.33；需改深淺皆合的底／前景。
  2. **Dark 表單錯誤文字**：danger-text 85% 在 `--lv-muted` 上 4.30；需調整 mix。
  3. **非文字邊界**：可點卡片／日格／事件／chip 邊界使用低對比 `--lv-border`（約 1.2–1.4:1）；High Contrast 也未覆蓋 danger/success/warning-text 與 today chip。
- **R1 其餘 Top 問題**：
  - 日檢視逾期／任務型別只靠顏色，aria-label 缺逾期。
  - 表單錯誤關聯：RoutineDialog 時間欄未傳 invalid/describedBy；inline 歷史表單無 aria-invalid／describedby／error id／focus；非 inline 的 history 錯誤不顯示。
  - 短時間事件（<30 分鐘）固定高度 22px、內容需約 40px，被裁切。
  - Modal 開啟時 error toast 位於 focus trap 外，Retry／Close 鍵盤不可達。
  - 串接 dialog／viewCalendar 的 focus restore 仍弱（R1 讀到的是 `dialogFocusReturn` 前版本；見 5.2）。
  - 從特定日期 DayDialog 新增案件／例行，預設日期仍為今天。
  - Bottom sheet drag handle 無手勢；Setup picker 背景 inert 與 dirty 疑慮（R1 讀到前版本）。
  - 30 個未用 locale key、2 個未用 token、文件佔位。
- **未退步**：功能面無退步；allDay/endRecur、dirty-close、單一模態、搜尋保存、tabs 鍵盤、44px、safe area、reduce motion 均為淨改善，無 Material FAB／Google 風格殘留於 UI、無 literal hex。新問題為 compact today 對比、dark danger 對比、sheet handle、跨 dialog focus。

### 5.2 重審後追加修正（R2，最終交付版）

針對 R1 的 Top 1–5 與 logic-reviewer 的 Minor，R2 已套用：

1. **對比 Blocker 閉合**：
   - Compact today chip：`background: var(--lv-accent-text); color: var(--dsw-alias-label-primary-foreground)` → light 5.78、dark 9.62。
   - `--lv-danger-text` 85% → **70%** error + 30% label → light 7.48／6.92、dark 7.68／5.10（on muted）；danger-soft 6.10／5.98。
   - 可點卡片／日格／事件／chip／stat-action 邊界改 `--lv-control-border`（48%，light 3.28–3.32、dark 3.98–4.80）；overdue/today case 邊界用 danger/warning-text；選中邊界 accent-border 提高至 55% accent + label。
   - `prefers-contrast: more` 覆蓋 danger（60%）／success（45%）／warning（38%）／accent-text（65%）與 control-border（label-primary）。
   - 自動對比測試新增：danger on muted、today chip foreground、control border on muted；仍以 DSH 0.3.0-rc.4 參考色票計算（theme 更新需同步）。
2. **日檢視非顏色狀態**：chip/event 加 alert（逾期）／checklist（task 未完成）／check（完成）圖示；aria-label/title 前置「逾期」「已完成」；task 型別有固定圖示；title icon 依狀態著色。
3. **表單錯誤關聯**：RoutineDialog TimeSelect 加 `invalid`／`describedBy`（error id `lv-routine-error`）；inline 歷史表單新增 `historyErrorField`、aria-invalid/aria-describedby、`lv-history-error` id、錯誤 focus、欄位變更清除；非 inline 的 toggle 錯誤也會在歷史區顯示 `role=alert`；inline 取消改走 dirty guard（避免直接丟失編輯）。
4. **短事件可讀**：<30 分鐘事件改單行標題（時間仍在 aria-label/title），高度下限 30px；碰撞以 20 分鐘視覺區間計算，相鄰短事件改並排而非重疊；`pointer: coarse` 維持 44px。
5. **Modal error toast 鍵盤可達**：focus trap 節點加入 `.lv-toast` 內按鈕；Tab 可從 dialog 最後控制項到 Retry／Close，Shift+Tab 回到 dialog 清單；toast 仍為 live region、不自動消失。
6. **其他**：`dialogFocusReturn` 跨 modal 保存觸發元素並檢查可見性（getClientRects）；viewCalendar 關閉後 focus 到目標日期 header；DayDialog 新增案件／例行與 picker→Case add 的預設日期改為 `returnDayDate`；移除無手勢的 drag handle；移除 30 個未用 locale key（311 個 key 全被使用）；保留 Setup picker 已輸入路徑（close 不清 input）。
7. **logic-reviewer 修正**：見 4.5（repeatCount 空白放行、Routine 搜尋 aria-hidden、串接焦點、dirty-close 漏網、Setup inert、i18n 標點、showDay 空白日、星期排序、saved 狀態等）。

### 5.3 R2 定向複查（2026-12-26 00:12 版）

`hig-reauditor` 對 R2 再做 targeted 複查（`client.js` 3736 行；其後本文件 §5 補齊與最後 5 項 Minor 修正尚未包含在該次計分內）：

- **原 3 個 FAIL（C5／T11／A2）→ PASS；B1 已閉合；B2 前次已解；目前 0 Blocker。**
- 對比複算：danger-text on muted light 6.93／dark 5.10；danger on bg 7.50／7.69、card 7.18／6.78；compact today chip 5.79／9.63（原 4.23／2.33）；control border 3.33／4.81（bg）、3.30／4.61（card）、3.28／4.00（muted）；高對比模式已覆蓋 danger/success/warning/accent/control-border。
- 其餘已確認：日檢視逾期／task 圖示與 aria-label 前綴；Routine TimeSelect invalid/describedBy；inline history 的 `historyErrorField`／aria／error id／focus／dirty cancel；短事件單行＋30px＋20 分鐘碰撞；toast 納入 Tab trap；drag handle 移除；預設日期用 `returnDayDate`；`viewCalendar` 聚焦目標日；locale 311 keys／0 unused。
- **R2 定向計分（文件佔位仍在時）**：100 PASS／26 PARTIAL／0 FAIL／12 N/A → `(100 + 13) / 126 = 89.7%`，較 R1 的 83.3% 再升 6.4 點；0 Blocker，屬「大致符合」帶，距 90% 門檻約 0.3 點。
- **R2 指出的 2 個回歸風險與最後修正（已套用）**：
  1. compact 月曆事件 icon 因基礎邊框多 1px 框 → compact 規則補 `border: 0`。
  2. coarse pointer 下短事件仍可能重疊 → 碰撞視覺長度在 `(pointer: coarse)` 改 30 分鐘（約 44px），與 `min-height: 44px` 一致。
- **最後一輪 Minor（已套用）**：`.lv-setup-mark` 改 `accent-text` 底＋`label-primary-foreground`（light 5.78／dark 9.62）；每週星期 `fieldset` 加 `tabIndex:-1` 讓錯誤 focus 生效；success toast 被自動關閉且焦點在 toast 時，cleanup 把焦點交回開啟中的 dialog 或 `#lv-main-panel`；對應 source 回歸斷言已補（仍為 client 7 項測試）。
- **交付判斷**：程式與靜態規格層面 **0 Blocker**；R2 獨立計分 89.7%，補上本文件第 5 節（D 區之一項由 PARTIAL 轉 PASS）以同公式估計約 **90.1%**——此為估計、非再次獨立計分。仍不宣稱「已完整驗證」：實際畫面、VoiceOver/NVDA、200% 縮放、真實 dark theme 與觸控裝置未測（見第 7 節）；這些是後續認證的必要步驟，不是已知功能阻斷。
- **R2 仍列 Minor（保留／記錄）**：① 串接 modal 的焦點還原已用 `dialogFocusReturn` 保存跨 modal 觸發元素；由「不可聚焦的日格空白區」開啟時仍會 fallback 到 `#lv-main-panel`，而非日格；② Setup picker 仍無 dirty guard，但關閉 picker 不會清除已輸入路徑（`folderPath` 保留），非資料遺失；③ 成功 toast 4.2 秒自動關閉（已補焦點 fallback；未因 hover/focus 暫停）；④ 錯誤訊息仍置於表單底部（已有 aria 關聯與 focus）；⑤ 載入仍是 spinner；tabs 共用單一 tabpanel；⑥ 測試未覆蓋實機視覺與 SR；⑦ 對比測試以 DSH 0.3.0-rc.4 色票硬編碼，主題改版需同步。

### 5.4 最終定向複查（R3；2026-12-26 00:23 版）與交付判定

`hig-reauditor` 最後一次 targeted 複查（`client.js` 3746 行，含改名與最後 Minor；`npm test` 當時 vault 30/30＋client 7/7，交付後 vault 42/42）：

- **原 3 個 FAIL（C5／T11／A2）與 B1 維持閉合；B2 前次已解；0 Blocker；無新 FAIL。**
- 最後修正均核對：compact 事件框已移除（`border: 0`）；coarse 碰撞 30 分鐘與 44px 一致；`.lv-setup-mark` 改 accent-text＋foreground（5.79／9.63）；每週 fieldset `tabIndex:-1`；success toast unmount 焦點 fallback；`dialogFocusReturn` 保留；改名後 client id／NS／PANEL_ID／API、index ROUTE、package、patch、tests 全部一致（HIG CSS/JS 未改動）。
- **最終獨立計分**：補齊本文件 §5 後 D8 由 PARTIAL → PASS；D 區 5 PASS／3 PARTIAL＝81.3%；合計 **101 PASS／25 PARTIAL／0 FAIL／12 N/A** → `(101 + 0.5×25) / 126 = 113.5/126 = **90.08% ≈ 90.1%**`（若 D6 也以文件涵蓋 A 區判 PASS，約 90.5%）。依 skill 門檻（≥90% 且 0 Blocker）→ **符合 Apple HIG（程式／靜態規格層面，可交付）**；實際畫面、VoiceOver/NVDA、200% 縮放、真實 dark theme、觸控裝置仍未實測，交付註記必須保留。
- **R3 後再補（不改變判定）**：fine pointer 碰撞 20→21 分鐘（消除 0.7px 理論重疊）；補 §5.5 逐畫面規格與尺寸矩陣（對應 D3／D4，獨立計分未再跑；若兩項皆 PASS，同公式估計約 90.5–90.9%）；client 測試補 toastNodes／is-short／historyErrorField 等回歸斷言（仍為 7 項）。
- **仍列 Minor**：同 §5.3 清單；另 fine-pointer 短事件在 200% 縮放、實際字級下的可讀性需目視確認。

### 5.5 逐畫面規格（D3 補強）

| 畫面／狀態 | 目的與入口→出口 | 版面與主要元件 | 回饋與狀態 | 鍵盤／輔助科技 |
| --- | --- | --- | --- | --- |
| Vault setup sheet | 首次無 Vault 時建立／選路徑；成功→Ready，錯誤留在表單 | 表單、路徑輸入＋瀏覽、預覽、錯誤列 | 必填／無效路徑錯誤、busy disabled、picker busy | 初始 focus 路徑輸入；label／aria-describedby；picker 開啟時背景 panel inert；focus trap／Esc |
| 資料夾 picker sheet | 從 setup 選／輸入資料夾；成功回填路徑、關閉回 setup | 路徑輸入、瀏覽、確認／取消 | picker 不可用／失敗訊息；保留已輸入路徑 | 初始 focus、Tab trap、Esc 關閉；dialog 名稱 |
| 行事曆頁 | 檢視整月與今日例行；入口：tab／sidebar；出口：當日 sheet／案件／客戶／個人行程 sheet | 月曆 grid、‹ ›／本月、legend、今日代辦 panel、摘要卡；月曆 chip 含案件／拜訪／個人行程 | 月切換 busy、錯誤 toast retry、空月提示 | 日期 header roving（方向鍵／Home/End）；tablist 方向鍵；搜尋 role=search＋live count；事件 chip 由日 sheet 操作 |
| 當日行程 sheet | 看全天列＋00–24 時間軸；入口：日期 header／日格；出口：案件／客戶／個人行程 sheet／右側新增面板／關閉 | toolbar（今天／前後日／關閉）、右下角 56px「+」FAB（`.lv-day-fab`）、拖曳提示、全天 chips、時間軸事件、短事件單行；新增面板開啟時右側顯示 `.lv-day-sidepanel`（上方分段切換新增行程／新增代辦） | 今日紅線、逾期／task／完成圖示＋aria 前綴、busy aria-busy、錯誤 toast retry；三選一行程錯誤；時間預覽；未儲存切換／關閉確認 | 初始 focus dialog；Tab trap＋toast buttons；Esc（面板開啟時先關面板）；前後日 h2 更新；FAB 為鍵盤入口；面板開啟時焦點 trap 改以整個面板為 root（含切換／關閉）；拖曳為指標增強 |
| 案件頁 | 掃描／搜尋案件；入口：tab；出口：案件 sheet／新增案件 sheet | 摘要、搜尋、狀態排序卡片、空狀態 | 搜尋 live count、leaving 動畫（reduced motion 停用）、busy | 搜尋 type=search＋Esc 清除；卡片 aria-label 含狀態／期限 |
| 新增案件 sheet | 從案件頁建案；出口：儲存關閉／前往客戶／放棄確認 | 客戶 select、標題、下一步、日期／全天時間、備註 | 逐欄 aria-invalid＋error focus、必填、dirty-close、無客戶警告 | 初始 focus 標題；label／error id／required；Tab trap |
| 案件 sheet | 從卡片／日事件開；出口：關閉／查看客戶／查看行事曆 | 操作列（新增下一步／結案）、表單、歷史時間軸（只留修改／刪除；操作列預設隱藏，滑過或鍵盤聚焦該筆才顯示、按鈕與標題同高）、inline 編輯、結案／重開卡 | 逐欄錯誤、historyErrorField／error id／focus、dirty-close、結案／重開確認 | 初始 focus 表單欄位；進度紀錄操作列 hover／focus 顯示（focus-within 可達）；trap／Esc |
| 代辦事項頁 | 依分類看例行；入口：tab；出口：例行 sheet／新增例行 | 搜尋、分類分組、卡片、count、空狀態 | 搜尋 live count、leaving（reduced motion 停用） | 搜尋＋Esc；卡片以 title／meta／repeat 為 aria-label |
| 例行新增／編輯 sheet | 新增／編輯例行；出口：儲存／返回日／關閉 | 名稱、分類 datalist、全天／起訖時間、重複模式／星期 fieldset／間隔／次數／起訖日 | 逐欄錯誤＋focus（fieldset 可聚焦）、dirty-close、不限次數空白放行 | 初始 focus 名稱；TimeSelect aria-label；Tab trap |
| 客戶頁與客戶 sheet | 看／搜尋客戶；出口：客戶 sheet／關聯案件／關聯客戶 | 搜尋、卡片、客戶表單（含關係多選）、拜訪時段、關係膠囊、關聯案件按鈕；拜訪紀錄修改／刪除同樣 hover／focus 才顯示、與標題同高 | 逐欄錯誤（關係 relation-not-found／relation-self）、dirty-close、改名同步提示、拜訪時間驗證 | 初始 focus 姓名；關係 chips／combobox 44px；關聯客戶與案件走 dirty guard |
| 新增行程（右側面板內嵌，三選一） | 從日 sheet 右下「+」或拖曳框選打開；出口：儲存／取消後回日 sheet、切換新增代辦 | `AddEventDialog` 內嵌表單：綁定電台卡（自己／客戶／案件）、客戶或案件 combobox、單一標題、日期、全天／時間、備註；時間軸 `.lv-day-preview`（上下限 `ns-resize` 可拖拉）與 `onTimePreview` 自動捲動；拖曳／拉邊緣靠近畫面上下緣動態自動捲動；時間範圍在時間軸 `.lv-day-axis-callout`（拉動時放大＋實心底框） | 必填客戶／案件／標題／日期、時間順序、伺服器錯誤、dirty-close（切換／關閉／日期切換／事件點擊皆走 guard） | 初始 focus 第一選項；radio 群組有 legend；Tab trap 包含面板切換與關閉；Esc 先關面板；面板開啟時日 sheet 保持可見（桌機並排） |
| 新增代辦（右側面板內嵌） | 面板上方分段切換「新增代辦事項」；出口：儲存／取消後回日 sheet、切換新增行程 | `RoutineDialog` 內嵌表單（沿用名稱、分類 datalist、全天／起訖、重複模式／星期／間隔／次數／起訖日） | 逐欄錯誤＋focus、dirty-close、不限次數空白放行、時間順序 | 初始 focus 名稱；Tab trap；Esc；切換回新增行程時焦點重置 |
| 個人行程 sheet | 從行事曆個人行程開；出口：儲存／列內確認刪除／關閉 | 標題、日期、全天／時間、備註、刪除 | 必填、時間驗證、dirty-close、刪除二次確認 | 初始 focus dialog；danger 文字按鈕＋確認；Tab trap |
| Toast／Loading／Error | 全域回饋與復原；入口：動作失敗／載入；出口：Retry／Close／成功自動關 | toast live region、spinner、error retry | error 永久＋Retry；success 4.2s；關閉時焦點 fallback | role=alert/status；toast buttons 在 modal Tab trap 內可達 |

### 5.6 尺寸、裝置與系統偏好矩陣（D4 補強）

| 寬度／條件 | 版面行為（CSS 來源） |
| --- | --- |
| ≥1181px | 月曆＋今日代辦雙欄（`minmax(0,1fr)`＋260–300px）；摘要 4 欄；sheet 置中；tab 完整 label |
| 981–1180px | 月曆雙欄、今日 panel 收窄至 260–300px；其餘同桌機 |
| 901–980px | 月曆改單欄；摘要仍 4 欄；sheet 仍置中 |
| 641–900px | 摘要改 2 欄；≤720px 起表單 grid 單欄、月曆 compact（日期＋16px 事件記號、無水平捲動）、今日 panel 移至下方、setup 視覺隱藏 |
| ≤640px | 所有 dialog／日 sheet／setup 改底部 sheet 或置中卡片；`dvh` 限高、底部 safe-area padding；表單間距縮小；無 drag handle 誤導 |
| ≤430px | 卡片、代辦、詳情、表單改單欄；日 sheet 右側新增面板改全幅覆蓋（≤900px 起 position absolute inset 0）；tab 間距縮小；toast 換行 |
| ≤360px | 摘要改單欄；tab 文字用 caption |
| `pointer: coarse` | 日時間軸事件 `min-height: 44px`；碰撞視覺區間 30 分鐘；其餘觸控目標 ≥44px |
| 200% browser zoom | 以 rem／flex-wrap／minmax(0,1fr) 與可捲動 sheet 因應；**未實測** |
| 橫向／低高度 | sheet 以 `max-height`＋內部 body 捲動因應；**未實測** |
| safe area | shell／dialog／toast／setup 使用 `env(safe-area-inset-*)` 與 `dvh`（含 vh fallback） |
| Reduce Motion | CSS 全域停用動畫／過渡；JS WAAPI FLIP／search leaving／平滑捲動跳過 |
| Reduce Transparency | overlay 移除 backdrop-filter，改不透明 scrim |
| Increase Contrast | 文字、邊框、狀態文字、control-border 加深；focus 4px；overlay 純色 |
| Dark theme | 全部走 DSH semantic token；對比以 dark 值計算並寫入測試；**未以真實 dark 畫面實測** |

以上 D3／D4 表格為實作對照與文件規格；獨立重審在 R3 時未將 D3／D4 重新計分（仍列 PARTIAL），因此不并入 90.1% 的已核實分數，只作後續交付與實測依據。

### 5.7 交付後功能調整（2026-12-26，HIG 分數未重跑）

安裝後依使用者回饋追加三項調整，HIG 90.1% 的分數對應的是 commit `06a4e34` 以前的程式與文件；以下調整已做 HIG 自檢與靜態測試，但**未再獨立計分**：

1. **今日代辦分類標籤**：`tasksForDate` 的 routine task 帶 `category`；行事曆右側 `.lv-task-tag` 改顯示實際 `分類`（例如「每日例行」），不再固定「例行」；label 12px text-2 on surface 對比 5.56（pass），移除未用 `todo.routine` key。
2. **分類改名**：分類標題（`h3`）內新增 44px 標題按鈕；鉛筆 icon 預設 `opacity:0`，只在 hover／focus-visible／active 浮現（不再常駐圖示）；inline 表單使用 16px `.lv-input`、44px 按鈕、sr-only label、`aria-invalid`／`aria-describedby`、`role=alert`、錯誤 focus、Esc 取消、成功 focus 回新分類標題按鈕；錯誤文字用 danger-text on bg（light 7.48／dark 7.68，pass）；未引入新 modal；歷史紀錄「修改」按鈕同步改用鉛筆 icon。
3. **進度紀錄操作列**：`.lv-history-row` 改 grid（1fr + auto；≤560px 單欄）；當年完成／設為未完成同為 9.25rem 等寬 44px 按鈕，`修改` 固定右欄；`.is-confirming` 才允許 wrap；≤360px 才允許 actions wrap（第十六輪已移除完成／設為未完成，只留修改／刪除，見 item 18）。文字 ≥12px、對比沿用既有 text/semantic token；未新增 raw color。
4. **案件標題列（第二輪回饋，第四輪修正）**：`h2` 改為 `客戶名稱`＋1px 豎線（`aria-hidden`、`--lv-control-border`）＋`案件標題`（與卡片共用 `caseCardText(item).subtitle`；無副標時只顯示客戶）；不使用行程 `next`（下一步行動留在進度紀錄）。`lv-dialog-title--case` flex wrap，兩段皆 `min-width:0`／`overflow-wrap:anywhere`；沿用 T2 標題字級。
5. **新增案件客戶 combobox（第二輪回饋）**：16px 輸入、44px 選項、`role=combobox`／`listbox`／`option`、`aria-expanded`／`aria-controls`／`aria-activedescendant`、`aria-invalid`／`aria-describedby`、鍵盤 ↑↓／Enter／Esc／Tab、點擊外部 settle、selected check、空狀態、焦點視覺沿用 `.lv-input:focus-visible`；Esc capture 對開啟中的 combobox 讓位；未新增 raw color，listbox 用 `--lv-raised`／`--lv-border-strong`／`--lv-accent-soft` 既有 token。
6. **案件卡片（第三輪回饋）**：主標改為客戶名稱、副標為案件標題（舊 `客戶｜類型（險種）` 自動去客戶前綴；同名／空白退回舊類型＋險種或隱藏重複）；沿用既有 `.lv-case-name`（headline semibold）／`.lv-case-sub`（footnote text-2）與單行 ellipsis + `title` 屬性；無新增 raw color、無新增控制項尺寸。`aria-label` 同步改為主標＋副標；搜尋範圍擴至 `type`／`category`。
7. **分類改名自動儲存（第五輪回饋）**：移除兩個 44px 按鈕；表單只剩 16px 輸入框 + sr-only label；blur 自動儲存、Enter 儲存、Esc 取消；錯誤仍 `role=alert`＋`aria-invalid`／`aria-describedby`＋聚焦；`aria-busy` 標示儲存中；不新增 raw color。
8. **客戶分類 A–D（第五輪回饋）**：客戶卡片 pill 沿用 `.lv-status` 24px 高度與 caption 字級，新增 `lv-tier--a/b/c/d` 使用既有 semantic token（A success、B accent、C warning、D fill/text-2）；D 的 `text-2` on `fill` 已加入 ≥4.5 對比測試；編輯欄改原生 `select`（44px、A–D 完整標籤），不新增自訂元件；`title` 與 `aria-label` 帶完整分類說明。
9. **分類改名長按 0.5 秒＋整圈外框環（第六輪回饋，後續調整）**：Apple HIG Context menus 只描述 touch and hold，未規定秒數；UIKit `UILongPressGestureRecognizer.minimumPressDuration` 預設 0.5 秒。初版 1 秒＋底部條；回饋後改 0.5 秒（`CATEGORY_HOLD_MS = 500`），並用 SVG `rect`（`pathLength=100`、`stroke-dasharray:100`、`stroke-dashoffset:100→0`、`.5s linear`）沿整個按鈕外框（inset -3px、`--lv-accent` 2px）跑一圈取代底部條；`stroke` 屬非文字圖形，與 accent 沿用既有 token。按住 0.5 秒才進編輯；pointerdown 起 timer，pointerup／leave／cancel／移動 >10px 取消；`.is-pressing` 顯示鉛筆與環；快速點擊不觸發；鍵盤 Enter／Space 與 AT click（`detail === 0`）立即進入作無障礙替代；`touch-action: manipulation`、`user-select:none`、`-webkit-touch-callout:none`；工具提示說明按住 0.5 秒。
10. **案件編號與 Obsidian 對接（第七輪，第八輪調整）**：新增可選 frontmatter `案件編號`（第八輪改為**預設空白、不自動產生**，移除 `suggestedCaseNumber`）；表單 16px 輸入 + `lv-field-hint`（非控制項、text-2）；卡片副標下 `#案件編號` caption、tabular-nums（12px text-2 on surface 對比 5.56）；dialog 基本資料列顯示；搜尋與 aria 納入；重複／>60 字錯誤聚焦欄位；無新增控件尺寸／raw color。Obsidian 端（正式＋demo）範本、Base、使用說明對齊 Apple HIG Plugin；既有客戶非 A–D `狀態`→`C`（3 筆）、`分類: 例行`→`每日例行`（5 筆），備份 `.tmp/vault-backup-20261226/`。
11. **移除未使用屬性（第八輪）**：案件 `類型`／`tags`、客戶 `title`／`tags` 從 Plugin 寫入、解析、UI、Base、範本、既有正式＋demo 筆記全部移除；所有案件補 `案件編號: ""`；案件 `狀態`、`下一步`/`due`/`events` 與例行欄位保留（Plugin／Full Calendar 使用）；清理前備份 `.tmp/vault-backup-20261226-cleanup/`。UI 無新增控制項；案件卡片 claim 頭像改由標題含「理賠」判斷。
12. **卡片長按 0.5 秒選單＋抖動回饋（第九輪回饋，第十輪調整）**：長按範圍為**案件卡片、客戶卡片、代辦事項卡片**（`HoldCard`；行事曆月曆 chip／當日 chip／時間軸事件已全部移除長按，恢復一般按鈕）。`CARD_HOLD_MS = 500`；按住前 0.07 秒不顯示動畫，0.07 秒起抖動 `lv-card-shake`（±1.4px／±0.35deg、0.1s alternate，`animation-delay:.07s`）；0.2 秒外框環出現（`lv-ring-appear 0s linear .2s forwards`），`rect` 以 `lv-hold-ring .3s linear .2s forwards` 於 0.2–0.5 秒畫完；pointer 移動 >10px／離開／取消會中止。右鍵、鍵盤選單鍵、Shift+F10 為無障礙替代，`title` 提示「按住 0.5 秒或按右鍵開啟選項」。選單 `CardActionMenu` 為固定定位 popover（z-index 9700，高於 dialog overlay、低於 toast／skip link；依 viewport 夾住左右／上下並限制 max-height），`role=menu`／`role=menuitem`、44px 項目、方向鍵／Home／End／Tab／Esc、開啟聚焦第一項、確認時聚焦「取消」、關閉返回觸發卡片或 dialog；背景透明層阻擋誤觸；刪除前二次確認（destructive danger 樣式），失敗留在選單顯示 `role=alert` 可重試。reduced motion 下抖動停用。**第十八輪**：卡片維持外框進度環；清單列改為 `holdVariant: 'line'`，只在列底部跑一條底線進度（`.lv-hold-line`／`.lv-hold-line-fill`，0.5 秒 `scaleX`），不再讓整個列框跑圈（見 item 20）。
13. **案件修改只留三欄、客戶／案件／代辦刪除、代辦表單與關聯案件（第九輪回饋，第十輪調整）**：`EditCaseDialog` 只有客戶 combobox、標題、案件編號（16px `.lv-input`／44px、dirty-close、逐欄錯誤聚焦）；狀態、險種／保單號／聯絡方式不再提供（顯示值維持原狀，狀態由結案／重開控制）。`updateCaseMeta` 只處理 `title`／`customer`／`caseNumber`（含中文鍵），同步 frontmatter 與 H1，不動 events／history／details／狀態／檔名。`deleteCase`／`deleteCustomer`／`deleteRoutine` 皆有二次確認：刪除客戶提示關聯案件數且不 cascade；刪除代辦事項會移除主筆記與所有 `recurringEventId` 對應的 override。`deleteCaseEvent` 後端 API 保留（測試覆蓋）但行事曆 UI 已取消長按，目前 client 不使用。客戶分類 UI 只顯示 A/B/C/D 字母（select／pill／title／aria）；客戶視窗關聯案件未結案顯示「下一個行程 {日期}」（取最近未完成行程；無則「尚未安排下一個行程」）、已結案顯示「已結案」，不顯示狀態文字（`狀態` 欄位仍保留給結案／重開與 Base 排序）。`RoutineDialog` 移除結束日期與 `endRecur`，將「全天」「重複」兩個 44px 勾選項移到開始日期右側（原結束日期位置）；後端同步移除 `endRecur` 並在更新時清除舊欄位。
14. **案件／客戶／代辦事項卡片↔清單切換（第十一輪回饋）**：三頁各加 `ViewToggle`（`.lv-btn-secondary.lv-view-toggle`，既有 44px／focus／token；icon `list`／`grid`、文字「清單」／「卡片」；`aria-label`＋`title`「切換為清單顯示」／「切換為卡片顯示」）。新增 `CaseListRow`／`CustomerListRow`／`renderRoutineRow` 與 `lv-list-view` 直列清單：列為整列按鈕（`lv-list-row` 4 欄 grid、routine 2 欄、min-height 68、hover／active、≤430px 緊湊；仍用 `HoldCard` 長按 0.07s 抖動／0.2–0.5 圓環與選項），保留搜尋過濾、`useSearchLeaving`、`useCardFlip`（簽章加入 view）與 aria；代辦清單仍包在每個分類 section 內，分類標題、件數與長按改名不變，符合「轉直列時仍需分類」。**第十二輪依回饋重做**：清單列改為 Apple inset list 風格（flex、64px、36px 圓形頭像、兩行主文＋單一右側資訊＋chevron，不再 4 欄 grid）；代辦清單改水平看板（各分類同水平並排成一欄，`.lv-todo-board` `overflow-x:auto`＋可見水平捲軸／`scrollbar-width:thin`，←／→ 每次捲 320px，輸入框不攔截），分類標題、件數、長按改名與列都保留。（第十八輪依回饋取消水平看板，改為垂直 Apple 分組 inset list；見 item 20。）
15. **案件／客戶標籤與客戶唯讀詳情、拜訪紀錄（第十二輪回饋；第十四輪調整）**：案件為單一 `標籤`（最多 40 字、可空白），`TagCombobox`（`role=combobox`／`listbox`、`aria-activedescendant`、44px 選項、↑↓／Enter／Esc／Tab、create 選項、失焦 trim）用於新增／修改案件；客戶 `標籤` 改為多選（JSON 陣列），`TagMultiCombobox` 已選徽章置於欄位最上方、選單已選置頂、可移除／Backspace／create。既有標籤由 cases `tag`＋customers `tags` 去重。點擊客戶卡片／列改為**唯讀詳情**（`dl` 基本資料：姓名、分類、多標籤、備註；**不顯示電話與 Email**；**無輸入框**）；**唯讀頁沒有「修改」按鈕**，修改改由長按卡片／清單列選單「修改」直接開 edit 表單（`startEditing`）；返回／取消回唯讀頁，dirty-close 保護 edit 與 visit。「新增拜訪紀錄」按鈕（44px primary）移至「拜訪紀錄」標題同一列右側（`.lv-visit-head`）。`visit` 模式表單（日期、主題必填、重點每行一點）寫入客戶 `## 拜訪紀錄`，資料格式沿用案件 `## 進度紀錄`（`### 日期｜主題`＋`- 項目`），置於「關聯案件」上方；第十六輪依回饋還原日期欄、時間軸圓點與標題，重點內容改為一般文字（見 item 18）；新增 API `addCustomerVisit`，錯誤 `date-invalid`／`title-required`／`title-too-long`／`note-too-long`。
16. **多選標籤與標籤篩選（第十四輪回饋）**：客戶 `標籤` 改為多選（JSON 陣列、每項 ≤40、可空白）；`TagMultiCombobox` 以已選徽章顯示在欄位最上方（可移除、Backspace、create 新標籤），選單已選項目置頂（`kind:'selected'`）。新增 `TagFilter`：案件單選、客戶多選（OR 任一符合）；選單「全部標籤」後**已選標籤排在最上面**、右側顯示件數；44px 選項、`aria-multiselectable`／`activedescendant`、↑↓／Enter／Space／Esc／Tab、外部點擊關閉；按鈕顯示目前摘要並以 accent 樣式表示已套用；無標籤時 disabled。篩選與搜尋可疊加，空結果有 `filter.empty` 提示與 `filter.results` 播報；已選標籤順序保留。客戶唯讀詳情改為不顯示電話／Email（修改表單仍保留），並把「新增拜訪紀錄」按鈕移到「拜訪紀錄」標題同一列右側（`.lv-visit-head`）；移除頂部動作列。
17. **案件／關聯案件排序（第十五輪回饋；拜訪呈現見 item 18）**：第十五輪曾把拜訪改成無圓點純文字，**第十六輪依回饋還原時間軸圓點／日期欄／標題**，只保留內容為一般文字。案件卡片／清單與案件挑選 dialog 改用 `sortCasesByProximity(cases, today)`：已結案最下；未結案依 `caseNextSchedule`（最早未完成行程，無 events 用 `due`）與今天的天數絕對差由小到大（最近者最前），同距離時較早日期在前、再比時間與標題；無日期者排在有日期者之後。客戶關聯案件以同一函式排序（`orderedLinked`），`linkedCaseMeta` 共用 `caseNextSchedule`；不再依 Base 狀態 `groupOrder` 分組。
18. **進度紀錄只留修改／刪除；拜訪可逐筆修改／刪除（第十六輪回饋）**：案件進度紀錄（行程紀錄與純歷史紀錄）移除「完成／設為未完成」按鈕、確認完成、完成／未完成錯誤與 `is-completed`／打勾／綠色圓點完成視覺；每筆只剩「修改」與「刪除」。刪除先顯示列內確認（`dialog.confirmDeleteRecord`：取消／刪除），行程紀錄呼叫 `deleteCaseEvent`（同步刪行程與對應進度），純歷史呼叫新 `deleteHistoryRecord`（`hist-…` ID）；失敗顯示 `dialog.deleteError`。已結案案件維持唯讀（不顯示操作），重新開啟後可修改／刪除。後端 `completeCase`／`uncompleteCase`／`toggleHistoryRecord` API 保留相容但 UI 不再呼叫。拜訪紀錄改回 `.lv-history-list`／`.lv-history-item`／`.lv-history-date`／`.lv-history-main` 時間軸（**保留日期欄、標題前圓點**），但內容以 `.lv-visit-body`＋`<p class="lv-visit-line">` 呈現（無 `lv-history-bullets`／項目符號）；每筆右側有「修改」（`openVisitEdit` 進 visit 表單預填，`updateCustomerVisit`）與「刪除」（列內確認 `customers.confirmDeleteVisit`，`deleteCustomerVisit`），成功更新 snapshot 並 Toast；失敗 `customers.visitDeleteError`／`visitError`、`visit-not-found` → `customers.visitNotFound`。刪除按鈕用 danger token（`.lv-history-action-btn--delete`、`.lv-history-confirm-btn`）；新增 `trash` 圖示。
19. **進度內容一般文字化與最新紀錄編輯後返回（第十七輪回饋）**：案件進度紀錄（行程備忘與純歷史條目）內容改為一般文字 `.lv-history-body`＋`<p class="lv-history-line">`，移除 `.lv-history-bullets`／項目符號；時間軸日期欄、圓點與標題不變，資料格式不變。修正編輯行程紀錄（時間軸最上方的近期紀錄）儲存後仍停在 inline 表單的問題：`submit` 成功且 `formMode === 'edit'` 時執行 `setFormMode('none')`＋`setEditingEventId(null)`＋清除錯誤，回到原本案件詳情；純歷史 inline 編輯原本已在成功後 `setHistoryEditId(null)`，兩者行為一致。
20. **清單列底線長按與代辦清單 Apple 分組重新設計（第十八輪回饋）**：
   - **清單列長按回饋**：`HoldCard` 新增 `holdVariant`（預設 `ring`；`line` 用於 `CaseListRow`／`CustomerListRow`／`renderRoutineRow`）。清單列按住時不再畫整個列的外框 SVG 環，只在列底部顯示 2px accent 底線進度（`.lv-hold-line`／`.lv-hold-line-fill`，0.5 秒 `scaleX(0→1)` 線性，與 500ms 長按同步；左右各內縮 16px，≤430px 內縮 12px）；保留 0.07 秒起抖動、0.5 秒開選單、右鍵／鍵盤替代與「按住 0.5 秒」提示。卡片版（案件／客戶／代辦卡片）仍用外框進度環；分類標題長按改名仍用小型按鈕外框環。
   - **代辦清單重新設計（Apple HIG：Lists and Tables／inset grouped list）**：移除水平看板 `.lv-todo-board`、水平捲軸（`::-webkit-scrollbar`／`scrollbar-width`）、`scroll-snap`、←／→ 橫向捲動（`handleBoardKey`、`role=region`、`tabIndex`、`todos.boardAria`）。清單模式改為垂直 `.lv-todo-groups`（`flex-direction: column`、24px 組距）：每個分類一個 `.lv-todo-group`，上方 `.lv-todo-group-head` 是次要色 13px semibold 分類小標題（可長按改名／Enter／Space fallback、44px 觸控高）＋透明件數；下方 `.lv-list-view.lv-todo-group-list` 圓角分組容器（`--lv-border`、1px 邊＋`--lv-shadow-card`）；每列 `.lv-list-row.lv-routine-row` 高 64px、左側 36px `.lv-routine-icon` 圓形 accent-soft 圖示（`checklist`）、兩行主文（名稱＋時間／日期／重複方式）、右側 chevron，列間以 `::after` 內縮 64px（≤430px 52px）1px `--lv-divider` 分隔線，不再有外框環；垂直捲動，卡片模式不變；搜尋／離開動畫／FLIP／鍵盤焦點／長按刪除保留。設計依據：Apple HIG 對清單建議使用系統清單語彙（grouped inset list、分段標題、內縮分隔線、44px 觸控列、chevron、次要色後設資訊），語意 token 全部沿用 `--lv-*`／`--dsw-alias-*`，無 literal color；圖示以 accent-soft 低對比承載分類辨識，不單靠顏色傳遞狀態。
   - **驗證限制**：browse relay offline、DSH Web 未登入，本輪仍以 static 測試＋CSS／結構檢查驗證，未截圖／VoiceOver。
21. **行事曆月檢視優化（第十九輪回饋）**：
   - **客戶優先 chip**：月曆案件 chip 不再以時間開頭；`.lv-event-name` 改 flex，`.lv-event-customer`（semibold、primary text）先佔位，`.lv-event-sep`（·）與 `.lv-event-title`（flex:1 1 0、caption、secondary text）只在空間足夠時出現並可省略；`nextLabel` 取案件的行程標題（`caseEvent.next`，缺省退回案件標題）；時間只留在 `title` 與 aria-label（順序：客戶 → 行程標題 → 時間 → 狀態）。
   - **緊湊 Apple 月曆日期格**：日期上方留白由 padding 8px＋44px head 縮至 padding 4px 6px 6px＋30px head；今天不再顯示「今天」文字 pill，改為 28px accent 實心圓日期＋格的 accent 邊框（aria-label 仍含今天）；無代辦／無事件時不渲染整個容器；`.lv-day-tasks` gap 1px、margin-top 0、min-height 0，`.lv-day-more--button` 22px；`.lv-day-events` gap 3px、margin-top 2px；`.lv-event` 26px、padding 2px 6px、無邊框、以 `--lv-fill`／語意 soft 底與 12px mark／6px dot 呈現；`.lv-event-more` 20px。月／週格線 gap 6px、weekdays gap 6px margin-bottom 4px。
   - **容量與互動**：`shown = dueEvents.slice(0, 3)`（原 2），超過顯示「另有 N 件」；more 按鈕由開第三筆改為**開啟當日行程**，`hiddenSummary` 彙總隱藏項的客戶＋標題作為 tooltip／aria；代辦 1–2 條直接文字、>2 條顯示 `+N 項代辦事項`（22px 列內按鈕）；still 44px 可點入口為整格（點格開當日行程）與手機日期 head；高對比模式補 `.lv-event` 1px 邊框。
   - **HIG 取捨（誠實記錄）**：月份檢視屬高密度資訊畫面，使用者要求縮小留白以容納更多項目，故桌面事件 chip 26px、日期 head 30px 低於一般 44px 觸控建議；主要操入口維持整格大型可點區與日檢視 sheet，事件 chip 為次要快捷（滑鼠／鍵盤），手機維持 16px 圖示與 44px day-head。列為已知取捨，未做 live 觸控／VoiceOver 實測；語意 token 與對比沿用既有 `--lv-*`／`--dsw-alias-*`，無 literal color。
22. **標籤刪除與 Double Check（第二十輪回饋）**：`TagCombobox`、`TagMultiCombobox`、`TagFilter` 三個既有標籤列新增垃圾桶按鈕（`.lv-combobox-option-delete`／`.lv-tag-filter-option-delete`，32px 視覺＋`::after` 外擴 6px、danger hover、`aria-label=tags.deleteAction`）；`TagMultiCombobox` 僅 `existingTags`（全域既有標籤）可刪，新輸入的已選標籤只提供本地移除；鍵盤在選單開啟且 active 為可刪標籤時按 **Delete** 觸發（listbox 焦點留在輸入框／篩選鈕，因此不把垃圾桶放進 Tab 序列）。按垃圾桶**不直接刪除**：`useTagDelete` 先 `begin(tag)` 進入確認狀態，下拉面板改顯示共用 `TagDeleteConfirm`（`role=alertdialog`、`aria-modal=false`、`aria-labelledby` 標題 `tags.deleteTitle`、`aria-describedby` 說明 `tags.deleteDesc`；「取消」secondary＋「刪除」danger 44px；`busy` 顯示 `menu.deleting`；錯誤 `role=alert` 留在面板），只有按「刪除」的 `confirm()` 才呼叫 `onDeleteTag`。確認面板開啟時 focus 移至取消鈕、Tab 在兩鈕間循環、Esc 取消並把焦點還回輸入框／篩選鈕（`TagFilter` 回到觸發鈕）；輸入框 `aria-expanded` 轉 false、`aria-controls` 省略，`onBlur` 以 `del.ref.current` 防止關閉（`TagFilter` 外部點擊會取消）；成功後 `TagCombobox` 清除相同選值／查詢、`TagMultiCombobox` 過濾已選、`TagFilter` 過濾已選篩選並關閉。Workbench `deleteTag` 呼叫新 API `action:'deleteTag'`、更新 snapshot、Toast `notice.tagDeleted`，`tag-not-found` 對應 `tags.notFound`。後端 `deleteTag` 只移除所有案件（改 `標籤: ""`）與客戶（JSON 陣列 filter）中的該標籤，不刪案件／客戶；`tag-not-found`／`tag-required` 且失敗不改任何檔。提示文字同步補充垃圾桶／Delete 與會先確認。
   - **HIG 備註**：雙重確認符合破壞性操作預期；危險動作以 `--lv-danger-*` 語意色＋文字「刪除」雙重提示，不單靠顏色；錯誤留在面板可重試；48 小時內未實測 VoiceOver，aria 角色與焦點流以 static 守則檢查。
23. **三選一行程、客戶關係與時段（第二十一輪回饋）**：
   - **日 sheet 與三選一**：移除日 sheet 的「新增案件」按鈕與案件 picker，動作列只留「新增行程」（primary）與「新增代辦事項」（**第二十二輪已改為右下角「+」與右側面板，見 item 24**）；`AddEventDialog` 以三個廣播卡（`self` 自己／行政、`customer` 客戶拜訪、`case` 案件行程）三選一，radio 為原生 input＋icon＋文字說明，不以顏色單獨表意。客戶選項用 `CustomerCombobox`；案件選項用 `CaseCombobox`（顯示客戶｜案件標題、狀態／案件編號），選案件後以 `event.caseCustomer` 顯示由案件帶入的客戶；**全程只有一個必填「行程標題」欄位**，不再有第二步驟或第二個進度標題。儲存依綁定呼叫 `addSelfEvent`／`addCustomerVisit`／`addCaseEvent`；成功回日 sheet 並 Toast；表單 dirty-close、逐欄錯誤、伺服器錯誤留在表單。
   - **框選時間**：日 sheet 時間格（`.lv-day-track--selectable`）以 pointer 拖曳框選 15 分鐘對齊的時段（`.lv-day-drag` 選取範圍、放開即開啟已預填日期／非全天／起訖的行程表單；點一下空白處預設 1 小時；**第二十二輪改為打開右側面板，見 item 24**）。只允許非觸控 pointer（`pointerType === touch` 直接返回），避免與捲動衝突；觸控與鍵盤仍走「新增行程」按鈕，按鈕有 `day.dragHint` 提示。事件按鈕上的 pointerdown 會被忽略，不影響原本點擊。
   - **時段與自動 +1 小時**：`timeAfterOneHour` 將開始時間 +60 分（上限 23:55）；案件行程／新增案件／案件歷史編輯／代辦事項／拜訪紀錄／新增行程／個人行程的開始時間 onChange 全部連動結束時間；既有驗證仍要求結束晚於開始（`dialog.errorTime`），後端 `normalizeTimeInput` 同步回 `time-order`。代辦新表單預設 09:00–10:00。
   - **個人行程**：`行程/YYYY-MM-DD <標題>.md`（frontmatter `binding: self`、`id`、`title`、`date`、`allDay`、`startTime`、`endTime`、`createdAt`；`# 標題` 後為 note）。`SelfEventDialog` 可修改並以列內二次確認刪除（danger 按鈕）；行事曆 chip 以「個人 · 標題」呈現，點擊開啟該行程。新增／修改／刪除 API 回傳 snapshot；改名／改日期安全改名遇碰撞加後綴。
   - **拜訪行程**：客戶拜訪表單加入全天／起訖時間（預設全天；取消勾選才顯示時間），`addCustomerVisit`／`updateCustomerVisit` 寫入 `<!-- lv-record:visit-... done:true allDay:false startTime:.. endTime:.. binding:customer -->`；無 metadata 的舊拜訪讀為全天、更新時保留時段。客戶拜訪納入月曆與日 sheet（`calendarEntriesForDate`），點擊開啟客戶頁；既有 39 筆 demo 拜訪（含 7 筆指定新拜訪）都會出現在行事曆。
   - **客戶關係**：客戶 frontmatter `關係: [[姓名]]`（Obsidian wiki link）；`CustomerMultiCombobox` 多選既有客戶（不提供 create、排除自己／改名中的名字、可搜尋、44px 選項）；`CustomerDialog` 表單新增「關係（選填）」，唯讀頁基本資料顯示可點 `.lv-relation-link` 直接開對方客戶。後端 create/update/rename/delete 雙向同步：A 加 B、C → B、C 各加 A；移除 B → B 移除 A；家庭 >2 人兩兩建立即可；改名更新其他筆記的 `[[舊名]]`；刪除從其他關係移除；改名＋移除同一儲存的 stale link 已修正並有測試。
   - **資料／Agent 綁定**：`binding` 明寫於三處——`行程/*.md` 的 `binding: self`、客戶拜訪 marker 的 `binding:customer`、案件 `events[]` 的 `binding: case`（legacy 事件正規化為 case）。README／plugin README／使用說明新增對照表：自己＝不需拜訪或案件進度；客戶＝只需拜訪紀錄；案件＝要加案件進度追蹤（客戶由案件帶出；若另要拜訪紀錄，用同一標題日期補記，不重打標題）。
   - **Demo 範例**：`demo-vault` 新增 14 位客戶（共 20 位）與對稱家庭／夫妻關係（王、林、張、郭、陳、趙六家；陳家 4 人兩兩互連）；新增 `行程/` 6 筆個人行程、7 筆指定新拜訪（另加新客戶示範拜訪），全為假資料；既有 6 案件不動。**後續依使用者回饋**（2026-12-26）：正式 Vault `/mnt/hdd/壽險行事曆Vault` 先前只有 4 位客戶，因此先備份（`.tmp/vault-backup-20261226-real-20customers/vault`）再把 16 位新客戶（共 20：王／林／張家各 3、陳家 4、郭／李／趙夫妻、周小姐）、關係、7 筆新拜訪與 6 筆個人行程寫入正式 Vault；既有 4 位客戶資料、5 件案件、例行與每日保留，並更新 `首頁.md`。
   - **HIG 備註**：新控制項沿用 44px 觸控（radio 卡、combobox 選項、relation 連結 44px、表單按鈕）；框選為指標增強且不取代按鈕；danger 刪除有二次確認；錯誤在表單內 `role=alert`；未實拍／VoiceOver 實測，拖曳手勢與關係雙向仍以 static 測試＋snapshot 驗證。
24. **日 sheet 右下角「+」與右側新增面板、時間預覽（第二十二輪回饋）**：日 sheet 移除動作列（不再有新增行程／新增代辦／新增案件按鈕），改在日行程右下角放 56px 圓形「+」懸浮按鈕（`.lv-day-fab`、`day.fabAria`＝「新增行程或代辦事項」；`background: var(--dsw-alias-button-primary-fill)`、`color: var(--dsw-alias-label-primary-inverted)`、accent 邊框與陰影；hover／active 縮放、reduced motion 停用動畫）。
   - **右側面板不關日 sheet**：點「+」呼叫 `openPanel('event')`，`DayDialog` 加上 `has-sidepanel`，桌機 `.lv-day-modal` 轉為 flex row、寬 `min(1260px, 100%)`、主日行程與 400px `.lv-day-sidepanel` 並排；≤900px 面板 absolute 覆蓋整個日 sheet。面板上方 `.lv-segmented` 以原生 button＋`aria-pressed` 切換「新增行程」／「新增代辦事項」，右側是關閉按鈕（`panel.aria`／`panel.switchAria`／`panel.closeAria`）。
   - **沿用既有表單**：`AddEventDialog` 與 `RoutineDialog` 新增 `embedded` 模式，只渲染 `lv-day-panel-form`（不開第二層 overlay/modal）；三選一、客戶／案件 combobox、單一標題、日期、全天／時間、備註，以及 routine 全部欄位沿用。Workbench 移除 `addEvent` 狀態、`openAddEvent`／`closeAddEvent`／`saveAddEvent` 與獨立 `AddEventDialog` modal；改由 `submitAddEvent` 儲存，`saveRoutine` 供面板與既有 modal 共用；儲存成功由面板關閉（`closePanel`），日 sheet 保持開啟。
   - **dirty 與焦點**：面板內嵌表單把 `guard` 寫入 `panelGuardRef`，切換模式、面板關閉、日 sheet 標題列（今天／前後日／關閉）、點擊行程事件與點 overlay 背景都先走 `guard.request(...)`；有未儲存內容時顯示既有 `DiscardConfirm`（留在面板內、可被 Tab 到）。`useDialogLifecycle` 新增第 4 參數 `lockScroll`，內嵌表單 `lockScroll=false` 不鎖日時間軸捲動；`focusRootRef` 指向整個 `.lv-day-sidepanel`，Tab trap 包含上方切換鈕與關閉鈕；日 sheet 的 lifecycle 在面板開啟時停用（Esc 由面板處理：先確認 dirty，再關面板；面板關閉後焦點回「+」）。
   - **時間預覽與自動捲動**：`AddEventDialog`／`RoutineDialog` 以 `onTimePreview({ date, allDay, startTime, endTime })` 回報；`DayDialog` 只在 `date === day.date && allDay === false && end > start` 時於 `.lv-day-track` 畫出 `.lv-day-preview`（accent 虛線框、`--lv-accent-soft` 底、顯示 `HH:MM–HH:MM`、`aria-hidden`），top／height 依分鐘數即時更新；開始／結束時間或全天狀態變更時，`.lv-day-scroll` 以 getBoundingClientRect 將預覽框置中捲動（`prefersReducedMotion()` 時 `auto`，否則 `smooth`）。改日期到其他天或切全天時預覽隱藏；拖曳框選也直接打開同一個右側面板並帶入時段。**面板已開啟時仍可直接拖曳**：`handleTrackPointerDown` 不因 `panelMode` 提早返回，放開後以 `runWithPanelGuard(() => openPanel('event', ...))` 重開面板（未儲存內容先走 `DiscardConfirm`）；拖曳期間 `hasPreview` 加 `!drag` 暫時隱藏舊預覽框，`.lv-day-drag-hint` 持續顯示。
   - **HIG 備註**：「+」56px、分段切換 44px、面板關閉與選項皆 ≥44px；不做 Apple 沒有的浮動按鈕堆疊，只保留單一主要新增入口；狀態以 `aria-pressed`＋底色＋文字呈現，不單靠顏色；預覽為表單時間的視覺輔助且不攔截指標；面板切換與關閉有未儲存確認；`≤900px` 面板全覆蓋避免雙欄擠壓。**尚未**在已登入 UI 實拍、量測實際捲動手感或 VoiceOver；以 static 測試＋既有 59/59 後端快照與 21/21 前端測試驗證。
25. **進度／拜訪紀錄操作列滑過才顯示、與標題同高（第二十三輪回饋）**：案件進度紀錄（行程事件與純歷史紀錄）與客戶拜訪紀錄的「修改／刪除」改為**預設隱藏**，滑過該筆紀錄（`.lv-history-event-item`）或鍵盤聚焦（`:focus-within`）才顯示。純歷史紀錄列與拜訪列補上 `lv-history-event-item`（拜訪為 `lv-history-item lv-history-event-item lv-visit-item`），三種列共用同一組規則：在 `@media (hover: hover) and (pointer: fine)` 下 `.lv-history-event-actions:not(.is-confirming)` 為 `opacity: 0; pointer-events: none; transition: opacity .12s ease`，`.lv-history-event-item:hover .lv-history-event-actions`／`:focus-within` 還原為 `opacity: 1; pointer-events: auto`；`.is-confirming` 不受隱藏規則影響。
   - **不把詳細內容往下擠**：`.lv-history-action-btn`／`.lv-history-confirm-btn` 及確認列內的 `.lv-btn-small` 由 44px 改為 `height: calc(var(--lv-font-body) * var(--lv-leading-body))`（與 `.lv-history-title` 的 `font-size: var(--lv-font-body); line-height: var(--lv-leading-body)` 同高、`min-height: 0`、12px 字、膠囊圓角、`padding: 0 var(--lv-space-2)`）；`.lv-history-row` 維持 `minmax(0,1fr) auto`，≤560px 不再改成單欄（只縮 gap），操作欄留在標題右側。列高因此由標題行決定；按鈕無論顯示或隱藏都不改變列高，下方 `.lv-history-body`／`.lv-visit-body` 不會被擠下去。
   - **無 hover 裝置**：`@media (hover: hover) and (pointer: fine)` 之外（觸控／無 hover），按鈕維持常顯，避免無法透過 hover 發現操作；鍵盤 Tab 進入操作列時 `:focus-within` 會顯示；確認狀態常顯。
   - **HIG 取捨**：依回饋縮成與標題同高（視覺高度約 23px，低於一般 44px 觸控建議）；桌面以滑過顯示、鍵盤聚焦可達；觸控裝置維持常顯但按鈕也較小，需在實機再確認是否接受。未在已登入 UI 實拍／VoiceOver 實測；以 static 測試＋既有 59/59 後端快照與 21/21 前端測試驗證。
26. **時間框上下限拖拉、動態邊緣自動捲動、時間範圍移到時間軸（第二十四輪回饋）**：
   - **上下限拖拉**：`.lv-day-preview`（表單時間的虛線預覽框）內新增兩個隱形把手 `.lv-day-preview-handle--start`（`top: -5px`）／`--end`（`bottom: -5px`），高 14px、`pointer-events: auto`（父層預覽 `pointer-events: none`）、`cursor: ns-resize`、`touch-action: none`，hover／active 時中央顯示 28×3px accent 抓手；滑鼠靠近框的上下緣即變為上下調整游標，按住即可拖拉改變開始／結束時間（限非觸控 pointer；觸控仍用時間欄位）。`startResize` 計算游標相對軌道的分鐘與邊緣 offset（點在把手內任一位置都不會跳動），拖曳以 5 分鐘對齊、最短 5 分鐘；`handleResizePointerMove` 與 rAF 直接更新 `preview`（不先改表單），放開時若時間變動以 `timeSync`（nonce＋startTime／endTime）讓內嵌 `AddEventDialog`／`RoutineDialog` 的 useEffect 更新開始／結束欄位（dirty 生效，事件表單與代辦表單皆可拉）；取消還原 orig；開啟／切換／關閉面板清除 `timeSync` 防止舊值覆蓋新表單。
   - **動態邊緣自動捲動**：建立選取或拉上下限時啟動 `requestAnimationFrame` 迴圈（`startAutoScroll`／`autoScrollStep`／`stopAutoScroll`）；`recordPointer` 以時間差平滑游標垂直速度 `vy`；`edgeScrollSpeed` 以 `.lv-day-scroll` 可視範圍的上下 `zone = min(72, max(40, height*0.22))` 計算：靠近邊緣（factor ≤1）為 `5.5 × inside^1.8` 的慢速；拖到畫面外為 `min(46, 5.5 + (factor-1) × 24)`，依超出距離連續加速；再乘 `1 + min(2.4, |vy| × 0.55)` 隨移動速度動態加成，每幀以實際 dt 換算位移（非固定兩段速度）。捲動後立即 `applyPointerTime` 重算選取分鐘（建立選取用 15 分鐘對齊；拉邊緣用 5 分鐘）；`pointer capture` 讓游標移出日 sheet 仍持續；放開／取消／關閉面板／unmount 停止。
   - **時間範圍移到時間軸**：移除 `.lv-day-preview-label`（框內不再顯示時間）；`.lv-day-grid` 改 position relative，新增 `.lv-day-axis-callout`（`left: 0` 覆蓋左側時間軸、`z-index: 6`、`pointer-events: none`、`aria-hidden`），內容為 `HH:MM–HH:MM`（tabular-nums）。閒置預覽為 `--lv-surface` 底色小膠囊，置中於預覽框；拖曳建立時顯示 pointer 邊、拉上／下限時顯示被拉的邊，`calloutActive = Boolean(drag || resizeEdge)` 加上 `.is-active`：字級放大到 `--lv-font-headline`（17px）、改用主按鈕實心色底框（`--dsw-alias-button-primary-fill`／`--dsw-alias-label-primary-inverted`）與 accent 陰影；top clamp 20–2092px 不超出 24 小時軌道。
   - **HIG 備註**：把手是純指標增強（`aria-hidden`），時間輸入仍由表單下拉選單與鍵盤可達；游標與抓手在 hover 才顯示；拉動時數字放大、實心對比底框符合「拖曳中清楚可見」；自動捲動為功能性動作，reduced-motion 不關閉（仍由使用者拖曳觸發）。把手命中高度約 24px 低於 44px 觸控建議（只支援滑鼠／觸控筆，且要貼合上下限）；未在已登入 UI 實拍、量測實際捲動手感或 VoiceOver，以 static 測試＋既有 59/59／21/21 驗證。

27. **左側 DSH 對話面板（第二十五輪回饋，與 plugin 並排）**：使用者希望操作 plugin 時左側也有一個較窄的 DSH 介面，一邊操作、一邊與 Agent 對話協作。Workbench 改為 `.lv-workbench` flex 版面：左側 `.lv-dsh-dock`（預設 340px）＋`.lv-dsh-resizer`，右側 `.lv-page-scroll` 才是 plugin 捲動區；`.lv-page` 在 ready 狀態加 `.has-workbench` 才鎖住外層捲動（loading／error／setup 仍可外層捲動），modals 仍固定於整頁，modal 開啟時 `shellRef` 指向 `.lv-workbench` 使其（含對話面板）`inert`／`aria-hidden`。
   - **真正內嵌 DSH Conversation**：Client 以 `renderSlot('lifevault.applehig.chat', ...)` 渲染註冊在 `main` 子 slot（`scope: 'session-maybe'`）的 `LifeVaultDshChatHost`；host 以官方 `renderFactorySlot('conversation.content', { variant: 'embedded', phase, hero: false, onWorkspaceSelected }, { slots: { views: LifeVaultFixedChatView } })` 內嵌目前選取 Session 的對話（`views` 固定 `conversation.session` 的 `chat` view），不是另做的假聊天。phase／hero 推算比照 DSH `dsh-client-ui-subagent` 的 embedded 用法：`useSession`、`useConversation`、`useSessions`；完全沒有選取 Session 時顯示空狀態（`.lv-dsh-empty`）與「開啟完整對話」按鈕（`ctx.layout.selectPanel(null)`）；既有空白 Session 以 `hero: true` 內嵌 DSH hero／workspace picker，`onWorkspaceSelected` 的安全 fallback 先導向完整對話（不在 dock 內直接 `openWorkspace`，避免面板被保留設定或導覽覆蓋）。Client `inject` 加 `layout`，manifest 加 `@deepseek-ai/dsh-client-ui-chat`，確保 chat view 與 layout 服務載入。
   - **開關、寬度與持久化**：頁首新增 44px `.lv-dsh-toggle`（icon `chat`、`aria-expanded`／`aria-controls="lv-dsh-dock"`、作用中 accent 樣式、tooltip 說明收合／開啟）；面板列有重新整理、展開完整對話（`arrowUpRight`）與關閉。`.lv-dsh-resizer` 是 11px 命中區的垂直 `role=separator`（`aria-orientation=vertical`、`aria-valuemin=300`／`aria-valuemax=480`、`aria-valuenow`、Pointer Events＋setPointerCapture、`touch-action:none`；←／→ 每次 16px、Home／End 到 300／480）；`localStorage` 記住展開狀態（`dsh.lifevault.applehig.chatDock`）與寬度（`...chatDockWidth`）；首次在 ≥1180px 視窗預設展開，窄視窗預設收起。
   - **窄版與版面讓位**：≤900px 面板改為絕對定位左側覆蓋抽屜（`min(var(--lv-dsh-width), 88vw)`、sheet 陰影、z-index 41）＋`.lv-dsh-scrim`（z-index 40，點擊收起），resizer 隱藏；桌機 ≥901px 且 `.has-dsh` 時 `.lv-shell` gutter 縮為 24px、`.lv-month-layout` 改單欄、`.lv-stats` 改兩欄，避免 plugin 被面板擠壓。原 `.lv-page` 的 `overflow-y:auto` 移到 `.lv-page-scroll`；`scrollIntoView`／捲動維持在 plugin 區。
   - **隔離與高度**：因 DSH Conversation 也位於 `.lv-page` 內，頁面級元素 reset（button font-size／line-height、focus-visible、disabled、aria-busy、字體）加上 `:not(.lv-dsh-dock *)`，不改寫 DSH 原生控件；`.lv-dsh-dock` 設定 DSH content 字級（`--dsh-content-font-size`）與行高；`.lv-dsh-chat > [data-slot-factory]` 以 `display:flex !important` 撐滿（覆蓋 Factory anchor 的 inline `display:contents`），確保 embedded Conversation `.root`（height 100%）填滿面板。
   - **HIG 備註**：面板開關、面板列圖示與 resizer 都有可見焦點與可及名稱；分離器可用鍵盤調整；收合狀態與寬度持久化；窄版以覆蓋抽屜避免雙欄不可用，背景 scrim 可關閉；對話本身沿用 DSH 原生元件與主題 token。**取捨**：resizer 命中 11px（低於 44px，可改鍵盤）；面板內對話高度／composer 選單／焦點是否被 `body` 層 z-index 或 `inert` 影響、實際側欄寬度與 200% 縮放，**尚未**在已登入 DSH UI 實拍／VoiceOver 驗證；目前僅以 static 測試、DSH 原始碼比對與既有 59/59 後端測試確認。

28. **月曆每日格固定同高、從行事曆開客戶卡片關閉回行事曆（第二十六輪回饋）**：
   - **每日格固定同高**：`.lv-month` 新增 `grid-auto-rows: 186px`（桌機）；`.lv-day` 由 `min-height: 112px` 改為 `height: 100%; min-height: 0; overflow: hidden`，`.lv-day-head`／`.lv-day-tasks`／`.lv-day-events` 加 `flex: none`，不再讓行程或代辦較多的日期把格子撐高；內容維持既有上限（3 件行程＋「另有 N 件」、代辦 1–2 條或 `+N` 按鈕），桌機最大配置（2 條代辦＋3 行程＋另有 N 件）約 184.4px，186px 可完整容納。`≤720px` 列高 96px（手機標記最多 2 列，44px head＋2×20px 標記＋gaps 約 94px）；`≤430px` 列高 118px（窄手機 3 個標記改 3 列，44＋60＋8＋4＋2＝118px）。`align-items: center` 維持手機日期置中；日格鍵盤焦點框加 `.lv-month .lv-day-head:focus-visible { outline-offset: -3px; }`，避免被 cell 的 `overflow: hidden` 裁掉。
   - **開客戶卡片不再先跳客戶頁**：抽出 `openCustomerDialog(id)`（關閉案件詳情狀態、`setCustomerStartEdit(false)`、設定 `openCustomerId`，**不改 `page`**）；`showCustomer(id)` 改為 `openCustomerDialog(id); setPage('customers')`。月曆頁與日 sheet 的 `onOpenCustomer` 都改呼叫 `openCustomerDialog(id)`，因此客戶卡片背後的頁面仍是行事曆，`closeCustomer` 只清 customer 狀態、不再需要切回；從案件詳情點客戶等其他入口仍走 `showCustomer(id)` 切到客戶頁（維持原行為）。
   - **HIG 備註**：固定格高符合月曆網格對齊與可預期掃視；代價是行程較少的日子保留較多空白，但不再因其他列高不同造成錯位；超量內容仍以摘要／`+N` 呈現而非無限增高，手機欄高依可用寬度覆蓋最多 3 個狀態標記。未在已登入 UI 實拍實際高度／格內留白或 VoiceOver；以 static 測試（23/23，新增固定列高／窄版列高／焦點框與行事曆客戶回頁守則）＋既有 59/59 後端測試驗證。

29. **月格近正方形、代辦 chip 有框且不顯示時間（第二十七輪回饋）**：使用者回饋桌機 186px 太高，手動加入的代辦在月曆只有文字沒有框，且代辦時間不應成為月曆標題的一部分。
   - **近正方形格高**：`.lv-month` 的 `grid-auto-rows` 由 186px 降為 **114px**；`.lv-day` 改 `gap: 2px; padding: 2px 5px`；`.lv-day-head` min-height 28px；`.lv-day-tasks`／`.lv-day-events` `gap: 2px; margin-top: 0`。月曆 chip 改 `height: 18px; min-height: 18px; padding: 0 5px; font-size: var(--lv-font-caption)`；4 列 chip 為 4×18＋3×2＝78px，加 28px head、2px gap、4px 垂直 padding、2px border 剛好 114px。以月格寬約 90–125px 計，高寬比由 186/90–125（2.07–1.49）降到 114/90–125（1.27–0.91）。手機 `≤720px` 列高 96px、`≤430px` 120px（`.lv-day` gap 2 後：head 44＋gap 2＋2 列記號 44／3 列 68＋padding 4＋border 2＝96／120）；手機 `.lv-month .lv-event` 固定 `height: 20px; min-height: 20px`，維持 16px 記號。
   - **代辦改用有框 chip**：`MonthDayCell` 不再用純文字 `.lv-day-task`；1–2 筆代辦以 `shownEvents = entries.slice(0, 3)`、`taskBudget = Math.max(0, 4 - shownEvents.length)` 分配，`shownTasks` 輸出 `.lv-event lv-event--task lv-day-task` 按鈕（淡綠底 `--lv-success-soft`、`.lv-task-box` 核取方塊或完成勾勾、`.lv-day-task-title` 單行省略；完成加 `.is-done` 綠字與刪除線）。事件 chip 仍最多 3 件，代辦使用剩餘列，合計最多 4 列；例如 1 代辦＋3 行程全部顯示，2 代辦＋1 行程全部顯示，0 代辦＋4 行程顯示 3 行程＋`+1`。
   - **超出項目改為日期列 `+N`**：移除舊 `+N 項代辦事項` 按鈕（`.lv-day-more--button`）與「另有 N 件」列（`.lv-event-more`）；超出 3 行程或 4 列總量的項目改在 `.lv-day-overflow`（`.lv-day-head` 右側小膠囊）顯示 `+N`，摘要放 head 的 `title`／`aria-label`（不含時間），點擊日期列開當日行程。手機維持隱藏 `.lv-day-tasks` 與 `.lv-day-overflow`；`calendar.todoItems` locale key 移除（**462** keys）。
   - **時間只留提示**：代辦 chip 的可見文字只有 `task.title`；`task.time` 只放 `title`／`aria-label`（與行程 chip 一致），hiddenSummary 也不含時間。
   - **HIG 備註**：114px 近正方形格與 18px chip 比前一版 186px／26px 更緊湊，換取月曆掃視與對齊；18px chip 為密集月檢視的取捨（低於 44px 觸控建議，但整格可點、手機以 20px 記號／44px header 維持可點）。未在已登入 UI 實拍 114px 比例、18px 字級可讀性、`+N` 提示或 VoiceOver；以 CSS 尺寸推算＋static 測試（client 23/23、vault 59/59）驗證。

30. **移除逾期狀態與紅色標示（第二十八輪回饋）**：使用者表示行程不再有過期問題，要求刪除所有逾期相關功能；卡片與月曆不再因逾期或快到期變紅，原本逾期項目改為一般行程。
   - **案件與到期日**：`toneFromDue(due, today)` 移除 overdue 分支：無 due → `none`、當天 → `today`、其餘（含過去日期）→ `upcoming`。`dueInfo` 只在 `tone === 'today'` 顯示「今天」、`upcoming` 且 `days > 0` 顯示「N 天後」；過去日期只顯示日期、不顯示逾期天數。`CaseCard`／`CaseListRow` 移除 `.is-overdue`、alert 圖示、「已過期」徽章與 aria 多餘分隔；`.lv-due.is-overdue`、`.lv-status.is-overdue`、`.lv-case.is-overdue` 及 hover 規則刪除。今天的 `.is-today`（既有琥珀提示）與已結案／已完成樣式保留；案件排序（`sortCasesByProximity`）不變。
   - **月曆與日 sheet**：`calendarEntryTone` 對未完成案件走 `toneFromDue`，過去日期回 `upcoming`（一般未完成行程），只有 `entry.completed` 為 `done`；月曆 chip 移除 overdue 圖示／aria 前綴、圖例移除「逾期」只剩今天與一般行程；日 sheet 的 `iconFor`／`statusPrefix` 與 `.lv-day-chip.is-overdue`／`.lv-day-event.is-overdue` 樣式移除；`.lv-case.is-today` 等保留。
   - **摘要卡**：移除「逾期未處理」卡、`overdueCases` 與 `.lv-stat--error`／`--ok` 樣式；`.lv-stats` 由 4 欄改 **3 欄**（≤900px 2 欄、≤360px 1 欄；`.lv-page.has-dsh` 2 欄），摘要為進行中案件、今日例行、最近期限。
   - **文案／locale**：移除 `stats.overdue`／`overdueNote`／`overdueNone`、`legend.overdue`、`case.overdue`、`case.overdueStatus`（client **462 → 456** keys）；README、plugin README、使用說明同步移除逾期描述。
   - **HIG 備註**：過去到期日改以中性文字顯示日期，不再以紅色／警示圖示傳達逾期；今天（琥珀）與完成（success）仍以色彩＋圖示／文字雙重編碼。未在已登入 UI 實拍過去日期卡片、月曆事件與 3 卡摘要；以 static 測試（client 24/24：`toneFromDue` 行為、`dueInfo`、圖例 2 項、摘要 3 卡、CSS 無 `is-overdue`、locale 無逾期字串）＋既有 59/59 後端測試驗證。

31. **月曆事件不再依日期上色；案件到期前 1 天以琥珀色「即將到來」膠囊提醒（第二十九輪回饋）**：
   - **月曆**：`calendarEntryTone` 只回 `entry.kind === 'case' && entry.completed ? 'done' : 'upcoming'`；今天／過去／未來的一般案件、拜訪與個人行程一律中性 `upcoming` chip＋圓點，`today` 不再作為事件 tone。`MonthDayCell` 移除 clock icon 與 `today` toneLabel；`MonthCalendar` 圖例移除「今天」`<li>`，只留「待追蹤」圓點；`DayDialog` 事件不再有 `is-today`（task chip 的 warning 樣式保留，非到期語意）；移除 CSS `.lv-event.is-today`（含 mark、hover、mobile 群組）、`.lv-legend-icon`／`.lv-legend-icon.is-today`；locale 移除 `legend.today`。
   - **案件**：`toneFromDue` 仍回 `today`／`upcoming` 供 `dueInfo` 顯示「今天」與「N 天後」，但 `CaseCard`／`CaseListRow` 移除 `.is-today` class 與 `.lv-case.is-today` 琥珀邊框（到期當天只在中文案顯示「今天」）。新增 `caseComingSoon(item, today)`：未結案、未完成、有 `due` 且 `diffDays(today, item.due) === 1`。到期前 1 天，`CaseCard` 在 `.lv-case-head` 的 `.lv-status` 位置、`CaseListRow` 在 `trailing` 位置（皆與「已結案」相同）顯示 `.lv-status.is-soon`「即將到來」；`CaseListRow` 該日以膠囊取代右側到期日，卡片仍保留右下日期與「1 天後」；aria 加入「即將到來」。樣式 `.lv-status.is-soon { border-color: var(--lv-warning-border); background: var(--lv-warning-soft); color: var(--lv-warning-text); }`（Apple 警示琥珀，非 success 綠）。其他天數不顯示；locale 新增 `case.soonStatus`（ZH「即將到來」／EN `Coming up`；移除 `legend.today` 後仍為 **456** keys）。
   - **HIG 備註**：琥珀警示色搭配文字「即將到來」（非單靠顏色），沿用已結案的膠囊位置與形狀，掃視一致；提前 1 天才提醒，避免長期常駐警示；今天不再用邊框或事件底色強調。未在已登入 UI 實拍（以今日 2026-12-27、明日到期案件「鍾心滿福50萬」驗證邏輯會顯示；實拍與 VoiceOver 待補）；以 client **25/25** static／行為測試（`caseComingSoon` 邊界、卡片／清單 badge、琥珀 token、圖例 1 項、事件 tone 行為）＋既有 59/59 後端測試驗證。

32. **月／週檢視下拉與滾輪切換（第三十一輪回饋）**：使用者希望滑鼠停在行事曆上時，滾輪上下可直接切換月份；原本顯示「N 天」的位置改成下拉式選單，可選擇以「月」或「週」呈現行事曆。
   - **原位置下拉**：移除 `.lv-range-chip`／`calendar.daysCount`／`inMonthCount`；`.lv-month-meta` 保留圖例「待追蹤」圓點，右側改為 `.lv-view-select-wrap` + 原生 `select.lv-view-select`（`chevronDown`、44px、`aria-label`/`title` `calendar.viewLabel`），選項「月」／「週」；原生 select 提供鍵盤、行動裝置原生選單與 44px 觸控目標。移除 locale `calendar.daysCount`、新增 `viewLabel`／`viewMonth`／`viewWeek`／`weekPrev`／`weekNext`／`thisWeek`；`calendar.monthLoading` 改以 `.lv-sr-only` `role=status` 播報（461 keys）。
   - **週檢視**：`calendarView`（localStorage `dsh.lifevault.applehig.calendarView`，預設 month）與 `weekStart` 提升到 `Workbench`；`stepPeriod` 月模式走 `changeMonth`、週模式走 `stepWeek`；目標週已在 snapshot padded grid 時直接切，不在時 `loadMonth(targetStart 月份, () => setWeekStart(target))`（失敗保留原週並提供 retry）；`goToday` 週模式回今天所在週；`changeCalendarView('week')` 由目前月份（本月取今天、其他月取 1 日）計算 `mondayOf`。週檢視一列 7 天（週一至週日）、跨月日不套 `.is-outside`；標題 `weekRangeLabel`（同月「2026 年 12 月 21 日 – 27 日」；跨月／跨年完整；EN「Dec 21 – 27, 2026」）；箭頭 aria／title 上一週／下一週、Today 按鈕「本週」；`.lv-month.is-week` 桌機 174px、≤720 96px、≤430 120px；`MonthDayCell` 加 `weekView`、`maxRows`（月 4／週 7），預算公式 `Math.max(0, maxRows - shownEvents.length)`。鍵盤在週模式 ↑↓不跨出週、Home/End 週內。
   - **滾輪**：原生 `wheel` listener 掛在 `.lv-month-section`（`{ passive: false }`）；排除 Ctrl/Cmd（縮放）、`select, option`（下拉）、水平滾動；在行事曆範圍內 `preventDefault` 避免頁面跟著捲；`deltaY` 累積 ≥40 觸發、`lockedUntil = now + 600`、`lastAt` 260ms 靜止間隔防軌跡板慣性；向下 `onNext()`、向上 `onPrev()`；`monthBusy` 期間忽略。月檢視切月、週檢視切週。
   - **HIG 備註**：把手勢限制在行事曆區塊，下拉、Ctrl/Cmd 縮放與水平手勢不被搶走；600ms 節流＋260ms 靜止間隔避免慣性連跳；原生 select 維持平台熟悉度與鍵盤可達；週檢視列高與 7 列預算讓一週內容更容易掃視，手機仍維持精簡記號。未在已登入 UI 實拍滾輪手感（不同滑鼠／軌跡板）、原生 select 在深色主題的選單外觀、週檢視跨月列高與 VoiceOver；以 client **26/26**（helper 行為：`mondayOf`／`rangeLabel`／`weekStartForMonth`／`snapshotHasWeek`、wheel 守則、view select、無 daysCount）＋59/59 後端測試與正式 Vault snapshot 驗證（12 月 grid 涵蓋 11-30–01-03、週 12-28–01-03 有 7 天與 6 筆代辦；1 月需另行載入）。
   - **後續調整（第三十二輪）**：週檢視每日格加高為 `.lv-month.is-week` 桌機 `clamp(260px, 40vh, 420px)`、≤720px `clamp(200px, 32vh, 300px)`、≤430px `clamp(180px, 30vh, 260px)`；月檢視 114／96／120px 不變。日期格與日期按鈕維持 `onClick: () => onOpenDay(day.date)` → `showDay(date)` → `DayDialog`，點擊週檢視任一天即開啟當日時間軸（全天列、00:00–23:00 時間軸、前後一天導覽）。client **26/26**（更新週列高與點日 onOpenDay 守則）、vault **59/59**；未在已登入 UI 實拍週檢視高度與點擊時間軸。

測試：vault **59/59**（新增 task category、改名／合併／驗證、案件編號預設空白／自訂／唯一／讀取、未使用屬性移除、`updateCaseMeta` 含標籤、案件單一標籤、客戶多選標籤（JSON 陣列／legacy／去重）、`addCustomerVisit` 拜訪紀錄格式／前置／驗證、`updateCustomerVisit`／`deleteCustomerVisit` 拜訪更新／刪除、`deleteHistoryRecord` 純進度刪除、`deleteTag` 全域移除標籤（案件／客戶格式、保留其他標籤、`tag-required`／`tag-not-found`、失敗不改檔）、客戶 `關係` 雙向 wiki link／改名／刪除／改名＋移除、拜訪時段／`binding:customer`／legacy 保留、`行程/` 個人行程 CRUD／改名／malformed／初始化、案件事件 `binding:case`、`deleteCase`、`deleteCustomer`、`deleteRoutine` 主筆記＋override、`deleteCaseEvent` API 多行程／歷史／callout、`endRecur` 忽略與移除）、client **21/21**（tag、inline 改名、history、header、combobox、tier、hold、case number、長按時序 0.07／0.2–0.5、範圍僅案件／客戶／代辦、三欄編輯、例行刪除選單、tier 字母／下一行程、月曆客戶優先 chip 與緊湊日期格、卡片↔清單切換、清單列底線長按與代辦 Apple 分組 inset 清單、單選／多選標籤 combobox 與標籤篩選器、標籤刪除雙重確認與全域移除接線、日 sheet 右下「+」與右側新增面板（分段切換、embedded 表單、焦點 trap 含面板標題、dirty guard、日 sheet 保持開啟）、時間預覽與自動捲動、框選開面板、開始時間自動 +1 小時與結束時間驗證、客戶關係多選與雙向接線、拜訪時段與個人行程編輯、客戶唯讀詳情（無電話／Email）與拜訪時間軸／一般文字內容、案件／關聯案件排序、進度紀錄只提供修改／刪除、拜訪修改／刪除、進度內容一般文字與行程編輯儲存後關閉表單 static 斷言）。視覺／VoiceOver 仍未實測；請重新整理 DSH 頁面確認。


## 6. 色彩與對比推導（DSH 0.3.0-rc.4 token 參考值）

以 `design-platform.css` 的 light/dark token 值計算 WCAG 2.x 對比；tinted 背景以 `color-mix` 疊在 `card-fill` 上估算。實際 DSH 主題若被覆寫，仍應以 computed style 重測。

| 文字 role | Light（bg / card / muted） | Dark（bg / card / muted） | tinted 上的最差組合 |
| --- | --- | --- | --- |
| primary | 18.90 / 18.10 / 17.46 | 17.45 / 15.38 / 11.57 | — |
| secondary | 5.80 / 5.56 / 5.36 | 12.11 / 10.67 / 8.03 | 4.73 / 8.17（danger-soft 10%） |
| tertiary | 5.07 / 4.86 / 4.69 | 11.04 / 9.73 / 7.32 | 不用於 tinted 背景 |
| accent-text | 5.78 / 5.53 / 5.34 | 9.29 / 8.19 / 6.16 | 4.79 / 6.63（accent-soft 12%） |
| danger-text（70%） | 7.48 / 7.17 / 6.92 | 7.68 / 6.77 / 5.10 | 6.10 / 5.98（danger-soft 10%） |
| success-text | 5.45 / 5.22 / 5.04 | 10.85 / 9.57 / 7.20 | 4.74 / 7.78（success-soft 12%） |
| warning-text | 6.00 / 5.75 / 5.54 | 11.90 / 10.49 / 7.89 | 5.18 / 8.03（warning-soft 14%） |
| compact today chip（accent-text 底／primary-foreground 字） | 5.78 | 9.62 | — |
| control border（48% label-primary） | 3.32 / 3.31 / 3.28 | 4.80 / 4.60 / 3.98 | — |
| control border（High Contrast：label-primary） | 18.90 / 18.10 / 17.46 | 17.45 / 15.38 / 11.57 | — |

注意：上述為以 DSH 0.3.0-rc.4 參考色票推導的 sRGB `color-mix` 值，不是瀏覽器 computed style 或自動視覺回歸結果；`muted` 為 light `rgb(245,246,247)`／dark `rgb(53,54,56)`。dark 的 toast 表面固定為深色，因此 toast icon 改用 `toast-label` 混色，而非依賴 light 主題文字色。`client.test.mjs` 的 WCAG 測試覆蓋 bg/card/muted、tinted soft、compact today chip 與 control border；`prefers-contrast: more` 另以更高比例 label-primary 加深 danger/success/warning/accent 與 control border。完整重測步驟見第 8 節。

## 7. 驗證紀錄與限制

### 已執行

- `node --check`：`plugin/index.js`、`plugin/client.js`、`plugin/lib/vault.js` 通過（`npm test` 內建）。
- `node test/vault.test.mjs`：59/59 pass（R3 時 30/30；第十二輪新增案件／客戶標籤與 `addCustomerVisit` 5 項；第十四輪新增客戶多標籤解析 1 項；第十六輪新增拜訪更新／刪除與純進度刪除 2 項；第二十輪新增 `deleteTag` 1 項；交付後新增 task category、分類改名／合併、案件編號、未使用屬性、`updateCaseMeta` 三欄、`deleteCase`／`deleteCustomer`／`deleteRoutine`／`deleteCaseEvent` API、`endRecur` 移除等 12 項；第二十一輪新增客戶關係 2 項、拜訪時段 2 項、個人行程 2 項、案件事件 binding 1 項）；含 editing all-day routine 保留 `allDay`（`endRecur` 已移除並測試忽略／清除）。
- `node test/client.test.mjs`：26/26 pass（第三十一輪新增月／週下拉選單、週檢視 helper 行為與滾輪切換守則；第二十九輪新增月曆去 today 色與案件到期前 1 天琥珀「即將到來」守則；第二十八輪新增 overdue 移除守則：toneFromDue 行為、dueInfo、3 卡摘要、2 項圖例、CSS 無 is-overdue、locale 無逾期；第二十七輪改寫月曆測試為 114px 近正方形列高／18px chip／盒裝代辦／代辦時間只在提示／4 列預算與 `+N`；第二十六輪新增固定列高／手機列高／focus-offset 與行事曆開客戶卡片關閉回行事曆守則；第二十五輪新增左側 DSH 對話面板守則：conversation.content embedded／session-maybe 子 slot／options／resizer 300–480／localStorage／窄版抽屜／reset 隔離）；註冊、locale key parity、無 literal color、HIG token 守則、tabs／dialog／inert／dirty-close、routine 欄位與無 `endRecur`、長按時序（0.07 抖動／0.2–0.5 跑圈）、長按範圍僅案件／客戶／代辦、三欄編輯、routine 刪除選單、tier 字母／關聯案件顯示、月曆客戶優先 chip 與緊湊日期格、卡片↔清單切換、清單列底線長按與代辦 Apple 分組 inset 清單、單選／多選標籤 combobox 與標籤篩選器、標籤刪除雙重確認（三個選單、Delete 快捷、焦點／Esc／busy／錯誤、全域移除）、日 sheet 右下「+」與右側新增面板（分段切換、embedded 表單、焦點 trap 含面板標題、dirty guard、日 sheet 保持開啟）、時間預覽與自動捲動、預覽框上下限拖拉（timeSync／5 分鐘／dirty）、連續速度＋速度加成的動態緣邊自動捲動、時間範圍軸上 callout（拉動放大＋底框、框內不再顯示）、面板開啟時拖曳重新選取（runWithPanelGuard）、三選一新增行程與拖曳框選開面板、開始時間 +1 小時與結束時間驗證、客戶關係多選與雙向連結、拜訪時段與個人行程編輯、進度／拜訪操作列 hover／focus 顯示與標題同高、客戶唯讀詳情（無電話／Email）／拜訪時間軸＋一般文字內容／修改刪除、案件／關聯案件排序、進度紀錄只提供修改／刪除、進度內容一般文字與編輯行程儲存後返回詳情、錯誤持久化、light/dark WCAG 對比。
- 靜態 token 檢查：所有 `var(--*)` 在 DSH theme CSS 或本檔有定義（missing = 0）。
- 靜態 class 對照：CSS class 與 markup class 互相覆蓋（動態 class 例外已人工確認）。
- Host store 唯讀快照參考（由 runtime 調查，R3 時）：正式 Vault 有 4 案件、6 例行、35 日格；第二十一輪後依回饋寫入範例資料（見 item 23 與 DEV_NOTES）。
- 對比推導：見第 6 節。

### 未完成／無法執行

- **實際畫面實拍**：browse relay 已連線（Chrome on poyuhan-System-Product-Name），但 DSH Web `http://127.0.0.1:3080` 對未登入請求回 **403**。依 DSH verification 規則，未搜尋 token、未繞過登入、未用假頁面或替代伺服器冒充。因此沒有 light/dark 實拍、console 驗證或截圖；本輪滾輪／月週選單亦未能實拍。
- **VoiceOver／NVDA 實測**：無瀏覽器與登入環境；目前只完成靜態 ARIA／鍵盤設計檢查。
- **200% 縮放／最大 host 字級／觸控裝置**：未實測；以 rem、flex-wrap、44px、compact 月曆與 safe area 設計因應，需依第 8 節人工確認。
- **RTL**：未支援；目前僅 zh/en。
- **Loading skeleton／deep link**：保留 spinner；DSH panel 不變更 URL，無 deep link。
- **日檢視短事件**：<30 分鐘事件改單行標題（時間保留在 aria-label/title），高度下限 30px；碰撞以視覺 20 分鐘區間計算，相鄰短事件並排。`pointer: coarse` 維持 44px；實際字級與重疊仍需在裝置上確認。
- **Modal 開啟時的 error toast**：toast 仍渲染在 dialog overlay 外（live region 不被 aria-modal 隱藏），已納入 Tab trap，鍵盤可達 Retry／Close；部分 SR 在 aria-modal 下對背景虛擬游標的限制仍需實測。
- **月曆事件 chip／格內 +N**：刻意 \(tabIndex=-1\)，月曆以 roving 日期 header 為單一鍵盤入口，事件由當日行程操作；滑鼠／觸控仍可直接點。
- **Tabs 的 tabpanel**：四頁共用單一 `lv-main-panel`（`aria-controls` 相同），頁面以 `hidden` 保持 mounted；`aria-labelledby` 隨 active tab 更新。這是為保留搜尋狀態的刻意簡化，與 APG 每 tab 一 panel 的嚴格形式不同。
- **Increase Contrast 實測**：高對比 token 已定義（danger/success/warning/accent/control-border 加深），但未在系統高對比模式實測。
- **時間框上下限、動態自動捲動與軸上時間範圍（第二十四輪）**：上下限把手只用滑鼠／觸控筆（觸控用時間欄位；把手命中約 24px 低於 44px）；自動捲動速度依邊緣距離與游標速度連續變化（reduced-motion 仍保留功能性捲動）；軸上時間範圍為 aria-hidden 的視覺輔助，表單仍保留時間欄位；未在已登入 UI 量測實際手感／VoiceOver。
- **進度／拜訪紀錄操作列（第二十三輪）**：修改／刪除在 `(hover: hover) and (pointer: fine)` 預設隱藏，滑過 `.lv-history-event-item` 或鍵盤聚焦才顯示；按鈕與標題同高（約 23px）以不推擠下方內容，代價是低於 44px 觸控建議；無 hover 裝置維持常顯；未在已登入 UI／VoiceOver 實測。
- **日 sheet 右下「+」與右側面板（第二十二輪）**：桌機並排、≤900px 面板覆蓋日 sheet；「+」56px、分段切換 44px；面板開啟時桌機仍可拖曳時間格重新選取（未儲存先確認），但 ≤900px 面板覆蓋時需先關面板；預覽只反映當日非全天時段，日期不同或全天時隱藏；拖曳框選僅滑鼠／觸控筆，觸控用「+」；實際捲動手感、鍵盤焦點流與 VoiceOver 尚未在已登入 UI 實測（僅 static 測試與後端快照）。
- **三選一行程／框選／關係（第二十一輪）**：時間格拖曳僅滑鼠／觸控筆（觸控用「新增行程」按鈕）；Obsidian 手動加 `關係` 只改單邊，Plugin 儲存才會雙向補齊；實際拖曳手勢、焦點流與關係雙向以 static 測試與 snapshot 驗證，未在已登入 UI／VoiceOver 實測。
- **左側 DSH 對話面板（第二十五輪）**：面板內走 DSH `conversation.content` embedded Factory／目前 main Session；未在已登入 UI 確認實際 Conversation 高度、composer／slash menu 的固定定位層、`inert` 下 Tab 行為、VoiceOver 與 200% 縮放；resizer 命中區 11px（低於 44px，僅滑鼠／觸控筆；鍵盤可用方向鍵）。
- **月曆每日格固定同高、行事曆開客戶關閉回行事曆（第二十六輪）**：桌機列高 186px、≤720px 96px、≤430px 118px；最大配置以 CSS 高度推算可容納，尚未在已登入 UI 實拍不同月份／縮放／200% 字級；手機窄版 3 個標記在 3 列時剛好 118px（若字級或系統字體放大可能被 cell 裁切）。行事曆開客戶卡片改走 `openCustomerDialog`（不改 page），關閉回行事曆；案件詳情內點客戶仍走 `showCustomer` 切客戶頁。
- **月格近正方形／代辦 chip／時間移除（第二十七輪）**：桌機 114px、手機 96／120px；18px chip 與 1–4 列配置以 CSS 尺寸推算可容納，但尚未在已登入 UI 實拍；400% 文字放大或長字串／系統字體放大可能使 18px chip 內文字較緊；`+N` 摘要改放 head title/aria，行動裝置不顯示；實際高寬比依 DSH 側欄／左側對話面板開啟與否落在 0.91–1.27。
- **移除逾期狀態（第二十八輪）**：過去到期日卡片／月曆行程改為一般樣式、摘要卡減為 3 張；尚未在已登入 UI 實拍中性過去日期、3 欄摘要（dock 開啟時 2 欄）或 200% 縮放；以 24/24 static 測試與 59/59 後端測試驗證。
- **月曆去色＋案件即將到來（第二十九輪）**：`caseComingSoon` 只在到期前 1 天為真；「鍾心滿福50萬」（2026-12-28 到期）今天 12-27 應顯示琥珀「即將到來」，到期當天則只剩日期／「今天」；月曆今天行程改中性。尚未在已登入 UI 實拍 badge 於卡片／清單的實際寬度、月曆今天事件與 VoiceOver／200% 縮放；以 25/25 static 測試與資料推導驗證。
- **月／週檢視與滾輪（第三十一輪）**：下拉選單取代「N 天」、週檢視 7 天列、滾輪切月／週；尚未在已登入 UI 實拍實際滾輪手感、軌跡板慣性、原生 select 深色選單、跨月週與 VoiceOver／200% 縮放；以 26/26 static／helper 測試與正式 snapshot 資料範圍驗證。
- **週檢視每日格加高、點日期開時間軸（第三十二輪）**：桌機 `clamp(260px, 40vh, 420px)`、≤720px `clamp(200px, 32vh, 300px)`、≤430px `clamp(180px, 30vh, 260px)`，月檢視尺寸不變；點日期沿用 `onOpenDay` → `showDay` → `DayDialog` 時間軸。尚未在已登入 UI 實拍實際列高、點擊與時間軸切換、Reduce Motion／200% 縮放；以 26/26 static 測試與 CSS 驗證。
- **DSH profile 安裝**：已安裝並 active（`application: applied`；`list_plugins` row active、`list_bundles` installed；見第 9 節）。登入畫面的實際渲染、Client slot 載入、console 與 Network 仍**未目視驗證**（relay offline、Web 需登入）。

## 8. 重測步驟（有登入的 DSH UI 時）

1. **實際載入**：登入後開啟 `http://127.0.0.1:3080`，確認 sidebar 同時有既有「壽險工作台」與新「壽險工作台」；開後者 → 主面板 `.lv-page`（panel key `life-vault-apple-hig`）＋ console 無 slot／React 錯誤；Network 只呼叫 `/api/life-vault-apple-hig`。確認既有「壽險工作台」仍運作。
2. **視覺**：light／dark 各截圖；量測文字、控制項邊界、tinted chip 的 computed color／對比；確認無裝飾漸層、無內容層玻璃、無 FAB。
3. **寬度**：375、768、1280 與 200% browser zoom；確認月曆無水平捲動、tabs 可捲動、sheet 不裁切、safe area 不遮擋。
4. **鍵盤**：Tab 到 tabs → 左右／Home/End → 進月曆 → 方向鍵換日 → Enter 開日 → 新增案件 → dirty 關閉確認 → Esc 關閉 → 焦點回觸發元素；搜尋 Esc 清除不關 sheet。
5. **SR**：tabs／tabpanel、dialog 名稱與關閉、checkbox、表單錯誤、toast、搜尋結果 count、日曆事件狀態。
6. **資料**：編輯既有全天 routine → 檢查 Markdown 仍為 `allDay: true`、無新增 `startTime`；結案／重開；dirty discard；error toast 不自動消失＋Retry。
7. **系統偏好**：Reduce Motion（含搜尋 FLIP）、Reduce Transparency、Increase Contrast、dark；確認無殘留動畫或不可讀文字。
8. **回歸**：`cd plugin && npm test`；更新本文件第 5 節重審結果。

## 9. 隔離與 DSH 安裝

本次工作以 isolated worktree 進行（`/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig`）；live checkout `/mnt/hdd/dsh-plugin/dsh-life-vault` 維持 `main`，既有 `@local/dsh-life-vault` 的 symlink 不受本版本改動。

新版本以**另一個 bundle** 安裝到同一 DSH web profile：

| 項目 | 既有實例 | 新 apple-hig 實例 |
| --- | --- | --- |
| package | `@local/dsh-life-vault` | `@local/dsh-life-vault-apple-hig` |
| row id | `dsh-life-vault` | `dsh-life-vault-apple-hig` |
| 顯示名稱 | 壽險工作台／Life vault | 壽險工作台／Life vault |
| Client factory id | `@local/dsh-life-vault` | `@local/dsh-life-vault-apple-hig` |
| API route | `/api/life-vault` | `/api/life-vault-apple-hig` |
| panel／sidebar key | `life-vault` | `life-vault-apple-hig` |
| locale namespace | `lifeVault` | `lifeVaultAppleHig` |
| 設定檔 | `life-vault.json`（legacy；新實例唯讀 fallback） | `life-vault-apple-hig.json` |
| 原始碼 link | `/mnt/hdd/dsh-plugin/dsh-life-vault/plugin` | `/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin` |

### 安裝結果（2026-12-26 07:05，已安裝並啟用）

使用者回覆「繼續」後，重新 resume goal 並執行安裝；`plugin_manager` 核准成功：

```json
{"stage":"enable","target":"@local/dsh-life-vault-apple-hig","enabled":true,"changed":true,"application":"applied","bundle":"@local/dsh-life-vault-apple-hig","version":"0.7.0","warnings":[]}
```

- **pnpm**：`+ @local/dsh-life-vault-apple-hig <- ../../../../../mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin`（156ms；只有 deprecation／peer dependency 警告，exit 0；log `operation-dHvti8/pnpm.log`）。
- **Profile（唯讀檢查）**：`$DSH_PROFILE_DIR/package.json` dependencies 新增 `"@local/dsh-life-vault-apple-hig": "link:/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin"`，`dsh.profile.bundles` 新增 `@local/dsh-life-vault-apple-hig`；`node_modules/@local/dsh-life-vault-apple-hig` symlink 解析為 `/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin`；`cordis.patch.yml` 未被改寫（row 由 bundle 自己的 patch 提供）。
- **`plugin_manager list_plugins`（offset 200）**：
  - `include:dsh-life-vault-apple-hig`／`@local/dsh-life-vault-apple-hig`：`enabled: true`、`fiberPhase: active`、`patchId: dsh-life-vault-apple-hig`。
  - 同時存在既有 `include:dsh-life-vault`（active）與並行工作流的 `include:dsh-life-vault-material-design`（active）；三者並存。
- **`plugin_manager list_bundles`**：`@local/dsh-life-vault-apple-hig` 0.7.0、`source: link:/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin`、`enabled: true`、`installed: true`、rowId `dsh-life-vault-apple-hig`；`@local/dsh-life-vault` 0.7.0 與 `@local/dsh-life-vault-material-design` 0.8.0（由另一個工作流於 01:11 安裝）亦為 enabled／installed。共 34 個 bundles。
- **live checkout**：`/mnt/hdd/dsh-plugin/dsh-life-vault` 仍為 `main@0905b4c`，status 乾淨；未觸碰 `dsh-life-vault-material-design`。
- **受阻歷史（已解除）**：rounds 1–3 的 `plugin_manager` 請求因核准提示無人回應而 timeout（90／240／180／120 秒等；子代理 list 被自動拒絕），當時無法寫入 profile；goal 依政策標為 blocked。使用者 07:05 回覆「繼續」後 resume，核准成功，無需任何繞過。
- **仍待登入實測**：DSH Web `http://127.0.0.1:3080` 需登入（未登入請求回 403）。安裝與 row active 已確認，但 sidebar 實際渲染／icon／locale 顯示、Client slot 載入、console 無錯誤、Light/Dark 實拍、Network 打 `/api/life-vault-apple-hig` 仍**未目視驗證**；未加認證的 HTTP 探測對新 route、舊 route 與不存在路徑一律回 401，無法據此確認 route 註冊，僅由 Host `apply` row active 間接支持；請依第 8 節登入後確認。
