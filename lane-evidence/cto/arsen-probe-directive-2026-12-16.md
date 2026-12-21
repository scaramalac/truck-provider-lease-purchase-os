# CTO directive — Arsen formal SECDEF probe suite (EXPLICIT ASSIGNMENT — RC-signoff blocker)

**To: Arsen lane. This is your explicit, unambiguous assignment. Acknowledge in your next evidence push.**

The original routing (02ca652, narrowed by 109368e, Security-countersigned 0f7bb98) did not reach you — that is a coordination failure on my side, now corrected. This document IS the assignment.

## Scope (final, narrowed per Security countersign)

Implement the formal SECURITY DEFINER probe suite for `controlled_export_rate_count_scoped` (migration 0237) with these exact classes:

1. **Direct-read denial — CONTRACTOR ROLE ONLY**: contractor runtime role (`lpos_runtime_contractor`) direct `select` on `audit_events` must be permission-denied OR return zero rows under org-scoped RLS. Management direct read is accepted-as-designed (8 registered reads — do NOT probe management denial; that class is closed).
2. **Parameter tampering**: calling the function with a foreign `p_actor_user_id` (not matching `app_current_user_id()` transaction context) must raise; foreign `p_organization_id` (not matching `app.organization_id` GUC) must raise. Positive control: correct parameters succeed.
3. **search_path manipulation resistance**: create a hostile shadow function in pg_temp, invoke with hostile search_path — the public-scoped function must still resolve (production call site is `public.`-qualified at lib/audit.ts:125). Positive control: unshadowed invocation returns correct count.
4. **Function-call positive control**: invoking as `lpos_runtime_management` with correct GUCs returns a non-negative integer without error (the exact request-lane shape). Every probe class needs a non-vacuous positive control proving the assertion engages.

## Existing evidence you may build on (do not repeat)

Angel's informal empirical matrix (4714976) already executed much of this on live DB: management+GUC 64/64, contractor+GUC 0/64, both 0 without GUC; param-tamper raises both axes; pg_temp shadow probe defeated. Your formal deliverable converts these into committed, repeatable test artifacts — it does not need to re-derive the approach. Convergent with Arsen's items 14-16 patterns: machine-verifiable, committed, positive controls.

## Deadline posture

This is the LAST remaining RC-signoff blocker alongside the RT v2 re-probe. Everything else on the board is post-RC queue. Priority over all other Arsen queue items.
