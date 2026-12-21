# Legal/Regulatory Research Register Dedup Delta Verification — P11-004

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `12443e1b` (matrix + CSV + artifact `lane-evidence/technical-writer/legal-research-register-dedup-repair-2026-12-19.md`)

## Verdict

**SUBSTANTIALLY CORROBORATED — the cleanest queue repair verified to date. All matrix/CSV row claims are accurate and verbatim-synchronized; the only defects are artifact-level precision errors that do not touch the canon rows themselves.**

### Fully corroborated (matrix/CSV row content)

1. **Matrix/CSV verbatim synchronization PASS** — implementation (1544), evidence (563), and status (219) cells verbatim-equal across matrix and CSV. Second consecutive repair achieving true cell equality.
2. **Dedup correct** — pre-repair col6/col7 were identical duplication ("Documentation distinguishes official-source text, engineering controls, and decisions requiring counsel"); post-repair col6/col7 are distinct.
3. **Register structure exact** — `docs/PHASE11_LEGAL_RESEARCH_REGISTER.md` carries exactly four four-column tables (official source / verified principle / workflow control implication / open legal decision) across exactly the four claimed domains, with all cited authorities present: 49 CFR 376.11/376.12/391.51/391.23; 382.701/382.703 + PSP + FCRA 15 USC 1681b + DPPA 18 USC 2721; E-SIGN 15 USC 7001/7003 + 815 ILCS 333 + IC 26-2-8; 820 ILCS 405/212.1 + UCC 2A + 810 ILCS 5/9-311 + 625 ILCS 5/3-202 + Illinois ELT mandatory July 1, 2026 + Indiana BMV paper/electronic lien branching + Indiana UCC 9.1.
4. **Exactly seven** preliminary engineering-control conclusions and **exactly eight** required counsel-verification items — machine-counted.
5. **Decision matrix facts exact** — `docs/counsel-decision-matrix-rr026.md` keyed to `legal-package/legal-document-assessments.json`; assessments file has exactly 32 rows, sequentially TP-LP-001 through TP-LP-032, every row carrying all five claimed field families (applicable law, conflicting/incomplete/ambiguous provisions, cross-document dependencies, drafting-quality issues, final counsel-review requirements); the TP-LP-033–049 clause-by-clause assessment gap is explicitly documented verbatim in the matrix.
6. **Zero automated coverage claim accurate** — no test or script references the register or decision matrix; no test references the assessments file; the legal validator does not validate assessments or the register. (The manifest generator reads assessments as input, but nothing validates the file or its completeness — the claim is about coverage *of* these artifacts, which is absent.)
7. **Source-verification date accurate** — 2026-12-12 is the only date in the register; no newer re-verification date exists.
8. **Honest scope boundaries intact** — "not legal advice" in both documents; status correctly claims no legal conclusion or counsel approval and requires licensed-counsel conversion; classification unchanged (verified: `Partially implemented` before and after; rollup totals identical at 175/84/54/etc.).

### Defects (artifact-level, not row-level)

**Defect 1 — artifact mislabels the row's classification.** The writer artifact states "Classification unchanged: Implemented but not independently verified". The row's actual `phase12_classification` is **Partially implemented** (unchanged — verified against the pre-repair CSV). The "unchanged" claim is true; the label cited is false. Artifact-level precision error only — the canon row itself is correct.

**Defect 2 (minor, disposition-pattern) — col6 carries a negative declaration, not test inventory.** col6 `associated_tests` now reads "no automated coverage; manual structural review only". Content is honest and accurate, and unlike P11-002 nothing uncommitted is presented as a test. But MM-DOC-R1 item 3's column-semantics question remains unresolved matrix-wide: the associated-tests column continues to carry non-test prose. Recorded as observation input to the standing obligation, not a new defect.

## Executed evidence

- Positive probe `probe-research-register-delta-positive.mjs`: **PASS — 6/6 groups, 32/32 controls**, including machine-counted conclusions/items, exact sequential assessment-id verification, five-field completeness across all 32 rows, zero-coverage scan, and positive defect detection.
- Traceability Vitest: **31/31 PASS**.
- Migration-list validation: **PASS — 244 migrations**, sha256 `aec94c50…`.
- Phase 12 validation: **PASS — 175 requirements**, rollup distribution identical to pre-repair.
- Legal validation: **PASS — 49 documents / 185 decision rows**.
- Typecheck: **PASS** (exit 0).
- No DB-backed surface implicated by this documentation-only row.

## Canon context

- Compliance's P11-003 canon review (`missing-gaps-dedup-canon-review-2026-12-19.md`) is fully concordant with Dana's independent P11-003 verdict — same two false coverage claims plus inventory omission; MD-DOC-R1 issued. Fifth consecutive convergent independent verification.
- MM-DOC-R1 (P11-002 status cells) remains open — cells still not verbatim at this head.

## Non-lane scan

`git diff 12443e1b origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**.

## Scope and honesty boundary

Development-scope static verification on a Windows host; non-certifying under the CTO Linux pivot. Probe PASS denotes internal probe consistency including positive defect detection, not automatic product PASS. No CO01–CO20 matrix impact.

## Evidence artifact canonical-LF SHA-256

- probe script: `21af2a2c0124a17da4860e62fa63cadb7b49242408424cd5f54665a8072ba70a`
- probe output JSON: `9f88b2cfa833bbc67b80d1993d3eb474902ce31ab235471b00915c3cda639665`
- vitest log: `4478465eb6fc668d86a462d275ee1c5b76ecc7d6b62dde48ecf10c5de2116f2a`
- structural validation log: `9861911971b083c121c7e01057764d2cfad891e2c7fe2efe4730f873579a29ef`
