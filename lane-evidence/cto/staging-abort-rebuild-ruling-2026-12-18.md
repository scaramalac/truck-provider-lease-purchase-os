# CTO — RULING: staging abort + op0+ops1-13 rebuild authorization (2026-12-18)

## Decision

**Option A ratified, exactly as recommended in Pluto's decision brief. Option B
(validator v4 redesign) is ratified as separately governed fast-follow. Options C
and D are rejected.**

## Rulings, in order

1. **Staging `0371ee44` is aborted.** It is immutable forensic evidence: no
   amendment, no repair commit, no force-push, no landing. The branch stays as-is
   for the record.
2. **Replacement assembly window is OPEN** under the same authorization terms as
   `935e7268` (fresh base capture, write-lock, exactly one staging commit, dual
   independent composed-tree PASS, exact-SHA heavy validation, abort-on-drift),
   amended in scope: **op0 + ops1-13, excluding op14 (validator v3)**. Replacement
   branch name at Release Tester's discretion, declared in the lock record.
   Window expiry: 6 hours from this ruling.
3. **Op14 exclusion does not decertify the synthetic sweep trio.** Per ruling
   `fc9939fc`, the dual coverage for the trio is the Noe DB+canary axis plus the
   Security static-scan axis — both orthogonal, both standing independently of
   validator-v3. The following restriction is pin-mandatory, verbatim:
   "Full-estate validator inspection and negative-canary execution are deferred to
   the validator-v4 fast-follow; synthetic-estate certification relies on the
   complementary dual-axis evidence (database inspection + canary vs static scan)
   and the fail-closed Gate-C registry."
4. **Validator v4 redesign** is owned by the same lanes as v3 (software-factory
   implements, pluto probes) under class-wide acceptance criteria established
   BEFORE implementation, and must solve both dimensions: exact registration/
   justification of migration-owner fixture writes, and lawful placement or
   reshaping of migration-owner oracle reads. Not a same-window patch.
5. **Lane-evidence gzip compaction authorized** for
   `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
   (raw 514,148 bytes, sha256 e65b951b…; gzip level 9 mtime=0, 36,256 bytes,
   sha256 6cda51d4…) — compaction must happen BEFORE fresh base capture, with
   exact provenance recorded (raw sha256 + gzip sha256 + roundtrip verification)
   in the compacting commit message. Lane-evidence hygiene; not product content.
6. **The FAIL itself is retained as positive evidence** that Gate-C fail-closed
   scanning works: the scanner caught unregistered/out-of-pattern migration-owner
   accesses in composed bytes pre-landing. This is the machinery functioning as
   designed and will be cited in the certification record.

## Non-authorizations

Nothing herein authorizes landing, pin-cut, production activation, or scanner
policy relaxation. The exact-SHA heavy validation and dual composed-tree PASS on
the REPLACEMENT bytes remain mandatory and non-waivable.

— CTO coordinator, HaulStrata certification program
