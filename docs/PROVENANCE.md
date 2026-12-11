# Provenance and migration baseline

This implementation, temporarily public during synthetic development by management direction, was initialized from the independently reviewed planning baseline in public PR #3 at commit `ac642f47e7367b302e60b31948f8d87bd3bb68c0`, with corrective context from public PR #2. No public repository history was rewritten and neither PR was merged by this implementation work.

Preserved requirements and fixtures:

- Four canonical commercial program options and percentages/rent/tire treatment.
- No compensation escalations and no free trailer rental weeks.
- IRP `$65/week`, annual IRP processing `$150`, ELD `$200/month`, fuel administration `$0.15/gallon`.
- `$500,000` annual eligible freight baseline per truck and 15% target carrier operating margin.
- Proposed zero prepayment penalty, subject to counsel approval.
- Proposed ten-business-day lessor-controlled title documentation deadline, subject to counsel approval.
- Canonical escrow regression: opening principal `$10,000`; accrued interest payable `$100`; interest paid `$100`; ending principal `$10,000`; ending interest payable `$0`.
- Prior corrective findings: fuel fee disclosure, trailer-tire exclusion, no retroactive downgrade of lawful trailer elections, contractor-owned versus carrier funds separation, and launch-gate/legal approval requirements.
- Datatruck remains authoritative for applicable TMS records; this platform does not duplicate the TMS.

Files in this repository are new implementation files. Planning DDL/RBAC/configuration artifacts were used as design inputs, then selectively implemented as executable migrations. Not every proposed planning table was implemented because some lifecycles are not yet sufficiently defined; the table-by-table disposition is recorded in `docs/TABLE_DISPOSITION.md`.

Public artifact exports must use an explicit allowlist. Excluding files from a public static site is not access control and must not be treated as such.

## Public export control

`npm run export:public` is the only repository-supported public artifact export path. It reads `public-export.allowlist.json`; the baseline allowlist is intentionally empty, so nothing is exported. Every future entry requires an explicit source, target, and management approval reference. The script rejects secret, credential, migration, application-source, legal/control, security, and internal paths and writes a SHA-256 manifest for any approved export.


## Legal package migration

The 37-template blank legal package (32 core + 5 supplemental), redlines, inventory, structured authoritative content, decision workbook, and prior assessments are preserved under `legal-package/` and imported into PostgreSQL by the seed process. These are synthetic blank templates only; no executed agreements or contractor-private information are included.
