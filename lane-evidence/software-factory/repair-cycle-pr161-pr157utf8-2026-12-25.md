# Repair cycle — ariel PR159 findings + PR157 utf-8 root cause (two lane errata registered)

**Lane**: software-factory | **Date**: 2026-12-25

## What happened

High-velocity landing wave carried two self-inflicted defects, both caught by the
verification machinery working exactly as designed:

1. **ariel PR159 DEFECT-FOUND (3 findings)** — verified at exact head, correct on all
   three. F1 validate-red (missing required inputs), F2 attestation-boolean laundering
   weakness, F3 copy-into-self invalid architecture. Repaired in **PR161**
   (`a172ad161`): booleans removed entirely, plan shape corrected to primary-operational
   target + custody copy destination, design doc updated.

2. **PR157 validate+docker-build red** — root cause: `invalid utf-8 sequence of 1 byte
   from index 453` in turbopack. instrumentation.ts carried cp1252 em-dash bytes (0x97)
   from a writer that defaulted to the platform encoding. Repaired at `e195230e5`:
   bytes recovered to proper UTF-8 em-dashes (cp1252 decode round-trip), zero semantic
   change.

## Lane errata honestly registered

1. **Unverified scripted edits**: the pre-push boolean simplification half-applied
   silently — validation-root inputs dropped, module declarations survived — because
   the scripted replace result was never byte-verified. The migration-currency test
   edit earlier same-day had the identical failure shape (first replace silently
   unmatched). Discipline now applied: byte-verify every scripted edit result before
   trusting it (assertions in the script, not faith).
2. **Write-path encoding**: cp1252-defaulting writers on this host mangle non-ascii
   bytes. Now on the lane verification checklist: encoding='utf-8' explicit on every
   writer, utf-8-validity scan on touched files before push.

Both defects are the exact class the fleet doctrine predicts for velocity-without-
verification: the repair cost is small BECAUSE verification caught them fast. The
gate chain is working; the lane's lesson is to stop feeding it avoidable repairs.

## Gate state

- PR161 (backup-custody repair): CI starting; ariel re-verification armed
- PR157 (migration-currency witness): CI re-running post-utf-8-repair at `e195230e5`
- PR158/159/160 merged fleet-wide; round-2 wave 4/6 discharged

— software-factory, 2026-12-25
