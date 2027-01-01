'use strict';

// Single-source-of-truth adapter delegating all Spain 2027 National Abono Único
// vs Madrid CRTM Abono Transporte, Metrobús 10-Trip & Billete Sencillo
// exact EUR-cent BigInt calculations to calculator-kit + descriptor.
const EsAbonoUnicoCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const ES_PARAMS = DESCRIPTOR.params.es2027 || DESCRIPTOR.params.es2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[DESCRIPTOR.ruleSets.length - 1];

const LAW_META = Object.freeze({
  region: 'ES',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const FARE_PROFILES = Object.freeze(['adult', 'born2000', 'youth', 'senior']);
const CRTM_ZONES = Object.freeze(['A', 'B1', 'B2', 'B3C2']);
const MAX_WEEKDAY_DAYS = Number(ES_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(ES_PARAMS.maxWeekendDays);
const MAX_EXTRA_URBAN_TRIPS = Number(ES_PARAMS.maxExtraUrbanTrips);
const MAX_STATE_RAIL_BUS_CENTS = Number(ES_PARAMS.maxStateRailBusCents);
const SINGLE_URBAN_FARE_CENTS = Number(ES_PARAMS.singleUrbanFareCents);
const METROBUS_10_FARE_CENTS = Number(ES_PARAMS.metrobus10FareCents);

const DEFAULT_STATE = Object.freeze({
  fareProfile: 'adult',
  crtmZone: 'A',
  weekdayDays: 5,
  weekendDays: 0,
  extraUrbanTrips: 4,
  stateRailBusCents: 0
});

const SCENARIO_PRESETS = Object.freeze({
  occasional: Object.freeze({ fareProfile: 'adult', crtmZone: 'A', weekdayDays: 0, weekendDays: 0, extraUrbanTrips: 4, stateRailBusCents: 0 }),
  hybrid: Object.freeze({ fareProfile: 'adult', crtmZone: 'A', weekdayDays: 2, weekendDays: 0, extraUrbanTrips: 2, stateRailBusCents: 0 }),
  fulltime: Object.freeze({ fareProfile: 'adult', crtmZone: 'A', weekdayDays: 5, weekendDays: 0, extraUrbanTrips: 4, stateRailBusCents: 0 }),
  interregional: Object.freeze({ fareProfile: 'adult', crtmZone: 'A', weekdayDays: 2, weekendDays: 0, extraUrbanTrips: 2, stateRailBusCents: 8000 })
});

// Sign-after-rounding EUR cents formatter (Spanish: "32,70 €", English: "€32.70").
function fmtEurCents(cents, { signed = false, lang = 'es' } = {}) {
  const isEs = lang !== 'en';
  return CK.formatMoneyBidi(cents, isEs
    ? { symbol: '', suffix: '\u00A0€', digits: 2, forceDecimals: true, signed, locale: 'es-ES', isRtl: false }
    : { symbol: '€', suffix: '', digits: 2, forceDecimals: true, signed, locale: 'en-IE', isRtl: false });
}

function fmtSignedEurCents(cents, { lang = 'es' } = {}) {
  return fmtEurCents(cents, { signed: true, lang });
}

function formatCentsForInput(cents, lang = 'es') {
  const n = Math.max(0, Math.round(Number(cents) || 0));
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  const sep = lang === 'en' ? '.' : ',';
  return frac === '00' ? String(whole) : `${whole}${sep}${frac}`;
}

function formatCentsForEngine(cents) {
  const n = Math.max(0, Math.round(Number(cents) || 0));
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole},${frac}`;
}

function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

// Strict EUR amount parser accepting comma decimal (and dot decimal when unambiguous in EN UI),
// rejecting grouping dots/spaces, sub-cent precision, negatives, and values > 500,00 €.
function parseEurCentsStrict(raw, { min = 0, max = MAX_STATE_RAIL_BUS_CENTS, decimal = ',' } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'space-not-allowed', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const fareProfile = FARE_PROFILES.includes(obj.fareProfile) ? obj.fareProfile : DEFAULT_STATE.fareProfile;
  const crtmZone = CRTM_ZONES.includes(obj.crtmZone) ? obj.crtmZone : DEFAULT_STATE.crtmZone;
  const weekdayDays = clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
  const weekendDays = clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
  const extraUrbanTrips = clampInt(obj.extraUrbanTrips, 0, MAX_EXTRA_URBAN_TRIPS, DEFAULT_STATE.extraUrbanTrips);
  const stateRailBusCents = clampInt(obj.stateRailBusCents, 0, MAX_STATE_RAIL_BUS_CENTS, DEFAULT_STATE.stateRailBusCents);
  return { fareProfile, crtmZone, weekdayDays, weekendDays, extraUrbanTrips, stateRailBusCents };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    fp: s.fareProfile,
    zn: s.crtmZone,
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    ex: String(s.extraUrbanTrips),
    sb: String(s.stateRailBusCents)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('fp') && !p.has('zn') && !p.has('wd') && !p.has('sb')) return null;

    const fp = p.get('fp') ?? DEFAULT_STATE.fareProfile;
    if (!FARE_PROFILES.includes(fp)) return null;

    const zn = p.get('zn') ?? DEFAULT_STATE.crtmZone;
    if (!CRTM_ZONES.includes(zn)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const ex = parseBounded('ex', 0, MAX_EXTRA_URBAN_TRIPS, DEFAULT_STATE.extraUrbanTrips);
    const sb = parseBounded('sb', 0, MAX_STATE_RAIL_BUS_CENTS, DEFAULT_STATE.stateRailBusCents);
    if ([wd, we, ex, sb].some(x => x === null)) return null;

    return normalizeStateRuntime({ fareProfile: fp, crtmZone: zn, weekdayDays: wd, weekendDays: we, extraUrbanTrips: ex, stateRailBusCents: sb });
  } catch {
    return null;
  }
}

const RUNTIME_INT_FIELDS = Object.freeze([
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'extraUrbanTrips', domId: 'extraUrbanInput', min: 0, max: MAX_EXTRA_URBAN_TRIPS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    crtmPassCents: intOut('crtmPassCents'),
    abonoUnicoPassCents: intOut('abonoUnicoPassCents'),
    weeklyCommuteDays: intOut('weeklyCommuteDays'),
    commuteTripsPer30d: intOut('commuteTripsPer30d'),
    totalUrbanTrips: intOut('totalUrbanTrips'),
    metrobusPacks: intOut('metrobusPacks'),
    metrobusExtraSingles: intOut('metrobusExtraSingles'),
    bestUrbanCents: intOut('bestUrbanCents'),
    singleTotalCents: intOut('singleTotalCents'),
    metrobusTotalCents: intOut('metrobusTotalCents'),
    crtmTotalCents: intOut('crtmTotalCents'),
    abonoUnicoTotalCents: intOut('abonoUnicoTotalCents'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestCostCents: intOut('bestCostCents'),
    secondBestCostCents: intOut('secondBestCostCents'),
    savingsVsNextBestCents: intOut('savingsVsNextBestCents'),
    savingsVsSingleCents: intOut('savingsVsSingleCents'),
    annualizedBestCostCents: intOut('annualizedBestCostCents'),
    breakEvenCrtmUrbanTrips: intOut('breakEvenCrtmUrbanTrips'),
    breakEvenStateSpendForUnicoCents: intOut('breakEvenStateSpendForUnicoCents')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const lang = options.lang || 'es';
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const fareProfile = FARE_PROFILES.includes(state.fareProfile) ? state.fareProfile : DEFAULT_STATE.fareProfile;
  const crtmZone = CRTM_ZONES.includes(state.crtmZone) ? state.crtmZone : DEFAULT_STATE.crtmZone;
  const cleanRuntime = { ...normalizeStateRuntime(state), fareProfile, crtmZone };

  for (const fSpec of RUNTIME_INT_FIELDS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  if (Object.hasOwn(drafts, 'stateRailBusCents')) {
    const rawDraft = drafts.stateRailBusCents === '__BAD_INPUT__' ? '' : String(drafts.stateRailBusCents);
    const parsed = parseEurCentsStrict(rawDraft, {
      min: 0,
      max: MAX_STATE_RAIL_BUS_CENTS,
      decimal: lang === 'en' ? '.' : ','
    });
    if (!parsed.ok) {
      return {
        ok: false,
        status: parsed.status,
        errorDomId: 'stateRailBusInput',
        errorKind: 'money',
        reason: parsed.reason,
        actionsAllowed: false,
        snapshot: null,
        dateCtx
      };
    }
    cleanRuntime.stateRailBusCents = parsed.value;
  }

  const engineInputs = {
    fareProfile: cleanRuntime.fareProfile,
    crtmZone: cleanRuntime.crtmZone,
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    extraUrbanTrips: String(cleanRuntime.extraUrbanTrips),
    stateRailBusEur: formatCentsForEngine(cleanRuntime.stateRailBusCents)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeEsAbonoUnico(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const fareProfile = src.fareProfile !== undefined ? src.fareProfile : DEFAULT_STATE.fareProfile;
  if (!FARE_PROFILES.includes(fareProfile)) {
    return { ok: false, status: 'invalid', errorField: 'fareProfile', actionsAllowed: false, snapshot: null };
  }
  const crtmZone = src.crtmZone !== undefined ? src.crtmZone : DEFAULT_STATE.crtmZone;
  if (!CRTM_ZONES.includes(crtmZone)) {
    return { ok: false, status: 'invalid', errorField: 'crtmZone', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, fareProfile, crtmZone };
  for (const fSpec of RUNTIME_INT_FIELDS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  if (src.stateRailBusEur !== undefined) {
    if (typeof src.stateRailBusEur === 'string') {
      const parsed = parseEurCentsStrict(src.stateRailBusEur, { min: 0, max: MAX_STATE_RAIL_BUS_CENTS, decimal: ',' });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: 'stateRailBusEur', reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch.stateRailBusCents = parsed.value;
    } else if (typeof src.stateRailBusEur === 'number') {
      if (!Number.isSafeInteger(src.stateRailBusEur) || src.stateRailBusEur < 0 || src.stateRailBusEur > MAX_STATE_RAIL_BUS_CENTS) {
        return { ok: false, status: 'outOfRange', errorField: 'stateRailBusEur', actionsAllowed: false, snapshot: null };
      }
      runtimePatch.stateRailBusCents = src.stateRailBusEur;
    } else {
      return { ok: false, status: 'invalid', errorField: 'stateRailBusEur', actionsAllowed: false, snapshot: null };
    }
  } else if (src.stateRailBusCents !== undefined) {
    if (!Number.isSafeInteger(src.stateRailBusCents) || src.stateRailBusCents < 0 || src.stateRailBusCents > MAX_STATE_RAIL_BUS_CENTS) {
      return { ok: false, status: 'outOfRange', errorField: 'stateRailBusCents', actionsAllowed: false, snapshot: null };
    }
    runtimePatch.stateRailBusCents = src.stateRailBusCents;
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  FARE_PROFILES,
  CRTM_ZONES,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_URBAN_TRIPS,
  MAX_STATE_RAIL_BUS_CENTS,
  SINGLE_URBAN_FARE_CENTS,
  METROBUS_10_FARE_CENTS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  fmtSignedEurCents,
  formatCentsForInput,
  parseWholeIntStrict,
  parseEurCentsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeEsAbonoUnico
});
})();

if (typeof module !== 'undefined') {
  module.exports = EsAbonoUnicoCalc;
}
