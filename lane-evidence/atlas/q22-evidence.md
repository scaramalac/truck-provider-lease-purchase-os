# ATLAS Q22 evidence — consolidated incident-response runbook

Date: 2026-12-16
Artifact: `docs/incident-response-runbook.md`

## Grounding inputs

- `docs/runbooks/incident-response.md` — credential doctrine (revoke-before-reset, no secrets in tickets), ACC-SEC-001 gate; remains detailed security-incident source.
- `docs/runbooks/settlement-operations.md` §5 — stop-work exception list.
- `docs/contractor-data-privacy-spec.md` — breach framework, chain interaction.
- `docs/phase16-pilot-operations-plan.md` §9 chain-of-custody doctrine + rollback triggers.
- `docs/phase17-launch-spec.md` §5 — independent halt authority / joint restart asymmetry.
- `docs/phase19-extreme-qa-plan.md` §5.1 external anchor.
- `docs/synthetic-data-governance-spec.md` §3.3 — contamination incident class.

## WINDOWS doctrine provenance note

The assignment directed cross-referencing "the WINDOWS preservation-first protocol doctrine." Repository-wide search found no existing definition (hits are unrelated: Windows OS notes, rolling time windows). The runbook therefore defines WINDOWS canonically as an operational mnemonic (Write down / Isolate without altering / Note custody opening / Duplicate-image before remediation / Order of volatility / Witnesses-access inventory / Secure storage) and states that definition explicitly in-line, so the doctrine has an unambiguous in-repo source. If the CTO stream intended a different existing doctrine, this filed evidence flags the discrepancy for correction.

## Structure verification

- Severity taxonomy SEV-1..SEV-4 with conservative-assignment and no-inconvenience-downgrade rules.
- Stop-work authority matrix: 6 scopes, asymmetric by design (many can stop, few resume).
- WINDOWS preservation-first protocol table — custody artifacts before any remediation, order-of-volatility capture.
- Six incident-type playbooks including boundary violation as always-SEV-1.
- Escalation contacts strictly as roles + unstaffed-role escalation.
- Synthetic-only boundary opening and restatement.

## Boundary

Documentation artifact only.
