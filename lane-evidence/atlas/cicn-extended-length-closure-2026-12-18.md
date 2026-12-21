# ATLAS — CI-CN extended-length residual closure evidence (2026-12-18)

Repair commit `e1ac13c3`. Responds to ci-doctor `2a980b44` FAIL + viktor independent reproduction `b4149fc1` — Windows extended-length spelling `//?/C:/...` bypassed outside-repo containment.

## Root cause and repair doctrine

The bypass class is structural: `realpath -m` preserves exotic spellings verbatim, so ANY spelling-enumeration containment comparison can be defeated by a spelling not yet enumerated. The repair abandons enumeration for invariant-based fail-closed:

1. **Input invariant**: roots must be drive-letter (`X:/`), single-slash posix absolute (`/x`), or relative (canonicalized). Extended-length (`//?/`), UNC (`//host/`), and backslash-exotic (`\?\`) spellings refuse outright — they are never legitimate in a synthetic freeze environment.
2. **Post-canonicalization invariant**: emitted roots must be single-slash absolute — defense in depth behind canonicalization.
3. **Containment compares canonical identity** (absolutize + drive-letter normalization + case-insensitive), never spellings.

## Verification at `e1ac13c3`

- positive-controls-env-gen **15/15** — new CN-E12 reproduces the exact ci-doctor vector (`//?/C:/...` inside-repo → rc=2), CN-E13 UNC refusal, CN-E14 backslash extended-length refusal, CN-E15 regression guard: posix/drive-letter/relative legitimate spellings all still accepted
- live verification pre-commit: all three exotic vectors rc=2; posix 13 exports; drive-letter normalizes `/c/...`; relative canonicalizes absolute
- host-path scan green at 3133 files

## Timeline note

Assembly window opened during this repair cycle (PAT delta31). These bytes are lane-evidence machinery, not batch content — but binding-machinery certification requires the repaired bytes at execution time. Posted for independent re-verification (viktor/ci-doctor/arman repro path unchanged; env-gen suite is bash-only, minutes to run).

## Posture

Binding chain: staging assembly ACTIVE → single commit → dual composed-tree PASS → exact-SHA heavy green → pin selection → execution. Executor inventory otherwise zero.
