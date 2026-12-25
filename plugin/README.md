# 壽險工作台 · @local/dsh-life-vault

DSH 本地 Client + Host 外掛。左側入口 **壽險工作台** 開啟 `main` 面板，讀寫本機 Obsidian 壽險 Vault；預設路徑 `/mnt/hdd/壽險行事曆Vault`，找不到時使用同層 `demo-vault/`。版本 **0.7.0**。`demo-vault/` 內皆為假資料。

## 畫面（頂部頁籤：行事曆／案件／代辦事項／客戶）

- **行事曆**：左側整月月曆，上方 ‹ › 切換上個月／下個月，非本月時有「本月」按鈕；案件 `due` 以 chip 顯示在日期格（有時間時帶開始時間）。每格最上方：當日代辦 1–2 條時顯示文字，超過 2 條時只顯示 `+N`（N 為當日代辦總數）。點任一日期開啟置中的 Google Calendar 風格「當日行程」：全天列、00:00–23:00 時間軸、重疊事件並排、點事件開案件或勾選代辦、可切前後一天與今天。右側固定顯示「今日代辦事項」。摘要列顯示進行中案件、逾期、今日代辦、最近期限。
- **案件**：卡片先照 `案件總覽.base` 狀態看板的 `groupOrder` 排序，同狀態再依 `due`，已結案最後；可新增案件。點卡片開側欄：最上方是「完成／輸入下一步／結案」操作列，下面為基本資料、客戶資訊（可跳客戶）與完整進度紀錄。
- **完成本次活動**：按「完成」只結案這一次的下一步：寫入「完成本次活動」紀錄、把 `下一步` 設為 `—`、寫入 `completed` 時間戳，案件維持進行中且事件仍留在原本日期（行事曆與當日清單顯示為已完成）；之後可再按「輸入下一步」安排下一次，或按「結案」。
- **下一次時間點**：按「輸入下一步」才展開表單；表單可勾選「全天」或選 24 小時制、15 分鐘的開始／結束時間，儲存後同步案件筆記與行事曆。
- **結案**：進行中案件側欄有「結案」按鈕，確認區可填結案說明；送出後狀態改「已結案」、下一步改「—」、移除 `due`，並把下一步 callout 改成 `> [!success] 已結案`、在進度紀錄最上方加入 `### YYYY-MM-DD｜結案`。
- **重新開啟**：已結案案件側欄有「重新開啟案件」按鈕，再次確認後狀態設為第一個未結案狀態、下一步「重新開啟案件」、`due` 為今天，callout 改回 `> [!info] 下一步` 並新增重新開啟紀錄。
- **客戶**：卡片顯示姓名、狀態、電話／Email、關聯案件數與最近期限；可新增／編輯客戶，改名時同步更新關聯案件的 `客戶` 欄位。客戶側欄列出關聯案件，點擊開啟案件。
- **代辦事項**：讀取 `例行/*.md` 主筆記，依 `分類` frontmatter 分組；卡片顯示時間、日期區間與重複方式。可按「＋」新增或點卡片編輯名稱、分類、全天／時間、重複方式（每天或每週指定星期）、重複間隔、開始／結束日期；儲存直接改寫 `例行/` 主筆記。

## 檔案

| 檔案 | 角色 |
| --- | --- |
| `index.js` | Host 入口；`inject = ['webServer']`，註冊 `/api/life-vault` 並處理 GET（可帶 `?month=YYYY-MM`）／POST；路徑解析：config `vaultPath` → `DSH_LIFE_VAULT_PATH` → 正式 Vault → demo-vault。 |
| `lib/vault.js` | 純 Node、無第三方依賴的 Vault store：frontmatter 子集解析、月曆 snapshot、案件／客戶／例行／每日筆記讀取與寫回。 |
| `client.js` | 瀏覽器模組：`window.__ModuleLoader__.load` 中註冊 locale、main 與 sidebar 入口；樣式以 `--dsw-alias-*` token 寫在同一個字串內，無外部套件。 |
| `test/vault.test.mjs` | 14 項 store 測試（temp copy，不改 repo 資料）。 |
| `test/client.test.mjs` | 2 項 bundle 煙霧測試：註冊、locale 鍵一致、CSS 不含 literal color。 |
| `locale/*.json` | Plugin Manager metadata（zh/en）；介面字串在 client.js 的字典中。 |

## Host API

`/api/life-vault` 是 `auth: 'required'` 的 exact route，只允許 owner peer。回應 JSON，`Cache-Control: no-store`。

- `GET /api/life-vault?month=YYYY-MM`（省略 `month` 使用今天所在月份）→ `{ ok: true, snapshot: { version: 3, vaultName, generatedAt, today, month, range, statusOrder, cases, customers, days, todayDay } }`
  - `cases[]`：`id, file, title, type, customer, status, next, due, closed, details[], history[]`
  - `customers[]`：`id, file, name, phone, email, status, notes, caseIds[]`
  - `days[]`：月曆格日期（含前後月補齊），`date, inMonth, tasks[]`
  - `todayDay`：`{ date, tasks[] }`，右側今日例行清單的資料來源
  - task 至少有 `id, kind: 'routine' | 'daily', title, time, done`，例行另帶 `routineId, routineFile`，有 override 時帶 `overrideFile`。id 是 server 端 opaque 參照（例如 `r|2026-12-23|晨會`、`d|2026-12-23|0`）。
- `POST`（`content-type: application/json`；可帶 `month` 指定回傳 snapshot 的月份）
  - `{ action: 'toggleTask', id, done }` → 例行任務寫入／刪除 Full Calendar override 並維護主筆記 `skipDates`；每日 checkbox 寫回每日 Markdown。
  - `{ action: 'updateCase', id, next, due, note? }` → 寫回案件。`next` 不可空、最長 160 字；`due` 必須是有效 `YYYY-MM-DD`；`note` 最長 2000 字。已結案案件回 `case-closed`。
  - `{ action: 'completeCase', id }` → 完成本次活動：`下一步` 改 `—`、保留 `due` 並寫入 `completed`、改寫 callout 並新增「完成本次活動」紀錄；案件維持進行中，可再 `updateCase` 或 `closeCase`。沒有待完成下一步或本次已完成回 `no-current-step`，已結案回 `case-closed`。
  - `{ action: 'closeCase', id, note? }` → 結案：`狀態` 改 `已結案`、`下一步` 改 `—`、移除 `due`、改寫 callout 並新增結案紀錄。已結案案件回 `case-closed`。
  - `{ action: 'reopenCase', id, note? }` → 重新開啟已結案案件：狀態改為第一個未結案狀態、下一步「重新開啟案件」、`due` 為今天，改寫 callout 並新增紀錄。不是已結案回 `case-not-closed`。
  - `updateCase`／`createCase` 可帶 `allDay`、`startTime`、`endTime`；非全天時時間須為 24 小時制 `HH:MM` 且結束晚於開始。
  - `{ action: 'createCustomer', name, phone?, email?, status?, notes? }` → 建立 `客戶/<姓名>.md`；同名回 `customer-exists`。
  - `{ action: 'updateCustomer', id, name?, phone?, email?, status?, notes? }` → 更新 `客戶/<姓名>.md`；改名會重新命名檔案並同步所有關聯案件的 `客戶` 欄位。
  - `{ action: 'createCase', customer, type, category, status?, next, due }` → 建立 `案件/<類型>-<客戶>-<險種>.md`；客戶必須存在，回傳新 snapshot。
  - `{ action: 'createRoutine', title, category?, allDay?, startTime?, endTime?, fcrDaily?, daysOfWeek?, repeatInterval?, startRecur?, endRecur? }` → 建立 `例行/<名稱>.md` 重複任務主筆記。
  - `{ action: 'updateRoutine', id, ...同上欄位 }` → 更新 `例行/` 主筆記；保留原檔名（override 的 `recurringEventId` 不會斷）。
  - 成功皆回 `{ ok: true, snapshot }`（寫入後重新讀取）；失敗回 `{ ok: false, error: { code, message } }`。

寫入是 process 內的序列化佇列。檔名由 server 對目錄列表配對，呼叫端不直接傳任意路徑。

## 資料格式（以 Obsidian Vault 為準）

- **案件**：`案件/*.md` frontmatter：`title`, `類型`, `客戶`, `狀態`, `下一步`, `due`。`due` 為空時視為無日期；`狀態: 已結案` 為唯讀。更新時保留 Vault callout 文案，有本次進度時在 `## 進度紀錄` 最上方新增 `### YYYY-MM-DD｜更新下一步`。
- **客戶**：`客戶/<姓名>.md` frontmatter：`title`, `姓名`, `電話`, `Email`, `狀態`（預設 `活躍`），`tags: [客戶]`；備註在 `## 備註`，`## 關聯案件` 嵌入 `![[客戶案件.base#客戶案件]]`。案件以 `客戶` 姓名對應客戶筆記的 `姓名`（或 `title`／檔名）。
- **例行主筆記**：`例行/*.md` 中 `type: recurring`（`isTask: true` 才當任務），另有 `分類`（代辦事項頁分組用，沒有時為「未分類」），支援 `fcrDaily`、`daysOfWeek`（M=一、T=二、W=三、R=四、F=五、S=六、U=日）、`repeatInterval`、`startRecur`、`endRecur`、`skipDates`、基本 `dayOfMonth`/`month` 與簡單 `rrule`。`startTime` 決定排序。
- **例行完成狀態**：不用私有 `state.json`。完成某日會在 `例行/` 建立或更新 `YYYY-MM-DD <title>.md` 單日 override（`recurringEventId` 指向主筆記、`completed` 為 ISO 時間），並把日期加入主筆記 `skipDates`；取消時若 override 時間未被修改就刪除 override 並移除 `skipDates`，否則只把 `completed` 設為 `false`。
- **每日筆記**：`每日/YYYY-MM-DD.md` 若含 `## 今日待辦`，解析其中 `- [ ] / - [x]`；任務文字以 `HH:MM ` 開頭時視為時間。正式 Vault 的每日筆記使用 Base 嵌入、沒有此區段，工作台仍以 `due` 等於當天顯示到期案件。
- **排序**：每日任務依時間、標題（zh-Hant）、id；案件依 Base 狀態順序、due、標題；客戶依姓名。

## 已知限制

- 無刪除案件／客戶、狀態編輯、搜尋與 agent tool；UI 沒有自動檔案監看，改完 Obsidian 後按「重新整理」。
- 只支援目前 Vault 用到的 flat YAML 子集，非完整 YAML parser；`.base` 只解析 `groupOrder`。
- `repeatOn` 巢狀設定與 `rrule` 的 `COUNT` 未支援。
- 本次尚未在已登入的 DSH 畫面目視確認新版 UI；Host API 與 store 測試已通過。

## 測試

從 `plugin/` 目錄：

```bash
node test/vault.test.mjs
node test/client.test.mjs
```

測試使用 `demo-vault/` 的暫存複本，不修改正式 Vault。
