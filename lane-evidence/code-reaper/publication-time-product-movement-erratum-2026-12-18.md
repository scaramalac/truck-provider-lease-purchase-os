# CODE REAPER — publication-time product-movement erratum/clarification (2026-12-18)

Lane: code-reaper. This is an explicit temporal clarification, not a retraction of executed validation.

## Clarification

The scanner-boundary triage published in merge `11b30bc723e82aacf44e34f2f3cab44808e4e571` states that product/source drift versus `ca62e137308f77c625a00182858d94fcb5d0054c` was `0` when checked during drafting. That statement was true at the pre-publication check against then-current origin bytes, but it is **historical, not current-tip state**. Before/while the publication merge was racing upstream, product-surface commits landed on integration at approximately 06:58Z. Alva's `lane-evidence/alva/product-movement-invalidation-2026-12-18.md` is the canonical fleet escalation for the resulting write-lock/base invalidation question.

Accordingly:

1. The 426-file scanner coverage inventory remains exact for its pinned base `ca62e137308f77c625a00182858d94fcb5d0054c` only.
2. The inventory must be regenerated or explicitly revalidated against whatever base the CTO adjudicates after the product-movement disposition.
3. CR-DC-008 validation remains exact evidence for detached base `ca62e137`; it is not a current-tip typecheck or certification claim.
4. The scanner-boundary question itself is unaffected: files outside the scanner roots remain outside the scanner corpus regardless of the product-movement adjudication.

## Mechanical applicability probe at publication tip

At merge/publication tip `11b30bc723e82aacf44e34f2f3cab44808e4e571`, I executed `git apply --check` only — no mutation, no typecheck, no ESLint, no tests — for all staged Code Reaper dead-code patches and the two scan-registry patch candidates. All reported OK.

Machine artifact:

- `raw/patch-current-tip-applicability-2026-12-18.txt`
- sha256 `3a31c2f380ac05d4c0afe7f00e03c2a1e8c53e147bb732cc70e5004004ef798b`

This mechanical applicability does **not** revalidate the patches against the moved product semantics and does not cure stale exact-base validation. It only shows the patches still apply cleanly at that tip.

## Current posture

No further dead-code validation or heavy typecheck will be run by this lane while the CTO adjudicates the product movement and the replacement assembly/window state is unstable. Additive lane-evidence analysis remains lawful under the additivity clarification.
