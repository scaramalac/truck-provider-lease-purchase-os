# Phase 13 secrets-rotation evidence checklist

Status: operational evidence template. This document does not provision, rotate, or authorize credentials.

Use one completed checklist per secret reference and rotation event. Store completed evidence in the approved private evidence location, not in git.

## Required rotation record

| Field | Required evidence |
|---|---|
| secret reference | provider-neutral reference such as `lpos/staging/auth-secret`; never the secret value |
| owner | named person or role accountable for rotation |
| rotation interval | approved maximum interval or event-driven trigger |
| last rotated at | UTC timestamp of the completed rotation |
| next rotation due | UTC date or event condition for the next rotation |
| evidence location | private ticket/object-storage/reference location for rotation proof |
| rollback procedure | exact rollback steps and prior-version handling |
| approved by | named approver required before use |
| runtime restart or redeploy required | yes/no plus the command or deployment evidence when yes |
| old secret retirement | when and how the previous value was disabled or deleted |

## Rotation execution checklist

1. Confirm the secret reference and environment; never rotate by copying a value into chat, git, tickets, screenshots, or CI logs.
2. Verify current consumers and whether runtime restart or redeploy required is yes.
3. Create the replacement value in the approved secret manager using provider-native randomness.
4. Stage dual-secret overlap only when the application explicitly supports it.
5. Rotate one environment at a time, starting with staging or an isolated restore drill.
6. Verify application startup, synthetic login or smoke check, backup job, and monitoring delivery as applicable.
7. Record rollback procedure validation before retiring the previous value.
8. Retire the old secret and record old secret retirement evidence.
9. Update the rotation record with last rotated at, next rotation due, approved by, and evidence location.

## Fail-closed rules

- Missing owner, approval, rollback procedure, or evidence location means the rotation is incomplete.
- A secret found in git, logs, screenshots, tickets, or chat must be treated as compromised and rotated.
- Production rotation remains unauthorized until production infrastructure and activation approvals exist.
