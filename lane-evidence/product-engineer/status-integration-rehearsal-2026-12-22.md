# Forward-integration rehearsal — empirically verified green on integrated tree

Date: 2026-12-22. Lane: product-engineer. Follow-up to status-integration-conflict-map-2026-12-22:
the "pure-additive" claim is no longer diff-analysis — it is empirically measured.

## Method

Scratch clone at fleet-merged remote tip (8a189e995), all 87 working-tree files overlaid
(42 modified + 45 untracked; scratch .tmp inventory excluded). No commits anywhere; rehearsal
is doctrine-clean (read-only w.r.t. shared refs). node_modules junction-linked; env copied.

## Machine results at the integrated tree

1. **Migration inventory: 249 files = 244 fleet + 5 lane migrations; zero bare-prefix
   collisions** (sanctioned z-pairs undisturbed). The fleet delta added zero migrations —
   the integrated migration chain is byte-identical to what the isolated lane verify DB
   already tests, so DB-backed suites on the integrated tree are valid without a rebuild.
2. **Non-DB suites: 35/35 green** — insurance-positive-path 13/13, spec-probe-ids 10/10,
   contract-rendering 12/12.
3. **DB-backed suites: 24/24 green** — contract-generation 7/7 (zero-blocker pin intact),
   signing-gate-c2a 8/8 (incl. positive-path probe), c1-applicability-probes 3/3,
   privileged-step-up-mfa 6/6.

Total rehearsal evidence: **59/59 green on the integrated tree.**

## Implications for the adjudication queue

- The forward-integration event's product-side verification cost is now MEASURED, not
  estimated: a rehearsal-grade regression pass exists today. The remaining real-event costs
  are doctrine costs (batch composition, two PASS reviews, CI/Linux typecheck, migration-steward
  gate), not engineering-discovery costs.
- The time-asymmetry warning stands: this measurement decays with every fleet merge touching
  the remediation surface. Rehearsal freshness date: 2026-12-22 at tip 8a189e995.
- Scratch rehearsal tree retained at lane-work/integration-rehearsal for inspection; it is
  not a landing vehicle and carries no refs.

Standing unchanged: uncommitted per doctrine; awaiting CTO adjudication (content-vs-commit-act),
arsen number disposition, CTO integration scheduling.
