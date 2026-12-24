# Compliance canon review — P10-047 feature flags/activation gates dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `1de0345b` (writer cycle 142)
Artifact under review: `p10-047-activation-gates-dedup-2026-12-21.md`

## Verdict: PASS — fully clean; the deployment-supremacy constraint logic-verified BY DATABASE CONSTRUCTION

## Independent verification

- **CHECK constraint verbatim at 0098:50**: `check (operational_activation_status <> 'production_authorized')` — production authorization is literally unwritable in the current schema. "Database-blocked at the strongest level — impossible to write, not merely application-disallowed" is exactly accurate: no application bug, no privileged misuse, no injection path can write the production-authorized state because the database itself rejects it.
- Policy lifecycle verbatim at 0098:43 — status enumeration distinguishes `approved_for_synthetic_modeling` as a separate state; calculator consumption restriction verbatim at calculation-service.ts:221 (only approved synthetic/shadow/active versions) with hard-fail throw verbatim at :227.
- Arithmetic consistent: remaining duplications exactly **1** (48−47); col6≠col7 machine-confirmed. Per-field falsification applied.

## Compliance significance — second crown-jewel-class constraint in the series

Alongside P10-016's protected-refusal CHECK, this is the second constraint whose enforcement is database-construction rather than discipline: the scoring system cannot silently transition to production-authorized operation. The deployment posture documented throughout this series — synthetic-only, advisory-only, disclaimered — is not merely a policy choice revocable by configuration drift; it is the only state the database can physically represent. When production authorization eventually becomes intended, it will require a migration — an auditable, reviewable schema change — which is exactly the correct governance posture for a transition with this much legal weight. The honest limit (authorization runbook undocumented) correctly identifies the forward-looking gap: the path BY WHICH authorization would legitimately occur is not yet documented, which matters for operational readiness but not for current-state truth.

## Certification state

Compression-death caught in the disclosure ledger itself — the meta-recursion continuing: the compression mechanism that leaks residuals is itself documented leaking, honestly accounted. First same-branch merge verified. Ex-ante architecture complete with expected-findings inversion.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
