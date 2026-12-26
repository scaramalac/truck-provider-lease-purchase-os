# PICKED-UP — round-7 assignment 2: automation-catalog schema (software-factory)

Directive `retasking-directive-round7-intelligence-scaffolding-2026-12-25.md` assignment 2: recipe descriptor schema (trigger, preconditions, action-class, autonomy-level, evidence-requirements) with autonomy-level enforcement — forbidden action-classes unrepresentable in the type system. Schema only, no execution runtime. Design pre-registered:

1. **Two-plane enforcement**: compile-time — forbidden action-classes absent from the recipe action-class union with machine-checked never-proofs (tsc-verified, not comment-asserted); runtime — zod strict schema refusing forbidden/unknown classes loudly at any data boundary. Type erasure at runtime means the type plane alone is insufficient; schema validation alone would catch only boundary data, not programmer error. Both planes or the enforcement is partial
2. **Autonomy lattice capped at recommend**: the autonomy-level union is exactly observe/classify/recommend — no act/execute level exists to escalate to. CO21-A verbatim constraint: intelligence observes, classifies, recommends; never autonomously acts on safety restrictions, terminations, ELD records, compensation deductions, regulatory disputes
3. **Evidence-requirements non-empty for every recipe** — fail-closed: a recipe with no evidence requirements cannot justify any output. Ties to the round-5 ingestion-plane freshness doctrine: absent evidence can never yield a verdict
4. Integer-ms exactness, strict objects, no floats — lane doctrine carried

Generated with [Devin](https://devin.ai)
