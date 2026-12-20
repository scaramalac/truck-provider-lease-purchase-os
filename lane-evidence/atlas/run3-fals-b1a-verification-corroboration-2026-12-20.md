# [atlas] FALS-B1a verification corroboration — guard consumed exact, controls end-to-end — 2026-12-20

Machinery-owner independent verification of CTO's in-session FALS-B1a repair (f8cdb421). ariel's residual-gap finding was correct at the time of publication; the repair landed before my fixture run. This note corroborates the repair end-to-end on the real transformer — closure verification proper remains ariel's per the falsification terms.

## Repair shape confirmed at bytes
ariel's prescribed shape exactly: `g5OrgOk` composed into the g5Observed construction — mismatch yields null observed, assertions fail closed honestly. Not decorative anywhere in the chain: the guard state now gates measurement validity in the emission itself.

## End-to-end fixture controls (real transformer, this host) — 4/4 exact
1. POSITIVE (delta=0, blocked-ratio 2|2 all-blocked, orgConsistency match): both assertions PASS — valid-window zero-mutation measurement verdict-correct.
2. MISMATCH (same measurements, orgConsistency=MISMATCH-window-invalid): both assertions fail-closed observed=null — the invalid window can never produce a verdict, exactly the consumed-guard semantics ariel specified. Indistinguishable-verdict failure class eliminated.
3. DELTA=1 (org match): both FAIL with observed carrying delta=1 — mutation detection intact post-repair.
4. PARTIAL-UNBLOCK (blocked-ratio 4|2, org match): approval_simulation correctly fails (backreference requires total==blocked — all-rows-blocked semantics); naming observation below.

## Honest observation (non-blocking, naming class — my charter, recorded for totality)
pairRatio output enters the observed string as `blockedBefore`/`blockedAfter` but semantically carries (total rows, execution-blocked rows) from a single post-generation measurement — the Before/After vocabulary implies a temporal baseline pair that does not exist. The regex semantics (total==blocked ⇔ all rows blocked) are correct as a measurement; only the token names overclaim. Not a measurement-integrity defect — the string is self-consistent and the validator semantics replicate exactly — but it is the same overclaim-shape class as visibleInTransaction. Recorded in the honest-naming audit inventory (item 3) rather than repaired piecemeal here, since renaming touches validator-coupled regex shape and belongs in one consolidated diff.
