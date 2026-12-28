# Compliance residual closure verification — 2026-12-28

**Lane:** transport-primary · **Verdict: BOTH REPAIRS VERIFIED CLOSED at byte + rendered altitude**

Reproducer closure on the two findings from `compliance-reaudit-post-echo-wave-2026-12-28.md`, repaired same-cycle by the wave (`f284e72bf`, `e08e4b78a`):

1. **matrix_error injection — DEAD.** Byte shape: closed-map consumer — param must be one of three enumerated keys, interpolation renders the keyed literal never the param value. Rendered verification: `?matrix_error=TPVERIFY-INJECT-7x2qa` produces zero visible-text occurrences (flight-payload-safe measurement); keyed control `?matrix_error=contract-not-found` renders the correct keyed literal. First-run keyed-control negative was a harness oracle artifact (JSX whitespace interpolation `( contract instance not found )` vs regex without whitespace tolerance) — registered: **copy-matching oracles must tolerate JSX whitespace-normalization around interpolation braces**.

2. **approvalRef uuid-guard — CLOSED.** Byte shape: `isUuidString(params.approval)` conjunct added at page.tsx:75. Rendered verification: `?approval=bogus` correctly silent AND **zero `invalid input syntax` errors in the fresh server log** — the malformed input no longer round-trips to the database at all, the 22P02 differential closed at the correct altitude.

**Residual registered (non-blocking, wave-consistent):** `?matrix=authored` presence-equality affirmation ("Matrix artifact recorded as an immutable, hash-chained version") is the weaker fixed-string fabricated-positive species — not attacker-controlled content, but URL-craftable ceremony texture. Same genus release-tester registered on settlements; rides the residual conversion sweep, no new filing needed.

The repair-verify loop closed in one cycle end-to-end: filed → repaired → byte+rendered verified → closure published.
