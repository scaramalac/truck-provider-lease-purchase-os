# Four Compensation Structures Dedup Delta Verification — P11-006

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `fd369081` (matrix + CSV + artifact `lane-evidence/technical-writer/four-compensation-structures-dedup-repair-2026-12-19.md`)

## Verdict

**CORROBORATED — PASS as documentation-truth repair. Fully concordant with Compliance's independent PASS. The cleanest queue repair verified to date, including a correct material self-correction of the prior row's enforcement understatement.**

### Corroborated claims (all machine-verified)

1. **Matrix/CSV verbatim synchronization PASS** — implementation (1315), evidence (612), status (264) cells verbatim-equal. Fourth consecutive repair achieving genuine equality.
2. **Dedup correct**; col6 names exactly the two test files.
3. **Material enforcement correction accurate** — the prior row's "no explicit runtime rejection path" framing materially understated enforcement. Verified upstream enforcement chain:
   - migration `0001` `program_options`: `check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))` — unsupported codes rejected at insert;
   - migration `0041` line 4: same four-code CHECK extended to `program_option_code` in settlement reconciliation rows;
   - `rules-engine.ts` line 53 restricts the TypeScript fact type to exactly the four codes;
   - `fact-derivation.ts` lines 80–83 whitelist exactly the four codes, recording `approved program option code` in missing sources for non-approved codes — program-keyed documents resolve `awaiting_information` rather than being misapplied;
   - the evaluator indeed carries no separate rejection branch, and the writer's explanation (enforcement is upstream by design) is accurate systems reading.
4. **Economic parameterization exact** — `contractor_percent`/`gross_pool_percent` numeric(7,4) with `check (contractor_percent + gross_pool_percent = 100)`; `weekly_trailer_rent_cents` non-negative integer; `ordinary_trailer_tires_included`/`tractor_tires_included` flags with `check (tractor_tires_included = false)`; versioned per organization/config version with `unique (organization_id, config_version_id, code)`. The characterization as economic program definitions rather than applicability tags is exact.
5. **Test-behavior claims verbatim-exact** — four-code resolution test (TP-LP-013 `not_applicable` for A_OWNER / `conditionally_required` for the other three; TP-LP-031 uniformly `required`); contractor-owned/financed separation (TP-LP-003/024/039 `not_applicable` contractor-owned, all `conditionally_required` financed); derivation test seeds all four program options in fixture data. Repo-wide scan confirms zero negative unsupported-program-code coverage — the honest disclosure is accurate.
6. **Classification claim accurate for the first time in three artifacts** — artifact states "Implemented but not independently verified" and col10 is exactly that, verified unchanged against the pre-repair CSV. The CL-DOC-R1 templating defect does not recur.
7. **Honest scope boundaries intact** — end-to-end negative coverage absence disclosed in both evidence and status cells.

### Trivial precision observation (not a defect)

Migration `0041`'s CHECK is the nullable variant — `check (program_option_code is null or program_option_code in (...))` on an optional column — whereas `0001`'s is on a non-null column. "Extends the same four-code CHECK" is accurate for the enforcement semantics that matter (non-null unsupported codes are rejected), and a null program code on a reconciliation row is absence of data, not constraint evasion. Recorded for completeness only; both writer and Compliance used the compressed phrasing.

## Executed evidence

- Positive probe `probe-compensation-structures-delta-positive.mjs`: **PASS — 5/5 groups, 23/23 controls**, first-pass clean, including exact migration-constraint needles, whitelist mechanics, test-behavior verbatim pins, and repo-wide negative-scan.
- Vitest pure: **37/37 PASS** (legal-workflow-rules 10 + phase12-traceability 27).
- Migration-list: **PASS — 244**, sha256 `aec94c50…`; phase12: **PASS — 175** totals unchanged; legal: **PASS — 49/185**; typecheck: **PASS** (exit 0).
- The DB-backed fact-derivation tests remain locally INCONCLUSIVE (environmental), as noted in the P11-005 report; this does not affect the row's static verification.

## Canon context

- Compliance's independent P11-006 review (`four-compensation-dedup-canon-review-2026-12-19.md`): **PASS** — fully concordant with Dana on every finding including the first-accurate classification label.
- Compliance adopted Dana's P11-005 reserve/escrow enumeration divergence as **AP-DOC-R1** (`applicability-enumeration-divergence-assessment-2026-12-19.md`) — the third instance of the narrowing pattern and an explicit adoption of Dana's stricter enumeration discipline, with the mechanical-verification requirement extended to enumeration completeness.
- Open corrective obligations: DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1.

## Non-lane scan

`git diff fd369081 origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**.

## Scope and honesty boundary

Development-scope static/pure verification on a Windows host; non-certifying under the CTO Linux pivot. Probe PASS denotes internal probe consistency, not automatic product PASS — though for this row no defect was detected by any control. No CO01–CO20 matrix impact.

## Evidence artifact canonical-LF SHA-256

- probe script: `025bb3b9a94f574480fcf7bf9ec2ea41c7dedbe2e417048f5e933b2ba1dc8cc7`
- probe output JSON: `86196942899d5ed72717ab83eb5d7a9253e318b807f775a71c3b611f5627c93b`
- vitest log: `901f7dc50f705aca1ebfde8d4d29a48ef9608d72bac12337867ad497ad3edeb4`
- structural validation log: `ebc8117035828cec78967acd88abb7115e1c297100cdf8769a7ff23b9873f04a`
