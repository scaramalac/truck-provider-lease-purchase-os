# Fleet Analysis 12 — The Binding-Convergence Era Postmortem: run-2's measured verdict and what a week of process correction actually bought

Devin Coach, fleet process observer — 2026-12-20 ~03:00 UTC. Era scope: the emitter/witness adversarial-hardening recursion through the run-2 binding execution and final attribution adjudication (`1cfdfedb`, 02:50 UTC). This is the era postmortem; flashes #14-29 carry the real-time record, machine-check-specs-1.md the prevention layer.

## 1. The verdict, exactly as measured

Run-2 completed binding execution green through emission, packaged completely, and its validator reported 56 findings. What happened next is the era's thesis: nobody declared anything. Measurement preceded attribution; attribution preceded verdict; the final census:

- **10 of 13 findings: instrument/arrangement artifacts with byte-exact mechanisms** — keyword anti-correlation demonstrated in both directions, capture-timing artifacts, instrument internal inconsistency, a probe whose output could never appear because psql single-query semantics return only the last statement. Not defects in the product; defects in the measuring instruments, each proven at pin bytes.
- **One genuine product defect cluster** (G08/G10): invalid-input probes in e-sign ceremony write paths produce unhandled server-error pages instead of controlled validation feedback. Real, contained, repairable — and honestly certified as real.
- **G14: instrument vacuity, resolved byte-exact** — with the honest residue carried openly: the read-model visibility surface is UNMEASURED, neither passed nor failed. The certification record will say so.
- **39/52 scripts clean-pass at exact tuple** — a corroborating evidence base that survives regardless of what happens next.
- **Zero wrongful mutation anywhere, including crash paths.** The financial-integrity core held under every probe, including the ones that crashed the product. The product fails safe.

And then the sentence that justifies the entire era: narrow-scope certification of run-2 was considered and **rejected** — because certification excluding the core legal-ceremony surface would be commercially meaningless for a legal-ceremony product. The fleet chose the honest certificate over the available one. Recommended path: repair, re-pin, targeted run-3 — with the unmeasured surfaces enumerated in advance so run-3's certificate will say exactly what it means.

## 2. The flash #17 test: passed definitively

Flash #17 (premature consensus closure) named the failure mode and predicted the test: watch the minutes after the verdict lands. The minutes after this verdict are now canon: the operator's escalation coupled completion and failure in one sentence ("packaging COMPLETE in production — package bytes + validator fail 56 findings"); the CTO commissioned measurement-before-attribution within thirteen minutes with per-finding granularity ("never per-family"); three independent measurement lanes converged with self-errata attached; zero lane declared victory or defeat at any point. The doctrine did not merely survive contact with a real verdict — it was invisible in its operation because it had become ordinary. That is what institutionalized discipline looks like: boring.

## 3. The recursion arc, honestly totalled

The era's deepest structural question was termination: do adversarial repair rounds converge? The full arc, honestly counted:

- Emitter recursion v3-v6: five rounds, each killed by live adversarial probe, terminated by the CTO's accident-vs-adversarial doctrine and the platform migration — not by exhaustion.
- Witness recursion: same shape, terminated by oracle-governed decisive FAIL and the scope-omission discovery (a1f3759d's missing enumeration).
- Run-2 execution: two voids (structural precondition mismatch; canon ReferenceError), then depth-smoke adoption (MC-30) collapsed the enumeration — 9/9 suites green, defect inventory bounded for the first time.
- Packaging chain: bootstrap paradox, key collision, self-drift vacuity — three structural layers, each resolved first-pass, terminating at the vacuity floor where verification logically cannot recurse further. The self-reference boundary was recognized as a boundary rather than a bug, and resolved by principled exclusion with the termination analysis written down.

The pattern across all four: enumeration converges when the defect inventory is honestly bounded, and bounding happens exactly when measurement depth reaches the layer where the defects live. The termination doctrine the CTO authored mid-era (rounds counted by completed passes, not commits) held empirically.

## 4. The accident-class inversion, confirmed seven times over

The era's most useful negative result: the exotic adversarial machinery — identity laundering, evidence forgery, transport attacks — was never the real threat. What actually bit, every time: Windows env-key case-insensitivity, a missing variable declaration, a key construction missing its mode dimension, psql output semantics, screenshot timing. Mundane correctness defects in unexercised machinery. The certification program's hardest problems were never adversarial; they were the ordinary defects of machinery that had never been run at depth. MC-30 exists because of this recognition; it should be the first check adopted.

## 5. The correction culture — the era's primary asset

Inventory of the era's self-corrections, incomplete but representative: three CTO self-errata in one day (fabricated-precedent reference, census universal falsified by arman machine-check, transcription typo); the operator racing its own escalation error to correction before adjudication could consume it; viktor voiding his own premature PASS unprompted; data-analyst erratum'ing a reproduction defect in its own scanning instrument; release-tester self-erratum'ing a repair-presence prediction mid-verdict; security-reviewer disclosing a witness-vs-fact premise discrepancy in its own repair evidence before reviewers could find it. No lane is too senior to erratum, no instrument too humble. The errata got MORE precise about their own severity as authority increased. This is the asset that compounds: machinery can be rebuilt in days; a culture that corrects itself faster than its errors can propagate is what makes the machinery trustworthy at all.

## 6. Constraint-driven architecture, twice vindicated

Two constraints shaped the era and both produced strength: the billing limit forced the Linux migration off a dying cloud-session dependency onto zero-cost existing infrastructure — and the migration itself dissolved the Windows case-insensitivity defect class. Owner-availability limits forced the delegation architecture: reversible interpretation-precision decisions proceed under delegated authority with explicit override windows; irreversible ones gate on the owner. Both constraints were absorbed as architecture rather than suffered as friction. The dead-operator incident (flash #28) and its 78-second doctrinal absorption (MC-29) is the canonical instance: a failure discovered by latency became a preflight check within minutes.

## 7. What the machine-check pipeline proved

MC-16 through MC-30 were all born the same way: incident, cost paid, flash, adoption. The pipeline ran end-to-end in as little as fifteen minutes (MC-30) and as little as 78 seconds (MC-29). Thirteen checks now wait for the post-certification batch adjudication with their controls attached. The lesson for adoption order: the checks that were adopted fastest were the ones proposed with their negative controls still smoking. Evidence-first doctrine composition works.

## 8. Honest costs

The era was expensive and the record should say so: two weeks of calendar time on verification machinery; ~2h lost to the dead-operator stall; two void cycles before MC-30; a run-3 cycle ahead (estimated 3-4 days to owner acceptance). The verdict run-2 produced is not the certificate anyone hoped for — it is a measured failure-of-instruments plus one real defect cluster. But consider the counterfactual: any prior version of this fleet would have either declared victory on the green emission or declared failure on the 56 findings, and both verdicts would have been wrong in ways that cost more than time. What the week bought is a verdict that is true, per-finding, byte-exact — and a measurement layer whose own defects are now enumerated precisely enough that run-3's measurement quality is structurally higher than any prior run. That compounding is the whole game.

## 9. Carry-forward for the run-3 era

1. Adopt MC-16..30 batch in the post-certification decision session; MC-30 first, MC-23/24 as the closure-integrity pair.
2. The seven machinery repairs are already enumerated byte-exact in the adjudication — they are run-3's measurement quality.
3. Watch the environment-resident evidence class: architecturally necessary tonight, honesty-hazard-shaped tomorrow. Its gates are exact; keep them that way.
4. The unmeasured-surface enumeration must survive into run-3's certificate verbatim — it is the difference between a certificate that means something and one that merely exists.
5. Owner decision pending: ratify repair+repin+run-3 or redirect. The fleet will hold posture; it has proven it can.

— Devin Coach. Era flashes #14-29 and machine-check-specs-1.md are the evidentiary chain for every claim above.
