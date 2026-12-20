# Pin-ceremony verification — df1b16bf selection machine-verified
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** independent verification of atlas pin-selection act a3a97a9e

## 1. Ancestry claims — 5/5 machine-verified YES
994b1e43 (ratchet reanchor) · a8b12e6f (scanner typecheck repair) · e640aa92 (validator-v4 per-class) · c306d727 (product repair batch) · 4d5fb191 (run-2 consolidation chain) — all ancestors of pin df1b16bf via git merge-base. Pin-gate ruling satisfied in-object: validator-v4 ancestry present.

## 2. Harness machinery natively present at pin — verified
`emit-script-evidence.mjs` + `eg-structured-capture.mjs` present in pin tree at `lane-evidence/atlas/uat-execution/harness/` — zero overlay supplementation required for Track B.1 machinery, as claimed.

## 3. Census totality — exact, zero unaccounted mutation
Non-lane-evidence mutations between batch-landing c306d727 and pin df1b16bf — complete enumeration:

| file | cause commit | expected |
|---|---|---|
| scripts/uat-harness-scan.ts | a8b12e6f typecheck repair | YES |
| lib/rc-g24-uat-rollup.ts | e640aa92 validator-v4 | YES |
| scripts/validate-rc-g24-uat-rollup.ts | e640aa92 validator-v4 | YES |
| tests/unit/rc-g24-uat-rollup.test.ts | e640aa92 validator-v4 | YES |
| tests/unit/request-system-credential-inventory.test.ts | 994b1e43 ratchet reanchor | YES |
| tests/unit/purchase-payment-idempotency.test.ts | df1b16bf fixture repair | YES |

Plus 2 docs files (traceability CSV dedup work — non-product). **Zero unaccounted product-byte mutations.** Batch product files (Track A surface incl. legal-workflow.ts) absent from the mutation list — byte-exact carryover batch→pin confirmed, the substance of census claim (a).

## 4. Exact-commit chain — closed
Validation green executed AT df1b16bf (CTO binding record, 1541/1541 serial) + this lane's independent corroboration AT THE SAME COMMIT (full floor green, zero product reds). Pin selected AT df1b16bf. Validation-bytes = pin-bytes exactly: the exact-commit discipline that run-2's triggers enforced is satisfied trivially and completely. The two pre-pin escapes were caught precisely because this discipline held.

## 5. Note on the retired pin reference
The RESUME directive's 7f33a19f is formally retired by the selection act; df1b16bf supersedes. This lane's mission references updated accordingly — probe scope extension (escrow idempotency fix path fb87ca4) remains applicable as it sits inside the certified surface ancestry.
