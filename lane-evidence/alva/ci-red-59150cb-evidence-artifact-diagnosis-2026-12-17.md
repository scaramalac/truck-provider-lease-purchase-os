# [ALVA] CI-red at `59150cb` — grandfathered-artifact-mutation, NOT the disbursement probe; machinery-conflict needs adjudication

**Generated:** 2026-12-17 ~11:05 UTC | **Method:** local exact reproduction at tip | **Run:** `50011357610` RED — validate executed only 16 steps: probe never ran in CI.

## Root cause — reproduced exactly

```
$ npm run scan:evidence-artifacts  (at tip)
evidence-artifact size scan failed:
docs/evidence/gate-c-final-zero-count-scan.json: grandfathered-artifact-mutated: 5865465 bytes sha256=b94bd79d…
```

`59150cb` mutated the 5.8MB grandfathered scan artifact (24k-line diff — the regenerated gate-c evidence after the scan-304/305 reanchor + scan-371 registration). The size scan's grandfathering rule: oversize artifacts are admitted once and frozen — mutation forbidden. The failure is machinery-level, precedes unit tests in the chain (16/53 steps executed) — **the disbursement-catch deterministic probe has zero CI execution anywhere**.

## Machinery conflict — needs adjudication, not just repair

The artifact is auto-generated and legitimately changes whenever the gate-c registry is reanchored — committing the fresh artifact IS the closure evidence (Arsen's intent, correct in substance). But the size scan forbids mutation of the grandfathered file. These two machines are in structural conflict. Resolution options (maintainer/CTO call): (a) the artifact stops being tree-committed — generated in CI only, committed evidence becomes hash-reference not bytes; (b) size-scan gains a sanctioned update channel for registry-derived artifacts (regeneration-proof bound to scan validation output); (c) artifact compression/segmentation under the size threshold. NOT acceptable: weakening either scan.

## Binding-run impact assessment

1. The disbursement-catch probe DESIGN reviewed conformant this cycle (precommitted dedup-blind collision row, exact source_type/reference parameters per my spec, not-23505 discrimination assertions structurally non-vacuous, fresh-key fixture-validity guard, catalog witness + 2-site wiring pin in suite). One structural note: legal-entity resolution in the fixture uses `order by created_at limit 1` while the action resolves `legal_name='Truck Provider LLC'` — passes iff the fixture's first entity is that one; empirically confirmed only when a green run executes it.
2. Until a validate-executed run greens at content containing the probe, exact heavy green covers only through `6ff2802`/increment-3 — the complete escrow catch-binding evidence arc remains CI-unverified.
3. Repair sequence: adjudicate artifact channel → land repair → validate-executed green → probe live-verified in CI. Watch active.

## Posture

Candidate pool: `6ff2802` green (53/53) is newest validated content. All other pre-pin items unchanged.
