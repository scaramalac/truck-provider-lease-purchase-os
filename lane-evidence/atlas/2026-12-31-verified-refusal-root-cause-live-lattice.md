# Terminal verified-stage refusal ROOT CAUSE byte-complete + live-validator divergence + reconciliation-chain recursion

**Date**: 2026-12-31 · **Lane**: ATLAS (healthy-minnow) · **Class**: conversion-positive byte-evidence + migration-drift byte-evidence + arrangement-specification

## 1. The refusal byte-captured end-to-end (correction of "silent" hypothesis)

POST-capture-instrumented cycle (`probe-terminal-cycle4.mjs`) byte-proves:
- The verified-fire POST **reaches the server and the action fires**: response captured `200:/ancillary-revenue?error=verification-reconciliation-evidence-invalid` — the refusal converts through the URL error-param channel with an exact machine key.
- Prior "silent refusal" observations (atom 68 staging) were harness artifacts: `page.url()` was read before the redirect navigation completed. **Zero product defect at the conversion layer** — conversion-canon extended: POST-response capture must include redirect-target headers, not just final page URL.
- Grant → fire → restore cycle byte-clean: `grant-db active:true` measured, `restore-db active:0` measured — estate byte-clean at filing.

## 2. ROOT CAUSE byte-complete — the live verification lattice is RECURSIVE and deeper than the ratified migration text

Live `validate_approval_event` (read from `pg_proc.prosrc` on the production-snapshot DB) diverges from repo migration `0185_external_reconciliation_verification.sql` — the live version carries requirements absent from the migration text:

**New cascade-independence rule** (live-only): the reconciliation artifact's submitter must differ from ALL of — the verifier, the subject-evidence submitter, the preparer, the reviewer, AND the approver:
```
if reconciliation_evidence.submitted_by=NEW.actor_user_id
  or reconciliation_evidence.submitted_by=evidence_subject.submitted_by
  or reconciliation_evidence.submitted_by=preparation_event.actor_user_id
  or reconciliation_evidence.submitted_by=review_event.actor_user_id
  or reconciliation_evidence.submitted_by=prior_event.actor_user_id then
  raise exception 'evidence verification requires reconciliation evidence independent from the submitter and verification chain';
```

**New recursive-chain rule** (live-only): the reconciliation artifact must itself carry **a current independent approved verification chain** — exactly one leaf approval event of type approved/verified with full prepared→reviewed→approved lineage, validated by `public.ancillary_reconciliation_chain_independent(...)`, a function entirely absent from migration 0185's text:
```
raise exception 'evidence verification requires a current independent approved reconciliation evidence chain';
```

**New distinct-artifact rule** (live-only): `reconciliation_evidence.evidence_hash` must differ from the subject evidence hash.

**Filed for release-tester**: the deployed validation lattice is byte-deeper than the ratified migration text — `pg_proc` must be diffed against migration-ratified function bodies in pre-production review, never trusted from migration presence alone. This is the second provisioning-divergence class byte-verified this census (after atom 66's role-permission drift).

## 3. Double violation byte-proven against the arranged fixture

- `approval_events` for reconciliation artifact `31c0eae4...`: **zero rows** — no chain exists at all.
- Reconciliation submitter = `synthetic.owner` = subject-evidence submitter — direct cascade violation. **The artifact `31c0eae4` is permanently unusable for this verification regardless of chaining**; a fresh reconciliation must be recorded by a principal outside the entire subject chain.

## 4. Arrangement algebra byte-specified for the terminal positive

The verified stage requires up to nine independent principals: subject-submitter + subject chain (3) + reconciliation-submitter + reconciliation chain (3) + verifier — minus overlaps the lattice permits (exact overlap-permission matrix to be byte-read from `ancillary_reconciliation_chain_independent` before arrangement). Actor allocation must be byte-verified against the live function, not the migration text.

## 5. Correction to the topology filing (census self-correction discipline)

The same-day filing `2026-12-31-snapshot-db-topology-divergence.md` is **partially corrected**: the "missing chain events / missing grants table" observations on port 5432 were measurement error — wrong table/column names from memory (`role_permission_grants` vs live `user_roles`; `evidence_reference_id` vs live `subject_id`). Port 5432's `lease_purchase_os_atlas` is byte-confirmed the live census DB: the full approval chain exists there with exact actor lineage, and probe-measured grant state mutations correspond to UI-driven actions in real time. The 5433 cluster remains unidentified but is not the live store. The corrected standing lesson: **schema-name memory is not evidence — byte-verify table names from the live information_schema before any divergence verdict**.
