# 開發筆記

## 專案目標
把 `demo-vault/` 這種壽險行事曆 Vault 做成 DSH 外掛：在同一個介面看案件、例行任務與行事曆，並能跟 DSH 對話。目前先完成 **案件 + 兩週行事曆 + 每日 To-Do + 下一次時間點** 的第一個可用版本。

## 目前狀態（2026-12-23，v0.2.0）
- Repo 從 Windows 的壽險行事曆 Vault 複本開始；`demo-vault/` 全為示範資料。
- `plugin/` 已從骨架長成可用的 Host + Client 外掛：
  - 左側 `sidebar.panellist` 入口 **壽險工作台**（id `life-vault`，order 10，愛心日曆圖示）。
  - `main` 的 keyed panel `life-vault`：兩週行事曆、摘要卡、每日待辦、6 張案件按鈕、案件側欄。
  - Host `/api/life-vault`（GET snapshot、POST actions），由 `ctx.webServer` 管理生命週期。
- 實測 DSH `0.3.0-rc.4` Desktop。profile 已安裝 `@local/dsh-life-vault` link，row `include:dsh-life-vault` 是 enabled/active。用 `plugin_manager set_plugin(enabled: true)` 重新組合後，變更的 Host 模組立即生效；Client bundle 由 HMR 提供。
- 自動測試 9 項全過（見下方「驗證紀錄」）。實際 DSH 視窗也用 CUA 點過主要流程，測試資料已還原。

## 現在的架構（2026-12-23）

### Host（`plugin/index.js` + `plugin/lib/vault.js`）
- 為什麼不用 Remote：DSH 0.3 的 `workspaceFiles` Remote 是唯讀；自訂 Remote 需要 `@Remote` ＋ Typert 編譯產物，純 JS 本地外掛不容易產生。改為在 DSH 既有的 `webServer` 註冊 same-origin 的 exact route。
- 路由 `/api/life-vault`：`auth: 'required'`，handler 內再確認 `peer.principal.kind === 'owner'`。GET 要 32KB 以內的 JSON envelope；POST 只接受 `application/json`。
- 外掛以 `export const inject = ['webServer']` 啟動；route 用 `ctx.effect(() => ctx.webServer.register(...))` 註冊，跟 plugin lifetime 一起卸載。
- Vault 路徑：預設 `fileURLToPath(new URL('../demo-vault', import.meta.url))`（與 plugin 同層）；環境變數 `DSH_LIFE_VAULT_PATH` 可覆寫。`apply(ctx, config)` 也接受 raw `config.vaultPath`，但沒有另外 export 驗證 schema。
- 檔案存取只在 `.dsh-life-vault/state.json`、`案件/*.md`、`每日/*.md`、`例行/*.md`。讀 request 只拿 id / date / checkbox index / action，檔案名稱由 server 的目錄列表對照，不接受任意路徑。
- 並發：store 用 promise chain 序列化寫入；每次寫完回到磁碟重讀，回傳完整 snapshot。沒有DB快取或 session 狀態。
- Frontmatter：自家的小型 YAML subset parser；只承諾這批 Vault 用到的扁平欄位、inline list、block list、引號字串。不是完整 YAML。
- 寫案件：改 frontmatter `下一步`（JSON quoted）與 `due`；同步換掉 `> [!info] 下一步` callout 的內容；有填 note 時在 `## 進度紀錄` 第一筆位置插入 `### 今日｜更新下一步`，把 note 的每一行轉成 bullet，再加一行「下一步：…（due）」。已結案案件拒絕。
- 寫每日：`toggleTask` 在 `## 今日待辦` 找到第 N 個 checkbox 行換成 `[x]` 或 `[ ]`，日期檔名由每日檔列表對照。
- 寫例行：每個 routine 以檔名 slug 存在 `.dsh-life-vault/state.json` 的 `routineCompletions[YYYY-MM-DD]`。這和外掛 snapshot 的 id (`r|date|slug` / `d|date|index`) 不同層。
- Snapshot 形狀（節錄）：`{version, vaultName, generatedAt, today, range, cases: [{id,file,title,type,customer,status,next,due,closed,details,history}], days: [{date,tasks:[{id,kind,title,time,done}]}]}`。`today` 用 Asia/Taipei 日期。

### Client（`plugin/client.js`）
- 用 `window.__ModuleLoader__.load({...})` 載入，`require('react')` 只用 host 提供的 React。沒有使用其他 Harness Client package、沒有 CDN。
- `inject: ['slots', 'locale']`；`ctx.locale.register('lifeVault', {zh, en})` 回傳字典 cleanup。UI 文字走 `t()`（slot register 傳 `locale: NS` 給 framework 注入 t）。側欄 label 是 `() => t('nav')`。
- 註冊：`ctx.slots.inject('main', () => ctx.slots.register({name:'main', key:'life-vault', locale:'lifeVault'}, Workbench))`；另註冊 `sidebar.panellist`（id/order/locale/label）。
- 單一 `Workbench` 狀態：`snapshot`、選取日期、開啟案件 id、busy task id、notice、refreshing。初始與手動 Refresh 都 GET snapshot；影響到的寫入用 POST 回傳 snapshot 替換。沒用 `useSyncExternalStore` 或 host store，因為這是本地單一 UI 的 view state。
- 視覺：所有顏色走 `--dsw-alias-*`（bg/layer/border/label/state-*/button-*/toast-*）；不用 literal hex/rgb。主題深淺靠 host token 切換。字型繼承 host；標題/大數字有負字距，卡片 16–18px radius，小字 10–13px。
- 兩週行事曆：以 `snapshot.days` 的 10 天作 5×2 CSS grid；每天顯示星期、月/日、今天 badge、到期案件 chip（最多 2 個，溢出用「另有 N 件」）、待辦進度條與完成數。事件 chip 是 button，點它只開案件不選日；日期 header 是 Toggle button（aria-pressed），點日日格空白處也可選日。可及性：DayCell 是 group + aria-label 長日期。
- 案件卡：button；最主要 focus 元素之一。依逾期→今天→未來→結案排序；hover 卡边框/陰影、focus-visible outline。每張有 avatar 首字、title split（`｜` 前為客戶名）、type 顏色（新投保藍 soft／理賠琥珀 soft／結案灰）、status pill、下一步、日期＋相對期限（逾期紅、今天金、待追蹤灰）。ARIA label 包含完整下一步與相對日期。
- 每日待辦：右欄 sticky 不 sticky（普通 aside）；由所選 day 的 tasks 合併例行＋每日。按鈕 `role="checkbox" aria-checked`，自製 18px checkbox 視覺。busy 時只 disable 該列，成功後 snapshot 替換。進度條與完成數用 `aria-live=polite`；全部完成有綠色 icon + 文字（不只顏色）。
- 案件側欄：固定 viewport overlay（mask + blur），右側 640px 面板；`role="dialog" aria-modal="true" aria-labelledby`。掛載時 focus 面板，Escape 關閉、mask mousedown 關閉、Tab focus trap、unmount 還原開啟前 focus。body scroll 不鎖（overlay fixed 本身含 scroll）；未用 Portal，仍在 page root 下。
- 表單：下一步（必填、max 160）、日期（原生 date input）、本次進度（max 2000）；送出 busy disable、成功清 note + 顯示「已儲存，行事曆已更新」約 3.6 秒，失敗顯示 `儲存失敗：<server message>` role=alert。已結案顯示唯讀說明、不渲染 form。
- Timeline：ol/li grid，左日期、右 dot + 直線、title + bullets；最新一筆 dot 用 business blue。details 用 dl/dt/dd 3 欄。所有文字皆 escape 成 React child，不用 dangerouslySetInnerHTML。
- 錯誤/空狀態：初始 loading spinner、載入失敗 Retry、無 daily notes、無案件、無當日 tasks、待辦成功/失敗 toast（fixed bottom center, role=status/alert），四周都有 zh/en 字串。
- Responsive：>1180px 下方 cases+todo 兩欄；≤1180 單欄（先 cases 後 todo，DOM 顺序一致）；≤900 stats 2 欄；≤720 calendar 2 欄、表單單欄、側欄全寬、刷新標籤隱藏；≤430 calendar 1 欄。尚未在手機實際看。

## 資料決定
- 示範範圍 2026-12-21–2027-01-01，共 10 個週一至週五工作日；範例沒有排除台灣國定假日（1/1 仍是工作日）。如要正式使用可再加假日表。
- 六案件：3 新投保（張先生儲蓄險待簽回、陳小姐醫療險待體檢、李小姐癌症險審核中）＋3 理賠（王先生意外骨折待補件、郭先生門診手術待補件、林太太住院醫療已結案）。各 4 筆歷史；除已結案外都有下一步與 due。
- 五個例行：看今天要追的案件 08:30、晨會 09:00、客戶回訪電話 11:00、整理核保／理賠進度 16:00、排明日行程 17:30。全部改成 `daysOfWeek: [M, T, W, R, F]`，不再是每天；移除舊的 `2026-12-21 看今天要追的案件.md` 單日實例。
- 每日筆記 `## 今日待辦` 提供每天 4–5 個額外事項，與 5 個例行合併共 91 項；12/21 全完成、12/22 部分完成作為視覺示範，其餘未完成。`state.json` 是 12/21 全例行、12/22 3 個例行已完成；12/22 的兩個未勾例行只是當天未完成，不是 bug。
- `.base` 未實作 parser；只用自訂 snapshot 讀 due/狀態。Obsidian 內嵌表格與 callout 依然留在 Markdown 给人看。
- 舊的 Obsidian routine checkbox instance note 流程沒有複製；目前 routine 完成度存 DSH 的 state file。之後若要雙向相容，需要決定是否改寫 instance notes。

## 已驗證（2026-12-23）
- `node --check`：`plugin/index.js`、`plugin/lib/vault.js`、`plugin/client.js` 全部 exit 0。
- `node plugin/test/vault.test.mjs`：7/7 pass（可用日期、snapshot 6 案 10 日與 91 tasks、updateCase w/note/no-note、輸入驗證與 closed refuse、daily toggle、routine per-day toggle）。
- `node plugin/test/client.test.mjs`：2/2 pass（bundle id、inject、locale key parity、slot registration、sidebar label、無 literal color、>10 token）。共 9。
- Theme：用讀 theme 的 design-platform.css 比對，client 用到的 23 個 `--dsw-*` token 全存在（不是猜測）；dark mode 的 button/check text 改用 `label-primary-inverted` 修正對比。
- Live DSH（Desktop 0.3.0-rc.4, 2560×1380, dark）：CUA 透過 sidebar Invoke 開啟 **壽險工作台**，實際看到 5 進行中、2 逾期、今日 9 未完成、10 格日曆、6 卡與 9 條今日待辦。
- Live 流程一（寫案件）：在 **陳小姐** 卡片點開 dialog；UIA 直接 setValue 下一步、date spinner ArrowUp 設 2026-12-28、填 note；按「儲存下一步」。畫面即時：最近期限變 12/24 張先生、12/23 陳小姐事件消失、12/28 出現陳小姐、dialog 成功訊息與進度多 1 筆；磁碟檔 frontmatter due、callout、history 都變。之後還原原檔並按 UI 重新整理，日曆回到 12/23。
- Live 流程二（對待辦）：按 12/23 的 09:40 每日 checkbox → 1/9 完成、今日待辦 8 項、Markdown `- [x]`；再按 12/24 日期切換到「12/24（週四）待辦」、點張先生事件 chip 開到正確 dialog。還原檔案後按 UI 回到今天並 refresh 回 0/9。
- Live 誤觸：第一次試 routine toggle 時 selected 日還是 12/24，所以修改的是 12/24 晨會；已由備份還原，not a product bug。之後的所有資料都已還原；最後只清掉每日筆記與範本的行尾空白。
- 未做/限制：light theme 未在 live UI 截圖；browser relay 當時 paired-offline，live 觀察是用 CUA UIA + window screenshots，不是網頁 browser automation；沒有手機實際尺寸渲染。

## 下一步可做
1. 編輯案件狀態與新增案件（含表單、衝突處理、reload on external edit）。
2. 每日／所有月份的行事曆導覽（目前只讀 daily notes 的範圍）。
3. Vault 路徑設定 UI（目前 env/config raw）、Mac/iCloud 路徑與跨裝置同步。
4. routine 完成狀態是否改寫成 Obsidian Full Calendar 可讀的 instance notes，或保留 DSH state。
5. 右側 DSH 對話面板；agent tool 與 UI 共用 host service 的版本（目前 API 在 route handler 裡呼叫 store，尚未抽成 host service/tool）。
6. 真實 Vault 的個資、權限、備份與稽核；不要把真實資料放進 repo。

## 參考（安裝版的 DSH 0.3.0-rc.4）
- `docs/subsystems/slots.md`：Slot registration / main / sidebar / locale seat。
- `dsh-client-ui-sidebar` README 與 `contract/slots.ts`：`sidebar.panellist` owner props（size/active）、id/order。
- `dsh-client-ui-plugin-manager/src/client/index.ts`：main keyed registration、locale、sidebar 入口的官方例子。
- `dsh-host-webserver/README.md` 與 `src/index.ts`：WebRoute `{kind,path,auth,handler}`。
- `dsh-client-ui-theme/src/styles/design-platform.css`：theme alias token。
- `docs/DEV_NOTES.md` 最早的盤點保留在 git history；這版已把已完成的項目換成上述實作現況。

## UX review 與修正（2026-12-23）
- 交付前用 subagent 做了唯讀 UI/UX review（3 張實測截圖 + plugin/client.js）。原建議：今日待辦在首屏下方、日曆「待辦 9/9」語意、儲存後要手動關閉、原生日期格式與越界日期、逾期只靠色點、checkbox busy 時失去焦點。
- 已修：摘要「今日待辦」改成 button，點了平滑捲到 `#lv-todo-panel` 並 focus；日曆格文案改「完成 done/total」；側欄日期欄下方加本地化 `12/28（週一）` 提示，超出目前工作日曆的日期顯示 warning、success 訊息改成「已儲存；此日期不在兩週行事曆上」；儲存成功新增「查看行事曆」button（關閉側欄、選該日並捲到日曆）；逾期／今天改用 alert／clock 圖示，不再只靠色點；checkbox 不用 `disabled`，改 `aria-disabled`／`aria-busy`，busy 仍保留 focus。
- 累計再次實測：摘要 summary button 有 UIA name「今日待辦 9 項未完成 · 查看今日待辦」且 focus 到 `lv-todo-panel`；checkbox toggle 後 UIA 顯示同一 checkbox 仍 `focused`，再點一次回 0/9；dialog 選 12/26（週六）出現 out-of-calendar warning，改到 12/28 後 warning 消失；儲存 12/28 後「查看行事曆」關閉 dialog、12/28 格 aria-pressed=true、todo 標題變「12/28（週一） 待辦」；檔案已還原，最終畫面在「壽險工作台」頂端。
- 仍未修/保留：Chromium 的原生 `input[type=date]` 仍以 OS locale 顯示數值（截圖是 12/28/2026），即使有 `lang=zh-TW`；本地化 helper 已並列顯示。要做完全統一的 date input 可取捨原生 picker 改用文字欄。
