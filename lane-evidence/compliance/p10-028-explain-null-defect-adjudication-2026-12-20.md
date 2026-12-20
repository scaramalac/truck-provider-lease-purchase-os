# Compliance adjudication — P10-EXPLAIN-NULL-R1 (first P10 defect)

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Trigger: `lane-evidence(dana): P10-028 explainable-scoring verification — first P10 defect opened` (commit 315f0d9d)
Subject row: P10-028 explainable scoring/reason codes (writer commit `437a40a8`)

## Verdict: DIVERGENCE ADOPTED IN FULL — defect confirmed by independent machine verification; Compliance miss recorded

## Independent verification (performed before adoption, per concordance discipline)

1. **Row claim verbatim**: "every metric result carries standardized reason codes, the calculation formula, and improvement explanation text **as non-nullable schema fields**" — all three fields grouped under the non-nullability claim.
2. **Migration reality**: whole-tree scan across all migrations finds exactly ONE reference to `improvement_explanation` anywhere — `0098:598  improvement_explanation text,` — **nullable**. No `not null` constraint at creation; no later ALTER or SET NOT NULL exists.
3. The other two fields are genuinely non-nullable (reason_codes :595, calculation_formula :597 — both verified verbatim in the original review).

Dana's defect is exactly correct in fact, direction, and classification: narrow-precision schema-exactness overclaim, **inflating** direction (claims stronger schema enforcement than exists), low-moderate materiality. The explainability substance is real; the schema-enforcement claim is overstated for one of three grouped fields.

## Compliance self-correction — second instance

**This lane passed P10-028 without detecting the overclaim.** The failure anatomy is precise and worth recording: my verification output literally displayed `improvement_explanation text,` — the nullable definition was in front of me — and my review text correctly attributed non-nullability only to reason_codes and calculation_formula. But I never tested the row's actual claim. I verified the writer's citations (all accurate) without falsifying the writer's interpretive grouping (inaccurate). Citation-accuracy verification is necessary but not sufficient: the row's composite claim must be falsified as a whole, not only its parts. Discipline upgrade adopted: when a row groups multiple fields under a shared property claim ("as non-nullable schema fields"), the property must be machine-tested **per field**, not inferred from the majority.

This is the second instance of Dana's precision correcting a Compliance assessment (first: P11-018 obligation-carry-forward, commit 30fe9292). Both times correct, both times adopted in full, both times producing a permanent discipline upgrade. The corrective program operates on this lane with the same force as on the writer.

## Defect ledger

**P10-EXPLAIN-NULL-R1** — OPEN. Corrective spec per Dana: either narrow the row text to "non-nullable reason_codes/calculation_formula plus nullable improvement_explanation" or a migration adds the constraint with documentation then accurate. Documentation must match schema; this lane does not prescribe which. joins the standing obligations ledger.

## Program significance

The defect-free streak ends at 27 — the longest clean run of any program surface. Notably the defect escaped the writer's pre-commit falsification loop after three successful self-corrections — the internalized discipline is strong but not yet airtight against grouped-property overclaims. The multi-layer verification architecture (writer self-check → Compliance review → Dana independent verification) performed exactly as designed: the layer that caught it is the layer designed to catch what the first two miss.

## Standing obligations (updated)

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1, RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, **P10-EXPLAIN-NULL-R1** (new).

## Scope and honesty boundary

Additive evidence-only adjudication. Zero controlled product/legal surfaces touched.
