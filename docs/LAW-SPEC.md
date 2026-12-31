# LAW-SPEC: Spain Abono Único de Transporte 2026 (`es-abono-unico`)

## 1. Metadata & Effective Window
- **App Slug**: `es-abono-unico`
- **Jurisdiction**: Spain (ES)
- **Statute / Scheme**: Abono Único de Transporte (Ministerio de Transportes y Movilidad Sostenible — 2026 nationwide state rail & interregional bus flat-rate pass)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); monetary amounts rounded half-up to 2 decimal places (`r2`); break-even round trips use `ceil`.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministerio de Transportes y Movilidad Sostenible | Abono Único de Transporte 2026 (Tarifa General 60 € / Tarifa Joven 30 €) | https://www.transportes.gob.es/transporte-terrestre/abono-unico |
| S2 | Renfe Operadora | Condiciones del Abono Único en Cercanías, Media Distancia y Avant compatibles | https://www.renfe.com/es/es/viajar/informacion-util/billetes/abonos-renfe |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `isYouth` | boolean | `true` \| `false` | `false` | `true` = Youth / Child up to age 26 with prior MITMS registration code (`€30`/mo); `false` = General adult (`€60`/mo). |
| `singleFareEur` | number | `>= 0` | `3.50` | Comparable one-way state Cercanías / Media Distancia / interregional bus fare. |
| `roundTripsPerMo` | integer | `>= 0` | `10` | Monthly commuting round trips (2 one-way legs per round trip). |

### 3.2 Core Statutory Constants (2026)
1. **Abono Único Monthly Flat Rate (30-Day Validity, S1, S2)**:
   - General tariff: **`€60.00`/month**.
   - Youth / Child tariff (up to age 26, requires prior online registration code at `transportes.gob.es` at least 24h before purchase): **`€30.00`/month**.
2. **Scope**: Covers state-owned interregional buses, Renfe Cercanías, Media Distancia, and eligible Avant services (excludes commercial AVE/Avlo/Ouigo/Iryo and non-integrated municipal transit unless separately included).

### 3.3 Exact Calculation Algorithm
```text
pass = isYouth ? 30 : 60
payg = round2(singleFareEur * 2 * roundTripsPerMo)
savings = round2(payg - pass)
breakEvenRt = (singleFareEur > 0) ? ceil(pass / (singleFareEur * 2)) : 0
winner = (savings > 0) ? 'abono_unico' : 'payg'
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (General €60 vs €3.50 × 10 RT = €70 — Abono wins)**: `isYouth=false, singleFareEur=3.5, roundTripsPerMo=10, pass=60, payg=70, savings=10, breakEvenRt=9, winner=abono_unico` (S1).
2. **Case 2 (General €60 vs €3.50 × 8 RT = €56 — PAYG wins)**: `isYouth=false, singleFareEur=3.5, roundTripsPerMo=8, pass=60, payg=56, savings=-4, breakEvenRt=9, winner=payg` (S1).
3. **Case 3 (Youth €30 vs €3.50 × 5 RT = €35 — Abono wins)**: `isYouth=true, singleFareEur=3.5, roundTripsPerMo=5, pass=30, payg=35, savings=5, breakEvenRt=5, winner=abono_unico` (S1).
4. **Case 4 (Youth €30 vs €3.50 × 4 RT = €28 — PAYG wins)**: `isYouth=true, singleFareEur=3.5, roundTripsPerMo=4, pass=30, payg=28, savings=-2, breakEvenRt=5, winner=payg` (S1).
5. **Case 5 (Interregional €12 × 4 RT = €96 vs €60)**: `isYouth=false, singleFareEur=12, roundTripsPerMo=4, pass=60, payg=96, savings=36, breakEvenRt=3, winner=abono_unico` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 Abono Único €60 general / €30 youth (<=26) monthly flat-rate tariffs across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-blind-reviewer-p1b3 | `verified-enacted-in-force` | Independent blind review against `calc-descriptor.js`: MITMS Abono Único (€60/€30, launch 2026-01-19), CRTM Madrid 2026 subsidized zones, Metrobús 10 €7.30, and DAG formulas verified. | S1, S2 |
