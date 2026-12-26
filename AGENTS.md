# tw-post-calc 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes tw-post-calc`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。先累積的事項待確認後才施工。跨案問題回報，不代改其他 App。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及產品測試，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規格與例外

- **地區限定分類（`(A)` 類硬法規／硬格式地區限定）**：
  - 地區代碼（ISO 3166-1 alpha-2）：`TW`（`data-region="TW"`）。
  - 專屬比較台灣國內寄件費率與尺寸重量上限（中華郵政平信／掛號／小包／便利包／便利箱／一般包裹，與 7-ELEVEN 交貨便／經濟交貨便／120cm、全家店到店／Fami小物袋、蝦皮店到店）。
- **語系豁免條款（Beta 期與 (A) 類地區限定）**：
  - 依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI（`locales.js`）僅提供 **`zh-TW`**（目標國母語）與 **`en`**（英文），其餘語系安全回退至 `en`。
  - 公開目錄用的 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱並標示台灣地區（`Taiwan`），供 `webApps` 公開清單及 `data-region="TW"` 呈現。
- **Beta 試作標記**：
  - 本輪維持 `v001 · Beta`（`version.js` 仍保持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。轉正移除 `Beta` 前須補齊全 18 語系 UI（若屆時決定擴充）並通過 5 角色黑盒假人驗貨（Persona QA）。
- **免責聲明**：
  - 主畫面結果區底部與「？」說明彈窗皆清楚標示本機試算免責聲明及 2025–2026 公開資費依據來源。
