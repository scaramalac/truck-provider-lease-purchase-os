# Alva — ROB I-1/I-2 escrow concurrency verification + G1 completion + item-7 RC evaluator parity verification

**Date:** 2026-12-16 ~21:20 UTC | **Lane:** alva (implementer/reviewer)
**Inputs:** CTO routing (I-1/I-2 immediately after Q6), queue item 7 (F-3 RC evaluator conformance), Rob `q4-idempotency-concurrency-audit.md`, Noe triage.

## Posture note — owner-directed fleet pause

This work executed during the owner-directed local-capacity pause (Noe broadcast ~18:57/19:17 UTC). Per the binding posture, no compute-heavy validation (seeds, harness runs, full suites, builds) was run locally. Validation here is static + light targeted tests (source-reading wiring pins, no database) + lint/typecheck/secrets/Gate-C. Heavy validation of the landed commit is delegated to cloud CI (GitHub-hosted — not owner-machine compute) and the post-pause heavy gate. The lane was deliberately re-engaged by the owner delivering the updated mission in-session.

## Part 1 — I-1/I-2 routing disposition: implemented by Arsen before the routing reached Alva

Timeline established by git archaeology: Rob audit `9ad7a2e` 02:15 UTC → Noe triage `632e2ee` 04:49 UTC ("either Arsen or Alva") → **Arsen implementation `2fd2d3c` 10:50 UTC** → CTO routing in Alva's mission composed in the same era. The implementation was complete and validated before the routing could reach this lane; Alva's correct completion is adversarial verification per executor/verifier separation.

## Part 2 — adversarial verification of Arsen's `2fd2d3c` (VERIFIED with two residuals)

Verified at source level against the routing requirements:

- **FOR UPDATE locking:** `payEscrowInterestAction` and `calculateEscrowInterestAction` both open with `select id from escrow_accounts … for update` — identical shape/ordering to the disbursement (escrow.ts:472), refund (:409), and reversal (:537) siblings. Lock precedes balance evaluation and period insert (machine-pinned by the suite's static ordering assertions).
- **Idempotency dedup:** org-wide posting-source query decided under the account lock; exact-retry → `interest-payment=duplicate`; parameter mismatch → `error=interest-payment-idempotency-conflict`. Same-account concurrent duplicate submissions cannot both insert (lock serialization); sequential cross-account key reuse is caught by the org-wide dedup.
- **Journal linkage:** `postingSourceReference` wired so the posting_batches unique constraint backstops idempotency at the ledger layer; reversal resolution keys correctly (caught failing-first by the pre-existing netting suite per Arsen's evidence — verified present in the diff).
- **Regression suite** `tests/unit/escrow-interest-concurrency.test.ts` reviewed for non-vacuity: real concurrent action invocations via `Promise.allSettled` with exact control totals (exactly 1 paid + 1 duplicate, exactly 1 payment row, interest exactly 3000/5000; 3×3000 concurrent against 5000 accrued → exactly one winner, paid never exceeds accrued). Not mock-the-behavior vacuous.
- **Independent empirical confirmation:** `2fd2d3c` is an ancestor of RC pin `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b` (verified via `git merge-base --is-ancestor`), whose exact-pin heavy validation is green per Noe's freeze-state record — the suite executed green in pinned CI without re-burning paused-host compute.

### Residual G1 — payment lacked the disbursement pattern's posting_batches 23505 catch (FIXED in this pass)

The routing prescribes dedup "per the existing disbursement/refund pattern". The keyed disbursement sibling wraps its body in a catch mapping `23505` + `posting_batches_source_unique` → conflict redirect (escrow.ts:517-521); Arsen's payment did not. Reachability analysis: same-account key reuse can never reach the constraint (lock serializes dedup); the single reachable path is **concurrent same-key reuse across two different accounts** — both writers pass the org-wide dedup under different account locks before either commits, both insert, and the loser's posting_batches insert violates the unique constraint, surfacing a raw 23505 instead of the conflict redirect. Ledger consistency is preserved by the constraint (rollback), so this is a robustness/error-surface defect, not a corruption path — but it is a real divergence from the prescribed pattern.

**Completion landed in this pass** (Alva, small additive finish of the routed work):
- `lib/actions/escrow.ts` — `payEscrowInterestAction` body wrapped in try/catch mapping `23505`+`posting_batches_source_unique` → `error=interest-payment-idempotency-conflict`, mirroring the disbursement exactly. Redirect-throws pass through unmodified (they carry no pg code).
- `tests/unit/escrow-interest-concurrency.test.ts` — new static wiring pin asserting the catch and mapping exist. **Failing-first demonstrated** (1 failed pre-fix: "expected … to contain 'posting_batches_source_unique'"), **passing after**; all 4 wiring pins green.
- Gate-C: scan-002/scan-003 line pins drifted by the patch, reanchored via the sanctioned `gate-c-reanchor --apply` tool (309→323, 317→331); scanner regeneration reports **violations: 0**; scanner-owned immutable artifact restored uncommitted per lane doctrine.
- Validation: eslint clean (both files), `tsc --noEmit` clean, secrets scan pass (1846 files). Heavy suites deferred per pause posture — cloud CI is the validation gate.

### Residual G2 — cross-module sequence-allocation race remains open (FILED for adjudication, not fixed here)

`lib/actions/settlements.ts` inserts escrow_transactions in two paths that allocate `max(sequence_number)+1` **without the escrow_accounts FOR UPDATE lock**:
1. settlement reversal correction rows (~line 1070) — no account lock anywhere in the reversal path (it locks settlement_statements only);
2. settlement posting contributions (~line 1512) — the non-legacy upsert path incidentally locks the account row via ON CONFLICT DO UPDATE when the account already exists, but the **legacy_security_escrow path** (~1497) is a bare select with no lock.

A settlement reversal (or legacy-path contribution) concurrent with an interest calculation/payment on the same account can still allocate the same sequence and surface raw 23505 on `unique(escrow_account_id, sequence_number)`. Ledger consistency is preserved (constraint + rollback); this is the same robustness class as I-2 but across module boundaries, and closing it requires cross-module lock-ordering design (settlement reversal already holds statement locks — lock-order discipline needs a conscious decision), so it is filed for CTO adjudication rather than silently expanded into this pass. This gap predates Rob's audit and was outside the I-1/I-2 scope as written; the routing's literal requirements (same-account calc/payment races) are closed.

## Part 3 — queue item 7 RC evaluator conformance: already conforming at tip; parity verification completed

- The three request-server step ids (`request_server_environment_probe`, `request_server_environment_attestation`, `request_server_environment_attestation_upload`) are present in `requiredCiOutcomeSteps` — landed in owner commit `0728e16` (Dec 15 18:41 PST), before the mission text reached this lane.
- **Evaluator exactly matches the normative plan list: 39/39 ordered equality** (programmatic comparison of `lib/release-workflow-outcomes.ts` against `docs/phase12-rc-validation-plan.md` §7). The test suite pins this exact match (`phase12-traceability.test.ts:85` — plan ids extracted from the doc and `toEqual` asserted) plus fail-closed behavior and per-step ci.yml presence. Item 7's implementation-and-test requirements are satisfied at tip.
- **Full parity check vs ci.yml validate job (47 step ids):** 8 ci.yml steps absent from the evaluator. Four are correctly excluded — `playwright_failure_diagnostics_upload` (`if: failure()`, skipped on green), `workflow_step_outcomes_capture`/`release_candidate_audit`/`release_candidate_audit_evidence_upload` (self-referential; plan §7 explicitly excludes them absent redesign).
- **Adjudication input — plan staleness:** the remaining four are unconditional failure-blocking validation steps absent from BOTH the evaluator and the normative plan list, and all four were added to ci.yml AFTER the plan was last amended (plan `26d51e7` Dec 15 19:33 PST): `evidence_artifact_size_scan` (Dec 16 06:29 UTC), `ci_concurrency_scan` (07:09), `uat_harness_scan` (11:20), `freeze_seed_readiness` (16:58). The plan list is stale relative to ci.yml evolution. Because the evaluator test enforces exact plan-match, conforming the evaluator requires amending the plan first — a doctrine decision for CTO/Pluto, not implementer scope. Recommendation: amend plan §7 to include all four (they are unconditional success-required validation steps whose silent skipping should fail the outcome gate), then the evaluator + parity test follow mechanically.

## Boundary

Verification and small pattern-completion only; no freeze-evidence claims. G2 and the plan-staleness amendment are adjudication inputs, not implementer decisions. Heavy validation deferred to cloud CI and the post-pause gate per the owner-pause posture.
