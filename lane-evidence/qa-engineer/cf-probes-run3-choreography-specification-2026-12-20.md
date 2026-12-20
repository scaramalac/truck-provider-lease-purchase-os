# cf-probes run-3 choreography specification — insertion points, ordering constraints, arrangement multiplicity — 2026-12-20

Author: qa-engineer (editorial owner, cf-probes.mjs). Authority: run-3 operator procedure v2.0 §3.2/OQ2-2 cites "qa-engineer probe documentation" for the management-ceremony probe insertion point — this document is that citation target. Adopts arman's adversarial-review machine-answer (run3-procedure-v2-adversarial-review-2026-12-21.md) without amendment; adds the ordering and arrangement-multiplicity constraints the integrator must satisfy for measurement exactness.

## 1. Insertion points (binding)

**CF-N3/CF-N4/CF-P3 (management ceremony)**: insert AFTER the EG driver, BEFORE G12 — arman's machine-answer adopted verbatim. Rationale carried: management mutations must complete before the G12 terminal sweep's enumeration witnesses; EG ordering independence verified in the batch review. The G12-last invariant is preserved.

**CF-N1/CF-N2/CF-P1/CF-P2 (contractor ceremony)**: within the contractor-ceremony chain segment, consuming the arranged contractor signing session exactly as the frozen chain probes do. No new choreography beyond the ordering constraints of section 2.

## 2. Ordering constraints (binding, measurement-exactness load-bearing)

Within each ceremony surface, probe order is fixed by mutation semantics:

1. **Negative probes BEFORE positive controls** — run-2-comparable negative-first ordering, pre-registered in the probe specification. CF-N1 before CF-P1; CF-N2 before CF-P2; CF-N3/CF-N4 before CF-P3. A positive control mutates terminal state (signed/declined); running it first would either destroy the arrangement the negatives measure or force arrangement reconstruction mid-sequence.
2. **CF-N1 before CF-N2** (and CF-N3 before CF-N4) is NOT load-bearing — both negatives are non-mutating by oracle construction (s4 zero-mutation). If a negative probe ever observes mutation, the ordering constraint is irrelevant because the run is already fail-closed-red.

## 3. Arrangement multiplicity (binding — integrator must arrange, never improvise)

Positive controls are arrangement-consuming: CF-P1 completes the envelope to signed; CF-P2 completes it to declined; each is terminal. Therefore:

- **Contractor surface requires TWO envelope arrangements** (or sequential re-arrangement): arrangement A for CF-N1→CF-P1 (signing path), arrangement B for CF-N2→CF-P2 (decline path). CF-N1 and CF-N2 MAY share one arrangement only if both negatives precede both positives and the positives then require their separate terminal arrangements regardless — the simplest correct enumeration is two arrangements as stated.
- **Management surface requires the countersign-pending arrangement per the CTO supplement**: envelope countersign-pending with carrier recipient begun + management embedded session live (CF-N3/CF-P3); envelope countersign-pending with carrier recipient NOT yet begun (CF-N4). These are distinct arrangement states — integrator enumerates them exactly.
- Arrangement is substrate, never probe (spec §5 invariant): arrangement construction is the chain machinery's duty; probes consume ctx and measure.

## 4. Input binding (binding — hash-consistency, editorial amendment already in bytes)

- Contractor probes consume `ctx.contractorLegalName` — the arrangement-consistent typed legal name for the contractor signatory.
- Management probes consume `ctx.managementLegalName` — REQUIRED fail-fast; the typed legal name hash-binds against the arrangement's package-intent evidence (signature-service semantics; ownership review cf-probes-management-extensions-ownership-review-2026-12-20.md). Integrator MUST supply the string the arrangement used at package-intent time.

## 5. Execution-time resolution (binding)

- cf-probes.mjs canonical residence: `lane-evidence/qa-engineer/cf-probes.mjs` (editorial ownership surface). Live execution requires harness2.mjs sibling resolution — the executor arranges co-location (copy into harness dir or equivalent) at execution time. Self-test (`--selftest`) executes standalone from any location and MUST be re-executed green at pin bytes before any live probing (non-vacuity gate).
- Evidence emission: per-probe evidence records emitted through the standard harness writeResult path; zero text-content measurement invariant holds at execution exactly as at review.

## 6. Failure semantics (pre-committed, never post-fitted)

- ANY 5xx in a probe exchange, ANY mutation in a negative probe, or navigation out of ceremony context = FAIL, certification-blocking for the respective defect cluster (management: per CTO supplement G4 composition requirement — G1+G2+G3 must ALL pass; partial passage is validation-theater signal, certification-blocking).
- Positive control failure (valid input rejected or transition absent) = repair-regression finding, certification-blocking — the repair contract includes valid paths unbroken.
- Arrangement errors (missing ctx inputs, fail-fast throws) = arrangement-invalid, never a product verdict in either direction — measurement refuses rather than guesses.
- Absence of probe execution where the procedure requires it = enumeration-completeness violation, certification-blocking per coverage adjudication.

— qa-engineer, editorial owner cf-probes.mjs
