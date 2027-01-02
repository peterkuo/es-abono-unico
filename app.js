'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const esCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof EsAbonoUnicoCalc !== 'undefined' ? EsAbonoUnicoCalc : null);

if (!esCalcMod) {
  throw new Error('EsAbonoUnicoCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  FARE_PROFILES,
  CRTM_ZONES,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_URBAN_TRIPS,
  MAX_STATE_RAIL_BUS_CENTS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtEurCents,
  formatCentsForInput,
  parseWholeIntStrict,
  parseEurCentsStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = esCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barSingleVal',
    'barMetrobusVal',
    'barCrtmVal',
    'barUnicoVal',
    'tripsOut',
    'tripsSub',
    'annualOut',
    'breakEvenCrtmOut',
    'breakEvenCrtmSub',
    'breakEvenUnicoOut',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    fareProfile: { type: 'enum', options: [...FARE_PROFILES], default: DEFAULT_STATE.fareProfile },
    crtmZone: { type: 'enum', options: [...CRTM_ZONES], default: DEFAULT_STATE.crtmZone },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays },
    extraUrbanTrips: { type: 'int', min: 0, max: MAX_EXTRA_URBAN_TRIPS, default: DEFAULT_STATE.extraUrbanTrips },
    stateRailBusCents: { type: 'int', min: 0, max: MAX_STATE_RAIL_BUS_CENTS, default: DEFAULT_STATE.stateRailBusCents }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['occasional', 'presetOccasionalBtn'],
    ['hybrid', 'presetHybridBtn'],
    ['fulltime', 'presetFulltimeBtn'],
    ['interregional', 'presetInterregionalBtn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.fareProfile === preset.fareProfile &&
        state.crtmZone === preset.crtmZone &&
        state.weekdayDays === preset.weekdayDays &&
        state.weekendDays === preset.weekendDays &&
        state.extraUrbanTrips === preset.extraUrbanTrips &&
        state.stateRailBusCents === preset.stateRailBusCents
      ) {
        return key;
      }
    }
    return null;
  }

  function optionNameForCode(code, t) {
    if (code === 0) return t.optNameSingle;
    if (code === 1) return t.optNameMetrobus;
    if (code === 2) return t.optNameCrtm;
    return t.optNameUnico;
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.singleTotalCents },
      { code: 1, cost: res.metrobusTotalCents },
      { code: 2, cost: res.crtmTotalCents },
      { code: 3, cost: res.abonoUnicoTotalCents }
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, t);
  }

  function zoneDisplay(zone) {
    return zone === 'B3C2' ? 'B3–C2' : zone;
  }

  function profileLabel(profile, t) {
    if (profile === 'born2000') return t.profileBorn2000;
    if (profile === 'youth') return t.profileYouth;
    if (profile === 'senior') return t.profileSenior;
    return t.profileAdult;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'es-abono-unico',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'extraUrbanInput',
        field: 'extraUrbanTrips',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_EXTRA_URBAN_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'extraUrbanDown',
        stepUpId: 'extraUrbanUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_URBAN_TRIPS
      },
      {
        id: 'stateRailBusInput',
        field: 'stateRailBusCents',
        parse: (raw, lang) => parseEurCentsStrict(raw, {
          min: 0,
          max: MAX_STATE_RAIL_BUS_CENTS,
          decimal: lang === 'en' ? '.' : ','
        }),
        formatDisplay: (val, lang) => formatCentsForInput(val, lang),
        formatFocus: (val, lang) => formatCentsForInput(val, lang),
        stepDownId: 'stateRailBusDown',
        stepUpId: 'stateRailBusUp',
        stepDelta: 1000,
        stepMin: 0,
        stepMax: MAX_STATE_RAIL_BUS_CENTS
      }
    ],
    segmented: [
      {
        selector: '[data-fare-profile]',
        datasetKey: 'fareProfile',
        field: 'fareProfile'
      },
      {
        selector: '[data-crtm-zone]',
        datasetKey: 'crtmZone',
        field: 'crtmZone'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts, { lang });
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const tierHint = el('tierHint');
      if (tierHint) {
        if (state.fareProfile === 'youth') {
          tierHint.textContent = t.tierHintYouth;
        } else if (state.fareProfile === 'senior') {
          tierHint.textContent = t.tierHintSenior;
        } else if (state.fareProfile === 'born2000') {
          const previewCrtm = res.ok ? fmtEurCents(res.crtmPassCents, { lang }) : '—';
          tierHint.textContent = t.tierHintBorn2000Fmt
            .replaceAll('{zone}', zoneDisplay(state.crtmZone))
            .replaceAll('{crtm}', previewCrtm);
        } else {
          const previewCrtm = res.ok ? fmtEurCents(res.crtmPassCents, { lang }) : '—';
          tierHint.textContent = t.tierHintAdultFmt
            .replaceAll('{zone}', zoneDisplay(state.crtmZone))
            .replaceAll('{crtm}', previewCrtm);
        }
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'money'
            ? t.invalidMoneyFmt
            : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barSingleLabel').textContent = t.barSingleLabel;
        el('barMetrobusLabel').textContent = t.barMetrobusLabel;
        el('barCrtmLabel').textContent = t.barCrtmLabel;
        el('barUnicoLabel').textContent = t.barUnicoLabel;

        for (const fillId of ['barSingleFill', 'barMetrobusFill', 'barCrtmFill', 'barUnicoFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barSingleVal', 'barMetrobusVal', 'barCrtmVal', 'barUnicoVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const nextBestName = nextBestNameForResult(res, t);
      const hasStateSpend = res.state.stateRailBusCents > 0;
      const hasUrbanTrips = res.totalUrbanTrips > 0;
      const tiedNames = [
        { code: 0, cost: res.singleTotalCents },
        { code: 1, cost: res.metrobusTotalCents },
        { code: 2, cost: res.crtmTotalCents },
        { code: 3, cost: res.abonoUnicoTotalCents }
      ].filter(e => e.cost === res.bestCostCents).map(e => optionNameForCode(e.code, t));

      heroOut.textContent = `${winnerName} · ${fmtEurCents(res.bestCostCents, { lang })}${t.perMonthSuffix}`;
      el('savingsInlineOut').textContent = t.subMetricSavingsFmt
        .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
        .replaceAll('{annual}', fmtEurCents(res.annualizedBestCostCents, { lang }))
        .replaceAll('{trips}', String(res.totalUrbanTrips));

      pill.dataset.status = 'ok';
      if (res.savingsVsNextBestCents > 0) {
        pill.textContent = t.statusWinnerSavingsFmt
          .replaceAll('{winner}', winnerName)
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }));
      } else if (tiedNames.length >= 3) {
        pill.textContent = t.statusWinnerMultiTieFmt.replaceAll('{count}', String(tiedNames.length));
      } else {
        pill.textContent = t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);
      }

      // Dynamic scope-aware bar labels
      el('barSingleLabel').textContent = hasStateSpend ? t.barSingleWithStateLabel : t.barSingleLabel;
      const hasMixedMetrobus = res.metrobusExtraSingles > 0;
      const mbTpl = hasStateSpend
        ? (hasMixedMetrobus ? t.barMetrobusMixedWithStateFmt : t.barMetrobusWithStateFmt)
        : (hasMixedMetrobus ? t.barMetrobusMixedLabelFmt : t.barMetrobusLabelFmt);
      el('barMetrobusLabel').textContent = mbTpl
        .replaceAll('{packs}', String(res.metrobusPacks))
        .replaceAll('{singles}', String(res.metrobusExtraSingles));
      el('barCrtmLabel').textContent = res.state.fareProfile === 'youth'
        ? t.barCrtmYouthLabel
        : (res.state.fareProfile === 'senior'
          ? t.barCrtmSeniorLabel
          : t.barCrtmZoneFmt.replaceAll('{zone}', zoneDisplay(res.state.crtmZone)));
      const unicoUsesCrtm = hasUrbanTrips && res.bestUrbanCents === res.crtmPassCents;
      el('barUnicoLabel').textContent = !hasUrbanTrips
        ? t.barUnicoLabel
        : (unicoUsesCrtm ? t.barUnicoPlusCrtmLabel : t.barUnicoPlusUrbanLabel);

      const maxCost = Math.max(
        res.singleTotalCents,
        res.metrobusTotalCents,
        res.crtmTotalCents,
        res.abonoUnicoTotalCents,
        1
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'barSingleFill', 'barSingleVal', res.singleTotalCents],
        [1, 'barMetrobusFill', 'barMetrobusVal', res.metrobusTotalCents],
        [2, 'barCrtmFill', 'barCrtmVal', res.crtmTotalCents],
        [3, 'barUnicoFill', 'barUnicoVal', res.abonoUnicoTotalCents]
      ];
      for (const [code, fillId, valId, amount] of barSpecs) {
        const isWin = res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtEurCents(amount, { lang });
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{trips}', String(res.totalUrbanTrips));
      el('tripsSub').textContent = (hasMixedMetrobus ? t.kpiTripsMixedSubFmt : t.kpiTripsSubFmt)
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{packs}', String(res.metrobusPacks))
        .replaceAll('{singles}', String(res.metrobusExtraSingles));

      el('annualOut').textContent = fmtEurCents(res.annualizedBestCostCents, { lang });

      el('breakEvenCrtmOut').textContent = t.kpiBreakEvenCrtmFmt.replaceAll('{trips}', String(res.breakEvenCrtmUrbanTrips));
      el('breakEvenCrtmSub').textContent = t.kpiBreakEvenCrtmSubFmt
        .replaceAll('{crtm}', fmtEurCents(res.crtmPassCents, { lang }));

      el('breakEvenUnicoOut').textContent = t.kpiBreakEvenUnicoFmt
        .replaceAll('{spend}', fmtEurCents(res.breakEvenStateSpendForUnicoCents, { lang }));

      // Tie-aware contextual insight banner (including 3+ way ties)
      banner.dataset.tone = res.cheapestOptionCode === 0 ? 'info' : 'ok';
      if (res.savingsVsNextBestCents === 0) {
        banner.textContent = tiedNames.length >= 3
          ? t.insightMultiTieFmt
              .replaceAll('{tied}', tiedNames.join(', '))
              .replaceAll('{cost}', fmtEurCents(res.bestCostCents, { lang }))
              .replaceAll('{trips}', String(res.totalUrbanTrips))
          : t.insightTieFmt
              .replaceAll('{winner}', winnerName)
              .replaceAll('{next}', nextBestName)
              .replaceAll('{cost}', fmtEurCents(res.bestCostCents, { lang }))
              .replaceAll('{trips}', String(res.totalUrbanTrips));
      } else if (res.cheapestOptionCode === 0) {
        banner.textContent = t.insightSingleWinsFmt
          .replaceAll('{trips}', String(res.totalUrbanTrips))
          .replaceAll('{total}', fmtEurCents(res.singleTotalCents, { lang }))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestCostCents, { lang }));
      } else if (res.cheapestOptionCode === 1) {
        const mixDesc = hasMixedMetrobus
          ? `${res.metrobusPacks}×10 + ${res.metrobusExtraSingles}`
          : `${res.metrobusPacks}×10`;
        banner.textContent = t.insightMetrobusWinsFmt
          .replaceAll('{mixDesc}', mixDesc)
          .replaceAll('{total}', fmtEurCents(res.metrobusTotalCents, { lang }))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestCostCents, { lang }))
          .replaceAll('{beCrtm}', String(res.breakEvenCrtmUrbanTrips));
      } else if (res.cheapestOptionCode === 2) {
        banner.textContent = t.insightCrtmWinsFmt
          .replaceAll('{total}', fmtEurCents(res.crtmTotalCents, { lang }))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestCostCents, { lang }));
      } else {
        banner.textContent = t.insightUnicoWinsFmt
          .replaceAll('{total}', fmtEurCents(res.abonoUnicoTotalCents, { lang }))
          .replaceAll('{urban}', fmtEurCents(res.bestUrbanCents, { lang }))
          .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtEurCents(res.secondBestCostCents, { lang }))
          .replaceAll('{stateSpend}', fmtEurCents(res.state.stateRailBusCents, { lang }));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      const summary = t.summaryTemplate
        .replaceAll('{profile}', profileLabel(state.fareProfile, t))
        .replaceAll('{zone}', zoneDisplay(state.crtmZone))
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(state.extraUrbanTrips))
        .replaceAll('{trips}', String(res.totalUrbanTrips))
        .replaceAll('{stateSpend}', fmtEurCents(state.stateRailBusCents, { lang }))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtEurCents(res.bestCostCents, { lang }))
        .replaceAll('{annual}', fmtEurCents(res.annualizedBestCostCents, { lang }))
        .replaceAll('{savings}', fmtEurCents(res.savingsVsNextBestCents, { lang }))
        .replaceAll('{single}', fmtEurCents(res.singleTotalCents, { lang }))
        .replaceAll('{metrobus}', fmtEurCents(res.metrobusTotalCents, { lang }))
        .replaceAll('{crtm}', fmtEurCents(res.crtmTotalCents, { lang }))
        .replaceAll('{unico}', fmtEurCents(res.abonoUnicoTotalCents, { lang }));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const winnerName = optionNameForCode(res.cheapestOptionCode, t);
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.fareProfileLabel }, { kind: 'text', value: profileLabel(state.fareProfile, t) }, { kind: 'text', value: t.csvUnitProfile }],
        [{ kind: 'text', value: t.crtmZoneLabel }, { kind: 'text', value: zoneDisplay(state.crtmZone) }, { kind: 'text', value: t.csvUnitZone }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.extraUrbanLabel }, { kind: 'validated-number', minor: BigInt(state.extraUrbanTrips), digits: 0 }, { kind: 'text', value: t.csvUnitTripsMo }],
        [{ kind: 'text', value: t.stateRailBusLabel }, { kind: 'validated-number', minor: BigInt(state.stateRailBusCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.kpiTripsLabel }, { kind: 'validated-number', minor: BigInt(res.totalUrbanTrips), digits: 0 }, { kind: 'text', value: t.csvUnitTripsMo }],
        [{ kind: 'text', value: t.optNameSingle }, { kind: 'validated-number', minor: BigInt(res.singleTotalCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{
          kind: 'text',
          value: res.metrobusExtraSingles > 0
            ? t.csvMetrobusMixedFmt.replaceAll('{packs}', String(res.metrobusPacks)).replaceAll('{singles}', String(res.metrobusExtraSingles))
            : `${res.metrobusPacks} × ${t.optNameMetrobus}`
        }, { kind: 'validated-number', minor: BigInt(res.metrobusTotalCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.optNameCrtm }, { kind: 'validated-number', minor: BigInt(res.crtmTotalCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.optNameUnico }, { kind: 'validated-number', minor: BigInt(res.abonoUnicoTotalCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowest }, { kind: 'validated-number', minor: BigInt(res.bestCostCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurMo }],
        [{ kind: 'text', value: t.kpiAnnualLabel }, { kind: 'validated-number', minor: BigInt(res.annualizedBestCostCents), digits: 2 }, { kind: 'text', value: t.csvUnitEurYr }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['weekdayDays', 'weekendDays', 'extraUrbanTrips', 'stateRailBusCents'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = esCalcMod;
}
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
