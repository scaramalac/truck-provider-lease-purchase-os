# CTO Evidence Report — Compliance Illinois/V5 Legal Track

**Lane:** Compliance / legal-canon steward  
**Report time:** 2026-12-17T03:10Z  
**Delivery path:** lane evidence file because CTO-report MCP transport previously failed with HTTP 403.  
**Current integration head at evidence preparation:** `dff7e6a8d86a0cbadf34e51e8a36033f222a3533`  
**Product/source modification:** none. Controlled legal/product paths have zero local modifications. No HTML/DOCX/PDF regeneration occurred.

**CTO doctrine acknowledged:** main is product-only at convergence; lane evidence remains on the integration branch. V5 host-local confidential documents must never be committed in tree or history. These artifacts are derived compliance analysis/proposals only.

## Executive status

1. **Track 1 — canon-compliance remediation specification:** complete and previously published upstream in commit `0b222060440e9cca587d269f1009fa0f92032b60` (`lane-evidence(compliance): publish canon remediation specification`). That commit is an ancestor of the current lane head.
2. **Track 2 — Illinois legal revision working analysis:** complete for this assignment stage.
3. **Proposal-only 41-slug redline preparation:** complete as controlled clause-level proposals; not applied to source.
4. **V5 legal addenda counsel drafts:** complete as three controlled-format drafts using non-colliding temporary `TP-V5-*` identifiers; not operative.

## Key Illinois reconciliation findings

- The V4 register has **41 rows**, all present in actual `legal-package` source.
- Actual inventory/manifest has **49 documents**. Eight controlled documents are outside the 41-row register: TP-LP-042 through TP-LP-049. TP-LP-048 is nevertheless central to H0 dependency analysis.
- `legal-document-assessments.json` has only **32 rows**, covering TP-LP-001 through TP-LP-032. It omits TP-LP-033 through TP-LP-041. That is an assessment-coverage gap, not absence from the package.
- The populations therefore are distinct: 49 actual controlled documents; 41 required Illinois revision rows; 32 partial legal-quality assessments.
- TP-LP-042 through TP-LP-049 are already occupied, so V5 SaaS/marketplace addenda must not be numbered TP-LP-042+ without collision review. Drafts use `TP-V5-AUTO-001`, `TP-V5-ORDER-001`, and `TP-V5-PUB-001`.
- Inventory rows still cite missing `src/generate_documents.py`; operative source-of-truth is structured JSON rendered by `scripts/generate-legal-package-documents.ts` and validated/imported through the controlled TypeScript/database workflow.
- Existing `legal-package/redlines/*.diff` are historical current-canon diffs, not V5 Illinois redlines.

## Canon-defect impact counts across the 41 register rows

| Finding | Direct | Indirect | None |
|---|---:|---:|---:|
| C-1 applicability/election derivation | 34 | 7 | 0 |
| C-2 equipment-financing economics | 16 | 19 | 6 |
| C-2A unresolved blanks/signing gate | 38 | 3 | 0 |
| H0 financing election/related-party evidence | 20 | 9 | 12 |

The redline preparation order is a complete 1–41 permutation across five waves: classification/operating spine; equipment financing/related-party artifacts; deductions/reserves/optional services; lifecycle forms; internal verification controls.

## Deliverables

- `lane-evidence/compliance/illinois-legal-revision-working-analysis-2026-12-17.md` — narrative working analysis, inventory reconciliation, defect-impact methodology, and redline order.
- `lane-evidence/compliance/illinois-41-slug-defect-matrix-2026-12-17.csv` — machine-readable 41-row mapping with actual inventory/manifest metadata, assessment coverage, defect impact, blockers, priority, and acceptance focus.
- `lane-evidence/compliance/illinois-redline-proposals-2026-12-17.md` — proposal-only controlled redline operations for all 41 slugs, including shared clause library and blocking inputs.
- `lane-evidence/compliance/v5-legal-addenda-counsel-drafts-2026-12-17.md` — counsel drafts for customer automation authorization, usage/marketplace order schedule, and publisher term sheet. Exact confidential commercial values are bracketed rather than copied into public evidence.
- `lane-evidence/compliance/illinois-source-scan-2026-12-17.json` — machine-readable inventory/count summary.
- `lane-evidence/compliance/generate-illinois-v5-analysis.py` and `validate-illinois-v5-artifacts.py` — reproducible generation/validation scripts.

## Validation evidence

- Illinois analysis generator: exit `0`; matrix regenerated at current lane head.
- Controlled legal-scope diff from prior analysis baseline to `dff7e6a8`: empty for `legal-package`, legal generator/validator, `lib/legal-package.ts`, and legal parity test.
- Illinois/V5 structural validator: exit `0`, `errors=0`.
  - matrix rows: 41
  - redline headings: 41 ordered 01–41
  - inventory rows: 49
  - assessment rows: 32
  - inventory extras outside 41 register: 8
  - assessment-present rows in matrix: 32
  - controlled source status lines: 0
  - V5 temporary document IDs: 3
- Confidential source was not copied into the repo. The scan records `confidential_source_copied=false`.

## Binding constraint preserved

No redline regeneration or source application should start until product-engineer's C-1/C-2/C-2A/H0 canon-compliance implementation lands and Compliance probes verify it. Applying these proposals earlier would bake wrong applicability, economics, unresolved blanks, and financing-election facts into regenerated legal artifacts.

## Required next decisions, none blocking completion of this assignment stage

1. Product-engineer implements canon-compliance repair.
2. Counsel/document owner adjudicates the redline operations in a private controlled legal workflow.
3. Management/accounting/counsel populate confidential commercial terms for V5 order and publisher documents privately; they are intentionally bracketed here.
4. Legal document owner assigns authoritative document IDs after TP-LP identifier collision review.
5. Assessment coverage should be extended to TP-LP-033 through TP-LP-041 and reconciled with TP-LP-042 through TP-LP-049 before execution-oriented review.
6. Viktor/adversarial review should test the redline matrix for missed cross-document dependencies before implementation.
