# CI Doctor — synthetic-email universal sweep independent review

**Date:** 2026-12-17  
**Reviewer:** CI Doctor  
**Claim:** `lane-evidence/ci-doctor/review-claims-2026-12-17.md`  
**Candidate:** `lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch`  
**Canonical patch sha256:** `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`  
**Verdict:** **FAIL as the claimed universal synthetic-email closure — not batch-ready as the sole repair.** The exact `info@truckprovider.com` rotation itself is mechanically correct, but semantic review finds remaining synthetic-estate user identities outside `@example.invalid` that the proposal does not classify or repair.

## Exact-bytes and mechanical validation

The canonical artifact hash matched exactly. Applied to current canon:

- `git apply`: PASS
- `git diff --check`: PASS
- exact remaining `info@truckprovider.com` in `app/`, `lib/`, `db/`, `scripts/`, `tests/`: **0**
- exact `synthetic.owner@example.invalid` occurrences in those surfaces: **41**
- `npx tsc --noEmit`: **PASS**
- focused auth negative control with required env shape (`synthetic.owner@example.invalid` is not preview-bypass-eligible): **1/1 PASS**
- implementer-selected three-file focused run in this lane: **17/24 passed, 7 environmental stops** at missing `DATABASE_URL`, `AUTH_SECRET`, or `MIGRATION_DATABASE_URL`; no failure was attributed to the patch semantics. Authorized exact-candidate DB replay remains required.

The patch is a minimal literal rotation only. Under freeze that is the correct blast-radius posture; a fixture-helper refactor should not be smuggled into this repair.

## Semantic adjudications that favor the patch

1. **Lease-agreement prepare fallback:** treating the hardcoded carrier-email fallback as synthetic estate is correct. A production-shaped carrier contact default cannot remain in certification-bound product bytes. `synthetic.owner@example.invalid` is synthetic and consistent with the owner/contact fixture estate; the patch does not weaken validation.
2. **`auth-production-isolation` negative input:** replacing the old owner literal is correct and actually strengthens the negative control: the real seeded owner identity must not become preview-bypass-eligible merely because the bypass is scoped to `PREVIEW_DEMO_OWNER_EMAIL`.
3. **No deliberate negative input was wrongly converted:** the changed occurrences are owner sign-ins, owner lookups, prepared-by fixture actors, or synthetic document carrier emails. None is an intentional non-synthetic canary input whose meaning depends on being production-shaped.
4. **Exact `truckprovider.com` leakage:** after patch there are zero `truckprovider.com` matches in the reviewed product/test/script surfaces.

## Blocking finding — CI-SES-1: the patch is not semantically universal under the CTO rule

CTO `binding-rc-blocker-adjudication-2026-12-17` is explicit:

> in synthetic estates, every email at every tier is `@example.invalid` — no exceptions, no exemptions, no production-shaped addresses anywhere.

The proposal accurately removes every exact `info@truckprovider.com` literal, but it does not satisfy that universal rule. Normal synthetic fixture user identities outside `@example.invalid` remain in the test estate, including:

- `tests/unit/settlement-floor-lifecycle-actions.test.ts:72` — ``${tag}-${role}@synthetic.test`` inserted into `users` for prepare/approve/correct actors;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:607` — ``dispute-${tag}@example.com`` inserted into `users`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:752` — ``${tag}-triage@synthetic.test`` inserted into `users`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:783` — ``${tag}-triage@synthetic.test`` inserted into `users`;
- `tests/unit/settlement-floor-lifecycle-actions.test.ts:795` — ``${tag}-attribution-probe@synthetic.test`` inserted into `users`.

These are not database URL passwords, hostnames, negative scanner literals, or documentation examples. They are synthetic-estate user emails written into the `users` table. The proposal's boundary statement — that remaining non-`example.invalid` values are not synthetic-estate user/contractor identity emails — is therefore incomplete.

Two additional `@example.com` users in `tests/unit/auth-control-plane-foundation.test.ts` (`production-owner-${unique}@example.com`, `synthetic-name-${unique}@example.com`) appear to be deliberate production-isolation negative controls. They may be legitimate negative inputs, but the candidate does not classify them. Under the CTO rule, deliberate violation-injection controls need explicit justification as test probes rather than estate defaults; otherwise they are indistinguishable from remaining violations.

## Required repair before this can be called universal

1. Rotate ordinary synthetic fixture user identities such as the settlement-floor actors above to `@example.invalid`.
2. Explicitly classify deliberate negative controls separately from estate defaults. If the auth-control-plane `@example.com` users are necessary violation-injection probes, keep them only with exact test-local justification; otherwise rotate them too.
3. Re-run the same exact-literal scan plus a semantic inventory of user/contractor identity email domains, not merely the single `info@truckprovider.com` literal.
4. QA's fresh-seed/canary/portal/harness verification remains mandatory after batch inclusion. This review does not substitute for authorized DB/runtime execution.

## Verdict detail

- As an exact `info@truckprovider.com` sweep: mechanically correct.
- As the claimed **universal synthetic-email** closure required by CTO: **FAIL / incomplete**.
- Minimal literal rotation is the correct implementation posture for the owner-literal portion; the failure is scope completeness, not the implementation style.

Evidence artifacts:

- `synthetic-email-sweep-validation-2026-12-17.txt` — typecheck/focused-suite log
- `synthetic-email-focused-negative-2026-12-17.txt` — targeted auth negative-control pass
- `synthetic-email-domain-inventory-2026-12-17.json` — post-patch email-like domain inventory
- `synthetic-email-sweep-diff-context-2026-12-17.txt` — changed-context review copy
