# salary-offer 專案規則

R232 開工及發布前讀 [產品原創理念](docs/PRODUCT-STORY.md)。主動保留可公開的創作者用語、動機與取捨。私人原話不入庫，交付依同層 webapp-kit/docs/PRODUCT-STORY.md 辦理。

開工先核對 [任務與裝置設定](tools/test-profile.json)、真人定案及領域原則。由 `node ../webapp-kit/tools/test-profile.mjs .` 產生摘要，獨立初審以 `--packet` 提供中性依據。依 R219、R220 記錄主力、次要、待實機、待判定與不適用原因，真實故障仍列。

此為獨立的 GitHub Pages Web App（`GLOBAL-CALC-POOL` 全球通用類試算表 P0 款）。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes salary-offer`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及 `node ../webapp-kit/tools/verify-calc-app.mjs salary-offer --smoke`，確認離線檔與來源同步。

## 本專案特有需求（Global Pool P0 `salary-offer`）

1. **全球通用同口徑定位（零 `data-region`）**：屬 `GLOBAL-CALC-POOL` P0 款，不綁單一國家稅法（避免與 34 國 `Brutto-Netto` 重複維護），HTML 嚴禁標註 `data-region`，預設完整 18 語系（含 `ar` RTL 與阿拉伯／波斯數字正規化）。
2. **零浮點 `BigInt` 分位與 `1/100` 小時精算**：所有金額以 `1/100` 分位整數運算（支援整數或最多 2 位小數，嚴拒 `95,000`／`95.000` 千分位誤放大），全年投入工時以 `1/100` 小時有理數計算（週工作 5 天時完全無中間捨入），並提供閉式精確反推 Offer B 追平真實時薪所需最低底薪。
3. **分享預設不外洩（Default-Deny Privacy）**：未主動開啟 `#shareIncludeScenarioBtn` 前，主分享鈕僅輸出工具公開簡介與乾淨網址，絕不夾帶個人薪資數字或 `#s=` 參數。
