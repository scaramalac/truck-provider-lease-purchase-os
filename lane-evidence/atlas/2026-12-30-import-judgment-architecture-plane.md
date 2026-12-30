# ATLAS census atom — import judgment-stage architecture: independence throw byte-read, evidence-lineage review lattice, arrangement-fixture findings (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `probe-import-judgment.mjs`, `probe-uploadersod.mjs` · machinery: lib/integrations/datatruck-import.ts `reviewDatatruckImportBatch`

## Byte-read architecture (the deep lattice)

1. **Uploader-independence is a hard throw at write depth** — `if (context.uploaderUserId === input.actorUserId) throw new Error('Import review requires a reviewer independent of the uploader')`; uploader identity derived from audit_events lineage (the upload's own audit actor), not a mutable batch column — the independence check is anchored in the audit chain itself.
2. **Review is evidence-lineage-chained per freight row, not a batch-status flip** — the review action records per-row `freight_transaction` approval events (scope='evidence', type='reviewed') each carrying `evidenceReferenceId` chained via `priorEventId` to the row's SUBMITTED typed delivery evidence. Prerequisite enforced: freight lacking submitted typed delivery evidence cannot be reviewed at all (`lacks submitted typed delivery evidence` throw). Import review judgment is woven into the estate's evidence-lineage architecture — the import plane inherits the full approval-lineage machinery including conflict detection (`Freight review approval lineage conflict`).
3. **Review operates on 'imported' or 'approved' batches** — re-review vocabulary texture byte-read.

## Interaction measurements

4. **Ceremony-first ordering byte-proven** — owner (elevated window expired) attempting self-review: the privileged step-up gate consumed the action BEFORE any judgment logic (`?error=privileged-step-up-required` exact conversion, batch status unchanged). Defense ordering: ceremony precedes judgment evaluation.
5. **Zero-drift byte-verified** — batch remained `imported` through the refused attempt.

## Arrangement findings (honestly filed)

6. **Sysadmin fixture principals exist and are role-active** — atlas-sysadmin-a/b hold active system_administrator roles (fixture file `sysadmin-users.json` byte-verified: onboarded, password set, MFA secrets recorded). However the fixture passwords were invite-flow-generated and are NOT recoverable from the fixture record — login attempts with census-standard credentials refused (`error=invalid`). **Fixture-design lesson filed: arrangement fixtures must record the credential envelope, not just the MFA seed.**
7. **Positive review/approve measurement remains open inventory** — path byte-specified: owner assigns sysadmin to a census-controlled principal (administration ceremony flow already byte-proven positive), target performs judgment stages, owner revokes. Estimated three-principal chain with TOTP-rotation waits.
