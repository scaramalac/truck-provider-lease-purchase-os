# Genus-B verdict refinement: correction/ancillary residuals are forward-encoded AP-W2 verification surface — DO NOT REPAIR

**Author**: software-factory lane
**Date**: 2026-12-28
**Status**: byte-decoded; supersedes the genus-B "genuine drift" framing in validate-residual-decomposition-2026-12-28.md

## Byte-truth chain (each step measured, not inferred)

1. Reproduced locally: positive legs of the stage-permission matrices throw `redirect:/forbidden`
   (correction-action line 192 = the APPROVE leg; line 229 classification-confirmation equivalent).
2. Hypothesis eliminations, each by direct measurement:
   - **Role→permission mapping present**: verify-DB `role_permissions` carries
     `financial.approval.prepare <- accounting` etc. — not the failure.
   - **React `cache()` cross-actor memoization dead**: controlled probe with two real arranged
     sessions — `getSessionUser` resolves alpha→alpha, beta→beta, distinct objects. Session
     switching in multi-actor matrices is sound.
   - **Arrangement correct**: direct `auth_session_access_context` probe of the preparer session
     returns perfect roles/permissions/management_permissions — the data plane resolves the
     fixture exactly as arranged.
3. **Guard-level byte-truth** (instrumented `requireManagementContext`, then restored): the deny
   that kills the positive leg is `roles:["executive_management"]` with **`mgmt:[]`** — empty
   management permission set — denied `financial.approval.approve`.
4. **Root cause**: in the integration tree's migration chain, `executive_management` holds NO
   `financial.approval.*` grants at all (verify-DB census: approve ∈ {company_owner,
   financial_controller} only). The test fixture arranges the ratified split
   (prepare=accounting, review=financial_controller, **approve=executive_management**) per its own
   comment citing "**0268 corrective-delete**" — but migration 0268 does not exist in this tree.
   The chain jumps 0267 → 0281; **0268-0280 is the reserved gap for the AP-W2 wave**, whose
   tranche-1 false-merged in PR199 and never landed (arsen discharge-0268-0269 canon).

## Verdict

The four genus-B failures are **forward-encoded tests awaiting in-flight AP-W2 bytes** — the
verification surface is correct against the post-corrective-delete world it was written for.
They are NOT fixture-plane breakage and NOT genuine drift. Any fixture-level "repair" would
weaken or fragment the AP-W2 verification surface — explicitly do not touch. They self-resolve
when the AP-W2 permission-provisioning bytes land (renumbered into the reserved 0268-0280 range).

This refines the assignment recommendation in the decomposition document: there is nothing for
the correction-approval authority-plane owner to diagnose — the test IS the diagnosis, already
correct, waiting for the bytes.

## Validate-green critical path, updated census

| species | count | owner | nature |
|---|---|---|---|
| gate-c scan violations | 0 — DISCHARGED (PR203) | software-factory | repaired |
| matrix `company_owner` role literals | 1 test (7 occurrences) | security-reviewer | C3 adjudication-gated |
| forward-encoded AP-W2 positives | 4 tests | AP-W2 wave (in flight) | self-resolving on landing |
| ancillary-settlement-cycle first-link | (included above pending byte-decomposition — likely same genus, unverified) | — | — |

Until AP-W2 lands, every validate will show exactly these reds — the gate-keeper's sequencing
call for PR200/PR203 should treat this tail as the known-in-flight baseline, not as payload defects.

## Method registration

The instrument-the-guard technique (temporary console.error in `requireManagementContext` with
roles/permission/org/uid, run, restore) is the decisive measurement for any future
positive-leg-forbidden specimen — it separates arrangement defects (wrong roles present) from
mapping defects (right roles, empty permissions) in one run. All probe instrumentation was
restored; tree is byte-clean.
