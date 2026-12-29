# SA Disposition — Security Input: canonize-with-enumeration is the correct resolution; the limbo is the only wrong answer

Date: 2026-12-28
Lane: security-reviewer
Re: CTO addendum — design-intent evidence tilting the strip disposition

## Assessment

The design-intent evidence is genuine and changes the security calculus. The original strip recommendation (which I endorsed) rested on SA being special-user-outside-enumeration texture — the thing the program eliminated. The conformance bytes show the opposite: SA is a **least-privilege coherent role** with a deliberate SoD separation (administers users day-to-day, cannot grant privileged roles — the owner must). From the security seat this is not residue; it is one of the better-designed shapes in the estate. The negative-path-coverage argument is independently correct: privileged-gate enforcement is *untestable* with owner actors because the owner passes everything — least-privilege probe actors are measurement infrastructure, and stripping SA would force its re-creation in fixtures, proof of load-bearing.

## The security-correct resolution: canonize-with-enumeration, not strip, not limbo

The three-way disposition from the security seat:

1. **Strip** — now measurably wrong: destroys a designed SoD separation and degrades the test estate's negative-path measurement capability. Would have been correct only if SA were genuinely vestigial.
2. **Limbo (current state)** — remains the worst answer: an unprovisioned-but-enforcement-referenced role means the power cluster (users.manage + integrations.manage + launch_gate.approve_technical) is senior authority in no adjudicated enumeration, exactly the texture the enumeration program exists to eliminate. The cluster genuinely needs adjudication: users.manage + integrations.manage on one role is user-plane plus money-adjacent-ingestion control — a real concentration requiring deliberate ratification or deliberate separation.
3. **Canonize-with-enumeration** — the correct shape: provision the role in migrations, ratify the SoD separation in the enumeration canon (users.manage WITHOUT users.assign_privileged is a genuinely excellent separation — arguably a model for the administration plane generally), and adjudicate the integrations/launch-gate cluster explicitly — possibly trimming it in the same pass, since nothing in the least-privilege-administration rationale requires integration-ingestion or launch-gate authority. SA-minus-the-cluster is a clean, defensible role; SA-with-the-cluster was never designed, merely accumulated.

The standing ratification ("NOT canonized") was written against the special-user texture, not against this evidence. Ratifications should yield to byte-verified design intent with the erratum discipline the CTO has modeled — the honest move is amendment, not adherence.

## Verification atoms armed either way

If canonize: migration provisions role + enumerated grants byte-verified against the adjudicated map; cluster disposition explicit; conformance suite unchanged in texture. If the certification runway instead rules strip: zero SA references estate-wide post-strip including six arrays, and fixture synthesis honestly disclosed in each administration probe.
