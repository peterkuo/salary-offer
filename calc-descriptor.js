'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "salary-offer",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GLOBAL",
    "jurisdiction": "Global-Universal",
    "taxYear": "2026",
    "effectiveFrom": "2000-01-01",
    "effectiveTo": "2099-12-31",
    "reviewDue": "2099-12-31",
    "authority": "Universal Total Compensation, Time-Commitment & Break-Even Hourly Accounting Identity",
    "officialUrl": "https://www.ilo.org/topics/wages",
    "checkedAt": "2026-12-30",
    "timeZone": "UTC",
    "sources": [
      "Annual Net Package = Base + Bonus + Equity Vesting + Cash-Equivalent Benefits + Horizon-Adjusted Sign-On - 12 * Monthly Work Costs",
      "True Effective Hourly Rate = Annual Net Package / ((Weekly Work Hours + Weekly Commute Hours) * (52 * Workdays/Week - Paid PTO Days) / Workdays/Week)",
      "Exact closed-form discrete inverse solver for minimum non-negative Offer B base salary matching Offer A's HALF_UP rounded true hourly rate"
    ],
    "exclusions": [
      "Country-specific progressive income tax brackets, social insurance ceilings, and equity capital-gains statutes (enter post-tax or identical-tax-footing values)"
    ],
    "assumptions": [
      "All monetary amounts use exact 1/100 minor units (cents); annual committed hours use exact 1/100-hour units (exact integer division for 5-day weeks) with HALF_UP cent rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "global-salary-offer-v1",
      "from": "2000-01-01",
      "toExclusive": "2100-01-01",
      "paramsRef": "globalV1"
    }
  ],
  "format": {
    "currency": "XXX",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "horizonMode",
      "type": "enum",
      "options": [
        "year1",
        "avg3yr",
        "steady"
      ],
      "default": "year1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "workdaysPerWeek",
      "type": "integer",
      "min": "1",
      "max": "7",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "baseAnnualA",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "95000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "bonusAnnualA",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "9500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "equityAnnualA",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "12000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "benefitsAnnualA",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "6500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "signOnA",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ptoDaysA",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "28",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeklyWorkHoursA",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "1120",
      "default": "40",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeklyCommuteHoursA",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "560",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyWorkCostA",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "120",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "baseAnnualB",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "108000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "bonusAnnualB",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "15000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "equityAnnualB",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "18000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "benefitsAnnualB",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "4000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "signOnB",
      "type": "money",
      "min": "0",
      "max": "5000000000",
      "default": "12000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "ptoDaysB",
      "type": "integer",
      "min": "0",
      "max": "120",
      "default": "18",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeklyWorkHoursB",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "1120",
      "default": "46",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeklyCommuteHoursB",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "560",
      "default": "8.5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyWorkCostB",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "550",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "higher-pay-vs-rto",
      "kind": "synthetic",
      "values": {
        "horizonMode": "year1",
        "workdaysPerWeek": "5",
        "baseAnnualA": "95000",
        "bonusAnnualA": "9500",
        "equityAnnualA": "12000",
        "benefitsAnnualA": "6500",
        "signOnA": "0",
        "ptoDaysA": "28",
        "weeklyWorkHoursA": "40",
        "weeklyCommuteHoursA": "2",
        "monthlyWorkCostA": "120",
        "baseAnnualB": "108000",
        "bonusAnnualB": "15000",
        "equityAnnualB": "18000",
        "benefitsAnnualB": "4000",
        "signOnB": "12000",
        "ptoDaysB": "18",
        "weeklyWorkHoursB": "46",
        "weeklyCommuteHoursB": "8.5",
        "monthlyWorkCostB": "550"
      }
    },
    {
      "id": "startup-signon-cliff",
      "kind": "synthetic",
      "values": {
        "horizonMode": "year1",
        "workdaysPerWeek": "5",
        "baseAnnualA": "130000",
        "bonusAnnualA": "19500",
        "equityAnnualA": "10000",
        "benefitsAnnualA": "8500",
        "signOnA": "0",
        "ptoDaysA": "25",
        "weeklyWorkHoursA": "40",
        "weeklyCommuteHoursA": "3",
        "monthlyWorkCostA": "180",
        "baseAnnualB": "118000",
        "bonusAnnualB": "10000",
        "equityAnnualB": "32000",
        "benefitsAnnualB": "5000",
        "signOnB": "38000",
        "ptoDaysB": "20",
        "weeklyWorkHoursB": "45",
        "weeklyCommuteHoursB": "5",
        "monthlyWorkCostB": "300"
      }
    },
    {
      "id": "same-pay-more-pto",
      "kind": "synthetic",
      "values": {
        "horizonMode": "steady",
        "workdaysPerWeek": "5",
        "baseAnnualA": "100000",
        "bonusAnnualA": "10000",
        "equityAnnualA": "0",
        "benefitsAnnualA": "5000",
        "signOnA": "0",
        "ptoDaysA": "15",
        "weeklyWorkHoursA": "40",
        "weeklyCommuteHoursA": "7.5",
        "monthlyWorkCostA": "400",
        "baseAnnualB": "100000",
        "bonusAnnualB": "10000",
        "equityAnnualB": "0",
        "benefitsAnnualB": "5000",
        "signOnB": "0",
        "ptoDaysB": "30",
        "weeklyWorkHoursB": "40",
        "weeklyCommuteHoursB": "0",
        "monthlyWorkCostB": "60"
      }
    },
    {
      "id": "four-day-vs-burnout",
      "kind": "synthetic",
      "values": {
        "horizonMode": "steady",
        "workdaysPerWeek": "5",
        "baseAnnualA": "120000",
        "bonusAnnualA": "12000",
        "equityAnnualA": "0",
        "benefitsAnnualA": "6000",
        "signOnA": "0",
        "ptoDaysA": "18",
        "weeklyWorkHoursA": "50",
        "weeklyCommuteHoursA": "6",
        "monthlyWorkCostA": "420",
        "baseAnnualB": "102000",
        "bonusAnnualB": "8000",
        "equityAnnualB": "0",
        "benefitsAnnualB": "6000",
        "signOnB": "0",
        "ptoDaysB": "24",
        "weeklyWorkHoursB": "32",
        "weeklyCommuteHoursB": "1.5",
        "monthlyWorkCostB": "110"
      }
    }
  ],
  "params": {
    "globalV1": {
      "maxAnnualMoneyMinor": "5000000000",
      "maxMonthlyCostMinor": "100000000",
      "maxPtoDays": "120",
      "maxWorkHoursTenths": "1120",
      "maxCommuteHoursTenths": "560",
      "maxWeeklyTotalTenths": "1680",
      "maxWorkdaysPerWeek": "7",
      "maxActiveWorkdays": "364"
    }
  },
  "nodes": [
    {
      "id": "isYear1",
      "op": "logic.eq",
      "args": [
        "$in.horizonMode",
        {
          "literal": "year1"
        }
      ]
    },
    {
      "id": "isAvg3Yr",
      "op": "logic.eq",
      "args": [
        "$in.horizonMode",
        {
          "literal": "avg3yr"
        }
      ]
    },
    {
      "id": "checkedWorkdaysPerWeek",
      "op": "round.clamp",
      "args": [
        "$in.workdaysPerWeek"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxWorkdaysPerWeek",
      "errorField": "workdaysPerWeek"
    },
    {
      "id": "scheduledDaysYear",
      "op": "math.mul",
      "args": [
        "$n.checkedWorkdaysPerWeek",
        {
          "int": "52"
        }
      ]
    },
    {
      "id": "checkedBaseA",
      "op": "round.clamp",
      "args": [
        "$in.baseAnnualA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "baseAnnualA"
    },
    {
      "id": "checkedBonusA",
      "op": "round.clamp",
      "args": [
        "$in.bonusAnnualA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "bonusAnnualA"
    },
    {
      "id": "checkedEquityA",
      "op": "round.clamp",
      "args": [
        "$in.equityAnnualA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "equityAnnualA"
    },
    {
      "id": "checkedBenefitsA",
      "op": "round.clamp",
      "args": [
        "$in.benefitsAnnualA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "benefitsAnnualA"
    },
    {
      "id": "checkedSignOnA",
      "op": "round.clamp",
      "args": [
        "$in.signOnA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "signOnA"
    },
    {
      "id": "checkedPtoDaysA",
      "op": "round.clamp",
      "args": [
        "$in.ptoDaysA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPtoDays",
      "errorField": "ptoDaysA"
    },
    {
      "id": "checkedWorkHoursTenthsA",
      "op": "round.clamp",
      "args": [
        "$in.weeklyWorkHoursA"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxWorkHoursTenths",
      "errorField": "weeklyWorkHoursA"
    },
    {
      "id": "checkedCommuteHoursTenthsA",
      "op": "round.clamp",
      "args": [
        "$in.weeklyCommuteHoursA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteHoursTenths",
      "errorField": "weeklyCommuteHoursA"
    },
    {
      "id": "checkedMonthlyCostA",
      "op": "round.clamp",
      "args": [
        "$in.monthlyWorkCostA"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyCostMinor",
      "errorField": "monthlyWorkCostA"
    },
    {
      "id": "checkedBaseB",
      "op": "round.clamp",
      "args": [
        "$in.baseAnnualB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "baseAnnualB"
    },
    {
      "id": "checkedBonusB",
      "op": "round.clamp",
      "args": [
        "$in.bonusAnnualB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "bonusAnnualB"
    },
    {
      "id": "checkedEquityB",
      "op": "round.clamp",
      "args": [
        "$in.equityAnnualB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "equityAnnualB"
    },
    {
      "id": "checkedBenefitsB",
      "op": "round.clamp",
      "args": [
        "$in.benefitsAnnualB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "benefitsAnnualB"
    },
    {
      "id": "checkedSignOnB",
      "op": "round.clamp",
      "args": [
        "$in.signOnB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualMoneyMinor",
      "errorField": "signOnB"
    },
    {
      "id": "checkedPtoDaysB",
      "op": "round.clamp",
      "args": [
        "$in.ptoDaysB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPtoDays",
      "errorField": "ptoDaysB"
    },
    {
      "id": "checkedWorkHoursTenthsB",
      "op": "round.clamp",
      "args": [
        "$in.weeklyWorkHoursB"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxWorkHoursTenths",
      "errorField": "weeklyWorkHoursB"
    },
    {
      "id": "checkedCommuteHoursTenthsB",
      "op": "round.clamp",
      "args": [
        "$in.weeklyCommuteHoursB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteHoursTenths",
      "errorField": "weeklyCommuteHoursB"
    },
    {
      "id": "checkedMonthlyCostB",
      "op": "round.clamp",
      "args": [
        "$in.monthlyWorkCostB"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyCostMinor",
      "errorField": "monthlyWorkCostB"
    },
    {
      "id": "rawActiveWorkdaysA",
      "op": "math.sub",
      "args": [
        "$n.scheduledDaysYear",
        "$n.checkedPtoDaysA"
      ]
    },
    {
      "id": "activeWorkdaysA",
      "op": "round.clamp",
      "args": [
        "$n.rawActiveWorkdaysA"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxActiveWorkdays",
      "errorField": "ptoDaysA"
    },
    {
      "id": "rawActiveWorkdaysB",
      "op": "math.sub",
      "args": [
        "$n.scheduledDaysYear",
        "$n.checkedPtoDaysB"
      ]
    },
    {
      "id": "activeWorkdaysB",
      "op": "round.clamp",
      "args": [
        "$n.rawActiveWorkdaysB"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxActiveWorkdays",
      "errorField": "ptoDaysB"
    },
    {
      "id": "rawWeeklyTotalTenthsA",
      "op": "math.add",
      "args": [
        "$n.checkedWorkHoursTenthsA",
        "$n.checkedCommuteHoursTenthsA"
      ]
    },
    {
      "id": "weeklyTotalHoursTenthsA",
      "op": "round.clamp",
      "args": [
        "$n.rawWeeklyTotalTenthsA"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxWeeklyTotalTenths",
      "errorField": "weeklyCommuteHoursA"
    },
    {
      "id": "rawWeeklyTotalTenthsB",
      "op": "math.add",
      "args": [
        "$n.checkedWorkHoursTenthsB",
        "$n.checkedCommuteHoursTenthsB"
      ]
    },
    {
      "id": "weeklyTotalHoursTenthsB",
      "op": "round.clamp",
      "args": [
        "$n.rawWeeklyTotalTenthsB"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxWeeklyTotalTenths",
      "errorField": "weeklyCommuteHoursB"
    },
    {
      "id": "signOnThirdA",
      "op": "math.divRound",
      "args": [
        "$n.checkedSignOnA",
        {
          "int": "3"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nonYear1SignOnA",
      "op": "logic.if",
      "args": [
        "$n.isAvg3Yr",
        "$n.signOnThirdA",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "signOnIncludedMinorA",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.checkedSignOnA",
        "$n.nonYear1SignOnA"
      ]
    },
    {
      "id": "signOnThirdB",
      "op": "math.divRound",
      "args": [
        "$n.checkedSignOnB",
        {
          "int": "3"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nonYear1SignOnB",
      "op": "logic.if",
      "args": [
        "$n.isAvg3Yr",
        "$n.signOnThirdB",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "signOnIncludedMinorB",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.checkedSignOnB",
        "$n.nonYear1SignOnB"
      ]
    },
    {
      "id": "recurringCompMinorA",
      "op": "agg.sum",
      "args": [
        "$n.checkedBaseA",
        "$n.checkedBonusA",
        "$n.checkedEquityA",
        "$n.checkedBenefitsA"
      ]
    },
    {
      "id": "grossPackageMinorA",
      "op": "math.add",
      "args": [
        "$n.recurringCompMinorA",
        "$n.signOnIncludedMinorA"
      ]
    },
    {
      "id": "annualWorkCostMinorA",
      "op": "math.mul",
      "args": [
        "$n.checkedMonthlyCostA",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "netPackageMinorA",
      "op": "math.sub",
      "args": [
        "$n.grossPackageMinorA",
        "$n.annualWorkCostMinorA"
      ]
    },
    {
      "id": "isNegativeNetA",
      "op": "logic.lt",
      "args": [
        "$n.netPackageMinorA",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nonBaseGrossMinorB",
      "op": "agg.sum",
      "args": [
        "$n.checkedBonusB",
        "$n.checkedEquityB",
        "$n.checkedBenefitsB",
        "$n.signOnIncludedMinorB"
      ]
    },
    {
      "id": "grossPackageMinorB",
      "op": "math.add",
      "args": [
        "$n.checkedBaseB",
        "$n.nonBaseGrossMinorB"
      ]
    },
    {
      "id": "annualWorkCostMinorB",
      "op": "math.mul",
      "args": [
        "$n.checkedMonthlyCostB",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "nonBaseNetMinorB",
      "op": "math.sub",
      "args": [
        "$n.nonBaseGrossMinorB",
        "$n.annualWorkCostMinorB"
      ]
    },
    {
      "id": "netPackageMinorB",
      "op": "math.add",
      "args": [
        "$n.checkedBaseB",
        "$n.nonBaseNetMinorB"
      ]
    },
    {
      "id": "isNegativeNetB",
      "op": "logic.lt",
      "args": [
        "$n.netPackageMinorB",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "workHoursHundredthsWeekA",
      "op": "math.mul",
      "args": [
        "$n.checkedWorkHoursTenthsA",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "totalHoursHundredthsWeekA",
      "op": "math.mul",
      "args": [
        "$n.weeklyTotalHoursTenthsA",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "annualWorkHoursHundredthsA",
      "op": "math.mulDivRound",
      "args": [
        "$n.workHoursHundredthsWeekA",
        "$n.activeWorkdaysA",
        "$n.checkedWorkdaysPerWeek"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualHoursHundredthsA",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalHoursHundredthsWeekA",
        "$n.activeWorkdaysA",
        "$n.checkedWorkdaysPerWeek"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualCommuteHoursHundredthsA",
      "op": "math.sub",
      "args": [
        "$n.annualHoursHundredthsA",
        "$n.annualWorkHoursHundredthsA"
      ]
    },
    {
      "id": "workHoursHundredthsWeekB",
      "op": "math.mul",
      "args": [
        "$n.checkedWorkHoursTenthsB",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "totalHoursHundredthsWeekB",
      "op": "math.mul",
      "args": [
        "$n.weeklyTotalHoursTenthsB",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "annualWorkHoursHundredthsB",
      "op": "math.mulDivRound",
      "args": [
        "$n.workHoursHundredthsWeekB",
        "$n.activeWorkdaysB",
        "$n.checkedWorkdaysPerWeek"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualHoursHundredthsB",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalHoursHundredthsWeekB",
        "$n.activeWorkdaysB",
        "$n.checkedWorkdaysPerWeek"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualCommuteHoursHundredthsB",
      "op": "math.sub",
      "args": [
        "$n.annualHoursHundredthsB",
        "$n.annualWorkHoursHundredthsB"
      ]
    },
    {
      "id": "nominalHourlyMinorA",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseA",
        {
          "int": "100"
        },
        "$n.annualWorkHoursHundredthsA"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trueHourlyMinorA",
      "op": "math.mulDivRound",
      "args": [
        "$n.netPackageMinorA",
        {
          "int": "100"
        },
        "$n.annualHoursHundredthsA"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ptoValueMinorA",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseA",
        "$n.checkedPtoDaysA",
        "$n.scheduledDaysYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nominalHourlyMinorB",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseB",
        {
          "int": "100"
        },
        "$n.annualWorkHoursHundredthsB"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trueHourlyMinorB",
      "op": "math.mulDivRound",
      "args": [
        "$n.netPackageMinorB",
        {
          "int": "100"
        },
        "$n.annualHoursHundredthsB"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ptoValueMinorB",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedBaseB",
        "$n.checkedPtoDaysB",
        "$n.scheduledDaysYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossPackageDeltaMinor",
      "op": "math.sub",
      "args": [
        "$n.grossPackageMinorB",
        "$n.grossPackageMinorA"
      ]
    },
    {
      "id": "netPackageDeltaMinor",
      "op": "math.sub",
      "args": [
        "$n.netPackageMinorB",
        "$n.netPackageMinorA"
      ]
    },
    {
      "id": "trueHourlyDeltaMinor",
      "op": "math.sub",
      "args": [
        "$n.trueHourlyMinorB",
        "$n.trueHourlyMinorA"
      ]
    },
    {
      "id": "hasPositiveBaselineRateA",
      "op": "logic.gt",
      "args": [
        "$n.trueHourlyMinorA",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeRateDenA",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveBaselineRateA",
        "$n.trueHourlyMinorA",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawHourlyDeltaTenthsPct",
      "op": "math.mulDivRound",
      "args": [
        "$n.trueHourlyDeltaMinor",
        {
          "int": "1000"
        },
        "$n.safeRateDenA"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trueHourlyDeltaTenthsPct",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveBaselineRateA",
        "$n.rawHourlyDeltaTenthsPct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "annualExtraHoursHundredths",
      "op": "math.sub",
      "args": [
        "$n.annualHoursHundredthsB",
        "$n.annualHoursHundredthsA"
      ]
    },
    {
      "id": "extraWorkdays8hTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualExtraHoursHundredths",
        {
          "int": "80"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isBWinning",
      "op": "logic.gt",
      "args": [
        "$n.trueHourlyMinorB",
        "$n.trueHourlyMinorA"
      ]
    },
    {
      "id": "isAWinning",
      "op": "logic.gt",
      "args": [
        "$n.trueHourlyMinorA",
        "$n.trueHourlyMinorB"
      ]
    },
    {
      "id": "nonBWinnerCode",
      "op": "logic.if",
      "args": [
        "$n.isAWinning",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "winnerCode",
      "op": "logic.if",
      "args": [
        "$n.isBWinning",
        {
          "int": "2"
        },
        "$n.nonBWinnerCode"
      ]
    },
    {
      "id": "hasGrossRaiseB",
      "op": "logic.gt",
      "args": [
        "$n.grossPackageDeltaMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasHourlyCutB",
      "op": "logic.lt",
      "args": [
        "$n.trueHourlyDeltaMinor",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isPaperRaiseHourlyCut",
      "op": "logic.and",
      "args": [
        "$n.hasGrossRaiseB",
        "$n.hasHourlyCutB"
      ]
    },
    {
      "id": "twoTargetRateA",
      "op": "math.mul",
      "args": [
        "$n.trueHourlyMinorA",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "twoTargetMinusOne",
      "op": "math.sub",
      "args": [
        "$n.twoTargetRateA",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "posTargetBreakEvenNum",
      "op": "math.mul",
      "args": [
        "$n.twoTargetMinusOne",
        "$n.annualHoursHundredthsB"
      ]
    },
    {
      "id": "nonPosTargetBreakEvenNum",
      "op": "math.add",
      "args": [
        "$n.posTargetBreakEvenNum",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "activeBreakEvenNum",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveBaselineRateA",
        "$n.posTargetBreakEvenNum",
        "$n.nonPosTargetBreakEvenNum"
      ]
    },
    {
      "id": "minNetPackageMinorB",
      "op": "math.divRound",
      "args": [
        "$n.activeBreakEvenNum",
        {
          "int": "200"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "rawBreakEvenBaseMinorB",
      "op": "math.sub",
      "args": [
        "$n.minNetPackageMinorB",
        "$n.nonBaseNetMinorB"
      ]
    },
    {
      "id": "breakEvenBaseMinorB",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawBreakEvenBaseMinorB"
      ]
    },
    {
      "id": "baseGapMinorB",
      "op": "math.sub",
      "args": [
        "$n.breakEvenBaseMinorB",
        "$n.checkedBaseB"
      ]
    },
    {
      "id": "solvedNetPackageMinorB",
      "op": "math.add",
      "args": [
        "$n.breakEvenBaseMinorB",
        "$n.nonBaseNetMinorB"
      ]
    },
    {
      "id": "solvedTrueHourlyMinorB",
      "op": "math.mulDivRound",
      "args": [
        "$n.solvedNetPackageMinorB",
        {
          "int": "100"
        },
        "$n.annualHoursHundredthsB"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "scheduledDaysYear",
      "ref": "$n.scheduledDaysYear",
      "type": "integer",
      "unit": "days/yr"
    },
    {
      "id": "activeWorkdaysA",
      "ref": "$n.activeWorkdaysA",
      "type": "integer",
      "unit": "days/yr"
    },
    {
      "id": "activeWorkdaysB",
      "ref": "$n.activeWorkdaysB",
      "type": "integer",
      "unit": "days/yr"
    },
    {
      "id": "weeklyTotalHoursTenthsA",
      "ref": "$n.weeklyTotalHoursTenthsA",
      "type": "decimal",
      "scale": 1,
      "unit": "h/wk"
    },
    {
      "id": "weeklyTotalHoursTenthsB",
      "ref": "$n.weeklyTotalHoursTenthsB",
      "type": "decimal",
      "scale": 1,
      "unit": "h/wk"
    },
    {
      "id": "signOnIncludedMinorA",
      "ref": "$n.signOnIncludedMinorA",
      "type": "money"
    },
    {
      "id": "signOnIncludedMinorB",
      "ref": "$n.signOnIncludedMinorB",
      "type": "money"
    },
    {
      "id": "grossPackageMinorA",
      "ref": "$n.grossPackageMinorA",
      "type": "money"
    },
    {
      "id": "grossPackageMinorB",
      "ref": "$n.grossPackageMinorB",
      "type": "money"
    },
    {
      "id": "annualWorkCostMinorA",
      "ref": "$n.annualWorkCostMinorA",
      "type": "money"
    },
    {
      "id": "annualWorkCostMinorB",
      "ref": "$n.annualWorkCostMinorB",
      "type": "money"
    },
    {
      "id": "netPackageMinorA",
      "ref": "$n.netPackageMinorA",
      "type": "money"
    },
    {
      "id": "netPackageMinorB",
      "ref": "$n.netPackageMinorB",
      "type": "money"
    },
    {
      "id": "isNegativeNetA",
      "ref": "$n.isNegativeNetA",
      "type": "boolean"
    },
    {
      "id": "isNegativeNetB",
      "ref": "$n.isNegativeNetB",
      "type": "boolean"
    },
    {
      "id": "annualWorkHoursHundredthsA",
      "ref": "$n.annualWorkHoursHundredthsA",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "annualWorkHoursHundredthsB",
      "ref": "$n.annualWorkHoursHundredthsB",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "annualCommuteHoursHundredthsA",
      "ref": "$n.annualCommuteHoursHundredthsA",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "annualCommuteHoursHundredthsB",
      "ref": "$n.annualCommuteHoursHundredthsB",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "annualHoursHundredthsA",
      "ref": "$n.annualHoursHundredthsA",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "annualHoursHundredthsB",
      "ref": "$n.annualHoursHundredthsB",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "nominalHourlyMinorA",
      "ref": "$n.nominalHourlyMinorA",
      "type": "money"
    },
    {
      "id": "nominalHourlyMinorB",
      "ref": "$n.nominalHourlyMinorB",
      "type": "money"
    },
    {
      "id": "trueHourlyMinorA",
      "ref": "$n.trueHourlyMinorA",
      "type": "money"
    },
    {
      "id": "trueHourlyMinorB",
      "ref": "$n.trueHourlyMinorB",
      "type": "money"
    },
    {
      "id": "ptoValueMinorA",
      "ref": "$n.ptoValueMinorA",
      "type": "money"
    },
    {
      "id": "ptoValueMinorB",
      "ref": "$n.ptoValueMinorB",
      "type": "money"
    },
    {
      "id": "grossPackageDeltaMinor",
      "ref": "$n.grossPackageDeltaMinor",
      "type": "money"
    },
    {
      "id": "netPackageDeltaMinor",
      "ref": "$n.netPackageDeltaMinor",
      "type": "money"
    },
    {
      "id": "trueHourlyDeltaMinor",
      "ref": "$n.trueHourlyDeltaMinor",
      "type": "money"
    },
    {
      "id": "hasPositiveBaselineRateA",
      "ref": "$n.hasPositiveBaselineRateA",
      "type": "boolean"
    },
    {
      "id": "trueHourlyDeltaTenthsPct",
      "ref": "$n.trueHourlyDeltaTenthsPct",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "annualExtraHoursHundredths",
      "ref": "$n.annualExtraHoursHundredths",
      "type": "decimal",
      "scale": 2,
      "unit": "h/yr"
    },
    {
      "id": "extraWorkdays8hTenths",
      "ref": "$n.extraWorkdays8hTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "winnerCode",
      "ref": "$n.winnerCode",
      "type": "integer"
    },
    {
      "id": "isPaperRaiseHourlyCut",
      "ref": "$n.isPaperRaiseHourlyCut",
      "type": "boolean"
    },
    {
      "id": "breakEvenBaseMinorB",
      "ref": "$n.breakEvenBaseMinorB",
      "type": "money"
    },
    {
      "id": "baseGapMinorB",
      "ref": "$n.baseGapMinorB",
      "type": "money"
    },
    {
      "id": "solvedTrueHourlyMinorB",
      "ref": "$n.solvedTrueHourlyMinorB",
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
          "trueHourlyDeltaMinor",
          "trueHourlyMinorA",
          "trueHourlyMinorB",
          "breakEvenBaseMinorB"
        ]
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
      "SO-01-DEFAULT-RTO-PAPER-RAISE-TRAP",
      "SO-02-RTO-STEADY-STATE-YEAR2-NO-SIGNON",
      "SO-03-RTO-3YR-AMORTIZED-SIGNON",
      "SO-04-STARTUP-SIGNON-CLIFF-YEAR1-WIN",
      "SO-05-STARTUP-SIGNON-CLIFF-STEADY-FLIP",
      "SO-06-SAME-PAY-MORE-PTO-ZERO-COMMUTE",
      "SO-07-FOUR-DAY-32H-VS-50H-BURNOUT",
      "SO-08-EXACT-HALF-CENT-MIDPOINT-ROUNDING",
      "SO-09-BREAK-EVEN-ROUNDTRIP-EXACT-TIE",
      "SO-10-NON-FIVE-DAY-WEEK-EXACT-HUNDREDTHS-HOURS",
      "SO-11-NEGATIVE-NET-PACKAGE-HIGH-EXPENSES",
      "SO-12-SUB-UNIT-CENTS-AND-ZERO-BASE-EQUITY-HEAVY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "effectiveDenominator",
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
