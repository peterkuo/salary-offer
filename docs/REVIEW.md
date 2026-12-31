# 產品評審報告（獨立多觀點評審團 2.1）— `salary-offer`

- **評審日期**：2027-01-01（GH 191 首發補齊批次 B 組｜全球通用純數學工具，無 `data-region`）
- **受測版本**：`v001 · Beta`（基準 SHA：`499575c`）
- **綜合評分**：初審 **88 / 100**（P0: 0、P1: 2）→ 第 1 輪修繕複驗 **95 / 100**（✅ **放行 PASS**，0 P0 / 0 P1）

## 合規底線燈號（R105 / R110 / R099 / R053 / R203）

| 底線 | 燈號 | 實證 |
| --- | --- | --- |
| R105 (`[hidden]`) | ✅ PASS | `style.css` L33 / L919 具備 `@media screen` 與 `@media print` 之 `[hidden] { display: none !important }`；live `hidViol=0` |
| R110 (`#moreApps`) | ✅ PASS | 僅位於「？」彈窗底部（`#moreApps` → `https://peterkuo.github.io/webApps/`），首屏不可見 |
| R099（零外連／離線單檔） | ✅ PASS | `extAssets=0`、`consoleErrs=0`、`offline.html` 完整可渲染 |
| R053（分享入口） | ✅ PASS | 帶參數試算型，主頁設 `#shareBtn` 與預設關閉之隱私勾選；「？」內亦保留 `#share` |
| R203（核心任務最短路徑） | ✅ PASS | 首屏 1 秒直擊「-$5.36/時 · Offer A 勝出，帳面加薪陷阱」並支援一鍵套用打平底薪反推；已移除全部 18 語 `BigInt` / `HALF_UP` / `CEIL` 術語 |
| R266（無效草稿撤回） | ✅ PASS | 已將 `traceRuleVal` 納入 `DERIVED_OUTPUT_IDS`，`stability-lint --strict` 轉全綠 `0 error / 0 warn` |

## 五維評分（第 1 輪複驗）

| 維度 | 分數 | 關鍵依據 |
| --- | ---: | --- |
| 價值與痛點 | 20 / 20 | 直擊轉職談薪最易忽略的工時／通勤／簽約金斷崖／開支陷阱，閉式精確反推打平底薪並可一鍵回代驗證 |
| 視覺與品味 | 19 / 20 | 暖紙張低彩度質感、雙欄 A/B 並排輸入與即時差額視覺衝擊明確、`tabular-nums` 零抖動、桌機完美貼合 `1280×800`（`sh=800`） |
| 互動與易用 | 19 / 20 | 桌機／手機 `<header>` 皆 `44px`、`smallBtns=0`、`A → B` 複製鍵與 4 預設／3 期程切換順手 |
| 工程與穩定 | 18 / 20 | `verify.mjs` 26/26（18 語全齊）、`stability-lint --strict` **0/0**、`stability-smoke` **8/8**、`versions.js` 前綴正確 |
| 合規與導流 | 19 / 20 | 全球通用池無 `data-region`、`#moreApps`/`#shareBtn`/`by TaiOne` 與預設不外洩隱私齊備 |
| **總分** | **95 / 100** | **PASS（0 P0 / 0 P1）** |

## 初審問題與修繕紀錄

1. **[P1 · 已修復] R266 無效草稿漏撤回 `#traceRuleVal`（`stability-lint --strict` warning）**：`app.js` 在無效草稿狀態清空 14 個衍生輸出欄位時漏掉 `traceRuleVal`，已抽出 `DERIVED_OUTPUT_IDS` 並納入 `'traceRuleVal'`，重跑 `stability-lint --strict` 達 `0 error(s), 0 warn(s)`。
2. **[P1 · 已修復] R203 工程術語外露**：主畫面 `formulaRuleBar` 原於全部 18 語露出 `BigInt`、`HALF_UP`、`CEIL` 等內部實作字眼，已全數改為使用者可讀之白話說明（同步 `locales.js`、`index.html`、`offline.html`）。

## 殘留 P2（不阻擋放行）

- 右下規則碼顯示 `global-salary-offer-v1 · 2000-01-01`，`2000-01-01` 對常綠數學模型略顯生硬，後續改版可考慮隱藏日期或標示 `evergreen`。
- 手機 `390×844` 下「首年（含簽約金）」按鈕文字折為兩行（`首年（含簽約` / `金）`），可酌縮文案或調整內距。
- `offline.html` 缺內嵌 data-URI favicon（本機裸伺服器 404，不影響功能）。

## 實機截圖與量測證據（Chrome Headless CDP，R221/R115/R160 隔離環境）

- 桌機 `1280×800`：`iw=1280, sw=1280, vh=800, sh=800, headerH=44, overflowX=false, smallBtns=0`
- 手機 `390×844`：`iw=390, sw=390, headerH=44, overflowX=false, smallBtns=0`
- 手機橫向 `844×390`：`iw=844, sw=844, headerH=44, overflowX=false, smallBtns=0`
- 離線單檔 `offline.html`：`1280×800, sh=800, overflowX=false, extAssets=0`
- 硬防線：`verify.mjs` 26/26 PASS、`stability-lint --strict` 0/0 PASS、`stability-smoke` 8/8 PASS、`test-profile.mjs` PASS。
