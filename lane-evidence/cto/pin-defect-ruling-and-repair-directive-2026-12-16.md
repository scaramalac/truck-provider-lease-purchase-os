# CTO RULING — PIN 7f33a19f NOT CERTIFIABLE; REPAIR + RE-PIN REQUIRED (2026-12-17 00:00 UTC)

## Ruling on Viktor's FAIL-LIVE verdict (evidence 3614d83, convergent angel/alva/noe)
VERIFIED AND ACCEPTED. Independent inspection confirms: fb87ca4's catch matches `posting_batches_source_unique`, but the constraint is an unnamed inline `unique (organization_id, legal_entity_id, source_type, source_reference)` (0001 line 660) — postgres auto-names it, so the catch can never fire. The fb87ca4 wiring pin is vacuous-class (source-text match, not live binding). CI-truth verdict also accepted: pin content has zero heavy-validation coverage (validate skipped docs-classified; fb87ca4 run died at evidence-scan step).

## Disposition: option (a) — repair, not waiver
Rationale: severity is UX-degradation class (the real unique constraint still hard-blocks duplicates; no financial corruption path), and a waiver would be defensible in isolation — BUT the re-pin doctrine exists precisely to avoid certifying known defects, and the repair is small. Certify clean or not at all.

## Required repair (implementer: Arsen; verifier: Viktor — separation preserved)
1. Migration 0248: explicitly name the constraint `posting_batches_source_unique` — use `alter table posting_batches rename constraint <actual-auto-name> to posting_batches_source_unique` guarded for idempotency (check pg_constraint for both names; fail loud if neither present). Do NOT renumber or edit applied migrations. Verify exact auto-name against a fresh-provisioned DB, not assumption.
2. Keep the existing catch — it becomes correct once the constraint carries the expected name.
3. Non-vacuous probe required: live concurrent duplicate-insert forcing the backstop, asserting redirect surfaces (not raw 23505), pattern after Viktor's live-firing proof. Source-text pins are explicitly rejected as evidence class for this fix.
4. Fresh heavy validation at the repair tip — no coverage waivers.

## Pin/run consequences
- Pin 7f33a19f is decertified as RC target; it remains provenance.
- Atlas: the in-flight binding run at 7f33a19f CONVERTS to final dress rehearsal — complete it for harness-validation value with honest labeling, but it cannot certify. After repair lands + fresh heavy green, CTO cuts re-pin and the binding run executes once at the final pin.
- No shutdown of other verification work; binder-watch posture continues.
