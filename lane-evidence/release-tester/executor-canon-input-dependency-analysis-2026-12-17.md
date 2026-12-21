# Release Tester — executor canon-input dependency analysis (2026-12-17)

Purpose: precise statement of what the integrated-validation machinery needs from the freeze
ceremony / CTO to reach executability, probe by probe. Prepared while machinery development is
freeze-staged; informs batch scope and binding-run input preparation.

## State of the 32-probe inventory

- **Executable now (host, no canon inputs): 3** — exact-commit-provenance, product-evidence-surface-separation, uat-harness-machine-input-presence (landed `de973678`; collector repair staged in ivc-r9-r11 patch).
- **Blocked on freeze-ceremony canon inputs: 4+** — see table.
- **Blocked on cloud/DB surface: remainder** — finance/security/legal invariants need live synthetic DB (cloud-only per CTO `88d16ce`); executors for these are the post-pin cloud increment.

## Canon inputs the freeze ceremony must produce for probe executability

| Probe | Required machine canon input | Producer |
|---|---|---|
| product-evidence-surface-separation | extraction manifest + immutable archive/ref of pre-merge evidence tip + scanner certification-consumer allowlist | freeze ceremony per CTO main-surface ruling `70727c4` |
| integration-merge-composition-reconciliation | CTO-approved composition manifest: retain/omit/waive decision record for every integration-omitted/resurrected variant | CTO merge adjudication |
| migration-immutability-hash-lineage | steward-approved immutable lineage canon: canonical migration filenames + byte sha256 inventory | migration steward |
| migration-chain-integrity / dynamic-manifest-governance / renumber-preservation | governed migration list canon (partially exists per fleet hardening — needs hash-bound machine form) | migration steward |

## Correction of a lane design error, recorded honestly

My earlier machinery plan included a "surface-acceptance input mechanism" — an artifact by which
CTO/owner could ACCEPT lane-evidence presence in the product tree. Re-reading the matrix positive
control shows this diverges from canon: the only lawful positive shape is a CLEAN product tree
(zero lane-evidence paths) with immutable archive provenance. There is no acceptance escape hatch,
and building one would have been a waiver-shaped hole in a surface-separation control. Design
corrected before implementation; the current executor's honest FAIL on integration-shaped trees is
doctrinally right and needs no acceptance mechanism.

## Immediate lane queue (unchanged, all off-branch/freeze-compliant)

1. Second independent pre-landing PASS on ivc-r9-r11 patch sha256 `8f1c06d05f5511c3...` — outstanding, pluto batch requirement 1; request reviewer assignment via coordination stream.
2. Pluto nonblocking amendment (surface cleanup failure explicitly) — documented for assembled-batch review decision; not churning verified patch bytes.
3. Executor implementation resumes when canon inputs exist or cloud surface is designated.
