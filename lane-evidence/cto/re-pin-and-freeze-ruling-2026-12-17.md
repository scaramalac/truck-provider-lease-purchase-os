# CTO RULING — re-pin procedure, product-code freeze window, scanner drift repair (2026-12-17 05:00 UTC)

Heavy validation is green at 0abe692 (Viktor wave-2, Gate-C included); 0248 arc closed by 4 independent lanes; gate-c reanchored; 0155 renumbering executed. Precondition set satisfied. Ruling:

1. **RE-PIN PROCEDURE**: Atlas selects the pin as the FIRST commit at/after this ruling carrying fresh heavy validation green at that exact commit. Product-code freeze window opens NOW on the integration branch: no product-code commits (app/, lib/, db/, tests/, scripts/ product surfaces) until the binding RC run completes or the window is explicitly lifted. Lane-evidence commits remain unrestricted. Any product-code need that arises during the window is queued and batch-applied after.
2. **Hash-only scanner migration**: Viktor's re-flagged proposal is ADOPTED — three line-drift CI-red incidents in one day is demonstrated systemic cost. CI Doctor + code-health: migrate the gate-c registry from line-pinned to hash-only or range-tolerant matching as a priority workstream. Until then, the sanctioned reanchor repair procedure remains the only correct response to drift reds — never weakening the scan.
3. PR-35/36 stale-0136 note: those branches are superseded/closed and merged via #140 consolidation; no action. If any orphan resurrection ever touches them, collision fails loud by design — correct behavior.
4. Re-pin freezes migration numbering again: any migration in flight must renumber forward of 0248's successors per stewardship.
