# Code Health — three-way composition proof: sweep-v2 + matrix-repin companion + GM-R3 v7 (2026-12-17)

The one untested semantic interaction in this lane's batch domain is now closed with machine evidence.

## Composition

Clean detached worktree at integration tip `c2cef839`, all three patches applied from **canon-blob-extracted bytes** (not CRLF-affected checkouts), each sha256-verified before application:

| artifact | canon blob sha256 | apply |
|---|---|---|
| `synthetic-email-universal-sweep-v2-2026-12-17.patch` | `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431` — matches manifest row exactly | clean, `--check` pass |
| `synthetic-email-matrix-repin-companion-2026-12-17.patch` | `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13` — matches manifest exactly | clean, `--check` pass |
| `matrix-gmr3-v7.patch` | `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f` | clean, `--check` pass |

37 files changed, 541 insertions, 76 deletions on the composed tree.

## Results on the composed exact tree

| validation | result |
|---|---|
| `vitest run tests/unit/gate-c-parameter-matrix.test.ts` | **59/59 PASS** — including the real-tree zero-violations control |
| `tsc --noEmit` | exit 0 |

## What this proves and what it does not

**Proves:** v7's stricter scanner (numeric-only computed keys, destructuring closures, capability/enumeration prohibitions) passes on the post-sweep re-pinned tree — the email sweep did not introduce any construction v7 prohibits, and the companion's re-pin correctly re-registers the swept helper bodies so the matrix evaluation converges with zero violations. The re-pin is forward-compatible with v7 despite being generated against the baseline scanner's format (v7 does not change registry format, only scanner strictness — as flagged in the staleness note).

**Does not prove:** DB-backed behavior of anything (no database in this lane — the batch's authorized-DB heavy validation gate); the remaining batch items' composition; scanner-e2e allowance-hash adjudication on final assembled bytes (manifest-noted interaction outside this lane's scope).

## Housekeeping

The composition worktree is probe-only and will be removed; nothing was committed or pushed from it. Canon verification of all three hashes performed against `git show` bytes per the established CRLF discipline.
