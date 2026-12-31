'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const salaryOfferMod = isNodeCjs
  ? require('./calc.js')
  : (typeof SalaryOfferCalc !== 'undefined' ? SalaryOfferCalc : null);

if (!salaryOfferMod) {
  throw new Error('SalaryOfferCalc (calc.js) must be loaded before app.js');
}

const {
  CURRENCY_OPTIONS,
  HORIZON_OPTIONS,
  MAX_ANNUAL_MONEY_MINOR,
  MAX_MONTHLY_COST_MINOR,
  FIELD_SPECS,
  OFFER_A_TO_B_PAIRS,
  PRESET_SCENARIOS,
  formatMoneyMinorDisplay,
  formatTenthsIntCanonical,
  parseIntegerStrict,
  parseTenthsIntStrict,
  parseMoneyMinorStrict,
  normalizeStateRuntime,
  isValidCrossFieldConfig,
  evaluateStrictRaw,
  projectSalaryOfferFromStrict,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash
} = salaryOfferMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const schemaFields = {
    horizonMode: { type: 'enum', options: [...HORIZON_OPTIONS], default: 'year1' },
    currencySymbol: { type: 'enum', options: [...CURRENCY_OPTIONS], default: '$', optionalInV1: true }
  };
  for (const [, stateField, kind, min, max] of FIELD_SPECS) {
    schemaFields[stateField] = {
      type: 'int',
      min,
      max,
      default: PRESET_SCENARIOS.rto[stateField],
      v2String: kind !== 'int'
    };
  }

  const stateSchema = CalculatorKit.createStrictStateSchema(schemaFields, {
    normalizeState: normalizeStateRuntime,
    crossCheck: isValidCrossFieldConfig
  });

  // Sign-after-rounding integer formatters: zero -0.00 or +$0.00 artifacts
  const fmtMoneyMinor = (minor, sym = '$', forceCents = false) => {
    const m = Math.round(Number(minor));
    const absM = Math.abs(m);
    const showCents = forceCents || (absM % 100 !== 0);
    const decimals = showCents ? 2 : 0;
    const roundedMag = showCents ? absM : Math.round(absM / 100);
    const numVal = showCents ? roundedMag / 100 : roundedMag;
    const body = numVal.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (roundedMag === 0) return `${sym}${body}`;
    return `${m < 0 ? '−' : ''}${sym}${body}`;
  };

  const fmtSignedMoneyMinor = (minor, sym = '$', forceCents = false) => {
    const m = Math.round(Number(minor));
    const absM = Math.abs(m);
    const showCents = forceCents || (absM % 100 !== 0);
    const decimals = showCents ? 2 : 0;
    const roundedMag = showCents ? absM : Math.round(absM / 100);
    const numVal = showCents ? roundedMag / 100 : roundedMag;
    const body = numVal.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (roundedMag === 0) return `${sym}${body}`;
    return `${m > 0 ? '+' : '−'}${sym}${body}`;
  };

  const fmtHundredthsToTenths = hundredths => {
    const tenthsMag = Math.round(Math.abs(Number(hundredths)) / 10);
    return (tenthsMag / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  const fmtSignedHundredthsToTenths = hundredths => {
    const h = Math.round(Number(hundredths));
    const tenthsMag = Math.round(Math.abs(h) / 10);
    const body = (tenthsMag / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (tenthsMag === 0) return body;
    return `${h > 0 ? '+' : '−'}${body}`;
  };

  const fmtTenthsAbs = tenths => {
    const mag = Math.abs(Math.round(Number(tenths)));
    return (mag / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  const fmtSignedTenths = tenths => {
    const tVal = Math.round(Number(tenths));
    const mag = Math.abs(tVal);
    const body = (mag / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (mag === 0) return body;
    return `${tVal > 0 ? '+' : '−'}${body}`;
  };

  const PRESET_BTN_MAP = [
    ['rto', 'presetRtoBtn'],
    ['equity', 'presetEquityBtn'],
    ['vacation', 'presetVacationBtn'],
    ['fourday', 'presetFourdayBtn']
  ];

  const ROW_ARIA_MAP = [
    ['baseAnnualA', 'baseAnnualB', 'rowBaseLabel'],
    ['bonusAnnualA', 'bonusAnnualB', 'rowBonusLabel'],
    ['equityAnnualA', 'equityAnnualB', 'rowEquityLabel'],
    ['benefitsAnnualA', 'benefitsAnnualB', 'rowBenefitsLabel'],
    ['signOnA', 'signOnB', 'rowSignOnLabel'],
    ['ptoDaysA', 'ptoDaysB', 'rowPtoLabel'],
    ['weeklyWorkHoursA', 'weeklyWorkHoursB', 'rowWorkHoursLabel'],
    ['weeklyCommuteHoursA', 'weeklyCommuteHoursB', 'rowCommuteHoursLabel'],
    ['monthlyWorkCostA', 'monthlyWorkCostB', 'rowMonthlyCostLabel']
  ];

  const horizonFullLabel = (mode, t) =>
    (mode === 'year1' ? t.horizonYear1 : (mode === 'avg3yr' ? t.horizonAvg3Yr : t.horizonSteady));

  let latestBreakEvenBaseMinorB = null;

  const inputConfigs = FIELD_SPECS.map(([domId, stateField, kind, min, max]) => {
    if (kind === 'money') {
      return {
        id: domId,
        field: stateField,
        parse: raw => parseMoneyMinorStrict(raw, { minMinor: min, maxMinor: max }),
        formatDisplay: minor => formatMoneyMinorDisplay(minor),
        formatFocus: minor => formatMoneyMinorDisplay(minor)
      };
    }
    if (kind === 'tenths') {
      return {
        id: domId,
        field: stateField,
        parse: raw => parseTenthsIntStrict(raw, { minTenths: min, maxTenths: max }),
        formatDisplay: tenths => formatTenthsIntCanonical(tenths),
        formatFocus: tenths => formatTenthsIntCanonical(tenths)
      };
    }
    return {
      id: domId,
      field: stateField,
      parse: raw => parseIntegerStrict(raw, { min, max }),
      formatDisplay: v => String(v),
      formatFocus: v => String(v)
    };
  });

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'salary-offer',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    inputs: inputConfigs,
    segmented: [
      {
        selector: '[data-horizon-mode]',
        datasetKey: 'horizonMode',
        field: 'horizonMode'
      }
    ],
    renderView({ state, drafts, hasDraftError, t }) {
      const matchedPreset = hasDraftError ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const curSelect = el('currencySelect');
      if (curSelect) {
        curSelect.value = state.currencySymbol;
        if (t.currencyAria) curSelect.setAttribute('aria-label', t.currencyAria);
      }

      const wdInput = el('workdaysPerWeek');
      if (wdInput && t.workdaysAria) wdInput.setAttribute('aria-label', t.workdaysAria);

      const copyAbBtn = el('copyAtoBBtn');
      if (copyAbBtn) {
        if (t.copyAtoBAria) copyAbBtn.setAttribute('aria-label', t.copyAtoBAria);
        copyAbBtn.disabled = Boolean(hasDraftError);
      }

      for (const [idA, idB, labelKey] of ROW_ARIA_MAP) {
        const nodeA = el(idA);
        const nodeB = el(idB);
        const rowTxt = t[labelKey] || labelKey;
        if (nodeA) nodeA.setAttribute('aria-label', `${t.offerAShort} — ${rowTxt}`);
        if (nodeB) nodeB.setAttribute('aria-label', `${t.offerBShort} — ${rowTxt}`);
      }

      // Build evaluation candidate preserving any active unvalidated drafts so error points to the exact DOM input
      const candidate = {
        horizonMode: state.horizonMode,
        currencySymbol: state.currencySymbol
      };
      for (const [domId, stateField] of FIELD_SPECS) {
        if (Object.hasOwn(drafts, stateField)) {
          const rawDraft = drafts[stateField];
          candidate[domId] = rawDraft === '__BAD_INPUT__' ? '' : rawDraft;
        } else {
          candidate[stateField] = state[stateField];
        }
      }

      const strict = evaluateStrictRaw(candidate);
      const res = projectSalaryOfferFromStrict(strict);

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const pill = el('statusPill');
      const solverBadge = el('solverBadge');
      const banner = el('insightBanner');
      const applyBtn = el('applyBreakEvenBtn');
      const heroOut = el('trueHourlyDeltaOut');

      if (!res.ok || !strict.ok) {
        latestBreakEvenBaseMinorB = null;
        if (applyBtn) applyBtn.disabled = true;
        if (copyAbBtn) copyAbBtn.disabled = true;

        const badInput = res.error ? el(res.error) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const kindAttr = badInput?.dataset.kind || 'money';

        let errMsg = '';
        if (res.reason === 'pto-exceeds-scheduled-days') {
          const schedMax = (Number(state.workdaysPerWeek) || 5) * 52;
          errMsg = t.invalidPtoScheduleFmt.replaceAll('{maxDays}', String(schedMax));
        } else if (res.reason === 'exceeds-168h-physical-week') {
          errMsg = t.invalidWeek168;
        } else if (kindAttr === 'money') {
          errMsg = t.invalidMoneyFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        } else if (kindAttr === 'tenths') {
          errMsg = t.invalidTenthsFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        } else {
          errMsg = t.invalidWholeFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        }

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          const errContainer = badInput.closest('.matrix-row') || badInput.closest('.basis-block') || badInput.parentElement;
          if (errContainer) errContainer.append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        heroOut.classList.remove('is-positive', 'is-negative');
        const DERIVED_OUTPUT_IDS = [
          'trueHourlyDeltaOut', 'packageDeltaInlineOut', 'barOfferAVal', 'barNominalAVal',
          'barOfferBVal', 'barNominalBVal', 'kpiNetHoursAOut', 'kpiNetHoursBOut',
          'kpiTimeDeltaOut', 'kpiPtoValueOut', 'solverBreakEvenOut', 'solverGapOut',
          'solverVerifiedOut', 'solverSignOnOut', 'traceRuleVal'
        ];
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barOfferAFill').style.width = '0%';
        el('barOfferBFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();
      const snap = strict.evalRes.snapshot;
      const traceNode = el('traceRuleVal');
      if (traceNode && snap) {
        traceNode.textContent = `${snap.ruleSetId} · ${snap.evaluationDate}`;
      }

      const sym = state.currencySymbol;
      const perHr = t.perHourSuffix;
      const perYr = t.perYearSuffix;

      heroOut.textContent = `${fmtSignedMoneyMinor(res.trueHourlyDeltaMinor, sym, true)}${perHr}`;
      heroOut.classList.toggle('is-positive', res.trueHourlyDeltaMinor > 0);
      heroOut.classList.toggle('is-negative', res.trueHourlyDeltaMinor < 0);

      el('packageDeltaInlineOut').textContent = t.pkgDeltaInlineFmt
        .replaceAll('{netDelta}', `${fmtSignedMoneyMinor(res.netPackageDeltaMinor, sym, false)}${perYr}`)
        .replaceAll('{grossDelta}', `${fmtSignedMoneyMinor(res.grossPackageDeltaMinor, sym, false)}${perYr}`);

      const maxRateMag = Math.max(Math.abs(res.trueHourlyMinorA), Math.abs(res.trueHourlyMinorB), 1);
      const widthA = res.trueHourlyMinorA > 0
        ? Math.min(100, (res.trueHourlyMinorA / maxRateMag) * 100)
        : (res.isNegativeNetA ? Math.min(100, Math.max(8, (Math.abs(res.trueHourlyMinorA) / maxRateMag) * 100)) : 0);
      const widthB = res.trueHourlyMinorB > 0
        ? Math.min(100, (res.trueHourlyMinorB / maxRateMag) * 100)
        : (res.isNegativeNetB ? Math.min(100, Math.max(8, (Math.abs(res.trueHourlyMinorB) / maxRateMag) * 100)) : 0);

      const barFillA = el('barOfferAFill');
      barFillA.style.width = `${widthA.toFixed(1)}%`;
      barFillA.classList.toggle('is-negative', res.isNegativeNetA);

      const barFillB = el('barOfferBFill');
      barFillB.style.width = `${widthB.toFixed(1)}%`;
      barFillB.classList.toggle('is-negative', res.isNegativeNetB);

      const barValA = el('barOfferAVal');
      barValA.textContent = `${fmtMoneyMinor(res.trueHourlyMinorA, sym, true)}${perHr}`;
      barValA.classList.toggle('negative-text', res.isNegativeNetA);

      const barValB = el('barOfferBVal');
      barValB.textContent = `${fmtMoneyMinor(res.trueHourlyMinorB, sym, true)}${perHr}`;
      barValB.classList.toggle('negative-text', res.isNegativeNetB);
      barValB.classList.toggle('accent-text', !res.isNegativeNetB && res.winnerCode === 2);

      el('barNominalAVal').textContent = t.nominalTagFmt.replaceAll('{rate}', fmtMoneyMinor(res.nominalHourlyMinorA, sym, true));
      el('barNominalBVal').textContent = t.nominalTagFmt.replaceAll('{rate}', fmtMoneyMinor(res.nominalHourlyMinorB, sym, true));

      // Status pill
      if (res.isPaperRaiseHourlyCut) {
        pill.dataset.status = 'warn';
        pill.textContent = t.statusTrapFmt;
      } else if (res.winnerCode === 2) {
        pill.dataset.status = 'ok';
        if (res.hasPositiveBaselineRateA && res.trueHourlyDeltaTenthsPct > 0) {
          pill.textContent = t.statusBWinsPctFmt.replaceAll('{pct}', fmtTenthsAbs(res.trueHourlyDeltaTenthsPct));
        } else {
          pill.textContent = t.statusBWinsAbsFmt.replaceAll('{delta}', fmtMoneyMinor(res.trueHourlyDeltaMinor, sym, true));
        }
      } else if (res.winnerCode === 1) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusAWinsFmt.replaceAll('{delta}', fmtMoneyMinor(Math.abs(res.trueHourlyDeltaMinor), sym, true));
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusTie;
      }

      // 4 KPI summary cells
      const kpiA = el('kpiNetHoursAOut');
      kpiA.textContent = t.kpiNetHoursFmt
        .replaceAll('{net}', fmtMoneyMinor(res.netPackageMinorA, sym, false))
        .replaceAll('{hrs}', fmtHundredthsToTenths(res.annualHoursHundredthsA));
      kpiA.classList.toggle('negative-text', res.isNegativeNetA);

      const kpiB = el('kpiNetHoursBOut');
      kpiB.textContent = t.kpiNetHoursFmt
        .replaceAll('{net}', fmtMoneyMinor(res.netPackageMinorB, sym, false))
        .replaceAll('{hrs}', fmtHundredthsToTenths(res.annualHoursHundredthsB));
      kpiB.classList.toggle('negative-text', res.isNegativeNetB);

      el('kpiTimeDeltaOut').textContent = t.kpiTimeDeltaFmt
        .replaceAll('{hrs}', fmtSignedHundredthsToTenths(res.annualExtraHoursHundredths))
        .replaceAll('{days}', fmtSignedTenths(res.extraWorkdays8hTenths));

      el('kpiPtoValueOut').textContent = t.kpiPtoValueFmt
        .replaceAll('{valA}', fmtMoneyMinor(res.ptoValueMinorA, sym, false))
        .replaceAll('{valB}', fmtMoneyMinor(res.ptoValueMinorB, sym, false));

      // Plain-language insight banner
      if (res.isPaperRaiseHourlyCut) {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insightTrapFmt
          .replaceAll('{grossDelta}', fmtMoneyMinor(res.grossPackageDeltaMinor, sym, false))
          .replaceAll('{extraH}', fmtHundredthsToTenths(Math.max(0, res.annualExtraHoursHundredths)))
          .replaceAll('{cut}', fmtMoneyMinor(Math.abs(res.trueHourlyDeltaMinor), sym, true));
      } else if (res.winnerCode === 2) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightBWinsFmt
          .replaceAll('{gain}', fmtMoneyMinor(res.trueHourlyDeltaMinor, sym, true))
          .replaceAll('{netDelta}', fmtSignedMoneyMinor(res.netPackageDeltaMinor, sym, false))
          .replaceAll('{hrsB}', fmtHundredthsToTenths(res.annualHoursHundredthsB));
      } else if (res.winnerCode === 1) {
        banner.dataset.tone = 'negative';
        banner.textContent = t.insightAWinsFmt
          .replaceAll('{gain}', fmtMoneyMinor(Math.abs(res.trueHourlyDeltaMinor), sym, true))
          .replaceAll('{netA}', fmtMoneyMinor(res.netPackageMinorA, sym, false))
          .replaceAll('{hrsA}', fmtHundredthsToTenths(res.annualHoursHundredthsA))
          .replaceAll('{hrsB}', fmtHundredthsToTenths(res.annualHoursHundredthsB));
      } else {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightTieFmt
          .replaceAll('{rate}', fmtMoneyMinor(res.trueHourlyMinorA, sym, true));
      }

      // Break-Even Offer B Base Solver Card
      el('solverBreakEvenOut').textContent = fmtMoneyMinor(res.breakEvenBaseMinorB, sym, false);
      el('solverGapOut').textContent = fmtSignedMoneyMinor(res.baseGapMinorB, sym, false);
      el('solverVerifiedOut').textContent = `${fmtMoneyMinor(res.solvedTrueHourlyMinorB, sym, true)}${perHr}`;
      el('solverSignOnOut').textContent = `${fmtMoneyMinor(res.signOnIncludedMinorA, sym, false)} / ${fmtMoneyMinor(res.signOnIncludedMinorB, sym, false)}`;

      if (res.breakEvenBaseMinorB > MAX_ANNUAL_MONEY_MINOR) {
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.solverOverMaxWarn;
      } else if (res.baseGapMinorB > 0) {
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.solverBadgeNeedFmt
          .replaceAll('{gap}', fmtMoneyMinor(res.baseGapMinorB, sym, false));
      } else if (res.baseGapMinorB < 0) {
        solverBadge.dataset.status = 'ok';
        solverBadge.textContent = t.solverBadgeAheadFmt
          .replaceAll('{buffer}', fmtMoneyMinor(Math.abs(res.baseGapMinorB), sym, false));
      } else {
        solverBadge.dataset.status = 'ok';
        solverBadge.textContent = t.solverBadgeExact;
      }

      const canApply = !hasDraftError && res.canApplyBreakEvenBase;
      latestBreakEvenBaseMinorB = canApply ? res.breakEvenBaseMinorB : null;
      if (applyBtn) {
        applyBtn.disabled = !canApply;
      }

      return { ...res, actionsAllowed: true, snapshot: snap };
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Strict Default-Deny Privacy on Share: without explicit opt-in, omit all personal offer numbers and #s= hash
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

      const sym = state.currencySymbol;
      const summary = t.summaryTemplate
        .replaceAll('{horizon}', horizonFullLabel(state.horizonMode, t))
        .replaceAll('{grossA}', fmtMoneyMinor(res.grossPackageMinorA, sym, false))
        .replaceAll('{netA}', fmtMoneyMinor(res.netPackageMinorA, sym, false))
        .replaceAll('{hrsA}', fmtHundredthsToTenths(res.annualHoursHundredthsA))
        .replaceAll('{rateA}', fmtMoneyMinor(res.trueHourlyMinorA, sym, true))
        .replaceAll('{grossB}', fmtMoneyMinor(res.grossPackageMinorB, sym, false))
        .replaceAll('{netB}', fmtMoneyMinor(res.netPackageMinorB, sym, false))
        .replaceAll('{hrsB}', fmtHundredthsToTenths(res.annualHoursHundredthsB))
        .replaceAll('{rateB}', fmtMoneyMinor(res.trueHourlyMinorB, sym, true))
        .replaceAll('{rateDelta}', fmtSignedMoneyMinor(res.trueHourlyDeltaMinor, sym, true))
        .replaceAll('{netDelta}', fmtSignedMoneyMinor(res.netPackageDeltaMinor, sym, false))
        .replaceAll('{hrsDelta}', fmtSignedHundredthsToTenths(res.annualExtraHoursHundredths))
        .replaceAll('{breakEvenBase}', fmtMoneyMinor(res.breakEvenBaseMinorB, sym, false));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const unitLabel = state.currencySymbol || 'currency';
      const txt = v => ({ kind: 'text', value: String(v) });
      const num = (minor, digits = 2) => ({ kind: 'validated-number', minor: BigInt(minor), digits });
      return [
        [txt(t.csvColMetric), txt(t.csvColOfferA), txt(t.csvColOfferB), txt(t.csvColDelta), txt(t.csvColUnit)],
        [txt(t.horizonLabel), txt(horizonFullLabel(state.horizonMode, t)), txt(horizonFullLabel(state.horizonMode, t)), txt(''), txt('horizon')],
        [txt(t.workdaysShort), num(state.workdaysPerWeek, 0), num(state.workdaysPerWeek, 0), num(0, 0), txt('days/week')],
        [txt(t.rowBaseLabel), num(state.baseAnnualAMinor, 2), num(state.baseAnnualBMinor, 2), num(state.baseAnnualBMinor - state.baseAnnualAMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowBonusLabel), num(state.bonusAnnualAMinor, 2), num(state.bonusAnnualBMinor, 2), num(state.bonusAnnualBMinor - state.bonusAnnualAMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowEquityLabel), num(state.equityAnnualAMinor, 2), num(state.equityAnnualBMinor, 2), num(state.equityAnnualBMinor - state.equityAnnualAMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowBenefitsLabel), num(state.benefitsAnnualAMinor, 2), num(state.benefitsAnnualBMinor, 2), num(state.benefitsAnnualBMinor - state.benefitsAnnualAMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowSignOnLabel), num(state.signOnAMinor, 2), num(state.signOnBMinor, 2), num(state.signOnBMinor - state.signOnAMinor, 2), txt(unitLabel)],
        [txt(t.solverSignOnLabel), num(res.signOnIncludedMinorA, 2), num(res.signOnIncludedMinorB, 2), num(res.signOnIncludedMinorB - res.signOnIncludedMinorA, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowPtoLabel), num(state.ptoDaysA, 0), num(state.ptoDaysB, 0), num(state.ptoDaysB - state.ptoDaysA, 0), txt('days/year')],
        [txt(t.kpiPtoValueLabel), num(res.ptoValueMinorA, 2), num(res.ptoValueMinorB, 2), num(res.ptoValueMinorB - res.ptoValueMinorA, 2), txt(`${unitLabel}/year`)],
        [txt(t.rowWorkHoursLabel), num(state.weeklyWorkHoursATenths, 1), num(state.weeklyWorkHoursBTenths, 1), num(state.weeklyWorkHoursBTenths - state.weeklyWorkHoursATenths, 1), txt('h/week')],
        [txt(t.rowCommuteHoursLabel), num(state.weeklyCommuteHoursATenths, 1), num(state.weeklyCommuteHoursBTenths, 1), num(state.weeklyCommuteHoursBTenths - state.weeklyCommuteHoursATenths, 1), txt('h/week')],
        [txt(t.rowMonthlyCostLabel), num(state.monthlyWorkCostAMinor, 2), num(state.monthlyWorkCostBMinor, 2), num(state.monthlyWorkCostBMinor - state.monthlyWorkCostAMinor, 2), txt(`${unitLabel}/month`)],
        [txt(t.csvGrossPackage), num(res.grossPackageMinorA, 2), num(res.grossPackageMinorB, 2), num(res.grossPackageDeltaMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.csvNetPackage), num(res.netPackageMinorA, 2), num(res.netPackageMinorB, 2), num(res.netPackageDeltaMinor, 2), txt(`${unitLabel}/year`)],
        [txt(t.csvCommittedHours), num(res.annualHoursHundredthsA, 2), num(res.annualHoursHundredthsB, 2), num(res.annualExtraHoursHundredths, 2), txt('h/year')],
        [txt(t.csvNominalHourly), num(res.nominalHourlyMinorA, 2), num(res.nominalHourlyMinorB, 2), num(res.nominalHourlyMinorB - res.nominalHourlyMinorA, 2), txt(`${unitLabel}/hour`)],
        [txt(t.heroLabel), num(res.trueHourlyMinorA, 2), num(res.trueHourlyMinorB, 2), num(res.trueHourlyDeltaMinor, 2), txt(`${unitLabel}/hour`)],
        [txt(t.solverBreakEvenLabel), txt(''), num(res.breakEvenBaseMinorB, 2), num(res.baseGapMinorB, 2), txt(`${unitLabel}/year`)]
      ];
    }
  });

  // Wire multi-field quick scenario presets via applyExternalState (replaces entire scenario cleanly)
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      const curSym = workbench.getState().currencySymbol;
      workbench.applyExternalState(
        { ...preset, currencySymbol: curSym },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  const currencySelect = el('currencySelect');
  if (currencySelect) {
    currencySelect.onchange = () => {
      const val = CURRENCY_OPTIONS.includes(currencySelect.value) ? currencySelect.value : '$';
      workbench.applyMutation({ patch: { currencySymbol: val } });
    };
  }

  // Partial helper buttons MUST use workbench.applyMutation({ patch, clearFieldDrafts }) and block when drafts exist!
  const copyAtoBBtn = el('copyAtoBBtn');
  if (copyAtoBBtn) {
    copyAtoBBtn.onclick = () => {
      if (Object.keys(workbench.getDrafts()).length > 0) return;
      const cur = workbench.getState();
      const patch = {};
      const clearFieldDrafts = [];
      for (const [srcField, dstField] of OFFER_A_TO_B_PAIRS) {
        patch[dstField] = cur[srcField];
        clearFieldDrafts.push(dstField);
      }
      workbench.applyMutation({ patch, clearFieldDrafts, syncInputDom: true });
      for (const [, dstField, dstDomId] of OFFER_A_TO_B_PAIRS) {
        const inputNode = el(dstDomId);
        if (!inputNode) continue;
        const spec = FIELD_SPECS.find(f => f[1] === dstField);
        if (!spec) continue;
        inputNode.value = spec[2] === 'money'
          ? formatMoneyMinorDisplay(patch[dstField])
          : (spec[2] === 'tenths' ? formatTenthsIntCanonical(patch[dstField]) : String(patch[dstField]));
      }
      const t = messages[workbench.getLang()];
      if (t && t.copyAtoBDone) workbench.showToast(t.copyAtoBDone, { durationMs: 2400 });
    };
  }

  const applyBreakEvenBtn = el('applyBreakEvenBtn');
  if (applyBreakEvenBtn) {
    applyBreakEvenBtn.onclick = () => {
      if (Object.keys(workbench.getDrafts()).length > 0) return;
      const targetMinor = latestBreakEvenBaseMinorB;
      if (targetMinor === null || targetMinor > MAX_ANNUAL_MONEY_MINOR) return;
      workbench.applyMutation({
        patch: { baseAnnualBMinor: targetMinor },
        clearFieldDrafts: ['baseAnnualBMinor'],
        syncInputDom: true
      });
      const bInput = el('baseAnnualB');
      if (bInput) bInput.value = formatMoneyMinorDisplay(targetMinor);
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = salaryOfferMod;
}
})();
