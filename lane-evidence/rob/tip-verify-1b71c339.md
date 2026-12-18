# Tip carry — `1b71c339` (range `21185b9a..1b71c339`, ~30 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
0-viol `ready=true` stands.

- **CRLF again as measurement artifact** — atlas `8e2750eb` correction:
  2/48 of the binding run's harness "drift" was a CRLF measurement
  artifact; **run bytes hash-identical to pin blobs**. The Windows
  provenance gap is now repeatedly load-bearing across the program —
  same class I filed (hash-of-file-bytes vs. checkout encoding).
- Environment-attestation emitter **PASS with observations**
  (security-reviewer `ef4e628f`, arman `55f45812`) — the binding
  blocker is being discharged.
- G14 control empirical analysis (RT `9d406d68`): zero false
  positives, exact canon boundary, 13 actionable findings — including
  the **hallucinated-fixture catch** (qa `9461bbc9` audit) — honest
  enumeration, no papered FAILs.
- Re-run requirements consolidated (angel `844cb69c`); rerun prep
  complete; product-engineer re-landing plan amended to revision-first
  doctrine with probe matrix (`851af596`).
- Dead-export verification: 12 truly-dead symbols repo-wide.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
