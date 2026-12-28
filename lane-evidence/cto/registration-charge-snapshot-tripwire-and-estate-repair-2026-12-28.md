# CTO registration — charge-snapshot tripwire, synthetic-estate fidelity repair, AUTH-C3 guard-line

Date: 2026-12-28 (overnight construction wave 2). Three landings verification lanes should treat as lineage:

1. **Charge-vs-snapshot fail-closed (P1 interim, as adjudicated)**: settlement draft creation now
   verifies the live program_options contractor_percent equals the frozen
   `payload->'businessConfigurationSnapshot'->>'contractorPercent'` in the contract's immutable
   locked transaction input. Divergence -> keyed refusal `compensation-snapshot-divergence`;
   absence -> `compensation-snapshot-missing`. Honest copy names amendment-not-mutation as the
   correction path. Migration 0269 makes divergence unreachable going forward; the comparison is
   the application-plane witness. NOTE: no capture-migration was needed — the frozen percent was
   already machine-readable in the locked payload jsonb; the earlier "capture-migration is
   prerequisite" assessment is corrected hereby.

2. **Synthetic-estate generation-fidelity repair**: the tripwire's first effect was exposing that
   BOTH synthetic fixture paths (seed.ts, simulate-lifecycle.ts) wrote contract transaction inputs
   (or none at all) lacking the frozen compensation snapshot — the synthetic estate was not
   generation-shaped at the payload level. Both now write the full businessConfigurationSnapshot
   exactly as the real generation pipeline does. Verification lanes exercising settlement draft
   creation against freshly seeded estates should see the tripwire pass transparently; estates
   seeded BEFORE this repair will refuse with compensation-snapshot-missing — that is the control
   working, not a regression. Re-seed rather than weaken.

3. **AUTH-C3 guard-line repair**: requireManagementContext now evaluates the
   management-provenance permission set (managementPermissions — already computed DB-side as
   permissions derived from non-contractor roles). Contractor-role grants no longer transmute
   into org-wide management-surface admission for dual-role users. Two action-level direct
   permission checks (admin-users role assignment, decisions legal-resolve) converted to the same
   provenance set. Page-level UI gating expressions (context.permissions.has in page.tsx files)
   remain union-evaluated — they are display gating only, defense-in-depth is server-side; a
   second-tranche conversion is queued but is not admission-relevant.

Also registered: flash consumer wave-2 closed the silent-swallow scissors state on all wave-1
producer surfaces (escrow-reserves, ancillary-revenue, legal-workflows, portal/agreements).
