# KNOWLEDGE — `es-abono-unico`

## 🎯 願景、憲法與真人原話
- 建立西班牙全國 **Abono Único**（2026-01-19 上路、2027 依 `BOE-A-2026-24703` 延續）與馬德里 **CRTM Abono Transporte / Metrobús 10 次票 / Billete Sencillo** 的 100% 本機、純 `BigInt` 歐元分比較試算器，解決通勤族最常混淆的「是否該換買 60 €/30 € 全國月票」決策痛點。

## 💡 給人看的技術真相與決策依據
- **為何必須拆分「市區 Metro/EMT 趟數」與「跨省 Media Distancia / 國家巴士月費」**：Abono Único（60 €/30 €）在 2026 年初上路階段**不包含**馬德里 Metro 與 EMT 市區公車；若只搭馬德里市區交通，CRTM（32,70 €–49,20 € / Joven 10 € / +65 免費）永遠比 Abono Único 便宜。只有當通勤族同時有 Renfe Media Distancia 或國家長途巴士支出時，Abono Único 才能透過吸收該筆支出反超 CRTM。因此本試算器把「國家鐵路／巴士月費」加回 Sencillo／Metrobús／CRTM 並由 Abono Único 吸收為 0 €，同時在 Abono Único 方案下加上市區 Metro/EMT 最低按次花費（`min(Sencillo, Metrobús 10)`），確保四方案 100% 同基準（apples-to-apples）比較。
- **CRTM 損益平衡與最優 Metrobús 組合公式**：當市區趟數 `>10` 且餘數為 1–4 趟時，買 `floor(v/10)` 組 Metrobús 10（7,30 €）再補零星單程票（1,50 €）比多買一整組 Metrobús 便宜（例：41 趟 = 4×7,30 + 1×1,50 = 30,70 € < CRTM Zona A 32,70 €）。因此 CRTM 嚴格勝出的精確門檻為 `q*10 + min(5, floor(r/150)+1)`（其中 `q=floor(crtm/730)`, `r=crtm-q*730`）：Zona A 43 趟、B1 52 趟、B2 55 趟、B3–C2 64 趟、Joven 12 趟、+65 敬老 1 趟。
- **Abono Único + 最省市區方案**：高頻馬德里通勤族或 65+ 免費 CRTM 持卡人搭配 Abono Único 時，應取 `abonoUnico + min(Sencillo, Metrobús ópt., CRTM)`，使 Abono Único 損益平衡點精確等於其本身月費（60,00 € / 30,00 €）。

## ⭐ 核心決策與踩坑解法
- **歐元分雙語輸入**：西班牙語使用逗號小數（`80,50`），英語介面使用點號小數（`80.50`）；`calc.js` 依當前 `lang` 解析，轉換傳入 `calculator-kit` 引擎時一律正規化為 descriptor 宣告的逗號格式（`formatCentsForEngine`），避免跨語系切換造成誤判。
- **R266 撤回護欄**：`DERIVED_OUTPUT_IDS` 涵蓋全部衍生讀數與 `traceRuleVal`，無效草稿同步重置 4 條比較長條標籤與寬度。

## 📥 近期收件區
- `2027-01-01`（MAINT-0101 / Inbox #649）：完成未竟 3-step rebase 至 `main`；修正 `versions.js` 殘留 `se-sl-kort` 檔名前綴；依官方 **Real Decreto-ley 45/2026（`BOE-A-2026-24703`）** 與 **CRTM Madrid 2027** 公告升級至 `v003`（`es-abono-unico-crtm-2027` 現行 `2027-01-01`–`2027-12-31`、`reviewDue: 2028-01-01`，保留 `es-abono-unico-crtm-2026` 歷史期；2027 青年票出生年門檻移至 `2001-01-01`、Metro Zona A 單程改統一 `1,50 €`；內部 enum `born2000` 維持向下相容以不破壞既連結／儲存狀態）；對齊 `docs/LAW-SPEC.md` 欄位與實際 runtime。待 Codex 獨立複驗。
- `2026-12-30`：初版 `v001` 建置完成，採用 2026-01-19 官方 Abono Único 與 2026 CRTM 補貼費率。
