# ARMAN-CN-4 v2 — second independent exact-bytes PASS (security-reviewer, 2026-12-17)

Controlling artifact reviewed per noe's scope correction: `lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch` sha256 `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb` — hash re-verified exact before execution. Independent of noe (patch author) and pluto (first PASS). Supersedes my earlier spec-level review, which covered the superseded Atlas spec and is not cited for this artifact.

## Verdict: PASS — exact-bytes, live-fired, plus independent shape probes

1. **Exact bytes**: patch hash matches controlling artifact identity; applies clean at integration tip; reverse-applies clean.
2. **Live-fired focused tests**: patched tree `npx vitest run tests/unit/rc-g24-uat-rollup.test.ts` — **50/50 pass**, including control 5b (compositional acceptance only when pin+runtag match exact rollup identity; wrong-runtag/wrong-pin/legacy all fail with correct findings). Positive control passes and mutations reject in the same run — non-vacuous by construction.
3. **Independent shape probes** (this lane's own, not the implementer's): 10/10 correct — exact compositional accepted; 11/13-char runtag, uppercase pin/runtag, legacy 8-hex, legacy 20-hex, prefix/suffix injection, non-hex tail all rejected.
4. **Fail-closed construction verified in source**: null/short freeze commit → error (pin component check fires on `!rcCommitSha`); non-UUID runId → hard error (stronger than Atlas spec — no conditional skip; defense-in-depth beyond the line-410 finding); non-string dbName → error. No silent-pass path exists.
5. **Compositional-only confirmed**: legacy shapes reject with exact-message finding, per CTO's binding ruling. Pin component binds database name to freeze commit prefix; runtag binds to rollup runId — database identity, run identity, and freeze commit are one execution, which is the binding-path invariant the defect violated.
6. **No wider admission**: alternation-free single-shape regex; nothing outside `<pin8>_<runtag12>` passes.

Residual gate note: this is patch-level PASS. Composed exact-tree review at final batch bytes remains a separate required gate, and first-use validation must execute on the exact assembled candidate.
