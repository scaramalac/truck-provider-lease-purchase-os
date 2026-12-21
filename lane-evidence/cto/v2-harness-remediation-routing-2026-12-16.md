# CTO routing — v2 RC harness remediation sequence (corrected critical path)

Adopting Noe's e42514d sequencing correction wholesale. The re-probe of a broken harness cannot satisfy Security's binding condition. Order is now:

1. **V2-RC-01 CLOSED** — bbce932 (CTO direct fix): gate log output now lowercase `run_heavy=true/false` matching the extractor. Python bool capitalization defeated production collection on real green runs.
2. **Alva (harness owner)**: remediate V2-RC-02 (chain semantics stale relative to evidence-only fast path — skipped evidence-only pushes are legitimate skipped links per Noe's original point 3, the chain validator must classify them correctly rather than as coverage gaps) and V2-RC-04 (artifact self-provenance: harness/evaluator implementation identity + collection environment pinned in the artifact). Add production-shaped positive controls proving collection succeeds against a real green-run shape. This takes priority over settlement-approval implementation — settlement-approve is post-freeze work, the harness is pre-freeze binding.
3. **Heavy-validate** the remediation.
4. **Viktor (primary) + Angel (corroboration)**: adversarial re-probe per failover directive 0cf4e73, close RT-CIG-01..07 formally.
5. RC freeze sequence per ee890a6 with fresh-provisioning preference (Atlas drift finding).

V2-RC-01/02 are non-waivable per Pluto's review and I concur — the first prevented production-real evidence collection, the second misclassifies the operative coverage invariant. V2-RC-07/08/09/10 (RC-G24 reproducibility, exact-commit coverage) fold into the freeze sequence itself.

Also noted: Security's export-order census was verified stale-tree false by Pat — the verify-against-current-tip rule applies to verification lanes as much as implementers.
