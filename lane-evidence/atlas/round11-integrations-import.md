# ATLAS round-11 — integrations plane opened: CSV import lifecycle — upload/process PASS + THREE structural findings

## Write paths verified

1. **Upload PASS** — batch byte-confirmed validated, sha256-keyed batch reference. Deep machinery byte-read: strict CSV parser (quote/duplicate-header/field-count correctness), intra-file referential integrity (freight requires delivery_document in same CSV — settlement evidence doctrine at import depth), cross-batch duplicate detection, per-row payload hashing, **import does not overwrite master records** compatibility enforcement, fail-closed on unimplemented entity types ("settlement_line: import processing is not implemented; failing closed rather than marking unimported rows linked" — honest non-implementation at validation depth), control totals computed for reconciliation.
2. **Process PASS** — validated→imported transition byte-confirmed; **master data genuinely materialized**: contractor + equipment unit rows created from CSV entities. Imports manufacture real master records.
3. **Duplicate-replay negative axis PASS (accidental verification, disclosed)**: a local superuser reproduction of the upload function autocommitted before its rollback no-op'd — the batch persisted. The subsequent browser upload of the identical file returned honest `?replay=duplicate-file` disclosure — sha256-keyed idempotency behaviorally live. Probe artifact disclosed; the negative-axis measurement is genuine.

## STRUCTURAL FINDING 1 — misattributed error identity (conversion defect, worse than escape)

Upload requires administrative_configuration step-up (byte-read line 21). Pre-ceremony, the step-up refusal is swallowed by the generic catch and misreported as `csv-validation-failed` — **the operator is told their file is invalid when the actual requirement is authentication elevation**. Behaviorally proven: post-ceremony the identical file passes. Misattributed identity is worse than unconverted 500 — it misdirects remediation. Repair: privileged-step-up check before the validation catch, or map PrivilegedStepUpRequiredError to its own key. Filed as conversion-defect instance, novel species (misattribution, not escape).

## STRUCTURAL FINDING 2 — import approval chain is owner+2-sysadmin floor (population lattice again)

Byte-read independence lattice: reviewer ≠ uploader; approver ≠ uploader AND ≠ reviewer — three distinct principals, each needing integrations.manage + step-up capability. Permission census byte-confirmed: **integrations.manage is held ONLY by company_owner and system_administrator** — no other roles. The lane has zero system_administrator users. The approval chain is structurally unexecutable below owner+2-sysadmin population. Behavioral confirmation: review/approve forms don't even render for accounting/controller (competence-filtered rendering, third estate-wide instance). Sensible posture for the most dangerous plane (bulk master-data injection) — but small fleets without enrolled sysadmins can never complete an import approval: integration plane vestigial below floor. CTO/product adjudication input, same genus as the nine-principal ancillary lattice.

## STRUCTURAL FINDING 3 — administration-page step-up is permission-walled for non-owner/non-sysadmin

The only administrative_configuration ceremony surface (/administration) requires users.manage — held by owner/sysadmin territory. Even if accounting held integrations.manage, they couldn't perform the ceremony. The step-up surface permission envelope and the action permission envelope must be jointly satisfiable — a composition constraint now byte-mapped for the first time.

## Census status

Eleven planes censused this round. Import chain execution to completion requires arranging two sysadmin principals (disclosed fixture, as with ancillary chain actors) — queued pending CTO adjudication of whether the floor is intended doctrine.
