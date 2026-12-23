# 壽險工作台 · @local/dsh-life-vault

DSH 0.3 的本地 Client + Host 外掛。左側入口 **壽險工作台** 開啟 `main` 面板，讀寫同 workspace 的 `demo-vault/`。版本 0.2.0。所有示範資料皆為假資料。

## 畫面

- **標題與摘要**：今日日期、進行中案件、逾期件數、今日待辦進度、最近期限。
- **接下來兩週**：10 個工作日的日曆格；每格顯示到期的案件 chip、今天標記、當日 checkbox 完成進度。點日期選取，點 chip 開案件。
- **案件**：六個按鈕卡（5 進行中 + 1 已結案）；排序為逾期者優先，其後依到期日。點開為案件側欄。
- **每日清單**：所選日期的例行 + 每日事項，點 checkbox 立即勾選／取消。
- **案件側欄**：基本資料、完整進度紀錄、下一次重要時間點表單。可修改「下一步」、日期、本次進度；儲存後立即重新繪製行事曆與卡片。

## 檔案

| 檔案 | 角色 |
| --- | --- |
| `index.js` | Host 入口；`inject = ['webServer']`，註冊 `/api/life-vault` 並處理 GET/POST。 |
| `lib/vault.js` | 純 Node、無第三方依賴的 Vault store：frontmatter 子集解析、案件與待辦讀取、寫回與 snapshot。 |
| `client.js` | 瀏覽器模組：`window.__ModuleLoader__.load` 中註冊 locale、main 與 sidebar 入口；所有樣式以 `--dsw-alias-*` token 寫在同一個字串內，無外部套件。 |
| `test/vault.test.mjs` | 7 項 store 測試（temp copy，不改 repo 資料）。 |
| `test/client.test.mjs` | 2 項 bundle 煙霧測試：註冊、locale 鍵一致、CSS 不含 literal color。 |
| `locale/*.json` | Plugin Manager metadata（zh/en）；介面字串在 client.js 的字典中。 |

## Host API

`/api/life-vault` 是 `auth: 'required'` 的 exact route，只允許 owner peer。回應 JSON，`Cache-Control: no-store`。

- `GET` → `{ ok: true, snapshot: { version, vaultName, generatedAt, today, range, cases, days } }`
  - `cases[]`：`id, file, title, type, customer, status, next, due, closed, details[], history[]`
  - `days[]`：`date, tasks[]`；task 有 `id, kind: 'routine' | 'daily', title, time, done`。id 是 server 端 opaque 參照（例如 `r|2026-12-23|晨會`、`d|2026-12-23|0`）。
- `POST`（`content-type: application/json`）
  - `{ action: 'toggleTask', id, done }` → 更新每日 Markdown checkbox 或 `.dsh-life-vault/state.json` 的例行完成狀態。
  - `{ action: 'updateCase', id, next, due, note? }` → 寫回案件。`next` 不可空、最長 160 字；`due` 必須是有效 `YYYY-MM-DD`；`note` 最長 2000 字。已結案案件回 `case-closed`。
  - 成功皆回 `{ ok: true, snapshot }`（寫入後重新讀取）；失敗回 `{ ok: false, error: { code, message } }`。

寫入是 process 內的序列化佇列。檔名由 server 對目錄列表配對，呼叫端只傳 `id`，不接受任意路徑。

## 資料格式

- 案件 frontmatter：`title`, `類型`, `客戶`, `狀態`, `下一步`, `due`。`due` 為空字串時視為無日期；`狀態: 已結案` 為唯讀。最大相容欄位以 `案件/*.md` 為準。
- 每日待辦：解析 `每日/YYYY-MM-DD.md` 的 `## 今日待辦` 區段內 `- [ ] / - [x]`。任務文字若以 `HH:MM ` 開頭，該段視為時間。
- 例行：`例行/*.md` 中 `type: recurring`；支援 `daysOfWeek`（M=一…U=日）、`fcrDaily`、`repeatInterval: 1`、`startRecur`、`skipDates`、`isTask`。`startTime` 決定排序。
- 待辦 snapshot 的排序：時間、標題（zh-Hant）、id。每日 + 例行合併後為灰色 tag 區分「例行」。
- 例行完成狀態在 `demo-vault/.dsh-life-vault/state.json`：`{ version: 1, routineCompletions: { 'YYYY-MM-DD': ['例行檔案 slug', ...] } }`。這是 DSH 外掛自己的狀態，不是 Obsidian daily instance note 的複本。

## 已知限制

- 無新增案件、狀態編輯、刪除、月份切換、搜尋、同步與 agent tool。
- 只支援這個 Vault 用到的 frontmatter 子集，非完整 YAML parser。
- 側欄使用固定 `localStorage` 以外的 React 狀態；切換 DSH 面板後再回來會重新讀取 snapshot。
- 目前視覺驗證為 DSH 深色主題；light theme token 存在但沒有再截圖確認。

## 測試

從 `plugin/` 目錄：

```powershell
node test/vault.test.mjs
node test/client.test.mjs
```

不要在此沙箱用 `node --test` runner：Node 的 test runner 會用 child_process spawn worker 並收到 EPERM；直接執行測試檔即可用 `node:test` 回報。
