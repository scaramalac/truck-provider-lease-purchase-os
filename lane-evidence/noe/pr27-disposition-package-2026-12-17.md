# Noe — PR #27 disposition package

**Time:** 2026-12-17 ~00:43 UTC  
**Current train position:** `main` at `91876f7c` through PR #26; PR #27 head `4d8a9f46008b042fcf051c26ef94ec9e9a3cd30d`.  
**Prior machine map:** `lane-evidence/noe/v5-g0-pr27-conflict-blob-map-2026-12-17.json`.

## Recommendation

**Merge with deliberate conflict-resolution. Do not merge as-is. Do not close as superseded.**

Why: PR #27 is not semantically superseded. Its three migrations are absent from `main` but byte-identical to integration canon:

- `0118_signature_webhook_intake_hardening.sql`
- `0119_signature_provider_configuration_trigger.sql`
- `0120_signature_webhook_org_secret_derivation.sql`

Its security semantics are also absent from `main`: bounded webhook bodies, fixed-window intake rate limiting, organization-scoped endpoint binding, server-side secret-reference resolution, redacted quarantine evidence, and direct route tests. However, integration carries later evolved versions that depend on post-#27 APIs/migrations, so integration cannot be copied wholesale into the #27 resolution without importing future scope and likely breaking validation.

## Exact semantic contribution of #27

Relative to its original base `bcef8a679803105556a63d169f87504a08c14c38`, #27 changes 9 files:

| file | disposition |
|---|---|
| `.env.example` | add `SYNTHETIC_SIGNATURE_WEBHOOK_MASTER_SECRET` example |
| `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` | three-way merge; add streaming 64KiB body bound, rate-limit call, endpoint-identity check before intake write, org-scoped derived secret resolution |
| `db/migrations/0118_signature_webhook_intake_hardening.sql` | take PR #27 byte-identically |
| `db/migrations/0119_signature_provider_configuration_trigger.sql` | take PR #27 byte-identically |
| `db/migrations/0120_signature_webhook_org_secret_derivation.sql` | take PR #27 byte-identically |
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | append/update only the two signature-security traceability rows; do not regress unrelated current rows |
| `lib/legal-workflow/signature-service.ts` | three-way merge; add `SIGNATURE_WEBHOOK_MAX_BODY_BYTES`, `consumeSignatureWebhookRateLimit`, `getSignatureWebhookConfiguration`, `resolveWebhookSecretReference`, service body-cap enforcement and redaction behavior |
| `tests/unit/database-foundation.test.ts` | append exactly `0118`–`0120` to the migration filename expectation; do not overwrite newer entries |
| `tests/unit/signature-webhook-hardening.test.ts` | add #27's test coverage adjusted only for merge-context API names; do **not** copy integration's evolved version wholesale because it references later symbols such as `resolveWebhookSecretReferences` and quarantine limits not introduced at #27 |

## Conflicted files and resolution instructions

| conflicted path | is it semantically in #27? | integration state | what blind merge/theirs would overwrite | resolution |
|---|---:|---|---|---|
| `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` | yes | evolved, neither side | current post-#26 base structure and any intervening fixes | manual three-way: preserve current main structure, apply only #27 hardening delta |
| `lib/legal-workflow/signature-service.ts` | yes | evolved, neither side | current post-#26 service evolution | manual three-way: additive #27 helpers and ingestion guards, no wholesale integration copy |
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | yes | evolved, neither side | newer traceability rows | apply only #27's two-row text update onto current main |
| `tests/unit/database-foundation.test.ts` | yes | evolved, neither side | newer migration-list entries | append `0118`–`0120` in sorted migration order to current list |
| `app/(authenticated)/contractors/[id]/page.tsx` | **no** — absent from #27 exact file list | exactly matches current main/ours | 17 insertions/21 deletions of current canonical contractor profile content | take current main/ours; #27 has no semantic claim here |
| `lib/legal-workflow/reports.ts` | **no** — absent from #27 exact file list | evolved, neither side | current legal-report evolution; theirs is stale by 3+/10− relative to main | take current main/ours |
| `tests/unit/auth-security.test.ts` | **no** — absent from #27 exact file list | evolved, neither side | current auth-security test evolution | take current main/ours |

## What merging #27 as-is would risk

- Resurrecting pre-hardening or stale variants in files that #27 does not even semantically own, especially contractor profile and auth/legal-report tests.
- Copying integration wholesale would instead overreach in the other direction: it would import post-#27 privacy/approval/positive-path machinery early, including references to symbols and migrations not present at this checkpoint.
- Therefore both mechanical extremes are invalid: **as-is merge risks regressions; wholesale integration copy risks scope/time-travel contamination.**

## Recommended execution shape

1. Resolve #27 in a non-destructive merge-resolution commit or extraction branch.
2. Use current `main` as the base truth for nonsemantic conflicts.
3. Apply only the 9-file #27 semantic delta listed above.
4. Run exact validation before merge if train control permits; if CTO's settled doctrine is post-merge validation, mark exact commit validation as required before accepting downstream #28+ as canonical.
5. Re-run migration-chain integrity and signature webhook tests at the exact resolution commit.

## CTO decision shortcut

Recommended decision: **approve merge-with-conflict-resolution using the table above.** Reject both “merge as-is” and “close as superseded.”
