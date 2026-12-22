# 開發筆記

## 專案目標
把 `demo-vault/` 這種壽險行事曆 Vault 做成 DSH 外掛：在同一個介面看案件、例行任務與行事曆，並能跟 DSH 對話。

## 目前狀態（2026-12-22）
- Repo 由 Windows 上既有的 `壽險行事曆Vault` 建立；`demo-vault/` 是完整複本（排除第三方外掛與裝置狀態）。
- `plugin/` 只是最小骨架，尚未註冊 UI、尚未接入 Vault 資料。
- 目標 DSH 版本：`0.3.0-rc.4`（來源：`C:/Users/poyuh/AppData/Local/Programs/DeepSeek Harness/resources/app.asar/dsh/node_modules/@deepseek-ai/dsh/package.json`）。
- 本次是在沙箱內建立，尚未在 DSH 實際安裝或開頁測試；桌機開發時請先跑一次 Plugins → Add plugin。

## DSH 外掛機制（已從安裝版文件確認）
- 外掛是一個 npm 套件，`package.json` 以 `dsh.bundle.patch` 指定 `cordis.patch.yml`，patch 內 `insert` 一列 plugin row。
- Web UI 外掛在 `dsh.client` 宣告 `platform`、`immediately`、`inject`，並以 `./client` 出口提供瀏覽器模組。
- Client 模組格式：`window.__ModuleLoader__.load({ id: '<package name>', factory(require) { const React = require('react'); ... return { inject: ['slots'], apply(ctx) { ... } }; } })`。
- UI 透過 `ctx.slots.inject(ownerKey, () => ctx.slots.register({ name, id, order }, Component))` 插進既有 slot；不要直接操作 `document.body` 或取代 app root。
- 樣式用 host 的 `--dsw-alias-*` theme tokens；UI 文字走 locale 服務。
- 對話相關 hooks 只在 session scope 的 slot 提供：`useSession`、`useConversation`、`useInput`、`inputActions`、`useChat`、`useTrajectory`。
- 右側欄（right sidebar）有自己的服務：`ctx.sidebarRight`（導覽）與 `ctx.sidebarRightTabs`（tab type registry）；右側欄文件預覽已有 Markdown、程式碼、圖片、PDF、Office 等 renderer。
- 本機目前沒有 `cordis_inspect` 工具可直接查 live slots；桌機開發時實際 slot key / props 請以 running DSH 的 Slots 檢視或套件 README 為準。
- 已讀參考：`docs/subsystems/slots.md`、`packages/client/ui-slots`、`ui-sidebar-right`、`ui-sidebar-documentpreview`、`ui-conversation`、`ui-chat`、`ui-sidebar` 的 README（皆在 DSH 安裝包內）。

## 需要重做的 Obsidian 專屬功能
DSH 不會原生渲染 Obsidian 語法，以下是需要自己實作的範圍：
- YAML frontmatter 欄位：`title`、`類型`、`客戶`、`狀態`、`下一步`、`due`，以及例行任務的 `type: recurring`、`fcrDaily`、`repeatInterval`、`startRecur`、`isTask`、`daysOfWeek`、`skipDates`。
- `案件總覽.base`：表格、篩選、排序、formula（提醒）、Kanban 分欄、嵌入檢視（`![[案件總覽.base#當日案件]]`）。`.base` 是 Obsidian Bases 格式，DSH 沒有現成 renderer；第一版可先用自己的資料模型讀 `due`/狀態，不直接解析 `.base`。
- Obsidian Markdown 擴充：wikilink（`[[...]]`）、嵌入（`![[...]]`）、callout（`> [!info]`）、tags、frontmatter property 顯示。
- Full Calendar Remastered 的重複任務行為：事件每天出現、勾選只完成當天，完成後在 `例行/` 產生 `<日期> <title>.md` 實例筆記（`completed: true`）。
- 行事曆本身：案件依 `due` 顯示整天事件；routine 依 `startTime`/`endTime` 顯示時間格；點事件開對應筆記。

## 建議 MVP 順序
1. **外掛載入**：確認 `plugin/` 可在 DSH 安裝並看到一個入口（左側 sidebar entry 或 page）。
2. **Vault 讀取**：把 vault 路徑做成 Config（預設指向 workspace 內 `demo-vault/`）；列出 `案件/`、`例行/`、`每日/` 的 Markdown 與 frontmatter。
3. **案件檢視**：列表（可排序、狀態分組）→ 點開讀內文 → 編輯 `下一步`/`due` 寫回檔案。
4. **日曆**：月／週檢視，畫出案件 `due` 與例行重複事件；勾選 routine 完成狀態（先寫自己的完成紀錄，或模擬 Obsidian 的實例筆記，二選一並記下來）。
5. **右側對話**：決定要綁目前 session 還是建立專用 session；研究在自訂頁面內嵌 session chat 元件的可行性（可能需要 session scope slot 或 Host API）。

## 待決策
- Vault 路徑與讀寫方式：Host 端 fs 服務 vs workspace files Remote；是否要支援 Mac iCloud 路徑。
- `.base` 要完整解析還是只當初始資料來源，長期用自訂設定（例如 JSON）管理欄位與視圖。
- 完成 routine 的資料寫法：直接寫回 Obsidian 相容的實例筆記，或改存 DSH 自己的狀態檔。
- 對話面板：重用 DSH 既有 Chat 元件（需要確認可用的 slot）或自己做輕量對話介面，接同一個 session。
- 真實 Vault 的個資與同步：先用 `demo-vault/` 開發，正式資料路徑不進 repo。

## 相關檔案
- `plugin/package.json`：manifest、exports、`dsh.client` 設定、`engines.dsh`。
- `plugin/cordis.patch.yml`：bundle patch。
- `plugin/client.js`：瀏覽器端外掛入口（目前無 UI）。
- `plugin/index.js`：Host 端入口（目前空實作）。
- `demo-vault/`：示範 Vault。
