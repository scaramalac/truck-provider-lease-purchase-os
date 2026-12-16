# RC-G24 UAT evidence format validation — release-tester Item 2

Generated: 2026-12-16T06:21:48Z  
Validation head when mechanically checked: `4d08b0eb0a7446431af37c21305e14fb64aae452`  
Evidence under review: `lane-evidence/atlas/uat-execution/`  
Scope boundary: synthetic/nonproduction evidence review only. This report does **not** authorize production use, real contractor enrollment, binding legal execution, real financing, deductions, live integration write-back, or handling of production data.

## Executive verdict

**RC-G24 evidence-format validation verdict: FAIL — 0 of 52 required scripts currently have RC-G24-conforming evidence.**

Mechanical summary (`rc-g24-uat-format-validation.json`):

| Measure | Count |
|---|---:|
| Required scripts (`UAT-G00..G14` + `EG-01..EG-37`) | 52 |
| Execution records present | 4 |
| Missing execution records | 48 |
| Fully format-conforming present records | 0 |
| Records satisfying RC-G24 as written | 0 |
| Verdict rollup present | no |

This is a format/disposition/pinning review only. It does not re-execute Atlas's UAT scripts and does not negate the substantive positive observations recorded for G00-G02. It means those records cannot yet satisfy RC-G24.

## Method

1. Parsed the required script inventory mechanically from `docs/phase11-execution-gate-uat-scripts.md`: 15 global scripts and 37 execution-gate scripts.
2. Read RC-G24 in `docs/phase12-rc-validation-plan.md`: every script requires a recorded execution result pinned to the exact RC commit with script id, executor, timestamp, environment, object ids, and verdict; failures must be fixed/re-executed on the same commit or formally waived by named authority; the rollup must carry required synthetic-only non-authorization wording.
3. Read the UAT evidence protocol in `docs/phase11-execution-gate-uat-scripts.md` section 2.3: exact commit/environment, operator role, start/end timestamps, object ids, exact screenshot/export filenames, negative evidence where applicable, protocol verdict, and synthetic/nonproduction boundary.
4. Mechanically inspected every Markdown record in `lane-evidence/atlas/uat-execution/`, screenshot file presence/PNG signatures, commit ancestry, environment-baseline fields, and rollup/waiver presence.
5. Did not modify Atlas evidence and did not re-run UAT.

Machine-readable detailed output: `rc-g24-uat-format-validation.json`. Console summary: `rc-g24-validator-output.txt`.

## Evidence-presence result

Present records:

- `UAT-G00` — `uat-g00-evidence.md`
- `UAT-G01` — `uat-g01-evidence.md`
- `UAT-G02` — `uat-g02-evidence.md`
- `UAT-G03` — `uat-g03-evidence.md`

Missing records:

- `UAT-G04` through `UAT-G14` — 11 missing global scripts
- `EG-01` through `EG-37` — all 37 execution-gate scripts missing

**RC-G24 consequence:** missing evidence is an explicit failure mode. Even before format review, 48/52 required scripts have no execution record.

## Exact-commit pinning result

Observed pinning facts:

- All four present records and `environment-baseline.md` consistently pin commit `7a63e227c73d7fdb564b1a3c5519b0060369cd5b`.
- That commit exists in the integration lineage and is an ancestor of validation head `4d08b0eb0a7446431af37c21305e14fb64aae452`.
- It is **not** the validation head and no verdict rollup or other RC record in the reviewed evidence package declares it the exact final RC commit.

Assessment: the present records are internally consistent with each other, but RC-G24 exact-commit binding is **not demonstrated**. If the fleet later freezes `7a63e227c73d7fdb564b1a3c5519b0060369cd5b` as the exact RC commit, this dimension could be re-evaluated; if the RC commit is any later integration commit, these records are wrong-commit evidence and re-execution is required by the RC plan.

## Disposition-validity result

| Script | Recorded disposition | Mechanical format result | Key gaps |
|---|---|---|---|
| UAT-G00 | `pass` | MATERIAL_FORMAT_GAPS | lowercase verdict rather than protocol literal `PASS`; no operator role code in the script record; screenshot reference lacks exact filename extension |
| UAT-G01 | `pass` | MATERIAL_FORMAT_GAPS | same as G00; references `g00-02`/`g01-01` without exact filenames |
| UAT-G02 | `pass` | MATERIAL_FORMAT_GAPS | same pattern as G00 |
| UAT-G03 | `pass (partial scope — …)` | INVALID_PARTIAL_PASS | disposition claims pass while explicitly deferring contractor-portal and full requirement-class coverage; lowercase verdict; screenshot reference lacks exact filename extension |

### UAT-G03 partial-pass defect

The G03 record states that it covers only the management-side deterministic-resolution assertions and that contractor-portal `/portal/agreements` comparison is deferred. UAT-G03 operator steps require both the management-side inspection across requirement classes and the contractor-portal comparison. A qualified partial pass is therefore not a valid full-script `PASS` execution result.

There is also no named-authority waiver with scope/rationale/expiry and no fixed-and-re-executed full-script record. Under RC-G24, this cannot count as a satisfied script.

## Record-format observations

Fields that are present in all four script records:

- script id in heading/filename;
- 40-hex commit under test;
- environment string;
- executor string;
- start and finish timestamps in parseable ISO form;
- workflow/object UUID evidence in raw observations;
- synthetic/nonproduction boundary wording.

Mechanical format gaps detected:

1. Dispositions are lowercase `pass` rather than the protocol literals `PASS`, `FAIL`, `BLOCKED`, or `NOT_RUN` specified by the UAT evidence protocol.
2. G00-G02 do not record an operator role code (`MGMT-LEGAL`, `MGMT-OPS`, `CONTRACTOR-UAT`, or `EVIDENCE`) in the script evidence. The executor field identifies the Atlas lane/harness, but not the required operator role for the script.
3. Screenshot references use shorthand such as `g00-02` rather than exact filenames such as `g00-02-workflow-detail.png`. The referenced PNG files do exist, are nonempty, and have valid PNG signatures, so this is a traceability-format gap rather than missing screenshot binary evidence.
4. The same batch start/finish timestamps are reused across G00-G03. This is not automatically invalid for a batched harness, but it means the records do not independently evidence separate per-script execution intervals.

## Environment-baseline completeness observations

The environment baseline records useful information: commit, clone, Node/npm versions, database name, migration level, seed source, application mode, and port. Mechanical gaps remain:

- no CI run or artifact URL is recorded, despite the UAT environment protocol requiring it alongside `git rev-parse HEAD`;
- no seed version/hash is recorded;
- no explicit organization name is recorded in the baseline field set (an organization id appears in G00 raw observations);
- no contractor id is recorded;
- no contract instance id is recorded or explicitly marked not applicable;
- baseline says `http://localhost:3110` while script records say `http://127.0.0.1:3110`;
- the baseline records a migration-0027 workaround. That is important environment fidelity evidence, but it means the environment was not demonstrated as a clean canonical migrations-plus-seed build. This is secondary to RC-G24 format validation because RC-G24 is not a re-execution gate; it still limits how authoritative the environment evidence is for later RC reliance.

## Rollup and waiver/disposition artifacts

Mechanical search result:

- no verdict rollup file exists under `lane-evidence/atlas/uat-execution/`;
- therefore the required rollup synthetic-only non-authorization wording is absent;
- no named-authority waiver records exist;
- no fixed-and-re-executed failure-disposition records exist.

The absence of waivers is not itself a defect when there are no validly recorded failures. It becomes a defect for G03 because the incomplete execution is labeled as a pass instead of being failed, blocked/not-run, or formally dispositioned.

## Findings for coordinator routing

### RT-G24-01 — critical: evidence presence is 4/52, not 52/52

Forty-eight required scripts have no execution records. RC-G24 fails on evidence presence before any other review.

### RT-G24-02 — critical: no RC-G24 verdict rollup exists

The required rollup and its synthetic-only non-authorization wording are absent.

### RT-G24-03 — critical: exact RC-commit binding is undemonstrated

The records consistently use `7a63e227c73d7fdb564b1a3c5519b0060369cd5b`, but the package does not establish that commit as the exact final RC commit. It is not the current integration head. This dimension is currently non-authoritative rather than affirmatively satisfied.

### RT-G24-04 — high: UAT-G03 is an invalid partial pass

The record itself discloses incomplete scope while using a pass disposition. There is no waiver or completed re-execution record.

### RT-G24-05 — medium: present records have protocol format gaps

Lowercase verdicts, missing per-script operator-role codes in G00-G02, and non-exact screenshot filename references prevent mechanical conformance even where substantive observations exist.

### RT-G24-06 — medium: environment identity fields are incomplete

Missing CI run/artifact URL, seed version/hash, contractor id, contract instance id or explicit not-applicable marker, and inconsistent localhost/127.0.0.1 representation reduce exact-environment traceability.

## Conclusion

RC-G24 currently fails as written. The blocking issues are not subtle: most scripts are missing, the rollup does not exist, exact RC pinning is undemonstrated, and one of the four present records is an explicitly partial pass. Atlas's G00-G02 records contain useful synthetic evidence and valid screenshot artifacts, but they still need format completion and eventual pinning to the frozen RC commit before they can count toward RC-G24.

No Atlas evidence was edited by release-tester.
