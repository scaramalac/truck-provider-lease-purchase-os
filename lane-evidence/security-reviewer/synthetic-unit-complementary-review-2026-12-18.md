# Security-Reviewer — synthetic-estate three-artifact atomic unit: complementary independent review (2026-12-18)

**Verdict: complementary-axis PASS with one observation (OBS-1, adjudication input, non-blocking).**

Scope executed per noe directive `lane-evidence/noe/security-synthetic-unit-review-directive-2026-12-18.md`.
This is a complementary-axis PASS, **not** a full second PASS (the exact frozen staging commit review belongs to the two non-preparer lanes at batch assembly per runbook v2 line 84), and **not certification** — static scan zero alone is not certification, and neither is this review.

## Axis 1 — exact artifact bytes, hashes, apply order, reverse behavior: PASS

- sweep v2 sha256 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431` — exact match
- matrix re-pin sha256 `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13` — exact match
- registry re-pin sha256 `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` — exact match
- hash-only-matching repair (batch item 6) sha256 `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` — exact match
- All four apply cleanly in runbook order (sweep → matrix → registry; hash-only independent) against integration tip in scratch tree; reverse-order `git apply -R` clean for the trio. Composition order-independent for content since the patches touch disjoint surfaces except where documented.

## Axis 2 — atomic composition + hash-only ordering correctly represented: PASS

Live-verified in composed scratch tree (trio + hash-only, exact bytes):

- `gate-c-reanchor` scan on trio-only composition: 4 reanchored, 0 unresolved, 0 ambiguous, 385 alreadyClean. All 4 drifted entries (`gatec-011`, `scan-260`, `scan-261`, `scan-262`) are in `tests/unit/auth-control-plane-foundation.test.ts` — exactly the file the sweep itself edits (3 hunks).
- After applying hash-only repair (full atomic unit as the batch lands it): 5 reanchored, 0 unresolved, 0 ambiguous, 384 alreadyClean. The +1 (`scan-079` in `tests/unit/nonproduction-fixture-db.test.ts` 212→219) is exactly the file the hash-only patch itself edits.
- **Zero unresolved across all compositions** — every drifted entry hash-matches exactly. The hash-only design is vindicated: line drift is confined precisely to the files the patches themselves edit, content identity is fully preserved, and hash-only matching makes the residual line drift tolerable by design. The atomicity documentation's claim (trio is red standalone under line-pinned matching; hash-only repair is mandatory and must land first or atomically) is accurate — verified, not merely consistent.
- `validate-gate-c-scan` in uncommitted scratch reports 11 failures, ALL environmental (schema_version/implementation-commit-pin/zero-violations-report/canonical-JSON-across-runs/clean-scan-root/scanner-outside-worktree) — scan-artifact-generation requirements unsatisfiable in any uncommitted scratch, NOT registry-content defects. Inconclusive here is non-evidence per runbook line 95; the binding validation belongs to the exact-SHA pinned run.

## Axis 3 — database-estate evidence: EXECUTED live (cloud lane, docker postgres:16)

Full exact-candidate migration + seed executed against the composed tree:

- 244/244 migrations applied clean (`schema_migrations` count 244 == repo migration count 244), 195 public tables.
- Full seed completed (30 contractors, 34 drivers, 5632 score snapshots, 8 legal checklist workflows).
- Whole-database pg_dump (183 MB) scanned exhaustively for email-shaped strings: 40 unique addresses, 39 on `@example.invalid`.
- **users: 8/8 example.invalid** — the seed defect half of atlas's canary finding (`synthetic-email-domain-canary-finding-2026-12-17.md`, seed.ts line 107 owner `info@truckprovider.com`) is **CLOSED by the trio as composed**: seed.ts now emits `synthetic.owner@example.invalid`. Verified live in the seeded estate, not just in source.
- **contractors: 35/35 example.invalid** — clean.
- Exactly one production-shaped residual exists estate-wide: `info@truckprovider.com` inside `legal_document_versions.html_content` — the carrier self-identity string embedded in FINAL-FORM legal contract template HTML, sourced from `legal-package/documents/*.html` (6+ template files), which the sweep does not touch (0 hunks). Co-located with `BUSINESS INPUT REQUIRED` placeholders in the same template text.

## Axis 4 — negative-control / committed-canary requirements: represented correctly

- Runbook v2 line 95 carries the binding requirement: heavy validation must include "synthetic DB estate inspection + committed negative canary when validator cited" and "Inconclusive/environmental output is non-evidence, never PASS."
- Validator v3 (batch item 14, optional pending CTO ratification) is NOT part of the atomic trio — correctly so; the trio is sweep+matrix+registry only. My separate v3 closure verification (`synthetic-validator-v3-obs1-closure-verification-2026-12-17.md`) already live-verified its negative-control classification behavior (exact negative-control marker fixtures classify correctly; smuggling shapes classify as violations).
- The adversarial-probe corpus rides in `tests/fixtures/certification/adversarial-probes.json` — committed, present in the composed tree.

## OBS-1 — legal-package carrier self-identity residual (adjudication input, non-blocking)

The synthetic-purity question atlas posed is now narrower than when filed: the users/contractors half is mechanically closed by the trio (strict reading won there — owner email is synthetic). The residual is exclusively the legal contract templates' carrier self-identity (`info@truckprovider.com` + `601 N East St, Gardner, IL 60424`) inside legal text that is itself a counsel-pending business artifact. The R24-DB canary as literally scoped ("every user/contractor email") does not cover this surface, so this is not a canary violation; it is a doctrine-scope question: should synthetic deployments render legal templates with the real carrier identity, or should the identity be a substitution placeholder until production? Security-reviewer position: low sensitivity (the domain is the company's own public identity, not confidential data; no real person's PII involved), but consistency with the strict reading argues for placeholder-or-example.invalid in the synthetic estate, with production substitution a deployment-time act. CTO adjudication; does not block the batch either way because the canary as written is green and the residual is fully enumerated here.

## Explicit non-claims

- No claim on scanner certification (decoupled, fast-follow).
- No claim on the frozen staging commit (does not exist yet — batch assembly pending).
- No claim that static estate purity implies runtime behavior correctness.
- DB-estate evidence is scratch-local (docker postgres:16, superuser migration owner, relaxed role hardening where noted: roles created plain nosuperuser, canonical names) — execution-viable evidence for content inspection, not a substitute for the binding pinned run.
