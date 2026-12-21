# CODE REAPER — INTEGRATED_VALIDATION_PROBE_SCHEMA wiring analysis (2026-12-18)

Lane: code-reaper. Adjudication-input analysis only. **No patch staged** — unlike the G14 case, mechanical investigation revealed a live two-direction design decision that is not this lane's to prejudge.

## Mechanical facts verified at current origin (`1b0f9472`) and pin `4d5fb191`

1. `INTEGRATED_VALIDATION_PROBE_SCHEMA` (`lib/integrated-validation-manifest.ts:15`) has exactly **one** repository-wide occurrence outside `lane-evidence/`: its export declaration.
2. **Born dead**: introduced in `51df60bb` (release-tester integrated-validation machinery increment 1) and never consumed in any reachable revision — `git log -S` across `lib/`, `scripts/`, `tests/` shows exactly one commit, the introduction.
3. The schema literal `'integrated-validation-probe/v1'` is live wiring used directly in 5 places: collector type annotation (`lib/integrated-validation-collector.ts:227`), two collector construction sites (302, 348), the gate's probe-schema validation (`lib/integrated-validation-gate.ts:408`), and the gate test fixture.
4. **Sibling asymmetry**: `INTEGRATED_VALIDATION_PACK_SCHEMA` (line 14, same module) IS consumed — imported by the gate (line 28) and used in the pack-schema validation comparison (line 167). The module's own convention is schema-constant consumption in the gate; the probe-schema validation one screen away compares against the raw literal instead.

## Why this differs from G14_CROSS_REFERENCE_EFFECTS

G14 was a superseded predecessor: an authoritative schema-pinned external canon JSON existed, making deletion semantically cleared. Here there is no external relocation — the literal wiring IS the canonical implementation and always has been. The dead constant is not superseded-by-relocation; it is never-adopted-speculative API.

## The two-direction decision (owner adjudication required)

**Direction A — delete the constant.** Mechanically trivially safe (born dead, zero consumers). Supporting evidence: type positions (`collector.ts:227` literal type annotation) cannot use the constant anyway, so literal duplication is structurally unavoidable at least in type position; the constant only ever covered a subset of use sites even in principle.

**Direction B — adopt the constant** at the value-position sites (gate.ts:408 comparison, collector construction sites 302/348), matching the pack-schema convention in the same files. Supporting evidence: internal consistency of the certification registry module; single-point-of-change for a future v2 schema bump at value positions.

Either direction is a certification-machinery mutation (`lib/integrated-validation-manifest.ts` / `lib/integrated-validation-gate.ts` / `lib/integrated-validation-collector.ts`) and therefore controlled-batch-only regardless. The choice is a validation-architecture design call belonging to the release-tester/validation owner — the lane does not prejudge it by staging a deletion patch, because the deletion patch would implicitly advocate Direction A while Direction B is at least equally consistent with the module's own pack-schema precedent.

If Direction A is chosen, the deletion is a one-line removal (`lib/integrated-validation-manifest.ts:15`) generable at batch time in seconds; the mechanical evidence above is sufficient for that review.

## Residual truly-dead row dispositions (all four rows now fully investigated)

| row | final disposition |
|---|---|
| `G14_CROSS_REFERENCE_EFFECTS` | cleared by Code Health resolution → **CR-DC-019 staged** |
| `INTEGRATED_VALIDATION_PROBE_SCHEMA` | two-direction wiring defect — this artifact, owner decision |
| `createContractorAction` | governed runway — CTO/product wiring decision (unchanged) |
| `eldGpsProjectionSurfaceFor` | active integration runway — deferred by Code Health (unchanged) |

## Honest boundary

Mechanical textual/history analysis only. No typecheck, test, scanner execution, build, DB work, integrated-validation/binding-run step, or UAT executed or claimed. Windows-host lane-level evidence, non-certifying by construction per `f464c08c`.
