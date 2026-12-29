# Salary Offer (`salary-offer`)

Offline, 18-language, currency-agnostic **Job Offer Total Compensation, True Effective Hourly Comparator & Break-Even Base Solver** built on `calculator-kit` exact `BigInt` minor-cent and `1/100`-hour rational arithmetic.

## Highlights

- **Side-by-Side Offer A vs Offer B Total Package & True Hourly Comparison**: Compares annual base salary, target bonus, annual equity/RSU vesting, cash-equivalent benefits, one-time sign-on bonus, paid PTO + holidays, weekly work hours, round-trip commute hours, and monthly work-related costs on a single desktop screen.
- **3 Horizon Views (`Year 1` / `3-Yr Avg` / `Year 2+ Steady`)**: Exposes Year-1 sign-on bonus cliffs immediately by comparing 100% Year-1 sign-on, 3-year annualized amortization (`÷ 3`), and recurring Year 2+ steady state (`0` one-time sign-on).
- **Exact Closed-Form Offer B Break-Even Base Solver**: Computes to the exact cent the minimum non-negative Offer B annual base salary required to match Offer A's `HALF_UP` rounded true effective hourly rate.
- **100% Offline, RTL-Ready & Default-Deny Privacy**: Supports all 18 UI languages (including Arabic RTL and Eastern/Extended Arabic-Indic digits), downloadable single-file `offline.html`, UTF-8 BOM CSV export, A4 `@media print` report, and default-deny sharing (never embeds personal figures unless explicitly opted in).

## Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/verify-calc-app.mjs salary-offer --smoke
```

## License

MIT License · © 2026 TaiOne · [Handoff](docs/HANDOFF.md)
