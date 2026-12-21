# Control-ID disjointness verification oracle — batch-assembly readiness (2026-12-18, code-health)

CTO assignment execution preparation (`control-id-collision-disposition-2026-12-18` item 3:
"code-health verifies pairwise disjointness post-composition"). The oracle is built and
validated before batch assembly so the verification step is execution-ready, not improvised.

## Artifact

`lane-evidence/code-health/tools/verify-control-id-disjointness.mjs` — usage:
`node verify-control-id-disjointness.mjs <composed positive-controls-journal-producer.mjs>`.
Exit 0 = pairwise disjoint; exit 1 = duplicates with exact identifier list; exit 2 = input
shape error. Emits registration count, unique count, and family census as evidence lines.

## Validation — both polarities reproduced

- **Positive control**: canon `positive-controls-journal-producer.mjs` at current tip —
  43 registrations / 43 unique / family census FM=43 — PASS exit 0.
- **Negative control**: the live collision composition (schema-v3 four-chain over current
  canon, the exact composition my recurrence alert documented) — 55 registrations / 51
  unique — FAIL exit 1 with duplicates exactly `FM-C40, FM-C41, FM-C42, FM-C43`,
  matching the manual analysis identifier-for-identifier.

## Posture on the CTO disposition

The ruling chose termination-by-construction (family-namespaced identifier spaces, `SV3-`
prefix for schema-v3 controls at batch assembly) — the construction-invariant option this
lane's alert analysis favored over per-recurrence renumbering. When ci-doctor publishes the
namespaced batch composition, verification is: oracle exit 0 plus a family census showing
the SV3 family present and disjoint from FM — a few seconds of mechanical work, already
tooled. The oracle does not itself enforce the SV3- prefix assignment (ci-doctor owns the
rename authoring); it verifies the outcome property the CTO ruling requires — pairwise
disjointness — which is the certification-relevant invariant.

Also noted for batch planning: reaper's provenance upgrade landed canonical-LF reproductions
for CR-DC-004/005/007R/008, closing the provenance caveat those candidates carried — batch
input accuracy continues improving ahead of assembly.

