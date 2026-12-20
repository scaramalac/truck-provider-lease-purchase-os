# CTO — run-2 attribution final adjudication + certification path decision package — 2026-12-20

Composition authority: delegated-owner decision framework (owner ratification of adjudication chain recorded 2026-12-19). Certification scope decision remains owner's closing gate — this document is the decision package, not the acceptance.

## 1. Attribution census — FINAL, machine-evidenced per finding

### 1a. Resolved instrument/arrangement artifacts — zero product evidence (10 of 13)
- EG x7: keyword anti-correlation machine-demonstrated both directions; three shared general-operations surfaces recurring, not seven independent defects (ariel increments 5-9, visual frozen evidence).
- UAT-G00: capture-timing — screenshot is skeleton loading state; DB-side truth passed its own assertion.
- UAT-G02: instrument internal inconsistency.
- UAT-G13: zero-mutation machine-proven (consent rows 1→1); exemplary denial semantics visually confirmed — complete read-only surface, write-absent, transparently explained. Class-D+F. Product behavior CORRECT.

### 1b. Genuine product defect — ONE cluster (G08+G10)
Invalid-input probes in e-sign ceremony write paths (omitted required checkbox; short decline reason) produced unhandled server-error pages instead of controlled validation feedback. Two independent error tokens — separate events, not propagated capture. Valid paths in the SAME scripts completed green → arrangement-sensitivity largely excluded. Mutation integrity held throughout (zero wrongful transitions machine-verified). **Defect class: input-validation error handling. NOT financial integrity, NOT mutation integrity.** Causal-chain pin-pointing (unhandled exception vs error-handler gap) is repair-scope detail, not attribution question.

### 1c. UAT-G14 positive-control — RESOLVED: instrument vacuity, zero product defect
Byte-exact mechanism, CTO-verified at pin bytes independent of trace lanes:
- Probe construction (exec-g14-v2.mjs line 261): `begin; insert; select 'marker' where exists(...); rollback;` concatenated as ONE string passed to `psql -c` (harness2.mjs psqlProbe).
- psql `-c` with multiple statements sends a single simple-query message; **only the last statement's result reaches stdout**. The marker select output can NEVER appear — visibleInTransaction=false by construction. The measurement is vacuous: incapable of passing regardless of product behavior.
- Decisive corroboration in frozen bytes: the C2 exemption control (plain contractors insert, zero gate semantics) failed its visibility check IDENTICALLY (`acceptedWithoutEnforcement: false`, clean exit, null stderr). A product-side absorption mechanism cannot explain both — the contractor insert has no absorption path. Both inserts were ACCEPTED (exit 0, zero stderr) — correct product behavior machine-evidenced.
- Silent-absorption mechanism (i) excluded: enforce_settlement_line_basis never returns NULL (0040/0047 byte-verified — raises or returns NEW); legal gate raises exceptions rather than absorbing; positive linehaul_revenue credit passes both gates correctly by design.
- **G14 carries zero product-defect evidence. The positive-credit read-model visibility surface remains UNMEASURED (neither passed nor failed) — carried as explicit uncovered surface.**

## 2. Machinery repair census (all required regardless of path)
1. psql-probe output construction: multi-statement single-query output semantics — probes requiring mid-transaction visibility must execute statements separately (stdin pipeline or individual -c per statement). Affects G14-class probes fleet-wide.
2. Keyword-classifier instruments (EG family, G08/G10 crash keyword, G00 blocked-vocabulary): replace with structured-state capture or eliminate — anti-correlation demonstrated.
3. Capture-timing discipline: render-completion gating before screenshot/text capture.
4. Baseline-preserving transforms: absolute-count measurements must carry pre-test baselines.
5. Validator v4: pin-era calibration findings (52/56 Horn-A) — re-validation over frozen bytes after repair; existential-vs-per-class adjudicated HERE: **canon semantics is PER-CLASS** (g14Classes arrays structure implies per-class; existential under-measures multi-class gates — release-tester matrix). Emitter+validator repair must implement per-class coverage; verification must inspect per-class not key-presence.
6. Emission completeness: raw outputs packaging, chain screenshots, null-encoding disambiguation, evidence-semantics honest naming (visibleInTransaction-class overclaims prohibited).
7. Audit-correlation measurement coverage; boundary-scan procedure specification; UH-002 wrapper taxonomy.

## 3. Product repair census
1. G08/G10 input-validation error-handling cluster: server-controlled validation feedback for invalid ceremony inputs instead of unhandled errors. Contained scope: ceremony write-path validation. Repair must include positive+negative validation probes measuring CONTROLLED-feedback semantics structurally (not keyword).

## 4. Certification path — RECOMMENDED: repair + re-pin + targeted run-3
1. Land machinery repairs (instruments, emission, validator v4) + product repair (validation cluster) — parallel lanes, small diffs, independent review each.
2. Re-pin per doctrine (pin doctrine has always required re-cut after product fixes; no exception needed or granted).
3. Run-3: full UAT suite re-execution (cost is hours not days — harness exists, environment provisioning proven) + re-validation. Run-2's 39 clean-pass surfaces remain corroborating history; run-3 provides the binding measurement.
4. Rejected: narrow-scope certification of run-2 (defect cluster touches core legal-ceremony surface; certification excluding it is commercially meaningless for a legal-lifecycle platform). Rejected: machinery-only re-measurement without product repair (product defect is real; measuring it again unchanged is vacuous).
5. Scope honesty in run-3 certification record: unmeasured surfaces enumerated (read-model visibility, audit-row correlation, API-level suspended-write denial, per-class coverage) must be MEASURED in run-3 where machinery now permits, or carried explicitly.

## 5. Timeline shape (throughput-informed, not commitment)
Machinery+product repairs: 1-2 days parallel. Re-pin + run-3 execution + packaging: 1 day (proven pipeline). Verification + certification record: 1 day. Owner acceptance closing gate thereafter. Certification realistic completion: 3-4 days, not the hours hoped pre-attribution — the machine caught a real defect and that is the program working as designed.

## 6. What run-2 permanently established (never lost)
- 39/52 scripts clean-pass at exact tuple — corroborating evidence base.
- Zero wrongful mutation anywhere including crash paths — the financial-integrity core held under every probe including the defect-affected ones.
- Environment-resident evidence class + contemporaneity gates — recovery architecture proven.
- The measurement machinery's defects are now enumerated with byte-exact mechanisms — run-3's measurement quality is structurally higher than any prior run.
— CTO

## Addendum — empirical reproduction of the G14 vacuity mechanism (CTO, 2026-12-20T02:52Z)
Live reproduction on PostgreSQL 14 (same major version as probe environment): `psql -At -c "begin; select 'marker_one'; select 'marker_two'; rollback;"` outputs exactly `ROLLBACK` — neither marker row reaches stdout. The vacuity mechanism is not inference but reproduced fact: multi-statement single `-c` invocation prints only the final statement's result. Independent of any product behavior, `visibleInTransaction` was false by construction.
