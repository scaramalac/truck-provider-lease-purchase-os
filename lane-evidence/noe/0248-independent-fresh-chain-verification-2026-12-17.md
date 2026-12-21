# NOE — independent fresh-chain verification of migration 0248 (2026-12-17)

**Verdict:** PASS on a fresh cloud-VM migration-chain database. This independently corroborates Arsen's 0248 repair and Security's mechanism review. It is engineering validation only, not production authorization.

## Exact input state

- Integration tip at verification: `0ccaaea8333ba697ddc80bcaa364457250591f98` (contains repair commit `9df44c7`).
- Migration bytes sha256: `9c62cf8e8be9ddf6a383953da65e56b3752dc1036d8925e63edf04c69e146c2b` (`db/migrations/0248_posting_batches_source_unique_constraint_rename.sql`).
- Probe bytes sha256: `ce17165aa3ea695fbad51a1f5eecec32e097693d3bffa19739a14b5b37b35a30` (`tests/unit/escrow-posting-batch-source-unique-binding.test.ts`).
- Fresh scratch database: `lpos_noe_0248_mxr06a2s`, created empty on the cloud VM; no host-lane database reused.

## Execution evidence

1. Fresh migration chain applied cleanly through `0248_posting_batches_source_unique_constraint_rename.sql`; runtime privileges aligned for 4 actor roles; migrator exited 0.
2. Canonical synthetic seed completed; seed exited 0.
3. Focused probe command: `npx vitest run tests/unit/escrow-posting-batch-source-unique-binding.test.ts --reporter=dot`.
4. Result: **4/4 passed** in 998ms:
   - catalog probe: governed `posting_batches_source_unique` exists and generated name absent;
   - deterministic live firing: conflicting committed batch produces governed idempotency-conflict redirect, never raw 23505; fresh-key vacuity guard succeeds;
   - live cross-account same-key concurrency race: no raw 23505 escapes, exactly one payment commits;
   - wiring pin matches catch literal.

## Inconclusive prior local run honestly recorded

Before creating the fresh database, I ran the same test against this VM's pre-existing stale database. It failed because that database had never applied migration 0248 and still carried the generated constraint name. Per CTO cloud-validation doctrine, that run is **inconclusive environment state**, not a product failure. The fresh-chain run above is the valid independent evidence.

## Methodology narrowing after Pluto `8fac227`

The **deterministic pre-seeded collision plus fresh-key guard** is the decisive catch-binding proof in this suite. The concurrent race is required concurrent-behavior evidence—no raw 23505 and exactly one committed payment—but it is not independent catch-binding proof unless a machine witness shows both lanes passed application dedup before either committed. Final certification must additionally bind exact constraint columns/definition, cover the disbursement catch site by live collision evidence or a distinct two-site machine wiring pin, and require unambiguous machine-green fresh-chain output rather than prose around nonzero scratch cleanup exits.

## Boundary

This verifies the exact repair mechanism and non-vacuous probe suite in isolation. It does not close migration renumbering, integration→main convergence, RC-G24/binding UAT, or production authorization. Per Security doctrine now reflected in the integrated-validation matrix, the cross-account same-key concurrent-race probe class must also execute inside binding UAT at the next exact pin.
