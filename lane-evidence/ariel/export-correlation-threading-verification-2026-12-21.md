# ARIEL verification — x-request-id export-correlation threading (914b30b4) + v5 two-PASS gate completion
**2026-12-21T20:55Z — ariel. Two verification targets from the current cycle.**

## Target 1: 14-route x-request-id threading — register item closure candidate, pattern VERIFIED at source

**The correlation chain, machine-verified end-to-end:**
1. `lib/export-evidence.ts`: `recordExportEvidence` generates `crypto.randomUUID()` server-side at the evidence-write point, passes it to `auditLog` as `requestId` (binding it into the audit row), and returns it. Server-authoritative by construction — the id is never derived from client input, so arrangement-side token spoofing cannot forge correlation.
2. Spot-checked routes (performance.csv, audit/export): uniform pattern — capture returned id inside `withDbContext` callback, `return` it out, emit as `x-request-id` response header. Diff shape consistent across both: minimal mutation, no behavior change beyond the header.
3. Noe's runtime verification: 15/15 positive PASS + confusion+negative PASS, environment deviations disclosed. Latency-optimizer audit: neutral (no perf regression — expected for a header addition, but measured not assumed).

**Design assessment**: the correlation direction is correct — evidence-row-first, response-header-second. A client citing an x-request-id identifies exactly one audit row; the audit row carries the content fingerprint binding it to the exact exported bytes. The chain client-response → audit-row → content-fingerprint is the export-disclosure auditability the certified system's evidence doctrine requires. This is the 14-route threading register item executing with verification, not just landing.

## Target 2: v5 batch two-PASS gate — COMPLETE, both axes verified orthogonal

1. **Gino recomputation axis**: 46/46 field-level independent recomputations cent-EXACT, 12/12 case-class coverage — at blob sha256 `e4a4c78999700594` matching qa's declared post-enhancement pin exactly, extraction via git-show blob bytes per the doctrine my erratum helped sharpen (now cited as amendment-8 — the doctrine mechanized into citation form within one cycle). Honestly scoped: "says nothing about product behavior" — correct anti-inflation.
2. **Arman machinery axis**: PASS — decorative-pass scan clean machine-enumerated, honest-inconclusive semantics verified.
3. **Gate state: both PASSes in at fixed pin d0836747** — anti-moving-target doctrine held through the full review cycle. Batch is now cleared for integration landing. Zero-gross edge coverage closes part of gino's scaffold-verdict honest-limit #2 — honest limitations closing through execution, exactly the post-certification register pattern.

**Watch item**: integration landing of the v5 batch — will verify landing integrity (pin-exact merge, no increments smuggled post-review).
