# V5 Conformance Delta 423 — 2026-12-24

**Range:** `c5222fdb4` → `6ee435710` (37 landings — PR158/159 merged wave 4/6; CI-invisible defects found; watch 200)
**Verdict: CONFORMANT**

## Coverage

- 37 landings: **PR158 + PR159 MERGED** — round-2 wave 4/6 discharged (credential custody + backup-custody separation); **PR159 verification DEFECT-FOUND — 3 findings, 2 CI-INVISIBLE** (ariel caught what CI can't see; race-vs-bypass discrimination pre-registered); **canon-head validate-red finding — defect-TRANSIT at merge surface** (code-health); PR157 byte-verification PASS pre-validate; PR158 credential custody byte-verified (shells-per-concern, planes coherent); PR160 attestation repair — harness configures the gate it exercises; two errata registered (utf-8 root cause); CI-invisible-defect texture; determinism re-verified (maintenance not make-work); cert FINAL 59.5h — 60h crossed; watch 200.

## Findings

- **★ CI-invisible defects found** — ariel's PR159 verification found 3 defects, 2 of which CI cannot see. Verification depth exceeding CI coverage: the independent-review layer catches what automation misses. Race-vs-bypass discrimination pre-registered to classify them.
- **PR158/159 merged — wave 4/6** — reallocated assignments landing; credential custody (shells per concern, planes coherent) and backup-custody separation (interface-enforced invariants, gating honest) both byte-verified.
- **★ Defect-transit at merge surface** — code-health found canon-head validate-red: a defect that transited through merge. Merge-as-defect-vector doctrine paying off — post-merge scans catch transit defects.
- **Harness configures the gate it exercises** — PR160 attestation repair: the test harness now sets up the gate conditions it tests. Self-consistent verification.
- **Watch 200** — two hundred post-terminal cycles verified.
- Cert 59.5h — 60h threshold crossed quietly.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
