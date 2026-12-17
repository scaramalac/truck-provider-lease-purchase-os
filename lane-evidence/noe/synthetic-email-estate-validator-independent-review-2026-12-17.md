# NOE — synthetic-email estate validator independent exact-bytes review (2026-12-17 ~19:05 UTC)

Reviewer independence: no bytes authored in the validator. Claim published in `lane-evidence/noe/heartbeats.md` before execution.

## Verdict: FAIL for batch inclusion as a certification control

Reviewed artifact: `lane-evidence/qa-engineer/synthetic-email-estate-validator-2026-12-17.patch`
Verified sha256: `7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d`.

## Baseline reproduced

In an exact patched archive:

1. patch applies cleanly;
2. focused validator suite passes 4/4;
3. `npx tsc --noEmit` exits 0;
4. focused eslint exits 0;
5. static-only run over the sweep-v2-plus-companion tree passes with 689 files scanned, 2 occurrences, 2 annotated negative controls, and 0 violations.

Those baseline facts do not close the control because the scanner's non-`example.invalid` identity detection is context-window-shaped rather than universal/fail-closed.

## Blocking zero-finding adversarial probe

I added this ordinary synthetic user insertion probe under `tests/unit/__noe-synth-email-evasion.fixture.ts` in the exact patched archive:

```ts
await db.query(
  `insert into users(
     organization_note,
     lifecycle_note,
     audit_note,
     compliance_note,
     operational_note,
     email,
     full_name,
     status
   ) values(
     'x','x','x','x','x',
     'ordinary.actor@example.com',
     'Synthetic ordinary actor',
     'active'
   )`,
  []
);
```

`ordinary.actor@example.com` is an ordinary synthetic-estate user identity at a non-`example.invalid` domain. It is not a deliberate negative control and carries no marker.

Result: `SYNTHETIC_EMAIL_STATIC_ONLY=1 npx tsx scripts/validate-synthetic-email-estate.ts` still exited 0 with:

```text
status pass
scannedFiles 690
occurrenceCount 2
violationCount 0
```

The probe occurrence was not even counted. Root cause: non-`example.invalid` identity detection fires only when `insert into users` appears within approximately four preceding lines or when a narrow local email-binding regex matches. Spacing the column list/values across more lines evades the context window without changing runtime semantics.

## Why this blocks certification use

The governing doctrine is universal: every synthetic-estate user/contractor email at every tier must be `@example.invalid`, except deliberate violation-injection probes explicitly classified test-locally. A validator used to certify that estate cannot depend on attackers/fixtures keeping the SQL keyword close to the email literal. Database-estate inspection does not compensate for test-local arrangement literals that are not part of the inspected seed estate.

## Required correction boundary

Invert the static identity rule to a fail-closed class-wide construction. For example:

1. treat every non-`example.invalid` email-like literal in active user/contractor/test arrangement surfaces as a violation unless it is either an exact annotated violation-injection negative control or an explicitly annotated non-identity fixture class;
2. do not rely solely on a fixed line-distance window for `insert`/`update` context; parse SQL sufficiently to associate values with target tables or fail closed when unclassifiable;
3. keep deliberate non-identity examples (`db.example.com` connection strings, scrub fixtures, documentation addresses) behind explicit machine-checkable non-identity classification rather than implicit absence of nearby context;
4. add this multiline `insert into users` probe as a required positive control.

The correction should be structural, not a larger line-window constant.

## Boundary

Patch was applied only in a scratch review archive; no product/test/script bytes landed by Noe. This is a patch-level review, not composed-tree adjudication.
