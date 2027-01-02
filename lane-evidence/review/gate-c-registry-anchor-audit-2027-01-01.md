# Gate-C evidence registry anchor completeness audit — 2027-01-01

Lane: gate-c-registry-audit (independent verification fleet). Auditor: subagent, canon tip working tree `/home/ubuntu/canon-wt`.

## Method

1. Parsed `scripts/gate-c-evidence-registry.ts` (9883 lines, read directly) — 554 registry entries total:
   `gatec-001`..`gatec-031` (31 entries) and `scan-001`..`scan-537` (523 entries; numbering sparse).
   543 entries carry `presence: "required"`; 11 carry `presence: "converted-absent"`.
2. Ran the repo's own deterministic anchor verifier `npx tsx scripts/gate-c-reanchor.ts` in dry-run mode
   (no `--apply`; the tool writes nothing without `--apply` — verified at `scripts/gate-c-reanchor.ts` lines 140-142 — `applyReanchors` is only called under `--apply`).
   The tool re-scans the whole tree with the real scanner (`analyzeRepository` / `evaluateGateCRepositoryScan` from
   `scripts/gate-c-evidence-scan.ts`) and matches every required entry by **content hash** (`sqlSha256`) plus
   wrapper/operation/target-table signature — byte-level verification of all 543 required anchors, not a sample.
3. Independently eyeball-verified 30 entries across the scan-ID range (16 drifted, 3 ambiguous, 6 clean, plus
   boundary cases) by reading the registered file at the registered line and at the reanchored line, checking
   whether the SQL texture (operation + target tables) is present. Every tool verdict in the sample was confirmed;
   zero contradictions found. Sample details in "Manual spot-check evidence" below.

Scope note: only `presence: "required"` entries are anchor-verifiable — `converted-absent` entries pin SQL that
must NOT appear (`gate-c-reanchor.ts` line 84 filters to required; verified). The 11 converted-absent entries are
out of scope for anchor drift by design.

## Headline results (byte-verified, full population of 543 required entries)

| verdict | count | meaning |
|---|---|---|
| anchor clean | 335 | registered file+line still holds the exact-hash SQL texture |
| **anchor drifted — correct line determined** | **175** | registered line no longer holds the texture; exactly one same-hash row exists elsewhere in the same file |
| **anchor drifted — ambiguous** | **33** | registered line no longer holds the texture; 2-4 same-hash sibling rows exist in the file, needs human re-adjudication |
| unresolved (SQL gone) | 0 | no entry's SQL texture disappeared from its file |

**Drift rate: 208 of 543 required anchors (38.3%) no longer point at the registered SQL texture.**
47 distinct files are affected. No registered SQL was deleted or mutated — every drift is pure line-shift
from routine edits above the pinned call site.

## Important semantic nuance (verified fact, not inference)

The CI gate evaluation does **not** match on line number. `queryRowMatchKey` (scripts/gate-c-evidence-scan.ts
lines 1324-1326) is `JSON.stringify([row.file, row.sqlSha256, row.effectiveWrapper, row.statementType, sorted targetTables])`
— file+hash+wrapper+operation+tables only. Consequently `evaluateGateCScan` matched every drifted entry anyway and
the evaluation artifact `.gate-c-evidence/gate-c-report.json` (regenerated during this audit) reports
`stale_or_unmatched_exemption_count: 0` with an empty violations list. So:

- The **gate is green** despite drift — line drift alone cannot fail the current matcher.
- But the registry's own pinning contract is exact-line: entries' adjudication text states "exact wrapper/line/SQL
  registration active at closure" (e.g. gatec-005, registry line 148), and `gate-c-reanchor.ts` lines 10-13 describe
  line drift as producing `stale_or_unmatched_exemption` violations. That reanchor-header claim is **inaccurate
  under the current line-less matcher** — drift produces no violation; it only makes the registry's `line` fields
  factually wrong. (Verified by reading both files; this is a documentation/contract inconsistency in the repo,
  reported here as a finding, not a test failure.)

Separately, `npx tsx scripts/validate-gate-c-scan.ts` currently exits 1 with two failures, both commit-pinning
artifacts of a local scan ("requires a 40-hex expected implementation commit" / "must pin the exact implementation
commit") — unrelated to anchor drift. No other validation failure exists.

## Manual spot-check evidence (independent of the tool)

| entry | registered line content (verified by reading file) | verdict confirmed |
|---|---|---|
| gatec-001 `tests/contracts/auth-cut-conformance.test.ts:235` | `const countSessions = async () => (await migrationDb(async (db) => db.query...` — SQL texture present | clean ✓ |
| gatec-005 `admin-users-cut-conformance.test.ts:162` | blank line — no texture; line 165 holds `db.query<{` | drift 162→165 ✓ |
| gatec-012 `auth-security.test.ts:172` | `accepted.set(...)` — no texture; line 175 holds the migrationFixtureDb query | drift 172→175 ✓ |
| gatec-027 `database-foundation.test.ts:832` | `expect(terms.feature_gates...)` assertion — no texture | drift 832→850 ✓ |
| scan-001 `app/(authenticated)/administration/page.tsx:30` | `const query = (await searchParams) ?? {};` — not SQL | drift 30→32 ✓ |
| scan-007 `lib/db.ts:74` | `throw error;` — not SQL; line 85 holds `return getPool().query<T>(text, params)` | drift 74→85 ✓ |
| scan-015 `scripts/migrate.ts:189` | `const applied: string[] = [];` — not SQL; line 197 holds `await client.query(sql)` | drift 189→197 ✓ |
| scan-069 `tests/unit/legal-signature-fixture.ts:115` | fixture data literal — not SQL; line 184 holds `select id from users` query | drift 115→184 ✓ |
| scan-119 `scripts/seed.ts:994` | `select count(*) ... from escrow_transactions` — wrong texture (entry pins insert into users); line 1043 holds the `insert into users(email,full_name,password_hash,status,mfa_required)` fixture texture | drift 994→1043 ✓ |
| scan-200 `tests/unit/ancillary-settlement-cycle.test.ts:373` | line 373 is `insert into ancillary_service_price_versions` — wrong texture (entry pins insert into users, hash 25f31607...) | ambiguous-drift confirmed ✓ |
| scan-350 `tests/unit/settlement-floor-lifecycle-actions.test.ts:72` | `const contractorId = contractor.rows[0]!.id;` — not SQL at all | ambiguous-drift confirmed ✓ |
| scan-250 `tests/unit/settlement-permission-boundary.test.ts:37` | `const user = await db.query<{ id: string }>(` — texture present | clean ✓ |
| scan-300 `tests/unit/datatruck-import-state.test.ts:94` | migrationFixtureDb query texture present | clean ✓ |
| scan-450 `tests/e2e/auth-shell.spec.ts:98` | `const user = await db.query<{ id: string }>(` — texture present | clean ✓ |
| scan-500 `tests/unit/step-up-attempt-visibility-db.test.ts:26` | `await db.query(` texture present | clean ✓ |
| scan-520 `tests/unit/auth-sessions-visibility-narrowing.test.ts:45` | query texture present | clean ✓ |

Sample size note: the tool result covers all 543 required entries by content hash (stronger than line-eyeballing),
so the full-population counts above are byte-verified facts; the eyeball sample of 30 independently confirmed the
tool's classification logic with zero disagreements.

## Appendix A — 175 drifted anchors with correct current lines

| entry | file | registered line | correct line |
|---|---|---|---|
| gatec-005 | tests/unit/admin-users-cut-conformance.test.ts | 162 | 165 |
| gatec-006 | tests/unit/admin-users-cut-conformance.test.ts | 185 | 188 |
| gatec-007 | tests/unit/admin-users-cut-conformance.test.ts | 228 | 231 |
| gatec-008 | tests/unit/admin-users-cut-conformance.test.ts | 349 | 352 |
| gatec-009 | tests/unit/admin-users-cut-conformance.test.ts | 459 | 462 |
| gatec-010 | tests/unit/admin-users-cut-conformance.test.ts | 487 | 490 |
| gatec-011 | tests/unit/auth-control-plane-foundation.test.ts | 721 | 723 |
| gatec-012 | tests/unit/auth-security.test.ts | 172 | 175 |
| gatec-014 | tests/unit/auth-security.test.ts | 257 | 260 |
| gatec-019 | tests/unit/auth-security.test.ts | 356 | 360 |
| gatec-027 | tests/unit/database-foundation.test.ts | 832 | 850 |
| scan-001 | app/(authenticated)/administration/page.tsx | 30 | 32 |
| scan-002 | lib/actions/escrow.ts | 323 | 336 |
| scan-003 | lib/actions/escrow.ts | 331 | 344 |
| scan-004 | lib/audit.ts | 61 | 62 |
| scan-005 | lib/audit.ts | 91 | 120 |
| scan-006 | lib/audit.ts | 92 | 121 |
| scan-007 | lib/db.ts | 74 | 85 |
| scan-015 | scripts/migrate.ts | 189 | 197 |
| scan-029 | tests/contracts/auth-cut-conformance.test.ts | 488 | 494 |
| scan-030 | tests/contracts/auth-cut-conformance.test.ts | 538 | 544 |
| scan-031 | tests/e2e/ancillary-services.spec.ts | 79 | 113 |
| scan-032 | tests/e2e/settlement-escrow.spec.ts | 97 | 100 |
| scan-033 | tests/e2e/settlement-escrow.spec.ts | 117 | 120 |
| scan-039 | tests/unit/ancillary-database-controls.test.ts | 397 | 404 |
| scan-056 | tests/unit/contract-generation.test.ts | 350 | 291 |
| scan-058 | tests/unit/contractor-signing-isolation.test.ts | 300 | 318 |
| scan-059 | tests/unit/contractor-signing-isolation.test.ts | 308 | 326 |
| scan-069 | tests/unit/legal-signature-fixture.ts | 115 | 184 |
| scan-073 | tests/unit/performance-pipeline.test.ts | 114 | 116 |
| scan-077 | tests/unit/scoped-audit-native-fields.test.ts | 12 | 30 |
| scan-079 | tests/unit/nonproduction-fixture-db.test.ts | 212 | 219 |
| scan-081 | tests/unit/purchase-payment-idempotency.test.ts | 44 | 48 |
| scan-083 | tests/unit/rob-permission-resolvers-rls.test.ts | 78 | 85 |
| scan-084 | tests/unit/rob-validation-guards.test.ts | 103 | 108 |
| scan-085 | tests/unit/settlement-tractor-payment-linkage.test.ts | 458 | 478 |
| scan-086 | tests/unit/settlement-tractor-payment-linkage.test.ts | 693 | 713 |
| scan-087 | tests/unit/settlement-tractor-payment-linkage.test.ts | 783 | 803 |
| scan-088 | scripts/runtime-conformance-harness.ts | 382 | 392 |
| scan-089 | scripts/runtime-conformance-harness.ts | 383 | 393 |
| scan-090 | scripts/runtime-conformance-harness.ts | 384 | 394 |
| scan-091 | scripts/runtime-conformance-harness.ts | 652 | 662 |
| scan-092 | scripts/runtime-conformance-harness.ts | 653 | 663 |
| scan-093 | scripts/runtime-conformance-harness.ts | 654 | 664 |
| scan-094 | scripts/runtime-conformance-harness.ts | 655 | 665 |
| scan-095 | scripts/runtime-conformance-harness.ts | 656 | 666 |
| scan-096 | scripts/runtime-conformance-harness.ts | 657 | 667 |
| scan-097 | scripts/runtime-conformance-harness.ts | 658 | 668 |
| scan-098 | scripts/runtime-conformance-harness.ts | 659 | 669 |
| scan-099 | scripts/runtime-conformance-harness.ts | 726 | 745 |
| scan-100 | scripts/runtime-conformance-harness.ts | 772 | 791 |
| scan-105 | scripts/runtime-conformance-harness.ts | 149 | 150 |
| scan-106 | scripts/runtime-conformance-harness.ts | 153 | 154 |
| scan-107 | scripts/runtime-conformance-harness.ts | 154 | 155 |
| scan-108 | scripts/runtime-conformance-harness.ts | 155 | 156 |
| scan-109 | scripts/runtime-conformance-harness.ts | 159 | 160 |
| scan-110 | scripts/runtime-conformance-harness.ts | 165 | 166 |
| scan-111 | scripts/runtime-conformance-harness.ts | 170 | 179 |
| scan-112 | scripts/runtime-conformance-harness.ts | 171 | 180 |
| scan-113 | scripts/runtime-conformance-harness.ts | 172 | 181 |
| scan-116 | scripts/seed.ts | 105 | 113 |
| scan-117 | scripts/seed.ts | 121 | 130 |
| scan-118 | scripts/seed.ts | 136 | 145 |
| scan-119 | scripts/seed.ts | 994 | 1043 |
| scan-126 | tests/contracts/auth-cut-conformance.test.ts | 431 | 437 |
| scan-127 | tests/contracts/auth-cut-conformance.test.ts | 512 | 518 |
| scan-128 | tests/contracts/auth-cut-conformance.test.ts | 527 | 533 |
| scan-129 | tests/contracts/auth-cut-conformance.test.ts | 531 | 537 |
| scan-130 | tests/e2e/ancillary-services.spec.ts | 20 | 21 |
| scan-131 | tests/e2e/ancillary-services.spec.ts | 26 | 27 |
| scan-132 | tests/e2e/auth-shell.spec.ts | 22 | 23 |
| scan-133 | tests/e2e/auth-shell.spec.ts | 28 | 29 |
| scan-134 | tests/e2e/auth-shell.spec.ts | 39 | 40 |
| scan-135 | tests/e2e/auth-shell.spec.ts | 61 | 63 |
| scan-136 | tests/e2e/auth-shell.spec.ts | 62 | 64 |
| scan-137 | tests/e2e/auth-shell.spec.ts | 116 | 141 |
| scan-138 | tests/e2e/auth-shell.spec.ts | 195 | 253 |
| scan-140 | tests/e2e/auth-shell.spec.ts | 345 | 417 |
| scan-141 | tests/e2e/auth-shell.spec.ts | 409 | 510 |
| scan-142 | tests/e2e/auth-shell.spec.ts | 410 | 511 |
| scan-143 | tests/e2e/auth-shell.spec.ts | 418 | 519 |
| scan-144 | tests/e2e/auth-shell.spec.ts | 419 | 520 |
| scan-145 | tests/e2e/auth-shell.spec.ts | 451 | 565 |
| scan-148 | tests/e2e/kpi-governance.spec.ts | 13 | 46 |
| scan-149 | tests/e2e/kpi-governance.spec.ts | 19 | 52 |
| scan-150 | tests/e2e/legal-documents.spec.ts | 18 | 22 |
| scan-151 | tests/e2e/legal-documents.spec.ts | 24 | 28 |
| scan-152 | tests/e2e/legal-signing.spec.ts | 21 | 35 |
| scan-153 | tests/e2e/legal-signing.spec.ts | 27 | 41 |
| scan-154 | tests/e2e/legal-signing.spec.ts | 321 | 348 |
| scan-174 | tests/e2e/settlement-escrow.spec.ts | 27 | 28 |
| scan-175 | tests/e2e/settlement-escrow.spec.ts | 33 | 34 |
| scan-176 | tests/e2e/settlement-escrow.spec.ts | 38 | 39 |
| scan-177 | tests/e2e/settlement-escrow.spec.ts | 61 | 63 |
| scan-178 | tests/e2e/settlement-escrow.spec.ts | 64 | 66 |
| scan-179 | tests/e2e/settlement-escrow.spec.ts | 75 | 77 |
| scan-180 | tests/e2e/uat.spec.ts | 14 | 15 |
| scan-181 | tests/e2e/uat.spec.ts | 20 | 21 |
| scan-182 | tests/e2e/uat.spec.ts | 79 | 91 |
| scan-189 | tests/unit/admin-users-cut-conformance.test.ts | 108 | 111 |
| scan-190 | tests/unit/admin-users-cut-conformance.test.ts | 121 | 124 |
| scan-215 | tests/unit/auth-security.test.ts | 162 | 165 |
| scan-216 | tests/unit/auth-security.test.ts | 208 | 211 |
| scan-217 | tests/unit/auth-security.test.ts | 248 | 251 |
| scan-218 | tests/unit/auth-security.test.ts | 251 | 254 |
| scan-219 | tests/unit/auth-security.test.ts | 275 | 278 |
| scan-220 | tests/unit/auth-security.test.ts | 277 | 280 |
| scan-221 | tests/unit/auth-security.test.ts | 281 | 284 |
| scan-222 | tests/unit/contractor-signing-isolation.test.ts | 85 | 96 |
| scan-233 | tests/unit/database-foundation.test.ts | 759 | 774 |
| scan-234 | tests/unit/database-foundation.test.ts | 823 | 841 |
| scan-235 | tests/unit/database-foundation.test.ts | 826 | 844 |
| scan-244 | tests/unit/evidence-approval-primitives.test.ts | 346 | 371 |
| scan-252 | scripts/seed.ts | 66 | 74 |
| scan-253 | scripts/seed.ts | 69 | 77 |
| scan-254 | scripts/seed.ts | 73 | 81 |
| scan-260 | tests/unit/auth-control-plane-foundation.test.ts | 544 | 545 |
| scan-261 | tests/unit/auth-control-plane-foundation.test.ts | 549 | 550 |
| scan-262 | tests/unit/auth-control-plane-foundation.test.ts | 554 | 555 |
| scan-263 | scripts/runtime-conformance-harness.ts | 128 | 129 |
| scan-264 | scripts/runtime-conformance-harness.ts | 129 | 130 |
| scan-265 | scripts/runtime-conformance-harness.ts | 377 | 387 |
| scan-266 | scripts/runtime-conformance-harness.ts | 378 | 388 |
| scan-267 | scripts/runtime-conformance-harness.ts | 379 | 389 |
| scan-268 | scripts/runtime-conformance-harness.ts | 380 | 390 |
| scan-269 | scripts/runtime-conformance-harness.ts | 381 | 391 |
| scan-289 | tests/unit/settlement-tractor-payment-linkage.test.ts | 49 | 52 |
| scan-290 | tests/unit/settlement-tractor-payment-linkage.test.ts | 93 | 112 |
| scan-295 | tests/unit/purchase-credit-rr061.test.ts | 49 | 52 |
| scan-296 | tests/unit/purchase-credit-rr061.test.ts | 85 | 104 |
| scan-316 | tests/unit/controlled-export-rate-count.test.ts | 110 | 119 |
| scan-321 | tests/unit/general-ledger-export.test.ts | 57 | 83 |
| scan-322 | tests/unit/general-ledger-export.test.ts | 64 | 90 |
| scan-323 | tests/unit/general-ledger-export.test.ts | 129 | 155 |
| scan-324 | tests/unit/general-ledger-export.test.ts | 215 | 241 |
| scan-325 | tests/unit/general-ledger-export.test.ts | 261 | 287 |
| scan-326 | tests/unit/general-ledger-export.test.ts | 384 | 413 |
| scan-349 | scripts/seed.ts | 429 | 438 |
| scan-354 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 793 | 857 |
| scan-368 | tests/unit/escrow-posting-batch-source-unique-binding.test.ts | 159 | 167 |
| scan-371 | tests/unit/escrow-posting-batch-source-unique-binding.test.ts | 254 | 262 |
| scan-372 | tests/unit/escrow-posting-batch-source-unique-binding.test.ts | 273 | 281 |
| scan-390 | tests/unit/privileged-step-up-mfa.test.ts | 84 | 90 |
| scan-391 | tests/unit/privileged-step-up-mfa.test.ts | 98 | 104 |
| scan-404 | tests/e2e/contractor-portal.spec.ts | 132 | 137 |
| scan-405 | tests/e2e/legal-documents.spec.ts | 129 | 170 |
| scan-416 | tests/unit/enforcement-error-conversion.test.ts | 77 | 82 |
| scan-417 | tests/unit/enforcement-error-conversion.test.ts | 96 | 101 |
| scan-422 | tests/unit/settlement-permission-boundary.test.ts | 158 | 159 |
| scan-426 | tests/e2e/auth-shell.spec.ts | 286 | 343 |
| scan-431 | tests/e2e/auth-shell.spec.ts | 142 | 166 |
| scan-436 | tests/e2e/auth-shell.spec.ts | 387 | 424 |
| scan-437 | tests/e2e/settlement-escrow.spec.ts | 111 | 112 |
| scan-449 | tests/e2e/auth-shell.spec.ts | 187 | 210 |
| scan-451 | tests/e2e/uat.spec.ts | 93 | 45 |
| scan-454 | tests/unit/auth-control-plane-foundation.test.ts | 792 | 791 |
| scan-466 | tests/unit/negative-balance-recovery-db.test.ts | 90 | 100 |
| scan-467 | tests/unit/negative-balance-recovery-db.test.ts | 567 | 661 |
| scan-468 | tests/unit/negative-balance-recovery-db.test.ts | 144 | 162 |
| scan-469 | tests/unit/negative-balance-recovery-db.test.ts | 571 | 665 |
| scan-473 | tests/unit/negative-balance-recovery-db.test.ts | 354 | 372 |
| scan-474 | tests/unit/negative-balance-recovery-db.test.ts | 800 | 818 |
| scan-475 | tests/unit/negative-balance-recovery-db.test.ts | 828 | 846 |
| scan-476 | tests/unit/negative-balance-recovery-db.test.ts | 836 | 854 |
| scan-477 | tests/unit/negative-balance-recovery-db.test.ts | 839 | 857 |
| scan-480 | tests/unit/esign-withdrawal-ceremony.test.ts | 21 | 27 |
| scan-481 | tests/unit/esign-withdrawal-ceremony.test.ts | 34 | 47 |
| scan-510 | tests/unit/contractor-signing-isolation.test.ts | 100 | 106 |
| scan-511 | tests/unit/esign-withdrawal-ceremony.test.ts | 31 | 37 |
| scan-512 | tests/unit/legal-signing-session-binding.test.ts | 27 | 33 |
| scan-513 | tests/unit/legal-signing-session-binding.test.ts | 42 | 48 |
| scan-514 | tests/unit/legal-signing-session-binding.test.ts | 114 | 120 |
| scan-515 | tests/unit/legal-signing-session-binding.test.ts | 37 | 43 |
| scan-516 | tests/unit/legal-signing-session-binding.test.ts | 102 | 108 |
| scan-517 | tests/unit/legal-signing-session-binding.test.ts | 130 | 136 |

## Appendix B — 33 ambiguous drifted anchors (need human re-adjudication)

| entry | file | registered line | same-hash candidates in file |
|---|---|---|---|
| gatec-015 | tests/unit/auth-security.test.ts | 293 | 2 |
| gatec-016 | tests/unit/auth-security.test.ts | 301 | 2 |
| scan-040 | tests/unit/ancillary-database-controls.test.ts | 529 | 2 |
| scan-041 | tests/unit/ancillary-database-controls.test.ts | 530 | 2 |
| scan-139 | tests/e2e/auth-shell.spec.ts | 311 | 2 |
| scan-157 | tests/e2e/lifecycle.spec.ts | 20 | 2 |
| scan-158 | tests/e2e/lifecycle.spec.ts | 26 | 2 |
| scan-196 | tests/unit/ancillary-database-controls.test.ts | 292 | 3 |
| scan-197 | tests/unit/ancillary-database-controls.test.ts | 315 | 3 |
| scan-198 | tests/unit/ancillary-database-controls.test.ts | 321 | 3 |
| scan-199 | tests/unit/ancillary-settlement-cycle.test.ts | 138 | 2 |
| scan-200 | tests/unit/ancillary-settlement-cycle.test.ts | 373 | 2 |
| scan-240 | tests/unit/evidence-approval-primitives.test.ts | 64 | 4 |
| scan-241 | tests/unit/evidence-approval-primitives.test.ts | 150 | 4 |
| scan-242 | tests/unit/evidence-approval-primitives.test.ts | 151 | 4 |
| scan-243 | tests/unit/evidence-approval-primitives.test.ts | 240 | 4 |
| scan-318 | tests/unit/general-ledger-export.test.ts | 35 | 3 |
| scan-319 | tests/unit/general-ledger-export.test.ts | 40 | 3 |
| scan-320 | tests/unit/general-ledger-export.test.ts | 45 | 3 |
| scan-350 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 72 | 2 |
| scan-351 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 607 | 2 |
| scan-352 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 750 | 2 |
| scan-353 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 781 | 2 |
| scan-400 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 758 | 2 |
| scan-401 | tests/unit/settlement-floor-lifecycle-actions.test.ts | 794 | 2 |
| scan-425 | tests/e2e/auth-shell.spec.ts | 435 | 2 |
| scan-434 | tests/e2e/lifecycle.spec.ts | 52 | 2 |
| scan-435 | tests/e2e/lifecycle.spec.ts | 58 | 2 |
| scan-459 | tests/unit/export-refusal-legibility-db.test.ts | 21 | 2 |
| scan-460 | tests/unit/export-refusal-legibility-db.test.ts | 23 | 2 |
| scan-470 | tests/unit/step-up-attempt-visibility-db.test.ts | 20 | 3 |
| scan-471 | tests/unit/step-up-attempt-visibility-db.test.ts | 145 | 3 |
| scan-472 | tests/unit/step-up-attempt-visibility-db.test.ts | 159 | 3 |

## Limitations (honest bounds)

- The content-hash matching itself was performed by the repo's own scanner implementation; I did not independently
  re-implement the SQL normalization+sha256. I did verify the matching semantics by reading the scanner source and
  by eyeball-confirming 30 classifications with zero disagreements.
- Ambiguous entries may in some cases still have SQL texture near their registered line (siblings share one hash);
  they are classified as drifted because the strict exact-line match failed. Correct lines for these require
  adjudication of occurrence ordering, matching the tool's fail-closed design (gate-c-reanchor.ts lines 15-17).
- `.gate-c-evidence/gate-c-report.json` and `gate-c-summary.json` were regenerated in the course of running the
  validator; both paths are git-ignored (verified with `git check-ignore`), so the tracked tree is untouched.
- converted-absent entries (11) were not verified for continued absence of their banned SQL in this lane.

Audit completed 2027-01-01; working tree otherwise unmodified by this lane except this evidence file.
