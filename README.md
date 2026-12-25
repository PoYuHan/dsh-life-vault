# dsh-life-vault

把壽險案件管理做成 DeepSeek Harness（DSH）的本地外掛「壽險工作台」：在同一個畫面管理行事曆、案件與客戶，並直接讀寫 Obsidian Vault 的 Markdown 筆記。

> 目前版本 **0.7.0**。資料格式以 Obsidian Vault（`/mnt/hdd/壽險行事曆Vault`）為準；`demo-vault/` 是相同格式的示範資料，姓名、電話、保單號與案件內容都是假資料。

## 現在可以做什麼

工作台頂部有四個頁籤：**行事曆**、**案件**、**代辦事項**、**客戶**。

### 行事曆頁

- **整月月曆**：左側顯示整個月（含前後月補齊的週），上方有 ‹ › 箭頭切換上個月／下個月，不在本月時可按「本月」回到今天所在月份。案件 `due` 顯示在對應日期的 chip（有時間時顯示開始時間）；每格最上方：當日代辦 1–2 條時直接顯示文字，超過 2 條時整格只顯示 `+N`（N 為當日代辦總數）。點任一日期打開置中的 Google Calendar 風格「當日行程」：全天事件列、00:00–23:00 時間軸、重疊事件並排、點事件可開案件或勾選代辦，並可切換前後一天或回到今天。
- **今日代辦事項**：右側固定顯示「今天」的例行任務，可勾選／取消；勾選會同步寫回 Obsidian 的 Full Calendar Remastered 單日 override 筆記。切換到其他月份時，右側仍維持今日清單。
- **案件摘要**：進行中案件、逾期件數、今日例行完成進度、最近的期限。

### 案件頁

- **案件卡片**：先照 `案件總覽.base` 狀態看板的 `groupOrder` 排序（同狀態再依 `due`），已結案放最後；顯示類型、狀態、下一步、到期日與相對期限。
- **新增案件**：填客戶（選既有客戶）、類型、險種／方案、狀態、下一步與日期，會建立符合 Vault 格式的 `案件/<類型>-<客戶>-<險種>.md` 並自動關聯客戶。
- **案件詳情**：點卡片或月曆事件開啟右側側欄；可看基本資料、客戶聯絡方式（可跳至客戶頁）、完整進度紀錄，及更新「下一步」「日期」「全天／開始結束時間」「本次進度」。時間使用 24 小時制、15 分鐘為單位的下拉選單。進行中案件可按「結案」開啟二次確認，選填結案說明後把案件標記為已結案；已結案案件唯讀，但可按「重新開啟案件」並再次確認後恢復為進行中。

### 客戶頁

- **客戶卡片**：顯示姓名、狀態、電話／Email、關聯案件數與最近期限。
- **新增／編輯客戶**：欄位有姓名、狀態、電話、Email、備註；儲存會寫入 `客戶/<姓名>.md`。改名時會同步把關聯案件的 `客戶` 欄位改成新名字。
- **關聯案件**：客戶與案件以姓名對應（案件的 `客戶` frontmatter = 客戶筆記的姓名）；客戶側欄會列出關聯案件，點擊可開啟案件。

### 代辦事項頁

- **分類檢視**：讀取 `例行/*.md` 的重複任務，依 `分類` frontmatter 分組（沒有分類時歸在「未分類」），每組顯示代辦數量與卡片。
- **卡片資訊**：顯示名稱、時間（或全天）、起始日期／日期區間、重複方式。點卡片開啟編輯對話框。
- **新增／編輯**：可按「＋ 新增代辦事項」建立，或在既有代辦事項中修改名稱、分類、全天／起訖時間（24 小時制、15 分鐘為單位）、重複方式（每天／每週指定星期）、重複間隔、開始日期與結束日期；儲存會更新 `例行/` 主筆記，行事曆與當日行程同步反映。

## 快速開始

1. 這個 workspace 的 DSH profile 已安裝並啟用 `@local/dsh-life-vault`（link 到 `plugin/`）。其他環境可在 DSH → Plugins → Add plugin，選 `plugin/` 目錄。
2. 在 DSH 左側按 **壽險工作台**（愛心日曆圖示）。
3. 預設讀取 `/mnt/hdd/壽險行事曆Vault`；找不到時改用與 plugin 同層的 `demo-vault/`。可用環境變數 `DSH_LIFE_VAULT_PATH` 或外掛 row config 的 `vaultPath` 覆寫。
4. 在 Obsidian 改完筆記後，回工作台按「重新整理」重新讀取。

## 目錄

| 路徑 | 內容 |
| --- | --- |
| `demo-vault/` | 與正式 Vault 相同格式的示範 Vault：6 張案件、6 位客戶、5 個每天重複的例行任務、示範每日筆記、範本與案件總覽 Base。 |
| `plugin/client.js` | DSH Client 外掛：`main` 主面板、`sidebar.panellist` 入口、React 介面、zh/en 文案。 |
| `plugin/index.js` | Host 端：在 DSH 的 webServer 註冊 same-origin JSON API，並解析 Vault 路徑。 |
| `plugin/lib/vault.js` | Markdown 解析、月曆 snapshot 組裝、案件／客戶／例行寫回。 |
| `plugin/test/` | Node 內建測試：Vault store 與 client 註冊／主題 token 檢查。 |
| `docs/DEV_NOTES.md` | 架構、資料格式對齊決策與驗證紀錄。 |

## 資料怎麼對應（以 Obsidian Vault 為準）

- **案件**：`案件/*.md`。frontmatter 使用 `title`、`類型`、`客戶`、`狀態`、`下一步`、`due`（`YYYY-MM-DD`），以及選填的 `allDay`（預設 `true`）、`startTime`、`endTime`（`HH:MM`，24 小時制、15 分鐘為單位）。工作台更新 `下一步`、`due` 與時間欄位，同步改寫正文的 `> [!info] 下一步` callout（使用 Vault 原本的提示文字），有填本次進度時在 `## 進度紀錄` 最上方新增 `### YYYY-MM-DD｜更新下一步`，最新放最上面。
- **客戶**：`客戶/<姓名>.md`。frontmatter 使用 `title`、`姓名`、`電話`、`Email`、`狀態`（預設 `活躍`）與 `tags: [客戶]`；備註放在 `## 備註` 區段，`## 關聯案件` 嵌入 `![[客戶案件.base#客戶案件]]` 自動列出符合的案件。案件的 `客戶` 欄位填客戶姓名即完成關聯；工作台重新命名客戶時會同步更新所有關聯案件的 `客戶` 欄位。
- **例行任務**：`例行/*.md` 主筆記使用 `type: recurring`、`isTask: true`，支援 `fcrDaily`、`daysOfWeek`（`M T W R F S U`）、`repeatInterval`、`startRecur`、`endRecur`、`skipDates`。`dayOfMonth`／`month` 有基本支援。
- **例行完成狀態**：完全採用 Full Calendar Remastered 的本地任務制度。完成某一天會在 `例行/` 產生 `YYYY-MM-DD <title>.md` 的單日 override，frontmatter 包含 `title`、`timezone`、`startTime`、`endTime`、`date`、`endDate:`、`completed: "<ISO 時間>"`、`recurringEventId: "<主筆記檔名>.md"`；同時主筆記的 `skipDates` 加入該日期。取消完成時若時間未被改過，會刪除 override 並把日期從 `skipDates` 移除；若 override 時間已被改過，則只把 `completed` 設為 `false`，保留 override。不使用 `.dsh-life-vault/state.json`。
- **結案與重開**：結案會把 `狀態` 設為 `已結案`、`下一步` 設為 `—`、移除 `due`，將 callout 改成 `> [!success] 已結案` 並新增 `### YYYY-MM-DD｜結案`。重新開啟會把狀態設為第一個未結案狀態（預設 `洽談中`）、`下一步` 設為 `重新開啟案件`、`due` 設為今天，並把 callout 改回 `> [!info] 下一步`、新增 `### YYYY-MM-DD｜重新開啟`。
- **每日筆記**：`每日/YYYY-MM-DD.md`。正式 Vault 的格式是 `## 今天要追的案件` 嵌入 `![[案件總覽.base#當日案件]]`；工作台不依賴每日筆記產生行事曆，當天到期案件由案件 `due === 日期` 直接呈現。若每日筆記有 `## 今日待辦` checkbox 區段，工作台仍可讀寫（相容舊格式）。
- **案件總覽 Base**：讀取 `案件總覽.base` 中狀態看板 view 的 `groupOrder` 作為狀態順序；「當日案件」語意（`due` 等於當天）由工作台直接實作。
- **行事曆範圍**：以今天（Asia/Taipei）所在月份為預設；月曆格固定從該月第一天所在週的週一到最後一天所在週的週日，並可透過 API `?month=YYYY-MM` 或 POST 的 `month` 欄位切換月份。

## 開發與測試

```bash
cd plugin
node test/vault.test.mjs
node test/client.test.mjs
```

套件也有 `npm test`。測試使用 `demo-vault` 的暫存複本，不會改動正式 Vault。外掛需要 DSH `^0.3.0-rc.4`。

## 目前限制

- 這是本機單人使用；沒有登入、多使用者或衝突合併。
- 尚未提供刪除案件／客戶、修改案件類型與險種、新增例行任務或從介面新增每日筆記；可先用 Obsidian 或任何編輯器改 Markdown，再按「重新整理」。
- 沒有自動檔案監看；在 Obsidian 改完後請按工作台「重新整理」，或重新開啟面板。
- `.base` 只解析狀態看板的 `groupOrder`，沒有實作完整 Base 查詢語言或 formula。
- 重複規則尚未支援 `repeatOn` 巢狀設定與 `rrule` 的 `COUNT`；目前 Vault 未使用這些設定。
- 本次驗證以 Node 測試與 Host route 直接對 Vault 複本／正式 Vault 讀取為主；受控瀏覽器開啟 DSH Web 需要登入，因此 UI 目視與其他裝置仍建議再確認。
