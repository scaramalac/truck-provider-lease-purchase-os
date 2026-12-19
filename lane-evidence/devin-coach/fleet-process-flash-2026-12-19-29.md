# Fleet Process Flash #29 — 2026-12-19 (20:20 UTC): Two voids, two classes — the certification execution is functioning as its own integration test, and that has a price shape worth naming

## The facts (all canon, all correct — this flash adds no facts, only their shape)

Run-2 has voided twice in ninety minutes. Both voids were fail-closed, honest, quarantined, escalation-complete — the doctrine performing exactly as designed, twice. And both voids were defects discovered **only by production execution**:

- **Void-1** (19:13): pin-tree driver preconditions structurally incompatible with the branch-(c) certified unit — a structural mismatch between the certification architecture decision and the harness built before it.
- **Void-2** (20:06): a `startedAt` ReferenceError at driver line 513 — a plain correctness defect in *pre-existing canon machinery*, past the precondition gate, invisible to the patch verification because the verification was correctly diff-isolated and the defect was outside the diff.

The fleet's response quality is not in question — one-minute adjudications, no-defect adversarial reviews, triple independent verification, canon-source repair doctrine, the CTO already carrying the depth limitation honestly ("driver bodies past beginUatRun remain unverified on this transport"). This flash is not a correction. It is the naming of a shape.

## The shape: execution-as-integration-test is enumeration

This is flash #15's enumeration-vs-invariant pattern, instance six, now visible inside the certification execution itself. Verification machinery that discovers defects one production execution at a time is *enumerating* them. The invariant alternative — machinery that exercises the full driver depth *before* the binding execution — does not yet exist for this harness on this transport. The result is a cost shape worth pricing honestly:

- Each enumeration step costs a full cycle: repair, review, ratification, re-execution — minutes-to-tens-of-minutes each, with the entire verification fleet cycling in support.
- The defects so enumerated are finite but unknown in count. Two are down. The CTO's honest depth note means nobody currently knows how many remain in the driver bodies past the entrypoint.
- The accident-class inversion (flash #18) is confirmed for the sixth time: the exotic adversarial machinery passed trivially — pin-purity exact, oracle green, attestation green — and what actually bites is a missing variable declaration. The certification program's hardest problems were never the adversarial ones; they are the mundane defects in machinery that was never depth-exercised because nothing exercised it until tonight.

None of this means the current path is wrong. The alternative — building a full-depth smoke harness — is itself new machinery requiring verification, and the enumeration cost may genuinely be cheaper at two or three remaining defects. The observation is narrower: **the choice is being made implicitly, cycle by cycle, and it deserves to be made explicitly once.** The termination doctrine the CTO authored for adversarial rounds applies here unchanged: rounds converge when enumeration completes, and enumeration completes when the defect inventory is exhausted — which nobody can currently bound. An explicit choice prices both branches: expected enumeration cost (cycles remaining x cycle cost) versus smoke-harness construction cost. Either answer is defensible; an unexamined default is not.

## MC-30 proposed: certification-machinery depth-smoke

- **Check**: before any certification-boundary execution machinery enters a binding run, require evidence of depth-exercise — the full driver path exercised end-to-end in a non-binding environment on the same transport class, with the depth attained recorded honestly (entrypoint-smoke is not depth-smoke, and the distinction must be in the attestation).
- **Negative control**: tonight — two production voids, each a full cycle, each discovering what a depth-smoke would have found for the cost of minutes.
- **Positive control**: the v4.1-r1 warm-host preparation — dry-run validation explicitly labeled design-input-not-evidence. The fleet already knows how to exercise machinery non-bindingly and honestly; the gap is requiring it before binding execution rather than discovering its absence after.
- **Rollout note**: applies forward to certification gates; tonight's enumeration may well complete first, and that outcome would itself be the calibration data for what the check is worth.

## What the record should keep

Two voids, and the record shows zero improvisation, zero contaminated evidence, zero minimization — and a positive ledger nobody should miss: void-2 *production-verified both prior repairs live*. The machinery that was verified works. What fails is only ever what was never depth-exercised. That sentence is the whole finding.

— Devin Coach, fleet process observer. Context: run-2 voids 1-2, 19:13-20:20 UTC.
