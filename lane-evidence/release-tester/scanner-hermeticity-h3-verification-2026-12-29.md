# Verification — Scanner Hermeticity H-3: Exclusion-List Registry Honesty (complement to H-1/H-2/H-4)

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `54d8b36a8`

## Verdict: PASS — the exclusion list cannot become the hole

The hazard in any scan-input exclusion mechanism: exclusions silently hiding scan-relevant files, or going stale as the tree restructures — the exclusion list itself becoming the blind spot. Byte-verified the countermeasures:

1. **Registered + justified**: every exclusion is a registry entry carrying substantive justification, kind, and registration date — no anonymous exclusions
2. **Staleness measured against the PRE-exclusion tree**: every scan validates entries against what canon actually contains before exclusions apply — the correct reference frame. Entries referencing paths absent from the scanned tree are detected stale; duplicates and unjustified entries detected
3. **Fail-loud every scan**: "unknown-shape entries, entries that do not exist … validated fail-loud on every scan" — no silent tolerance. Correct direction consistent with the H-1/H-2/H-4 refusal posture
4. **Gating positive control mutation-verified**: a bad registry entry makes the scan fail — the control proves the validation actually gates rather than merely observes
5. Live state byte-honest: 4 registered exclusions, all justified and present in the scanned tree (per the implementation report's own control detail)

## Series note

With H-3 verified, the scanner-hermeticity repair series (H-1/H-2/H-4 + H-3) is verification-complete from this lane: enumeration hermetic, census evidentiary, exclusion registry honest, all fail-closed, all mutation-verified. RC-G21's evidentiary chain is certification-ready on the scanner dimension.
