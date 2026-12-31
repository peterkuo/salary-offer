# salary-offer 接手紀錄

## 版本與定位

- **目前版本**：`v001 · Beta`（首版建置完成，全球通用池 `GLOBAL-CALC-POOL` P0 跨工作 Offer 總包與真實有效時薪對照表）
- **核心任務與設備適用矩陣**：已確認並連結至 [tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`, `checkedVersion: "v001"`，覆蓋手機直向 `390×844`、手機橫向 `844×390` 與桌機雙欄一屏 `1280×800`）。
- **公開清單 1 行介紹草稿**：並排比較兩份工作 Offer 的底薪、獎金、配股、福利、簽約金、特休、工時、通勤與工作開支，揭露「帳面加薪卻真實時薪倒退」陷阱並精確反推打平所需底薪。

## 數學模型與架構重點（`calculator-kit` 1.0.0）

- **單一真相來源**：`tools/calculator-kit/descriptor.json`（純 L1 `BigInt` DAG，母版 `E + B`）＋ `calc.js` 零浮點整數轉接層 ＋ `app.js` `mountCalculatorWorkbench` / `createStrictStateSchema`。
- **三期程切換（`horizonMode`）**：`year1`（首年計入 100% 簽約金）、`avg3yr`（三年年化均攤 `÷ 3` `HALF_UP`）、`steady`（次年起常態計 `0`），一眼看穿首年簽約金斷崖。
- **閉式精確打平底薪反推（`breakEvenBaseMinorB`）**：以 `(2 * trueHourlyMinorA - 1) * annualHoursHundredthsB / 200` `CEIL` 閉式整數不等式（含零與負目標分支）精確到 1 分錢反推 Offer B 追平 Offer A 真實時薪所需最低年底薪。
- **12 組獨立手算 Oracles ＋ 7 組 R230 回歸探針**：涵蓋帳面加薪陷阱、簽約金次年翻盤、同薪多假零通勤、週休三日 32h 對決 50h、半美分 `.005` 臨界點、打平底薪回代、6 天工作制、負實得虧損、分位小數輸入、有效分母 `activeWorkdays >= 1` 與千分位分隔符攔截。

## 自動化驗收與實測紀錄（2026-12-30）

- `node ../webapp-kit/tools/regional-calc.mjs --descriptor tools/calculator-kit/descriptor.json --oracles tools/oracles/index.json --upgrade salary-offer`：通過，產物與 Lockfile 100% 一致。
- `node tools/prepare-preview.mjs`：編定 `v001` 並同步生成單檔 `offline.html`。
- `node --test tools/verify.mjs`：全數通過（含 18 語系、`directory-names.json`、離線單檔白名單、SW 雙快取、12 Oracles、離散反推最佳性證明、阿拉伯數字正規化、預設不外洩分享與草稿保護）。
- `node ../webapp-kit/tools/test-profile.mjs . --require-confirmed`：`confirmed` 通過。
- `node ../webapp-kit/tools/verify-calc-app.mjs salary-offer --smoke`：`0 error(s), 0 warn(s)`，`stability-smoke` 8/8 關全綠。
- **Chrome CDP 四態截圖實檢**：桌機 `1280×800`（雙欄一屏零捲動溢位）、手機 `390×844`（頂列單行 ≤ 56px、A/B 並排清晰）、A4 `@media print` 列印態、離線單檔 `offline.html`（含 `ar` RTL 鏡像核對）均實圖檢查通過。

## 發布狀態

- 首版已完成獨立評審團 2.1 初審與第 1 輪修繕複驗（**95 / 100 PASS**，0 P0 / 0 P1，已修 R266 `#traceRuleVal` 撤回與 18 語 `BigInt/HALF_UP/CEIL` 術語，詳見 [REVIEW.md](REVIEW.md)），本機乾淨 `git commit` 後交由常駐「**GH 發布員**」單線建倉、啟用 GitHub Pages 並投遞公開清單（依 R181 首發單線解耦，不在開發子代理內執行 `gh repo create`）。
