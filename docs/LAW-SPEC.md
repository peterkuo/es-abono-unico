# LAW-SPEC: Spain Abono Único de Transporte & CRTM Madrid 2027 (`es-abono-unico`)

## 1. Metadata & Effective Window
- **App Slug**: `es-abono-unico`
- **Jurisdiction**: Spain (ES) / Comunidad de Madrid (ES-MD)
- **Statute / Scheme**: Abono Único Nacional de Transporte (Real Decreto-ley 45/2026, `BOE-A-2026-24703`, Ministerio de Transportes y Movilidad Sostenible) & CRTM Madrid Abono Transporte / Metrobús 10-Trip subsidized tariffs
- **Active Law Window**: `2027-01-01` to `2027-12-31` (`es-abono-unico-crtm-2027`)
- **Historical Law Window**: `2026-01-19` to `2026-12-31` (`es-abono-unico-crtm-2026`, retained in `descriptor.json` for historical evaluation)
- **Review Due (`reviewDue`)**: `2028-01-01`
- **Currency & Rounding**: EUR (€), exact integer cents (`BigInt`, `moneyDigits: 2`); 30-day commute trip projection uses `HALF_UP`; pure Metrobús packs use `CEIL`; mixed Metrobús packs use `FLOOR`.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Boletín Oficial del Estado (BOE) | Real Decreto-ley 45/2026, de 24 de noviembre (`BOE-A-2026-24703`, BOE núm. 293, 25/11/2026) — prórroga 2027 de bonificaciones y Abono Único | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24703 |
| S2 | Ministerio de Transportes y Movilidad Sostenible | Abono Único de Transporte 2027 (Tarifa General 60,00 € / Tarifa Joven 30,00 €, nacidos desde 2001-01-01) | https://www.transportes.gob.es/transporte-terrestre/abono-unico |
| S3 | Renfe Operadora | Condiciones del Abono Único en Cercanías, Media Distancia y Avant OSP compatibles | https://www.renfe.com/es/es/viajar/informacion-util/billetes/abonos-renfe |
| S4 | Consorcio Regional de Transportes de Madrid (CRTM) | Tarifas bonificadas 2027 Abono Transporte, Metrobús 10 viajes (7,30 €) y Billete Sencillo Metro Zona A tarifa única (1,50 € desde 2027-01-01) | https://www.crtm.es/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `fareProfile` | enum | `adult` \| `born2000` \| `youth` \| `senior` | `adult` | `adult` (26–64): Abono Único €60 + CRTM Adult; `born2000` (UI label 2027: Born 2001 turning 26): Abono Único Joven €30 + CRTM Adult; `youth` (15–25): Abono Único Joven €30 + CRTM Joven €10; `senior` (65+): Abono Único €60 + CRTM €0. |
| `crtmZone` | enum | `A` \| `B1` \| `B2` \| `B3C2` | `A` | Madrid CRTM fare zone for the 30-day Abono Transporte. |
| `weekdayDays` | integer | `0..5` | `5` | Whole weekdays commuting per week (2 urban trips/day). |
| `weekendDays` | integer | `0..2` | `0` | Whole weekend days commuting per week (2 urban trips/day). |
| `extraUrbanTrips` | integer | `0..40` | `4` | Additional one-way Metro/EMT urban trips per 30 days. |
| `stateRailBusEur` | money (EUR) | `0,00..500,00` | `0` | Monthly Renfe Media Distancia / state interregional bus spend absorbed by Abono Único. |

### 3.2 Core Statutory Constants (2027 & 2026)
1. **Abono Único Nacional (30-Day Flat Rate, S1, S2, S3)**:
   - General tariff: **`€60.00` (`6000` cents) / 30 days**.
   - Youth tariff: **`€30.00` (`3000` cents) / 30 days** — in 2027 eligible for riders born from `2001-01-01` onward (turning 26 in 2027; in 2026 born from `2000-01-01`), requires prior MITMS registration code.
   - Scope: Renfe Cercanías/Rodalies, conventional Media Distancia, eligible PSO Avant, and state-concession interregional buses. **Excludes** Madrid Metro, EMT buses, CRTM regional buses, and commercial AVE/Avlo/Ouigo/Iryo.
   - *(Note: Standalone Renfe Cercanías monthly pass remains €20 general / €10 youth / free ≤14 in 2027 under S1, separate from the nationwide multimodal Abono Único.)*
2. **Madrid CRTM Abono Transporte (30-Day Subsidized Tariffs, S4)**:
   - Adult (26–64, 40% subsidy): **Zone A `€32.70` (`3270`c)**, **B1 `€38.20` (`3820`c)**, **B2 `€43.20` (`4320`c)**, **B3–C2 `€49.20` (`4920`c)**.
   - Youth Joven (15–25, 50% subsidy, A–C2): **`€10.00` (`1000`c)**.
   - Children ≤14 (Tarjeta Infantil) & Senior 65+ (Tercera Edad, A–C2): **`€0.00` (`0`c)**.
3. **Madrid Urban Pay-As-You-Go (Zone A / EMT, S4)**:
   - **Metrobús 10-Trip (40% subsidy)**: **`€7.30` (`730`c)** per 10-trip pack.
   - **Billete Sencillo (Single Ticket)**: **`€1.50` (`150`c)** flat fare for EMT and Metro Zone A effective `2027-01-01` (eliminating the pre-2027 1.50–2.00 € station surcharge).

### 3.3 Exact Calculation Algorithm (BigInt EUR Cents)
```text
commuteTripsPer30d = round_half_up((weekdayDays + weekendDays) * 2 * 30 / 7)
totalUrbanTrips = commuteTripsPer30d + extraUrbanTrips

singleUrbanCents = totalUrbanTrips * 150
metrobusPureCents = ceil(totalUrbanTrips / 10) * 730
metrobusMixedCents = floor(totalUrbanTrips / 10) * 730 + (totalUrbanTrips % 10) * 150
metrobusOptUrbanCents = (totalUrbanTrips >= 10 && metrobusMixedCents < metrobusPureCents)
                        ? metrobusMixedCents : metrobusPureCents
bestUrbanCents = min(singleUrbanCents, metrobusOptUrbanCents, crtmPassCents)

singleTotalCents     = singleUrbanCents + stateRailBusCents         // code 0
metrobusTotalCents   = metrobusOptUrbanCents + stateRailBusCents    // code 1
crtmTotalCents       = crtmPassCents + stateRailBusCents            // code 2
abonoUnicoTotalCents = abonoUnicoPassCents + bestUrbanCents         // code 3

bestCostCents = min(singleTotalCents, metrobusTotalCents, crtmTotalCents, abonoUnicoTotalCents)
breakEvenCrtmUrbanTrips = (crtmPassCents == 0) ? 1 : floor(crtmPassCents / 730) * 10 + min(5, floor((crtmPassCents % 730) / 150) + 1)
breakEvenStateSpendForUnicoCents = abonoUnicoPassCents
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Default Madrid Full-Time Adult Zone A — CRTM wins)**: `adult, A, wd=5, we=0, ex=4, state=0` → `totalUrbanTrips=47`, `single=7050c`, `metrobus=3650c (5×730)`, `crtm=3270c`, `unico=9270c (6000+3270)` → `winner=2 (CRTM)`, `best=3270c`, `savings=380c`, `breakEvenCrtm=43` (S1, S4).
2. **Case 2 (Occasional 4 trips — Single wins)**: `adult, A, wd=0, we=0, ex=4, state=0` → `single=600c`, `metrobus=730c`, `crtm=3270c`, `unico=6600c` → `winner=0 (Single)`, `best=600c`, `savings=130c` (S4).
3. **Case 3 (Mixed Metrobús 41 trips vs CRTM cliff at 43 trips)**: `adult, A, wd=1, we=0, ex=32, state=0` → `41 trips`: `4×730+1×150=3070c < 3270c` → `winner=1 (Metrobús)`, `best=3070c`; at `43 trips` (`ex=34`): `4×730+3×150=3370c > 3270c` → `winner=2 (CRTM)` (S4).
4. **Case 4 (Interregional €80 state rail/bus — Abono Único wins)**: `adult, A, wd=2, we=0, ex=2, state=80,00` → `19 trips`, `bestUrban=1460c`, `unico=7460c (6000+1460)` vs `metrobus+state=9460c` → `winner=3 (Abono Único)`, `best=7460c`, `savings=2000c` (S1, S2, S3).
5. **Case 5 (2027 Born-2001 turning 26 cohort — €30 Abono Único Joven + Adult CRTM)**: `born2000, A, wd=0, we=0, ex=4, state=45,00` → `crtmPass=3270c`, `unicoPass=3000c`, `bestUrban=600c`, `unico=3600c` vs `single+state=5100c` → `winner=3 (Abono Único)`, `best=3600c`, `savings=1500c` (S1, S2, S4).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 Abono Único €60 general / €30 youth (<=26) monthly flat-rate tariffs across 5 independent spot checks before runtime audit. | S2, S3 |
| 2026-12-31 | r0-blind-reviewer-p1b3 | `verified-enacted-in-force` | Independent blind review against `calc-descriptor.js`: MITMS Abono Único (€60/€30, launch 2026-01-19), CRTM Madrid 2026 subsidized zones, Metrobús 10 €7.30, and DAG formulas verified. | S2, S3, S4 |
| 2027-01-01 | antigravity-maint-0101 | `verified-enacted-in-force` | Verified 2027-01-01 extension under Real Decreto-ley 45/2026 (BOE-A-2026-24703) & CRTM 2027 tariffs (Abono Único €60/€30 for born >=2001-01-01; CRTM A €32.70 / B1 €38.20 / B2 €43.20 / B3-C2 €49.20 / Joven €10 / +65 €0; Metrobús €7.30; flat €1.50 Metro Zone A single); aligned LAW-SPEC schema with runtime descriptor. Ready for Codex independent re-verification. | S1, S2, S3, S4 |
