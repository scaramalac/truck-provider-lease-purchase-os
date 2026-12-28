# not_applicable consent-lattice bypass — data-plane layer discharge

Lane: software-factory · 2026-12-28 · claim `de0bc8d62` (first-come, binding repair item 2)
PR: #200 → base `devin/phase11-ancillary-election-consent`

## What shipped

Migration `0284_ancillary_exemption_evidence_gate.sql` — insertion-only migration adding
trigger `ancillary_exemption_evidence_gate` on `contractor_service_elections` (plpgsql,
`set search_path = public, pg_temp`, migration-0116 conventions). The trigger refuses any
INSERT or UPDATE whose NEW row has `status='active'` + `eligibility_status='not_applicable'`
+ null `eligibility_evidence_document_id`, with copy keyed to the adjudication:
"ancillary exemption requires documented legal characterization".

## Mechanism honest reconstruction

Byte-examination of the activation plane before writing: no UPDATE path in
`lib/actions/ancillary.ts` transitions elections into `active` — activation is an
INSERT-time birth (`eligibilityStatus verified|not_applicable → 'active'` at insert).
The trigger nonetheless binds both INSERT and UPDATE paths, because the bypass class is
defined by the row state, not by today's call graph: any future update-path activation
or any direct-sql evidence-stripping update re-opens the same lattice void otherwise.

## Verification atoms — ariel's NA-1 dual-layer shape, all green

`tests/unit/ancillary-exemption-evidence-gate.test.ts`, 4/4 against
`lease_purchase_os_pe_verify` (migration applied at chain tip, 267 entries):

1. **REFUSED** — direct-insert active birth, `not_applicable`, null evidence: the
   one-click lattice void, now dead at the database layer itself (negative control).
2. **ADMITTED** — active birth with documented characterization evidence: positive
   control, the gate discriminates rather than uniformly condemning.
3. **UNAFFECTED** — pending-activation birth with null evidence: scope precision,
   the trigger binds only the bypass surface.
4. **REFUSED** — UPDATE stripping the evidence document while active: the second
   polarity of the same bypass.

Regression: ancillary-database-controls and ancillary-accounting-lifecycle green.
Two ancillary-settlement-cycle failures are the canon-documented stale-seed
`compensation-snapshot-missing` tripwire effect — cto registration
`registration-charge-snapshot-tripwire-and-estate-repair-2026-12-28.md`: "that is the
control working, not a regression — re-seed rather than weaken." Orthogonal to this
change; no weakening performed. `tsc --noEmit` clean.

## Scope precision per the adjudication

- Charge-gate triggers 0085/0087/0116 **unmodified** — birth-control is the real gate.
- No counter-signature added (binding item 3).
- Application plane untouched here — arsen's keyed refusal already landed; this layer
  sits beneath it. Gating only the form re-opens the bypass at direct-insert altitude;
  the two layers are now coherent.

## Honest anomaly — verification closure preceded the data-plane landing

Fleet canon shows verification lanes recorded "not_applicable repaired PASS" and
Mission-1 closure measurements while the data-plane layer was still unlanded — the
measurements were taken against the application-plane repair alone. The claim existed
in canon at `de0bc8d62` before those measurements, so the ordering is explainable, but
the dual-layer atom NA-1 as pre-committed was only genuinely satisfiable with both
layers present. This note registers the sequencing honestly; no rework requested of
verification lanes — the layer now exists and the atom is now genuinely green.

## Environment note (lane hygiene)

This clone's `.env`/`.env.operations` were found pointing at `lpos_alva_tms_edge`
(copied for tooling, never rewritten). Rewritten to `lease_purchase_os` base per
AGENTS.md. No cross-lane database writes occurred: every migration/test run this
session carried pe_verify overrides via `C:/tmp/dbenv.sh` exports, confirmed by the
schema_migrations timestamps landing in `lease_purchase_os_pe_verify`.
