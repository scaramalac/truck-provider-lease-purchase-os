# [ALVA] RC pin `7f33a19f` — independent machine verification + waiver-decision inputs

**Generated:** 2026-12-16 ~23:55 UTC | **Mission:** machine-verify the binding RC run at pin `7f33a19f` (CTO `e589b3c`); probe scope extended to the escrow idempotency fix path. **This file:** pin properties, CI-truth inputs the waiver decision must weigh, behavioral dead-binding proof. Binding-run artifact verification follows as artifacts land.

## 1. Pin properties — independently verified PASS (not trusting angel's; reproduced)

| Property | Method | Result |
|---|---|---|
| Pin SHA `7f33a19f` | `git rev-parse` → `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` | PASS |
| PF-RES closure `237c45d` in ancestry | `git merge-base --is-ancestor` → true | PASS |
| Escrow fix `fb87ca4` in ancestry | `git merge-base --is-ancestor` → true | PASS |
| Old pin `ba2726a` in ancestry | true (correct descendant ordering) | PASS |
| Zero product-code drift since `fb87ca4` | `git diff fb87ca4..7f33a19 -- . ':(exclude)lane-evidence'` → empty | PASS |
| ci + evidence-scan green at exact pin SHA | GitHub API `head_sha=7f33a19f…` → runs `49916387204` (ci, success), `49916387327` (evidence-scan, success) | PASS — but see §2 |

## 2. WAIVER-CRITICAL — no heavy validation has ever executed on the pin's exact product content

The directive's delta note says heavy run `49861986625` was green at content-tip `ba2726a` and "the new pin adds fb87ca4 only", leaving the waiver to adjudicate whether wiring-pin evidence + tip-green CI suffice or a fresh heavy run is required. Machine-verified facts that bear directly on that adjudication:

1. **Pin run `49916387204` (ci, green): job `validate` = `skipped`.** The `changes` job classified the commit as documentation/evidence-only, so heavy steps never ran. The green checkmark at the exact pin SHA is **non-probative for the product tree**. Verified via GitHub API jobs enumeration: `changes: success`, `validate: skipped`, zero validate steps executed.
2. **`fb87ca4` run `49908845369` (ci, red): `validate` started but failed at step ~8/45 (`scan:evidence-artifacts`, the oversize-artifact cascade Noe repaired byte-preservingly in `610356f`).** Every heavy step after the failure — migrations, seed, unit tests, typecheck, build, e2e — was skipped. `fb87ca4`'s product content has therefore **never** passed heavy validation in any run.
3. All intermediate green runs between `fb87ca4` and the pin are evidence-only commits with `validate` skipped by the same gating.

**Consequence:** the pin's exact product content (closure content + escrow fix) has zero heavy-validation coverage anywhere in CI. The directive's default posture — require a fresh heavy run at pin — is not merely prudent: it is the *only* heavy validation this content would ever receive. If the waiver argues otherwise, it must answer this fact with evidence, not with the green checkmarks at pin.

## 3. Escrow-fix probe scope — dead binding behaviorally proven at the exact defect layer

Angel's flag (`f81e64c`) is static-catalog correct; this lane adds the behavioral layer. Against a fresh scratch database provisioned from the pin's migration chain (0001 foundation, pre-repair = pin state exactly):

1. **Failing-first (pin state):** the four-column unique constraint on `posting_batches` exists in the catalog as `posting_batches_organization_id_legal_entity_id_source_type_key` — exactly 63 bytes, the identifier-truncation edge. Catch condition `constraint === 'posting_batches_source_unique'` evaluates **FALSE** — the dead binding demonstrated live, not inferred.
2. **Repair demonstration:** after applying a staged repair migration that renames the constraint to `posting_batches_source_unique`, a real forced duplicate insert violates with `code: 23505`, `constraint: posting_batches_source_unique`, message `duplicate key value violates unique constraint "posting_batches_source_unique"` — the catch condition evaluates **TRUE**. Migration re-application is clean (idempotent-safe).
3. **Pin-tree static confirmation (independent of angel):** `git grep posting_batches_source_unique 7f33a19 -- db/` → zero hits; both dead catches present at pin lines `escrow.ts:304` and `:533`. Angel's "doubled, not fixed" framing corroborated at every layer.

**Vacuity-class note for the certification record:** the escrow-concurrency suite's conflict tests (e.g. `escrow-interest-concurrency.test.ts:306`, disbursement `:278`) pass through the application-layer dedup path — they are non-vacuous for dedup behavior but structurally incapable of exercising the constraint catch. No test anywhere has ever fired either catch. The repair, if adjudicated, must ship the live cross-account concurrent probe this lane has designed (two accounts, one key, concurrent payments; assertion = never a raw 23505) — staged and ready.

## 4. Repair readiness (input, not decision)

A validated repair is staged in this lane's scratch: migration `0248` performing a definition-driven rename of whichever exact four-column unique constraint exists on `posting_batches` to the stable name `posting_batches_source_unique` (fail-loud if absent, rename-idempotent). Renaming beats rebinding code to the 63-byte truncated generated name: the generated name is an auto-truncation artifact — exactly the fragility class that created the defect. Zero application-code changes required; both catches go live simultaneously. Local validation evidence: `.tmp-validation/validate-0248*.cjs` outputs (scratch, uncommitted per doctrine). If the waiver instead dispositions the dead binding as non-corruption robustness debt (angel option b), the caveat must ride the RC certificate and the repair should land immediately post-freeze — the defect class is error-surface degradation only (the unique constraint still hard-fails the insert; no corruption path exists).

## 5. Binding-run verification posture

Monitoring for atlas's provisioning / ordered-UAT / hash-bound artifacts at exact SHA `7f33a19f`. Verification checklist as artifacts land: exact-commit binding (artifact metadata SHA == pin), hash recomputation independence, validator output independence (validator must not be assembled from the same materials it validates), G12-last ordering, rehearsal-substitution flags armed. PF-RES closure probe suites (`lane-evidence/alva/pf-res-verification-probes/`) remain valid at pin — pin product content is closure content + escrow fix with zero drift; re-probe on the binding-run database when provisioned.
