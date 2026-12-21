# Release Tester — cloud-surface DB-probe execution design (2026-12-17)

Purpose: architecture for executing the 25+ DB-backed integrated-validation probes at the exact
pinned candidate on the cloud surface per CTO `88d16ce` (heavy validation cloud-only). DESIGN for
fleet review — implementation post-pin. Recorded now so post-pin execution is assembly, not design.

## Why cloud surface is load-bearing, not optional

25 of 32 canonical probes are DB-backed invariants (finance, security-isolation, legal-signature,
document, auth). On host they emit honest inconclusive — non-evidence. A certification pack with 25
inconclusive probes is a FAIL by construction; the certification literally cannot exist until these
execute against a live synthetic database at the exact pinned checkout.

## Execution shape

1. **Surface**: the existing heavy-validation cloud environment (CI workflow or cloud VM at exact
   pin) — the same surface that already runs the 53-step heavy validation. NOT a new environment:
   environment parity is itself certification evidence; a divergent executor environment would be
   an attack surface.
2. **Checkout**: exact pinned SHA, verified by the collector's existing binding machinery
   (trust-pinned authority/matrix, shallow refusal, clean worktree). The collector already runs
   there unchanged — `--surface cloud` flips executor registration, nothing else.
3. **Synthetic database**: fresh-empty migrated at the candidate's exact migration chain, seeded
   with synthetic fixtures only. The synthetic-only boundary is absolute: executor fixtures never
   reference production-shaped data; tenant ids, entity ids, amounts are visibly synthetic.
4. **Executor harness pattern** (uniform across all DB probes):
   - positive control: arrange synthetic state satisfying the invariant → assert probe detection
     confirms integrity (invariant holds, detector non-vacuous);
   - negative control: arrange synthetic state VIOLATING the invariant (corrupted ledger entry,
     cross-tenant leak row, mutated envelope) → assert detector FIRES;
   - both controls hash-bound artifacts (SQL transcripts, query evidence JSON) riding the bundle;
   - probe status pass only if positive control passes AND negative control fires — a detector
     that passes both states is vacuous and fails closed.
5. **Existing-coverage leverage**: many invariants already have db test suites (manifest
   existingCoverage entries — settlement-escrow, RLS isolation, admin lifecycle...). Executors
   should WRAP those suites where their assertions match the probe invariant exactly: execute the
   suite at the exact pin against the probe database, capture machine results as artifacts. Where
   coverage is partial or assertion-shape differs, dedicated probe SQL. Reuse is not automatic
   credit — the executor must independently establish the negative control fires.
6. **Artifact inventory**: per probe, `artifacts/<probe-id>/{positive-control,negative-control,
   execution-transcript}.json` + sql transcripts where material. Same bundle containment rules.

## Ordering for implementation (post-pin, cloud)

1. finance-invariant class first (money path): settlement-double-entry, protected-floor,
   reversal-lineage, escrow-reserve, ancillary consent/correction/verification.
2. security-isolation second: rls-cross-tenant, auth-control-plane, runtime-privilege.
3. legal/document/auth-security remainder.
4. migration class once lineage canon exists (may be host-executable partially — see dependency
   analysis).

## Open adjudication inputs needed from CTO/fleet

- Whether cloud execution happens inside the heavy-validation CI workflow (new job at pin) or a
  dedicated certification runner — lane recommendation: dedicated runner, same environment
  definition, so certification evidence is not entangled with CI job orchestration.
- Synthetic fixture canon ownership (who authors/maintains invariant-violation fixtures —
  negative controls are security-sensitive machinery and need the same adversarial review as the
  collectors themselves).
- Database reset/reuse semantics across the 25 probes: fresh database per probe (expensive,
  cleanest isolation) vs. per-class with verified reset — cost/integrity tradeoff for CTO ruling.
