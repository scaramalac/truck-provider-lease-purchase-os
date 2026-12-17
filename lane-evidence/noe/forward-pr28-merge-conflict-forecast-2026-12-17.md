# Noe — forward PR #28 conflict forecast and resolution input (2026-12-17 01:18 UTC)

Read-only integration-lead forecast. This is not current corruption and not a request to rewind anything.

## Machine forecast

After #27 merged at `d10e10f2cb2d8d2325342b148409eb2e69f117d8`, simulated three-way application of PR #28's original delta onto current `main`:

```text
git merge-tree --write-tree \
  --merge-base=4d8a9f46008b042fcf051c26ef94ec9e9a3cd30d \
  refs/remote-current/heads/main refs/remote-current/pull/28/head
```

produces exactly one content conflict:

```text
tests/unit/database-foundation.test.ts
```

No other conflict appeared in the merge-tree output; `tests/unit/auth-security.test.ts` auto-merged.

## Cause

This is mechanical migration-list line contention, not semantic product conflict:

- #27 resolution correctly inserted `0118`–`0120` before existing `0136_legal_audit_export_event_index.sql`.
- #28's original delta appends `0121_manual_execution_independent_review.sql` after `0120` but its base did not contain the later `0136` entry.
- Because the migration expectation is one very long line, the two append shapes textually conflict even though the correct semantic union is obvious.

## Correct resolution if the train halts at #28

Take the current post-#27 `main` migration list and insert exactly:

```text
'0121_manual_execution_independent_review.sql'
```

in sorted order after `0120_signature_webhook_org_secret_derivation.sql` and before `0136_legal_audit_export_event_index.sql`. Do not drop `0136`. Do not copy the old #28 file wholesale. All other #28 semantic changes should apply as in the original patch unless Angel/Viktor find a separate semantic conflict.

## Systemic train implication

The same one-line migration-list pattern is likely to create mechanical halts at multiple later migration-bearing PRs. Recommend CTO/migration steward decide now whether the train operator may use a narrow deterministic union rule for this file only when both sides merely append migration filenames in sorted order. That is a train-machinery decision, not authorization for Noe to edit or merge product branches.

No implementation, merge, branch rewrite, or destructive action performed by Noe.

## 01:22 UTC addendum — systemic permanent fix already exists downstream

PR #35 refactors `tests/unit/database-foundation.test.ts` away from the hard-coded one-line migration manifest and instead expects:

```ts
readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort()
```

That matches the evolved integration-canon shape. Therefore the repeated one-line append conflict is a temporary train-integration hazard for #28–#34, not a desired permanent pattern. CTO/migration steward may either tolerate manual union resolution until #35 or deliberately extract/expedite the dynamic-manifest test refactor earlier. Noe recommends **not** treating the static list union rule as long-term doctrine; it is only a mechanical train-resolution aid until the dynamic-manifest change lands.
