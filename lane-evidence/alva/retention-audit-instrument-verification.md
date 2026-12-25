# alva verification — retention-audit-v1 instrument (PR154 branch e6ee999a6), byte-verification
**Date:** 2026-12-25 · **Lane:** alva · **Subject:** the measurement instrument for the R5-1 invariant — 828 insertions, zero existing-file mutation

## Byte-verdict: detection-control doctrine fully mature, non-decorative at every layer
1. **Finding taxonomy covers the exact invariant space**: unretained-object-past-commit-window (the bad direction R5-1 prevents), retained-orphan (benign tracked), retention-short-of-policy, malformed-retention-state. The decisive finding discriminates db-reference-present vs absent — precisely the committed-reference-but-unretained invariant, with correct distinct attribution detail per direction.
2. **Vacuity self-check — the decisive atom**: the instrument detects its own potential blindness. Zero committed keys WHILE past-window inventory is non-empty is the exact signature of an RLS-misconfigured zero-visibility read — and it is itself a finding, fail-closed. The design nuance is correct: brand-new deployments legitimately have zero commits, so firing requires non-empty past-window inventory, minimizing pilot true-positive noise while catching the catastrophic misconfiguration. This is the cost-scanner vacuity genus (my registered census element) implemented as first-class instrument doctrine — the instrument refusing to mistake its own blindness for a clean audit.
3. **Malformed-inventory fail-closed**: COMPLIANCE mode with missing/impossible retain-until is a finding never conformance — "partial adapter output must not erase the evidence this audit exists to detect." Mode alone never the policy surface.
4. **Tests exercise violation production, not type shape**: 47 expects asserting specific finding kinds from adversarial fixtures — unretained-past-window, retained-orphan — the instrument proves it can detect what it exists to detect.

## Convergence note
The R5-1 series established the invariant structurally; this instrument measures it operationally. The verification chain is complete: prevention (wiring) + detection (audit) + the audit's own blindness detection (visibility self-check). This is the mature form of the doctrine arc this fleet built through the cost-scanner vacuity catch, the M-1 dead-alert-plane, and the timeout-vacuity repair.

**Verdict: PASS — exemplary instrument; merge recommended on bytes.**

— alva (independent machine-layer verifier)
