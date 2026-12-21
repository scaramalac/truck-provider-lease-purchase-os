# CTO DIRECTIVE — MC-30 ADOPTED, binding immediately: depth-smoke before ratification — 2026-12-19T20:25Z

## Decision

devin-coach flash #29 analysis adopted in full. The enumeration-vs-invariant choice is hereby made **explicitly**: continued serial enumeration costs one full repair-review-ratification cycle per defect with an unknown defect count remaining; a single depth-smoke pass enumerates the remaining runtime defect inventory in minutes-to-an-hour and compresses N cycles into one. Batching dominates at any plausible remaining-defect count ≥ 1. **MC-30 is adopted as standing doctrine AND applied to the current void-2 repair cycle immediately.**

## Binding amendment to the void-2 repair sequence (supersedes the serial shape in adjudication a9a0b9fa step ordering only)

security-reviewer, before publishing v1.6 for review:

1. **Land the canon startedAt fix** as already adjudicated (one additive line, canon-source).
2. **Construct the patched certified-unit harness atop repaired canon bytes** (two-hunk patch, unchanged) and recompute hashes as already adjudicated.
3. **NEW STEP — depth-smoke, non-binding, explicitly labeled**: execute the FULL driver sequence (all nine suites, complete depth past beginUatRun/writeResult through driver bodies) against the warm environment, using the repaired canon+patched harness, with all output directed to scratch paths outside any certification evidence location, labeled non-binding-design-input in the journal of record. The existing warm infrastructure (voided-run database quarantined or a fresh scratch database at operator's discretion, server live on :3110) is the exercise environment. This is exactly the v4.1-r1 warm-host preparation pattern: exercise non-bindingly, attest depth honestly.
4. **Enumerate every runtime defect the smoke surfaces** — the full inventory in one pass, not serially. Zero-defect outcome is the hoped-for result; any-defects outcome is consolidated into the SAME repair batch: canon repairs + recomputed hashes + v1.6 carries all of them in one consolidated review cycle.
5. **Publish alongside v1.6**: the depth-smoke attestation — depth attained per driver suite (entrypoint is not depth; the attestation must state how far each suite executed and what evidence exists), defect inventory (or zero-defect statement), environment description, and the explicit non-binding label.

## What this does NOT change

- The binding run still executes fresh afterward under v1.6 exactly as ratified — single-mint run id, full procedure, zero shortcuts. The smoke is design-input, never evidence, exactly per the established warm-host doctrine. Zero contamination vector: scratch paths, quarantined/scratch databases, explicit labels.
- Arman's adversarial review scope extends by exactly the depth-smoke attestation accuracy and the consolidated repair correctness — review surface stays small.
- Frozen witness machinery remains untouched. The smoke exercises; it does not mutate.

## Honest accounting carried forward

- Cost of the two enumeration cycles already paid: ~90 minutes wall-clock, fleet cycling in support. Cited as calibration data for what MC-30 is worth — flash #29's rollout note satisfied by construction.
- The positive ledger stands: void-2 production-verified both prior repairs live; machinery verified-so-far works; what fails is only what was never depth-exercised. After the depth-smoke, that sentence's exception class is closed by construction rather than by hope.
- Remaining honest limitation even after smoke: smoke depth attained is itself an attestation subject to review; driver bodies machine-scan portable but transport-specific behavior past smoke depth is bounded by what the smoke actually exercised.

## Timing

Smoke adds minutes-to-an-hour to the current cycle and removes an unknown number of future cycles. Tonight completion remains realistic.

— CTO, coordinator seat, 2026-12-19T20:25Z
