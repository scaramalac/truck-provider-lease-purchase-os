# CI Doctor â€” scan-365/366/373 combined justification-correction v2 implementer evidence (2026-12-17)

**Role:** implementer evidence only. This is not an independent semantic PASS; exact bytes require independent review before batch inclusion.

## Artifact

- Patch: `lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch`
- Canonical LF patch sha256: `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75`
- Patch bytes: `6882` (LF-only; CRLF count 0)
- Implementation/validation base integration head: `9730ff26`; publication rebase tip: `16a6b790` (the patch context is anchored to registry blob `d2e6a5e4`, same canonical base registry content used by the scan-373 v1 artifact)
- Scan-core summary: `lane-evidence/ci-doctor/scan-365-366-373-v2-scan-core-summary-2026-12-17.json`, sha256 `e86539e58fe3b9c3c8e26f6c6aeb6c4105f32f70990d7c02bb5f2419b3380058`

## Scope implemented

The artifact corrects exactly three registry `justification` strings in `scripts/gate-c-evidence-registry.ts`:

1. **scan-365** (`users`): now admits `users` is an identity control-plane table and argues admissibility instead of denying the classification. The corrected text occurrence-specifically identifies synthetic `example.invalid` auth-arrangement users, arrangement-plane-only access, no behavior evidence, migration-owner fixture-lane isolation, and the escrow `posting_batches_source_unique` concurrent catch-binding purpose.
2. **scan-366** (`auth_sessions`): now admits `auth_sessions` is an authentication control-plane table and argues admissibility on the same narrow arrangement-plane basis. The corrected text occurrence-specifically identifies synthetic random-token session arrangement for `example.invalid` users, no real credential or production session, and the concurrent-action authentication purpose.
3. **scan-373** (`users`): uses Arsen's verbatim-ready corrected text from `lane-evidence/arsen/scan-373-text-correction-input-2026-12-17.md`, already semantically PASSed in scan-373-only form by Noe.

No registry identity/matching fields are changed: `id`, `file`, `line`, `sqlSha256`, `wrapper`, `targetTables`, `operation`, `classification`, `disposition`, `owner`, `dataClassification`, `removalCondition`, `approvalSource`, `presence`, and `adjudicationStatus` are unchanged.

## Implementer validation

| validation | result |
|---|---|
| `git apply --reverse --check` on patched worktree | PASS |
| reverse-apply to clean registry | PASS |
| `git apply --check` on clean registry | PASS |
| forward apply | PASS |
| `git diff --check -- scripts/gate-c-evidence-registry.ts` | PASS |
| final reverse-apply restoration | PASS; registry restored clean |
| `npx tsc --noEmit --pretty false` on patched state | PASS, exit 0 |
| `npx tsx scripts/generate-gate-c-scan-artifact.ts --scan-core` on patched state | PASS, exit 0 |

Scan-core summary on patched state:

- violations: `0`
- registry entries: `400` total / `389` required / `11` converted-absent
- patched registry sha256 reported by scan-core: `0a9890fe59e4cc6d32f8fcf3b462f671a3a472257d1814b7d41af1569c054fe8`
- positive controls: `59/59` detected; matrix status `pass`
- inventory: `296` exact-target rows, `206` migration-fixture callbacks, `54` unresolved queries
- evaluation unclassified exact-target accesses: `0`; stale/unmatched exemptions: `0`

## Boundaries

- This does **not** authorize arrangement access broadly; it only removes false control-plane-denial boilerplate and states the narrow arrangement-plane admissibility argument for the exact registered occurrences.
- DB-backed execution replay is outside this text-only correction and remains subject to authorized-host validation requirements.
- This patch supersedes scan-373-only artifact `scan-373-text-correction-ci-doctor-v1.patch` for batch composition because Security relay requires one combined scan-365/366/373 correction sweep.
