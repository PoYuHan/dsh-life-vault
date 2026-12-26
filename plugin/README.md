# 壽險工作台-apple-hig · @local/dsh-life-vault-apple-hig

DSH 本地 Client + Host 外掛。左側入口 **壽險工作台-apple-hig** 開啟 `main` 面板，讀寫本機 Obsidian 壽險 Vault；預設路徑 `/mnt/hdd/壽險行事曆Vault`，找不到時使用同層 `demo-vault/`。版本 **0.7.0（Apple HIG UI refit）**。`demo-vault/` 內皆為假資料。

> 介面依 Apple Human Interface Guidelines 的 Web/DSH 替代原則重構：系統字體堆疊、語意色彩、text style 字級、44px 觸控目標、sheet 模態、鍵盤與螢幕閱讀器語意、Reduce Motion／Reduce Transparency／Increase Contrast。此為 Web 外掛近似實作，不是 Apple 原生 App，也不宣稱官方相容。完整審查見 [`../docs/APPLE_HIG_REVIEW.md`](../docs/APPLE_HIG_REVIEW.md)。

## 安裝與實例隔離

- 本版本 bundle 為 **`@local/dsh-life-vault-apple-hig`**，Plugin Manager／側欄顯示名稱 **「壽險工作台-apple-hig」**（英文 `Life vault Apple HIG`）；設計為與既有 `@local/dsh-life-vault`（壽險工作台）並存，不覆寫它的檔案或設定。**安裝狀態**：已於 2026-12-26 07:05 以 `plugin_manager install_bundle` 安裝並啟用（`application: applied`；`list_plugins` row `include:dsh-life-vault-apple-hig` active；`list_bundles` installed）；profile 的 `package.json` 與 `node_modules/@local/dsh-life-vault-apple-hig` link 均指向此 worktree，與既有 `@local/dsh-life-vault` 及 `@local/dsh-life-vault-material-design` 並存。實際登入畫面渲染仍待驗證。
- 獨立識別：Client factory `@local/dsh-life-vault-apple-hig`、route **`/api/life-vault-apple-hig`**、panel／sidebar key `life-vault-apple-hig`、locale namespace `lifeVaultAppleHig`。
- 設定檔改為 `$DSH_HOME/life-vault-apple-hig.json`（可用 `DSH_LIFE_VAULT_APPLE_HIG_CONFIG` 覆寫）；未設定時唯讀 fallback 讀舊 `life-vault.json`、再 fallback 正式 Vault／`demo-vault/`。環境變數優先序：row `vaultPath` → `DSH_LIFE_VAULT_APPLE_HIG_PATH` → `DSH_LIFE_VAULT_PATH`。

## 畫面（頂部頁籤：行事曆／案件／代辦事項／客戶）

- **行事曆**：左側整月月曆，上方 ‹ › 切換上個月／下個月，非本月時有「本月」按鈕。**日期格依 Apple 月曆標準精簡**：今天不再有文字 pill，改以 accent 實心圓（28px，`.lv-month .lv-day.is-today .lv-day-date`）標記日期，搭配格的 accent 邊框；`.lv-day` padding 4px 6px 6px、min-height 112px，`.lv-day-head` min-height 30px（日期上方留白大幅縮小）；`.lv-day-tasks` gap 1px、margin-top 0、min-height 0（無代辦時不渲染整個容器），`.lv-day-more--button` 22px，`.lv-day-events` gap 3px、margin-top 2px；`.lv-event` 26px 高、padding 2px 6px、無邊框（`--lv-fill`／語意 soft 底），`.lv-event-more` 20px 並改為開啟當日行程。**案件 chip 以客戶姓名優先**：`.lv-event-name` 為 flex；`.lv-event-customer`（semibold、text）先佔位，`.lv-event-sep`（·）與 `.lv-event-title`（flex:1 1 0、caption、text-2）只在空間夠時顯示並可省略；時間不再出現在 chip 前面（只在 `title` 與 aria-label，aria 也是客戶 → 標題 → 時間 → 狀態）；每格 `shown = dueEvents.slice(0, 3)`，其餘顯示「另有 N 件」並彙總 tooltip／aria，點擊開當日行程。`hiddenSummary` 取 hiddenEvents 的客戶＋標題。高對比媒體查詢補 `.lv-event` 1px 邊框。點任一日期開啟置中 sheet 的「當日行程」：全天列、00:00–23:00 時間軸、重疊事件並排、點事件開案件或勾選代辦、可切前後一天與今天；行事曆上的行程卡片沒有長按選項（點擊仍開案件或勾選代辦）；新增動作改為 sheet 上方的 toolbar 按鈕（不再使用浮動 FAB）。右側固定顯示「今日代辦事項」，每列的分類標籤讀取該例行筆記的 `分類`（例如「每日例行」），不再固定顯示「例行」。摘要列顯示進行中案件、逾期、今日代辦、最近期限。窄版（≤720px）月曆改為精簡月曆格，消除水平捲動。
- **案件**：頁首有 `ViewToggle`（卡片檢視按鈕顯示「清單」、清單檢視顯示「卡片」，`view/listAria` 說明目標檢視），切換案件卡片與直列清單 `CaseListRow`（緊湊兩行：頭像、客戶｜案件標題＋標籤徽章、下一步／案件編號、期限或已結案、chevron；保留 HoldCard 長按、搜尋、離開動畫與 `useCardFlip`；卡片長按跑外框進度環，**清單列改用 `holdVariant: 'line'` 的底部底線進度**）；卡片與清單排序改用 `sortCasesByProximity(cases, today)`：**已結案放最下面**；未結案依到期日**離今天最近者排最前面**（`Math.abs(diffDays(today, due))` 小者在前；同距離時較早日期在前；無到期日的排在有到期日之後；再以標題排序）。不再依 `案件總覽.base` 的狀態 `groupOrder` 分組（`statusOrder` 仍讀入 snapshot 供相容）；案件挑選 dialog 也用同一排序。可新增案件。卡片標題固定為 `item.customer`（客戶名稱），副標為案件標題：若 `item.title` 是舊格式 `客戶｜類型（險種）` 會去掉 `｜` 前段只顯示後段；若 `title` 與客戶同名或空白則不顯示重複副標；若案件有 `案件編號`，副標下再顯示一行 `#案件編號`；再顯示狀態、下一步、到期日。案件搜尋同時比對 `title`、`customer`、`caseNumber`；新增行程的選案件 dialog 共用同一張卡片。**按住案件卡片 0.5 秒**（`CARD_HOLD_MS = 500`；前 0.07 秒無動畫、0.07 秒起卡片左右抖動、0.2–0.5 秒外框跑一圈）或右鍵／鍵盤選單鍵開啟選單：修改（客戶／標題／案件編號）、刪除（二次確認）。點卡片或行事曆事件開置中 sheet（手機為底部 sheet）：標題列為 `客戶名稱`＋豎線＋`案件標題`（與案件卡片共用 `caseCardText(item)`：舊 `客戶｜類型（險種）` 去客戶前綴、同名退回舊類型／險種、無副標只顯示客戶；**不使用**行程的 `next`）；最上方是「新增下一步／結案」操作列，接著是合併呈現的「進度紀錄」：本次行程容器排在最上面，顯示行程主題（`next`）、日期時間與本次進度備忘；「下一步」行動標題只會出現在這裡與表單中。
- **新增案件**：表單只需選擇客戶、輸入標題、標籤（可選現有或直接輸入新標籤）、下一步、這次行程的敘述與日期／時間；`案件編號` 為選填、**預設空白**（不自動產生），需要時自行填寫；狀態預設洽談中；案件類型／險種已不再填寫。表單也提供可選案件編號欄位，重複時會聚焦該欄位顯示錯誤。客戶欄是可打字搜尋的 combobox：預設選第一位客戶，點擊／聚焦展開全部客戶並全選文字，輸入姓名、電話或 Email 即時篩選；↑↓ 移動、Enter 選取、Esc 先關閉選單、Tab 離開；選項 44px 高、顯示姓名與電話／狀態，選取後顯示勾勾；空白查詢顯示「找不到符合的客戶」；無客戶時停用並保留前往客戶頁提示。既有案件仍沿用原本標題顯示。
- **修改**：「修改」按鈕常駐顯示（不再只在 hover 出現，觸控與鍵盤都找得到）；點擊後直接在該筆紀錄內展開編輯欄位（不另開視窗），儲存只更新該筆並原地覆寫，不新增紀錄。
- **標籤（案件單一／客戶多選）**：`TagCombobox`（案件新增、修改）是自由輸入 combobox（`role=combobox`／`listbox`，44px 選項，↑↓／Enter／Esc／Tab，dirty 與錯誤聚焦）。點擊欄位展開目前案件＋客戶用過的標籤；輸入篩選；尚無完全相符時加一個「建立新標籤「…」」選項（`kind: 'create'`），Enter／點擊即採用；失焦會 trim 並提交；`標籤` 單一文字、可空白、最多 40 字。`TagMultiCombobox`（客戶新增、修改）可多選：已選標籤以 `.lv-tag-selected` 可移除徽章顯示在欄位最上方（`.lv-multi-tags`；`lv-tag-remove` 32px 視覺＋外擴 6px 觸控區；輸入空時 Backspace 移除最後一個）；下拉選項把已選（`kind:'selected'`）排在最上面、其餘相符的未選標籤在後，點選可加入／移除；可直接輸入新標籤（create）；失焦提交 typed 新標籤並清空查詢。`tagOptions` 由 snapshot `cases[].tag`＋`customers[].tags` 去重排序；客戶 `標籤` 存成 JSON 陣列（每項最多 40 字）。卡片、清單、詳情以 `.lv-tag-chip`／`.lv-tag-chips` 顯示；搜尋比對案件 tag 與客戶 tags；aria 帶全部標籤。
- **標籤篩選**：兩頁搜尋框旁各有 `TagFilter` 下拉鈕（`.lv-tag-filter`；`role=listbox`、`aria-multiselectable`、`aria-activedescendant`、44px 選項、↑↓／Enter／Space／Esc／Tab、點擊外部關閉、44px 按鈕；選取中顯示 accent 樣式；標題顯示目前選取摘要）。選單第一項是「全部標籤」，其後**已選標籤排在最上面**，再接未選標籤；每項右側顯示件數。案件 `multi: false`（單選，再點同項或全部清除）；客戶 `multi: true`（可多選，符合任一已選標籤 OR；選取順序保留）。篩選可與搜尋疊加（先標籤後搜尋）；`useSearchLeaving` 以標籤篩選後的集合為基準；`useCardFlip` 簽章含 tag filter；無結果時 EmptyState 用 `filter.empty`／`filter.emptyHint`，狀態列播報 `filter.results`。
- **刪除標籤（Double Check）**：`TagCombobox`、`TagMultiCombobox`、`TagFilter` 三個標籤選單都支援刪除既有標籤：每個既有標籤列有垃圾桶按鈕（`.lv-combobox-option-delete`／`.lv-tag-filter-option-delete`，32px 視覺＋`::after` 外擴 6px 觸控區、danger hover；`tabIndex: -1`），鍵盤在選單開啟且 active 為既有標籤時按 **Delete**（`TagMultiCombobox` 僅限 `existingTags` 中的全域標籤）。按垃圾桶**不直接刪除**：共用 `TagDeleteConfirm`（`role=alertdialog`、`aria-modal=false`、標題 `tags.deleteTitle`＋說明 `tags.deleteDesc`＋取消／`lv-btn-danger` 刪除，`busy` 顯示 `menu.deleting`，失敗顯示錯誤）取代原本清單顯示；`useTagDelete` 狀態機（`begin`／`cancel`／`confirm`）只在 `confirm` 呼叫 `onDeleteTag`。確認面板開啟時輸入框 `aria-expanded=false`、`aria-controls` 省略、`onBlur` 以 `del.ref.current` 防止關閉；focus 移至取消鈕、Tab 在兩鈕間循環、Esc 取消並把焦點還回輸入框／篩選鈕；外部點擊篩選面板會取消。成功後 `TagCombobox` 清除目前值與查詢（若相同）、`TagMultiCombobox` 從已選移除、`TagFilter` 從已選篩選移除並關閉；Workbench `deleteTag` 呼叫 `action:'deleteTag'`、更新 snapshot、Toast `notice.tagDeleted`，`tag-not-found` 對應 `tags.notFound`。提示文字（`tags.hint`／`tags.multiHint`／`filter.*Hint`）已補充垃圾桶或 Delete 與會先確認。
- **案件基本資訊修改／刪除**：長按案件卡片的「修改」開啟 `EditCaseDialog`（客戶 combobox、標題、案件編號、標籤；狀態與其他基本資料維持原值；有 dirty-close 與逐欄錯誤）；「刪除」在選單內二次確認，成功後刪除案件筆記與所有紀錄，Toast「案件已刪除」。
- **進度紀錄操作（修改／刪除）**：行程紀錄與純歷史紀錄每筆只有「修改」與「刪除」，**已移除完成／設為未完成按鈕與完成狀態視覺**（`completeCase`／`uncompleteCase`／`toggleHistoryRecord` 後端 API 保留相容，UI 不再呼叫）。「修改」：行程用 `openEditForm` 事件表單（`onSave` → `updateCase`；成功後 `setFormMode('none')`＋`setEditingEventId(null)` 關閉表單回到案件詳情）、純歷史用 inline `openHistoryEdit`（`onSaveHistoryRecord` → `updateHistoryRecord`；成功後 `setHistoryEditId(null)` 回到詳情）。「刪除」：`startDeleteRecord('event:'+id|'history:'+id)` 先以 `guard.request` 護欄，列內顯示「確定刪除這筆進度紀錄？」確認（`dialog.confirmDeleteRecord`；取消／刪除），確認後行程呼叫 `onDeleteCaseEvent` → Workbench `deleteCaseEvent`（`action: 'deleteCaseEvent'`），純歷史呼叫 `onDeleteHistoryRecord` → `deleteHistoryRecord`（`action: 'deleteHistoryRecord'`）；成功更新 snapshot，失敗用 `dialog.deleteError`。已結案案件不顯示操作按鈕（唯讀，重新開啟後可操作）。**進度內容改為一般文字**：行程備忘與純歷史條目都以 `.lv-history-body`＋`<p class="lv-history-line">` 逐行顯示（無 `.lv-history-bullets`／項目符號）；資料格式不變。
- **新增下一步**：按上方「新增下一步」展開空白表單，為同一個案件再新增一筆預計事項或進度；儲存後新增一個行程，原本的活動與已完成行程都保留。
- **進度紀錄收合**：非行程的歷史紀錄超過 5 筆時預設只顯示前 5 筆，下方有箭頭可展開全部或收合。
- **結案**：進行中案件 sheet 有「結案」按鈕，確認區可填結案說明；送出後狀態改「已結案」、下一步改「—」、移除 `due`，並把下一步 callout 改成 `> [!success] 已結案`、在進度紀錄最上方加入 `### YYYY-MM-DD｜結案`。
- **重新開啟**：已結案案件 sheet 有「重新開啟案件」按鈕，再次確認後狀態設為第一個未結案狀態、下一步「重新開啟案件」、`due` 為今天，callout 改回 `> [!info] 下一步` 並新增重新開啟紀錄。
- **客戶**：頁首同一切換鈕可在客戶卡片與直列清單 `CustomerListRow`（緊湊兩行：頭像、姓名＋標籤徽章、聯絡方式／案件數／最近期限、右側分類字母、chevron；長按選單／搜尋保留）之間切換。卡片顯示姓名、客戶分類 pill（**只顯示 `A`／`B`／`C`／`D` 字母**；A 綠、B 藍、C 琥珀、D 灰；`title` 與 `aria-label` 也只帶字母）、標籤徽章、電話／Email、關聯案件數與最近期限。長按（0.5 秒、0.07 秒起抖動、0.2–0.5 秒跑圈）或右鍵／鍵盤選單鍵開啟選單：修改（直接進修改表單）、刪除（二次確認；關聯案件保留但失去客戶資料）。
- **客戶檢視／修改分離**：一般點擊卡片或列開啟 `CustomerDialog` 的 `view` 模式，**純唯讀**（`<dl>` 基本資料：姓名、分類、多選標籤、備註；**不顯示電話與 Email**），沒有輸入框，也沒有頂部動作列或修改按鈕。`edit` 模式才是表單（姓名、分類 A/B/C/D、多選標籤、電話、Email、備註），只能由**長按卡片／清單列選單的「修改」**開啟（Workbench `customerStartEdit = true` → `startEditing`；`key` 含 `:edit`／`:view`），取消／返回回到 `view`；`create` 新客戶直接進表單。
- **拜訪紀錄**：`CustomerDialog` 的 `view` 模式在「關聯案件」上方顯示 `拜訪紀錄`：沿用案件時間軸的 `.lv-history-list`／`.lv-history-item`／`.lv-history-date`／`.lv-history-main`／`.lv-history-title`（**保留日期欄、時間軸圓點與標題**），但**內容改為一般文字**：`.lv-visit-body`＋每行 `<p class="lv-visit-line">`，**不使用 `lv-history-bullets`／項目符號清單**；最新在上。每筆右側有「修改」與「刪除」：修改呼叫 `openVisitEdit(visit)` 進 `visit` 模式（表單預填、標題 `customers.visitEditTitle`），儲存呼叫 `onUpdateVisit` → Workbench `updateCustomerVisit`（`action: 'updateCustomerVisit'`）；刪除用 `startDeleteVisit` → 列內確認（`customers.confirmDeleteVisit`）→ `onDeleteVisit` → `deleteCustomerVisit`（`action: 'deleteCustomerVisit'`）；成功皆更新 snapshot＋Toast（`notice.visitUpdated`／`notice.visitDeleted`）並回到 `view`，失敗顯示 `customers.visitDeleteError`／`visitError`；`visit-not-found` 在 Workbench 對應 `customers.visitNotFound`。新增維持「新增拜訪紀錄」按鈕（`.lv-visit-add`）位於 `.lv-visit-head` 同一列右側，`submitVisit` 依 `editingVisitId` 分流 `onUpdateVisit`／`onAddVisit`；`visitDirty` 以 `visitInitial` 為基準，受 dirty-close 保護；Esc／關閉／返回在 dirty 時顯示 DiscardConfirm。
- **關聯案件排序**：`CustomerDialog` 以 `sortCasesByProximity(linkedCases, today)` 排序；`caseNextSchedule` 取最早未完成行程（無 `events` 時用 `due`），`linkedCaseMeta` 也共用；已結案放最下面，未結案依下一個行程日離今天最近者最上面（同距離時較早日期在前；無行程者排在有行程者之後；再以標題排序）。未結案顯示「下一個行程 {日期}」（無行程顯示「尚未安排下一個行程」），已結案顯示「已結案」，不顯示狀態文字。
- **代辦事項**：頁首同一切換鈕可在卡片與清單間切換。**清單模式改為 Apple 風格垂直分組 inset list**：`.lv-todo-groups` 直向排列各 `.lv-todo-group`；每個分組上方 `.lv-todo-group-head` 是次要色小標題（`.lv-todo-category-title` footnote／semibold）＋件數（透明 count badge），下方 `.lv-list-view.lv-todo-group-list` 圓角容器（`--lv-border`、`--lv-shadow-card`）；每列 `renderRoutineRow`（36px `.lv-routine-icon` accent-soft 圓形圖示、名稱、時間／日期／重複方式、chevron；長按刪除／搜尋保留），列間以 `::after` 內縮 64px 的 1px 分隔線（≤430px 為 52px）。移除 `.lv-todo-board`、水平捲軸、`handleBoardKey`、`boardAria` 與 `todos.boardAria` key；清單模式為一般垂直捲動，不再有水平追蹤／scroll-snap。分類分組在清單模式不變。讀取 `例行/*.md` 主筆記，依 `分類` frontmatter 分組；卡片顯示時間、起始日期與重複方式。可按「＋」新增或點卡片編輯名稱、分類（原生 datalist，可選既有分類或輸入新分類）、全天／時間、重複方式（每天或每週指定星期）、重複間隔、重複次數與開始日期；**「全天」「重複」勾選項移到原本「結束日期」的位置（開始日期右側），結束日期與 `endRecur` 已移除**；儲存直接改寫 `例行/` 主筆記。編輯既有全天項目時保留 `allDay: true`。**按住代辦事項卡片 0.5 秒**開啟選單：刪除（二次確認；刪除主筆記與對應 override 單日完成檔）。
- **分類改名**：分類標題本身是 44px 高的按鈕（置於 `h3` 內）；平常不顯示圖示，滑鼠移入／鍵盤聚焦時才浮現鉛筆圖示；**按住 0.5 秒**（`CATEGORY_HOLD_MS = 500`；按住時顯示鉛筆與沿整個按鈕外框跑一圈的 SVG 進度環，快速點擊不觸發，pointer 移動 >10px／離開／取消會中止）才在標題列原地變成輸入框；鍵盤 Enter／Space 或輔助科技啟用按鈕（click `detail === 0`）可立即進入；`touch-action: manipulation`、`user-select: none`、`-webkit-touch-callout: none` 避免長按選字／系統選單。**無儲存／取消按鈕**：blur（點到輸入框外）自動以目前內容儲存；Enter 立即儲存並將焦點移到新分類標題；Esc 取消還原；清空後 blur 會還原並關閉；儲存失敗才保留編輯、顯示 `role=alert` 錯誤並聚焦輸入框；成功後顯示「已將分類…」toast（blur 儲存不搶回點擊目標的焦點）。儲存會更新該分類所有 `例行/*.md` 的 `分類`；改成既有分類時合併；「未分類」也可改名；空白 Enter 會顯示錯誤，40 字上限由 `maxLength` 與後端驗證。

## 檔案

| 檔案 | 角色 |
| --- | --- |
| `index.js` | Host 入口；`inject = ['webServer']`，註冊 `/api/life-vault-apple-hig` 並處理 GET（可帶 `?month=YYYY-MM`）／POST；路徑解析：config `vaultPath` → `DSH_LIFE_VAULT_APPLE_HIG_PATH`／`DSH_LIFE_VAULT_PATH` → 已存設定 → 正式 Vault → demo-vault。 |
| `lib/vault.js` | 純 Node、無第三方依賴的 Vault store：frontmatter 子集解析、月曆 snapshot、案件／客戶／例行／每日筆記讀取與寫回。 |
| `client.js` | 瀏覽器模組：`window.__ModuleLoader__.load` 中註冊 locale、main 與 sidebar 入口；樣式以 `--dsw-alias-*` token 與本地 `--lv-*` 語意 token 寫在可讀 template literal 常數，無外部套件。 |
| `test/vault.test.mjs` | 51 項 store 測試（temp copy，不改 repo 資料），含全天例行編輯保留 `allDay`、已移除 `endRecur`、task 分類與分類改名／合併／驗證、案件編號預設空白／選填／唯一性、`updateCaseMeta`（含標籤）、案件單一標籤、客戶多選標籤（JSON 陣列、legacy 字串、去重、更新保留）、`addCustomerVisit`／`updateCustomerVisit`／`deleteCustomerVisit`（拜訪紀錄格式／更新／刪除／驗證）、`deleteHistoryRecord`（純進度紀錄刪除／驗證）、`deleteTag`（全域移除標籤／案件與客戶各自格式／保留其他標籤／`tag-not-found`、`tag-required`、失敗不改檔）、`deleteCase`、`deleteCustomer`、`deleteRoutine`（含 override 清除）、`deleteCaseEvent`。 |
| `test/client.test.mjs` | 17 項 bundle／HIG 靜態守則：註冊、locale 鍵一致、無 literal color、type／touch／對比 token 推導與 WCAG 對比計算、tab／dialog／dirty-close／inert、全天／重複與無結束日期、長按時序（0.07 抖動／0.2–0.5 跑圈）＋選單／編輯三欄位＋標籤／刪除、tier 字母／下一行程、月曆客戶優先 chip 與緊湊日期格、卡片↔清單、清單列底線長按與代辦 Apple 分組 inset 清單、單選／多選標籤 combobox 與篩選器、標籤刪除雙重確認（三個選單、Delete 快捷、焦點／Esc／busy／錯誤、全域移除接線與 Toast）、客戶唯讀詳情（無電話／Email）與拜訪紀錄（修改／刪除、內容一般文字）、案件／關聯案件排序、進度紀錄只提供修改／刪除、進度內容一般文字與行程編輯儲存後關閉表單、錯誤持久化與 retry。 |
| `locale/*.json` | Plugin Manager metadata（zh/en）；介面字串在 client.js 的字典中。 |

## Host API

`/api/life-vault-apple-hig` 是 `auth: 'required'` 的 exact route，只允許 owner peer。回應 JSON，`Cache-Control: no-store`。

- `GET /api/life-vault-apple-hig?month=YYYY-MM`（省略 `month` 使用今天所在月份）→ `{ ok: true, snapshot: { version: 3, vaultName, generatedAt, today, month, range, statusOrder, cases, customers, days, todayDay } }`
  - `cases[]`：`id, file, title, caseNumber, customer, status, next, due, completed, allDay, startTime, endTime, events[], closed, details[], history[]`
  - `cases[]` 另有 `tag`（單一）；`customers[]` 為 `id, file, name, phone, email, status, tags[], notes, visits[], caseIds[]`（`tags[]` 為多標籤字串陣列；`visits[]` 為 `{ id, date, title, bullets[] }`，來自 `## 拜訪紀錄`）。
  - `days[]`：月曆格日期（含前後月補齊），`date, inMonth, tasks[]`
  - `todayDay`：`{ date, tasks[] }`，右側今日例行清單的資料來源
  - task 至少有 `id, kind: 'routine' | 'daily', title, time, done`，例行另帶 `routineId, routineFile`，有 override 時帶 `overrideFile`。id 是 server 端 opaque 參照（例如 `r|2026-12-23|晨會`、`d|2026-12-23|0`）。
- `POST`（`content-type: application/json`；可帶 `month` 指定回傳 snapshot 的月份）
  - `{ action: 'toggleTask', id, done }` → 例行任務寫入／刪除 Full Calendar override 並維護主筆記 `skipDates`；每日 checkbox 寫回每日 Markdown。
  - `{ action: 'updateCase', id, eventId?, next, due, note?, allDay?, startTime?, endTime? }` → 修改指定行程（未帶 `eventId` 時為最早未完成行程，沒有未完成時為最近完成行程）。`next` 不可空、最長 160 字；`due` 必須是有效 `YYYY-MM-DD`；`note` 最長 2000 字。若有 `<!-- lv-event:id -->` 連結的進度紀錄會原地覆寫，不新增紀錄。已結案案件回 `case-closed`。
  - `{ action: 'addCaseEvent', id, next, due, note?, allDay?, startTime?, endTime? }` → 在案件 `events` 新增另一筆行程，原本行程不變；已結案回 `case-closed`。
  - `{ action: 'completeCase', id, eventId? }` → **API 保留但 UI 不再使用**（已完成／未完成按鈕已移除）：完成指定（或最早未完成）行程：在 `events` 標記 `completed` 與 `completedAt`，保留日期、改寫 callout 並新增「完成本次活動」紀錄；案件維持進行中。沒有待完成行程或該行程已完成回 `no-current-step`，已結案回 `case-closed`。
  - `{ action: 'uncompleteCase', id, eventId? }` → **API 保留但 UI 不再使用**：把已完成的指定（或最近完成）行程切回未完成，並移除該次完成紀錄；未完成回 `not-completed`，已結案回 `case-closed`。
  - `{ action: 'closeCase', id, note? }` → 結案：`狀態` 改 `已結案`、`下一步` 改 `—`、移除 `due`、改寫 callout 並新增結案紀錄。已結案案件回 `case-closed`。
  - `{ action: 'reopenCase', id, note? }` → 重新開啟已結案案件：狀態改為第一個未結案狀態、下一步「重新開啟案件」、`due` 為今天，改寫 callout 並新增紀錄。不是已結案回 `case-not-closed`。
  - `{ action: 'updateCaseMeta', id, title?, customer?, caseNumber?, tag? }` → **修改案件基本資訊**（處理標題／客戶／案件編號／標籤；不更動狀態／基本資料／行程／進度紀錄／callout；不改檔名）。`title` 必填非空 ≤160（`title-required`／`title-too-long`），並同步 H1；`customer` 必須存在（`customer-required`／`customer-not-found`）；`caseNumber` 可空白、≤60、不可與其他案件重複（`case-number-too-long`／`case-number-exists`）。亦接受中文鍵 `標題`／`客戶`／`案件編號`。已結案案件同樣可改這四欄，狀態不受影響；亦接受中文鍵 `標籤`，`tag` 最多 40 字（`tag-too-long`）。
  - `{ action: 'deleteCase', id }` → 刪除 `案件/<id>.md`（含所有行程與進度紀錄）；找不到回 `case-not-found`。
  - `{ action: 'deleteCustomer', id }` → 刪除 `客戶/<id>.md`；不刪除關聯案件（其 `客戶` 文字保留）；找不到回 `customer-not-found`。
  - `{ action: 'deleteTag', tag, month? }` → 全域移除標籤：掃描所有 `案件/*.md`（`標籤` 字串等於該值者改為 `標籤: ""`）與 `客戶/*.md`（JSON 陣列 filter 掉該值，只剩它時寫 `標籤: []`），只改有命中的檔案；找不到任何案件或客戶使用回 `tag-not-found`，空值回 `tag-required`；回傳最新 snapshot（不刪除案件或客戶本身）。
  - `{ action: 'deleteCaseEvent', id, eventId }` → **進度紀錄「刪除」使用**（行事曆仍無長按事件選單）；移除該案件的一筆行程，更新 `events`／同步 legacy 欄位、依剩餘行程改寫 callout、移除 `<!-- lv-event:ID -->` 與 `:complete` 對應的進度紀錄；沒有行程時寫入中性「尚未安排下一步」callout、`下一步: —` 並移除 `due`。已結案回 `case-closed`；找不到活動回 `event-not-found`；缺 `eventId` 回 `bad-request`。
  - `{ action: 'deleteHistoryRecord', id, recordId, month? }` → 刪除案件 `## 進度紀錄` 中指定的純歷史紀錄（由 `parseHistoryBlocks` 的 `hist-…` ID 比對；不影響行程或其他紀錄）；已結案回 `case-closed`、找不到回 `record-not-found`、缺 `recordId` 回 `bad-request`；回傳最新 snapshot。
  - `{ action: 'deleteRoutine', id }` → 刪除 `例行/<id>.md` 主筆記，並刪除所有 `recurringEventId` 指向它的單日 override 檔（`YYYY-MM-DD <title>.md`）；找不到回 `task-not-found`；缺 `id` 回 `bad-request`。
  - `updateCase`／`createCase` 可帶 `allDay`、`startTime`、`endTime`；非全天時時間須為 24 小時制 `HH:MM` 且結束晚於開始。
  - `{ action: 'createCustomer', name, phone?, email?, status?, tags?, tag?, notes? }` → 建立 `客戶/<姓名>.md`（自動含空白 `## 拜訪紀錄`）；同名回 `customer-exists`；`tags` 接受字串陣列或單一字串（`tag`／`標籤` 相容），trim、去空、去重，任一 >40 字回 `tag-too-long`；寫入 `標籤: ["…"]`。
  - `{ action: 'updateCustomer', id, name?, phone?, email?, status?, tags?, tag?, notes? }` → 更新 `客戶/<姓名>.md`；提供 `tags`／`tag`／`標籤` 時整組取代，未提供則保留原標籤；改名會重新命名檔案並同步所有關聯案件的 `客戶` 欄位。
  - `{ action: 'addCustomerVisit', id, date, title, note?, month? }` → 在 `## 拜訪紀錄` 最上方新增 `### YYYY-MM-DD｜主題` 與 `- 項目`（`note` 每行一點）；缺段時自動建在 `## 關聯案件` 前。錯誤：`customer-not-found`、`date-invalid`、`title-required`／`title-too-long`（>160）、`note-too-long`（>2000）。回傳最新 snapshot。
  - `{ action: 'updateCustomerVisit', id, visitId, date, title, note?, month? }` → 原地更新指定拜訪紀錄（`visitId` 來自 snapshot `customers[].visits[].id`），保留其他拜訪與筆記內容；找不到回 `visit-not-found`，其餘驗證同新增（`customer-not-found`／`date-invalid`／`title-required`／`title-too-long`／`note-too-long`）；回傳最新 snapshot。
  - `{ action: 'deleteCustomerVisit', id, visitId, month? }` → 刪除指定的拜訪紀錄區塊（不影響其他拜訪與 `## 關聯案件`）；找不到回 `visit-not-found`，缺 `visitId` 回 `bad-request`；回傳最新 snapshot。
  - `{ action: 'createCase', customer, title?, caseNumber?, tag?, next, due, note?, allDay?, startTime?, endTime?, type?, category?, status? }` → 建立案件；有 `title` 時直接使用自訂標題，沒有 `title` 時仍可用 `type`/`category` 產生舊式標題與檔名（但不再寫入 `類型` 屬性）。`note` 會存成第一個行程的備註；客戶必須存在。`caseNumber`（或中文鍵 `案件編號`）選填、預設空字串；有填時與現有案件重複回 `case-number-exists`、超過 60 字回 `case-number-too-long`；回傳新 snapshot（不再有 `suggestedCaseNumber`）。
  - `{ action: 'createRoutine', title, category?, allDay?, startTime?, endTime?, repeat?, repeatMode?, fcrDaily?, daysOfWeek?, dayOfMonth?, month?, repeatInterval?, repeatCount?, startRecur? }` → 建立 `例行/<名稱>.md` 重複任務主筆記；不再接受／寫入 `endRecur`。
  - `{ action: 'updateRoutine', id, ...同上欄位 }` → 更新 `例行/` 主筆記；保留原檔名（override 的 `recurringEventId` 不會斷）；儲存時一併移除既有的 `endRecur` 欄位。
  - `{ action: 'renameRoutineCategory', from, to, month? }` → 把 `分類 === from` 的所有 `例行/*.md` 主筆記改成 `to`（`to` 已存在時即合併；`from: '未分類'` 包含沒有 `分類` 欄位的筆記）；空值回 `category-required`、超過 40 字回 `category-too-long`、找不到回 `category-not-found`。
  - 成功皆回 `{ ok: true, snapshot }`（寫入後重新讀取）；失敗回 `{ ok: false, error: { code, message } }`。

寫入是 process 內的序列化佇列。檔名由 server 對目錄列表配對，呼叫端不直接傳任意路徑。

## 資料格式（以 Obsidian Vault 為準）

- **案件**：`案件/*.md` frontmatter 只保留：`title`, `案件編號`（選填、預設空字串，例 `20261226-001`）, `客戶`, `狀態`, `標籤`（單一文字、可空白、最多 40 字）, `下一步`, `due`，以及 `events`（JSON 陣列保存同案件的多筆行程、備註與各自完成狀態；`下一步`／`due` 會同步最早的未完成行程，若都已完成則同步最近完成行程）。`狀態: 已結案` 為唯讀。未使用的 `類型`、舊 `tags` 已從寫入與模板移除；Snapshot 案件有 `caseNumber`，沒有 `suggestedCaseNumber`。新增行程會在 `## 進度紀錄` 新增帶 `<!-- lv-event:id -->` 連結的 `### YYYY-MM-DD｜新增下一步` 紀錄；修改行程時原地更新該紀錄。
- **客戶**：`客戶/<姓名>.md` frontmatter 只保留 `姓名`, `電話`, `Email`, `狀態`（儲存客戶分類 `A`／`B`／`C`／`D`，預設 `C`；舊的非 A–D 值如 `活躍` 讀取時正規化為 C，儲存後改寫）, `標籤`（JSON 陣列，如 `標籤: ["家族","醫療"]`；legacy 單一字串讀取時轉為一元素陣列）；未使用的 `title`、舊 `tags` 已移除；`## 備註`、`## 拜訪紀錄`（`### YYYY-MM-DD｜主題`＋`- 項目`，最新在上；由 `addCustomerVisit` 寫入）與 `## 關聯案件`（嵌入 `![[客戶案件.base#客戶案件]]`）。案件以 `客戶` 姓名對應客戶筆記的 `姓名`（或 `title`／檔名）。
- **例行主筆記**：`例行/*.md` 中 `type: recurring`（`isTask: true` 才當任務），另有 `分類`（代辦事項頁分組用，沒有時為「未分類」），支援 `fcrDaily`、`daysOfWeek`（M=一、T=二、W=三、R=四、F=五、S=六、U=日）、`repeatInterval`、`repeat`、`repeatMode`、`repeatCount`、`startRecur`、`skipDates`、基本 `dayOfMonth`/`month` 與簡單 `rrule`。`endRecur` 已移除；`startTime` 決定排序。`範本/代辦事項範本.md` 提供完整欄位範本。
- **Obsidian 對接檔案**：`範本/案件範本.md`、`範本/客戶範本.md`、`範本/代辦事項範本.md`、`案件總覽.base`、`客戶案件.base`（含 `案件編號`、已移除 `類型`）、`00_使用說明.md` 皆已與本 Plugin 對齊（正式 Vault 與 `demo-vault` 同步）。清理：案件 `類型`／舊 `tags`、客戶 `title`／舊 `tags` 全部移除；所有案件補上 `標籤: ""`、所有客戶補上 `標籤: []` 與 `## 拜訪紀錄`（範本與正式 Vault 同步；客戶多選標籤遷移備份 `.tmp/vault-backup-20261226-multitag/`）；備份在 `.tmp/vault-backup-20261226-tags-visits/`；所有案件有空白 `案件編號: ""`；舊客戶 `狀態` 正規化為 `C`、`分類: 例行` 改 `每日例行`；案件 `狀態` 保留。先前備份在 `.tmp/vault-backup-20261226*`。
- **例行完成狀態**：不用私有 `state.json`。完成某日會在 `例行/` 建立或更新 `YYYY-MM-DD <title>.md` 單日 override（`recurringEventId` 指向主筆記、`completed` 為 ISO 時間），並把日期加入主筆記 `skipDates`；取消時若 override 時間未被修改就刪除 override 並移除 `skipDates`，否則只把 `completed` 設為 `false`。
- **每日筆記**：`每日/YYYY-MM-DD.md` 若含 `## 今日待辦`，解析其中 `- [ ] / - [x]`；任務文字以 `HH:MM ` 開頭時視為時間。正式 Vault 的每日筆記使用 Base 嵌入、沒有此區段，工作台仍以 `due` 等於當天顯示到期案件。
- **排序**：每日任務依時間、標題（zh-Hant）、id；案件依 Base 狀態順序、due、標題；客戶依姓名。

## 已知限制

- 無 agent tool；客戶基本資料需長按客戶卡片／清單列選「修改」開啟表單（唯讀詳情頁沒有修改按鈕、不顯示電話與 Email，也不直接在詳情頁輸入）；拜訪紀錄可逐筆新增／修改／刪除（修改用同一張表單；刪除有列內確認）；案件進度紀錄只提供修改／刪除，沒有完成／未完成切換；已結案案件維持唯讀；案件修改提供客戶／標題／案件編號／標籤四欄（狀態由結案／重開控制）；案件標籤為單一文字，客戶標籤可多選；客戶多選篩選採符合任一已選標籤（OR）；UI 沒有自動檔案監看，改完 Obsidian 後按「重新整理」。刪除案件／客戶／行程前有二次確認；刪除客戶不刪關聯案件（案件會保留舊的 `客戶` 文字）。
- HIG refit 未在已登入的 DSH 畫面實拍；browse relay offline 且 DSH Web 需登入，因此視覺、VoiceOver/NVDA、200% 縮放與觸控裝置仍需手動驗證。詳見 [`../docs/APPLE_HIG_REVIEW.md`](../docs/APPLE_HIG_REVIEW.md)。
- 只支援目前 Vault 用到的 flat YAML 子集，非完整 YAML parser；`.base` 只解析 `groupOrder`。
- `repeatOn` 巢狀設定與 `rrule` 的 `COUNT` 未支援。
- 本次以 `node --check`、51 項 Vault store 測試、17 項 client／HIG 靜態守則與 Host API 唯讀驗證為主；尚未在已登入的 DSH 畫面目視確認新版 UI。

## 測試

從 `plugin/` 目錄：

```bash
npm test
# 或
node test/vault.test.mjs
node test/client.test.mjs
```

`npm test` 也會先執行 `node --check`。測試使用 `demo-vault/` 的暫存複本，不修改正式 Vault。
