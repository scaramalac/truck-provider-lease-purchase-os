# GINO — Merge-Train Finance-Invariant Baseline Matrix

**Purpose:** continuous-verification baseline for the V5 G0 consolidation train. Invariant presence recorded at current main tip; each subsequent merge re-probed for regression. Independence rule: probed from main's actual tree contents, not merge claims.
**Baseline probe point:** main merge-tip f1ee133 (post consolidation PR chain #36-#40, merge 09dc775). Probed 2026-12-17. Not legal advice.

## Baseline state at f1ee133 — EARLY ENFORCEMENT ERA

| Invariant (verified lineage) | State in main | Landing expectation |
|---|---|---|
| enforce_settlement_line_basis trigger | PRESENT in early form — migrations 0040/0047/0053 versions (deduction-negative + contractual-basis enforcement initial shape) | Upgraded by later migrations through 0235 expansion |
| 22 settlement line types incl. purchase-credit family | ABSENT — migration chain ends 0158z; 0235 not yet merged | Must land with 0235 or train segment carrying it |
| Purchase-credit liability doctrine (RR-061) | ABSENT — lib/settlements.ts zero purchase_credit/protected_floor references | Must land intact: accrual positive, application positive, forfeiture negative+basis, informational-noncash |
| P0-6 waterfall tier enforcement (Q6) | ABSENT — zero waterfallTier references in lib/settlements.ts | Must land with PF migration series: canonical type→tier trigger, tierless-line rejection |
| security_escrow prohibition (Q6) | NOT YET APPLICABLE era — verify prohibition shape when 0240s land | Both account-type and both line-type prohibitions must land |
| Protected-floor deferral machinery (0244-0247) | ABSENT | Append-only facts, origin-finalization gate, reversal lineage, orphan symmetry, 25% cap, strictly-later-week, disputed-frozen — full Q6 invariant set |
| Reserve skip-not-defer / tractor fail-closed (Q6) | ABSENT (computation-era dependent) | Must land with waterfall computation |
| Reserve contractor-owned liability 2100/2120/2130 | PARTIAL-ERA — 0040/0047/0053 create early account structure; verify final posting-code shape when actions land | 2000/1100/2100/2120/2130/2200 posting doctrine |
| Escrow interest concurrency closure (2fd2d3c) | NOT YET — escrow.ts exists in main; interest-payment feature state era-dependent | FOR UPDATE serialization, idempotency under lock, paid-never-exceeds-accrued |
| **REGRESSION-WATCH ITEM 1: fb87ca4 dead binding** | NOT YET PRESENT era — but WHEN escrow interest payment lands: constraint comparison MUST use catalog-proven real name `posting_batches_organization_id_legal_entity_id_source_type_key`, NOT the dead literal `posting_batches_source_unique` that exists nowhere in DDL. If any train segment carries the dead literal (escrow.ts:304/:533 pattern), the defect propagates into main — escalate immediately | MANDATORY verification at the merge that introduces interest payment/disbursement catch blocks |

## Protocol going forward

1. After each merge into main: re-probe this matrix from the new tip tree. Any invariant that lands WEAKENED relative to the verified integration-branch lineage = regression escalation with exact diff evidence.
2. Restack events: re-probe even when the logical change claims identity — restacks can drop or drift trigger text silently.
3. Lane-evidence-only merges: no probe needed unless they touch finance paths.
4. When the finance-enforcement train segments approach (post-0158z migration chains, PF-RES series), probe depth increases to full DDL reconstruction per the Q6-verdict methodology.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
