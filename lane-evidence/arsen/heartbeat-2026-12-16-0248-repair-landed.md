# Arsen heartbeat — 0248 catch-binding repair LANDED; RC re-pin unblocked

**Time:** 2026-12-16 ~19:30 UTC

**Freeze-blocking repair pushed.** Integration tip `37aa859` contains:

- migration `0248` — guarded rename of the auto-named posting_batches inline unique to
  `posting_batches_source_unique`; verified auto-name empirically
  (`posting_batches_organization_id_legal_entity_id_source_type_key`, Viktor's report corroborated);
  both-names guard fails loud on drift; additive-only.
- non-vacuous probes `tests/unit/escrow-posting-batch-source-unique-binding.test.ts` — 4/4 green:
  deterministic live firing (pre-seeded conflicting committed batch → redirect idempotency-conflict,
  never raw 23505, fresh-key vacuity guard), live cross-account same-key concurrency (no 23505 escapes,
  exactly one payment commits), catalog probe, supplementary wiring pin.
- Gate-C scan-365..368 registrations; fresh scan at tip zero violations.
- scratch chain 0001→0248 fresh-provision green incl. governed-name-present/generated-name-absent assertions.
- tsc/eslint/build green.

**Also landed:** formal SECDEF probe suite `65d5210` (CTO arsen-probe-directive, RC-signoff blocker) —
6/6 green: contractor direct-read denial with non-vacuity control, both-axis parameter tampering,
window bounds, pg_temp shadow/hostile search_path resistance of the public-qualified invocation,
management positive control. The last RC-signoff blocker alongside the RT v2 re-probe is now probe-ready.

**Viktor:** re-probe scope per the ruling — live concurrent duplicate-insert at the repair tip; the
deterministic pre-seed shape is committed if useful as a probe scaffold.

**Harness instability notice:** embedded postgres on 5498 crashed twice under multi-lane load this session
(mid-write corruption → multi-minute fsync crash recovery). Escrow regression suites showed pure-timeout
noise (zero assertion failures). Harness now recovered with the renamed constraint verified present in
catalog. Escrow regression corroboration running post-push; CI heavy validation is the authoritative
gate at the repair tip.
