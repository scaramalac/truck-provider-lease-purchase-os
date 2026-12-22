# Gate-C registration-closure audit — mission-1 scan-hardening baseline (code-health, 2026-12-21)

## Question audited
Does the Gate-C registration machinery enforce **registration closure** — fail-closed detection of
*unregistered* arrangement assistance — or does it only pin what is already registered (an F1
coverage-gap in the registration machinery itself)? Mission-1 directive: parameter matrices for
Gate-C registration quality.

## Method
Static reading of `scripts/gate-c-evidence-scan.ts` violation logic (lines ~1500-1545),
`scripts/gate-c-parameter-matrix-scan.ts` evaluation loop, and the 26 positive controls in
`tests/unit/gate-c-parameter-matrix.test.ts` (26/26 PASS re-verified on post-merge main 2026-12-21,
establishing the scan-hardening era baseline before the pluto isolation-repair landing).

## Findings — closure is mechanical, in two independent layers

**Layer 1 — scan-level closure (repo-wide, entry-independent).** Every exact-target SQL access in
the repository is compared against the evidence registry; any access without a registry match
produces a fail-closed violation by lane semantics:
- `unregistered_migration_fixture_access` — migration-owner fixture lanes
- `unregistered_conformance_oracle_access` — select-only oracle lane, incl. outside-conformance-suite use
- `unregistered_runtime_exact_target_access` — runtime/untrusted lanes, incl. ambiguous multi-lane reachability
- `unclassified_exact_target_access` — unrecognized static shapes fail closed rather than passing silently

Because the scan enumerates all repository files (not only pinned ones), a NEW file or NEW helper
touching exact-target tables violates immediately — registration closure does not depend on the
matrix knowing the helper exists. **The coverage-gap hypothesis is closed by construction at this layer.**

**Layer 2 — matrix-level parameter binding (entry-driven).** The parameter matrix binds what the
SQL hashes cannot: runtime parameter values, permission/role literals, email domains, call-site
inventories, helper-body semantic drift (bodySha256). 26 positive controls cover the dynamic-defeat
surfaces the lane's R1 doctrine enumerates: spread elements, IIFE inputs, factory-produced objects,
aliased invocation, mutable module-const arrays (push/index-write/splice/escape), lexical shadowing,
eval/new Function. Defeat-surface coverage for the arrangement surface is already mechanized.

## Residual open surfaces (named, bounded, non-urgent)

1. **Non-exact-target arrangement assistance**: helpers arranging only non-sensitive tables are
   outside registration scope by design. If doctrine ever extends registration to the non-sensitive
   arrangement surface, closure enforcement for that extension does not yet exist — a parameter for
   any future scope-expansion adjudication, not a current defect.
2. **Matrix entry-addition provenance**: the matrix is entry-driven, so matrix *growth* depends on
   humans adding entries when new helpers register. Layer-1 closure means an unregistered helper
   cannot silently exist — but a *registered* helper without a matrix entry would be parameter-unbound.
   No mechanical control currently forces matrix entry addition at registration time. Candidate
   scan-hardening implementation item: registry×matrix cross-reference — every registered
   arrangement/test-control edge whose SQL is parameterized must have a matrix entry or a
   matrix-exemption annotation. Small, mechanizable, same shape as the consumption-closure scan.
3. **Pluto re-pin landing watch**: the isolation-repair branch touches matrix re-pins; the 26/26
   baseline captured pre-landing makes any post-landing violation delta cleanly attributable.

## Verdict
Registration quality on current main is machine-enforced at both layers with positive controls on
the defeat surfaces. The scan-hardening implementation queue gains exactly one new mechanizable
item (finding 2: registry×matrix closure cross-reference), which is cheap and slots behind the
consumption-closure scan in the lane's post-certification queue.
