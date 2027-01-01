# HANDOFF — `es-abono-unico`

- **版本**：`v003 · Beta`（`(A)` 類硬法規地區限定：`data-region="ES"`、`ES-MD`、`Europe/Madrid`、`EUR`、`[es, en]` 雙語 UI ＋ 18 語 `tools/directory-names.json`）
- **測試矩陣**：已確認 [tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`、`checkedVersion: "v003"`）
- **官方費率依據（2027 現行 ＋ 2026 歷史保留）**：
  - **Abono Único Nacional（2027 延續：`2027-01-01`–`2027-12-31`）**：依據 **Real Decreto-ley 45/2026, de 24 de noviembre（`BOE-A-2026-24703`）**、`https://www.transportes.gob.es/transporte-terrestre/abono-unico`、`https://www.renfe.com/es/es/viajar/informacion-util/billetes/abonos-renfe` — 一般票 **60,00 €/30 天**、青年票 **30,00 €/30 天**（2027 年適用自 `2001-01-01` 起出生者，含 2027 年滿 26 歲者，須事先於交通部登記取得優惠碼；2026 歷史期 `2026-01-19`–`2026-12-31` 適用自 `2000-01-01` 起出生者，保留於 `es-abono-unico-crtm-2026` 規則集）。涵蓋全國 Renfe Cercanías/Rodalies、Media Distancia（含指定 OSP Avant）與國家特許跨省長途巴士；**不含**馬德里 Metro、EMT 市區公車、CRTM 區域公車及商業 AVE/Avlo/Ouigo/Iryo。
  - **馬德里 CRTM Abono Transporte（2027 延續補貼：`https://www.crtm.es/`、`https://www.comunidad.madrid/`）**：成人（26–64 歲，40% 補貼）Zona A **32,70 €**、Zona B1 **38,20 €**、Zona B2 **43,20 €**、Zonas B3/C1/C2 **49,20 €**；青年 **Joven（15–25 歲）**（50% 補貼，A–C2 全區）**10,00 €**；兒童 `≤14` 歲免費（Tarjeta Infantil **0,00 €**）；敬老 Tercera Edad（65+ 歲馬德里居民，A–C2 全區）**0,00 €（免費）**。
  - **Metrobús 10 次票 & Billete Sencillo（2027：`https://www.crtm.es/`、`https://www.metromadrid.es/`）**：Metrobús 10 次票 **7,30 €**（40% 補貼，不含 Tarjeta Multi 2,50 € 一次性卡費）；**2027-01-01 起馬德里 Metro Zona A Billete Sencillo 改為統一單一票價 1,50 €**（取消舊制 6–10+ 站 1,50–2,00 € 階梯加價），與 EMT 標準單程 1,50 € 一致。切換 B1–C2 更新 CRTM 月票價，按次計費維持 Zona A 基準參考。
- **MAINT-0101（2027-01-01，Inbox #649）本機修繕完成項**：
  1. **完成未竟 3-step Rebase**：安全接續並完成原停滯於 `1/3` 之 rebase（目標 `42692b0` `release: v002`），完整保留 3 筆先前記錄（`a62c701` `calculator-kit v1.1.0`、`252387e` `LAW-SPEC.md`、`3ccfcd7` `44px` 手機觸控熱區修正）與 `autostash`（`calc-kit.css` `#undoBtn` `44px`）。
  2. **修正 `stability-lint` 錯誤**：修復 `versions.js` 殘留下載檔名前綴 `se-sl-kort` → `es-abono-unico`。
  3. **2027-01-01 法規升級與雙期支援**：於 `descriptor.json` 保留 `es-abono-unico-crtm-2026`（`2026-01-19`–`2026-12-31`）並新增現行 `es-abono-unico-crtm-2027`（`2027-01-01`–`2027-12-31`，`reviewDue: 2028-01-01`）；同步更新 `LAW-SPEC.md`（修正原本與 runtime 不符的簡化欄位清單）、`locales.js`、`index.html`、`README.md`、`calc.js`、18 組 Oracles（含 2026 歷史回歸案例）與 `tools/verify.mjs`；重編譯 `calc-descriptor.js`／`calc-kit.js`／`offline.html` 並升版至 `v003`。
- **歷史 Codex 審核紀錄**：
  - `v001` 已通過 Codex Round-3 獨立官方法規與程式碼審核（`98/100 PASS: 0 P0 / 0 P1`）。
- **目前狀態與下一步**：已完成本機 rebase、2027 法規升級、`v003` 建置與全套本機閘門（`verify-calc-app`、`stability-lint`、`stability-smoke`、`tools/verify.mjs`、`test-profile.mjs --require-confirmed`）。**尚未推送遠端、未發布、未自簽 Codex 獨立驗收**；已就緒等待 **Codex ThinkTank-2 / Maintenance Control / 獨立驗收中心** 複驗。
