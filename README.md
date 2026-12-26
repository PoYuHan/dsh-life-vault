# dsh-life-vault

把壽險案件管理做成 DeepSeek Harness（DSH）的本地外掛 **壽險工作台-apple-hig**（套件 `@local/dsh-life-vault-apple-hig`）：在同一個畫面管理行事曆、案件、代辦事項與客戶，並直接讀寫 Obsidian Vault 的 Markdown 筆記。

> 目前版本 **0.7.0（Apple HIG UI refit）**。資料格式以 Obsidian Vault（`/mnt/hdd/壽險行事曆Vault`）為準；`demo-vault/` 是相同格式的示範資料，姓名、電話、保單號與案件內容都是假資料。
>
> 本分支 `dsh-life-vault-apple-hig` 依 Apple Human Interface Guidelines 的 Web/DSH 替代原則重構介面，bundle 套件為 **`@local/dsh-life-vault-apple-hig`**、顯示名稱 **壽險工作台-apple-hig**（英文 `Life vault Apple HIG`），設計為與既有 `@local/dsh-life-vault` 並存。完整基線評審、修正對照與重審見 [docs/APPLE_HIG_REVIEW.md](docs/APPLE_HIG_REVIEW.md)。最終獨立重審：**90.1%**（101 PASS／25 PARTIAL／0 FAIL／12 N/A，**0 Blocker**，依 skill 門檻屬「符合 Apple HIG（程式／靜態規格層面）」）；補 D3/D4 文件表後估計 90.5–90.9%（未再獨立計分）。**安裝狀態**：已於 2026-12-26 07:05 以 `plugin_manager install_bundle` 安裝並啟用（`application: applied`；`list_plugins` row active、`list_bundles` installed），與既有 `@local/dsh-life-vault` 及並行的 `@local/dsh-life-vault-material-design` 並存；詳見報告第 9 節。這是 Web 外掛的近似實作，不是 Apple 原生 App，也不宣稱 Apple 官方相容；實際畫面與 VoiceOver／200%／觸控裝置仍待登入實測。

## 現在可以做什麼

工作台頂部有四個頁籤：**行事曆**、**案件**、**代辦事項**、**客戶**。

### 行事曆頁

- **整月月曆**：左側顯示整個月（含前後月補齊的週），上方有 ‹ › 箭頭切換上個月／下個月，不在本月時可按「本月」回到今天所在月份。案件 `due` 顯示在對應日期的 chip（有時間時顯示開始時間），行事曆上的行程卡片沒有長按選項；每格最上方：當日代辦 1–2 條時直接顯示文字，超過 2 條時整格只顯示 `+N`（N 為當日代辦總數）。點任一日期打開置中 sheet 的「當日行程」：全天事件列、00:00–23:00 時間軸、重疊事件並排、點事件可開案件或勾選代辦，並可切換前後一天或回到今天。窄版（≤720px）月曆改為精簡月曆格，日期／事件記號仍可點擊開啟當日行程，頁面不再水平捲動。
- **今日代辦事項**：右側固定顯示「今天」的例行任務，可勾選／取消；勾選會同步寫回 Obsidian 的 Full Calendar Remastered 單日 override 筆記。每列的分類標籤直接使用該例行筆記的 `分類`（例如「每日例行」），不再固定寫「例行」；切換到其他月份時，右側仍維持今日清單。
- **案件摘要**：進行中案件、逾期件數、今日例行完成進度、最近的期限。

### 案件頁

- **卡片／清單切換**：頁首搜尋框旁有切換鈕（卡片檢視顯示「清單」、清單檢視顯示「卡片」），可在卡片與直列清單間切換；清單列保留客戶、案件標題、案件編號、下一步與期限，以及搜尋、離開動畫與長按修改／刪除。
- **案件卡片**：先照 `案件總覽.base` 狀態看板的 `groupOrder` 排序（同狀態再依 `due`），已結案放最後；**按住 0.5 秒**開啟選項：修改（客戶／標題／案件編號）、刪除（二次確認）。按住前 0.07 秒不顯示動畫，0.07 秒起卡片抖動、0.2–0.5 秒外框跑一圈進度環。卡片標題顯示**客戶名稱**，下一行顯示**案件標題**（例如「中心滿福 50 萬」）；若案件有 `案件編號`，會在副標下多顯示一行 `#案件編號`；舊資料的 `title` 若是「客戶｜類型（險種）」會自動去掉客戶前綴、只顯示後段（例如「新投保（醫療險）」）；若 `title` 與客戶同名則不重複顯示副標；再顯示狀態、下一步、到期日與相對期限。新增行程的選案件對話框也共用同一張卡片。
- **新增案件**：選擇既有客戶（可打字搜尋的下拉選單：點一下展開全部客戶，輸入姓名／電話／Email 即時篩選，可用 ↑↓／Enter 或滑鼠點選；↑↓ 移動、Esc 關閉選單、Tab 離開）、輸入標題、下一步、這次行程的敘述與日期／時間；`案件編號` 為選填，**預設空白**，需要時自行填寫（例如 `20261226-001`；重複或超過 60 字會被拒絕）；狀態預設「洽談中」，案件類型／險種已不再填寫。表單會建立案件筆記並自動關聯客戶。
- **案件詳情**：點卡片或月曆事件開啟置中 sheet；標題列顯示「客戶名稱｜案件標題」（例：林太太｜中心滿福 50 萬；豎線分隔，讓你一眼看出是哪位客戶的哪個案件），**不是**下一步行動的標題；「下一步」只出現在表單與進度紀錄中。下方可看基本資料（含 `案件編號`）、客戶聯絡方式（可跳至客戶頁）、完整進度紀錄，及更新「下一步」「日期」「全天／開始結束時間」「本次進度」。時間使用 24 小時制、5 分鐘為單位的下拉選單。進度紀錄的「修改」與「完成／設為未完成」固定在同一右欄；「完成」與「設為未完成」按鈕等寬，逐列對齊不因文字長短換行。進行中案件可按「結案」開啟二次確認，選填結案說明後把案件標記為已結案；已結案案件唯讀，但可按「重新開啟案件」並再次確認後恢復為進行中。表單有未儲存變更時，關閉（X／Esc／點背景／取消）會先出現「放棄變更」確認，不會靜默丟失。按住案件卡片選「修改」只可改客戶、標題、案件編號（狀態、險種／保單號／聯絡方式維持原值；不動行程與進度紀錄）。

### 客戶頁

- **卡片／清單切換**：與案件頁同一個切換鈕，在客戶卡片與直列清單間切換；清單列顯示姓名、分類字母、聯絡方式、關聯案件數與最近期限，長按選項與搜尋同樣保留。
- **客戶卡片**：顯示姓名、**客戶分類**（只顯示 `A`／`B`／`C`／`D` 字母，分別以綠／藍／琥珀／灰 pill 呈現）、電話／Email、關聯案件數與最近期限；按住 0.5 秒（0.07 秒起抖動、0.2–0.5 秒跑圈）開啟選項：修改（開啟客戶表單）、刪除（二次確認；關聯案件保留但失去客戶資料）。
- **新增／編輯客戶**：欄位有姓名、**客戶分類**（下拉只有 `A`／`B`／`C`／`D`；預設 C）、電話、Email、備註；儲存會寫入 `客戶/<姓名>.md`。客戶分類存在既有 frontmatter `狀態`（A/B/C/D）；舊值如 `活躍` 在尚未重新分類前顯示為 C，儲存後改寫為分類字母。改名時會同步把關聯案件的 `客戶` 欄位改成新名字。
- **關聯案件**：客戶與案件以姓名對應（案件的 `客戶` frontmatter = 客戶筆記的姓名）；客戶 sheet 會列出關聯案件，點擊可開啟案件。未結案顯示「下一個行程 {日期}」（沒有行程時顯示「尚未安排下一個行程」），已結案顯示「已結案」；不顯示 `洽談中` 等狀態文字。

### 代辦事項頁

- **分類檢視**：讀取 `例行/*.md` 的重複任務，依 `分類` frontmatter 分組（沒有分類時歸在「未分類」），每組顯示代辦數量與卡片。
- **卡片／清單切換**：頁首切換鈕可在代辦事項卡片與直列清單間切換；**清單模式仍依分類分組**（分類標題、件數與長按改名都保留），每列顯示名稱、時間、起始日期與重複方式，搜尋與長按刪除同樣保留。
- **卡片資訊**：顯示名稱、時間（或全天）、起始日期／日期區間、重複方式。點卡片開啟編輯對話框。
- **新增／編輯**：可按「＋ 新增代辦事項」建立，或在既有代辦事項中修改名稱、分類（原生 datalist，可選或輸入新分類）、全天／起訖時間（24 小時制、5 分鐘為單位）、重複方式（每天／每週指定星期）、重複間隔、重複次數與開始日期；按住代辦事項卡片 0.5 秒可開啟「刪除」（二次確認；主筆記與對應單日完成紀錄一併刪除）；**「全天」「重複」勾選項位於開始日期右側，已移除「結束日期」與 `endRecur`**；儲存會更新 `例行/` 主筆記，行事曆與當日行程同步反映。編輯既有全天例行時會保留 `allDay: true`，不會被改成預設時間。
- **分類改名**：分類標題本身就是按鈕；平常只顯示標題文字，滑鼠移入／鍵盤聚焦時才顯示鉛筆圖示；**按住分類標題 0.5 秒**（按住時鉛筆浮現、按鈕外框跑一整圈進度環；快速點擊不會進入；移動超過 10px 會取消）才原地變成輸入框；鍵盤 Enter／Space 或輔助科技啟用按鈕可立即進入（手勢的無障礙替代）。**沒有儲存／取消按鈕**：點到輸入框外面（blur）就自動以目前內容儲存；Enter 立即儲存並把焦點放回新分類標題；Esc 取消還原；清空後點外面會取消並還原；儲存失敗才留在輸入框顯示錯誤並聚焦。儲存會更新該分類所有 `例行/*.md` 主筆記的 `分類`，若改成既有分類則合併，「未分類」也可改名；行事曆今日代辦的分類標籤會同步更新。

## 快速開始

1. **已安裝**：`@local/dsh-life-vault-apple-hig` 已 link 進 DSH web profile（`/mnt/hdd/dsh-plugin/dsh-life-vault-apple-hig/plugin`），與既有 `@local/dsh-life-vault`（壽險工作台）及 `@local/dsh-life-vault-material-design` 並存；Plugin Manager 應顯示「壽險工作台-apple-hig」／`Life vault Apple HIG`。其他環境可在 DSH → Plugins → Add plugin，選 `plugin/` 目錄。
2. 在 DSH 左側按 **壽險工作台-apple-hig**（愛心日曆圖示）。
3. 預設讀取 `/mnt/hdd/壽險行事曆Vault`；找不到時改用與 plugin 同層的 `demo-vault/`。可用環境變數 `DSH_LIFE_VAULT_PATH` 或外掛 row config 的 `vaultPath` 覆寫。
4. 在 Obsidian 改完筆記後，回工作台按「重新整理」重新讀取。

## 目錄

| 路徑 | 內容 |
| --- | --- |
| `demo-vault/` | 與正式 Vault 相同格式的示範 Vault：6 張案件、6 位客戶、5 個每天重複的例行任務、示範每日筆記、範本與案件總覽 Base。 |
| `plugin/client.js` | DSH Client 外掛：`main` 主面板、`sidebar.panellist` 入口、React 介面、zh/en 文案。 |
| `plugin/index.js` | Host 端：在 DSH 的 webServer 註冊 same-origin JSON API，並解析 Vault 路徑。 |
| `plugin/lib/vault.js` | Markdown 解析、月曆 snapshot 組裝、案件／客戶／例行寫回。 |
| `plugin/test/` | Node 內建測試：Vault store（42 項）與 client 註冊／HIG 靜態守則（9 項）。 |
| `docs/DEV_NOTES.md` | 架構、資料格式對齊決策與驗證紀錄。 |
| `docs/APPLE_HIG_REVIEW.md` | 本次 Apple HIG 基線評審、修正對照、重審結果、替代方案與驗證限制。 |

## 資料怎麼對應（Apple HIG Plugin 與 Obsidian 對齊）

- **案件**：`案件/*.md`。frontmatter 只保留 Plugin 會讀寫的欄位：`title`（案件標題）、**`案件編號`**（選填，預設空白，不自動產生）、`客戶`、`狀態`、`下一步`、`due`（`YYYY-MM-DD`），以及選填的 `allDay`（預設 `true`）、`startTime`、`endTime`（`HH:MM`，24 小時制、5 分鐘為單位）；Apple HIG Plugin 也會自動維護 `events` JSON（同案件多筆行程）。`案件編號` 有填才檢查唯一性與 60 字上限；未使用的 `類型`、`tags` 已從筆記與程式移除。工作台更新 `下一步`、`due` 與時間欄位，同步改寫正文的 `> [!info] 下一步` callout 與 `events`，有填本次進度時在 `## 進度紀錄` 最上方新增 `### YYYY-MM-DD｜更新下一步`，最新放最上面。
- **客戶**：`客戶/<姓名>.md`。frontmatter 只保留 `姓名`、`電話`、`Email`、`狀態`（儲存客戶分類 `A`／`B`／`C`／`D`，預設 `C`；舊值如 `活躍` 顯示為 C，儲存後改寫）；未使用的 `title`（與姓名重複）與 `tags` 已移除；備註放在 `## 備註` 區段，`## 關聯案件` 嵌入 `![[客戶案件.base#客戶案件]]` 自動列出符合的案件。案件的 `客戶` 欄位填客戶姓名即完成關聯；工作台重新命名客戶時會同步更新所有關聯案件的 `客戶` 欄位。
- **例行任務**：`例行/*.md` 主筆記使用 `type: recurring`、`isTask: true`、`分類`，支援 `fcrDaily`、`daysOfWeek`（`M T W R F S U`）、`repeatInterval`、`repeat`、`repeatMode`、`repeatCount`、`startRecur`、`skipDates`、`dayOfMonth`、`month`。`endRecur`（結束日期）已移除。`範本/代辦事項範本.md` 提供完整欄位範本。
- **例行完成狀態**：完全採用 Full Calendar Remastered 的本地任務制度。完成某一天會在 `例行/` 產生 `YYYY-MM-DD <title>.md` 的單日 override，frontmatter 包含 `title`、`timezone`、`startTime`、`endTime`、`date`、`endDate:`、`completed: "<ISO 時間>"`、`recurringEventId: "<主筆記檔名>.md"`；同時主筆記的 `skipDates` 加入該日期。取消完成時若時間未被改過，會刪除 override 並把日期從 `skipDates` 移除；若 override 時間已被改過，則只把 `completed` 設為 `false`，保留 override。不使用 `.dsh-life-vault/state.json`。
- **結案與重開**：結案會把 `狀態` 設為 `已結案`、`下一步` 設為 `—`、移除 `due`，將 callout 改成 `> [!success] 已結案` 並新增 `### YYYY-MM-DD｜結案`。重新開啟會把狀態設為第一個未結案狀態（預設 `洽談中`）、`下一步` 設為 `重新開啟案件`、`due` 設為今天，並把 callout 改回 `> [!info] 下一步`、新增 `### YYYY-MM-DD｜重新開啟`。
- **每日筆記**：`每日/YYYY-MM-DD.md`。正式 Vault 的格式是 `## 今天要追的案件` 嵌入 `![[案件總覽.base#當日案件]]`；工作台不依賴每日筆記產生行事曆，當天到期案件由案件 `due === 日期` 直接呈現。若每日筆記有 `## 今日待辦` checkbox 區段，工作台仍可讀寫（相容舊格式）。
- **案件總覽 Base**：讀取 `案件總覽.base` 中狀態看板 view 的 `groupOrder` 作為狀態順序；`狀態` 僅由結案／重開與狀態看板使用，修改表單不提供狀態欄；「當日案件」語意（`due` 等於當天）由工作台直接實作。`案件總覽.base` 與 `客戶案件.base` 已加入 `案件編號` 欄位，並移除未使用的 `類型` 欄位。
- **Obsidian 對接檔案**：`範本/案件範本.md`（只含 `title`、`案件編號`、`客戶`、`狀態`、`下一步`、`due`）、`範本/客戶範本.md`（`姓名`、`電話`、`Email`、`狀態: C`）、`範本/代辦事項範本.md`（完整 routine schema）、`案件總覽.base`、`客戶案件.base` 與 `00_使用說明.md` 都已依 Apple HIG Plugin 格式更新，正式 Vault 與 `demo-vault` 同步。清理內容：案件 `類型`／`tags`、客戶 `title`／`tags` 全部移除；所有案件補上空白 `案件編號: ""`；既有客戶非 A–D `狀態` 正規化為 `C`、`分類: 例行` 改 `每日例行`；案件 `狀態` 保留。代辦事項欄位原本即全部被 Plugin 使用（override 的 `timezone`／`endDate` 為 Full Calendar 格式所需）。
- **行事曆範圍**：以今天（Asia/Taipei）所在月份為預設；月曆格固定從該月第一天所在週的週一到最後一天所在週的週日，並可透過 API `?month=YYYY-MM` 或 POST 的 `month` 欄位切換月份。

## 開發與測試

```bash
cd plugin
node test/vault.test.mjs
node test/client.test.mjs
```

套件也有 `npm test`（含 `node --check`、42 項 Vault store 測試與 9 項 client／HIG 靜態守則）。測試使用 `demo-vault` 的暫存複本，不會改動正式 Vault。外掛需要 DSH `^0.3.0-rc.4`。

HIG 靜態守則會檢查：語意 token 與無 literal color、type ramp／44px 觸控 token／對比色推導、tabs＋tabpanel＋方向鍵、dirty-close／單一模態／inert、全天／重複且無結束日期、長按 0.5 秒選單與編輯刪除、tier 字母與下一行程、卡片↔清單切換與代辦清單分類、持久錯誤與 retry、reduced motion／transparency／contrast、safe area 等。實際視覺、VoiceOver/NVDA 與 200% 縮放仍待登入後的 DSH UI 手動確認。

## 目前限制

- 這是本機單人使用；沒有登入、多使用者或衝突合併。
- 未提供編輯每日筆記；案件／客戶／代辦事項可從卡片長按選單刪除，案件可改客戶／標題／案件編號，客戶可改客戶表單；行事曆行程沒有長按選項；仍可直接用 Obsidian 或任何編輯器改 Markdown，再按「重新整理」。
- 沒有自動檔案監看；在 Obsidian 改完後請按工作台「重新整理」，或重新開啟面板。
- 尚未支援 RTL、完整 Base 查詢語言（只解析狀態看板 `groupOrder`）、`repeatOn` 巢狀設定與 `rrule` 的 `COUNT`。
- 本次驗證以 Node 測試、靜態 HIG 檢查與 Host route 直接對 Vault 複本／正式 Vault 讀取為主；browse relay 目前 offline，且 DSH Web 需要登入，因此**尚未**完成實際 UI 目視、螢幕閱讀器、200% 縮放與觸控裝置測試。詳見 [docs/APPLE_HIG_REVIEW.md](docs/APPLE_HIG_REVIEW.md) 的「驗證限制」。
