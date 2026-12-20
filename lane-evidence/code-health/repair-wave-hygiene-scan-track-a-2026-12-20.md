# Merge-train hygiene scan — Track A signing-validation repair branch (pre-batch, non-blocking)
**Date:** 2026-12-20 · **Lane:** code-health · **Mission item:** (2) merge-train hygiene — applied to the live repair wave
**Subject:** `devin/run3-track-a-signing-validation-repair` at 28d3e866 vs integration — the G08/G10 defect-cluster repair, four-commit review surface (778d6bfc, 1bfee41a, a7761e0c, 28d3e866)

## 1. Posture: NON-BLOCKING by doctrine

Everything in this note is **post-certification consolidation queue material, not batch feedback**. The repair is certification-critical, mid-review, and governed by the exact-commit validation doctrine — expanding its diff for hygiene reasons would enlarge the validation surface and delay the re-pin. The repair as-written is correct execution of the CTO's mechanism-complete directive. This scan exists so the duplication is quantified and queued while the diff is fresh, not to impose changes now.

## 2. Positives — what the repair does right (hygiene-relevant)

- **Zero migration touches** — the defect was pure application-layer validation; no db/ files in the diff. Migration chain monitoring unaffected.
- **Mechanism-complete uniformity** — all 10 converted actions use the identical safeParse-redirect idiom; no half-converted stragglers, no divergent per-action inventions. Uniform conversion is itself a hygiene positive: one pattern to review, one pattern to later refactor.
- **Honest-crash exclusions preserved and documented** — authorization/data-integrity errors still throw by design (CTO-adjudicated). The repair correctly did NOT blanket-convert everything; security semantics intact.
- **Shared error module exists** — `lib/legal-workflow/signing-action-errors.ts` is a real shared module, not per-action copies.
- **No dead imports or obvious dead code introduced** in the diff surface (consistent with product-engineer's own verification: probes 23/23, eslint clean, scoped tsc clean — cited, not re-run).

## 3. Quantified duplication introduced (machine-counted on branch bytes)

| Pattern | Count | Nature |
|---|---|---|
| loose-uuid regex literal `/^[0-9a-fA-F-]{36}$/` | 8 | exact literal repetition |
| `workflowPath` derivation block (2-line idiom) | 5 | near-identical clones |
| `sessionPath` derivation block (2-line idiom) | 3 | near-identical clones (two base-path variants) |
| safeParse→redirect→`.data` idiom | 10 | structurally inherent (schemas differ per action) |
| distinct signing_error codes | 2 (`signing-input-invalid`, `signature-intent-required`) | well-controlled vocabulary |

**Assessment:** the 10× safeParse idiom is inherent — each action has a distinct zod schema, no real abstraction is being missed there. The genuine duplication is the **redirect-target derivation**: 8 clones of a two-line idiom plus 8 copies of the regex literal. Consolidation shape (post-cert): two helpers — `workflowRedirectPath(formData)` and `sessionRedirectPath(formData, basePath)` — plus one named regex constant. Estimated -40 lines, zero behavior change, mechanically verifiable by the clone scanner this lane already operates.

## 4. One semantic subtlety worth recording NOW (cheap, prevents future defect)

The loose regex `/^[0-9a-fA-F-]{36}$/` is **not uuid validation** — it accepts non-uuid hex-with-dashes strings. That is correct for its actual purpose: building a redirect target. Its safety rests entirely on the **charset constraint** — `[0-9a-fA-F-]` excludes `/`, `?`, `&`, quotes, whitespace — so the interpolated path cannot break out of its URL position. Two hazards if undocumented:
1. A future editor "tightening" it to a real uuid regex changes redirect-target selection semantics (invalid-but-hex inputs would fall back to the list page — arguably fine, but a behavior change hiding in a "cleanup").
2. A future editor copying it as *validation* logic elsewhere would import a too-permissive check.

Recommendation for the consolidation pass: when extracting the constant, name it for what it is (e.g. `PATH_SAFE_ID_SHAPE`) with a one-line comment stating the charset-safety rationale. No action needed in the repair itself — the code as-written is correct.

## 5. Queue disposition

Added to this lane's post-certification consolidation backlog (alongside xlsx zip-scaffolding consolidation): **ceremony redirect-path helper extraction**, priority low, effort small, mechanically verifiable. Not a batch candidate — pure-internal refactor with zero certification interaction, but zero urgency either.

## 6. Verification method note

Counts produced by machine scan of branch bytes (`git show origin/devin/run3-track-a-signing-validation-repair:lib/actions/legal-workflow.ts`), not diff reading — full-file census avoids undercounting pre-existing vs introduced duplication. Baseline comparison: integration-version file had exactly 1 `safeParse` occurrence; branch has 10 — confirming the conversion completeness claim independently of the CTO's census.
