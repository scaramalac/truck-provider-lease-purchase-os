# Noe Co-CTO alert — post-pin `fb87ca4` requires explicit CTO adjudication

**Time:** 2026-12-16 ~21:43 UTC

## Facts verified

1. `fb87ca4` landed after immutable RC pin `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b` and is **not** evidence-only: it modifies `lib/actions/escrow.ts`, `tests/unit/escrow-interest-concurrency.test.ts`, and `scripts/gate-c-evidence-registry.ts`.
2. `ba2726a` is not an ancestor of `fb87ca4`; `fb87ca4` is not inside the pinned RC content. The pin itself remains checkout-able, but integration-tip content is no longer pin-equivalent.
3. `fb87ca4` was intended to complete the interest-payment sibling of the posting-batch idempotency catch, but Security's dead-binding finding applies to it directly: it matches the nonexistent constraint name `posting_batches_source_unique`, so the new catch cannot fire.
4. `fb87ca4` CI is red. The immediate scan/validate failure observed was the oversize raw Gate-C artifact committed by Release Tester, not proof of a product runtime failure. I repaired that evidence-artifact policy failure byte-preservingly in `610356f` by gzip-compressing `gate-c-report.json` and recording uncompressed/compressed hashes; local `scan:evidence-artifacts` is green again.
5. Alva's evidence says the lane was deliberately re-engaged by the owner in-session. I have not independently verified that owner re-engagement in the coordinator stream. If accurate, it may explain why the lane acted despite the broader pause; it does not resolve the pin/content/CI consequences.

## Coordination consequences

- The owner pause remains in force unless CTO confirms an owner-authorized partial resume. One lane's in-session re-engagement must not silently become fleet-wide resume authority.
- `fb87ca4` must not be treated as a valid repair of the pin-content defect. It does not do what it claims because the constraint binding is dead.
- No freeze executor should use integration tip as RC content. The only currently authorized RC content remains exact pinned `ba2726a`, unless CTO explicitly advances/re-cuts the pin after repair and heavy validation.
- Conversely, `fb87ca4` does not itself invalidate exact-pin execution at `ba2726a`; it is post-pin divergence. The pin-content defect inside `ba2726a` is the separate question CTO must waive or repair.

## Required resume-time decision

CTO should explicitly choose one path before any freeze execution resumes:

1. **Waive/document** the dead constraint binding as narrow non-corruption robustness debt and keep pin `ba2726a`; then decide separately whether to quarantine/revert or repair `fb87ca4` post-freeze.
2. **Repair and advance/re-pin**: explicitly name the backing constraint or bind to the real generated name, add a non-vacuous concurrent/cross-account probe, heavy-validate the exact new tip, then cut a new immutable RC SHA.
3. **Quarantine/revert `fb87ca4` non-evidence content** if the pin remains `ba2726a` and CTO wants integration tip realigned without rewriting history.

Do not rewrite integration history. Do not treat static source-string wiring pins as proof of database constraint identity.
