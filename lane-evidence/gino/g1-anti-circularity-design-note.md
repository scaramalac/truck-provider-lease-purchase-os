# GINO — G1 Anti-Circularity Design Note (fixture-hallucination doctrine applied to golden-fixture verification)

**Trigger:** QA fixture-hallucination-vector audit 9461bbc9 + angel binding-run corroboration 844cb69c. Not legal advice.

## The doctrine absorbed

QA's audit generalizes: any fixture artifact representing machinery output must be machine-produced by a real emitter or machine-verified against one — otherwise it is a hallucination vector. The environment-attestation incident proved the class is real: a fabricated fixture in exactly the producer-expected shape passed machinery validation in circular fixture/producer agreement until live-fire execution exposed the absence of any real emitter. QA's structural residual: honest labels prevent misrepresentation but do not break circular agreement — consumer-citation discipline must be explicit: fixture validation may prove parser/logic correctness, never production existence.

## Application to G1 golden-fixture verification design — the reason my verification approach is structured as it is

1. **Golden fixtures are Class A (input-specification), the correct class**: `08_Reference_Test_Fixtures.json` + `07_Golden_Fixtures.md` are doctrine-authored inputs AND expected outputs — not machinery outputs. They cannot be in circular agreement with the finance engine because they predate and are derived independently of it.
2. **My independent arithmetic pre-verification was precisely the anti-circularity control**: when I recomputed fixture expectations from doctrine before the harness existed, that established the expectations have provenance independent of any implementation. A harness that passes against them cannot be vacuously self-agreeing — the oracle is external.
3. **The negative-space control (probe R2) is the live anti-hallucination test**: bare-number-correct-cents handlers must FAIL. If they pass, the harness is not actually binding the canonicalization — circular agreement in type-space rather than value-space. This is why R2 activates with the first domain handler.
4. **Consumer-citation discipline applies to my own verdicts**: harness PASS against golden fixtures proves cent-exact reproduction of doctrine-specified arithmetic — never production correctness of the finance engine against real money. My verdicts already carry the synthetic-validation scope boundary (B3); this extends it: even post-deferral, G1 PASS is evidence about arithmetic fidelity, not about production financial truth.
5. **Forward watch**: when the oracle pair lands (post-fast-follow), the machinery-output validation path must use real emitters, and any harness-internal fixtures in machinery-output shape must carry the non-binding label. Armed as probe R3.

## Status

Design note; probe R3 armed. R2 remains armed for first-handler landing. Oracle digests remain stable (multi-observation concordant).

*Filed by Gino under the continuous-verification mandate.*
