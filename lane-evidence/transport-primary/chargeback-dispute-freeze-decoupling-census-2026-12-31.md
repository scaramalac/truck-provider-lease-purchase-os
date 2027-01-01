# Chargeback deduction-line dispute freeze: doctrine-mechanism decoupling census

**Lane**: transport-primary | **Date**: 2026-12-31 | **Mode**: domain-truth audit + execution measurement, evidence-only
**Artifact species**: protection-decoupling execution proof — dispute intake and money-plane collection measured as parallel universes

## Executive summary

[TO COMPLETE — measurement in flight]

## Byte-level anatomy (pre-measurement census)

### The doctrine narration

1. `lib/settlements.ts:131` — composition-time enforcement: a deduction line carrying protection class `disputed_chargeback` with nonzero amount throws `cannot be collected: disputed charge-backs remain frozen while a good-faith dispute is pending`.
2. `app/(authenticated)/settlements/page.tsx:241,250` — the composition form offers `Disputed chargeback - collection frozen` as a selectable protection class for both authorized deductions and adjustment debits.

### The mechanism census

1. **Zero coupling between dispute intake and settlement composition**: `contractor_disputes` appears in zero reads inside `lib/actions/settlements.ts` and `lib/settlements.ts` (byte-verified grep count 0/0). The settlement engine never looks at the dispute table.
2. **The protection class is composition-transient — unpersisted**: `settlement_lines` (migration `0001:864-879`) carries no protection-class or dispute-status column. Once a line posts, the operator's classification evaporates; no row anywhere records whether a collected chargeback was `carrier_controlled_market_driven` or `finally_determined_contractor_caused`.
3. **The `disputed_chargeback` class is compositionally unusable**: selecting it with a nonzero amount throws before insert (`protectionDisposition`, `lib/settlements.ts:127-134`); with a zero amount the line is never created (`deductionLine` returns `[]` for zero). No posted settlement line can ever carry the class — the form option is dead.
4. **The freeze can only be self-inflicted**: the only actor who can invoke the freeze is the operator composing the settlement, and only in the incoherent posture of classifying their own chargeback as disputed while simultaneously attempting to collect it. The contractor — the protected party the doctrine names — has no mechanism that reaches this plane.
5. **The dispute workflow itself is genuine and complete**: `submitContractorDisputeAction` (`lib/actions/lifecycle.ts:484-495`) intake from the portal (category `settlement` offered), management resolution lifecycle (`lifecycle.ts:498-503`: open/under_review/resolution_proposed/resolved/closed/withdrawn), disputes page, dashboard counts, KPI median-closure-days tracking with honest missingness (`lib/kpi.ts:242-246`). Nothing wrong with the inbox — it simply terminates in a resolution-summary text field, not in any money-plane effect.

### Comparison with the floor-deferral genus

The floor-deferral dispute ceremony (`dispute-freeze-unwired-ceremony-census-2026-12-31.md`) is complete machinery unwired at invocation. The deduction-line chargeback species is the inverse genus: **invocation surface wired (form options, error keys, doctrine copy) with no machinery behind it** — no freeze state, no lifecycle, no coupling. Where the deferral species was live-exposure-masked-by-green-tests, this species is doctrine-narration-without-mechanism.

## Execution measurements

[TO COMPLETE — arc in flight]

## Infrastructure honestly registered

- **Postcss-loader IPC crash species**: after the fleet rebase, the dev server 500ed every route with `Node.js subprocess crashed while evaluating loaders [postcss]: failed to receive message / deadline has elapsed` — persistent across restarts with dirty `.next`, dissolved by the canon corrective (kill server, `rm -rf .next`, cold restart). Variant of the canonized stale-`.next` species: here the corruption was in dev-mode loader state rather than generated types. Memory pressure excluded (11.5GB free, 8 node processes). Not a product defect.
- [server/reaping textures as they occur]

## Reproduction

Harness `.tmp-tp-chargeback-dispute.ts`; output `%TEMP%/cbdispute-out.txt` shape `CHARGEBACK-DISPUTE-CENSUS n/n` + JSON.
