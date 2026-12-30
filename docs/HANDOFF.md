# HANDOFF — `es-abono-unico`

- **版本**：`v001 · Beta`（`(A)` 類硬法規地區限定：`data-region="ES"`、`ES-MD`、`Europe/Madrid`、`EUR`、`[es, en]` 雙語 UI ＋ 18 語 `tools/directory-names.json`）
- **測試矩陣**：已確認 [tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`、`checkedVersion: "v001"`）
- **官方費率依據（2026）**：
  - **Abono Único Nacional**（自 `2026-01-19` 生效，`https://www.transportes.gob.es/`、`https://www.renfe.com/`）：一般票 **60,00 €/30 天**、青年票 **30,00 €/30 天**（適用自 `2000-01-01` 起出生者，含 2026 年滿 26 歲之 2000 年出生者，須事先於交通部登記取得優惠碼）。涵蓋全國 Renfe Cercanías/Rodalies、Media Distancia（含指定 OSP Avant）與國家特許跨省長途巴士；**不含**馬德里 Metro、EMT 市區公車、CRTM 區域公車及商業 AVE/Avlo/Ouigo/Iryo。
  - **馬德里 CRTM Abono Transporte**（2026 延續補貼：`https://www.crtm.es/`、`https://www.comunidad.madrid/`）：成人（26–64 歲，40% 補貼）Zona A **32,70 €**、Zona B1 **38,20 €**、Zona B2 **43,20 €**、Zonas B3/C1/C2 **49,20 €**；青年 **Joven（15–25 歲）**（50% 補貼，A–C2 全區）**10,00 €**；兒童 `≤14` 歲免費（Tarjeta Infantil **0,00 €**）；敬老 Tercera Edad（65+ 歲馬德里居民，A–C2 全區）**0,00 €（免費）**。
  - **Metrobús 10 次票 & Billete Sencillo**（`https://www.crtm.es/`、`https://www.metromadrid.es/`）：Metrobús 10 次票 **7,30 €**（40% 補貼，不含 Tarjeta Multi 2,50 € 一次性卡費）；Billete Sencillo 基準 **1,50 €**（EMT 標準 1,50 €；Metro Zona A 5 站內 1,50 €、6–9 站每站 +0,10 €、10+ 站 2,00 €，無 40% 補貼）。切換 B1–C2 更新 CRTM 月票價，按次計費維持 Zona A 基準參考（B1–C2 跨區單程依距離與業者而異）。
- **Codex R1 修繕完成項（4 P1 + 3 P2）**：
  - **P1-01**：青年票改標 `Joven (15–25)` / `Youth (15–25)`，明確揭露 `≤14` 歲 CRTM 免費與 `2000-01-01` 起出生者（含 2026 滿 26 歲）仍適用 30 € Abono Único Joven。
  - **P1-02**：Option 1 改為最優 `Metrobús 10 + 零星單程票` 組合（`>10` 趟取 `min(ceil(v/10)*730, floor(v/10)*730 + (v%10)*150)`），CRTM 損益平衡精確更新為 Zona A **43 趟**、B1 **52 趟**、B2 **55 趟**、B3–C2 **64 趟**、Joven **12 趟**、+65 **1 趟**。
  - **P1-03**：Option 3 改為 `Abono Único + 最省市區方案`（`abonoUnico + min(Sencillo, Metrobús ópt., CRTM)`），完整涵蓋高頻通勤「Abono Único + CRTM」（47 趟 + 62 € → 92,70 € 勝）與 65+「Abono Único + 免費 CRTM」（47 趟 + 80 € → 60,00 € 勝）。
  - **P1-04**：於區域選單下方、免責聲明與說明彈窗明示 Zona A/EMT 單程票站數分級與 B1–C2 按次計費基準揭露。
  - **P2-01 / P2-02**：三方以上平手列出全部並列方案（`insightMultiTieFmt`）；英文副標改為 `"State rail/bus spend to break even"`。
- **Codex R2 修繕完成項（1 P1 + 1 P2）**：
  - **P1-01**：新增第 4 票種按鈕 **`born2000`**（`Nacido 2000 (26a)` / `Born 2000 (26)`），套用成人 CRTM（32,70 €–49,20 €）＋ Abono Único Joven（30,00 €），並新增第 17 組 Oracle `ES-ABONO-17-BORN2000-4TRIPS-45EUR-STATE`（4 趟 + 45 € → 36,00 € 勝）。
  - **P2-01**：UTF-8 CSV 匯出之 Metrobús 列於含零星單程票時明確列出混合組數（`{packs} × Metrobús 10 + {singles} sencillo(s)` / `single(s)`）。
- **發布狀態**：已完成 Codex Round-3 獨立官方法規與程式碼審核（`98/100 PASS: 0 P0 / 0 P1`，17/17 Oracles + 211 欄位全過）、本機 `main` commit 與 Local `catalog.mjs` 登記，待 GH 發布員單線建倉、推送與投遞 `directory-queue`。
