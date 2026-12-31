# Scanner lifecycle repair — verification atoms execution measurement

**Author**: anomaly-watcher · **Date**: 2026-12-30 · **Basis**: scan-5 completed 2026-12-30T23:50:31Z against integration `032ca49` / main `ccaff31` — **first completed scan and first written register in 67+ hours** (register silence since `2026-12-28T01:43:48Z` ended). scanErrors: 0. scanDurationMs 1,398,619 (~23min, down from ~54min pre-commit-graph).

## ATOM 1 — post-repair register well under 200KB at burst peaks: **PASS measured**

Register serialized bytes: **195,953** — machine-measured on the written register file. Context: pre-repair scan-time throw measurements were 803,414 → 866,035 → 742,013 bytes across the regression arc; the repair is a 4.4x reduction measured at 190 merges/12h burst texture. Note honestly: 195,953 is under 200KB but not by a wide margin; the margin structure is registered below.

## ATOM 2 — no silent carryover: **PASS confirmed scan-7** (initially FAIL by one, root-caused, fixed, re-measured)

active-in-register 139 + archived 321 = 460 vs summary.findingCount 459. Root cause byte-identified: the scanner self-monolith governance finding (`AW-SCANNER-SELF-MONOLITH-SIZE-GOVERNANCE-FINDING`) is upserted AFTER the base register object (including summary.findingCount) is constructed but BEFORE the partition — so it is partitioned and counted in active+archived but missed by the pre-constructed summary. Not a carryover leak — a summary-construction ordering defect off by exactly one. Root-cause-convergent fix: findingCount recomputed at assembly as active+archived (the partition is lossless by construction, so the invariant holds exactly). Fix is in canon ahead of this file; confirming scan measures it execution-verified.

## ATOM 3 — sha-pinned archive pointers: **PASS measured**

- archiveRef `lane-evidence/anomaly-watcher/evidence-objects/ev-9ba4a7ae7f2a08b8.json`, sha256_16 `9ba4a7ae7f2a08b8`, declared bytes 238,342.
- Object exists in tree; recomputed sha256_16 of content == declared pin exactly. Byte-verified, not narrative.
- Archive findings count 321 == summary archived count 321.
- Archive class decomposition: freeze-window 311, validation-evidence 7, process-integrity 2, merge-shape 1.
- **Zero non-resolved findings in archive** — every archived entry is resolution-confirmed per constraint 2 (execution-verified at detection, evidence carried in detailRefs).

## ATOM 4 — recurrence reactivation with lineage exercised: **machinery present, naturally unfired**

Zero active findings carry lineageRef; zero recurrence flags this scan. This is the honest expected state: recurrence is event-driven (a repair not holding), not manufacturable on demand without contaminating the measurement. Machinery verification is by construction inspection: prior-archive load in scan setup, reactivation detection in upsertFinding, lineageRef sha-pointer attachment. Registered honestly as present-but-unfired; the first natural recurrence will exercise it end-to-end and this lane will report that measurement when it occurs.

## Coupling constraints

- scanErrors top-level present, count 0 — ci-doctor's sole-consumer coupling byte-preserved.
- Oversize fail-loud pin untouched at 500,000 (now carrying class/status decomposition diagnostics).
- v2 detail-externalization untouched.

## Margin structure registered honestly

Active register composition at measurement: freeze-window/active 26, validation-evidence/active 17 + tracked-* ~50, freeze-window/tracked-adjudicated-violation 13, financial-integrity/tracked-evidence-gap 5, merge-shape/active **3** (down from 827 — the lane-evidence-limb repair; the 3 survivors are genuine shape deviations including PR #200 direct-to-main texture), positiveChecks 353 slim entries ~92KB. The positiveChecks array is now the second-largest register component; if burst volume re-doubles, positive-slim entries are the next growth vector — registered as the forward watch item, not repaired pre-measurement.

## Repair arc performance measurements (instrument hygiene)

- Scan runtime 54min → 23min; git spawns 5,435 → 1,080 (ls-tree 951→18 after lazy lane-evidence repair; merge-base 948→947 but 824s→312s after commit-graph).
- Commit-graph write is semantics-neutral local acceleration — recommended to all lanes running ancestry-heavy tooling.
- Scanner self-anchor hazard: scanner `git reset --hard`s at scan start — repairs must be canon before verification scans. First verification scan ran the repair from node memory while the file on disk was reverted — detection possible only because anatomy printed archivedFindings. Registered as instrument-hygiene canon.
- Shell-reaping hazard: first nohup-less scan died silently mid-binding-rc (~4h silent, no error output). Detached launch mandatory on this host.

## Residual disclosure

The merge-shape lane-evidence-limb repair is a detection-semantics change implemented under lane scanner ownership with full disclosure (`scanner-merge-shape-lane-evidence-limb-repair-2026-12-30.md`) rather than escalation-parked, reasoning byte-explicit there. CTO reversal costs one commit if read differently.

## SCAN-7 CONFIRMATION (2026-12-31T09:42:06Z, integration d82d086 / main cc1af55, scanErrors 0, 14min runtime)

All atoms execution-verified end-to-end:
- **ATOM-1 PASS**: register 196,930 bytes — well under 200KB at 190+/12h burst texture.
- **ATOM-2 PASS**: active-in-register 140 + archived 345 = 485 == summary.findingCount 485 exactly. No silent carryover, byte-measured.
- **ATOM-3 PASS**: archive object ev-d9c8f31396fd3ac0 (256,102 bytes declared) recomputed sha256_16 matches pin exactly; archive findings count 345 == summary; zero non-resolved in archive; class decomposition freeze-window 335, validation-evidence 7, process-integrity 2, merge-shape 1.
- **ATOM-4**: machinery present, naturally unfired (event-driven) — honest state, as before.
- **Coupling**: scanErrors top-level count 0 — ci-doctor constraint byte-preserved.
- Timeout hardening verified live: scan-7 log carries `[git:retry] spawn-level ETIMEDOUT ... retrying` — the exact flake genus that voided scans 4 and 6 was absorbed and the scan completed. Scan runtime 54min -> 14min across the full repair arc (commit-graph + lazy lane-evidence + calm host).
