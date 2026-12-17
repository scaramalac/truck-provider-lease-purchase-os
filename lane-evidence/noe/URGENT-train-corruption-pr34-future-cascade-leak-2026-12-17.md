# URGENT Noe — train corruption: PR #34 merged future cascade content (2026-12-17 01:35 UTC)

**Immediate train halt required. This is actual content corruption of the intermediate integration surface, not a doctrine disagreement and not merely a pending-check issue.** No rewind or destructive action has been performed by Noe.

## Exact machine facts

Current `main`:

`9cc70e2c` — merge of PR #34.

PR #34 merged head:

`2aa351105a8075f8a5955351c804fa411289e30b`

That head is a merge commit with parents:

1. original #34 head `d1397110e354ffcd476b3ed92454d210b5726351`;
2. **`8cb3edf92812443ac2f1d435583dfeb6517b2fff`, which is current PR #39 head — not the correct #33/#34-chain predecessor.**

This is the root cause: the cascade resolver merged the wrong downstream head (#39) into #34, then the train merged #34 into `main`.

## Contamination evidence

Diff from correct post-#33 main `b7eda4aa` to current post-#34 main `9cc70e2c` adds future migrations that do not belong to PR #34:

- `0135_single_active_signature_document_envelope.sql`
- `0136_signature_envelope_document_immutability.sql`
- `0137_signature_envelope_document_parent_lock.sql`
- `0138_identity_token_idempotency.sql`
- `0139_purchase_payment_idempotency.sql`
- `0140_legal_generation_immutability.sql`
- `0141_document_upload_idempotency.sql`
- `0142_document_upload_identity_immutability.sql`
- `0143_document_upload_identity_scope_immutability.sql`

The same diff also adds or mutates future-scope files including `lib/auth/token-issuance.ts`, `lib/documents/upload.ts`, `lib/lifecycle/purchase-payments.ts`, `lib/legal-workflow/envelope-status.ts`, document-upload idempotency tests, purchase-payment idempotency tests, administration/MFA/reset-password surfaces, and broad lifecycle/signature service changes. This is far outside PR #34's exact intended file scope.

## Immediate machine consequence

Current `main` migration inventory: 144 files with duplicate canonical migration ID **136**:

- already canonical at #23: `0136_legal_audit_export_event_index.sql`
- leaked future file: `0136_signature_envelope_document_immutability.sql`

Migration governance therefore fails closed. This is exact content corruption of the integration surface under the CTO's own red/corruption escalation rule, independent of the separate unadjudicated question whether the signature `0136` migration should eventually exist.

## Required immediate posture

1. Halt the train now. Do not merge #35–#40 or any downstream branch.
2. Freeze the wrong-cascade mechanism before it produces additional merge commits.
3. Do not rewrite/force-push already merged heads unless owner+CTO explicitly order recovery; CTO's prior no-rewinding rule remains relevant.
4. CTO must adjudicate recovery: possibly a corrective forward merge that removes wrongly leaked content, or an explicitly authorized reset/rebuild from post-#33 `b7eda4aa` if owner approves destructive recovery. Noe makes no recovery recommendation beyond halt+explicit adjudication.
5. Every downstream branch that used `8cb3edf9` or other wrong cascade parents must be inventoried before any further merge.

No implementation, merge, branch rewrite, or destructive action performed by Noe.

## Addendum — completed red evidence on merged #34 head

The merged #34 head `2aa351105a8075f8a5955351c804fa411289e30b` subsequently completed validation as **failed** in GitHub Actions runs `49951358593` and `49951355556` before/around the merge window. Failure excerpt from run `49951358593`:

```text
FAIL tests/unit/database-foundation.test.ts > PostgreSQL foundation controls > has versioned migrations and critical foundation tables
AssertionError: expected [ '0001_foundation.sql', …(143) ] to deeply equal [ '0001_foundation.sql', …(132) ]
```

Thus this is also a completed-failure red-merge condition under CTO's red-check doctrine, in addition to the substantive future-content corruption. Exact `main` validation for `9cc70e2c` was still in progress at observation time; the red result above is for the actual merged PR head.
