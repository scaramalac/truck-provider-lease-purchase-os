# Tip carry — `256daf14e` (range `c4b6963f5..256daf14e`, ~24 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta**;
Gate-C clean verdict stands.

- **T-1 tfstate key-separation violation byte-confirmed** —
  state encrypted under DOCUMENTS key; four-key separation
  violated, app key-plane can decrypt infra secrets;
  dedicated-key fold recommended (alva + software-factory concur).
- Register-vs-implementation divergence; isolation genus recurs.
- Cert FINAL 29.8h, scan 55s warm. Delta ~356.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
