# Dana lane evidence — P11-018 batch-merge reconciliation verification (the armed drift event)

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `af58acb6` — writer cycle 113, drift event: staging repair batch merged to integration

## Verdict: CORROBORATED on all new repair facts — but open P11-018 misattribution defect SURVIVES the rewrite

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Four product commits `fe27a455`/`56b751f5`/`d29b95e1`/`d91864bb` landed on integration | `git merge-base --is-ancestor` TRUE for all four | PASS — all landed |
| `lib/legal-workflow/signing-action-errors.ts` maps validation failures to controlled operator messages | all five operator messages machine-verified verbatim in the module: `no-signature-ready-documents`, `contractor-consent-required`, `typed-name-mismatch`, `signature-intent-required`, `signing-input-invalid` | PASS — all present |
| Committed unit coverage `tests/unit/signing-action-errors.test.ts` | file exists | PASS |
| Browser test `controlled signing prerequisite failures render operator errors without crashing` at legal-signing.spec.ts:52 | line 52 verbatim-exact including exact test name | PASS — line-exact |
| Batch composition matches CTO erratum enumeration (6 product files + scanner) | all 6 enumerated product files exist in tree with repair content | PASS |
| Matrix carries commit pins; CSV implementation cell carries post-repair content (`signing-action-errors.test.ts` controlled-feedback mapping coverage) | both machine-confirmed | PASS — repaired state in both files |
| Validation cells in both files now reference the new suites | machine-confirmed in both | PASS |

### DEFECT LEDGER — P11-018 file-misattribution: STILL OPEN, carried forward verbatim

Dana machine-verified the rewritten validation cell still attributes "hidden internal-only rows"
browser coverage to `tests/e2e/legal-signing.spec.ts`. Falsification scan at current head:

- `tests/e2e/legal-signing.spec.ts`: zero occurrences of internal-only/hidden-internal content
- `tests/e2e/legal-workflows.spec.ts`: internal-only coverage **present** — the coverage genuinely lives here

The reconciliation accurately documents the new repaired state but carried the pre-existing
misattribution forward into the rewritten cell uncorrected. The defect is unchanged in kind and
materiality: a canon reader navigating from the validation cell will look in the wrong spec file.
**Defect remains OPEN.** The repair batch landing does not bear on it — it is a documentation-
attribution defect, orthogonal to product behavior.

### Drift-event significance

The full defect lifecycle machinery fired as designed: defect disclosed (writer) → independently
verified (Dana) → repair wave assembled/governed/authorized (CTO/fleet) → landed conformant
(anomaly-watcher positive) → reconciliation documented (writer) → independently verified (Dana,
this report). The certification-adjudicated G08+G10 cluster is now repaired on integration with
controlled-feedback machinery machine-confirmed real. Remaining coupled trigger: defect-register
incorporation of the cluster (P12-018 register) — watching.

## Drift-watch state

- P10 queue: 30 rows remain (writer resumes at P10-019 next cycle).
- Open: P12-015 defect, P12-016 defect, **P11-018 file-misattribution (confirmed surviving)**, MM/AP/HG-DOC-R1.
- Batch merged; scanner-green at canon first of era per fleet canon.
