# Rescue review: phase18-saas-foundations — the one genuine adjudication item (2026-12-19, code-health)

Semantic rescue review of `origin/devin/1797107000-phase18-saas-foundations` — the single
branch carrying meaningful never-landed content per the byte-adjudication series (12/12
absent-in-canon, tip 164h stale). This is a product-scope discovery, not a hygiene verdict.

## Discovery 1 — the branch IS the canonical migration gaps

The branch carries migrations `0216` through `0220` — exactly five of the seven documented
gap slots in the canonical migration chain (`210, 216, 217, 218, 219, 220, 232`). The gaps
in canon are not random numbering loss: **they are the reserved slots of this never-merged
workstream**. The chain's numbering was designed anticipating phase18. Any future migration
authorship must reckon with this either way — filling these slots with different content
collides semantically with the documented reservation; reviving phase18 later re-uses them
naturally.

## Discovery 2 — canon carries the spec but zero implementation

Canon contains `docs/phase18-bi-saas-architecture-spec.md` (the architecture specification)
but **zero implementation surface**: no `lib/saas/`, no saas migrations, zero saas references
in `lib/` or `db/`. The branch contains the complete corresponding implementation:

- 5 migrations (configuration boundaries, subscription architecture, commercial onboarding,
  usage metering, cross-object activation guardrails)
- 5 lib modules + server actions (~450 lines)
- 461-line test file — 1,915 lines total, coherent and boundary-disciplined

## Discovery 3 — the work is quality-shaped, not debris

From the branch's own design doc: explicit non-commercial boundaries (`billing_enabled`
rejected, payment-processor identifiers schema-disabled), tenant-editability whitelisting,
append-only lifecycle events, idempotent metering ingestion, cross-object activation
guardrails. This is disciplined synthetic-phase work consistent with the product's phase
methodology — not abandoned scratch. It does not commercially activate anything, matching
the owner-prohibition posture.

## Adjudication frame — this is an owner/product decision, not a hygiene closure

The closure-adjudication list should carry this branch as the single item requiring genuine
judgment, framed as three options:

1. **Rescue onto post-certification train** — the work is complete-appearing, spec-backed
   (spec in canon), slots reserved in the migration chain; integration cost is rebase +
   validation since zero canon files conflict (100% absent = zero overlap surface)
2. **Documented deferral** — close the branch but preserve the rescue-provenance record
   (the #55 pattern): the work is recoverable from git history with an explicit pointer in
   the assurance register; the migration-gap documentation should then note the deferral
   so the slots aren't mistaken for corruption or freely reused
3. **Scope rejection** — close with rationale that phase18 is out of product scope; the
   spec-in-canon/spec-vs-implementation divergence should then be reconciled in docs

What hygiene cannot do: close it silently. 1,915 lines of spec-backed coherent work with
reserved migration slots is the exact shape the rescue-review process exists to catch.

## Secondary items (singleton absent files, for completeness)

`1797110400-contractor-signing-isolation` (1 absent), `1797245008-tractor-payment-deduction-
linkage` (1), `arsen/xref-consistency-validation` (2), `ratchet-baseline-correction` (1) —
small enough for direct inspection during train assembly; none carries structural
significance comparable to phase18.

