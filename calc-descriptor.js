'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-abono-unico",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "ES-MD",
    "taxYear": 2027,
    "effectiveFrom": "2027-01-01",
    "effectiveTo": "2027-12-31",
    "reviewDue": "2028-01-01",
    "authority": "Ministerio de Transportes y Movilidad Sostenible (Abono Único, BOE-A-2026-24703) / CRTM Madrid (Abono Transporte & Metrobús)",
    "officialUrl": "https://www.transportes.gob.es/",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Real Decreto-ley 45/2026, de 24 de noviembre (BOE-A-2026-24703), Ministerio de Transportes y Movilidad Sostenible (https://www.transportes.gob.es/transporte-terrestre/abono-unico) y Renfe (https://www.renfe.com/es/es/viajar/informacion-util/billetes/abonos-renfe): Abono Único Nacional prorrogado del 2027-01-01 al 2027-12-31 — 60,00 €/30 días (tarifa general) y 30,00 €/30 días (tarifa joven en 2027 para nacidos a partir del 2001-01-01, lo que incluye a quienes cumplen 26 años en 2027, con registro previo y código promocional; en 2026 aplicaba a nacidos desde 2000-01-01). Incluye Cercanías/Rodalies, Media Distancia convencional (y servicios Avant OSP seleccionados) y autobuses interregionales de titularidad estatal. No incluye Metro urbano, EMT ni autobuses autonómicos/CRTM.",
      "Consorcio Regional de Transportes de Madrid (https://www.crtm.es/ y https://www.comunidad.madrid/): Tarifas bonificadas 2027 del Abono Transporte de 30 días — Zona A 32,70 €, Zona B1 38,20 €, Zona B2 43,20 €, Zonas B3/C1/C2 49,20 € (40 % de descuento adulto 26–64 años); Abono Joven 15–25 años (zonas A–C2) 10,00 € (50 % de descuento); menores de hasta 14 años gratuitos (Tarjeta Infantil, 0,00 €); Tercera Edad 65+ (A–C2) 0,00 € (gratuito). Incluye Metro, EMT, Metro Ligero, Cercanías Madrid y autobuses interurbanos CRTM dentro de la zona; no incluye Media Distancia ni autobuses estatales fuera de CRTM.",
      "CRTM / Metro de Madrid (https://www.crtm.es/ y https://www.metromadrid.es/): Metrobús 10 viajes (Metro Zona A, EMT y ML1) 7,30 € con bonificación del 40 % en 2027; Billete Sencillo Zona A / EMT tarifa única de 1,50 € desde el 2027-01-01 (eliminado el antiguo tramo variable de Metro de 1,50 €–2,00 € por estaciones). Al seleccionar zonas B1–C2 se actualiza el precio del Abono CRTM mientras el pago por uso permanece como referencia Zona A."
    ],
    "exclusions": [
      "No incluye el coste único de emisión de la Tarjeta Multi (2,50 €) ni la Tarjeta Transporte Público personal (4,00 €), suplementos de aeropuerto (3,00 € Metro / 5,00 € Exprés Aeropuerto EMT), zonas E1/E2 de Castilla-La Mancha (66,30 € / 79,00 €), trenes AVE/Avlo/Ouigo/Iryo comerciales ni billetes sencillos interurbanos B1–C2 por distancia/operador."
    ],
    "assumptions": [
      "Todos los importes se calculan exactamente en céntimos de euro (EUR, BigInt, HALF_UP/CEIL/FLOOR). Cada día de desplazamiento urbano equivale a 2 viajes (ida y vuelta), proyectados a 30 días mediante round_half_up(días_semana × 2 × 30 / 7) + viajes extra urbanos. La opción Metrobús 10 combina bonos de 10 viajes con sencillos sueltos cuando resulta más barato (para >10 viajes: min(ceil(v/10)×7,30 €, floor(v/10)×7,30 € + (v%10)×1,50 €); para 1–10 viajes: 1 bono de 7,30 €). La opción Abono Único combina el Abono Único con la cobertura urbana más barata disponible (Sencillo, Metrobús 10 ópt. o Abono CRTM, incluido 0,00 € para +65 años)."
    ]
  },
  "ruleSets": [
    {
      "id": "es-abono-unico-crtm-2026",
      "from": "2026-01-19",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    },
    {
      "id": "es-abono-unico-crtm-2027",
      "from": "2027-01-01",
      "toExclusive": "2028-01-01",
      "paramsRef": "es2027"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "fareProfile",
      "type": "enum",
      "options": [
        "adult",
        "born2000",
        "youth",
        "senior"
      ],
      "default": "adult",
      "privacy": "public",
      "required": true
    },
    {
      "id": "crtmZone",
      "type": "enum",
      "options": [
        "A",
        "B1",
        "B2",
        "B3C2"
      ],
      "default": "A",
      "privacy": "public",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraUrbanTrips",
      "type": "integer",
      "min": "0",
      "max": "40",
      "default": "4",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "stateRailBusEur",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "occasional-single",
      "kind": "synthetic",
      "values": {
        "fareProfile": "adult",
        "crtmZone": "A",
        "weekdayDays": "0",
        "weekendDays": "0",
        "extraUrbanTrips": "4",
        "stateRailBusEur": "0"
      }
    },
    {
      "id": "hybrid-metrobus",
      "kind": "synthetic",
      "values": {
        "fareProfile": "adult",
        "crtmZone": "A",
        "weekdayDays": "2",
        "weekendDays": "0",
        "extraUrbanTrips": "2",
        "stateRailBusEur": "0"
      }
    },
    {
      "id": "madrid-fulltime",
      "kind": "synthetic",
      "values": {
        "fareProfile": "adult",
        "crtmZone": "A",
        "weekdayDays": "5",
        "weekendDays": "0",
        "extraUrbanTrips": "4",
        "stateRailBusEur": "0"
      }
    },
    {
      "id": "interregional-unico",
      "kind": "synthetic",
      "values": {
        "fareProfile": "adult",
        "crtmZone": "A",
        "weekdayDays": "2",
        "weekendDays": "0",
        "extraUrbanTrips": "2",
        "stateRailBusEur": "80,00"
      }
    }
  ],
  "params": {
    "es2026": {
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxExtraUrbanTrips": "40",
      "maxStateRailBusCents": "50000",
      "singleUrbanFareCents": "150",
      "metrobus10FareCents": "730",
      "abonoUnico": {
        "adult": {
          "monthlyCents": "6000"
        },
        "born2000": {
          "monthlyCents": "3000"
        },
        "youth": {
          "monthlyCents": "3000"
        },
        "senior": {
          "monthlyCents": "6000"
        }
      },
      "crtmZones": {
        "A": {
          "adultCents": "3270",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B1": {
          "adultCents": "3820",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B2": {
          "adultCents": "4320",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B3C2": {
          "adultCents": "4920",
          "youthCents": "1000",
          "seniorCents": "0"
        }
      }
    },
    "es2027": {
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxExtraUrbanTrips": "40",
      "maxStateRailBusCents": "50000",
      "singleUrbanFareCents": "150",
      "metrobus10FareCents": "730",
      "abonoUnico": {
        "adult": {
          "monthlyCents": "6000"
        },
        "born2000": {
          "monthlyCents": "3000"
        },
        "youth": {
          "monthlyCents": "3000"
        },
        "senior": {
          "monthlyCents": "6000"
        }
      },
      "crtmZones": {
        "A": {
          "adultCents": "3270",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B1": {
          "adultCents": "3820",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B2": {
          "adultCents": "4320",
          "youthCents": "1000",
          "seniorCents": "0"
        },
        "B3C2": {
          "adultCents": "4920",
          "youthCents": "1000",
          "seniorCents": "0"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedExtraUrbanTrips",
      "op": "round.clamp",
      "args": [
        "$in.extraUrbanTrips"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraUrbanTrips",
      "errorField": "extraUrbanTrips"
    },
    {
      "id": "checkedStateRailBusCents",
      "op": "round.clamp",
      "args": [
        "$in.stateRailBusEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxStateRailBusCents",
      "errorField": "stateRailBusEur"
    },
    {
      "id": "abonoUnicoPassCents",
      "op": "lookup.exact",
      "args": [
        "$p.abonoUnico",
        "$in.fareProfile"
      ],
      "field": "monthlyCents"
    },
    {
      "id": "crtmAdultCents",
      "op": "lookup.exact",
      "args": [
        "$p.crtmZones",
        "$in.crtmZone"
      ],
      "field": "adultCents"
    },
    {
      "id": "crtmYouthCents",
      "op": "lookup.exact",
      "args": [
        "$p.crtmZones",
        "$in.crtmZone"
      ],
      "field": "youthCents"
    },
    {
      "id": "crtmSeniorCents",
      "op": "lookup.exact",
      "args": [
        "$p.crtmZones",
        "$in.crtmZone"
      ],
      "field": "seniorCents"
    },
    {
      "id": "isYouth",
      "op": "logic.eq",
      "args": [
        "$in.fareProfile",
        "youth"
      ]
    },
    {
      "id": "isSenior",
      "op": "logic.eq",
      "args": [
        "$in.fareProfile",
        "senior"
      ]
    },
    {
      "id": "crtmYouthOrAdultCents",
      "op": "logic.if",
      "args": [
        "$n.isYouth",
        "$n.crtmYouthCents",
        "$n.crtmAdultCents"
      ]
    },
    {
      "id": "crtmPassCents",
      "op": "logic.if",
      "args": [
        "$n.isSenior",
        "$n.crtmSeniorCents",
        "$n.crtmYouthOrAdultCents"
      ]
    },
    {
      "id": "weeklyCommuteDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyCommuteTrips",
      "op": "math.mul",
      "args": [
        "$n.weeklyCommuteDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "commuteTripsPer30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyCommuteTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalUrbanTrips",
      "op": "math.add",
      "args": [
        "$n.commuteTripsPer30d",
        "$n.checkedExtraUrbanTrips"
      ]
    },
    {
      "id": "singleUrbanCents",
      "op": "math.mul",
      "args": [
        "$n.totalUrbanTrips",
        "$p.singleUrbanFareCents"
      ]
    },
    {
      "id": "metrobusCeilPacks",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalUrbanTrips",
        {
          "int": "1"
        },
        {
          "int": "10"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "metrobusPureCents",
      "op": "math.mul",
      "args": [
        "$n.metrobusCeilPacks",
        "$p.metrobus10FareCents"
      ]
    },
    {
      "id": "metrobusFloorPacks",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalUrbanTrips",
        {
          "int": "1"
        },
        {
          "int": "10"
        }
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "metrobusFloorTrips",
      "op": "math.mul",
      "args": [
        "$n.metrobusFloorPacks",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "metrobusRemTrips",
      "op": "math.sub",
      "args": [
        "$n.totalUrbanTrips",
        "$n.metrobusFloorTrips"
      ]
    },
    {
      "id": "metrobusFloorPacksCents",
      "op": "math.mul",
      "args": [
        "$n.metrobusFloorPacks",
        "$p.metrobus10FareCents"
      ]
    },
    {
      "id": "metrobusRemSinglesCents",
      "op": "math.mul",
      "args": [
        "$n.metrobusRemTrips",
        "$p.singleUrbanFareCents"
      ]
    },
    {
      "id": "metrobusMixedCents",
      "op": "math.add",
      "args": [
        "$n.metrobusFloorPacksCents",
        "$n.metrobusRemSinglesCents"
      ]
    },
    {
      "id": "hasAtLeast10Trips",
      "op": "logic.gte",
      "args": [
        "$n.totalUrbanTrips",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "mixedBeatsPure",
      "op": "logic.lt",
      "args": [
        "$n.metrobusMixedCents",
        "$n.metrobusPureCents"
      ]
    },
    {
      "id": "useMixedMetrobus",
      "op": "logic.and",
      "args": [
        "$n.hasAtLeast10Trips",
        "$n.mixedBeatsPure"
      ]
    },
    {
      "id": "metrobusOptUrbanCents",
      "op": "logic.if",
      "args": [
        "$n.useMixedMetrobus",
        "$n.metrobusMixedCents",
        "$n.metrobusPureCents"
      ]
    },
    {
      "id": "metrobusPacks",
      "op": "logic.if",
      "args": [
        "$n.useMixedMetrobus",
        "$n.metrobusFloorPacks",
        "$n.metrobusCeilPacks"
      ]
    },
    {
      "id": "metrobusExtraSingles",
      "op": "logic.if",
      "args": [
        "$n.useMixedMetrobus",
        "$n.metrobusRemTrips",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "urbanPaygCents",
      "op": "math.min",
      "args": [
        "$n.singleUrbanCents",
        "$n.metrobusOptUrbanCents"
      ]
    },
    {
      "id": "bestUrbanCents",
      "op": "math.min",
      "args": [
        "$n.urbanPaygCents",
        "$n.crtmPassCents"
      ]
    },
    {
      "id": "singleTotalCents",
      "op": "math.add",
      "args": [
        "$n.singleUrbanCents",
        "$n.checkedStateRailBusCents"
      ]
    },
    {
      "id": "metrobusTotalCents",
      "op": "math.add",
      "args": [
        "$n.metrobusOptUrbanCents",
        "$n.checkedStateRailBusCents"
      ]
    },
    {
      "id": "crtmTotalCents",
      "op": "math.add",
      "args": [
        "$n.crtmPassCents",
        "$n.checkedStateRailBusCents"
      ]
    },
    {
      "id": "abonoUnicoTotalCents",
      "op": "math.add",
      "args": [
        "$n.abonoUnicoPassCents",
        "$n.bestUrbanCents"
      ]
    },
    {
      "id": "minSingleMetrobus",
      "op": "math.min",
      "args": [
        "$n.singleTotalCents",
        "$n.metrobusTotalCents"
      ]
    },
    {
      "id": "minCrtmUnico",
      "op": "math.min",
      "args": [
        "$n.crtmTotalCents",
        "$n.abonoUnicoTotalCents"
      ]
    },
    {
      "id": "bestCostCents",
      "op": "math.min",
      "args": [
        "$n.minSingleMetrobus",
        "$n.minCrtmUnico"
      ]
    },
    {
      "id": "singleIsBest",
      "op": "logic.eq",
      "args": [
        "$n.singleTotalCents",
        "$n.bestCostCents"
      ]
    },
    {
      "id": "metrobusIsBest",
      "op": "logic.eq",
      "args": [
        "$n.metrobusTotalCents",
        "$n.bestCostCents"
      ]
    },
    {
      "id": "crtmIsBest",
      "op": "logic.eq",
      "args": [
        "$n.crtmTotalCents",
        "$n.bestCostCents"
      ]
    },
    {
      "id": "codeCrtmOrUnico",
      "op": "logic.if",
      "args": [
        "$n.crtmIsBest",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "codeMetrobusOrPass",
      "op": "logic.if",
      "args": [
        "$n.metrobusIsBest",
        {
          "int": "1"
        },
        "$n.codeCrtmOrUnico"
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.singleIsBest",
        {
          "int": "0"
        },
        "$n.codeMetrobusOrPass"
      ]
    },
    {
      "id": "minWithoutSingle",
      "op": "math.min",
      "args": [
        "$n.metrobusTotalCents",
        "$n.minCrtmUnico"
      ]
    },
    {
      "id": "minWithoutMetrobus",
      "op": "math.min",
      "args": [
        "$n.singleTotalCents",
        "$n.minCrtmUnico"
      ]
    },
    {
      "id": "minWithoutCrtm",
      "op": "math.min",
      "args": [
        "$n.minSingleMetrobus",
        "$n.abonoUnicoTotalCents"
      ]
    },
    {
      "id": "minWithoutUnico",
      "op": "math.min",
      "args": [
        "$n.minSingleMetrobus",
        "$n.crtmTotalCents"
      ]
    },
    {
      "id": "secondCrtmOrUnico",
      "op": "logic.if",
      "args": [
        "$n.crtmIsBest",
        "$n.minWithoutCrtm",
        "$n.minWithoutUnico"
      ]
    },
    {
      "id": "secondMetrobusOrPass",
      "op": "logic.if",
      "args": [
        "$n.metrobusIsBest",
        "$n.minWithoutMetrobus",
        "$n.secondCrtmOrUnico"
      ]
    },
    {
      "id": "secondBestCostCents",
      "op": "logic.if",
      "args": [
        "$n.singleIsBest",
        "$n.minWithoutSingle",
        "$n.secondMetrobusOrPass"
      ]
    },
    {
      "id": "savingsVsNextBestCents",
      "op": "math.sub",
      "args": [
        "$n.secondBestCostCents",
        "$n.bestCostCents"
      ]
    },
    {
      "id": "savingsVsSingleCents",
      "op": "math.sub",
      "args": [
        "$n.singleTotalCents",
        "$n.bestCostCents"
      ]
    },
    {
      "id": "annualizedBestCostCents",
      "op": "math.mul",
      "args": [
        "$n.bestCostCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "breakEvenCrtmFullPacks",
      "op": "math.mulDivRound",
      "args": [
        "$n.crtmPassCents",
        {
          "int": "1"
        },
        "$p.metrobus10FareCents"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "breakEvenCrtmFullPacksCost",
      "op": "math.mul",
      "args": [
        "$n.breakEvenCrtmFullPacks",
        "$p.metrobus10FareCents"
      ]
    },
    {
      "id": "breakEvenCrtmRemCents",
      "op": "math.sub",
      "args": [
        "$n.crtmPassCents",
        "$n.breakEvenCrtmFullPacksCost"
      ]
    },
    {
      "id": "breakEvenCrtmRemSinglesFloor",
      "op": "math.mulDivRound",
      "args": [
        "$n.breakEvenCrtmRemCents",
        {
          "int": "1"
        },
        "$p.singleUrbanFareCents"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "breakEvenCrtmRemPlusOne",
      "op": "math.add",
      "args": [
        "$n.breakEvenCrtmRemSinglesFloor",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "breakEvenCrtmRemCapped",
      "op": "math.min",
      "args": [
        "$n.breakEvenCrtmRemPlusOne",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "breakEvenCrtmPackTrips",
      "op": "math.mul",
      "args": [
        "$n.breakEvenCrtmFullPacks",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "breakEvenCrtmUrbanTrips",
      "op": "math.add",
      "args": [
        "$n.breakEvenCrtmPackTrips",
        "$n.breakEvenCrtmRemCapped"
      ]
    },
    {
      "id": "breakEvenStateSpendForUnicoCents",
      "op": "math.sub",
      "args": [
        "$n.abonoUnicoTotalCents",
        "$n.bestUrbanCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "crtmPassCents",
      "ref": "$n.crtmPassCents",
      "type": "money"
    },
    {
      "id": "abonoUnicoPassCents",
      "ref": "$n.abonoUnicoPassCents",
      "type": "money"
    },
    {
      "id": "weeklyCommuteDays",
      "ref": "$n.weeklyCommuteDays",
      "type": "integer"
    },
    {
      "id": "commuteTripsPer30d",
      "ref": "$n.commuteTripsPer30d",
      "type": "integer"
    },
    {
      "id": "totalUrbanTrips",
      "ref": "$n.totalUrbanTrips",
      "type": "integer"
    },
    {
      "id": "metrobusPacks",
      "ref": "$n.metrobusPacks",
      "type": "integer"
    },
    {
      "id": "metrobusExtraSingles",
      "ref": "$n.metrobusExtraSingles",
      "type": "integer"
    },
    {
      "id": "bestUrbanCents",
      "ref": "$n.bestUrbanCents",
      "type": "money"
    },
    {
      "id": "singleTotalCents",
      "ref": "$n.singleTotalCents",
      "type": "money"
    },
    {
      "id": "metrobusTotalCents",
      "ref": "$n.metrobusTotalCents",
      "type": "money"
    },
    {
      "id": "crtmTotalCents",
      "ref": "$n.crtmTotalCents",
      "type": "money"
    },
    {
      "id": "abonoUnicoTotalCents",
      "ref": "$n.abonoUnicoTotalCents",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestCostCents",
      "ref": "$n.bestCostCents",
      "type": "money"
    },
    {
      "id": "secondBestCostCents",
      "ref": "$n.secondBestCostCents",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestCents",
      "ref": "$n.savingsVsNextBestCents",
      "type": "money"
    },
    {
      "id": "savingsVsSingleCents",
      "ref": "$n.savingsVsSingleCents",
      "type": "money"
    },
    {
      "id": "annualizedBestCostCents",
      "ref": "$n.annualizedBestCostCents",
      "type": "money"
    },
    {
      "id": "breakEvenCrtmUrbanTrips",
      "ref": "$n.breakEvenCrtmUrbanTrips",
      "type": "integer"
    },
    {
      "id": "breakEvenStateSpendForUnicoCents",
      "ref": "$n.breakEvenStateSpendForUnicoCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "bestCostCents",
          "savingsVsNextBestCents",
          "breakEvenCrtmUrbanTrips",
          "breakEvenStateSpendForUnicoCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ES-ABONO-01-DEFAULT-MADRID-FULLTIME-CRTM-WINS",
      "ES-ABONO-02-OCCASIONAL-4TRIPS-SINGLE-WINS",
      "ES-ABONO-03-HYBRID-2WD-METROBUS-WINS",
      "ES-ABONO-04-INTERREGIONAL-80EUR-UNICO-WINS",
      "ES-ABONO-05-ADULT-ZONE-A-41TRIPS-MIXED-METROBUS-WINS",
      "ES-ABONO-06-ADULT-ZONE-A-43TRIPS-CRTM-AT-CLIFF",
      "ES-ABONO-07-ADULT-ZONE-B1-52TRIPS-CRTM-WINS",
      "ES-ABONO-08-ADULT-ZONE-B2-54TRIPS-MIXED-METROBUS-WINS",
      "ES-ABONO-09-ADULT-ZONE-B3C2-64TRIPS-CRTM-WINS",
      "ES-ABONO-10-YOUTH-JOVEN-10EUR-CRTM-WINS",
      "ES-ABONO-11-YOUTH-INTERREGIONAL-40EUR-UNICO-WINS",
      "ES-ABONO-12-SENIOR-65PLUS-CRTM-FREE-0EUR",
      "ES-ABONO-13-EXACT-3WAY-TIE-60EUR-STATE-SPEND",
      "ES-ABONO-14-ADULT-FULLTIME-62EUR-UNICO-PLUS-CRTM-WINS",
      "ES-ABONO-15-SENIOR-65PLUS-80EUR-UNICO-PLUS-FREE-CRTM",
      "ES-ABONO-16-MAX-BOUNDARY-7DAYS-40EXTRA-500EUR",
      "ES-ABONO-17-BORN2000-4TRIPS-45EUR-STATE"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
