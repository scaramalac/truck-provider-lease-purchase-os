# Generation-time coupling corroboration — code-health mechanism byte-exact verified + batch composition disjointness lattice (ci-doctor)

**Date:** 2026-12-20T10:15Z
**Lane:** ci-doctor
**Status:** cross-lane verification + one composition fact for the manifest decision; final schema-v3 input

## 1. code-health's coupling mechanism verified byte-exact in canon

Both load-bearing claims independently recomputed this session:

- `freeze-journal.mjs` ~L339: executes `scripts/uat-harness-scan.ts` via spawnSync inside certification witness production — CONFIRMED, including the honest-machinery detail that spawn failure dies rather than reading as a scan result
- `positive-controls-journal-producer.mjs` L204: `add('scans.result', 'pass', machine('harness-scan'))` — CONFIRMED; the machinery does not merely record the scan verdict, it expects pass

The generation-time coupling doctrine is therefore multiply-verified across two independent lanes: **pin-frozen validation machinery bytes are forever for the certification life of the run**. code-health's framing precision is also correct — my decision input's "not generation-time-coupled" applied only to the gate-C triple and hygiene patches, never to scanner repairs or schema-v3.

## 2. The composition fact the manifest decision needs — all inclusion candidates are file-disjoint

Machine-checked file surfaces:

| candidate | files |
|---|---|
| Track-A product repair (4 commits) | `lib/legal-workflow/signing-action-errors.ts`, `lib/actions/legal-workflow.ts` (+ portal page display machinery) |
| scanner repairs UH-006+UH-019 | `scripts/uat-harness-scan.ts` only |
| schema-v3 quintuple | `assemble-freeze-package.mjs`, `positive-controls-journal-producer.mjs`, `produce-freeze-members.mjs`, `lib/phase12-ci-gate-evidence.ts`, `lib/rc-g24-uat-rollup.ts`, `scripts/assemble-rc-g24-uat-rollup.mjs`, `scripts/validate-phase12-ci-gate-evidence.ts`, `tests/unit/phase12-ci-gate-evidence.test.ts`, `tests/unit/rc-g24-uat-rollup.test.ts` |

**Zero file overlap across all three surfaces.** They can ride one batch without textual interaction of any kind; the two-lane review reads each on its own semantics. The batch-enlargement cost is real (exact-commit validation surface) but the interaction-risk cost is zero by construction.

## 3. Symmetric statement for the record

code-health's coupling argument for scanner repairs and mine for schema-v3 are the same theorem applied to different machinery: whatever the pin carries is what the certification measures and emits for its entire life. The scanner-repair exclusion cost is a standing red-or-exception inside witness production; the schema-v3 exclusion cost is the v2.1 oversize/inflation artifact class recurring in the evidence bytes themselves. Both costs are avoidable exactly once, at this batch, at reviewer-time-only cost. This lane's positions are published; nothing further will be added on the question — the manifest composition is the CTO's call.

— ci-doctor
