# AGENTS — `es-abono-unico`

- `(A)` 類硬法規地區限定試算工具：`data-region="ES"`、`ES-MD`、`Europe/Madrid`、`EUR`（`moneyDigits: 2`）、`[es, en]` 雙語 UI ＋ 18 語 `tools/directory-names.json`。
- 單一真相來源：`tools/calculator-kit/descriptor.json` → `calc-descriptor.js` → `calc.js` → `app.js`。嚴禁在 UI 層重寫費率公式或使用浮點數計算金額。
- 所有費率均依據 2026 官方來源（`transportes.gob.es`、`renfe.com`、`crtm.es`、`comunidad.madrid`、`metromadrid.es`），並於 UI 與說明彈窗清楚揭露 Abono Único（含 Cercanías / Media Distancia / 國家長途巴士，**不含** Metro/EMT）與 CRTM（含 Metro/EMT/Cercanías/CRTM 巴士，**不含** Media Distancia / 跨省國家巴士）之範圍差異。
- 開工前先讀 `docs/HANDOFF.md` 與 `docs/KNOWLEDGE.md`；修改後必跑 `upgrade-fleet.mjs --apps es-abono-unico --rebuild-offline --verify --smoke`、`node --test tools/verify.mjs` 與 `test-profile.mjs . --require-confirmed`。
