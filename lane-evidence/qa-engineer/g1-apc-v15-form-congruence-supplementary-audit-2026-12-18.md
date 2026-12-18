# QA lane evidence — v1.5 extraction-inventory form-congruence supplementary audit (addendum to the v1.5 review)

**Date:** 2026-12-18T17:25:00Z
**Lane:** qa-engineer
**Status:** additive audit evidence supplementing `g1-apc-v15-machine-consumability-review-2026-12-18.md` at the same design commit `48362f6bda50472c9960a6c1ac75e82c6cf35f44`. Evidence-only; no authorization. Purpose: bound the v1.6 corrective scope beyond the canonical-heading defect cluster.

## 1. Inventory form census

All 1,808 inventory entries carry one of three forms: `markdown_leaf_item` 1,486, `canonical_heading` 66, `table_row` 256. Per-artifact: APC 636, grammar 288, source 172, entity 212, resolver 186, domain 150, implementation-plan 164 (counts consistent with the software-factory disclosure).

## 2. Supplementary findings beyond the canonical-heading cluster

**SUP-1 — one major-section heading misclassified as leaf item.** APC `## 10. Probe result lifecycle` is covered by entry `HSREQ-APC-0489` classified `markdown_leaf_item` while its bytes are a depth-2 markdown heading. Whatever regeneration corrects the canonical-heading displacement must also re-derive form classification from line content, not position — this entry proves form/content incongruence is not confined to the `canonical_heading` class.

**SUP-2 — blank-line entries are pervasive and digest-participating.** 89 APC inventory entries classified `markdown_leaf_item` cover empty lines (`\n`-only), plus 2 of the misaligned `canonical_heading` entries. Blank-line entries are semantically inert but participate in requirement-binding populations under rule 7 ("every inventory entry in that probe section") and in extracted-byte digests. They are binding-neutral in the current matrix (uniformly present in both expected and bound sets — verified during the cascade analysis), but the v1.6 corrective should decide explicitly whether blank lines are requirements at all; if they are retained, their presence in binding populations should be deliberate rather than incidental.

**SUP-3 — leaf-item content shapes are heterogeneous but not defect-evidence.** Crude shape scanning flagged 93 APC leaf items not matching list-item syntax — but inspection shows these are legitimate prose lead-in lines (`Rules:`) and alpha-suffixed enumerations (`1A.`, `5A.`, `21A.`) that the scanner's heuristic mishandles. No declared per-form content-shape rule exists beyond the heading classification, so these are not conformance violations. QA notes the absence of a declared shape rule as a minor machine-consumability observation only — not a finding — because extraction semantics depend on byte ranges, not line syntax, for leaf items.

**SUP-4 — displacement pattern confirmed uniform.** Byte inspection around misaligned entries shows the invariant structure: entry covers the final content line of the preceding section; blank line follows; true heading line follows uncovered. This is consistent with a line-attribution off-by-one in the presence of blank separator lines (the displacement skips the blank), offered as a root-cause hypothesis for the regenerator — not verified machinery, since no generator implementation exists in the design tier.

## 3. Corrective-scope summary for v1.6

QA's combined evidence bounds the corrective exactly:

1. regenerate APC canonical-heading byte ranges so entries select true heading lines (52/52 probe coverage restored);
2. re-derive form classification from line content (SUP-1 class eliminated);
3. disposition blank-line entries explicitly (SUP-2);
4. re-verify downstream: extracted-byte digests, per-probe binding exactness under raw-markdown reconstruction (should reach 52/52), matrix digests unchanged in content but regenerated in whatever digest-participates;
5. acceptance criteria are machine-encoded in `validate-g1-apc-v15-machine-consumability.py` checks `v15-canonical-heading-form-content-congruence`, `v15-markdown-heading-coverage`, and `v15-requirement-binding-probe-section-exactness` — all three currently failing against v1.5 bytes and passing is necessary but not sufficient for v1.6 adoption review.

## 4. Boundary

Evidence-only. No product/test/script mutation. No confidential contents inspected — analysis operates on published off-integration design bytes only.
