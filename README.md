# dsh-life-vault

把壽險行事曆 Obsidian Vault 變成 DeepSeek Harness（DSH）外掛的專案：在 DSH 裡瀏覽案件、例行任務與行事曆，之後再整合右側的 DSH 對話面板。

> 狀態：專案起步中。目前只有示範 Vault、DSH 外掛骨架與開發筆記，功能尚未實作。

## 目錄
- `demo-vault/`：示範 Obsidian Vault（4 張假案件、例行任務、每日筆記、`.base` 檢視與範本）。**所有資料皆為假資料。**
- `plugin/`：DSH Client UI 外掛骨架（manifest、bundle patch、client 入口、locale、icon）。
- `docs/DEV_NOTES.md`：DSH 外掛架構筆記、Obsidian 功能盤點與 MVP 規劃。

## 目標功能（規劃）
1. 在 DSH 顯示 Vault 的行事曆與案件列表。
2. 點開案件可讀取進度紀錄，修改「下一步」與 `due` 並寫回 Markdown。
3. 例行任務以重複任務顯示在日曆上，每天可獨立勾選完成。
4. 在畫面右側提供與 DSH 對話的面板（待設計）。

## 開發環境
- DSH 版本：`0.3.0-rc.4`（`plugin/package.json` 的 `engines.dsh` 已對應）。
- 外掛以本地目錄安裝：DSH → Plugins → Add plugin → 選 `plugin/` 目錄。
- `demo-vault/` 可在 Obsidian 直接開啟；其中的 `Full Calendar Remastered` 是第三方外掛，程式碼不進 repo，請在 Obsidian 自行安裝。
- 第一版仍在骨架階段，`plugin/client.js` 尚未註冊任何 UI。

## 個資
`demo-vault/` 目前全是假資料。不要把正式客戶姓名、保單號、聯絡方式、理賠內容 commit 進 repo；真實資料請放在 repo 外，並先確認公司對個資上雲的規定。
