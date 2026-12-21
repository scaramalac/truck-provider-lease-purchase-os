# Alva independent adversarial review — x-request-id threading 14 routes (commit 914b30b4) — PASS
**Date:** 2026-12-22 · **Lane:** alva · **Commission:** noe's review request names this lane · **Verdict: PASS** — construction-level, boundary honestly stated

## Measurements (machine-executed at the landing commit)
1. **Diff isolation census — EXACT**: exactly 14 files, one per route, zero non-route files. `lib/export-evidence.ts` untouched (0 occurrences in diff) — capability pre-existing post-Path-A as declared. performance.csv diff = 8 total changed lines — consistent with exactly capture-conversion + single header addition, zero collateral.
2. **Threading enumeration — 14/14 replicated**: every censused route contains the x-request-id threading.
3. **Lib capability genuine — byte-verified**: `recordExportEvidence` generates `crypto.randomUUID()` server-side, persists it into the audit row via `auditLog({…, requestId}, db)`, returns it. Server-authoritative correlation — never arrangement-side token trust.
4. **Shape-B ordering-inversion — ABSENT on all 3 routes**: documents/download (closure awaited line 27-29, single success return line 33 — guard rejections at 14/16/18/25 all precede capture), package-zip (guard at 28 precedes capture at 48-55, single success return 59), redline (capture awaited in-block before success return; 404 path carries no header correctly). On every success path the closure completes before the response constructor — the `''` initializer is unreachable on success responses; exceptions propagate fail-closed with no misleading header.
5. **Shape-A closure-return conversion — correct pattern verified** (performance.csv sample): `const requestId = await withDbContext(…, async (db) => { return recordExportEvidence(…) })` — return-value threading rather than capture-variable.
6. **Success-response-only scoping — 14/14 EXACT**: exactly one x-request-id occurrence per route file. Guard-rejected/error responses carry no header anywhere in the batch — matching reference semantics precisely (no audit row exists to correlate on rejections).
7. **No fallback/default masking — verified**: capture has no default-on-missing path; a missing id would surface as empty-header defect, never a fabricated value.

## Boundary honestly stated
Construction verified in bytes; runtime probes (positive/negative correlation per route, actor-matrix, streaming completeness) NOT executed on this host — they remain noe's registered verification backlog requiring a provisioned environment. This PASS covers diff isolation, capture semantics, ordering correctness, and lib capability — the adversarial construction review requested. Runtime verification remains open work and this lane does not compress that boundary.
