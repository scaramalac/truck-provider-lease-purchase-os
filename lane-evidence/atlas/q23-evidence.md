# ATLAS Q23 evidence — audit evidence packaging spec

Date: 2026-12-16
Artifact: `docs/audit-evidence-packaging-spec.md`

## Grounding inputs verified directly

- `scripts/verify-audit-chain.ts` — canonical chain construction read directly (previous_chain_hash + pipe-joined fields in exact order: org, contractor, actor_user_id, actor_type, action, entity_type, entity_id, before/after hashes, request_id, approval_reference, application_version, business_config_version_id, contract_instance_id, created_utc) — verification-kit canonicalization documentation accurate.
- Migration `0106` — executed_pdf_sha256/completion_certificate_sha256 64-hex constraints (hash-linked evidence family).
- `docs/BACKUP_RESTORE.md` + commit `7eef1f9` — cross-referential restoration verification (row-to-file hash coherence).
- RC-G05 export allowlist + hash manifest; scrub scanner export gates.
- `docs/phase19-extreme-qa-plan.md` §5.1 external anchoring — chain-verification bundle includes anchor comparison.
- `docs/phase16-pilot-operations-plan.md` §9 chain-of-custody doctrine — custody narrative requirements extend it.
- `docs/synthetic-data-governance-spec.md` §7 — environment classification survives redaction rule.
- `docs/contractor-data-privacy-spec.md` — redaction/privacy interactions, litigation-hold horizons.

## Structure verification

- Four evidence source families with integrity properties and verification tools.
- Five package types with audience/scope posture.
- Chain-of-custody narrative: 6 requirements including skeptical-reader honesty rule (never "proves no tampering").
- External-verifier fingerprint procedure: 5-component verification kit, replication-without-vendor-assistance requirement, trust-dependency disclosure rule.
- Redaction boundaries: 6 rules — never-alter-originals, replacement-not-removal, category enumeration with counsel sign-off, hash-chain awareness pairing, privacy interaction, synthetic labels survive.
- Assembly checklist: 4 sections, all yes/no-with-reference items, assembler≠reviewer.
- 6 prohibited practices including selective inclusion and synthetic-as-real absolute prohibition in legal contexts.
- [COUNSEL] flags throughout — redaction decisions, volunteer-vs-compelled, selective inclusion/candor, protective orders.
- Non-authorization: opening + section-8 restatement.

## Boundary

Documentation artifact only.
