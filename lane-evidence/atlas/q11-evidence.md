# ATLAS Q11 evidence — contractor data privacy and retention specification

Date: 2026-12-16
Artifact: `docs/contractor-data-privacy-spec.md`

## Grounding inputs

- Schema inspection at integration tip: `contractors` (legal_name/email/phone, 0001), `contractor_applications` (financial_disclosure jsonb, dot/mc, 0033), `contractor_compliance_records` (insurance/tax_form/safety record types, 0033), `users`/auth tables (email/full_name/ip telemetry, 0225-era), `contractor_disputes`, settlement/reserve/purchase financial tables.
- `0001_foundation.sql` line 413: existing `retention_class` hook on documents — extended into full data-class model.
- `0050` governance control types already include `record_retention` and `litigation_hold` — incorporated into retention governance requirements.
- `0122_signature_webhook_quarantine_retention.sql` — existing append-only-until-approved-retention-expiry pattern cited as the implemented exemplar.
- `scripts/verify-audit-chain.ts` — chain structure for section 5 immutability interaction.
- `docs/phase19-extreme-qa-plan.md` section 5.1 external anchoring — cross-referenced for chain destruction certification.
- `docs/runbooks/dispute-handling.md`, `docs/runbooks/incident-response.md` — operational paths for rights and breach roles.
- Reversal-not-delete doctrine from settlement operations runbook — foundational constraint on deletion/correction workflows.

## Structure verification

- PII inventory by table/domain: 6 domains (identity/contact, compliance, financial, legal-workflow/consent, operations/telematics, biometric non-collection) with [D]/[Q]/[S] sensitivity marking.
- Retention windows: 13-row data-class table with triggers, rationale, deletion mechanisms, all counsel-flagged; plus 4 retention governance requirements including backup-rotation interaction.
- Deletion/correction workflows: reversal-not-delete doctrine applied — financial facts corrected not erased; destruction certificates audit-anchored.
- Contractor access rights: 6 rights (access, copy/export, correction, dispute, deletion with honest residuals, consent withdrawal) with 49 CFR 376.12 mapping flag.
- Breach framework: Illinois PIPA trigger definition, 24h/72h design targets, AG 500+ threshold flag, role allocation, vendor dimension.
- Audit-chain interaction: 5 rules — no chain deletion for privacy, subject-table deletion model, UUID orphan re-identification assessment, access-response inclusion, closeout-only total destruction.
- Illinois context: BIPA-adjacent total-non-collection posture with explicit counsel confirmation flags on license photos and identity-verification vendors.
- Counsel flags: consolidated PRIV-1..PRIV-12 index table for RR-026 workflow consolidation.
- Non-authorization language: opening boundary + section-9 restatement.

## Honest limitations

- Retention windows are design targets explicitly flagged for counsel; none are represented as legal conclusions.
- Section 5 contains two implementation-verification actions (audit-payload PII grep, machine-checkable migration governance) assigned to implementation lanes, not verified here.
- No runtime/database validation performed; documentation artifact only.
