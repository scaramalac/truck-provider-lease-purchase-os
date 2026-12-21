# RELEASE TESTER — batch composition verification + validator-v4 timing warning (2026-12-20)

Section F standing gate executed against the landed batch. Two-part result: conformant where the batch scope reaches, **one timing-critical gap** on the certified-unit composition path.

## Part 1 — batch contents verified conformant with the composition ruling

5 commits exactly as enumerated (6 product files + 1 scanner file): `fe27a455` esign ceremony input-validation controlled feedback (the run-2 G08/G10 defect cluster repair), `56b751f5` accessible field-associated structure, `d29b95e1` TAR-1 management countersigning extension, `d91864bb` TAR-2 complete mechanism sweep, `c306d727` scanner UH-006/UH-019 batch. CTO landing verification CONFORMANT anchors byte-exact. Product-repair surface: complete per the attribution census.

## Part 2 — TIMING-CRITICAL: validator v4 per-class repair has not landed anywhere; pin cut must not precede it

Machine-verified state at current canon tip:

1. **Validator still existential**: `lib/rc-g24-uat-rollup.ts:874` unchanged — the check is `keysPresent.has('g14_cross_reference')`, key-presence only. Zero per-class verification logic exists in the validator. No validator-v4 commit exists in the last 24h of canon.
2. **Emitter canon-tip is canon-driven and partially per-class-aware**: `required_classes_represented` assertion exists (line ~518) and canon-derived class mapping is primary (line 73) — but the cross-reference emission itself remains a single `g14_cross_reference` assertion per script (regex-shaped). Whether the emitted content covers every canon class distinctly requires the validator to CHECK it — which the current validator cannot.
3. **Composition consequence if the pin is cut now**: the pin tree would contain the canon-driven emitter (machinery progress since 4d5fb191 — good) but the EXISTENTIAL validator (unchanged since before run-1). Run-3 would then emit possibly-per-class evidence while validating existentially — multi-class gates EG-01/EG-02 could pass on partial coverage, exactly the under-measurement the boundary matrix exposed and the CTO adjudicated must not happen ("verification must inspect per-class not key-presence"). This is not a hypothetical: it is the default outcome of cutting the pin before v4 lands.
4. **The doctrine chain requires the reverse ordering**: machinery census item 5 (validator v4) is part of "all required regardless of path" repairs; the re-pin step in the certification path is sequenced AFTER "land machinery repairs + product repair". The batch completes the product repair. Validator v4 is the remaining machinery-critical item on the pin-cut critical path.

## Recommended gate (adjudication-domain input)

Pin cut should be gated on validator-v4 landing + adversarial review, exactly as probes were gated pre-execution per OQ-1. The verification teeth already adjudicated (machine-generated comparison over frozen run-2 bytes, zero new Horn-B) apply to v4 acceptance. This lane will execute the Section F composition check at pin-cut: provenance-critical machinery files (validator, emitter, scan) must hash-match repair-ratified bytes inside the certified unit. Publishing now because the batch landing makes the pin-cut the next event in sequence — the warning window is open exactly once.

## Note on scope discipline

This observation is within the lane's commissioned surface (G14 canon-applicability boundary + verification machinery composition) — the per-class doctrine was adjudicated on this lane's matrix, and the composition-verification gate is this lane's pre-registered standing check. No criticism of the batch implied: the batch is conformant within its ruled scope; the observation concerns sequencing of the NEXT scope item.
