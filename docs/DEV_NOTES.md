# 開發筆記

## 專案目標
把 Obsidian 壽險行事曆 Vault 做成 DSH 外掛「壽險工作台」（套件 `@local/dsh-life-vault-apple-hig`）：在同一個畫面看案件、例行任務、月曆與當日行程，並直接讀寫 Vault 的 Markdown。資料格式與制度**以 Obsidian Vault 為準**；`demo-vault/` 只是同格式的示範資料，案件不必與正式 Vault 相同。

## 目前狀態（2026-12-27，v0.1.1 Apple HIG refit，已安裝）
- Host + Client 外掛為 **`@local/dsh-life-vault-apple-hig`**（顯示名稱 **壽險工作台**）；2026-12-27 已把 `dsh-life-vault-apple-hig` 分支 fast-forward 合併回 `main` 並移除該 worktree／分支，DSH web profile 的相同 bundle 已重新 link 至 main checkout 的 `plugin/` 並啟用（`application: applied`；`list_plugins` active）。舊 `@local/dsh-life-vault` 別名已從 profile 移除；並行的 `@local/dsh-life-vault-material-design` 仍 active。原 worktree 的備份與工具保留在 main checkout 的 `.tmp/apple-hig-worktree/`。
- Host 預設讀取 `/mnt/hdd/壽險行事曆Vault`；不存在時回退到與 plugin 同層的 `demo-vault/`。`config.vaultPath`、`DSH_LIFE_VAULT_APPLE_HIG_PATH`（相容 `DSH_LIFE_VAULT_PATH`）可覆寫；設定存 `life-vault-apple-hig.json`，未設定時唯讀 fallback 舊 `life-vault.json`。
- Client 以 DSH 原生 Slot 註冊左側「壽險工作台」與主面板；四個頁籤（行事曆／案件／代辦事項／客戶）、月曆＋當日行程 sheet、案件／客戶 sheet。介面依 Apple HIG Web/DSH 替代原則重構，詳見 [`APPLE_HIG_REVIEW.md`](APPLE_HIG_REVIEW.md)。
- 本文件以下 v0.4.0–v0.7.0 段落保留為歷史迭代紀錄；現行 UI 與驗證以本節及 `APPLE_HIG_REVIEW.md` 為準。

## 架構

### Host（`plugin/index.js` + `plugin/lib/vault.js`）
- 使用 `ctx.webServer.register` 註冊 same-origin route `/api/life-vault-apple-hig`，`auth: 'required'`，handler 確認 `peer.principal.kind === 'owner'`。
- GET 回傳 snapshot；POST 只接受 `application/json`，動作包含案件更新／新增行程／完成／結案／重開、客戶新增／編輯、例行新增／編輯、toggleTask 與 setup。
- Vault 檔案路徑由目錄列表對照，request 只帶 id / date / checkbox index / action，不接受任意檔案路徑。
- 寫入以 promise chain 序列化；每次寫完重新讀磁碟產生 snapshot，沒有記憶體快取或私有狀態。
- Frontmatter 使用小型 YAML subset parser，支援扁平欄位、inline list、block list、引號字串與布林字串；足以處理目前 Vault 的筆記格式。

### Client（`plugin/client.js`）
- `window.__ModuleLoader__.load` 載入，使用 Host 提供的 React；`inject: ['slots', 'locale', 'layout']`；`main` 宣告 session-maybe 子 slot `lifevault.applehig.chat`，左側 dock 內嵌目前 Session 的 DSH `conversation.content`（embedded）。
- 註冊 `main` 的 keyed panel `life-vault-apple-hig` 與 `sidebar.panellist` 的 `壽險工作台` 入口（id `life-vault-apple-hig`；locale namespace `lifeVaultAppleHig`）。
- 狀態：snapshot、選取日期、開啟案件 id、busy task id、notice、refreshing；Refresh 或寫入成功都以新 snapshot 替換。
- 行事曆為整月 7 欄 grid（含前後月補齊）；≤720px 改精簡月曆格，無水平捲動。
- 案件、新增案件、代辦事項、客戶與當日行程皆為 sheet 模態；同一時間只渲染一個模態，背景以 `inert`／`aria-hidden` 隔離，設有 focus trap、Esc、焦點還原與 dirty-close 確認。
- 案件 sheet 提供「下一步」「日期」「本次進度」、全天／時間、完成／未完成、結案／重開與進度紀錄原地編輯；已結案唯讀。

## 與 Obsidian Vault 對齊的決定
- **範圍**：整月月曆（該月第一天所在週一至最後一天所在週日，含前後月補齊）；以 Asia/Taipei 計算今天。例行任務依設定每天／每週重複，週末照常顯示。案件 `due` 等於當天就顯示在該日事件列。
- **案件**：`案件/*.md`，frontmatter `title`、`類型`、`客戶`、`狀態`、`下一步`、`due`；正文 `## 基本資料`、`## 進度紀錄`。更新時保留 Vault 的 callout 文案「辦完後：改最上面的 `下一步` 和 `due`，再把新進度記在下面（最新放最上面）。」，有填進度時在進度紀錄最上方插入 `### YYYY-MM-DD｜更新下一步`。
- **狀態順序**：解析 `案件總覽.base` 狀態看板 view 的 `groupOrder`；解析失敗才用內建順序。未實作完整 Base 查詢/formula。
- **例行主筆記**：`例行/*.md` 的 `type: recurring`（及基本 `rrule`）才視為主筆記；`isTask: true` 才當成可勾任務。支援 `fcrDaily`、`daysOfWeek`、`repeatInterval`、`startRecur`、`endRecur`、`skipDates`，以及基本 `dayOfMonth`/`month`。
- **例行完成狀態**：不再使用 `.dsh-life-vault/state.json`。完全採用 Full Calendar Remastered local notes 的制度：
  - 完成某日 → 在 `例行/` 建立或更新 `YYYY-MM-DD <title>.md` 單日 override（`recurringEventId: "<master>.md"`、`completed: "<ISO 時間>"`、`timezone`、`startTime`/`endTime`、`date`、`endDate:`），並把日期加入主筆記 `skipDates`。
  - 取消完成 → 若 override 時間與主筆記一致，刪除 override 並從 `skipDates` 移除日期；若 override 時間曾被改過，只把 `completed` 設為 `false`，保留 override。
  - 主筆記已 `skipDates` 的日期若有 override，只顯示 override 一次，不重複。
- **每日筆記**：正式 Vault 的 `每日/YYYY-MM-DD.md` 使用 Base 嵌入，不提供工作台待辦；工作台不寫每日筆記。仍保留讀寫 `## 今日待辦` checkbox 的相容路徑（舊格式／示範資料可選用）。
- **不寫入的內容**：每日筆記自由紀錄、案件基本資料、狀態欄位目前皆不在工作台編輯；狀態由 Obsidian 或編輯器修改。

## 已驗證
- `node --check`：`index.js`、`client.js`、`lib/vault.js` 全部通過（`npm test` 內建）。
- `node test/vault.test.mjs`：**59/59 pass**，涵蓋月曆格、Base 狀態順序、daily routine 展開、override 建立／更新／刪除、skipDates、daysOfWeek/repeatInterval、`endRecur` 已移除（舊欄位忽略、更新時刪除）、全天例行編輯保留 `allDay`、task 分類、分類改名／合併／驗證、案件編號（預設空白／選填／唯一／讀取）、案件更新與驗證、`updateCaseMeta`（含標籤）、案件／客戶 `標籤`、`addCustomerVisit`（`拜訪紀錄` 前置、格式、驗證）、`deleteCase`、`deleteCustomer`、`deleteRoutine`、`deleteCaseEvent`（API）。
- `node test/client.test.mjs`：**27/27 pass**（註冊、locale key parity、主題 token、無 literal color、HIG type／touch／對比 token、WCAG light/dark 對比、tabs／dialog／dirty-close／inert、全天／重複勾選位置與無 `endRecur`、長按時序（0.07 抖動／0.2–0.5 跑圈）＋選單／三欄編輯／刪除、tier 字母與下一行程、月曆客戶優先 chip 與緊湊日期格、卡片↔清單切換、清單列底線長按與代辦 Apple 分組 inset 清單、標籤刪除雙重確認與全域移除、三選一新增行程與框選時間、開始時間 +1 小時與結束時間驗證、客戶關係多選與雙向連結、拜訪時段與個人行程編輯、單選／多選標籤 combobox 與標籤篩選器、客戶唯讀詳情（無電話／Email）／一般文字拜訪紀錄／修改分離、案件／關聯案件排序、錯誤持久化與 retry）。
- 第二十五輪新增左側 DSH 對話面板：client 仍全數通過（新增 dock static test）；vault 59/59 不變。
- 第二十六輪月曆固定列高與行事曆客戶回頁：client 23/23（新增 1 項）；vault 59/59 不變。
- 第二十七輪月格近正方形與代辦 chip：client 23/23 不變（改寫月曆測試）；vault 59/59 不變；locale 462。
- 第二十八輪移除逾期狀態：client 24/24（新增 overdue 移除守則）；vault 59/59 不變；locale 456。
- 第二十九輪月曆去 today 色與案件即將到來：client 25/25（新增 soon badge test）；vault 59/59 不變；locale 456。
- 第三十輪客戶拜訪新增按鈕縮小：client 25/25（改寫 visit header 守則）；vault 59/59 不變；locale 456。
- 第三十一輪月／週檢視與滾輪切換：client 26/26（新增 week/wheel 守則）；vault 59/59 不變；locale 461。
- 第三十二輪週檢視每日格加高、點日開時間軸：client 26/26（更新週列高守則、新增點日 onOpenDay 守則）；vault 59/59 不變；locale 461。
- 第三十三輪跨平台資料夾選擇：client 26/26 不變；vault 59/59 不變；platform 4/4（新增 Windows／macOS／Linux picker 與 placeholder 靜態守則）；locale 461。
- 第三十四輪改名與 Vault AGENTS.md：client 26/26（更新 sidebar 標籤）、vault 59/59 不變、platform 4/4 不變、agents 4/4（新增）；locale 461。
- 第三十五輪公開發布版本：package 版本改為 **0.1.0**、README 加 GitHub Git spec 安裝方式、repo 轉為 public；測試維持 vault 59/59、client 26/26、platform 4/4、agents 5/5（新增根 package 守則）。
- 第三十六輪 DSH 0.4.0-rc.1 相容：`engines.dsh` 改為 `^0.3.0-rc.4 || ^0.4.0-rc.1`，版本 **0.1.1**，tag `v0.1.1`；tests 不變。
- 第三十七輪 UI 修正：移除月曆滾輪切換；日 sheet 全天事項 2 列折疊；工作台固定外殼＋各頁面／今日代辦獨立捲動；客戶基本資料加同高修改按鈕。client 27/27、vault 59/59、platform 4/4、agents 5/5；locale 462。
- 測試皆在 `demo-vault` 的暫存複本執行，不修改正式 Vault。
- 直接呼叫 Host route 的 handler 驗證正式 Vault（唯讀）：回傳 `vaultName: 壽險行事曆Vault`、4 件案件、14 天行事曆、每天 5 個例行任務、狀態順序 7 欄。
- 對正式 Vault 的 byte-for-byte 複本呼叫 POST toggleTask：勾選 `2026-12-23 晨會` 會建立 `例行/2026-12-23 晨會.md`（`completed: "2026-12-24T20:43:34.187+08:00"`、`recurringEventId: "晨會.md"`）並在主筆記寫入 `skipDates: ["2026-12-23"]`；取消勾選後 override 被刪除。正式 Vault 未被修改。
- `plugin_manager set_plugin(include:dsh-life-vault, enabled: true)` 回傳 `application: applied`，warnings 空。
- 受控瀏覽器無法使用：browse relay 為 `paired-offline`，`http://127.0.0.1:3080` 對未登入請求回 `401 Connect to this Host`；依規則未搜尋 token，所以本次 Apple HIG refit 仍**沒有**實拍截圖、console 或 VoiceOver／200% 縮放驗證。相關限制與重測清單見 `APPLE_HIG_REVIEW.md`。

## UX review（2026-12-24，subagent 唯讀）
- 7 欄日曆改為 `repeat(7, minmax(118px, 1fr))` + 水平捲動，移除會讓 14 天排成 4/4/4/2 或 2 欄的斷點，維持每列一週對齊；日期標題允許換行，避免窄容器擠壓。
- 窄版（≤1180px）選日期後會捲動並聚焦例行清單；統計卡「今日例行」會先切回今天再捲動；補回被移除的鍵盤 focus outline。
- 「另有 N 件」改為按鈕，可直接開啟第 3 件到期案件；文案由「每日待辦」改為「例行」並在提示說明 override／skipDates 寫回；案件卡排序依 Base 狀態，結案日期優先取「結案」紀錄；aria-label 補狀態、卡名加 title。
- 未改：dialog 背景尚未設 inert/aria-hidden（低風險）；日格空白區仍以滑鼠點選為主，鍵盤可用日期標題按鈕操作。這兩點列入後續。

## 待做／限制
1. 刪除案件／客戶、修改案件類型與險種、新增例行任務、介面新增每日筆記。
2. 自動檔案監看（目前按「重新整理」重新讀取 Vault）。
3. 完整 Base 解析與 `rrule` `repeatOn`／`COUNT` 等進階規則。
4. mcp 條件／多使用者／權限；真實資料的備份與稽核。
5. 離線或錯誤狀態的進一步視覺檢查。

## v0.4.0 改版（2026-12-24）
- **頁籤**：頂部新增「行事曆／案件／客戶」三個頁籤；舊的兩週日曆＋案件清單首頁改為分頁。
- **行事曆頁**：左側改為完整月份月曆（`monthGridDates` 以該月第一天所在週一至最後一天所在週日），上方 ‡前後月箭頭與「本月」按鈕；右側固定顯示今日例行清單（`snapshot.todayDay`），左右並排。月曆格顯示到期案件 chip 與例行完成數；切換月份不改變右側今日清單。
- **API 月份參數**：`GET /api/life-vault?month=YYYY-MM` 與 POST body 的 `month` 決定回傳 snapshot 的月份；snapshot 版本升為 3，含 `month`、`range.month`、`days[].inMonth`、`todayDay`。
- **客戶資料**：新增 `客戶/` 資料夾筆記（`title`, `姓名`, `電話`, `Email`, `狀態`, `## 備註`, `## 關聯案件`），案件以 `客戶` 姓名對應，並用 `客戶案件.base` 嵌入自動列出客戶的案件。正式與 demo Vault 都已依現有案件建立客戶筆記與 `範本/客戶範本.md`；`00_使用說明.md` 已補客戶說明。
- **客戶頁與 CRUD**：新增 `createCustomer`、`updateCustomer`、`createCase` Host actions。客戶頁可新增／編輯，改名會同步更名檔案與所有關聯案件的 `客戶` 欄位；案件頁可新增案件（需選既有客戶），案件 dialog 可跳到客戶，客戶 dialog 可開關聯案件。
- **測試**：`test/vault.test.mjs` 14/14、`test/client.test.mjs` 2/2 通過；涵蓋月份格、月份切換、客戶建立／更新／改名同步、建立案件關聯。
- **結案（v0.4.1）**：新增 `closeCase` Host action 與案件側欄「結案」確認區。送出後設定 `狀態: 已結案`、`下一步: —`、移除 `due`，將 `> [!info] 下一步` 改為 `> [!success] 已結案`（日期＋可選結案說明），並在 `## 進度紀錄` 最上方加入 `### YYYY-MM-DD｜結案`；已結案案件拒絕再次結案或設定下一步。測試增至 vault 15 項。
- **v0.5.0（2026-12-24）**：
  - 新增 `reopenCase` action 與已結案案件的「重新開啟」二次確認；重開後狀態為 Base 第一個未結案狀態、下一步「重新開啟案件」、`due` 為今天，callout 改回下一步並新增紀錄。
  - 案件時間：`updateCase`／`createCase` 支援 `allDay`、`startTime`、`endTime`（`HH:MM` 24 小時制 15 分鐘）；snapshot case 新增對應欄位，月底 chip 顯示開始時間；表單加入「全天」勾選與開始／結束時間下拉選單。
  - 月曆格改為最上方顯示 1–2 條當日代辦文字，超過以 `+N` 表示；移除格底 `0/5 例行` 與進度條。點任一日期開啟「當日行程」對話框，列出該日所有代辦（可勾選）與到期案件（可開啟案件）。
  - 將「今日例行清單」文案改為「今日代辦事項」。測試增至 vault 18 項。
- **v0.6.0（2026-12-24）**：
  - 月曆日格：當日代辦 ≤2 條顯示文字；>2 條則不再顯示任何條目，只顯示 `+N`（N 為當日代辦總數）。
  - 當日行程改為置中的 Google Calendar 風格 day view：全天列、00:00–23:00 時間軸、事件依時間定位、重疊事件以欄位並排、今日紅線、前後一天／今天切換；點案件事件開案件，點代辦事件切換完成。
  - 新增「代辦事項」頁籤：`例行/` 主筆記依 `分類` 分組；卡片顯示時間、日期區間、重複方式；`＋` 新增或點卡片編輯（名稱、分類、全天／24h 時間、每天／每週指定星期、重複間隔、起訖日期）。新增 `createRoutine`／`updateRoutine` Host actions；snapshot 新增 `routines`。既有 Vault 例行筆記已補 `分類: 每日例行`。測試增至 vault 21 項。

## v0.7.0 Apple HIG refit（2026-12-25，branch `dsh-life-vault-apple-hig`）
- 依 Apple HIG Web/DSH 替代原則重構：語意 token 與 text style ramp（rem，最小 12px，輸入 16px）、44px 觸控目標、控制項邊界 ≥3:1、去除裝飾漸層／玻璃內容層。
- 線框與互動：tabs 加 icon、tabpanel／aria-controls／roving／方向鍵；搜尋改 `role=search`＋`type=search`＋結果 live count；日檢視移除 Material FAB，改 toolbar 動作；sheet 單一化＋背景 inert＋scroll lock；月曆 roving 與窄版精簡格。
- 資料安全：所有表單 dirty-close（放棄變更確認）、逐欄錯誤與 focus、錯誤 toast 持續＋Retry、代辦表單保留 `allDay` 並新增 `endRecur`、分類改原生 datalist。
- 系統偏好：Reduce Motion（含 WAAPI）、Reduce Transparency、Increase Contrast、safe area、`dvh`。
- 新增 `docs/APPLE_HIG_REVIEW.md`；HIG 重審時測試 30（vault）＋7（client／HIG 靜態守則），交付後新增分類改名、案件編號、長按選單與刪除編輯測試成 42＋8；詳見該文件與 commit。

### 第九輪：卡片長按選單／刪除與修改、代辦表單調整、客戶關聯案件顯示（2026-12-26，同日）
- **長按 0.5 秒卡片選單**：`HoldCard`（`CARD_HOLD_MS = 500`）套用案件卡片、客戶卡片、月曆事件 chip、當日行程 chip／時間軸案件事件；按住時整張卡片外框 SVG 進度環＋`lv-card-shake` 抖動，pointer 移動 >10px／離開／取消會中止；右鍵、鍵盤選單鍵或 Shift+F10 開啟同一選單（無障礙替代）；一般點擊維持原行為；長按後抑制同一 pointer 的 click、鍵盤 click（detail 0）不被抑制。
- **選單**：`CardActionMenu`（`role=menu` / `menuitem`、44px 項目、方向鍵／Home／End／Tab／Esc、焦點返回觸發卡片、背景層阻擋誤觸、二次確認）。案件：修改／刪除；客戶：修改／刪除；行程：刪除。刪除中 busy、失敗顯示錯誤可重試；`useDialogLifecycle` 在選單開啟時讓出 Esc／Tab，避免同時關閉底下的當日行程視窗。
- **案件基本資訊修改**：`EditCaseDialog`（客戶 combobox、標題、案件編號、狀態、險種／保單號／聯絡方式；已結案狀態唯讀、dirty-close、逐欄錯誤聚焦、儲存 Toast）。Host `updateCaseMeta` 同步 frontmatter、H1 標題與 `## 基本資料`（保留未知條目），不改 events／history／檔名；進行中案件不可直接改 `已結案`（`invalid-status`），已結案案件不可改狀態（`case-closed`）。
- **刪除 API**：`deleteCase`（刪案件筆記）、`deleteCustomer`（只刪客戶筆記，案件保留）、`deleteCaseEvent`（移除 events、legacy 同步、callout 重算、移除 `lv-event` 與 `:complete` 歷史紀錄；剩餘完成行程用 completed callout；無行程用中性「尚未安排下一步」callout）。
- **客戶關聯案件顯示**：`linkedCaseMeta()`：未結案顯示「下一個行程 {日期}」（無 due 顯示「尚未安排下一個行程」），已結案顯示「已結案」；不顯示 `洽談中` 等狀態文字。`狀態` 欄位仍用於結案／重開與 Base 狀態看板排序（保留）。
- **客戶分類**：UI（`customers.tierA..D`）只顯示 A/B/C/D 字母，select／pill／title／aria 都不再帶說明文字。
- **代辦事項表單**：移除「結束日期」與 `endRecur`（state、payload、驗證、frontmatter、snapshot、appliesOnDate）；「全天」「重複」勾選項移到原本結束日期位置（開始日期列右側）；儲存既有 routine 會移除舊 `endRecur`；`repeatCount` 保留。
- **Obsidian**：正式 Vault 與 demo 指南同步更新（長按選單、關聯案件顯示、分類字母、代辦表單）；既有 routine 無 `endRecur`。正式 Vault 更新原檔備份於 `.tmp/vault-backup-20261226-ninth/`。
- 測試：vault **42/42**（+10）、client **8/8**（+1）；HIG 分數（90.1%）仍為 R3 快照，未重跑。

### 第十輪：長按時序與範圍調整、代辦刪除、案件修改只留三欄（2026-12-26，同日）
- **長按時序**：按下後前 0.07 秒不顯示動畫；0.07 秒起卡片抖動（`animation: lv-card-shake .1s linear .07s infinite alternate`）；0.2 秒外框環出現（`lv-ring-appear 0s linear .2s forwards`），`rect` 以 `lv-hold-ring .3s linear .2s forwards` 於 0.2–0.5 秒畫完；選單仍於 0.5 秒開啟；reduced motion 下停用抖動。
- **長按範圍**：只保留案件卡片、客戶卡片、代辦事項卡片；行事曆事件卡片（月曆 `.lv-event`、當日 `.lv-day-chip`、時間軸 `.lv-day-event`）全部移除 `HoldCard`／`onHoldEvent`，恢復一般按鈕；client 不再使用 `deleteCaseEvent`（後端 API 與測試保留）。
- **代辦事項刪除**：`deleteRoutine` 刪除 `例行/<id>.md` 主筆記與所有 `recurringEventId` 指向它的 override；`CardActionMenu` 新增 routine kind（只有刪除、二次確認）；`TodosSection` 卡片改用 HoldCard；Toast「代辦事項已刪除」。
- **案件修改只留三欄**：`EditCaseDialog` 移除狀態、險種／保單號／聯絡方式；`updateCaseMeta` 只處理 `title`／`customer`／`caseNumber`（含中文鍵），同步 H1，不動 events／history／details；狀態仍由結案／重開控制。移除 `KNOWN_DETAIL_LABELS`／`updateBasicDetailsBody`、相關 locale 與 CSS、status/details 錯誤碼。
- **指南**：正式 Vault `00_使用說明.md` 同步（備份 `.tmp/vault-backup-20261226-tenth/`）。
- 測試維持 vault **42/42**（改寫 4 個 updateCaseMeta 測試為三欄；移除 details append 測試、改新增 deleteRoutine 測試）、client **8/8**（更新時序／範圍／三欄／routine 靜態守則）。

### 第十一輪：案件／客戶／代辦事項卡片↔清單切換（2026-12-26，同日）
- **切換鈕**：新增 `ViewToggle`（`.lv-btn-secondary.lv-view-toggle`、44px、icon `list`／`grid`、文字「清單」／「卡片」；`aria-label`／`title` 為「切換為清單顯示」／「切換為卡片顯示」，表示按下後的目標檢視）。案件、客戶、代辦事項三頁各自持有 `view: 'cards' | 'list'`（預設 cards），搜尋框與新增按鈕之間放置；三頁搜尋簽章加入 `view` 讓 `useCardFlip` 切換時重算。
- **案件清單**：`CaseListRow`（HoldCard；頭像、客戶、標題／`#案件編號`、下一步、狀態 badge／期限、chevron；保留長按修改／刪除、`data-flip-id`、離開動畫、aria 與 44px 列）；容器 `lv-list-view.lv-case-list`。
- **客戶清單**：`CustomerListRow`（頭像、姓名、聯絡方式、案件數、分類字母、最近期限、chevron；長按保留）；容器 `lv-list-view.lv-customer-list`。
- **代辦清單**：`renderRoutineRow`（名稱、時間、起始日期、重複方式、chevron；長按刪除保留）；每個 `lv-todo-category` 內清單容器 `lv-list-view.lv-todo-list`，**維持分類標題、件數、長按改名與搜尋分組**；leaving 清單同樣套 list 樣式。
- **CSS**：`.lv-view-toggle`、`.lv-list-view`、`.lv-list-row`（4 欄 grid；routine 2 欄）、`.lv-list-main/title/sub/meta/side/next/chevron`、`.lv-case-number--inline`；hover（hover-capable）／active／focus 沿用全域；≤430px 縮小間距與頭像；沿用語意 token，無 literal color；HoldCard 列 `holdRadius:14`。
- 測試：vault 維持 **42/42**；client **9/9**（新增 static test 驗證 ViewToggle、三頁 view state／簽章、ListRow、代辦分類清單、CSS 與 locale 鍵）。
- 指南新增「卡片與清單切換」；同步正式 Vault（原檔備份 `.tmp/vault-backup-20261226-listview/`）。
### 第十二輪：清單重做、水平分類看板、標籤、客戶唯讀詳情與拜訪紀錄（2026-12-26）
- **清單列重做**：依回饋「清單列太醜」改為 Apple inset list 風格：`.lv-list-row` 改 flex（不再 4 欄 grid），每列 64px 高、36px 圓形頭像、兩行主文（`.lv-list-title-row`：標題＋標籤徽章；`.lv-list-sub`：次要資訊）＋右側單一 `.lv-list-side`（案件：期限日期／已結案 badge；客戶：分類字母）＋chevron；hover／active／focus 沿用 token；≤430px 縮小間距與 32px 頭像。案件列標題為「客戶｜案件標題」，次行為「下一步 · 案件編號」或結案日期；客戶列次行為「聯絡方式 · 案件數 · 最近期限」；代辦列為「名稱／時間 · 日期 · 重複方式」。
- **代辦清單改水平分類看板**：清單模式不再把分類垂直堆疊，而是在 `.lv-todo-board`（flex、`overflow-x:auto`）中每個 `.lv-todo-category` 一欄、固定欄寬 `clamp(280px, 30vw, 360px)`、`scroll-snap-type: x proximity`；分類標題、件數、長按改名與 `lv-list-view lv-todo-list` 都保留。底部可見水平捲軸：WebKit `::-webkit-scrollbar` 12px、軌道 `--lv-fill`、拇指 `--lv-border-strong`；另設 `scrollbar-width: thin`／`scrollbar-color`。看板可聚焦（`role=region`、`tabIndex=0`、`aria-label=todos.boardAria`），←／→ 每次捲 320px（輸入框／textarea／select 不攔截）；觸控可橫向滑動；≤720px 欄寬 `min(84vw, 340px)`。
- **單一標籤 `標籤`（案件＋客戶）**：frontmatter 新增單一文字 `標籤`（可空白、最多 40 字，trim＋collapse；案件與客戶同名鍵）。`TagCombobox` 自由輸入 combobox：點擊／聚焦展開由 snapshot `cases[].tag`＋`customers[].tag` 去重的 `tagOptions`（zh-Hant 排序）；輸入即篩選；無完全相符時加 `kind:'create'`「建立新標籤「{tag}」」選項，Enter／點擊即採用；失焦 commit trim；Esc 只關閉、Tab 關閉、↑↓／Enter 鍵盤操作、44px 選項、aria combobox/listbox/activedescendant；`aria-describedby` 同時指向提示與錯誤。新增案件、修改案件（`EditCaseDialog` 現為四欄）、新增客戶、修改客戶四個表單共用。卡片與清單以 `.lv-tag-chip` 顯示；aria 與搜尋（案件／客戶）帶入 `tag`。
- **客戶唯讀詳情／修改分離**：`CustomerDialog` 新增 `mode: 'view' | 'edit' | 'visit'`（新客戶初始 edit；既有客戶一般點擊初始 view；長按選單「修改」以 `startEditing` 直接進 edit；Workbench `customerStartEdit` 與 `key` 控制）。`view` 純唯讀：`viewActions`（「修改」secondary＋「新增拜訪紀錄」primary）、`info`（`dl.lv-details-grid`：姓名／分類／標籤／電話／Email／備註）、`visitsNode`、`linked`、來源註記；**沒有任何輸入框**。`edit` 才是表單（姓名、分類、標籤、電話、Email、備註），取消／返回重置並回 `view`；`create` 不顯示返回。
- **拜訪紀錄**：客戶筆記新增 `## 拜訪紀錄`（置於 `## 關聯案件` 前；範本、既有客戶與新客戶皆有）。格式同案件 `## 進度紀錄`：`### YYYY-MM-DD｜主題`＋`- 項目`，最新在上；`parseHistoryBlocks` 泛化 section 參數，`readCustomerVisits` 產生 `{id:'visit-…', date, title, bullets}` 放入 snapshot `customers[].visits`。`addCustomerVisit`（store／POST）驗證日期（`date-invalid`）、主題（`title-required`／`title-too-long` ≤160）、備忘（`note-too-long` ≤2000），每行去 `- `／`* ` 成 bullet，寫回後回新 snapshot。UI `visit` 模式表單：日期（預設今天）、主題、重點（每行一點）；`submitVisit` 成功後回 `view` 並 Toast「已新增拜訪紀錄」。`visit` 模式在關聯案件上方以案件進度紀錄樣式（`lv-history-list`／`lv-history-date`／`lv-history-main`／`lv-history-title`／`lv-history-bullets`）呈現，尚無紀錄顯示空狀態。`visitDirty` 納入 dirty-close；Esc／X／backdrop 提示放棄，返回／取消回 `view`。
- **資料遷移**：demo 與正式 Vault 範本、案件、客戶補上 `標籤: ""`；客戶補上 `## 拜訪紀錄`；`案件總覽.base` 加 `note.標籤`、`客戶案件.base` 加 `標籤` 欄；`00_使用說明.md` 加標籤、客戶視窗、拜訪紀錄與水平看板說明。備份：`.tmp/vault-backup-20261226-tags-visits/`。
- **測試**：vault **47/47**（+5：案件標籤、客戶標籤、拜訪紀錄新增／前置／解析、新客戶空段、拜訪驗證）；client **11/11**（新增標籤 combobox 與客戶唯讀詳情／拜訪紀錄 static test；清單／看板 test 重寫）。locale keys 385，全部使用、無 missing／unused；CSS braces 0、無 literal color。
- 已知未完成：實拍／VoiceOver 仍受 relay offline／DSH 未登入限制；拜訪紀錄目前只支援新增；`標籤` 為單一文字。
### 第十三輪：客戶唯讀頁移除「修改」按鈕；加入 Dummy 拜訪紀錄（2026-12-26）
- **移除修改按鈕**：`CustomerDialog` 的 `view` 模式 `viewActions` 只保留「新增拜訪紀錄」primary 按鈕；刪除 `openEdit` 與 locale `customers.editAction`；`customers.viewHint` 改為提示長按客戶卡片／清單列選「修改」。`edit` 模式只能由長按選單（Workbench `customerStartEdit = true`）或新增客戶進入；`cancelEdit` 仍返回 `view`。
- **Dummy 拜訪紀錄**：正式 Vault 4 位客戶（林太太、王先生、陳小姐、張先生）各加入 3 筆範例拜訪（日期 2026-11-28～2026-12-24）；demo 6 位（另含李小姐、郭先生）各 3 筆（日期 2026-11-26～2026-12-24）。內容依各自案件／保單狀態撰寫（理賠追蹤、病房探視、保單健檢、需求訪談、試算等），僅填入目前空白的 `## 拜訪紀錄`，不覆蓋既有紀錄；可用 Obsidian 直接刪改或日後替換為真實內容。備份：`.tmp/vault-backup-20261226-dummy-visits/vault`。
- **文件／測試**：README、plugin README、使用說明、HIG 審查 item 15 更新為「唯讀頁只有新增拜訪紀錄按鈕，修改用長按選單」；client static test 更新（11/11）；locale 384 keys；vault 47/47 不變；正式 Vault 指南已同步。
### 第十四輪：客戶多選標籤、案件／客戶標籤篩選、客戶詳情調整（2026-12-26）
- **客戶詳情**：唯讀頁不再顯示電話與 Email（`detailCell('phone')`／`detailCell('email')` 移除；修改表單仍保留）；基本資料只剩姓名、分類、多標籤、備註。新增拜訪紀錄按鈕移到「拜訪紀錄」標題同一列右側（`.lv-visit-head`：標題＋件數在左、`.lv-btn-primary.lv-visit-add` 在右；`justify-content: space-between`）；移除頂部 `viewActions` 與 `.lv-customer-actions`。
- **客戶多選標籤**：客戶 `標籤` 改為 JSON 陣列（`標籤: []`／`標籤: ["家族","醫療"]`）；backend `parseCustomer` 回傳 `tags: string[]`（兼容 legacy 單一字串、inline JSON、去空去重）；create/update 接受 `tags`／`tag`／`標籤`（單一字串轉一元素；每項 >40 字 `tag-too-long`；update 未提供保留）；`customerText` 與 `updateCustomer` 寫入 JSON 陣列（`formatFrontmatterLine` 對 `標籤` 陣列輸出 inline JSON）。新增 `TagMultiCombobox`：已選標籤以可移除徽章顯示在欄位最上方（`.lv-multi-tags`／`.lv-tag-selected`／`.lv-tag-remove`；Backspace 移除最後一個）；選單已選（`kind:'selected'`）排最上面、未選符合的在下；可直接輸入新標籤（create）；失焦提交 typed；`role=combobox`／`listbox`、44px 選項、鍵盤與錯誤聚焦完整。
- **標籤篩選**：新增 `TagFilter` 下拉（`.lv-tag-filter`，`role=listbox`、`aria-multiselectable`、`aria-activedescendant`、44px、↑↓／Enter／Space／Esc／Tab、外部點擊關閉）。選單固定第一項「全部標籤」，其後已選標籤置頂、再接未選；右側顯示件數。案件頁 `tagFilter` 單選（`multi:false`，再點同項／全部清除）；客戶頁 `tagFilters` 多選（`multi:true`，OR 任一符合、保留選取順序）。篩選與搜尋可疊加（先標籤後搜尋）；`useSearchLeaving` 以篩選後集合為基準；`useCardFlip` 簽章與 `visible` 簽章含 tag filter；空結果用 `filter.empty`／`filter.emptyHint`；狀態列 `filter.results`。按鈕顯示目前選取摘要、選取中 accent 樣式；無標籤時 disabled。
- **資料遷移**：demo 與正式 Vault 客戶 `標籤: ""` → `標籤: []`、客戶範本改 `標籤: []`；另加入範例標籤供預覽：案件（理賠／醫療／儲蓄；正式 Vault 鍾心滿福50萬 保留既有「新契約」）、客戶多標籤（林太太 理賠/家族/醫療、王先生 理賠/意外、陳小姐 醫療/新客、張先生 儲蓄/家族；demo 另有李小姐 醫療/新客、郭先生 理賠/醫療）。只填入空標籤，不覆蓋既有非空值；可隨時改回。指南同步（多選標籤、已選置頂、標籤篩選、客戶詳情不顯示電話／Email、新增拜訪按鈕在標題列右側）。備份：`.tmp/vault-backup-20261226-multitag/vault`（多選遷移前）、`.tmp/vault-backup-20261226-sample-tags/vault`（加入範例標籤前）。
- **測試**：vault **48/48**（客戶多標籤建立／更新／保留／legacy 解析／去重／過長／JSON 格式）；client **12/12**（新增多選標籤 combobox 與標籤篩選器 static test；更新客戶詳情、標籤、清單與簽章斷言）。locale keys 396，全部使用；CSS braces 0、無 literal color。
### 第十五輪：拜訪紀錄改一般文字；案件與關聯案件排序（2026-12-26）
- **拜訪紀錄改一般文字**：客戶視窗拜訪紀錄不再使用案件進度紀錄的時間軸樣式（移除 `lv-history-list`／`lv-history-item`／`lv-history-date`／`lv-history-main`／`lv-history-bullets` 於 visits 的套用）；改用 `.lv-visit-list`／`.lv-visit-record`：日期 `.lv-visit-date`（`shortDate`）、主題 `.lv-visit-title`、每行重點 `.lv-visit-line` 為一般段落（`<p>`），不畫時間軸線、不加最前面的圓點、不顯示項目符號；筆與筆之間用 `1px` `--lv-divider` 細分隔線分開，最新在上。資料格式（`### 日期｜主題`＋`- 項目`）與新增表單不變。
- **案件卡片排序**：`CasesSection` 與 `CasePickerDialog` 不再用 `sortCasesByStatus`（Base 狀態 `groupOrder` 分組）；改用 `sortCasesByProximity(cases, today)`。已結案放最下面（彼此依標題）；未結案以 `caseNextSchedule` 取最早未完成行程（無 events 用 `due`），以 `Math.abs(diffDays(today, date))` 由小到大（離今天最近者最前）；同距離時較早日期（逾期）在前，再比時間、標題；沒有日期的排在有日期之後。`statusOrder` 仍讀入 snapshot 供相容，但不再參與卡片排序。
- **關聯案件排序**：`CustomerDialog` 以 `sortCasesByProximity(linkedCases, today)` 排序後顯示（`orderedLinked`）；`caseNextSchedule` 同時供 `linkedCaseMeta` 使用，確保顯示的「下一個行程」日期與排序一致；已結案在最下面、未結案依最近行程離今天由近到遠排。
- **測試／文件**：client **13/13**（新增排序 static test；更新客戶詳情拜訪紀錄為一般文字、CSS 與結構斷言）；vault **48/48** 不變；README、plugin README、使用說明、HIG 審查（item 15 更新、新增 item 17）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-visit-text/`）。
### 第十六輪：進度紀錄只留修改／刪除；拜訪紀錄可逐筆修改／刪除（2026-12-26）
- **拜訪呈現修正**：保留時間軸的日期欄、圓點與標題（沿用 `lv-history-list`／`lv-history-item`／`lv-history-date`／`lv-history-main`／`lv-history-title`），但重點內容改為一般文字 `.lv-visit-body`＋`<p class="lv-visit-line">`，不再輸出 `lv-history-bullets` 項目符號清單；移除第十五輪的 `.lv-visit-list`／`.lv-visit-record`／`.lv-visit-date`／`.lv-visit-title` 樣式。
- **案件進度紀錄只有修改／刪除**：移除完成／設為未完成按鈕、確認完成列、完成錯誤、`confirmCompleteId`／`confirmHistoryId`、`completeCaseStep`／`uncompleteCaseStep`／`toggleHistoryRecord` 前端 handler，以及 `is-completed`／打勾／綠色圓點完成視覺與相關 CSS。行程紀錄與純歷史紀錄每筆只有「修改」與「刪除」；刪除以 `startDeleteRecord('event:'+id|'history:'+id)` 進入列內確認（`dialog.confirmDeleteRecord`、取消／刪除；按鈕 danger token），行程走既有 `deleteCaseEvent`（同步移除行程與對應進度），純歷史走新 `deleteHistoryRecord`（`hist-…` ID）；失敗顯示 `dialog.deleteError`。已結案案件維持唯讀，不顯示操作按鈕。後端 `completeCase`／`uncompleteCase`／`toggleHistoryRecord` API 保留相容（測試不變），UI 不再呼叫；locale 移除 8 個完成相關 key，新增 `dialog.confirmDeleteRecord`／`dialog.deleteError`、`customers.confirmDeleteVisit` 等 key；新增 `trash` 圖示。
- **拜訪逐筆修改／刪除**：`CustomerDialog` 新增 `editingVisitId`、`visitInitial`、`confirmDeleteVisitId`、`deletingVisit`、`visitActionError`；每筆右側「修改」→ `openVisitEdit` 進 `visit` 表單（預填日期／主題／每行重點；標題「修改拜訪紀錄」），儲存依 `editingVisitId` 分流 `onUpdateVisit`（`updateCustomerVisit`）／`onAddVisit`（`addCustomerVisit`）；「刪除」→ `startDeleteVisit` 列內確認（`customers.confirmDeleteVisit`）→ `onDeleteVisit`（`deleteCustomerVisit`）；成功更新 snapshot＋Toast（`notice.visitUpdated`／`visitDeleted`），失敗 `customers.visitDeleteError`／`visitError`、`visit-not-found` → `customers.visitNotFound`；`visitDirty` 改以 `visitInitial` 比較。
- **後端新 API（backend4）**：`updateCustomerVisit({ id, visitId, date, title, note?, month? })`、`deleteCustomerVisit({ id, visitId, month? })`、`deleteHistoryRecord({ id, recordId, month? })`；錯誤 `visit-not-found`／`record-not-found`／`case-closed` 等；`vault.test.mjs` 新增 2 個測試（共 50）。
- **測試／文件**：vault **50/50**、client **14/14**（新增進度／拜訪操作 static test；更新 HIG token、導航與客戶詳情斷言）；locale 398 keys 全部使用；README、plugin README、使用說明、HIG 審查（item 15／17 更新、新增 item 18）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-record-actions/vault`）。
### 第十七輪：進度內容一般文字化；最新進度修改儲存後返回詳情（2026-12-26）
- **進度內容改一般文字**：案件進度紀錄的行程備忘與純歷史條目，顯示由 `<ul class="lv-history-bullets">` 改為 `.lv-history-body`＋`<p class="lv-history-line">`（每行一個段落，無項目符號／列點）；`.lv-history-bullets` CSS 移除；時間軸日期欄、圓點與標題不變，資料格式（`- 項目`）不變。
- **修正最新進度編輯後不返回**：根因是編輯行程紀錄（時間軸最上方、與選取行程綁定的 event node）按「修改」走 `openEditForm`／`formMode='edit'`，`submit` 成功後只更新 `note`／`next`，未關閉表單；純歷史紀錄（較舊的 inline 編輯）成功後已有 `setHistoryEditId(null)`，因此會返回。修正：`submit` 成功且非 `add` 分支時執行 `setFormMode('none')`、`setEditingEventId(null)`、清除 `error`／`errorField`，回到原本的案件詳情；新增流程與錯誤處理不變。
- **測試／文件**：client **15/15**（新增「進度內容一般文字、行程編輯儲存後關閉表單返回詳情」static test；vault **50/50** 不變）；locale 398 keys 不變；README、plugin README、使用說明、HIG 審查（新增 item 19）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-progress-text/vault`）。
### 第十八輪：清單列改底線長按；代辦清單 Apple 分組重新設計（2026-12-26）
- **清單列長按改底線**：`HoldCard` 新增 `holdVariant`（預設 `ring`；`line` 用於 `CaseListRow`／`CustomerListRow`／`renderRoutineRow`）。清單列按住時不再輸出外框 SVG 環，改渲染 `.lv-hold-line`＋`.lv-hold-line-fill`（列底部 2px accent 底線，transform-origin left、`scaleX(0→1)` 0.5s linear）；左右內縮 16px（≤430px 12px）；保留 0.07s 抖動、0.5s 選單、右鍵／鍵盤替代；卡片（案件／客戶／代辦）仍維持外框環。
- **代辦清單重新設計（Apple HIG inset grouped list）**：移除水平看板 `.lv-todo-board`、水平捲軸、scroll-snap、`handleBoardKey`／`role=region`／`tabIndex`／`todos.boardAria` key；清單改 `.lv-todo-groups` 垂直堆疊 `.lv-todo-group`（組距 24px）：上方 `.lv-todo-group-head` 次要色 footnote semibold 分類標題＋透明件數（保留長按改名 44px 與 Enter／Space fallback）；下方 `.lv-list-view.lv-todo-group-list` 圓角容器（`--lv-border`、`--lv-shadow-card`）；每列 `.lv-list-row.lv-routine-row` 新增 36px `.lv-routine-icon` accent-soft 圓形 checklist 圖示、兩行主文＋chevron，列間以 `::after` 內縮 64px（≤430px 52px）`--lv-divider` 分隔線；搜尋／離開動畫／FLIP／焦點還原／長按刪除保留；卡片模式不變。
- **測試／文件**：client **15/15**（改寫清單／看板 static test 為底線長按＋Apple 分組清單；HIG token／hold 守則保留）、vault **50/50** 不變；locale **397** keys 全部使用（移除 `todos.boardAria`）；README、plugin README、使用說明（`## 卡片與清單切換`、長按說明）、HIG 審查（item 12／14 註記、新增 item 20）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-todo-redesign/vault`）。
### 第十九輪：行事曆月檢視優化（客戶優先 chip、緊湊日期格）（2026-12-26）
- **客戶優先 chip**：`MonthDayCell` 不再把 `timePrefix` 放進 `.lv-event-name`；改 `.lv-event-name` 為 flex：`.lv-event-customer`（semibold、primary）先佔位，`.lv-event-sep`（·）與 `.lv-event-title`（flex:1 1 0、caption、text-2、可省略）只在有空間時出現；`nextLabel` 取 `caseEvent.next`（排除 `—`，缺省退回 `item.title`）；`title` 與 aria-label 保留時間（aria 順序：客戶 → 標題 → 時間 → 狀態）。
- **緊湊日期格**：日期上方留白由 padding 8px＋`.lv-day-head` 44px 縮為 padding 4px 6px 6px＋30px；今天移除文字 pill，改為 28px accent 實心圓日期＋格 accent 邊框（`dayLabel`／aria 仍含今天）；`.lv-day-tasks` gap 1px、margin-top 0、min-height 0，無任務時不渲染；`.lv-day-more--button` 22px；`.lv-day-events` gap 3px、margin-top 2px、無事件不渲染；`.lv-event` 26px 高、padding 2px 6px、無邊框、mark 12px／dot 6px；`.lv-event-more` 20px；月／週格線 gap 6px、weekdays margin-bottom 4px；高對比模式補 `.lv-event` 1px 邊框。
- **容量／互動**：`shown = dueEvents.slice(0, 3)`（原 2）；超過顯示「另有 N 件」，more 按鈕改為開啟當日行程；`hiddenSummary` 彙總隱藏項客戶＋標題做 tooltip／aria。手機 ≤720px 維持日期圓＋16px 事件記號與 44px day-head。
- **取捨**：桌面事件 chip 26px、日期 head 30px 低於一般 44px 觸控建議，屬使用者在高密度月檢視要求壓縮留白後的取捨；整格仍為大型可點區、手機維持 44px day-head，已記錄在 HIG item 21。
- **測試／文件**：client **16/16**（新增月曆 static test：客戶優先 chip、3 件上限、more 開日、今日圓、緊湊 CSS）；vault **50/50** 不變；locale 397 keys；README、plugin README、使用說明（新增「行事曆頁（Plugin）」）、HIG 審查（新增 item 21、更新月曆基線）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-calendar-redesign/vault`）。
### 第二十輪：標籤刪除與 Double Check（2026-12-26）
- **後端**：新增 `deleteTag({ tag, month? })`（store／POST）：掃描所有案件（`標籤` 字串 trim 等於 tag → `標籤: ""`）與客戶（tags filter 掉該值，保留陣列／空時 `[]`），只寫有命中的檔；找不到任何使用回 `tag-not-found`、空值 `tag-required`，失敗不改檔；回傳 snapshot。測試 +1（51/51）。
- **前端刪除入口**：`TagCombobox`、`TagMultiCombobox`、`TagFilter` 的既有標籤列右側加垃圾桶按鈕（32px＋外擴 6px、danger hover、`aria-label`）；`TagMultiCombobox` 只提供全域 `existingTags` 的刪除，新輸入已選標籤只可本地移除；鍵盤在選單開啟且 active 為可刪標籤時按 **Delete**（listbox 焦點留在輸入框／觸發鈕）。
- **Double Check**：`useTagDelete` + 共用 `TagDeleteConfirm`（`role=alertdialog`、`aria-modal=false`、`aria-labelledby/describedby`、取消／danger 刪除 44px、busy `menu.deleting`、錯誤 `role=alert`）。按垃圾桶只 `begin(tag)`；面板取代下拉清單；focus 移至取消、Tab 循環、Esc 取消並還原焦點；輸入框 blur 以 ref 防止誤關；成功才呼叫 `onDeleteTag`。成功後清除表單／篩選中相同選取，Workbench `deleteTag` 更新 snapshot＋Toast `notice.tagDeleted`，`tag-not-found` → `tags.notFound`。
- **文案/CSS**：新增 `tags.deleteAction/deleteTitle/deleteDesc/notFound`、`notice.tagDeleted`；`tags.hint`／`multiHint`／`filter.*Hint` 補充垃圾桶／Delete 與先確認；`.lv-combobox-option-side`／`.lv-tag-filter-option-side`／`-delete`／`.lv-tag-confirm*`。
- **測試／文件**：vault **51/51**、client **17/17**（新增標籤刪除雙重確認 static test）；locale 402 keys；README、plugin README（API `deleteTag`）、使用說明（`## 標籤`）、HIG 審查（新增 item 22）、DEV_NOTES 更新；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-tag-delete/vault`）。
- 獨立重審：基線 60.2%（2 Blocker）→ R1 83.3%（殘留對比 Blocker）→ R2 定向 89.7% → **R3 最終 90.1%**（101 PASS／25 PARTIAL／0 FAIL／12 N/A；0 Blocker；D8 PASS；依 skill 門檻屬「符合 Apple HIG（程式／靜態規格層面）」）。補 D3 逐畫面規格＋D4 尺寸矩陣後估計 90.5–90.9%（未再獨立計分）。R2 後再補 compact 事件邊框、coarse 30 分鐘碰撞、fine 21 分鐘、setup mark 對比、fieldset focus、toast 關閉焦點 fallback。
- logic-reviewer 另抓到 RoutineDialog `repeatCount` 空白被驗成 <1（會讓所有未填次數的既有例行無法儲存）、Routine 搜尋結果誤 aria-hidden、串接 modal 焦點與 dirty-close 漏網；均已修正並補回歸守則。
- 安裝：2026-12-26 07:05 `plugin_manager install_bundle target=/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin` → `application: applied`；`list_plugins` row `include:dsh-life-vault-apple-hig` 為 enabled／active；`list_bundles` installed／enabled；profile package.json 與 node_modules link 已核對；與 `@local/dsh-life-vault`、`@local/dsh-life-vault-material-design` 並存（詳見 `APPLE_HIG_REVIEW.md` §9）。
- 尚未實拍／VoiceOver／200%／觸控實測；browse relay offline、DSH Web 需登入。未加認證的 HTTP 探測對 `/api/life-vault-apple-hig`、`/api/life-vault` 與不存在的路徑都回 401，因此無法以此證明 route；route 註冊僅由 Host `apply` active 推得。live checkout 的 `main` 未被改動。

### 第二十一輪：三選一行程、客戶關係與時段（2026-12-26）
- **日 sheet／三選一**：移除日 sheet 的「新增案件」與 `CasePickerDialog`（picker 狀態、函式、locale 一併清掉）；動作列只留「新增行程」／「新增代辦事項」。新增 `AddEventDialog`：`self`／`customer`／`case` 三張原生電台卡＋說明，客戶用 `CustomerCombobox`、案件用新 `CaseCombobox`（客戶由案件帶入），全程只有一個必填「行程標題」；`saveAddEvent` 依綁定呼叫 `addSelfEvent`／`addCustomerVisit`／`addCaseEvent`。
- **框選時間**：日 sheet `.lv-day-track--selectable` 以 pointer 拖曳框選（15 分鐘對齊、`lv-day-drag` 預覽、點一下預設 1 小時），放開呼叫 `onCreateEvent({ allDay:false, startTime, endTime })` 開啟已預填表單；限非觸控 pointer，觸控／鍵盤用「新增行程」（`day.dragHint`）。
- **自動 +1 小時**：`timeAfterOneHour`（上限 23:55）；案件行程／新增案件／案件歷史編輯／代辦／拜訪／新增行程／個人行程的開始時間 onChange 全部連動結束時間；既有與新增表單皆驗證結束晚於開始（`dialog.errorTime`／後端 `time-order`）；代辦預設 09:00–10:00。
- **個人行程**：`行程/YYYY-MM-DD <標題>.md`（`binding: self`、`id`、`title`、`date`、`allDay`、`startTime`、`endTime`、`createdAt`、note）；後端 `addSelfEvent`／`updateSelfEvent`／`deleteSelfEvent`、snapshot v4 `selfEvents`（排序 date／time／title）、安全改名；`SelfEventDialog` 修改＋列內二次確認刪除；行事曆 chip「個人 · 標題」。
- **拜訪時段／上行事曆**：`CustomerDialog` 拜訪表單加入全天／起訖時間（預設全天）；`addCustomerVisit`／`updateCustomerVisit` 寫入 `lv-record` metadata（`binding:customer`、時間）；無 metadata 舊拜訪讀為全天、更新未帶 `allDay` 保留原時段；`calendarEntriesForDate` 合併案件事件、客戶拜訪與個人行程，月曆／日 sheet／點擊（開客戶）皆支援；`calendarEntriesForDate` 以 all-day 優先再時間排序。
- **客戶關係**：frontmatter `關係: ["[[姓名]]"]`；`parseRelationList` 支援 wiki link 變體／plain；`normalizeCustomerRelations` 驗證自己／不存在；`createCustomer`／`updateCustomer` 雙向寫入、移除、改名更新其他客戶 `[[舊名]]`、刪除清理；修正改名＋同時移除關係時殘留連結（移除新舊名）並補測試；snapshot `relations` 排序。前端 `CustomerMultiCombobox`（多選既有、排除自己／改名中名稱、可搜尋、無 create）、`CustomerDialog` 表單欄位＋唯讀頁可點 `.lv-relation-link`（44px）開對方客戶。
- **Agent 綁定**：`binding: self`（`行程/`）、`binding:customer`（客戶拜訪 marker）、`binding: case`（案件 `events[]`，legacy 正規化）；README／plugin README／使用說明加入對照表（自己＝不需拜訪或案件進度；客戶＝只需拜訪紀錄；案件＝要加案件進度追蹤）。
- **Demo 範例**：`demo-vault` 增至 20 位假客戶（6 既有＋14 新：王家 3、林家 3、張家 3、郭家 3、陳家 4、趙家夫妻、李小姐夫妻；兩兩對稱 `關係`）；新增 `行程/` 6 筆個人行程、指定 7 筆新拜訪＋新客戶示範拜訪（合計 39 筆拜訪）；更新首頁、客戶範本、使用說明；6 案件與例行不動。
- **測試／文件**：vault **59/59**（新增關係 2、拜訪時段 2、個人行程 2、事件 binding 1）；client **21/21**（新增三選一／框選、+1 小時與驗證、關係、拜訪時段與個人行程共 4 項）；locale **449** keys；README、plugin README（API／snapshot v4）、使用說明（三選一／框選／+1 小時／關係）、HIG 審查（item 23、D3／D4 更新）、DEV_NOTES；正式 Vault 指南同步（備份 `.tmp/vault-backup-20261226-events-relations/vault`）。
- **正式 Vault 補寫（2026-12-26 23:15）**：使用者回饋 `/mnt/hdd/壽險行事曆Vault` 只有 4 位客戶（先前 20 位範例只在 `demo-vault`）。已先完整備份 `.tmp/vault-backup-20261226-real-20customers/vault`，再用 backend store 寫入 16 位新客戶（合計 20：王／林／張家各 3、陳家 4、郭／李／趙夫妻、周小姐）、既有 4 位客戶加 `關係` 與 3 筆新拜訪、7 筆指定新拜訪、`行程/` 6 筆個人行程；5 件案件、例行、每日與原有 13 筆拜訪內容不變。Snapshot：20 customers／5 cases／6 selfEvents／20 visits／36 條對稱關係邊／0 不對稱。`首頁.md` 同步更新為 5 案件、20 客戶、6 行程。
- 未實拍／VoiceOver；拖曳僅滑鼠／觸控筆；Obsidian Full Calendar 尚未自動納入 `行程/` 與客戶拜訪（以 DSH 行事曆為準，指南已註明）。

### 第二十二輪：日 sheet 右下「+」與右側新增面板、時間預覽（2026-12-26）
- **日 sheet／FAB／右側面板**：日 sheet 移除動作列；`.lv-day-main` 右下改放 56px `.lv-day-fab`（`day.fabAria`＝「新增行程或代辦事項」）。點「+」呼叫 `openPanel('event')`，**不關閉日 sheet**，`.lv-day-modal.has-sidepanel` 桌機改 flex row（寬 `min(1260px,100%)`、主日行程＋400px `.lv-day-sidepanel` 並排），≤900px 面板 `position:absolute; inset:0` 覆蓋日 sheet。面板上方 `.lv-segmented` 以原生 button＋`aria-pressed` 切換「新增行程」／「新增代辦事項」＋關閉鈕（`panel.aria`／`panel.switchAria`／`panel.closeAria`）。移除 Workbench `addEvent` 狀態、`openAddEvent`／`closeAddEvent`／`saveAddEvent`、`onCreateEvent`／`onCreateRoutine`、`openDayCreate` 與獨立 `AddEventDialog` modal（`returnDayDate` 亦移除）。
- **沿用既有表單**：`AddEventDialog`／`RoutineDialog` 新增 `embedded` 模式，只輸出 `.lv-day-panel-form`（`ref`＋`tabIndex:-1`），不開第二層 overlay／modal；Props 加 `guardRef`、`focusRootRef`、`onTimePreview`。Workbench 改由 `submitAddEvent` 儲存行程（成功由面板 `closePanel`，日 sheet 保持開啟）；`RoutineDialog` 面板仍呼叫 `saveRoutine`，成功由 wrapper `closePanel`。`useDialogLifecycle` 新增第 4 參數 `lockScroll`（內嵌表單 `false`，不鎖日時間軸捲動）。
- **dirty／焦點**：內嵌表單把 `guard` 寫入 `panelGuardRef`；`requestPanelMode`／`requestPanelClose`／`runWithPanelGuard`（今天、前後日、日 sheet 關閉、點行程事件、點 overlay 背景）都先經 `guard.request`，未儲存時顯示 `DiscardConfirm` 於面板內。`focusRootRef=sidePanelRef` 令 Tab trap 包含分段切換與關閉鈕；日 sheet 的 `useDialogLifecycle` 在面板開啟時 `active=false`，Esc 由面板處理（dirty 先確認再關）；面板關閉後焦點回「+」。
- **時間預覽與自動捲動**：`AddEventDialog`（`date`）與 `RoutineDialog`（`startRecur`）以 `onTimePreview({ date, allDay, startTime, endTime })` 回報；`DayDialog` 僅在 `preview.date === day.date && allDay === false && end > start` 時於 `.lv-day-track` 畫 `.lv-day-preview`（accent 虛線框、`--lv-accent-soft` 底、顯示 `HH:MM–HH:MM`、`aria-hidden`），top／height 依分鐘即時調整；`useEffect` 以 `getBoundingClientRect` 計算並 `scrollTo` 置中（`prefersReducedMotion()` 用 `auto`，否則 `smooth`）。改成全天或日期移到別天時預覽隱藏；拖曳框選放開改呼叫 `openPanel('event', { allDay:false, startTime, endTime })`（面板已開啟時不啟動拖曳）。
- **回饋補正（同輪）**：右側面板開啟時仍可直接拖曳時間格重新選取；`handleTrackPointerDown` 不再因 `panelMode` 提早返回；pointerup 改 `runWithPanelGuard(() => openPanel('event', ...))`，有未儲存內容先顯示 `DiscardConfirm`；拖曳期間 `hasPreview` 加 `!drag` 隱藏舊預覽框；`dragHint` 持續顯示；locale `day.dragHint` 文字更新；指南再次同步（備份 `.tmp/vault-backup-20261226-drag-panel/vault`）；測試仍 59/21、locale 452。
- **測試／文件**：vault **59/59** 不變；client **21/21**（改寫日 sheet static test：FAB／側面板／embedded／focus root／dirty guard／預覽與自動捲動／拖曳開面板（含面板開啟時拖曳與 guard）；HIG test 改驗 FAB 56px、segmented 44px、預覽框、面板 CSS；項數不變）；locale **452** keys（新增 `day.fabAria`、`panel.aria/switchAria/closeAria`，移除 `day.actionsAria`）；README、plugin README、使用說明（+／面板／預覽／拖曳開面板）、HIG 審查（item 24、D3/D4、限制）、DEV_NOTES；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261226-day-panel/vault`）。
- 未實拍／VoiceOver；桌機並排（面板開啟時仍可拖曳時間格）、≤900px 面板全覆蓋（覆蓋時需先關面板才能拖曳）；拖曳僅滑鼠／觸控筆，觸控用「+」；預覽只反映當日非全天時段。

### 第二十三輪：進度／拜訪紀錄操作列滑過才顯示、與標題同高（2026-12-27）
- **共用 hover 規則**：純歷史紀錄列與客戶拜訪列補上 `lv-history-event-item`（事件列原有；拜訪為 `lv-history-item lv-history-event-item lv-visit-item`），三種列共用 `.lv-history-event-item .lv-history-event-actions:not(.is-confirming)`：在 `@media (hover: hover) and (pointer: fine)` 下 `opacity: 0; pointer-events: none; transition: opacity .12s ease`，`.lv-history-event-item:hover`／`:focus-within` 時 `opacity: 1; pointer-events: auto`；`.is-confirming` 不受影響；觸控／無 hover 維持常顯。
- **按鈕與標題同高**：`.lv-history-action-btn`／`.lv-history-confirm-btn` 與 `.lv-history-event-actions .lv-btn-small` 由 `min-height: var(--lv-touch)` 改為 `height: calc(var(--lv-font-body) * var(--lv-leading-body))`（與 `.lv-history-title` 同高、`min-height: 0`、12px 字、膠囊圓角、padding 8px），列高由標題行決定，按鈕顯示或隱藏都不會把 `.lv-history-body`／`.lv-visit-body` 往下擠；`.lv-history-row` 維持 `minmax(0,1fr) auto`，≤560px 取消單欄改成縮 gap，操作欄留在標題右側。
- **測試／文件**：vault **59/59** 不變；client **21/21**（更新拜訪／歷史列 class 斷言；新增 hover/focus CSS、compact height、標題同高 token、≤560px 不再單欄的 static 檢查；項數不變）；locale **452** keys 不變；README、plugin README、使用說明、HIG 審查（item 25、D3、限制）、DEV_NOTES；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-history-hover/vault`）。
- HIG 取捨：按鈕視覺高度約 23px，低於 44px 觸控建議（依使用者要求與標題同高）；桌面 hover 才顯示、鍵盤 focus-within 可達，觸控維持常顯；尚未在已登入 UI／VoiceOver 實測。

### 第二十四輪：時間框上下限拖拉、動態邊緣自動捲動、時間範圍移到時間軸（2026-12-27）
- **預覽框上下限拖拉**：`.lv-day-preview` 加 `.lv-day-preview-handle--start`／`--end`（top -5／bottom -5、高 14px、`pointer-events: auto`、`cursor: ns-resize`、hover/active accent 抓手；預覽維持 pointer-events none、移除 overflow hidden）；`startResize` 以 `minuteFromClientYRaw` 與邊緣分鐘算 offset 保留抓取偏移，`applyResizeAtPointer` 以 5 分鐘對齊、最短 5 分鐘更新 `preview`；pointer capture＋`handleResizePointerMove`／`Up`／`Cancel`；`handleResizePointerUp` 有變動時 `setTimeSync({ nonce, startTime, endTime })`，內嵌 `AddEventDialog`／`RoutineDialog` 加 `timeSync` prop 與 useEffect 更新 `startTime`／`endTime`（dirty 生效）；`openPanel`／`closePanel`／`requestPanelMode` 清除 timeSync 防舊值覆蓋；Routine 也可拉。
- **動態邊緣自動捲動**：`pointerRef` 記錄 y／t／vy／frameT，`recordPointer` 以 dt 平滑 vy；`edgeScrollSpeed` 用 `.lv-day-scroll` 可視範圍 `zone=min(72,max(40,height*0.22))`：靠近邊緣 `5.5 × inside^1.8`、畫面外 `min(46, 5.5 + (factor-1) × 24)` 連續加速，再乘 `1 + min(2.4, |vy| × 0.55)`；`autoScrollStep` rAF 每幀依 dt 換算位移，捲動後 `applyPointerTime` 重算選取（建立 15 分鐘／拉邊緣 5 分鐘）；`startAutoScroll`／`stopAutoScroll`，pointerup／cancel／關閉面板／unmount 停止；pointer capture 讓游標移出仍持續。
- **時間範圍移到時間軸**：移除 `.lv-day-preview-label`；`.lv-day-grid` position relative，加 `.lv-day-axis-callout`（left 0、z-index 6、pointer-events none、aria-hidden）放 `HH:MM–HH:MM`；閒置預覽 surface 小膠囊置中，`drag || resizeEdge` 加 `.is-active` 背景主按鈕實心色、字級 17px（`--lv-font-headline`）、accent 陰影；拖曳建立顯示 pointer 邊、拉 start/end 顯示對應邊，top clamp 20–2092px。
- **測試／文件**：vault **59/59** 不變；client **21/21**（新增 static 檢查：把手 markup／cursor ns-resize／offset 與 5 分鐘 clamp／timeSync 表單 effect／edgeScrollSpeed 連續曲線與 velocity boost／rAF scroll＋applyPointerTime／axis callout active／移除 preview label／CSS 抓手與 callout）；locale **452** 不變；README、plugin README、使用說明（上下限拖拉、動態自動捲動、軸上時間範圍放大底框）、HIG 審查（item 26、D3、限制）、DEV_NOTES；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-resize-autoscroll/vault`）。
- 尚未在已登入 UI 實拍／量測捲動手感或 VoiceOver；上下限把手僅滑鼠／觸控筆（觸控用時間欄位）；把手命中約 24px 低於 44px；沿用既有 static 測試與 59/59 後端快照。

### 第二十五輪：左側內嵌 DSH 對話面板、收合／調寬與 plugin 並排（2026-12-27）
- **需求**：操作 plugin 時畫面左側也要有較窄的 DSH 介面，能一邊操作 Vault、一邊與 Agent 對話協作。
- **方案（官方 slot，不造假聊天）**：調查 DSH `dsh-client-ui-slots`／`dsh-client-ui-renderer`／`dsh-client-ui-conversation`／`dsh-client-ui-session`／`dsh-client-ui-subagent` 後，確認 root-scoped `main` 可宣告 session-maybe 子 slot 承接目前選取 Session 的 standard hooks，且每個 entry 的 kit 都附 `renderFactorySlot`；`conversation.content` 是可重用的 session-maybe Component Factory，`variant: 'embedded'` 支援內嵌。註冊 `main` 時加 `children: { 'lifevault.applehig.chat': { kind: 'single', scope: 'session-maybe' } }`，另註冊 `lifevault.applehig.chat` → `LifeVaultDshChatHost`；Workbench 以 `renderSlot('lifevault.applehig.chat', { t, openConversation })` 放入左側 dock。
- **Conversation host**：`LifeVaultDshChatHost` 比照 DSH subagent 的 `ConversationSlotPanel`：`useSession`／`useConversation`／`useSessions` 推算 `shellPhase`、`summaryBlank`、`settling`、`hero`；完全無 Session 時渲染自己的 `.lv-dsh-empty` 與「開啟完整對話」按鈕（`ctx.layout.selectPanel(null)`）；有 Session（含 blank）則呼叫 `renderFactorySlot('conversation.content', { variant: 'embedded', phase: settling ? 'settling' : hero ? 'hero' : 'active', hero, onWorkspaceSelected: async () => openConversation() }, { slots: { views: LifeVaultFixedChatView } })`，blank Session 顯示 DSH hero／workspace picker（選工作區先導向完整對話），`LifeVaultFixedChatView` 以 `props.renderSlot('conversation.session', { view: 'chat' })` 固定 Chat view。client `inject` 加 `layout`；manifest `dsh.client.inject` 加 `@deepseek-ai/dsh-client-ui-chat`；不注入 workspace（hero 不渲染 workspace picker）。
- **版面**：`.lv-page` 保留 `overflow-y:auto` 供 loading／error／setup 狀態；ready 狀態加 `.has-workbench` 才 `overflow:hidden`；新增 `.lv-workbench`（flex row、position relative）、`.lv-page-scroll`（flex:1、height 100%、overflow-y auto／overflow-x hidden；承接原頁面捲動，`scrollIntoView` 等仍作用）、`.lv-dsh-dock`（flex 0 0 var(--lv-dsh-width,340px)、column、surface 底、divider 右框）、`.lv-dsh-resizer`；`.lv-dsh-chat` flex:1 填滿，`.lv-dsh-chat > [data-slot-factory]` 以 `display:flex !important` 覆蓋 inline `display:contents`、子層 flex:1，確保 embedded `.root` height:100% 撐滿。`shellRef` 改指 `.lv-workbench`，modal 開啟時 dock 與 plugin 一同 inert；modals 仍為 `.lv-page` 直接子層 fixed overlay。
- **面板列與開關**：dock 列 `.lv-dsh-head`：chat icon＋「DSH 對話」、重新整理（沿用 `refresh`，disabled/lv-spin）、展開完整對話（`arrowUpRight` → `ctx.layout.selectPanel(null)`）、收起（`close`）；下方 `.lv-dsh-hint` 提醒「邊做邊問 Agent；改完 Vault 後按重新整理。」。頁首 actions 新增 `.lv-dsh-toggle`（44px、`aria-expanded`／`aria-controls='lv-dsh-dock'`、active accent soft、title／aria 依開合切換 `dsh.open`／`dsh.close`）；`Icon` 新增 `chat`（bubble outline）。
- **寬度與持久化**：`dshWidth` 預設 340，讀寫 `localStorage` `dsh.lifevault.applehig.chatDockWidth`（300–480、四捨五入）；`dshOpen` 讀寫 `dsh.lifevault.applehig.chatDock`（`open`／`closed`），無記錄時 `window.innerWidth >= 1180` 才預設開啟；localStorage 例外全部 try/catch。`.lv-dsh-resizer`：11px、負 margin 5px 疊在邊界、`role=separator`、`aria-orientation=vertical`、`aria-valuemin=300`／`aria-valuemax=480`／`aria-valuenow`、`tabIndex=0`；pointerdown 記 startX／startWidth＋setPointerCapture，pointermove 依 dx clamp 300–480，pointerup/cancel 釋放；鍵盤 ←／→ ±16px、Home／End 到 300／480；resizer 視覺 1px divider、hover／focus／active accent 2px。
- **窄版與讓位**：`@media (max-width: 900px)`：dock 改 absolute overlay（left/top/bottom 0、width min(var,--dsh 340px,88vw)、z-index 41、sheet 陰影、border strong），`.lv-dsh-scrim` 顯示為 absolute inset 0（z-index 40、bg-mask-3、點擊收起），resizer 隱藏；scrim 為 `tabIndex:-1`、`aria-hidden`。`@media (min-width: 901px)` 且 `.lv-page.has-dsh`：`.lv-shell` gutter 24px／padding-top 24／bottom 32；`.lv-month-layout` 單欄 `minmax(0,1fr)`；`.lv-stats` 兩欄；避免 dock 開啟但 viewport media 仍為寬版造成月曆擠壓。
- **隔離 DSH 樣式**：頁面級資料 reset 改為 `.lv-page :is(button, input, textarea, select):not(.lv-dsh-dock *)`／`button:not(...)`／focus-visible／disabled／aria-busy 都排除 dock descendants；避免 `.lv-page button { font-size: inherit; line-height: inherit }` 等規則破壞 DSH 原生按鈕；`.lv-dsh-dock` 設 `font-size: var(--dsh-content-font-size, 0.875rem)`、`line-height:1.5`；其餘 `.lv-page` token（`--lv-*`）不影響 DSH 的 `--dsw-*`。
- **測試／文件**：`npm test`：vault **59/59**、client **22/22**（更新註冊測試：`inject` 三項、main children spec、child slot 註冊；新增「embeds the current DSH conversation in a resizable left dock」static test，涵蓋 renderFactorySlot／embedded props／views／session view／toggle／dock／resizer／aria／localStorage／selectPanel／CSS flex、dock width、resizer cursor、has-dsh 單欄、≤900 抽屜、`:not(.lv-dsh-dock *)`）；locale **463** keys（新增 11 個 `dsh.*`，zh/en parity、無 unused）；CSS braces 0、無 literal color、`git diff --check` 通過。文件：README、plugin README、`demo-vault/00_使用說明.md`、HIG 審查（item 27、驗證限制）、本筆記；正式 Vault 只同步使用說明（備份 `.tmp/vault-backup-20261227-dsh-dock/vault`），不改正式資料。
- 尚未在已登入 DSH UI 實拍／VoiceOver；嵌入 Conversation 的實際高度、composer 選單層、resizer 手感與 ≤900px 抽屜仍需手動確認。正式 Vault 未改資料；demo 未改資料。

### 第二十六輪：月曆每日格固定同高、從行事曆開客戶卡片關閉回行事曆（2026-12-27）
- **每日格同高**：`.lv-month` 加 `grid-auto-rows: 186px`；`.lv-day` 移除 `min-height: 112px`，改 `height: 100%; min-height: 0; overflow: hidden`；`.lv-day-head`／`.lv-day-tasks`／`.lv-day-events` 加 `flex: none`，避免 flex shrink 或內容撐高；`.lv-month .lv-day-head:focus-visible { outline-offset: -3px; }` 避免鍵盤焦點框被 cell 裁切。桌機最大配置（2 條代辦 33.4px＋3 行程 78px＋另有 N 件 20px＋gap 9px＋margin 2px＋head 30px＋padding 10px＋border 2px ≒ 184.4px）以 186px 容納；手機 `≤720px` 列高 96px（以最壞 2 列標記 94px 計算）、`≤430px` 列高 118px（3 列標記 44＋60＋8＋4＋2＝118px）；`.lv-month .lv-day` 改 `height:100%; min-height:0`。內容上限不變（3 行程＋「另有 N 件」、代辦 1–2 條或 `+N`）。
- **行事曆開客戶卡片回行事曆**：新增 `openCustomerDialog(id)`（setOpenCaseId(null)／setOpenCaseEventId(null)／setCustomerStartEdit(false)／setOpenCustomerId(id)，**不 setPage**）；`showCustomer(id)` 改為 `openCustomerDialog(id); setPage('customers')`。Workbench 的 CalendarPage 與 DayDialog `onOpenCustomer` 都改呼叫 `openCustomerDialog(id)`；因開啟時 page 仍為 `calendar`，`closeCustomer`（只清 `openCustomerId` 與編輯狀態）後停留在行事曆，不再跳客戶頁。案件詳情內 `onOpenCustomer: showCustomer` 仍切客戶頁；CustomerDialog 內關係連結仍只換 `openCustomerId`、沿用原頁。
- **測試／文件**：vault **59/59** 不變；client **23/23**（更新月曆 `.lv-day` 正則並新增列高／手機列高／focus-offset 守則；新增「calendar customer visit sheets keep the calendar page underneath on close」：helper 不改 page、月份與日 sheet 兩個 `onOpenCustomer` 使用 helper、`showCustomer` 才 setPage、`closeCustomer` 不 setPage；更新日 sheet 客戶開啟斷言）；locale **463** keys 不變；CSS braces 0、無 literal color、`git diff --check` 通過。文件：README、plugin README、使用說明（行事曆頁）、HIG 審查（item 28、驗證限制）、本筆記；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-month-cells/vault`），不改資料。
- 尚未在已登入 DSH UI 實拍或量測實際列高／格內留白／VoiceOver；桌機 186px 與手機 96／118px 為 CSS 推算與 static 驗證。

### 第二十七輪：月格近正方形、代辦 chip 有框、月曆不顯示代辦時間（2026-12-27）
- **需求**：186px 格高太長，月格要更接近正方形；手動加入的代辦在月曆只有文字沒有框；代辦時間不可像之前行程一樣出現在月曆標題。
- **格高與 chip**：`.lv-month grid-auto-rows` 186→114px；`.lv-day` gap 2px、padding 2px 5px；`.lv-day-head` min-height 28px；`.lv-day-tasks`／`.lv-day-events` gap 2px、margin-top 0；`.lv-event` 改 height 18px／min-height 18px／padding 0 5px／caption 12px；4 列 78px＋head 28＋gap 2＋padding 4＋border 2＝114px。手機列高 96px／≤430px 120px（移除舊 118px）；`.lv-month .lv-event` 手機 height 20px、min-height 20px；`lv-day` gap 2px 後 44 head＋2＋2/3 列記號 44/68＋4 padding＋2 border＝96/120px。
- **代辦 chip**：`MonthDayCell` 改 `shownEvents = entries.slice(0, 3)`、`hiddenEvents = entries.slice(3)`、`taskBudget = Math.max(0, 4 - shownEvents.length)`、`shownTasks = tasks.slice(0, taskBudget)`、`hiddenTasks = tasks.slice(taskBudget)`；`shownTasks` 改輸出 `.lv-event lv-event--task lv-day-task` 按鈕（淡綠底、`.lv-task-box` 核取方塊／完成勾勾、`.lv-day-task-title`；`.is-done` 綠字刪除線）；`.lv-day-tasks` 不再有 `compactTasks`／`+N 項代辦事項` 按鈕；`.lv-event-more` 列移除。hiddenCount＝hiddenTasks＋hiddenEvents，於 `.lv-day-head` 右側 `.lv-day-overflow` 顯示 `+N`，`hiddenSummary` 放 head title／aria-label，點擊開當日行程。
- **時間**：代辦 chip 可見文字只有 `task.title`；`task.time` 只放 `title`／`aria-label`（與 event chip 同一模式）；代辦完成狀態併入 label；hiddenSummary 任務列只含 title。移除 locale `calendar.todoItems`（locale **462** keys）；`calendar.more` 仍用於 head aria。
- **無障礙**：任務 chip 與 event chip 同為 `tabIndex: -1` 的滑鼠／觸控入口，日期 head 仍是 roving 鍵盤入口（aria-label 加入隱藏摘要、title 放 hiddenSummary）；手機隱藏任務 chip 與 overflow，保留行程記號；桌機 chip 18px 為密集月檢視取捨。
- **測試／文件**：vault **59/59** 不變；client **23/23**（改寫月曆測試：114px／96px／120px、18px chip、boxed task、時間只在 title/aria、4 列預算、`+N` badge、移除 old more 控制；仍含 calendar customer 回頁與 DSH dock 測試）；CSS braces 0、無 literal color、`git diff --check`；文件：README、plugin README、使用說明（行事曆頁）、HIG 審查（item 29、驗證限制）、本筆記；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-month-square/vault`），不改資料。
- 尚未在已登入 UI 實拍實際高寬比、18px chip 可讀性、`+N` badge 或 VoiceOver；比例依月格寬 90–125px 推算約 0.91–1.27。

### 第二十八輪：移除逾期狀態、紅色樣式與逾期摘要（2026-12-27）
- **需求**：行程已無過期問題；刪除所有逾期相關功能，卡片與月曆不再因逾期或快到期變紅，原本逾期者改為一般行程。
- **案件 tone／dueInfo**：`toneFromDue(due, today)` 移除負 delta → overdue，改 `diffDays(today, due) === 0 ? 'today' : 'upcoming'`；`dueInfo` 只對 `today` 設「今天」、`upcoming` 且 `days > 0` 設「N 天後」，過去日期 relative 為空。`CaseCard`／`CaseListRow` 移除 overdue badge、alert icon、`.is-overdue` class 與 aria 多餘 `·`；`.lv-case.is-today`／`.is-closed`、`.is-done` 保留；`sortCasesByProximity`、`caseNextSchedule` 不動。
- **月曆／日 sheet**：`calendarEntryTone` 未完成案件使用 `toneFromDue`（過去→upcoming 一般行程）；`MonthDayCell` 的 toneLabel／icon 移除 overdue；`MonthCalendar` legend 移除「逾期」 `<li>`；`DayDialog` `iconFor`／`statusPrefix` 移除 overdue；CSS 移除 `.lv-legend-icon.is-overdue`、`.lv-event.is-overdue`（含 mark 與 hover）、`.lv-case.is-overdue`（含 hover）、`.lv-status.is-overdue`、`.lv-due.is-overdue`、`.lv-day-chip.is-overdue`、`.lv-day-event.is-overdue`、mobile `.lv-month .lv-event.is-overdue`。
- **摘要**：移除 `overdueCases` 與逾期 stat 卡；`.lv-stats` `repeat(4)`→`repeat(3)`，刪 `.lv-stat--error`／`--ok`；`.lv-page.has-dsh .lv-stats` 維持 2 欄、≤900 2 欄、≤360 1 欄；摘要改為進行中案件、今日例行、最近期限。
- **locale／文件／測試**：移除 `stats.overdue*`、`legend.overdue`、`case.overdue*` 共 6 keys（locale **456** keys，zh/en 無缺／無 unused）；新增 client test「overdue concept is removed so past-due cases and events stay normal」：以 `new Function` 實測 `toneFromDue`（過去/今天/未來/空值）、`dueInfo` days>0、`calendarEntryTone` 分支、source/CSS 無 overdue、summary 3 卡、legend 2 項、locale 無逾期字串；client **24/24**、vault **59/59**；CSS braces 0、無 literal color、`git diff --check`。文件：README、plugin README、使用說明（行事曆頁）、HIG 審查（item 30、驗證限制）、本筆記；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-no-overdue/vault`），不改資料。
- 尚未在已登入 UI 實拍過去到期日卡片／月曆行程／3 卡摘要與 200% 縮放；以 CSS／static 與資料推導驗證。

### 第二十九輪：月曆事件不再依日期上色、案件到期前 1 天琥珀「即將到來」膠囊（2026-12-27）
- **需求**：月曆上快到期的行程不要再特別上色，與一般行程相同；快到期案件只要在到期前 1 天，在案件頁用跟「已結案」一樣的方法標示「即將到來」，顏色不用綠色，採 Apple 風格提醒色。
- **月曆 tone**：`calendarEntryTone(entry, today)` 改只回 `entry.kind === 'case' && entry.completed ? 'done' : 'upcoming'`；不再有 today tone、past→done（非完成）；`MonthDayCell` 移除 `tone === 'today'` 的 `legend.today` toneLabel／clock icon，只留 done check／dot；`MonthCalendar` legend 移除 today `<li>`，keep upcoming dot；DayDialog 事件不再產生 `is-today`（task chip warning 樣式不動）。CSS 移除 `.lv-event.is-today`（bg/mark/hover/mobile 群組）、`.lv-legend-icon`、`.lv-legend-icon.is-today`；locale 移除 `legend.today`。
- **案件 soon badge**：新增 `caseComingSoon(item, today)`＝`!isClosed && !item.completed && item.due && diffDays(today,item.due)===1`。`CaseCard` 加 `soon`，badge 在 closed 後 else soon 輸出 `<span className="lv-status is-soon">即將到來</span>`；`CaseListRow` trailing 同位置替換 due date（closed → soon → due），aria 兩者加 `· 即將到來`。移除 Card/List `tone === 'today' ? ' is-today'` class 與 `.lv-case.is-today` CSS；`toneFromDue` 保留 today/upcoming 供 dueInfo「今天」/「N 天後」。CSS `.lv-status.is-soon { border-color: var(--lv-warning-border); background: var(--lv-warning-soft); color: var(--lv-warning-text); }`（Apple warn/amber；非綠）。locale 新增 `case.soonStatus`（即將到來／Coming up），key 數仍 **456**（-legend.today +case.soonStatus）。
- **資料驗證**：正式 Vault today 2026-12-27；未結案未完成且 due 12-28 的「鍾心滿福50萬」diffDays=1 → 顯示即將到來；12-21、12-18 已過期案件 diffDays 負 → 無 badge；今天行程（visit/self）tone 由 today 改 upcoming。
- **測試／文件**：新增 client test「cases due tomorrow show an amber coming-up badge one day before, without today card colors」：`caseComingSoon` 8 組邊界（明天／今天／後天／過去／已結案 closed/status／completed／空 due）、卡片與清單 badge 與 aria、amber token、無 `.lv-case.is-today`／`.lv-event.is-today`／`.lv-legend-icon`、圖例 1 項、月曆 cell 無 today tone/clock、locale `case.soonStatus` 與無 `legend.today`；更新 overdue test 的 `calendarEntryTone` 行為（done 只有 completed case，其餘 upcoming）與圖例 1 項。client **25/25**、vault **59/59**；CSS braces 0、無 literal color、`git diff --check`。文件：README、plugin README、使用說明、HIG 審查（item 31、驗證限制）、本筆記；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-soon-badge/vault`），不改資料。
- 尚未在已登入 UI 實拍 badge 實際排版／VoiceOver／200% 縮放、月曆今天事件與「即將到來」在 12/28 後續日期的切換；以 static 測試與資料推導驗證。

### 第三十輪：客戶詳情「新增拜訪紀錄」按鈕縮小至標題高度（2026-12-27）
- **需求**：客戶卡片內的「新增拜訪紀錄」按鈕高度縮小到接近「拜訪紀錄」標題與旁邊文字；原本按鈕變大造成與上方備註框之間排版不佳。
- **實作**：`.lv-visit-add` 維持 `flex: none`，加入 `box-sizing: border-box; height: var(--lv-history-line); min-height: 0; padding: 0 var(--lv-space-2); border-radius: 999px; line-height: 1;`，與歷史操作列的小按鈕同高（約 23px）；plus icon 由 16 改 14，與標題 icon 一致。按鈕仍保留 `.lv-btn-primary` 的 primary 填色與 focus／active／disabled 樣式。
- **測試**：更新 client visit header 守則（plus size 14、`.lv-visit-add` 高度／padding 規則）；client **25/25**、vault **59/59** 通過。
- 尚未在已登入 UI 實拍按鈕與上方備註框的實際間距；以 static CSS 與測試驗證。

### 第三十一輪：月／週下拉選單、週檢視與行事曆滾輪切換（2026-12-27）
- **需求**：滑鼠停在行事曆上滾輪上下滑動要能切換月份；原本顯示月份天數（「N 天」）的位置改成下拉選單，選擇以「週」或「月」呈現。
- **下拉／locale**：`.lv-range-chip`（`calendar.daysCount`）改為 `.lv-view-select-wrap` + `select.lv-view-select`（選項 month／week、`chevronDown` icon、`aria-label`／`title` `calendar.viewLabel`）；`inMonthCount` 移除；`calendar.monthLoading` 改放在 `.lv-sr-only` `role=status`；新增 `calendar.viewMonth`／`viewWeek`／`weekPrev`／`weekNext`／`thisWeek`／`viewLabel`，移除 `daysCount`（locale **461** keys）。`MonthCalendar` 收 `view`、`weekStart`、`onChangeView`、`onPrev`、`onNext`；`CalendarPage` 轉傳；`Column` CSS：select 44px、`.lv-view-select-icon` 絕對定位、hover 背景；無 `.lv-range-chip`。
- **週檢視**：新增 helpers `addDays`／`mondayOf`／`weekRangeLabel`／`weekStartForMonth`／`snapshotHasWeek`；Workbench 增加 `calendarView`（localStorage `dsh.lifevault.applehig.calendarView`）與 `weekStart`；`stepPeriod` 分流 `changeMonth`／`stepWeek`；`stepWeek` ±7 天，目標週在目前 snapshot padded grid 直接 `setWeekStart`，否則 `loadMonth(targetStart 月份, () => setWeekStart(target))`；`loadMonth(target, afterLoad)` 回傳 boolean、retry 保留 afterLoad；`changeCalendarView` 週模式以目前月份（本月今天、其他月 1 日）算 weekStart；`goToday` 週模式回今天所在週；`MonthCalendar` 週模式 `calendarDays` = 目標週 7 天，標題 `weekRangeLabel`，箭頭「上一週／下一週」、Today「本週」；`.lv-month.is-week` 174px（≤720 96、≤430 120）；`MonthDayCell` 加 `weekView`（`is-outside` 僅在月模式）與 `maxRows`（月 4／週 7）；週模式 ↑↓ 不跨出、Home/End 週內。
- **滾輪**：`MonthCalendar` 以 `sectionRef` 掛 `wheel`（`passive:false`）：Ctrl/Cmd、`select, option`、水平滾動不處理；在行事曆區塊 `preventDefault`；累積 `deltaY` ≥40、cooldown 600ms、`lastAt` 260ms 靜止間隔防慣性；向下 `onNext`、向上 `onPrev`；`monthBusy` 忽略；月模式切月、週模式切週。
- **資料驗證**：正式 Vault `snapshot({month:'2026-12'})` today=2026-12-27；days 35 天（2026-11-30–2027-01-03）；week 2026-12-21–27 有 7 天、week 2026-12-28–2027-01-03 有 7 天與 6 筆 tasks（padded days）。`2027-01` snapshot range 2026-12-28–2027-01-31，故 2027-01-04 起的週需載入 1 月；`snapshotHasWeek` 判斷避免多餘 fetch。
- **測試／文件**：新增 client test「calendar switches months or weeks by mouse wheel and offers a month/week view dropdown」：helper 行為（mondayOf/addDays/weekRangeLabel 同月、跨年、EN；weekStartForMonth 本月／他月；snapshotHasWeek）、Workbench state／persistence、view select 與 options、週標題／aria、wheel 守則（passive false、修飾鍵、select、水平、preventDefault、閾值 40、600ms、260ms quiet gap、方向）、`MonthDayCell` weekView/maxRows、CSS 高度與 select 樣式、無 `.lv-range-chip`、locale 新舊 keys。client **26/26**、vault **59/59**；locale 461；CSS braces 0、無 literal color、`git diff --check`。文件：README、plugin README、使用說明、HIG 審查（item 32、驗證限制）、本筆記；正式 Vault 僅同步指南（備份 `.tmp/vault-backup-20261227-week-view/vault`），不改資料。
- 尚未在已登入 UI 實拍滾輪手感、軌跡板慣性、原生 select 深色主題、跨月週與 VoiceOver／200% 縮放；以 static 測試與 snapshot 資料驗證。

### 第三十二輪：週檢視每日格加高、點日期開當日時間軸（2026-12-27）
- **需求**：改成週檢視時，每一天的格子要拉大；點進某一天時以時間軸方式呈現。
- **實作**：`.lv-month.is-week` 列高由桌機 174px、≤720px 96px、≤430px 120px 改為 `clamp(260px, 40vh, 420px)`、`clamp(200px, 32vh, 300px)`、`clamp(180px, 30vh, 260px)`；月檢視 114／96／120px 不變。`MonthDayCell` 的 `onClick: () => onOpenDay(day.date)`（以及日期按鈕）維持不變：Workbench 的 `onOpenDay: (date) => showDay(date)` 開啟 `DayDialog`，內含當日全天列、00:00–23:00 時間軸、重疊事件並排與前後一天導覽；週檢視因此點任一日期即進入該日時間軸。`maxRows`（月 4／週 7）與內容預算不變。
- **測試／文件**：client **26/26**（改寫週列高 clamp 守則、新增 `onClick: () => onOpenDay(day.date)` 守則）、vault **59/59**；locale 461 不變；CSS braces 0、無 literal color、`git diff --check`。更新 README、plugin README、HIG 審查與本筆記；未改正式 Vault 資料。
- 尚未在已登入 UI 實拍週檢視實際高度、點擊進入時間軸、200% 縮放與 VoiceOver；以 static 測試與 CSS 驗證。

### 第三十三輪：跨平台原生資料夾選擇與 `~` 路徑（2026-12-27）
- **問題**：macOS 首次設定按「瀏覽資料夾」無法開啟 Finder 選擇視窗。原因是舊 `pickFolderDialog()` 只有 `win32` 分支，其他平台直接回 `picker-unavailable`，不是 Windows／Ubuntu 交叉開發造成的檔案格式問題。
- **實作**：`pickFolderDialog()` 依 `process.platform` 分派三個 picker：`win32` 保留 `powershell.exe` + `System.Windows.Forms.FolderBrowserDialog`；`darwin` 用 `/usr/bin/osascript` 執行 `choose folder with prompt`，並以 `on error number -128` 回傳取消標記（取消→空路徑、不顯示錯誤）；其他平台依次嘗試 `zenity`／`kdialog`／`yad`，全部不可用才回 `picker-unavailable`，UI 仍可手動輸入路徑。`runFolderPicker()` 用 `execFile`（timeout 180s、maxBuffer 1 MiB），`ENOENT`／`EACCES` 視為工具不可用，非零 exit 且有 stderr 視為失敗。另加 `expandHomePath()`：`~` 與 `~/...`／`~\...` 展開到 `os.homedir()`，`setupVault` 在解析前套用；client 的 setup path placeholder 改為同時示範 macOS／Windows 路徑。
- **路徑 placeholder**：setup 的路徑輸入 placeholder 改為「選擇想要放置檔案的位置（或直接輸入完整路徑）」／「Choose where to store the files (or type a full path)」，直接說明要選的是檔案放置位置；不再是單純平台路徑範例。
- **測試／文件**：新增 [`plugin/test/platform.test.mjs`](plugin/test/platform.test.mjs) 4 項 static 守則（三個平台分支、取消、`~` 展開、client 忽略空 picker 結果、placeholder 說明），`npm test` 含新檔；client **26/26**、vault **59/59** 不變；README、plugin README、本筆記更新。
- **驗證限制**：本機是 Linux，無法實際彈出 macOS Finder 與 Windows PowerShell 對話框；以 `node --check`、static 測試與平台腳本內容驗證。macOS 上若 DSH 不是在使用者的 Aqua 桌面 session（例如 SSH、headless／遠端服務）`osascript` 仍可能無法彈窗，此時可手動輸入路徑；Linux 若無 `zenity`／`kdialog`／`yad` 亦同。

### 第三十四輪：顯示名稱改為「壽險工作台」、Vault 寫入 AGENTS.md（2026-12-27）
- **改名**：移除已安裝外掛顯示名稱的 `-apple-hig` 後綴；`壽險工作台-apple-hig` → **壽險工作台**、`Life vault Apple HIG` → **Life vault**。更新 client 的 `nav`／`title`、Plugin Manager 的 `meta.title`／描述、README、plugin README、HIG 報告與使用說明；`@local/dsh-life-vault-apple-hig` 套件 id、route `/api/life-vault-apple-hig`、panel／locale namespace 為相容性保持不變。
- **AGENTS.md**：新增 [`plugin/lib/agents-template.md`](plugin/lib/agents-template.md) 與 [`plugin/lib/vault-agents.js`](plugin/lib/vault-agents.js)；`ensureVaultAgents(root)` 只在 `AGENTS.md` 不存在時寫入（不覆蓋使用者自訂內容）。`setupVault` 完成 initialize／seed 後呼叫；插件啟動載入已設定的 Vault 時也呼叫，讓已存在的 Vault 補上。內容涵蓋自然語言指令對應、民國年換算（`115/12/28` → `2026-12-28`）、案件 events JSON／`lv-event` 紀錄、客戶 `lv-record:visit` 拜訪、個人 `行程/`、`例行/` 重複代辦、關係雙向連結、隱私與回報要求。DSH 會把 workspace 根目錄的 `AGENTS.md` 載入 workspace instructions。
- **新 Vault 種子**：`plugin/lib/vault-seeds/` 內含與 `demo-vault` 相同的 `00_使用說明.md`、`案件總覽.base`、`客戶案件.base` 與 `範本/` 4 個檔案；`seedVaultFiles(root)` 只在目標缺少時複製，新增 Vault 不再只有空資料夾，agent 可直接讀規範與範本。`package.json` 的 `files` 加入 `lib/vault-seeds/**`。`AGENTS.md` template 同步補上：欄位名稱需完全一致、YAML 值含冒號／#／引號要加雙引號、`events` 必須一行合法 JSON、既有案件追加 event 後要把頂層 `下一步`/`due`/`allDay` 對齊最早未完成 event、不確定時先讀範本或詢問。
- **測試／文件**：新增 [`plugin/test/agents.test.mjs`](plugin/test/agents.test.mjs) 4 項（寫入一次不覆蓋、template 內容、index 接線與 package `files`、seed 與 demo-vault byte-for-byte 一致且不覆寫）；client **26/26**、vault **59/59**、platform **4/4**、agents **4/4**；`lib/*.md`、`lib/vault-seeds/**` 已加入 package `files`。README、plugin README、HIG 報告與使用說明更新；正式 Vault 備份於 `.tmp/vault-backup-20261227-rename-agents/vault`，僅同步使用說明並由插件建立 AGENTS.md；未改其他客戶／案件資料。
- 尚未在已登入 UI 實拍側欄／外掛管理名稱或實際把 Vault 當 workspace 讓 agent 讀取 AGENTS.md；以 static 測試、檔案內容與 DSH `AGENTS.md` 載入規則確認。

### 第三十五輪：版本重設為 0.1.0 並公開發布（2026-12-27）
- **版本**：`plugin/package.json` 由 0.7.0 改為 **0.1.0**；README／plugin README／目前狀態標題同步；舊的 v0.4.0–v0.7.0 段落保留為歷史。
- **安裝**：新增 README「從 GitHub 安裝（公開 repo）」：DSH Web profile 的 Plugins → Add plugin 輸入 `github:PoYuHan/dsh-life-vault#v0.1.0&path:/plugin`（bundle 在 `plugin/` 子目錄，`path:/plugin` 不可省略）；repo 轉 public 後即可安裝，不列入官方目錄。
- **驗證**：vault 59/59、client 26/26、platform 4/4、agents 5/5；GitHub 公開後以 `git ls-remote`／pnpm 從 tag 取得 bundle 驗證。
- **根目錄 DSH package**：另加 repo 根目錄 [`package.json`](package.json) 宣告同名 bundle，`exports` 指向 `plugin/index.js`、`plugin/client.js`、`plugin/locale/*.json`、`plugin/icon.svg`，`dsh.bundle.patch` 指向 `plugin/cordis.patch.yml`；讓使用者直接輸入 `github:PoYuHan/dsh-life-vault`（不帶 `path:/plugin`）也能被 DSH 識別。`plugin/package.json` 仍保留，本地 profile 與帶 `path:/plugin` 的舊 spec 不受影響；新增 agents test 驗證根 package 的 exports／bundle 宣告與檔案存在。
- 尚未在另一台全新的 DSH profile 實際按下 Add plugin 驗證完整 UI 安裝流程；以 GitHub 可讀性與 pnpm 下載結果為準。

### 第三十六輪：支援 DSH 0.4.0-rc.1（2026-12-27）
- **問題**：MacBook 的 DSH 0.4.0-rc.1 顯示外掛不相容；`engines.dsh` 原本是 `^0.3.0-rc.4`，只覆蓋 0.3.x，0.4.0-rc.1 會落在範圍外。
- **修正**：root `package.json` 與 `plugin/package.json` 的 `engines.dsh` 改為 `^0.3.0-rc.4 || ^0.4.0-rc.1`（同時支援 0.3.0-rc.4 以上與 0.4.0-rc.1 以上）；版本同 bump 為 **0.1.1**，將建立 tag `v0.1.1`。
- **相容性檢查**：讀 DSH 0.4.0-rc.1 的 upgrade guide（v0.3.0-rc.4、v0.4.0-alpha.1/2/3）：插件使用的 Host `webServer` 與 Client slots（`main`、`sidebar.panellist`、`conversation.content`、`conversation.session`、`ctx.layout.selectPanel`、`ctx.locale.register`）在 0.4 套件原始碼中仍存在；本次未踩到指南列出的 breaking changes（agent loop create、workspace environment、timer std:timer、transcript width 等）。未在 0.4.0-rc.1 實機完整啟動／點擊 UI 驗證。
- **驗證**：測試同上（59/59、26/26、4/4、5/5）。

### 第三十七輪：移除滾輪切換、全天折疊、頁面獨立捲動、客戶基本資料修改（2026-12-27）
- **移除月曆滾輪切換**：`MonthCalendar` 移除 `sectionRef`、`wheelRef` 與 `wheel` listener；保留 ‹ › 按鈕、月份／週標題與「月／週」下拉選單。測試改為 `assert.doesNotMatch(calSrc, /wheelRef|onWheel|addEventListener\('wheel'/)`。
- **日 sheet 全天折疊**：DayDialog 新增 `allDayExpanded`／`allDayOverflow`／`allDayListRef`；`useLayoutEffect` 重置、以 `scrollHeight > clientHeight + 1` 量測是否超過 2 列（室窗 resize／ResizeObserver 時重測）；`.lv-day-allday-list.is-collapsed` 的 `max-height: calc(var(--lv-touch) * 2 + var(--lv-space-2))` 顯示兩列；`.lv-day-allday-toggle` 提供「顯示全部」（新增 locale `day.showAll`）／「收合」（重用 `dialog.historyCollapse`），`aria-expanded`／`aria-controls` 指向 `lv-day-allday-list`。
- **頁面與代辦事項獨立捲動**：`.lv-page-scroll` 不再整體捲動；`.lv-shell` 改 flex column、`height:100%`、`overflow:hidden`；header／tabs／stats／footer 固定；`.lv-tabpanel` 與 `.lv-page-slot` 為 flex 內容區。案件／代辦事項／客戶頁的 page slot 以 `overflow-y:auto` 捲動（四個 slot 加上 `lv-page-slot--calendar`／`--cases`／`--todos`／`--customers`）；行事曆 calendar slot 不自己捲，`.lv-month-section` 與 `.lv-todo-list` 各自 `overflow-y:auto`，`.lv-todo-panel` 改 flex column／`overflow:hidden`，讓今日代辦列單獨捲動。≤980px 與 `.lv-page.has-dsh` 的單欄版面：calendar slot 可捲、`.lv-month-layout` 回到自然高度、todo panel `max-height: min(60vh, 520px)`。
- **客戶基本資料修改按鈕**：唯讀 CustomerDialog 的「基本資料」標題列改為 `.lv-customer-info-head`（flex、標題與按鈕置中對齊）；右側新增 `.lv-customer-edit`（`height: var(--lv-history-line)`，與標題同高、pencil icon、`dialog.actionEdit`），`onClick: () => setMode('edit')` 進入既有修改表單；原本長按卡片／清單列選「修改」保留。`customers.viewHint` 中英文改成可按修改按鈕或長按。
- **測試／文件**：新增 client test「pages and the calendar todo panel scroll in their own containers」與既有 DayDialog／customer view 測試守則（全天折疊、`day.showAll`、客戶修改按鈕、viewHint）；client **27/27**、vault **59/59**、platform **4/4**、agents **5/5**；locale **462**（+`day.showAll`）；CSS braces 0、無 literal color、`git diff --check`。更新 README、plugin README、使用說明（含 `vault-seeds` 副本與正式 Vault 的 `00_使用說明.md`，備份 `.tmp/vault-backup-20261227-uifix/vault`）與 HIG 報告後續註記；版本維持 **0.1.1**，`v0.1.1` tag 指向含本輪的 commit。
- 尚未在已登入 UI 實際檢查移除滾輪後的操作、全天折疊量測、獨立捲動的視覺與觸控捲動、修改按鈕與 200% 縮放；以 static 測試與 CSS/DOM 邏輯驗證。

## 交付後調整（2026-12-26，安裝後）
- **今日代辦分類標籤**：`tasksForDate` 的 routine task（含 override）加入 `category: master.category`；行事曆右側 `TodoPanel` 的 `.lv-task-tag` 改讀 `task.category || t('todos.uncategorized')`，不再硬編碼「例行」，因此顯示「每日例行」等實際 `分類`；移除未用 locale key `todo.routine`。
- **代辦事項分類改名**：新增 Host action `renameRoutineCategory` 與 `renameRoutineCategorySync`；把 `分類 === from` 的全部 `例行/*.md` 改寫 `分類: to`，`to` 已存在時自然合併，`from: 未分類` 包含缺 `分類` 欄位的筆記；驗證空白／40 字／找不到（`category-required`／`category-too-long`／`category-not-found`）。UI：分類標題（`h3`）內是 44px 標題按鈕，平常不顯示圖示，hover／focus-visible／active 才以 opacity 顯示鉛筆圖示；點擊後原地 inline form，Enter／儲存、Esc／取消；錯誤 `role=alert`、`aria-invalid`／`aria-describedby` 並聚焦輸入；成功後 focus 回新分類標題按鈕、顯示「已將分類…」toast；不新增 modal、不再常駐編輯鈕。歷史紀錄的「修改」按鈕圖示也改用同一鉛筆 icon。
- **進度紀錄操作列**：`.lv-history-row` 改為 `grid-template-columns: minmax(0, 1fr) auto`（≤560px 單欄），`.lv-history-event-actions` 預設 `nowrap`（確認中 `.is-confirming` 才 wrap）；「完成」與「設為未完成」都加 `.lv-history-action-btn--status { inline-size: 9.25rem }` 等寬，「修改」固定在右欄同一位置，不再因完成／未完成文字長短而垂直堆疊；≤360px 才允許 actions wrap。
- **測試**：vault 31/31（新增 task category 與 rename／merge／未分類／驗證）、client 7/7（新增標籤、inline 改名、history grid／等寬／is-confirming static 守則）；`npm test` 通過。
- **HIG 註記**：上述為 R3 判讀後的交付後功能調整；新增控件沿用 44px、16px 輸入、aria 關聯／focus、錯誤文字對比；獨立 HIG 分數 90.1% 未重跑（快照對應 commit `06a4e34` 前的程式與文件）。

### 第二輪回饋（2026-12-26，同日）
- **案件 dialog 標題列**：最終改為 `客戶名稱`＋豎線＋`案件標題`，與案件卡片共用 `caseCardText(item)`（舊 `客戶｜類型（險種）` 去客戶前綴、同名退回舊類型／險種、無副標只顯示客戶），**不顯示** `next` 下一步行動；`next` 僅留在進度紀錄與表單。豎線用 `span.lv-dialog-title-sep[aria-hidden]`（1px、`--lv-control-border`），h2 用 flex 可換行；客戶與案件標題各自 `min-width:0`／`overflow-wrap:anywhere`。註：第二輪初版曾誤用 `selectedEvent.next`，經使用者指正後已改掉（詳見第四輪修正）。
- **新增案件客戶欄**：原生 `<select>` 改為 `CustomerCombobox`：`role=combobox`／`aria-expanded`／`aria-controls`／`aria-activedescendant`＋`role=listbox`／`option`；點擊／聚焦展開全部並全選、輸入姓名／電話／Email 即時篩選、↑↓／Enter／Esc／Tab、選項 mousedown preventDefault 保持輸入焦點、點外部 settle、無結果空狀態、無客戶停用；44px 選項、16px 輸入、selected check、`aria-invalid`／`aria-describedby` 沿用。`useDialogLifecycle` 的 Esc capture 對 `role=combobox` 且 `aria-expanded=true` 讓位，first Esc 關清單、second Esc 關 dialog。dirty-close 仍以選定 `customer` 為準；打字未選會清空 customer 使 dirty 生效。
- 測試仍 31／7；新增 header 與 combobox 的 static 守則（role、aria、Escape guard、CSS 44px、listbox absolute、empty state 等）。
- **第四輪修正（2026-12-26）**：案件 dialog 標題列第二段從 `selectedEvent.next`（下一步行動，例如「夾資料下樓」）改為 `caseCardText(item).subtitle`（案件標題，例如「中心滿福 50 萬」）；`next` 保留在進度紀錄與表單。`caseCardText` 與案件卡片一致，所以卡片與 dialog 標題永遠同步。

### 第五輪回饋（2026-12-26，同日）
- **分類改名自動儲存**：移除「儲存分類／取消」按鈕與 `todos.renameCategorySave`／`todos.renamingCategory` key。輸入框 `onBlur` 以 `categorySkipBlurRef` 區分 Enter／Esc 造成的程式化 blur：正常 blur 呼叫 `commitCategoryRename(false)`，以目前內容自動儲存（空白→還原關閉；與原值相同→關閉；成功不搶焦點）；Enter 先 blur 再 `commitCategoryRename(true)`，成功後 `pendingFocusCategory` 聚焦新分類標題；Esc 取消並還原焦點；儲存失敗保留輸入框、`role=alert` 錯誤並聚焦；以 `editingCategoryRef` 避免切換到其他分類時舊請求回來關掉新編輯。
- **客戶分類 A–D**：`CUSTOMER_TIERS = ['A','B','C','D']`、`customerTier()`（非 A–D 舊值如 `活躍` 正規化為 C）、`customerTierLabel()`（靜態 `t('customers.tierA'..D)`）。`CustomerCard` 以客戶分類 pill 取代狀態文字：A 綠（success-soft/text/border）、B 藍（accent）、C 琥珀（warning）、D 灰（fill/text-2/border-strong）；`title` 與 `aria-label` 使用完整標籤。`CustomerDialog` 的狀態文字輸入改為 `select`（A/B/C/D），初始值正規化、儲存寫回 `狀態` 欄位 A/B/C/D；`customers.statusLabel` 換成 `customers.tierLabel`。對比測試新增 D 的 `text-2` on `fill` ≥4.5。
- 測試仍 31／7；client 新增 tier、auto-save static 守則與 D 對比。

### 第七輪：案件編號與 Obsidian 對接（2026-12-26，同日）
- **案件編號（選填）**：`案件/*.md` 新增 frontmatter `案件編號`；`parseCase` 讀 `caseNumber`。初版（第七輪）曾自動產生 `YYYYMMDD-NNN` 與 snapshot `suggestedCaseNumber`；**第八輪依回饋改為預設空白、不自動產生**（見下），保留 60 字與唯一性驗證（`case-number-too-long`／`case-number-exists`）。
- **UI**：`NewCaseDialog` 新增「案件編號（選填）」輸入（16px、maxLength 60、hint，預設帶 `suggestedCaseNumber`，可改／可清空；dirty 判斷納入）；`CaseCard` 副標下顯示 `#案件編號`（caption、tabular-nums）；`CaseDialog` 基本資料第一列顯示案件編號；案件頁／picker 搜尋與卡片 aria 納入案件編號。舊案件沒有案號仍正常。
- **Obsidian 對接（Apple HIG 為主）**：更新正式 Vault 與 `demo-vault`：`00_使用說明.md`（三類檔案欄位、案件編號、客戶 A–D、routine 完整 schema、手動/Plugin 分工）、`範本/案件範本.md`（`title` 為案件標題、`案件編號` 選填、`類型` 保留）、`範本/客戶範本.md`（`狀態: C`）、新增 `範本/代辦事項範本.md`、`案件總覽.base`／`客戶案件.base` 加入 `案件編號` 欄位與 kanban order。正式 Vault 既有客戶非 A–D 的 `狀態`（活躍）正規化為 `C`（3 筆）、`分類: 例行` 正規化為 `每日例行`（5 筆）；舊案件 `類型`／`狀態` 保留；原檔備份在 `.tmp/vault-backup-20261226/`。
- 測試 32／7；client 新增案件編號欄位、卡片、dialog、搜尋、CSS static 守則；vault 新增案號 comprehensive test。HIG 分數（90.1%）仍為 R3 快照，未重跑。

### 第八輪：案件編號預設空白＋移除未使用屬性（2026-12-26，同日）
- **案件編號**：取消自動產生與 `suggestedCaseNumber`（`nextCaseNumber` 移除）；表單 `caseNumber` 初始為 `''`、hint 改「選填；留空表示尚未編號。」；Host `createCase` 不再自動補號，空白即 `案件編號: ""`；重複／>60 字仍拒絕、錯誤聚焦欄位。
- **移除未使用屬性（Obsidian ↔ Plugin 以 Apple HIG 為主）**：案件移除 `類型`、`tags`；客戶移除 `title`（與 `姓名` 重複）、`tags`；Plugin 不再寫入／解析／使用 `type`（案件頭像改由標題是否含「理賠」判斷 claim）、案件搜尋改 `title`/`customer`/`caseNumber`、客戶寫入改只留 `姓名`/`電話`/`Email`/`狀態`（預設 C）。案件 `狀態`、`下一步`/`due`/`events`/時間同步欄位保留（Plugin、Base、Full Calendar 使用）；例行主筆記欄位全部被 Plugin 使用，override 的 `timezone`/`endDate` 為 Full Calendar 格式所需，保留。
- **實際檔案清理**：正式 Vault 5 件案件移除 `類型`/`tags`、補空白 `案件編號: ""`；4 位客戶移除 `title`/`tags`；`案件範本.md`／`客戶範本.md`／`案件總覽.base`／`客戶案件.base`／`00_使用說明.md` 同步移除 `類型` 與 tags、加入空白案件編號；`demo-vault` 同步。清理前原檔備份於 `.tmp/vault-backup-20261226-cleanup/`。
- 測試仍 32／7（改寫案號 test：預設空白、無 suggestedCaseNumber、自訂／重複／長度／讀取／更新保留；新增 raw 無 `類型`/`tags`、客戶 raw 無 `title`/`tags` 斷言）。

### 第六輪回饋（2026-12-26，同日）
- **分類改名改為長按 0.5 秒＋整圈外框環**：查 Apple HIG Context menus 只說 touch and hold，未規定秒數；UIKit `UILongPressGestureRecognizer.minimumPressDuration` 預設為 `0.5` 秒。初版依使用者指定用 1 秒＋底部進度條；回饋後改為 **0.5 秒**（`CATEGORY_HOLD_MS = 500`）並以 **SVG `rect` 沿整個按鈕外框跑一圈**（`.lv-hold-ring`，inset -3px，`pathLength=100`、`stroke-dasharray:100`、`stroke-dashoffset:100→0`、`.5s linear`）取代底部條；`.is-pressing` 顯示鉛筆與環、背景 `--lv-fill`。`pointerdown` 起 timer；`pointerup`／`pointerleave`／`pointercancel`／移動 >10px 取消；到時 `startRename`；快速點擊不進入（`onClick` 只在 `event.detail === 0` 時作為 AT fallback）；鍵盤 Enter／Space 立即進入；`title` 為「按住 0.5 秒修改分類…」（`todos.renameCategoryHold`）；`touch-action: manipulation`、`user-select:none`、`-webkit-touch-callout:none`。
- 測試仍 31／7；client 新增 hold 常數、timer、pointer handlers、keyboard fallback、progress CSS 等 static 守則。
- **案件卡片（第三輪回饋）**：因新增案件已不選 `類型`／`險種`、`title` 改由使用者自訂，`CaseCard` 由 `splitTitle(item)` 改為 `caseCardText(item)`：標題＝`customerName(item)`；副標＝`caseCardSubtitle`（舊格式 `客戶｜…` 去客戶前綴取後段；自訂 `title` 且不同客戶名時直接顯示；`title` 等於客戶名或空白時退回 `類型（險種）`，都沒有就不渲染 `.lv-case-sub`，避免「陳小姐／陳小姐」重複）。`aria-label` 與 `.lv-case-name` title 同步；案件頁與新增行程 picker 共用；搜尋加入 `type`／`category`。

## 歷史：v0.7.0（2026-12-25）
- 月曆格代辦按鈕：>2 條時改為剩餘未完成數；與案件 chip 同尺寸的綠色底按鈕，顯示 +N 項代辦事項，完成時顯示 +0 並打勾，隨右側勾選即時更新。
- `代辦事項` 頁新增／編輯：分類改為自訂下拉；第一列本身是可輸入的「新增分類」欄位（前有半透明 ✏️），既有分類列在下方；選單高度約 5 列可捲動，新增分類列跟著捲走。
- 全天表單列固定最小高度 62px，不再因顯示／隱藏開始與結束時間而推動下方欄位；案件、新增案件與代辦事項表單皆套用。
- 重複方式新增「每個工作日」（週一至週五，不套用重複間隔）。
- 案件日期的日期＋星期文字移到「日期」標題右側；月曆代辦文字、當日行程對話框及表單間距微調。
