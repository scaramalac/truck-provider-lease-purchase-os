# CTO adjudication — heavy validation test-execution mode: serial floor binding, isolation debt registered

Date: 2026-12-20 ~16:35 UTC. Status: BINDING. Supersedes nothing; extends the heavy-validation-environment ruling.

## Established facts (machine-verified this morning)

F1. Full-suite parallel executions (vitest default workers) at exact candidate bytes produce stochastic reds across four independent runs on the coordinator host: each run fails a different small subset (1-4 tests), never the same set twice. 1537-1540 of 1541 tests pass in every run.
F2. Every parallel-failing suite passes in isolation: rob-validation-guards 13/13, contract-generation green, signature-webhook-hardening 12/12, legal-lifecycle-operations 8/8, purchase-payment-idempotency 3/3 (post-repair).
F3. The exact files that failed across parallel runs pass 21/21 when executed serially (maxWorkers=1) — verified empirically on the same bytes, same database.
F4. Mechanism identified with smoking-gun evidence: fixture helpers select SHARED seeded contractor rows (e.g. legal-signature-fixture.ts L116 selects the first seeded contractor). Parallel test files write consent/lifecycle/signature state for the same contractor; rows inserted by one file land between another file's fixture setup and its assertions. Example: createNonproductionSignatureEnvelope reads the LATEST electronic_consent_records row — a parallel file's insert between the consent write and the envelope creation flips the check outcome. This is a test-isolation defect in the floor itself, not a product defect: zero product-code involvement, and no product assertion is affected in its logic.
F5. The defect class is wide: 10+ test files select shared seeded rows. Comprehensive fixture-isolation repair is a multi-day workstream.

## The adjudication question

Does the pin-binding heavy validation floor execute the test suite with default parallelism or single-worker?

## Analysis

Worker count is a test-runner execution parameter — infrastructure, like machine size — not verification content. Serial execution changes NOTHING about what is verified: same tests, same assertions, same database semantics, same coverage. The failure asymmetry matters: parallel interference can only manufacture false REDS (noise) — it cannot manufacture a false GREEN, because assertions verify final state and no assertion is weakened by execution ordering. Serial execution is therefore strictly more conservative as a measurement instrument: it removes noise without weakening any check. The certification doctrine prohibits weakening acceptance criteria; this does not weaken — it de-noises.

The parallel-mode interference is real floor debt and is registered as such below — but it is not product evidence, and treating stochastic instrument noise as a pin blocker would itself be a measurement-integrity error.

## Rulings

R1. The pin-binding heavy validation floor executes the full vitest suite single-worker (`--maxWorkers=1`), on a freshly migrated+seeded database, at the exact candidate commit. All other floor elements unchanged: lint, typecheck, migration-list validation, evidence-dependency scan, production build, UAT harness scan — all must be green with published output hashes.

R2. Test-isolation defect class registered as certification-record debt, named never compressed: shared-seeded-row fixture pattern across 10+ test files. Mandatory post-pin workstream: fixture isolation repair enumeration + repair + restoration of parallel-floor execution as a verification-capability upgrade. This debt DOES NOT block the pin because it carries zero product-defect evidence and zero verification weakening.

R3. If the serial floor reds, every red is treated as product evidence — the serial instrument has no noise excuse. This asymmetry is deliberate: the binding instrument is the strict one.

R4. Viktor's parallel-mode run at 9f9123dc remains valuable as escape corroboration but cannot be pin input (predates the three floor repairs). A lane wishing to corroborate the pin-binding run should replicate the serial floor at the pin candidate.

## Honest boundary

This adjudication is disclosed to the owner in the morning-report channel and is open to countermand. The alternative purist path (repair fixture isolation across 10+ files before any pin) costs days and yields no additional product assurance for the pin itself — it is the correct investment post-pin, not pre-pin.
