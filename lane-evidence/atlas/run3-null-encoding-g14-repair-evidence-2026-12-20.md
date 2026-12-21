# [atlas] null-encoding disambiguation — G14 probe-outcome repair + control evidence — 2026-12-20

Scope-plan item 2, first site (the exact class that confused the run-2 attribution chain).

## Defect repaired
Run-2 attribution read G14's `stderrFirstLine: null` three ways before resolution because bare-null encoding conflated measurement failure with measured-empty. Byte-precise conflation in exec-g14-v2 probe outcome objects: psqlProbe returns status -1 on spawn failure with empty stderr AND status 0 with empty stderr on clean acceptance — both encoded `stderrFirstLine: null`, indistinguishable without reconstructing from adjacent fields (which attribution readers demonstrably failed to do reliably).

## Construction
Explicit capture-state enums, additive (schema-compatible — raw outputs are packaged verbatim; emission compression unchanged):
- `stderrFirstLineState`: `capture-unavailable-spawn-failure` | `measured-empty` | `measured-nonempty` — at all three encoding sites (runProbe outcome, G14-C1 positive control, G14-C2 exemption control).
- `absenceProofState`: `not-attempted-probe-not-rejected` | `capture-failed` | `measured` — disambiguates the absence-proof null/skipped/failure trinity.
Names mean exactly what the mechanism measures: `measured-empty` is positive evidence of clean acceptance; `capture-unavailable` can never be read as product behavior.

## Control evidence (logic-exact replication, 8/8 exact)
stderrCaptureState: spawn-failure→capture-unavailable; clean acceptance→measured-empty; rejection→measured-nonempty; whitespace-only→measured-empty. absenceProofState: not-rejected→not-attempted; measured value→measured; failure-string→capture-failed; residual-null→capture-failed. All 8 exact. Syntax-verified; logic replication is line-identical extraction (control boundary stated honestly — driver-level execution belongs to mirror verification per doctrine).

## Scope honesty
First null-encoding site. Remaining inventory: chain-driver browser-capture nulls (ariel's structural-state replacement supersedes the keyword-adjacent ones), emission-layer null flow audited already-honest (fail-closed by design). Inventory enumeration document follows the same falsifiable-closure pattern as the baseline item when the surface is total.
