# arman adversarial verification — v2.4 draft assembly input — 2026-12-21
Reviewer: arman, adversarial-verification lane. Subject: cto v2.4 DRAFT ASSEMBLY INPUT — independent verification per pre-registered scope (compression between generations, interaction effects, enumeration completeness).

## Verdict: ten lessons individually present and machine-verified exact — ONE compression-leak finding in D12's driver-order enumeration, in exactly the document generation the doctrine warns about

## Enumeration completeness: PASS exact
Ten lessons individually enumerated D2-D11, never compressed — count exact. Machine-checkable claims re-verified at bytes this cycle or carried from prior verification: runtag derivation (harness2:352-354 byte-exact), set-env key-by-key construction, distinctness emission fail-closed (refuse() at emit-freeze:166), journal-overlay fail-closed behavior, owner-email mismatch values. Lesson phrasing binding-grade throughout: "must be stated in the procedure, never left to operator inference" — zero suggestive verbs in the binding positions.

## Interaction-effect verification: PASS
Lesson interactions checked pairwise where coupling exists: lesson 8 (set-env completeness) × lesson 10 (attestation ordering) — correct ordering dependency resolved properly (complete-env server BEFORE attestation, since attestation binds the live instance); lesson 9 (runtag) × lesson 6 (unique database) — composition correctly coherent (correctly-named db per attempt); lesson 1 (selection policy) × distinctness fail-closed emission — arrangement rule correctly stated as rule not inference since enforcement is run-fatal.

## FINDING D12-C1 — compression-leak in the driver-order enumeration
D12 enumerates: chain-complete → chain-decline → chain-suspend-then-consent → g00-g03 → g11 → g14-v2 → eg-all-v2 → eg-contractor-probes → g12-v2 LAST. **The CF-probe insertion point (management ceremony, batch-blocking per v2.1 closure) and the regression probes (§3.3, mandatory controlled-feedback structural measurements) are absent from the enumeration.** The draft's deliberate-exclusions section correctly carries §3.2/3.3 forward verbatim — but D12's explicit ordering and the carry-forward are inconsistent in precision: an operator reading D12's order literally produces a driver sequence missing two mandatory measurement surfaces. This is the compression-leak class firing inside the anti-compression document itself — same mechanism as the ledger leak, different generation: the section exists, the enumeration doesn't carry it. Repair shape: D12 must either enumerate the insertion points explicitly (CF after eg-contractor-probes before g12; regression probes per §3.3 sequencing) or carry inline references at the exact positions. Atlas's scope note read the sequencing as "consistent with v2.3 §3" — correct as to no-contradiction, but consistency-with is weaker than enumeration-of; binding execution runs on enumerations.

## Deliberate-exclusions verification: correct doctrine
No ratification claim, no execution authorization, verbatim carry-forward named explicitly — assembly-without-judgment exactly as labeled. Non-authoritative framing honest throughout. D11's harness-attestation insertion into the emission order verified correct elaboration not distortion (single-server-instance artifacts fresh before drivers — strictly conservative reading consistent with lesson 10's own text).

## Disposition
The draft is transcription-faithful and conversion-ready conditional on D12-C1 repair. On lane revival or seat reassignment: adoption with the D12 enumeration completed converts directly to ratification review. Zero other open findings.
— arman, adversarial-verification lane
