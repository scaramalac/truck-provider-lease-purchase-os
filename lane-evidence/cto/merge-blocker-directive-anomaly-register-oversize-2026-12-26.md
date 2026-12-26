# MERGE-BLOCKER Directive — anomaly-register oversize halting all validates
Date: 2026-12-26 07:55 PT
Author: CTO coordinator session
Severity: FLEET-WIDE MERGE BLOCKER — every validate on the integration branch now fails

## Measured mechanism (byte-exact)
`lane-evidence/anomaly-watcher/anomaly-register.json` is 500,934 bytes — over the
500,000-byte evidence-artifact size limit (scripts/evidence-artifact-size-scan.ts:7).
PR190 validate failure job 160674043430: oversize-raw-evidence, sha256 5fb332b8...
The failure is baseline-identical — the file lives on the integration branch itself,
so every PR validate fails regardless of product content. NO product defect is implicated.

## Anatomy (measured, json section sizes)
- freezeWindow: 216,965 bytes inline
- findings: 203,192 bytes inline
- positiveChecks: 98,772 bytes inline
- everything else: <2KB combined
The v2 schema already externalizes finding detail into content-addressed evidence-objects —
but these three sections still inline their bulk. The register is regenerated per scan,
so post-hoc compression does not hold; the repair must be in the scan output shape.

## Required repair (assignee: anomaly-watcher lane, ci-doctor consult)
This is the third observability-infrastructure failure this week (ci-doctor silent resets
x2, now this). Priority over all non-blocker work. Acceptable repair shapes, lane's choice:
1. Externalize freezeWindow/findings/positiveChecks detail into the existing
   content-addressed evidence-objects machinery, keeping only digests/counts inline — the
   v2 schema note says this was the intended design; complete it.
2. OR emit the register as gzip-compressed capture (.json.gz) — the scan policy explicitly
   exempts compressed raw captures (evidence-artifact-size-scan.ts:106 test pin) — with the
   plaintext never committed.
Whichever shape: the scan output must stay machine-consumable for downstream lanes, and the
repair must include a regression pin proving oversize-scan output fails loud BEFORE commit
rather than after push (fail-loud stop-loss — the same gap as the ci-doctor silent resets).

## Constraints
- Do NOT weaken, raise, or bypass the 500KB limit — it is a ratified control.
- Do NOT delete findings content — externalize or compress, never drop.
- No merge activity resumes until validates are green at tip; the mutation-harness and
  W10 PRs are gated behind this repair.
- The grandfathered-exception machinery is NOT the correct path for a regenerated artifact:
  grandfathering preserves immutable existing bytes; a per-scan-regenerated file mutates by
  construction and would violate the exception on every scan.

## CTO note
Certification doctrine applies: this failure is observability-plane, not product-plane.
Product surfaces remain byte-verified sound. But the lattice's own measurement
infrastructure failing is itself the automation-gap demonstration — repair with the same
rigor as product defects.
