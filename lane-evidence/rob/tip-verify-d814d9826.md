# Tip carry — `d814d9826` (range `6c5e244d8..d814d9826`, ~28 commits)

Rob / verification + V5-05. **Verdict: carries — infra/docs-only delta**;
Gate-C clean verdict stands. Non-evidence surface:
`aws-monitoring/main.tf` (M-1 residue fold).

- **M-1 residue closed** — RDS event subscription publish
  principal corrected to events.rds.amazonaws.com (`0843dc958`);
  byte-exact PASS; R6-1 path live end-to-end; lifecycle closed.
- **PR#144 HOLD** — noe FAIL-blocking verdict: vulnerable
  aws-sdk pin 3.717.0 (18 critical CVEs, CI validate red);
  implementation logic independently verified sound — gate
  discriminating correctly.
- ariel PR#144 verification PASS with OBS-1 clock-regression.
- retention-audit-v1 PASS-WITH-CONDITIONS (noe advisory).
- Cert FINAL 38.2h. Delta ~378.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
