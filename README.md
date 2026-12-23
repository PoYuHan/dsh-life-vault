# dsh-life-vault

把壽險案件管理做成 DeepSeek Harness（DSH）的本地外掛「壽險工作台」：在同一個畫面看兩週工作行事曆、六個客戶案件、案件歷史與每日 To-Do，並把「下一步」的新日期寫回 Obsidian Vault。

> 目前版本 **0.2.0**。`demo-vault/` 裡所有姓名、電話、保單號與案件內容都是假資料。

## 現在可以做什麼

- **兩週行事曆**：2026/12/21–2027/01/01 的 10 個工作日。案件 `due` 以事件 chip 顯示在對應日期；逾期是紅色、今天到期是黃色、待追蹤是藍色。每天也顯示待辦完成進度。
- **每日 To-Do**：每個工作日有 5 個固定例行工作，加上每天不同的 4–5 個事項（共 91 個待辦）。點一下即可勾選，狀態立即更新；例行完成狀態與每日 Markdown checkbox 都會保存。
- **六個案件按鈕**：3 件新投保、3 件理賠，其中 5 件進行中、1 件已結案。每位客戶按鈕顯示狀態、下一步、到期日和逾期／今天／剩餘天數。
- **案件詳情**：點案件卡或行事曆上的事件，開啟案件側欄；可看基本資料、依日期倒序的完整進度紀錄。
- **設定下一次時間點**：在案件側欄修改「下一步」與「日期」，可選填「本次進度」；儲存後寫回案件的 Markdown frontmatter、下一步提示與進度紀錄，行事曆立即跟著移動。
- **唯讀已結案**：已結案案件保留完整歷史，但不提供下一次日期編輯。

## 快速開始

1. 這個 workspace 的 DSH profile 已經安裝並啟用 `@local/dsh-life-vault`（v0.2.0）。其他環境可到 DSH → Plugins → Add plugin，選 `plugin/` 目錄。
2. 在 DSH 左側按 **壽險工作台**（愛心日曆圖示，位於「自動化任務」下方）。
3. 點行事曆上的日期可切換右側待辦清單；點案件卡或行事曆事件可開啟案件詳情。
4. 在案件詳情輸入新的下一步與日期，按「儲存下一步」。畫面頂端的最近期限、行事曆事件與案件卡片會立刻更新。

## 目錄

| 路徑 | 內容 |
| --- | --- |
| `demo-vault/` | 示範 Obsidian Vault：6 張案件、10 天的每日筆記、5 個平日常規、範本與案件總覽。 |
| `plugin/client.js` | DSH Client 外掛：`main` 主面板、`sidebar.panellist` 入口、React 介面、zh/en 文案。 |
| `plugin/index.js` | Host 端：在 DSH 的 webServer 註冊 same-origin JSON API。 |
| `plugin/lib/vault.js` | Markdown 解析、snapshot 組裝、案件與待辦寫回。 |
| `plugin/test/` | Node 內建測試：資料 store 與 client 註冊／主題 token 檢查，共 9 項。 |
| `docs/DEV_NOTES.md` | DSH 外掛架構筆記、資料流、決策與驗證紀錄。 |

## 資料怎麼對應

- **案件**：`案件/<類型>-<客戶>-<險種>.md`。`下一步` 與 `due` 寫在 frontmatter；正文的「下一步」提示與 `## 進度紀錄` 也會被更新。儲存時若有填本次進度，會新增一筆當日紀錄，最新放最上面。
- **每日待辦**：`每日/YYYY-MM-DD.md` 的 `## 今日待辦` checkbox，例如 `- [ ] 09:40 抵達診所，先幫陳小姐報到`。
- **固定例行**：`例行/*.md`，`type: recurring`、`daysOfWeek: [M, T, W, R, F]`、`startTime`。完成狀態存在 `demo-vault/.dsh-life-vault/state.json`（不是 Obsidian 內建的每日實例筆記）。
- **行事曆範圍**：由 `每日/` 裡的日期決定；目前示範資料是 10 個工作日。

## 開發與測試

```powershell
cd plugin
node test/vault.test.mjs
node test/client.test.mjs
```

套件也有 `npm test` 腳本；在上述沙箱 PowerShell 內 npm wrapper 可能因管線限制而多印錯誤，直接跑兩個檔案最穩。

外掛需要 DSH `^0.3.0-rc.4`。Host 預設讀取與 `plugin/` 同層的 `demo-vault/`；可用環境變數 `DSH_LIFE_VAULT_PATH` 指向另一份 Vault。

## 目前限制

- 這是本機單人示範；沒有登入、多使用者或同步機制。
- 尚未提供新增／刪除案件、修改狀態、或從介面新增 daily note；可先用 Obsidian 或任何編輯器改 Markdown，再按「重新整理」。
- 行事曆只呈現每日筆記覆蓋的日期範圍，尚未做月份切換。
- 尚未整合右側 DSH 對話面板或 agent tool；所有變更目前由介面操作發起。
- 視覺驗證目前只在深色主題（2560×1380 的 DSH 桌面視窗）實測；CSS 全部使用 DSH alias token，淺色主題仍建議日後再看一次。