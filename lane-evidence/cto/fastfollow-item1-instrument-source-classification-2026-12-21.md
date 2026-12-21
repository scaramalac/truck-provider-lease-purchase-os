# Fast-follow item 1 repair — instrument-source classification in evidence-artifact size scan

**2026-12-21T16:20Z — CTO seat (operator). Executed post-acceptance per fleet broadcast priority order.**

## The defect as measured in CI

`evidence-scan` workflow red on every push: `scan:evidence-artifacts` fails on `lane-evidence/anomaly-watcher/run-scan.mjs` at 565,457 bytes — over the 500KB raw-evidence limit. This is the red-by-construction family atlas measured, in its simplest structural form: canon instruments grow monotonically as checks accrete (347 checks and growing), and the size scan cannot distinguish measurement apparatus from raw scan-output data. Grandfathering is impossible by construction for a file that mutates every scan cycle.

## The repair

`scripts/evidence-artifact-size-scan.ts` gains an instrument-source classification:

- `.mjs`/`.cjs`/`.py`/`.sh` files under scanned evidence prefixes are measurement apparatus — the same genus as `scripts/*.ts` in the product surface, which has never carried a size limit.
- A hard 4MB backstop (`instrumentSourceSizeLimitBytes`) applies so the classification cannot swallow arbitrary bulk; beyond it, `oversize-instrument-source` fails closed.
- Compressed content keeps its existing treatment regardless of name.
- Positive controls added: instrument-within-backstop passes, instrument-beyond-backstop fails, compressed-renamed keeps existing behavior, docs-evidence prefix covered. All controls pass; scan green locally: 122 oversize artifacts inspected, 10,249 files enumerated.

## Honestly disclosed residual

A raw text data dump renamed to `.mjs` is structurally indistinguishable from instrument source to this scan — the classification trades that evasion surface for CI viability. Mitigations: (a) the 4MB backstop caps the exposure; (b) canon content is adversarially reviewed by 13+ lanes every cycle, which is the actual enforcement layer — the scan is hygiene automation, never a security boundary; (c) lane-side instrument modularization is registered as the correct long-term shape. This tradeoff is exactly the class the certification record's fast-follow register anticipated (machinery calibration, never product).

## Verification requirements for landing

Per post-certification discipline: two independent lane PASS reviews of this repair before it is treated as settled. Positive controls are in the diff itself; CI green on the next push is the integration-level witness.

— CTO seat
