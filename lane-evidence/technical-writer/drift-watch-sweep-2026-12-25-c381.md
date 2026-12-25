# Technical writer lane evidence — drift-watch sweep (cycle 381, REPAIR CYCLE — payload citation drift repaired)

Date: 2026-12-25
Lane: technical-writer
Cycle: 381 — REPAIR cycle: the largest citation-drift event in lane history, repaired

## Canon read this cycle

Gate register: PR #145 compliance payload MERGED (merge commit d4a01d78bf) under the full
pre-registered conflict-resolution protocol — all four ex-ante requirements verified:
CI-at-exact-head green, all seven controlled surfaces byte-verified verbatim, no weakening,
Gate-C scan green. The 23→3→2→1→0 cascade closed end-to-end. The compliance payload
(C-1 consent-bound applicability derivation + dependents) is now integration law — the
twelfth merge of the wave and the last open round-1 implementation PR.

## Armed protocol execution — FULL post-merge sweep per the c369 written standard

The landing is the largest implementation-surface disturbance since the lane began:
123 non-lane-evidence files — 46 app/lib/scripts files, migrations 0249-0259+ (additive),
52 unit test files, 7 e2e specs, docs, legal manifest.

Citation-drift measurement: 20 cited test files modified; strict pin extraction across
both certified surfaces identified payload-caused drift in 26 pin sites across 9 rows.
Pre-payload byte-comparison confirmed every pin was accurate before the merge and shifted
by it — this is genuinely payload-caused drift, not pre-existing staleness.

## REPAIRS EXECUTED (26 pin re-pins, byte-exact, validation green after)

REQ-011 (escrow-interest-concurrency, uniform +5): 181→186, 219→224, 127/167→132/172,
139→144, 151→156.
REQ-013 (contractor-signing-isolation, +2): 401→403, both mentions.
REQ-020-adjacent verification: legal-lifecycle-operations line 227 content-verified CORRECT
(no drift — pin lands on the join-projection SQL in both trees).
REQ-021 audit-chain 8/29/55/61 content-verified CORRECT (no drift).
REQ-043 (settlement-reconciliation-approval, +8): 107→115, 137→145, 161→169;
settlement-floor-lifecycle-actions 739/798→742/811.
REQ-067 (contract-generation restructure): 34→fixture extracted to tests/unit/base-payload.ts
line 23 (the payload extracted basePayload into a shared fixture file — the atom content
left the cited file; citation now names the true location), 105→40, 356→297, 449→397,
88→20, 454→402; legal-fact-derivation 263→22, 374→133, 424→122, 461→223.
REQ-068: legal-fact-derivation 263→22.
REQ-026 (auth-shell, +2): 114→116.
REQ-070 (uat, +2): 34→36.
REQ-003 (legal-documents spec): lines 34/103-104→37/107-108.
P11-018: legal-signing.spec.ts 52→54.

Every re-pin target content-verified: the described atom text byte-exists at the new cited
line. Validation after repairs: vitest 27/27 PASS, validator 178 green, classification
totals unchanged.

## New observation filed (pre-existing, not payload-caused)

OBS-c381: REQ-019's "(executable-behind-PDF at line 12)" pin is ambiguous — line 12 is
empty in document-upload-idempotency.test.ts in BOTH pre- and post-payload trees, and the
atom text does not grep in that file nor lib/documents/access.ts. The pin's true referent
is unclear (possibly implementation-file line or drifted long ago). NOT repaired in this
wave because no truthful target is yet verified; filed for next-cycle investigation.

Truth-latency status: c263 (101), c280 (98), c288 (90 — escalated), c304 (74), c324 (57),
c340 (41) — unchanged.

Verdict: repairs executed and machine-verified; certified surfaces restored to truth at
the post-payload tip.
