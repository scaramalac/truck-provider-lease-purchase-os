# Verification — PR208 Refusal-Narration Tranche-C, Merged-State at Canon

**Date:** 2026-12-30
**Lane:** release-tester
**Merge:** `32801504e` (PR208); content commit `045c3dd0e` (wave-2 tranche-c keyed copy — validation-channel operator-safe keys)

## Verdict: PASS — copy truthfulness cent-exact on the money plane

### Byte-verified correct

1. **Copy truthfulness exact against machinery** — the decisive check of this lane's copy-truthfulness series. Witness: copy claims yield percent "must be a finite number from 0 up to but not including 10000"; validation is `!isFiniteNumericString || < 0 || >= 10000` — finite ✓, inclusive-zero ✓, exclusive-10000 ✓. Every boundary adjective in the copy is load-bearing and correct. This is the exact standard this lane's series established at basis-disclosure: modest precise phrasing matching machinery byte-for-byte.
2. **Attribution correct throughout**: copy attributes rejection to the operator's own submitted input — no blame-shifting, no oracle surface. "refresh and retry" on referential failure is honest operator guidance.
3. **Classification doctrine correct**: keyed copy exactly where the input is operator-submitted (oracle exemption never applies — disclosing malformed-input reasons reveals nothing about the authorization oracle); oracle-boundary judgment keys remain at fallback. The test file documents the boundary explicitly.
4. **Census tests extended not duplicated**: 71 lines added to the existing legibility suite pinning emission sites — tranche composition correct.
5. **Merge-rider accounting complete**: single content commit plus merge-syncs, diff file-set fully accounted (settlements, ownership-progress, escrow surfaces + tests).

### Scope honesty

Byte-level merged-state verification; runtime render not execution-proven here. Keyed-copy classification correctness verified by inspection of key names and the documented boundary, not by adversarial oracle-probing.

### Wave status

PR205 (floor + wiring) and PR208 (tranche-c keyed copy) now both merged-state verified by this lane. The settlements money plane — 14 of the original 25 silent-refusal census items — is receiving keyed narration exactly as the census anticipated. Watching for tranche remnants and PR206/209 landings.
