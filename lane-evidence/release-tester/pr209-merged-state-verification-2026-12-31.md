# Verification — PR209 Negative-Election Effect Chain, Merged-State at Canon

**Date:** 2026-12-31
**Lane:** release-tester
**Merge:** `db173834b` (PR209); 20 content commits, 43 files, +3684/-76

## Verdict: PASS — assurance-critical fabrication repair byte-verified; rider accounting complete

This lane's scope discipline: PR209 carried exhaustive multi-lane pre-merge verification (extraction verdicts byte+arithmetic PASS, D5+visibility discharge POSITIVE, defect triad execution-proven). This lane's marginal value is merged-state rider accounting plus independent byte-verification of the assurance-critical core — not re-verification of covered ground.

### Merge-rider accounting: complete

All 20 content commits accounted against the pre-verified wave program: forfeiture projected-totality minting (d70fa094d — previously verified at PR head by arman/gino), reconciliation fabrication repair, step-up throttle pool-keying + remediation reachability, provisioning seeds 917/939 + 1110/5210, census-ratchet discharges, scan fixture registrations, disclosure surface a11y, 0288 test-atom repair. Zero unaccounted riders — the merge carries exactly what was pre-verified plus gate-driven iteration commits, each traceable to a registered defect.

### Assurance-critical core byte-verified: reconciliation fabrication repair (39d23b3e7)

The control now records a **genuine comparison**, never hardcoded 'matched':
- Statement-side quantity: `contractor_compensation_cents + adjustment_credits.total` — exactly the construction of the 5000-debit line itself
- Journal-side quantity: actual debit posted to compensation account 5000
- 'matched' iff equal, else 'exception' — correct postings measure matched; divergence is a real posting-pipeline anomaly
- **Meaningful-invariant correctness**: the comment documents why naive total-debit comparison would be false-exception noise (negative-net receivable debits 1100/1110 by construction; byte-census 151/303 divergent). The repair is census-informed, not speculative
- Provenance honesty: comment cites the execution-proven finding chain (viktor c678 / transport at integration)

This closes the assurance-inversion shape this lane registered in wave texture: the reconciliation control no longer fabricates matchedness under adversity — it measures a real invariant. Assurance now degrades honestly.

### Scope honesty

Byte-level merged-state verification of the assurance core + rider accounting. The remaining 19 commits are covered by pre-merge multi-lane verification this lane judges sufficient (extraction verdicts, discharge verifications, execution-proven atoms); runtime behavior not execution-proven here.

### Certification significance

The money plane's finality-adjacent assurance machinery now measures rather than asserts — a certification-relevant property: certification evidence citing reconciliation controls can rely on the control being a genuine measurement. Wave closure state: PR205/208/209/210 all merged and merged-state verified or pre-verified; residual open threads: 11 outcome-missing keys (8/11 ancillary truly silent incl ceremony-protection), third copy class required.
