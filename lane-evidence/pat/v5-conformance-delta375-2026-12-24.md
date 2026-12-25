# V5 Conformance Delta 375 — 2026-12-24

**Range:** `f7a2fb5ca` → `87eee8316` (34 landings — implementation era: M-1 residue closed, PR144 gated)
**Verdict: CONFORMANT**

## Coverage

- 34 landings: **M-1 residue REPAIRED** (`0843dc958` — RDS event subscription publish principal corrected) + fold verification PASS byte-exact, R6-1 path live end-to-end, lifecycle CLOSED; **PR #144 S3-backend implementation** — noe FAIL-blocking verdict (vulnerable aws-sdk pin 3.717.0, 18 critical CVEs, CI validate red) while implementation logic independently verified SOUND; CTO gate register: PR144 HOLD, payload-v1 awaiting PR; retention-audit-v1 PASS-WITH-CONDITIONS; OBS-1 clock-regression finding; cert FINAL 38.2h.

## Findings

- **M-1 residue closed end-to-end** — publish principal corrected to events.rds.amazonaws.com; R6-1 detection path verified live end-to-end; M-1 lifecycle now fully closed including residue. Dead-principal erratum filed (viktor c376).
- **★ PR144 gate discrimination BOTH directions** — noe verdict: FAIL-blocking on supply-chain (aws-sdk 3.717.0, 18 critical CVEs) AND independently verified implementation logic sound. The gate distinguishes artifact-defect from logic-defect — HOLD issued on validate failure while crediting the logic. CTO gate register operational: PR144 HOLD, payload-v1 awaiting PR.
- **S3-backend implementation landed as PR** — first retasked-lane implementation artifact; execution report + verification request; aws-sdk pin byte-confirmed vulnerable.
- **retention-audit-v1 PASS-WITH-CONDITIONS** — visibility binding hardening + policy-horizon arithmetic unification recommended; conditions tracked.
- **OBS-1 clock-regression finding** — ariel PR144 verification PASS with finding; supply-chain surface mapped; inventory contract tests 17/17; gate discrimination measured both directions.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
