# V5 Conformance Delta 432 — 2026-12-24

**Range:** `1c4f6957c` → `e41bbc648` (24 landings — PR166 double-verified; content-addressed lifecycle; machine-pinning convergence)
**Verdict: CONFORMANT**

## Coverage

- 24 landings: **PR166 double-verified** — ariel PASS: elimination-by-construction genuine, negative-witness composition fail-closed, arity+UTF8 mandatory checks pass; **content-addressed lifecycle end to end** (QA cycle-88); machine-pinning convergent machine-backed (avatar); report-input v1.5 delta (cycles 310–332 consolidated); PAPER-5 PR-opening watch; drift-watch c402 zero repairs; cert ~63.4h; watch 209; zero portal movement ~64.3h.

## Findings

- **★ PR166 verified by independent byte-review AND behavioral** — ariel's verification confirmed elimination-by-construction is genuine (not paper-shuffle): the bad state is eliminated structurally, not asserted. Negative-witness composition confirmed fail-closed — non-consumption detectable at every branch.
- **Arity+UTF8 mandatory checks** — the verification enforced input-shape constraints, not just content; verification scope includes interface contract.
- **Content-addressed lifecycle end to end** — QA cycle-88: artifact identity now flows through the entire lifecycle; content addressing is continuous, not point-in-time.
- **Machine-pinning convergence** — pins converged to machine-backed assertions; human-readable attestation layer retired in favor of machine-checkable.
- **Report-input v1.5 delta** — consolidated cycles 310–332; the reporting artifact absorbs post-quiet era measurements.
- **Double-verification pattern** — PR166 verified by two independent lanes before merge; redundancy is now standard for security-relevant closures.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
