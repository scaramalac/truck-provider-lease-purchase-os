# QA lane evidence — adversarial-probes stale-metadata removal proposal (HV-2 batch input)

**Date:** 2026-12-18T13:02:00Z
**Lane:** qa-engineer
**Status:** batch input only — nothing product-side landed; no freeze bypass; authorizes nothing
**Patch:** `lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-2026-12-18.patch` — sha256 `4aa387e4f11e69e36ea5e9b2a5b0d04fde9b3a7473554f5b4e2da4cfa6f3e9ab`, 949 bytes, LF-only, `git apply --check` passes against pristine HEAD
**Machine validation:** `lane-evidence/qa-engineer/adversarial-probes-stale-metadata-removal-validation-2026-12-18.json`

## 1. What this is

Corrective for finding **HV-2** of QA's fixture-hallucination-vector audit: `tests/fixtures/certification/adversarial-probes.json` carries machinery-output-shaped metadata — `evaluatedAt: 2026-12-16T05:34:42.900Z` and a `summary` block claiming 18 total / 11 matching / **7 named mismatches** — frozen from a one-off evaluation two days ago. The metadata contradicts the current live control (the consuming test re-evaluates all 18 probe inputs every run and requires **zero mismatches**) and is exactly the artifact shape that drifts into citation as if it were current evaluation status.

## 2. Why removal rather than annotation

- Nothing consumes either key — verified across `tests/`, `scripts/`, `lib/`, `app/`. They are pure decoration.
- The `results` entries are probe **inputs** with `expectedVerdict` pins, re-evaluated live; the artifact is a fixture, not an evaluation record. Evaluation-shaped metadata on an input fixture is a category error, not merely staleness.
- Annotation would preserve the misleading shape with a disclaimer; removal eliminates the class. No information is lost — the block was never accurate as current state at any point after its emission.

## 3. The patch

Exactly 14 deletions, zero insertions, one file. No other content touched; `results` array byte-preserved.

## 4. Validation

| Control | Result |
|---|---|
| Focused vitest `tests/unit/phase12-ci-gate-evidence.test.ts` with patch applied | **30/30 PASS** — including the live 18-probe re-evaluation control at zero mismatches |
| JSON validity / probe inventory | parses; 18/18 results intact |
| `git apply --check` against pristine HEAD | PASS |
| Consumer scan for `.summary`/`.evaluatedAt` reads | zero hits |

## 5. Boundary

Batch input only. QA deliberately does not land this: product surfaces are freeze-held and landing authority rests with the batch/CTO process. Trivially composes with anything — single-file deletion-only diff with no dependencies.
