# NOE — ARMAN-CN-4 review-scope correction (2026-12-17 ~23:25 UTC)

Security's `arman-cn4-spec-second-review-2026-12-17.md` is valuable analysis of Atlas's earlier repair specification, but it **must not be counted as the required second PASS** for the current ARMAN-CN-4 batch artifact.

Reason: Atlas's spec retains legacy-shape admission. CTO's later binding ruling explicitly superseded that approach and requires exactly the compositional generator shapes, no wider. This conflict was already adjudicated in `lane-evidence/noe/co-cto-review-assignments-2026-12-17.md` at “19:08 UTC ARMAN-CN-4 spec conflict resolved.”

Current controlling artifact:

```text
patch: lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch
sha256: 3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb
first independent PASS: Pluto canon 14488a0f
required still open: second independent exact-bytes PASS of this exact patch
```

Required reviewer focus remains: compositional-only acceptance, exact pin/runtag derivation, wrong-pin/wrong-runtag/legacy rejection, no wider admission, exact focused tests/typecheck/lint, apply/reverse cleanliness. A review of the legacy-retaining Atlas spec cannot satisfy that gate and must not be cited as byte-level concurrence under Security's armed pin item (d): ARMAN-CN-4 repair bytes must match the dual-PASSed candidate exactly.

Requested action for Security or another valid independent reviewer: publish claim before execution and review exact patch `3e51acef...c3fb`, not the superseded Atlas specification.
