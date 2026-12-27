# tw-post-calc 接手紀錄

## 發布狀態與目標遠端

- **狀態**：**待 GH 發布員統一建倉發布**（本機 `v001 · Beta` 已實作、驗收並完成乾淨的本機 `git commit`，未執行 `gh repo create`、`git push`、`publish-app.mjs --publish` 或 Pages 啟用）。
- **目標遠端**：`peterkuo/tw-post-calc`（公開 Repo，Pages 來源 `main` 根目錄，預計正式網址 `https://peterkuo.github.io/tw-post-calc/`）。
- **公開目錄標記**：**`(A)` 類硬地區限定**，`data-region="TW"`（`index.html` `<html lang="en" data-region="TW">`），`tools/directory-names.json` 已填妥全 18 語系簡短名稱並附註台灣地區。

## 產品定位與語系設定

- **核心功能**：即時比對台灣國內寄件費率與材積／重量上限（中華郵政平信、掛號信、國內小包、掛號小包、1/2/3 號便利包、便利箱/便利袋、一般包裹，以及 7-11 一般／經濟／120cm 交貨便、全家店到店／Fami小物袋、蝦皮店到店），按總金額（含專用包材費）排序選出最省方案，並列出超重／超材不適用原因。
- **語系豁免（(A) 類 Beta）**：依 `webapp-kit/languages.md` (A) 類硬地區限定條款，產品內文 UI（`locales.js`）僅做 **`zh-TW`**（目標國母語）＋ **`en`**（英文），`zh-HK`/`zh-MO`/`zh-Hant` 對應至 `zh-TW`，其餘語系安全回退至 `en`。
- **免責聲明**：主結果區下方與「？」說明彈窗均明確標示「僅供本機試算參考，非正式法律／稅務意見」及 2025–2026 公開資費常數來源。

## 檔案分工、版本與離線機制

- `rates.js`：純前端零依賴費率與材積幾何引擎（同時支援瀏覽器與 Node 單元測試）。
- `locales.js`：`zh-TW` ＋ `en` 介面字典與語系回退規則。
- `app.js` / `style.css` / `index.html`：無印良品式低彩度實體工具介面、等寬數字防抖動、URL Hash 分享與 `localStorage`（`schemaVersion: 1`）安全儲存、Top Layer `#toast`（含清除 Undo）與全域錯誤自救條。
- `version.js`：`const RELEASE = 'v001';`（頁首以純文字顯示 `v001 · Beta by TaiOne`，不可點擊）。
- `offline.html`：由 `node tools/offline.mjs` / `prepare-preview.mjs` 建置，支援 `file://` 單檔離線完整操作，保留意見許願箱與 MIT License。

## 本機預覽、測試及驗收結果

- 執行指令：
  - `node tools/icons.mjs`
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`
  - `node ..\webapp-kit\tools\stability-lint.mjs tw-post-calc`
  - `node ..\webapp-kit\tools\stability-smoke.mjs tw-post-calc`
  - `node tools\smoke.mjs`（透過 `concurrency-gate.mjs` 保護）
  - `node ..\webapp-kit\tools\catalog.mjs --add tw-post-calc`
- 實機待測項目：待 GH 發布員上線 GitHub Pages 後，再於 iPhone Safari／主畫面與 Android Chrome 進行實機確認；Beta 轉正式版前須完成 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:13:50.807Z
- **GitHub 儲存庫**：https://github.com/peterkuo/tw-post-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/tw-post-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs tw-post-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
