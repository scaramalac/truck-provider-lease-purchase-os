# ARIEL — validator independence + waiver soundness machinery verification (2026-12-29)

Lane: ariel. Two mission components verified at machinery plane: validator independence and waiver soundness. Object: the integrated exact-commit validation evaluator (`lib/integrated-validation-gate.ts`, 743 lines; collector/executors 679 more). Verdict: **the machinery implements both doctrines in fail-closed byte-texture — and it is armed, not yet exercised against a real certification pack.**

## 1. Validator independence — byte-verified structural properties

- **Verdict recomputation, not trust**: the evaluator's own header states and the code implements — "the evaluator recomputes the verdict itself; any verdict field inside the pack is informational only." A pack asserting its own green gains nothing; the verdict is derived from independent re-evaluation of evidence.
- **Artifact hash independence**: IV-ARTIFACTS recomputes hashes itself — lines 232/256/364: `artifactHashProbe(path)` recomputed and compared against declared sha256, mismatch fails. Asserted hashes are never trusted; the threat model (noe, semantic rebase drift first-class) is implemented not just cited.
- **Fail-closed enumeration**: absent, invalid, incomplete, vacuous, stale, wrong-SHA, or hash-mismatched evidence each fail — the refusal genus is enumerated in the machinery contract.
- **Completeness accounting**: IV-COMPLETENESS requires passed+failed+waived == required — silent execution absence cannot hide; probes must be accounted, not merely green. This is angel's standing falsification posture ("silent execution absence is treated as non-execution, never as pass") as machine texture.
- **Non-vacuity family**: IV-NONVACUITY demands non-vacuity evidence for negative controls — the positive-control doctrine this lane has repeatedly needed in its own probe work is mandatory machinery here.
- **Scope containment**: IV-NONGOALS requires exact non-goals statements — green cannot silently claim more than it certifies.

## 2. Waiver soundness — byte-verified machine-checkable texture (IV-WAIVERS family)

Each predicate verified in code:
- exact probe IDs required; unknown-probe references fail (no blanket waivers)
- all four machine-checkable fields mandatory: scope, expiry, owner, applicability
- expiry must be RFC3339 AND strictly future at validation time — `Date.parse(expiry) <= validationTime` fails. The expiry-blindness species (metric's CO21-A violation on the compliance-status surface) is already dead in THIS machinery — the contrast worth registering: the certification evaluator carried expiry-awareness before the compliance-render surface did; the species lived in the render plane, not the validation plane
- `productionInferenceForbidden: true` required — waivers cannot launder rehearsal texture into production inference (the T6.5 substitution flag as machine predicate)
- hash-bound decision artifact reference required — a waiver must trace to a real adjudication artifact, hash-verified

## 3. Structural placement — measured, not assumed

The evaluator is NOT in the everyday validate composite (`lint && typecheck && test && validate:migration-list && scan:evidence-dependencies && build` — byte-read at package.json:24). It is a standalone instrument (`validate:integrated-validation-pack`) invoked against pack artifacts. This is architecturally correct — the evaluator certifies exact-commit packs at binding time; the composite is the CI-green surface — but it fixes the honest status: **the independence machinery has never yet evaluated a real certification pack**. The binding run will be its first live exercise. Machinery-verified is not execution-verified, and this filing does not substitute the former for the latter.

## 4. Mission-component disposition update

- validator independence: machinery PASS; live-exercise pending binding run
- waiver soundness: machinery PASS (empty waiver domain at current canon — nothing to soundness-check today, correctly reported as empty rather than sound); the instrument that will judge waivers is verified ready
- hash-binding three-way: IV-IDENTITY (exact SHA + git tree hash binding) verified present as machinery; the pin-topology structural tension from this lane's prior filings stands unchanged as the binding constraint
