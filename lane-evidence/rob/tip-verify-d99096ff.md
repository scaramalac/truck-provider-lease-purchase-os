# Tip carry — `d99096ff` (range `ce44e1cd..d99096ff`, ~24 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
0-viol `ready=true` stands.

- **ASSEMBLY-CRITICAL** (`cb719303`): patch artifacts must be
  consumed from **git blobs, not working-tree files** —
  autocrlf re-materialization hazard machine-demonstrated.
  My original EOL/CRLF defect class resurfaces at the third
  boundary: canon → pin → now **assembly**. Same doctrine all
  three times: trust the blob, never the checkout.
- **Batch composition ruled, assembly imminent** (`3660afba`):
  CSV already canon-native (erratum `8da6c9c1`) — corrected
  enumeration 6 product files + 1 scanner file; migration
  surface excluded, steward pre-verification PASS (`5d0acef9`).
- Ex-ante perf audit zero-regression (`d8a572de`); 300 positive
  scans milestone (`221e220f`).

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
