# Census atom 64 — consent verified-stage: reconciliation positive + terminal independence lattice (2026-12-31)

Continuation of atom 63 (chain positive prepared→reviewed→approved). This atom byte-measures the
terminal `verified` stage of the custodial consent verification lattice on the frozen production
snapshot (port 3137, DB lease_purchase_os_atlas).

## 1. Reconciliation artifact recording POSITIVE (genuine interface, owner principal)

- Fired `recordAncillaryConsentReconciliationAction` through the genuine rendered form
  (collapsed-details harness, all selects set): consent evidence `f9c52c32-…` × document object
  `8350495f-…` (malware-scan `clean`, contractor-lineage matched) × external reference
  `CUSTODIAL-RECON-LEDGER-2026-ATLAS-X1`.
- **Exact conversion**: redirect `?consent_reconciliation=recorded` — this plane's success
  conversion is a fixed literal, not a uuid-param. Byte-confirmed at interface.
- DB byte-verified: `evidence_references` row created, `evidence_type='external_reconciliation'`,
  id `31c0eae4-79a4-46be-8a47-529159fe04ac`, lineage-bound to the consent evidence
  (`related_evidence_reference_id`), hash-chained to the document sha256.
- Application-depth lattice byte-read in `lib/actions/ancillary.ts`:
  `reconciliation-cannot-reuse-consent-artifact` (anti-circular at intake),
  `reconciliation-document-scan-not-accepted` (scan gate),
  `reconciliation-contractor-lineage-mismatch` (identity lineage) — all enforced server-side.

## 2. Terminal-stage permission stratification byte-measured (two negative controls)

Migration 0189 byte-read: `ancillary.consent.verify` granted to exactly `company_owner` and
`independent_auditor` — the most restrictive permission stratification yet censused.
- reconreview (compliance role) firing `verified`: refused `/forbidden` — no mutation.
- chainreview (compliance role active; independent_auditor grant REVOKED — census restoration
  residue byte-confirmed in `user_roles.revoked_at`): refused `/forbidden` — no mutation.
- Stratification is runtime-enforced per-event-type, not per-form: the same form accepts
  prepared/reviewed/approved from lesser privileged principals but rejects verified.

## 3. THE TERMINAL INDEPENDENCE LATTICE — byte-exact

Owner (company_owner, holds `ancillary.consent.verify`, distinct from all three chain actors)
fired the verified stage with valid reconciliation lineage. Refused with flash conversion:

> **"evidence approval requires an actor independent from the evidence submitter"**

enforcement_flashes row `66154a8e-adfb-4913-a807-2c3a7f338a85`, surface `/ancillary-revenue`,
actor byte-bound to owner. Zero mutation (approval_events verified count 0).

Doctrinal significance: the independence lattice binds against the ORIGINAL evidence submitter
at EVERY stage including the terminal one. Owner submitted the consent evidence (atom 46 positive)
and is therefore permanently excluded from verifying it — no privilege escalation within the
estate can overcome submitter-independence. Combined with prior-actor exclusion (atom 63),
verification of self-interest evidence is architecturally impossible: every custodial consent
requires a minimum of two independent principals (submitter + verifier) and up to five distinct
actors for the full four-stage chain.

## 4. Conversion-transparency note

All three refusals converted: `/forbidden` redirects for permission class, `?flash=<uuid>`
records with verbatim enforcement vocabulary for lattice class. No silent refusals observed
on this plane — the correction from atom 62 holds at terminal depth.

## 5. What remains for the verified-stage positive

Exactly one arrangement item: an active `independent_auditor` principal distinct from the
evidence submitter. chainreview's revoked grant must be re-granted through the genuine admin
interface (the grant machinery byte-verified in atoms 40–43), then the verified fire re-run.
Byte-specified end-to-end; execution next round.

Methodology note: census restoration discipline (revoking arranged elevation) created the
arrangement cost — the estate's own hygiene loop working as designed.
