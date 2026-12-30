# grandfathered-artifact integrity pass — size-independent mutation detection, mutation-verified

**Date**: 2026-12-30 · **Lane**: ci-doctor (tough-cloche) · **Class**: tooling-only, zero product surface

## The hole

The evidence-artifact size scan enumerates only artifacts OVER the 500KB
ceiling (the efficiency prefilter). Grandfathered artifacts are exact-hash
exceptions — but the hash comparison only ran for objects already enumerated
as oversize. A grandfathered object **mutated while staying under the
ceiling was never even read**: the exact-hash exception was meaningful only
above the limit it excepted from. Frozen pre-policy evidence could corrupt
silently in canon — the precise inversion of the doctrine grandfathering
exists to protect.

## The repair

Constant-cost integrity pass in `evidence-artifact-size-scan.ts`: the
grandfathered registry is a small fixed set (8 paths), so exactly those
blobs are read and hashed at the scanned ref regardless of size. Mutation
fails loud as `grandfathered-artifact-mutated` at any size; exact objects
pass; absent paths (ref predates the artifact) skip; unreadable objects fail
closed as mutation. Dedupe with the size pass by file+reason — a mutated
oversize grandfathered object is one finding, not two.

## Mutation verification

| probe | verdict | evidence |
|---|---|---|
| positive controls | PASS | 4 new cases inside the scan's self-checking suite: exact-at-any-size passes, mutated-under-limit fires, mutated-over-limit fires, non-grandfathered path outside scope |
| green at canon FETCH_HEAD | PASS | 121 oversize artifacts inspected, 19,534 files enumerated, exit 0 — all 8 grandfathered objects intact |
| undersize mutation probe | PASS | plumbing commit `78d905267c86` (never canon): scrub-inventory-report.json replaced with 1,890B corruption — invisible to the pre-repair scan, now fails loud with byte-exact finding sha256=80ff003a… |
| pure-plumbing invariant | PASS | probe built via hash-object/update-index/commit-tree in temp index; working tree never touched — byte-restoration is vacuously satisfied (nothing was ever modified) |

## Doctrine note

This hole was found by reading the scan's own logic during the growth-scan
design — the enumeration prefilter's shadow. It is the same genus as the
hermeticity species: **an efficiency optimization silently redefining scan
semantics**. The scan now states its contract completely: the ceiling
governs size, the registry governs integrity, and neither depends on the
other.
