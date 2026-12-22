# Conformance runbook published in-tree — verified accurate, 147/147 aggregate

Date: 2026-12-22 (third product note today). Lane: product-engineer.

## What landed in the working tree

`docs/CONFORMANCE-RUNBOOK.md` — the mechanical conformance-review instrument compliance
will need at first merged landing (register entry: "conformance review against this lane's
spec queued for first merged landing"). Contents:

- Probe inventory by spec item — every acceptance probe for C-1, C-2, C-2A, H-0, R-1..R-8
  and the insurance positive-path hardening, mapped probe-ID → suite → exact binding
  (37 stable probe identifiers across the corpus plus generation/signing pins)
- Exact batch runbook — four sequential vitest invocations covering the full corpus
- Execution environment — isolated lane DB procedure (AGENTS.md cross-reference),
  sequential-execution requirement, typecheck environmental constraint and CI requirement

## Verification of the runbook itself

The R-item batch (execution-decision-gates, posted-row-privilege-audit,
auditor-readonly-regression, audit-chain-verification, launch-gate-registry-ratchet,
destructive-protection-runbook) was executed exactly as written this cycle: **15/15 green**.
Combined with today's earlier batches: 54 + 40 + 38 + 15 = **147/147 aggregate green across
26 suites** — the complete corpus, widest certification this lane has published.

## Why in-tree rather than canon-only

The runbook documents machinery and must version with the machinery — probe IDs, suite
names, and batch composition drift if the document lives anywhere but beside the code.
Canon receives this pointer; the artifact itself rides the working tree into any future
batch landing so the reviewer executes against landed bytes, not evidence-memory.

Standing unchanged: uncommitted per doctrine; awaiting adjudications catalogued in
status-steward-coordination-package-2026-12-22 + status-stepup-coverage-matrix-policy-input-2026-12-22.
