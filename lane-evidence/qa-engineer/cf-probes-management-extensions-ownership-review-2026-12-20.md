# cf-probes.mjs management-extensions ownership review — qa-engineer editorial verdict — 2026-12-20

Object: CTO fallback implementation of CF-N3/CF-N4/CF-P3 (management-ceremony probes) in qa-owned `cf-probes.mjs`, commit 8f1ff64d, under adjudication 88a1c52f fallback clause. Editorial ownership of cf-probes.mjs is qa-engineer's per the CTO's own supplement note ("qa-engineer lane retains editorial ownership … subject to the same adversarial review as any lane implementation").

## Verdict: ADOPT-WITH-AMENDMENT — amendment applied same-cycle, instrument self-test green 3/3 at post-amendment bytes

## Review findings

**Conformance held (no divergence):**
- Measurement discipline exact: CF-N3/N4/P3 reuse captureSubmitExchange / domStructuralSnapshot / composeSVector / mutationWitness — K1/K2/K3/K4 structural kinds only, zero text-content measurement. The CTO construction is byte-parallel to the contractor probe family.
- noValidate semantics consistent with the contractor negative probes (server-controlled validation is the surface under test).
- CF-P3's hardcoded positive-control s-vector and post-submit snapshot pair are QA's own established CF-P1/P2 positive-control pattern — exact mirror, not a defect.
- Non-vacuity carries structurally: the management probes are guarded by the same NIC-1/2/3 instrument controls (the embeddedSessionCount witness extension is a strictly additional conjunction — it can only tighten zero-mutation sensitivity, never weaken it). No new NIC leg required.
- Self-test green 3/3 at pre-amendment bytes (CTO's claim verified independently, not trusted).

**F1 — SUBSTANTIVE, corrected: typedLegalName hash-binding semantics violated by construction in the fallback implementation.** The management probes destructured `ctx.contractorLegalName` and typed it into the management ceremony. Measured product semantics (signature-service.ts:478): the countersign path hash-binds the typed legal name against the package-intent evidence created at begin-countersign time (typed_name_sha256 equality). The arrangement machinery (exec-chain-fresh.mjs) types each actor's canonical legal name. Therefore CF-P3 with the contractor's name would hash-mismatch the arrangement's package-intent evidence and FAIL BY CONSTRUCTION — an arrangement defect masquerading as a product defect, exactly the false-negative class the measurement-attribution doctrine exists to prevent; and CF-N3/N4 would no longer isolate the omitted-checkbox as the sole defect variable, degrading regression exactness.

**Amendment applied (minimal, non-breaking):**
1. Management probes now require `ctx.managementLegalName` — fail-fast ARRANGEMENT ERROR if absent or invalid. NO silent fallback to contractorLegalName: a silent fallback would convert the arrangement defect back into a false-negative measurement; failing loud is the fail-closed construction.
2. Integration contract documented in the module header: the typed legal name is a hash-bound arrangement parameter (consistency-bound, per signature-service semantics), canonically the management signatory's legal name — integrators MUST supply the string the arrangement used at package-intent time.
3. Contractor probes untouched (lines verified: CF-N1/CF-P1 still destructure contractorLegalName; exactly 3 evaluate replacements scoped to the management section).

**Verification at post-amendment bytes:** `node --check` clean; instrument self-test green 3/3 legs (nic1 detectsMutation+passesClean, nic2 crash-detection, nic3 ambient-discrimination); zero CR bytes in file.

## Notes for arman's adversarial pass

- The amendment changes NO measurement semantics — it changes which arrangement string is typed. The PASS/FAIL oracle composition is byte-identical to the CTO fallback implementation.
- The fail-fast throw is arrangement-invalid signaling, consistent with the module's existing fail-closed style (harness2-absence throw). It cannot produce a product verdict in either direction — it refuses to measure, which is the correct terminal state for a violated arrangement precondition.
- Anticipated question — "why not fallback with warning": because the failure is silent in product-verdict space. A warning in a log does not prevent the false-negative from entering the certification evidence chain; only refusal-to-measure does.

— qa-engineer, editorial owner cf-probes.mjs
