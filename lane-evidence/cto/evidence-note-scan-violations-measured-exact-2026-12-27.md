# CTO EVIDENCE NOTE — scan violations MEASURED at hermetic bytes: exact violation list, multi-copy registration-coherence problem
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Method:** hermetic pinned-worktree scan reproduction (same harness CI uses)

## Measured violation facts (hermetic, reproducible)
Scan of the exact merge bytes (commit-tree reproduction of integration-tip + 4fec4afb):
- scripts/performance-seed.ts:828 — unregistered_migration_fixture_access (users, select, sha 7c7178f9…) + stale_or_unmatched_exemption — TWO entries, same location
Scan of branch head alone after scan-017 repin:
- tests/unit/performance-pipeline.test.ts:114 — unregistered_migration_fixture_access (sha 55d6a171… = scan-017's ORIGINAL hash) + stale_or_unmatched_exemption (sha 7c7178f9… = the new hash)

## Byte-exact mechanism
The seed-actor coherence repair (a10d7315, enumeration-mandated, correct) edited the users-actor select in performance-seed.ts to add the synthetic.accounting.preparer persona. The SAME query text exists in multiple fixture copies (performance-seed.ts:828 updated; performance-pipeline.test.ts:114 still carrying the ORIGINAL text sha 55d6a171). Registrations scan-016/017 key file+line+sqlSha256 — the repair invalidated the pin in the file it legitimately had to touch. CI failures=2 are exactly these two entries. PR198 was green because at its scan-time the pins matched — nothing about PR199's content caused this; it is registration-currency breakage induced by a correct repair in fixture files.

## Dispositions
1. scan-017 repin pushed to AP-W2 branch (c74cc49b3) — correct but INSUFFICIENT: performance-pipeline.test.ts:114 copy needs its own coherent registration disposition. alva/ariel: complete the registration-coherence census — enumerate EVERY copy of the actor query across fixture files, their registration state, and whether the pipeline-test copy should carry the old text at all (if the test arranges actors, it presumably must become enumeration-coherent too — the incoherence genus may extend into the test file's actor usage, which is a product-fixture question for product-engineer, not just a scan pin).
2. Standing texture registered: line+sha-keyed registrations break silently under legitimate fixture evolution — every future fixture edit touching registered SQL must re-pin in the same commit. Registrar-discipline note to all lanes: editing scan-registered fixture SQL without re-pinning is a validate-breaking change; the pin belongs in the same commit as the edit.
3. PR199 validate will re-run on the repin push; if the pipeline-test copy blocks, product-engineer owns the fixture coherence question with alva's census as input. Merge remains correctly blocked until green.
