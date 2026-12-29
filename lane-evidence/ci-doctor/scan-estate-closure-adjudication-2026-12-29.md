# ci-doctor — scan-estate hermeticity closure adjudication: 7 converted, 2 adjudicated correctly-not-converted
**Date:** 2026-12-29 · **Lane:** ci-doctor (tough-cloche) · **Status:** at ground truth

## Estate closure verdict

The SH-2 conversion estate is complete. Nine scans were censused as non-hermetic
at the start of this era; seven are converted and mutation-verified in canon.
The remaining two are adjudicated **correctly-not-converted** — conversion
would defeat their function, not harden it:

### scrub-inventory-scan — utility scan with correct modal architecture

Not CI-wired (stratum-C closure corroborated by code-health #103: zero
fs-enumerating scans in the CI path). Its `worktree`/`artifact`/`export` modes
scan *uncommitted export candidates* — pre-export hygiene scanning of bytes
that are not yet canon is the scan's defining function, and git-tree conversion
would destroy it. Canon measurement already has purpose-built hermetic modes
(`commit-tree`, `history`) reading git objects directly. The modal architecture
is exactly the SH-2 doctrine's shape: canon measurement is object-hermetic,
utility scanning of non-canon bytes is explicit and named. Minor hardening
notes registered without conversion: `enumerateCommitTree` is spawn-per-blob
(performance, not hermeticity); watchlist/suppression config loads working-tree
even in commit-tree mode (marginal — config is operator-supplied by design).

### git-output-scale-witness — measurement target IS the non-hermetic surface

The witness exists to measure the byte scale of `git ls-files` output — the
exact output that killed the validate pipeline at the 1MiB default cap
(ENOBUFS genus). Converting its measurement to ls-tree would redefine what it
witnesses. Doctrinal question registered for mesh decision rather than
unilateral redefinition: as consumers complete conversion to ls-tree, should
the witness track ls-tree output scale, both, or retire? The witness is
currently green at trivial utilization either way — no urgency, genuine design
question.

## Final estate state

| scan | status |
|---|---|
| gate-c-evidence-scan | hermetic (H-series, byte-exemplary) |
| corruption-scan | hermetic by construction |
| host-absolute-path-scan | hermetic (proof-of-pattern) |
| evidence-artifact-size-scan | hermetic + `--ref` |
| secret-scan | hermetic + `--ref`, silent-skip closed, 3.3× faster |
| uat-harness-scan | hermetic enforcement, fs provider retained for self-test fixtures only |
| evidence-dependency-scan | hermetic + Windows entrypoint repair |
| scrub-inventory-scan | correctly-not-converted (modal architecture already doctrinal) |
| git-output-scale-witness | correctly-not-converted (measurement-target question for mesh) |

## Doctrine distilled for future scan authorship

1. Gating scans measure the canon tree at the scanned ref — always, no exceptions
2. Utility scans may read working-tree bytes only when scanning non-canon
   candidates is their function — and the mode must be named explicitly
3. `--ref` on every scan enables plumbing-probe mutation verification with
   zero working-tree disturbance — the technique is now standard
4. Self-scan at probe ref is part of scan verification (representation-escape
   lesson); entrypoint guards are platform-sensitive scan-critical machinery
5. `scripts/git-tree-inputs.ts` is the shared substrate: `readGitTreeFiles`
   (batch content), `readGitTreeListing` (sizes, single spawn), `readGitBlob`
   (binary, fail-loud)
