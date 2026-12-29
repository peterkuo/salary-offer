'use strict';

// Single-source-of-truth adapter for Salary Offer (Side-by-Side Total Compensation,
// True Effective Hourly Comparator & Exact Break-Even Offer B Base Solver).
// Zero floating-point arithmetic: 100% of calculations run in exact integer minor units (cents),
// tenths/hundredths of hours, and BigInt DAG evaluation via calculator-kit + descriptor.
const SalaryOfferCalc = (() => {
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

const CALC_META = Object.freeze({
  id: DESCRIPTOR.id,
  ruleSetId: DESCRIPTOR.ruleSets[0].id,
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  authority: DESCRIPTOR.LAW_META.authority
});

const CURRENCY_OPTIONS = Object.freeze(['$', '€', '£', '¥', 'NT$', '₩', '₹', '']);
const HORIZON_OPTIONS = Object.freeze(['year1', 'avg3yr', 'steady']);
const MAX_ANNUAL_MONEY_MINOR = 5000000000; // 50,000,000.00 in minor cents
const MAX_MONTHLY_COST_MINOR = 100000000;  // 1,000,000.00 in minor cents
const MAX_WEEKLY_TOTAL_TENTHS = 1680;      // 168.0 physical hours/week

const PRESET_SCENARIOS = Object.freeze({
  rto: Object.freeze({
    horizonMode: 'year1',
    workdaysPerWeek: 5,
    baseAnnualAMinor: 9500000,
    bonusAnnualAMinor: 950000,
    equityAnnualAMinor: 1200000,
    benefitsAnnualAMinor: 650000,
    signOnAMinor: 0,
    ptoDaysA: 28,
    weeklyWorkHoursATenths: 400,
    weeklyCommuteHoursATenths: 20,
    monthlyWorkCostAMinor: 12000,
    baseAnnualBMinor: 10800000,
    bonusAnnualBMinor: 1500000,
    equityAnnualBMinor: 1800000,
    benefitsAnnualBMinor: 400000,
    signOnBMinor: 1200000,
    ptoDaysB: 18,
    weeklyWorkHoursBTenths: 460,
    weeklyCommuteHoursBTenths: 85,
    monthlyWorkCostBMinor: 55000
  }),
  equity: Object.freeze({
    horizonMode: 'year1',
    workdaysPerWeek: 5,
    baseAnnualAMinor: 13000000,
    bonusAnnualAMinor: 1950000,
    equityAnnualAMinor: 1000000,
    benefitsAnnualAMinor: 850000,
    signOnAMinor: 0,
    ptoDaysA: 25,
    weeklyWorkHoursATenths: 400,
    weeklyCommuteHoursATenths: 30,
    monthlyWorkCostAMinor: 18000,
    baseAnnualBMinor: 11800000,
    bonusAnnualBMinor: 1000000,
    equityAnnualBMinor: 3200000,
    benefitsAnnualBMinor: 500000,
    signOnBMinor: 3800000,
    ptoDaysB: 20,
    weeklyWorkHoursBTenths: 450,
    weeklyCommuteHoursBTenths: 50,
    monthlyWorkCostBMinor: 30000
  }),
  vacation: Object.freeze({
    horizonMode: 'steady',
    workdaysPerWeek: 5,
    baseAnnualAMinor: 10000000,
    bonusAnnualAMinor: 1000000,
    equityAnnualAMinor: 0,
    benefitsAnnualAMinor: 500000,
    signOnAMinor: 0,
    ptoDaysA: 15,
    weeklyWorkHoursATenths: 400,
    weeklyCommuteHoursATenths: 75,
    monthlyWorkCostAMinor: 40000,
    baseAnnualBMinor: 10000000,
    bonusAnnualBMinor: 1000000,
    equityAnnualBMinor: 0,
    benefitsAnnualBMinor: 500000,
    signOnBMinor: 0,
    ptoDaysB: 30,
    weeklyWorkHoursBTenths: 400,
    weeklyCommuteHoursBTenths: 0,
    monthlyWorkCostBMinor: 6000
  }),
  fourday: Object.freeze({
    horizonMode: 'steady',
    workdaysPerWeek: 5,
    baseAnnualAMinor: 12000000,
    bonusAnnualAMinor: 1200000,
    equityAnnualAMinor: 0,
    benefitsAnnualAMinor: 600000,
    signOnAMinor: 0,
    ptoDaysA: 18,
    weeklyWorkHoursATenths: 500,
    weeklyCommuteHoursATenths: 60,
    monthlyWorkCostAMinor: 42000,
    baseAnnualBMinor: 10200000,
    bonusAnnualBMinor: 800000,
    equityAnnualBMinor: 0,
    benefitsAnnualBMinor: 600000,
    signOnBMinor: 0,
    ptoDaysB: 24,
    weeklyWorkHoursBTenths: 320,
    weeklyCommuteHoursBTenths: 15,
    monthlyWorkCostBMinor: 11000
  })
});

// Normalize Full-width (０-９), Eastern Arabic-Indic (٠-٩), Extended Arabic-Indic (۰-۹),
// and localized decimal marks (٫ U+066B, ．, ，) while leaving thousands separator ٬ U+066C untouched so it is rejected.
function normalizeLocaleNumericText(str) {
  return str
    .replace(/[０-９]/g, c => String(c.charCodeAt(0) - 0xFF10))
    .replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, c => String(c.charCodeAt(0) - 0x06F0))
    .replace(/[\u066B．]/g, '.')
    .replace(/，/g, ',');
}

function formatMoneyMinorDisplay(minorInt) {
  const m = BigInt(minorInt);
  const neg = m < 0n ? '-' : '';
  const abs = m < 0n ? -m : m;
  const whole = abs / 100n;
  const rem = abs % 100n;
  if (rem === 0n) return `${neg}${whole.toString()}`;
  return `${neg}${whole.toString()}.${rem.toString().padStart(2, '0')}`;
}

function formatMoneyMinorCanonical(minorInt) {
  const m = BigInt(minorInt);
  const neg = m < 0n ? '-' : '';
  const abs = m < 0n ? -m : m;
  const whole = abs / 100n;
  const rem = abs % 100n;
  if (rem === 0n) return `${neg}${whole.toString()}`;
  const frac = rem.toString().padStart(2, '0').replace(/0$/, '');
  return `${neg}${whole.toString()}.${frac}`;
}

function formatTenthsIntCanonical(tenthsInt) {
  const t = BigInt(tenthsInt);
  const neg = t < 0n ? '-' : '';
  const abs = t < 0n ? -t : t;
  const whole = abs / 10n;
  const rem = abs % 10n;
  if (rem === 0n) return `${neg}${whole.toString()}`;
  return `${neg}${whole.toString()}.${rem.toString()}`;
}

function parseIntegerStrict(raw, { min = 0, max = 120 } = {}) {
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < min || raw > max) return { ok: false, value: null };
    return { ok: true, value: raw };
  }
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = normalizeLocaleNumericText(raw.trim());
  if (!/^[0-9]+$/.test(s) || s.length > 16) return { ok: false, value: null };
  const big = BigInt(s);
  if (big < BigInt(min) || big > BigInt(max)) return { ok: false, value: null };
  return { ok: true, value: CK.toSafeIntegerOrThrow(big) };
}

function parseTenthsIntStrict(raw, { minTenths = 0, maxTenths = 1120 } = {}) {
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = normalizeLocaleNumericText(raw.trim());
  const m = /^([0-9]+)(?:[.,]([0-9]))?$/.exec(s);
  if (!m || m[1].length > 12) return { ok: false, value: null };
  const tenthsBig = BigInt(m[1]) * 10n + BigInt(m[2] || '0');
  if (tenthsBig < BigInt(minTenths) || tenthsBig > BigInt(maxTenths)) {
    return { ok: false, value: null };
  }
  return { ok: true, value: CK.toSafeIntegerOrThrow(tenthsBig) };
}

function parseMoneyMinorStrict(raw, { minMinor = 0, maxMinor = MAX_ANNUAL_MONEY_MINOR } = {}) {
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = normalizeLocaleNumericText(raw.trim());
  const m = /^([0-9]+)(?:[.,]([0-9]{1,2}))?$/.exec(s);
  if (!m || m[1].length > 14) return { ok: false, value: null };
  const fracStr = (m[2] || '').padEnd(2, '0');
  const minorBig = BigInt(m[1]) * 100n + BigInt(fracStr);
  if (minorBig < BigInt(minMinor) || minorBig > BigInt(maxMinor)) {
    return { ok: false, value: null };
  }
  return { ok: true, value: CK.toSafeIntegerOrThrow(minorBig) };
}

// [domId / descriptorInputId, runtimeStateField, kind, minScaled, maxScaled]
const FIELD_SPECS = Object.freeze([
  ['workdaysPerWeek', 'workdaysPerWeek', 'int', 1, 7],
  ['baseAnnualA', 'baseAnnualAMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['bonusAnnualA', 'bonusAnnualAMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['equityAnnualA', 'equityAnnualAMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['benefitsAnnualA', 'benefitsAnnualAMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['signOnA', 'signOnAMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['ptoDaysA', 'ptoDaysA', 'int', 0, 120],
  ['weeklyWorkHoursA', 'weeklyWorkHoursATenths', 'tenths', 10, 1120],
  ['weeklyCommuteHoursA', 'weeklyCommuteHoursATenths', 'tenths', 0, 560],
  ['monthlyWorkCostA', 'monthlyWorkCostAMinor', 'money', 0, MAX_MONTHLY_COST_MINOR],
  ['baseAnnualB', 'baseAnnualBMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['bonusAnnualB', 'bonusAnnualBMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['equityAnnualB', 'equityAnnualBMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['benefitsAnnualB', 'benefitsAnnualBMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['signOnB', 'signOnBMinor', 'money', 0, MAX_ANNUAL_MONEY_MINOR],
  ['ptoDaysB', 'ptoDaysB', 'int', 0, 120],
  ['weeklyWorkHoursB', 'weeklyWorkHoursBTenths', 'tenths', 10, 1120],
  ['weeklyCommuteHoursB', 'weeklyCommuteHoursBTenths', 'tenths', 0, 560],
  ['monthlyWorkCostB', 'monthlyWorkCostBMinor', 'money', 0, MAX_MONTHLY_COST_MINOR]
]);

const OFFER_A_TO_B_PAIRS = Object.freeze([
  ['baseAnnualAMinor', 'baseAnnualBMinor', 'baseAnnualB'],
  ['bonusAnnualAMinor', 'bonusAnnualBMinor', 'bonusAnnualB'],
  ['equityAnnualAMinor', 'equityAnnualBMinor', 'equityAnnualB'],
  ['benefitsAnnualAMinor', 'benefitsAnnualBMinor', 'benefitsAnnualB'],
  ['signOnAMinor', 'signOnBMinor', 'signOnB'],
  ['ptoDaysA', 'ptoDaysB', 'ptoDaysB'],
  ['weeklyWorkHoursATenths', 'weeklyWorkHoursBTenths', 'weeklyWorkHoursB'],
  ['weeklyCommuteHoursATenths', 'weeklyCommuteHoursBTenths', 'weeklyCommuteHoursB'],
  ['monthlyWorkCostAMinor', 'monthlyWorkCostBMinor', 'monthlyWorkCostB']
]);

function normalizeStateRuntime(raw = {}) {
  const def = PRESET_SCENARIOS.rto;
  const pickInt = (v, d) => (typeof v === 'number' && Number.isSafeInteger(v) ? v : d);
  const horizonMode = HORIZON_OPTIONS.includes(raw.horizonMode) ? raw.horizonMode : def.horizonMode;
  const currencySymbol = CURRENCY_OPTIONS.includes(raw.currencySymbol) ? raw.currencySymbol : '$';

  const out = { horizonMode, currencySymbol };
  for (const [domId, stateField, kind, min, max] of FIELD_SPECS) {
    if (typeof raw[stateField] === 'number' && Number.isSafeInteger(raw[stateField])) {
      out[stateField] = raw[stateField];
    } else if (typeof raw[domId] === 'string') {
      const p = kind === 'money'
        ? parseMoneyMinorStrict(raw[domId], { minMinor: min, maxMinor: max })
        : (kind === 'tenths'
            ? parseTenthsIntStrict(raw[domId], { minTenths: min, maxTenths: max })
            : parseIntegerStrict(raw[domId], { min, max }));
      out[stateField] = p.ok ? p.value : def[stateField];
    } else {
      out[stateField] = pickInt(raw[domId], def[stateField]);
    }
  }
  return out;
}

function validateRawCandidate(raw = {}) {
  const def = PRESET_SCENARIOS.rto;
  const horizonMode = raw.horizonMode === undefined ? def.horizonMode : String(raw.horizonMode);
  if (!HORIZON_OPTIONS.includes(horizonMode)) {
    return { ok: false, error: 'horizonMode', reason: 'invalid-enum', rawValue: raw.horizonMode, parsed: null };
  }
  const currencySymbol = raw.currencySymbol === undefined ? '$' : String(raw.currencySymbol);
  if (!CURRENCY_OPTIONS.includes(currencySymbol)) {
    return { ok: false, error: 'currencySymbol', reason: 'invalid-currency', rawValue: raw.currencySymbol, parsed: null };
  }

  const parsed = { horizonMode, currencySymbol };

  for (const [domId, stateField, kind, min, max] of FIELD_SPECS) {
    const hasDomRaw = Object.hasOwn(raw, domId) && raw[domId] !== undefined;
    const hasStateRaw = Object.hasOwn(raw, stateField) && raw[stateField] !== undefined;

    if (kind === 'int') {
      const srcVal = hasDomRaw ? raw[domId] : def[stateField];
      const pi = parseIntegerStrict(srcVal, { min, max });
      if (!pi.ok) {
        return { ok: false, error: domId, reason: 'field-range-or-format', rawValue: srcVal, parsed: null };
      }
      parsed[stateField] = pi.value;
      continue;
    }

    if (hasDomRaw) {
      const srcVal = raw[domId];
      const p = kind === 'money'
        ? parseMoneyMinorStrict(srcVal, { minMinor: min, maxMinor: max })
        : parseTenthsIntStrict(srcVal, { minTenths: min, maxTenths: max });
      if (!p.ok) {
        return { ok: false, error: domId, reason: 'field-range-or-format', rawValue: srcVal, parsed: null };
      }
      parsed[stateField] = p.value;
    } else if (hasStateRaw) {
      const pi = parseIntegerStrict(raw[stateField], { min, max });
      if (!pi.ok) {
        return { ok: false, error: domId, reason: 'field-range-or-format', rawValue: raw[stateField], parsed: null };
      }
      parsed[stateField] = pi.value;
    } else {
      parsed[stateField] = def[stateField];
    }
  }

  const scheduledDays = parsed.workdaysPerWeek * 52;
  if (parsed.ptoDaysA >= scheduledDays) {
    return {
      ok: false,
      error: 'ptoDaysA',
      reason: 'pto-exceeds-scheduled-days',
      rawValue: raw.ptoDaysA,
      parsed: null
    };
  }
  if (parsed.ptoDaysB >= scheduledDays) {
    return {
      ok: false,
      error: 'ptoDaysB',
      reason: 'pto-exceeds-scheduled-days',
      rawValue: raw.ptoDaysB,
      parsed: null
    };
  }

  if (parsed.weeklyWorkHoursATenths + parsed.weeklyCommuteHoursATenths > MAX_WEEKLY_TOTAL_TENTHS) {
    return {
      ok: false,
      error: 'weeklyCommuteHoursA',
      reason: 'exceeds-168h-physical-week',
      rawValue: raw.weeklyCommuteHoursA,
      parsed: null
    };
  }
  if (parsed.weeklyWorkHoursBTenths + parsed.weeklyCommuteHoursBTenths > MAX_WEEKLY_TOTAL_TENTHS) {
    return {
      ok: false,
      error: 'weeklyCommuteHoursB',
      reason: 'exceeds-168h-physical-week',
      rawValue: raw.weeklyCommuteHoursB,
      parsed: null
    };
  }

  return { ok: true, error: null, reason: null, rawValue: null, parsed };
}

function isValidCrossFieldConfig(raw = {}) {
  return validateRawCandidate(raw).ok;
}

function evaluateStrictRaw(raw = {}, options = {}) {
  const check = validateRawCandidate(raw);
  if (!check.ok) {
    return {
      ok: false,
      error: check.error,
      reason: check.reason,
      rawValue: check.rawValue,
      config: raw
    };
  }
  const c = check.parsed;
  const now = options.now instanceof Date ? options.now : new Date();
  const evalRes = kitEngine.evaluate({
    horizonMode: c.horizonMode,
    workdaysPerWeek: String(c.workdaysPerWeek),
    baseAnnualA: formatMoneyMinorCanonical(c.baseAnnualAMinor),
    bonusAnnualA: formatMoneyMinorCanonical(c.bonusAnnualAMinor),
    equityAnnualA: formatMoneyMinorCanonical(c.equityAnnualAMinor),
    benefitsAnnualA: formatMoneyMinorCanonical(c.benefitsAnnualAMinor),
    signOnA: formatMoneyMinorCanonical(c.signOnAMinor),
    ptoDaysA: String(c.ptoDaysA),
    weeklyWorkHoursA: formatTenthsIntCanonical(c.weeklyWorkHoursATenths),
    weeklyCommuteHoursA: formatTenthsIntCanonical(c.weeklyCommuteHoursATenths),
    monthlyWorkCostA: formatMoneyMinorCanonical(c.monthlyWorkCostAMinor),
    baseAnnualB: formatMoneyMinorCanonical(c.baseAnnualBMinor),
    bonusAnnualB: formatMoneyMinorCanonical(c.bonusAnnualBMinor),
    equityAnnualB: formatMoneyMinorCanonical(c.equityAnnualBMinor),
    benefitsAnnualB: formatMoneyMinorCanonical(c.benefitsAnnualBMinor),
    signOnB: formatMoneyMinorCanonical(c.signOnBMinor),
    ptoDaysB: String(c.ptoDaysB),
    weeklyWorkHoursB: formatTenthsIntCanonical(c.weeklyWorkHoursBTenths),
    weeklyCommuteHoursB: formatTenthsIntCanonical(c.weeklyCommuteHoursBTenths),
    monthlyWorkCostB: formatMoneyMinorCanonical(c.monthlyWorkCostBMinor)
  }, {
    evaluationDate: options.evaluationDate ?? DESCRIPTOR.LAW_META.effectiveFrom,
    now
  });

  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      error: evalRes.errorField || 'ptoDaysB',
      reason: evalRes.reason || 'engine-retracted',
      rawValue: null,
      config: c,
      evalRes
    };
  }

  return { ok: true, error: null, reason: null, config: c, evalRes };
}

function projectSalaryOfferFromStrict(strict) {
  if (!strict.ok) {
    return {
      ok: false,
      error: strict.error,
      reason: strict.reason,
      rawValue: strict.rawValue,
      config: strict.config
    };
  }

  const o = strict.evalRes.snapshot.outputs;
  const toNum = v => CK.toSafeIntegerOrThrow(v);
  const c = strict.config;

  const breakEvenBaseMinorB = toNum(o.breakEvenBaseMinorB);

  return {
    ok: true,
    error: null,
    reason: null,
    config: c,
    scheduledDaysYear: toNum(o.scheduledDaysYear),
    activeWorkdaysA: toNum(o.activeWorkdaysA),
    activeWorkdaysB: toNum(o.activeWorkdaysB),
    weeklyTotalHoursTenthsA: toNum(o.weeklyTotalHoursTenthsA),
    weeklyTotalHoursTenthsB: toNum(o.weeklyTotalHoursTenthsB),
    signOnIncludedMinorA: toNum(o.signOnIncludedMinorA),
    signOnIncludedMinorB: toNum(o.signOnIncludedMinorB),
    grossPackageMinorA: toNum(o.grossPackageMinorA),
    grossPackageMinorB: toNum(o.grossPackageMinorB),
    annualWorkCostMinorA: toNum(o.annualWorkCostMinorA),
    annualWorkCostMinorB: toNum(o.annualWorkCostMinorB),
    netPackageMinorA: toNum(o.netPackageMinorA),
    netPackageMinorB: toNum(o.netPackageMinorB),
    isNegativeNetA: Boolean(o.isNegativeNetA),
    isNegativeNetB: Boolean(o.isNegativeNetB),
    annualWorkHoursHundredthsA: toNum(o.annualWorkHoursHundredthsA),
    annualWorkHoursHundredthsB: toNum(o.annualWorkHoursHundredthsB),
    annualCommuteHoursHundredthsA: toNum(o.annualCommuteHoursHundredthsA),
    annualCommuteHoursHundredthsB: toNum(o.annualCommuteHoursHundredthsB),
    annualHoursHundredthsA: toNum(o.annualHoursHundredthsA),
    annualHoursHundredthsB: toNum(o.annualHoursHundredthsB),
    nominalHourlyMinorA: toNum(o.nominalHourlyMinorA),
    nominalHourlyMinorB: toNum(o.nominalHourlyMinorB),
    trueHourlyMinorA: toNum(o.trueHourlyMinorA),
    trueHourlyMinorB: toNum(o.trueHourlyMinorB),
    ptoValueMinorA: toNum(o.ptoValueMinorA),
    ptoValueMinorB: toNum(o.ptoValueMinorB),
    grossPackageDeltaMinor: toNum(o.grossPackageDeltaMinor),
    netPackageDeltaMinor: toNum(o.netPackageDeltaMinor),
    trueHourlyDeltaMinor: toNum(o.trueHourlyDeltaMinor),
    hasPositiveBaselineRateA: Boolean(o.hasPositiveBaselineRateA),
    trueHourlyDeltaTenthsPct: toNum(o.trueHourlyDeltaTenthsPct),
    annualExtraHoursHundredths: toNum(o.annualExtraHoursHundredths),
    extraWorkdays8hTenths: toNum(o.extraWorkdays8hTenths),
    winnerCode: toNum(o.winnerCode),
    isPaperRaiseHourlyCut: Boolean(o.isPaperRaiseHourlyCut),
    breakEvenBaseMinorB,
    baseGapMinorB: toNum(o.baseGapMinorB),
    solvedTrueHourlyMinorB: toNum(o.solvedTrueHourlyMinorB),
    canApplyBreakEvenBase: breakEvenBaseMinorB <= MAX_ANNUAL_MONEY_MINOR && breakEvenBaseMinorB !== c.baseAnnualBMinor
  };
}

function calculateSalaryOffer(raw = {}, options = {}) {
  return projectSalaryOfferFromStrict(evaluateStrictRaw(raw, options));
}

function detectMatchingPreset(st) {
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    const same = Object.keys(p).every(k => st[k] === p[k]);
    if (same) return key;
  }
  return null;
}

// Compact, strictly validated URL hash codec (emitted ONLY when #shareIncludeScenarioBtn opt-in is active).
function encodeScenarioHash(st) {
  const parts = [
    st.horizonMode,
    String(st.workdaysPerWeek),
    formatMoneyMinorCanonical(st.baseAnnualAMinor),
    formatMoneyMinorCanonical(st.bonusAnnualAMinor),
    formatMoneyMinorCanonical(st.equityAnnualAMinor),
    formatMoneyMinorCanonical(st.benefitsAnnualAMinor),
    formatMoneyMinorCanonical(st.signOnAMinor),
    String(st.ptoDaysA),
    formatTenthsIntCanonical(st.weeklyWorkHoursATenths),
    formatTenthsIntCanonical(st.weeklyCommuteHoursATenths),
    formatMoneyMinorCanonical(st.monthlyWorkCostAMinor),
    formatMoneyMinorCanonical(st.baseAnnualBMinor),
    formatMoneyMinorCanonical(st.bonusAnnualBMinor),
    formatMoneyMinorCanonical(st.equityAnnualBMinor),
    formatMoneyMinorCanonical(st.benefitsAnnualBMinor),
    formatMoneyMinorCanonical(st.signOnBMinor),
    String(st.ptoDaysB),
    formatTenthsIntCanonical(st.weeklyWorkHoursBTenths),
    formatTenthsIntCanonical(st.weeklyCommuteHoursBTenths),
    formatMoneyMinorCanonical(st.monthlyWorkCostBMinor),
    st.currencySymbol || ''
  ];
  return '#s=' + encodeURIComponent(parts.join('|'));
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || !hashStr.startsWith('#s=')) return null;
  let decoded = '';
  try {
    decoded = decodeURIComponent(hashStr.slice(3));
  } catch {
    return null;
  }
  const parts = decoded.split('|');
  if (parts.length !== 20 && parts.length !== 21) return null;

  const candidate = {
    horizonMode: parts[0],
    workdaysPerWeek: parts[1],
    baseAnnualA: parts[2],
    bonusAnnualA: parts[3],
    equityAnnualA: parts[4],
    benefitsAnnualA: parts[5],
    signOnA: parts[6],
    ptoDaysA: parts[7],
    weeklyWorkHoursA: parts[8],
    weeklyCommuteHoursA: parts[9],
    monthlyWorkCostA: parts[10],
    baseAnnualB: parts[11],
    bonusAnnualB: parts[12],
    equityAnnualB: parts[13],
    benefitsAnnualB: parts[14],
    signOnB: parts[15],
    ptoDaysB: parts[16],
    weeklyWorkHoursB: parts[17],
    weeklyCommuteHoursB: parts[18],
    monthlyWorkCostB: parts[19],
    currencySymbol: parts.length === 21 ? parts[20] : '$'
  };

  const checked = validateRawCandidate(candidate);
  if (!checked.ok || !isValidCrossFieldConfig(checked.parsed)) return null;
  return normalizeStateRuntime(checked.parsed);
}

return Object.freeze({
  CALC_META,
  CURRENCY_OPTIONS,
  HORIZON_OPTIONS,
  MAX_ANNUAL_MONEY_MINOR,
  MAX_MONTHLY_COST_MINOR,
  MAX_WEEKLY_TOTAL_TENTHS,
  FIELD_SPECS,
  OFFER_A_TO_B_PAIRS,
  PRESET_SCENARIOS,
  normalizeLocaleNumericText,
  formatMoneyMinorDisplay,
  formatMoneyMinorCanonical,
  formatTenthsIntCanonical,
  parseIntegerStrict,
  parseTenthsIntStrict,
  parseMoneyMinorStrict,
  normalizeStateRuntime,
  isValidCrossFieldConfig,
  evaluateStrictRaw,
  projectSalaryOfferFromStrict,
  calculateSalaryOffer,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash
});
})();

if (typeof module !== 'undefined') {
  module.exports = SalaryOfferCalc;
}
