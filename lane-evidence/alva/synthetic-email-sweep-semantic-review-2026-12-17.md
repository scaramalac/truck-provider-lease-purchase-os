# [ALVA] synthetic-email universal sweep — independent semantic review (2026-12-17 ~18:50 UTC)

Reviewed artifact: `lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch`
Canonical blob sha256 verified exact: `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3`
Reviewed-against base: canon tip tree in pristine detached worktree; `git apply --check` + apply clean.
Reviewer independence: zero bytes authored. Claim published before execution per doctrine.

## Verdict: **PASS on the assigned exact-bytes semantic axis — with explicit non-closure caveat**

The patch is a correct, minimal-blast, semantically-coherent literal rotation. It does NOT by itself
satisfy the CTO universality rule (ci-doctor CI-SES-1 — convergent, not duplicated here). The two
axes are distinct and both true: exact rotation correct; universality incomplete.

## Exact-bytes verification results

1. **Zero remaining** exact `info@truckprovider.com` in `app/ lib/ db/ scripts/ tests/` post-patch —
   tree-wide scan including `.github` also clean.
2. **Exactly 41 replacements across 31 files** — implementer's count claims verified to the line.
3. **Pure literal rotation machine-proven**: all 41 added lines contain the new address, all 41
   deleted lines contain the old, and after normalizing ONLY the email token the add/delete
   multisets are exactly equal — **zero non-email byte changes anywhere in the patch**. No logic,
   validation, query-shape, or rendering-behavior delta exists.
4. **Cross-surface consistency total**: seed producer (`scripts/seed.ts` insert), harness consumers
   (`simulate-lifecycle`, `runtime-conformance-harness`, `frontend-performance-audit`), e2e sign-ins,
   and unit fixtures all rotate to the same identity — no split-brain estate within swept scope.
5. **Preview-bypass decoupling verified**: `PREVIEW_DEMO_OWNER_EMAIL` is the separate identity
   `demo.owner.review@example.invalid` (`lib/auth/production-isolation.ts:4`) — the rotation does
   not weaken or strengthen the bypass mechanism itself, and the true seeded owner correctly remains
   bypass-ineligible (negative control semantics preserved and coherent).

## Semantic adjudications

- **Prepare-form fallback (the lone runtime surface)**: `synthetic.owner@example.invalid` is
  semantically CORRECT there — neighboring fallbacks are already explicitly synthetic
  (`SYNTHETIC-USDOT-000`, `SYNTHETIC-MC-000`, synthetic lessor LLC). The old literal was the
  production-shaped outlier in an otherwise synthetic default estate; rotation improves coherence.
  No runtime semantics expansion: same fallback role, same field, same type.
- **Legal-document fixtures**: carrier email appears in generated documents only as fixture data;
  certification evidence carrying `@example.invalid` is exactly the doctrine's intent. No legal
  semantics expansion — contract logic, validation, and rendering behavior byte-identical.
- **Negative controls**: no intentional production-shaped canary input was converted — swept
  occurrences are owner sign-ins, owner lookups, fixture actors, carrier fallback. Convergent with
  ci-doctor's adjudications 1–3, independently reached.

## Observations (non-blocking)

- **OBS-1 reseed semantics**: the seed uses `on conflict(email) do update` — on a database
  provisioned BEFORE the sweep, reseeding creates a NEW owner row and leaves the stale
  `info@truckprovider.com` owner behind. Under the CTO reprovision doctrine (fresh provisioning at
  pin, canonical-name reuse prohibited) this is harmless for the binding run, but long-lived dev
  databases must be reprovisioned, not incrementally reseeded, post-sweep.
- **OBS-2 scope note**: the seeded owner full name `'Vlad Ursu'` is production-shaped but outside
  the email-sweep assignment scope; noted only for completeness, no action implied.

## Relationship to CI-SES-1 (universality)

This verdict does not contradict ci-doctor's FAIL-as-universal-closure. Residual identities
(`@synthetic.test`, `@example.com` in settlement-floor and other fixtures) are real and outside
this patch's exact scope. Certification closure of the email blocker requires either a follow-on
universality sweep or a scoped CTO adjudication — this patch is a correct necessary component,
not a sufficient one.
