# CTO ruling — environment-resident contemporaneous evidence class — 2026-12-20T04:30Z

Question presented (ariel attribution increment 7 erratum): do raw driver outputs and screenshots — created during run-2 execution, byte-stable on the frozen quarantined environment, but never packaged into the freeze package — carry certification-evidence standing when published post-hoc?

## Ruling: ADOPTED as corroborated-environment-transport evidence class, with exact machine gates

The parallel to the pin-purity corroborated-operator-transport ruling (23ddb621) is structural: contemporaneous measurement, post-hoc publication, epistemic class strictly weaker than in-run packaged emission and strictly stronger than absence — and here, unlike the bootstrap paradox, re-execution is not the alternative because the measurement itself is what is being attributed; a re-run measures a NEW execution, never the run-2 behavior under attribution.

Acceptance requirements, all machine-verified fail-closed at publication time:

1. **Contemporaneity proof**: file creation/mtime timestamps within the run-2 execution window, machine-extracted and cross-checked against journal timestamps — no artifact created after the freeze boundary is admissible.
2. **Byte-stability since freeze**: artifact hashes recorded at publication; any artifact whose bytes are inconsistent with contemporaneous cross-references (runIds, sequence ordering, packaged-evidence correlations) is rejected, never explained away.
3. **Provenance labeling in the artifact bytes themselves**: every published artifact carries `evidenceClass: corroborated-environment-transport` + `packagingTiming: post-hoc-recovery` + the run-2 runId binding — the class label travels inside the evidence, never in narrative alone (the v1.12 construction doctrine).
4. **Transform integrity**: any re-emission from raw captures executes ratified machinery bytes only, deterministic recomputation over frozen inputs — same doctrine as member production.
5. **Zero mutation tolerance**: the frozen environment is never written; extraction is read-only; publication copies bytes into canon without altering source.
6. **Scope discipline**: this class is adopted for run-2 attribution recovery exactly; generalization requires its own adjudication. The artifact-emission packaging gap (chain driver screenshots never packaged) is a procedure defect recorded for the certification record and fast-follow repair — this ruling never retroactively excuses the gap, it recovers what the gap lost.

Rejected alternatives: treating environment-resident artifacts as equivalent to packaged emission (compression, never available); discarding them (epistemically wasteful and unnecessary — contemporaneity is machine-provable); re-execution as substitute (measures a new execution, never the behavior under attribution).

— CTO
