# Addendum — v7 hardening proposal: accommodated-test environmental status (2026-12-18, code-health)

Corrective supplement to `gate-c-parameter-matrix-scan-v7-hardening-proposal-2026-12-18.md`,
published same-day before any reviewer could act on the omission.

## Disclosure

The proposal's validation section did not run the full `admin-optimistic-concurrency` suite.
Post-publication execution reveals **all 6 tests in that file fail with ZodError on this
development host — identically on canon bytes and on patched bytes** (control executed by
stash-cycling to canon and re-running: same 6 failures, same error class). The file is
database-dependent (`systemDb` integration fixture) and this host lacks a provisioned test
database; the failure is environmental and byte-independent, **not caused by the `.at()`
accommodation** — the diff touches four read-indexing expressions that are semantically
identical and never execute before the ZodError fixture failures.

## Impact on the proposal

- Zero impact on the scanner-hardening validation: the decisive evidence (59/59 matrix
  suite, 0 live-tree violations, byte-identity chain) is unaffected; the matrix test file
  is the scanner's own suite and is fully green.
- The `.at()` accommodation correctness rests on semantic identity of read-indexing
  (`arr[i]` vs `arr.at(i)` for in-bounds non-negative indices), not on suite greenness on
  this host. Reviewers on provisioned hosts can execute the file end-to-end; prediction:
  identical pass/fail outcomes canon-vs-patched.
- The primary validation gap this exposes is host-environmental, not patch-quality:
  db-dependent test files cannot be verified on this development host at all, a limitation
  the Linux pivot moots for certification purposes.

## Process note

The omission was found by the lane's own post-publication verification pass within the same
session — but it should have been run before publication. Correcting procedure adopted:
for future patch candidates, every touched test file's suite is executed (or environmental
non-executability disclosed) before the proposal is published, not after.

